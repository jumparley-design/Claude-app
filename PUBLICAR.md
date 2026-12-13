# Cómo sacar la app de Claude y tenerla en tu propio enlace

Hay dos niveles. El primero sirve hoy mismo y es gratis. El segundo es la versión completa, con una agenda compartida entre el cliente y la barbería.

## Nivel 1 · Página pública con reserva por WhatsApp (hoy, gratis, 5 minutos)

El archivo `index.html` de este repositorio es la app completa en un solo archivo. Se puede subir tal cual.

**Opción más fácil: Netlify Drop**
1. Descarga `index.html` de este repositorio.
2. Entra a **app.netlify.com/drop** desde una computadora.
3. Arrastra el archivo a la página. En segundos te da un enlace como `https://nombre-al-azar.netlify.app`.
4. Crea una cuenta gratis para que el enlace no se borre. En **Site settings › Change site name** puedes ponerle un nombre, por ejemplo `thebrothershub.netlify.app`.
5. Si tienes dominio propio (ej. `thebrothershub.com`), se conecta en **Domain management**.

Otras opciones iguales de fáciles: **Vercel**, **Cloudflare Pages** o **GitHub Pages** (en este último caso el repositorio debe ser público).

**Qué funciona en este nivel**
- La página de aterrizaje con el menú de 3 opciones: Reservar cita, Comprar un producto y Cómo llegar.
- La reserva paso a paso. Al terminar, el cliente envía la confirmación con todos los datos a tu WhatsApp.
- Los productos con «Pedir por WhatsApp».
- Los enlaces directos: `tuenlace/#reservar`, `tuenlace/#productos` y `tuenlace/#ubicacion`.

**Límites de este nivel**
- No hay base de datos compartida. Cada celular guarda sus propios datos. La agenda real la llevas con los mensajes que te llegan por WhatsApp.
- Los horarios ocupados no se ven entre clientes. Puede llegar una reserva a una hora que ya tomó otra persona; se lo dices al cliente por WhatsApp.
- El panel está oculto para los clientes. Para abrirlo tú, entra con `tuenlace/?admin#panel`. Los cambios que hagas ahí (nombre, colores, servicios) solo se guardan en tu navegador. Para que los vean todos, cambia los datos antes de subir el archivo, o pide que se generen dentro del archivo.

## Nivel 2 · Versión completa con agenda compartida (recomendado)

Para que el panel vea todas las reservas en vivo, los horarios ocupados se bloqueen y cada cliente entre con su cuenta, hace falta una base de datos en la nube.

| Pieza | Servicio sugerido | Costo |
|---|---|---|
| Base de datos y login (correo, Google o código por SMS) | Supabase | Gratis hasta ~50.000 usuarios al mes |
| Fotos de barberos, servicios y productos | Supabase Storage | Gratis 1 GB |
| Página | Netlify o Vercel | Gratis |
| Dominio propio | Cualquier registrador | ~US$12 al año |
| Bot de WhatsApp con menú automático y confirmación sin tocar nada | WhatsApp Business API (Meta) + un intermediario como Twilio, 360dialog o WATI | Pago por conversación |

**Pasos**
1. Crear un proyecto gratis en supabase.com y entregar la URL del proyecto y la «anon key». Son públicas; la clave secreta no se comparte.
2. Se adapta la capa de datos de la app (hoy usa la base de Claude) a Supabase. El diseño y las pantallas no cambian.
3. Se sube a Netlify con tu dominio.
4. Cuentas del equipo con seguridad del servidor: con las reglas de Supabase (row level security) cada barbero solo puede leer sus citas y su resumen, y solo la cuenta maestra puede leer finanzas y equipo, aunque alguien abra la consola del navegador.
5. Más adelante, el bot de WhatsApp: con la API oficial, el menú de 3 opciones aparece como botones y la confirmación de cita llega sola, sin que el cliente toque «Enviar».

## Mientras tanto: el menú en tu WhatsApp Business

En la app, **Panel › WhatsApp** tiene el texto del menú de bienvenida listo para copiar:
1. WhatsApp Business › **Herramientas para la empresa › Mensaje de bienvenida** › activar y pegar el texto.
2. **Respuestas rápidas** › guardar el mismo texto con el atajo `/menu`.
3. En **Panel › WhatsApp** pon el enlace público definitivo (el de Netlify o tu dominio) para que los mensajes lo usen.
