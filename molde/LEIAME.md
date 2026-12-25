# MOLDE — uso do dia a dia

Motor de Shorts 3D (Three.js + Remotion) no estilo Ricks: bonecos 2D chapados num mundo 3D pintado. Cada vídeo precisa só de `roteiro.txt` + `historia.ts` (≤150 linhas). Tudo o que existe está em `CATALOGO.md`; os erros já resolvidos estão em `LICOES.md`.

## Fluxo (rode dentro de `video/molde/`)
```
npm run novo <nome>        # cria video/projects/<nome>/ (roteiro.txt, historia.ts)
# escreva roteiro.txt (inglês) e historia.ts
npm run voz <nome>         # voz Kokoro am_adam + tempo por palavra (Whisper). Ajuste: -- --velocidade 1.1
npm run validar <nome>     # nomes, palavras ambíguas, buracos/sobreposição (sugere o nome certo)
npm run checar <nome>      # checagem sobre o estado, sem render (segundos)
npm run stills <nome>      # 1–2 quadros por cena → relatorios/stills.jpg (olhe UMA vez)
npm run final <nome>       # render GPU + faixas + som + junção + checagem + folhas → final.mp4
npm run folha <nome>       # folha-marcas.jpg (só o que o checar marcou) + folha-geral.jpg (12 quadros)
npm run clipe <nome> -- --de 0 --ate 90   # trecho sem som, para teste
npm run catalogo           # regenera CATALOGO.md
npm run testar             # testes do próprio molde
```
Vídeo pronto: copie o `final.mp4` para `video/videos-prontos/AAAA-MM-DD Título.mp4`.
Olhe só `relatorios/folha-marcas.jpg` e `folha-geral.jpg`. O resto são números em `relatorios/checar.txt`.

## Roteiro (regras do workflow, resumidas)
1. **Gancho:** 1ª frase = absurdo/paradoxo dito como fato, sem introdução ("He set his own field on fire to save the village.").
2. **"You see,"** + contexto em 1–2 frases (presente, concreto, um cara comum com nome).
3. **Escalada de 3–6 batidas:** alguém duvida/zomba numa fala curta entre aspas; 1–2 piadas de exagero.
4. **Pergunta:** "Wait, what?" / "So how...?"
5. **"You see," ou "Well,"** + explicação com analogia do dia a dia.
6. **Virada final** em 1–2 frases; o vídeo termina na última palavra.
- **Coerência:** ferramenta sempre bate em algo (`cava:pedras`, `martela:carroca`); fumaça só sai de fogo/lareira/chaminé; coisa invisível (gás, cheiro) não se desenha, mostra-se o efeito.
- 55–70 s, ~3,7 palavras/s, frases de ~13 palavras, números por extenso. Cada frase tem que ser desenhável. Fatos checados; história e personagens próprios.

## historia.ts em 1 minuto
```ts
import { historia } from '../../molde/src/motor/historia';
export default historia({
  titulo: 'Backfire',
  elenco: { tom: { corpo: 'adulto', roupa: 'macacao-azul', chapeu: 'palha' } },
  falas: [{ de: "That's", ate: 'harvest!', quem: 'vizinho' }],       // quem mexe a boca
  cenas: [                                                            // cada cena vai até a próxima
    { de: ['He', 1], lugar: 'campo', plano: 'gancho', foco: 'tom', quem: { tom: 'trigo' }, segura: { tom: 'tocha' } },
    { de: 'You see', plano: 'aberto', foco: 'marca:colina', fx: ['incendio:colina'] },
  ],
  batidas: [                                                          // o que acontece numa palavra
    { em: 'lights', acao: { tom: 'encosta-tocha:trigo' } },           // o fogo nasce na ponta da tocha
    { em: ['big', 1], rosto: { tom: 'surpreso' }, flash: true, tremida: 0.5, som: 'boom' },
  ],
  fogos: { tom: { nasce: { tocha: 'tom' }, vento: [0, -0.6], chega: { marca: 'borda-campo', em: 'sunset' } } },
});
```
- **Âncoras:** palavra ou frase do roteiro. Palavra repetida → `["big", 2]` (1 = primeira vez). O validador recusa palavra ambígua.
- **Omitido = automático:** `lugar`/`quem` herdam da cena anterior; `plano` e `hora` são escolhidos (gancho, aberto na troca de lugar, médio ou close em quem fala (nunca close depois de close); arco claro → escuro → claro); quem escuta reage a cada frase; piscar, respirar, olhar para quem fala e passos até a marca também são automáticos.
- **Andar:** `quem: { tom: ['rua', 'trigo'] }` (anda durante a cena) ou batida `acao: { tom: 'anda:porta-tom' }`.
- **Câmera:** automática (oclusão por raio, nunca dentro de casa, composição nova a cada ~1 s, ~7 cortes/chicotes por minuto, ~1 flash a cada 8 s). **Rosto no máximo 35 % da altura do quadro** (close ~27 %, médio ~17 %), no máximo 1 crash-zoom a cada 10 s; ajuste em `ritmo: { rostoMax, rostoClose, crashIntervaloS }` só se precisar. Só diga `plano` e `foco` quando importar.
- **Fogo:** `fx: ['incendio:<marca>']` (incêndio grande) ou ação `encosta-tocha` (nasce na tocha). `chega: { marca, em }` acerta a velocidade para a frente chegar numa marca numa palavra.

