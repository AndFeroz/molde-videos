// PORTO: cais de pedra (z = 0), píer de madeira entrando no mar (-Z), barcos, armazém, barris e redes.
// Terra em y = 0 para z > 0 e no píer; fundo do mar a -3 m; água a -1 m (animada no render).
import { montar, ret, sstep, ondas } from './base';
import type { Peca } from './base';

const PIER = { x0: -2, x1: 2, z0: -26, z1: 0 };
const noPier = (x: number, z: number) => x >= PIER.x0 && x <= PIER.x1 && z >= PIER.z0 && z <= PIER.z1;
const altura = (x: number, z: number) => {
  if (z >= 0 || noPier(x, z)) return 9 * sstep(28, 80, z) + 2 * ondas(x, z, 7) * sstep(30, 60, z) + 6 * sstep(40, 90, Math.abs(x));
  return -3;
};

const pecas: Peca[] = [
  ['armazem', -14, 11, 0, 'armazem'], ['armazem', 15, 12, 0], ['casa-alta', 30, 13, -20], ['casa', -30, 12, 15],
  ['barco', -4.2, -9, 3, 'barco'], ['barco', 4.3, -17, -4], ['veleiro', 6, -7, 0, 'veleiro'], ['veleiro', -9, -22, 10],
  ['barril', -6, 3.2], ['barril', -5.3, 3.4], ['barril', -5.7, 4.1], ['caixa', 5.5, 3.1, 10], ['caixa', 6.2, 3.3, 35], ['caixa', 5.8, 3.2, 0, undefined, 1.2],
  ['ancora', 8.6, 4.5, -20], ['saco', -7.4, 3], ['saco', -8.1, 3.3], ['poste', -3.2, 1.2], ['poste', 3.2, 1.2], ['poste', 1.4, -24.5],
  ['barril', -1.3, -19.5], ['caixa', 1.3, -12, 20], ['balde', -1.4, -6.5], ['carroca', -17, 3.8, 85], ['banco', 12, 4, 180],
  ['placa', -2.8, 6.5, 30], ['arvore', -36, 24], ['arvore', 34, 26], ['pinheiro', -44, 30], ['pinheiro', 46, 34],
];

export const porto = montar({
  nome: 'porto', descricao: 'cais de pedra com píer de madeira, barcos, armazéns e mar',
  limites: [-25, -26, 25, 22], horaPadrao: 'manha', altura,
  marcas: {
    centro: [0, 3], esquerda: [-4.5, 2.2], direita: [4.5, 2.2], frente: [0, 8], fundo: [0, -14],
    cais: [0, -2], pier: [0, -10], barco: [-1.2, -9], veleiro: [1.2, -7], 'ponta-pier': [0, -24], pesca: [-3.3, -23], beira: [-0.9, -24], armazem: [-14, 5.2],
  },
  caminhos: { pier: [[0, 5], [0, -24]], cais: [[-20, 2], [20, 2]] },
  pecas,
  extras: {
    pisoBase: 'grama', terreno: 460,
    agua: { nivel: -1, poligono: [[-300, 0], [300, 0], [300, -400], [-300, -400]] },
    pisos: [
      { tipo: 'pedra', pontos: ret(-40, 0, 40, 6.5) },
      { tipo: 'cascalho', pontos: ret(-40, 6.5, 40, 20) },
      { tipo: 'madeira', pontos: ret(PIER.x0, PIER.z0, PIER.x1, PIER.z1) },
      { tipo: 'areia', pontos: ret(-300, -400, 300, -0.2) },
    ],
  },
});
