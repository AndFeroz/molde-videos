// construirLugar / criarObjeto: monta o lugar inteiro (terreno, peças fundidas por material, vegetação, água, sala)
// e cuida do que muda por quadro (queimado, janelas acesas, água, luzes) — tudo calculado de e.t.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { ConstruirLugar, CriarObjeto } from '../../nucleo/render-tipos';
import { CAMADA_SEM_TINTA } from '../../nucleo/tipos';
import type { DadosObjeto, Estado, FogoPlano } from '../../nucleo/tipos';
import { LUGARES, OBJETOS } from '../catalogo';
import type { LugarMundo } from '../lugares/base';
import { Montador, fundir, corLin } from './montador';
import type { Mat } from './montador';
import { formar } from './formas';
import { material, NOITE } from './materiais';
import { semente } from './pintura';
import { construirTerreno } from './terreno';
import { construirVegetacao } from './vegetacao';
import { TOM, duasCores } from './tom';
import { hashStr } from '../../nucleo/util';

const RAD = Math.PI / 180;
const objs = OBJETOS as Record<string, DadosObjeto>;

function montarObjeto(tipo: string, chave: number): Montador {
  const m = new Montador();
  if (!formar(tipo, m, semente(chave))) { const d = objs[tipo]; const t = d?.tamanho ?? [0.5, 0.5, 0.5]; m.caixa('madeira', '#b07a44', [t[0], t[1], t[2]], [0, t[1] / 2, 0]); }
  return m;
}

/** máscara de queimado na grade do fogo (R8), atualizada por quadro a partir de queimaEm */
class Queimado {
  tex: THREE.DataTexture | null = null; dados: Uint8Array | null = null; fogo: FogoPlano | null = null; ultimo = -1;
  preparar(fogo: FogoPlano | null) {
    if (fogo === this.fogo) return; this.fogo = fogo; this.tex?.dispose(); this.tex = null;
    if (!fogo) return;
    const { nx, nz } = fogo.grade; this.dados = new Uint8Array(nx * nz);
    this.tex = new THREE.DataTexture(this.dados, nx, nz, THREE.RedFormat, THREE.UnsignedByteType);
    this.tex.magFilter = THREE.LinearFilter; this.tex.minFilter = THREE.LinearFilter; this.tex.generateMipmaps = false;
    this.tex.unpackAlignment = 1; // largura qualquer (R8): sem isso as linhas saem tortas e o queimado some
    this.tex.needsUpdate = true;
  }
  atualizar(t: number) {
    const f = this.fogo; if (!f || !this.dados || !this.tex) { TOM.uTemQueima.value = 0; return; }
    if (t !== this.ultimo) {
      const { chegada, queima } = f; const d = this.dados;
      for (let i = 0; i < chegada.length; i++) { const c = chegada[i]; d[i] = t < c ? 0 : Math.round(255 * Math.min(1, Math.max(0.004, (t - c) / queima))); }
      this.tex.needsUpdate = true; this.ultimo = t;
    }
    const g = f.grade; TOM.uQueima.value = this.tex; TOM.uQueimaGrade.value.set(g.x0, g.z0, g.nx * g.passo, g.nz * g.passo); TOM.uTemQueima.value = 1;
  }
}

function construirAgua(L: LugarMundo) {
  if (!L.agua) return null;
  const T = (L.terreno ?? 420) * 1.2; const geo = new THREE.PlaneGeometry(T, T, 1, 1); geo.rotateX(-Math.PI / 2);
  const [x0, z0, x1, z1] = L.limites; geo.translate((x0 + x1) / 2, L.agua.nivel, (z0 + z1) / 2);
  const mat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  duasCores(mat, {
    chave: 'agua',
    cor: `{
      float dcam = length( vMundo.xz - cameraPosition.xz );
      vec3 perto = vec3( 0.016, 0.38, 0.46 ), meio = vec3( 0.008, 0.21, 0.45 ), longe = vec3( 0.012, 0.09, 0.31 );
      vec3 c = mix( perto, meio, smoothstep( 4.0, 30.0, dcam ) ); c = mix( c, longe, smoothstep( 30.0, 160.0, dcam ) );
      vec2 p = vMundo.xz * vec2( 0.55, 0.9 );
      float t = uTempo;
      float o = sin( p.x * 2.1 + t * 1.3 + sin( p.y * 1.7 - t ) * 1.4 ) * sin( p.y * 2.6 - t * 1.1 + sin( p.x * 1.3 + t * 0.7 ) );
      float crista = smoothstep( 0.72, 0.86, o ) * ( 1.0 - smoothstep( 60.0, 140.0, dcam ) );
      float vale = smoothstep( 0.6, 0.85, -o ) * 0.5;
      c = mix( c, vec3( 0.42, 0.78, 0.82 ), crista ); c *= 1.0 - vale * 0.35;
      diffuseColor.rgb = c;
    }`,
    emis: `totalEmissiveRadiance += diffuseColor.rgb * 0.35;`,
  });
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true;
  return m;
}

