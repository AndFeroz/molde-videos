import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compilar } from '../src/motor/nucleo/compilar';
import { estado } from '../src/motor/nucleo/estado';
import { historia } from '../src/motor/historia';
import { lugar } from '../src/motor/nucleo/lugares';
import { fracaoRosto, problemaCamera, projetar } from '../src/motor/camera/geometria';
import { temposFalsos } from './ajuda';
import type { Colisor } from '../src/motor/nucleo/tipos';

const ROT = 'He walks to the field with a torch. You see, the fire is coming down the hill fast. His neighbor runs out and yells at him. "Are you crazy?" Tom just smiles and keeps walking. Nobody in town understands what he is doing yet. Then the wind changes and everybody stops to watch.';
const H = () => historia({
  titulo: 'cam', elenco: { tom: { corpo: 'adulto' }, ana: { corpo: 'adulto' } },
  falas: [{ de: 'Are', ate: 'crazy?', quem: 'ana' }],
  cenas: [
    { de: ['He', 1], lugar: 'campo', quem: { tom: ['esquerda', 'direita'] }, foco: 'tom' },
    { de: 'You see', plano: 'aberto' },
    { de: 'His', quem: { ana: 'centro' }, foco: 'ana' },
    { de: 'Are', plano: 'sobre-o-ombro', foco: 'ana' },
    { de: 'Tom', plano: 'close-reacao', foco: 'tom' },
    { de: 'Nobody', plano: 'revelar', foco: 'tom' },
    { de: 'Then', plano: 'crash-zoom', foco: 'ana' },
  ],
});

test('câmera: composição ~1 s, glides de 18–40 quadros, poucos cortes', () => {
  const { plano, relatorio } = compilar(H(), temposFalsos(ROT));
  assert.equal(relatorio.erros.length, 0, relatorio.erros.join('\n'));
  const chaves = plano.tomadas.flatMap(t => t.chaves);
  const media = plano.duracao / chaves.length;
  assert.ok(media > 0.7 && media < 1.8, `uma composição a cada ${media.toFixed(2)} s`);
  for (const tm of plano.tomadas) tm.chaves.forEach((k, j) => {
    if (j === 0 || k.corte) return;
    const q = k.dur * 30; if (tm.plano === 'crash-zoom' || tm.plano === 'revelar') return;
    assert.ok(q >= 17.9 && q <= 40.1, `glide de ${q.toFixed(1)} quadros na cena ${tm.cena + 1}`);
  });
  const bruscas = plano.tomadas.filter(t => t.cena > 0 && (t.transicao === 'corte' || t.transicao === 'chicote')).length;
  assert.ok(bruscas <= Math.max(4, Math.round(plano.duracao / 60 * 7)), `${bruscas} trocas bruscas`);
});

test('câmera: nunca parada (nenhum trecho de 4+ quadros sem movimento) e foco no quadro', () => {
  const { plano } = compilar(H(), temposFalsos(ROT));
  let parado = 0, maxParado = 0, fora = 0;
  let ant = estado(plano, 0).camera;
  for (let q = 1; q < plano.quadros; q++) {
    const e = estado(plano, q / 30); const c = e.camera;
    const mov = Math.hypot(c.pos[0] - ant.pos[0], c.pos[1] - ant.pos[1], c.pos[2] - ant.pos[2]) + Math.abs(c.fov - ant.fov) * 0.05;
    parado = mov < 1e-4 ? parado + 1 : 0; maxParado = Math.max(maxParado, parado); ant = c;
    const tm = plano.tomadas.find(t => q / 30 >= t.t0 && q / 30 < t.t1);
    const foco = tm?.foco[0];
    const ep = e.personagens.find(p => p.id === foco);
    const k0 = tm?.chaves[0]; const emTransicao = !!k0 && !k0.corte && k0.dur > 0 && q / 30 < k0.t + k0.dur + 0.05;
    const comp = !!tm && tm.chaves.some((k, j) => j > 0 && !k.corte && q / 30 >= k.t && q / 30 < k.t + k.dur);
    if (ep && !emTransicao && !comp) { const s = projetar(c, ep.olhos); if (!s || s[0] < 0.02 || s[0] > 0.98 || s[1] < 0.02 || s[1] > 0.98) fora++; }
  }
  assert.ok(maxParado < 4, `câmera parada por ${maxParado} quadros`);
  assert.ok(fora / plano.quadros < 0.03, `foco fora do quadro em ${fora} quadros`);
});

// várias falas seguidas com closes e dois crash-zooms a 3 s um do outro
const ROT2 = 'Tom looks at the hill. "What is that?" he asks. Ana turns around fast. "It is fire!" she yells. Tom drops his hat. "Run!" he screams. Ana runs to the barn. "Help us!" she cries. The wind blows harder now.';
const H2 = () => historia({
  titulo: 'rosto', elenco: { tom: { corpo: 'adulto' }, ana: { corpo: 'crianca' } },
  falas: [{ de: 'What', ate: 'asks', quem: 'tom' }, { de: 'It', ate: 'yells', quem: 'ana' }, { de: 'Run', ate: 'screams', quem: 'tom' }, { de: 'Help', ate: 'cries', quem: 'ana' }],
  cenas: [
    { de: ['Tom', 1], lugar: 'campo', quem: { tom: 'esquerda', ana: 'direita' }, foco: 'tom' },
    { de: 'What', foco: 'tom' },
    { de: ['Ana', 1], plano: 'crash-zoom', foco: 'ana' },
    { de: 'It', foco: 'ana' },
    { de: ['Tom', 2], plano: 'crash-zoom', foco: 'tom' },
    { de: 'Run', plano: 'close-reacao', foco: 'tom' },
    { de: ['Ana', 2], foco: 'ana' },
    { de: 'Help', plano: 'close-reacao', foco: 'ana' },
    { de: 'wind', plano: 'aberto' },
  ],
});

