// O PESCADOR DE FORÇA 0,1 · PARTE 5: o número de mentira. Roteiro e regras: config/projeto/series/pescador-parte-5.md.
// Abertura A (venceu DEVOLVER AGORA) = projects/pescador-parte-5-a · B (venceu MOSTRAR PARA A VILA) = projects/pescador-parte-5-b.
import { BRASA, BRASA_CARECA, LIA, NINA, TICO, TONHO, ZECA } from '../elenco';
import { cam, linha, montarParte, ob, vai, type Abertura, type Linha, type Parte } from '../serie';

const P = { lugar: 'porto', hora: 'noite' } as const, V = { lugar: 'vila', hora: 'noite' } as const, T = { lugar: 'porto', hora: 'tempestade', fx: ['chuva'] as 'chuva'[] } as const;
/** Bolota levado por alguém que anda (com = quem) */
const comBolota = (dz: number, giro: number) => ({ tipo: 'bolota', em: 'origem', com: 'tico', desloca: [0, dz], sobe: 0.78, giro, escala: 0.62, forca: '0,1' }) as never;
const preso = (x: number, z: number, y: number, escala = 0.7) => ({ bolota: ob('bolota', x, z, y + 0.05, { escala: escala * 0.95, forca: '0,1' }), rede: ob('rede-cheia', x, z, y, { escala }) });
// o barco do capitão: x 6,5 · z −31 (fora do píer); pés de quem vai dentro a −0,75 m
const BX = 6.5, BZ = -31;

const rede: Linha = { fala: 'Só que uma rede caiu do alto e levou o Bolota!',
  cena: { ...P, quem: { tico: { x: -0.45, z: -23.6 }, nina: { x: 0.9, z: -21 }, lia: { x: -1.2, z: -20.2 } }, rosto: { tico: 'chocado', nina: 'espantado', lia: 'espantado' }, segura: { nina: 'lampiao' }, objetos: { bolota: ob('bolota', -0.45, -24.15, 0.78, { escala: 0.66, forca: '0,1', giro: 180 }), rede: ob('rede-cheia', 0.2, -24.2, 3.6, { escala: 0.8 }) }, ...cam(0, -23.8, 184, 6, 1.4, 1.5) },
  batidas: [{ em: 'caiu', move: { rede: [vai(-0.45, -24.15, 0.7, 0.25), vai(0.75, -24.3, 1.85, 0.8, 0, 0.7)], bolota: vai(0.75, -24.3, 1.9, 0.8, 0, 0.7) }, som: 'whoosh', tremida: 0.4, gesto: { tico: 'abre-bracos' } }, { em: 'levou', som: 'grito' }] };

