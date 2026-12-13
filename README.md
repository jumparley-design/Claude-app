# Barbería Agenda

Sitio web y sistema de citas para una barbería, con diseño moderno y personalizable. Incluye inicio de sesión, la página pública para los clientes, la reserva en línea paso a paso, la cuenta de cada cliente y un panel de administración con estudio de diseño.

- **Versión en línea con datos compartidos:** https://claude.ai/artifact/4tGERXUwXQXPWBno9j2CUo
- **Versión independiente:** `index.html` se abre en cualquier navegador sin instalar nada. Funciona en *modo local*: los datos se guardan solo en ese navegador.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `compartida/barberia-agenda.html` | Código de la versión publicada (datos compartidos en vivo). |
| `compartida/thumb.png` | Imagen de portada del enlace. |
| `index.html` | La misma app como página independiente (modo local). Se puede subir a Netlify, Vercel o GitHub Pages. |
| `PUBLICAR.md` | Cómo sacar la app de Claude y tenerla en tu propio enlace. |

## Inicio de sesión y cuenta

- **Entrar:** al abrir la página aparece una pantalla de bienvenida. El cliente entra con su cuenta de Claude, sin contraseña, o explora sin iniciar sesión.
- **Perfil:** la primera vez completa nombre, teléfono, barbero favorito y cómo le gusta su corte. Con el perfil guardado, la reserva se salta el paso de datos.
- **Mi cuenta:** sus citas, editar el perfil y cerrar sesión.
- **En el celular:** barra inferior con Inicio, Servicios, Reservar, Citas y Cuenta (o Panel para el equipo).

## Sitio para clientes

- **Menú de 3 opciones en la portada:** Reservar cita (primero y destacado), Comprar un producto y Cómo llegar. Debajo, «Desliza para ver más».
- **Productos:** tienda con «Pedir por WhatsApp» y un mensaje de pedido ya armado.

- **Portada:** nombre, frase, aviso de abierto o cerrado e ilustración o foto.
- **La experiencia:** historia y puntos fuertes.
- **Servicios:** carta con precios y duración.
- **Barberos:** retrato, especialidad, biografía, Instagram y «Reservar con…».
- **Recorrido:** carrusel por la barbería, con fotos reales o ilustraciones.
- **Ubicación:** dirección, botón «Cómo llegar» (Google Maps), horario semanal y redes sociales.
- **Reserva paso a paso:** barbero (tarjeta a pantalla completa que se desliza, con su nombre en grande) → servicio (el elegido muestra su foto) → día y hora (los ocupados aparecen tachados) → datos → confirmar (tarjeta con la hora en grande). Barra de progreso, avance automático y botones para agregar la cita a Google Calendar o a Apple/Outlook (.ics). Al terminar, el cliente envía a la barbería una confirmación por WhatsApp con emojis y todos los datos. La primera línea dice «NUEVA CITA» y si es cliente nuevo, para verlo desde la lista de chats. Después puede comprar un producto, ver cómo llegar o seguir viendo la página.

## Panel de administración (enlace «Panel»)

- **Agenda:** por día y por barbero, con huecos libres, ocupación y cobros. Junta las citas del panel con las reservas en línea.
- **Nueva cita**, **Clientes** (historial, visitas, gasto) y **Alertas** (reservas nuevas, citas sin confirmar o sin cerrar, choques de horario, clientes que no vuelven).
- **Servicios, Barberos y Recorrido:** se editan y se suben fotos (también una foto por servicio).
- **WhatsApp:** enlace público, menú de bienvenida listo para pegar en WhatsApp Business, y vista previa de la confirmación de cita y del recordatorio.
- **Productos:** nombre, descripción, precio y foto.
- **Diseño:** nombre y frase de la barbería, siete temas (Noir, Grafito, Medianoche, Burdeos, Naranja, Marfil y Blanco), color de acento, cuatro tipografías, esquinas, logo, foto de portada y qué secciones se muestran. Los cambios se ven al instante en una vista previa y solo se publican al pulsar «Guardar diseño».
- **Contenido:** nombre, frase, historia, puntos fuertes, dirección, redes y horario por día.
- **Datos:** exportar e importar respaldos, y borrar citas y clientes.

## Accesos (menú Compartir de la página publicada)

| Quién | Nivel | Qué puede hacer |
|---|---|---|
| Clientes | Colaborador | Ver el sitio, reservar y cancelar sus propias citas. |
| Equipo | Editor | Todo lo anterior, más el panel y subir fotos. |
| Solo consulta | Lector | Ver el sitio, sin reservar. |

Cada cliente solo ve sus propias citas y su perfil. La agenda completa y la lista de clientes solo las ven el dueño y los editores.

## Antes de usarla de verdad

1. En **Panel › Diseño** elige el estilo y sube tu logo. En **Panel › Contenido**, cambia los datos de ejemplo: dirección, teléfonos, redes y horario.
2. En **Panel › Barberos** y **Panel › Recorrido**, pon los nombres reales y sube fotos.
3. En **Panel › Datos**, usa «Borrar citas y clientes» para quitar las citas de prueba.

## Límites conocidos

- Los avisos del panel solo suenan mientras la página está abierta.
- Los mensajes de WhatsApp no se envían solos: la app abre WhatsApp con el texto listo.
- No hay cobro en línea; el pago se hace en la barbería.

- El inicio de sesión usa la cuenta de Claude. Un acceso con correo y contraseña propio necesita un servidor.

Para quitar estos límites hace falta un servidor propio (por ejemplo, Supabase), notificaciones push y la API de WhatsApp Business.
