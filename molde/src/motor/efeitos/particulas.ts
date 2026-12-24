// PARTÍCULAS ANALÍTICAS (puro, roda no Node): cada cartão 2D de efeito é função de (plano, estado, índice, semente).
// Nascimento, posição, tamanho e cor saem de fórmulas fechadas em t — nada é simulado passo a passo, então o
// Remotion pode desenhar qualquer quadro em qualquer ordem e o resultado é sempre o mesmo.
// Os cartões são desenhados pelo render.ts na CAMADA_SEM_TINTA (o ink do mundo não os contorna).
import type { Estado, FogoPlano, Lugar, Plano, Vec3 } from '../nucleo/tipos';
import { clamp, easeBack, easeOut, hashStr, hex, rnd, ss, v3 } from '../nucleo/util';
import { celulasAcesas, crescimento, NUNCA, posCelula, topoCelula } from './fogo';
import { lugarDoFogo } from './estado';

/** formas desenhadas pelo shader de cartões (render.ts) */
export const FORMA = { bolha: 0, estrela: 1, risco: 2, gota: 3, brilho: 4, anel: 5, ponto: 6, explosao: 7 } as const;

export interface Cartao {
  pos: Vec3;
  /** direção no mundo que o eixo comprido do cartão segue (riscos, gotas); [0,0,0] = usa `giro` */
  dir: Vec3;
  /** cor sRGB 0..1 */
  cor: Vec3;
  /** meio-tamanho (m) */
  tam: number;
  /** alongamento no eixo comprido (1 = redondo) */
  estica: number;
  giro: number;
  alfa: number;
  forma: number;
  /** multiplicador de brilho (>1 vira HDR e acende o bloom) */
  emissao: number;
  /** 0..1 força do contorno escuro */
  contorno: number;
  fase: number;
}

export const MAX_CARTOES = 2400;

const C = {
  fumacaEscura: hex('#4b4249'), fumacaClara: hex('#9a949c'),
  brasa: hex('#ff9a3c'), faisca: hex('#ffd56b'), branco: hex('#fffaf0'),
  chuva: hex('#d6e4ff'), neve: hex('#ffffff'), vagalume: hex('#e4ff7a'),
  poeira: hex('#d9c19a'), puff: hex('#ece8ee'), agua: hex('#7cc6ff'), estrela: hex('#ffe066'),
  expAmarelo: hex('#ffd84a'), expLaranja: hex('#ff8a22'), cinza: hex('#8d8890'),
};
const mixc = (a: Vec3, b: Vec3, t: number): Vec3 => v3.lerp(a, b, clamp(t));
const NADA: Vec3 = [0, 0, 0];

function novo(p: Partial<Cartao> & { pos: Vec3 }): Cartao {
  return { dir: NADA, cor: C.branco, tam: 0.1, estica: 1, giro: 0, alfa: 1, forma: FORMA.bolha, emissao: 1, contorno: 0, fase: 0, ...p };
}

// ───────────────────────── fogo: fumaça, brasas, faíscas ─────────────────────────
const FUMACA_VIDA = 4.2, FUMACA_INTERVALO = 0.75;
const cacheFogo = new WeakMap<FogoPlano, number[]>();
/** quantas células estão acesas em cada janela de 0,25 s (histograma fixo por plano) */
function histograma(f: FogoPlano) {
  let h = cacheFogo.get(f); if (h) return h;
  h = [];
  for (const x of f.chegada) if (x < NUNCA) {
    const a = Math.max(0, Math.floor(x / 0.25)), b = Math.floor((x + f.queima) / 0.25);
    for (let k = a; k <= b; k++) h[k] = (h[k] ?? 0) + 1;
  }
  cacheFogo.set(f, h);
  return h;
}
/** chance FIXA de uma célula soltar fumaça/brasas: depende só da hora de chegada dela (nada pisca entre quadros) e do
 *  tamanho do fogo naquela hora — fogo pequeno solta de toda célula, incêndio grande só de algumas (orçamento fixo) */
