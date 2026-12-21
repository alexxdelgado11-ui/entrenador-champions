# Interfaz de Combates

La web conserva el enrutador de app.js y la sección de partidas anteriores. La nueva ruta es #combates, accesible desde Más. El frontend debe funcionar como archivos estáticos en Pages, sin compilación. El único ajuste público es la URL de Render en combates-config.js.

## Mensaje para Claude Code

> En Entrenador Champions, haz el diseño definitivo de la sección Combates. Puedes modificar solo combates-ui.js y combates.css. Conserva los eventos data-accion, nombres de campos, identificadores, accesibilidad, textos en español y las funciones de la interfaz. Respeta los temas claro y oscuro, el resto de rutas, el contrato de combates.js y el filtrado por rol. No toques datos, servidor, configuración, migraciones, autenticación ni archivos de Muse. Lee docs/COMBAT_API.md, COMBAT_EVENTS.md y COMBAT_DATA.md. Comprueba en móvil a 320 y 390 px y ordenador a 1366 px el arranque en frío, acceso, equipo, selección de cuatro, dos órdenes, cancelar, relevo, final, clasificación y repetición. Verifica foco, teclado, barras fijas y ausencia de desbordes en los dos temas. Repite en Pages cuando esté conectado y distingue lo probado en local de lo probado en producción.
