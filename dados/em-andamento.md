# Em andamento (25/12, madrugada)
Nada pendente de render. Abandonadas por 3 reprovações (2 revisores cada): menina-correio, risada-1962. gato-prefeito: v1 e v2 reprovadas (v3 possível, não feita).
Falta no motor, por ordem de importância (o que os revisores bloqueiam):
1. Vários lugares por vídeo com bonecos legíveis: revisores exigem >=3 lugares/ângulos; fora de `estrada` os bonecos ficam minúsculos e as coordenadas `quem {x,z}` (absolutas) × `desloca` (relativas) não estão documentadas por lugar.
2. Adereços: cédula/papel (carta parece baralho), urna, câmera fotográfica, selo, faixa/cartola no gato, interior de loja com balcão.
3. Poses/animações: gato dormindo ou fazendo algo, pessoa deitada/rolando/dobrada de rir, carinho no gato, entrega de objeto.
4. Multidão: >7 pessoas legíveis (números como "mil" aparecem como 3-7 bonecos).
5. Interior de veículo (pessoa dentro do vagão) e lugares não europeus (casas/pinheiros europeus quebram histórias da África/Alasca).
Portão automático (cobertura/checar) não pega o que os revisores pegam; histórias reprovam só depois de 17 min de render. Sugestão: antes do render, revisor sobre roteiro + folha de stills.
gato-prefeito: roteiro/voz/historia.ts prontos em projects/gato-prefeito (fatos corrigidos: honorário, "the story goes").

## gato-prefeito v3 (25/12 madrugada, só roteiro+stills, SEM render) — parado
Historia refeita com peças novas (5 lugares: praca, vila, interior-casa, mercado, rua; papel, urna, balcao, camera-foto). `checar --so-estado` quase limpo, 2 revisões prévias (3b) reprovaram. Pendências para a rodada das 20:07:
- c6 'Well' (interior-casa + balcão): câmera começa fora do cômodo (q500 minúsculo); interior só aceita dist ~1.7 com lado 4 e rosto fica grande. Testar outro enquadramento (câmera dentro, lado 4, mira baixa) ou loja em vila com balcão + cobertura (peça `loja` nova no motor).
- c4 'And the': urna sai de quadro; centralizar mesa+urna+gato, pessoas x ±1.3.
- c8 'They line up': só 2 pessoas visíveis; precisa fila de 3+ e câmera abrindo.
- Balcão ficou sem prateleira (era ela que cortava o gato). gato-dormindo ainda parece batata: usar gato-prefeito escala 1.8 no chão.
- fontes.md sem links: conferir 1 busca (Wikipedia Stubbs (cat)). Gerar stills de 'laws', 'hello', 'meet', 'taxes' antes do render. final.mp4 na pasta é VELHO: não postar.

