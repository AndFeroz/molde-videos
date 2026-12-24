// PEÇAS EM BLOCOS DA SÉRIE DO PESCADOR: Bocarra (com a boca fechada, aberta, triste, de olhos fechados) e as peças das partes 2 a 6.
import type { Obra } from './obra';

type F = (o: Obra, v: number) => void;
const MAD = '#a8623a', MAD_ESC = '#6f3f28', MAD_CLARA = '#c98455', CREME = '#fff3e2', FERRO = '#3e4660', T = '#1a0d14';

/** Bocarra. Origem no fundo (3 m abaixo do píer); linha d'água em y = 2. `abre` = metros a mais de boca; a língua fica em y ≈ 3 */
export function bocarra(o: Obra, abre = 0, olhos: 'bravo' | 'triste' | 'fechado' = 'bravo') {
  const c = '#24499c', e = '#17306f', l = '#4a7fd0', D = '#fff6df', A = ['#3fbf5a', '#2a9a52', '#7ad84f'], d = abre;
  o.bloco(c, [7, 7.6 + d, 5.4], [0, 2.9 + d / 2, -0.6], { canto: 1.3, ao: 0.45 }).bloco(c, [6, 2, 4.4], [0, 6.4 + d, -0.7], { canto: 0.9, ao: 0.1 });
  // boca: céu escuro, língua, lábios e dentes
  o.bloco('#3b0f2e', [5.5, 2.3 + d, 1], [0, 3.55 + d / 2, 1.85], { canto: 0.4, ao: 0.6 }).bloco('#ff5a78', [2.8, 0.5, 1.2], [0, 2.75, 2.05], { canto: 0.22 });
  if (d > 0.5) o.bloco('#5c1740', [3, 1.5, 0.3], [0, 3.9 + d / 2, 2.3], { canto: 0.14, ao: 0.5 }).bloco('#ff5a78', [0.5, 0.8, 0.4], [0, 4.35 + d / 2, 2.4], { canto: 0.18 });
  o.bloco(l, [6.5, 0.9, 1.5], [0, 2.15, 2.1], { canto: 0.4, ao: 0.4 }).bloco(c, [6.6, 0.8, 1.2], [0, 4.85 + d, 1.95], { canto: 0.38, ao: 0.4 }); for (const x of [-1, 1]) o.bloco(c, [0.75, 2.9 + d, 1.2], [x * 2.95, 3.5 + d / 2, 1.85], { canto: 0.34 });
  for (let i = 0; i < 7; i++) { const x = -2.25 + i * 0.75, g = i % 2 ? 0.62 : 0.95; o.bloco(D, [0.5, g, 0.4], [x, 4.5 + d - g / 2, 2.35], { canto: 0.12, ao: 0.1 }); if (i < 6) o.bloco(D, [0.46, i % 2 ? 0.8 : 0.5, 0.4], [x + 0.37, 2.55 + (i % 2 ? 0.4 : 0.25), 2.5], { canto: 0.12, ao: 0.1 }); }
  for (const x of [-1, 1]) {
    o.bloco(e, [2.3, 2.1, 1.3], [x * 1.65, 6.2 + d, 1.55], { canto: 0.6 });
    if (olhos === 'fechado') o.bloco(c, [1.8, 1.65, 0.5], [x * 1.65, 6.15 + d, 2.1], { canto: 0.24 }).bloco(T, [1.35, 0.16, 0.14], [x * 1.65, 5.85 + d, 2.36], { canto: 0.06, ao: 0 }).bloco(T, [0.3, 0.14, 0.14], [x * 2.3, 5.95 + d, 2.36], { rot: [0, 0, x * 0.6], canto: 0.05, ao: 0 }).bloco(T, [0.3, 0.14, 0.14], [x * 1, 5.95 + d, 2.36], { rot: [0, 0, -x * 0.6], canto: 0.05, ao: 0 });
    else {
      const t = olhos === 'triste';
      o.bloco('#ffd21f', [1.8, 1.65, 0.5], [x * 1.65, 6.15 + d, 2.1], { canto: 0.24, brilho: true, ao: 0.25, varia: 0 }).bloco(T, [t ? 0.7 : 0.42, t ? 0.95 : 1.25, 0.2], [x * 1.55, (t ? 5.85 : 6.05) + d, 2.33], { canto: 0.09, ao: 0 }).bloco('#ffffff', [0.26, 0.26, 0.1], [x * 1.55 + (t ? 0.18 : 0.3), (t ? 6.1 : 6.5) + d, t ? 2.43 : 2.35], { canto: 0.05, brilho: true, ao: 0 });
      if (t) o.bloco('#8fe0ff', [0.3, 0.5, 0.2], [x * 2.2, 5.2 + d, 2.45], { canto: 0.09, ao: 0 });
    }
    o.bloco(e, [2.5, 0.75, 1], [x * 1.65, 7.08 + d, 1.95], { rot: [0, 0, x * (olhos === 'bravo' ? 0.24 : -0.26)], canto: 0.32 });
    o.bloco(c, [1.5, 0.9, 2.4], [x * 4.1, 2.1, 1.1], { rot: [0.1, x * 0.35, -x * 0.3], canto: 0.4 }); for (let i = -1; i <= 1; i++) o.bloco(D, [0.28, 0.32, 0.6], [x * 4.45 + i * 0.42, 2, 2.35], { canto: 0.12 });
    for (let i = 0; i < 3; i++) o.bloco(l, [0.2, 0.5, 0.5], [x * 3.45, 5.2 + d - i * 0.9, -0.2 - (i % 2) * 0.9], { canto: 0.09 });
  }
  for (let i = 0; i < 4; i++) o.bloco('#7a52d8', [0.45, 1.5 - i * 0.2, 1.1], [0, 7.7 + d - i * 0.7, -0.6 - i * 1], { rot: [-0.35, 0, 0], canto: 0.2 });
  // algas na cabeça
  for (let i = 0; i < 15; i++) { const x = -3 + i * 0.43, n = Math.abs(x) < 0.5 || Math.abs(x) > 2.5 ? 5 : 2 + (i * 7) % 2; for (let q = 0; q < n; q++) o.bloco(A[(i + q) % 3], [0.36, 0.5, 0.26], [x + Math.sin(q * 1.7 + i) * 0.1, 8.15 + d - q * 0.44 - Math.abs(x) * 0.13, 2.35 + (i % 3) * 0.12 + (q ? 0.12 : 0)], { canto: 0.11 }); o.bloco(A[i % 3], [0.62, 0.5, 3], [x * 0.95, 8.1 + d - Math.abs(x) * 0.13, 0.95], { canto: 0.14 }); }
}

