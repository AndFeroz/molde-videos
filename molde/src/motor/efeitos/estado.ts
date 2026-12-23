// estadoEfeitos(plano, t, lugar) — PURO (roda no Node e no browser). Dono: motor/efeitos.
// Tudo é função de (plano, t): nada acumulado entre quadros.
import type { Chama, EstadoEfeitos, Lugar, Plano, Vec3 } from '../nucleo/tipos';
import { lugar as getLugar } from '../nucleo/lugares';
import { chamasEm } from './fogo';
import { PONTUAIS } from './catalogo';
import { clamp, ruido1, v3 } from '../nucleo/util';

/** número FIXO de luzes de fogo (o render cria esse pool uma vez; mudar o número de luzes recompila shaders) */
export const MAX_LUZES_FOGO = 3;
export const COR_LUZ_FOGO = '#ff8a3a';
/** conversão da intensidade normalizada para candela dos PointLights do mundo (decay 2) */
export const CANDELA_POR_UNIDADE = 45;

const cacheLugarFogo = new WeakMap<object, string>();
/** lugar onde o fogo do plano foi simulado (mesma regra do compilar) */
export function lugarDoFogo(plano: Plano): string | null {
  if (!plano.fogo) return null;
  const c = cacheLugarFogo.get(plano); if (c) return c;
  const cenaEm = (t: number) => plano.cenas.find(x => t >= x.t0 && t < x.t1) ?? plano.cenas[plano.cenas.length - 1];
  const lg = plano.cenas.find(x => x.fx.some(f => f.startsWith('incendio')))?.lugar ?? cenaEm(plano.fogo.defs[0]?.t0 ?? 0).lugar;
  cacheLugarFogo.set(plano, lg);
  return lg;
}

/** chamas do plano no instante t, só se o lugar mostrado é o lugar do fogo */
export function chamasDoPlano(plano: Plano, L: Lugar, t: number, max = 900): Chama[] {
  if (!plano.fogo || lugarDoFogo(plano) !== L.nome) return [];
  return chamasEm(plano.fogo, L, t, max);
}

/** agrupa as chamas em até MAX_LUZES_FOGO grupos (amostragem do ponto mais longe, determinística) */
export function luzesDasChamas(chamas: Chama[], t: number): EstadoEfeitos['luzesFogo'] {
  if (!chamas.length) return [];
  // sementes: a maior chama, depois sempre a chama mais longe das sementes já escolhidas (pesada pelo tamanho)
  const sementes: Vec3[] = [];
  let maior = chamas[0]; for (const c of chamas) if (c.tam > maior.tam) maior = c;
  sementes.push(maior.pos);
  while (sementes.length < MAX_LUZES_FOGO) {
    let best: Chama | null = null, bd = 0;
    for (const c of chamas) {
      let d = Infinity; for (const s of sementes) d = Math.min(d, Math.hypot(c.pos[0] - s[0], c.pos[2] - s[2]));
      const w = d * Math.sqrt(c.tam);
      if (w > bd) { bd = w; best = c; }
    }
    if (!best || bd < 2.5) break; // tudo perto: uma luz basta
    sementes.push(best.pos);
  }
  const grupos = sementes.map(() => ({ s: [0, 0, 0] as Vec3, w: 0, tam: 0, n: 0, alto: 0 }));
  for (const c of chamas) {
    let k = 0, bd = Infinity;
    sementes.forEach((s, j) => { const d = Math.hypot(c.pos[0] - s[0], c.pos[2] - s[2]); if (d < bd) { bd = d; k = j; } });
    const g = grupos[k]; const w = c.tam;
    g.s = v3.add(g.s, v3.mul(c.pos, w)); g.w += w; g.tam += c.tam; g.n++; g.alto = Math.max(g.alto, c.tam);
  }
  return grupos.filter(g => g.w > 0).map((g, k) => {
    const pos = v3.mul(g.s, 1 / g.w); pos[1] += 0.5 + g.alto * 0.9; // ~meio da altura da chama
    const treme = 0.78 + 0.22 * ruido1(t * 11, k + 1) + 0.12 * ruido1(t * 23, k + 7);
    // intensidade NORMALIZADA (~0..0,7): personagens usam como multiplicador da cor (LUZ_K.fogo, queda linear no
    // alcance); o pool de PointLights converte para candela (CANDELA_POR_UNIDADE). Teto baixo: o fogo tinge, não lava.
    const intensidade = Math.min(0.7, 0.12 + 0.12 * Math.sqrt(g.tam)) * treme;
    const alcance = clamp(4 + 1.2 * Math.sqrt(g.tam) + g.alto * 1.5, 4, 16);
    return { pos, cor: COR_LUZ_FOGO, intensidade, alcance };
  });
}

const lugarEm = (plano: Plano, t: number) => (plano.cenas.find(c => t >= c.t0 && t < c.t1) ?? plano.cenas[plano.cenas.length - 1]).lugar;
export function estadoEfeitos(plano: Plano, t: number, lugar: string): EstadoEfeitos {
  const L = getLugar(lugar);
  const cena = plano.cenas.find(c => t >= c.t0 && t < c.t1) ?? plano.cenas[plano.cenas.length - 1];
  const chamas = chamasDoPlano(plano, L, t);
  const luzesFogo = luzesDasChamas(chamas, t);
  const pontuais: EstadoEfeitos['pontuais'] = [];
  for (const e of plano.eventos) if (e.tipo === 'fx' && e.pos && (e.t >= cena.t0 - 1e-6 || lugarEm(plano, e.t) === cena.lugar)) {   // efeito de outro lugar não vaza no corte
    const dur = (PONTUAIS as Record<string, { dur: number }>)[e.valor]?.dur ?? 0.8;
    if (t >= e.t && t < e.t + dur) pontuais.push({ tipo: e.valor, pos: e.pos, t0: e.t, idade: (t - e.t) / dur, escala: e.forca ?? 1 });
  }
  const fx = cena.fx.map(f => f.split(':')[0]);
  return { chamas, luzesFogo, clima: { chuva: fx.includes('chuva') ? 1 : 0, neve: fx.includes('neve') ? 1 : 0 }, pontuais };
}
