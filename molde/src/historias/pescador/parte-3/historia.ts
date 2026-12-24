// O PESCADOR DE FORÇA 0,1 · PARTE 3: a porta do farol. Roteiro e regras: config/projeto/series/pescador-parte-3.md.
// Abertura A (venceu CONTAR PARA A VILA) = projects/pescador-parte-3-a · B (venceu SEGUIR O CAPITÃO) = projects/pescador-parte-3-b.
import { BENTO, BRASA, LIA, MARE, NINA, TICO, TONHO, ZECA } from '../elenco';
import { cam, linha, montarParte, ob, vai, type Abertura, type Linha, type Parte } from '../serie';

const V = { lugar: 'vila', hora: 'manha' } as const, F = { lugar: 'farol-fora', hora: 'manha' } as const, FT = { lugar: 'farol-fora', hora: 'tarde' } as const, FP = { lugar: 'farol-fora', hora: 'por-do-sol' } as const;
const porta = () => ob('porta-ferro', 0, 0.1);

const correm: Linha = { fala: 'Os dois foram atrás.',
  cena: { ...V, quem: { tico: { x: -0.7, z: 3.2, ate: [-0.7, 6.4], modo: 'corre' }, nina: { x: 0.7, z: 2.9, ate: [0.7, 6], modo: 'corre' } }, rosto: { tico: 'determinado', nina: 'determinado' }, ...cam(0, 5, 16, 7.6, 1.3, 1.25) },
  batidas: [{ em: 'dois', fx: ['velocidade:tico', 'poeira:nina'], som: 'passos' }] };

const A: Linha[] = [
  { fala: 'Vocês escolheram: contar para a vila!', vencedor: { opcao: 'CONTAR PARA A VILA', cor: 'verde', estoura: 'contar' },
    cena: { ...V, quem: { tico: { x: 0, z: 4.6, nivel: 0.48 } }, rosto: { tico: 'determinado' }, objetos: { banco: ob('banco', 0, 4.6) }, ...cam(0, 4.6, -10, 6.4, 1.2, 1.45) },
    batidas: [{ em: 'contar', acao: { tico: 'pula' }, som: ['pop', 'pulo'], tremida: 0.25 }] },
  { fala: 'O Tico gritou: "O monstro está procurando alguma coisa!"', diz: 'tico',
    cena: { ...V, quem: { tico: { x: 0, z: 4.2, nivel: 0.48 }, lia: { x: -1.15, z: 6.3 }, tonho: { x: 1.2, z: 6.2 } }, rosto: { tico: 'apavorado', lia: 'surpreso', tonho: 'surpreso' }, olha: { lia: 'tico', tonho: 'tico' }, objetos: { banco: ob('banco', 0, 4.2) }, ...cam(0, 5, 5, 8.4, 2, 1.35) },
    batidas: [{ em: 'gritou', som: 'grito', gesto: { tico: 'abre-bracos' } }, { em: 'procurando', gesto: { tico: 'aponta-cima' } }] },
  { fala: 'Todo mundo riu do número dele.',
    cena: { ...V, quem: { lia: { x: -1.05, z: 4.4 }, zeca: { x: 0.05, z: 3.7 }, tonho: { x: 1.1, z: 4.4 }, tico: { x: 0, z: 6 } }, rosto: { lia: 'gargalhada', zeca: 'gargalhada', tonho: 'gargalhada', tico: 'envergonhado' }, ...cam(0, 5, 0, 7.8, 2.5, 1.05) },
    batidas: [{ em: 'riu', gesto: { lia: 'aponta:tico', tonho: 'aponta:tico' }, som: 'risada', tremida: 0.2 }] },
  { fala: 'Só a Nina parou para ouvir.',
    cena: { ...V, quem: { nina: { x: 0, z: 5.2 }, lia: { x: -1.35, z: 4.1 }, tonho: { x: 1.35, z: 4.1 } }, segura: { nina: 'cesta-paes' }, rosto: { nina: 'atento', lia: 'gargalhada', tonho: 'gargalhada' }, ...cam(0, 5.2, 6, 5.4, 1.5, 1.2) },
    batidas: [{ em: 'ouvir', som: 'ding' }] },
  { fala: 'E ela viu o capitão saindo de fininho com o balde!',
    cena: { ...V, quem: { nina: { x: -0.75, z: 5.2 }, brasa: { x: 1.2, z: 2.9, ate: [2.1, 2.4] } }, segura: { brasa: 'balde-peixes' }, rosto: { nina: 'chocado', brasa: 'desconfiado' }, ...cam(0.1, 4.6, -8, 6.4, 1.5, 1.2) },
    batidas: [{ em: 'capitão', gesto: { nina: 'aponta:brasa' }, som: 'pop' }] },
  correm,
];

