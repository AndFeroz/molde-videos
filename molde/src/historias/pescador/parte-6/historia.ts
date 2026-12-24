// O PESCADOR DE FORÇA 0,1 · PARTE 6: a linha (final). Roteiro e regras: config/projeto/series/pescador-parte-6.md. Sem botões e sem votação.
// Abertura A (venceu CHAMAR A VILA) = projects/pescador-parte-6-a · B (venceu PULAR NA BOCA) = projects/pescador-parte-6-b.
import { BENTO, BRASA_CARECA, LIA, MARE, MENINO, NINA, TICO, TONHO, ZECA } from '../elenco';
import { cam, linha, montarParte, ob, vai, type Abertura, type Linha, type Parte } from '../serie';

const T = { lugar: 'porto', hora: 'tempestade', fx: ['chuva'] as 'chuva'[] } as const, N = { lugar: 'porto', hora: 'noite' } as const, M = { lugar: 'porto', hora: 'manha' } as const, V = { lugar: 'vila', hora: 'manha' } as const;
const quebra = () => ob('pier-quebrado', 0, -24, 0);

const nina = (fala: string): Linha => ({ fala,
  cena: { ...T, quem: { nina: { x: 0, z: -15.6 } }, pose: { nina: 'puxando' }, rosto: { nina: 'determinado' }, objetos: { quebra: quebra(), fio: linha('nina', [0.8, 0.7, -20], 0.03) }, ...cam(0, -15.6, 174, 5.4, 1.1, 1.2) },
  batidas: [{ em: 'agarrou', acao: { nina: 'puxa' }, fx: 'poeira:nina', som: 'batida', tremida: 0.4 }] });

const A: Linha[] = [
  { fala: 'Vocês escolheram: chamar a vila!', vencedor: { opcao: 'CHAMAR A VILA', cor: 'verde', estoura: 'chamar' },
    cena: { ...T, quem: { tico: { x: 0, z: -13.6, ate: [0, -15.2], modo: 'desliza' } }, pose: { tico: 'puxando' }, rosto: { tico: 'furioso' }, olha: { tico: 'camera' }, objetos: { fio: linha('tico', [1, 0.8, -20], 0) }, ...cam(0, -14.6, 184, 5.8, 1.2, 1.3) },
    batidas: [{ em: 'chamar', fx: ['velocidade:tico', 'poeira:tico'], som: ['pop', 'whoosh'], tremida: 0.4 }] },
  { fala: 'O Tico gritou: "Sozinho eu não consigo!"', diz: 'tico',
    cena: { ...T, quem: { tico: { x: 0, z: -16 } }, pose: { tico: 'puxando' }, rosto: { tico: 'magoado' }, objetos: { fio: linha([0.35, 1.05, -16.35], [0.5, 1, -24], 0) }, ...cam(0, -16, 8, 4.4, 1.4, 1.3) },
    batidas: [{ em: 'gritou', extra: { tico: 'gotas' }, som: 'grito' }, { em: 'consigo', extra: { tico: 'lagrima' } }] },
  { fala: 'O píer quebrou, e ele caiu na água sem largar a linha.',
    cena: { ...T, quem: { tico: { x: 0.5, z: -20.4, nivel: -1.75 } }, pose: { tico: 'carrega-alto' }, rosto: { tico: 'apavorado' }, objetos: { quebra: quebra(), fio: linha([0.5, 0.35, -20.5], [2.2, 1.2, -25], 0.02) }, ...cam(0.4, -20.4, 14, 5.6, 1.9, -0.1) },
    batidas: [{ em: 'quebrou', som: ['batida', 'boom'], tremida: 0.7 }, { em: 'água', fx: ['respingo:tico', 'respingo:quebra'], som: 'agua' }] },
  nina('Aí a Nina agarrou a outra ponta!'),
];

