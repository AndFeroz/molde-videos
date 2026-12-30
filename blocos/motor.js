// motor.js — bonecos e cenários de blocos ORIGINAIS (nada de marca, avatar, roupa ou item de jogo). Tudo é função do tempo t.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { T };
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (t, a, b) => { const x = lim((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const mola = (t, a, d = 0.32) => { const x = (t - a) / d; return x <= 0 ? 0 : x >= 2.2 ? 1 : 1 - Math.exp(-4.2 * x) * Math.cos(7.5 * x); };
export const mix = (a, b, k) => a + (b - a) * k;
const mats = {};
export const mat = (c, o = {}) => mats[c + JSON.stringify(o)] ??= new T.MeshStandardMaterial({ color: c, roughness: 0.72, ...o });
const geos = {};
export function caixa(w, h, d, cor, x = 0, y = 0, z = 0, r = 0.04) {
  const k = [w, h, d, r].join(); geos[k] ??= r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d);
  const m = new T.Mesh(geos[k], typeof cor === 'string' ? mat(cor) : cor); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
}
export const grupo = (...f) => { const g = new T.Group(); g.add(...f); return g; };
export function placa(txt, w, h, fundo, cor, tam = 0.62) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d');
  g.fillStyle = fundo; g.fillRect(0, 0, c.width, c.height); g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle';
  let s = c.height * tam; do { g.font = `900 ${s}px Inter`; s -= 4; } while (g.measureText(txt).width > c.width * 0.92); g.fillText(txt, c.width / 2, c.height * 0.53);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.8 })); m.receiveShadow = true; return m;
}

