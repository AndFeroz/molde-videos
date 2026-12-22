// FOGO COMO SISTEMA (puro, roda no Node). Pré-cálculo no compilar: tempo de chegada da frente em cada célula de
// combustível (Dijkstra com vários focos; quem chega primeiro queima e BLOQUEIA o outro fogo — é assim que o
// contrafogo para o incêndio). Depois, tudo o que se vê num quadro é função pura de t (chamasEm, queimaEm,
// celulasAcesas): nada se acumula entre quadros, então o Remotion pode desenhar fora de ordem.
//
// Regras do nosso mundo que este arquivo garante:
//  - o fogo nasce PEQUENO exatamente na origem (ponta da tocha/marca) e só depois se espalha;
//  - só anda por célula com combustível (sem combustível = parede);
//  - a base da chama fica SEMPRE no topo do que queima (nunca "pega de baixo");
//  - atrás da frente o chão fica queimado (queimaEm → 1), quem desenha o chão é o mundo.
import type { Chama, DefFogo, FogoPlano, Lugar, Vec2, Vec3 } from '../nucleo/tipos';
import { clamp, rnd } from '../nucleo/util';

export const NUNCA = 1e9;
export const QUEIMA_S = 4.5;      // tempo que uma célula fica em chamas
const CRESCE_S = 3.0;             // o fogo nasce pequeno: escala sobe nesse tempo depois da ignição
/** as chamas baixam juntas neste tempo antes de `apaga` */
export const APAGA_S = 1.6;
const SEMENTE_S = 1.4;            // a chaminha da origem (ponta da tocha) vive esse tempo
/** folga entre o topo do combustível e a base da chama (m): a base nunca fica enterrada no trigo */
export const FOLGA_BASE = 0.04;

function dentro(p: Vec2, poly: Vec2[]) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < (xj - xi) * (p[1] - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}

class Heap { // min-heap simples (tempo, índice)
  a: [number, number][] = [];
  push(x: [number, number]) { const a = this.a; a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a; const top = a[0]; const last = a.pop()!; if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && a[l][0] < a[m][0]) m = l; if (r < a.length && a[r][0] < a[m][0]) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return top; }
  get size() { return this.a.length; }
}

