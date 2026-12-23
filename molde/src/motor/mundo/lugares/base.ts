// Ferramentas puras para montar um lugar: peças apoiadas no terreno, colisores automáticos, pisos pintados.
import type { ColisorQualquer, Combustivel, Lugar, ObjetoNoLugar, Vec2 } from '../../nucleo/tipos';
import { OBJETOS, FORMAS_COLISOR, SEM_COLISOR } from '../objetos';
import type { NomeObjeto } from '../objetos';

/** tipos de piso pintados no chão (o render escolhe cor e textura) */
export type TipoPiso = 'grama' | 'grama-seca' | 'terra' | 'rua' | 'pedra' | 'calcada' | 'areia' | 'campo' | 'cascalho' | 'madeira' | 'rocha';
/** polígono (sem largura) ou faixa ao longo de uma linha (com largura) */
export interface Piso { tipo: TipoPiso; pontos: Vec2[]; largura?: number }
/** sala (lugar interior): paredes, janelas e portas; desenhada com faces viradas para dentro (casa de boneca) */
export interface Sala { x0: number; z0: number; x1: number; z1: number; altura: number; janelas: { parede: 'n' | 's' | 'l' | 'o'; centro: number; largura: number; base: number; alto: number }[]; portas: { parede: 'n' | 's' | 'l' | 'o'; centro: number }[] }
/** dados extras do mundo (além do contrato): só o render e os testes usam */
export interface ExtrasMundo {
  /** chão desenhado, quando difere de altura() (andar de cima de uma casa: a pessoa sobe, o terreno não) */
  alturaTerreno?: (x: number, z: number) => number;
  /** piso de base (o resto do chão) */
  pisoBase: TipoPiso;
  pisos: Piso[];
  /** água (porto): nível e região */
  agua?: { nivel: number; poligono: Vec2[] };
  sala?: Sala;
  /** sem chão desenhado em volta (navio no mar): só as peças e a água */
  semTerreno?: boolean;
  /** paredões de rocha (mina): o terreno sobe, pintado de rocha acima desta inclinação */
  rochaInclinacao?: number;
  /** dimensão do terreno desenhado (m) em volta do centro dos limites */
  terreno?: number;
}
export type LugarMundo = Lugar & ExtrasMundo;

export type Peca = [tipo: NomeObjeto, x: number, z: number, giro?: number, id?: string, escala?: number];

const RAD = Math.PI / 180;
/** gira (lx, lz) por giro (graus, mesma convenção de rumo / rotation.y do three) */
export const girar = (lx: number, lz: number, giro: number): Vec2 => {
  const g = giro * RAD; return [lx * Math.cos(g) + lz * Math.sin(g), -lx * Math.sin(g) + lz * Math.cos(g)];
};

/** colisores de uma peça já posicionada. Caixa de colisor: giro = -giro do objeto (convenção de camera/geometria.ts). */
export function colisoresDaPeca(o: ObjetoNoLugar): ColisorQualquer[] {
  const d = (OBJETOS as Record<string, { tamanho: [number, number, number]; portatil: boolean }>)[o.tipo];
  if (!d || d.portatil || SEM_COLISOR.has(o.tipo)) return [];
  const s = o.escala ?? 1, g = o.giro ?? 0; const [px, py, pz] = o.pos;
  const nome = o.id ?? o.tipo;
  const formas = FORMAS_COLISOR[o.tipo as NomeObjeto];
  if (!formas) {
    if (d.tamanho[1] < 0.45) return [];
    return [caixaGirada(nome, px, py + d.tamanho[1] * s / 2, pz, d.tamanho[0] * s / 2, d.tamanho[1] * s / 2, d.tamanho[2] * s / 2, g)];
  }
  return formas.map(f => {
    if ('cil' in f) { const [cy, r, h] = f.cil; return { tipo: 'cilindro', centro: [px, py + cy * s, pz], raio: r * s, altura: h * s, nome }; }
    const [cx, cy, cz, mx, my, mz] = f.caixa; const [wx, wz] = girar(cx * s, cz * s, g);
    return caixaGirada(nome, px + wx, py + cy * s, pz + wz, mx * s, my * s, mz * s, g);
  });
}
function caixaGirada(nome: string, x: number, y: number, z: number, mx: number, my: number, mz: number, giro: number): ColisorQualquer {
  const q = ((Math.round(giro) % 360) + 360) % 360;
  if (q % 90 === 0) { const troca = q % 180 === 90; return { tipo: 'caixa', centro: [x, y, z], meio: troca ? [mz, my, mx] : [mx, my, mz], nome }; }
  return { tipo: 'caixa', centro: [x, y, z], meio: [mx, my, mz], giro: -giro, nome };
}

