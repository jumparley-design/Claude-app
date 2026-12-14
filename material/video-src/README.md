# Video demo de la app

1. `node cap.js` graba la app con datos de demostración (frames/ + timeline.json).
2. Arma el video y el sonido:
   - lista de cuadros → `silent.mp4` (ffmpeg concat, 30 fps)
   - `python sfx.py` genera `sfx.wav` sincronizado con timeline.json (necesita numpy y scipy)
   - `ffmpeg -i silent.mp4 -i sfx.wav -c:v copy -c:a aac reel.mp4`

Textos y estilo: `stage.html`. Guion (orden, tiempos y subtítulos): `cap.js`.

## Video 2: del QR a la silla
`node cap2.js && ./build.sh reel-qr-whatsapp.mp4` (escenario `stage2.html`, chat `wa.html`).

## Reels cortos (8)
`node shorts.js [nombre…]` y luego `./buildreel.sh <nombre> salida.mp4`.
Nombres: reserva, llegan, bebidas, comisiones, pago, sillas, espejo, antes.
