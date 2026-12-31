// animarPersonagem(plano, pp, t, cam|null) → EstadoPersonagem. PURO e determinístico: cada quadro é calculado do zero.
// Modelo: esqueleto em 3D no "espaço do corpo" (f = frente, r = direita do personagem, u = cima), projetado no plano do
// cartão (x = direita da tela, y = cima). Pés e mãos-com-alvo vivem no MUNDO (pé de apoio parado no mundo) e são
// projetados no cartão pelo raio da câmera, para o desenho cair exatamente onde o ponto 3D aparece.
import type { EstadoCamera, EstadoPersonagem, Lugar, Plano, PlanoPersonagem, Vec2, Vec3 } from '../nucleo/tipos';
import { lugar as getLugar, objeto as getObjeto } from '../nucleo/lugares';
import { fracao, posicaoNaTrilha, segmentoEm, type Segmento } from '../nucleo/trilha';
import { posObjeto } from '../nucleo/estado';
import { pontaDaCorda } from '../nucleo/balanco';
import { angNorm, clamp, lerp, rnd, ruido1, sss, v3 } from '../nucleo/util';
import { BRACO_SOLTO, CORPOS, PELES, POSES, type Braco, type DadosCorpo, type PoseParcial } from './catalogo';
import { acaoEm, type CanaisAcao } from './acoes';
import { curvaGesto, FPS, gestoAtivo, nomeGestoEm, piscadaEm, quadroDe, rostoEm, semente } from './tempo';
import type { Desenho, P2 } from './desenho-tipos';

const Y: Vec3 = [0, 1, 0];
/** "cima" no espaço do corpo (f, r, u) */
const CIMA_B: Vec3 = [0, 0, 1];
const DT = 1 / FPS;
const ultimo = <T extends { t: number }>(xs: T[], t: number) => { let r: T | undefined; for (const x of xs) if (x.t <= t) r = x; else break; return r; };
const lerpAng = (a: number, b: number, k: number) => a + angNorm(b - a) * k;
const dirDe = (r: number): Vec3 => [Math.sin(r), 0, Math.cos(r)];
const direitaDe = (d: Vec3): Vec3 => v3.cross(d, Y);           // direita do personagem virado para d

export interface Medidas { C: DadosCorpo; altura: number; HH: number; W: number; Ta: number; perna: number; quadrilH: number; seg: number; braco1: number; braco2: number }
export function medidas(corpo: string): Medidas {
  const C = (CORPOS as Record<string, DadosCorpo>)[corpo] ?? CORPOS.adulto;
  const HH = C.altura / (1 + C.tronco + C.pernas);
  const W = HH / 0.94 * C.cabeca;
  const perna = C.pernas * HH;                  // sola → base do tronco
  const quadrilH = perna + 0.12 * HH;           // altura da articulação do quadril
  return { C, altura: C.altura, HH, W, Ta: (C.largura / 2) * W / 1.06, perna, quadrilH, seg: quadrilH * 0.51, braco1: 0.48 * HH, braco2: 0.47 * HH };
}

// ───────────────────────── locomoção (pés no mundo) ─────────────────────────
interface Loc { pes: [Vec3, Vec3]; apoio: [boolean, boolean]; bob: number; fase: number; andando: boolean; corre: boolean; dirMov: Vec3 | null; ritmo: number }
function movendo(s: Segmento | null) { return !!s && s.modo !== 'parado' && Math.hypot(s.para[0] - s.de[0], s.para[1] - s.de[1]) > 1e-3; }

const BIN = Math.PI / 6;
/** postura parada: pés em ±lat no eixo do rumo QUANTIZADO (30°), para não deslizarem quando o corpo/câmera giram.
 *  Logo depois de uma caminhada, os pés ficam onde pousaram. chave muda = pés replantados (apoio falso nesse quadro). */
/** câmera fixa da cena (1ª chave da tomada): os pés parados se orientam por ela, não pela câmera que se move */
function camDaCena(plano: Plano, t: number): Vec3 | null {
  const c = plano.cenas.find(x => t >= x.t0 && t < x.t1) ?? plano.cenas[plano.cenas.length - 1];
  const tm = c ? plano.tomadas.find(x => x.cena === c.i) : null;
  return tm?.chaves[0]?.pos ?? null;
}
function rumoDosPes(ctx: Ctx, t: number): number {
  const cf = camDaCena(ctx.plano, t);
  return rumoAlvo(cf ? { ...ctx, camPos: cf, semCam: false } : ctx, t, false);
}
function posturaParada(pp: PlanoPersonagem, t: number, L: Lugar, M: Medidas, rumo: number): { chave: string; pes: [Vec3, Vec3] } {
  const lat = 0.13 * M.W;
  const s = segmentoEm(pp, t);
  // fim de caminhada recente (mesmo lugar, até 0,6 s): pés onde pousaram
  if (s) {
    const i = pp.trilha.indexOf(s); const ant = i > 0 ? pp.trilha[i - 1] : null;
    if (ant && movendo(ant) && ant.lugar === s.lugar && t - s.t0 < 0.6 && Math.abs(ant.t1 - s.t0) < 1e-3 && Math.hypot(ant.para[0] - s.de[0], ant.para[1] - s.de[1]) < 0.3) {
      const D = Math.hypot(ant.para[0] - ant.de[0], ant.para[1] - ant.de[1]);
      const dm: Vec3 = [(ant.para[0] - ant.de[0]) / D, 0, (ant.para[1] - ant.de[1]) / D]; const rt = direitaDe(dm);
      const pes = [1, -1].map(k => { const x = ant.para[0] + rt[0] * lat * k, z = ant.para[1] + rt[2] * lat * k; return [x, L.altura(x, z), z] as Vec3; }) as [Vec3, Vec3];
      return { chave: 'fim' + i, pes };
    }
  }
  const p = posicaoNaTrilha(pp, t); const bin = Math.round(rumo / BIN); const rt = direitaDe(dirDe(bin * BIN));
  const pes = [1, -1].map(k => { const x = p[0] + rt[0] * lat * k, z = p[1] + rt[2] * lat * k; return [x, L.altura(x, z), z] as Vec3; }) as [Vec3, Vec3];
  return { chave: `q${bin}:${p[0].toFixed(3)},${p[1].toFixed(3)}`, pes };
}

