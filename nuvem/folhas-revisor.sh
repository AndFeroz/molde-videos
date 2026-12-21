#!/usr/bin/env bash
# Gera as folhas de imagem para o revisor: gancho (primeiros 4 s, 8 quadros) e corpo (1 quadro a cada 2 s). Uso: bash nuvem/folhas-revisor.sh <nome>
set -e
cd "$(dirname "$0")/.."
N="$1"; V="projects/$N/final.mp4"; O="projects/$N/relatorios/revisor"; mkdir -p "$O"
ffmpeg -y -v error -i "$V" -t 4 -vf "fps=2,scale=270:-1,drawtext=text='%{pts\:hms}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=8x1" -frames:v 1 "$O/gancho.jpg"
ffmpeg -y -v error -i "$V" -vf "fps=1/2,scale=216:-1,drawtext=text='%{pts\:hms}':x=6:y=6:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=8x4" -frames:v 1 "$O/corpo.jpg"
echo "$O/gancho.jpg $O/corpo.jpg"
