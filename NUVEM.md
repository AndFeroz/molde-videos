# Rodada automática na nuvem

Canal **Plot Twist Club**, hashtag **#WaitWhatTales**. YouTube em **inglês**, TikTok em **português**; notas em português. andre viaja até >= 4/jan/2027: **postar sem aprovação, não perguntar nada**. Só falar com ele se algo falhar (1-2 linhas).

## ESTILO EM VIGOR (andre, 1/jan/2027): 3D "In this town". VALE MAIS QUE TUDO ABAIXO (blocos 2D, molde 2D, voz em português e fotos por IA foram reprovados)
**TESTE DE 4 FORMATOS em curso: dados/plano-formatos.md manda no que produzir em cada horário (o 3D "In this town" é o formato A; o D, estilo Ricks Clips, é a exceção à regra de não usar personagens chapados).**
andre: "faz que nem os virais e posta tudo". Postar sem aprovação, só se estiver no nível do vídeo `mentira-3d-en` (1º aprovado por nós).
- Tudo em inglês (TikTok também): voz, legendas, título. Série "In this town, ...", 25-40 s, roteiros `blocos/historias/<h>-en/roteiro.json`.
- Referências (miniaturas): youtube.com/@inthistownq5v0/shorts e @goopie_yt (cenário cheio, gente ao fundo, ação no quadro 0, legenda de 2-3 palavras com destaque amarelo).
- Como fazer: `bash nuvem/preparar.sh`; `pip install bpy`; `source nuvem/env.sh`; `python3 blocos/voz.py <h>-en`. Em `b3d/`: copie `cena.py` para `cena_<h>.py`, mantenha a biblioteca (Boneco, casa, rua, vizinhanca, povo...) e troque só o json lido, os lugares/personagens e as cenas (`pose_at`). Folha de conferência: `bash folha.sh 1,4,9,...` (troque o nome do arquivo nele). Render: `SPP=8 RX=504 timeout 585 python3 cena_<h>.py /tmp/b3d/<h> 0 900` repetido em primeiro plano (pula quadros prontos; ~9 s/quadro, ~1h45 por vídeo). Depois `montar.py /tmp/b3d/<h> saida.mp4` (ajuste a pasta do json e os efeitos) com `cp /usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf /tmp/b3d/font.ttf`.
- Nunca deixar personagem não posicionado na origem (aparece na rua principal).
- Publicar: mp4 em `publicar/` no ramo `publicar` (acrescente, sem recriar); TikTok pelo Buffer, YouTube pelo Windsor (1/dia, `publish_at`). Se o Metricool tiver YouTube conectado (getBrandSettings), use-o para o 2º YouTube (andre prefere 2 YouTube + 1 TikTok); senão 1 YouTube + 2 TikTok.

## Meta (andre, 30/12): 10 mil inscritos em 20 dias. PADRÃO NOVO, vale mais que qualquer regra antiga
Os vídeos antigos param em ~1.000-1.700 views porque ~40% passam direto no começo. No TikTok, mais de 90% de quem vê está no Brasil (dado de 2 vídeos).
0. **A partir de 1/jan o estilo principal é o de BONECOS DE BLOCOS** (`blocos/`, seção abaixo); o motor antigo (`molde/`) fica para as dublagens das 14:00 e como reserva.
1. **Uma história nova por dia, 17:00**: português no TikTok e, no dia seguinte, a mesma em inglês no YouTube. **14:00, só TikTok:** vídeo antigo dublado (nunca fogo, sino nem cortinas). A tabela de `dados/fila-de-historias.md` diz o que vai em cada dia.
2. **Gancho = "Ele/Ela fez X absurdo, e deu Y contraditório"**, com a ação JÁ acontecendo no quadro 0, rosto grande e legível, e a pergunta respondida só no fim. Nada de data, lugar ou "imagine" antes disso. Um acontecimento só, nunca lista de fatos.
3. **Faixa com o gancho** nos primeiros 2,6 s: `projects/<nome>/capa.json` = `{"texto":"LINHA 1\nLINHA 2","parte":1,"idioma":"en"}` (`parte` só quando houver; até ~16 letras por linha). Fazer uma também no `-pt`.
4. **Parte 2:** a parte 1 responde o seu gancho e abre uma pergunta maior; a parte 2 sai no dia seguinte e tem que funcionar sozinha.
5. **Curtir e seguir só na ÚLTIMA frase**, ligados à história ("Curte se você também roubava", "Segue pra não perder"), com imagem em movimento. Os botões aparecem sozinhos na palavra falada (`nuvem/telas.py`). Nunca mais o cartão parado de FOLLOW; pedir no meio derruba a retenção.
6. Ritmo: ~3,7 palavras/s, 50 a 62 s, algo novo na tela a cada ~2-3 s, imagem clara.
7. O título diz o absurdo, não o tema: "He Won the Marathon by Car".

