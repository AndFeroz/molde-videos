// COBERTURA: a imagem mostra o que a fala cita? Variedade de personagens/planos? Cenário com detalhe?
// npm run cobertura <nome>  → relatorios/cobertura.txt + cobertura.json. Sai com código 1 se houver falha GRAVE.
// Sem render: lê o plano compilado (historia.ts + tempos.json) e o roteiro. Alimenta os agentes `fidelidade` e `cenario`.
import fs from 'node:fs';
import path from 'node:path';
import type { Plano } from '../src/motor/nucleo/tipos';
import { dirProjeto, relDir, compilarProjeto } from './comum';

interface Achado { grave: boolean; tipo: 'fala' | 'variedade' | 'cenario'; t: number; palavra?: string; problema: string; conserto: string }
type Janela = { a: number; b: number };

const FERRAMENTAS = ['tocha', 'lampiao', 'pa', 'forcado', 'machado', 'martelo', 'picareta', 'mangueira', 'balde', 'saco', 'caixa', 'barril', 'carroca'];
/** palavra da fala (regex sobre a palavra normalizada) → objeto(s) que têm que aparecer na imagem */
export const OBJ: [RegExp, string[], string][] = [
  [/^(shovels?|spades?)$/, ['pa'], 'pá'], [/^(axes?|axe)$/, ['machado'], 'machado'], [/^(hammers?|mallets?)$/, ['martelo', 'engenhoca', 'engenhoca-disparada', 'engenhoca-ameaca', 'engenhoca-meio'], 'martelo'],
  [/^(pickaxes?|picks?)$/, ['picareta'], 'picareta'], [/^(buckets?|pails?)$/, ['balde'], 'balde'], [/^(lanterns?|lamps?|lamplight)$/, ['lampiao', 'tocha'], 'lampião'],
  [/^(torch|torches)$/, ['tocha'], 'tocha'], [/^(bells?)$/, ['sino', 'sino-navio'], 'sino'], [/^(cages?|canary|canaries|birds?)$/, ['gaiola', 'gaiola-caido', 'gaiola-oxigenio'], 'gaiola'],
  [/^(bread|loaf|loaves|baskets?)$/, ['cesta-paes'], 'cesta de pães'], [/^(scales?)$/, ['balanca'], 'balança'], [/^(books?|ledgers?)$/, ['livro'], 'livro'],
  [/^(letters?)$/, ['carta'], 'carta'], [/^(medals?)$/, ['medalha', 'medalha-grande', 'medalhao'], 'medalha'], [/^(tickets?|fines|fined)$/, ['multa'], 'multa'], [/^(bottles?|flasks?|beakers?)$/, ['garrafa', 'frasco', 'engenhoca', 'engenhoca-disparada', 'engenhoca-ameaca', 'engenhoca-meio'], 'garrafa/frasco'], [/^(boxes|box|crates?)$/, ['caixa', 'caixa-grande', 'caixa-tijolos', 'pilha-caixas'], 'caixa'],
  [/^(typewriters?)$/, ['maquina-escrever'], 'máquina de escrever'], [/^(trains?|locomotives?|railroad)$/, ['trem', 'vagao'], 'trem'], [/^(cats?|kittens?)$/, ['gato', 'gato-fantasma', 'gato-prefeito', 'gato-chefe', 'gato-dormindo', 'gato-siames'], 'gato'], [/^(atoms?|particles?)$/, ['lousa-atomo', 'engenhoca', 'engenhoca-disparada', 'engenhoca-ameaca', 'engenhoca-meio'], 'átomo (lousa/engenhoca)'], [/^(ghosts?)$/, ['gato-fantasma'], 'fantasma'], [/^(waterfalls?|falls|cliffs?)$/, ['queda-dagua'], 'cachoeira'],
  [/^(capsules?)$/, ['capsula'], 'cápsula'], [/^(drills?|drilling|rigs?|probe)$/, ['sonda'], 'sonda'],
  [/^(sacks?|bags?|grain)$/, ['saco'], 'saco'], [/^(barrels?|kegs?)$/, ['barril', 'barril-aberto'], 'barril'], [/^(tables?)$/, ['mesa'], 'mesa'], [/^(chairs?)$/, ['cadeira'], 'cadeira'],
  [/^(benche?s?)$/, ['banco'], 'banco'], [/^(cups?|mugs?)$/, ['caneca', 'xicara'], 'caneca'], [/^(stocks?|pillory)$/, ['tronco'], 'tronco'], [/^(hoses?)$/, ['mangueira'], 'mangueira'],
  [/^(pitchforks?)$/, ['forcado'], 'forcado'], [/^(beds?)$/, ['cama'], 'cama'], [/^(fireplaces?|hearth)$/, ['lareira'], 'lareira'],
];
const RE_EQUIP = /^(equipment|tools?|gear|supplies|belongings|instruments)$/;
const RE_DEIXAR = /^(left|leave|leaving|abandoned|abandon|dropped|drop|dumped|threw|throw)$/;
const RE_FUMACA = /^(smoke|smoking|smoky|smokes|fumes|steam)$/;
const RE_FOGO = /^(fire|fires|flames?|burning|burned|burnt|blaze|ablaze|inferno)$/;
const RE_CORRER = /^(ran|run|runs|running|rushed|rush|rushing|fled|flee|fleeing|escape|escaped|escaping|stampede|stampeded|raced|sprinted|bolted)$/;
const RE_MULTIDAO = /^(crowd|crowds|everyone|villagers|townspeople|workers|miners|men|soldiers|neighbors|people|citizens|sailors|farmers|mob|dozens|hundreds|thousands)$/;
const RE_EXPLOSAO = /^(explosion|explosions|exploded|explode|blast|boom|detonated|blew)$/;
const RE_CHUVA = /^(rain|raining|storm|thunder|downpour)$/;
const RE_NEVE = /^(snow|snowing|blizzard)$/;
const RE_CAIR = /^(collapsed|collapse|fainted)$/;
const RE_CAVAR = /^(dig|dug|digging)$/;