const B: Linha[] = [
  { fala: 'Vocês escolheram: pular na boca do monstro!', vencedor: { opcao: 'PULAR NA BOCA', cor: 'amarelo', estoura: 'pular' },
    cena: { ...T, quem: { tico: { x: 0, z: -12, ate: [0, -15.8], modo: 'corre' } }, rosto: { tico: 'determinado' }, objetos: { quebra: quebra() }, ...cam(0, -15, 184, 5.6, 1.1, 1.25) },
    batidas: [{ em: 'pular', fx: ['velocidade:tico', 'poeira:tico'], som: ['pop', 'passos'], tremida: 0.4 }] },
  { fala: 'O Tico amarrou a linha na cintura e pulou!',
    cena: { ...T, quem: { tico: { x: -0.1, z: -19, nivel: 0.5, ate: [0.1, -21.4], modo: 'desliza' } }, pose: { tico: 'carrega-alto' }, rosto: { tico: 'determinado' }, olha: { tico: 'camera' }, objetos: { quebra: quebra(), fio: linha([0, 1.35, -20.6], [0.5, 0.9, -14], 0.25) }, ...cam(0, -20.6, 196, 6.2, -0.3, 1.45) },
    batidas: [{ em: 'amarrou', som: 'batida' }, { em: 'pulou', fx: 'velocidade:tico', som: 'pulo' }] },
  { fala: 'A boca fechou, e tudo ficou escuro.', escuro: { em: 'e tudo', dura: 1.5 },
    cena: { lugar: 'boca-bocarra', hora: 'noite', quem: { tico: { x: 0, z: 1 } }, rosto: { tico: 'apavorado' }, ...cam(0, 1, 0, 6.2, 1.6, 1.3) },
    batidas: [{ em: 'fechou', som: 'boom', tremida: 0.7 }] },
  nina('Lá fora, a Nina agarrou a outra ponta!'),
];

const fila = (rostos: 'furioso' | 'determinado' | 'focado', passo = 1.25) => {
  const ids = ['nina', 'bento', 'mare', 'lia', 'tonho', 'zeca'] as const, z0 = -16.4;
  return { quem: Object.fromEntries(ids.map((id, i) => [id, { x: (i % 2 ? 0.22 : -0.22), z: z0 + i * passo }])), pose: Object.fromEntries(ids.map(id => [id, 'puxando'])) as Record<string, 'puxando'>, rosto: Object.fromEntries(ids.map(id => [id, rostos])) as Record<string, 'furioso'>, olha: Object.fromEntries(ids.map(id => [id, 'marca:ponta-pier'])) as Record<string, 'marca:ponta-pier'> };
};
const FIO = (z = -8.6) => linha([0, 1.02, z], [0, 1.02, -24], 0);

