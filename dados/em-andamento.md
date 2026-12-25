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
