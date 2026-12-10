# Barbería Agenda

Sitio web y sistema de citas para una barbería, en negro y dorado. Incluye la página pública para los clientes, la reserva en línea paso a paso y un panel de administración.

- **Versión en línea con datos compartidos:** https://claude.ai/artifact/4tGERXUwXQXPWBno9j2CUo
- **Versión independiente:** `index.html` se abre en cualquier navegador sin instalar nada. Funciona en *modo local*: los datos se guardan solo en ese navegador.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `compartida/barberia-agenda.html` | Código de la versión publicada (datos compartidos en vivo). |
| `compartida/thumb.png` | Imagen de portada del enlace. |
| `index.html` | La misma app como página independiente (modo local). |

## Sitio para clientes

- **Portada:** nombre, frase, aviso de abierto o cerrado e ilustración o foto.
- **La experiencia:** historia y puntos fuertes.
- **Servicios:** carta con precios y duración.
- **Barberos:** retrato, especialidad, biografía, Instagram y «Reservar con…».
- **Recorrido:** carrusel por la barbería, con fotos reales o ilustraciones.
- **Ubicación:** dirección, botón «Cómo llegar» (Google Maps), horario semanal y redes sociales.
- **Reserva paso a paso:** servicio → barbero → día y hora (solo horarios libres) → datos → confirmar. Barra de progreso, avance automático y botones para agregar la cita a Google Calendar o a Apple/Outlook (.ics).
- **Mis citas:** cada cliente ve y cancela sus propias reservas.

## Panel de administración (enlace «Panel»)

- **Agenda:** por día y por barbero, con huecos libres, ocupación y cobros. Junta las citas del panel con las reservas en línea.
- **Nueva cita**, **Clientes** (historial, visitas, gasto) y **Alertas** (reservas nuevas, citas sin confirmar o sin cerrar, choques de horario, clientes que no vuelven).
- **Servicios, Barberos y Recorrido:** se editan y se suben fotos.
- **Personalizar:** nombre, frase, historia, dirección, redes, horario por día, foto de portada y color de acento.
- **Datos:** exportar e importar respaldos, y borrar citas y clientes.

## Accesos (menú Compartir de la página publicada)

| Quién | Nivel | Qué puede hacer |
|---|---|---|
| Clientes | Colaborador | Ver el sitio, reservar y cancelar sus propias citas. |
| Equipo | Editor | Todo lo anterior, más el panel y subir fotos. |
| Solo consulta | Lector | Ver el sitio, sin reservar. |

Cada cliente solo ve sus propias citas. La agenda completa y la lista de clientes solo las ven el dueño y los editores.

## Antes de usarla de verdad

1. En **Panel › Personalizar**, cambia los datos de ejemplo: dirección, teléfonos, redes y horario.
2. En **Panel › Barberos** y **Panel › Recorrido**, pon los nombres reales y sube fotos.
3. En **Panel › Datos**, usa «Borrar citas y clientes» para quitar las citas de prueba.

## Límites conocidos

- Los avisos del panel solo suenan mientras la página está abierta.
- Los mensajes de WhatsApp no se envían solos: la app abre WhatsApp con el texto listo.
- No hay cobro en línea; el pago se hace en la barbería.

Para quitar estos límites hace falta un servidor propio (por ejemplo, Supabase), notificaciones push y la API de WhatsApp Business.
