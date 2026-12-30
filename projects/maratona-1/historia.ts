// Maratona de 1904, parte 1: Fred ganhou de carro. Parte 2: maratona-2 (Hicks e o veneno).
import { historia, type CenaEntrada, type PosLivre } from '../../molde/src/motor/historia';

type Id = 'fred' | 'mot' | 'r1' | 'r2' | 'r3' | 'alice' | 'juiz' | 'torc' | 'hicks' | 't1' | 't2';
const TODOS: Id[] = ['fred', 'mot', 'r1', 'r2', 'r3', 'alice', 'juiz', 'torc', 'hicks', 't1', 't2'];
const cena = (c: CenaEntrada<Id> & { quem: Partial<Record<Id, unknown>> }): CenaEntrada<Id> => ({ isolada: true, transicao: 'corte', hora: 'tarde', lugar: 'estrada', plano: 'medio', rostoFixo: true, sai: TODOS.filter(p => !(p in c.quem)), ...c });
const fixa = (pos: [number, number, number], alvo: [number, number, number], fov = 40) => ({ fixa: { pos, alvo, fov } });
const p = (x: number, z: number, ate?: [number, number], modo: 'anda' | 'corre' | 'desliza' = 'corre'): PosLivre => ate ? { x, z, ate, modo } : { x, z };
/** Fred e o motorista no carro, que anda de z0 a z1 */
const noCarro = (z0: number, z1: number, x = 0) => ({ fred: p(x + 0.42, z0 - 0.15, [x + 0.42, z1 - 0.15], 'desliza'), mot: p(x - 0.42, z0 - 0.15, [x - 0.42, z1 - 0.15], 'desliza') });
const carro = (z: number, com?: Id, x = 0, giro = 0) => ({ carro: { tipo: 'carro-antigo' as const, em: 'origem', desloca: (com ? [com === 'fred' ? -0.42 : 0.42, 0.15] : [x, z]) as [number, number], giro, ...(com ? { com } : {}) } }); // com = relativo a quem dirige
const estadio = { arq: { tipo: 'arquibancada' as const, em: 'origem', desloca: [0, -5.5] as [number, number] } };
const chegada = { ...estadio, arco: { tipo: 'arco-chegada' as const, em: 'origem', desloca: [0, 0.6] as [number, number] } };

