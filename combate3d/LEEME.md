# Combate 3D (prueba, sin publicar)

`index.html` es una página de prueba aparte. En la web, el 3D entra por `puente.js`, que solo se carga desde Combates al pulsar «Ver combate 3D».

| Archivo | Qué hace |
| --- | --- |
| inicio.js | Portada, descarga al pulsar, calidad automática y ajustes. Arriba están los parámetros de prueba. |
| turnos.js | El combate de ejemplo, ya escrito. |
| puente.js, puente.css | Une la pantalla de Combates con la escena 3D. |
| reloj.js | Pausa, velocidad y saltar. |
| director.js | Lectura de los turnos de ejemplo. |
| hud.js, combate.css | Barras, textos y mandos. |
| escena3d.js | Lo común del 3D: Pokémon con su física (inercia, peso, rebote) y órdenes del combate. |
| ataques.js | A qué estilo va cada movimiento y los gestos de cada estilo. |
| firmas.js | Los efectos grandes (chorros con cuerpo, ráfagas, rocas, meteoros, grietas, la ola) y el sello propio de algunos movimientos, por identificador: `lanza()` para los ataques y `apoyo()` para los de estado. Sirve para las dos vistas. |
| objetos.js, efectos3d.glb | Los objetos originales de los ataques (espadas, meteoros, rocas, púas, troncos, conchas, el muñeco de Sustituto…), de Pokémon X/Y en The Models Resource. Qué ataque usa cuál: `TIROS`, `GOLPES` y `apoyo()`. Si no cargan, queda el efecto dibujado. Se generan con `scripts/combate3d/propios/efectos.mjs`. |
| ball.js | La Poké Ball que se abre en dos y su rayo para recoger. |
| emblemas.js | El dibujo que sale encima al usar un movimiento de apoyo, uno por movimiento o familia (`LISTA`). |
| crisalida.js | La esfera de energía de la megaevolución (sin cristales, lo pidió Alex: parecía la teracristalización), el vidrio oscuro de la ilusión y la gelatina de Ditto. |
| posturas.js | Correcciones sin rehacer el modelo: posturas (`huesos`), piezas que sobran (`encoge`, `recoge`), piezas que van en otro sitio (`mueve`: las mitades de Regidrago), brazos sin huesos que hay que doblar (`traza`: Aegislash), cintas que ondean (`ondea`), bigotes rectos (`dobla`), color (`tono`, y `brillante` para las piezas lisas de los shinys), huesos mal enganchados (`cuelga`), fuego (`llama`) y el shuriken de Greninja-Mega. |
| plantas.js | Patas, cuerpos y colas bien puestos, uno por modelo (`PLANTAS`) y aparte los de 3DS (`PLANTAS_3DS`, que tienen otro esqueleto). Las patas se quedan quietas y respira el cuerpo. Lo junta posturas.js. |
| musica.js, sonido/ | Un tema por momento (elegir, combate según la vista, último Pokémon en pie, ganar y perder) y sonidos grabados, todos CC0 (`sonido/LICENCIAS.md`), y gritos de Pokémon Showdown. También en 2D. Se preparan con `scripts/combate3d/sonido.mjs`. |
| efectos.js | Partículas, rayos, marcas de golpe, picos y lo que deja cada tipo. Todo dibujado por código. |
| energia.js | La materia y la luz de los efectos, calculadas en la gráfica: chorros y rayos (`corre`), esferas (`esfera`), golpes (`estalla`), tajos (`tajo`), la estela y el rayo de la Ball (`sigue`, `haz`) y el dibujo de cada partícula (`grano`). |
| calor.js | Prepara en la gráfica los materiales de ataques, Ball, mega y Pokémon durante la entrada, y no deja que se tiren tras cada ataque. Sin él, cada efecto se fabricaba en mitad del turno y daba un tirón. **Un material nuevo que use otra mezcla (textura, dos caras, recorte, niebla…) se añade a su lista.** |
| movil.js | Campo «Campo Libre», para móvil y ordenador: seis lugares (`LUGARES`) pintados por código. movil.css es solo de la página de prueba. |
| ../combates-menu.css, ../combates-portadas/ | La pantalla de entrada de Combates: contra quién, modo, equipo y Jugar. Las portadas son dibujos propios, sin texto. |
| ../combates-mandos.css | El aspecto de los mandos y avisos de Combates (vida, ataques, cambio, texto del turno y avisos), el mismo en 2D y en los dos campos 3D. puente.css solo los coloca y tumbado.css los encoge con el móvil en horizontal. |
| vistas/ | Miniaturas del selector (2D, Campo Libre, Gran Coliseo). |
| ambiente.js | Clima, campos y Espacio Raro en la escena. |
| pc.js | Gran Coliseo, para móvil y ordenador: los tres coliseos (nocturno, planetario y ruinas), la pantalla gigante, las cámaras y el vuelo de entrada. Qué sitio sale en cada combate: `ESTILOS` en puente.js. pc.css es solo de la página de prueba. |
| entrenadores.js | Común: los dos entrenadores. En Gran Coliseo están siempre en su podio; en Campo Libre llegan corriendo para lanzar y al acabar. |
| modelos3ds/ | Pokémon con modelo de 3DS, solo para Campo Libre. Quien no esté en su `modelos.json` usa el de modelos/. Gran Coliseo no los pide. Se preparan con `propios/de-zip.mjs` (pone de pie los de 3ds Max, colorea el fuego y empareja los brillantes), `modelos.mjs --todos` y `colores.mjs`. |
| personas/ | Entrenadores en 3D, sacados de sus juegos (3DS y Switch). `personas.json` dice cuáles hay; el resto usa la figura de entrenadores/. Se preparan con `propios/de-zip.mjs` y `modelos.mjs --personas`; retoques y descartados en `scripts/combate3d/personas.json`. Los que solo tienen dibujo están en `AV_FUERA` (combates-ui.js) hasta tener modelo. |
| entrenadores/ | Una figura ligera por avatar. Se generan con `scripts/combate3d/entrenadores.mjs`. Los que no quedan bien van en `AV_FUERA` (combates-ui.js) y no se ofrecen en el perfil. |
| partida.js | Convierte una partida de «Tus partidas» en guion para el visor (`?partida=1`). |
| pc-luz.js | Solo ordenador: piel con volumen, reflejo del suelo, resplandor, golpes y público. |
| plano.js | Versión 2D. |
| guardado.js | Modelos guardados en el navegador y límite de espacio (40 MB en móvil, 80 MB en PC). |
| modelos/ | Modelos ligeros y `modelos.json` (peso, fuente y autor). Se generan con `scripts/combate3d/modelos.mjs`. |
| motor/three.js | three.js recortado. Se genera con `scripts/combate3d/motor.mjs`. |

