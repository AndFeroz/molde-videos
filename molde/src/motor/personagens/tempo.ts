// Linhas do tempo do rosto e do gesto (puras). Tudo calculado do zero a partir de t (nada acumulado).
import type { PlanoPersonagem } from '../nucleo/tipos';
import { clamp, easeOut, hashStr, rnd, sss } from '../nucleo/util';
import { EXPRESSOES, GESTOS, type DadosExpressao, type DadosGesto, type PoseParcial } from './catalogo';

export const FPS = 30;
export const quadroDe = (t: number) => Math.floor(t * FPS + 1e-6);
/** a expressão troca ADIANTADA_EXPR quadros antes do quadro da palavra (no meio de uma piscada) */
export const ADIANTA_EXPR = 3;
/** o golpe do gesto começa INICIO_GESTO quadros antes da palavra, dura GOLPE quadros e termina 1 quadro antes */
export const INICIO_GESTO = 7;
export const GOLPE = 6;
const ANTECIPA = 4;

export const semente = (id: string) => hashStr(id) % 9973;

// ───────────────────────── expressão + piscada ─────────────────────────
export interface EstadoRosto { nome: string; dados: DadosExpressao; troca: number /* quadro da troca */ }
export function rostoEm(pp: PlanoPersonagem, t: number): EstadoRosto {
  const q = quadroDe(t);
  let nome = 'neutro', troca = -999;
  for (const r of pp.rostos) {
    const qt = r.fixo ? Math.ceil(r.t * FPS - 1e-6) : quadroDe(r.t) - ADIANTA_EXPR;
    if (qt <= q) { nome = r.expressao; troca = qt; } else break;
  }
  const dados = (EXPRESSOES as Record<string, DadosExpressao>)[nome] ?? EXPRESSOES.neutro;
  return { nome, dados, troca };
}

/** 0 = aberto, 1 = fechado. Piscada de 4 quadros a cada 0,5–2,3 s + piscada forçada em toda troca de expressão. */
export function piscadaEm(pp: PlanoPersonagem, t: number): number {
  const q = quadroDe(t);
  const curva = (d: number) => (d === 0 || d === 3 ? 0.55 : d === 1 || d === 2 ? 1 : 0);
  let v = 0; const blocos = pp.visual.estilo === 'blocos';   // rosto de blocos: pisca menos e nunca no corte (olho fechado parado parece defeito)
  for (const r of pp.rostos) {
    if (blocos && r.fixo) continue;
    const qt = r.fixo ? Math.ceil(r.t * FPS - 1e-6) : quadroDe(r.t) - ADIANTA_EXPR; const d = q - (qt - 2);
    if (qt > 1 && d >= 0 && d < 4) v = Math.max(v, curva(d));   // no quadro 0 não há troca a esconder: olhos abertos
    if (qt - 2 > q) break;
  }
  // piscadas soltas (semente do personagem); a sequência é refeita do zero a cada quadro
  const s = semente(pp.id);
  let tb = (blocos ? 1.1 : 0.3) + rnd(s) * 1.2, k = 0;
  while (tb <= t + 0.2 && k < 5000) {
    const qb = quadroDe(tb); const d = q - qb;
    if (d >= 0 && d < 4) v = Math.max(v, curva(d));
    k++; tb += (blocos ? 2.2 : 0.5) + 1.8 * rnd(s * 7 + k);
  }
  return v;
}

// ───────────────────────── gesto ─────────────────────────
export interface EstadoGesto { nome: string; dados: DadosGesto; alvo?: string; inicio: number /* quadro do golpe */ }
/** gesto ativo (o mais recente cuja antecipação já começou) */
export function gestoAtivo(pp: PlanoPersonagem, t: number): EstadoGesto | null {
  const q = quadroDe(t);
  let g: EstadoGesto | null = null;
  for (const x of pp.gestos) {
    const ini = quadroDe(x.t) - INICIO_GESTO;
    if (ini - ANTECIPA <= q) {
      const dados = (GESTOS as Record<string, DadosGesto>)[x.gesto];
      if (dados) g = { nome: x.gesto, dados, alvo: x.alvo, inicio: ini };
    } else break;
  }
  if (!g) return null;
  if (q > g.inicio + GOLPE + 5 + Math.round(g.dados.segura * FPS) + 10) return null;
  return g;
}
/** curva do gesto em quadros fracionários desde o início do golpe:
 *  antecipação (−0,25) → golpe com exagero (1,12) → assenta (1) → segura (com repetição) → volta (0) */
export function curvaGesto(g: EstadoGesto, qf: number): number {
  const x = qf - g.inicio;
  const segQ = g.dados.segura * FPS;
  if (x < -ANTECIPA) return 0;
  if (x < 0) return -0.25 * Math.sin((Math.PI / 2) * (x + ANTECIPA) / ANTECIPA);
  if (x < GOLPE) return -0.25 + 1.37 * easeOut(x / GOLPE);
  if (x < GOLPE + 5) return 1.12 - 0.12 * sss(0, 1, (x - GOLPE) / 5);
  const h = x - GOLPE - 5;
  if (h < segQ) {
    const n = g.dados.repete ?? 0;
    if (!n) return 1;
    const vai = g.dados.vai ?? 0.3; const amp = (g.dados.alvo.cabGiro ? 2 : vai / 0.3 * 0.3);
    const u = clamp(h / segQ) * n;
    return 1 - amp * (1 - Math.cos(2 * Math.PI * u)) / 2;
  }
  const v = (h - segQ) / 9;
  return v >= 1 ? 0 : 1 - sss(0, 1, v);
}
/** o EstadoPersonagem.gesto fica com o nome do golpe até o fim da pose segurada */
export function nomeGestoEm(g: EstadoGesto | null, q: number): string | null {
  if (!g) return null;
  const x = q - g.inicio;
  return x >= 0 && x < GOLPE + 5 + g.dados.segura * FPS ? g.nome : null;
}

export type { PoseParcial };
