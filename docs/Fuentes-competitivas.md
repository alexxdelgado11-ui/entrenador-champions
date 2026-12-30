# Recogida automática de Entrenador Champions

Informe de puesta en marcha del 30 de diciembre de 2026. Horario de Madrid para la tarjeta de Inicio. Las fechas de los datos se conservan por separado.

## Qué se ha publicado

| Procedencia | Fecha de los datos | Muestra comprobada | Aportación |
|---|---|---|---|
| Clasificado del juego, dobles M9 | 30 dic | 288 Pokémon ordenados. Se desconoce el número de partidas | Posiciones y distribuciones de movimientos, objetos, habilidades y naturalezas |
| Limitless M-D | 2–29 dic | 4.210 participaciones con puesto y seis especies en 100 torneos | 12 equipos distintos del catálogo existente |
| Limitless M-C | 23 nov–4 dic | 1.255 participaciones en 42 torneos | 196 fichas de archivo |
| Victory Road | 29 nov–12 dic | 31 clasificaciones con seis especies en cuatro eventos y 29 enlaces a pastes | Dos fichas M-D de Singapur y 12 M-C adicionales |
| Showdown, Smogon M-C | Noviembre completo | 1.063.949 combates, corte 0 | Porcentajes y patrones de sets del mes, solo en M-C |
| Pokedata y convocatorias de Limitless | Consulta del 30 dic | 1.564 presenciales de 28 países y 51 en línea | 1.537 altas tras excluir 78 coincidencias |

La primera incorporación completa reunió 14 equipos automáticos M-D y 208 de archivo M-C. Las 12 fichas M-D de Limitless traen movimientos, objetos y habilidades. Las dos de Victory Road se publican con los seis nombres. Ninguna de las 14 trajo código. Las hojas sin puntos quedan pendientes. Una ficha nueva en la web puede proceder de un torneo anterior.

La tarjeta de Inicio del 30 de diciembre reunió 20 equipos vigentes, 8 fichas actualizadas, 2 vídeos, 9 canales, 1.540 torneos, 1 noticia y la actualización de uso. La carga inicial del calendario abarca 60 días. Los 1.540 son altas en la página, no torneos celebrados en un día. En días sucesivos se cuentan las incorporaciones.

