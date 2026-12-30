# Tabela: janela-praga
Lugares: `beco` e `interior-casa`; hora `manha` em tudo, menos a 16. Todas as cenas `isolada: true`, `transicao: 'corte'`, com `sai` de quem não está. Sem texto na tela além da legenda.

Elenco
- `mart`: gordo, casaco-marrom, cabelo calvo, bigode
- `slav`: idoso, doutor-antigo, cabelo curto-grisalho, barba
- `fab` (secretário, herói): magro-alto, camisa-branca, cabelo curto-ruivo
- `l1` (lorde chefe): forte, terno-marrom, boina, barba; `l2`: adulto, xadrez-verde, cabelo curto-preto, bigode
- `imp`: gordo, vestido-vermelho (manto), chapéu coroa, barba, cabelo curto-grisalho
- `padre`: adulto, padre, cabelo curto-grisalho (só na 10b)

QUEDA (testada em stills, funciona; copie)
- `quem`: mart `quarto-2@0,0.38`, slav `quarto-2@-0.3,-0.15`, fab `quarto-2@0.3,-0.3`, l1 `quarto-2@0,-0.8`; todos olham `camera`
- `acao`: mart `salta:porta-2@0.5,1.7`; slav `salta:porta-2@1.35,2.2`; fab `salta:porta-2@2.2,1.7` (braços sobem sozinhos; dura ~0,75 s). Chegam em x -0.85 / 0 / 0.85.
- Câmera testada: `fixa: { pos: [0.6, 2.6, 10.5], alvo: [0, 2.3, -2], fov: 35 }`; aperte ~20% (pos z 8.4), com a janela inteira em cima e os pés embaixo. Legenda não pode tapar rosto: se tapar, baixe o alvo.
- Depois de pousar (>= 0,8 s após o salto), `acao cai` com som `queda`, fx `poeira` e `estrelas`.
RUA = `beco`, os três em `porta-2@0.5,1.7`, `porta-2@1.35,2.2`, `porta-2@2.2,1.7`; câmera fixa frontal baixa, pessoas com ~40% da altura.
SALA = `interior-casa`, frontal, plano `medio`; ninguém de costas; conferir com `checar --so-estado`.

