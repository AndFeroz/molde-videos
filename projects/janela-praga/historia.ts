// A defenestração de Praga (1618): três pela janela, um vira barão.
import { historia, type CenaEntrada } from '../../molde/src/motor/historia';

type Id = 'mart' | 'slav' | 'fab' | 'fab2' | 'l1' | 'l2' | 'imp' | 'padre';
const TODOS: Id[] = ['mart', 'slav', 'fab', 'fab2', 'l1', 'l2', 'imp', 'padre'];
const fora = (q: object) => TODOS.filter(p => !(p in q));
// cena isolada: só está quem aparece em `quem`
const cena = (c: CenaEntrada<Id> & { quem: Partial<Record<Id, string>> }): CenaEntrada<Id> => ({ isolada: true, transicao: 'corte', hora: 'manha', rostoFixo: true, sai: fora(c.quem), ...c });
const fixa = (pos: [number, number, number], alvo: [number, number, number], fov = 35) => ({ fixa: { pos, alvo, fov } });

const QUEDA = fixa([-0.7, 2.6, 9.3], [-0.72, 2.1, -2], 40);
const RUA = fixa([-0.6, 1.9, 9.3], [-0.6, 1.9, -2], 44);
/** câmera frontal: x do centro, distância até a fila das pessoas (z) */
const frente = (x: number, d: number, z = 0.6, fov = 35) => fixa([x, 1.8, z + d], [x, 1.15, z], fov);
/** sala: câmera no comprimento do cômodo (olha para -x), gente em 'esquerda@fundo,-lado'; x = centro da fila na tela */
const naSala = (x: number, d: number, fov = 42) => fixa([-1.6 + d, 1.8, 2 - x], [-1.6, 1.15, 2 - x], fov);
const M = 'porta-2@0.5,1.7', S = 'porta-2@1.35,2.2', F = 'porta-2@2.2,1.7';
const caidos = { mart: M, slav: S, fab: F };
const salaQ = { l1: 'esquerda@0.8,1.1', l2: 'esquerda@-0.2,1.6', mart: 'esquerda@0.2,-0.3', slav: 'esquerda@-0.6,-0.9', fab: 'esquerda@0.4,-1.4' };
const sala = { lugar: 'interior-casa' as const, plano: 'medio' as const };
const beco = { lugar: 'beco' as const, plano: 'medio' as const };
const olhamCam = { mart: 'camera', slav: 'camera', fab: 'camera' } as const;

