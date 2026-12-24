// CÂMERA AUTOMÁTICA (dono: motor/camera). Puro.
// Por cena: escolhe o tipo de plano (se a história não disse), o foco, o lado (azimute) com fundo interessante e sem
// nada tapando, e cria uma nova COMPOSIÇÃO a cada ~1 s (glide 18–40 quadros). Entre cenas: glide quando dá, corte seco
// só em salto grande (≈7 por minuto), chicote, dissolve na troca de lugar. Toda pausa tem aproximação lenta (creep).
import { animarPersonagem, medidas } from '../personagens/animar';
import { acaoEm } from '../personagens/acoes';
import { segmentoEm } from '../nucleo/trilha';
import type { CenaPlano, ChaveCamera, EstadoCamera, Lugar, Plano, TomadaPlano, Vec3 } from '../nucleo/tipos';
import { lugar as getLugar, noChao } from '../nucleo/lugares';
import { objeto as getObjeto } from '../nucleo/lugares';
import { posObjeto } from '../nucleo/estado';
import { posicaoNaTrilha, presenteEm } from '../nucleo/trilha';
import { clamp, easeOut, hashStr, lerp, rnd, sss, v3 } from '../nucleo/util';
import { CORPOS } from '../personagens/catalogo';
import { chamasEm } from '../efeitos/fogo';
import { fracaoRosto, problemaCamera, projetar, type Obstaculo } from './geometria';

const deg = Math.PI / 180;
const FOV = 40;
const TAN_V = Math.tan(FOV / 2 * deg);
const TAN_H = TAN_V * 9 / 16;

interface Alvo { chao: Vec3; olhos: Vec3; altura: number; /** largura (m) para caber no plano de grupo */ largura?: number; id?: string; /** altura da cabeça (m; 0 = não é personagem) e limites de rosto do ritmo */ cabeca?: number; rostoClose?: number; rostoMax?: number; /** centro do prédio da marca: a câmera fica do lado oposto, de frente para ele */ predio?: Vec3 }
interface Rig { pos: Vec3; alvo: Vec3; fov: number; rolagem: number }

const alturaDe = (plano: Plano, id: string) => (CORPOS as Record<string, { altura: number }>)[plano.personagens[id]?.visual.corpo]?.altura ?? 1.75;
const cabecaDe = (plano: Plano, id: string) => medidas(plano.personagens[id]?.visual.corpo ?? 'adulto').HH;
const tanM = (fov: number) => Math.tan(fov / 2 * deg);
/** rosto no plano médio (fração da altura do quadro): criança também fica em plano médio de verdade */
const ROSTO_MEDIO = 0.17;

function alvoEm(plano: Plano, L: Lugar, foco: string, t: number): Alvo {
  if (foco in plano.personagens) {
    const h = alturaDe(plano, foco); const chao = noChao(L, posicaoNaTrilha(plano.personagens[foco], t)); const nv = segmentoEm(plano.personagens[foco], t)?.nivel; if (nv != null) chao[1] = nv;
    return { chao, olhos: v3.add(chao, [0, h * 0.84, 0]), altura: h, id: foco, cabeca: cabecaDe(plano, foco), rostoClose: plano.ritmo.rostoClose, rostoMax: plano.ritmo.rostoMax };
  }
  if (foco.startsWith('marca:')) {
    const m = L.marcas[foco.slice(6)] ?? L.marcas[L.centro]; const chao = noChao(L, m);
    // marca de um prédio (igreja, casa...): enquadra o prédio inteiro pela altura do colisor mais alto a até 8 m
    let h = 2; let predio: Vec3 | undefined;
    for (const c of L.colisores) {
      const d = Math.hypot(c.centro[0] - m[0], c.centro[2] - m[1]) - (c.tipo === 'caixa' ? Math.max(c.meio[0], c.meio[2]) : c.raio);
      const topo = c.centro[1] + (c.tipo === 'caixa' ? c.meio[1] : c.altura / 2) - chao[1];
      if (d < 8 && topo > h) { h = topo; predio = c.centro; }
    }
    return { chao, olhos: v3.add(chao, [0, h > 2 ? h * 0.5 : 1.4, 0]), altura: h, predio };
  }
  if (foco.startsWith('objeto:')) {
    const mesmos = plano.objetosCena.filter(x => x.id === foco.slice(7)); const o = mesmos.find(x => t >= x.t0 && t < x.t1) ?? mesmos[0];
    if (!o) { const chao = noChao(L, L.marcas[L.centro]); return { chao, olhos: v3.add(chao, [0, 0.8, 0]), altura: 1.2 }; }
    const p = posObjeto(o, t), chao = noChao(L, [p[0], p[2]]), tam = getObjeto(o.tipo).tamanho; const h = p[1] - chao[1] + tam[1] * o.escala;
    return { chao, olhos: v3.add(chao, [0, Math.max(0.3, h - 0.2), 0]), altura: Math.max(0.7, h), largura: tam[0] * o.escala };
  }
  if (foco === 'fogo' && plano.fogo) {
    const ch = chamasEm(plano.fogo, L, t, 400);
    if (ch.length) {
      let s: Vec3 = [0, 0, 0], tam = 0; for (const c of ch) { s = v3.add(s, c.pos); tam = Math.max(tam, c.tam); }
      const chao = v3.mul(s, 1 / ch.length); return { chao, olhos: v3.add(chao, [0, Math.min(6, tam * 1.2), 0]), altura: Math.max(2, tam * 2.5) };
    }
    const d = plano.fogo.defs[0]; const chao = d.origem.pos ?? noChao(L, L.marcas[L.centro]);
    return { chao, olhos: v3.add(chao, [0, 0.6, 0]), altura: 1.5 };
  }
  const chao = noChao(L, L.marcas[L.centro]); return { chao, olhos: v3.add(chao, [0, 1.4, 0]), altura: 2 };
}


