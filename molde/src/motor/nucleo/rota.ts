// ROTA A PÉ: caminho entre duas marcas que contorna os colisores do lugar (grafo de visibilidade nos cantos
// inflados + Dijkstra). Puro e determinístico. Usado pelo compilar ao montar as caminhadas.
import type { Colisor, ColisorQualquer, Lugar, Vec2 } from './tipos';

const MARGEM = 0.45;   // meia-largura de uma pessoa + folga

function local(c: Colisor, p: Vec2): Vec2 {
  const g = -(c.giro ?? 0) * Math.PI / 180; const dx = p[0] - c.centro[0], dz = p[1] - c.centro[2];
  return [dx * Math.cos(g) - dz * Math.sin(g), dx * Math.sin(g) + dz * Math.cos(g)];
}
/** o ponto (no chão) está dentro do colisor inflado? */
function dentro(c: ColisorQualquer, p: Vec2, m: number): boolean {
  if (c.centro[1] - (c.tipo === 'caixa' ? c.meio[1] : c.altura / 2) > 1.2) return false;  // não toca o chão (telhado, placa alta)
  if (c.tipo === 'cilindro') return Math.hypot(p[0] - c.centro[0], p[1] - c.centro[2]) < c.raio + m;
  const q = local(c, p); return Math.abs(q[0]) < c.meio[0] + m && Math.abs(q[1]) < c.meio[2] + m;
}
function livre(cols: ColisorQualquer[], a: Vec2, b: Vec2, m: number): boolean {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.max(2, Math.ceil(d / 0.15));
  for (let k = 0; k <= n; k++) {
    const p: Vec2 = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
    for (const c of cols) if (dentro(c, p, m)) return false;
  }
  return true;
}
function cantos(c: ColisorQualquer, m: number): Vec2[] {
  if (c.tipo === 'cilindro') {
    const r = (c.raio + m) / Math.cos(Math.PI / 8) + 0.05;
    return Array.from({ length: 8 }, (_, k) => [c.centro[0] + Math.cos(k * Math.PI / 4) * r, c.centro[2] + Math.sin(k * Math.PI / 4) * r] as Vec2);
  }
  const g = (c.giro ?? 0) * Math.PI / 180; const hx = c.meio[0] + m + 0.08, hz = c.meio[2] + m + 0.08;
  return [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => {
    const x = sx * hx, z = sz * hz;
    return [c.centro[0] + x * Math.cos(g) - z * Math.sin(g), c.centro[2] + x * Math.sin(g) + z * Math.cos(g)] as Vec2;
  });
}

/** pontos de passagem de a até b (inclui a e b). Se não houver rota, devolve a linha reta. */
export function rotaAPe(L: Lugar, a: Vec2, b: Vec2): Vec2[] {
  // colisores em que o próprio ponto de partida/chegada está (porta encostada na casa) não bloqueiam
  const cols = L.colisores.filter(c => !dentro(c, a, 0.05) && !dentro(c, b, 0.05));
  let m = MARGEM;
  if (cols.some(c => dentro(c, a, m) || dentro(c, b, m))) m = 0.12;
  if (livre(cols, a, b, m)) return [a, b];
  const perto = cols.filter(c => {          // só colisores na região da caminhada
    const cx = c.centro[0], cz = c.centro[2]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return Math.hypot(cx - a[0], cz - a[1]) + Math.hypot(cx - b[0], cz - b[1]) < d + 30;
  });
  const nos: Vec2[] = [a, b, ...perto.flatMap(c => cantos(c, m)).filter(p => !cols.some(c => dentro(c, p, m - 0.01)))];
  const n = nos.length; const dist = new Array(n).fill(Infinity); const ant = new Array(n).fill(-1); const feito = new Array(n).fill(false);
  dist[0] = 0;
  for (;;) {
    let u = -1; for (let i = 0; i < n; i++) if (!feito[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || u === 1) break;
    feito[u] = true;
    for (let v = 0; v < n; v++) {
      if (feito[v]) continue;
      const w = Math.hypot(nos[v][0] - nos[u][0], nos[v][1] - nos[u][1]);
      if (dist[u] + w < dist[v] && livre(perto, nos[u], nos[v], m)) { dist[v] = dist[u] + w; ant[v] = u; }
    }
  }
  if (ant[1] < 0) return [a, b];
  const r: Vec2[] = []; for (let i = 1; i >= 0; i = ant[i]) r.unshift(nos[i]);
  return r;
}