/** altura do corpo durante um 'salta': da altura de onde saiu à de onde pousa, com um arco por cima */
function alturaNoSalto(s: Segmento, L: Lugar, t: number): number {
  const u = fracao(s, t), a = L.altura(s.de[0], s.de[1]), b = L.altura(s.para[0], s.para[1]);
  return lerp(a, b, u) + 4 * u * (1 - u) * 0.75;
}
function locomocao(ctx: Ctx, t: number, girando: boolean): Loc {
  const { pp, L, M } = ctx;
  const s = segmentoEm(pp, t);
  if (!s || !movendo(s)) {
    const a = posturaParada(pp, t, L, M, rumoDosPes(ctx, t)), b = posturaParada(pp, t - DT, L, M, rumoDosPes(ctx, t - DT));
    const firme = !girando && a.chave === b.chave;
    return { pes: a.pes, apoio: [firme, firme], bob: 0, fase: 0, andando: false, corre: false, dirMov: null, ritmo: 0 };
  }
  if (s.modo === 'salta') {   // salto: os dois pés no ar, encolhidos no alto do arco
    const u = fracao(s, t), p = posicaoNaTrilha(pp, t), y = alturaNoSalto(s, L, t), rt = direitaDe(dirDe(rumoDosPes(ctx, t)));
    const enc = 0.3 * M.HH * Math.sin(Math.PI * u), lat = 0.2 * M.W;
    const pes = [1, -1].map(k => [p[0] + rt[0] * lat * k, y + enc * (k > 0 ? 1 : 0.6), p[1] + rt[2] * lat * k] as Vec3) as [Vec3, Vec3];
    return { pes, apoio: [false, false], bob: 0, fase: 0, andando: false, corre: false, dirMov: null, ritmo: 0 };
  }
  if (s.modo === 'desliza') {   // vai junto com o chão (esqui, arrastado, nado): pés sempre embaixo do corpo
    const p = posicaoNaTrilha(pp, t), rt0 = direitaDe(dirDe(rumoDosPes(ctx, t)));
    const pes = [1, -1].map(k => [p[0] + rt0[0] * 0.13 * M.W * k, L.altura(p[0], p[1]), p[1] + rt0[2] * 0.13 * M.W * k] as Vec3) as [Vec3, Vec3];
    return { pes, apoio: [false, false], bob: 0, fase: 0, andando: false, corre: false, dirMov: null, ritmo: 0 };
  }
  const corre = s.modo === 'corre';
  const D = Math.hypot(s.para[0] - s.de[0], s.para[1] - s.de[1]);
  const dm: Vec3 = [(s.para[0] - s.de[0]) / D, 0, (s.para[1] - s.de[1]) / D]; const rt = direitaDe(dm);
  const d = D * fracao(s, t);
  let Ls = M.altura * M.C.passo * (corre ? 1.7 : 1);
  const N = Math.max(1, Math.round(D / Ls)); Ls = D / N;
  const swing = corre ? 1.3 : 0.8;
  const latM = 0.13 * M.W;
  const alt = (corre ? 0.32 : 0.16) * M.HH;
  // pés antes do 1º passo: onde estavam parados (sem pulo no começo da caminhada)
  const i0 = pp.trilha.indexOf(s); const ant0 = i0 > 0 ? pp.trilha[i0 - 1] : null;
  // corte que muda a pessoa de lugar: os pés não vêm de onde ela estava antes (perna esticada atravessando o quadro)
  const antS = ant0 && Math.hypot(ant0.para[0] - s.de[0], ant0.para[1] - s.de[1]) < 0.3 ? ant0 : null;
  let inicio: Vec3[] | null = antS && !movendo(antS) && antS.lugar === s.lugar ? posturaParada(pp, s.t0 - 1e-4, L, M, rumoDosPes(ctx, s.t0 - 1e-4)).pes : null;
  if (antS && movendo(antS) && antS.lugar === s.lugar && Math.abs(antS.t1 - s.t0) < 1e-3) {
    // caminhada emendada: começa de onde os pés pousaram no fim do trecho anterior
    const Da = Math.hypot(antS.para[0] - antS.de[0], antS.para[1] - antS.de[1]);
    const ra = direitaDe([(antS.para[0] - antS.de[0]) / Da, 0, (antS.para[1] - antS.de[1]) / Da]);
    inicio = [1, -1].map(k => [antS.para[0] + ra[0] * latM * k, 0, antS.para[1] + ra[2] * latM * k] as Vec3);
  }
  const noCaminho = (sf: number, sk: number): Vec3 => { const x = s.de[0] + dm[0] * sf + rt[0] * latM * sk, z = s.de[1] + dm[2] * sf + rt[2] * latM * sk; return [x, 0, z]; };
  // passos: j = 1..N pousa em j·Ls (ímpar = pé 0 = direito; par = pé 1); passo final = o outro pé pousa em D
  const pes: Vec3[] = []; const apoio: boolean[] = [];
  for (const k of [0, 1]) {
    const sk = k === 0 ? 1 : -1;
    let de: Vec3 = inicio ? [inicio[k][0], 0, inicio[k][2]] : noCaminho(0, sk);
    let w: Vec3 = de; let lift = 0, solto = false;
    const passos: [number, number, number][] = []; // [início, fim, pouso] em distância percorrida pelo corpo
    for (let j = 1; j <= N; j++) if ((j % 2 === 1) === (k === 0)) passos.push([Math.max(0, (j - 0.5 - swing) * Ls), (j - 0.5) * Ls, j * Ls]);
    const ultimoPouso = passos.length ? passos[passos.length - 1][2] : 0;
    if (ultimoPouso < D - 1e-6) passos.push([Math.max(passos.length ? passos[passos.length - 1][1] : 0, (N - 0.5) * Ls), D, D]);
    for (const [a, b, pouso] of passos) {
      if (d < a) break;
      const alvo = noCaminho(pouso, sk);
      if (d >= b) { de = alvo; w = alvo; continue; }
      const u = (d - a) / Math.max(1e-6, b - a);
      w = v3.lerp(de, alvo, sss(0, 1, u)); lift = Math.sin(Math.PI * u) * alt; solto = true; break;
    }
    pes.push([w[0], L.altura(w[0], w[2]) + lift, w[2]]); apoio.push(!solto);
  }
  const ph = d / Ls;
  const fade = sss(0, 0.35 * Ls, d) * sss(0, 0.35 * Ls, D - d);
  const bob = -(corre ? 0.05 : 0.035) * M.altura * (0.5 + 0.5 * Math.cos(2 * Math.PI * (ph - 0.5))) * fade;
  return { pes: pes as [Vec3, Vec3], apoio: apoio as [boolean, boolean], bob, fase: ph, andando: true, corre, dirMov: dm, ritmo: fade };
}

