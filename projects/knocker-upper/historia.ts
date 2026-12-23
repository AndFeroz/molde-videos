// Mary Smith, a "knocker upper": despertador humano de Londres, 1931. Acordava gente soprando ervilhas na janela.
import { historia } from '../../molde/src/motor/historia';

type Obj = { tipo: 'zarabatana-cima' | 'ervilha' | 'vidraca' | 'lampiao' | 'barril' | 'caixa' | 'saco'; em: string; desloca?: [number, number]; alto?: number; giro?: number };
/** tubo na boca de quem está em atira-n (mirando a janela n) e 3 ervilhas dentro dele */
const tubo = (n: number): Obj => ({ tipo: 'zarabatana-cima', em: `atira-${n}`, desloca: [0.17, -0.04], alto: 1.33, giro: 113 });
const erv = (n: number): Obj => ({ tipo: 'ervilha', em: `atira-${n}`, desloca: [0.7, -0.24], alto: 1.68 });
const vid = (n: number): Obj => ({ tipo: 'vidraca', em: `vidro-${n}`, alto: 2.95 });
/** ervilha caída no chão */
const chao = (em: string, x: number, z: number): Obj => ({ tipo: 'ervilha', em, desloca: [x, z], alto: 0.02 });
/** lampião pendurado ao lado da porta n */
const lamp = (n: number): Obj => ({ tipo: 'lampiao', em: `porta-${n}`, desloca: [0.95, -0.55], alto: 2.3 });
/** tralha de rua encostada na parede, debaixo das janelas do térreo (atrás de quem anda na calçada) */
const tralha = (n: number, tipo: 'barril' | 'caixa' | 'saco', x: number, giro = 0): Obj => ({ tipo, em: `mira-${n}`, desloca: [x, 0.25], giro });
const fundo = { f1: tralha(1, 'barril', 1.1), f2: tralha(2, 'caixa', 1.0, 4), f3: tralha(3, 'caixa', 0.85, -4), f4: tralha(3, 'saco', 1.5) };
/** gato de rua sentado na calçada */
const gato: { tipo: 'gato'; em: string; desloca: [number, number] } = { tipo: 'gato', em: 'mira-3', desloca: [-0.6, 0.5] };
const luzes = { gato, l1: lamp(1), l2: lamp(2), l3: lamp(3), ...fundo };
/** a ervilha voa até a janela n; depois cai na calçada */
const voa = (n: number, x = 0) => [{ para: `mira-${n}`, desloca: [x, 0] as [number, number], sobe: 3.7, dur: 0.22, arco: 0.1 }, { para: `mira-${n}`, desloca: [x, 0.9] as [number, number], sobe: 0.02, dur: 0.4, arco: 0.2, espera: 0.26 }];
const caiu = (n: number, x = 0) => ({ para: `mira-${n}`, desloca: [x, 0.9] as [number, number], sobe: 0.02, dur: 0.4, arco: 0.2 });

