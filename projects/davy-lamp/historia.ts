// A lâmpada de Davy (1815): chama aberta explode o gás; tela de arame resolve. Molde Canary (mina, objeto na mão).
import { historia } from '../../molde/src/motor/historia';

export default historia({
  titulo: 'Davy Lamp',
  elenco: {
    joe: { corpo: 'adulto', roupa: 'mineiro', chapeu: 'capacete-mineiro', bigode: true },
    novato: { corpo: 'magro-alto', roupa: 'xadrez-azul', chapeu: 'bone', cabelo: 'curto-ruivo' },
    bill: { corpo: 'forte', roupa: 'macacao-verde', chapeu: 'capacete-mineiro', barba: true },
  },
  falas: [
    { de: "It's just", ate: 'happen?', quem: 'novato' },
    { de: 'Everybody', ate: 'now!', quem: 'joe' },
  ],
  musica: ['misterio', 'tensao', 'aventura'],
  cenas: [
    { de: ['A', 1], lugar: 'mina', hora: 'manha', plano: 'medio', foco: 'joe',
      quem: { joe: ['entrada', 'trilho'] }, segura: { joe: 'lampiao' }, rosto: { joe: 'determinado' }, olha: { joe: 'camera' } },
    { de: 'You see', plano: 'medio', foco: ['joe','bill'], quem: { joe: 'trilho', bill: 'pedras' }, segura: { joe: 'lampiao' } },
    { de: 'He lights', plano: 'medio', foco: 'joe', quem: { joe: 'pedras' }, segura: { joe: 'lampiao' } },
    { de: 'The new', plano: 'medio', foco: 'novato', quem: { novato: 'esquerda', joe: 'trilho', bill: 'pedras' }, segura: { joe: 'lampiao' }, rosto: { novato: 'debochado' }, olha: { novato: 'joe' } },
    { de: "Joe doesn't", plano: 'medio', foco: ['joe','novato'], rosto: { joe: 'sereno' } },
    { de: 'Then one', hora: 'por-do-sol', plano: 'medio', foco: 'joe', quem: { joe: 'centro', novato: 'esquerda' }, segura: { joe: 'lampiao' }, rosto: { joe: 'atento' } },
    { de: 'Boom', plano: 'medio', foco: ['joe','bill'], rosto: { joe: 'chocado' } },
    { de: 'Joe yells', hora: 'manha', plano: 'medio', foco: 'novato', quem: { novato: ['esquerda', 'frente'], bill: 'pedras', joe: ['entrada', 'trilho'] }, segura: { joe: 'lampiao' } },
    { de: 'Wait', plano: 'medio', foco: 'novato', quem: { novato: 'esquerda', bill: 'frente', joe: 'trilho' }, rosto: { novato: 'confuso' }, olha: { novato: 'camera' } },
    { de: 'Well', plano: 'medio', foco: 'bill', quem: { joe: 'trilho', bill: 'frente', novato: 'esquerda' }, segura: { joe: 'lampiao' }, rosto: { novato: 'atento', bill: 'atento' } },
    { de: 'Then a', hora: 'manha', plano: 'medio', foco: 'joe', quem: { joe: 'centro' }, sai: ['bill', 'novato'], segura: { joe: 'lampiao' }, rosto: { joe: 'calmo' }, olha: { joe: 'camera' } },
    { de: 'The metal', plano: 'medio', foco: 'novato', rosto: { novato: 'atento' } },
    { de: 'The gas', plano: 'medio', foco: 'bill', quem: { bill: 'esquerda' }, rosto: { bill: 'atento' } },
    { de: 'And Davy', plano: 'medio', foco: 'joe', quem: { joe: 'centro' }, segura: { joe: 'lampiao' }, rosto: { joe: 'sorridente' } },
  ],
  batidas: [
    { em: ['A', 1], flash: true, som: 'ding' },
        { em: 'shrugs', rosto: { novato: 'gargalhada' } },
    { em: 'jumps', rosto: { joe: 'surpreso' }, extra: { joe: 'exclamacao' } },
    { em: 'Boom', fx: 'explosao', flash: true, tremida: 0.6, som: 'queda' },
    { em: 'dives', acao: { joe: 'cai' } },
    { em: 'Everybody', gesto: { joe: 'chama' }, rosto: { joe: 'apavorado' }, tremida: 0.4 },
    { em: 'run', acao: { novato: 'corre:esquerda', bill: 'corre:direita' }, rosto: { novato: 'apavorado', bill: 'assustado' }, som: 'passos' },
    { em: ['Wait', 1], extra: { novato: 'interrogacao' } },
    { em: ['wire', 2], som: 'ding', fx: 'brilho' },
    { em: 'patented', rosto: { joe: 'radiante' } },
  ],
});
