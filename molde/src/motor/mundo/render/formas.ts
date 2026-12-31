// Formas de cada objeto do catálogo (espaço local: base no chão, +Y para cima, frente para +Z).
// Tudo com primitivas de quinas duras e silhuetas claras (o ink do pós contorna por profundidade/normais).
import * as THREE from 'three';
import { Montador } from './montador';

/** anel achatado (órbita desenhada na lousa) */
const elipse = (rx: number, ry: number) => new THREE.TorusGeometry(rx, 0.012, 5, 24).scale(1, ry / rx, 1);

const PI = Math.PI;
const PAREDES = ['#ecdcb8', '#e0b264', '#d68a5c', '#c9775a', '#efe4cf', '#9fc0d4', '#e9c9a0'];
const TELHADOS = ['#b8553a', '#a34a3a', '#5e6b80', '#8a5a3c', '#c0643f'];
const VENEZIANAS = ['#4f8a5a', '#3f6fa8', '#b04a3a', '#2f7d7a', '#7a5a9a'];
const MADEIRA = '#a8743f', MADEIRA_ESC = '#6e4a2e', FERRO = '#4a4e5c', PEDRA = '#cfc2ae';

/** variante determinística (0..1) a partir de um número (posição/ id) */
// fonte de pixels 5x7 para placas (poucas letras): cada letra é uma grade de '#'
const FONTE_PX: Record<string, string[]> = {
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
};

export type Var = () => number;

function janela(m: Montador, x: number, y: number, z: number, ry: number, w: number, h: number, corV: string, acesa: boolean) {
  // moldura clara, vidro, peitoril e venezianas abertas
  const c = Math.cos(ry), s = Math.sin(ry);
  const p = (dx: number, dy: number, dz: number): [number, number, number] => [x + dx * c + dz * s, y + dy, z - dx * s + dz * c];
  m.caixa('liso', '#f4eee2', [w + 0.16, h + 0.16, 0.08], p(0, 0, 0.02), [0, ry, 0]);
  m.caixa(acesa ? 'janela' : 'janela-escura', '#7f92d6', [w, h, 0.06], p(0, 0, 0.05), [0, ry, 0]);
  m.caixa('liso', '#f4eee2', [0.05, h, 0.03], p(0, 0, 0.09), [0, ry, 0]);
  m.caixa('liso', '#f4eee2', [w, 0.05, 0.03], p(0, h * 0.1, 0.09), [0, ry, 0]);
  m.caixa('pedra', '#e8dccb', [w + 0.3, 0.08, 0.2], p(0, -h / 2 - 0.1, 0.08), [0, ry, 0]);
  for (const k of [-1, 1]) m.caixa('madeira', corV, [w / 2, h + 0.06, 0.04], p(k * (w * 0.75 + 0.1), 0, 0.06), [0, ry, 0]);
}
function porta(m: Montador, x: number, z: number, ry: number, w = 1.0, h = 2.1, cor = '#7a4a2a') {
  const c = Math.cos(ry), s = Math.sin(ry);
  const p = (dx: number, dy: number, dz: number): [number, number, number] => [x + dx * c + dz * s, dy, z - dx * s + dz * c];
  m.caixa('liso', '#f1e9da', [w + 0.24, h + 0.14, 0.08], p(0, h / 2 + 0.05, 0.02), [0, ry, 0]);
  m.caixa('madeira', cor, [w, h, 0.08], p(0, h / 2, 0.06), [0, ry, 0]);
  m.cil('metal', '#d8b04a', 0.035, 0.035, 0.05, p(w * 0.35, 1.0, 0.12), 8, [PI / 2, 0, 0]);
  m.caixa('pedra', '#d9cfc0', [w + 0.5, 0.16, 0.5], p(0, 0.08, 0.28), [0, ry, 0]);
}

interface OpCasa { w: number; d: number; hw: number; hr: number; andares: number; mat: 'reboco' | 'madeira' | 'tijolo'; parede: string; telhado: string; venez: string; chamine: boolean; v: Var }
/** casa genérica: corpo, embasamento, cornija, telhado, chaminé, porta na frente (+Z) e janelas nas 4 faces */
function casaBase(m: Montador, o: OpCasa) {
  const { w, d, hw, hr } = o;
  m.caixa(o.mat, o.parede, [w, hw + 1.2, d], [0, hw / 2 - 0.6, 0]);
  m.caixa('pedra', '#bfb2a0', [w + 0.1, 1.65, d + 0.1], [0, -0.38, 0]);           // embasamento (entra 1,2 m no chão)
  m.caixa('liso', '#f2eadb', [w + 0.2, 0.22, d + 0.2], [0, hw - 0.05, 0]);       // cornija
  m.empena(o.mat, o.parede, w, d, hr, [0, hw, 0]);
  m.telhado('telhado', o.telhado, w + 0.7, d + 0.8, hr + 0.12, [0, hw - 0.1, 0]);
  if (o.chamine) { const cx = w * 0.28 * (o.v() < 0.5 ? -1 : 1); m.caixa('tijolo', '#b9674c', [0.7, hr + 0.9, 0.7], [cx, hw + hr * 0.55, -d * 0.12]); m.caixa('liso', '#8f8a86', [0.8, 0.14, 0.8], [cx, hw + hr * 1.0 + 0.48, -d * 0.12]); }
  const andarH = (hw - 0.2) / o.andares;
  const portaX = (o.v() - 0.5) * w * 0.3;
  porta(m, portaX, d / 2, 0);
  const nx = Math.max(2, Math.round(w / 2.6));
  for (let a = 0; a < o.andares; a++) {
    const y = 0.2 + andarH * a + andarH * 0.55;
    for (let i = 0; i < nx; i++) {
      const x = -w / 2 + (i + 0.5) * w / nx;
      if (a === 0 && Math.abs(x - portaX) < 1.2) continue;
      janela(m, x, y, d / 2, 0, 0.9, Math.min(1.35, andarH * 0.55), o.venez, o.v() < 0.7);
      janela(m, x, y, -d / 2, PI, 0.9, Math.min(1.35, andarH * 0.55), o.venez, o.v() < 0.6);
    }
    const nz = Math.max(1, Math.round(d / 3.2));
    for (let i = 0; i < nz; i++) { const z = -d / 2 + (i + 0.5) * d / nz; janela(m, w / 2, y, z, PI / 2, 0.8, Math.min(1.2, andarH * 0.5), o.venez, o.v() < 0.5); janela(m, -w / 2, y, z, -PI / 2, 0.8, Math.min(1.2, andarH * 0.5), o.venez, o.v() < 0.5); }
  }
  // floreira e degrau
  m.caixa('madeira', o.venez, [1.4, 0.3, 0.3], [portaX + (portaX > 0 ? -1.6 : 1.6), 0.45, d / 2 + 0.2]);
  m.bolha('folha', '#5d9e3a', 0.28, [portaX + (portaX > 0 ? -1.6 : 1.6), 0.7, d / 2 + 0.2], [2.2, 0.8, 0.8], 0);
}

function arvore(m: Montador, v: Var) {
  const h = 2.6 + v() * 0.5;
  m.cil('madeira', '#7a5236', 0.2, 0.32, h + 0.4, [0, h / 2 - 0.2, 0], 7);
  m.cil('madeira', '#7a5236', 0.08, 0.14, 1.4, [0.5, h - 0.2, 0], 6, [0, 0, -0.7]);
  const verdes = ['#5fa83a', '#6fb843', '#4f9632', '#7cc24a'];
  const lobos: [number, number, number, number][] = [[0, h + 1.8, 0, 1.9], [-1.0, h + 1.2, 0.4, 1.3], [1.0, h + 1.4, -0.3, 1.35], [0.2, h + 3.0, -0.2, 1.3], [-0.3, h + 1.5, -1.0, 1.2], [0.4, h + 1.3, 1.0, 1.15]];
  for (const [x, y, z, r] of lobos) m.bolha('folha', verdes[Math.floor(v() * 4)], r, [x, y, z], [1, 0.88, 1], 1);
}
function pinheiro(m: Montador, v: Var) {
  m.cil('madeira', '#6e4a30', 0.14, 0.26, 2.2, [0, 1.0, 0], 7);
  const cor = ['#2f7a4a', '#3a8a50', '#2a6e48'][Math.floor(v() * 3)];
  m.cil('folha', cor, 0, 1.6, 3.2, [0, 3.0, 0], 8); m.cil('folha', cor, 0, 1.25, 2.8, [0, 4.6, 0], 8); m.cil('folha', cor, 0, 0.85, 2.4, [0, 6.2, 0], 8);
  m.cil('folha', cor, 0, 0.5, 1.6, [0, 7.6, 0], 7);
}

