# O pescador de força 0,1

História e personagens próprios. Guia do formato: `../WORKFLOW-SERIE.md`. **Só produzir quando o dono mandar.**

## Ideia
Numa vila à beira do lago, todo mundo tem um número de força em cima da cabeça, e quem tem número baixo não é ouvido. Tico tem o menor de todos. Quando o monstro do lago volta a atacar, o capitão escolhe Tico como isca. Ele tem três noites para crescer.

## Personagens
| Quem | Força | Visual | Jeito |
|---|---|---|---|
| **Tico**, pescador | 0,1 | `magro-alto`, `camisa-amarela`, `touca-vermelha`, cabelo `cacheado` | medroso, teimoso, nunca larga a linha |
| **Pipoca**, gato do capitão | 0,3 | objeto `gato` | esnobe; não se mexe por ninguém |
| **Nina**, padeira | 5 | `adulto`, `avental-padeiro`, cabelo `coque` | única que torce pelo Tico |
| **Bento**, ferreiro | 50 | `forte`, `macacao-azul`, `careca`, `barba`, segura `martelo` | bom, mas obedece ao capitão |
| **Capitão Brasa**, chefe da vila | 200 | `gordo`, `casaco-marrom`, `quepe`, `bigode` | vaidoso; esconde que tem medo do lago |
| **Peixe dourado** | ??? | FALTA: dourado, do tamanho de um braço, sobrancelha séria | fala pouco e sempre cobra um preço |
| **Bocarra**, monstro do lago | 1.000 | FALTA: vulto azul-escuro, dois olhos amarelos enormes, boca larga, algas na cabeça | só aparece aos pedaços na parte 1 |

## Números
| Faixa | Cor | Quem |
|---|---|---|
| abaixo de 1 | cinza | Tico, Pipoca |
| 1 a 9 | verde | Nina |
| 10 a 99 | azul | Bento |
| 100 a 999 | laranja | Capitão Brasa |
| 1.000 ou mais | vermelho | Bocarra |

- O número do Tico dobra a cada vitória, e só com esforço mostrado na tela. Na parte 1: **0,1 → 0,2 → 0,4**.
- Atalho sempre tem preço: o peixe dá 100 na hora, mas o monstro passa a sentir o cheiro do Tico.

## Parte 1: roteiro
23 frases, 169 palavras, alvo de 55 a 65 s. O tempo real só se sabe depois de gerar a voz em português.

- **Fixo na tela:** número sobre cada personagem, do começo ao fim. Etiqueta "O PESCADOR DE FORÇA 0,1 · PARTE 1" nos primeiros 3 s.
- **Sinais:** ✔ o motor já tem a peça (falta só montar e testar a cena) · ✘ falta criar. O número flutuante (✘) vale para todas as linhas e não é repetido.
- Usar `transicao: 'corte'` nas cenas. Lugares: `porto` (faz o papel do lago) e `vila`.

| # | Fala | Na tela | Peças |
|---|---|---|---|
| 1 | Um monstro acabou de engolir o barco do Tico! | Gancho: o barco afunda de uma vez entre dois olhos enormes, água voa, Tico cai sentado no píer | ✔ `porto`, `barco` com `move`, `respingo`, tremida, `cai` · ✘ Bocarra |
| 2 | E o Tico só tem força zero vírgula um. | Close no Tico encharcado; o 0,1 cinza cai na cabeça dele | ✔ `close-reacao`, extra `gotas`, som `pop` · ✘ cartão "TICO, pescador" |
| 3 | Nesta vila, todo mundo tem um número na cabeça. | Plano aberto da vila com quatro pessoas, cada uma com seu número | ✔ `vila`, `aberto` |
| 4 | A padeira tem cinco. | Nina acena com a cesta de pães: 5 verde | ✔ `cesta-paes`, `acena` · ✘ cartão de nome |
| 5 | O ferreiro, cinquenta. | Bento martela: 50 azul | ✔ `martela`, `martelo`, `faiscas` · ✘ cartão de nome |
| 6 | E o capitão Brasa, duzentos! | Câmera baixa, capitão de peito estufado: 200 laranja | ✔ pose `orgulhoso`, `aproximar-lento` · ✘ cartão de nome |
| 7 | Já o monstro do lago tem mil. | Lago escuro, os olhos sobem da água: 1.000 vermelho | ✔ `porto` em `tempestade`, música `tensao` · ✘ Bocarra |
| 8 | O capitão riu: | Capitão gargalha e aponta para o Tico | ✔ `gargalhada`, `aponta`, som `risada` |
| 9 | "Até o meu gato é mais forte que você!" | Tela dividida: Pipoca 0,3 contra Tico 0,1 | ✔ `gato` · ✘ tela dividida (provisório: os dois no mesmo plano) |
| 10 | "O monstro volta em três noites, e a isca é você!" | Capitão avança; Tico recua com o rosto apavorado | ✔ `sobre-o-ombro`, `recua`, `apavorado`, som `trovao` |
| 11 | O Tico correu para treinar. | Tico dispara pela estrada da vila | ✔ `corre`, `seguir`, `velocidade`, música `aventura` |
| 12 | Carregou baldes: zero vírgula dois! | Tico cambaleia com o balde perto do poço; o número dobra | ✔ `balde`, `poco`, `cansado`, som `ding` · ✘ contador 0,1 → 0,2 |
| 13 | Puxou a carroça: zero vírgula quatro! | Pôr do sol; a carroça anda um palmo e o número dobra | ✔ `puxa`, `carroca` com `move`, `por-do-sol`, `poeira` · ✘ contador 0,2 → 0,4 |
| 14 | Agora ele já ganhava do gato. | Tico comemora; Pipoca, 0,3, encara sem se mexer | ✔ `comemora`, `gato`, música `comico` |
| 15 | Mas, na segunda noite, a água começou a brilhar. | Noite no píer; brilho dourado na água, Tico chega perto | ✔ `noite`, `vaga_lumes`, `brilho`, música `misterio` |
| 16 | O Tico jogou a linha e puxou. | Vara dobra, pés escorregam, água espirra | ✔ `puxa`, `respingo` · ✘ vara e linha |
| 17 | Saiu um peixe dourado, e o peixe falou: | O peixe voa em arco e para no ar na frente do Tico | ✔ `move` em arco, `boquiaberto`, `crash-zoom` · ✘ peixe dourado |
| 18 | "Me come, e a sua força vira cem na hora. | Peixe em destaque; um 100 laranja aparece e some sobre o Tico | ✘ peixe, número de promessa |
| 19 | Mas o monstro vai sentir o seu cheiro." | Tico engole em seco; bolhas sobem na água atrás | ✔ `nervoso`, extra `suor`, `respingo` |
| 20 | "Ou me solta, e eu treino você no lago, do lado dele." | O peixe vira para a água escura; Tico olha junto | ✔ `olha`, câmera em `medio` · ✘ peixe |
| 21 | Atrás do Tico, dois olhos enormes se abriram. | Olhos amarelos acendem no escuro; 1.000 vermelho aparece; Tico não viu | ✔ `revelar`, tremida, som `boom` · ✘ Bocarra |
| 22 | Treinar no lago ou comer o peixe dourado? | A tela escurece e entram os dois botões, um em cada opção falada | ✘ botões e escurecimento |
| 23 | Comenta: a mais votada vira a parte dois! | Botões pulsam; Tico olha para a câmera | ✔ `olha: camera` · ✘ botões |

