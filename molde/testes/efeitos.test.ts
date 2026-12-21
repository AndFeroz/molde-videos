// Testes do fogo e dos efeitos (puro, sem render): npm run testar efeitos
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { DefFogo, Estado, Lugar, Plano, Vec2 } from '../src/motor/nucleo/tipos';
import { chamasEm, NUNCA, queimaEm, simularFogo } from '../src/motor/efeitos/fogo';
import { estadoEfeitos, luzesDasChamas, MAX_LUZES_FOGO } from '../src/motor/efeitos/estado';
import { cartoesEm } from '../src/motor/efeitos/particulas';

const ALT = 0.9;
function lugarFalso(polys: Vec2[][], morro = 0): Lugar {
  return {
    nome: 'teste', descricao: '', interior: false, limites: [-50, -50, 50, 50], marcas: { centro: [0, 0] }, caminhos: {}, colisores: [], objetos: [],
    combustiveis: polys.map((p, i) => ({ nome: `c${i}`, tipo: 'trigo' as const, poligono: p, altura: ALT })), centro: 'centro', horaPadrao: 'tarde',
    altura: (_x: number, z: number) => morro * z,
  };
}
const ret = (x0: number, z0: number, x1: number, z1: number): Vec2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const def = (id: string, x: number, z: number, t0: number, o: Partial<DefFogo> = {}): DefFogo => ({ id, origem: { pos: [x, ALT, z] }, t0, velocidade: 0.5, vento: [0, 0], escala: 1, ...o });
const areaEm = (f: ReturnType<typeof simularFogo>, t: number) => f.chegada.filter(c => c <= t).length * f.grade.passo ** 2;

test('fogo nasce na origem e só depois se espalha', () => {
  const L = lugarFalso([ret(-20, -30, 20, -2)]);
  const f = simularFogo(L, [def('a', 1, -6, 3)], 60);
  assert.equal(chamasEm(f, L, 2.99).length, 0, 'nada antes da ignição');
  const cedo = chamasEm(f, L, 3.05);
  assert.ok(cedo.length >= 1 && cedo.length <= 3, `logo na ignição só a chaminha da origem (veio ${cedo.length})`);
  for (const c of cedo) assert.ok(Math.hypot(c.pos[0] - 1, c.pos[2] + 6) < 0.8, 'chama longe da origem no começo');
  const semente = cedo.reduce((a, b) => (a.tam < b.tam ? a : b));
  assert.ok(semente.tam < 0.3, 'nasce pequeno');
  // a primeira célula a queimar é a da origem; vizinhas depois; longe muito depois
  assert.equal(queimaEm(f, 1, -6, 3.01) > 0, true);
  assert.equal(queimaEm(f, 6, -6, 4), 0);
  assert.ok(queimaEm(f, 6, -6, 30) > 0);
});

test('a área em chamas cresce de pequena', () => {
  const L = lugarFalso([ret(-20, -30, 20, -2)]);
  const f = simularFogo(L, [def('a', 0, -15, 0)], 60);
  const a1 = areaEm(f, 0.5), a2 = areaEm(f, 4), a3 = areaEm(f, 12);
  assert.ok(a1 <= 1.5, `área inicial pequena (${a1} m²)`);
  assert.ok(a1 < a2 && a2 < a3, `cresce: ${a1} < ${a2} < ${a3}`);
  // o tamanho das chamas também começa pequeno
  const t0 = Math.max(...chamasEm(f, L, 0.3).map(c => c.tam)), t1 = Math.max(...chamasEm(f, L, 6).map(c => c.tam));
  assert.ok(t0 < t1 * 0.6, `chamas maiores depois (${t0.toFixed(2)} → ${t1.toFixed(2)})`);
});

test('vento empurra o fogo', () => {
  const L = lugarFalso([ret(-20, -40, 20, 0)]);
  const f = simularFogo(L, [def('a', 0, -20, 0, { vento: [0, 0.8] })], 60);
  const aFavor = queimaEm(f, 0, -12, 10), contra = queimaEm(f, 0, -28, 10);
  assert.ok(aFavor > 0 && contra === 0, 'a frente a favor do vento chega antes');
});

test('o fogo não atravessa célula sem combustível', () => {
  // dois campos separados por um aceiro de 3 m
  const L = lugarFalso([ret(-20, -30, -2, -2), ret(1, -30, 20, -2)]);
  const f = simularFogo(L, [def('a', -10, -15, 0)], 200);
  for (let i = 0; i < f.chegada.length; i++) {
    const x = f.grade.x0 + ((i % f.grade.nx) + 0.5) * f.grade.passo;
    if (f.altura[i] === 0) assert.equal(f.chegada[i], NUNCA, 'célula sem combustível nunca queima');
    if (x > 0.5) assert.equal(f.chegada[i], NUNCA, 'o outro campo não pega');
  }
});