/** foco com várias coisas (personagens, marca:, objeto:): alvo no centro do grupo + maior separação entre elas (m) */
function alvoGrupo(plano: Plano, L: Lugar, foco: string[], principal: string, t: number): { a: Alvo; sep: number; eixo: number } {
  const a = alvoEm(plano, L, principal, t);
  const todos = foco.map(f => alvoEm(plano, L, f, t)).filter(x => x);
  if (todos.length < 2) return { a, sep: 0, eixo: NaN };
  // ponta a ponta: distância entre centros + meia largura de cada um; `eixo` = direção da maior separação
  let sep = 0, eixo = 0, cx = a.chao[0], cz = a.chao[2]; for (const x of todos) for (const y of todos) {
    const d = Math.hypot(x.chao[0] - y.chao[0], x.chao[2] - y.chao[2]); const lx = (x.largura ?? 0.7) / 2, ly = (y.largura ?? 0.7) / 2; const s = d + lx + ly;
    // centro do grupo = meio entre as BORDAS (não entre os centros): objeto largo de um lado não fica cortado
    if (x !== y && s > sep) { const k = d > 1e-6 ? 0.5 + (ly - lx) / (2 * d) : 0.5; cx = x.chao[0] + (y.chao[0] - x.chao[0]) * k; cz = x.chao[2] + (y.chao[2] - x.chao[2]) * k; sep = s; eixo = d > 0.3 ? Math.atan2(y.chao[0] - x.chao[0], y.chao[2] - x.chao[2]) : NaN; }
  }
  const altura = Math.max(...todos.map(x => x.altura));
  const dx = cx - a.chao[0], dz = cz - a.chao[2];
  return { eixo, a: { ...a, altura, chao: [a.chao[0] + dx, a.chao[1], a.chao[2] + dz], olhos: [a.olhos[0] + dx, a.olhos[1], a.olhos[2] + dz], cabeca: undefined }, sep };
}

/** câmera para um tipo de plano, olhando o alvo a partir do azimute `az` (0 = câmera em +Z do alvo) */
function enquadrar(tipo: string, a: Alvo, az: number, k: { dist?: number; alt?: number; grupo?: number; mira?: number } = {}): Rig {
  const dir: Vec3 = [Math.sin(az), 0, Math.cos(az)];
  const larg = k.grupo ?? 0;                                  // separação entre focos (m)
  const caber = (alturaQuadro: number) => alturaQuadro / (2 * TAN_V);
  const caberL = (l: number) => l / (2 * TAN_H);
  let d: number, h: number, alvo: Vec3, fov = FOV, rol = 0;
  switch (tipo) {
    case 'aberto': d = Math.max(16, caberL(larg * 1.6), a.altura > 3 ? caber(a.altura * 1.7) : 0); h = Math.max(6.5, a.altura * 0.5); alvo = v3.add(a.chao, [0, Math.max(1.6, a.altura * 0.45), 0]); fov = 46; break;
    case 'de-cima': d = 4.5; h = 13; alvo = v3.add(a.chao, [0, 0.3, 0]); fov = 44; break;
    case 'revelar': d = Math.max(14, caberL(larg * 1.6)); h = 4.5; alvo = v3.add(a.chao, [0, 1.8, 0]); fov = 44; break;
    case 'close-reacao': case 'crash-zoom': d = Math.max(a.cabeca ? a.cabeca / (a.rostoClose ?? 0.27) / (2 * tanM(38)) : caber(a.altura * 0.62), caberL(larg * 1.3)); h = a.olhos[1] - a.chao[1] - 0.05; alvo = v3.add(a.olhos, [0, -0.12, 0]); fov = 38; break;
    case 'gancho': d = Math.max(caber(a.altura * 1.05), caberL(larg * 1.3)); h = 0.75; alvo = v3.add(a.chao, [0, a.altura * 0.72, 0]); fov = 42; rol = -3; break;
    case 'sobre-o-ombro': d = Math.max(caber(a.altura * 0.9), 2.6); h = a.olhos[1] - a.chao[1] + 0.05; alvo = v3.add(a.olhos, [0, -0.25, 0]); fov = 38; break;
    case 'seguir': d = Math.max(caber(a.altura * 1.5), caberL(larg * 1.4)); h = 1.9; alvo = v3.add(a.chao, [0, a.altura * 0.6, 0]); break;
    default: /* medio, aproximar-lento, chicote */ d = Math.max(caber(a.altura * 1.45), caberL(larg * 1.12), a.cabeca ? a.cabeca / ROSTO_MEDIO / (2 * TAN_V) : 0); h = 1.35; alvo = v3.add(a.chao, [0, a.altura * 0.55, 0]);
  }
  d *= k.dist ?? 1; h += k.alt ?? 0; if (k.mira) alvo = v3.add(alvo, [0, k.mira, 0]);
  // nenhum plano deixa o rosto passar do máximo (a câmera nunca chega mais perto que isso)
  if (a.cabeca) d = Math.max(d, a.cabeca / ((a.rostoMax ?? 0.35) * 0.96) / (2 * tanM(fov)));
  const pos: Vec3 = [a.chao[0] + dir[0] * d, a.chao[1] + h, a.chao[2] + dir[2] * d];
  return { pos, alvo, fov, rolagem: rol };
}

