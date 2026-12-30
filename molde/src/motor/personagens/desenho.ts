// Desenho Canvas2D do personagem (browser): estilo Ricks — 2D chapado, cabeça branca grande em feijão, olhos de ponto,
// membros finos de tinta, contorno ameixa grosso-fino. Lê só o `Desenho` (dados) e redesenha do zero a cada quadro.
// Números de referência: skills/cartoon-3d-short/references/reports/characters.md (u = 1% da largura da cabeça).
import { CABELOS, CHAPEUS, ROUPAS, type DadosCabelo, type DadosChapeu, type DadosRoupa } from './catalogo';
import type { Desenho, P2 } from './desenho-tipos';

export const INK = '#241726';
const BRANCO = '#ffffff', BOCA = '#5a1e28', LINGUA = '#e86e78', SUOR = '#9fd4ff';
type C2 = CanvasRenderingContext2D;
type V3 = [number, number, number];
const SH_PELE: V3 = [0.96, 0.86, 0.84], SH_BRANCO: V3 = [0.92, 0.9, 0.96], SH_PANO: V3 = [0.66, 0.68, 0.76];

const hx = (c: string) => { const n = parseInt(c.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toH = (r: number[]) => '#' + r.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mul = (c: string, m: V3) => { const a = hx(c); return toH([a[0] * m[0], a[1] * m[1], a[2] * m[2]]); };
export const mix = (a: string, b: string, t: number) => { const A = hx(a), B = hx(b); return toH(A.map((v, i) => v * (1 - t) + B[i] * t)); };
const rnd = (s: number, k: number) => { const x = Math.sin(s * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

/** janela de desenho: metros do cartão → pixels do canvas */
export interface Vista { x0: number; y1: number; ppm: number }
/** luz: ângulo (canvas, y para baixo) de onde vem a luz principal */
export interface OpcoesDesenho { luz: number }

/** largura mínima de traço em px do cartão (abaixo disso a linha vira cobertura parcial) */
const LINHA_MIN = 1.4;
class Pen {
  constructor(public g: C2, public v: Vista) {}
  X(x: number) { return (x - this.v.x0) * this.v.ppm; }
  Y(y: number) { return (this.v.y1 - y) * this.v.ppm; }
  p(q: P2): P2 { return [this.X(q[0]), this.Y(q[1])]; }
  path(pts: P2[], fechar = true) { const g = this.g; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (fechar) g.closePath(); }
  linha(pts: P2[], w: number, cor = INK, cap: CanvasLineCap = 'round') {
    const g = this.g; this.path(pts, false); g.lineCap = cap; g.lineJoin = 'round'; g.strokeStyle = cor; this.traco(w);
  }
  /** traço anti-moiré: abaixo de 1,4 px a linha não engrossa com cor cheia; fica com 1,4 px e opacidade = cobertura real */
  traco(w: number) {
    const g = this.g; if (w >= LINHA_MIN) { g.lineWidth = w; g.stroke(); return; }
    const a = g.globalAlpha; g.globalAlpha = a * Math.max(0.12, w / LINHA_MIN); g.lineWidth = LINHA_MIN; g.stroke(); g.globalAlpha = a;
  }
  /** curva suave por 3 pontos (quadrática pelo meio) */
  curva(a: P2, m: P2, b: P2, w: number, cor = INK) {
    const g = this.g; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2, b[0], b[1]);
    g.lineCap = 'round'; g.strokeStyle = cor; this.traco(w);
  }
  ponto(x: number, y: number, r: number, cor = INK) {
    const g = this.g; g.beginPath(); g.arc(x, y, Math.max(0.7, r), 0, Math.PI * 2); g.fillStyle = cor;
    if (r >= 0.7) { g.fill(); return; }
    const a = g.globalAlpha; g.globalAlpha = a * (r / 0.7) ** 2; g.fill(); g.globalAlpha = a;   // ponto menor que o pixel: cobertura, não ponto cheio
  }
  elipse(x: number, y: number, rx: number, ry: number, fill: string | null, w = 0, rot = 0, a0 = 0, a1 = 360, cor = INK) {
    const g = this.g; g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, a0 * Math.PI / 180, a1 * Math.PI / 180);
    if (fill) { if (a1 - a0 < 360) g.closePath(); g.fillStyle = fill; g.fill(); }
    if (w > 0) { g.strokeStyle = cor; g.lineCap = 'round'; this.traco(w); }
  }
  poli(pts: P2[], fill: string | null, w = 0, cor = INK) {
    const g = this.g; this.path(pts, true); if (fill) { g.fillStyle = fill; g.fill(); }
    if (w > 0) { g.strokeStyle = cor; g.lineJoin = 'round'; this.traco(w); }
  }
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** preenchimento com sombra em crescente suave do lado oposto à luz (gradiente radial, sem blur) */
  sombreado(pts: P2[], base: string, sombra: string, luz: number, R: number, desloc = 0.3) {
    let cx = 0, cy = 0; for (const [x, y] of pts) { cx += x / pts.length; cy += y / pts.length; }
    const gx = cx + Math.cos(luz) * desloc * R, gy = cy + Math.sin(luz) * desloc * R;
    const gr = this.g.createRadialGradient(gx, gy, 0, gx, gy, R * (1 + desloc) * 1.02);
    gr.addColorStop(0, base); gr.addColorStop(0.7, base); gr.addColorStop(0.93, sombra); gr.addColorStop(1, sombra);
    this.path(pts, true); this.g.fillStyle = gr; this.g.fill();
  }
  /** contorno grosso-fino: w(θ) = w0 (1 + k cos(θ − grosso)) */
  tinta(pts: P2[], w0: number, grosso: number, k = 0.45, cor = INK) {
    const n = pts.length; let cx = 0, cy = 0; for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const fora: P2[] = [], dentro: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      if ((q[0] - cx) * nx + (q[1] - cy) * ny < 0) { nx = -nx; ny = -ny; }
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - grosso));
      fora.push([q[0] + nx * h, q[1] + ny * h]); dentro.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g; g.beginPath();
    fora.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
    dentro.reverse().forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
    g.fillStyle = cor; g.fill('evenodd');
  }
  /** traço afinado (sobrancelha, bigode) */
  afinado(a: P2, b: P2, wa: number, wb: number, cor = INK) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    this.poli([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2], [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], cor);
    this.ponto(a[0], a[1], wa / 2, cor); this.ponto(b[0], b[1], wb / 2, cor);
  }
}

interface Blob { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number }
/** superelipse "feijão" em px (canvas, y para baixo) */
function blobPts(cx: number, cy: number, B: Blob, n = 72): P2[] {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map(v => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e; const Yv = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Yv) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Yv * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
}
const grossoDe = (luz: number) => Math.atan2(-Math.sin(luz) + 0.8, -Math.cos(luz));
const roupaDe = (d: Desenho): DadosRoupa => (d.roupa && (ROUPAS as Record<string, DadosRoupa>)[d.roupa]) || { tipo: 'camiseta', cor: '#8a9bb0', calca: '#4a4a52', sapato: '#2b2326', descricao: '' };
const chapeuDe = (d: Desenho): DadosChapeu | null => (d.chapeu && (CHAPEUS as Record<string, DadosChapeu>)[d.chapeu]) || null;
const cabeloDe = (d: Desenho): DadosCabelo | null => (d.cabelo && (CABELOS as Record<string, DadosCabelo>)[d.cabelo]) || null;

