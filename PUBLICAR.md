# Publicar la app en tu propio enlace (con Supabase)

La carpeta `publicar/` es la app lista para internet, conectada a tu base de datos de Supabase:

- **Clientes:** abren el enlace (por ejemplo desde el menú de WhatsApp) y reservan con su nombre y celular. No necesitan cuenta ni contraseña.
- **Barbero elegido:** recibe la reserva por WhatsApp y la cita aparece sola en su agenda. Al terminar la hora, el panel le pregunta «¿Atendiste esta cita?».
- **Dueño y barberos:** entran a `tuenlace/#panel` con su correo y una clave.

## Paso 1 · Preparar Supabase (una sola vez, 3 minutos)

1. Entra a supabase.com y abre tu proyecto.
2. **SQL Editor › New query**. Pega todo el contenido de `supabase/instalar.sql` y toca **Run**. El resultado debe decir «Success». Esto crea la tabla, los permisos y carga tu configuración, barberos, servicios, productos y recorrido.
3. **Authentication › Sign In / Providers**:
   - Activa **Allow anonymous sign-ins**. Así los clientes reservan sin cuenta.
   - En **Email**, apaga **Confirm email**. Así los barberos entran apenas crean su cuenta. Si lo dejas encendido, cada uno debe abrir el enlace que le llega al correo, y Supabase gratis solo envía unos pocos correos por hora.

## Paso 2 · Subir la página a Netlify

**Opción A, desde el computador (la más rápida)**
1. Descarga `barberia-netlify.zip` y descomprímelo. Queda una carpeta `barberia`.
2. Entra a **app.netlify.com/drop** y arrastra la carpeta `barberia`.
3. Crea tu cuenta gratis para que el sitio no se borre. En **Site configuration › Change site name** ponle un nombre, por ejemplo `thebrothershub`. Tu enlace queda `https://thebrothershub.netlify.app`.

**Opción B, conectado a GitHub (se actualiza solo con cada cambio)**
1. En Netlify: **Add new site › Import an existing project › GitHub** y elige el repositorio `Claude-app`.
2. Rama: `claude/modest-lovelace-ujlukv`. El archivo `netlify.toml` ya le dice a Netlify que publique la carpeta `publicar`.
3. **Deploy**.

## Paso 3 · Activar las cuentas

1. Entra a `tuenlace/#panel` y toca **Crear mi cuenta** con tu correo y una clave.
2. Toca **Soy el dueño: usar esta cuenta como maestra**. Hazlo antes que nadie: la primera cuenta que lo pulse queda como dueña.
3. En **Equipo**, elige con qué barbero atiendes tú («Atiendo como»).
4. En **Barberos**, escribe el WhatsApp y el % de comisión de cada uno. Ahí les llegan sus reservas.
5. En **Equipo › Generar código de acceso › Enviar por WhatsApp**. El barbero abre el enlace, crea su cuenta y escribe el código.
6. En **WhatsApp**, pega tu enlace de Netlify en «Enlace de tu app» y copia el menú de bienvenida en WhatsApp Business.

## Qué protege el servidor

| Quién | Puede leer | Puede cambiar |
|---|---|---|
| Cliente (sin cuenta) | Servicios, barberos, productos, horarios ocupados y **solo sus propias citas** | Sus citas |
| Barbero | Agenda, clientes y reservas | Citas y clientes |
| Cuenta maestra | Todo, incluidas finanzas y equipo | Todo |

Un barbero no puede leer finanzas ni cambiar precios, servicios, diseño o el equipo, aunque lo intente por fuera de la app.

## Bueno saber

- El cliente queda identificado en su celular. Si cambia de teléfono o borra los datos del navegador, vuelve a escribir su nombre y celular; en el panel sigue apareciendo por su número.
- La clave «publishable» de Supabase que va dentro de la página es pública por diseño. La clave secreta (service_role) nunca se pone en la página.
- La versión dentro de Claude (`compartida/`) sigue funcionando para pruebas, con sus propios datos aparte.
- Para regenerar `publicar/index.html` después de cambiar la app: `python3 build_publicar.py`.

## Más adelante

- **Dominio propio** (ej. `thebrothershub.com`, ~US$12 al año): se conecta en Netlify › Domain management.
- **Avisos automáticos sin que el cliente toque «Enviar»**: WhatsApp Business API (Twilio, 360dialog o WATI, pago por conversación) o notificaciones push al celular del barbero.

## Notificaciones push (app cerrada)

Ya instaladas en Supabase:
- Tabla `push_subs` (suscripciones de cada celular del equipo) y `push_sent` (registro para no repetir avisos). SQL en `supabase/push.sql`.
- Función `notificar` (`supabase/functions/notificar/index.ts`), con los secretos `VAPID_PUBLIC` y `VAPID_PRIVATE`.
- Disparador `docs_push`: avisa al barbero y al dueño cuando entra una cita nueva.
- Tarea `notificar-tick` cada 5 minutos: recordatorio antes de cada cita, «¿la atendiste?» al terminar y resumen a las 7 a. m. (hora de Colombia).

Cada barbero activa las notificaciones en su celular: Panel › Alertas › **Activar notificaciones**.
En iPhone primero hay que agregar la app a la pantalla de inicio desde Safari (Compartir › Agregar a pantalla de inicio) y abrirla desde ese ícono.

## Enlace actual: Cloudflare Pages

La app se publica en **https://thebrothershub.pages.dev** (Cloudflare Pages, plan gratis, subida directa).
Netlify (appbarberia2026.netlify.app) quedó con una versión anterior porque se acabaron sus créditos del mes.

Para publicar una actualización: `./publicar_cloudflare.sh` con `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` en el entorno.

## Publicación automática (desde diciembre 2026)

Cloudflare Pages (proyecto `thebrothershub`) está conectado al repositorio de GitHub
`jumparley-design/appbarberia2026`, rama `main`, sin comando de build y con la raíz como salida.

Para actualizar la página: `python3 build_publicar.py`, copiar el contenido de `publicar/`
a la raíz de ese repositorio y hacer push a `main`. Cloudflare publica solo en ~1 minuto en
https://thebrothershub.pages.dev. Ya no hace falta token de Cloudflare ni `publicar_cloudflare.sh`.

Supabase: `supabase/reglas.sql` (citas sin cruces) y la función `notificar` v2 quedaron instalados.

## Pagos en línea (Wompi)

Función `pagos` (verify_jwt desactivado). Secretos en Supabase › Edge Functions › Secrets:
`WOMPI_INTEGRITY` (secreto de integridad) y `WOMPI_EVENTS` (secreto de eventos).
Llave pública en Panel › Reglas › Pago en línea. URL de eventos para configurar en Wompi:
https://fhbsqeekowrmkefaxsuw.supabase.co/functions/v1/pagos