function objetosVisiveis(p: Plano, j: Janela): Set<string> {
  const s = new Set<string>();
  for (const o of p.objetosCena) if (o.t0 < j.b && o.t1 > j.a) s.add(o.tipo);
  for (const pe of Object.values(p.personagens)) {
    const ev = pe.segura;
    for (let i = 0; i < ev.length; i++) {
      const t0 = ev[i].t, t1 = i + 1 < ev.length ? ev[i + 1].t : p.duracao;
      if (ev[i].objeto && t0 < j.b && t1 > j.a) s.add(ev[i].objeto!);
    }
  }
  return s;
}
function personagensVisiveis(p: Plano, j: Janela) {
  return Object.entries(p.personagens).filter(([, pe]) => pe.presente.some(x => x.t0 < j.b && x.t1 > j.a)).map(([id]) => id);
}
function correndo(p: Plano, j: Janela) {
  return Object.entries(p.personagens).filter(([, pe]) => pe.trilha.some(x => x.modo === 'corre' && x.t0 < j.b && x.t1 > j.a)
    || pe.acoes.some(a => a.acao === 'corre' && a.t > j.a - 1 && a.t < j.b)).map(([id]) => id);
}
function fxCena(p: Plano, j: Janela) { return p.cenas.filter(c => c.t0 < j.b && c.t1 > j.a).flatMap(c => c.fx.map(f => f.split(':')[0])); }
function fxPontual(p: Plano, j: Janela) { return p.eventos.filter(e => e.tipo === 'fx' && e.t >= j.a - 0.3 && e.t <= j.b).map(e => e.valor.split(':')[0]); }
/** raio caindo ou cabelo pegando fogo também mostram "fogo"/"boom" */
const raio = (p: Plano, j: Janela) => fxPontual(p, j).some(f => f.startsWith('raio'));
const cabeloEmFogo = (p: Plano, j: Janela) => Object.values(p.personagens).some(pe => pe.extras.some(e => e.extra === 'cabelo-fogo' && e.t < j.b && e.t1 > j.a));
function fogoAtivo(p: Plano, j: Janela) {
  if (!p.fogo) return false;
  const min = Math.min(...p.fogo.chegada.filter(x => x < 1e8)); const max = Math.max(...p.fogo.chegada.filter(x => x < 1e8));
  return Number.isFinite(min) && min < j.b && max + p.fogo.queima > j.a;
}
const cobreFumaca = (p: Plano, j: Janela) => fxCena(p, j).some(f => ['fumaca', 'incendio', 'brasas'].includes(f)) || fxPontual(p, j).some(f => ['puff', 'explosao'].includes(f)) || fogoAtivo(p, j)
  || p.personagens && Object.values(p.personagens).some(pe => pe.extras.some(x => x.extra === 'fumaca' && x.t < j.b && x.t1 > j.a));

