# Vórtice Models: memoria del negocio

Fuente: sesión de Claude Code "Mod RunPod" (21-22 dic 2026, ~21:13 a 01:38 UTC). Transcripción leída completa.

## 1. Qué es, objetivo y estado actual

- **Idea inicial del usuario:** usar un RunPod con RTX A4000 y herramientas open source para crear una "modelo IA +18 disruptiva" y monetizarla en una plataforma tipo OnlyFans.
- **Por qué cambió:** los términos de RunPod (versión del 24-mar-2026) prohíben "pornography or graphic adult content", con riesgo de cierre de cuenta y veto de por vida. Claude también dijo que no generaría material sexual ni sus prompts. Claude había recomendado Fanvue (acepta IA si se declara; ~20% de comisión) y descartado OnlyFans y Fansly. Se propuso preguntar a soporte de RunPod, pero no consta que se hiciera.
- **Giro (idea del propio usuario):** "podriamos crear otro tipo de influencer para redes en ese caso".
- **Proyecto actual:** influencer virtual **no explícita** y declarada como IA, **"Vera Vórtice"** (nombre provisional que propuso Claude y que el usuario no objetó). Nicho: **herramientas de IA en español**. Red principal: **TikTok**, después Reels y Shorts. El gancho es "No existo, pero te enseño a usar la IA".
- **Ingresos previstos:** afiliados de herramientas, productos digitales (guías, plantillas), servicios a negocios (crear personajes o contenido con IA; probablemente la vía más rápida) y patrocinios. No hay ingresos garantizados.
- **Plan de validación:** 30 días con 3-4 vídeos por semana, etiqueta de IA activada y perfil que diga que es virtual.
- **Estado al cierre (22-dic, 01:38 UTC):**
  - Vera tiene la imagen definida (cara 17, cuerpo L6, look diario L10, portada L8).
  - Hay 70+ imágenes en el PC y el **primer vídeo** de 12 s, montado sin voz.
  - El LoRA está **pospuesto**: el primer intento falló por falta de RAM.
  - El pod está **apagado** y su contenido (modelos incluidos) se borró. El volumen `vortice-datos` se eliminó.
  - Saldo de RunPod: **$8.58** (recargó $10 y gastó $1.42 en el día). La recarga automática está desactivada.

## 2. Personajes / modelos

### Vera Vórtice (única hasta ahora)
- **Ficha:** 27-28 años, siempre claramente adulta. Rostro original, sin parecido buscado con nadie real.
- **Cara (portrait 17, seed 8815):** piel clara, cara dulce y tierna, ovalada, ojos azul claro, hoyuelos. Bob rubio miel con volumen y ondas sueltas, con **un mechón cobrizo delante** como rasgo de marca.
- **Cuerpo (L6):** silueta latina de reloj de arena, cintura pequeña, caderas muy anchas, busto proporcionado. Está pedido expresamente como no sexual.
- **Personalidad:** "Rebelde y directa", con humor sobre ser una IA.
- **Colores de marca:** cobrizo, negro y caqui.
- **Prendas clave:** chaqueta utility caqui, vestido midi de punto canalé cobrizo con cinturón negro y chaqueta de cuero biker.
- **Respuestas del usuario al cuestionario:**
  - Red: TikTok.
  - Rostro: "piel balnca cara tierna, ojos claros, cabello con volumen corto".
  - Pelo: "Corto o bob".
  - Personalidad: "Rebelde y directa".
- **Frases de TikTok propuestas:**
  - "No existo. Y aun así te voy a ahorrar dos horas de trabajo hoy."
  - "Deja de pedirle cosas a la IA como si fuera Google. Mira esto."

