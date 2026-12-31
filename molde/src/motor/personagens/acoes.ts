// Ações (puras): chaves de pose em segundos relativos à PALAVRA da ação, com antecipação e assentamento.
import type { PlanoPersonagem } from '../nucleo/tipos';
import { lerp, sss } from '../nucleo/util';
import { ACOES, type Braco, type PoseParcial } from './catalogo';

/** canais extras das ações (além da pose) */
export interface CanaisAcao extends PoseParcial {
  pulo?: number;      // altura do pulo (HH)
  giro?: number;      // rotação do corpo inteiro (queda), rad (+ = cai de costas)
  senta?: number;     // 0..1
  chute?: number;     // 0..1 (pé direito à frente e para cima)
  maoMundo?: number;  // 0..1 peso do alvo em coordenadas do mundo (encosta-tocha, entrega, bate)
  treme?: number;     // amplitude do tremor
}
type Chave = [number, CanaisAcao];
const B = (p: number, a: number, c: number, f = 0): Braco => ({ p, a, c, f });

const ciclo = (n: number, passo: number, ini: number, f: (i: number) => Chave[]) => { const r: Chave[] = []; for (let i = 0; i < n; i++) r.push(...f(i).map(([d, c]) => [ini + i * passo + d, c] as Chave)); return r; };
const pulo = (bracos: CanaisAcao): Chave[] => [
  [-0.32, {}],
  [-0.08, { agacha: 0.3, incF: 0.18, dir: B(-0.5, 0.3, 0.4), esq: B(-0.5, 0.3, 0.4) }],
  [0.04, { agacha: -0.04, pulo: 0.05, ...bracos }],
  [0.28, { pulo: 0.7, ...bracos }],
  [0.52, { pulo: 0.04, ...bracos }],
  [0.6, { agacha: 0.28, incF: 0.12, dir: B(0.4, 0.5, 0.4), esq: B(0.4, 0.5, 0.4) }],
  [0.85, {}],
];

