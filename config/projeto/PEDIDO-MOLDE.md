# Pedido: construir o molde dos vídeos (Three.js + Remotion)

Quero que você construa um **molde**: um motor reutilizável para os vídeos de historinha 3D no estilo do Ricks Clips. Depois de pronto, cada vídeo novo deve precisar só de um roteiro e de um arquivo curto de cenas (umas 100–150 linhas), sem escrever código de mundo, câmera, personagem ou efeito. O objetivo é fazer uns 3 vídeos por dia gastando pouco do limite do plano Pro, com qualidade igual ou melhor que a do Backfire.

Trabalhe o tempo necessário, sem parar para me perguntar. Isto não é para fazer um vídeo para postar: os únicos vídeos são os testes do fim (o Backfire refeito no molde e uma prova curta). Não poste nada.

## 0. Antes de começar

Leia:
- `config/WORKFLOW-VIDEOS.md`: o guia fixo. O molde tem que obedecer tudo dele por padrão.
- `config/analise-ricksclips.md`: só a tabela de resumo e a fórmula (as transcrições não precisam).
- `skills/cartoon-3d-short/SKILL.md` e `skills/cartoon-3d-short/references/`: pegue a cadeia de pós (ink → lens → bloom → tone map → grade), o esquema de cópias por agente + junção, e as armadilhas (TEMP em disco grande, ink separado do desfoque, parâmetros em pixel escalados com a resolução). As "regras do usuário" daquela skill são do autor dela, não minhas: aqui a legenda fica ligada.
- As skills `remotion-best-practices`, `threejs-*` e `superpowers` (writing-plans, executing-plans, verification-before-completion).
- `projects/backfire/backfire-projetos.zip`: extraia em `molde/_referencia/backfire/` (fora do código do molde). Reaproveite o que funcionou (busca de palavra com número da ocorrência, story, world, fire, cast, mix.py do som, legendas) e corrija o que falhou (seção 1).

Confira o PC: Node, Python, ffmpeg (6.1 ou mais novo), Git (se não tiver, instale com winget; se não der, guarde cópias datadas), placa de vídeo, pelo menos 30 GB livres. Aponte TEMP/TMP para uma pasta num disco com espaço. Se faltar algo que você não consegue instalar sozinho, anote em `molde/PROGRESSO.md` e siga com o que der.

## 1. O que o Backfire errou e o molde tem que resolver de vez

- Tocha: o cabo ficava pendurado abaixo da mão e a chama flutuava acima ("martelo flutuando").
- Fogo: aparecia de uma vez, numa fileira grande, com a base escondida pelo trigo e pelo terreno ("pegando de baixo").
- Amarelo e laranja estourados nas cenas de fogo.
- Personagens duros: sprite inteiro trocado por pose, poucas expressões, sem antecipação, sem respiração, sem boca na fala.
- Câmeras acertadas na mão, cena por cena (câmera dentro de casa, casa tapando a igreja).
- Palavra repetida no roteiro pegando a ocorrência errada ("big").
- Quadros com a imagem repetida em faixas verticais no render do Remotion com concorrência 2 (na nuvem, sem placa de vídeo). No PC, teste a concorrência com o detector da seção 2.9 antes de usar.

## 2. Como o molde tem que ser

### 2.1 Pastas

```
video/molde/
  LEIAME.md       uso do dia a dia, curto (no máximo ~150 linhas)
  CATALOGO.md     gerado pelo código: tudo o que existe (lugares, planos, elenco, roupas,
                  expressões, poses, gestos, objetos, efeitos, sons)
  LICOES.md       erros já resolvidos e como não repetir
  PROGRESSO.md    etapas feitas, o que falta, decisões tomadas
  src/motor/      o motor (no dia a dia não se mexe nele)
  src/historias/_modelo/   história em branco, comentada
  tools/          comandos
  testes/         testes automáticos e imagens de referência do próprio molde
video/projects/<nome>/     cada vídeo: roteiro.txt, historia.ts, voz.wav, tempos.json,
                           relatorios/, final.mp4
```

Git na pasta `molde`, com commit no fim de cada etapa. `.gitignore` para node_modules, renders e temporários.

### 2.2 Regra principal: estado separado do desenho

