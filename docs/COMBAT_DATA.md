# Datos y reglas

El catálogo de combates sale de los datos reales de Pokémon Champions de la página (`juego/datos.json`, la tabla de tipos de `juego/calc.js` y las naturalezas de `app.js`). `node scripts/combates-juego.mjs` genera `combates/juego.json`, que [catalogo.mjs](../combates/catalogo.mjs) carga y envía con sesion. Contiene criaturas (tipos, estadísticas base, habilidades y movimientos que aprende, como índices), movimientos, objetos, habilidades, tabla de tipos, naturalezas, tipos y avatares (nombres de entrenador de Pokémon Showdown; la imagen es `sprites/trainers/<nombre>.png`). No inventa nada: lo que el simulador aún no aplica lleva `pendiente` (movimientos y especies que no se pueden usar) o `extra` (efecto adicional que no se aplica) y la interfaz lo marca como «pendiente». No usa los equipos de Muse. Las imágenes son las de `juego/imagenes.js`. Los conjuntos se importan y exportan como un array JSON de seis fichas como esta

```json
{"nombre":"Garchomp","objeto":"Banda Aguante","habilidad":"Piel Tosca","naturaleza":"Alegre","forma":"Dragón","puntos":[2,32,0,0,0,32],"movs":["Pulso Dragón","Terremoto","Roca Afilada","Protección"]}
```

- Nivel 50. Orden de vectores PS, ataque, defensa, ataque especial, defensa especial y velocidad. Puntos como en Champions: 0–32 por estadística y 66 en total. PS = base + puntos + 75; el resto = (base + puntos + 20) × naturaleza. La naturaleza señala índice aumentado y disminuido. Seis especies y objetos distintos. Cuatro movimientos que la especie aprende, distintos y no pendientes, con al menos un ataque. `forma` es el tipo de la transformación.
- Modos clasificatorio, amistoso, privado e ia. Ligas (modos de combate) personalizado, aleatorio, tipo y megas: `MODOS` y `fallosModo` en catalogo.mjs. La página repite la comprobación en combates-modos.js para avisar antes; `modos.test.mjs` compara las dos. Dos formas de la misma especie no pueden ir juntas. Formatos bo 1 o 3 y hoja OTS o CTS. Segundos de seleccion y turno entre 10 y 300, duracion por partida entre 60 y 3600. Clasificatorio fija 90, 60 y 1200 y activa transformacion. Una transformación por lado y partida cambia el tipo y aumenta la bonificación del mismo tipo. Las colas requieren las mismas reglas. Margen inicial de 100 Elo más 50 cada 15 segundos.
- Una vista contiene yo (0, 1 o −1), lados, reglas, fase, version, partida, turno, limite, fin (milisegundos UTC), marcador, clima, terreno, log y confirmado. Al terminar incluye ganador (lado o null) y motivo. En directo también id, jugadores, modo y liga.
- Cada lado muestra campo con dos índices o null, usada y equipo de seis. Cada Pokémon muestra `tipos` (uno o dos). Solo el propio contiene elegidos, banco, faltan, puntos, objUsado y bloqueados (movimientos que no puede usar este turno). La vista lleva también espacio (Espacio Raro) y cada lado sus condiciones (`cond`: viento, reflejo, pantalla). Vida pública en porcentaje redondeado hacia arriba al entrar en campo. OTS comparte movs, objeto, habilidad y forma. CTS solo muestra especie y tipo base, después revela lo usado. Los registros de texto no incluyen daños exactos. El espectador recibe la misma información pública para ambos lados. En privado el UUID de espectador funciona como enlace compartible distinto del código para jugar.
- `ayudas` (solo en los propios que van a actuar) trae por movimiento `pp`, `max`, `porque` (motivo si está bloqueado), `tipo` real y `ef`, una entrada por puesto rival con `x` (multiplicador) y `por` (habilidad que lo hace inmune). Sale del motor, pero solo con lo que el jugador ya ve: en hoja cerrada no delata una habilidad sin revelar. `mega` repite `tipo` y `ef` si megaevolucionar los cambia.
- En una serie se usan los mismos seis en todas las partidas y los cuatro se eligen antes de cada una. `partidas` trae las ya jugadas: `{n,ganador,motivo,turnos}`. Entre dos hay 10 segundos de descanso (`fase: entre`).
- Rendirse cierra la serie. A quien se le acaba el tiempo estando conectado pierde esa partida; si no está conectado (40 segundos sin señales) pierde la serie, con motivo `Abandono`. Contra la IA no se mira la conexión.
- `elo` (solo al terminar un combate por puntos) trae `{antes:[a,b],cambio:[a,b]}`. Se guarda con la partida al puntuar.
- `reglas.guiado` marca el combate guiado: equipos fijos (`GUIADO` en catalogo.mjs), sin prisa y con consejos en pantalla.
- Los avatares guardados como emoji se enseñan con un entrenador fijo (`avatarDe`). En la base no se cambian.
- `puestos` dice quién ocupa cada sitio y cómo se ve (`i`, especie, especieId, tipos, altura, sexo (`M`, `F` o vacío), vida, estado, mod, vol, transformado, mega y, solo en el lado propio, ps). Con Ilusión el rival ve el disfraz. `vol` son los efectos activos (sustituto, confuso, mofa, oculto…).
- `antes` es la foto pública del campo justo antes de resolver (clima, terreno, espacio y por lado campo, cond, puestos y vidas) o null. `pasos` es la lista ordenada de lo que pasó. Aplicar los pasos a `antes` da la vista final. `log` sigue siendo el resumen en frases. Ver COMBAT_EVENTS.md.
- Las partidas clasificatorias puntúan al cerrar la serie con Elo inicial 1000 y K=32, una vez por serie. El Top 100 solo incluye participantes. Medallas según puesto, por liga y mes UTC de inicio. El perfil agrega también amistosos, privados e IA. La IA nunca se clasifica.