const B: Linha[] = [
  { fala: 'Vocês escolheram: seguir o capitão!', vencedor: { opcao: 'SEGUIR O CAPITÃO', cor: 'amarelo', estoura: 'seguir' },
    cena: { ...V, quem: { tico: { x: -0.5, z: 5, ate: [-0.2, 6.2] } }, rosto: { tico: 'desconfiado' }, objetos: { barril: { tipo: 'barril-aberto', em: 'origem', com: 'tico', sobe: 0.3 } as never }, ...cam(-0.3, 5.6, -6, 5.6, 1.4, 1.1) },
    batidas: [{ em: 'seguir', som: ['pop', 'passos'] }] },
  { fala: 'O Tico foi atrás, escondido dentro de um barril.',
    cena: { ...V, quem: { tico: { x: -0.7, z: 5.6 }, brasa: { x: 1.1, z: 2.9, ate: [1.9, 1.9] } }, segura: { brasa: 'balde-peixes' }, rosto: { tico: 'receoso', brasa: 'desconfiado' }, objetos: { barril: ob('barril-aberto', -0.7, 5.6, 0) }, ...cam(0.05, 4.8, -4, 6.6, 1.5, 1.15) },
    batidas: [{ em: 'escondido', acao: { tico: 'agacha' }, som: 'pop' }] },
  { fala: 'O barril rolou ladeira abaixo e bateu na Nina, a padeira!',
    cena: { ...V, quem: { tico: { x: -0.75, z: 4.8 }, nina: { x: 0.8, z: 4.6 } }, rosto: { tico: 'tonto', nina: 'chocado' }, objetos: { barril: ob('barril-aberto', -0.75, 4.8, 0), p1: ob('pao', 0.3, 5, 0.9), p2: ob('pao', 0.8, 5.1, 1, { giro: 50 }), p3: ob('pao', 1.1, 5, 0.9, { giro: -30 }), p4: ob('pao', 0.6, 5.2, 0.8, { giro: 100 }) }, ...cam(0, 4.8, 4, 6.8, 1.5, 1.3) },
    batidas: [{ em: 'bateu', acao: { tico: 'agacha', nina: 'tropeca' }, move: { p1: vai(-0.5, 5.8, 0, 1.2, 1.6), p2: vai(0.2, 6, 0, 1.3, 2), p3: vai(1.5, 5.6, 0, 1.2, 1.7), p4: vai(0.7, 6.2, 0, 1.4, 1.5) }, fx: 'estrelas:nina', som: 'queda', tremida: 0.5 }] },
  { fala: '"Eu também quero saber para quem é esse peixe!"', diz: 'nina',
    cena: { ...V, quem: { nina: { x: -0.5, z: 5 }, brasa: { x: 1.3, z: 1.9, ate: [2, 1] } }, segura: { brasa: 'balde-peixes' }, rosto: { nina: 'determinado', brasa: 'desconfiado' }, objetos: { pao: { tipo: 'pao', em: 'origem', com: 'nina', sobe: 2.03 } as never }, ...cam(0.1, 4.4, -6, 6.2, 1.5, 1.25) },
    batidas: [{ em: 'esse peixe', gesto: { nina: 'aponta:brasa' }, som: 'pop' }] },
  { ...correm, fala: 'Os dois foram atrás do capitão.' },
];