Reglas:

- **Tamaños**: salen siempre de la altura oficial (`enCampo` y `bulto` en escena3d.js; en el estadio, `m.medida`). **Suelo**: cada Pokémon mira su punto más bajo y sube si se hunde (`puntas`). Tras cambiar un modelo, una postura o los tamaños: `node scripts/combate3d/suelo.mjs vista=movil` y `vista=pc`, que dicen quién atraviesa el suelo, quién se queda en el aire y quién sale más grande de lo que toca. **Los modelos de 3DS tienen otros huesos**: sus posturas van en `POSTURAS_3DS`; mirar siempre los dos juegos de modelos al tocar una.
- **Los de cuerpo largo** (cuatro patas o mucha cola: Salamence, Tauros, Arcanine) crecen hasta un 28 % para no salir más bajos que uno que mide menos (`crece` en movil.js; en vertical, un 8 %). Peces, serpientes y filas se miden de punta a punta: `TENDIDOS` en posturas.js.
- **Cómo espera cada uno**: si la animación del modelo es de correr, saltar o nadar, `SERENOS` y `SERENOS_3DS` (posturas.js) la calman: [cuánto se mueve, a qué velocidad, en qué momento]. `EN_EL_AIRE` dice quién no pisa el suelo; a los demás se les baja hasta tocarlo. `PATAS` recoloca las patas.
- **Retoques de forma** (en la postura de cada uno): `corre` mueve una pieza mal colocada (el tórax de Mega Beedrill), `curva` riza llamas y colas rectas, `escala` acorta, `hunde` baja a quien se apoyaba en el pelo. `BOCA` limita bocas pintadas que se estiraban y `MODERA`, los gestos de los cuerpos macizos.
- **Indeedee hembra** se saca del macho con `scripts/combate3d/indeedee-f.mjs`; si se rehace él, volver a pasarlo. **Tauros de Paldea**: el archivo 128-1 es la variedad de agua y el 128-3 la de combate. Camerupt, Dedenne y Mega Swampert usan el mismo modelo en los dos campos.
- **En 3D no se descarga nada del 2D**: el Pokémon de espaldas, el fondo y los dibujos de los ataques salen dormidos (`duerme`) y `despierta2` los pide al pasar a 2D (combates-ui.js).
- **Que un turno no pare la página**: los cajones (equipos y guía) se llenan al abrirlos (`alAbrir`); los nombres se ajustan todos a la vez (`cabe`: primero escribir, luego medir); y mientras hay combate se apartan unas pocas reglas `:has()` con atributos de otras pestañas (`apartarReglas`), que obligaban a revisar la página entera con cada texto. Vuelven al salir. En Combates, mejor una clase que un `:has([atributo])`.
- **Láminas planas de dos caras**: con `forceSinglePass: true`; si no, three.js rehace el material dos veces en cada imagen.
- **Los modelos ya están al límite** (glTF-Transform y meshopt): volver a empaquetarlos ahorra un 0 %, y el formato nuevo de meshopt, un 1 %.
- **Online público dormido**: buscar rival, puntos, Top 100 y jugadores en línea siguen en el código, pero no se ven ni se pueden pedir mientras `COMBATES_PUBLICO` sea `false` (combates-config.js). Se juega contra la máquina o con un amigo, por código o por enlace (`#combates?sala=CÓDIGO`).
- **Editor de equipos**: Combates no tiene editor propio. `abreEd` y `cierraEd` (app.js) mudan el apartado Equipos (`#eq`) a esta pestaña mientras se edita.
- **Música al salir**: fuera del combate se llama a `silencio()` (combates-ui.js), que corta todo sin fundido. Entre dos temas, el de antes se calla del todo antes de que entre el nuevo.
- **Efectos sin contorno**: nada de gotas, llamas o estrellas con borde, que parecen pegatinas. Las chispas (`VETAS`) se estiran hacia donde van. En el coliseo la energía brilla menos por sí sola, porque el resplandor ya la agranda: si sale blanca, bajar `uX` en energia.js, no el color.
- **Al añadir un dato a un Pokémon** (clase `Pokemon` de escena3d.js), que no se llame como una de sus funciones: `this.boca` tapó a `boca()` y todos los ataques de boca, rayo y sonido fallaban. Después, pasar los 520 movimientos.
- **Sin aros**: nada de círculos blancos, amarillos o rojos alrededor de un Pokémon, ni al elegirlo ni en los efectos (lo pidió Alex). Para señalar: `senala` en puente.js (se ilumina, con flecha y etiqueta). Para subir, bajar o curar: `senal` en escena3d.js.
- **Cuerpo en los ataques a distancia**: `CUERPO` en ataques.js, un impulso y una descarga por estilo.
- Palafin Heroico es la forma de Pokémon HOME, pintada con `video/pinta.mjs` (The Models Resource no tiene a Palafin).
- **El combate se mueve aunque el aparato tenga las animaciones apagadas** (Windows: Accesibilidad › Efectos visuales). Lo decide «Ritmo del combate» (`RITMOS` en combates-ui.js); con ese ajuste solo se calman el temblor y el vuelo de cámara, hasta que se elija un ritmo a mano. Probar siempre también con `QUIETO=1 node combates/navegador-3d.mjs pc`.
- El tiempo que se tarda en ver un turno se suma al reloj (`paraVer` en combates/motor.mjs). Si se cambia el ritmo, revisar esa cuenta.
- `carga(pos, ms, modo)` y `transforma` sirven para la megaevolución, la ilusión de Zoroark (`ilusion`) y Ditto (`copia`): colores en `MODOS`. El dueño de Zoroark lo ve disfrazado en el campo por el campo `dis` que manda el motor.
- **Nombres de cara a la gente**: «Campo Libre» y «Gran Coliseo» (por dentro siguen siendo `zafiro` y `revolution`). Escenarios de cada uno: `SITIOS` en combates-ui.js, con su foto en `vistas/`; al añadir un lugar en movil.js o pc.js hay que ponerlo ahí y sacar su foto.
- Mientras carga el campo elegido se ve su portada (`ponerCarga3`) y el combate espera a que acabe el vuelo de entrada (`lista3`). Prueba: `DIRECTO=1 VISTA=revolution node combates/navegador-3d.mjs pc`.
- Con el móvil en horizontal los dos juegos van a pantalla completa (clases `ar-grande` y `ar-tumbado`) con los mandos mínimos de `tumbado.css`: una fila abajo, placas pequeñas y lo que pasa en un subtítulo. Probar con `TUMBADO=740x320` (alto real con la barra del navegador).
- **Cámara de Gran Coliseo a distancia** (`lanza` en pc.js): se alternan un plano por encima del hombro de quien ataca y otro de frente desde el lado del rival (`reves`). Con dos objetivos, en los de estado y en los que caen del cielo, siempre desde el hombro.
- **Cambios de plano** (pc.js): si el plano nuevo está cerca y mira parecido, la cámara va con un muelle sin rebote (`lleva` en escena3d.js); si no, corta y se asienta. El general espera un instante tras el golpe (`pausa`) para no colarse entre dos ataques. `m.corta` pone la cámara de golpe.
- **Bordes**: `antialias` siempre, `alphaToCoverage` en todo lo recortado y, en Gran Coliseo, una pasada final que alisa (`alisa` en pc-luz.js). Subir las muestras a 4 en calidad media tira la fluidez del PC.
- **Vallas y pantalla gigante**: anuncian `WEB` (pc.js).
- **Movimientos de estado**: cada familia tiene su dibujo en `apoyo()` de firmas.js (corazones, notas, Z, ojos, telaraña, luces que se cruzan…). Confuso, enamorado, dormido y con Drenadoras se ve mientras dura (`MAREA` y `CHISPA` en puente.js).
- **Inspección** (`pintaIns` en combates-ui.js, estilos al final de combates-mandos.css): al tocar un Pokémon o su placa sale una ventana con su vida, estado, cambios, habilidad, objeto y el campo. No es un diálogo: el turno sigue. En vertical y en 2D va sobre los mandos y se quita sola cuando toca decidir; en 3D a pantalla completa, en el lado que menos Pokémon tape (`apartaIns`). Lo que el rival no ha enseñado sale «Sin revelar» (Alex quitó las pistas de uso en torneos). Prueba: `node combates/navegador-inspeccion.mjs vista tamaño [idioma]`.
- **Nitidez en móvil** (`afina` en puente.js): si va fluido, dibuja con medio punto más de detalle; si empeora, vuelve atrás antes de bajar la calidad.
- **Sin daño estimado**: en Combates no se enseña cuánto quitaría un ataque (lo quitó Alex: eso es solo del panel de OBS). Los botones dicen si es muy eficaz, poco eficaz o no le afecta.
- Mega-Gyarados: malla de Z-A con los huesos recolocados y bigotes propios; no sale de `modelos.mjs`, así que no rehacerlo con él. Gyarados lleva la espina entera puesta a mano en posturas.js.
- Morpeko: el modelo de la fuente era el voraz (`Morpeko-Hangry`); el normal se repintó y se le puso cara nueva.
- Al pegar no sale ningún número encima del Pokémon (lo pidió Alex): se ve en la barra y se lee en el texto. Al debilitarse no llega al suelo: el rayo de la Ball se lo lleva a media caída.

