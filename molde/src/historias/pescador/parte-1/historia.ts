// O PESCADOR DE FORÇA 0,1 · PARTE 1. Roteiro e plano de cenas: config/projeto/series/pescador-parte-1.md (23 linhas = 23 cenas).
// Gerar (só quando o dono mandar): npm run voz pescador-parte-1 → validar → stills → final. O projeto é projects/pescador-parte-1.
import { historia } from '../../../motor/historia';
import { BENTO, BRASA, NINA, TICO } from '../elenco';
import { cam } from '../serie';

const corte = { transicao: 'corte', rostoFixo: true } as const;

export default historia({
  titulo: 'O pescador de força 0,1 - parte 1',
  idioma: 'pt', voz: { nome: 'pm_alex', velocidade: 1.0 },
  elenco: { tico: TICO, nina: NINA, bento: BENTO, brasa: BRASA },
  musica: ['tensao', 'aventura', 'misterio'],

  falas: [
    { de: 'Até o meu gato', ate: 'mais forte que você', quem: 'brasa' },
    { de: 'O monstro volta', ate: 'isca é você', quem: 'brasa' },
  ],

  interface: {
    serie: { nome: 'O PESCADOR DE FORÇA 0,1', parte: 1 },
    contador: { quem: 'tico', titulo: 'FORÇA DO TICO' },
    forcas: {
      tico: [{ em: ['dois', 1], valor: '0,2' }, { em: 'quatro', valor: '0,4' }, { em: 'cem', valor: '100', por: 1.2 }],
      'objeto:peixe': [{ em: ['peixe dourado', 1], valor: '???' }],
    },
    cartoes: [
      { em: 'E o Tico', nome: 'TICO', cargo: 'pescador' },
      { em: 'A padeira', nome: 'NINA', cargo: 'padeira' },
      { em: 'O ferreiro', nome: 'BENTO', cargo: 'ferreiro' },
      { em: 'E o capitão', nome: 'CAPITÃO BRASA', cargo: 'chefe da vila' },
      { em: 'Já o monstro', nome: 'BOCARRA', cargo: 'monstro do lago' },
    ],
    dividida: [{ em: 'meu gato', quem: ['objeto:pipoca', 'tico'], dura: 2.2 }],
    botoes: { em: 'Treinar no lago', opcoes: ['TREINAR NO LAGO', 'COMER O PEIXE DOURADO'] },
  },

  cenas: [
    // 1. gancho: o barco já está entre os dentes do Bocarra e o Tico cai sentado de susto
    { de: 'Um monstro', ...corte, lugar: 'porto', hora: 'tarde', plano: 'medio', foco: 'tico', quem: { tico: { x: -0.62, z: -22.6 } }, rosto: { tico: 'apavorado' }, olha: { tico: 'camera' },
      objetos: {
        bocarra: { tipo: 'bocarra-aberta', em: 'origem', desloca: [0, -33], nivel: -3.2, forca: '1.000' },
        barco: { tipo: 'barco', em: 'origem', desloca: [0.6, -28.6], nivel: 0.1, giro: 30, escala: 1.25 },
      }, ...cam(0, -31, 0, 14, 1.8, 2.45, 46) },
    // 2. close encharcado, ainda no chão
    { de: 'E o Tico', ...corte, plano: 'medio', hora: 'tarde', foco: 'tico', rosto: { tico: 'triste' }, olha: { tico: 'camera' }, ...cam(-0.62, -22.6, -10, 3.4, 1.45, 0.75) },
    // 3. a vila e os números
    { de: 'Nesta vila', ...corte, isolada: true, lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['tico', 'nina', 'brasa', 'bento'], quem: { tico: 'frente', nina: 'frente', brasa: 'frente', bento: 'frente' },
      segura: { nina: 'cesta-paes', bento: 'martelo' }, rosto: { tico: 'receoso', nina: 'sorridente', brasa: 'convencido', bento: 'neutro' }, camera: { lado: 6, dist: 0.98, alt: -0.5, mira: 0.7 } },
    { de: 'A padeira', ...corte, plano: 'medio', hora: 'manha', foco: 'nina', sai: ['tico', 'brasa', 'bento'], quem: { nina: 'esquerda' }, rosto: { nina: 'feliz' }, olha: { nina: 'camera' }, camera: { lado: 14, dist: 1.2, mira: 0.25 } },
    { de: 'O ferreiro', ...corte, plano: 'medio', hora: 'manha', foco: ['bento', 'objeto:bigorna'], sai: ['nina'], quem: { bento: 'direita' }, segura: { bento: 'martelo' }, rosto: { bento: 'determinado' },
      objetos: { bigorna: { tipo: 'bigorna', em: 'direita', desloca: [-1.15, 0.45], giro: 20 } }, camera: { lado: -4, dist: 1.25, mira: 0.3 } },
    { de: 'E o capitão', ...corte, plano: 'aproximar-lento', hora: 'manha', foco: 'brasa', sai: ['bento'], quem: { brasa: 'centro' }, pose: { brasa: 'orgulhoso' }, rosto: { brasa: 'convencido' }, camera: { lado: 24, dist: 1.2, alt: -0.6, mira: 0.3 } },
    // 7. o monstro na tempestade
    { de: 'Já o monstro', ...corte, lugar: 'porto', hora: 'tempestade', plano: 'medio', foco: 'marca:ponta-pier', fx: ['chuva'],
      objetos: { bocarra2: { tipo: 'bocarra', em: 'ponta-pier', desloca: [0, -10], sobe: -4.2, forca: '1.000' } }, camera: { lado: 5, dist: 1.8, mira: 1.6 } },
    // 8 a 10. o capitão e o gato
    { de: 'O capitão riu', ...corte, lugar: 'vila', hora: 'tarde', plano: 'medio', foco: ['brasa', 'tico'], quem: { brasa: 'centro', tico: 'centro' }, pose: { brasa: 'relaxado' }, rosto: { brasa: 'gargalhada', tico: 'envergonhado' }, segura: { tico: null },
      objetos: { pipoca: { tipo: 'gato', em: 'centro', desloca: [-1.5, 0.7], giro: 10, forca: '0,3' } }, camera: { lado: 8, dist: 1.25, mira: 0.35 } },
    { de: 'Até o meu', ...corte, plano: 'medio', hora: 'tarde', foco: 'brasa', rosto: { brasa: 'debochado', tico: 'chocado' }, olha: { tico: 'camera', brasa: 'camera' }, camera: { lado: 8, dist: 1.2, mira: 0.3 } },
    { de: 'O monstro volta', ...corte, plano: 'medio', hora: 'tarde', foco: ['tico', 'brasa'], tira: ['pipoca'], rosto: { brasa: 'malicioso', tico: 'apavorado' }, olha: { brasa: 'tico', tico: 'camera' }, camera: { lado: -16, dist: 1.1, mira: 0.35 } },
    // 11 a 14. treino
    { de: 'O Tico correu', ...corte, plano: 'seguir', hora: 'tarde', foco: 'tico', sai: ['brasa'], quem: { tico: ['centro', 'estrada', 'corre'] }, rosto: { tico: 'determinado' }, camera: { lado: 30, dist: 1.1, mira: 0.2 } },
    { de: 'Carregou baldes', ...corte, plano: 'medio', hora: 'tarde', foco: 'tico', quem: { tico: 'poco' }, segura: { tico: 'balde' }, rosto: { tico: 'focado' }, olha: { tico: 'camera' }, camera: { lado: -20, dist: 1.4, mira: 0.3 } },
    { de: 'Puxou a carroça', ...corte, plano: 'medio', hora: 'por-do-sol', foco: 'tico', quem: { tico: { x: 3.4, z: 4.4, ate: [3.5, 5.6] } }, segura: { tico: null }, pose: { tico: 'maos-para-tras' }, rosto: { tico: 'determinado' },
      objetos: { carrinho: { tipo: 'carroca', em: 'origem', desloca: [3.7, 2.2], giro: 4 } }, ...cam(3.55, 4.6, -24, 7, 1.7, 1.3) },
    { de: 'Agora ele', ...corte, plano: 'medio', hora: 'manha', foco: ['tico', 'objeto:pipoca2'], tira: ['carrinho'], quem: { tico: 'centro' }, pose: { tico: 'parado' }, rosto: { tico: 'feliz' }, olha: { tico: 'camera' },
      objetos: { pipoca2: { tipo: 'gato', em: 'centro', desloca: [1.35, 0.5], giro: -10, forca: '0,3' } }, camera: { lado: 5, dist: 1.25, mira: 0.35 } },
    // 15 a 23. noite no píer
    { de: 'Mas, na segunda', ...corte, lugar: 'porto', hora: 'noite', plano: 'medio', foco: ['tico', 'objeto:peixe'], fx: ['vaga_lumes'], quem: { tico: 'beira' }, rosto: { tico: 'surpreso' }, olha: { tico: 'marca:pesca' },
      objetos: { peixe: { tipo: 'peixe-dourado', em: 'ponta-pier', desloca: [-3.7, 0.6], sobe: 1.75, giro: 40 } }, camera: { lado: 14, dist: 1.2, alt: 1.1, mira: 0.2 } },
    { de: 'O Tico jogou', ...corte, plano: 'medio', hora: 'noite', foco: ['tico', 'objeto:peixe'], segura: { tico: 'vara-pesca' }, rosto: { tico: 'determinado' }, olha: { tico: 'marca:pesca' }, camera: { lado: 6, dist: 1.5, mira: 0.2 } },
    { de: 'Saiu um peixe', ...corte, plano: 'medio', hora: 'noite', foco: 'tico', quem: { tico: { x: 0.55, z: -23.8 } }, segura: { tico: null }, rosto: { tico: 'boquiaberto' }, olha: { tico: 'marca:pesca' }, ...cam(-0.12, -23.6, 14, 6, 1.55, 1.25) },
    { de: 'Me come', ...corte, plano: 'medio', hora: 'noite', foco: ['tico', 'objeto:peixe'], rosto: { tico: 'chocado' }, olha: { tico: 'camera' }, ...cam(-0.15, -23.6, 8, 5.8, 1.5, 1.2) },
    { de: 'Mas o monstro', ...corte, plano: 'close-reacao', hora: 'noite', foco: 'tico', rosto: { tico: 'nervoso' }, camera: { lado: 16, dist: 1.25, mira: 0.12 } },
    { de: 'Ou me solta', ...corte, plano: 'medio', hora: 'noite', foco: 'tico', rosto: { tico: 'pensativo' }, ...cam(-0.15, -23.6, -10, 5.9, 1.5, 1.2) },
    { de: 'Atrás do Tico', ...corte, plano: 'medio', hora: 'noite', foco: 'tico', rosto: { tico: 'pensativo' }, olha: { tico: 'camera' }, tira: ['peixe'],
      objetos: { olhos: { tipo: 'bocarra', em: 'origem', desloca: [0.3, -34], nivel: -8.6, forca: '1.000' } }, ...cam(0.45, -23.8, 3, 6, 1.6, 1.75) },
    { de: 'Treinar no lago', ...corte, plano: 'medio', hora: 'noite', foco: 'tico', rosto: { tico: 'nervoso' }, ...cam(0.45, -23.8, 0, 6.5, 1.5, 0.55) },
    { de: 'Comenta', ...corte, plano: 'medio', hora: 'noite', foco: 'tico', rosto: { tico: 'nervoso' }, olha: { tico: 'camera' }, ...cam(0.45, -23.8, 4, 6.2, 1.5, 0.58) },
  ],

  batidas: [
    { em: 'monstro acabou', acao: { tico: 'senta' }, fx: 'respingo:barco', tremida: 0.6, som: ['boom', 'agua'], evento: 'o barco entre os dentes, Tico cai sentado' },
    { em: 'engolir', move: { barco: { para: 'origem', desloca: [0.55, -29.4], nivel: 0.3, dur: 0.3, arco: 0.25 } }, extra: { tico: 'gotas' }, fx: 'respingo:barco', tremida: 0.5, som: 'mastiga' },
    { em: ['do Tico', 1], move: { barco: { para: 'origem', desloca: [0.2, -33.4], nivel: 0.5, dur: 0.3, arco: 0 } }, vira: { bocarra: 'bocarra' }, fx: 'respingo:bocarra', som: 'agua' },
    { em: 'só tem', extra: { tico: 'gotas' }, som: 'pop' },
    { em: 'cinco', gesto: { nina: 'acena-esq' }, som: 'pop' },
    { em: 'cinquenta', acao: { bento: 'martela:bigorna' }, fx: 'faiscas:objeto:bigorna', som: 'batida' },
    { em: 'duzentos', tremida: 0.25, som: 'batida' },
    { em: 'monstro do lago', move: { bocarra2: { desloca: [0, -10], sobe: -0.8, dur: 1.0 } }, tremida: 0.4, som: 'trovao' },
    { em: 'riu', gesto: { brasa: 'aponta:tico' }, som: 'risada' },
    { em: 'três noites', gesto: { brasa: 'sacode-punho' }, som: 'trovao' },
    { em: 'a isca', gesto: { tico: 'recua' }, tremida: 0.3 },
    { em: 'correu', fx: 'velocidade:tico', som: 'whoosh' },
    { em: ['dois', 1], fx: 'brilho:tico', som: 'ding' },
    { em: 'Puxou a', move: { carrinho: { para: 'origem', desloca: [3.75, 3.4], dur: 2 } }, fx: 'poeira:tico', som: 'whoosh' },
    { em: 'quatro', fx: 'brilho:tico', som: 'ding' },
    { em: 'ganhava', acao: { tico: 'comemora' }, som: 'pulo' },
    { em: 'brilhar', fx: 'brilho:objeto:peixe', som: 'ding' },
    { em: 'e puxou', segura: { tico: 'vara-dobrada' }, fx: 'respingo:marca:pesca', som: 'agua' },
    { em: ['peixe dourado', 1], move: { peixe: { para: 'origem', desloca: [-0.85, -23.2], nivel: 0.95, dur: 0.6, arco: 1.3 } }, fx: 'respingo:marca:pesca', som: 'agua' },
    { em: 'cem', som: 'moeda' },
    { em: 'sentir', extra: { tico: 'suor' } },
    { em: 'do lado dele', olha: { tico: 'marca:pesca' } },
    { em: 'olhos enormes', move: { olhos: { para: 'origem', desloca: [0.3, -34], nivel: -3.6, dur: 0.7, arco: 0 } }, tremida: 0.45, som: 'boom' },
    { em: 'comer o', olha: { tico: 'camera' }, som: 'pop' },
  ],
});
