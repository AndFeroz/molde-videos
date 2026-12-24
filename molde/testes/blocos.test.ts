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
test('pescador partes 2 a 6: as duas aberturas compilam, e o roteiro.txt de cada projeto é o mesmo das cenas', async () => {
  const fs = await import('node:fs');
  for (const n of [2, 3, 4, 5, 6]) {
    const m = await import(`../src/historias/pescador/parte-${n}/historia.ts`);
    for (const ab of ['A', 'B'] as const) {
      const { historia: h, roteiro } = m.montar(ab), onde = `parte ${n}${ab}`;
      assert.equal(fs.readFileSync(new URL(`../../projects/pescador-parte-${n}-${ab.toLowerCase()}/roteiro.txt`, import.meta.url), 'utf8').trim(), roteiro.trim(), onde);
      const palavras = roteiro.split(/\s+/).length; assert.ok(palavras >= 165 && palavras <= 170, `${onde}: ${palavras} palavras`);
      const { plano, relatorio } = compilar(h, temposFalsos(roteiro, 0.34)); assert.deepEqual(relatorio.erros, [], onde);
      assert.ok(plano!.interface!.vencedor && !!plano!.interface!.botoes === (n < 6), onde);
      for (const o of plano!.objetosCena) if (!['linha', 'corda-viva', 'vara-pesca', 'bocarra-olhos'].includes(o.tipo)) assert.ok(PECAS[o.tipo], `${onde}: falta a peça ${o.tipo}`);
    }
  }
});
test('cena isolada: quem estava sentado na cena anterior aparece em pé depois do corte, e "ja" abre a cena no meio da ação', () => {
  const h = historia({ titulo: 'x', elenco: { a: { corpo: 'adulto', estilo: 'blocos' } }, cenas: [
    { de: 'one', lugar: 'porto', quem: { a: { x: 0, z: -10, nivel: 2 } }, ja: { a: 'senta' } }, { de: 'five', isolada: true, transicao: 'corte', quem: { a: { x: 1, z: -8 } } }] });
  const { plano, relatorio } = compilar(h, temposFalsos('One two three four five six seven eight.')); assert.deepEqual(relatorio.erros, []);
  const p = (t: number) => estado(plano!, t).personagens[0]; assert.equal(p(0.05).pos[1], 2); assert.equal(p(1.5).pos[1], 0);
  assert.ok(p(0.05).cabeca[1] - 2 < 1.2 && p(1.6).cabeca[1] > 1.3);
});
