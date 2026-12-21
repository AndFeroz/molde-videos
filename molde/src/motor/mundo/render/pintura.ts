// Texturas pintadas em Canvas2D (geradas em código, determinísticas, em cache).
// São quase brancas (detalhe em tons de cinza quente): a cor de verdade vem da cor de vértice de cada peça.
import * as THREE from 'three';

export const semente = (s: number) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const cache = new Map<string, THREE.CanvasTexture>();

function tela(n: number, m = n) { const c = document.createElement('canvas'); c.width = n; c.height = m; return c; }
function textura(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
const cinza = (v: number, a = 1) => `rgba(${Math.round(v * 255)},${Math.round(v * 250)},${Math.round(v * 242)},${a})`;

function manchas(g: CanvasRenderingContext2D, n: number, w: number, h: number, r: () => number, rmin: number, rmax: number, claro: number, escuro: number, a: number) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rr = rmin + r() * (rmax - rmin);
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    const v = r() < 0.5 ? claro : escuro;
    gr.addColorStop(0, cinza(v, a)); gr.addColorStop(1, cinza(v, 0));
    g.fillStyle = gr;
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.save(); g.translate(dx, dy); g.fillRect(x - rr, y - rr, rr * 2, rr * 2); g.restore(); }
  }
}

/** textura de material (metros por repetição em `metros`) */
export function texMaterial(nome: string): { tex: THREE.Texture | null; metros: number } {
  const metros: Record<string, number> = { reboco: 3, madeira: 2, telhado: 2, pedra: 2, tijolo: 1.5, folha: 2.5, palha: 1.5, rocha: 4, metal: 1, liso: 1, tecido: 1, janela: 1 };
  const m = metros[nome] ?? 1;
  if (!['reboco', 'madeira', 'telhado', 'pedra', 'tijolo', 'folha', 'palha', 'rocha'].includes(nome)) return { tex: null, metros: m };
  let t = cache.get('mat:' + nome);
  if (!t) { t = textura(pintarMaterial(nome)); cache.set('mat:' + nome, t); }
  return { tex: t, metros: m };
}