export const PERNA = 0.46, BLOCO = 0.5, CAB = 0.86;
/** Boneco original: cabeça larga com nariz, tronco feito de blocos empilhados, mãos em cubo. */
export class Boneco {
  constructor(o) {
    this.o = o = { pele: '#e8a877', camisa: ['#ff7a2f', '#ffd23f'], calca: '#33507a', cabelo: '#3a2418', corte: 'tigela', max: 8, ...o };
    this.g = new T.Group(); this.corpo = new T.Group(); this.g.add(this.corpo);
    this.pernas = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * 0.19, PERNA, 0); p.add(caixa(0.34, PERNA, 0.38, o.calca, 0, -PERNA / 2, 0, 0.06), caixa(0.36, 0.15, 0.5, o.sapato || '#f4f1ea', 0, -PERNA + 0.075, 0.05, 0.05)); this.corpo.add(p); return p; });
    this.blocos = Array.from({ length: o.max }, (_, i) => { const b = caixa(0.8, BLOCO, 0.48, o.camisa[i % o.camisa.length], 0, 0, 0, 0.07); this.corpo.add(b); return b; });
    this.topo = new T.Group(); this.corpo.add(this.topo);
    this.bracos = [-1, 1].map(s => { const b = new T.Group(); b.position.set(s * 0.53, -0.08, 0); b.add(caixa(0.24, 0.42, 0.28, o.camisa[0], 0, -0.16, 0, 0.06), caixa(0.22, 0.24, 0.26, o.pele, 0, -0.46, 0, 0.07)); const m = new T.Group(); m.position.y = -0.56; b.add(m); b.mao = m; this.topo.add(b); return b; });
    this.cab = new T.Group(); this.topo.add(this.cab);
    this.cab.add(caixa(1.0, CAB, 0.86, o.pele, 0, CAB / 2, 0, 0.16), caixa(0.16, 0.13, 0.12, o.nariz || o.pele, 0, CAB * 0.4, 0.46, 0.05), caixa(0.1, 0.2, 0.2, o.pele, -0.52, CAB * 0.42, 0, 0.04), caixa(0.1, 0.2, 0.2, o.pele, 0.52, CAB * 0.42, 0, 0.04));
    const h = o.cabelo, H = (...a) => this.cab.add(caixa(...a));
    if (o.corte !== 'careca') { H(1.08, 0.24, 0.96, h, 0, CAB - 0.02, -0.02, 0.09); H(1.08, 0.62, 0.3, h, 0, CAB - 0.3, -0.34, 0.08); }
    if (o.corte === 'tigela') { H(0.36, 0.16, 0.12, h, -0.3, CAB - 0.14, 0.42, 0.05); H(0.3, 0.12, 0.12, h, 0.06, CAB - 0.12, 0.42, 0.05); H(0.2, 0.22, 0.2, h, 0.12, CAB + 0.16, 0, 0.06); }
    if (o.corte === 'espeto') for (let i = -2; i < 3; i++) { const e = caixa(0.17, 0.3, 0.3, h, i * 0.21, CAB + 0.14, 0.1, 0.05); e.rotation.z = -i * 0.18; this.cab.add(e); }
    if (o.corte === 'coque') { H(0.46, 0.36, 0.42, h, 0, CAB + 0.24, -0.08, 0.14); H(0.18, 0.62, 0.3, h, -0.5, CAB - 0.34, -0.02, 0.07); H(0.18, 0.62, 0.3, h, 0.5, CAB - 0.34, -0.02, 0.07); H(1.0, 0.13, 0.12, h, 0, CAB - 0.12, 0.42, 0.05); }
    if (o.corte === 'careca') { H(0.16, 0.36, 0.5, h, -0.5, CAB * 0.55, -0.15, 0.05); H(0.16, 0.36, 0.5, h, 0.5, CAB * 0.55, -0.15, 0.05); H(0.62, 0.13, 0.14, h, 0, CAB * 0.27, 0.45, 0.05); }
    this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 384; this.tx = new T.CanvasTexture(this.cv); this.tx.colorSpace = T.SRGBColorSpace; this.tx.anisotropy = 8;
    const f = new T.Mesh(new T.PlaneGeometry(0.8, 0.8), new T.MeshStandardMaterial({ map: this.tx, transparent: true, roughness: 0.8 })); f.position.set(0, CAB * 0.47, 0.434); this.cab.add(f);
    this.seed = (o.seed ?? 1) * 1.7; this.pose({});
  }
  altura(n) { return PERNA + n * BLOCO + CAB; }
  /** n = nº de blocos (fração cresce o último); bE/bD = giro dos braços; humor; fala 0..1; olha [x,y]; anda = fase do passo */
  pose({ t = 0, n = 1, bE = 0.08, bD = 0.08, frE = 0, frD = 0, humor = 'feliz', fala = 0, olha = [0, 0], anda = null, vira = 0, inclina = 0, queixo = 0 }) {
    const resp = Math.sin(t * 2.6 + this.seed) * 0.012; let y = PERNA;
    this.blocos.forEach((b, i) => { const k = Math.max(0, n - i > 1 ? 1 : n - i); b.visible = k > 0.02; const inc = i === Math.floor(n) || (n - i <= 1.3 && n - i > 0); const larg = inc && n % 1 ? 1 + 0.18 * Math.sin(Math.PI * lim(k)) : 1; b.scale.set(larg, Math.max(k, 0.01), larg); b.position.y = y + k * BLOCO / 2; y += k * BLOCO; });
    this.topo.position.y = y + resp; const p = anda == null ? 0 : Math.sin(anda * Math.PI * 2);
    this.pernas[0].rotation.x = p * 0.7; this.pernas[1].rotation.x = -p * 0.7; this.corpo.position.y = anda == null ? 0 : Math.abs(p) * 0.05;
    this.bracos[0].rotation.set(-frE - p * 0.6, 0, -bE); this.bracos[1].rotation.set(-frD + p * 0.6, 0, bD);
    this.cab.rotation.set(-queixo + fala * 0.03, vira, inclina + Math.sin(t * 1.7 + this.seed) * 0.02);
    this.rosto(t, humor, fala, olha); return this;
  }
  rosto(t, humor, fala, [ox, oy]) {
    const g = this.cv.getContext('2d'); g.clearRect(0, 0, 384, 384); g.lineCap = g.lineJoin = 'round';
    const susto = humor === 'susto', pisca = ((t + this.seed * 3) % 3.1) < 0.11 && !susto; const R = susto ? 50 : 41;
    for (const s of [-1, 1]) {
      const x = 192 + s * 86, y = 150; g.fillStyle = '#fff'; g.strokeStyle = '#1d1512'; g.lineWidth = 9;
      if (pisca) { g.beginPath(); g.moveTo(x - 36, y); g.lineTo(x + 36, y); g.stroke(); }
      else { g.beginPath(); g.ellipse(x, y, R, R * 1.12, 0, 0, 7); g.fill(); g.stroke(); const r = susto ? 14 : 22; const px = x + ox * 17, py = y + oy * 19; g.fillStyle = '#1d1512'; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px + 7, py - 7, r * 0.33, 0, 7); g.fill();
        if (humor === 'cinico' || humor === 'orgulho') { g.fillStyle = this.o.pele; g.fillRect(x - 56, y - 60, 112, 44); g.beginPath(); g.moveTo(x - 44, y - 16); g.lineTo(x + 44, y - 16); g.stroke(); } }
      const inc = { feliz: 0, susto: -10, culpado: -16, cinico: 8, orgulho: 6, triste: -18, bravo: 18 }[humor] ?? 0, alt = susto ? 74 : 62;
      g.lineWidth = 15; g.strokeStyle = this.o.cabelo; g.beginPath(); g.moveTo(x - 36, y - alt + (s < 0 ? -inc : inc)); g.lineTo(x + 36, y - alt + (s < 0 ? inc : -inc)); g.stroke();
    }
    g.strokeStyle = '#1d1512'; g.lineWidth = 10; const cy = 292;
    if (fala > 0.12 || susto) { const h = susto ? 40 + fala * 8 : 9 + fala * 34, w = susto ? 34 : 50 - fala * 8; g.fillStyle = '#5b1a1a'; g.beginPath(); g.ellipse(192, cy, w, h, 0, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = '#e8746c'; g.beginPath(); g.ellipse(192, cy + h, w * 0.8, h * 0.7, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(192 - w, cy - h - 2, w * 2, h * 0.42); g.restore(); g.beginPath(); g.ellipse(192, cy, w, h, 0, 0, 7); g.stroke(); }
    else { g.beginPath(); if (humor === 'feliz' || humor === 'orgulho') g.arc(192, cy - 34, 54, 0.45, Math.PI - 0.45); else if (humor === 'triste') g.arc(192, cy + 40, 46, Math.PI + 0.5, -0.5); else if (humor === 'cinico') { g.moveTo(152, cy + 4); g.quadraticCurveTo(205, cy + 14, 234, cy - 14); } else { g.moveTo(146, cy); for (let i = 1; i <= 6; i++) g.lineTo(146 + i * 15, cy + (i % 2 ? -9 : 9)); } g.stroke(); }
    if (humor === 'culpado') { g.fillStyle = '#7fd0ff'; g.strokeStyle = '#2b83b8'; g.lineWidth = 5; const y = 60 + ((t * 70) % 60); g.beginPath(); g.moveTo(346, y); g.quadraticCurveTo(372, y + 42, 346, y + 46); g.quadraticCurveTo(320, y + 42, 346, y); g.fill(); g.stroke(); }
    this.tx.needsUpdate = true;
  }
}
export function cachorro(cor = '#c98a4b') {
  const g = new T.Group(), c = new T.Group(); g.add(caixa(0.5, 0.42, 0.85, cor, 0, 0.5, 0, 0.1)); for (const x of [-0.16, 0.16]) for (const z of [-0.3, 0.3]) g.add(caixa(0.15, 0.32, 0.16, cor, x, 0.16, z, 0.04));
  c.position.set(0, 0.86, 0.46); c.add(caixa(0.58, 0.5, 0.46, cor, 0, 0, 0, 0.1), caixa(0.32, 0.22, 0.24, '#f3e2c7', 0, -0.1, 0.3, 0.06), caixa(0.13, 0.09, 0.08, '#1d1512', 0, -0.03, 0.43, 0.03), caixa(0.14, 0.36, 0.2, '#7d4f28', -0.33, 0.02, 0, 0.05), caixa(0.14, 0.36, 0.2, '#7d4f28', 0.33, 0.02, 0, 0.05));
  for (const s of [-1, 1]) c.add(caixa(0.13, 0.15, 0.03, '#fff', s * 0.14, 0.11, 0.235, 0.01), caixa(0.07, 0.09, 0.03, '#1d1512', s * 0.14, 0.1, 0.25, 0.01));
  const r = caixa(0.11, 0.11, 0.42, cor, 0, 0.74, -0.52, 0.04); r.rotation.x = 0.7; g.add(c, r); g.cab = c; g.rabo = r; return g;
}
export function casa(x, z, cor, telhado, { w = 4, h = 3.2, d = 4, teto = true } = {}) {
  const g = new T.Group(); g.add(caixa(w, h, d, cor, 0, h / 2, 0, 0.05), caixa(0.95, 1.7, 0.12, '#7a4a2b', -w * 0.2, 0.85, d / 2 + 0.03), caixa(0.12, 0.12, 0.1, '#ffd23f', -w * 0.2 + 0.32, 0.85, d / 2 + 0.12));
  for (const [a, b] of [[w * 0.24, h * 0.42]]) g.add(caixa(1.25, 1.05, 0.12, '#fff', a, b, d / 2 + 0.02), caixa(1.02, 0.84, 0.1, '#8fd6f5', a, b, d / 2 + 0.06, 0.02), caixa(0.08, 0.84, 0.12, '#fff', a, b, d / 2 + 0.08, 0.01));
  g.telhado = new T.Group(); g.telhado.position.y = h; for (let i = 0; i < 4; i++) g.telhado.add(caixa(w + 0.6 - i * 1.05, 0.42, d + 0.6 - i * 1.05, telhado, 0, 0.2 + i * 0.4, 0, 0.06)); if (teto) g.add(g.telhado);
  g.position.set(x, 0, z); return g;
}
export function arvore(x, z, e = 1) { const g = grupo(caixa(0.4, 1.5, 0.4, '#8a5a33', 0, 0.75, 0), caixa(1.9, 1.3, 1.9, '#4fb54a', 0, 2.0, 0, 0.12), caixa(1.25, 0.9, 1.25, '#6bcb5c', 0, 2.95, 0, 0.12)); g.position.set(x, 0, z); g.scale.setScalar(e); return g; }
export function nuvem(x, y, z, e = 1) { const m = new T.MeshStandardMaterial({ color: '#fff', emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 1 }); const g = grupo(caixa(3, 0.9, 1.4, m, 0, 0, 0, 0.25), caixa(1.6, 1, 1.4, m, -0.2, 0.6, 0, 0.25), caixa(1.4, 0.8, 1.2, m, 1.1, 0.35, 0.1, 0.25)); g.children.forEach(c => c.castShadow = false); g.position.set(x, y, z); g.scale.setScalar(e); return g; }
export function carro(cor) { const g = grupo(caixa(1.7, 0.6, 3.1, cor, 0, 0.6, 0, 0.14), caixa(1.45, 0.6, 1.6, '#bfe9fb', 0, 1.12, -0.1, 0.12), caixa(1.5, 0.12, 1.5, cor, 0, 1.45, -0.1, 0.05)); for (const x of [-0.8, 0.8]) for (const z of [-0.95, 0.95]) g.add(caixa(0.26, 0.56, 0.56, '#22242a', x, 0.28, z, 0.16)); for (const x of [-0.55, 0.55]) g.add(caixa(0.3, 0.2, 0.08, '#fff6c9', x, 0.66, 1.56, 0.03)); return g; }

