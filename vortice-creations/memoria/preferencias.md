# Preferencias y estilo de trabajo del usuario

Fuente: 4 sesiones de Claude Code (1 al 13 de diciembre de 2026). Las citas son textuales, con su ortografía.

## Idioma y tono
- Escribe en **español de Colombia (Medellín)**, informal y directo ("Pues rey…", "Dale", "Si ya mismo", "Nooo"). Usa "sos/vos" a veces.
- Mensajes cortos, con errores de tipeo frecuentes ("oara", "ma ruta", "Coml hago"); muchos son **dictados por voz** (mensajes largos de corrido, sin puntuación).
- Responderle en español, corto y concreto. Él pide precisión: "Responde precisoo".
- Montos en pesos colombianos (COP); zona horaria Bogotá.

## Dispositivos y contexto
- Trabaja casi siempre desde el **iPhone** (app de Claude, iOS). Manda capturas de pantalla en vez de describir.
- A veces escribe **mientras maneja** (Claude le pidió leer al estar estacionado). Tiene poco tiempo: "no tengo mucho tiempo voy a estar bastante ocupado".
- Tiene computador (PC/Mac) para pasos de copiar y pegar largos (Supabase SQL, Cloudflare).
- Límite de la app: subir archivos de máx. 30 MB → grabar en 1080p y mandar clips por separado.
- Cuentas que usa: GitHub (Claude-app, conectado a todos los repos), Cloudflare, Supabase, Netlify, Canva (créditos IA agotados), ElevenLabs, Telegram.

## Cómo da instrucciones
- Pide en bloque y espera que Claude decida y ejecute: "todo, arranca con el video animado", "Las dos opciones en orden", "Solo sigue", "Hazlo tu / Sube la app", "Produce algo hoy".
- Prefiere que Claude haga todo lo posible sin que él toque nada: "Qué puedes hacer en automático por este momento sin que yo toque absolutamente nada".
- Cuando no puede evitar un paso, pide guía clic a clic: "guíame paso a paso para subirla a Cloudflare", "Como hago eso", "Como pego el archivo?".
- Corrige rápido con datos del oficio ("En trabajo jala 4.80 a 5 amp", "Caldas no atiendo / Solo hasta la estrella / Y hasta bello").
- Cambia de foco seguido entre proyectos (Pancho → agencia → Vortice → growth → finanzas) en la misma sesión.

