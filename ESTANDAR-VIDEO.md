# Estándar de video — se cumple en TODOS los videos, sin que el usuario lo pida

Este es el modelo fijo de producción. Aplica a las leyendas, los explicadores y los sketches. Cada regla es medible. `revisar.js` las comprueba antes de renderizar: si un video no cumple, **no se renderiza** y se corrige el guion.

Origen: el borrador 1 de La Llorona (dic. 2026) salió con un plano por frase de 4–5 s, un zoom casi quieto y frases completas en pantalla. El usuario lo calificó de "muy básico, movimientos lentos, mucho texto, sin fluidez". No se repite.

## 1. Ritmo de montaje (lo más importante)
| Regla | Valor |
|---|---|
| Duración promedio de una toma | **≤ 2,3 s** |
| Toma más larga | ≤ 3,5 s (la tarjeta final, ≤ 5 s) |
| Primer corte | antes de 2,2 s |
| Tomas por frase de voz | 2 a 3 (1 solo si la frase dura < 1,8 s) |
| Dónde se corta | en el inicio de una palabra, nunca a mitad de palabra |
| Dos tomas seguidas iguales (misma escena y encuadre) | prohibido |

Cada frase se cuenta como **general → medio → detalle** (o al revés para revelar algo). Los detalles son lo que la frase dice: manos, ojos, agua, vela, pies.

## 2. Cámara: nunca quieta
- Cada toma tiene un movimiento visible: zoom de 12 % o más, o un paneo de 60 px o más. Como máximo el 10 % de las tomas puede ser fija.
- Vocabulario (campo `mov`):
  - `push`: acercarse (tensión).
  - `pull`: alejarse (soledad, revelación).
  - `panL` / `panR`: seguir o descubrir.
  - `up` / `down`: subir o bajar la mirada.
  - `crash`: zoom brusco en 0,3 s (susto, palabra clave).
  - `shake`: cámara en mano (persecución, grito).
- Siempre hay una respiración de cámara mínima, de 2–4 px, para que nunca parezca una foto.

## 3. Transiciones
- Por defecto, **corte seco** (da fluidez y ritmo).
- `whip`: barrido con desenfoque de 0,25 s, para cambiar de lugar con energía.
- `fundido`: 0,35 s, solo para un salto de tiempo (atardecer → noche).
- El clímax lleva corte + destello + sacudida + golpe de sonido, sincronizado (marcador `av`).

## 4. Texto en pantalla: poco y grande
- Subtítulos en bloques de **máximo 3 palabras** (y 18 caracteres). Van grandes (≥ 84 px), centrados en el tercio inferior y aparecen con un pop.
- La palabra clave va en color (amarillo en leyendas, menta en Pancho).
- El título solo en el gancho, durante 2,5 s como máximo. Nada de párrafos.
- La tarjeta final lleva 3 elementos como máximo: pregunta, CTA y siguiente episodio.

## 5. Movimiento dentro del cuadro
Siempre hay algo que se mueve: niebla, agua, pelo, ropa, partículas, llama o pájaros. Los personajes caminan, corren y giran; no se deslizan quietos.

## 6. Sonido
- Golpe o barrido de sonido en cada `whip`, `crash` y clímax.
- Música de fondo que se baja sola bajo la voz, y -14 LUFS.
- Gancho sonoro en el primer segundo.

## 7. Estructura
- Gancho en el primer cuadro: la imagen más fuerte y una frase de 1 línea.
- Duración: leyendas 45–80 s, explicadores 25–40 s, sketches 14–20 s.
- CTA de comentar en el cierre.

## 8. Flujo (automático)
1. En `guion.js`, cada frase lleva `tomas: ['escena encuadre mov', ...]`, opcionalmente con `{ ..., trans: 'whip'|'fundido', at: 0.4 }`.
2. `producir.sh` corre `revisar.js`. Si falla, se corrige el guion; nunca se baja el estándar.
3. Se revisa la hoja de control y después se renderiza, se verifica y se entrega.
4. Si el usuario manda un video de referencia, se analiza y se ajustan los números de este archivo con lo aprendido.

## 9. Formato 2: "Máquina en loop" (aprendido de un reel de ~1M de vistas, @dimelobrai, dic. 2026)
Las reglas 1 a 3 (cortes y cámara) **no aplican** a este formato. Aplican estas:
- **Un solo cuadro fijo:** un corte transversal (edificio, máquina, tubería) que se entiende en 1 segundo.
- **Personajes con etiqueta** (placa de ≤ 14 caracteres): Tú, Jefe, Tarjeta, Ahorro… La etiqueta reemplaza la narración.
- **Sin voz:** música y efectos. Cada evento de la máquina tiene su sonido sincronizado (moneda, mordisco, clin).
- **Un mecanismo de causa y efecto:** algo se produce abajo, sube y alguien se lo come. Es una injusticia reconocible.
- **Un solo remate,** hacia el 60–75 % del video, con golpe de sonido y destello (marcador `av`).
- **8–12 s y loop perfecto:** el último cuadro empata con el primero. Música de compases exactos y sin fade. Toda oscilación usa `lp(k)` (vueltas completas en la duración del video). Comprobación: la diferencia entre el último y el primer cuadro debe quedar por debajo del percentil 90 de la diferencia entre cuadros seguidos.
- **Movimiento constante en 3 o más puntos** a la vez: monedas, rueda, caras, sudor.
- **Caption:** "Etiqueta a…" o "¿Te pasa?", para comentarios y compartidos.
- Plantillas: `reels-lote1/sueldo-loop/` (dinero que sube) , `reels-lote1/prima-loop/` (dinero que cae y alguien se lo lleva) y `reels-lote1/banco-loop/` (monedas que tienen que pasar por mordiscos y una recompensa ridícula) (score: eventos y geometría compartida; film: el edificio; song: loop de 5 compases a 120 bpm = 10 s).
