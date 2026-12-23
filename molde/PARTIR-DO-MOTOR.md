# O que o motor desenha (leia ANTES de escolher a história)
Regra: o núcleo visual da história tem que estar nesta lista. O que não está vira "bonecos em pé conversando" e o revisor reprova (7 histórias reprovadas assim). Detalhes e marcas: `CATALOGO.md` (use grep).

## Dá para mostrar
- **Pessoa DENTRO de recipiente:** `barril-aberto`, `caixa-grande` (ponha a pessoa na MESMA marca: aparece de peito para cima; `objetos: { b: { tipo: 'barril-aberto', em: '<marca>' } }`, `quem: { x: '<marca>' }`). Foco `objeto:b` para o plano do barril.
- **Animais:** `gato` (sentado). Outros animais NÃO existem (use só gato; canário só na gaiola).
- **Veículos:** `trem` (locomotiva com chaminé + tender; `fx: ['fumaca:<marca>']` é aceito com trem na cena), `vagao`, `carroca`, `carrinho-mina` + `trilho`, `barco`, `veleiro`.
- **Natureza grande:** `queda-dagua` (cachoeira 8 m, use plano aberto/de-cima), árvores, pedras, cercas.
- **Resgate/mina:** `capsula` (de resgate, em pé), `sonda` (perfuratriz), `gaiola*`, `picareta`, `pa`, `lampiao`, `escora`, `entrada-mina`.
- **Objeto pequeno em destaque:** `medalha-grande` (pedestal, 45 cm, legível de longe), `frasco` (líquido laranja), `carta`, `livro`, `garrafa`, `multa`; objeto pequeno na mão some: prefira o grande no cenário com `foco: 'objeto:<id>'`.
- **Gente:** até 6 personagens, ações (corre, cai, cava, martela, joga, empurra...), expressões, fogo/incêndio, fumaça com fonte, chuva, neve, brasas, cinzas, explosão, flash.
- **2º andar com gente (rua de Londres):** lugar `beco`: janelas que abrem (`vidraca`), pessoa em `quarto-1..3`, quem atira/aponta em `atira-N`, porta em `porta-N`.
- **Perseguidor cômico:** `nuvem` com cara brava (move com `move`, segue alguém com `com`), `raio`, `raio-curto`, `raio-baixo` (dentro de casa), `cabelo-fogo`; água do `galao` na cabeça com o gesto `derrama`.
- **Dança sem parar:** ações `danca`, `danca-chute`, `danca-giro` até `levanta`/`cai`; palco no `mercado`; pessoa deitada em `na-cama`/`chao-cama` (interior-casa).
- **Lugares:** campo, vila, interior-casa, praça, rua, porto, mina, estrada, beco, mercado.

## NÃO dá para mostrar (reescreva ou escolha outra história)
Texto legível (bilhete, placa com frase), líquido que muda de cor, objeto de cabeça para baixo, pessoa presa/deitada dentro de algo fechado, animais além de gato, multidão de mais de ~6, partes do corpo em close, mapas, telas, números grandes,  água com pessoa nadando.

## Checklist de 1 minuto
1. Liste os 3 objetos/cenas que a fala cita. Cada um existe acima? Se não, escolha outra história (não mande o motor "fingir").
2. O gancho (quadro 0) mostra AÇÃO com o objeto principal, não pessoa parada.
3. `npm run cobertura <nome>` sem GRAVE antes do render.
Nova peça faltando: só dados (LEIAME, "Quando faltar uma peça"), testada com `npm run stills`.