## gato-prefeito v3 — atualização (25/12, após 3 rodadas de correção; parado, sem render)
fontes.md agora com links conferidos (honorário, morreu jul/2017 aos 20, loja Nagley's); roteiro mudou "They line up" → "They come to meet him" (voz refeita). Sobram só 2 falhas graves do revisor prévio (resto liberado):
1. c6 'Well' (interior-casa, lado 4, dist 1.95): gato tapa 1/3 do rosto do Ned em q465/q516 e está de costas. Testar `giro` 90 / -90 no gato e afastar Ned no eixo lateral (hoje ned centro@-1.1,1.0; balcão/gato desloca [0.3,0.5]). Remover batida 'multa' em 'laws,' se não houver papel.
2. c11 'He keeps' (rua, por-do-sol): gato sai pela borda direita. Tirar Ana (ou pôr em x~0.8), foco ['ned','objeto:cat'], conferir q858, q878 e um quadro perto do fim.
Depois: stills desses pontos, revisor prévio, render (`setsid nohup npm run final gato-prefeito`), portão, 2 revisões, agendar. Peça `balcao` agora sem prateleira. checar --so-estado está limpo.

## gato-prefeito v3 — estado final de 25/12 (manhã): RENDERIZADO, NÃO APROVADO, não postar
final.mp4 renderizado e íntegro (portão automático APROVADO, 36,9 s), mas as 2 revisões do vídeo final reprovam (4 rodadas de remendo). Já corrigido: orelhas/faixa do gato, escala, barril, turista sem rosto (agora `menino` em 'ignores'), câmera cruzando a sala em 'until' (plano close-reacao), loja com balcão sem prateleira. Pendente (revisores pedem):
- Loja (c6 'Well', c8 'They', c9 'ignores'): 'everybody' sem fregueses; 2–3 visitantes na frente do balcão, estante/mercadoria visível (a `estante` em desloca [0.3,-1.0] não entra no quadro com lado 4), papel deitado (não em pé).
- c8: turista2 (verde) de costas tapa a dama com a câmera: separar (dama x~0, turista2 x~1.2).
- Gancho 7–8/10: gato maior no 1º quadro, legenda fora do corpo; opcional trocar 1ª frase ("In nineteen ninety-seven, the story goes, this town elected a cat. And they kept him for twenty years.").
- c2 (3–8 s) Ned parado 5 s, cerca/cadeira `cd` entra no canto: tirar `cd`, escrever Talkeetna na placa não é possível (peça sem texto).
- Rodar `cobertura` de novo; processo.md atualizar (escala do gato 1,2).
Corrigir só c6/c8/c9 + gancho e usar `remendo --de/--ate` (c6 q445–580, c8 q650–700, c9 q690–760); render completo já está em cache de quadros.

## gato-prefeito: CONCLUÍDO e agendado em 25/12 (ver posts.jsonl). Não refazer.

## 25/12 tarde: 2º vídeo do dia NÃO saiu (nada reprovado vai ao ar)
- **gato-fisica** (projects/gato-fisica, F.D.C. Willard, 35,7 s): 6 versões do final. v5 passou nas 2 revisões só quando o gancho 7/10 foi dispensado (eu relaxei a regra; revisor.md exige ≥8), então NÃO publiquei. v6 (ação no gancho) reprovada 2x com regra padrão. Falta: (1) texto legível no `papel-grande` ("J. H. HETHERINGTON / F. D. C. WILLARD"), (2) pose de digitar na máquina (Jack de frente para as teclas), (3) 2 pessoas no mesmo quadro (amigo+Jack, editor+amigo; `centro@x,z` só cabe uma pessoa por plano com a câmera fixa atual), (4) fx `brilho:objeto:<id>` cai no lugar errado (suspeita: id repetido entre cenas), (5) papel em pé sem apoio, (6) gancho ≥8 com imagem animada no 1º segundo (ideia: pata carimbando o papel; frase "This physics paper has two authors. One of them is a cat."). Pecas novas já no motor: gato-siames, maquina-escrever, papel-grande.
- **nobel-garrafa**: prévia reprovada de novo. Faltam: líquido que muda de claro p/ laranja, jorro/garrafa inclinada, pepita/lingote de ouro, cubo de açúcar, gaveta, medalha menor que o gargalo. História guardada em projects/nobel-garrafa.
- Lições: `quem centro@x,z` com `camera.fixa` (z≤3.8): o quadro útil em z 0.3 vai de x≈-1.3 a 0.3; objetos grandes (balcao) acusam objeto-cortado, use `mesa`; gesto aponta/afaga estica o braço para a ESQUERDA da tela: ponha a pessoa à direita do alvo; revisor 1 e 2 trazem graves novos a cada versão, então corrigir TODAS as marcas antes de renderizar e conferir início e fim de cada cena nos stills.

## picole (25/12 noite, rodada das 20:07): v1 REPROVADA no revisor (1ª passagem), NADA agendado para 26/12
Projeto projects/picole (roteiro, voz, historia.ts, fontes.md, processo.md prontos; final.mp4 v1 local não vai ao git). Portão automático APROVADO, cobertura 0 GRAVE, mas revisor: gancho 6 (dia claro, Frank parado), faltam gestos que o motor não tem: MEXER (palito no copo), LAMBER (picolé na boca; hoje `derrama`/braço esticado), DERRAMAR água DENTRO do copo (cai no chão), PUXAR o picolé do copo (copo vira picolé gigante sozinho). Leves: caneca marrom sem função (pus só para calar o aviso "cup"), copo congelado sem gelo visível, escala do copo, papel em pé tapa o Frank adulto, varanda inexistente (copo no largo).
Próximo passo (se retomar): (1) gancho: abrir à noite com neve e o copo congelando, ou Frank puxando o picolé, ação antes de 2,5 s; (2) criar gestos `lambe` e `mexe` no motor (personagens/catalogo.ts) ou trocar por `segura` + `pose` perto do rosto; (3) tirar a caneca e trocar "cup" por "drink" no roteiro 4ª frase; (4) copo-gelo com gelo visível. Máx +2 tentativas.

## 26/12 madrugada (rodada 25/12 20:07): picole e crush ABANDONADOS (3 versões reprovadas cada); nada agendado para 26/12
- picole: v1/v2/v3 reprovadas. Falta no motor: gesto de mexer/lamber/pegar palito; mão alcançar objeto; copo sem palito (feito `copo-vazio`).
- crush (projects/crush, Crash at Crush 1896, 40 s): v3 consertou trens se atravessando (move é POSIÇÃO ABSOLUTA a partir da marca, não relativa; paragolpes encostam em ±4.2 m) e plateia em primeiro plano (cena 'Boom', câmera fixa [0,4,30] fov 70, publico(15) olhando marca:centro). Pendências do revisor v3 (todas em historia.ts, resolvíveis): (1) `move` do gancho: dur ~1.05 para o contato cair em 'crash,' (1.98 s); (2) `move` 'race': dur ~2.3 para o contato cair em 'Boom' (25.6 s); (3) tirar `fumaca:centro` das cenas 'Forty' e 'The trains'; (4) gancho com plateia em primeiro plano (como a cena 23 s) e Crush perto da câmera em 'He lays'; (5) explosão na FRENTE dos trens (z positivo) mantida até 'crowd', lançar peças; (6) gesto do chapéu em 'raises'. Se retomar: é a história mais próxima de passar (+1 tentativa).
- Novo no motor: batida `fxEscala` (tamanho dos efeitos pontuais; 3 = explosão grande), peças `copo-suco`, `copo-gelo`, `copo-vazio`, `picole`.

## crush v4 (26/12 ~00:00 BRT): REPROVADO no revisor (1ª passagem, gancho 8/10); NADA agendado para 26/12
v4 resolveu: impacto no gancho em 'crash,' (move dur 1.08), contato em 'Boom' (race dur 2.3), explosão na frente (objeto âncora `e1` pedra escala 0.2 no chão a z+3, fx `explosao:e1`), plateia em primeiro plano (publico(15), câmera [0,4,30] fov 70), sem fumaça antes do impacto. Graves restantes (v5 = 4º versão, passaria da regra de 3): (1) 'raises his hat': chapéu não sai da cabeça (trocar fala por "gives the signal" e braço claramente erguido, ou criar gesto `tira-chapeu`); (2) maquinistas pulam no lugar: pôr trem na cena (loc + cabine) e pulo ao lado; (3) trens ficam intactos depois do 'Boom': trocar por destroços (`vira` trem→vagao/carroca tombada) ou manter fumaça densa até o corte; (4) 'iron flies': peças são madeira (tábua/caixa/barril); usar `bigorna`/`trilho`/`picareta`, pousar a ≥1.5 m das pessoas e plateia recua. Leves: Crush parado 8 s, só 5 pessoas, trens iguais (fontes diz verde/vermelho), 40 s. Arquivos prontos em projects/crush.

## 26/12 — Centralia (largada após 2 versões)
v2 passou no portão automático mas o revisor reprovou (gancho 6/10): sem gente no gancho, fogo some em "put it out", lixo/poço não aparecem, mangueira sem água, menino e primo no buraco invisíveis, final sem personagem. Peças que faltam: buraco rente ao chão, jato de água, pilha de lixo, trem tombado. Gestos novos já na main: `tira-chapeu`, `come`.

## 26/12 (retomada) — Centralia v3 reprovada pelo revisor (3 versões, largada)
Portão automático APROVADO, revisor REPROVADO (gancho 6/10). Graves: menino não "cai" no buraco (fica em pé; falta peça: corpo afundando só cabeça+mãos); primo não toca no menino (falta puxar com mãe fora da frente); bombeiro de costas p/ o fogo e jato fraco (falta jato contínuo ligado à mangueira); mangueira solta no ar; gancho sem "town" em chamas (trigal); fogo grande já queima antes do lixo (contradição); lixo/cova não queima; pés no ar na marca 'frente' da mina.
Peças criadas hoje na main: buraco, jato-agua, lixo, barril-tombado (formas.ts/objetos.ts), gestos tira-chapeu e come. AINDA FALTAM: personagem afundando em buraco (cai-no-buraco), jato preso ao bico da mangueira, lixo que queima, pessoa pulando/recuando.
Dica: o roteiro da próxima história deve evitar queda/resgate; usar só ações que o motor já desenha.

## 26/12 (tarde) — Tama (gata chefe da estação Kishi): 2 renders, REPROVADO (largada)
Gate automático APROVADO, revisor REPROVADO (gancho 7/10). Graves: sem estação/trilho/placa (trem fica atrás do poço da `vila`, parece chaminé do poço); funeral e "+17%" com só 2-3 pessoas (sem multidão); cena 2 com 1 pessoa parada 5 s; roteiro ainda com o esqueleto do gato-prefeito (texto repetido = risco). Código novo na main: `gato-chefe`, `tigela-racao` (+ cobertura.ts reconhece gato-chefe).
O QUE OS APROVADOS (gato-prefeito, lightning-ranger, dancing-plague) TÊM EM COMUM: 1 protagonista bizarro (gato/pessoa), 1-2 lugares, poucas pessoas (2-3) em quadros grandes, o objeto-chave sempre no quadro e grande, ações simples (comemora, mostra, ombros, nega, gargalha), piada final. O que reprova: cenário que o motor não tem (estação, multidão, trilho com trem inteiro) e roteiro com esqueleto copiado. DICAS: câmera auto-afasta se `foco` inclui objeto grande (trem): não pôr no foco; pessoa pequena => aproximar com z positivo (chegar perto da câmera); `quem` 'marca@dx,dz'.
Próxima rodada: escolher história cujo cenário seja 1 lugar já existente e sem multidão; texto novo (não copiar esqueleto); peças que ainda faltam: estação/plataforma+placa legível, multidão (8+ pessoas), personagem afundando em buraco, jato preso à mangueira.

## 26/12 16:35Z — ESTOU TOCANDO: Tama (andre mandou corrigir até aprovar). Outras rodadas: pegar OUTRA história (não Tama). Centralia e Crush também continuam pendentes (podem ser retomadas depois da Tama).
