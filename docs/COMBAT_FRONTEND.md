# Interfaz de Combates

La web conserva el enrutador de app.js y la sección de partidas anteriores. La nueva ruta es #combates, accesible desde Más. El frontend debe funcionar como archivos estáticos en Pages, sin compilación. El único ajuste público es la URL de Render en combates-config.js.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| combates.js | Conexión, acceso y acciones que hablan con el servidor. |
| combates-ui.js | Pinta las pantallas, el mando y el reproductor del turno. |
| combates-modos.js | Los cuatro modos y qué equipos valen en cada uno. |
| combates-campo.js | Cámara, suelo, tamaño y sombras de los Pokémon. |
| combates-anim.js | Adapta las animaciones de Showdown a este campo. |
| combates-movimientos.js, combates-fx/ | Animaciones e imágenes de Showdown (MIT y CC0). Se generan con `scripts/animaciones.mjs`; no se editan a mano. Solo se descargan al entrar en un combate. |
| combates-medidas.js | Margen transparente de cada sprite. Se genera con `scripts/medidas.py`. |
| combates-fondos/ | Estadios renderizados con `scripts/estadio/estadio.py` (Blender). |

## Carga y 3D

- Combates no se carga con la página: `cargaCombates` (app.js) baja sus programas y su CSS la primera vez que se entra. Al cambiar uno, sube su número en `PARTES_CB` y el de app.js en index.html.
- El 3D está en `combate3d/` y solo se baja al pulsar «Ver combate 3D» (`pref.tres`). `combate3d/puente.js` recibe los mismos pasos que el 2D y sustituye el dibujo del campo; barras, textos, tiempos y resultado siguen siendo los de aquí. Si falla, se quita y queda el 2D.
- En el ordenador, con el 3D el combate ocupa toda la ventana (clase `ar-grande` en `html`, estilos en `combate3d/puente.css`).
- Modelos: `scripts/combate3d/modelos.mjs`. Quien no tiene modelo sale con su imagen.
- Tarjetas, ataques y avisos de clima con el 3D puesto: `combate3d/pc-tarjetas.css` (Battle Revolution) y `combate3d/movil-tarjetas.css` (Zafiro Alfa). En 2D siguen los de `combates.css`. El clima y los campos los dibuja `combate3d/ambiente.js`.
- Ataques en 3D: `combate3d/ataques.js` lleva cada movimiento a un estilo (garra, puño, rayo, suelo…) por su `id` del motor. Uno nuevo del juego se añade ahí; si falta, decide su clase y su tipo. `node muestrario-3d.mjs pc|movil carpeta caso` (en `combates/`) saca fotos de cualquier ataque con cualquier Pokémon.
- Pruebas: `node navegador-3d.mjs movil`, `node navegador-3d.mjs pc` y `node navegador-3d-online.mjs` (dos personas, corte de internet y recarga).

## Reglas para no estropearlo

- **Un solo editor de equipos.** «Crear equipo» y «Editar» usan `editorCombates` de app.js: abren el buscador de siempre, terminan en Mi equipo con el aviso «Guardar y volver a Combates» y vuelven al mismo modo. Un equipo de la página y su copia en el servidor se enseñan como uno (`copias` en `ec-combates-ultimo`).
- **La página no se mueve al tocar.** En la elección y en el mando solo cambia el trozo tocado (`pintarSeleccion`, `pintarMando`). No llames a `pintar()` en esos casos ni uses `scrollIntoView`. Los avisos flotan.
- En el móvil el combate ocupa la pantalla entera (clase `ar-inmersivo` en `html`). En el ordenador, el alto visible.
- La cámara de `combates-campo.js` y la de `estadio.py` tienen los mismos números. Si cambias una, cambia la otra y vuelve a renderizar.
- Un `.ar-puesto` mide 0×0: es el punto del suelo. El dibujo es `.ar-cuerpo`.
- La animación nunca decide el resultado: se aplican los pasos del motor y, si un dibujo falla, el turno sigue.
- Los números de daño y de cura salen de `medirPasos`: la diferencia de vida entre un paso y el anterior, la misma que mueve la barra. PS exactos solo en los propios. `NarraArena.conCantidad` los mete en la frase. `cifra` los pinta y `situar` evita que se monten con otros letreros.
- La crónica (`cronicaHtml`) es el combate entero por turnos. Baja sola salvo que se suba a leer (`leyendo`). En una partida se guarda en `sessionStorage` para no perderla al recargar.
- `seisDe` pinta los dos equipos en pequeño a partir de la escena que se está viendo, no del resultado.
- `CampoArena.despejar` encoge al tuyo si tapa al rival que tiene detrás.
- Prueba con `npm --prefix combates test` y `CHROMIUM=ruta npm --prefix combates run test:ui`.
