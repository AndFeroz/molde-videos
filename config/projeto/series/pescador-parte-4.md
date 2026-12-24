# O pescador de força 0,1 · Parte 4: o segredo do capitão

Arco e regras: `pescador-arco.md`. Sinais ✔ e ✘ iguais aos da parte 1. **Só produzir quando o dono mandar.**

- **Montagem:** abertura da opção vencedora (A **ou** B) + corpo comum. Nunca as duas.
- **Entra com:** Tico 51,2, fim da tarde. **Sai com:** Tico 204,8, começo da terceira noite, com o Bolota no colo e o Bocarra na porta.
- **Número:** 51,2 → 102,4 (abertura) → 204,8 (corpo).
- **Fixo na tela:** número sobre cada personagem. Etiqueta "O PESCADOR DE FORÇA 0,1 · PARTE 4" nos primeiros 3 s.
- Usar `transicao: 'corte'`. Lugares: farol; na B, também `interior-casa` (casa do capitão).

## Abertura A: venceu ARROMBAR A PORTA
| # | Fala | Na tela | Peças |
|---|---|---|---|
| A1 | Vocês escolheram: arrombar a porta! | O botão verde estoura e o Tico já vem correndo contra a porta | ✔ `corre`, `velocidade` · ✘ botão vencedor, farol |
| A2 | O Tico bateu de ombro, e a porta nem mexeu. | Tico gruda na porta e escorrega até o chão | ✔ `empurra`, `estrelas`, som `batida` |
| A3 | Bateu de novo, e caiu sentado. | Nina e Bento fazem careta juntos | ✔ `cai`, `careta`, som `queda` |
| A4 | Na décima vez, a porta caiu com parede e tudo! | A porta tomba inteira; poeira cobre a tela | ✔ `poeira`, tremida, som `boom` · ✘ porta que cai |
| A5 | Cento e dois vírgula quatro! | Da poeira sai o Tico; o número dobra e fica laranja | ✔ `orgulhoso`, `brilho` · ✘ contador 51,2 → 102,4 |
| A6 | Só que o barulho acordou o capitão. | Capitão pula da cama já de quepe | ✔ `interior-casa`, `cama`, `pula`, `furioso` |

## Abertura B: venceu PEGAR A CHAVE
| # | Fala | Na tela | Peças |
|---|---|---|---|
| B1 | Vocês escolheram: pegar a chave! | O botão amarelo estoura; a linha já desce pela janela do capitão | ✔ `interior-casa`, `janela` · ✘ botão vencedor, linha, chave |
| B2 | O capitão roncava com a chave no pescoço. | Capitão dorme de quepe; Pipoca, 0,3, vê tudo e não se mexe | ✔ `cama`, `sonolento`, `gato`, música `comico` · ✘ chave |
| B3 | O Tico puxou a linha e pescou o capitão inteiro! | O capitão sobe da cama, ainda roncando | ✔ `puxa`, `apavorado`, `move` · ✘ linha |
| B4 | Segurou aquele peso em silêncio: cento e dois vírgula quatro! | Tico vermelho de força, sem respirar; o número dobra | ✔ `treme`, `veia`, som `ding` · ✘ contador 51,2 → 102,4 |
| B5 | Pegou a chave e abriu o farol. | A chave gira, a porta de ferro range | ✔ som `porta` · ✘ chave, farol |
| B6 | Só que o capitão acordou. | Capitão apalpa o pescoço e arregala os olhos | ✔ `furioso`, `crash-zoom` |

## Corpo comum
| # | Fala | Na tela | Peças |
|---|---|---|---|
| 7 | Lá dentro, numa gaiola, tinha um monstrinho chorando. | A luz do lampião acha a gaiola num canto, com espinhas de peixe em volta | ✔ `lampiao`, `revelar`, música `misterio` · ✘ gaiola grande, Bolota |
| 8 | Era o Bolota, força zero vírgula um. | Bichinho azul redondo, olhos amarelos molhados, 0,1 cinza | ✔ `aproximar-lento`, som `pop` · ✘ Bolota, cartão "BOLOTA, filhote" |
| 9 | O mesmo número que o Tico tinha no começo! | Tico se agacha e fica da altura dele | ✔ `agacha`, `magoado` · ✘ Bolota |
| 10 | "É o filhote do Bocarra!", disse a Dona Maré. | Dona Maré leva as mãos à cabeça | ✔ `maos-na-cabeca`, `chocado` |
| 11 | Era ele que o monstro procurava. | Lembrança rápida: o Bocarra virando a pedra na parte 2 | ✔ `pedra` · ✘ Bocarra |
| 12 | Aí o capitão Brasa apareceu na porta, força duzentos. | Silhueta de quepe na porta; 200 laranja | ✔ câmera baixa, música `tensao`, som `trovao` |
| 13 | "Sem monstro, ninguém mais precisa de mim!" | Capitão bate no peito, com medo nos olhos | ✔ `sacode-punho`, `nervoso` |
| 14 | Ele agarrou a gaiola e puxou com tudo. | A gaiola arrasta no chão; Bolota se encolhe | ✔ `puxa`, `move` · ✘ gaiola grande |
| 15 | Mas o Tico agarrou do outro lado. | Tela dividida: Tico 102,4 contra capitão 200 | ✔ `puxa`, `determinado` · ✘ tela dividida |
| 16 | Escorregou, caiu de joelhos, mas não soltou! | Botas riscam o chão; as mãos não abrem | ✔ `agachado`, `focado`, `faiscas` |
| 17 | Duzentos e quatro vírgula oito! | O número dobra e passa o do capitão; a gaiola abre e o Bolota pula no colo do Tico | ✔ `brilho`, tremida, som `ding` · ✘ contador 102,4 → 204,8 |
| 18 | Pela primeira vez, o capitão deu um passo para trás. | Capitão recua, segurando o quepe com as duas mãos | ✔ `recua`, `assustado` |
| 19 | Então o farol inteiro tremeu. | Pó cai do teto; o lampião balança | ✔ tremida, `poeira`, som `boom` |
| 20 | A terceira noite começou, e o Bocarra estava lá fora! | Um olho amarelo enche a janela; o capitão foge pelos fundos | ✔ `noite`, `corre`, `revelar` · ✘ Bocarra |
| 21 | Devolver o Bolota agora ou mostrar para a vila? | A tela escurece e entram os dois botões, um em cada opção falada | ✘ botões e escurecimento |
| 22 | Comenta: a mais votada vira a parte cinco! | Botões pulsam; Tico, com o Bolota no colo, olha para a câmera | ✔ `olha: camera` · ✘ botões |

**Botões, da linha 21 até o fim (~6 s):** verde **DEVOLVER AGORA** · amarelo **MOSTRAR PARA A VILA**. Atrás, o olho do Bocarra pisca na janela.

**Cuidado de continuidade:** o capitão nunca aparece sem o quepe, nem dormindo, e o 200 acompanha o quepe e não a cabeça. É a pista da virada da parte 5.

## Peças que faltam (além das anteriores)
1. Bolota (filhote): mesmo desenho do Bocarra, pequeno e redondo
2. Gaiola grande que abre (a `gaiola` do motor é de mão, com canário)
3. Farol por dentro, com janela
4. Só na A: porta que tomba
