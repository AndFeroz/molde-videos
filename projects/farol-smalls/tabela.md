# Tabela: farol-smalls
Lugares: `farol-dentro` (quase tudo) e `navio` (4, 13, 14). Sem `estilo: 'blocos'`. Todo quadro tem alguém.
Já feito no motor e testado em stills: `farol-dentro` agora mostra MAR pela janela (`agua` no lugar; `render/lugar.ts` sem gramado nem muro quando a sala tem água). Nenhuma peça nova.

Elenco
- `howell`: adulto, casaco-marrom, cabelo curto-preto, chapeu touca, barba
- `howell2` (só 16): igual, SEM chapéu, cabelo curto-grisalho
- `grif`: magro-alto, camisa-branca, cabelo curto-ruivo, bigode. Vivo só na 2 e no começo da 3; depois sempre rosto `morto` (`rostoFixo: true`)
- `mar`: forte, marinheiro, chapeu-marinheiro
- `k1`: gordo, xadrez-azul, bone, bigode; `k2`: magro-alto, xadrez-verde, cabelo curto-loiro; `k3`: idoso, macacao-azul, barba (só 17 e 18)

Coordenadas TESTADAS (copie)
- JANELA: howell `janela@0.95,0.1`; grif `janela@-0.4,-1.95` (lá fora, peito para cima); foco `['grif','howell']`; plano `medio`, camera `{ lado: -4, dist: 0.72, alt: 0.1, mira: 0.35 }`
- CAIXA FORA: `b` = `caixa-grande` em `janela` desloca [-0.3,-2.5] alto 0.75; `t` = `tampa-caixa` mesmo desloca, alto 2.0; howell `janela@1.2,0.1`; foco `['objeto:b','howell']`; camera igual, dist 0.9. NÃO ponha grif aqui (caixa fechada).
- NAVIO: `f` = `torre-vigia` em `amurada` desloca [7,-13] nivel -2.6 escala 1.3; `l` = `lampiao` em `amurada` desloca [7,-11.4] nivel 3.6 escala 4 (a luz do farol); mar `amurada@-0.6,1`; foco `mar`; camera `{ lado: -20, dist: 1.1, alt: 0.2, mira: 0.5 }`
- NAVIO ABERTO: `f` = `torre-vigia` em `amurada` desloca [4.6,-9] nivel -2.6 escala 1.3; mar `amurada@-0.8,0`; foco `['mar','objeto:f']`; plano `medio`, camera `{ lado: 0, dist: 1.6, alt: 0.6, mira: 1.2 }` (navio, mar e cabana de pernas inteira)