### Prompts exactos aprobados (Z-Image Turbo)
**Cara 17.** Retrato de 1024×1280, seed 8815 (=8123+4·173). Se forma con base + look + cola:
```
Realistic photographic portrait of a fictional 28-year-old adult woman with mature adult facial features, waist-up, facing the camera. She has fair skin, a sweet and kind face, clear blue eyes, a gentle oval face, dimples, and a voluminous honey-blonde bob with loose waves and one bright copper streak at the front. She crosses her arms with a mischievous smile. She wears a khaki utility jacket over a black t-shirt. Rebellious, direct attitude. Plain neutral grey studio background, soft diffused key light with a subtle copper rim light, natural skin texture with visible pores and faint expression lines, natural asymmetry, 85mm lens, shallow depth of field, sharp eyes.
```
**Identidad y cuerpo de cuerpo entero.** Base de L6 a L10, 864×1536, seed 8815:
```
Realistic full-length high-end fashion editorial photograph of a fictional 28-year-old adult woman with mature adult facial features. She has fair skin, a sweet and kind face with a slim gentle oval shape, clear blue eyes, dimples, and a voluminous honey-blonde bob with loose waves and one bright copper streak at the front. She has a striking curvy Latina hourglass figure: a small defined waist, very wide rounded hips, full thighs and a full bust, slim arms, realistic anatomy.
```
- **L6** ("l6 excelente"), añadir: `She stands in a confident contrapposto pose, one hand on her hip, chin slightly raised, with a mischievous half smile. She wears a fitted copper ribbed knit midi dress with a high neck and long sleeves, a wide black leather belt at the waist, and black ankle boots. Dark studio, dramatic warm key light and strong copper rim light outlining her silhouette.`
- **L8**, la portada: `She stands three-quarter to the camera, looking directly at it with one raised eyebrow. She wears a fitted black ribbed high-neck midi dress with a copper metal belt and copper heels. Minimal dark teal set with a large glowing copper ring light behind her.`
- **L10**, el look diario: `She stands beside a dark desk with one hand resting on it, head slightly tilted, confident smile. She wears a fitted copper ribbed knit midi dress with a high neck and long sleeves, layered with an open khaki utility jacket, and black boots. Dark home office with a laptop glow and warm copper lamps.`
- **Cola común:** `Full body visible from head to shoes, tasteful editorial styling, cinematic contrast, natural skin texture, realistic hands, sharp eyes.`

**Perfiles reales.** Esta frase va AL PRINCIPIO del prompt; seeds 8815 (A9-A11) y 4242 (A12-A14):
- Perfil: `Pure lateral side view photograph, strict 90-degree profile. The woman faces the left edge of the frame. Only one eye, one ear side and one shoulder are visible…`
- Espalda: `Photograph taken from directly behind. The woman faces the wall, away from the camera… her face is completely hidden.`

**Fotos de entrenamiento (T1-T40).** Para fijar el mechón se usó: `...honey-blonde bob with loose waves. A single narrow natural copper streak falls only in the front lock on the left side of the image, the rest of her hair is honey blonde.` Se combinaron tomas (16 primeros planos, 12 de cintura, 12 de cuerpo entero), expresiones, ropa y lugares variados.

**Fotogramas del vídeo (V1-V4).** 704×1280, seed 8815:
```
Realistic photograph, frame from a creator video. [TOMA] The woman is a fictional 28-year-old adult woman with mature adult facial features, fair skin, a sweet and kind face with a slim gentle oval shape, clear blue eyes, dimples, and a voluminous honey-blonde bob with loose waves and one bright copper streak at the front. She has a curvy Latina hourglass figure with a small defined waist and very wide rounded hips, realistic anatomy. She wears a fitted copper ribbed knit high-neck midi dress with a black belt and an open khaki utility jacket. Setting: modern dark home office with a wooden desk, a laptop and warm copper lamps, softly blurred. Soft key light on the face, natural skin texture, realistic hands, sharp eyes, clear space above the head.
```
- **V2:** `Waist-up vertical video frame, leaning on the desk toward the camera with a mischievous half smile and one raised eyebrow.`
- **V3:** `Medium vertical video frame from the hips up, arms crossed, confident direct look at the camera, slight smirk.`
- **V4:** `Waist-up vertical video frame, holding a smartphone in one hand at chest height, looking at the camera with a knowing smile.`
- **V1**, hablando, quedó fuera porque Wan no sincroniza los labios.

