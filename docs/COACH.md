# Partidas y Coach IA

Todo se calcula y se guarda en el navegador. No hay servidor, cuentas ni claves, y no se envía nada a ninguna IA.

## Auditoría previa (22 de diciembre de 2026)

**Qué captura el lector.** OBS da una foto cada 0,6-1,5 s, Windows lee los textos y `panel.js` los interpreta. Al acabar, `acabaReg()` manda un registro `v:1` al lector local, que conserva los 60 últimos. La web los recoge por enlace, por QR o leyendo una grabación (`movil.js`).

| Campo | Qué es | Observado o estimado |
|---|---|---|
| `id`, `ts`, `dur`, `res`, `ret`, `reg`, `eq`, `vi` | Identificador, inicio, segundos, resultado, retirada, regulación de la web, nombre del equipo reconocido, viene de vídeo | Observado. `reg` es la de la página ese día |
| `yo[0-5]` | Mi set. `rl`: movimientos reales. `pt`: naturaleza y puntos reales. `dp`: los PS no cuadran. `v`: movimientos vistos | Sale del equipo guardado; lo que falta se rellena con lo más usado |
| `riv[0-5]` | Si no salió, solo la especie. Si salió, el set más usado ajustado al daño. `v`: vistos. `ic`: objeto visto. `ob`: golpes medidos | Solo `v`, `ic` y la especie son observados |
| `ev` | `m` movimiento (`d` vida antes y después, `x` protegido/fallado/inmune, `f` falló, `c` crítico), `k` cae, `e` entra, `g` mega, `h` vida sin golpe, `b` subida, `s` estado, `o` objeto, `a` habilidad, `c` clima o campo, `r` retrocede | Observado. Un 1 al final de `d` indica autor dudoso |
| `tu` | Foto al empezar cada turno: en el campo, vida (0-100 %), subidas, estados, megas, clima, campo, Viento Afín, Espacio Raro y pantallas | Observado |

Los Pokémon son 0-5 (míos) y 10-15 (rival).

**Cómo se calculaba.** `analizaPartida()` reconstruye cada turno, deduce ataques no leídos, puntúa la ventaja y usa la calculadora. Trabaja con todo lo visto en la partida, también lo de turnos posteriores. `balanceEquipos()` juntaba las partidas del panel con `ec-fights` y quitaba las copias por identificador.

**Problemas encontrados**

1. Límite de 80 registros. Al caerse uno, solo quedaba su copia corta en `ec-fights`. La migración rescata esas copias.
2. Si `localStorage` se llenaba, el fallo se ignoraba y se perdían datos sin aviso.
3. «Contar el combate a la IA» creaba un combate sin enlazar y se contaba dos veces.
4. En el ordenador del lector, una partida borrada volvía al sincronizar.
5. El registro no guardaba qué era supuesto en mi set, si la habilidad rival se vio ni los cortes de lectura. Ahora sí: `du`, `ac` y `cg`.
6. No había versiones de equipo, modalidad, tipo de partida ni correcciones.

No hay service worker: la página usa `?v=` en cada archivo.

## Archivos

| Archivo | Qué hace |
|---|---|
| `coach-modelo.js` | Procedencia, correcciones, calidad, resumen, duplicados, estrategias y versiones. Sin pantalla ni almacén |
| `storage-partidas.js` | `Almacen`: IndexedDB, reserva en localStorage, migración, búsquedas, versiones y copias |
| `partidas.js` | Comprueba lo que llega (`sana`), enlaces, QR, lista y ficha |
| `tablero.js` | Sesiones, balance, partidas destacadas y la fila que comparten la lista y las ventanas |
| `coach-stats.js` | Estadísticas |
| `coach-insights.js` | Patrones por reglas |
| `coach-decisiones.js` | Opciones mejores con la calculadora |
| `coach-export.js`, `coach-prompts.js` | Archivo para la IA, Markdown y 20 prompts |
| `coach-datos.js` | Funciones de datos, preparadas para MCP |
| `coach-ui.js`, `coach.css` | Pantallas |

`coach-modelo` y `storage-partidas` cargan con la página, pero la base no se abre hasta entrar en Partidas o cambiar un equipo. Los demás `coach-*.js` se cargan la primera vez que se abre una de sus pantallas o una partida. El panel de OBS no abre la base ni carga el Coach.

Si cambias un archivo `coach-*.js` diferido, sube el `?v=` de `cargaCoach` en `app.js`. Los demás, en `index.html`.

## Base de datos

