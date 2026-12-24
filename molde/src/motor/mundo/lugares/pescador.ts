// LUGARES DA SÉRIE DO PESCADOR (partes 2 a 6). O desenho completo é o de blocos (mundo/blocos/lugares-pescador.ts);
// aqui ficam só marcas, alturas e colisores. Sem personagem em blocos saem como cenário simples.
import { montar, sstep } from './base';

/** morro do farol: chão plano de 13 m de raio cercado de lago; torre no fundo e a porta em `porta` (ponha porta-ferro em cima) */
export const farolFora = montar({
  nome: 'farol-fora', descricao: 'alto do morro do farol velho, com a torre listrada, trilha de terra e o lago em volta', limites: [-13, -13, 13, 13], horaPadrao: 'tarde',
  altura: (x, z) => -7 * sstep(13.5, 18, Math.hypot(x, z)),
  marcas: { centro: [0, 4], esquerda: [-2.2, 4], direita: [2.2, 4], frente: [0, 7], fundo: [-5, -4], porta: [0, 1.2], beira: [9, 3] },
  caminhos: { trilha: [[0, 9], [0, 3]] },
  pecas: [['pedra', -7, -5, 20], ['pedra', 8.5, -4, 70], ['arbusto', -4.6, -1.6], ['arbusto', 4.8, -2], ['arbusto', 9.5, -7], ['cerca', -8.5, 1, 90], ['cerca', -8.5, 4.1, 90], ['cerca', 9.6, 1, 90], ['cerca', 9.6, 4.1, 90], ['barril', 3.4, 0.2], ['caixa', 4.2, 0.5, 20], ['pinheiro', -10, -7]],
  extras: { pisoBase: 'grama', terreno: 300, pisos: [], agua: { nivel: -4.5, poligono: [[-300, -300], [300, -300], [300, 300], [-300, 300]] } },
});

/** fundo do lago: areia, algas, pedras e as estacas do píer; quem nada usa `nivel` */
export const fundoLago = montar({
  nome: 'fundo-lago', descricao: 'debaixo d\'água, no fundo do lago, com areia, algas, bolhas, raios de luz e as estacas do píer', limites: [-14, -16, 14, 12], horaPadrao: 'tarde', altura: () => 0,
  marcas: { centro: [0, 2], esquerda: [-2.5, 2], direita: [2.5, 2], frente: [0, 5], fundo: [0, -5], ancora: [2.2, 1], pier: [-6, -3] },
  caminhos: { corrente: [[-4, 2], [4, 2]] },
  pecas: [['pedra', -7.5, -4, 20], ['pedra', 7, -5, 60], ['pedra', 8.6, -3, 10], ['pedra', -9.4, 1, 80], ['barril', -5.6, -6.4], ['caixa', 5.2, -7.5, 30], ['pedra', 3.4, -9, 0], ['pedra', -2.8, -10, 45], ['barril', 9.8, 1.2], ['pedra', 10.4, 3, 30], ['saco', -4.4, -7.2]],
  extras: { pisoBase: 'areia', terreno: 90, pisos: [] },
});

/** dentro da boca do Bocarra: a língua é o chão, a garganta é o fundo e os dentes ficam do lado da câmera */
export const bocaBocarra = montar({
  nome: 'boca-bocarra', descricao: 'dentro da boca do Bocarra: língua, céu da boca, garganta escura e dentes na frente', limites: [-6, -9, 6, 9], horaPadrao: 'noite', altura: () => 0,
  marcas: { centro: [0, 1], esquerda: [-1.8, 1], direita: [1.8, 1], frente: [0, 2.8], fundo: [0, -4], barco: [0.6, -1.2] },
  caminhos: { lingua: [[0, 2.5], [0, 0]] },
  pecas: [['barril', -4.8, -1.4], ['caixa', 4.7, -2, 20], ['barril', 4.4, -5.6], ['caixa', -4.3, -4.6, 40], ['saco', -4.6, 0.4], ['saco', 4.9, 0.2], ['balde', 3.9, -3.4], ['ancora', -4.9, -6.5, 30], ['balde', -3.8, -2.6], ['caixa', -5, -7.6, 0]],
  extras: { pisoBase: 'rocha', terreno: 40, pisos: [] },
});

/** quarto do capitão, aberto para a câmera: cama no fundo à direita, janela no fundo à esquerda, porta à esquerda */
export const quartoCapitao = montar({
  nome: 'quarto-capitao', descricao: 'quarto do capitão Brasa: cama grande, janela aberta para a noite, retrato dele mesmo e baú', interior: true, limites: [-4.2, -3.6, 4.2, 8], horaPadrao: 'noite', altura: () => 0,
  marcas: { centro: [0, 1], esquerda: [-1.8, 1], direita: [1.8, 1], frente: [0, 3], fundo: [0, -0.6], janela: [-1.9, -2.6], porta: [-3.4, 0.6] },
  caminhos: { sala: [[-3, 1.2], [0, 1.5]] },
  pecas: [['cama', 1.8, -2, 90, 'cama'], ['barril', 3.7, 2], ['caixa', -3.6, -2.6, 10], ['caixa', 3.7, 1.1, 5], ['saco', 3.7, 3], ['balde', -3.7, 2.3], ['saco', -3.7, 3.2], ['tapete', 0, 1.6], ['ancora', -3.8, 4.2, 60], ['barril', 3.8, 4.1]],
  extras: { pisoBase: 'madeira', pisos: [], terreno: 60, sala: { x0: -4.4, z0: -3.8, x1: 4.4, z1: 5, altura: 4.4, janelas: [{ parede: 'n', centro: -1.9, largura: 1.8, base: 1.2, alto: 1.7 }], portas: [{ parede: 'o', centro: 0.6 }] } },
});