export function cobertura(p: Plano, roteiro: string) {
  const A: Achado[] = [];
  const add = (a: Achado) => { if (!A.some(x => x.tipo === a.tipo && x.problema === a.problema && Math.abs(x.t - a.t) < 3)) A.push(a); };
  const pals = p.tempos.palavras;
  const ferramentasNaTela = (j: Janela) => [...objetosVisiveis(p, j)].filter(o => FERRAMENTAS.includes(o));

  // 1) FALA → IMAGEM
  for (let k = 0; k < pals.length; k++) {
    const w = pals[k]; const n = w.norm; const j: Janela = { a: w.s - 0.4, b: w.e + 2.2 };
    const ant = pals.slice(Math.max(0, k - 3), k).map(x => x.norm);
    if (RE_FUMACA.test(n) && !cobreFumaca(p, j))
      add({ grave: true, tipo: 'fala', t: w.s, palavra: w.w, problema: `fala cita "${w.w}" mas não há fumaça na imagem`, conserto: `cena com fx 'fumaca:<marca>' (marca com fonte: lareira/chaminé/fogueira/fogo) ou batida fx 'puff'/'explosao' na palavra "${w.w}"; se a fonte for fogo, ponha a fonte em quadro` });
    if (RE_FOGO.test(n) && !(n === 'fires' && ['and', 'she', 'he'].includes(ant.at(-1) ?? '')) && !['tower', 'truck', 'station'].includes(pals[k + 1]?.norm) && !cabeloEmFogo(p, j) && !cobreFumaca(p, j) && !objetosVisiveis(p, j).has('tocha') && !objetosVisiveis(p, j).has('lareira'))
      add({ grave: true, tipo: 'fala', t: w.s, palavra: w.w, problema: `fala cita "${w.w}" mas não há fogo na imagem`, conserto: `fx 'incendio:<marca>' na cena, ação 'encosta-tocha' ou fogos: { nasce }` });
    const objs = OBJ.find(([re]) => re.test(n));
    if (objs && ![...objetosVisiveis(p, j)].some(o => objs[1].includes(o)))
      add({ grave: false, tipo: 'fala', t: w.s, palavra: w.w, problema: `fala cita "${w.w}" mas o objeto (${objs[2]}) não aparece`, conserto: `objetos: { id: { tipo: '${objs[1][0]}', em: '<marca>' } } na cena, ou segura: { quem: '${objs[1][0]}' }` });
    if (RE_EQUIP.test(n) && (ant.some(a => RE_DEIXAR.test(a)) || pals.slice(k + 1, k + 4).some(x => RE_DEIXAR.test(x.norm))) && ferramentasNaTela({ a: w.s - 0.4, b: w.e + 3 }).length < 3)
      add({ grave: true, tipo: 'fala', t: w.s, palavra: w.w, problema: `fala cita equipamento deixado/abandonado mas há menos de 3 ferramentas visíveis (${ferramentasNaTela({ a: w.s - 0.4, b: w.e + 3 }).join(', ') || 'nenhuma'})`, conserto: `espalhar 3–6 objetos de ferramenta (pa, picareta, martelo, machado, balde, tocha, lampiao, caixa, saco) pelo chão da cena com 'objetos', fora da mão de todo mundo` });
    if (RE_CORRER.test(n) && correndo(p, j).length < (ant.includes('him') || ant.includes('her') ? 1 : 2) && !ant.includes('not'))
      add({ grave: true, tipo: 'fala', t: w.s, palavra: w.w, problema: `fala cita correr/fugir ("${w.w}") e ${correndo(p, j).length ? 'só 1 pessoa corre' : 'ninguém corre'} na imagem`, conserto: `quem: { a: ['m1','m2','corre'], b: [...,'corre'], c: [...,'corre'] } ou batida acao 'corre:<marca>' em 2+ personagens (use figurantes), plano 'seguir' ou 'aberto'` });
    if (RE_MULTIDAO.test(n) && personagensVisiveis(p, j).length < 4 && !['men', 'people'].includes(n))
      add({ grave: false, tipo: 'fala', t: w.s, palavra: w.w, problema: `fala cita grupo ("${w.w}") e só ${personagensVisiveis(p, j).length} pessoa(s) aparecem`, conserto: 'adicionar figurantes ao elenco (4–6 no total) e deixá-los em quadro nessa cena' });
    if (RE_EXPLOSAO.test(n) && !raio(p, j) && !fxPontual(p, j).some(f => ['explosao', 'faiscas'].includes(f)))
      add({ grave: true, tipo: 'fala', t: w.s, palavra: w.w, problema: `fala cita "${w.w}" sem explosão na imagem`, conserto: `batida em "${w.w}" com fx 'explosao', flash e tremida` });
    if (RE_CHUVA.test(n) && !fxCena(p, j).includes('chuva') && !p.cenas.some(c => c.t0 < j.b && c.t1 > j.a && c.hora === 'tempestade'))
      add({ grave: false, tipo: 'fala', t: w.s, palavra: w.w, problema: `fala cita "${w.w}" sem chuva`, conserto: "fx: ['chuva'] ou hora 'tempestade'" });
    if (RE_NEVE.test(n) && !fxCena(p, j).includes('neve'))
      add({ grave: false, tipo: 'fala', t: w.s, palavra: w.w, problema: `fala cita "${w.w}" sem neve`, conserto: "fx: ['neve']" });
    if (RE_CAVAR.test(n) && !Object.values(p.personagens).some(pe => pe.acoes.some(a => a.acao === 'cava' && a.t > j.a - 1 && a.t < j.b + 1)))
      add({ grave: false, tipo: 'fala', t: w.s, palavra: w.w, problema: `fala cita cavar e ninguém cava`, conserto: "ação 'cava:<alvo>' com pá na mão" });
    if (RE_CAIR.test(n) && !Object.values(p.personagens).some(pe => pe.acoes.some(a => ['cai', 'senta'].includes(a.acao) && a.t > j.a - 1 && a.t < j.b + 1)) && !objetosVisiveis(p, j).has('gaiola-caido'))
      add({ grave: false, tipo: 'fala', t: w.s, palavra: w.w, problema: `fala cita queda/desmaio ("${w.w}") sem ação na imagem`, conserto: "ação 'cai' ou objeto 'gaiola-caido'" });
  }

  // 2) VARIEDADE: o mesmo personagem na tela o tempo todo? o mesmo plano repetido?
  const dur = p.duracao; const porFoco: Record<string, number> = {};
  for (const c of p.cenas) { const f = c.foco.length === 1 ? c.foco[0] : c.foco.join('+'); porFoco[f] = (porFoco[f] ?? 0) + (c.t1 - c.t0); }
  const ids = Object.keys(p.personagens);
  const soloPorPessoa: Record<string, number> = {};
  for (const [f, s] of Object.entries(porFoco)) for (const id of f.split('+')) if (ids.includes(id)) soloPorPessoa[id] = (soloPorPessoa[id] ?? 0) + s / f.split('+').length;
  const ordenado = Object.entries(soloPorPessoa).sort((a, b) => b[1] - a[1]);
  if (ids.length >= 3 && ordenado[0] && ordenado[0][1] / dur > 0.5)
    add({ grave: true, tipo: 'variedade', t: 0, problema: `"${ordenado[0][0]}" é o foco em ${Math.round(100 * ordenado[0][1] / dur)}% do vídeo (máx 50%)`, conserto: 'repartir o foco: close em quem escuta/reage, plano de outro personagem a cada 2–3 cenas' });
  let seq = 1;
  for (let i = 1; i <= p.cenas.length; i++) {
    const a = p.cenas[i - 1], b = p.cenas[i];
    if (b && a.foco.join() === b.foco.join() && a.lugar === b.lugar) { seq++; continue; }
    if (seq >= 4) { const ini = p.cenas[i - seq]; add({ grave: seq >= 5 || (a.t1 - ini.t0) > 14, tipo: 'variedade', t: ini.t0, problema: `${seq} cenas seguidas (${(a.t1 - ini.t0).toFixed(0)} s) com o mesmo foco "${a.foco.join('+')}" no mesmo lugar`, conserto: 'alternar foco (reação de outro personagem, objeto:<id>, marca:<lugar>, figurante) e mudar a marca/lugar' }); }
    seq = 1;
  }
  let sp = 1;
  for (let i = 1; i <= p.cenas.length; i++) {
    const a = p.cenas[i - 1], b = p.cenas[i];
    if (b && a.plano === b.plano && a.foco.join() === b.foco.join()) { sp++; continue; }
    if (sp >= 3) add({ grave: false, tipo: 'variedade', t: p.cenas[i - sp].t0, problema: `${sp} cenas seguidas com o mesmo plano "${a.plano}" e mesmo foco`, conserto: 'variar plano (aberto/medio/sobre-o-ombro/de-cima/seguir)' });
    sp = 1;
  }
  const planos = new Set(p.cenas.map(c => c.plano));
  if (p.cenas.length >= 8 && planos.size < 4) add({ grave: false, tipo: 'variedade', t: 0, problema: `só ${planos.size} tipos de plano em ${p.cenas.length} cenas`, conserto: 'usar pelo menos 4 tipos (aberto, medio, close-reacao, sobre-o-ombro, de-cima, seguir, revelar)' });
  const nunca = ids.filter(id => !(soloPorPessoa[id] > 0));
  if (nunca.length) add({ grave: false, tipo: 'variedade', t: 0, problema: `personagem(ns) que nunca são foco: ${nunca.join(', ')}`, conserto: 'dar a eles uma cena de reação/ação ou tirar do elenco' });
  const lugares = new Set(p.cenas.map(c => c.lugar));
  if (dur > 40 && lugares.size < 2) add({ grave: false, tipo: 'variedade', t: 0, problema: `${dur.toFixed(0)} s num lugar só`, conserto: 'trocar de lugar pelo menos 1 vez (ou mudar de marca/hora)' });

  // 3) CENÁRIO: cena longa sem figurante, objeto ou efeito
  const sozinho = (c: { t0: number; t1: number }) => personagensVisiveis(p, { a: c.t0, b: c.t1 }).length;
  for (const c of p.cenas) {
    const j = { a: c.t0, b: c.t1 }; const d = c.t1 - c.t0;
    const objs = objetosVisiveis(p, j).size, fx = fxCena(p, j).length + fxPontual(p, j).length + (fogoAtivo(p, j) ? 1 : 0);
    const pessoas = sozinho(c);
    if (d >= 3 && pessoas <= 1 && objs === 0 && fx === 0)
      add({ grave: d >= 6, tipo: 'cenario', t: c.t0, problema: `cena ${c.i + 1} (${c.t0.toFixed(0)}–${c.t1.toFixed(0)} s, "${c.ancora}") com ${pessoas} pessoa(s) e nenhum objeto/efeito: cenário vazio`, conserto: "objetos de ambiente (barril, caixa, carroca, banco, mesa, saco), 1–2 figurantes ao fundo, clima (fx: 'vaga_lumes', 'brasas', 'cinzas', 'chuva') e hora com luz marcante" });
    else if (d >= 5 && objs === 0 && fx === 0)
      add({ grave: false, tipo: 'cenario', t: c.t0, problema: `cena ${c.i + 1} (${c.t0.toFixed(0)}–${c.t1.toFixed(0)} s) sem objeto nem efeito (só gente)`, conserto: 'acrescentar 2–3 objetos do lugar e um efeito de ambiente' });
  }
  const totalObj = new Set(p.objetosCena.map(o => o.tipo)).size;
  if (dur > 40 && p.objetosCena.length < 4) add({ grave: false, tipo: 'cenario', t: 0, problema: `só ${p.objetosCena.length} objeto(s) de cenário no vídeo todo (${totalObj} tipos)`, conserto: 'meta: 2+ objetos de ambiente por lugar, coerentes com a fala' });
  if (!p.cenas.some(c => c.fx.length) && !p.fogo) add({ grave: false, tipo: 'cenario', t: 0, problema: 'nenhum efeito de ambiente (fx) no vídeo todo', conserto: "ao menos 1 clima/efeito coerente (brasas, poeira, chuva, vaga_lumes, cinzas)" });
  A.sort((a, b) => a.t - b.t);
  return A;
}

export async function comandoCobertura(nome: string) {
  const d = dirProjeto(nome);
  const { plano, relatorio } = await compilarProjeto(d);
  if (!plano) { console.log(relatorio.erros.slice(0, 15).join('\n')); process.exitCode = 1; return; }
  const A = cobertura(plano, fs.readFileSync(path.join(d, 'roteiro.txt'), 'utf8'));
  const graves = A.filter(a => a.grave);
  const linhas = [`COBERTURA ${nome}: ${graves.length} grave(s), ${A.length - graves.length} leve(s)`];
  for (const a of A) linhas.push(`${a.grave ? 'GRAVE' : 'leve '} [${a.tipo}] ${a.t.toFixed(1)}s: ${a.problema}\n      → ${a.conserto}`);
  if (!A.length) linhas.push('ok: a imagem cobre a fala, há variedade e o cenário tem detalhe');
  fs.writeFileSync(path.join(relDir(d), 'cobertura.txt'), linhas.join('\n'));
  fs.writeFileSync(path.join(relDir(d), 'cobertura.json'), JSON.stringify(A, null, 1));
  console.log(linhas.slice(0, 40).join('\n'));
  if (graves.length) process.exitCode = 1;
}
