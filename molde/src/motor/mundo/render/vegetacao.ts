// Vegetação que queima: trigo (dossel contínuo na altura do combustível + espigas instanciadas) e mato (arbustos instanciados).
// Tudo calculado a partir de e.t (determinístico): onde queimou, o trigo abaixa, escurece e some; o mato encolhe e vira carvão.
import * as THREE from 'three';
import type { Combustivel, FogoPlano, Vec2 } from '../../nucleo/tipos';
import type { LugarMundo } from '../lugares/base';
import { queimaEm } from '../../efeitos/fogo';
import { duasCores } from './tom';
import { semente, texMaterial } from './pintura';

function dentro(p: Vec2, poly: Vec2[]) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < (xj - xi) * (p[1] - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}

/** dossel: células de `passo` m dentro do polígono, topo em altura+h, com saia vertical nas bordas */
function dossel(L: LugarMundo, c: Combustivel, passo: number) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of c.poligono) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
  const nx = Math.ceil((x1 - x0) / passo), nz = Math.ceil((z1 - z0) / passo);
  const tem = (i: number, k: number) => i >= 0 && k >= 0 && i < nx && k < nz && dentro([x0 + (i + 0.5) * passo, z0 + (k + 0.5) * passo], c.poligono);
  const pos: number[] = [], chao: number[] = [], topo: number[] = [], nor: number[] = [];
  const h = c.altura;
  const ondula = (x: number, z: number) => h * (0.92 + 0.08 * Math.sin(x * 1.3 + z * 0.7) * Math.cos(z * 1.1));
  const V = (x: number, z: number, emCima: boolean) => { const g = L.altura(x, z); pos.push(x, emCima ? g + ondula(x, z) : g - 0.05, z); chao.push(g); topo.push(emCima ? 1 : 0); };
  for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
    if (!tem(i, k)) continue;
    const ax = x0 + i * passo, az = z0 + k * passo, bx = ax + passo, bz = az + passo;
    V(ax, az, true); V(ax, bz, true); V(bx, bz, true); V(ax, az, true); V(bx, bz, true); V(bx, az, true);
    // saias nas bordas (normal para fora)
    const saia = (px: number, pz: number, qx: number, qz: number) => { V(px, pz, true); V(px, pz, false); V(qx, qz, false); V(px, pz, true); V(qx, qz, false); V(qx, qz, true); };
    if (!tem(i, k + 1)) saia(ax, bz, bx, bz);
    if (!tem(i, k - 1)) saia(bx, az, ax, az);
    if (!tem(i + 1, k)) saia(bx, bz, bx, az);
    if (!tem(i - 1, k)) saia(ax, az, ax, bz);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aChao', new THREE.Float32BufferAttribute(chao, 1));
  g.setAttribute('aTopo', new THREE.Float32BufferAttribute(topo, 1));
  g.computeVertexNormals(); void nor;
  // uv em metros (topo: xz; saia: comprimento × altura)
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const vert = Math.abs(n.getY(i)) < 0.5; uv[i * 2] = (vert ? p.getX(i) + p.getZ(i) : p.getX(i)) / 1.5; uv[i * 2 + 1] = (vert ? p.getY(i) * 1.6 : p.getZ(i)) / 1.5; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

function espiga() {
  const pos: number[] = []; const poe = (g: THREE.BufferGeometry) => { const n = g.index ? g.toNonIndexed() : g; pos.push(...(n.attributes.position.array as Float32Array)); };
  const haste = new THREE.CylinderGeometry(0.009, 0.012, 0.3, 3, 1, true); haste.translate(0, 0.08, 0); poe(haste);
  for (let k = 0; k < 4; k++) { const g = new THREE.OctahedronGeometry(0.05 - k * 0.006, 0); g.scale(0.85, 1.35, 0.85); g.translate(k === 3 ? 0 : k % 2 ? 0.024 : -0.024, 0.22 + k * 0.062, 0); poe(g); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.scale(1.7, 1.45, 1.7);
  // normal toda para cima: a espiga pega a luz do dossel e o contorno não vira um monte de risco preto de longe
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); return g;
}

export interface Vegetacao { grupo: THREE.Group; atualizar(t: number, fogo: FogoPlano | null): void; dispose(): void }

