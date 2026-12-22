// MERCADO: a mesma praça antiga sem chafariz, com um palco de tábuas (0,5 m) no meio, barracas e carroças.
// O chão sobe 0,5 m embaixo do palco: quem está nas marcas palco-N pisa nas tábuas.
import { montar, ret, sstep, ondas } from './base';
import type { Peca } from './base';

const altura = (x: number, z: number) => {
  const r = Math.max(Math.abs(x) - 30, Math.abs(z) - 32, 0);
  const palco = sstep(3.38, 3.28, Math.abs(x)) * sstep(1.88, 1.78, Math.abs(z + 2.3));
  return 0.5 * palco + 12 * sstep(8, 80, r) + 2.5 * ondas(x, z, 4) * sstep(10, 40, r);
};

const pecas: Peca[] = [
  ['palco', 0, -2.3, 0, 'palco'], ['igreja', 0, -32, 0, 'igreja'],
  // sobrados em volta (portas para a praça)
  ['casa-alta', -16, -22, 0], ['casa', -25, -22, 0], ['casa', 16, -22, 0], ['casa-alta', 25, -22, 0],
  ['casa', -22, -6, 90], ['casa-alta', -22, 4, 90], ['chale', -22, 14, 90],
  ['casa-alta', 22, -6, -90], ['casa', 22, 4, -90], ['casa', 22, 14, -90],
  // feira e mobiliário
  ['barraca', -9, -12, 15, 'barraca'], ['barraca', -5.5, -13.2, 5], ['barraca', 9, -12, -15],
  ['caixa', -10.4, -10.4, 10], ['caixa', -9.8, -10.2, 40], ['saco', -7.6, -10.6], ['barril', 10.6, -10.5], ['saco', 8, -10.4],
  ['barril', -4.6, -3.4], ['barril', -5.1, -2.8], ['cesta-paes', 4.6, -3.2], ['caixa', 5.0, -2.8, 20], ['fardo-feno', 6.2, -4, 20],
  ['arvore', -15, 22], ['arvore', 15, 22], ['arvore', -16, -14.5], ['arvore', 16, -14.5], ['arbusto', -3, 12], ['arbusto', 3.5, 12.4],
  ['carroca', -13, 14, 70], ['placa', 9, 16, -20],
  ['pinheiro', -42, -40], ['pinheiro', 44, -38], ['arvore', -40, 30], ['arvore', 42, 30],
];

export const mercado = montar({
  nome: 'mercado', descricao: 'praça de mercado antiga com palco de tábuas, barracas e igreja ao fundo',
  limites: [-28, -28, 28, 30], horaPadrao: 'tarde', altura,
  marcas: {
    centro: [0, 3.2], esquerda: [-2.6, 2.6], direita: [2.6, 2.6], frente: [0, 7], fundo: [0, -8.5], igreja: [0, -19.5], barraca: [-7.5, -9.4],
    'palco-1': [-2.4, -1.3], 'palco-2': [-0.8, -1.5], 'palco-3': [0.8, -1.3], 'palco-4': [2.4, -1.5], 'palco-5': [-1.6, -3.0], 'palco-6': [0.1, -3.1], 'palco-7': [1.8, -3.0],
    'chao-1': [-3.4, 0.9], 'chao-2': [-1.7, 1.2], 'chao-3': [1.7, 1.2], 'chao-4': [3.4, 0.9], musico: [-4.4, -0.6], 'musico-2': [4.4, -0.6],
  },
  caminhos: { entrada: [[0, 30], [0, 4]] },
  pecas,
  extras: {
    pisoBase: 'grama', terreno: 420,
    pisos: [
      { tipo: 'pedra', pontos: ret(-19, -26, 19, 20) },
      { tipo: 'calcada', pontos: [[0, -26], [0, 40]], largura: 6 },
      { tipo: 'calcada', pontos: [[-40, 0], [40, 0]], largura: 5 },
    ],
  },
});