function chance(f: FogoPlano, i: number, orcamento: number) {
  const h = histograma(f); const k = Math.max(0, Math.floor(f.chegada[i] / 0.25));
  let n = 1; for (let j = k; j <= k + Math.ceil(f.queima / 0.25); j++) n = Math.max(n, h[j] ?? 0);
  return Math.min(1, orcamento / n);
}
const VIVOS_POR_CELULA = FUMACA_VIDA / FUMACA_INTERVALO;

function fogo(plano: Plano, L: Lugar, t: number, out: Cartao[]) {
  const f = plano.fogo; if (!f || lugarDoFogo(plano) !== L.nome) return;
  const celulas = celulasAcesas(f, t - f.queima - FUMACA_VIDA, t);
  for (const i of celulas) {
    const c = f.chegada[i]; const d = f.defs[f.fonte[i]]; const esc = d.escala, re = Math.sqrt(esc);
    const [x, z] = posCelula(f, i); const y0 = topoCelula(f, L, i, x, z);
    const vento: Vec3 = [d.vento[0], 0, d.vento[1]];
    // fumaça: puffs nascem enquanto a célula queima e sobem levados pelo vento
    if (rnd(i * 1.91) < chance(f, i, 320 / VIVOS_POR_CELULA)) {
      for (let j = 0; j * FUMACA_INTERVALO < f.queima * 0.85; j++) {
        const tb = c + 0.25 + j * FUMACA_INTERVALO + rnd(i + j * 3.7) * 0.3; const a = t - tb;
        if (a < 0 || a > FUMACA_VIDA) continue;
        // fogo recém-aceso quase não solta fumaça (não cobre o rosto de quem acendeu); depois de `apaga` não nasce mais
        const u = a / FUMACA_VIDA, s = i * 7 + j;
        const cresce = crescimento(d, tb); if (tb - d.t0 < 2 || (d.apaga != null && tb > d.apaga)) continue;
        const sobe = (1.1 + 0.6 * rnd(s)) * re * a * (1 - 0.25 * u);
        const deriva = v3.add(v3.mul(vento, 1.8 * a * re), [0.25 * a, 0, 0.1 * a]);
        const ondula = 0.25 * Math.sin(a * 1.7 + rnd(s + 1) * 6.28) * u;
        out.push(novo({
          pos: [x + deriva[0] + ondula, y0 + 0.6 * esc * cresce + sobe, z + deriva[2]],
          tam: (0.28 + 0.95 * u ** 0.7) * re * (0.8 + 0.4 * rnd(s + 2)) * (0.5 + 0.5 * cresce),
          cor: mixc(C.fumacaEscura, C.fumacaClara, u * 1.3), alfa: 0.9 * ss(0, 0.3, a) * (1 - ss(0.55, 1, u)),
          forma: FORMA.bolha, contorno: 0.45, giro: rnd(s + 3) * 6.28, fase: rnd(s + 4),
        }));
      }
    }
    // brasas: pontinhos laranja subindo, balançando, até apagar
    if (rnd(i * 2.71) < chance(f, i, 160)) {
      for (let j = 0; j < 2; j++) {
        const s = i * 13 + j; const tb = c + rnd(s) * f.queima * 0.8; const vida = 1.6 + rnd(s + 1); const a = t - tb;
        if (a < 0 || a > vida) continue;
        const u = a / vida;
        out.push(novo({
          pos: [x + vento[0] * a * 1.5 + 0.35 * Math.sin(a * 3 + s), y0 + 0.4 * esc + (1.3 + rnd(s + 2)) * re * a, z + vento[2] * a * 1.5 + 0.35 * Math.cos(a * 2.3 + s)],
          tam: 0.045 * (0.7 + 0.6 * rnd(s + 3)) * (1 - 0.5 * u), cor: C.brasa, emissao: 2.2 * (0.6 + 0.4 * Math.abs(Math.sin(a * 9 + s))),
          alfa: 1 - ss(0.6, 1, u), forma: FORMA.ponto, fase: rnd(s + 4),
        }));
      }
    }
    // faíscas: riscos rápidos para cima quando a frente chega
    if (rnd(i * 3.33) < chance(f, i, 50)) {
      const s = i * 17; const tb = c + 0.1 + rnd(s) * 0.8; const vida = 0.45 + 0.2 * rnd(s + 1); const a = t - tb;
      if (a >= 0 && a <= vida) {
        const ang = rnd(s + 2) * 6.28; const vh = 1.2 * rnd(s + 3);
        const vel: Vec3 = [Math.cos(ang) * vh, (3.2 + 1.5 * rnd(s + 4)) * re, Math.sin(ang) * vh];
        out.push(novo({
          pos: [x + vel[0] * a, y0 + 0.3 * esc + vel[1] * a - 4.9 * a * a, z + vel[2] * a],
          dir: [vel[0], vel[1] - 9.8 * a, vel[2]], tam: 0.02, estica: 6, cor: C.faisca, emissao: 2.0, alfa: 1 - ss(0.5, 1, a / vida), forma: FORMA.risco,
        }));
      }
    }
  }
  // ignição: um punhado de faíscas e um fiapo de fumaça exatamente na ponta (a tocha encosta)
  f.defs.forEach((d, k) => {
    const o = d.origem.pos; if (!o) return; const a = t - d.t0; if (a < 0 || a > 1.2) return;
    for (let j = 0; j < 9; j++) {
      const s = k * 31 + j; const vida = 0.35 + 0.3 * rnd(s); if (a > vida) continue;
      const ang = rnd(s + 1) * 6.28; const vh = 1.6 + rnd(s + 2);
      const vel: Vec3 = [Math.cos(ang) * vh, 1.5 + 2 * rnd(s + 3), Math.sin(ang) * vh];
      out.push(novo({ pos: [o[0] + vel[0] * a, o[1] + vel[1] * a - 4.9 * a * a, o[2] + vel[2] * a], dir: [vel[0], vel[1] - 9.8 * a, vel[2]], tam: 0.018, estica: 5, cor: C.faisca, emissao: 2.2, alfa: 1 - ss(0.5, 1, a / vida), forma: FORMA.risco }));
    }
    const u = a / 1.2;
    out.push(novo({ pos: [o[0] + 0.2 * a, o[1] + 0.25 + 0.9 * a, o[2]], tam: 0.12 + 0.3 * u, cor: mixc(C.fumacaEscura, C.fumacaClara, u), alfa: 0.8 * ss(0, 0.15, a) * (1 - ss(0.5, 1, u)), contorno: 0.45, fase: k * 0.3 }));
  });
}

