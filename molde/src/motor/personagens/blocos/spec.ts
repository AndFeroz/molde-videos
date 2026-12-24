// BONECO DE BLOCOS 3D — receita (dados puros, roda no Node). O desenho fica em boneco.ts; a ligação com o motor em render.ts.
// Entra em cena quando o elenco pede `estilo: 'blocos'`. Tudo sai do mesmo catálogo do cartão 2D (corpo, roupa, chapéu, cabelo)
// e pode ser trocado por personagem com `blocos: { ... }`.
import type { Visual } from '../../nucleo/tipos';
import { CABELOS, CHAPEUS, CORPOS, PELES, ROUPAS, type DadosCabelo, type DadosChapeu, type DadosCorpo, type DadosRoupa } from '../catalogo';

/** medidas em alturas de cabeça (HH) do corpo escolhido */
export interface Proporcoes {
  cabeca: [number, number, number];   // largura, altura, profundidade
  tronco: [number, number, number];   // largura, altura, profundidade
  braco: number; perna: number;       // largura do bloco (a profundidade é a do tronco)
  compPerna: number;                  // barra do tronco → sola
  canto: number;                      // raio do canto arredondado
}
export interface EspecBlocos {
  HH: number; prop: Proporcoes; semente: number;
  cores: { pele: string; camisa: string; calca: string; sapato: string; detalhe: string; cabelo: string; /** avental/macacão por cima da camisa */ peca?: string; chapeu?: string; chapeu2?: string };
  barriga: number;
  /** detalhes extras: dragonas e medalha (capitão) */ enfeites: ('dragonas' | 'medalha')[];
  manga: 'longa' | 'curta';
  roupa: DadosRoupa | null; chapeu: DadosChapeu | null; cabelo: DadosCabelo['forma'];
  bigode: boolean; barba: boolean; oculos: boolean; sardas: boolean;
  /** número de força flutuando sobre a cabeça ("0,1"); null = sem número */
  forca: string | null;
}
export type AjustesBlocos = Partial<Pick<EspecBlocos, 'manga' | 'sardas' | 'enfeites'>> & { cores?: Partial<EspecBlocos['cores']>; prop?: Partial<Proporcoes> };

/** cor do número por faixa (config/projeto/series/pescador-parte-1.md) */
export function corForca(txt: string): string {
  const n = Number(txt.replace(/\./g, '').replace(',', '.'));
  return !(n >= 1) ? '#d5dae4' : n < 10 ? '#5fd35f' : n < 100 ? '#4aa8ff' : n < 1000 ? '#ff9a2e' : '#ff3b3b';
}

export function especBlocos(v: Visual, semente = 1): EspecBlocos {
  const C = (CORPOS as Record<string, DadosCorpo>)[v.corpo] ?? CORPOS.adulto;
  const cab = (CABELOS as Record<string, DadosCabelo>)[v.cabelo ?? ''] ?? null;
  const a = (v.blocos ?? {}) as AjustesBlocos, k = a.cores ?? {};
  const roupa0 = (ROUPAS as Record<string, DadosRoupa>)[v.roupa ?? ''], roupa = roupa0 ? { ...roupa0, cor: k.peca ?? roupa0.cor } : null;
  const chapeu0 = (CHAPEUS as Record<string, DadosChapeu>)[v.chapeu ?? ''], chapeu = chapeu0 ? { ...chapeu0, cor: k.chapeu ?? chapeu0.cor, segunda: k.chapeu2 ?? chapeu0.segunda } : null;
  // silhueta clássica de blocos: tronco e pernas com a mesma altura, braços da altura do tronco, tudo reto e largo
  const alt = (C.tronco + C.pernas) / 2, tw = alt * (0.8 + 0.25 * C.largura);
  const porBaixo = !!roupa && (roupa.tipo === 'macacao' || roupa.tipo === 'avental');   // a camisa aparece sob a peça
  return {
    HH: C.altura / (1 + C.tronco + C.pernas), semente,
    prop: { cabeca: [1.17 * C.cabeca, C.cabeca, 1.06 * C.cabeca], tronco: [tw, alt, tw * (0.5 + 0.12 * C.barriga)], braco: tw * 0.44, perna: tw / 2 - 0.006, compPerna: C.tronco + C.pernas - alt, canto: 0.095, ...a.prop },
    cores: {
      pele: v.pele ? (PELES[v.pele] ?? v.pele) : PELES.media,
      camisa: (porBaixo ? roupa!.segunda : roupa?.cor) ?? '#6fa3e0', calca: roupa?.calca ?? '#3b4252', sapato: roupa?.sapato ?? '#2b2326',
      detalhe: roupa?.botoes ?? roupa?.segunda ?? '#f3f1ea', cabelo: cab?.cor ?? '#3a2620', ...a.cores,
    },
    manga: a.manga ?? (roupa?.tipo === 'camiseta' || roupa?.tipo === 'vestido' ? 'curta' : 'longa'),
    barriga: C.barriga, enfeites: a.enfeites ?? [],
    roupa, chapeu, cabelo: cab?.forma ?? 'careca',
    bigode: !!v.bigode, barba: !!v.barba, oculos: !!v.oculos, sardas: a.sardas ?? false, forca: v.forca ?? null,
  };
}
