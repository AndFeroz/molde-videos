Quero um vídeo de historinha 3D no estilo do Ricks Clips, feito em Three.js + Remotion, com a melhor qualidade possível. Trabalhe o tempo que for necessário, sem parar para me perguntar, e só me entregue quando estiver pronto e revisado por você.

Antes de começar, leia:
- `config/WORKFLOW-VIDEOS.md` (o guia fixo: siga tudo, principalmente a divisão de tarefas, a lógica do nosso mundo e a checagem)
- `config/analise-ricksclips.md` (números e roteiros dos 20 Shorts de referência)
- `skills/cartoon-3d-short/SKILL.md` e os relatórios em `skills/cartoon-3d-short/references/`
- as skills `remotion-best-practices`, `threejs-*` e `superpowers` (planejar, executar por etapas, verificar antes de dizer que terminou)
- o projeto anterior em `projects/backfire/backfire-projetos.zip`, para reaproveitar o que funcionou (personagens, som, legenda) e não repetir os erros listados no workflow

História: [ESCREVA AQUI A IDEIA OU A REGRA DA CIDADE, ou escreva "você escolhe"].
Se for "você escolhe", invente uma história original no formato do Ricks Clips, com fatos checados.

O que eu quero melhor que o Backfire:
1. Personagens montados por partes e animados de verdade: andar, gesticular, antecipar, piscar, boca com a fala, respirar parado, objetos bem segurados.
2. Expressões mudando o tempo todo, reagindo a cada frase, sincronizadas com o tempo de cada palavra (Whisper).
3. Iluminação e efeitos: contorno de tinta no cenário, fundo desfocado nos closes, brilho, luz do fogo nos rostos, faíscas, brasas, fumaça, e nada estourado.
4. Câmera viva como no workflow: nova composição a cada ~1 s, movimentos suaves, aproximações lentas, flashes e tremidas nos impactos.
5. Tudo seguindo a lógica do nosso mundo: nada flutuando, fogo nascendo onde encosta, causa antes de efeito.

Como trabalhar:
- Use agentes em paralelo, cada um dono dos próprios arquivos (câmera, mundo/luz, cenário, personagens, efeitos, pós, som), e um verificador separado que dá nota por área e lista as correções com o número do quadro. Repita as rodadas até as notas pararem de subir.
- Renderize quadros parados para conferir antes do render completo. No final, faça o controle de qualidade quadro a quadro e corrija o que aparecer.
- Use a placa de vídeo para renderizar e uma pasta temporária num disco com espaço.
- Salve o progresso depois de cada etapa.

Entrega:
- O vídeo final em `projects/<nome>/` (1080x1920, 30 fps, −14 LUFS).
- Um texto curto em português dizendo o que mudou em relação ao Backfire, quanto tempo levou cada etapa e o que ainda dá para melhorar.
- Não poste em nenhuma rede.
