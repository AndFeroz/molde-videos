import test from 'node:test';
import assert from 'node:assert/strict';
import { historia } from '../src/motor/historia';
import { compilar } from '../src/motor/nucleo/compilar';
import { estado } from '../src/motor/nucleo/estado';
import { corForca, especBlocos } from '../src/motor/personagens/blocos/spec';
import { CABELOS, CHAPEUS, CORPOS, ROUPAS } from '../src/motor/personagens/catalogo';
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
  assert.deepEqual(['0,1', '5', '50', '200', '1.000'].map(corForca), ['#c9ced8', '#5fd35f', '#4aa8ff', '#ff9a2e', '#ff3b3b']);
});
