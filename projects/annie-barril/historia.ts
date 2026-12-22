// Annie Taylor: a professora que desceu as Cataratas do Niágara num barril (1901). v2 com barril-aberto, gato e cachoeira.
import { historia } from '../../molde/src/motor/historia';

export default historia({
  titulo: 'Annie Barril',
  elenco: {
    annie: { corpo: 'adulto', roupa: 'vestido-azul', cabelo: 'coque', chapeu: 'touca' },
    marujo: { corpo: 'forte', roupa: 'marinheiro', chapeu: 'chapeu-marinheiro', barba: true },
    ajudante: { corpo: 'magro-alto', roupa: 'camisa-amarela', chapeu: 'bone' },
    curioso: { corpo: 'gordo', roupa: 'terno-marrom', chapeu: 'coco', bigode: true },
    f1: { corpo: 'adulto', roupa: 'vestido-florido', cabelo: 'rabo-de-cavalo' },
    f2: { corpo: 'idoso', roupa: 'casaco-marrom', chapeu: 'cartola', barba: true },
  },
  falas: [],
  musica: ['aventura', 'tensao', 'triunfo'],
  cenas: [
    { de: ['A', 1], lugar: 'porto', hora: 'manha', plano: 'medio', foco: 'objeto:barril', objetos: { barril: { tipo: 'barril-aberto', em: 'cais' }, cachoeira: { tipo: 'queda-dagua', em: 'fundo' } },
      quem: { annie: 'cais', marujo: 'esquerda' }, rosto: { annie: 'determinado' }, olha: { annie: 'camera' } },
    { de: 'You see', plano: 'medio', foco: ['marujo','annie'], quem: { marujo: 'esquerda', annie: 'cais' }, rosto: { marujo: 'atento' } },
    { de: 'So she', plano: 'medio', foco: ['annie','marujo'], rosto: { annie: 'confiante' } },
    { de: 'But before', plano: 'medio', foco: 'ajudante', objetos: { gato: { tipo: 'gato', em: 'pier' } }, quem: { ajudante: 'pier', annie: 'direita' }, rosto: { ajudante: 'nervoso' } },
    { de: 'The crowd', plano: 'aberto', foco: 'curioso', quem: { curioso: 'frente', f1: 'esquerda', f2: 'direita', ajudante: 'pier' }, rosto: { curioso: 'espantado', f1: 'chocado', f2: 'boquiaberto' } },
    { de: 'Instead', plano: 'medio', foco: 'ajudante', quem: { ajudante: 'pier' }, rosto: { ajudante: 'boquiaberto' } },
    { de: 'So on', hora: 'tarde', plano: 'aberto', foco: 'annie', quem: { annie: 'cais', marujo: 'esquerda' }, rosto: { annie: 'nervoso' } },
    { de: 'They rowed', hora: 'por-do-sol', plano: 'medio', foco: 'marujo', objetos: { barril: { tipo: 'barril-aberto', em: 'barco' }, bote: { tipo: 'barco', em: 'barco' } }, quem: { annie: 'barco', marujo: 'esquerda' }, rosto: { marujo: 'focado', annie: 'apavorado' } },
    { de: ['Wait', 1], plano: 'medio', foco: 'curioso', quem: { curioso: 'cais' }, rosto: { curioso: 'confuso' }, olha: { curioso: 'camera' } },
    { de: 'Well', plano: 'seguir', foco: 'objeto:barril', objetos: { barril: { tipo: 'barril-aberto', em: 'barco' } }, quem: { annie: 'barco' }, rosto: { annie: 'sereno' } },
    { de: 'Twenty', hora: 'manha', plano: 'medio', foco: 'f1', objetos: { barril: { tipo: 'barril-aberto', em: 'cais' } }, quem: { annie: 'cais', f1: 'esquerda', marujo: 'direita' }, rosto: { f1: 'sorridente', annie: 'cansado' } },
    { de: 'Her first', plano: 'close-reacao', foco: 'annie', rosto: { annie: 'sereno' } },
    { de: 'She lived', plano: 'medio', foco: 'annie', rosto: { annie: 'desanimado' } },
  ],
  batidas: [
    { em: ['A', 1], flash: true, acao: { marujo: 'martela:cais' } },
    { em: 'broke', rosto: { annie: 'triste' } },
    { em: 'drop', move: { gato: { para: 'fundo', dur: 1.0, arco: 1.4 } }, som: 'queda', fx: 'respingo', tremida: 0.4 },
    { em: 'Instead', move: { gato: { para: 'pier', dur: 0.9, arco: 0.8 } } },
    { em: 'scratch', fx: 'estrelas' },
    { em: 'rowed', som: 'agua' },
    { em: 'Niagara', move: { barril: { para: 'fundo', dur: 1.2, arco: 0.3 } } },
    { em: 'bobbed', move: { barril: { para: 'fundo', dur: 2.5, arco: 0.5 } }, fx: 'respingo' },
    { em: 'Wait', extra: { curioso: 'interrogacao' } },
    { em: 'pulled', som: 'queda', fx: 'poeira' },
  ],
});