PEÇA NOVA ÚNICA: `monte-esterco` [2.4, 0.9, 1.5], não portátil, conta como chão/apoio. Em `render/formas.ts`, estilo do caso `lixo`: 4 `m.bolha('liso', ...)` marrons (#5b3d22, #6e4b2b, #4d331c) empilhadas em monte e 6 palhas finas amarelas (`m.caixa` #d9b64a). SEM cara e sem carinha de emoji. Só aparece em 11 e 13a (nunca no gancho nem nas quedas: ela é a versão de um dos lados).

| # | frase | ação visível | peça / gesto / marca | câmera e foco |
|---|---|---|---|---|
| 1 | One, two, three men get thrown out... | três homens voam pela mesma janela, um atrás do outro, e caem na rua; o lorde aparece na janela sacudindo o punho; o secretário levanta a mão no fim | QUEDA: mart salta em "One" (t=0), slav em "two", fab em "three", som `whoosh`+`grito` nos três; `cai` de cada um no pouso; l1 `anda:quarto-2@0,0.35` em "thrown" e `sacode-punho` em "window"; fab, já caído, `levanta` em "prize" e `positivo` em "for", rosto `sem-graca`; mart e slav ficam no chão, rosto `tonto`, extra `estrelas` | câmera QUEDA; pode aproximar da rua num corte em "and the last" |
| 2 | You see, it's sixteen eighteen... | dois lordes entram correndo; os três funcionários se assustam junto da mesa | SALA: l1 e l2 `corre` de `porta` até `centro@-0.9,0.4` e `centro@-1.6,0`; mart `centro@0.7,0.2`, slav `centro@1.5,-0.1`, fab `centro@2.1,0.4`; som `porta` em "storm"; os três `recua` e `assustado`; lordes `furioso` | `medio` aberto, dist 1.2, foco l1 e mart |
| 3 | They're waving a nasty letter... | l1 ergue a carta e a sacode | mesmas marcas; l1 segura `papel`, `sacode-punho` em "waving", `aponta:mart` em "Who"; l2 `bracos-cruzados` | `medio`, foco l1 e mart |
| 4 | Two officials say, yeah... | mart e slav levantam a mão calmos e estendem os pulsos | mart e slav `levanta-mao` em "yeah" (rosto `convencido`); pose `maos-juntas` em "arrested", `sereno`; fab atrás, `nervoso`, extra `suor` | `medio`, foco mart e slav |
| 5 | Nope. Window. | l1 nega e, corte, os dois voam da janela | "Nope": SALA, l1 `nega`, `debochado`. Corte em "Window": beco, mart e slav `salta` com 0,2 s de diferença, som `whoosh`; l1 e l2 dentro | l1 `close-reacao`; depois câmera QUEDA mais lateral (pos x 2.5) |
| 6a | Then the lords turn to the secretary. He just works there. | fab com o livro na mão, congelado; os lordes viram para ele | SALA: fab `centro@1,0.2` segura `livro`, `ombros` em "just", `sem-graca`+`suor`; l1 e l2 `centro@-0.8,0.3`, `centro@-1.5,0`, olham fab em "turn", `malicioso` | `medio`, foco fab e l1 |
| 6b | Window. | fab voa da janela | beco: fab `salta`, som `grito`; l1 atrás | câmera QUEDA mais lateral para o outro lado (pos x -2) |
| 7 | That's about a seventy-foot drop... | três caídos imóveis na rua; os lordes olham da janela | RUA: os três `ja: 'cai'`, rosto `morto`; l1 `quarto-2@-0.25,0.35`, l2 `quarto-2@0.3,0.3`, rosto `convencido`; l1 `aponta` para baixo em "drop"; som `vento` | aberto com janela e chão (câmera QUEDA) |
| 8 | Then one gets up. Then another. Then the secretary. | cada um levanta na sua palavra | RUA: `levanta` mart em "one", slav em "another", fab em "secretary" (som `pop` em cada); fab `comemora` no fim; os lordes na janela `boquiaberto`, `maos-na-cabeca` em "secretary" | RUA, um pouco mais perto; janela com lordes ainda visível em cima |
| 9 | Wait, what? How do three people survive that? | l1 na rua, braços abertos, pergunta à câmera | beco: l1 `centro`, `abre-bracos` em "How", `chocado`, extra `interrogacao`; mart e slav atrás tirando pó (`mao-na-testa`) | `close-reacao` aberto o bastante para ver os braços |
| 10a | Well, it depends who you ask. | padre à esquerda e l2 à direita, de braços cruzados, se encaram | beco: padre `centro@-0.8,0`, l2 `centro@0.8,0`, pose `bracos-cruzados`, `desconfiado` | `medio` frontal, foco nos dois |
| 10b | The emperor's side says, angels caught them. | padre aponta o céu e brilhos descem sobre fab | padre `centro@-0.8,0`, fab `centro@0.8,0`; padre `aponta-cima` em "angels", `radiante`; fx `brilho:fab` em "angels" e "caught", som `ding`; fab olha para si, `confuso` | `medio`, foco nos dois |
| 11 | The other side says, please... | l2 aponta e PUF, surge um monte de esterco com fab sentado nele até a cintura | l2 `centro@-1.4,0.3`; fab `centro@0.7,-0.5`; objeto `monte-esterco` em `centro` desloca [0.7,0.3] (na FRENTE de fab, tapa as pernas); entra por corte em "giant" com fx `puff`, som `pop`; l2 `nega` em "please", `aponta` em "pile"; fab `nojo` em "poop", som `wahwah` | `medio`, dist 1.1, foco l2, fab e o monte |
| 12 | It's like dropping bread on a haystack... | pão cai no fardo de feno; padre aponta para cima, l2 para o feno; brigam | beco: `f` = `fardo-feno` em `centro` escala 1.6; `p` = `pao` escala 1.6 nascendo com `alto` 5 (fora do quadro), `move` até o topo do fardo em "haystack" (arco 0, som `queda`); padre `centro@-1.4,0`, l2 `centro@1.4,0`; `sacode-punho` nos dois em "fighting"; padre `aponta-cima` em "heaven"; l2 `aponta:centro` em "hay" | `medio` frontal, fardo no meio, foco `['padre','l2','objeto:f']` |
| 13a | But the poop was probably made up later, | l2 ao lado do monte, sorriso amarelo; o monte some num puff | l2 `centro@-1,0.2`, `monte-esterco` em `centro` desloca [0.8,0]; corte sem o monte em "made", com fx `puff` no lugar dele e som `pop`; l2 `sem-graca`, extra `suor` | `medio`, câmera IDÊNTICA antes e depois do corte |
| 13b | just to win the argument. | l2 dá de ombros, malandro; padre o encara | padre entra em `centro@0.9,0`, `cetico`, `bracos-cruzados`; l2 `ombros` em "win", `malicioso` | igual |
| 14 | So what really saved them? Nobody knows for sure. | os três se olham e dão de ombros juntos | RUA sem lordes: mart, slav, fab `interrogacao` em "what", `ombros` juntos em "Nobody", `confuso` | `medio` dos três |
| 15a | The secretary doesn't wait to find out. He runs to Vienna, | fab dispara pela rua; lordes sacodem o punho atrás | beco: fab `corre` de `centro@-1,0` a `longe` a partir de "runs" (som `passos`, fx `velocidade:fab`); l1 `esquerda@-1,0`, l2 `esquerda`, `sacode-punho` em "runs", `furioso` | `seguir` fab, lateral |
| 15b | and tells the emperor everything. | fab ofegante conta tudo ao imperador de coroa | SALA: imp `centro@0.8,0`, fab `centro@-0.6,0.2`; fab `abre-bracos` em "tells", `aponta-cima` em "everything", `exausto`+`suor`; imp `boquiaberto` | `medio`, foco nos dois |
| 16 | And that one window helps start a war... | campos opostos com tocha e forcado; explosão e fumaça ao fundo; tom sério | beco, hora `por-do-sol`: l1 `centro@-1.3,0` segura `tocha`, l2 `centro@-2,-0.5` segura `forcado`; padre `centro@1.3,0` e imp `centro@2,-0.5`, `determinado`; `explosao` ao fundo (marca `fundo`) em "war", som `boom`, tremida 0.4; fx de cena `brasas` | aberto frontal com a janela em cima no quadro; sem humor nos rostos |
| 17a | But the secretary? The emperor makes him a baron. | imperador entrega a medalha grande; fab espantado, depois orgulhoso | SALA: imp `centro@0.7,0` segura `medalhao`, `entrega:fab` em "makes"; fab `centro@-0.6,0`, segura `medalhao` a partir de "baron" (imp solta), som `ding`, fx `brilho:fab` | `medio`, foco nos dois |
| 17b | His new title? Baron of Highfall. | fab de cartola e medalhão: orgulho murcha quando entende a piada; imp gargalha | cena nova com `fab2` = fab + chapéu cartola, `orgulhoso` em "title", vira `sem-graca` em "Highfall"; imp `gargalha` em "Highfall", som `risada` | `medio` fechado, foco fab2 e imp |
| 18 | Honestly, we all have bad days at work... | fab2 na rua, mostra a medalha à câmera e dá de ombros; mart e slav atrás, fazem que não | beco: fab2 `centro` segura `medalhao`, `ombros` em "bad", `mostra` em "turned", `piscadela`; mart e slav `centro@-1.3,-0.8`, `centro@1.3,-0.8`, `nega` em "guy" | `medio`, foco fab2 |
| 19 | And I bet he never stood near a window again. | fab2 embaixo da janela; l1 aparece nela acenando; fab2 vê e foge do quadro | beco: fab2 `porta-2@1.35,1.7`, l1 `quarto-2@0,0.35`; l1 `acena` em "bet"; fab2 olha `marca:quarto-2` em "never", `apavorado`+`exclamacao`, `corre:direita@2,0` em "window", som `grito` e `passos` | câmera do gancho (loop: volta à janela) |

Regras para o executor
- Quadro 0: mart já no parapeito com rosto `apavorado`, pose `braco-levantado`; nada de fade. No quadro 8 ele já está fora da janela (testado).
- Se o `medalhao` ou o `monte-esterco` ficarem < 6% da altura, aproxime a câmera, não mude a frase.
- `cobertura` pode acusar "bread", "hay", "angels", "Vienna": bread/hay existem; angels = `brilho`; os outros são falso positivo.
- Variar plano: nunca mais de 2 cenas seguidas com o mesmo enquadramento.
- Fecho "FOLLOW FOR MORE" é do publicavel.sh, não entra aqui.
GANCHO: 9/10 (três corpos voando no 1º segundo, na contagem da voz, e a pergunta "que prêmio?").