// ───────────────────────── efeitos de cena (FX) ─────────────────────────
/** ponto de referência para volumes que acompanham a câmera (chuva, neve...) */
function frenteDaCamera(e: Estado, dist: number): Vec3 {
  const fwd = v3.norm(v3.sub(e.camera.alvo, e.camera.pos));
  return v3.add(e.camera.pos, v3.mul(fwd, dist));
}
/** posição presa ao MUNDO dentro de uma caixa que segue a câmera (a partícula não anda junto com a câmera) */
const envolve = (v: number, centro: number, tam: number) => centro + ((((v - centro) % tam) + tam * 1.5) % tam) - tam / 2;

function chuva(e: Estado, L: Lugar, forca: number, out: Cartao[]) {
  const c = frenteDaCamera(e, 7); const B = 22, H = 14, N = Math.round(900 * forca);
  for (let i = 0; i < N; i++) {
    const v = 10 + 2 * rnd(i * 1.3); const bx = rnd(i * 2.1) * 400, bz = rnd(i * 3.7) * 400, by = rnd(i * 5.3) * 400;
    const x = envolve(bx + 0.8 * e.t, c[0], B), z = envolve(bz, c[2], B), y = envolve(by - v * e.t, c[1], H);
    out.push(novo({ pos: [x, y, z], dir: [0.08, -1, 0], tam: 0.011, estica: 30, cor: C.chuva, alfa: 0.55, forma: FORMA.risco, emissao: 1.05 }));
  }
  // respingos: anéis no chão, cada um nasce num "slot" de tempo e cresce 0,3 s
  for (let i = 0; i < Math.round(70 * forca); i++) {
    const per = 0.5 + 0.3 * rnd(i), off = rnd(i + 0.5) * per; const slot = Math.floor((e.t + off) / per); const a = (e.t + off) / per - slot;
    const s = i * 1000 + slot; const x = c[0] + (rnd(s) - 0.5) * 16, z = c[2] + (rnd(s + 1) - 0.5) * 16;
    out.push(novo({ pos: [x, L.altura(x, z) + 0.03, z], tam: 0.05 + 0.16 * a, estica: 0.35, cor: C.chuva, alfa: 0.6 * (1 - a), forma: FORMA.anel }));
  }
}

