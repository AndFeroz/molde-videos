import test from 'node:test';
import assert from 'node:assert/strict';
import { historia } from '../src/motor/historia';
import { compilar } from '../src/motor/nucleo/compilar';
import { estado } from '../src/motor/nucleo/estado';
import { corForca, especBlocos } from '../src/motor/personagens/blocos/spec';
import { CABELOS, CHAPEUS, CORPOS, ROUPAS } from '../src/motor/personagens/catalogo';
import { usaBlocos } from '../src/motor/mundo/blocos/cenario';
import { PECAS } from '../src/motor/mundo/blocos/pecas';
import { LUGARES } from '../src/motor/mundo/catalogo';
import { temposFalsos } from './ajuda';

const montar = (estilo?: 'blocos') => {
  const h = historia({
    titulo: 'x', elenco: { a: { corpo: 'magro-alto', roupa: 'camisa-amarela', chapeu: 'touca-vermelha', cabelo: 'cacheado', ...(estilo ? { estilo } : {}) } },
    cenas: [{ de: 'one', lugar: 'porto', foco: 'a', quem: { a: ['cais', 'pier'] }, segura: { a: 'balde' } }], batidas: [{ em: 'four', gesto: { a: 'acena-esq' } }],
  });
  const { plano, relatorio } = compilar(h, temposFalsos('One two three four five six seven eight.')); assert.deepEqual(relatorio.erros, []); return plano!;
};

test('blocos: estilo só acrescenta o esqueleto; o cartão continua igual', () => {
  const a = montar(), b = montar('blocos');
  for (const t of [0.1, 0.9, 1.6, 2.1]) {
    const ea = estado(a, t), eb = estado(b, t); const d = eb.personagens[0].desenho as { esq3d?: { pes: number[][]; bracos: unknown[] } };
    assert.equal('esq3d' in ea.personagens[0].desenho, false);
    assert.ok(d.esq3d && JSON.stringify(d.esq3d).indexOf('null') < 0 && d.esq3d.pes.length === 2 && d.esq3d.bracos.length === 2);
    delete d.esq3d; assert.deepEqual(eb, { ...ea, cena: eb.cena });
  }
});
test('blocos: toda combinação do catálogo vira receita válida; ajustes valem', () => {
  for (const corpo of Object.keys(CORPOS)) for (const roupa of Object.keys(ROUPAS)) { const s = especBlocos({ corpo, roupa }); assert.ok(s.prop.tronco.every(x => x > 0.3) && s.cores.camisa.startsWith('#')); }
  for (const chapeu of Object.keys(CHAPEUS)) assert.ok(especBlocos({ corpo: 'adulto', chapeu }).chapeu);
  for (const cabelo of Object.keys(CABELOS)) assert.ok(especBlocos({ corpo: 'adulto', cabelo }).cabelo);
  assert.equal(especBlocos({ corpo: 'adulto', blocos: { cores: { calca: '#123456' } } }).cores.calca, '#123456');
  assert.deepEqual(['0,1', '5', '50', '200', '1.000'].map(corForca), ['#d5dae4', '#5fd35f', '#4aa8ff', '#ff9a2e', '#ff3b3b']);
});
test('blocos: cenário em blocos só liga com personagem em blocos, e o porto tem todas as peças', () => {
  assert.equal(usaBlocos(montar()), false); assert.equal(usaBlocos(montar('blocos')), true);
  for (const o of LUGARES.porto.objetos) assert.ok(PECAS[o.tipo], o.tipo);
});
test('blocos: vila completa e peças da parte 1 do pescador', async () => {
  const { TICO, NINA, BENTO, BRASA } = await import('../src/historias/pescador/elenco');
  for (const o of LUGARES.vila.objetos) assert.ok(PECAS[o.tipo], o.tipo);
  for (const t of ['bocarra', 'peixe-dourado', 'gato', 'martelo', 'poco', 'cesta-paes', 'balde', 'carroca']) assert.ok(PECAS[t], t);
  assert.deepEqual([TICO, NINA, BENTO, BRASA].map(v => especBlocos(v).forca), ['0,1', '5', '50', '200']);
});
test('pescador parte 1: 23 cenas compilam com tempos fictícios, e as peças das partes 2 a 6 existem', async () => {
  const fs = await import('node:fs'); const h = (await import('../src/historias/pescador/parte-1/historia')).default;
  const rot = fs.readFileSync(new URL('../../projects/pescador-parte-1/roteiro.txt', import.meta.url), 'utf8');
  const { plano, relatorio } = compilar(h, temposFalsos(rot, 0.34)); assert.deepEqual(relatorio.erros, []); assert.equal(plano!.cenas.length, 23);
  assert.ok(plano!.interface!.botoes && plano!.interface!.cartoes.length === 5 && plano!.interface!.dividida!.length === 1);
  for (const t of ['bolota', 'gaiola-grande', 'gaiola-aberta', 'chave', 'corda', 'corda-rolo', 'rede', 'rede-cheia', 'pier-quebrado', 'farol', 'porta-ferro', 'porta-ferro-aberta', 'lampiao', 'quepe', 'bigorna']) assert.ok(PECAS[t], t);
});
