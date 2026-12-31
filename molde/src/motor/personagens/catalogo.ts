// CATÁLOGO DE PERSONAGENS (dono: motor/personagens). Dados puros: rodam no Node.
// Contrato com o núcleo: os NOMES (chaves) destes objetos viram tipos da história.
// EXPRESSOES[x].familia é usada pelo compilar para as reações automáticas (troca dentro da mesma família).
// Personagem novo = combinação de dados (corpo + roupa + chapéu + cabelo + bigode/barba/óculos + pele).

// ───────────────────────── Corpos ─────────────────────────
/** proporções em alturas de cabeça (HH). Medido na referência: adulto 3,5 HH (cabeça 1 : tronco 1,1 : pernas 1,4). */
export interface DadosCorpo {
  altura: number;        // m (sola até o topo da cabeça)
  tronco: number;        // queixo → base do tronco, em HH
  pernas: number;        // base do tronco → sola, em HH
  largura: number;       // largura do tronco ÷ largura da cabeça (W)
  barriga: number;       // 0 = feijão normal; 1 = barrigão
  curva: number;         // corcunda do idoso (rad de inclinação para frente)
  cabeca: number;        // escala da cabeça (criança: cabeça grande para o corpo)
  passo: number;         // comprimento do passo andando ÷ altura
  ritmo: number;         // velocidade de reação (idoso mais lento)
}
export const CORPOS = {
  adulto: { altura: 1.75, tronco: 1.1, pernas: 1.4, largura: 0.8, barriga: 0, curva: 0, cabeca: 1, passo: 0.32, ritmo: 1 },
  crianca: { altura: 1.15, tronco: 0.85, pernas: 1.0, largura: 0.72, barriga: 0, curva: 0, cabeca: 1, passo: 0.34, ritmo: 1.1 },
  idoso: { altura: 1.66, tronco: 1.1, pernas: 1.3, largura: 0.82, barriga: 0.25, curva: 0.12, cabeca: 1, passo: 0.26, ritmo: 0.8 },
  gordo: { altura: 1.72, tronco: 1.2, pernas: 1.25, largura: 1.05, barriga: 1, curva: 0, cabeca: 1, passo: 0.28, ritmo: 0.9 },
  'magro-alto': { altura: 1.92, tronco: 1.2, pernas: 1.6, largura: 0.62, barriga: 0, curva: 0.03, cabeca: 1, passo: 0.34, ritmo: 1 },
  forte: { altura: 1.82, tronco: 1.15, pernas: 1.35, largura: 1.0, barriga: 0.2, curva: 0, cabeca: 0.95, passo: 0.32, ritmo: 1 },
} satisfies Record<string, DadosCorpo>;