/** chaves de cada ação; o contato da tocha é EXATAMENTE em +0,12 s (o compilar acha a origem do fogo nesse quadro) */
export const CHAVES: Record<string, Chave[]> = {
  'encosta-tocha': [
    [-0.32, {}],
    [-0.14, { incF: -0.1, agacha: -0.02, cabF: -0.08, maoMundo: 0 }],
    [0.12, { incF: 0.5, agacha: 0.34, cabF: 0.22, incL: 0.04, maoMundo: 1 }],
    [0.62, { incF: 0.47, agacha: 0.32, cabF: 0.2, incL: 0.04, maoMundo: 1 }],
    [1.15, { maoMundo: 0 }],
  ],
  pega: [[-0.2, {}], [0.15, { agacha: 0.38, incF: 0.55, cabF: 0.2, dir: B(0.95, 0.2, 0.1) }], [0.42, { agacha: 0.36, incF: 0.5, cabF: 0.15, dir: B(0.9, 0.2, 0.3, 1) }], [0.9, {}]],
  solta: [[-0.05, {}], [0.15, { dir: B(0.95, 0.3, 0.2), cabF: 0.12 }], [0.6, {}]],
  entrega: [[-0.15, { incF: -0.04 }], [0.18, { dir: B(1.45, 0.15, 0.1), incF: 0.12, maoMundo: 1 }], [0.8, { dir: B(1.4, 0.15, 0.15), incF: 0.1, maoMundo: 1 }], [1.1, {}]],
  'da-na-boca': [[-0.3, {}], [0, { dir: B(1.6, 0.1, 0.2, 1), incF: 0.1, maoMundo: 1 }]],
  bate: [[-0.28, {}], [-0.06, { dir: B(0.6, 0.5, 2.2, 1), incF: -0.12, cabF: -0.05 }], [0.04, { dir: B(1.55, 0.1, 0, 1), incF: 0.22, maoMundo: 1 }], [0.3, { dir: B(1.45, 0.1, 0.1, 1), incF: 0.18, maoMundo: 1 }], [0.6, {}]],
  pula: pulo({ dir: B(2.5, 0.5, 0.2), esq: B(2.5, 0.5, 0.2) }),
  comemora: pulo({ dir: B(2.8, 0.25, 1.2, 1), esq: B(0.3, 0.6, 0.8, 1) }),
  cai: [[-0.15, {}], [0.0, { incF: -0.15, dir: B(1.6, 0.9, 0.3), esq: B(1.5, 1.0, 0.3), cabF: -0.2 }], [0.35, { giro: 1.5, dir: B(2.6, 0.6, 0.3), esq: B(2.4, 0.7, 0.3) }], [0.7, { giro: 1.45, dir: B(2.9, 0.5, 0.2), esq: B(2.8, 0.6, 0.2), cabF: 0.05 }]],
  tropeca: [[-0.05, {}], [0.15, { incF: 0.55, dir: B(1.9, 1.1, 0.3), esq: B(1.6, 1.2, 0.3), cabF: -0.25, agacha: 0.1 }], [0.45, { incF: -0.18, dir: B(1.2, 1.2, 0.4), esq: B(1.3, 1.1, 0.4), cabF: 0.1 }], [0.9, {}]],
  senta: [[-0.1, {}], [0.6, { senta: 1, dir: B(0.35, 0.2, 0.9), esq: B(0.35, 0.2, 0.9) }]],
  agacha: [[-0.1, {}], [0.4, { agacha: 0.45, incF: 0.32, cabF: -0.1, dir: B(0.7, 0.25, 0.6), esq: B(0.7, 0.25, 0.6) }]],
  levanta: [[-0.05, {}], [0.6, {}]],
  empurra: [[-0.22, { incF: -0.06 }], [0.15, { incF: 0.38, agacha: 0.12, dir: B(1.5, 0.15, 0.2), esq: B(1.5, 0.15, 0.2), cabF: 0.1 }], [0.8, { incF: 0.42, agacha: 0.14, dir: B(1.5, 0.15, 0.25), esq: B(1.5, 0.15, 0.25), cabF: 0.12 }], [1.0, {}]],
  puxa: [[-0.15, { incF: 0.22, dir: B(1.3, 0.1, 0.1, 1), esq: B(1.3, 0.1, 0.1, 1) }], [0.25, { incF: -0.3, agacha: 0.16, dir: B(1.2, 0.1, 1.3, 1), esq: B(1.2, 0.1, 1.3, 1), cabF: -0.1 }], [0.8, { incF: -0.34, agacha: 0.18, dir: B(1.2, 0.1, 1.35, 1), esq: B(1.2, 0.1, 1.35, 1) }], [1.0, {}]],
  cava: [[-0.15, {}], ...ciclo(3, 0.5, 0, () => [
    [0.0, { incF: 0.1, dir: B(0.7, 0.15, 1.5, 1), esq: B(0.9, 0.05, 1.7, 1) }],
    [0.22, { agacha: 0.22, incF: 0.5, dir: B(1.0, 0.1, 0.5, 1), esq: B(1.15, 0.05, 0.8, 1), cabF: 0.15 }],
  ]), [1.8, {}]],
  martela: [[-0.15, {}], ...ciclo(3, 0.42, 0, () => [
    [0.0, { dir: B(2.5, 0.2, 1.8, 1), incF: -0.05, cabF: 0.1 }],
    [0.14, { dir: B(1.1, 0.2, 0.3, 1), incF: 0.18, cabF: 0.2 }],
  ]), [1.5, {}]],
  joga: [[-0.32, {}], [-0.06, { dir: B(2.8, 0.3, 2.0, 1), incF: -0.15, cabF: -0.06 }], [0.1, { dir: B(1.4, 0.2, 0.0, 0), incF: 0.26 }], [0.48, { dir: B(1.3, 0.2, 0.1, 0), incF: 0.2 }], [0.8, {}]],
  chuta: [[-0.22, { incF: -0.1, dir: B(0.6, 0.9, 0.4), esq: B(0.6, 0.9, 0.4) }], [0.06, { chute: 1, incF: -0.18, dir: B(0.9, 1.0, 0.3), esq: B(0.5, 1.0, 0.3) }], [0.35, { chute: 0.25, incF: -0.05 }], [0.7, {}]],
  // danças: laço de 48 s; cada variante tem o próprio compasso para o grupo não ficar sincronizado
  danca: [[-0.1, {}], ...ciclo(60, 0.8, 0.1, () => [
    [0.0, { agacha: 0.2, incL: 0.16, cabL: -0.16, dir: B(2.6, 0.5, 0.5), esq: B(0.5, 0.9, 1.2) }],
    [0.2, { pulo: 0.22, dir: B(2.2, 0.7, 0.6), esq: B(1.2, 0.8, 0.9) }],
    [0.4, { agacha: 0.2, incL: -0.16, cabL: 0.16, dir: B(0.5, 0.9, 1.2), esq: B(2.6, 0.5, 0.5) }],
    [0.6, { pulo: 0.22, dir: B(1.2, 0.8, 0.9), esq: B(2.2, 0.7, 0.6) }],
  ]), [48.2, {}]],
  'danca-chute': [[-0.1, {}], ...ciclo(53, 0.9, 0.1, () => [
    [0.0, { agacha: 0.22, incF: 0.12, dir: B(0.8, 0.9, 1.6, 1), esq: B(0.8, 0.9, 1.6, 1) }],
    [0.25, { chute: 0.9, incF: -0.16, dir: B(1.4, 1.1, 0.3), esq: B(1.4, 1.1, 0.3) }],
    [0.5, { agacha: 0.24, incL: 0.14, dir: B(0.9, 0.7, 1.7, 1), esq: B(0.9, 0.7, 1.7, 1) }],
    [0.72, { pulo: 0.3, incL: -0.1, dir: B(2.3, 0.6, 0.5), esq: B(2.3, 0.6, 0.5) }],
  ]), [48.2, {}]],
  'danca-giro': [[-0.1, {}], ...ciclo(46, 1.04, 0.1, () => [
    [0.0, { incL: 0.24, cabL: 0.2, agacha: 0.08, dir: B(2.7, 0.3, 0.6), esq: B(2.5, 0.7, 0.2) }],
    [0.26, { incF: 0.14, agacha: 0.24, dir: B(2.3, 0.9, 0.4), esq: B(2.3, 0.9, 0.4) }],
    [0.52, { incL: -0.24, cabL: -0.2, agacha: 0.08, dir: B(2.5, 0.7, 0.2), esq: B(2.7, 0.3, 0.6) }],
    [0.78, { incF: -0.12, pulo: 0.12, dir: B(2.8, 0.5, 0.3), esq: B(2.8, 0.5, 0.3) }],
  ]), [48.2, {}]],
  treme: [[-0.05, {}], [0.15, { treme: 1, ombros: 0.06, dir: B(0.9, -0.2, 2.2, 1), esq: B(0.9, -0.2, 2.2, 1), agacha: 0.06 }], [1.0, { treme: 1, ombros: 0.06, dir: B(0.9, -0.2, 2.2, 1), esq: B(0.9, -0.2, 2.2, 1), agacha: 0.06 }], [1.2, {}]],
};

