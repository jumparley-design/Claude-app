# barbero.io y The Brothers (Vórtice Development)

## The Brothers hub barber
- Barbería en barrio Buenos Aires, Medellín. App de reservas en vivo: https://thebrothershub.pages.dev (`/#reservar`, `/#panel`).
- Barberos (en este orden): Armando, Emanuel, Alvaro, Simon, Juan José.
- Funciones: reserva por barbero, sin cruces, recordatorios push, cancelación y lista de espera, anticipo opcional, pago en efectivo / Nequi / Bre-B / Wompi (tarjeta), extras (bebidas y productos), panel con roles (maestra, administrador, barbero, recepción).
- Fuente: repo jumparley-design/Claude-app → `compartida/barberia-agenda.html` (un solo archivo). Se publica empujando `main` de jumparley-design/appbarberia2026.

## barbero.io (SaaS para barberías)
- Marca: barbero.io, Instagram @barbero.io, avatar «B3» (oro #E3A33B + negro), tipografía Archivo.
- Landing: https://barbero-io.pages.dev (rama `barbero-io` de appbarberia2026). Botón «Pedir demo» guarda en Supabase tabla `demos` y avisa por push.
- Plataforma multi-barbería: `barbero-io.pages.dev/<slug>` abre la app de cada barbería. Panel `/plataforma`: crear barbería con plantilla, suspender, +15 días, activar, borrar, soporte, demos pedidas.
- Base de datos Supabase: tablas shops, sdocs, platform_admins, demos. Función edge `notificar` (push y recordatorios).
- Anuncio Meta: 3 ángulos (facturación, ingresos, agenda) en feed 4:5 e historia 9:16 → `material/anuncios/`. Oferta: optimizar la barbería, aumentar facturación, seguir ingresos.
- Fiverr: gig escrito (`material/fiverr-gig.md`), paquetes US$79/149/299.
- Pendiente: número de WhatsApp de barbero.io, clave Bre-B, precios reales de bebidas/productos, bios reales de barberos, token de Supabase (vencido).
