# Workflow da série em partes (formato novo)

Vale sobre `NUVEM.md` e `config/WORKFLOW-VIDEOS.md` quando divergirem. O que não for tratado aqui segue o `molde/LEIAME.md`.

> **PRODUÇÃO PAUSADA.** Só criar vídeo quando o dono mandar. Os vídeos diários ficam parados até o molde ficar bom. O computador dele só está disponível a partir de 4/jan/2027.

## 1. O formato
- Série em partes. O herói começa fraco, e o **número de força dele fica sempre visível**.
- Cerca de 1 minuto, com voz e texto na tela em **português**.
- Todo vídeo acaba num dilema com **dois botões** e a frase "Comenta: a mais votada vira a parte N".
- A parte seguinte **abre mostrando a escolha vencedora**.
- Sem tabela de pontos por curtida, seguidor ou compartilhamento.
- Personagens em **blocos 3D**, no estilo das referências (decisão do dono em 24/12/2026; substitui os bonecos 2D).
- Personagens e roteiro próprios. Das referências se aproveita o ritmo e a estrutura, nunca personagem, nome, fala ou cena.

## 2. Alvos (medidos em 3 referências)
As referências são séries de blocos estilo Roblox, 576x1024, 30 fps, cerca de 2 min.

| Item | Referência | Nosso alvo |
|---|---|---|
| Duração | ~2 min | 55 a 65 s |
| Corte | um a cada 2 a 2,6 s | igual: 24 a 30 planos por minuto |
| Volume | ~-17 LUFS | ~-14 LUFS |
| Pausa na voz | não medida | menor que 0,8 s |
| Legenda | uma palavra por vez, grande, branca com contorno preto; palavras fortes em amarelo, verde ou vermelho | igual |
| Número | flutua sobre cada personagem, cor por faixa | igual |
| Contador | "FORÇA DO X" grande quando sobe, dobrando a cada vitória | igual |
| Começo | etiqueta da série e da parte no topo | igual, com ação já no 1º segundo |
| Personagem novo | cartão de nome e cargo | igual, ~1,5 s |
| Comparação | tela dividida com os dois | 1 vez por parte |
| Final | tela escurecida e dois botões (verde e amarelo) nos últimos ~6 s | igual |
| Luz | arco dia/noite | igual |
| Derrota de inimigo | explode em cubinhos | efeito próprio do nosso estilo |

## 3. Passo a passo de um vídeo
1. **Ordem do dono** e, a partir da parte 2, a opção mais votada.
2. **Bíblia da série** (`config/projeto/series/`): conferir nomes, visual e números antes de escrever.
3. **Roteiro** de 150 a 170 palavras, frase a frase, com o que aparece na tela. Conferir cada peça no `CATALOGO.md`; se faltar, vai para a lista de lacunas, sem fingir com outra coisa.
4. **Teste de personagem:** um still ao lado do print da referência, para comparar acabamento e leitura no celular. Só animar depois do ok do dono.
5. **Voz**, depois `validar`, `checar` e `stills`.
6. **Render** e conferência automática: duração, volume e pausas.
7. **Assistir ao vídeo inteiro**, com som, como espectador.
8. **No máximo 2 rodadas de correção.** O que sobrar vai para a lista do próximo vídeo.
9. Mostrar ao dono. Publicar só quando ele mandar.

**Conferência automática:** `revisar.py` já cobre duração (reprova abaixo de 35 s, avisa fora de 50 a 75 s) e volume (reprova fora de -16 a -12 LUFS). Pausa ainda não está fechada: ele só reprova silêncio de 1,2 s ou mais, e a regra de 0,8 s é só um aviso no `npm run voz`.

## 4. Ordem de melhoria do molde
1. Personagens
2. Movimento e câmera
3. Cenário e luz
4. Som e legenda

## 5. Como pedir trabalho ao Claude
- Dar a imagem direto (print da referência e still nosso), em vez de descrever.
- Dar um jeito de conferir o resultado: um número, um teste ou uma imagem para comparar.
- Limitar as rodadas de revisão (aqui, 2).
- Não repetir teste que já passou, a menos que o código testado tenha mudado.
- Fazer só o pedido e listar o resto no fim.

## 6. O que falta no motor
Conferido no código em 24/12/2026, sem render. **P0** = sem isso não dá para fazer a parte 1. **P1** = faz parte do formato. **P2** = melhora. Os P0 bloqueiam a produção; a ordem da seção 4 vale para o acabamento.

### Português
| Falta | Onde | Prior. |
|---|---|---|
| Voz fixa em `lang='en-us'` | `molde/tools/voz.py` (linha 41) | P0 |
| Whisper fixo em `language='en'` | `molde/tools/voz.py` (linha 61) | P0 |
| Voz padrão `am_adam`. O `voz.json` do projeto já troca a voz, mas não o idioma | `molde/tools/cli.ts` (função `voz`), `voz.py` | P0 |
| Acentos são apagados: "Água" vira "gua", "pé" e "pó" viram "p", e a palavra **"é" some da legenda** e do alinhamento | `molde/src/motor/nucleo/palavras.ts` (`normalizar`) e `voz.py` (`norm`), que têm de mudar juntos | P0 |
| Frase que começa com letra acentuada (É, Á) não é separada da anterior | `palavras.ts` (`tokenizar`) | P0 |
| Aviso de ritmo de 3,3 a 4,1 palavras/s é do inglês. Nosso alvo dá ~2,7; recalibrar ouvindo | `molde/tools/cli.ts` | P1 |
| A cobertura (fala x imagem) só reconhece palavras em inglês | `molde/tools/cobertura.ts` | P1 |

