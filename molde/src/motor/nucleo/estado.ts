// estado(plano, t): TUDO o que está na tela num instante. Função pura (roda no Node, sem render).
import { anguloBalanco } from './balanco';
import type { CenaPlano, Estado, EstadoLuz, EstadoObjeto, EstadoPersonagem, Plano, PresetHora, Vec3 } from './tipos';
import { clamp, hex, lerp, toHex, v3, deg } from './util';
import { hora as getHora, objeto as getObjeto } from './lugares';
import { presenteEm, segmentoEm } from './trilha';
import { animarPersonagem } from '../personagens/animar';
import { cameraEm } from '../camera/planejar';
import { projetar } from '../camera/geometria';
import { estadoEfeitos } from '../efeitos/estado';

export const cenaEm = (plano: Plano, t: number): CenaPlano =>
  plano.cenas.find(c => t >= c.t0 && t < c.t1) ?? plano.cenas[plano.cenas.length - 1];

const TRANS_LUZ = 0.35;
function misturaHora(a: PresetHora, b: PresetHora, k: number): PresetHora {
  const m = (x: string, y: string) => toHex(v3.lerp(hex(x), hex(y), k));
  return {
    ceuTopo: m(a.ceuTopo, b.ceuTopo), ceuHorizonte: m(a.ceuHorizonte, b.ceuHorizonte),
    sol: { cor: m(a.sol.cor, b.sol.cor), intensidade: lerp(a.sol.intensidade, b.sol.intensidade, k), azimute: lerp(a.sol.azimute, b.sol.azimute, k), elevacao: lerp(a.sol.elevacao, b.sol.elevacao, k) },
    ambiente: { cor: m(a.ambiente.cor, b.ambiente.cor), intensidade: lerp(a.ambiente.intensidade, b.ambiente.intensidade, k) },
    sombra: m(a.sombra, b.sombra),
    neblina: { cor: m(a.neblina.cor, b.neblina.cor), perto: lerp(a.neblina.perto, b.neblina.perto, k), longe: lerp(a.neblina.longe, b.neblina.longe, k) },
    exposicao: lerp(a.exposicao, b.exposicao, k), saturacao: lerp(a.saturacao, b.saturacao, k), escuridao: lerp(a.escuridao, b.escuridao, k),
  };
}
export function luzEm(plano: Plano, t: number): EstadoLuz {
  const c = cenaEm(plano, t); const ant = plano.cenas[c.i - 1];
  let p = getHora(c.hora);
  // mesma locação: a luz troca suave em 0,35 s; troca de lugar: corte junto com o dissolve
  if (ant && ant.hora !== c.hora && ant.lugar === c.lugar && t < c.t0 + TRANS_LUZ) p = misturaHora(getHora(ant.hora), p, clamp((t - c.t0) / TRANS_LUZ));
  const az = p.sol.azimute * deg, el = p.sol.elevacao * deg;
  return { ...p, hora: c.hora, dirSol: [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)] };
}

/** quaternion que leva +Y para o vetor unitário `d` */
export function quatDeY(d: Vec3): [number, number, number, number] {
  const a: Vec3 = [0, 1, 0]; const c = v3.cross(a, d); const w = 1 + v3.dot(a, d);
  if (w < 1e-6) return [1, 0, 0, 0];
  const n = Math.hypot(c[0], c[1], c[2], w); return [c[0] / n, c[1] / n, c[2] / n, w / n];
}
/** rotação que leva +X a x e +Y a y (perpendiculares): fixa também o rolamento (cabeça da picareta) */
function quatDeXY(x: Vec3, y: Vec3): [number, number, number, number] {
  const q1 = quatDeY(y), a = rotQuat(q1, [1, 0, 0]);
  const ang = Math.atan2(v3.dot(v3.cross(a, x), y), v3.dot(a, x));
  const s = Math.sin(ang / 2), c = Math.cos(ang / 2);
  const [bx, by, bz, bw] = q1, ax = y[0] * s, ay = y[1] * s, az = y[2] * s;
  return [c * bx + ax * bw + ay * bz - az * by, c * by - ax * bz + ay * bw + az * bx, c * bz + ax * by - ay * bx + az * bw, c * bw - ax * bx - ay * by - az * bz];
}
export function rotQuat(q: [number, number, number, number], v: Vec3): Vec3 {
  const [x, y, z, w] = q; const u: Vec3 = [x, y, z];
  const uv = v3.cross(u, v), uuv = v3.cross(u, uv);
  return v3.add(v, v3.add(v3.mul(uv, 2 * w), v3.mul(uuv, 2)));
}

