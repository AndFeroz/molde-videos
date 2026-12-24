// O PESCADOR DE FORÇA 0,1 · PARTE 4: o segredo do capitão. Roteiro e regras: config/projeto/series/pescador-parte-4.md.
// Abertura A (venceu ARROMBAR A PORTA) = projects/pescador-parte-4-a · B (venceu PEGAR A CHAVE) = projects/pescador-parte-4-b.
import { BENTO, BRASA, MARE, NINA, TICO } from '../elenco';
import { cam, linha, montarParte, ob, vai, type Abertura, type Linha, type Parte } from '../serie';

const F = { lugar: 'farol-fora', hora: 'por-do-sol' } as const, Q = { lugar: 'quarto-capitao', hora: 'noite' } as const, D = { lugar: 'farol-dentro', hora: 'por-do-sol' } as const, N = { lugar: 'farol-dentro', hora: 'noite' } as const;
const gaiola = (x = 1.05, z = -0.7) => ({ gaiola: ob('gaiola-grande', x, z, 0, { giro: 180 }), bolota: ob('bolota', x, z, 0.17, { forca: '0,1' }) });
/** Bolota no colo do Tico */
const colo = (x: number, z: number, giro = 0) => ob('bolota', x + 0.5 * Math.sin(giro * Math.PI / 180), z + 0.5 * Math.cos(giro * Math.PI / 180), 0.78, { escala: 0.62, giro, forca: '0,1' });
const dorme = { x: 2.75, z: -1.95, nivel: 0.78 };

const A: Linha[] = [
  { fala: 'Vocês escolheram: arrombar a porta!', vencedor: { opcao: 'ARROMBAR A PORTA', cor: 'verde', estoura: 'arrombar' },
    cena: { ...F, quem: { tico: { x: 0, z: 8.6, ate: [0, 6.4], modo: 'corre' } }, rosto: { tico: 'furioso' }, ...cam(0, 6.4, 186, 5.6, 1.3, 1.75) },
    batidas: [{ em: 'arrombar', fx: 'velocidade:tico', som: ['pop', 'passos'] }] },
  { fala: 'O Tico bateu de ombro, e a porta nem mexeu.',
    cena: { ...F, quem: { tico: { x: 0.1, z: 1 } }, rosto: { tico: 'dor' }, olha: { tico: 'marca:porta' }, objetos: { porta: ob('porta-ferro', 0, 0.1) }, ...cam(0, 0.9, 88, 5.8, 1.5, 1.25) },
    batidas: [{ em: 'bateu', acao: { tico: 'empurra' }, fx: 'estrelas:tico', som: 'batida', tremida: 0.5 }] },
  { fala: 'Bateu de novo, e caiu sentado.',
    cena: { ...F, quem: { tico: { x: 0, z: 4 }, nina: { x: -1.2, z: 2.4 }, bento: { x: 1.2, z: 2.3 } }, rosto: { tico: 'tonto', nina: 'assustado', bento: 'assustado' }, objetos: { porta: ob('porta-ferro', 0, 0.1) }, ...cam(0, 3.6, 0, 6.6, 1.6, 1.15) },
    batidas: [{ em: 'caiu', acao: { tico: 'senta' }, fx: 'poeira:tico', som: 'queda', tremida: 0.4 }, { em: 'sentado', gesto: { nina: 'maos-na-cabeca', bento: 'mao-na-testa' } }] },
  { fala: 'Na décima vez, a porta caiu com parede e tudo!',
    cena: { ...F, quem: { tico: { x: -1.6, z: 2.4 } }, rosto: { tico: 'chocado' }, objetos: { porta: ob('porta-ferro', 0.15, 0.1) }, ...cam(-0.35, 1.4, 4, 9.4, 2.6, 1.2) },
    batidas: [{ em: 'caiu', vira: { porta: [['porta-caindo', 0], ['porta-caindo-2', 0.1], ['porta-caida', 0.2]] }, fx: ['poeira:porta', 'poeira:tico'], tremida: 0.8, som: 'boom' }, { em: 'parede', fx: 'poeira:porta' }] },
  { fala: 'Cento e dois vírgula quatro!', forca: [['tico', '102,4', 'Cento']],
    cena: { ...F, quem: { tico: { x: 0, z: 4 } }, pose: { tico: 'orgulhoso' }, rosto: { tico: 'confiante' }, objetos: { porta: ob('porta-caida', 0, 0.1) }, ...cam(0, 4, -8, 5.8, 1, 1.25) },
    batidas: [{ em: 'Cento', fx: ['poeira:tico', 'brilho:tico'], som: 'ding', tremida: 0.3 }] },
  { fala: 'Só que o barulho acordou o capitão.',
    cena: { ...Q, quem: { brasa: { x: 0.4, z: 0.4 } }, rosto: { brasa: 'furioso' }, ...cam(0.6, 0, 0, 6.6, 1.5, 1.35) },
    batidas: [{ em: 'acordou', acao: { brasa: 'pula' }, extra: { brasa: 'veia' }, som: ['sino', 'pulo'], tremida: 0.3 }] },
];