IndexedDB `entrenador-champions`, versión 1.

| Tienda | Clave | Índices | Contenido |
|---|---|---|---|
| `partidas` | `id` | | Ficha entera: `p` (registro original), `ap` (apuntada a mano), `corr`, `alias`, `equipo`, `ver`, `verO`, `ori`, `nota`, `mal`. Los sucesos van dentro de `p.ev` |
| `resumenes` | `id` | `ts`, `cal`, `hu`, `alias` (múltiple) y `[campo, ts]` para `reg`, `equipo`, `ver`, `res`, `ori`, `modo` | Lo que necesitan listas y estadísticas |
| `analisis` | `id` | | Resultado del análisis individual, para no repetirlo |
| `equipos` | `id` | | Nombre y qué versión estuvo en vigor desde cuándo |
| `versiones` | `id` | `equipo`, `hu` | Configuración completa, que no se modifica |
| `informes`, `objetivos` | `id` | `ts` | |
| `dudas` | `id` | | Posibles repetidas y las marcadas como distintas |
| `borradas` | `id` | | Lo borrado, para que la sincronización no lo devuelva |
| `ajustes` | `k` | | Filtros, calidad y patrones, tramos de temporada y estado de la migración |
| `respaldo` | `k` | | Copia literal del guardado anterior |

- La lista lee páginas de resúmenes con un cursor. Las estadísticas leen los resúmenes, nunca los registros enteros.
- Para cambiar el esquema: sube `VERSION`, añade un paso en `sube()` y no toques los anteriores. Si cambia lo que calcula `resume()`, sube `RV` en `coach-modelo.js` y los resúmenes se rehacen solos.
- Otra pestaña con versión nueva cierra la conexión de la antigua. Los cambios se avisan con `BroadcastChannel`.
- Sin IndexedDB se usa una reserva con el mismo código, guardada en `ec-almacen` (unos 5 MB), con aviso en pantalla.

## Migración

1. Copia literal de `ec-partidas` y `ec-fights` en `respaldo`.
2. Las partidas entran por el mismo camino que cualquier importación, en tandas de 20 y con una transacción por tanda.
3. Se comprueba una a una que está y que no tiene menos sucesos que la original.
4. Solo entonces se marca como hecha, con la huella de lo migrado.

Repetirla no cambia nada. Si se corta, sigue la próxima vez. Si una pestaña con la página antigua añade partidas, la huella cambia y se vuelve a pasar. Los datos antiguos no se borran: hay un botón en Copias y almacenamiento cuando todo está comprobado. Lo ilegible se queda en la copia y se avisa.

## Duplicados

Todo entra por `Almacen.mete()`, dentro de una transacción.

| Resultado | Cuándo | Qué se hace |
|---|---|---|
| Igual | Mismo identificador y contenido, o misma huella con 12 sucesos o más, o misma huella a menos de 90 s | Nada |
| Complemento | Mismo identificador con otros datos, enlazada con `pa`, o mismos equipos a menos de 90 s | Se unen. Manda el registro con más sucesos y se conservan correcciones y notas |
| Posible | Se pisan en el tiempo, se parecen al menos un 75 % en 48 h, o es una apuntada a mano que encaja en 12 h | Cuentan las dos hasta que el jugador decide |
| Distinta | El resto, aunque tengan los mismos equipos y resultado | Se guarda |

## Versiones de equipo

Se comparan especie, forma, objeto, habilidad, naturaleza, movimientos y puntos, sin importar el orden. No cuentan nombre, notas, mote, brillante ni género. La versión se guarda al salir del editor, ocultar la página, apuntar un combate o importar, no en cada toque.

Una partida se enlaza así:

- **Exacta:** el registro trae la configuración entera y coincide con una versión. Si no coincide con ninguna, se crea una versión «sacada del registro».
- **Inferida:** falta algún dato, pero nada contradice a la versión en vigor en esa fecha.
- **Incompleta:** el resto. Nunca se usa el equipo actual por defecto.

Volver a una versión crea otra nueva con su contenido.

## Calidad del registro

Media ponderada de cinco apartados de 0 a 100, menos 5 puntos por contradicción (20 como mucho). Pesos y mínimos se cambian en Copias y almacenamiento.

| Apartado | Peso | Cálculo |
|---|---|---|
| Resultado | 20 | 100 si se conoce |
| Pokémon | 20 | Identificados de los 12 |
| Movimientos | 25 | Acciones leídas × movimientos con nombre |
| Vida y daño | 15 | Golpes atribuidos; los dudosos cuentan la mitad. Bajadas de 8 % o más sin causa restan |
| Turnos | 20 | Turnos con foto y con algún suceso |

