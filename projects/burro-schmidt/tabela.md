# Tabela: burro-schmidt
Lugar: `mina` (tudo), menos a frase 10-11 (`estrada`). Posições `marca@x,z` são deslocamento em metros (como em projects/crush).
Elenco (mesma pessoa em 3 idades; nunca duas no mesmo quadro; troque com `sai`):
- `will`: adulto, xadrez-vermelho, chapeu cowboy, cabelo curto-preto, bigode
- `will2`: igual, com barba
- `velho`: idoso, xadrez-vermelho, chapeu cowboy, cabelo curto-grisalho, barba
- `vizinho`: gordo, macacao-azul, chapeu palha, cabelo curto-ruivo (vizinho E o "another miner")
Regra: Schmidt em quadro em toda cena, menos no close do vizinho (11). Corpo inteiro ou cintura; nunca zoom exagerado no rosto.

| # | frase | ação visível | peça / gesto / marca | câmera e foco |
|---|---|---|---|---|
| 1 | This man is running... | quadro 0: já correndo para a câmera, saindo da boca da mina, explosão atrás; pedrinhas voam | `will` em `entrada`, `acao corre:carrinho` desde a 1ª palavra, rosto `apavorado`; `e1` = `pedra` escala 0.2 em `entrada`; batida em `This`: `explosao:e1`, `puff:e1`, fxEscala 2.5, som `boom`, flash leve, tremida 0.5; `d1`,`d2` = `pedra` escala 0.2 com `move` arco 3 em "explosion,"; em "thirty-two" 2ª `explosao:e1` menor | `medio`, de frente, câmera em z perto de 1, will inteiro e boca da mina no mesmo quadro |
| 2 | You see, it's nineteen oh six... | Will orgulhoso diante da mina, com a picareta | `will` em `carrinho`, segura `picareta`, `maos-na-cintura` (mão livre), rosto `confiante`; gesto `assente` em "miner" | `medio`, foco `will`, carrinho e entrada ao fundo |
| 3 | The trail to town... | aponta para longe e fecha a cara, ao lado da carroça | `will` em `esquerda@-1.5,-1.5` (há `carroca` fixa em -7,-3), sem picareta; gesto `aponta` em "trail"; `sacode-punho` + rosto `irritado` em "hates" | `medio`, foco `will`, carroça visível atrás |
| 4 | So he grabs a pick... | pega a picareta e bate no paredão | `r1` = `pedra` escala 1.6 em `pedras`; `will` em `pedras@1.5,0.8`; `acao pega` em "grabs" + segura `picareta`; `acao cava:pedras` em "digging" e de novo em "straight"; `poeira:r1`, `faiscas:r1`, som `batida` | `medio` lateral, foco `will` e `objeto:r1` |
| 5 | He uses dynamite too... | mostra a dinamite para a câmera e compara o pavio | `will` em `carrinho`, segura `dinamite` (PEÇA NOVA), gesto `mostra` em "dynamite", rosto `malicioso` em "short" | `medio` da cintura para cima, foco `will`; a dinamite tem que estar inteira no quadro |
| 6 | Really short. | dinamite no chão solta faísca, ele olha e arregala os olhos | `d` = `dinamite` escala 2 no chão em `fundo`; `will` em `fundo@0.9,0.6`, mãos vazias, olha `d`; `faiscas:d`; rosto `espantado`, extra `exclamacao` | `medio`, foco `will` e `objeto:d` |
| 7 | Boom! Rocks fly past... | explosão, pedras passam pela cabeça, ele cai | `will` corre de `entrada` a `carrinho`; `explosao:e1` em "Boom" (e1 em `entrada`), som `boom`, flash, tremida 0.8; `d1`-`d3` `pedra` escala 0.2 com `move` arco 3 de `entrada` até z=0 em "fly"; `acao cai` + som `queda` em "hits" | `medio` de frente, foco `will`, boca da mina atrás |
| 8 | He gets up, shrugs... | levanta, dá de ombros, sai carregando um saco | mesma posição; `acao levanta` em "gets"; `ombros` em "shrugs,"; extra `fuligem`; em "hauls" segura `saco` e `anda:centro@1.4,1` curvado (`dobrado` se combinar com andar) | `seguir`, foco `will` |
| 9 | Then he does it again... | já de barba, cava o mesmo paredão; para, cansado, com a barba nova à mostra | `will2` em `pedras@1.5,0.8`, segura `picareta`, `r1` escala 1.1 (menor que na 4); `cava:pedras` em "again" e "after"; em "beard" para de cavar, `ombros-caidos`, rosto `exausto`, olha a câmera; hora `por-do-sol` | mesmo quadro da 4 (o antes/depois é a piada), foco `will2` e `objeto:r1` |
| 10 | Then, in nineteen twenty... | vizinho acena parado na estrada lisa; Will2 com a picareta percebe tudo | lugar `estrada`, hora `manha`; `vizinho` em `direita`, `carroca` objeto em `centro@0.8,-4`; `will2` em `esquerda` com `picareta`; vizinho `abre-bracos` em "road"; will2 rosto `boquiaberto` em "pointless" + som `wahwah` | `aberto` baixo na 1ª metade (estrada bem visível), `medio` nos dois em "his tunnel" |
| 11 | Wait, what? So he stops... | vizinho confuso coça a cabeça | mesma cena; `vizinho` gesto `coca-cabeca`, extra `interrogacao`, rosto `confuso`, olha `will2` | `close-reacao` do `vizinho` |
| 12 | Nope. He keeps digging... | nega, vira e volta a cavar | volta à `mina`; `will2` em `pedras@1.5,0.8`; `nega` em "Nope", segura `picareta`, `cava:pedras` em "digging" e "eighteen", rosto `determinado`, `poeira:r1` | `medio`, câmera do lado oposto ao da 9 |
| 13 | It's like smashing... | bate na pedra com uma porta escancarada ao lado; no fim olha a porta e ignora | `p` = `porta-ferro-aberta` em `centro@1.6,-1`; `r2` = `pedra` escala 1.6 em `centro@-1.4,-1`; `will2` em `centro@-0.3,0.2`, `picareta`, `cava` virado para `r2` (alvo aceito pelo validar) em "smashing"; em "open" olha `p`; em "door" olha a câmera, `ombros`; som `porta` | `medio` frontal, os TRÊS (pedra, Will2, porta) no quadro, foco `will2`,`objeto:p`,`objeto:r2` |
| 14 | Cart after cart... | empurra o vagonete cheio de pedra pelos trilhos | `c` = `carrinho-mina` em `centro@0,-1.6`; `will2` em `centro@0,-2.9`, `acao empurra` em "pushes"; `move c` desloca [0,2.4] arco 0 dur 2.5 junto com `anda:centro@0,-0.5`; rosto `exausto`, extra `suor` | `medio` lateral 3/4, foco `will2` e `objeto:c` |
| 15 | Finally, in nineteen thirty-eight... | velho sai da boca do túnel para a luz da manhã | hora `manha`; `velho` em `entrada`, `anda:carrinho` devagar, segura `picareta`, rosto `exausto`, vira `espantado` em "daylight" | `medio` de frente, entrada atrás, foco `velho` |
| 16 | Almost half a mile... | comemora com o túnel atrás | `velho` em `carrinho`; `acao comemora` em "Almost", rosto `radiante`; `mostra` em "straight"; som `ding` | `aberto` médio, velho e boca da mina |
| 17 | And how much ore... | vizinho aponta o vagonete parado; velho evita o olhar | `velho` em `carrinho@0.6,1.5`, `vizinho` em `carrinho@2.2,1.8`; `c` em `centro@0,-2.4`; vizinho `aponta` em "ore", velho rosto `sem-graca` | `medio`, foco nos dois |
| 18 | None. He hands... | nega; passa a picareta ao vizinho; vai embora | mesmas posições; `nega` em "None"; `entrega:vizinho` em "hands": a `picareta` troca de mão (segura velho null, vizinho picareta); `anda:frente@2,0` em "walks"; vizinho rosto `boquiaberto` | `medio` nos dois, `seguir` o velho em "walks" |
| 19 | Honestly, I don't think... | velho sozinho encara a montanha, sacode o punho, sorri convencido | `velho` em `carrinho@0,1`, `picareta`, hora `por-do-sol`; olha `marca:entrada`, `sacode-punho` em "refused"; em "argument" vira para a câmera, rosto `convencido`; em "mountain" `positivo`, som `ding` | `medio` com boca da mina e paredão atrás, leve `aproximar-lento` |

## Peça nova: `dinamite` (só dados + desenho, `npm run stills` antes de tudo)
3 cilindros vermelhos em pé (raio 0,045, altura 0,28) juntos em triângulo, 1 cinta preta no meio, pavio claro curto (0,05) no topo. `tamanho [0.2, 0.36, 0.2]`, `pega [0, 0.08, 0]`, `ponta [0, 0.34, 0]`, `portatil: true`. Sem texto.

## Cuidados
- `trilho`, 2 `carrinho-mina` (0,-5 e 0,5.5), `escora` (z -9.8 e -13.5), `entrada-mina` já são do lugar: não duplicar. A câmera não pode ficar com o carrinho de z=5.5 na frente.
- `poeira`/`puff` só com explosão ou golpe; não use `fumaca` contínua na entrada (o validar recusa).
- Pessoa e pedra: 1,2 m ou mais entre centros, para a picareta tocar sem atravessar.
- Se o validar não aceitar um alvo objeto em `cava`, use `cava:pedras` e mova a cena 13 inteira para perto de `pedras`.
