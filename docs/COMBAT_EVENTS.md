# Eventos de la conexión

1. Abrir la sección inicia GET /salud y espera una respuesta JSON válida. Un servicio frío puede devolver HTML durante el arranque. Reintentar con espera limitada y ofrecer reintento manual. Salir cancela la espera.
2. Abrir wss://HOST/jugar. Primer mensaje `{"n":1,"op":"sesion","d":{"token":"TOKEN_DE_ACCESO"}}`. No incluir tokens en la URL. Cada conexión usa un solo usuario. Enviar alta si yo es null.
3. Cada petición tiene número entero único n. Respuestas `{"n":2,"datos":[],"ahora":1800000000000}` o `{"n":3,"error":"La fase ya se cerró","ahora":1800000000000}`. Un código 401 indica que hay que renovar el acceso.
4. Evento sin n `{"evento":"actualizar","ahora":1800000000000}`. Volver a consultar estado con anterior o a pedir observar. Se envía a interesados tras emparejar, resolver una fase, cerrar por reloj, invitar o cambiar una amistad. Una orden secreta pendiente no genera aviso al rival. La respuesta a quien la envió contiene confirmado. Puede llegar un evento antes de la respuesta.
5. Ping de protocolo cada 20 segundos. Los navegadores responden automáticamente. Consultar estado periódicamente para actualizar la presencia, considerada activa durante 40 segundos. Reconectar con sesion y estado, sin reenviar órdenes. Los plazos siguen corriendo. La cola pública descarta ausentes y las salas caducan a los 10 minutos.

6. `estado.linea` trae `{yo,total,jugadores:[{nombre,avatar,estado,liga}],ocultos}`. estado es libre, buscando o jugando. ocultos cuenta a quien tiene Combates abierto sin haberse puesto en línea. Vive en la memoria del servidor: la página repite `linea` al reconectar si quedó activado. A quien está en línea y libre lo puede retar cualquiera con `entrar` en modo privado e `invitado`. A los amigos, siempre.

## Decisiones

- seleccion → turno. Enviar cuatro índices distintos de 0 a 5, en orden. Ejemplo `{"n":9,"op":"orden","d":{"id":"UUID","version":1,"orden":[2,0,4,3]}}`.
- turno → turno, relevo, entre o fin. Dos posiciones. Ejemplo `[{"mov":0,"obj":1,"forma":true},{"cambio":3}]`. mov es índice de movimiento, obj es puesto 0 o 1 del lado correspondiente. Con `aliado:true`, un movimiento de un solo objetivo va al compañero. `mega:true` megaevoluciona. cambio usa el índice de la ficha entre las seis. Un hueco sin acción lleva null.
- relevo → turno. Enviar por ejemplo `[null,{"cambio":5}]`. Los lados sin necesidad de relevo esperan automáticamente.
- Anular con la misma version y `orden:null` mientras la fase siga abierta. La versión cambia al resolver. El servidor rechaza mensajes atrasados, acciones incompletas y reservas duplicadas.
- entre → seleccion tras cinco segundos. fin es definitivo. Se gana al alcanzar dos victorias en BO3 o al liderar tras la última partida. Una rendición cierra la serie. Al agotar el turno pierde quien no confirmó, con empate si faltan ambos. Al agotar la partida cuentan supervivientes y después proporción de PS. El reloj se revisa también al recibir una orden.

## Pasos del turno

Cada vista lleva `antes` y `pasos`. La página parte de `antes`, reproduce los pasos en orden y termina en lo mismo que dice el motor. Nunca deduce la animación del texto.

- Todos los pasos llevan `k` (qué pasa) y `t` (frase, vacía si el cambio es silencioso). En `t` los Pokémon van como `⟦lado.índice⟧`: así dos iguales no se confunden.
- Si se refiere a un Pokémon en el campo lleva `l` (lado), `p` (puesto) e `i` (índice en su equipo).
- `usa` anuncia el movimiento con `mov`, `tipo`, `clase` y `obj` (objetivos `[lado,puesto]`). `daño`, `sustituto` y `fallo` llevan en `a` quién ataca. `daño` lleva también `vida`, `crit` y `ef`. `golpes` cierra un movimiento múltiple.
- `herido` es la vida que se pierde sin ser un golpe (estado, clima, retroceso, coste) y `cura`, la que se recupera. `cae` deja el puesto vacío.
- `entra`, `revela`, `forma` y `permuta` cambian quién se ve; el aspecto va en `x`.
- `mod`, `modTodos`, `sufre`, `sana`, `sanaTodos`, `efecto`, `prepara`, `para`, `falla`, `inmune`, `resiste`, `protege` y `activa` cubren cambios, estados, habilidades y objetos. `vol` viene cuando cambian los efectos activos.
- `clima`, `terreno`, `espacio` y `lado` avisan al empezar y al acabar con su valor nuevo (null al acabar). `sigue` actualiza los turnos del clima.
- `turno` abre la lista y `final` la cierra. Una rendición o un tiempo agotado solo trae `final`.
- Los PS exactos solo van en los pasos del lado propio.
- Las repeticiones guardadas antes de este cambio no tienen `pasos`: la página los deduce del `log`.