// ───────────────────────── para onde olha / vira ─────────────────────────
interface Ctx { plano: Plano; pp: PlanoPersonagem; L: Lugar; M: Medidas; camPos: Vec3; semCam: boolean }
function cabecaDe(ctx: Ctx, id: string, t: number): Vec3 | null {
  const o = ctx.plano.personagens[id]; if (!o) return null;
  const p = posicaoNaTrilha(o, t); const m = medidas(o.visual.corpo);
  return [p[0], (segmentoEm(o, t)?.nivel ?? ctx.L.altura(p[0], p[1])) + m.altura - m.HH * 0.5, p[1]];
}
function pontoAlvo(ctx: Ctx, alvo: string, t: number, pos: Vec3, rumoFrente: number, semCamera: boolean): Vec3 {
  if (alvo === 'camera') return semCamera ? v3.add(pos, v3.mul(dirDe(rumoFrente), 5)) : ctx.camPos;
  if (alvo === 'frente') return v3.add(pos, v3.mul(dirDe(rumoFrente), 5));
  if (alvo.startsWith('objeto:')) { const o = ctx.plano.objetosCena.find(x => x.id === alvo.slice(7) && t >= x.t0 && t < x.t1); return o ? posObjeto(o, t) : ctx.camPos; }
  const a = alvo.startsWith('marca:') ? alvo.slice(6) : alvo;
  if (a in ctx.L.marcas) { const m = ctx.L.marcas[a]; return [m[0], ctx.L.altura(m[0], m[1]) + 1.4, m[1]]; }
  return cabecaDe(ctx, a, t) ?? ctx.camPos;
}
/** direção "frente" que não depende da câmera: rumo da trilha ou último movimento, senão +Z */
function rumoFrente(pp: PlanoPersonagem, t: number): number {
  let r = 0;
  for (const s of pp.trilha) { if (s.t0 > t) break; if (s.rumo != null) r = s.rumo; else if (movendo(s)) r = Math.atan2(s.para[0] - s.de[0], s.para[1] - s.de[1]); }
  return r;
}
function rumoAlvo(ctx: Ctx, t: number, semCamera: boolean): number {
  const { pp } = ctx;
  const s = segmentoEm(pp, t);
  if (s && movendo(s) && (s.modo !== 'desliza' || !ultimo(pp.olhares, t))) return Math.atan2(s.para[0] - s.de[0], s.para[1] - s.de[1]);
  const p2 = posicaoNaTrilha(pp, t); const pos: Vec3 = [p2[0], 0, p2[1]];
  const rf = rumoFrente(pp, t);
  const ac = acaoEm(pp, t);
  if (ac && ac.nome === 'encosta-tocha') return direcaoAcao(ctx, ac.alvoPos, t, rf);
  if (ac && ac.alvoPos && ['cava', 'da-na-boca', 'entrega', 'bate', 'empurra', 'puxa', 'joga', 'chuta'].includes(ac.nome)) return Math.atan2(ac.alvoPos[0] - pos[0], ac.alvoPos[2] - pos[2]);
  const ol = ultimo(pp.olhares, t);
  const cam = semCamera || ctx.semCam;
  let alvo: Vec3;
  if (ol) alvo = pontoAlvo(ctx, ol.alvo, t, pos, rf, cam);
  else {
    // padrão: de frente para a câmera, puxado ~20° para quem está mais perto (3/4 vivo, como a referência)
    alvo = cam ? v3.add(pos, v3.mul(dirDe(rf), 5)) : ctx.camPos;
    let melhor: Vec3 | null = null, md = 6;
    for (const o of Object.values(ctx.plano.personagens)) {
      if (o.id === pp.id || !o.presente.some(x => t >= x.t0 && t < x.t1)) continue;
      const so = segmentoEm(o, t); if (!so || so.lugar !== s?.lugar) continue;
      const q = posicaoNaTrilha(o, t); const dd = Math.hypot(q[0] - pos[0], q[1] - pos[2]);
      if (dd < md && dd > 0.2) { md = dd; melhor = [q[0], 0, q[1]]; }
    }
    if (melhor) {
      const ra = Math.atan2(alvo[0] - pos[0], alvo[2] - pos[2]), rb = Math.atan2(melhor[0] - pos[0], melhor[2] - pos[2]);
      return ra + clamp(angNorm(rb - ra), -0.35, 0.35);
    }
  }
  return Math.atan2(alvo[0] - pos[0], alvo[2] - pos[2]);
}
function direcaoAcao(ctx: Ctx, alvoPos: Vec3 | undefined, t: number, rf: number): number {
  if (!alvoPos) return rf;
  const p = posicaoNaTrilha(ctx.pp, t);
  const dx = alvoPos[0] - p[0], dz = alvoPos[2] - p[1];
  return Math.hypot(dx, dz) < 0.05 ? rf : Math.atan2(dx, dz);
}
const TROCA_RUMO = 0.3;
/** rumo suavizado: em cada evento (início de trecho, olhar, ação) o corpo gira em 0,3 s (no quadro 0 já começa virado) */
function rumoEm(ctx: Ctx, t: number): { rumo: number; girando: boolean } {
  const { pp } = ctx;
  let te = -1e9;
  const ev = (x: number) => { if (x <= t && x > te) te = x; };
  for (const s of pp.trilha) ev(s.t0);
  for (const o of pp.olhares) ev(o.t);
  for (const a of pp.acoes) { ev(a.t - 0.32); ev(a.t + 1.2); }
  const agora = rumoAlvo(ctx, t, false);
  if (te <= 1e-3 || t - te >= TROCA_RUMO) return { rumo: agora, girando: false };
  const antes = rumoAlvo(ctx, te - 1e-3, false);
  const k = sss(0, 1, (t - te) / TROCA_RUMO);
  const r = lerpAng(antes, agora, k);
  return { rumo: r, girando: Math.abs(angNorm(agora - antes)) > 0.05 && k < 1 };
}

// ───────────────────────── pose do corpo ─────────────────────────
interface PoseFinal {
  dir: Braco; esq: Braco; agacha: number; incF: number; incL: number; cabF: number; cabL: number; cabGiro: number;
  peito: number; ombros: number; pernas: number; pulo: number; giro: number; senta: number; chute: number; maoMundo: number; treme: number; estica: number;
  pesoAcaoBraco: { dir: number; esq: number };
}
const mixB = (a: Braco, b: Braco, k: number): Braco => ({ p: lerp(a.p, b.p, k), a: lerp(a.a, b.a, k), c: lerp(a.c, b.c, k), f: lerp(a.f ?? 0, b.f ?? 0, k), b: lerp(a.b ?? a.a * 0.8, b.b ?? b.a * 0.8, k) });
const CAMPOS_P = ['agacha', 'incF', 'incL', 'cabF', 'cabL', 'cabGiro', 'peito', 'ombros', 'pernas'] as const;

function poseMantida(pp: PlanoPersonagem, t: number): PoseParcial {
  const POS = POSES as Record<string, PoseParcial>;
  let atual: PoseParcial = {}, ant: PoseParcial = {}, tw = -1e9;
  for (const p of pp.poses) { if (p.t - 0.25 > t) break; ant = atual; atual = POS[p.pose] ?? {}; tw = p.t; }
  // transição de 8 quadros terminando na palavra, com exagero leve e assentamento
  const k = clamp((t - (tw - 8 * DT)) / (8 * DT), 0, 1);
  const e = k >= 1 ? 1 : 1 + Math.pow(k - 1, 2) * (2.2 * (k - 1) + 1.2);
  if (e >= 1 && k >= 1) return atual;
  const r: PoseParcial = {};
  for (const c of CAMPOS_P) { const a = ant[c] ?? 0, b = atual[c] ?? 0; if (a || b) r[c] = lerp(a, b, e); }
  for (const m of ['dir', 'esq'] as const) if (ant[m] || atual[m]) r[m] = mixB(ant[m] ?? BRACO_SOLTO, atual[m] ?? BRACO_SOLTO, e);
  return r;
}