/** riqueza do fundo: quantas coisas ficam atrás do alvo dentro do quadro */
function fundo(L: Lugar, alvo: Vec3, az: number): number {
  const olhar: Vec3 = [-Math.sin(az), 0, -Math.cos(az)];
  let n = 0;
  const pts: Vec3[] = [...L.colisores.map(c => c.centro), ...L.objetos.map(o => o.pos)];
  for (const p of pts) {
    const d = v3.sub(p, alvo); d[1] = 0; const dist = Math.hypot(d[0], d[2]); if (dist < 3 || dist > 90) continue;
    const cos = (d[0] * olhar[0] + d[2] * olhar[2]) / dist; if (cos > Math.cos(28 * deg)) n++;
  }
  return Math.min(8, n);
}

function obstaculosPessoas(plano: Plano, L: Lugar, t: number, exceto: string[]): Obstaculo[] {
  const out: Obstaculo[] = [];
  for (const pp of Object.values(plano.personagens)) {
    if (exceto.includes(pp.id) || !presenteEm(pp, t)) continue;
    const s = pp.trilha.find(x => t >= x.t0 && t < x.t1); if (!s || s.lugar !== L.nome) continue;
    const h = alturaDe(plano, pp.id); const c = noChao(L, posicaoNaTrilha(pp, t));
    out.push({ col: { tipo: 'cilindro', centro: v3.add(c, [0, h / 2, 0]), raio: 0.22, altura: h }, quem: pp.id });
  }
  // chamas também são obstáculo: a câmera nunca entra no fogo
  if (plano.fogo) {
    const ch = chamasEm(plano.fogo, L, t, 2000).sort((a, b) => b.tam - a.tam).slice(0, 80);
    for (const c of ch) out.push({ col: { tipo: 'cilindro', centro: v3.add(c.pos, [0, c.tam, 0]), raio: 0.5 + c.tam * 0.6, altura: c.tam * 2.4 }, quem: 'fogo' });
  }
  return out;
}

/** procura o rig válido mais parecido com o pedido (gira, sobe, aproxima) */
function corrigir(L: Lugar, tipo: string, a: Alvo, az: number, k: Parameters<typeof enquadrar>[3], obs: Obstaculo[], alvos: Vec3[]): { rig: Rig; az: number; aviso?: string } {
  const tent: [number, number, number][] = [];
  for (const dd of [1, 0.8, 0.62, 0.48]) for (const da of [0, 1, -1, 2, -2, 3, -3, 4, -4, 6, -6, 8, -8, 12]) for (const dh of [0, 0.8, 2]) tent.push([dd, da, dh]);
  tent.sort((x, y) => (Math.abs(x[1]) + (1 - x[0]) * 8 + x[2] * 1.5) - (Math.abs(y[1]) + (1 - y[0]) * 8 + y[2] * 1.5));
  for (const [dd, da, dh] of tent) {
    const az2 = az + da * 15 * deg;
    const rig = enquadrar(tipo, a, az2, { ...k, dist: (k?.dist ?? 1) * dd, alt: (k?.alt ?? 0) + dh });
    if (!problemaCamera(L, rig.pos, alvos, obs)) return { rig, az: az2 };
  }
  // nenhuma perfeita: fica com a mais parecida em que a câmera pelo menos NÃO está dentro de nada (nem do fogo)
  for (const [dd, da, dh] of tent) {
    const az2 = az + da * 15 * deg;
    const rig = enquadrar(tipo, a, az2, { ...k, dist: (k?.dist ?? 1) * dd, alt: (k?.alt ?? 0) + dh });
    if (!problemaCamera(L, rig.pos, [], obs)) return { rig, az: az2, aviso: `foco parcialmente tapado em ${tipo} (${problemaCamera(L, rig.pos, alvos, obs)})` };
  }
  const rig = enquadrar(tipo, a, az, k);
  return { rig, az, aviso: `sem posição livre para ${tipo} (${problemaCamera(L, rig.pos, alvos, obs)})` };
}

const PLANOS_AUTO = ['medio', 'aproximar-lento', 'medio', 'close-reacao', 'medio', 'sobre-o-ombro', 'gancho'];
const CLOSES = new Set(['close-reacao', 'crash-zoom', 'aproximar-lento']);

/** para onde o personagem está virado quando isso NÃO depende da câmera (olhando alguém/marca, andando, agindo) */
function rumoFixo(plano: Plano, id: string, t: number): number | null {
  const pp = plano.personagens[id]; if (!pp) return null;
  const seg = segmentoEm(pp, t);
  const anda = !!seg && seg.modo !== 'parado';
  let ol: string | null = null; for (const o of pp.olhares) if (o.t <= t) ol = o.alvo; else break;
  const age = !!acaoEm(pp, t);
  if (!anda && !age && (ol == null || ol === 'camera')) return null;
  return animarPersonagem(plano, pp, t, null).rumo;
}

function tipoAuto(plano: Plano, c: CenaPlano, ant: CenaPlano | undefined, falante: string | null, nPresentes: number): string {
  if (c.i === 0) return 'gancho';
  if (!ant || ant.lugar !== c.lugar) return 'aberto';
  // reação: plano médio é o padrão; close só se o anterior não foi close, e em ~metade das vezes
  if (falante) return CLOSES.has(ant.plano) || rnd(hashStr(plano.titulo) + c.i * 7) < 0.5 ? 'medio' : 'close-reacao';
  const opc = PLANOS_AUTO.filter(p => p !== ant.plano && (p !== 'sobre-o-ombro' || nPresentes >= 2));
  return opc[hashStr(plano.titulo + c.i) % opc.length];
}