const comAltura = (l: Estado['legenda'], plano: Plano, cena: CenaPlano): Estado['legenda'] => l && { ...l, y: alturaLegenda(plano, cena) };
const PENDURADOS = new Set(['lampiao', 'gaiola']);
export function objetoNaMao(ep: EstadoPersonagem): EstadoObjeto | null {
  if (!ep.segura) return null;
  const o = getObjeto(ep.segura.objeto); const mao = ep.maos[ep.segura.mao];
  // pendurado pela alça (lampião, gaiola): a mão leva, mas o peso puxa para baixo; nunca deita de lado
  const eixo: Vec3 = PENDURADOS.has(ep.segura.objeto) ? [mao.eixo[0] * 0.18, 1, mao.eixo[2] * 0.18] : mao.eixo;
  const q = mao.lado ? quatDeXY(mao.lado, v3.norm(eixo)) : quatDeY(v3.norm(eixo));
  const pega = o.pega ?? [0, o.tamanho[1] * 0.3, 0];
  const pos = v3.sub(mao.pos, rotQuat(q, pega));
  return {
    id: `${ep.id}:${ep.segura.objeto}`, tipo: ep.segura.objeto, lugar: ep.lugar, pos, quat: q, escala: 1, preso: ep.id, aceso: ep.segura.aceso,
    ponta: o.ponta ? v3.add(pos, rotQuat(q, o.ponta)) : undefined,
  };
}