const A: Linha[] = [
  { fala: 'Vocês escolheram: devolver o Bolota!', vencedor: { opcao: 'DEVOLVER AGORA', cor: 'verde', estoura: 'devolver' },
    cena: { ...P, quem: { tico: { x: 0.2, z: -5, ate: [0.1, -8.8], modo: 'corre' } }, pose: { tico: 'no-colo' }, rosto: { tico: 'determinado' }, objetos: { bolota: comBolota(-0.5, 180) }, ...cam(0.1, -8, 184, 5.6, 1.2, 1.25) },
    batidas: [{ em: 'devolver', fx: 'velocidade:tico', som: ['pop', 'passos'] }] },
  { fala: 'O Tico correu até a ponta do píer.',
    cena: { ...P, quem: { tico: { x: -0.3, z: -18, ate: [-0.3, -22.4], modo: 'corre' } }, pose: { tico: 'no-colo' }, rosto: { tico: 'determinado' }, objetos: { bocarra: ob('bocarra', 0.4, -34, -5.6, { forca: '1.000' }) }, ...cam(0, -31, 0, 16, 2, 2.1, 44) },
    batidas: [{ em: 'correu', move: { bocarra: vai(0.4, -33, -3.6, 1.6) }, fx: 'respingo:bocarra', som: 'passos' }] },
  { fala: '"Bocarra, achei o seu filho!"', diz: 'tico',
    cena: { ...P, quem: { tico: { x: 0, z: -23.8 } }, pose: { tico: 'carrega-alto' }, rosto: { tico: 'confiante' }, objetos: { bolota: ob('bolota', 0, -23.85, 2.02, { escala: 0.75, giro: 180, forca: '0,1' }) }, ...cam(0, -23.8, 188, 6.6, 1.2, 1.6) },
    batidas: [{ em: 'achei', som: 'ding', fx: 'brilho:bolota' }] },
  { fala: 'O monstro parou, e a vila inteira veio olhar.',
    cena: { ...P, quem: { tico: { x: 0, z: -23 }, nina: { x: -0.95, z: -20.8 }, tonho: { x: 0.95, z: -20.6 }, lia: { x: -0.3, z: -19 }, zeca: { x: 1.5, z: -18.8 } }, pose: { tico: 'no-colo' }, segura: { nina: 'lampiao', tonho: 'lampiao', lia: 'lampiao' }, rosto: { tico: 'confiante', nina: 'surpreso', tonho: 'espantado', lia: 'surpreso', zeca: 'espantado' }, objetos: { bolota: ob('bolota', 0, -23.5, 0.78, { escala: 0.62, giro: 180, forca: '0,1' }) }, ...cam(0, -21.8, 184, 8, 2.2, 1.2) },
    batidas: [{ em: 'vila', som: 'passos' }] },
  rede,
];

const B: Linha[] = [
  { fala: 'Vocês escolheram: mostrar para a vila!', vencedor: { opcao: 'MOSTRAR PARA A VILA', cor: 'amarelo', estoura: 'mostrar' },
    cena: { ...V, quem: { tico: { x: 0, z: 4.6, nivel: 0.48 } }, pose: { tico: 'no-colo' }, rosto: { tico: 'determinado' }, objetos: { banco: ob('banco', 0, 4.6), bolota: ob('bolota', 0, 5.1, 1.26, { escala: 0.62, forca: '0,1' }) }, ...cam(0, 4.6, -10, 6.4, 1.3, 1.5) },
    batidas: [{ em: 'mostrar', som: ['pop', 'pulo'], tremida: 0.25 }] },
  { fala: '"O monstro só quer o filho dele!"', diz: 'tico',
    cena: { ...V, quem: { tico: { x: 0, z: 4.6 }, nina: { x: -1.25, z: 4 }, tonho: { x: 1.3, z: 4 } }, pose: { tico: 'carrega-alto' }, segura: { nina: 'lampiao', tonho: 'lampiao' }, rosto: { tico: 'bravo', nina: 'atento', tonho: 'surpreso' }, objetos: { bolota: ob('bolota', 0, 4.65, 2.02, { escala: 0.75, forca: '0,1' }) }, ...cam(0, 4.6, 4, 7, 1.3, 1.55) },
    batidas: [{ em: 'filho', fx: 'brilho:bolota', som: 'ding' }] },
  { fala: 'Dessa vez, ninguém riu.',
    cena: { ...V, quem: { lia: { x: -1, z: 4.6 }, zeca: { x: 0, z: 4.3 }, tonho: { x: 1, z: 4.6 } }, pose: { lia: 'maos-juntas', zeca: 'ombros-caidos', tonho: 'maos-juntas' }, rosto: { lia: 'magoado', zeca: 'triste', tonho: 'triste' }, ...cam(0, 4.5, 0, 6.8, 1.6, 1.25) },
    batidas: [{ em: 'ninguém', som: 'vento' }] },
  { fala: 'A vila inteira correu com ele até o píer.',
    cena: { ...P, quem: { tico: { x: 0, z: -14, ate: [0, -18], modo: 'corre' }, nina: { x: -1.1, z: -12.6, ate: [-1.1, -16.4], modo: 'corre' }, tonho: { x: 1.1, z: -12.3, ate: [1.1, -16.1], modo: 'corre' }, lia: { x: 0.1, z: -11, ate: [0.1, -14.8], modo: 'corre' } }, pose: { tico: 'no-colo' }, segura: { nina: 'lampiao', tonho: 'lampiao' }, rosto: { tico: 'determinado', nina: 'determinado', tonho: 'determinado', lia: 'determinado' }, objetos: { bolota: comBolota(-0.5, 180) }, ...cam(0, -17, 184, 7.6, 1.9, 1.15) },
    batidas: [{ em: 'correu', fx: 'velocidade:tico', som: 'passos' }] },
  rede,
];