// ───────────────────────── Guarda-roupa ─────────────────────────
/** tipo = molde do desenho; cor = tecido principal; calca/sapato = traços das pernas e pés; detalhes desenhados por cima */
export interface DadosRoupa {
  tipo: 'camisa' | 'camiseta' | 'macacao' | 'terno' | 'vestido' | 'casaco' | 'uniforme' | 'jaleco' | 'avental' | 'marinheiro' | 'bombeiro' | 'listrado' | 'batina';
  cor: string; calca: string; sapato: string;
  segunda?: string;       // cor secundária (camisa sob o macacão, lapela, gola, faixa...)
  xadrez?: string;        // cor das linhas do xadrez
  faixa?: string;         // faixa diagonal (prefeito)
  gravata?: string;
  botoes?: string;
  cinto?: string;
  listras?: string;
  descricao: string;
}
export const ROUPAS = {
  'macacao-azul': { tipo: 'macacao', cor: '#3f6fc0', segunda: '#e9e2cf', calca: '#3f6fc0', sapato: '#5a3b2a', botoes: '#e8c45a', descricao: 'fazendeiro: macacão jeans sobre camisa clara' },
  'macacao-verde': { tipo: 'macacao', cor: '#4d8a4a', segunda: '#d94a3a', xadrez: '#7a1f1f', calca: '#4d8a4a', sapato: '#4a3020', botoes: '#e8c45a', descricao: 'macacão verde sobre camisa xadrez' },
  'xadrez-vermelho': { tipo: 'camisa', cor: '#d6453b', xadrez: '#7b1d22', calca: '#3d5a8f', sapato: '#5a3b2a', botoes: '#f1e6d8', descricao: 'camisa xadrez vermelha e calça jeans' },
  'xadrez-verde': { tipo: 'camisa', cor: '#4f9a52', xadrez: '#1f4d2a', calca: '#6b5233', sapato: '#3a2a1e', botoes: '#f1e6d8', descricao: 'camisa xadrez verde' },
  'xadrez-azul': { tipo: 'camisa', cor: '#4a7fd0', xadrez: '#1d3a72', calca: '#4a4a52', sapato: '#2e2a2a', botoes: '#f1e6d8', descricao: 'camisa xadrez azul' },
  'camisa-branca': { tipo: 'camisa', cor: '#f3f1ea', calca: '#3b4252', sapato: '#2b2326', botoes: '#b9bcc4', descricao: 'camisa branca social' },
  'camisa-azul': { tipo: 'camisa', cor: '#6fa3e0', calca: '#3b4252', sapato: '#2b2326', botoes: '#f3f1ea', descricao: 'camisa azul clara' },
  'camisa-amarela': { tipo: 'camisa', cor: '#f2c53d', calca: '#5b4a3a', sapato: '#3a2a1e', botoes: '#fff4cc', descricao: 'camisa amarela' },
  'camiseta-vermelha': { tipo: 'camiseta', cor: '#e2453c', calca: '#3b5b9a', sapato: '#f4f1ea', descricao: 'camiseta vermelha (bom para criança)' },
  'camiseta-verde': { tipo: 'camiseta', cor: '#46a35a', calca: '#5b4a3a', sapato: '#f4f1ea', descricao: 'camiseta verde' },
  'camiseta-laranja': { tipo: 'camiseta', cor: '#f08a2c', calca: '#3b5b9a', sapato: '#f4f1ea', descricao: 'camiseta laranja' },
  'moletom-roxo': { tipo: 'casaco', cor: '#7b5ac9', segunda: '#5b3fa0', calca: '#3b4252', sapato: '#f4f1ea', descricao: 'moletom roxo com bolso' },
  'casaco-marrom': { tipo: 'casaco', cor: '#8a5a3a', segunda: '#5e3b25', calca: '#4a4a52', sapato: '#2e2a2a', botoes: '#e8d6b0', descricao: 'casaco marrom de botões' },
  'terno-prefeito': { tipo: 'terno', cor: '#2f3440', segunda: '#f3f1ea', gravata: '#c0353a', faixa: '#2f9e4f', calca: '#2f3440', sapato: '#1e1a1f', descricao: 'prefeito: terno escuro com faixa no peito' },
  'terno-cinza': { tipo: 'terno', cor: '#7d8291', segunda: '#f3f1ea', gravata: '#2f5fb0', calca: '#6a6f7d', sapato: '#2b2326', descricao: 'terno cinza com gravata azul' },
  'terno-marrom': { tipo: 'terno', cor: '#7a5236', segunda: '#efe6d2', gravata: '#d9a13a', calca: '#6a4a30', sapato: '#2b2326', descricao: 'terno marrom antigo' },
  bombeiro: { tipo: 'bombeiro', cor: '#c8372f', listras: '#f2d23d', calca: '#c8372f', sapato: '#2b2326', descricao: 'bombeiro: casaco vermelho com faixas refletivas' },
  marinheiro: { tipo: 'marinheiro', cor: '#f3f1ea', segunda: '#2c4f9e', gravata: '#d94a3a', calca: '#f3f1ea', sapato: '#2b2326', descricao: 'marinheiro: branco com gola azul' },
  mineiro: { tipo: 'macacao', cor: '#e07a2e', segunda: '#6d6a66', calca: '#e07a2e', sapato: '#3a2a1e', listras: '#f2d23d', botoes: '#3a3a3a', descricao: 'mineiro: macacão laranja com faixa' },
  'avental-cozinheiro': { tipo: 'avental', cor: '#f3f1ea', segunda: '#f3f1ea', calca: '#4a4a52', sapato: '#2b2326', descricao: 'cozinheiro: dólmã e avental brancos' },
  'avental-padeiro': { tipo: 'avental', cor: '#efe6d2', segunda: '#6fa3e0', calca: '#5b4a3a', sapato: '#3a2a1e', descricao: 'padeiro/ferreiro: avental bege sobre camisa azul' },
  'vestido-vermelho': { tipo: 'vestido', cor: '#d6453b', calca: '#d6453b', sapato: '#5a2a2a', cinto: '#f3f1ea', descricao: 'vestido vermelho' },
  'vestido-azul': { tipo: 'vestido', cor: '#4a7fd0', calca: '#4a7fd0', sapato: '#2b2326', cinto: '#f2c53d', descricao: 'vestido azul' },
  'vestido-florido': { tipo: 'vestido', cor: '#f2a9c4', listras: '#f3f1ea', calca: '#f2a9c4', sapato: '#7a3a52', descricao: 'vestido rosa de bolinhas' },
  'vestido-amarelo': { tipo: 'vestido', cor: '#f2c53d', calca: '#f2c53d', sapato: '#5a3b2a', cinto: '#d6453b', descricao: 'vestido amarelo' },
  soldado: { tipo: 'uniforme', cor: '#4f6b3a', calca: '#3f5530', sapato: '#2b2326', botoes: '#e8c45a', cinto: '#3a2a1e', descricao: 'soldado: uniforme verde-oliva com cinto' },
  'guarda-parque': { tipo: 'uniforme', cor: '#c2a56a', calca: '#4f5f3a', sapato: '#4a2f1e', botoes: '#5a3b2a', cinto: '#4a2f1e', descricao: 'guarda-parque: camisa cáqui e calça verde' },
  'doutor-antigo': { tipo: 'batina', cor: '#7a2f3f', segunda: '#f3f1ea', calca: '#7a2f3f', sapato: '#2b2326', descricao: 'médico antigo (1500): túnica longa vinho' },
  policial: { tipo: 'uniforme', cor: '#2c4f9e', calca: '#1f2f5c', sapato: '#1e1a1f', botoes: '#e8c45a', cinto: '#1e1a1f', descricao: 'policial: uniforme azul' },
  medico: { tipo: 'jaleco', cor: '#f6f6f2', segunda: '#7fc4d8', calca: '#7fc4d8', sapato: '#f4f1ea', descricao: 'médico/cientista: jaleco branco' },
  pirata: { tipo: 'listrado', cor: '#f3f1ea', listras: '#c8372f', calca: '#3a3a4a', sapato: '#2b2326', cinto: '#5a3b2a', descricao: 'pirata: camisa listrada e faixa' },
  padre: { tipo: 'batina', cor: '#24212b', segunda: '#f3f1ea', calca: '#24212b', sapato: '#1e1a1f', descricao: 'padre: batina preta com colarinho' },
} satisfies Record<string, DadosRoupa>;

