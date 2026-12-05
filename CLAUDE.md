# Claude-app — instrucciones permanentes

Este repo es la agencia de contenido del usuario: **Plata con Patas** (@plataconpatas, finanzas animadas con Pancho) y **Vortice** (mantenimiento, Medellín). Se escribe en español de Colombia.

## Regla 0: estándar de cine (todos los videos)
Todo video cumple `ESTANDAR-VIDEO.md`:
- Tomas de ≤ 2,3 s en promedio, 2 a 3 por frase.
- Cámara siempre en movimiento: push, pull, pan, crash y shake.
- Cortes secos, barridos y fundidos solo para saltos de tiempo.
- Subtítulos de ≤ 3 palabras, grandes.
- Texto grande en escena de ≤ 14 caracteres.

Para ideas de sistemas, injusticias o mecanismos de plata se usa el formato 2, "Máquina en loop" (§9): un cuadro fijo, personajes con etiqueta, sin voz, 10 s y loop perfecto. Plantilla: `reels-lote1/sueldo-loop/`.

`revisar.js` lo comprueba dentro de `producir.sh`; si falla, se corrige el guion y nunca se baja el estándar. Esto no se le pregunta al usuario: se aplica.

## Regla automática: cada idea de video
Cada vez que el usuario dé una idea, tema o pregunta para un video que explique o enseñe algo, ejecuta **sin preguntar** el proceso completo de `explicador/PROCESO.md`, pasos 1 a 8:
1. Verificar los datos.
2. Escribir `explicador/videos/<slug>/guion.js`.
3. Correr `./producir.sh <slug>`.
4. Enviar el borrador, el texto para ElevenLabs y el copy.
5. Cuando llegue la voz, poner el audio en `videos/<slug>/voz/narracion.*`, volver a correr el pipeline y enviar el video final.
6. Registrar la entrega en el Panel, hacer commit y push.

Si la idea es un sketch con personajes (no una explicación), usa el formato de `reels-lote1/` (balbuceo, burbujas y 14–20 s).

## Dónde está cada cosa
- `explicador/`: sistema de videos explicativos (proceso, plantilla, alineador de voz).
- `reels-lote1/`: sketches cortos de Pancho; `_shared/` tiene el kit de personajes y el kit de música.
- `explicador/SERIE-DICIEMBRE.md`: serie activa "¿Por qué en diciembre…?" (calendario de episodios).
- `leyendas/`: (en pausa por decisión del usuario) serie "Leyendas de Latinoamérica" (plan en `SERIE.md`; episodios en `episodios/<slug>/`, se producen con `./producir.sh <slug>`, mismo flujo de voz ElevenLabs).
- `reel-sueldo-pancho/`: cap. 1 (y el motor de animación original).
- `agencia/`: manual de los agentes automáticos y fichas de marca. Panel: https://claude.ai/artifact/JaKrQGdPj4xv36eRVZwT8z (colecciones `entries`, `feedback`, `memoria`, `manual`).

## Lo aprendido (no repetir errores)
- Reels de 14–40 s. El cap. 1 duró 38 s y tuvo 14 s de tiempo promedio de visualización.
- Gancho en el primer cuadro.
- CTA de comentar o etiquetar en cada video.
- Voces: la narración real se hace en ElevenLabs, que el usuario genera y sube. Las voces de Piper fueron rechazadas. No pedir otra vez la API key con el formulario si no la ofrece.
- Nunca inventar cifras: dato sin fuente = "ejemplo".
- Dic. 2026: el usuario rechazó el borrador de La Llorona por "básico, lento, mucho texto, sin fluidez". De ahí salió ESTANDAR-VIDEO.md. También pidió que no fuera la Llorona: prefiere series locas, de temporada y encarretadoras.
- Dic. 2026: el usuario no quiere a Pancho en cada video. Pancho solo aparece cuando el video es de @plataconpatas y aporta algo. También calificó de malas las ideas "¿Por qué en diciembre…?" y la serie de La Llorona. Antes de producir una serie nueva, mostrar el concepto y cuadros de prueba, y esperar su visto bueno.
- Instagram no se puede abrir desde aquí: pedir el video como archivo.
