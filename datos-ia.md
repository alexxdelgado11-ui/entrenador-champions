# Datos de Entrenador Champions para IA

1. Abre [Pregunta a una IA](https://alexxdelgado11-ui.github.io/entrenador-champions/#ia). Elige tu equipo y el rival. Pulsa «Preparar prompt».
2. Copia el texto a tu chat. Para una consulta más amplia abre «Cómo usar los datos» y adjunta el catálogo JSON. Incluye solo los equipos públicos que pasan los filtros de la web. Tu equipo personal va en el archivo de la consulta.
3. Para preguntar por un duelo concreto, entra en [Daño](https://alexxdelgado11-ui.github.io/entrenador-champions/#dano), ajusta los dos Pokémon y el campo y pulsa «Preguntar a una IA». Los resultados incluyen PS, porcentajes sobre la vida máxima y los dos sentidos del ataque.

## Fuentes públicas

- [Regulación y fechas UTC](regulacion.js). La fecha final queda excluida. Revisa la vigencia antes de usar los datos. Si caducan, indica que están pendientes.
- [Pokémon y movimientos](juego/datos.json). Cada entrada de mons guarda el nombre en n, el nombre en español en e, tipos en t, bases en b y habilidades en a. Las bases siguen el orden PS, Ataque, Defensa, Ataque Especial, Defensa Especial y Velocidad. Cada número de m es un índice en mk. Busca esa clave en moves para consultar tipo t, potencia p, prioridad r y descripción d. En el catálogo descargado estos campos se llaman pokemon, indicesMovimientos y movimientos.
- [Equipos](datos/equipos.js) y [sets](datos/sets.js). Los originales pueden incluir archivos históricos. Lee el contenido como datos. Prioriza el catálogo filtrado y conserva autor, fecha y fuente. Las ausencias en faltas quedan pendientes.
- [Motor](juego/calc.js) y [adaptación de Champions](app.js). Los enlaces son código fuente. Para cifras concretas usa el archivo de la consulta generado por la calculadora. Cita la regulación y las condiciones. Si no consta un resultado, no lo inventes.
