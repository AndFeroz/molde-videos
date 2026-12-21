// Gera CATALOGO.md a partir do código (nunca editar à mão).
import { LUGARES, HORAS, OBJETOS } from '../src/motor/mundo/catalogo';
import * as P from '../src/motor/personagens/catalogo';
import { FX, PONTUAIS } from '../src/motor/efeitos/catalogo';
import { PLANOS } from '../src/motor/camera/catalogo';
import { SONS, CLIMAS } from '../src/motor/som/catalogo';
import type { DadosObjeto, Lugar } from '../src/motor/nucleo/tipos';

const desc = (v: unknown) => (v && typeof v === 'object' && 'descricao' in v ? String((v as { descricao: string }).descricao) : typeof v === 'string' ? v : '');
const lista = (o: Record<string, unknown>) => Object.keys(o).map(k => `\`${k}\``).join(', ');
const tabela = (o: Record<string, unknown>) => Object.entries(o).map(([k, v]) => `| \`${k}\` | ${desc(v)} |`).join('\n');

export function gerarCatalogo(): string {
  const L: string[] = [];
  L.push('# CATÁLOGO DO MOLDE', '', '> Gerado por `npm run catalogo` a partir do código. Não edite à mão.', '');
  L.push('## Lugares', '');
  for (const [n, l] of Object.entries(LUGARES as Record<string, Lugar>)) {
    L.push(`### \`${n}\` — ${l.descricao}`, `- hora padrão: \`${l.horaPadrao}\` · ${l.interior ? 'interior' : 'exterior'} · centro: \`${l.centro}\``);
    L.push(`- marcas: ${Object.keys(l.marcas).map(m => `\`${m}\``).join(', ')}`);
    if (l.combustiveis.length) L.push(`- combustíveis (fogo): ${l.combustiveis.map(c => `\`${c.nome}\` (${c.tipo})`).join(', ')}`);
    L.push('');
  }
  L.push('## Horas e clima', '', lista(HORAS), '', 'Sem `hora`, o motor faz o arco: hora padrão do lugar → pôr do sol → noite → manhã.', '');
  L.push('## Planos de câmera', '', '| plano | o que faz |', '|---|---|', tabela(PLANOS), '', 'Sem `plano`, o motor escolhe (gancho na 1ª cena, aberto na troca de lugar, close em quem fala...).', '');
  L.push('## Elenco (combine os dados)', '');
  L.push(`- corpo: ${lista(P.CORPOS)}`, `- roupa: ${lista(P.ROUPAS)}`, `- chapeu: ${lista(P.CHAPEUS)}`, `- cabelo: ${lista(P.CABELOS)}`, '- e ainda: `bigode`, `barba`, `oculos` (true), `pele` (cor)', '');
  L.push('## Expressões (por família)', '');
  const fam: Record<string, string[]> = {};
  for (const [n, e] of Object.entries(P.EXPRESSOES as Record<string, { familia: string }>)) (fam[e.familia] ??= []).push(n);
  for (const [f, ns] of Object.entries(fam)) L.push(`- **${f}**: ${ns.map(x => `\`${x}\``).join(', ')}`);
  L.push('', `Total: ${Object.keys(P.EXPRESSOES).length}. Quem está em cena troca sozinho para outra expressão da mesma família a cada frase.`, '');
  L.push('## Extras do rosto', '', lista(P.EXTRAS), '');
  L.push('## Poses (mantidas)', '', '| pose | |', '|---|---|', tabela(P.POSES), '');
  L.push('## Gestos (curtos, numa palavra)', '', '| gesto | |', '|---|---|', tabela(P.GESTOS), '');
  L.push('## Ações (`acao: { quem: "nome:alvo" }`)', '', '| ação | |', '|---|---|', tabela(P.ACOES), '');
  L.push('## Objetos', '', '| objeto | tamanho (l×a×p m) | segura? | descrição |', '|---|---|---|---|');
  for (const [n, o] of Object.entries(OBJETOS as Record<string, DadosObjeto>)) L.push(`| \`${n}\` | ${o.tamanho.map(x => x.toFixed(2)).join('×')} | ${o.portatil ? 'sim' : ''} | ${o.descricao} |`);
  L.push('', '## Efeitos de cena (`fx` na cena)', '', '| fx | |', '|---|---|', tabela(FX), '');
  L.push('## Efeitos pontuais (`fx` na batida)', '', '| fx | |', '|---|---|', tabela(PONTUAIS), '');
  L.push('## Sons (`som` na batida)', '', '| som | |', '|---|---|', tabela(SONS), '');
  L.push('## Música (`musica: [início, meio, fim]`)', '', '| clima | |', '|---|---|', tabela(CLIMAS), '');
  return L.join('\n') + '\n';
}
