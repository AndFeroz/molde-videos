// Centralia: o fogo de mina que queima desde 1962. Feita pela tabela.md (peças do Backfire: campo, tocha, incêndio de colina).
import { historia } from '../../molde/src/motor/historia';

const obj = <T extends string>(tipo: T, em: string, x: number, z: number, giro = 0) => ({ tipo, em, desloca: [x, z] as [number, number], giro });
const VILA = { barril: obj('barril', 'centro', 2.5, -2), caixa: obj('caixa', 'centro', 3.2, -1.7, 20), banco: obj('banco', 'centro', -3, -2.2, 20), cerca: obj('cerca', 'centro', 4.5, -5), feno: obj('fardo-feno', 'centro', -3.4, -5, 15) };
const MINA = { barril: obj('barril', 'frente', -1.9, -2.5), caixa: obj('caixa', 'frente', 2, -2.8, 25), saco: obj('saco', 'frente', 2.7, -2.2) };
const CAMPO = { barril: obj('barril', 'beira-trigo', -0.95, 0.5), caixa: obj('caixa', 'beira-trigo', 0.95, 0.55, 20), saco: obj('saco', 'beira-trigo', 0.3, 0.9, 10) };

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
  fogos: {
    grande: { nasce: { marca: 'colina', antes: 20 }, escala: 8, vento: [0, 0.6], apaga: 'You' },
    lixo: { nasce: { tocha: 'joe' }, escala: 1.6, faixa: { ate: 8, em: 6 }, vento: [0, -0.4] },
    grande2: { nasce: { marca: 'colina', em: 'Honestly', antes: 3 }, escala: 5, vento: [0, 0.6] },
  },
  cenas: [
    { de: ['A', 1], lugar: 'campo', hora: 'tarde', plano: 'aberto', foco: 'marca:colina', camera: { lado: 12, dist: 13.5, alt: 17, mira: 1.5 }, quem: { velho: 'povo-1' }, rosto: { velho: 'apavorado' } },
    { de: 'You see', lugar: 'campo', hora: 'tarde', plano: 'medio', foco: 'joe', transicao: 'corte', camera: { lado: -20, dist: 1.5, alt: 0.9, mira: 0.7 }, objetos: CAMPO, quem: { joe: 'beira-trigo' }, segura: { joe: 'tocha' }, rosto: { joe: 'focado' }, olha: { joe: 'camera' } },
    { de: 'Firefighters', lugar: 'campo', hora: 'tarde', plano: 'medio', foco: ['bomb', 'joe'], transicao: 'corte', camera: { lado: 15, dist: 1.1, mira: 0.8 }, quem: { bomb: 'beira-dir', joe: 'beira-esq' }, segura: { bomb: 'mangueira', joe: null }, rosto: { bomb: 'focado', joe: 'receoso' }, olha: { bomb: 'camera' } },
    { de: 'Then', lugar: 'mina', hora: 'tarde', plano: 'medio', foco: ['velho'], transicao: 'corte', fx: ['fumaca:entrada', 'brasas'], camera: { lado: -8, dist: 2.5, alt: 1.5, mira: 1.1 }, objetos: MINA, quem: { velho: 'frente' }, rosto: { velho: 'apavorado' } },
    { de: 'Smoke', lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['mae', 'velho'], transicao: 'corte', fx: ['fumaca:poco'], camera: { lado: -6, dist: 1.4, mira: 0.6 }, objetos: VILA, quem: { vizinha: 'centro@2.0,-3.2', vizinho: 'centro@-1.6,-3.4', mae: 'centro@-0.7,0.7', velho: 'centro@0.7,0.7' }, rosto: { vizinha: 'receoso', vizinho: 'receoso', mae: 'cansado', velho: 'cansado' } },
    { de: ['nineteen', 2], lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['menino', 'mae'], transicao: 'corte', camera: { lado: -4, dist: 1.4, mira: 0.6 }, quem: { menino: 'centro@-0.4,0.9', mae: 'centro@1.0,0.6' }, sai: ['velho'], rosto: { menino: 'contente', mae: 'contente' } },
    { de: 'drops', lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['menino', 'mae', 'objeto:buraco'], transicao: 'corte', fx: ['fumaca:poco'], camera: { lado: -4, dist: 1.3, mira: 0.5 }, objetos: { ...VILA, buraco: { tipo: 'barril-aberto', em: 'poco' } }, quem: { menino: 'poco', mae: 'centro@1.0,0.6' }, sai: ['velho'], rosto: { menino: 'apavorado', mae: 'apavorado' } },
    { de: 'cousin', lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['primo', 'menino'], transicao: 'corte', fx: ['fumaca:poco'], camera: { lado: -4, dist: 1.1, mira: 0.5 }, objetos: { ...VILA, buraco: { tipo: 'barril-aberto', em: 'poco' } }, quem: { vizinha: 'centro@1.35,-2.6', vizinho: 'centro@-1.2,-2.7', primo: 'centro@1.0,0.2', menino: 'poco' }, rosto: { vizinha: 'espantado', vizinho: 'chocado', primo: 'apavorado', menino: 'apavorado' } },
    { de: ['Wait', 1], lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['mae'], transicao: 'corte', camera: { lado: -4, dist: 1.3, mira: 0.6 }, quem: { mae: 'centro@0,0.7' }, sai: ['primo', 'menino'], rosto: { mae: 'confuso' } },
    { de: 'Well', lugar: 'mina', hora: 'tarde', plano: 'medio', foco: ['bomb'], transicao: 'corte', fx: ['fumaca:entrada'], camera: { lado: 8, dist: 2.4, alt: 1.3, mira: 1.1 }, objetos: MINA, quem: { bomb: 'frente' }, segura: { bomb: 'mangueira' }, rosto: { bomb: 'cansado' } },
    { de: 'So', lugar: 'vila', hora: 'tarde', plano: 'medio', foco: ['oficial', 'velho'], transicao: 'corte', camera: { lado: -4, dist: 1.5, mira: 0.6 }, objetos: VILA, quem: { vizinha: 'centro@1.9,-2.4', vizinho: 'centro@-1.8,-2.8', mae: 'centro@0.1,-1.2', oficial: 'centro@-0.7,0.7', velho: 'centro@0.8,0.7' }, segura: { oficial: 'carta' }, rosto: { vizinha: 'triste', vizinho: 'desanimado', mae: 'triste', oficial: 'sereno', velho: 'triste' } },
    { de: 'Today', lugar: 'vila', hora: 'por-do-sol', plano: 'medio', foco: ['velho'], transicao: 'corte', fx: ['fumaca:casa'], camera: { lado: -4, dist: 1.0, mira: 0.7 }, objetos: VILA, quem: { velho: 'centro@0.3,0.2' }, sai: ['oficial', 'mae', 'vizinha', 'vizinho'], rosto: { velho: 'triste' } },
    { de: 'Honestly', lugar: 'campo', hora: 'por-do-sol', plano: 'aberto', foco: 'marca:colina', transicao: 'corte', camera: { lado: 12, dist: 13.5, alt: 17, mira: 1.5 }, quem: { joe: 'povo-1' }, rosto: { joe: 'entediado' } },
  ],
  batidas: [
    { em: ['burn', 1], acao: { joe: 'encosta-tocha:mato' } },
    { em: 'pour', som: 'agua', gesto: { bomb: 'derrama' }, fx: 'respingo:bomb' },
    { em: 'cough', rosto: { mae: 'careta' } },
    { em: 'drops', som: 'queda' },
    { em: 'pulls', acao: { primo: 'puxa:menino' }, som: 'grito' },
    { em: 'pays', acao: { oficial: 'entrega:velho' }, som: 'moeda' },
    
  ],
});
