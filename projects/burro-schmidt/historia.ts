// Burro Schmidt: o mineiro que cavou um túnel inútil por 32 anos. Lugar: mina (menos a estrada nova).
import { historia } from '../../molde/src/motor/historia';

const todos = ['will', 'will2', 'velho', 'vizinho'] as const;
type P = (typeof todos)[number];
const so = (...em: P[]) => todos.filter((t) => !em.includes(t)) as P[];
const b: any = { isolada: true, transicao: 'corte', plano: 'medio', lugar: 'mina', hora: 'tarde' };
const fixa = (pos: number[], alvo: number[], fov = 50): any => ({ fixa: { pos, alvo, fov } });
const ob = (tipo: string, em: string, x = 0, z = 0, escala = 1): any => ({ tipo, em, desloca: [x, z], escala });
const e1 = ob('pedra', 'entrada', 0, -0.5, 0.2);
const pedrinhas = { e1, d1: ob('pedra', 'entrada', -0.4, 0, 0.2), d2: ob('pedra', 'entrada', 0.4, 0, 0.2), d3: ob('pedra', 'entrada', 0, 0.3, 0.2) };
const voa = (x: number, z: number, dur = 0.9): any => ({ para: 'entrada', desloca: [x, z], arco: 3, dur });

export default historia({
  titulo: 'The Tunnel to Nowhere',
  elenco: {
    will: { corpo: 'adulto', roupa: 'xadrez-vermelho', chapeu: 'cowboy', cabelo: 'curto-preto', bigode: true },
    will2: { corpo: 'adulto', roupa: 'xadrez-vermelho', chapeu: 'cowboy', cabelo: 'curto-preto', bigode: true, barba: true },
    velho: { corpo: 'idoso', roupa: 'xadrez-vermelho', chapeu: 'cowboy', cabelo: 'curto-grisalho', barba: true },
    vizinho: { corpo: 'gordo', roupa: 'macacao-azul', chapeu: 'palha', cabelo: 'curto-ruivo' },
  },
  musica: ['aventura', 'comico', 'aventura'],
  cenas: [
    { ...b, de: 'This', plano: 'medio', foco: ['will'], camera: fixa([0.3, 1.8, -3.5], [0.3, 1.3, -15]), objetos: pedrinhas, sai: so('will'), quem: { will: ['entrada@0.6,2.5', 'entrada@0.6,8', 'corre'] }, rosto: { will: 'apavorado' } },
    { ...b, de: ['You', 1], foco: ['will'], camera: { lado: -15, dist: 1.3 }, sai: so('will'), quem: { will: 'carrinho@0,1.3' }, segura: { will: 'picareta' }, rosto: { will: 'confiante' } },
    { ...b, de: 'The trail', lugar: 'estrada', plano: 'aberto', foco: ['will'], camera: fixa([0.2, 3, 12.6], [0.2, 1.7, -4], 50), objetos: { m: ob('montanha', 'centro', 5.5, -30) }, sai: so('will'), quem: { will: 'centro@-0.4,-0.5' } },
    { ...b, de: 'So he grabs', foco: ['will', 'objeto:r1'], camera: fixa([-6.2, 2, -4.4], [-3.5, 1, -8.9], 60.5), objetos: { r1: ob('pedra', 'pedras', 0, 0, 1.25) }, sai: so('will'), quem: { will: 'pedras@2,0.8' } },
    { ...b, de: 'He uses', foco: ['will'], camera: { lado: -12, dist: 1.2 }, sai: so('will'), quem: { will: 'carrinho@0,1.3' }, segura: { will: 'dinamite' } },
    { ...b, de: ['Really', 1], foco: ['will', 'objeto:d'], camera: { lado: -20, dist: 1.1 }, objetos: { d: ob('dinamite', 'fundo', 0, 0, 2) }, sai: so('will'), quem: { will: 'fundo@0.9,0.6' }, olha: { will: 'objeto:d' }, rosto: { will: 'espantado' } },
    { ...b, de: 'Boom', foco: ['will'], camera: fixa([2, 2, 2.8], [1.9, 0.2, -10], 31), objetos: pedrinhas, sai: so('will'), quem: { will: ['entrada@0.8,3', 'carrinho@1,-0.7', 'corre'] }, rosto: { will: 'apavorado' } },
    { ...b, de: 'He gets', foco: ['will'], camera: fixa([3.2, 1.8, 0.8], [3.4, 0.8, -4], 55), sai: so('will'), quem: { will: 'carrinho@2.3,1.3' }, ja: { will: 'cai' } },
    { ...b, de: 'Then he does', foco: ['will2', 'objeto:r1'], camera: fixa([-6.2, 2, -4.4], [-3.5, 1, -8.9], 60.5), hora: 'por-do-sol', objetos: { r1: ob('pedra', 'pedras', 0, 0, 1.1) }, sai: so('will2'), quem: { will2: 'pedras@1.7,0.7' }, segura: { will2: 'picareta' } },
    { ...b, de: 'Then, in', lugar: 'estrada', hora: 'manha', plano: 'aberto', foco: ['will2', 'vizinho'], camera: fixa([0.5, 5.5, 16], [-0.8, 0.5, -4], 46), objetos: { c: ob('carroca', 'centro', -0.6, -3) }, sai: so('will2', 'vizinho'), quem: { will2: 'centro@-1.4,1', vizinho: 'centro@1' }, segura: { will2: 'picareta' } },
    { ...b, de: 'Wait', lugar: 'estrada', hora: 'manha', plano: 'close-reacao', foco: ['vizinho'], objetos: { c: ob('carroca', 'centro', -3, -18) }, sai: so('will2', 'vizinho'), quem: { will2: 'centro@-1.4,1', vizinho: 'centro@1' }, segura: { will2: 'picareta' }, rosto: { vizinho: 'confuso', will2: 'boquiaberto' }, olha: { vizinho: 'will2' } },
    { ...b, de: 'Nope', foco: ['will2', 'objeto:r1'], camera: fixa([-6.2, 2, -4.4], [-3.5, 1, -8.9], 60.5), objetos: { r1: ob('pedra', 'pedras', 0, 0, 1.1) }, sai: so('will2'), quem: { will2: 'pedras@1.7,0.7' }, segura: { will2: 'picareta' }, rosto: { will2: 'determinado' } },
    { ...b, de: "It's like", foco: ['will2', 'objeto:p', 'objeto:r2'], camera: fixa([-6, 2, -4], [-3.4, 1, -9], 68), objetos: { p: ob('porta-ferro-aberta', 'pedras', 2.3, -0.9), r2: ob('pedra', 'pedras', 0, 0, 1.2) }, sai: so('will2'), quem: { will2: 'pedras@1.6,0.2' }, segura: { will2: 'picareta' }, olha: { will2: 'marca:pedras' }, rosto: { will2: 'determinado' } },
    { ...b, de: 'Cart after', foco: ['will2', 'objeto:c'], camera: { lado: 88, dist: 1.7 }, objetos: { c: ob('carrinho-mina', 'centro', 0, 0.2) }, sai: so('will2'), quem: { will2: 'centro@0,-1.2' }, olha: { will2: 'objeto:c' }, rosto: { will2: 'exausto' } },
    { ...b, de: 'Finally', hora: 'manha', foco: ['velho'], camera: fixa([0.6, 1.8, -5.8], [0.6, 1.4, -15]), sai: so('velho'), quem: { velho: ['entrada@0.6,0.5', 'entrada@0.6,4.5'] }, segura: { velho: 'picareta' }, rosto: { velho: 'exausto' } },
    { ...b, de: 'Almost', hora: 'manha', plano: 'aberto', foco: ['velho'], camera: fixa([0.8, 1.8, 0.2], [1.3, 1.4, -9], 55), sai: so('velho'), quem: { velho: 'carrinho@0,1.3' }, segura: { velho: 'picareta' } },
    { ...b, de: 'And how', foco: ['velho', 'vizinho'], camera: fixa([3, 1.8, 1.2], [3, 1, -3.5], 58), objetos: { c: ob('carrinho-mina', 'centro', 2.8, -5.4) }, sai: so('velho', 'vizinho'), quem: { velho: 'carrinho@0.6,1.5', vizinho: 'carrinho@2.2,1.8' }, segura: { velho: 'picareta' }, olha: { vizinho: 'camera' } },
    { ...b, de: 'None', foco: ['velho', 'vizinho'], camera: fixa([3, 1.8, 1.2], [3, 1, -3.5], 58), objetos: { c: ob('carrinho-mina', 'centro', 2.8, -5.4) }, sai: so('velho', 'vizinho'), quem: { velho: 'carrinho@0.6,1.5', vizinho: 'carrinho@2.2,1.8' }, segura: { velho: 'picareta' }, olha: { vizinho: 'velho' } },
    { ...b, de: ['Honestly', 1], hora: 'por-do-sol', plano: 'medio', foco: ['velho'], camera: fixa([0.6, 1.7, 0.2], [1.4, 1.1, -5], 46), sai: so('velho'), quem: { velho: 'carrinho@0,1' }, segura: { velho: null }, olha: { velho: 'camera' } },
  ],
  batidas: [
    { em: 'This', fx: ['explosao:e1', 'puff:e1'], fxEscala: 2.5, som: 'boom', flash: true, tremida: 0.5 },
    { em: ['explosion', 1], move: { d1: voa(-1.5, 4), d2: voa(2, 5) } },
    { em: 'thirty-two', fx: 'explosao:e1', fxEscala: 1.2, som: 'boom' },
    { em: ['miner', 1], gesto: { will: 'assente' } },
    { em: 'trail', gesto: { will: 'aponta' } },
    { em: 'hates', gesto: { will: 'sacode-punho' }, rosto: { will: 'irritado' } },
    { em: 'grabs', acao: { will: 'pega' }, segura: { will: 'picareta' } },
    { em: ['digging', 1], acao: { will: 'cava:pedras' }, fx: 'faiscas:pedras', som: 'batida' },
    { em: ['straight', 1], acao: { will: 'cava:pedras' }, som: 'batida' },
    { em: 'dynamite', gesto: { will: 'mostra' } },
    { em: ['short', 1], rosto: { will: 'malicioso' } },
    { em: ['short', 2], fx: 'faiscas:d', extra: { will: 'exclamacao' } },
    { em: 'Boom', fx: 'explosao:e1', fxEscala: 2, som: 'boom', flash: true, tremida: 0.8 },
    { em: 'fly', rosto: { will: 'apavorado' }, move: { d1: voa(-1.2, 14), d2: voa(1.6, 15), d3: voa(0.2, 13) } },
    { em: 'hits', acao: { will: 'cai' }, som: 'queda' },
    { em: 'gets', acao: { will: 'levanta' }, extra: { will: 'fuligem' } },
    { em: 'shrugs', gesto: { will: 'ombros' } },
    { em: 'hauls', segura: { will: 'saco' }, pose: { will: 'dobrado' }, acao: { will: 'anda:centro@3.8,-4.3' } },
    { em: 'again', acao: { will2: 'cava:pedras' } },
    { em: ['after', 1], acao: { will2: 'cava:pedras' } },
    { em: 'beard', pose: { will2: 'ombros-caidos' }, rosto: { will2: 'exausto' }, olha: { will2: 'camera' } },
    { em: 'road', gesto: { vizinho: 'abre-bracos' }, move: { c: { para: 'centro', desloca: [-3, -18], arco: 0, dur: 3.5 } } },
    { em: 'pointless', rosto: { will2: 'boquiaberto' }, som: 'wahwah' },
    { em: 'what', gesto: { vizinho: 'coca-cabeca' }, extra: { vizinho: 'interrogacao' } },
    { em: 'Nope', gesto: { will2: 'nega' } },
    { em: ['digging', 2], acao: { will2: 'cava:pedras' }, fx: 'poeira:r1' },
    { em: 'eighteen', acao: { will2: 'cava:pedras' } },
    { em: 'smashing', acao: { will2: 'cava:pedras' } },
    { em: 'open', som: 'porta' },
    { em: 'door', olha: { will2: 'camera' }, gesto: { will2: 'ombros' } },
    { em: 'pushes', pose: { will2: 'empurrando' }, extra: { will2: 'suor' } },
    { em: ['out', 2], move: { c: { para: 'centro', desloca: [0, 2.6], arco: 0, dur: 2.5 } } },
    { em: ['out', 2], acao: { will2: 'anda:centro@0,1.3' } },
    { em: 'daylight', rosto: { velho: 'espantado' } },
    { em: 'Almost', acao: { velho: 'comemora' }, rosto: { velho: 'radiante' } },
    { em: ['straight', 2], gesto: { velho: 'mostra' }, som: 'ding' },
    { em: 'ore', gesto: { vizinho: 'aponta:c' }, rosto: { velho: 'sem-graca' } },
    { em: 'None', gesto: { velho: 'nega' } },
    { em: 'hands', acao: { velho: 'entrega:vizinho' } },
    { em: 'another', segura: { velho: null, vizinho: 'picareta' }, rosto: { vizinho: 'boquiaberto' } },
    { em: ['walks', 2], acao: { velho: 'anda:centro@2.8,-1.5' } },
    { em: 'refused', gesto: { velho: 'sacode-punho' } },
    { em: 'argument', olha: { velho: 'camera' }, rosto: { velho: 'convencido' } },
    { em: ['mountain', 4], gesto: { velho: 'positivo' }, som: 'ding' },
  ],
});
