# Teste de 3 formatos (andre, 1/jan/2027). Tudo em inglês, 25-40 s, Blender.
- A "town": história "In this town" 3D (b3d/cena.py; roteiros blocos/historias/*-en).
- B "race": corrida de bolinhas 3D (bolas originais com cor e carinha, pista em rampa com obstáculos e viradas, narrador de corrida, "Pick your ball, comment the color"). Câmera segue a líder; ação no quadro 0. Física simples por código; render baixo é suficiente.
- C "animal": animal 3D original, grande e expressivo, fato verdadeiro absurdo com fonte ("This fish..."), cenário cheio (mar, campo). Referência: youtube.com/@goopie_yt/shorts.
Não usar: fotos por IA, blocos 2D de 30/12, boneco 2D.

| data | 14:00 TikTok | 17:00 TikTok + YouTube |
|---|---|---|
| 1/jan | - | A (mentira, feito) |
| 2/jan | A | B |
| 3/jan | B | C |
| 4/jan | C | A |
| 5/jan | A | B |
| 6/jan | B | C |
| 7/jan | C | A |
| 8/jan | A | B |
| 9/jan | B | C |

Se faltar tempo/limite, faça só o das 17:00 (é o que vale na comparação). Se não der um formato no dia, não troque por outro: empurre a tabela.
Comparar em **11/jan** (vídeos com 48 h+), dentro de cada rede e no mesmo horário (17:00): média por formato de inscritos ganhos, tempo assistido/% e views (Windsor youtube e tiktok_organic; Buffer). Prévia em 8/jan. Anotar o formato em dados/posts.jsonl (campo "formato").

Como fazer B: `b3d/corrida_sim.py` (troque o seed e confira resumo()), `corrida.py` (render ~4 s/quadro, 950 quadros), `corrida_montar.py` (falas nos tempos dos eventos; ajuste o vencedor no texto). Varie pista, cores de obstáculo e cenário a cada corrida. A: `b3d/cena_sombra.py` + `montar_sombra.py` como exemplo recente.
