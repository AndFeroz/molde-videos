#!/usr/bin/env bash
# Acrescenta o final "FOLLOW FOR MORE" (2,2 s) a um vídeo: último quadro parado + cartão + "ding".
# uso: bash nuvem/outro.sh entrada.mp4 saida.mp4   (não repete se já tiver o final: marca nos metadados)
set -e
IN="$1"; OUT="$2"; [ -n "$IN" ] && [ -n "$OUT" ] || { echo "uso: outro.sh in.mp4 out.mp4"; exit 1; }
if ffprobe -v error -show_entries format_tags=comment -of csv=p=0 "$IN" | grep -q followoutro; then cp "$IN" "$OUT"; exit 0; fi
FONT=$(fc-match -f '%{file}' 'DejaVu Sans:bold')
D=2.2
FPS=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$IN" | awk -F/ '{print $1/$2}')
ffmpeg -y -v error -i "$IN" -f lavfi -i "sine=f=1175:d=0.35,afade=t=out:st=0.05:d=0.3,volume=0.5,adelay=250|250,apad,atrim=0:$D" \
 -filter_complex "[0:v]tpad=stop_mode=clone:stop_duration=$D,fps=$FPS,split[a][b];\
[b]drawbox=x=0:y=ih*0.38:w=iw:h=ih*0.24:color=black@0.55:t=fill,\
drawtext=fontfile=$FONT:text='FOLLOW':fontcolor=white:fontsize=h*0.07:x=(w-text_w)/2:y=h*0.415,\
drawtext=fontfile=$FONT:text='FOR MORE':fontcolor=0xFFD23F:fontsize=h*0.07:x=(w-text_w)/2:y=h*0.50[c];\
[a][c]overlay=enable='gte(t,$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN" | awk '{print $1+0.05}'))'[v];\
[0:a]apad=pad_dur=$D[a0];[1:a]adelay=0[a1];[a0][a1]amix=inputs=2:duration=first:normalize=0[aud]" \
 -map "[v]" -map "[aud]" -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 160k -metadata comment=followoutro -movflags +faststart "$OUT"