/** sala (interior): paredes com faces para dentro, janelas recortadas, rodapé, vigas no teto */
function construirSala(L: LugarMundo, m: Montador) {
  const S = L.sala!; const H = S.altura; const cor = '#efe2c8', lambri = '#b9824e';
  const paredes: { p: 'n' | 's' | 'l' | 'o'; a: [number, number]; b: [number, number] }[] = [
    { p: 'n', a: [S.x0, S.z0], b: [S.x1, S.z0] }, { p: 's', a: [S.x1, S.z1], b: [S.x0, S.z1] },
    { p: 'l', a: [S.x1, S.z0], b: [S.x1, S.z1] }, { p: 'o', a: [S.x0, S.z1], b: [S.x0, S.z0] },
  ];
  for (const w of paredes) {
    const comp = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
    const dx = (w.b[0] - w.a[0]) / comp, dz = (w.b[1] - w.a[1]) / comp;
    // normal para dentro (esquerda do sentido a→b com a→b anti-horário visto de cima)
    const ry = Math.atan2(-dz, dx) ; // eixo X local ao longo da parede
    const buracos = [...S.janelas.filter(j => j.parede === w.p).map(j => ({ c: j.centro, l: j.largura, y0: j.base, y1: j.base + j.alto })), ...S.portas.filter(p => p.parede === w.p).map(p => ({ c: p.centro, l: 1.0, y0: 0, y1: 2.1 }))];
    // coordenada local ao longo da parede: s = 0..comp, centro da janela é dado em x (n/s) ou z (l/o) do mundo
    const sDe = (c: number) => (w.p === 'n' ? c - S.x0 : w.p === 's' ? S.x1 - c : w.p === 'l' ? c - S.z0 : S.z1 - c);
    const pedacos: [number, number, number, number][] = []; // s0, s1, y0, y1
    const cortes = buracos.map(b => ({ s0: sDe(b.c) - b.l / 2, s1: sDe(b.c) + b.l / 2, y0: b.y0, y1: b.y1 })).sort((a, b) => a.s0 - b.s0);
    let s = 0;
    for (const c of cortes) { pedacos.push([s, c.s0, 0, H]); pedacos.push([c.s0, c.s1, 0, c.y0]); pedacos.push([c.s0, c.s1, c.y1, H]); s = c.s1; }
    pedacos.push([s, comp, 0, H]);
    for (const [s0, s1, y0, y1] of pedacos) {
      if (s1 - s0 < 0.01 || y1 - y0 < 0.01) continue;
      const sm = (s0 + s1) / 2; const x = w.a[0] + dx * sm, z = w.a[1] + dz * sm;
      const g = new THREE.PlaneGeometry(s1 - s0, y1 - y0); // face +Z local
      m.geo('reboco', cor, g, [x, (y0 + y1) / 2, z], [0, ry, 0]);
      // casca de fora (fecha o fundo e os lados vistos de longe); a parede da frente (s) fica aberta: casa de boneca
      if (w.p !== 's') { const ox = -Math.sin(ry) * 0.25, oz = -Math.cos(ry) * 0.25; m.geo('madeira', '#c98a52', new THREE.PlaneGeometry(s1 - s0, y1 - y0 + (y0 < 0.01 ? 0.6 : 0)), [x + ox, (y0 + y1) / 2 - (y0 < 0.01 ? 0.3 : 0), z + oz], [0, ry + Math.PI, 0]); }
      if (y0 < 0.9) { const gl = new THREE.PlaneGeometry(s1 - s0, Math.min(0.9, y1) - y0); m.geo('madeira', lambri, gl, [x - dz * 0.01, (y0 + Math.min(0.9, y1)) / 2, z + dx * 0.01], [0, ry, 0]); }
    }
    for (const c of cortes) if (c.y0 > 0) {
      // caixilho e vidro (luz de fora entra pela abertura)
      const sm = (c.s0 + c.s1) / 2; const x = w.a[0] + dx * sm, z = w.a[1] + dz * sm;
      m.geo('liso', '#f4eee2', new THREE.BoxGeometry(c.s1 - c.s0 + 0.2, 0.1, 0.25), [x, c.y0 - 0.03, z], [0, ry, 0]);
      m.geo('liso', '#f4eee2', new THREE.BoxGeometry(0.06, c.y1 - c.y0, 0.06), [x, (c.y0 + c.y1) / 2, z], [0, ry, 0]);
      m.geo('tecido', '#d9524a', new THREE.BoxGeometry(0.3, c.y1 - c.y0 + 0.3, 0.04), [x - dx * ((c.s1 - c.s0) / 2 + 0.2) - dz * 0.08, (c.y0 + c.y1) / 2 + 0.1, z - dz * ((c.s1 - c.s0) / 2 + 0.2) + dx * 0.08], [0, ry, 0]);
      m.geo('tecido', '#d9524a', new THREE.BoxGeometry(0.3, c.y1 - c.y0 + 0.3, 0.04), [x + dx * ((c.s1 - c.s0) / 2 + 0.2) - dz * 0.08, (c.y0 + c.y1) / 2 + 0.1, z + dz * ((c.s1 - c.s0) / 2 + 0.2) + dx * 0.08], [0, ry, 0]);
    } else {
      const sm = (c.s0 + c.s1) / 2; const x = w.a[0] + dx * sm, z = w.a[1] + dz * sm;
      m.geo('madeira', '#7a4a2a', new THREE.BoxGeometry(1.0, 2.1, 0.06), [x + dz * 0.04, 1.05, z - dx * 0.04], [0, ry, 0]);
    }
  }
  // topo das paredes (espessura) e chão de fora (gramado até o horizonte; árvores e casas vêm das peças)
  const ex = 0.25;
  for (const [cx, cz, w, d] of [[(S.x0 + S.x1) / 2, S.z0 - ex / 2, S.x1 - S.x0 + 2 * ex, ex], [S.x1 + ex / 2, (S.z0 + S.z1) / 2, ex, S.z1 - S.z0], [S.x0 - ex / 2, (S.z0 + S.z1) / 2, ex, S.z1 - S.z0]] as const)
    m.caixa('madeira', '#8e5f34', [w, 0.12, d], [cx, H + 0.06, cz]);
  if (!L.agua) m.geo('liso', '#7cb648', new THREE.PlaneGeometry(600, 600), [0, -0.04, 0], [-Math.PI / 2, 0, 0]);
  // teto (face para baixo) e vigas
  const tg = new THREE.PlaneGeometry(S.x1 - S.x0, S.z1 - S.z0); m.geo('madeira', '#c99560', tg, [(S.x0 + S.x1) / 2, H, (S.z0 + S.z1) / 2], [Math.PI / 2, 0, 0]);
  for (let x = S.x0 + 1.25; x < S.x1; x += 2.5) m.caixa('madeira', '#8e5f34', [0.22, 0.26, S.z1 - S.z0], [x, H - 0.13, (S.z0 + S.z1) / 2]);
}

