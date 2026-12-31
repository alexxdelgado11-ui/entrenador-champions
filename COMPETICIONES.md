# Ranking de competiciones oficiales

Para añadir un torneo, edita solo `competiciones.json` en la raíz. Conserva las entradas anteriores. Meta y Ranked muestran primero el torneo que terminó más tarde.

- Comprueba que sea una competición oficial en línea de Champions en dobles. Usa la clasificación de uso de la categoría Máster. No deduzcas los puestos a partir de equipos destacados o de la clasificación de jugadores.
- Guarda el nombre de la edición en `nombre` y la regulación exacta en `reg`. Usa fechas AAAA-MM-DD. `inicio` y `fin` son los días del torneo en UTC. `fecha` corresponde a la publicación de los puestos.
- `jugadores` es la cifra confirmada de Máster. Omite este campo si solo hay una aproximación. No sumes otras categorías.
- `top` contiene 40 claves de `juego/datos.json` en orden, empezando por el primer puesto. Comprueba las formas regionales y los sexos que tienen fichas distintas. No añadas porcentajes, imágenes, textos del proveedor ni nombres de jugadores.
- Guarda las direcciones de verificación en `fuentes.puestos`, `fuentes.muestra` y, si está disponible, `fuentes.evento`. No se pintan en la interfaz.
- Pon en `alta` el día de incorporación en Madrid para que la tarjeta de Inicio muestre un único aviso traducido. Omítelo al completar el histórico. No edites el parte diario.
- Ejecuta `node --test scripts/competicion.test.mjs` antes de publicar. Si faltan posiciones verificables, espera a contar con la lista completa.

La comparación usa la posición en el listado de Comunidad de la misma regulación. En la vigente reutiliza el orden de Meta. Para una regulación archivada toma los equipos completos identificados con esa regulación y descarta códigos repetidos. Una raya indica que ese Pokémon no figura en la muestra. Las flechas muestran diferencias de posición entre muestras, no cambios en el tiempo.
