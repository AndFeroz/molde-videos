#!/usr/bin/env bash
# Prepara a nuvem (Linux, sem GPU) para rodar o molde. Rode da raiz do repositório.
set -e
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
cd "$RAIZ"
pip install -q kokoro-onnx faster-whisper soundfile scipy pillow "av>=11,<16" 2>&1 | grep -v -i warning || true
mkdir -p .voz/modelos .voz/hf
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -s ".voz/modelos/$f" ] || curl -sfL -o ".voz/modelos/$f" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"
done
# modelo do Whisper (tempo por palavra, serve para inglês e português): vem do huggingface.co
HF_HOME="$RAIZ/.voz/hf" python3 -c "from faster_whisper import WhisperModel; WhisperModel('small', device='cpu', compute_type='int8')" >/dev/null 2>&1 \
  || echo "AVISO: o modelo do Whisper não baixou (a rede precisa liberar huggingface.co). Sem ele, use 'npm run voz <nome> -- --alinhador comparar' (tempos por comparação com o roteiro; narração gravada já faz isso sozinha)."
(cd molde && [ -d node_modules/@remotion ] || npm ci --no-audit --no-fund >/dev/null)
CHROME="$(command -v google-chrome || command -v chromium || true)"
cat > nuvem/env.sh <<EOT
export MOLDE_CHROME="$CHROME"
export HF_HOME="$RAIZ/.voz/hf"
EOT
echo "pronto. Antes de cada comando: source nuvem/env.sh"