export interface DadosChapeu {
  tipo: 'palha' | 'bone' | 'cartola' | 'capacete-bombeiro' | 'capacete-mineiro' | 'marinheiro' | 'touca' | 'chef' | 'cowboy' | 'quepe' | 'capacete-obra' | 'boina' | 'bandana' | 'coco' | 'coroa';
  cor: string; segunda?: string; descricao: string;
}
export const CHAPEUS = {
  palha: { tipo: 'palha', cor: '#e8c46a', segunda: '#a8542e', descricao: 'chapéu de palha de abas largas' },
  bone: { tipo: 'bone', cor: '#e2453c', descricao: 'boné vermelho' },
  'bone-azul': { tipo: 'bone', cor: '#3f6fc0', descricao: 'boné azul' },
  'bone-verde': { tipo: 'bone', cor: '#46a35a', descricao: 'boné verde' },
  cartola: { tipo: 'cartola', cor: '#2a2730', segunda: '#c0353a', descricao: 'cartola preta com fita' },
  'capacete-bombeiro': { tipo: 'capacete-bombeiro', cor: '#c8372f', segunda: '#f2d23d', descricao: 'capacete de bombeiro' },
  'capacete-mineiro': { tipo: 'capacete-mineiro', cor: '#f2c53d', segunda: '#fff6c8', descricao: 'capacete de mineiro com lanterna' },
  'chapeu-marinheiro': { tipo: 'marinheiro', cor: '#f6f6f2', segunda: '#2c4f9e', descricao: 'chapéu de marinheiro branco' },
  touca: { tipo: 'touca', cor: '#3f6fc0', segunda: '#f3f1ea', descricao: 'touca de lã com pompom' },
  'touca-vermelha': { tipo: 'touca', cor: '#d6453b', segunda: '#f3f1ea', descricao: 'touca de lã vermelha' },
  'touca-chef': { tipo: 'chef', cor: '#f8f8f4', descricao: 'touca de cozinheiro' },
  cowboy: { tipo: 'cowboy', cor: '#9a6a3e', segunda: '#4a3020', descricao: 'chapéu de cowboy' },
  'chapeu-guarda': { tipo: 'cowboy', cor: '#b8935a', segunda: '#4a3020', descricao: 'chapéu de guarda-parque de aba larga' },
  quepe: { tipo: 'quepe', cor: '#4f6b3a', segunda: '#1e1a1f', descricao: 'quepe de soldado' },
  'quepe-policia': { tipo: 'quepe', cor: '#1f2f5c', segunda: '#1e1a1f', descricao: 'quepe de polícia' },
  'capacete-obra': { tipo: 'capacete-obra', cor: '#f2c53d', descricao: 'capacete de obra amarelo' },
  boina: { tipo: 'boina', cor: '#3a3d47', descricao: 'boina' },
  bandana: { tipo: 'bandana', cor: '#3f6fc0', segunda: '#f3f1ea', descricao: 'bandana de bolinhas (pirata)' },
  coco: { tipo: 'coco', cor: '#3a2e2a', segunda: '#1e1a1f', descricao: 'chapéu-coco' },
  coroa: { tipo: 'coroa', cor: '#f2c53d', segunda: '#d6453b', descricao: 'coroa de rei' },
} satisfies Record<string, DadosChapeu>;

export interface DadosCabelo {
  forma: 'curto' | 'careca' | 'calvo' | 'comprido' | 'rabo' | 'coque' | 'cacheado' | 'topete' | 'espetado' | 'franja' | 'trancas' | 'liso-lado';
  cor: string; descricao: string;
}
export const CABELOS = {
  curto: { forma: 'curto', cor: '#5a3b2a', descricao: 'curto castanho' },
  'curto-preto': { forma: 'curto', cor: '#2a2226', descricao: 'curto preto' },
  'curto-loiro': { forma: 'curto', cor: '#e8c060', descricao: 'curto loiro' },
  'curto-ruivo': { forma: 'curto', cor: '#c8582a', descricao: 'curto ruivo' },
  'curto-grisalho': { forma: 'curto', cor: '#c9c9cf', descricao: 'curto grisalho' },
  careca: { forma: 'careca', cor: '#000000', descricao: 'careca' },
  calvo: { forma: 'calvo', cor: '#d8d8dc', descricao: 'calvo com laterais grisalhas' },
  comprido: { forma: 'comprido', cor: '#5a3b2a', descricao: 'comprido castanho' },
  'comprido-loiro': { forma: 'comprido', cor: '#e8c060', descricao: 'comprido loiro' },
  'comprido-preto': { forma: 'comprido', cor: '#2a2226', descricao: 'comprido preto' },
  'rabo-de-cavalo': { forma: 'rabo', cor: '#7a4a2a', descricao: 'rabo de cavalo' },
  coque: { forma: 'coque', cor: '#d0d0d6', descricao: 'coque grisalho (avó)' },
  'coque-preto': { forma: 'coque', cor: '#2a2226', descricao: 'coque preto' },
  cacheado: { forma: 'cacheado', cor: '#3a2620', descricao: 'cacheado escuro' },
  topete: { forma: 'topete', cor: '#2a2226', descricao: 'topete' },
  espetado: { forma: 'espetado', cor: '#e8c060', descricao: 'espetado loiro' },
  franja: { forma: 'franja', cor: '#5a3b2a', descricao: 'franja reta' },
  trancas: { forma: 'trancas', cor: '#c8582a', descricao: 'duas tranças ruivas' },
  'liso-lado': { forma: 'liso-lado', cor: '#5a3b2a', descricao: 'liso repartido de lado' },
} satisfies Record<string, DadosCabelo>;

