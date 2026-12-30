#!/usr/bin/env bash
# projects/<nome>/final.mp4 → publicar/AAAA-MM-DD-<nome>.mp4, com a faixa do gancho e os botões de seguir/curtir (nuvem/telas.py).
# O pedido de seguir e de like é a ÚLTIMA FRASE do roteiro. Vídeo antigo, sem essa frase, ganha o final "FOLLOW FOR MORE" (outro.sh).
set -e
cd "$(dirname "$0")/.."
N="$1"; [ -n "$N" ] || { echo "uso: bash nuvem/publicavel.sh <nome>"; exit 1; }
mkdir -p publicar
OUT="publicar/$(TZ=America/Sao_Paulo date +%F)-$N.mp4"
python3 nuvem/telas.py "projects/$N" "$OUT"
if ! tail -n 2 "projects/$N/roteiro.txt" | grep -Eiq 'follow|segue|siga'; then
  case "$N" in *-pt) echo "ERRO: a versão em português precisa terminar com 'segue' e 'curte'"; exit 1;; esac
  if ! sed 's#//.*##' "projects/$N/historia.ts" | grep -Eq '(^|[,{ ])(interface|serie) *:'; then bash nuvem/outro.sh "$OUT" "/tmp/outro-$N.mp4"; mv "/tmp/outro-$N.mp4" "$OUT"; fi
fi
echo "$OUT $(du -m "$OUT" | cut -f1) MB"
