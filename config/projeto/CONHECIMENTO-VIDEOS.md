# Conhecimento dos vídeos (guia central)

Guia consolidado de tudo o que o andre ensinou sobre os vídeos. Fonte até agora: a conversa "Vídeos de historinhas automatizados" (18 a 20/12/2026) e os arquivos em `Moved chats/Vídeos de historinhas automatizados-9b22d068/`. Os outros 3 chats ainda não foram movidos; quando chegarem, entram aqui.

Última atualização: 20/12/2026.

---

## 1. Objetivo

- Produzir Shorts de historinha animada **com rotina**, para postar em **YouTube, Instagram e TikTok**.
- Meta: **cerca de 3 vídeos por dia**, gastando pouco do limite do plano **Pro** (o melhor modelo dele é o **Opus 5.5**).
- Caminho escolhido: **molde reutilizável** (motor Three.js + Remotion) no PC dele. Cada vídeo novo vira só roteiro + um arquivo curto de cenas.

## 2. Regras do andre (sempre valem)

- **Só criar vídeo quando ele mandar.** Pesquisa e preparação sim; vídeo não, sem pedido.
- **Vídeo em inglês** (narração, legenda, texto na tela). **Conversa com ele em português.**
- **Formato escolhido: Three.js + Remotion.** O HyperFrames (HTML/CSS) só serviu de comparação; ele preferiu o 3D.
- **Não postar** sem ele pedir. Quando postar: marcar "conteúdo gerado por IA" onde a plataforma pedir. Eu não digito senhas nem resolvo captcha.
- Quando ele diz **"PARA"** ou "não faz mais nada", parar na hora e dizer o que ficou salvo e onde.
- Avisar limites **antes** de gastar tempo renderizando, não só no fim.
- Ele quer que eu **trabalhe o tempo necessário** quando for a hora, sem ficar perguntando.

## 3. Pasta local e ambiente

- PC: Windows (DESKTOP-VHFOSFA), usuário `4Gamers`.
- **Pasta do projeto: `C:\Users\4Gamers\Downloads\video`**
- Placa de vídeo: **GTX 1660 Super, 6 GB**. TEMP do render aponta para o disco **D:** (~222 GB livres).
- Claude Code instalado no PC (`claude` na pasta `video`, auto mode ligado com Shift+Tab). Git instalado.
- Logins no navegador do app Claude: **YouTube** (canal `apolo_7921`) e **TikTok** conectados em 18/12. O TikTok pode expirar; refaz com QR code.

### O que existe na pasta `video`

| Caminho | O que é |
|---|---|
| `molde/` | **O motor pronto** (Three.js + Remotion), com Git. `LEIAME.md`, `CATALOGO.md`, `LICOES.md`, `PROGRESSO.md` |
| `PEDIDO-DIARIO.md` | Pedido curto para cada vídeo do dia a dia (Sonnet 5.5, conversa nova) |
| `PEDIDO-MOLDE.md` | Pedido que construiu o molde. "continue o molde" retoma pelo `PROGRESSO.md` |
| `PEDIDO-VIDEO.md` | Pedido antigo (vídeo do zero). Só para mexer pesado no motor |
| `config/WORKFLOW-VIDEOS.md` | O guia fixo de estilo (resumido na seção 5) |
| `config/analise-ricksclips.md` | Análise dos 20 Shorts do Ricks Clips com números e transcrições |
| `config/modelo-in-this-town.md` | Modelo antigo "In this town" estilo Roblox (ficha de 5 linhas) |
| `config/voz.json`, `canal.json`, `rotina.json`, `fila-de-ideias.md`, `historico.json` | Configs do pack antigo (rotina de 3/dia, canal "Story City 3D", nome inventado) |
| `skills/` | `cartoon-3d-short` (mromidev, MIT) + `skills-video.zip` (51 skills: Remotion, Three.js, Superpowers, HyperFrames) e `INSTALAR-SKILLS.bat` |
| `projects/backfire/` | Backfire original (zip do projeto) |
| `projects/backfire-molde/final.mp4` | Backfire refeito no molde |
| `projects/oito-sinos/final.mp4` | Prova curta do molde em outro lugar e elenco |
| `INSTALAR.bat`, `ROTINA.md` | Instalador e rotina de postagem do pack antigo |

Cópias dos documentos principais também estão na Library deste projeto, em `Moved chats/...`.

## 4. Estilo: referências e evolução

1. **"In this town" estilo Roblox** (primeira ideia). Referências: @whatifstoriess_ (91,7 mil seguidores, "Daily Block Stories", tema família e gratidão, noite e neve, brilho 113, tom quente), @neyroblox23, @talesbyyoshi, @synelite1 (claros, brilho 143 a 152, saturação 0,38 a 0,42, corte a cada 1 a 2 s). Bonecos blocudos originais, nunca copiar avatares ou itens do Roblox. Detalhes em `modelo-in-this-town.md`.
2. **Ricks Clips** (@RicksClips3000), o estilo que virou padrão: bonecos **2D chapados** (cabeça branca redonda, olhos de ponto, contorno fino) num **mundo 3D pintado**. Tutoriais de base: **diegokk** ("Fábrica de ANIMAÇÕES 3D só com o CLAUDE", 6 regras + agentes) e **mromidev** (skill `cartoon-3d-short`).

