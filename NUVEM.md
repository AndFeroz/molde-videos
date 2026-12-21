# Rodada automática na nuvem: 1 Short por rodada

Canal: **Plot Twist Club** (nome do canal; hashtag da marca #WaitWhatTales).

Este arquivo é o pedido de cada rodada agendada (3 por dia). O andre está viajando até pelo menos 4/jan/2027 e **pediu para postar sem aprovação**. Fale em português nas notas; o vídeo é em inglês.

## Regra número 1 do andre
**Vídeo que ninguém consegue passar direto**: curiosidade no gancho (1ª frase e 1º quadro), e em tudo depois dele. Cada frase abre uma pergunta que só a próxima responde; nada de introdução, nada de pausa morta. Antes de renderizar, leia o roteiro como um espectador com o dedo no botão de pular: se alguma frase não puxa a próxima, reescreva. Estude `config/analise-ricksclips.md` (ganchos, ritmo e números das referências) para cada roteiro.

## 0. Preparar (≈3 min)
```
bash nuvem/preparar.sh          # npm ci, pacotes Python, modelos Kokoro, variáveis
```
Se algo falhar aqui, anote em `dados/rodadas.md` e pare (não invente vídeo).

## 1. Estudar antes de escrever (≈5 min)
1. Leia `dados/aprendizados.md` (o que funcionou e o que não) e as últimas 15 linhas de `dados/posts.jsonl`.
2. Pelo conector **Buffer**, puxe as métricas dos posts publicados há mais de 24 h que ainda não têm números em `dados/posts.jsonl` (views, curtidas, comentários, compartilhamentos e, se vier, tempo médio assistido). Grave os números na linha do post.
3. Se o **Windsor.ai** estiver disponível nesta rodada, puxe do TikTok `average_time_watched` e `full_video_watched_rate`, e do YouTube `averageViewDuration` e `averageViewPercentage`. Isso mostra em que ponto o pessoal sai: tempo médio ÷ duração.
4. A cada 3 dias (veja a data da última análise em `dados/aprendizados.md`), reescreva a seção "Hipóteses atuais" com números: qual tema, gancho, duração e horário seguram mais. Regra de ouro: 70% dos vídeos no que está ganhando, 30% testando algo novo (anote o que está testando).

## 2. Fazer o vídeo (≈75 min, a maior parte é render)
Siga `molde/LEIAME.md` e `molde/LICOES.md` (leia `molde/CATALOGO.md` ao escrever a história). Resumo:
- Escolha uma história real, surpreendente e visual que **não esteja em `dados/posts.jsonl`**. Cheque os fatos e anote fontes em `projects/<nome>/fontes.md`.
- `cd molde && npm run novo <nome>` → `roteiro.txt` (fórmula: gancho, "You see", escalada, pergunta, explicação com analogia, virada; 55–70 s) → `npm run voz <nome>` → `historia.ts` (≤150 linhas) → `npm run validar <nome>` → `npm run checar <nome>` → `npm run stills <nome>` (olhe a folha UMA vez) → `npm run final <nome>`.
- Corrija mexendo só na história. Peças novas no motor só do jeito do LEIAME, com `npm run testar`.
- Regras do andre: nada flutua, fogo nasce onde encosta, **sem zoom exagerado no rosto**, nenhum cenário vazio.
- Se o `final` marcar problema grave (quadro preto, congelado, estourado) e não der para corrigir em 2 tentativas, **não poste**: anote em `dados/rodadas.md`.

## 3. Publicar (≈5 min)
1. Comprima para postar: `bash nuvem/publicavel.sh <nome>` → `publicar/<AAAA-MM-DD>-<nome>.mp4` (≤ 60 MB).
2. Faça commit só desse arquivo no ramo `publicar` e dê push. O link público é
   `https://raw.githubusercontent.com/<dono>/<repo>/publicar/publicar/<arquivo>.mp4`. Confira com `curl -sI` que responde 200 e `video/mp4` ou `application/octet-stream`.
3. Pelo conector **Buffer**, crie o post do **mesmo vídeo** no **TikTok** e no **YouTube** com esse link, agendado para o próximo horário livre da grade abaixo:
   - Grade (horário de Brasília): **14:00, 19:00, 22:00** (público dos EUA: meio-dia, 17h e 20h em Nova York).
   - Legenda TikTok: frase-gancho curta que dá vontade de assistir + **sempre** a hashtag da marca **#WaitWhatTales** (em todo post, nas duas redes) + 4 a 6 hashtags (#history #storytime #didyouknow #animation + 1 ou 2 do tema). Marque **conteúdo gerado por IA** se a opção existir.
   - YouTube: título ≤ 70 caracteres com o gancho + `#shorts`; descrição com 1 linha, as mesmas hashtags e as fontes.
4. Acrescente uma linha em `dados/posts.jsonl`: `{"data","nome","titulo","tema","gancho","duracao_s","horario","buffer_ids","url_video"}`.
5. Commit de `projects/<nome>/` (sem mp4/wav), `dados/` e qualquer peça nova do motor no ramo principal, e push.

## 3b. Avisar o andre (ele pediu)
Na thread desta rodada, mande uma mensagem curta em português com: título, horário agendado (Brasília), o link do vídeo e os links dos posts quando existirem. Anexe uma versão leve do vídeo: `ffmpeg -i publicar/<arquivo>.mp4 -vf scale=540:-2 -c:v libx264 -crf 28 -c:a aac -b:a 96k /mnt/project-files/videos-postados/<arquivo>.mp4` (crie a pasta) e passe esse caminho em `attached_outputs`.

## Economia do limite do plano (o limite semanal tem que durar a semana)
- Nada de subagentes. Leia só os arquivos citados aqui. Olhe as folhas de imagem uma vez cada; no máximo 2 rodadas de correção na história.
- Anote em `dados/rodadas.md` quanto tempo a rodada levou e se apareceu aviso de limite.
- Se uma rodada anterior registrou que o limite acabou, ou a fila do Buffer está cheia, não faça vídeo novo: só estude as métricas, registre e termine.

## 4. Fechar
Escreva 3 linhas em `dados/rodadas.md`: data, vídeo, tempo de cada etapa, e o que melhorar. Se a fila do Buffer já tiver 9 ou mais posts agendados em alguma conta, não crie vídeo novo nesta rodada (o grátis aceita até 10).
