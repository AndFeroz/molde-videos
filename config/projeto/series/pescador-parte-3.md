# O pescador de força 0,1 · Parte 3: a porta do farol

Arco e regras: `pescador-arco.md`. Sinais ✔ e ✘ iguais aos da parte 1. **Só produzir quando o dono mandar.**

- **Montagem:** abertura da opção vencedora (A **ou** B) + corpo comum. Nunca as duas.
- **Entra com:** Tico 6,4, manhã do terceiro dia. **Sai com:** Tico 51,2, fim da tarde, na porta do farol, com Nina, Dona Maré e Bento.
- **Número:** 6,4 → 12,8 → 25,6 → 51,2 (tudo no corpo).
- **Fixo na tela:** número sobre cada personagem. Etiqueta "O PESCADOR DE FORÇA 0,1 · PARTE 3" nos primeiros 3 s.
- Usar `transicao: 'corte'`. Lugares: `praca` (A) ou `estrada` (B), depois o farol no `porto`.

## Abertura A: venceu CONTAR PARA A VILA
| # | Fala | Na tela | Peças |
|---|---|---|---|
| A1 | Vocês escolheram: contar para a vila! | O botão verde estoura e o Tico já está subindo no banco da praça | ✔ `praca`, `banco`, `salta` · ✘ botão vencedor |
| A2 | O Tico gritou: "O monstro está procurando alguma coisa!" | Tico de braços abertos; a praça inteira se vira | ✔ `abre-bracos`, `aberto` |
| A3 | Todo mundo riu do número dele. | Dedos apontam para o 6,4; gargalhada geral | ✔ `gargalhada`, `aponta`, som `risada` |
| A4 | Só a Nina parou para ouvir. | Nina, séria, no meio de quem ri | ✔ `atento`, `cesta-paes`, `aproximar-lento` |
| A5 | E ela viu o capitão saindo de fininho com o balde! | Nina aponta; ao fundo o capitão anda na ponta dos pés | ✔ `aponta`, `anda`, `balde` |
| A6 | Os dois foram atrás. | Nina e Tico correm agachados | ✔ `corre`, `seguir`, música `aventura` |

## Abertura B: venceu SEGUIR O CAPITÃO
| # | Fala | Na tela | Peças |
|---|---|---|---|
| B1 | Vocês escolheram: seguir o capitão! | O botão amarelo estoura; um barril com dois pés já anda pela estrada | ✔ `estrada`, `barril-aberto` com `move` · ✘ botão vencedor |
| B2 | O Tico foi atrás, escondido dentro de um barril. | A cabeça do Tico sobe, espia o capitão com o balde e desce | ✔ `barril-aberto`, `balde`, música `comico` |
| B3 | O barril rolou ladeira abaixo e bateu na Nina, a padeira! | O barril gira, pães voam para todo lado | ✔ `barril` com `move`, `estrelas`, `cesta-paes`, som `queda` |
| B4 | "Eu também quero saber para quem é esse peixe!" | Nina, com um pão na cabeça, aponta para o balde do capitão | ✔ `aponta`, `determinado` |
| B5 | Os dois foram atrás do capitão. | Nina e Tico correm agachados | ✔ `corre`, `seguir`, música `aventura` |

## Corpo comum
| # | Fala | Na tela | Peças |
|---|---|---|---|
| 7 | O capitão entrou no farol velho. | Farol apagado no alto do morro; a porta de ferro se fecha | ✔ `revelar`, som `porta` · ✘ farol |
| 8 | E saiu com o balde vazio! | Capitão vira o balde: cai uma espinha de peixe | ✔ `balde`, `derrama`, som `pop` |
| 9 | Na porta, deixou o ferreiro Bento, força cinquenta. | Bento de braços cruzados, 50 azul, tapa a porta inteira | ✔ `bracos-cruzados`, câmera baixa · ✘ farol |
| 10 | "Quer passar? Então treina!", disse uma voz. | Tico pula de susto; uma sombra com lampião atrás dele | ✔ `lampiao`, `assustado` |
| 11 | Era a Dona Maré, a antiga faroleira, força nove. | Senhora pequena, lampião na mão, 9 verde | ✔ `idoso`, `vestido-azul`, `coque`, `lampiao` · ✘ cartão "DONA MARÉ, faroleira" |
| 12 | O Tico subiu o morro com uma âncora: doze vírgula oito! | Passo a passo, âncora nas costas; o número dobra no topo | ✔ `ancora`, `anda`, `cansado`, som `ding` · ✘ contador 6,4 → 12,8 |
| 13 | Puxou um barco pela areia: vinte e cinco vírgula seis! | Sol baixando; o barco deixa um rastro comprido | ✔ `puxa`, `barco` com `move`, `poeira` · ✘ contador 12,8 → 25,6 |
| 14 | Aí desafiou o ferreiro no cabo de guerra. | Tela dividida: Tico 25,6 contra Bento 50 | ✔ `determinado`, `confiante` · ✘ corda, tela dividida |
| 15 | O Bento puxou, e o Tico saiu voando! | Tico vira bandeira na ponta da corda | ✔ `velocidade`, `apavorado`, som `whoosh` · ✘ corda |
| 16 | Mas não largou a corda. | Close nas mãos fechadas; Tico de cara na areia | ✔ `close-reacao`, `focado` · ✘ corda |
| 17 | Uma hora depois, o ferreiro caiu sentado de cansaço. | Sombras compridas; Bento desaba, Tico continua segurando | ✔ `por-do-sol`, `senta`, `exausto`, som `queda` |
| 18 | Cinquenta e um vírgula dois! | O número dobra, azul, maior que o do Bento, que sorri | ✔ `comemora`, `brilho` · ✘ contador 25,6 → 51,2 |
| 19 | Então, atrás da porta, alguém chorou. | Todos congelam e olham para a porta | ✔ `chocado`, música `misterio` · ✘ farol |
| 20 | A porta era de ferro, e a chave estava com o capitão. | Tico puxa a maçaneta; corte para a chave no pescoço do capitão | ✔ `puxa`, `desanimado` · ✘ chave |
| 21 | Arrombar a porta ou pegar a chave? | A tela escurece e entram os dois botões, um em cada opção falada | ✘ botões e escurecimento |
| 22 | Comenta: a mais votada vira a parte quatro! | Botões pulsam; Tico olha para a câmera | ✔ `olha: camera` · ✘ botões |

**Botões, da linha 21 até o fim (~6 s):** verde **ARROMBAR A PORTA** · amarelo **PEGAR A CHAVE**. Atrás, uma sombra pequena passa pela fresta da porta.

## Peças que faltam (além das anteriores)
1. Farol: torre por fora e porta de ferro
2. Corda (pode ser a linha de pesca mais grossa) e chave
