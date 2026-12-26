// Frank Epperson e o picolé (1905). Molde: gato-prefeito (isolada, mesa em z 0.7, câmera lado -4, pessoas centro@dx,dz).
import { historia } from '../../molde/src/motor/historia';

const todos = ['frank', 'mae', 'kid1', 'kid2', 'frankAdulto', 'chefe', 'filha', 'filho', 'kid3', 'kid4'] as const;
type P = (typeof todos)[number];
const sem = (...em: P[]) => todos.filter((t) => !em.includes(t)) as P[];
const mesa = (dx = 0, dz = 0.7): any => ({ tipo: 'mesa', em: 'centro', desloca: [dx, dz] });
const em = (tipo: string, dx: number, dz = 0.7, esc = 2.2, sobe = 0.76): any => ({ tipo, em: 'centro', desloca: [dx, dz], sobe, escala: esc });
const cam = (lado = -4, dist = 1.2, mira = 0.6): any => ({ lado, dist, mira });
const fixa = (pos: number[], alvo: number[], fov = 54): any => ({ fixa: { pos, alvo, fov } });
const b: any = { isolada: true, transicao: 'corte', plano: 'medio' };
// fundo do largo e da sala: objetos atrás de quem fala, longe da ação
const ch = (tipo: string, dx: number, dz: number, giro = 0): any => ({ tipo, em: 'centro', desloca: [dx, dz], giro });
const largo: any = { f1: ch('barril', 1.5, -1.6), f2: ch('caixa', -1.7, -1.5, 15), f3: ch('carroca', 3.4, -5, 60) };