Vozes em português do Kokoro v1.0: `pf_dora` (feminina), `pm_alex` e `pm_santa` (masculinas). O dono escolhe ouvindo amostras. O arquivo de vozes não está nesta máquina, então confirme os nomes depois de `nuvem/preparar.sh`.

### Tela
Hoje `molde/src/render/Video.tsx` só desenha o 3D, o flash e a legenda. Os itens novos também precisam de campos em `molde/src/motor/historia.ts` e em `nucleo/tipos.ts`.

| Peça | Situação | Onde | Prior. |
|---|---|---|---|
| Número flutuante, cor por faixa, em personagem e em objeto (gato, monstro) | não tem | `Video.tsx` + componente novo | P0 |
| Dois botões finais com tela escurecida | não tem | `Video.tsx` + componente novo | P0 |
| "FOLLOW FOR MORE" em inglês, colado depois do final | `publicavel.sh` sempre chama o outro; cobriria o dilema | `nuvem/outro.sh`, `nuvem/publicavel.sh` | P0 |
| Contador "FORÇA DO X" | não tem | `Video.tsx` + componente novo | P1 |
| Etiqueta da série e da parte | não tem | idem | P1 |
| Cartão de nome e cargo | não tem | idem | P1 |
| Tela dividida | não tem; há uma câmera só. Provisório: os dois no mesmo plano | `Video.tsx`, `molde/src/render/mundo3d.ts` | P1 |
| Palavra colorida na legenda | não tem; sempre branca. Uma palavra por vez com contorno **já existe** | `molde/src/render/Legenda.tsx` | P1 |

### 3D, câmera e conferência
| Peça | Situação | Onde | Prior. |
|---|---|---|---|
| Monstro do lago, peixe dourado e vara de pescar | não existem | `molde/src/motor/mundo/objetos.ts`, `mundo/render/formas.ts` | P0 |
| Personagens em blocos 3D | hoje são bonecos 2D chapados; fazer em blocos 3D e passar pelo teste do passo 4 | `molde/src/motor/personagens/` | P0 |
| Corte a cada 2 a 2,6 s | o corte automático para em ~7 por minuto. **Já dá para contornar** com `transicao: 'corte'` em cada cena; mudar o padrão depois | `molde/src/motor/camera/planejar.ts` (linha 180) | P1 |
| Corte seco ao trocar de lugar | sempre vira dissolve, mesmo pedindo corte | `planejar.ts` (transição) | P1 |
| Pausa maior que 0,8 s reprovar sozinha | só avisa | `molde/tools/revisar.py` (linha 40), `cli.ts` | P1 |
| `fontes.md` obrigatório reprova ficção | dispensar em série inventada | `molde/tools/revisar.py` | P1 |
| Lugar "lago" | não existe. O `porto` serve: píer, barcos e água | `molde/src/motor/mundo/lugares/` | P2 |
| Explosão em cubos | não tem; há `explosao`, `estrelas` e `puff`. A parte 1 não usa | `molde/src/motor/efeitos/particulas.ts`, `efeitos/catalogo.ts` | P2 |

**Já existe:** arco dia/noite (`hora`), tremida, flash, respingo, objeto que se move (`move`), música, volume em -14 LUFS no `npm run final` e tempo por palavra.

## Pedido do dono em 24/12/2026 (vale para a próxima visita)
Preparar tudo sem criar vídeo. Série com 5 a 8 partes (planejada: 6). Quando ele voltar: mostrar o pacote de revisão (roteiros, imagens, amostras de voz), corrigir o que ele apontar e só então criar o vídeo.

## Estado em 24/12/2026 (pacote de revisão)
- Parte 1 montada: `molde/src/historias/pescador/parte-1/historia.ts`. Conferida só com tempos fictícios.
- Falta para gerar: ordem do dono; voz escolhida (hoje `pm_alex`, 1,0); Whisper, bloqueado nesta rede (huggingface.co, 403). Depois: `npm run voz pescador-parte-1`, `validar`, `stills`, `final`, rever quadros.
- `revisar.py` ainda exige `fontes.md`, mesmo em ficção.
- A rever: legenda sobre o rosto (linhas 22 e 23), Tico na beirada (13), Tico e peixe pequenos (17), linha 1 sem queda e barco pouco visível.

## Estado em 24/12/2026, fim do dia (vale sobre o bloco anterior)
- Partes 1 a 6 montadas (`projects/pescador-parte-1`, `pescador-parte-N-a`/`-b`), só conferidas em stills com tempos fictícios. Nenhum vídeo criado.
- Voz: o dono achou a voz de IA artificial. Preferido: ele gravar (`projects/<nome>/narracao.m4a`, texto em `series/roteiro-para-gravar.md`).
- Existe alinhamento sem Whisper (usado na gravação se o Whisper falhar; `--alinhador comparar` na voz de IA), então dá para gerar na nuvem. Testado só com áudio do Kokoro, não com voz humana.
- No computador (a partir de 4/jan/2027): `config/projeto/NO-COMPUTADOR.md`.
