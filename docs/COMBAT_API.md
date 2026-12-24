# Contrato de Combates

Solo el navegador se comunica con Supabase Auth y Render. PostgreSQL es privado. Para instalarlo consulta [despliegue](COMBAT_DESPLIEGUE.md).

## HTTP

- GET /salud en Render despierta el proceso y devuelve `{"listo":true,"supabase":"https://ejemplo.supabase.co","publica":"sb_publishable_ejemplo"}`. Solo se sirve una vez preparada la base.
- GET /repeticion?id=UUID devuelve `{liga,modo,jugadores:[{nombre,avatar}],pasos}` de una serie terminada, sin cuenta. Es lo que abre el enlace compartido `#combates?rep=UUID`. `pasos` son las vistas de quien mira (`yo` −1): nada que no se viera en el combate. 404 si no existe o sigue en juego, 429 si se piden demasiadas. Solo responde a la web. Las últimas 20 se guardan en memoria.
- GET /equipo-showdown?id=123&clave=abc devuelve `{"team":"equipo comprimido o null","title":"nombre"}` de un enlace psim.us/t/123-abc. Solo responde a la web (origen permitido). No guarda nada. Existe porque Showdown no permite leer sus equipos desde otra web.
- Supabase recibe POST /auth/v1/signup y POST /auth/v1/token?grant_type=password con `{email,password}`. Si el alta devuelve un usuario sin sesión se requiere confirmar el correo y entrar. El acceso devuelve `access_token,refresh_token,expires_in`. Renovación mediante POST /auth/v1/token?grant_type=refresh_token con refresh_token. POST /auth/v1/logout?scope=local cierra la sesión. Todas usan la cabecera apikey con la clave publicable. El cierre y GET /auth/v1/user incluyen Authorization Bearer. Render usa este último para verificar el token y el correo.

## WebSocket /jugar

[Mensajes y reconexión](COMBAT_EVENTS.md) · [Tipos](COMBAT_DATA.md). Enviar `{"n":1,"op":"estado","d":{}}`. Cada fila indica operación, cuerpo d y resultado datos. Los parámetros con ? son opcionales.

| Operación | Parámetros | Resultado |
| --- | --- | --- |
| sesion | token de acceso | yo (null si necesita alta) y catalogo |
| alta | nombre, avatar | yo y catalogo |
| avatar | avatar | usuario público |
| perfil | nombre? | usuario, victorias, derrotas, empates, porcentaje, ligas (BO1), ligas3 (BO3) e historial de las 50 últimas series, con bo y marcador |
| amigos | vacío | usuarios con estado recibida, enviada o amigos |
| amistad | nombre, quitar? | solicita, acepta una recibida o elimina con quitar=true. Devuelve amigos |
| equipos | vacío | lista de equipos propios con id, nombre y datos |
| generar | vacío | seis fichas |
| validar | datos | seis fichas normalizadas |
| guardar | id?, nombre, datos | id y equipos. Sin id crea |
| duplicar | id | id y equipos |
| eliminar | id | lista restante |
| entrar | modo, liga, hoja, bo, equipo? (id), invitado?, seleccion?, turno?, duracion?, guiado?, revancha? | estado. `guiado:true` con modo ia abre el combate guiado. `revancha` (id de una partida propia terminada contra la IA) repite el equipo aleatorio |
| entrar | codigo, equipo? | estado. Hereda las reglas del anfitrión |
| cancelarSala | vacío | estado |
| linea | activo (booleano) | estado. Pone o quita a esa persona de la lista de jugadores en línea, en todas sus pestañas |
| rechazar | codigo | estado. Rechaza una invitación recibida y cierra esa sala |
| estado | anterior? (UUID de serie que acaba de cerrarse) | yo, combate o null, sala o null, invitaciones y solicitudes |
| orden | id, version, orden | estado |
| rendir | id | estado con resultado de toda la serie |
| ranking | liga, bo? (1 o 3; por defecto 1), mes? (AAAA-MM) | liga, bo, mes, top, yo, temporadas. Ocho tablas: cada modo a BO1 y a BO3 |
| directos | vacío | lista de {id,liga,a,b} de salas públicas en juego |
| observar | id de combate | vista pública y suscripción a cambios |
| repeticion | id de combate cerrado | jugadores, pasos (vistas públicas ordenadas) |

`liga` es el modo de combate y `modo` es contra quién se juega:

| liga | Nombre en la página | Equipo |
| --- | --- | --- |
| personalizado | Clasificatorio | Uno guardado |
| aleatorio | Aleatorio | Lo da el servidor. `equipo` se ignora |
| tipo | Un solo tipo | Uno guardado. Los seis comparten un tipo, antes de megaevolucionar |
| megas | Solo Megas | Uno guardado. Las seis especies pueden megaevolucionar |

`bo` es 1 o 3 en todos los modos y contra cualquiera. Con `modo: clasificatorio` (por puntos) y `bo: 3` la hoja es siempre OTS, se pida lo que se pida: así hay una sola cola de BO3 por modo. BO1 y BO3 nunca se cruzan. Si la base aún no tiene la migración 003, el BO3 por puntos se rechaza con un aviso. El servidor comprueba el equipo al entrar y, si no vale, responde qué Pokémon falla y no crea la sala. Cada liga tiene su cola: nunca se cruzan.

Ejemplo de cola por puntos con equipos generados

```json
{"n":8,"op":"entrar","d":{"modo":"clasificatorio","liga":"aleatorio","hoja":"CTS","bo":1}}
```

Ejemplo de acceso antes de buscar partida

```json
{"n":7,"ahora":1800000000000,"datos":{"yo":{"nombre":"Rio","avatar":"🦉","conectado":true},"sala":null,"combate":null,"invitaciones":[],"solicitudes":0}}
```