function pintarMaterial(nome: string): HTMLCanvasElement {
  const N = 512, c = tela(N), g = c.getContext('2d')!; const r = semente(nome.length * 977 + nome.charCodeAt(0));
  g.fillStyle = cinza(0.96); g.fillRect(0, 0, N, N);
  if (nome === 'reboco') {
    manchas(g, 26, N, N, r, 40, 140, 1, 0.86, 0.22);
    g.strokeStyle = cinza(0.7, 0.35); g.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) { let x = r() * N, y = r() * N; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 30; y += 8 + r() * 14; g.lineTo(x, y); } g.stroke(); }
  } else if (nome === 'madeira') {
    const nb = 8, bw = N / nb; // 8 tábuas verticais de 0,25 m
    for (let i = 0; i < nb; i++) {
      g.fillStyle = cinza(0.9 + r() * 0.1); g.fillRect(i * bw, 0, bw, N);
      g.strokeStyle = cinza(0.62, 0.18); g.lineWidth = 1.5;
      for (let k = 0; k < 4; k++) { const x = i * bw + 6 + r() * (bw - 12); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 4, N * 0.3, x - 4, N * 0.6, x + 2, N); g.stroke(); }
      if (r() < 0.4) { g.fillStyle = cinza(0.55, 0.5); g.beginPath(); g.ellipse(i * bw + bw / 2, r() * N, 3, 6, 0, 0, 7); g.fill(); }
      g.fillStyle = cinza(0.3); g.fillRect(i * bw, 0, 3, N);                    // junta escura
      g.fillStyle = cinza(1, 0.35); g.fillRect(i * bw + 3, 0, 2, N);           // borda clara
      const y = r() * N; g.fillStyle = cinza(0.35); g.fillRect(i * bw, y, bw, 3); // emenda
    }
  } else if (nome === 'telhado') {
    const fil = 8, fh = N / fil, tw = N / 10;
    for (let j = 0; j < fil; j++) for (let i = -1; i < 11; i++) {
      const x = i * tw + (j % 2) * tw / 2, y = j * fh; const v = 0.86 + r() * 0.14;
      const gr = g.createLinearGradient(x, 0, x + tw, 0); gr.addColorStop(0, cinza(v * 0.9)); gr.addColorStop(0.5, cinza(v)); gr.addColorStop(1, cinza(v * 0.86));
      g.fillStyle = gr; g.fillRect(x + 1, y, tw - 2, fh);
      g.fillStyle = cinza(0.35, 0.45); g.fillRect(x, y + fh - 6, tw, 6);       // sombra da fiada
      g.fillStyle = cinza(1, 0.3); g.fillRect(x, y, tw, 2);
    }
  } else if (nome === 'pedra' || nome === 'tijolo') {
    const fil = nome === 'pedra' ? 8 : 18, fh = N / fil, junta = nome === 'pedra' ? 6 : 4;
    g.fillStyle = cinza(0.62); g.fillRect(0, 0, N, N);
    for (let j = 0; j < fil; j++) {
      let x = -r() * 80; while (x < N) {
        const w = nome === 'pedra' ? 60 + r() * 90 : 56; const v = 0.86 + r() * 0.14;
        g.fillStyle = cinza(v); g.fillRect(x + junta / 2, j * fh + junta / 2, w - junta, fh - junta);
        g.fillStyle = cinza(1, 0.22); g.fillRect(x + junta / 2, j * fh + junta / 2, w - junta, 4);
        g.fillStyle = cinza(0.4, 0.14); g.fillRect(x + junta / 2, j * fh + fh - junta / 2 - 4, w - junta, 4);
        x += w; if (nome === 'tijolo') x += 0;
      }
      if (nome === 'tijolo' && j % 2) g.translate(0, 0);
    }
  } else if (nome === 'folha') {
    g.fillStyle = cinza(0.86); g.fillRect(0, 0, N, N);
    for (let i = 0; i < 260; i++) {
      const x = r() * N, y = r() * N, s = 10 + r() * 22; const v = r() < 0.5 ? 1 : 0.72;
      g.fillStyle = cinza(v, 0.5); g.beginPath(); g.ellipse(x, y, s, s * 0.6, r() * 3, 0, 7); g.fill();
    }
  } else if (nome === 'palha') {
    g.fillStyle = cinza(0.94); g.fillRect(0, 0, N, N);
    for (let i = 0; i < 900; i++) {
      const x = r() * N, y = r() * N, l = 18 + r() * 30; g.strokeStyle = cinza(r() < 0.55 ? 1.05 : 0.76, 0.5); g.lineWidth = 2 + r() * 1.5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y - l); g.stroke();
    }
  } else if (nome === 'rocha') {
    manchas(g, 30, N, N, r, 30, 120, 1, 0.75, 0.35);
    g.strokeStyle = cinza(0.55, 0.5); g.lineWidth = 3;
    for (let j = 0; j < 7; j++) { const y = j * N / 7 + r() * 20; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= N; x += 32) g.lineTo(x, y + Math.sin(x * 0.03 + j) * 8); g.stroke(); }
  }
  return c;
}

