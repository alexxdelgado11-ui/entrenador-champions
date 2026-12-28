# Portadas para los nueve idiomas

La raíz abre en español. Las otras rutas son /en/, /ja/, /pt-br/, /it/, /fr/, /de/, /ko/ y /zh-tw/. La ruta determina el idioma al abrir un enlace, aunque el último idioma guardado o el del navegador sea otro. Cambiar de idioma conserva la sección, los parámetros y la entrada del historial.

## Actualizar las portadas

Edita la portada original en `index.html`. Después de cambiarla, incluidos los números de versión de los recursos, o de cambiar las traducciones de portada, ejecuta desde la raíz del proyecto los dos comandos siguientes.

```sh
node scripts/portadas.mjs
node --test scripts/portadas.test.mjs scripts/idiomas.test.mjs
```

Guarda los HTML generados y el mapa del sitio en el mismo cambio. GitHub Pages los sirve directamente. Los datos diarios y todos los recursos se siguen leyendo desde la raíz. La prueba comprueba que las portadas coincidan con el generador y que cada una se enlace a sí misma y a las demás. La descripción de las versiones traducidas utiliza la presentación existente de la web. El título usa los nombres de Equipos y Calculadora de daño.

El módulo `idioma-url.mjs` se carga junto a los diccionarios solo cuando se usa otro idioma. Los enlaces a secciones se resuelven desde la dirección del idioma porque la etiqueta base de los recursos apunta a la raíz. En las llamadas nuevas a history hay que incluir la ruta y la consulta antes del fragmento. Los enlaces para compartir parten de la ruta limpia, sin parámetros privados.

## Avisos y textos dinámicos

Las ocho versiones traducidas incluyen estos textos. Los párrafos adicionales de Privacidad solo se cargan en esa página. Los resúmenes diarios usan resumen_i18n, con la variante regional o el idioma base. Si falta un resumen traducido, la tarjeta conserva los recuentos en el idioma seleccionado.

- Menú de escritorio y torneos. «Principal», «Torneo anterior» y «Torneo siguiente».
- Cookies. «Cookies de publicidad», «Google AdSense podría usarlas para personalizar y medir anuncios. Solo se carga si aceptas.», «Aceptar», «Rechazar», «Cambiar cookies», «Cookies aceptadas» y «Cookies rechazadas».
- Pie. «Únete a Discord» y «Entrenador Champions es una página de aficionado. No está afiliada ni respaldada por Nintendo, Game Freak ni The Pokémon Company. Pokémon y los nombres de los Pokémon son marcas de sus dueños. Los datos del juego salen de Pokémon Showdown.»
- Directos. «Comprobando directos…» y las etiquetas «Twitch de …», «Kick de …» y «YouTube de …».
- Actualización diaria. «Hora de Madrid», «Uso de Pokémon actualizado», abreviaturas de mes y resúmenes redactados en español, como «Actualizados los Pokémon más usados, equipos nuevos para copiar y resultados recientes de torneos.»
- Daño. «Seguro en … golpes.» cuando se muestra ese resultado.

## Detalles del HTML original

La etiqueta viewport controla la escala móvil vertical y horizontal. La variable CSS --r compensa el tamaño de letra y los botones. El límite en iPhone evita que Safari amplíe la página al escribir. Combates y directos usan su propio diseño horizontal.

La vuelta de Supabase se lee antes de cargar Combates y se limpia el fragmento inmediatamente. La clase en-clave evita una recarga mientras esté activo el enlace de recuperación de un solo uso. Estos pasos se conservan en todas las portadas.
