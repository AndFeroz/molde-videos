// Epidemia de riso de 1962 (Tanganyika): meninas que não param de rir. Molde: estrada, pessoas em z 6, câmera lado -4.
import { historia, type CenaEntrada } from '../../molde/src/motor/historia';

type Objs = NonNullable<CenaEntrada<never>['objetos']>;
/** pátio da escola, largo da vila e sala dos médicos: cenário fixo atrás das pessoas */
const ESCOLA: Objs = {
  esc: { tipo: 'casa', em: 'centro', desloca: [0, -9] }, esc2: { tipo: 'casa', em: 'centro', desloca: [-9, -10] }, esc3: { tipo: 'casa', em: 'centro', desloca: [9, -10] }, bco: { tipo: 'banco', em: 'centro', desloca: [-1.9, -4.2], giro: 8 }, brl: { tipo: 'barril', em: 'centro', desloca: [1.7, -4.6] },
  cxa: { tipo: 'caixa', em: 'centro', desloca: [2.4, -4.2], giro: 20 }, arb: { tipo: 'arbusto', em: 'centro', desloca: [3.6, -5] },
};
const VILA: Objs = {
  brl: { tipo: 'barril', em: 'origem', desloca: [-2, 4.6] }, cxa: { tipo: 'caixa', em: 'origem', desloca: [2.1, 4.4], giro: 20 }, feno: { tipo: 'fardo-feno', em: 'origem', desloca: [3, 3.6], giro: -20 }, vrl: { tipo: 'varal', em: 'origem', desloca: [-4, 0.5], giro: 15 },
};
const CONSULTORIO: Objs = {
  f1: { tipo: 'frasco', em: 'tampo-mesa', desloca: [-0.45, 0.1], alto: 0.76, escala: 1.6 }, f2: { tipo: 'frasco', em: 'tampo-mesa', desloca: [-0.2, -0.1], alto: 0.76, escala: 1.3 }, lv: { tipo: 'livro', em: 'tampo-mesa', desloca: [0.5, 0], alto: 0.76, escala: 1.3 },
};

