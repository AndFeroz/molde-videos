// PEÇAS EM BLOCOS (mesma origem, frente e tamanho dos objetos do catálogo: servem às mesmas marcas e colisores).
import { Obra } from './obra';

const MAD = '#a8623a', MAD_ESC = '#6f3f28', MAD_CLARA = '#c98455', CREME = '#fff3e2', FERRO = '#3e4660', VIDRO = '#8fdcff';
const PAREDES = ['#ff9f8a', '#8fd3f5', '#f7f1e6', '#b9a4f0', '#9fe0c0', '#ffb7c9'], TELHADOS = ['#d8433a', '#2f62c4', '#e0633a', '#7a48b8', '#2a8f8a', '#c23a5a'];
type F = (o: Obra, v: number) => void;

function casa(o: Obra, v: number, w: number, hw: number, d: number, hr: number, andares: number) {
  const cor = PAREDES[v % 6], tel = TELHADOS[v % 6], f = d / 2, sup = hw / andares;
  o.bloco('#b7b3c4', [w + 0.3, 1.5, d + 0.3], [0, -0.35, 0], { canto: 0.12 }).bloco(cor, [w, hw, d], [0, hw / 2, 0], { canto: 0.12, ao: 0.16 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) o.bloco(CREME, [0.42, hw, 0.42], [x * (w / 2 - 0.08), hw / 2, z * (f - 0.08)], { canto: 0.08 });
  for (let a = 1; a < andares; a++) o.bloco(CREME, [w + 0.16, 0.24, d + 0.16], [0, a * sup, 0], { canto: 0.08 });
  // telhado em degraus
  const n = 6; for (let i = 0; i < n; i++) o.bloco(tel, [w + 0.9 - i * 0.05, hr / n + 0.08, (d + 1.1) * (1 - i / n)], [0, hw + (i + 0.5) * hr / n, 0], { canto: 0.12, varia: 0.12 });
  for (const x of [-1, 1]) o.bloco(cor, [0.3, hr * 0.8, d * 0.5], [x * (w / 2 - 0.1), hw + hr * 0.35, 0], { canto: 0.1 });
  o.bloco('#c9695a', [0.9, 1.7, 0.9], [w * 0.27, hw + hr * 0.75, -d * 0.18]).bloco(CREME, [1.1, 0.25, 1.1], [w * 0.27, hw + hr * 0.75 + 0.9, -d * 0.18], { canto: 0.08 });
  // porta com degrau e toldo
  o.bloco(CREME, [1.6, 2.6, 0.2], [0, 1.3, f]).bloco(TELHADOS[(v + 3) % 6], [1.2, 2.3, 0.2], [0, 1.15, f + 0.08], { canto: 0.08 }).bloco('#ffd65a', [0.14, 0.14, 0.12], [0.4, 1.1, f + 0.2]).bloco('#cfcad8', [2, 0.24, 0.9], [0, 0.1, f + 0.4]);
  const nx = Math.max(2, Math.round(w / 2.4));
  for (const lado of [1, -1]) for (let a = 0; a < andares; a++) for (let i = 0; i < nx; i++) {
    const x = -w / 2 + (i + 0.5) * w / nx, y = a * sup + sup * 0.56; if (lado > 0 && a === 0 && Math.abs(x) < 1.5) continue;
    o.bloco(CREME, [1.35, 1.6, 0.2], [x, y, lado * f]).bloco(VIDRO, [1.05, 1.3, 0.2], [x, y, lado * (f + 0.05)], { vidro: true, canto: 0.06 }).bloco(CREME, [0.1, 1.3, 0.1], [x, y, lado * (f + 0.13)]).bloco(CREME, [1.05, 0.1, 0.1], [x, y + 0.05, lado * (f + 0.13)]);
    o.bloco(MAD, [1.5, 0.28, 0.4], [x, y - 0.92, lado * (f + 0.2)]); for (let k = -1; k <= 1; k++) o.bloco(['#ff5f7e', '#ffffff', '#ff8a5c'][k + 1], [0.3, 0.26, 0.28], [x + k * 0.42, y - 0.7, lado * (f + 0.22)], { canto: 0.1 });
  }
  for (const x of [-1, 1]) o.bloco(CREME, [0.2, 1.6, 1.35], [x * w / 2, hw * 0.55, 0]).bloco(VIDRO, [0.2, 1.3, 1.05], [x * (w / 2 + 0.05), hw * 0.55, 0], { vidro: true, canto: 0.06 });
}

/** casa térrea baixa (até 4,3 m) para a vila */
export const casinha: F = (o, v) => casa(o, v, 7.4, 2.75, 6, 1.45, 1);

/** casco em blocos: fundo, costados, popa e proa em bico; L = comprimento, W = largura, A = altura */
function casco(o: Obra, W: number, A: number, L: number, cor: string, faixa: string) {
  const e = W * 0.12, reto = L * 0.62, z0 = -L / 2, zp = z0 + reto, bico = Math.hypot(W / 2 - e / 2, L - reto - e), ang = Math.atan2(W / 2 - e / 2, L - reto - e);
  o.bloco(MAD_ESC, [W * 0.86, A * 0.3, reto], [0, A * 0.15, z0 + reto / 2]).bloco(MAD_ESC, [W * 0.5, A * 0.3, L - reto], [0, A * 0.15, zp + (L - reto) * 0.35]);
  o.bloco(cor, [W, A * 0.86, e * 1.2], [0, A * 0.43, z0 + e * 0.6]).bloco(faixa, [W * 1.06, A * 0.2, e * 1.8], [0, A * 0.92, z0 + e * 0.6]);
  for (const k of [-1, 1]) {
    o.bloco(cor, [e, A * 0.86, reto + e], [k * (W / 2 - e / 2), A * 0.43, z0 + reto / 2]).bloco(faixa, [e * 1.7, A * 0.2, reto + e], [k * (W / 2 - e / 2), A * 0.92, z0 + reto / 2]);
    const x = k * (W / 2 - e / 2) / 2, z = zp + (L - reto - e) / 2;
    o.bloco(cor, [e, A * 0.86, bico + e], [x, A * 0.43, z], { rot: [0, -k * ang, 0] }).bloco(faixa, [e * 1.7, A * 0.2, bico + e], [x, A * 0.92, z], { rot: [0, -k * ang, 0] });
  }
  o.bloco(faixa, [e * 1.6, A * 1.2, e * 1.6], [0, A * 0.62, L / 2 - e * 0.7]);
}

export const PECAS: Record<string, F> = {
  barco: (o, v) => {
    const [c, f] = [['#e23b34', CREME], ['#2f6fe0', CREME], ['#1f9e78', CREME]][v % 3]; casco(o, 1.5, 0.75, 4.2, c, f);
    for (const z of [-1.1, 0.35]) o.bloco(MAD_CLARA, [1.24, 0.1, 0.42], [0, 0.5, z]);
    for (const k of [-1, 1]) o.bloco(MAD_CLARA, [0.09, 0.09, 2.3], [k * 0.4, 0.62, -0.3], { rot: [0.05, k * 0.1, 0] }).bloco(MAD_CLARA, [0.26, 0.07, 0.6], [k * 0.52, 0.68, -1.6], { rot: [0.05, k * 0.1, 0] });
  },
  veleiro: (o, v) => {
    const [c, vela] = [['#2458c8', '#ff6f61'], ['#7a3fc0', '#38b6d8']][v % 2]; casco(o, 2.8, 1.5, 8, c, CREME);
    o.bloco(MAD_CLARA, [2.2, 0.16, 5], [0, 1.05, -1]).bloco(CREME, [1.6, 1.3, 1.9], [0, 1.75, -2.3], { canto: 0.12 }).bloco(c, [1.9, 0.22, 2.2], [0, 2.45, -2.3]).bloco(VIDRO, [1.7, 0.5, 1.1], [0, 1.95, -2.3], { vidro: true });
    o.bloco(MAD, [0.22, 7, 0.22], [0, 4.4, 0.6]).bloco(MAD, [0.16, 0.16, 3.7], [0, 2.3, -1.1]);
    for (let i = 0; i < 7; i++) { const l = 3.4 * (1 - i / 7.6); o.bloco(i % 2 ? vela : '#ffffff', [0.12, 0.68, l], [0, 2.85 + i * 0.7, 0.42 - l / 2], { varia: 0.02, ao: 0.08 }); }
    for (let i = 0; i < 5; i++) { const l = 2.4 * (1 - i / 5.4); o.bloco('#ffffff', [0.12, 0.72, l], [0, 2.4 + i * 0.74, 0.85 + l / 2], { varia: 0.02, ao: 0.08 }); }
    o.bloco('#ff5f7e', [0.08, 0.4, 0.8], [0, 7.7, 0.15]);
  },
  barril: o => { o.bloco(MAD, [0.56, 0.84, 0.56], [0, 0.42, 0], { canto: 0.14 }); for (const y of [0.16, 0.66]) o.bloco(FERRO, [0.6, 0.09, 0.6], [0, y, 0], { canto: 0.04 }); o.bloco(MAD_CLARA, [0.44, 0.05, 0.44], [0, 0.85, 0]); },
  caixa: o => {
    o.bloco(MAD_CLARA, [0.54, 0.46, 0.54], [0, 0.25, 0]);
    for (const x of [-1, 1]) for (const z of [-1, 1]) { o.bloco(MAD, [0.1, 0.5, 0.1], [x * 0.26, 0.25, z * 0.26], { canto: 0.02 }); }
    for (const y of [0.05, 0.45]) for (const k of [-1, 1]) o.bloco(MAD, [0.6, 0.1, 0.08], [0, y, k * 0.27], { canto: 0.02 }).bloco(MAD, [0.08, 0.1, 0.6], [k * 0.27, y, 0], { canto: 0.02 });
    for (const k of [-1, 1]) o.bloco(MAD, [0.08, 0.56, 0.05], [0, 0.25, k * 0.275], { rot: [0, 0, 0.85], canto: 0.02 });
  },
  balde: o => {
    for (const k of [-1, 1]) o.bloco('#3f8fe0', [0.31, 0.3, 0.05], [0, 0.15, k * 0.13], { canto: 0.02 }).bloco('#3f8fe0', [0.05, 0.3, 0.31], [k * 0.13, 0.15, 0], { canto: 0.02 }).bloco(CREME, [0.025, 0.2, 0.025], [k * 0.14, 0.34, 0], { canto: 0.01 });
    o.bloco('#2a62a8', [0.26, 0.05, 0.26], [0, 0.03, 0]).bloco('#6fd8f2', [0.22, 0.03, 0.22], [0, 0.24, 0]).bloco(CREME, [0.31, 0.035, 0.035], [0, 0.435, 0], { canto: 0.015 }); for (const k of [-1, 1]) o.bloco(CREME, [0.34, 0.045, 0.03], [0, 0.285, k * 0.15], { canto: 0.012 }).bloco(CREME, [0.03, 0.045, 0.34], [k * 0.15, 0.285, 0], { canto: 0.012 });
  },
  saco: o => { o.bloco('#d9b98c', [0.44, 0.46, 0.36], [0, 0.23, 0], { canto: 0.14 }).bloco('#c8a272', [0.2, 0.16, 0.18], [0, 0.52, 0]).bloco('#d8433a', [0.23, 0.05, 0.21], [0, 0.46, 0]); },
  ancora: o => { o.bloco(FERRO, [0.16, 1.1, 0.16], [0, 0.6, 0]).bloco(FERRO, [0.6, 0.14, 0.16], [0, 0.95, 0]).bloco(FERRO, [0.9, 0.17, 0.17], [0, 0.12, 0]).bloco(FERRO, [0.17, 0.4, 0.17], [-0.38, 0.28, 0]).bloco(FERRO, [0.17, 0.4, 0.17], [0.38, 0.28, 0]).bloco('#d8433a', [0.3, 0.2, 0.2], [0, 1.18, 0], { canto: 0.08 }); },
  poste: o => { o.bloco(FERRO, [0.5, 0.3, 0.5], [0, 0.15, 0]).bloco(FERRO, [0.17, 3.1, 0.17], [0, 1.6, 0]).bloco('#fff0c0', [0.36, 0.46, 0.36], [0, 3.38, 0], { vidro: true }).bloco(FERRO, [0.5, 0.12, 0.5], [0, 3.12, 0]).bloco('#d8433a', [0.56, 0.16, 0.56], [0, 3.68, 0]).bloco('#d8433a', [0.26, 0.16, 0.26], [0, 3.82, 0]); },
  placa: o => { o.bloco(MAD_ESC, [0.14, 1.8, 0.14], [0, 0.9, 0]).bloco(MAD_CLARA, [1.05, 0.56, 0.12], [0, 1.55, 0.06]).bloco('#2f8fe0', [0.42, 0.2, 0.05], [0.04, 1.55, 0.13], { canto: 0.05 }).bloco('#2f8fe0', [0.14, 0.26, 0.05], [-0.24, 1.55, 0.13]).bloco('#ffffff', [0.05, 0.05, 0.03], [0.17, 1.59, 0.16]); },
  banco: o => { for (const x of [-0.7, 0.7]) o.bloco(FERRO, [0.12, 0.42, 0.5], [x, 0.21, 0]); for (let i = 0; i < 3; i++) o.bloco('#e0633a', [1.7, 0.08, 0.16], [0, 0.45, -0.17 + i * 0.18], { canto: 0.03 }); for (let i = 0; i < 2; i++) o.bloco('#e0633a', [1.7, 0.16, 0.07], [0, 0.62 + i * 0.2, -0.26], { canto: 0.03 }); },
  carroca: o => { o.bloco(MAD_CLARA, [1.4, 0.14, 3], [0, 0.62, 0]); for (const k of [-1, 1]) { o.bloco('#d8433a', [0.1, 0.5, 3], [k * 0.68, 0.95, 0]).bloco('#d8433a', [1.4, 0.5, 0.1], [0, 0.95, k * 1.48]); for (const z of [-1, 1]) o.bloco(MAD_ESC, [0.14, 0.74, 0.74], [k * 0.82, 0.38, z], { canto: 0.07, rot: [0.4, 0, 0] }).bloco('#ffd65a', [0.18, 0.2, 0.2], [k * 0.82, 0.38, z]); } o.bloco('#ff8a3c', [0.5, 0.4, 0.5], [-0.3, 0.9, 0.5]).bloco('#58b94a', [0.6, 0.5, 0.6], [0.25, 0.92, -0.5], { canto: 0.15 }); },
  arvore: (o, v) => { const c = ['#4fc04a', '#6fd04f', '#38a862'][v % 3]; o.bloco(MAD_ESC, [0.6, 3, 0.6], [0, 1.5, 0]).bloco(c, [3.8, 2.4, 3.8], [0, 3.8, 0], { canto: 0.5, ao: 0.4 }).bloco(c, [2.6, 1.9, 2.6], [0.3, 5.5, -0.1], { canto: 0.45, ao: 0.3 }).bloco(c, [1.6, 1.4, 1.6], [1.5, 4.6, 1.2], { canto: 0.35, ao: 0.35 }); },
  pinheiro: o => { o.bloco(MAD_ESC, [0.55, 1.8, 0.55], [0, 0.9, 0]); for (let i = 0; i < 5; i++) o.bloco('#1f9068', [3.3 - i * 0.65, 1.15, 3.3 - i * 0.65], [0, 2.1 + i * 1.3, 0], { canto: 0.3, ao: 0.45, varia: 0.12 }); },
  casa: (o, v) => casa(o, v, 8, 4.8, 6.5, 2.6, 2), 'casa-alta': (o, v) => casa(o, v, 7, 7.2, 6.5, 2.6, 3), armazem: (o, v) => casa(o, v, 12, 5, 10, 3, 2),
  farol: o => {
    for (let i = 0; i < 6; i++) { const w = 4 - i * 0.35; o.bloco(i % 2 ? '#e23b34' : '#ffffff', [w, 2.1, w], [0, 1 + i * 2, 0], { canto: 0.25, varia: 0.02 }); }
    o.bloco(FERRO, [3.2, 0.35, 3.2], [0, 12.2, 0]).bloco('#ffe9a0', [1.7, 1.6, 1.7], [0, 13.1, 0], { vidro: true }).bloco('#e23b34', [2.5, 0.5, 2.5], [0, 14.1, 0]).bloco('#e23b34', [1.4, 0.6, 1.4], [0, 14.6, 0]).bloco('#3a2a4a', [1.1, 2, 0.3], [0, 1, 2]);
  },
  // ── vila ──
  chale: (o, v) => { casa(o, v, 7.5, 3.3, 6, 2.9, 1); o.bloco(MAD_CLARA, [6.6, 0.2, 1.4], [0, 0.1, 3.7]); for (const x of [-3, 3]) o.bloco(CREME, [0.26, 2.6, 0.26], [x, 1.4, 4.2]); o.bloco(TELHADOS[(v + 1) % 6], [7, 0.24, 1.9], [0, 2.8, 3.8], { rot: [0.16, 0, 0] }); },
  celeiro: o => {
    o.bloco('#b7b3c4', [9.3, 1.4, 12.3], [0, -0.35, 0]).bloco('#d8433a', [9, 5, 12], [0, 2.5, 0], { canto: 0.12 }); for (let i = 0; i < 6; i++) o.bloco('#5b4a78', [9.9 * (1 - i / 6.4), 0.6, 12.8], [0, 5.25 + i * 0.5, 0], { canto: 0.12, varia: 0.12 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) o.bloco(CREME, [0.45, 5, 0.45], [x * 4.45, 2.5, z * 5.95]);
    o.bloco(CREME, [4.3, 4.1, 0.2], [0, 2.05, 6]); for (const k of [-1, 1]) { o.bloco('#b8332e', [1.9, 3.7, 0.2], [k * 1, 1.9, 6.07]); for (const a of [-1, 1]) o.bloco(CREME, [0.2, 3.9, 0.12], [k * 1, 1.9, 6.18], { rot: [0, 0, a * 0.44] }); } o.bloco(CREME, [1.7, 1.3, 0.2], [0, 6, 6.4]).bloco('#4a2a48', [1.3, 0.95, 0.2], [0, 6, 6.46]);
  },
  poco: o => {
    const c = ['#d9d3e2', '#c4bdd4', '#e8e2ee']; for (let y = 0; y < 3; y++) for (let i = 0; i < 12; i++) { const a = (i + (y % 2) * 0.5) / 12 * Math.PI * 2; o.bloco(c[(i * 5 + y) % 3], [0.46, 0.3, 0.3], [Math.sin(a) * 0.8, 0.14 + y * 0.29, Math.cos(a) * 0.8], { rot: [0, a, 0], canto: 0.07, varia: 0.1 }); }
    o.bloco('#1fa8d8', [1.2, 0.1, 1.2], [0, 0.62, 0], { canto: 0.04 }); for (const x of [-1, 1]) o.bloco(MAD, [0.17, 1.3, 0.17], [x * 0.84, 1.35, 0]).bloco('#ffd65a', [0.2, 0.2, 0.2], [x * 0.95, 1.6, 0]);
    o.bloco(MAD_ESC, [1.8, 0.14, 0.14], [0, 1.6, 0]).bloco('#efe0c4', [0.34, 0.22, 0.22], [0, 1.6, 0]).bloco('#efe0c4', [0.04, 0.4, 0.04], [0, 1.35, 0], { canto: 0.01 }).bloco(MAD_CLARA, [0.32, 0.28, 0.32], [0, 1.1, 0]).bloco(FERRO, [0.35, 0.05, 0.35], [0, 1.17, 0]);
    for (let i = 0; i < 4; i++) o.bloco('#d8433a', [2.1, 0.17, 1.7 * (1 - i / 4.4)], [0, 2.02 + i * 0.14, 0], { canto: 0.07, varia: 0.1 });
  },
  cerca: o => { for (const x of [-1.4, 0, 1.4]) o.bloco(CREME, [0.16, 1.1, 0.16], [x, 0.55, 0]).bloco('#ffffff', [0.22, 0.1, 0.22], [x, 1.1, 0]); for (const y of [0.42, 0.82]) o.bloco(CREME, [3, 0.14, 0.09], [0, y, 0], { canto: 0.03 }); },
  'fardo-feno': o => { o.bloco('#e8b04a', [1.1, 0.5, 0.56], [0, 0.25, 0], { canto: 0.09 }); for (const x of [-0.3, 0.3]) o.bloco('#c4573a', [0.07, 0.53, 0.59], [x, 0.25, 0], { canto: 0.02 }); },
  forcado: o => { o.bloco(MAD, [0.07, 1.2, 0.07], [0, 0.6, 0]).bloco(FERRO, [0.34, 0.07, 0.07], [0, 1.2, 0]); for (const x of [-0.13, 0, 0.13]) o.bloco(FERRO, [0.05, 0.36, 0.05], [x, 1.38, 0]); },
  arbusto: (o, v) => { o.bloco('#3fae4e', [1.3, 0.85, 1.2], [0, 0.42, 0], { canto: 0.25, ao: 0.45 }).bloco('#57c45a', [0.8, 0.6, 0.8], [0.25, 0.85, 0.1], { canto: 0.2, ao: 0.3 }); for (const [x, y, z] of [[-0.4, 0.7, 0.6], [0.1, 0.45, 0.62], [0.5, 0.75, 0.55], [0.2, 1.05, 0.5]]) o.bloco(v % 2 ? '#ff6f91' : '#ffffff', [0.16, 0.16, 0.1], [x, y, z], { canto: 0.05 }); },
  pedra: o => { o.bloco('#b3adc2', [1.2, 0.75, 1], [0, 0.35, 0], { canto: 0.22 }).bloco('#c5bfd2', [0.6, 0.45, 0.6], [0.45, 0.2, 0.4], { canto: 0.16 }); },
  // ── objetos da história ──
  martelo: o => { o.bloco(MAD_CLARA, [0.1, 0.86, 0.1], [0, 0.42, 0], { canto: 0.035 }).bloco(MAD_ESC, [0.12, 0.2, 0.12], [0, 0.04, 0]).bloco('#6d7690', [0.44, 0.24, 0.24], [0, 0.86, 0], { canto: 0.05 }).bloco('#aab3c9', [0.09, 0.28, 0.28], [0.22, 0.86, 0], { canto: 0.03 }).bloco('#aab3c9', [0.09, 0.28, 0.28], [-0.22, 0.86, 0], { canto: 0.03 }).bloco('#ffcf3f', [0.13, 0.05, 0.26], [0, 0.98, 0], { canto: 0.02 }); },
  'cesta-paes': o => { o.bloco('#c98a4a', [0.5, 0.24, 0.36], [0, 0.12, 0], { canto: 0.06 }).bloco('#e0a765', [0.56, 0.06, 0.42], [0, 0.24, 0]); for (const [x, z, a] of [[-0.14, 0.04, 0.3], [0.03, -0.05, -0.2], [0.16, 0.06, 0.5]]) o.bloco('#f0a043', [0.13, 0.13, 0.32], [x, 0.31, z], { rot: [0.3, a, 0], canto: 0.06 }); for (const x of [-1, 1]) o.bloco('#a8683a', [0.04, 0.26, 0.05], [x * 0.24, 0.34, 0], { canto: 0.015 }); o.bloco('#a8683a', [0.52, 0.045, 0.05], [0, 0.46, 0], { canto: 0.015 }); },
  gato: o => { // Pipoca: creme e caramelo, sentado, olhar de desprezo, coleira de capitão
    const c = '#fff0d8', k = '#e8954a', T = '#2b1a14';
    o.bloco(c, [0.44, 0.46, 0.42], [0, 0.23, -0.05], { canto: 0.12, ao: 0.3 }).bloco(k, [0.45, 0.2, 0.3], [0, 0.38, -0.13], { canto: 0.08 }); for (const x of [-1, 1]) o.bloco(c, [0.14, 0.3, 0.16], [x * 0.12, 0.15, 0.16], { canto: 0.05, ao: 0.3 }).bloco('#ffffff', [0.16, 0.09, 0.2], [x * 0.12, 0.045, 0.2]);
    o.bloco('#d8433a', [0.38, 0.08, 0.36], [0, 0.475, 0]).bloco('#ffcf3f', [0.1, 0.1, 0.08], [0, 0.44, 0.19], { canto: 0.03 });
    o.bloco(c, [0.56, 0.42, 0.44], [0, 0.71, 0.03], { canto: 0.12, ao: 0.16 }).bloco(k, [0.3, 0.17, 0.45], [0.14, 0.86, 0.025], { canto: 0.07 }).bloco(k, [0.1, 0.1, 0.45], [-0.12, 0.89, 0.025], { canto: 0.04 });
    for (const x of [-1, 1]) {
      o.bloco(x > 0 ? k : c, [0.17, 0.18, 0.1], [x * 0.18, 0.97, 0.02], { rot: [0, 0, -x * 0.22], canto: 0.045 }).bloco('#ff9fb0', [0.09, 0.1, 0.04], [x * 0.175, 0.96, 0.065], { rot: [0, 0, -x * 0.22], canto: 0.015 });
      o.bloco('#ffffff', [0.15, 0.13, 0.02], [x * 0.135, 0.725, 0.252], { canto: 0.01, ao: 0 }).bloco('#3aa86a', [0.09, 0.1, 0.02], [x * 0.135, 0.71, 0.26], { canto: 0.01, ao: 0 }).bloco(T, [0.045, 0.09, 0.02], [x * 0.135, 0.71, 0.268], { canto: 0.01, ao: 0 });
      o.bloco(x > 0 ? k : c, [0.19, 0.07, 0.05], [x * 0.135, 0.785, 0.255], { rot: [0, 0, x * 0.1], canto: 0.02 }).bloco(T, [0.17, 0.018, 0.02], [x * 0.135, 0.75, 0.275], { rot: [0, 0, x * 0.1], canto: 0.008 });
      for (const y of [0, 1]) o.bloco(T, [0.17, 0.012, 0.012], [x * 0.31, 0.62 + y * 0.045, 0.23], { rot: [0, 0, x * (y - 0.5) * 0.3], canto: 0.005 });
    }
    o.bloco('#ffffff', [0.2, 0.11, 0.06], [0, 0.6, 0.255], { canto: 0.028 }).bloco('#ff8296', [0.07, 0.045, 0.03], [0, 0.655, 0.285], { canto: 0.012 }).bloco(T, [0.09, 0.015, 0.015], [0.015, 0.58, 0.288], { rot: [0, 0, -0.12], canto: 0.006 });
    o.bloco(k, [0.13, 0.13, 0.34], [0.27, 0.08, -0.12], { rot: [0, -0.3, 0], canto: 0.05 }).bloco(c, [0.13, 0.13, 0.2], [0.24, 0.08, 0.12], { rot: [0, 0.5, 0], canto: 0.05 });
  },
  'peixe-dourado': o => { // frente (+Z) = rosto sério
    const c = '#ffb81c', k = '#ff8a1f', l = '#ffe07a', T = '#3a1a0c';
    o.bloco(c, [0.44, 0.52, 0.62], [0, 0.34, 0.08], { canto: 0.15, ao: 0.3 }).bloco(l, [0.36, 0.2, 0.56], [0, 0.15, 0.1], { canto: 0.09 }).bloco(c, [0.3, 0.34, 0.26], [0, 0.35, -0.3], { canto: 0.09 });
    for (const [y, a, s] of [[0.52, 0.5, 0.36], [0.2, -0.5, 0.3]]) o.bloco(k, [0.09, 0.24, s], [0, y, -0.52], { rot: [a, 0, 0], canto: 0.04 });
    for (let i = 0; i < 4; i++) o.bloco(k, [0.08, 0.2 - i * 0.02, 0.13], [0, 0.65 - i * 0.02, 0.22 - i * 0.12], { rot: [-0.3, 0, 0], canto: 0.035 });
    for (const x of [-1, 1]) {
      o.bloco(k, [0.2, 0.06, 0.18], [x * 0.29, 0.24, 0.04], { rot: [0, x * 0.4, -x * 0.5], canto: 0.025 });
      for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) o.bloco(l, [0.02, 0.07, 0.08], [x * 0.222, 0.25 + r * 0.1, 0.16 - q * 0.12 - (r % 2) * 0.05], { canto: 0.01, ao: 0 });
      o.bloco('#ffffff', [0.16, 0.19, 0.04], [x * 0.115, 0.39, 0.385], { canto: 0.018, ao: 0 }).bloco(T, [0.085, 0.12, 0.03], [x * 0.105, 0.375, 0.402], { canto: 0.014, ao: 0 }).bloco('#ffffff', [0.03, 0.03, 0.01], [x * 0.105 + 0.015, 0.405, 0.419], { canto: 0.004, ao: 0 });
      o.bloco(T, [0.19, 0.055, 0.06], [x * 0.115, 0.485, 0.41], { rot: [0, 0, x * 0.38], canto: 0.02 });
    }
    o.bloco('#ff9d6b', [0.2, 0.09, 0.07], [0, 0.215, 0.4], { canto: 0.03 }).bloco(T, [0.15, 0.022, 0.03], [0, 0.215, 0.43], { canto: 0.01 });
  },
  bocarra: o => { // origem no fundo (3 m abaixo do píer); linha d'água em y = 2
    const c = '#24499c', e = '#17306f', l = '#4a7fd0', D = '#fff6df', A = ['#3fbf5a', '#2a9a52', '#7ad84f'];
    o.bloco(c, [7, 7.6, 5.4], [0, 2.9, -0.6], { canto: 1.3, ao: 0.45 }).bloco(c, [6, 2, 4.4], [0, 6.4, -0.7], { canto: 0.9, ao: 0.1 });
    // boca: céu escuro, língua, lábios e dentes
    o.bloco('#3b0f2e', [5.5, 2.3, 1], [0, 3.55, 1.85], { canto: 0.4, ao: 0.6 }).bloco('#ff5a78', [2.8, 0.5, 1.2], [0, 2.75, 2.05], { canto: 0.22 });
    o.bloco(l, [6.5, 0.9, 1.5], [0, 2.15, 2.1], { canto: 0.4, ao: 0.4 }).bloco(c, [6.6, 0.8, 1.2], [0, 4.85, 1.95], { canto: 0.38, ao: 0.4 }); for (const x of [-1, 1]) o.bloco(c, [0.75, 2.9, 1.2], [x * 2.95, 3.5, 1.85], { canto: 0.34 });
    for (let i = 0; i < 7; i++) { const x = -2.25 + i * 0.75, g = i % 2 ? 0.62 : 0.95; o.bloco(D, [0.5, g, 0.4], [x, 4.5 - g / 2, 2.35], { canto: 0.12, ao: 0.1 }); if (i < 6) o.bloco(D, [0.46, i % 2 ? 0.8 : 0.5, 0.4], [x + 0.37, 2.55 + (i % 2 ? 0.4 : 0.25), 2.5], { canto: 0.12, ao: 0.1 }); }
    for (const x of [-1, 1]) {
      o.bloco(e, [2.3, 2.1, 1.3], [x * 1.65, 6.2, 1.55], { canto: 0.6 }).bloco('#ffd21f', [1.8, 1.65, 0.5], [x * 1.65, 6.15, 2.1], { canto: 0.24, brilho: true, ao: 0.25, varia: 0 }).bloco('#1a0d14', [0.42, 1.25, 0.2], [x * 1.55, 6.05, 2.33], { canto: 0.09, ao: 0 }).bloco('#ffffff', [0.26, 0.26, 0.1], [x * 1.55 + 0.3, 6.5, 2.35], { canto: 0.05, brilho: true, ao: 0 });
      o.bloco(e, [2.5, 0.75, 1], [x * 1.65, 7.08, 1.95], { rot: [0, 0, x * 0.24], canto: 0.32 });
      o.bloco(c, [1.5, 0.9, 2.4], [x * 4.1, 2.1, 1.1], { rot: [0.1, x * 0.35, -x * 0.3], canto: 0.4 }); for (let i = -1; i <= 1; i++) o.bloco(D, [0.28, 0.32, 0.6], [x * 4.45 + i * 0.42, 2, 2.35], { canto: 0.12 });
      for (let i = 0; i < 3; i++) o.bloco(l, [0.2, 0.5, 0.5], [x * 3.45, 5.2 - i * 0.9, -0.2 - (i % 2) * 0.9], { canto: 0.09 });
    }
    for (let i = 0; i < 4; i++) o.bloco('#7a52d8', [0.45, 1.5 - i * 0.2, 1.1], [0, 7.7 - i * 0.7, -0.6 - i * 1], { rot: [-0.35, 0, 0], canto: 0.2 });
    // algas na cabeça
    for (let i = 0; i < 15; i++) { const x = -3 + i * 0.43, n = Math.abs(x) < 0.5 || Math.abs(x) > 2.5 ? 5 : 2 + (i * 7) % 2; for (let q = 0; q < n; q++) o.bloco(A[(i + q) % 3], [0.36, 0.5, 0.26], [x + Math.sin(q * 1.7 + i) * 0.1, 8.15 - q * 0.44 - Math.abs(x) * 0.13, 2.35 + (i % 3) * 0.12 + (q ? 0.12 : 0)], { canto: 0.11 }); o.bloco(A[i % 3], [0.62, 0.5, 3], [x * 0.95, 8.1 - Math.abs(x) * 0.13, 0.95], { canto: 0.14 }); }
  },
  // ── partes 2 a 6 ──
  bolota: o => { // filhote do Bocarra: mesmo desenho, redondo, olhos grandes e molhados
    const c = '#3f74d8', l = '#9cc4ff', e = '#2450ac', A = ['#3fbf5a', '#7ad84f'];
    o.bloco(c, [0.86, 0.78, 0.74], [0, 0.44, 0], { canto: 0.27, ao: 0.3 }).bloco(l, [0.56, 0.4, 0.2], [0, 0.27, 0.31], { canto: 0.1, ao: 0.1 });
    for (const x of [-1, 1]) {
      o.bloco('#ffe04a', [0.27, 0.31, 0.06], [x * 0.19, 0.56, 0.36], { canto: 0.028, ao: 0.1, varia: 0 }).bloco('#1a0d14', [0.14, 0.2, 0.04], [x * 0.18, 0.54, 0.39], { canto: 0.018, ao: 0 }).bloco('#ffffff', [0.065, 0.065, 0.03], [x * 0.18 + 0.025, 0.6, 0.41], { canto: 0.012, ao: 0 }).bloco('#ffffff', [0.03, 0.03, 0.03], [x * 0.18 - 0.03, 0.49, 0.41], { canto: 0.01, ao: 0 });
      o.bloco('#8fe0ff', [0.07, 0.12, 0.05], [x * 0.27, 0.36, 0.37], { canto: 0.024, ao: 0 }).bloco(e, [0.24, 0.06, 0.08], [x * 0.2, 0.745, 0.35], { rot: [0, 0, -x * 0.3], canto: 0.028 });
      o.bloco(e, [0.17, 0.24, 0.26], [x * 0.45, 0.3, 0.06], { rot: [0, 0, x * 0.5], canto: 0.07 }).bloco(e, [0.26, 0.12, 0.32], [x * 0.21, 0.06, 0.18], { canto: 0.055 });
      o.bloco('#ff9fb0', [0.1, 0.05, 0.03], [x * 0.34, 0.42, 0.355], { canto: 0.013, ao: 0 });
    }
    o.bloco('#1a0d14', [0.15, 0.035, 0.03], [0, 0.375, 0.415], { canto: 0.012, ao: 0 }).bloco('#fff6df', [0.05, 0.06, 0.03], [0.04, 0.345, 0.42], { canto: 0.012, ao: 0 });
    for (let i = 0; i < 5; i++) o.bloco(A[i % 2], [0.13, 0.12 + (i % 2) * 0.05, 0.3], [-0.26 + i * 0.13, 0.84 - Math.abs(i - 2) * 0.025, 0.05 + (i % 2) * 0.05], { canto: 0.045 }); o.bloco(A[1], [0.06, 0.2, 0.06], [0.03, 0.97, 0.02], { rot: [0, 0, -0.3], canto: 0.025 }).bloco(e, [0.12, 0.26, 0.22], [0, 0.5, -0.4], { rot: [0.5, 0, 0], canto: 0.05 });
  },
  'gaiola-grande': o => gaiola(o, false), 'gaiola-aberta': o => gaiola(o, true),
  chave: o => { const c = '#ffcf3f'; for (const [x, y, w, h] of [[0, 0.72, 0.34, 0.1], [0, 0.46, 0.34, 0.1], [-0.13, 0.59, 0.1, 0.34], [0.13, 0.59, 0.1, 0.34]]) o.bloco(c, [w, h, 0.09], [x, y, 0], { canto: 0.035 }); o.bloco(c, [0.09, 0.44, 0.09], [0, 0.22, 0], { canto: 0.03 }).bloco(c, [0.17, 0.08, 0.08], [0.1, 0.05, 0], { canto: 0.025 }).bloco(c, [0.12, 0.07, 0.08], [0.08, 0.17, 0], { canto: 0.025 }).bloco('#d8433a', [0.12, 0.12, 0.1], [0, 0.59, 0], { canto: 0.04 }); },
  'corda-rolo': o => { for (let y = 0; y < 3; y++) for (let i = 0; i < 12; i++) { const a = (i + y * 0.4) / 12 * Math.PI * 2, R = 0.4 - y * 0.05; o.bloco(i % 2 ? '#e6c48e' : '#cfa768', [0.24, 0.14, 0.15], [Math.sin(a) * R, 0.08 + y * 0.13, Math.cos(a) * R], { rot: [0, a, 0], canto: 0.06 }); } for (let i = 0; i < 4; i++) o.bloco(i % 2 ? '#e6c48e' : '#cfa768', [0.2, 0.12, 0.13], [0.5 + i * 0.17, 0.07, 0.3 + i * 0.06], { rot: [0, -0.35, 0], canto: 0.055 }); },
  corda: o => { for (let i = 0; i < 24; i++) o.bloco(i % 2 ? '#e6c48e' : '#cfa768', [0.19, 0.12, 0.12], [-2 + (i + 0.5) / 6, 0.06, 0], { rot: [0, 0, 0.25], canto: 0.05 }); o.bloco('#d8433a', [0.14, 0.2, 0.18], [0, 0.06, 0], { canto: 0.05 }); },
  rede: o => { // rede aberta em pé, com boias em cima e chumbos embaixo
    const c = '#f3dfb8'; for (let i = 0; i <= 8; i++) o.bloco(c, [0.045, 1.9, 0.045], [-1.2 + i * 0.3, 1.05, 0.06 * Math.sin(i * 1.4)], { canto: 0.015 }); for (let j = 0; j <= 6; j++) o.bloco(c, [2.45, 0.045, 0.045], [0, 0.12 + j * 0.31, 0.02], { canto: 0.015 });
    for (let i = 0; i <= 4; i++) o.bloco(i % 2 ? '#ffffff' : '#ff5a4a', [0.24, 0.2, 0.2], [-1.2 + i * 0.6, 2.06, 0], { canto: 0.08 }).bloco('#5c6788', [0.13, 0.15, 0.13], [-1.2 + i * 0.6, 0.07, 0.05], { canto: 0.04 });
  },
  'rede-cheia': o => { // trouxa de rede (o Bolota cabe dentro, na mesma marca)
    const c = '#f3dfb8'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; for (const [R, y, h, t] of [[0.62, 0.42, 0.62, 0.1], [0.44, 0.96, 0.6, 0.65]]) o.bloco(c, [0.04, h, 0.04], [Math.sin(a) * R, y, Math.cos(a) * R], { rot: [-t * Math.cos(a), 0, t * Math.sin(a)], canto: 0.014 }); }
    for (const [R, y] of [[0.6, 0.14], [0.66, 0.4], [0.62, 0.68], [0.45, 0.95]]) for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI * 2; o.bloco(c, [R * 0.54, 0.04, 0.04], [Math.sin(a) * R, y, Math.cos(a) * R], { rot: [0, a, 0], canto: 0.014 }); }
    o.bloco('#cfa768', [0.26, 0.16, 0.26], [0, 1.24, 0], { canto: 0.06 }).bloco(c, [0.4, 0.22, 0.3], [0, 1.4, 0], { canto: 0.09 }).bloco('#ff5a4a', [0.2, 0.18, 0.2], [0.62, 0.12, 0.35], { canto: 0.07 });
  },
  'pier-quebrado': o => { // origem = marca ponta-pier (0, -24): cobre z -18,4 a -26
    const T = ['#b98468', '#ab765c', '#c49074']; for (let i = 0; i < 15; i++) { const z = 5.4 - i * 0.5, k = i / 14, s = i % 2 ? 1 : -1; if (i % 4 === 3) continue; o.bloco(T[i % 3], [4.1 - (i % 3) * 0.7, 0.16, 0.42], [s * (0.2 + k * 0.7), -0.08 - k * 1.1 - (i % 3) * 0.12, z], { rot: [0.25 * s * k, 0.12 * s + k * 0.3 * s, s * (0.06 + k * 0.34)], canto: 0.035, varia: 0.14 }); }
    for (let i = 0; i < 9; i++) o.bloco('#e9c6a4', [0.09, 0.09, 0.3 + (i % 3) * 0.14], [-1.9 + i * 0.47, -0.05, 5.4], { rot: [0.3 - (i % 3) * 0.2, 0, 0], canto: 0.02 });
    for (const x of [-1, 1]) for (let i = 0; i < 2; i++) o.bloco('#8a4c33', [0.28, 3.6, 0.28], [x * (2 + i * 0.35), -1.7, 3 - i * 3.6], { rot: [0.1, 0, -x * (0.16 + i * 0.18)], canto: 0.06 });
    for (const [x, z, a] of [[-3.1, 1.5, 0.7], [2.9, -1, -0.5], [-2.6, -3, 1.4], [3.3, 3.4, 1.1]]) o.bloco(T[1], [2.1, 0.16, 0.42], [x, -0.97, z], { rot: [0.05, a, 0.04], canto: 0.035 });
  },
  lampiao: o => { o.bloco(FERRO, [0.28, 0.07, 0.28], [0, 0.04, 0]).bloco('#ffd06a', [0.2, 0.22, 0.2], [0, 0.18, 0], { brilho: true, ao: 0, canto: 0.05 }).bloco('#d8433a', [0.28, 0.08, 0.28], [0, 0.33, 0]).bloco('#d8433a', [0.14, 0.07, 0.14], [0, 0.39, 0]); for (const x of [-1, 1]) for (const z of [-1, 1]) o.bloco(FERRO, [0.03, 0.26, 0.03], [x * 0.115, 0.18, z * 0.115], { canto: 0.01 }); for (const x of [-1, 1]) o.bloco(FERRO, [0.025, 0.14, 0.025], [x * 0.1, 0.47, 0], { canto: 0.01 }); o.bloco(FERRO, [0.22, 0.03, 0.03], [0, 0.54, 0], { canto: 0.01 }); },
  'porta-ferro': o => portaFerro(o, 0), 'porta-ferro-aberta': o => portaFerro(o, -1.75),
  bigorna: o => { o.bloco('#8a5236', [0.56, 0.5, 0.5], [0, 0.25, 0], { canto: 0.08 }).bloco('#4b5676', [0.44, 0.14, 0.4], [0, 0.56, 0]).bloco('#4b5676', [0.28, 0.16, 0.26], [0, 0.69, 0]).bloco('#5f6c92', [0.74, 0.18, 0.36], [0, 0.84, 0]).bloco('#5f6c92', [0.28, 0.12, 0.2], [0.46, 0.86, 0]).bloco('#ff8a2a', [0.44, 0.06, 0.1], [-0.12, 0.96, 0.02], { brilho: true, ao: 0 }); },
  quepe: o => { o.bloco('#3a2233', [0.6, 0.13, 0.56], [0, 0.07, 0]).bloco('#8a4a30', [0.72, 0.18, 0.66], [0, 0.21, 0], { canto: 0.07 }).bloco('#3a2233', [0.5, 0.05, 0.22], [0, 0.04, 0.36]).bloco('#ffcf3f', [0.12, 0.12, 0.04], [0, 0.17, 0.34]); },
};

