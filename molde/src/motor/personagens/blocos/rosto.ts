// Rosto do boneco de blocos: desenhado em Canvas2D (transparente) e colado na frente da cabeça.
// Aceita os mesmos nomes de olhos/sobrancelhas/bocas do catálogo, então toda EXPRESSÃO do motor funciona aqui.
import type { EspecBlocos } from './spec';

export interface Rosto { olhos: string; sobrancelhas: string; boca: string; piscada: number; abre: number; olhar: [number, number]; extras: string[] }
const TINTA = '#2a1c1a';

/** [abertura vertical, escala da pupila, forma] */
const OLHO: Record<string, [number, number, string?]> = {
  normais: [1, 1], ponto: [0.9, 0.85], palpebra: [0.62, 1], 'meio-fechados': [0.5, 1], arregalados: [1.14, 0.6], pequenos: [1.15, 0.5],
  tristes: [0.8, 1, 'triste'], bravos: [0.78, 0.9, 'bravo'], desconfiados: [0.42, 0.9], sono: [0.36, 0.9], cima: [1, 0.9], baixo: [0.8, 0.9], lado: [1, 0.85],
  felizes: [0, 0, 'arco'], fechados: [0, 0, 'linha'], apertados: [0, 0, 'aperto'], mortos: [0, 0, 'x'], espiral: [1.1, 0, 'espiral'], piscando: [1, 1, 'pisca'],
};
/** [altura, inclinação (rad, + = ponta de dentro para baixo)] */
const SOBR: Record<string, [number, number]> = {
  retas: [0, 0], altas: [0.045, -0.06], 'muito-altas': [0.075, -0.16], bravas: [-0.02, 0.36], 'muito-bravas': [-0.035, 0.5], preocupadas: [0.04, -0.38],
  tristes: [0.015, -0.32], desconfiada: [0, 0.1], relaxadas: [-0.005, -0.08], franzidas: [-0.03, 0.2],
};