export default historia({
  titulo: 'Baron of Highfall',
  elenco: {
    mart: { corpo: 'gordo', roupa: 'casaco-marrom', cabelo: 'calvo', bigode: true },
    slav: { corpo: 'idoso', roupa: 'doutor-antigo', cabelo: 'curto-grisalho', barba: true },
    fab: { corpo: 'magro-alto', roupa: 'camisa-branca', cabelo: 'curto-ruivo' },
    fab2: { corpo: 'magro-alto', roupa: 'camisa-branca', cabelo: 'curto-ruivo', chapeu: 'cartola' },
    l1: { corpo: 'forte', roupa: 'terno-marrom', chapeu: 'boina', barba: true },
    l2: { corpo: 'adulto', roupa: 'xadrez-verde', cabelo: 'curto-preto', bigode: true },
    imp: { corpo: 'gordo', roupa: 'vestido-vermelho', chapeu: 'coroa', cabelo: 'curto-grisalho', barba: true },
    padre: { corpo: 'adulto', roupa: 'padre', cabelo: 'curto-grisalho' },
  },
  falas: [{ de: 'yeah,', ate: 'us.', quem: 'mart' }],
  musica: ['tensao', 'misterio', 'calmo'],
  cenas: [
    cena({ de: ['One', 1], ...beco, camera: QUEDA, foco: ['mart', 'marca:quarto-2'], quem: { mart: 'quarto-2@0,0.38', slav: 'quarto-2@-0.3,-0.15', fab: 'quarto-2@0.3,-0.3', l1: 'quarto-2@0,-0.8' }, olha: { ...olhamCam, l1: 'camera' }, rosto: { mart: 'apavorado', slav: 'apavorado', fab: 'apavorado', l1: 'furioso' }, pose: { mart: 'braco-levantado' } }),
    cena({ de: ['and', 1], ...beco, camera: RUA, foco: ['slav', 'marca:quarto-2'], quem: { ...caidos, l1: 'quarto-2@0,0.35' }, ja: { mart: 'cai', slav: 'cai', fab: 'cai' }, olha: { ...olhamCam, l1: 'fab' }, rosto: { mart: 'tonto', slav: 'tonto', fab: 'sem-graca', l1: 'furioso' } }),
    cena({ de: 'You see', ...sala, camera: naSala(0.4, 6.3, 62), foco: ['mart', 'slav'], quem: { ...salaQ, l1: 'esquerda@-0.6,2.1', l2: 'esquerda@-1.2,2.6' }, rosto: { l1: 'furioso', l2: 'furioso', mart: 'neutro', slav: 'neutro', fab: 'neutro' } }),
    cena({ de: "They're", ...sala, camera: naSala(0.3, 6.3, 64), foco: ['l1', 'mart'], quem: salaQ, segura: { l1: 'papel' }, pose: { l2: 'bracos-cruzados' }, olha: { l1: 'camera', mart: 'l1', slav: 'l1', fab: 'l1', l2: 'mart' }, rosto: { l1: 'furioso', l2: 'furioso', mart: 'assustado', slav: 'assustado', fab: 'assustado' } }),
    cena({ de: ['Two', 2], ...sala, camera: naSala(0.7, 6.2), foco: ['mart', 'slav'], quem: { mart: 'esquerda@0.3,0.5', slav: 'esquerda@0.2,-0.6', fab: 'esquerda@-0.5,-1.15' }, olha: { mart: 'camera', slav: 'camera', fab: 'mart' }, rosto: { mart: 'sereno', slav: 'sereno', fab: 'nervoso' } }),
    cena({ de: 'Nope.', ...sala, plano: 'close-reacao', foco: 'l1', quem: { l1: 'esquerda' }, olha: { l1: 'camera' }, rosto: { l1: 'debochado' } }),
    cena({ de: ['Window', 2], ...beco, camera: fixa([2.8, 2.4, 9], [-0.1, 2.2, -2]), foco: ['mart', 'slav'], quem: { mart: 'quarto-2@0,0.38', slav: 'quarto-2@0.25,0.1', l1: 'quarto-2@-0.3,-0.5', l2: 'quarto-2@0.35,-0.6' }, olha: { mart: 'camera', slav: 'camera', l1: 'camera' }, rosto: { mart: 'apavorado', slav: 'apavorado', l1: 'convencido', l2: 'convencido' } }),
    cena({ de: ['Then', 1], ...sala, camera: naSala(0.35, 6.3, 54), foco: ['fab', 'l1'], quem: { fab: 'esquerda@0.2,-0.8', l1: 'esquerda@0.3,0.8', l2: 'esquerda@-0.6,1.4' }, segura: { fab: 'livro' }, olha: { fab: 'camera', l1: 'camera', l2: 'camera' }, rosto: { fab: 'neutro', l1: 'neutro', l2: 'neutro' } }),
    cena({ de: ['Window', 3], ...beco, camera: fixa([-2.8, 2.4, 8.6], [0.3, 2.2, -2]), foco: 'fab', quem: { fab: 'quarto-2@0,0.38', l1: 'quarto-2@-0.2,-0.5' }, olha: { fab: 'camera', l1: 'camera' }, rosto: { fab: 'apavorado', l1: 'malicioso' } }),
    cena({ de: "That's", ...beco, camera: fixa([-0.9, 2.8, 9.8], [-1.1, 2.0, -2]), foco: ['slav', 'marca:quarto-2'], quem: { ...caidos, l1: 'quarto-2@-0.25,0.35', l2: 'quarto-2@0.4,-0.75' }, ja: { mart: 'cai', slav: 'cai', fab: 'cai' }, rosto: { mart: 'morto', slav: 'morto', fab: 'morto', l1: 'convencido', l2: 'convencido' }, olha: { l1: 'slav', l2: 'fab' } }),
    cena({ de: ['Then', 2], ...beco, camera: RUA, foco: ['slav', 'marca:quarto-2'], quem: { ...caidos, l1: 'quarto-2@-0.25,0.35', l2: 'quarto-2@0.4,-0.75' }, ja: { mart: 'cai', slav: 'cai', fab: 'cai' }, rosto: { mart: 'tonto', slav: 'tonto', fab: 'tonto', l1: 'boquiaberto', l2: 'boquiaberto' }, olha: { ...olhamCam, l1: 'slav', l2: 'fab' } }),
    cena({ de: ['Wait,', 1], ...beco, camera: fixa([0, 1.7, 7.4], [0, 1.25, 0]), foco: 'l1', quem: { l1: 'centro@0,0.5', mart: 'centro@-0.9,-1.3', slav: 'centro@0.9,-1.3' }, olha: { l1: 'camera' }, rosto: { l1: 'chocado', mart: 'tonto', slav: 'tonto' } }),
    cena({ de: 'Well,', ...beco, camera: frente(0, 7), foco: ['padre', 'l2'], quem: { padre: 'centro@-0.8,0', l2: 'centro@0.8,0' }, pose: { padre: 'bracos-cruzados', l2: 'bracos-cruzados' }, olha: { padre: 'l2', l2: 'padre' }, rosto: { padre: 'desconfiado', l2: 'desconfiado' } }),
    cena({ de: "The emperor's", ...beco, camera: frente(0, 6.8), foco: ['padre', 'fab'], quem: { padre: 'centro@-0.8,0', fab: 'centro@0.8,0' }, olha: { padre: 'camera', fab: 'padre' }, rosto: { padre: 'radiante', fab: 'neutro' } }),
    cena({ de: 'The other', ...beco, camera: frente(-0.1, 8, 0.4), foco: ['l2', 'fab'], quem: { l2: 'centro@-1,0.3', fab: 'centro@0.5,-0.5' }, olha: { l2: 'camera', fab: 'l2' }, rosto: { l2: 'convencido', fab: 'confuso' } }),
    cena({ de: 'giant', ...beco, camera: { dist: 1.1, lado: -10 }, foco: ['l2', 'fab', 'objeto:monte'], quem: { l2: 'centro@-1,0.3', fab: 'centro@0.5,-0.5' }, objetos: { monte: { tipo: 'monte-esterco', em: 'centro', desloca: [0.5, -0.25], escala: 0.85 } }, olha: { l2: 'camera', fab: 'camera' }, rosto: { l2: 'convencido', fab: 'confuso' } }),
    cena({ de: ["It's", 2], ...beco, camera: frente(0, 8.8), foco: ['padre', 'l2', 'objeto:f'], quem: { padre: 'centro@-1,0', l2: 'centro@1,0' }, objetos: { f: { tipo: 'fardo-feno', em: 'centro', escala: 0.9 }, p: { tipo: 'cesta-paes', em: 'centro', escala: 1.8, alto: 4 } }, olha: { padre: 'camera', l2: 'camera' }, rosto: { padre: 'neutro', l2: 'neutro' } }),
    cena({ de: ['But', 1], ...beco, camera: frente(0.1, 8.2), foco: ['l2', 'objeto:monte'], quem: { l2: 'centro@-0.9,0.2' }, objetos: { monte: { tipo: 'monte-esterco', em: 'centro', desloca: [0.55, 0], escala: 0.75 } }, olha: { l2: 'camera' }, rosto: { l2: 'sem-graca' } }),
    cena({ de: 'made', ...beco, camera: frente(0.1, 8.2), foco: ['l2', 'marca:centro'], quem: { l2: 'centro@-0.9,0.2' }, olha: { l2: 'camera' }, rosto: { l2: 'sem-graca' } }),
    cena({ de: 'just to', ...beco, camera: frente(0.1, 8.2), foco: ['l2', 'padre'], quem: { l2: 'centro@-0.9,0.2', padre: 'centro@0.9,0' }, pose: { padre: 'bracos-cruzados' }, olha: { l2: 'camera', padre: 'l2' }, rosto: { l2: 'malicioso', padre: 'cetico' } }),
    cena({ de: 'So what', ...beco, camera: frente(0, 8.6), foco: ['mart', 'slav', 'fab'], quem: { mart: 'centro@-0.9,0', slav: 'centro@0,1', fab: 'centro@0.9,0' }, olha: { mart: 'slav', slav: 'camera', fab: 'slav' }, rosto: { mart: 'confuso', slav: 'confuso', fab: 'confuso' } }),
    cena({ de: "secretary doesn't", ...beco, camera: frente(0.2, 7.2, 1), foco: ['fab', 'l1'], quem: { fab: 'centro@-0.1,1.4', l1: 'centro@-0.9,-1.5', l2: 'centro@0.3,-2' }, olha: { l1: 'fab', l2: 'fab' }, rosto: { fab: 'apavorado', l1: 'furioso', l2: 'furioso' } }),
    cena({ de: 'and tells', ...sala, camera: naSala(0.7, 5.6), foco: ['fab', 'imp'], quem: { imp: 'esquerda@0,-0.8', fab: 'esquerda@0.2,0.6' }, olha: { fab: 'imp', imp: 'fab' }, rosto: { fab: 'exausto', imp: 'boquiaberto' } }),
    cena({ de: 'And that', ...beco, hora: 'por-do-sol' as const, camera: fixa([0, 2.4, 11], [0, 1.9, -2], 38), foco: ['l1', 'padre', 'marca:quarto-2'], quem: { l1: 'centro@-0.8,0', l2: 'centro@-1.4,-0.9', padre: 'centro@0.8,0', imp: 'centro@1.4,-0.9' }, segura: { l1: 'tocha', l2: 'forcado' }, olha: { l1: 'padre', l2: 'imp', padre: 'l1', imp: 'l2' }, rosto: { l1: 'determinado', l2: 'determinado', padre: 'determinado', imp: 'determinado' }, fx: ['brasas'] }),
    cena({ de: ['But', 2], ...sala, camera: naSala(0.65, 5.6), foco: ['imp', 'fab'], quem: { imp: 'esquerda@0,-0.7', fab: 'esquerda@0,0.6' }, segura: { imp: 'medalhao' }, olha: { imp: 'fab', fab: 'imp' }, rosto: { imp: 'sorridente', fab: 'chocado' } }),
    cena({ de: 'His new', ...sala, camera: naSala(0.65, 5), foco: ['fab2', 'imp'], quem: { imp: 'esquerda@0,-0.7', fab2: 'esquerda@0,0.6' }, segura: { fab2: 'medalhao' }, olha: { imp: 'fab2', fab2: 'camera' }, rosto: { imp: 'sorridente', fab2: 'neutro' } }),
    cena({ de: 'Honestly,', ...beco, camera: frente(0, 7), foco: 'fab2', quem: { fab2: 'centro@0,0.3', mart: 'centro@-0.9,-1', slav: 'centro@0.9,-1' }, segura: { fab2: 'medalhao' }, olha: { fab2: 'camera', mart: 'camera', slav: 'camera' }, rosto: { fab2: 'sem-graca', mart: 'sereno', slav: 'sereno' } }),
    cena({ de: 'And I', ...beco, camera: fixa([0.1, 2.6, 8.6], [-0.3, 2.1, -2]), foco: ['fab2', 'marca:quarto-2'], quem: { fab2: 'porta-2@1.35,1.7', l1: 'quarto-2@0,0.35' }, olha: { fab2: 'camera', l1: 'fab2' }, rosto: { fab2: 'sereno', l1: 'sorridente' } }),
  ],
  batidas: [
    { em: ['One', 1], acao: { mart: 'salta:porta-2@0.5,1.7' }, som: ['whoosh', 'grito'] },
    { em: ['two', 1], acao: { slav: 'salta:porta-2@1.35,2.2' }, som: ['whoosh', 'grito'] },
    { em: ['three', 1], acao: { fab: 'salta:porta-2@2.2,1.7' }, som: ['whoosh', 'grito'] },
    { em: 'thrown', acao: { mart: 'cai', l1: 'anda:quarto-2@0,0.35' }, fx: ['poeira:mart', 'estrelas:mart'], som: 'queda' },
    { em: ['out', 1], acao: { slav: 'cai' }, fx: 'poeira:slav', som: 'queda' },
    { em: ['the', 1], acao: { fab: 'cai' }, fx: 'poeira:fab', som: 'queda' },
    { em: ['window', 1], gesto: { l1: 'sacode-punho' }, extra: { mart: 'estrelas', slav: 'estrelas' } },
    { em: ['last', 1], acao: { fab: 'levanta' } },
    { em: 'prize', segura: { fab: 'medalhao' }, gesto: { fab: 'mostra' }, extra: { mart: 'estrelas', slav: 'estrelas' } },

    { em: 'angry', acao: { l1: 'corre:esquerda@0.8,1.1', l2: 'corre:esquerda@-0.2,1.6' } },
    { em: 'storm', som: 'porta', tremida: 0.3, gesto: { mart: 'recua', slav: 'recua', fab: 'recua' }, rosto: { mart: 'assustado', slav: 'assustado', fab: 'assustado' } },

    { em: 'waving', gesto: { l1: 'sacode-punho' } },
    { em: ['Who', 1], gesto: { l1: 'aponta:mart' } },

    { em: 'yeah,', gesto: { mart: 'levanta-mao', slav: 'levanta-mao' }, rosto: { mart: 'convencido', slav: 'convencido' } },
    { em: 'arrested.', pose: { mart: 'maos-juntas', slav: 'maos-juntas' }, rosto: { mart: 'sereno', slav: 'sereno' }, extra: { fab: 'suor' } },

    { em: 'arrested.', gesto: { l1: 'nega' } },
    { em: ['Window', 2], acao: { mart: 'salta:porta-2@0.5,1.7', slav: 'salta:porta-2@1.35,2.2' }, som: ['whoosh', 'grito'], tremida: 0.2 },

    { em: 'turn', olha: { l1: 'fab', l2: 'fab' }, rosto: { l1: 'malicioso', l2: 'malicioso' } },
    { em: ['He', 1], gesto: { fab: 'ombros' }, rosto: { fab: 'sem-graca' }, extra: { fab: 'suor' } },
    { em: ['Window', 3], acao: { fab: 'salta:porta-2@2.2,1.7' }, som: ['whoosh', 'grito'] },

    { em: 'about', som: 'vento' },
    { em: 'drop.', gesto: { l1: 'aponta:slav' } },

    { em: ['one', 3], acao: { mart: 'levanta' }, som: 'pop' },
    { em: 'another.', acao: { slav: 'levanta' }, som: 'pop' },
    { em: ['secretary', 2], acao: { fab: 'levanta' }, som: 'pop', gesto: { l1: 'maos-na-cabeca', l2: 'maos-na-cabeca' } },
    { em: ['Wait,', 1], gesto: { mart: 'mao-na-testa', slav: 'mao-na-testa' } },
    { em: 'How', gesto: { l1: 'abre-bracos' }, extra: { l1: 'interrogacao' } },

    { em: 'angels', gesto: { padre: 'levanta-mao' }, fx: 'brilho:fab', som: 'ding' },
    { em: 'caught', fx: 'brilho:fab', som: 'ding', olha: { fab: 'camera' }, rosto: { fab: 'confuso' } },

    { em: 'please,', gesto: { l2: 'nega' } },
    { em: 'giant', fx: 'puff:centro@0.5,-0.25', som: 'pop' },
    { em: 'pile', gesto: { l2: 'aponta:fab' } },
    { em: ['poop', 1], rosto: { fab: 'nojo' }, som: 'wahwah' },

    { em: 'bread', move: { p: { sobe: 0.45, dur: 0.55, arco: 0 } } },
    { em: 'haystack,', som: 'queda', fx: 'poeira:objeto:f' },
    { em: 'fighting', gesto: { padre: 'sacode-punho', l2: 'sacode-punho' }, rosto: { padre: 'irritado', l2: 'irritado' }, olha: { padre: 'l2', l2: 'padre' } },
    { em: 'heaven', gesto: { padre: 'abre-bracos' } },
    { em: 'hay.', gesto: { l2: 'aponta:centro' } },

    { em: 'probably', extra: { l2: 'suor' } },
    { em: 'made', fx: 'puff:centro@0.6,0', som: 'pop' },
    { em: 'win', gesto: { l2: 'ombros' } },

    { em: ['what', 2], extra: { mart: 'interrogacao', slav: 'interrogacao', fab: 'interrogacao' } },
    { em: ['Nobody', 2], gesto: { mart: 'ombros', slav: 'ombros', fab: 'ombros' } },

    { em: 'runs', acao: { fab: 'corre:centro@2.6,1.4', l1: 'corre:centro@0.1,-1.3', l2: 'corre:centro@1.1,-1.8' }, gesto: { l1: 'sacode-punho', l2: 'sacode-punho' }, fx: 'velocidade:fab', som: 'passos' },
    { em: 'tells', gesto: { fab: 'abre-bracos' }, extra: { fab: 'suor' } },
    { em: 'everything.', gesto: { fab: 'mostra' } },

    { em: 'war', fx: 'explosao:centro@0,-3.5', fxEscala: 0.6, som: 'boom', tremida: 0.4 },

    { em: 'makes', acao: { imp: 'entrega:fab' } },
    { em: ['baron.', 1], segura: { fab: 'medalhao', imp: null }, fx: 'brilho:fab', som: 'ding', rosto: { fab: 'orgulhoso' } },
    { em: ['title?', 1], rosto: { fab2: 'orgulhoso' } },
    { em: 'Highfall.', rosto: { fab2: 'sem-graca' }, gesto: { imp: 'gargalha' }, som: 'risada' },

    { em: 'bad', gesto: { fab2: 'ombros' } },
    { em: 'guy', gesto: { mart: 'nega', slav: 'nega' } },
    { em: 'turned', gesto: { fab2: 'mostra' }, rosto: { fab2: 'piscadela' } },

    { em: 'bet', gesto: { l1: 'acena' } },
    { em: 'never', olha: { fab2: 'marca:quarto-2' }, rosto: { fab2: 'apavorado' }, extra: { fab2: 'exclamacao' }, som: 'grito' },
    { em: ['window', 5], acao: { fab2: 'corre:direita@2,0' }, som: 'passos' },
  ],
});