const corpo: Linha[] = [
  { fala: 'Era o capitão, fugindo de barco!',
    cena: { ...P, quem: { brasa: { x: BX - 0.9, z: BZ, nivel: -0.75, ate: [BX - 0.2, BZ], modo: 'desliza' } }, pose: { brasa: 'puxando' }, rosto: { brasa: 'malicioso' }, objetos: { barco: { tipo: 'barco-azul', em: 'origem', com: 'brasa', desloca: [0.45, 0], sobe: 1.85, giro: 90 } as never, bolota: { tipo: 'bolota', em: 'origem', com: 'brasa', desloca: [1.25, 0], sobe: 2.4, escala: 0.62, forca: '0,1' } as never, rede: { tipo: 'rede-cheia', em: 'origem', com: 'brasa', desloca: [1.25, 0], sobe: 2.35, escala: 0.68 } as never }, ...cam(BX, BZ, 6, 7.2, 0.8, 0.5) },
    batidas: [{ em: 'fugindo', fx: 'respingo:barco', som: 'agua' }, { em: 'barco', som: 'risada' }] },
  { fala: 'O Tico jogou a linha e fisgou o barco.',
    cena: { ...P, quem: { tico: { x: 0.2, z: -24.8 } }, pose: { tico: 'puxando' }, rosto: { tico: 'determinado' }, objetos: { barco: ob('barco-azul', -0.35, -29.2, -1.15, { giro: 12 }), fio: linha('tico', [-0.15, -0.35, -27.4], 0.12) }, ...cam(0, -26.8, 192, 6.8, 1.9, 0.55) },
    batidas: [{ em: 'jogou', acao: { tico: 'joga' }, som: 'whoosh' }, { em: 'fisgou', fx: 'faiscas:barco', som: 'batida', tremida: 0.3 }] },
  { fala: 'Puxou contra o vento: quatrocentos e nove vírgula seis!', forca: [['tico', '409,6', 'quatrocentos']],
    cena: { ...T, quem: { tico: { x: 0, z: -24.4 } }, pose: { tico: 'puxando' }, rosto: { tico: 'furioso' }, objetos: { fio: linha('tico', [0.9, 0.9, -28.6], 0) }, ...cam(0, -24.4, 176, 5.4, 1, 1.25) },
    batidas: [{ em: 'vento', fx: 'velocidade:tico', som: 'vento' }, { em: 'quatrocentos', fx: 'brilho:tico', som: 'ding', tremida: 0.3 }] },
  { fala: 'O vento ficou mais forte e arrancou o quepe do capitão.',
    cena: { ...T, quem: { careca: { x: BX, z: BZ, nivel: -0.75 } }, rosto: { careca: 'apavorado' }, objetos: { barco: ob('barco-azul', BX, BZ, -1.15, { giro: 80 }), quepe: ob('quepe-200', BX, BZ + 0.05, 0.86, { forca: '200' }) }, ...cam(BX, BZ, 8, 5.6, 0.9, 0.75) },
    batidas: [{ em: 'arrancou', move: { quepe: vai(BX - 0.75, BZ + 0.6, 1.75, 0.7, 0.3) }, gesto: { careca: 'maos-na-cabeca' }, fx: 'velocidade:careca', som: 'vento' }] },
  { fala: 'E o número duzentos voou junto!',
    cena: { ...T, objetos: { quepe: ob('quepe-200', 0.7, -30, 1.4, { giro: -30, escala: 1.7, forca: '200' }) }, ...cam(0, -30, 0, 6.6, 1.4, 2.3) },
    batidas: [{ em: 'duzentos', move: { quepe: vai(-0.35, -29.5, 2, 1.4, 0.5) }, som: 'whoosh' }] },
  { fala: 'Era de mentira, pregado no chapéu!',
    cena: { ...T, objetos: { quepe: ob('quepe-200', 0, -24, 0.9, { giro: -6, escala: 2.2 }) }, ...cam(0, -24, 0, 4.4, 2.2, 1.75) },
    batidas: [{ em: 'mentira', som: 'pop', tremida: 0.4, fx: 'brilho:quepe' }, { em: 'pregado', som: 'batida' }] },
  { fala: 'A força de verdade dele era zero vírgula zero cinco.', forca: [['careca', '0,05', ['zero', 1]]],
    cena: { ...T, quem: { careca: { x: BX, z: BZ, nivel: -0.75 } }, pose: { careca: 'encolhido' }, rosto: { careca: 'envergonhado' }, objetos: { barco: ob('barco-azul', BX, BZ, -1.15, { giro: 80 }) }, ...cam(BX, BZ, -8, 5, 0.9, 0.65) },
    batidas: [{ em: 'verdade', fx: 'brilho:careca' }, { em: ['zero', 1], som: 'wahwah' }] },
  { fala: 'Até o gato dele é mais forte que ele!', dividida: { em: 'gato', quem: ['objeto:pipoca', 'careca'], dura: 1.8 },
    cena: { ...T, quem: { careca: { x: BX - 0.5, z: BZ, nivel: -0.75 } }, rosto: { careca: 'chocado' }, objetos: { barco: ob('barco-azul', BX, BZ, -1.15, { giro: 85 }), pipoca: ob('gato', BX + 0.85, BZ, -0.7, { giro: 0, forca: '0,3' }) }, ...cam(BX, BZ, 0, 5.8, 0.9, 0.6) },
    batidas: [{ em: 'gato', som: 'risada' }] },
  { fala: 'Aí a água abriu embaixo do barco.',
    cena: { ...T, quem: { careca: { x: BX, z: BZ, nivel: -0.75 } }, rosto: { careca: 'apavorado' }, objetos: { barco: ob('barco-azul', BX, BZ, -1.1, { giro: 50 }), roda: ob('redemoinho', BX, BZ, -1.1), ...preso(BX + 0.65, BZ + 0.55, -0.7, 0.62) }, ...cam(BX, BZ, 0, 6.2, 5.6, -0.7, 46) },
    batidas: [{ em: 'abriu', som: 'boom', tremida: 0.7 }] },
  { fala: 'O Bocarra tentou pegar o filho e abocanhou o barco inteiro!',
    cena: { ...T, quem: { careca: { x: -0.15, z: -30.4, nivel: 0.05 } }, rosto: { careca: 'apavorado' }, objetos: { bocarra: ob('bocarra-aberta', 0, -34, -3.4, { forca: '1.000' }), barco: ob('barco-azul', 0, -30.6, -0.4, { giro: 14 }), ...preso(0.35, -29.3, 0.05, 0.62) }, ...cam(0, -32, 0, 13, 2, 1.9, 50) },
    batidas: [{ em: 'abocanhou', fx: ['respingo:bocarra', 'respingo:barco'], som: ['boom', 'agua'], tremida: 0.8 }] },
  { fala: 'O Tico fincou o pé e segurou a linha sozinho.',
    cena: { ...T, quem: { tico: { x: 0, z: -24.2 } }, pose: { tico: 'puxando' }, rosto: { tico: 'focado' }, objetos: { fio: linha('tico', [-0.7, 1.1, -28.4], 0) }, ...cam(0, -24.2, 172, 5.2, 0.5, 1.1) },
    batidas: [{ em: 'fincou', fx: ['poeira:tico', 'faiscas:tico'], tremida: 0.4, som: 'batida' }, { em: 'sozinho', extra: { tico: 'veia' } }] },
  { fala: 'Oitocentos e dezenove vírgula dois!', forca: [['tico', '819,2', 'Oitocentos']],
    cena: { ...T, quem: { tico: { x: 0, z: -24 }, nina: { x: -1.15, z: -20.6 }, tonho: { x: 1.15, z: -20.4 }, lia: { x: 0.35, z: -18.6 } }, pose: { tico: 'puxando' }, rosto: { tico: 'furioso', nina: 'espantado', tonho: 'espantado', lia: 'espantado' }, objetos: { fio: linha('tico', [0.6, 1, -28.2], 0) }, ...cam(0, -23.6, 184, 6.4, 1.3, 1.3) },
    batidas: [{ em: 'Oitocentos', fx: 'brilho:tico', som: 'ding', tremida: 0.5 }] },
  { fala: 'Mas o monstro ainda tem mil.',
    cena: { ...T, quem: { tico: { x: -0.7, z: -22.4 } }, pose: { tico: 'puxando' }, rosto: { tico: 'nervoso' }, olha: { tico: 'objeto:barco' }, objetos: { bocarra: ob('bocarra-aberta', 0.2, -33.5, -3.3, { forca: '1.000' }), barco: ob('barco-azul', 0.4, -30, -0.35, { giro: 14 }), fio: linha('tico', 'objeto:barco', 0.02) }, ...cam(0, -31, 0, 14, 2.2, 2.4, 47) },
    batidas: [{ em: 'mil', som: 'trovao', tremida: 0.6 }] },
  { fala: 'E o píer começou a quebrar.',
    cena: { ...T, quem: { tico: { x: 0, z: -17.2 } }, rosto: { tico: 'apavorado' }, pose: { tico: 'pernas-abertas' }, objetos: { quebra: ob('pier-quebrado', 0, -24, 0) }, ...cam(0, -17.8, 14, 6.6, 3.8, 0.9) },
    batidas: [{ em: 'quebrar', fx: ['poeira:tico'], gesto: { tico: 'recua' }, som: ['batida', 'queda'], tremida: 0.7 }] },
  { fala: 'Chamar a vila ou pular na boca do monstro?', botoes: ['CHAMAR A VILA', 'PULAR NA BOCA'],
    cena: { ...T, quem: { tico: { x: 0, z: -16.9 } }, pose: { tico: 'puxando' }, rosto: { tico: 'nervoso' }, objetos: { quebra: ob('pier-quebrado', 0, -24, 0), bocarra: ob('bocarra-aberta', 0.3, -29.5, -4.8) }, ...cam(0.1, -16.9, 0, 6.5, 1.5, 0.55) },
    batidas: [{ em: 'pular', som: 'pop' }] },
  { fala: 'Comenta: a mais votada vira a parte seis, o final!',
    cena: { ...T, quem: { tico: { x: 0, z: -16.9 } }, pose: { tico: 'puxando' }, rosto: { tico: 'determinado' }, objetos: { quebra: ob('pier-quebrado', 0, -24, 0), bocarra: ob('bocarra-aberta', 0.3, -29.5, -4.8) }, ...cam(0.1, -16.9, 4, 6.2, 1.5, 0.58) },
    batidas: [{ em: 'Comenta', som: 'pop' }, { em: 'final', som: 'trovao', tremida: 0.4 }] },
];

export const PARTE: Parte = { parte: 5, elenco: { tico: TICO, brasa: BRASA, careca: { ...BRASA_CARECA, forca: undefined }, nina: NINA, lia: LIA, tonho: TONHO, zeca: ZECA }, musica: ['tensao', 'comico', 'tensao'], forcaTico: '204,8', aberturas: { A, B }, corpo };
export const montar = (ab: Abertura) => montarParte(PARTE, ab);
export default montar('A').historia;
