// Cada checagem precisa ACUSAR o erro quando ele é colocado de propósito.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { compilar } from '../src/motor/nucleo/compilar';
import { estado } from '../src/motor/nucleo/estado';
import { historia } from '../src/motor/historia';
import { lugar } from '../src/motor/nucleo/lugares';
import { checarEstado } from '../tools/checar/estado';
import { MOLDE, PY } from '../tools/comum';
import type { Estado, Plano } from '../src/motor/nucleo/tipos';
import { temposFalsos } from './ajuda';

const ROT = 'Tom walks across the field holding a torch. His neighbor looks worried and frowns at him. Then Tom smiles and lowers the torch to the wheat.';
const H = () => historia({
  titulo: 'chk', elenco: { tom: { corpo: 'adulto' }, ana: { corpo: 'adulto' } },
  cenas: [
    { de: ['Tom', 1], lugar: 'campo', quem: { tom: ['esquerda', 'direita'] }, segura: { tom: 'tocha' }, foco: 'tom' },
    { de: 'His', quem: { ana: 'centro' }, foco: 'ana', plano: 'medio' },
    { de: 'Then', foco: 'tom', plano: 'close-reacao' },
  ],
  batidas: [{ em: 'frowns', rosto: { ana: 'feliz' } }, { em: 'wheat', acao: { tom: 'encosta-tocha:trigo' } }],
  fogos: { f: { nasce: { tocha: 'tom' } } },
});
const P = (): Plano => { const { plano, relatorio } = compilar(H(), temposFalsos(ROT)); assert.equal(relatorio.erros.length, 0, relatorio.erros.join('\n')); return plano; };
const tipos = (r: ReturnType<typeof checarEstado>) => new Set(r.marcas.map(m => m.tipo));
const comErro = (f: (e: Estado, p: Plano, t: number) => void) => (p: Plano, t: number) => { const e = estado(p, t); f(e, p, t); return e; };

test('checar estado: câmera dentro de geometria', () => {
  const p = P(); const L = lugar('campo'); const c = L.colisores[0];
  const r = checarEstado(p, 3, comErro((e, _p, t) => { if (t > 1 && t < 2) e.camera.pos = [...c.centro]; }));
  assert.ok(tipos(r).has('camera-dentro'));
});
test('checar estado: foco tapado e fora do quadro', () => {
  const p = P(); const L = lugar('campo');
  const r = checarEstado(p, 3, comErro((e, _p, t) => {
    const f = e.personagens[0]; if (!f) return;
    if (t > 1 && t < 2) L.colisores.push({ tipo: 'caixa', centro: [(e.camera.pos[0] + f.olhos[0]) / 2, f.olhos[1], (e.camera.pos[2] + f.olhos[2]) / 2], meio: [0.4, 0.4, 0.4], nome: 'tapume' });
    if (t > 3 && t < 3.5) e.camera.alvo = [e.camera.pos[0] + 50, e.camera.pos[1], e.camera.pos[2]];
  }));
  L.colisores.splice(L.colisores.findIndex(c => c.nome === 'tapume'));
  assert.ok(tipos(r).has('foco-tapado'), JSON.stringify(r.porTipo));
  assert.ok(tipos(r).has('foco-fora'));
});
test('checar estado: pé deslizando e pé flutuando', () => {
  const p = P();
  const r = checarEstado(p, 1, comErro((e, _p, t) => { for (const c of e.personagens) { c.apoio = [true, true]; c.pes = [[c.pes[0][0] + t * 0.9, c.pes[0][1] + (t > 2 && t < 2.2 ? 0.3 : 0), c.pes[0][2]], c.pes[1]]; } }));
  assert.ok(tipos(r).has('pe-desliza')); assert.ok(tipos(r).has('pe-flutua'));
});
test('checar estado: objeto segurado longe da mão, objeto flutuando, personagem atravessando', () => {
  const p = P(); const c = lugar('campo').colisores[0];
  const r = checarEstado(p, 3, comErro((e, _p, t) => {
    for (const o of e.objetos) if (o.preso && t > 1 && t < 2) o.pos = [o.pos[0], o.pos[1] - 0.4, o.pos[2]];
    if (t > 2 && t < 3) e.objetos.push({ id: 'caixote', tipo: 'caixa', lugar: e.lugar, pos: [0, 1.2, 0], quat: [0, 0, 0, 1], escala: 1 });
    if (t > 3 && t < 4 && e.personagens[0]) e.personagens[0].pos = [c.centro[0], 0, c.centro[2]];
  }));
  assert.ok(tipos(r).has('objeto-longe-da-mao')); assert.ok(tipos(r).has('objeto-flutua')); assert.ok(tipos(r).has('atravessa'));
});
test('checar estado: objeto dentro da caixa-grande não conta como flutuando; solto no ar conta', () => {
  const p = P(); const poe = (comCaixa: boolean) => checarEstado(p, 3, comErro((e, _p, t) => {
    if (t < 2 || t > 3) return;
    if (comCaixa) e.objetos.push({ id: 'cx', tipo: 'caixa-grande', lugar: e.lugar, pos: [0, 0, 0], quat: [0, 0, 0, 1], escala: 1 });
    e.objetos.push({ id: 'g', tipo: 'gato', lugar: e.lugar, pos: [0, 0.95, 0], quat: [0, 0, 0, 1], escala: 1 });
  })).marcas.some(m => m.tipo === 'objeto-flutua' && m.detalhe.startsWith('g '));
  assert.equal(poe(true), false); assert.equal(poe(false), true);
});
test('checar estado: expressão atrasada em relação à palavra', () => {
  const p = P(); const rw = p.personagens.ana.rostos.find(x => !x.auto && x.expressao === 'feliz')!;
  const r = checarEstado(p, 1, comErro((e, _p, t) => { const a = e.personagens.find(x => x.id === 'ana'); if (a && t < rw.t + 0.25 && a.expressao === 'feliz') a.expressao = 'neutro'; }));
  assert.ok(tipos(r).has('expressao-atrasada'), JSON.stringify(r.porTipo));
});
test('checar estado: fogo sem ponto de origem', () => {
  const p = P(); assert.ok(p.fogo, 'o fogo da tocha foi simulado');
  p.fogo!.defs[0].origem.pos = undefined;
  assert.ok(tipos(checarEstado(p, 6)).has('fogo-sem-origem'));
});