## Blocos (estilo principal desde 1/jan)
Série "Nessa cidade..." / "In this town...": cada vídeo é uma regra absurda nova. 28 a 38 s. Bonecos ORIGINAIS nossos: nunca nome, logo, roupa ou item de Roblox, nem #roblox.
1. Roteiro: já pronto na fila. Regra na 1ª frase com o efeito acontecendo no quadro 0 e rosto grande; 3 ou 4 piadas que escalam (uma com o prefeito); virada com a família; "Comenta X" + "E segue, que amanhã essa cidade tem outra regra".
2. `source nuvem/env.sh`; `python3 blocos/voz.py <h>` (mostra o tempo de cada palavra) → `montador` escreve `historia.js` e `sons.json` no modelo de `mentira` (cenas em função do tempo, âncoras com `em('palavra', n)`, `L` com os textos e o botão `segue`) → `python3 blocos/som.py <h>` → `node blocos/render.mjs <h> --folha 24` (10 s) e olhe a folha → conserte.
3. `node blocos/render.mjs <h>` (~2 min) → `blocos/saida/<h>/video.mp4`. O `revisor` olha 1 quadro por segundo: rosto tapado por texto, coisa flutuando, legenda × imagem, piada legível. Copie para `publicar/<data>-blocos-<h>.mp4` (NÃO usa publicavel.sh: faixa e botão já estão dentro).
4. Inglês: `<h>-en` no modelo de `mentira-en`; confira a folha.
5. Descrição: sem prometer fato real (é ficção). YouTube: "não é para crianças" (`made_for_kids: false`), público geral.

## Regras
- A rodada conta o que já está agendado para o dia seguinte (`dados/posts.jsonl` + Buffer) e faz **só o que falta** (com os horários ocupados, encerre).
- **1 história por vez.** Antes de começar, leia `dados/em-andamento.md`: se outra conversa está tocando uma história, não toque nela. Antes de criar história nova, retome as já começadas ali que estiverem mais perto de passar.
- Reprovado não vai ao ar e não se larga. **Sem limite de versões:** conserte só o que o revisor apontou (crie a peça se faltar) e refaça a mesma história até passar, reaproveitando voz, cenário e quadros já renderizados (`npm run remendo`) quando o trecho não mudou.
- Grátis apenas. Nunca repostar vídeo já em `dados/posts.jsonl`. Se `dados/fila-postar.md` tiver `pendente`, poste esse antes.
- Cada frase puxa a próxima; humor/opinião própria; variar estrutura, lugar e elenco. Não repetir o esqueleto do vídeo anterior.

## Economia de tokens (andre, 26/12)
- Não releia arquivo ou imagem já vistos. Use `grep`/trechos; não leia `molde/LICOES.md` nem `CATALOGO.md` inteiros.
- Comando longo (render ~15 min): **um único** comando que espera até o fim; sem ficar consultando. Nunca dois renders juntos.
- Folha de stills uma vez por versão; depois, abra só os quadros que o revisor apontou. Trecho: `npm run clipe <nome> -- --de A --ate B` / `npm run remendo`.
- Poucas atualizações de status.
- Revisor: confere só o que mudou + 1 passada final completa. Subagentes `fidelidade`/`cenario` só na 1ª versão.

## Quem faz o quê (andre, 28/12: Opus planeja, Sonnet executa, Haiku no braçal)
| Papel | Modelo | Faz |
|---|---|---|
| `planejador` | Opus | história, roteiro, `tabela.md`; replaneja quando a mesma falha grave volta |
| `montador` | Opus (andre liberou 30/12) | escreve e conserta a `historia.ts`: é aí que a qualidade da imagem se decide |
| conversa principal | o da tarefa (ideal: Sonnet) | só coordena: voz, render, publicação, git |
| `fidelidade`, `cenario` | Sonnet | ajustes na `historia.ts`, só na 1ª versão |
| `operario` | Haiku | preparar, validar, checar, cobertura, stills, buscas; devolve só o resumo |
| `revisor` | Opus | pré-revisão e revisão final (a régua não baixa) |