const GLIFO: Record<string, string[]> = { '2': ['111', '001', '111', '100', '111'], '0': ['111', '101', '101', '101', '111'] };
/** plaquinha de madeira com o 200 laranja e o prego */
function placa200(o: Obra, y0: number, z: number, k: number) {
  const q = 0.055 * k; o.bloco(MAD_CLARA, [0.86 * k, 0.44 * k, 0.07 * k], [0, y0, z], { canto: 0.02 * k }).bloco(MAD, [0.9 * k, 0.05 * k, 0.08 * k], [0, y0 + 0.2 * k, z], { canto: 0.015 * k }).bloco(MAD, [0.9 * k, 0.05 * k, 0.08 * k], [0, y0 - 0.2 * k, z], { canto: 0.015 * k });
  [...'200'].forEach((g, i) => GLIFO[g].forEach((lin, r) => [...lin].forEach((b, c) => { if (b === '1') o.bloco('#ff8a1a', [q * 1.02, q * 1.02, 0.035 * k], [((i - 1) * 4.4 + c - 1) * q, y0 + (2 - r) * q, z + 0.045 * k], { canto: 0.006 * k, ao: 0, varia: 0 }); })));
  o.bloco('#aab3c9', [0.07 * k, 0.07 * k, 0.05 * k], [0, y0 + 0.2 * k, z + 0.055 * k], { canto: 0.02 * k });
}
const quepe = (o: Obra) => { o.bloco('#3a2233', [0.6, 0.13, 0.56], [0, 0.07, 0]).bloco('#8a4a30', [0.72, 0.18, 0.66], [0, 0.21, 0], { canto: 0.07 }).bloco('#3a2233', [0.5, 0.05, 0.22], [0, 0.04, 0.36]).bloco('#ffcf3f', [0.12, 0.12, 0.04], [0, 0.17, 0.34]); };

