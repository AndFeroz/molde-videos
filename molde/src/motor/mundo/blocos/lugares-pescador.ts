// DESENHO EM BLOCOS dos lugares da série do pescador: morro do farol, fundo do lago, boca do Bocarra e quarto do capitão.
import * as THREE from 'three';
import type { Estado } from '../../nucleo/tipos';
import type { ModuloLugar, ModuloObjeto } from '../../nucleo/render-tipos';
import { hashStr } from '../../nucleo/util';
import type { LugarMundo } from '../lugares/base';
import { agua, espelhar, nuvens } from './cenario';
import { LUZ_BLOCOS, Obra, sorteio } from './obra';
import { PECAS } from './pecas';

const TABUAS = ['#b98468', '#ab765c', '#c49074', '#b27e64'];
const pecasDoLugar = (o: Obra, L: LugarMundo) => { L.objetos.forEach((p, i) => { const f = PECAS[p.tipo]; if (f) f(o.em(p.pos, p.giro ?? 0, p.escala ?? 1), hashStr(p.id ?? `${p.tipo}${i}`) % 6 + i); }); o.em([0, 0, 0]); };
const soltar = (g: THREE.Group) => g.traverse(x => { const m = x as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); });

function farolFora(L: LugarMundo): ModuloLugar {
  const r = sorteio(41), perto = new Obra(r, 2), longe = new Obra(r, 1), grupo = new THREE.Group(); grupo.name = 'lugar-blocos:farol-fora';
  for (let x = -18; x < 18; x += 1.25) for (let z = -18; z < 18; z += 1.25) { const cx = x + 0.62, cz = z + 0.62, d = Math.hypot(cx, cz); if (d > 17.6) continue;
    const y = d < 13.4 ? 0 : -Math.ceil((d - 13.4) / 1.2) * 1.5, tr = Math.abs(cx - Math.sin(cz * 0.35) * 0.5) < 1.5 && cz > 0.6; (d < 9 ? perto : longe).bloco(y < -4 ? '#ffe6bd' : tr ? ['#f0dcc6', '#e6cfb8', '#f5e4d2'][Math.floor(r() * 3)] : ['#6fcf52', '#7ad85a', '#64c44c'][Math.floor(r() * 3)], [1.245, y < 0 ? 3 : 0.6, 1.245], [cx, y - (y < 0 ? 1.5 : 0.3), cz], { canto: 0.06, varia: 0.05, ao: 0.3 }); }
  for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = 3.5 + r() * 9, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < 2.2 && z > 0) continue; perto.bloco(['#ff6f91', '#ffffff', '#ff8a5c', '#b08cff'][i % 4], [0.18, 0.18, 0.18], [x, 0.08, z], { canto: 0.06 }); }
  PECAS.farol(perto.em([0, 0, -2.3], 0, 1.05), 0); perto.em([0, 0, 0]); pecasDoLugar(perto, L);
  // outra margem: morros e vila ao longe, em volta
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.28, R = 72 + r() * 22, h = 3 + r() * 7, x = Math.sin(a) * R, z = Math.cos(a) * R; longe.bloco(i % 3 ? '#4fb27a' : '#63c957', [15, h + 4, 13], [x, h / 2 - 5.5, z], { canto: 1.2, ao: 0.4 }); if (i % 3 === 0) PECAS.casa(longe.em([Math.sin(a) * (R - 8), -4.2, Math.cos(a) * (R - 8)], a * 180 / Math.PI + 180, 0.8), i); longe.em([0, 0, 0]); }
  const malhas = [...perto.malhas(), ...longe.malhas()], ceu = nuvens(), mar = agua(L.agua!.nivel), ref = espelhar(malhas.filter(m => m.castShadow), L.agua!.nivel), luz = new THREE.PointLight('#ffd08a', 0, 18, 1.4); luz.position.set(1.8, 3.6, 2.6); grupo.add(...malhas, ceu.grupo, ceu.lua, mar, ref.g, luz);
  const branco = new THREE.Color(1, 1, 1);
  return { grupo, atualizar(e) {
    const esc = e.luz.escuridao; LUZ_BLOCOS.uTempo.value = e.t; LUZ_BLOCOS.uNoite.value = THREE.MathUtils.smoothstep(esc, 0.4, 0.62); LUZ_BLOCOS.uCeu.value.set(e.luz.sol.cor).lerp(branco, 0.55).multiplyScalar(0.8 * (1 - 0.72 * esc)); LUZ_BLOCOS.uAstroCor.value.setRGB(0, 0, 0);
    ceu.mat.color.set(e.luz.ceuHorizonte).lerp(branco, e.luz.hora === 'tarde' || e.luz.hora === 'manha' ? 0.93 : 0.35).multiplyScalar(1.36 * (1 - 0.72 * esc)); ceu.lua.visible = e.luz.hora === 'noite'; luz.intensity = esc > 0.8 ? 16 : 0;
  }, dispose() { soltar(grupo); ref.m.dispose(); ceu.mat.dispose(); ceu.matLua.dispose(); } };
}

