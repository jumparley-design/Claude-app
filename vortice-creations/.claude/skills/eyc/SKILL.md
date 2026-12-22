---
name: eyc
description: Vórtice E&C SAS (refrigeración y aire acondicionado, Medellín). Úsala para cualquier pieza, copy, cotización, mensaje de WhatsApp, anuncio o material de Vórtice E&C. Ej. "/eyc publicación de mantenimiento", "/eyc cotización instalación 12000 BTU".
---
# /eyc — Vórtice E&C

1. Lee `marcas/vortice-eyc/kit.md`, `memoria/vortice-eyc.md` y `memoria/lecciones.md`.
2. Tipo de pedido → entrega:
   - **Publicación** → feed 1080×1080 + historia 1080×1920 + copy + hashtags. Titular = el servicio en grande. Imagen que lo muestre. Bloque azul con Arley · Técnico certificado · 311 667 6799.
   - **Afiche/volante** → PDF + PNG 2x con QR a `https://wa.me/573116676799?text=...`.
   - **Anuncio** → 3 ángulos (problema, beneficio, oferta) en feed 4:5 e historia 9:16, copy y público sugerido (Medellín y Valle de Aburrá).
   - **Cotización** → documento con logo, ítems, valores en COP, garantía y validez; si faltan precios, deja el campo marcado y pregunta solo eso.
   - **Mensaje WhatsApp** → texto listo para pegar, corto, con emojis medidos.
3. Imágenes: escena realista → Canva generate-image (prompt en inglés, fotorrealista, luz natural, sin texto en la imagen). Ilustración de equipo (split, condensadora) → vector limpio. Nunca personas dibujadas a mano.
4. Render: plantilla HTML con Montserrat 900 + Inter y la paleta del kit → Playwright → revisar captura (solapes, cortes, que el número quepa).
5. Guarda en `entregas/eyc/<AAAA-MM-DD>-<nombre>/` y anota lo aprobado o rechazado en `memoria/vortice-eyc.md`.