export function simularFogo(L: Lugar, defs: DefFogo[], _fim: number): FogoPlano {
  const polys = L.combustiveis;
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const c of polys) for (const [x, z] of c.poligono) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
  for (const d of defs) if (d.origem.pos) { x0 = Math.min(x0, d.origem.pos[0] - 2); x1 = Math.max(x1, d.origem.pos[0] + 2); z0 = Math.min(z0, d.origem.pos[2] - 2); z1 = Math.max(z1, d.origem.pos[2] + 2); }
  if (!isFinite(x0)) { x0 = -1; z0 = -1; x1 = 1; z1 = 1; }
  const passo = Math.max(0.5, Math.max(x1 - x0, z1 - z0) / 240);
  const nx = Math.ceil((x1 - x0) / passo) + 1, nz = Math.ceil((z1 - z0) / passo) + 1;
  const N = nx * nz;
  const altura = new Array<number>(N).fill(0);
  for (let iz = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++) {
    const p: Vec2 = [x0 + (ix + 0.5) * passo, z0 + (iz + 0.5) * passo];
    for (const c of polys) if (dentro(p, c.poligono)) { altura[iz * nx + ix] = c.altura; break; }
  }
  const cel = (x: number, z: number) => { const ix = Math.floor((x - x0) / passo), iz = Math.floor((z - z0) / passo); return ix < 0 || iz < 0 || ix >= nx || iz >= nz ? -1 : iz * nx + ix; };
  const centro = (i: number): Vec2 => [x0 + ((i % nx) + 0.5) * passo, z0 + (Math.floor(i / nx) + 0.5) * passo];
  /** célula com combustível mais perto de (x,z), até r metros */
  const maisPerto = (x: number, z: number, r: number) => {
    let best = -1, bd = Infinity; const k = Math.ceil(r / passo); const c = cel(x, z);
    if (c >= 0 && altura[c]) return c; // o ponto já está numa célula com combustível: é ela
    const cx = c < 0 ? Math.floor((x - x0) / passo) : c % nx, cz = c < 0 ? Math.floor((z - z0) / passo) : Math.floor(c / nx);
    for (let dz = -k; dz <= k; dz++) for (let dx = -k; dx <= k; dx++) {
      const ix = cx + dx, iz = cz + dz; if (ix < 0 || iz < 0 || ix >= nx || iz >= nz) continue;
      const i = iz * nx + ix; if (!altura[i]) continue;
      const [px, pz] = centro(i); const d = Math.hypot(px - x, pz - z); if (d < bd && d <= r) { bd = d; best = i; }
    }
    return best;
  };
  const viz = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  // irregularidade fixa por célula (0,8..1,25): a frente fica com "dedos" em vez de um octógono perfeito
  const irregular = (j: number) => 0.8 + 0.45 * rnd(j * 3.17 + 0.5);
  const custo = (d: DefFogo, i: number, j: number, escala: number) => {
    const [ax, az] = centro(i), [bx, bz] = centro(j);
    const dx = bx - ax, dz = bz - az, dist = Math.hypot(dx, dz);
    const vento = (d.vento[0] * dx + d.vento[1] * dz) / dist;             // -|w|..|w|
    const sobe = (L.altura(bx, bz) - L.altura(ax, az)) / dist;           // fogo corre morro acima
    const v = d.velocidade * irregular(j) * clamp(1 + 1.6 * vento + 1.5 * Math.max(0, sobe) - 0.6 * Math.max(0, -sobe), 0.12, 4);
    return dist / v * escala;
  };
  const dijkstra = (fontes: { i: number; t: number; d: number }[], escala: number[]) => {
    const T = new Array<number>(N).fill(NUNCA), F = new Array<number>(N).fill(-1); const h = new Heap();
    for (const f of fontes) if (f.i >= 0 && f.t < T[f.i]) { T[f.i] = f.t; F[f.i] = f.d; h.push([f.t, f.i]); }
    while (h.size) {
      const [t, i] = h.pop(); if (t > T[i]) continue;
      const ix = i % nx, iz = Math.floor(i / nx);
      for (const [dx, dz] of viz) {
        const jx = ix + dx, jz = iz + dz; if (jx < 0 || jz < 0 || jx >= nx || jz >= nz) continue;
        const j = jz * nx + jx; if (!altura[j]) continue;
        const tj = t + custo(defs[F[i]], i, j, escala[F[i]]);
        if (tj < T[j]) { T[j] = tj; F[j] = F[i]; h.push([tj, j]); }
      }
    }
    return { T, F };
  };
  const origens = defs.map(d => d.origem.pos ? maisPerto(d.origem.pos[0], d.origem.pos[2], 2.5) : -1);
  // calibração: cada fogo sozinho, para acertar "chega em <marca> na <palavra>"
  const escala = defs.map(() => 1);
  defs.forEach((d, k) => {
    if (!d.chega || origens[k] < 0) return;
    const { T } = dijkstra([{ i: origens[k], t: 0, d: k }], defs.map(() => 1));
    const alvo = maisPerto(d.chega.pos[0], d.chega.pos[1], 30);
    if (alvo >= 0 && T[alvo] < NUNCA && T[alvo] > 0) escala[k] = Math.max(0.05, (d.chega.t - d.t0) / T[alvo]);
  });
  const fontes = defs.map((d, k) => ({ i: origens[k], t: d.t0, d: k }));
  // linha acesa aos poucos para os dois lados da origem (contrafogo de verdade é riscado assim)
  defs.forEach((d, k) => {
    if (!d.faixa || !d.origem.pos || origens[k] < 0) return;
    for (let m = passo; m <= d.faixa.ate; m += passo) for (const s of [-1, 1]) {
      const i = maisPerto(d.origem.pos[0] + s * m, d.origem.pos[2], 2.5);
      if (i >= 0) fontes.push({ i, t: d.t0 + m / d.faixa.ate * d.faixa.em, d: k });
    }
  });
  const { T, F } = dijkstra(fontes, escala);
  // arrancada final: remapeia os tempos (monótono, quem queima e quem bloqueia não muda). Perto do choque a frente anda 3× mais rápido
  const ARRANCA = 3;
  for (let i = 0; i < N; i++) {
    const d = defs[F[i]]; const g = d?.chega; if (!g?.corre || T[i] >= NUNCA) continue;
    const antes = g.t - g.corre * ARRANCA, depois = g.t - g.corre;
    if (antes <= d.t0) continue;
    if (T[i] > antes && T[i] < g.t) T[i] = g.t - (g.t - T[i]) / ARRANCA;
    else if (T[i] > d.t0 && T[i] <= antes) T[i] = d.t0 + (T[i] - d.t0) * (depois - d.t0) / (antes - d.t0);
  }
  const defsOut = defs.map((d, k) => ({ ...d, velocidade: d.velocidade / escala[k], origem: origens[k] >= 0 ? d.origem : { ...d.origem, pos: undefined } }));
  return { grade: { x0, z0, passo, nx, nz }, chegada: T, fonte: F, altura, queima: QUEIMA_S, defs: defsOut };
}

/** índice da célula de (x, z) na grade do fogo, ou -1 */
export function celulaEm(f: FogoPlano, x: number, z: number): number {
  const { x0, z0, passo, nx, nz } = f.grade;
  const ix = Math.floor((x - x0) / passo), iz = Math.floor((z - z0) / passo);
  return ix < 0 || iz < 0 || ix >= nx || iz >= nz ? -1 : iz * nx + ix;
}

/** 0 = intacto, (0,1) = em chamas, 1 = queimado. Para o mundo escurecer o chão e sumir com o trigo. */
export function queimaEm(f: FogoPlano, x: number, z: number, t: number): number {
  const i = celulaEm(f, x, z); if (i < 0) return 0;
  const c = f.chegada[i]; if (c >= NUNCA || t < c) return 0;
  return clamp((t - c) / f.queima, 0.001, 1);
}