// ───────── chão: atlas de detalhe 2x2 (grama | pedra miúda | lajes | tábuas), cada quadro = 4 m ─────────
export function atlasChao(): THREE.Texture {
  let t = cache.get('atlas'); if (t) return t;
  const Q = 1024, c = tela(Q * 2), g = c.getContext('2d')!; const r = semente(4242);
  // 0: grama/terra pintada (tufos em V)
  g.save(); g.beginPath(); g.rect(0, 0, Q, Q); g.clip();
  g.fillStyle = cinza(0.93); g.fillRect(0, 0, Q, Q);
  manchas(g, 30, Q, Q, r, 60, 200, 1.0, 0.8, 0.3);
  for (let i = 0; i < 2400; i++) {
    const x = r() * Q, y = r() * Q, s = 7 + r() * 10; g.strokeStyle = cinza(r() < 0.55 ? 1.04 : 0.72, 0.55); g.lineWidth = 2;
    g.beginPath(); g.moveTo(x - s * 0.4, y - s); g.lineTo(x, y); g.lineTo(x + s * 0.4, y - s); g.stroke();
  }
  g.restore();
  // 1: paralelepípedos (0,167 m ≈ 43 px)
  g.save(); g.translate(Q, 0); g.beginPath(); g.rect(0, 0, Q, Q); g.clip();
  g.fillStyle = cinza(0.6); g.fillRect(0, 0, Q, Q);
  const fh = Q / 24;
  for (let j = 0; j < 24; j++) { let x = -r() * 40; while (x < Q) { const w = 36 + r() * 26; const v = 0.86 + r() * 0.14; rrect(g, x + 3, j * fh + 3, w - 6, fh - 6, 9, cinza(v)); g.fillStyle = cinza(1, 0.18); g.fillRect(x + 6, j * fh + 4, w - 14, 4); x += w; } }
  g.restore();
  // 2: lajes grandes (0,5–0,8 m)
  g.save(); g.translate(0, Q); g.beginPath(); g.rect(0, 0, Q, Q); g.clip();
  g.fillStyle = cinza(0.66); g.fillRect(0, 0, Q, Q);
  const lh = Q / 7;
  for (let j = 0; j < 7; j++) { let x = -r() * 100; while (x < Q) { const w = 120 + r() * 90; rrect(g, x + 4, j * lh + 4, w - 8, lh - 8, 6, cinza(0.86 + r() * 0.14)); x += w; } }
  manchas(g, 20, Q, Q, r, 40, 120, 1, 0.82, 0.18);
  g.restore();
  // 3: tábuas (0,25 m = 64 px) ao longo de Y
  g.save(); g.translate(Q, Q); g.beginPath(); g.rect(0, 0, Q, Q); g.clip();
  for (let i = 0; i < 16; i++) {
    g.fillStyle = cinza(0.88 + r() * 0.12); g.fillRect(i * 64, 0, 64, Q);
    g.strokeStyle = cinza(0.6, 0.2); g.lineWidth = 2; for (let k = 0; k < 4; k++) { const x = i * 64 + 8 + r() * 48; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 3, Q); g.stroke(); }
    g.fillStyle = cinza(0.32); g.fillRect(i * 64, 0, 4, Q);
    for (let k = 0; k < 2; k++) { const y = r() * Q; g.fillRect(i * 64, y, 64, 4); g.fillStyle = cinza(0.25); g.beginPath(); g.arc(i * 64 + 14, y + 12, 3, 0, 7); g.arc(i * 64 + 50, y + 12, 3, 0, 7); g.fill(); g.fillStyle = cinza(0.32); }
  }
  g.restore();
  t = textura(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.flipY = false; cache.set('atlas', t); return t;
}
function rrect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, rr: number, cor: string) {
  g.fillStyle = cor; g.beginPath(); g.roundRect(x, y, w, h, rr); g.fill();
}

/** nuvem pintada em 3 tons (claro / meio / baixo lavanda), branca: a cor vem do material */
export function texNuvem(i: number): THREE.Texture {
  const k = 'nuvem' + i; let t = cache.get(k); if (t) return t;
  const W = 512, H = 256, c = tela(W, H), g = c.getContext('2d')!; const r = semente(900 + i * 31);
  const nl = 6 + Math.floor(r() * 3);
  const lobos = Array.from({ length: nl }, (_, j) => { const u = (j + 0.5) / nl; return { x: W * (0.15 + 0.7 * u), y: H * 0.62, rr: H * (0.2 + 0.22 * Math.sin(u * Math.PI)) * (0.8 + r() * 0.4) }; });
  const camada = (cor: string, dx: number, dy: number, esc: number, blur: number) => {
    g.filter = `blur(${blur}px)`; g.fillStyle = cor;
    for (const l of lobos) { g.beginPath(); g.arc(l.x + dx * l.rr, l.y + dy * l.rr, l.rr * esc, 0, 7); g.fill(); }
  };
  camada('rgb(195,203,233)', 0, 0, 1, 5); camada('rgb(225,229,243)', -0.04, -0.12, 0.9, 6); camada('rgb(251,248,241)', -0.1, -0.26, 0.72, 7);
  g.filter = 'none'; g.globalCompositeOperation = 'destination-out';
  const gr = g.createLinearGradient(0, H * 0.72, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  t = textura(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; cache.set(k, t); return t;
}

export { tela, textura };
