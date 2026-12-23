// NAVIO: convés de um veleiro em alto-mar. Convés em y = 0; o mar fica a -2,4 m em volta (sem terreno).
// O sino grande pende de um pórtico perto do mastro: o objeto 'sino-navio' entra pela história (para poder balançar).
import { montar } from './base';
import type { Peca } from './base';

const noConves = (x: number, z: number) => Math.abs(x) <= 4.8 && Math.abs(z) <= 13.3;
const BOTE = [-2.8, 3.6] as const;   // o bote é cenário: quem pisa nele fica no piso, a 0,52 m
const noBote = (x: number, z: number) => ((x - BOTE[0]) / 0.7) ** 2 + ((z - BOTE[1]) / 1.8) ** 2 <= 1;
const pecas: Peca[] = [
  ['navio', 0, 0, 0, 'navio'],
  ['barril', 3.7, -5.2], ['barril', 3.6, -4.4], ['caixa', 3.7, -6.2, 12], ['caixa', -3.7, -6.4, -8], ['caixa', -3.65, -5.6, 20, undefined, 0.8],
  ['saco', -3.6, -4.6], ['saco', 3.6, 6.6], ['barril', 3.6, 7.6], ['barril', -3.6, 8.6], ['caixa', 3.6, 9, 10], ['balde', -3.2, -1.2], ['ancora', 3.4, 10.6, 20],
];

export const navio = montar({
  nome: 'navio', descricao: 'convés de um veleiro em alto-mar, com mastros, velas, cabine e pórtico do sino',
  limites: [-4.2, -9, 4.2, 12], horaPadrao: 'manha',
  altura: (x, z) => (noBote(x, z) ? 0.52 : noConves(x, z) ? 0 : -7),
  marcas: {
    centro: [0, 0.4], esquerda: [-1.8, 0.4], direita: [1.9, 0.6], frente: [0, 4], fundo: [-1.6, -7],
    sino: [1.6, -2.6], 'sino-lado': [1.14, -2.36], 'sino-perto': [-0.6, -1.6], bote: [-2.8, 3.6], 'beira-bote': [-1.1, 3.0], amurada: [3.6, 1.6], barril: [2.9, -0.6], 'junto-barril': [1.85, -0.85], mastro: [-1, -5.2], cabine: [0, -8.8], popa: [0, 9],
  },
  caminhos: { conves: [[1.2, 10], [1.2, 1]] },
  pecas,
  extras: { pisoBase: 'madeira', terreno: 460, pisos: [], semTerreno: true, agua: { nivel: -2.4, poligono: [[-300, 300], [300, 300], [300, -300], [-300, -300]] } },
});
