// As duas lanternas da Old North Church (1775): o sinal que acordou as colônias.
import { historia } from '../../molde/src/motor/historia';

export default historia({
  titulo: 'Lanternas',
  elenco: {
    robert: { corpo: 'magro-alto', roupa: 'camisa-branca', chapeu: 'cartola', cabelo: 'curto-preto' },
    amigo: { corpo: 'forte', roupa: 'xadrez-verde', chapeu: 'palha', barba: true },
    paul: { corpo: 'adulto', roupa: 'casaco-marrom', chapeu: 'coco', bigode: true },
    soldado: { corpo: 'adulto', roupa: 'soldado', chapeu: 'quepe' },
    soldado2: { corpo: 'magro-alto', roupa: 'soldado', chapeu: 'quepe' },
    soldado3: { corpo: 'gordo', roupa: 'soldado', chapeu: 'quepe', bigode: true },
  },
  falas: [],
  musica: ['tensao', 'misterio', 'triunfo'],
  cenas: [
    { de: ['On', 1], lugar: 'praca', hora: 'noite', plano: 'medio', foco: ['robert', 'amigo'], quem: { robert: 'poste', amigo: 'direita' },
      segura: { robert: 'lampiao', amigo: 'lampiao' }, pose: { robert: 'braco-levantado' }, rosto: { robert: 'determinado', amigo: 'focado' } },
    { de: 'You see', plano: 'medio', foco: 'soldado2', quem: { soldado: ['fonte', 'frente'], soldado2: ['banco', 'centro'], soldado3: ['feira', 'direita'] }, segura: { robert: null, amigo: null }, rosto: { soldado: 'bravo', soldado2: 'rosnando', soldado3: 'furioso' } },
    { de: 'The patriots', plano: 'medio', foco: 'amigo', quem: { amigo: 'direita', paul: 'esquerda' }, pose: { amigo: 'bracos-cruzados' }, rosto: { amigo: 'pensativo', paul: 'nervoso' } },
    { de: 'So they', plano: 'medio', foco: 'amigo', segura: { amigo: 'lampiao' }, rosto: { paul: 'focado' } },
    { de: 'Robert and', plano: 'medio', foco: ['robert', 'amigo'], quem: { robert: 'igreja', amigo: 'poste' }, segura: { robert: 'lampiao', amigo: 'lampiao' }, pose: { robert: 'braco-levantado', amigo: 'braco-levantado' }, rosto: { robert: 'determinado', amigo: 'determinado' } },
    { de: 'Down below', plano: 'medio', foco: 'paul', quem: { paul: 'fonte', robert: 'igreja', amigo: 'poste' }, rosto: { paul: 'espantado' } },
    { de: 'Every second', plano: 'close-reacao', foco: 'paul', rosto: { paul: 'apavorado' } },
    { de: 'He grabs', plano: 'seguir', foco: 'paul', quem: { paul: ['esquerda', 'fundo'] }, rosto: { paul: 'determinado' } },
    { de: 'Wait', hora: 'por-do-sol', plano: 'medio', foco: 'soldado3', quem: { soldado3: 'centro' }, rosto: { soldado3: 'confuso' }, olha: { soldado3: 'camera' } },
    { de: 'Well', hora: 'noite', plano: 'medio', foco: ['robert', 'amigo'], quem: { robert: 'igreja', amigo: 'poste' }, segura: { robert: 'lampiao', amigo: 'lampiao' }, rosto: { robert: 'convencido', amigo: 'sorridente' } },
    { de: 'By morning', hora: 'manha', plano: 'medio', foco: 'soldado', quem: { soldado: 'feira', soldado2: 'barraca', soldado3: 'banco', amigo: 'frente' }, rosto: { soldado: 'rosnando', amigo: 'bravo' } },
    { de: 'All because', hora: 'noite', plano: 'medio', sai: ['paul'], foco: ['robert', 'amigo'], quem: { robert: 'igreja', amigo: 'direita' }, segura: { robert: 'lampiao', amigo: 'lampiao' }, rosto: { robert: 'sereno', amigo: 'sereno' } },
  ],
  batidas: [
    { em: ['On', 1], flash: true, fx: 'brilho' },
    { em: 'march', som: 'passos' },
    { em: 'lift', som: 'ding', fx: 'brilho' },
    { em: 'glow', extra: { paul: 'exclamacao' } },
    { em: 'rushes', acao: { paul: 'corre:fundo' }, som: 'passos' },
    { em: 'shots', som: 'boom', fx: 'explosao', tremida: 0.5 },
  ],
});