/** peles (Visual.pele aceita estes nomes ou um #hex). Padrão: branco do estilo. */
export const PELES: Record<string, string> = {
  branco: '#fbf8f4', clara: '#ffe2c2', media: '#f5c9a0', morena: '#d9a27a', escura: '#a8714c', 'muito-escura': '#7a4e34',
};

// ───────────────────────── Rostos ─────────────────────────
/** olhos, sobrancelhas e bocas que o desenho sabe fazer (as expressões combinam estes nomes) */
export const OLHOS = ['normais', 'ponto', 'palpebra', 'meio-fechados', 'felizes', 'fechados', 'apertados', 'arregalados', 'pequenos', 'espiral',
  'tristes', 'bravos', 'desconfiados', 'piscando', 'sono', 'mortos', 'cima', 'baixo', 'lado'] as const;
export const SOBRANCELHAS = ['retas', 'altas', 'muito-altas', 'bravas', 'muito-bravas', 'preocupadas', 'tristes', 'desconfiada', 'relaxadas', 'franzidas', 'nenhuma'] as const;
export const BOCAS = ['neutra', 'leve', 'sorriso', 'sorrisao', 'gargalhada', 'aberta', 'o', 'triste', 'muito-triste', 'brava', 'dentes', 'torta',
  'onda', 'beico', 'lingua', 'grito', 'assobio', 'reta', 'mordida'] as const;
export type Olhos = typeof OLHOS[number];
export type Sobrancelhas = typeof SOBRANCELHAS[number];
export type Boca = typeof BOCAS[number];

export interface DadosExpressao { sobrancelhas: Sobrancelhas; olhos: Olhos; boca: Boca; familia: string; extras?: string[] }

