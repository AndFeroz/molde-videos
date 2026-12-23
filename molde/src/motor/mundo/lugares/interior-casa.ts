// INTERIOR DE CASA: sala-cozinha de 10 x 8 m, pé-direito 3,2 m, lareira, mesa com cadeiras, estante, cama e janelas.
// As paredes têm faces viradas para dentro: de fora (câmera recuada) somem, como casa de boneca.
import { montar, sstep } from './base';
import type { Peca, Sala } from './base';

const SALA: Sala = {
  x0: -5, z0: -4, x1: 5, z1: 4, altura: 3.2,
  janelas: [
    { parede: 'n', centro: -2, largura: 1.2, base: 1, alto: 1.4 }, { parede: 'n', centro: 2.4, largura: 1.2, base: 1, alto: 1.4 },
    { parede: 'l', centro: -1.5, largura: 1.1, base: 1, alto: 1.4 },
  ],
  portas: [{ parede: 'l', centro: 2, }],
};

const pecas: Peca[] = [
  ['lareira', -4.6, -0.6, 90, 'lareira'], ['mesa', 0.6, -0.6, 0, 'mesa'],
  ['cadeira', 4.2, 0.4, -90], ['cadeira', 2.25, -1.5, 0],
  ['estante', 3.2, -3.75, 0, 'estante'], ['cama', -3.4, -2.9, 90, 'cama'], ['tapete', 0.6, -0.4, 0],
  // lá fora (visto pelas janelas e no plano aberto)
  ['arvore', -11, -12], ['arvore', 12, -14], ['arvore', 15, 7], ['arvore', -15, 9], ['pinheiro', -4, -22], ['pinheiro', 22, -20], ['pinheiro', -24, -6],
  ['casa', -9, -34, 0], ['chale', 10, -36, 0], ['celeiro', 30, -10, -90], ['arbusto', -7, -6.5], ['arbusto', 7.5, -7], ['arbusto', 8, 5],
  ['cerca', -4.5, -8], ['cerca', -1.5, -8], ['cerca', 1.5, -8], ['cerca', 4.5, -8], ['poco', -9, 3],
  ['barril', 4.5, -3.2], ['caixa', 4.5, -2.4, 15], ['saco', 4.4, -1.5], ['balde', -3.8, 1.2], ['cadeira', -3.2, 1.8, 120],
];

export const interiorCasa = montar({
  nome: 'interior-casa', descricao: 'sala-cozinha de madeira com lareira, mesa, estante e janelas', interior: true,
  limites: [-4.8, -3.8, 4.8, 3.8], horaPadrao: 'tarde',
  altura: (x, z) => 0.62 * sstep(1.15, 1.0, Math.abs(x + 3.4)) * sstep(0.7, 0.5, Math.abs(z + 2.9)),   // em cima da cama
  marcas: {
    centro: [0.6, 1.3], esquerda: [-1.6, 1.4], direita: [2.6, 1.2], frente: [0.6, 3.2], fundo: [0.5, -2.8],
    mesa: [2.6, -0.6], lareira: [-3.4, 0.2], janela: [-2, -3.2], porta: [4.2, 2], cama: [-1.9, -2.2], 'na-cama': [-2.55, -2.9], 'na-cabeceira': [-3.6, -2.9], 'chao-cama': [-1.1, -2.0], 'ao-pe-da-cama': [-2.4, -1.15], estante: [3.2, -2.9],
    'fora-1': [-2.35, -5.6], 'fora-2': [-1.55, -5.9], 'fora-3': [-2.9, -6.8], 'fora-4': [-1.1, -7.1], 'junto-janela': [-1.0, -3.1], 'mesa-a': [0.02, -1.55], 'mesa-b': [1.18, -1.55], 'tampo-mesa': [0.6, -0.6], 'vidro-1': [-2.3, -4.75], 'vidro-2': [-1.65, -4.95], 'vidro-3': [-2.45, -7.3],
  },
  caminhos: { entrada: [[4.2, 2], [0.6, 1.3]] },
  pecas,
  extras: { alturaTerreno: () => 0, pisoBase: 'madeira', pisos: [], sala: SALA, terreno: 60 },
});
