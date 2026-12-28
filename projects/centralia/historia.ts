// Centralia: o fogo de mina que queima desde 1962. Feita pela tabela.md (peças do Backfire: campo, tocha, incêndio de colina).
import { historia } from '../../molde/src/motor/historia';

const obj = <T extends string>(tipo: T, em: string, x: number, z: number, giro = 0) => ({ tipo, em, desloca: [x, z] as [number, number], giro });
const VILA = { barril: obj('barril', 'centro', 2.5, -2), caixa: obj('caixa', 'centro', 3.2, -1.7, 20), banco: obj('banco', 'centro', -3, -2.2, 20), cerca: obj('cerca', 'centro', 4.5, -5), feno: obj('fardo-feno', 'centro', -3.4, -5, 15) };
const MINA = { barril: obj('barril', 'frente', -1.9, -2.5), caixa: obj('caixa', 'frente', 2, -2.8, 25), saco: obj('saco', 'frente', 2.7, -2.2) };
const CAMPO = { cova: obj('buraco', 'beira-trigo', 0.2, 0.9), fogo: { tipo: 'chamas' as const, em: 'beira-trigo', desloca: [0.2, 1.0] as [number, number], giro: 0, escala: 0.6, sobe: -2 }, barril: obj('barril', 'beira-trigo', -0.95, 0.5), caixa: obj('caixa', 'beira-trigo', 0.95, 0.55, 20), lixo: obj('lixo', 'beira-trigo', 0.2, 0.9, 10) };

