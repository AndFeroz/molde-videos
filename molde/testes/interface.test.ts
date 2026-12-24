import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acharAncora, tokenizar } from '../src/motor/nucleo/palavras';
import { compilar } from '../src/motor/nucleo/compilar';
import { legendaEm } from '../src/motor/nucleo/estado';
import { historia } from '../src/motor/historia';
import { botoesEm, contadorEm, escreverForca, lerForca, numeroEm } from '../src/motor/interface/serie';
import { temposFalsos } from './ajuda';

const ROT = 'O pé do Tico é fraco. Água fria! "É agora", disse ele. Carregou baldes: zero vírgula dois! Vira cem na hora. Treinar ou comer?';
test('português: acentos ficam e frase com É/Á separa', () => {
  const { palavras, frases } = tokenizar(ROT);
  assert.deepEqual(palavras.slice(0, 6).map(p => p.norm), ['o', 'pé', 'do', 'tico', 'é', 'fraco']);
  assert.equal(frases[1], 'Água fria!'); assert.ok(frases[2].startsWith('"É'));
  assert.deepEqual(acharAncora(palavras, 'pé'), [1, 1]);
  assert.equal(tokenizar('pe\u0301').palavras[0].norm, 'pé');   // acento decomposto
});

const base = () => historia({
  titulo: 't', idioma: 'pt', voz: { nome: 'pm_alex' }, elenco: { tico: { corpo: 'magro-alto', estilo: 'blocos', forca: '0,1' }, nina: { corpo: 'adulto' } },
  falas: [{ de: 'agora', ate: 'agora', quem: 'tico' }],
  cenas: [{ de: ['O', 1], lugar: 'porto', quem: { tico: 'cais' }, objetos: { gato: { tipo: 'gato', em: 'cais' }, peixe: { tipo: 'peixe-dourado', em: 'cais', forca: '???' } } }],
  interface: {
    serie: { nome: 'O PESCADOR', parte: 1 }, contador: { quem: 'tico', titulo: 'FORÇA DO TICO' },
    forcas: { tico: [{ em: 'dois', valor: '0,2' }, { em: 'cem', valor: '100', por: 0.5 }], nina: '5', 'objeto:gato': '0,3' },
    cartoes: [{ em: 'fraco', nome: 'TICO', cargo: 'pescador' }], botoes: { em: 'Treinar', opcoes: ['TREINAR', 'COMER'] },
  },
});
test('interface: número muda, promessa volta, contador conta e botões ficam até o fim', () => {
  const tp = temposFalsos(ROT); const { plano, relatorio } = compilar(base(), tp);
  assert.deepEqual(relatorio.erros, []);
  const s = (a: string) => tp.palavras[acharAncora(tp.palavras, a)[0]].s; const i = plano.interface!; const n = i.numeros.find(x => x.id === 'tico')!;
  assert.equal(plano.personagens.tico.visual.forca, undefined);
  assert.equal(i.numeros.find(x => x.id === 'objeto:peixe')!.base, '???'); assert.ok(plano.objetosCena.every(o => !o.forca));   // o número não sai duas vezes
  assert.equal(numeroEm(n, 0)!.valor, '0,1'); assert.equal(numeroEm(n, s('dois') + 0.01)!.valor, '0,2');
  assert.equal(numeroEm(n, s('cem') + 0.01)!.valor, '100'); assert.equal(numeroEm(n, s('cem') + 0.6)!.valor, '0,2');
  assert.equal(contadorEm(i, 0), null); assert.equal(contadorEm(i, s('dois') + 0.01)!.valor, '0,1'); assert.equal(contadorEm(i, s('dois') + 0.6)!.valor, '0,2');
  assert.equal(botoesEm(i, s('treinar') - 0.1), null); assert.ok(botoesEm(i, plano.duracao));
  assert.equal(legendaEm(plano, s('é agora') + 0.01)!.palavra, 'É');
});
test('interface: erros de nome e de número; sem `interface` nada muda', () => {
  const h = base(); (h.interface!.forcas as Record<string, string>)['objeto:gata'] = '1'; (h.interface!.forcas as Record<string, string>).nina = 'cinco';
  const e = compilar(h, temposFalsos(ROT)).relatorio.erros; assert.ok(e.some(x => /objeto:gata/.test(x)) && e.some(x => /"cinco" não é número/.test(x)));
  const h2 = base(); delete h2.interface; const p = compilar(h2, temposFalsos(ROT)).plano;
  assert.ok(!('interface' in p)); assert.equal(p.personagens.tico.visual.forca, '0,1');
  assert.equal(lerForca('1.000'), 1000); assert.equal(escreverForca(1000, 0), '1.000'); assert.equal(escreverForca(0.15, 2), '0,15');
});