export default historia({
  titulo: 'The Popsicle Accident',
  elenco: {
    frank: { corpo: 'crianca', roupa: 'camiseta-vermelha', cabelo: 'curto-ruivo' },
    mae: { corpo: 'adulto', roupa: 'vestido-florido', cabelo: 'coque-preto' },
    kid1: { corpo: 'crianca', roupa: 'camiseta-verde', cabelo: 'espetado' },
    kid2: { corpo: 'crianca', roupa: 'xadrez-azul', cabelo: 'curto-loiro' },
    frankAdulto: { corpo: 'adulto', roupa: 'camisa-azul', cabelo: 'liso-lado', bigode: true },
    chefe: { corpo: 'gordo', roupa: 'terno-cinza', chapeu: 'cartola', bigode: true },
    filha: { corpo: 'crianca', roupa: 'vestido-amarelo', cabelo: 'comprido-preto' },
    filho: { corpo: 'crianca', roupa: 'xadrez-verde', cabelo: 'liso-lado' },
    kid3: { corpo: 'crianca', roupa: 'vestido-azul', cabelo: 'trancas' },
    kid4: { corpo: 'crianca', roupa: 'camiseta-laranja', chapeu: 'boina', cabelo: 'curto' },
  },
  musica: ['comico', 'misterio', 'triunfo'],
  cenas: [
    { ...b, de: ['This', 1], lugar: 'vila', hora: 'tarde', plano: 'gancho', foco: ['frank', 'objeto:c'], camera: cam(-4, 1.1), objetos: { ...largo, m: mesa(), c: em('copo-suco', 0, 0.7, 3.5) }, sai: sem('frank'), quem: { frank: 'centro@-1.0,0.7' }, segura: { frank: null }, rosto: { frank: 'contente' } },
    { ...b, de: 'You see', lugar: 'interior-casa', hora: 'tarde', foco: ['frank', 'objeto:c'], camera: fixa([0.25, 1.5, 3.75], [0.25, 0.95, 1], 58), objetos: { m: mesa(-0.75, -0.3), c: em('copo-suco', -0.4, -0.3, 3.5), po: em('saco', -0.85, -0.3, 0.6) }, sai: sem('frank', 'mae'), quem: { frank: { x: 0.7, z: 1.5 }, mae: { x: -0.6, z: -2.6 } }, segura: { frank: 'garrafa' }, rosto: { frank: 'contente' } },
    { ...b, de: 'He stirs', plano: 'de-cima', foco: ['frank', 'objeto:c'], camera: fixa([0.2, 2.9, 3.3], [0.2, 0.75, 1.1], 60), objetos: { m: mesa(-0.75, -0.3), c: em('copo-suco', -0.4, -0.3, 3.5), po: em('saco', -0.85, -0.3, 0.6) }, sai: sem('frank'), quem: { frank: { x: 0.7, z: 1.5 } }, segura: { frank: null }, rosto: { frank: 'contente' } },
    { ...b, de: ['So', 1], lugar: 'vila', hora: 'tarde', plano: 'aberto', foco: ['objeto:c'], camera: fixa([0.5, 2.4, 9.8], [-0.2, 1.3, 3.8], 52), objetos: { ...largo, m: mesa(), c: em('copo-suco', 0, 0.7, 3.0), cn: em('caneca', 0.45, 0.7, 3.0) }, sai: sem('frank'), quem: { frank: ['centro@-0.5,0.9', 'centro@-1.3,1.0'] }, rosto: { frank: 'neutro' } },
    { ...b, de: 'That', lugar: 'vila', hora: 'noite', foco: ['mae', 'objeto:c'], camera: cam(-4, 1.3), fx: ['neve'], objetos: { ...largo, m: mesa(), c: em('copo-suco', 0, 0.7, 3.5) }, sai: sem('mae'), quem: { mae: 'centro@-0.9,0.5' }, pose: { mae: 'encolhido' }, rosto: { mae: 'receoso' } },
    { ...b, de: 'In the', lugar: 'vila', hora: 'manha', foco: ['frank', 'objeto:c'], camera: fixa([-0.3, 1.5, 8.4], [-0.3, 1.1, 4]), objetos: { ...largo, m: mesa(), c: em('copo-gelo', 0, 0.7, 3.5) }, sai: sem('frank', 'kid1'), quem: { frank: 'centro@-0.9,0.6', kid1: 'centro@1.15,-1.7' }, rosto: { frank: 'surpreso' } },
    { ...b, de: ['Wait', 1], plano: 'sobre-o-ombro', foco: ['frank', 'objeto:c'], camera: fixa([1.0, 1.75, 9.2], [-0.1, 1.05, 4.2], 50), objetos: { ...largo, m: mesa(), c: em('copo-gelo', 0, 0.7, 3.5) }, sai: sem('frank', 'kid1'), quem: { frank: 'centro@-0.9,0.6', kid1: 'centro@0.75,1.9' }, olha: { kid1: 'frank' }, rosto: { frank: 'confuso' } },
    { ...b, de: 'Well', lugar: 'interior-casa', hora: 'manha', foco: ['frank', 'objeto:c'], camera: fixa([0.25, 1.5, 3.75], [0.25, 0.95, 1], 58), objetos: { m: mesa(-0.75, -0.3), c: em('copo-gelo', -0.4, -0.3, 3.5) }, sai: sem('frank', 'mae'), quem: { frank: { x: 0.7, z: 1.5 }, mae: { x: -0.6, z: -2.6 } }, segura: { frank: 'caneca' }, rosto: { frank: 'atento' } },
    { ...b, de: 'Then', lugar: 'vila', hora: 'manha', foco: ['frank'], camera: cam(-4, 1.25, 0.6), objetos: { ...largo }, sai: sem('frank', 'kid2'), quem: { frank: 'centro@0,0.7', kid2: 'centro@1.3,-1.0' }, segura: { frank: 'picole' }, rosto: { frank: 'contente' } },
    { ...b, de: 'Frank grins', lugar: 'vila', hora: 'manha', foco: ['kid2', 'frank'], camera: fixa([0.35, 0.9, 7.9], [0.35, 1.2, 4]), objetos: { ...largo }, sai: sem('frank', 'kid2'), quem: { frank: 'centro@0,0.7', kid2: 'centro@1.3,-1.0' }, segura: { frank: 'picole' }, rosto: { frank: 'radiante' } },
    { ...b, de: 'So he sells', lugar: 'vila', hora: 'manha', plano: 'aberto', foco: ['frank', 'kid1', 'kid2', 'kid3', 'kid4'], camera: fixa([0.32, 2.4, 9.6], [0.32, 1.15, 4.0], 50), objetos: { f2: largo.f2, f3: largo.f3, m: mesa(-0.4, 0.6), p1: em('picole', -0.6, 0.6, 3), p2: em('picole', -0.35, 0.6, 3) }, sai: sem('frank', 'kid1', 'kid2', 'kid3', 'kid4'), quem: { frank: { x: -0.75, z: 4.4 }, kid1: { x: 0.45, z: 4.3 }, kid2: { x: 0.85, z: 3.8 }, kid3: { x: 1.25, z: 3.3 }, kid4: { x: 1.65, z: 2.8 } }, rosto: { frank: 'radiante', kid1: 'contente', kid2: 'contente', kid3: 'feliz', kid4: 'sorridente' } },
    { ...b, de: 'Years', lugar: 'interior-casa', hora: 'tarde', foco: ['frankAdulto', 'chefe', 'objeto:cc'], camera: fixa([0.6, 1.6, 3.6], [0.6, 1.2, 0.6], 60), objetos: { m: mesa(0, -0.3), cc: em('carta', -0.15, -0.3, 2.5), pi: em('picole', 0.15, -0.3, 3) }, sai: sem('frankAdulto', 'chefe'), quem: { frankAdulto: 'centro@-0.6,-0.95', chefe: 'centro@0.6,-0.95' }, segura: { frankAdulto: 'papel' }, rosto: { frankAdulto: 'contente', chefe: 'sorridente' } },
    { ...b, de: 'His own', lugar: 'vila', hora: 'por-do-sol', foco: ['frankAdulto', 'filha', 'filho'], camera: fixa([0.05, 1.5, 8.6], [0.05, 1.15, 4.1]), fx: ['vaga_lumes'], objetos: { ...largo, g: ch('gato', -0.28, 0.9) }, sai: sem('frankAdulto', 'filha', 'filho'), quem: { frankAdulto: { x: -0.7, z: 4.0 }, filha: { x: 0.15, z: 4.1 }, filho: { x: 0.8, z: 4.1 } }, segura: { filha: 'picole', filho: 'picole' }, rosto: { frankAdulto: 'radiante', filha: 'contente', filho: 'gargalhada' } },
    { ...b, de: 'Honestly', foco: ['frankAdulto', 'objeto:c'], camera: fixa([-0.25, 1.6, 8.8], [-0.25, 1.2, 4]), objetos: { ...largo, m: mesa(), c: em('copo-suco', 0, 0.7, 3.5) }, sai: sem('frankAdulto', 'filho'), quem: { frankAdulto: 'centro@-0.7,0.6', filho: 'centro@1.2,-1.5' }, rosto: { frankAdulto: 'debochado' } },
    { ...b, de: 'And somewhere', lugar: 'praca', hora: 'por-do-sol', foco: ['filha'], camera: fixa([-0.2, 1.4, 8.4], [-0.2, 1.25, 4.5]), fx: ['vaga_lumes'], objetos: { n: ch('banco', 1.3, -0.6, -20), n2: ch('barril', -1.6, -0.8) }, sai: sem('filha', 'kid4'), quem: { filha: 'centro@0,0.6', kid4: 'centro@-1.1,-0.3' }, segura: { filha: 'picole' }, rosto: { filha: 'radiante' } },
  ],
  batidas: [
    { em: ['eleven', 1], gesto: { frank: 'mostra' } },
    { em: 'outside', gesto: { frank: 'aponta' } },
    { em: 'invented', gesto: { frank: 'positivo' }, fx: 'brilho:objeto:c', som: 'ding' },
    { em: 'mixing', gesto: { frank: 'derrama' } },
    { em: ['water', 1], fx: 'respingo:objeto:c', som: 'agua' },
    { em: 'stirs', gesto: { frank: 'aponta' } },
    { em: 'distracted', rosto: { frank: 'confuso' }, olha: { frank: 'marca:janela' } },
    { em: 'drops', fx: 'brilho:objeto:c' },
    { em: 'freezing', som: 'vento' },
    { em: 'solid,', fx: 'brilho:objeto:c', som: 'ding' },
    { em: 'ruined?', gesto: { frank: 'coca-cabeca' } },
    { em: 'warm', gesto: { frank: 'derrama' }, fx: 'respingo:objeto:c', som: 'agua' },
    { em: 'pulls', vira: { c: 'picole' }, segura: { frank: null }, gesto: { frank: 'aponta' }, fx: 'brilho:objeto:c', som: 'pop' },
    { em: 'lick.', gesto: { frank: 'derrama' }, som: 'pop' },
    { em: 'grins.', gesto: { frank: 'positivo' } },
    { em: ['sells', 1], segura: { kid1: 'picole' }, som: 'moeda' },
    { em: 'line', gesto: { kid1: 'acena', kid2: 'acena' } },
    { em: 'patents', gesto: { frankAdulto: 'mostra' }, som: 'papel' },
    { em: 'company.', gesto: { chefe: 'assente' }, som: 'moeda' },
    { em: 'stuck.', gesto: { filha: 'positivo', frankAdulto: 'positivo' } },
    { em: 'forgets', gesto: { frankAdulto: 'ombros' } },
    { em: 'mistake.', gesto: { filha: 'derrama' }, fx: 'brilho:filha', som: 'ding' },
  ],
});
