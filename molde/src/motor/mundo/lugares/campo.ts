// CAMPO = geografia do Backfire. Vila embaixo (z > 0), faixa de terra sem combustível atrás das casas,
// trigo subindo o morro de z≈-1 até z≈-40, mato/arbustos até o topo (z≈-90), onde nasce o incêndio.
// A câmera padrão olha para -Z: vê a rua, as casas e, atrás delas, o campo subindo até o topo.
import type { Vec2 } from '../../nucleo/tipos';
import { montar, ondas, ret, sstep } from './base';
import type { Peca } from './base';

const altura = (x: number, z: number) => {
  const ax = Math.abs(x);
  let h = z >= -0.5 ? 0 : 20 * sstep(-0.5, -95, z);                    // morro: trigo + encosta de mato
  h += 7 * sstep(45, 90, ax) * sstep(0, -30, z);                       // ombros do morro dos lados
  h += 0.5 * ondas(x, z, 1) * sstep(-4, -40, z);                       // encosta não é lisa
  h += 9 * sstep(50, 120, z) + 2.5 * ondas(x, z, 3) * sstep(45, 90, z); // colinas atrás da vila (fundo do contraplano)
  h += 5 * sstep(58, 100, ax) * sstep(-5, 10, z);                      // colinas dos lados da vila
  return h;
};

const TRIGO: Vec2[] = [[-40, -1.2], [40, -1.2], [41.5, -20], [40, -40], [-40, -40], [-41.5, -20]];
const MATO: Vec2[] = [[-40, -40], [40, -40], [56, -52], [56, -94], [-56, -94], [-56, -52]];

const pecas: Peca[] = [
  // fileira norte da rua: fundos para o campo, portas para a rua (+Z)
  ['casa', -33, 6.25, 0, 'casa-1'], ['casa-alta', -22, 6.25, 0, 'casa-2'], ['chale', -11, 6.25, 0, 'casa-3'],
  ['casa', 0, 6.25, 0, 'casa-tom'], ['casa-alta', 11, 6.25, 0, 'casa-5'], ['casa', 22, 6.25, 0, 'casa-6'],
  // lado sul: igreja alta, duas casas, celeiro
  ['igreja', -30, 29.5, 180, 'igreja'], ['casa', 13, 24.75, 180, 'casa-7'], ['chale', 24, 25, 180, 'casa-8'],
  ['celeiro', 42, 8, -90, 'celeiro'],
  // praça da igreja
  ['poco', -38.5, 12.3], ['banco', -24.5, 18.6, 180], ['poste', -20, 11], ['poste', 6.5, 11], ['poste', 18, 19],
  // carroças e coisas na rua
  ['carroca', 8, 13.5, 90, 'carroca'], ['carroca', 37, 17.5, 80], ['fardo-feno', 33.5, 14.2, 10], ['fardo-feno', 34.8, 12.8, -20], ['fardo-feno', 33.9, 13.5, 85],
  ['barril', 2.9, 10.2], ['barril', 3.6, 10.4], ['caixa', -2.9, 10.2, 15], ['balde', -2.2, 10.6], ['pa', 4.4, 9.8],
  ['barril', -18.5, 10.1], ['caixa', 15.2, 10.2], ['caixa', 15.6, 10.4, 30], ['barraca', -27, 13, 0], ['placa', 47, 14.2, -90],
  // jardins e cercas
  ['arbusto', -6.2, 10.6], ['arbusto', 7.6, 10.3], ['arbusto', -15.6, 10.4], ['arbusto', 16.4, 10.5], ['arbusto', 26.6, 10.4],
  ['cerca', -36, -0.8], ['cerca', -33, -0.8], ['cerca', -27, -0.8], ['cerca', -24, -0.8], ['cerca', -15, -0.8], ['cerca', -12, -0.8],
  ['cerca', 9, -0.8], ['cerca', 12, -0.8], ['cerca', 18, -0.8], ['cerca', 21, -0.8], ['cerca', 27, -0.8], ['cerca', 30, -0.8], ['cerca', 36, -0.8],
  ['cerca', 2, 21], ['cerca', 5, 21], ['cerca', -3, 21],
  // árvores da vila
  ['arvore', -46, 8], ['arvore', -45, 24], ['arvore', -16, 34], ['arvore', -4, 31], ['arvore', 31, 33], ['arvore', 47, 29], ['arvore', 51, 4],
  ['arvore', -10, 41], ['arvore', 20, 42], ['pinheiro', -52, 18], ['pinheiro', 55, 18], ['pinheiro', 4, 38],
  // pinheiros e pedras no morro (fora do combustível ou espalhados)
  ['pinheiro', -50, -28], ['pinheiro', -53, -33], ['pinheiro', 50, -30], ['pinheiro', 53, -38], ['pinheiro', -60, -60], ['pinheiro', 61, -70],
  ['pinheiro', -45, -98], ['pinheiro', -25, -101], ['pinheiro', 8, -100], ['pinheiro', 30, -99], ['pinheiro', 46, -97],
  ['pedra', -22, -62, 20], ['pedra', 18, -74, 60], ['pedra', 34, -55.5, 0], ['pedra', -8, -84, 130], ['pedra', 44, 3, 30],
];