/** geometria da cabeça em px (compartilhada por cabeça, chapéu, rosto) */
function geoCabeca(P: Pen, d: Desenho) {
  const [cx, cy] = P.p(d.cabeca.c);
  const a = (d.W / 2) * P.v.ppm; const facing = Math.abs(d.vira) > 0.15 ? Math.sign(d.vira) : 0; const s = d.semente;
  const B: Blob = {
    a, b: a * (0.94 + 0.08 * (rnd(s, 1) - 0.5)), nTop: 1.75 + 0.3 * (rnd(s, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(s, 3) - 0.5),
    egg: -0.12 + 0.06 * (rnd(s, 4) - 0.5), asym: (0.06 + 0.04 * rnd(s, 5)) * (facing || (rnd(s, 6) < 0.5 ? -1 : 1)) * (0.5 + 0.5 * Math.abs(d.vira)),
    rot: -d.cabeca.rot + (8 * (rnd(s, 7) - 0.5)) * Math.PI / 180, noise: 0.008, seed: s,
  };
  return { cx, cy, B, u: (2 * a) / 100, pts: blobPts(cx, cy, B) };
}
const rotPt = (p: P2, a: number, cx: number, cy: number): P2 => [cx + (p[0] - cx) * Math.cos(a) - (p[1] - cy) * Math.sin(a), cy + (p[0] - cx) * Math.sin(a) + (p[1] - cy) * Math.cos(a)];

// ───────────────────────── CORPO (cartão do corpo) ─────────────────────────
export function desenharCorpo(g: C2, d: Desenho, v: Vista, op: OpcoesDesenho) {
  const P = new Pen(g, v); const u = d.W / 100 * v.ppm; const R = roupaDe(d);
  const grosso = grossoDe(op.luz); const w0 = 5 * u;
  const costas = d.frente < -0.35;
  // pernas (a de trás primeiro, mais escura)
  const vestido = R.tipo === 'vestido' || R.tipo === 'batina' || R.tipo === 'jaleco';
  const ordemP = [0, 1].sort((a, b) => d.pernas[a].prof - d.pernas[b].prof);
  ordemP.forEach((k, i) => {
    const pn = d.pernas[k];
    const corP = vestido && R.tipo === 'vestido' ? mix(d.pele, INK, i ? 0.55 : 0.7) : mix(R.calca, INK, i ? 0.5 : 0.68);
    const q = P.p(pn.quadril), j = P.p(pn.joelho), pe = P.p(pn.pe), pt = P.p(pn.ponta);
    // joelho: curva suave quando quase reta, quebra visível quando dobra muito (agachar)
    const reta = Math.hypot(pe[0] - q[0], pe[1] - q[1]) > 0.9 * (Math.hypot(j[0] - q[0], j[1] - q[1]) + Math.hypot(pe[0] - j[0], pe[1] - j[1]));
    if (reta) P.curva(q, j, pe, 5.8 * u, corP); else P.linha([q, j, pe], 5.8 * u, corP);
    const cs = R.sapato.toLowerCase() === '#f4f1ea' ? R.sapato : mix(R.sapato, INK, 0.3);
    if (cs === R.sapato) P.linha([pe, pt], 7.5 * u + 3 * u, INK);
    P.linha([pe, pt], 7.5 * u, cs);
  });
  // braços de trás
  const corBraco = mix(R.tipo === 'macacao' && R.segunda ? R.segunda : R.cor, INK, 0.45);
  const braco = (k: number) => {
    const b = d.bracos[k]; const o = P.p(b.ombro), c = P.p(b.cotovelo), m = P.p(b.mao);
    P.linha([o, c, m], 5.2 * u, corBraco);
    P.ponto(m[0], m[1], (b.fechada > 0.5 ? 6.2 : 5.5) * u, INK);
  };
  const tras = [0, 1].filter(k => !d.bracos[k].frente).sort((a, b) => d.bracos[a].prof - d.bracos[b].prof);
  const frente = [0, 1].filter(k => d.bracos[k].frente);
  for (const k of tras) braco(k);

  // tronco: feijão do quadril até acima do queixo (escondido sob a cabeça)
  const [bx, by] = P.p(d.tronco.base), [tx, ty] = P.p(d.tronco.topo);
  const len = Math.hypot(tx - bx, ty - by); const ang = Math.atan2(tx - bx, -(ty - by));
  const Ta = d.tronco.a * v.ppm / 1.06 * (1 + 0.1 * d.tronco.barriga);
  const T: Blob = { a: Ta, b: len / 2, nTop: 2.2, nBot: 2.6 + 0.4 * d.tronco.barriga, egg: 0.12 + 0.12 * d.tronco.barriga, asym: 0.04 * d.vira, rot: ang, noise: 0.006, seed: d.semente + 7 };
  const tcx = (bx + tx) / 2 + 3 * u * d.vira, tcy = (by + ty) / 2;
  const tp = blobPts(tcx, tcy, T);
  // saia (vestido/batina/jaleco): sino do peito até a canela
  if (vestido) {
    const ch = len * (R.tipo === 'vestido' ? 0.5 : R.tipo === 'jaleco' ? 0.6 : 0.85);
    const sk: Blob = { a: Ta * 1.12, b: (len * 0.5 + ch) / 2, nTop: 2.4, nBot: 3, egg: 0.35, asym: 0.03 * d.vira, rot: ang, noise: 0.005, seed: d.semente + 9 };
    const sx = bx + Math.sin(ang) * (len * 0.25 - (len * 0.5 + ch) / 2 + len * 0.25), sy = by - Math.cos(ang) * (len * 0.25 - (len * 0.5 + ch) / 2 + len * 0.25);
    const sp = blobPts(sx + d.balanco * 2 * u, sy, sk);
    P.sombreado(sp, R.cor, mul(R.cor, SH_PANO), op.luz, Ta * 1.3, 0.5);
    if (R.listras && !costas) P.clip(sp, () => { for (let i = 0; i < 18; i++) for (let j = 0; j < 8; j++) P.ponto(sx - Ta * 1.3 + i * Ta * 0.16 + (j % 2) * Ta * 0.08, sy - len + j * len * 0.3, 2.4 * u, R.listras!); });
    P.tinta(sp, w0 * 0.9, grosso);
  }
  P.sombreado(tp, R.cor, mul(R.cor, SH_PANO), op.luz, Math.max(Ta, len / 2), 0.55);
  if (!costas) P.clip(tp, () => roupa(P, R, d, tcx, tcy, Ta, len, ang, u));
  else if (R.tipo === 'macacao') P.clip(tp, () => { const c = R.cor; P.linha([[tcx - Ta * 0.6, tcy - len * 0.5], [tcx + Ta * 0.3, tcy + len * 0.1]], 5 * u, c); P.linha([[tcx + Ta * 0.6, tcy - len * 0.5], [tcx - Ta * 0.3, tcy + len * 0.1]], 5 * u, c); });
  // luz de borda do lado da sombra
  P.tinta(tp, w0, grosso);
  for (const k of frente) braco(k);
}

function roupa(P: Pen, R: DadosRoupa, d: Desenho, cx: number, cy: number, a: number, len: number, ang: number, u: number) {
  const g = P.g; g.save(); g.translate(cx, cy); g.rotate(ang); g.translate(-cx, -cy);
  const top = cy - len / 2, bot = cy + len / 2, sx = 3 * u * d.vira; const fino = 1.6 * u;
  // xadrez anti-moiré: período 12u px. Abaixo de ~10 px na tela as linhas somem aos poucos e viram a cor média do tecido
  const xadrez = (cor: string, linhas: string) => {
    const k = Math.min(1, Math.max(0, (12 * u - 5) / 5));
    if (k < 1) { P.g.globalAlpha = 0.75 * 0.47 * (1 - k); P.g.fillStyle = linhas; P.g.fillRect(cx - a * 2, top - 20 * u, a * 4, len + 40 * u); }
    if (k > 0) { P.g.globalAlpha = 0.75 * k; for (let i = -5; i <= 5; i++) { P.linha([[cx + i * 12 * u, top - 20 * u], [cx + i * 12 * u, bot + 20 * u]], 3.4 * u, linhas, 'butt'); P.linha([[cx - a * 2, top + i * 12 * u + len / 2], [cx + a * 2, top + i * 12 * u + len / 2]], 3.4 * u, linhas, 'butt'); } }
    P.g.globalAlpha = 1;
  };
  const botoes = (cor: string, n = 4, x = cx + sx) => { for (let i = 0; i < n; i++) P.ponto(x, top + len * 0.36 + i * len * 0.15, 2.3 * u, cor); };
  const gola = (cor: string) => { for (const k of [-1, 1]) P.poli([[cx + sx + k * 0.5 * u, top + len * 0.22], [cx + sx + k * 12 * u, top + len * 0.2], [cx + sx + k * 2 * u, top + len * 0.36]], cor, fino); };
  switch (R.tipo) {
    case 'camisa':
      if (R.xadrez) xadrez(R.cor, R.xadrez);
      gola(mix(R.cor, BRANCO, 0.25)); botoes(R.botoes ?? mix(R.cor, INK, 0.4)); break;
    case 'camiseta':
      P.elipse(cx + sx, top + len * 0.25, 10 * u, 5 * u, null, fino, 0, 10, 170); break;
    case 'macacao': {
      // camisa por baixo (fundo), peitilho e alças por cima
      P.g.fillStyle = R.segunda ?? '#e9e2cf'; P.g.fillRect(cx - a * 2, top - 20 * u, a * 4, len + 40 * u);
      if (R.xadrez) xadrez(R.segunda!, R.xadrez);
      const yb = top + len * 0.5;
      P.poli([[cx + sx - a * 0.55, yb], [cx + sx + a * 0.55, yb], [cx + sx + a * 2, bot + 20 * u], [cx + sx - a * 2, bot + 20 * u]], R.cor, fino);
      P.poli([[cx + sx - a * 2, top + len * 0.78], [cx + sx + a * 2, top + len * 0.78], [cx + sx + a * 2, bot + 20 * u], [cx + sx - a * 2, bot + 20 * u]], R.cor);
      P.linha([[cx + sx - a * 0.45, yb], [cx + sx - a * 0.75, top]], 5 * u, R.cor); P.linha([[cx + sx + a * 0.45, yb], [cx + sx + a * 0.75, top]], 5 * u, R.cor);
      if (R.listras) P.linha([[cx - a * 2, top + len * 0.86], [cx + a * 2, top + len * 0.86]], 4 * u, R.listras);
      for (const s of [-1, 1]) P.ponto(cx + sx + s * a * 0.42, yb + 3 * u, 2.6 * u, R.botoes ?? '#e8c45a');
      P.elipse(cx + sx, yb + len * 0.16, a * 0.22, len * 0.06, null, fino * 0.8, 0, 0, 180);
      break;
    }
    case 'terno': {
      const vY = top + len * 0.62;
      P.poli([[cx + sx - a * 0.42, top], [cx + sx + a * 0.42, top], [cx + sx, vY]], R.segunda ?? BRANCO);
      if (R.gravata) P.poli([[cx + sx - 3 * u, top + len * 0.27], [cx + sx + 3 * u, top + len * 0.27], [cx + sx + 4 * u, vY - 6 * u], [cx + sx, vY], [cx + sx - 4 * u, vY - 6 * u]], R.gravata, fino * 0.7);
      P.linha([[cx + sx - a * 0.42, top + len * 0.2], [cx + sx, vY]], fino); P.linha([[cx + sx + a * 0.42, top + len * 0.2], [cx + sx, vY]], fino);
      botoes(mix(R.cor, INK, 0.5), 2, cx + sx + 2 * u);
      if (R.faixa) {
        const fa: P2 = [cx - a * 1.1, top + len * 0.15], fb: P2 = [cx + a * 1.1, top + len * 0.85];
        P.linha([fa, fb], 11 * u, INK); P.linha([fa, fb], 8.5 * u, R.faixa); P.linha([fa, fb], 2.2 * u, '#f2c53d');
      }
      break;
    }
    case 'vestido':
      if (R.listras) for (let i = -5; i <= 5; i++) for (let j = 0; j < 6; j++) P.ponto(cx + i * 8 * u + (j % 2) * 4 * u, top + j * len * 0.2, 2.4 * u, R.listras);
      P.elipse(cx + sx, top + len * 0.24, 10 * u, 5 * u, null, fino, 0, 10, 170);
      if (R.cinto) P.linha([[cx - a * 2, top + len * 0.68], [cx + a * 2, top + len * 0.68]], 4 * u, R.cinto);
      break;
    case 'casaco':
      P.linha([[cx + sx, top + len * 0.25], [cx + sx, bot]], fino, mix(R.cor, INK, 0.5));
      if (R.botoes) botoes(R.botoes);
      else P.poli([[cx + sx - a * 0.5, top + len * 0.62], [cx + sx + a * 0.5, top + len * 0.62], [cx + sx + a * 0.45, top + len * 0.82], [cx + sx - a * 0.45, top + len * 0.82]], R.segunda ?? mix(R.cor, INK, 0.2), fino);
      P.elipse(cx + sx, top + len * 0.24, 11 * u, 6 * u, mix(R.cor, INK, 0.15), fino, 0, 0, 180);
      break;
    case 'uniforme':
      gola(mix(R.cor, INK, 0.2)); botoes(R.botoes ?? '#e8c45a');
      for (const s of [-1, 1]) P.poli([[cx + sx + s * a * 0.25, top + len * 0.36], [cx + sx + s * a * 0.6, top + len * 0.36], [cx + sx + s * a * 0.6, top + len * 0.5], [cx + sx + s * a * 0.25, top + len * 0.5]], mix(R.cor, INK, 0.12), fino * 0.8);
      if (R.cinto) { P.linha([[cx - a * 2, top + len * 0.74], [cx + a * 2, top + len * 0.74]], 6 * u, R.cinto); P.poli([[cx + sx - 3 * u, top + len * 0.74 - 3.5 * u], [cx + sx + 3 * u, top + len * 0.74 - 3.5 * u], [cx + sx + 3 * u, top + len * 0.74 + 3.5 * u], [cx + sx - 3 * u, top + len * 0.74 + 3.5 * u]], '#e8c45a', fino * 0.6); }
      break;
    case 'jaleco':
      P.poli([[cx + sx - a * 0.35, top], [cx + sx + a * 0.35, top], [cx + sx, top + len * 0.5]], R.segunda ?? '#7fc4d8');
      P.linha([[cx + sx, top + len * 0.5], [cx + sx, bot + 20 * u]], fino); botoes(mix(R.cor, INK, 0.3), 3, cx + sx + 3 * u);
      P.poli([[cx + sx - a * 0.75, top + len * 0.4], [cx + sx - a * 0.35, top + len * 0.4], [cx + sx - a * 0.35, top + len * 0.5], [cx + sx - a * 0.75, top + len * 0.5]], null, fino * 0.8);
      break;
    case 'avental':
      P.g.fillStyle = R.segunda ?? R.cor; P.g.fillRect(cx - a * 2, top - 20 * u, a * 4, len + 40 * u);
      P.poli([[cx + sx - a * 0.55, top + len * 0.3], [cx + sx + a * 0.55, top + len * 0.3], [cx + sx + a * 0.9, bot + 20 * u], [cx + sx - a * 0.9, bot + 20 * u]], R.cor, fino);
      P.linha([[cx + sx - a * 0.45, top + len * 0.3], [cx + sx, top]], 2.4 * u, R.cor); P.linha([[cx + sx + a * 0.45, top + len * 0.3], [cx + sx, top]], 2.4 * u, R.cor);
      P.poli([[cx + sx - a * 0.3, top + len * 0.6], [cx + sx + a * 0.3, top + len * 0.6], [cx + sx + a * 0.3, top + len * 0.75], [cx + sx - a * 0.3, top + len * 0.75]], null, fino * 0.8);
      break;
    case 'marinheiro':
      P.poli([[cx + sx - a * 0.95, top + len * 0.15], [cx + sx + a * 0.95, top + len * 0.15], [cx + sx + a * 0.55, top + len * 0.36], [cx + sx, top + len * 0.52], [cx + sx - a * 0.55, top + len * 0.36]], R.segunda ?? '#2c4f9e', fino);
      P.linha([[cx + sx - a * 0.7, top + len * 0.27], [cx + sx, top + len * 0.47], [cx + sx + a * 0.7, top + len * 0.27]], 1.8 * u, BRANCO);
      if (R.gravata) P.poli([[cx + sx, top + len * 0.5], [cx + sx - 5 * u, top + len * 0.62], [cx + sx + 5 * u, top + len * 0.62]], R.gravata, fino * 0.7);
      break;
    case 'bombeiro':
      for (const f of [0.55, 0.8]) { P.linha([[cx - a * 2, top + len * f], [cx + a * 2, top + len * f]], 6 * u, '#d9d9d9'); P.linha([[cx - a * 2, top + len * f], [cx + a * 2, top + len * f]], 3 * u, R.listras ?? '#f2d23d'); }
      P.linha([[cx + sx, top + len * 0.25], [cx + sx, bot]], fino, mix(R.cor, INK, 0.5));
      break;
    case 'listrado':
      for (let i = 0; i < 9; i++) P.linha([[cx - a * 2, top + len * (0.2 + i * 0.1)], [cx + a * 2, top + len * (0.2 + i * 0.1)]], 3.2 * u, R.listras ?? '#c8372f');
      if (R.cinto) P.linha([[cx - a * 2, top + len * 0.78], [cx + a * 2, top + len * 0.7]], 8 * u, R.cinto);
      break;
    case 'batina':
      P.poli([[cx + sx - 3.5 * u, top + len * 0.22], [cx + sx + 3.5 * u, top + len * 0.22], [cx + sx + 3.5 * u, top + len * 0.29], [cx + sx - 3.5 * u, top + len * 0.29]], R.segunda ?? BRANCO);
      botoes(mix(R.cor, BRANCO, 0.25), 6, cx + sx);
      break;
  }
  g.restore();
}

// ───────────────────────── CABEÇA (cartão da cabeça) ─────────────────────────
export function desenharCabeca(g: C2, d: Desenho, v: Vista, op: OpcoesDesenho) {
  const P = new Pen(g, v); const G = geoCabeca(P, d); const { cx, cy, B, u, pts } = G;
  const grosso = grossoDe(op.luz); const w0 = 5 * u;
  const costas = d.frente < -0.35;
  const cab = cabeloDe(d), ch = chapeuDe(d);
  const facing = Math.abs(d.vira) > 0.15 ? Math.sign(d.vira) : 0;
  // cabelo de trás (comprido, rabo, tranças)
  if (cab) cabeloAtras(P, cab, d, G);
  // cabeça
  const pele = d.pele; const branca = hx(pele)[2] > 225;
  P.sombreado(pts, pele, mul(pele, branca ? SH_BRANCO : SH_PELE), op.luz, B.a, 0.3);
  P.tinta(pts, w0, grosso);
  if (cab) cabeloFrente(P, cab, d, G, costas);
  // rosto
  const aba = !!ch && !['touca', 'bandana', 'coroa', 'chef', 'cartola', 'coco'].includes(ch.tipo);
  if (!costas) rosto(P, d, G, aba);
  if (ch) chapeu(P, ch, d, G, op);
  // mãos na frente do rosto (pensativo, coça-cabeça...)
  for (const k of [0, 1]) {
    const b = d.bracos[k]; if (!(b.frente && b.mao[1] > d.cabeca.c[1] - d.HH * 0.75) && !(b.mao[1] > b.ombro[1] + 0.05 * d.HH && b.prof > -0.3 * d.W)) continue;
    const R = roupaDe(d); const corB = mix(R.tipo === 'macacao' && R.segunda ? R.segunda : R.cor, INK, 0.45);
    const o = P.p(b.ombro), c = P.p(b.cotovelo), m = P.p(b.mao);
    P.linha([o, c, m], 5.2 * u, corB); P.ponto(m[0], m[1], (b.fechada > 0.5 ? 6.2 : 5.5) * u);
  }
  if (!costas || d.extras.some(e => ['estrelas', 'interrogacao', 'exclamacao', 'fumaca', 'coracao', 'cabelo-fogo'].includes(e))) extras(P, d, G, facing);
}

type Geo = ReturnType<typeof geoCabeca>;
function domo(G: Geo, corte: number, cresce = 1.03): P2[] {
  // parte do contorno da cabeça acima de `corte` (fração de HH a partir do topo), um pouco maior
  const { cx, cy, B, pts } = G; const lim = cy - B.b + corte * 2 * B.b;
  return pts.filter(([, y]) => y < lim).map(([x, y]) => [cx + (x - cx) * cresce, cy + (y - cy) * cresce] as P2);
}
function cabeloAtras(P: Pen, c: DadosCabelo, d: Desenho, G: Geo) {
  const { cx, cy, B, u } = G; const cor = c.cor; const lado = d.vira;
  if (c.forma === 'comprido') {
    const pts = blobPts(cx - lado * 4 * u, cy + B.b * 0.22, { a: B.a * 1.06, b: B.b * 1.12, nTop: 2, nBot: 3.2, egg: 0.1, asym: 0, rot: B.rot, noise: 0.01, seed: d.semente + 31 });
    P.sombreado(pts, cor, mul(cor, [0.8, 0.8, 0.85]), 0, B.a, 0.3); P.tinta(pts, 4 * u, Math.PI / 3, 0.4);
  } else if (c.forma === 'rabo') {
    const sx = cx - (Math.abs(lado) > 0.2 ? Math.sign(lado) : 1) * B.a * 1.0;
    const pts = blobPts(sx, cy + B.b * 0.35, { a: B.a * 0.3, b: B.b * 0.75, nTop: 2, nBot: 2.4, egg: 0.25, asym: 0, rot: -0.3 * Math.sign(lado || 1) + d.chapeuRot, noise: 0.01, seed: d.semente + 32 });
    P.poli(pts, cor); P.tinta(pts, 3.5 * u, Math.PI / 3);
  } else if (c.forma === 'trancas') {
    for (const s of [-1, 1]) {
      const x = cx + s * B.a * 0.95 - lado * 6 * u; const sw = d.chapeuRot * 30 * u;
      for (let i = 0; i < 4; i++) P.elipse(x + s * 2 * u + sw * i / 4, cy + B.b * (0.15 + i * 0.32), 8 * u, 10 * u, cor, 2.6 * u);
      P.ponto(x + sw, cy + B.b * 1.45, 5 * u, '#d6453b');
    }
  } else if (c.forma === 'coque') {
    const pts = blobPts(cx - lado * 10 * u, cy - B.b * 1.02, { a: B.a * 0.34, b: B.a * 0.3, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: d.semente + 33 });
    P.poli(pts, c.cor); P.tinta(pts, 3.5 * u, Math.PI / 3);
  }
}
function cabeloFrente(P: Pen, c: DadosCabelo, d: Desenho, G: Geo, costas: boolean) {
  const { cx, cy, B, u, pts } = G; const cor = c.cor; const lado = d.vira; const sombra = mul(cor, [0.78, 0.78, 0.84]);
  const tinta = (q: P2[]) => P.poli(q, null, 4 * u);
  if (c.forma === 'careca') return;
  if (c.forma === 'calvo') {
    for (const s of [-1, 1]) { if (s === Math.sign(lado) && Math.abs(lado) > 0.6) continue; const q = blobPts(cx + s * B.a * 0.9, cy - B.b * 0.05, { a: B.a * 0.2, b: B.b * 0.32, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.02, seed: d.semente + s }); P.poli(q, cor); tinta(q); }
    return;
  }
  if (costas) { const q = domo(G, 0.85, 1.02); P.sombreado(q, cor, sombra, -Math.PI / 2, B.a); tinta(q); return; }
  const corte = c.forma === 'franja' ? 0.36 : c.forma === 'comprido' || c.forma === 'trancas' ? 0.3 : 0.25;
  let q = domo(G, corte, c.forma === 'cacheado' ? 1.07 : 1.03);
  if (q.length < 3) return;
  const [x0, y0] = q[q.length - 1], [x1, y1] = q[0];
  if (c.forma === 'curto' || c.forma === 'cacheado' || c.forma === 'trancas' || c.forma === 'comprido' || c.forma === 'rabo' || c.forma === 'coque') {
    // borda de baixo em franjas (3–5 ondas), risca para o lado da cara
    const n = 6; const extra: P2[] = [];
    for (let i = 1; i < n; i++) { const t = i / n; extra.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + (i % 2 ? 5 * u : -1 * u)]); }
    q = [...q, ...extra];
  } else if (c.forma === 'franja') {
    q = [...q, [x0 + (x1 - x0) * 0.1, y0 + 6 * u], [x1 - (x1 - x0) * 0.1, y1 + 6 * u]];
  } else if (c.forma === 'topete') {
    q = [...q.map(([x, y]) => [x, y] as P2)];
    const tp = blobPts(cx + lado * 12 * u + 8 * u, cy - B.b * 1.0, { a: B.a * 0.5, b: B.b * 0.28, nTop: 2, nBot: 2, egg: 0, asym: 0.1, rot: -0.25, noise: 0.01, seed: d.semente + 41 });
    P.poli(tp, cor); tinta(tp);
  } else if (c.forma === 'espetado') {
    const sp: P2[] = []; const k = 7;
    for (let i = 0; i <= k; i++) { const a = Math.PI * (1.08 + 0.84 * i / k); const r = i % 2 ? 1.28 : 1.02; sp.push([cx + Math.cos(a) * B.a * r, cy + Math.sin(a) * B.b * r]); }
    sp.push([cx + B.a * 0.9, cy - B.b * 0.45], [cx - B.a * 0.9, cy - B.b * 0.45]);
    P.poli(sp, cor); tinta(sp); return;
  } else if (c.forma === 'liso-lado') {
    q = [...q, [x0 + (x1 - x0) * 0.65, y0 + 3 * u], [x0 + (x1 - x0) * 0.6, y0 - 4 * u]];
  }
  P.sombreado(q, cor, sombra, -Math.PI * 0.75, B.a, 0.3); tinta(q);
  if (c.forma === 'cacheado') for (let i = 0; i < 6; i++) P.elipse(cx + (rnd(d.semente, 50 + i) - 0.5) * B.a * 1.4, cy - B.b * (0.55 + 0.35 * rnd(d.semente, 60 + i)), 5 * u, 4 * u, null, 1.6 * u, 0, 200, 340);
  else P.linha([[cx + lado * 10 * u - 6 * u, cy - B.b * 0.75], [cx + lado * 10 * u + 4 * u, cy - B.b * 0.55]], 1.4 * u, mix(cor, INK, 0.5));
}

