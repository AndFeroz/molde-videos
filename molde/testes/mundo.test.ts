// Testes do mundo (dados puros): objetos coerentes, marcas livres, peças apoiadas, combustíveis do campo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HORAS, LUGARES, OBJETOS } from '../src/motor/mundo/catalogo';
import type { DadosObjeto, Lugar } from '../src/motor/nucleo/tipos';
import { dentroColisor } from '../src/motor/camera/geometria';
import { apoio, minPegada, CALADO } from '../src/motor/mundo/lugares/base';

const objs = OBJETOS as Record<string, DadosObjeto>;
const lugs = LUGARES as unknown as Record<string, Lugar>;

test('8 lugares e 5 horas', () => {
  for (const n of ['vila', 'campo', 'interior-casa', 'praca', 'rua', 'porto', 'mina', 'estrada', 'navio']) assert.ok(lugs[n], n);
  for (const h of ['manha', 'tarde', 'por-do-sol', 'noite', 'tempestade']) assert.ok(h in HORAS, h);
});

test('objetos: ≥25, tamanhos e pegas coerentes com gente de 1,75 m', () => {
  assert.ok(Object.keys(objs).length >= 25);
  for (const [n, o] of Object.entries(objs)) {
    assert.ok(o.descricao.length > 5, n);
    assert.ok(o.tamanho.every(v => v > 0 && v < 25), `${n}: tamanho`);
    if (o.portatil) {
      assert.ok(o.pega, `${n}: portátil sem pega`);
      assert.ok(Math.max(...o.tamanho) <= 1.7, `${n}: grande demais para a mão`);
      const [w, h, d] = o.tamanho; const p = o.pega!;
      assert.ok(Math.abs(p[0]) <= w * 0.75 + 0.02 && p[1] >= 0 && p[1] <= h * 1.35 && Math.abs(p[2]) <= d + 0.02, `${n}: pega fora do objeto`);
    }
    if (o.ponta) assert.ok(o.ponta[1] >= 0 && o.ponta[1] <= o.tamanho[1] * 1.1 + 0.05, `${n}: ponta fora`);
  }
  // escala relativa
  assert.ok(objs.xicara.tamanho[1] < 0.12 && objs.casa.tamanho[1] >= 7 && objs.igreja.tamanho[1] >= 15);
  // tocha: pega embaixo, chama em cima
  assert.ok(objs.tocha.pega![1] < objs.tocha.tamanho[1] * 0.4 && objs.tocha.ponta![1] >= objs.tocha.tamanho[1] && objs.tocha.luz);
});

test('marcas dentro dos limites e fora dos colisores; marcas obrigatórias', () => {
  for (const L of Object.values(lugs)) {
    for (const m of ['centro', 'esquerda', 'direita', 'frente', 'fundo']) assert.ok(L.marcas[m], `${L.nome}: falta ${m}`);
    assert.ok(L.marcas[L.centro], `${L.nome}: centro`);
    const [x0, z0, x1, z1] = L.limites;
    for (const [n, [x, z]] of Object.entries(L.marcas)) {
      // 'fora-N' = marca do lado de fora de um interior (gente vista pela janela): fica além da parede de propósito
      if (!n.startsWith('fora-') && !n.startsWith('vidro-')) assert.ok(x >= x0 && x <= x1 && z >= z0 && z <= z1, `${L.nome}.${n} fora dos limites`);
      // 'tampo-N' = em cima de um móvel (só para objetos)
      if (!/^(tampo|na)-/.test(n)) for (const c of L.colisores) assert.ok(!dentroColisor([x, L.altura(x, z) + 0.1, z], c, 0.2), `${L.nome}.${n} dentro de ${c.nome}`);
    }
    assert.ok(L.objetos.length >= 10, `${L.nome}: cenário vazio`);
    assert.ok(L.colisores.length >= 3, `${L.nome}: poucos colisores`);
  }
  const c = lugs.campo.marcas;
  for (const m of ['rua', 'casa-tom', 'porta-tom', 'igreja', 'praca', 'carroca', 'trigo', 'campo-meio', 'borda-campo', 'colina', 'mirante']) assert.ok(c[m], `campo: falta ${m}`);
});

test('objetos de cenário apoiados: nenhuma base flutua > 3 cm (menor altura sob a pegada)', () => {
  for (const L of Object.values(lugs)) for (const o of L.objetos) {
    assert.ok(o.tipo in objs, `${L.nome}: tipo ${o.tipo}`);
    assert.ok(Math.abs(o.pos[1] - apoio(L as never, o.tipo, o.pos[0], o.pos[2], o.giro ?? 0, o.escala ?? 1)) < 1e-6, `${L.nome}: ${o.tipo} fora do apoio`);
    if (o.tipo in CALADO && o.pos[1] > L.altura(o.pos[0], o.pos[2])) continue; // boia
    const m = minPegada(L.altura, o.tipo, o.pos[0], o.pos[2], o.giro ?? 0, o.escala ?? 1, 9);
    assert.ok(o.pos[1] <= m + 0.03, `${L.nome}: ${o.tipo} (${o.pos[0]};${o.pos[2]}) flutua ${(o.pos[1] - m).toFixed(2)} m`);
  }
});

test('nenhum caminho cruza colisor', () => {
  for (const L of Object.values(lugs)) for (const [n, pts] of Object.entries(L.caminhos)) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1]; const k = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.25));
      for (let j = 0; j <= k; j++) {
        const x = ax + (bx - ax) * j / k, z = az + (bz - az) * j / k;
        for (const c of L.colisores) assert.ok(!dentroColisor([x, L.altura(x, z) + 0.3, z], c, 0.2), `${L.nome}.${n} cruza ${c.nome} em (${x.toFixed(1)};${z.toFixed(1)})`);
      }
    }
  }
});

test('campo: geografia do Backfire', () => {
  const L = lugs.campo; const nomes = L.combustiveis.map(c => c.tipo);
  assert.ok(nomes.includes('trigo') && nomes.includes('mato'));
  const trigo = L.combustiveis.find(c => c.tipo === 'trigo')!;
  assert.ok(trigo.altura > 0.7 && trigo.altura < 1.1);
  const zs = trigo.poligono.map(p => p[1]); assert.ok(Math.max(...zs) > -2 && Math.min(...zs) < -35);
  const h = (n: string) => L.altura(...L.marcas[n]);
  assert.ok(h('colina') > h('borda-campo') && h('borda-campo') > h('trigo') && h('mirante') > 5, 'morro sobe');
  assert.ok(Math.abs(h('casa-tom')) < 0.01, 'vila plana');
  const igreja = L.colisores.filter(c => c.nome === 'igreja');
  assert.ok(igreja.some(c => c.tipo === 'caixa' && c.centro[1] + c.meio[1] >= 15), 'igreja alta');
  // faixa sem combustível entre as casas e o trigo
  const tom = L.colisores.find(c => c.nome === 'casa-tom')!; assert.equal(tom.tipo, 'caixa');
  if (tom.tipo === 'caixa') assert.ok(tom.centro[2] - tom.meio[2] > Math.max(...zs) + 2);
});