const corpo: Linha[] = [
  { fala: 'Atrás dela veio o Bento, a Dona Maré e a vila inteira.',
    cena: { ...T, ...fila('determinado'), objetos: { quebra: quebra(), fio: FIO() }, ...cam(-0.2, -13.6, 212, 8.6, 2.5, 1, 42) },
    batidas: [{ em: 'Bento', som: 'passos' }, { em: 'inteira', som: 'batida', tremida: 0.3 }] },
  { fala: 'Até o gato mordeu a linha!',
    cena: { ...T, objetos: { pipoca: ob('gato', 0.1, -7.9, 0, { giro: 158, forca: '0,3', escala: 1.15 }), fio: linha([0.22, 0.7, -8.25], [0.5, 1, -16], 0.02) }, ...cam(0.1, -8, 186, 3.8, 0.9, 0.85) },
    batidas: [{ em: 'mordeu', som: 'pop', tremida: 0.3, fx: 'brilho:pipoca' }] },
  { fala: 'Ninguém perguntou o número de ninguém.',
    cena: { ...T, ...fila('focado', 1.05), objetos: { fio: FIO(-9) }, ...cam(0, -15.2, 232, 5.2, 1.3, 1.15) },
    batidas: [{ em: 'número', som: 'ding' }] },
  { fala: 'Todo mundo puxou junto: mil seiscentos e trinta e oito vírgula quatro!', forca: [['tico', '1.638,4', 'mil'], ['nina', '1.638,4', 'mil', 3.5]], juntar: { em: 'junto', quem: ['bento', 'mare', 'lia', 'tonho', 'zeca'], para: 'nina', dura: 0.9 },
    cena: { ...T, ...fila('furioso'), objetos: { quebra: quebra(), fio: FIO() }, ...cam(-0.1, -14.4, 200, 7.4, 1.7, 1.3, 42) },
    batidas: [{ em: 'puxou', acao: { nina: 'puxa', bento: 'puxa', mare: 'puxa', lia: 'puxa', tonho: 'puxa', zeca: 'puxa' }, som: 'whoosh' }, { em: 'mil', fx: 'brilho:nina', som: ['boom', 'ding'], tremida: 0.8 }] },
  { fala: 'O Bocarra saiu da água de boca aberta.',
    cena: { ...T, quem: { tico: { x: -0.95, z: -23.6, nivel: 0.2 } }, pose: { tico: 'pernas-abertas' }, rosto: { tico: 'determinado' }, objetos: { bocarra: ob('bocarra-aberta', 0, -27, -4.4, { forca: '1.000' }), barco: ob('barco-azul', 0.5, -23.7, -1.3, { giro: 14 }) }, ...cam(0, -25, 0, 14, 1.6, 2.5, 47) },
    batidas: [{ em: 'saiu', move: { bocarra: vai(0, -27, -3, 0.6), barco: vai(0.5, -23.7, 0, 0.6) }, fx: ['respingo:bocarra', 'respingo:barco'], som: ['agua', 'boom'], tremida: 0.7 }, { em: 'aberta', extra: { tico: 'gotas' } }] },
  { fala: 'Dentro dela estavam o barco, o capitão e o Bolota.',
    cena: { lugar: 'boca-bocarra', hora: 'noite', quem: { careca: { x: -0.35, z: 0.9, nivel: 0.35 } }, pose: { careca: 'encolhido' }, rosto: { careca: 'apavorado' }, objetos: { barco: ob('barco-azul', 0, 0.8, 0.02, { giro: 52 }), bolota: ob('bolota', 0.72, 1.45, 0.5, { escala: 0.68, forca: '0,1' }), rede: ob('rede-cheia', 0.72, 1.45, 0.45, { escala: 0.72 }) }, ...cam(0.05, 0.8, 0, 7.2, 2, 1.35) },
    batidas: [{ em: 'capitão', acao: { careca: 'treme' }, som: 'wahwah' }] },
  { fala: 'O Tico podia acabar com o monstro.',
    cena: { ...N, quem: { tico: { x: -0.6, z: -16.6 } }, pose: { tico: 'punhos-cerrados' }, rosto: { tico: 'bravo' }, objetos: { quebra: quebra(), bocarra: ob('bocarra-medo', 0.4, -27, -3.9, { forca: '1.000' }) }, ...cam(0, -25, 0, 14, 1.8, 2.35, 46) },
    batidas: [{ em: 'acabar', gesto: { tico: 'punho' }, som: 'trovao', tremida: 0.4 }] },
  { fala: 'Mas rasgou a rede e soltou o Bolota.',
    cena: { ...N, quem: { tico: { x: -0.55, z: -15.6 } }, rosto: { tico: 'sereno' }, olha: { tico: 'objeto:bolota' }, objetos: { bolota: ob('bolota', 0.6, -15.2, 0, { escala: 0.95, forca: '0,1' }), rede: ob('rede-cheia', 0.6, -15.2, 0, { escala: 1.05 }), quebra: quebra() }, ...cam(0.05, -15.4, 6, 5.8, 1.5, 1.1) },
    batidas: [{ em: 'rasgou', acao: { tico: 'puxa' }, vira: { rede: 'rede-rasgada' }, som: ['papel', 'whoosh'], fx: 'estrelas:rede' }, { em: 'soltou', move: { bolota: vai(0.55, -14.9, 0, 0.6, 0.5) }, som: 'pulo' }] },
  { fala: 'O Bocarra abraçou o filho e ficou quietinho.',
    cena: { ...N, objetos: { bocarra: ob('bocarra-fechado', 0, -27, -3.6, { forca: '1.000' }), bolota: ob('bolota', 0, -24.75, 1.6, { escala: 1.35, forca: '0,1' }) }, ...cam(0, -25, 4, 11, 2.4, 2.4, 46) },
    batidas: [{ em: 'abraçou', fx: 'brilho:bolota', som: 'ding' }] },
  { fala: 'Depois cuspiu todos os barcos, inteirinhos!',
    cena: { ...M, objetos: { bocarra: ob('bocarra-aberta', 0, -34, -3.4), b1: ob('barco', 0, -31, 0.2, { giro: 20 }), b2: ob('barco-azul', 0.2, -31.6, 0.4, { giro: -30 }), b3: ob('barco-verde', -0.2, -32, 0.4, { giro: 70 }) }, ...cam(0, -31, 0, 14, 2.6, 2.2, 48) },
    batidas: [{ em: 'cuspiu', move: { b1: vai(-2.6, -27.4, -1.2, 1.1, 2), b2: vai(2.3, -28, -1.2, 1.4, 3, 0.2), b3: vai(-0.6, -28.4, 2.6, 1.6, 2.2, 0.3) }, fx: 'respingo:bocarra', som: ['pop', 'whoosh'], tremida: 0.5 }, { em: 'inteirinhos', som: 'agua' }] },
  { fala: 'E o capitão junto, coberto de baba!',
    cena: { ...M, quem: { careca: { x: 0, z: 2.6 } }, rosto: { careca: 'nojo' }, objetos: { b1: ob('gota-sono', -0.18, 2.75, 1.2, { escala: 0.55 }), b2: ob('gota-sono', 0.38, 2.95, 0.55, { escala: 0.42 }), b3: ob('gota-sono', -0.75, 3.1, 0, { escala: 0.7 }), b4: ob('gota-sono', 0.75, 2.6, 0, { escala: 0.6 }) }, ...cam(0, 2.6, -8, 5.2, 1.5, 0.85) },
    batidas: [{ em: 'capitão', acao: { careca: 'senta' }, fx: ['respingo:careca', 'estrelas:careca'], som: 'queda', tremida: 0.5 }] },
  { fala: 'Agora ele lava os barcos da vila, todo santo dia.',
    cena: { ...M, quem: { careca: { x: -0.65, z: 3.2 } }, segura: { careca: 'balde' }, rosto: { careca: 'desanimado' }, objetos: { barco: ob('barco', 0.1, 1.7, 0, { giro: 82 }), pipoca: ob('gato-quepe', 0.85, 3.4, 0, { giro: -8, forca: '0,3' }) }, ...cam(0.1, 2.8, 4, 6.2, 1.5, 1.05) },
    batidas: [{ em: 'lava', gesto: { careca: 'nega' }, som: 'agua' }, { em: 'santo', som: 'risada' }] },
  { fala: 'O peixe dourado apareceu: "Favor pago."', forca: [['tico', '819,2', undefined, -1]],
    cena: { ...M, quem: { tico: { x: 0.5, z: -14 } }, rosto: { tico: 'feliz' }, olha: { tico: 'objeto:peixe' }, objetos: { peixe: ob('peixe-dourado', -2.6, -13.4, -1, { giro: 14, forca: '???' }) }, ...cam(-0.1, -13.8, 6, 5.9, 1.5, 1.25) },
    batidas: [{ em: 'apareceu', move: { peixe: vai(-0.75, -13.4, 1, 0.6, 0.9) }, fx: 'respingo:peixe', som: 'agua' }] },
  { fala: '"Qual é a sua força?", perguntou o Tico.', diz: 'tico',
    cena: { ...M, quem: { tico: { x: 0.5, z: -14 } }, rosto: { tico: 'surpreso' }, objetos: { peixe: ob('peixe-dourado', -0.75, -13.4, 1, { giro: 20, forca: '???' }) }, ...cam(-0.1, -13.8, -10, 5.6, 1.5, 1.25) },
    batidas: [{ em: 'força', extra: { tico: 'interrogacao' }, gesto: { tico: 'mostra' }, som: 'pop' }] },
  { fala: '"Sei lá, parei de contar."',
    cena: { ...M, objetos: { peixe2: ob('peixe-dourado', -0.1, -13.4, 0.95, { giro: 4, escala: 1.2 }) }, ...cam(-0.1, -13.6, 0, 4.4, 1.6, 1.4) },
    batidas: [{ em: 'Sei', fx: 'puff:peixe2', som: 'pop' }, { em: 'contar', move: { peixe2: vai(-2.8, -14.5, -1.5, 0.8, 1) }, som: 'agua' }] },
  { fala: 'Hoje, naquela vila, até quem tem zero vírgula um é ouvido.',
    cena: { ...V, quem: { menino: { x: 0, z: 4.2, nivel: 0.48 }, tico: { x: -0.95, z: 5.2 }, nina: { x: 0.95, z: 5.1 }, bento: { x: -1.75, z: 4.2 }, mare: { x: 1.7, z: 4.1 } }, rosto: { menino: 'feliz', tico: 'atento', nina: 'feliz', bento: 'atento', mare: 'atento' }, olha: { tico: 'menino', nina: 'menino', bento: 'menino', mare: 'menino' }, objetos: { banco: ob('banco', 0, 4.2) }, ...cam(0, 4.7, 0, 9, 1.9, 1.35) },
    batidas: [{ em: 'zero', gesto: { menino: 'abre-bracos' }, som: 'ding' }] },
  { fala: 'E o Bolota carregou um balde: zero vírgula dois!', forca: [['objeto:bolota', '0,2', 'zero']],
    cena: { ...V, quem: { tico: { x: 0.65, z: 2.7 } }, rosto: { tico: 'feliz' }, objetos: { bolota: ob('bolota', -0.5, 3.9, 0, { forca: '0,1', giro: 8 }), balde: ob('balde', -0.5, 3.85, 0.98, { escala: 1.3 }) }, ...cam(0, 3.4, -14, 6, 1.5, 1.15) },
    batidas: [{ em: 'carregou', som: 'passos' }, { em: 'zero', acao: { tico: 'comemora' }, fx: 'brilho:bolota', som: ['ding', 'pulo'] }] },
];

export const PARTE: Parte = { parte: 6, rotulo: 'FINAL', elenco: { tico: TICO, nina: NINA, bento: BENTO, mare: MARE, careca: BRASA_CARECA, lia: LIA, tonho: TONHO, zeca: ZECA, menino: MENINO }, musica: ['tensao', 'aventura', 'triunfo'], forcaTico: '819,2', aberturas: { A, B }, corpo };
export const montar = (ab: Abertura) => montarParte(PARTE, ab);
export default montar('A').historia;
