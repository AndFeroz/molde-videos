// VILA: casinhas em volta de um largo de grama com poço, caminhos de terra, horta, celeiro e árvores.
import { montar, ondas, ret, sstep } from './base';
import type { Peca } from './base';

const altura = (x: number, z: number) => {
  const r = Math.hypot(x, z * 0.9);
  return 0.35 * ondas(x, z, 2) * sstep(18, 40, r) + 10 * sstep(45, 110, r) + 3 * ondas(x * 0.7, z * 0.7, 5) * sstep(50, 90, r);
};

const pecas: Peca[] = [
  // casas em ferradura olhando para o largo
  ['casa', -14, -14, 20, 'casa-1'], ['chale', 0, -17, 0, 'casa-2'], ['casa-alta', 14, -14, -20, 'casa-3'],
  ['casa', -19, 2, 90, 'casa-4'], ['chale', 19, 2, -90, 'casa-5'], ['celeiro', 26, -24, -35, 'celeiro'],
  ['poco', 0, 0, 0, 'poco'],
  // cercas da horta e do pasto
  ['cerca', -9, 9.5], ['cerca', -6, 9.5], ['cerca', -3, 9.5], ['cerca', -10.5, 11, 90], ['cerca', -10.5, 14, 90],
  ['cerca', 6, 12], ['cerca', 9, 12], ['cerca', 12, 12],
  ['carroca', 9, -4, 25, 'carroca'], ['fardo-feno', 12.5, -6.5, 10], ['fardo-feno', 13, -5.2, 70], ['forcado', 11.5, -7.5],
  ['barril', -12.6, -8.6], ['barril', -11.9, -8.2], ['caixa', 6.6, -11.2, 20], ['caixa', 7.2, -10.6, 45], ['balde', 1.4, 1.3],
  ['banco', -5.5, -6.5, 30], ['placa', -8, 18, 15], ['arbusto', -8.5, -11], ['arbusto', 8.6, -12.6], ['arbusto', 5, -15.4], ['arbusto', -15.5, 8],
  ['arvore', -26, -6], ['arvore', -22, 14], ['arvore', 23, 13], ['arvore', 6, 24], ['arvore', -28, -28], ['arvore', 34, -8],
  ['arvore', -8.5, 30], ['pinheiro', -36, 8], ['pinheiro', 38, 18], ['pinheiro', 14, -36], ['pinheiro', -18, -34], ['pinheiro', 40, -30],
  ['pedra', 15, 20, 40], ['pedra', -30, 20, 10],
];

export const vila = montar({
  nome: 'vila', descricao: 'vila de casinhas em volta de um largo com poço, horta e celeiro',
  limites: [-40, -40, 40, 40], horaPadrao: 'manha', altura,
  marcas: {
    centro: [0, 3.5], esquerda: [-5, 3], direita: [5, 3], frente: [0, 9], fundo: [0, -10],
    poco: [0, 2.2], 'porta-casa': [0, -12.6], casa: [-1.5, -11], varal: [0.5, -11], celeiro: [22, -17], horta: [-6, 12.5], carroca: [7, -1.5], estrada: [-4, 20],
  },
  caminhos: { largo: [[-12, 0], [0, 3.5], [12, 0]], estrada: [[-4, 40], [-4, 18], [0, 6], [-2.6, 2.5], [-2.6, -2.5], [0, -6], [0, -12]] },
  pecas,
  extras: {
    pisoBase: 'grama', terreno: 420,
    pisos: [
      { tipo: 'terra', pontos: [[-4, 60], [-4, 18], [0, 6], [-2.6, 2.5], [-2.6, -2.5], [0, -6], [0, -13]], largura: 2.6 },
      { tipo: 'terra', pontos: [[-15, 1], [0, 4], [15, 1]], largura: 2 },
      { tipo: 'terra', pontos: [[0, 0], [10, -11], [20, -19]], largura: 1.8 },
      { tipo: 'campo', pontos: ret(-10, 10, -1, 16) },
      { tipo: 'cascalho', pontos: [[-3, -3], [3, -3], [3.5, 2.5], [-3.5, 2.5]] },
    ],
  },
});