export default historia({
  titulo: 'He Won the Marathon in a Car',
  elenco: {
    fred: { corpo: 'magro-alto', roupa: 'camiseta-vermelha', cabelo: 'topete' },
    mot: { corpo: 'adulto', roupa: 'terno-marrom', chapeu: 'boina' },
    r1: { corpo: 'adulto', roupa: 'camiseta-verde', cabelo: 'curto-preto', bigode: true },
    r2: { corpo: 'gordo', roupa: 'camiseta-laranja', cabelo: 'calvo' },
    r3: { corpo: 'magro-alto', roupa: 'camisa-branca', chapeu: 'boina' },
    alice: { corpo: 'adulto', roupa: 'vestido-azul', cabelo: 'comprido-loiro' },
    juiz: { corpo: 'gordo', roupa: 'terno-cinza', chapeu: 'cartola', bigode: true },
    torc: { corpo: 'adulto', roupa: 'xadrez-verde', chapeu: 'palha', barba: true },
    hicks: { corpo: 'magro-alto', roupa: 'camisa-branca', cabelo: 'curto-loiro', pele: '#b4bdb4' },
    t1: { corpo: 'adulto', roupa: 'terno-marrom', chapeu: 'coco', bigode: true },
    t2: { corpo: 'forte', roupa: 'xadrez-azul', cabelo: 'curto-ruivo' },
  },
  falas: [{ de: 'Need', ate: 'ride?', quem: 'mot' }, { de: 'That guy', ate: ['car!', 4], quem: 'torc' }, { de: 'Relax.', ate: 'joke.', quem: 'fred' }],
  musica: ['comico', 'aventura', 'misterio'],
  cenas: [
    cena({ de: ['He', 1], camera: fixa([0.9, 2.1, 12.4], [0.05, 1.35, 5], 34), foco: 'fred', quem: { ...noCarro(3.4, 5.1), r1: p(-1.3, 4, [-1.3, 4.6]), r2: p(1.45, 3, [1.45, 3.6]) }, objetos: carro(3.4, 'fred'), olha: { fred: 'camera', mot: 'frente', r1: 'fred', r2: 'fred' }, rosto: { fred: 'radiante', mot: 'contente', r1: 'boquiaberto', r2: 'exausto' } }),
    cena({ de: 'And everybody', camera: fixa([0.3, 1.9, 11.2], [0, 1.75, 0]), foco: 'fred', quem: { fred: p(0, 1.6, [0, 3.6]) }, objetos: chegada, olha: { fred: 'camera' }, rosto: { fred: 'radiante' } }),
    cena({ de: 'You see', camera: fixa([0.3, 2, 16.2], [0, 1.1, 4]), foco: ['r1', 'r2'], quem: { r1: p(-0.9, 5.4, [-0.8, 8.2]), r2: p(0.7, 6, [0.7, 8.2]), r3: p(0, 2, [0, 5.4]) }, olha: { r1: 'camera', r2: 'camera', r3: 'camera' }, rosto: { r1: 'exausto', r2: 'exausto', r3: 'exausto' } }),
    cena({ de: 'At mile', camera: fixa([0.2, 1.6, 12.4], [0, 1.0, 5.5]), foco: 'fred', quem: { fred: p(0, 4.6, [0, 6.4]), r3: p(-1.2, 1, [-1.2, 3.5]) }, olha: { fred: 'camera', r3: 'frente' }, rosto: { fred: 'cansado', r3: 'exausto' } }),
    cena({ de: 'sits', camera: fixa([0.6, 1.35, 10.8], [0.15, 0.75, 5.8]), foco: 'fred', quem: { fred: p(0.35, 6.2), r3: p(-1, 3.2, [-0.9, 5.4]) }, ja: { fred: 'senta' }, olha: { fred: 'camera', r3: 'frente' }, rosto: { fred: 'dor', r3: 'exausto' } }),
    cena({ de: 'Then a', camera: fixa([0.5, 1.9, 13], [0.1, 1.05, 5]), foco: ['mot', 'fred'], quem: { fred: p(1.1, 3.3), mot: p(-0.95, 2.8, [-0.95, 5.2], 'desliza') }, objetos: carro(2.8, 'mot', -0.5), ja: { fred: 'senta' }, olha: { fred: 'mot', mot: 'fred' }, rosto: { fred: 'exausto', mot: 'sorridente' } }),
    cena({ de: 'So Fred hops', camera: fixa([-1.1, 2.1, 13.4], [0, 1.2, 5], 39), foco: 'fred', quem: { ...noCarro(0.6, 5.6), r1: p(1.45, 4.4, [1.45, 5.2]), r2: p(-1.5, 2.6, [-1.5, 3.6]) }, objetos: carro(2.6, 'fred'), olha: { fred: 'r1', mot: 'frente', r1: 'fred', r2: 'fred' }, rosto: { fred: 'convencido', mot: 'sorridente', r1: 'furioso', r2: 'boquiaberto' } }),
    cena({ de: 'Eleven', camera: fixa([1.2, 2, 12.8], [0, 1.15, 5]), foco: ['fred', 'mot'], quem: noCarro(3.2, 5), objetos: carro(3.2, 'fred'), olha: { fred: 'camera', mot: 'frente' }, rosto: { fred: 'sereno', mot: 'sereno' } }),
    cena({ de: "Now he's close", camera: fixa([0.2, 1.7, 13], [0, 1.1, 5]), foco: 'fred', quem: { fred: p(0.6, 6.8), mot: p(-0.75, 5.6) }, objetos: carro(2.4, undefined, -0.7, 20), olha: { fred: 'camera', mot: 'objeto:carro' }, rosto: { fred: 'malicioso', mot: 'irritado' }, pose: { mot: 'maos-na-cintura' } }),
    cena({ de: 'So Fred starts', camera: fixa([-0.6, 1.5, 13.4], [0, 1.1, 5]), foco: 'fred', quem: { fred: p(0, 4.2, [0, 8.4]), mot: p(-1.3, 1.5) }, objetos: carro(-1.2, undefined, 0.6, -15), olha: { fred: 'camera', mot: 'fred' }, rosto: { fred: 'convencido', mot: 'boquiaberto' } }),
    cena({ de: 'He jogs', camera: fixa([-0.4, 2, 12.2], [0, 1.8, 0]), foco: 'fred', quem: { fred: p(0, -1.4, [0, 4.4]), juiz: p(-1.25, 2.2), alice: p(1.25, 2.2) }, objetos: chegada, olha: { fred: 'camera', juiz: 'fred', alice: 'fred' }, rosto: { fred: 'contente', juiz: 'radiante', alice: 'radiante' } }),
    cena({ de: 'He could', camera: fixa([0.2, 1.7, 7.4], [0, 1.35, 2]), foco: 'fred', quem: { fred: p(0, 2.4) }, objetos: estadio, olha: { fred: 'camera' }, rosto: { fred: 'nervoso' } }),
    cena({ de: "The president's", camera: fixa([0.1, 1.7, 9.4], [0, 1.2, 2.4]), foco: ['alice', 'fred'], quem: { alice: p(-0.65, 2.6), fred: p(0.65, 2.6), juiz: p(0.1, 0.6) }, objetos: estadio, segura: { alice: 'medalhao' }, olha: { alice: 'fred', fred: 'alice', juiz: 'fred' }, rosto: { alice: 'sorridente', fred: 'sem-graca', juiz: 'orgulhoso' } }),
    cena({ de: 'Then somebody', camera: fixa([-0.3, 1.5, 7], [0, 1.4, 1]), foco: 'torc', quem: { torc: p(0, 2.2) }, objetos: estadio, olha: { torc: 'camera' }, rosto: { torc: 'furioso' } }),
    cena({ de: 'And Fred', camera: fixa([0.1, 1.7, 8.6], [0, 1.25, 2]), foco: 'fred', quem: { fred: p(0, 2.8), alice: p(-0.95, 1.4), juiz: p(1, 1.2) }, objetos: estadio, olha: { fred: 'camera', alice: 'fred', juiz: 'fred' }, rosto: { fred: 'sem-graca', alice: 'chocado', juiz: 'furioso' } }),
    cena({ de: 'They ban', camera: fixa([0, 1.7, 9.2], [0, 1.2, 2.4]), foco: ['juiz', 'fred'], quem: { juiz: p(-0.65, 2.8), fred: p(0.65, 2.7) }, objetos: estadio, olha: { juiz: 'fred', fred: 'juiz' }, rosto: { juiz: 'furioso', fred: 'envergonhado' } }),
    cena({ de: 'Well,', hora: 'por-do-sol', camera: fixa([0.5, 1.7, 14], [0, 1.1, 5]), foco: 'hicks', quem: { hicks: p(0, 5.2, [0.2, 8], 'anda'), t1: p(-1.2, 3.6, [-1.1, 6], 'anda'), t2: p(1.3, 3.4, [1.3, 5.8], 'anda') }, olha: { hicks: 'camera', t1: 'hicks', t2: 'hicks' }, rosto: { hicks: 'tonto', t1: 'nervoso', t2: 'nervoso' } }),
    cena({ de: 'Because', hora: 'por-do-sol', camera: fixa([-0.1, 1.6, 12.8], [0.1, 1.15, 6]), foco: ['t1', 'hicks'], quem: { hicks: p(0.5, 6.6), t1: p(-0.6, 6.7), t2: p(1.25, 4.6) }, segura: { t1: 'frasco' }, olha: { hicks: 't1', t1: 'hicks', t2: 'hicks' }, rosto: { hicks: 'tonto', t1: 'malicioso', t2: 'nervoso' } }),
    cena({ de: 'Why would', hora: 'por-do-sol', camera: fixa([0.1, 1.6, 12.6], [0, 1.2, 6]), foco: 'hicks', quem: { hicks: p(0, 7), t1: p(-0.95, 5.8), t2: p(0.95, 5.8) }, segura: { t1: 'frasco' }, olha: { hicks: 'camera', t1: 'camera', t2: 'hicks' }, rosto: { hicks: 'enjoado', t1: 'malicioso', t2: 'sem-graca' } }),
    cena({ de: 'Follow', camera: fixa([1, 2, 12.4], [0, 1.25, 5]), foco: 'fred', quem: noCarro(2.6, 5.4), objetos: carro(2.6, 'fred'), olha: { fred: 'camera', mot: 'camera' }, rosto: { fred: 'radiante', mot: 'sorridente' } }),
  ],
  batidas: [
    { em: ['He', 1], som: 'whoosh' },
    { em: 'Olympic', gesto: { fred: 'acena' } },
    { em: ['car.', 1], gesto: { fred: 'positivo' }, som: 'pop' },
    { em: 'cheered.', gesto: { fred: 'abre-bracos' }, fx: 'brilho:fred', som: ['torcida', 'ding'], flash: true },
    { em: 'hot', extra: { r1: 'suor', r2: 'suor', r3: 'suor' } },
    { em: 'dropping', acao: { r2: 'cai' }, fx: 'poeira:r2', som: 'queda', tremida: 0.25 },
    { em: 'cramp,', rosto: { fred: 'dor' }, pose: { fred: 'dobrado' }, som: 'wahwah' },
    { em: 'sits', som: 'queda' },
    { em: 'quits.', gesto: { fred: 'nega' }, rosto: { fred: 'desanimado' } },
    { em: 'ride?', gesto: { mot: 'chama' }, rosto: { fred: 'surpreso' }, extra: { fred: 'exclamacao' }, som: 'ding' },
    { em: ['waves', 1], gesto: { fred: 'acena' }, som: 'risada' },
    { em: 'passes.', gesto: { fred: 'acena' }, extra: { r1: 'veia' } },
    { em: 'breaks', fx: ['puff:objeto:carro', 'faiscas:objeto:carro'], som: 'boom', tremida: 0.5, rosto: { fred: 'espantado', mot: 'chocado' } },
    { em: ['down.', 2], gesto: { mot: 'maos-na-cabeca' }, fx: 'puff:objeto:carro' },
    { em: 'amazing.', acao: { fred: 'pula' }, som: 'pulo', rosto: { fred: 'radiante' } },
    { em: 'jogging.', som: 'passos', gesto: { mot: 'maos-na-cabeca' } },
    { em: 'finish', flash: true, som: 'apito' },
    { em: 'nuts.', gesto: { juiz: 'bate-palma', alice: 'bate-palma', fred: 'abre-bracos' }, fx: 'brilho:fred', som: 'torcida' },
    { em: 'something.', extra: { fred: 'suor' } },
    { em: ['waves.', 2], gesto: { fred: 'acena' }, rosto: { fred: 'sem-graca' } },
    { em: 'gold', gesto: { alice: 'mostra' }, som: 'ding' },
    { em: 'yells,', som: 'grito', tremida: 0.4 },
    { em: ['car!', 4], gesto: { torc: 'aponta' }, tremida: 0.3 },
    { em: 'Relax.', gesto: { fred: 'pede-calma' }, extra: { fred: 'suor' } },
    { em: 'joke.', gesto: { fred: 'ombros' }, som: 'wahwah' },
    { em: 'ban', gesto: { juiz: 'aponta:fred' }, som: 'boom', tremida: 0.3 },
    { em: ['won?', 2], gesto: { juiz: 'coca-cabeca' }, olha: { juiz: 'camera' }, extra: { juiz: 'interrogacao' }, rosto: { juiz: 'confuso' } },
    { em: 'stumbling', acao: { hicks: 'tropeca' }, som: 'passos' },
    { em: "He's gray,", extra: { hicks: 'estrelas' } },
    { em: 'feeding', gesto: { t1: 'mostra' }, som: 'tic' },
    { em: 'poison.', rosto: { hicks: 'chocado' }, extra: { hicks: 'exclamacao' }, som: 'boom', flash: true, tremida: 0.4 },
    { em: ['that?', 4], gesto: { t1: 'ombros' } },
    { em: 'two,', extra: { hicks: 'estrelas' }, som: 'ding' },
    { em: 'Follow', gesto: { fred: 'chama' }, som: 'pop' },
    { em: 'like', gesto: { fred: 'positivo' }, som: 'pop' },
  ],
});