export const campo = montar({
  nome: 'campo', descricao: 'vila embaixo, campo de trigo subindo o morro e encosta de mato até o topo (Backfire)',
  limites: [-60, -96, 60, 45], horaPadrao: 'tarde', altura,
  marcas: {
    centro: [0, 14], esquerda: [-6, 14.5], direita: [5.5, 15.6], frente: [2, 19.5], fundo: [-5.5, 0.5],
    rua: [-4, 15.5], 'casa-tom': [0, 11.6], 'porta-tom': [0, 10.05], igreja: [-30, 17], praca: [-23, 15.3],
    carroca: [8, 16.3], trigo: [0, -3], 'campo-meio': [0, -20], 'borda-campo': [0, -38.5], colina: [0, -88],
    mirante: [33, -52], celeiro: [35.5, 9], aceiro: [2, -0.5],
    // beira do trigo no vão entre duas casas: a câmera recua sem parede e vê gente + campo + morro
    // dentro da beirada do trigo (a tocha encosta no trigo) e chão já queimado atrás do contrafogo
    'beira-trigo': [5.5, -0.65], queimado: [5.7, -8], 'atras-beira': [5.6, 0.35],
    // gente fugindo pela rua, em bando: fuga-N → longe-N (mesma distância, ninguém se atravessa)
    'trigo-lado': [2.4, -1.9], premio: [0.95, 14.2], 'povo-1': [-2.6, 13.3], 'povo-2': [2.4, 13.2], 'povo-3': [3.5, 14], 'povo-4': [-3.6, 14.1],
    'fuga-1': [-1, 14.2], 'fuga-2': [-2.3, 15.6], 'fuga-3': [0.4, 16.2], 'fuga-4': [-3.4, 14], 'longe-1': [6, 14.2], 'longe-2': [4.7, 15.6], 'longe-3': [7.4, 17.2], 'longe-4': [3.6, 14],
    beira: [5.5, -0.4], 'beira-esq': [3.8, 0.4], 'beira-dir': [7.2, 0.4], 'rua-tom': [3, 13.2],
  },
  caminhos: {
    rua: [[-50, 15], [50, 15]],
    'trilha-campo': [[0, 11.6], [5.5, 11], [5.5, 0], [5.5, -3], [5, -20], [3, -38.5], [0, -88]],
    descida: [[0, -88], [3, -38.5], [5, -20], [5.5, -3], [5.5, 0], [5.5, 11], [0, 14]],
  },
  pecas,
  combustiveis: [
    { nome: 'trigo', tipo: 'trigo', poligono: TRIGO, altura: 0.9 },
    { nome: 'mato', tipo: 'mato', poligono: MATO, altura: 0.6 },
  ],
  extras: {
    pisoBase: 'grama', terreno: 520,
    pisos: [
      { tipo: 'grama-seca', pontos: MATO },
      { tipo: 'campo', pontos: TRIGO },
      { tipo: 'terra', pontos: ret(-46, -1.4, 46, 3.2) },                         // aceiro: faixa de terra sem combustível
      { tipo: 'rua', pontos: [[-60, 15], [60, 15]], largura: 7 },
      { tipo: 'pedra', pontos: ret(-41, 11.2, -19, 19.2) },
      { tipo: 'terra', pontos: [[0, 9.4], [0, 11.8]], largura: 1.3 },
      { tipo: 'terra', pontos: [[5.5, 11.8], [5.5, 2.5]], largura: 1.6 },
      { tipo: 'terra', pontos: [[-16.5, 11.8], [-16.5, 2.5]], largura: 1.6 },
      { tipo: 'terra', pontos: [[38, 12], [40, 8], [36, 4]], largura: 3 },
      { tipo: 'terra', pontos: [[-30, 19], [-30, 21]], largura: 2.5 },
    ],
  },
});