[Recogida real](https://github.com/alexxdelgado11-ui/entrenador-champions/actions/runs/52728367265) · [Prueba pública](https://github.com/alexxdelgado11-ui/entrenador-champions/actions/runs/52728367234) · [Índice y versiones](https://github.com/alexxdelgado11-ui/entrenador-champions/tree/estado-fuentes)

## Fuentes, permisos y frecuencia

| Fuente | Acceso y estabilidad | Cuándo aporta datos | Uso |
|---|---|---|---|
| [Pokémon Champions Battle Data](https://championsbattledata.com/) y [su repositorio](https://github.com/Gheist23/pokemonbattledata) | JSON público para análisis competitivo, con [atribución](https://championsbattledata.com/license.html). Proyecto comunitario | Capturas fechadas normalmente diarias. Puede faltar un día | Datos del juego transcritos. Se comprueba formato de dobles, temporada, posiciones, porcentajes y fecha. No se convierte el puesto en porcentaje. |
| [Agent Rotom](https://agentrotom.com/terms) | Consulta pública. La reproducción sustancial de su análisis requiere autorización escrita | Muestras móviles de repeticiones. La cifra depende de la ventana publicada | Se conserva por separado la selección editorial del sitio. El clasificado automático procede del origen anterior. |
| [Smogon](https://www.smogon.com/stats/) | Ficheros estadísticos públicos mensuales, estables mientras esté disponible el formato | Tras cerrar cada mes. [Noviembre](https://www.smogon.com/stats/2026-11/gen9championsvgc2026regmc-0.txt) aún corresponde a M-C | Lee el JSON de Champions VGC, corte 0, sin mezclar modalidades. Diciembre M-D queda pendiente de publicación. |
| [Limitless](https://docs.limitlesstcg.com/developer/tournaments) | API pública con límites. [Convocatorias](https://play.limitlesstcg.com/tournaments/upcoming?game=VGC&type=online) mediante el listado público, más sensible a cambios | Cuando finaliza un evento o el organizador publica una convocatoria | Reutiliza Torneos jugados, que consulta los últimos 30 días y aplica un mínimo de 16 jugadores. Se revisan los próximos en línea sin atribuirlos a un país por el idioma. |
| [Victory Road](https://victoryroad.pro/2027-season-calendar/) | Calendario y tablas públicas. La estructura puede cambiar | Tras los eventos, cuando hay clasificación identificable | Hasta cinco eventos recientes de 60 días. Solo filas verificables del top 8. Se enlazan las hojas abiertas. Se conservan las anteriores si una nueva lectura es peor. |
| [Pokedata](https://www.pokedata.ovh/events/apiv2/help) | API pública paginada de copas y desafíos VG. Depende de la cobertura local | Según las altas del organizador. Consulta diaria de 60 días | Nombre, sede, país, hora local, tipo, precio si consta y enlace oficial. Los pasados quedan en el historial de la rama. |
| [RK9](https://rk9.gg/tournaments), [Play! Pokémon](https://events.pokemon.com/) y Pokémon HOME | No se verificó un acceso público estable para importar sus hojas o el clasificado de Champions directamente | Según evento o temporada | Revisión manual de los enlaces oficiales. Sin acceder a hojas privadas o protegidas. Pokémon GO queda fuera de las estadísticas de Champions. |

## Cómo se calculan y ordenan las listas

- En Más usados y Meta cada fuente conserva su denominador. La pestaña Torneos muestra la proporción real de equipos con cada especie y una segunda proporción ponderada por puesto. El campeón pesa 4, los puestos 2 a 4 pesan 3, los puestos 5 a 8 pesan 2 y los demás pesan 1. Una ficha sin los objetos, habilidades o cuatro movimientos de los seis pesa la mitad en la segunda cifra. Son criterios editoriales. Ninguna de las dos cifras es una tasa de victorias.
- Una participación con puesto cuenta una vez por persona y torneo. Las combinaciones repetidas en distintos eventos siguen siendo evidencia de uso. Se excluyeron 86 torneos sin regulación clara, un monotipo y 2.800 registros sin los requisitos de puesto, identidad o equipo. Solo se muestra una muestra a partir de 30 participaciones. La sección de Comunidad mantiene sus propios cálculos.
- Copiar contrasta el catálogo de 9.938 entradas con los primeros ocho clasificados. Se descartaron 912 coincidencias de Limitless y 17 de Victory Road. Se comprueban código, autor y seis especies ordenadas por regulación. El criterio conservador agrupa incluso variantes de los mismos seis. Se pueden consultar otras variantes en Torneos jugados.
- Para ordenar las altas se parte de la fecha del torneo. Suman hasta 4 días de afinidad con especies bien colocadas en las fuentes disponibles, hasta 3 por puesto y 2 por hoja abierta. Se comparan posiciones relativas. Las fichas existentes conservan bonificaciones por calidad, puesto e ID. Los porcentajes de las distintas bases nunca se suman.
- Los filtros muestran primero la regulación configurada en la web. Cuando haya una normativa nueva hay que validar el catálogo legal y las fechas en regulacion.js y jugados.js. Si caduca la configuración sin verificar la siguiente, se detiene la publicación. No se asigna una regulación solo por la fecha del evento.

## Reparto diario y avisos

[Torneos jugados](https://github.com/alexxdelgado11-ui/entrenador-champions/actions/workflows/torneos-jugados.yml) está programado a las 10:41 UTC. [Fuentes competitivas](https://github.com/alexxdelgado11-ui/entrenador-champions/actions/workflows/fuentes-competitivas.yml) se ejecuta al terminar y al recibir los cambios de datos previstos. También admite ejecución manual. El horario depende de la cola de GitHub. Ranked sigue con su propio horario.

Muse a las 10:00 y la revisión de las 19:00 siguen con noticias, vídeos, canales, España, cambios de inscripción, excepciones y control de calidad. Deben contar solo sus altas editoriales en datos/actualizacion.json. La recogida escribe en estado-fuentes. No edita los archivos de Muse. Inicio toma por categoría el mayor recuento entre el parte editorial y su respaldo de Git y suma las altas automáticas filtradas. Se muestran categorías y cantidades en nueve idiomas, sin autores ni resúmenes libres. El respaldo es una comprobación por recuentos, no un registro individual de cada vídeo o noticia.

Los calendarios se identifican por enlace oficial o código del evento y se cruzan con la fecha, nombre, ciudad y país. En la prueba local con la agenda ya filtrada se vieron 28 altas presenciales adicionales en Francia, 148 en Italia, 40 en Alemania, 650 en Estados Unidos, 65 en Canadá, 30 en España y 202 en Latinoamérica. Dos eventos con nombre y sede iguales a la misma hora pueden agruparse aunque tengan enlaces distintos. Los recuentos generales de la agenda editorial y del bloque automático se muestran por separado.

Los avisos se ven en GitHub Actions. Un fallo de fuente conserva su última captura y su fecha. Una incoherencia en el índice de torneos o un cambio concurrente de main impide publicar esa ejecución. No se han enviado avisos externos. Para comprobar un fallo, abrir el paso de cálculo y localizar la fuente. Las capturas anteriores quedan disponibles en el historial de estado-fuentes.

## Pruebas y límites

- La última ejecución produjo el mismo índice. Se repitió la generación y se comprobaron las altas y la estabilidad de los identificadores. Se probaron un error HTTP 503, una fecha anterior y una estructura incorrecta. En producción, un aviso del servidor de Pokedata impidió inicialmente leer el JSON. Se corrigió el lector y se validaron las 16 páginas. La tarea terminó sin avisos de datos.
- Se comprobó [la web publicada](https://entrenadorchampions.com/) en Chrome con pantallas simuladas de 390 × 844, 844 × 390 y 1366 × 800. Se revisaron Inicio, Más usados, Meta, Copiar, calendario y [revisar.html](https://entrenadorchampions.com/revisar.html), que indicó «Todo bien». Las nueve versiones se probaron localmente. La revisión de datos automáticos tiene pruebas propias. Se superaron las 41 pruebas locales de actualización, fuentes, torneos, catálogo, portadas y meta. En GitHub también pasaron las [431 pruebas del proyecto](https://github.com/alexxdelgado11-ui/entrenador-champions/actions/runs/52728367224). Al seleccionar Estados Unidos, los tres tamaños mostraron 650 altas presenciales y 6 en línea.
- Con 50.000 referencias simuladas en móvil se solicitaron cero al abrir Inicio, 36 al abrir Copiar y 256 más al bajar. Se vieron 12 tarjetas al principio. Buscar la última referencia solo requirió un bloque adicional de 44 y el índice de búsqueda. Las fichas completas se piden al abrirlas. El catálogo editorial antiguo sigue con su carga previa por partes. No se ha certificado una base editorial de 50.000 fichas completas en un móvil físico.
- No hay garantía de eventos en todos los países. Japón, Corea del Sur y Taiwán no aparecían en esa consulta de Pokedata. Los eventos en línea se muestran sin inferir un país. Hay que confirmar las restricciones en la convocatoria. La hora presencial se muestra tal como la entrega la sede. Las convocatorias sin zona horaria permanecen durante el día local. No se inventan precios ni condiciones de inscripción.
- Queda revisión humana para datos ausentes, pastes privadas o sin una interfaz estable, permisos, cambios de formato, completar puntos entre fuentes y confirmar la siguiente regulación. No se pueden garantizar equipos nuevos cada día sin resultados publicados.

**Coste adicional previsto de 0 € al mes.** Se usa el repositorio público con [ejecutores estándar de GitHub Actions](https://docs.github.com/en/actions/concepts/billing-and-usage). No se contrató ningún servicio.
