// BECO: rua de sobrados de tijolo (Londres antiga), de frente para a câmera. As janelas do andar de cima são de verdade:
// quem está em quarto-N fica 2,15 m acima da rua e aparece na janela; a vidraça (objeto) fecha e abre.
import { montar, ret, sstep } from './base';
import type { Peca } from './base';

const FRENTE = -3;
const altura = (x: number, z: number) => 2.15 * sstep(FRENTE - 0.35, FRENTE - 0.42, z) * sstep(FRENTE - 2.1, FRENTE - 2.0, z) * sstep(16, 15.9, Math.abs(x));

const pecas: Peca[] = [
  ...[-13.5, -9, -4.5, 0, 4.5, 9, 13.5].map(x => ['sobrado', x, FRENTE, 0] as Peca),
  ...[-13.5, -4.5, 4.5, 13.5].map(x => ['casa', x * 1.1, 32, 180] as Peca),
  ['poste', -6.75, -1.0], ['poste', 6.75, -1.0], ['poste', 9, 28], ['poste', -9, 28],
  ['barril', -7.6, -2.45], ['caixa', 7.6, -2.4, 12], ['caixa', 8.2, -2.3, -8], ['saco', -8.2, -2.4], ['barril', 12, -2.4],
];
const marcas: Record<string, [number, number]> = {
  centro: [0, 0.6], esquerda: [-2.4, 0.6], direita: [2.4, 0.6], frente: [0, 3.5], fundo: [-9, -1.6], longe: [11, -1.6],
};
([-4.5, 0, 4.5] as const).forEach((x, i) => {
  const n = i + 1;
  marcas[`quarto-${n}`] = [x, FRENTE - 0.85]; marcas[`vidro-${n}`] = [x, FRENTE - 0.15]; marcas[`mira-${n}`] = [x, FRENTE + 0.1];
  marcas[`atira-${n}`] = [x - 2.2, FRENTE + 1.0]; marcas[`olhar-${n}`] = [x, FRENTE + 1.75]; marcas[`porta-${n}`] = [x - 1.35, FRENTE + 0.75];
});

export const beco = montar({
  nome: 'beco', descricao: 'rua de sobrados de tijolo de frente para a câmera, com janelas de cima que abrem (Londres antiga)',
  limites: [-14, -8, 14, 16], horaPadrao: 'noite', altura, marcas,
  caminhos: { calcada: [[-12, -1.6], [12, -1.6]] },
  pecas,
  extras: {
    alturaTerreno: () => 0, pisoBase: 'pedra', terreno: 300,
    pisos: [
      { tipo: 'rua', pontos: ret(-60, -1, 60, 8) },
      { tipo: 'calcada', pontos: ret(-60, -3.2, 60, -1) },
      { tipo: 'calcada', pontos: ret(-60, 8, 60, 14) },
    ],
  },
});
