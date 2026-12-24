// INTERFACE DA SÉRIE: número de força, contador, etiqueta "parte N", cartões de nome e botões finais.
// Dados puros (sem React/three): a história descreve em `interface`, o compilar resolve as palavras em segundos,
// e render/Interface.tsx desenha. História sem `interface` não passa por aqui.
import type { Ancora } from '../nucleo/palavras';
import type { PlanoPersonagem } from '../nucleo/tipos';

/** muda o número a partir da palavra `em`; com `por`, volta ao anterior depois de tantos segundos (número de promessa) */
export interface MudaForca { em: Ancora; valor: string; por?: number; /** muda sem abrir o contador grande */ quieto?: boolean }
export interface InterfaceEntrada<E extends string> {
  /** etiqueta no topo, nos primeiros `dura` s (padrão 3) */
  serie?: { nome: string; parte: number; /** no lugar de "PARTE N" (ex.: "FINAL") */ rotulo?: string; dura?: number };
  /** abertura: o botão mais votado aparece e estoura em pedaços na palavra `estoura` (padrão 1,3 s depois de `em`) */
  vencedor?: { em: Ancora; opcao: string; cor: 'verde' | 'amarelo'; estoura?: Ancora };
  /** tela preta por `dura` s: só os números continuam acesos */
  escuro?: { em: Ancora; dura?: number }[];
  /** os números de `quem` correm até o de `para` e viram um só (padrão 0,9 s); o valor novo entra por `forcas` */
  juntar?: { em: Ancora; quem: E[]; para: E; dura?: number };
  /** número sobre a cabeça: fixo ("50") ou lista ["0,1", { em, valor }]. Vale para personagem (2D ou blocos) e "objeto:<id>".
   *  Quem já tem `forca` no elenco ou no objeto da cena entra sozinho; a lista pode trazer só as mudanças. */
  forcas?: Partial<Record<E | `objeto:${string}`, string | (string | MudaForca)[]>>;
  /** contador grande que aparece cada vez que o número de `quem` muda (promessas com `por` não contam) */
  contador?: { quem: E; titulo: string; dura?: number };
  cartoes?: { em: Ancora; nome: string; cargo?: string; dura?: number }[];
  /** tela dividida: os dois lado a lado, cada um com seu número, a partir da palavra (padrão 2 s). Personagem ou "objeto:<id>" presente na cena */
  dividida?: { em: Ancora; quem: [E | `objeto:${string}`, E | `objeto:${string}`]; dura?: number }[];
  /** escurece a tela e mostra as duas opções (verde e amarela) da palavra `em` até o fim */
  botoes?: { em: Ancora; opcoes: [string, string] };
}

export interface NumeroPlano { id: string; base: string | null; mudancas: { t: number; valor: string; t1?: number; quieto?: boolean }[] }
export interface PlanoInterface {
  serie?: { nome: string; parte: number; rotulo?: string; t1: number };
  vencedor?: { t0: number; estoura: number; opcao: string; cor: 'verde' | 'amarelo' };
  escuro?: { t0: number; t1: number }[];
  juntar?: { t0: number; t1: number; /** depois disto os números voltam (outras cenas) */ fim: number; quem: string[]; para: string };
  numeros: NumeroPlano[];
  contador?: { quem: string; titulo: string; dura: number };
  cartoes: { t0: number; t1: number; nome: string; cargo?: string }[];
  dividida?: { t0: number; t1: number; quem: [string, string] }[];
  botoes?: { t0: number; opcoes: [string, string] };
}

/** altura da legenda (0..1) enquanto os botões estão na tela: logo abaixo deles */
export const LEGENDA_NOS_BOTOES = 1240 / 1920;