function poseEm(ctx: Ctx, t: number, loc: Loc): PoseFinal & { gesto: string | null } {
  const { pp, M } = ctx;
  const sm = semente(pp.id);
  const P: PoseFinal = {
    dir: { ...BRACO_SOLTO }, esq: { ...BRACO_SOLTO, a: BRACO_SOLTO.a + 0.03 }, agacha: 0, incF: M.C.curva, incL: 0, cabF: 0, cabL: (rnd(sm) - 0.5) * 0.08, cabGiro: 0,
    peito: 0, ombros: 0, pernas: 0, pulo: 0, giro: 0, senta: 0, chute: 0, maoMundo: 0, treme: 0, estica: 0, pesoAcaoBraco: { dir: 0, esq: 0 },
  };
  // postura mantida
  const pm = poseMantida(pp, t);
  for (const c of CAMPOS_P) P[c] += pm[c] ?? 0;
  if (pm.dir) P.dir = pm.dir; if (pm.esq) P.esq = pm.esq;
  // respiração (sempre um pouco; mais visível parado)
  const resp = Math.sin(2 * Math.PI * (t / 3.4) + sm);
  P.peito += 0.018 * resp; P.ombros += 0.01 * resp; P.cabF += 0.012 * Math.sin(2 * Math.PI * (t / 3.4) + sm - 0.6);
  // andar/correr: inclinação 4°/7°, balanço dos braços oposto às pernas
  if (loc.andando) {
    const k = loc.ritmo;
    P.incF += (loc.corre ? 0.12 : 0.06) * k;
    const sw = Math.sin(Math.PI * loc.fase) * k;
    const amp = loc.corre ? 0.75 : 0.32;
    P.dir = { ...P.dir, p: P.dir.p - amp * sw, c: P.dir.c + (loc.corre ? 1.3 : 0.2) * k };
    P.esq = { ...P.esq, p: P.esq.p + amp * sw, c: P.esq.c + (loc.corre ? 1.3 : 0.2) * k };
    P.cabF -= 0.03 * k; P.incL += 0.025 * Math.sin(Math.PI * loc.fase) * k;
  }
  const sg = segmentoEm(pp, t);
  if (sg?.modo === 'salta') {
    const k = Math.sin(Math.PI * clamp(fracao(sg, t), 0, 1));
    P.dir = mixB(P.dir, { p: 2.5, a: 0.7, c: 0.2, f: 0 }, k); P.esq = mixB(P.esq, { p: 2.4, a: 0.8, c: 0.2, f: 0 }, k);
    P.incF += 0.15 * k; P.estica += 0.05 * k;
  } else {
    const ps = pp.trilha.find(x => x.modo === 'salta' && t >= x.t1 && t < x.t1 + 0.35);   // amortece ao pousar
    if (ps) { const k = Math.sin(Math.PI * (t - ps.t1) / 0.35); P.agacha += 0.4 * k; P.incF += 0.12 * k; }
  }
  // gesto: a cabeça puxa (2 q antes), braço direito no tempo, esquerdo e tronco 1 q depois
  const g = gestoAtivo(pp, t);
  const qf = t * FPS;
  if (g) {
    const kc = curvaGesto(g, qf + 2), kd = curvaGesto(g, qf), ke = curvaGesto(g, qf - 1), kt = curvaGesto(g, qf - 1);
    const A = g.dados.alvo;
    P.cabF += (A.cabF ?? 0) * kc; P.cabL += (A.cabL ?? 0) * kc; P.cabGiro += (A.cabGiro ?? 0) * kc;
    P.incF += (A.incF ?? 0) * kt; P.incL += (A.incL ?? 0) * kt; P.peito += (A.peito ?? 0) * kt; P.ombros += (A.ombros ?? 0) * kt; P.agacha += (A.agacha ?? 0) * kt;
    if (A.dir) P.dir = mixB(P.dir, A.dir, kd);
    if (A.esq) P.esq = mixB(P.esq, A.esq, ke);
    // estica no golpe rápido, achata na antecipação
    const vel = (curvaGesto(g, qf + 0.5) - curvaGesto(g, qf - 0.5));
    P.estica += clamp(vel * 0.18, -0.04, 0.06);
  }
  // ação
  const ac = acaoEm(pp, t);
  if (ac) {
    const c: CanaisAcao = ac.c;
    P.agacha += c.agacha ?? 0; P.incF += c.incF ?? 0; P.incL += c.incL ?? 0; P.cabF += c.cabF ?? 0; P.cabL += c.cabL ?? 0;
    P.ombros += c.ombros ?? 0; P.pulo += c.pulo ?? 0; P.giro += c.giro ?? 0; P.senta += c.senta ?? 0; P.chute += c.chute ?? 0;
    P.maoMundo = c.maoMundo ?? 0; P.treme = c.treme ?? 0;
    if (c.dir) P.dir = mixB(P.dir, c.dir, ac.pesoBraco.dir);
    if (c.esq) P.esq = mixB(P.esq, c.esq, ac.pesoBraco.esq);
    P.pesoAcaoBraco = ac.pesoBraco;
    if (P.treme) { const tr = Math.sin(t * 2 * Math.PI * 11) * P.treme; P.incL += 0.03 * tr; P.cabL += 0.04 * tr; }
    // achata ao aterrissar/agachar rápido
    const v = ((c.pulo ?? 0) - (acaoEm(pp, t - DT)?.c.pulo ?? 0)) / DT;
    P.estica += clamp(v * 0.02, -0.06, 0.07);
  }
  // fala: cabeça acompanha a voz de leve
  if (pp.falas.some(f => t >= f.t0 && t < f.t1)) {
    const a = ctx.plano.tempos.amp[quadroDe(t)] ?? 0;
    P.cabF += 0.03 * (a - 0.4); P.cabL += 0.025 * Math.sin(t * 2.7 + sm);
  }
  return { ...P, gesto: nomeGestoEm(g, quadroDe(t)) };
}

// ───────────────────────── geometria ─────────────────────────
function ik3(S: Vec3, T: Vec3, l1: number, l2: number, polo: Vec3): [Vec3, Vec3] {
  const d0 = v3.sub(T, S); let d = v3.len(d0);
  const dn = v3.norm(d0); d = Math.min(d, (l1 + l2) * 0.999); const Tc = v3.add(S, v3.mul(dn, d));
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d); const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  let pv = v3.sub(polo, v3.mul(dn, v3.dot(polo, dn))); if (v3.len(pv) < 1e-6) pv = [0, 0, -1];
  const E = v3.add(v3.add(S, v3.mul(dn, a)), v3.mul(v3.norm(pv), h));
  return [E, Tc];
}
function ik2(Hp: P2, F: P2, l: number, lado: number): P2 {
  const dx = F[0] - Hp[0], dy = F[1] - Hp[1]; const d = Math.hypot(dx, dy) || 1e-6;
  const h = Math.sqrt(Math.max(0, l * l - (d / 2) * (d / 2)));
  const nx = -dy / d, ny = dx / d; const s = lado; // dobra para o lado pedido
  return [(Hp[0] + F[0]) / 2 + nx * h * s, (Hp[1] + F[1]) / 2 + ny * h * s];
}
function bracoFK(S: Vec3, b: Braco, lado: number, l1: number, l2: number): [Vec3, Vec3] {
  // em espaço do corpo: (f, r, u). lado = +1 braço direito (r+), −1 esquerdo
  const ca = Math.cos(b.a), sa = Math.sin(b.a);
  const d1: Vec3 = [ca * Math.sin(b.p), lado * sa, -ca * Math.cos(b.p)];
  const p2 = b.p + b.c;
  const bb = b.b ?? b.a * 0.8; const cb = Math.cos(bb);
  const d2: Vec3 = [cb * Math.sin(p2), lado * Math.sin(bb), -cb * Math.cos(p2)];
  const E = v3.add(S, v3.mul(d1, l1)); return [E, v3.add(E, v3.mul(d2, l2))];
}