const CAMPOS = ['agacha', 'incF', 'incL', 'cabF', 'cabL', 'cabGiro', 'peito', 'ombros', 'pernas', 'pulo', 'giro', 'senta', 'chute', 'maoMundo', 'treme'] as const;
export interface AcaoAtiva { nome: string; t: number; alvo?: string; alvoPos?: [number, number, number]; c: CanaisAcao; pesoBraco: { dir: number; esq: number } }

/** interpola as chaves; braço ausente numa chave = braço do corpo (peso 0) */
export function avaliarChaves(ch: Chave[], dt: number): { c: CanaisAcao; pesoBraco: { dir: number; esq: number } } {
  const c: CanaisAcao = {}; const pesoBraco = { dir: 0, esq: 0 };
  if (!ch.length) return { c, pesoBraco };
  let i = 0; while (i < ch.length - 1 && ch[i + 1][0] <= dt) i++;
  const [ta, A] = ch[i]; const [tb, Bk] = ch[Math.min(i + 1, ch.length - 1)];
  const u = dt <= ta ? 0 : tb === ta ? 1 : sss(0, 1, (dt - ta) / (tb - ta));
  const uu = dt < ch[0][0] ? -1 : u;
  if (uu < 0) return { c, pesoBraco };
  for (const k of CAMPOS) { const a = A[k] ?? 0, b = Bk[k] ?? 0; if (a || b) c[k] = lerp(a, b, u); }
  for (const m of ['dir', 'esq'] as const) {
    const a = A[m], b = Bk[m];
    if (!a && !b) continue;
    const ref = a ?? b!; const fim = b ?? a!;
    pesoBraco[m] = lerp(a ? 1 : 0, b ? 1 : 0, u);
    c[m] = { p: lerp(ref.p, fim.p, u), a: lerp(ref.a, fim.a, u), c: lerp(ref.c, fim.c, u), f: lerp(ref.f ?? 0, fim.f ?? 0, u), b: lerp(ref.b ?? ref.a * 0.8, fim.b ?? fim.a * 0.8, u) };
  }
  return { c, pesoBraco };
}

