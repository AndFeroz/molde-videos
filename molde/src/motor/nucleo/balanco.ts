// Balanço do sino (puro): usado pelo desenho do objeto e pela mão de quem segura a corda.
import type { Plano, Vec3 } from './tipos';

/** ponta da corda do 'sino-navio', medida a partir do eixo (ver mundo/render/formas.ts) */
const CORDA = 1.1;
/** inclinação (rad) em torno do z do objeto: cada badalada soma um impulso; começa puxando a corda para o −x (quem toca fica em sino-lado) */
export function anguloBalanco(o: Plano['objetosCena'][number], t: number): number {
  const forca = o.tipo === 'sino-navio' ? 0.3 : -0.62;
  let a = 0; for (const b of o.balanca ?? []) { const d = t - b; if (d > 0 && d < 5) a -= forca * Math.exp(-d * 1.1) * Math.sin(d * 6.2); }
  return Math.max(-0.8, Math.min(0.8, a));
}
export function pontaDaCorda(o: Plano['objetosCena'][number], t: number): Vec3 {
  const a = anguloBalanco(o, t), g = o.giro * Math.PI / 180, x = CORDA * o.escala * Math.sin(a), y = -CORDA * o.escala * Math.cos(a);
  return [o.pos[0] + x * Math.cos(g), o.pos[1] + y, o.pos[2] - x * Math.sin(g)];
}
