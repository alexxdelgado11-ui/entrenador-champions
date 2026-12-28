# Conectar Combates a Entrenador Champions

La página sigue en GitHub Pages. Render ejecuta un solo servidor de Node.js con WebSockets. Supabase guarda las partidas en PostgreSQL y gestiona las cuentas. El servidor no usa disco persistente. El código local viene sin URL de Render, por lo que nadie puede registrarse hasta conectarlo.

## Salas con código, sin cuenta (lo que se abre primero)

Mientras `COMBATES_PUBLICO` sea `false`, nadie necesita cuenta: se juega contra la máquina o con un amigo con un código o un enlace. Todo eso vive en la memoria del servidor ([salas.mjs](../combates/salas.mjs)) y no usa la base de datos, así que funciona aunque Supabase esté parado. Las cuentas, los puntos y la búsqueda de rival siguen en [servicio.mjs](../combates/servicio.mjs) para cuando se abran.

- **Reinicios:** cada página guarda una copia cifrada de su sala. Si Render reinicia, al volver a conectarse el combate sigue por el mismo turno. La llave sale de `DATABASE_URL`: si se cambia la contraseña de la base, los combates que estuvieran a medias se cortan y se avisa.
- **Reglas de tiempo:** 45 s por turno (después se elige solo), 10 minutos por jugador y 2 minutos de espera a quien se desconecta. El reloj de cada turno no empieza hasta que los dos lo han visto. Están en `TIEMPOS`.
- **Topes:** salen solos de la CPU y la memoria del servidor (`ajustaTopes`). Al cambiar de plan en Render no hay que tocar nada. Con el de 7 $ son 339 combates a la vez. Amigos y máquina comparten el sitio: los amigos pueden llenarlo entero y la máquina deja siempre libre entre una y tres décimas partes (`reserva`), según cuánta gente juegue con amigos. Si se llena, se quitan primero los combates acabados y los que alguien dejó a medias contra la máquina (al volver, siguen con su copia).
- **Máquina:** un solo nivel, el intermedio (lo pidió Alex el 28-12-2026 para que quepa más gente). Medido: 400 a la vez responden en 14 ms.
- **Plan de Render:** se cambia a mano en el panel del servicio, en Compute → Edit → 0,5 CPU y 512 MB (7 $ al mes) → Save → Update compute. `render.yaml` no lleva el plan para no pisar esa elección. Al crear el servicio de cero hay que elegirlo.
- **Versiones:** si cambia lo que se dicen la página y el servidor, sube `PROTOCOLO` en `salas.mjs` y en `combates.js` a la vez. A quien tenga la página vieja se le pide recargar.
- **Estado:** [estado-combates.html](https://entrenadorchampions.com/estado-combates.html) dice en palabras normales cómo va y cuál fue el último fallo.
- **Varias direcciones:** `FRONTEND_ORIGIN` admite varias separadas por comas. Si la web cambia de dominio, pon la vieja y la nueva **antes** de cambiarlo.
- **Abierto al público** con `COMBATES_CERRADOS = false`. Para cerrarlo deprisa: ponlo en `true` y sube el `?v=` de ese archivo en index.html.
- **Prueba privada:** con `COMBATES_CERRADOS = true`, solo entra quien abre la página con `?prueba=CLAVE`. En [combates-config.js](../combates-config.js) está la huella, nunca la clave.
- **Pruebas:** `node --test combates/salas.test.mjs combates/vivo.test.mjs` y, con navegador, `node combates/navegador-salas.mjs` (cortes, recargas, dos pestañas, reinicios…). Cuánta gente aguanta: `node combates/carga.mjs cpu=0.06 parejas=50`.

## Antes de activar nada

- [Render Free](https://render.com/docs/free) ofrece 750 horas mensuales por espacio de trabajo, compartidas entre servicios gratuitos. Tras 15 minutos sin tráfico entrante puede suspenderse. El arranque suele tardar alrededor de un minuto. Cada visita a Combates hace GET /salud. Si tarda, la pantalla muestra el tiempo de espera, reintenta automáticamente y tras unos 100 segundos ofrece reintento manual. Las demás secciones no despiertan Render. Los reinicios pueden interrumpir partidas y el reloj sigue corriendo.
- [Supabase Free](https://supabase.com/pricing) incluye hasta dos proyectos activos, 500 MB de base de datos por proyecto, 5 GB de tráfico saliente y 50 000 usuarios activos mensuales. Puede pausar proyectos tras una semana sin uso. No incluye copias automáticas. Render no puede reactivar un proyecto pausado de Supabase. Revisa el almacenamiento y el tráfico, en especial las repeticiones. No hay borrado automático del historial.
- El [correo integrado de Supabase](https://supabase.com/docs/guides/auth/auth-smtp) está limitado al equipo del proyecto y a muy pocos mensajes. Para abrir el registro a otras personas configura un proveedor SMTP propio en Authentication → SMTP Settings. Comprueba los límites gratuitos del proveedor y del dominio. No necesitas contratar nada para ejecutar las pruebas locales.
- Para ensayar con dos personas usa dos buzones de miembros ya autorizados o configura SMTP. Conserva la confirmación de correo. Si un panel exige pagar, contratar o cambiar de plan, detente y revisa el coste antes de aceptar. No hay servicios de pago configurados en este repositorio.

## 1. Preparar GitHub y Supabase

1. Revisa la rama `combates/online`. Cuando quieras conectarla, sube esa rama al repositorio de Entrenador Champions y abre una solicitud de cambios hacia main. Mantén el origen de Pages actual. Puedes probar Render contra la rama antes de integrar los cambios.
2. En [Supabase](https://supabase.com/dashboard) elige una organización Free y crea un proyecto separado, en una región próxima al servidor. Guarda la contraseña PostgreSQL en un gestor privado.
3. En SQL Editor → New query, pega el contenido completo de [combates/001.sql](../combates/001.sql) y pulsa Run. Crea el esquema arena dentro de una transacción. No publiques arena en Data API. La migración no necesita datos ni cambios en Usuarios de la página antigua. Comprueba que `select id from arena.versiones;` devuelve 1.
4. En Authentication → Providers deja habilitado Email con confirmación. En [URL Configuration](https://supabase.com/docs/guides/auth/redirect-urls), escribe como Site URL `https://entrenadorchampions.com/`. Añade a Redirect URLs `https://entrenadorchampions.com/?confirmado=1`. Usa la plantilla de confirmación estándar. Tras confirmar vuelve a Combates e inicia sesión.
5. En Connect y Settings → [API Keys](https://supabase.com/docs/guides/api/api-keys) localiza la Project URL y la clave **Publishable** que comienza por `sb_publishable_`. No uses secret ni service_role.
6. En Connect → [Session pooler](https://supabase.com/docs/guides/database/connecting-to-postgres) copia la URI de PostgreSQL del puerto 5432, compatible con IPv4. Sustituye el marcador de contraseña por su valor codificado para URL (por ejemplo, @ se escribe %40). Elimina los parámetros después de ? si aparecen. No escribas la URI en GitHub, Pages, el chat ni el frontend.

### Contraseña olvidada

«He olvidado mi contraseña» usa el enlace de recuperación de Supabase y vuelve a `https://entrenadorchampions.com/?confirmado=1`, que tiene que estar en Redirect URLs. Sin SMTP propio, Supabase solo manda ese correo a los miembros del proyecto, dos por hora y en inglés. Con SMTP llega a todo el mundo y se puede traducir en Authentication → Emails.

### Migraciones

Después de 001 pega y ejecuta igual [combates/002.sql](../combates/002.sql) (modos y un Top 100 por modo). Va en una transacción, no borra nada y se puede repetir. Aplícala **antes** de desplegar el servidor que la necesita. `select id from arena.versiones;` debe devolver 1 y 2.

Con [combates/003.sql](../combates/003.sql) (clasificación de BO3) da igual el orden: el servidor anterior funciona con ella puesta y el nuevo, sin ella, solo deja sin abrir el BO3 por puntos. Se activa sola en cuanto la base devuelve también el 3. No hay que reiniciar Render.

## 2. Crear el servidor gratuito en Render

1. En [Render](https://dashboard.render.com/) elige New → Blueprint y conecta únicamente el repositorio de la web. Selecciona la rama que contiene [render.yaml](../render.yaml). Confirma que solo va a crear **un Web Service Free**, sin disco y sin base de datos de Render. Puedes usar New → Web Service manualmente si lo prefieres.
2. En creación manual elige Node, región próxima a Supabase, directorio raíz `combates`, compilación `npm ci --omit=dev`, inicio `npm start` y health check `/salud`. Elige Free. No configures tareas periódicas para mantenerlo despierto. Consulta el [formato Blueprint](https://render.com/docs/blueprint-spec) y [WebSockets de Render](https://render.com/docs/websocket).
3. Completa estas variables en Environment de Render. El Blueprint pide las tres primeras. Los ejemplos sin secretos están en [.env.example](../combates/.env.example).

| Variable | Qué poner |
| --- | --- |
| DATABASE_URL | URI privada del Session pooler |
| SUPABASE_URL | URL HTTPS del proyecto sin /auth/v1 |
| SUPABASE_PUBLISHABLE_KEY | Clave publicable del mismo proyecto |
| FRONTEND_ORIGIN | `https://entrenadorchampions.com` sin barra final ni ruta. Si cambia el dominio de la página (archivo CNAME), cámbialo también en Render y redespliega: si no coincide, Combates se queda en «Despertando el servidor…» |
| NODE_VERSION | 24 |
| PORT | Lo proporciona Render |
| PG_CA | Opcional, certificado raíz de la base en PEM si la conexión TLS lo requiere. Admite saltos de línea o la secuencia literal barra inversa y n |

4. Despliega y espera a que el estado pase a Live. Copia la URL HTTPS exacta que Render asigne, sin la barra final. Abre esa URL seguida de `/salud`. Debe responder con listo en true, la URL de Supabase y la clave publicable. Nunca debería aparecer DATABASE_URL. Si falla revisa los registros de Render, el estado del proyecto Supabase, el certificado y el puerto. No desactives la verificación TLS.

## 3. Conectar Pages

1. En [combates-config.js](../combates-config.js) sustituye la cadena vacía por la URL HTTPS que has copiado. Por ejemplo, si el dominio de Render fuese mi-servidor.onrender.com, la línea quedaría así

   ```js
   window.SERVIDOR_COMBATES = 'https://mi-servidor.onrender.com'
   ```

2. Integra los cambios revisados en main, incluida esa URL pública. Si creaste Render desde la rama, selecciona ahora main en Render. Espera al despliegue habitual de Pages. No cambies el dominio ni el origen de publicación. Al cambiar la URL en el futuro aumenta el parámetro v de combates-config.js en index.html para renovar la caché.
3. En [Más → Combates](https://entrenadorchampions.com/#combates) prueba al menos un móvil y un ordenador. Abre otra sesión en una ventana privada. Crea dos cuentas, confirma los correos, inicia sesión y elige nombres distintos. Prueba primero en un proyecto de ensayo para no añadir resultados de prueba a la clasificación pública.
4. Con ambos elige el modo Aleatorio y Rival por puntos. Confirma cuatro en orden. Comprueba que puedes cancelar antes del rival, que solo ves lo revelado y que al recargar vuelves a la partida. Termina la partida. Tras una victoria sin empate entre dos perfiles iniciales deben aparecer 1016 y 984 puntos, y una repetición en Perfil.
5. Crea un equipo personalizado en cada sesión. Prueba también una sala por código BO3 abierta y observa desde un tercer perfil. Verifica que el amistoso no cambia el Elo. Revisa Inicio, Equipo, Partidas, Daño y la práctica anterior.
6. Para comprobar un arranque en frío, cierra las pestañas de Combates, espera a que Render indique suspensión y vuelve a entrar. No hay llamadas desde Inicio. Si el primer intento tarda más de 100 segundos usa Reintentar.

## Pruebas y diagnóstico local

Con Node 24, npm y Edge instalados, desde la raíz de la rama

```powershell
npm ci --prefix combates
npm --prefix combates test
npm --prefix combates run test:ui   # con otro navegador: CHROMIUM=ruta
node --test scripts/turnos.test.mjs
```

Estas pruebas ejecutan el motor, WebSockets y PostgreSQL en memoria (PGlite) con identidades desechables. No conectan con cuentas ni servicios reales. Para probar el servidor contra tu propio proyecto de ensayo, crea un archivo privado combates/.env a partir del ejemplo, configura FRONTEND_ORIGIN para el origen local y ejecuta `node --env-file=combates/.env combates/servidor.mjs`. Sirve únicamente los archivos públicos del frontend desde ese origen. Nunca expongas la carpeta con .env como directorio web. Usa temporalmente `http://127.0.0.1:10000` como URL de Combates para pruebas locales y registra la redirección de prueba en Supabase.

La sesión se conserva en sessionStorage por pestaña. Los cambios de turno y resultados se guardan en PostgreSQL. Un reinicio conserva la partida pero no pausa los temporizadores. Usa una instancia de Render, pues las notificaciones WebSocket se distribuyen en un solo proceso. Antes de abrirlo a un público grande revisa capacidad, moderación, copias, cuotas y medidas contra cuentas múltiples. No se han realizado pruebas de carga ni una auditoría de seguridad.