function fundoLago(L: LugarMundo): ModuloLugar {
  const r = sorteio(63), o = new Obra(r, 2), grupo = new THREE.Group(); grupo.name = 'lugar-blocos:fundo-lago'; grupo.userData.neblina = { cor: '#1f86b8', perto: 9, longe: 46 };
  for (let x = -34; x < 34; x += 1.7) for (let z = -34; z < 12; z += 1.7) { const d = Math.hypot(x, z), h = d > 13 ? Math.round(Math.sin(x * 0.4) * 1.2 + Math.cos(z * 0.5) + (d - 13) * 0.2) * 0.4 : 0; o.bloco(['#f3dcae', '#ebd09c', '#f8e6c0'][Math.floor(r() * 3)], [1.69, 1.6, 1.69], [x + 0.85, h - 0.8 - r() * 0.05, z + 0.85], { canto: 0.12, varia: 0.05, ao: 0.2 }); }
  for (let i = 0; i < 42; i++) { const a = r() * 6.28, d = 4.6 + r() * 16, x = Math.sin(a) * d, z = -Math.abs(Math.cos(a) * d) + 1, n = 3 + Math.floor(r() * 6), c = ['#2fae62', '#57c84f', '#1f8f6e', '#b04fc0'][i % 4]; for (let q = 0; q < n; q++) o.bloco(c, [0.26 - q * 0.015, 0.56, 0.2], [x + Math.sin(q * 0.9 + i) * 0.14, 0.25 + q * 0.5, z], { rot: [0, i, Math.sin(q + i) * 0.16], canto: 0.08, varia: 0.12 }); }
  for (let i = 0; i < 16; i++) { const x = (r() - 0.5) * 22, z = -3 - r() * 10; o.bloco(['#ff7f6b', '#ffb347', '#ff6fa0'][i % 3], [0.5, 0.3 + r() * 0.5, 0.5], [x, 0.2, z], { canto: 0.14 }).bloco(['#ff9f8b', '#ffc877', '#ff9fc0'][i % 3], [0.24, 0.6, 0.24], [x + 0.25, 0.42, z], { canto: 0.09 }); }
  for (const x of [-8.4, -4.8]) for (let i = 0; i < 4; i++) o.bloco('#6b3b2a', [0.5, 14, 0.5], [x, 6.6, -2 - i * 4.4], { canto: 0.08 }).bloco('#3f8f5a', [0.6, 0.5 + r(), 0.6], [x, 0.6 + r() * 2, -2 - i * 4.4], { canto: 0.12 });
  pecasDoLugar(o, L);
  const malhas = o.malhas(); grupo.add(...malhas);
  const fundo = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', fragmentShader: 'varying vec3 p; void main() { float h = clamp( p.y / 60.0 + 0.12, 0.0, 1.0 ); gl_FragColor = vec4( mix( vec3( 0.012, 0.2, 0.42 ), vec3( 0.14, 0.72, 0.86 ), pow( h, 0.75 ) ), 1.0 ); }' })); fundo.renderOrder = -5; grupo.add(fundo);
  const mr = new THREE.MeshBasicMaterial({ color: '#bff6ff', transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), raios = [-7, -3, 1.5, 5, 9].map((x, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3 + (i % 2) * 0.8, 26), mr); m.position.set(x, 9, -8 - (i % 3) * 2.5); m.rotation.z = 0.28; grupo.add(m); return m; });
  const bo = Array.from({ length: 34 }, (_, i) => { const b = new Obra(r, 2), t = 0.07 + r() * 0.17; b.bloco('#d8f8ff', [t, t, t], [0, 0, 0], { canto: t * 0.45, ao: 0, brilho: true }); const [m] = b.malhas(); m.userData = { x: (r() - 0.5) * 15, z: 1.6 - r() * 10, v: 0.5 + r() * 0.9, f: r() * 9 }; grupo.add(m); void i; return m; });
  return { grupo, atualizar(e) {
    LUZ_BLOCOS.uTempo.value = e.t; LUZ_BLOCOS.uNoite.value = 0; LUZ_BLOCOS.uCeu.value.setRGB(0.3, 0.52, 0.62); LUZ_BLOCOS.uAstroCor.value.setRGB(0, 0, 0);
    for (const m of bo) { const u = m.userData; m.position.set(u.x + 0.15 * Math.sin(e.t * 2 + u.f), (u.f + e.t * u.v) % 9, u.z); } raios.forEach((m, i) => { m.position.x += 0; m.rotation.z = 0.28 + 0.04 * Math.sin(e.t * 0.7 + i); });
  }, dispose() { soltar(grupo); mr.dispose(); (fundo.material as THREE.Material).dispose(); } };
}