export default historia({
  titulo: 'The Human Alarm Clock',
  elenco: {
    mary: { corpo: 'idoso', roupa: 'vestido-amarelo', cabelo: 'coque', oculos: true },
    joe: { corpo: 'forte', roupa: 'xadrez-azul', cabelo: 'curto-preto', bigode: true },
    ruth: { corpo: 'gordo', roupa: 'vestido-florido', cabelo: 'coque' },
    ned: { corpo: 'magro-alto', roupa: 'camisa-amarela', cabelo: 'curto-ruivo' },
    menino: { corpo: 'crianca', roupa: 'camiseta-verde', chapeu: 'boina' },
    bill: { corpo: 'idoso', roupa: 'terno-cinza', chapeu: 'boina', barba: true },
  },
  musica: ['comico', 'aventura', 'comico'],
  cenas: [
    { de: 'This old', lugar: 'beco', hora: 'noite', plano: 'medio', foco: ['mary', 'objeto:vd2'], camera: { lado: 0, dist: 0.8 }, objetos: { vd1: vid(1), vd2: vid(2), vd3: vid(3), ...luzes, z: tubo(2), e1: erv(2), e2: erv(2), e3: erv(2) }, quem: { mary: 'atira-2' }, olha: { mary: 'marca:olhar-2' }, rosto: { mary: 'focado' }, pose: { mary: 'sopra-tubo' } },
    { de: 'You see', hora: 'manha', plano: 'revelar', foco: ['ned', 'joe'], transicao: 'corte', camera: { lado: 0, dist: 0.8 }, tira: ['z', 'e1', 'e2', 'e3'], sai: ['mary'], quem: { ned: 'esquerda', joe: 'centro' }, segura: { ned: 'despertador' }, olha: { ned: 'joe', joe: 'camera' }, rosto: { ned: 'convencido', joe: 'triste' }, pose: { mary: 'parado' } },
    { de: 'So Mary', lugar: 'interior-casa', hora: 'noite', plano: 'medio', foco: 'mary', transicao: 'corte', camera: { lado: 8, dist: 1.35, mira: 0.4 }, objetos: { luz: { tipo: 'lampiao', em: 'junto-janela', desloca: [-0.8, 0.5] }, saco: { tipo: 'saco', em: 'junto-janela', desloca: [0.85, 0.3] }, g1: chao('junto-janela', 0.35, 0.5), g2: chao('junto-janela', 0.5, 0.62), g3: chao('junto-janela', 0.62, 0.48), g4: chao('junto-janela', 0.2, 0.62), g5: chao('junto-janela', 0.4, 0.75) }, quem: { mary: 'junto-janela' }, olha: { mary: 'camera' }, rosto: { mary: 'sonolento' } },
    { de: 'She stops', lugar: 'beco', hora: 'noite', plano: 'seguir', foco: 'mary', transicao: 'corte', camera: { lado: 5, dist: 1.5, mira: 0.9 }, objetos: { vd1: vid(1), vd2: vid(2), vd3: vid(3), ...luzes }, quem: { mary: ['porta-1', 'atira-2'] }, segura: { mary: 'tubo' }, rosto: { mary: 'determinado' } },
    { de: 'takes aim', hora: 'noite', plano: 'medio', foco: ['mary', 'objeto:vd2'], transicao: 'corte', camera: { lado: 0, dist: 0.72 }, objetos: { z: tubo(2), e1: erv(2), e2: erv(2), e3: erv(2) }, quem: { mary: 'atira-2' }, segura: { mary: null }, olha: { mary: 'marca:olhar-2' }, rosto: { mary: 'focado' }, pose: { mary: 'sopra-tubo' } },
    { de: ['Tink', 1], hora: 'noite', plano: 'medio', foco: ['mary', 'objeto:vd2'], transicao: 'corte', camera: { lado: -6, dist: 0.85, mira: 0.75 } },
    { de: 'Inside', lugar: 'interior-casa', hora: 'noite', plano: 'medio', foco: 'marca:na-cabeceira', rostoFixo: true, transicao: 'corte', camera: { lado: 16, dist: 1.0, mira: -0.45 }, quem: { joe: 'na-cama' }, rosto: { joe: 'sonolento' } },
    { de: 'falls', hora: 'noite', plano: 'medio', foco: 'marca:na-cabeceira', transicao: 'corte', camera: { lado: 4, dist: 1.45, mira: -0.6 }, quem: { joe: ['na-cama', 'ao-pe-da-cama', 'corre'] }, rosto: { joe: 'apavorado' } },
    { de: 'And Mary', lugar: 'beco', hora: 'noite', plano: 'medio', foco: ['mary', 'joe'], transicao: 'corte', camera: { lado: 0, dist: 0.92, mira: 0.75 }, objetos: { vd1: vid(1), vd2: vid(2), vd3: vid(3), ...luzes }, quem: { mary: 'atira-2', joe: 'quarto-2' }, segura: { mary: 'tubo' }, pose: { mary: 'maos-na-cintura' }, olha: { mary: 'marca:olhar-2', joe: 'camera' }, rosto: { mary: 'cetico', joe: 'sonolento' } },
    { de: 'No wave', hora: 'noite', plano: 'medio', foco: ['mary', 'ruth'], transicao: 'corte', camera: { lado: 0, dist: 0.92, mira: 0.75 }, sai: ['joe'], tira: ['vd3'], objetos: { z: tubo(3), e1: erv(3), e2: erv(3), e3: erv(3) }, quem: { mary: 'atira-3', ruth: 'quarto-3' }, segura: { mary: null }, olha: { mary: 'marca:olhar-3', ruth: 'camera' }, rosto: { mary: 'determinado', ruth: 'sonolento' }, pose: { mary: 'sopra-tubo' } },
    { de: ['But', 1], hora: 'noite', plano: 'medio', foco: ['mary', 'menino'], transicao: 'corte', camera: { lado: 0, dist: 0.8, mira: 0.4 }, sai: ['ruth'], tira: ['z', 'e1', 'e2', 'e3'], objetos: { g1: chao('porta-2', 0.55, 0.5), g2: chao('porta-2', 0.8, 0.35), g3: chao('porta-2', 1.0, 0.55) }, quem: { menino: 'porta-2', mary: 'centro' }, segura: { mary: 'tubo' }, olha: { menino: 'camera', mary: 'camera' }, rosto: { menino: 'confuso', mary: 'entediado' }, pose: { mary: 'parado' } },
    { de: ['Well', 1], hora: 'noite', plano: 'medio', foco: ['menino', 'marca:quarto-2'], transicao: 'corte', camera: { lado: 0, dist: 0.85, mira: 0.6 }, tira: ['vd1', 'vd2'], sai: ['mary'], quem: { menino: 'atira-2', ned: 'quarto-1', joe: 'quarto-2', ruth: 'quarto-3' }, olha: { menino: 'marca:olhar-2', ned: 'camera', joe: 'camera', ruth: 'camera' }, rosto: { menino: 'determinado', ned: 'chocado', joe: 'irritado', ruth: 'espantado' } },
    { de: 'and then', hora: 'noite', plano: 'medio', foco: ['marca:quarto-2', 'marca:quarto-3'], transicao: 'corte', camera: { lado: 0, dist: 0.85 } },
    { de: "That's", hora: 'noite', plano: 'close-reacao', foco: 'mary', transicao: 'corte', camera: { lado: 8, dist: 1.4 }, sai: ['menino'], quem: { mary: 'centro' }, segura: { mary: 'tubo' }, olha: { mary: 'camera' }, rosto: { mary: 'emburrado', ned: 'radiante', joe: 'radiante', ruth: 'radiante' } },
    { de: 'A pea', hora: 'noite', plano: 'medio', foco: ['mary', 'joe'], transicao: 'corte', camera: { lado: -4, dist: 0.92, mira: 0.75 }, sai: ['ned', 'ruth'], objetos: { vd1: vid(1), vd3: vid(3), z: tubo(2), e1: erv(2), e2: erv(2) }, quem: { mary: 'atira-2', joe: 'quarto-2' }, segura: { mary: null }, olha: { mary: 'marca:olhar-2', joe: 'camera' }, rosto: { mary: 'focado', joe: 'sonolento' }, pose: { mary: 'sopra-tubo' } },
    { de: 'and nobody', hora: 'noite', plano: 'de-cima', foco: 'mary', transicao: 'corte', camera: { lado: 4, dist: 1.0, alt: -8.3 }, rosto: { mary: 'contente' } },
    { de: 'And she', hora: 'noite', plano: 'medio', foco: ['mary', 'joe'], transicao: 'corte', fx: ['chuva'], camera: { lado: 0, dist: 1.0 }, tira: ['z', 'e1', 'e2'], quem: { mary: 'atira-2', joe: 'porta-2' }, segura: { mary: null }, olha: { joe: 'mary', mary: 'joe' }, rosto: { mary: 'contente', joe: 'contente' }, pose: { mary: 'parado' } },
    { de: 'in the rain', hora: 'noite', plano: 'seguir', foco: 'mary', transicao: 'corte', fx: ['chuva'], camera: { lado: 6, dist: 1.35, mira: 0.7 }, sai: ['joe'], quem: { mary: ['atira-1', 'atira-3'] }, rosto: { mary: 'cansado' } },
    { de: 'Thousands', hora: 'manha', plano: 'medio', foco: ['joe', 'ruth', 'ned', 'bill'], transicao: 'corte', camera: { lado: 0, dist: 0.8, mira: 0.6 }, olha: { joe: 'camera', ned: 'camera', bill: 'camera', ruth: 'camera' }, sai: ['mary', 'menino'], quem: { joe: 'centro', ned: 'porta-2', bill: 'direita', ruth: 'porta-3' }, objetos: { vd2: vid(2) }, segura: { joe: 'martelo', ned: 'pa', bill: 'balde' }, rosto: { joe: 'feliz', ned: 'feliz', bill: 'feliz', ruth: 'feliz' } },
    { de: "But here's", lugar: 'interior-casa', hora: 'noite', plano: 'medio', foco: 'marca:na-cabeceira', rostoFixo: true, transicao: 'corte', camera: { lado: 10, dist: 1.0, mira: -0.45 }, sai: ['joe', 'ned', 'bill', 'menino', 'ruth'], quem: { mary: 'na-cama' }, segura: { mary: null }, olha: { mary: 'camera' }, rosto: { mary: 'sonolento' } },
    { de: 'In some', lugar: 'beco', hora: 'noite', plano: 'medio', foco: ['bill', 'mary'], transicao: 'corte', camera: { lado: 0, dist: 0.92, mira: 0.75 }, objetos: { vd1: vid(1), vd3: vid(3), ...luzes, z: tubo(2), e1: erv(2), e2: erv(2) }, quem: { bill: 'atira-2', mary: 'quarto-2' }, segura: { mary: null, bill: null }, olha: { bill: 'marca:olhar-2', mary: 'camera' }, rosto: { bill: 'focado', mary: 'sonolento' }, pose: { bill: 'sopra-tubo' } },
    { de: 'And who', hora: 'noite', plano: 'close-reacao', foco: 'bill', transicao: 'corte', camera: { lado: -8, dist: 1.4 }, tira: ['z', 'e1', 'e2'], sai: ['mary'], quem: { bill: 'centro' }, segura: { bill: 'tubo' }, olha: { bill: 'camera' }, rosto: { bill: 'nervoso' }, pose: { bill: 'parado' } },
    { de: 'slept', lugar: 'interior-casa', hora: 'manha', plano: 'medio', foco: 'marca:na-cabeceira', rostoFixo: true, transicao: 'corte', camera: { lado: 20, dist: 1.0, mira: -0.45 }, quem: { bill: 'na-cama' }, segura: { bill: null }, rosto: { bill: 'sonolento' } },
    { de: 'So the', lugar: 'beco', hora: 'manha', plano: 'medio', foco: 'mary', transicao: 'corte', camera: { lado: 5, dist: 1.25, mira: 0.5 }, objetos: { ...fundo }, sai: ['bill'], quem: { mary: 'centro' }, segura: { mary: 'despertador' }, olha: { mary: 'camera' }, rosto: { mary: 'convencido' } },
  ],
  batidas: [
    { em: 'shoots', move: { e1: voa(2) }, som: 'pop' },
    { em: 'windows', move: { e2: voa(2, 0.25) }, som: ['vidro', 'tic'] },
    { em: ['morning', 1], move: { e3: voa(2, -0.25) }, som: 'pop' },
    { em: ['pay', 1], som: 'moeda' },
    { em: ['clock', 1], gesto: { ned: 'mostra' }, som: 'tic' },
    { em: 'much', gesto: { joe: 'ombros' }, rosto: { joe: 'desanimado' } },
    { em: ['three', 1], extra: { mary: 'lagrima' }, som: 'tic' },
    { em: 'grabs', segura: { mary: 'tubo' }, rosto: { mary: 'determinado' }, som: 'whoosh' },
    { em: ['peas', 1], acao: { mary: 'pega' }, som: 'tic' },
    { em: 'fires', move: { e1: voa(2) }, som: 'pop' },
    { em: ['Tink', 1], move: { e2: voa(2, 0.25) }, som: ['vidro', 'tic'], tremida: 0.1 },
    { em: ['Tink', 2], move: { e3: voa(2, -0.25) }, som: ['vidro', 'tic'], tremida: 0.1 },
    { em: ['Tink', 3], som: ['vidro', 'tic'], tremida: 0.1 },
    { em: ['Tink', 2], acao: { joe: 'cai' } },
    { em: 'falls', rosto: { joe: 'apavorado' }, som: 'grito' },
    { em: 'bed', som: 'queda', tremida: 0.3 },
    { em: 'And Mary', acao: { joe: 'levanta' } },
    { em: 'comes', move: { vd2: { sobe: 4.42, dur: 0.3, arco: 0 } }, som: 'porta', rosto: { joe: 'cansado' } },
    { em: 'waves', gesto: { joe: 'acena-esq', mary: 'positivo' }, rosto: { mary: 'contente' } },
    { em: 'No', gesto: { mary: 'nega' } },
    { em: 'More', move: { e1: voa(3) }, som: 'pop' },
    { em: ['peas', 2], move: { e2: voa(3, 0.1) }, rosto: { ruth: 'chocado' }, extra: { ruth: 'estrelas' }, fx: 'estrelas:ruth', som: ['tic', 'pulo'] },
    { em: ['peas', 3], gesto: { menino: 'ombros' } },
    { em: 'bang', acao: { menino: 'bate:porta-2' }, som: 'batida' },
    { em: 'banging', acao: { menino: 'bate:porta-2' }, som: ['batida', 'boom'], tremida: 0.3 },
    { em: ['wakes', 1], som: 'batida', extra: { joe: 'exclamacao', ruth: 'exclamacao', ned: 'exclamacao' }, tremida: 0.2 },
    { em: 'free', rosto: { ned: 'radiante', joe: 'radiante', ruth: 'radiante' }, gesto: { ned: 'acena', joe: 'positivo', ruth: 'acena' } },
    { em: 'terrible', gesto: { mary: 'nega' }, som: 'wahwah' },
    { em: 'message', move: { e1: voa(2) }, som: 'pop' },
    { em: ['One', 2], rosto: { joe: 'atento' }, extra: { joe: 'exclamacao' }, som: 'ding' },
    { em: 'customer', gesto: { joe: 'positivo' }, rosto: { joe: 'contente' } },
    { em: ['And she', 1], segura: { joe: 'medalha' } },
    { em: 'pennies', fx: 'brilho:joe', acao: { joe: 'entrega:mary' }, gesto: { mary: 'mostra' }, som: 'moeda' },
    { em: 'dark', extra: { mary: 'gotas' }, som: 'agua' },
    { em: 'time', som: 'sino' },
    { em: 'tapped', acao: { mary: 'cai' } },
    { em: 'glass', gesto: { menino: 'aponta-cima' }, som: ['vidro', 'tic'] },
    { em: "But here's", som: 'queda' },
    { em: 'In some', acao: { mary: 'levanta' } },
    { em: ['another', 1], move: { e1: voa(2) }, som: 'pop' },
    { em: 'upper', rosto: { mary: 'chocado' }, extra: { mary: 'estrelas' }, som: ['tic', 'pulo'] },
    { em: 'him', gesto: { bill: 'coca-cabeca' }, extra: { bill: 'interrogacao' } },
    { em: ['Nobody', 2], gesto: { bill: 'ombros' }, som: 'wahwah' },
    { em: 'slept', acao: { bill: 'cai' }, som: 'queda', tremida: 0.1 },
    { em: 'needed', gesto: { mary: 'mostra' } },
    { em: ['clock', 3], som: ['ding', 'sino'], tremida: 0.2, rosto: { mary: 'piscadela' } },
  ],
});
