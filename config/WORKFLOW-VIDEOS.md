# Workflow dos vídeos de historinha 3D (guia fixo)

Junta os 2 tutoriais (diegokk: 6 regras + agentes; mromidev: skill cartoon-3d-short), a análise dos 20 Shorts do Ricks Clips (`config/analise-ricksclips.md`) e as lições dos vídeos "No curtains after 8 PM" e "Backfire".

Regras do dono:
- Só criar vídeo quando ele mandar.
- Narração, legenda e texto do vídeo em inglês. Falar com ele em português.
- Formato preferido: **Three.js + Remotion**. A versão HyperFrames (HTML/CSS) só serviu de comparação.

## Princípios
- Medir, não opinar. Toda regra vira número: quadros, tempo e em qual palavra.
- Nenhuma etapa está pronta sem renderizar e assistir como espectador.
- Cada quadro é calculado a partir do tempo, para qualquer quadro poder ser renderizado sozinho e sair igual.
- Construir personagens e lugares uma vez só e reaproveitar no vídeo inteiro.
- Avisar os limites antes de gastar tempo renderizando, não só no fim.

## Roteiro (fórmula do Ricks Clips)
1. **Gancho:** a primeira frase é um absurdo ou paradoxo dito como fato, sem introdução. Ex.: "He loaded the shotgun with gold and fired it into the walls of the mine." / "If you X, Y."
2. **"You see,"** seguido do contexto em 1 a 2 frases.
3. **Escalada de 3 a 6 batidas:** alguém zomba ou duvida numa fala curta, com uma piada de exagero.
4. **Pergunta:** "Wait, what?" / "So how...?"
5. **"You see," ou "Well,"** seguido da explicação com uma analogia do dia a dia.
6. **Virada final** em 1 a 2 frases. O vídeo corta na última palavra.

Números e cuidados:
- 55 a 70 s, cerca de 3,7 palavras/s, frases de cerca de 13 palavras.
- Cada frase tem que ser uma imagem que dá para desenhar. Se não dá, a frase sai.
- Checar os fatos. História, personagens e voz sempre próprios. Nunca copiar roteiros do canal de referência.

## Voz e tempo
- Voz padrão: Kokoro am_adam. Sem silêncio sobrando: a maior pausa fica abaixo de 0,8 s e a voz começa no primeiro quadro.
- Tempo de cada palavra pela transcrição do áudio (Whisper), com o início e o fim de cada palavra corrigidos. Esses tempos comandam o gesto, a expressão, o corte de câmera, a legenda e os efeitos sonoros.
- O gesto leva 5 a 6 quadros e termina 0 a 3 quadros **antes** da palavra, nunca depois.
- A expressão troca durante uma piscada.

## Personagens e animação
- Estilo: 2D chapado com contorno, cabeça branca grande e redonda, olhos de ponto, membros finos e cerca de 3,5 cabeças de altura. O personagem recebe a luz da cena e projeta sombra no chão.
- **Boneco montado por partes** (cabeça, olhos, sobrancelhas, boca, tronco, braços com cotovelo, pernas com joelho, mãos), não um desenho parado.
  - Caminhada de verdade, com o pé plantado no chão. Balanço de 3 a 7%. Inclinação de 1 a 7°.
  - Antecipação antes de agir, exagero e acomodação depois. A cabeça puxa o movimento e os braços vêm atrás. Nunca mexer as duas metades iguais ao mesmo tempo.
  - Piscada a cada 0,5 a 2,3 s, durando 4 quadros.
  - Boca mexendo com a fala de quem está falando.
  - Respiração quando o personagem está parado.
- **Expressões mudando o tempo todo:** reação a cada frase. O Ricks chega a cerca de 50 expressões num Short de 25 s. O kit tem de 14 a 43 rostos, mais extras como gota de suor, lágrima e veia de raiva.
- **Objetos segurados de verdade:** a mão envolve o cabo e o objeto acompanha a mão.

## A lógica do nosso mundo (regra fixa)
- Nada flutua. Todo objeto está segurado, apoiado ou caindo com gravidade.
- Fogo nasce pequeno exatamente onde encosta (ponta da tocha, faísca) e cresce e se espalha a partir dali, só onde há o que queimar. Nunca surge de baixo do chão nem já gigante. A base da chama fica sobre o combustível. Atrás da frente de fogo, o chão fica queimado.
- Causa antes de efeito. Os pés tocam o chão e ninguém atravessa objetos.
- Escala coerente entre pessoas, casas e objetos.