const corpo: Linha[] = [
  { fala: 'O capitão entrou no farol velho.',
    cena: { ...F, quem: { brasa: { x: 0.1, z: 4.4, ate: [0, 0.7] } }, segura: { brasa: 'balde-peixes' }, rosto: { brasa: 'desconfiado' }, objetos: { porta: ob('porta-ferro-aberta', 0, 0.1) }, ...cam(0, 0, 13, 15, 1.7, 5, 50) },
    batidas: [{ em: 'farol', som: 'porta' }] },
  { fala: 'E saiu com o balde vazio!',
    cena: { ...F, quem: { brasa: { x: 0, z: 2.6 } }, segura: { brasa: 'balde' }, rosto: { brasa: 'convencido' }, objetos: { porta: porta(), esp: ob('espinha', -0.75, 3.1, 1.5, { giro: 20 }) }, ...cam(0, 2.6, 8, 5.6, 1.4, 1.2) },
    batidas: [{ em: 'vazio', gesto: { brasa: 'mostra' }, move: { esp: vai(-0.7, 3.4, 0, 0.45) }, som: 'pop' }] },
  { fala: 'Na porta, deixou o ferreiro Bento, força cinquenta.',
    cena: { ...F, quem: { bento: { x: 0, z: 1.7 } }, pose: { bento: 'bracos-cruzados' }, rosto: { bento: 'emburrado' }, objetos: { porta: porta() }, ...cam(0, 1.7, -10, 5.8, 0.6, 1.35) },
    batidas: [{ em: 'cinquenta', som: 'batida', tremida: 0.3 }] },
  { fala: '"Quer passar? Então treina!", disse uma voz.',
    cena: { ...FT, quem: { tico: { x: -0.55, z: 6 }, mare: { x: 0.8, z: 4.2 } }, segura: { mare: 'lampiao' }, rosto: { tico: 'assustado', mare: 'convencido' }, ...cam(0, 5.2, -4, 6.4, 1.4, 1.15) },
    batidas: [{ em: 'Então', acao: { tico: 'pula' }, som: 'pulo' }] },
  { fala: 'Era a Dona Maré, a antiga faroleira, força nove.', cartao: { em: 'Dona', nome: 'DONA MARÉ', cargo: 'antiga faroleira', dura: 1.7 },
    cena: { ...FT, quem: { mare: { x: 0, z: 5 } }, segura: { mare: 'lampiao' }, rosto: { mare: 'confiante' }, ...cam(0, 5, 14, 5, 1.3, 1.1) },
    batidas: [{ em: 'nove', som: 'ding' }] },
  { fala: 'O Tico subiu o morro com uma âncora: doze vírgula oito!', forca: [['tico', '12,8', 'doze']],
    cena: { ...FT, quem: { tico: { x: -0.2, z: 5, ate: [0, 6.8] } }, rosto: { tico: 'focado' }, pose: { tico: 'puxando' }, objetos: { anc: { tipo: 'ancora', em: 'origem', com: 'tico', desloca: [0.1, -0.55], sobe: 0.85, giro: 10, escala: 1.25 } as never }, ...cam(0, 6, -16, 6.4, 0.9, 1.3) },
    batidas: [{ em: 'subiu', extra: { tico: 'suor' }, som: 'passos' }, { em: 'doze', fx: 'brilho:tico', som: 'ding' }] },
  { fala: 'Puxou um barco pela areia: vinte e cinco vírgula seis!', forca: [['tico', '25,6', 'vinte']],
    cena: { ...FP, quem: { tico: { x: -0.5, z: 6.2, ate: [-0.7, 7.4] } }, rosto: { tico: 'furioso' }, pose: { tico: 'punhos-cerrados' }, objetos: { barco: ob('barco', 0.6, 2.6, 0, { giro: -14 }), corda: linha('tico', 'objeto:barco', 0.03, 'corda-viva') }, ...cam(0, 5.8, 22, 8, 1.7, 1.2) },
    batidas: [{ em: 'Puxou', move: { barco: vai(0.3, 4, 0, 2.6) }, fx: 'poeira:barco', som: 'whoosh' }, { em: 'vinte', fx: 'brilho:tico', som: 'ding' }] },
  { fala: 'Aí desafiou o ferreiro no cabo de guerra.', dividida: { em: 'ferreiro', quem: ['tico', 'bento'], dura: 1.5 },
    cena: { ...FP, quem: { tico: { x: -1.5, z: 5 }, bento: { x: 1.5, z: 5 } }, pose: { tico: 'puxando', bento: 'puxando' }, rosto: { tico: 'determinado', bento: 'confiante' }, olha: { tico: 'bento', bento: 'tico' }, objetos: { corda: linha('tico', 'bento', 0.02, 'corda-viva') }, ...cam(0, 5, 0, 10, 1.6, 1.3) },
    batidas: [{ em: 'cabo', som: 'batida' }] },
  { fala: 'O Bento puxou, e o Tico saiu voando!',
    cena: { ...FP, quem: { tico: { x: -0.75, z: 5, nivel: 1.05, ate: [-0.35, 5], modo: 'desliza' }, bento: { x: 1.05, z: 4.9 } }, pose: { tico: 'nadando', bento: 'puxando' }, rosto: { tico: 'apavorado', bento: 'furioso' }, olha: { tico: 'bento', bento: 'tico' }, objetos: { corda: linha('tico', 'bento', 0, 'corda-viva') }, ...cam(0.1, 5, -20, 8, 1.4, 1.5) },
    batidas: [{ em: 'puxou', acao: { bento: 'puxa' }, som: 'whoosh' }, { em: 'voando', fx: 'velocidade:tico', tremida: 0.4, som: 'grito' }] },
  { fala: 'Mas não largou a corda.',
    cena: { ...FP, quem: { tico: { x: 0, z: 5.4 } }, pose: { tico: 'puxando' }, rosto: { tico: 'focado' }, objetos: { corda: linha('tico', [1.3, 1.15, 9.5], 0.02, 'corda-viva') }, ...cam(0, 5.4, 10, 4.1, 1.3, 1.15) },
    batidas: [{ em: 'largou', extra: { tico: 'veia' }, fx: 'poeira:tico', som: 'batida' }] },
  { fala: 'Uma hora depois, o ferreiro caiu sentado de cansaço.',
    cena: { ...FP, quem: { tico: { x: -0.95, z: 5 }, bento: { x: 1, z: 5 } }, pose: { tico: 'puxando' }, rosto: { tico: 'determinado', bento: 'exausto' }, objetos: { corda: linha('tico', [0.9, 0.35, 5.7], 0.25, 'corda-viva') }, ...cam(0.05, 5, 6, 7, 1.5, 1.15) },
    batidas: [{ em: 'caiu', acao: { bento: 'senta' }, fx: 'poeira:bento', som: 'queda', tremida: 0.35 }] },
  { fala: 'Cinquenta e um vírgula dois!', forca: [['tico', '51,2', 'Cinquenta']],
    cena: { ...FP, quem: { tico: { x: -0.6, z: 5.2 }, bento: { x: 0.95, z: 4.4 } }, rosto: { tico: 'feliz', bento: 'sorridente' }, pose: { tico: 'orgulhoso' }, ...cam(0.05, 5, -8, 6.2, 1.2, 1.3) },
    batidas: [{ em: 'Cinquenta', acao: { tico: 'comemora' }, fx: 'brilho:tico', som: ['ding', 'pulo'], tremida: 0.3 }] },
  { fala: 'Então, atrás da porta, alguém chorou.',
    cena: { ...FP, quem: { tico: { x: -0.55, z: 6 }, nina: { x: 0.55, z: 6.5 }, mare: { x: -1.5, z: 6.9 }, bento: { x: 1.6, z: 7.1 } }, rosto: { tico: 'chocado', nina: 'surpreso', mare: 'surpreso', bento: 'espantado' }, segura: { mare: 'lampiao' }, ...cam(0, 6.4, 180, 6, 1.6, 1.3, 46) },
    batidas: [{ em: 'chorou', som: 'wahwah', gesto: { nina: 'maos-na-cabeca' } }] },
  { fala: 'A porta era de ferro, e a chave estava com o capitão.',
    cena: { ...FP, quem: { tico: { x: -0.75, z: 1.3 }, brasa: { x: 0.6, z: 5 } }, pose: { tico: 'puxando', brasa: 'orgulhoso' }, rosto: { tico: 'desanimado', brasa: 'convencido' }, olha: { tico: 'marca:porta' }, objetos: { porta: porta(), chave: ob('chave', 0.62, 5.52, 0.62, { escala: 0.72, giro: 6 }) }, ...cam(0.1, 3.6, 6, 7.4, 1.5, 1.35) },
    batidas: [{ em: 'ferro', acao: { tico: 'puxa' }, som: 'batida' }, { em: 'chave', fx: 'brilho:chave', som: 'ding' }] },
  { fala: 'Arrombar a porta ou pegar a chave?', botoes: ['ARROMBAR A PORTA', 'PEGAR A CHAVE'],
    cena: { ...FP, quem: { tico: { x: 0, z: 3.4 } }, rosto: { tico: 'pensativo' }, objetos: { porta: ob('porta-espia', 1.2, 0.1) }, ...cam(0.1, 3.4, 0, 6.5, 1.5, 0.55) },
    batidas: [{ em: 'pegar', som: 'pop' }] },
  { fala: 'Comenta: a mais votada vira a parte quatro!',
    cena: { ...FP, quem: { tico: { x: 0, z: 3.4 } }, rosto: { tico: 'confiante' }, objetos: { porta: ob('porta-espia', 1.2, 0.1) }, ...cam(0.1, 3.4, 5, 6.2, 1.5, 0.58) },
    batidas: [{ em: 'Comenta', gesto: { tico: 'aponta' }, som: 'pop' }] },
];

export const PARTE: Parte = { parte: 3, elenco: { tico: TICO, nina: NINA, brasa: BRASA, bento: BENTO, mare: MARE, lia: LIA, tonho: TONHO, zeca: ZECA }, musica: ['comico', 'aventura', 'misterio'], forcaTico: '6,4', aberturas: { A, B }, corpo };
export const montar = (ab: Abertura) => montarParte(PARTE, ab);
export default montar('A').historia;