// ───────────────────────── rosto ─────────────────────────
function rosto(P: Pen, d: Desenho, G: Geo, aba: boolean) {
  const { cx, u } = G; const R = d.rosto; const vira = d.vira;
  const cy = G.cy + d.cabeca.dy * 20 * u;
  const lw = 3.8 * u; const fx = cx + 9 * u * vira;
  const perfil = Math.abs(vira) > 0.82; const frenteLado = vira >= 0 ? 1 : -1;
  const g = P.g; g.save(); g.translate(cx, G.cy); g.rotate(G.B.rot * 0.6); g.translate(-cx, -G.cy);
  const olho = R.olhos; const fecha = olho === 'mortos' ? 0 : R.piscada;   // morto não pisca
  const ox = R.olhar[0] * 3 * u, oy = -R.olhar[1] * 2.5 * u;
  const lados = perfil ? [frenteLado] : [-1, 1];
  const sep = (olho === 'arregalados' ? 12 : 13) * u * (1 - 0.35 * Math.abs(vira));
  for (const s of lados) {
    const x = perfil ? cx + frenteLado * 27 * u : fx + s * sep; const y = cy; const lx = x + ox, ly = y + oy;
    const frente = s === frenteLado;
    let k: string = olho;
    if (olho === 'desconfiados') k = frente ? 'palpebra' : 'ponto';
    if (olho === 'piscando') k = frente ? 'fechados-feliz' : 'ponto';
    if (fecha >= 0.95 && k !== 'fechados' && k !== 'felizes' && k !== 'apertados') k = 'fechados';
    const meia = fecha > 0.3 && fecha < 0.95;
    switch (k) {
      case 'normais': case 'ponto': case 'cima': case 'baixo': case 'lado': case 'tristes': case 'bravos': {
        const dx = k === 'lado' ? frenteLado * 3.5 * u : 0, dy = k === 'cima' ? -3 * u : k === 'baixo' ? 3 * u : 0;
        if (meia) { P.elipse(lx + dx, ly + dy + 1.5 * u, 4 * u, 2.4 * u, INK); break; }
        P.elipse(lx + dx, ly + dy, 3.8 * u, 5.5 * u, INK);
        if (k === 'tristes') P.linha([[x - s * 7 * u, y - 7 * u], [x + s * 7 * u, y - 3 * u]], lw * 0.8);
        if (k === 'bravos') P.linha([[x - s * 7 * u, y - 3 * u], [x + s * 7 * u, y - 7 * u]], lw * 0.8);
        break;
      }
      case 'pequenos': P.elipse(lx, ly, 2.6 * u, 3.6 * u, INK); break;
      case 'palpebra': case 'meio-fechados': case 'sono': {
        const h = k === 'sono' ? 4 : k === 'meio-fechados' ? 5 : 6.5;
        if (!meia) P.elipse(lx, y - u, 7 * u, h * u, INK, 0, 0, 0, 180);
        P.linha([[x - 9 * u, y - u], [x + 9 * u, y - u]], lw); break;
      }
      case 'felizes': case 'fechados-feliz': P.elipse(x, y + 3 * u, 8 * u, 6 * u, null, lw, 0, 200, 340); break;
      case 'fechados': P.linha([[x - 8.5 * u, y], [x + 8.5 * u, y]], lw); break;
      case 'apertados': P.linha([[x + 6 * u * s, y - 5 * u], [x - 6 * u * s, y], [x + 6 * u * s, y + 5 * u]], lw); break;
      case 'arregalados': {
        if (meia) { P.linha([[x - 10 * u, y], [x + 10 * u, y]], lw); break; }
        P.elipse(x, y, 11 * u, 11 * u, BRANCO, 2.6 * u); P.ponto(lx - s * 1.5 * u, ly + 1.5 * u, 3 * u); break;
      }
      case 'espiral': { const sp: P2[] = []; for (let t = 1; t < 15; t++) sp.push([x + Math.cos(t * 0.9 + d.t * 6) * t * 0.55 * u, y + Math.sin(t * 0.9 + d.t * 6) * t * 0.55 * u]); P.linha(sp, 2.4 * u); break; }
      case 'mortos': P.linha([[x - 6 * u, y - 6 * u], [x + 6 * u, y + 6 * u]], lw); P.linha([[x - 6 * u, y + 6 * u], [x + 6 * u, y - 6 * u]], lw); break;
    }
    // sobrancelhas [interna, externa] em u (+ = para baixo)
    const SB: Record<string, [number, number]> = { retas: [0, -1], altas: [-3, -3], 'muito-altas': [-7, -6], bravas: [3, -2], 'muito-bravas': [5, -3], preocupadas: [-3, 2], tristes: [-4, 3], relaxadas: [1, 1], franzidas: [4, 0], desconfiada: s === frenteLado ? [-4, -5] : [2, 1] };
    const [dI, dO] = SB[R.sobrancelhas] ?? [0, -1];
    const by = y - (aba ? 17 : 20) * u;
    if (R.sobrancelhas === 'nenhuma') { /* queimadas: sem sobrancelha */ } else if (k === 'arregalados') P.elipse(x, by - 6 * u + dI * 0.3 * u, 9 * u, 3 * u, null, 4 * u, 0, 200, 340);
    else {
      const inn: P2 = perfil ? [x - frenteLado * 8 * u, by + dI * u] : [x - s * 8.5 * u, by + dI * u];
      const out: P2 = perfil ? [x + frenteLado * 8 * u, by + dO * u] : [x + s * 8.5 * u, by + dO * u];
      P.afinado(inn, out, 5 * u, 2.5 * u);
    }
  }
  // nariz de perfil (tique pequeno)
  if (Math.abs(vira) > 0.55) { const nx = cx + frenteLado * 44 * u; P.linha([[nx, cy + 4 * u], [nx + frenteLado * 3 * u, cy + 9 * u], [nx - frenteLado * u, cy + 10 * u]], 3 * u); }
  // óculos
  if (d.oculos) {
    for (const s of lados) { const x = perfil ? cx + frenteLado * 27 * u : fx + s * sep; P.elipse(x, cy, 10 * u, 9 * u, 'rgba(255,255,255,0.25)', 2.4 * u); }
    if (!perfil) P.linha([[fx - sep + 10 * u, cy - u], [fx + sep - 10 * u, cy - u]], 2.2 * u);
  }
  // boca
  const mx = perfil ? cx + frenteLado * 31 * u : cx + 10 * u * vira, my = cy + 20 * u; const mw = 4 * u;
  const dboca = (rx: number, ry: number, y: number, lingua = false) => {
    P.elipse(mx, y, rx, ry, BOCA, 0, 0, 0, 180);
    P.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => P.elipse(mx, y, rx, ry, BRANCO, 0, 0, 0, 180));
    if (lingua) P.elipse(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, LINGUA);
    P.elipse(mx, y, rx, ry, null, 3 * u, 0, 0, 180);
  };
  if (d.barba) {
    const bp = blobPts(cx + vira * 6 * u, cy + 30 * u, { a: 34 * u * (1 - 0.3 * Math.abs(vira)), b: 22 * u, nTop: 3, nBot: 2.2, egg: -0.2, asym: 0.1 * vira, rot: 0, noise: 0.03, seed: d.semente + 70 });
    const cb = cabeloDe(d)?.cor ?? '#5a3b2a'; P.poli(bp, cb === '#000000' ? '#4a3426' : cb, 3 * u);
  }
  const ab = R.abre; const feliz = ['sorriso', 'sorrisao', 'leve', 'gargalhada', 'torta'].includes(R.boca);
  if (ab > 0.08) {
    if (feliz) dboca(12 * u * R.larg + 4 * u * ab, (3 + 10 * ab) * u, my - u, ab > 0.6);
    else { P.elipse(mx, my + 2 * u, (5 + 5 * ab) * u * R.larg, (3 + 10 * ab) * u, BOCA, 3 * u); if (ab > 0.55) P.elipse(mx + u, my + (4 + 6 * ab) * u, 3 * u, 2 * u, LINGUA); }
  } else switch (R.boca) {
    case 'neutra': P.linha([[mx - 5.5 * u, my], [mx + 5.5 * u, my - 0.8 * u]], mw); break;
    case 'reta': P.linha([[mx - 6.5 * u, my], [mx + 6.5 * u, my]], mw); break;
    case 'leve': P.elipse(mx, my - 3 * u, 7 * u, 4 * u, null, mw, 0, 20, 160); break;
    case 'sorriso': P.elipse(mx, my - 4 * u, 11 * u, 6 * u, null, mw, 0, 15, 165); break;
    case 'sorrisao': dboca(12 * u, 8 * u, my - u); break;
    case 'gargalhada': dboca(16 * u, 11 * u, my, true); break;
    case 'aberta': P.elipse(mx, my + 2 * u, 9 * u, 11 * u, BOCA, 3.2 * u); break;
    case 'o': P.elipse(mx + 2 * u, my, 4 * u, 4.5 * u, BOCA, 2.8 * u); break;
    case 'assobio': P.elipse(mx + 4 * u, my, 3 * u, 3.5 * u, BOCA, 2.6 * u); break;
    case 'triste': P.elipse(mx, my + 3 * u, 6.5 * u, 3.5 * u, null, mw, 0, 200, 340); break;
    case 'muito-triste': P.elipse(mx, my + 5 * u, 9 * u, 5.5 * u, null, mw, 0, 195, 345); break;
    case 'torta': P.elipse(mx + 2 * u, my - 3 * u, 7 * u, 4 * u, null, mw, -0.2, 10, 150); break;
    case 'beico': P.elipse(mx, my + 2 * u, 5 * u, 2.5 * u, null, mw, 0, 200, 340); P.linha([[mx - 4 * u, my + 3 * u], [mx + 4 * u, my + 3 * u]], 2.4 * u); break;
    case 'brava': P.elipse(mx, my + 3 * u, 7 * u, 3 * u, null, mw, 0, 200, 340); break;
    case 'dentes': case 'mordida': {
      const w = R.boca === 'mordida' ? 9 : 12;
      P.poli([[mx - w * u, my - 4 * u], [mx + w * u, my - 4 * u], [mx + (w - 1) * u, my + 4 * u], [mx - (w - 1) * u, my + 4 * u]], BRANCO, 3 * u);
      for (const k of [-1, 0, 1]) P.linha([[mx + k * w / 2 * u, my - 4 * u], [mx + k * w / 2 * u, my + 4 * u]], 1.5 * u);
      break;
    }
    case 'onda': { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u + i * 1.5 * u, my + 1.5 * u * Math.sin(i * 1.3)]); P.linha(s, 3 * u); break; }
    case 'lingua': P.elipse(mx, my - 3 * u, 8 * u, 4.5 * u, null, mw, 0, 20, 160); P.elipse(mx + 5 * u, my + 3 * u, 3.6 * u, 4.6 * u, LINGUA, 2.4 * u); break;
    case 'grito': P.poli([[mx - 11 * u, my - 5 * u], [mx + 11 * u, my - 5 * u], [mx + 8 * u, my + 10 * u], [mx - 8 * u, my + 10 * u]], BOCA, 3.2 * u); P.elipse(mx, my + 7 * u, 5 * u, 2.5 * u, LINGUA); break;
    default: P.linha([[mx - 5.5 * u, my], [mx + 5.5 * u, my]], mw);
  }
  if (d.bigode) for (const s of [-1, 1]) P.afinado([mx + s * u, my - 10 * u], [mx + s * 12 * u, my - 7 * u], 5 * u, 1.8 * u, mix(cabeloDe(d)?.cor ?? '#4a3020', INK, 0.25));
  g.restore();
}

