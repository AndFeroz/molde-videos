// TELA DIVIDIDA: deriva do estado da cena um estado por lado (só o personagem/objeto daquele lado, câmera de frente para ele).
import type { Estado, Vec3 } from '../motor/nucleo/tipos';
import { objeto as getObjeto } from '../motor/nucleo/lugares';
import { ALTURA_BLOCOS } from './alturas';

export function ladoDividido(e: Estado, quem: string, lado: 0 | 1, idade: number): Estado | null {
  const obj = quem.startsWith('objeto:') ? e.objetos.find(o => o.id === quem.slice(7)) : undefined, p = obj ? undefined : e.personagens.find(x => x.id === quem);
  if (!obj && !p) return null;
  const pos = (obj ?? p!).pos, alt = obj ? (ALTURA_BLOCOS[obj.tipo] ?? getObjeto(obj.tipo).tamanho[1]) * obj.escala : p!.altura * 1.22;
  let dir: Vec3; // de frente: personagem pelo rumo; objeto pela frente (+Z) dele
  if (p) dir = [Math.sin(p.rumo), 0, Math.cos(p.rumo)]; else { const [x, y, z, w] = obj!.quat; dir = [2 * (x * z + w * y), 0, 1 - 2 * (x * x + y * y)]; }
  const fov = 30, dist = (alt * (alt > 5 ? 1.25 : obj ? 2.5 : 2.05)) / (2 * Math.tan(fov * Math.PI / 360)) * (1 - 0.05 * Math.min(1, idade / 2)), cy = pos[1] + alt * (alt > 5 ? 0.6 : 0.62);
  return {
    ...e, dissolve: 0, flash: 0, personagens: p ? [p] : [], objetos: e.objetos.filter(o => (obj ? o === obj : o.preso === quem)),
    camera: { ...e.camera, pos: [pos[0] + dir[0] * dist, cy - alt * 0.12, pos[2] + dir[2] * dist], alvo: [pos[0], cy, pos[2]], fov, rolagem: 0, dof: null },
    tremida: [lado ? -0.25 : 0.25, 0],   // leva o centro da imagem para o meio da metade
  };
}