/** porta de ferro tombando para a frente (graus) com o buraco na parede; 90 = no chão */
function portaCaindo(o: Obra, graus: number) {
  const a = graus * Math.PI / 180, r = [0.9, 0.5, 0.75, 0.35]; o.bloco('#1d1730', [2.5, 3, 0.1], [0, 1.5, -0.28], { ao: 0 });
  for (const x of [-1, 1]) for (let i = 0; i < 4 - (x > 0 ? 1 : 0); i++) o.bloco(i % 2 ? '#d9d3e2' : '#c4bdd4', [0.42, 0.56, 0.5], [x * (1.25 + (i % 2) * 0.08), 0.28 + i * 0.56, 0], { canto: 0.08, rot: [0, 0, x * i * 0.05] });
  const p = (x: number, y: number, z: number): [number, number, number] => [x, 0.1 + y * Math.cos(a) - z * Math.sin(a) * 0.5 + (graus > 80 ? 0.08 : 0), 0.05 + y * Math.sin(a) + z * Math.cos(a)];
  const F = (cor: string, t: [number, number, number], x: number, y: number, z: number, canto = 0.03) => o.bloco(cor, t, p(x, y, z), { rot: [a, 0, 0], canto });
  F('#59658a', [1.7, 2.7, 0.16], 0, 1.37, 0, 0.05); for (const y of [0.35, 1.37, 2.4]) { F(FERRO, [1.74, 0.22, 0.2], 0, y, 0.03); for (let i = 0; i < 4; i++) F('#aab3c9', [0.1, 0.1, 0.1], -0.6 + i * 0.4, y, 0.14); } F('#ffcf3f', [0.24, 0.34, 0.1], 0.58, 1.02, 0.12);
  // pedras da parede que vieram junto
  for (let i = 0; i < 9; i++) { const k = i / 8, x = -1.7 + k * 3.4, y = graus < 80 ? 2.9 - (graus / 90) * 2 * r[i % 4] : 0.18; o.bloco(['#d9d3e2', '#c4bdd4', '#e8e2ee'][i % 3], [0.5, 0.36, 0.4], [x, y, graus / 90 * (0.6 + r[i % 4] * 2.4)], { rot: [k * 2, i, k], canto: 0.07 }); }
}

