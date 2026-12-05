#!/usr/bin/env bash
# PRODUCIR — runs the whole legend-episode pipeline for one video.
#   ./producir.sh <slug>            full render (borrador if episodios/<slug>/voz has no narracion.*)
#   ./producir.sh <slug> --hoja     only timeline + music + contact sheet (fast check)
set -euo pipefail
cd "$(dirname "$0")"
SLUG="${1:?uso: ./producir.sh <slug> [--hoja]}"
V="episodios/$SLUG"
[ -f "$V/guion.js" ] || { echo "no existe $V/guion.js"; exit 1; }
rm -rf out voz && mkdir -p out voz
cp "$V/guion.js" guion.js
mkdir -p "$V/voz" && cp -r "$V/voz/." voz/ 2>/dev/null || true
node tiempos.js
cp voz/PARA_ELEVENLABS.txt "$V/voz/PARA_ELEVENLABS.txt"
MODO=$(node -e "console.log(require('./timeline').modo)")
node revisar.js
node song.js
node engine/render.js sheet 0 "$(node -e "console.log(require('./timeline').DURATION-0.3)")" 12 >/dev/null
cp out/sheet.png "$V/hoja.png"
if [ "${2:-}" = "--hoja" ]; then echo "hoja: $V/hoja.png"; exit 0; fi
NAME="$SLUG-$MODO"
node engine/render.js video
node engine/render.js mux "$NAME"
node engine/render.js verify "$NAME"
node engine/render.js poster "$NAME" >/dev/null 2>&1 || true
cp "out/$NAME.mp4" "entregas/$NAME.mp4"
cp timeline.js "$V/timeline.js"
echo "✓ entregas/$NAME.mp4"
