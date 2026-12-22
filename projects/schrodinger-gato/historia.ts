// Schrodinger e o gato (1935): experimento mental para zombar da interpretação de Copenhague. Molde simples: 1 cientista, caixa, gato, frasco.
import { historia } from '../../molde/src/motor/historia';

export default historia({
  titulo: 'Schrodinger Cat',
  elenco: {
    erwin: { corpo: 'adulto', roupa: 'medico', cabelo: 'curto-ruivo', bigode: true },
    colega: { corpo: 'magro-alto', roupa: 'terno-cinza', chapeu: 'coco' },
  },
  falas: [],
  musica: ['misterio', 'tensao', 'triunfo'],
  cenas: [
    { de: ['A', 1], lugar: 'rua', hora: 'tarde', plano: 'medio', foco: 'erwin',
      objetos: { caixa: { tipo: 'caixa-grande', em: 'esquerda' }, gato: { tipo: 'gato', em: 'direita' } },
      quem: { erwin: 'centro', colega: 'calcada-dir' }, segura: { erwin: 'frasco' }, rosto: { erwin: 'debochado' }, olha: { erwin: 'camera' } },
    { de: 'You see', plano: 'medio', foco: 'erwin', rosto: { erwin: 'irritado' } },
    { de: 'The physics', plano: 'medio', foco: ['erwin', 'colega'], quem: { colega: 'calcada-dir' }, rosto: { colega: 'confiante' }, olha: { colega: 'erwin' } },
    { de: 'Erwin thought', plano: 'medio', foco: 'erwin', rosto: { erwin: 'debochado' } },
    { de: 'Put a cat', plano: 'medio', foco: ['erwin', 'marca:direita'], quem: { erwin: 'centro' } },
    { de: 'Add a speck', plano: 'medio', foco: ['erwin', 'marca:esquerda'], segura: { erwin: 'frasco' }, rosto: { erwin: 'focado' } },
    { de: ['Now', 1], plano: 'medio', foco: ['erwin', 'marca:direita'] },
    { de: 'According', plano: 'medio', foco: ['erwin', 'colega'], rosto: { erwin: 'sereno', colega: 'confuso' } },
    { de: ['Wait', 1], plano: 'medio', foco: 'colega', rosto: { colega: 'confuso' }, olha: { colega: 'camera' } },
    { de: 'Well', plano: 'medio', foco: 'erwin', rosto: { erwin: 'sorridente' } },
    { de: 'No real', plano: 'medio', foco: ['erwin', 'marca:direita'] },
    { de: 'But the idea', plano: 'medio', foco: ['erwin', 'colega'], rosto: { colega: 'espantado' } },
    { de: 'Personally', plano: 'medio', foco: ['erwin', 'marca:direita'], rosto: { erwin: 'pensativo' } },
  ],
  batidas: [
    { em: ['A', 1], flash: true, som: 'ding' },
    { em: 'annoyed', extra: { erwin: 'exclamacao' } },
    { em: 'ridiculous', rosto: { erwin: 'gargalhada' } },
    { em: 'poison', fx: 'brilho', som: 'ding' },
    { em: ['Wait', 1], extra: { colega: 'interrogacao' } },
    { em: 'joke', rosto: { erwin: 'gargalhada' }, som: 'risada' },
  ],
});
