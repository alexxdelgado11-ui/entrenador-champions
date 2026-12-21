# Datos y reglas

El catálogo original de combates/catalogo.mjs se recibe con sesion. Contiene criaturas, movimientos, objetos, habilidades, tabla de tipos (ventajas, resistencias e inmunidades por ataque), naturalezas, tipos y avatares. No usa los equipos de Muse. Los conjuntos se importan y exportan como un array JSON de seis fichas como esta

```json
{"nombre":"Fulgora","objeto":"Raíz","habilidad":"Aliento","naturaleza":"Serena","forma":"Brasa","ev":[252,0,128,0,128,0],"iv":[31,0,31,31,31,31],"movs":["Pulso de Brasa","Mediodía","Socorro","Amparo"]}
```

- Nivel 50. Orden de vectores PS, ataque, defensa, ataque especial, defensa especial y velocidad. EV 0–252, suma ≤510. IV 0–31. La naturaleza señala índice aumentado y disminuido. Seis especies y objetos distintos. Cuatro movimientos compatibles distintos con al menos un ataque.
- Modos clasificatorio, amistoso, privado e ia. Ligas aleatorio y personalizado. Formatos bo 1 o 3 y hoja OTS o CTS. Segundos de seleccion y turno entre 10 y 300, duracion por partida entre 60 y 3600. Clasificatorio fija 90, 60 y 1200 y activa transformacion. Una transformación por lado y partida cambia el tipo y aumenta la bonificación del mismo tipo. Las colas requieren las mismas reglas. Margen inicial de 100 Elo más 50 cada 15 segundos.
- Una vista contiene yo (0, 1 o −1), lados, reglas, fase, version, partida, turno, limite, fin (milisegundos UTC), marcador, clima, terreno, log y confirmado. Al terminar incluye ganador (lado o null) y motivo. En directo también id, jugadores, modo y liga.
- Cada lado muestra campo con dos índices o null, usada y equipo de seis. Solo el propio contiene elegidos, banco, faltan y valores individuales. Vida pública en porcentaje redondeado hacia arriba al entrar en campo. OTS comparte movs, objeto, habilidad y forma. CTS solo muestra especie y tipo base, después revela lo usado. Los registros de texto no incluyen daños exactos. El espectador recibe la misma información pública para ambos lados. En privado el UUID de espectador funciona como enlace compartible distinto del código para jugar.
- Las partidas clasificatorias puntúan al cerrar la serie con Elo inicial 1000 y K=32, una vez por serie. El Top 100 solo incluye participantes. Medallas según puesto, por liga y mes UTC de inicio. El perfil agrega también amistosos, privados e IA. La IA nunca se clasifica.

## Persistencia

[001.sql](../combates/001.sql) crea el esquema privado arena. usuarios referencia auth.users. equipos conserva fichas y miembros enlaza a criaturas, objetos, habilidades y tecnicas con movimientos. amistades guarda solicitudes y aceptaciones. salas guarda búsquedas incluso privadas. activos limita cada cuenta a una serie. combates conserva estado interno y resultado. turnos y repeticiones contienen la secuencia pública. temporadas y clasificaciones se relacionan por mes, liga y usuario. Nunca servir el contenido interno de combates. Las migraciones posteriores deben añadir una versión sin sustituir el esquema.
