// OBJETOS do mundo (dados puros). Escala real: gente de 1,75 m, porta 2,1 m, casas 7–10 m.
// Origem local = base no chão (centro da pegada); eixo "de pé" = +Y; a frente (porta, rosto da placa) olha para +Z.
// pega/ponta em espaço local. Portáteis têm pega; ferramentas têm ponta (lâmina, chama, bico).
import type { DadosObjeto } from '../nucleo/tipos';

export const OBJETOS = {
  // ── portáteis: luz e fogo ──
  tocha: { descricao: 'tocha de madeira: cabo reto com a pega embaixo, trapo enrolado no alto e a chama saindo da ponta de cima', tamanho: [0.12, 0.75, 0.12], pega: [0, 0.22, 0], ponta: [0, 0.78, 0], portatil: true, luz: { cor: '#ffa64d', intensidade: 2, alcance: 6 } },
  lampiao: { descricao: 'lampião de querosene com alça em cima e vidro aceso', tamanho: [0.2, 0.36, 0.2], pega: [0, 0.35, 0], ponta: [0, 0.16, 0], portatil: true, luz: { cor: '#ffc27a', intensidade: 1.5, alcance: 7 } },
  gaiola: { descricao: "gaiola de mina com um canário amarelo no poleiro (alça em cima)", tamanho: [0.24, 0.36, 0.24], pega: [0, 0.38, 0], ponta: [0, 0.2, 0], portatil: true },
  "gaiola-caido": { descricao: "a mesma gaiola com o canário desmaiado deitado no fundo", tamanho: [0.24, 0.36, 0.24], pega: [0, 0.38, 0], ponta: [0, 0.05, 0], portatil: true },
  "gaiola-oxigenio": { descricao: "gaiola de resgate com tanquinho de oxigênio verde ao lado e o canário de pé", tamanho: [0.34, 0.36, 0.24], pega: [0, 0.38, 0], ponta: [0, 0.2, 0], portatil: true },
  // ── portáteis: ferramentas ──
  balde: { descricao: 'balde de madeira com aros de ferro e alça', tamanho: [0.32, 0.32, 0.32], pega: [0, 0.42, 0], ponta: [0, 0.3, 0], portatil: true },
  pa: { descricao: 'pá de cabo longo, lâmina embaixo', tamanho: [0.24, 1.3, 0.1], pega: [0, 0.82, 0], ponta: [0, 0.02, 0], portatil: true },
  forcado: { descricao: 'forcado de feno com três dentes para cima', tamanho: [0.26, 1.55, 0.06], pega: [0, 0.65, 0], ponta: [0, 1.55, 0], portatil: true },
  machado: { descricao: 'machado de lenhador, cabeça de ferro no alto', tamanho: [0.3, 0.85, 0.06], pega: [0, 0.16, 0], ponta: [0.16, 0.76, 0], portatil: true },
  martelo: { descricao: 'martelo de carpinteiro', tamanho: [0.13, 0.33, 0.04], pega: [0, 0.08, 0], ponta: [0.06, 0.3, 0], portatil: true },
  picareta: { descricao: 'picareta de mineiro', tamanho: [0.62, 0.9, 0.06], pega: [0, 0.2, 0], ponta: [0.31, 0.82, 0], portatil: true },
  mangueira: { descricao: 'mangueira enrolada com esguicho de latão', tamanho: [0.5, 0.14, 0.5], pega: [0.27, 0.07, 0], ponta: [0.36, 0.07, 0], portatil: true },
  sino: { descricao: 'sino de mão de latão com cabo de madeira', tamanho: [0.14, 0.24, 0.14], pega: [0, 0.2, 0], ponta: [0, 0.02, 0], portatil: true },
  // ── portáteis: pequenos (escala da mão) ──
  xicara: { descricao: 'xícara de café com pires', tamanho: [0.1, 0.07, 0.1], pega: [0.06, 0.04, 0], ponta: [0, 0.07, 0], portatil: true },
  caneca: { descricao: 'caneca grande de barro', tamanho: [0.11, 0.13, 0.11], pega: [0.075, 0.065, 0], ponta: [0, 0.13, 0], portatil: true },
  garrafa: { descricao: 'garrafa de vidro verde com rolha', tamanho: [0.08, 0.3, 0.08], pega: [0, 0.1, 0], ponta: [0, 0.3, 0], portatil: true },
  livro: { descricao: 'livro de capa vermelha, em pé', tamanho: [0.17, 0.24, 0.04], pega: [0, 0.12, 0], portatil: true },
  carta: { descricao: 'carta dobrada com selo de cera', tamanho: [0.15, 0.21, 0.006], pega: [0, 0.04, 0], portatil: true },
  multa: { descricao: 'papel de multa amarelo com carimbo vermelho', tamanho: [0.15, 0.24, 0.006], pega: [0, 0.04, 0], portatil: true },
  medalhao: { descricao: 'medalhão de ouro grande (30 cm) com fita azul, para entregar na mão e ler no celular', tamanho: [0.3, 0.44, 0.03], pega: [0, 0.4, 0], portatil: true },
  medalha: { descricao: 'medalha de ouro com fita azul', tamanho: [0.07, 0.11, 0.012], pega: [0, 0.1, 0], portatil: true },
  saco: { descricao: 'saco de estopa cheio, amarrado em cima', tamanho: [0.45, 0.62, 0.35], pega: [0, 0.6, 0], portatil: true },
  // ── peças de história (22/12): pessoa dentro de recipiente, animal, trem, queda d'água, cápsula, destaque ──
  'barril-aberto': { descricao: 'barril grande ABERTO (1,15 m): quem está na mesma marca aparece de peito para cima, DENTRO dele', tamanho: [1.0, 1.15, 1.0], portatil: false },
  'caixa-grande': { descricao: 'caixa de madeira grande ABERTA em cima (1,25 m) com a tampa encostada: quem está na mesma marca aparece de peito para cima, DENTRO dela', tamanho: [1.4, 1.25, 1.1], portatil: false },
  gato: { descricao: 'gato malhado sentado, rabo enrolado', tamanho: [0.3, 0.42, 0.45], portatil: false },
  'gato-fantasma': { descricao: 'gato fantasma branco-azulado com olhos em X e auréola (o gato "morto", sem chocar)', tamanho: [0.3, 0.62, 0.45], portatil: false },
  engenhoca: { descricao: 'engenhoca do gato: martelo armado sobre frasco de veneno, ligado a um átomo e a um mostrador metade verde, metade vermelho (0,75 m)', tamanho: [0.62, 0.75, 0.3], portatil: false },
  'engenhoca-disparada': { descricao: 'a engenhoca depois do disparo: martelo caído e frasco quebrado com poça (troque com a engenhoca na palavra da batida)', tamanho: [0.62, 0.75, 0.3], portatil: false },
  'lousa-atomo': { descricao: 'lousa verde em cavalete com um átomo desenhado e duas setas opostas (dois estados ao mesmo tempo), 1,75 m', tamanho: [1.1, 1.75, 0.4], portatil: false },
  trem: { descricao: 'locomotiva a vapor preta e vermelha com chaminé, cabine e vagão de carvão (9 m; para a fumaça use fx fumaca na mesma marca)', tamanho: [2.6, 3.8, 9], portatil: false },
  vagao: { descricao: 'vagão de carga de madeira vermelho com porta de correr aberta (7 m)', tamanho: [2.6, 3.4, 7], portatil: false },
  'queda-dagua': { descricao: 'paredão de rocha com cachoeira branca caindo (8 m de altura) e espuma na base', tamanho: [10, 8, 3], portatil: false },
  capsula: { descricao: 'cápsula de resgate de aço vermelha e branca em pé, com janelinha e argola em cima', tamanho: [0.62, 2.3, 0.62], portatil: false },
  'medalha-grande': { descricao: 'medalha de ouro GRANDE (45 cm) com fita azul, em pedestal de pedra: destaque de objeto pequeno', tamanho: [0.6, 1.1, 0.4], portatil: false },
  sonda: { descricao: 'torre de sondagem (perfuratriz) amarela com broca descendo no chão, 5 m', tamanho: [2.4, 5, 2.4], portatil: false },
  frasco: { descricao: 'frasco de laboratório de vidro com líquido laranja (cor do líquido visível)', tamanho: [0.1, 0.2, 0.1], pega: [0, 0.08, 0], ponta: [0, 0.2, 0], portatil: true },
  'cortina-fechada': { descricao: 'cortina vermelha fechada tapando uma janela de interior-casa (ponha em janela com desloca [0, -0.66] e alto 0.95)', tamanho: [1.35, 1.75, 0.1], portatil: false },
  'cortina-meia': { descricao: 'metade de uma cortina (0,7 m): use duas e feche/abra com move (arco 0, sobe = alto)', tamanho: [0.7, 1.75, 0.12], portatil: false },
  'janela-acesa': { descricao: 'janela com luz quente acesa (a única acesa na rua escura): ponha na parede com alto e giro', tamanho: [1.1, 1.3, 0.1], ponta: [0, 0.65, 0.5], portatil: false, luz: { cor: '#ffb45a', intensidade: 2.4, alcance: 9 } },
  'sino-navio': { descricao: 'sino GRANDE de latão pendurado (0,6 m); a origem é o eixo no alto: use em navio na marca sino com alto 2.3 e batida balanca', tamanho: [0.6, 0.7, 0.6], portatil: false },
  navio: { descricao: 'veleiro inteiro (casco, convés, mastros, cabine): peça do lugar navio', tamanho: [9.6, 14, 24.9], portatil: false },
  // ── peças de 23/12: guarda e raios, despertadora humana, dança de 1518 ──
  galao: { descricao: 'galão de metal azul de água com alça e uma gota branca pintada (0,42 m)', tamanho: [0.34, 0.46, 0.2], pega: [0, 0.45, 0], ponta: [0.12, 0.4, 0], portatil: true },
  camionete: { descricao: 'caminhonete antiga verde de guarda-parque (4,6 m), frente para +Z', tamanho: [1.9, 1.85, 4.6], portatil: false },
  'torre-vigia': { descricao: 'torre de vigia de incêndio de madeira (6,5 m) com cabine no alto', tamanho: [2.6, 6.5, 2.6], portatil: false },
  varal: { descricao: 'varal com dois postes e roupas penduradas (3,4 m)', tamanho: [3.4, 1.95, 0.2], portatil: false },
  zarabatana: { descricao: 'tubo comprido preto de soprar ervilhas (1,1 m), deitado ao longo de +Z; ponha com alto na altura da boca', tamanho: [0.07, 0.07, 1.1], portatil: false },
  tubo: { descricao: 'o mesmo tubo de soprar ervilhas, em pé, para levar na mão', tamanho: [0.07, 1.1, 0.07], pega: [0, 0.35, 0], ponta: [0, 1.1, 0], portatil: true },
  ervilha: { descricao: 'ervilha seca gigante de desenho (12 cm), para voar com move', tamanho: [0.13, 0.13, 0.13], portatil: false },
  despertador: { descricao: 'despertador antigo vermelho de duas campainhas (0,42 m, tamanho de desenho)', tamanho: [0.36, 0.46, 0.16], pega: [0, 0.44, 0], portatil: true },
  tambor: { descricao: 'tambor de mão antigo com faixas vermelhas', tamanho: [0.4, 0.34, 0.4], pega: [0, 0.34, 0], portatil: true },
  'sapatos-vermelhos': { descricao: 'par de sapatos vermelhos grandes pendurados por um cordão', tamanho: [0.36, 0.4, 0.3], pega: [0, 0.4, 0], portatil: true },
  palco: { descricao: 'palco de tábuas baixo (6,8 x 3,8 m, 0,5 m de altura) com bandeirinhas: peça do lugar mercado', tamanho: [6.8, 0.5, 3.8], portatil: false },
  // ── móveis e cenário pequeno ──
  'cesta-paes': { descricao: 'cesta de vime cheia de pães dourados, com alça', tamanho: [0.4, 0.4, 0.3], pega: [0, 0.4, 0], ponta: [0, 0.2, 0], portatil: true },
  balanca: { descricao: 'balança de pratos de latão com um pão num prato, segurada pela argola', tamanho: [0.4, 0.5, 0.1], pega: [0, 0.5, 0], ponta: [0, 0.2, 0], portatil: true },
  tronco: { descricao: 'tronco de madeira (stocks) com dois buracos para mãos e cabeça', tamanho: [1.6, 1.3, 0.3], portatil: false },
  caixa: { descricao: 'caixa de madeira com tábuas e travessas', tamanho: [0.6, 0.5, 0.6], portatil: false },
  barril: { descricao: 'barril de carvalho com aros de ferro', tamanho: [0.6, 0.85, 0.6], portatil: false },
  cadeira: { descricao: 'cadeira de madeira (assento a 0,45 m)', tamanho: [0.46, 0.92, 0.46], portatil: false },
  mesa: { descricao: 'mesa de madeira (tampo a 0,76 m)', tamanho: [1.5, 0.76, 0.85], portatil: false },
  banco: { descricao: 'banco de praça com encosto', tamanho: [1.7, 0.85, 0.55], portatil: false },
  estante: { descricao: 'estante com livros e potes', tamanho: [1.3, 2.0, 0.4], portatil: false },
  cama: { descricao: 'cama de madeira com colcha xadrez', tamanho: [1.2, 0.95, 2.1], portatil: false },
  lareira: { descricao: 'lareira de pedra com fogo baixo', tamanho: [1.8, 1.7, 0.7], portatil: false, luz: { cor: '#ff9a45', intensidade: 1.8, alcance: 8 } },
  tapete: { descricao: 'tapete oval', tamanho: [2.2, 0.02, 1.5], portatil: false },
  cerca: { descricao: 'trecho de cerca de madeira (3 m)', tamanho: [3, 1.1, 0.12], portatil: false },
  placa: { descricao: 'placa de madeira num poste', tamanho: [0.95, 1.9, 0.12], portatil: false },
  'fardo-feno': { descricao: 'fardo de feno amarrado', tamanho: [1.1, 0.5, 0.5], portatil: false },
  pedra: { descricao: 'pedra grande arredondada', tamanho: [1.3, 0.8, 1.1], portatil: false },
  ancora: { descricao: 'âncora de ferro encostada', tamanho: [0.9, 1.2, 0.3], portatil: false },
  poste: { descricao: 'poste de luz de ferro com lanterna', tamanho: [0.45, 3.8, 0.45], portatil: false, luz: { cor: '#ffd08a', intensidade: 1.4, alcance: 9 } },
  'poste-madeira': { descricao: 'poste de telégrafo de madeira', tamanho: [1.2, 6, 0.25], portatil: false },
  barraca: { descricao: 'barraca de feira com toldo listrado', tamanho: [2.6, 2.6, 1.6], portatil: false },
  // ── veículos ──
  carroca: { descricao: 'carroça de quatro rodas com tábuas laterais', tamanho: [1.7, 1.35, 3.2], portatil: false },
  'carrinho-mina': { descricao: 'vagonete de mina sobre trilhos, cheio de pedra', tamanho: [0.9, 1.05, 1.3], portatil: false },
  trilho: { descricao: 'trecho de trilho de mina (2 m)', tamanho: [1.1, 0.14, 2], portatil: false },
  barco: { descricao: 'bote a remo de madeira', tamanho: [1.5, 0.75, 4.2], portatil: false },
  veleiro: { descricao: 'barco de pesca a vela', tamanho: [2.8, 8, 8], portatil: false },
  // ── natureza ──
  arvore: { descricao: 'árvore de copa redonda', tamanho: [4.6, 7, 4.6], portatil: false },
  pinheiro: { descricao: 'pinheiro alto', tamanho: [3.2, 8.5, 3.2], portatil: false },
  arbusto: { descricao: 'arbusto redondo', tamanho: [1.5, 1.1, 1.5], portatil: false },
  // ── construções (porta olhando para +Z) ──
  casa: { descricao: 'casa de dois andares com telhado de duas águas e chaminé (7,2 m)', tamanho: [8, 7.2, 6.5], portatil: false },
  'casa-alta': { descricao: 'sobrado alto e estreito (9,8 m)', tamanho: [7, 9.8, 6.5], portatil: false },
  chale: { descricao: 'chalé térreo de madeira com varanda', tamanho: [7.5, 6, 7], portatil: false },
  igreja: { descricao: 'igreja branca com torre do sino e janelas altas (torre de 17 m)', tamanho: [10, 17, 20], portatil: false },
  celeiro: { descricao: 'celeiro vermelho de madeira', tamanho: [9, 8, 12], portatil: false },
  armazem: { descricao: 'armazém do porto de tijolo', tamanho: [12, 8, 10], portatil: false },
  poco: { descricao: 'poço de pedra com telhadinho e balde', tamanho: [1.7, 2.5, 1.7], portatil: false },
  fonte: { descricao: 'chafariz de pedra com água', tamanho: [3.6, 2.2, 3.6], portatil: false },
  'entrada-mina': { descricao: 'boca de mina com escoras de madeira e lampiões', tamanho: [4.4, 4.2, 2], portatil: false, luz: { cor: '#ffc27a', intensidade: 1.6, alcance: 9 } },
  escora: { descricao: 'pórtico de escora de mina', tamanho: [3.2, 3, 0.3], portatil: false },
  galpao: { descricao: 'galpão de tábuas com telhado de zinco', tamanho: [6, 4.2, 5], portatil: false },
} satisfies Record<string, DadosObjeto>;

