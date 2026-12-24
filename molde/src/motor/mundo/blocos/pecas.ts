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
};
