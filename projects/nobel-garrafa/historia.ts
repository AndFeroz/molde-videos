// George de Hevesy dissolve as medalhas do Nobel em ácido para escondê-las dos invasores (1940).
// Laboratório montado em interior-casa: balcão na frente, estantes cheias de garrafas atrás, câmera fixa por cena.
import { historia } from '../../molde/src/motor/historia';

type Obj = { tipo: 'frasco' | 'garrafa' | 'medalhao' | 'medalha' | 'balcao' | 'estante' | 'xicara' | 'caixa' | 'pedra' | 'despertador' | 'fardo-feno' | 'livro' | 'papel' | 'barril' | 'saco' | 'balde' | 'cadeira' | 'lampiao' | 'caneca' | 'gato' | 'gato-dormindo' | 'pao' | 'carroca' | 'banco' | 'cesta-paes'; em: string; desloca: [number, number]; alto?: number; escala?: number; giro?: number };
/** peça em x, altura, z absolutos do lugar */
const p = (tipo: Obj['tipo'], x: number, alto: number, z: number, escala = 1, giro = 0): Obj => ({ tipo, em: 'origem', desloca: [x, z], ...(alto ? { alto } : {}), escala, giro });
const BZ = 1.8, TOPO = 1.06;                       // balcão: z e altura do tampo
const PRAT = [0.55, 1.03, 1.51, 2.0];              // alturas das prateleiras
/** duas estantes com dezenas de garrafas; vao = abre lugar para o frasco laranja no meio */
const estantes = (vao = false): Record<string, Obj> => {
  const o: Record<string, Obj> = { e1: p('estante', -0.05, 0, 0.1), e2: p('estante', 1.25, 0, 0.1) };
  PRAT.forEach((y, k) => { for (let i = 0; i < 16; i++) { const x = -0.55 + i * 0.153; if (Math.abs(x - 0.6) < 0.09 || (vao && k === 1 && Math.abs(x - 0.25) < 0.16)) continue; o[`g${k}_${i}`] = p('garrafa', x, y, 0.24, 1 + ((i * 7 + k * 3) % 4) * 0.08); } });
  return o;
};
const lab = (extra: Record<string, Obj>): Record<string, Obj> => ({ ...estantes(), b: p('balcao', 0.4, 0, BZ), ...extra });
/** movimento até x, altura, z absolutos */
const mv = (x: number, nivel: number, z: number, dur: number, arco = 0, espera = 0) => ({ para: 'origem', desloca: [x, z] as [number, number], nivel, dur, arco, espera });
/** tralha de laboratório no chão, na frente das estantes */
const chao = (): Record<string, Obj> => ({ t1: p('saco', -0.3, 0, 0.5, 0.9), t2: p('balde', 0.28, 0, 0.6), t3: p('barril', 1.5, 0, 0.55) });
/** rua ocupada: barris, caixas, saco e cesta largados na calçada */
const calcada = (): Record<string, Obj> => ({ r1: p('barril', -2.0, 0, -4.2), r2: p('caixa', -1.95, 0, -3.5, 1, 20), r3: p('saco', 1.95, 0, -3.5), r4: p('caixa', 2.05, 0, -4.2, 1, -12), r5: p('cesta-paes', 2.05, 0.5, -4.2) });
const naPrateleira = p('frasco', 0.25, PRAT[1], 0.26, 1.9);
const cam = (x: number, y: number, z: number, ax: number, ay: number, az: number, fov = 40) => ({ fixa: { pos: [x, y, z] as [number, number, number], alvo: [ax, ay, az] as [number, number, number], fov } });
const dentro = { isolada: true, lugar: 'interior-casa', transicao: 'corte' } as const;
const fora = { isolada: true, lugar: 'rua', transicao: 'corte' } as const;

