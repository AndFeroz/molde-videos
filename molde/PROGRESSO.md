# PROGRESSO DO MOLDE

> Para retomar ("continue o molde"): leia só este arquivo. Plano: `PLANO.md`. Contratos: `src/motor/nucleo/tipos.ts` e `render-tipos.ts`.

## Ambiente (conferido 2026-12-20)
- Node 26.15, Python 3.11 (venv `../.voz/venv`: kokoro-onnx, faster-whisper, numpy, scipy, Pillow), ffmpeg 9.1, Git 2.56.
- GPU GTX 1660 Super 6 GB (driver 621.47). Render com `chromiumOptions.gl = "angle"`.
- Disco: C: 125 GB livres, D: 222 GB → TEMP/TMP = `D:/remotion-tmp` (feito em `tools/comum.ts`).
- Whisper roda em CPU (faltam DLLs CUDA do ctranslate2); ~5 s para 60 s de áudio, então não vale instalar ~1 GB.
- Chrome Headless Shell baixado pelo Remotion (131 MB).

## Etapas
| # | Etapa | Estado | Tempo |
|---|---|---|---|
| 1 | Esqueleto | **feito** | ~1h10 |
| 2 | Personagens | **feito** (agente dono; testes/personagens.test.ts) | ~45 min de agente |
| 3 | Mundo | **feito** (agente dono + correções do verificador) | ~35 min de agente |
| 4 | Efeitos e pós | **feito** (agente dono + correções do verificador) | ~30 min de agente |
| 5 | Câmera e montagem | **feito** (testes/camera.test.ts) | ~40 min |
| 6 | Som | **feito** (−14,0 LUFS, −1,5 dBTP no teste) | ~20 min |
| 7 | Checagem | **feito** (testes/checar.test.ts: cada erro injetado é acusado) | ~40 min |
| 8 | Prova (Backfire + curta) | **feito**: projects/backfire-molde/final.mp4 (53,8 s) e projects/oito-sinos/final.mp4 (15,5 s) | ~1h40 |
| 9 | Documentação | **feito**: LEIAME, CATALOGO (gerado), LICOES, ../PEDIDO-DIARIO.md | ~15 min |

## Decisões
- **Estado separado do desenho:** `estado(plano,t)` puro no Node; Remotion só desenha (three.js imperativo num `<canvas>`, sem R3F).
- **Plano por arquivo, não por props:** o plano compilado vai para `<bundle>/public/planos/<nome>-<hash>.json`; o bundle do Remotion é genérico e fica em cache em `.cache/bundle-<hash>` (só refaz quando `src/` muda).
- **Ocorrência 1-based:** `["big", 2]` = segunda vez.
- **Fogo:** tempo de chegada por célula (Dijkstra com vários focos, vento e morro). O primeiro a chegar queima e bloqueia o outro, e assim o contrafogo para o incêndio sozinho. `chega: {marca, em}` calibra a velocidade.
- **Reações automáticas:** o compilar troca a expressão de quem está em cena a cada frase, dentro da mesma "família" da expressão atual.
- **Fogo da tocha:** a origem é a ponta real da tocha no quadro do contato (`animarPersonagem` + `pega`/`ponta` do objeto).
- PowerShell 5.1: não use Get-Content/Set-Content para editar arquivos UTF-8 (estraga acentos). Use `[IO.File]::ReadAllText/WriteAllText` ou o Edit.

- 2026-12-20: os 3 agentes (personagens, mundo, efeitos) pararam no limite de 5 h do plano e foram retomados com SendMessage (o trabalho deles fica salvo nos arquivos). Se cair de novo: retome cada área relendo a pasta dela.
- `final` renderiza JPGs com renderFrames (D:/remotion-tmp/molde-quadros/<nome>), roda o detector de faixas nos JPGs e re-renderiza SÓ os quebrados com concorrência 1, depois junta com ffmpeg (libx264 crf 17) + som. Concorrência padrão em molde/config.json: **2** (calibrada em 2026-12-20, ver abaixo).
- Detector de faixas ignora quadro liso (desvio < 8) e exige razão < 0,5 contra o deslocamento 37 (evita falso positivo em céu).

