# Memoria de negocio: proyectos (growth + dev)

Fuente: 4 sesiones de Claude Code, 1 al 13 de diciembre de 2026. Repo principal: GitHub `jumparley-design/Claude-app`.
Las claves, tokens, contraseñas, teléfonos y correos no están aquí: **(guardado aparte)**.

---

## 0. Repo y ramas (todas en `jumparley-design/Claude-app`)
| Rama | Qué tiene |
|---|---|
| `claude/technical-assistant-refrigeration-dr7v3i` | Rama principal / producción (Cloudflare despliega desde aquí) |
| `claude/busy-mayer-5d2oij` | ECC, campaña panaderías, growth/, app "Mis finanzas", CLAUDE.md regla de apps (PR #1, #2, #3 unidos) |
| `claude/pensive-volta-u10nf0` | Reels de Pancho, agencia/, explicador/, ESTANDAR-VIDEO.md |
| `claude/friendly-lamport-3o99yt` | Videos "Asistente WhatsApp" (clínica / inmobiliaria) |
| `claude/nifty-goodall-0lh6ra` | App "Billullos" (bot Telegram en `finanzas/` y `miniapp/`) |
- Otro repo: `vortice-web` (web del negocio), publicado en Netlify `vortice-ec.netlify.app`. Netlify NO estaba conectado al repo (13-dic).
- Carpetas clave: `finanzas/`, `miniapp/`, `growth/`, `campanas/instagram/`, `campanas/servicio-tecnico/`, `agencia/`, `explicador/`, `reels-lote1/`, `skills/vortice-taller/`, `asistente/contexto.md` (memoria del asistente).

---

## 1. Vortice E&C (empresa de refrigeración, Medellín)
- **Qué es:** el negocio base del usuario. Mantenimiento y reparación de cuartos fríos, neveras, vitrinas, congeladores, hornos, mojadoras, freidoras; fabricación de cuartos fríos y rieles/tubería para colgar canales de cerdo y res.
- **Redes:** Instagram `@vorticefrio` (unos 5 seguidores al 9-dic), Facebook "Vortice E&C", WhatsApp de empresa (número guardado aparte).
- **Zona que atiende:** de La Estrella a Bello (La Estrella, Itagüí, Sabaneta, Envigado, Medellín, Bello). **Caldas NO.**
- **Precios:** tiene 1 cliente que paga $2.500.000/mes. Piso de planes: **"Planes desde $1.000.000/mes"** (lo mantuvo para filtrar clientes). Precio exacto tras cotizar. Si dicen caro: servicio por llamada, reparaciones aparte; el plan no se baja.
- **Oferta:** sin diagnóstico gratis. "Cotización en 24 h": el cliente manda lista/fotos de equipos por WhatsApp. Visita técnica previa = paga, se descuenta del 1.er mes.
- **Segmento:** carnicerías y panaderías medianas/grandes (se probó "de barrio" y se volvió al millón). Diciembre = temporada alta de fallas.
- **Campaña "Tu panadería no puede parar"** (skill ECC `marketing-campaign`):
  - Landing: https://claude.ai/artifact/W5BQu2cNrqNvta8bYF4kb2 (privada hasta compartir).
  - 10 posts: carrusel P1 en Canva (https://www.canva.com/d/RFf--wUgVNgWz0L) + P2–P10 generados por código (23 láminas 1080×1080, Montserrat, logo, WhatsApp en pie). Canva se quedó sin créditos de IA.
  - Folletos digitales carnicerías y panaderías; lista de 30 prospectos con mensajes (datos guardados aparte).
- **Publicidad "servicio técnico sin contrato"**: feed 1080×1350 + historia 1080×1920, versión con íconos y versión con fotos reales ("trabajos reales, no fotos de internet"). Textos en `campanas/servicio-tecnico/textos.md`.
- **Reels Vortice (formato aprobado = reels, NO carruseles):**
  - Reel 11 "¿Muerto o se puede salvar?" (33 s, voz del usuario, compresor 1/3 HP forzado ≈17 A vs normal 4,8–5 A).
  - Reel reparación (13 s) y reel fabricación (14 s, tablero a −15 °C) con fotos reales.
  - Plan "referente": `campanas/instagram/plan-referente.md` (10 guiones, serie "Visita técnica", 3 reels/semana + historias diarias). Voz: la del usuario; él graba clips propios.
  - Idea fija: reel con video real cada semana (clips de 3 s: llegada, trabajo, resultado).
- **Asistente 24/7 proactivo** (tareas programadas, creado 10-dic): lun–sáb 6:47 a. m. contactos del día + qué publicar + acción de crecimiento; domingo 6:23 p. m. resumen semanal + idea completa. No envía ni publica nada. Ideas top: perfil de Google Maps, revisión de temporada para clientes antiguos, reel semanal real.
- Skill propia del repo: `skills/vortice-taller/` (técnica, ventas WhatsApp, contratos, plan panaderías, folleto).

## 2. Vortice Growth (growth partner / agencia de IA B2B)
- **Qué es:** vender crecimiento a empresas sin construir nada antes; solo se construye con anticipo del 50 %.
- **Servicios y precios de prueba (COP):** diagnóstico gratis (luego el usuario rechazó lo gratis en Vortice E&C); reactivación de clientes $1.500.000 o 15 % de ventas; máquina de leads WhatsApp $2.500.000 + $1.500.000/mes; asistente IA WhatsApp $3.000.000 + $500.000/mes; reputación Google $800.000/mes; contenido $2–3 M/mes; prospección B2B $2.500.000/mes + bono.
- **Prueba de demanda:** 3 nichos, 30 mensajes/día por 14 días, a mano (nada de envíos masivos). Ritmo pedido por el usuario: 5 contactos/día + seguimiento.
- Archivos: `growth/` (plan, `tracker-prospectos.csv`, `prospectos-estetica.csv` 29 clínicas, `agenda-contacto.md`, `perfil-whatsapp.md`).
- Página de oferta "Vortice Growth": https://claude.ai/artifact/19otGPvtpdiE8tX27nSREV
- Recomendación: número/eSIM aparte para Vortice Growth en WhatsApp Business.
- **Estado (9-dic):** Claude recomendó priorizar contratos de mantenimiento (ya hay prueba de pago); growth queda como extra para esos mismos clientes ("también manejamos tu web, redes y publicidad").

## 3. Plan de negocio: agencia global de IA B2B (1-dic)
- **Oferta principal:** "Agente de Ventas WhatsApp 24/7" para un nicho. Alternativas: cobranza/seguimiento automático (setup USD 300–700 + USD 150–350/mes) y reporte mensual para agencias.
- **Planes (USD, estimados):** Starter setup 500–900 + 250–400/mes · Growth 900–1.500 + 450–800/mes · Pro a cotizar + 900+/mes. Margen bruto estimado 70–85 % (alerta si < 60 %).
- Riesgo: política de Meta 2026 contra chatbots de "propósito general" en WhatsApp API.
- **Artefactos:** Plan https://claude.ai/artifact/3WQ42iXyPyi5hduN3ygrmc · Demo clínica "Sonrisa Norte" https://claude.ai/artifact/7SjxJktoozExUWjmbRvvwG · Demo inmobiliaria (Guadalajara, MXN) https://claude.ai/artifact/Sn9pvn9Xp2MjMjvk1C1JvH. Demos con reglas fijas, no con Claude.
- **Nichos Medellín:** 1) clínicas estéticas/odontológicas (turismo médico), 2) inmobiliarias de arriendo, 3) gimnasios. El usuario se entusiasmó con inmobiliarias.
- **Adquisición:** contenido → comentario "ASISTENTE" → DM automático (ManyChat) → calificación → llamada (Calendly/Cal.com). Sin conector de Maps/prospección activo (sugeridos: Vibe Prospecting, Mapbox, Google Places API).
- **Videos (animation-studio, 9:16, 25 s):** "Perdiste este paciente a las 11:04 p. m." (clínica, v2 música enérgica 118 bpm) y versión inmobiliaria (Laureles). Copys y hashtags listos para IG y TikTok; comentario fijado "Comenta ASISTENTE 👇".

