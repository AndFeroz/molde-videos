// Maratona de 1904, parte 2: Tom Hicks ganhou envenenado pelos treinadores; o carteiro cubano cochilou e chegou em 4º.
import { historia, type CenaEntrada, type PosLivre } from '../../molde/src/motor/historia';

type Id = 'hicks' | 'tom' | 't1' | 't2' | 'cart' | 'fred' | 'mot' | 'juiz' | 'm1' | 'm2' | 'm3' | 'm4' | 'r1' | 'r2';
const TODOS: Id[] = ['hicks', 'tom', 't1', 't2', 'cart', 'fred', 'mot', 'juiz', 'm1', 'm2', 'm3', 'm4', 'r1', 'r2'];
const cena = (c: CenaEntrada<Id> & { quem: Partial<Record<Id, unknown>> }): CenaEntrada<Id> => ({ isolada: true, transicao: 'corte', hora: 'tarde', lugar: 'estrada', plano: 'medio', rostoFixo: true, sai: TODOS.filter(p => !(p in c.quem)), ...c });
const fixa = (pos: [number, number, number], alvo: [number, number, number], fov = 40) => ({ fixa: { pos, alvo, fov } });
const p = (x: number, z: number, ate?: [number, number], modo: 'anda' | 'corre' | 'desliza' = 'corre'): PosLivre => ate ? { x, z, ate, modo } : { x, z };
const noCarro = (z0: number, z1: number, x = 0) => ({ fred: p(x + 0.42, z0 - 0.15, [x + 0.42, z1 - 0.15], 'desliza'), mot: p(x - 0.42, z0 - 0.15, [x - 0.42, z1 - 0.15], 'desliza') });
const carro = (z: number) => ({ carro: { tipo: 'carro-antigo' as const, em: 'origem', desloca: [-0.42, 0.15] as [number, number], giro: 0, com: 'fred' as const } });
const ob = <T extends string>(tipo: T, x: number, z: number, mais: object = {}) => ({ tipo, em: 'origem', desloca: [x, z] as [number, number], ...mais });
const estadio = { arq: ob('arquibancada', 0, -5.5) };
const chegada = { ...estadio, arco: ob('arco-chegada', 0, 0.6) };
const pomar = { arv: ob('arvore', -1.7, 2.6), a1: ob('maca', 0.55, 5.6, { escala: 1.5 }), a2: ob('maca', 0.85, 5.1, { escala: 1.5 }), a3: ob('maca', -0.7, 5.9, { escala: 1.5 }) };
const ar = 0.45; // Tom carregado: pés fora do chão