function gaiola(o: Obra, aberta: boolean) {
  const F = '#59658a', L = 1.7, A = 1.6; o.bloco(MAD_ESC, [L + 0.2, 0.16, L + 0.2], [0, 0.08, 0]).bloco(F, [L + 0.16, 0.13, L + 0.16], [0, A + 0.1, 0]).bloco('#d8433a', [0.5, 0.12, 0.5], [0, A + 0.22, 0]).bloco('#ffcf3f', [0.26, 0.07, 0.07], [0, A + 0.4, 0]); for (const x of [-1, 1]) o.bloco('#ffcf3f', [0.07, 0.18, 0.07], [x * 0.11, A + 0.32, 0]);
  for (let i = 0; i <= 6; i++) { const x = -L / 2 + i * L / 6; o.bloco(F, [0.08, A - 0.1, 0.08], [x, A / 2 + 0.08, -L / 2], { canto: 0.03 }); for (const k of [-1, 1]) o.bloco(F, [0.08, A - 0.1, 0.08], [k * L / 2, A / 2 + 0.08, x], { canto: 0.03 }); if (!aberta || i === 0 || i === 6) o.bloco(F, [0.08, A - 0.1, 0.08], [x, A / 2 + 0.08, L / 2], { canto: 0.03 }); }
  if (aberta) for (let i = 0; i <= 5; i++) { const d = i * L / 6; o.bloco(F, [0.08, A - 0.2, 0.08], [-L / 2 - 0.05 - d * 0.55, A / 2 + 0.08, L / 2 + 0.06 + d * 0.82], { canto: 0.03 }); if (i < 5) for (const y of [0.25, A - 0.1]) o.bloco(F, [0.3, 0.07, 0.07], [-L / 2 - 0.05 - (d + 0.14) * 0.55, y, L / 2 + 0.06 + (d + 0.14) * 0.82], { rot: [0, 0.98, 0], canto: 0.025 }); }
  else o.bloco('#ffcf3f', [0.3, 0.28, 0.16], [0, 0.85, L / 2 + 0.08], { canto: 0.06 }).bloco('#3a2a4a', [0.06, 0.12, 0.04], [0, 0.83, L / 2 + 0.17]).bloco(F, [L, 0.09, 0.1], [0, 0.85, L / 2], { canto: 0.03 });
}
/** porta de ferro com batente de pedra (1,7 × 2,7 m); abre = giro da folha na dobradiça esquerda */
function portaFerro(o: Obra, abre: number) {
  for (const x of [-1, 1]) for (let i = 0; i < 5; i++) o.bloco(i % 2 ? '#d9d3e2' : '#c4bdd4', [0.4, 0.56, 0.5], [x * 1.05, 0.28 + i * 0.56, 0], { canto: 0.08 }); o.bloco('#e8e2ee', [2.7, 0.5, 0.54], [0, 3, 0], { canto: 0.1 }); if (abre) o.bloco('#1d1730', [1.7, 2.75, 0.1], [0, 1.38, -0.2], { ao: 0 });
  const c = Math.cos(abre), s = Math.sin(abre), p = (x: number, y: number, z: number): [number, number, number] => [-0.85 + (x + 0.85) * c + z * s, y, 0.05 - (x + 0.85) * s + z * c], F = (cor: string, t: [number, number, number], x: number, y: number, z: number, canto = 0.03) => o.bloco(cor, t, p(x, y, z), { rot: [0, abre, 0], canto });
  F('#59658a', [1.66, 2.7, 0.16], 0, 1.37, 0, 0.05); for (const y of [0.35, 1.37, 2.4]) { F('#3e4660', [1.7, 0.22, 0.2], 0, y, 0.02); for (let i = 0; i < 4; i++) F('#aab3c9', [0.1, 0.1, 0.08], -0.6 + i * 0.4, y, 0.14); } F('#ffcf3f', [0.24, 0.34, 0.08], 0.58, 1.02, 0.12); F('#1d1730', [0.07, 0.14, 0.04], 0.58, 1, 0.17, 0.015); F('#aab3c9', [0.09, 0.34, 0.1], 0.58, 1.72, 0.18);
}
