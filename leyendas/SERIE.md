# Serie piloto: "Leyendas de Latinoamérica" (dibujadas en código con IA)

## La propuesta
Caricaturas de 60–75 s, narradas, de las leyendas de espanto de cada país (La Llorona, El Silbón, La Patasola, El Cadejo, La Luz Mala…). Cada cuadro está dibujado en código con IA. Es el producto que demuestra el método y sirve de prueba para vender el curso.

## Por qué esta serie
- **Curiosidad + miedo.** Es de lo que más retiene en video corto, y el "¿esto lo hizo una IA?" suma una segunda capa de curiosidad.
- **Mercado amplio.** Toda Latinoamérica se las sabe, cada país tiene las suyas y la gente comenta "en mi pueblo dicen que…". Eso multiplica comentarios y compartidos.
- **Temas inagotables y sin costo legal.** Son folclor de dominio público. No se copian personajes de películas ni series.
- **Lucen el método.** Noche, luna, niebla y agua: es el tipo de escena donde el dibujo en código se ve espectacular.

## Fórmula de cada episodio
| Tiempo | Bloque |
|---|---|
| 0–2 s | La aparición, con la frase gancho ("Si escuchas un llanto cerca del río… no mires.") |
| 2–45 s | La historia narrada, con 6–10 planos (general, primer plano, detalle) |
| 45–60 s | La regla o advertencia que se repite de generación en generación |
| Final | "¿Qué leyenda te contaban en tu pueblo? Comenta" + "Sigue para el próximo episodio" |

Voz: un solo narrador de ElevenLabs, siempre el mismo (lo elige el usuario). Música y efectos de ambiente generados en código.

## Orden de lanzamiento (primeros 9)
1. La Llorona (México y toda Latinoamérica)
2. El Silbón (Venezuela y Colombia)
3. La Patasola (Colombia)
4. El Cadejo (Centroamérica)
5. El Sombrerón (Guatemala)
6. La Luz Mala (Argentina)
7. La Tunda (Pacífico colombiano)
8. El Mohán (Colombia)
9. La Madremonte (Colombia)

## Contenido de apoyo en la misma cuenta (1 de cada 4 publicaciones)
- Detrás de cámaras: "Le pedí a Claude que dibujara La Llorona en código", mostrando del código al video.
- Antes y después, y el proceso. Esto es lo que después vende el curso.

## Métricas y reglas de decisión
- Se juzga después de 9 episodios, no antes.
- Metas por video: retención promedio de 50 % o más, compartidos de al menos 1 % del alcance, seguidores nuevos en cada video.
- Si después de 15 episodios no se cumplen, se cambia la fórmula (gancho, duración, país), no la serie.
- Todo se documenta desde el día 0 ("De 0 a X seguidores con IA"). Esa bitácora es la prueba de resultados para el curso.

## Monetización
Lista (regalo por comentario) → kit de US$ 17–37 → curso de US$ 97–297 → servicio o mentoría. Se lanza el kit cuando haya unos 1.000 contactos. Pancho y la serie de leyendas son los casos de estudio.

## Legal
- Ley 1480: sin promesas de ingresos ni testimonios inventados.
- Ley 1581: autorización y política de privacidad para la lista.
- No usar la marca Claude como si fuera un producto oficial.
- Etiquetar el contenido como hecho con IA.
- Revisar la facturación electrónica ante la DIAN con un contador.

## Producción (igual que el explicador, carpeta `leyendas/`)
1. `episodios/<slug>/guion.js`: una frase = un plano (`txt`, `voz`, `clave`, `plano`). Los planos están en `SHOT` dentro de `film.js`; si una leyenda necesita uno nuevo, se agrega ahí.
2. `./producir.sh <slug>` produce `entregas/<slug>-borrador.mp4` y `episodios/<slug>/voz/PARA_ELEVENLABS.txt` (pausas de 0.8 s).
3. El usuario genera la voz en ElevenLabs (Eleven Multilingual v2, siempre la misma voz de narrador: grave, lenta, de cuento junto al fogón) y la sube. Se guarda en `episodios/<slug>/voz/narracion.mp3`.
4. Con `./producir.sh <slug>` se obtiene `entregas/<slug>-voz.mp4`. Verify debe dar ✓; los marcadores son `grito` y `cierre`.
- Sonido: drone en La menor, viento, río, grillos de noche, caja de música en el "érase una vez", latido antes del grito y el lamento "aaay".
- Imagen: un plano dibujado por frase, fundidos de 0.45 s, corte seco y destello en el grito, subtítulos palabra por palabra abajo con la palabra clave en amarillo.

## Estado
- Ep. 1 La Llorona: borrador listo (`entregas/llorona-borrador.mp4`, 60 s con tiempos estimados; con voz real dará unos 65–75 s). Falta la voz.
- Arte clave del episodio 1: `llorona-arte.png`.
- Falta: nombre de la cuenta y voz del narrador.
