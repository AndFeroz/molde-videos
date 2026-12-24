// CATÁLOGO DO MUNDO (dono: motor/mundo). Dados puros (sem three/DOM): rodam no Node.
// As chaves viram nomes da história (NomeHora / NomeObjeto / NomeLugar).
import { HORAS } from './horas';
import { OBJETOS } from './objetos';
import { campo } from './lugares/campo';
import { vila } from './lugares/vila';
import { praca } from './lugares/praca';
import { beco } from './lugares/beco';
import { mercado } from './lugares/mercado';
import { rua } from './lugares/rua';
import { porto } from './lugares/porto';
import { mina } from './lugares/mina';
import { estrada } from './lugares/estrada';
import { navio } from './lugares/navio';
import { interiorCasa } from './lugares/interior-casa';
import { farolDentro } from './lugares/farol-dentro';
import { bocaBocarra, farolFora, fundoLago, quartoCapitao } from './lugares/pescador';
import type { LugarMundo } from './lugares/base';

export { HORAS, OBJETOS };
export type { LugarMundo };

export const LUGARES = {
  campo, vila, 'interior-casa': interiorCasa, praca, mercado, beco, rua, porto, mina, estrada, navio, 'farol-dentro': farolDentro, 'farol-fora': farolFora, 'fundo-lago': fundoLago, 'boca-bocarra': bocaBocarra, 'quarto-capitao': quartoCapitao,
} satisfies Record<string, LugarMundo>;

export type NomeHora = keyof typeof HORAS;
export type NomeObjeto = keyof typeof OBJETOS;
export type NomeLugar = keyof typeof LUGARES;
