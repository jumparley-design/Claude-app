# La app Vortice Taller

## Dónde está

- Publicada como Artifact privado: `https://claude.ai/artifact/M6aJvjS4wEejdrtPwQUL98` (solo la ve el dueño hasta que la comparta desde "Compartir").
- Código fuente: `assets/vortice-taller.html` (un solo archivo) y `assets/logo.png` (logo de Vortice, publicado al lado como `logo.png`).
- También versionado en el repositorio GitHub `jumparley-design/Claude-app`, rama `claude/technical-assistant-refrigeration-dr7v3i`, archivo `index.html`.
- La app original de facturas sigue en `https://vortice-ec.netlify.app/app/` (Vortice Docs, datos solo en el celular, prefijo `vd_` en localStorage). Ya está integrada dentro de Vortice Taller; se migra con su copia de seguridad JSON (`{app:"vortice-docs", v:1, S, DOCS, CAT, CLI}`).

## Cómo la usa el usuario (iPhone)

- Abrir claude.ai en Safari con su cuenta → abrir el enlace → Compartir → "Agregar a pantalla de inicio" (nombre "Taller"). Quitar el ícono viejo de Vortice Docs.
- En la app de Claude, el botón 📤 PDF abre el menú de compartir del iPhone; en el navegador, descarga.
- El dictado 🎙️ de la app no aparece en iPhone: usar el micrófono del teclado.
- Primer uso: restaurar copia de Vortice (Facturas → Ajustes → Restaurar), poner tarifa y margen en ⚙️, NIT, datos de pago y firma en Facturas → Ajustes, precios de paquetes en Ventas → ⚙️.

## Módulos

| Pestaña | Qué hace |
|---|---|
| 🏠 Inicio | Trabajos de hoy, resumen del mes, pendientes (seguimientos de ventas, cobros de contrato), accesos rápidos |
| 🎯 Ventas | Prospectos con etapa (nuevo, cotizado, ganado, perdido), seguimientos automáticos (3 h, día 1, día 2, día 5), plantillas, paquetes con precios, motivo de pérdida, resultados (cierre %, tiempo de respuesta, origen) |
| 📅 Agenda | Semana con estados (programado → confirmado → en curso → terminado), avisos por WhatsApp con 6 plantillas, 📋 reporte con lista de chequeo y fotos (PDF), 🔩 repuestos por trabajo, hacer cuenta de cobro desde el trabajo |
| 🔁 Contratos (en Agenda) | Visitas semanal/quincenal/mensual/bimestral/trimestral/solo por fallas que se agendan solas; cobro cada 1/2/3 meses, mes vencido o adelantado, "cobrar desde"; 🚨 falla y ＋ trabajo extra; 🔩 rentabilidad; 🥖 plan integral; 🧮 precio sugerido; 📄 propuesta PDF; 📅 plan anual PDF; 📣 folleto abierto PDF/imágenes con QR |
| 🧾 Facturas | Vortice Docs completo: cotización, cuenta de cobro, recibo; IVA, descuento, abonos; PDF/imagen con logo, firma, sellos; convertir, duplicar, marcar pagada → recibo; documentos por mes, reporte mensual PDF, CSV; clientes con estado de cuenta; ajustes (logo, color, empresa, pagos, firma, numeración, catálogo, copia de seguridad) |
| 💰 Finanzas | Ingresos (manuales + lo cobrado en Facturas), costos directos y gastos fijos por categoría, utilidad y margen, gráfico 6 meses + proyección 3 meses (conservador/normal/optimista), repuestos por cliente, cotizador de trabajos |
| 🧠 Asistente | Consultas separadas por equipo y tipo, con fotos y modo "a fondo", usando la capacidad `sample` (Claude responde con la cuenta del que mira) |

## Arquitectura (para modificarla)

- Página HTML única, sin framework. Librerías por CDN (cdnjs): marked 12.0.2, DOMPurify 3.1.6, qrcode-generator 1.4.4. Fuentes Sora + Manrope. Tema oscuro único (azul Vortice `#2f8cff`, cian `#22d3ee`).
- Capacidades del Artifact declaradas: `sample` (con imágenes), `dictation`, `db`, `user`, `downloads`. Al republicar, omitir `capabilities` para conservarlas.
- **Datos:** en la nube del usuario con `db`, bajo `data/users/<id>/meta` (documento con `cfg`) y sus colecciones: `consultas`, `trabajos`, `movs`, `vortice` (obsoleta), `fdocs` (documentos de facturación), `fcli` (clientes), `fconf` (`settings`, `logo`, `firma`, `catalog`), `leads`, `contratos`. Copia local en localStorage con prefijo `vt_`. Si no hay nube, funciona solo en el celular.
- IDs deterministas: visitas de contrato `kv_<contrato>_<periodo o fecha>`, cobros de contrato `kc_<contrato>_<AAAA-MM>`, gasto de repuestos `rp_<trabajo>`. Así no se duplican entre celulares.
- PDFs: se dibujan en canvas 1240 px de ancho y se arman con un generador de PDF propio (`toPdf`/`buildPdf`, páginas A4 en JPEG). El folleto se dibuja como SVG y se pasa a canvas; el logo se pinta aparte en el canvas para no "contaminar" el canvas en Safari.
- Navegación por hash: `#inicio`, `#ventas`, `#agenda`, `#facturas`, `#finanzas`, `#asistente`.
- No se puede: `alert/confirm` (usar confirmación de dos toques), descargas directas (usar `downloads.save`), Web Share, fetch a otros dominios.

## Cómo cambiarla sin perder datos

1. Editar `assets/vortice-taller.html` (o el `index.html` del repositorio) con cambios puntuales; no renombrar colecciones ni campos existentes (los datos del usuario ya están guardados con esos nombres). Para cambiar un modelo, leer el campo viejo con un valor por defecto (como se hizo con `freq` → `visitas`/`cobroMeses`).
2. Verificar la sintaxis del script (extraer el `<script>` y `node --check`) y probar en Chromium con Playwright a 390 px, sirviendo la página por HTTP (no `file://`, porque el logo contamina el canvas).
3. Republicar en la **misma URL**: herramienta Artifact con `url` del artifact (leerlo primero con `action: "read"` si es otra conversación), `file_path` del HTML y `files: {"logo.png": ...}` si cambió el logo. Omitir `capabilities` salvo que se agregue una nueva (entonces pasar el conjunto completo).
4. Contarle al usuario qué cambió, qué se probó y qué no (el guardado real en su cuenta y el envío por WhatsApp solo los puede probar él).
