# Fila de histórias (só com peças que o motor JÁ TEM)

## ORDEM (30/12, com o teste dos bonecos de blocos)
| Vai ao ar | 17:00 YouTube (inglês) | 17:00 TikTok (português) | 14:00 TikTok (português) |
|---|---|---|---|
| 1/jan | `maratona-2` | `maratona-2-pt` | blocos `mentira` (PRONTO) |
| 2/jan | blocos `mentira-en` (PRONTO) | blocos `sombra` | `janela-praga` dublado |
| 3/jan | blocos `sombra-en` | blocos `pombo` | `backfire-molde` dublado |
| 4/jan | blocos `pombo-en` | blocos `atraso` | `canary-in-the-mine` dublado |
| 5/jan | blocos `atraso-en` | blocos `reclama` | gato de Schrödinger dublado |
| 6/jan | blocos `reclama-en` | conforme a medição | conforme a medição |

- **Blocos** (`blocos/`, como fazer em `dados/pesquisa-estilo.md`): roteiros PT e EN prontos em `blocos/historias/<nome>/roteiro.json` e `<nome>-en/`; falta `historia.js` e `sons.json` (modelo: `mentira`). O inglês reaproveita as cenas do português trocando só as palavras-âncora e os textos: copie `mentira-en/historia.js`. Por isso todo texto desenhado na cena fica no objeto `L`.
- 14:00: `roteiro-pt.txt` com o mesmo número de linhas do `roteiro.txt`, terminando em curte/segue (modelo: `projects/farol-smalls/roteiro-pt.txt`). Se faltar tempo ou limite, pule a das 14:00, nunca a das 17:00.
- **Reserva do motor antigo, roteiro EN + PT prontos:** `eiffel-1`, `eiffel-2`, `bomba-1`, `bomba-2`, `batata-1`, `marshall` (cada um com `ideia.md`; a última frase anuncia a história do dia seguinte: acerte antes de usar).
- **5/jan: comparar os estilos** (blocos x boneco 2D) com vídeos de 48 h ou mais: não passaram direto, % assistido, inscritos por 1.000 views. Se blocos ganhar, fica só blocos; se perder, volta a reserva.

## Regras antigas da fila
Escolha a 1ª história ainda não postada (veja `dados/posts.jsonl`). Antes de escrever, faça a checagem de viabilidade (10 min no máximo): cada objeto, lugar, pose e ação central tem que estar em `molde/CATALOGO.md`. Se faltar peça central, pule para a próxima da fila. Só crie peça nova se for simples (um objeto) e a história for muito boa.

## Prontas para render (já aprovadas pelo andre ou quase)
1. **Backfire (FEITA 22/12: v5 aprovada e agendada)** (`projects/backfire-molde`, o andre gostou). Rode `npm run voz backfire-molde` (o voz.wav não está no git) e `npm run final backfire-molde`; depois 2b. Pode trocar o gancho se o revisor pedir (sem zoom no rosto).
2. **Canary v2** (`projects/canary-in-the-mine`). O revisor exigiu: (a) gancho novo, ex. "For a hundred years, miners trusted their lives to a bird that died first." (b) sempre alguém em quadro, nada de entrada vazia (cenas 'You see', 'Then one', 'Well'); (c) pés no chão do novato (cenas 'Every morning', 'The men'); (d) gaiola presa pela mão e reta (`segura`), contradição de 22 s; (e) cena 'Joe digs' com câmera legível; (f) fecho com close/virada mais forte. Refaça `roteiro.txt` + `voz` + `historia.ts`.

## FEITA 22/12 (v4 aprovada e agendada): Eight Bells (projects/eight-bells, reprovada 4x: história de explicação, sem ação visual; ver rodadas.md)

## Ideias novas (fatos reais; confirme e cite fontes em fontes.md)
3. **O Nobel dissolvido** (1940, George de Hevesy): escondeu duas medalhas de ouro do Nobel dissolvendo-as em ácido numa garrafa na prateleira do laboratório, com os invasores em Copenhague; depois recuperou o ouro e as medalhas foram refeitas. Lugar `interior-casa` (`estante`, `mesa`), objetos `garrafa`, `medalha`, `estante`. Soldados sem insígnias nem símbolos.
4. **A vila que se trancou (ADIADA 21/12: reprovada 4x, falta moeda e linha de pedras no motor)** (Eyam, Inglaterra, 1665–66): a vila se isolou para a peste não sair; deixava moedas em vinagre num poço-limite para receber comida. Lugar `vila` (marca `poco`), objetos `caneca`, `garrafa`, `saco`, `carroca`.
5. **O gato que assinou um artigo de física** (1975, F.D.C. Willard, Jack Hetherington): escreveu "nós" no artigo inteiro e pôs o gato de coautor para não redatilografar. Peças: gato, mesa, livro/carta, interior-casa. Conferir fontes.
6. (acrescente aqui novas ideias que passarem na checagem de viabilidade; mantenha 6+ na fila)

## Limitações conhecidas do motor (planeje em volta delas)
- Sem pose de "preso" (tronco não prende), sem arremessar objeto visível (`joga` só gesto), poucas peças de comida.
- Analogia/explicação sem imagem por mais de ~5 s reprova: transforme em objeto na cena (informação vira objeto).
- Lugares: campo, vila, interior-casa, praça, rua, porto, mina, estrada.