export default historia({
  titulo: 'The Laughing Epidemic',
  elenco: {
    g1: { corpo: 'crianca', roupa: 'vestido-vermelho', cabelo: 'trancas' },
    g2: { corpo: 'crianca', roupa: 'vestido-azul', cabelo: 'coque-preto' },
    g3: { corpo: 'crianca', roupa: 'vestido-amarelo', cabelo: 'rabo-de-cavalo' },
    g4: { corpo: 'crianca', roupa: 'vestido-florido', cabelo: 'cacheado' },
    g5: { corpo: 'crianca', roupa: 'xadrez-verde', cabelo: 'franja' },
    prof: { corpo: 'adulto', roupa: 'terno-cinza', cabelo: 'careca', oculos: true },
    medico: { corpo: 'magro-alto', roupa: 'medico', bigode: true },
    medica: { corpo: 'adulto', roupa: 'medico', cabelo: 'comprido-loiro', oculos: true },
    v1: { corpo: 'adulto', roupa: 'xadrez-vermelho', chapeu: 'palha' },
    v2: { corpo: 'adulto', roupa: 'vestido-florido', cabelo: 'comprido-preto' },
  },
  falas: [{ de: 'Wait,', ate: ['joke?', 1], quem: 'medico' }],
  musica: ['comico', 'tensao', 'comico'],
  cenas: [
    { de: ['Three', 1], isolada: true, lugar: 'estrada', hora: 'manha', plano: 'medio', foco: ['g1', 'g2', 'g3'], transicao: 'corte', camera: { lado: -4, dist: 1.15, mira: 0.5 }, objetos: { ...ESCOLA }, quem: { g1: { x: -0.6, z: 6 }, g2: { x: 0, z: 6 }, g3: { x: 0.6, z: 6 } }, rosto: { g1: 'gargalhada', g2: 'gargalhada', g3: 'gargalhada' }, rostoFixo: true },
    { de: ['thousand', 1], isolada: true, lugar: 'estrada', hora: 'manha', plano: 'medio', foco: ['g1', 'g2', 'g3'], transicao: 'corte', camera: { lado: -4, dist: 1.4, mira: 0.5 }, objetos: { s0: { tipo: 'casa', em: 'centro', desloca: [-4, -7], escala: 0.42 }, s1: { tipo: 'casa', em: 'centro', desloca: [-0.4, -7], escala: 0.42 }, s2: { tipo: 'casa', em: 'centro', desloca: [3.2, -7], escala: 0.42 } }, quem: { g1: { x: -0.6, z: 6 }, g2: { x: 0, z: 6 }, g3: { x: 0.6, z: 6 } }, rosto: { g1: 'gargalhada', g2: 'gargalhada', g3: 'gargalhada' }, rostoFixo: true },
    { de: 'You see', isolada: true, lugar: 'estrada', hora: 'manha', plano: 'medio', foco: 'prof', transicao: 'corte', camera: { lado: -4, dist: 1.4, mira: 0.6 }, objetos: { ...ESCOLA }, quem: { prof: { x: 0, z: 6 } }, rosto: { prof: 'neutro' }, segura: { prof: 'sino' } },
    { de: ['Three', 2], isolada: true, lugar: 'estrada', hora: 'manha', plano: 'aproximar-lento', foco: ['g1', 'g2', 'g3'], transicao: 'corte', camera: { lado: -4, dist: 1.15, mira: 0.5 }, objetos: { ...ESCOLA }, quem: { g1: { x: -0.65, z: 6 }, g2: { x: 0, z: 6 }, g3: { x: 0.65, z: 6 }, g4: { x: -0.35, z: 5 }, g5: { x: 0.35, z: 5 } }, rosto: { g1: 'sorridente', g2: 'sorridente', g3: 'radiante', g4: 'neutro', g5: 'neutro' } },
    { de: 'Not', isolada: true, lugar: 'estrada', hora: 'manha', plano: 'close-reacao', foco: 'g2', transicao: 'corte', camera: { lado: -4, dist: 1.8, mira: 0.5 }, objetos: { ...ESCOLA }, quem: { g1: { x: -0.6, z: 6 }, g2: { x: 0, z: 6 }, g3: { x: 0.6, z: 6 } }, rosto: { g1: 'gargalhada', g2: 'gargalhada', g3: 'gargalhada' }, rostoFixo: true },
    { de: ['Within', 1], isolada: true, lugar: 'estrada', hora: 'manha', plano: 'medio', foco: ['g1', 'g5', 'g3'], transicao: 'corte', camera: { lado: -4, dist: 1.15, mira: 0.4 }, objetos: { ...ESCOLA }, quem: { g1: { x: -0.65, z: 6 }, g2: { x: -0.35, z: 5 }, g3: { x: 0.65, z: 6 }, g4: { x: 0.35, z: 5 }, g5: { x: 0, z: 6 } }, rosto: { g1: 'gargalhada', g2: 'gargalhada', g3: 'gargalhada', g4: 'gargalhada', g5: 'gargalhada' }, rostoFixo: true },
    { de: 'doubled', pose: { g2: 'encolhido', g3: 'agachado', g4: 'encolhido' }, isolada: true, lugar: 'estrada', hora: 'manha', plano: 'medio', foco: ['g2', 'g3', 'g4'], transicao: 'corte', camera: { lado: -4, dist: 1.0, mira: 0.4 }, objetos: { ...ESCOLA }, quem: { g2: { x: -0.65, z: 6 }, g3: { x: 0, z: 6 }, g4: { x: 0.65, z: 6 } }, rosto: { g1: 'gargalhada', g2: 'gargalhada', g3: 'gargalhada', g4: 'gargalhada', g5: 'gargalhada' }, rostoFixo: true },
    { de: 'Soon,', isolada: true, lugar: 'estrada', hora: 'manha', plano: 'medio', foco: ['g1', 'g2', 'g3'], transicao: 'corte', camera: { lado: -4, dist: 1.3, mira: 0.5 }, objetos: { ...ESCOLA }, quem: { g1: { x: -0.65, z: 6 }, g2: { x: 0, z: 6 }, g3: { x: 0.65, z: 6 }, g4: { x: -0.35, z: 5 }, g5: { x: 0.35, z: 5 }, prof: { x: 0, z: 4.2 } }, rosto: { g1: 'gargalhada', g2: 'gargalhada', g3: 'gargalhada', g4: 'gargalhada', g5: 'gargalhada', prof: 'cansado' }, rostoFixo: true },
    { de: 'The teacher', isolada: true, lugar: 'estrada', hora: 'manha', plano: 'gancho', foco: 'prof', transicao: 'corte', camera: { lado: -4, dist: 1.7, mira: 0.2 }, objetos: { ...ESCOLA }, quem: { prof: { x: 0, z: 6 }, g1: { x: -0.62, z: 6 }, g3: { x: 0.62, z: 6 } }, rosto: { prof: 'chocado', g1: 'gargalhada', g3: 'gargalhada' }, rostoFixo: true },
    { de: 'Wait', isolada: true, lugar: 'estrada', hora: 'manha', plano: 'medio', foco: ['medico', 'prof'], transicao: 'corte', camera: { lado: -4, dist: 1.4, mira: 0.6 }, objetos: { ...ESCOLA }, quem: { medico: { x: -0.5, z: 6 }, prof: { x: 0.5, z: 6 } }, rosto: { medico: 'confuso', prof: 'exausto' } },
    { de: ['Nobody', 2], isolada: true, lugar: 'estrada', hora: 'manha', plano: 'medio', foco: 'prof', transicao: 'corte', camera: { lado: -4, dist: 1.2, mira: 0.6 }, objetos: { ...ESCOLA }, quem: { prof: { x: 0, z: 6 } }, rosto: { prof: 'sem-graca' } },
    { de: 'So the school', isolada: true, lugar: 'estrada', hora: 'manha', plano: 'medio', foco: ['prof', 'g3'], transicao: 'corte', camera: { lado: -4, dist: 1.3, mira: 0.5 }, objetos: { ...ESCOLA }, quem: { prof: { x: -0.8, z: 5.6 }, g1: { x: -0.2, z: 6 }, g2: { x: 0.45, z: 6 }, g3: { x: 1.1, z: 6 } }, rosto: { prof: 'determinado', g1: 'gargalhada', g2: 'gargalhada', g3: 'gargalhada' }, rostoFixo: true },
    { de: 'sends', isolada: true, lugar: 'estrada', hora: 'manha', plano: 'seguir', foco: ['g2', 'g1', 'g3'], transicao: 'corte', camera: { lado: -4, dist: 1.05, mira: 0.5 }, objetos: { ...ESCOLA }, quem: { prof: { x: -0.8, z: 5.6 }, g1: { x: -0.2, z: 6, ate: [1.1, 6] }, g2: { x: 0.45, z: 6, ate: [1.75, 6] }, g3: { x: 1.1, z: 6, ate: [2.4, 6] } }, rosto: { prof: 'determinado', g1: 'gargalhada', g2: 'gargalhada', g3: 'gargalhada' }, rostoFixo: true },
    { de: "That's", isolada: true, lugar: 'estrada', hora: 'manha', plano: 'medio', foco: ['g1', 'objeto:bd'], transicao: 'corte', camera: { lado: -4, dist: 1.05, mira: 0.4 }, objetos: { ...ESCOLA, bd: { tipo: 'balde', em: 'centro', desloca: [-0.35, 1.5], escala: 1.7 }, fe: { tipo: 'fardo-feno', em: 'centro', desloca: [-0.35, 1.5], alto: 0.47, escala: 0.42 } }, quem: { g1: { x: 0.45, z: 6 } }, fx: ['brasas'], rosto: { g1: 'gargalhada' }, segura: { g1: 'tocha' }, rostoFixo: true },
    { de: 'Because', isolada: true, lugar: 'vila', hora: 'por-do-sol', plano: 'medio', foco: ['g1', 'g2', 'g4'], transicao: 'corte', camera: { lado: -4, dist: 1.3, mira: 0.5 }, objetos: VILA, quem: { g1: { x: -0.65, z: 8 }, g2: { x: 0, z: 8 }, g4: { x: 0.65, z: 8 }, v1: { x: -0.4, z: 7 }, v2: { x: 0.4, z: 7 } }, rosto: { g1: 'gargalhada', g2: 'gargalhada', g4: 'gargalhada', v1: 'confuso', v2: 'confuso' }, rostoFixo: true },
    { de: ['Within', 2], isolada: true, lugar: 'vila', hora: 'por-do-sol', plano: 'medio', foco: ['v1', 'g2', 'v2'], transicao: 'corte', camera: { lado: -4, dist: 1.3, mira: 0.5 }, objetos: VILA, fx: ['vaga_lumes'], quem: { v1: { x: -0.75, z: 8 }, g2: { x: 0, z: 8 }, v2: { x: 0.75, z: 8 }, g1: { x: -0.38, z: 6.9 }, g4: { x: 0.38, z: 6.9 }, g3: { x: -1.3, z: 6.6 }, prof: { x: 1.3, z: 6.6 } }, rosto: { g1: 'gargalhada', g2: 'gargalhada', g3: 'gargalhada', g4: 'gargalhada', v1: 'gargalhada', v2: 'gargalhada', prof: 'gargalhada' }, rostoFixo: true },
    { de: ['the', 11], isolada: true, lugar: 'interior-casa', hora: 'tarde', plano: 'medio', foco: ['medico', 'medica'], transicao: 'corte', camera: { fixa: { pos: [0.6, 1.5, 3.7], alvo: [0.6, 1.2, 0.1], fov: 56 } }, objetos: CONSULTORIO, quem: { medico: { x: 0.15, z: 0.15 }, medica: { x: 1.05, z: 0.15 } }, rosto: { medico: 'confuso', medica: 'confuso' }, segura: { medica: 'frasco' } },
    { de: 'The best', isolada: true, lugar: 'interior-casa', hora: 'tarde', plano: 'close-reacao', foco: 'medico', transicao: 'corte', camera: { fixa: { pos: [0.55, 1.6, 3.6], alvo: [0.55, 1.3, 0.1], fov: 52 } }, objetos: CONSULTORIO, quem: { medico: { x: 0.2, z: 0.4 }, medica: { x: 1.05, z: 0 } }, rosto: { medica: 'atento', medico: 'pensativo' } },
    { de: 'Kids', isolada: true, lugar: 'estrada', hora: 'manha', plano: 'medio', foco: ['g5', 'g2', 'g4'], transicao: 'corte', camera: { lado: -4, dist: 1.1, mira: 0.5 }, objetos: { ...ESCOLA }, quem: { g5: { x: -0.65, z: 6 }, g2: { x: 0, z: 6 }, g4: { x: 0.65, z: 6 }, g1: { x: -0.35, z: 5 }, g3: { x: 0.35, z: 5 } }, rosto: { g1: 'nervoso', g2: 'nervoso', g3: 'nervoso', g4: 'receoso', g5: 'receoso' }, rostoFixo: true },
    { de: 'Honestly', isolada: true, lugar: 'estrada', hora: 'tarde', plano: 'medio', foco: ['g1', 'g2', 'g3'], transicao: 'corte', camera: { lado: -4, dist: 1.15, mira: 0.5 }, objetos: { ...ESCOLA }, quem: { g1: { x: -0.65, z: 6 }, g2: { x: 0, z: 6 }, g3: { x: 0.65, z: 6 }, prof: { x: -0.35, z: 4.9 }, medico: { x: 0.35, z: 4.9 }, v1: { x: -1, z: 4.3 }, v2: { x: 1, z: 4.3 } }, rosto: { g1: 'gargalhada', g2: 'gargalhada', g3: 'gargalhada', prof: 'gargalhada', v1: 'gargalhada', v2: 'gargalhada', medico: 'gargalhada' }, rostoFixo: true },
  ],
  batidas: [
    { em: ['Three', 1], acao: { g1: 'pula', g2: 'pula', g3: 'pula' }, som: 'risada' },
    { em: ['laughing', 1], acao: { g1: 'pula', g3: 'pula' }, som: 'risada' },
    { em: 'ringing', gesto: { prof: 'levanta-mao' }, som: 'sino' },
    { em: 'bell.', som: 'sino' },
    { em: 'giggling', acao: { g2: 'pula' }, som: 'risada' },
    { em: 'sit,', acao: { g2: 'pula' } },
    { em: 'breathe,', gesto: { g1: 'maos-na-cabeca' } },
    { em: 'doubled', acao: { g2: 'agacha', g3: 'agacha', g4: 'agacha' }, som: 'queda' },
    { em: ['laughing.', 1], acao: { g1: 'pula', g3: 'pula', g5: 'pula' }, som: 'risada' },
    { em: 'begs', gesto: { prof: 'pede-calma' } },
    { em: ['joke?', 1], gesto: { medico: 'ombros' }, extra: { medico: 'interrogacao' } },
    { em: 'tickling,', gesto: { prof: 'nega' } },
    { em: ['home.', 1], gesto: { prof: 'chama' } },
    { em: 'spark', fx: 'faiscas:objeto:bd' },
    { em: 'catch', rosto: { v1: 'gargalhada', v2: 'gargalhada' }, acao: { v1: 'pula', v2: 'pula' }, som: 'risada' },
    { em: 'virus,', gesto: { medico: 'nega' } },
    { em: 'stress.', gesto: { medico: 'mao-no-queixo' } },
    { em: 'cracks,', rosto: { g2: 'gargalhada' }, acao: { g2: 'pula' }, som: 'risada' },
    { em: 'follows.', rosto: { g1: 'gargalhada', g3: 'gargalhada', g4: 'gargalhada', g5: 'gargalhada' }, acao: { g1: 'pula', g3: 'pula' } },
    { em: 'funny.', acao: { g2: 'pula' }, som: 'risada' },
  ],
});