// ───────────────────────── chapéus ─────────────────────────
function chapeu(P: Pen, c: DadosChapeu, d: Desenho, G: Geo, op: OpcoesDesenho) {
  const { cx, cy, B, u } = G; const lado = d.vira; const ow = 0.85 * 5 * u;
  const g = P.g; g.save(); g.translate(cx, cy); g.rotate(B.rot + d.chapeuRot); g.translate(-cx, -cy);
  const topo = cy - B.b; const HH = 2 * B.b; const cor = c.cor, sh = mul(cor, [0.78, 0.78, 0.84]);
  const sx = lado * 4 * u;
  const domoC = (corte: number, cresce = 1.04) => {
    const q = domo({ ...G, pts: blobPts(cx, cy, { ...B, rot: 0 }) }, corte, cresce);
    P.sombreado(q, cor, sh, op.luz, B.a, 0.3); P.poli(q, null, ow); return q;
  };
  const aba = (y: number, rx: number, ry: number, fill: string) => { P.elipse(cx + sx, y, rx, ry, fill, ow); };
  switch (c.tipo) {
    case 'palha': {
      aba(topo + 0.3 * HH, 1.55 * B.a, 0.13 * HH, mul(cor, [0.92, 0.9, 0.86]));
      const q: P2[] = []; const w = 0.72 * B.a;
      for (let i = 0; i <= 16; i++) { const a = Math.PI + Math.PI * i / 16; q.push([cx + sx + Math.cos(a) * w, topo + 0.3 * HH + Math.sin(a) * 0.42 * HH]); }
      P.sombreado(q, cor, sh, op.luz, w); P.poli(q, null, ow);
      if (c.segunda) P.linha([[cx + sx - w * 0.98, topo + 0.24 * HH], [cx + sx + w * 0.98, topo + 0.24 * HH]], 5 * u, c.segunda);
      for (let i = -3; i <= 3; i++) P.linha([[cx + sx + i * 8 * u, topo + 0.0 * HH], [cx + sx + i * 9 * u, topo + 0.2 * HH]], 1.2 * u, mix(cor, INK, 0.35));
      break;
    }
    case 'bone': {
      domoC(0.32); P.elipse(cx + sx + lado * 14 * u, topo + 0.32 * HH, 32 * u * (1 - 0.3 * Math.abs(lado)), 0.06 * HH, mul(cor, [0.8, 0.8, 0.8]), ow, 0, 0, 180);
      P.ponto(cx + sx, topo - 0.02 * HH, 3 * u, mul(cor, [0.8, 0.8, 0.8])); break;
    }
    case 'cartola': {
      const yb = topo + 0.22 * HH, h = 0.8 * HH, w = 0.62 * B.a;
      const q: P2[] = [[cx + sx - w, yb], [cx + sx - w * 1.06, yb - h], [cx + sx + w * 1.06, yb - h], [cx + sx + w, yb]];
      P.sombreado(q, cor, sh, op.luz, w); if (c.segunda) P.clip(q, () => P.linha([[cx - 2 * w, yb - 0.14 * HH], [cx + 2 * w, yb - 0.14 * HH]], 0.12 * HH, c.segunda!));
      P.poli(q, null, ow); aba(yb, 0.9 * B.a, 0.05 * HH, cor); break;
    }
    case 'capacete-bombeiro': {
      P.elipse(cx - sx * 2, topo + 0.34 * HH, 1.25 * B.a, 0.12 * HH, mul(cor, [0.85, 0.85, 0.85]), ow);
      domoC(0.36, 1.08); P.linha([[cx + sx, topo - 0.06 * HH], [cx + sx, topo + 0.3 * HH]], 3 * u, mul(cor, [0.8, 0.8, 0.8]));
      P.poli([[cx + sx - 8 * u, topo + 0.1 * HH], [cx + sx + 8 * u, topo + 0.1 * HH], [cx + sx + 6 * u, topo + 0.26 * HH], [cx + sx, topo + 0.3 * HH], [cx + sx - 6 * u, topo + 0.26 * HH]], c.segunda ?? '#f2d23d', 2 * u); break;
    }
    case 'capacete-mineiro': case 'capacete-obra': {
      domoC(0.34, 1.07); aba(topo + 0.34 * HH, 1.12 * B.a, 0.045 * HH, mul(cor, [0.9, 0.9, 0.85]));
      P.linha([[cx + sx, topo - 0.04 * HH], [cx + sx, topo + 0.3 * HH]], 3 * u, mul(cor, [0.85, 0.85, 0.85]));
      if (c.tipo === 'capacete-mineiro') { P.elipse(cx + sx + lado * 6 * u, topo + 0.16 * HH, 9 * u, 8 * u, '#6d6a66', ow); P.elipse(cx + sx + lado * 7 * u, topo + 0.16 * HH, 5.5 * u, 5 * u, c.segunda ?? '#fff6c8'); }
      break;
    }
    case 'marinheiro': {
      const q = domoC(0.3, 1.03); void q;
      P.elipse(cx + sx, topo + 0.24 * HH, 0.95 * B.a, 0.08 * HH, cor, ow);
      if (c.segunda) P.linha([[cx + sx - 0.9 * B.a, topo + 0.24 * HH], [cx + sx + 0.9 * B.a, topo + 0.24 * HH]], 2.5 * u, c.segunda); break;
    }
    case 'touca': {
      const q = domoC(0.4, 1.06);
      P.poli([[cx - B.a * 1.05, topo + 0.32 * HH], [cx + B.a * 1.05, topo + 0.32 * HH], [cx + B.a * 1.07, topo + 0.44 * HH], [cx - B.a * 1.07, topo + 0.44 * HH]], mul(cor, [0.85, 0.85, 0.85]), ow);
      P.clip(q, () => { for (let i = -6; i <= 6; i++) P.linha([[cx + i * 9 * u, topo - 10 * u], [cx + i * 9 * u, topo + 0.33 * HH]], 1.2 * u, mix(cor, INK, 0.3)); });
      P.ponto(cx + sx, topo - 0.06 * HH, 9 * u, INK); P.ponto(cx + sx, topo - 0.06 * HH, 7.5 * u, c.segunda ?? BRANCO); break;
    }
    case 'chef': {
      const pf = blobPts(cx + sx, topo - 0.32 * HH, { a: B.a * 0.95, b: 0.42 * HH, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.05, seed: d.semente + 80 });
      P.sombreado(pf, cor, mul(cor, [0.88, 0.88, 0.94]), op.luz, B.a); P.poli(pf, null, ow);
      P.poli([[cx + sx - B.a * 0.85, topo - 0.05 * HH], [cx + sx + B.a * 0.85, topo - 0.05 * HH], [cx + sx + B.a * 0.9, topo + 0.24 * HH], [cx + sx - B.a * 0.9, topo + 0.24 * HH]], cor, ow); break;
    }
    case 'cowboy': {
      const yb = topo + 0.26 * HH;
      P.g.beginPath(); P.g.moveTo(cx + sx - 1.6 * B.a, yb - 0.12 * HH); P.g.quadraticCurveTo(cx + sx, yb + 0.16 * HH, cx + sx + 1.6 * B.a, yb - 0.12 * HH);
      P.g.quadraticCurveTo(cx + sx, yb + 0.02 * HH, cx + sx - 1.6 * B.a, yb - 0.12 * HH); P.g.fillStyle = mul(cor, [0.9, 0.9, 0.9]); P.g.fill(); P.g.lineWidth = ow; P.g.strokeStyle = INK; P.g.stroke();
      const w = 0.66 * B.a; const q: P2[] = [[cx + sx - w, yb], [cx + sx - w * 0.9, yb - 0.45 * HH], [cx + sx, yb - 0.38 * HH], [cx + sx + w * 0.9, yb - 0.45 * HH], [cx + sx + w, yb]];
      P.sombreado(q, cor, sh, op.luz, w); P.poli(q, null, ow);
      if (c.segunda) P.linha([[cx + sx - w, yb - 0.06 * HH], [cx + sx + w, yb - 0.06 * HH]], 4 * u, c.segunda); break;
    }
    case 'quepe': {
      const yb = topo + 0.3 * HH;
      const q: P2[] = [[cx + sx - 0.92 * B.a, yb], [cx + sx - 1.05 * B.a, yb - 0.3 * HH], [cx + sx + 1.05 * B.a, yb - 0.3 * HH], [cx + sx + 0.92 * B.a, yb]];
      P.sombreado(q, cor, sh, op.luz, B.a); P.poli(q, null, ow);
      P.linha([[cx + sx - 0.92 * B.a, yb - 0.05 * HH], [cx + sx + 0.92 * B.a, yb - 0.05 * HH]], 4 * u, c.segunda ?? INK);
      P.elipse(cx + sx + lado * 10 * u, yb + 2 * u, 30 * u, 0.05 * HH, c.segunda ?? INK, ow * 0.6, 0, 0, 180);
      P.ponto(cx + sx, yb - 0.17 * HH, 4 * u, '#e8c45a'); break;
    }
    case 'boina': {
      const pf = blobPts(cx + sx + 8 * u, topo + 0.08 * HH, { a: B.a * 1.08, b: 0.2 * HH, nTop: 2, nBot: 3, egg: 0, asym: 0.1, rot: -0.12, noise: 0.01, seed: d.semente + 81 });
      P.sombreado(pf, cor, sh, op.luz, B.a); P.poli(pf, null, ow); P.linha([[cx + sx, topo - 0.12 * HH], [cx + sx + 2 * u, topo - 0.18 * HH]], 3 * u); break;
    }
    case 'bandana': {
      const q = domoC(0.34, 1.05);
      if (c.segunda) P.clip(q, () => { for (let i = -5; i <= 5; i++) for (let j = 0; j < 3; j++) P.ponto(cx + i * 10 * u + (j % 2) * 5 * u, topo + j * 0.11 * HH, 2.6 * u, c.segunda!); });
      const kx = cx - (lado >= 0 ? 1 : -1) * B.a * 1.0; P.elipse(kx, topo + 0.3 * HH, 7 * u, 5 * u, cor, ow * 0.7);
      P.poli([[kx, topo + 0.3 * HH], [kx - (lado >= 0 ? 1 : -1) * 14 * u, topo + 0.5 * HH], [kx - (lado >= 0 ? 1 : -1) * 4 * u, topo + 0.48 * HH]], cor, ow * 0.6); break;
    }
    case 'coco': {
      const yb = topo + 0.24 * HH;
      aba(yb, 0.95 * B.a, 0.05 * HH, cor);
      const q: P2[] = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + Math.PI * i / 16; q.push([cx + sx + Math.cos(a) * 0.7 * B.a, yb + Math.sin(a) * 0.4 * HH]); }
      P.sombreado(q, cor, sh, op.luz, B.a * 0.7); P.poli(q, null, ow); P.linha([[cx + sx - 0.69 * B.a, yb - 0.05 * HH], [cx + sx + 0.69 * B.a, yb - 0.05 * HH]], 4 * u, c.segunda ?? INK); break;
    }
    case 'coroa': {
      const yb = topo + 0.18 * HH, w = 0.7 * B.a, h = 0.36 * HH;
      const q: P2[] = [[cx + sx - w, yb], [cx + sx - w, yb - h], [cx + sx - w * 0.5, yb - h * 0.55], [cx + sx, yb - h * 1.1], [cx + sx + w * 0.5, yb - h * 0.55], [cx + sx + w, yb - h], [cx + sx + w, yb]];
      P.sombreado(q, cor, sh, op.luz, w); P.poli(q, null, ow); P.ponto(cx + sx, yb - h * 0.3, 5 * u, c.segunda ?? '#d6453b'); break;
    }
  }
  g.restore();
}