Contradicciones: actuar tras caer, caer dos veces, ganar vida con un golpe, acción repetida en un turno, más de cuatro en el campo, porcentajes imposibles y sucesos descartados. 90 o más es alta, 75 buena, 50 parcial y menos insuficiente; también se cambian ahí, y la copia de seguridad lleva los ajustes (al recuperarla, mandan los que ya haya). Sin registro, «Calidad desconocida». No mide la probabilidad de acierto del lector.

Con menos de 50 en Movimientos o Vida, la partida no entra en esas estadísticas, pero sí en las de victorias.

## Tablero

La portada de Partidas y Estadísticas comparten `tablero.js`. No guarda nada: sale de los resúmenes.

- **Sesión:** partidas seguidas con menos de 3 horas entre el final de una y el principio de la siguiente.
- **Balance:** victorias menos derrotas. El lector no lee la puntuación de la clasificatoria, así que no se enseña ninguna.
- **Destacadas (3 estrellas o más):** se empieza en 1. Suman: ganar 1, remontar 1 (2 si llegaste a ir dos abajo), ganar con uno en pie 2, perder faltando uno 1, ganar sin perder a ninguno 1, perder tras ir dos arriba 1 y durar 8 turnos o más 1. El máximo es 5. Sin turnos, sin resultado, empatada o con calidad menor de 50 no lleva estrellas. Tras una retirada no cuentan las que miran cuántos quedaban.

## Fórmulas

- **Victorias:** `G / (G + P + E)`. Las partidas sin resultado se cuentan aparte.
- **Intervalo:** Wilson al 95 %, `z = 1,96`.
- **Muestra:** 1-4 insuficiente, 5-9 inicial, 10-19 orientativa, 20 o más descriptiva.
- **Elegido:** entró al campo o se apuntó a mano. «No elegido» solo si se vieron otros cuatro. El resto es desconocido y no entra en el porcentaje.
- **Daño:** suma de vida quitada a rivales con autor seguro. El dudoso va aparte.
- **KO:** último ataque que dejó al rival a 0 en ese turno.
- **Velocidad:** cruces entre ataques de la misma prioridad, sin protecciones.
- **Diferencias:** en puntos porcentuales. Se avisa si los intervalos se cruzan.
- **Patrones:** 5 partidas como mínimo y 12 puntos de diferencia con el resto. Los dos se cambian en Copias y almacenamiento; los demás umbrales están en `REGLAS` (`coach-insights.js`).
- **Errores en el tiempo:** partidas en las que pasa entre partidas en las que se puede mirar (`ERRORES` en `coach-stats.js`).

Una estrategia es **usada** si se vio, **sin confirmar** si alguien en el campo podía activarla y **posible** si solo la permite el equipo.

## Temporada

El lector no la ve. Se deduce por la fecha, y solo si consta que esa temporada estaba en marcha: `CoachDatos.miraTemporada()` lee la clasificación pública (`ranked.json`, la misma de Ranked) como mucho cada 6 horas y guarda el tramo entre el cierre de la anterior y la última actualización. Una partida de hoy puede salir sin temporada hasta que la clasificación se actualice. El jugador puede ponerla a mano, y entonces manda la suya. No está en el resumen guardado: se calcula al leer (`anota`). «Solo datos observados» no usa la deducida.

## Decisiones clave

Para cada turno se rehace el estado y se calcula cada ataque propio contra todos los sets habituales del rival (hasta seis), usando solo lo revelado en turnos anteriores. Se da el peor y el mejor caso.

- **Posible KO:** la tirada mínima contra todos los sets debilita, el rival no cayó ni se protegió y ese ataque no debilitó a otro.
- **Más daño:** al menos 1,5 veces y 15 puntos por encima de lo observado.
- **Cambio:** solo contra un ataque que el rival ya había enseñado y a un Pokémon propio que ya había salido.

Tampoco se propone lo que no podía salir bien o no se podía hacer: Señuelo y Polvo Ira, Vastaguardia y Anticipo, Pararrayos y Colector, Cola Armadura y Regia Presencia, Disfraz sin romper, Otra Vez, Anulación y Tormento, y cambios con Sombra Trampa o un ataque que atrapa. El lector no dice a cuál de mis dos Pokémon iban Otra Vez o Anulación: cuentan para los dos.