export default historia({
  titulo: 'Rat Poison Won Him Gold',
  elenco: {
    hicks: { corpo: 'magro-alto', roupa: 'camisa-branca', cabelo: 'curto-loiro', pele: '#b4bdb4' },   // Tom envenenado
    tom: { corpo: 'magro-alto', roupa: 'camisa-branca', cabelo: 'curto-loiro' },                      // Tom antes do veneno
    t1: { corpo: 'adulto', roupa: 'terno-marrom', chapeu: 'coco', bigode: true },
    t2: { corpo: 'forte', roupa: 'xadrez-azul', cabelo: 'curto-ruivo' },
    cart: { corpo: 'adulto', roupa: 'camisa-branca', chapeu: 'boina', cabelo: 'curto-preto' },
    fred: { corpo: 'magro-alto', roupa: 'camiseta-vermelha', cabelo: 'topete' },
    mot: { corpo: 'adulto', roupa: 'terno-marrom', chapeu: 'boina' },
    juiz: { corpo: 'gordo', roupa: 'terno-cinza', chapeu: 'cartola', bigode: true },
    m1: { corpo: 'adulto', roupa: 'medico', cabelo: 'curto-grisalho', oculos: true, bigode: true },
    m2: { corpo: 'gordo', roupa: 'medico', cabelo: 'calvo' },
    m3: { corpo: 'magro-alto', roupa: 'medico', cabelo: 'curto-preto', barba: true },
    r1: { corpo: 'adulto', roupa: 'camiseta-verde', cabelo: 'curto-preto', bigode: true },
    r2: { corpo: 'gordo', roupa: 'camiseta-laranja', cabelo: 'calvo' },
    m4: { corpo: 'adulto', roupa: 'medico', cabelo: 'comprido-loiro' },
  },
  musica: ['comico', 'aventura', 'comico'],
  cenas: [
    cena({ de: 'His own', camera: fixa([0.1, 1.7, 10], [0.1, 1.42, 6.5]), foco: 'hicks', quem: { hicks: p(-0.18, 6.7), t1: p(0.42, 6.7) }, segura: { t1: 'frasco' }, olha: { hicks: 'camera', t1: 'hicks' }, rosto: { hicks: 'apavorado', t1: 'malicioso' } }),
    cena({ de: 'and he won', camera: fixa([0.2, 1.9, 11.6], [0, 1.75, 0]), foco: 'hicks', quem: { hicks: p(0, 0.9, [0, 6.6]) }, objetos: chegada, olha: { hicks: 'camera' }, rosto: { hicks: 'tonto' } }),
    cena({ de: 'You see', camera: fixa([0.9, 2.1, 13.2], [0.05, 1.2, 5]), foco: 'fred', quem: { ...noCarro(2.8, 5.2), cart: p(-1.5, -2, [-1.5, 4.2]) }, objetos: carro(2.8), olha: { fred: 'camera', mot: 'frente', cart: 'fred' }, rosto: { fred: 'convencido', mot: 'sorridente', cart: 'boquiaberto' } }),
    cena({ de: 'Tom is', camera: fixa([-0.3, 1.6, 12.6], [0, 1.1, 5.5]), foco: 'tom', quem: { tom: p(0, -2, [0, 7]), t1: p(-1.2, -4.2, [-1.2, 4.6]), t2: p(1.2, -4.4, [1.2, 4.4]) }, olha: { tom: 'camera', t1: 'tom', t2: 'tom' }, rosto: { tom: 'exausto', t1: 'atento', t2: 'atento' } }),
    cena({ de: 'He begs', camera: fixa([0.1, 1.6, 12.4], [0, 1.15, 6]), foco: ['tom', 't1'], quem: { tom: p(0.55, 6.8), t1: p(-0.55, 6.6) }, segura: { t1: 'galao' }, pose: { tom: 'maos-juntas' }, olha: { tom: 't1', t1: 'tom' }, rosto: { tom: 'choroso', t1: 'cetico' } }),
    cena({ de: 'His coaches', camera: fixa([-0.1, 1.6, 12], [0, 1.2, 6]), foco: ['t1', 't2'], quem: { t1: p(-0.5, 6.7), t2: p(0.55, 6.5) }, segura: { t1: 'galao' }, pose: { t2: 'bracos-cruzados' }, olha: { t1: 'camera', t2: 'camera' }, rosto: { t1: 'irritado', t2: 'emburrado' } }),
    cena({ de: 'Instead,', camera: fixa([-0.15, 1.7, 10.4], [-0.1, 1.4, 6]), foco: ['tom', 't2'], quem: { tom: p(0.24, 6.6), t2: p(-0.42, 6.6) }, segura: { t2: 'ovo' }, olha: { tom: 'camera', t2: 'tom' }, rosto: { tom: 'nervoso', t2: 'focado' } }),
    cena({ de: 'with a tiny', camera: fixa([0.15, 1.7, 10.2], [0.1, 1.4, 6]), foco: ['tom', 't1'], quem: { tom: p(-0.2, 6.6), t1: p(0.42, 6.6) }, segura: { t1: 'frasco' }, olha: { tom: 'camera', t1: 'tom' }, rosto: { tom: 'nojo', t1: 'malicioso' } }),
    cena({ de: 'Wait,', camera: fixa([0, 1.7, 10.8], [0, 1.4, 6]), foco: 'tom', quem: { tom: p(0, 6.6), t1: p(-0.85, 5.4), t2: p(0.85, 5.4) }, segura: { t1: 'frasco' }, olha: { tom: 'camera', t1: 'camera', t2: 'camera' }, rosto: { tom: 'chocado', t1: 'sem-graca', t2: 'sem-graca' } }),
    cena({ de: 'Nope.', camera: fixa([-1.6, 0.8, 11], [0.15, 1.2, 6.3]), foco: 'm1', quem: { m1: p(0, 6.8), m2: p(1.35, 5.6) }, segura: { m1: 'frasco' }, olha: { m1: 'camera', m2: 'm1' }, rosto: { m1: 'confiante', m2: 'orgulhoso' } }),
    cena({ de: 'And it works', camera: fixa([5.2, 1.5, 12], [0, 1.15, 5.1], 34), foco: 'tom', quem: { tom: p(0, 1.6, [0, 6.1]), t1: p(-1.1, -0.8, [-1.1, 4.4]) }, olha: { tom: 'camera', t1: 'tom' }, rosto: { tom: 'radiante', t1: 'orgulhoso' } }),
    cena({ de: 'Then he', camera: fixa([0, 1.7, 11], [0, 1.4, 6]), foco: 'tom', quem: { tom: p(0, 6.6) }, olha: { tom: 'camera' }, rosto: { tom: 'enjoado' } }),
    cena({ de: 'gray.', camera: fixa([0, 1.7, 11], [0, 1.4, 6]), foco: 'hicks', quem: { hicks: p(0, 6.6) }, olha: { hicks: 'camera' }, rosto: { hicks: 'tonto' } }),
    cena({ de: 'So they', camera: fixa([-0.05, 1.7, 11.4], [0, 1.35, 6]), foco: ['hicks', 't1', 't2'], quem: { hicks: p(0, 6.6), t1: p(-0.6, 6.6), t2: p(0.62, 6.6) }, segura: { t1: 'frasco', t2: 'garrafa' }, olha: { hicks: 'camera', t1: 'hicks', t2: 'hicks' }, rosto: { hicks: 'enjoado', t1: 'nervoso', t2: 'sorridente' } }),
    cena({ de: "Now he's", camera: fixa([0.3, 1.9, 12.8], [0, 1.7, 2]), foco: 'hicks', quem: { hicks: p(0.1, 1.2, [-0.2, 5.8], 'anda'), t2: p(1, 0.6, [0.95, 5], 'anda') }, objetos: chegada, olha: { hicks: 'camera', t2: 'camera' }, rosto: { hicks: 'tonto', t2: 'nervoso' } }),
    cena({ de: "It's right", camera: fixa([-0.2, 1.9, 12], [0, 1.75, 1]), foco: ['t2', 'hicks'], quem: { hicks: p(-0.6, 4.4), t2: p(0.6, 4.4) }, objetos: chegada, olha: { hicks: 'objeto:arco', t2: 'camera' }, rosto: { hicks: 'confuso', t2: 'irritado' } }),
    cena({ de: 'Meanwhile,', camera: fixa([0.6, 1.5, 13.4], [0, 1, 5.5]), foco: 'cart', quem: { cart: p(0, -0.4, [0, 8.2]), r1: p(-1.15, -2.4, [-1.15, 5.8]), r2: p(1.2, -3, [1.2, 5.2]) }, olha: { cart: 'camera', r1: 'camera', r2: 'camera' }, rosto: { cart: 'contente', r1: 'exausto', r2: 'exausto' } }),
    cena({ de: 'He gets', camera: fixa([0.2, 1.6, 11.6], [0, 1.2, 5.5]), foco: 'cart', quem: { cart: p(0.1, 6) }, objetos: pomar, segura: { cart: 'maca' }, olha: { cart: 'camera' }, rosto: { cart: 'feliz' } }),
    cena({ de: 'takes', camera: fixa([0.3, 1.9, 10.8], [0.1, 0.65, 5.6]), foco: 'cart', quem: { cart: p(0.95, 5.4) }, ja: { cart: 'cai' }, objetos: { ...pomar }, olha: { cart: 'camera' }, rosto: { cart: 'sonolento' } }),
    cena({ de: 'Back on', camera: fixa([1, 0.55, 12.6], [0, 1.2, 5.5], 36), foco: 'hicks', quem: { hicks: { ...p(0, 1.2, [0, 6.8], 'anda'), nivel: ar }, t1: p(-0.56, 1.1, [-0.56, 6.7], 'anda'), t2: p(0.56, 1.1, [0.56, 6.7], 'anda') }, pose: { hicks: 'carregado', t1: 'ampara-esq', t2: 'ampara-dir' }, olha: { hicks: 'camera', t1: 'camera', t2: 'camera' }, rosto: { hicks: 'tonto', t1: 'nervoso', t2: 'exausto' } }),
    cena({ de: 'Because two', camera: fixa([-0.4, 1.5, 9.8], [0, 1.45, 1]), foco: ['hicks', 't1', 't2'], quem: { hicks: { ...p(0, 0, [0, 3.3], 'anda'), nivel: ar }, t1: p(-0.56, -0.1, [-0.56, 3.2], 'anda'), t2: p(0.56, -0.1, [0.56, 3.2], 'anda') }, objetos: chegada, pose: { hicks: 'carregado', t1: 'ampara-esq', t2: 'ampara-dir' }, olha: { hicks: 'camera', t1: 'camera', t2: 'camera' }, rosto: { hicks: 'tonto', t1: 'nervoso', t2: 'determinado' } }),
    cena({ de: 'They give him the', camera: fixa([0.1, 1.7, 10.4], [0, 1.25, 2.4]), foco: ['hicks', 'juiz'], quem: { hicks: p(0.5, 3.6), juiz: p(-0.6, 3.6) }, objetos: estadio, segura: { juiz: 'medalhao' }, olha: { hicks: 'camera', juiz: 'hicks' }, rosto: { hicks: 'tonto', juiz: 'orgulhoso' } }),
    cena({ de: 'four', camera: fixa([0, 1.9, 12.6], [0, 1.2, 2.4]), foco: 'hicks', quem: { hicks: p(0, 3.9), m1: p(-0.95, 4.1), m2: p(1, 4.1), m3: p(-0.55, 2.9), m4: p(0.55, 2.9) }, objetos: estadio, segura: { hicks: 'medalhao' }, olha: { hicks: 'camera', m1: 'hicks', m2: 'hicks', m3: 'hicks', m4: 'hicks' }, rosto: { hicks: 'enjoado', m1: 'chocado', m2: 'nervoso', m3: 'espantado', m4: 'nervoso' } }),
    cena({ de: 'And the mailman', camera: fixa([0.2, 1.7, 11.8], [0, 1, 5.5]), foco: 'cart', quem: { cart: p(0, 5.6) }, ja: { cart: 'senta' }, objetos: pomar, olha: { cart: 'camera' }, rosto: { cart: 'sonolento' } }),
    cena({ de: 'jogs', camera: fixa([0.3, 1.9, 12], [0, 1.7, 1]), foco: 'cart', quem: { cart: p(0, -0.4, [0, 4.6]), juiz: p(-1.3, 2.4) }, objetos: chegada, olha: { cart: 'camera', juiz: 'cart' }, rosto: { cart: 'radiante', juiz: 'boquiaberto' } }),
    cena({ de: 'So one', camera: fixa([-0.9, 2.1, 12.8], [0, 1.2, 5]), foco: 'fred', quem: noCarro(3.4, 5), objetos: carro(3.4), olha: { fred: 'camera', mot: 'frente' }, rosto: { fred: 'convencido', mot: 'sereno' } }),
    cena({ de: ['one', 2], camera: fixa([0.1, 1.7, 11], [0, 1.35, 6]), foco: 'hicks', quem: { hicks: p(0, 6.6) }, segura: { hicks: 'frasco' }, olha: { hicks: 'camera' }, rosto: { hicks: 'tonto' } }),
    cena({ de: ['one', 3], camera: fixa([-0.3, 1.8, 10.8], [0.1, 0.65, 5.6]), foco: 'cart', quem: { cart: p(0.95, 5.4) }, ja: { cart: 'cai' }, objetos: { ...pomar }, olha: { cart: 'camera' }, rosto: { cart: 'sonolento' } }),
    cena({ de: 'Like if', camera: fixa([0.2, 1.6, 13], [0, 1.2, 5.5]), foco: 'cart', quem: { cart: p(0, 1.2, [0, 7.4]) }, segura: { cart: 'medalhao' }, olha: { cart: 'camera' }, rosto: { cart: 'radiante' } }),
    cena({ de: 'And follow', camera: fixa([0.4, 1.8, 14.2], [0, 1.2, 5]), foco: 'cart', quem: { cart: p(0, 3, [0, 8], 'anda'), hicks: p(0.95, 1.6, [0.95, 6.6], 'anda'), juiz: p(-1.05, 1.4, [-1.05, 6.4], 'anda') }, olha: { cart: 'camera', hicks: 'camera', juiz: 'camera' }, rosto: { cart: 'radiante', hicks: 'tonto', juiz: 'contente' } }),
  ],
  batidas: [
    { em: 'His own', acao: { t1: 'da-na-boca:hicks' }, som: 'whoosh' },
    { em: ['poison', 1], extra: { hicks: 'suor' }, som: 'boom', tremida: 0.35 },
    { em: 'Olympic', gesto: { hicks: 'abre-bracos' }, fx: 'brilho:hicks', som: 'torcida', flash: true },
    { em: 'showed', gesto: { fred: 'acena' }, som: 'pop' },
    { em: 'dying', extra: { tom: 'suor' }, som: 'passos' },
    { em: 'water.', extra: { tom: 'gotas' } },
    { em: 'no.', gesto: { t1: 'nega', t2: 'nega' }, som: 'wahwah' },
    { em: 'crack', acao: { t2: 'da-na-boca:tom' }, som: 'batida' },
    { em: 'mouth,', segura: { t2: 'ovo-quebrado' }, rosto: { tom: 'nojo' }, som: 'agua' },
    { em: 'tiny', acao: { t1: 'da-na-boca:tom' }, som: 'tic' },
    { em: ['poison', 2], extra: { tom: 'exclamacao' }, som: 'boom', tremida: 0.3 },
    { em: 'kill', gesto: { tom: 'maos-na-cabeca' }, extra: { tom: 'interrogacao' } },
    { em: 'Nope.', gesto: { m1: 'nega' } },
    { em: ['doctors', 1], gesto: { m1: 'mostra' } },
    { em: 'espresso.', segura: { m1: 'caneca' }, gesto: { m1: 'positivo' }, som: 'ding' },
    { em: 'works.', som: 'torcida', fx: 'velocidade' },
    { em: 'mile.', rosto: { tom: 'tonto' }, som: 'wahwah' },
    { em: 'gray.', extra: { hicks: 'estrelas' }, som: 'boom' },
    { em: 'give him more', acao: { t1: 'da-na-boca:hicks' }, som: 'tic' },
    { em: 'brandy.', acao: { t2: 'da-na-boca:hicks' }, som: 'pop' },
    { em: 'drunk,', acao: { hicks: 'tropeca' }, extra: { hicks: 'estrelas' } },
    { em: 'twenty', gesto: { hicks: 'aponta' }, rosto: { hicks: 'choroso' } },
    { em: "It's right", gesto: { t2: 'aponta-cima' }, som: 'ding' },
    { em: 'regular', gesto: { cart: 'acena' }, som: 'passos' },
    { em: 'eats', gesto: { cart: 'come' }, som: 'mastiga' },
    { em: 'stomachache,', pose: { cart: 'dobrado' }, segura: { cart: null }, rosto: { cart: 'dor' }, som: 'wahwah' },
    { em: ['nap.', 1], som: 'tic' },
    { em: 'touching', som: 'pop' },
    { em: 'carrying', som: 'torcida' },
    { em: ['finish line.', 2], flash: true, som: 'apito' },
    { em: 'gold', gesto: { juiz: 'aponta' }, fx: 'brilho:hicks', som: 'ding' },
    { em: 'wakes', acao: { cart: 'levanta' }, rosto: { cart: 'surpreso' }, extra: { cart: 'exclamacao' }, som: 'ding' },
    { em: 'fourth.', gesto: { cart: 'abre-bracos' }, fx: 'brilho:cart', som: 'torcida' },
    { em: ['car,', 1], gesto: { fred: 'positivo' }, som: 'pop' },
    { em: ['took', 2], gesto: { hicks: 'levanta-mao' } },
    { em: ['poison,', 3], extra: { hicks: 'estrelas' }, som: 'pop' },
    { em: ['nap.', 2], som: 'pop' },
    { em: 'Like if', gesto: { cart: 'mostra' }, fx: 'brilho:cart', som: 'ding' },
    { em: 'follow,', gesto: { cart: 'chama' }, som: 'pop' },
    { em: 'taller.', acao: { cart: 'pula' }, som: 'pulo' },
  ],
});
