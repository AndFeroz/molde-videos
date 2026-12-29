// HISTÓRIA EM BRANCO — copie com `npm run novo <nome>`. Consulte molde/CATALOGO.md para os nomes.
// Regras: tudo ancora em PALAVRAS do roteiro.txt; palavra repetida precisa do número: ["big", 2] (1 = primeira vez).
import { historia } from '../../molde/src/motor/historia';

export default historia({
  titulo: 'Título do vídeo',

  // personagem = combinação de dados (corpo + roupa + chapéu + cabelo + bigode/barba/óculos)
  elenco: {
    tom: { corpo: 'adulto', roupa: 'macacao-azul', chapeu: 'palha' },
  },

  // falas entre aspas do roteiro: quem fala mexe a boca só aqui
  falas: [
    // { de: "Are", ate: "crazy?", quem: 'vizinha' },
  ],

  // cada cena vai da sua palavra até a próxima cena. Omitidos: lugar/quem herdam; plano e hora são automáticos.
  cenas: [
    { de: 'He', lugar: 'campo', plano: 'gancho', foco: 'tom', quem: { tom: 'centro' }, rosto: { tom: 'neutro' } },
    // { de: 'You see', plano: 'aberto' },
    // { de: ['fire', 2], plano: 'close-reacao', foco: 'tom', rosto: { tom: 'feliz' } },
  ],

  // acontecimentos numa palavra: ação, gesto, rosto, olhar, efeito, flash, tremida, som
  batidas: [
    // { em: 'torch', acao: { tom: 'encosta-tocha:trigo' }, som: 'acende' },
    // { em: ['big', 1], fx: 'explosao', flash: true, tremida: 0.5, som: 'boom' },
  ],
});