export function construirVegetacao(L: LugarMundo): Vegetacao {
  const grupo = new THREE.Group(); const descartar: { dispose(): void }[] = [];
  const insts: { malha: THREE.InstancedMesh; base: THREE.Matrix4[]; xz: Vec2[]; cor: THREE.Color[]; tipo: string }[] = [];
  const r = semente(L.nome.length * 71 + 3);
  for (const c of L.combustiveis) {
    if (c.tipo === 'trigo' || c.tipo === 'feno') {
      const geo = dossel(L, c, 0.6);
      const mat = new THREE.MeshLambertMaterial({ color: c.tipo === 'trigo' ? '#f7c443' : '#e6c768', map: texMaterial('palha').tex, side: THREE.DoubleSide });
      duasCores(mat, {
        chave: 'dossel',
        declVert: 'attribute float aChao; attribute float aTopo; varying float vQ;',
        vertice: `{ float q = queimaEm( transformed ); vQ = q; transformed.y = mix( transformed.y, aChao + 0.04, aTopo * smoothstep( 0.0, 0.85, q ) ); }`,
        declFrag: 'varying float vQ;',
        cor: `if ( vQ > 0.93 ) discard;
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.09, 0.06, 0.04 ), smoothstep( 0.04, 0.5, vQ ) );`,
        emis: 'totalEmissiveRadiance += vec3( 1.0, 0.35, 0.06 ) * 0.8 * smoothstep( 0.0, 0.06, vQ ) * ( 1.0 - smoothstep( 0.12, 0.45, vQ ) );',
      });
      const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = true; m.frustumCulled = false; grupo.add(m);
      descartar.push(geo, mat);
      // espigas: tufos que furam o dossel (silhueta)
      const area = areaPoly(c.poligono); const n = Math.min(14000, Math.round(area / 0.6));
      // espiga: haste fina + grãos empilhados em zigue-zague (lê como trigo de perto e de longe, e tem menos faces que a bolinha antiga)
      const tufo = espiga();
      addInst(c, n, tufo, '#f4c040', (x, z) => L.altura(x, z) + c.altura * 0.9, 0.8, 1.15, 'trigo');
    } else {
      // mato/floresta: arbustos baixos
      const area = areaPoly(c.poligono); const n = Math.min(2500, Math.round(area / (c.tipo === 'floresta' ? 12 : 3.2)));
      const bola = new THREE.IcosahedronGeometry(0.42, 1).toNonIndexed(); bola.computeVertexNormals(); bola.scale(1, 0.7, 1); bola.translate(0, 0.22, 0);
      addInst(c, n, bola, '#6a9a3a', (x, z) => L.altura(x, z), 0.6, 1.3, 'mato');
    }
  }
  function addInst(c: Combustivel, n: number, geo: THREE.BufferGeometry, cor: string, y: (x: number, z: number) => number, e0: number, e1: number, tipo: string) {
    const mat = new THREE.MeshLambertMaterial({ color: '#ffffff' }); duasCores(mat, { chave: 'inst' });
    const malha = new THREE.InstancedMesh(geo, mat, n); malha.castShadow = true; malha.receiveShadow = true; malha.frustumCulled = false;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of c.poligono) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    const base: THREE.Matrix4[] = [], xz: Vec2[] = [], cores: THREE.Color[] = [];
    const verdes = tipo === 'mato' ? ['#78a83e', '#8db84a', '#6a9a38', '#9aae4c', '#a8a850'] : ['#f6c23c', '#ffd24e', '#eeb034', '#fbc845'];
    let k = 0, tent = 0;
    while (k < n && tent < n * 6) {
      tent++; const beira = tipo === 'trigo' && tent % 14 === 0;   // fileira cheia na beira sul: esconde o corte reto do dossel
      const x = x0 + r() * (x1 - x0), z = beira ? z1 - 0.02 - r() * 0.35 : z0 + r() * (z1 - z0); if (!dentro([x, z], c.poligono)) continue; if (tipo === 'trigo' && z < z1 - 9 && r() < 0.72) continue;   // longe: espigas ralas (de longe cada uma vira risco preto do contorno)
      const s = e0 + r() * (e1 - e0); const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y(x, z), z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 6.28, 0)), new THREE.Vector3(s, s * (0.8 + r() * 0.4), s));
      malha.setMatrixAt(k, M); const cc = new THREE.Color(verdes[Math.floor(r() * verdes.length)]); malha.setColorAt(k, cc);
      base.push(M); xz.push([x, z]); cores.push(cc); k++;
    }
    malha.count = k; grupo.add(malha); insts.push({ malha, base, xz, cor: cores, tipo }); descartar.push(geo, mat);
    void cor;
  }
  const tmp = new THREE.Matrix4(), esc = new THREE.Matrix4(), carvao = new THREE.Color('#2a2320'), brasa = new THREE.Color('#c2501e'), cc = new THREE.Color();
  let sujo = false;
  return {
    grupo,
    atualizar(t, fogo) {
      if (!fogo) { if (sujo) { for (const I of insts) { I.base.forEach((M, i) => { I.malha.setMatrixAt(i, M); I.malha.setColorAt(i, I.cor[i]); }); I.malha.instanceMatrix.needsUpdate = true; I.malha.instanceColor!.needsUpdate = true; } sujo = false; } return; }
      sujo = true;
      for (const I of insts) {
        for (let i = 0; i < I.base.length; i++) {
          const q = queimaEm(fogo, I.xz[i][0], I.xz[i][1], t);
          if (q <= 0) { I.malha.setMatrixAt(i, I.base[i]); I.malha.setColorAt(i, I.cor[i]); continue; }
          // trigo some; mato vira toco de carvão
          const s = I.tipo === 'trigo' ? Math.max(0, 1 - q * 1.4) : 1 - 0.6 * Math.min(1, q * 1.5);
          esc.makeScale(1, s, 1); tmp.multiplyMatrices(I.base[i], esc); if (s <= 0.01) tmp.makeScale(0, 0, 0);
          I.malha.setMatrixAt(i, tmp);
          cc.copy(I.cor[i]).lerp(brasa, Math.min(1, q * 6)).lerp(carvao, THREE.MathUtils.smoothstep(q, 0.1, 0.5)); I.malha.setColorAt(i, cc);
        }
        I.malha.instanceMatrix.needsUpdate = true; I.malha.instanceColor!.needsUpdate = true;
      }
    },
    dispose() { for (const d of descartar) d.dispose(); },
  };
}

function areaPoly(p: Vec2[]) { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return Math.abs(a / 2); }