const ladoMao = (m: 'dir' | 'esq') => (m === 'dir' ? 1 : -1);
function dentro(p: Vec2, pol: Vec2[]): boolean {
  let c = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const [xi, zi] = pol[i], [xj, zj] = pol[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < (xj - xi) * (p[1] - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}
/** ponto onde a ponta da tocha encosta (independe da câmera): chão à frente, ou meio/topo do combustível se cair nele */
function pontoToque(ctx: Ctx, alvoPos: Vec3 | undefined, ta: number, pos: Vec3, k: number): { G: Vec3; dA: Vec3; sobe: number } {
  const { M, L, pp } = ctx;
  const dA = dirDe(direcaoAcao(ctx, alvoPos, ta, rumoFrente(pp, ta)));
  const distA = alvoPos ? clamp(Math.hypot(alvoPos[0] - pos[0], alvoPos[2] - pos[2]), 0.5, 0.72) : 0.62;
  const rA = direitaDe(dA);
  const gx = pos[0] + dA[0] * distA * (M.altura / 1.75) + rA[0] * 0.12 * k, gz = pos[2] + dA[2] * distA * (M.altura / 1.75) + rA[2] * 0.12 * k;
  let sobe = 0;
  for (const cb of L.combustiveis ?? []) if (dentro([gx, gz], cb.poligono)) sobe = Math.max(sobe, 0.55 * cb.altura);
  return { G: [gx, L.altura(gx, gz) + 0.02 + sobe, gz], dA, sobe };
}

/** quem está com 'puxa:<sino-navio>' segura a corda de um pouco antes até 1,1 s depois da palavra */
function cordaEm(plano: Plano, pp: PlanoPersonagem, t: number): { ponta: Vec3; peso: number } | null {
  let peso = 0, alvo = '';
  for (const a of pp.acoes) if (a.acao === 'puxa' && a.alvo) {
    const w = sss(a.t - 0.45, a.t - 0.2, t) * (1 - sss(a.t + 1.1, a.t + 1.35, t)); if (w > peso) { peso = w; alvo = a.alvo; }
  }
  if (peso <= 0) return null;
  const o = plano.objetosCena.find(x => x.id === alvo && x.tipo === 'sino-navio' && t >= x.t0 && t < x.t1);
  return o ? { ponta: pontaDaCorda(o, t), peso } : null;
}
// ───────────────────────── principal ─────────────────────────
export function animarPersonagem(plano: Plano, pp: PlanoPersonagem, t: number, cam: EstadoCamera | null): EstadoPersonagem {
  const s = segmentoEm(pp, t)!, L0 = getLugar(s.lugar), L: Lugar = s.nivel == null ? L0 : { ...L0, altura: () => s.nivel! };
  const M = medidas(pp.visual.corpo); const { HH, W } = M;
  const p2 = posicaoNaTrilha(pp, t);
  const pos: Vec3 = [p2[0], s.modo === 'salta' ? alturaNoSalto(s, L, t) : L.altura(p2[0], p2[1]), p2[1]];
  const camPos: Vec3 = cam ? cam.pos : v3.add(pos, [0, 1.5, 6]);
  const ctx: Ctx = { plano, pp, L, M, camPos, semCam: !cam };
  const sm = semente(pp.id);

  // eixos do cartão
  let toCam = v3.sub(camPos, pos); toCam = v3.norm([toCam[0], 0, toCam[2]]);
  const R = v3.cross(Y, toCam);
  const proj = (w: Vec3): P2 => [v3.dot(v3.sub(w, pos), R), w[1] - pos[1]];
  /** projeção pelo raio da câmera (o ponto do cartão cobre o ponto 3D na tela) */
  const projRaio = (w: Vec3): P2 => {
    if (!cam) return proj(w);
    const C = cam.pos; const n = toCam;
    const den = v3.dot(v3.sub(w, C), n); if (Math.abs(den) < 1e-4) return proj(w);
    const k = v3.dot(v3.sub(pos, C), n) / den; if (k <= 0) return proj(w);
    return proj(v3.add(C, v3.mul(v3.sub(w, C), k)));
  };

  const { rumo, girando } = rumoEm(ctx, t);
  const dir = dirDe(rumo); const Rt = direitaDe(dir);
  const lado = v3.dot(dir, R), frente = v3.dot(dir, toCam);
  const loc = locomocao(ctx, t, girando);
  const P = poseEm(ctx, t, loc);
  const Pa = poseEm(ctx, t - 3 * DT, locomocao(ctx, t - 3 * DT, girando));  // para o balanço secundário

  const corpoParaMundo = (b: Vec3): Vec3 => v3.add(pos, v3.add(v3.add(v3.mul(dir, b[0]), v3.mul(Rt, b[1])), [0, b[2], 0]));
  const mundoParaCorpo = (w: Vec3): Vec3 => { const d = v3.sub(w, pos); return [v3.dot(d, dir), v3.dot(d, Rt), d[1]]; };
  const pc = (b: Vec3): P2 => proj(corpoParaMundo(b));
  const prof = (b: Vec3) => b[0] * frente + b[1] * lado;   // profundidade para a câmera (ordem de desenho)

  // sentar: alvo objeto (altura do assento) ou chão
  let assento = 0.1 * HH;
  const acNow = acaoEm(pp, t);
  if (P.senta > 0 && acNow) {
    const alvoId = acNow.nome === 'senta' ? acNow.alvo : pp.acoes.filter(a => a.acao === 'senta' && a.t <= t).at(-1)?.alvo;
    const ob = alvoId ? plano.objetosCena.find(o => o.id === alvoId) : null;
    if (ob) { try { assento = getObjeto(ob.tipo).tamanho[1]; } catch { /* objeto desconhecido */ } }
  }
  // quadril (centro), tronco e cabeça no espaço do corpo
  const pulo = P.pulo * HH;
  // tocha em combustível alto (trigo): a ponta encosta mais alto, então agacha menos
  if (acNow?.nome === 'encosta-tocha' && P.agacha > 0) {
    const sobe = pontoToque(ctx, acNow.alvoPos, acNow.t, pos, ladoMao(ultimo(pp.segura, t)?.mao ?? 'dir')).sobe;
    if (sobe > 0) { const f = clamp(1 - sobe / (0.9 * M.quadrilH), 0.25, 1); P.agacha *= f; P.incF *= lerp(1, 0.6, 1 - f); }
  }
  let hipU = M.quadrilH * (1 - clamp(P.agacha, -0.05, 0.65) * 0.55) + loc.bob + pulo;
  if (P.senta > 0) hipU = lerp(hipU, assento + 0.08 * HH, P.senta);
  const hip: Vec3 = [-(P.senta * 0.05 * HH), 0, hipU];
  const eixoT = v3.norm([Math.sin(P.incF), Math.sin(P.incL), Math.cos(P.incF) * Math.cos(P.incL)]);
  const estica = 1 + P.estica + P.peito * 0.3;
  const comp = (M.C.tronco * HH) * estica;
  const base = v3.add(hip, v3.mul(eixoT, -0.12 * HH));
  const queixo = v3.add(base, v3.mul(eixoT, comp));
  const topoT = v3.add(queixo, v3.mul(eixoT, 0.25 * HH));
  const eixoC = v3.norm([Math.sin(P.incF + P.cabF), Math.sin(P.incL + P.cabL), Math.cos(P.incF + P.cabF) * Math.cos(P.incL + P.cabL)]);
  const cabB = v3.add(queixo, v3.mul(eixoC, HH * 0.5 * (1 + P.estica * 0.5)));
  const Tw = M.Ta * (1 + P.peito);
  const ombroU = -0.12 * HH + P.ombros * HH;
  const ombro = (k: number): Vec3 => v3.add(v3.add(queixo, v3.mul(eixoT, ombroU)), [0, k * 0.92 * Tw, 0]);

  // mãos: segura / alvo no mundo
  const seg = ultimo(pp.segura, t);
  const segura = seg?.objeto ? { objeto: seg.objeto, mao: seg.mao, aceso: !!seg.aceso } : null;
  const maoSeg = segura?.mao ?? 'dir';
  const bracos: Record<'dir' | 'esq', { S: Vec3; E: Vec3; H: Vec3; eixo: Vec3; mundo: boolean }> = {} as never;
  for (const m of ['dir', 'esq'] as const) {
    const k = ladoMao(m); const S = ombro(k);
    let [E, H] = bracoFK(S, P[m], k, M.braco1, M.braco2);
    let eixo: Vec3 = v3.norm(v3.add(CIMA_B, v3.mul(v3.sub(H, E), 0.4)));
    let mundo = false;
    if (segura && segura.mao === m) {
      // segurando: mão à frente na cintura (o gesto/ação ainda podem levar o braço)
      const livre = 1 - Math.max(P.pesoAcaoBraco[m], gestoUsa(pp, t, m));
      const alvo: Vec3 = [0.3 * HH, k * (Tw + 0.12 * HH), hipU + 0.12 * HH];
      const [Ei, Hi] = ik3(S, alvo, M.braco1, M.braco2, [-0.3, k * 0.9, -0.5]);
      E = v3.lerp(E, Ei, livre); H = v3.lerp(H, Hi, livre);
      eixo = v3.norm(v3.lerp(v3.norm(v3.add(CIMA_B, v3.mul(v3.sub(H, E), 0.4))), v3.norm([0.15, k * 0.08, 1]), livre));
    }
    bracos[m] = { S, E, H, eixo, mundo };
  }
  // cava: as duas mãos no cabo; golpe de cima (atrás do ombro) para baixo à frente, na direção do alvo
  let cavaX: Vec3 | null = null;
  const pesoCava = acNow?.nome === 'cava' && segura?.objeto === 'picareta' ? P.pesoAcaoBraco[segura.mao] : 0;
  if (pesoCava > 0 && segura) {
    const b = bracos[segura.mao], k = ladoMao(segura.mao), L = M.braco1 + M.braco2;
    const u = clamp((P.agacha ?? 0) / 0.22, 0, 1), th = lerp(-0.35, 1.7, u);
    const alvo = v3.add(b.S, v3.lerp([0.45 * L, k * 0.5 * L, 0.02 * L], [0.72 * L, -k * 0.35 * L, -0.55 * L], u));
    const [Ei, Hi] = ik3(b.S, alvo, M.braco1, M.braco2, [-0.3, k * 0.9, -0.5]);
    b.E = v3.lerp(b.E, Ei, pesoCava); b.H = v3.lerp(b.H, Hi, pesoCava);
    b.eixo = v3.norm(v3.lerp(b.eixo, [Math.sin(th), k * 0.45 * (1 - u), Math.cos(th)], pesoCava));
    // cabeça da picareta no plano do golpe (a ponta vai para a pedra)
    cavaX = [Math.cos(th), 0, -Math.sin(th)];
    const om: 'dir' | 'esq' = segura.mao === 'dir' ? 'esq' : 'dir', o = bracos[om];
    const [E2, H2] = ik3(o.S, v3.sub(b.H, v3.mul(b.eixo, 0.13)), M.braco1, M.braco2, [-0.3, -k * 0.9, -0.5]);
    o.E = v3.lerp(o.E, E2, pesoCava); o.H = v3.lerp(o.H, H2, pesoCava);
  }
  // saco carregado curvado vai nas COSTAS: mão no ombro, o saco pendurado para trás
  const nasCostas = segura?.objeto === 'saco' && P.incF > 0.6;
  if (nasCostas && segura) {
    const b = bracos[segura.mao], k = ladoMao(segura.mao);
    [b.E, b.H] = ik3(b.S, v3.add(b.S, [-0.34, k * 0.08, 0.2]), M.braco1, M.braco2, [0.6, k * 0.9, 0.1]);
    b.eixo = v3.norm([0.75, 0, 0.66]);
  }
  // ações com alvo no mundo
  let toqueChao: Vec3 | null = null;
  if (acNow && P.maoMundo > 0) {
    const m = acNow.nome === 'encosta-tocha' ? maoSeg : 'dir';
    const b = bracos[m]; const k = ladoMao(m);
    let alvoW: Vec3 | null = null; let eixoW: Vec3 | null = null;
    if (acNow.nome === 'encosta-tocha') {
      // ponta no chão à frente (independente da câmera): direção do alvo ou "frente"
      const { G, dA } = pontoToque(ctx, acNow.alvoPos, acNow.t, pos, k);
      const o = segura ? getObjeto(segura.objeto) : null;
      const compT = o ? (o.ponta?.[1] ?? 0.7) - (o.pega?.[1] ?? 0.2) : 0.5;
      eixoW = v3.norm(v3.add(v3.mul(dA, 0.42), [0, -0.9, 0]));
      alvoW = v3.sub(G, v3.mul(eixoW, compT)); toqueChao = G;
    } else if (acNow.nome === 'da-na-boca') {
      // a ponta do objeto na boca do alvo, um pouco para o lado da câmera (na frente do rosto)
      const cb = acNow.alvo ? cabecaDe(ctx, acNow.alvo, t) : null;
      if (cb) {
        const o = segura ? getObjeto(segura.objeto) : null, comp = o ? (o.ponta?.[1] ?? o.tamanho[1]) - (o.pega?.[1] ?? 0) : 0;
        const d = v3.norm([cb[0] - pos[0], 0, cb[2] - pos[2]]), c = v3.norm([camPos[0] - cb[0], 0, camPos[2] - cb[2]]);
        eixoW = segura?.objeto.startsWith('ovo') ? [0, 1, 0] : v3.norm(v3.add(d, [0, 0.35, 0]));   // garrafa deita; ovo fica em pé na mão
        const boca = v3.add(v3.add(cb, [0, -0.13, 0]), v3.add(v3.mul(d, -0.06), v3.mul(c, 0.16)));
        alvoW = v3.sub(boca, v3.mul(eixoW, comp));
      }
    } else if (acNow.alvoPos) {
      const ap = acNow.alvoPos; const alt = acNow.nome === 'bate' ? 1.25 : 1.0;
      const d = v3.norm([ap[0] - pos[0], 0, ap[2] - pos[2]]);
      alvoW = [pos[0] + d[0] * 0.55, pos[1] + alt * (M.altura / 1.75), pos[2] + d[2] * 0.55];
    }
    if (alvoW) {
      const alvoB = mundoParaCorpo(alvoW);
      const [Ei, Hi] = ik3(b.S, alvoB, M.braco1, M.braco2, [-0.3, k * 0.8, -0.6]);
      const w = P.maoMundo;
      b.E = v3.lerp(b.E, Ei, w); b.H = v3.lerp(b.H, Hi, w);
      if (eixoW) {
        // eixo exato: aponta da mão para o ponto de toque (a ponta encosta no chão)
        const eB = mundoParaCorpo(v3.add(pos, eixoW)); const eC: Vec3 = [eB[0], eB[1], eixoW[1]];
        const ex = toqueChao ? v3.norm(v3.sub(mundoParaCorpo(toqueChao), b.H)) : eC;
        b.eixo = v3.norm(v3.lerp(b.eixo, w >= 0.999 ? ex : eC, w));
      }
      b.mundo = w > 0.01;
    }
  }

  // tocar o sino: as duas mãos seguram a ponta da corda e vão com ela no balanço
  const corda = cordaEm(plano, pp, t);
  if (corda) for (const m of ['dir', 'esq'] as const) {
    if (segura?.mao === m) continue;
    const b = bracos[m], k = ladoMao(m), alvoB = mundoParaCorpo(v3.add(corda.ponta, [0, m === 'dir' ? 0.1 : 0.02, 0]));
    const [Ei, Hi] = ik3(b.S, alvoB, M.braco1, M.braco2, [-0.3, k * 0.8, -0.6]);
    b.E = v3.lerp(b.E, Ei, corda.peso); b.H = v3.lerp(b.H, Hi, corda.peso); b.mundo = corda.peso > 0.5;
  }

  // objeto na mão longe do rosto: se a haste (pega → ponta) passa a menos de 1,25 HH do centro da cabeça
  // (sentado a tocha em pé chega na cara; em pé a chama fica colada na bochecha), inclina para a frente e para fora
  // (no instante exato do toque da tocha no chão a pose é exata e não mexe)
  if (segura && !nasCostas && pesoCava < 0.5 && !(bracos[segura.mao].mundo && P.maoMundo >= 0.999)) {
    const b = bracos[segura.mao]; const k = ladoMao(segura.mao);
    let comp = 0.5; try { const o = getObjeto(segura.objeto); comp = (o.ponta?.[1] ?? o.tamanho[1]) - (o.pega?.[1] ?? o.tamanho[1] * 0.3); } catch { /* objeto desconhecido */ }
    const folga = 1.25 * HH; const fora = v3.norm([0.6, k * 0.65, 0.45]);
    const livre = (e: Vec3) => distSegPonto(b.H, v3.add(b.H, v3.mul(e, comp)), cabB) >= folga;
    if (!livre(b.eixo)) {
      const e0 = b.eixo; let e = e0;
      for (let i = 1; i <= 12; i++) { e = v3.norm(v3.lerp(e0, fora, i / 12)); if (livre(e)) break; }
      b.eixo = e;
      // ainda perto (mão alta, pegando/erguendo): leva a mão para fora e para baixo aos poucos; o cotovelo vai junto
      for (let i = 0; i < 4 && !livre(b.eixo); i++) b.H = v3.add(b.H, [0.08 * HH, k * 0.22 * HH, -0.12 * HH]);
      b.E = ik3(b.S, b.H, M.braco1, M.braco2, [-0.3, k * 0.9, -0.5])[0];
    }
  }

  // pés (mundo) e pernas
  let pes = loc.pes.map(p => [...p] as Vec3) as [Vec3, Vec3];
  let apoio: [boolean, boolean] = [...loc.apoio] as [boolean, boolean];
  if (pulo > 0.002) { pes = pes.map(p => [p[0], p[1] + pulo, p[2]] as Vec3) as [Vec3, Vec3]; apoio = [false, false]; }
  if (P.chute > 0.01) { const p = pes[0]; pes[0] = v3.add(p, v3.add(v3.mul(dir, 0.55 * HH * P.chute), [0, 0.7 * HH * P.chute, 0])); apoio[0] = false; }
  if (P.senta > 0.01) {
    for (const k of [0, 1] as const) { const ch = assento > 0.3 * HH ? 0.55 : 1.1; pes[k] = v3.add(pes[k], v3.mul(dir, ch * HH * P.senta)); apoio[k] = P.senta >= 0.999; }
  }
  if (P.pernas || Pa.pernas) {
    for (const k of [0, 1] as const) pes[k] = v3.add(pes[k], v3.mul(Rt, (k === 0 ? 1 : -1) * P.pernas * HH));
    if (Math.abs(P.pernas - Pa.pernas) > 1e-4) apoio = [false, false];   // abrindo as pernas = passo
  }
  // trecho rápido demais para passos (cena curta): os pés não "plantam"
  if (s.modo !== 'parado' && s.t1 > s.t0 && Math.hypot(s.para[0] - s.de[0], s.para[1] - s.de[1]) / (s.t1 - s.t0) > 6) apoio = [false, false];

  // ── projeção para o cartão ──
  const giro = P.giro;   // lado fixo: antes dependia do lado da câmera e o corpo caído piscava de um lado para o outro
  const alivio = 0.14 * W * Math.abs(Math.sin(giro));   // corpo deitado não afunda no piso
  const pivo: P2 = [0, 0];
  const rot2 = (p: P2): P2 => { if (!giro) return p; const c = Math.cos(giro), s = Math.sin(giro); return [pivo[0] + p[0] * c - p[1] * s, pivo[1] + p[0] * s + p[1] * c + alivio]; };
  const P2c = (b: Vec3) => rot2(pc(b));
  const quadrisB: [Vec3, Vec3] = [v3.add(hip, [0, 0.15 * W, 0]), v3.add(hip, [0, -0.15 * W, 0])];
  const hip2 = P2c(hip);
  const pernas = ([0, 1] as const).map(k => {
    const q = P2c(quadrisB[k]);
    const pe = rot2(projRaio(pes[k]));
    const tornoz: P2 = [pe[0], pe[1] + 0.035 * W];
    const dobra = Math.abs(lado) > 0.3 ? Math.sign(lado) : (q[0] >= hip2[0] ? 1 : -1);
    const joelho = ik2(q, tornoz, M.seg, dobra * (q[1] > tornoz[1] ? 1 : -1));
    // pé: traço curto para a frente/fora
    const fw = v3.norm(v3.add(v3.mul(dir, 0.85), v3.mul(Rt, (k === 0 ? 1 : -1) * 0.5)));
    let fx = v3.dot(fw, R); const fy = 0;
    const l = 0.16 * W * (0.55 + 0.45 * Math.min(1, Math.abs(fx) * 1.4));
    fx = Math.sign(fx || (k === 0 ? -1 : 1)) * l;
    return { quadril: q, joelho, pe: tornoz, ponta: [tornoz[0] + fx * Math.cos(giro), tornoz[1] + fy + fx * Math.sin(giro)] as P2, prof: prof(quadrisB[k]) };
  });

  const projMao = (m: 'dir' | 'esq'): P2 => { const b = bracos[m]; return b.mundo ? rot2(projRaio(corpoParaMundo(b.H))) : P2c(b.H); };
  const bracosD = (['dir', 'esq'] as const).map(m => {
    const b = bracos[m];
    const fechada = Math.max(P[m].f ?? 0, segura?.mao === m ? 1 : 0);
    return { ombro: P2c(b.S), cotovelo: P2c(b.E), mao: projMao(m), frente: prof(b.H) > 0.02 * HH || segura?.mao === m || prof(b.E) > 0.15 * HH, fechada, prof: prof(b.S) };
  });

  // cabeça, olhar, rosto
  const cab2 = P2c(cabB); const qx2 = P2c(queixo);
  const rotCab = Math.atan2(-(cab2[0] - qx2[0]), cab2[1] - qx2[1]);
  const Pa_cabL = Pa.cabL + Pa.incL, Pn_cabL = P.cabL + P.incL;
  const chapeuRot = clamp((Pa_cabL - Pn_cabL) * 0.8 * frente + (Pa.cabF - P.cabF) * 0.6 * lado, -0.2, 0.2) + clamp((Pa.pulo - P.pulo) * 0.3, -0.1, 0.1);
  const cabecaW = corpoParaMundo(cabB);
  const olhosW = v3.add(cabecaW, v3.add(v3.mul(dir, 0.3 * W), [0, 0.02 * HH, 0]));
  const rosto = rostoEm(pp, t);
  const falando = pp.falas.some(f => t >= f.t0 && t < f.t1);
  // olhar: alvo explícito > quem está falando > câmera
  let olharAlvo: Vec3 = camPos;
  const ol = ultimo(pp.olhares, t);
  if (ol && ol.alvo !== 'camera' && ol.alvo !== 'frente') olharAlvo = pontoAlvo(ctx, ol.alvo, t, pos, rumoFrente(pp, t), false);
  else if (ol?.alvo === 'frente') olharAlvo = v3.add(cabecaW, v3.mul(dir, 5));
  else {
    for (const o of Object.values(plano.personagens)) {
      if (o.id === pp.id || !o.falas.some(f => t >= f.t0 - 0.2 && t < f.t1)) continue;
      if (!o.presente.some(x => t >= x.t0 && t < x.t1)) continue;
      const c = cabecaDe(ctx, o.id, t); if (c) { olharAlvo = c; break; }
    }
  }
  const dOl = v3.norm(v3.sub(olharAlvo, cabecaW));
  const sac = (ruido1(t * 1.3, sm) - 0.5) * 0.25;
  const olhar: P2 = [clamp(v3.dot(dOl, R) * 1.5 + sac, -1, 1), clamp(dOl[1] * 1.6 + (ruido1(t * 0.9, sm + 3) - 0.5) * 0.15, -1, 1)];
  const vira = clamp(lado * 0.95 + olhar[0] * 0.25 + P.cabGiro * (frente >= 0 ? -1 : 1) * 0.6, -1, 1);
  const amp = plano.tempos.amp;
  const qa = quadroDe(t);
  const abre = falando ? clamp(((amp[qa] ?? 0) * 0.65 + (amp[qa - 1] ?? 0) * 0.35) * 1.35, 0, 1) : 0;
  const larg = falando ? 1 - 0.3 * clamp(((amp[qa] ?? 0) - (amp[qa - 1] ?? 0)) * 3, -1, 1) : 1;
  const extras = [...new Set([...pp.extras.filter(e => t >= e.t && t < e.t1).map(e => e.extra), ...(rosto.dados.extras ?? [])])];

  const tronco = { base: P2c(base), topo: P2c(topoT), a: Tw * (0.62 + 0.38 * Math.abs(frente)), estica, barriga: M.C.barriga };
  // limites do desenho (m no cartão)
  const pts: P2[] = [tronco.base, tronco.topo, cab2, ...pernas.flatMap(p => [p.quadril, p.joelho, p.pe, p.ponta]), ...bracosD.flatMap(b => [b.ombro, b.cotovelo, b.mao])];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const mg = 0.12 * W;
  const desenho: Desenho = {
    v: 1, corpo: pp.visual.corpo, roupa: pp.visual.roupa ?? null, chapeu: pp.visual.chapeu ?? null, cabelo: pp.visual.cabelo ?? null,
    bigode: !!pp.visual.bigode, barba: !!pp.visual.barba, oculos: !!pp.visual.oculos,
    pele: pp.visual.pele ? (PELES[pp.visual.pele] ?? pp.visual.pele) : PELES.branco,
    semente: sm, HH, W, lado, frente, vira, giro,
    tronco, cabeca: { c: cab2, rot: rotCab + giro * 0, dy: clamp(P.cabF * frente * 0.5, -0.15, 0.2) },
    bracos: bracosD, pernas,
    rosto: { olhos: rosto.dados.olhos, sobrancelhas: rosto.dados.sobrancelhas, boca: rosto.dados.boca, piscada: piscadaEm(pp, t), abre, larg, olhar, fala: falando },
    extras, t, chapeuRot, balanco: clamp((Pa.estica - P.estica) * 2 + (loc.bob ? Math.sin(Math.PI * 2 * loc.fase) * 0.4 : 0), -1, 1),
    segura: segura ? { mao: segura.mao === 'dir' ? 0 : 1, objeto: segura.objeto } : null,
    limites: [Math.min(x0, cab2[0] - W) - mg, Math.min(y0, 0) - mg, Math.max(x1, cab2[0] + W) + mg, Math.max(y1, cab2[1] + 1.1 * HH) + mg],
  };

  if (pp.visual.estilo === 'blocos') desenho.esq3d = {
    quadril: hip, base, queixo, eixoCabeca: eixoC, cabGiro: P.cabGiro, olhar: [v3.dot(dOl, dir), v3.dot(dOl, Rt), dOl[1]], senta: P.senta, estica,
    bracos: (['dir', 'esq'] as const).map(m => ({ ombro: bracos[m].S, cotovelo: bracos[m].E, mao: bracos[m].H })), pes: pes.map(mundoParaCorpo),
  };

  const paraMundo = (e: Vec3): Vec3 => v3.norm(v3.add(v3.add(v3.mul(dir, e[0]), v3.mul(Rt, e[1])), [0, e[2], 0]));
  const maoPonto = (m: 'dir' | 'esq') => ({ lado: cavaX && segura?.mao === m ? paraMundo(cavaX) : undefined, pos: corpoParaMundo(bracos[m].H), eixo: v3.norm(v3.add(v3.add(v3.mul(dir, bracos[m].eixo[0]), v3.mul(Rt, bracos[m].eixo[1])), [0, bracos[m].eixo[2], 0])) });
  return {
    id: pp.id, visivel: true, lugar: s.lugar, pos, rumo, altura: M.altura,
    cabeca: cabecaW, olhos: olhosW, pes, apoio,
    maos: { dir: maoPonto('dir'), esq: maoPonto('esq') },
    segura, expressao: rosto.nome, extras, falando, modo: s.modo, gesto: P.gesto,
    desenho: desenho as unknown as Record<string, unknown>,
  };
}

/** peso com que o gesto ativo usa o braço m (para soltar a mão que segura objeto) */
function gestoUsa(pp: PlanoPersonagem, t: number, m: 'dir' | 'esq'): number {
  const g = gestoAtivo(pp, t); if (!g || !g.dados.alvo[m]) return 0;
  return clamp(curvaGesto(g, t * FPS), 0, 1);
}
export type { Vec2 };

function distSegPonto(a: Vec3, b: Vec3, p: Vec3): number {
  const ab = v3.sub(b, a); const u = clamp(v3.dot(v3.sub(p, a), ab) / Math.max(1e-9, v3.dot(ab, ab)), 0, 1);
  return v3.dist(v3.add(a, v3.mul(ab, u)), p);
}