export const EXPRESSOES = {
  // calmo
  neutro: { sobrancelhas: 'retas', olhos: 'normais', boca: 'neutra', familia: 'calmo' },
  calmo: { sobrancelhas: 'relaxadas', olhos: 'meio-fechados', boca: 'leve', familia: 'calmo' },
  atento: { sobrancelhas: 'altas', olhos: 'ponto', boca: 'reta', familia: 'calmo' },
  sereno: { sobrancelhas: 'retas', olhos: 'palpebra', boca: 'leve', familia: 'calmo' },
  entediado: { sobrancelhas: 'relaxadas', olhos: 'palpebra', boca: 'torta', familia: 'calmo' },
  // feliz
  feliz: { sobrancelhas: 'altas', olhos: 'normais', boca: 'sorriso', familia: 'feliz' },
  sorridente: { sobrancelhas: 'retas', olhos: 'felizes', boca: 'sorriso', familia: 'feliz' },
  radiante: { sobrancelhas: 'altas', olhos: 'felizes', boca: 'sorrisao', familia: 'feliz' },
  gargalhada: { sobrancelhas: 'muito-altas', olhos: 'apertados', boca: 'gargalhada', familia: 'feliz' },
  contente: { sobrancelhas: 'relaxadas', olhos: 'felizes', boca: 'leve', familia: 'feliz' },
  orgulhoso: { sobrancelhas: 'retas', olhos: 'meio-fechados', boca: 'sorriso', familia: 'feliz' },
  // triste
  triste: { sobrancelhas: 'tristes', olhos: 'tristes', boca: 'triste', familia: 'triste' },
  choroso: { sobrancelhas: 'tristes', olhos: 'apertados', boca: 'muito-triste', familia: 'triste', extras: ['lagrima'] },
  desanimado: { sobrancelhas: 'tristes', olhos: 'meio-fechados', boca: 'reta', familia: 'triste' },
  magoado: { sobrancelhas: 'preocupadas', olhos: 'tristes', boca: 'beico', familia: 'triste' },
  // bravo
  bravo: { sobrancelhas: 'bravas', olhos: 'bravos', boca: 'brava', familia: 'bravo' },
  furioso: { sobrancelhas: 'muito-bravas', olhos: 'bravos', boca: 'grito', familia: 'bravo', extras: ['veia'] },
  irritado: { sobrancelhas: 'bravas', olhos: 'palpebra', boca: 'reta', familia: 'bravo' },
  emburrado: { sobrancelhas: 'franzidas', olhos: 'ponto', boca: 'beico', familia: 'bravo' },
  rosnando: { sobrancelhas: 'muito-bravas', olhos: 'apertados', boca: 'dentes', familia: 'bravo' },
  // surpreso
  surpreso: { sobrancelhas: 'altas', olhos: 'ponto', boca: 'o', familia: 'surpreso' },
  chocado: { sobrancelhas: 'muito-altas', olhos: 'arregalados', boca: 'aberta', familia: 'surpreso', extras: ['exclamacao'] },
  espantado: { sobrancelhas: 'muito-altas', olhos: 'arregalados', boca: 'o', familia: 'surpreso' },
  boquiaberto: { sobrancelhas: 'altas', olhos: 'pequenos', boca: 'aberta', familia: 'surpreso' },
  // sem sobrancelhas (queimadas): família própria, ninguém cai aqui sozinho
  chamuscado: { sobrancelhas: 'nenhuma', olhos: 'arregalados', boca: 'reta', familia: 'chamuscado', extras: ['fuligem'] },
  'chamuscado-bravo': { sobrancelhas: 'nenhuma', olhos: 'palpebra', boca: 'brava', familia: 'chamuscado', extras: ['fuligem'] },
  'chamuscado-triste': { sobrancelhas: 'nenhuma', olhos: 'meio-fechados', boca: 'onda', familia: 'chamuscado', extras: ['fuligem'] },
  // medo
  assustado: { sobrancelhas: 'preocupadas', olhos: 'arregalados', boca: 'dentes', familia: 'medo' },
  apavorado: { sobrancelhas: 'muito-altas', olhos: 'arregalados', boca: 'grito', familia: 'medo', extras: ['suor'] },
  nervoso: { sobrancelhas: 'preocupadas', olhos: 'pequenos', boca: 'onda', familia: 'medo', extras: ['suor'] },
  receoso: { sobrancelhas: 'preocupadas', olhos: 'lado', boca: 'reta', familia: 'medo' },
  // dúvida
  confuso: { sobrancelhas: 'desconfiada', olhos: 'ponto', boca: 'torta', familia: 'duvida', extras: ['interrogacao'] },
  desconfiado: { sobrancelhas: 'desconfiada', olhos: 'desconfiados', boca: 'reta', familia: 'duvida' },
  pensativo: { sobrancelhas: 'preocupadas', olhos: 'cima', boca: 'torta', familia: 'duvida' },
  cetico: { sobrancelhas: 'desconfiada', olhos: 'palpebra', boca: 'beico', familia: 'duvida' },
  // malícia
  malicioso: { sobrancelhas: 'bravas', olhos: 'meio-fechados', boca: 'torta', familia: 'malicia' },
  convencido: { sobrancelhas: 'desconfiada', olhos: 'palpebra', boca: 'sorriso', familia: 'malicia' },
  debochado: { sobrancelhas: 'altas', olhos: 'felizes', boca: 'lingua', familia: 'malicia' },
  piscadela: { sobrancelhas: 'desconfiada', olhos: 'piscando', boca: 'sorriso', familia: 'malicia' },
  // cansado
  cansado: { sobrancelhas: 'tristes', olhos: 'sono', boca: 'reta', familia: 'cansado' },
  sonolento: { sobrancelhas: 'relaxadas', olhos: 'fechados', boca: 'o', familia: 'cansado' },
  exausto: { sobrancelhas: 'tristes', olhos: 'sono', boca: 'aberta', familia: 'cansado', extras: ['suor'] },
  tonto: { sobrancelhas: 'preocupadas', olhos: 'espiral', boca: 'onda', familia: 'cansado', extras: ['estrelas'] },
  // dor / nojo
  dor: { sobrancelhas: 'preocupadas', olhos: 'apertados', boca: 'dentes', familia: 'dor' },
  enjoado: { sobrancelhas: 'tristes', olhos: 'meio-fechados', boca: 'onda', familia: 'dor' },
  nojo: { sobrancelhas: 'franzidas', olhos: 'desconfiados', boca: 'lingua', familia: 'dor' },
  careta: { sobrancelhas: 'muito-bravas', olhos: 'apertados', boca: 'mordida', familia: 'dor' },
  morto: { sobrancelhas: 'retas', olhos: 'mortos', boca: 'onda', familia: 'dor' },
  // vergonha
  envergonhado: { sobrancelhas: 'preocupadas', olhos: 'baixo', boca: 'onda', familia: 'vergonha', extras: ['rubor'] },
  'sem-graca': { sobrancelhas: 'preocupadas', olhos: 'felizes', boca: 'dentes', familia: 'vergonha', extras: ['suor'] },
  timido: { sobrancelhas: 'tristes', olhos: 'lado', boca: 'leve', familia: 'vergonha', extras: ['rubor'] },
  // determinação
  determinado: { sobrancelhas: 'bravas', olhos: 'normais', boca: 'reta', familia: 'decidido' },
  focado: { sobrancelhas: 'franzidas', olhos: 'palpebra', boca: 'mordida', familia: 'decidido' },
  confiante: { sobrancelhas: 'bravas', olhos: 'ponto', boca: 'sorriso', familia: 'decidido' },
} satisfies Record<string, DadosExpressao>;

/** extras desenhados por cima da cabeça/rosto */
export const EXTRAS = {
  suor: { descricao: 'gota de suor ao lado da testa' },
  lagrima: { descricao: 'lágrima escorrendo' },
  veia: { descricao: 'veia de raiva na testa' },
  rubor: { descricao: 'bochechas vermelhas' },
  estrelas: { descricao: 'estrelinhas girando em cima da cabeça' },
  interrogacao: { descricao: '? em cima da cabeça' },
  exclamacao: { descricao: '! em cima da cabeça' },
  fumaca: { descricao: 'fumaça saindo da cabeça (raiva)' },
  'cabelo-fogo': { descricao: 'cabelo pegando fogo (chamas em cima da cabeça)' },
  fuligem: { descricao: 'manchas de fuligem no rosto e fiapo de fumaça' },
  coracao: { descricao: 'coraçõezinhos subindo' },
  gotas: { descricao: 'gotas de susto em volta da cabeça' },
} satisfies Record<string, { descricao: string }>;

