// Dados do desenho (privados do módulo personagens): vão em EstadoPersonagem.desenho. Tudo em metros, no plano do
// cartão: origem = ponto entre os pés no chão, x = direita da TELA, y = cima.
import type { Vec3 } from '../nucleo/tipos';
export type P2 = [number, number];

export interface Desenho {
  v: 1;
  corpo: string; roupa: string | null; chapeu: string | null; cabelo: string | null;
  bigode: boolean; barba: boolean; oculos: boolean; pele: string;
  semente: number;
  HH: number; W: number;              // altura e largura da cabeça (m)
  lado: number; frente: number;       // para onde o corpo vira: lado = −1..1 (direita da tela), frente = 1 de frente, −1 de costas
  vira: number;                       // deslize do rosto para o lado (−1..1)
  giro: number;                       // rotação do corpo inteiro (queda)
  tronco: { base: P2; topo: P2; a: number; estica: number; barriga: number };
  cabeca: { c: P2; rot: number; dy: number };
  /** [0] = braço direito do personagem, [1] = esquerdo */
  bracos: { ombro: P2; cotovelo: P2; mao: P2; frente: boolean; fechada: number; prof: number }[];
  pernas: { quadril: P2; joelho: P2; pe: P2; ponta: P2; prof: number }[];
  rosto: { olhos: string; sobrancelhas: string; boca: string; piscada: number; abre: number; larg: number; olhar: P2; fala: boolean };
  extras: string[];
  t: number;
  chapeuRot: number;                  // balanço secundário do chapéu
  balanco: number;                    // balanço secundário da roupa (−1..1)
  segura: { mao: 0 | 1; objeto: string } | null;
  limites: [number, number, number, number];   // x0, y0, x1, y1
  esq3d?: Esqueleto3D;                // só no estilo 'blocos'
}
/** esqueleto antes da projeção, no espaço do corpo: [frente, direita do personagem, cima] em metros. Índice 0 = direita, 1 = esquerda */
export interface Esqueleto3D {
  quadril: Vec3; base: Vec3; queixo: Vec3; eixoCabeca: Vec3; cabGiro: number; olhar: Vec3; senta: number; estica: number;
  bracos: { ombro: Vec3; cotovelo: Vec3; mao: Vec3 }[]; pes: Vec3[];
}
