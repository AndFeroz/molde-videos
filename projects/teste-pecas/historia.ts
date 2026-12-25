import { historia } from '../../molde/src/motor/historia';
export default historia({
  titulo: 'Teste pecas',
  elenco: {
    ana: { corpo: 'adulto', roupa: 'casaco-marrom', cabelo: 'coque-preto' },
    ned: { corpo: 'forte', roupa: 'xadrez-vermelho', chapeu: 'bone', bigode: true },
  },
  musica: ['comico', 'comico', 'comico'],
  cenas: [
    { de: 'Shop', isolada: true, lugar: 'vila', hora: 'manha', plano: 'medio', foco: ['ana', 'ned'], transicao: 'corte', camera: { lado: -4, dist: 1.4, mira: 0.8 }, objetos: { b: { tipo: 'balcao', em: 'centro', desloca: [0, 0.9] }, p: { tipo: 'papel', em: 'centro', desloca: [0.1, 0.95], sobe: 1.07 } }, quem: { ana: 'centro@-0.6,-0.2', ned: 'centro@0.6,-0.2' } },
    { de: 'Cat', isolada: true, lugar: 'interior-casa', hora: 'manha', plano: 'medio', foco: ['ana', 'objeto:g'], transicao: 'corte', camera: { lado: -4, dist: 2.4, mira: 0.5 }, objetos: { g: { tipo: 'gato-dormindo', em: 'centro', desloca: [0, 0.4] } }, sai: ['ned'], quem: { ana: 'centro@-0.7,1.2' } },
    { de: 'Ballot', isolada: true, lugar: 'praca', hora: 'manha', plano: 'medio', foco: ['ana', 'ned', 'objeto:u'], transicao: 'corte', camera: { lado: -4, dist: 1.5, mira: 0.6 }, objetos: { m: { tipo: 'mesa', em: 'centro', desloca: [0, 0.7] }, u: { tipo: 'urna', em: 'centro', desloca: [-0.3, 0.7], sobe: 0.76 }, c: { tipo: 'gato-prefeito', em: 'centro', desloca: [0.5, 0.7], sobe: 0.76 } }, quem: { ana: 'centro@-0.9,-0.5', ned: 'centro@0.9,-0.5' } },
    { de: 'Camera', isolada: true, lugar: 'praca', hora: 'manha', plano: 'medio', foco: ['ana', 'ned'], transicao: 'corte', camera: { lado: -4, dist: 1.4, mira: 0.7 }, segura: { ana: 'camera-foto' }, quem: { ana: 'centro@-0.6,0.5', ned: 'centro@0.6,0.5' } },
  ],
  batidas: [
    { em: 'Camera', gesto: { ana: 'tira-foto' } },
    { em: 'Laughing', pose: { ned: 'dobrado' }, gesto: { ana: 'gargalha' } },
  ],
});