// ───────────────────────── Movimento ─────────────────────────
/** Braço: p = levantar para a frente (rad, 0 = pendurado, PI/2 = apontando à frente, PI = para cima),
 *  a = abrir para o lado (rad), c = dobra do cotovelo (rad: o antebraço sobe até p + c),
 *  b = antebraço para fora (+) / para dentro, cruzando o corpo (−) (rad; padrão 0,8·a), f = mão fechada (0..1) */
export interface Braco { p: number; a: number; c: number; f?: number; b?: number }
/** Partes de uma pose. Tudo opcional: o que falta fica como o corpo base. Ângulos em rad, distâncias em HH. */
export interface PoseParcial {
  dir?: Braco; esq?: Braco;     // braço direito / esquerdo DO PERSONAGEM
  agacha?: number;              // descida do quadril (fração da perna, 0..0.6)
  incF?: number;                // tronco para a frente (+) / para trás (−)
  incL?: number;                // tronco para o lado (+ = para a direita do personagem)
  cabF?: number;                // cabeça para baixo (+) / para cima (−)
  cabL?: number;                // cabeça inclinada para o lado (+ = direita do personagem)
  cabGiro?: number;             // cabeça virada (−1..1, + = para a direita do personagem)
  peito?: number;               // estufar o peito (escala do tronco)
  ombros?: number;              // levantar ombros (HH)
  pernas?: number;              // abrir as pernas (HH)
}
const B = (p: number, a: number, c: number, f = 0, b?: number): Braco => (b == null ? { p, a, c, f } : { p, a, c, f, b });
export const BRACO_SOLTO: Braco = B(0.06, 0.14, 0.18);

/** posturas mantidas */
export const POSES = {
  parado: {},
  'maos-na-cintura': { dir: B(0.1, 0.95, 0.1, 1, -0.75), esq: B(0.1, 0.95, 0.1, 1, -0.75), peito: 0.04 },
  'bracos-cruzados': { dir: B(0.3, 0.12, 1.25, 1, -1.0), esq: B(0.38, 0.1, 1.15, 1, -0.95), incF: -0.04, cabF: -0.05 },
  pensativo: { dir: B(0.3, 0.15, 2.35, 1, -0.4), esq: B(0.38, 0.1, 1.15, 1, -0.95), cabL: 0.12, cabF: 0.06 },
  'maos-para-tras': { dir: B(-0.35, 0.15, 0.3, 1, -0.3), esq: B(-0.35, 0.15, 0.3, 1, -0.3), peito: 0.05, incF: -0.05 },
  'ombros-caidos': { dir: B(0.02, 0.04, 0.05), esq: B(0.02, 0.04, 0.05), incF: 0.14, cabF: 0.22, ombros: -0.04 },
  orgulhoso: { dir: B(0.05, 0.9, 0.1, 1, -0.75), esq: B(0.05, 0.9, 0.1, 1, -0.75), incF: -0.1, cabF: -0.12, peito: 0.08 },
  encolhido: { dir: B(0.45, 0.05, 1.75, 1, -0.55), esq: B(0.45, 0.05, 1.7, 1, -0.5), agacha: 0.12, incF: 0.12, ombros: 0.06, cabF: 0.1 },
  'punhos-cerrados': { dir: B(0.15, 0.3, 0.7, 1), esq: B(0.15, 0.3, 0.7, 1), incF: 0.1, ombros: 0.04 },
  relaxado: { dir: B(0.02, 0.1, 0.1), esq: B(0.1, 0.95, 0.1, 1, -0.75), incL: 0.05, cabL: -0.06 },
  'maos-no-bolso': { dir: B(0.0, 0.22, 0.25, 1, -0.25), esq: B(0.0, 0.22, 0.25, 1, -0.25), ombros: 0.02 },
  'sopra-tubo': { dir: B(1.25, -0.1, 1.0, 1, -0.5), esq: B(1.1, 0.0, 1.3, 1, -0.6), incF: 0.04, cabF: -0.06 },
  'braco-levantado': { dir: B(2.9, 0.2, 0.1, 1), esq: BRACO_SOLTO },
  // dobrado de rir/dor: tronco bem inclinado, mãos nos joelhos
  empurrando: { incF: 0.35, agacha: 0.1, cabF: 0.05, dir: B(1.5, 0.15, 0.15), esq: B(1.5, 0.15, 0.15) },
  dobrado: { incF: 1.0, agacha: 0.2, cabF: 0.3, dir: B(0.7, 0.2, 0.2), esq: B(0.7, 0.2, 0.2) },
  agachado: { agacha: 0.45, incF: 0.35, dir: B(0.6, 0.2, 0.5), esq: B(0.6, 0.2, 0.5) },
  // luto/respeito: cabeça baixa, mãos cruzadas na frente
  'cabeca-baixa': { dir: B(0.38, 0.05, 0.95, 1, -0.95), esq: B(0.38, 0.05, 0.95, 1, -0.95), incF: 0.16, cabF: 0.5, ombros: -0.03 },
  'maos-juntas': { dir: B(0.45, 0.08, 0.95, 1, -0.95), esq: B(0.45, 0.08, 0.95, 1, -0.95), cabF: 0.05 },
  // segurando a linha/corda com o peso para trás; carregando algo acima da cabeça; algo no colo; nadando
  puxando: { incF: -0.28, agacha: 0.16, pernas: 0.1, dir: B(1.25, 0.08, 0.3, 1), esq: B(1.25, 0.08, 0.3, 1), cabF: -0.06 },
  'carrega-alto': { dir: B(2.85, 0.12, 0.1, 1), esq: B(2.85, 0.12, 0.1, 1), pernas: 0.08 },
  'no-colo': { dir: B(0.95, 0.05, 0.75, 1, -0.2), esq: B(0.95, 0.05, 0.75, 1, -0.2) },
  // carregar alguém pelos lados: os dois braços no corpo de quem está do lado direito/esquerdo; e quem vai carregado, braços moles
  'ampara-dir': { dir: B(0.5, 1.2, 0.1, 1, 1.4), esq: B(1.35, -0.75, 0.1, 1, -0.9), incL: 0 },
  'ampara-esq': { esq: B(0.5, 1.2, 0.1, 1, 1.4), dir: B(1.35, -0.75, 0.1, 1, -0.9), incL: 0 },
  carregado: { dir: B(0.1, 0.3, 0.1, 0, 0.3), esq: B(0.1, 0.3, 0.1, 0, 0.3), cabF: 0.12 },
  nadando: { incF: 0.62, cabF: -0.45, pernas: 0.12, dir: B(2.5, 0.5, 0.3), esq: B(1.7, 0.9, 0.3) },
  'pernas-abertas': { pernas: 0.12, dir: B(0.1, 0.35, 0.3, 1), esq: B(0.1, 0.35, 0.3, 1), peito: 0.04 },
} satisfies Record<string, PoseParcial>;