test('câmera: rosto nunca passa de 35% da altura do quadro (closes, creep e crash-zoom)', () => {
  for (const [h, rot] of [[H(), ROT], [H2(), ROT2]] as const) {
    const { plano } = compilar(h, temposFalsos(rot));
    assert.equal(plano.ritmo.rostoMax, 0.35);
    let pior = 0, qPior = -1;
    for (let q = 0; q < plano.quadros; q++) {
      const e = estado(plano, q / 30);
      for (const p of e.personagens) {
        const f = fracaoRosto(e.camera, p.cabeca, (p.desenho as { HH: number }).HH);
        if (f != null && f > pior) { pior = f; qPior = q; }
      }
    }
    assert.ok(pior <= 0.355, `${plano.titulo}: rosto com ${(pior * 100).toFixed(0)}% do quadro no quadro ${qPior}`);
  }
});

test('câmera: no máximo 1 crash-zoom a cada ~10 s e reações com planos médios', () => {
  const { plano } = compilar(H2(), temposFalsos(ROT2));
  const crashes = plano.tomadas.filter(t => t.plano === 'crash-zoom').map(t => plano.cenas[t.cena].t0);
  for (let i = 1; i < crashes.length; i++) assert.ok(crashes[i] - crashes[i - 1] >= 9.5, `crash-zooms a ${(crashes[i] - crashes[i - 1]).toFixed(1)} s`);
  assert.ok(crashes.length >= 1, 'o primeiro crash-zoom pedido continua');
  // em cenas de fala/reação, pelo menos 40% do tempo é plano médio (não close)
  let medio = 0, total = 0;
  for (let q = 0; q < plano.quadros; q++) {
    const e = estado(plano, q / 30); const tm = plano.tomadas.find(t => q / 30 >= t.t0 && q / 30 < t.t1);
    const p = e.personagens.find(x => x.id === tm?.foco[0]); if (!p) continue;
    const f = fracaoRosto(e.camera, p.cabeca, (p.desenho as { HH: number }).HH); if (f == null) continue;
    total++; if (f < 0.22) medio++;
  }
  assert.ok(medio / total >= 0.4, `só ${(medio / total * 100).toFixed(0)}% de planos médios`);
});

test('câmera: corte seco cai na palavra (sem adiantar) e mostra o foco logo de cara', () => {
  for (const [h, rot] of [[H(), ROT], [H2(), ROT2]] as const) {
    const { plano } = compilar(h, temposFalsos(rot));
    for (const tm of plano.tomadas) {
      if (tm.cena === 0 || tm.transicao === 'glide' || tm.transicao === 'chicote') continue;
      assert.ok(Math.abs(tm.t0 - plano.cenas[tm.cena].t0) < 1e-6, `cena ${tm.cena + 1}: ${tm.transicao} ${(plano.cenas[tm.cena].t0 - tm.t0).toFixed(2)} s antes da palavra`);
    }
  }
});

test('câmera: desvia de parede que tapa o foco e nunca fica dentro de colisor', () => {
  const h = H();
  const base = compilar(h, temposFalsos(ROT)).plano;
  // põe um muro entre a câmera escolhida e o Tom na cena 5 (close) e replaneja
  const tm = base.tomadas[4]; const e = estado(base, (tm.t0 + tm.t1) / 2);
  const tom = e.personagens.find(p => p.id === 'tom')!;
  const meio: [number, number, number] = [(e.camera.pos[0] + tom.olhos[0]) / 2, tom.olhos[1], (e.camera.pos[2] + tom.olhos[2]) / 2];
  const muro: Colisor = { tipo: 'caixa', centro: meio, meio: [1.5, 3, 0.2], nome: 'muro-teste', giro: Math.atan2(e.camera.pos[0] - tom.olhos[0], e.camera.pos[2] - tom.olhos[2]) * 180 / Math.PI };
  const L = lugar('campo'); L.colisores.push(muro);
  try {
    const { plano } = compilar(h, temposFalsos(ROT));
    const t = (plano.tomadas[4].t0 + plano.tomadas[4].t1) / 2;
    const e2 = estado(plano, t); const tom2 = e2.personagens.find(p => p.id === 'tom')!;
    assert.equal(problemaCamera(L, e2.camera.pos, [tom2.olhos]), null);
    for (let q = 0; q < plano.quadros; q += 3) {
      const c = estado(plano, q / 30).camera; const p = problemaCamera(L, c.pos, []);
      assert.ok(!p || !p.startsWith('câmera dentro'), `quadro ${q}: ${p}`);
    }
  } finally { L.colisores.pop(); }
});

test('flashes: ~1 a cada 8 s no total e nunca dois a menos de 2 s', () => {
  for (const [h, rot] of [[H(), ROT], [H2(), ROT2]] as const) {
    const { plano } = compilar(h, temposFalsos(rot));
    const fl = plano.eventos.filter(e => e.tipo === 'flash').map(e => e.t).sort((a, b) => a - b);
    assert.ok(fl.length <= Math.max(1, Math.round(plano.duracao / 8)) + 1, `${fl.length} flashes em ${plano.duracao.toFixed(0)} s`);
    for (let i = 1; i < fl.length; i++) assert.ok(fl[i] - fl[i - 1] >= 1.98, `flashes a ${(fl[i] - fl[i - 1]).toFixed(1)} s`);
  }
});