// ───────────────────────── extras ─────────────────────────
function gota(P: Pen, x: number, y: number, r: number, cor = SUOR, w = 0) {
  const g = P.g; g.beginPath(); g.moveTo(x, y - r * 1.8); g.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x, y + r); g.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.8);
  g.fillStyle = cor; g.fill(); g.lineWidth = w || r * 0.35; g.strokeStyle = INK; g.stroke();
}
function estrela(P: Pen, x: number, y: number, r: number, a: number, cor: string, w: number) {
  const q: P2[] = []; for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r; const t = a + i * Math.PI / 5 - Math.PI / 2; q.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr]); }
  P.poli(q, cor, w);
}
function extras(P: Pen, d: Desenho, G: Geo, facing: number) {
  const { cx, cy, B, u } = G; const s = facing || 1; const t = d.t;
  for (const e of d.extras) switch (e) {
    case 'suor': { const k = (t * 0.6) % 1; gota(P, cx + s * 42 * u, cy - 22 * u + k * 10 * u, 5 * u); break; }
    case 'lagrima': { const x = cx + 9 * u * d.vira + s * 13 * u; const k = (t * 0.8) % 1; P.linha([[x, cy + 6 * u], [x, cy + 6 * u + k * 22 * u]], 3 * u, SUOR); gota(P, x, cy + 10 * u + k * 22 * u, 4 * u); break; }
    case 'veia': { const x = cx - s * 25 * u, y = cy - 40 * u; for (const r of [0, 1, 2, 3]) { const a = r * Math.PI / 2 + Math.PI / 4; P.elipse(x + Math.cos(a) * 5 * u, y + Math.sin(a) * 5 * u, 4 * u, 4 * u, null, 2.6 * u, 0, (a * 180 / Math.PI) + 90, (a * 180 / Math.PI) + 270, '#d6262e'); } break; }
    case 'rubor': for (const k of [-1, 1]) P.elipse(cx + 9 * u * d.vira + k * 22 * u, cy + 12 * u, 8 * u, 4 * u, 'rgba(240,110,120,0.55)'); break;
    case 'estrelas': for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.094; estrela(P, cx + Math.cos(a) * 48 * u, cy - B.b - 18 * u + Math.sin(a) * 10 * u, 8 * u, t * 4, '#ffd84a', 2 * u); } break;
    case 'interrogacao': case 'exclamacao': {
      const k = Math.min(1, ((t * 4) % 1) * 0 + 1); const x = cx + s * 46 * u, y = cy - B.b - 22 * u - 3 * u * Math.sin(t * 5);
      P.g.font = `900 ${Math.round(46 * u * k)}px Arial Black, Arial, sans-serif`; P.g.textAlign = 'center'; P.g.textBaseline = 'middle';
      P.g.lineWidth = 7 * u; P.g.strokeStyle = INK; P.g.lineJoin = 'round'; P.g.strokeText(e === 'interrogacao' ? '?' : '!', x, y);
      P.g.fillStyle = e === 'interrogacao' ? '#ffffff' : '#ffd84a'; P.g.fillText(e === 'interrogacao' ? '?' : '!', x, y); break;
    }
    case 'fumaca': for (let i = 0; i < 4; i++) { const k = (t * 0.9 + i / 4) % 1; const x = cx + Math.sin(k * 6 + i) * 10 * u + (i % 2 ? 12 : -12) * u, y = cy - B.b - k * 60 * u; P.g.globalAlpha = 1 - k; P.elipse(x, y, (6 + 12 * k) * u, (5 + 10 * k) * u, '#9a96a0', 2 * u); P.g.globalAlpha = 1; } break;
    case 'cabelo-fogo': {
      // chamas nascem no topo da cabeça, três camadas, ponta tremendo
      const base = cy - B.b * 0.62;
      for (const [cor, k] of [['#f0521e', 1], ['#ff9a2a', 0.7], ['#ffe27a', 0.4]] as const) for (let i = 0; i < 5; i++) {
        const x = cx + (i - 2) * 15 * u, alt = (62 - Math.abs(i - 2) * 10) * k * (1 + 0.22 * Math.sin(t * 17 + i * 2.1)) * u, w = 17 * k * u, dx = 7 * u * Math.sin(t * 12 + i * 1.7) * k;
        P.g.beginPath(); P.g.moveTo(x - w, base); P.g.quadraticCurveTo(x - w * 1.1, base - alt * 0.5, x + dx, base - alt); P.g.quadraticCurveTo(x + w * 1.1, base - alt * 0.45, x + w, base); P.g.closePath();
        P.g.fillStyle = cor; if (k === 1) { P.g.lineWidth = 3 * u; P.g.strokeStyle = INK; P.g.stroke(); } P.g.fill();
      }
      break;
    }
    case 'fuligem':
      for (const [dx, dy, r] of [[-24, -14, 9], [22, 14, 8], [-12, 22, 7], [26, -20, 7]]) P.elipse(cx + dx * u, cy + dy * u, r * u, r * 0.7 * u, 'rgba(52,44,50,0.55)');
      for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3) % 1; P.g.globalAlpha = 1 - k; P.elipse(cx + (i - 1) * 14 * u + Math.sin(k * 6 + i) * 6 * u, cy - B.b - k * 46 * u, (4 + 8 * k) * u, (4 + 7 * k) * u, '#6d6870', 2 * u); P.g.globalAlpha = 1; }
      break;
    case 'coracao': for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3) % 1; const x = cx + (i - 1) * 26 * u, y = cy - B.b - k * 50 * u; P.g.globalAlpha = 1 - k * 0.8; const r = 6 * u; P.g.beginPath(); P.g.moveTo(x, y + r); P.g.bezierCurveTo(x - r * 2, y - r * 0.5, x - r * 0.6, y - r * 2, x, y - r * 0.6); P.g.bezierCurveTo(x + r * 0.6, y - r * 2, x + r * 2, y - r * 0.5, x, y + r); P.g.fillStyle = '#e8435a'; P.g.fill(); P.g.lineWidth = 1.8 * u; P.g.strokeStyle = INK; P.g.stroke(); P.g.globalAlpha = 1; } break;
    case 'gotas': for (const [dx, dy] of [[-1, -0.6], [1, -0.7], [1.15, 0.1]]) gota(P, cx + dx * 48 * u, cy + dy * 40 * u, 4 * u); break;
  }
}

/** mão fechada envolvendo o cabo: desenhada num cartão pequeno à frente do objeto */
export function desenharMaoFechada(g: C2, px: number, eixoAng: number) {
  const r = px * 0.36; const c = px / 2;
  g.save(); g.translate(c, c); g.rotate(eixoAng);
  g.beginPath(); g.ellipse(0, 0, r * 1.05, r * 0.92, 0, 0, Math.PI * 2); g.fillStyle = INK; g.fill();
  g.strokeStyle = mix(INK, '#ffffff', 0.22); g.lineWidth = Math.max(1, r * 0.14); g.lineCap = 'round';
  for (const k of [-0.45, 0, 0.45]) { g.beginPath(); g.moveTo(r * 0.25, k * r); g.lineTo(r * 0.75, k * r); g.stroke(); }
  g.restore();
}
