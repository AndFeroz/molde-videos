// Prova curta do molde: outro lugar (porto), outro elenco.
import { historia } from '../../molde/src/motor/historia';

export default historia({
  titulo: 'Eight bells',
  elenco: {
    capitao: { corpo: 'gordo', roupa: 'marinheiro', chapeu: 'chapeu-marinheiro', barba: true, cabelo: 'curto-grisalho' },
    novato: { corpo: 'magro-alto', roupa: 'xadrez-azul', chapeu: 'touca', cabelo: 'curto-ruivo' },
    pescador: { corpo: 'idoso', roupa: 'casaco-marrom', chapeu: 'boina', bigode: true },
  },
  falas: [{ de: ['Eight', 2], ate: 'sinking?', quem: 'novato' }],
  musica: ['comico', 'calmo', 'comico'],
  cenas: [
    { de: ['He', 1], lugar: 'porto', hora: 'tarde', plano: 'gancho', foco: 'capitao',
      quem: { capitao: 'cais', pescador: 'esquerda' }, segura: { capitao: 'sino' }, rosto: { capitao: 'sereno' } },
    { de: 'nobody', plano: 'medio', foco: 'pescador', rosto: { pescador: 'entediado' }, pose: { pescador: 'maos-no-bolso' } },
    { de: 'You see', plano: 'aberto', foco: 'marca:pier', quem: { capitao: ['cais', 'pier'] } },
    { de: 'four', plano: 'seguir', foco: 'capitao' },
    { de: 'Every', plano: 'close-reacao', foco: 'capitao', olha: { capitao: 'camera' } },
    { de: 'A new', plano: 'medio', foco: 'novato', quem: { novato: ['cais', 'pier', 'corre'] }, rosto: { novato: 'apavorado' } },
    { de: ['Eight', 2], plano: 'close-reacao', foco: 'novato', olha: { novato: 'capitao' } },
    { de: 'Nope', plano: 'close-reacao', foco: 'capitao', olha: { capitao: 'novato' }, rosto: { capitao: 'debochado' } },
    { de: 'Go', plano: 'aproximar-lento', foco: 'novato', rosto: { novato: 'sem-graca' } },
  ],
  batidas: [
    { em: 'rang', acao: { capitao: 'treme' }, som: 'sino' },
    { em: ['eight', 1], som: 'sino', flash: true },
    { em: 'panicked', gesto: { pescador: 'ombros' } },
    { em: 'shifts', gesto: { capitao: 'mostra' } },
    { em: 'half', gesto: { capitao: 'aponta-cima' }, som: 'sino' },
    { em: 'more', som: 'sino', fx: 'estrelas:capitao' },
    { em: 'gasps', extra: { novato: 'exclamacao' }, tremida: 0.3 },
    { em: 'sinking?', gesto: { novato: 'maos-na-cabeca' }, extra: { novato: 'suor' } },
    { em: 'shift', gesto: { capitao: 'pede-calma' } },
    { em: 'sleep', rosto: { novato: 'sonolento' }, extra: { novato: 'gotas' }, som: 'wahwah' },
  ],
});