/** gesto: alvo de 5–6 quadros (com antecipação, exagero e assentamento), segurado `segura` s e depois volta */
export interface DadosGesto { alvo: PoseParcial; segura: number; repete?: number; vai?: number }
export const GESTOS = {
  aponta: { alvo: { dir: B(1.25, 0.95, 0.05, 1), cabF: -0.04, incF: 0.04 }, segura: 0.8 },
  'aponta-cima': { alvo: { dir: B(2.7, 0.25, 0.05, 1), cabF: -0.15 }, segura: 0.7 },
  gargalha: { alvo: { incF: 0.5, cabF: -0.25, dir: B(0.8, 0.3, 0.9, 1, -0.6), esq: B(0.8, 0.3, 0.9, 1, -0.6), ombros: 0.1 }, segura: 0.3, repete: 4, vai: 0.2 },
  afaga: { alvo: { dir: B(0.6, 0.5, 0.3), incF: 0.3, cabF: 0.25 }, segura: 0.4, repete: 3, vai: 0.3 },
  'tira-foto': { alvo: { dir: B(1.5, 0.15, 1.9, 1, 0.1), esq: B(1.4, 0.2, 1.9, 1, 0.1), cabF: -0.05 }, segura: 0.9 },
  acena: { alvo: { dir: B(2.5, 0.55, 0.7), cabL: 0.08 }, segura: 0.9, repete: 3, vai: 0.35 },
  'acena-esq': { alvo: { esq: B(2.5, 0.55, 0.7), cabL: -0.08 }, segura: 0.9, repete: 3, vai: 0.35 },
  'acena-morto': { alvo: { esq: B(2.75, 0.85, 0.15), cabL: -0.08 }, segura: 4.2, repete: 10, vai: 0.7 },
  'acena-aberto': { alvo: { dir: B(2.75, 0.85, 0.15), cabL: 0.08 }, segura: 1.0, repete: 4, vai: 0.2 },
  'levanta-mao': { alvo: { dir: B(2.9, 0.15, 0.15), cabF: -0.05 }, segura: 0.8 },
  ombros: { alvo: { dir: B(0.3, 0.6, 1.4, 0, 0.9), esq: B(0.3, 0.6, 1.4, 0, 0.9), ombros: 0.08, cabL: 0.14 }, segura: 0.5 },
  'coca-cabeca': { alvo: { dir: B(0.9, 1.1, 1.75, 1, -0.9), cabL: -0.12, cabF: 0.05 }, segura: 0.9, repete: 3, vai: 0.12 },
  'mao-no-queixo': { alvo: { dir: B(0.3, 0.15, 2.35, 1, -0.4), esq: B(0.38, 0.1, 1.15, 1, -0.95), cabL: 0.1 }, segura: 1.0 },
  punho: { alvo: { dir: B(0.4, 1.3, 2.5, 1, 0.3), incF: -0.05, cabF: -0.1 }, segura: 0.6 },
  positivo: { alvo: { dir: B(0.5, 0.45, 1.15, 1, 0), cabL: 0.08 }, segura: 0.7 },
  'mao-na-testa': { alvo: { dir: B(1.0, 0.65, 1.65, 0, -1.0), cabF: 0.18, incF: 0.06 }, segura: 0.9 },
  'abre-bracos': { alvo: { dir: B(1.0, 1.1, 0.25), esq: B(1.0, 1.1, 0.25), peito: 0.05, cabF: -0.06 }, segura: 0.7 },
  mostra: { alvo: { dir: B(0.9, 0.95, 0.3), cabL: 0.06 }, segura: 0.8 },
  recua: { alvo: { dir: B(0.6, 0.3, 1.9, 1, 0.1), esq: B(0.55, 0.3, 1.95, 1, 0.1), incF: -0.16, cabF: -0.1, ombros: 0.06 }, segura: 0.5 },
  assente: { alvo: { cabF: 0.2 }, segura: 0.25, repete: 2, vai: 0.2 },
  nega: { alvo: { cabGiro: 0.6 }, segura: 0.5, repete: 3, vai: 0.14 },
  chama: { alvo: { dir: B(0.9, 0.7, 1.2), cabL: 0.08 }, segura: 0.8, repete: 3, vai: 0.18 },
  'sacode-punho': { alvo: { dir: B(0.4, 1.2, 2.3, 1, 0.3), incF: 0.08, cabF: 0.06 }, segura: 0.8, repete: 3, vai: 0.15 },
  'bate-palma': { alvo: { dir: B(0.6, 0.15, 0.95, 0, -0.95), esq: B(0.6, 0.15, 0.95, 0, -0.95) }, segura: 0.6, repete: 3, vai: 0.12 },
  'maos-na-cabeca': { alvo: { dir: B(0.9, 1.1, 1.75, 1, -0.9), esq: B(0.9, 1.1, 1.75, 1, -0.9), cabF: 0.05 }, segura: 1.0 },
  'tira-chapeu': { alvo: { dir: B(2.5, 0.35, 1.5, 1, -0.3), cabF: 0.12, incF: 0.05 }, segura: 1.0 },
  come: { alvo: { dir: B(1.2, 0.2, 1.9, 1, -0.9), cabF: -0.05 }, segura: 0.4, repete: 3, vai: 0.35 },
  assopra: { alvo: { dir: B(1.25, -0.1, 1.0, 1, -0.5), esq: B(1.1, 0.0, 1.3, 1, -0.6), incF: 0.06, cabF: -0.06 }, segura: 1.6 },
  derrama: { alvo: { dir: B(2.6, 0.15, 0.9, 1, -0.6), cabF: 0.1 }, segura: 1.6 },
  'pede-calma': { alvo: { dir: B(1.0, 0.75, 0.6), esq: B(1.0, 0.75, 0.6), incF: -0.04 }, segura: 0.8, repete: 2, vai: 0.12 },
} satisfies Record<string, DadosGesto>;