export function compilarInterface(
  h: InterfaceEntrada<string>, P: Record<string, PlanoPersonagem>, objetos: { id: string; t0: number; forca?: string }[],
  T: (a: Ancora, onde: string) => number | null, fim: number, erros: string[],
): PlanoInterface {
  const nums: Record<string, NumeroPlano> = {};
  // o número passa a ser desenhado pela interface: sai do boneco de blocos para não aparecer duas vezes
  for (const [id, p] of Object.entries(P)) if (p.visual.forca) { nums[id] = { id, base: p.visual.forca, mudancas: [] }; delete p.visual.forca; }
  for (const o of objetos) if (o.forca) {
    const n = nums['objeto:' + o.id] ??= { id: 'objeto:' + o.id, base: o.forca, mudancas: [] };
    if ((n.mudancas.at(-1)?.valor ?? n.base) !== o.forca) n.mudancas.push({ t: o.t0, valor: o.forca });
    delete o.forca;
  }
  for (const [id, v] of Object.entries(h.forcas ?? {})) {
    const onde = `interface.forcas.${id}`;
    if (id.startsWith('objeto:') ? !objetos.some(o => o.id === id.slice(7)) : !(id in P)) { erros.push(`${onde}: não é personagem do elenco nem "objeto:<id>" de uma cena`); continue; }
    const n = nums[id] ??= { id, base: null, mudancas: [] };
    for (const x of typeof v === 'string' ? [v] : v ?? []) {
      if (typeof x === 'string') { n.base = x; continue; }
      const t = T(x.em, onde); if (t != null) n.mudancas.push({ t, valor: x.valor, ...(x.por ? { t1: t + x.por } : {}), ...(x.quieto ? { quieto: true } : {}) });
    }
    n.mudancas.sort((a, b) => a.t - b.t);
    for (const x of [n.base, ...n.mudancas.map(m => m.valor)]) if (x != null && lerForca(x) == null && !/^\?+$/.test(x)) erros.push(`${onde}: "${x}" não é número (use "0,1", "50", "1.000" ou "???")`);
  }
  const out: PlanoInterface = { numeros: Object.values(nums), cartoes: [] };
  if (h.serie) out.serie = { nome: h.serie.nome, parte: h.serie.parte, ...(h.serie.rotulo ? { rotulo: h.serie.rotulo } : {}), t1: h.serie.dura ?? 3 };
  if (h.contador) {
    if (!nums[h.contador.quem]) erros.push(`interface.contador: "${h.contador.quem}" não tem número de força`);
    out.contador = { quem: h.contador.quem, titulo: h.contador.titulo, dura: h.contador.dura ?? 1.8 };
  }
  for (const c of h.cartoes ?? []) { const t = T(c.em, `interface.cartoes (${c.nome})`); if (t != null) out.cartoes.push({ t0: t, t1: Math.min(fim, t + (c.dura ?? 1.5)), nome: c.nome, cargo: c.cargo }); }
  // contador e cartão usam a mesma faixa da tela
  const c = out.contador, n = c && nums[c.quem];
  for (const k of out.cartoes) if (c && n?.mudancas.some(m => m.t1 == null && m.t < k.t1 && m.t + c.dura > k.t0)) erros.push(`interface.cartoes (${k.nome}): aparece junto do contador "${c.titulo}"; separe as palavras ou diminua "dura"`);
  for (const d of h.dividida ?? []) {
    for (const q of d.quem) if (q.startsWith('objeto:') ? !objetos.some(o => o.id === q.slice(7)) : !(q in P)) erros.push(`interface.dividida: "${q}" não existe`);
    const t = T(d.em, 'interface.dividida'); if (t != null) (out.dividida ??= []).push({ t0: t, t1: Math.min(fim, t + (d.dura ?? 2)), quem: d.quem });
  }
  if (h.vencedor) { const v = h.vencedor, t = T(v.em, 'interface.vencedor'), b = v.estoura ? T(v.estoura, 'interface.vencedor') : null; if (t != null) out.vencedor = { t0: t, estoura: b ?? t + 1.3, opcao: v.opcao, cor: v.cor }; }
  for (const x of h.escuro ?? []) { const t = T(x.em, 'interface.escuro'); if (t != null) (out.escuro ??= []).push({ t0: t, t1: Math.min(fim, t + (x.dura ?? 1)) }); }
  if (h.juntar) { const j = h.juntar, t = T(j.em, 'interface.juntar'); for (const q of [...j.quem, j.para]) if (!nums[q]) erros.push(`interface.juntar: "${q}" não tem número de força`); if (t != null) out.juntar = { t0: t, t1: t + (j.dura ?? 0.9), fim: t + 4.5, quem: j.quem, para: j.para }; }
  if (h.botoes) { const t = T(h.botoes.em, 'interface.botoes'); if (t != null) out.botoes = { t0: t, opcoes: h.botoes.opcoes }; }
  return out;
}

/** "0,1" → 0.1 · "1.000" → 1000 · "???" → null */
export function lerForca(x: string): number | null {
  if (!/^(\d+|\d{1,3}(\.\d{3})+)(,\d+)?$/.test(x)) return null;
  return Number(x.replace(/\./g, '').replace(',', '.'));
}
export function escreverForca(n: number, casas: number): string {
  const [i, d] = n.toFixed(casas).split('.');
  return i.replace(/\B(?=(\d{3})+$)/g, '.') + (d ? ',' + d : '');
}
const casasDe = (x: string) => x.split(',')[1]?.length ?? 0;

/** número de um personagem/objeto no instante t; idade = s desde a última troca */
export function numeroEm(n: NumeroPlano, t: number): { valor: string; idade: number } | null {
  let valor = n.base, desde = -Infinity;
  for (const m of n.mudancas) if (t >= m.t) {
    if (m.t1 == null) { valor = m.valor; desde = m.t; }
  }
  for (const m of n.mudancas) if (m.t1 != null && t >= m.t) {
    if (t < m.t1) return { valor: m.valor, idade: t - m.t };
    desde = Math.max(desde, m.t1);
  }
  return valor == null ? null : { valor, idade: t - desde };
}

/** contador grande: conta do valor antigo ao novo em 0,5 s e some depois de `dura` */
export function contadorEm(p: PlanoInterface, t: number): { titulo: string; valor: string; idade: number; resta: number } | null {
  const c = p.contador; const n = c && p.numeros.find(x => x.id === c.quem); if (!c || !n || botoesEm(p, t)) return null;
  let antes = n.base ?? '0';
  let atual: { antes: string; valor: string; t: number } | null = null;
  for (const m of n.mudancas) { if (m.t1 != null) continue; if (t >= m.t && !m.quieto) atual = { antes, valor: m.valor, t: m.t }; antes = m.valor; }
  if (!atual || t >= atual.t + c.dura) return null;
  const idade = t - atual.t, a = lerForca(atual.antes), b = lerForca(atual.valor), k = Math.min(1, idade / 0.5);
  const valor = a == null || b == null || k >= 1 ? atual.valor : escreverForca(a + (b - a) * k, Math.max(casasDe(atual.antes), casasDe(atual.valor)));
  return { titulo: c.titulo, valor, idade, resta: atual.t + c.dura - t };
}
export const botoesEm = (p: PlanoInterface, t: number) => (p.botoes && t >= p.botoes.t0 ? { opcoes: p.botoes.opcoes, idade: t - p.botoes.t0 } : null);
export const divididaEm = (p: PlanoInterface, t: number) => p.dividida?.find(d => t >= d.t0 && t < d.t1) ?? null;
export const cartaoEm = (p: PlanoInterface, t: number) => { const c = [...p.cartoes].reverse().find(x => t >= x.t0 && t < x.t1); return c ? { ...c, idade: t - c.t0, resta: c.t1 - t } : null; };
