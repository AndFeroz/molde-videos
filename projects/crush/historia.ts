// Crash at Crush (Texas, 1896): dois trens batendo de frente. Molde: estrada, trens em esquerda/direita, plateia pequena.
import { historia } from '../../molde/src/motor/historia';

const todos = ['crush', 'eng1', 'eng2', 'dama', 'vaqueiro', 'menino', 'avo', 'moca'] as const;
type P = (typeof todos)[number];
const sem = (...em: P[]) => todos.filter((t) => !em.includes(t)) as P[];
const cam = (lado = -4, dist = 1.2, mira = 0.6): any => ({ lado, dist, mira });
const fixa = (pos: number[], alvo: number[], fov = 54): any => ({ fixa: { pos, alvo, fov } });
const b: any = { isolada: true, transicao: 'corte', plano: 'medio', lugar: 'estrada', hora: 'tarde' };
const t1 = (dx = 0): any => ({ tipo: 'trem', em: 'centro', desloca: [-8 + dx, 0], giro: 90 });
const trilhos = (): any => Object.fromEntries(Array.from({ length: 13 }, (_, i) => ['r' + i, { tipo: 'trilho', em: 'centro', desloca: [-12 + i * 2, 0], giro: 90 }]));
const t2 = (dx = 0): any => ({ tipo: 'trem', em: 'centro', desloca: [8 + dx, 0], giro: -90 });
// ambiente da estação improvisada e plateia
const ob = (tipo: string, x: number, z: number, giro = 0): any => ({ tipo, em: 'centro', desloca: [x, z], giro });
const feira = { barril: ob('barril', -1.6, -1.2), caixa: ob('caixa', 1.7, -1.3, 20), cerca: ob('cerca', 0, -4) };
const publico = (z: number): any => ({ dama: `centro@-1.4,${z}`, vaqueiro: `centro@1.5,${z}`, menino: `centro@0,${z + 0.6}`, avo: `centro@-2.9,${z - 0.4}`, moca: `centro@3,${z - 0.4}` });
const plateia = ['dama', 'vaqueiro', 'menino', 'avo', 'moca'] as P[];