function bocaBocarra(L: LugarMundo): ModuloLugar {
  const r = sorteio(77), o = new Obra(r, 3), grupo = new THREE.Group(); grupo.name = 'lugar-blocos:boca-bocarra'; grupo.userData.neblina = { cor: '#2a0a26', perto: 12, longe: 34 };
  const G = ['#c23a68', '#b2325e', '#d04774'];
  for (let i = 0; i < 9; i++) { const z = 3.4 - i * 1.7, k = 1 - Math.max(0, i - 4) * 0.13, W = 7.4 * k, H = 6.4 * k; // arcos de gengiva até a garganta
    for (const s of [-1, 1]) o.bloco(G[i % 3], [1.6, H * 0.75, 1.75], [s * W, H * 0.3, z], { canto: 0.5, ao: 0.4 }).bloco(G[(i + 1) % 3], [2.4, 1.6, 1.75], [s * W * 0.8, H * 0.78, z], { rot: [0, 0, s * 0.75], canto: 0.5, ao: 0.1 }); o.bloco(G[(i + 2) % 3], [W * 1.4, 1.3, 1.75], [0, H, z], { canto: 0.45, ao: 0 });
    o.bloco('#8e2250', [15 * k, 1.2, 1.75], [0, -0.75, z], { canto: 0.3, ao: 0.3 });
  }
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) o.bloco(['#ff6f8e', '#ff7f9b'][i % 2], [3.5, 0.7, 1.5], [s * 1.72, -0.35, 4 - i * 1.45], { canto: 0.3, ao: 0.35, rot: [0, 0, s * 0.05] });   // língua com sulco
  o.bloco('#1a0616', [9, 9, 0.5], [0, 2.5, -11.8], { canto: 0.2, ao: 0 }).bloco('#ff5a78', [0.9, 1.9, 0.9], [0, 4.1, -9], { canto: 0.4, ao: 0.4 }).bloco('#ff7f9b', [1.2, 0.9, 1.1], [0, 3.1, -9], { canto: 0.42 });
  for (let i = 0; i < 11; i++) { const x = -6.2 + i * 1.24, g = i % 2 ? 1.1 : 1.7; o.bloco('#fff6df', [0.95, g, 0.8], [x, 5.9 - g / 2, 4.6 - Math.abs(x) * 0.12], { canto: 0.24, ao: 0.15 }); if (Math.abs(x) > 2.4) o.bloco('#fff6df', [0.95, 0.9 + (i % 2) * 0.4, 0.8], [x, 0.4, 4.6 - Math.abs(x) * 0.12], { canto: 0.24, ao: 0.2 }); }
  pecasDoLugar(o, L);
  const malhas = o.malhas(), a = new THREE.PointLight('#ff9fb0', 60, 26, 1.2), b = new THREE.PointLight('#fff0d0', 34, 18, 1.2); a.position.set(0, 4.6, -4); b.position.set(1.4, 4.4, 4.4); grupo.add(...malhas, a, b);
  return { grupo, atualizar(e) { LUZ_BLOCOS.uTempo.value = e.t; LUZ_BLOCOS.uNoite.value = 0; LUZ_BLOCOS.uCeu.value.setRGB(0.42, 0.3, 0.34); LUZ_BLOCOS.uAstroCor.value.setRGB(0, 0, 0); grupo.scale.y = 1 + 0.012 * Math.sin(e.t * 1.6); }, dispose() { soltar(grupo); } };
}

