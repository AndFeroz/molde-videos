// Tama, a gata chefe da estação Kishi.
import { historia } from '../../molde/src/motor/historia';

export default historia({
  titulo: 'Station Master Cat',
  elenco: {
    ned: { corpo: 'forte', roupa: 'xadrez-vermelho', chapeu: 'bone', bigode: true },
    ana: { corpo: 'adulto', roupa: 'casaco-marrom', cabelo: 'coque-preto' },
    turista: { corpo: 'magro-alto', roupa: 'camiseta-laranja', chapeu: 'bone-azul', oculos: true },
    turista2: { corpo: 'gordo', roupa: 'camiseta-verde', cabelo: 'curto-loiro' },
    dama: { corpo: 'adulto', roupa: 'vestido-amarelo', cabelo: 'comprido-preto' },
    menino: { corpo: 'crianca', roupa: 'camiseta-vermelha', cabelo: 'curto-ruivo' },
  },
  musica: ['comico', 'aventura', 'comico'],
  cenas: [
    { de: 'This', isolada: true, lugar: 'vila', hora: 'manha', plano: 'gancho', foco: ['ned', 'ana', 'objeto:cat'], transicao: 'corte', camera: { lado: -4, dist: 1.1, mira: 0.6 }, objetos: { m: { tipo: 'mesa', em: 'centro', desloca: [0, 0.7] }, cat: { tipo: 'gato-chefe', em: 'centro', desloca: [0, 0.7], sobe: 0.76, escala: 1.2 }, r: { tipo: 'tigela-racao', em: 'centro', desloca: [0.4, 0.7], sobe: 0.76, escala: 1.5 }, tr: { tipo: 'trem', em: 'centro', desloca: [-3, -5.5], giro: 90 } }, sai: ['turista', 'turista2', 'dama', 'menino'], quem: { ned: 'centro@-1.0,-0.5', ana: 'centro@1.0,-0.5' }, rosto: { ned: 'radiante', ana: 'radiante' } },
    { de: 'You', isolada: true, lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['ned'], transicao: 'corte', camera: { lado: -4, dist: 0.95, mira: 0.7 }, objetos: { cd: { tipo: 'cadeira', em: 'centro', desloca: [-1.7, -0.5] }, tr: { tipo: 'trem', em: 'centro', desloca: [-3, -5.5], giro: 90 } }, sai: ['ana', 'turista', 'turista2', 'dama', 'menino'], quem: { ned: 'centro@-0.3,0.2' }, rosto: { ned: 'receoso' } },
    { de: 'So,', isolada: true, lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['ana', 'ned', 'objeto:cat'], transicao: 'corte', camera: { lado: -4, dist: 1.2, mira: 0.6 }, objetos: { m: { tipo: 'mesa', em: 'centro', desloca: [0, 0.7] }, cat: { tipo: 'gato-chefe', em: 'centro', desloca: [0, 0.7], sobe: 0.76, escala: 1.2 }, tr: { tipo: 'trem', em: 'centro', desloca: [-3, -5.5], giro: 90 } }, sai: ['turista', 'turista2', 'dama', 'menino'], quem: { ana: 'centro@-0.9,-0.5', ned: 'centro@1.0,-0.5' }, rosto: { ana: 'contente', ned: 'espantado' } },
    { de: 'even', isolada: true, lugar: 'praca', hora: 'manha', plano: 'medio', foco: ['ana', 'objeto:cat'], transicao: 'corte', camera: { lado: -4, dist: 0.95, mira: 0.6 }, objetos: { m: { tipo: 'mesa', em: 'centro', desloca: [0, 0.7] }, cat: { tipo: 'gato-chefe', em: 'centro', desloca: [0, 0.7], sobe: 0.76, escala: 1.2 } }, sai: ['ned', 'turista2', 'dama', 'menino'], quem: { ana: 'centro@-0.9,-0.5', turista: 'centro@1.0,-0.5' }, rosto: { ana: 'radiante', turista: 'radiante' } },
    { de: ['Wait', 1], isolada: true, lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['turista', 'objeto:cat'], transicao: 'corte', camera: { lado: -4, dist: 1.1, mira: 0.7 }, objetos: { m: { tipo: 'mesa', em: 'centro', desloca: [1.2, 0.3] }, cat: { tipo: 'gato-chefe', em: 'centro', desloca: [1.2, 0.3], sobe: 0.76, escala: 1.2 }, tr: { tipo: 'trem', em: 'centro', desloca: [-3, -5.5], giro: 90 } }, sai: ['ned', 'ana', 'turista2', 'dama', 'menino'], quem: { turista: 'centro@-0.9,-0.4' }, rosto: { turista: 'confuso' } },
    { de: 'Well', isolada: true, lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['ned', 'turista2', 'objeto:cat'], transicao: 'corte', camera: { lado: -4, dist: 1.3, mira: 0.7 }, objetos: { b: { tipo: 'balcao', em: 'centro', desloca: [0.1, 0.4] }, cat: { tipo: 'gato-chefe', em: 'centro', desloca: [0.1, 0.4], sobe: 1.07, escala: 1.2 }, tr: { tipo: 'trem', em: 'centro', desloca: [-3, -5.5], giro: 90 } }, sai: ['ana', 'turista', 'dama', 'menino'], quem: { ned: 'centro@-1.4,-0.4', turista2: 'centro@1.6,-0.5' }, rosto: { ned: 'contente', turista2: 'radiante' } },
    { de: ['People', 1], isolada: true, lugar: 'mercado', hora: 'manha', plano: 'medio', foco: ['turista', 'dama', 'turista2', 'objeto:cat'], transicao: 'corte', camera: { lado: -4, dist: 1.2, mira: 0.6 }, objetos: { f: { tipo: 'mesa', em: 'centro', desloca: [0, 0.8] }, cat: { tipo: 'gato-chefe', em: 'centro', desloca: [0, 0.8], sobe: 0.76, escala: 1.2 } }, sai: ['ned', 'ana', 'menino'], quem: { turista: 'centro@-1.0,-0.4', dama: 'centro@-0.1,-0.5', turista2: 'centro@1.0,-0.4' }, rosto: { turista: 'radiante', dama: 'radiante', turista2: 'espantado' }, segura: { dama: 'camera-foto' }, olha: { turista: 'objeto:cat', dama: 'objeto:cat', turista2: 'objeto:cat' } },
    { de: 'next', isolada: true, lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['turista', 'turista2'], transicao: 'corte', camera: { lado: -4, dist: 0.8, mira: 0.7 }, objetos: { tr: { tipo: 'trem', em: 'centro', desloca: [-3, -5.5], giro: 90 } }, sai: ['ned', 'ana', 'dama', 'menino'], quem: { turista: 'centro@-0.6,1.2', turista2: 'centro@0.6,1.2' }, rosto: { turista: 'radiante', turista2: 'radiante' } },
    { de: 'pay?', isolada: true, lugar: 'rua', hora: 'manha', plano: 'medio', foco: ['ned', 'ana', 'objeto:cat'], transicao: 'corte', camera: { lado: 4, dist: 1.0, mira: 0.6 }, objetos: { m: { tipo: 'mesa', em: 'centro', desloca: [0, 0.7] }, cat: { tipo: 'gato-chefe', em: 'centro', desloca: [0, 0.7], sobe: 0.76, escala: 1.2 }, r: { tipo: 'tigela-racao', em: 'centro', desloca: [0.4, 0.7], sobe: 0.76, escala: 1.5 } }, sai: ['turista', 'turista2', 'dama', 'menino'], quem: { ned: 'centro@-0.9,-0.5', ana: 'centro@1.0,-0.5' }, rosto: { ned: 'contente', ana: 'contente' } },
    { de: 'promoted', isolada: true, lugar: 'praca', hora: 'manha', plano: 'medio', foco: ['ana', 'ned', 'objeto:cat'], transicao: 'corte', camera: { lado: 4, dist: 1.0, mira: 0.6 }, objetos: { m: { tipo: 'mesa', em: 'centro', desloca: [0, 0.7] }, cat: { tipo: 'gato-chefe', em: 'centro', desloca: [0, 0.7], sobe: 0.76, escala: 1.2 } }, sai: ['turista', 'turista2', 'dama', 'menino'], quem: { ana: 'centro@-1.0,-0.5', ned: 'centro@1.0,-0.5' }, rosto: { ana: 'radiante', ned: 'radiante' } },
    { de: 'works', isolada: true, lugar: 'vila', hora: 'por-do-sol', plano: 'medio', foco: ['ned', 'ana', 'dama'], transicao: 'corte', camera: { lado: -4, dist: 0.75, mira: 0.6 }, objetos: { tr: { tipo: 'trem', em: 'centro', desloca: [-3, -5.5], giro: 90 } }, sai: ['turista2'], quem: { ned: 'centro@-1.0,1.0', ana: 'centro@0,0.9', dama: 'centro@1.0,1.0' }, rosto: { ned: 'triste', ana: 'triste', dama: 'triste' } },
    { de: 'Honestly', isolada: true, lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['ned', 'ana', 'objeto:cat'], transicao: 'corte', camera: { lado: 4, dist: 1.1, mira: 0.6 }, objetos: { m: { tipo: 'mesa', em: 'centro', desloca: [0, 0.7] }, cat: { tipo: 'gato-chefe', em: 'centro', desloca: [0, 0.7], sobe: 0.76, escala: 1.2 }, tr: { tipo: 'trem', em: 'centro', desloca: [-3, -5.5], giro: 90 } }, sai: ['turista', 'turista2', 'dama', 'menino'], quem: { ned: 'centro@-0.9,-0.5', ana: 'centro@1.0,-0.5' }, rosto: { ned: 'gargalhada', ana: 'sorridente' } },
  ],
  batidas: [
    { em: 'This', acao: { ned: 'comemora', ana: 'comemora' }, som: 'ding' },
    { em: ['boss', 2], gesto: { ana: 'mostra' } },
    { em: ['what?', 1], gesto: { turista: 'ombros' } },
    { em: 'greets', gesto: { ned: 'acena-esq' } },
    { em: 'picture.', gesto: { dama: 'tira-foto' }, flash: true, som: 'tic' },
    { em: ['up.', 1], acao: { turista: 'comemora', turista2: 'comemora' }, som: 'ding' },
    { em: 'promoted', gesto: { ana: 'levanta-mao', ned: 'levanta-mao' } },
    { em: 'late.', gesto: { ned: 'gargalha', ana: 'gargalha' }, som: 'risada' },
  ],
});