## Persistencia

[001.sql](../combates/001.sql) crea el esquema privado arena. usuarios referencia auth.users. equipos conserva fichas y miembros enlaza a criaturas, objetos, habilidades y tecnicas con movimientos. amistades guarda solicitudes y aceptaciones. salas guarda búsquedas incluso privadas. activos limita cada cuenta a una serie. combates conserva estado interno y resultado. turnos y repeticiones contienen la secuencia pública. temporadas y clasificaciones se relacionan por mes, liga y usuario. Nunca servir el contenido interno de combates. Las migraciones posteriores deben añadir una versión sin sustituir el esquema.

[003.sql](../combates/003.sql) da al BO3 su clasificación. En `clasificaciones`, el BO3 de cada modo es otra `liga` (`personalizado_bo3`, `aleatorio_bo3`, `tipo_bo3`, `megas_bo3`) con la misma clave. No mueve filas: el Elo anterior es BO1. El servidor anterior sigue funcionando con ella puesta. `combates` y `salas` guardan el modo sin `_bo3`, y el número de partidas en sus reglas. Si se repite 002 con filas de BO3 ya creadas, se cancela entera y no cambia nada.

[002.sql](../combates/002.sql) añade los modos. No mueve ni borra filas: el Elo que ya había estaba en personalizado, que es Clasificatorio. Limita `liga` a los cuatro valores y añade el índice del Top 100. En Supabase el servidor entra con el usuario `ec_combates`, que no es dueño de las tablas: si una migración crea tablas o activa seguridad por filas, hay que darle permiso a ese usuario o el servidor se queda fuera.

## Motor y regulación

El motor es Pokémon Showdown con la regulación M-D (`gen9championsvgc2026regmd`). La versión de npm (0.11.11) termina en M-B, así que `combates/showdown-md/` guarda el simulador oficial compilado desde un commit fijo (ver su LEEME.md). Se genera con `scripts/simulador-md.mjs`. Las partidas nuevas llevan `sd.formato`; las que se empezaron antes no lo tienen y se terminan con el simulador de npm, para que al rehacerlas no cambie lo ya jugado. Cuando no quede ninguna y npm publique M-D, se puede quitar la carpeta o la dependencia que sobre.

`node scripts/paridad.mjs` compara la calculadora de la página con ese mismo simulador. `combates/reglas.test.mjs` comprueba reglas concretas con daños calculados aparte.

## Niveles de la IA

- Fácil busca el golpe que más quita. Medio mira el turno entero y Difícil cuenta con tus respuestas y se cambia (`ia.mjs`). Campeón calcula cada golpe con el motor de Showdown y decide con `jugada.js`, el mismo cerebro que el panel de OBS (`campeon.mjs`).
- Campeón no ve tu orden, tus puntos ni, con hoja cerrada, lo que no has enseñado. Lo supone con `sets.json`, que se genera con `node scripts/combates-sets.mjs` cuando cambian los sets de `datos/sets.js`.
- `node scripts/ia-niveles.mjs --a campeon --b dificil` enfrenta dos niveles. El 22-12-2026, Campeón ganaba el 64 % a Difícil (402 de 630) y el 81 % a Fácil (65 de 80).
- El daño estimado y quién va antes son solo del panel de OBS (`panel.js`). Combates no los enseña ni los envía.

## Idiomas de Combates

- Los textos están en `juego/combates-<idioma>.json`. Dentro de `#arena` mandan sobre el diccionario general. Los nombres y descripciones salen de `juego/nombres-<idioma>.json`.
- En el código, `T` con una plantilla traduce una frase con huecos y `nom(clase, nombre)` da el nombre. Un texto suelto se traduce solo si está en el diccionario.
- Lo que lleva `data-nt` queda como está: apodos, nombres de equipos y lo que ya se pinta traducido, como la narración.
- La narración llega del servidor en español. `combates-narra.js` reconoce cada frase por su patrón (`FRASES`) y la traduce al pintarla, también en repeticiones antiguas. Una frase nueva en `motor.mjs` necesita su patrón: `combates/narra.test.mjs` avisa si falta.
- `node combates/navegador-idiomas.mjs` juega en los ocho idiomas y busca restos de español, cortes y desbordes.
