# Teste de 4 formatos (D pedido pelo andre em 1/jan à noite: "testa também igual o rick clips") (andre, 1/jan/2027). Tudo em inglês, 25-40 s, Blender.
- A "town": história "In this town" 3D (b3d/cena.py; roteiros blocos/historias/*-en).
- B "race": corrida de bolinhas 3D (bolas originais com cor e carinha, pista em rampa com obstáculos e viradas, narrador de corrida, "Pick your ball, comment the color"). Câmera segue a líder; ação no quadro 0. Física simples por código; render baixo é suficiente.
- C "animal": animal 3D original, grande e expressivo, fato verdadeiro absurdo com fonte ("This fish..."), cenário cheio (mar, campo). Referência: youtube.com/@goopie_yt/shorts.
- D "ricks": formato e estilo do canal @RicksClips3000 (história e personagens NOSSOS, nunca copiar vídeo). Antes de fazer, leia "/mnt/project-files/Moved chats/Vídeos de historinhas automatizados-9b22d068/analise-ricksclips.md" (roteiro, imagem, câmera, ritmo) e compare com o canal: youtube.com/@RicksClips3000/shorts. Personagens chapados num mundo 3D com textura pintada, refeitos do zero perto do canal; o boneco 2D antigo (molde/) foi reprovado, não reaproveite o visual. Primeiro vídeo: 4/jan.
Não usar: fotos por IA, blocos 2D de 30/12, o boneco 2D antigo.

| data | 14:00 TikTok | 17:00 TikTok + YouTube |
|---|---|---|
| 1/jan | - | A (feito) |
| 2/jan | A (feito) | B (feito) |
| 3/jan | B | C |
| 4/jan | A | D |
| 5/jan | B | A |
| 6/jan | C | B |
| 7/jan | D | C |
| 8/jan | A | D |
| 9/jan | B | A |

Se faltar tempo/limite, faça só o das 17:00 (é o que vale na comparação). Se não der um formato no dia, não troque por outro: empurre a tabela.
Comparar em **11/jan** (vídeos com 48 h+; no 17:00: A 3, B, C e D 2 cada), dentro de cada rede e no mesmo horário (17:00): média por formato de inscritos ganhos, tempo assistido/% e views (Windsor youtube e tiktok_organic; Buffer). Prévia em 8/jan. Anotar o formato em dados/posts.jsonl (campo "formato").

Como fazer B: `b3d/corrida_sim.py` (troque o seed e confira resumo()), `corrida.py` (render ~4 s/quadro, 950 quadros), `corrida_montar.py` (falas nos tempos dos eventos; ajuste o vencedor no texto). Varie pista, cores de obstáculo e cenário a cada corrida. A: `b3d/cena_sombra.py` + `montar_sombra.py` como exemplo recente.