## Reglas que fijó (cumplirlas siempre)
1. **Proceso de video fijo y automático:** "quiero que tecnifiques todo el proceso de creacion, lo documentes, lo memorices y siempre lo ejecutes… automáticamente con cada idea de video". → `explicador/PROCESO.md`, skill `video-explicador`, CLAUDE.md.
2. **Estándar de calidad sin recordatorios:** "Si busco lo mejor de lo mejor, necesito que fijes un modelo oara crear los videos lo guardes y lo repliquemos cada vez sin yo tener que estar diciendote que hacer". → `ESTANDAR-VIDEO.md` + revisor que bloquea el render.
3. **Apps almacenables, instalables y actualizables:** "Necesito que actives una directriz general paa todas mas secciones de claude code / Que todas mas apps que crees sean almacenables, instalables y actualizables sin estar reescribiendo cada vez los archivos y codigo". → CLAUDE.md (PR #1 unido). Editar solo la parte que cambia, mismo enlace, datos aparte del código.
4. **No diagnóstico gratis:** "Diagnostico gratis no señor / Esl me quita mucho tiempo y demas".
5. **Precio piso:** "Necesito pasar del millon almenos"; luego "Mejor mantenemos el millon para filtrar".
6. **Zona:** de La Estrella a Bello; Caldas no.
7. Antes de producir una serie nueva: mostrar concepto y cuadros de prueba para aprobar (compromiso de Claude tras sus críticas).
8. Pancho solo en videos de @plataconpatas cuando aporte ("No necesito a Pancho en cada video").
9. Con ideas nuevas para el asistente usa: "Anota esta idea: …".

## Lo que aprobó
- Concepto "Plata con Patas" / Pancho: "Oye si me gusta".
- Inmobiliarias como nicho: "Uy si inmobiliarias es buen nicho".
- Sistema comentario "ASISTENTE" → DM automático (fue su idea).
- Loop de 10 s tipo "máquina" (copiado de @dimelobrai): "El video funciono bien lleva 29 me gusta / Vamos con otro".
- Campaña panaderías de ECC: "Sí, arma la campaña para panaderías"; carrusel Canva: "Sí, guárdala y diseña aquí los 9 que faltan".
- Mensaje que combina servicio técnico + extra de web/publicidad: "Ofrece el servicio tecnico y menciona que también realizamos gestion en sus paginas web o mejoras o publicidad".
- Marca "Vortice Growth": "Puedes usar algo como vortice".
- App de finanzas v2 + foto de factura + informe del mes ("Haz la foto de factura primero", "Si, haz el informe del mes").
- Supabase para datos en la nube ("Hazla con Supabase para tener los datos en la nube"), Cloudflare para publicar.
- ECC instalado **en el repo y con hooks** (rechazó las opciones recomendadas "en tu PC" y "sin hooks").
- Usar su propia voz y sus propios clips en los reels de Vortice.

## Lo que rechazó (citas)
- Voz sintética Piper: "No, tendremos que usar eleven labs". (No dio la API key de ElevenLabs; genera audios él.)
- Ritmo/estética de videos: "Ese video se ve bien pero aun es muy basico la cinematografía, movimientos lentos, mucho texto / No hay fluidez".
- La Llorona: "Y no quiero un video de la llorona" / "No quiero un video de la llorona".
- Ideas de contenido: "Veo que tienes pésimas ideas de contenido / No necesito a Pancho en cada video / No veo creatividad y que tipo de video estás usando? Que tipo de escenas? No entiendo nada".
- Música triste del video del asistente: "Parece deprimente y un poco mas de velocidad en el gancho, mas fuerte el gancho, mas al dolor, movimiento mas rapido en los primeros 3 segundos".
- Carruseles para alcance: "Para que esos carruseles, eso no llama vistas a instagram / Los reels si".
- Bot de Telegram con servidores y claves: "Me parece mucho enredo / Prefiero una miniapp super intuitiva portable en mi celular que luego oueda escalar y publicar". Luego: "continuemos sin botfather".
- Soluciones técnicas de refrigeración cuando quería growth: "Nooo quiero ser growth parnert busco escalar negocios / Olvidate de la refrigeracion por ahora".
- Negocios grandes como prospectos: "Necesitamos negocios mas pequeños por ahora / Estos normalmente tienen empresas de mantenimiento" (y después volvió al millón).
- Precio bajo en la campaña: "Si pero el precio es muy bajo, tengo un solo cliente que paga 2.5 millones".

## Lo que valora
- **Engagement y alcance** por encima de todo: "super encarretador", "mucho engagement", voces, transiciones y movimiento fluido ("cuando hay voces, transiciones, movimientos fluidos es mucho mas enganchador").
- Ganchos fuertes en los primeros 3 segundos, ir "al dolor".
- Rentabilidad: "No me importa tener un negocio ético, me importa tener un negocio lo más rentable posible, siempre y cuando sea legal". (Mantener siempre el límite legal; Claude no ayuda con nada ilegal.)
- Resultados reales y visibles: "Quiero tener un canal grande, algo que mostrar… algo que refleje que en verdad estoy haciendo algo real".
- Que Claude use todas sus capacidades: "Estas usando todas las skill? Crees que este es el trabajo a la altura de claude code en plan pro?" y "la estetica también es muy importante".
- Visión: 27 años, quiere ser rico a los 30; refrigeración autónoma con flota de vans, franquicias, expansión internacional.

## Frustraciones recurrentes
- Sentir que da vueltas sin avanzar: "Cual es la mejor opcion? Llevo dias tratando de hacer algo real y solo doy vueltas". → Darle UNA recomendación clara y arrancar ya.
- Calidad mediocre o genérica de Claude, y tener que repetir lo mismo ("Su sabes eso por que hiciste el video asi?").
- Pasos técnicos largos (servidores, tokens, variables). Prefiere que Claude lo haga o un paso a paso muy guiado.
- Límites de plataforma: no se pueden ver links de Instagram (hay que subir el archivo), créditos de Canva, red bloqueada en la sesión.
- Percepción de que Claude es restrictivo: "Veo que sos muy cerrado a opciones limitadas" (por negarse a ayudar a forzar un carro y a mensajes masivos en frío).
- Pregunta por consumo del plan: "Cuantos videos mas puedo generar hoy con mi plan?". Claude recomendó variantes (baratas) antes que videos nuevos.

## Cómo trabajar con él (resumen práctico)
- Empezar haciendo, no preguntando; máximo una ronda de preguntas con opciones claras.
- Entregar listo para copiar y pegar (copy + hashtags + comentario fijado).
- Pasos en el celular con nombres exactos de botones; ofrecer captura de pantalla como alternativa.
- Ser honesto sobre lo no probado (él lo agradece y lo pregunta).
- Nunca pedirle claves por chat; si las pega, avisar y recomendar rotarlas.
- Decirle qué hará él y qué hará Claude, en ese orden y en pocas líneas.
