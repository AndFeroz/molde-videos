import { LUGARES } from '../src/motor/mundo/catalogo';
import type { Lugar } from '../src/motor/nucleo/tipos';
import { dentroColisor } from '../src/motor/camera/geometria';
for (const L of Object.values(LUGARES as unknown as Record<string, Lugar>)) for (const [n, pts] of Object.entries(L.caminhos)) {
  const vistos = new Set<string>();
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1]; const k = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.25));
    for (let j = 0; j <= k; j++) { const x = ax + (bx - ax) * j / k, z = az + (bz - az) * j / k;
      for (const c of L.colisores) if (dentroColisor([x, L.altura(x, z) + 0.3, z], c, 0.2)) { const key = `${c.nome}@${c.centro[0].toFixed(1)},${c.centro[2].toFixed(1)}`; if (!vistos.has(key)) { vistos.add(key); console.log(L.nome, n, key, x.toFixed(1), z.toFixed(1)); } } } }
}
