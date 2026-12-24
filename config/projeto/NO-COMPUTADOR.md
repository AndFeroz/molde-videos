# No computador (Windows), a partir de 4/jan/2027

Objetivo: gerar a parte 1. **O jeito mais fácil é abrir o Claude Code e colar o pedido do fim da página.** Os passos abaixo são o que ele vai fazer.

> **Nada desta página foi testado em Windows.** Os comandos `npm run` são os do repositório. Na nuvem (Linux), o `voz` foi testado sem o Whisper, que lá está bloqueado; o vídeo da série (`final`) nunca foi gerado. O motor já rodou neste computador em dezembro, em `Downloads\video`; esta é uma cópia nova, em outra pasta.

## 1. Conferir o que já existe
Abra o **Prompt de Comando** (não o PowerShell, que pode barrar o `npm`):
```
git --version
node --version
py --version
ffmpeg -version
```
Em dezembro havia Node 26, Python 3.11, ffmpeg 9 e Git. Se algum faltar, peça ao Claude Code para instalar.

## 2. Baixar o projeto
```
cd %USERPROFILE%\Downloads
git clone https://github.com/AndFeroz/molde-videos
cd molde-videos
```

## 3. Instalar (uma vez só)
O `nuvem/preparar.sh` é só para Linux. No Windows, o motor procura o Python em `.voz\venv`:
```
py -m venv .voz\venv
.voz\venv\Scripts\python.exe -m pip install kokoro-onnx faster-whisper soundfile scipy pillow "av>=11,<16"
mkdir .voz\modelos
curl -L -o .voz\modelos\kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -L -o .voz\modelos\voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
cd molde
npm ci
```
- Os dois `curl` (~350 MB) são da voz de IA. Com a sua voz gravada, pode pular.
- O Whisper baixa sozinho no primeiro `npm run voz` e precisa de internet.
- Arquivos temporários vão para `D:\remotion-tmp`. Sem disco D:, rode antes `set MOLDE_TMP=C:\remotion-tmp` (vale só para aquela janela).

## 4. Pôr a sua voz
Grave seguindo `config/projeto/series/roteiro-para-gravar.md` e salve como `projects\pescador-parte-1\narracao.m4a`. Sem esse arquivo, o motor usa a voz de IA.

O repositório é **público**: não envie a gravação para o GitHub.

## 5. Gerar a parte 1 (dentro da pasta `molde`)
```
npm run voz pescador-parte-1
npm run validar pescador-parte-1
npm run checar pescador-parte-1
npm run stills pescador-parte-1
```
Abra `projects\pescador-parte-1\relatorios\stills.jpg`. Só se as imagens estiverem boas:
```
npm run final pescador-parte-1
```
O vídeo sai em `projects\pescador-parte-1\final.mp4`. Assista inteiro antes de postar.

| Se aparecer | Faça |
|---|---|
| "Whisper não abriu" | Com a sua voz, segue sozinho por comparação com o roteiro: confira a legenda. Com voz de IA: `npm run voz pescador-parte-1 -- --alinhador comparar` |
| "frase N pode estar faltando" | Ouça essa frase na gravação; regrave se pulou ou repetiu |
| Quer comparar com a voz de IA | `npm run voz pescador-parte-1 -- --ia` |

## Pedido pronto para colar no Claude Code
Abra o Claude Code na pasta `Downloads` e cole:

```
Quero gerar a parte 1 da série "O pescador de força 0,1" neste computador (Windows).
1. Se a pasta molde-videos não existir aqui, clone https://github.com/AndFeroz/molde-videos. Se existir, atualize sem apagar nada meu.
2. Leia config/projeto/NO-COMPUTADOR.md e config/projeto/WORKFLOW-SERIE.md (seção de estado). Faça a instalação do passo 3. Os comandos não foram testados em Windows: se algum falhar, corrija e anote no próprio arquivo.
3. Minha gravação da parte 1 é projects/pescador-parte-1/narracao.m4a. Se não estiver lá, pare e me peça. Não use a voz de IA sem eu mandar e não envie a gravação para o GitHub.
4. Rode voz, validar, checar e stills. Corrija os erros, me mostre a folha de imagens e espere o meu "ok".
5. Depois do ok, rode final, assista por quadros e me diga onde está o vídeo. Não poste nada.
Fale em português, curto, só o que importa.
```
