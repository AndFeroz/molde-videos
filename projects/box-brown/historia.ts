// Henry "Box" Brown: o homem que se enviou pelo correio para a liberdade (1849). v3 com as peças novas do motor.
import { historia } from '../../molde/src/motor/historia';

export default historia({
  titulo: 'Box Brown',
  elenco: {
    henry: { corpo: 'adulto', roupa: 'camisa-branca', cabelo: 'curto-preto', pele: '#6b4a32' },
    samuel: { corpo: 'forte', roupa: 'casaco-marrom', chapeu: 'coco', bigode: true },
    cocheiro: { corpo: 'magro-alto', roupa: 'xadrez-vermelho', chapeu: 'palha' },
    amigo: { corpo: 'idoso', roupa: 'terno-cinza', chapeu: 'cartola', barba: true },
    amiga: { corpo: 'adulto', roupa: 'vestido-azul', cabelo: 'coque-preto' },
  },
  falas: [
    { de: 'How do', ate: 'gentlemen?', quem: 'henry' },
  ],
  musica: ['tensao', 'misterio', 'triunfo'],
  cenas: [
    { de: ['A', 1], lugar: 'vila', hora: 'manha', plano: 'medio', foco: 'henry', objetos: { caixa: { tipo: 'caixa-grande', em: 'centro' } },
      quem: { henry: 'centro', samuel: 'esquerda' }, rosto: { henry: 'determinado' }, olha: { henry: 'camera' } },
    { de: 'You see', plano: 'medio', foco: 'samuel', quem: { samuel: 'direita' }, rosto: { henry: 'triste' } },
    { de: 'So his', plano: 'medio', foco: 'samuel', quem: { samuel: 'esquerda' }, segura: { samuel: 'martelo' }, rosto: { samuel: 'determinado' } },
    { de: 'Henry curls', plano: 'close-reacao', foco: 'henry', segura: { henry: 'garrafa' }, rosto: { henry: 'nervoso' } },
    { de: 'Samuel hammers', plano: 'medio', foco: 'henry', rosto: { henry: 'apavorado' } },
    { de: 'Then a', lugar: 'estrada', hora: 'tarde', plano: 'medio', foco: 'cocheiro', objetos: { caixa: { tipo: 'caixa-grande', em: 'carroca' }, carro: { tipo: 'carroca', em: 'carroca' } },
      quem: { henry: 'carroca', cocheiro: 'esquerda' }, rosto: { henry: 'nervoso', cocheiro: 'entediado' } },
    { de: 'Every bump', plano: 'medio', foco: 'cocheiro', rosto: { henry: 'apavorado' } },
    { de: 'Wait', lugar: 'rua', hora: 'noite', plano: 'medio', foco: 'cocheiro', objetos: { caixa: { tipo: 'caixa-grande', em: 'esquina' } },
      quem: { cocheiro: 'esquerda', amigo: 'direita', henry: 'esquina' }, rosto: { cocheiro: 'confuso' }, olha: { cocheiro: 'camera' } },
    { de: 'Well', plano: 'medio', foco: 'cocheiro', rosto: { amigo: 'cetico' } },
    { de: 'So it', lugar: 'estrada', hora: 'por-do-sol', plano: 'aberto', foco: 'marca:centro', fx: ['fumaca:centro'], objetos: { t: { tipo: 'trem', em: 'centro' } }, quem: { cocheiro: 'esquerda' } },
    { de: 'In Philadelphia', lugar: 'rua', hora: 'manha', plano: 'medio', foco: 'henry', objetos: { caixa: { tipo: 'caixa-grande', em: 'centro' } },
      quem: { henry: 'centro', amigo: 'esquerda', amiga: 'direita' }, rosto: { henry: 'radiante', amigo: 'espantado', amiga: 'surpreso' } },
    { de: 'Then he', plano: 'medio', foco: 'amigo', rosto: { amiga: 'sorridente', amigo: 'sorridente' } },
    { de: 'One cramped', plano: 'close-reacao', foco: 'henry', rosto: { henry: 'sereno' } },
  ],
  batidas: [
    { em: ['A', 1], flash: true },
    { em: 'enslaved', rosto: { henry: 'triste' } },
    { em: 'hammers', acao: { samuel: 'martela:caixa' }, som: 'batida' },
    { em: 'tosses', gesto: { cocheiro: 'abre-bracos' }, som: 'queda', fx: 'poeira' },
    { em: 'rattles', som: 'passos' },
    { em: 'bump', tremida: 0.5, som: 'queda', extra: { henry: 'suor' } },
    { em: 'Wait', extra: { cocheiro: 'interrogacao' } },
    { em: 'train', som: 'apito' },
    { em: 'pry', fx: 'poeira', som: 'queda' },
    { em: 'sings', som: 'canto' },
  ],
});
