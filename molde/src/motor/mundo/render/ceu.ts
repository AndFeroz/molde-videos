// Ambiente: céu em gradiente (cúpula com shader, disco do sol no pôr do sol, estrelas à noite), nuvens pintadas,
// sol com sombra (frustum centrado no alvo da câmera), hemisfério e neblina da cor do horizonte.
import * as THREE from 'three';
import type { CriarAmbiente } from '../../nucleo/render-tipos';
import { CAMADA_SEM_TINTA } from '../../nucleo/tipos';
import type { Estado } from '../../nucleo/tipos';
import { lugar as getLugar } from '../../nucleo/lugares';
import { TOM } from './tom';
import { texNuvem, semente } from './pintura';

const VERT = `varying vec3 vDir; void main() { vDir = normalize( position ); vec4 p = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); gl_Position = p.xyww; }`;
const FRAG = `
uniform vec3 uTopo; uniform vec3 uHorizonte; uniform vec3 uSolDir; uniform vec3 uSolCor; uniform float uDisco; uniform float uNoite;
varying vec3 vDir;
float h21( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
void main() {
  vec3 d = normalize( vDir );
  float e = d.y;
  float k = pow( smoothstep( -0.02, 0.55, e ), 0.55 );
  vec3 c = mix( uHorizonte, uTopo, k );
  c = mix( c, uHorizonte * 0.92, smoothstep( 0.0, -0.15, e ) );
  float s = max( dot( d, uSolDir ), 0.0 );
  c += uSolCor * ( pow( s, 6.0 ) * 0.22 + pow( s, 60.0 ) * 0.35 ) * uDisco;
  c = mix( c, uSolCor * 1.25 + vec3( 0.25 ), smoothstep( 0.99955, 0.9997, s ) * uDisco );
  // estrelas
  vec2 g = floor( vec2( atan( d.z, d.x ) * 120.0, e * 160.0 ) );
  float st = step( 0.9965, h21( g ) ) * smoothstep( 0.05, 0.4, e ) * uNoite;
  c += vec3( st * 0.9 );
  gl_FragColor = vec4( c, 1.0 );
  #include <colorspace_fragment>
}`;

const lin = (hex: string, out = new THREE.Vector3()) => { const c = new THREE.Color(hex); return out.set(c.r, c.g, c.b); };
const lum = (v: THREE.Vector3) => 0.2126 * v.x + 0.7152 * v.y + 0.0722 * v.z;