export default historia({
  titulo: 'The Crash at Crush',
  elenco: {
    crush: { corpo: 'adulto', roupa: 'terno-marrom', chapeu: 'cowboy', bigode: true },
    eng1: { corpo: 'forte', roupa: 'macacao-azul', chapeu: 'bone' },
    eng2: { corpo: 'magro-alto', roupa: 'xadrez-vermelho', chapeu: 'bone-azul' },
    dama: { corpo: 'adulto', roupa: 'vestido-amarelo', cabelo: 'comprido-preto' },
    vaqueiro: { corpo: 'adulto', roupa: 'xadrez-azul', chapeu: 'cowboy', barba: true },
    menino: { corpo: 'crianca', roupa: 'camiseta-vermelha', cabelo: 'curto-ruivo' },
    avo: { corpo: 'idoso', roupa: 'terno-cinza', chapeu: 'coco', bigode: true },
    moca: { corpo: 'adulto', roupa: 'vestido-azul', cabelo: 'coque' },
  },
  musica: ['aventura', 'tensao', 'comico'],
  cenas: [
    { ...b, de: ['Forty', 1], plano: 'aberto', foco: ['objeto:a', 'objeto:b'], camera: fixa([0, 4, 30], [0, 2.2, 0], 70), objetos: { ...trilhos(), a: t1(), b: t2(), e1: { tipo: 'pedra', em: 'centro', desloca: [0, 3], sobe: 0, escala: 0.2 } }, sai: sem(...plateia), olha: { dama: 'marca:centro', vaqueiro: 'marca:centro', menino: 'marca:centro', avo: 'marca:centro', moca: 'marca:centro' }, quem: publico(15), rosto: { dama: 'apavorado', vaqueiro: 'chocado', menino: 'boquiaberto', avo: 'espantado', moca: 'assustado' } },
    { ...b, de: 'You see', foco: ['crush'], camera: cam(-4, 1.3), objetos: feira, sai: sem('crush', 'avo', 'moca'), quem: { crush: 'centro', avo: 'centro@-1.5,-2.8', moca: 'centro@1.4,-3' }, rosto: { crush: 'orgulhoso' } },
    { ...b, de: 'He lays', plano: 'aberto', foco: ['objeto:a', 'objeto:b'], camera: fixa([0, 5, 34], [0, 2.2, 0], 72), objetos: { ...trilhos(), a: t1(), b: t2() }, sai: sem('crush'), quem: { crush: 'centro@0,18.5' }, rosto: { crush: 'orgulhoso' } },
    { ...b, de: 'Then', plano: 'aberto', foco: plateia, camera: fixa([0, 2.2, 14.8], [0, 1.3, 6.5], 50), objetos: { cerca: ob('cerca', -1.6, -2.5), cerca2: ob('cerca', 1.6, -2.5), barril: ob('barril', -2.2, -1.6) }, sai: sem(...plateia), quem: { dama: 'centro@-0.75,0.4', vaqueiro: 'centro@0.8,0.4', menino: 'centro@0,1.4', avo: 'centro@-1.5,-0.9', moca: 'centro@1.55,-0.9' }, rosto: { dama: 'contente', vaqueiro: 'contente', menino: 'radiante', avo: 'feliz', moca: 'sorridente' } },
    { ...b, de: ['Wait', 1], plano: 'close-reacao', foco: ['vaqueiro'], segura: { dama: null }, sai: sem('vaqueiro', 'dama'), quem: { vaqueiro: 'centro@0,0.7', dama: 'centro@1.3,-0.8' }, rosto: { vaqueiro: 'confuso', dama: 'confuso' } },
    { ...b, de: 'Well', foco: ['crush'], camera: cam(6, 1.3), objetos: { barril: feira.barril, cerca: feira.cerca }, sai: sem('crush'), quem: { crush: 'centro' }, rosto: { crush: 'sorridente' } },
    { ...b, de: 'So', foco: ['crush', 'eng1'], camera: cam(-4, 1.5), sai: sem('crush', 'eng1', 'eng2'), quem: { crush: 'centro@-0.6,0.7', eng1: 'centro@0.7,0.7', eng2: 'centro@1.5,0.7' }, rosto: { crush: 'orgulhoso', eng1: 'nervoso', eng2: 'nervoso' } },
    { ...b, de: 'engineers', foco: ['eng1', 'eng2'], camera: fixa([0, 2.6, 13.5], [0, 1.5, 0], 52), objetos: { ...trilhos(), a: ob('trem', 0, -1.5, 90) }, sai: sem('eng1', 'eng2'), quem: { eng2: 'centro@1.2,1.6', eng1: 'centro@-1.2,1.6' }, rosto: { eng2: 'nervoso', eng1: 'nervoso' } },
    { ...b, de: 'The trains', plano: 'aberto', foco: ['objeto:a', 'objeto:b'], camera: fixa([0, 4, 30], [0, 2.2, 0], 70), objetos: { ...trilhos(), a: t1(), b: t2() }, sai: sem(...plateia), olha: { dama: 'marca:centro', vaqueiro: 'marca:centro', menino: 'marca:centro', avo: 'marca:centro', moca: 'marca:centro' }, quem: publico(15), rosto: { dama: 'apavorado', vaqueiro: 'chocado', menino: 'boquiaberto', avo: 'espantado', moca: 'assustado' } },
    { ...b, de: 'Boom', plano: 'aberto', foco: ['objeto:a', 'objeto:b'], camera: fixa([0, 4, 30], [0, 2.2, 0], 70), fx: ['brasas'], objetos: { ...trilhos(), a: ob('loco-destrocada', -3, 0, 70), b: ob('loco-destrocada', 3, -0.5, -65), c1: ob('barril-tombado', -1.6, 1.4, 30), c2: ob('tabua', 1.5, 1.8, 70), c3: ob('tabua', -5.5, 2.4, -30), c4: ob('barril-tombado', 5.8, 2, -40), e1: { tipo: 'pedra', em: 'centro', desloca: [0, 3], sobe: 0, escala: 0.2 }, d1: ob('roda-ferro', -1, 0.5), d2: ob('trilho', 0, 0.5, 40), d3: ob('roda-ferro', 1, 0.5, 50) }, sai: sem(...plateia), olha: { dama: 'marca:centro', vaqueiro: 'marca:centro', menino: 'marca:centro', avo: 'marca:centro', moca: 'marca:centro' }, quem: publico(15), rosto: { dama: 'apavorado', vaqueiro: 'chocado', menino: 'boquiaberto', avo: 'espantado', moca: 'assustado' } },
    { ...b, de: 'Three', hora: 'noite', foco: ['crush', 'dama'], camera: cam(-4, 1.4), fx: ['cinzas'], objetos: { caixa: feira.caixa, cerca: feira.cerca }, sai: sem('crush', 'dama'), quem: { crush: 'centro@-0.7,0.7', dama: 'centro@0.7,0.7' }, rosto: { crush: 'chocado', dama: 'chocado' } },
    { ...b, de: 'But', foco: ['crush'], camera: cam(-4, 1.3), objetos: { caixa: feira.caixa, cerca: feira.cerca }, sai: sem('crush', 'avo'), quem: { crush: 'centro', avo: 'centro@-1.4,-2.8' }, rosto: { crush: 'contente' } },
    { ...b, de: 'Honestly', foco: ['crush'], camera: cam(6, 1.2), hora: 'por-do-sol', fx: ['brasas'], objetos: feira, sai: sem('crush', 'vaqueiro', 'moca'), quem: { crush: 'centro', vaqueiro: 'centro@-1.5,-2.8', moca: 'centro@1.4,-3' }, rosto: { crush: 'debochado' } },
    { ...b, de: 'And a', hora: 'por-do-sol', foco: ['menino', 'dama'], camera: cam(-4, 1.3), objetos: { barril: feira.barril, cerca: feira.cerca }, sai: sem('menino', 'dama'), quem: { menino: 'centro@-0.5,0.7', dama: 'centro@0.6,0.7' }, rosto: { menino: 'radiante', dama: 'contente' } },
  ],
  batidas: [
    { em: 'came', move: { a: { desloca: [-4.2, 0], sobe: 0, dur: 1.08, arco: 0 }, b: { desloca: [4.2, 0], sobe: 0, dur: 1.08, arco: 0 } }, som: 'apito' },
    { em: 'crash,', fxEscala: 3.2, fx: ['explosao:e1', 'explosao:e1', 'faiscas:e1', 'puff:e1'], som: ['boom', 'trovao'], flash: true, tremida: 0.9 },
    { em: ['trains', 1], som: 'apito', tremida: 0.2 },
    { em: 'advertises', gesto: { crush: 'mostra' } },
    { em: ['thousand', 2], gesto: { menino: 'levanta-mao' } },
    { em: 'signal,', gesto: { crush: 'aponta-cima' } },
    { em: 'iron', move: { d1: { desloca: [-3, 11.5], sobe: 0, dur: 1.0, arco: 4 }, d2: { desloca: [0.5, 12], sobe: 0, dur: 1.0, arco: 5 }, d3: { desloca: [3.5, 11], sobe: 0, dur: 1.0, arco: 4 } }, som: 'whoosh' },
    { em: 'jump', acao: { eng2: 'pula', eng1: 'pula' }, som: 'pulo' },
    { em: 'race', move: { a: { desloca: [-4.2, 0], sobe: 0, dur: 2.3, arco: 0 }, b: { desloca: [4.2, 0], sobe: 0, dur: 2.3, arco: 0 } }, som: 'whoosh', tremida: 0.2 },
    { em: 'Boom', fxEscala: 3.5, fx: ['explosao:e1', 'explosao:e1', 'faiscas:e1', 'puff:e1', 'poeira:e1'], som: ['boom', 'trovao'], flash: true, tremida: 1.0 },
    { em: 'explode,', fxEscala: 3, fx: ['explosao:e1', 'faiscas:e1', 'puff:e1'], som: 'boom', tremida: 0.8, gesto: { dama: 'maos-na-cabeca', moca: 'maos-na-cabeca', avo: 'maos-na-cabeca' } },
    { em: 'flies', fxEscala: 2.5, fx: ['faiscas:e1', 'puff:e1'], som: 'whoosh', gesto: { vaqueiro: 'maos-na-cabeca', menino: 'maos-na-cabeca' } },
    { em: 'crowd.', fxEscala: 0.9, fx: ['poeira:d1', 'poeira:d2', 'poeira:d3'], som: 'boom' },
    { em: 'die,', rosto: { dama: 'chocado' } },
    { em: 'fired', gesto: { crush: 'nega' } },
    { em: 'back.', gesto: { crush: 'positivo' }, som: 'ding' },
    { em: 'rehired.', gesto: { crush: 'ombros' } },
    { em: 'march', gesto: { menino: 'positivo' }, som: 'ding' },
  ],
});
