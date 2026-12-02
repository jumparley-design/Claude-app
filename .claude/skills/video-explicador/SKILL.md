---
name: video-explicador
description: Produce un video explicativo "¿Por qué…? Pancho te lo explica" para @plataconpatas a partir de una idea, tema o pregunta. Úsalo siempre que el usuario dé una idea de video que explique o enseñe algo, o suba la voz de ElevenLabs de un video en curso.
---

# Video explicador

Sigue `explicador/PROCESO.md` completo y en orden. No esperes a que el usuario pida cada paso.

**Con una idea nueva:**
1. Pregunta gancho + slug.
2. Verifica cada dato con WebSearch.
3. Ejecuta `cd explicador && ./nuevo.sh <slug>` y reescribe `videos/<slug>/guion.js` con la estructura fija y una escena por frase.
4. Ejecuta `./producir.sh <slug> --hoja` y revisa `videos/<slug>/hoja.png`.
5. Ejecuta `./producir.sh <slug>` para el borrador completo.
6. Envía al usuario:
   - el MP4 borrador;
   - el contenido de `videos/<slug>/voz/PARA_ELEVENLABS.txt`, en un bloque de código;
   - las instrucciones de voz: misma voz del narrador, modelo Eleven Multilingual v2, pegar tal cual, descargar el MP3 y subirlo;
   - caption y hashtags.
7. Registra en el Panel y haz commit y push.

**Cuando llegue el audio:**
1. Copia el archivo a `explicador/videos/<slug>/voz/narracion.<ext>`.
2. Ejecuta `./producir.sh <slug>`.
3. Revisa que `tiempos.js` diga "alineación: pausas largas" y que `verify` termine en ✓.
4. Envía `entregas/<slug>-voz.mp4`.
5. Actualiza el Panel y la tabla de videos de `PROCESO.md`, y haz commit y push.
