#!/usr/bin/env bash
# Comprime projects/<nome>/final.mp4 para postar (≤ 60 MB) → publicar/AAAA-MM-DD-<nome>.mp4
set -e
cd "$(dirname "$0")/.."
N="$1"; [ -n "$N" ] || { echo "uso: bash nuvem/publicavel.sh <nome>"; exit 1; }
mkdir -p publicar
OUT="publicar/$(TZ=America/Sao_Paulo date +%F)-$N.mp4"
bash nuvem/outro.sh "projects/$N/final.mp4" "/tmp/outro-$N.mp4"
ffmpeg -y -v error -i "/tmp/outro-$N.mp4" -c:v libx264 -preset medium -crf 21 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$OUT"
echo "$OUT $(du -m "$OUT" | cut -f1) MB"