export const construirLugar: ConstruirLugar = (nome, plano) => {
  const L = (LUGARES as Record<string, LugarMundo>)[nome]; if (!L) throw new Error(`lugar inexistente: ${nome}`);
  const grupo = new THREE.Group(); grupo.name = 'lugar:' + nome;
  const descartar: { dispose(): void }[] = [];
  const terreno = construirTerreno(L); terreno.malha.visible = !L.semTerreno; grupo.add(terreno.malha); descartar.push(terreno);
  // peças: fundidas por material
  const baldes = new Map<Mat, THREE.BufferGeometry[]>();
  const luzes: { luz: THREE.PointLight; base: number; noturna: boolean; fase: number }[] = [];
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  const junta = (mapa: Map<Mat, THREE.BufferGeometry>) => { for (const [k, g] of mapa) (baldes.get(k) ?? baldes.set(k, []).get(k)!).push(g); };
  L.objetos.forEach((o, i) => {
    const chave = hashStr(o.id ?? `${o.tipo}:${o.pos[0].toFixed(1)}:${o.pos[2].toFixed(1)}`) + i;
    const m = montarObjeto(o.tipo, chave);
    const g = o.giro ?? 0, s = o.escala ?? 1;
    M.compose(new THREE.Vector3(...o.pos), Q.setFromAxisAngle(Y, g * RAD), new THREE.Vector3(s, s, s));
    junta(fundir(m.partes, M));
    const d = objs[o.tipo];
    if (d?.luz && luzes.length < 8) {
      const alt = o.tipo === 'poste' ? 3.5 : o.tipo === 'lareira' ? 0.5 : o.tipo === 'entrada-mina' ? 2.6 : d.tamanho[1] * 0.8;
      const fr = o.tipo === 'lareira' ? 0.6 : o.tipo === 'entrada-mina' ? 1.6 : 0;
      const p = new THREE.Vector3(0, alt * s, fr).applyMatrix4(M);
      const luz = new THREE.PointLight(d.luz.cor, 0, d.luz.alcance * 1.6, 1.6); luz.position.copy(p); grupo.add(luz);
      luzes.push({ luz, base: d.luz.intensidade, noturna: o.tipo !== 'lareira' && o.tipo !== 'entrada-mina', fase: i * 1.37 });
    }
  });
  if (L.sala) { const m = new Montador(); construirSala(L, m); junta(fundir(m.partes)); }
  if (L.agua && !L.semTerreno && !L.sala) {
    // muro do cais (pedra) e estacas do píer
    const m = new Montador();
    const [x0, , x1] = L.limites; const larg = (x1 - x0) + 200;
    m.caixa('pedra', '#c9bca8', [larg, 3.2, 1.2], [(x0 + x1) / 2, -1.6, -0.6]);
    const pier = L.pisos.find(p => p.tipo === 'madeira');
    if (pier) {
      const xs = pier.pontos.map(p => p[0]), zs = pier.pontos.map(p => p[1]);
      const px0 = Math.min(...xs), px1 = Math.max(...xs), pz0 = Math.min(...zs), pz1 = Math.max(...zs);
      m.caixa('madeira', '#c48c56', [px1 - px0, 0.25, pz1 - pz0], [(px0 + px1) / 2, -0.13, (pz0 + pz1) / 2]);
      for (let z = pz1 - 1.5; z > pz0; z -= 3) for (const x of [px0 + 0.15, px1 - 0.15]) { m.cil('madeira', '#7a5236', 0.14, 0.16, 3.6, [x, -1.6, z], 8); m.cil('madeira', '#7a5236', 0.15, 0.15, 0.6, [x, 0.3, z], 8); }
      for (const x of [px0 + 0.15, px1 - 0.15]) m.caixa('madeira', '#a8743f', [0.08, 0.08, pz1 - pz0], [x, 0.55, (pz0 + pz1) / 2]);
    }
    junta(fundir(m.partes));
  }
  for (const [k, gs] of baldes) {
    const g = mergeGeometries(gs, false); for (const x of gs) x.dispose(); if (!g) continue;
    const malha = new THREE.Mesh(g, material(k)); malha.castShadow = k !== 'chama' && k !== 'janela' && k !== 'janela-escura'; malha.receiveShadow = true;
    if (k === 'chama') malha.layers.set(CAMADA_SEM_TINTA);
    grupo.add(malha); descartar.push(g);
  }
  const vege = construirVegetacao(L); grupo.add(vege.grupo); descartar.push(vege);
  const agua = construirAgua(L); if (agua) { grupo.add(agua); descartar.push(agua.geometry, agua.material as THREE.Material); }
  const queimado = new Queimado();
  // o fogo é simulado num lugar só (mesma regra do compilar): só queima aqui se for este
  const lugarFogo = plano.fogo ? (plano.cenas.find(c => c.fx.some(f => f.startsWith('incendio')))?.lugar ?? (plano.cenas.find(c => c.t1 > plano.fogo!.defs[0].t0) ?? plano.cenas[0]).lugar) : null;
  const fogoAqui = lugarFogo === nome ? plano.fogo : null;

  return {
    grupo,
    atualizar(e: Estado) {
      TOM.uTempo.value = e.t;
      const noite = THREE.MathUtils.smoothstep(e.luz.escuridao, 0.4, 0.62);
      NOITE.value = e.cena.fx.includes('janelas-escuras') ? 0 : noite;
      TOM.uNeve.value = e.cena.fx.includes('neve') ? 0.92 : 0;
      if (L.interior) TOM.uSala.value.set(L.limites[0] - 0.5, L.limites[1] - 0.5, L.limites[2] + 0.5, L.limites[3] + 0.5); else TOM.uSala.value.set(1, 1, 0, 0);
      for (const l of luzes) {
        const tremor = 0.85 + 0.15 * Math.sin(e.t * 9.1 + l.fase) * Math.sin(e.t * 5.3 + l.fase * 2);
        l.luz.intensity = l.base * Math.PI * (l.noturna ? NOITE.value * 2.2 : (0.8 + noite * 1.6) * tremor);
      }
      queimado.preparar(fogoAqui); queimado.atualizar(e.t);
      vege.atualizar(e.t, fogoAqui);
    },
    dispose() { for (const d of descartar) d.dispose(); queimado.tex?.dispose(); },
  };
};

