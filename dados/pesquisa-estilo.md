# Qual estilo dá mais inscritos (pesquisa de 30/12/2026)
**Decisão: historinha absurda com bonecos de blocos ORIGINAIS nossos ("Nessa cidade..." / "E se..."), em português.**

| Canal | Estilo | Começou | Inscritos | Views | Inscritos por 1.000 views |
|---|---|---|---|---|---|
| Vida de Bloco (BR) | blocos 2D feitos por código, "E se..." | 8/nov/26 | 17.958 em 13/dez | 2,3 mi (28 dias) | ~6,5 (15.084 / 2,3 mi) |
| goopie | "In this town", blocos 3D | 14/out/26 | 69,6 mil (59 vídeos) | 23,9 mi | ~2,9 |
| In This Town | "In this town", blocos 3D | 28/nov/26 | 23,7 mil (73 vídeos) | 11,4 mi | ~2,1 |
| Custerk Blox (MX) | histórias animadas de Roblox | out/25 | 2,56 mi, +1,39 mi em 28 dias | 2,04 bi | ~0,9 |
| Ricks Clips | boneco 2D, curiosidade | ago/25 | 236 mil (152 vídeos) | 490 mi | ~0,5 |
| Nós | boneco 2D, curiosidade | dez/26 | 14 | 12,7 mil | ~1,1 |

Limites: Vida de Bloco são números do próprio dono, que vende curso. São canais que deram certo; muitos clones não crescem (título de um vídeo no YouTube, não lido por dentro: "de 14 canais para 233 em dois meses"). Não garante a meta.
Simulação de bolinhas: os maiores fazem vídeos de 10 min ou mais e postam pouco; não achei canal novo comparável. Receita/IA realista: não pesquisado a fundo.

## O que copiar do formato (nunca a história de outro canal)
- Rosto grande no quadro 0; regra absurda na 1ª frase; escalada; virada com a família; nada de "se inscreva" no meio (derrubou a retenção do Vida de Bloco de 72% para ~30%).
- Final pede uma palavra no comentário ("comenta MÃE"). Títulos curtos: "Nessa cidade...", "E se...". Alvo: 75%+ não passam direto.
- 1 a 3 por dia. Os dois canais "in this town" postam mais de 1 por dia ou perto disso.

## Riscos
- Direitos: a Roblox já processou por bonecos parecidos (WowWee, 2022: cabeça cilíndrica, mão em C, rosto sem nariz). Os nossos têm cabeça larga, nariz e mão em cubo. Não usar nome, logo, itens nem #roblox.
- Monetização: vídeo todo igual pode ser recusado ("conteúdo inautêntico"). Variar história e estrutura.
- Público: histórias para todos/adolescentes. Se um vídeo for claramente para criança pequena, tem de marcar "para crianças" (perde comentários).

## Produção: pasta `blocos/`
`source nuvem/env.sh`; `python3 blocos/voz.py <h>`; `python3 blocos/som.py <h>`; `node blocos/render.mjs <h> --folha 24` (~10 s); `node blocos/render.mjs <h>` (~1,5 min, contra ~15 do motor antigo). Modelo: `blocos/historias/mentira/`.

Fontes: [goopie](https://vidiq.com/youtube-stats/channel/@goopie_yt/videos/), [In This Town](https://vidiq.com/youtube-stats/channel/@inthistownq5v0/), [Custerk](https://vidiq.com/youtube-stats/channel/@custerkbloxy/), [Ricks](https://vidiq.com/youtube-stats/channel/@ricksclips3000/), [Vida de Bloco, inscritos](https://matheusceltic.com/guias/canal-ia-desmonetizado/), [Vida de Bloco, método](https://news.qq.com/rain/a/20261210A04ONZ00), [simulações](https://www.noodletomato.com/niches/design-creative-tools/satisfying-3d-simulations), [processo Roblox](https://www.thefashionlaw.com/metaverse-platform-roblox-files-copyright-trademark-lawsuit-over-copycat-avatars/), [para crianças](https://support.google.com/youtube/answer/9528076)