/** desenha o objeto `tipo` no montador. Devolve false se o tipo não tem forma (cai numa caixa). */
export function formar(tipo: string, m: Montador, v: Var): boolean {
  switch (tipo) {
    // ── luz e fogo ──
    case 'galao':
      m.caixa('liso', '#3f7fd0', [0.32, 0.36, 0.18], [0, 0.18, 0]);
      for (const y of [0.05, 0.31]) m.caixa('liso', '#2c5fa8', [0.335, 0.03, 0.195], [0, y, 0]);
      m.bolha('liso', '#f4f8ff', 0.06, [0, 0.16, 0.08], [1, 1.1, 0.4], 1); m.cil('liso', '#f4f8ff', 0, 0.045, 0.09, [0, 0.24, 0.09], 8, [0, 0, 0], [1, 1, 0.4]);
      m.cil('metal', '#d8dce4', 0.035, 0.035, 0.06, [0.11, 0.39, 0], 10);
      m.toro('metal', '#2c5fa8', 0.08, 0.014, [-0.02, 0.37, 0], [0, 0, 0], PI, 12);
      return true;
    case 'carro-antigo': { // sem teto: quem está na mesma marca aparece do peito para cima
      const V = '#c8332b', VE = '#8f211d', L = '#e0b23c', P = '#2a2429';
      m.caixa('liso', V, [1.3, 0.55, 1.3], [0, 0.95, 1.2]); m.caixa('liso', VE, [1.1, 0.08, 1.2], [0, 1.26, 1.2]);      // capô
      for (const x of [-0.78, 0.78]) m.caixa('liso', V, [0.1, 0.5, 2.2], [x, 0.93, -0.6]);                              // laterais
      m.caixa('liso', V, [1.66, 0.75, 0.12], [0, 1.05, -1.7]); m.caixa('liso', P, [1.4, 0.55, 0.14], [0, 1.1, -0.62]);   // traseira e encosto
      m.caixa('liso', '#3a2b26', [1.5, 0.3, 4.0], [0, 0.55, 0]);
      m.caixa('metal', L, [1.1, 0.62, 0.08], [0, 0.95, 1.9]); for (let i = -2; i <= 2; i++) m.caixa('liso', P, [0.05, 0.5, 0.03], [i * 0.2, 0.95, 1.95]);
      for (const x of [-0.72, 0.72]) { m.cil('metal', L, 0.17, 0.17, 0.16, [x, 1.12, 1.88], 14, [PI / 2, 0, 0]); m.cil('liso', '#fff3c8', 0.13, 0.13, 0.18, [x, 1.12, 1.9], 14, [PI / 2, 0, 0]); }
      m.toro('liso', P, 0.2, 0.028, [-0.38, 1.22, 0.5], [0.6, 0, 0], PI * 2, 16);
      for (const x of [-0.86, 0.86]) for (const z of [-1.3, 1.3]) {
        m.toro('liso', '#f0e6d2', 0.46, 0.075, [x, 0.53, z], [0, PI / 2, 0], PI * 2, 20); m.cil('metal', L, 0.1, 0.1, 0.16, [x, 0.53, z], 12, [0, 0, PI / 2]);
        for (let k = 0; k < 6; k++) m.caixa('liso', V, [0.05, 0.86, 0.05], [x, 0.53, z], [k * PI / 6, 0, 0]);
        m.caixa('liso', VE, [0.3, 0.07, 1.15], [x, 1.1, z]);
      }
      return true;
    }
    case 'arco-chegada': {
      for (const x of [-2.5, 2.5]) { m.cil('liso', '#d8433a', 0.14, 0.16, 4.2, [x, 2.1, 0], 12); m.bolha('metal', '#e0b23c', 0.22, [x, 4.35, 0]); }
      m.caixa('liso', '#f7f3ea', [5.0, 0.9, 0.1], [0, 3.65, 0]);
      for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) m.caixa('liso', '#1f1b20', [0.3125, 0.3, 0.14], [-2.344 + i * 0.3125, 3.35 + j * 0.3, 0]);
      return true;
    }
    case 'arquibancada': {
      const ROUPAS = ['#d8433a', '#3f74b8', '#e8b13a', '#4f9a5c', '#8a5aa8', '#e07b3a', '#efe6d2'], CHAPEUS = ['#6b4a2e', '#2b2730', '#d8b56a', ''];
      for (let f = 0; f < 4; f++) {
        const y = 0.55 + f * 0.75, z = 1.4 - f * 0.95;
        m.caixa('madeira', f % 2 ? '#a8743f' : '#b98250', [12, 0.75, 0.95], [0, y - 0.375, z]);
        for (let i = 0; i < 11; i++) {
          const k = f * 11 + i, x = -5.35 + i * 1.07 + (f % 2 ? 0.25 : -0.1), h = ((k * 7) % 5) * 0.035;
          m.cil('liso', ROUPAS[(k * 5 + f) % 7], 0.2, 0.28, 0.62, [x, y + 0.31 + h, z], 10);
          m.bolha('liso', '#fbf6ec', 0.27, [x, y + 0.82 + h, z], [1, 1, 0.9], 2);
          for (const s of [-0.09, 0.09]) m.bolha('liso', '#1e1a1f', 0.035, [x + s, y + 0.86 + h, z + 0.235], [1, 1.2, 0.5]);
          m.bolha('liso', '#1e1a1f', 0.06, [x, y + 0.72 + h, z + 0.22], [1.2, k % 3 ? 0.9 : 0.4, 0.4]);
          const c = CHAPEUS[(k * 3 + f) % 4]; if (c) { m.cil('liso', c, 0.3, 0.3, 0.05, [x, y + 1.0 + h, z], 12); m.cil('liso', c, 0.18, 0.2, 0.18, [x, y + 1.1 + h, z], 12); }
          if (k % 3 === 0) for (const s of [-1, 1]) m.cil('liso', '#2a2429', 0.035, 0.035, 0.55, [x + s * 0.32, y + 0.85 + h, z], 6, [0, 0, -s * 0.45]); // braços para cima
        }
      }
      return true;
    }
    case 'camionete': {
      const V = '#4f8a5a', VE = '#3a6a45', CR = '#e8e2d2';
      m.caixa('liso', V, [1.8, 0.55, 1.5], [0, 0.85, 1.45]);                                       // capô
      m.caixa('liso', V, [1.8, 0.55, 1.3], [0, 0.85, 0.1]);                             // capô e portas
      // cabine ABERTA dos lados: quem está na mesma marca aparece da janela para cima (cabeça e ombros), dirigindo
      for (const x of [-0.82, 0.82]) for (const z of [-0.5, 0.68]) m.caixa('liso', CR, [0.09, 0.86, 0.09], [x, 1.52, z]);
      m.caixa('liso', CR, [1.76, 0.1, 1.4], [0, 1.96, 0.09]); m.caixa('liso', CR, [1.6, 0.35, 0.05], [0, 1.27, -0.5]);
      m.caixa('liso', '#26232b', [1.5, 0.52, 4.2], [0, 0.32, 0]);                                  // chassi tapa as pernas
      m.toro('liso', '#26232b', 0.17, 0.025, [0, 1.25, 0.52], [0.5, 0, 0], PI * 2, 16);
      m.caixa('madeira', '#a8743f', [1.7, 0.08, 1.75], [0, 0.72, -1.42]);                          // caçamba
      for (const x of [-0.87, 0.87]) m.caixa('liso', V, [0.08, 0.45, 1.75], [x, 0.92, -1.42]); m.caixa('liso', V, [1.8, 0.45, 0.08], [0, 0.92, -2.28]);
      m.caixa('metal', '#d8dce4', [1.85, 0.14, 0.12], [0, 0.55, 2.24]); m.caixa('metal', '#d8dce4', [1.85, 0.14, 0.1], [0, 0.55, -2.33]);
      m.caixa('metal', '#c9cfd8', [0.95, 0.32, 0.05], [0, 0.88, 2.22]);
      for (const x of [-0.68, 0.68]) m.cil('liso', '#fff3c8', 0.13, 0.13, 0.08, [x, 0.92, 2.22], 14, [PI / 2, 0, 0]);
      for (const [x, z] of [[-0.86, 1.4], [0.86, 1.4], [-0.86, -1.45], [0.86, -1.45]]) {
        m.cil('liso', '#26232b', 0.38, 0.38, 0.24, [x, 0.38, z], 18, [0, 0, PI / 2]); m.cil('metal', '#d8dce4', 0.18, 0.18, 0.26, [x, 0.38, z], 14, [0, 0, PI / 2]);
        m.caixa('liso', VE, [0.26, 0.1, 0.95], [x, 0.82, z]);
      }
      m.cil('liso', '#f2c53d', 0.16, 0.16, 0.03, [0.92, 0.9, 0.1], 14, [0, 0, PI / 2]);
      return true;
    }
    case 'torre-vigia':
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.caixa('madeira', '#8e5f34', [0.16, 4.4, 0.16], [x, 2.2, z]);
      for (const y of [1.1, 2.6]) for (const z of [-1, 1]) { m.caixa('madeira', '#a8743f', [2.9, 0.1, 0.08], [0, y + 0.3, z], [0, 0, 0.62]); m.caixa('madeira', '#a8743f', [2.9, 0.1, 0.08], [0, y + 0.3, z], [0, 0, -0.62]); }
      m.caixa('madeira', '#b98250', [2.6, 0.14, 2.6], [0, 4.4, 0]); m.caixa('madeira', '#c08a50', [2.1, 0.7, 2.1], [0, 4.8, 0]);
      m.caixa('liso', '#8fc4e0', [1.96, 0.6, 1.96], [0, 5.4, 0]);
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1.0], [0, -1.0]]) m.caixa('madeira', '#7a4a2a', [0.1, 0.7, 0.1], [x, 5.4, z]);
      m.cil('madeira', '#b8553a', 0.05, 1.95, 0.8, [0, 6.1, 0], 4, [0, PI / 4, 0]);
      for (let i = 0; i < 9; i++) m.caixa('madeira', '#b98250', [0.5, 0.05, 0.05], [0, 0.4 + i * 0.45, 1.12]); for (const x of [-0.25, 0.25]) m.caixa('madeira', '#8e5f34', [0.05, 4.3, 0.05], [x, 2.15, 1.12]);
      return true;
    case 'nuvem':
      for (const [x, y, z, r] of [[0, 0.55, 0, 0.55], [-0.62, 0.42, 0.05, 0.42], [0.64, 0.44, 0, 0.44], [-1.0, 0.32, 0, 0.28], [1.02, 0.32, 0.02, 0.28], [0.25, 0.78, -0.1, 0.36], [-0.3, 0.72, -0.05, 0.36]] as const) m.bolha('liso', y > 0.6 ? '#7d8498' : '#666d82', r, [x, y, z], [1.05, 0.85, 0.9], 2);
      for (const k of [-1, 1]) { m.bolha('liso', '#fbf6ea', 0.1, [k * 0.2, 0.52, 0.5], [1, 1.1, 0.5], 2); m.bolha('liso', '#1e1a1f', 0.045, [k * 0.17, 0.5, 0.55], [1, 1, 0.5], 1); m.caixa('liso', '#1e1a1f', [0.26, 0.055, 0.05], [k * 0.21, 0.66, 0.53], [0, 0, k * 0.42]); }
      m.caixa('liso', '#1e1a1f', [0.26, 0.045, 0.05], [0, 0.29, 0.5]);
      return true;
    case 'aspersor':
      m.cil('metal', '#3f8a4a', 0.12, 0.16, 0.06, [0, 0.03, 0], 12); m.cil('metal', '#d0a043', 0.03, 0.03, 0.2, [0, 0.14, 0], 8); m.caixa('metal', '#d0a043', [0.26, 0.04, 0.04], [0, 0.25, 0]);
      // fios de água em arco (contínuos, mais finos na ponta) e gotas soltas no fim de cada fio
      for (let i = 0; i < 7; i++) {
        const vx = (i - 3) * 0.55, vy = 4.6 - Math.abs(i - 3) * 0.35; const q = (t: number): [number, number] => [vx * t, 0.27 + vy * t - 4.9 * t * t];
        for (let j = 0; j < 9; j++) { const [x0, y0] = q(j * 0.09), [x1, y1] = q((j + 1) * 0.09); if (y1 < 0.05) break; const l = Math.hypot(x1 - x0, y1 - y0); m.cil('liso', i % 2 ? '#8fd0ff' : '#c4e8ff', 0.013, 0.016, l * 1.05, [(x0 + x1) / 2, (y0 + y1) / 2, (i - 3) * 0.03], 5, [0, 0, -Math.atan2(x1 - x0, y1 - y0)]); }
        for (const t of [0.8, 0.86, 0.92]) { const [x, y] = q(t); if (y > 0.05) m.bolha('liso', '#7cc6ff', 0.03, [x + 0.05, y, (i - 3) * 0.03], [1, 1.4, 1], 1); }
      }
      return true;
    case 'varal':
      for (const x of [-1.6, 1.6]) { m.caixa('madeira', '#8e5f34', [0.1, 1.95, 0.1], [x, 0.97, 0]); m.caixa('madeira', '#8e5f34', [0.08, 0.08, 0.6], [x, 1.85, 0]); }
      m.cil('liso', '#f4eee2', 0.012, 0.012, 3.2, [0, 1.82, 0], 6, [0, 0, PI / 2]);
      for (const [x, cor] of [[-1.05, '#e2453c'], [0.0, '#f3f1ea'], [1.05, '#f2c53d']] as const) { m.caixa('tecido', cor, [0.5, 0.62, 0.04], [x, 1.48, 0]); for (const k of [-1, 1]) m.caixa('tecido', cor, [0.24, 0.2, 0.04], [x + k * 0.32, 1.66, 0], [0, 0, k * -0.5]); for (const k of [-0.16, 0.16]) m.caixa('madeira', '#c99560', [0.03, 0.1, 0.06], [x + k, 1.82, 0]); }
      return true;
    case 'zarabatana-cima': {
      const A = 40 * PI / 180, em = (d: number): [number, number, number] => [0, d * Math.sin(A), d * Math.cos(A)];
      m.cil('liso', '#2e2a33', 0.034, 0.034, 1.1, em(0.55), 12, [PI / 2 - A, 0, 0]); for (const d of [0.02, 1.08]) m.cil('liso', '#d8453a', 0.042, 0.042, 0.06, em(d), 12, [PI / 2 - A, 0, 0]);
      return true;
    }
    case 'sobrado': {   // frente em z = 0; vão da janela de cima: x ±0,6, y 2,95 a 4,35
      const tj = ['#e0967a', '#d99a86', '#e6a988', '#cf8f86'][Math.floor(v() * 4)], porta = ['#2f6b58', '#3f5f9a', '#a8392f', '#7a4a86'][Math.floor(v() * 4)], branco = '#f2eadb';
      m.caixa('tijolo', tj, [4.5, 3.35, 0.3], [0, 1.275, -0.15]); m.caixa('tijolo', tj, [4.5, 1.3, 0.3], [0, 5.0, -0.15]);
      for (const x of [-1, 1]) { m.caixa('tijolo', tj, [1.65, 1.4, 0.3], [x * 1.425, 3.65, -0.15]); m.caixa('tijolo', tj, [0.2, 6, 3.7], [x * 2.15, 2.6, -2.1]); }
      m.caixa('tijolo', tj, [4.5, 6, 0.2], [0, 2.6, -3.9]); m.telhado('telhado', '#5e6b80', 4.6, 4.6, 1.5, [0, 5.6, -2.0], 0);
      m.caixa('tijolo', tj, [0.7, 1.7, 0.7], [1.6, 6.7, -2.0]); for (const x of [1.43, 1.77]) m.cil('liso', '#d98a5a', 0.1, 0.12, 0.35, [x, 7.7, -2.0], 8);
      // quarto aceso
      m.caixa('chama', '#c98f52', [2.7, 2.8, 0.06], [0, 3.5, -2.0]); for (const x of [-1, 1]) m.caixa('chama', '#a9713f', [0.06, 2.8, 1.7], [x * 1.32, 3.5, -1.15]);
      m.caixa('chama', '#8f5d34', [2.7, 0.06, 1.7], [0, 4.85, -1.15]); m.caixa('chama', '#7a4a2a', [2.7, 0.06, 1.7], [0, 2.12, -1.15]);
      m.caixa('chama', '#f2dba6', [0.5, 0.4, 0.04], [0.75, 4.0, -1.95]); m.caixa('chama', '#5b86a8', [0.4, 0.3, 0.04], [0.75, 4.0, -1.92]);
      // moldura da janela, porta, janela de baixo fechada, cornija
      for (const x of [-0.66, 0.66]) m.caixa('liso', branco, [0.13, 1.5, 0.08], [x, 3.65, 0.03]); m.caixa('liso', branco, [1.45, 0.14, 0.1], [0, 4.4, 0.04]); m.caixa('liso', branco, [1.6, 0.12, 0.24], [0, 2.89, 0.1]);
      m.caixa('madeira', porta, [0.95, 2.1, 0.08], [-1.35, 1.05, 0.03]); for (const x of [-1.87, -0.83]) m.caixa('liso', branco, [0.1, 2.2, 0.1], [x, 1.1, 0.04]); m.caixa('liso', branco, [1.14, 0.12, 0.12], [-1.35, 2.22, 0.05]);
      m.bolha('metal', '#e8b83a', 0.045, [-1.02, 1.05, 0.1], [1, 1, 1], 1); m.caixa('pedra', '#c9bca8', [1.2, 0.14, 0.4], [-1.35, 0.05, 0.2]);
      m.caixa('liso', '#33455f', [1.2, 1.2, 0.06], [0.85, 1.6, 0.0]); for (const x of [0.22, 1.48]) m.caixa('liso', branco, [0.1, 1.35, 0.1], [x, 1.6, 0.04]); for (const y of [0.95, 1.6, 2.25]) m.caixa('liso', branco, [1.36, 0.09, 0.1], [0.85, y, 0.04]);
      for (const x of [-0.3, 0.3]) m.caixa('tecido', '#d9c9a0', [0.5, 1.1, 0.03], [0.85 + x, 1.6, 0.02]);
      m.caixa('pedra', '#c9bca8', [4.6, 0.22, 0.42], [0, 5.55, -0.1]);
      return true;
    }
    case 'vidraca':
      m.caixa('liso', '#4d6d92', [1.12, 1.34, 0.03], [0, 0.7, 0]); for (const y of [0.04, 0.7, 1.36]) m.caixa('liso', '#f4eee2', [1.2, 0.07, 0.07], [0, y, 0]); for (const x of [-0.565, 0, 0.565]) m.caixa('liso', '#f4eee2', [0.07, 1.4, 0.07], [x, 0.7, 0]);
      for (const [x, y] of [[-0.3, 1.05], [0.28, 0.4]] as const) m.caixa('liso', '#b9d3e6', [0.05, 0.42, 0.012], [x, y, 0.02], [0, 0, -0.7]);
      return true;
    case 'zarabatana':
      m.cil('liso', '#2e2a33', 0.034, 0.034, 1.1, [0, 0.035, 0.55], 12, [PI / 2, 0, 0]); for (const z of [0.02, 1.08]) m.cil('liso', '#d8453a', 0.042, 0.042, 0.06, [0, 0.035, z], 12, [PI / 2, 0, 0]);
      return true;
    case 'tubo':
      m.cil('liso', '#2e2a33', 0.034, 0.034, 1.1, [0, 0.55, 0], 12); for (const y of [0.03, 1.07]) m.cil('liso', '#d8453a', 0.042, 0.042, 0.06, [0, y, 0], 12);
      return true;
    case 'maca':
      m.bolha('liso', '#d8322a', 0.065, [0, 0.062, 0], [1, 0.95, 1], 1); m.bolha('liso', '#7a4a24', 0.03, [0.03, 0.07, 0.045], [1, 1, 0.6], 0);
      m.cil('madeira', '#6b4a2a', 0.006, 0.006, 0.04, [0, 0.135, 0], 6); m.bolha('folha', '#5a9e38', 0.022, [0.022, 0.15, 0], [1.3, 0.5, 0.8], 0);
      return true;
    case 'ovo':
      for (const x of [-0.085, 0.085]) m.bolha('liso', '#f2b06c', 0.08, [x, 0.105, 0], [1, 1.28, 1], 2);
      return true;
    case 'ovo-quebrado':
      for (const x of [-0.09, 0.09]) {
        m.cil('liso', '#f2b06c', 0.082, 0.045, 0.08, [x, 0.05, 0], 9); m.bolha('liso', '#ffc21e', 0.066, [x, 0.115, 0.02], [1, 0.85, 1], 2);
        m.bolha('liso', '#f2b06c', 0.05, [x * 1.55, 0.2, -0.02], [1.2, 0.7, 1], 0);
        m.cil('liso', '#ffd257', 0.016, 0.024, 0.12, [x * 0.8, 0.0, 0.08], 8);
      }
      return true;
    case 'ervilha':
      m.bolha('liso', '#8fd03a', 0.065, [0, 0.065, 0], [1, 1, 1], 2);
      return true;
    case 'despertador':
      for (const x of [-0.09, 0.09]) m.cil('metal', '#d0a043', 0.012, 0.016, 0.08, [x, 0.03, 0], 6, [0, 0, x > 0 ? 0.4 : -0.4]);
      m.cil('liso', '#d8453a', 0.16, 0.16, 0.12, [0, 0.2, 0], 24, [PI / 2, 0, 0]); m.cil('liso', '#fbf6ea', 0.13, 0.13, 0.13, [0, 0.2, 0], 24, [PI / 2, 0, 0]);
      m.caixa('liso', '#26232b', [0.014, 0.1, 0.01], [0, 0.24, 0.07]); m.caixa('liso', '#26232b', [0.07, 0.014, 0.01], [0.03, 0.2, 0.07]);
      for (const a of [0, 1, 2, 3]) m.caixa('liso', '#26232b', [0.02, 0.02, 0.01], [Math.cos(a * PI / 2) * 0.11, 0.2 + Math.sin(a * PI / 2) * 0.11, 0.068]);
      for (const x of [-0.09, 0.09]) m.bolha('metal', '#e8b83a', 0.065, [x, 0.365, 0], [1, 0.7, 1], 1);
      m.toro('metal', '#d0a043', 0.05, 0.01, [0, 0.4, 0], [0, 0, 0], PI, 10);
      return true;
    case 'tambor':
      m.cil('madeira', '#b07a44', 0.19, 0.19, 0.24, [0, 0.13, 0], 18); for (const y of [0.03, 0.23]) m.cil('liso', '#c8372f', 0.2, 0.2, 0.045, [0, y, 0], 18);
      m.cil('liso', '#f6efdc', 0.18, 0.18, 0.02, [0, 0.26, 0], 18);
      for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; m.cil('liso', '#f4eee2', 0.008, 0.008, 0.2, [Math.cos(a) * 0.195, 0.13, Math.sin(a) * 0.195], 4, [0, 0, i % 2 ? 0.3 : -0.3]); }
      m.toro('tecido', '#6e4a2e', 0.1, 0.012, [0, 0.25, 0], [0, 0, 0], PI, 10);
      return true;
    case 'sapatos-vermelhos':
      for (const x of [-0.09, 0.09]) { m.bolha('liso', '#d62f2a', 0.085, [x, 0.07, 0.05], [0.9, 0.75, 1.6], 1); m.cil('liso', '#d62f2a', 0.06, 0.07, 0.1, [x, 0.13, -0.05], 10); m.caixa('liso', '#4a2a22', [0.13, 0.03, 0.27], [x, 0.012, 0.04]); m.caixa('liso', '#f2c53d', [0.06, 0.03, 0.02], [x, 0.11, 0.14]); m.cil('tecido', '#f4eee2', 0.006, 0.006, 0.24, [x * 0.5, 0.29, -0.04], 4, [0, 0, x > 0 ? 0.4 : -0.4]); }
      return true;
    case 'palco':
      m.caixa('madeira', '#7a4a2a', [6.7, 0.5, 3.7], [0, 0.25, 0]);
      for (let i = 0; i < 12; i++) m.caixa('madeira', i % 2 ? '#c08a50' : '#b07a44', [6.8 / 12 - 0.02, 0.1, 3.8], [-3.4 + (i + 0.5) * 6.8 / 12, 0.5, 0]);
      for (let i = 0; i < 14; i++) m.caixa('tecido', ['#c8372f', '#f2c53d', '#3f6fc0'][i % 3], [0.34, 0.26, 0.02], [-3.2 + i * 0.49, 0.26, 1.9]);
      return true;
    case 'tocha':
      m.cil('madeira', '#8a5a33', 0.02, 0.025, 0.64, [0, 0.32, 0], 7);                 // cabo reto (pega embaixo)
      m.cil('tecido', '#5a3f2a', 0.05, 0.042, 0.15, [0, 0.67, 0], 8);                  // trapo enrolado no alto
      m.toro('metal', FERRO, 0.045, 0.008, [0, 0.6, 0], [PI / 2, 0, 0], PI * 2, 10);
      return true;
    case 'lampiao':
      m.cil('metal', '#3d4250', 0.08, 0.09, 0.05, [0, 0.025, 0], 10);
      m.cil('vidro-luz', '#ffd9a0', 0.06, 0.07, 0.17, [0, 0.14, 0], 10);
      for (const a of [0, PI / 2, PI, PI * 1.5]) m.cil('metal', '#3d4250', 0.006, 0.006, 0.18, [Math.cos(a) * 0.075, 0.14, Math.sin(a) * 0.075], 4);
      m.cil('metal', '#3d4250', 0.02, 0.09, 0.08, [0, 0.26, 0], 10);
      m.toro('metal', '#3d4250', 0.06, 0.008, [0, 0.3, 0], [0, 0, 0], PI, 10);
      return true;
    case "gaiola": case "gaiola-caido": case "gaiola-oxigenio": {
      const L = "#e0b040";                                                                 // latão
      m.cil("madeira", "#7a4a2a", 0.12, 0.12, 0.03, [0, 0.015, 0], 14);                  // base
      for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; m.cil("metal", L, 0.007, 0.007, 0.26, [Math.cos(a) * 0.11, 0.16, Math.sin(a) * 0.11], 4); }
      m.toro("metal", L, 0.11, 0.008, [0, 0.29, 0], [PI / 2, 0, 0], PI * 2, 14);         // aro de cima
      m.cil("metal", L, 0.02, 0.11, 0.05, [0, 0.315, 0], 12);                             // tampa
      m.toro("metal", L, 0.035, 0.007, [0, 0.36, 0], [0, 0, 0], PI, 10);                  // alça
      const caido = tipo === "gaiola-caido";
      if (!caido) m.cil("madeira", "#8a5a33", 0.006, 0.006, 0.2, [0, 0.12, 0], 5, [0, 0, PI / 2]); // poleiro
      const by = caido ? 0.06 : 0.17, rz = caido ? PI / 2 : 0;
      m.bolha("liso", "#ffd21f", 0.05, [0, by, 0], [1, 0.85, 1.25], 1, [0, 0, rz]);          // corpo
      m.bolha("liso", "#ffd21f", 0.034, caido ? [0.055, 0.05, 0.03] : [0, by + 0.055, 0.035]); // cabeça
      m.cil("liso", "#f08a24", 0, 0.012, 0.025, caido ? [0.065, 0.05, 0.065] : [0, by + 0.055, 0.075], 6, [PI / 2, 0, 0]); // bico
      m.bolha("liso", "#e8b400", 0.022, caido ? [-0.02, 0.05, -0.07] : [0, by - 0.01, -0.065], [0.8, 0.5, 1.6]); // rabo
      if (tipo === "gaiola-oxigenio") {
        m.cil("metal", "#3f9a5c", 0.035, 0.035, 0.24, [0.16, 0.14, 0], 10);
        m.cil("metal", "#3d4250", 0.012, 0.012, 0.05, [0.16, 0.28, 0], 6);
      }
      return true;
    }
    // ── ferramentas ──
    case 'balde':
      m.cil('madeira', '#b07a44', 0.16, 0.13, 0.3, [0, 0.15, 0], 12);
      m.toro('metal', FERRO, 0.155, 0.01, [0, 0.27, 0], [PI / 2, 0, 0], PI * 2, 14); m.toro('metal', FERRO, 0.137, 0.01, [0, 0.05, 0], [PI / 2, 0, 0], PI * 2, 14);
      m.toro('metal', FERRO, 0.15, 0.008, [0, 0.29, 0], [0, 0, 0], PI, 12);
      return true;
    case 'pa':
      m.cil('madeira', '#9a6a3c', 0.018, 0.018, 1.0, [0, 0.8, 0], 6);
      m.caixa('madeira', '#9a6a3c', [0.14, 0.04, 0.04], [0, 1.28, 0]);
      m.caixa('metal', '#7d8494', [0.24, 0.3, 0.02], [0, 0.16, 0]);
      m.cil('metal', '#7d8494', 0.025, 0.035, 0.08, [0, 0.33, 0], 6);
      return true;
    case 'forcado':
      m.cil('madeira', '#9a6a3c', 0.018, 0.018, 1.25, [0, 0.62, 0], 6);
      m.caixa('metal', FERRO, [0.24, 0.03, 0.03], [0, 1.25, 0]);
      for (const x of [-0.11, 0, 0.11]) m.cil('metal', FERRO, 0.004, 0.009, 0.3, [x, 1.4, 0], 5);
      return true;
    case 'machado':
      m.cil('madeira', '#9a6a3c', 0.02, 0.024, 0.85, [0, 0.425, 0], 6);
      m.caixa('metal', '#7d8494', [0.2, 0.12, 0.035], [0.08, 0.76, 0]);
      m.caixa('metal', '#c9cfd8', [0.03, 0.15, 0.036], [0.17, 0.76, 0]);
      return true;
    case 'martelo':
      m.cil('madeira', '#9a6a3c', 0.012, 0.014, 0.3, [0, 0.15, 0], 6);
      m.caixa('metal', '#5c6170', [0.13, 0.04, 0.04], [0, 0.3, 0]);
      return true;
    case 'dinamite':
      for (const [x, z] of [[-0.045, 0.026], [0.045, 0.026], [0, -0.052]]) m.cil('liso', '#d8342c', 0.045, 0.045, 0.28, [x, 0.14, z], 10);
      m.cil('liso', '#1c1a1e', 0.1, 0.1, 0.05, [0, 0.14, 0], 14);
      m.cil('liso', '#f4eee2', 0.008, 0.008, 0.05, [0, 0.305, 0], 6);
      return true;
    case 'picareta':
      m.cil('madeira', '#9a6a3c', 0.02, 0.024, 0.85, [0, 0.425, 0], 6);
      m.caixa('metal', '#6c7282', [0.34, 0.04, 0.04], [0.15, 0.82, 0], [0, 0, -0.15]); m.caixa('metal', '#6c7282', [0.3, 0.04, 0.04], [-0.14, 0.82, 0], [0, 0, 0.15]);
      return true;
    case 'mangueira':
      for (let i = 0; i < 3; i++) m.toro('liso', '#3f8a4a', 0.2 - i * 0.02, 0.022, [0, 0.025 + i * 0.044, 0], [PI / 2, 0, 0], PI * 2, 18);
      m.cil('metal', '#d0a043', 0.012, 0.022, 0.14, [0.3, 0.07, 0], 6, [0, 0, PI / 2]);
      return true;
    case 'sino':
      m.cil('madeira', '#7a4a2a', 0.016, 0.02, 0.1, [0, 0.19, 0], 6);
      m.cil('metal', '#d8b04a', 0.025, 0.07, 0.13, [0, 0.075, 0], 12);
      m.cil('metal', '#d8b04a', 0.075, 0.075, 0.02, [0, 0.01, 0], 12);
      return true;
    // ── pequenos ──
    case 'xicara':
      m.cil('liso', '#f4f1ea', 0.075, 0.075, 0.01, [0, 0.005, 0], 14);
      m.cil('liso', '#f4f1ea', 0.04, 0.03, 0.06, [0, 0.04, 0], 12); m.cil('liso', '#5a3420', 0.036, 0.036, 0.005, [0, 0.068, 0], 12);
      m.toro('liso', '#f4f1ea', 0.016, 0.005, [0.045, 0.04, 0], [0, 0, 0], PI * 2, 8);
      return true;
    case 'caneca':
      m.cil('liso', '#c4774a', 0.05, 0.048, 0.13, [0, 0.065, 0], 12);
      m.toro('liso', '#c4774a', 0.03, 0.01, [0.055, 0.065, 0], [0, 0, 0], PI * 2, 10);
      return true;
    case 'garrafa':
      m.cil('liso', '#3f9a5c', 0.04, 0.04, 0.2, [0, 0.1, 0], 10); m.cil('liso', '#3f9a5c', 0.015, 0.04, 0.06, [0, 0.23, 0], 10);
      m.cil('liso', '#3f9a5c', 0.015, 0.015, 0.04, [0, 0.28, 0], 8); m.cil('madeira', '#b88a58', 0.012, 0.012, 0.03, [0, 0.3, 0], 6);
      m.caixa('liso', '#f2e6c8', [0.082, 0.07, 0.082], [0, 0.1, 0]);
      return true;
    case 'livro':
      m.caixa('liso', '#c4473a', [0.17, 0.24, 0.04], [0, 0.12, 0]); m.caixa('liso', '#f6efdc', [0.16, 0.228, 0.03], [0.008, 0.12, 0]);
      m.caixa('liso', '#e9c45a', [0.172, 0.02, 0.042], [0, 0.19, 0]);
      return true;
    case 'carta':
      m.caixa('liso', '#f6efdc', [0.15, 0.21, 0.006], [0, 0.105, 0]); m.cil('liso', '#b8322a', 0.02, 0.02, 0.006, [0, 0.12, 0.004], 10, [PI / 2, 0, 0]);
      return true;
    case 'multa':
      m.caixa('liso', '#f4d24a', [0.15, 0.24, 0.006], [0, 0.12, 0]); m.caixa('liso', '#c7362c', [0.1, 0.035, 0.007], [0, 0.2, 0.001]);
      for (let i = 0; i < 4; i++) m.caixa('liso', '#6b5a3a', [0.1, 0.008, 0.007], [0, 0.15 - i * 0.025, 0.001]);
      m.cil('liso', '#c7362c', 0.025, 0.025, 0.007, [0.035, 0.04, 0.001], 12, [PI / 2, 0, 0]);
      return true;
    case 'medalhao':
      m.caixa('tecido', '#3f6fd0', [0.12, 0.2, 0.012], [0, 0.34, 0]);
      m.cil('metal', '#e8b83a', 0.15, 0.15, 0.03, [0, 0.15, 0], 22, [PI / 2, 0, 0]);
      m.cil('metal', '#f4cf5a', 0.105, 0.105, 0.036, [0, 0.15, 0], 22, [PI / 2, 0, 0]);
      return true;
    case 'medalha':
      m.caixa('tecido', '#3f6fd0', [0.03, 0.06, 0.005], [0, 0.08, 0]);
      m.cil('metal', '#e8b83a', 0.03, 0.03, 0.008, [0, 0.03, 0], 14, [PI / 2, 0, 0]);
      return true;
    case 'cesta-paes':
      m.cil('madeira', '#b88a52', 0.17, 0.13, 0.18, [0, 0.09, 0], 12);
      m.toro('madeira', '#8e5f34', 0.17, 0.012, [0, 0.18, 0], [PI / 2, 0, 0], PI * 2, 14);
      for (const [x, z] of [[-0.07, 0], [0.07, 0], [0, 0.07], [0, -0.07]] as const) m.bolha('liso', '#d9a05b', 0.075, [x, 0.2, z], [1.3, 0.8, 0.8], 1, [0, z ? PI / 2 : 0, 0]);
      m.toro('madeira', '#8e5f34', 0.16, 0.01, [0, 0.2, 0], [0, 0, 0], PI, 12);
      return true;
    case 'balanca':
      m.toro('metal', '#d0a043', 0.04, 0.008, [0, 0.46, 0], [0, 0, 0], PI * 2, 10);
      m.cil('metal', '#d0a043', 0.008, 0.008, 0.2, [0, 0.34, 0], 6);
      m.caixa('metal', '#d0a043', [0.36, 0.016, 0.016], [0, 0.24, 0]);
      for (const x of [-0.17, 0.17]) {
        m.cil('metal', '#a8864a', 0.004, 0.004, 0.14, [x, 0.17, 0], 4);
        m.cil('metal', '#d0a043', 0.09, 0.05, 0.025, [x, 0.095, 0], 12);
      }
      m.bolha('liso', '#d9a05b', 0.05, [-0.17, 0.13, 0], [1.3, 0.8, 0.9], 1);
      return true;
    case 'tronco':
      for (const x of [-0.75, 0.75]) m.caixa('madeira', '#7a4e2a', [0.12, 1.3, 0.14], [x, 0.65, 0]);
      m.caixa('madeira', '#9a6a3c', [1.6, 0.16, 0.1], [0, 0.35, 0]);
      m.caixa('madeira', '#9a6a3c', [1.6, 0.16, 0.1], [0, 1.0, 0]);
      m.caixa('madeira', '#9a6a3c', [1.6, 0.14, 0.1], [0, 0.52, 0.0]);
      for (const x of [-0.35, 0.35]) m.cil('madeira', '#3b2a1a', 0.07, 0.07, 0.12, [x, 0.435, 0.0], 10, [PI / 2, 0, 0]);
      m.cil('madeira', '#3b2a1a', 0.1, 0.1, 0.12, [0, 0.435, 0.0], 12, [PI / 2, 0, 0]);
      return true;
    case 'saco':
      m.bolha('tecido', '#c9a66e', 0.24, [0, 0.26, 0], [0.95, 1.1, 0.75], 1);
      m.cil('tecido', '#c9a66e', 0.06, 0.12, 0.14, [0, 0.52, 0], 7); m.toro('tecido', '#8a6a40', 0.06, 0.012, [0, 0.5, 0], [PI / 2, 0, 0]);
      return true;
    // ── móveis e cenário ──
    case 'mapa':
    case 'mapa-reta':
    case 'mapa-rota': {
      for (const x of [-0.85, 0.85]) m.caixa('madeira', '#6e4a2e', [0.07, 2.3, 0.07], [x, 1.15, -0.06]);
      m.caixa('madeira', '#6e4a2e', [2.1, 1.5, 0.05], [0, 2.9, -0.03]); m.caixa('liso', '#f6efdc', [1.96, 1.36, 0.03], [0, 2.9, 0]);
      const traco = (a: [number, number], b: [number, number], cor: string, z: number) => {
        const dx = b[0] - a[0], dy = b[1] - a[1];
        m.caixa('liso', cor, [Math.hypot(dx, dy) + 0.05, 0.065, 0.012], [(a[0] + b[0]) / 2, 2.9 + (a[1] + b[1]) / 2, z], [0, 0, Math.atan2(dy, dx)]);
      };
      const rota: [number, number][] = [[-0.75, 0], [-0.52, 0.5], [-0.2, -0.5], [0.15, 0.5], [0.48, -0.5], [0.75, 0]];
      if (tipo === 'mapa-rota') for (let i = 1; i < rota.length; i++) traco(rota[i - 1], rota[i], '#2b2b33', 0.025);
      if (tipo !== 'mapa') traco([-0.75, 0], [0.75, 0], '#d8352a', 0.035);
      for (const x of [-0.75, 0.75]) m.caixa('liso', '#2f5f9a', [0.17, 0.17, 0.03], [x, 2.9, 0.04]);
      return true;
    }
    case 'caixa-tijolos':
    case 'pilha-caixas': {
      // caixa aberta: fundo, quatro paredes e 10 tijolos (2 fileiras de 5) passando 6 cm da borda
      const caixaAberta = (x: number, y: number, dz: number, tijolos: boolean) => {
        m.caixa('madeira', '#c08a50', [0.6, 0.04, 0.6], [x, y + 0.02, dz]);
        for (const k of [-1, 1]) { m.caixa('madeira', '#c08a50', [0.6, 0.5, 0.04], [x, y + 0.25, dz + k * 0.28]); m.caixa('madeira', '#c08a50', [0.04, 0.5, 0.52], [x + k * 0.28, y + 0.25, dz]); }
        for (const h of [0.05, 0.45]) m.caixa('madeira', '#8e5f34', [0.62, 0.06, 0.02], [x, y + h, dz + 0.3]);
        if (tijolos) for (const fz of [-0.13, 0.13]) for (let i = 0; i < 5; i++) m.caixa('liso', i % 2 ? '#c4452f' : '#a93622', [0.085, 0.24, 0.23], [x - 0.208 + i * 0.104, y + 0.44, dz + fz]);
        m.caixa('liso', '#f6efdc', [0.2, 0.15, 0.02], [x, y + 0.26, dz + 0.31]);
      };
      if (tipo === 'caixa-tijolos') { caixaAberta(0, 0, 0, true); return true; }
      for (let l = 0; l < 4; l++) for (let c = 0; c < 3; c++) caixaAberta((c - 1) * 0.66 + ((l * 7 + c * 3) % 5 - 2) * 0.012, l * 0.5, ((l + c) % 3 - 1) * 0.03, l === 3);
      return true;
    }
    case 'caixa':
      m.caixa('madeira', '#c08a50', [0.6, 0.5, 0.6], [0, 0.25, 0]);
      for (const y of [0.06, 0.44]) for (const [w, d] of [[0.62, 0.05], [0.05, 0.62]] as const) m.caixa('madeira', '#8e5f34', [w, 0.07, d], [0, y, 0]);
      m.caixa('madeira', '#8e5f34', [0.62, 0.07, 0.62], [0, 0.25, 0], [0, 0, 0.6]);
      return true;
    case 'barril':
      m.cil('madeira', '#a8703e', 0.26, 0.28, 0.42, [0, 0.21, 0], 12); m.cil('madeira', '#a8703e', 0.28, 0.26, 0.42, [0, 0.63, 0], 12);
      for (const y of [0.12, 0.42, 0.73]) m.toro('metal', FERRO, y === 0.42 ? 0.3 : 0.275, 0.014, [0, y, 0], [PI / 2, 0, 0], PI * 2, 16);
      m.cil('madeira', '#8e5f34', 0.25, 0.25, 0.02, [0, 0.84, 0], 12);
      return true;
    case 'cadeira':
      m.caixa('madeira', '#a8743f', [0.46, 0.05, 0.44], [0, 0.45, 0]);
      for (const [x, z] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) m.caixa('madeira', '#8e5f34', [0.05, 0.45, 0.05], [x, 0.225, z]);
      for (const x of [-0.2, 0.2]) m.caixa('madeira', '#8e5f34', [0.05, 0.47, 0.05], [x, 0.69, -0.19]);
      m.caixa('madeira', '#a8743f', [0.44, 0.16, 0.04], [0, 0.82, -0.19]);
      return true;
    case 'mesa':
      m.caixa('madeira', '#b98250', [1.5, 0.06, 0.85], [0, 0.73, 0]);
      for (const [x, z] of [[-0.66, -0.34], [0.66, -0.34], [-0.66, 0.34], [0.66, 0.34]]) m.caixa('madeira', '#8e5f34', [0.07, 0.7, 0.07], [x, 0.35, z]);
      m.caixa('tecido', '#d9524a', [0.5, 0.004, 0.86], [0.2, 0.762, 0]);
      return true;
    case 'banco':
      m.caixa('madeira', '#b07a44', [1.7, 0.05, 0.42], [0, 0.45, 0.04]); m.caixa('madeira', '#b07a44', [1.7, 0.3, 0.04], [0, 0.68, -0.2], [-0.15, 0, 0]);
      for (const x of [-0.72, 0.72]) { m.caixa('metal', FERRO, [0.05, 0.45, 0.46], [x, 0.225, 0.02]); m.caixa('metal', FERRO, [0.05, 0.4, 0.05], [x, 0.65, -0.2]); }
      return true;
    case 'estante':
      m.caixa('madeira', '#8e5f34', [1.3, 2, 0.06], [0, 1, -0.17]);
      for (const x of [-0.62, 0.62]) m.caixa('madeira', '#a8743f', [0.06, 2, 0.4], [x, 1, 0]);
      for (let i = 0; i < 5; i++) {
        const y = 0.05 + i * 0.48; m.caixa('madeira', '#a8743f', [1.2, 0.04, 0.38], [0, y, 0]);
        if (i < 4) { let x = -0.55; while (x < 0.5) { const w = 0.04 + v() * 0.04, h = 0.24 + v() * 0.12; m.caixa('liso', ['#c4473a', '#3f6fa8', '#4f8a5a', '#e0b264', '#7a5a9a'][Math.floor(v() * 5)], [w, h, 0.22], [x + w / 2, y + 0.02 + h / 2, 0.02]); x += w + 0.005; if (v() < 0.12) x += 0.15; } }
      }
      return true;
    case 'cama':
      m.caixa('madeira', '#8e5f34', [1.2, 0.3, 2.1], [0, 0.3, 0]);
      m.caixa('tecido', '#f2ece0', [1.1, 0.16, 2.0], [0, 0.52, 0]); m.caixa('tecido', '#c4473a', [1.14, 0.06, 1.4], [0, 0.62, 0.3]);
      m.bolha('tecido', '#f7f3ea', 0.22, [0, 0.66, -0.75], [2, 0.6, 1], 1);
      m.caixa('madeira', '#8e5f34', [1.2, 0.95, 0.08], [0, 0.475, -1.04]);
      for (const x of [-0.56, 0.56]) m.caixa('madeira', '#8e5f34', [0.08, 0.5, 0.08], [x, 0.25, 1.02]);
      return true;
    case 'lareira':
      m.caixa('pedra', '#cbbca6', [1.8, 1.25, 0.7], [0, 0.625, 0]);
      m.caixa('liso', '#2e2228', [0.9, 0.7, 0.3], [0, 0.45, 0.22]);
      m.caixa('madeira', '#7a4a2a', [2.0, 0.12, 0.8], [0, 1.31, 0.03]);
      m.caixa('pedra', '#cbbca6', [1.0, 1.9, 0.6], [0, 2.3, -0.05]);
      m.cil('madeira', '#6e4a30', 0.06, 0.06, 0.6, [0, 0.18, 0.2], 6, [0, 0, PI / 2]);
      m.cil('chama', '#ffb34a', 0.0, 0.16, 0.34, [-0.1, 0.36, 0.2], 6); m.cil('chama', '#ffd36a', 0.0, 0.12, 0.26, [0.12, 0.32, 0.22], 6);
      m.caixa('metal', '#e8b83a', [0.06, 0.18, 0.06], [-0.6, 1.46, 0.15]); m.caixa('liso', '#3f6fa8', [0.14, 0.2, 0.1], [0.55, 1.47, 0.15]);
      return true;
    case 'tapete':
      m.cil('tecido', '#c45a4a', 1, 1, 0.02, [0, 0.01, 0], 20, [0, 0, 0], [1.1, 1, 0.75]);
      m.cil('tecido', '#e9c45a', 1, 1, 0.022, [0, 0.011, 0], 20, [0, 0, 0], [0.8, 1, 0.5]);
      return true;
    case 'cerca':
      for (const x of [-1.45, 0, 1.45]) m.caixa('madeira', '#b88550', [0.12, 1.1, 0.12], [x, 0.4, 0]);
      for (const y of [0.45, 0.85]) m.caixa('madeira', '#c99560', [3.0, 0.12, 0.05], [0, y, 0.07]);
      return true;
    case 'placa':
      m.caixa('madeira', '#8e5f34', [0.1, 1.9, 0.1], [0, 0.9, 0]);
      m.caixa('madeira', '#d9a560', [0.95, 0.4, 0.05], [0.12, 1.55, 0.06], [0, 0, 0.04]);
      m.caixa('liso', '#5a3a22', [0.6, 0.05, 0.005], [0.12, 1.58, 0.088]); m.caixa('liso', '#5a3a22', [0.45, 0.05, 0.005], [0.06, 1.48, 0.088]);
      return true;
    case 'fardo-feno':
      m.caixa('palha', '#e2bf5a', [1.1, 0.5, 0.5], [0, 0.25, 0]);
      for (const x of [-0.3, 0.3]) m.caixa('liso', '#a07840', [0.03, 0.52, 0.52], [x, 0.25, 0]);
      return true;
    case 'montanha':
      for (const [x, z, r, h, c] of [[0, 0, 6.5, 11, '#9a8266'], [-3.6, 1.6, 4, 6.5, '#a89172'], [3.8, 1.2, 4.2, 7.5, '#8d765c']] as const) {
        m.cil('rocha', c, r * 0.12, r, h, [x, h / 2, z], 9);
        m.cil('rocha', '#cdbfa8', 0, r * 0.12, h * 0.07, [x, h * 1.035, z], 9);
      }
      return true;
    case 'pedra':
      m.bolha('rocha', ['#a9a294', '#b8ad9a', '#9c9a92'][Math.floor(v() * 3)], 0.62, [0, 0.3, 0], [1.05, 0.75, 0.9], 1);
      return true;
    case 'ancora':
      m.caixa('metal', '#3d4250', [0.09, 1.0, 0.09], [0, 0.6, 0]);
      m.caixa('metal', '#3d4250', [0.6, 0.08, 0.08], [0, 0.95, 0]);
      m.toro('metal', '#3d4250', 0.4, 0.05, [0, 0.45, 0], [0, 0, PI], PI, 12);
      m.toro('metal', '#3d4250', 0.1, 0.03, [0, 1.15, 0], [0, 0, 0], PI * 2, 10);
      return true;
    case 'poste':
      m.cil('metal', '#2f3442', 0.16, 0.2, 0.4, [0, 0.2, 0], 8); m.cil('metal', '#2f3442', 0.05, 0.07, 3.0, [0, 1.8, 0], 8);
      m.cil('metal', '#2f3442', 0.12, 0.08, 0.1, [0, 3.3, 0], 8);
      m.cil('vidro-luz', '#ffe2a8', 0.14, 0.1, 0.36, [0, 3.53, 0], 6); m.cil('metal', '#2f3442', 0.02, 0.2, 0.18, [0, 3.8, 0], 6);
      return true;
    case 'poste-madeira':
      m.cil('madeira', '#7a5a3c', 0.1, 0.13, 6.6, [0, 2.7, 0], 8); m.caixa('madeira', '#7a5a3c', [1.2, 0.1, 0.1], [0, 5.6, 0]);
      for (const x of [-0.5, 0.5]) m.cil('liso', '#e6eef2', 0.03, 0.03, 0.1, [x, 5.7, 0], 6);
      return true;
    case 'barraca': {
      for (const [x, z] of [[-1.2, -0.7], [1.2, -0.7], [-1.2, 0.7], [1.2, 0.7]]) m.caixa('madeira', '#8e5f34', [0.08, 2.4, 0.08], [x, 1.2, z]);
      m.caixa('madeira', '#b98250', [2.5, 0.9, 0.7], [0, 0.45, 0.4]);
      const cor = ['#d9524a', '#3f6fd0', '#4f9a5a'][Math.floor(v() * 3)];
      for (let i = 0; i < 6; i++) m.caixa('tecido', i % 2 ? '#f6efe0' : cor, [2.7 / 6, 0.05, 1.8], [-1.35 + (i + 0.5) * 2.7 / 6, 2.45, 0.1], [0.22, 0, 0]);
      for (let i = 0; i < 5; i++) m.bolha('liso', ['#e85a3a', '#f2b33a', '#7cc24a', '#d94a6a'][i % 4], 0.11, [-0.9 + i * 0.45, 0.98, 0.45], [1, 1, 1], 0);
      return true;
    }
    // ── veículos ──
    case 'carroca': {
      m.caixa('madeira', '#b07a44', [1.5, 0.1, 2.8], [0, 0.75, 0]);
      for (const x of [-0.75, 0.75]) m.caixa('madeira', '#c08a50', [0.06, 0.45, 2.8], [x, 1.0, 0]);
      for (const z of [-1.4, 1.4]) m.caixa('madeira', '#c08a50', [1.5, 0.45, 0.06], [0, 1.0, z]);
      for (const [x, z] of [[-0.82, -0.95], [0.82, -0.95], [-0.82, 0.95], [0.82, 0.95]]) {
        m.toro('madeira', '#7a4a2a', 0.4, 0.05, [x, 0.45, z], [0, PI / 2, 0], PI * 2, 18);
        m.cil('madeira', '#7a4a2a', 0.07, 0.07, 0.1, [x, 0.45, z], 8, [0, 0, PI / 2]);
        for (let k = 0; k < 4; k++) m.caixa('madeira', '#7a4a2a', [0.03, 0.8, 0.04], [x, 0.45, z], [k * PI / 4, 0, 0]);
      }
      m.caixa('madeira', '#8e5f34', [0.08, 0.08, 1.6], [0, 0.6, 2.1]);
      if (v() < 0.6) m.caixa('palha', '#e2bf5a', [1.3, 0.5, 2.4], [0, 1.05, 0]);
      return true;
    }
    case 'carrinho-mina':
      m.cil('metal', '#7a5a48', 0.62, 0.48, 0.62, [0, 0.62, 0], 4, [0, PI / 4, 0], [1, 1, 1.35]);   // caçamba afunilada
      m.toro('metal', FERRO, 0.62, 0.03, [0, 0.93, 0], [PI / 2, 0, PI / 4], PI * 2, 4);
      for (const [x, z] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) m.cil('metal', '#3d4250', 0.17, 0.17, 0.08, [x, 0.17, z], 10, [0, 0, PI / 2]);
      for (let i = 0; i < 5; i++) m.bolha('rocha', ['#8a7a6a', '#a08a70', '#6e6458'][i % 3], 0.16 + v() * 0.06, [(v() - 0.5) * 0.5, 0.92 + v() * 0.06, (v() - 0.5) * 0.7], [1, 0.8, 1], 0);
      return true;
    case 'trilho':
      for (const z of [-0.7, 0, 0.7]) m.caixa('madeira', '#7a5236', [1.1, 0.08, 0.18], [0, 0.04, z]);
      for (const x of [-0.36, 0.36]) m.caixa('metal', '#6c7282', [0.06, 0.06, 2.0], [x, 0.11, 0]);
      return true;
    case 'barco':
      m.geo('madeira', '#c4683e', casco(), [0, 0.75, 0], [0, 0, 0], [0.75, 0.75, 2.1]);
      m.caixa('madeira', '#e8d2a0', [0.9, 0.05, 2.5], [0, 0.5, 0]);
      for (const z of [-0.8, 0.6]) m.caixa('madeira', '#a8743f', [1.1, 0.06, 0.3], [0, 0.6, z]);
      m.caixa('madeira', '#f2eadb', [1.42, 0.06, 0.1], [0, 0.7, 0], [0, 0, 0]);
      return true;
    case 'cortina-fechada':
      for (let i = 0; i < 9; i++) m.cil('tecido', i % 2 ? '#d9524a' : '#c24139', 0.09, 0.1, 1.7, [-0.6 + i * 0.15, 0.85, i % 2 ? 0.02 : -0.02], 8, [0, 0, 0], [1, 1, 0.45]);
      m.cil('madeira', '#7a4a2a', 0.025, 0.025, 1.9, [0, 1.72, 0.02], 8, [0, 0, PI / 2]);
      return true;
    case 'cortina-meia':
      for (let i = 0; i < 5; i++) m.cil('tecido', i % 2 ? '#d9524a' : '#c24139', 0.085, 0.1, 1.7, [-0.28 + i * 0.14, 0.85, i % 2 ? 0.02 : -0.02], 8, [0, 0, 0], [1, 1, 0.45]);
      return true;
    case 'janela-acesa':
      m.caixa('liso', '#f4eee2', [1.2, 1.4, 0.08], [0, 0.65, 0]); m.caixa('chama', '#ffc56e', [0.98, 1.16, 0.06], [0, 0.65, 0.03]);
      m.caixa('liso', '#f4eee2', [0.06, 1.2, 0.05], [0, 0.65, 0.05]); m.caixa('liso', '#f4eee2', [1.0, 0.06, 0.05], [0, 0.65, 0.05]);
      for (const s of [-1, 1]) m.caixa('tecido', '#d9524a', [0.2, 1.2, 0.06], [s * 0.4, 0.65, 0.06]);
      return true;
    case 'sino-navio':   // origem no eixo: tudo pende para baixo
      m.cil('metal', '#8a6a2c', 0.05, 0.05, 0.12, [0, -0.05, 0], 8);
      m.cil('metal', '#e2b84a', 0.09, 0.19, 0.16, [0, -0.17, 0], 16);
      m.cil('metal', '#e2b84a', 0.19, 0.24, 0.22, [0, -0.36, 0], 16);
      m.cil('metal', '#e2b84a', 0.24, 0.32, 0.12, [0, -0.53, 0], 16);
      m.toro('metal', '#c4982f', 0.31, 0.03, [0, -0.59, 0], [PI / 2, 0, 0], PI * 2, 20); m.toro('metal', '#c4982f', 0.2, 0.014, [0, -0.27, 0], [PI / 2, 0, 0], PI * 2, 20);
      m.bolha('metal', '#5c5348', 0.06, [0, -0.64, 0]); m.cil('tecido', '#e8d9b0', 0.018, 0.018, 0.5, [0, -0.92, 0], 6); m.bolha('tecido', '#e8d9b0', 0.04, [0, -1.18, 0]);
      return true;
    case 'navio': {
      // bote salva-vidas no convés (marca 'bote'): casco com lado de dentro, piso a 0,52 m
      { const X = -2.8, Z = 3.6;
        m.geo('madeira', '#c4683e', casco(), [X, 0.95, Z], [0, 0, 0], [0.85, 0.95, 2.1]); m.geo('madeira', '#e0b27a', casco(true), [X, 0.95, Z], [0, 0, 0], [0.8, 0.9, 2.04]);
        m.caixa('madeira', '#e8d2a0', [0.95, 0.05, 2.0], [X, 0.5, Z]);
        for (const z of [-1.15, 1.15]) m.caixa('madeira', '#a8743f', [1.0, 0.06, 0.3], [X, 0.78, Z + z]);
        for (const z of [-1, 1]) m.caixa('madeira', '#8a5f38', [1.0, 0.24, 0.16], [X, 0.1, Z + z]); }
      const T = '#b98a56', E = '#8a5f38', B = '#f1e7d2', AZ = '#2f5a86';
      for (let i = 0; i < 18; i++) m.caixa('madeira', i % 2 ? '#c99a63' : '#bd8d57', [0.525, 0.3, 26.4], [-4.46 + i * 0.525, -0.11, 0]);          // tábuas do convés
      for (const s of [-1, 1]) {
        m.caixa('madeira', AZ, [0.35, 3.2, 26.6], [s * 4.75, -1.5, 0]); m.caixa('madeira', B, [0.36, 0.22, 26.6], [s * 4.77, -0.35, 0]);
        m.caixa('madeira', B, [0.14, 0.72, 26.6], [s * 4.7, 0.4, 0]); m.caixa('madeira', E, [0.34, 0.1, 26.7], [s * 4.7, 0.81, 0]);
        for (let z = -12; z <= 12; z += 2) m.caixa('madeira', T, [0.16, 0.78, 0.16], [s * 4.58, 0.4, z]);
        for (const mz of [-6, 7]) for (const dz of [-1.3, 0, 1.3]) {   // enxárcias (cordas do mastro)
          const a: [number, number, number] = [s * 4.6, 0.85, mz + dz], b: [number, number, number] = [0, 9.6, mz]; const d = Math.hypot(a[0], b[1] - a[1], dz);
          m.cil('tecido', '#5a4632', 0.022, 0.022, d, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], 5, [-Math.asin(dz / d), 0, s * Math.asin(4.6 / d)]);
        }
      }
      for (const s of [-1, 1]) { m.caixa('madeira', AZ, [9.8, 3.2, 0.35], [0, -1.5, s * 13.2]); m.caixa('madeira', B, [9.5, 0.72, 0.14], [0, 0.4, s * 13.2]); m.caixa('madeira', E, [9.7, 0.1, 0.34], [0, 0.81, s * 13.2]); }
      for (const z of [-6, 7]) {
        m.cil('madeira', E, 0.13, 0.22, 13, [0, 6.5, z], 10); m.cil('metal', '#4a4038', 0.24, 0.24, 0.1, [0, 1.2, z], 10);
        m.cil('madeira', E, 0.09, 0.09, 7.6, [0, 10.4, z + 0.3], 8, [0, 0, PI / 2]); m.cil('madeira', E, 0.09, 0.09, 7.2, [0, 5, z + 0.3], 8, [0, 0, PI / 2]);
        m.caixa('tecido', '#f7f0df', [6.8, 5.3, 0.06], [0, 7.7, z + 0.32]); for (const y of [6.6, 8.6]) m.caixa('tecido', '#e2d6b8', [6.8, 0.06, 0.08], [0, y, z + 0.32]);
      }
      m.caixa('madeira', '#d9b27c', [5.2, 2.6, 3.2], [0, 1.3, -11.4]); m.caixa('telhado', '#7a3f30', [5.6, 0.18, 3.6], [0, 2.68, -11.4]);                   // cabine
      m.caixa('madeira', '#6e4527', [1, 2.05, 0.1], [0, 1.03, -9.78]); for (const x of [-1.6, 1.6]) { m.caixa('madeira', B, [1, 0.9, 0.08], [x, 1.55, -9.78]); m.caixa('janela', '#ffffff', [0.8, 0.7, 0.1], [x, 1.55, -9.77]); }
      for (const x of [0.4, 2.8]) m.caixa('madeira', E, [0.14, 2.45, 0.14], [x, 1.22, -2.7]);                                                            // pórtico do sino
      m.caixa('madeira', E, [2.9, 0.18, 0.2], [1.6, 2.48, -2.6]);
      for (const [x, z] of [[-3.9, 0.9], [3.9, 4.6]]) for (const y of [0.05, 0.14, 0.23]) m.toro('tecido', '#d8c08a', 0.3, 0.06, [x, y, z], [PI / 2, 0, 0], PI * 2, 14);   // cordas enroladas
      return true;
    }
    case 'veleiro':
      m.geo('madeira', '#3f6fa8', casco(), [0, 1.6, 0], [0, 0, 0], [1.4, 1.6, 4]);
      m.caixa('madeira', '#e8c890', [2.4, 0.1, 7.0], [0, 1.45, 0]);
      m.caixa('madeira', '#f2eadb', [2.82, 0.12, 0.12], [0, 1.6, 0]);
      m.caixa('madeira', '#f4eee2', [1.4, 1.0, 1.6], [0, 2.0, -1.6]); m.caixa('telhado', '#b8553a', [1.6, 0.1, 1.8], [0, 2.55, -1.6]);
      m.cil('madeira', '#8e5f34', 0.08, 0.1, 6.4, [0, 4.6, 0.6], 8);
      m.geo('tecido', '#f6efe0', vela(), [0, 2.0, 0.75]);
      return true;
    // ── peças de história ──
    case 'barril-aberto': {
      for (const [y, r] of [[0.3, 0.5], [0.85, 0.5]] as const) m.cil('madeira', '#a8703e', r, r + 0.06, 0.6, [0, y, 0], 16);
      for (const y of [0.1, 0.5, 0.95]) m.toro('metal', FERRO, y === 0.5 ? 0.57 : 0.52, 0.025, [0, y, 0], [PI / 2, 0, 0], PI * 2, 20);
      m.toro('madeira', '#8e5f34', 0.46, 0.04, [0, 1.14, 0], [PI / 2, 0, 0], PI * 2, 20);
      m.cil('liso', '#2a1c14', 0.44, 0.44, 0.02, [0, 1.0, 0], 16);
      return true;
    }
    case 'caixa-grande': {
      m.caixa('madeira', '#c08a50', [1.4, 1.25, 0.06], [0, 0.625, 0.52]); m.caixa('madeira', '#c08a50', [1.4, 1.25, 0.06], [0, 0.625, -0.52]);
      for (const x of [-0.67, 0.67]) m.caixa('madeira', '#b07a44', [0.06, 1.25, 1.0], [x, 0.625, 0]);
      m.caixa('liso', '#2a1c14', [1.3, 0.04, 0.96], [0, 0.95, 0]);
      for (const z of [-0.55, 0.55]) for (const y of [0.1, 1.15]) m.caixa('madeira', '#8e5f34', [1.44, 0.1, 0.05], [0, y, z]);
      m.caixa('madeira', '#9a6a3c', [1.3, 0.06, 0.9], [0.3, 0.6, -0.75], [-1.25, 0, 0]);   // tampa encostada atrás
      return true;
    }
    case 'gato':
      m.bolha('liso', '#d99a52', 0.17, [0, 0.19, 0], [1, 1.15, 1.2], 1);
      m.bolha('liso', '#d99a52', 0.12, [0, 0.38, 0.1], [1, 0.95, 0.95], 1);
      for (const x of [-0.118, 0.118]) m.cil('liso', '#d99a52', 0, 0.04, 0.09, [x, 0.46, 0.1], 4);
      for (const x of [-0.045, 0.045]) m.bolha('liso', '#2f6f3a', 0.018, [x, 0.4, 0.2], [1, 1, 0.6], 0);
      m.bolha('liso', '#e8a0a0', 0.014, [0, 0.36, 0.215], [1, 0.7, 0.6], 0);
      m.toro('liso', '#d99a52', 0.14, 0.035, [0.08, 0.07, -0.08], [PI / 2, 0, 0], PI * 1.6, 10);
      for (const y of [0.24, 0.31]) m.caixa('liso', '#9a6430', [0.2, 0.018, 0.28], [0, y, 0.0]); // listras
      return true;
    case 'papel':
      m.caixa('liso', '#fbfaf5', [0.2, 0.28, 0.006], [0, 0.14, 0]);
      for (let i = 0; i < 5; i++) m.caixa('liso', '#3a3a44', [0.14 - (i % 2) * 0.04, 0.008, 0.007], [0, 0.23 - i * 0.03, 0.001]);
      m.bolha('liso', '#d99a52', 0.02, [0, 0.07, 0.004], [1.3, 1, 0.3], 0);
      return true;
    case 'urna':
      m.caixa('madeira', '#9a6a3a', [0.5, 0.4, 0.4], [0, 0.2, 0]); m.caixa('madeira', '#7a4e28', [0.54, 0.05, 0.44], [0, 0.425, 0]);
      m.caixa('liso', '#1a1a1e', [0.24, 0.012, 0.03], [0, 0.452, 0]); m.caixa('tecido', '#c7362c', [0.5, 0.1, 0.402], [0, 0.2, 0]);
      return true;
    case 'balcao':
      m.caixa('madeira', '#a8703e', [2.0, 1.0, 0.6], [0, 0.5, 0.05]); m.caixa('madeira', '#d9a86a', [2.1, 0.06, 0.72], [0, 1.03, 0.05]);
      for (const x of [-0.6, 0, 0.6]) m.caixa('madeira', '#8e5f34', [0.5, 0.78, 0.02], [x, 0.5, 0.36]);
      return true;
    case 'camera-foto':
      m.caixa('liso', '#23232a', [0.16, 0.1, 0.1], [0, 0.07, 0]); m.cil('metal', '#d8b04a', 0.04, 0.045, 0.06, [0, 0.07, 0.08], 12, [PI / 2, 0, 0]);
      m.caixa('metal', '#d8b04a', [0.05, 0.02, 0.04], [0.05, 0.13, 0]); m.cil('liso', '#fff7c4', 0.014, 0.014, 0.01, [0.05, 0.15, 0], 8);
      return true;
    case 'gato-siames':
      m.bolha('liso', '#efdcb8', 0.17, [0, 0.19, 0], [1, 1.15, 1.2], 1);
      m.bolha('liso', '#efdcb8', 0.12, [0, 0.38, 0.1], [1, 0.95, 0.95], 1);
      m.bolha('liso', '#5a3d2e', 0.075, [0, 0.35, 0.16], [1.1, 0.8, 0.8], 1);
      for (const x of [-0.118, 0.118]) m.cil('liso', '#5a3d2e', 0, 0.04, 0.09, [x, 0.46, 0.1], 4);
      for (const x of [-0.045, 0.045]) m.bolha('liso', '#3a8fd8', 0.02, [x, 0.4, 0.2], [1, 1, 0.6], 0);
      m.bolha('liso', '#e8a0a0', 0.014, [0, 0.36, 0.215], [1, 0.7, 0.6], 0);
      for (const x of [-0.08, 0.08]) m.caixa('liso', '#5a3d2e', [0.06, 0.08, 0.06], [x, 0.04, 0.12]);
      m.toro('liso', '#5a3d2e', 0.14, 0.035, [0.08, 0.07, -0.08], [PI / 2, 0, 0], PI * 1.6, 10);
      return true;
    case 'maquina-escrever':
      m.caixa('liso', '#23232a', [0.34, 0.1, 0.26], [0, 0.05, 0]);
      m.caixa('liso', '#2f2f38', [0.3, 0.1, 0.1], [0, 0.15, -0.08]);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) m.cil('metal', '#d8d4c4', 0.014, 0.014, 0.012, [-0.1 + c * 0.04, 0.105 + r * 0.012, 0.0 + r * 0.045], 8);
      m.cil('liso', '#111114', 0.025, 0.025, 0.36, [0, 0.218, -0.11], 10, [0, 0, PI / 2]);
      m.caixa('liso', '#fbfaf5', [0.2, 0.18, 0.004], [0, 0.32, -0.115]);
      for (let i = 0; i < 3; i++) m.caixa('liso', '#3a3a44', [0.13 - (i % 2) * 0.04, 0.008, 0.005], [0, 0.38 - i * 0.04, -0.112]);
      return true;
    case 'papel-grande':
      m.caixa('liso', '#fbfaf5', [0.5, 0.65, 0.01], [0, 0.325, 0]);
      m.caixa('liso', '#2a2a34', [0.34, 0.03, 0.012], [0, 0.58, 0.001]);
      for (const y of [0.47, 0.4]) m.caixa('liso', '#c7362c', [0.3, 0.035, 0.012], [0, y, 0.001]);
      for (let i = 0; i < 4; i++) m.caixa('liso', '#3a3a44', [0.38 - (i % 2) * 0.1, 0.012, 0.012], [0, 0.3 - i * 0.045, 0.001]);
      m.bolha('liso', '#5a3d2e', 0.05, [0, 0.07, 0.006], [1.2, 1, 0.3], 0);
      for (const x of [-0.07, -0.025, 0.025, 0.07]) m.bolha('liso', '#5a3d2e', 0.02, [x, 0.13, 0.006], [1, 1, 0.3], 0);
      return true;
    case 'gato-dormindo':
      m.bolha('liso', '#d99a52', 0.17, [0, 0.12, 0], [1.25, 0.7, 1.2], 1);
      m.bolha('liso', '#d99a52', 0.1, [0.1, 0.1, 0.14], [1, 0.85, 0.9], 1);
      for (const x of [0.06, 0.15]) m.cil('liso', '#d99a52', 0, 0.035, 0.07, [x, 0.2, 0.15], 4);
      for (const x of [0.07, 0.14]) m.caixa('liso', '#3a2a20', [0.04, 0.008, 0.008], [x, 0.11, 0.225]);
      m.toro('liso', '#d99a52', 0.15, 0.035, [0, 0.07, 0], [PI / 2, 0, 0], PI * 1.5, 10);
      for (const z of [-0.06, 0.02]) m.caixa('liso', '#9a6430', [0.3, 0.018, 0.04], [-0.04, 0.2, z]);
      return true;
    case 'gato-prefeito':
      m.bolha('liso', '#d99a52', 0.17, [0, 0.19, 0], [1, 1.15, 1.2], 1);
      m.bolha('liso', '#d99a52', 0.12, [0, 0.38, 0.1], [1, 0.95, 0.95], 1);
      for (const x of [-0.118, 0.118]) m.cil('liso', '#d99a52', 0, 0.04, 0.09, [x, 0.46, 0.1], 4);
      for (const x of [-0.045, 0.045]) m.bolha('liso', '#2f6f3a', 0.018, [x, 0.4, 0.2], [1, 1, 0.6], 0);
      m.bolha('liso', '#e8a0a0', 0.014, [0, 0.36, 0.215], [1, 0.7, 0.6], 0);
      m.toro('liso', '#d99a52', 0.14, 0.035, [0.08, 0.07, -0.08], [PI / 2, 0, 0], PI * 1.6, 10);
      m.cil('tecido', '#1c1c22', 0.1, 0.1, 0.02, [0, 0.49, 0.1], 14); m.cil('tecido', '#1c1c22', 0.07, 0.07, 0.12, [0, 0.55, 0.1], 14);
      // faixa de prefeito: esferas vermelhas coladas à superfície do corpo, do ombro ao quadril (frente e costas)
      for (const sz of [1, -1]) for (let i = 0; i <= 14; i++) {
        const u = -1.7 + (i / 14) * 3.4, x = 0.1 * u, y = 0.19 - 0.1 * u;
        const q = 1 - (x / 0.17) ** 2 - ((y - 0.19) / (0.17 * 1.15)) ** 2;
        if (q > 0.02) m.bolha('tecido', '#c7362c', 0.032, [x, y, sz * 0.204 * Math.sqrt(q) * 1.0], [1, 1, 0.8], 0);
      }
      return true;
    case 'gato-fantasma':
      m.bolha('liso', '#cfe6f5', 0.17, [0, 0.19, 0], [1, 1.15, 1.2], 1);
      m.bolha('liso', '#cfe6f5', 0.12, [0, 0.38, 0.1], [1, 0.95, 0.95], 1);
      for (const x of [-0.07, 0.07]) m.cil('liso', '#cfe6f5', 0, 0.045, 0.1, [x, 0.5, 0.1], 4);
      for (const x of [-0.045, 0.045]) for (const r of [-PI / 4, PI / 4]) m.caixa('liso', '#2a3040', [0.05, 0.012, 0.012], [x, 0.4, 0.215], [0, 0, r]);
      m.bolha('liso', '#8fb0c8', 0.014, [0, 0.36, 0.215], [1, 0.7, 0.6], 0);
      m.toro('liso', '#ffd84a', 0.08, 0.014, [0, 0.6, 0.08], [PI / 2.4, 0, 0], PI * 2, 16);
      return true;
    case 'engenhoca': case 'engenhoca-meio': case 'engenhoca-ameaca': case 'engenhoca-disparada': {
      const bateu = tipo === 'engenhoca-disparada';
      m.caixa('madeira', '#7a4a2a', [0.62, 0.06, 0.3], [0, 0.03, 0]);
      // frasco de veneno
      if (!bateu) { m.cil('liso', '#f08a24', 0.03, 0.1, 0.17, [-0.17, 0.145, 0.02], 10); m.cil('liso', '#dff0f4', 0.03, 0.03, 0.08, [-0.17, 0.27, 0.02], 8); m.cil('madeira', '#a8703e', 0.034, 0.03, 0.03, [-0.17, 0.32, 0.02], 8); }
      else { // frasco quebrado: poça e cacos
        m.cil('liso', '#f08a24', 0.14, 0.15, 0.02, [-0.17, 0.07, 0.04], 12);
        for (const [x, y, z, r] of [[-0.29, 0.12, 0.08, 0.5], [-0.05, 0.12, 0.1, -0.6], [-0.25, 0.1, 0.14, 1.1], [-0.1, 0.09, 0.15, -1.2]] as const) m.cil('liso', '#dff0f4', 0, 0.035, 0.1, [x, y, z], 3, [0, 0, r]);
      }
      // poste e martelo armado por cima do frasco
      m.caixa('metal', FERRO, [0.04, 0.6, 0.04], [0.06, 0.35, -0.05]);
      if (tipo === 'engenhoca-ameaca') { m.caixa('madeira', '#c08a50', [0.3, 0.035, 0.035], [-0.055, 0.465, 0.02], [0, 0, 0.335]); m.caixa('metal', '#c7362c', [0.1, 0.17, 0.1], [-0.17, 0.42, 0.02], [0, 0, 0.335]); }
      else if (tipo === 'engenhoca-meio') { m.caixa('madeira', '#c08a50', [0.3, 0.035, 0.035], [-0.06, 0.54, 0.02], [0, 0, -0.1]); m.caixa('metal', '#c7362c', [0.1, 0.17, 0.1], [-0.19, 0.55, 0.02], [0, 0, -0.1]); }
      else if (!bateu) { m.caixa('madeira', '#c08a50', [0.3, 0.035, 0.035], [-0.05, 0.58, 0.02], [0, 0, -0.45]); m.caixa('metal', '#c7362c', [0.1, 0.17, 0.1], [-0.18, 0.62, 0.02], [0, 0, -0.45]); }
      else { m.caixa('madeira', '#c08a50', [0.42, 0.035, 0.035], [-0.05, 0.31, 0.02], [0, 0, 1.0]); m.caixa('metal', '#c7362c', [0.1, 0.17, 0.1], [-0.17, 0.15, 0.02], [0, 0, 1.0]); }
      // mostrador meio verde, meio vermelho, com o átomo em cima
      m.caixa('liso', '#4fae5a', [0.12, 0.2, 0.06], [0.14, 0.2, 0.06]); m.caixa('liso', '#d8453a', [0.12, 0.2, 0.06], [0.26, 0.2, 0.06]);
      m.caixa('liso', '#1e1a1f', [0.02, 0.17, 0.02], [0.2, 0.21, 0.1]);
      m.bolha('liso', '#ffd84a', 0.045, [0.2, 0.44, 0.06], [1, 1, 1], 1);
      for (const r of [0, PI / 3, -PI / 3]) m.toro('metal', '#3a6fd0', 0.12, 0.011, [0.2, 0.44, 0.06], [PI / 2.6, r, 0], PI * 2, 18);
      return true;
    }
    case 'tampa-caixa': {
      for (const z of [-0.4, 0, 0.4]) m.caixa('madeira', '#a8703e', [1.5, 0.07, 0.39], [0, 0.035, z]);
      for (const x of [-0.5, 0.5]) m.caixa('madeira', '#7a4a2a', [0.1, 0.05, 1.16], [x, 0.09, 0]);
      return true;
    }
    case 'lousa-atomo': {
      for (const x of [-0.4, 0.4]) m.caixa('madeira', '#a8703e', [0.06, 1.75, 0.06], [x, 0.87, -0.04], [-0.08, 0, 0]);
      m.caixa('madeira', '#a8703e', [1.1, 0.82, 0.05], [0, 1.25, 0]); m.caixa('liso', '#2f5a48', [1.0, 0.72, 0.03], [0, 1.25, 0.025]);
      m.bolha('liso', '#ffd84a', 0.06, [0, 1.25, 0.05], [1, 1, 0.4], 1);
      for (const r of [0, PI / 3, -PI / 3]) m.geo('liso', '#f4f1ea', elipse(0.22, 0.08), [0, 1.25, 0.05], [0, 0, r]);
      // seta para cima e seta para baixo: dois estados
      for (const [x, s, cor] of [[-0.36, 1, '#8fe08a'], [0.36, -1, '#f58a7a']] as const) {
        m.caixa('liso', cor, [0.05, 0.3, 0.02], [x, 1.25 - s * 0.05, 0.05]);
        m.cil('liso', cor, s > 0 ? 0 : 0.09, s > 0 ? 0.09 : 0, 0.13, [x, 1.25 + s * 0.15, 0.05], 4, [0, 0, 0], [1, 1, 0.2]);
      }
      return true;
    }
    case 'trem': {
      for (const x of [-1.15, 1.15]) m.caixa('metal', FERRO, [0.1, 0.1, 9], [x, 0.5, 0]);
      m.caixa('liso', '#2d2d33', [2.2, 0.4, 5.2], [0, 0.8, 1.6]);
      m.cil('liso', '#2d2d33', 0.95, 0.95, 4.2, [0, 1.95, 2.0], 16, [PI / 2, 0, 0]);
      m.cil('metal', '#d8b04a', 0.97, 0.97, 0.12, [0, 1.95, 3.5], 16, [PI / 2, 0, 0]);
      m.cil('liso', '#2d2d33', 0.4, 0.5, 1.5, [0, 3.35, 3.4], 12); m.cil('liso', '#c7362c', 0.55, 0.4, 0.2, [0, 4.15, 3.4], 12);
      m.cil('metal', '#d8b04a', 0.28, 0.28, 0.3, [0, 3.15, 1.8], 10);
      m.caixa('liso', '#c7362c', [2.3, 2.6, 1.9], [0, 2.1, -1.5]); m.caixa('liso', '#2d2d33', [2.5, 0.14, 2.1], [0, 3.5, -1.5]);
      for (const x of [-1.16, 1.16]) m.caixa('janela', '#f4d896', [0.06, 0.8, 0.9], [x, 2.5, -1.5]);
      m.caixa('liso', '#c7362c', [1.6, 0.5, 0.6], [0, 0.55, 4.8], [0.5, 0, 0]);               // limpa-trilhos
      m.caixa('liso', '#7a4a2a', [2.3, 1.4, 1.9], [0, 1.1, -3.5]);                              // tender de carvão
      m.bolha('rocha', '#262626', 0.9, [0, 1.8, -3.5], [1.1, 0.5, 0.95], 1);
      for (const [z, r] of [[3.3, 0.55], [2.0, 0.55], [0.5, 0.55], [-1.5, 0.45], [-3.0, 0.4], [-4.0, 0.4]] as const) for (const x of [-1.2, 1.2]) m.cil('metal', FERRO, r, r, 0.12, [x, r, z], 14, [0, 0, PI / 2]);
      return true;
    }
    case 'vagao':
      m.caixa('madeira', '#a8453a', [2.6, 2.4, 7], [0, 1.9, 0]);
      m.caixa('liso', '#2d2d33', [2.2, 0.35, 6.2], [0, 0.55, 0]);
      m.caixa('janela-escura', '#1e1612', [0.06, 1.8, 2.2], [1.3, 1.9, 0.2]);
      m.caixa('madeira', '#6e4a2e', [0.08, 1.9, 2.4], [1.32, 1.9, -2.0]);
      for (const y of [0.9, 2.9]) m.caixa('madeira', '#7a2e26', [2.66, 0.1, 7.06], [0, y, 0]);
      m.caixa('telhado', '#5e6b80', [2.8, 0.14, 7.2], [0, 3.15, 0]);
      for (const z of [-2.3, 2.3]) for (const x of [-1.2, 1.2]) m.cil('metal', FERRO, 0.4, 0.4, 0.12, [x, 0.4, z], 14, [0, 0, PI / 2]);
      return true;
    case 'queda-dagua':
      m.caixa('rocha', '#8a8478', [10, 8, 1.4], [0, 4, -0.8]); m.caixa('rocha', '#7a7468', [3.2, 8.6, 1.8], [-4.2, 4.3, -0.4]); m.caixa('rocha', '#7a7468', [3.2, 8.2, 1.8], [4.2, 4.1, -0.4]);
      m.caixa('liso', '#e6f2fa', [4.4, 7.6, 0.5], [0, 4.1, -0.05]);
      for (const x of [-1.4, -0.4, 0.7, 1.6]) m.caixa('liso', '#ffffff', [0.3, 7.4, 0.54], [x, 4.0, -0.04]);
      m.caixa('agua-parada', '#6fb4d8', [7, 0.3, 3], [0, 0.15, 1.1]);
      for (const x of [-2, -0.9, 0.2, 1.3, 2.2]) m.bolha('liso', '#ffffff', 0.7, [x, 0.5, 0.2], [1.3, 0.6, 1], 1);
      return true;
    case 'capsula':
      m.cil('liso', '#d9d9de', 0.3, 0.3, 2.0, [0, 1.2, 0], 16); m.cil('liso', '#c7362c', 0.3, 0.3, 0.5, [0, 0.4, 0], 16);
      m.bolha('liso', '#c7362c', 0.3, [0, 2.2, 0], [1, 0.5, 1], 1); m.toro('metal', FERRO, 0.1, 0.02, [0, 2.4, 0], [0, 0, 0], PI * 2, 10);
      m.cil('vidro-luz', '#ffe9a8', 0.1, 0.1, 0.06, [0, 1.75, 0.29], 12, [PI / 2, 0, 0]);
      m.toro('metal', FERRO, 0.3, 0.015, [0, 1.0, 0], [PI / 2, 0, 0], PI * 2, 16);
      return true;
    case 'medalha-grande':
      m.caixa('pedra', '#cfc2ae', [0.6, 0.7, 0.4], [0, 0.35, 0]); m.caixa('pedra', '#bfb2a0', [0.68, 0.08, 0.46], [0, 0.72, 0]);
      m.caixa('tecido', '#3f6fd0', [0.14, 0.26, 0.02], [0, 0.98, -0.02]);
      m.cil('metal', '#e8b83a', 0.22, 0.22, 0.04, [0, 0.9, 0.0], 24, [PI / 2, 0, 0]);
      m.cil('metal', '#f4cf5a', 0.16, 0.16, 0.05, [0, 0.9, 0.0], 24, [PI / 2, 0, 0]);
      return true;
    case 'sonda':
      for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [0, 1.0]] as const) m.cil('metal', '#e0a82a', 0.08, 0.1, 5, [x * 0.6, 2.4, z * 0.6], 6, [z * 0.06, 0, -x * 0.06]);
      m.caixa('liso', '#e0a82a', [1.4, 0.2, 1.4], [0, 3.6, 0]); m.caixa('liso', '#2d2d33', [0.9, 0.9, 0.9], [0, 4.2, 0]);
      m.cil('metal', FERRO, 0.1, 0.1, 5.2, [0, 2.4, 0], 8); m.cil('metal', '#9aa0aa', 0.22, 0.28, 0.4, [0, 0.2, 0], 10);
      m.caixa('liso', '#e0a82a', [1.6, 0.3, 1.0], [1.4, 0.15, 0.4]);
      return true;
    case 'copo-suco':
      m.cil('liso', '#ff8a2e', 0.05, 0.04, 0.12, [0, 0.06, 0], 14); m.cil('liso', '#fff3e0', 0.052, 0.052, 0.012, [0, 0.122, 0], 14);
      m.cil('madeira', '#d9b27a', 0.006, 0.006, 0.17, [0.012, 0.12, 0], 6, [0, 0, 0.08]);
      return true;
    case 'copo-vazio':
      m.cil('liso', '#ff8a2e', 0.05, 0.04, 0.12, [0, 0.06, 0], 14); m.cil('liso', '#6a3a1a', 0.044, 0.044, 0.006, [0, 0.12, 0], 14);
      return true;
    case 'copo-gelo':
      m.cil('liso', '#5cc4ff', 0.05, 0.04, 0.12, [0, 0.06, 0], 14); m.cil('liso', '#ffffff', 0.052, 0.052, 0.02, [0, 0.12, 0], 14);
      m.caixa('liso', '#e8f8ff', [0.03, 0.05, 0.03], [0.03, 0.14, 0.01]); m.caixa('liso', '#e8f8ff', [0.025, 0.04, 0.025], [-0.03, 0.14, -0.01]);
      m.cil('liso', '#fff1c4', 0.009, 0.009, 0.3, [0, 0.2, 0], 6);
      return true;
    case 'picole':
      m.caixa('liso', '#ff7a2e', [0.05, 0.1, 0.02], [0, 0.17, 0]); m.cil('liso', '#ff7a2e', 0.025, 0.025, 0.02, [0, 0.22, 0], 12, [PI / 2, 0, 0]);
      m.caixa('liso', '#ffd2a8', [0.02, 0.03, 0.021], [0.012, 0.19, 0.0]); m.caixa('madeira', '#d9b27a', [0.016, 0.1, 0.008], [0, 0.07, 0]);
      return true;
    case 'buraco': // buraco no chão, rente ao piso: borda de terra e fundo escuro
      m.cil('liso', '#3a2a1c', 0.95, 0.95, 0.04, [0, 0.02, 0], 20); m.cil('liso', '#0d0806', 0.72, 0.72, 0.05, [0, 0.03, 0], 20);
      for (let i = 0; i < 9; i++) { const g = i / 9 * PI * 2; m.bolha('liso', '#6b4a2e', 0.13, [Math.sin(g) * 0.92, 0.06, Math.cos(g) * 0.92], [1.2, 0.5, 1], 0); }
      return true;
    case 'jato-agua': // mangueira verde saindo do chão até o bico (nas mãos, y 1.0) e jato contínuo em arco para +Z
      for (let i = 0; i < 16; i++) { const t = i / 15; m.bolha('liso', '#3f8a4a', 0.055, [0, 0.05 + 0.95 * Math.pow(t, 2.2), -1.6 + 1.9 * t], [1, 1, 2], 0); }
      m.cil('metal', '#d0a043', 0.04, 0.07, 0.24, [0, 1.0, 0.4], 8, [PI / 2, 0, 0]);
      for (let i = 0; i < 90; i++) { const t = i / 89, e = 0.02 + 0.22 * t * t; m.bolha('liso', i % 3 ? '#cfefff' : '#ffffff', 0.045 + 0.03 * ((i * 7) % 5) / 4, [e * 0.6 * Math.sin(i * 2.4), 1.0 + 0.3 * Math.sin(t * PI) - 0.85 * t + e * 0.6 * Math.cos(i * 3.1), 0.45 + t * 1.5], [0.8, 0.8, 2], 0); }
      return true;
    case 'chamas': // moita de labaredas paradas (fogo de buraco/lixo), ~1,3 m
      for (let i = 0; i < 11; i++) { const g = i * 2.4, r = 0.08 + 0.5 * (i / 11), h = 1.3 - 0.8 * (i / 11) + 0.25 * (i % 3) / 2; const x = Math.sin(g) * r, z = Math.cos(g) * r, inc: [number, number, number] = [Math.cos(g) * 0.2, 0, -Math.sin(g) * 0.2];
        m.cil('liso', '#e0481c', 0.005, 0.2, h, [x, h / 2, z], 7, inc); m.cil('liso', '#ffa21f', 0.005, 0.14, h * 0.72, [x * 1.15, h * 0.36, z * 1.15 + 0.06], 7, inc); m.cil('liso', '#ffe45a', 0.005, 0.08, h * 0.42, [x * 1.25, h * 0.21, z * 1.25 + 0.1], 7, inc); }
      return true;
    case 'lixo': // pilha de lixo: sacos, caixas e latas
      m.bolha('liso', '#3d4a3a', 0.4, [0, 0.3, 0], [1.2, 0.8, 1], 1); m.bolha('liso', '#59606a', 0.3, [0.4, 0.22, 0.2], [1, 0.8, 1], 1);
      m.caixa('madeira', '#b68a56', [0.4, 0.3, 0.35], [-0.3, 0.15, 0.3], [0, 0.4, 0]); m.caixa('liso', '#e8e0cc', [0.3, 0.02, 0.4], [0.1, 0.52, -0.1], [0.3, 0.2, 0.2]);
      m.cil('metal', '#c9ccd2', 0.07, 0.07, 0.16, [-0.55, 0.08, -0.2], 8); m.cil('liso', '#c24a3a', 0.07, 0.07, 0.16, [0.6, 0.08, -0.3], 8);
      return true;
    case 'monte-esterco': // quatro bolhas marrons em monte, com palha fina
      m.bolha('liso', '#5b3d22', 0.55, [-0.55, 0.28, 0], [1.2, 0.7, 1.25], 1); m.bolha('liso', '#6e4b2b', 0.55, [0.55, 0.28, 0.05], [1.2, 0.7, 1.2], 1);
      m.bolha('liso', '#4d331c', 0.6, [0, 0.4, 0.05], [1.25, 0.8, 1.15], 1); m.bolha('liso', '#6e4b2b', 0.35, [0.05, 0.68, 0], [1.2, 0.65, 1], 1);
      for (const [x, y, z, r] of [[-0.8, 0.55, 0.4, 0.5], [-0.3, 0.75, 0.55, -0.4], [0.3, 0.8, 0.5, 0.9], [0.8, 0.55, 0.45, -0.8], [0, 0.92, 0.15, 0.2], [0.5, 0.35, 0.72, 1.2]] as const) m.caixa('liso', '#d9b64a', [0.36, 0.025, 0.025], [x, y, z], [0, r * 0.4, r]);
      return true;
    case 'roda-ferro':
      m.toro('metal', '#6a6e76', 0.48, 0.08, [0, 0.55, 0], [0, 0, 0], PI * 2, 24);
      for (const a of [0, PI / 4, PI / 2, -PI / 4]) m.caixa('metal', '#6a6e76', [0.92, 0.08, 0.08], [0, 0.55, 0], [0, 0, a]);
      m.cil('metal', '#d8b04a', 0.13, 0.13, 0.2, [0, 0.55, 0], 12, [PI / 2, 0, 0]);
      return true;
    case 'loco-destrocada': { // destroços de locomotiva: partes tortas e soltas
      m.cil('liso', '#2d2d33', 0.95, 0.95, 3.4, [0.1, 1.15, 1.2], 16, [PI / 2 - 0.35, 0, 0.15]);
      m.cil('metal', '#d8b04a', 0.99, 0.99, 0.14, [0.1, 1.55, 2.3], 16, [PI / 2 - 0.35, 0, 0.15]);
      m.cil('liso', '#2d2d33', 0.4, 0.5, 1.4, [1.2, 0.5, 2.9], 12, [0.3, 0, -1.35]);
      m.caixa('liso', '#c7362c', [2.1, 1.9, 1.7], [-0.3, 1.2, -1.6], [0.2, 0.25, 0.55]);
      m.caixa('liso', '#2d2d33', [2.4, 0.14, 2.0], [-1.3, 2.2, -1.7], [0.1, 0.2, 0.75]);
      m.caixa('liso', '#7a4a2a', [2.1, 1.1, 1.7], [0.2, 0.7, -3.3], [0, -0.3, -0.35]);
      for (const [x, z, r] of [[-1.2, 0.8, 0.5], [1.4, -0.4, 0.55], [-0.9, 2.8, -0.4]] as const) m.cil('metal', FERRO, 0.55, 0.55, 0.14, [x, 0.55, z], 14, [0, r, PI / 2]);
      for (const [x, z, r] of [[-0.6, 0.4, 0.9], [0.7, -0.9, -0.7], [0.4, 0.6, 0.4]] as const) m.caixa('metal', FERRO, [0.14, 2.4, 0.14], [x, 1.2, z], [r * 0.4, 0, r]);
      m.bolha('rocha', '#3a3a3e', 0.9, [0, 0.4, 0], [1.6, 0.55, 1.4], 1);
      return true;
    }
    case 'barril-tombado': // barril deitado e amassado
      m.cil('madeira', '#a8703e', 0.5, 0.5, 1.0, [0, 0.5, 0], 16, [0, 0, PI / 2]); m.toro('metal', FERRO, 0.52, 0.025, [-0.3, 0.5, 0], [0, PI / 2, 0], PI * 2, 20); m.toro('metal', FERRO, 0.52, 0.025, [0.3, 0.5, 0], [0, PI / 2, 0], PI * 2, 20);
      m.cil('liso', '#2a1c14', 0.44, 0.44, 0.02, [0.5, 0.5, 0], 16, [0, 0, PI / 2]);
      return true;
    case 'gato-chefe': // gata chefe de estação: pelagem branca com manchas laranja/pretas, quepe vermelho com faixa dourada
      m.bolha('liso', '#f4efe6', 0.17, [0, 0.19, 0], [1, 1.15, 1.2], 1);
      m.bolha('liso', '#e08a3c', 0.1, [0.09, 0.26, 0.05], [1, 1, 1], 0); m.bolha('liso', '#2a2420', 0.08, [-0.1, 0.14, 0.06], [1, 1, 1], 0);
      m.bolha('liso', '#f4efe6', 0.12, [0, 0.38, 0.1], [1, 0.95, 0.95], 1); m.bolha('liso', '#e08a3c', 0.06, [0.06, 0.42, 0.14], [1, 1, 0.8], 0);
      for (const x of [-0.118, 0.118]) m.cil('liso', x < 0 ? '#2a2420' : '#e08a3c', 0, 0.04, 0.09, [x, 0.46, 0.1], 4);
      for (const x of [-0.045, 0.045]) m.bolha('liso', '#2f6f3a', 0.018, [x, 0.4, 0.2], [1, 1, 0.6], 0);
      m.bolha('liso', '#e8a0a0', 0.014, [0, 0.36, 0.215], [1, 0.7, 0.6], 0);
      m.toro('liso', '#e08a3c', 0.14, 0.035, [0.08, 0.07, -0.08], [PI / 2, 0, 0], PI * 1.6, 10);
      m.cil('tecido', '#c7362c', 0.1, 0.1, 0.07, [0, 0.5, 0.1], 14); m.cil('liso', '#e0b53a', 0.102, 0.102, 0.02, [0, 0.475, 0.1], 14); m.caixa('liso', '#e0b53a', [0.06, 0.035, 0.01], [0, 0.17, 0.2]); m.caixa('liso', '#c7362c', [0.16, 0.012, 0.07], [0, 0.47, 0.2]);
      return true;
    case 'tigela-racao': // tigela vermelha cheia de ração
      m.cil('liso', '#d8433a', 0.09, 0.06, 0.06, [0, 0.03, 0], 14); m.cil('liso', '#8a5a2e', 0.075, 0.075, 0.02, [0, 0.065, 0], 12);
      for (let i = 0; i < 7; i++) m.bolha('liso', '#a8703e', 0.018, [Math.cos(i * 1.9) * 0.05, 0.085, Math.sin(i * 1.9) * 0.05], [1, 0.7, 1], 0);
      return true;
    case 'placa-kishi': placaTexto(m, 'KISHI', '#1f5fa8'); return true;
    case 'placa-super': placaTexto(m, 'SUPER', '#b8860b'); return true;
    case 'placa-closed': placaTexto(m, 'CLOSED', '#a82a1f'); return true;
    case 'plataforma': plataforma(m); return true;
    case 'retrato-gata': // retrato emoldurado da gata com quepe e flores na frente
      m.caixa('madeira', '#5a3a22', [1.0, 1.2, 0.06], [0, 1.1, 0]); m.caixa('liso', '#3b3550', [0.86, 1.06, 0.065], [0, 1.1, 0]);
      m.bolha('liso', '#f4efe6', 0.26, [0, 1.05, 0.07], [1, 1, 0.25], 0); m.bolha('liso', '#e08a3c', 0.12, [0.1, 1.12, 0.09], [1, 1, 0.3], 0);
      for (const x of [-0.18, 0.18]) m.cil('liso', x < 0 ? '#2a2420' : '#e08a3c', 0, 0.09, 0.18, [x, 1.3, 0.07], 4, [PI / 2, 0, 0]);
      for (const x of [-0.1, 0.1]) { m.bolha('liso', '#8fd06a', 0.055, [x, 1.1, 0.1], [1, 1, 0.4], 0); m.bolha('liso', '#111111', 0.025, [x, 1.1, 0.12], [1, 1, 0.4], 0); } m.caixa('liso', '#222222', [0.1, 0.012, 0.02], [0, 0.93, 0.11]);
      m.bolha('liso', '#e8a0a0', 0.025, [0, 0.99, 0.11], [1, 0.8, 0.4], 0);
      m.caixa('tecido', '#c7362c', [0.32, 0.12, 0.05], [0, 1.37, 0.09]);
      for (let i = 0; i < 6; i++) m.bolha('liso', ['#f3a9bb', '#f7f3e8', '#f4d24a', '#d8433a'][i % 4], 0.11, [-0.38 + i * 0.15, 0.5, 0.2], [1, 1, 1], 0);
      m.caixa('madeira', '#7a5236', [0.06, 0.55, 0.06], [0, 0.28, -0.05]);
      return true;
    case 'quepe-tama': // quepe vermelho de chefe de estação com faixa dourada e aba
      m.cil('tecido', '#c7362c', 0.17, 0.17, 0.11, [0, 0.075, 0], 16); m.cil('liso', '#e0b53a', 0.172, 0.172, 0.03, [0, 0.02, 0], 16);
      m.caixa('liso', '#c7362c', [0.26, 0.015, 0.14], [0, 0.015, 0.2]); m.cil('liso', '#e0b53a', 0.03, 0.03, 0.01, [0, 0.085, 0.17], 8, [PI / 2, 0, 0]);
      return true;
    case 'gato-chefe-dormindo': // Tama enrolada dormindo: branca com manchas, quepe vermelho, crachá, olhos fechados
      m.bolha('liso', '#f4efe6', 0.2, [0, 0.12, 0], [1.2, 0.65, 1], 1);
      m.bolha('liso', '#e08a3c', 0.11, [0.1, 0.17, 0.02], [1, 0.6, 1], 0); m.bolha('liso', '#2a2420', 0.09, [-0.12, 0.12, -0.04], [1, 0.6, 1], 0);
      m.bolha('liso', '#f4efe6', 0.12, [0, 0.1, 0.19], [1, 0.8, 0.9], 1);
      for (const x of [-0.05, 0.05]) m.caixa('liso', '#222222', [0.045, 0.01, 0.01], [x, 0.12, 0.3]);
      m.bolha('liso', '#e8a0a0', 0.014, [0, 0.09, 0.31], [1, 0.7, 0.6], 0);
      m.cil('tecido', '#c7362c', 0.07, 0.07, 0.05, [0, 0.23, 0.18], 12); m.cil('liso', '#e0b53a', 0.072, 0.072, 0.012, [0, 0.205, 0.18], 12);
      m.caixa('liso', '#e0b53a', [0.05, 0.03, 0.01], [0, 0.12, 0.2]);
      m.toro('liso', '#e08a3c', 0.14, 0.035, [0, 0.04, -0.05], [PI / 2, 0, 0], PI * 1.5, 10);
      return true;
    case 'frasco':
      m.cil('vidro-luz', '#ff9a2e', 0.05, 0.05, 0.1, [0, 0.06, 0], 12); m.cil('liso', '#cfe6ee', 0.018, 0.05, 0.06, [0, 0.14, 0], 10); m.cil('liso', '#cfe6ee', 0.018, 0.018, 0.04, [0, 0.19, 0], 8);
      return true;
    // ── natureza ──
    case 'arvore': arvore(m, v); return true;
    case 'pinheiro': pinheiro(m, v); return true;
    case 'arbusto':
      m.bolha('folha', '#5a9e38', 0.62, [0, 0.5, 0], [1.1, 0.85, 1.1], 1); m.bolha('folha', '#6fb843', 0.45, [0.35, 0.65, 0.2], [1, 0.9, 1], 1);
      if (v() < 0.5) for (let i = 0; i < 4; i++) m.bolha('liso', ['#f3a9bb', '#f7f3e8', '#f4d24a'][Math.floor(v() * 3)], 0.06, [Math.cos(i * 1.7) * 0.55, 0.6 + v() * 0.3, Math.sin(i * 1.7) * 0.55], [1, 1, 1], 0);
      return true;
    // ── construções ──
    case 'casa': {
      const k = v(); casaBase(m, { w: 8, d: 6.5, hw: 5, hr: 2.2, andares: 2, mat: k < 0.25 ? 'tijolo' : 'reboco', parede: PAREDES[Math.floor(v() * PAREDES.length)], telhado: TELHADOS[Math.floor(v() * TELHADOS.length)], venez: VENEZIANAS[Math.floor(v() * VENEZIANAS.length)], chamine: true, v });
      return true;
    }
    case 'casa-alta':
      casaBase(m, { w: 7, d: 6.5, hw: 7.4, hr: 2.4, andares: 3, mat: 'reboco', parede: PAREDES[Math.floor(v() * PAREDES.length)], telhado: TELHADOS[Math.floor(v() * TELHADOS.length)], venez: VENEZIANAS[Math.floor(v() * VENEZIANAS.length)], chamine: true, v });
      return true;
    case 'chale': {
      casaBase(m, { w: 7.5, d: 6, hw: 3.2, hr: 2.8, andares: 1, mat: 'madeira', parede: ['#c98a52', '#9fc0d4', '#e0b264', '#d68a5c'][Math.floor(v() * 4)], telhado: TELHADOS[Math.floor(v() * TELHADOS.length)], venez: VENEZIANAS[Math.floor(v() * VENEZIANAS.length)], chamine: v() < 0.7, v });
      // varanda
      m.caixa('madeira', '#b98250', [7.5, 0.2, 1.0], [0, 0.1, 3.5]);
      for (const x of [-3.5, -1.2, 1.2, 3.5]) m.caixa('madeira', '#f2eadb', [0.14, 2.5, 0.14], [x, 1.35, 3.85]);
      m.caixa('telhado', '#8a5a3c', [7.9, 0.12, 1.3], [0, 2.65, 3.55], [0.22, 0, 0]);
      return true;
    }
    case 'igreja': {
      const branco = '#f3ece0', tel = '#5e6b80';
      m.caixa('reboco', branco, [10, 9 + 1.2, 17], [0, 4.5 - 0.6, -1.5]); m.caixa('pedra', '#c9bca8', [10.1, 1.6, 17.1], [0, -0.4, -1.5]);
      m.empena('reboco', branco, 17, 10, 3, [0, 9, -1.5], PI / 2);
      m.telhado('telhado', tel, 17.6, 10.8, 3.15, [0, 8.9, -1.5], PI / 2);
      for (const x of [-5, 5]) for (let i = 0; i < 4; i++) { const z = -8 + i * 3.6; janelaAlta(m, x, z, x > 0 ? PI / 2 : -PI / 2); }
      // torre na frente
      m.caixa('reboco', branco, [4.8, 13 + 1.2, 4.8], [0, 6.5 - 0.6, 7.5]); m.caixa('pedra', '#c9bca8', [4.9, 1.6, 4.9], [0, -0.4, 7.5]);
      m.caixa('liso', '#e9e0cf', [5.1, 0.3, 5.1], [0, 10.4, 7.5]); m.caixa('liso', '#e9e0cf', [5.2, 0.35, 5.2], [0, 13.0, 7.5]);
      for (const a of [0, PI / 2, PI, -PI / 2]) {
        const c = Math.cos(a), s = Math.sin(a);
        m.caixa('liso', '#3b3550', [1.4, 1.9, 0.1], [s * 2.42, 11.7, 7.5 + c * 2.42], [0, a, 0]);          // vão do sino
        janelaAlta(m, s * 2.4, 7.5 + c * 2.4, a, 5.2, 1.0, 2.0);
      }
      m.cil('metal', '#d8b04a', 0.3, 0.55, 0.7, [0, 11.5, 7.5], 10);
      m.cil('telhado', tel, 0, 3.6, 3.8, [0, 15.1, 7.5], 4, [0, PI / 4, 0]);
      m.cil('metal', '#d8b04a', 0.05, 0.05, 0.9, [0, 17.3, 7.5], 6); m.caixa('metal', '#d8b04a', [0.5, 0.07, 0.07], [0, 17.4, 7.5]);
      porta(m, 0, 9.9, 0, 1.8, 3.2, '#7a3a2a');
      m.cil('janela', '#7f92d6', 0.7, 0.7, 0.1, [0, 7.6, 9.95], 16, [PI / 2, 0, 0]); m.toro('liso', '#f4eee2', 0.72, 0.08, [0, 7.6, 10.0], [0, 0, 0], PI * 2, 16);
      return true;
    }
    case 'celeiro': {
      const verm = '#b84a3a';
      m.caixa('madeira', verm, [9, 5.2 + 1.2, 12], [0, 2.6 - 0.6, 0]); m.caixa('pedra', '#b7aa98', [9.1, 1.4, 12.1], [0, -0.5, 0]);
      m.empena('madeira', verm, 9, 12, 2.6, [0, 5.2, 0], PI / 2); m.telhado('telhado', '#5e6b80', 12.6, 9.8, 2.75, [0, 5.1, 0], PI / 2);
      m.caixa('madeira', '#8a3a2e', [3.4, 3.6, 0.1], [0, 1.8, 6.03]);
      for (const r of [0.81, -0.81]) m.caixa('liso', '#f4eee2', [0.14, 4.6, 0.05], [0, 1.8, 6.1], [0, 0, r]);
      for (const [w, h, x, y] of [[3.6, 0.16, 0, 3.66], [3.6, 0.16, 0, 0.08], [0.16, 3.6, -1.75, 1.8], [0.16, 3.6, 1.75, 1.8]] as const) m.caixa('liso', '#f4eee2', [w, h, 0.06], [x, y, 6.08]);
      m.caixa('janela-escura', '#3b3550', [1.4, 1.4, 0.06], [0, 6.0, 6.02]); m.caixa('liso', '#f4eee2', [1.6, 0.12, 0.08], [0, 6.75, 6.04]);
      return true;
    }
    case 'armazem':
      casaBase(m, { w: 12, d: 10, hw: 6, hr: 2.0, andares: 2, mat: 'tijolo', parede: '#c47a5a', telhado: '#5e6b80', venez: '#2f7d7a', chamine: false, v });
      m.caixa('madeira', '#6e4a2e', [3.2, 3.4, 0.1], [3.4, 1.7, 5.04]);
      m.caixa('liso', '#f4eee2', [6, 0.7, 0.08], [0, 5.2, 5.06]);
      return true;
    case 'galpao':
      m.caixa('madeira', '#a8743f', [6, 3.4 + 1, 5], [0, 1.7 - 0.5, 0]);
      m.caixa('metal', '#8d97a8', [6.6, 0.1, 5.8], [0, 3.85, 0], [0.18, 0, 0]);
      m.caixa('madeira', '#6e4a2e', [2.2, 2.6, 0.08], [-1, 1.3, 2.52]);
      janela(m, 1.7, 2.0, 2.5, 0, 0.9, 0.8, '#2f7d7a', false);
      return true;
    case 'poco':
      m.cil('pedra', PEDRA, 0.85, 0.9, 0.85, [0, 0.42, 0], 12); m.cil('liso', '#2a3a5a', 0.68, 0.68, 0.02, [0, 0.8, 0], 12);
      m.toro('pedra', '#bfb2a0', 0.78, 0.1, [0, 0.86, 0], [PI / 2, 0, 0], PI * 2, 14);
      for (const x of [-0.75, 0.75]) m.caixa('madeira', '#8e5f34', [0.12, 1.6, 0.12], [x, 1.6, 0]);
      m.cil('madeira', '#7a4a2a', 0.06, 0.06, 1.5, [0, 2.0, 0], 8, [0, 0, PI / 2]);
      m.telhado('telhado', '#b8553a', 1.9, 1.7, 0.55, [0, 2.35, 0]); m.empena('madeira', '#a8743f', 1.6, 1.4, 0.4, [0, 2.38, 0]);
      m.cil('madeira', '#b07a44', 0.13, 0.11, 0.22, [0.2, 1.4, 0], 10); m.cil('madeira', '#d9c9a0', 0.014, 0.014, 0.5, [0.2, 1.75, 0], 5); m.toro('metal', FERRO, 0.11, 0.012, [0.2, 1.51, 0], [0, 0, 0], PI, 8);
      return true;
    case 'fonte':
      m.cil('pedra', PEDRA, 1.8, 1.85, 0.55, [0, 0.27, 0], 16); m.cil('agua-parada', '#4aa8c8', 1.62, 1.62, 0.02, [0, 0.5, 0], 16);
      m.cil('pedra', '#bfb2a0', 0.3, 0.38, 1.3, [0, 1.1, 0], 10); m.cil('pedra', PEDRA, 0.75, 0.3, 0.3, [0, 1.75, 0], 12);
      m.cil('agua-parada', '#6cc0dc', 0.66, 0.66, 0.02, [0, 1.9, 0], 12); m.cil('pedra', '#bfb2a0', 0.1, 0.16, 0.4, [0, 2.05, 0], 8);
      return true;
    case 'entrada-mina':
      for (const x of [-1.9, 1.9]) m.caixa('madeira', '#7a5236', [0.32, 4.2, 0.32], [x, 2.0, 0.6]);
      m.caixa('madeira', '#7a5236', [4.6, 0.4, 0.4], [0, 4.0, 0.6]);
      m.caixa('liso', '#4a3434', [3.5, 3.8, 0.4], [0, 1.9, -0.2]);
      for (const x of [-0.9, 0.9]) m.caixa('madeira', '#6e4a30', [0.22, 3.6, 0.22], [x * 1.6, 1.8, -0.05]);
      for (const x of [-1.9, 1.9]) { m.cil('vidro-luz', '#ffd9a0', 0.07, 0.08, 0.2, [x, 2.7, 0.86], 8); m.cil('metal', '#3d4250', 0.02, 0.09, 0.07, [x, 2.84, 0.86], 8); }
      m.caixa('madeira', '#d9a560', [1.6, 0.45, 0.06], [0, 4.5, 0.82]);
      m.caixa('liso', '#5a3a22', [1.2, 0.06, 0.01], [0, 4.52, 0.86]);
      return true;
    case 'porta-ferro-aberta':   // batente, vão iluminado e a folha aberta para fora
      m.caixa('vidro-luz', '#ffe2a0', [1.3, 2.5, 0.05], [0, 1.25, 0]);
      for (const x of [-0.78, 0.78]) m.caixa('madeira', '#5a3a26', [0.26, 2.7, 0.4], [x, 1.35, 0]);
      m.caixa('madeira', '#5a3a26', [1.82, 0.26, 0.4], [0, 2.63, 0]);
      m.caixa('metal', '#59658a', [0.12, 2.45, 1.2], [0.95, 1.23, 0.72], [0, 0.45, 0]);
      m.cil('metal', '#d8b04a', 0.06, 0.06, 0.1, [1.08, 1.15, 1.1], 8, [0, 0, Math.PI / 2]);
      return true;
    case 'escora':
      for (const x of [-1.45, 1.45]) m.caixa('madeira', '#7a5236', [0.26, 3, 0.26], [x, 1.5, 0]);
      m.caixa('madeira', '#7a5236', [3.3, 0.3, 0.3], [0, 2.9, 0]);
      m.cil('vidro-luz', '#ffd9a0', 0.06, 0.07, 0.17, [1.2, 2.5, 0.2], 8);
      return true;
  }
  return false;
}