Si no se conocen mi set o mis puntos, o no se leyó la acción, no se opina y se dice por qué. Se respetan los objetos Elegidos. Con toda la vida, si algún set habitual lleva Banda Aguante o Robustez, no se propone un KO.

## Archivo para la IA

Esquema `1.0`, con nombres en claro, `source` en cada dato, `null` para lo desconocido y `fieldDefinitions` con la explicación. Hay un ejemplo con datos inventados en [ejemplos/coach-export.json](ejemplos/coach-export.json) (`node scripts/coach-ejemplo.mjs` lo rehace). A partir de unos 2 MB se parte en un informe global y varios trozos. Las notas van desactivadas y hay que marcarlas cada vez. El lector no guarda nombres de rivales, capturas ni vídeos, así que no pueden salir.

No es la copia de seguridad: la copia lleva `formato: entrenador-champions-copia`, y cada importador rechaza el archivo del otro.

## Funciones de datos y MCP

`CoachDatos` devuelve objetos serializables, sin tocar la pantalla: `listBattles`, `getBattle`, `getBattleSummary`, `getBattleEvents`, `getBattleAnalysis`, `getTeam`, `getTeamVersions`, `compareTeamVersions`, `getGlobalStats`, `getPokemonStats`, `getLeadStats`, `getMatchups`, `getDetectedPatterns`, `getTrainingReports`, `getDataQuality` y `exportCoachData`.

Filtros: `n`, `desde`, `hasta`, `reg`, `modo`, `tipo`, `equipo`, `ver`, `yo`, `riv`, `res`, `cal`, `ori`, `temp` y `seguro`. `getTrainingReports` admite `desde`, `hasta`, `equipo`, `ver` y `reg`. `'?'` es desconocido y `'*'` es todo.

**Cómo conectarlo más adelante.** IndexedDB pertenece al navegador y al origen: el lector (`127.0.0.1:8771`) no puede leer lo que guarda la web publicada. Un camino posible, sin abrir puertos nuevos:

1. El jugador pulsa «Compartir con mi asistente» en la página servida por el lector.
2. La página manda a una ruta nueva del lector el resultado de `exportCoachData`, con la misma comprobación de origen que ya usa.
3. Un servidor MCP por `stdio`, en la carpeta del lector, ofrece esas funciones sobre ese archivo.
4. Solo lectura al principio, con botón para dejar de compartir y borrar el archivo.

Nada de esto está hecho.

## Límites

- El análisis individual que va en el archivo para la IA cubre las 200 partidas con turnos más recientes; el archivo lo dice.
- Combates individuales: el lector solo entiende dobles. La modalidad se puede corregir a mano.
- El tipo de partida (clasificatoria, amistosa o torneo) y la temporada no se leen. Las dos se pueden poner a mano y la temporada, además, se deduce por la fecha.
- No se sabe qué cuatro eligió el rival si no salieron todos, ni los míos si alguno no apareció.
- Las capturas, los textos originales y la confianza de lectura no se guardan: no se puede volver a leer una partida.
- Las correcciones y notas no viajan en el QR ni en el enlace; sí en la copia de seguridad.
- Traducciones: las pantallas y el análisis de cada partida están en los nueve idiomas, sin revisar por hablantes nativos. Siguen en español los prompts, que piden la respuesta en el idioma elegido, y el archivo para la IA.

**Qué haría falta en el lector:** confianza de cada lectura, tipo de partida desde el menú, combates individuales, selección de cuatro en la vista previa y conservar más de 60 partidas.

## Traducir una frase del análisis

En `analisis.js` las frases van con T_`…`. La clave del diccionario (`juego/*.json`) es la frase con `{}` en cada hueco; `{0}`, `{1}` cambian el orden. Los títulos de las claves se guardan en español porque son su nombre fijo. Una prueba falla si a algún idioma le falta una.

## Probarlo

```
node --test scripts/coach-almacen.test.mjs     # almacén, migración, duplicados, calidad, versiones
node --test scripts/coach-analisis.test.mjs    # estadísticas, patrones, decisiones, exportación
node scripts/coach-navegador.mjs datos         # página real en Chromium; también pantallas, flujos, volumen, regresion
```

Las dos primeras entran solas en las pruebas de GitHub. La tercera necesita Playwright y admite un texto para filtrar, por ejemplo `pantallas 390`. Con `CAPTURAS=carpeta` guarda imágenes.

A mano: `python3 -m http.server` en la carpeta y abre `http://localhost:8000/#partidas`.