test('checar vídeo: preto, branco, congelado, faixas, estourado e loudness', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'molde-chk-'));
  const mp4 = path.join(dir, 'ruim.mp4'), js = path.join(dir, 'r.json');
  const r1 = spawnSync(PY, [path.join(MOLDE, 'testes', 'video_ruim.py'), mp4], { encoding: 'utf8' });
  assert.equal(r1.status, 0, r1.stderr);
  const r2 = spawnSync(PY, [path.join(MOLDE, 'tools', 'checar', 'video.py'), mp4, js], { encoding: 'utf8' });
  assert.equal(r2.status, 0, r2.stderr);
  const v = JSON.parse(fs.readFileSync(js, 'utf8')); const ts = new Set(v.marcas.map((m: { tipo: string }) => m.tipo));
  for (const t of ['preto', 'branco', 'congelado', 'faixas', 'estourado']) assert.ok(ts.has(t), `não acusou ${t}: ${[...ts].join(',')}`);
  const faixas = v.marcas.filter((m: { tipo: string }) => m.tipo === 'faixas');
  assert.ok(faixas.every((m: { de: number }) => m.de >= 40 && m.de <= 41), 'faixas só no quadro quebrado (sem falso positivo)');
  assert.ok(v.lufs != null && v.lufs < -20, 'mediu LUFS do áudio de teste');
  assert.equal(v.arquivo.largura, 540);
});

test('checar estado: acusa dois personagens um dentro do outro', () => {
  const p = P();
  const r = checarEstado(p, 3, comErro((e, _p, t) => { if (t > 2.5 && t < 3.5 && e.personagens.length > 1) e.personagens[1].pos = [...e.personagens[0].pos]; }));
  assert.ok(tipos(r).has('sobrepostos'));
});

test('checar estado: acusa zoom na cara (rosto > 35%) e objeto encostando no rosto', () => {
  const p = P(); assert.ok(!tipos(checarEstado(p, 3)).has('rosto-grande'), 'o planejador já não deixa o rosto passar do limite');
  const r = checarEstado(p, 3, comErro((e, _p, t) => {
    const f = e.personagens[0]; if (!f) return;
    if (t > 1 && t < 2) { e.camera.alvo = [...f.cabeca]; e.camera.pos = [f.cabeca[0], f.cabeca[1], f.cabeca[2] + 0.55]; }
    const o = e.objetos.find(x => x.preso === f.id); if (o && t > 3 && t < 3.5) o.ponta = [...f.cabeca];
  }));
  assert.ok(tipos(r).has('rosto-grande'), JSON.stringify(r.porTipo));
  assert.ok(tipos(r).has('objeto-no-rosto'), JSON.stringify(r.porTipo));
});
