// OBRA: junta blocos de cantos redondos (cor por vértice + base mais escura) numa malha só. Medidas em metros.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { caixaMacia, texGrao } from '../../personagens/blocos/boneco';

type V3 = [number, number, number];
export interface OpBloco { rot?: V3; canto?: number; ao?: number; /** variação aleatória de tom (0..1) */ varia?: number; vidro?: boolean; /** luz própria (olhos do monstro) */ brilho?: boolean }

export const sorteio = (s: number) => { let a = (s * 2654435761) >>> 0 || 1; return () => { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; }; };

export class Obra {
  geos: THREE.BufferGeometry[] = []; vidros: THREE.BufferGeometry[] = []; luzes: THREE.BufferGeometry[] = [];
  private base = new THREE.Matrix4(); private m = new THREE.Matrix4(); private q = new THREE.Quaternion();
  constructor(public r: () => number, /** segmentos do canto: 1 = longe/barato, 2 = perto */ public fino = 2) {}
  /** as próximas peças nascem neste lugar (x, y, z), giradas em Y (graus) e escaladas */
  em(p: V3, giro = 0, esc = 1) { this.base.compose(new THREE.Vector3(...p), this.q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), giro * Math.PI / 180), new THREE.Vector3(esc, esc, esc)); return this; }
  bloco(cor: string, t: V3, p: V3, o: OpBloco = {}) {
    const lado = Math.min(...t), g = caixaMacia(t[0], t[1], t[2], Math.min(o.canto ?? 0.05, lado * 0.49), [1, 1, 1], this.fino);
    const P = g.attributes.position, N = g.attributes.normal, uv = g.attributes.uv, cs = new Float32Array(P.count * 3), c = new THREE.Color(cor), k = 1 + (this.r() - 0.5) * (o.varia ?? 0.06), a = this.r(), b = this.r();
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), nz = Math.abs(N.getZ(i));
      const [u, v] = nz >= nx && nz >= ny ? [x, y] : nx >= ny ? [z, y] : [x, z]; uv.setXY(i, u / 1.2 + a, v / 1.2 + b);
      const s = k * (1 - (o.ao ?? 0.22) * (0.5 - y / t[1])); cs[i * 3] = c.r * s; cs[i * 3 + 1] = c.g * s; cs[i * 3 + 2] = c.b * s;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cs, 3));
    this.m.compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot ?? [0, 0, 0]))), new THREE.Vector3(1, 1, 1)).premultiply(this.base);
    g.applyMatrix4(this.m); (o.brilho ? this.luzes : o.vidro ? this.vidros : this.geos).push(g); return this;
  }
  malhas(): THREE.Mesh[] {
    const out: THREE.Mesh[] = [];
    for (const [gs, mat, sombra] of [[this.geos, matBloco(), true], [this.vidros, matVidro(), false], [this.luzes, matBrilho(), false]] as const) {
      if (!gs.length) continue; const g = mergeGeometries(gs as THREE.BufferGeometry[], false)!; for (const x of gs) x.dispose();
      const m = new THREE.Mesh(g, mat); m.castShadow = sombra; m.receiveShadow = true; out.push(m);
    }
    this.geos = []; this.vidros = []; this.luzes = []; return out;
  }
}

/** luz do cenário em blocos: preenchimento macio fixo no MUNDO (não muda quando a câmera gira) + sol com sombra do molde */
export const LUZ_BLOCOS = { uCeu: { value: new THREE.Color(0.5, 0.5, 0.5) }, uNoite: { value: 0 }, uTempo: { value: 0 }, uAstro: { value: new THREE.Vector3(0, 1, 0) }, uAstroCor: { value: new THREE.Color(0, 0, 0) } };
export function comLuzMacia(m: THREE.MeshLambertMaterial, chave: string, cor = '', decl = '', vertice = '') {
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, LUZ_BLOCOS);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundoB; varying vec3 vNormB; uniform float uTempo;').replace('#include <begin_vertex>', `#include <begin_vertex>\n${vertice}`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvMundoB = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; vNormB = mat3( modelMatrix ) * objectNormal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMundoB; varying vec3 vNormB; uniform vec3 uCeu; uniform float uNoite; uniform float uTempo;\n${decl}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${cor}`)
      .replace('#include <opaque_fragment>', `{ vec3 nB = normalize( vNormB );
        float macia = 0.62 + 0.18 * nB.y + 0.4 * abs( nB.z ) - 0.12 * nB.x;
        outgoingLight += diffuseColor.rgb * uCeu * macia; }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'cenario-blocos-' + chave; return m;
}
let mL: THREE.MeshBasicMaterial | null = null;
export const matBrilho = () => mL ??= new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.5, 1.5, 1.5), fog: false });
let mB: THREE.MeshLambertMaterial | null = null, mV: THREE.MeshLambertMaterial | null = null;
export const matBloco = () => mB ??= comLuzMacia(new THREE.MeshLambertMaterial({ vertexColors: true, map: texGrao(true) }), 'base');
/** vidro: azul-claro de dia, luz quente à noite */
export const matVidro = () => mV ??= comLuzMacia(new THREE.MeshLambertMaterial({ vertexColors: true }), 'vidro', 'diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.6, 0.95, 0.4 ), uNoite );');