export function desenharRosto(g: CanvasRenderingContext2D, W: number, H: number, s: EspecBlocos, r: Rosto) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round';
  const X = (u: number) => W / 2 + u * W, Y = (v: number) => H * (1 - v);    // u: −0,5..0,5 · v: 0 = queixo, 1 = topo
  const mancha = (x: number, y: number, rx: number, ry: number, cor: string) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  const ex = 0.195, ey = 0.43, ew = 0.17 * W, eh = 0.31 * H, lw = 0.018 * W;
  for (const k of [-1, 1]) mancha(X(k * 0.31), Y(0.225), 0.06 * W, 0.036 * H, r.extras.includes('rubor') ? 'rgba(235,70,70,.55)' : 'rgba(235,95,70,.22)');
  if (s.sardas) for (const k of [-1, 1]) for (const [a, b] of [[0.285, 0.25], [0.315, 0.262], [0.34, 0.243]]) mancha(X(k * a), Y(b), 0.006 * W, 0.006 * W, 'rgba(150,80,45,.42)');
  if (r.extras.includes('fuligem')) for (const [a, b, c] of [[-0.3, 0.55, 0.09], [0.25, 0.25, 0.1], [0.05, 0.6, 0.06]]) mancha(X(a), Y(b), c * W, c * 0.6 * W, 'rgba(40,34,38,.5)');

  // olhos
  const [ab, pu, forma] = OLHO[r.olhos] ?? OLHO.normais;
  const ox = r.olhos === 'lado' ? 0.8 : r.olhar[0], oy = r.olhos === 'cima' ? 0.9 : r.olhos === 'baixo' ? -0.8 : r.olhar[1];
  for (const k of [-1, 1]) {
    const cx = X(k * ex), cy = Y(ey);
    const f = forma === 'pisca' ? (k < 0 ? 'arco' : '') : forma;
    g.strokeStyle = TINTA; g.fillStyle = TINTA; g.lineWidth = lw * 1.5; g.beginPath();
    if (f === 'arco') { g.arc(cx, cy + eh * 0.2, ew * 0.55, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); continue; }
    if (f === 'x') { const a = ew * 0.4; g.moveTo(cx - a, cy - a); g.lineTo(cx + a, cy + a); g.moveTo(cx + a, cy - a); g.lineTo(cx - a, cy + a); g.stroke(); continue; }
    if (f === 'aperto') { const a = ew * 0.45; g.moveTo(cx + k * a, cy - a); g.lineTo(cx - k * a * 0.6, cy); g.lineTo(cx + k * a, cy + a); g.stroke(); continue; }
    const h = eh * ab * (1 - 0.94 * r.piscada);
    if (f === 'linha' || h < eh * 0.12) { g.moveTo(cx - ew * 0.5, cy); g.lineTo(cx + ew * 0.5, cy); g.stroke(); continue; }
    // olho-bloco: retângulo de cantos bem redondos, pálpebra corta por cima
    const w = ew * (ab > 1.1 ? 1.15 : 1), hC = eh * Math.max(ab, 0.85) * (ab > 1 ? 1 : 1 / Math.max(ab, 0.85));
    const y1 = cy + hC / 2, y0 = y1 - Math.min(h, hC);
    g.save();
    g.beginPath(); g.roundRect(cx - w / 2, y0, w, y1 - y0, Math.min(w * 0.5, (y1 - y0) * 0.5));
    g.fillStyle = '#ffffff'; g.fill(); g.clip();
    if (f === 'espiral') { g.lineWidth = lw * 0.8; g.beginPath(); for (let a = 0; a < 15; a += 0.2) g.lineTo(cx + Math.cos(a) * a * w * 0.03, cy + Math.sin(a) * a * w * 0.03); g.stroke(); }
    else {
      const pw = w * 0.68 * pu, ph = eh * 0.68 * pu, px = cx + ox * (w - pw) * 0.42, py = cy + hC * 0.03 - oy * eh * 0.14;
      g.fillStyle = '#2b1a14'; g.beginPath(); g.roundRect(px - pw / 2, py - ph / 2, pw, ph, pw * 0.5); g.fill();
      mancha(px, py + ph * 0.24, pw * 0.3, ph * 0.17, 'rgba(150,86,48,.75)');                       // reflexo quente da íris
      mancha(px + pw * 0.15, py - ph * 0.22, pw * 0.22, pw * 0.24, '#fff'); mancha(px - pw * 0.2, py + ph * 0.12, pw * 0.09, pw * 0.09, '#fff');
    }
    if (f === 'bravo' || f === 'triste') { // pálpebra inclinada na cor da pele
      const d = (f === 'bravo' ? 1 : -1) * k * w * 0.26; g.fillStyle = s.cores.pele; g.beginPath();
      g.moveTo(cx - w, y0 - w); g.lineTo(cx + w, y0 - w); g.lineTo(cx + w * 0.5, y0 + w * 0.16 - d); g.lineTo(cx - w * 0.5, y0 + w * 0.16 + d); g.fill();
    }
    g.restore();
    g.lineWidth = lw * 0.55; g.strokeStyle = '#4a2f28'; g.beginPath(); g.roundRect(cx - w / 2, y0, w, y1 - y0, Math.min(w * 0.5, (y1 - y0) * 0.5)); g.stroke();
  }
  // sobrancelhas
  const sb = SOBR[r.sobrancelhas];
  if (sb) for (const k of [-1, 1]) {
    const extra = r.sobrancelhas === 'desconfiada' && k > 0 ? 0.05 : 0;
    g.save(); g.translate(X(k * ex), Y(0.65 + sb[0] * 0.7 + extra)); g.rotate(-k * sb[1]);
    g.fillStyle = s.cores.cabelo; g.beginPath(); g.roundRect(-0.08 * W, -0.02 * H, 0.16 * W, 0.04 * H, 0.02 * W); g.fill(); g.restore();
  }
  if (s.barba) { // barba cheia em volta da boca (as laterais são blocos)
    g.fillStyle = s.cores.cabelo; g.beginPath(); g.roundRect(X(-0.5), Y(0.315), W, H * 0.36, [0.1 * W, 0.1 * W, 0, 0]); g.fill(); mancha(X(0), Y(0.165), 0.19 * W, 0.062 * H, s.cores.pele);
  }
  boca(g, W, H, X(0), Y(0.165), r, lw);
  if (s.oculos) { g.strokeStyle = '#26242c'; g.lineWidth = lw * 1.2; for (const k of [-1, 1]) { g.beginPath(); g.roundRect(X(k * ex) - 0.115 * W, Y(ey) - 0.15 * H, 0.23 * W, 0.3 * H, 0.05 * W); g.stroke(); } g.beginPath(); g.moveTo(X(-0.06), Y(ey)); g.lineTo(X(0.06), Y(ey)); g.stroke(); }
  // gotas no rosto
  const gota = (x: number, y: number, t: number) => { g.fillStyle = '#8fd4ff'; g.strokeStyle = '#3f8fd0'; g.lineWidth = lw * 0.4; g.beginPath(); g.moveTo(x, y - t * 1.5); g.quadraticCurveTo(x + t, y, x + t * 0.8, y + t * 0.4); g.arc(x, y + t * 0.4, t * 0.8, 0, Math.PI); g.quadraticCurveTo(x - t, y, x, y - t * 1.5); g.fill(); g.stroke(); };
  if (r.extras.includes('suor') || r.extras.includes('gotas')) { gota(X(0.4), Y(0.6), 0.035 * W); gota(X(-0.41), Y(0.42), 0.026 * W); }
  if (r.extras.includes('lagrima')) for (const k of [-1, 1]) gota(X(k * 0.2), Y(0.27), 0.03 * W);
}

