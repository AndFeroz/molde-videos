# Pré-revisão janela-praga (30/12) — stills, sem render
VEREDITO: REPROVADO para render como está. Gancho 7/10 (8/10 previsto com G1).
[T] = conserto testado em still numa cópia temporária (já apagada). [N] = não testado. `checar` não foi rodado com os consertos.

## Graves (tudo em historia.ts)
- G1 gancho, q37–60 e q125–140: o secretário cai cortado na borda direita e, em "prize", levanta e sai do quadro. O pagamento da frase some.
  - [T] `QUEDA = fixa([-0.6, 2.6, 9.3], [-0.65, 2.1, -2], 40)`; `RUA = fixa([-0.6, 1.9, 9.3], [-0.6, 1.9, -2], 40)` (também resolve q800, "secretary" cortado)
  - [T] `levanta` do fab de 'prize' para `['last', 1]`; `positivo` de 'for' para 'prize'
  - [N] opcional: `segura: { fab: 'medalhao' }` em 'prize', para o prêmio aparecer
- G2 q1119–1235 "bread": o `pao` não tem desenho em render/formas.ts e sai como CAIXOTE de madeira. Não é tamanho.
  - [T] `p: { tipo: 'cesta-paes', em: 'centro', escala: 1.8, alto: 4 }`; câmera `frente(0, 8.8)` (padre e l2 inteiros)
- G3 q1338–1420 "what saved them": o fab não aparece (o motor o empurrou para x=3.1) e o slav está cortado.
  - [T] `slav: 'centro@0,1'`; câmera `frente(0, 8.6)`
- G4 q140–380 sala: fab cortado à direita; a carta citada é um risco na borda esquerda.
  - [T] cena "You see" `naSala(0.4, 6.3, 62)`; cena "They're" `naSala(0.3, 6.3, 64)` e `segura: { l1: 'papel' }`
- G5 q523–600: l2 cortado na borda esquerda.
  - [T] `l2: 'esquerda@-0.6,1.4'`; `naSala(0.35, 6.3, 54)`
- G6 q811–890: mart e slav cortados.
  - [T] `fixa([0, 1.7, 7.4], [0, 1.25, 0])`
- G7 q1205 (padre) e q1540 (fab): o braço do `aponta-cima` risca o rosto. Olhar para a câmera NÃO resolve (testado).
  - [N] trocar por `levanta-mao` em 'heaven' e 'everything.'; conferir os dois quadros
- G8 q1596–1612 "war": explosão e fumaça engolem os quatro.
  - [T] `fxEscala: 0.6`

## Leves
- q632–810: l2 não aparece na janela (empurrado para x=1.4). [T] `l2: 'quarto-2@0.4,-0.75'` nas duas cenas
- q1066: fab atrás do monte e puff fora do lugar. [T] monte `desloca: [0.5, -0.25]`, fx `puff:centro@0.5,-0.25`
- "angels" é só brilho; não há peça de anjo no catálogo.
- "seventy-foot drop" com janela de 1º andar: licença de estilo.
- O livro do secretário não se vê; só 2 tipos de plano; medalha fina de perfil em q1708.

Fatos do roteiro conferem com fontes.md.

# Revisão final do final.mp4 (30/12)
VEREDITO: REPROVADO por 1 grave, só no gancho (q0–139). Gancho 7/10; 8/10 com o remendo. G2–G8 da pré-revisão: resolvidos.

## Grave: gancho, q0–139
A lente 44 deixou o mart com 14% da altura em q0 e muito telhado; em "prize" (q118–139) nenhum prêmio aparece e o fab fica parado. Testado em stills:
- `QUEDA = fixa([-0.7, 2.6, 9.3], [-0.72, 2.1, -2], 40)` (RUA fica como está)
- `{ em: 'prize', segura: { fab: 'medalhao' }, gesto: { fab: 'mostra' }, extra: { mart: 'estrelas', slav: 'estrelas' } }`
- `npm run remendo janela-praga -- --de 0 --ate 139`

## Marcas
- q0–6 boneco-minusculo: REAL. Com o conserto sobra só q0, a 16%: aceitável.
- q1487–1498 e q1952–1974 foco-fora: FALSO. O secretário sai correndo de propósito e os lordes seguem no quadro.
- q313 carta: FALSO. O papel está na mão do lorde.
- Por isso revisao-auto.json seguirá ok:false mesmo após o remendo.

## Leves
- q1072–1098: l2 estica o braço para o lado contrário ao monte.
- "angels" só com brilho; medalha fina de perfil (q1702–1782); pouca variedade de plano.

Técnica: 1975 quadros, 65,83 s, -14,1 LUFS.