| # | frase | ação visível | peça / gesto / marca | câmera e foco |
|---|---|---|---|---|
| 1 | This dead man keeps waving... | quadro 0: morto de olhos em X já acenando do lado de fora, Howell apavorado olhando a câmera | JANELA, hora `tempestade`; grif `acena` na 1ª palavra e de novo em "waving", "window," e "stop"; som `vento`; flash + som `trovao` em ["This", 1]; howell rosto `apavorado`, extra `suor`; em "can't" howell `maos-na-cabeca` | JANELA |
| 2 | You see, it's eighteen oh one... | os dois vivos, de costas um para o outro, brigando | hora `manha`; grif `centro@-0.8,0`, howell `centro@0.8,0`; pose `bracos-cruzados` nos dois, olhando para lados opostos; em "stand" viram um para o outro e `sacode-punho` juntos, rosto `furioso` e `irritado` | `medio` frontal, dist 1.1, foco nos dois |
| 3 | Then Griffith gets sick... | Griffith enjoado, depois cai duro no chão; Howell espantado | mesmas marcas; grif rosto `enjoado` + `treme` em "sick"; `acao cai` em "drops", rosto `morto`, som `queda`; howell `boquiaberto`, `recua` em "dead" | `medio`, foco nos dois, chão visível |
| 4 | And they're twenty miles out... | cabana de pernas sozinha no mar, navio passa longe, marinheiro de costas sem notar | NAVIO ABERTO, hora `por-do-sol`; mar olha para o lado oposto à torre, `maos-para-tras`; som `agua` | NAVIO ABERTO |
| 5 | Now Howell has a problem... | corpo no chão, Howell pensa, aponta a janela (mar), depois desiste | grif `centro@-0.9,0` caído, rosto `morto`; howell `centro@0.9,0`, `mao-no-queixo` em "problem", `aponta` olhando `marca:janela` em "Throw", `nega` + `apavorado` em "murder", som `boom` leve | `medio`, janela e corpo no quadro |
| 6a | So he builds a wooden box, | martela a caixa, com Griffith já aparecendo dentro só em 6b | `b` = `caixa-grande` em `centro`; howell `centro@1.4,0` segura `martelo`, `martela` em "builds", som `batida` | `medio`, camera `{ lado: -6, dist: 1.3, alt: 0.2, mira: 0.4 }`, foco `['howell','objeto:b']` |
| 6b | puts Griffith inside, | Griffith dentro, de peito para fora, olhos em X; Howell enxuga a testa | mesma cena, corte; grif `centro` (mesma marca da caixa), `morto`; howell `mao-na-testa`, mão vazia | igual a 6a |
| 6c | and ties it outside... | caixa fechada do lado de fora da janela; Howell limpa as mãos aliviado | CAIXA FORA, hora `por-do-sol`; grif sai; howell olha janela e em "window" vira para a câmera, `positivo`, rosto `sereno` | CAIXA FORA |
| 7 | Then a storm smashes... | raio, a tampa voa e a caixa despenca; Howell pula de susto | CAIXA FORA, hora `tempestade`; som `trovao` + flash em "storm"; em "smashes" `raio:b`, `puff:b`, tremida 0.6, som `boom`; `move t` para fora do quadro (desloca [-7,-6], arco 2, dur 0.8); `move b` desce atrás do parapeito (sobe -2.5, arco 0, dur 0.6); howell `pula`, `apavorado`, extra `exclamacao` | CAIXA FORA |
| 8 | Griffith's arm swings loose... | Griffith em pé do lado de fora, braço começa a balançar | JANELA, `tempestade`; grif parado até "swings", aí `acena`, repete em "waving" e "wind"; som `vento`; howell olha `marca:janela`, vira devagar para a câmera em "wind" com rosto `chocado` | JANELA |
| 9 | All day. All night. | mesmo quadro, 2 cortes: dia e noite, a mão batendo no vidro | JANELA em 2 cenas: "All" (1) hora `manha`, howell `irritado`; "All" (2) hora `noite`, howell `exausto` + `maos-na-cabeca`, som `batida`; grif `acena` nas duas | JANELA fixa; o corte de luz é a piada |
| 10 | Wait, what? Why does nobody... | Howell pergunta à câmera, braços abertos | howell `centro`, hora `manha`, `abre-bracos` em "nobody", extra `interrogacao`, rosto `confuso` | `close-reacao` de howell |
| 11 | Well, ships do pass... | veleiro cruza o mar pela janela e Howell acena | hora `manha`; `v` = `veleiro` em `janela` desloca [-2,-22] nivel -2.4, `move` lateral lento até desloca [3,-22] arco 0; howell `janela@0.95,0.1`, olha janela, `acena` em "waves" e `pula` em "crazy"; sem grif | camera JANELA dist 0.9, foco `['howell','marca:janela']`. NUNCA `objeto:v` no foco (a câmera sai da sala) |
| 12 | But every night... | acende e ergue o lampião junto à janela escura | hora `noite`; howell `janela@0.95,0.1` segura `lampiao` a partir de "lights", som `acende`, pose `braco-levantado`, rosto `determinado` | igual a 11 |
| 13a | So to the sailors... | marinheiro sorridente acena, farol aceso atrás | NAVIO, hora `noite`; mar rosto `sorridente`, `acena-esq` em "sailors", `positivo` em "fine" | NAVIO |
| 13b | It's like screaming for help... | Howell grita e faz joinha ao mesmo tempo | `farol-dentro`, `noite`, howell `centro`; rosto `apavorado` + extra `suor` em "screaming"; `positivo` em "thumbs", rosto `sem-graca` | `medio` da cintura para cima, foco howell |
| 14 | And the sea is too rough... | mar segura o balanço, dá de ombros e o navio vai embora | NAVIO ABERTO, `tempestade`; tremida 0.3, sons `agua` e `vento`; mar `tropeca` em "rough", `ombros` em "anyway" | NAVIO ABERTO |
| 15 | So for weeks... | Howell ao lado da janela com o lampião; Griffith acena; ele desiste e acena de volta | JANELA, `noite`; howell segura `lampiao`, rosto `exausto`; grif `acena` em "weeks" e "roommate"; howell olha janela e `acena-esq` devagar em "roommate", som `wahwah` | JANELA |
| 16 | When a boat finally... | marinheiro entra, vê Howell grisalho e leva um susto | `manha`; mar anda de `porta` a `centro@0.8,0` em "boat"; howell2 `centro@-0.7,0` rosto `exausto`, `ombros-caidos`; mar `coca-cabeca` + `interrogacao` em "recognize"; em "white" howell2 olha a câmera, som `ding` | `medio`, camera `{ lado: 4, dist: 1.1, alt: 0.1, mira: 0.3 }`, foco nos dois; corte mais perto em howell2 em "Some" |
| 17 | After that, lighthouses... | dois faroleiros se encaram; o terceiro entra e fica no meio | k1 `centro@-1.2,0`, k2 `centro@1.2,0` já em cena; k3 anda de `porta` a `centro@0,0.3` chegando em "Always"; som `ding` em "three" | `medio` frontal, dist 1.3, foco `['k1','k2']` depois os três |
| 18 | Honestly, it makes sense... | k1 e k2 brigam de punho fechado; k3 no meio olha a câmera e dá de ombros | mesmas marcas; k1 e k2 `sacode-punho` em "fight" (1) e (2), `furioso`; k3 `mostra` em "Three", `ombros` + rosto `debochado` em "witness", som `wahwah` | mesmo quadro, `aproximar-lento` leve em k3, sem zoom exagerado |

## Cuidados
- Não use `fx: ['chuva']` em `farol-dentro`: chove dentro da sala. Tempestade = hora, flash, `trovao`, `vento`.
- O aceno passa na frente do rosto de grif em parte do ciclo: no quadro 0 a mão tem que estar ao lado da cabeça (visto no teste ~0,13 s após o início do gesto). Repita o gesto antes de parar.
- A cruz da janela (x = -1.7) não pode cortar o rosto de grif: mantenha a coordenada testada.
- Tom: susto cômico; sem sangue, sem close no morto.
- Se `cai` esconder o corpo atrás de Howell, afaste-o para x 1.3.
- Não use a peça `farol`: fora de blocos ela sai como uma caixa marrom.
