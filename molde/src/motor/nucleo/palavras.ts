// Busca de palavras do roteiro. Ocorrência é 1-based: ["big", 2] = a segunda vez que "big" aparece.
import type { Palavra } from './tipos';

export type Ancora = string | [string, number];

/** minúsculas, sem pontuação, COM acento ("é", "água"). Tem de ser igual ao `norm` de tools/voz.py. */
export const normalizar = (w: string) =>
  w.normalize('NFC').toLowerCase().replace(/[‘’`´]/g, "'").replace(/[^a-z0-9'à-öø-ÿ]/g, '').replace(/^'+|'+$/g, '');

/** quebra um roteiro em palavras (tokens com texto original) e frases */
export function tokenizar(roteiro: string): { palavras: { w: string; norm: string; frase: number }[]; frases: string[] } {
  const texto = roteiro.normalize('NFC').replace(/\r/g, '').replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
  const frases = texto.split(/(?<=[.!?]["']?)\s+(?=["']?[A-Z0-9À-ÖØ-Þ])/).map(s => s.trim()).filter(Boolean);
  const palavras: { w: string; norm: string; frase: number }[] = [];
  frases.forEach((f, fi) => {
    for (const w of f.split(' ')) { const n = normalizar(w); if (n) palavras.push({ w, norm: n, frase: fi }); }
  });
  return { palavras, frases };
}

export class ErroAncora extends Error {
  constructor(msg: string, public sugestao?: string) { super(msg); }
}

/** todas as posições (índice da 1ª palavra) em que a frase da âncora aparece */
export function ocorrencias(palavras: { norm: string }[], texto: string): number[] {
  const alvo = texto.split(/\s+/).map(normalizar).filter(Boolean);
  if (!alvo.length) return [];
  const out: number[] = [];
  for (let i = 0; i + alvo.length <= palavras.length; i++) {
    let ok = true;
    for (let k = 0; k < alvo.length; k++) if (palavras[i + k].norm !== alvo[k]) { ok = false; break; }
    if (ok) out.push(i);
  }
  return out;
}

export const textoAncora = (a: Ancora) => (Array.isArray(a) ? `${a[0]}#${a[1]}` : a);

/** devolve [índice da primeira palavra, índice da última palavra] da âncora. Lança ErroAncora se ambígua/inexistente. */
export function acharAncora(palavras: { norm: string; w: string }[], a: Ancora): [number, number] {
  const [texto, n] = Array.isArray(a) ? a : [a, 0];
  const tamanho = texto.split(/\s+/).map(normalizar).filter(Boolean).length;
  const oc = ocorrencias(palavras, texto);
  if (!oc.length) {
    // sugestão: palavra do roteiro mais parecida com a primeira palavra
    const p = normalizar(texto.split(/\s+/)[0]);
    let melhor = '', md = Infinity;
    for (const w of palavras) { const d = lev(p, w.norm); if (d < md) { md = d; melhor = w.norm; } }
    throw new ErroAncora(`a palavra "${texto}" não existe no roteiro`, melhor);
  }
  if (n === 0) {
    if (oc.length > 1) throw new ErroAncora(`"${texto}" aparece ${oc.length} vezes no roteiro: use ["${texto}", 1..${oc.length}]`);
    return [oc[0], oc[0] + tamanho - 1];
  }
  if (n < 1 || n > oc.length) throw new ErroAncora(`"${texto}" aparece ${oc.length} vez(es); ocorrência ${n} não existe`);
  return [oc[n - 1], oc[n - 1] + tamanho - 1];
}

/** instante (s) do início da âncora */
export const tempoAncora = (ps: Palavra[], a: Ancora) => ps[acharAncora(ps, a)[0]].s;
/** instante (s) do fim da âncora */
export const fimAncora = (ps: Palavra[], a: Ancora) => ps[acharAncora(ps, a)[1]].e;

function lev(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