## Peças novas (25/12)
- `quem: { ana: 'centro@-0.6,1.2' }` = marca + deslocamento (dx,dz) em metros: pessoas legíveis em qualquer lugar. Receita testada (câmera `lado:-4, dist 1.4–1.5, mira 0.6`): em vila, praca e interior-casa ponha 2 pessoas em `centro@±0.6..0.9,<dz>` e objetos com `desloca` na mesma marca; atrás de balcão/mesa, pessoas 1 m mais ao fundo (dz menor). Interior-casa: `dist 2.4` (senão o boneco enche a tela).
- Objetos: `papel` (folha com texto e rabisco de gato), `urna` (sobe 0,76 numa `mesa`), `balcao` (loja com potes, pessoas atrás aparecem da cintura), `camera-foto` (use em `segura`), `gato-dormindo`, `gato-prefeito` (cartola + faixa; sobe 0,76 na mesa).
- Poses/gestos: `dobrado` (pose), `gargalha` (gesto, repete), `afaga`, `tira-foto`.
- Ainda NÃO existe: multidão >7, cenários não europeus, interior de veículo, pessoa deitada de verdade (só `cai`/cama).

## Quando faltar uma peça (lugar, objeto, expressão, som)
Mexa no motor só para acrescentar dados, no arquivo do dono, sem mudar contratos (`src/motor/nucleo/tipos.ts`):
- **lugar:** novo arquivo em `src/motor/mundo/lugares/<nome>.ts` (copie um parecido; marcas, colisores para tudo o que é sólido, combustíveis) e registre em `mundo/catalogo.ts`.
- **objeto:** entrada em `mundo/objetos.ts` (tamanho em metros, `pega`/`ponta` se portátil) e o desenho em `mundo/render*.ts`.
- **expressão / pose / gesto / roupa:** `personagens/catalogo.ts` (expressão precisa de `familia`).
- **som:** nome em `motor/som/catalogo.ts` + função em `tools/som/som.py` (dicionário `SFX`).
Depois: `npm run testar`, `npm run catalogo` e uma linha em `LICOES.md`.

## Problemas comuns
| Sintoma | Conserto |
|---|---|
| `"x" aparece 2 vezes` | use `["x", n]` |
| `marca "y" não existe` | veja as marcas do lugar no CATALOGO (a mensagem sugere a mais parecida) |
| `câmera: sem posição livre` | lugar apertado: troque o `plano` ou o `foco` daquela cena |
| `foco-tapado` / `foco-fora` no checar | mude `foco`/`plano` da cena ou mova a pessoa de marca |
| `expressao-atrasada` | ponha a batida uma palavra antes |
| `estourado` no vídeo | cena de fogo muito perto da câmera: use plano mais aberto |
| ritmo fora de 3,3–4,1 palavras/s | `npm run voz <nome> -- --velocidade 1.1` |
| render lento ou travando | `final` usa `config.json` (`concorrencia`); volte para 1 |

Render: TEMP/TMP vão para `D:/remotion-tmp` (os quadros ficam em `D:/remotion-tmp/molde-quadros/` e são apagados no fim).
