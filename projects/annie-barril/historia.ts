// Annie Taylor: a professora que desceu as Cataratas do Niágara num barril (1901).
import { historia } from '../../molde/src/motor/historia';

export default historia({
  titulo: 'Annie Barril',
  elenco: {
    annie: { corpo: 'adulto', roupa: 'vestido-azul', cabelo: 'coque', chapeu: 'touca' },
    marujo: { corpo: 'forte', roupa: 'marinheiro', chapeu: 'chapeu-marinheiro', barba: true },
    ajudante: { corpo: 'magro-alto', roupa: 'camisa-amarela', chapeu: 'bone' },
    curioso: { corpo: 'gordo', roupa: 'terno-marrom', chapeu: 'coco', bigode: true },
    f1: { corpo: 'adulto', roupa: 'camisa-amarela', chapeu: 'bone' },
    f2: { corpo: 'magro-alto', roupa: 'terno-marrom', chapeu: 'coco' },
    f3: { corpo: 'forte', roupa: 'vestido-azul', cabelo: 'coque' },
    f4: { corpo: 'gordo', roupa: 'marinheiro', chapeu: 'chapeu-marinheiro' },
  },
  falas: [],
  musica: ['aventura', 'tensao', 'triunfo'],
  cenas: [
    { de: ['A', 1], lugar: 'porto', hora: 'manha', plano: 'gancho', foco: 'annie', objetos: { barril: { tipo: 'barril', em: 'cais' }, ancora: { tipo: 'ancora', em: 'esquerda' }, caixa: { tipo: 'caixa', em: 'armazem' } },
      quem: { annie: 'frente', marujo: 'armazem' }, pose: { annie: 'maos-na-cintura' }, rosto: { annie: 'determinado' }, olha: { annie: 'camera' } },
    { de: 'You see', plano: 'medio', foco: ['annie', 'marujo'], pose: { annie: 'ombros-caidos' }, rosto: { annie: 'cansado' } },
    { de: 'So she', plano: 'medio', foco: 'marujo', quem: { marujo: 'esquerda' }, rosto: { marujo: 'atento' } },
    { de: 'But before', plano: 'medio', foco: ['annie', 'marujo'], quem: { annie: 'frente' }, rosto: { annie: 'malicioso' } },
    { de: 'The crowd', plano: 'aberto', foco: 'curioso', objetos: { barril: { tipo: 'barril', em: 'pier' } }, quem: { curioso: 'esquerda', ajudante: 'direita', f1: 'frente', f2: 'fundo', f3: 'centro', f4: 'cais' }, rosto: { curioso: 'espantado', ajudante: 'chocado' } },
    { de: 'Instead', plano: 'close-reacao', foco: 'ajudante', rosto: { ajudante: 'boquiaberto' } },
    { de: 'So on', hora: 'tarde', plano: 'aberto', foco: ['marujo', 'annie'], quem: { annie: 'cais', marujo: 'esquerda' }, rosto: { annie: 'nervoso' } },
    { de: 'They rowed', plano: 'aberto', foco: 'marca:barco', objetos: { barril: { tipo: 'barril', em: 'barco' } }, hora: 'por-do-sol', quem: { marujo: 'barco', ajudante: 'pier' } },
    { de: 'Wait', plano: 'aberto', foco: 'curioso', quem: { curioso: 'cais' }, rosto: { curioso: 'confuso' }, olha: { curioso: 'camera' } },
    { de: 'Well', plano: 'medio', foco: 'marujo', rosto: { marujo: 'convencido' } },
    { de: 'Twenty', hora: 'manha', plano: 'aberto', foco: ['ajudante', 'annie'], objetos: { barril: { tipo: 'barril', em: 'cais' } }, quem: { annie: 'frente', marujo: 'esquerda', ajudante: 'direita', f1: 'cais', f2: 'pier', f3: 'centro' }, rosto: { annie: 'cansado' } },
    { de: 'Her first', plano: 'medio', foco: 'annie', rosto: { annie: 'sereno' } },
    { de: 'She lived', plano: 'medio', foco: 'annie', rosto: { annie: 'desanimado' } },
  ],
  batidas: [
    { em: ['A', 1], flash: true },
    { em: 'broke', rosto: { annie: 'triste' } },
    { em: 'ordered', gesto: { marujo: 'mostra' } },
    { em: 'drop', som: 'queda', fx: 'respingo', tremida: 0.4 },
    { em: 'scratch', fx: 'estrelas' },
    { em: 'rowed', som: 'agua' },
    { em: 'Wait', extra: { curioso: 'interrogacao' } },
    { em: 'pried', som: 'queda', fx: 'poeira' },
  ],
});