/** ações: "nome" ou "nome:alvo" na história (alvo = marca, personagem, combustível ou objeto). */
export interface DadosAcao { descricao: string; dur: number; persiste?: boolean }
export const ACOES = {
  anda: { descricao: 'anda até a marca (anda:<marca>)', dur: 0 },
  corre: { descricao: 'corre até a marca (corre:<marca>)', dur: 0 },
  salta: { descricao: 'salta num arco até a marca, braços para cima (salta:<marca>, ex.: salta:bote); comece perto, a 1,5–2 m', dur: 0 },
  'encosta-tocha': { descricao: 'agacha e encosta a ponta da tocha no chão/combustível à frente (contato 0,12 s depois da palavra)', dur: 1.15 },
  pega: { descricao: 'abaixa e pega algo do chão', dur: 0.9 },
  solta: { descricao: 'abre a mão e deixa cair', dur: 0.6 },
  entrega: { descricao: 'estende o braço para o alvo', dur: 1.1 },
  'da-na-boca': { descricao: 'leva o que está na mão até a boca de alguém e fica (da-na-boca:<personagem>); fique a 0,5 m, ao lado', dur: 0.3, persiste: true },
  bate: { descricao: 'soco/batida na direção do alvo', dur: 0.6 },
  pula: { descricao: 'pulo no lugar', dur: 0.85 },
  comemora: { descricao: 'pulo com o punho para cima', dur: 1.0 },
  cai: { descricao: 'cai de costas e fica no chão até "levanta"', dur: 0.7, persiste: true },
  tropeca: { descricao: 'tropeça e se equilibra', dur: 0.9 },
  senta: { descricao: 'senta (no objeto alvo ou no chão) até "levanta"', dur: 0.6, persiste: true },
  levanta: { descricao: 'levanta (de sentado ou caído)', dur: 0.6 },
  agacha: { descricao: 'agacha e fica agachado até "levanta"', dur: 0.4, persiste: true },
  empurra: { descricao: 'empurra com as duas mãos', dur: 1.0 },
  puxa: { descricao: 'puxa com as duas mãos (puxa:sino com o sino-navio: as mãos seguram a ponta da corda)', dur: 1.0 },
  cava: { descricao: 'cava (3 golpes)', dur: 1.8 },
  martela: { descricao: 'martela (3 golpes)', dur: 1.5 },
  joga: { descricao: 'arremessa por cima do ombro', dur: 0.8 },
  chuta: { descricao: 'chute para a frente', dur: 0.7 },
  treme: { descricao: 'treme de medo/frio', dur: 1.2 },
  danca: { descricao: 'dança sem parar (braços alternados e pulinhos) até outra ação', dur: 48 },
  'danca-chute': { descricao: 'dança sem parar chutando para os lados, até outra ação', dur: 48 },
  'danca-giro': { descricao: 'dança sem parar gingando o corpo com os braços no alto, até outra ação', dur: 48 },
} satisfies Record<string, DadosAcao>;

export type NomeCorpo = keyof typeof CORPOS;
export type NomeRoupa = keyof typeof ROUPAS;
export type NomeChapeu = keyof typeof CHAPEUS;
export type NomeCabelo = keyof typeof CABELOS;
export type NomeExpressao = keyof typeof EXPRESSOES;
export type NomeExtra = keyof typeof EXTRAS;
export type NomePose = keyof typeof POSES;
export type NomeGesto = keyof typeof GESTOS;
export type NomeAcao = keyof typeof ACOES;
