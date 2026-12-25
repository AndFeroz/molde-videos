// Chester, o gato coautor de um artigo de física (1975, Jack Hetherington). Molde: interior-casa, câmera lado 4.
import { historia } from '../../molde/src/motor/historia';

const todos = ['jack', 'amigo', 'editor'] as ('jack' | 'amigo' | 'editor')[];
const sem = (...em: ('jack' | 'amigo' | 'editor')[]) => todos.filter((t) => !em.includes(t));
const fx = (x: number, y: number, z: number, ax: number, ay: number, az: number, fov = 48): any => ({ fixa: { pos: [x, y, z], alvo: [ax, ay, az], fov } });
const cam = fx(0.1, 1.45, 3.75, 0.0, 0.95, -0.2, 72);
const camB = fx(0.5, 2.3, 3.7, 0.2, 0.8, -0.3, 72);
const base: any = { isolada: true, lugar: 'interior-casa', hora: 'tarde', transicao: 'corte' };
const mesa: any = { tipo: 'mesa', em: 'centro', desloca: [0, -0.3] };
const est: any = { tipo: 'estante', em: 'centro', desloca: [0.3, -1.0] };
const pg = (dx: number, dz: number): any => ({ tipo: 'papel-grande', em: 'centro', desloca: [dx, dz], sobe: 0.76 });
const gato = (dx: number, dz: number, sobe = 0.76): any => ({ tipo: 'gato-siames', em: 'centro', desloca: [dx, dz], sobe, escala: 1.2, giro: 0 });

