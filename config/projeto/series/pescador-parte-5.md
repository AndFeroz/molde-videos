# O pescador de força 0,1 · Parte 5: o número de mentira

Arco e regras: `pescador-arco.md`. Sinais ✔ e ✘ iguais aos da parte 1. **Só produzir quando o dono mandar.**

- **Montagem:** abertura da opção vencedora (A **ou** B) + corpo comum. Nunca as duas.
- **Entra com:** Tico 204,8, terceira noite, com o Bolota no colo. **Sai com:** Tico 819,2, no píer com a vila atrás dele, segurando a linha presa ao barco que está na boca do Bocarra (com o capitão e o Bolota).
- **Número:** 204,8 → 409,6 → 819,2 (tudo no corpo). Capitão: 200 → 0,05.
- **Fixo na tela:** número sobre cada personagem. Etiqueta "O PESCADOR DE FORÇA 0,1 · PARTE 5" nos primeiros 3 s.
- Usar `transicao: 'corte'`. Lugares: `porto`; na B, começa na `praca`.

## Abertura A: venceu DEVOLVER AGORA
| # | Fala | Na tela | Peças |
|---|---|---|---|
| A1 | Vocês escolheram: devolver o Bolota! | O botão verde estoura e o Tico já corre com o filhote no colo | ✔ `corre`, `seguir`, `noite` · ✘ botão vencedor, Bolota |
| A2 | O Tico correu até a ponta do píer. | Tábuas balançam; os olhos do Bocarra crescem na frente | ✔ `porto`, `corre`, som `passos` · ✘ Bocarra |
| A3 | "Bocarra, achei o seu filho!" | Tico levanta o Bolota para o monstro | ✔ `braco-levantado`, `aberto` · ✘ Bolota |
| A4 | O monstro parou, e a vila inteira veio olhar. | Silêncio; lampiões chegam pelo cais | ✔ `lampiao`, `surpreso`, música `calmo` |
| A5 | Só que uma rede caiu do alto e levou o Bolota! | A rede desce e puxa o filhote para fora do quadro | ✔ `chicote`, `chocado`, som `whoosh` · ✘ rede |

## Abertura B: venceu MOSTRAR PARA A VILA
| # | Fala | Na tela | Peças |
|---|---|---|---|
| B1 | Vocês escolheram: mostrar para a vila! | O botão amarelo estoura e o Tico já pula no banco da praça | ✔ `praca`, `banco`, `salta`, `noite` · ✘ botão vencedor |
| B2 | "O monstro só quer o filho dele!" | Tico levanta o Bolota; luz dos lampiões nos dois | ✔ `braco-levantado`, `lampiao` · ✘ Bolota |
| B3 | Dessa vez, ninguém riu. | As mesmas caras que riram antes, agora sérias | ✔ `envergonhado`, `aproximar-lento` |
| B4 | A vila inteira correu com ele até o píer. | Todos correm com lampiões; os olhos do Bocarra esperam | ✔ `porto`, `corre`, `seguir` · ✘ Bocarra |
| B5 | Só que uma rede caiu do alto e levou o Bolota! | A rede desce e puxa o filhote para fora do quadro | ✔ `chicote`, `chocado`, som `whoosh` · ✘ rede |

## Corpo comum
| # | Fala | Na tela | Peças |
|---|---|---|---|
| 7 | Era o capitão, fugindo de barco! | Capitão rema com a rede aos pés; Bolota chora dentro | ✔ `barco` com `move`, `malicioso` · ✘ rede, Bolota |
| 8 | O Tico jogou a linha e fisgou o barco. | O anzol crava na madeira; a linha estica | ✔ `joga`, som `batida` · ✘ vara e linha |
| 9 | Puxou contra o vento: quatrocentos e nove vírgula seis! | Chuva de lado; o barco para e anda para trás; o número dobra | ✔ `tempestade`, `chuva`, `puxa`, som `vento` · ✘ contador 204,8 → 409,6 |
| 10 | O vento ficou mais forte e arrancou o quepe do capitão. | Capitão tenta segurar; o quepe escapa dos dedos | ✔ `quepe`, `apavorado`, som `vento` · ✘ quepe solto |
| 11 | E o número duzentos voou junto! | O 200 laranja sai girando, preso no quepe | ✔ `seguir` · ✘ número preso ao quepe |
| 12 | Era de mentira, pregado no chapéu! | Close: o 200 é uma plaquinha com um prego | ✔ `crash-zoom`, som `pop` · ✘ plaquinha 200 |
| 13 | A força de verdade dele era zero vírgula zero cinco. | Careca do capitão brilhando; surge um 0,05 cinza, minúsculo | ✔ `sem-graca`, `careca`, som `wahwah` · ✘ contador do capitão |
| 14 | Até o gato dele é mais forte que ele! | Tela dividida: Pipoca 0,3 contra capitão 0,05; o gato boceja | ✔ `gato`, música `comico` · ✘ tela dividida |
| 15 | Aí a água abriu embaixo do barco. | A água afunda em roda; todos param de rir | ✔ `de-cima`, tremida, música `tensao` · ✘ redemoinho |
| 16 | O Bocarra tentou pegar o filho e abocanhou o barco inteiro! | A boca sobe e para entreaberta, com o barco preso entre os dentes, sem morder | ✔ `respingo`, som `boom` · ✘ Bocarra |
| 17 | O Tico fincou o pé e segurou a linha sozinho. | Botas racham a tábua; a linha canta de tão esticada | ✔ `puxa`, `punhos-cerrados`, `veia` · ✘ linha |
| 18 | Oitocentos e dezenove vírgula dois! | O número dobra, quase vermelho; a vila de boca aberta atrás | ✔ `brilho`, `boquiaberto`, som `ding` · ✘ contador 409,6 → 819,2 |
| 19 | Mas o monstro ainda tem mil. | 1.000 vermelho enorme contra o 819,2 | ✔ `aberto`, som `trovao` · ✘ Bocarra |
| 20 | E o píer começou a quebrar. | As tábuas se soltam uma a uma até o pé do Tico | ✔ `recua`, tremida · ✘ píer que quebra |
| 21 | Chamar a vila ou pular na boca do monstro? | A tela escurece e entram os dois botões, um em cada opção falada | ✘ botões e escurecimento |
| 22 | Comenta: a mais votada vira a parte seis, o final! | Botões pulsam; Tico, sem largar a linha, olha para a câmera | ✔ `olha: camera` · ✘ botões |

**Botões, da linha 21 até o fim (~6 s):** verde **CHAMAR A VILA** · amarelo **PULAR NA BOCA**. Atrás, a linha estica e o píer estala.

## Peças que faltam (além das anteriores)
1. Rede de pesca
2. Quepe que sai voando com a plaquinha "200"
3. Píer que quebra e água abrindo em roda
