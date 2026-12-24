# O pescador de força 0,1 · Parte 2: o monstro que procura

Arco e regras: `pescador-arco.md`. Sinais ✔ e ✘ iguais aos da parte 1. **Só produzir quando o dono mandar.**

- **Montagem:** abertura da opção vencedora (A **ou** B) + corpo comum. Nunca as duas.
- **Entra com:** Tico 0,4, segunda noite, no píer. **Sai com:** Tico 6,4, de manhã, peixe vivo e solto nas duas versões.
- **Número:** 0,4 → 3,2 (abertura) → 6,4 (corpo).
- **Fixo na tela:** número sobre cada personagem. Etiqueta "O PESCADOR DE FORÇA 0,1 · PARTE 2" nos primeiros 3 s.
- Usar `transicao: 'corte'`. Lugar: `porto`.

## Abertura A: venceu TREINAR NO LAGO
| # | Fala | Na tela | Peças |
|---|---|---|---|
| A1 | Vocês escolheram: treinar no lago! | O botão verde vencedor estoura e o Tico já está no ar, pulando do píer | ✔ `salta`, `respingo`, som `agua` · ✘ botão vencedor |
| A2 | O Tico soltou o peixe e mergulhou. | O peixe dourado nada na frente, Tico vai atrás de bochecha cheia | ✘ peixe dourado, cena debaixo d'água |
| A3 | O monstro estava logo ali, dormindo de olho aberto! | Olho amarelo do tamanho da tela; uma bolha de ronco sai do lado | ✔ `revelar`, `apavorado` · ✘ Bocarra |
| A4 | Ele nadou contra a corrente: zero vírgula oito! | Tico bate os braços sem sair do lugar, até avançar um palmo | ✔ `velocidade`, som `ding` · ✘ contador 0,4 → 0,8 |
| A5 | Arrastou uma âncora: um vírgula seis! | Âncora risca o fundo e levanta areia | ✔ `ancora` com `move`, `puxa`, `poeira` · ✘ contador 0,8 → 1,6 |
| A6 | Levantou a âncora na cabeça: três vírgula dois! | Tico treme inteiro com a âncora no alto | ✔ `treme`, `braco-levantado`, `ancora` · ✘ contador 1,6 → 3,2 |

## Abertura B: venceu COMER O PEIXE DOURADO
| # | Fala | Na tela | Peças |
|---|---|---|---|
| B1 | Vocês escolheram: comer o peixe dourado! | O botão amarelo estoura e o peixe já está entrando na boca do Tico | ✔ `crash-zoom`, som `mastiga` · ✘ botão vencedor, peixe |
| B2 | O Tico engoliu, e a força pulou para cem! | Barriga brilha; 0,4 cinza vira 100 laranja | ✔ `brilho`, `boquiaberto` · ✘ contador 0,4 → 100 |
| B3 | Um soco, e o lago abriu! | Tico soca a água e ela se abre em dois paredões | ✔ `bate`, `respingo`, tremida, som `boom` · ✘ lago aberto |
| B4 | Logo caiu para três vírgula dois. | Os paredões despencam sobre ele junto com o número | ✔ `gotas`, som `wahwah` · ✘ contador 100 → 3,2 |
| B5 | Da barriga, o peixe riu: "Eu disse na hora, não para sempre!" | Barriga do Tico balança a cada palavra; ele olha para baixo | ✔ `chocado`, `close-reacao`, som `risada` |
| B6 | O Tico arrotou, e o peixe pulou fora! | O peixe sai voando, inteiro e ofendido | ✔ `move` em arco, som `pop` · ✘ peixe |

## Corpo comum
| # | Fala | Na tela | Peças |
|---|---|---|---|
| 7 | Aí o monstro acordou de vez. | Os dois olhos se viram para o Tico; a água sobe | ✔ `tempestade`, música `tensao` · ✘ Bocarra |
| 8 | Bocarra, força mil! | Nome e 1.000 vermelho batem na tela | ✔ tremida, som `trovao` · ✘ cartão "BOCARRA, monstro do lago" |
| 9 | A boca dele abriu maior que uma casa! | Tela dividida: Tico 3,2 contra Bocarra 1.000; a boca cobre o céu | ✔ câmera baixa, `apavorado` · ✘ Bocarra, tela dividida |
| 10 | O Tico jogou a linha e laçou um dente. | A linha voa e dá duas voltas num dente | ✔ `joga`, `determinado` · ✘ vara e linha |
| 11 | O Bocarra disparou, e o Tico foi esquiando atrás! | Tico desliza em pé numa tábua, puxado pela linha | ✔ `seguir`, `velocidade`, `respingo`, música `aventura` |
| 12 | Ele não largou a linha: seis vírgula quatro! | Mãos vermelhas fechadas na linha; o número dobra e fica verde | ✔ `puxa`, `determinado`, som `ding` · ✘ contador 3,2 → 6,4 |
| 13 | Foi aí que ele viu uma coisa estranha. | Tico aperta os olhos, olhando para dentro da boca | ✔ `desconfiado`, música `misterio` |
| 14 | O barco dele estava na boca do monstro, inteirinho. | O barco amarelo do Tico descansa na língua, sem um arranhão | ✔ `barco`, `aproximar-lento` · ✘ boca do Bocarra |
| 15 | O Bocarra não queria comer ninguém. | Mais barcos inteiros atrás; o monstro fareja, sem morder | ✔ `barco`, `barco` · ✘ Bocarra |
| 16 | Ele estava procurando alguma coisa! | O monstro vira uma pedra com o focinho, olha embaixo e suspira | ✔ `pedra` com `move`, `surpreso` · ✘ Bocarra triste |
| 17 | O sol nasceu, e o monstro afundou. | Primeira luz no lago; os olhos somem na água | ✔ `manha`, `aberto`, música `calmo` |
| 18 | "Ele volta hoje à noite", avisou o peixe. | O peixe com a cabeça para fora d'água, sério | ✔ `nervoso` · ✘ peixe, cartão "MESTRE ESCAMA, peixe" |
| 19 | "E você me deve um favor." | Close no peixe; Tico engole em seco | ✔ `close-reacao`, `suor` · ✘ peixe |
| 20 | Na margem, o capitão escondia um balde cheio de peixe. | Capitão, 200 laranja, espia para os lados com o balde atrás das costas | ✔ `balde`, `maos-para-tras`, `desconfiado` |
| 21 | Para quem era aquela comida? | Close no balde; Tico coça a cabeça ao fundo | ✔ `coca-cabeca`, `interrogacao` |
| 22 | Contar para a vila ou seguir o capitão? | A tela escurece e entram os dois botões, um em cada opção falada | ✘ botões e escurecimento |
| 23 | Comenta: a mais votada vira a parte três! | Botões pulsam; Tico olha para a câmera | ✔ `olha: camera` · ✘ botões |

**Botões, da linha 22 até o fim (~6 s):** verde **CONTAR PARA A VILA** · amarelo **SEGUIR O CAPITÃO**. Atrás, o capitão continua se afastando com o balde.

## Peças que faltam (além das da parte 1)
1. Botão vencedor estourando na abertura (serve para as partes 2 a 6)
2. Boca do Bocarra por dentro, com barcos inteiros
3. Só na A: cena debaixo d'água. Só na B: lago aberto ao meio
