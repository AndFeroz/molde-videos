// Posição de um personagem na trilha (pura).
import type { PlanoPersonagem, Vec2 } from './tipos';

export type Segmento = PlanoPersonagem['trilha'][number];

export function segmentoEm(pp: PlanoPersonagem, t: number): Segmento | null {
  let ult: Segmento | null = null;
  for (const s of pp.trilha) { if (t >= s.t0 && t < s.t1) return s; if (s.t0 <= t) ult = s; }
  return ult;
}
/** fração percorrida 0..1 de um segmento de caminhada (com aceleração no início e freio no fim) */
export function fracao(s: Segmento, t: number): number {
  if (s.modo === 'parado' || s.t1 <= s.t0) return 1;
  const u = Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0)));
  // velocidade em trapézio: 15% acelerando, 15% freando (sem isso nas emendas de uma rota com vários trechos)
  const ai = s.suave?.[0] === false ? 0 : 0.15, ao = s.suave?.[1] === false ? 0 : 0.15;
  const vmax = 1 / (1 - ai / 2 - ao / 2);
  if (u < ai) return 0.5 * vmax * u * u / ai;
  if (u > 1 - ao) { const r = 1 - u; return 1 - 0.5 * vmax * r * r / ao; }
  return 0.5 * vmax * ai + vmax * (u - ai);
}
export function posicaoNaTrilha(pp: PlanoPersonagem, t: number): Vec2 {
  const s = segmentoEm(pp, t); if (!s) return [0, 0];
  const f = fracao(s, t);
  return [s.de[0] + (s.para[0] - s.de[0]) * f, s.de[1] + (s.para[1] - s.de[1]) * f];
}
/** distância percorrida acumulada no segmento até t (para prender o ciclo de passos) */
export function distanciaNaTrilha(pp: PlanoPersonagem, t: number): number {
  let d = 0;
  for (const s of pp.trilha) {
    if (s.t0 > t) break;
    if (s.modo === 'parado') continue;
    const L = Math.hypot(s.para[0] - s.de[0], s.para[1] - s.de[1]);
    d += L * (t >= s.t1 ? 1 : fracao(s, t));
  }
  return d;
}
export const presenteEm = (pp: PlanoPersonagem, t: number) => pp.presente.some(p => t >= p.t0 && t < p.t1);