/** Cena com céu, sol e sombra. raio = tamanho da área com sombra. */
export function cena({ ceu = '#7fd3ff', chao = '#79c95a', raio = 9, dentro = false } = {}) {
  const s = new T.Scene(); s.background = new T.Color(ceu); if (!dentro) s.fog = new T.Fog(ceu, 45, 130);
  s.add(new T.HemisphereLight(dentro ? '#fff3df' : '#dff3ff', dentro ? '#c79a74' : '#93b977', dentro ? 2.25 : 1.95));
  const sol = new T.DirectionalLight('#fff0d2', dentro ? 1.9 : 2.7); sol.position.set(7, 14, 10); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const c = sol.shadow.camera; c.left = c.bottom = -raio; c.right = c.top = raio; c.near = 0.5; c.far = 90; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03; sol.shadow.radius = 5; s.add(sol, sol.target); s.sol = sol;
  const f = new T.DirectionalLight('#bcdcff', 0.7); f.position.set(-8, 5, 6); s.add(f);
  if (chao) s.add(caixa(260, 1, 260, chao, 0, -0.5, 0, 0)); return s;
}
export function solEm(s, x, y, z) { s.sol.target.position.set(x, y, z); s.sol.position.set(x + 7, y + 14, z + 10); }
export function quarto({ parede = '#ffd9a0', piso = '#c98d5a', w = 7, h = 4.2, d = 6, rodape = '#fff' } = {}) {
  const s = cena({ ceu: parede, chao: null, raio: 6, dentro: true }); s.add(caixa(w, 0.4, d, piso, 0, -0.2, 0, 0), caixa(w, h, 0.3, parede, 0, h / 2, -d / 2, 0), caixa(0.3, h, d, parede, -w / 2, h / 2, 0, 0), caixa(0.3, h, d, parede, w / 2, h / 2, 0, 0), caixa(w, 0.22, 0.1, rodape, 0, 0.11, -d / 2 + 0.2, 0.02)); return s;
}
export function rua(s, z0 = 0) { s.add(caixa(160, 0.06, 7, '#5d6470', 0, 0.03, z0, 0), caixa(160, 0.16, 1.6, '#d9d4c8', 0, 0.08, z0 - 4.3, 0), caixa(160, 0.16, 1.6, '#d9d4c8', 0, 0.08, z0 + 4.3, 0)); for (let i = -20; i < 20; i++) s.add(caixa(1.7, 0.03, 0.2, '#fff', i * 4, 0.075, z0, 0)); }
