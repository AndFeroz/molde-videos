// CATÁLOGO DE EFEITOS (dono: motor/efeitos).
/** efeitos de cena (duram a cena inteira). "incendio:<marca>" acende um fogo grande na marca. */
export const FX = {
  chuva: { descricao: 'chuva caindo' },
  neve: { descricao: 'neve caindo (chão, telhados e tudo que olha para cima ficam brancos)' },
  'janelas-escuras': { descricao: 'à noite, todas as janelas e postes do lugar apagados (use com janela-acesa)' },
  incendio: { descricao: 'incêndio grande que nasce numa marca (incendio:<marca>)' },
  fumaca: { descricao: 'coluna de fumaça numa marca (fumaca:<marca>)' },
  brasas: { descricao: 'brasas subindo no ar' },
  vaga_lumes: { descricao: 'pontinhos de luz no ar (noite)' },
  cinzas: { descricao: 'cinzas cinzentas caindo devagar (depois do incêndio)' },
} satisfies Record<string, { descricao: string }>;

/** efeitos pontuais (numa palavra), em um personagem, marca ou objeto: "explosao:tom" */
export const PONTUAIS = {
  explosao: { descricao: 'explosão cartoon com estrela e fumaça', dur: 0.9 },
  estrelas: { descricao: 'estrelinhas de impacto', dur: 0.6 },
  poeira: { descricao: 'nuvem de poeira no chão', dur: 0.8 },
  brilho: { descricao: 'brilho/cintilância', dur: 0.7 },
  faiscas: { descricao: 'faíscas', dur: 0.6 },
  puff: { descricao: 'puff de fumaça', dur: 0.8 },
  respingo: { descricao: 'respingo de água', dur: 0.7 },
  raio: { descricao: 'relâmpago cartoon amarelo que desce do céu até o alvo (junte flash e tremida)', dur: 0.75 },
  'raio-curto': { descricao: 'relâmpago curto que sai da nuvem logo acima da cabeça (use com o objeto nuvem)', dur: 0.75 },
  'raio-baixo': { descricao: 'o raio-curto para dentro de casa (nuvem a 2,1 m do chão)', dur: 0.75 },
  velocidade: { descricao: 'linhas de velocidade', dur: 0.5 },
} satisfies Record<string, { descricao: string; dur: number }>;

export type NomeFx = keyof typeof FX;
export type NomePontual = keyof typeof PONTUAIS;