export function planejarTomadas(plano: Plano): TomadaPlano[] {
  const out: TomadaPlano[] = [];
  const cortesMax = Math.max(4, Math.round(plano.duracao / 60 * 7));
  let cortes = 0;
  let azAnt: number | null = null; let rigAnt: Rig | null = null;
  let ultimoCrash = -Infinity;
  const ps = plano.tempos.palavras;
  for (const c of plano.cenas) {
    const L = getLugar(c.lugar); const ant = plano.cenas[c.i - 1]; const avisos: string[] = [];
    const tm = (c.t0 + c.t1) / 2;
    const presentes = Object.values(plano.personagens).filter(pp => presenteEm(pp, tm) && pp.trilha.some(s => s.lugar === c.lugar && tm >= s.t0 && tm < s.t1)).map(p => p.id);
    const falante = presentes.find(id => plano.personagens[id].falas.some(f => f.t0 < c.t1 && f.t1 > c.t0)) ?? null;
    let foco = c.foco.length ? c.foco : falante ? [falante] : presentes.length ? [presentes[0]] : [`marca:${L.centro}`];
    let tipo = c.plano || tipoAuto(plano, c, ant, falante, presentes.length);
    // no máximo 1 crash-zoom a cada crashIntervaloS (~10 s): os outros viram plano médio
    if (tipo === 'crash-zoom') {
      if (c.t0 - ultimoCrash < plano.ritmo.crashIntervaloS) { tipo = 'medio'; avisos.push(`crash-zoom a ${(c.t0 - ultimoCrash).toFixed(1)} s do anterior: virou médio`); }
      else ultimoCrash = c.t0;
    }
    c.plano = tipo;
    let principal = foco[0];
    let ombro: string | null = null;
    if (tipo === 'sobre-o-ombro') { ombro = presentes.find(id => !foco.includes(id)) ?? null; if (!ombro) avisos.push('sobre-o-ombro sem segunda pessoa: virou médio'); }

    // composições: uma a cada ~composicaoS, começando em palavras
    const dur = c.t1 - c.t0; const n = Math.max(1, Math.round(dur / plano.ritmo.composicaoS));
    const inicios: number[] = [c.t0];
    for (let j = 1; j < n; j++) {
      const alvoT = c.t0 + dur * j / n;
      const w = ps.filter(p => p.s > c.t0 + 0.55 && p.s < c.t1 - 0.45).sort((x, y) => Math.abs(x.s - alvoT) - Math.abs(y.s - alvoT))[0];
      const tj = w ? w.s : alvoT; if (tj - inicios[inicios.length - 1] >= 0.6) inicios.push(tj);
    }
    const anda = (id: string) => plano.personagens[id]?.trilha.some(s => s.modo !== 'parado' && s.t0 < c.t1 && s.t1 > c.t0) ?? false;

    // azimute base: fundo rico + continuidade + lado "frente"
    const g0 = alvoGrupo(plano, L, foco, principal, c.t0 + 0.1); const a0 = g0.a;
    const frente = L.marcas.frente && L.marcas.centro ? v3.norm([L.marcas.frente[0] - L.marcas.centro[0], 0, L.marcas.frente[1] - L.marcas.centro[1]]) : null;
    let melhor = 0, melhorS = -Infinity;
    const grupoSep = g0.sep;
    for (let k = 0; k < 24; k++) {
      let az = k * 15 * deg;
      if (ombro) { const o = alvoEm(plano, L, ombro, tm); az = Math.atan2(o.chao[0] - a0.chao[0], o.chao[2] - a0.chao[2]) + (k % 2 ? 18 : -18) * deg; if (k > 1) break; }
      const rig = enquadrar(tipo, a0, az, { grupo: grupoSep, dist: c.camera?.dist, alt: c.camera?.alt });
      const ruim = problemaCamera(L, rig.pos, [a0.olhos], obstaculosPessoas(plano, L, tm, foco)) ? 6 : 0;
      const cont = azAnt != null && ant?.lugar === c.lugar ? Math.abs(Math.atan2(Math.sin(az - azAnt), Math.cos(az - azAnt))) / Math.PI * 2.2 : 0;
      const fr = frente ? (Math.sin(az) * frente[0] + Math.cos(az) * frente[2]) * 1.6 : 0;
      // rosto: se o foco está virado para algo que não é a câmera (olha alguém, anda, age), a câmera vai para o lado do rosto
      const rf = rumoFixo(plano, principal, tm);
      const rosto = rf == null ? 0 : (Math.cos(az - rf) > -0.1 ? Math.cos(az - rf) * 2.4 : -5);
      const pr = a0.predio ? Math.cos(az - Math.atan2(a0.chao[0] - a0.predio[0], a0.chao[2] - a0.predio[2])) * 4 : 0;
      // grupo: de lado para a linha entre eles (ninguém tapa ninguém e o plano fecha mais)
      const lado = grupoSep && !Number.isNaN(g0.eixo) ? Math.abs(Math.sin(az - g0.eixo)) * 5 : 0;
      const s = lado + fundo(L, a0.olhos, az) * 0.6 - ruim - cont + fr + rosto + pr + rnd(c.i * 31 + k) * 0.3;
      if (s > melhorS) { melhorS = s; melhor = az; }
    }
    if (c.camera?.lado != null) melhor = c.camera.lado * deg;   // lado pedido na história

    const chaves: ChaveCamera[] = [], fixa = c.camera?.fixa;
    if (fixa) { chaves.push({ t: c.t0, pos: fixa.pos, alvo: fixa.alvo, fov: fixa.fov ?? FOV, rolagem: fixa.rolagem ?? 0, corte: true, dur: 0, creep: 0.0022, creepAte: 0.1 }); inicios.length = 0; }
    inicios.forEach((tj, j) => {
      if (foco.length > 1 && j > 0 && j % 2 === 1 && tipo !== 'aberto') principal = foco[(j >> 1) % foco.length]; // alterna entre focos
      const a = alvoGrupo(plano, L, foco, principal, tj + 0.15).a;
      const varia = j === 0 ? { da: 0, dd: 1, dh: 0, rol: 0 } : {
        da: (rnd(c.i * 17 + j) - 0.5) * 34 * deg, dd: 0.84 + rnd(c.i * 7 + j) * 0.24, dh: (rnd(c.i * 3 + j) - 0.5) * 0.5,
        rol: rnd(c.i * 11 + j) < 0.3 ? (rnd(j + c.i) < 0.5 ? -1 : 1) * (2 + rnd(j * 3) * 2.5) : 0,
      };
      let tipoJ = tipo;
      if (tipo === 'revelar' && j === 0) tipoJ = 'close-reacao';
      if (tipo === 'aproximar-lento') tipoJ = j === 0 ? 'medio' : 'close-reacao';
      if (tipo === 'crash-zoom' && j === 0) tipoJ = 'medio';
      if (tipo === 'close-reacao' && j % 2 === 1) tipoJ = 'medio';   // reação respira: close ↔ médio
      const obs = obstaculosPessoas(plano, L, tj + 0.15, foco);
      const alvos = [a.olhos];
      const r = corrigir(L, tipoJ, a, melhor + varia.da, { mira: c.camera?.mira, dist: (grupoSep && !c.camera ? Math.max(1, varia.dd) : varia.dd) * (c.camera?.dist ?? 1), alt: varia.dh + (c.camera?.alt ?? 0), grupo: grupoSep }, obs, alvos);
      if (r.aviso) avisos.push(r.aviso);
      const rig = r.rig; rig.rolagem += varia.rol;
      // grupo: todos os focos inteiros no quadro durante a composição (perspectiva e pulos contam); recentra de lado e recua até caber
      if (grupoSep && !(principal in plano.personagens && anda(principal))) {
        const fimJ = j + 1 < inicios.length ? inicios[j + 1] : c.t1; const ts = [0.15, 0.4, 0.7, 1].map(u => tj + (fimJ - tj) * u - 0.001);
        for (let k = 0; k < 10; k++) {
          const f = v3.norm(v3.sub(rig.alvo, rig.pos)); const dir = v3.norm(v3.cross(f, [0, 1, 0]));
          let mn = 1, mx = 0;
          for (const tt of ts) for (const fo of foco) {
            const b = alvoEm(plano, L, fo, tt); const m = (b.largura ?? 0.7) / 2;
            for (const lado of [-m, m]) { const s = projetar({ ...rig, rolagem: 0 }, v3.add(v3.add(b.chao, [0, b.altura * 0.6, 0]), v3.mul(dir, lado))); if (s) { mn = Math.min(mn, s[0]); mx = Math.max(mx, s[0]); } }
          }
          if (mn >= 0.05 && mx <= 0.95) break;
          const dist = v3.dist(rig.pos, rig.alvo); const desl = v3.mul(dir, ((mn + mx) / 2 - 0.5) * 2 * dist * tanM(rig.fov) * 9 / 16);
          const recuo = v3.mul([f[0], 0, f[2]], -(mx - mn > 0.9 ? dist * Math.min(0.12, (mx - mn) / 0.9 - 1 + 0.02) : 0));
          const np = v3.add(v3.add(rig.pos, desl), recuo);
          if (problemaCamera(L, np, [], obs)) { const so = v3.add(rig.pos, desl); if (problemaCamera(L, so, [], obs)) break; rig.pos = so; rig.alvo = v3.add(rig.alvo, desl); continue; }
          rig.pos = np; rig.alvo = v3.add(rig.alvo, desl);
        }
      }
      const rel = principal in plano.personagens && anda(principal) ? principal : undefined;
      const base = rel ? a.chao : [0, 0, 0] as Vec3;
      const ch: ChaveCamera = { t: tj, pos: v3.sub(rig.pos, base), alvo: v3.sub(rig.alvo, base), fov: rig.fov, rolagem: rig.rolagem, corte: false, dur: 0, rel };
      if (rel) {
        // câmera que acompanha quem anda: o deslocamento tem que ficar livre durante TODA a caminhada
        const tFim = j + 1 < inicios.length ? inicios[j + 1] : c.t1;
        const ok = (off: Vec3) => { for (const tt of [...Array.from({ length: Math.ceil((tFim - tj) * 30) }, (_, i) => tj + i / 30), tFim - 0.001]) { const b = alvoEm(plano, L, rel, tt).chao; if (problemaCamera(L, v3.add(off, b), [])) return false; } return true; };
        if (!ok(ch.pos)) {
          let achou = false;
          for (const ang of [30, -30, 60, -60, 90, -90, 135, -135, 180]) {
            const r = ang * deg, cs = Math.cos(r), sn = Math.sin(r);
            const rot = (v: Vec3): Vec3 => [v[0] * cs - v[2] * sn, v[1], v[0] * sn + v[2] * cs];
            const np = rot(ch.pos), na = rot(ch.alvo);
            if (ok(np)) { ch.pos = np; ch.alvo = na; achou = true; break; }
          }
          if (!achou) { ch.pos = rig.pos; ch.alvo = rig.alvo; ch.rel = undefined; avisos.push(`seguir ${rel}: sem lado livre, câmera parada`); }
        }
      }
      if (j > 0) {
        ch.dur = clamp((tj - inicios[j - 1]) * 0.6, 18 / plano.fps, 40 / plano.fps);
        ch.ease = rnd(c.i * 5 + j) < 0.55 ? 'out' : 'sss';
        if (tipo === 'crash-zoom' && j === 1) { ch.dur = 5 / plano.fps; ch.ease = 'out'; ch.fov = 22; }
        if (tipo === 'revelar') { ch.dur = Math.min(1.6, (c.t1 - tj) * 0.8); ch.ease = 'sss'; }
      }
      if (j > 0 && chaves.length) {
        const pa = chaves[chaves.length - 1]; const ba = pa.rel ? alvoEm(plano, L, pa.rel, tj).chao : [0, 0, 0] as Vec3;
        if (!caminhoLivre(L, v3.add(pa.pos, ba), rig.pos)) { ch.corte = true; ch.dur = 0; }
      }
      // até onde o creep pode aproximar sem o rosto passar do máximo
      if (a.cabeca) { const f0 = a.cabeca / (2 * tanM(rig.fov) * v3.dist(rig.pos, a.olhos)); ch.creepAte = clamp(1 - f0 / Math.min(plano.ritmo.rostoMax * 0.97, f0 * 1.15), 0, 0.45); }   // creep sutil: rosto cresce no máximo 15%
      if (tipo === 'crash-zoom' && j === 1) ch.fov = fovCrash(plano, a, rig);
      ch.creep = tipo === 'aproximar-lento' ? plano.ritmo.creepMax * 1.4 : tipo === 'aberto' || tipo === 'de-cima' ? plano.ritmo.creepMin : lerp(plano.ritmo.creepMin, plano.ritmo.creepMax, rnd(c.i * 13 + j));
      chaves.push(ch);
      if (j === 0) azAnt = r.az;
    });
    if (!fixa && tipo === 'crash-zoom' && chaves.length === 1) { const a = alvoEm(plano, L, principal, c.t0); const r0 = { pos: chaves[0].pos, alvo: chaves[0].alvo, fov: chaves[0].fov, rolagem: 0 }; chaves.push({ ...chaves[0], t: c.t0 + Math.min(0.35, dur / 3), dur: 5 / plano.fps, ease: 'out', fov: fovCrash(plano, a, r0), creepAte: 0 }); }

    // transição para esta cena
    let tr: TomadaPlano['transicao'];
    const k0 = chaves[0];
    const posK0 = k0.rel ? v3.add(k0.pos, alvoEm(plano, L, k0.rel, c.t0).chao) : k0.pos;
    if (c.i === 0) tr = 'corte';
    else if (ant!.lugar !== c.lugar || c.transicao === 'dissolve') tr = 'dissolve';
    else if (c.transicao !== 'auto') tr = c.transicao as TomadaPlano['transicao'];
    else {
      const salto = rigAnt ? v3.dist(rigAnt.pos, posK0) : 0;
      const giro = rigAnt ? Math.acos(clamp(v3.dot(v3.norm(v3.sub(rigAnt.alvo, rigAnt.pos)), v3.norm(v3.sub(k0.rel ? v3.add(k0.alvo, alvoEm(plano, L, k0.rel, c.t0).chao) : k0.alvo, posK0))), -1, 1)) / deg : 0;
      // cortes + chicotes limitados a ~7 por minuto; o resto vira glide (voo de câmera)
      if (salto < 14 && giro < 75) tr = 'glide';
      else if (cortes >= cortesMax) tr = 'glide';
      else if (salto > 25 || giro > 110) tr = rnd(c.i * 7 + 3) < 0.5 ? 'corte' : 'chicote';
      else tr = 'chicote';
    }
    // glide/chicote que atravessaria parede/casa vira corte seco
    if ((tr === 'glide' || tr === 'chicote') && rigAnt && !caminhoLivre(L, rigAnt.pos, posK0)) tr = 'corte';
    if (tr === 'corte' && c.i > 0) cortes++;
    if (tr === 'chicote') cortes++;
    if (tr === 'corte' || tr === 'dissolve') { k0.corte = true; k0.dur = 0; }
    else { k0.corte = false; k0.dur = tr === 'chicote' ? 8 / plano.fps : clamp(dur * 0.4, 18 / plano.fps, 40 / plano.fps); k0.ease = tr === 'chicote' ? 'out' : 'sss'; }
    // glide entre cenas começa um pouco ANTES da palavra (chega com ela)
    const lead = tr === 'glide' ? Math.min(0.3, (ant ? (ant.t1 - ant.t0) * 0.25 : 0)) : 0;
    if (lead > 0) { k0.t = c.t0 - lead; const prev = out[out.length - 1]; if (prev) prev.t1 = c.t0 - lead; }
    const dofForca = c.dof === false ? 0 : c.dof === true ? 11 : ({ 'close-reacao': 13, gancho: 12, 'sobre-o-ombro': 12, 'aproximar-lento': 10, 'crash-zoom': 12, medio: 0, seguir: 0 } as Record<string, number>)[tipo] ?? 0;
    const focoDof = foco.find(f => f in plano.personagens);
    out.push({ cena: c.i, t0: k0.t, t1: c.t1, chaves, creep: plano.ritmo.creepMin, dof: dofForca && focoDof ? { alvo: focoDof, forca: dofForca } : null, avisos, transicao: tr, plano: tipo, foco });
    const ult = chaves[chaves.length - 1];
    rigAnt = rigEm(plano, L, ult, Math.max(ult.t, c.t1 - 0.01));
  }
  // voo longo entre cenas que, no meio, não mostra NENHUM dos dois focos (olha para chão/parede): vira corte seco na palavra
  {
    const p2 = { ...plano, tomadas: out };
    for (let i = 1; i < out.length; i++) {
      const tm = out[i], ant = out[i - 1], k0 = tm.chaves[0];
      if (tm.transicao !== 'glide' || k0.corte || k0.dur <= 0 || plano.cenas[tm.cena].lugar !== plano.cenas[ant.cena].lugar) continue;
      const L = getLugar(plano.cenas[tm.cena].lugar);
      // cego = nenhum dos focos no quadro E a visão bate em parede/chão a menos de 8 m, por 2+ amostras seguidas
      let cego = false, seguidas = 0;
      for (let u = 0.15; u <= 0.85 + 1e-9 && !cego; u += 0.1) {
        const t = k0.t + k0.dur * u; const cam = cameraEm(p2, t);
        const pontos = [...ant.foco, ...tm.foco].map(f => alvoEm(plano, L, f, t).olhos);
        const vêFoco = pontos.some(pt => { const sc = projetar(cam, pt); return !!sc && sc[0] > 0.02 && sc[0] < 0.98 && sc[1] > 0.02 && sc[1] < 0.98; });
        const perto = v3.add(cam.pos, v3.mul(v3.norm(v3.sub(cam.alvo, cam.pos)), 8));
        const paredeOuChao = !!problemaCamera(L, cam.pos, [perto]);
        seguidas = !vêFoco && paredeOuChao ? seguidas + 1 : 0; cego = seguidas >= 2;
      }
      if (!cego) continue;
      const t0c = plano.cenas[tm.cena].t0;
      tm.transicao = 'corte'; k0.corte = true; k0.dur = 0; k0.t = Math.max(k0.t, t0c); tm.t0 = t0c; ant.t1 = t0c;
      tm.avisos.push('voo sem foco no meio: virou corte');
    }
  }
  // conferência final quadro a quadro: movimento (glide/chicote/composição) que passa por dentro de algo vira corte seco
  for (let volta = 0; volta < 3; volta++) {
    const p2 = { ...plano, tomadas: out }; let mudou = false;
    for (let q = 0; q < plano.quadros; q++) {
      const t = q / plano.fps; const cam = cameraEm(p2, t);
      const tm = out.find(x => t >= x.t0 && t < x.t1); if (!tm) continue;
      const Lq = getLugar(plano.cenas[tm.cena].lugar);
      const pr = problemaCamera(Lq, cam.pos, []);
      const dentroAlgo = !!pr && (pr.startsWith('câmera dentro') || pr.startsWith('câmera abaixo'));
      // olhando para dentro de uma parede (o ponto que a câmera mira está atrás de um colisor) durante um movimento
      const paraParede = !dentroAlgo && !!problemaCamera(Lq, cam.pos, [v3.add(cam.pos, v3.mul(v3.norm(v3.sub(cam.alvo, cam.pos)), Math.min(4, v3.dist(cam.alvo, cam.pos))))]);
      // passando colado no rosto de alguém (glide entre dois personagens): rosto passa do limite mesmo com a lente aberta
      const rostoColado = !dentroAlgo && !paraParede && maiorRosto(plano, Lq, plano.cenas[tm.cena].lugar, cam, t) > plano.ritmo.rostoMax * 1.05;
      if (!dentroAlgo && !paraParede && !rostoColado) continue;
      const k = [...tm.chaves].reverse().find(k => !k.corte && k.dur > 0 && t >= k.t && t < k.t + k.dur);
      if (k) {
        k.corte = true; k.dur = 0; mudou = true;
        if (k === tm.chaves[0]) {
          // glide que virou corte: o corte cai NA palavra (sem o adiantamento do glide), senão mostra o vazio antes do foco chegar
          tm.transicao = 'corte'; const t0c = plano.cenas[tm.cena].t0;
          if (tm.t0 < t0c) { const i = out.indexOf(tm); if (i > 0) out[i - 1].t1 = t0c; tm.t0 = t0c; k.t = t0c; }
        }
      }
    }
    if (!mudou) break;
  }
  return out;
}