export type NomeObjeto = keyof typeof OBJETOS;

/** formas de colisão por tipo (espaço local; [cx,cy,cz] centro e [mx,my,mz] meio). Tipos fora daqui: caixa do tamanho, se sólido. */
export type FormaColisor = { caixa: [number, number, number, number, number, number] } | { cil: [number, number, number, number] /* cy, raio, altura, (reservado) */ };
export const FORMAS_COLISOR: Partial<Record<NomeObjeto, FormaColisor[]>> = {
  // recipientes: sem colisor, para a pessoa poder ficar DENTRO
  'barril-aberto': [], 'caixa-grande': [],
  zarabatana: [], ervilha: [], palco: [], varal: [],
  sonda: [{ cil: [2.5, 0.9, 5, 0] }],
  'sino-navio': [], 'cortina-fechada': [], 'cortina-meia': [], 'janela-acesa': [],
  navio: [{ caixa: [0, 1.4, -11.4, 2.6, 1.4, 1.6] }, { caixa: [0, 6.5, -6, 0.22, 6.5, 0.22] }, { caixa: [0, 6.5, 7, 0.22, 6.5, 0.22] }, { caixa: [0, 7.6, -5.7, 3.4, 2.6, 0.12] }],
  arvore: [{ cil: [1.6, 0.35, 3.2, 0] }, { cil: [4.6, 2.1, 4.6, 0] }],
  pinheiro: [{ cil: [1.2, 0.3, 2.4, 0] }, { cil: [4.8, 1.5, 7, 0] }],
  arbusto: [{ cil: [0.5, 0.7, 1.0, 0] }],
  poste: [{ cil: [1.9, 0.2, 3.8, 0] }],
  'poste-madeira': [{ cil: [3, 0.18, 6, 0] }],
  igreja: [{ caixa: [0, 6, -1.5, 5, 6, 8.5] }, { caixa: [0, 8.5, 7.5, 2.4, 8.5, 2.4] }],
  'entrada-mina': [{ caixa: [-1.9, 2.1, 0, 0.3, 2.1, 1] }, { caixa: [1.9, 2.1, 0, 0.3, 2.1, 1] }, { caixa: [0, 3.9, 0, 2.2, 0.3, 1] }],
  escora: [{ caixa: [-1.45, 1.5, 0, 0.15, 1.5, 0.15] }, { caixa: [1.45, 1.5, 0, 0.15, 1.5, 0.15] }],
  veleiro: [{ caixa: [0, 0.8, 0, 1.4, 0.8, 4] }, { cil: [4.5, 0.12, 7, 0] }],
  fonte: [{ cil: [0.5, 1.8, 1.0, 0] }, { cil: [1.3, 0.35, 2.2, 0] }],
  poco: [{ cil: [1.25, 0.85, 2.5, 0] }],
  placa: [{ cil: [0.95, 0.12, 1.9, 0] }, { caixa: [0.12, 1.55, 0.06, 0.48, 0.22, 0.06] }],
};
/** tipos que não bloqueiam (baixos/finos demais para tapar a câmera) */
export const SEM_COLISOR = new Set<string>(['tapete', 'trilho']);