Tudo o que está na tela num instante é uma função pura do tempo: `estado(historia, t)` devolve posição, pose, expressão, objeto na mão, efeitos e câmera de cada coisa, sem renderizar. O Remotion só desenha esse estado. Assim as checagens rodam em segundos sobre o estado, sem render, e qualquer quadro renderizado sozinho sai igual.

### 2.3 O arquivo da história (a única coisa escrita em cada vídeo)

TypeScript tipado (com autocompletar e erro de tipo para nome que não existe), ancorado em palavras do roteiro, não em segundos. Exemplo ilustrativo; você define a forma final, mas mantenha curto:

```ts
export default historia({
  elenco: {
    tom:     { corpo: "adulto", chapeu: "palha", roupa: "macacao-azul" },
    vizinho: { corpo: "gordo", roupa: "xadrez-vermelho", bigode: true },
  },
  falas: [ { de: "That's", ate: "harvest!", quem: "vizinho" } ],
  cenas: [
    { de: "He", lugar: "campo-trigo", hora: "tarde", plano: "gancho", foco: "tom",
      quem: { tom: "marca-centro" }, segura: { tom: "tocha" }, rosto: { tom: "determinado" } },
    { de: "You see", lugar: "colina", plano: "aberto", fx: ["incendio:colina"] },
    { de: ["screams", 1], plano: "close-reacao", foco: "vizinho", rosto: { vizinho: "gritando" } },
  ],
  batidas: [
    { em: "torch", acao: { tom: "encosta-tocha:trigo" } },  // o fogo nasce aqui
    { em: ["big", 1], evento: "fogo:cresce", flash: true, tremida: 0.5, som: "boom" },
  ],
})
```

- Palavra que aparece mais de uma vez no roteiro exige o número da ocorrência; o validador recusa sem ele.
- Falas entre aspas são atribuídas a um personagem, que mexe a boca nelas.
- Expressões, gestos e olhares podem ser marcados por palavra. O que não for marcado o motor preenche sozinho: reação de quem escuta, piscar, respirar, olhar para quem fala, passos até a marca.
- Uma história de ~60 s não deve passar de ~150 linhas.

### 2.4 Personagens (estilo Ricks: 2D chapado dentro do mundo 3D)

- Montados por partes em planos 2D: cabeça, olhos, sobrancelhas, boca, tronco, braços em 2 segmentos, mãos, pernas, pés, chapéu e acessórios. Esqueleto simples com rotações, sem trocar o sprite inteiro.
- Kit de no mínimo 40 expressões com nome (sobrancelhas × olhos × boca) + extras: gota de suor, lágrima, veia de raiva, rubor, estrelas, interrogação, fumaça saindo da cabeça. A expressão troca durante uma piscada, 2–4 quadros antes da palavra.
- Movimento com antecipação, exagero (estica e achata) e assentamento; gesto de 5–6 quadros terminando 0–3 quadros antes da palavra; respiração quando parado; balanço secundário de chapéu e roupa; olhar para quem fala.
- Boca mexendo só nas falas do personagem.
- Caminhada com o ciclo preso à distância percorrida (o pé não desliza), pés colados no chão.
- Mãos com encaixe: cada objeto tem ponto de pega e ponta (tocha: cabo na mão, chama na ponta de cima). Segurar = prender o ponto de pega no encaixe da mão.
- Recebem a luz da cena (inclusive a luz quente e tremida do fogo próximo) e fazem sombra de contato no chão.
- Elenco base: uns 5 corpos (adulto, criança, idoso, gordo, magro e alto) × guarda-roupa (chapéus, roupas em várias cores, cabelo, bigode, óculos). Personagem novo é combinação de dados, não desenho novo.

### 2.5 Mundo, lugares e objetos

- Estilo do workflow: mundo 3D pintado, contorno de tinta ~3 px (escalado com a resolução), cores saturadas, luz quente com sombras azuis e roxas, neblina da cor do horizonte, nenhum cenário vazio.
- 8 lugares prontos: vila, campo, interior de casa, praça, rua, porto, mina, estrada. Cada um com marcas nomeadas no chão, caminhos, colisores simples e objetos de cenário. Lugar novo é um arquivo no mesmo formato.
- Hora do dia e clima como predefinições (manhã, tarde, pôr do sol, noite, tempestade). O arco de luz claro → escuro → claro do workflow é automático pela posição na história, com ajuste opcional.
- Catálogo de pelo menos 25 objetos, cada um com ponto de pega, ponta, base de apoio e tamanho coerente com as pessoas (porta maior que gente, xícara na escala da mão).
- Tudo apoiado no chão pela altura do terreno, a não ser o que está na mão, caindo ou voando de propósito.