export default historia({
  titulo: 'Physics Cat',
  elenco: {
    jack: { corpo: 'adulto', roupa: 'camisa-azul', cabelo: 'curto-grisalho', oculos: true, bigode: true },
    amigo: { corpo: 'magro-alto', roupa: 'xadrez-azul', cabelo: 'curto-ruivo' },
    editor: { corpo: 'gordo', roupa: 'camiseta-verde', cabelo: 'curto-loiro', oculos: true },
  },
  musica: ['comico', 'misterio', 'comico'],
  cenas: [
    { ...base, de: ['One', 1], plano: 'medio', foco: ['objeto:cat', 'jack'], camera: cam, objetos: { est, m: { ...mesa, desloca: [-0.8, -0.3] }, p: pg(-1.2, -0.3), cat: gato(-0.75, -0.3) }, sai: sem('jack'), quem: { jack: 'centro@-0.2,0.3' }, rosto: { jack: 'orgulhoso' } },
    { ...base, de: 'You see', plano: 'medio', foco: ['jack', 'objeto:mq'], camera: cam, objetos: { est, m: { ...mesa, desloca: [-0.8, -0.3] }, mq: { tipo: 'maquina-escrever', em: 'centro', desloca: [-0.8, -0.3], sobe: 0.76, escala: 1.7 } }, sai: sem('jack'), quem: { jack: 'centro@-0.2,0.3' }, rosto: { jack: 'sereno' } },
    { ...base, de: 'Then', plano: 'medio', foco: ['amigo', 'objeto:mq'], camera: cam, objetos: { est, m: mesa, mq: { tipo: 'maquina-escrever', em: 'centro', desloca: [0.05, -0.3], sobe: 0.76, escala: 1.5 } }, sai: sem('amigo'), quem: { amigo: 'centro@-0.3,0.4' }, segura: { amigo: 'papel' }, rosto: { amigo: 'convencido' } },
    { ...base, de: 'But the', plano: 'medio', foco: ['editor', 'objeto:b'], camera: camB, objetos: { est, b: { tipo: 'mesa', em: 'centro', desloca: [0.1, -0.4] } }, sai: sem('editor'), quem: { editor: 'centro@-0.3,0.4' }, segura: { editor: 'papel' }, rosto: { editor: 'bravo' } },
    { ...base, de: 'Retyping', plano: 'medio', foco: ['jack', 'objeto:mq'], camera: cam, objetos: { est, m: { ...mesa, desloca: [-0.8, -0.3] }, mq: { tipo: 'maquina-escrever', em: 'centro', desloca: [-0.75, -0.3], sobe: 0.76, escala: 1.5 }, p1: { tipo: 'papel', em: 'centro', desloca: [-1.2, -0.3], sobe: 0.76, escala: 2 }, p2: { tipo: 'papel', em: 'centro', desloca: [-0.4, -0.35], sobe: 0.76, escala: 2 } }, sai: sem('jack'), quem: { jack: 'centro@-0.2,0.3' }, rosto: { jack: 'exausto' } },
    { ...base, de: 'So Jack', plano: 'close-reacao', foco: ['jack'], sai: sem('jack'), quem: { jack: 'centro@0,0.3' }, objetos: { est }, rosto: { jack: 'malicioso' } },
    { ...base, de: 'Wait', plano: 'medio', foco: ['jack', 'objeto:cat'], camera: cam, objetos: { est, m: { ...mesa, desloca: [-0.8, -0.3] }, cat: gato(-0.75, -0.3) }, sai: sem('jack'), quem: { jack: 'centro@-0.2,0.3' }, rosto: { jack: 'radiante' } },
    { ...base, de: 'So the paper', plano: 'close-reacao', foco: ['objeto:p', 'objeto:cat'], camera: fx(0.4, 1.35, 3.7, 0.4, 1.0, -0.3, 64), objetos: { est, m: mesa, p: { ...pg(-0.3, -0.3), escala: 1.35 }, cat: gato(0.2, -0.3) }, sai: sem(), quem: {} },
    { ...base, de: ['The journal', 2], plano: 'medio', foco: ['editor', 'objeto:b'], camera: camB, objetos: { est, b: { tipo: 'mesa', em: 'centro', desloca: [0.1, -0.4] } }, sai: sem('editor'), quem: { editor: 'centro@-0.3,0.4' }, segura: { editor: 'papel-grande' }, rosto: { editor: 'atento' } },
    { ...base, de: 'It runs', plano: 'medio', foco: ['editor', 'objeto:lv'], camera: camB, objetos: { est, b: { tipo: 'mesa', em: 'centro', desloca: [0.1, -0.4] }, lv: { tipo: 'livro', em: 'centro', desloca: [0.1, -0.4], sobe: 0.76, escala: 2.2 } }, sai: sem('editor'), quem: { editor: 'centro@-0.3,0.4' }, rosto: { editor: 'contente' } },
    { ...base, de: 'Honestly', plano: 'medio', foco: ['jack', 'objeto:cat'], camera: cam, objetos: { est, m: mesa, cat: gato(0.1, -0.3) }, sai: sem('jack'), quem: { jack: 'centro@-0.7,0.3' }, rosto: { jack: 'debochado' } },
    { ...base, de: 'And that', plano: 'medio', foco: ['objeto:cat', 'jack'], camera: fx(0.3, 1.45, 3.7, 0.1, 0.95, -0.1, 68), hora: 'tarde', objetos: { est, m: mesa, pg: pg(-0.35, -0.3), cat: gato(0.1, -0.3) }, sai: sem('jack'), quem: { jack: 'centro@-0.7,0.3' }, rosto: { jack: 'radiante' } },
  ],
  batidas: [
    { em: 'authors', gesto: { jack: 'aponta' }, fx: 'brilho:objeto:p', som: 'ding' },
    { em: 'typewriter,', gesto: { jack: 'aponta' }, som: 'tic' },
    { em: 'we', gesto: { amigo: 'aponta' } },
    { em: 'no.', gesto: { editor: 'nega' } },
    { em: 'nightmare.', gesto: { jack: 'maos-na-cabeca' } },
    { em: 'idea.', gesto: { jack: 'mao-no-queixo' }, som: 'ding' },
    { em: ['cat', 2], gesto: { jack: 'aponta' } },
    { em: ['Willard,', 1], fx: 'brilho:objeto:p' },
    { em: 'prints', gesto: { editor: 'assente' }, som: 'papel' },
        { em: 'less', gesto: { jack: 'ombros' } },
    { em: ['it.', 5], gesto: { jack: 'gargalha' }, fx: 'brilho:objeto:cat' },
  ],
});
