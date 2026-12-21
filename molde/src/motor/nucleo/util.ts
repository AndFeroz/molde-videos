// Matemática pura usada por todas as áreas (sem three, sem DOM).
export type Vec2 = [number, number];
export type Vec3 = [number, number, number];

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const inv = (a: number, b: number, x: number) => (b === a ? 0 : clamp((x - a) / (b - a)));
/** smoothstep */
export const ss = (a: number, b: number, x: number) => { const t = inv(a, b, x); return t * t * (3 - 2 * t); };
/** smootherstep */
export const sss = (a: number, b: number, x: number) => { const t = inv(a, b, x); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t: number) => Math.pow(clamp(t), 3);
/** sobe passando do alvo e assenta (overshoot) */
export const easeBack = (t: number, s = 1.7) => { const u = clamp(t) - 1; return 1 + u * u * ((s + 1) * u + s); };

export const v3 = {
  add: (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a: Vec3) => Math.hypot(a[0], a[1], a[2]),
  norm: (a: Vec3): Vec3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)],
  dist: (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
};

/** número pseudoaleatório estável em [0,1) a partir de um inteiro/semente */
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** hash de string → inteiro estável */
export const hashStr = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
/** ruído 1D suave (valor) */
export const ruido1 = (x: number, semente = 0) => {
  const i = Math.floor(x), f = x - i; const u = f * f * (3 - 2 * f);
  return lerp(rnd(i + semente * 101.3), rnd(i + 1 + semente * 101.3), u);
};
export const hex = (h: string): Vec3 => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
export const toHex = (c: Vec3) => '#' + c.map(x => Math.round(clamp(x) * 255).toString(16).padStart(2, '0')).join('');
export const mixHex = (a: string, b: string, t: number) => toHex(v3.lerp(hex(a), hex(b), t));
export const deg = Math.PI / 180;
/** ângulo (rad) normalizado para (-PI, PI] */
export const angNorm = (a: number) => { while (a > Math.PI) a -= 2 * Math.PI; while (a <= -Math.PI) a += 2 * Math.PI; return a; };

/** distância de Levenshtein — usada nas sugestões do validador */
export function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length; const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
export function maisParecido(nome: string, opcoes: string[]): string | null {
  let melhor: string | null = null, md = Infinity;
  for (const o of opcoes) { const d = levenshtein(nome.toLowerCase(), o.toLowerCase()); if (d < md) { md = d; melhor = o; } }
  return melhor;
}
