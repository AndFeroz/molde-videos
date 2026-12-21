// MINA: cânion de rocha ocre, boca da mina no paredão (z ≈ -18), trilhos saindo dela, vagonetes, galpão e lampiões.
import { montar, ret, sstep, ondas } from './base';
import type { Peca } from './base';

const altura = (x: number, z: number) =>
  14 * sstep(-16.5, -24, z) + 16 * sstep(13, 30, Math.abs(x)) + 1.2 * ondas(x * 2, z * 2, 8) * sstep(12, 20, Math.abs(x) + Math.max(0, -z - 10)) + 6 * sstep(40, 90, z);

const pecas: Peca[] = [
  ['entrada-mina', 0, -16.9, 0, 'entrada'],
  ['escora', 0, -13.5], ['escora', 0, -9.8],
  ['galpao', 8.5, 2, -90, 'galpao'],
  ['carrinho-mina', 0, -5, 0, 'carrinho'], ['carrinho-mina', 0, 5.5, 0],
  ['caixa', -3.4, -4.5, 20], ['caixa', -3.9, -3.8], ['barril', 3.2, -8.5], ['barril', 3.6, -7.9],
  ['pedra', -6.5, -11, 20], ['pedra', 6.5, -14, 80, undefined, 1.4], ['pedra', -8.5, 4, 0, undefined, 1.6], ['pedra', -5, 12, 50],
  ['poste-madeira', -4, -1], ['placa', -3, 9, 25], ['carroca', -7, -3, 15], ['saco', 4.6, -2.2], ['saco', 5.1, -1.8],
  ['pinheiro', -18, 24], ['pinheiro', 16, 26], ['pinheiro', -24, 34], ['arbusto', 11, 14], ['arbusto', -11, 18],
];
for (let z = -16; z <= 18; z += 2) pecas.push(['trilho', 0, z]);

export const mina = montar({
  nome: 'mina', descricao: 'cânion de rocha com a boca da mina, trilhos, vagonetes e galpão',
  limites: [-12, -15, 12, 22], horaPadrao: 'tarde', altura,
  marcas: {
    centro: [0, 0], esquerda: [-3, 0.5], direita: [3, 0.5], frente: [0, 8], fundo: [0, -12],
    entrada: [0, -15], trilho: [0, 2], carrinho: [1.6, -5], galpao: [4.6, 3], pedras: [-4.5, -9],
  },
  caminhos: { trilho: [[0.9, 18], [0.9, -15]] },
  pecas,
  extras: {
    pisoBase: 'rocha', terreno: 400, rochaInclinacao: 0.35,
    pisos: [
      { tipo: 'cascalho', pontos: ret(-11, -18, 11, 30) },
      { tipo: 'terra', pontos: [[0, -17], [0, 40]], largura: 3.2 },
      { tipo: 'grama-seca', pontos: ret(-60, 22, 60, 120) },
    ],
  },
});
