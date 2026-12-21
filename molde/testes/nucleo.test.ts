import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acharAncora, tokenizar, ErroAncora } from '../src/motor/nucleo/palavras';
import { compilar } from '../src/motor/nucleo/compilar';
import { estado } from '../src/motor/nucleo/estado';
import { historia } from '../src/motor/historia';
import { temposFalsos } from './ajuda';

const ROT = 'He lit the big torch. The big one burned. "That\'s your harvest!" she yelled, and he smiled.';
const ps = tokenizar(ROT).palavras;

test('palavras: ocorrência 1-based e frases', () => {
  assert.deepEqual(acharAncora(ps, ['big', 1]), [3, 3]);
  assert.deepEqual(acharAncora(ps, ['big', 2]), [6, 6]);
  assert.deepEqual(acharAncora(ps, ['the big', 2]), [5, 6]);
  assert.deepEqual(acharAncora(ps, "That's"), [9, 9]);
  assert.deepEqual(acharAncora(ps, 'harvest!'), [11, 11]);
});
test('palavras: recusa ambígua e inexistente (com sugestão)', () => {
  assert.throws(() => acharAncora(ps, 'big'), (e: ErroAncora) => /aparece 2 vezes/.test(e.message));
  assert.throws(() => acharAncora(ps, ['big', 3]), /ocorrência 3 não existe/);
  assert.throws(() => acharAncora(ps, 'torc'), (e: ErroAncora) => e.sugestao === 'torch');
});

const base = () => historia({
  titulo: 't', elenco: { tom: { corpo: 'adulto' }, ana: { corpo: 'adulto' } },
  falas: [{ de: "That's", ate: 'harvest!', quem: 'ana' }],
  cenas: [
    { de: ['He', 1], lugar: 'campo', quem: { tom: 'centro' }, segura: { tom: 'tocha' } },
    { de: ['The', 1], quem: { ana: 'direita' }, foco: 'ana' },
    { de: "That's", foco: 'ana' },
  ],
  batidas: [{ em: 'smiled', rosto: { tom: 'feliz' }, flash: true }],
});

test('validar: nomes inexistentes trazem sugestão', () => {
  const h = base(); (h.cenas[0] as { lugar: string }).lugar = 'campu';
  const { relatorio } = compilar(h, temposFalsos(ROT));
  assert.ok(relatorio.erros.some(e => /lugar "campu" não existe \(quis dizer "campo"\?\)/.test(e)), relatorio.erros.join('\n'));
  const h2 = base(); (h2.batidas![0].rosto as Record<string, string>).tom = 'fliz';
  assert.ok(compilar(h2, temposFalsos(ROT)).relatorio.erros.some(e => /quis dizer "feliz"/.test(e)));
});
test('validar: cenas fora de ordem = sobreposição; palavra ambígua = erro', () => {
  const h = base(); h.cenas.push({ de: ['He', 1] });
  assert.ok(compilar(h, temposFalsos(ROT)).relatorio.erros.some(e => /sobreposição/.test(e)));
  const h2 = base(); h2.batidas!.push({ em: 'big', flash: true });
  assert.ok(compilar(h2, temposFalsos(ROT)).relatorio.erros.some(e => /aparece 2 vezes/.test(e)));
});
test('validar: fala entre aspas sem personagem vira aviso', () => {
  const h = base(); h.falas = [];
  assert.ok(compilar(h, temposFalsos(ROT)).relatorio.avisos.some(a => /não tem personagem/.test(a)));
});
test('estado: puro e determinístico; cenas cobrem o vídeo inteiro', () => {
  const { plano, relatorio } = compilar(base(), temposFalsos(ROT));
  assert.equal(relatorio.erros.length, 0, relatorio.erros.join('\n'));
  assert.equal(plano.cenas[0].t0, 0);
  for (let i = 1; i < plano.cenas.length; i++) assert.equal(plano.cenas[i].t0, plano.cenas[i - 1].t1);
  assert.equal(plano.cenas.at(-1)!.t1, plano.duracao);
  for (const t of [0, 1.1, 2.5, plano.duracao - 0.01]) assert.equal(JSON.stringify(estado(plano, t)), JSON.stringify(estado(plano, t)));
  const e = estado(plano, plano.tempos.palavras[10].s + 0.05);
  assert.ok(e.personagens.find(p => p.id === 'ana')?.falando, 'ana fala no trecho entre aspas');
  assert.ok(!e.personagens.find(p => p.id === 'tom')?.falando);
  assert.ok(plano.personagens.tom.rostos.some(r => r.auto), 'reações automáticas por frase');
});

test('rota a pé contorna a casa (porta-tom → aceiro no campo)', async () => {
  const { rotaAPe } = await import('../src/motor/nucleo/rota');
  const { lugar: getL, marca: getM } = await import('../src/motor/nucleo/lugares');
  const L = getL('campo'); const a = getM(L, 'porta-tom'), b = getM(L, 'aceiro');
  const r = rotaAPe(L, a, b);
  assert.ok(r.length > 2, 'devia ter desvio');
  const casa = L.colisores.find(c => c.nome === 'casa-tom')!;
  for (let i = 1; i < r.length; i++) for (let k = 0; k <= 20; k++) {
    const x = r[i - 1][0] + (r[i][0] - r[i - 1][0]) * k / 20, z = r[i - 1][1] + (r[i][1] - r[i - 1][1]) * k / 20;
    if (casa.tipo === 'caixa') assert.ok(!(Math.abs(x - casa.centro[0]) < casa.meio[0] && Math.abs(z - casa.centro[2]) < casa.meio[2]), `atravessa a casa em ${x.toFixed(1)},${z.toFixed(1)}`);
  }
});