function boca(g: CanvasRenderingContext2D, W: number, H: number, x: number, y: number, r: Rosto, lw: number) {
  const b = r.boca, u = W * 0.1;
  g.strokeStyle = TINTA; g.lineWidth = lw * 1.3;
  /** boca aberta: contorno fechado com dentes em cima e língua embaixo */
  const aberta = (caminho: () => void, topo: number, base: number, dentes: boolean, lingua: boolean) => {
    g.save(); g.beginPath(); caminho(); g.closePath(); g.fillStyle = '#5a1420'; g.fill(); g.clip();
    if (lingua) { g.fillStyle = '#e8606a'; g.beginPath(); g.ellipse(x, base, u * 0.8, (base - topo) * 0.42, 0, 0, 7); g.fill(); }
    if (dentes) { g.fillStyle = '#fff'; g.fillRect(x - u * 3, topo - 2, u * 6, (base - topo) * 0.28 + 2); }
    g.restore(); g.beginPath(); caminho(); g.closePath(); g.stroke();
  };
  const riso = (w: number, h: number) => aberta(() => { g.moveTo(x - w, y - h * 0.4); g.lineTo(x + w, y - h * 0.4); g.quadraticCurveTo(x + w * 0.9, y + h, x, y + h); g.quadraticCurveTo(x - w * 0.9, y + h, x - w, y - h * 0.4); }, y - h * 0.4, y + h, true, true);
  const caixa = (w: number, h: number, dentes: boolean) => aberta(() => g.roundRect(x - w, y - h, w * 2, h * 2, Math.min(w, h) * 0.6), y - h, y + h, dentes, true);
  const curva = (w: number, d: number) => { g.beginPath(); g.moveTo(x - w, y - d / 2); g.quadraticCurveTo(x, y + d * 1.5, x + w, y - d / 2); g.stroke(); };
  if (r.abre > 0.12 && !['gargalhada', 'grito', 'sorrisao'].includes(b)) {   // falando: abre com a voz, mantendo o humor
    if (['sorriso', 'leve', 'lingua'].includes(b)) riso(u * 1.5, u * (0.3 + 0.75 * r.abre)); else caixa(u * 1.05, u * (0.15 + 0.7 * r.abre), true);
    return;
  }
  switch (b) {
    case 'leve': curva(u * 1.1, u * 0.35); break;
    case 'sorriso': riso(u * 1.6, u * 0.75); break;
    case 'sorrisao': riso(u * 1.9, u * 0.95); break;
    case 'gargalhada': riso(u * 2.1, u * 1.15); break;
    case 'aberta': caixa(u * 1.0, u * 0.8, true); break;
    case 'grito': aberta(() => g.roundRect(x - u * 1.4, y - u * 0.9, u * 2.8, u * 1.9, u * 0.55), y - u * 0.9, y + u, true, true); break;
    case 'o': case 'assobio': caixa(u * (b === 'o' ? 0.55 : 0.3), u * (b === 'o' ? 0.65 : 0.3), false); break;
    case 'triste': case 'beico': curva(u * 1.1, -u * 0.5); break;
    case 'muito-triste': curva(u * 1.5, -u * 0.8); break;
    case 'brava': curva(u * 1.5, -u * 0.55); break;
    case 'dentes': case 'mordida': {
      const w = u * (b === 'dentes' ? 1.6 : 1.1), h = u * 0.5; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - w, y - h, w * 2, h * 2, h * 0.5); g.fill(); g.stroke();
      g.lineWidth = lw * 0.55; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); for (let i = -2; i <= 2; i++) { g.moveTo(x + i * w * 0.36, y - h); g.lineTo(x + i * w * 0.36, y + h); } g.stroke(); break;
    }
    case 'torta': g.beginPath(); g.moveTo(x - u, y + u * 0.15); g.quadraticCurveTo(x + u * 0.2, y + u * 0.2, x + u * 1.1, y - u * 0.35); g.stroke(); break;
    case 'onda': g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(x + (i / 12 - 1) * u * 1.4, y + Math.sin(i / 24 * Math.PI * 5) * u * 0.22); g.stroke(); break;
    case 'lingua': curva(u * 1.3, u * 0.45); g.fillStyle = '#e8606a'; g.beginPath(); g.roundRect(x, y + u * 0.2, u * 0.75, u * 0.7, u * 0.3); g.fill(); g.stroke(); break;
    case 'reta': g.beginPath(); g.moveTo(x - u * 1.1, y); g.lineTo(x + u * 1.1, y); g.stroke(); break;
    default: g.beginPath(); g.moveTo(x - u * 0.8, y); g.quadraticCurveTo(x, y + u * 0.22, x + u * 0.8, y); g.stroke();
  }
}
