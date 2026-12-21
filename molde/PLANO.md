# Molde — Plano de implementação

> Para agentes: use superpowers:executing-plans (líder) e superpowers:subagent-driven-development (donos de área). Passos com `- [ ]`.

**Objetivo:** motor reutilizável (Three.js + Remotion) que transforma `roteiro.txt` + `historia.ts` (≤150 linhas) em um Short 1080x1920/30 fps no estilo do workflow (`config/WORKFLOW-VIDEOS.md`).

**Arquitetura:** `historia.ts` (declarativo, tipado) + `tempos.json` → `compilar()` → `plano.json` (serializável, com fogo pré-calculado e câmeras resolvidas) → `estado(plano, t)` (função pura, roda no Node) → Remotion só desenha o estado (three.js imperativo num `<canvas>`, sem R3F). Checagens rodam sobre `estado` sem render. O bundle do Remotion é genérico (recebe o plano por `inputProps`) e fica em cache: não se refaz por vídeo.

**Pilha:** Remotion 4.0.550, three 0.187, React 18, TypeScript + tsx, Node 26; Python 3.11 (`../.voz/venv`: kokoro-onnx, faster-whisper, numpy, scipy, Pillow); ffmpeg 9.1; GPU GTX 1660 Super (`gl: "angle"`).

**Spec:** `../PEDIDO-MOLDE.md` + `../config/WORKFLOW-VIDEOS.md`.

## Restrições globais
- 1080x1920, 30 fps, legenda ligada por padrão (uma palavra, branca, contorno preto, faixa 288–1248 px).
- Ocorrência de palavra **1-based**: `["big", 2]` = segunda vez. Palavra repetida sem número → erro.
- Voz começa no quadro 0; maior pausa < 0,8 s; vídeo termina ~0,25 s depois da última palavra.
- Gesto 5–6 quadros terminando 0–3 quadros antes da palavra; expressão troca dentro de uma piscada 2–4 quadros antes.
- Exposição: luma média ~0,45; p98 ≤ ~240; saturação ~0,46; < 0,5 % dos pixels > 250.
- Som final −14 LUFS, pico ≤ −1 dBTP.
- TEMP/TMP = `D:/remotion-tmp` em todo render.
- Áreas com dono (pastas): `motor/nucleo` (líder), `motor/personagens`, `motor/mundo`, `motor/efeitos` (+pós), `motor/camera`, `tools/som`, `tools/checar`. Contratos só em `motor/nucleo/tipos.ts` e constantes exportadas.

## Revisão: falhas prováveis sem teste
1. Palavra com pontuação/aspas/contração ("That's", "harvest!") → normalizar igual no roteiro e na história.
2. Whisper erra/une palavras → alinhamento por sequência com fallback proporcional; nunca perder palavras do roteiro.
3. Câmera em lugar estreito (interior, mina) sem posição livre → relaxar distância/altura e acusar no `checar`, nunca travar.
4. Personagem sem cena/marca ou marca inexistente → erro do validador com sugestão.
5. Render com concorrência > 1 quebrando quadros → `final` roda o detector de faixas e re-renderiza só os quadros marcados.

---

### Etapa 1 — Esqueleto (líder)
Arquivos: `package.json`, `tsconfig.json`, `src/index.ts`, `src/Root.tsx`, `src/motor/nucleo/{tipos,util,palavras,historia,compilar,estado}.ts`, `src/render/{Video,Cena,Legenda}.tsx`, `tools/{cli,voz.py,stills,bundle}.ts`, `testes/nucleo.test.ts`.
- [ ] Testes: `acharPalavra` (1-based, frase de várias palavras, recusa ambígua), `validar` (nome inexistente com sugestão), `estado` determinístico (mesmo t → mesmo JSON).
- [ ] `voz`: Kokoro am_adam por frase + faster-whisper (word timestamps) alinhado ao roteiro + envelope de amplitude por quadro.
- [ ] Stills de uma história de teste com 3 cenas. Commit.

### Etapa 2 — Personagens (agente dono de `motor/personagens`)
Produz `animarPersonagem(plano, id, t, cam) → EstadoPersonagem` (puro) e `desenharPersonagem(ctx, ep)` (Canvas2D). ≥40 expressões, extras, poses, gestos, caminhada presa à distância, mãos com encaixe, 5 corpos × guarda-roupa. Testes: folha de expressões, folha de poses, clipe andando com checagem de pé deslizando.

### Etapa 3 — Mundo (agente dono de `motor/mundo`)
Produz `LUGARES` (dados puros: altura(x,z), marcas, caminhos, colisores, objetos), `OBJETOS` (≥25, com pega/ponta/base/tamanho), `HORAS`, e `construirLugar(nome) → THREE.Group` + materiais pintados. Teste: still de cada lugar em 3 planos.

### Etapa 4 — Efeitos e pós (agente dono de `motor/efeitos`)
Produz `simularFogo` (pré-cálculo no compilar), `estadoEfeitos(plano,t)` (puro), objetos three dos efeitos e o compositor (ink → lente → bloom → tone map → grade → vinheta) com controle de exposição. Teste: clipe tocha→trigo.

### Etapa 5 — Câmera e montagem (líder)
`motor/camera`: planos automáticos por tipo/foco/lugar, oclusão por raio contra colisores, ritmo (~1 composição/s, glides 18–40 f, creep), cortes/chicotes/flashes/tremidas.

### Etapa 6 — Som (`tools/som`)
Efeitos sintetizados por evento, música por clima em 3 trechos com ducking, loudnorm −14 LUFS/−1 dBTP.

### Etapa 7 — Checagem (`tools/checar`)
Estado + vídeo (2.9), `folha`; testes que injetam cada erro e veem o alarme.

### Etapa 8 — Prova
`projects/backfire-molde/historia.ts` + prova curta (interior ou porto). Renders finais e números.

### Etapa 9 — Documentação
`LEIAME.md`, `CATALOGO.md` (gerado), `LICOES.md`, `../PEDIDO-DIARIO.md`.