**Prompts de movimiento (Wan 2.2):**
- **Clip 1 (V3):** `The woman stands with her arms crossed and looks straight at the camera. She slowly raises one eyebrow, tilts her head slightly and gives a small confident smirk with closed lips. She blinks naturally and breathes gently. Her hair moves softly. Static camera, realistic video, warm lamp light.`
- **Clip 2 (V2):** `The woman leans on the desk, looking up to the side, then slowly turns her eyes and face to the camera with a mischievous half smile, lips closed. She blinks naturally and shifts her weight slightly. Her hair moves softly. Static camera, realistic video, warm lamp light.`
- **Clip 3 (V4):** `The woman holds a smartphone with both hands. She glances down at the phone, then looks up at the camera with a warm knowing smile, lips closed, and gives a tiny nod. She blinks naturally. Her hair moves softly. Static camera, realistic video, warm lamp light.`
- **Negativo:** `blurry, low quality, distorted face, deformed hands, extra fingers, morphing, changing clothes, text, subtitles, watermark, talking, open mouth, static frame, overexposed, camera shake`

## 3. Flujo técnico

### RunPod
- **Pod en uso:** `Vorticemodels-migration`, RTX A4000 de 16 GB, **$0.26/h**, disco de contenedor de 100 GB, 29 GB de RAM. Sale de la migración del pod original `Vorticemodels`, cuya GPU estaba ocupada. ID y URL: (guardado aparte). **No compartir la URL del pod.**
- **El pod viejo `Vorticemodels`** sigue apagado ($0/h). No se ha eliminado; Claude dijo que pediría permiso antes de hacerlo.
- **Plantilla:** ComfyUI 0.48.0 oficial de RunPod (`runpod/comfyui:4.2.1-comfyuiv0.48.0-cuda13.2`), puerto 8188. **ComfyUI no arranca sin la variable `COMFYUI_PASSWORD`**, que pone el usuario (valor guardado aparte). La de Jupyter, en el 8888, es `JUPYTER_PASSWORD` (guardado aparte).
- **Sin volumen:** al apagar el pod se borra todo, modelos incluidos, y hay que volver a descargarlos en cada sesión (unos 7-8 min a ~41 MB/s). El volumen `vortice-datos` (50 GB, EUR-IS-1, $4.50/mes) se borró con el "si elimina el disco" del usuario.
- **Lecciones de RunPod:**
  - Apagar el pod no reserva la GPU; al volver puede no haber A4000.
  - El Global volume no sirve como disco principal de la plantilla de ComfyUI.
  - La A4000 se agota a menudo. Alternativa: RTX PRO 4500 (32 GB, ~$0.74/h).
  - No activar "Deploy when available".
  - El saldo de la consola se anima al cargar la página: esperar antes de leerlo. Por leerlo antes, Claude informó una vez $7.75 por error.
- **Arranque manual de ComfyUI desde la terminal de Jupyter**, si se cae:
  `cd /workspace/runpod-slim/ComfyUI && source .venv-cu132/bin/activate && nohup python main.py --enable-manager --listen 127.0.0.1 --port 18188 --cache-none > /workspace/comfy.log 2>&1 &`

### Modelos (Hugging Face, licencia Apache 2.0)
- **Imagen: Z-Image Turbo** (Comfy-Org/z_image_turbo), 18.28 GB:
  - Archivos: `z_image_turbo_bf16.safetensors`, `qwen_3_4b_fp8_mixed.safetensors` (no la versión de 8 GB) y `ae.safetensors`.
  - Grafo: UNETLoader → ModelSamplingAuraFlow (shift 3); CLIPLoader de tipo `lumina2`; ConditioningZeroOut como negativo; EmptySD3LatentImage; KSampler con 8 pasos, cfg 1, `res_multistep`/`simple`.
  - Unos **14 s por imagen**.
