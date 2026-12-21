import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compilar } from '../src/motor/nucleo/compilar';
import { estado, objetoNaMao, rotQuat } from '../src/motor/nucleo/estado';
import { historia } from '../src/motor/historia';
import { animarPersonagem } from '../src/motor/personagens/animar';
import { EXPRESSOES, GESTOS, POSES, ACOES } from '../src/motor/personagens/catalogo';
import { objeto } from '../src/motor/nucleo/lugares';
import { v3 } from '../src/motor/nucleo/util';
import { temposFalsos } from './ajuda';

const ROT = 'Tom walks across the yard. He stops and points at the barn. "Look at that!" he said. Then he lit the dry grass slowly. Everyone gasped.';
const h = () => historia({
  titulo: 't', elenco: { tom: { corpo: 'adulto', roupa: 'macacao-azul', chapeu: 'palha' }, ana: { corpo: 'crianca', roupa: 'vestido-azul', cabelo: 'trancas' } },
  falas: [{ de: '"Look', ate: 'that!"', quem: 'tom' }],
  cenas: [
    { de: 'Tom', lugar: 'campo', quem: { tom: ['esquerda', 'direita'], ana: 'centro' }, segura: { tom: 'tocha' } },
    { de: 'Then', quem: { tom: 'direita' } },
  ],
  batidas: [
    { em: 'points', gesto: { tom: 'aponta' }, rosto: { tom: 'surpreso' } },
    { em: 'lit', acao: { tom: 'encosta-tocha' } },
    { em: 'gasped', rosto: { ana: 'chocado' } },
  ],
});
const T = temposFalsos(ROT);
const { plano, relatorio } = compilar(h(), T, { semFogo: true });
const Q = (t: number) => Math.floor(t * 30 + 1e-6);
const palavra = (w: string) => T.palavras.find(p => p.w.replace(/["!.,]/g, '').toLowerCase() === w)!;

test('catálogo: ≥40 expressões, famílias com ≥3, poses/gestos/ações', () => {
  assert.equal(relatorio.erros.length, 0, relatorio.erros.join('\n'));
  assert.ok(Object.keys(EXPRESSOES).length >= 40);
  const fam: Record<string, number> = {};
  for (const e of Object.values(EXPRESSOES)) fam[e.familia] = (fam[e.familia] ?? 0) + 1;
  for (const [f, n] of Object.entries(fam)) assert.ok(n >= 3, `família ${f} com ${n}`);
  assert.ok(Object.keys(POSES).length >= 10 && Object.keys(GESTOS).length >= 15 && Object.keys(ACOES).length >= 15);
});

test('caminhada: pé de apoio desliza < 1 cm por quadro e fica no chão', () => {
  const tom = plano.personagens.tom; const seg = tom.trilha.find(s => s.modo === 'anda')!;
  let ant = null as ReturnType<typeof animarPersonagem> | null; let apoiados = 0;
  for (let q = Q(seg.t0); q <= Q(seg.t1) + 3; q++) {
    const ep = animarPersonagem(plano, tom, q / 30, null);
    if (ant) for (const k of [0, 1]) if (ep.apoio[k] && ant.apoio[k]) {
      const d = Math.hypot(ep.pes[k][0] - ant.pes[k][0], ep.pes[k][2] - ant.pes[k][2]);
      assert.ok(d < 0.01, `pé ${k} deslizou ${d.toFixed(3)} m no quadro ${q}`); apoiados++;
      assert.ok(Math.abs(ep.pes[k][1]) < 0.005, 'pé de apoio no chão');
    }
    ant = ep;
  }
  assert.ok(apoiados > 10, 'houve apoio');
  // o corpo andou de verdade
  const a = animarPersonagem(plano, tom, seg.t0, null).pos, b = animarPersonagem(plano, tom, seg.t1, null).pos;
  assert.ok(v3.dist(a, b) > 3);
});

test('expressão troca 2–4 quadros antes da palavra; gesto termina 0–3 antes', () => {
  const tom = plano.personagens.tom; const w = palavra('points'); const qw = Q(w.s);
  let qe = -1; for (let q = qw - 10; q <= qw; q++) if (animarPersonagem(plano, tom, q / 30, null).expressao === 'surpreso') { qe = q; break; }
  assert.ok(qw - qe >= 2 && qw - qe <= 4, `expressão ${qw - qe} q antes`);
  let qg = -1, qfim = -1;
  for (let q = qw - 15; q <= qw + 3; q++) if (animarPersonagem(plano, tom, q / 30, null).gesto === 'aponta') { if (qg < 0) qg = q; }
  assert.ok(qw - qg >= 5 && qw - qg <= 9, `gesto começa ${qw - qg} q antes`);
  // fim do golpe: a mão para de avançar (mede pelo desenho)
  const mao = (q: number) => (animarPersonagem(plano, tom, q / 30, null).desenho as { bracos: { mao: [number, number] }[] }).bracos[0].mao;
  for (let q = qg; q <= qw; q++) { const a = mao(q), b = mao(q + 1); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.012) { qfim = q; break; } }
  assert.ok(qfim >= 0 && qw - qfim >= 0 && qw - qfim <= 3, `golpe termina ${qw - qfim} q antes`);
});

test('boca mexe só dentro da fala', () => {
  const tom = plano.personagens.tom; const f = tom.falas[0];
  let dentro = 0;
  for (let q = 0; q < plano.quadros; q++) {
    const t = q / 30; if (!tom.presente.some(p => t >= p.t0 && t < p.t1)) continue;
    const ab = (animarPersonagem(plano, tom, t, null).desenho as { rosto: { abre: number } }).rosto.abre;
    const fala = t >= f.t0 && t < f.t1;
    if (!fala) assert.equal(ab, 0, `boca aberta fora da fala em ${t}`); else if (ab > 0.05) dentro++;
  }
  assert.ok(dentro > 3);
  for (let q = 0; q < plano.quadros; q += 7) { const t = q / 30; const ana = plano.personagens.ana; if (ana.presente.some(p => t >= p.t0 && t < p.t1)) assert.equal((animarPersonagem(plano, ana, t, null).desenho as { rosto: { abre: number } }).rosto.abre, 0); }
});

test('determinístico (ordem dos quadros não importa)', () => {
  const ts = [3.1, 0.2, 5.5, 1.7, 3.1, 0.2];
  const a = ts.map(t => JSON.stringify(estado(plano, t)));
  assert.equal(a[0], a[4]); assert.equal(a[1], a[5]);
  assert.equal(JSON.stringify(animarPersonagem(plano, plano.personagens.tom, 2.2, null)), JSON.stringify(animarPersonagem(plano, plano.personagens.tom, 2.2, null)));
});

test('mão: pega do objeto a < 2 cm da mão; tocha encosta no chão em t+0,12 s', () => {
  for (let q = 0; q < plano.quadros; q += 5) {
    const e = estado(plano, q / 30);
    for (const ep of e.personagens) {
      const o = objetoNaMao(ep); if (!o) continue;
      const d = objeto(o.tipo); const pega = v3.add(o.pos, rotQuat(o.quat, d.pega!));
      assert.ok(v3.dist(pega, ep.maos[ep.segura!.mao].pos) < 0.02);
    }
  }
  const w = palavra('lit'); const ep = animarPersonagem(plano, plano.personagens.tom, w.s + 0.12, null);
  const o = objeto('tocha'); const mao = ep.maos.dir;
  const ponta = v3.add(mao.pos, v3.mul(mao.eixo, o.ponta![1] - o.pega![1]));
  assert.ok(ponta[1] < 0.08, `ponta a ${ponta[1].toFixed(3)} m do chão`);
  assert.ok(Math.hypot(ponta[0] - ep.pos[0], ponta[2] - ep.pos[2]) > 0.35, 'ponta à frente do corpo');
  // com câmera real a ponta é a mesma (não depende da câmera)
  const e2 = animarPersonagem(plano, plano.personagens.tom, w.s + 0.12, { pos: [ep.pos[0] + 4, 1.6, ep.pos[2] + 3], alvo: ep.pos, fov: 40, rolagem: 0, dof: null, plano: '' });
  const p2 = v3.add(e2.maos.dir.pos, v3.mul(e2.maos.dir.eixo, o.ponta![1] - o.pega![1]));
  assert.ok(v3.dist(ponta, p2) < 0.01, `ponta muda com a câmera: ${v3.dist(ponta, p2).toFixed(3)}`);
});

test('tocha no combustível: a ponta encosta no meio/topo do trigo, ainda alcançável', () => {
  const R2 = 'Tom stands near the field. He lights the wheat.';
  const T2 = temposFalsos(R2);
  const { plano: p2, relatorio: r2 } = compilar(historia({
    titulo: 't', elenco: { tom: { corpo: 'adulto' } },
    cenas: [{ de: 'Tom', lugar: 'campo', quem: { tom: 'trigo' }, segura: { tom: 'tocha' } }],
    batidas: [{ em: 'lights', acao: { tom: 'encosta-tocha:campo-meio' } }],
  }), T2, { semFogo: true });
  assert.equal(r2.erros.length, 0, r2.erros.join('\n'));
  const w = T2.palavras.find(p => p.w === 'lights')!;
  const ep = animarPersonagem(p2, p2.personagens.tom, w.s + 0.12, null);
  const o = objeto('tocha'); const mao = ep.maos.dir;
  const ponta = v3.add(mao.pos, v3.mul(mao.eixo, o.ponta![1] - o.pega![1]));
  const L = p2.cenas[0].lugar; void L;
  assert.ok(ponta[1] > 0.3 && ponta[1] < 0.75, `ponta a ${ponta[1].toFixed(2)} m (esperado ~0,5 no trigo)`);
});

test('objeto na mão nunca encosta no rosto (sentado, em pé, gesticulando)', () => {
  const R = 'Tom sits down on the grass. He holds the torch and talks for a while about the fire. Then he stands up and points far away.';
  const hs = historia({
    titulo: 'senta', elenco: { tom: { corpo: 'adulto', roupa: 'macacao-azul' }, ana: { corpo: 'crianca' } },
    cenas: [{ de: 'Tom', lugar: 'campo', quem: { tom: 'centro' }, segura: { tom: 'tocha' } }],
    batidas: [{ em: 'sits', acao: { tom: 'senta' } }, { em: 'stands', acao: { tom: 'levanta' } }, { em: 'points', gesto: { tom: 'aponta' } }],
  });
  const { plano: p, relatorio: r } = compilar(hs, temposFalsos(R), { semFogo: true });
  assert.equal(r.erros.length, 0, r.erros.join('\n'));
  let pior = Infinity, qp = -1;
  for (let q = 0; q < p.quadros; q++) {
    const e = estado(p, q / 30);
    for (const ep of e.personagens) {
      const o = e.objetos.find(x => x.preso === ep.id); if (!o || !o.ponta) continue;
      const d = objeto(o.tipo); const pega = v3.add(o.pos, rotQuat(o.quat, d.pega ?? [0, d.tamanho[1] * 0.3, 0]));
      const HH = (ep.desenho as { HH: number }).HH;
      const dist = distSeg(pega, o.ponta, ep.cabeca) / HH;
      if (dist < pior) { pior = dist; qp = q; }
    }
  }
  assert.ok(pior >= 1.2, `objeto a ${pior.toFixed(2)} HH do centro da cabeça no quadro ${qp}`);
});
function distSeg(a: [number, number, number], b: [number, number, number], p: [number, number, number]) {
  const ab = v3.sub(b, a); const u = Math.max(0, Math.min(1, v3.dot(v3.sub(p, a), ab) / Math.max(1e-9, v3.dot(ab, ab))));
  return v3.dist(v3.add(a, v3.mul(ab, u)), p);
}