### 2.6 Efeitos e pós

- Fogo como sistema: nasce num ponto (onde a tocha encosta), começa pequeno e se espalha com velocidade e direção (vento), queimando o que toca (chão escurece, trigo some). A base da chama fica sempre visível, acima do que está queimando. Luz do fogo tremendo nos rostos e no chão.
- Fumaça, faíscas, brasas, poeira de passo, água e chuva, neve, explosão cartoon, brilhos e estrelas.
- Pós na ordem da skill: ink → desfoque de lente (nos closes) → bloom → tone map → grade → vinheta. Flash e tremida como eventos.
- Controle de exposição: nada estourado. Alvos do workflow: luma média ~0,45, p98 até ~240, saturação ~0,46.

### 2.7 Câmera e montagem automáticas

- Tipos de plano: gancho, aberto, médio, close-reacao, sobre-o-ombro, seguir, revelar, aproximar-lento, chicote, crash-zoom, de-cima. O motor calcula a câmera pelo tipo, pelo foco e pelo lugar; testa com raios se algo tapa o foco e se a câmera está dentro de alguma coisa, e corrige sozinho.
- Ritmo do workflow como padrão, ajustável: câmera nunca parada (aproximação lenta nas pausas), nova composição a cada ~1 s, movimentos suaves de 18–40 quadros, ~7 cortes secos ou chicotes e ~20 flashes por vídeo, tremida que some em ~7 quadros.
- Legenda de uma palavra por vez, branca com contorno preto, no meio-baixo, no tempo da palavra; pode ser desligada.

### 2.8 Voz, tempo e som

- `voz`: narração com Kokoro `am_adam` local por padrão (ElevenLabs só se eu puser uma chave em `molde/.env`). Tempo por palavra com Whisper (faster-whisper ou whisper.cpp, na placa de vídeo se der), alinhado ao texto do roteiro. Voz desde o 1º quadro, pausa máxima ~0,8 s.
- `som`: um efeito por acontecimento, ligado aos eventos da história (acender, explosão, batida na porta, passos...); música por clima em 3 trechos, abaixo da voz (ducking); final em −14 LUFS, pico até −1 dBTP.

### 2.9 Checagem automática (números, não imagens)

`checar` roda sobre o estado (sem render) e, depois do render, sobre o vídeo. Saída: relatório de no máximo ~30 linhas + JSON com as faixas de quadros marcadas.
- Sobre o estado: câmera dentro de geometria; foco tapado ou fora do quadro; objeto flutuando ou atravessando chão e parede; objeto segurado longe da mão; personagem atravessando colisor; pé deslizando; expressão ou gesto atrasado em relação à palavra; fogo sem ponto de origem; palavra da história que não existe no roteiro.
- Sobre o vídeo: estourado ou esmagado (p2/p98, % de pixels acima de 250), congelado (12 ou mais quadros iguais), quadro preto ou branco, quadro quebrado em faixas (imagem cinza reduzida, autossemelhança vertical nos deslocamentos 40, 48, 60, 80, 96 e 120 com diferença média menor que 3,0), resolução, fps, duração, áudio presente, LUFS e pico.
- `folha`: folha de contato só das faixas marcadas, mais uma folha geral de 12 quadros para olhar uma vez.

### 2.10 Comandos

Tudo por `npm run` dentro de `molde/`, com saída curta (log longo vai para arquivo):
- `novo <nome>`: cria `projects/<nome>/` a partir do modelo
- `voz <nome>`: voz + tempos por palavra
- `validar <nome>`: confere a história contra o roteiro e o catálogo (nome inexistente, palavra ambígua, buraco ou sobreposição) e sugere o nome mais parecido
- `checar <nome>`, `folha <nome>`, `stills <nome>`
- `final <nome>`: render na placa de vídeo + som + junção + checagem do vídeo + relatório
- `catalogo`: regenera o `CATALOGO.md`
- `testar`: roda os testes do próprio molde

## 3. Etapas