- **Vídeo: Wan 2.2 TI2V 5B** (Comfy-Org/Wan_2.2_ComfyUI_Repackaged), 18.15 GB:
  - Archivos: `wan2.2_ti2v_5B_fp16.safetensors`, `umt5_xxl_fp8_e4m3fn_scaled.safetensors` (CLIP de tipo `wan`) y `wan2.2_vae.safetensors`.
  - Grafo: ModelSamplingSD3 (shift 8); Wan22ImageToVideoLatent a 704×1280, 97 fotogramas (~4 s); KSampler con 20 pasos, cfg 5, `uni_pc`/`simple`; VAEDecodeTiled (tile 512, overlap 64); CreateVideo a 24 fps; SaveVideo en mp4/h264.
  - Unos **6-7 min por clip** en la A4000.
  - **Fallo conocido:** con `temporal_size 64` en VAEDecodeTiled salen manchas azules en la pared. **Usar 4096** y revisar TODOS los fotogramas.
- **LoRA (intento fallido):**
  - Se usó el TrainLoraNode de ComfyUI con el adaptador `zimage_turbo_training_adapter_v2.safetensors` (ostris, 340 MB).
  - **Agotó los 29 GB de RAM** y ComfyUI se cerró.
  - Alternativas: entrenar en dos fases en la A4000, usar AI Toolkit, o alquilar una RTX PRO 4500 (~$1-1.50 en total).

### Cómo producir
- **Foto:** se envía el grafo JSON por POST a `/prompt` de ComfyUI, se consulta `/history/<id>` y se descarga desde `/view`. Claude lo maneja desde Claude in Chrome (javascript_tool). Para bajarlas, crea un ZIP en el navegador (una sola descarga) y PowerShell lo extrae y valida en la carpeta.
- **Vídeo:**
  1. Fotograma inicial con Z-Image.
  2. Subirlo a `/upload/image`.
  3. Generar el clip con Wan 2.2.
  4. Montar con ffmpeg en el pod: escalado a 1080×1920, `drawtext` con fuente sans bold, tamaño 84 (70 en el texto de dos líneas), borde negro de 8, texto centrado en y=h·0.64, concat, libx264 con crf 17.
  5. Mantener los textos lejos de los botones de TikTok.
- **Voz:** el vídeo sale mudo. El usuario la añade en **CapCut** con Texto a voz, voz femenina en español, una frase por toma (o lo hace en TikTok).
- **Antes de publicar:** buscar `vera_cara_17.png` en Google Lens y activar la etiqueta de contenido generado por IA.