function quartoCapitao(L: LugarMundo): ModuloLugar {
  const r = sorteio(29), o = new Obra(r, 2), grupo = new THREE.Group(); grupo.name = 'lugar-blocos:quarto-capitao'; const P = ['#4f86b8', '#477cae', '#5890c2'];
  for (let z = -3.8; z < 6; z += 0.6) o.bloco(TABUAS[Math.abs(Math.round(z * 10)) % 4], [9.4, 0.2, 0.57], [0, -0.1, z + 0.3], { canto: 0.04, varia: 0.12 });
  for (let i = 0; i < 16; i++) { const x = -4.4 + i * 0.59; for (const [y, h] of [[0.6, 1.2], [2.05, 1.7], [3.7, 1.6]]) { if (y === 2.05 && Math.abs(x + 1.9) < 1.05) continue; o.bloco(P[i % 3], [0.58, h, 0.24], [x, y, -3.9], { canto: 0.05, varia: 0.06 }); } }
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const z = -3.6 + i * 0.6; o.bloco(P[i % 3], [0.24, 4.5, 0.58], [s * 4.6, 2.25, z], { canto: 0.05, varia: 0.06 }); }
  o.bloco('#fff3e2', [9.3, 0.3, 0.14], [0, 0.15, -3.72], { canto: 0.04 }).bloco('#6f3f28', [9.4, 0.3, 0.4], [0, 4.45, -3.75]);
  for (const x of [-2.95, -0.85]) o.bloco('#fff3e2', [0.2, 2, 0.4], [x, 2.05, -3.85]); for (const y of [1.1, 3]) o.bloco('#fff3e2', [2.3, 0.2, 0.5], [-1.9, y, -3.8]);
  for (const s of [-1, 1]) o.bloco('#d8433a', [0.42, 2.1, 0.2], [-1.9 + s * 1.3, 2.1, -3.55], { canto: 0.08 }); o.bloco('#ffcf3f', [3.2, 0.12, 0.14], [-1.9, 3.3, -3.5]);
  // retrato do próprio capitão
  o.bloco('#ffcf3f', [1.3, 1.5, 0.12], [2.3, 2.75, -3.72], { canto: 0.04 }).bloco('#3a6a4a', [1.1, 1.3, 0.12], [2.3, 2.75, -3.69], { canto: 0.03 }).bloco('#8a4a30', [0.8, 0.36, 0.1], [2.3, 2.28, -3.64]).bloco('#ffe2c2', [0.5, 0.46, 0.1], [2.3, 2.7, -3.62]).bloco('#d8622a', [0.4, 0.1, 0.08], [2.3, 2.6, -3.56]).bloco('#3a2233', [0.62, 0.16, 0.12], [2.3, 2.98, -3.6]).bloco(FERROT, [0.07, 0.09, 0.06], [2.18, 2.78, -3.56]).bloco(FERROT, [0.07, 0.09, 0.06], [2.42, 2.78, -3.56]);
  o.bloco('#8a4c33', [0.6, 0.7, 0.6], [0.35, 0.35, -3.2]); PECAS.lampiao(o.em([0.35, 0.7, -3.2], 0, 1.3), 0); o.em([0, 0, 0]); pecasDoLugar(o, L);
  const malhas = o.malhas(), ceu = nuvens(), a = new THREE.PointLight('#ffb860', 34, 16, 1.3), b = new THREE.PointLight('#8fa8ff', 14, 10, 1.3); a.position.set(0.5, 2.4, -1.6); b.position.set(-1.9, 2.3, -2.6); grupo.add(...malhas, ceu.grupo, ceu.lua, a, b);
  return { grupo, atualizar(e: Estado) { const esc = e.luz.escuridao; LUZ_BLOCOS.uTempo.value = e.t; LUZ_BLOCOS.uNoite.value = 1; LUZ_BLOCOS.uCeu.value.setRGB(0.55, 0.5, 0.58).multiplyScalar(1 - 0.35 * esc); LUZ_BLOCOS.uAstroCor.value.setRGB(0, 0, 0); ceu.mat.color.set(e.luz.ceuHorizonte).multiplyScalar(0.7); ceu.lua.visible = e.luz.hora === 'noite'; a.intensity = 32 * (0.95 + 0.05 * Math.sin(e.t * 9)); }, dispose() { soltar(grupo); ceu.mat.dispose(); ceu.matLua.dispose(); } };
}
const FERROT = '#2b1a14';