function neve(e: Estado, L: Lugar, forca: number, out: Cartao[]) {
  const c = frenteDaCamera(e, 7); const B = 20, H = 12, N = Math.round(650 * forca);
  for (let i = 0; i < N; i++) {
    const v = 0.8 + 0.5 * rnd(i * 1.7); const bx = rnd(i * 2.3) * 300, bz = rnd(i * 3.1) * 300, by = rnd(i * 4.9) * 300;
    const bal = 0.35 * Math.sin(e.t * (0.8 + rnd(i)) + i);
    const x = envolve(bx + bal + 0.3 * e.t, c[0], B), z = envolve(bz + 0.6 * Math.cos(e.t * 0.7 + i), c[2], B);
    if (L.interior && x > L.limites[0] - 0.5 && z > L.limites[1] - 0.5 && x < L.limites[2] + 0.5 && z < L.limites[3] + 0.5) continue;   // dentro de casa não neva
    out.push(novo({ pos: [x, envolve(by - v * e.t, c[1], H), z], tam: 0.035 + 0.03 * rnd(i * 9.1), cor: C.neve, alfa: 0.95, forma: FORMA.bolha, contorno: 0 }));
  }
}

function brasasNoAr(e: Estado, out: Cartao[]) {
  const c = frenteDaCamera(e, 6); const B = 16, H = 9;
  for (let i = 0; i < 140; i++) {
    const v = 0.6 + 0.8 * rnd(i * 1.1); const bx = rnd(i * 2.9) * 300, bz = rnd(i * 4.1) * 300, by = rnd(i * 6.7) * 300;
    const x = envolve(bx + 0.5 * e.t + 0.4 * Math.sin(e.t * 1.3 + i), c[0], B), y = envolve(by + v * e.t, c[1], H), z = envolve(bz + 0.4 * Math.cos(e.t + i), c[2], B);
    const pisca = 0.55 + 0.45 * Math.sin(e.t * (4 + 3 * rnd(i)) + i);
    out.push(novo({ pos: [x, y, z], tam: 0.04, cor: C.brasa, emissao: 2.4 * pisca, alfa: 0.9, forma: FORMA.ponto }));
  }
}

function cinzas(e: Estado, out: Cartao[]) {
  const c = frenteDaCamera(e, 6); const B = 16, H = 10;
  for (let i = 0; i < 160; i++) {
    const bx = rnd(i * 2.2) * 300, bz = rnd(i * 4.4) * 300, by = rnd(i * 6.6) * 300;
    out.push(novo({ pos: [envolve(bx + 0.4 * Math.sin(e.t + i), c[0], B), envolve(by - 0.5 * e.t, c[1], H), envolve(bz + 0.3 * e.t, c[2], B)], tam: 0.035, estica: 0.5, giro: e.t * (1 + rnd(i)) + i, cor: C.cinza, alfa: 0.85, forma: FORMA.bolha }));
  }
}

