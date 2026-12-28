# Rodada automática na nuvem: 2 Shorts por dia

Canal **Plot Twist Club**, hashtag **#WaitWhatTales**. Vídeo em inglês; notas em português. andre viaja até >= 4/jan/2027: **postar sem aprovação, não perguntar nada**. Só falar com ele se algo falhar (1-2 linhas).

## Regras (26/12)
- **2 vídeos por dia**, os mesmos no TikTok e no YouTube, agendados para **14:00 e 17:00 de Brasília do dia seguinte**.
- A rodada conta o que já está agendado para o dia seguinte (`dados/posts.jsonl` + Buffer) e faz **só o que falta** (com os 2 horários ocupados, encerre).
- **1 história por vez.** Antes de começar, leia `dados/em-andamento.md`: se outra conversa está tocando uma história, não toque nela. Antes de criar história nova, retome as já começadas ali que estiverem mais perto de passar.
- Reprovado não vai ao ar e não se larga. **Sem limite de versões:** conserte só o que o revisor apontou (crie a peça se faltar) e refaça a mesma história até passar, reaproveitando voz, cenário e quadros já renderizados (`npm run remendo`) quando o trecho não mudou.
- Grátis apenas. Nunca repostar vídeo já em `dados/posts.jsonl`. Se `dados/fila-postar.md` tiver `pendente`, poste esse antes.
- Gancho: perigo/surpresa em ação no 1º segundo; cada frase puxa a próxima; humor/opinião própria; variar estrutura, lugar e elenco. Não repetir o esqueleto do vídeo anterior.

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
| `montador` | Sonnet | escreve e conserta a `historia.ts` |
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
2. `planejador` (Opus), em história nova: `dados/fila-de-historias.md` + `molde/PARTIR-DO-MOTOR.md` (só o que o motor desenha). Fatos e URLs em `projects/<nome>/fontes.md`; `processo.md` (<= 10 linhas, verdadeiro); `tabela.md` (frase | ação visível | peça/gesto existente): frase sem peça é reescrita ou ganha peça nova.
3. Em `molde/`: `npm run novo <nome>` → `roteiro.txt` → `voz` → `montador`: `historia.ts` (seguindo `tabela.md`) → `operario`: `validar` + `checar` + `cobertura` (0 GRAVE) + `stills`.
4. **Pré-revisão** (subagente `revisor`: roteiro + stills): renderize só com gancho >= 8.
5. `npm run final <nome>` → `python3 molde/tools/revisar.py projects/<nome>` → `bash nuvem/folhas-revisor.sh <nome>` → `revisor` (gancho >= 8, sem falha grave). Vereditos em `projects/<nome>/REVISAO.md`. Mesma falha grave 2 vezes: `planejador` em modo REPLANEJAR antes de outro render.

## Publicar
1. `bash nuvem/publicavel.sh <nome>` (já põe o "FOLLOW FOR MORE" com voz) → `publicar/<data>-<nome>.mp4`.
2. Ramo `publicar` (só vídeos, recriado, 12 mais recentes; nunca apague vídeo ainda agendado):
   `rm -rf /tmp/pub && mkdir -p /tmp/pub/publicar && cd /tmp/pub && git init -q -b publicar`, copie os mp4, commit, `git remote add origin https://github.com/AndFeroz/molde-videos && git push -q -f origin publicar`. Confira o link raw com `curl -sI`.
3. Buffer (`upload_asset` por URL, depois `create_post`, mode customScheduled, dueAt no horário livre de amanhã, 14:00-03:00 ou 17:00-03:00): TikTok dos 2 vídeos; YouTube (type short) de só 1 por dia. YouTube do outro: Windsor `youtube_upload_video` (`private` + `publish_at` no mesmo horário). Grátis: 1 por dia em cada. TikTok: frase-gancho + #WaitWhatTales + 4-6 hashtags, marcar IA. YouTube: título <= 70 com gancho + #shorts, 1 linha, hashtags, fontes.
4. Se o Buffer falhar: reagende 1 vez; depois Taisly (`taisly_auth_status` mostra o saldo) ou, no YouTube, Windsor se ainda não usado naquele dia.
5. Linha em `dados/posts.jsonl` {data,nome,titulo,tema,gancho,duracao_s,horario,buffer_ids,url_video}; 1-2 linhas em `dados/rodadas.md`; tire a história de `dados/em-andamento.md` (vazio = "nada pendente").

## Git
Commit por etapa (sem mp4/wav) e `git pull --rebase origin main && git push origin HEAD:main`. Peça nova: `npm run testar` e 1 linha em `molde/LICOES.md`.

## Métricas (rápido, antes da história)
`dados/aprendizados.md`; pelo Buffer, preencha em `posts.jsonl` só os posts com mais de 24 h sem números.