export const criarAmbiente: CriarAmbiente = (cena) => {
  const grupo = new THREE.Group(); grupo.name = 'ambiente';
  // céu
  const U = { uTopo: { value: new THREE.Color() }, uHorizonte: { value: new THREE.Color() }, uSolDir: { value: new THREE.Vector3(0, 1, 0) }, uSolCor: { value: new THREE.Color() }, uDisco: { value: 0 }, uNoite: { value: 0 } };
  const ceuMat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false, fog: false });
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), ceuMat); ceu.frustumCulled = false; ceu.renderOrder = -1000;
  ceu.layers.set(CAMADA_SEM_TINTA); // fundo: sem contorno de tinta
  grupo.add(ceu);
  // nuvens (3 tons pintados; tingidas pela hora)
  const nuvens = new THREE.Group(); nuvens.name = 'nuvens'; const r = semente(77);
  const nuvMats: THREE.SpriteMaterial[] = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.SpriteMaterial({ map: texNuvem(i % 5), fog: false, depthWrite: false, transparent: true });
    const sp = new THREE.Sprite(m); const az = r() * Math.PI * 2, el = (3 + r() * 16) * Math.PI / 180, dist = 700;
    sp.position.set(Math.sin(az) * Math.cos(el) * dist, Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    const s = 110 + r() * 120; sp.scale.set(s, s * 0.5, 1); sp.renderOrder = -999; sp.layers.set(CAMADA_SEM_TINTA);
    nuvens.add(sp); nuvMats.push(m);
  }
  grupo.add(nuvens);
  // luzes
  const sol = new THREE.DirectionalLight('#ffffff', 3); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); const sc = sol.shadow.camera; sc.left = -35; sc.right = 35; sc.top = 35; sc.bottom = -35; sc.near = 1; sc.far = 400;
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.04;
  const hemi = new THREE.HemisphereLight('#bcd', '#655', 1);
  grupo.add(sol, sol.target, hemi);
  cena.fog = new THREE.Fog('#cfe3f4', 30, 400);
  const fog = cena.fog as THREE.Fog;
  const v = new THREE.Vector3(), w = new THREE.Vector3();

  return {
    grupo,
    atualizar(e: Estado) {
      const L = e.luz; const cam = e.camera;
      let interior = false; try { interior = getLugar(e.lugar).interior; } catch { /* lugar desconhecido */ }
      ceu.position.set(...cam.pos); nuvens.position.set(...cam.pos);
      U.uTopo.value.set(L.ceuTopo); U.uHorizonte.value.set(L.ceuHorizonte);
      U.uSolDir.value.set(...L.dirSol).normalize(); U.uSolCor.value.set(L.sol.cor);
      U.uDisco.value = THREE.MathUtils.smoothstep(25 - L.sol.elevacao, 0, 18) * (L.escuridao > 0.8 ? 0.35 : 1) * (L.hora === 'tempestade' ? 0 : 1);
      U.uNoite.value = THREE.MathUtils.smoothstep(L.escuridao, 0.6, 0.95);
      // nuvens: claras de dia, pêssego no pôr do sol, azuladas à noite, cinza na tempestade
      const tint = new THREE.Color(L.hora === 'tempestade' ? '#9aa3b6' : '#ffffff').lerp(new THREE.Color(L.ceuHorizonte), 0.25 + 0.4 * L.escuridao);
      for (const m of nuvMats) { m.color.copy(tint); m.opacity = L.hora === 'noite' ? 0.55 : 0.95; }
      fog.color.set(L.neblina.cor); fog.near = interior ? 40 : L.neblina.perto; fog.far = interior ? 200 : L.neblina.longe;
      // luz duas-cores do mundo
      lin(L.sol.cor, v).multiplyScalar(L.sol.intensidade * 0.86);
      TOM.uLuz.value.copy(v);
      const alvo = lum(v) * (interior ? 0.72 : 0.42 + 0.18 * L.ambiente.intensidade);
      lin(L.sombra, w).lerp(lin(L.ambiente.cor), 0.35); if (interior) w.lerp(new THREE.Vector3(1, 0.78, 0.6), 0.35);
      w.multiplyScalar(alvo / Math.max(1e-4, lum(w)));
      TOM.uSombra.value.copy(w);
      TOM.uSat.value = L.saturacao;
      // sol "de verdade" (sombras e materiais de terceiros)
      const alvoCam = new THREE.Vector3(...cam.alvo);
      const dir = new THREE.Vector3(...L.dirSol).normalize();
      sol.position.copy(alvoCam).addScaledVector(dir, 150); sol.target.position.copy(alvoCam); sol.target.updateMatrixWorld();
      sol.color.set(L.sol.cor); sol.intensity = L.sol.intensidade * Math.PI * 0.86;
      const dist = Math.hypot(cam.pos[0] - cam.alvo[0], cam.pos[1] - cam.alvo[1], cam.pos[2] - cam.alvo[2]);
      const R = THREE.MathUtils.clamp(dist * 1.15 + 10, 14, 45) * (L.sol.elevacao < 15 ? 1.25 : 1);
      if (sc.right !== R) { sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.updateProjectionMatrix(); }
      sol.shadow.bias = L.sol.elevacao < 15 ? -0.0008 : -0.0004; sol.shadow.normalBias = 0.03 * R / 20;
      hemi.color.set(L.ambiente.cor); hemi.groundColor.set(L.sombra); hemi.intensity = L.ambiente.intensidade * Math.PI * 0.6;
    },
    dispose() { ceu.geometry.dispose(); ceuMat.dispose(); for (const m of nuvMats) m.dispose(); },
  };
};
