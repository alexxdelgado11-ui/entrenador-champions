# Cómo actualizar la página

La página **no se actualiza sola**. Cambias los datos, los subes a GitHub y en uno o dos minutos se ve el cambio.

## Los archivos que se tocan

| Archivo | Qué lleva | Cada cuánto |
|---|---|---|
| `datos/novedades.js` | Fecha, más usados, sets destacados, países, canales, vídeos, torneos, noticias y contacto | Cada día |
| `datos/equipos.js` | Todos los equipos para copiar, con su ID | Cada día |
| `datos/sets.js` | Mejores sets y objetos más usados de cada Pokémon | Una vez por semana |

Cada archivo empieza con una explicación de qué es cada cosa. El diseño y las funciones no se tocan.

## Paso a paso, desde la web de GitHub

1. Abre el repositorio y entra en `datos/novedades.js` o `datos/equipos.js`.
2. Pulsa el lápiz («Edit this file»).
3. Cambia los datos. En `novedades.js`, cambia siempre `actualizado` a la fecha de hoy.
4. Pulsa **Commit changes**.
5. Espera uno o dos minutos y abre `revisar.html` en tu página. Si pone «Todo bien», ya está.
6. Si pone que hay algo que arreglar, te dice en qué equipo, noticia o línea.

## Reglas

- Si un dato no se sabe, se deja vacío (`""`). La página pone «pendiente». No se inventa nada.
- Cada dato lleva su **fecha**, su **fuente** y su **enlace**.
- Los textos se resumen con palabras propias. Nada de copiar textos ni capturas.
- Lo que viene de otro idioma se traduce y se explica fácil. Lo acabado en `_en` es el texto en inglés.
- País: uno de Japón, Estados Unidos, Brasil, España, Italia, Francia, Alemania, Reino Unido, Corea del Sur, Taiwán, Latinoamérica o Internacional. También vale otro país concreto, como México.

## Búsqueda diaria de equipos para copiar

1. Revisa primero la regulación vigente. Alterna Japón y Corea, Europa, Norteamérica, Brasil y el resto de Latinoamérica. Consulta resultados en Victory Road, Limitless, RK9, GuildMeta y Suckerpunch. Busca también en gcxxblog, MetaVGC, ChampTeams, PokeFeed, ChampDex, PokeReplicas y las publicaciones originales de los creadores. Sigue los enlaces hasta el autor y comprueba la fecha.
2. Busca equipos de torneos, clasificatorios, creadores y comunidad. Incluye equipos poco usados y estilos distintos. Evita repetir los mismos seis con el mismo jugador y evento. Si faltan detalles, conserva los seis nombres y solo las líneas publicadas del equipo. No rellenes con sets habituales.
3. En cada entrada de equipos puedes añadir `origen` (torneo, ladder, comunidad o creador), `evento` (nombre y edición), `regional` (nombre del regional), `puesto` (número), `resultado` (texto), `paste` y `repeticion` (enlaces https). Para los podios busca por separado los tres primeros puestos y enlaza cada fuente. Usa el país confirmado del jugador, sin deducirlo del idioma, el evento o la web.
4. En los torneos de novedades, `abre` y `cierre` son instantes de inscripción en formato ISO con zona horaria. No uses el comienzo ni el final del torneo como cierre. Para resultados publicados añade `nacional`, un objeto con una entrada por país. Cada entrada admite `jugaron`, `fuente` y `ranking`, una lista de objetos con `puesto` y `jugador`. Cuenta solo participantes confirmados. Conserva los eventos con resultados de la regulación vigente aunque ya hayan terminado.
5. Si un dato no está verificado, omítelo. Comprueba los filtros de Copiar, la ficha, los avisos de Torneos y revisar.html antes de publicar.

## Cuando cambie la regulación

1. Confirma la fecha de entrada y salida en el anuncio oficial. En `regulacion.js` cambia el identificador, la fecha inicial y el fin exclusivo en UTC **solo cuando se hayan verificado también el catálogo y la calculadora**. Cambia `regulacion` en `datos/novedades.js` en la misma publicación. Si hay discrepancia o caduca el plazo, la página muestra el archivo y deja las recomendaciones en pausa.
2. Los equipos anteriores quedan en el archivo. Indica siempre regulación y fecha. Para un lote nuevo de sets define `window.SETS_REGULACION` junto a `window.SETS_FECHA`. Sin etiqueta el lote se considera M-D. No cambies la fecha de un set antiguo para hacerlo pasar por nuevo. Los datos sin verificar se consultan en Más → Archivo. No se descargan ni se inventan los datos de la siguiente temporada.
3. Los Pokémon y objetos nuevos están en `juego/datos.json`, que no se edita a mano: hay que volver a generarlo.
4. Su imagen se apunta en `juego/imagenes.js`. Si falta, sale una de reserva.

## Si algo se rompe

En GitHub, abre el archivo, pulsa **History** y recupera la versión anterior. Si un archivo de datos tiene un error, la página sigue abriendo, pero sin esos datos y con un aviso arriba.
