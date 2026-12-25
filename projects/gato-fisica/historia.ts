// Chester, o gato coautor de um artigo de física (1975, Jack Hetherington). Molde: interior-casa, câmera lado 4.
import { historia } from '../../molde/src/motor/historia';

const todos = ['jack', 'amigo', 'editor'] as ('jack' | 'amigo' | 'editor')[];
const sem = (...em: ('jack' | 'amigo' | 'editor')[]) => todos.filter((t) => !em.includes(t));
const fx = (x: number, y: number, z: number, ax: number, ay: number, az: number, fov = 48): any => ({ fixa: { pos: [x, y, z], alvo: [ax, ay, az], fov } });
const cam = fx(0.1, 1.45, 3.75, 0.0, 0.95, -0.2, 72);
const camB = fx(0.5, 2.3, 3.7, 0.2, 0.9, -0.3, 66);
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
    { ...base, de: ['One', 1], plano: 'medio', foco: ['objeto:cat', 'jack'], camera: cam, objetos: { est, m: mesa, p: pg(-0.35, -0.3), cat: gato(0.05, -0.3) }, sai: sem('jack'), quem: { jack: 'centro@-1.0,-0.2' }, rosto: { jack: 'orgulhoso' } },
    { ...base, de: 'You see', plano: 'medio', foco: ['jack', 'objeto:mq'], camera: cam, objetos: { est, m: mesa, mq: { tipo: 'maquina-escrever', em: 'centro', desloca: [0, -0.3], sobe: 0.76, escala: 1.7 } }, sai: sem('jack'), quem: { jack: 'centro@-1.0,0.3' }, rosto: { jack: 'sereno' } },
    { ...base, de: 'Then', plano: 'medio', foco: ['amigo', 'jack'], camera: cam, objetos: { est, m: mesa, mq: { tipo: 'maquina-escrever', em: 'centro', desloca: [0.05, -0.3], sobe: 0.76, escala: 1.5 } }, sai: sem('jack', 'amigo'), quem: { jack: 'centro@0.15,0.3', amigo: 'centro@-0.95,0.3' }, segura: { amigo: 'papel' }, rosto: { jack: 'surpreso', amigo: 'convencido' } },
    { ...base, de: 'But the', plano: 'medio', foco: ['editor', 'objeto:b'], camera: camB, objetos: { est, b: { tipo: 'balcao', em: 'centro', desloca: [0.6, -0.5] } }, sai: sem('editor'), quem: { editor: 'centro@-0.4,-0.2' }, segura: { editor: 'papel' }, rosto: { editor: 'bravo' } },
    { ...base, de: 'Retyping', plano: 'medio', foco: ['jack', 'objeto:mq'], camera: cam, objetos: { est, m: mesa, mq: { tipo: 'maquina-escrever', em: 'centro', desloca: [0.05, -0.3], sobe: 0.76, escala: 1.5 }, p1: { tipo: 'papel', em: 'centro', desloca: [-0.35, -0.3], sobe: 0.76, escala: 2 }, p2: { tipo: 'papel', em: 'centro', desloca: [0.4, -0.35], sobe: 0.76, escala: 2 } }, sai: sem('jack'), quem: { jack: 'centro@-1.0,0.3' }, rosto: { jack: 'exausto' } },
    { ...base, de: 'So Jack', plano: 'close-reacao', foco: ['jack'], sai: sem('jack'), quem: { jack: 'centro@0,0.3' }, objetos: { est }, rosto: { jack: 'malicioso' } },
    { ...base, de: 'Wait', plano: 'medio', foco: ['jack', 'objeto:cat'], camera: cam, objetos: { est, m: mesa, cat: gato(0.05, -0.3) }, sai: sem('jack'), quem: { jack: 'centro@-1.0,0.2' }, rosto: { jack: 'radiante' } },
    { ...base, de: 'So the paper', plano: 'medio', foco: ['jack', 'objeto:cat'], camera: cam, objetos: { est, m: mesa, cat: gato(0.1, -0.3) }, sai: sem('jack'), quem: { jack: 'centro@-1.0,0.3' }, segura: { jack: 'papel-grande' }, rosto: { jack: 'orgulhoso' } },
    { ...base, de: ['The journal', 2], plano: 'medio', foco: ['editor', 'objeto:b'], camera: camB, objetos: { est, b: { tipo: 'balcao', em: 'centro', desloca: [0.6, -0.5] } }, sai: sem('editor'), quem: { editor: 'centro@-0.4,-0.2' }, segura: { editor: 'papel-grande' }, rosto: { editor: 'atento' } },
    { ...base, de: 'It runs', plano: 'medio', foco: ['editor', 'amigo'], camera: camB, objetos: { est, b: { tipo: 'balcao', em: 'centro', desloca: [0.6, -0.5] }, lv: { tipo: 'livro', em: 'centro', desloca: [0.3, -0.5], sobe: 1.03, escala: 1.8 } }, sai: sem('editor', 'amigo'), quem: { editor: 'centro@-0.4,-0.2', amigo: 'centro@-1.0,0.5' }, rosto: { editor: 'contente', amigo: 'surpreso' } },
    { ...base, de: 'And that', plano: 'medio', foco: ['objeto:cat', 'jack'], camera: fx(0.3, 1.45, 3.7, 0.1, 0.95, -0.1, 68), hora: 'tarde', objetos: { est, m: mesa, pg: pg(-0.35, -0.3), cat: gato(0.1, -0.3) }, sai: sem('jack'), quem: { jack: 'centro@-1.0,0.3' }, rosto: { jack: 'radiante' } },
  ],
  batidas: [
    { em: ['One', 1], som: 'ding' },
    { em: 'typewriter,', gesto: { jack: 'mostra' }, som: 'tic' },
    { em: 'we', gesto: { amigo: 'aponta' } },
    { em: 'no.', gesto: { editor: 'nega' } },
    { em: 'nightmare.', gesto: { jack: 'maos-na-cabeca' } },
    { em: 'idea.', gesto: { jack: 'mao-no-queixo' }, som: 'ding' },
    { em: ['cat', 2], gesto: { jack: 'afaga' } },
    { em: ['Willard,', 1], gesto: { jack: 'mostra' } },
    { em: 'prints', gesto: { editor: 'assente' }, som: 'papel' },
    { em: ['journal.', 3], gesto: { editor: 'mostra' } },
    { em: ['it.', 5], gesto: { jack: 'gargalha' }, fx: 'brilho:objeto:cat' },
  ],
});