function vagaLumes(e: Estado, out: Cartao[]) {
  const c = e.camera.alvo; const B = 14;
  for (let i = 0; i < 60; i++) {
    const bx = rnd(i * 2.5) * 200, bz = rnd(i * 3.5) * 200;
    const x = envolve(bx + 0.8 * Math.sin(e.t * 0.45 + i * 1.3), c[0], B), z = envolve(bz + 0.8 * Math.cos(e.t * 0.37 + i * 2.1), c[2], B);
    const y = 0.4 + 1.8 * rnd(i * 7.7) + 0.35 * Math.sin(e.t * 0.9 + i);
    const pisca = Math.max(0, Math.sin(e.t * (1.4 + rnd(i)) + i * 2.3)) ** 2;
    if (pisca < 0.02) continue;
    out.push(novo({ pos: [x, y, z], tam: 0.06, cor: C.vagalume, emissao: 2.6 * pisca, alfa: pisca, forma: FORMA.ponto }));
  }
}

function colunaFumaca(e: Estado, L: Lugar, marca: string, out: Cartao[]) {
  const m = L.marcas[marca]; if (!m) return;
  const base: Vec3 = [m[0], L.altura(m[0], m[1]) + 0.3, m[1]]; const VIDA = 6, INT = 0.32; const sem = hashStr(marca) % 997;
  const k1 = Math.floor(e.t / INT);
  for (let k = k1 - Math.ceil(VIDA / INT); k <= k1; k++) {
    const tb = k * INT + rnd(k + sem) * 0.2; const a = e.t - tb; if (a < 0 || a > VIDA) continue;
    const u = a / VIDA, s = k + sem * 3;
    out.push(novo({
      pos: [base[0] + 0.5 * a + 0.3 * Math.sin(a + s), base[1] + 1.1 * a, base[2] + 0.15 * a + 0.3 * Math.cos(a * 0.8 + s)],
      tam: (0.4 + 1.6 * u ** 0.7) * (0.85 + 0.3 * rnd(s + 1)), cor: mixc(C.fumacaEscura, C.fumacaClara, u * 1.2),
      alfa: 0.9 * ss(0, 0.3, a) * (1 - ss(0.6, 1, u)), forma: FORMA.bolha, contorno: 0.45, giro: rnd(s + 2) * 6.28, fase: rnd(s + 3),
    }));
  }
}