test('contrafogo: o fogo que chega depois numa área queimada para', () => {
  const L = lugarFalso([ret(-15, -40, 15, 0)]);
  // incêndio grande longe (z=-38) andando para +z; contrafogo aceso perto (z=-6) bem antes de a frente chegar
  const f = simularFogo(L, [def('incendio', 0, -38, 0, { vento: [0, 0.6], escala: 3 }), def('contra', 0, -6, 1)], 300);
  let maxZIncendio = -Infinity, celulasContra = 0;
  for (let i = 0; i < f.chegada.length; i++) {
    if (f.chegada[i] >= NUNCA) continue;
    const z = f.grade.z0 + (Math.floor(i / f.grade.nx) + 0.5) * f.grade.passo;
    if (f.fonte[i] === 0) maxZIncendio = Math.max(maxZIncendio, z); else celulasContra++;
  }
  assert.ok(celulasContra > 50, 'o contrafogo queimou uma faixa');
  assert.ok(maxZIncendio < -8, `o incêndio parou antes do contrafogo (chegou até z=${maxZIncendio.toFixed(1)})`);
});

test('chamasEm: base sempre no topo do combustível (ou acima)', () => {
  const L = lugarFalso([ret(-20, -30, 20, -2)], 0.05); // morro
  const f = simularFogo(L, [def('a', 0, -15, 0)], 60);
  for (const t of [0.2, 1, 3, 8, 15]) for (const c of chamasEm(f, L, t)) {
    assert.ok(c.pos[1] >= L.altura(c.pos[0], c.pos[2]) + ALT - 1e-6, `base enterrada em t=${t}`);
  }
});

test('luz do fogo: pool fixo, nunca mais que MAX_LUZES_FOGO', () => {
  const L = lugarFalso([ret(-20, -30, 20, -2)]);
  const f = simularFogo(L, [def('a', -10, -15, 0), def('b', 10, -15, 0)], 60);
  const lz = luzesDasChamas(chamasEm(f, L, 8), 8);
  assert.ok(lz.length >= 1 && lz.length <= MAX_LUZES_FOGO);
  for (const l of lz) assert.ok(l.intensidade > 0 && l.intensidade < 400);
});

test('determinismo: mesmo t → mesmo resultado, em qualquer ordem', () => {
  const L = lugarFalso([ret(-20, -30, 20, -2)]);
  const defs = [def('a', 0, -15, 0, { vento: [0.3, 0.2] })];
  const f1 = simularFogo(L, defs, 60), f2 = simularFogo(L, defs, 60);
  assert.deepEqual(f1.chegada, f2.chegada);
  const ordem = [5, 1, 9, 5, 0.3, 9];
  const r = ordem.map(t => JSON.stringify(chamasEm(f1, L, t)));
  assert.equal(r[0], r[3]); assert.equal(r[2], r[5]);

  // estado e cartões (fumaça, brasas, chuva, pontuais) também
  const plano = {
    cenas: [{ i: 0, t0: 0, t1: 30, lugar: 'campo', hora: 'tarde', plano: 'aberto', foco: [], transicao: 'corte', fx: ['chuva', 'brasas', 'fumaca:centro', 'vaga_lumes'], dof: null, ancora: '' }],
    eventos: [{ t: 2, tipo: 'fx', valor: 'explosao', pos: [0, 1, 0] }, { t: 2.2, tipo: 'fx', valor: 'respingo', pos: [1, 0.3, 0] }],
    fogo: simularFogo(L, defs, 60),
  } as unknown as Plano;
  const est = (t: number) => {
    const ef = estadoEfeitos(plano, t, 'campo');
    return { t, cena: plano.cenas[0], lugar: 'campo', efeitos: ef, camera: { pos: [0, 2, 8], alvo: [0, 1, 0], fov: 40, rolagem: 0, dof: null, plano: 'aberto' } } as unknown as Estado;
  };
  const L2 = { ...L, nome: 'campo' } as Lugar;
  const a = JSON.stringify(cartoesEm(plano, est(2.3), L2)); cartoesEm(plano, est(7), L2);
  const b = JSON.stringify(cartoesEm(plano, est(2.3), L2));
  assert.equal(a, b);
  assert.ok(JSON.parse(a).length > 100, 'há cartões (chuva, fumaça, explosão...)');
});
