// A garrafa de 1886 (barca Paula): a mensagem em garrafa mais antiga do mundo, achada em 2018.
import { historia } from '../../molde/src/motor/historia';

export default historia({
  titulo: 'Garrafa 132',
  elenco: {
    marujo: { corpo: 'forte', roupa: 'marinheiro', chapeu: 'chapeu-marinheiro', barba: true },
    capitao: { corpo: 'idoso', roupa: 'marinheiro', chapeu: 'quepe', bigode: true, cabelo: 'curto-grisalho' },
    grumete: { corpo: 'magro-alto', roupa: 'camisa-amarela', chapeu: 'bone' },
    mulher: { corpo: 'adulto', roupa: 'vestido-florido', cabelo: 'rabo-de-cavalo' },
    amiga: { corpo: 'adulto', roupa: 'vestido-azul', cabelo: 'coque-preto' },
  },
  falas: [],
  musica: ['aventura', 'misterio', 'triunfo'],
  cenas: [
    { de: ['This', 1], lugar: 'porto', hora: 'manha', plano: 'medio', foco: 'marujo', objetos: { velho: { tipo: 'veleiro', em: 'veleiro' } },
      quem: { marujo: 'cais' }, segura: { marujo: 'garrafa' }, rosto: { marujo: 'determinado' }, olha: { marujo: 'camera' } },
    { de: 'You see', plano: 'medio', foco: 'capitao', quem: { capitao: 'cais', grumete: 'pier' }, rosto: { capitao: 'pensativo', grumete: 'atento' } },
    { de: 'So his', plano: 'medio', foco: 'grumete', quem: { grumete: 'cais' }, segura: { grumete: 'carta' }, rosto: { grumete: 'focado' } },
    { de: ['The note', 1], plano: 'medio', foco: 'capitao', quem: { capitao: 'cais' }, segura: { capitao: 'carta' }, rosto: { capitao: 'sereno' } },
    { de: 'The sailor', plano: 'medio', foco: 'marujo', quem: { marujo: 'ponta-pier' }, segura: { marujo: 'garrafa' }, rosto: { marujo: 'focado' } },
    { de: 'And then', hora: 'por-do-sol', plano: 'medio', foco: 'marujo', quem: { marujo: 'ponta-pier', capitao: 'cais' }, segura: { marujo: null }, rosto: { capitao: 'receoso' } },
    { de: ['The captain', 1], hora: 'noite', plano: 'aproximar-lento', foco: 'capitao', quem: { capitao: 'cais' }, rosto: { capitao: 'cansado' } },
    { de: 'Until', hora: 'manha', plano: 'medio', foco: 'mulher', objetos: { velho: { tipo: 'barco', em: 'barco' } }, quem: { mulher: ['esquerda', 'cais'], amiga: 'pier' }, segura: { mulher: 'garrafa' }, rosto: { mulher: 'atento' } },
    { de: ['Wait', 1], plano: 'medio', foco: 'amiga', quem: { amiga: 'esquerda' }, rosto: { amiga: 'confuso' }, olha: { amiga: 'camera' } },
    { de: 'Well', plano: 'medio', foco: 'mulher', quem: { mulher: 'cais' }, segura: { mulher: 'garrafa' }, rosto: { mulher: 'convencido' } },
    { de: 'She opens', plano: 'medio', foco: 'mulher', segura: { mulher: 'carta' }, rosto: { mulher: 'surpreso' } },
    { de: 'Then she', plano: 'medio', foco: 'amiga', quem: { amiga: 'esquerda' }, rosto: { amiga: 'espantado' } },
    { de: "It's the", plano: 'medio', foco: 'mulher', quem: { mulher: 'pier' }, quem: { amiga: 'esquerda' }, segura: { mulher: 'garrafa' }, rosto: { mulher: 'radiante', amiga: 'sorridente' } },
  ],
  batidas: [
    { em: ['This', 1], flash: true },
    { em: 'stuffs', acao: { grumete: 'entrega:capitao' }, som: 'papel' },
    { em: 'throws', acao: { marujo: 'joga' }, som: 'whoosh' },
    { em: ['sea', 2], som: 'agua', fx: 'respingo' },
    { em: ['woman', 2], som: 'passos' },
    { em: 'tight', som: 'pop' },
    { em: 'opens', som: 'pop', fx: 'brilho' },
    { em: 'answer', som: 'ding' },
  ],
});