// ───────────────────────── pontuais ─────────────────────────
function pontual(p: Estado['efeitos']['pontuais'][number], e: Estado, L: Lugar, out: Cartao[]) {
  const sem = hashStr(p.tipo + Math.round(p.t0 * 1000)) % 10007; const u = clamp(p.idade); const k = p.escala;
  const [px, py, pz] = p.pos; const agua = (L as { agua?: { nivel: number } }).agua, chao = p.tipo === 'respingo' && agua ? Math.max(L.altura(px, pz), agua.nivel) : L.altura(px, pz);
  const fwd = v3.norm(v3.sub(e.camera.alvo, e.camera.pos)); const dir = v3.norm(v3.cross(fwd, [0, 1, 0]));
  const radial = (n: number, j: number) => { const a = (j / n) * 6.283 + rnd(sem + j) * 0.6; return [Math.cos(a), Math.sin(a)] as const; };
  switch (p.tipo) {
    case 'explosao': {
      const pop = easeBack(clamp(u / 0.22)) * (1 - ss(0.45, 0.85, u));
      out.push(novo({ pos: [px, py, pz], tam: 1.3 * k * pop, cor: C.expAmarelo, emissao: 1.12, forma: FORMA.explosao, contorno: 1, giro: rnd(sem) * 6.28, alfa: 1 }));
      for (let j = 0; j < 9; j++) {
        const [cx, cz] = radial(9, j); const r = easeOut(u) * 1.6 * k;
        out.push(novo({ pos: [px + cx * r, py + 0.4 * u + 0.25 * Math.sin(j), pz + cz * r], tam: (0.35 + 0.5 * u) * k, cor: mixc(C.fumacaClara, C.puff, 0.4), alfa: ss(0.1, 0.25, u) * (1 - ss(0.6, 1, u)), forma: FORMA.bolha, contorno: 0.8, giro: j, fase: rnd(sem + j) }));
      }
      for (let j = 0; j < 12; j++) {
        const [cx, cz] = radial(12, j + 20); const vel: Vec3 = [cx * 5 * k, (2 + 3 * rnd(sem + j)) * k, cz * 5 * k]; const a = u * 0.9;
        out.push(novo({ pos: [px + vel[0] * a, py + vel[1] * a - 4.9 * a * a, pz + vel[2] * a], dir: [vel[0], vel[1] - 9.8 * a, vel[2]], tam: 0.03 * k, estica: 6, cor: C.faisca, emissao: 2, alfa: 1 - ss(0.4, 0.8, u), forma: FORMA.risco }));
      }
      break;
    }
    case 'estrelas': {
      for (let j = 0; j < 5; j++) {
        const a = (j / 5) * 6.283 + u * 7; const r = 0.38 * k;
        out.push(novo({ pos: [px + Math.cos(a) * r, py + 0.95 + 0.06 * Math.sin(a * 2), pz + Math.sin(a) * r], tam: 0.09 * k * easeBack(clamp(u / 0.2)), cor: C.estrela, emissao: 1.05, forma: FORMA.estrela, contorno: 1, giro: u * 9 + j, alfa: 1 - ss(0.8, 1, u) }));
      }
      break;
    }
    case 'poeira': {
      for (let j = 0; j < 8; j++) {
        const [cx, cz] = radial(8, j); const r = easeOut(u) * 1.2 * k;
        out.push(novo({ pos: [px + cx * r, chao + 0.15 + 0.3 * u * k, pz + cz * r], tam: (0.18 + 0.4 * easeOut(u)) * k, cor: C.poeira, alfa: 0.9 * (1 - ss(0.5, 1, u)), forma: FORMA.bolha, contorno: 0.5, giro: j * 1.7, fase: rnd(sem + j) }));
      }
      break;
    }
    case 'brilho': {
      for (let j = 0; j < 4; j++) {
        const t0 = j * 0.15; const v = clamp((u - t0) / 0.45); if (v <= 0 || v >= 1) continue;
        const ox = (rnd(sem + j) - 0.5) * 0.9 * k, oy = (rnd(sem + j + 9) - 0.2) * 0.9 * k;
        out.push(novo({ pos: v3.add([px, py, pz], v3.add(v3.mul(dir, ox), [0, oy, 0])), tam: 0.16 * k * Math.sin(v * Math.PI), cor: C.branco, emissao: 1.25, forma: FORMA.brilho, giro: v * 1.5, alfa: 1 }));
      }
      break;
    }
    case 'faiscas': {
      for (let j = 0; j < 16; j++) {
        const [cx, cz] = radial(16, j); const vel: Vec3 = [cx * 2.5 * k, (1.5 + 2.5 * rnd(sem + j)) * k, cz * 2.5 * k]; const a = u * 0.6;
        out.push(novo({ pos: [px + vel[0] * a, py + vel[1] * a - 4.9 * a * a, pz + vel[2] * a], dir: [vel[0], vel[1] - 9.8 * a, vel[2]], tam: 0.022 * k, estica: 6, cor: C.faisca, emissao: 2.1, alfa: 1 - ss(0.5, 1, u), forma: FORMA.risco }));
      }
      break;
    }
    case 'puff': {
      for (let j = 0; j < 7; j++) {
        const [cx, cz] = radial(7, j); const r = easeOut(u) * 0.55 * k;
        out.push(novo({ pos: [px + cx * r, py + 0.2 * u + (j % 2) * 0.2 * k, pz + cz * r], tam: (0.2 + 0.35 * easeOut(u)) * k, cor: C.puff, alfa: 1 - ss(0.55, 1, u), forma: FORMA.bolha, contorno: 0.8, giro: j, fase: rnd(sem + j) }));
      }
      break;
    }
    case 'respingo': {
      for (let j = 0; j < 12; j++) {
        const [cx, cz] = radial(12, j); const vel: Vec3 = [cx * 1.8 * k, (2.5 + 1.5 * rnd(sem + j)) * k, cz * 1.8 * k]; const a = u * 0.7;
        out.push(novo({ pos: [px + vel[0] * a, Math.max(chao, chao + 0.1 + vel[1] * a - 4.9 * a * a), pz + vel[2] * a], dir: [vel[0], vel[1] - 9.8 * a, vel[2]], tam: 0.05 * k, estica: 1.6, cor: C.agua, emissao: 1, alfa: 1 - ss(0.7, 1, u), forma: FORMA.gota, contorno: 1 }));
      }
      out.push(novo({ pos: [px, chao + 0.04, pz], tam: (0.2 + 0.8 * easeOut(u)) * k, estica: 0.35, cor: C.agua, alfa: 1 - u, forma: FORMA.anel }));
      break;
    }
    case 'raio': case 'raio-curto': case 'raio-baixo': {
      // ziguezague de cima até o alvo (topo da cabeça): contorno escuro largo + miolo amarelo; pisca e some
      const viva = u < 0.18 ? 1 : (Math.floor(u * 16) % 3 === 1 ? 0.35 : 1) * (1 - ss(0.75, 1, u));
      const pts: Vec3[] = []; const curto = p.tipo !== 'raio'; const N = curto ? 4 : 7, H = p.tipo === 'raio-baixo' ? 0.95 : curto ? 1.55 : 9; const base: Vec3 = [px, py + 0.62, pz];
      for (let j = 0; j <= N; j++) { const v = j / N; const lado = j === N ? 0 : (j % 2 ? 1 : -1) * (0.35 + 0.35 * rnd(sem + j)) * (curto ? 0.6 : 1) * (0.5 + 0.5 * (1 - v)); pts.push(v3.add(base, v3.add(v3.mul(dir, lado), [0, H * (1 - v), 0]))); }
      const seg = (a: Vec3, b: Vec3, larg: number, cor: Vec3, em: number) => { const d = v3.sub(b, a); const c = Math.hypot(...d); out.push(novo({ pos: v3.mul(v3.add(a, b), 0.5), dir: d, tam: larg, estica: (c * 0.56) / larg, cor, emissao: em, alfa: viva, forma: FORMA.risco })); };
      for (let j = 0; j < N; j++) seg(pts[j], pts[j + 1], 0.24 * k, C.expLaranja, 1.1);
      for (let j = 0; j < N; j++) seg(pts[j], pts[j + 1], 0.17 * k, C.expAmarelo, 1.5);
      for (let j = 0; j < N; j++) seg(pts[j], pts[j + 1], 0.07 * k, C.branco, 1.9);
      if (!curto) for (const j of [2, 4]) { const a = pts[j], b = v3.add(a, v3.add(v3.mul(dir, (j % 4 ? 1 : -1) * 1.1), [0, -1.1, 0])); seg(a, b, 0.1 * k, C.expAmarelo, 1.5); }
      out.push(novo({ pos: v3.add(base, v3.mul(fwd, 0.3)), tam: 0.55 * k * easeBack(clamp(u / 0.15)) * (1 - ss(0.4, 0.8, u)), cor: C.expAmarelo, emissao: 1.2, forma: FORMA.explosao, contorno: 1, giro: rnd(sem) * 6.28, alfa: 1 }));
      break;
    }
    case 'velocidade': {
      for (let j = 0; j < 8; j++) {
        const oy = (j / 7 - 0.5) * 1.4 * k, atraso = rnd(sem + j) * 0.3; const v = clamp((u - atraso) / 0.6); if (v <= 0 || v >= 1) continue;
        const ox = -(0.6 + 1.6 * v) * k;
        out.push(novo({ pos: v3.add([px, py + oy, pz], v3.mul(dir, ox)), dir, tam: 0.018 * k, estica: 22, cor: C.branco, alfa: Math.sin(v * Math.PI) * 0.9, forma: FORMA.risco, emissao: 1 }));
      }
      break;
    }
  }
}