// ───────── objetos soltos / na mão ─────────
export const criarObjeto: CriarObjeto = (tipo) => {
  const d = objs[tipo]; const grupo = new THREE.Group(); grupo.name = 'objeto:' + tipo;
  const m = montarObjeto(tipo, hashStr(tipo));
  const descartar: { dispose(): void }[] = [];
  let vidro: THREE.MeshLambertMaterial | null = null;
  for (const [k, g] of fundir(m.partes)) {
    let mat = material(k);
    if (k === 'vidro-luz') { vidro = new THREE.MeshLambertMaterial({ vertexColors: true }); duasCores(vidro, { chave: 'base' }); mat = vidro; descartar.push(vidro); }
    const malha = new THREE.Mesh(g, mat); malha.castShadow = true; malha.receiveShadow = true; grupo.add(malha); descartar.push(g);
  }
  // chama (tocha): presa na ponta, base sobre o trapo; luz própria
  let chama: THREE.Group | null = null; let luz: THREE.PointLight | null = null;
  if (d?.luz) {
    luz = new THREE.PointLight(d.luz.cor, 0, d.luz.alcance * 1.5, 1.6); grupo.add(luz);
    const p = d.ponta ?? [0, d.tamanho[1], 0]; luz.position.set(p[0], p[1] + 0.12, p[2]);
    if (tipo === 'tocha') {
      chama = new THREE.Group(); chama.position.set(p[0], p[1] - 0.05, p[2]);
      const fora = new THREE.Mesh(gotaGeo(0.075, 0.3), new THREE.MeshBasicMaterial({ color: corLin('#ff8a2a').clone().multiplyScalar(1.6), toneMapped: false, fog: false }));
      const dentro = new THREE.Mesh(gotaGeo(0.042, 0.18), new THREE.MeshBasicMaterial({ color: corLin('#ffe27a').clone().multiplyScalar(2.0), toneMapped: false, fog: false }));
      dentro.position.y = 0.01; dentro.renderOrder = 2;
      chama.add(fora, dentro); chama.traverse(o => o.layers.set(CAMADA_SEM_TINTA)); grupo.add(chama);
      descartar.push(fora.geometry, dentro.geometry, fora.material as THREE.Material, dentro.material as THREE.Material);
    }
  }
  return {
    grupo,
    atualizar(eo, e) {
      const aceso = eo.aceso ?? false; const noite = THREE.MathUtils.smoothstep(e.luz.escuridao, 0.4, 0.62);
      const f = 0.82 + 0.18 * Math.sin(e.t * 17.3) * Math.sin(e.t * 7.1 + 1.3);
      if (chama) { chama.visible = aceso; chama.scale.set(1, f * (0.9 + 0.1 * Math.sin(e.t * 23)), 1); chama.rotation.z = 0.08 * Math.sin(e.t * 11.7); }
      if (luz && d.luz) luz.intensity = aceso ? d.luz.intensidade * 1.3 * (1 + 1.5 * noite) * f : 0;
      if (vidro) vidro.emissive.set(aceso ? '#ffc070' : '#000000').multiplyScalar(aceso ? 0.6 + noite : 0);
    },
    dispose() { for (const x of descartar) x.dispose(); },
  };
};

/** gota de chama (base arredondada, ponta para cima) */
function gotaGeo(r: number, h: number) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10; const y = u * h; const rr = r * Math.sin(Math.min(1, u * 2.2) * Math.PI / 2) * (1 - u) ** 0.8 * 1.3; pts.push(new THREE.Vector2(Math.max(0.0001, rr), y)); }
  return new THREE.LatheGeometry(pts, 10);
}