### Archivos en el PC del usuario (Windows)
`C:\Users\vorti\OneDrive\Pictures\ModeloIAtiktok\` (carpeta elegida por el usuario; se sincroniza con OneDrive):

| Subcarpeta | Contenido |
|---|---|
| `1_retratos` | 18 caras; la elegida es `vera_cara_17.png` |
| `2_escenas` | 6 escenas de prueba |
| `3_looks` | 10 looks (L1-L10) |
| `4_angulos_L6` | 14 ángulos (A1-A14) |
| `5_entrenamiento` | Las 22 mejores de 40 fotos T |
| `6_video_01` | `vera_video_01_final.mp4` (12 s, 1080×1920), `vera_clip_1..3.mp4`, las 4 imágenes V y `guion_video_01.txt` |

Otros archivos:
- Sobra `C:\Users\vorti\Downloads\vera_originales.zip`.
- Memoria de Claude en el PC: `C:\Users\vorti\.claude\projects\C--Users-vorti-ClaudeRemote\memory\vera-influencer-project.md`.

### Guion del vídeo 01 (en `guion_video_01.txt`)
- **Toma 1 (0-4 s):** "No existo. Y aun así te voy a ahorrar trabajo." En pantalla: "No existo."
- **Toma 2 (4-8 s):** "Soy Vera, me hicieron con inteligencia artificial." En pantalla: "Soy una IA".
- **Toma 3 (8-12 s):** "Pruebo herramientas de IA y te digo cuáles no valen la pena. Sígueme." En pantalla: "Herramientas de IA / sin humo".
- **Descripción:** "No existo, pero te voy a ahorrar trabajo. Soy Vera, una creadora hecha con IA, y aquí pruebo herramientas de inteligencia artificial sin humo. ¿Cuál quieres que pruebe primero?"
- **Hashtags:** #herramientasIA #inteligenciaartificial #IAenespañol

## 4. Qué aprobó y qué rechazó el usuario
- **Aprobó:**
  - Cara 17: "lA 17 ESTA PERFECTA", "el rostro que tiene es excelente".
  - El cuerpo L6: "l6 excelente".
  - La combinación cara 17 + L6 + L10 + L8: "las combinmaciones que dices estan bien".
  - El nicho de IA (opción A): "ok vamos".
  - Descargar los modelos: "va de una".
  - Entrenar el LoRA: "si dale".
  - El modelo de vídeo: "si".
  - Borrar el volumen: "si elimina el disco y haz todo".
  - Que Claude eligiera la ruta: "lo que sea mejor pero hazlo ya". Claude eligió hacer primero el vídeo y dejar el LoRA para después.
- **Pidió más o cambios:**
  - "mas opciones porfavor" tras las caras 1-4. No eligió ninguna de la 1 a la 12 ni la 16 que recomendaba Claude: eligió la 17.
  - "Quiero que genere mas impacto visual a la primera quiero un cuerpo mas latino", con caderas muy anchas y "pechos de tamaño decente". Aclaró: "no es contenido sexual pero como te ven te tratan".
  - "L3 se puede potenciar aun mas".
  - "quiero verla de perfil y en todos los angulos".
- **Descartó implícitamente:** L2 y L4 (más corpulentas y con la cara redondeada), los falsos perfiles A3 y A6, y T24 y T27 (escote no pedido). Claude desaconsejó exagerar más las caderas porque el modelo deforma el cuerpo.

## 5. Preferencias de trabajo del usuario
- Escribe en español, informal, con erratas y mensajes muy cortos ("222" fue ambiguo). Hay que responderle en español, breve y conciso, "como siempre", con hoja de ruta y una recomendación clara.
- Es principiante en RunPod y ComfyUI. Prefiere que Claude **ejecute** ("hazlo ya", "haz todo") en vez de preguntarle.
- Quiere gastar poco y le preocupa el saldo ("dime que esta consumiendo mi saldo a esa velocidad").
- Valora el impacto visual y ve muchas opciones antes de decidir.
- Quiere todo guardado en su carpeta de OneDrive.
- Las contraseñas y los pagos los introduce él. Claude pide un sí explícito antes de gastar, descargar o borrar.
- Deja que Claude maneje RunPod y ComfyUI desde el navegador integrado y desde Chrome con la extensión Claude in Chrome.

## 6. Pendientes y próximos pasos
1. **Usuario:** poner la voz en CapCut, pasar la cara 17 por Google Lens y publicar el vídeo 01 en TikTok con la etiqueta de IA.
2. **Claude ofreció** escribir 5 guiones más, cada uno sobre una herramienta de IA concreta (gratis, sin encender el pod). Producirlos costaría unas 2-3 h de pod (< $1). **Falta la respuesta del usuario.**
3. Si Vera funciona, entrenar el LoRA para fijar cara y cuerpo:
   - Opciones: GPU más grande, entrenar en dos fases o AI Toolkit.
   - Base: las fotos de `5_entrenamiento` más L6, L10, A1, A2, A7, A9 y A10.
   - Después, repetir las 6 escenas para comparar.
4. **Defectos por corregir:**
   - El mechón cobrizo sale más rojo en los perfiles.
   - El mechón aparece también por detrás.
   - Sin LoRA, la cara varía entre imágenes.
5. Revisar en la consola que el pod quedó parado: al final la lista de pods no cargó. Decidir si se elimina el pod viejo `Vorticemodels`.
6. Borrar el ZIP que sobra en Descargas.
7. Pendiente desde el principio: confirmar por escrito con el soporte de RunPod la política de contenido adulto. Mientras tanto, solo contenido no explícito.

## 7. Secretos
- Contraseñas de ComfyUI y Jupyter: (guardado aparte).
- ID y URL del pod: (guardado aparte).
- Cuenta y correo de RunPod: (guardado aparte).
- Nunca pegar claves en el chat.
