# Rodadas automáticas

- 2026-12-21 (teste, thread de montagem): render completo do Canary na nuvem em 22 min (4 navegadores), vídeo ok (-14 LUFS, 0 marcas). Link público testado (200). Buffer ainda não testado de ponta a ponta.
- 2026-12-21 11:37 (rodada 1): fila do Buffer vazia, sem métricas ainda. Em vez de renderizar outro, reaproveitei o Canary já pronto (link raw 200, asset enviado ao Buffer) e agendei TikTok + YouTube para 14:00 Brasília (ids em posts.jsonl). Dica: no Buffer é preciso `upload_asset` pela URL e anexar em `assets`; YouTube type=short, categoryId 24. Duração da rodada ~5 min, sem aviso de limite. Próxima rodada: vídeo novo, horário 19:00.
- 2026-12-21 (correção): Canary era vídeo quebrado; os 2 posts do Buffer foram apagados (fila vazia confirmada). Não reagendar. Fazer git pull do main antes de 'npm run final' e conferir duração com ffprobe.