/** teto do flash quando há chamas em cena */
export const FLASH_COM_FOGO = 0.2;
export function flashEm(plano: Plano, t: number): number {
  let o = 0;
  for (const e of plano.eventos) if (e.tipo === 'flash') { const d = t - e.t; if (d >= 0 && d < 0.14) o = Math.max(o, (e.forca ?? 0.5) * (1 - d / 0.14)); }
  return o;
}
/** tremida: troca de sentido a cada quadro e some em ~7 quadros */
export function tremidaEm(plano: Plano, t: number): [number, number] {
  let x = 0, y = 0;
  for (const e of plano.eventos) if (e.tipo === 'tremida') {
    const f = Math.floor((t - e.t) * plano.fps + 1e-6); if (f < 0 || f >= 7) continue;
    const s = f % 2 ? -1 : 1; const a = (e.forca ?? 0.5) * 0.022 * (1 - f / 7);
    x += s * a; y += s * a * 0.6;
  }
  return [x, y];
}
export function legendaEm(plano: Plano, t: number): Estado['legenda'] {
  if (!plano.legenda) return null;
  const ps = plano.tempos.legenda ?? plano.tempos.palavras;
  for (let i = 0; i < ps.length; i++) {
    const s = ps[i].s, e = i + 1 < ps.length ? Math.min(ps[i + 1].s, ps[i].e + 0.6) : ps[i].e + 0.3;
    if (t >= s - 0.02 && t < e) return { palavra: ps[i].w.replace(/^["'“]+|["'”,.!?;:]+$/g, ''), idade: t - s };
  }
  return null;
}

/** alturas possíveis da legenda (fração do quadro): a padrão e duas mais baixas, ainda acima dos botões do TikTok/YouTube */
export const LEGENDA_ALTURAS = [1130 / 1920, 1265 / 1920, 1390 / 1920];
const legendaPorCena = new WeakMap<Plano, Map<number, number>>();
/** altura da legenda na cena: a primeira que não passa por cima do rosto de ninguém (fixa na cena inteira, para o texto não pular) */
export function alturaLegenda(plano: Plano, cena: CenaPlano): number {
  let m = legendaPorCena.get(plano); if (!m) legendaPorCena.set(plano, m = new Map());
  const pronta = m.get(cena.i); if (pronta != null) return pronta;
  const custo = LEGENDA_ALTURAS.map(() => 0);
  for (const u of [0.08, 0.3, 0.55, 0.8, 0.97]) {
    const t = cena.t0 + (cena.t1 - cena.t0) * u; const cam = cameraEm(plano, t);
    for (const pp of Object.values(plano.personagens)) {
      if (!presenteEm(pp, t)) continue; const s = segmentoEm(pp, t); if (!s || s.lugar !== cena.lugar) continue;
      const ep = animarPersonagem(plano, pp, t, cam); const HH = (ep.desenho as { HH?: number }).HH ?? ep.altura / 3.5;
      const c = projetar(cam, ep.cabeca), topo = projetar(cam, v3.add(ep.cabeca, [0, HH / 2, 0])); if (!c || !topo) continue;
      const r = Math.abs(c[1] - topo[1]); if (r < 0.012 || Math.abs(c[0] - 0.5) > 0.24 + r * 1.6) continue;   // longe demais, ou fora da faixa do texto
      LEGENDA_ALTURAS.forEach((y, k) => { custo[k] += Math.max(0, r + 0.026 - Math.abs(c[1] - y)); });
    }
  }
  let k = 0; for (let j = 1; j < custo.length; j++) if (custo[j] < custo[k] - 0.004) k = j;
  m.set(cena.i, LEGENDA_ALTURAS[k]); return LEGENDA_ALTURAS[k];
}

export function estado(plano: Plano, t: number): Estado {
  const quadro = Math.round(t * plano.fps);
  const cena = cenaEm(plano, t);
  const camera = cameraEm(plano, t);
  const personagens: EstadoPersonagem[] = [];
  for (const pp of Object.values(plano.personagens)) {
    if (!presenteEm(pp, t)) continue;
    const s = segmentoEm(pp, t); if (!s || s.lugar !== cena.lugar) continue;
    personagens.push(animarPersonagem(plano, pp, t, camera));
  }
  const objetos: EstadoObjeto[] = [];
  for (const ep of personagens) { const o = objetoNaMao(ep); if (o) objetos.push(o); }
  for (const o of plano.objetosCena) if (o.lugar === cena.lugar && t >= o.t0 && t < o.t1)
    objetos.push({ id: o.id, tipo: o.vira?.reduce((a, v) => t >= v.t ? v.tipo : a, o.tipo) ?? o.tipo, lugar: o.lugar, pos: posObjeto(o, t), quat: quatObjeto(o, t), escala: o.escala, ...(o.forca ? { forca: o.forca } : {}), ...(o.liga ? { liga: o.liga, folga: o.folga } : {}), aceso: !!getObjeto(o.tipo).luz });
  const ant = plano.cenas[cena.i - 1];
  const dissolve = cena.transicao === 'dissolve' && ant ? clamp(1 - (t - cena.t0) / 0.22) : 0;
  const efeitos = estadoEfeitos(plano, t, cena.lugar);
  // fogo já é a parte mais clara do quadro: flash por cima estoura (q912 do Backfire)
  const flash = efeitos.chamas.length ? Math.min(flashEm(plano, t), FLASH_COM_FOGO) : flashEm(plano, t);
  return {
    t, quadro, cena, lugar: cena.lugar, luz: luzEm(plano, t), camera, personagens, objetos,
    efeitos,
    flash, tremida: tremidaEm(plano, t), dissolve, legenda: comAltura(legendaEm(plano, t), plano, cena),
  };
}

/** giro do objeto + balanço amortecido (sino): cada badalada soma um impulso */
function quatObjeto(o: Plano['objetosCena'][number], t: number): [number, number, number, number] {
  const sy = Math.sin(o.giro * deg / 2), cy = Math.cos(o.giro * deg / 2);
  const a = anguloBalanco(o, t); const sz = Math.sin(a / 2), cz = Math.cos(a / 2);
  return [sy * sz, sy * cz, cy * sz, cy * cz];
}

/** posição do objeto de cena no tempo t: parado em pos ou em voo/carregado entre marcas (com arco) */
export function posObjeto(o: Plano['objetosCena'][number], t: number): Vec3 {
  let p = o.pos;
  for (const m of o.mov ?? []) {
    if (t >= m.t1) { p = m.para; continue; }
    if (t >= m.t0) {
      const u = (t - m.t0) / (m.t1 - m.t0);
      return [m.de[0] + (m.para[0] - m.de[0]) * u, m.de[1] + (m.para[1] - m.de[1]) * u + 4 * m.arco * u * (1 - u), m.de[2] + (m.para[2] - m.de[2]) * u];
    }
    break;
  }
  return p;
}
