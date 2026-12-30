# Aprendizados do canal (atualizar a cada 3 dias com números)

Última análise: 30/12/2026 (13 vídeos)

## 30/12: por que ninguém se inscreve
- YouTube: 14 inscritos, 12.668 views. Quase tudo para em 1.000-1.700 views; ~40% passam direto. % médio assistido: Eight Bells 100, Dancing Plague 81, Backfire 75, Schrödinger 67, Curtains 65, Canary 58, Centralia 57, Lightning 45 (lista de fatos). Mais inscritos: Dancing 4, Schrödinger 3.
- O cartão parado "FOLLOW FOR MORE" derrubava o fim (Lightning 23% para 8%). Sem ele, Eight Bells segurou 79%.
- TikTok: 5 seguidores, 20-236 views; 91-95% do público no Brasil (2 vídeos com dado), com vídeo em inglês. Daí o português no TikTok.
- Nossa imagem era mais escura e sem contraste que a do Ricks Clips (brilho 0,40 x 0,45; contraste 0,15 x 0,21). Corrigido no motor.
- Referência (Ricks Clips, vidIQ dez/2026): 236 mil inscritos, ~0,7 inscrito por 1.000 views. Títulos que explodem = mecanismo contraintuitivo.
- Em teste: português x inglês no TikTok; faixa de gancho; curtir/seguir falado na última frase; parte 1/2. **Medir em 3/jan**: % que não passou direto, % assistido e inscritos por vídeo contra os números acima.

## O que já sabemos (antes dos dados)
- Regra do andre: vídeos que ninguém consegue passar direto, por curiosidade no gancho e em tudo. Sempre hashtags, incluindo #WaitWhatTales (marca). Canal: Plot Twist Club.
- Estudar sempre o rendimento (métricas) e `config/analise-ricksclips.md` para melhorar a cada rodada.
- Estilo Ricks Clips: gancho absurdo na 1ª frase, "You see", escalada, pergunta, explicação com analogia, virada. 55–70 s.
- O andre achou ruim: zoom exagerado no rosto, cenário vazio, objeto flutuando, fogo surgindo de uma vez.
- Público-alvo: falantes de inglês (EUA).

## Hipóteses atuais
- 22/12, Canary (trabalhador + perigo + objeto na mão, 57 s): YouTube 1262 views, 26 likes, 0 comentários (2,06% de engajamento); TikTok 14 views, 5 likes, tempo médio 17,3 s de 57 s (30%). Hipótese: a maioria sai antes dos 20 s, então a 2ª escalada tem que vir antes de 15 s.
- Aposta 70%: repetir o molde Canary (trabalho estranho + perigo). Lightning Ranger e Knocker-upper.

## Testes em andamento
- 30% teste: mistério histórico coletivo (Dancing Plague 1518). Comparar views/tempo médio com os dois acima em 28/12.

## Rodada de 3/jan: em que segundo as pessoas saem (pedido do andre, 30/12)
Existe curva de verdade nas duas redes, pelo Windsor (`get_data`; só vídeos com 24-48 h ou mais):
- **YouTube** (`youtube`): `video, elapsed_video_time_ratio, audience_watch_ratio, relative_retention_performance`, com filtro `["video","eq","<id>"]`. São 100 pontos: segundo = razão x duração. Também `views, engaged_views, average_view_percentage, subscribers_gained`. `engaged_views/views` = quem não passou direto ("stayed to watch" não existe ali).
- **TikTok** (`tiktok_organic`): `video_id, video_caption, video_view_retention_second, video_view_retention_percentage`; e `video_average_time_watched, video_full_watched_rate, video_new_followers, video_likes`.
- O que fazer: para cada vídeo do padrão novo, ache os 3 maiores tombos, diga qual FRASE e qual cena estava na tela (`tempos.json`) e classifique: começo (0-3 s) = gancho/faixa; meio = frase morta ou cena parada; fim = pedido de seguir. Compare com Eight Bells (79% no fim) e com o TikTok em inglês (61% aos 3 s, no melhor). Escreva aqui o pior trecho e mude SÓ aquilo nos próximos roteiros.
- Mande ao andre 2 a 3 linhas: onde saem mais e o que mudou. Com menos de ~100 views no TikTok, trate como indício.
