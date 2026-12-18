/* ============================================================
   NOVEDADES  ·  datos/novedades.js
   ------------------------------------------------------------
   Todo lo que cambia cada día está en este archivo:
     1. Fecha y regulación        6. Vídeos
     2. Los más usados            7. Torneos
     3. Sets destacados           8. Noticias
     4. Lo que se juega en cada país   9. Novedades del juego
     5. Canales                  10. Contacto y anuncios
   Los equipos para copiar están en  datos/equipos.js

   REGLAS PARA NO ROMPER NADA
   · Cambia solo lo que va entre comillas "así" y los números.
   · Cada línea acaba en coma, menos la última de su lista.
   · Si el texto lleva comillas dentro, usa «estas».
   · Fechas siempre así: "2026-12-17" (año-mes-día).
   · Si no sabes un dato, déjalo vacío "". La página pone «pendiente».
   · Lo que acaba en _en es el texto en inglés. Si falta, sale en español.
   · Antes de subir, abre revisar.html: te dice si hay algo mal y dónde.
   ============================================================ */
window.NOVEDADES = {

 /* 1. FECHA Y REGULACIÓN. Cambia la fecha cada vez que actualices. */
 actualizado: "2026-12-18",
 regulacion: "M-D",

 /* 2. LOS MÁS USADOS. De más a menos: ["Pokémon", % de equipos que lo llevan, % de victorias] */
 masUsados: {
  fecha: "2026-12-18",
  muestra: 6844, /* cuántos equipos se han contado */
  fuente: "Pikalytics",
  enlace: "https://www.pikalytics.com/pokedex/championstournaments",
  lista: [
   ["Rillaboom", 59.7, 50.6],
   ["Sneasler", 39.74, 51.8],
   ["Heatran", 30.17, 49.1],
   ["Primarina", 24.39, 49.6],
   ["Whimsicott", 23, 49.5],
   ["Basculegion", 21.6, 53],
   ["Raichu-Mega-Y", 21.43, 52],
   ["Regidrago", 21.41, 49.9],
   ["Incineroar", 18.54, 51.2],
   ["Regieleki", 17.26, 47.1],
   ["Froslass-Mega", 17.11, 51.1],
   ["Farigiraf", 14.77, 50.1],
   ["Charizard-Mega-Y", 14.28, 52.5],
   ["Kingambit", 13.82, 53.6],
   ["Gholdengo", 12.27, 50],
   ["Floette-Mega", 11.51, null],
   ["Garchomp", 10.75, 50.1],
   ["Salamence-Mega", 10.4, 52.5],
   ["Staraptor-Mega", 10.39, 51],
   ["Heatran-Mega", 8.07, 44.7],
   ["Ninetales-Alola", 7.19, 48],
   ["Archaludon", 6.78, 50.3],
   ["Pelipper", 6.6, 49.6],
   ["Garchomp-Mega-Z", 6.12, 49.3],
   ["Sinistcha", 5.52, 49.7]
  ]
 },

 /* 3. SETS DESTACADOS de la portada. Van rotando solos. Añade o quita los que quieras.
       puntos: [PS, Ataque, Defensa, At. Esp., Def. Esp., Velocidad], 66 en total. */
 destacados: [
  { pokemon: "Sneasler", objeto: "Hierba Blanca", habilidad: "Liviano", naturaleza: "Adamant", movimientos: ["Sorpresa", "Garra Nociva", "A Bocajarro", "Protección"], puntos: [2, 32, 0, 0, 0, 32], motivo: "Pega fuerte y, al gastar su objeto, dobla la velocidad.", motivo_en: "Hits hard, and doubles its Speed once its item is used up.", fecha: "2026-12-17", fuente: "Pikalytics", enlace: "https://www.pikalytics.com/pokedex/championstournaments" },
  { pokemon: "Rillaboom", objeto: "Chaleco Asalto", habilidad: "Herbogénesis", naturaleza: "Adamant", movimientos: ["Sorpresa", "Mazazo", "Fitoimpulso", "Fuerza Equina"], puntos: [30, 16, 1, 0, 19, 0], motivo: "Frena con Sorpresa y golpea antes que nadie con Fitoimpulso.", motivo_en: "Stops foes with Fake Out and strikes first with Grassy Glide.", fecha: "2026-12-17", fuente: "Pikalytics", enlace: "https://www.pikalytics.com/pokedex/championstournaments" },
  { pokemon: "Heatran", objeto: "Baya Acardo", habilidad: "Absorbe Fuego", naturaleza: "Modest", movimientos: ["Onda Ígnea", "Cañón Resplandor", "Tierra Viva", "Protección"], puntos: [27, 0, 0, 28, 0, 11], motivo: "Aguanta mucho y quema a casi todo con sus ataques de fuego.", motivo_en: "Takes hits well and burns almost everything with Fire moves.", fecha: "2026-12-17", fuente: "Pikalytics", enlace: "https://www.pikalytics.com/pokedex/championstournaments" },
  { pokemon: "Primarina", objeto: "Restos", habilidad: "Voz Fluida", naturaleza: "Modest", movimientos: ["Protección", "Paz Mental", "Fuerza Lunar", "Vozarrón"], puntos: [32, 0, 14, 5, 0, 15], motivo: "Resiste bien y hace daño a los dos rivales a la vez.", motivo_en: "Sturdy, and damages both opponents at once.", fecha: "2026-12-17", fuente: "Pikalytics", enlace: "https://www.pikalytics.com/pokedex/championstournaments" },
  { pokemon: "Whimsicott", objeto: "Banda Aguante", habilidad: "Bromista", naturaleza: "Timid", movimientos: ["Fuerza Lunar", "Viento Afín", "Otra Vez", "Protección"], puntos: [2, 0, 0, 32, 0, 32], motivo: "Pone Viento Afín antes que nadie y tu equipo va más rápido.", motivo_en: "Sets Tailwind before anyone moves, so your team is faster.", fecha: "2026-12-17", fuente: "Pikalytics", enlace: "https://www.pikalytics.com/pokedex/championstournaments" },
  { pokemon: "Basculegion", objeto: "Pañuelo Elección", habilidad: "Adaptable", naturaleza: "Jolly", movimientos: ["Envite Acuático", "Homenaje Póstumo", "Viraje", "Acua Jet"], puntos: [0, 32, 1, 0, 1, 32], motivo: "Cuantos más compañeros caen, más daño hace al final.", motivo_en: "The more teammates have fainted, the harder it hits.", fecha: "2026-12-17", fuente: "Pikalytics", enlace: "https://www.pikalytics.com/pokedex/championstournaments" },
  { pokemon: "Regieleki", objeto: "Banda Aguante", habilidad: "Transistor", naturaleza: "Timid", movimientos: ["Electrotela", "Voltiocambio", "Rayo", "Protección"], puntos: [2, 0, 0, 32, 0, 32], motivo: "Es el más rápido del juego y baja la velocidad del rival.", motivo_en: "The fastest in the game, and it slows opponents down.", fecha: "2026-12-17", fuente: "Pikalytics", enlace: "https://www.pikalytics.com/pokedex/championstournaments" },
  { pokemon: "Farigiraf", objeto: "Baya Zidra", habilidad: "Cola Armadura", naturaleza: "Calm", movimientos: ["Psíquico", "Refuerzo", "Espacio Raro", "Protección"], puntos: [29, 0, 14, 0, 23, 0], motivo: "Pone Espacio Raro y bloquea los ataques con prioridad.", motivo_en: "Sets Trick Room and blocks priority moves.", fecha: "2026-12-17", fuente: "Pikalytics", enlace: "https://www.pikalytics.com/pokedex/championstournaments" },
  { pokemon: "Latias", objeto: "Latiasite", habilidad: "Levitación", naturaleza: "Timid", movimientos: ["Bola Neblina", "Protección", "Pulso Dragón", "Viento Afín"], puntos: [20, 0, 0, 21, 0, 25], motivo: "Pone Viento Afín, aguanta muy bien y pega con fuerza.", motivo_en: "Sets Tailwind, takes hits very well and hits hard.", fecha: "2026-12-17", fuente: "Pikalytics", enlace: "https://www.pikalytics.com/pokedex/championstournaments" },
  { pokemon: "Registeel", objeto: "Restos", habilidad: "Cuerpo Puro", naturaleza: "Impish", movimientos: ["Cabeza de Hierro", "Plancha Corporal", "Defensa Férrea", "Protección"], puntos: [32, 0, 10, 0, 24, 0], motivo: "Sube sus defensas hasta que casi nadie lo tumba.", motivo_en: "Raises its defenses until almost nobody can beat it.", fecha: "2026-12-17", fuente: "Pikalytics", enlace: "https://www.pikalytics.com/pokedex/championstournaments" },
  { pokemon: "Dondozo", objeto: "Restos", habilidad: "Ignorante", naturaleza: "Adamant", movimientos: ["Envite Acuático", "Oído Cocina", "Plancha Corporal", "Protección"], puntos: [32, 32, 0, 0, 2, 0], motivo: "Con Tatsugiri al lado sube todas sus características.", motivo_en: "With Tatsugiri next to it, all its stats go up.", fecha: "2026-12-17", fuente: "Pikalytics", enlace: "https://www.pikalytics.com/pokedex/championstournaments" },
  { pokemon: "Archaludon", objeto: "Chaleco Asalto", habilidad: "Firmeza", naturaleza: "Calm", movimientos: ["Electrorrayo", "Pulso Dragón", "Cañón Resplandor", "Alarido"], puntos: [32, 0, 1, 2, 20, 11], motivo: "Con lluvia ataca en el mismo turno y sube su ataque especial.", motivo_en: "In rain it attacks right away and raises its Sp. Atk.", fecha: "2026-12-17", fuente: "Pikalytics", enlace: "https://www.pikalytics.com/pokedex/championstournaments" }
 ],

 /* 4. LO QUE SE JUEGA EN CADA PAÍS. Escribe el resumen con tus palabras y enlaza la fuente.
       pokemon: los que más destacan allí, por ejemplo ["Rillaboom", "Sneasler"].
       Con el resumen vacío, el país sale como «pendiente». */
 paises: [
  { pais: "Japón", resumen: "En Japón manda el núcleo Rillaboom, Sneasler y Heatran. Heatran casi no megaevoluciona: más de la mitad lleva Baya Kouba para aguantar Tierra, y Rillaboom lleva Chaleco Asalto en torno al 80 %. Whimsicott con Regidrago y Primarina suben, mientras el «sushi» de Dondozo y Tatsugiri baja.", resumen_en: "In Japan the core is Rillaboom, Sneasler and Heatran. Heatran rarely Mega Evolves: over half hold a Shuca Berry to survive Ground moves, and around 80% of Rillaboom hold an Assault Vest. Whimsicott with Regidrago and Primarina are rising, while the Dondozo and Tatsugiri «sushi» is falling.", pokemon: ["Rillaboom", "Sneasler", "Heatran", "Whimsicott", "Primarina"], fecha: "2026-12-17", fuente: "pokedb", enlace: "https://champs.pokedb.tokyo/pokemon/list?rule=1" },
  { pais: "Estados Unidos", resumen: "Estados Unidos aporta volumen y variedad: regionales de más de 1.000 jugadores Masters y decenas de torneos online. El 17 de diciembre Evan M ganó el Tenki's Cart Weekly #131, de 84 jugadores, con Mega Floette Eterna, Mega Raichu Y, Basculegion, Rillaboom, Incineroar y Volcarona.", resumen_en: "The United States brings volume and variety: Regionals with over 1,000 Masters players and dozens of online tournaments. On 17 December Evan M won the 84-player Tenki's Cart Weekly #131 with Mega Eternal Floette, Mega Raichu Y, Basculegion, Rillaboom, Incineroar and Volcarona.", pokemon: ["Floette-Mega", "Raichu", "Basculegion", "Rillaboom", "Volcarona"], fecha: "2026-12-18", fuente: "PTCGP Hub", enlace: "https://ptcgphub.com/champions/tournaments/6b1c22d30b0fde77631db5f4/" },
  { pais: "Brasil", resumen: "En Brasil se juegan brackets online grandes en horario americano. Flaneurx ganó el Off Meta Fight Club #15 con un equipo raro de Rotom Lavadora, Garchomp, Jolteon, Mega Charizard Y, Gliscor y Mega Sceptile, y Brasil fue cuarto en el Mundial Masters y acoge el Internacional de Latinoamérica.", resumen_en: "Brazil runs big online brackets in American time zones. Flaneurx won Off Meta Fight Club #15 with an unusual team of Wash Rotom, Garchomp, Jolteon, Mega Charizard Y, Gliscor and Mega Sceptile, and Brazil placed fourth at Worlds Masters and hosts the Latin America International.", pokemon: ["Rotom-Wash", "Garchomp", "Jolteon", "Charizard", "Gliscor", "Sceptile"], fecha: "2026-12-18", fuente: "PTCGP Hub", enlace: "https://ptcgphub.com/champions/tournaments/6b1f44990b0fde77631db8a9/" },
  { pais: "España", resumen: "España rinde por encima de su tamaño: quinto puesto en el Mundial Masters y cuarto en el Internacional de Latinoamérica. El 17 de diciembre Begonia17 quedó segundo en el semanal de Londres con lluvia de Pelipper, Mega Golisopod y Mega Raichu Y, tras el triunfo de Arzcher en el Alpensee Tour del 16.", resumen_en: "Spain punches above its weight: fifth at Worlds Masters and fourth at the Latin America International. On 17 December Begonia17 finished second at the London weekly with rain built on Pelipper, Mega Golisopod and Mega Raichu Y, after Arzcher won the 16 December Alpensee Tour.", pokemon: ["Pelipper", "Golisopod", "Raichu", "Archaludon", "Basculegion"], fecha: "2026-12-18", fuente: "Pokémon Helper", enlace: "https://pokemonhelper.com/en/news/2026-12-17-london-corviknights-vgc-weekly-tour-26-reg-m-d-7470ff-results" },
  { pais: "Italia", resumen: "Italia aporta creadores que explican el porqué, como Francesco Pardini, que emite análisis de M-D casi a diario. ZerkomVGC ganó el Alpensee Tour del 9 de diciembre con sol: Whimsicott, Regidrago y Mega Charizard Y, un núcleo que luego se repitió en varios top.", resumen_en: "Italy brings creators who explain the why, such as Francesco Pardini, streaming M-D analysis almost daily. ZerkomVGC won the 9 December Alpensee Tour with sun: Whimsicott, Regidrago and Mega Charizard Y, a core that later repeated in several top cuts.", pokemon: ["Whimsicott", "Regidrago", "Charizard"], fecha: "2026-12-17", fuente: "Pokémon Helper", enlace: "https://pokemonhelper.com/en/news/2026-12-09-alpensee-tour-reg-m-d-87-4ce8ca-results" },
  { pais: "Francia", resumen: "Francia tiene la escena local presencial más densa de Europa, con copas de liga casi cada fin de semana. Su seña reciente es la lluvia con Mega Golisopod y Mega Raichu X de Louis Fontvieille, ganador del Regional de Niza.", resumen_en: "France has Europe's densest local in-person scene, with League Cups almost every weekend. Its recent signature is Louis Fontvieille's rain with Mega Golisopod and Mega Raichu X, winner of the Nice Regional.", pokemon: ["Golisopod", "Raichu", "Pelipper"], fecha: "2026-12-17", fuente: "VGC France", enlace: "https://www.vgc-france.org/t1452-2026-12-19-60-beauvais-coupe-defi-vg-go-defi-tcg-coupe-cadoizo" },
  { pais: "Alemania", resumen: "Alemania es el mejor laboratorio semanal de Europa: el Alpensee Tour y el Kampfstube juegan a mejor de tres con equipos públicos cada semana. En la primera edición M-D ganó un equipo con Regirock, algo que no se veía en otros sitios.", resumen_en: "Germany is Europe's best weekly laboratory: the Alpensee Tour and Kampfstube play best-of-three with public teams every week. The first M-D edition was won by a team with Regirock, something not seen elsewhere.", pokemon: ["Regirock", "Rillaboom", "Sneasler"], fecha: "2026-12-17", fuente: "PokePro", enlace: "https://pokepro.co/de/tournament/alpensee-tour-86/" },
  { pais: "Reino Unido", resumen: "Reino Unido tiene su torneo online semanal en Londres y acoge el Internacional de Europa. El 17 de diciembre IbrahimM ganó esa edición, de 53 jugadores, con Regidrago, Mega Metagross e Indeedee hembra en campo psíquico, y j29reborn quedó cuarto.", resumen_en: "The United Kingdom has its weekly online tournament in London and hosts the Europe International. On 17 December IbrahimM won that 53-player edition with Regidrago, Mega Metagross and Indeedee-F in Psychic Terrain, and j29reborn finished fourth.", pokemon: ["Regidrago", "Metagross", "Indeedee-F", "Quaquaval", "Talonflame"], fecha: "2026-12-18", fuente: "Pokémon Helper", enlace: "https://pokemonhelper.com/en/news/2026-12-17-london-corviknights-vgc-weekly-tour-26-reg-m-d-7470ff-results" },
  { pais: "Corea del Sur", resumen: "Corea mezcla individuales y dobles en los mismos eventos locales y su mercado móvil es enorme, así que lo que se pone de moda allí puede tardar en verse fuera por el idioma. Su torneo de selección lo ganó HyungJun Kwon con Mega Raichu Y y Mega Camerupt en Espacio Raro.", resumen_en: "South Korea mixes singles and doubles at the same local events and its mobile market is huge, so trends there can take time to surface elsewhere because of the language. HyungJun Kwon won its selection tournament with Mega Raichu Y and Mega Camerupt in Trick Room.", pokemon: ["Raichu", "Camerupt"], fecha: "2026-12-17", fuente: "Pokémon Helper", enlace: "https://www.pokemonhelper.com/en/news/2026-11-22-2026-476030-results" },
  { pais: "Taiwán", resumen: "Taiwán aporta la Sheep Cup, el torneo asiático a mejor de tres más accesible desde fuera, y resultados de Asia antes de que Europa despierte. En la edición M-D ganó AKImain con arena: Tyranitar, Excadrill, Gholdengo, Milotic, Sinistcha y Staraptor.", resumen_en: "Taiwan brings the Sheep Cup, the most accessible Asian best-of-three tournament from outside, and Asian results before Europe wakes up. AKImain won the M-D edition with sand: Tyranitar, Excadrill, Gholdengo, Milotic, Sinistcha and Staraptor.", pokemon: ["Tyranitar", "Excadrill", "Gholdengo", "Milotic"], fecha: "2026-12-17", fuente: "Pokémon Helper", enlace: "https://pokemonhelper.com/en/news/2026-12-13-sheep-cup16reg-m-dtwd600-to-1st-4d233d-results" },
  { pais: "Latinoamérica", resumen: "Latinoamérica tiene calendario propio de torneos oficiales y de comunidad, con México como una de sus escenas fuertes y el Regional de Puebla con 333 jugadores Masters. Perú fue subcampeón Senior del Mundial y finalista en Puebla.", resumen_en: "Latin America has its own calendar of official and community tournaments, with Mexico as one of its strong scenes and the Puebla Regional drawing 333 Masters players. Peru was Senior Worlds runner-up and a Puebla finalist.", pokemon: ["Rillaboom", "Sneasler", "Heatran"], fecha: "2026-12-17", fuente: "LatAm VGC Hub", enlace: "https://latam-vgc-hub.canolabs.dev/calendar?status=completed&season=2027&tier=official&country=MX" }
 ],

 /* 5. CANALES DE YOUTUBE. El nombre sale enlazado a su canal. */
 canales: [
  { nombre: "LenVGC", enlace: "https://www.youtube.com/@lenvgc", pais: "" },
  { nombre: "Riopaser", enlace: "https://www.youtube.com/@Riopaser", pais: "" },
  { nombre: "PokeAlex", enlace: "https://www.youtube.com/@pokealexvgc", pais: "" },
  { nombre: "CybertronVGC", enlace: "https://www.youtube.com/@cybertronvgc", pais: "" },
  { nombre: "James Baek", enlace: "https://www.youtube.com/@jameswbaekpkmn", pais: "" },
  { nombre: "THATSAplusONE", enlace: "https://www.youtube.com/@thatsaplusone", pais: "" },
  { nombre: "TheBattleRoom", enlace: "https://www.youtube.com/@battleroom", pais: "" },
  { nombre: "Play! Pokémon", enlace: "https://www.youtube.com/@playpokemon", pais: "" },
  { nombre: "WolfeyVGC", enlace: "https://www.youtube.com/@WolfeyVGC", pais: "" },
  { nombre: "EwokPadawan", enlace: "https://www.youtube.com/@EwokCompetitivo", pais: "" },
  { nombre: "SBBerni", enlace: "https://www.youtube.com/@SBBerni", pais: "" },
  { nombre: "IanVGC Live", enlace: "https://www.youtube.com/@IanVgcLive", pais: "" },
  { nombre: "JoseRockzVGC", pais: "" },
  { nombre: "Francesco Pardini", pais: "Italia" },
  { nombre: "Yanagi", pais: "Japón" },
  { nombre: "Viera", enlace: "https://www.youtube.com/channel/UCfB8TO0f3iIT43myKEqd1JA", pais: "Japón" },
  { nombre: "Flame", pais: "Japón" },
  { nombre: "Elm", pais: "Japón" },
  { nombre: "TeraSquare", pais: "Japón" },
  { nombre: "Kinugawa", enlace: "https://www.youtube.com/channel/UCOuHwwosD_IIEl6Fw_556pA", pais: "Japón" },
  { nombre: "Umbra", enlace: "https://www.youtube.com/channel/UClzR8abnbiVOJHcnjL6U0xQ", pais: "Japón" },
  { nombre: "VGC France", enlace: "https://www.youtube.com/@vgc_france", pais: "Francia" },
  { nombre: "JuanfiVGC", pais: "" },
  { nombre: "PokeaimMD", pais: "Estados Unidos" },
  { nombre: "Chris Jones Gaming", enlace: "https://www.youtube.com/@chrisjonesgamingnetwork", pais: "" },
  { nombre: "OscarBK", pais: "" },
  { nombre: "Leugim Gamer", pais: "" },
  { nombre: "Ruta 101", pais: "" },
  { nombre: "TM05", pais: "" },
  { nombre: "gara4poke", pais: "Japón" },
  { nombre: "The Absolian", pais: "" },
  { nombre: "GonkasVGC", pais: "" },
  { nombre: "PokeGiuseppe", pais: "Italia" },
  { nombre: "Columna Competitiva", pais: "" }
 ],

 /* 6. VÍDEOS. En «canal» pon el nombre igual que en la lista de canales. La portada los va rotando. */
 videos: [
  { titulo: "Heatran domina el nuevo meta: Las Vegas y la Regulación M-D (en español)", titulo_en: "Heatran Dominates the New Meta: Las Vegas and Regulation M-D (Spanish)", canal: "Columna Competitiva", enlace: "https://www.youtube.com/watch?v=HW7s7um3YhY", pais: "", idioma: "español", fecha: "2026-12-09" },
  { titulo: "La Regulación M-D está llena de fraudes (en español)", titulo_en: "Regulation M-D Is Full of Frauds (Spanish)", canal: "JuanfiVGC", enlace: "https://www.youtube.com/watch?v=1hiDFVZRFv0", pais: "", idioma: "español", fecha: "2026-12-05" },
  { titulo: "Rango Master en dobles con Mega Froslass y los Regis (en español)", titulo_en: "Master Rank in Doubles with Mega Froslass and the Regis (Spanish)", canal: "Leugim Gamer", enlace: "https://www.youtube.com/watch?v=hV06miK6QRw", pais: "", idioma: "español", fecha: "2026-12-04" },
  { titulo: "Equipo Psysand en M-D (en español)", titulo_en: "Psysand Team in Regulation M-D (Spanish)", canal: "OscarBK", enlace: "https://www.youtube.com/watch?v=L01p6bQnKIw", pais: "", idioma: "español", fecha: "2026-12-10" },
  { titulo: "Podcast sobre la Regulación M-D (en español)", titulo_en: "Podcast About Regulation M-D (Spanish)", canal: "Ruta 101", enlace: "https://www.youtube.com/watch?v=d7L1IJm_m4k", pais: "", idioma: "español", fecha: "2026-12-10" },
  { titulo: "Mega Latias acaba de ganar un torneo", titulo_en: "Mega Latias Just Won a Tournament", canal: "CybertronVGC", enlace: "https://www.youtube.com/watch?v=v1Pk9wrqZhc", pais: "", idioma: "inglés", fecha: "2026-12-08" },
  { titulo: "El nuevo formato de Pokémon Champions ya está aquí", titulo_en: "The NEW Pokemon Champions Format Is HERE", canal: "CybertronVGC", enlace: "https://www.youtube.com/watch?v=VRGtCo--XDk", pais: "", idioma: "inglés", fecha: "2026-12-02" },
  { titulo: "Todos los cambios de mecánicas de M-D explicados", titulo_en: "Every Mechanics Change in Pokemon Champions M-D Explained", canal: "PokeaimMD", enlace: "https://www.youtube.com/watch?v=62v7iJcyHTA", pais: "Estados Unidos", idioma: "inglés", fecha: "2026-12-06" },
  { titulo: "Regirock es un tanque absoluto", titulo_en: "Regirock Is an Absolute Tank", canal: "Chris Jones Gaming", enlace: "https://www.youtube.com/watch?v=cQXHQ9o80vI", pais: "", idioma: "inglés", fecha: "2026-12-15" },
  { titulo: "Pokémon anti-meta de M-D con código", titulo_en: "Anti-Meta Pokemon in Regulation M-D with Codes", canal: "JoseRockzVGC", enlace: "https://www.youtube.com/watch?v=a4p-ne_Z8U0", pais: "", idioma: "inglés", fecha: "2026-12-09" },
  { titulo: "Mega Latios en M-D con código", titulo_en: "Mega Latios in Regulation M-D with a Code", canal: "The Absolian", enlace: "https://www.youtube.com/watch?v=MpR_o_QwLRk", pais: "", idioma: "inglés", fecha: "2026-12-14" },
  { titulo: "Equipo M-D con ID (en japonés)", titulo_en: "Regulation M-D Team with an ID (Japanese)", canal: "gara4poke", enlace: "https://www.youtube.com/watch?v=daoljwzt-JU", pais: "Japón", idioma: "japonés", fecha: "2026-12-11" },
  { titulo: "Directo de dobles M-D de Viera (en japonés)", titulo_en: "Viera Regulation M-D Doubles Stream (Japanese)", canal: "Viera", enlace: "https://www.youtube.com/watch?v=vFPxZO0p8fs", pais: "Japón", idioma: "japonés", fecha: "2026-12-05" },
  { titulo: "Copa local francesa de VGC en Niza (en francés)", titulo_en: "French Local VGC Cup in Nice (French)", canal: "VGC France", enlace: "https://www.youtube.com/watch?v=9t1mzQ_ZlhY", pais: "Francia", idioma: "francés", fecha: "2026-12-12" },
  { titulo: "No perdí ni una partida con este equipo de Mega Blaziken (en español)", titulo_en: "I Did Not Lose a Single Game with This Mega Blaziken Team (Spanish)", canal: "PokeAlex", enlace: "https://www.youtube.com/watch?v=VXqzl_t5dgw", pais: "", idioma: "español", fecha: "2026-12-16" },
  { titulo: "Mega Garchomp Z en un equipo de lluvia (en español)", titulo_en: "Mega Garchomp Z on a Rain Team (Spanish)", canal: "EwokPadawan", enlace: "https://www.youtube.com/watch?v=qUMv5ts8MfA", pais: "", idioma: "español", fecha: "2026-12-13" },
  { titulo: "Todo sobre la Regulación M-D (en español)", titulo_en: "Everything About Regulation M-D (Spanish)", canal: "SBBerni", enlace: "https://www.youtube.com/watch?v=_0ulTY1F-jA", pais: "", idioma: "español", fecha: "2026-12-03" },
  { titulo: "Torneo con un mega legendario: Mega Heatran", titulo_en: "I Entered a Tournament with a Legendary Mega Pokemon", canal: "WolfeyVGC", enlace: "https://www.youtube.com/watch?v=d1JMY6rIOYk", pais: "", idioma: "inglés", fecha: "2026-12-05" },
  { titulo: "Decían que esta mega era mala y demostró lo contrario", titulo_en: "Top Players Said This Mega Is Bad... I Proved Them Wrong", canal: "James Baek", enlace: "https://www.youtube.com/watch?v=vUvOjMeuV6Q", pais: "", idioma: "inglés", fecha: "2026-12-03" },
  { titulo: "Los 6 mejores equipos para usar ahora mismo", titulo_en: "The 6 Best Teams YOU Can Use RIGHT NOW", canal: "IanVGC Live", enlace: "https://www.youtube.com/watch?v=0_U9wbHk7TA", pais: "", idioma: "inglés", fecha: "2026-12-07" },
  { titulo: "5 equipos únicos M-D con código", titulo_en: "5 Unique Regulation M-D Teams with Codes", canal: "JoseRockzVGC", enlace: "https://www.youtube.com/watch?v=Bok9BfqiBrE", pais: "", idioma: "inglés", fecha: "2026-12-14" },
  { titulo: "Mega Latias en M-D (en italiano)", titulo_en: "Mega Latias in Regulation M-D (Italian)", canal: "Francesco Pardini", enlace: "https://www.youtube.com/watch?v=GKdA73I8hnY", pais: "Italia", idioma: "italiano", fecha: "2026-12-10" },
  { titulo: "5 equipos de muestra M-D con código (en japonés)", titulo_en: "5 Regulation M-D Sample Teams with Codes (Japanese)", canal: "Yanagi", enlace: "https://www.youtube.com/watch?v=er2KxwGrh9w", pais: "Japón", idioma: "japonés", fecha: "2026-12-02" },
  { titulo: "Análisis semanal del meta M-D (en japonés)", titulo_en: "Weekly Regulation M-D Meta Analysis (Japanese)", canal: "Flame", enlace: "https://www.youtube.com/watch?v=6M9CGgC2pWk", pais: "Japón", idioma: "japonés", fecha: "2026-12-03" },
  { titulo: "Froslass y Regice (en japonés)", titulo_en: "Froslass and Regice (Japanese)", canal: "Elm", enlace: "https://www.youtube.com/watch?v=YMVZgpjLB10", pais: "Japón", idioma: "japonés", fecha: "2026-12-11" },
  { titulo: "Torneo semanal japonés de dobles TeraSquare (en japonés)", titulo_en: "TeraSquare Weekly Japanese Doubles Tournament (Japanese)", canal: "TeraSquare", enlace: "https://www.youtube.com/watch?v=bzH2u1VfdYo", pais: "Japón", idioma: "japonés", fecha: "2026-12-10" },
  { titulo: "10 parejas que tienes que probar en M-D", titulo_en: "10 Cores You NEED to Try In Pokémon Champions", canal: "TheBattleRoom", enlace: "https://www.youtube.com/watch?v=QXQ1Gn3jpzQ", pais: "", idioma: "inglés", fecha: "2026-12-16" },
  { titulo: "Registeel imposible de tumbar", titulo_en: "This strategy makes Registeel IMPOSSIBLE to KO", canal: "CybertronVGC", enlace: "https://www.youtube.com/watch?v=9ORElp1OUZc", pais: "", idioma: "inglés", fecha: "2026-12-15" },
  { titulo: "La mejora de Emolga", titulo_en: "The New Emolga Buff is INSANE", canal: "James Baek", enlace: "https://www.youtube.com/watch?v=kjrDHNvpPC4", pais: "", idioma: "inglés", fecha: "2026-12-15" },
  { titulo: "Su mejor equipo de M-D", titulo_en: "My BEST Team! Regulation M-D", canal: "THATSAplusONE", enlace: "https://www.youtube.com/watch?v=733ky59laI0", pais: "", idioma: "inglés", fecha: "2026-12-16" },
  { titulo: "Virizion, con una gran mejora", titulo_en: "This Pokémon Got A Major Buff", canal: "James Baek", enlace: "https://www.youtube.com/watch?v=-zbqnEjFGFU", pais: "", idioma: "inglés", fecha: "2026-12-14" },
  { titulo: "Regice, su equipo favorito ahora", titulo_en: "This is my FAVORITE team right now", canal: "CybertronVGC", enlace: "https://www.youtube.com/watch?v=Kty_9azzPh4", pais: "", idioma: "inglés", fecha: "2026-12-13" },
  { titulo: "Top 100 con un equipo de Floette (en español)", titulo_en: "Top 100 with This Floette Team (Spanish)", canal: "LenVGC", enlace: "https://www.youtube.com/watch?v=8BcfEuR8Nxk", pais: "", idioma: "español", fecha: "2026-12-11" },
  { titulo: "Cómo jugar Dondozo y Tatsugiri (en español)", titulo_en: "How to Play Dondozo and Tatsugiri (Spanish)", canal: "LenVGC", enlace: "https://www.youtube.com/watch?v=dYcOvcFG3lQ", pais: "", idioma: "español", fecha: "" },
  { titulo: "Los mejores equipos de la regulación M-D (en español)", titulo_en: "The Best M-D Teams (Spanish)", canal: "LenVGC", enlace: "https://www.youtube.com/watch?v=FlPv-XEXfgU", pais: "", idioma: "español", fecha: "2026-12-04" },
  { titulo: "Mega Camerupt gana un torneo", titulo_en: "Mega Camerupt is a VGC CHAMPION!", canal: "CybertronVGC", enlace: "https://www.youtube.com/watch?v=9o-ieqeipVk", pais: "", idioma: "inglés", fecha: "" }
 ],

 /* 7. TORNEOS. Los que ya han pasado desaparecen solos.
       tipo: "online", "presencial" u "oficial".   fecha: en hora UTC, acabada en Z.
       inscripcion: "abierta", "pronto", "agotado" o "clasif" (solo clasificados).
       abre: cuándo se abre la inscripción, si aún no está abierta. */
 torneosRevisado: "2026-12-18",
 torneosFuentes: [["Limitless", "https://play.limitlesstcg.com/tournaments/upcoming?game=VGC"], ["Victory Road", "https://victoryroad.pro/2027-season-calendar/"], ["RK9", "https://www.rk9.gg/tournaments"]],
 torneos: [
  { nombre: "Power Creep Championship", organiza: "Valkrix", tipo: "online", fecha: "2026-12-18T12:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "Top 4", apuntados: 81, enlace: "https://play.limitlesstcg.com/tournament/6b1742a910f9412be58b8333/details" },
  { nombre: "VGC Indigo League #11", organiza: "Champions International", tipo: "online", fecha: "2026-12-18T13:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "Shiny Zangoose", apuntados: 9, enlace: "https://play.limitlesstcg.com/tournament/6b1ef825d3a8bbad63669022/details" },
  { nombre: "Crown Fight Bo3 Tour #95", organiza: "Kampfstube", tipo: "online", fecha: "2026-12-18T17:15:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 17, enlace: "https://play.limitlesstcg.com/tournament/6ac969448a8383117e3e816c/details" },
  { nombre: "Champions Collective #21", organiza: "Champions Collective FR", tipo: "online", fecha: "2026-12-18T18:00:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 10, enlace: "https://play.limitlesstcg.com/tournament/6b180d6110f9412be58b899a/details" },
  { nombre: "Chadweezy95 M-D TM Ep46", organiza: "Chadweezy95", tipo: "online", fecha: "2026-12-18T20:30:00Z", pais: "Internacional", inscripcion: "abierta", premio: "20 $", apuntados: 4, enlace: "https://play.limitlesstcg.com/tournament/6b232b570b0fde77631dfa92/details" },
  { nombre: "Metal's Meteor Mash-Up #12", organiza: "Metal VGC Weeklies", tipo: "online", fecha: "2026-12-18T21:00:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 7, enlace: "https://play.limitlesstcg.com/tournament/6b1f5adad3a8bbad636694f2/details" },
  { nombre: "Friday Fight Night 86", organiza: "Team Rainbow Gaming", tipo: "online", fecha: "2026-12-18T23:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "50 $", apuntados: 69, enlace: "https://play.limitlesstcg.com/tournament/6b1d054ad3a8bbad63667e92/details" },
  { nombre: "Pokemon Dominicana Champions League #20", organiza: "Smilegazer League", tipo: "online", fecha: "2026-12-19T00:30:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 7, enlace: "https://play.limitlesstcg.com/tournament/6b2200c30b0fde77631df13b/details" },
  { nombre: "Champions League VGC December", organiza: "Battle Chateau", tipo: "online", fecha: "2026-12-19T12:00:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 50, enlace: "https://play.limitlesstcg.com/tournament/6b1a489c10f9412be58b9b99/details" },
  { nombre: "METAVGC Arena #8", organiza: "Floette Supremacy", tipo: "online", fecha: "2026-12-19T16:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "10 $", apuntados: 27, enlace: "https://play.limitlesstcg.com/tournament/6b203e62d3a8bbad63669aa7/details" },
  { nombre: "Virtual Cheese League Friendly", organiza: "SimplyGabby", tipo: "online", fecha: "2026-12-19T16:00:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 14, enlace: "https://play.limitlesstcg.com/tournament/6af4db92dcbca32da6c4ea4c/details" },
  { nombre: "Christmas Charity Tour", organiza: "The Brum Drum", tipo: "online", fecha: "2026-12-19T16:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "116 £ (5 £)", apuntados: 23, enlace: "https://play.limitlesstcg.com/tournament/6aec7b2b0c463890f304bd09/details" },
  { nombre: "Risen Open League #4", organiza: "Risen Esports VGC", tipo: "online", fecha: "2026-12-19T17:00:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 4, enlace: "https://play.limitlesstcg.com/tournament/6b01d2d5ada8eea1c94cfb1b/details" },
  { nombre: "RookideeVGC Qualifier", organiza: "RookideeVGC", tipo: "online", fecha: "2026-12-19T17:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "Shiny Archaludon", apuntados: 7, enlace: "https://play.limitlesstcg.com/tournament/6b05129cada8eea1c94d1966/details" },
  { nombre: "ApexVGC ASL League Entry Tourney", organiza: "ApexVGC", tipo: "online", fecha: "2026-12-19T20:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "Shiny Heatran", apuntados: 6, enlace: "https://play.limitlesstcg.com/tournament/6b205c64d3a8bbad63669c99/details" },
  { nombre: "VGCJer Indigo Open 3", organiza: "VGCJeremy", tipo: "online", fecha: "2026-12-19T20:00:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 17, enlace: "https://play.limitlesstcg.com/tournament/6b0f1e53ada8eea1c94d6fbf/details" },
  { nombre: "DMV Open 4", organiza: "KingDomVGC", tipo: "online", fecha: "2026-12-19T23:00:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 18, enlace: "https://play.limitlesstcg.com/tournament/6b18311f13afd1a674546c75/details" },
  { nombre: "Donuts Grand Championship Qualifier #2", organiza: "Donut's Bakery", tipo: "online", fecha: "2026-12-19T23:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "80 $", apuntados: 57, enlace: "https://play.limitlesstcg.com/tournament/6b16261613afd1a674545d12/details" },
  { nombre: "Raichu Rivalry", organiza: "Raichu Rivalry VGC", tipo: "online", fecha: "2026-12-20T00:00:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 24, enlace: "https://play.limitlesstcg.com/tournament/6b14d31775e96b8a5f6205fe/details" },
  { nombre: "Cusca Champions Weekly #23", organiza: "Cusca eSports", tipo: "online", fecha: "2026-12-20T01:00:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 2, idioma: "es", enlace: "https://play.limitlesstcg.com/tournament/6b045c13e0b5cca158bbbb73/details" },
  { nombre: "Sunday Showdown #10", organiza: "BoTS", tipo: "online", fecha: "2026-12-20T13:30:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 9, enlace: "https://play.limitlesstcg.com/tournament/6b20ed5e0b0fde77631de98b/details" },
  { nombre: "VGC Trainer School M-D #3", organiza: "VGC Trainers School", tipo: "online", fecha: "2026-12-20T16:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "25 $", apuntados: 34, enlace: "https://play.limitlesstcg.com/tournament/6b1ff595d3a8bbad63669793/details" },
  { nombre: "Finisterrae Series Elite Cup VGC #1", organiza: "Finisterrae Series", tipo: "online", fecha: "2026-12-20T16:00:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 7, idioma: "es", enlace: "https://play.limitlesstcg.com/tournament/6b0d4aeee0b5cca158bc09dd/details" },
  { nombre: "6to Torneo Bimestral Copa Santa Fe 2026", organiza: "Santa Fe VGC", tipo: "online", fecha: "2026-12-20T17:00:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 3, idioma: "es", enlace: "https://play.limitlesstcg.com/tournament/6b1dc449d3a8bbad63668684/details" },
  { nombre: "Caramelo Raro #10 Christmas Special", organiza: "Papuno", tipo: "online", fecha: "2026-12-20T18:00:00Z", pais: "Internacional", inscripcion: "pronto", idioma: "es", enlace: "https://play.limitlesstcg.com/tournament/6b20d1ee0b0fde77631de91e/details" },
  { nombre: "Charity Christmas M-D VGC Tournament", organiza: "Sketch Academy", tipo: "online", fecha: "2026-12-21T02:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "100 $", apuntados: 30, enlace: "https://play.limitlesstcg.com/tournament/6b15d5ab13afd1a674545b60/details" },
  { nombre: "Shaymin's Xmas Showdown", organiza: "Mahir PokéVgc", tipo: "online", fecha: "2026-12-21T12:30:00Z", pais: "Internacional", inscripcion: "abierta", premio: "150 $", apuntados: 256, enlace: "https://play.limitlesstcg.com/tournament/6b1bb051d3a8bbad6366701c/details" },
  { nombre: "r/VGC Weighted Monotype Tournament", organiza: "r/VGC", tipo: "online", fecha: "2026-12-21T16:00:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 103, enlace: "https://play.limitlesstcg.com/tournament/6b204b200b0fde77631de125/details" },
  { nombre: "Champions Collective #22", organiza: "Champions Collective FR", tipo: "online", fecha: "2026-12-21T17:30:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 5, enlace: "https://play.limitlesstcg.com/tournament/6b180e3113afd1a674546bc6/details" },
  { nombre: "Amyverse VGC Champions Arena #24", organiza: "The Amyverse", tipo: "online", fecha: "2026-12-21T19:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "Cash", apuntados: 2, enlace: "https://play.limitlesstcg.com/tournament/6b20c3070b0fde77631de8ba/details" },
  { nombre: "RookideeVGC Qualifier", organiza: "RookideeVGC", tipo: "online", fecha: "2026-12-21T22:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "Shiny Incineroar", apuntados: 9, enlace: "https://play.limitlesstcg.com/tournament/6ac16eeb245696afb351590c/details" },
  { nombre: "Alroy Circuit 4", organiza: "Indonesia VGC", tipo: "online", fecha: "2026-12-26T06:00:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 38, enlace: "https://play.limitlesstcg.com/tournament/6b18d3fb13afd1a6745472c7/details" },
  { nombre: "Chadweezy95 VGC 300 $ Tournament", organiza: "Chadweezy95", tipo: "online", fecha: "2026-12-26T15:30:00Z", pais: "Internacional", inscripcion: "abierta", premio: "300 $", apuntados: 41, enlace: "https://play.limitlesstcg.com/tournament/6b0ce0d0ada8eea1c94d5d7d/details" },
  { nombre: "Holiday Regulation Tourney", organiza: "RookideeVGC", tipo: "online", fecha: "2026-12-26T17:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "Shiny Froslass", apuntados: 5, enlace: "https://play.limitlesstcg.com/tournament/6b051320ada8eea1c94d1967/details" },
  { nombre: "Make-A-Wish Team Tour", organiza: "WonderWorld", tipo: "online", fecha: "2026-12-26T17:00:00Z", pais: "Internacional", inscripcion: "abierta", apuntados: 165, enlace: "https://play.limitlesstcg.com/tournament/6a7d22852b308b6067b52844/details" },
  { nombre: "Xperience Play Monthly Champions #2", organiza: "Xperience Play", tipo: "online", fecha: "2026-12-27T17:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "500 $", apuntados: 2, enlace: "https://play.limitlesstcg.com/tournament/6b21f646d3a8bbad6366ae18/details" },
  { nombre: "Caramelo Raro #11 Special Event", organiza: "Papuno", tipo: "online", fecha: "2026-12-28T01:00:00Z", pais: "Internacional", inscripcion: "pronto", premio: "15 $", idioma: "es", enlace: "https://play.limitlesstcg.com/tournament/6b20907fd3a8bbad63669fff/details" },
  { nombre: "RookideeVGC Qualifier", organiza: "RookideeVGC", tipo: "online", fecha: "2026-12-28T22:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "Shiny", apuntados: 6, enlace: "https://play.limitlesstcg.com/tournament/6ac16f1d245696afb351590d/details" },
  { nombre: "Maddo's Cup #15", organiza: "Maddo's Cup", tipo: "online", fecha: "2027-01-09T09:00:00Z", pais: "Internacional", inscripcion: "abierta", premio: "100 €", apuntados: 22, enlace: "https://play.limitlesstcg.com/tournament/6afa0602ee43ef7891475a12/details" },
  { nombre: "Desafío Global III de 2027 / Global Challenge III", organiza: "Pokémon Champions (en el juego: Combates > Torneos en línea)", tipo: "oficial", fecha: "2026-12-25T02:00:00Z", fin: "2026-12-28T01:59:00Z", pais: "Internacional", inscripcion: "abierta", abre: "2026-12-18T02:00:00Z", premio: "Sneasler + Championship Points", oficial: true, enlace: "https://champions-news.pokemon-home.com/es/page/887.html" },
  { nombre: "Desafío Global IV de 2027 / Global Challenge IV", organiza: "Pokémon Champions", tipo: "oficial", fecha: "2027-01-29T02:00:00Z", fin: "2027-02-01T01:59:00Z", pais: "Internacional", inscripcion: "pronto", abre: "2027-01-22T02:00:00Z", premio: "Championship Points", oficial: true, enlace: "https://victoryroad.pro/2027-global-challenge-iv/" },
  { nombre: "Victory Road December Challenge #2", organiza: "Victory Road", tipo: "online", fecha: "2026-12-19T00:00:00Z", fin: "2026-12-20T23:59:00Z", pais: "Internacional", inscripcion: "abierta", enlace: "https://battlefy.com/victoryroad/victory-road-december-challenge-2/6b2129d606b4580019fa92fc/info?infoTab=details" },
  { nombre: "Regional de Sídney", tipo: "presencial", fecha: "2027-01-16T08:00:00Z", fin: "2027-01-17T20:00:00Z", pais: "Australia", lugar: "Sydney, Australia", inscripcion: "agotado", premio: "500 CP", oficial: true, enlace: "https://www.rk9.gg/tournament/SY002-jX5qUfUWDF0K0G" },
  { nombre: "Regional de Atlanta", tipo: "presencial", fecha: "2027-01-16T08:00:00Z", fin: "2027-01-17T20:00:00Z", pais: "Estados Unidos", lugar: "Atlanta, EE. UU.", inscripcion: "agotado", premio: "500 CP", oficial: true, enlace: "https://www.rk9.gg/tournament/AT002-mu2HGLWrnjfnBF" },
  { nombre: "Regional de Mérida", tipo: "presencial", fecha: "2027-01-23T08:00:00Z", fin: "2027-01-24T20:00:00Z", pais: "México", lugar: "Mérida, México", inscripcion: "agotado", premio: "500 CP", oficial: true, enlace: "https://www.rk9.gg/tournament/ME002-zkBAuxCUeA3fHQ" },
  { nombre: "Regional de Birmingham", tipo: "presencial", fecha: "2027-01-30T08:00:00Z", fin: "2027-01-31T20:00:00Z", pais: "Reino Unido", lugar: "Birmingham, Reino Unido", inscripcion: "agotado", premio: "500 CP", europa: true, oficial: true, enlace: "https://www.rk9.gg/tournament/BH002-PkMcj25VhSkWna" },
  { nombre: "Especial de Auckland", tipo: "presencial", fecha: "2027-01-31T08:00:00Z", fin: "2027-01-31T20:00:00Z", pais: "Nueva Zelanda", lugar: "Auckland, Nueva Zelanda", inscripcion: "agotado", premio: "250 CP", oficial: true, enlace: "https://playlatam.net/tournaments/AKL27-VG/details" },
  { nombre: "Regional de Seattle", tipo: "presencial", fecha: "2027-02-06T08:00:00Z", fin: "2027-02-07T20:00:00Z", pais: "Estados Unidos", lugar: "Seattle, EE. UU.", inscripcion: "agotado", premio: "500 CP", oficial: true, enlace: "https://www.rk9.gg/tournament/SE002-fKiv93kkrqxcD7" },
  { nombre: "Internacional de Europa (EUIC)", tipo: "presencial", fecha: "2027-02-19T08:00:00Z", fin: "2027-02-21T20:00:00Z", pais: "Reino Unido", lugar: "Londres, Reino Unido", inscripcion: "abierta", premio: "1000 CP", europa: true, oficial: true, enlace: "https://www.rk9.gg/tournament/EU002-AoJeIQxVmNTOtl" },
  { nombre: "Regional de San Antonio", tipo: "presencial", fecha: "2027-02-27T08:00:00Z", fin: "2027-02-28T20:00:00Z", pais: "Estados Unidos", lugar: "San Antonio, EE. UU.", inscripcion: "pronto", premio: "500 CP", oficial: true, enlace: "https://www.trainerchampionships.com/event/san-antonio-2027/" },
  { nombre: "Regional de Santiago", tipo: "presencial", fecha: "2027-02-27T08:00:00Z", fin: "2027-02-28T20:00:00Z", pais: "Chile", lugar: "Santiago, Chile", inscripcion: "pronto", premio: "500 CP", oficial: true, enlace: "https://www.trainerchampionships.com/event/santiago-2027/" },
  { nombre: "Especial de Johannesburgo", tipo: "presencial", fecha: "2027-02-28T08:00:00Z", fin: "2027-02-28T20:00:00Z", pais: "Sudáfrica", lugar: "Johannesburgo, Sudáfrica", inscripcion: "abierta", premio: "250 CP", oficial: true, enlace: "https://www.unplugyourself.co.za/pokemon-special-johannesburg-2027.html" },
  { nombre: "Regional de Río de Janeiro", tipo: "presencial", fecha: "2027-03-06T08:00:00Z", fin: "2027-03-07T20:00:00Z", pais: "Brasil", lugar: "Río de Janeiro, Brasil", inscripcion: "pronto", premio: "500 CP", oficial: true, enlace: "https://www.trainerchampionships.com/event/rio-de-janeiro-2027/" },
  { nombre: "Regional de Toronto", tipo: "presencial", fecha: "2027-04-03T08:00:00Z", fin: "2027-04-04T20:00:00Z", pais: "Canadá", lugar: "Toronto, Canadá", inscripcion: "pronto", premio: "500 CP", oficial: true, enlace: "https://www.trainerchampionships.com/event/toronto-2027/" },
  { nombre: "Especial de Lisboa", tipo: "presencial", fecha: "2027-04-10T08:00:00Z", fin: "2027-04-11T20:00:00Z", pais: "Portugal", lugar: "Lisboa, Portugal", inscripcion: "pronto", premio: "250 CP", europa: true, oficial: true, enlace: "https://www.trainerchampionships.com/event/lisbon-2027/" },
  { nombre: "Regional de Monterrey", tipo: "presencial", fecha: "2027-04-10T08:00:00Z", fin: "2027-04-11T20:00:00Z", pais: "México", lugar: "Monterrey, México", inscripcion: "pronto", premio: "500 CP", oficial: true, enlace: "https://www.trainerchampionships.com/event/monterrey-2027/" },
  { nombre: "Regional de Milwaukee", tipo: "presencial", fecha: "2027-04-17T08:00:00Z", fin: "2027-04-18T20:00:00Z", pais: "Estados Unidos", lugar: "Milwaukee, EE. UU.", inscripcion: "pronto", premio: "500 CP", oficial: true, enlace: "https://www.trainerchampionships.com/event/milwaukee-2027/" },
  { nombre: "Especial de Lima", tipo: "presencial", fecha: "2027-04-24T08:00:00Z", fin: "2027-04-25T20:00:00Z", pais: "Perú", lugar: "Lima, Perú", inscripcion: "pronto", premio: "250 CP", oficial: true, enlace: "https://www.trainerchampionships.com/event/lima-2027/" },
  { nombre: "Regional de Praga", tipo: "presencial", fecha: "2027-05-08T08:00:00Z", fin: "2027-05-09T20:00:00Z", pais: "Chequia", lugar: "Praga, Chequia", inscripcion: "pronto", premio: "500 CP", europa: true, oficial: true, enlace: "https://www.trainerchampionships.com/event/prague-2027/" },
  { nombre: "Regional de Porto Alegre", tipo: "presencial", fecha: "2027-05-08T08:00:00Z", fin: "2027-05-09T20:00:00Z", pais: "Brasil", lugar: "Porto Alegre, Brasil", inscripcion: "pronto", premio: "500 CP", oficial: true, enlace: "https://www.trainerchampionships.com/event/porto-alegre-2027/" },
  { nombre: "Regional de Utrecht", tipo: "presencial", fecha: "2027-05-22T08:00:00Z", fin: "2027-05-23T20:00:00Z", pais: "Países Bajos", lugar: "Utrecht, Países Bajos", inscripcion: "pronto", premio: "500 CP", europa: true, oficial: true, enlace: "https://www.trainerchampionships.com/event/utrecht-2027/" },
  { nombre: "Regional de San Diego", tipo: "presencial", fecha: "2027-05-29T08:00:00Z", fin: "2027-05-30T20:00:00Z", pais: "Estados Unidos", lugar: "San Diego, EE. UU.", inscripcion: "pronto", premio: "500 CP", oficial: true, enlace: "https://www.trainerchampionships.com/event/san-diego-2027/" },
  { nombre: "Regional de Melbourne", tipo: "presencial", fecha: "2027-05-29T08:00:00Z", fin: "2027-05-30T20:00:00Z", pais: "Australia", lugar: "Melbourne, Australia", inscripcion: "pronto", premio: "500 CP", oficial: true, enlace: "https://www.trainerchampionships.com/event/melbourne-2027/" },
  { nombre: "Especial de Bolonia", tipo: "presencial", fecha: "2027-06-05T08:00:00Z", fin: "2027-06-06T20:00:00Z", pais: "Italia", lugar: "Bolonia, Italia", inscripcion: "pronto", premio: "250 CP", europa: true, oficial: true, enlace: "https://www.trainerchampionships.com/event/bologna-2027/" },
  { nombre: "Internacional de Norteamérica (NAIC)", tipo: "presencial", fecha: "2027-06-18T08:00:00Z", fin: "2027-06-20T20:00:00Z", pais: "Estados Unidos", lugar: "Chicago, EE. UU.", inscripcion: "pronto", premio: "1000 CP", oficial: true, enlace: "https://victoryroad.pro/2027-season-calendar/" },
  { nombre: "Mundial 2027", tipo: "presencial", fecha: "2027-08-13T08:00:00Z", fin: "2027-08-15T20:00:00Z", pais: "Singapur", lugar: "Singapur", inscripcion: "clasif", oficial: true, enlace: "https://victoryroad.pro/2027-worlds-invites/" }
 ],

 /* 8. NOTICIAS, la más nueva arriba. Resume con tus palabras y enlaza la fuente. */
 noticias: [
  { fecha: "2026-12-18", pais: "Internacional", titulo: "Ya puedes apuntarte al Desafío Global III: dobles y Sneasler de regalo", titulo_en: "Global Challenge III sign-ups are open: doubles and a free Sneasler", texto: "La inscripción abrió el 18 de diciembre y los combates dobles M-D son del 25 al 28. Termina al menos tres combates y te llevas un Sneasler; además hay puntos para el Mundial 2027. Hasta el 28 hay también una selección especial de Pokémon en el rancho.", texto_en: "Sign-ups opened on 18 December and the Regulation M-D double battles run 25–28 December. Finish at least three battles to get a Sneasler, with Championship Points toward Worlds 2027 as well. A special Pokémon selection is also at the ranch until 28 December.", fuente: "Pokémon Champions", enlace: "https://champions-news.pokemon-home.com/es/page/887.html" },
  { fecha: "2026-12-17", pais: "Internacional", titulo: "IbrahimM gana en Londres y Evan M el Tenki\'s Cart Weekly", titulo_en: "IbrahimM wins in London and Evan M takes Tenki\'s Cart Weekly", texto: "IbrahimM ganó el semanal de Londres con Regidrago y Mega Metagross en campo psíquico, con Begonia17 segundo con lluvia. En el Tenki\'s Cart Weekly #131, de 84 jugadores, ganó Evan M con Mega Floette Eterna y Volcarona.", texto_en: "IbrahimM won the London weekly with Regidrago and Mega Metagross in Psychic Terrain, with Begonia17 second on rain. Evan M won the 84-player Tenki\'s Cart Weekly #131 with Mega Eternal Floette and Volcarona.", fuente: "Pokémon Helper", enlace: "https://pokemonhelper.com/en/news/2026-12-17-london-corviknights-vgc-weekly-tour-26-reg-m-d-7470ff-results" },
  { fecha: "2026-12-18", pais: "Internacional", titulo: "Ya está en marcha la Serie de Desafíos Mensuales de diciembre", titulo_en: "The December Monthly Challenge Series is now live", texto: "Es en individuales, con reglamento M-D. En España empieza el 18 de diciembre a las 03:00 y termina el 21 a las 02:59. Puedes inscribirte dentro del juego hasta que acabe, y por participar te llevas un Greninja con Fuerte Afecto y 100 cupones aceleradores.", texto_en: "Singles under Regulation M-D. It starts on 18 December at 02:00 UTC and ends on 21 December at 01:59 UTC. You can sign up in game until it ends, and taking part earns you a Battle Bond Greninja and 100 Quick Coupons.", fuente: "Pokémon Champions", enlace: "https://news.pokemon-home.com/es/page/886.html" },
  { fecha: "2026-12-16", pais: "Reino Unido", titulo: "Abren más plazas para el Internacional de Europa en Londres", titulo_en: "More spots open for the Europe International in London", texto: "La segunda tanda de inscripciones de jugadores se abrió el 16 de diciembre a las 10:00, hora de España. Se juega del 19 al 21 de febrero.", texto_en: "The second wave of player sign-ups opened on 16 December at 09:00 UTC. It runs 19–21 February.", fuente: "Serebii", enlace: "https://www.serebii.net/" },
  { fecha: "2026-12-11", pais: "Internacional", titulo: "Serie de Retos Mensuales de diciembre: regalan un Greninja", titulo_en: "December Monthly Challenge Series gives away a Greninja", texto: "Es en individuales, con reglamento M-D. Las inscripciones siguen abiertas hasta el 21 de diciembre.", texto_en: "Singles under Regulation M-D. Sign-ups stay open until 21 December.", fuente: "Pokémon Alpha", enlace: "https://pokemonalpha.es/2026/12/serie-retos-mensuales-diciembre-2026-pokemon-champions/" },
  { fecha: "2026-12-08", pais: "Internacional", titulo: "Colaboración con Pokémon GO hasta el 18 de diciembre", titulo_en: "Pokémon GO collaboration until 18 December", texto: "Si traes un Pokémon desde GO a Champions recibes el conjunto del Profesor Willow y 10 tiques de entrenamiento.", texto_en: "Bring a Pokémon over from GO to get the Professor Willow outfit and 10 Training Tickets.", fuente: "Nintendo Life", enlace: "https://www.nintendolife.com/news/2026/11/pokemon-champions-x-pokemon-go-collab-taking-place-next-month" },
  { fecha: "2026-12-02", pais: "Internacional", titulo: "Anunciado el Desafío Global III: dobles, con Sneasler de regalo", titulo_en: "Global Challenge III announced: doubles, with a free Sneasler", texto: "Inscripción del 18 al 28 de diciembre y combates del 25 al 28. Hay que terminar al menos tres combates para el regalo.", texto_en: "Sign up 18–28 December, battles 25–28 December. Finish at least three battles to get the gift.", fuente: "Pokémon Champions", enlace: "https://champions-news.pokemon-home.com/es/page/887.html" },
  { fecha: "2026-12-02", pais: "Internacional", titulo: "Versión 1.3.0: llegan 24 Pokémon y la regulación M-D", titulo_en: "Version 1.3.0 brings 24 Pokémon and Regulation M-D", texto: "Entran Heatran, Dondozo, Tatsugiri, los Regis y cuatro megas nuevas. Dura hasta principios de marzo de 2027.", texto_en: "Heatran, Dondozo, Tatsugiri, the Regis and four new Megas join. It lasts until early March 2027.", fuente: "Pokémon.com", enlace: "https://www.pokemon.com/us/news/regulation-set-m-d-is-now-live-in-pokemon-champions" },
  { fecha: "2026-12-02", pais: "Internacional", titulo: "Parche de equilibrio: Avalancha acierta más, pero hace retroceder menos", titulo_en: "Balance patch: Rock Slide hits more often but flinches less", texto: "Avalancha pasa a 95% de precisión y 20% de retroceso. También cambian Absorbe Fuego y varios movimientos, y hay Pokémon que aprenden ataques nuevos.", texto_en: "Rock Slide goes to 95% accuracy and 20% flinch. Flash Fire and other moves change too, and some Pokémon learn new attacks.", fuente: "PokemonBlog", enlace: "https://pokemonblog.com/2026/11/18/pokemon-champions-december-2026-balance-update-adds-moves-and-changes-battle-mechanics/" }
 ],

 /* 9. NOVEDADES DEL JUEGO */
 juego: ["Regulación M-D en vigor desde el 2 de diciembre: entran Heatran, Latias, Latios, los Regis, Dondozo y Tatsugiri, entre otros.", "Nuevas megas: Mega Heatran, Mega Latias, Mega Latios y Mega Tatsugiri.", "Nuevos objetos: Chaleco Asalto, Cinta Elección, Gafas Elección, Seguro Debilidad, Llamasfera y Toxisfera.", "Del 18 al 28 de diciembre hay una selección especial de Pokémon en el rancho por el Desafío Global III."],
 juego_en: ["Regulation M-D has been live since 2 December: Heatran, Latias, Latios, the Regis, Dondozo and Tatsugiri joined, among others.", "New Megas: Mega Heatran, Mega Latias, Mega Latios and Mega Tatsugiri.", "New items: Assault Vest, Choice Band, Choice Specs, Weakness Policy, Flame Orb and Toxic Orb.", "From 18 to 28 December there is a special Pokémon selection at the ranch for Global Challenge III."],

 /* 10. CONTACTO Y ANUNCIOS
       redes: tus enlaces para las páginas «Quién soy» y «Contacto», por ejemplo
              [["Twitch", "https://www.twitch.tv/tu-canal"]]
       correo: "" = no se enseña ningún correo.
       anuncios: false = no se ve ningún hueco. true = se reserva el sitio sin que la página salte. */
 redes: [["Twitch", "https://www.twitch.tv/aleexxdm"], ["Kick", "https://kick.com/aleexxdm"]],
 correo: "alexxdelgado11@gmail.com",
 anuncios: false
};
