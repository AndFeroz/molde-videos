// AJUDA DA SÉRIE: cada linha do roteiro é uma cena. Aqui a fala, a imagem, os sons e o que aparece na tela ficam juntos;
// `montarParte` descobre as âncoras sozinho (inclusive de palavra repetida) e devolve a história do motor e o roteiro da voz.
import { historia, type Ancora, type BatidaEntrada, type CenaEntrada, type HistoriaQualquer, type VisualEntrada } from '../../motor/historia';
import { ocorrencias, tokenizar } from '../../motor/nucleo/palavras';
import type { NomeClima } from '../../motor/som/catalogo';

type Cena = Omit<CenaEntrada<string>, 'de'>;
export interface Linha {
  fala: string;
  /** personagem do elenco que diz o trecho entre aspas (a boca dele mexe) */
  diz?: string;
  cena: Cena;
  /** âncoras relativas a esta linha: "palavra" ou ["palavra", 2] */
  batidas?: BatidaEntrada<string>[];
  /** número de alguém muda aqui: [quem, valor, palavra?, volta depois de s? (-1 = fica, sem abrir o contador)] */
  forca?: [quem: string, valor: string, em?: Ancora, por?: number][];
  cartao?: { em?: Ancora; nome: string; cargo?: string; dura?: number };
  dividida?: { em?: Ancora; quem: [string, string]; dura?: number };
  vencedor?: { opcao: string; cor: 'verde' | 'amarelo'; estoura?: Ancora };
  escuro?: { em?: Ancora; dura?: number };
  juntar?: { em?: Ancora; quem: string[]; para: string; dura?: number };
  botoes?: [string, string];
}
export interface Parte {
  parte: number; rotulo?: string; elenco: Record<string, VisualEntrada>; musica: [NomeClima, NomeClima, NomeClima];
  /** número do Tico no fim da parte anterior */ forcaTico: string;
  /** aberturas possíveis: grava-se só a mais votada */ aberturas: { A: Linha[]; B: Linha[] } | null; corpo: Linha[];
}
export type Abertura = 'A' | 'B';