function placaTexto(m: Montador, txt: string, corFundo: string) {
  const px = 0.07, larg = 5 * px + 0.1, w = txt.length * larg + 0.3;
  for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) m.caixa('madeira', '#6a4a2c', [0.1, 2.1, 0.1], [x, 1.05, 0]);
  m.caixa('liso', corFundo, [w, 0.75, 0.06], [0, 2.1, 0]); m.caixa('liso', '#f4f1e6', [w - 0.1, 0.03, 0.065], [0, 2.46, 0]); m.caixa('liso', '#f4f1e6', [w - 0.1, 0.03, 0.065], [0, 1.74, 0]);
  txt.split('').forEach((ch, i) => {
    const g = FONTE_PX[ch]; if (!g) return;
    const x0 = -w / 2 + 0.15 + i * larg + 0.05;
    g.forEach((linha, r) => linha.split('').forEach((c, k) => { if (c === '#') m.caixa('liso', '#fffdf2', [px, px, 0.02], [x0 + k * px, 2.1 + 0.245 - r * px, 0.04]); }));
  });
}
function plataforma(m: Montador) {
  m.caixa('liso', '#8f8f94', [9, 0.35, 2.6], [0, 0.175, 0]); m.caixa('liso', '#f2c230', [9, 0.02, 0.18], [0, 0.36, 1.15]);
  for (const x of [-3.8, 3.8]) m.caixa('madeira', '#6a4a2c', [0.14, 2.6, 0.14], [x, 1.65, -0.8]);
  m.caixa('madeira', '#b8553a', [9, 0.12, 1.5], [0, 3.0, -0.8]);
  m.caixa('madeira', '#8e5f34', [1.6, 0.08, 0.5], [-1.6, 0.6, -0.9]); for (const x of [-2.3, -0.9]) m.caixa('madeira', '#6a4a2c', [0.08, 0.3, 0.4], [x, 0.4, -0.9]);
}
function janelaAlta(m: Montador, x: number, z: number, ry: number, y = 4.6, w = 1.2, h = 3.2) {
  const c = Math.cos(ry), s = Math.sin(ry);
  m.caixa('janela', '#7f92d6', [w, h, 0.06], [x + s * 0.03, y, z + c * 0.03], [0, ry, 0]);
  m.cil('janela', '#7f92d6', w / 2, w / 2, 0.06, [x + s * 0.03, y + h / 2, z + c * 0.03], 12, [PI / 2, ry, 0]);
  m.caixa('liso', '#e9e0cf', [w + 0.3, 0.12, 0.25], [x + s * 0.08, y - h / 2 - 0.08, z + c * 0.08], [0, ry, 0]);
}

/** casco de barco: meia esfera de baixo, achatada nas pontas */
function casco(dentro = false) {
  const g = new THREE.SphereGeometry(1, 14, 7, 0, PI * 2, PI / 2, PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setX(i, p.getX(i) * (1 - 0.35 * z * z)); }
  if (dentro) { const ix = g.index!; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } g.computeVertexNormals(); }
  return g;
}
function vela() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, -3.4, 0, 5.4, 0, 0, 0, 0, 0, 5.4, 0, 0, 0, -3.4], 3));
  g.computeVertexNormals(); return g;
}
