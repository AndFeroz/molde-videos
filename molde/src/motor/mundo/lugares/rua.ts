// RUA: rua de paralelepípedo correndo ao longo de Z, sobrados dos dois lados (portas para a rua), calçadas e postes.
// A câmera padrão olha para -Z: perspectiva da rua sumindo no fundo.
import { montar, ret, sstep, ondas } from './base';
import type { Peca } from './base';

const altura = (x: number, z: number) => 8 * sstep(-70, -140, z) + 2 * ondas(x, z, 6) * sstep(-75, -120, z) + 6 * sstep(30, 70, Math.abs(x));

const TIPOS = ['casa', 'casa-alta', 'casa', 'chale', 'casa-alta', 'casa', 'casa-alta', 'casa'] as const;
const pecas: Peca[] = [];
// fileiras: frentes em x = ±6,5 (calçada de 2 m + rua de 9 m)
for (let i = 0; i < 8; i++) {
  const z = 20 - i * 9.2;
  pecas.push([TIPOS[i], -9.75, z, 90, i === 3 ? 'casa-porta' : undefined]);
  pecas.push([TIPOS[(i + 3) % 8], 9.75, z - 1.5, -90]);
}
pecas.push(
  // postes no meio-fio, coisas encostadas nas fachadas: a calçada (x = ±5) fica livre
  ['poste', -4.55, 12], ['poste', 4.55, 3], ['poste', -4.55, -10], ['poste', 4.55, -22], ['poste', -4.55, -34], ['poste', 4.55, -46],
  ['barril', -6.05, 6.5], ['barril', -6.05, 7.2], ['caixa', 6.1, 9, 20], ['caixa', 6.15, 8.2], ['banco', 6.15, -4, -90],
  ['carroca', 2.6, -14, 5, 'carroca'], ['placa', -6.2, 17.5, 90], ['arbusto', 6.1, 14], ['arbusto', -6.1, -18], ['saco', 5.9, 9.8],
  ['arvore', -14, -72], ['arvore', 12, -70], ['pinheiro', -6, -80], ['pinheiro', 8, -84], ['arvore', -2, -90],
);

export const rua = montar({
  nome: 'rua', descricao: 'rua de pedra entre sobrados, com calçadas e postes',
  limites: [-6, -60, 6, 30], horaPadrao: 'tarde', altura,
  marcas: {
    centro: [0, 0], esquerda: [-2.5, 0], direita: [2.5, 0], frente: [0, 9], fundo: [0, -14],
    'calcada-esq': [-5, 1], 'calcada-dir': [5, -1], porta: [-5.8, -7.6], esquina: [0, -50], poste: [4.4, 3.8], carroca: [0.4, -12],
    'velha-janela': [-5.1, -4.3], 'multidao-1': [-1.3, -1], 'multidao-2': [1.35, -1.2], 'multidao-3': [-2.6, -2.5], 'multidao-4': [0.05, -2.7], 'multidao-5': [2.7, -2.7], 'multidao-6': [-4.7, -5.4], 'multidao-7': [3.9, -4.4],
    // multidão indo embora: cada um para a sua calçada, sem se atravessar
    'partida-1': [-4.4, -8.5], 'partida-2': [4.6, -7.5], 'partida-3': [-3, -13], 'partida-4': [0.4, -16], 'partida-5': [1.9, -8.6], 'partida-6': [-4.4, -17], 'partida-7': [4.4, -17],
  },
  caminhos: { rua: [[0, 30], [0, -60]], 'calcada-esq': [[-5, 25], [-5, -55]], 'calcada-dir': [[5, 25], [5, -55]] },
  pecas,
  extras: {
    pisoBase: 'grama', terreno: 420,
    pisos: [
      { tipo: 'rua', pontos: ret(-4.5, -62, 4.5, 40) },
      { tipo: 'calcada', pontos: ret(-6.5, -62, -4.5, 40) },
      { tipo: 'calcada', pontos: ret(4.5, -62, 6.5, 40) },
      { tipo: 'terra', pontos: [[0, -62], [0, -75], [-3, -100]], largura: 4 },
    ],
  },
});
