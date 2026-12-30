# Pré-revisão (stills, antes do render): farol-smalls, 29/12
VEREDITO: REPROVADO para render.
GANCHO: 7/10. Texto nota 9; a imagem derruba: o braço que acena é quase invisível. Com a correção 1, estimo 8 (confirmar em novos stills).
NÃO avaliados: movimento contínuo, áudio, quadros entre stills.
"Testado" = stills numa cópia temporária; nada foi alterado em historia.ts nem no motor.

GRAVES (dono: historia.ts, salvo indicação)
1. c1 (0-4,3 s), também c10, c11, c12, c19: braço claro e fino sobre céu claro, colado na cabeça; cada batida repetida reinicia o gesto e o braço cai.
   Testado na c1: grif `roupa: 'xadrez-vermelho'`; gesto novo em `personagens/catalogo.ts`: `'acena-morto': { alvo: { esq: B(2.75, 0.85, 0.15), cabL: -0.08 }, segura: 4.2, repete: 10, vai: 0.7 }`; usar UMA vez em ["This", 1] e apagar os acenos de "waving" (1), "window" (1) e "stop". O braço sobe e desce, visível já no quadro 0.
   Nas outras cenas: trocar `acena-esq` do grif por `acena-morto`, uma vez por cena (não testado).
2. c9 "smashes the box to pieces" (23,4-24,6 s): sem pedaços, janela vazia em "pieces".
   Testado: 4 `tampa-caixa` p0-p3 em `janela`, alto 1.3, escala 0.5, desloca x -0.5/-0.1/-0.4/0 e z -2.5, giro 20/70/120/160 (escondidas pela caixa). Em "smashes": trocar `puff:b` por `estrelas:b`; `b` com dur 0.25; p0-p3 vão a x -3.5/2/-1.6/0.6, z -3, sobe -1, arco 1.6/1.8/2.4/2.6, dur 2.2/2.2/2.4/2.4. As tábuas ainda estão no ar em "pieces".
3. c14 "ships do pass" (32-34 s): só mastro e vela, casco escondido pelo parapeito.
   Testado: `v` desloca [-9, -60], nivel -1.6, giro 90, escala 1.3; move até [3, -60], nivel -1.6, dur 2.6. Navio inteiro na água. Já saiu de quadro em "crazy": usar dur ~3.5.
4. c14 "Howell waves at them like crazy": de perfil, nenhum braço erguido no still 12 quadros após "waves"; em "crazy" o braço cruza o rosto.
   Testado em parte: em "waves", howell olha a câmera e acena com braço aberto; o aceno aparece, mas a mão sai pela direita e o gesto de 4,2 s vaza para a c15. Usar cópia do gesto com segura ~1.4, repete 5, vai 0.2, howell em `janela@0.7,0.1`, e tirar o `pula` de "crazy" (estes ajustes não testados).
5. c3 (q299) e c5 (q436, q496): cabeça do morto cortada na borda esquerda.
   Testado: câmera pos/alvo x -0.35 deixa o morto inteiro, mas corta Howell à direita. Pôr também howell em `centro@0.8,0` nas duas cenas (não testado).
6. c21 "Some say his hair turned white" (q1537, q1555): sem hora própria, vira noite azul no meio da manhã e o cabelo fica azul.
   Testado: `hora: 'manha'` na cena; cabelo e barba claros.

LEVES
- Morto pisca: os X viram traços (visto em "stop") -> `desenho.ts`: não aplicar piscada quando olhos = 'mortos'.
- c18 "sea is too rough": mar calmo, sem chuva. Testado: `fx: ['chuva']` funciona no navio.
- c5 "Throw": Howell de costas, sem apontar visível -> olhar a câmera ou 3/4.
- c6/c7: estrelas da martelada sobre o corpo de Howell e ainda visíveis em "Griffith".
- c15 "lights the lamp": lampião na altura do joelho, não erguido. c17 "thumbs up": joinha pouco legível.
- 2 tipos de plano em 24 cenas (cobertura.txt); Howell domina a tela.
- 3º vídeo seguido que abre com "This..." (burro-schmidt, banco-correio): variar no próximo.

