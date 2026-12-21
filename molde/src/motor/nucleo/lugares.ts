// Acesso aos lugares e objetos (dados puros) — usado por núcleo, câmera e checagens.
import { LUGARES, OBJETOS, HORAS } from '../mundo/catalogo';
import type { DadosObjeto, Lugar, PresetHora, Vec2, Vec3 } from './tipos';

export const lugar = (nome: string): Lugar => {
  const l = (LUGARES as Record<string, Lugar>)[nome];
  if (!l) throw new Error(`lugar inexistente: ${nome}`);
  return l;
};
export const objeto = (tipo: string): DadosObjeto => {
  const o = (OBJETOS as Record<string, DadosObjeto>)[tipo];
  if (!o) throw new Error(`objeto inexistente: ${tipo}`);
  return o;
};
export const hora = (nome: string): PresetHora => {
  const h = (HORAS as Record<string, PresetHora>)[nome];
  if (!h) throw new Error(`hora inexistente: ${nome}`);
  return h;
};
export const marca = (l: Lugar, nome: string): Vec2 => {
  const m = l.marcas[nome];
  if (!m) throw new Error(`marca "${nome}" não existe em ${l.nome}`);
  return m;
};
export const noChao = (l: Lugar, p: Vec2, dy = 0): Vec3 => [p[0], l.altura(p[0], p[1]) + dy, p[1]];