export const PECAS_PESCADOR: Record<string, F> = {
  bocarra: o => bocarra(o), 'bocarra-aberta': o => bocarra(o, 2.2), 'bocarra-triste': o => bocarra(o, 0, 'triste'), 'bocarra-fechado': o => bocarra(o, 0, 'fechado'), 'bocarra-medo': o => bocarra(o, 2.2, 'fechado'),
  'olho-janela': o => { // pele e um olho do Bocarra colados na janela
    o.bloco('#24499c', [5, 4.6, 0.8], [0, 0, -0.5], { canto: 0.5 }).bloco('#17306f', [2.7, 2.5, 0.8], [0, 0, 0], { canto: 0.6 }).bloco('#ffd21f', [2.15, 1.95, 0.5], [0, -0.05, 0.3], { canto: 0.24, brilho: true, ao: 0.2, varia: 0 }).bloco(T, [0.5, 1.5, 0.2], [0.1, -0.1, 0.55], { canto: 0.09, ao: 0 }).bloco('#ffffff', [0.32, 0.32, 0.1], [0.5, 0.45, 0.58], { canto: 0.05, brilho: true, ao: 0 });
    for (let i = 0; i < 7; i++) o.bloco(['#3fbf5a', '#2a9a52', '#7ad84f'][i % 3], [0.36, 0.7 + (i % 3) * 0.3, 0.3], [-1.8 + i * 0.6, 1.5, 0.35], { canto: 0.11 });
  },
  'placa-200': o => placa200(o, 0.25, 0, 1),
  'quepe-200': o => { quepe(o); placa200(o, 0.5, 0.2, 1); },
  'gato-linha': o => { for (let i = 0; i < 3; i++) o.bloco('#ffffff', [0.05, 0.05, 0.3], [0, 0.58, 0.35 + i * 0.28], { canto: 0.02, ao: 0 }); },
  tabua: o => { o.bloco('#ffcf3f', [0.62, 0.09, 2], [0, 0.05, 0], { canto: 0.04 }).bloco('#d8433a', [0.64, 0.1, 0.3], [0, 0.05, 0.5], { canto: 0.03 }).bloco('#ffcf3f', [0.56, 0.09, 0.4], [0, 0.13, 1.12], { rot: [-0.45, 0, 0], canto: 0.04 }); for (const x of [-1, 1]) for (let i = 0; i < 5; i++) o.bloco('#f2fdff', [0.3 + i * 0.1, 0.16 + i * 0.05, 0.4], [x * (0.5 + i * 0.2), 0.02, 0.5 - i * 0.55], { canto: 0.07, ao: 0 }); },
  redemoinho: o => { // água que afunda em roda: degraus cada vez mais escuros e espuma em espiral
    const C = ['#1f8fd0', '#1878bc', '#125fa2', '#0c4584', '#07305f', '#041c3c']; C.forEach((c, i) => { const n = 26 - i * 3, R = 5.2 - i * 0.86; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; o.bloco(c, [R * 0.3, 0.24, 0.95], [Math.sin(a) * R, 0.24 - i * 0.035, Math.cos(a) * R], { rot: [0.12, a, 0], canto: 0.07, ao: 0.1 }); } }); o.bloco('#02101f', [1.7, 0.2, 1.7], [0, 0.04, 0], { canto: 0.09, ao: 0 });
    for (let b = 0; b < 3; b++) for (let i = 0; i < 17; i++) { const a = b * 2.09 + i * 0.26, R = 5.6 - i * 0.29; o.bloco('#f2fdff', [0.5 - i * 0.018, 0.16, 0.24], [Math.sin(a) * R, 0.42 - i * 0.008, Math.cos(a) * R], { rot: [0, a + 0.2, 0], canto: 0.06, ao: 0 }); }
  },
  'parede-agua': o => { // paredão de água em pé (3,4 m), espuma no alto
    const C = ['#1b8fd2', '#2aa7e0', '#1879bd']; for (let i = 0; i < 8; i++) for (let y = 0; y < 4; y++) o.bloco(C[(i * 2 + y) % 3], [1.2, 1.02, 1.05], [Math.sin(i * 1.3 + y) * 0.14, y * 1 + 0.5, -3.6 + i], { canto: 0.16, ao: 0.2 });
    for (let i = 0; i < 12; i++) o.bloco('#f2fdff', [1.3 + (i % 3) * 0.2, 0.42 + (i % 2) * 0.24, 0.75], [(i % 2) * 0.2 - 0.1, 4.1 + (i % 3) * 0.12, -3.8 + i * 0.69], { canto: 0.17, ao: 0.05 }); for (let i = 0; i < 9; i++) o.bloco('#bfeeff', [0.1, 0.7 + (i % 3) * 0.4, 0.16], [0.64, 1 + (i * 7 % 5) * 0.5, -3.5 + i * 0.86], { canto: 0.04, ao: 0 });
  },
  'porta-caindo': o => portaCaindo(o, 28), 'porta-caindo-2': o => portaCaindo(o, 62), 'porta-caida': o => portaCaindo(o, 90),
  'balde-peixes': o => { for (const [x, z, a, c] of [[-0.07, 0.02, 0.5, '#8fb6d8'], [0.06, -0.05, -0.4, '#a9c9e4'], [0.02, 0.08, 0.15, '#7ea6cc'], [-0.02, -0.08, -0.1, '#b9d6ec']] as const) o.bloco(c, [0.1, 0.3, 0.07], [x, 0.36, z], { rot: [0, a * 2, a], canto: 0.03 }).bloco(c, [0.15, 0.06, 0.05], [x - a * 0.16, 0.52, z], { rot: [0, a * 2, a], canto: 0.02 }).bloco(T, [0.025, 0.025, 0.08], [x + 0.02, 0.32, z], { canto: 0.008, ao: 0 }); },
  espinha: o => { o.bloco('#fff8ea', [0.6, 0.05, 0.05], [0, 0.06, 0], { canto: 0.02 }).bloco('#fff8ea', [0.18, 0.2, 0.07], [0.36, 0.08, 0], { canto: 0.05 }).bloco(T, [0.045, 0.045, 0.09], [0.38, 0.11, 0], { canto: 0.015, ao: 0 }).bloco('#fff8ea', [0.06, 0.24, 0.05], [-0.32, 0.08, 0], { canto: 0.02 }); for (let i = 0; i < 4; i++) o.bloco('#fff8ea', [0.04, 0.22 - i * 0.03, 0.05], [0.18 - i * 0.12, 0.07, 0], { canto: 0.015 }); },
  'rede-rasgada': o => { for (let k = -1; k <= 1; k += 2) for (let i = 0; i < 6; i++) { o.bloco('#f3dfb8', [0.05, 0.05, 0.9 - i * 0.1], [k * (0.5 + i * 0.13), 0.05 + (i % 2) * 0.05, 0.1 * i], { rot: [0, k * i * 0.25, 0], canto: 0.02 }).bloco('#f3dfb8', [0.8, 0.05, 0.05], [k * 0.8, 0.08, -0.4 + i * 0.17], { rot: [0, i * 0.12, k * 0.05], canto: 0.02 }); if (i % 2) o.bloco('#ff5a4a', [0.2, 0.18, 0.2], [k * (1.1 + i * 0.04), 0.1, -0.5 + i * 0.2], { canto: 0.07 }); } },
  cama: o => { // cabeceira em −Z, 2,3 m
    o.bloco(MAD_ESC, [1.7, 0.34, 2.4], [0, 0.26, 0]).bloco(CREME, [1.6, 0.26, 2.3], [0, 0.5, 0], { canto: 0.1 }).bloco('#d8433a', [1.72, 0.2, 1.5], [0, 0.6, 0.42], { canto: 0.08 }).bloco('#ffcf3f', [1.74, 0.21, 0.16], [0, 0.6, -0.26], { canto: 0.04 }).bloco('#ffffff', [1.1, 0.24, 0.5], [0, 0.7, -0.85], { canto: 0.11 });
    o.bloco(MAD, [1.8, 1.4, 0.16], [0, 0.7, -1.2], { canto: 0.07 }).bloco(MAD, [1.8, 0.8, 0.14], [0, 0.4, 1.2], { canto: 0.06 }); for (const x of [-0.85, 0.85]) o.bloco('#ffcf3f', [0.2, 0.2, 0.2], [x, 1.46, -1.2], { canto: 0.08 });
  },
  tapete: o => { o.bloco('#3a6fd0', [2.2, 0.04, 1.5], [0, 0.02, 0], { canto: 0.018 }).bloco('#ffcf3f', [1.8, 0.045, 1.1], [0, 0.024, 0], { canto: 0.018 }).bloco('#d8433a', [1.5, 0.05, 0.8], [0, 0.028, 0], { canto: 0.018 }); },
  'barril-aberto': o => { // quem está na mesma marca aparece de peito para cima
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; o.bloco(i % 2 ? MAD : MAD_CLARA, [0.27, 1.1, 0.1], [Math.sin(a) * 0.55, 0.6, Math.cos(a) * 0.55], { rot: [0, a, 0], canto: 0.035 }); for (const y of [0.25, 0.92]) o.bloco(FERRO, [0.29, 0.1, 0.1], [Math.sin(a) * 0.58, y, Math.cos(a) * 0.58], { rot: [0, a, 0], canto: 0.03 }); }
  },
  'porta-espia': o => { for (const x of [-0.13, 0.13]) o.bloco('#ffe04a', [0.15, 0.17, 0.03], [x, 0.62, 0.3], { canto: 0.012, brilho: true, ao: 0 }).bloco(T, [0.07, 0.11, 0.03], [x, 0.61, 0.318], { canto: 0.012, ao: 0 }); },
  dentes: o => { // dentes de cima do Bocarra bem perto da câmera (visto de dentro da boca), com a linha enrolada no do meio
    o.bloco('#b2325e', [4.6, 0.7, 0.7], [0, 0.95, 0], { canto: 0.28, ao: 0.1 }); for (let i = 0; i < 5; i++) { const g = [0.7, 1, 0.8, 1.05, 0.6][i]; o.bloco('#fff6df', [0.62, g, 0.5], [-1.6 + i * 0.8, 0.75 - g / 2, 0.05], { canto: 0.15, ao: 0.2 }); }
  },
  'dentes-laco': o => { PECAS_PESCADOR.dentes(o, 0); for (let i = 0; i < 2; i++) for (const [t, x, z] of [[[0.72, 0.05, 0.05], 0.8, 0.33], [[0.72, 0.05, 0.05], 0.8, -0.25], [[0.05, 0.05, 0.6], 0.46, 0.04], [[0.05, 0.05, 0.6], 1.14, 0.04]] as [[number, number, number], number, number][]) o.bloco('#ffffff', t, [x, 0.02 + i * 0.12, z], { rot: [0, 0, 0.06], canto: 0.02, brilho: true, ao: 0 }); },
  leito: o => { // fundo do lago à mostra: areia molhada, poças e peixinhos pulando
    for (let i = 0; i < 9; i++) for (let k = 0; k < 6; k++) o.bloco(['#e8c98e', '#dcbb7e', '#f0d6a2'][(i * 2 + k) % 3], [0.98, 0.3, 0.98], [-2.45 + k * 0.98, 0.05 - ((i + k) % 3) * 0.03, -3.9 + i * 0.98], { canto: 0.07 }); for (const [x, z] of [[-1.3, 1], [0.9, -1.4], [1.6, 2]]) o.bloco('#46b8e4', [1.1, 0.08, 0.8], [x, 0.2, z], { canto: 0.035, ao: 0 });
    for (const [x, z, a, c] of [[-0.7, 0.2, 0.5, '#8fb6d8'], [1.2, 0.6, -0.6, '#ff9a5c'], [-1.6, 2.4, 0.3, '#a9c9e4']] as const) o.bloco(c, [0.42, 0.2, 0.12], [x, 0.5, z], { rot: [0, 0, a], canto: 0.05 }).bloco(c, [0.1, 0.26, 0.08], [x - 0.24, 0.5 - a * 0.2, z], { rot: [0, 0, a], canto: 0.03 }).bloco(T, [0.04, 0.04, 0.14], [x + 0.12, 0.55 + a * 0.08, z], { canto: 0.01, ao: 0 });
  },
  pao: o => { o.bloco('#f0a043', [0.42, 0.18, 0.2], [0, 0.09, 0], { canto: 0.08 }); for (let i = -1; i <= 1; i++) o.bloco('#ffd08a', [0.05, 0.04, 0.16], [i * 0.11, 0.185, 0], { rot: [0, 0.5, 0], canto: 0.015 }); },
  'gota-sono': o => { o.bloco('#bfeeff', [0.5, 0.5, 0.5], [0, 0.25, 0], { canto: 0.22, vidro: false, ao: 0 }).bloco('#ffffff', [0.13, 0.13, 0.05], [-0.1, 0.36, 0.24], { canto: 0.02, ao: 0 }); },
};