export function montarParte(p: Parte, ab: Abertura = 'A'): { historia: HistoriaQualquer; roteiro: string } {
  const linhas = [...(p.aberturas?.[ab] ?? []), ...p.corpo], roteiro = linhas.map(l => l.fala).join('\n');
  const todas = tokenizar(roteiro).palavras, ini: number[] = []; let n = 0; const suas = linhas.map(l => { const w = tokenizar(l.fala).palavras; ini.push(n); n += w.length; return w; });
  if (n !== todas.length) throw new Error('contagem de palavras do roteiro não fecha');
  /** âncora da linha → âncora do roteiro inteiro */
  const anc = (i: number, a?: Ancora): Ancora => {
    const [t, k] = a == null ? [suas[i].slice(0, 3).map(w => w.w).join(' '), 1] : Array.isArray(a) ? a : [a, 0], o = ocorrencias(suas[i], t);
    if (!o.length || k > o.length || (k === 0 && o.length > 1)) throw new Error(`linha ${i + 1} ("${linhas[i].fala}"): "${t}" aparece ${o.length} vez(es) na linha`);
    const g = ini[i] + o[Math.max(0, k - 1)]; return [t, ocorrencias(todas, t).indexOf(g) + 1];
  };
  const forcas: Record<string, (string | { em: Ancora; valor: string; por?: number; quieto?: boolean })[]> = {}, elenco = { ...p.elenco, tico: { ...p.elenco.tico, forca: p.forcaTico } };
  linhas.forEach((l, i) => { for (const [q, valor, em, por] of l.forca ?? []) (forcas[q] ??= []).push({ em: anc(i, em), valor, ...(por === -1 ? { quieto: true } : por ? { por } : {}) }); });
  const com = <T>(f: (l: Linha, i: number) => T | false | undefined | null) => linhas.map(f).filter(Boolean) as T[];
  const aspas = (i: number): [Ancora, Ancora] | null => { const w = suas[i], a = w.findIndex(x => /^["“]/.test(x.w)), b = w.map(x => /["”][.,!?]*$/.test(x.w)).lastIndexOf(true); if (a < 0) return null; const f = b < 0 ? w.length - 1 : b; const g = (k: number): Ancora => [w[k].w, ocorrencias(todas, w[k].w).indexOf(ini[i] + k) + 1]; return [g(a), g(f)]; };
  const botoes = linhas.findIndex(l => l.botoes), venc = linhas.findIndex(l => l.vencedor), junta = linhas.findIndex(l => l.juntar);
  return {
    roteiro,
    historia: historia({
      titulo: `O pescador de força 0,1 - parte ${p.parte}${p.aberturas ? ab.toLowerCase() : ''}`, idioma: 'pt', voz: { nome: 'pm_alex', velocidade: 1.0 }, elenco, musica: p.musica,
      falas: com((l, i) => { const f = l.diz && aspas(i); return f && { de: f[0], ate: f[1], quem: l.diz! }; }),
      interface: {
        serie: { nome: 'O PESCADOR DE FORÇA 0,1', parte: p.parte, ...(p.rotulo ? { rotulo: p.rotulo } : {}) },
        contador: { quem: 'tico', titulo: 'FORÇA DO TICO', dura: 1.5 }, forcas: forcas as never,
        cartoes: com((l, i) => l.cartao && { ...l.cartao, em: anc(i, l.cartao.em) }), dividida: com((l, i) => l.dividida && { dura: 1.7, ...l.dividida, em: anc(i, l.dividida.em) }) as never,
        escuro: com((l, i) => l.escuro && { ...l.escuro, em: anc(i, l.escuro.em) }),
        ...(venc >= 0 ? { vencedor: { em: anc(venc), opcao: linhas[venc].vencedor!.opcao, cor: linhas[venc].vencedor!.cor, ...(linhas[venc].vencedor!.estoura ? { estoura: anc(venc, linhas[venc].vencedor!.estoura) } : {}) } } : {}),
        ...(junta >= 0 ? { juntar: { ...linhas[junta].juntar!, em: anc(junta, linhas[junta].juntar!.em) } } : {}),
        ...(botoes >= 0 ? { botoes: { em: anc(botoes), opcoes: linhas[botoes].botoes! } } : {}),
      },
      cenas: linhas.map((l, i) => ({ transicao: 'corte', rostoFixo: true, isolada: true, plano: 'medio', de: anc(i), ...l.cena })),
      batidas: linhas.flatMap((l, i) => (l.batidas ?? []).map(b => ({ ...b, em: anc(i, b.em) }))),
    } as HistoriaQualquer),
  };
}

// ── atalhos de cena ──
/** câmera parada olhando para (x, z): lado em graus (0 = câmera ao sul, 90 = a leste), dist em metros, alt e mira = alturas absolutas */
export const cam = (x: number, z: number, lado = 0, dist = 5.5, alt = 1.5, mira = 1.15, fov = 40, rolagem = 0): Pick<CenaEntrada<string>, 'camera'> => {
  const a = lado * Math.PI / 180; return { camera: { fixa: { pos: [x + Math.sin(a) * dist, alt, z + Math.cos(a) * dist], alvo: [x, mira, z], fov, rolagem } } };
};
/** objeto em posição livre: x, z e altura absoluta */
export const ob = (tipo: string, x: number, z: number, nivel = 0, mais: { giro?: number; escala?: number; forca?: string; liga?: [string | [number, number, number], string | [number, number, number]]; folga?: number } = {}) => ({ tipo, em: 'origem', desloca: [x, z] as [number, number], nivel, ...mais }) as never;
/** destino de objeto: x, z e altura absoluta */
export const vai = (x: number, z: number, nivel: number, dur = 0.6, arco = 0, espera = 0) => ({ para: 'origem', desloca: [x, z] as [number, number], nivel, dur, arco, espera });
/** linha esticada entre dois pontos: personagem, "objeto:<id>" ou [x, y, z] */
export const linha = (de: string | [number, number, number], ate: string | [number, number, number], folga = 0.04, tipo = 'linha') => ob(tipo, 0, 0, 0, { liga: [de, ate], folga });
