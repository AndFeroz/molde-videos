// Contratos de RENDER (browser). Cada área exporta uma fábrica com estes tipos.
import type * as THREE from 'three';
import type { ContextoRender, Estado, EstadoObjeto, EstadoPersonagem, Plano, PlanoPersonagem, Vec3 } from './tipos';

/** motor/mundo: constrói o lugar inteiro (terreno, casas, cenário). atualizar() cuida do que muda (queimado, janelas acesas...) */
export interface ModuloLugar { grupo: THREE.Group; atualizar(e: Estado, plano: Plano): void; dispose(): void }
export type ConstruirLugar = (nome: string, plano: Plano, ctx: ContextoRender) => ModuloLugar;

/** motor/mundo: céu, sol, ambiente, neblina */
export interface ModuloAmbiente { grupo: THREE.Group; atualizar(e: Estado): void; dispose(): void }
export type CriarAmbiente = (cena: THREE.Scene, ctx: ContextoRender) => ModuloAmbiente;

/** motor/mundo: objeto do catálogo. Origem local = base (apoiado no chão), eixo "de pé" = +Y */
export interface ModuloObjeto { grupo: THREE.Object3D; atualizar(eo: EstadoObjeto, e: Estado): void; dispose(): void }
export type CriarObjeto = (tipo: string, ctx: ContextoRender) => ModuloObjeto;

/** motor/personagens: cartão 2D dentro do mundo 3D */
export interface ModuloPersonagem {
  grupo: THREE.Object3D; atualizar(ep: EstadoPersonagem, e: Estado): void; dispose(): void;
  /** deslocamento (mundo) do objeto segurado, quando a mão desenhada não fica onde o motor calculou (boneco de blocos) */
  ajusteMao?(ep: EstadoPersonagem): Vec3;
}
export type CriarPersonagem = (pp: PlanoPersonagem, ctx: ContextoRender) => ModuloPersonagem;

/** motor/efeitos: fogo, fumaça, partículas, clima */
export interface ModuloEfeitos { grupo: THREE.Group; atualizar(e: Estado, plano: Plano, camera: THREE.Camera): void; dispose(): void }
export type CriarEfeitos = (plano: Plano, ctx: ContextoRender) => ModuloEfeitos;

/** motor/efeitos/pos: ink → lente → bloom → tone map → grade → vinheta */
export interface Compositor { renderizar(cena: THREE.Scene, camera: THREE.PerspectiveCamera, e: Estado): void; dispose(): void }
export type CriarCompositor = (renderer: THREE.WebGLRenderer, ctx: ContextoRender) => Compositor;