- Não planeje nem escreva `historia.ts` na conversa principal: `planejador` faz a tabela, `montador` executa e conserta. Isso vale mesmo se a conversa principal estiver em Opus.
- Junte os comandos num só pedido ao `operario`; comando único e curto, rode direto.
- Se um desses agentes não aparecer na sessão, use um agente genérico com o mesmo modelo e mande ler `.claude/agents/<nome>.md`.
- Na linha de `dados/rodadas.md`, anote `opus+sonnet+haiku`, o nº de versões até aprovar e se o limite do plano acabou.

## Fazer (um vídeo por vez, até preencher os horários que faltam)
1. `operario`: `bash nuvem/preparar.sh`. Se falhar, anote em `dados/rodadas.md` e pare.
2. História com `ideia.md` pronta (ver a fila): roteiro EN/PT já escrito pelo Opus, **não reescreva**; o `planejador` só faz `tabela.md` e confere os fatos da `ideia.md`. História sem roteiro: `dados/fila-de-historias.md` + `molde/PARTIR-DO-MOTOR.md` (só o que o motor desenha). Fatos e URLs em `projects/<nome>/fontes.md`; `processo.md` (<= 10 linhas, verdadeiro); `tabela.md` (frase | ação visível | peça/gesto existente): frase sem peça é reescrita ou ganha peça nova.
3. Em `molde/`: `npm run novo <nome>` → `roteiro.txt` → `voz` → `montador`: `historia.ts` (seguindo `tabela.md`) → `operario`: `validar` + `checar` + `cobertura` (0 GRAVE) + `stills`.
4. **Pré-revisão** (subagente `revisor`: roteiro + stills): renderize só com gancho >= 8.
5. `npm run final <nome>` → `python3 molde/tools/revisar.py projects/<nome>` → `bash nuvem/folhas-revisor.sh <nome>` → `revisor` (gancho >= 8, sem falha grave). Só então o português: `npm run dublar <nome>` (lê `roteiro-pt.txt`, mesmo número de linhas do inglês; as cenas se ajustam sozinhas) → `capa.json` no `-pt` → `voz <nome>-pt` → `validar` → `final <nome>-pt` → olhar uma folha de stills. Vereditos em `projects/<nome>/REVISAO.md`. Mesma falha grave 2 vezes: `planejador` em modo REPLANEJAR antes de outro render.

## Publicar
1. `bash nuvem/publicavel.sh <nome>` e `... <nome>-pt` (põem a faixa e os botões; abra 1 quadro do começo e 1 do fim) → `publicar/<data>-<nome>.mp4`.
2. Ramo `publicar` (só vídeos, recriado, 12 mais recentes; nunca apague vídeo ainda agendado):
   `rm -rf /tmp/pub && mkdir -p /tmp/pub/publicar && cd /tmp/pub && git init -q -b publicar`, copie os mp4, commit, `git remote add origin https://github.com/AndFeroz/molde-videos && git push -q -f origin publicar`. Confira o link raw com `curl -sI`.
3. Buffer (`upload_asset` por URL, depois `create_post`, mode customScheduled, dueAt no horário livre de amanhã, 14:00-03:00 ou 17:00-03:00): **só TikTok**, os 2 vídeos em português. YouTube: Windsor `youtube_upload_video`, account `225457` (`private` + `publish_at` 17:00), 1 por dia; o limite zera 05:00 de Brasília. O Buffer NÃO publica YouTube no grátis. TikTok: legenda em português com a frase-gancho + #WaitWhatTales + 4-6 hashtags, marcar IA. YouTube: título <= 70 com gancho + #shorts, 1 linha, hashtags, fontes.
4. Se o Buffer falhar: reagende 1 vez; se o Windsor disser limite, agende para tentar depois das 05:00 (`send_later`). Taisly está zerado.
5. Linha em `dados/posts.jsonl` {data,nome,titulo,tema,gancho,duracao_s,horario,buffer_ids,url_video}; 1-2 linhas em `dados/rodadas.md`; tire a história de `dados/em-andamento.md` (vazio = "nada pendente").

## Git
Commit por etapa (sem mp4/wav) e `git pull --rebase origin main && git push origin HEAD:main`. Peça nova: `npm run testar` e 1 linha em `molde/LICOES.md`.

## Métricas (rápido, antes da história)
`dados/aprendizados.md`; pelo Buffer, preencha em `posts.jsonl` só os posts com mais de 24 h sem números.
