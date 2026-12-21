// TIPOS DE PLANO (dono: motor/camera)
export const PLANOS = {
  gancho: { descricao: 'abertura forte: médio-close baixo no foco, com aproximação' },
  aberto: { descricao: 'situa o lugar inteiro com o foco pequeno' },
  medio: { descricao: 'corpo inteiro / cintura do foco' },
  'close-reacao': { descricao: 'rosto do foco (~27 % do quadro, alterna com médio), fundo desfocado' },
  'sobre-o-ombro': { descricao: 'por trás do ombro de um, olhando o outro' },
  seguir: { descricao: 'acompanha o foco andando' },
  revelar: { descricao: 'começa perto/baixo e abre revelando o lugar' },
  'aproximar-lento': { descricao: 'aproximação lenta e contínua no foco' },
  chicote: { descricao: 'chega com chicote de câmera rápido' },
  'crash-zoom': { descricao: 'zoom brusco no rosto até 35 % do quadro (susto, revelação); no máximo 1 a cada 10 s' },
  'de-cima': { descricao: 'visto do alto, quase vertical' },
} satisfies Record<string, { descricao: string }>;
export type NomePlano = keyof typeof PLANOS;