/** a câmera pode ir em linha reta de a até b sem entrar em nada? */
function caminhoLivre(L: Lugar, a: Vec3, b: Vec3): boolean {
  for (let k = 1; k < 12; k++) { const p = problemaCamera(L, v3.lerp(a, b, k / 12), []); if (p && (p.startsWith('câmera dentro') || p.startsWith('câmera abaixo'))) return false; }
  return true;
}

function rigEm(plano: Plano, L: Lugar, k: ChaveCamera, t: number): Rig {
  let pos = k.pos, alvo = k.alvo;
  if (k.rel) { const b = noChao(L, posicaoNaTrilha(plano.personagens[k.rel], t)); pos = v3.add(pos, b); alvo = v3.add(alvo, b); }
  const c = Math.max(0, (t - k.t)) * plano.fps * (k.creep ?? 0.0025);
  // saturação suave no limite do rosto: a aproximação desacelera mas nunca congela a câmera
  const cap = Math.max(0.03, Math.min(0.45, k.creepAte ?? 0.45));
  pos = v3.add(pos, v3.mul(v3.sub(alvo, pos), cap * (1 - Math.exp(-c / cap))));
  return { pos, alvo, fov: k.fov, rolagem: k.rolagem };
}
function misturar(a: Rig, b: Rig, u: number): Rig {
  return { pos: v3.lerp(a.pos, b.pos, u), alvo: v3.lerp(a.alvo, b.alvo, u), fov: lerp(a.fov, b.fov, u), rolagem: lerp(a.rolagem, b.rolagem, u) };
}
function rigDaTomada(plano: Plano, tm: TomadaPlano, t: number): Rig {
  const L = getLugar(plano.cenas[tm.cena].lugar);
  let i = 0; while (i + 1 < tm.chaves.length && t >= tm.chaves[i + 1].t) i++;
  const k = tm.chaves[i]; let rig = rigEm(plano, L, k, t);
  if (i > 0 && !k.corte && k.dur > 0 && t < k.t + k.dur) {
    const u = (t - k.t) / k.dur; const e = k.ease === 'out' ? easeOut(u) : sss(0, 1, u);
    rig = misturar(rigDaTomadaAte(plano, tm, i - 1, t), rig, e);
  }
  return rig;
}
function rigDaTomadaAte(plano: Plano, tm: TomadaPlano, i: number, t: number): Rig {
  const sub = { ...tm, chaves: tm.chaves.slice(0, i + 1) };
  return rigDaTomada(plano, sub, t);
}