## 5. Workflow fixo (resumo do `WORKFLOW-VIDEOS.md`)

**Princípio:** medir, não opinar. Toda regra vira número (quadros, tempo, palavra). Nada está pronto sem renderizar e assistir.

### Roteiro (fórmula Ricks Clips)
1. **Gancho**: absurdo dito como fato na 1ª frase, sem introdução ("He set his own wheat field on fire to save the whole village.").
2. **"You see,"** + contexto em 1 a 2 frases.
3. **Escalada** de 3 a 6 batidas, com alguém duvidando numa fala curta e uma piada de exagero.
4. **Pergunta**: "Wait, what?" / "So how...?"
5. **"You see," / "Well,"** + explicação com analogia do dia a dia.
6. **Virada final** em 1 a 2 frases; o vídeo corta na última palavra.
- 55 a 70 s, ~3,7 palavras/s, frases de ~13 palavras. Cada frase tem que ser desenhável. Fatos checados. Nunca copiar roteiros.

### Voz e tempo
- **Kokoro am_adam** (local, grátis). ElevenLabs só se ele puser chave no `.env`. A voz dos canais de referência **não foi identificada**.
- Voz desde o quadro 0, pausa máxima 0,8 s. Tempo por palavra pelo **Whisper**; esses tempos comandam gesto, expressão, corte, legenda e som.
- Gesto de 5 a 6 quadros terminando 0 a 3 quadros **antes** da palavra. Expressão troca durante uma piscada.

### Personagens
- Montados por partes (cabeça, olhos, sobrancelhas, boca, tronco, braços com cotovelo, pernas com joelho, mãos). ~3,5 cabeças de altura.
- Caminhada com pé plantado, antecipação, exagero, acomodação, piscada a cada 0,5 a 2,3 s, boca na fala, respiração parado.
- **Expressões mudando o tempo todo** (Ricks: ~50 num Short de 25 s; kit de 40+ rostos e extras: suor, lágrima, veia de raiva).
- Objetos presos pela mão no ponto de pega.

### Lógica do nosso mundo (regra que o andre cobrou)
- **Nada flutua.** Tudo segurado, apoiado ou caindo.
- **Fogo nasce pequeno onde encosta** e se espalha só onde há o que queimar; base da chama visível sobre o combustível; chão queimado atrás.
- Causa antes de efeito, pés no chão, ninguém atravessa objetos, escala coerente.

### Mundo, luz e efeitos
- Contorno de tinta ~3 px a 1080, cores saturadas, luz quente com sombras azuis/roxas, neblina da cor do horizonte. **Nenhum cenário vazio.**
- Fundo desfocado em ~1/3 do tempo. Brilho médio ~0,45, saturação ~0,46, p98 até ~240, nada estourado.
- Arco de luz: claro → escuro no meio → claro no fim.
- **Informação vira objeto**: número dito aparece na cena na palavra exata.

### Câmera e edição
- Imagem mudando em ~77% dos quadros; nova composição a cada ~1 s; aproximação lenta nas pausas; movimentos de 18 a 40 quadros.
- ~7 cortes secos ou chicotes e ~20 flashes por vídeo; tremida que some em ~7 quadros.
- Legenda de **uma palavra por vez**, branca com contorno preto, meio-baixo (288 a 1248 px de altura).

### Som
- Um efeito por acontecimento, música abaixo da voz, final em **−14 LUFS**, pico até −1 dBTP.

### Divisão de tarefas (o andre disse que é muito importante)
- Cada área tem um agente dono dos próprios arquivos: câmera, mundo e luz, cenário e materiais, personagens, efeitos, pós, som.
- Primeiro agentes de análise medem a diferença para a referência; depois os donos corrigem.
- Junção arquivo por arquivo, contratos em constantes exportadas, correção só para o dono.
- **Verificador separado** (que não fez o trabalho) dá nota por área com número do quadro.
- No plano Pro: **no máximo 3 agentes ao mesmo tempo**.

### Checagem antes de entregar
1. Quadros parados: câmera dentro de casa, objeto tapando rosto, cor errada, lógica do mundo.
2. Render inteiro assistido: atravessar objeto, pé deslizando, expressão atrasada, câmera sem mostrar o que importa, objeto flutuando, efeito sem causa.
3. Quadro a quadro: preto/branco, congelado (12+ quadros), faixas repetidas (re-renderizar), volume.

## 6. O molde (estado em 20/12/2026)

