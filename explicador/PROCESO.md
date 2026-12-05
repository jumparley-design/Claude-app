# Proceso Explicador — "¿Por qué…? Pancho te lo explica"

Este es el proceso fijo para producir videos que explican o enseñan algo. **Se ejecuta completo, en este orden, con cada idea de video**, sin esperar a que el usuario lo pida paso por paso.

## Resumen en una línea
Idea → verificar → guion → borrador renderizado + texto para ElevenLabs → el usuario sube la voz → video final sincronizado → copy + registro en el Panel → métricas.

## Herramientas (carpeta `explicador/`)
| Archivo | Qué hace |
|---|---|
| `nuevo.sh <slug>` | Crea `videos/<slug>/` con un guion base |
| `videos/<slug>/guion.js` | **Fuente única** del video: frases, palabra clave, escena, caption, fuentes |
| `tiempos.js` | Arma la línea de tiempo. Con voz: detecta las pausas y ubica cada frase. Sin voz: estima por longitud (borrador). Siempre escribe `voz/PARA_ELEVENLABS.txt` |
| `score.js` · `song.js` · `film.js` | Partitura, música + efectos + voz, e imagen (cuadro por cuadro) |
| `producir.sh <slug> [--hoja]` | Ejecuta todo: tiempos → música → hoja de control → video → mezcla → verificación → `entregas/<slug>-<modo>.mp4` |
| `kit.js` | Pancho y los demás personajes |

## Estándar de cine
Cada video cumple `../ESTANDAR-VIDEO.md`. `producir.sh` corre `revisar.js` y no renderiza si el video no cumple.

En `guion.js`, cada frase lleva `tomas`:
```
['medio push', { s: 'detalle crash', at: 0.5 }, { s: 'general pull', trans: 'whip' }]
```
- Una toma puede cambiar de escena con `{ s, escena: {...} }`.
- Encuadres: general, medio, detalle, arriba, abajo.
- Escenas de diciembre: `velas`, `calendario`, `pergamino`, `roma`.

## Los 9 pasos

### 1. Idea → pregunta
Convertir la idea en una pregunta con "¿Por qué…?", "¿Cómo…?" o "¿Qué pasa si…?" que la gente se haya hecho y cuya respuesta sorprenda. Slug corto en minúsculas: `precios-900`.

### 2. Investigar y verificar
- Con WebSearch, mínimo 1 fuente seria por cada dato (estudio, entidad oficial, medio reconocido).
- Sin fuente → no va, o va marcado como "ejemplo" o "ilustrativo".
- Finanzas: educación, no asesoría. Montos en COP `$ 9.900`. Nada de cripto, apuestas ni promesas de riqueza.

### 3. Guion (estructura fija, 25–40 s, 70–110 palabras, 7–10 frases)
| Bloque | Tiempo | Función |
|---|---|---|
| Pregunta | 0–3 s | Gancho: la imagen más fuerte en el primer cuadro |
| "Lo que todos creen" | 3–8 s | Tensión |
| Explicación | 8–25 s | 2 a 4 frases, una idea visual por frase |
| Dato con fuente | — | Sello + fuente en pantalla |
| Truco o remate | — | Qué hacer con esto |
| Cierre | últimos 3 s | "¿Qué otra pregunta te explico? Comenta." |

Reglas de escritura:
- Frases de 4 a 16 palabras.
- `voz` en cada frase que tenga números o siglas, escrito como se dice (nueve mil novecientos).
- `clave` = 1 a 2 palabras que van en el recuadro.

### 4. Escenas (una por frase)
| Tipo | Para qué | Campos |
|---|---|---|
| `pregunta` | Gancho | `valor` |
| `comparar` | A vs. B | `izq`, `der` (`label`, `valor`, `color`: mint/red/pink/gold), `nota` |
| `digito` | Números que se leen | `filas: ['9.900', '10.000']` |
| `dato` | Dato con fuente | `sello`, `nota` |
| `grafica` | Barras | `barras: [{ label, valor, resalta }]`, `nota` |
| `precio` | Un valor que cambia | `de`, `a` |
| `lista` | 2 a 4 pasos | `items` |
| `texto` | Frase grande | `grande` |
| `cierre` | CTA final, Pancho guiña | `cta` |

Si una idea necesita una escena nueva (mapa, globo, línea de tiempo), se agrega a `SC` en `film.js` y a esta tabla.

### 5. Borrador
- Correr `./producir.sh <slug>`, que produce `entregas/<slug>-borrador.mp4`.
- Revisar `videos/<slug>/hoja.png`: textos que se cruzan, zona segura (y 221–1498) y ortografía.
- Enviar al usuario el borrador, el texto de `videos/<slug>/voz/PARA_ELEVENLABS.txt` y el copy.

### 6. Voz (la pone el usuario con ElevenLabs)
1. En ElevenLabs, Text to Speech: siempre **la misma voz del narrador** (anotada abajo) y el modelo **Eleven Multilingual v2**, que respeta las pausas `<break time="0.6s" />`.
2. Pegar el texto de `PARA_ELEVENLABS.txt` tal cual y descargar el MP3.
3. Subirlo al chat. Se guarda como `videos/<slug>/voz/narracion.mp3`.

### 7. Final
- Correr `./producir.sh <slug>`. Detecta la voz, alinea cada frase con su pausa y produce `entregas/<slug>-voz.mp4`.
- Revisar la salida de `tiempos.js`:
  - Debe decir "alineación: pausas largas".
  - Si dice "por longitud de texto", las pausas no se respetaron: revisar la hoja o pedir regenerar la voz.
- `verify` debe terminar en ✓.

### 8. Entregar y registrar
- Enviar el MP4 final con caption, hashtags y portada (`guion.portada`).
- Crear una entrega en el Panel: colección `entries`, `brand` pcp, `kind` contenido, id `AAAAMMDD-explicador-<slug>`.
- Hacer commit y push.

### 9. Medir
- A las 48 h, el usuario manda la captura de estadísticas.
- Se anota en `memoria/pcp`: tiempo promedio, compartidos, guardados y seguidores.
- El turno de Análisis ajusta los ganchos.

## Datos fijos
- Narrador: Pancho (aparece pequeño abajo a la izquierda y mueve la boca con la voz).
- Voz ElevenLabs del narrador: _pendiente de que el usuario la elija; anotarla aquí apenas lo haga_.
- Estilo: fondo oscuro morado con luces rosado y menta, subtítulos palabra por palabra y palabra clave en recuadro menta.
- Cuenta: @plataconpatas.

## Videos
| Slug | Estado |
|---|---|
| precios-900 | Borrador listo, falta voz (hecho antes del estándar: rehacer con tomas antes de publicar) |
| dic-velitas | Borrador con el estándar nuevo, falta voz |