export function cameraEm(plano: Plano, t: number): EstadoCamera {
  const idx = plano.tomadas.findIndex(x => t >= x.t0 && t < x.t1);
  const ti = idx >= 0 ? idx : plano.tomadas.length - 1;
  const tm = plano.tomadas[ti];
  if (!tm) return { pos: [0, 1.6, 6], alvo: [0, 1.2, 0], fov: 40, rolagem: 0, dof: null, plano: 'medio' };
  let rig = rigDaTomada(plano, tm, t);
  const k0 = tm.chaves[0]; const ant = plano.tomadas[ti - 1];
  if (ant && !k0.corte && k0.dur > 0 && t < k0.t + k0.dur) {
    const u = (t - k0.t) / k0.dur; const e = k0.ease === 'out' ? easeOut(u) : sss(0, 1, u);
    const r0 = rigDaTomada(plano, ant, t); rig = misturar(r0, rig, e);
    // voo entre cenas: o OLHAR chega antes da posição (vira para o novo foco e depois voa), senão no meio do voo
    // a câmera olha para o chão/parede entre os dois focos
    if (tm.transicao === 'glide') { const ua = Math.min(1, u * 1.8); const ea = sss(0, 1, ua); rig = { ...rig, alvo: v3.lerp(r0.alvo, rigDaTomada(plano, tm, t).alvo, ea) }; }
  }
  rig = limitarRosto(plano, tm, rig, t);
  let dof: EstadoCamera['dof'] = null;
  if (tm.dof) {
    const L = getLugar(plano.cenas[tm.cena].lugar); const a = alvoEm(plano, L, tm.dof.alvo, t);
    dof = { foco: v3.dist(rig.pos, a.olhos), forca: tm.dof.forca };
  }
  return { pos: rig.pos, alvo: rig.alvo, fov: rig.fov, rolagem: rig.rolagem, dof, plano: tm.plano };
}

