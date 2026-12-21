// Montador de peças: junta primitivas (caixa, cilindro, bolha...) com cor de vértice e material nomeado,
// gera UV em metros por projeção de caixa e depois funde tudo por material (poucas chamadas de desenho).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { texMaterial } from './pintura';

export type Mat = 'reboco' | 'madeira' | 'telhado' | 'pedra' | 'tijolo' | 'metal' | 'liso' | 'folha' | 'palha' | 'rocha' | 'tecido'
  | 'janela' | 'janela-escura' | 'chama' | 'vidro-luz' | 'agua-parada';
export interface Parte { geo: THREE.BufferGeometry; mat: Mat }
type V3 = [number, number, number];

const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
const corCache = new Map<string, THREE.Color>();
export const corLin = (h: string) => { let c = corCache.get(h); if (!c) { c = new THREE.Color(h); corCache.set(h, c); } return c; };

export class Montador {
  partes: Parte[] = [];
  /** adiciona geometria já pronta (no espaço local do objeto) */
  geo(mat: Mat, cor: string, g: THREE.BufferGeometry, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], esc: V3 = [1, 1, 1], plano = false) {
    let geo = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
    tmpE.set(rot[0], rot[1], rot[2]); tmpQ.setFromEuler(tmpE);
    tmpM.compose(new THREE.Vector3(...pos), tmpQ, new THREE.Vector3(...esc));
    geo.applyMatrix4(tmpM);
    if (plano) geo.computeVertexNormals(); // não indexada: normal por face (quinas duras)
    const c = corLin(cor); const n = geo.attributes.position.count; const cs = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(cs, 3));
    this.partes.push({ geo, mat });
    return geo;
  }
  caixa(mat: Mat, cor: string, t: V3, p: V3, r: V3 = [0, 0, 0]) { return this.geo(mat, cor, new THREE.BoxGeometry(...t), p, r); }
  cil(mat: Mat, cor: string, rt: number, rb: number, h: number, p: V3, seg = 10, r: V3 = [0, 0, 0], esc: V3 = [1, 1, 1]) {
    return this.geo(mat, cor, new THREE.CylinderGeometry(rt, rb, h, seg, 1), p, r, esc);
  }
  bolha(mat: Mat, cor: string, raio: number, p: V3, esc: V3 = [1, 1, 1], det = 1, r: V3 = [0, 0, 0]) {
    return this.geo(mat, cor, new THREE.IcosahedronGeometry(raio, det), p, r, esc, true);
  }
  toro(mat: Mat, cor: string, R: number, rr: number, p: V3, r: V3 = [0, 0, 0], arco = Math.PI * 2, seg = 16) {
    return this.geo(mat, cor, new THREE.TorusGeometry(R, rr, 6, seg, arco), p, r);
  }
  /** telhado de duas águas: cumeeira ao longo de X, largura w (X), profundidade d (Z), altura h, base em y */
  telhado(mat: Mat, cor: string, w: number, d: number, h: number, p: V3, ry = 0, esp = 0.18) {
    const hw = w / 2, hd = d / 2;
    const s = new THREE.Shape(); s.moveTo(-hd, 0); s.lineTo(0, h); s.lineTo(hd, 0); s.lineTo(hd - esp, 0); s.lineTo(0, h - esp * 1.3); s.lineTo(-hd + esp, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
    g.translate(0, 0, -hw); g.rotateY(Math.PI / 2); // extrusão ao longo de X
    return this.geo(mat, cor, g, p, [0, ry, 0], [1, 1, 1], true);
  }
  /** empena (triângulo maciço) ao longo de X: parede triangular sob o telhado */
  empena(mat: Mat, cor: string, w: number, d: number, h: number, p: V3, ry = 0) {
    const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(0, h); s.lineTo(d / 2, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2);
    return this.geo(mat, cor, g, p, [0, ry, 0], [1, 1, 1], true);
  }
}

/** UV em metros por projeção de caixa (pela normal dominante) */
export function uvMetros(geo: THREE.BufferGeometry, metros: number) {
  const p = geo.attributes.position, n = geo.attributes.normal; const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u: number, v: number;
    if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (ax >= az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv[i * 2] = u / metros; uv[i * 2 + 1] = v / metros;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

/** funde as partes por material; `mundo` = matriz da peça no lugar (opcional) */
export function fundir(partes: Parte[], mundo?: THREE.Matrix4): Map<Mat, THREE.BufferGeometry> {
  const por = new Map<Mat, THREE.BufferGeometry[]>();
  for (const pt of partes) {
    const g = pt.geo.clone();
    uvMetros(g, texMaterial(pt.mat).metros); // UV no espaço da peça: a textura não "escorrega"
    if (mundo) g.applyMatrix4(mundo);
    (por.get(pt.mat) ?? por.set(pt.mat, []).get(pt.mat)!).push(g);
  }
  const out = new Map<Mat, THREE.BufferGeometry>();
  for (const [m, gs] of por) { const g = mergeGeometries(gs, false); if (g) out.set(m, g); for (const x of gs) x.dispose(); }
  return out;
}