Construído no PC pelo Claude Code (Opus 5.5) seguindo o `PEDIDO-MOLDE.md`, em 9 etapas, com commits.
- **Ideia central:** `estado(historia, t)` calcula tudo sem renderizar; checagens rodam sobre o estado em segundos.
- História em TypeScript ancorada em **palavras do roteiro** (palavra repetida exige número da ocorrência). Backfire no molde: história de poucas linhas contra ~1.500 linhas de código do original.
- Peças: elenco por partes com 40+ expressões, 8 lugares (vila, campo, interior, praça, rua, porto, mina, estrada), 25+ objetos, câmera automática com teste de oclusão, fogo que nasce na ponta da tocha, pós ink → lente → bloom → tone map → grade → vinheta.
- Comandos (`npm run` em `molde/`): `novo`, `voz`, `validar`, `checar`, `folha`, `stills`, `final`, `catalogo`, `testar`.
- **Render na GTX 1660 Super:** ~3,2 min por minuto de vídeo; final completo (render + checagem + som + junção) ~6,8 min por minuto. Sem quadros em faixas. Hoje renderiza um por vez.

### Uso do dia a dia
1. Abrir `PEDIDO-DIARIO.md`, trocar `[IDEIA DA HISTÓRIA, ou "você escolhe"]` pela ideia.
2. Claude Code numa **conversa nova** na pasta `video`, `/model` → **Sonnet 5.5**, auto mode.
3. Mandar: `Leia o PEDIDO-DIARIO.md e siga tudo.`
4. Medir quanto do limite o primeiro vídeo diário gasta, para saber se cabem 3 por dia.

Se o limite acabar no meio: fechar sem medo (tudo fica em arquivo e commit), voltar e mandar `continue o molde`.

## 7. Lições aprendidas

- **"No curtains after 8 PM"** (pack antigo, 53,9 s): o andre achou horrível. Bonecos arredondados, cenário vazio, corte a cada ~3 s, sem expressões, legenda sem tempo por palavra, sem efeitos sonoros, entregue sem assistir inteiro e com uma cena quebrada. Lição: resolver visual de bonecos e cenários antes de qualquer vídeo, e avisar limites antes de renderizar.
- **Backfire** (Three.js + Remotion e HyperFrames, mesma história): ele gostou do 3D. Erros: tocha com cabo pendurado e chama solta ("martelo flutuando"), fogo surgindo de uma vez com a base escondida ("pegando de baixo"), amarelo e laranja estourados, bonecos rígidos trocando de desenho, palavra repetida "big" pegando a ocorrência errada, render 3D sem GPU com 2 processos gerando quadros em faixas.
- **Backfire no molde:** o andre achou o vídeo bom, mas **com zoom demais no rosto dos personagens** de vez em quando. Disse que eu vou aprendendo com o tempo.
- Sandbox na nuvem não tem GPU nem Whisper: render e tempo por palavra devem rodar no PC dele.
- Skill de economia `caveman` corta só 1 a 3% da conta; o que economiza de verdade é o molde (cada vídeo = roteiro curto) + Sonnet no dia a dia + conversa nova por vídeo.
- Postagem: TikTok pela API oficial sai privado até auditoria; YouTube cabe ~6 uploads/dia; Instagram até 100. Recomendação: 1 a 3 por dia com histórias diferentes.

## 8. Pendências

Mandadas ao Claude Code do PC em 20/12 (prompt de correção); ainda não confirmadas como resolvidas:
1. **Zoom demais no rosto**: limitar closes (rosto até ~35% da altura do quadro), no máximo 1 crash-zoom a cada ~10 s, mais planos médios nas reações, como padrão do motor.
2. Câmera mostrando parede no meio dos voos longos (quadros 321 e 592 do Backfire).
3. Moiré nas roupas xadrez e no terno do prefeito.
4. Objeto encostando no rosto quando o personagem está sentado.
5. Noite escura demais sobre o chão queimado (luma 0,31).
6. Excesso de flashes no Backfire.
7. Calibrar render com 2 em paralelo.
8. **Mensagens em vermelho no PowerShell**: não se sabe o que eram; o pedido manda o Claude Code explicar e corrigir.

Outras em aberto:
- Primeiro vídeo diário com `PEDIDO-DIARIO.md` ainda não feito; medir gasto de limite.
- Voz dos canais de referência não identificada (padrão segue am_adam).
- Rotina de postagem automática e tarefa agendada ainda não criadas.
- Os vídeos `No curtains after 8 PM.mp4` e os dois `Backfire` (mais de 32 MB) não vieram na mudança; continuam no chat original.

## 9. Outros materiais

- Pesquisa no navegador: [Pesquisa: vídeos de história em estilo Roblox (In this town)](https://claude.ai/code/artifact/bcf7646e-bd5b-4b14-9c90-a419783c65d1)
- Repositórios avaliados em 18/12: VoiceStudio (debpalash, voz local, só se quiser clonar voz), OpenWhispr (ditado, não serve), OpenSEO (precisa da API paga DataForSEO), open-higgsfield (vídeo por IA, modelos pesados).