/** fov do crash-zoom: fecha a lente até o rosto chegar ao máximo (nunca além), no mínimo 22° */
function fovCrash(plano: Plano, a: Alvo, rig: Rig): number {
  if (!a.cabeca) return 22;
  const d = v3.dist(rig.pos, a.olhos);
  return Math.min(rig.fov, Math.max(22, 2 * Math.atan(a.cabeca / (2 * plano.ritmo.rostoMax * 0.97 * d)) / deg));
}

/** maior fração de rosto na tela entre TODOS os personagens presentes no lugar (não só o foco) */
function maiorRosto(plano: Plano, L: Lugar, lugarNome: string, cam: { pos: Vec3; alvo: Vec3; fov: number; rolagem?: number }, t: number, ids?: string[]): number {
  let pior = 0;
  for (const [id, pp] of Object.entries(plano.personagens)) {
    if (ids && !ids.includes(id)) continue;
    if (!presenteEm(pp, t)) continue; const sg = segmentoEm(pp, t); if (!sg || sg.lugar !== lugarNome) continue;
    const a = alvoEm(plano, L, id, t); const hh = a.cabeca ?? 0; if (!hh) continue;
    const f = fracaoRosto(cam, v3.add(a.chao, [0, a.altura - hh / 2, 0]), hh); if (f != null) pior = Math.max(pior, f);
  }
  return pior;
}
/** rede de segurança: se algum rosto em foco passar de rostoMax (creep, quem anda para a câmera), abre a lente */
function limitarRosto(plano: Plano, tm: TomadaPlano, rig: Rig, t: number): Rig {
  const lg = plano.cenas[tm.cena].lugar;
  const pior = maiorRosto(plano, getLugar(lg), lg, rig, t);
  const lim = plano.ritmo.rostoMax * 0.98;
  if (pior <= lim) return rig;
  const fov = Math.min(75, 2 * Math.atan(tanM(rig.fov) * pior / lim) / deg);
  return { ...rig, fov };
}