**Botões, na tela a partir da linha 22 até o fim (~6 s):** verde **TREINAR NO LAGO** · amarelo **COMER O PEIXE DOURADO**. Atrás, a cena continua em movimento, escurecida, com os olhos do Bocarra abertos. Depois da última palavra, nada de "FOLLOW FOR MORE".

## Peças que faltam para esta parte
1. Português na voz, no Whisper e nos acentos
2. Número flutuante e botões finais
3. Bocarra (olhos e boca), peixe dourado e vara de pescar
4. Contador "FORÇA DO TICO", cartão de nome, etiqueta e tela dividida

## Gancho da parte 2
- **TREINAR NO LAGO:** abre com o Tico já debaixo do píer, ao lado do monstro que dorme. Cresce devagar: 0,4 → 0,8 → 1,6 → 3,2.
- **COMER O PEIXE DOURADO:** abre com o número pulando de 0,4 para 100 e o Bocarra virando a cabeça para a vila.

## Visual do teste (aguardando aprovação do dono) (Tico em blocos)
`estilo: blocos`, camisa `#ffc928`, calça azul viva, pele `media`, sardas. Ajustes completos da imagem de teste:

```ts
  elenco: { tico: { corpo: 'magro-alto', roupa: 'camisa-amarela', chapeu: 'touca-vermelha', cabelo: 'cacheado', pele: 'media', estilo: 'blocos', forca: '0,1', blocos: { manga: 'curta', sardas: true, cores: { calca: '#2f68b8', camisa: '#ffc928' } } } },
  cenas: [
    { de: 'one', lugar: 'porto', hora: 'tarde', plano: 'medio', foco: t, quem: { tico: 'cais' }, rosto: { tico: 'feliz' }, olha: { tico: 'camera' }, rostoFixo: true, transicao: 'corte', camera: { lado: 24, dist: 1.12, alt: -0.35, mira: 0.3 } },
    { de: 'two', plano: 'medio', hora: 'tarde', foco: t, rosto: { tico: 'apavorado' }, rostoFixo: true, transicao: 'corte', camera: { lado: 22, dist: 0.96, alt: -0.35, mira: 0.26 } },
    { de: 'three', plano: 'close-reacao', hora: 'tarde', foco: t, camera: { lado: 14 }, rosto: { tico: 'neutro' }, rostoFixo: true, transicao: 'corte' },
    { de: 'four', plano: 'close-reacao', hora: 'tarde', foco: t, camera: { lado: 14 }, rosto: { tico: 'feliz' }, rostoFixo: true, transicao: 'corte' },
    { de: 'five', plano: 'close-reacao', hora: 'tarde', foco: t, camera: { lado: 14 }, rosto: { tico: 'assustado' }, rostoFixo: true, transicao: 'corte' },
    { de: 'six', plano: 'close-reacao', hora: 'tarde', foco: t, camera: { lado: 14 }, rosto: { tico: 'bravo' }, rostoFixo: true, transicao: 'corte' },
    { de: 'seven', plano: 'medio', hora: 'tarde', foco: t, rosto: { tico: 'neutro' }, rostoFixo: true, transicao: 'corte', camera: { lado: 0, dist: 1.25, mira: 0.2 } },
    { de: 'eight', plano: 'medio', hora: 'tarde', foco: t, quem: { tico: ['cais', 'pier'] }, segura: { tico: 'balde' }, rosto: { tico: 'cansado' }, transicao: 'corte', camera: { lado: 60 } },
  ],
  batidas: [{ em: ['wave', 1], gesto: { tico: 'aponta-cima' } }, { em: ['wave', 2], gesto: { tico: 'recua' } }],
});
```
