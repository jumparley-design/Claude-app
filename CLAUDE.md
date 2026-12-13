# Directrices generales (todas las sesiones)

Usuario: Arley, técnico de refrigeración (Vortice E&C, Medellín). Escribe en español de Colombia, lee en iPhone y muchas veces va manejando: respuestas cortas y directas.

## Regla de apps: almacenables, instalables y actualizables

Toda app o herramienta que se cree para el usuario debe cumplir esto. El objetivo es no reescribir archivos ni código completos en cada cambio.

### 1. Almacenable: una sola fuente, guardada y versionada
- Código fuente en este repo, en una carpeta por app: `<app>/index.html` (y `<app>/app.js`, `<app>/estilos.css` cuando la app pase de ~800 líneas). Ejemplo: `finanzas/`.
- Publicar como artifact de claude.ai, que guarda el historial de versiones. Anotar slug y URL en `asistente/contexto.md`, en la tabla de apps.
- Los datos del usuario van en la capacidad `db` del artifact, nunca en el código. Así sobreviven a cada versión nueva. `localStorage` solo como respaldo cuando no hay `db`.
- Nunca sembrar datos de ejemplo al cargar.

### 2. Instalable
- Diseño móvil primero: `viewport-fit=cover`, márgenes `env(safe-area-inset-*)`, botones de al menos 44 px, campos de 16 px y modo claro y oscuro.
- El artifact se puede instalar desde Claude como app de Mac, Windows o Linux. En el iPhone se abre desde la app de Claude o desde el enlace.
- Al entregar, decir al usuario en una línea cómo abrirla o instalarla.

### 3. Actualizable sin reescribir
- Cambios con ediciones puntuales: herramienta `Edit` en local y `edit_version` (o `publish_files` en modo patch, solo con los archivos que cambiaron) en el artifact. **No** sobrescribir el archivo completo con `Write` ni reenviar la página entera para un cambio pequeño.
- La misma URL de siempre: republicar sobre el mismo slug, no crear un artifact nuevo por versión.
- Datos compatibles hacia atrás: campos nuevos opcionales y con valor por defecto al leer; nunca renombrar ni borrar campos existentes sin migrarlos.
- Si una versión nueva usa otra capacidad (ej. `downloads`), declararla con `declare_capabilities` antes de publicar.
- Cada versión: probar en local (Playwright), revisar cómo se ve, hacer commit y push, y publicar con una etiqueta corta de qué cambió.

## Otras reglas que siguen vigentes
- No inventar testimonios, clientes ni cifras. Pedir permiso antes de nombrar clientes.
- WhatsApp: mensajes uno a uno, nunca masivos (Ley 1581).
- Sin identificadores de modelo en commits ni archivos.
- Memoria del asistente: `asistente/` (contexto, rutina, ideas, diario).