## Estado em 2026-12-20 (fim da rodada)
- `npm run testar`: 6 arquivos passam; `npx tsc -p .` sem erros.
- Backfire refeito: história com 83 linhas; checar de estado sem marcas; vídeo 1080x1920/30 fps, −14 LUFS, pico −1,4 dBFS, luma 0,40, p98 205, 0,03 % > 250.
- Render GPU (GTX 1660 Super, concorrência 1): 174 s para 53,8 s = ~3,2 min por minuto de vídeo; `final` completo (render + faixas + som + junção + checagem) ~6,8 min por minuto. Nenhum quadro em faixas detectado.
- Falta / próximo: (1) em glides entre focos distantes aparecem ~0,3 s de parede/fundo no meio do voo (2 casos no Backfire: q321, q592) — encurtar o lead ou cortar quando o meio do voo não vê nenhum dos dois focos; (2) moiré nas roupas com padrão (terno do prefeito, xadrez) em closes; (3) concorrência 2 não calibrada (o detector de faixas existe; testar `config.json` concorrencia 2); (4) segurar objeto sentado; (5) noite escura no chão queimado (luma 0,31 no trecho 5).

## Rodada 2026-12-20 (noite): pendências do molde
Pedido: zoom demais na cara, parede no meio do voo, moiré, objeto no rosto, noite escura, flashes demais, calibrar concorrência 2, mensagem vermelha no terminal.
- **Mensagem vermelha** ("Unable to close browser tab … No target with given id found"): corrida no fechamento do Chrome, inofensiva (todos os quadros já estavam salvos). Corrigida com `fecharSeguro` (tools/render.ts). No render novo: 0 linhas vermelhas.
- **Zoom na cara** (padrão do motor, `ritmo.rostoMax` 0,35 / `rostoClose` 0,27 / `crashIntervaloS` 10): antes 339 quadros com rosto > 35 % (pico 82 %); agora 0. Reação alterna médio/close; crash-zoom espaçado. `checar` acusa `rosto-grande`.
- **Parede no voo:** q321/q592 eram cortes adiantados 0,3 s (corrigido); voo longo à noite olhava o chão (olhar chega antes + voo cego vira corte). Cortes/chicotes: 13 (antes 14).
- **Moiré:** traço/ponto subpixel por cobertura, xadrez funde para a cor média, mipmaps nos cartões.
- **Objeto no rosto:** haste a ≥ 1,25 HH da cabeça (era 0,8 HH em pé e sentado). `checar` acusa `objeto-no-rosto`.
- **Noite:** carvão 7–18 % (era 3,5–11 %), teto de exposição sobe à noite. Trecho 5: luma 0,31 → 0,32 no trecho, pior quadro 0,14 → 0,20; visualmente com detalhe.
- **Flashes:** 18 → 7 (~1 a cada 8 s, mínimo 3 s entre eles).
- **Testes novos:** camera.test (rosto ≤ 35 %, crash-zoom espaçado + ≥ 40 % médios, corte na palavra, flashes), personagens.test (objeto longe do rosto sentado/em pé), checar.test (acusa rosto-grande e objeto-no-rosto). `npm run testar`: 6 arquivos passam; `npx tsc -p .` sem erros.
- **Backfire refeito** (concorrência 2): render 145,3 s (2,7 min por minuto; concorrência 1 dava 171 s) · faixas 55 s, 0 quadros quebrados · total 6,4 min. Estado sem marcas. Vídeo −14 LUFS, pico −1,4 dBFS, luma 0,39, p98 204.
- Falta / próximo: (1) `estourado` em q912 (flash de impacto 0,55 sobre o fogo: 1,0 % > 250) — já existia; baixar a força do flash quando há fogo no quadro; (2) plano aberto de 40 s mostra só campo queimado (escuro, sem assunto) — o automático poderia pôr alguém ou a frente do fogo no quadro; (3) medir concorrência 3 (GPU 6 GB).

## Rodada 2026-12-21: conferência + vídeo "Canary in the Mine"
- Pendências da rodada anterior conferidas: zoom na cara e linhas vermelhas resolvidos (Backfire: checar sem marcas).
- Corrigido: flash sobre fogo (teto 0,2); rosto grande em glides passando colado em quem não é foco (corte seco); pega da pá.
- Peças novas: objetos `gaiola`, `gaiola-caido`, `gaiola-oxigenio`; som `canto` (canário).
- Falta / próximo: gaiola segue a regra de "haste" e às vezes fica inclinada na mão (devia pendurar na vertical pela alça); interior da mina não existe (tudo acontece na boca da mina); medir concorrência 3.
- Pedido do andre (21/12, sem refazer o Canary): apito constante (ambiente da mina), cavar no nada, fumaça sem fonte, vermelho no editor. Tudo virou regra do motor (ver LICOES). Pasta de vídeos prontos: `../videos-prontos/`.