const B: Linha[] = [
  { fala: 'Vocês escolheram: pegar a chave!', vencedor: { opcao: 'PEGAR A CHAVE', cor: 'amarelo', estoura: 'pegar' },
    cena: { ...Q, quem: { tico: { x: -1.9, z: -4.9, nivel: 0.72 }, brasa: dorme }, ja: { brasa: 'cai' }, rosto: { tico: 'determinado', brasa: 'sonolento' }, objetos: { fio: linha([-1.75, 2, -4.3], [0.3, 1.75, -1.6], 0.12) }, ...cam(0.05, -2.6, 0, 9.6, 1.9, 1.75) },
    batidas: [{ em: 'pegar', som: ['pop', 'whoosh'] }] },
  { fala: 'O capitão roncava com a chave no pescoço.',
    cena: { ...Q, quem: { brasa: dorme }, ja: { brasa: 'cai' }, rosto: { brasa: 'sonolento' }, objetos: { chave: ob('chave', 1.62, -1.35, 0.62, { escala: 0.7, giro: 10 }), gato: ob('gato', 0.35, -0.5, 0, { giro: 5, forca: '0,3' }), ronco: ob('gota-sono', 1.1, -1.2, 1.5, { escala: 0.5 }) }, ...cam(1.15, -1.6, 0, 6.6, 2, 1.15) },
    batidas: [{ em: 'roncava', move: { ronco: vai(1.2, -1.2, 2.5, 1.8) }, som: 'vento' }, { em: 'chave', fx: 'brilho:chave', som: 'ding' }] },
  { fala: 'O Tico puxou a linha e pescou o capitão inteiro!',
    cena: { ...Q, quem: { tico: { x: -1.9, z: -4.9, nivel: 0.72 }, brasa: { x: 2, z: -1.6, nivel: 1.35, ate: [1.7, -1.7], modo: 'desliza' } }, ja: { brasa: 'cai' }, rosto: { tico: 'apavorado', brasa: 'sonolento' }, objetos: { fio: linha([-1.75, 2.1, -4.3], [0.8, 2, -1.7], 0) }, ...cam(-0.1, -2.6, 0, 9.2, 1.9, 1.85) },
    batidas: [{ em: 'puxou', som: 'whoosh' }, { em: 'inteiro', som: 'wahwah', tremida: 0.4 }] },
  { fala: 'Segurou aquele peso em silêncio: cento e dois vírgula quatro!', forca: [['tico', '102,4', 'cento']],
    cena: { ...Q, quem: { tico: { x: -0.75, z: 0.6 }, brasa: { x: 2.35, z: -1.9, nivel: 1.5 } }, ja: { brasa: 'cai' }, pose: { tico: 'puxando' }, rosto: { tico: 'focado', brasa: 'sonolento' }, objetos: { fio: linha('tico', [1.2, 2.2, -1.9], 0) }, ...cam(-0.05, 0, 0, 6.6, 1.6, 1.35) },
    batidas: [{ em: 'peso', extra: { tico: 'veia' }, tremida: 0.2 }, { em: 'cento', fx: 'brilho:tico', som: 'ding' }] },
  { fala: 'Pegou a chave e abriu o farol.',
    cena: { ...F, quem: { tico: { x: 0.9, z: 2.4 } }, segura: { tico: 'chave' }, rosto: { tico: 'feliz' }, objetos: { porta: ob('porta-ferro', -0.2, 0.1) }, ...cam(0.3, 2, -8, 6.6, 1.5, 1.35) },
    batidas: [{ em: 'Pegou', gesto: { tico: 'mostra' }, som: 'ding' }, { em: 'abriu', vira: { porta: 'porta-ferro-aberta' }, som: 'porta' }] },
  { fala: 'Só que o capitão acordou.',
    cena: { ...Q, quem: { brasa: { x: 0.2, z: 0.6 } }, rosto: { brasa: 'furioso' }, ...cam(0.2, 0.6, 0, 4.6, 1.5, 1.35) },
    batidas: [{ em: 'acordou', gesto: { brasa: 'maos-na-cabeca' }, extra: { brasa: 'veia' }, som: 'grito', tremida: 0.5 }] },
];

