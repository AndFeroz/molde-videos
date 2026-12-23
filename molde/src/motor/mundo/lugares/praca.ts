// PRAÇA: largo calçado com chafariz no meio, igreja ao fundo, sobrados em volta, bancos, barracas de feira e postes.
import { montar, ret, sstep, ondas } from './base';
import type { Peca } from './base';

const altura = (x: number, z: number) => {
  const r = Math.max(Math.abs(x) - 30, Math.abs(z) - 32, 0);
  return 12 * sstep(8, 80, r) + 2.5 * ondas(x, z, 4) * sstep(10, 40, r);
};

const pecas: Peca[] = [
  ['fonte', 0, 0, 0, 'fonte'], ['igreja', 0, -32, 0, 'igreja'],
  // sobrados em volta (portas para a praça)
  ['casa-alta', -16, -22, 0], ['casa', -25, -22, 0], ['casa', 16, -22, 0], ['casa-alta', 25, -22, 0],
  ['casa', -22, -6, 90], ['casa-alta', -22, 4, 90], ['chale', -22, 14, 90],
  ['casa-alta', 22, -6, -90], ['casa', 22, 4, -90], ['casa', 22, 14, -90],
  // feira e mobiliário
  ['barraca', -9, -12, 15, 'barraca'], ['barraca', -5.5, -13.2, 5], ['barraca', 9, -12, -15],
  ['caixa', -10.4, -10.4, 10], ['caixa', -9.8, -10.2, 40], ['saco', -7.6, -10.6], ['barril', 10.6, -10.5], ['saco', 8, -10.4],
  ['banco', -6.5, 4.5, 140], ['banco', 6.5, 4.5, -140], ['banco', -6.5, -4.5, 40], ['banco', 6.5, -4.5, -40],
  ['poste', -12, 8], ['poste', 12, 8], ['poste', -12, -8], ['poste', 12, -8],
  ['arvore', -15, 22], ['arvore', 15, 22], ['arvore', -16, -14.5], ['arvore', 16, -14.5], ['arbusto', -8, 13], ['arbusto', 8.5, 13.4],
  ['carroca', -13, 14, 70], ['placa', 9, 16, -20],
  ['pinheiro', -42, -40], ['pinheiro', 44, -38], ['arvore', -40, 30], ['arvore', 42, 30],
];

export const praca = montar({
  nome: 'praca', descricao: 'praça calçada com chafariz, igreja ao fundo, feira e bancos',
  limites: [-28, -28, 28, 30], horaPadrao: 'tarde', altura,
  marcas: {
    centro: [0, 4], esquerda: [-4.5, 3], direita: [4.5, 3], frente: [0, 10], fundo: [0, -9.5],
    fonte: [0, 2.6], igreja: [0, -19.5], banco: [-5.2, 6], barraca: [-7.5, -9.4], poste: [11, 9.5], feira: [0, -10.5], 'roda-1': [-1.1, 8], 'roda-2': [1.1, 8], 'roda-3': [-2.0, 9.2], 'roda-4': [2.0, 9.2], 'roda-5': [-0.8, 6.7], 'roda-6': [0.9, 6.5], 'roda-7': [-2.3, 6.3], 'roda-8': [2.5, 6.3], santuario: [-0.8, -12.5], 'santuario-2': [0.9, -12.5], 'santuario-3': [2.4, -13.6],
  },
  caminhos: { volta: [[0, 4], [4, 0], [0, -4], [-4, 0], [0, 4]], entrada: [[0, 30], [0, 4]] },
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
