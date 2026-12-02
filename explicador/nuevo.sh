#!/usr/bin/env bash
# NUEVO — starts a video: ./nuevo.sh <slug>  (copies the pilot guion as a starting point)
set -euo pipefail
cd "$(dirname "$0")"
SLUG="${1:?uso: ./nuevo.sh <slug>}"
[ -e "videos/$SLUG" ] && { echo "videos/$SLUG ya existe"; exit 1; }
mkdir -p "videos/$SLUG/voz"
sed "s/slug: 'precios-900'/slug: '$SLUG'/" videos/precios-900/guion.js > "videos/$SLUG/guion.js"
echo "editar videos/$SLUG/guion.js y correr ./producir.sh $SLUG"