const corpo: Linha[] = [
  { fala: 'Lá dentro, numa gaiola, tinha um monstrinho chorando.',
    cena: { ...D, quem: { tico: { x: -0.75, z: 0.6 } }, segura: { tico: 'lampiao' }, rosto: { tico: 'surpreso' }, olha: { tico: 'objeto:gaiola' }, objetos: { ...gaiola(), e1: ob('espinha', -0.2, 0.7, 0, { giro: 30 }), e2: ob('espinha', 0.7, 1, 0, { giro: -50 }), e3: ob('espinha', 2.1, 0.7, 0, { giro: 80 }) }, ...cam(0.2, -0.1, 4, 8, 1.9, 1.15) },
    batidas: [{ em: 'gaiola', som: 'boom', tremida: 0.25 }, { em: 'chorando', som: 'wahwah' }] },
  { fala: 'Era o Bolota, força zero vírgula um.', cartao: { em: 'Bolota', nome: 'BOLOTA', cargo: 'filhote', dura: 1.6 },
    cena: { ...D, objetos: gaiola(0, 0), ...cam(0, 0, 9, 4.3, 1.1, 0.95) },
    batidas: [{ em: 'zero', som: 'pop' }] },
  { fala: 'O mesmo número que o Tico tinha no começo!',
    cena: { ...D, quem: { tico: { x: -0.95, z: 0.5 } }, ja: { tico: 'agacha' }, rosto: { tico: 'magoado' }, olha: { tico: 'objeto:bolota' }, objetos: gaiola(0.75, -0.3), ...cam(-0.05, 0.1, -12, 6, 1.2, 0.95) },
    batidas: [{ em: 'mesmo', som: 'ding' }] },
  { fala: '"É o filhote do Bocarra!", disse a Dona Maré.', diz: 'mare',
    cena: { ...D, quem: { mare: { x: -0.35, z: 1 } }, rosto: { mare: 'chocado' }, objetos: gaiola(1.5, -1.6), ...cam(0, 0.8, 4, 5.8, 1.4, 1.15) },
    batidas: [{ em: 'filhote', gesto: { mare: 'maos-na-cabeca' }, som: 'boom', tremida: 0.3 }] },
  { fala: 'Era ele que o monstro procurava.',
    cena: { lugar: 'porto', hora: 'tempestade', fx: ['chuva'], objetos: { bocarra: ob('bocarra-triste', 0.3, -33.5, -2.9, { forca: '1.000' }), pedra: ob('pedra', -1.5, -28.2, 1.2, { escala: 2 }) }, ...cam(-0.1, -31, -8, 13.5, 1.2, 2, 46) },
    batidas: [{ em: 'monstro', som: 'trovao' }] },
  { fala: 'Aí o capitão Brasa apareceu na porta, força duzentos.',
    cena: { ...D, quem: { brasa: { x: 0.5, z: -2.6, ate: [0.5, -1.2] } }, rosto: { brasa: 'bravo' }, objetos: { porta: ob('porta-ferro-aberta', 0.5, -4) }, ...cam(0.5, -1.6, -6, 6, 0.6, 1.45) },
    batidas: [{ em: 'apareceu', som: 'trovao', tremida: 0.5 }] },
  { fala: '"Sem monstro, ninguém mais precisa de mim!"', diz: 'brasa',
    cena: { ...D, quem: { brasa: { x: 0, z: 0.6 } }, rosto: { brasa: 'nervoso' }, ...cam(0, 0.6, 10, 4.8, 1.4, 1.3) },
    batidas: [{ em: 'ninguém', gesto: { brasa: 'sacode-punho' }, som: 'batida' }] },
  { fala: 'Ele agarrou a gaiola e puxou com tudo.',
    cena: { ...D, quem: { brasa: { x: 1, z: 0.5, ate: [1.25, 0.6], modo: 'desliza' } }, pose: { brasa: 'puxando' }, rosto: { brasa: 'furioso' }, olha: { brasa: 'objeto:gaiola' }, objetos: gaiola(-0.6, 0.1), ...cam(0.3, 0.2, -4, 8.2, 1.5, 1.2) },
    batidas: [{ em: 'puxou', move: { gaiola: vai(-0.2, 0.2, 0, 1.2), bolota: vai(-0.2, 0.2, 0.17, 1.2) }, fx: 'poeira:gaiola', som: 'whoosh', tremida: 0.3 }] },
  { fala: 'Mas o Tico agarrou do outro lado.', dividida: { em: 'agarrou', quem: ['tico', 'brasa'], dura: 1.4 },
    cena: { ...D, quem: { tico: { x: -1.75, z: 0.5 }, brasa: { x: 1.75, z: 0.5 } }, pose: { tico: 'puxando', brasa: 'puxando' }, rosto: { tico: 'determinado', brasa: 'furioso' }, olha: { tico: 'brasa', brasa: 'tico' }, objetos: gaiola(0, 0.3), ...cam(0, 0.3, 0, 8, 1.6, 1.25, 52) },
    batidas: [{ em: 'agarrou', som: 'batida', tremida: 0.4 }] },
  { fala: 'Escorregou, caiu de joelhos, mas não soltou!',
    cena: { ...D, quem: { tico: { x: -0.35, z: 1.2 } }, ja: { tico: 'agacha' }, pose: { tico: 'puxando' }, rosto: { tico: 'focado' }, objetos: gaiola(1.2, -0.2), ...cam(0.1, 0.9, -8, 5.6, 1.2, 1) },
    batidas: [{ em: 'joelhos', fx: 'faiscas:tico', som: 'queda', tremida: 0.3 }, { em: 'soltou', extra: { tico: 'veia' }, som: 'batida' }] },
  { fala: 'Duzentos e quatro vírgula oito!', forca: [['tico', '204,8', 'Duzentos']],
    cena: { ...D, quem: { tico: { x: -0.3, z: 1 } }, pose: { tico: 'no-colo' }, rosto: { tico: 'feliz' }, objetos: { gaiola: ob('gaiola-aberta', 1.5, -1.2), bolota: ob('bolota', 1.2, -0.4, 0.2, { escala: 0.62, forca: '0,1' }) }, ...cam(0.05, 0.9, 4, 5.8, 1.4, 1.2) },
    batidas: [{ em: 'Duzentos', move: { bolota: vai(-0.27, 1.5, 0.78, 0.5, 0.7) }, fx: 'brilho:tico', som: ['ding', 'pulo'], tremida: 0.4 }] },
  { fala: 'Pela primeira vez, o capitão deu um passo para trás.',
    cena: { ...D, quem: { brasa: { x: 0.35, z: 1, ate: [0.5, 0.1], modo: 'desliza' } }, rosto: { brasa: 'assustado' }, ...cam(0.35, 0.6, 12, 5.2, 1.4, 1.3) },
    batidas: [{ em: 'capitão', gesto: { brasa: 'maos-na-cabeca' }, som: 'passos' }] },
  { fala: 'Então o farol inteiro tremeu.',
    cena: { ...N, quem: { tico: { x: -0.5, z: 0.8 }, mare: { x: 0.85, z: 0.3 } }, pose: { tico: 'no-colo' }, rosto: { tico: 'assustado', mare: 'assustado' }, objetos: { bolota: colo(-0.5, 0.8) }, ...cam(0.1, 0.5, 0, 6.8, 1.6, 1.6, 42, 4) },
    batidas: [{ em: 'inteiro', tremida: 0.9, fx: ['poeira:tico', 'poeira:mare'], som: 'boom' }, { em: 'tremeu', tremida: 0.9 }] },
  { fala: 'A terceira noite começou, e o Bocarra estava lá fora!',
    cena: { ...N, quem: { tico: { x: 0.15, z: 0.1 }, brasa: { x: 1.6, z: -0.8, ate: [4, 0.6], modo: 'corre' } }, pose: { tico: 'no-colo' }, rosto: { tico: 'apavorado', brasa: 'apavorado' }, objetos: { bolota: colo(0.15, 0.1), olho: ob('olho-janela', -1.7, -5.9, 2.35, { forca: '1.000', escala: 1.1 }) }, ...cam(-0.5, -1.6, 2, 8, 1.9, 1.9) },
    batidas: [{ em: 'Bocarra', som: 'trovao', tremida: 0.7 }] },
  { fala: 'Devolver o Bolota agora ou mostrar para a vila?', botoes: ['DEVOLVER AGORA', 'MOSTRAR PARA A VILA'],
    cena: { ...N, quem: { tico: { x: 0.1, z: 0.6 } }, pose: { tico: 'no-colo' }, rosto: { tico: 'pensativo' }, objetos: { bolota: colo(0.1, 0.6), olho: ob('olho-janela', -1.7, -5.9, 2.35, { escala: 1.1 }) }, ...cam(-0.1, 0.5, 0, 6.5, 1.5, 0.55) },
    batidas: [{ em: 'mostrar', som: 'pop' }] },
  { fala: 'Comenta: a mais votada vira a parte cinco!',
    cena: { ...N, quem: { tico: { x: 0.1, z: 0.6 } }, pose: { tico: 'no-colo' }, rosto: { tico: 'confiante' }, objetos: { bolota: colo(0.1, 0.6), olho: ob('olho-janela', -1.7, -5.9, 2.35, { escala: 1.1 }) }, ...cam(-0.1, 0.5, 4, 6.2, 1.5, 0.58) },
    batidas: [{ em: 'Comenta', som: 'pop' }] },
];

export const PARTE: Parte = { parte: 4, elenco: { tico: TICO, nina: NINA, bento: BENTO, brasa: BRASA, mare: MARE }, musica: ['aventura', 'misterio', 'tensao'], forcaTico: '51,2', aberturas: { A, B }, corpo };
export const montar = (ab: Abertura) => montarParte(PARTE, ab);
export default montar('A').historia;
