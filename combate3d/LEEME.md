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
| efectos.js | Partículas, rayos, marcas de golpe, picos y lo que deja cada tipo. Todo dibujado por código. |
| movil.js, movil.css | Solo móvil: campo de hierba. |
| pc-tarjetas.css, movil-tarjetas.css | Tarjetas de vida, ataques y avisos de clima dentro de Combates: Battle Revolution en PC, Zafiro Alfa en móvil. Solo con el 3D puesto. |
| ambiente.js | Clima, campos y Espacio Raro en la escena. |
| pc.js, pc.css | Solo ordenador: los dos coliseos, las cámaras y los marcos. |
| pc-entrenadores.js | Solo ordenador: los dos entrenadores, con el aspecto del avatar del perfil (lista ASPECTO). Quien no está sale como silueta con su nombre. |
| partida.js | Convierte una partida de «Tus partidas» en guion para el visor (`?partida=1`). |
| pc-luz.js | Solo ordenador: piel con volumen, reflejo del suelo, resplandor, golpes y público. |
| plano.js | Versión 2D. |
| guardado.js | Modelos guardados en el navegador y límite de espacio (40 MB en móvil, 80 MB en PC). |
| modelos/ | Modelos ligeros y `modelos.json` (peso, fuente y autor). Se generan con `scripts/combate3d/modelos.mjs`. |
| motor/three.js | three.js recortado. Se genera con `scripts/combate3d/motor.mjs`. |

Reglas:

- El móvil no importa `pc.*` ni el ordenador `movil.*`.
- La escena nunca decide el resultado: la vida sale de `turnos.js`. Si falla un dibujo, el combate sigue.
- Ninguno en T: el preparador baja los brazos, quita piezas sueltas y pone un esqueleto sencillo a los que vienen sin huesos (lista FORMA). Los retoques a mano van en RETOQUES.
- Un Pokémon sin modelo sale con su imagen. No se inventan modelos.
- Los modelos son de Nintendo, Creatures y GAME FREAK. La licencia que ponga quien los subió no cambia eso.