- Quien juega elige cómo verlo (2D, Campo Libre o Gran Coliseo) en cualquier aparato, antes o en mitad del combate: `VISTAS` en combates-ui.js. Solo se descarga el juego elegido, y cada uno guarda su calidad.
- La escena nunca decide el resultado: la vida sale de `turnos.js`. Si falla un dibujo, el combate sigue.
- Ninguno en T: el preparador baja los brazos, quita piezas sueltas y pone un esqueleto sencillo a los que vienen sin huesos (lista FORMA). Los retoques a mano van en RETOQUES.
- Los que no tienen modelo en ninguna fuente llevan `figura: true` en modelos.json: su dibujo oficial de frente y de espaldas con volumen (`scripts/combate3d/figuras.mjs`), que mira siempre a la cámara. No se inventan modelos (Palafin usa el de Finizen, que es casi igual). Si un modelo no carga, sale su imagen.
- **La mitad de los modelos (`fuente: propio/…` en modelos.json) son los de Leyendas Pokémon: Z-A**, bajados de The Models Resource (https://models.spriters-resource.com/nintendo_switch/pokemonlegendsza/; gracias a quienes los extrajeron y montaron sus texturas). Se bajan a mano los ZIP de `scripts/combate3d/propios/lista.json`, `propios/todo.mjs` los convierte y `modelos.mjs --propios=carpeta` los prepara: toman la postura y la espera de su especie, hueso a hueso. Los originales no se guardan aquí (1 GB). Sin `--propios` se usa la fuente de antes.
- Solo se cambió un modelo si el nuevo se veía mejor, comparándolos uno a uno: los que se quedaron como estaban van en `VIEJOS`. Retoques en `RETOQUES_PROPIOS`; `SOBRA` quita lo que el juego solo enseña en un ataque; `QUIETOS` conservan su postura.
- Montados a mano en `RETOQUES_PROPIOS`: `pega` y `remata` enganchan piezas (antes y después de colocar las cadenas), `guia` con `hilo` lleva una cadena de huesos por unos puntos (la liana de Mega-Victreebel, los brazos y la cola de Runerigus), `moldea` cambia una forma y `mueven` dice qué ondea solo. La lava de Mega-Heatran se funde en su textura en `propios/de-zip.mjs`.
- **Variocolor (shiny)**: mismo modelo con otras texturas, todas en un `.webp` (`raro` en modelos.json) que solo se descarga si el Pokémon es shiny. En los nombres se marca con un asterisco: `Charizard*` (también en la galería). El dato sale del equipo (`brillo`) y lo pasa el motor del combate. Los de `VIEJOS` no lo tienen y salen con su color normal.
- Los de `switch/…` se colocan con su propia animación de espera y sus ojos se pintan a mano (lista OJOS).
- La postura y la espera son las del juego: `scripts/combate3d/postura.mjs` las pasa del modelo de Switch al nuestro, hueso a hueso (o le injerta los huesos si no tiene). Van en la animación `espera` de cada `.glb` y los gestos de ataque se suman encima. Quien no la tiene (`espera` falta en `modelos.json`) respira con el movimiento calculado de `escena3d.js`.
- Quien no tiene animación de su especie (`espera: 'prestada'`) conserva su postura y toma el movimiento de otro parecido: `PRESTAMO` en `modelos.mjs`. Las formas que solo cambian de color usan `matiz`.
- Los que no tienen modelo se pueden sacar de un vídeo girándolos en el juego (`scripts/combate3d/video/todo.mjs`): talla la forma con la silueta de cada ángulo y proyecta encima el fotograma del ángulo desde el que se mira (`proyecta` y `angulo` en escena3d.js; en modelos.json, `vistas` y `camara`). Cada vídeo lleva su `.json`: qué zona ocupa, qué fotogramas dan una vuelta entera, iconos fijos de la pantalla para quitar el pulso y colores [grabado, oficial]. Se graba a pantalla completa, una vuelta lenta y entera, el cuerpo entero a la vista y fondo que no se parezca al Pokémon.
- Castform sol, lluvia y nieve, Rotom Lavado, Stunfisk de Galar, Floette Eterna, Perrserker, Mr. Rime y Sinistcha usan la forma de Pokémon HOME, que viene en blanco: `scripts/combate3d/video/pinta.mjs` les da el color del dibujo oficial (y `pinta-sinistcha.mjs`, el cuenco sacado de su vídeo con `redondos.mjs`). El resultado está en `video/fuentes/`.
- Ahora mismo no hay ninguna figura plana. Los demás sin modelo usan su dibujo oficial también de espaldas, girado hacia el rival; a los que miran de frente se les quita la cara (`CARAS` en figuras.mjs).
- Las figuras (`figura: true`) llevan un hueso `m…` en cada punta de su silueta para que ondeen: `volumen.mjs`.
- Los entrenadores salen del dibujo del perfil redibujado con trazos limpios (`trazos.mjs`) y llevan un hueso `m…` en cada mano, pelo, capa o bajo de abrigo (`volumen.mjs`, tipo `persona`). `entrenadores.js` elige el brazo que lanza por el color de la mano. Para revisarlos: `node combates/entrenadores-3d.mjs pc|movil salida.jpg nombre nombre…`.
- En la carpeta de Switch la numeración no siempre es la de la Pokédex: `EN_SWITCH` de `modelos.mjs`. Para ver qué hay en un archivo: `node modelos.mjs --salida=carpeta @0846`.
- Para revisar muchos de un vistazo: `node combates/galeria-3d.mjs salida.jpg oficial nombre nombre…` (nombre en rojo: sin espera propia; `oficial` pone delante su dibujo para comparar; `@lista.txt` lee los nombres).
- Copiar la postura del modelo de Switch no siempre mejora: los de `ORIGEN` (y los que llevan `sinClip`) conservan la suya. `TAL=1` los saca todos tal como vienen, para comparar.
- **El color va siempre después de `modelos.mjs`**, porque rehacer un modelo le devuelve el color de su fuente. Primero se mide contra el dibujo oficial (`node combates/colores-3d.mjs medida.json oficial=carpeta nombre…`) y luego se corrige (`node scripts/combate3d/colores.mjs medida.json nombre…`). Los que el emparejado no acierta van a mano en `PARES`.
- Los modelos son de Nintendo, Creatures y GAME FREAK. La licencia que ponga quien los subió no cambia eso.
- En los golpes con contacto, Gran Coliseo pone la cámara tras el hombro de quien ataca y corta de plano; en Campo Libre quien ataca llega de costado (`m.flanco`). Los fondos 2D de playa, cueva y agua (`combates-fondos`) salen de los decorados 3D de Zafiro.

## Combates vivos (2-1-2027)
- **Reposo**: seis de cada diez modelos repetían su espera en 2,5 s o menos. `respira` (escena3d.js) alarga las cortas y cambia su rapidez y su fuerza en cada vuelta; `capricho` hace un gesto distinto cada 5-10 s, sin repetir el último ni coincidir con otro Pokémon. `cansado` (un cuarto de la vida o menos) lo encorva. Se mide con `scripts/combate3d/mide-espera.mjs` y `combates/vida-3d.mjs`.
- **Estados en el cuerpo** (`CHISPA` en puente.js): quemado, humo; paralizado, chispas; dormido, burbujas azules; envenenado, moradas; congelado, bloque de hielo (`hiela`). Nunca se tiñe al Pokémon.
- **Pantalla gigante**: siempre con imagen, en todas las calidades. En baja era una lámina morada. Pasa por los Pokémon, los entrenadores, la grada y el campo (`sale` en pc.js).
- **Cámara viva** (`m.paseo`, pref `camara`): si nadie toca nada en diez segundos, enseña a alguien 3,4 s y vuelve. Nunca mientras se elige objetivo ni con la ventana de datos abierta.
- **Coliseos propios** en coliseos.js (`marea`, `fragua`): colores, suelo, cielo, emblema de las banderas y decorado. El three.js va recortado: sin formas extruidas ni octaedros. Sus fotos: `scripts/combate3d/fotos-coliseo.mjs`.
- **Efectos**: `frente` (ondas), `ola` en energia.js, `choque` (contacto), `lasca` (roca) y `aliento` (base de todos los de apoyo). Tras tocarlos, medir los 522 con `combates/mide-efectos.mjs` (APOYO=1 para los de estado) y leerlo con `combates/resume-efectos.mjs`.

## Repaso modelo a modelo (2-1-2027)
- **Modelos**: `scripts/combate3d/mide-modelos.mjs` mide los 464 (silueta contra su dibujo, simetría, estirones, tirones, vaivén, partes quietas) y `resume-modelos.mjs` dice quién falla. `calor-modelos.mjs` saca la hoja para mirarlos. Un parecido bajo casi siempre es otra pose, no un fallo: mirar antes de tocar.
- **calmas.js** se hace solo: medir, `node scripts/combate3d/calma.mjs carpeta` y volver a medir, 2 o 3 rondas. No se edita a mano.
- **Entrenadores**: `combates/mide-entrenadores.mjs`. `relaja` (entrenadores.js) les baja los brazos hasta la cadera; `AFLOJA` acorta los gestos de quien se estira.
- **Clima y campo**: `combates/mide-campo.mjs`, en los 14 escenarios. Leer el lienzo justo después de pintar: tras una pausa ya está vacío.
- **Ajustes del combate**: zoom en los ataques (`m.plano` en puente.js), textos grandes (`ar-letras`), volumen (`vol`) y cámara viva. Prueba: `AJUSTES=1 FINAL=1 node combates/navegador-inspeccion.mjs revolution 390x844`.
## Retocar un modelo ya hecho (sin rehacerlo)
- `suaviza.mjs Nombre[:ángulo]`: quita las facetas y junta puntos repetidos.
- `retinta.mjs Nombre` con su receta en `recetas.mjs`: pinta por sitio del cuerpo o por hueso, quita párpados o piezas, separa una pieza con otro color, acerca o encoge partes y enrosca colas. `TRES=1` para `modelos3ds`. Parte siempre de una copia sin pintar que guarda fuera del repositorio (`v11/sintinta`): si no existe, coge la que haya, así que no repetir una receta en una copia limpia del repositorio.
- Posturas nuevas en `plantas.js` / `posturas.js`: `une: { hueso: otro }` engancha a otro hueso lo que colgaba del primero.
- `MODERA` y `BOCA` (`posturas.js`): para quien se deforma al atacar o al abrir la boca.

## Público y entrenadores
- **Público del coliseo:** `gente()` (`pc-luz.js`) dibuja dieciséis personas en una sola textura, sentadas y animando. Cada espectador son dos triángulos: llenar la grada no pesa y no se descarga nada.
- **Entrenadores:** no corren ni se acercan. Su sitio sale de `entrena` en `movil.js` y `encuadre()` solo los tiene en cuenta para no cortarlos: el centro lo marcan los Pokémon.
- **Contorno de Campo Libre:** `m.linea(v)` y `uLinea` (`escena3d.js`), un trazo fino del color de cada Pokémon. Toda variante nueva hay que calentarla en `calor.js`.
