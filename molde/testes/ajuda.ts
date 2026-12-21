// Tempos falsos (0,27 s por palavra) para testar sem voz.
import type { Tempos } from '../src/motor/nucleo/tipos';
import { tokenizar } from '../src/motor/nucleo/palavras';

export function temposFalsos(roteiro: string, porPalavra = 0.27): Tempos {
  const { palavras, frases } = tokenizar(roteiro);
  let t = 0;
  const ps = palavras.map((p, i) => { const s = t; t += porPalavra; if (/[.!?]["']?$/.test(p.w)) t += 0.15; return { w: p.w, norm: p.norm, s, e: s + porPalavra * 0.9, i, frase: p.frase }; });
  const fr = frases.map((texto, i) => { const ks = ps.filter(p => p.frase === i); return { texto, s: ks[0].s, e: ks[ks.length - 1].e, i, palavras: [ks[0].i, ks[ks.length - 1].i] as [number, number] }; });
  return { palavras: ps, frases: fr, duracao: t, amp: Array.from({ length: Math.ceil(t * 30) }, (_, i) => (i % 4) / 3) };
}