FATOS: roteiro bate com fontes.md; divergências anotadas. processo.md existe.
MARCAS DO CHECAR: pe-flutua do grif é falso positivo (pés atrás da parede); torre "flutua" também (pernas entram no mar).
PRÓXIMO PASSO: aplicar 1-6, refazer só os stills das cenas 1, 3, 5, 9, 10, 11, 12, 14, 15, 19 e 21; renderizar se o gancho confirmar >= 8.

# Pré-revisão, 2ª rodada (stills novos), 29/12
VEREDITO: APROVADO para render (não é aprovação para publicar). GANCHO: 8/10.
Vistos 46 stills das cenas 1, 3, 5, 9, 10, 11, 12, 14, 15 (1 quadro), 19 e 21. Movimento e áudio não avaliados.
GRAVES restantes: nenhuma nessas cenas. As 6 anteriores estão resolvidas.
LEVES (as duas primeiras valem arrumar antes do render)
- c1 q24 (0,8 s): o morto pisca e os X viram traços em pleno gancho -> `desenho.ts`: sem piscada com olhos 'mortos'.
- c3 q259: Griffith em pé tapa metade do rosto de Howell até cair -> sugestão não testada: grif `centro@0.15,0`, howell `centro@1.25,-1.8`; conferir as bordas em q259 e q299 e repetir na c5.
- c5 q484-496 ("Throw the body in the sea"): Howell de costas, sem apontar visível.
- c14: o navio já saiu do quadro em "crazy" (a câmera anda); o aceno está claro.
- Seguem as demais leves da 1ª rodada (c6/c7 estrelas, c15 lampião baixo, c17 joinha, poucos planos).
CONFERIR NO VÍDEO: aceno contínuo na c1; tábuas voando na c9, sem parecer paradas no ar.

# Revisão final (final.mp4, 1ª passagem), 29/12
VEREDITO: APROVADO
GANCHO: 8/10. O morto já acena no quadro 0 e a frase deixa a pergunta aberta; limite: ele aparece pequeno e o plano é o mesmo até 4,3 s.
Visto: vídeo inteiro a 1,5 quadro/s; c1 a 6/s; c9 a 8/s; trocas de risco a 9-30/s. Som só medido (-14,1 LUFS, pico -1,3 dB), não ouvido. Sem preto, congelamento ou silêncio longo.

CONFERIDO
- c1: aceno contínuo de 0 a ~4,2 s, X nos olhos sem piscar.
- c9: a caixa se desfaz em "smashes"; tábuas sobem e caem até "pieces". Descida lenta, a do meio quase para entre 24,0 e 24,7 s (leve).

GRAVES: nenhuma.

MARCAS DO CHECAR: 16, todas falsas (revisao-auto.json está ok=false só por elas)
- pe-flutua (6: q9, q762, q1322, dois pés cada): pés do morto escondidos atrás da parede.
- objeto-flutua (4): torre q346, q1133, q1264, pernas entram no mar; lampião q1133, lê-se pendurado no beiral da cabana.
- objeto-enterrado (1: q960): veleiro na linha d'água.
- gesto-atrasado (5: q0, q842, q866, q1809 x2): o gesto já está em curso na palavra, é o desejado.

LEVES (não bloqueiam)
- 29,6-29,8 s: na virada rápida para "Wait", ~5 quadros com a câmera passando rente à cabeça de Howell e 1-2 sem ninguém -> `transicao: 'corte'` na cena 'Wait'.
- 15,8-18,2 s ("Throw the body... call it"): Howell de costas, sem apontar visível.
- 19,1-20,7 s: estrelas da martelada sobre o corpo de Howell, seguem em "puts Griffith".
- 34,3 s: o navio já saiu em "crazy". 34,9 s: ombro/gorro encostam na borda direita.
- 56,2 s: o terceiro faroleiro passa escondido atrás do loiro em "three"; aparece no meio ~0,3 s depois.
- 36 s lampião baixo; 41,5 s joinha pouco legível; só 2 tipos de plano; 3º vídeo seguido que abre com "This...".