## 4. Plata con Patas (Instagram animado)
- **Cuenta:** `@plataconpatas`. Personaje: **Pancho**, chanchito alcancía rosado (fondo menta). Muletillas "¡Se me fue la plata por la rendija!" y "Clin clin, aprendí." Secundarios: Visa-lentina (tarjeta), Don Interés Compuesto, el Sueldo, el Arriendo, las Cuentas, las Hormigas.
- Foto de perfil generada en Canva.
- **Métricas:** reel 1 (38 s): ~400–457 vistas, 18 likes, 3 guardados, 14 s de retención media, 0 seguidores. Loop "¿A dónde se va tu sueldo?": 29 likes (mejor resultado).
- **Formato GANADOR aprobado:** loop de 10 s, sin voz, un solo cuadro fijo tipo "máquina" (edificio en corte), personajes con etiquetas, un chiste, loop perfecto (referencia @dimelobrai ~1 M vistas). Loops hechos: #1 sueldo, #2 prima de diciembre, #3 "Tu plata en el banco".
- Otros hechos: reel 1 "El Sueldo llega a casa", lote 1 (Prima 20 s, Red flags de Visa-lentina 16 s, "es poquito" 14,5 s).
- **Voz:** voz sintética Piper rechazada; se usa ElevenLabs (Eleven Multilingual v2, el usuario genera y sube MP3; no dio API key) o balbuceo de caricatura.
- **Sistema explicador** ("¿Por qué…?", 25–40 s): `explicador/PROCESO.md`, skill `video-explicador`, regla en CLAUDE.md. Piloto "precios que terminan en 900".
- **Estándar de video:** `ESTANDAR-VIDEO.md` + revisor `revisar.js` que bloquea el render: tomas ≤2,3 s, cámara siempre en movimiento, cortes secos/barridos, subtítulos ≤3 palabras, golpe de sonido por barrido.
- **Monetización:** fintech/afiliados; Pancho como caso de estudio para vender curso.