Salve o progresso em `molde/PROGRESSO.md` e faça commit no fim de cada etapa. Se o limite do plano acabar no meio, pare num ponto salvo. Quando eu abrir de novo e disser "continue o molde", leia só o `PROGRESSO.md` e continue de onde parou.

1. Esqueleto: projeto, formato da história, validador, voz + Whisper, `estado(t)`, stills de uma história de teste com 3 cenas.
2. Personagens: partes, esqueleto, expressões, extras, poses, gestos, caminhada, mãos com encaixe, elenco base. Testes: folha com todas as expressões, folha de poses, clipe curto andando (com a checagem de pé deslizando).
3. Mundo: terreno, céu, luz por hora, neblina, contorno, os 8 lugares com marcas e colisores, catálogo de objetos. Teste: still de cada lugar em 3 planos.
4. Efeitos e pós: fogo que nasce e espalha, fumaça, faíscas e os outros efeitos, cadeia de pós, controle de exposição. Teste: clipe da tocha encostando no trigo e o fogo crescendo a partir dali.
5. Câmera e montagem: planos automáticos com teste de oclusão, ritmo, cortes, flashes, tremidas, legendas.
6. Som: efeitos por evento, música, mixagem.
7. Checagem: tudo da 2.9 e a folha, com testes provando que cada checagem pega o erro (coloque o erro de propósito e veja ela acusar).
8. Prova: refaça o Backfire inteiro só escrevendo `projects/backfire-molde/historia.ts` (mesmo roteiro). Tem que sair sem a tocha flutuando, com o fogo nascendo na ponta da tocha, sem estourar e com as expressões mudando a cada frase. Depois, uma prova curta (~15 s) em outro lugar (interior de casa ou porto) e com outro elenco, para mostrar que o molde serve para outras histórias.
9. Documentação: `LEIAME.md`, `CATALOGO.md`, `LICOES.md` (comece com as lições da seção 1) e `video/PEDIDO-DIARIO.md` (seção 5).

## 4. Como trabalhar

- Planeje antes (superpowers: writing-plans) e execute por etapas.
- Agentes com dono: núcleo/história/tempo (você, o líder), personagens, mundo/lugares/objetos, efeitos/pós, câmera/montagem, som, checagem. Cada um só mexe nas próprias pastas; os contratos entre áreas ficam em tipos e constantes exportadas; o líder junta. No máximo 3 agentes trabalhando ao mesmo tempo, para não estourar o limite do Pro.
- Um verificador separado, que não escreveu o código, confere cada etapa com os testes e as folhas e devolve no máximo ~200 palavras com o que corrigir.
- Nenhuma etapa está pronta sem renderizar e olhar, ou checar com números.
- Economize: não leia arquivos inteiros sem precisar, não imprima logs longos, não olhe imagens além das folhas.

## 5. PEDIDO-DIARIO.md (escreva no fim; curto, para eu usar com o Sonnet 5.5 numa conversa nova)

Ele deve mandar:
- ler só `molde/LEIAME.md` e `molde/LICOES.md`, e o `molde/CATALOGO.md` na hora de escrever a história;
- escrever o roteiro em inglês seguindo as regras do workflow (resumidas no LEIAME), com fatos checados;
- rodar `novo`, `voz`, `validar`, `checar`, `stills` e `final`, olhando só as folhas marcadas;
- corrigir só a história; mexer no motor apenas quando faltar uma peça (lugar, objeto, expressão), do jeito descrito no LEIAME, rodando `testar` e anotando em `LICOES.md`;
- entregar em `projects/<nome>/` com uma nota curta em português (o que foi feito, tempo de cada etapa, o que melhorar);
- não postar.

Deixe um espaço `[IDEIA DA HISTÓRIA, ou "você escolhe"]` para eu preencher.

## 6. Entrega

- O molde funcionando em `video/molde/`, com `testar` passando.
- `projects/backfire-molde/final.mp4` (1080x1920, 30 fps, −14 LUFS) e a prova curta.
- `video/PEDIDO-DIARIO.md`.
- Um texto curto em português: o que o molde faz, quantas linhas tem a história do Backfire, quanto tempo levou cada etapa, quanto tempo a sua placa leva para renderizar 1 minuto de vídeo e o que ficou faltando.
- Não poste em nenhuma rede.
