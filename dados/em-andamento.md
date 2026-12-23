# Em andamento (atualizado 23/12 01:00 BRT, rodada de 22/12 noite)
## VIDEOS DO DIA 24/12 (andre: agendar só para o dia seguinte, feito na noite anterior)
Pronto e APROVADO (2 revisores), NÃO agendado ainda:
- **lightning-ranger** (Roy Sullivan, 7 raios). Arquivo: https://raw.githubusercontent.com/AndFeroz/molde-videos/publicar/publicar/2026-12-23-lightning-ranger.mp4 (conferir 200 com curl -sI; 39 MB, 61,9 s).
  - TikTok legenda: "Lightning hit this man seven times, and by number five, he was carrying water for his hair. #WaitWhatTales #storytime #history #weirdfacts #lightning #didyouknow"
  - YouTube título: "Lightning Hit This Man 7 Times #shorts"; descrição: mesma frase + fontes (Wikipedia Roy_Sullivan, Guinness World Records) + #WaitWhatTales #history #weirdfacts #lightning #didyouknow.
  - Próxima rodada (23/12 20:07 BRT) deve agendar ESTE vídeo para 24/12 na grade do Buffer (TikTok 24/12: 14:00, 17:27, 22:25; YouTube 1/dia: 24/12 já tem Eight Bells 06:54 -> próximo dia livre de YouTube, conferir com list_posts; se só quiser 1 vídeo, TikTok 24/12 14:00).
## Meta 24/12 = 3 vídeos. Faltam 2: não refazer do zero, continuar estes (código já na main, histórias em projects/):
- **knocker-upper** (senhora do canudo de ervilha): reprovado 3x. Pendências graves: tubo atravessa a cabeça (função tubo() no historia.ts, desloca/alto/giro; mãos não seguram), Joe atravessa a cama na queda (~19,7 s), quadros vazios ao cair na cama (cena 'slept', "But here's", 'Inside': começar já deitado), 'Thousands' com só 4 pessoas. Ervilha agora cai logo após o impacto (voa() encadeia queda, `move` aceita lista com `espera`).
- **dancing-plague** (praga da dança 1518): reprovado 2x. Pendências: barril/martelo (virar o médico para o barril, tirar o aspersor 'vaza'), ferreiro martela o vazio em 'builds' (virar para palco-1; a camera lado inverte onde a mão bate), 'hires a band' sem banda, 'carted off' sem ninguém na carroça, 'tears it all down' sem nada caindo, drop dead fora do quadro, 400 pessoas = 9 bonecos, doutor2 segura martelo (segura: {doutor2: null}). Dizer "reportedly drop dead" (fontes: mortes incertas).
- Cada um tem direito a +1 tentativa (regra andre: 2 novas, depois troca de história). Se não passarem, trocar por história simples de 1 lugar (lições em molde/LICOES.md).
## Limites
- YouTube aceita 1 post/dia no Buffer grátis; TikTok 3/dia.