## 5. Canal de caricaturas con IA / curso (propuesto 4-dic)
- Tesis del usuario: contenido "dibujado por IA" engancha más que Pancho y sirve para vender un curso. Escalera: gratis (prompt) → US$17–37 kit → US$97–297 curso → US$500+ mentoría.
- Serie "Leyendas de Latinoamérica" (ep. 1 La Llorona) → **rechazada**. Serie "¿Por qué en diciembre…?" (ep. 1 velitas 7-dic, 34 s) → criticada. Pendiente: 3 conceptos con cuadros de prueba aprobados antes de producir; opción de imágenes Canva o video IA (Kling, Runway, Veo; Higgsfield consultado).
- Legal Colombia: Ley 1480/2011 (publicidad), Ley 1581/2012 (datos).

## 6. Agencia automatizada de contenido (1-dic)
- Panel "Sala de agencia": https://claude.ai/artifact/JaKrQGdPj4xv36eRVZwT8z (entregas por marca pcp/vortice, botones Aprobado/Publicado/Descartado/Feedback, archivo de retroalimentación).
- 5 turnos diarios (hora Bogotá): 07:17 Tendencias · 12:23 Pancho · 14:37 Vortice · 17:13 Análisis · 20:43 Reporte. Solo borradores, no publican.
- Pendiente: agregar conector Gmail a la tarea "Agencia · 20:43 Reporte del día". Manual en `agencia/`.

## 7. App de finanzas personales (dos versiones)
- **Objetivo del usuario:** registrar ingresos/gastos por voz, panel, metas, pendientes, consejos; meta libertad financiera ("ser rico a los 30"; cifra aún sin definir; default $1.000 M patrimonio y $20 M/mes pasivo). Fuentes: refrigeración, Instagram, startups, hogar.
- **A) "Billullos"** (5–13 dic, rama `claude/nifty-goodall-0lh6ra`): piloto bot Telegram `@Billullosbot` (descartado: "mucho enredo"; token guardado aparte y se recomendó revocarlo) → mini app `miniapp/`. Artefacto https://claude.ai/artifact/Dwx46v6G7oQ5GEx2sKNBzj. **Publicada en Cloudflare Pages: https://billullos.pages.dev** (proyecto `billullos`, Claude la subió con permiso de Cloudflare guardado en el entorno). Datos solo en el celular.
- **B) "Mis finanzas"** (13 dic, carpeta `finanzas/`): artefacto https://claude.ai/artifact/1SSQ5tg3Pd914VeXzCaQY5. v2: micrófono grande, paso a paso, aviso con Deshacer/Editar, cuentas (Efectivo, Banco, Nequi), deudas, fijos, presupuestos, foto de factura, informe del mes.
  - Nube: **Cloudflare Worker `mis-finanzas`** (`*.workers.dev`) vía `wrangler.jsonc` (assets `./finanzas`), autodeploy al unir a la rama principal. Datos en **Supabase** (URL y clave publishable en `finanzas/config.js`, valores guardados aparte; esquema `finanzas/supabase/esquema.sql`; Confirm email apagado). Login correo+contraseña, "hogar" compartido con código para la esposa.
  - 13-dic: el usuario creó cuenta y hogar; funciona. Falta: dictado/foto/análisis Claude fuera de claude.ai (requiere API key de pago), restaurar copia, instalar en Safari, configurar Plan.
  - Intento Netlify (dentro de vortice-web) falló porque Netlify no estaba conectado.
- PRs: #1 (regla de apps + finanzas v2), #2 (Supabase/Cloudflare), #3 (wrangler) → todos unidos.
- **Ojo:** hay dos apps de finanzas paralelas; conviene unificar en una.

## 8. Skills y plugins instalados
- **ECC v2.2.3** (`affaan-m/ECC`, plugin `ecc@ecc`): 328 skills, 72 agentes, 99 comandos, 28 hooks. Instalado **en el repo Claude-app con hooks** (elección del usuario) mediante `.claude/settings.json` (rama `claude/busy-mayer-5d2oij`). Hooks activos: GateGuard / Fact-Forcing Gate (pide hechos antes de editar). Skills ECC usadas/sugeridas: `marketing-campaign`, `seo`, `market-research`, `brand-voice`, `article-writing`, `content-engine`; comandos `/ecc:plan`, `/ecc:save-session`.
- Skills del entorno usadas: `animation-studio`, `image-generation`, `artifact-design`, `dataviz`, `artifact-emulator` (no usada en v1, sí recomendada), social-media-skills (`instagram-growth`, `ai-voiceover`…), conector Canva.
- Skills propias del repo: `skills/vortice-taller/`, `video-explicador`.
- Reglas en `CLAUDE.md` del repo: proceso explicador, ESTANDAR-VIDEO, regla de apps (almacenable, instalable, actualizable).
- Herramientas instaladas en contenedor (efímeras): Piper TTS (3 voces), Node 22, ffmpeg, Chromium.