const durAcao = (n: string) => (ACOES as Record<string, { dur: number; persiste?: boolean }>)[n];
const PERSISTE = new Set(['cai', 'senta', 'agacha', 'da-na-boca']);

/** ação ativa em t (a mais recente cuja antecipação começou). Ações que persistem ficam até "levanta". */
export function acaoEm(pp: PlanoPersonagem, t: number): AcaoAtiva | null {
  let achada: PlanoPersonagem['acoes'][number] | null = null; let persistente: PlanoPersonagem['acoes'][number] | null = null;
  for (const a of pp.acoes) {
    if (a.acao === 'anda' || a.acao === 'corre' || a.acao === 'salta' || !CHAVES[a.acao]) continue;
    if (a.fim != null && t >= a.fim) { if (persistente === a) persistente = null; continue; }
    if (a.ini != null && t < a.ini) continue;
    const ch = CHAVES[a.acao];
    if (a.t + ch[0][0] > t) break;
    if (achada?.acao === 'levanta') persistente = null;   // já levantou: a queda antiga não volta depois de outra ação
    achada = a;
    if (PERSISTE.has(a.acao)) persistente = a; else if (a.acao === 'levanta') { /* mantém a persistente para a volta */ }
  }
  if (!achada) return null;
  const ch = CHAVES[achada.acao]; const dt = t - achada.t;
  if (achada.acao === 'levanta') {
    // volta da última postura persistente (sentado/caído/agachado) para o corpo base
    if (!persistente || persistente.t > achada.t) return null;
    const ultimo = CHAVES[persistente.acao].at(-1)!;
    const k = 1 - sss(0, 1, dt / (durAcao('levanta')?.dur ?? 0.6));
    if (k <= 0) return null;
    const base = avaliarChaves([[0, ultimo[1]]], 0);
    // antecipação: inclina para a frente ao levantar
    const c: CanaisAcao = {};
    for (const [n, v] of Object.entries(base.c)) if (typeof v === 'number') (c as Record<string, number>)[n] = v * k;
    for (const m of ['dir', 'esq'] as const) if (base.c[m]) c[m] = base.c[m];
    c.incF = (c.incF ?? 0) + 0.35 * Math.sin(Math.PI * (1 - k));
    return { nome: 'levanta', t: achada.t, c, pesoBraco: { dir: base.pesoBraco.dir * k, esq: base.pesoBraco.esq * k } };
  }
  const fim = ch.at(-1)![0];
  if (!PERSISTE.has(achada.acao) && dt > fim) {
    // depois do fim, uma persistente anterior continua valendo (ex.: sentado e bate)
    if (persistente && persistente !== achada) { const r = avaliarChaves(CHAVES[persistente.acao], 1e3); return { nome: persistente.acao, t: persistente.t, alvo: persistente.alvo, alvoPos: persistente.alvoPos, ...r }; }
    return null;
  }
  const r = avaliarChaves(ch, dt);
  return { nome: achada.acao, t: achada.t, alvo: achada.alvo, alvoPos: achada.alvoPos, ...r };
}