## Mundo, luz e efeitos
- Mundo 3D com textura pintada e contorno preto nas arestas (cerca de 3 px a 1080). Cores saturadas, luz quente e sombras azuis ou roxas, sem preto esmagado. Neblina da cor do horizonte.
- Nenhuma cena em chão vazio: sempre objetos, luz e fundo.
- Fundo desfocado em cerca de 1/3 do tempo (closes e planos médios), com o foco nos olhos.
- Brilho só nas fontes de luz fortes. Luz do fogo tingindo rostos e chão.
- Exposição controlada: nada estourado em branco ou amarelo. Na média, brilho em torno de 0,45 e saturação em torno de 0,46.
- Arco de luz que segue a história: claro de dia, escuro no meio (noite azul, tempestade, túnel) e claro no fim.
- **Informação vira objeto:** um número dito aparece na cena (placar, papel, contador) exatamente na palavra.
- Efeitos 2D na cena 3D: faíscas, brasas, fumaça, poeira, linhas de velocidade e estrelinhas no impacto.

## Câmera e edição
- A câmera quase nunca para: em cerca de 77% dos quadros a imagem muda.
  - Toda pausa tem uma aproximação lenta (0,15 a 0,35% por quadro).
  - Movimentos suaves de 18 a 40 quadros.
  - Nova composição a cada cerca de 1 s.
- Corte seco só em salto grande. Transições seguindo um objeto, chicote de câmera ou dissolve curto.
- Cerca de 20 flashes curtos por vídeo, em impactos e trocas de lugar.
- Tremida no impacto: troca de sentido a cada quadro e some em cerca de 7 quadros.
- Legenda de uma palavra por vez, branca com contorno preto, no meio-baixo da tela e dentro da área segura (288 a 1248 px de altura).

## Som
- Um efeito sonoro para cada acontecimento.
- Música sempre abaixo da narração.
- Volume final em cerca de −14 LUFS.

## Divisão de tarefas (muito importante)
- Cada área tem seu agente, dono dos próprios arquivos numa cópia própria do projeto. Ninguém mexe no arquivo do outro.
- Donos:
  - câmera: story/camera (cortes, câmeras, foco, objetos em primeiro plano)
  - mundo e luz: world, lights, grade
  - cenário e materiais: build, paint
  - personagens: rig, cast, expressões
  - efeitos: fire, particles
  - pós: ink, lensblur, composer
  - som
- Primeiro, agentes de análise medem a diferença para a referência (`skills/cartoon-3d-short/references`, `config/analise-ricksclips.md`) com números e escrevem relatórios. Depois, os donos corrigem.
- Juntar o trabalho arquivo por arquivo, com backup. Os contratos entre áreas ficam em constantes exportadas. Depois de cada junção, atualizar a cópia de cada agente.
- Cada correção vai só para o dono do arquivo. O resto do vídeo fica igual.
- Um verificador separado, que não fez o trabalho, compara lado a lado, dá nota por área e lista as correções com o número do quadro.

## Checagem antes de entregar
1. **Quadros parados primeiro:** procurar câmera dentro de casa, objeto tapando o rosto, cor errada e quebra da lógica do mundo.
2. **Render inteiro e assistir**, procurando:
   - personagem atravessando objeto;
   - pé deslizando;
   - expressão ou gesto atrasado;
   - câmera sem mostrar o que importa;
   - objeto flutuando;
   - fogo ou efeito sem causa.
3. **Controle de qualidade quadro a quadro:**
   - quadros pretos ou brancos, congelados (12 quadros ou mais), saltos;
   - imagem repetida em faixas, que é falha de captura do 3D: renderizar de novo esses quadros;
   - volume.

## Lições do que já deu errado
- **Cortinas:**
  - bonecos arredondados do pack antigo e cenário vazio;
  - um corte a cada cerca de 3 s;
  - sem expressões e legenda sem tempo por palavra;
  - entregue sem assistir inteiro.
- **Backfire:**
  - tocha desenhada com o cabo pendurado e a chama solta, parecendo um "martelo flutuando";
  - fogo aparecendo de uma vez e com a base escondida, parecendo vir de baixo do chão;
  - cenas estouradas de amarelo;
  - bonecos rígidos, só trocando de desenho;
  - uma palavra repetida no roteiro ("big") que fez o código pegar a ocorrência errada: usar sempre a ocorrência certa;
  - render de 3D sem GPU com 2 processos gerou quadros quebrados.
