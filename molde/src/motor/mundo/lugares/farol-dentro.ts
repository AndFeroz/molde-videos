// FAROL POR DENTRO: sala redonda de pedra (10 m), aberta para a câmera, com janela para o lago à esquerda do fundo.
// O desenho completo é o de blocos (mundo/blocos/cenario.ts); sem personagem em blocos sai como sala simples.
import { montar } from './base';

export const farolDentro = montar({
  nome: 'farol-dentro', descricao: 'sala redonda do farol velho, com janela grande para o lago, escada e lampião de teto', interior: true,
  limites: [-4.6, -4.4, 4.6, 7.5], horaPadrao: 'noite', altura: () => 0,
  marcas: { centro: [0, 0.6], esquerda: [-2, 1], direita: [2, 1], frente: [0, 2.8], fundo: [0.4, -2.6], gaiola: [1.6, -1.8], janela: [-1.7, -3.2], porta: [3.6, 0.2] },
  caminhos: { entrada: [[3.6, 0.2], [0, 0.6]] },
  pecas: [['barril', -3.9, -1.6], ['caixa', -4, 0.6, 15], ['barril', -3.6, -0.7, 20], ['saco', 3.9, -0.9], ['caixa', 3.9, 2.4, -10], ['balde', 3.4, 2.9], ['ancora', 4, 1.4, -70], ['saco', 4.2, -2.2], ['saco', -4.1, 2.9], ['saco', -4, 2.2]],
  extras: { pisoBase: 'madeira', pisos: [], terreno: 460, agua: { nivel: -2.4, poligono: [[-300, -300], [300, -300], [300, 300], [-300, 300]] }, sala: { x0: -5, z0: -4.8, x1: 5, z1: 5, altura: 6, janelas: [{ parede: 'n', centro: -1.7, largura: 2.4, base: 1.1, alto: 2.4 }], portas: [{ parede: 'l', centro: 0.2 }] } },
});