/** recipiente de água virado de boca para baixo (gesto "derrama"): jato até a cabeça, respingo no cabelo e gotas escorrendo */
function aguaNaCabeca(e: Estado, out: Cartao[]) {
  for (const o of e.objetos ?? []) {
    if (!o.preso || o.tipo !== 'galao' || !o.ponta) continue;
    const ep = e.personagens.find(p => p.id === o.preso); if (!ep || ep.gesto !== 'derrama') continue;
    const vazao = ss(0.15, 0.55, (o.pos[1] - o.ponta[1]) / 0.4); if (vazao <= 0) continue;
    const cam = v3.norm(v3.sub(e.camera.pos, ep.cabeca)); const frente = v3.mul(cam, 0.12);
    const topo = v3.add(ep.cabeca, v3.add([0, 0.2, 0], frente)); const boca = v3.add(o.ponta, frente);
    const dir = v3.norm(v3.cross(v3.mul(cam, -1), [0, 1, 0])); const d = v3.sub(topo, boca); const c = Math.hypot(...d);
    for (const [larg, cor] of [[0.15, C.agua], [0.06, C.branco]] as const) out.push(novo({ pos: v3.mul(v3.add(boca, topo), 0.5), dir: d, tam: larg * vazao, estica: (c * 0.6) / (larg * vazao), cor, emissao: 1, alfa: 1, forma: FORMA.risco }));
    for (let j = 0; j < 16; j++) {   // respinga do alto da cabeça e cai pelos lados
      const u = (e.t * 1.7 + rnd(j * 7)) % 1; const lado = j % 2 ? 1 : -1; const v = 0.55 + 0.75 * rnd(j + 3); const a = u * 0.6;
      const pos = v3.add(topo, v3.add(v3.mul(dir, lado * v * a), [0, (1.2 + rnd(j)) * a - 4.9 * a * a, 0]));
      out.push(novo({ pos, dir: v3.add(v3.mul(dir, lado * v), [0, 1.2 + rnd(j) - 9.8 * a, 0]), tam: 0.05 * vazao, estica: 1.5, cor: C.agua, emissao: 1, alfa: 1 - ss(0.75, 1, u), forma: FORMA.gota, contorno: 1 }));
    }
  }
}

/** todos os cartões 2D de efeito do quadro (puro) */
export function cartoesEm(plano: Plano, e: Estado, L: Lugar): Cartao[] {
  const out: Cartao[] = [];
  fogo(plano, L, e.t, out);
  if (e.efeitos.clima.chuva > 0) chuva(e, L, e.efeitos.clima.chuva, out);
  if (e.efeitos.clima.neve > 0) neve(e, L, e.efeitos.clima.neve, out);
  for (const f of e.cena.fx) {
    const [nome, alvo] = f.split(':');
    if (nome === 'brasas') brasasNoAr(e, out);
    else if (nome === 'vaga_lumes') vagaLumes(e, out);
    else if (nome === 'cinzas') cinzas(e, out);
    else if (nome === 'fumaca' && alvo) colunaFumaca(e, L, alvo, out);
  }
  for (const p of e.efeitos.pontuais) pontual(p, e, L, out);
  aguaNaCabeca(e, out);
  if (out.length > MAX_CARTOES) out.length = MAX_CARTOES;
  return out;
}
