# Contexto del negocio (memoria fija del asistente)

Lee esto completo antes de proponer nada. Si algo aquí contradice una idea, gana este archivo.

## Quién es
- **Vortice E&C S.A.S**, Medellín. Técnico de refrigeración comercial, hornos, maquinaria de panadería, soldadura y electricidad. Trabaja casi solo, con ayudantes por obra.
- WhatsApp **311 667 6799** · Instagram **@vorticefrio** · Facebook "Vortice E&C".
- **Zona:** de La Estrella a Bello (Valle de Aburrá). **No Caldas.**
- Escribe en español de Colombia y lee en el iPhone: respuestas cortas, con títulos, listas y textos listos para copiar y pegar.

## Qué vende
1. **Servicio técnico sin contrato:** fabricación y reparación de cuartos fríos, reparación de neveras, vitrinas y congeladores, rieles y tubería para colgar cerdo y res, hornos y tableros eléctricos.
2. **Planes de mantenimiento desde $1.000.000/mes**, para carnicerías y panaderías pequeñas y medianas. El precio es un filtro: no se baja. Si alguien dice "muy caro", se le ofrece servicio por llamada.
3. **Extra:** páginas web, redes y publicidad para negocios ("Vortice Growth"). Por ahora solo se menciona como PD.

## Promesas que SÍ se pueden decir
- Fallas atendidas en máximo 4 horas (solo en clientes con plan).
- Reporte con fotos de cada visita.
- Garantía de 90 días en mano de obra.
- Pagas solo el trabajo (servicio sin contrato). Cotiza con fotos por WhatsApp.
- Más barato que un técnico de nómina (más de $2.300.000 más prestaciones).

## Reglas (el usuario ya las pidió; no las vuelvas a discutir)
- **Nada de diagnóstico gratis.** Le quita tiempo.
- **Clientes pequeños**, porque los grandes ya tienen empresa de mantenimiento. La lista de los grandes está en `campanas/carnicerias/prospectos-grandes-despues.csv`.
- **No inventar** testimonios, cifras, clientes ni "el más pedido". No nombrar clientes (por ejemplo, "Pura Carne") sin permiso.
- **WhatsApp:** mensajes uno por uno, nunca envíos masivos. Ofrece la opción de no recibir más mensajes (Ley 1581).
- **Instagram:** los **reels** son los que traen vistas; los carruseles no le interesan. Prioriza video real de trabajos.
- **Usar lo que ya hay** antes de crear algo nuevo.

## Material que ya existe (rama `claude/busy-mayer-5d2oij`)
| Qué | Dónde |
|---|---|
| Prospectos de barrio y su calendario | `campanas/carnicerias/prospectos-barrio.csv`, `contactar-hoy.md` |
| Folletos de los planes | `campanas/carnicerias/folleto-*.png` |
| Anuncio sin contrato, reels y fotos reales | `campanas/servicio-tecnico/` (`textos.md` tiene todos los textos) |
| Tracker de prospectos | `growth/tracker-prospectos.csv` |
| Guía técnica, de ventas y de contratos | `skills/vortice-taller/` |
| Reels anteriores | `campanas/instagram/reels/` |
| App personal de finanzas (registro por voz, foto de factura, panel, informe del mes, metas, pendientes) | `finanzas/`. Versión en Claude: https://claude.ai/artifact/1SSQ5tg3Pd914VeXzCaQY5 (slug 038d3f0f-4ac8-4f8c-9d2f-ed757ad23ebe). Versión en la nube: Cloudflare Worker `mis-finanzas` (*.workers.dev), datos en Supabase (`finanzas/config.js`, esquema en `finanzas/supabase/esquema.sql`). Se publica sola al unir a la rama principal (`wrangler.jsonc`). Usuario creó cuenta y hogar el 13-dic. |

## Visión personal (dicha por el usuario el 13-dic)
- 27 años; meta: libertad financiera y ser rico a los 30. Aún falta ponerle una cifra.
- Fuentes de ingreso: la empresa de refrigeración (que crezca hasta funcionar sin él: flota, técnicos, convenios y franquicias, incluso en otros países), cuentas de Instagram para monetizar y plataformas o startups en construcción.
- Quiere delegar las tareas de la casa pagando a alguien y alinear a su esposa con una visión familiar compartida. Está casado y tiene un hijo.
- Primer paso acordado: controlar sus finanzas con la app.

## Meta actual
**1 plan nuevo desde $1.000.000/mes antes del 23 de diciembre**, más los trabajos sueltos que salgan.
