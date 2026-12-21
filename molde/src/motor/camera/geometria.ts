// Testes geométricos da câmera contra os colisores do lugar (puro).
import type { ColisorQualquer, Lugar, Vec3 } from '../nucleo/tipos';
import { v3 } from '../nucleo/util';

/** ponto dentro do colisor (com margem) */
export function dentroColisor(p: Vec3, c: ColisorQualquer, margem = 0.3): boolean {
  if (c.tipo === 'cilindro') {
    const dx = p[0] - c.centro[0], dz = p[2] - c.centro[2];
    return Math.hypot(dx, dz) < c.raio + margem && p[1] > c.centro[1] - c.altura / 2 - margem && p[1] < c.centro[1] + c.altura / 2 + margem;
  }
  const g = -(c.giro ?? 0) * Math.PI / 180; const dx = p[0] - c.centro[0], dz = p[2] - c.centro[2];
  const lx = dx * Math.cos(g) - dz * Math.sin(g), lz = dx * Math.sin(g) + dz * Math.cos(g), ly = p[1] - c.centro[1];
  return Math.abs(lx) < c.meio[0] + margem && Math.abs(ly) < c.meio[1] + margem && Math.abs(lz) < c.meio[2] + margem;
}

/** o segmento a→b cruza o colisor? devolve a fração (0..1) do primeiro toque ou null */
export function cruzaColisor(a: Vec3, b: Vec3, c: ColisorQualquer, margem = 0): number | null {
  if (c.tipo === 'cilindro') {
    // amostragem (cilindros são pequenos: árvores, postes)
    for (let k = 1; k < 24; k++) { const u = k / 24; if (dentroColisor(v3.lerp(a, b, u), c, margem)) return u; }
    return null;
  }
  const g = -(c.giro ?? 0) * Math.PI / 180;
  const loc = (p: Vec3): Vec3 => { const dx = p[0] - c.centro[0], dz = p[2] - c.centro[2]; return [dx * Math.cos(g) - dz * Math.sin(g), p[1] - c.centro[1], dx * Math.sin(g) + dz * Math.cos(g)]; };
  const A = loc(a), B = loc(b); const d = v3.sub(B, A);
  let t0 = 0, t1 = 1;
  for (let i = 0; i < 3; i++) {
    const m = c.meio[i] + margem;
    if (Math.abs(d[i]) < 1e-9) { if (A[i] < -m || A[i] > m) return null; continue; }
    let ta = (-m - A[i]) / d[i], tb = (m - A[i]) / d[i]; if (ta > tb) [ta, tb] = [tb, ta];
    t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return null;
  }
  return t0;
}

export interface Obstaculo { col: ColisorQualquer; quem?: string }

/** motivo pelo qual a câmera em `pos` não serve para ver `alvo` (null = ok) */
export function problemaCamera(L: Lugar, pos: Vec3, alvos: Vec3[], extras: Obstaculo[] = []): string | null {
  const chao = L.altura(pos[0], pos[2]);
  if (pos[1] < chao + 0.35) return 'câmera abaixo do chão';
  const cols = [...L.colisores.map(col => ({ col } as Obstaculo)), ...extras];
  for (const o of cols) if (dentroColisor(pos, o.col, 0.25)) return `câmera dentro de ${o.col.nome ?? o.quem ?? o.col.tipo}`;
  if (L.interior) { const [x0, z0, x1, z1] = L.limites; if (pos[0] < x0 || pos[0] > x1 || pos[2] < z0 || pos[2] > z1) return 'câmera fora do cômodo'; }
  for (const alvo of alvos) {
    const dist = v3.dist(pos, alvo);
    for (const o of cols) {
      const u = cruzaColisor(pos, alvo, o.col, 0.05);
      if (u != null && u * dist < dist - 0.6) return `foco tapado por ${o.col.nome ?? o.quem ?? o.col.tipo}`;
    }
    // terreno (morros) entre a câmera e o foco
    for (let k = 1; k < 20; k++) { const p = v3.lerp(pos, alvo, k / 20); if (p[1] < L.altura(p[0], p[2]) - 0.05) return 'foco tapado pelo terreno'; }
  }
  return null;
}

/** fração da ALTURA do quadro que a cabeça (centro c, altura hh em m) ocupa; null se fora do quadro ou atrás da câmera */
export function fracaoRosto(cam: { pos: Vec3; alvo: Vec3; fov: number; rolagem?: number }, c: Vec3, hh: number, aspecto = 9 / 16): number | null {
  const a = projetar(cam, [c[0], c[1] + hh / 2, c[2]], aspecto), b = projetar(cam, [c[0], c[1] - hh / 2, c[2]], aspecto);
  if (!a || !b) return null;
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
  if (cx < -0.1 || cx > 1.1 || cy < -0.1 || cy > 1.1) return null;
  return Math.hypot((b[0] - a[0]) * aspecto, b[1] - a[1]);
}

/** projeta um ponto do mundo na tela (0..1, y para baixo). null se atrás da câmera */
export function projetar(cam: { pos: Vec3; alvo: Vec3; fov: number; rolagem?: number }, p: Vec3, aspecto = 9 / 16): [number, number] | null {
  const f = v3.norm(v3.sub(cam.alvo, cam.pos));
  let r = v3.norm(v3.cross(f, [0, 1, 0])); let u = v3.cross(r, f);
  const rol = (cam.rolagem ?? 0) * Math.PI / 180;
  if (rol) { const c = Math.cos(rol), s = Math.sin(rol); const r2 = v3.add(v3.mul(r, c), v3.mul(u, s)); u = v3.add(v3.mul(u, c), v3.mul(r, -s)); r = r2; }
  const d = v3.sub(p, cam.pos); const z = v3.dot(d, f); if (z <= 0.05) return null;
  const th = Math.tan(cam.fov * Math.PI / 360);
  const x = v3.dot(d, r) / (z * th * aspecto), y = v3.dot(d, u) / (z * th);
  return [0.5 + x / 2, 0.5 - y / 2];
}
