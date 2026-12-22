// Os 33 mineiros do Chile (2010): o bilhete que subiu pela sonda.
import { historia } from '../../molde/src/motor/historia';

export default historia({
  titulo: 'Mineiros do Chile',
  elenco: {
    luis: { corpo: 'adulto', roupa: 'mineiro', chapeu: 'capacete-mineiro', bigode: true },
    mario: { corpo: 'magro-alto', roupa: 'mineiro', chapeu: 'capacete-mineiro', cabelo: 'curto-ruivo' },
    pedro: { corpo: 'forte', roupa: 'mineiro', chapeu: 'capacete-mineiro', barba: true },
    m1: { corpo: 'gordo', roupa: 'mineiro', chapeu: 'capacete-mineiro' },
    m2: { corpo: 'crianca', roupa: 'mineiro', chapeu: 'capacete-mineiro', cabelo: 'curto-loiro' },
    m3: { corpo: 'magro-alto', roupa: 'mineiro', chapeu: 'capacete-mineiro', barba: true },
    resgate: { corpo: 'adulto', roupa: 'bombeiro', chapeu: 'capacete-bombeiro' },
    chefe: { corpo: 'idoso', roupa: 'terno-cinza', chapeu: 'capacete-obra', bigode: true },
  },
  falas: [],
  musica: ['tensao', 'misterio', 'triunfo'],
  cenas: [
    { de: ['Thirty', 1], lugar: 'mina', hora: 'tarde', plano: 'medio', foco: 'luis', objetos: { lamp: { tipo: 'lampiao', em: 'trilho' } },
      quem: { luis: 'entrada', mario: 'trilho', pedro: 'carrinho', m1: 'pedras', m2: 'esquerda', m3: 'direita' }, segura: { luis: 'lampiao' }, rosto: { luis: 'apavorado' }, olha: { luis: 'camera' } },
    { de: 'You see', plano: 'aberto', foco: 'marca:entrada', quem: { luis: 'centro', mario: 'esquerda', pedro: 'direita' }, rosto: { mario: 'chocado', pedro: 'assustado' } },
    { de: 'Luis and', plano: 'medio', foco: 'luis', quem: { luis: 'centro' }, pose: { luis: 'maos-na-cintura' }, rosto: { luis: 'determinado' } },
    { de: 'So they', plano: 'medio', foco: ['mario', 'pedro'], quem: { mario: 'esquerda', pedro: 'direita' }, segura: { mario: 'caneca' }, rosto: { mario: 'triste', pedro: 'desanimado' } },
    { de: 'Every hour', plano: 'medio', foco: 'mario', quem: { mario: 'centro', pedro: 'esquerda' }, rosto: { mario: 'choroso', pedro: 'desanimado' } },
    { de: 'Up top', hora: 'manha', plano: 'aberto', foco: ['resgate', 'chefe'], quem: { resgate: 'galpao', chefe: 'esquerda' }, rosto: { resgate: 'focado', chefe: 'nervoso' } },
    { de: 'Seventeen', hora: 'noite', plano: 'medio', foco: 'mario', quem: { mario: 'centro', pedro: 'esquerda', luis: 'direita' }, rosto: { mario: 'surpreso', pedro: 'espantado' } },
    { de: 'They tie', plano: 'medio', foco: 'luis', segura: { luis: 'carta' }, rosto: { luis: 'focado' } },
    { de: ['The drill', 2], hora: 'manha', plano: 'medio', foco: 'chefe', quem: { chefe: 'esquerda', resgate: 'direita' }, segura: { chefe: 'carta' }, rosto: { chefe: 'boquiaberto', resgate: 'surpreso' } },
    { de: 'Up on', plano: 'aberto', foco: ['resgate', 'chefe'], rosto: { resgate: 'gargalhada', chefe: 'choroso' } },
    { de: ['Wait', 2], plano: 'medio', foco: 'resgate', rosto: { resgate: 'confuso' }, olha: { resgate: 'camera' } },
    { de: 'Well', hora: 'noite', plano: 'medio', foco: 'luis', quem: { luis: 'centro', mario: 'esquerda', pedro: 'direita' }, segura: { luis: null }, rosto: { luis: 'confiante' } },
    { de: 'It took', hora: 'manha', plano: 'aberto', foco: ['luis', 'resgate'], quem: { luis: 'entrada', resgate: 'frente', mario: 'trilho', pedro: 'carrinho' }, rosto: { luis: 'sorridente' } },
    { de: ['The whole', 2], plano: 'medio', foco: ['luis', 'mario'], quem: { luis: 'centro', mario: 'esquerda', pedro: 'direita' }, rosto: { luis: 'radiante', mario: 'gargalhada', pedro: 'feliz' } },
  ],
  batidas: [
    { em: ['Thirty', 1], flash: true },
    { em: 'collapsed', fx: 'poeira', acao: { m2: 'cai' }, som: 'boom', tremida: 0.6 },
    { em: 'banging', som: 'batida', tremida: 0.3 },
    { em: ['note', 1], som: 'papel' },
    { em: 'alive', extra: { resgate: 'exclamacao' } },
    { em: 'capsule', som: 'ding' },
    { em: 'sunlight', acao: { luis: 'comemora', mario: 'comemora', pedro: 'comemora' }, som: 'risada' },
  ],
});