export const LUGARES_PESCADOR: Record<string, (L: LugarMundo) => ModuloLugar> = { 'farol-fora': farolFora, 'fundo-lago': fundoLago, 'boca-bocarra': bocaBocarra, 'quarto-capitao': quartoCapitao };

/** linha de pesca ou corda esticada entre dois pontos vivos: personagem (mão), "objeto:<id>" ou [x, y, z] (dados em `liga`) */
export function linhaViva(grossa: boolean): ModuloObjeto {
  const grupo = new THREE.Group(), N = 14, mats = (grossa ? ['#e6c48e', '#cfa768'] : ['#ffffff', '#fff3d8']).map(c => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: grossa ? 0.25 : 0.55 })), g = new THREE.BoxGeometry(1, 1, 1), seg = Array.from({ length: N }, (_, i) => { const m = new THREE.Mesh(g, mats[i % 2]); m.castShadow = grossa; grupo.add(m); return m; });
  const A = new THREE.Vector3(), B = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Vector3(), w = grossa ? 0.13 : 0.055;
  const ponto = (v: THREE.Vector3, x: string | [number, number, number] | undefined, e: Estado) => {
    if (Array.isArray(x)) return v.set(...x); if (x?.startsWith('objeto:')) { const o = e.objetos.find(k => k.id === x.slice(7)); return o ? v.set(o.pos[0], o.pos[1] + 0.35 * o.escala, o.pos[2]) : v.set(0, -50, 0); }
    const pp = e.personagens.find(k => k.id === x); if (!pp) return v.set(0, -50, 0); const f = 0.42 * pp.altura / 1.75; return v.set(pp.pos[0] + Math.sin(pp.rumo) * f, pp.pos[1] + pp.altura * 0.56, pp.pos[2] + Math.cos(pp.rumo) * f);
  };
  return { grupo, atualizar(eo, e) {
    grupo.position.set(0, 0, 0); grupo.quaternion.identity(); grupo.scale.setScalar(1); const L = (eo as { liga?: [string | [number, number, number], string | [number, number, number]]; folga?: number }); ponto(A, L.liga?.[0], e); ponto(B, L.liga?.[1], e); const folga = L.folga ?? 0.04;
    for (let i = 0; i < N; i++) { const u = i / N, v = (i + 1) / N, treme = grossa ? 0 : 0.012 * Math.sin(e.t * 60 + i); p.lerpVectors(A, B, u); p.y -= 4 * folga * u * (1 - u) + treme; q.lerpVectors(A, B, v); q.y -= 4 * folga * v * (1 - v) - treme; const m = seg[i]; m.position.addVectors(p, q).multiplyScalar(0.5); m.scale.set(w, w, p.distanceTo(q) * 1.03); m.lookAt(q); }
  }, dispose() { g.dispose(); for (const m of mats) m.dispose(); } };
}