export default historia({
  titulo: 'The Town on Fire',
  elenco: {
    joe: { corpo: 'adulto', roupa: 'macacao-azul', chapeu: 'palha' },
    bomb: { corpo: 'forte', roupa: 'bombeiro', chapeu: 'capacete-bombeiro' },
    menino: { corpo: 'crianca', roupa: 'camiseta-verde', cabelo: 'espetado' },
    primo: { corpo: 'crianca', roupa: 'xadrez-azul', cabelo: 'curto-ruivo' },
    mae: { corpo: 'adulto', roupa: 'vestido-florido', cabelo: 'coque-preto' },
    oficial: { corpo: 'magro-alto', roupa: 'terno-prefeito', chapeu: 'cartola', bigode: true },
    velho: { corpo: 'idoso', roupa: 'xadrez-verde', chapeu: 'boina', barba: true },
    vizinha: { corpo: 'gordo', roupa: 'vestido-amarelo', cabelo: 'comprido-loiro' },
    vizinho: { corpo: 'magro-alto', roupa: 'camisa-azul', cabelo: 'curto-grisalho', oculos: true },
  },
  musica: ['tensao', 'misterio', 'triunfo'],
  cenas: [
    { de: ['A', 1], lugar: 'vila', hora: 'tarde', plano: 'medio', foco: ['velho', 'vizinha'], fx: ['fumaca:casa', 'fumaca:poco', 'brasas'], camera: { lado: 0, dist: 1.0, alt: 1.0, mira: 1.1 }, objetos: { buraco: { tipo: 'buraco', em: 'poco' }, f1: { tipo: 'chamas', em: 'poco' }, f2: obj('chamas', 'casa', -2.6, 2.5), f3: obj('chamas', 'casa', 2.6, 2.5), f4: obj('chamas', 'casa', 0, 4) }, quem: { velho: 'centro@1.1,0.8', vizinha: 'centro@-1.1,0.8' }, rosto: { velho: 'apavorado', vizinha: 'chocado' } },
    { de: 'You see', lugar: 'campo', hora: 'tarde', plano: 'medio', foco: 'joe', transicao: 'corte', camera: { lado: -20, dist: 1.5, alt: 0.9, mira: 0.7 }, objetos: CAMPO, quem: { joe: 'beira-trigo' }, segura: { joe: 'tocha' }, rosto: { joe: 'focado' }, olha: { joe: 'camera' } },
    { de: 'Firefighters', lugar: 'campo', hora: 'tarde', plano: 'medio', foco: ['bomb', 'joe'], transicao: 'corte', camera: { lado: 0, dist: 0.85, mira: 0.8 }, quem: { bomb: 'beira-esq', joe: 'beira-dir' }, segura: { joe: null }, rosto: { bomb: 'focado', joe: 'receoso' }, pose: { bomb: 'puxando' }, objetos: { jato: obj('jato-agua', 'beira-esq', 0, 0, 94) }, olha: { bomb: 'objeto:jato' } },
    { de: 'Then', lugar: 'mina', hora: 'tarde', plano: 'medio', foco: ['velho'], transicao: 'corte', fx: ['fumaca:entrada', 'brasas'], camera: { lado: -8, dist: 2.5, alt: 1.5, mira: 1.1 }, objetos: { ...MINA, m1: obj('chamas', 'entrada', 0, 1.5), m2: obj('chamas', 'frente', 1.3, -4) }, quem: { velho: 'frente' }, rosto: { velho: 'apavorado' } },
    { de: 'Smoke', lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['mae', 'velho'], transicao: 'corte', fx: ['fumaca:poco'], camera: { lado: -6, dist: 1.4, mira: 0.6 }, objetos: VILA, quem: { vizinha: 'centro@2.0,-3.2', vizinho: 'centro@-1.6,-3.4', mae: 'centro@-0.7,0.7', velho: 'centro@0.7,0.7' }, rosto: { vizinha: 'receoso', vizinho: 'receoso', mae: 'cansado', velho: 'cansado' } },
    { de: ['nineteen', 2], lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['menino', 'mae'], transicao: 'corte', camera: { lado: -4, dist: 1.4, mira: 0.6 }, quem: { menino: 'centro@-0.4,0.9', mae: 'centro@1.0,0.6' }, sai: ['velho'], rosto: { menino: 'contente', mae: 'contente' } },
    { de: 'drops', lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['menino'], transicao: 'corte', fx: ['fumaca:poco'], camera: { lado: -4, dist: 0.85, alt: 1.0, mira: 0.3 }, objetos: { buraco: { tipo: 'buraco', em: 'poco' } }, quem: { menino: { x: 0, z: 2.2, nivel: -0.42 }, mae: 'centro@1.6,-0.6' }, sai: ['velho', 'vizinha'], rosto: { menino: 'apavorado', mae: 'apavorado' }, pose: { menino: 'carrega-alto' } },
    { de: 'cousin', lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['primo', 'menino'], transicao: 'corte', camera: { lado: -4, dist: 0.9, alt: 1.0, mira: 0.4 }, objetos: { buraco: { tipo: 'buraco', em: 'poco' } }, quem: { primo: { x: 1.15, z: 2.3 }, menino: { x: 0.5, z: 2.2, nivel: -0.42 } }, sai: ['mae', 'velho', 'vizinha'], pose: { primo: 'puxando', menino: 'carrega-alto' }, olha: { primo: 'menino', menino: 'primo' }, rosto: { primo: 'apavorado', menino: 'apavorado' } },
    { de: 'pulls', lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['primo', 'menino'], transicao: 'corte', camera: { lado: -4, dist: 1.0, mira: 0.6 }, objetos: { buraco: { tipo: 'buraco', em: 'poco' } }, quem: { primo: { x: 0.8, z: 3.65 }, menino: { x: 0.4, z: 3.6 } }, pose: { primo: 'puxando' }, olha: { primo: 'menino', menino: 'primo' }, rosto: { primo: 'focado', menino: 'contente' } },
    { de: ['Wait', 1], lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['mae'], transicao: 'corte', camera: { lado: -4, dist: 1.3, mira: 0.6 }, quem: { mae: 'centro@2.0,0.7' }, sai: ['primo', 'menino'], rosto: { mae: 'confuso' } },
    { de: 'Well', lugar: 'mina', hora: 'tarde', plano: 'medio', foco: ['bomb'], transicao: 'corte', fx: ['fumaca:entrada'], camera: { lado: 60, dist: 1.5, alt: 1.2, mira: 0.7 }, pose: { bomb: 'puxando' }, objetos: { ...MINA, jato: obj('jato-agua', 'frente', 0, 0, -90), m3: obj('chamas', 'frente', -2.0, 0) }, quem: { bomb: 'frente' }, rosto: { bomb: 'cansado' } },
    { de: 'So', lugar: 'vila', hora: 'tarde', plano: 'medio', foco: ['oficial', 'velho'], transicao: 'corte', camera: { lado: -4, dist: 1.5, mira: 0.6 }, objetos: VILA, quem: { vizinha: 'centro@1.9,-2.4', vizinho: 'centro@-1.8,-2.8', mae: 'centro@0.1,-1.2', oficial: 'centro@-0.7,0.7', velho: 'centro@0.8,0.7' }, segura: { oficial: 'saco' }, rosto: { vizinha: 'triste', vizinho: 'desanimado', mae: 'triste', oficial: 'sereno', velho: 'triste' } },
    { de: 'Today', lugar: 'vila', hora: 'por-do-sol', plano: 'medio', foco: ['velho'], transicao: 'corte', fx: ['fumaca:casa', 'fumaca:poco'], camera: { lado: -4, dist: 1.3, mira: 0.8 }, objetos: { ...VILA, f8: obj('chamas', 'casa', -2.6, 2.5), f9: obj('chamas', 'casa', 2.6, 2.5) }, quem: { velho: 'centro@0.3,0.2' }, sai: ['oficial', 'mae', 'vizinha', 'vizinho'], rosto: { velho: 'triste' } },
    { de: 'Honestly', lugar: 'vila', hora: 'por-do-sol', plano: 'medio', foco: ['joe'], transicao: 'corte', fx: ['fumaca:casa', 'fumaca:poco', 'brasas'], camera: { lado: 6, dist: 1.2, mira: 0.8 }, objetos: { b1: { tipo: 'buraco', em: 'poco' }, c1: { tipo: 'chamas', em: 'poco', escala: 0.6 }, b2: obj('buraco', 'centro', -1.6, 0.4), c2: obj('chamas', 'centro', -1.6, 0.4) }, quem: { joe: 'centro@0.6,1.2' }, sai: ['velho'], rosto: { joe: 'entediado' } },
  ],
  batidas: [
    { em: ['burn', 1], acao: { joe: 'encosta-tocha:beira-trigo' }, move: { fogo: { sobe: 0, dur: 0.5, arco: 0 } } },
    { em: 'pour', som: 'agua', gesto: { bomb: 'derrama' }, fx: 'respingo:bomb' },
    { em: 'cough', rosto: { mae: 'careta', velho: 'careta' } },
    { em: 'drops', som: 'queda' },
    { em: 'pulls', som: 'grito' },
    { em: 'pays', acao: { oficial: 'entrega:velho' }, som: 'moeda' },
    
  ],
});
