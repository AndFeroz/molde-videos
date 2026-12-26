
# Rodada automática na nuvem: 1 Short por rodada

Canal: **Plot Twist Club** (nome do canal; hashtag da marca #WaitWhatTales).

Este arquivo é o pedido de cada rodada agendada (3 por dia). O andre está viajando até pelo menos 4/jan/2027 e **pediu para postar sem aprovação**. Fale em português nas notas; o vídeo é em inglês.

## Modo caveman (andre pediu)
Sem explicações. Faça tudo internamente, resposta final de 1 linha. Só fale com o andre na thread se precisar de algo ou der erro, em 1-2 linhas.

## Proibido
NUNCA agende vídeo que já existe em `dados/posts.jsonl`/`projects/` de antes da rodada (nem o Canary de teste): toda rodada faz um vídeo NOVO e só posta depois de passar o passo 2b (duas revisões). Se a fila estiver vazia, não é motivo para reaproveitar.

## Regra número 1 do andre
**Vídeo que ninguém consegue passar direto**: curiosidade no gancho (1ª frase e 1º quadro), e em tudo depois dele. Cada frase abre uma pergunta que só a próxima responde; nada de introdução, nada de pausa morta. Antes de renderizar, leia o roteiro como um espectador com o dedo no botão de pular: se alguma frase não puxa a próxima, reescreva. Estude `config/analise-ricksclips.md` (ganchos, ritmo e números das referências) para cada roteiro.

## 0. Preparar (≈3 min)
```
bash nuvem/preparar.sh          # npm ci, pacotes Python, modelos Kokoro, variáveis
```
Se algo falhar aqui, anote em `dados/rodadas.md` e pare (não invente vídeo).

## 0b. PRIMEIRO: postar vídeo aprovado que já está pronto (urgente, andre quer hoje)
Se `dados/fila-postar.md` listar vídeo `pendente`: NÃO faça vídeo novo antes. Link raw do ramo `publicar` (curl 200), Buffer `upload_asset` + `create_post` TikTok+YouTube (legenda/hashtags no arquivo, #WaitWhatTales), **postar o mais cedo possível** (agora, `shareNow`/primeiro horário livre; o dia foi perdido), log em `dados/posts.jsonl`, marcar `postado` no arquivo e push em main. Só depois siga para o vídeo da rodada.

## Regras fixas novas (andre, 23/12)
- **TODO vídeo termina com "FOLLOW FOR MORE"** (cartão de 2,6 s + voz "Follow for more, and check out the page!" (nuvem/follow-for-more.wav, Kokoro am_adam)). É automático em `bash nuvem/publicavel.sh <nome>` (chama `nuvem/outro.sh`; não duplica). Se o vídeo foi publicado por outro caminho, rode `bash nuvem/outro.sh entrada.mp4 saida.mp4` antes de subir. **lightning-ranger** (já no ramo `publicar`, sem o final): antes de agendar, baixe o mp4, rode `outro.sh` e republique no ramo `publicar` com o mesmo nome.
- **Reaproveitar o que já existe**: antes de escrever `historia.ts`, leia `molde/CATALOGO.md` e copie personagens (`elenco`), lugares, objetos e trechos de `projects/*/historia.ts` parecidos. Só crie peça nova se faltar, seguindo o LEIAME (dados no motor, `npm run testar`).
- **Aprimorar aos poucos**: em cada rodada, melhore UMA coisa visual barata e reutilizável no motor (mais detalhe num lugar, expressão, roupa, objeto) e anote uma linha em `molde/LICOES.md`. Sem reforma grande.

## 1. Estudar antes de escrever (≈5 min)
1. Leia `dados/aprendizados.md` (o que funcionou e o que não) e as últimas 15 linhas de `dados/posts.jsonl`.
2. Pelo conector **Buffer**, puxe as métricas dos posts publicados há mais de 24 h que ainda não têm números em `dados/posts.jsonl` (views, curtidas, comentários, compartilhamentos e, se vier, tempo médio assistido). Grave os números na linha do post.
3. Se o **Windsor.ai** estiver disponível nesta rodada, puxe do TikTok `average_time_watched` e `full_video_watched_rate`, e do YouTube `averageViewDuration` e `averageViewPercentage`. Isso mostra em que ponto o pessoal sai: tempo médio ÷ duração.
4. A cada 3 dias (veja a data da última análise em `dados/aprendizados.md`), reescreva a seção "Hipóteses atuais" com números: qual tema, gancho, duração e horário seguram mais. Regra de ouro: 70% dos vídeos no que está ganhando, 30% testando algo novo (anote o que está testando).

## 2. Fazer o vídeo (≈75 min, a maior parte é render)
Siga `molde/LEIAME.md` e `molde/LICOES.md` (leia `molde/CATALOGO.md` ao escrever a história). Resumo:
- **Escolha da história: use `dados/fila-de-historias.md`** (só peças que o motor já tem; 1ª ainda não postada). Faça a checagem de viabilidade antes de escrever. Só saia da fila se tiver uma ideia melhor E viável. Real, surpreendente e visual, **fora de `dados/posts.jsonl`** (exceto itens da fila marcados como prontos para render). Cheque os fatos e anote fontes em `projects/<nome>/fontes.md`.
- `cd molde && npm run novo <nome>` → `roteiro.txt` (fórmula: gancho, "You see", escalada, pergunta, explicação com analogia, virada; 55–70 s) → `npm run voz <nome>` → `historia.ts` (≤150 linhas) → `npm run validar <nome>` → `npm run checar <nome>` → **passo 2a (agentes `fidelidade` e `cenario`, `npm run cobertura <nome>` sem GRAVE)** → `npm run stills <nome>` (olhe a folha UMA vez) → `npm run final <nome>`.
- Corrija mexendo só na história. Peças novas no motor só do jeito do LEIAME, com `npm run testar`.
- Regras do andre: nada flutua, fogo nasce onde encosta, **sem zoom exagerado no rosto**, nenhum cenário vazio.
- Se o `final` marcar problema grave (quadro preto, congelado, estourado) e não der para corrigir em 2 tentativas, **não poste**: anote em `dados/rodadas.md`.

## 2a. AGENTES DE DETALHE (obrigatório, ANTES do render e antes da revisão 2x)
O andre achou: mesmo personagem toda hora, fumaça citada sem fumaça, equipamentos deixados sem equipamento, gente correndo que não corre, falta de detalhe. Depois de `validar` e `checar` e ANTES de `stills`/`final` (render custa ~20 min, corrigir a história custa segundos):
1. Subagente `fidelidade` (`.claude/agents/fidelidade.md`) com `Rode fidelidade em <nome>`: faz tudo que a fala cita aparecer na imagem.
2. Depois, subagente `cenario` (`.claude/agents/cenario.md`) com `Rode cenario em <nome>`: varia foco/planos/personagens e enche o ambiente de detalhe.
3b. **Revisão prévia (antes de gastar render):** com a história validada, rode `cd molde && npm run stills <nome>` e chame o subagente `revisor` só com: `Revise o roteiro e as prévias de projects/<nome> (roteiro.txt, historia.ts, relatorios/stills.jpg), sem vídeo final`. Ele confere gancho, fatos, ≥3 lugares/ângulos, adereços que parecem o que a fala diz, bonecos legíveis, fundo repetido. Corrija as falhas apontadas ANTES do `final`.
3. Confirme você mesmo: `cd molde && npm run validar <nome> && npm run cobertura <nome>`. Só siga com **0 GRAVE** (o comando sai com código 1 se houver). Falhas leves: corrija as baratas. Relatório em `projects/<nome>/relatorios/cobertura.txt`.
4. Se o subagente do tipo não existir, use um subagente geral mandando seguir o arquivo. Esses dois e o `revisor` são os únicos subagentes permitidos.
Na correção após reprovação do revisor, rode `cobertura` de novo antes de renderizar.

## 2b. PORTÃO DE QUALIDADE (obrigatório, ninguém supervisiona)
O andre está fora e não vê nada antes de ir ao ar. **Nenhum vídeo é agendado sem passar aqui.** Máximo de **2** novas tentativas por história (cada render custa ~30 min). Se na 3ª versão ainda reprovar, NÃO poste esse vídeo: registre o que falhou em `dados/rodadas.md` e `molde/LICOES.md`, marque a história como `adiada` na fila e **comece outra história da fila na mesma rodada** (a rodada não pode acabar sem vídeo se ainda houver tempo). Falhas LEVES não bloqueiam; só falhas graves ou gancho < 8.
1. Portão automático: `python3 molde/tools/revisar.py projects/<nome>` (duração = plano, sem quadros faltando/congelamento/preto, áudio, marcas do checar). Se REPROVADO, conserte a causa (render quebrado → rode `npm run final` de novo) e repita.
2. Folhas: `bash nuvem/folhas-revisor.sh <nome>`.
3. Revisor independente, **DUAS passagens completas** (o andre exige revisão 2x): chame o subagente `revisor` (`.claude/agents/revisor.md`; se o tipo não existir, use um subagente geral mandando seguir esse arquivo) com `Revise projects/<nome>`, e depois chame **outro subagente novo** (sem ver o veredito do primeiro) com o mesmo prompt. Na 2ª passagem acrescente: `confira também por extração de quadros exatos (ffmpeg -ss) os momentos de risco: início de cada cena, falas importantes, qualquer personagem perto de parede/objeto`. Os dois devolvem APROVADO/REPROVADO com falhas e quem arruma.
4. Se REPROVADO: corrija **todas** as falhas graves (história, gancho/roteiro, ou peça do motor conforme o LEIAME), rode de novo `validar`, `checar`, `final` (ou só o necessário), o portão automático, as folhas e chame o revisor outra vez (subagente novo). Falha de gancho: reescreva o roteiro e refaça a voz.
5. Só avance para o passo 3 se **as duas passagens APROVAREM** na mesma versão do vídeo. Qualquer correção reinicia as duas passagens. Guarde os 2 vereditos em `projects/<nome>/REVISAO.md`.
Falhas recorrentes que o revisor achar: anote em `molde/LICOES.md` (uma linha) e, se for do motor, conserte o motor (com `npm run testar`) para nunca mais acontecer.

## 3. Publicar (≈5 min)
1. Comprima para postar: `bash nuvem/publicavel.sh <nome>` → `publicar/<AAAA-MM-DD>-<nome>.mp4` (≤ 60 MB).
2. Publique o link: o ramo `publicar` é um ramo à parte só com vídeos, recriado a cada vez (não acumula histórico). Mantenha os 12 vídeos mais recentes:
   ```
   rm -rf /tmp/pub && mkdir -p /tmp/pub/publicar && cd /tmp/pub && git init -q -b publicar
   # copie para /tmp/pub/publicar/ os 11 mp4 mais recentes que já estavam lá (baixe do raw se preciso, veja dados/posts.jsonl) + o novo
   git add -A && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q -m "Vídeos para postar"
   git remote add origin https://github.com/AndFeroz/molde-videos && git push -q -f origin publicar
   ```
   O link é `https://raw.githubusercontent.com/AndFeroz/molde-videos/publicar/publicar/<arquivo>.mp4` (testado: responde 200). Confira com `curl -sI`. Se o Buffer recusar o link (tipo de arquivo), tente `https://cdn.jsdelivr.net/gh/AndFeroz/molde-videos@publicar/publicar/<arquivo>.mp4`. Nunca apague um vídeo que ainda está agendado no Buffer.
3. Pelo conector **Buffer**, crie o post do **mesmo vídeo** no **TikTok** e no **YouTube** com esse link, agendado para o próximo horário livre da grade abaixo:
   - Grade (horário de Brasília): **14:00, 19:00, 22:00** (público dos EUA: meio-dia, 17h e 20h em Nova York).
   - Legenda TikTok: frase-gancho curta que dá vontade de assistir + **sempre** a hashtag da marca **#WaitWhatTales** (em todo post, nas duas redes) + 4 a 6 hashtags (#history #storytime #didyouknow #animation + 1 ou 2 do tema). Marque **conteúdo gerado por IA** se a opção existir.
   - YouTube: título ≤ 70 caracteres com o gancho + `#shorts`; descrição com 1 linha, as mesmas hashtags e as fontes.
4. Acrescente uma linha em `dados/posts.jsonl`: `{"data","nome","titulo","tema","gancho","duracao_s","horario","buffer_ids","url_video"}`.
5. Commit de `projects/<nome>/` (sem mp4/wav), `dados/` e qualquer peça nova do motor no ramo principal, e push.

## 3b. NÃO avisar o andre a cada vídeo (ele pediu, gasta token)
Não mande mensagem na thread nem anexe vídeo. Só registre em `dados/rodadas.md` (e `dados/posts.jsonl`) o que foi agendado, com os links. Só fale com ele na thread se algo **falhar** (Buffer desconectado, limite do plano acabando, render quebrado repetidamente), em 2 linhas.

## Economia do limite do plano (o limite semanal tem que durar a semana)
- Subagentes permitidos: `fidelidade` e `cenario` (passo 2a, só edição de texto, barato) e `revisor` (passo 2b). Leia só os arquivos citados aqui. Olhe as folhas de imagem uma vez cada; no máximo 2 rodadas de correção na história.
- Anote em `dados/rodadas.md` quanto tempo a rodada levou e se apareceu aviso de limite.
- Se uma rodada anterior registrou que o limite acabou, ou a fila do Buffer está cheia, não faça vídeo novo: só estude as métricas, registre e termine.

## 3c. Plano B de postagem (o andre pediu: se o Buffer falhar, poste você mesmo)
No início de cada rodada (passo 1), confira pelo Buffer o status dos posts dos últimos 3 dias. Se algum **falhou**, ou o horário passou e não saiu, ou o Buffer está desconectado:
1. Tente reagendar no Buffer uma vez.
2. Se continuar falhando, use o conector **Taisly** (conta grátis, só **5 posts no total**, é reserva): `taisly_platforms_list`; se TikTok/YouTube não estiverem ligados lá, registre em `dados/rodadas.md` e avise o andre em 2 linhas na thread (só nesse caso). Se estiverem, `taisly_posts_validate` e depois `taisly_posts_create` com `confirmed: true`, o mesmo link público, mesma legenda/hashtags, TikTok com `is_aigc: true` e `status: PUBLIC_TO_EVERYONE`, YouTube `public`. Conte quantos posts do Taisly já foram usados.
3. Registre tudo em `dados/rodadas.md`.

## 3d. Recuperar o horário perdido
No passo 1, leia o fim de `dados/rodadas.md`: se a rodada anterior não postou, esta rodada tem prioridade máxima em ter um vídeo aprovado e agendado no próximo horário livre (pode pegar a ideia pronta da fila, como Backfire, que só precisa de render + revisão).

## 3e. Git
Dê push **direto na principal**: `git pull --rebase origin main && git push origin HEAD:main` (lições, peças novas e logs só valem para a próxima rodada se estiverem na principal). Nunca deixe trabalho só numa branch `claude/...`.

## 4. Fechar
Escreva 3 linhas em `dados/rodadas.md`: data, vídeo, tempo de cada etapa, e o que melhorar. Se a fila do Buffer já tiver 9 ou mais posts agendados em alguma conta, não crie vídeo novo nesta rodada (o grátis aceita até 10).


## Regra do andre (22/12, vale sobre as anteriores): 3 vídeos aprovados por dia
- **Mínimo combinado: 2 vídeos postados por dia; meta: 3** (14h, 19h, 22h). O mínimo nunca é quebrado; o 3º só se o limite do plano permitir. Cada rodada tem que sair com 1 vídeo aprovado agendado; se o dia estiver com menos de 3 agendados/postados (confira `dados/posts.jsonl` e o Buffer), a rodada faz o que faltar, inclusive recuperando horários perdidos.
- Reprovou: corrija o que o revisor apontou (história/motor; se faltar peça no motor, CRIE a peça) e refaça até passar (andre, 26/12: "arruma o que não passou pra passar até dar certo"). Não há limite de versões nem regra de largar a história. Mantenha o critério do revisor. Em `dados/em-andamento.md` anote qual história você está tocando, para outras rodadas em paralelo pegarem outra.
- Revise primeiro os stills (barato); render só depois. Ordem de economia: `validar` → `cobertura` (0 GRAVE) → stills → render.

## Gasto de tokens (andre pediu controle: sobrar limite para vídeos melhores)
- Não releia arquivos grandes: `NUVEM.md` e `LICOES.md` uma vez por rodada; `CATALOGO.md` só as seções de que precisa (grep); nunca `analise-ricksclips.md` inteiro (só gancho/ritmo), nem `posts.jsonl` inteiro (últimas 15 linhas).
- Barato primeiro: `validar` → `checar` → `cobertura` (0 GRAVE) → stills (1 olhada) → render. Nunca renderize com GRAVE aberto; render é o maior custo.
- Reprovação: corrija TODAS as falhas de uma vez, não uma por render. Renderize só o trecho afetado (`clipe`) para conferir antes do `final`.
- Subagentes só `fidelidade`, `cenario`, `revisor`; peça resposta curta. Nada de pesquisa longa: 1 busca por história.
- Anote em `dados/rodadas.md` o gasto (tentativas, renders) de cada rodada; se o aviso de limite aparecer, faça só os 2 do mínimo e pare.

## Produzir com antecedência (andre, 22/12)
- As rodadas fazem os vídeos **um dia antes**: agende sempre no próximo horário livre do **dia seguinte** (ou dos dias seguintes até haver estoque de 2 a 3 vídeos/dia agendados para amanhã). Só agende para hoje se o dia atual estiver abaixo do mínimo de 2 e já for tarde para recuperar.
- Quando o limite do plano resetar, comece pelos vídeos de amanhã (mínimo 2, meta 3) antes de qualquer outra coisa.
- Horários: a grade 14h/19h/22h é o ponto de partida; ajuste para os melhores horários conforme as métricas (`dados/aprendizados.md`), anotando a mudança.
- Tudo roda na nuvem (render, revisão, Buffer, `publicar`): não use o PC do andre. Teste local só se ele pedir.
- Buffer grátis aceita até 10 posts agendados por conta: respeite o teto do passo 4.
- **Ordem de postagem (decisão do andre, 23/12: só opções grátis, sempre postar):** (1) TikTok: todos pelo Buffer (aceita 3 por dia). (2) YouTube: 1 vídeo por dia pelo Buffer (grátis = 1 por dia; o pago permite 3). (3) YouTube dos outros vídeos do dia: serviços grátis conectados que ainda tiverem saldo: Taisly agora (`taisly_auth_status` mostra `postLimit` restante: 5 no total, restam 3 em 23/12), Windsor e Metricool quando o andre conectar. (4) Acabou o saldo grátis: YouTube fica com 1 por dia e TikTok com 3. Sempre agende só para o DIA SEGUINTE (pedido do andre, 23/12) e nunca poste o mesmo vídeo duas vezes no mesmo canal (se mudar de serviço, apague o agendamento do antigo só depois de o novo ser aceito).
- Outros serviços grátis (conferidos 23/12): **Windsor**: conectado, plano de teste, `youtube_upload_video` (até 100 MB; agenda com `privacy_status: private` + `publish_at`). A conta de YouTube que aparece nele é "aggencymatters@gmail.com" (id 225457): o andre CONFIRMOU em 23/12 que essa conta de YouTube é a certa (o email aggencymatters@gmail.com é o dele), então as rodadas PODEM usar o Windsor; reserva: Taisly se a cota do Windsor falhar. A cota diária do YouTube dele esgotou em 23/12 (volta 05:00 de Brasília), então pode falhar: tenha reserva. Não está claro se postar segue grátis depois do teste (30 dias). **Metricool**: conectado, mas sem nenhuma rede ligada, então ainda não posta (grátis: 20 posts por mês); FORA por enquanto: o andre não conseguiu ligar o YouTube nele (23/12). Não tente usar.
- Limite diário do YouTube no Buffer provavelmente conta o dia em UTC (23/12: o fogo das 21:14 BRT de 22/12 já era 23/12 em UTC e o gato das 07:43 BRT falhou com 'daily posting limit'). Então posts de YouTube no Buffer entre 21:00 e 23:59 BRT gastam a cota do dia seguinte: na rodada das 20:07, no máximo 1 YouTube por dia UTC no Buffer e o resto no Windsor/Taisly. Inferência, não confirmada.
- Plano de 24/12 no YouTube: 1 vídeo pelo Buffer e 2 pelo Taisly (restam 3 posts grátis lá).
- Taisly: `taisly_posts_create` com `confirmed: true`, link raw público (`https://raw.githubusercontent.com/AndFeroz/molde-videos/<SHA do commit>/publicar/<arquivo>`), `scheduled` com offset -03:00 e título em `settings.YouTube.title`; confira com `taisly_posts_list`. Plano Pro do Buffer (3 YouTube por dia) é opção paga, só com ordem dele.

## Uma rodada por dia, 3 vídeos (andre, 22/12)
- A tarefa agendada roda **1 vez por dia, 20:07 Brasília**, e faz os 3 vídeos do dia seguinte em sequência (mínimo 2). Onde este arquivo diz "a rodada faz 1 vídeo", leia "cada vídeo da rodada".
- **Antes de escolher o tema**: estude as métricas (passo 1) e identifique o vídeo que mais rendeu (views, tempo assistido, compartilhamentos); repita esse formato/tema/gancho em 2 dos 3 vídeos (70/30) e registre a escolha em `dados/aprendizados.md`.
- Horários de amanhã: os 3 melhores segundo as métricas; sem dados, 14:00, 19:00, 22:00.

## Autonomia total (andre, 22/12: PC desligado, ele não volta ao chat)
- Nada depende do PC do andre. Tudo (molde, lições, guia `config/projeto/CONHECIMENTO-VIDEOS.md`, pedidos e identidade do canal em `config/projeto/`) está neste repositório. Nunca peça arquivo ou ação dele.
- Plano B, em ordem: (1) Buffer falhou → reagendar; (2) ainda falhou → Taisly (passo 3c); (3) render/limite falhou → postar o que já estiver aprovado, registrar em `dados/rodadas.md` e terminar; (4) nada aprovado → NÃO postar lixo, registrar e tentar de novo na rodada seguinte (a de 20:07 recupera o que faltou).
- Se uma ferramenta sumir ou o Buffer pedir reconexão, registre em `dados/rodadas.md` com data e o que fazer; ele lê isso quando voltar. Não gaste tentativas em loop.
- Melhoria contínua: toda falha nova do revisor vira linha em `molde/LICOES.md` e, se for do motor, conserto no motor (com `npm run testar`) na mesma rodada.

## Dicas de crescimento (referência do andre, 22/12; afirmações de um criador, não verificadas; não mudam as regras acima)
- 1º segundo mostra o perigo/surpresa em ação, nunca personagem parado; algo novo a cada 10–15 s.
- Um nicho só, com voz, humor e bordões próprios e reconhecíveis (cara de modelo repetido atrapalha). Repetir o formato que rendeu ≠ repetir história ou visual.
- Título claro com as palavras que alguém buscaria. Hashtags e horário pesam pouco: o que conta é gancho, título e qualidade.
- Métricas-chave: "stayed to watch" × "swiped away" e % média assistida; se o conector não der, registre isso e use o que houver. Mude uma coisa por vez; poucas views em canal novo não condenam a ideia.
- Nunca apagar e repostar o mesmo vídeo.

## Monetização e toque humano (leia `config/monetizacao.md`, 1 min)
Risco do canal = parecer produção em massa/IA genérica. Todo roteiro leva comentário/humor/conclusão própria do canal; varie estrutura, abertura, lugar e elenco entre vídeos; salve `projects/<nome>/processo.md` (≤10 linhas, verdadeiro: ideia, versões, mudanças). Não invente história pessoal do andre.

## Antes de escolher a história: `molde/PARTIR-DO-MOTOR.md` (1 min)
Lista curta do que o motor desenha (pessoa dentro de barril/caixa, gato, trem, cachoeira, cápsula, sonda, medalha em destaque, frasco...) e do que NÃO desenha. O núcleo visual da história tem que estar nela; se não estiver, troque de história na hora em vez de renderizar e ser reprovado.

## REGRAS DO ANDRE (22/12 tarde) — SUBSTITUEM TUDO ACIMA QUE CONFLITAR
1. **Ele está de férias: não pergunte nada, resolva sozinho.**
2. **3 vídeos por dia** (2 só em caso extremo), **os mesmos no TikTok e no YouTube**, com hashtags (#WaitWhatTales etc.) e pacote completo (título, descrição, tags).
3. **(ATUALIZADO 22/12 20:30, vale sobre tudo) Vídeo reprovado NÃO vai ao ar.** O andre achou o Davy Lamp reprovado muito ruim e mandou apagar. Corrija e refaça até ficar bom (máx. 2 novas tentativas por história, depois troque de história), mantendo a meta de 3/dia; só publique o que passar no portão (`revisar.py`, que agora barra boneco minúsculo/cortado e cena vazia) e no revisor 2x. Se nada passar a tempo, registre em dados/rodadas.md e conserte o motor/história em vez de postar ruim.
4. **Horários = grade do Buffer, não fixos.** Leia a grade de cada canal com `get_channel` (muda por dia da semana) e agende nela (`addToQueue` ou dueAt igual ao horário da grade). Terça 22/12 (Brasília): YouTube 18:00 e 21:14; TikTok 17:09 e 22:48. Se o vídeo não ficar pronto a tempo, use o próximo horário da grade.
5. **Escolha de história:** comece pelo que o motor mostra (molde/PARTIR-DO-MOTOR.md): 1 personagem + 1 objeto na mão + 1 lugar (molde Canary), cenas médias, ação visível; evite eras/multidões/texto/mapas. Gancho com ação no quadro 0. Rode stills antes do render. Cada vídeo precisa de processo.md e opinião própria no roteiro. O motor tem `move` (objeto em arco) em batidas.
6. Histórias já usadas hoje (não repetir): Annie (barril), Davy Lamp (lâmpada de segurança), Box Brown, Garrafa 132, Lanternas, Nobel, Chile.

7. **Enquadrar grupo (22/12):** `foco` aceita lista mista: `['erwin','objeto:caixa','objeto:gato']` ou com `'marca:x'`; a câmera centra e afasta para caber todos. Objetos aceitam `desloca: [dx, dz]` (m) para ficar perto do personagem (marcas ficam a 2,5-5 m, o que deixa tudo minúsculo). Sempre confira stills do vídeo todo: objeto da narração tem que aparecer ao lado do personagem. Regra de reserva: se não conseguir enquadrar, ponha o objeto na mão (`segura`), como no Canary.

8. **Objeto que age (22/12, Schrodinger):** a história tem que ACONTECER na tela, não ser contada por boneco parado. `objetos` aceita `desloca: [dx,dz]`, `sobe` (altura em m: dentro/em cima de caixa-grande, barril-aberto, mesa) e `escala` (gato 1.8 fica legível). Nas batidas, `move: { gato: { desloca, sobe, dur, arco } }` faz pular para dentro da caixa, sumir (`sobe: 0`) e reaparecer. Modelo a copiar: `projects/schrodinger-gato/historia.ts`.
9. **Portão novo:** `objeto-ausente` reprova objeto citado 2+ vezes na fala que não está no quadro em tamanho legível; citado 1 vez só avisa. `cena-vazia` vale também em transições acima de 0,3 s.
10. **Antes de todo render:** `npm run stills`, monte UMA folha com todos os quadros e olhe. Se algum quadro não mostra o que a fala diz, conserte antes. Render só depois disso.

11. **Limite do plano acabou no meio (andre, 22/12): continue depois que ele voltar.** Faça commit e push a cada etapa (roteiro, stills aprovados, render, revisão, agendamento) e mantenha `dados/em-andamento.md` com: história, etapa feita, próximo passo. Toda rodada lê esse arquivo PRIMEIRO e termina o que ficou pela metade antes de começar história nova. O mp4 não vai para o git: se a máquina for outra, rode `voz` e `final` de novo. Ao terminar, deixe escrito "nada pendente".
12. **Grupo inteiro no quadro:** a câmera de grupo recentra e recua até caber todo mundo, e o portão reprova `objeto-cortado`. Se der essa marca numa troca de cena, use `transicao: 'corte'`. Não deixe o mesmo personagem em foco por mais de ~8 s: intercale quem reage.
13. **Ação em passos:** objeto que muda de forma usa a batida `vira` (ex.: engenhoca → meio → ameaca, com atrasos). Ferramenta tem que ENCOSTAR no alvo; nada voa sozinho (tampa, porta) sem alguém ou algo que mova. Não mostrar o desfecho antes do suspense da fala.
14. **Pulo para dentro ou fora de caixa/barril:** `arco` de 0,8 ou mais, senão atravessa a borda. Conferir quadro a quadro antes do render.
15. **Correção pequena é barata:** o `final` guarda os quadros e refaz só os que mudaram (mesmo container, sem mexer em `molde/src`). Cerca de 4 min em vez de 12.
16. **Limite do YouTube no Buffer (22/12):** só 1 post de YouTube por dia neste canal (o 2º do mesmo dia é recusado). Veja `list_posts` (status scheduled) e use o primeiro dia sem YouTube, no melhor horário da grade daquele dia. O TikTok aceita 3 por dia.
17. **Correção com mudança no motor:** `npm run final <nome> -- --remenda a-b,c-d` refaz só as faixas de quadros pedidas a partir do final.mp4 (o reaproveitamento automático só vale sem mexer em `molde/src`).

## TABELA FRASE → AÇÃO → PEÇA (obrigatória, 26/12; coordenador + diagnóstico de 7 reprovações do dia)
Causa comum das reprovações (picolé 3x, Crush 4x, gato-fisica): o roteiro narra uma ação de mão/objeto que o motor não desenha (mexer, lamber, tirar chapéu, trem tombado, ferro voando) e o revisor reprova toda vez que a imagem não mostra o que a voz diz, achando graves novos a cada versão.
**Antes de `npm run voz`**: monte em `projects/<nome>/tabela.md` uma linha por frase do roteiro: `frase | ação visível | peça/gesto/fx do motor que já faz isso (nome exato no CATALOGO)`. Frase sem peça pronta: **reescreva ou corte** (não invente ação de mão). Ações que o motor faz bem: raio/nuvem perseguindo, trem andando/batendo (move ABSOLUTO a partir da marca; contato em ±4.2 m), explosão (`fxEscala`), fogo, tremor, pessoa reagindo/correndo/caindo, objeto GRANDE em destaque. Ações que NÃO faz: mexer, lamber/comer, tirar chapéu, pegar objeto pequeno, despejar líquido dentro de copo, trem tombado/destroçado, ferro voando (use peça metálica `bigorna`/`trilho`).
**Revisão em duas etapas, todas as frases de uma vez**: (1) revisor sobre roteiro + tabela + `stills` + `clipe` da ação principal (impacto, virada) ANTES do render completo; o prompt pede a lista COMPLETA de graves (frase por frase), não só os primeiros. (2) render completo e revisão 2x como no passo 2b. Contato/impacto cai exatamente na palavra (dur do `move` = tempo até a palavra).
**Regra de tentativas (26/12, andre)**: sem limite de versões; história reprovada é corrigida (criando peças que faltem) até aprovar. Antes do render completo, o revisor vê gancho + stills; renderize só quando o gancho for >=8.
