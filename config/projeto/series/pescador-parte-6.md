# O pescador de força 0,1 · Parte 6: a linha (final)

Arco e regras: `pescador-arco.md`. Sinais ✔ e ✘ iguais aos da parte 1. **Só produzir quando o dono mandar.**

- **Montagem:** abertura da opção vencedora (A **ou** B) + corpo comum. Nunca as duas.
- **Entra com:** Tico 819,2, no píer, linha presa ao barco na boca do Bocarra. **Termina com:** a vila inteira na mesma linha, 1.638,4, e o Bolota em casa.
- **Número:** 819,2 → 1.638,4 (corpo). Bolota: 0,1 → 0,2.
- **Fixo na tela:** número sobre cada personagem. Etiqueta "O PESCADOR DE FORÇA 0,1 · FINAL" nos primeiros 3 s.
- Usar `transicao: 'corte'`. Lugares: `porto`; `praca` e `vila` nas duas últimas cenas. **Sem botões e sem votação.**

## Abertura A: venceu CHAMAR A VILA
| # | Fala | Na tela | Peças |
|---|---|---|---|
| A1 | Vocês escolheram: chamar a vila! | O botão verde estoura; Tico já está sendo arrastado pelo píer | ✔ `noite`, `puxa`, `velocidade` · ✘ botão vencedor, linha |
| A2 | O Tico gritou: "Sozinho eu não consigo!" | Close molhado, olhando para trás | ✔ `close-reacao`, `gotas`, som `grito` |
| A3 | O píer quebrou, e ele caiu na água sem largar a linha. | As tábuas cedem; só as mãos com a linha ficam para fora | ✔ `respingo`, som `agua` · ✘ píer que quebra |
| A4 | Aí a Nina agarrou a outra ponta! | Nina se joga no cais e fecha as mãos na linha | ✔ `corre`, `puxa`, `determinado` · ✘ linha |

## Abertura B: venceu PULAR NA BOCA
| # | Fala | Na tela | Peças |
|---|---|---|---|
| B1 | Vocês escolheram: pular na boca do monstro! | O botão amarelo estoura; Tico já corre pelo píer que se desfaz | ✔ `noite`, `corre`, `velocidade` · ✘ botão vencedor, píer que quebra |
| B2 | O Tico amarrou a linha na cintura e pulou! | Salto em câmera baixa por cima da água | ✔ `salta`, `determinado`, som `pulo` · ✘ linha |
| B3 | A boca fechou, e tudo ficou escuro. | Tela preta por um instante; só o 819,2 aceso | ✔ som `boom` · ✘ boca do Bocarra |
| B4 | Lá fora, a Nina agarrou a outra ponta! | Nina se joga no cais e fecha as mãos na linha | ✔ `corre`, `puxa`, `determinado` · ✘ linha |

## Corpo comum
| # | Fala | Na tela | Peças |
|---|---|---|---|
| 7 | Atrás dela veio o Bento, a Dona Maré e a vila inteira. | Cada um que segura acende seu número: 5, 50, 9 e muitos outros | ✔ `puxa`, `seguir`, música `aventura` · ✘ linha |
| 8 | Até o gato mordeu a linha! | Pipoca, 0,3, se mexe por alguém pela primeira vez | ✔ `gato`, `crash-zoom`, som `pop` · ✘ gato puxando |
| 9 | Ninguém perguntou o número de ninguém. | Mãos lado a lado na mesma linha, de todas as cores de número | ✔ `close-reacao`, `focado` · ✘ linha |
| 10 | Todo mundo puxou junto: mil seiscentos e trinta e oito vírgula quatro! | Os números correm pela linha e viram um só, enorme, acima do 1.000 | ✔ `brilho`, tremida, som `boom` · ✘ números que se juntam, contador 819,2 → 1.638,4 |
| 11 | O Bocarra saiu da água de boca aberta. | O monstro inteiro pela primeira vez; Tico de pé na frente do barco, encharcado | ✔ `revelar`, `respingo` · ✘ Bocarra inteiro |
| 12 | Dentro dela estavam o barco, o capitão e o Bolota. | Capitão abraçado no banco do barco; Bolota ainda preso na rede | ✔ `barco`, `apavorado` · ✘ rede, Bolota |
| 13 | O Tico podia acabar com o monstro. | Punho fechado; o monstro fecha os olhos com medo | ✔ `punhos-cerrados`, música `tensao` · ✘ Bocarra |
| 14 | Mas rasgou a rede e soltou o Bolota. | O punho abre e puxa a rede; o filhote pula fora | ✔ `puxa`, `sereno` · ✘ rede, Bolota |
| 15 | O Bocarra abraçou o filho e ficou quietinho. | Os dois encostam a testa; a chuva para | ✔ `aproximar-lento`, música `calmo` · ✘ Bocarra, Bolota |
| 16 | Depois cuspiu todos os barcos, inteirinhos! | Os barcos caem na água um por um | ✔ `manha`, `barco` com `move`, `respingo`, som `pop` |
| 17 | E o capitão junto, coberto de baba! | Capitão pousa sentado no cais, 0,05 na careca | ✔ `cai`, `nojo`, som `queda` |
| 18 | Agora ele lava os barcos da vila, todo santo dia. | Capitão esfrega um casco; Pipoca vigia, de quepe | ✔ `balde`, `agachado`, `gato` · ✘ quepe no gato |
| 19 | O peixe dourado apareceu: "Favor pago." | O peixe salta ao lado do Tico | ✔ `move` em arco · ✘ peixe |
| 20 | "Qual é a sua força?", perguntou o Tico. | O ??? em cima do peixe pisca | ✔ `medio`, `interrogacao` · ✘ peixe |
| 21 | "Sei lá, parei de contar." | O ??? some com um pop; o peixe mergulha | ✔ som `pop`, `sorridente` · ✘ peixe |
| 22 | Hoje, naquela vila, até quem tem zero vírgula um é ouvido. | Praça cheia; um menino com 0,1 fala e todos escutam, Tico na primeira fila | ✔ `praca`, `crianca`, `atento`, música `triunfo` |
| 23 | E o Bolota carregou um balde: zero vírgula dois! | Mesmo plano do balde da parte 1, agora com o Bolota; Tico comemora | ✔ `vila`, `balde`, `poco`, `comemora`, som `ding` · ✘ Bolota, contador 0,1 → 0,2 |

**Final:** corta depois da última palavra, com o 0,2 na tela. Sem botões, sem convite para comentar, sem "FOLLOW FOR MORE".

**Cuidado de montagem:** na A, o Tico cai na água perto da boca; na B, está dentro dela. Na linha 11 as duas versões chegam ao mesmo quadro: a boca se abre e ele está de pé junto do barco. Na A, mostrar o Tico sendo puxado pela linha até o barco no fim da linha 10.

## Peças que faltam (além das anteriores)
1. Bocarra de corpo inteiro, abraçando o filhote
2. Números que correm pela linha e se juntam
3. Pipoca puxando a linha e usando o quepe