/** posição (x, z) de uma célula, com um desvio fixo dentro dela (as chamas não ficam em fileira) */
export function posCelula(f: FogoPlano, i: number, k = 0): Vec2 {
  const { x0, z0, passo, nx } = f.grade;
  return [x0 + ((i % nx) + 0.15 + 0.7 * rnd(i + k * 13.1)) * passo, z0 + (Math.floor(i / nx) + 0.15 + 0.7 * rnd(i + 7 + k * 5.3)) * passo];
}

/** topo do combustível na célula i (onde a base da chama fica) */
export function topoCelula(f: FogoPlano, L: Lugar, i: number, x: number, z: number): number {
  return L.altura(x, z) + f.altura[i] + FOLGA_BASE;
}

/** quanto o fogo `d` já cresceu desde a ignição (0,18..1) — o fogo inteiro começa pequeno */
export function crescimento(d: DefFogo, t: number) { return clamp((t - d.t0) / CRESCE_S, 0.18, 1); }

/** chama da origem: nasce no ponto EXATO (ponta da tocha), minúscula, cresce e passa o bastão para as células */
export function sementeEm(f: FogoPlano, L: Lugar, k: number, t: number): Chama | null {
  const d = f.defs[k]; const o = d.origem.pos; if (!o) return null;
  const a = t - d.t0; if (a < 0 || a > SEMENTE_S) return null;
  const i = celulaEm(f, o[0], o[2]);
  const topo = i >= 0 && f.altura[i] ? topoCelula(f, L, i, o[0], o[2]) : L.altura(o[0], o[2]) + FOLGA_BASE;
  const cresce = clamp(a / 0.5) ** 0.7, some = 1 - clamp((a - SEMENTE_S * 0.6) / (SEMENTE_S * 0.4));
  const tam = (0.04 + 0.08 * cresce) * Math.min(1.5, d.escala) * some;
  if (tam < 0.03) return null;
  return { pos: [o[0], Math.max(o[1] - 0.02, topo), o[2]], tam, fase: rnd(k + 0.37), fonte: k };
}

/** chamas visíveis no instante t: base SEMPRE no topo do combustível, nascendo pequenas */
export function chamasEm(f: FogoPlano, L: Lugar, t: number, maxChamas = 900): Chama[] {
  const out: Chama[] = [];
  for (let k = 0; k < f.defs.length; k++) { const s = sementeEm(f, L, k, t); if (s) out.push(s); }
  const passo = f.grade.passo;
  for (let i = 0; i < f.chegada.length; i++) {
    const c = f.chegada[i]; if (c >= NUNCA || t < c || t > c + f.queima) continue;
    const d = f.defs[f.fonte[i]]; const idade = (t - c) / f.queima;
    const nasce = crescimento(d, t);
    const morre = d.apaga == null ? 1 : clamp((d.apaga + 0.35 * rnd(i + 5) - t) / APAGA_S); if (!morre) continue;
    // cresce rápido (~0,4 s), fica alta e vai baixando até apagar
    const vida = clamp(idade / 0.09) ** 0.8 * (1 - clamp((idade - 0.45) / 0.55)) ** 0.9;
    const [x, z] = posCelula(f, i);
    const tam = (0.55 + 0.5 * rnd(i + 3)) * d.escala * nasce * vida * morre * Math.max(0.7, passo / 0.5);
    if (tam < 0.04) continue;
    const pos: Vec3 = [x, topoCelula(f, L, i, x, z), z];
    out.push({ pos, tam, fase: rnd(i + 11), fonte: f.fonte[i] });
  }
  if (out.length <= maxChamas) return out;
  // cota por fogo: com dois fogos, o incêndio grande não pode apagar da tela as chamas do pequeno
  const porFonte = new Map<number, Chama[]>(); for (const c of out) { const l = porFonte.get(c.fonte); if (l) l.push(c); else porFonte.set(c.fonte, [c]); }
  let resta = maxChamas, n = porFonte.size; const fica: Chama[] = [];
  for (const l of [...porFonte.values()].sort((a, b) => a.length - b.length)) {
    const k = Math.min(l.length, Math.floor(resta / n)); resta -= k; n--;
    // amostra fixa por posição (não por tamanho): a frente inteira continua coberta e as chamas não piscam
    if (k < l.length) l.sort((a, b) => rnd(a.fase * 91.7) - rnd(b.fase * 91.7)); fica.push(...l.slice(0, k));
  }
  return fica;
}

/** células que estiveram acesas em algum momento de [ta, tb] (para fumaça e brasas analíticas) */
export function celulasAcesas(f: FogoPlano, ta: number, tb: number, cada = 1): number[] {
  const out: number[] = [];
  for (let i = 0; i < f.chegada.length; i++) {
    const c = f.chegada[i]; if (c >= NUNCA || c > tb || c + f.queima < ta) continue;
    if (cada > 1 && Math.floor(rnd(i * 1.91) * cada) !== 0) continue;
    out.push(i);
  }
  return out;
}