export interface DefLugar {
  nome: string; descricao: string; interior?: boolean;
  limites: [number, number, number, number];
  centro?: string; horaPadrao: string;
  altura: (x: number, z: number) => number;
  marcas: Record<string, Vec2>;
  caminhos?: Record<string, Vec2[]>;
  pecas: Peca[];
  colisores?: ColisorQualquer[];
  combustiveis?: Combustivel[];
  extras: ExtrasMundo;
}
/** barcos boiam (linha d'água); o resto apoia no terreno */
export const CALADO: Record<string, number> = { barco: 0.3, veleiro: 0.9 };
/** pegada real no chão (m) de tipos cuja caixa é maior que o que toca o solo (copa de árvore etc.) */
export const PEGADA: Record<string, [number, number]> = { arvore: [0.7, 0.7], pinheiro: [0.6, 0.6], poste: [0.4, 0.4], 'poste-madeira': [0.3, 0.3], placa: [0.15, 0.15], arbusto: [1.0, 1.0], veleiro: [2, 6] };
/** quanto a base afunda abaixo do ponto mais baixo da pegada (nada flutua) */
export const AFUNDA = 0.04;
/** menor altura do terreno sob a pegada (grade n×n) */
export function minPegada(altura: (x: number, z: number) => number, tipo: string, x: number, z: number, giro = 0, escala = 1, n = 5) {
  const d = (OBJETOS as Record<string, { tamanho: [number, number, number] }>)[tipo];
  const [w, dd] = PEGADA[tipo] ?? (d ? [d.tamanho[0], d.tamanho[2]] : [0.5, 0.5]);
  let m = Infinity;
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
    const [dx, dz] = girar((i / (n - 1) - 0.5) * w * escala, (k / (n - 1) - 0.5) * dd * escala, giro);
    m = Math.min(m, altura(x + dx, z + dz));
  }
  return m;
}
export function apoio(d: { altura: (x: number, z: number) => number; extras?: ExtrasMundo; agua?: ExtrasMundo['agua'] }, tipo: string, x: number, z: number, giro = 0, escala = 1) {
  const h = d.altura(x, z); const agua = d.agua ?? d.extras?.agua;
  if (agua && tipo in CALADO && h < agua.nivel) return agua.nivel - CALADO[tipo];
  return minPegada(d.altura, tipo, x, z, giro, escala) - AFUNDA;
}
/** monta o lugar: cada peça apoiada em altura(x,z), colisores automáticos + extras */
export function montar(d: DefLugar): LugarMundo {
  const objetos: ObjetoNoLugar[] = d.pecas.map(([tipo, x, z, giro, id, escala]) => {
    const o: ObjetoNoLugar = { tipo, pos: [x, apoio(d, tipo, x, z, giro ?? 0, escala ?? 1), z] };
    if (giro) o.giro = giro; if (id) o.id = id; if (escala && escala !== 1) o.escala = escala;
    return o;
  });
  const colisores = [...objetos.flatMap(colisoresDaPeca), ...(d.colisores ?? [])];
  return {
    nome: d.nome, descricao: d.descricao, interior: !!d.interior, limites: d.limites,
    marcas: d.marcas, caminhos: d.caminhos ?? {}, colisores, objetos, combustiveis: d.combustiveis ?? [],
    centro: d.centro ?? 'centro', horaPadrao: d.horaPadrao, altura: d.altura, ...d.extras,
  };
}

// ── ajudas de terreno (determinísticas) ──
export const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** ondulação suave (soma de senos) para morros de fundo */
export const ondas = (x: number, z: number, s = 0) =>
  Math.sin(x * 0.043 + s) * Math.cos(z * 0.037 + s * 1.7) * 0.6 + Math.sin(x * 0.091 + z * 0.07 + s * 2.3) * 0.4;
/** distância de um ponto a uma polilinha */
export function distLinha(p: Vec2, linha: Vec2[]): number {
  let m = Infinity;
  for (let i = 0; i < linha.length - 1; i++) {
    const [ax, az] = linha[i], [bx, bz] = linha[i + 1]; const dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - az) * dz) / (dx * dx + dz * dz || 1)));
    m = Math.min(m, Math.hypot(p[0] - ax - t * dx, p[1] - az - t * dz));
  }
  return m;
}
export const ret = (x0: number, z0: number, x1: number, z1: number): Vec2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