export default historia({
  titulo: 'Nobel Garrafa',
  elenco: {
    george: { corpo: 'idoso', roupa: 'medico', cabelo: 'curto-grisalho', oculos: true, bigode: true },
    colega: { corpo: 'adulto', roupa: 'vestido-azul', cabelo: 'coque-preto' },
    dono1: { corpo: 'idoso', roupa: 'terno-cinza', cabelo: 'calvo', bigode: true },
    dono2: { corpo: 'magro-alto', roupa: 'terno-marrom', cabelo: 'curto-preto' },
    comite: { corpo: 'gordo', roupa: 'terno-prefeito', chapeu: 'cartola', barba: true },
    soldado1: { corpo: 'forte', roupa: 'soldado', chapeu: 'quepe' },
    soldado2: { corpo: 'magro-alto', roupa: 'soldado', chapeu: 'quepe' },
    soldado3: { corpo: 'adulto', roupa: 'soldado', chapeu: 'quepe', bigode: true },
    soldado4: { corpo: 'gordo', roupa: 'soldado', chapeu: 'quepe' },
    soldado5: { corpo: 'adulto', roupa: 'soldado', chapeu: 'quepe' },
  },
  musica: ['tensao', 'misterio', 'triunfo'],
  cenas: [
    { de: ['A', 1], ...dentro, hora: 'tarde', plano: 'gancho', foco: ['george', 'objeto:fr'], camera: cam(0.3, 1.8, 3.75, 0.35, 1.3, 1.3, 53),
      quem: { george: { x: 0.65, z: 0.95 } }, rosto: { george: 'determinado' },
      objetos: lab({ fr: p('frasco', 0.05, TOPO, BZ, 3), m1: p('medalhao', 0.05, 1.7, BZ + 0.02, 0.7), m2: p('medalhao', 0.4, TOPO, BZ + 0.15, 0.7), k1: p('livro', 0.93, TOPO, BZ, 1.1), k2: p('caneca', -0.36, TOPO, BZ + 0.1, 1.2) }) },
    { de: ['to', 1], ...fora, hora: 'manha', plano: 'medio', foco: ['soldado1', 'soldado5'], fx: ['cinzas'], camera: cam(0.5, 0.55, 3.6, 0, 1.35, -2, 44), objetos: calcada(),
      quem: { soldado1: { x: 0.1, z: -2.6, ate: [0.1, -0.6] }, soldado5: { x: -0.8, z: -3.0, ate: [-0.8, -1.0] }, soldado3: { x: 1.0, z: -3.4, ate: [1.0, -1.4] }, soldado4: { x: -0.4, z: -5, ate: [-0.4, -3] }, soldado2: { x: 0.8, z: -5.2, ate: [0.8, -3.2] } },
      rosto: { soldado1: 'rosnando', soldado5: 'bravo', soldado3: 'determinado' } },
    { de: 'You see', ...fora, hora: 'manha', plano: 'aberto', foco: ['soldado3', 'soldado4'], fx: ['cinzas'], camera: cam(-0.8, 3.7, 5.9, 0, 0.75, -0.3, 47), objetos: calcada(),
      quem: { soldado3: { x: -0.6, z: -4, ate: [-0.6, 0.6] }, soldado4: { x: 0.6, z: -4, ate: [0.6, 0.6] }, soldado1: { x: 0, z: -5.6, ate: [0, -1] }, soldado2: { x: -1.2, z: -5.8, ate: [-1.2, -1.2] }, soldado5: { x: 1.2, z: -5.8, ate: [1.2, -1.2] }, colega: { x: -1.2, z: 0.0 }, dono2: { x: 1.2, z: 0.0 } }, olha: { colega: 'soldado3', dono2: 'soldado4' },
      rosto: { soldado3: 'convencido', soldado4: 'bravo', soldado1: 'rosnando', colega: 'assustado', dono2: 'receoso' } },
    { de: 'George is', ...dentro, hora: 'tarde', plano: 'medio', foco: ['george', 'objeto:m1'], camera: cam(0.5, 1.8, 3.75, 0.4, 1.3, 1.3, 52),
      quem: { george: { x: 0.32, z: 0.95 }, colega: { x: 0.93, z: 0.55 } }, rosto: { george: 'nervoso', colega: 'receoso' }, olha: { colega: 'george' },
      objetos: lab({ m1: p('medalhao', 0.22, 0.4, BZ + 0.05, 0.8), m2: p('medalhao', 0.58, 0.4, BZ + 0.05, 0.8), f1: p('frasco', 0, TOPO, BZ - 0.05, 1.8), f2: p('gato', 0.83, TOPO, BZ - 0.05, 0.8) }) },
    { de: 'If the', ...fora, hora: 'por-do-sol', plano: 'gancho', foco: ['dono1', 'dono2'], fx: ['cinzas'], camera: cam(0.2, 1.6, 6.2, 0, 1.15, 0), objetos: calcada(),
      quem: { dono1: { x: -0.38, z: 0.9 }, dono2: { x: 0.42, z: 0.9 }, soldado1: { x: -1.6, z: -3, ate: [-0.95, -0.3], modo: 'corre' }, soldado2: { x: 1.6, z: -3, ate: [1.0, -0.3], modo: 'corre' }, soldado3: { x: 0, z: -4, ate: [0.02, -0.7], modo: 'corre' } },
      segura: { dono1: 'medalhao', dono2: 'medalhao' }, rosto: { dono1: 'apavorado', dono2: 'assustado', soldado1: 'furioso', soldado2: 'rosnando', soldado3: 'bravo' } },
    { de: 'So George', ...dentro, hora: 'tarde', plano: 'de-cima', foco: ['george', 'objeto:fr'], camera: cam(0.3, 2.7, 3.4, 0.25, 1.22, 1.35, 53),
      quem: { george: { x: 0.5, z: 0.95 } }, rosto: { george: 'focado' },
      objetos: lab({ fr: p('frasco', -0.2, TOPO, BZ, 3), m1: p('medalhao', 0.8, TOPO, BZ + 0.15, 0.6), m2: p('medalhao', 0.55, TOPO, BZ + 0.15, 0.6), k1: p('livro', -0.35, TOPO, BZ - 0.2), k2: p('caneca', 0.95, TOPO, BZ - 0.1, 1.2) }) },
    { de: ['The gold', 1], ...dentro, hora: 'tarde', plano: 'close-reacao', foco: 'objeto:fr', camera: cam(0.2, 1.7, 3.7, 0.27, 1.36, 1.5, 44),
      quem: { george: { x: 0.58, z: 0.75 } }, rosto: { george: 'espantado' }, olha: { george: 'objeto:fr' },
      objetos: lab({ fr: p('frasco', 0.1, TOPO, BZ, 3), m1: p('medalhao', 0.15, 1.1, BZ + 0.16, 0.45), m2: p('medalhao', 0.04, 1.17, BZ + 0.155, 0.45) }) },
    { de: 'To anyone', ...dentro, hora: 'tarde', plano: 'medio', foco: ['colega', 'objeto:fr'], camera: cam(0.45, 1.8, 3.75, 0.36, 1.28, 1.3, 56),
      quem: { colega: { x: 0.75, z: 0.95 }, george: { x: -0.1, z: 0.8 } }, rosto: { colega: 'confuso', george: 'convencido' }, olha: { colega: 'objeto:fr', george: 'camera' },
      objetos: lab({ fr: p('frasco', 0.35, TOPO, BZ, 3), c: p('xicara', 0.78, TOPO, BZ + 0.1, 1.8), k1: p('livro', -0.08, TOPO, BZ, 1, 15) }) },
    { de: 'Then he', ...dentro, hora: 'tarde', plano: 'medio', foco: ['george', 'objeto:fr'], camera: cam(-0.7, 1.5, 3.65, 0.62, 1.05, 0.5, 52),
      quem: { george: { x: 1.0, z: 0.95 } }, rosto: { george: 'focado' },
      objetos: { ...estantes(true), ...chao(), fr: p('frasco', 0.58, 1.0, 1.05, 1.9) } },
    { de: 'Soldiers storm', ...dentro, hora: 'tarde', plano: 'aberto', foco: ['soldado1', 'soldado2'], camera: cam(0.3, 1.8, 3.78, 0.35, 1.1, 0.6, 66),
      quem: { soldado1: { x: 1.1, z: 1.15, ate: [0.75, 0.9], modo: 'corre' }, soldado2: { x: 2.4, z: 0.9, ate: [1.4, 0.8], modo: 'corre' }, soldado3: { x: -1.9, z: 1.5, ate: [0.05, 1.45], modo: 'corre' }, soldado4: { x: 2.9, z: 1.6, ate: [1.25, 1.65], modo: 'corre' }, george: { x: -0.65, z: 0.7 } },
      rosto: { soldado1: 'furioso', soldado2: 'rosnando', soldado3: 'bravo', soldado4: 'bravo', george: 'assustado' },
      objetos: { ...estantes(true), ...chao(), fr: naPrateleira, cx: p('caixa', 0.62, 0, 1.75), l1: p('livro', 0.55, 0.5, 1.7), l2: p('livro', 0.75, 0.5, 1.8), pp: p('papel', 0.65, 0.5, 1.85) } },
    { de: 'Not one', ...dentro, hora: 'tarde', plano: 'medio', foco: ['soldado3', 'objeto:fr'], camera: cam(0.25, 1.6, 3.75, 0.25, 1.15, 0.4, 52),
      quem: { soldado3: { x: -0.2, z: 0.75 }, soldado1: { x: 0.75, z: 0.75 } }, rosto: { soldado3: 'entediado', soldado1: 'irritado' }, olha: { soldado3: 'marca:lareira', soldado1: 'marca:porta' },
      objetos: { ...estantes(true), ...chao(), fr: naPrateleira, l1: p('livro', 0.12, 0, 1.6, 1, 30), cx: p('caixa', 0.42, 0, 1.75, 0.7, 25), pp: p('papel', 0.42, 0.35, 1.75) } },
    { de: 'George holds', ...dentro, hora: 'tarde', plano: 'close-reacao', foco: ['george', 'objeto:rel'], fx: ['brasas'], camera: cam(-0.5, 1.6, 0.85, -3.2, 1.2, 0.1, 52),
      quem: { george: { x: -2.9, z: 0 }, colega: { x: -3.6, z: -0.72 }, soldado5: { x: -4.2, z: 0.62 } }, rosto: { george: 'apavorado', colega: 'assustado', soldado5: 'desconfiado' }, rostoFixo: true,
      objetos: { b1: p('barril', -2.55, 0, 0.5), rel: p('despertador', -2.55, 0.85, 0.5, 1, 75) } },
    { de: 'Wait', ...dentro, hora: 'tarde', plano: 'medio', foco: ['soldado4', 'soldado2'], camera: cam(0.25, 1.7, 3.75, 0.25, 1.1, 0.6, 58),
      quem: { soldado4: { x: -0.27, z: 0.85 }, soldado2: { x: 0.77, z: 0.85 } }, rosto: { soldado4: 'confuso', soldado2: 'boquiaberto' }, olha: { soldado4: 'camera', soldado2: 'camera' },
      objetos: { ...estantes(true), ...chao(), fr: naPrateleira, l1: p('livro', 0.1, 0, 1.9), l2: p('livro', 0.5, 0, 2.1, 1, 40), cx: p('caixa', 0.4, 0, 1.5, 0.8, 20) } },
    { de: 'Well', ...dentro, hora: 'tarde', plano: 'close-reacao', foco: 'objeto:fr', camera: cam(0.4, 1.7, 3.75, 0.4, 1.33, 1.5, 45),
      quem: { george: { x: 0.4, z: 0.75 } }, rosto: { george: 'malicioso' },
      objetos: lab({ fr: p('frasco', 0.18, TOPO, BZ, 3), m1: p('medalhao', 0.18, 1.12, BZ, 0.45), x: p('xicara', 0.6, TOPO, BZ + 0.1, 2.3), s: p('pedra', 0.6, 1.7, BZ + 0.1, 0.07, 20) }) },
    { de: 'After the', ...dentro, hora: 'manha', plano: 'medio', foco: ['george', 'objeto:fr'], camera: cam(0.2, 1.8, 3.75, 0.2, 1.3, 1.3, 52),
      quem: { george: { x: 0.55, z: 0.95 } }, rosto: { george: 'focado' }, olha: { george: 'objeto:fr' },
      objetos: lab({ fr: p('frasco', 0.1, TOPO, BZ, 3), q: p('garrafa', -0.3, TOPO, BZ, 1.1), k1: p('gato-dormindo', 0.55, TOPO, BZ + 0.05, 0.8), o1: p('fardo-feno', 0.15, 1.3, BZ, 0.13), o2: p('fardo-feno', 0.05, 1.3, BZ, 0.13), o3: p('fardo-feno', 0.1, 1.3, BZ, 0.13) }) },
    { de: 'The Nobel', ...dentro, hora: 'manha', plano: 'medio', foco: ['comite', 'objeto:m1'], camera: cam(0.4, 1.85, 3.75, 0.4, 1.34, 1.3, 54),
      quem: { comite: { x: 0.5, z: 0.95 }, george: { x: 1.02, z: 0.5 } }, segura: { comite: 'martelo' }, rosto: { comite: 'determinado', george: 'radiante' }, olha: { george: 'comite' },
      objetos: lab({ o1: p('fardo-feno', 0.2, TOPO, BZ + 0.15, 0.2), o2: p('fardo-feno', 0.62, TOPO, BZ + 0.15, 0.2), m1: p('medalhao', 0.2, 0.4, BZ + 0.15, 0.8), m2: p('medalhao', 0.62, 0.4, BZ + 0.15, 0.8) }) },
    { de: 'and gave', ...fora, hora: 'manha', plano: 'aberto', foco: ['dono1', 'dono2'], camera: cam(0.2, 2.1, 6.2, 0, 1.15, 0, 45), objetos: calcada(),
      quem: { dono1: { x: -0.68, z: 0.3 }, dono2: { x: 0.68, z: 0.3 }, comite: { x: 0, z: 0 }, george: { x: -0.5, z: -1.5 }, colega: { x: 0.42, z: -1.5 } }, segura: { comite: 'medalhao', dono1: 'medalhao' }, rosto: { dono1: 'radiante', dono2: 'radiante', comite: 'orgulhoso', george: 'radiante', colega: 'gargalhada' } },
  ],
  batidas: [
    { em: 'melted', move: { m1: mv(0.05, 1.2, BZ, 0.35) }, gesto: { george: 'mostra' }, fx: 'faiscas:fr', som: 'agua' },
    { em: ['medals', 1], rosto: { george: 'convencido' }, move: { m2: [mv(0.05, 1.72, BZ + 0.02, 0.35, 0.15), mv(0.05, 1.3, BZ + 0.02, 0.25, 0, 0.35)] }, fx: 'faiscas:fr' },
    { em: 'marching', som: 'passos', fx: 'poeira:soldado1', gesto: { colega: 'recua' } },
    { em: ['hiding', 1], move: { m1: mv(0.22, TOPO, BZ + 0.1, 0.35), m2: mv(0.58, TOPO, BZ + 0.1, 0.35, 0, 0.15) }, rosto: { george: 'receoso' } },
    { em: 'priceless', fx: ['brilho:m1', 'brilho:m2'], som: 'ding', gesto: { george: 'pede-calma' } },
    { em: 'terrible', acao: { dono1: 'treme', dono2: 'treme' }, gesto: { soldado1: 'aponta', soldado2: 'sacode-punho' } },
    { em: 'grabs', acao: { george: 'puxa' }, move: { fr: mv(0.1, TOPO, BZ, 0.45, 0.15) } },
    { em: 'drops', move: { m1: [mv(0.1, 1.74, BZ + 0.02, 0.3, 0.1), mv(0.1, 1.25, BZ + 0.02, 0.2, 0, 0.3)] }, gesto: { george: 'mostra' }, som: 'agua', fx: 'faiscas:fr' },
    { em: ['medals', 3], move: { m2: [mv(0.1, 1.74, BZ + 0.02, 0.3, 0.1), mv(0.1, 1.25, BZ + 0.02, 0.2, 0, 0.3)] }, som: 'agua', fx: 'faiscas:fr' },
    { em: 'fizzes,', fx: ['faiscas:fr', 'brilho:fr'], som: 'crepita' },
    { em: 'shrinks,', vira: { m1: 'medalha', m2: 'medalha' }, fx: ['puff:fr', 'faiscas:m1'], som: 'pop' },
    { em: 'vanishes', gesto: { george: 'maos-na-cabeca' }, move: { m1: mv(0.1, 1.15, BZ, 0.4, 0), m2: mv(0.1, 1.15, BZ, 0.4, 0) }, fx: 'faiscas:fr' },
    { em: ['orange', 1], fx: 'brilho:fr' },
    { em: 'looks like', gesto: { colega: 'coca-cabeca' } },
    { em: 'juice.', gesto: { colega: 'ombros' } },
    { em: ['Then', 1], gesto: { george: 'mostra' } },
    { em: 'sets', move: { fr: mv(0.25, PRAT[1], 0.26, 0.6, 0.08) } },
    { em: 'dozens', rosto: { george: 'convencido' } },
    { em: 'storm', som: 'porta', tremida: 0.4, fx: ['poeira:soldado1', 'poeira:soldado3'] },
    { em: 'search', acao: { soldado1: 'puxa', soldado3: 'agacha', soldado2: 'empurra' }, move: { l1: { para: 'origem', desloca: [0.1, 2.5], dur: 0.6, arco: 0.7 }, l2: { para: 'origem', desloca: [0.95, 2.7], dur: 0.7, arco: 0.9, espera: 0.2 }, pp: { para: 'origem', desloca: [0.5, 2.7], dur: 0.9, arco: 1.1, espera: 0.3 } }, som: 'queda' },
    { em: ['looks', 2], gesto: { soldado3: 'nega', soldado1: 'coca-cabeca' }, fx: 'brilho:fr' },
    { em: 'breath,', extra: { george: 'suor' }, pose: { george: 'encolhido' } },
    { em: 'ticks', balanca: 'rel', som: 'tic', acao: { george: 'treme', colega: 'treme' } },
    { em: 'louder.', balanca: 'rel', som: 'tic', tremida: 0.2 },
    { em: 'what?', gesto: { soldado4: 'ombros', soldado2: 'maos-na-cabeca' }, extra: { soldado4: 'interrogacao' } },
    { em: ['gold', 3], fx: 'brilho:fr', gesto: { soldado4: 'coca-cabeca' } },
    { em: 'still', gesto: { george: 'aponta' }, move: { m1: mv(0.18, 1.12, BZ + 0.16, 0.3, 0) }, fx: 'brilho:fr', som: 'ding' },
    { em: ['liquid', 2], move: { m1: mv(0.18, 1.12, BZ, 0.5, 0) } },
    { em: 'sugar', move: { s: mv(0.6, 1.12, BZ + 0.1, 0.45) }, som: 'agua' },
    { em: 'added', gesto: { george: 'mostra' }, move: { q: mv(-0.02, 1.72, BZ, 0.45, 0.1) }, som: 'agua' },
    { em: ['gold', 5], fx: ['puff:fr'], move: { q: mv(-0.3, TOPO, BZ, 0.5, 0.1), o1: [mv(0.16, 1.3, BZ + 0.17, 0.1, 0), mv(0.18, TOPO, BZ + 0.2, 0.35, 0, 0.12)], o2: [mv(0.04, 1.3, BZ + 0.17, 0.1, 0, 0.2), mv(0.02, TOPO, BZ + 0.2, 0.35, 0, 0.32)], o3: [mv(0.1, 1.35, BZ + 0.17, 0.1, 0, 0.4), mv(0.1, TOPO + 0.065, BZ + 0.2, 0.35, 0, 0.52)] } },
    { em: 'magic.', fx: ['brilho:o1', 'brilho:o2'], som: 'ding', rosto: { george: 'radiante' }, gesto: { george: 'abre-bracos' } },
    { em: 'committee', acao: { comite: 'martela:o1' } },
    { em: ['medals', 4], move: { o1: mv(0.2, 0.4, BZ, 0.05), o2: mv(0.62, 0.4, BZ, 0.05), m1: mv(0.2, TOPO, BZ + 0.15, 0.1), m2: mv(0.62, TOPO, BZ + 0.15, 0.1) }, fx: ['brilho:o1', 'brilho:o2'], flash: true, som: 'ding' },
    { em: ['gave', 1], acao: { comite: 'entrega:dono2' } },
    { em: ['back', 1], segura: { comite: null, dono2: 'medalhao' }, acao: { dono1: 'comemora' }, gesto: { george: 'bate-palma', colega: 'bate-palma' }, fx: ['brilho:dono1', 'brilho:dono2'] },
  ],
});
