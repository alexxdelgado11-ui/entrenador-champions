/* ============================================================
   EQUIPOS PARA COPIAR  ·  datos/equipos.js
   ------------------------------------------------------------
   Aquí van TODOS los equipos de la sección «Copiar».
   Solo se toca esta lista: el diseño se adapta solo.

   CÓMO AÑADIR UN EQUIPO
   1. Copia un bloque entero, desde la llave { hasta la llave }
   2. Pégalo arriba del todo, justo debajo de  window.EQUIPOS = [
   3. Pon una coma detrás de la llave }
   4. Cambia los datos. Guarda y abre revisar.html para ver si hay fallos.

   QUÉ ES CADA COSA  (si no sabes un dato, deja "" y saldrá como pendiente)
   id          nombre corto sin espacios ni acentos. No se puede repetir.
   nombre      título que se ve.            nombre_en  lo mismo en inglés
   codigo      ID de equipo del juego.      "" = pendiente
   autor       quién hizo el equipo.
   fuente      dónde se publicó.            enlace     dirección de la fuente (https://…)
   pais        "Japón", "España", "Brasil"… "" = sin confirmar
   fecha       cuándo se publicó: "AAAA-MM-DD"
   regulacion  "M-D"
   tipo        "meta", "raro" (raro o divertido) o "facil" (para empezar)
   estilos     cualquiera de: "viento afín", "espacio raro", "sol", "lluvia", "nieve",
               "arena", "campo psíquico", "pantallas", "ataque total", "defensivo",
               "equilibrado", "truco especial".  Si dejas [], la página los deduce.
   dificultad  1 fácil, 2 media, 3 difícil, 0 sin valorar
   frase       cómo se juega, con tus palabras. No copies textos de nadie.
   salida      los dos que salen delante.   detras     los dos de atrás
   equipo      los seis Pokémon en texto de Showdown, entre comillas invertidas ` `.
               En EVs van los puntos de Champions: 66 en total y 32 como máximo en cada uno.

   CUANDO CAMBIE LA REGULACIÓN
   Cambia «regulacion» en datos/novedades.js. Los equipos de la regulación vieja
   se archivan solos. Para archivar uno suelto, añádele  archivado: true,
   ============================================================ */
window.EQUIPOS = [
 {
  id: "ibrahimm-london-corviknights-26",
  nombre: "Regidrago y Mega Metagross en campo psíquico",
  nombre_en: "Regidrago and Mega Metagross in Psychic Terrain",
  codigo: "",
  autor: "IbrahimM",
  fuente: "Ganó London Corviknights VGC Weekly Tour 26 (53 jugadores)",
  enlace: "https://pokemonhelper.com/en/news/2026-12-17-london-corviknights-vgc-weekly-tour-26-reg-m-d-7470ff-results",
  pais: "",
  fecha: "2026-12-17",
  regulacion: "M-D",
  tipo: "meta",
  estilos: ["campo psíquico", "viento afín", "espacio raro"],
  dificultad: 2,
  frase: "Indeedee pone el campo psíquico y protege a Regidrago y Mega Metagross, que pegan muy fuerte dentro. Talonflame da Viento Afín para ir rápido e Indeedee también puede poner Espacio Raro si el rival es más veloz. Ganó el semanal de Londres el 17 de diciembre.",
  frase_en: "Indeedee sets Psychic Terrain and protects Regidrago and Mega Metagross, which hit very hard inside it. Talonflame gives Tailwind for speed and Indeedee can also set Trick Room if the opponent is faster. It won the London weekly on 17 December.",
  salida: ["Indeedee-F", "Regidrago"],
  detras: ["Metagross", "Rillaboom"],
  equipo: `
Regidrago @ Life Orb
Ability: Dragon's Maw
- Dragon Energy
- Draco Meteor
- Earth Power
- Protect

Metagross @ Metagrossite
Ability: Clear Body
Jolly Nature
- Steel Roller
- Psychic Fangs
- Stomping Tantrum
- Protect

Indeedee-F @ Rocky Helmet
Ability: Psychic Surge
- Follow Me
- Helping Hand
- Psychic
- Trick Room

Quaquaval @ Focus Sash
Ability: Moxie
- Aqua Step
- Close Combat
- Coaching
- Protect

Rillaboom @ Assault Vest
Ability: Grassy Surge
- Fake Out
- Wood Hammer
- Grassy Glide
- U-turn

Talonflame @ Sharp Beak
Ability: Flame Body
- Tailwind
- Dual Wingbeat
- Flare Blitz
- Protect
`
 },
 {
  id: "mega-camerupt-y-mega-staraptor",
  nombre: "Mega Camerupt y Mega Staraptor",
  nombre_en: "Mega Camerupt & Mega Staraptor",
  codigo: "QPSFD5UMP8",
  autor: "Riopaser",
  fuente: "Captura de su directo",
  enlace: "https://www.youtube.com/@Riopaser",
  pais: "",
  fecha: "2026-12-13",
  regulacion: "M-D",
  tipo: "meta",
  estilos: ["espacio raro", "viento afín"],
  dificultad: 2,
  frase: "Dos velocidades en un mismo equipo: Espacio Raro para Camerupt o Viento Afín con Staraptor. Farigiraf bloquea la prioridad rival y con Refuerzo dispara a Regieleki. Decide la mega antes de empezar: solo usas una.",
  frase_en: "Two speed modes in one team: Trick Room for Camerupt or Tailwind with Staraptor. Farigiraf blocks enemy priority and its Helping Hand supercharges Regieleki. Pick your Mega before turn 1: you only get one.",
  salida: ["Farigiraf", "Rillaboom"],
  detras: ["Camerupt", "Primarina"],
  equipo: `
Camerupt @ Cameruptite
Ability: Solid Rock
EVs: 30 HP / 11 Def / 25 SpA
Quiet Nature
- Protect
- Ancient Power
- Earth Power
- Heat Wave

Farigiraf @ Sitrus Berry
Ability: Armor Tail
EVs: 17 HP / 19 Def / 30 SpD
Sassy Nature
- Psychic
- Helping Hand
- Trick Room
- Protect

Regieleki @ Choice Specs
Ability: Transistor
EVs: 25 Def / 21 SpA / 20 Spe
Modest Nature
- Electro Ball
- Thunderbolt
- Volt Switch
- Hyper Beam

Rillaboom @ Assault Vest
Ability: Grassy Surge
EVs: 30 HP / 16 Atk / 1 Def / 19 SpD
Adamant Nature
- Wood Hammer
- U-turn
- Fake Out
- Grassy Glide

Staraptor @ Staraptite
Ability: Intimidate
EVs: 29 HP / 5 Atk / 32 Spe
Jolly Nature
- Protect
- Brave Bird
- Close Combat
- Tailwind

Primarina @ Leftovers
Ability: Liquid Voice
EVs: 32 HP / 14 Def / 5 SpA / 15 Spe
Modest Nature
- Protect
- Calm Mind
- Moonblast
- Hyper Voice
`
 },
 {
  id: "mega-camerupt-y-mega-raichu-y",
  nombre: "Mega Camerupt y Mega Raichu Y",
  nombre_en: "Mega Camerupt & Mega Raichu Y",
  codigo: "",
  autor: "Sirius_Star",
  fuente: "5.º en Tuesday Throwdowns #5",
  enlace: "https://metavgc.com/teams/camerupt-mega-raichu-mega-y-by-sirius-star-at-tuesday-throwdowns-5",
  pais: "",
  fecha: "2026-12-16",
  regulacion: "M-D",
  tipo: "facil",
  estilos: ["espacio raro"],
  dificultad: 1,
  frase: "El Espacio Raro más directo: Sorpresa de Incineroar mientras Farigiraf pone el campo, y Camerupt entra a limpiar. Si el rival te quita el Espacio Raro, Raichu Y juega rápido.",
  frase_en: "The most direct Trick Room: Incineroar's Fake Out while Farigiraf sets up, then Camerupt sweeps. If they stop Trick Room, Raichu Y plays fast.",
  salida: ["Farigiraf", "Incineroar"],
  detras: ["Camerupt", "Primarina"],
  equipo: `
Farigiraf @ Sitrus Berry
Ability: Armor Tail
EVs: 29 HP / 14 Def / 23 SpD
Calm Nature
- Protect
- Psychic
- Trick Room
- Helping Hand

Camerupt @ Cameruptite
Ability: Solid Rock
EVs: 32 HP / 32 SpA / 2 SpD
Quiet Nature
- Protect
- Heat Wave
- Ancient Power
- Earth Power

Raichu @ Raichunite Y
Ability: Lightning Rod
EVs: 32 HP / 11 Def / 23 Spe
Timid Nature
- Protect
- Fake Out
- Zap Cannon
- Focus Blast

Incineroar @ White Herb
Ability: Intimidate
EVs: 32 HP / 32 Atk / 2 Def
Brave Nature
- Fake Out
- Parting Shot
- Flare Blitz
- Throat Chop

Rillaboom @ Assault Vest
Ability: Grassy Surge
EVs: 32 HP / 15 Atk / 19 SpD
Adamant Nature
- Grassy Glide
- Fake Out
- Wood Hammer
- U-turn

Primarina @ Leftovers
Ability: Liquid Voice
EVs: 28 HP / 1 Def / 14 SpA / 23 Spe
Modest Nature
- Hyper Voice
- Moonblast
- Calm Mind
- Protect
`
 },
 {
  id: "viento-afin-con-veneno-y-dos-megas",
  nombre: "Viento Afín con veneno y dos megas",
  nombre_en: "Tailwind with Poison and two Megas",
  codigo: "",
  autor: "Evan M",
  fuente: "Ganó Chadweezy95 VGC, 11-0",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-13",
  regulacion: "M-D",
  tipo: "facil",
  estilos: ["viento afín"],
  dificultad: 1,
  frase: "Salamence baja el ataque rival y pone Viento Afín; Sneasler con Semilla Hierba gana velocidad y pega muy fuerte. Raichu Y es tu segunda mega para los equipos de agua y voladores.",
  frase_en: "Salamence lowers Attack and sets Tailwind; Sneasler with Grassy Seed gets its Unburden speed and hits hard. Raichu Y is the second Mega for Water and Flying teams.",
  salida: ["Salamence", "Sneasler"],
  detras: ["Rillaboom", "Heatran"],
  equipo: `
Salamence @ Salamencite
Ability: Intimidate
EVs: 2 HP / 32 SpA / 32 Spe
Timid Nature
- Draco Meteor
- Hyper Voice
- Tailwind
- Protect

Raichu @ Raichunite Y
Ability: Lightning Rod
EVs: 32 HP / 11 Def / 23 Spe
Timid Nature
- Zap Cannon
- Focus Blast
- Fake Out
- Protect

Rillaboom @ Assault Vest
Ability: Grassy Surge
EVs: 30 HP / 16 Atk / 1 Def / 19 SpD
Adamant Nature
- Wood Hammer
- U-turn
- Grassy Glide
- Fake Out

Sneasler @ Grassy Seed
Ability: Unburden
EVs: 32 HP / 10 Atk / 6 Def / 1 SpD / 17 Spe
Adamant Nature
- Close Combat
- Swords Dance
- Acrobatics
- Protect

Basculegion @ Choice Scarf
Ability: Adaptability
EVs: 32 Atk / 1 Def / 1 SpD / 32 Spe
Jolly Nature
- Wave Crash
- Last Respects
- Flip Turn
- Aqua Jet

Heatran @ Shuca Berry
Ability: Flash Fire
EVs: 27 HP / 28 SpA / 11 Spe
Modest Nature
- Magma Storm
- Earth Power
- Substitute
- Protect
`
 },
 {
  id: "regidrago-y-glimmora-con-viento-afin",
  nombre: "Regidrago y Glimmora con Viento Afín",
  nombre_en: "Regidrago & Glimmora Tailwind",
  codigo: "",
  autor: "LenVGC",
  fuente: "Vídeo de LenVGC",
  enlace: "https://www.youtube.com/watch?v=FlPv-XEXfgU",
  pais: "",
  fecha: "2026-12-04",
  regulacion: "M-D",
  tipo: "meta",
  estilos: ["viento afín", "ataque total"],
  dificultad: 2,
  frase: "Dracoenergía y Estallido pegan más cuanta más vida tienes, así que el plan es moverse primero con Viento Afín y golpear en el turno 1. Glimmora y Primarina cubren a las hadas y a los dragones rivales.",
  frase_en: "Dragon Energy and Eruption hit hardest at full HP, so the plan is to move first under Tailwind and strike on turn 1. Glimmora and Primarina cover opposing Fairies and Dragons.",
  salida: ["Whimsicott", "Regidrago"],
  detras: ["Typhlosion-Hisui", "Glimmora"],
  equipo: `
Regidrago @ Life Orb
Ability: Dragon's Maw
EVs: 2 HP / 32 SpA / 32 Spe
Timid Nature
- Dragon Energy
- Draco Meteor
- Earth Power
- Protect

Typhlosion-Hisui @ Choice Specs
Ability: Blaze
EVs: 2 HP / 32 SpA / 32 Spe
Timid Nature
- Eruption
- Shadow Ball
- Fire Blast
- Focus Blast

Glimmora @ Glimmoranite
Ability: Toxic Debris
EVs: 32 HP / 10 SpA / 6 SpD / 18 Spe
Modest Nature
- Sludge Bomb
- Power Gem
- Earth Power
- Spiky Shield

Primarina @ Sitrus Berry
Ability: Liquid Voice
EVs: 22 HP / 24 Def / 5 SpA / 15 Spe
Modest Nature
- Hyper Voice
- Moonblast
- Haze
- Protect

Whimsicott @ Focus Sash
Ability: Prankster
EVs: 2 HP / 32 SpA / 32 Spe
Timid Nature
- Moonblast
- Tailwind
- Sunny Day
- Protect

Tsareena @ Choice Scarf
Ability: Queenly Majesty
EVs: 2 HP / 32 Atk / 32 Spe
Jolly Nature
- Power Whip
- Triple Axel
- Low Sweep
- Zen Headbutt
`
 },
 {
  id: "nieve-con-mega-froslass-y-regieleki",
  nombre: "Nieve con Mega Froslass y Regieleki",
  nombre_en: "Mega Froslass & Regieleki Snow",
  codigo: "",
  autor: "LenVGC",
  fuente: "Vídeo de LenVGC",
  enlace: "https://www.youtube.com/watch?v=FlPv-XEXfgU",
  pais: "",
  fecha: "2026-12-04",
  regulacion: "M-D",
  tipo: "meta",
  estilos: ["nieve", "ataque total"],
  dificultad: 2,
  frase: "Froslass pone la nieve al megaevolucionar: Ventisca no falla y Velo Aurora reduce el daño a todo el equipo. Regieleki baja la velocidad con Electrotela y sale con Voltiocambio.",
  frase_en: "Froslass sets Snow when it Mega Evolves: Blizzard never misses and Aurora Veil cuts damage for the whole team. Regieleki controls speed with Electroweb and pivots with Volt Switch.",
  salida: ["Froslass", "Regieleki"],
  detras: ["Heatran", "Rillaboom"],
  equipo: `
Regieleki @ Focus Sash
Ability: Transistor
EVs: 2 HP / 32 SpA / 32 Spe
Modest Nature
- Electroweb
- Volt Switch
- Thunderbolt
- Protect

Froslass @ Froslassite
Ability: Cursed Body
EVs: 26 HP / 16 SpD / 24 Spe
Timid Nature
- Blizzard
- Shadow Ball
- Aurora Veil
- Protect

Heatran @ Life Orb
Ability: Flash Fire
EVs: 2 HP / 32 SpA / 32 Spe
Modest Nature
- Heat Wave
- Flash Cannon
- Earth Power
- Protect

Rillaboom @ Assault Vest
Ability: Grassy Surge
EVs: 32 HP / 5 Atk / 1 Def / 20 SpD / 8 Spe
Adamant Nature
- Fake Out
- Grassy Glide
- Wood Hammer
- High Horsepower

Primarina @ Leftovers
Ability: Liquid Voice
EVs: 21 HP / 24 Def / 5 SpA / 16 Spe
Modest Nature
- Hyper Voice
- Moonblast
- Calm Mind
- Protect

Sneasler @ White Herb
Ability: Unburden
EVs: 2 HP / 32 Atk / 32 Spe
Jolly Nature
- Fake Out
- Dire Claw
- Close Combat
- Protect
`
 },
 {
  id: "regice-con-seguro-debilidad",
  nombre: "Regice con Seguro Debilidad",
  nombre_en: "Weakness Policy Regice",
  codigo: "MR1RKKGU6D",
  autor: "Ryota Otsubo",
  fuente: "Vídeo de CybertronVGC",
  enlace: "https://www.youtube.com/watch?v=Kty_9azzPh4",
  pais: "",
  fecha: "2026-12-13",
  regulacion: "M-D",
  tipo: "raro",
  estilos: ["nieve"],
  dificultad: 2,
  frase: "Con Velo Aurora es muy difícil tumbar a Regice de un golpe, y si lo intentan con un ataque muy eficaz le activan el Seguro Debilidad. Scrafty baja el ataque y frena con Sorpresa.",
  frase_en: "Behind Aurora Veil it is very hard to one-shot Regice, and a super-effective hit just triggers its Weakness Policy. Scrafty adds Intimidate and Fake Out.",
  salida: ["Froslass", "Regice"],
  detras: ["Basculegion", "Scrafty"],
  equipo: `
Regieleki @ Focus Sash
Ability: Transistor
EVs: 2 HP / 32 SpA / 32 Spe
Timid Nature
- Thunderbolt
- Electroweb
- Volt Switch
- Protect

Froslass @ Froslassite
Ability: Cursed Body
EVs: 32 HP / 2 SpD / 32 Spe
Timid Nature
- Blizzard
- Shadow Ball
- Aurora Veil
- Protect

Regice @ Weakness Policy
Ability: Ice Body
EVs: 32 HP / 32 SpA / 2 Spe
Modest Nature
- Ice Beam
- Thunderbolt
- Blizzard
- Protect

Heatran @ Shuca Berry
Ability: Flash Fire
EVs: 27 HP / 28 SpA / 11 Spe
Modest Nature
- Heat Wave
- Earth Power
- Substitute
- Protect

Basculegion @ Choice Scarf
Ability: Adaptability
EVs: 32 Atk / 1 Def / 1 SpD / 32 Spe
Jolly Nature
- Last Respects
- Flip Turn
- Aqua Jet
- Wave Crash

Scrafty @ Assault Vest
Ability: Intimidate
EVs: 3 HP / 32 Atk / 31 Spe
Adamant Nature
- Knock Off
- Close Combat
- Poison Jab
- Fake Out
`
 },
 {
  id: "pantallas-y-registeel-imparable",
  nombre: "Pantallas y Registeel imparable",
  nombre_en: "Screens & unbreakable Registeel",
  codigo: "HAFGMUSBTG",
  autor: "Yosuke Takayanagi",
  fuente: "Vídeo de CybertronVGC",
  enlace: "https://www.youtube.com/watch?v=9ORElp1OUZc",
  pais: "",
  fecha: "2026-12-15",
  regulacion: "M-D",
  tipo: "raro",
  estilos: ["pantallas"],
  dificultad: 3,
  frase: "Grimmsnarl pone Reflejo y Pantalla de Luz con Refleluz, y Registeel sube las dos defensas hasta que no lo tumban. Plancha Corporal pega con la defensa. Latias copia esas subidas con Autosugestión y remata con Poder Reserva.",
  frase_en: "Grimmsnarl sets both screens with Light Clay while Registeel boosts both defenses. Body Press attacks with Defense. Latias copies the boosts with Psych Up and finishes with Stored Power.",
  salida: ["Grimmsnarl", "Registeel"],
  detras: ["Latias", "Basculegion"],
  equipo: `
Registeel @ Leftovers
Ability: Clear Body
EVs: 32 HP / 10 Def / 24 SpD
Impish Nature
- Body Press
- Amnesia
- Iron Defense
- Protect

Grimmsnarl @ Light Clay
Ability: Prankster
EVs: 32 HP / 18 Def / 16 SpD
Careful Nature
- Reflect
- Light Screen
- Spirit Break
- Parting Shot

Basculegion @ Choice Band
Ability: Adaptability
EVs: 8 HP / 18 Atk / 15 Def / 5 SpD / 20 Spe
Adamant Nature
- Wave Crash
- Last Respects
- Aqua Jet
- Flip Turn

Politoed @ Choice Scarf
Ability: Drizzle
EVs: 2 HP / 32 SpA / 32 Spe
Timid Nature
- Weather Ball
- Rain Dance
- Ice Beam
- Icy Wind

Latias @ Latiasite
Ability: Levitate
EVs: 20 HP / 21 SpA / 25 Spe
Timid Nature
- Stored Power
- Recover
- Psych Up
- Protect

Kangaskhan @ Kangaskhanite
Ability: Scrappy
EVs: 32 HP / 32 Atk / 1 Def / 1 SpD
Adamant Nature
- Fake Out
- Double-Edge
- Rock Tomb
- Sucker Punch
`
 },
 {
  id: "lluvia-con-virizion-y-mega-swampert",
  nombre: "Lluvia con Virizion y Mega Swampert",
  nombre_en: "Virizion & Mega Swampert Rain",
  codigo: "CVJP2X4YET",
  autor: "James Baek",
  fuente: "Vídeo de James Baek",
  enlace: "https://www.youtube.com/watch?v=-zbqnEjFGFU",
  pais: "",
  fecha: "2026-12-14",
  regulacion: "M-D",
  tipo: "raro",
  estilos: ["lluvia", "viento afín"],
  dificultad: 2,
  frase: "Pelipper pone la lluvia y Mega Swampert duplica su velocidad. El truco es Dragapult: Paliza golpea a Virizion y cada golpe le sube el ataque con Justiciero.",
  frase_en: "Pelipper sets rain and Mega Swampert doubles its Speed. The trick is Dragapult: Beat Up hits Virizion and every hit raises its Attack through Justified.",
  salida: ["Pelipper", "Swampert"],
  detras: ["Archaludon", "Virizion"],
  equipo: `
Swampert @ Swampertite
Ability: Torrent
EVs: 18 HP / 30 Atk / 18 Spe
Adamant Nature
- Wave Crash
- High Horsepower
- Ice Punch
- Protect

Pelipper @ Sitrus Berry
Ability: Drizzle
EVs: 31 HP / 5 SpA / 19 SpD / 11 Spe
Bold Nature
- Hurricane
- Weather Ball
- Tailwind
- Wide Guard

Virizion @ Assault Vest
Ability: Justified
EVs: 3 HP / 32 Atk / 1 SpD / 30 Spe
Jolly Nature
- Horn Leech
- Sacred Sword
- Stone Edge
- Upper Hand

Dragapult @ Focus Sash
Ability: Clear Body
EVs: 2 HP / 32 SpA / 32 Spe
Timid Nature
- Shadow Ball
- Draco Meteor
- Will-O-Wisp
- Beat Up

Archaludon @ Leftovers
Ability: Stamina
EVs: 30 HP / 6 SpA / 27 SpD / 3 Spe
Modest Nature
- Electro Shot
- Dragon Pulse
- Snarl
- Protect

Golisopod @ Golisopite
Ability: Emergency Exit
EVs: 32 HP / 32 Atk / 2 SpD
Adamant Nature
- Leech Life
- Iron Head
- Sucker Punch
- Protect
`
 },
 {
  id: "lluvia-con-golisopod-y-raichu-x",
  nombre: "Lluvia con Golisopod y Raichu X",
  nombre_en: "Golisopod & Raichu X Rain",
  codigo: "",
  autor: "Dimkakoren",
  fuente: "2.º en METAVGC Arena #7",
  enlace: "https://metavgc.com/teams/golisopod-mega-raichu-mega-x-by-dimkakoren-at-metavgc-arena-7-reg-m-d-10",
  pais: "",
  fecha: "2026-12-12",
  regulacion: "M-D",
  tipo: "meta",
  estilos: ["lluvia", "viento afín"],
  dificultad: 2,
  frase: "Basculegion con Nado Rápido va antes que casi todo bajo la lluvia. Contra quien la aguanta, cambia a Raichu X: su Campo Eléctrico activa la semilla de Sneasler y lo deja volando.",
  frase_en: "Swift Swim Basculegion outspeeds nearly everything in rain. Against teams that handle rain, switch to Raichu X: its Electric Terrain triggers Sneasler's seed and Unburden.",
  salida: ["Pelipper", "Basculegion"],
  detras: ["Archaludon", "Golisopod"],
  equipo: `
Basculegion @ Choice Band
Ability: Swift Swim
EVs: 32 Atk / 2 SpD / 32 Spe
Jolly Nature
- Last Respects
- Wave Crash
- Flip Turn
- Aqua Jet

Pelipper @ Damp Rock
Ability: Drizzle
EVs: 31 HP / 25 SpD / 10 Spe
Bold Nature
- Weather Ball
- Hurricane
- Wide Guard
- Tailwind

Archaludon @ Assault Vest
Ability: Stamina
EVs: 32 HP / 1 Def / 2 SpA / 20 SpD / 11 Spe
Calm Nature
- Electro Shot
- Dragon Pulse
- Flash Cannon
- Snarl

Golisopod @ Golisopite
Ability: Emergency Exit
EVs: 32 HP / 32 Atk / 2 Def
Adamant Nature
- Leech Life
- Iron Head
- Sucker Punch
- Protect

Raichu @ Raichunite X
Ability: Lightning Rod
EVs: 2 HP / 32 Atk / 32 Spe
Jolly Nature
- Volt Switch
- Volt Tackle
- Fake Out
- Rain Dance

Sneasler @ Electric Seed
Ability: Unburden
EVs: 32 Atk / 2 SpD / 32 Spe
Adamant Nature
- Close Combat
- Dire Claw
- Swords Dance
- Protect
`
 },
 {
  id: "dondozo-y-mega-tatsugiri",
  nombre: "Dondozo y Mega Tatsugiri",
  nombre_en: "Dondozo & Mega Tatsugiri",
  codigo: "",
  autor: "Dylan E",
  fuente: "2.º en Mamoswine Online",
  enlace: "https://metavgc.com/teams/tatsugiri-droopy-mega-delphox-mega-by-dylan-e-at-mamoswine-online-12-15-26",
  pais: "",
  fecha: "2026-12-15",
  regulacion: "M-D",
  tipo: "raro",
  estilos: ["truco especial"],
  dificultad: 2,
  frase: "Sal con Dondozo y Tatsugiri juntos: Comandar le da a Dondozo dos niveles en todo. Sinistcha le desvía golpes y lo cura. Cuidado con Niebla y con Mofa.",
  frase_en: "Lead Dondozo with Tatsugiri: Commander gives Dondozo +2 in every stat. Sinistcha redirects attacks and heals it. Watch out for Haze and Taunt.",
  salida: ["Dondozo", "Tatsugiri"],
  detras: ["Sinistcha", "Delphox"],
  equipo: `
Tatsugiri @ Tatsugirinite
Ability: Commander
EVs: 22 HP / 16 Def / 5 SpA / 1 SpD / 22 Spe
Modest Nature
- Draco Meteor
- Muddy Water
- Nasty Plot
- Protect

Delphox @ Delphoxite
Ability: Blaze
EVs: 11 HP / 4 Def / 19 SpA / 32 Spe
Timid Nature
- Heat Wave
- Psychic
- Nasty Plot
- Protect

Dondozo @ Leftovers
Ability: Unaware
EVs: 32 HP / 32 Atk / 2 SpD
Adamant Nature
- Wave Crash
- Order Up
- Body Press
- Protect

Sinistcha @ Kasib Berry
Ability: Hospitality
EVs: 32 HP / 32 Def / 2 SpA
Bold Nature
- Matcha Gotcha
- Rage Powder
- Life Dew
- Protect

Sneasler @ Focus Sash
Ability: Poison Touch
EVs: 32 Atk / 2 SpD / 32 Spe
Jolly Nature
- Close Combat
- Poison Jab
- Fake Out
- Quick Guard

Kingambit @ Assault Vest
Ability: Defiant
EVs: 32 HP / 32 Atk / 2 SpD
Adamant Nature
- Kowtow Cleave
- Sucker Punch
- Iron Head
- Low Kick
`
 },
 {
  id: "zangoose-con-toxisfera",
  nombre: "Zangoose con Toxisfera",
  nombre_en: "Toxic Boost Zangoose",
  codigo: "",
  autor: "LenVGC",
  fuente: "Vídeo de LenVGC",
  enlace: "https://www.youtube.com/watch?v=FlPv-XEXfgU",
  pais: "",
  fecha: "2026-12-04",
  regulacion: "M-D",
  tipo: "raro",
  estilos: ["ataque total"],
  dificultad: 2,
  frase: "La Toxisfera activa Ímpetu Tóxico y dobla la potencia de Fachada. Sorpresa para ganar el turno 1 y Amago para romper Protección. Floette y Raichu Y son las dos megas.",
  frase_en: "Toxic Orb triggers Toxic Boost and doubles Facade's power. Fake Out wins turn 1 and Feint breaks Protect. Floette and Raichu Y are the two Megas.",
  salida: ["Zangoose", "Raichu"],
  detras: ["Heatran", "Floette-Eternal"],
  equipo: `
Zangoose @ Toxic Orb
Ability: Toxic Boost
EVs: 2 HP / 32 Atk / 32 Spe
Jolly Nature
- Fake Out
- Facade
- Protect
- Feint

Rillaboom @ Assault Vest
Ability: Grassy Surge
EVs: 32 HP / 5 Atk / 1 Def / 20 SpD / 8 Spe
Adamant Nature
- Grassy Glide
- Wood Hammer
- High Horsepower
- Fake Out

Raichu @ Raichunite Y
Ability: Lightning Rod
EVs: 28 HP / 14 Def / 24 Spe
Timid Nature
- Zap Cannon
- Focus Blast
- Fake Out
- Protect

Heatran @ Life Orb
Ability: Flash Fire
EVs: 2 HP / 32 SpA / 32 Spe
Modest Nature
- Heat Wave
- Earth Power
- Flash Cannon
- Protect

Floette-Eternal @ Floettite
Ability: Flower Veil
EVs: 20 HP / 22 Def / 5 SpA / 19 Spe
Modest Nature
- Moonblast
- Calm Mind
- Dazzling Gleam
- Protect

Basculegion @ Choice Band
Ability: Adaptability
EVs: 12 Atk / 11 Def / 14 SpD / 29 Spe
Jolly Nature
- Last Respects
- Flip Turn
- Wave Crash
- Aqua Jet
`
 },
 {
  id: "espathra-y-relevo",
  nombre: "Espathra y Relevo",
  nombre_en: "Espathra Baton Pass",
  codigo: "",
  autor: "LenVGC",
  fuente: "Vídeo de LenVGC",
  enlace: "https://www.youtube.com/watch?v=FlPv-XEXfgU",
  pais: "",
  fecha: "2026-12-04",
  regulacion: "M-D",
  tipo: "raro",
  estilos: ["equilibrado"],
  dificultad: 3,
  frase: "Espathra gana velocidad cada turno y sube con Paz Mental; con Relevo le pasa todo a Primarina o a Mega Heatran. Incineroar y Rillaboom le dan los turnos que necesita.",
  frase_en: "Espathra gains Speed every turn and sets up Calm Mind, then Baton Passes it all to Primarina or Mega Heatran. Incineroar and Rillaboom buy the turns it needs.",
  salida: ["Espathra", "Incineroar"],
  detras: ["Primarina", "Heatran"],
  equipo: `
Incineroar @ Sitrus Berry
Ability: Intimidate
EVs: 32 HP / 14 Def / 20 SpD
Careful Nature
- Parting Shot
- Flare Blitz
- Throat Chop
- Fake Out

Espathra @ Grassy Seed
Ability: Speed Boost
EVs: 28 HP / 30 Def / 8 SpD
Timid Nature
- Protect
- Lumina Crash
- Calm Mind
- Baton Pass

Rillaboom @ Assault Vest
Ability: Grassy Surge
EVs: 32 HP / 5 Atk / 1 Def / 20 SpD / 8 Spe
Adamant Nature
- Wood Hammer
- Grassy Glide
- High Horsepower
- Fake Out

Heatran @ Heatranite
Ability: Flash Fire
EVs: 31 HP / 25 Def / 5 SpA / 5 SpD
Modest Nature
- Protect
- Heat Wave
- Flash Cannon
- Power Gem

Raichu @ Raichunite Y
Ability: Lightning Rod
EVs: 28 HP / 14 Def / 24 Spe
Timid Nature
- Protect
- Zap Cannon
- Focus Blast
- Fake Out

Primarina @ Leftovers
Ability: Liquid Voice
EVs: 21 HP / 24 Def / 5 SpA / 16 Spe
Modest Nature
- Protect
- Hyper Voice
- Moonblast
- Calm Mind
`
 },
 {
  id: "armarouge-y-campo-psiquico",
  nombre: "Armarouge y Campo Psíquico",
  nombre_en: "Armarouge & Psychic Terrain",
  codigo: "",
  autor: "LenVGC",
  fuente: "Vídeo de LenVGC",
  enlace: "https://www.youtube.com/watch?v=FlPv-XEXfgU",
  pais: "",
  fecha: "2026-12-04",
  regulacion: "M-D",
  tipo: "meta",
  estilos: ["campo psíquico", "espacio raro", "viento afín"],
  dificultad: 3,
  frase: "Indeedee pone Campo Psíquico y desvía golpes. Terremoto de Salamence activa a propósito el Seguro Debilidad de Armarouge, que aguanta con Aguante y después arrasa con Vasta Fuerza.",
  frase_en: "Indeedee sets Psychic Terrain and redirects. Salamence's Earthquake deliberately triggers Armarouge's Weakness Policy while it Endures, then it sweeps with Expanding Force.",
  salida: ["Indeedee-F", "Armarouge"],
  detras: ["Salamence", "Basculegion"],
  equipo: `
Basculegion @ Choice Scarf
Ability: Adaptability
EVs: 23 Atk / 11 Def / 32 Spe
Jolly Nature
- Wave Crash
- Flip Turn
- Last Respects
- Aqua Jet

Indeedee-F @ Psychic Seed
Ability: Psychic Surge
EVs: 32 HP / 32 Def / 2 SpD
Bold Nature
- Psychic
- Helping Hand
- Follow Me
- Trick Room

Armarouge @ Weakness Policy
Ability: Weak Armor
EVs: 2 HP / 32 SpA / 32 Spe
Modest Nature
- Armor Cannon
- Expanding Force
- Aura Sphere
- Endure

Salamence @ Salamencite
Ability: Intimidate
EVs: 2 HP / 32 SpA / 32 Spe
Timid Nature
- Hyper Voice
- Earthquake
- Tailwind
- Protect

Sneasler @ White Herb
Ability: Unburden
EVs: 2 HP / 32 Atk / 32 Spe
Jolly Nature
- Fake Out
- Close Combat
- Gunk Shot
- Protect

Sylveon @ Fairy Feather
Ability: Pixilate
EVs: 31 HP / 23 Def / 10 SpA / 2 Spe
Modest Nature
- Hyper Voice
- Hyper Beam
- Calm Mind
- Protect
`
 },
 {
  id: "scovillain-y-regidrago",
  nombre: "Scovillain y Regidrago",
  nombre_en: "Scovillain & Regidrago",
  codigo: "",
  autor: "LenVGC",
  fuente: "Vídeo de LenVGC",
  enlace: "https://www.youtube.com/watch?v=FlPv-XEXfgU",
  pais: "",
  fecha: "2026-12-04",
  regulacion: "M-D",
  tipo: "raro",
  estilos: ["viento afín"],
  dificultad: 2,
  frase: "Mega Scovillain se lleva los golpes con Polvo Ira y quema a quien lo ataca, mientras Regidrago conserva la vida para que Dracoenergía pegue al máximo.",
  frase_en: "Mega Scovillain draws attacks with Rage Powder and burns whoever hits it, while Regidrago keeps its HP so Dragon Energy hits at full power.",
  salida: ["Scovillain", "Regidrago"],
  detras: ["Rillaboom", "Basculegion"],
  equipo: `
Regidrago @ Life Orb
Ability: Dragon's Maw
EVs: 2 HP / 32 SpA / 32 Spe
Timid Nature
- Dragon Energy
- Draco Meteor
- Earth Power
- Protect

Whimsicott @ Focus Sash
Ability: Prankster
EVs: 2 HP / 32 SpA / 32 Spe
Timid Nature
- Moonblast
- Fake Tears
- Protect
- Tailwind

Basculegion @ Mystic Water
Ability: Adaptability
EVs: 1 HP / 8 Atk / 11 Def / 14 SpD / 32 Spe
Adamant Nature
- Wave Crash
- Aqua Jet
- Last Respects
- Protect

Scovillain @ Scovillainite
Ability: Moody
EVs: 32 HP / 19 Def / 15 SpD
Bold Nature
- Overheat
- Giga Drain
- Rage Powder
- Protect

Rillaboom @ Assault Vest
Ability: Grassy Surge
EVs: 32 HP / 5 Atk / 1 Def / 20 SpD / 8 Spe
Adamant Nature
- Wood Hammer
- High Horsepower
- Fake Out
- Grassy Glide

Gholdengo @ Choice Specs
Ability: Good as Gold
EVs: 2 HP / 32 SpA / 32 Spe
Timid Nature
- Make It Rain
- Shadow Ball
- Power Gem
- Trick
`
 },
 {
  id: "equilibrado-con-mega-heatran",
  nombre: "Equilibrado con Mega Heatran",
  nombre_en: "Mega Heatran Balance",
  codigo: "",
  autor: "LenVGC",
  fuente: "Vídeo de LenVGC",
  enlace: "https://www.youtube.com/watch?v=FlPv-XEXfgU",
  pais: "",
  fecha: "2026-12-04",
  regulacion: "M-D",
  tipo: "facil",
  estilos: ["equilibrado", "viento afín", "espacio raro"],
  dificultad: 1,
  frase: "Un equipo que se adapta: Viento Afín con Staraptor, Espacio Raro con Farigiraf e Intimidación para ganar turnos. Bueno para aprender porque casi nunca sales sin plan.",
  frase_en: "A flexible team: Tailwind with Staraptor, Trick Room with Farigiraf and Intimidate to buy turns. Great for learning because you nearly always have a plan.",
  salida: ["Staraptor", "Rillaboom"],
  detras: ["Heatran", "Primarina"],
  equipo: `
Staraptor @ Staraptite
Ability: Intimidate
EVs: 29 HP / 1 Atk / 4 SpD / 32 Spe
Jolly Nature
- Close Combat
- Brave Bird
- Tailwind
- Protect

Heatran @ Heatranite
Ability: Flash Fire
EVs: 31 HP / 25 Def / 5 SpA / 5 SpD
Modest Nature
- Flash Cannon
- Earth Power
- Heat Wave
- Protect

Rillaboom @ Assault Vest
Ability: Grassy Surge
EVs: 32 HP / 5 Atk / 1 Def / 20 SpD / 8 Spe
Adamant Nature
- Fake Out
- Wood Hammer
- U-turn
- Grassy Glide

Primarina @ Life Orb
Ability: Liquid Voice
EVs: 24 HP / 18 Def / 24 SpA
Modest Nature
- Protect
- Hyper Voice
- Moonblast
- Aqua Jet

Regidrago @ Dragon Fang
Ability: Dragon's Maw
EVs: 2 HP / 8 Def / 14 SpA / 10 SpD / 32 Spe
Modest Nature
- Protect
- Earth Power
- Dragon Energy
- Draco Meteor

Farigiraf @ Sitrus Berry
Ability: Armor Tail
EVs: 31 HP / 24 Def / 11 SpD
Calm Nature
- Psychic
- Protect
- Trick Room
- Helping Hand
`
 },
 {
  id: "canto-mortal-con-mega-gengar",
  nombre: "Canto Mortal con Mega Gengar",
  nombre_en: "Mega Gengar Perish Trap",
  codigo: "",
  autor: "GuildMeta",
  fuente: "Publicado en GuildMeta; PokeAlex jugó uno casi igual",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-13",
  regulacion: "M-D",
  tipo: "raro",
  estilos: ["lluvia"],
  dificultad: 3,
  frase: "Mega Gengar no deja cambiar: usa Canto Mortal, gana tres turnos con Protección, Somnífero y Sorpresa, y el rival cae solo. Si no puedes encerrarlos, juega la lluvia con Swampert.",
  frase_en: "Mega Gengar stops them from switching: use Perish Song, stall three turns with Protect, Sleep Powder and Fake Out, and they faint. If you cannot trap them, play rain with Swampert.",
  salida: ["Gengar", "Vivillon"],
  detras: ["Politoed", "Scrafty"],
  equipo: `
Gengar @ Gengarite
Ability: Cursed Body
EVs: 2 HP / 32 SpA / 32 Spe
Modest Nature
- Sludge Bomb
- Shadow Ball
- Perish Song
- Protect

Rillaboom @ Occa Berry
Ability: Grassy Surge
EVs: 30 HP / 16 Atk / 1 Def / 19 SpD
Sassy Nature
- U-turn
- Fake Out
- Grassy Glide
- Protect

Politoed @ Sitrus Berry
Ability: Drizzle
EVs: 32 HP / 32 Def / 2 SpD
Calm Nature
- Weather Ball
- Perish Song
- Encore
- Protect

Swampert @ Swampertite
Ability: Torrent
EVs: 18 HP / 30 Atk / 18 Spe
Adamant Nature
- High Horsepower
- Wave Crash
- Ice Punch
- Protect

Scrafty @ Eject Button
Ability: Intimidate
EVs: 3 HP / 32 Atk / 31 Spe
Sassy Nature
- Fake Out
- Drain Punch
- Knock Off
- Detect

Vivillon @ Focus Sash
Ability: Compound Eyes
EVs: 2 HP / 32 SpA / 32 Spe
Timid Nature
- Hurricane
- Sleep Powder
- Rage Powder
- Protect
`
 },
 {
  id: "sol-y-lluvia-en-el-mismo-equipo",
  nombre: "Sol y lluvia en el mismo equipo",
  nombre_en: "Sun and Rain in one team",
  codigo: "",
  autor: "GuildMeta",
  fuente: "Publicado en GuildMeta",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-13",
  regulacion: "M-D",
  tipo: "meta",
  estilos: ["sol", "lluvia", "viento afín"],
  dificultad: 3,
  frase: "Dos equipos en uno. Con sol, Charizard Y y Venusaur con Clorofila; con lluvia, Pelipper, Swampert y Archaludon. Elige el clima que peor le venga al rival y no los mezcles.",
  frase_en: "Two teams in one. Sun with Charizard Y and Chlorophyll Venusaur; rain with Pelipper, Swampert and Archaludon. Bring the weather your opponent hates and do not mix them.",
  salida: ["Pelipper", "Swampert"],
  detras: ["Archaludon", "Grimmsnarl"],
  equipo: `
Pelipper @ Sitrus Berry
Ability: Drizzle
EVs: 31 HP / 1 Def / 5 SpA / 18 SpD / 11 Spe
Modest Nature
- Weather Ball
- Hurricane
- Tailwind
- Wide Guard

Venusaur @ Focus Sash
Ability: Chlorophyll
EVs: 2 HP / 32 SpA / 32 Spe
Modest Nature
- Leaf Storm
- Sludge Bomb
- Sleep Powder
- Protect

Archaludon @ Assault Vest
Ability: Stamina
EVs: 32 HP / 1 Def / 2 SpA / 20 SpD / 11 Spe
Bold Nature
- Draco Meteor
- Electro Shot
- Aura Sphere
- Flash Cannon

Charizard @ Charizardite Y
Ability: Blaze
EVs: 2 HP / 32 SpA / 32 Spe
Modest Nature
- Heat Wave
- Weather Ball
- Scorching Sands
- Protect

Swampert @ Swampertite
Ability: Torrent
EVs: 18 HP / 30 Atk / 18 Spe
Adamant Nature
- Wave Crash
- High Horsepower
- Ice Punch
- Protect

Grimmsnarl @ Light Clay
Ability: Prankster
EVs: 32 HP / 18 Def / 16 SpD
Careful Nature
- Spirit Break
- Parting Shot
- Reflect
- Light Screen
`
 },
 {
  id: "arena-con-tyranitar-y-excadrill",
  nombre: "Arena con Tyranitar y Excadrill",
  nombre_en: "Tyranitar & Excadrill Sand",
  codigo: "",
  autor: "BylanXx",
  fuente: "Ganó RookideeVGC Qualifier, 9-2",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-13",
  regulacion: "M-D",
  tipo: "facil",
  estilos: ["arena", "viento afín"],
  dificultad: 1,
  frase: "Excadrill con Ímpetu Arena va antes que todos mientras dure la arena. Sinistcha les quita golpes de encima y Milotic castiga a quien use Intimidación.",
  frase_en: "Sand Rush Excadrill moves before everyone while sand is up. Sinistcha takes hits for them and Milotic punishes Intimidate.",
  salida: ["Tyranitar", "Excadrill"],
  detras: ["Sinistcha", "Milotic"],
  equipo: `
Tyranitar @ Tyranitarite
Ability: Sand Stream
EVs: 2 HP / 32 Atk / 32 Spe
Jolly Nature
- Rock Slide
- Knock Off
- Dragon Dance
- Protect

Excadrill @ Focus Sash
Ability: Sand Rush
EVs: 32 Atk / 2 Def / 32 Spe
Adamant Nature
- High Horsepower
- Iron Head
- Rock Slide
- Protect

Milotic @ Sitrus Berry
Ability: Competitive
EVs: 32 HP / 17 Def / 8 SpA / 5 SpD / 4 Spe
Calm Nature
- Scald
- Ice Beam
- Icy Wind
- Protect

Staraptor @ Staraptite
Ability: Intimidate
EVs: 29 HP / 5 Atk / 32 Spe
Jolly Nature
- Close Combat
- Brave Bird
- Tailwind
- Protect

Sinistcha @ Rocky Helmet
Ability: Hospitality
EVs: 32 HP / 32 Def / 2 SpA
Bold Nature
- Matcha Gotcha
- Strength Sap
- Rage Powder
- Protect

Gholdengo @ Life Orb
Ability: Good as Gold
EVs: 7 HP / 27 SpA / 32 Spe
Modest Nature
- Shadow Ball
- Make It Rain
- Nasty Plot
- Protect
`
 },
 {
  id: "espacio-raro-puro",
  nombre: "Espacio Raro puro",
  nombre_en: "Hard Trick Room",
  codigo: "",
  autor: "Lost",
  fuente: "Ganó ValkrixVGC Champions League #13, 8-1",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-13",
  regulacion: "M-D",
  tipo: "raro",
  estilos: ["espacio raro", "campo psíquico"],
  dificultad: 2,
  frase: "Todo el equipo es lento. Indeedee o Maushold desvían golpes mientras pones Espacio Raro, y Torkoal con Estallido o Hatterene con Vasta Fuerza rematan. Nunca gastes más de un turno sin pegar.",
  frase_en: "The whole team is slow. Indeedee or Maushold redirect while Trick Room goes up, then Torkoal's Eruption or Hatterene's Expanding Force finish. Never waste more than one turn without attacking.",
  salida: ["Indeedee-F", "Hatterene"],
  detras: ["Torkoal", "Gallade"],
  equipo: `
Gallade @ Iron Ball
Ability: Sharpness
EVs: 32 HP / 32 Atk / 2 Def
Brave Nature
- Trick Room
- Wide Guard
- Psycho Cut
- Sacred Sword

Indeedee-F @ Psychic Seed
Ability: Psychic Surge
EVs: 32 HP / 32 Def / 2 SpD
Relaxed Nature
- Follow Me
- Helping Hand
- Trick Room
- Psychic

Hatterene @ Life Orb
Ability: Magic Bounce
EVs: 32 HP / 2 Def / 32 SpA
Quiet Nature
- Expanding Force
- Dazzling Gleam
- Trick Room
- Protect

Maushold @ Wide Lens
Ability: Technician
EVs: 2 HP / 32 Atk / 32 Spe
Jolly Nature
- Protect
- Follow Me
- Taunt
- Population Bomb

Torkoal @ Choice Specs
Ability: Drought
EVs: 32 HP / 32 SpA / 2 SpD
Quiet Nature
- Weather Ball
- Eruption
- Solar Beam
- Earth Power

Tyranitar @ Tyranitarite
Ability: Sand Stream
EVs: 32 HP / 32 Atk / 2 SpD
Brave Nature
- Protect
- Curse
- Rock Slide
- Knock Off
`
 },
 {
  id: "equilibrado-con-mega-tatsugiri-y-registeel",
  nombre: "Equilibrado con Mega Tatsugiri y Registeel",
  nombre_en: "Mega Tatsugiri & Registeel Balance",
  codigo: "",
  autor: "VR Pastes",
  fuente: "Captura de Riopaser, VR Pastes",
  enlace: "https://www.vrpastes.com/98qsvtkv",
  pais: "",
  fecha: "2026-12-12",
  regulacion: "M-D",
  tipo: "raro",
  estilos: ["equilibrado"],
  dificultad: 2,
  frase: "Sin Dondozo: Tatsugiri con Colector ataca por su cuenta y come los golpes de agua. Registeel sube defensa detrás de Intimidación y Mimikyu busca un turno para Danza Espada.",
  frase_en: "No Dondozo here: Storm Drain Tatsugiri attacks on its own and absorbs Water moves. Registeel boosts Defense behind Intimidate, and Mimikyu looks for one turn to use Swords Dance.",
  salida: ["Incineroar", "Registeel"],
  detras: ["Tatsugiri", "Mimikyu"],
  equipo: `
Tatsugiri @ Tatsugirinite
Ability: Storm Drain
EVs: 22 HP / 16 Def / 5 SpA / 1 SpD / 22 Spe
Modest Nature
- Draco Meteor
- Dragon Pulse
- Muddy Water
- Protect

Registeel @ Leftovers
Ability: Clear Body
EVs: 32 HP / 10 Def / 24 SpD
Impish Nature
- Body Press
- Iron Head
- Iron Defense
- Protect

Raichu @ Raichunite Y
Ability: Lightning Rod
EVs: 32 HP / 11 Def / 23 Spe
Timid Nature
- Fake Out
- Zap Cannon
- Focus Blast
- Protect

Incineroar @ Sitrus Berry
Ability: Intimidate
EVs: 32 HP / 14 Def / 20 SpD
Careful Nature
- Fake Out
- Flare Blitz
- Throat Chop
- Parting Shot

Mimikyu @ Life Orb
Ability: Disguise
EVs: 29 HP / 32 Atk / 5 Def
Adamant Nature
- Protect
- Play Rough
- Swords Dance
- Shadow Sneak

Rillaboom @ Assault Vest
Ability: Grassy Surge
EVs: 30 HP / 16 Atk / 1 Def / 19 SpD
Adamant Nature
- Fake Out
- Grassy Glide
- Wood Hammer
- U-turn
`
 },
 {
  id: "tantomissoit-king-s-gambit-14",
  nombre: "Equipo de TantomissoIT",
  nombre_en: "TantomissoIT's team",
  codigo: "",
  autor: "TantomissoIT",
  fuente: "King's Gambit #14",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-12",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "Ganó King's Gambit #14 con 13-1, entre 282 jugadores.",
  frase_en: "Won King's Gambit #14 at 13-1, out of 282 players.",
  salida: [],
  detras: [],
  equipo: `
Pelipper @ Sitrus Berry
Ability: Drizzle
Modest Nature
- Wide Guard
- Tailwind
- Weather Ball
- Hurricane

Basculegion @ Choice Band
Ability: Swift Swim
Adamant Nature
- Wave Crash
- Aqua Jet
- Flip Turn
- Last Respects

Archaludon @ Assault Vest
Ability: Stamina
Bold Nature
- Electro Shot
- Draco Meteor
- Snarl
- Flash Cannon

Grimmsnarl @ Light Clay
Ability: Prankster
Careful Nature
- Spirit Break
- Reflect
- Light Screen
- Parting Shot

Metagross @ Metagrossite
Ability: Clear Body
Jolly Nature
- Protect
- Psychic Fangs
- Iron Head
- Body Press

Garchomp @ Choice Scarf
Ability: Rough Skin
Adamant Nature
- Stomping Tantrum
- Rock Tomb
- Rock Slide
- Dragon Claw
`
 },
 {
  id: "adityaks-maddo-s-cup-14",
  nombre: "Equipo de AdityaKS",
  nombre_en: "AdityaKS's team",
  codigo: "",
  autor: "AdityaKS",
  fuente: "Maddo's Cup #14",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-12",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "Ganó Maddo's Cup #14 con 10-1, entre 107 jugadores.",
  frase_en: "Won Maddo's Cup #14 at 10-1, out of 107 players.",
  salida: [],
  detras: [],
  equipo: `
Regidrago @ Life Orb
Ability: Dragon's Maw
Timid Nature
- Dragon Energy
- Draco Meteor
- Earth Power
- Protect

Indeedee-F @ Sitrus Berry
Ability: Psychic Surge
Relaxed Nature
- Psychic
- Helping Hand
- Follow Me
- Protect

Gardevoir @ Gardevoirite
Ability: Synchronize
Timid Nature
- Hyper Voice
- Expanding Force
- Calm Mind
- Protect

Talonflame @ Expert Belt
Ability: Gale Wings
Jolly Nature
- Dual Wingbeat
- Flare Blitz
- Tailwind
- Protect

Terrakion @ Focus Sash
Ability: Justified
Adamant Nature
- Close Combat
- Rock Slide
- High Horsepower
- Protect

Gengar @ Gengarite
Ability: Cursed Body
Timid Nature
- Sludge Bomb
- Shadow Ball
- Focus Blast
- Protect
`
 },
 {
  id: "gus-0z-mons-at-noon-2",
  nombre: "Equipo de Gus_0Z",
  nombre_en: "Gus_0Z's team",
  codigo: "",
  autor: "Gus_0Z",
  fuente: "Mons at Noon #2",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-15",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "Ganó Mons at Noon #2 con 11-0, entre 87 jugadores.",
  frase_en: "Won Mons at Noon #2 at 11-0, out of 87 players.",
  salida: [],
  detras: [],
  equipo: `
Whimsicott @ Focus Sash
Ability: Prankster
Timid Nature
- Moonblast
- Tailwind
- Encore
- Protect

Regidrago @ Life Orb
Ability: Dragon's Maw
Modest Nature
- Dragon Energy
- Draco Meteor
- Earth Power
- Protect

Metagross @ Metagrossite
Ability: Clear Body
Adamant Nature
- Iron Head
- Psychic Fangs
- Stomping Tantrum
- Protect

Sneasler @ Psychic Seed
Ability: Unburden
Adamant Nature
- Dire Claw
- Close Combat
- Rock Tomb
- Protect

Indeedee-F @ Rocky Helmet
Ability: Psychic Surge
Bold Nature
- Follow Me
- Psychic
- Helping Hand
- Protect

Charizard @ Charizardite Y
Ability: Blaze
Modest Nature
- Weather Ball
- Heat Wave
- Scorching Sands
- Protect
`
 },
 {
  id: "qrdemac-shaymin-s-300-special",
  nombre: "Equipo de QrdeMac",
  nombre_en: "QrdeMac's team",
  codigo: "",
  autor: "QrdeMac",
  fuente: "Shaymin's 300 Special",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-14",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "Ganó Shaymin's 300 Special con 9-1, entre 71 jugadores.",
  frase_en: "Won Shaymin's 300 Special at 9-1, out of 71 players.",
  salida: [],
  detras: [],
  equipo: `
Raichu @ Raichunite Y
Ability: Lightning Rod
Timid Nature
- Protect
- Fake Out
- Zap Cannon
- Focus Blast

Staraptor @ Staraptite
Ability: Intimidate
Jolly Nature
- Protect
- Roost
- Close Combat
- Brave Bird

Dondozo @ Leftovers
Ability: Unaware
Adamant Nature
- Protect
- Substitute
- Order Up
- Wave Crash

Glimmora @ Assault Vest
Ability: Toxic Debris
Timid Nature
- Power Gem
- Mortal Spin
- Earth Power
- Sludge Bomb

Tatsugiri @ Focus Sash
Ability: Commander
Timid Nature
- Protect
- Draco Meteor
- Muddy Water
- Icy Wind

Heatran @ Life Orb
Ability: Flash Fire
Modest Nature
- Protect
- Flash Cannon
- Earth Power
- Heat Wave
`
 },
 {
  id: "okaime-intimidators-champions-challenge-59",
  nombre: "Equipo de okaime",
  nombre_en: "okaime's team",
  codigo: "",
  autor: "okaime",
  fuente: "Intimidators Champions Challenge #59",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-14",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "Ganó Intimidators Champions Challenge #59 con 8-2, entre 67 jugadores.",
  frase_en: "Won Intimidators Champions Challenge #59 at 8-2, out of 67 players.",
  salida: [],
  detras: [],
  equipo: `
Floette-Eternal @ Floettite
Ability: Flower Veil
Modest Nature
- Calm Mind
- Protect
- Moonblast
- Dazzling Gleam

Incineroar @ Sitrus Berry
Ability: Intimidate
Careful Nature
- Fake Out
- Parting Shot
- Throat Chop
- Flare Blitz

Rillaboom @ Assault Vest
Ability: Grassy Surge
Adamant Nature
- Fake Out
- Wood Hammer
- Grassy Glide
- High Horsepower

Garchomp @ Garchompite Z
Ability: Rough Skin
Modest Nature
- Protect
- Earth Power
- Power Gem
- Dragon Pulse

Basculegion @ Choice Scarf
Ability: Adaptability
Jolly Nature
- Flip Turn
- Wave Crash
- Aqua Jet
- Last Respects

Sneasler @ White Herb
Ability: Unburden
Adamant Nature
- Fake Out
- Protect
- Close Combat
- Poison Jab
`
 },
 {
  id: "aerxdri-metavgc-arena-7",
  nombre: "Equipo de aerxdri",
  nombre_en: "aerxdri's team",
  codigo: "",
  autor: "aerxdri",
  fuente: "METAVGC ARENA #7",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-12",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "Ganó METAVGC ARENA #7 con 9-1, entre 58 jugadores.",
  frase_en: "Won METAVGC ARENA #7 at 9-1, out of 58 players.",
  salida: [],
  detras: [],
  equipo: `
Heatran @ Life Orb
Ability: Flash Fire
Modest Nature
- Earth Power
- Heat Wave
- Flash Cannon
- Protect

Floette-Eternal @ Floettite
Ability: Flower Veil
Timid Nature
- Dazzling Gleam
- Protect
- Light of Ruin
- Moonblast

Regieleki @ Magnet
Ability: Transistor
Timid Nature
- Electroweb
- Protect
- Thunder Cage
- Light Screen

Staraptor @ Staraptite
Ability: Intimidate
Jolly Nature
- Protect
- Tailwind
- Brave Bird
- Close Combat

Basculegion @ Focus Sash
Ability: Adaptability
Jolly Nature
- Liquidation
- Aqua Jet
- Protect
- Last Respects

Regidrago @ Dragon Fang
Ability: Dragon's Maw
Modest Nature
- Dragon Energy
- Earth Power
- Protect
- Draco Meteor
`
 },
 {
  id: "jnrsalvador-tuesday-throwdowns-5",
  nombre: "Equipo de jnrsalvador",
  nombre_en: "jnrsalvador's team",
  codigo: "",
  autor: "jnrsalvador",
  fuente: "Tuesday Throwdowns #5",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-16",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "Ganó Tuesday Throwdowns #5 con 8-0, entre 57 jugadores.",
  frase_en: "Won Tuesday Throwdowns #5 at 8-0, out of 57 players.",
  salida: [],
  detras: [],
  equipo: `
Incineroar @ Sitrus Berry
Ability: Intimidate
Careful Nature
- Fake Out
- Flare Blitz
- Throat Chop
- Parting Shot

Rillaboom @ Assault Vest
Ability: Grassy Surge
Adamant Nature
- Fake Out
- Wood Hammer
- Grassy Glide
- High Horsepower

Basculegion @ Choice Scarf
Ability: Adaptability
Jolly Nature
- Wave Crash
- Last Respects
- Flip Turn
- Aqua Jet

Sneasler @ White Herb
Ability: Unburden
Adamant Nature
- Protect
- Fake Out
- Close Combat
- Gunk Shot

Floette-Eternal @ Floettite
Ability: Flower Veil
Modest Nature
- Protect
- Dazzling Gleam
- Draining Kiss
- Calm Mind

Garchomp @ Garchompite Z
Ability: Rough Skin
Modest Nature
- Protect
- Dragon Pulse
- Earth Power
- Power Gem
`
 },
 {
  id: "skullttbone-apexvgc-tour-m-d-2",
  nombre: "Equipo de SkullTTBone",
  nombre_en: "SkullTTBone's team",
  codigo: "",
  autor: "SkullTTBone",
  fuente: "ApexVGC Tour M-D #2",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-12",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "Ganó ApexVGC Tour M-D #2 con 8-2, entre 56 jugadores.",
  frase_en: "Won ApexVGC Tour M-D #2 at 8-2, out of 56 players.",
  salida: [],
  detras: [],
  equipo: `
Registeel @ Leftovers
Ability: Clear Body
Careful Nature
- Iron Head
- Body Press
- Iron Defense
- Protect

Rillaboom @ Assault Vest
Ability: Grassy Surge
Adamant Nature
- Grassy Glide
- Fake Out
- Wood Hammer
- High Horsepower

Whimsicott @ Focus Sash
Ability: Prankster
Timid Nature
- Moonblast
- Tailwind
- Encore
- Protect

Regidrago @ Life Orb
Ability: Dragon's Maw
Timid Nature
- Dragon Energy
- Draco Meteor
- Protect
- Earth Power

Terrakion @ Choice Band
Ability: Justified
Jolly Nature
- Poison Jab
- High Horsepower
- Rock Slide
- Close Combat

Charizard @ Charizardite Y
Ability: Blaze
Modest Nature
- Heat Wave
- Scorching Sands
- Weather Ball
- Protect
`
 },
 {
  id: "flaneurx-amyverse-vgc-champions-arena-23",
  nombre: "Equipo de FlaneurX",
  nombre_en: "FlaneurX's team",
  codigo: "",
  autor: "FlaneurX",
  fuente: "Amyverse VGC Champions Arena #23",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-14",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "Ganó Amyverse VGC Champions Arena #23 con 8-1, entre 53 jugadores.",
  frase_en: "Won Amyverse VGC Champions Arena #23 at 8-1, out of 53 players.",
  salida: [],
  detras: [],
  equipo: `
Basculegion @ Choice Scarf
Ability: Adaptability
Jolly Nature
- Aqua Jet
- Flip Turn
- Last Respects
- Wave Crash

Rillaboom @ Life Orb
Ability: Grassy Surge
Adamant Nature
- Fake Out
- Grassy Glide
- Wood Hammer
- High Horsepower

Incineroar @ Charcoal
Ability: Intimidate
Adamant Nature
- Fake Out
- Flare Blitz
- Throat Chop
- Parting Shot

Primarina @ Leftovers
Ability: Liquid Voice
Modest Nature
- Calm Mind
- Protect
- Hyper Voice
- Moonblast

Raichu @ Raichunite Y
Ability: Lightning Rod
Timid Nature
- Fake Out
- Focus Blast
- Zap Cannon
- Protect

Metagross @ Assault Vest
Ability: Clear Body
Adamant Nature
- Bullet Punch
- Psychic Fangs
- Iron Head
- Stomping Tantrum
`
 },
 {
  id: "eternalton-prof-kai-s-4-year-anniversary",
  nombre: "Equipo de eternalton",
  nombre_en: "eternalton's team",
  codigo: "",
  autor: "eternalton",
  fuente: "Prof. Kai's 4 Year Anniversary",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-14",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "Ganó Prof. Kai's 4 Year Anniversary con 9-1, entre 50 jugadores.",
  frase_en: "Won Prof. Kai's 4 Year Anniversary at 9-1, out of 50 players.",
  salida: [],
  detras: [],
  equipo: `
Raichu @ Raichunite Y
Ability: Lightning Rod
Timid Nature
- Zap Cannon
- Focus Blast
- Fake Out
- Protect

Rillaboom @ Assault Vest
Ability: Grassy Surge
Adamant Nature
- Fake Out
- Wood Hammer
- Grassy Glide
- High Horsepower

Heatran @ Shuca Berry
Ability: Flash Fire
Modest Nature
- Protect
- Substitute
- Earth Power
- Magma Storm

Gholdengo @ Life Orb
Ability: Good as Gold
Modest Nature
- Protect
- Nasty Plot
- Make It Rain
- Shadow Ball

Staraptor @ Staraptite
Ability: Intimidate
Jolly Nature
- Protect
- Tailwind
- Brave Bird
- Close Combat

Primarina @ Leftovers
Ability: Liquid Voice
Modest Nature
- Protect
- Calm Mind
- Hyper Voice
- Moonblast
`
 },
 {
  id: "tryyourbest-1-delites-champions-cup-6",
  nombre: "Equipo de tryyourbest 1",
  nombre_en: "tryyourbest 1's team",
  codigo: "",
  autor: "tryyourbest 1",
  fuente: "Delites Champions Cup #6",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-13",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "Ganó Delites Champions Cup #6 con 7-2, entre 50 jugadores.",
  frase_en: "Won Delites Champions Cup #6 at 7-2, out of 50 players.",
  salida: [],
  detras: [],
  equipo: `
Rillaboom @ Assault Vest
Ability: Grassy Surge
Adamant Nature
- Grassy Glide
- Wood Hammer
- High Horsepower
- Fake Out

Heatran @ Shuca Berry
Ability: Flash Fire
Modest Nature
- Heat Wave
- Flash Cannon
- Earth Power
- Protect

Raichu @ Raichunite Y
Ability: Lightning Rod
Timid Nature
- Protect
- Zap Cannon
- Focus Blast
- Fake Out

Staraptor @ Staraptite
Ability: Intimidate
Jolly Nature
- Brave Bird
- Close Combat
- Tailwind
- Protect

Sylveon @ Fairy Feather
Ability: Pixilate
Modest Nature
- Hyper Voice
- Hyper Beam
- Quick Attack
- Detect

Basculegion @ Focus Sash
Ability: Adaptability
Adamant Nature
- Last Respects
- Liquidation
- Aqua Jet
- Protect
`
 },
 {
  id: "heathbar-wolfey-patreon-tournament-6",
  nombre: "Equipo de Heathbar",
  nombre_en: "Heathbar's team",
  codigo: "",
  autor: "Heathbar",
  fuente: "Wolfey Patreon Tournament #6",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-12",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "Ganó Wolfey Patreon Tournament #6 con 8-1, entre 47 jugadores.",
  frase_en: "Won Wolfey Patreon Tournament #6 at 8-1, out of 47 players.",
  salida: [],
  detras: [],
  equipo: `
Regidrago @ Life Orb
Ability: Dragon's Maw
Timid Nature
- Dragon Energy
- Draco Meteor
- Earth Power
- Protect

Charizard @ Charizardite Y
Ability: Blaze
Modest Nature
- Heat Wave
- Weather Ball
- Scorching Sands
- Protect

Gholdengo @ Choice Specs
Ability: Good as Gold
Modest Nature
- Make It Rain
- Shadow Ball
- Power Gem
- Trick

Rillaboom @ Assault Vest
Ability: Grassy Surge
Adamant Nature
- Wood Hammer
- High Horsepower
- Grassy Glide
- Fake Out

Sneasler @ White Herb
Ability: Unburden
Adamant Nature
- Close Combat
- Gunk Shot
- Rock Tomb
- Protect

Whimsicott @ Focus Sash
Ability: Prankster
Timid Nature
- Moonblast
- Tailwind
- Encore
- Protect
`
 },
 {
  id: "luisin-caramelo-raro-9",
  nombre: "Equipo de luisin",
  nombre_en: "luisin's team",
  codigo: "",
  autor: "luisin",
  fuente: "CARAMELO RARO #9",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-14",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "Ganó CARAMELO RARO #9 con 9-0, entre 39 jugadores.",
  frase_en: "Won CARAMELO RARO #9 at 9-0, out of 39 players.",
  salida: [],
  detras: [],
  equipo: `
Regirock @ Grassy Seed
Ability: Clear Body
Impish Nature
- Rock Slide
- Body Press
- Protect
- Iron Defense

Rillaboom @ Assault Vest
Ability: Grassy Surge
Adamant Nature
- Fake Out
- U-turn
- Grassy Glide
- Wood Hammer

Floette-Eternal @ Floettite
Ability: Flower Veil
Modest Nature
- Moonblast
- Draining Kiss
- Calm Mind
- Protect

Incineroar @ Sitrus Berry
Ability: Intimidate
Careful Nature
- Fake Out
- Flare Blitz
- Parting Shot
- Throat Chop

Basculegion @ Focus Sash
Ability: Adaptability
Adamant Nature
- Last Respects
- Liquidation
- Aqua Jet
- Protect

Raichu @ Raichunite Y
Ability: Lightning Rod
Timid Nature
- Zap Cannon
- Fake Out
- Focus Blast
- Protect
`
 },
 {
  id: "altkyle-sketch-academy-sunday-m-d",
  nombre: "Equipo de Altkyle",
  nombre_en: "Altkyle's team",
  codigo: "",
  autor: "Altkyle",
  fuente: "Sketch Academy Sunday M-D",
  enlace: "https://guildmeta.com/pokemon-champions/teams",
  pais: "",
  fecha: "2026-12-14",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "Ganó Sketch Academy Sunday M-D con 7-1, entre 36 jugadores.",
  frase_en: "Won Sketch Academy Sunday M-D at 7-1, out of 36 players.",
  salida: [],
  detras: [],
  equipo: `
Salamence @ Salamencite
Ability: Intimidate
Timid Nature
- Hyper Voice
- Draco Meteor
- Tailwind
- Protect

Sneasler @ Grassy Seed
Ability: Unburden
Adamant Nature
- Dire Claw
- Close Combat
- Acrobatics
- Protect

Raichu @ Raichunite Y
Ability: Lightning Rod
Timid Nature
- Fake Out
- Zap Cannon
- Focus Blast
- Protect

Arcanine-Hisui @ Focus Sash
Ability: Rock Head
Jolly Nature
- Flare Blitz
- Head Smash
- Extreme Speed
- Protect

Kingambit @ Life Orb
Ability: Defiant
Adamant Nature
- Kowtow Cleave
- Sucker Punch
- Iron Head
- Protect

Rillaboom @ Assault Vest
Ability: Grassy Surge
Adamant Nature
- Fake Out
- Wood Hammer
- Grassy Glide
- High Horsepower
`
 },
 {
  id: "diaiinga-r-vgc-m-d-kickoff-cup",
  nombre: "Equipo de DiaIingA",
  nombre_en: "DiaIingA's team",
  codigo: "2RDN9HPJVG",
  autor: "DiaIingA",
  fuente: "r/VGC M-D Kickoff Cup",
  enlace: "https://championscodes.com/best/",
  pais: "",
  fecha: "2026-12-03",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "",
  frase_en: "",
  salida: [],
  detras: [],
  equipo: `
Charizard @ Charizardite Y

Rillaboom @ Assault Vest

Sneasler @ White Herb

Whimsicott @ Focus Sash

Gholdengo @ Choice Specs

Regidrago @ Life Orb
`
 },
 {
  id: "michaelsgvgc-singapore-pbl-2027-top-8",
  nombre: "Equipo de michaelsgvgc",
  nombre_en: "michaelsgvgc's team",
  codigo: "CLF9QKPMTL",
  autor: "michaelsgvgc",
  fuente: "Singapore PBL 2027 (top 8)",
  enlace: "https://championscodes.com/best/",
  pais: "Singapur",
  fecha: "2026-12-13",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "",
  frase_en: "",
  salida: [],
  detras: [],
  equipo: `
Floette-Eternal @ Floettite

Incineroar @ Sitrus Berry

Basculegion @ Life Orb

Rillaboom @ Assault Vest

Regieleki @ Focus Sash

Sneasler @ White Herb
`
 },
 {
  id: "heavy-bubbles-singapore-pbl-2027-top-8",
  nombre: "Equipo de Heavy_Bubbles",
  nombre_en: "Heavy_Bubbles's team",
  codigo: "8WWHC9HK2N",
  autor: "Heavy_Bubbles",
  fuente: "Singapore PBL 2027 (top 8)",
  enlace: "https://championscodes.com/best/",
  pais: "Singapur",
  fecha: "2026-12-12",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "",
  frase_en: "",
  salida: [],
  detras: [],
  equipo: `
Floette-Eternal @ Floettite

Raichu @ Raichunite Y

Incineroar @ Sitrus Berry

Volcarona @ Leftovers

Basculegion @ Choice Scarf

Rillaboom @ Assault Vest
`
 },
 {
  id: "paperrr748-terasquare-100-top-8",
  nombre: "Equipo de paperrr748",
  nombre_en: "paperrr748's team",
  codigo: "YMKQ1HSSTW",
  autor: "paperrr748",
  fuente: "TeraSquare #100 (top 8)",
  enlace: "https://championscodes.com/best/",
  pais: "",
  fecha: "2026-12-06",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "",
  frase_en: "",
  salida: [],
  detras: [],
  equipo: `
Metagross @ Metagrossite

Rillaboom @ Assault Vest

Regieleki @ Focus Sash

Sneasler @ Grassy Seed

Whimsicott @ Occa Berry

Regidrago @ Dragon Fang
`
 },
 {
  id: "lix12-poke-terasquare-100-top-8",
  nombre: "Equipo de lix12_poke",
  nombre_en: "lix12_poke's team",
  codigo: "CHS89DQ6B9",
  autor: "lix12_poke",
  fuente: "TeraSquare #100 (top 8)",
  enlace: "https://championscodes.com/best/",
  pais: "",
  fecha: "2026-12-06",
  regulacion: "M-D",
  tipo: "meta",
  estilos: [],
  dificultad: 0,
  frase: "",
  frase_en: "",
  salida: [],
  detras: [],
  equipo: `
Froslass @ Froslassite

Heatran @ Shuca Berry

Rillaboom @ Assault Vest

Regieleki @ Focus Sash

Sneasler @ Grassy Seed

Kingambit @ Life Orb
`
 }
];
/* Equipos nuevos del 2026-12-18: con unshift quedan arriba del todo de la lista. */
window.EQUIPOS.unshift(
{
id: "nerdofnow-kangaskhan-dozogiri-26",
nombre: "Mega Kangaskhan y Dozogiri con sol",
nombre_en: "Mega Kangaskhan and Dozogiri in sun",
codigo: "T83EX9C40P",
autor: "nerd_of_now",
fuente: "Suckerpunch réplicas",
enlace: "https://suckerpunch.gg/teams/replicas/M-D/MD244/",
pais: "",
fecha: "2026-12-12",
regulacion: "M-D",
tipo: "raro",
estilos: ["sol", "equilibrado"],
dificultad: 2,
frase: "Mega Kangaskhan y Dozogiri pegan muy fuerte juntos, con Torkoal poniendo el sol y Farigiraf protegiendo al equipo.",
frase_en: "Mega Kangaskhan and Dozogiri hit very hard together, with Torkoal setting sun and Farigiraf protecting the team.",
salida: ["Kangaskhan-Mega", "Tatsugiri"],
detras: ["Dondozo", "Sylveon"],
equipo: `Kangaskhan @ Kangaskhanite
Ability: Inner Focus
EVs: 2 HP / 32 Atk / 1 Def / 1 SpD / 30 Spe
Adamant Nature
- Double-Edge
- Sucker Punch
- Fake Out
- Protect

Tatsugiri @ Tatsugirinite
Ability: Commander
EVs: 1 HP / 1 Def / 32 SpA / 2 SpD / 30 Spe
Modest Nature
- Draco Meteor
- Muddy Water
- Icy Wind
- Protect

Torkoal @ Charcoal
Ability: Drought
EVs: 32 HP / 1 Def / 32 SpA / 1 SpD
Quiet Nature
- Eruption
- Earth Power
- Helping Hand
- Protect

Dondozo @ Leftovers
Ability: Unaware
EVs: 32 HP / 32 Atk / 2 SpD
Adamant Nature
- Wave Crash
- Earthquake
- Protect

Farigiraf @ Sitrus Berry
Ability: Armor Tail
EVs: 32 HP / 14 Def / 20 SpD
Calm Nature
- Psychic
- Trick Room
- Helping Hand
- Protect

Sylveon @ Fairy Feather
Ability: Pixilate
EVs: 32 HP / 1 Def / 32 SpA / 1 SpD
Modest Nature
- Hyper Voice
- Shadow Ball
- Quick Attack
- Protect`
},
{
id: "trpkmchampions-dragonite-golisopod-26",
nombre: "Mega Dragonite y Mega Golisopod con lluvia",
nombre_en: "Mega Dragonite and Mega Golisopod in rain",
codigo: "WKUMTUACBQ",
autor: "TR_PkmChampions",
fuente: "Suckerpunch réplicas",
enlace: "https://suckerpunch.gg/teams/replicas/",
pais: "",
fecha: "2026-12-12",
regulacion: "M-D",
tipo: "raro",
estilos: ["lluvia"],
dificultad: 2,
frase: "Pelipper pone la lluvia para Basculegion y Archaludon, mientras Mega Dragonite y Mega Golisopod pegan desde el frente. Falta: habilidades, objetos, movimientos y puntos.",
frase_en: "Pelipper sets rain for Basculegion and Archaludon, while Mega Dragonite and Mega Golisopod attack from the front. Missing: abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Dragonite-Mega

Golisopod-Mega

Basculegion

Pelipper

Maushold

Archaludon`
},
{
id: "fuiynb-floette-polteageist-26",
nombre: "Mega Floette con Polteageist y Sableye",
nombre_en: "Mega Floette with Polteageist and Sableye",
codigo: "9JU3S33VSJ",
autor: "FuiYnb",
fuente: "Suckerpunch réplicas (Yuunagi Cup)",
enlace: "https://suckerpunch.gg/teams/replicas/",
pais: "",
fecha: "2026-12-09",
regulacion: "M-D",
tipo: "raro",
estilos: ["equilibrado"],
dificultad: 2,
frase: "Mega Floette es la estrella y Polteageist y Sableye le dan trucos y control, con Incineroar y Rillaboom apoyando. Falta: habilidades, objetos, movimientos y puntos.",
frase_en: "Mega Floette is the star and Polteageist and Sableye add tricks and control, with Incineroar and Rillaboom supporting. Missing: abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Floette-Eternal

Incineroar

Rillaboom

Polteageist

Sableye

Archaludon`
},
{
id: "staxrigatoni-floette-starmie-26",
nombre: "Mega Floette y Mega Starmie rápidas",
nombre_en: "Fast Mega Floette and Mega Starmie",
codigo: "W4XR53UD08",
autor: "StaxRigatoni",
fuente: "Suckerpunch réplicas",
enlace: "https://suckerpunch.gg/teams/replicas/",
pais: "",
fecha: "2026-12-06",
regulacion: "M-D",
tipo: "raro",
estilos: ["ofensivo"],
dificultad: 2,
frase: "Mega Floette y Mega Starmie atacan muy rápido, con Talonflame ayudando a controlar la velocidad del campo. Falta: habilidades, objetos, movimientos y puntos.",
frase_en: "Mega Floette and Mega Starmie attack very fast, with Talonflame helping to control speed. Missing: abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Floette-Eternal

Starmie-Mega

Talonflame

Annihilape

Tinkaton

Flygon`
},
{
id: "lenvgc-full-regis-26",
nombre: "Los seis Regis juntos",
nombre_en: "All six Regis together",
codigo: "U7E9PN72XC",
autor: "LenVGC",
fuente: "Suckerpunch réplicas (Full Regis)",
enlace: "https://suckerpunch.gg/teams/replicas/",
pais: "",
fecha: "2026-12-03",
regulacion: "M-D",
tipo: "divertido",
estilos: ["equilibrado"],
dificultad: 3,
frase: "Un equipo de broma seria: los seis Regis juntos, cada uno tapando una debilidad distinta del grupo. Falta: habilidades, objetos, movimientos y puntos.",
frase_en: "A serious joke team: all six Regis together, each one covering a different weakness. Missing: abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Regieleki

Regice

Regigigas

Regirock

Registeel

Regidrago`
},
{
id: "wolfeyglick-garchomp-heatran-26",
nombre: "Mega Garchomp Z y Mega Heatran de Wolfey",
nombre_en: "Wolfey's Mega Garchomp Z and Mega Heatran",
codigo: "V8UV8MD96D",
autor: "WolfeyGlick",
fuente: "Suckerpunch réplicas",
enlace: "https://suckerpunch.gg/teams/replicas/",
pais: "",
fecha: "2026-12-05",
regulacion: "M-D",
tipo: "creador",
estilos: ["ofensivo"],
dificultad: 2,
frase: "Mega Garchomp Z y Mega Heatran pegan fortísimo, con Regieleki y Rillaboom dando velocidad y apoyo. Falta: habilidades, objetos, movimientos y puntos.",
frase_en: "Mega Garchomp Z and Mega Heatran hit extremely hard, with Regieleki and Rillaboom giving speed and support. Missing: abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Garchomp-Mega-Z

Heatran-Mega

Basculegion

Rillaboom

Regieleki

Ninetales-Alola`
},
{
id: "koiboi-farigiraf-camerupt-26",
nombre: "Mega Camerupt con Farigiraf y Regidrago",
nombre_en: "Mega Camerupt with Farigiraf and Regidrago",
codigo: "",
autor: "KoiBoi",
fuente: "ChampDex réplicas",
enlace: "https://champdex.com/es/builder/replicas",
pais: "",
fecha: "2026-12-17",
regulacion: "M-D",
tipo: "raro",
estilos: ["espacio raro"],
dificultad: 2,
frase: "Farigiraf protege y Mega Camerupt pega muy fuerte, con Regidrago y Kingambit cerrando la partida. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Farigiraf protects and Mega Camerupt hits very hard, with Regidrago and Kingambit closing the game. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Farigiraf

Regidrago

Camerupt-Mega

Kingambit

Rillaboom

Sylveon`
},
{
id: "gamervision-klefki-pidgeot-26",
nombre: "Klefki con Mega Pidgeot y Mega Chimecho",
nombre_en: "Klefki with Mega Pidgeot and Mega Chimecho",
codigo: "",
autor: "gamervision",
fuente: "ChampDex réplicas",
enlace: "https://champdex.com/es/builder/replicas",
pais: "",
fecha: "2026-12-17",
regulacion: "M-D",
tipo: "raro",
estilos: ["equilibrado"],
dificultad: 3,
frase: "Klefki y Scrafty molestan mucho para que Mega Pidgeot y Mega Chimecho puedan atacar tranquilos. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Klefki and Scrafty cause a lot of trouble so Mega Pidgeot and Mega Chimecho can attack safely. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Klefki

Pidgeot-Mega

Chimecho-Mega

Scrafty

Zangoose

Chandelure`
},
{
id: "m0ckingej-froslass-sceptile-26",
nombre: "Mega Froslass y Mega Sceptile con Vivillon",
nombre_en: "Mega Froslass and Mega Sceptile with Vivillon",
codigo: "",
autor: "M0ckingEJ",
fuente: "ChampDex réplicas",
enlace: "https://champdex.com/es/builder/replicas",
pais: "",
fecha: "2026-12-17",
regulacion: "M-D",
tipo: "raro",
estilos: ["ofensivo"],
dificultad: 2,
frase: "Mega Froslass y Mega Sceptile atacan rápido y Vivillon duerme rivales para darles turno gratis. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Mega Froslass and Mega Sceptile attack fast and Vivillon puts foes to sleep to give them a free turn. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Froslass-Mega

Sceptile-Mega

Vivillon

Jolteon

Typhlosion-Hisui

Samurott-Hisui`
},
{
id: "tricki-golurk-lopunny-26",
nombre: "Mega Golurk y Mega Lopunny con Regieleki",
nombre_en: "Mega Golurk and Mega Lopunny with Regieleki",
codigo: "",
autor: "Tricki",
fuente: "ChampDex réplicas",
enlace: "https://champdex.com/es/builder/replicas",
pais: "",
fecha: "2026-12-17",
regulacion: "M-D",
tipo: "raro",
estilos: ["equilibrado"],
dificultad: 2,
frase: "Mega Golurk y Conkeldurr aguantan y pegan, con Regieleki dando velocidad y Mega Lopunny rematando. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Mega Golurk and Conkeldurr take hits and hit back, with Regieleki giving speed and Mega Lopunny finishing. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Golurk-Mega

Conkeldurr

Farigiraf

Regieleki

Baxcalibur

Lopunny-Mega`
},
{
id: "josiah10-whimsicott-virizion-26",
nombre: "Whimsicott y Virizion con Mega Froslass",
nombre_en: "Whimsicott and Virizion with Mega Froslass",
codigo: "",
autor: "Josiah10",
fuente: "MetaVGC",
enlace: "https://metavgc.com/",
pais: "",
fecha: "2026-12-18",
regulacion: "M-D",
tipo: "raro",
estilos: ["viento afín"],
dificultad: 2,
frase: "Whimsicott pone Viento Afín y Virizion, Palafin y Mega Froslass atacan antes que el rival. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Whimsicott sets Tailwind and Virizion, Palafin and Mega Froslass attack before the opponent. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Whimsicott

Virizion

Diggersby

Palafin

Froslass-Mega

Glaceon`
},
{
id: "sammyc-toucannon-absol-26",
nombre: "Toucannon y Mega Absol Z",
nombre_en: "Toucannon and Mega Absol Z",
codigo: "",
autor: "SammyC",
fuente: "MetaVGC",
enlace: "https://metavgc.com/",
pais: "",
fecha: "2026-12-18",
regulacion: "M-D",
tipo: "raro",
estilos: ["ofensivo"],
dificultad: 2,
frase: "Toucannon y Toxtricity sorprenden mucho y Mega Absol Z remata lo que quede tocado. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Toucannon and Toxtricity are big surprises and Mega Absol Z finishes what is left weakened. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Toucannon

Toxtricity-Low-Key

Absol-Mega-Z

Rillaboom

Azumarill

Heatran`
},
{
id: "federicoguitin-latias-regigigas-26",
nombre: "Mega Latias y Regigigas",
nombre_en: "Mega Latias and Regigigas",
codigo: "",
autor: "Federico Guitin",
fuente: "MetaVGC",
enlace: "https://metavgc.com/",
pais: "",
fecha: "2026-12-18",
regulacion: "M-D",
tipo: "raro",
estilos: ["equilibrado"],
dificultad: 2,
frase: "Mega Latias apoya y Regigigas, Palafin y Terrakion pegan muy fuerte cuando les dejan turno. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Mega Latias supports and Regigigas, Palafin and Terrakion hit very hard when they get a turn. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Latias-Mega

Regigigas

Palafin

Terrakion

Arcanine

Gholdengo`
},
{
id: "kremling-staraptor-regidrago-26",
nombre: "Mega Staraptor con Regidrago",
nombre_en: "Mega Staraptor with Regidrago",
codigo: "",
autor: "Kremling",
fuente: "MetaVGC",
enlace: "https://metavgc.com/",
pais: "",
fecha: "2026-12-18",
regulacion: "M-D",
tipo: "meta",
estilos: ["ofensivo"],
dificultad: 2,
frase: "Mega Staraptor y Regidrago abren huecos y Kingambit y Gholdengo cierran la partida. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Mega Staraptor and Regidrago open holes and Kingambit and Gholdengo close the game. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Staraptor-Mega

Regidrago

Arcanine

Gholdengo

Kingambit

Whimsicott`
},
{
id: "pepuni-regidrago-charizardy-26",
nombre: "Regidrago y Mega Charizard Y de Japón",
nombre_en: "Regidrago and Mega Charizard Y from Japan",
codigo: "MGUVD77G4X",
autor: "Pep_uni",
fuente: "gcxxblog (Japón)",
enlace: "https://champions.gcxxblog.com/build/m-d-regidrago-charizard-y-pep-20261204/",
pais: "Japón",
fecha: "2026-12-06",
regulacion: "M-D",
tipo: "meta",
estilos: ["sol", "ofensivo"],
dificultad: 2,
frase: "Regidrago pega con Energía Dragón y Mega Charizard Y pone el sol para pegar aún más fuerte con Gholdengo.",
frase_en: "Regidrago hits with Dragon Energy and Mega Charizard Y sets sun so it and Gholdengo hit even harder.",
salida: ["Regidrago", "Whimsicott"],
detras: ["Charizard-Mega-Y", "Gholdengo"],
equipo: `Regidrago @ Life Orb
Ability: Dragon's Maw
EVs: 1 HP / 1 Def / 32 SpA / 2 SpD / 30 Spe
Timid Nature
- Draco Meteor
- Earth Power
- Dragon Energy
- Protect

Charizard @ Charizardite Y
Ability: Blaze
EVs: 2 HP / 1 Def / 32 SpA / 1 SpD / 30 Spe
Modest Nature
- Heat Wave
- Weather Ball
- Scorching Sands
- Protect

Gholdengo @ Choice Specs
Ability: Good as Gold
EVs: 2 HP / 1 Def / 32 SpA / 1 SpD / 30 Spe
Modest Nature
- Make It Rain
- Shadow Ball
- Power Gem
- Trick

Sneasler @ White Herb
Ability: Unburden
EVs: 2 HP / 32 Atk / 1 Def / 1 SpD / 30 Spe
Adamant Nature
- Close Combat
- Rock Tomb
- Gunk Shot
- Protect

Whimsicott @ Focus Sash
Ability: Prankster
EVs: 1 HP / 1 Def / 32 SpA / 2 SpD / 30 Spe
Timid Nature
- Moonblast
- Tailwind
- Encore
- Protect

Rillaboom @ Assault Vest
Ability: Grassy Surge
EVs: 32 HP / 20 Atk / 1 Def / 13 SpD
Adamant Nature
- Wood Hammer
- High Horsepower
- Grassy Glide
- Fake Out`
},
{
id: "blindjon-regice-porygonz-26",
nombre: "Regice y Porygon-Z con nieve",
nombre_en: "Regice and Porygon-Z in snow",
codigo: "",
autor: "BlindJon",
fuente: "gcxxblog (Japón)",
enlace: "https://champions.gcxxblog.com/format/%e3%83%80%e3%83%96%e3%83%ab/",
pais: "Japón",
fecha: "2026-12-04",
regulacion: "M-D",
tipo: "raro",
estilos: ["nieve"],
dificultad: 3,
frase: "Abomasnow pone la nieve y Regice y Porygon-Z atacan con Ventisca, con Machamp pegando de cerca. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Abomasnow sets snow and Regice and Porygon-Z attack with Blizzard, with Machamp hitting up close. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Regice

Porygon-Z

Heatran

Abomasnow

Sinistcha

Machamp`
},
{
id: "ariel-gimnasio-lucha-26",
nombre: "Gimnasio de lucha: Terrakion y Mega Medicham",
nombre_en: "Fighting gym: Terrakion and Mega Medicham",
codigo: "",
autor: "Ariel",
fuente: "PokeFeed",
enlace: "https://pokefeed.app/",
pais: "",
fecha: "2026-12-18",
regulacion: "M-D",
tipo: "divertido",
estilos: ["ofensivo"],
dificultad: 2,
frase: "Casi todo el equipo es de tipo Lucha: Terrakion, Flamigo, Conkeldurr, Mega Medicham y Sneasler pegan sin parar. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Almost the whole team is Fighting type: Terrakion, Flamigo, Conkeldurr, Mega Medicham and Sneasler keep attacking. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Terrakion

Flamigo

Conkeldurr

Medicham-Mega

Whimsicott

Sneasler`
},
{
id: "theiappi95-charizard-garchomp-26",
nombre: "Hiperofensivo con Mega Charizard Y y Garchomp",
nombre_en: "Hyper offense with Mega Charizard Y and Garchomp",
codigo: "",
autor: "theiappi95",
fuente: "PokeFeed",
enlace: "https://pokefeed.app/",
pais: "",
fecha: "2026-12-02",
regulacion: "M-D",
tipo: "meta",
estilos: ["sol", "ofensivo"],
dificultad: 2,
frase: "Todo a atacar: Mega Charizard Y, Garchomp, Sneasler, Regidrago y Gholdengo buscan acabar muy rápido. Falta: ID, habilidades, movimientos y puntos.",
frase_en: "All-out attack: Mega Charizard Y, Garchomp, Sneasler, Regidrago and Gholdengo try to finish very fast. Missing: ID, abilities, moves and points.",
salida: [],
detras: [],
equipo: `Charizard-Mega-Y @ Charizardite Y

Garchomp @ Life Orb

Sneasler @ White Herb

Regidrago @ Dragon Fang

Gholdengo @ Choice Scarf

Whimsicott @ Focus Sash`
},
{
id: "akimain-tyranitar-excadrill-26",
nombre: "Tyranitar y Excadrill ganadores de la Sheep Cup",
nombre_en: "Sheep Cup winning Tyranitar and Excadrill",
codigo: "",
autor: "AKImain",
fuente: "Suckerpunch eventos (Sheep Cup)",
enlace: "https://suckerpunch.gg/teams/events/",
pais: "",
fecha: "2026-12-13",
regulacion: "M-D",
tipo: "torneo",
estilos: ["arena"],
dificultad: 2,
frase: "Tyranitar pone la arena y Excadrill corre muchísimo, con Milotic y Sinistcha aguantando detrás. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Tyranitar sets sand and Excadrill becomes very fast, with Milotic and Sinistcha holding on behind. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Tyranitar

Excadrill

Gholdengo

Milotic

Sinistcha

Staraptor`
},
{
id: "italomuniz-froslass-garchomp-26",
nombre: "Froslass y Garchomp de Ítalo Muniz",
nombre_en: "Ítalo Muniz's Froslass and Garchomp",
codigo: "",
autor: "Ítalo Muniz",
fuente: "Suckerpunch eventos (Cusca Cup)",
enlace: "https://suckerpunch.gg/teams/events/",
pais: "",
fecha: "2026-12-13",
regulacion: "M-D",
tipo: "torneo",
estilos: ["equilibrado"],
dificultad: 2,
frase: "Froslass, Garchomp y Heatran forman un trío muy sólido y Primarina cierra contra los de fuego. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Froslass, Garchomp and Heatran make a very solid trio and Primarina closes against Fire types. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Froslass

Garchomp

Heatran

Rillaboom

Sneasler

Primarina`
},
{
id: "metalmamemon-regidrago-malasia-26",
nombre: "Regidrago ganador en Malasia",
nombre_en: "Regidrago winner in Malaysia",
codigo: "",
autor: "metalmamemon",
fuente: "Suckerpunch eventos (Malaysia)",
enlace: "https://suckerpunch.gg/teams/events/",
pais: "Malasia",
fecha: "2026-12-11",
regulacion: "M-D",
tipo: "torneo",
estilos: ["ofensivo"],
dificultad: 2,
frase: "Regidrago y Heatran pegan muy fuerte y Ninetales de Alola y Basculegion cubren lo que les frena. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Regidrago and Heatran hit very hard and Alolan Ninetales and Basculegion cover what stops them. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Regidrago

Heatran

Ninetales-Alola

Basculegion

Staraptor

Raichu`
},
{
id: "j29reborn-delphox-londres-26",
nombre: "Delphox ganador en Londres",
nombre_en: "Delphox winner in London",
codigo: "",
autor: "j29reborn",
fuente: "Suckerpunch eventos (London)",
enlace: "https://suckerpunch.gg/teams/events/",
pais: "",
fecha: "2026-12-10",
regulacion: "M-D",
tipo: "torneo",
estilos: ["ofensivo"],
dificultad: 2,
frase: "Delphox y Staraptor abren el campo para que Regidrago y Gholdengo peguen sin miedo. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Delphox and Staraptor open the field so Regidrago and Gholdengo can hit without fear. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Delphox

Staraptor

Regidrago

Gholdengo

Whimsicott

Farigiraf`
},
{
id: "ringo2022-meganium-latios-26",
nombre: "Meganium y Latios de torneo",
nombre_en: "Tournament Meganium and Latios",
codigo: "",
autor: "Ringo2022",
fuente: "Suckerpunch eventos",
enlace: "https://suckerpunch.gg/teams/events/",
pais: "",
fecha: "2026-12-12",
regulacion: "M-D",
tipo: "torneo",
estilos: ["equilibrado"],
dificultad: 2,
frase: "Meganium y Latios aguantan y apoyan mientras Aerodactyl y Basculegion atacan muy rápido. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Meganium and Latios take hits and support while Aerodactyl and Basculegion attack very fast. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Meganium

Latios

Raichu

Heatran

Aerodactyl

Basculegion`
},
{
id: "dartsvgc-whimsicott-terrakion-26",
nombre: "Whimsicott y Terrakion con Maushold",
nombre_en: "Whimsicott and Terrakion with Maushold",
codigo: "",
autor: "dartsvgc",
fuente: "Suckerpunch eventos",
enlace: "https://suckerpunch.gg/teams/events/",
pais: "",
fecha: "2026-12-11",
regulacion: "M-D",
tipo: "torneo",
estilos: ["viento afín"],
dificultad: 2,
frase: "Whimsicott da velocidad y Terrakion, Annihilape y Maushold aprovechan para pegar antes. Falta: ID, habilidades, objetos, movimientos y puntos.",
frase_en: "Whimsicott gives speed and Terrakion, Annihilape and Maushold use it to hit first. Missing: ID, abilities, items, moves and points.",
salida: [],
detras: [],
equipo: `Whimsicott

Terrakion

Annihilape

Maushold

Golisopod

Typhlosion-Hisui`
}
);
/* Corrección 2026-12-18: tipo y estilos de la tanda anterior a los valores que usa la página. */
window.EQUIPOS.forEach(function(e){ if(["torneo","divertido","creador"].indexOf(e.tipo)>=0) e.tipo="raro"; e.estilos=(e.estilos||[]).map(function(s){ return s==="ofensivo"?"ataque total":s; }); });
/* Equipos nuevos del 2026-12-18, tanda 2: con unshift quedan arriba del todo. */
window.EQUIPOS.unshift(
{id:"rixoh-staraptor-primarina-26",nombre:"Mega Staraptor y Primarina con Glimmora",nombre_en:"Mega Staraptor and Primarina with Glimmora",codigo:"CUYYNBTSYK",autor:"RixohbambinoGo",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Mega Staraptor y Primarina pegan fuerte y Glimmora y Whimsicott ayudan a controlar el campo. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Staraptor and Primarina hit hard and Glimmora and Whimsicott help control the field. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Staraptor-Mega\n\nPrimarina\n\nRillaboom\n\nGlimmora\n\nWhimsicott\n\nKingambit`},
{id:"tr-heatran-aromatisse-26",nombre:"Mega Heatran con Aromatisse",nombre_en:"Mega Heatran with Aromatisse",codigo:"QB5SCXDUCU",autor:"TR_PkmChampions",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Aromatisse ayuda a que Mega Heatran y Annihilape peguen tranquilos en Espacio Raro. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Aromatisse helps Mega Heatran and Annihilape attack safely in Trick Room. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Heatran-Mega\n\nBasculegion\n\nMeowscarada\n\nAnnihilape\n\nAromatisse\n\nDragapult`},
{id:"ghiso-raichu-staraptor-26",nombre:"Mega Raichu Y y Mega Staraptor",nombre_en:"Mega Raichu Y and Mega Staraptor",codigo:"894H3LSF4J",autor:"Ghiso__",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"meta",estilos:["ataque total"],dificultad:2,frase:"Mega Raichu Y y Mega Staraptor atacan muy rápido, con Heatran y Primarina cubriendo sus debilidades. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Raichu Y and Mega Staraptor attack very fast, with Heatran and Primarina covering their weaknesses. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Raichu-Mega-Y\n\nStaraptor-Mega\n\nHeatran\n\nPrimarina\n\nRillaboom\n\nMamoswine`},
{id:"shaikh-raichu-baxcalibur-26",nombre:"Mega Raichu Y con Baxcalibur",nombre_en:"Mega Raichu Y with Baxcalibur",codigo:"SDDAGSNHX1",autor:"shaikhvgc786",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"meta",estilos:["pantallas"],dificultad:2,frase:"Grimmsnarl pone pantallas y Mega Raichu Y, Sneasler y Baxcalibur pegan sin miedo. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Grimmsnarl sets screens and Mega Raichu Y, Sneasler and Baxcalibur attack without fear. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Raichu-Mega-Y\n\nHeatran\n\nRillaboom\n\nSneasler\n\nGrimmsnarl\n\nBaxcalibur`},
{id:"michael-tatsugiri-volcarona-26",nombre:"Tatsugiri y Volcarona con Sylveon",nombre_en:"Tatsugiri and Volcarona with Sylveon",codigo:"J4U22L3EL9",autor:"MichaelderBeste",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Tatsugiri, Volcarona y Sylveon pegan por el lado especial y Kingambit remata al final. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Tatsugiri, Volcarona and Sylveon hit on the special side and Kingambit finishes at the end. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Tatsugiri\n\nVolcarona\n\nRillaboom\n\nSneasler\n\nKingambit\n\nSylveon`},
{id:"queirozeco-raichu-dondozo-26",nombre:"Mega Raichu Y con Dondozo y Tatsugiri",nombre_en:"Mega Raichu Y with Dondozo and Tatsugiri",codigo:"J71RJ9N7D8",autor:"queirozeco",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Dondozo y Tatsugiri forman la pareja fuerte y Mega Raichu Y y Mega Staraptor dan velocidad. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Dondozo and Tatsugiri are the strong pair and Mega Raichu Y and Mega Staraptor give speed. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Raichu-Mega-Y\n\nStaraptor-Mega\n\nHeatran\n\nDondozo\n\nTatsugiri\n\nGlimmora`},
{id:"zazido-garchomp-mimikyu-26",nombre:"Mega Garchomp Z con Mimikyu y lluvia",nombre_en:"Mega Garchomp Z with Mimikyu and rain",codigo:"XNJ8A5Q4F4",autor:"zazido02",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["lluvia"],dificultad:2,frase:"Pelipper pone lluvia para Archaludon y Mega Garchomp Z pega muy fuerte con Mimikyu apoyando. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Pelipper sets rain for Archaludon and Mega Garchomp Z hits very hard with Mimikyu supporting. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Garchomp-Mega-Z\n\nHeatran\n\nPelipper\n\nRillaboom\n\nMimikyu\n\nArchaludon`},
{id:"ssteccaa-charizard-grumpig-26",nombre:"Mega Charizard Y con Grumpig",nombre_en:"Mega Charizard Y with Grumpig",codigo:"PRUCHGD52L",autor:"Ssteccaa",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["sol"],dificultad:2,frase:"Mega Charizard Y pone el sol y Grumpig y Grimmsnarl le dan trucos y pantallas. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Charizard Y sets sun and Grumpig and Grimmsnarl give it tricks and screens. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Charizard-Mega-Y\n\nIncineroar\n\nTsareena\n\nSneasler\n\nGrumpig\n\nGrimmsnarl`},
{id:"brokenlegge-froslass-gliscor-26",nombre:"Mega Froslass con Gliscor",nombre_en:"Mega Froslass with Gliscor",codigo:"4GYT5TA7R3",autor:"BrokenLegge",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Mega Froslass pone nieve y Gliscor y Regieleki dan velocidad y aguante. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Froslass sets snow and Gliscor and Regieleki give speed and bulk. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Froslass-Mega\n\nHeatran\n\nPrimarina\n\nRillaboom\n\nRegieleki\n\nGliscor`},
{id:"itsdrew-garchomp-porygonz-26",nombre:"Mega Garchomp Z con Porygon-Z",nombre_en:"Mega Garchomp Z with Porygon-Z",codigo:"RDWD86SM96",autor:"itsDrew_K",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"meta",estilos:["ataque total"],dificultad:2,frase:"Mega Garchomp Z y Porygon-Z pegan por lados distintos y Basculegion remata. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Garchomp Z and Porygon-Z hit from different sides and Basculegion finishes. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Garchomp-Mega-Z\n\nHeatran\n\nBasculegion\n\nRillaboom\n\nPorygon-Z\n\nSneasler`},
{id:"kitwiller-floette-metagross-26",nombre:"Floette Eterna y Mega Garchomp Z",nombre_en:"Eternal Floette and Mega Garchomp Z",codigo:"60293Q166U",autor:"KitWillerVGC",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Mega Garchomp Z son las estrellas, con Metagross aguantando detrás. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Mega Garchomp Z are the stars, with Metagross holding on behind. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nGarchomp-Mega-Z\n\nIncineroar\n\nBasculegion\n\nRillaboom\n\nMetagross`},
{id:"desuvgc-froslass-regice-26",nombre:"Mega Froslass con Regice",nombre_en:"Mega Froslass with Regice",codigo:"M8VT1BQ6CX",autor:"DesuVGC",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Mega Froslass pone nieve para Regice, y Arcanine de Hisui cubre a los de acero. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Froslass sets snow for Regice, and Hisuian Arcanine covers Steel types. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Froslass-Mega\n\nArcanine-Hisui\n\nRillaboom\n\nRegice\n\nSneasler\n\nGarchomp`},
{id:"maxketchum-sceptile-rotom-26",nombre:"Mega Sceptile y Mega Staraptor",nombre_en:"Mega Sceptile and Mega Staraptor",codigo:"WL66CTDT93",autor:"MaxKetchum_",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["viento afín"],dificultad:2,frase:"Whimsicott da Viento Afín y Mega Sceptile, Mega Staraptor y Regidrago atacan antes. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Whimsicott gives Tailwind and Mega Sceptile, Mega Staraptor and Regidrago attack first. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Sceptile-Mega\n\nStaraptor-Mega\n\nRotom-Heat\n\nWhimsicott\n\nGholdengo\n\nRegidrago`},
{id:"shuuka-lopunny-volcarona-26",nombre:"Mega Lopunny con Volcarona",nombre_en:"Mega Lopunny with Volcarona",codigo:"TCM9K6N1DM",autor:"shuuka_poke",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Mega Lopunny pega rápido, Volcarona se sube el ataque especial y Dondozo aguanta. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Lopunny hits fast, Volcarona boosts its special attack and Dondozo holds on. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Lopunny-Mega\n\nVolcarona\n\nDondozo\n\nTatsugiri\n\nRillaboom\n\nSylveon`},
{id:"gardevoir377-floette-grumpig-26",nombre:"Floette Eterna con Grumpig",nombre_en:"Eternal Floette with Grumpig",codigo:"XQSPQ64A4P",autor:"Gardevoir_377",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["campo psíquico"],dificultad:2,frase:"Indeedee pone campo psíquico y Floette Eterna y Grumpig pegan sin miedo a prioridad. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Indeedee sets Psychic Terrain and Eternal Floette and Grumpig hit without fearing priority. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nTatsugiri\n\nIncineroar\n\nRillaboom\n\nIndeedee-F\n\nGrumpig`},
{id:"spyanya-metagross-torkoal-26",nombre:"Mega Metagross con Torkoal",nombre_en:"Mega Metagross with Torkoal",codigo:"KK70HCJXLP",autor:"SPY_Anya11",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["sol"],dificultad:2,frase:"Torkoal pone sol y Mega Metagross y Archaludon aguantan y pegan muy fuerte. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Torkoal sets sun and Mega Metagross and Archaludon take hits and hit very hard. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Metagross-Mega\n\nTorkoal\n\nBasculegion\n\nRillaboom\n\nRegieleki\n\nArchaludon`},
{id:"vaibhav-charizard-metagross-26",nombre:"Mega Charizard Y con Mega Metagross",nombre_en:"Mega Charizard Y with Mega Metagross",codigo:"",autor:"Vaibhav0007",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"meta",estilos:["sol"],dificultad:2,frase:"Mega Charizard Y pone sol, Regidrago pega muy fuerte e Indeedee protege al equipo. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Charizard Y sets sun, Regidrago hits very hard and Indeedee protects the team. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Charizard-Mega-Y\n\nWhimsicott\n\nRegidrago\n\nMetagross-Mega\n\nSneasler\n\nIndeedee-F`},
{id:"mrsus-regidrago-metagross-26",nombre:"Regidrago con Mega Metagross",nombre_en:"Regidrago with Mega Metagross",codigo:"",autor:"mrsus",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"meta",estilos:["campo psíquico"],dificultad:2,frase:"Indeedee pone campo psíquico y Regidrago y Mega Metagross pegan sin miedo a prioridad. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Indeedee sets Psychic Terrain and Regidrago and Mega Metagross hit without fearing priority. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Regidrago\n\nWhimsicott\n\nIndeedee-F\n\nSneasler\n\nMetagross-Mega\n\nBasculegion-F`},
{id:"altkyle-salamence-raichu-26",nombre:"Mega Salamence y Mega Raichu Y",nombre_en:"Mega Salamence and Mega Raichu Y",codigo:"",autor:"Altkyle",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["ataque total"],dificultad:2,frase:"Mega Salamence y Mega Raichu Y atacan muy rápido y Kingambit remata al final. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Salamence and Mega Raichu Y attack very fast and Kingambit finishes at the end. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Salamence-Mega\n\nSneasler\n\nRaichu-Mega-Y\n\nArcanine-Hisui\n\nKingambit\n\nRillaboom`},
{id:"danchunks-charizard-floette-26",nombre:"Mega Charizard Y con Floette Eterna",nombre_en:"Mega Charizard Y with Eternal Floette",codigo:"",autor:"danchunks7",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"meta",estilos:["sol"],dificultad:2,frase:"Mega Charizard Y y Floette Eterna pegan por el lado especial con Whimsicott dando velocidad. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Charizard Y and Eternal Floette hit on the special side with Whimsicott giving speed. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Charizard-Mega-Y\n\nWhimsicott\n\nGarchomp\n\nSneasler\n\nFloette-Eternal\n\nBasculegion-M`},
{id:"fluffy-kingambit-delphox-26",nombre:"Kingambit con Mega Delphox",nombre_en:"Kingambit with Mega Delphox",codigo:"",autor:"Fluffy_m1n",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Mega Delphox y Floette Eterna pegan fuerte y Kingambit cierra la partida. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Delphox and Eternal Floette hit hard and Kingambit closes the game. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Kingambit\n\nSinistcha\n\nSneasler\n\nDelphox-Mega\n\nFloette-Eternal\n\nIncineroar`},
{id:"postar-salamence-alcremie-26",nombre:"Mega Salamence con Alcremie",nombre_en:"Mega Salamence with Alcremie",codigo:"",autor:"Postar",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Alcremie apoya y Mega Salamence, Gyarados y Meowscarada pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Alcremie supports and Mega Salamence, Gyarados and Meowscarada hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Salamence-Mega\n\nAlcremie\n\nHeatran\n\nPawmot\n\nGyarados\n\nMeowscarada`},
{id:"monkeyt-hatterene-mawile-26",nombre:"Hatterene y Mega Mawile en Espacio Raro",nombre_en:"Hatterene and Mega Mawile in Trick Room",codigo:"",autor:"MonkeyT",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Hatterene e Indeedee preparan Espacio Raro para Mega Mawile, Mudsdale y Torkoal. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Hatterene and Indeedee set up Trick Room for Mega Mawile, Mudsdale and Torkoal. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Hatterene\n\nMawile-Mega\n\nAegislash\n\nIndeedee-F\n\nMudsdale\n\nTorkoal`},
{id:"profyokai-torkoal-pyroar-26",nombre:"Torkoal con Mega Pyroar",nombre_en:"Torkoal with Mega Pyroar",codigo:"",autor:"ProfessorYokai",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["sol","espacio raro"],dificultad:2,frase:"Torkoal pone sol y Farigiraf protege para que Mega Pyroar pegue muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Torkoal sets sun and Farigiraf protects so Mega Pyroar can hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Torkoal\n\nFarigiraf\n\nRotom-Wash\n\nTinkaton\n\nPyroar-Mega\n\nScrafty-Mega`},
{id:"vincenzo-archaludon-meganium-26",nombre:"Archaludon con lluvia y Mega Meganium",nombre_en:"Archaludon in rain with Mega Meganium",codigo:"",autor:"Vincenzo Cosi",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["lluvia"],dificultad:2,frase:"Pelipper pone lluvia para Archaludon y Mega Meganium y Goodra aguantan mucho. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Pelipper sets rain for Archaludon and Mega Meganium and Goodra take a lot of hits. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Archaludon\n\nPelipper\n\nKlefki\n\nBaxcalibur-Mega\n\nMeganium-Mega\n\nGoodra`},
{id:"lordzazle-flamigo-salamence-26",nombre:"Flamigo y Mega Salamence con Zoroark",nombre_en:"Flamigo and Mega Salamence with Zoroark",codigo:"",autor:"Lordzazle",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["ataque total"],dificultad:3,frase:"Zoroark engaña al rival y Mega Salamence, Inteleon y Noivern pegan muy rápido. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Zoroark tricks the opponent and Mega Salamence, Inteleon and Noivern hit very fast. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Flamigo\n\nZoroark\n\nInteleon\n\nSalamence-Mega\n\nSkarmory-Mega\n\nNoivern`},
{id:"chompy-registeel-lopunny-26",nombre:"Registeel y Mega Lopunny",nombre_en:"Registeel and Mega Lopunny",codigo:"",autor:"ChompyGM",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["defensivo"],dificultad:2,frase:"Registeel aguanta muchísimo y Mega Lopunny y Mega Dragonite pegan con Incineroar apoyando. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Registeel takes a lot of hits and Mega Lopunny and Mega Dragonite attack with Incineroar supporting. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Registeel\n\nLopunny-Mega\n\nIncineroar\n\nRillaboom\n\nBasculegion\n\nDragonite-Mega`},
{id:"meganvgc-glimmora-staraptor-26",nombre:"Mega Glimmora y Mega Staraptor",nombre_en:"Mega Glimmora and Mega Staraptor",codigo:"",autor:"MeganVGC",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["viento afín"],dificultad:2,frase:"Whimsicott da velocidad y Mega Glimmora, Mega Staraptor e Hydreigon atacan antes. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Whimsicott gives speed and Mega Glimmora, Mega Staraptor and Hydreigon attack first. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Glimmora-Mega\n\nStaraptor-Mega\n\nHydreigon\n\nGholdengo\n\nWhimsicott\n\nPrimarina`},
{id:"rikku-mawile-garchomp-26",nombre:"Mega Mawile y Mega Garchomp Z",nombre_en:"Mega Mawile and Mega Garchomp Z",codigo:"",autor:"rikku",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Farigiraf protege y Mega Mawile pega fortísimo, con Mega Garchomp Z de segundo plan. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Farigiraf protects and Mega Mawile hits extremely hard, with Mega Garchomp Z as a second plan. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Mawile-Mega\n\nIncineroar\n\nGarchomp-Mega-Z\n\nRillaboom\n\nFarigiraf\n\nBasculegion`},
{id:"anonimo-baxcalibur-heatran-26",nombre:"Mega Baxcalibur y Mega Heatran",nombre_en:"Mega Baxcalibur and Mega Heatran",codigo:"",autor:"Anónimo (PokeFeed)",fuente:"PokeFeed",enlace:"https://pokefeed.app/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Ninetales de Alola pone nieve para Mega Baxcalibur y Mega Heatran cubre a los de acero. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Alolan Ninetales sets snow for Mega Baxcalibur and Mega Heatran covers Steel types. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Baxcalibur-Mega\n\nAnnihilape\n\nRillaboom\n\nNinetales-Alola\n\nPalafin\n\nHeatran-Mega`},
{id:"ariel-lucario-porygonz-26",nombre:"Mega Lucario Z con Porygon-Z",nombre_en:"Mega Lucario Z with Porygon-Z",codigo:"",autor:"Ariel",fuente:"PokeFeed",enlace:"https://pokefeed.app/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["ataque total"],dificultad:2,frase:"Mega Lucario Z, Porygon-Z y Regieleki atacan muy rápido y Conkeldurr aguanta detrás. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Lucario Z, Porygon-Z and Regieleki attack very fast and Conkeldurr holds on behind. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Lucario-Mega-Z\n\nSneasler\n\nPorygon-Z\n\nRegieleki\n\nScrafty\n\nConkeldurr`},
{id:"ariel-emboar-gallade-26",nombre:"Mega Emboar con Gallade",nombre_en:"Mega Emboar with Gallade",codigo:"",autor:"Ariel",fuente:"PokeFeed",enlace:"https://pokefeed.app/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["ataque total"],dificultad:2,frase:"Otro equipo de lucha: Mega Emboar, Gallade, Terrakion y Conkeldurr pegan sin parar. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Another Fighting team: Mega Emboar, Gallade, Terrakion and Conkeldurr keep attacking. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Emboar-Mega\n\nScrafty\n\nSneasler\n\nGallade\n\nConkeldurr\n\nTerrakion`},
{id:"pepuni-zangoose-raichu-26",nombre:"Zangoose y Mega Raichu Y de Japón",nombre_en:"Zangoose and Mega Raichu Y from Japan",codigo:"BLNVSNHFJ0",autor:"Pep_uni",fuente:"gcxxblog (Japón)",enlace:"https://champions.gcxxblog.com/format/%e3%83%80%e3%83%96%e3%83%ab/",pais:"Japón",fecha:"2026-12-04",regulacion:"M-D",tipo:"raro",estilos:["ataque total"],dificultad:2,frase:"Zangoose y Mega Raichu Y pegan muy rápido, con Floette Eterna y Heatran detrás. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Zangoose and Mega Raichu Y hit very fast, with Eternal Floette and Heatran behind. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nBasculegion-M\n\nHeatran\n\nRillaboom\n\nRaichu-Mega-Y\n\nZangoose`},
{id:"pokegrinding-heatran-avalugg-26",nombre:"Mega Heatran con Avalugg de Hisui",nombre_en:"Mega Heatran with Hisuian Avalugg",codigo:"",autor:"PokeGrinding",fuente:"gcxxblog (Japón)",enlace:"https://champions.gcxxblog.com/format/%e3%83%80%e3%83%96%e3%83%ab/",pais:"Japón",fecha:"2026-12-03",regulacion:"M-D",tipo:"raro",estilos:["defensivo"],dificultad:3,frase:"Mega Heatran y Avalugg de Hisui aguantan mucho y Sylveon y Farigiraf apoyan. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Heatran and Hisuian Avalugg take a lot of hits and Sylveon and Farigiraf support. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Heatran-Mega\n\nAvalugg-Hisui\n\nSylveon\n\nRillaboom\n\nStaraptor\n\nFarigiraf`},
{id:"pokegiuseppe-heatran-floette-26",nombre:"Mega Heatran con Floette Eterna",nombre_en:"Mega Heatran with Eternal Floette",codigo:"",autor:"PokeGiuseppe",fuente:"gcxxblog (Japón)",enlace:"https://champions.gcxxblog.com/format/%e3%83%80%e3%83%96%e3%83%ab/",pais:"Japón",fecha:"2026-12-03",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Mega Heatran y Floette Eterna pegan fuerte y Regidrago y Kingambit cierran. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Heatran and Eternal Floette hit hard and Regidrago and Kingambit close. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Heatran-Mega\n\nFloette-Eternal\n\nBasculegion-M\n\nKingambit\n\nWhimsicott\n\nRegidrago`},
{id:"blindjon-dondozo-flamigo-26",nombre:"Dondozo y Tatsugiri con Flamigo",nombre_en:"Dondozo and Tatsugiri with Flamigo",codigo:"",autor:"BlindJon",fuente:"gcxxblog (Japón)",enlace:"https://champions.gcxxblog.com/format/%e3%83%80%e3%83%96%e3%83%ab/",pais:"Japón",fecha:"2026-12-03",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Dondozo y Tatsugiri son la pareja principal y Flamigo y Lucario pegan de cerca. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Dondozo and Tatsugiri are the main pair and Flamigo and Lucario hit up close. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Dondozo\n\nTatsugiri\n\nFlamigo\n\nLucario\n\nGengar\n\nGholdengo`},
{id:"zeen-salamence-armarouge-26",nombre:"Salamence y Armarouge con Regidrago",nombre_en:"Salamence and Armarouge with Regidrago",codigo:"",autor:"zeen172M",fuente:"pokemonchampionsreplicateams.com",enlace:"https://pokemonchampionsreplicateams.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["campo psíquico"],dificultad:2,frase:"Indeedee pone campo psíquico y Armarouge, Salamence y Regidrago pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Indeedee sets Psychic Terrain and Armarouge, Salamence and Regidrago hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Salamence\n\nPrimarina\n\nRegidrago\n\nSneasler\n\nIndeedee-F\n\nArmarouge`},
{id:"absolian-latios-regieleki-26",nombre:"Mega Latios con Regieleki",nombre_en:"Mega Latios with Regieleki",codigo:"",autor:"theabsolian8557",fuente:"pokemonchampionsreplicateams.com",enlace:"https://pokemonchampionsreplicateams.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["campo psíquico"],dificultad:2,frase:"Indeedee pone campo psíquico y Mega Latios, Garchomp y Basculegion atacan antes. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Indeedee sets Psychic Terrain and Mega Latios, Garchomp and Basculegion attack first. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Sneasler\n\nIndeedee-M\n\nGarchomp\n\nBasculegion-M\n\nRegieleki\n\nLatios-Mega`},
{id:"pokereplicas-emolga-dondozo-26",nombre:"Emolga con Dondozo y Tatsugiri",nombre_en:"Emolga with Dondozo and Tatsugiri",codigo:"",autor:"PokeReplicas",fuente:"PokeReplicas",enlace:"https://pokemonchampionsreplicateams.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Emolga apoya con trucos y Dondozo, Tatsugiri y Delphox pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Emolga supports with tricks and Dondozo, Tatsugiri and Delphox hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Dondozo\n\nTatsugiri\n\nDelphox\n\nSneasler\n\nEmolga\n\nKingambit`},
{id:"yanagi-registeel-politoed-26",nombre:"Registeel con Politoed y Latias",nombre_en:"Registeel with Politoed and Latias",codigo:"",autor:"yanagiT_poke",fuente:"pokemonchampionsreplicateams.com",enlace:"https://pokemonchampionsreplicateams.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["lluvia","pantallas"],dificultad:2,frase:"Politoed pone lluvia, Grimmsnarl pantallas y Registeel y Kangaskhan aguantan mucho. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Politoed sets rain, Grimmsnarl screens and Registeel and Kangaskhan take a lot of hits. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Registeel\n\nGrimmsnarl\n\nBasculegion-M\n\nPolitoed\n\nLatias\n\nKangaskhan`},
{id:"sarox-latios-flamigo-26",nombre:"Latios con Flamigo y Heatran",nombre_en:"Latios with Flamigo and Heatran",codigo:"",autor:"Sarox",fuente:"pokemonchampionsreplicateams.com",enlace:"https://pokemonchampionsreplicateams.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Ninetales de Alola pone nieve y Latios, Heatran y Flamigo pegan muy rápido. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Alolan Ninetales sets snow and Latios, Heatran and Flamigo hit very fast. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Latios\n\nHeatran\n\nRaichu\n\nNinetales-Alola\n\nRillaboom\n\nFlamigo`},
{id:"battleroom-cobalion-tyranitar-26",nombre:"Cobalion y Tyranitar con Excadrill",nombre_en:"Cobalion and Tyranitar with Excadrill",codigo:"",autor:"BattleRoom",fuente:"pokemonchampionsreplicateams.com",enlace:"https://pokemonchampionsreplicateams.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["arena"],dificultad:2,frase:"Tyranitar pone arena y Excadrill corre muchísimo, con Cobalion y Volcarona detrás. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Tyranitar sets sand and Excadrill becomes very fast, with Cobalion and Volcarona behind. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Rillaboom\n\nCobalion\n\nTyranitar\n\nSalamence\n\nVolcarona\n\nExcadrill`},
{id:"thiago-lucario-camerupt-26",nombre:"Lucario y Camerupt de Brasil",nombre_en:"Lucario and Camerupt from Brazil",codigo:"",autor:"Thiago Flores",fuente:"pokemonchampionsreplicateams.com",enlace:"https://pokemonchampionsreplicateams.com/",pais:"Brasil",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["campo psíquico"],dificultad:2,frase:"Indeedee y Farigiraf protegen para que Lucario, Camerupt y Manectric peguen tranquilos. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Indeedee and Farigiraf protect so Lucario, Camerupt and Manectric can hit safely. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Lucario\n\nIndeedee-M\n\nFarigiraf\n\nCamerupt\n\nSylveon\n\nManectric`},
{id:"jorawar-zangoose-empoleon-26",nombre:"Zangoose y Empoleon de Estados Unidos",nombre_en:"Zangoose and Empoleon from the United States",codigo:"",autor:"Jorawar",fuente:"pokemonchampionsreplicateams.com",enlace:"https://pokemonchampionsreplicateams.com/",pais:"Estados Unidos",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Zangoose y Garchomp pegan de cerca y Latios, Heatran y Empoleon por el lado especial. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Zangoose and Garchomp hit up close and Latios, Heatran and Empoleon on the special side. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Zangoose\n\nGarchomp\n\nCorviknight\n\nLatios\n\nHeatran\n\nEmpoleon`}
);
/* Equipos nuevos del 2026-12-18, tanda 3 torneos: con unshift quedan arriba. */
window.EQUIPOS.unshift(
{id:"hq2009-garchomp-texas-26",nombre:"Garchomp ganador en Texas",nombre_en:"Garchomp winner in Texas",codigo:"",autor:"Hq2009",fuente:"Suckerpunch eventos (Texas)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-14",regulacion:"M-D",tipo:"meta",estilos:["viento afín"],dificultad:2,frase:"Whimsicott da velocidad y Garchomp, Heatran y Gholdengo pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Whimsicott gives speed and Garchomp, Heatran and Gholdengo hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Whimsicott\n\nGarchomp\n\nHeatran\n\nRillaboom\n\nGholdengo\n\nRaichu`},
{id:"tantomisso-pelipper-archaludon-26",nombre:"Pelipper y Archaludon con lluvia",nombre_en:"Pelipper and Archaludon in rain",codigo:"",autor:"Tantomisso",fuente:"Suckerpunch eventos (King's Gambit)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-14",regulacion:"M-D",tipo:"meta",estilos:["lluvia"],dificultad:2,frase:"Pelipper pone lluvia para Archaludon y Basculegion, con Metagross aguantando. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Pelipper sets rain for Archaludon and Basculegion, with Metagross holding on. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Pelipper\n\nBasculegion\n\nArchaludon\n\nGrimmsnarl\n\nMetagross\n\nGarchomp`},
{id:"mahir-regieleki-sylveon-26",nombre:"Regieleki y Sylveon ganadores",nombre_en:"Winning Regieleki and Sylveon",codigo:"",autor:"Mahir X",fuente:"Suckerpunch eventos",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-14",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Regieleki y Sylveon pegan por el lado especial y Garchomp y Kingambit rematan. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Regieleki and Sylveon hit on the special side and Garchomp and Kingambit finish. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Regieleki\n\nSylveon\n\nSneasler\n\nRillaboom\n\nGarchomp\n\nKingambit`},
{id:"katabo-floette-regieleki-26",nombre:"Floette Eterna ganadora con Regieleki",nombre_en:"Winning Eternal Floette with Regieleki",codigo:"",autor:"katabo",fuente:"Suckerpunch eventos",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-14",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Garchomp pegan fuerte con Incineroar y Rillaboom apoyando. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Garchomp hit hard with Incineroar and Rillaboom supporting. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nRegieleki\n\nGarchomp\n\nBasculegion`},
{id:"chomuske-sneasler-sableye-26",nombre:"Sneasler y Sableye ganadores",nombre_en:"Winning Sneasler and Sableye",codigo:"",autor:"Chomuske",fuente:"Suckerpunch eventos",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-13",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Sableye molesta mucho y Sneasler, Garchomp y Kingambit pegan sin parar. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Sableye causes a lot of trouble and Sneasler, Garchomp and Kingambit keep hitting. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Sneasler\n\nRillaboom\n\nGarchomp\n\nKingambit\n\nSylveon\n\nSableye`},
{id:"tyrone-charizard-venusaur-26",nombre:"Charizard y Venusaur con sol",nombre_en:"Charizard and Venusaur in sun",codigo:"",autor:"Tyrone Forte",fuente:"Suckerpunch eventos (SoCal)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-13",regulacion:"M-D",tipo:"raro",estilos:["sol"],dificultad:2,frase:"Charizard pone sol para Venusaur y Pelipper y Archaludon son el plan de lluvia. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Charizard sets sun for Venusaur and Pelipper and Archaludon are the rain plan. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Garchomp\n\nCharizard\n\nVenusaur\n\nGrimmsnarl\n\nArchaludon\n\nPelipper`},
{id:"baras-floette-dragapult-26",nombre:"Floette Eterna con Dragapult",nombre_en:"Eternal Floette with Dragapult",codigo:"",autor:"Baras95",fuente:"Suckerpunch eventos",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-13",regulacion:"M-D",tipo:"meta",estilos:["ataque total"],dificultad:2,frase:"Floette Eterna, Dragapult y Regieleki atacan muy rápido y Heatran aguanta. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette, Dragapult and Regieleki attack very fast and Heatran holds on. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nHeatran\n\nRillaboom\n\nDragapult\n\nRegieleki\n\nSneasler`},
{id:"idkvice-floette-texas-26",nombre:"Floette Eterna ganadora en Texas",nombre_en:"Eternal Floette winner in Texas",codigo:"",autor:"IdkVice",fuente:"Suckerpunch eventos (Texas)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-13",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Garchomp pegan fuerte y Kingambit cierra la partida. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Garchomp hit hard and Kingambit closes the game. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nGarchomp\n\nSneasler\n\nRillaboom\n\nIncineroar\n\nKingambit`},
{id:"proud-staraptor-camerupt-26",nombre:"Staraptor y Camerupt ganadores",nombre_en:"Winning Staraptor and Camerupt",codigo:"",autor:"Proud",fuente:"Suckerpunch eventos (Dominicana)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-13",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Farigiraf protege y Camerupt y Regidrago pegan muy fuerte en Espacio Raro. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Farigiraf protects and Camerupt and Regidrago hit very hard in Trick Room. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Staraptor\n\nHeatran\n\nRegidrago\n\nRillaboom\n\nFarigiraf\n\nCamerupt`},
{id:"blazer-victoryroad-diciembre-26",nombre:"Floette Eterna ganadora del Victory Road December Challenge",nombre_en:"Eternal Floette winner of the Victory Road December Challenge",codigo:"",autor:"Blazer",fuente:"Victory Road December Challenge #1",enlace:"https://victoryroad.pro/es/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Garchomp pegan fuerte con Incineroar y Rillaboom apoyando. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Garchomp hit hard with Incineroar and Rillaboom supporting. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nGarchomp\n\nBasculegion\n\nSneasler`},
{id:"leon-charizard-floette-26",nombre:"Charizard y Floette Eterna ganadores",nombre_en:"Winning Charizard and Eternal Floette",codigo:"",autor:"Leon000",fuente:"Suckerpunch eventos (Crown Fight)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"meta",estilos:["sol","viento afín"],dificultad:2,frase:"Whimsicott da velocidad y Charizard, Garchomp y Floette Eterna atacan antes. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Whimsicott gives speed and Charizard, Garchomp and Eternal Floette attack first. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Whimsicott\n\nCharizard\n\nGarchomp\n\nFloette-Eternal\n\nBasculegion\n\nKingambit`},
{id:"drinsanity-regis-audino-26",nombre:"Regis con Audino ganadores",nombre_en:"Winning Regis with Audino",codigo:"",autor:"drinsanity211",fuente:"Suckerpunch eventos (Talon Fight Club)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:3,frase:"Cuatro Regis juntos con Audino apoyando e Incineroar bajando el ataque rival. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Four Regis together with Audino supporting and Incineroar lowering the opponent's attack. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Registeel\n\nRegice\n\nRegidrago\n\nRegieleki\n\nAudino\n\nIncineroar`},
{id:"darthmorton-floette-regieleki-26",nombre:"Floette Eterna ganadora con Regieleki",nombre_en:"Winning Eternal Floette with Regieleki",codigo:"",autor:"DarthMorton",fuente:"Suckerpunch eventos (Indigo)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna, Basculegion y Regieleki pegan rápido con Incineroar apoyando. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette, Basculegion and Regieleki hit fast with Incineroar supporting. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nBasculegion\n\nSneasler\n\nRegieleki`},
{id:"raincastle-staraptor-primarina-26",nombre:"Staraptor y Primarina ganadores",nombre_en:"Winning Staraptor and Primarina",codigo:"",autor:"Raincastle",fuente:"Suckerpunch eventos (Collective)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Staraptor, Primarina y Dragapult pegan muy rápido y Heatran aguanta detrás. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Staraptor, Primarina and Dragapult hit very fast and Heatran holds on behind. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Rillaboom\n\nStaraptor\n\nRaichu\n\nPrimarina\n\nHeatran\n\nDragapult`},
{id:"pomelo-primarina-latias-26",nombre:"Primarina y Latias ganadores",nombre_en:"Winning Primarina and Latias",codigo:"",autor:"Pomelo",fuente:"Suckerpunch eventos",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-12",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Primarina y Latias pegan por el lado especial y Sneasler y Raichu dan velocidad. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Primarina and Latias hit on the special side and Sneasler and Raichu give speed. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Primarina\n\nLatias\n\nSneasler\n\nRillaboom\n\nRaichu\n\nHeatran`},
{id:"hamptr-farigiraf-camerupt-26",nombre:"Farigiraf y Camerupt ganadores",nombre_en:"Winning Farigiraf and Camerupt",codigo:"",autor:"hamptr",fuente:"Suckerpunch eventos (Hatterene)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Farigiraf protege y Camerupt y Primarina pegan muy fuerte en Espacio Raro. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Farigiraf protects and Camerupt and Primarina hit very hard in Trick Room. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Farigiraf\n\nCamerupt\n\nPrimarina\n\nRaichu\n\nIncineroar\n\nRillaboom`},
{id:"testing-pelipper-venusaur-26",nombre:"Pelipper y Venusaur con Charizard",nombre_en:"Pelipper and Venusaur with Charizard",codigo:"",autor:"Testing444",fuente:"Suckerpunch eventos (Tenki)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["sol","lluvia"],dificultad:2,frase:"Dos planes de clima: Charizard y Venusaur con sol, Pelipper y Archaludon con lluvia. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Two weather plans: Charizard and Venusaur in sun, Pelipper and Archaludon in rain. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Pelipper\n\nVenusaur\n\nArchaludon\n\nCharizard\n\nSwampert\n\nGrimmsnarl`},
{id:"joca-tyranitar-serbia-26",nombre:"Tyranitar ganador en Serbia",nombre_en:"Tyranitar winner in Serbia",codigo:"",autor:"Joca123",fuente:"Suckerpunch eventos (Serbia)",enlace:"https://suckerpunch.gg/teams/events/",pais:"Serbia",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["arena"],dificultad:2,frase:"Tyranitar pone arena y Excadrill corre muchísimo, con Milotic y Heatran detrás. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Tyranitar sets sand and Excadrill becomes very fast, with Milotic and Heatran behind. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Tyranitar\n\nSalamence\n\nRillaboom\n\nMilotic\n\nExcadrill\n\nHeatran`},
{id:"yummz-heatran-zangoose-26",nombre:"Heatran y Zangoose ganadores",nombre_en:"Winning Heatran and Zangoose",codigo:"",autor:"YummzVGC",fuente:"Suckerpunch eventos (Pomelo)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Zangoose y Raichu pegan rápido y Heatran y Floette Eterna aguantan detrás. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Zangoose and Raichu hit fast and Heatran and Eternal Floette hold on behind. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Heatran\n\nZangoose\n\nRillaboom\n\nBasculegion\n\nRaichu\n\nFloette-Eternal`},
{id:"giel-raichu-salamence-26",nombre:"Raichu y Salamence ganadores",nombre_en:"Winning Raichu and Salamence",codigo:"",autor:"GielBakker",fuente:"Suckerpunch eventos (Valkrix)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-10",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Raichu, Salamence y Primarina pegan rápido y Kingambit remata al final. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Raichu, Salamence and Primarina hit fast and Kingambit finishes at the end. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Raichu\n\nPrimarina\n\nRillaboom\n\nSalamence\n\nKingambit\n\nArcanine-Hisui`},
{id:"mateo-regirock-floette-26",nombre:"Regirock y Floette Eterna ganadores",nombre_en:"Winning Regirock and Eternal Floette",codigo:"",autor:"Mateo Mendoza",fuente:"Suckerpunch eventos (Torneo Express)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-10",regulacion:"M-D",tipo:"raro",estilos:["defensivo"],dificultad:2,frase:"Regirock aguanta muchísimo y Floette Eterna y Basculegion pegan detrás. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Regirock takes a lot of hits and Eternal Floette and Basculegion hit behind it. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Regirock\n\nRillaboom\n\nFloette-Eternal\n\nIncineroar\n\nBasculegion\n\nRaichu`},
{id:"twexxx-basculegion-golisopod-26",nombre:"Basculegion y Golisopod con lluvia",nombre_en:"Basculegion and Golisopod in rain",codigo:"",autor:"Twexxx",fuente:"Suckerpunch eventos (Beans)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-10",regulacion:"M-D",tipo:"raro",estilos:["lluvia"],dificultad:2,frase:"Pelipper pone lluvia para Basculegion, Archaludon y Golisopod. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Pelipper sets rain for Basculegion, Archaludon and Golisopod. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Basculegion\n\nPelipper\n\nArchaludon\n\nGolisopod\n\nRaichu\n\nSneasler`},
{id:"oshawott-metagross-meganium-26",nombre:"Metagross y Meganium ganadores",nombre_en:"Winning Metagross and Meganium",codigo:"",autor:"OshawottMasterPaolo",fuente:"Suckerpunch eventos (Tartan)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-10",regulacion:"M-D",tipo:"raro",estilos:["campo psíquico"],dificultad:2,frase:"Indeedee pone campo psíquico y Metagross, Meganium y Regidrago pegan tranquilos. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Indeedee sets Psychic Terrain and Metagross, Meganium and Regidrago hit safely. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Metagross\n\nWhimsicott\n\nSneasler\n\nMeganium\n\nIndeedee-F\n\nRegidrago`},
{id:"trujaczke-basculegion-salamence-26",nombre:"Basculegion y Salamence ganadores",nombre_en:"Winning Basculegion and Salamence",codigo:"",autor:"Trujaczke",fuente:"Suckerpunch eventos (ACE)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-10",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Basculegion, Floette Eterna y Salamence pegan fuerte con Incineroar apoyando. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Basculegion, Eternal Floette and Salamence hit hard with Incineroar supporting. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Basculegion\n\nFloette-Eternal\n\nIncineroar\n\nRillaboom\n\nSalamence\n\nSneasler`},
{id:"smalls-salamence-raichu-26",nombre:"Salamence y Raichu ganadores",nombre_en:"Winning Salamence and Raichu",codigo:"",autor:"Smalls",fuente:"Suckerpunch eventos (Pomelo)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-10",regulacion:"M-D",tipo:"meta",estilos:["ataque total"],dificultad:2,frase:"Salamence, Raichu y Basculegion atacan muy rápido y Heatran aguanta. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Salamence, Raichu and Basculegion attack very fast and Heatran holds on. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Salamence\n\nRaichu\n\nSneasler\n\nBasculegion\n\nRillaboom\n\nHeatran`},
{id:"sitrusc-froslass-milotic-26",nombre:"Froslass y Milotic ganadores",nombre_en:"Winning Froslass and Milotic",codigo:"",autor:"SitrusC",fuente:"Suckerpunch eventos (Rookidee)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-10",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Froslass pone nieve y Milotic y Heatran aguantan mientras Regieleki da velocidad. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Froslass sets snow and Milotic and Heatran hold on while Regieleki gives speed. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Froslass\n\nRegieleki\n\nSneasler\n\nHeatran\n\nRillaboom\n\nMilotic`},
{id:"mlgreen-garchomp-milotic-26",nombre:"Garchomp y Milotic ganadores",nombre_en:"Winning Garchomp and Milotic",codigo:"",autor:"Mlgreen",fuente:"Suckerpunch eventos (Amyverse)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-10",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Ninetales de Alola pone nieve y Garchomp, Heatran y Milotic aguantan y pegan. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Alolan Ninetales sets snow and Garchomp, Heatran and Milotic take hits and hit back. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Rillaboom\n\nHeatran\n\nSneasler\n\nGarchomp\n\nNinetales-Alola\n\nMilotic`},
{id:"mysx-rillaboom-salamence-26",nombre:"Rillaboom y Salamence ganadores",nombre_en:"Winning Rillaboom and Salamence",codigo:"",autor:"138mysx",fuente:"Suckerpunch eventos (Drywalls)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-10",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Salamence, Primarina y Gholdengo pegan fuerte con Rillaboom e Incineroar apoyando. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Salamence, Primarina and Gholdengo hit hard with Rillaboom and Incineroar supporting. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Rillaboom\n\nRaichu\n\nIncineroar\n\nGholdengo\n\nPrimarina\n\nSalamence`},
{id:"lethal-charizard-regidrago-26",nombre:"Charizard y Regidrago ganadores",nombre_en:"Winning Charizard and Regidrago",codigo:"",autor:"Lethal21",fuente:"Suckerpunch eventos (Palafin Pals)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-09",regulacion:"M-D",tipo:"raro",estilos:["sol"],dificultad:2,frase:"Charizard pone sol y Talonflame, Regidrago y Gyarados pegan muy rápido. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Charizard sets sun and Talonflame, Regidrago and Gyarados hit very fast. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Charizard\n\nTalonflame\n\nRegidrago\n\nGyarados\n\nRillaboom\n\nSneasler`},
{id:"lollie-farigiraf-dragonite-26",nombre:"Farigiraf y Dragonite ganadores",nombre_en:"Winning Farigiraf and Dragonite",codigo:"",autor:"LollieVGC",fuente:"Suckerpunch eventos",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-09",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Farigiraf y Sinistcha apoyan para que Dragonite, Heatran y Kingambit peguen tranquilos. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Farigiraf and Sinistcha support so Dragonite, Heatran and Kingambit can hit safely. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Farigiraf\n\nDragonite\n\nSinistcha\n\nHeatran\n\nRaichu\n\nKingambit`},
{id:"kronos-cobalion-delphox-26",nombre:"Cobalion y Delphox con Torkoal",nombre_en:"Cobalion and Delphox with Torkoal",codigo:"",autor:"Kronos",fuente:"Suckerpunch eventos",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-09",regulacion:"M-D",tipo:"raro",estilos:["sol","campo psíquico"],dificultad:2,frase:"Torkoal pone sol, Indeedee campo psíquico y Delphox y Cobalion pegan fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Torkoal sets sun, Indeedee Psychic Terrain and Delphox and Cobalion hit hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Cobalion\n\nIndeedee-F\n\nDelphox\n\nTorkoal\n\nRillaboom\n\nGarchomp`},
{id:"lestra-latios-annihilape-26",nombre:"Latios y Annihilape ganadores",nombre_en:"Winning Latios and Annihilape",codigo:"",autor:"Lestra",fuente:"Suckerpunch eventos (Women's League)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-09",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Ninetales de Alola pone nieve y Latios, Annihilape y Raichu pegan muy rápido. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Alolan Ninetales sets snow and Latios, Annihilape and Raichu hit very fast. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Latios\n\nAnnihilape\n\nRaichu\n\nRillaboom\n\nNinetales-Alola\n\nHeatran`},
{id:"nikolas-garchomp-regieleki-26",nombre:"Garchomp y Regieleki ganadores",nombre_en:"Winning Garchomp and Regieleki",codigo:"",autor:"nikolasnaiz",fuente:"Suckerpunch eventos (Outlanders)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-09",regulacion:"M-D",tipo:"meta",estilos:["nieve"],dificultad:2,frase:"Ninetales de Alola pone nieve y Garchomp, Regieleki y Basculegion atacan antes. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Alolan Ninetales sets snow and Garchomp, Regieleki and Basculegion attack first. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Garchomp\n\nHeatran\n\nRegieleki\n\nBasculegion\n\nRillaboom\n\nNinetales-Alola`},
{id:"enenin-farigiraf-regidrago-26",nombre:"Farigiraf y Regidrago ganadores",nombre_en:"Winning Farigiraf and Regidrago",codigo:"",autor:"Enenin",fuente:"Suckerpunch eventos (Raichu Rivalry)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-09",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Farigiraf protege y Regidrago, Primarina y Staraptor pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Farigiraf protects and Regidrago, Primarina and Staraptor hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Farigiraf\n\nRillaboom\n\nHeatran\n\nRegidrago\n\nPrimarina\n\nStaraptor`},
{id:"usagifoo-cobalion-latios-26",nombre:"Cobalion y Latios ganadores",nombre_en:"Winning Cobalion and Latios",codigo:"",autor:"UsagiFoo",fuente:"Suckerpunch eventos (Liga Charmeleon)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha:"2026-12-09",regulacion:"M-D",tipo:"raro",estilos:["arena"],dificultad:2,frase:"Tyranitar pone arena para Excadrill y Cobalion, Latios y Floette Eterna pegan detrás. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Tyranitar sets sand for Excadrill and Cobalion, Latios and Eternal Floette hit behind. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Cobalion\n\nRillaboom\n\nLatios\n\nFloette-Eternal\n\nTyranitar\n\nExcadrill`}
);
/* Corrección de nombres 2026-12-18: Basculegion e Indeedee macho van sin -M. */
window.EQUIPOS.forEach(function(e){ e.equipo=(e.equipo||"").split("Basculegion-M").join("Basculegion").split("Indeedee-M").join("Indeedee"); });
/* Equipos nuevos del 2026-12-18, tanda 4 réplicas con ID: arriba con unshift. */
window.EQUIPOS.unshift(
{id:"amikam-charizard-basculegion-26",nombre:"Mega Charizard Y con Basculegion",nombre_en:"Mega Charizard Y with Basculegion",codigo:"PYBMH0BBC6",autor:"amikam_lm",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"meta",estilos:["sol"],dificultad:2,frase:"Mega Charizard Y pone sol y Basculegion, Garchomp y Kingambit pegan muy fuerte. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Charizard Y sets sun and Basculegion, Garchomp and Kingambit hit very hard. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Charizard-Mega-Y\n\nBasculegion\n\nSneasler\n\nWhimsicott\n\nKingambit\n\nGarchomp`},
{id:"tsubaki-charizard-zangoose-26",nombre:"Mega Charizard Y con Zangoose",nombre_en:"Mega Charizard Y with Zangoose",codigo:"BHVKX0R8G3",autor:"Tsubaki",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["sol"],dificultad:2,frase:"Mega Charizard Y pone sol y Zangoose, Raichu y Basculegion atacan muy rápido. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Charizard Y sets sun and Zangoose, Raichu and Basculegion attack very fast. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Charizard-Mega-Y\n\nZangoose\n\nRaichu\n\nBasculegion\n\nRillaboom\n\nWhimsicott`},
{id:"ywtatsu-tatsugiri-floette-26",nombre:"Tatsugiri y Floette Eterna con lluvia",nombre_en:"Tatsugiri and Eternal Floette in rain",codigo:"7KN8V36VQ0",autor:"yw_tatsu",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["lluvia"],dificultad:2,frase:"Pelipper pone lluvia y Tatsugiri, Floette Eterna y Basculegion pegan muy fuerte. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Pelipper sets rain and Tatsugiri, Eternal Floette and Basculegion hit very hard. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Tatsugiri\n\nFloette-Eternal\n\nPelipper\n\nBasculegion\n\nRillaboom\n\nSneasler`},
{id:"krebs-floette-talonflame-26",nombre:"Floette Eterna con Talonflame",nombre_en:"Eternal Floette with Talonflame",codigo:"G1RD50XAA2",autor:"Krebs",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["viento afín"],dificultad:2,frase:"Talonflame da velocidad y Floette Eterna, Garchomp y Kingambit atacan antes. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Talonflame gives speed and Eternal Floette, Garchomp and Kingambit attack first. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nTalonflame\n\nIncineroar\n\nRillaboom\n\nGarchomp\n\nKingambit`},
{id:"ubslow-floette-regigigas-26",nombre:"Floette Eterna con Regigigas",nombre_en:"Eternal Floette with Regigigas",codigo:"DP8TGX98C0",autor:"UB_SLOW",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:3,frase:"Floette Eterna y Regigigas pegan fortísimo con Incineroar y Rillaboom apoyando. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Regigigas hit extremely hard with Incineroar and Rillaboom supporting. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nRegigigas\n\nBasculegion\n\nSneasler`},
{id:"shuuka-froslass-annihilape-26",nombre:"Mega Froslass con Annihilape",nombre_en:"Mega Froslass with Annihilape",codigo:"X2L2UK64KC",autor:"Shuuka",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Mega Froslass pone nieve y Annihilape, Rillaboom y Basculegion pegan detrás. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Froslass sets snow and Annihilape, Rillaboom and Basculegion hit behind it. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Froslass-Mega\n\nAnnihilape\n\nRillaboom\n\nBasculegion\n\nRegieleki\n\nGarchomp`},
{id:"barudoru-froslass-lapras-26",nombre:"Mega Froslass con Lapras",nombre_en:"Mega Froslass with Lapras",codigo:"MR1RKKGU6D",autor:"barudoru",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Mega Froslass y Lapras aprovechan la nieve y Garchomp y Kingambit rematan. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Froslass and Lapras use the snow and Garchomp and Kingambit finish. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Froslass-Mega\n\nLapras\n\nRillaboom\n\nGarchomp\n\nKingambit\n\nRegieleki`},
{id:"ribe-floette-dragapult-26",nombre:"Floette Eterna con Dragapult",nombre_en:"Eternal Floette with Dragapult",codigo:"BBH9HTU61W",autor:"ribe88",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"meta",estilos:["ataque total"],dificultad:2,frase:"Floette Eterna, Dragapult y Basculegion atacan muy rápido con Rillaboom apoyando. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette, Dragapult and Basculegion attack very fast with Rillaboom supporting. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nDragapult\n\nBasculegion\n\nSneasler`},
{id:"btrickroom-torkoal-camerupt-26",nombre:"Torkoal y Camerupt en Espacio Raro",nombre_en:"Torkoal and Camerupt in Trick Room",codigo:"3X2AAUQ57V",autor:"BTrickroomZ",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["sol","espacio raro"],dificultad:2,frase:"Torkoal pone sol y Camerupt, Rhyperior y Gholdengo pegan en Espacio Raro. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Torkoal sets sun and Camerupt, Rhyperior and Gholdengo hit in Trick Room. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Torkoal\n\nCamerupt\n\nRhyperior\n\nSinistcha\n\nFarigiraf\n\nGholdengo`},
{id:"justjack-floette-salamence-26",nombre:"Floette Eterna con Salamence",nombre_en:"Eternal Floette with Salamence",codigo:"75LJ9MRVQH",autor:"JustJack",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna, Salamence y Basculegion pegan fuerte con Incineroar apoyando. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette, Salamence and Basculegion hit hard with Incineroar supporting. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nSalamence\n\nBasculegion\n\nSneasler`},
{id:"keonspy-garchomp-milotic-26",nombre:"Mega Garchomp Z con Milotic",nombre_en:"Mega Garchomp Z with Milotic",codigo:"93STDHDK8M",autor:"keonspy",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Ninetales de Alola pone nieve y Mega Garchomp Z, Milotic y Heatran aguantan y pegan. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Alolan Ninetales sets snow and Mega Garchomp Z, Milotic and Heatran take hits and hit back. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Garchomp-Mega-Z\n\nHeatran\n\nRillaboom\n\nSneasler\n\nMilotic\n\nNinetales-Alola`},
{id:"kewltheo-dragonite-gardevoir-26",nombre:"Mega Dragonite y Mega Gardevoir",nombre_en:"Mega Dragonite and Mega Gardevoir",codigo:"ANLQ869925",autor:"KewlTheo",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Mega Dragonite, Mega Gardevoir y Tatsugiri pegan muy fuerte con Rillaboom apoyando. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Dragonite, Mega Gardevoir and Tatsugiri hit very hard with Rillaboom supporting. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Dragonite-Mega\n\nTatsugiri\n\nRillaboom\n\nSneasler\n\nGardevoir-Mega\n\nArchaludon`},
{id:"pokesky-charizard-salamence-26",nombre:"Mega Charizard Y con Salamence",nombre_en:"Mega Charizard Y with Salamence",codigo:"6QG96A63D9",autor:"Poke_Sky39",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["sol"],dificultad:2,frase:"Mega Charizard Y pone sol y Salamence, Basculegion y Zangoose atacan rápido. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Charizard Y sets sun and Salamence, Basculegion and Zangoose attack fast. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Charizard-Mega-Y\n\nWhimsicott\n\nBasculegion\n\nRillaboom\n\nSalamence\n\nZangoose`},
{id:"roarboy-garchomp-pelipper-26",nombre:"Mega Garchomp Z con Pelipper",nombre_en:"Mega Garchomp Z with Pelipper",codigo:"WFMQT9JBAW",autor:"RoarBoy",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["lluvia"],dificultad:2,frase:"Pelipper pone lluvia para Archaludon y Mega Garchomp Z pega muy fuerte. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Pelipper sets rain for Archaludon and Mega Garchomp Z hits very hard. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Garchomp-Mega-Z\n\nHeatran\n\nPelipper\n\nRillaboom\n\nSneasler\n\nArchaludon`},
{id:"gworf-garchomp-talonflame-26",nombre:"Mega Garchomp Z con Talonflame",nombre_en:"Mega Garchomp Z with Talonflame",codigo:"DYRYMR0VQL",autor:"Gworf",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"meta",estilos:["viento afín"],dificultad:2,frase:"Talonflame da velocidad y Mega Garchomp Z, Heatran y Kingambit atacan antes. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Talonflame gives speed and Mega Garchomp Z, Heatran and Kingambit attack first. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Garchomp-Mega-Z\n\nTalonflame\n\nHeatran\n\nRillaboom\n\nSneasler\n\nKingambit`},
{id:"michael-charizard-alpensee-26",nombre:"Mega Charizard Y del Alpensee",nombre_en:"Mega Charizard Y from Alpensee",codigo:"HL8SYBATQ4",autor:"Michael",fuente:"Suckerpunch réplicas (Alpensee)",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"meta",estilos:["sol"],dificultad:2,frase:"Mega Charizard Y pone sol y Regidrago, Garchomp y Gholdengo pegan muy fuerte. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Charizard Y sets sun and Regidrago, Garchomp and Gholdengo hit very hard. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Charizard-Mega-Y\n\nWhimsicott\n\nRegidrago\n\nGarchomp\n\nSneasler\n\nGholdengo`},
{id:"roasis-floette-zangoose-26",nombre:"Floette Eterna con Zangoose",nombre_en:"Eternal Floette with Zangoose",codigo:"9199SJSYUA",autor:"roasis",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Zangoose pegan rápido y Kingambit cierra la partida. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Zangoose hit fast and Kingambit closes the game. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nZangoose\n\nBasculegion\n\nKingambit`},
{id:"ghiso-froslass-zangoose-26",nombre:"Mega Froslass con Zangoose",nombre_en:"Mega Froslass with Zangoose",codigo:"DJXJEHR118",autor:"Ghiso__",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Mega Froslass pone nieve y Zangoose, Basculegion y Kingambit pegan detrás. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Froslass sets snow and Zangoose, Basculegion and Kingambit hit behind it. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Froslass-Mega\n\nIncineroar\n\nRillaboom\n\nZangoose\n\nBasculegion\n\nKingambit`},
{id:"ogura-garchomp-archaludon-26",nombre:"Mega Garchomp Z con Archaludon",nombre_en:"Mega Garchomp Z with Archaludon",codigo:"W52QG2J5M2",autor:"ogura",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"meta",estilos:["lluvia"],dificultad:2,frase:"Pelipper pone lluvia para Archaludon y Mega Garchomp Z pega muy fuerte. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Pelipper sets rain for Archaludon and Mega Garchomp Z hits very hard. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Garchomp-Mega-Z\n\nHeatran\n\nPelipper\n\nRillaboom\n\nSneasler\n\nArchaludon`},
{id:"yanagi-garchomp-camerupt-26",nombre:"Mega Garchomp Z con Camerupt",nombre_en:"Mega Garchomp Z with Camerupt",codigo:"E3E7KDJFKN",autor:"yanagi",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Farigiraf protege y Mega Garchomp Z y Camerupt pegan muy fuerte. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Farigiraf protects and Mega Garchomp Z and Camerupt hit very hard. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Garchomp-Mega-Z\n\nHeatran\n\nRillaboom\n\nSneasler\n\nFarigiraf\n\nCamerupt`},
{id:"pacche-floette-salamence-26",nombre:"Floette Eterna con Salamence",nombre_en:"Eternal Floette with Salamence",codigo:"BXFXMCQBD1",autor:"PaccheDifa",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna, Salamence y Basculegion pegan fuerte con Incineroar apoyando. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette, Salamence and Basculegion hit hard with Incineroar supporting. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nSalamence\n\nBasculegion\n\nSneasler`},
{id:"sarapoke-mawile-garchomp-26",nombre:"Mega Mawile y Mega Garchomp Z",nombre_en:"Mega Mawile and Mega Garchomp Z",codigo:"836BXVVW31",autor:"Sarapoke",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Farigiraf protege y Mega Mawile y Mega Garchomp Z pegan fortísimo. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Farigiraf protects and Mega Mawile and Mega Garchomp Z hit extremely hard. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Mawile-Mega\n\nIncineroar\n\nGarchomp-Mega-Z\n\nRillaboom\n\nFarigiraf\n\nBasculegion`},
{id:"sarapoke-latias-garchomp-26",nombre:"Mega Latias y Mega Garchomp Z",nombre_en:"Mega Latias and Mega Garchomp Z",codigo:"1029W2QWCQ",autor:"Sarapoke",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Mega Latias apoya y Mega Garchomp Z, Heatran y Kingambit pegan muy fuerte. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Latias supports and Mega Garchomp Z, Heatran and Kingambit hit very hard. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Latias-Mega\n\nGarchomp-Mega-Z\n\nHeatran\n\nRillaboom\n\nSneasler\n\nKingambit`},
{id:"tanobaum-floette-garchomp-26",nombre:"Floette Eterna con Garchomp",nombre_en:"Eternal Floette with Garchomp",codigo:"A4DXET79V9",autor:"Tanobaum",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Garchomp pegan fuerte y Kingambit cierra la partida. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Garchomp hit hard and Kingambit closes the game. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nGarchomp\n\nBasculegion\n\nKingambit`},
{id:"dubiousbulb-garchomp-talonflame-26",nombre:"Mega Garchomp Z con Talonflame",nombre_en:"Mega Garchomp Z with Talonflame",codigo:"1CN8TG310X",autor:"dubiousbulb",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"meta",estilos:["viento afín"],dificultad:2,frase:"Talonflame da velocidad y Mega Garchomp Z, Heatran y Kingambit atacan antes. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Talonflame gives speed and Mega Garchomp Z, Heatran and Kingambit attack first. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Garchomp-Mega-Z\n\nTalonflame\n\nHeatran\n\nRillaboom\n\nSneasler\n\nKingambit`},
{id:"kantoclark-zoroark-garchomp-26",nombre:"Zoroark de Hisui con Garchomp",nombre_en:"Hisuian Zoroark with Garchomp",codigo:"KDXHL1HP3A",autor:"KantoClark",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["campo psíquico"],dificultad:3,frase:"Zoroark de Hisui engaña al rival e Indeedee pone campo psíquico para Garchomp. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Hisuian Zoroark tricks the opponent and Indeedee sets Psychic Terrain for Garchomp. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Zoroark-Hisui\n\nIndeedee\n\nGarchomp\n\nBasculegion\n\nRillaboom\n\nSneasler`},
{id:"eesoch-floette-zangoose-26",nombre:"Floette Eterna con Zangoose",nombre_en:"Eternal Floette with Zangoose",codigo:"LP594PV8S3",autor:"Eesoch",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Zangoose pegan rápido y Kingambit cierra la partida. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Zangoose hit fast and Kingambit closes the game. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nZangoose\n\nBasculegion\n\nKingambit`},
{id:"traductor-floette-garchomp-26",nombre:"Floette Eterna con Garchomp",nombre_en:"Eternal Floette with Garchomp",codigo:"5QBF937RED",autor:"TraductorPeron",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Garchomp pegan fuerte y Kingambit cierra la partida. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Garchomp hit hard and Kingambit closes the game. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nGarchomp\n\nBasculegion\n\nKingambit`},
{id:"prodsbyfran-charizard-sneasler-26",nombre:"Mega Charizard Y con Sneasler",nombre_en:"Mega Charizard Y with Sneasler",codigo:"36DPYD9TW6",autor:"prodsbyfran",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"meta",estilos:["sol"],dificultad:2,frase:"Mega Charizard Y pone sol y Sneasler, Garchomp y Basculegion atacan rápido. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Charizard Y sets sun and Sneasler, Garchomp and Basculegion attack fast. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Charizard-Mega-Y\n\nWhimsicott\n\nSneasler\n\nGarchomp\n\nBasculegion\n\nRillaboom`},
{id:"nicco-floette-sneasler-26",nombre:"Floette Eterna con Sneasler",nombre_en:"Eternal Floette with Sneasler",codigo:"C8PHW0KSX1",autor:"Nicco",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna, Sneasler y Basculegion pegan rápido con Incineroar apoyando. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette, Sneasler and Basculegion hit fast with Incineroar supporting. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nSneasler\n\nBasculegion\n\nGarchomp`},
{id:"michael-ampharos-garchomp-26",nombre:"Mega Ampharos con Garchomp",nombre_en:"Mega Ampharos with Garchomp",codigo:"VCAYWC0AVD",autor:"Michael",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Farigiraf protege y Mega Ampharos y Garchomp pegan muy fuerte. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Farigiraf protects and Mega Ampharos and Garchomp hit very hard. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Ampharos-Mega\n\nGarchomp\n\nHeatran\n\nRillaboom\n\nSneasler\n\nFarigiraf`},
{id:"ayasakura-floette-zangoose-26",nombre:"Floette Eterna con Zangoose",nombre_en:"Eternal Floette with Zangoose",codigo:"7YVJ4WB5TD",autor:"Ayasakura",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Zangoose pegan rápido y Kingambit cierra la partida. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Zangoose hit fast and Kingambit closes the game. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nZangoose\n\nBasculegion\n\nKingambit`},
{id:"cynth-floette-milotic-26",nombre:"Floette Eterna con Milotic",nombre_en:"Eternal Floette with Milotic",codigo:"5YFWJ3QDF8",autor:"cynthmilotic",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Milotic aguantan y pegan, con Garchomp y Kingambit detrás. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Milotic take hits and hit back, with Garchomp and Kingambit behind. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nMilotic\n\nGarchomp\n\nKingambit`},
{id:"voidvgc-floette-garchomp-26",nombre:"Floette Eterna con Garchomp",nombre_en:"Eternal Floette with Garchomp",codigo:"U9YD6YLFBA",autor:"VoidVGC",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Garchomp pegan fuerte y Kingambit cierra la partida. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Garchomp hit hard and Kingambit closes the game. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nGarchomp\n\nBasculegion\n\nKingambit`},
{id:"pikaunite-floette-garchomp-26",nombre:"Floette Eterna con Garchomp",nombre_en:"Eternal Floette with Garchomp",codigo:"D10L8DB49M",autor:"pika_unite",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Garchomp pegan fuerte y Kingambit cierra la partida. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Garchomp hit hard and Kingambit closes the game. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nGarchomp\n\nBasculegion\n\nKingambit`},
{id:"fedecampo-scovillain-raichu-26",nombre:"Mega Scovillain y Mega Raichu X",nombre_en:"Mega Scovillain and Mega Raichu X",codigo:"ALCFLQLD48",autor:"FedeCampo",fuente:"Suckerpunch réplicas",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-11",regulacion:"M-D",tipo:"raro",estilos:["sol"],dificultad:2,frase:"Mega Scovillain y Mega Raichu X pegan muy fuerte con Whimsicott dando velocidad. Falta: habilidades, objetos, movimientos y puntos.",frase_en:"Mega Scovillain and Mega Raichu X hit very hard with Whimsicott giving speed. Missing: abilities, items, moves and points.",salida:[],detras:[],equipo:`Scovillain-Mega\n\nRaichu-Mega-X\n\nWhimsicott\n\nBasculegion\n\nRillaboom\n\nKingambit`}
);
/* Quitar repetidos de seis Pokémon metidos en esta tanda. */
window.EQUIPOS = window.EQUIPOS.filter(function(e){ return ["ogura-garchomp-archaludon-26","pacche-floette-salamence-26","tanobaum-floette-garchomp-26","dubiousbulb-garchomp-talonflame-26","eesoch-floette-zangoose-26","traductor-floette-garchomp-26","ayasakura-floette-zangoose-26","voidvgc-floette-garchomp-26","pikaunite-floette-garchomp-26"].indexOf(e.id)<0; });
/* Equipos nuevos del 2026-12-18, tanda 5 ChampDex y Limitless: arriba con unshift. */
window.EQUIPOS.unshift(
{id:"scarlett-golisopod-raichu-26",nombre:"Mega Golisopod y Mega Raichu Y con lluvia",nombre_en:"Mega Golisopod and Mega Raichu Y in rain",codigo:"",autor:"Scarlett01",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["lluvia"],dificultad:2,frase:"Pelipper pone lluvia para Mega Golisopod, Archaludon y Basculegion. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Pelipper sets rain for Mega Golisopod, Archaludon and Basculegion. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Golisopod-Mega\n\nRaichu-Mega-Y\n\nArchaludon\n\nPelipper\n\nBasculegion\n\nGrimmsnarl`},
{id:"lavender-metagross-regidrago-26",nombre:"Mega Metagross con Regidrago",nombre_en:"Mega Metagross with Regidrago",codigo:"",autor:"Lavender",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"meta",estilos:["sol","campo psíquico"],dificultad:2,frase:"Indeedee protege y Mega Metagross, Regidrago y Mega Charizard Y pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Indeedee protects and Mega Metagross, Regidrago and Mega Charizard Y hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Whimsicott\n\nMetagross-Mega\n\nRegidrago\n\nSneasler\n\nIndeedee\n\nCharizard-Mega-Y`},
{id:"cl2m-emboar-hatterene-26",nombre:"Mega Emboar con Hatterene",nombre_en:"Mega Emboar with Hatterene",codigo:"",autor:"Cl2m",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Hatterene e Indeedee preparan Espacio Raro para Mega Emboar y Rhyperior. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Hatterene and Indeedee set up Trick Room for Mega Emboar and Rhyperior. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Emboar-Mega\n\nIndeedee-F\n\nHatterene\n\nRillaboom\n\nKingambit\n\nRhyperior`},
{id:"markus-charizard-latios-26",nombre:"Mega Charizard Y con Mega Latios",nombre_en:"Mega Charizard Y with Mega Latios",codigo:"",autor:"markusme100",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["sol"],dificultad:2,frase:"Mega Charizard Y pone sol y Mega Latios, Kingambit y Glimmora pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Charizard Y sets sun and Mega Latios, Kingambit and Glimmora hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Charizard-Mega-Y\n\nWhimsicott\n\nLatios-Mega\n\nKingambit\n\nGlimmora\n\nBasculegion`},
{id:"arzcher-pelipper-venusaur-26",nombre:"Pelipper y Venusaur con Mega Charizard Y",nombre_en:"Pelipper and Venusaur with Mega Charizard Y",codigo:"",autor:"Arzcher",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["sol","lluvia"],dificultad:2,frase:"Dos climas: Mega Charizard Y y Venusaur con sol, Pelipper y Archaludon con lluvia. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Two weathers: Mega Charizard Y and Venusaur in sun, Pelipper and Archaludon in rain. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Pelipper\n\nVenusaur\n\nArchaludon\n\nCharizard-Mega-Y\n\nGrimmsnarl\n\nSwampert-Mega`},
{id:"michael-flamigo-gengar-26",nombre:"Flamigo y Mega Gengar",nombre_en:"Flamigo and Mega Gengar",codigo:"",autor:"MichaelderBeste",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Flamigo y Mega Gengar pegan rápido y Farigiraf y Regidrago aguantan detrás. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Flamigo and Mega Gengar hit fast and Farigiraf and Regidrago hold on behind. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Flamigo\n\nGengar-Mega\n\nPrimarina\n\nFarigiraf\n\nRegidrago\n\nIncineroar`},
{id:"viophoenix-regidrago-gengar-26",nombre:"Regidrago y Mega Gengar",nombre_en:"Regidrago and Mega Gengar",codigo:"",autor:"VioPhoenixVGC",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Ninetales de Alola pone nieve y Regidrago, Mega Gengar y Kingambit pegan fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Alolan Ninetales sets snow and Regidrago, Mega Gengar and Kingambit hit hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Regidrago\n\nNinetales-Alola\n\nRillaboom\n\nGengar-Mega\n\nKingambit\n\nSneasler`},
{id:"gkmplx-floette-dondozo-26",nombre:"Floette Eterna con Dondozo",nombre_en:"Eternal Floette with Dondozo",codigo:"",autor:"Gkmplx_Leo",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna pega fuerte y Dondozo y Tatsugiri son el segundo plan. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette hits hard and Dondozo and Tatsugiri are the second plan. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nRillaboom\n\nIncineroar\n\nDondozo\n\nTatsugiri\n\nSneasler`},
{id:"iams-floette-dondozo-26",nombre:"Floette Eterna con Dondozo y Regieleki",nombre_en:"Eternal Floette with Dondozo and Regieleki",codigo:"",autor:"IamS",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Regieleki pegan rápido y Dondozo aguanta con Tatsugiri. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Regieleki hit fast and Dondozo holds on with Tatsugiri. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nRillaboom\n\nIncineroar\n\nDondozo\n\nTatsugiri\n\nRegieleki`},
{id:"pomelo-froslass-dragonite-26",nombre:"Mega Froslass y Mega Dragonite",nombre_en:"Mega Froslass and Mega Dragonite",codigo:"",autor:"Pomelo",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Mega Froslass pone nieve y Mega Dragonite, Kingambit y Dragapult pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Froslass sets snow and Mega Dragonite, Kingambit and Dragapult hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Froslass-Mega\n\nDragonite-Mega\n\nRillaboom\n\nKingambit\n\nDragapult\n\nMilotic`},
{id:"kotori-gengar-vivillon-26",nombre:"Mega Gengar con Vivillon",nombre_en:"Mega Gengar with Vivillon",codigo:"",autor:"Kotori",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["nieve","lluvia"],dificultad:3,frase:"Vivillon duerme rivales y Mega Gengar, Politoed y Swampert pegan con clima a favor. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Vivillon puts foes to sleep and Mega Gengar, Politoed and Swampert hit with weather in their favour. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Gengar-Mega\n\nPolitoed\n\nSwampert-Mega\n\nVivillon\n\nFroslass-Mega\n\nRegieleki`},
{id:"jackon-charizard-regidrago-26",nombre:"Mega Charizard Y con Regidrago",nombre_en:"Mega Charizard Y with Regidrago",codigo:"",autor:"Jackon17",fuente:"Limitless (vía ChampDex)",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"meta",estilos:["sol"],dificultad:2,frase:"Mega Charizard Y pone sol y Regidrago, Kingambit y Gholdengo pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Charizard Y sets sun and Regidrago, Kingambit and Gholdengo hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Charizard-Mega-Y\n\nWhimsicott\n\nRegidrago\n\nKingambit\n\nSneasler\n\nGholdengo`},
{id:"certainlight-golisopod-gengar-26",nombre:"Mega Golisopod y Mega Gengar",nombre_en:"Mega Golisopod and Mega Gengar",codigo:"",autor:"CertainLight",fuente:"Limitless (vía ChampDex)",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Mega Golisopod y Mega Gengar pegan rápido y Kingambit cierra la partida. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Golisopod and Mega Gengar hit fast and Kingambit closes the game. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Golisopod-Mega\n\nGengar-Mega\n\nRillaboom\n\nBasculegion\n\nSneasler\n\nKingambit`},
{id:"aaron-lycanroc-dondozo-26",nombre:"Lycanroc Crepuscular con Dondozo",nombre_en:"Dusk Lycanroc with Dondozo",codigo:"",autor:"aaronespat3",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["arena"],dificultad:2,frase:"Tyranitar pone arena y Lycanroc, Excadrill y Dondozo pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Tyranitar sets sand and Lycanroc, Excadrill and Dondozo hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Lycanroc-Dusk\n\nTyranitar\n\nExcadrill\n\nDondozo\n\nTatsugiri\n\nSinistcha`},
{id:"trashstar-salamence-floette-26",nombre:"Mega Salamence con Floette Eterna",nombre_en:"Mega Salamence with Eternal Floette",codigo:"",autor:"trashstarqueen",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Mega Salamence y Floette Eterna pegan fuerte y Maushold y Whimsicott apoyan. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Salamence and Eternal Floette hit hard and Maushold and Whimsicott support. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Salamence-Mega\n\nWhimsicott\n\nMaushold\n\nFloette-Eternal\n\nBasculegion\n\nKingambit`},
{id:"gotou-latias-delphox-26",nombre:"Mega Latias y Mega Delphox",nombre_en:"Mega Latias and Mega Delphox",codigo:"",autor:"Gotou",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Mega Latias apoya y Mega Delphox, Kingambit y Basculegion pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Latias supports and Mega Delphox, Kingambit and Basculegion hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Latias-Mega\n\nDelphox-Mega\n\nRillaboom\n\nKingambit\n\nBasculegion\n\nSneasler`},
{id:"topethi-floette-meganium-26",nombre:"Floette Eterna con Mega Meganium",nombre_en:"Eternal Floette with Mega Meganium",codigo:"",autor:"Topethi",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Mega Meganium aguantan y pegan, con Garchomp detrás. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Mega Meganium take hits and hit back, with Garchomp behind. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nMeganium-Mega\n\nRillaboom\n\nIncineroar\n\nGarchomp\n\nBasculegion`},
{id:"titouzerr-tyranitar-floette-26",nombre:"Mega Tyranitar con Floette Eterna",nombre_en:"Mega Tyranitar with Eternal Floette",codigo:"",autor:"Titouzerr",fuente:"ChampDex réplicas",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-17",regulacion:"M-D",tipo:"raro",estilos:["arena"],dificultad:2,frase:"Mega Tyranitar pone arena y Floette Eterna y Excadrill pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Tyranitar sets sand and Eternal Floette and Excadrill hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Tyranitar-Mega\n\nFloette-Eternal\n\nExcadrill\n\nBasculegion\n\nSneasler\n\nRillaboom`}
);
/* Corrección de nombres repetida al final para que se aplique a todas las tandas. */
window.EQUIPOS.forEach(function(e){ e.equipo=(e.equipo||"").split("Basculegion-M").join("Basculegion").split("Indeedee-M").join("Indeedee"); });
/* Equipos nuevos del 2026-12-18, tanda 6 MetaVGC únicos: arriba con unshift. */
window.EQUIPOS.unshift(
{id:"sero-victreebel-mawile-26",nombre:"Mega Victreebel y Mega Mawile",nombre_en:"Mega Victreebel and Mega Mawile",codigo:"",autor:"SeroSmurf",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["sol","espacio raro"],dificultad:3,frase:"Torkoal pone sol y Hatterene prepara Espacio Raro para Mega Victreebel y Mega Mawile. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Torkoal sets sun and Hatterene sets up Trick Room for Mega Victreebel and Mega Mawile. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Victreebel-Mega\n\nMawile-Mega\n\nTorkoal\n\nDrampa\n\nHatterene\n\nIndeedee-F`},
{id:"nirvana-dondozo-archaludon-26",nombre:"Dondozo y Archaludon con lluvia",nombre_en:"Dondozo and Archaludon in rain",codigo:"",autor:"NIRVANA",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["lluvia"],dificultad:2,frase:"Pelipper pone lluvia para Archaludon y Dondozo y Tatsugiri son el otro plan. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Pelipper sets rain for Archaludon and Dondozo and Tatsugiri are the other plan. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Dondozo\n\nTatsugiri\n\nGrimmsnarl\n\nArchaludon\n\nPelipper\n\nGarchomp`},
{id:"gaer-charizard-beedrill-26",nombre:"Charizard y Mega Beedrill",nombre_en:"Charizard and Mega Beedrill",codigo:"",autor:"gaergaeaf",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["sol"],dificultad:3,frase:"Charizard pone sol y Mega Beedrill, Leafeon y Hydreigon pegan muy rápido. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Charizard sets sun and Mega Beedrill, Leafeon and Hydreigon hit very fast. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Charizard\n\nBeedrill-Mega\n\nLeafeon\n\nEspeon\n\nIndeedee-F\n\nHydreigon`},
{id:"fizzy-charizard-mudsdale-26",nombre:"Charizard con Mudsdale y Mamoswine",nombre_en:"Charizard with Mudsdale and Mamoswine",codigo:"",autor:"Fizzy14",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["sol"],dificultad:2,frase:"Charizard pone sol y Mudsdale, Mamoswine y Mega Scovillain aguantan y pegan. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Charizard sets sun and Mudsdale, Mamoswine and Mega Scovillain take hits and hit back. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Charizard\n\nWhimsicott\n\nMudsdale\n\nMamoswine\n\nRotom-Wash\n\nScovillain-Mega`},
{id:"kbz-charizard-aegislash-26",nombre:"Charizard con Aegislash",nombre_en:"Charizard with Aegislash",codigo:"",autor:"kbz33",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["sol","espacio raro"],dificultad:2,frase:"Charizard pone sol y Farigiraf protege para Aegislash, Mudsdale e Hydreigon. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Charizard sets sun and Farigiraf protects for Aegislash, Mudsdale and Hydreigon. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Charizard\n\nAegislash\n\nLeafeon\n\nMudsdale\n\nFarigiraf\n\nHydreigon`},
{id:"forblaze-staraptor-hippowdon-26",nombre:"Mega Staraptor con Hippowdon",nombre_en:"Mega Staraptor with Hippowdon",codigo:"",autor:"Forblaze",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["arena"],dificultad:2,frase:"Hippowdon pone arena y Mega Staraptor, Mega Scovillain y Goodra pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Hippowdon sets sand and Mega Staraptor, Mega Scovillain and Goodra hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Whimsicott\n\nStaraptor-Mega\n\nHippowdon\n\nScovillain-Mega\n\nToxapex\n\nGoodra`},
{id:"celli-scizor-staraptor-26",nombre:"Scizor y Mega Staraptor",nombre_en:"Scizor and Mega Staraptor",codigo:"",autor:"Celli1904",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Scizor, Mega Staraptor y Ceruledge pegan rápido y Mega Latias apoya. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Scizor, Mega Staraptor and Ceruledge hit fast and Mega Latias supports. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Scizor\n\nMamoswine\n\nStaraptor-Mega\n\nGyarados\n\nCeruledge\n\nLatias-Mega`},
{id:"rreign-staraptor-pyroar-26",nombre:"Mega Staraptor y Mega Pyroar",nombre_en:"Mega Staraptor and Mega Pyroar",codigo:"",autor:"Rreignstar",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["ataque total"],dificultad:2,frase:"Mega Staraptor y Mega Pyroar atacan muy rápido y Krookodile remata. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Staraptor and Mega Pyroar attack very fast and Krookodile finishes. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Staraptor-Mega\n\nPyroar-Mega\n\nRillaboom\n\nRotom-Wash\n\nScizor\n\nKrookodile`},
{id:"pokenuel-gholdengo-salamence-26",nombre:"Gholdengo y Mega Salamence",nombre_en:"Gholdengo and Mega Salamence",codigo:"",autor:"pokenuel7",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Gholdengo y Mega Salamence pegan muy fuerte y Grumpig y Tinkaton apoyan. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Gholdengo and Mega Salamence hit very hard and Grumpig and Tinkaton support. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Gholdengo\n\nSalamence-Mega\n\nGrumpig\n\nWeavile\n\nTinkaton\n\nKommo-o`},
{id:"bierkasten-metagross-vanilluxe-26",nombre:"Mega Metagross con Vanilluxe",nombre_en:"Mega Metagross with Vanilluxe",codigo:"",autor:"bierkasten",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Vanilluxe pone nieve y Mega Metagross, Ceruledge y Palafin pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Vanilluxe sets snow and Mega Metagross, Ceruledge and Palafin hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Metagross-Mega\n\nVanilluxe\n\nCeruledge\n\nPalafin\n\nRillaboom\n\nAltaria-Mega`},
{id:"lssj-tyranitar-houndstone-26",nombre:"Mega Tyranitar con Houndstone",nombre_en:"Mega Tyranitar with Houndstone",codigo:"",autor:"LSSJace35",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["arena"],dificultad:2,frase:"Mega Tyranitar pone arena y Houndstone, Garchomp y Cobalion pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Tyranitar sets sand and Houndstone, Garchomp and Cobalion hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Tyranitar-Mega\n\nGarchomp\n\nCorviknight\n\nHoundstone\n\nZoroark\n\nCobalion`},
{id:"lollie-eelektross-regigigas-26",nombre:"Mega Eelektross con Regigigas",nombre_en:"Mega Eelektross with Regigigas",codigo:"",autor:"LollieVGC",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:3,frase:"Mega Eelektross y Regigigas pegan fortísimo con Wyrdeer y Whimsicott apoyando. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Eelektross and Regigigas hit extremely hard with Wyrdeer and Whimsicott supporting. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Eelektross-Mega\n\nWyrdeer\n\nWhimsicott\n\nRegigigas\n\nHippowdon\n\nFalinks-Mega`},
{id:"kotori-garchomp-vanilluxe-26",nombre:"Mega Garchomp Z con Vanilluxe",nombre_en:"Mega Garchomp Z with Vanilluxe",codigo:"",autor:"Kotori",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Vanilluxe pone nieve y Mega Garchomp Z, Annihilape y Vivillon pegan y duermen. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Vanilluxe sets snow and Mega Garchomp Z, Annihilape and Vivillon hit and sleep foes. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Garchomp-Mega-Z\n\nVanilluxe\n\nAnnihilape\n\nPersian\n\nVivillon\n\nManectric-Mega`},
{id:"scubbs-ampharos-cofagrigus-26",nombre:"Mega Ampharos con Cofagrigus",nombre_en:"Mega Ampharos with Cofagrigus",codigo:"",autor:"Scubbs",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["nieve","espacio raro"],dificultad:3,frase:"Abomasnow pone nieve y Mega Ampharos y Cofagrigus aguantan y pegan en Espacio Raro. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Abomasnow sets snow and Mega Ampharos and Cofagrigus take hits and hit in Trick Room. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Ampharos-Mega\n\nIncineroar\n\nCofagrigus\n\nAbomasnow\n\nRaichu\n\nZoroark`},
{id:"vishnu-aurorus-heatran-26",nombre:"Aurorus y Mega Heatran",nombre_en:"Aurorus and Mega Heatran",codigo:"",autor:"vishnu21",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Aurorus pone nieve y Mega Heatran, Sinistcha y Mega Scrafty pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Aurorus sets snow and Mega Heatran, Sinistcha and Mega Scrafty hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Aurorus\n\nHeatran-Mega\n\nRotom-Frost\n\nSinistcha\n\nScrafty-Mega\n\nGrumpig`},
{id:"xenon-pidgeot-porygonz-26",nombre:"Mega Pidgeot con Porygon-Z",nombre_en:"Mega Pidgeot with Porygon-Z",codigo:"",autor:"XenonV",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["ataque total"],dificultad:2,frase:"Mega Pidgeot, Porygon-Z y Chandelure pegan por el lado especial muy rápido. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Pidgeot, Porygon-Z and Chandelure hit on the special side very fast. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Pidgeot-Mega\n\nRaichu\n\nPorygon-Z\n\nFlygon\n\nChandelure\n\nRillaboom`},
{id:"jajabe-tinkaton-altaria-26",nombre:"Tinkaton y Mega Altaria",nombre_en:"Tinkaton and Mega Altaria",codigo:"",autor:"JaJabe",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Farigiraf protege y Tinkaton, Mega Altaria y Conkeldurr pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Farigiraf protects and Tinkaton, Mega Altaria and Conkeldurr hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Tinkaton\n\nRaichu\n\nAltaria-Mega\n\nConkeldurr\n\nTauros-Paldea-Blaze\n\nFarigiraf`},
{id:"skull-indeedee-kommoo-26",nombre:"Indeedee con Kommo-o y Mega Gengar",nombre_en:"Indeedee with Kommo-o and Mega Gengar",codigo:"",autor:"Skullm1x1",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["campo psíquico"],dificultad:2,frase:"Indeedee pone campo psíquico y Kommo-o, Archaludon y Mega Gengar pegan tranquilos. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Indeedee sets Psychic Terrain and Kommo-o, Archaludon and Mega Gengar hit safely. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Indeedee-F\n\nKommo-o\n\nDragonite\n\nArchaludon\n\nPalafin\n\nGengar-Mega`},
{id:"mrada-gengar-snorlax-26",nombre:"Mega Gengar con Snorlax",nombre_en:"Mega Gengar with Snorlax",codigo:"",autor:"M_rada",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Mega Gengar atrapa rivales y Snorlax, Dragonite y Scrafty pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Gengar traps foes and Snorlax, Dragonite and Scrafty hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Gengar-Mega\n\nSnorlax\n\nIncineroar\n\nScrafty\n\nDragonite\n\nRillaboom`},
{id:"iams-delphox-dragonite-26",nombre:"Mega Delphox y Mega Dragonite",nombre_en:"Mega Delphox and Mega Dragonite",codigo:"",autor:"IamS",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["ataque total"],dificultad:2,frase:"Mega Delphox, Mega Dragonite y Regieleki atacan muy rápido y Kingambit remata. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Delphox, Mega Dragonite and Regieleki attack very fast and Kingambit finishes. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Delphox-Mega\n\nDragonite-Mega\n\nPrimarina\n\nRegieleki\n\nSneasler\n\nKingambit`},
{id:"chairman-gengar-feraligatr-26",nombre:"Mega Gengar y Mega Feraligatr",nombre_en:"Mega Gengar and Mega Feraligatr",codigo:"",autor:"Chairman R",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Mega Gengar atrapa rivales y Mega Feraligatr y Florges pegan muy fuerte. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Gengar traps foes and Mega Feraligatr and Florges hit very hard. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Rillaboom\n\nPersian\n\nGengar-Mega\n\nFeraligatr-Mega\n\nFlorges\n\nScrafty`},
{id:"christyler-raichu-gengar-26",nombre:"Raichu y Mega Gengar",nombre_en:"Raichu and Mega Gengar",codigo:"",autor:"Christylerrod",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Raichu y Mega Gengar pegan rápido y Kommo-o y Primarina aguantan detrás. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Raichu and Mega Gengar hit fast and Kommo-o and Primarina hold on behind. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Raichu\n\nPrimarina\n\nGengar-Mega\n\nIncineroar\n\nRillaboom\n\nKommo-o`},
{id:"shaikh-vivillon-absol-26",nombre:"Vivillon y Mega Absol Z",nombre_en:"Vivillon and Mega Absol Z",codigo:"",autor:"shaikhvgc786",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["campo psíquico"],dificultad:3,frase:"Vivillon duerme rivales e Indeedee pone campo psíquico para Mega Absol Z y Mega Gardevoir. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Vivillon puts foes to sleep and Indeedee sets Psychic Terrain for Mega Absol Z and Mega Gardevoir. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Vivillon\n\nAbsol-Mega-Z\n\nIndeedee-F\n\nGardevoir-Mega\n\nHawlucha-Mega\n\nSnorlax`},
{id:"zephyr-tyranitar-gardevoir-26",nombre:"Mega Tyranitar y Mega Gardevoir",nombre_en:"Mega Tyranitar and Mega Gardevoir",codigo:"",autor:"Zephyr",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["arena","campo psíquico"],dificultad:2,frase:"Mega Tyranitar pone arena para Excadrill e Indeedee protege a Mega Gardevoir. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Tyranitar sets sand for Excadrill and Indeedee protects Mega Gardevoir. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Tyranitar-Mega\n\nExcadrill\n\nIndeedee-F\n\nSneasler\n\nGardevoir-Mega\n\nDragapult`},
{id:"hawkeye-indeedee-gardevoir-26",nombre:"Indeedee y Mega Gardevoir",nombre_en:"Indeedee and Mega Gardevoir",codigo:"",autor:"40Hawkeye",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["campo psíquico"],dificultad:2,frase:"Indeedee pone campo psíquico y Mega Gardevoir, Mega Gengar y Regidrago pegan tranquilos. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Indeedee sets Psychic Terrain and Mega Gardevoir, Mega Gengar and Regidrago hit safely. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Indeedee-F\n\nGardevoir-Mega\n\nTalonflame\n\nGengar-Mega\n\nRegidrago\n\nSneasler`},
{id:"robert-farigiraf-camerupt-26",nombre:"Farigiraf y Mega Camerupt",nombre_en:"Farigiraf and Mega Camerupt",codigo:"",autor:"Robert B",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Farigiraf protege y Mega Camerupt, Kangaskhan y Hydrapple pegan en Espacio Raro. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Farigiraf protects and Mega Camerupt, Kangaskhan and Hydrapple hit in Trick Room. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Farigiraf\n\nCamerupt-Mega\n\nScrafty\n\nKangaskhan\n\nHydrapple\n\nScizor`},
{id:"devin-farigiraf-drampa-26",nombre:"Farigiraf y Drampa en Espacio Raro",nombre_en:"Farigiraf and Drampa in Trick Room",codigo:"",autor:"DevinT",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Farigiraf y Aromatisse preparan Espacio Raro para Drampa y Mega Camerupt. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Farigiraf and Aromatisse set up Trick Room for Drampa and Mega Camerupt. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Farigiraf\n\nDrampa\n\nScrafty-Mega\n\nAromatisse\n\nCamerupt-Mega\n\nReuniclus`},
{id:"aggoat-floette-kingambit-26",nombre:"Floette Eterna con Kingambit",nombre_en:"Eternal Floette with Kingambit",codigo:"",autor:"AGGOAT",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"meta",estilos:["equilibrado"],dificultad:2,frase:"Floette Eterna y Basculegion pegan fuerte y Kingambit cierra la partida. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Eternal Floette and Basculegion hit hard and Kingambit closes the game. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Floette-Eternal\n\nIncineroar\n\nRillaboom\n\nBasculegion\n\nKingambit\n\nSneasler`},
{id:"akash-sneasler-froslass-26",nombre:"Sneasler y Mega Froslass",nombre_en:"Sneasler and Mega Froslass",codigo:"",autor:"Akash",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Mega Froslass pone nieve y Sneasler, Meowscarada y Araquanid pegan muy rápido. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Froslass sets snow and Sneasler, Meowscarada and Araquanid hit very fast. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Sneasler\n\nFroslass-Mega\n\nRhyperior\n\nMeowscarada\n\nScovillain-Mega\n\nAraquanid`},
{id:"gaurav-froslass-meowscarada-26",nombre:"Mega Froslass con Meowscarada",nombre_en:"Mega Froslass with Meowscarada",codigo:"",autor:"GAURAV",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["nieve"],dificultad:2,frase:"Mega Froslass pone nieve y Meowscarada, Virizion y Flygon pegan muy rápido. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Mega Froslass sets snow and Meowscarada, Virizion and Flygon hit very fast. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Froslass-Mega\n\nMeowscarada\n\nSneasler\n\nRotom-Heat\n\nVirizion\n\nFlygon`},
{id:"seanothan-sableye-meganium-26",nombre:"Sableye y Mega Meganium",nombre_en:"Sableye and Mega Meganium",codigo:"",autor:"Seanothan",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["espacio raro"],dificultad:2,frase:"Sableye y Hatterene preparan el campo para Mega Meganium y Mega Golisopod. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Sableye and Hatterene set up the field for Mega Meganium and Mega Golisopod. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Sableye\n\nArcanine\n\nMeganium-Mega\n\nHatterene\n\nRillaboom\n\nGolisopod-Mega`},
{id:"treecko-swampert-golisopod-26",nombre:"Mega Swampert y Mega Golisopod con lluvia",nombre_en:"Mega Swampert and Mega Golisopod in rain",codigo:"",autor:"Treecko25",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["lluvia"],dificultad:2,frase:"Pelipper pone lluvia para Mega Swampert, Mega Golisopod y Archaludon. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Pelipper sets rain for Mega Swampert, Mega Golisopod and Archaludon. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Swampert-Mega\n\nGolisopod-Mega\n\nPelipper\n\nArchaludon\n\nFarigiraf\n\nRillaboom`},
{id:"decvgc-goodra-scovillain-26",nombre:"Goodra y Mega Scovillain",nombre_en:"Goodra and Mega Scovillain",codigo:"",autor:"DecVGC",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Goodra y Mega Scovillain aguantan y pegan, con Klefki y Primarina apoyando. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Goodra and Mega Scovillain take hits and hit back, with Klefki and Primarina supporting. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Goodra\n\nScovillain-Mega\n\nKlefki\n\nRillaboom\n\nPrimarina\n\nScrafty`},
{id:"ursavo-decidueye-latias-26",nombre:"Decidueye y Mega Latias",nombre_en:"Decidueye and Mega Latias",codigo:"",autor:"UrsavoGN",fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos:["equilibrado"],dificultad:2,frase:"Decidueye y Kingambit pegan de cerca y Mega Latias y Basculegion por el lado especial. Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:"Decidueye and Kingambit hit up close and Mega Latias and Basculegion on the special side. Missing: ID, abilities, items, moves and points.",salida:[],detras:[],equipo:`Decidueye\n\nIncineroar\n\nKingambit\n\nRaichu\n\nBasculegion\n\nLatias-Mega`}
);
window.EQUIPOS.forEach(function(e){ e.equipo=(e.equipo||"").split("Basculegion-M").join("Basculegion").split("Indeedee-M").join("Indeedee"); });
/* Tanda 7 · 2026-12-18 · Suckerpunch réplicas M-D con ID. Falta en todos: habilidades, objetos, movimientos y puntos. */
window.EQUIPOS=window.EQUIPOS.filter(e=>!/(^|\n)Lapras(\n|$)/.test(e.equipo||""));
const T7=(id,nombre,codigo,autor,fecha,estilos,frase,frase_en,mons)=>({id,nombre,nombre_en:nombre.replace("Equipo de","Team by"),codigo,autor,fuente:"Suckerpunch réplicas M-D",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha,regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T7("whitezero-malamar-26","Equipo de Whitezero2000 con Mega Malamar","AMD4FBAK7Y","Whitezero2000","2026-12-06",["sol","truco especial"],"Mega Malamar y Regigigas hacen el truco raro con sol de Charizard.","Mega Malamar and Regigigas do the odd trick with Charizard sun.","Charizard-Mega-Y|Malamar-Mega|Grafaiai|Regigigas|Whimsicott|Regidrago"),
T7("dodoriosiriru-venusaur-26","Equipo de dodoriosiriru con Mega Venusaur","KS9H612GMJ","dodoriosiriru","2026-12-06",["defensivo","equilibrado"],"Mega Venusaur aguanta y Azumarill y Gholdengo pegan por detrás.","Mega Venusaur holds on while Azumarill and Gholdengo hit from behind.","Venusaur-Mega|Arcanine-Hisui|Azumarill|Gholdengo|Grimmsnarl|Regidrago"),
T7("byte-golisopod-26","Equipo de byte_v24 de lluvia con Mega Golisopod","U2SD2AW29A","byte_v24","2026-12-06",["lluvia","ataque total"],"Pelipper pone lluvia y Mega Golisopod y Archaludon atacan.","Pelipper sets rain and Mega Golisopod and Archaludon attack.","Golisopod-Mega|Raichu-Mega-X|Basculegion|Pelipper|Sinistcha|Archaludon"),
T7("dorian-meganium-26","Equipo de doriangray_jpg con Mega Meganium","DN3DJR2YUF","doriangray_jpg","2026-12-06",["equilibrado","defensivo"],"Mega Meganium y Heatran aguantan y Garchomp cierra.","Mega Meganium and Heatran hold on and Garchomp closes.","Meganium-Mega|Heatran|Whimsicott|Mimikyu|Garchomp|Regidrago"),
T7("scraftita-blaziken-26","Equipo de Scraftita con Mega Blaziken","7RK144RWYP","Scraftita","2026-12-06",["ataque total","equilibrado"],"Mega Blaziken y Latios pegan rápido con ayuda de Farigiraf.","Mega Blaziken and Latios hit fast with Farigiraf helping.","Blaziken-Mega|Primarina|Rillaboom|Farigiraf|Kingambit|Latios"),
T7("hmaz-gardevoir-26","Equipo de Hmaz77_ con Mega Gardevoir","HUMB0Q26C6","Hmaz77_","2026-12-06",["campo psíquico","equilibrado"],"Indeedee pone campo psíquico y Mega Gardevoir pega fuerte.","Indeedee sets Psychic Terrain and Mega Gardevoir hits hard.","Gardevoir-Mega|Heatran|Basculegion|Indeedee-F|Whimsicott|Regidrago"),
T7("pokereplays-camerupt-26","Equipo de PokeReplaysVGC con Mega Camerupt","GPGHU2C4GY","PokeReplaysVGC","2026-12-06",["espacio raro","equilibrado"],"Farigiraf ayuda a Mega Camerupt lento a pegar.","Farigiraf helps slow Mega Camerupt hit.","Camerupt-Mega|Raichu-Mega-Y|Incineroar|Primarina|Rillaboom|Farigiraf"),
T7("mrsidi-heatran-26","Equipo de MrSidi5 con Mega Heatran y Mega Salamence","DKJ6RSYT9V","MrSidi5","2026-12-06",["nieve","ataque total"],"Dos megas y nieve para atacar sin parar.","Two Megas and snow to keep attacking.","Heatran-Mega|Salamence-Mega|Basculegion|Rillaboom|Sneasler|Ninetales-Alola"),
T7("yuya-froslass-26","Equipo de 0602Yuya de nieve con Mega Froslass","16461RYY9M","0602Yuya","2026-12-05",["nieve","equilibrado"],"Mega Froslass pone nieve y Regice y Garchomp pegan.","Mega Froslass sets snow and Regice and Garchomp hit.","Froslass-Mega|Heatran|Basculegion|Primarina|Regice|Garchomp"),
T7("idkvgc-froslass-26","Equipo de IdkVgc19 de nieve","V71K34CX95","IdkVgc19","2026-12-05",["nieve","ataque total"],"Nieve, Pawmot rápido y Sneasler para cerrar.","Snow, fast Pawmot and Sneasler to close.","Froslass-Mega|Heatran|Basculegion|Pawmot|Regice|Sneasler"),
T7("korudan-metagross-26","Equipo de Korudan_ con Mega Metagross","WXWEHA9B1V","Korudan_","2026-12-05",["campo psíquico","espacio raro"],"Campo psíquico y Hatterene para un equipo lento y fuerte.","Psychic Terrain and Hatterene for a slow, strong team.","Metagross-Mega|Armarouge|Basculegion-F|Rillaboom|Indeedee-F|Hatterene"),
T7("krlos-raichu-26","Equipo de krlos_cb con Mega Raichu Y","73MWULSXDR","krlos_cb","2026-12-05",["ataque total","equilibrado"],"Mega Raichu Y y Mega Salamence pegan con Farigiraf detrás.","Mega Raichu Y and Mega Salamence hit with Farigiraf behind.","Raichu-Mega-Y|Salamence-Mega|Heatran|Primarina|Rillaboom|Farigiraf"),
T7("chael-gengar-26","Equipo de ChaelVGC con Mega Gengar y Mega Hawlucha","72FVSJ31E8","ChaelVGC","2026-12-05",["nieve","truco especial"],"Mega Gengar, Mega Hawlucha y Snorlax hacen un equipo raro.","Mega Gengar, Mega Hawlucha and Snorlax make an odd team.","Gengar-Mega|Hawlucha-Mega|Incineroar|Rillaboom|Snorlax|Ninetales-Alola"),
T7("trnrrod-floette-26","Equipo de TrnrRodVGC de arena con Floette Eterna","4EQ9V4FDBF","TrnrRodVGC","2026-12-05",["arena","ataque total"],"Mega Tyranitar pone arena y Excadrill corre.","Mega Tyranitar sets sand and Excadrill runs.","Floette-Eternal|Tyranitar-Mega|Rillaboom|Excadrill|Cobalion|Latias"),
T7("huyubare-froslass-26","Equipo de Huyubare_Poke de nieve","T6BN55H2M4","Huyubare_Poke","2026-12-05",["nieve","equilibrado"],"Nieve con Primarina, Sneasler y Garchomp.","Snow with Primarina, Sneasler and Garchomp.","Froslass-Mega|Heatran|Primarina|Rillaboom|Sneasler|Garchomp")
);
window.EQUIPOS.unshift(
T7("genius-charizard-26","Equipo de GeniusVGC con Mega Charizard Y","K9ECFVV8G4","GeniusVGC","2026-12-05",["sol","campo psíquico"],"Sol y campo psíquico con dos megas.","Sun and Psychic Terrain with two Megas.","Charizard-Mega-Y|Metagross-Mega|Sneasler|Indeedee-F|Whimsicott|Regidrago"),
T7("vsimont-beedrill-26","Equipo de VSimont95 con Mega Beedrill","V8CQ9QM69N","VSimont95","2026-12-05",["viento afín","ataque total"],"Whimsicott da velocidad y Mega Beedrill pega.","Whimsicott gives speed and Mega Beedrill hits.","Beedrill-Mega|Heatran-Mega|Rillaboom|Whimsicott|Farigiraf|Regidrago"),
T7("lix-froslass-26","Equipo de lix12_poke de nieve","CHS89DQ6B9","lix12_poke","2026-12-05",["nieve","ataque total"],"Nieve con Regieleki, Sneasler y Kingambit.","Snow with Regieleki, Sneasler and Kingambit.","Froslass-Mega|Heatran|Rillaboom|Regieleki|Sneasler|Kingambit"),
T7("paperrr-metagross-26","Equipo de paperrr748 con Mega Metagross","YMKQ1HSSTW","paperrr748","2026-12-05",["viento afín","ataque total"],"Mega Metagross rápido con Whimsicott y Regieleki.","Fast Mega Metagross with Whimsicott and Regieleki.","Metagross-Mega|Rillaboom|Regieleki|Sneasler|Whimsicott|Regidrago"),
T7("mino-froslass-26","Equipo de minoPoke813 de nieve","R7M553CRNB","minoPoke813","2026-12-05",["nieve","viento afín"],"Nieve y Mega Raichu Y con Sneasler.","Snow and Mega Raichu Y with Sneasler.","Froslass-Mega|Raichu-Mega-Y|Heatran|Rillaboom|Sneasler|Whimsicott"),
T7("hammock-dondozo-26","Equipo de hammockpokemon con Dondozo y Tatsugiri","UAJKJGCS4H","hammockpokemon","2026-12-05",["truco especial","equilibrado"],"Dondozo con Tatsugiri dentro es el truco del equipo.","Dondozo with Tatsugiri inside is the team trick.","Gengar-Mega|Incineroar|Dondozo|Tatsugiri|Whimsicott|Regidrago"),
T7("yamasho-camerupt-26","Equipo de yamasho_poke con Mega Camerupt","NXF8GLCWVA","yamasho_poke","2026-12-05",["espacio raro","ataque total"],"Mega Camerupt lento con Zangoose y Farigiraf.","Slow Mega Camerupt with Zangoose and Farigiraf.","Camerupt-Mega|Primarina|Rillaboom|Regieleki|Zangoose|Farigiraf"),
T7("bale-camerupt-26","Equipo de bale_tottenham con Mega Camerupt","X1QMV5HRMV","bale_tottenham","2026-12-05",["espacio raro","equilibrado"],"Mega Camerupt y Dragapult con Farigiraf.","Mega Camerupt and Dragapult with Farigiraf.","Camerupt-Mega|Primarina|Rillaboom|Sneasler|Farigiraf|Dragapult"),
T7("micr0-froslass-26","Equipo de micr0_macra de nieve con Glaceon","2UYJJ3P3LY","micr0_macra","2026-12-05",["nieve","equilibrado"],"Glaceon aprovecha la nieve de Mega Froslass.","Glaceon uses Mega Froslass snow.","Froslass-Mega|Incineroar|Primarina|Rillaboom|Glaceon|Sneasler"),
T7("mel-camerupt-26","Equipo de mel_555_dw con Mega Camerupt y Mega Staraptor","VGT9RQPPB8","mel_555_dw","2026-12-05",["espacio raro","truco especial"],"Dos megas lentas y Zangoose para sorprender.","Two slow Megas and Zangoose to surprise.","Camerupt-Mega|Staraptor-Mega|Basculegion|Zangoose|Farigiraf|Regidrago"),
T7("kuro-froslass-26","Equipo de Kuro_lilligant de nieve y lluvia","B93PG2PVFW","Kuro_lilligant","2026-12-05",["nieve","lluvia"],"Pelipper y Mega Froslass cambian el tiempo.","Pelipper and Mega Froslass change the weather.","Froslass-Mega|Raichu-Mega-X|Pelipper|Regieleki|Sneasler|Archaludon"),
T7("viora-floette-26","Equipo de vi0ra_Pokemon con Floette Eterna","06431K9YFP","vi0ra_Pokemon","2026-12-05",["equilibrado","ataque total"],"Floette Eterna y Mega Salamence pegan con Incineroar.","Eternal Floette and Mega Salamence hit with Incineroar.","Floette-Eternal|Salamence-Mega|Incineroar|Basculegion|Rillaboom|Sneasler"),
T7("tomato-froslass-26","Equipo de tomato_onion01 de nieve","0CGYCDW60Y","tomato_onion01","2026-12-05",["nieve","viento afín"],"Nieve, Whimsicott y Garchomp para cerrar.","Snow, Whimsicott and Garchomp to close.","Froslass-Mega|Heatran|Rillaboom|Sneasler|Whimsicott|Garchomp"),
T7("mrbozz-salamence-26","Equipo de MrbozzSSB con Mega Salamence y Mega Venusaur","DAH6VW29DT","MrbozzSSB","2026-12-05",["defensivo","equilibrado"],"Mega Venusaur aguanta y Mega Salamence pega.","Mega Venusaur holds on and Mega Salamence hits.","Salamence-Mega|Venusaur-Mega|Incineroar|Primarina|Farigiraf|Kingambit"),
T7("biggie-froslass-26","Equipo de BiggieCSSBU de nieve","PUCQRPHFW4","BiggieCSSBU","2026-12-05",["nieve","viento afín"],"Talonflame da velocidad y Gholdengo pega en nieve.","Talonflame gives speed and Gholdengo hits in snow.","Froslass-Mega|Incineroar|Talonflame|Rillaboom|Gholdengo|Regidrago")
);
/* Tanda 8 · 2026-12-18 · Ganadores Suckerpunch eventos M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T8=(id,autor,torneo,fecha,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo ganador de "+autor,nombre_en:"Winning team by "+autor,codigo:"",autor,fuente:torneo+" (Suckerpunch eventos)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha,regulacion:"M-D",tipo:"meta",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T8("jaredb-ganador-26","Jared B","Texas Weekly #11","2026-12-13",["sol","campo psíquico"],"Charizard y Metagross con campo psíquico de Indeedee.","Charizard and Metagross with Indeedee Psychic Terrain.","Charizard|Metagross|Regidrago|Sneasler|Whimsicott|Indeedee-F"),
T8("kotori-ganador-26","Kotori","Torneo VGC en Japón","2026-12-12",["lluvia","truco especial"],"Politoed pone lluvia para Swampert y Vivillon sorprende.","Politoed sets rain for Swampert and Vivillon surprises.","Gengar|Rillaboom|Politoed|Swampert|Incineroar|Vivillon"),
T8("unknown-salamence-26","Unknown User","Liga VGC M-D","2026-12-11",["arena","equilibrado"],"Tyranitar pone arena y Excadrill corre con Salamence.","Tyranitar sets sand and Excadrill runs with Salamence.","Salamence|Tyranitar|Excadrill|Heatran|Milotic|Pawmot"),
T8("lufa-salamence-26","T-ATR Lufa","Torneo VGC M-D","2026-12-11",["equilibrado","ataque total"],"Salamence y Primarina pegan con Raichu rápido.","Salamence and Primarina hit with fast Raichu.","Salamence|Rillaboom|Heatran|Raichu|Incineroar|Primarina"),
T8("dochudson-dondozo-26","Doc Hudson","Torneo VGC M-D","2026-12-11",["truco especial","nieve"],"Dondozo con Tatsugiri y Froslass de nieve.","Dondozo with Tatsugiri and snow Froslass.","Tatsugiri|Dondozo|Rillaboom|Sneasler|Kingambit|Froslass"),
T8("pokereplay-camerupt-26","PokeReplay","Torneo VGC M-D","2026-12-10",["espacio raro","equilibrado"],"Farigiraf ayuda a Camerupt lento.","Farigiraf helps slow Camerupt.","Farigiraf|Primarina|Incineroar|Rillaboom|Raichu|Camerupt"),
T8("shishio-raichu-26","Shishio_Ax","Torneo VGC M-D","2026-12-10",["ataque total","equilibrado"],"Raichu y Salamence pegan rápido.","Raichu and Salamence hit fast.","Raichu|Salamence|Rillaboom|Heatran|Sneasler|Basculegion"),
T8("evan-floette-26","Evan Dos santos","Torneo VGC M-D","2026-12-10",["espacio raro","equilibrado"],"Floette Eterna y Camerupt con Farigiraf.","Eternal Floette and Camerupt with Farigiraf.","Rillaboom|Regieleki|Basculegion|Farigiraf|Camerupt|Floette-Eternal"),
T8("storm-gardevoir-26","Storm2184","Torneo VGC M-D","2026-12-09",["campo psíquico","lluvia"],"Campo psíquico y lluvia para Archaludon.","Psychic Terrain and rain for Archaludon.","Gardevoir|Indeedee-F|Archaludon|Pelipper|Regidrago|Talonflame"),
T8("vinz-charizard-26","Vinz99","Torneo VGC M-D","2026-12-09",["sol","equilibrado"],"Charizard y Venusaur al sol con Garchomp.","Charizard and Venusaur in sun with Garchomp.","Charizard|Venusaur|Garchomp|Basculegion|Farigiraf|Whimsicott"),
T8("averagememer-regidrago-26","averagememer57","Torneo VGC M-D","2026-12-09",["campo psíquico","viento afín"],"Gardevoir con campo psíquico y Regidrago.","Gardevoir with Psychic Terrain and Regidrago.","Regidrago|Whimsicott|Staraptor|Indeedee-F|Gardevoir|Heatran"),
T8("gabeeel-froslass-26","Gabeeel","Torneo VGC M-D","2026-12-08",["nieve","equilibrado"],"Froslass pone nieve y Staraptor pega.","Froslass sets snow and Staraptor hits.","Froslass|Heatran|Rillaboom|Basculegion|Staraptor|Kingambit"),
T8("lojica-gengar-26","Lojica1","Torneo VGC M-D","2026-12-08",["nieve","ataque total"],"Gengar y Sneasler en nieve.","Gengar and Sneasler in snow.","Gengar|Regidrago|Heatran|Ninetales-Alola|Rillaboom|Sneasler"),
T8("buizom-raichu-26","Buizom","Torneo VGC M-D","2026-12-08",["ataque total","equilibrado"],"Raichu, Gholdengo y Staraptor pegan rápido.","Raichu, Gholdengo and Staraptor hit fast.","Raichu|Arcanine-Hisui|Gholdengo|Staraptor|Rillaboom|Primarina")
);
window.EQUIPOS.unshift(
T8("jwy-camerupt-26","jwy","Torneo VGC M-D","2026-12-07",["espacio raro","equilibrado"],"Sylveon y Camerupt con Farigiraf.","Sylveon and Camerupt with Farigiraf.","Farigiraf|Incineroar|Rillaboom|Sylveon|Regieleki|Camerupt"),
T8("fatherof7-golisopod-26","FatherOf7","Torneo VGC M-D","2026-12-07",["equilibrado","ataque total"],"Golisopod y Sneasler pegan con Farigiraf.","Golisopod and Sneasler hit with Farigiraf.","Sneasler|Raichu|Golisopod|Arcanine|Farigiraf|Primarina"),
T8("utente-raichu-26","UtenteVGC","Torneo VGC M-D","2026-12-07",["equilibrado","ataque total"],"Raichu y Staraptor con Primarina.","Raichu and Staraptor with Primarina.","Raichu|Staraptor|Rillaboom|Primarina|Farigiraf|Heatran"),
T8("my7rix-floette-26","My_7riX_22","Torneo VGC M-D","2026-12-06",["lluvia","truco especial"],"Sableye y Overqwil en lluvia con Archaludon.","Sableye and Overqwil in rain with Archaludon.","Floette-Eternal|Sableye|Overqwil|Pelipper|Archaludon|Basculegion-F"),
T8("pedro-indeedee-26","PedroSlz","Torneo VGC M-D","2026-12-06",["campo psíquico","espacio raro"],"Armarouge con campo psíquico y Mamoswine.","Armarouge with Psychic Terrain and Mamoswine.","Indeedee-F|Milotic|Raichu|Armarouge|Aerodactyl|Mamoswine"),
T8("xuanivgc-froslass-26","xuanivgc","Torneo VGC M-D","2026-12-06",["nieve","equilibrado"],"Froslass pone nieve y Garchomp pega.","Froslass sets snow and Garchomp hits.","Heatran|Primarina|Regieleki|Rillaboom|Garchomp|Froslass"),
T8("farigiboy-venusaur-26","FarigiBoy","Torneo VGC M-D","2026-12-05",["sol","defensivo"],"Venusaur y Charizard al sol con Toxapex.","Venusaur and Charizard in sun with Toxapex.","Garchomp|Venusaur|Incineroar|Charizard|Toxapex|Sylveon"),
T8("frogo-froslass-26","frogo","Torneo VGC M-D","2026-12-05",["nieve","defensivo"],"Nieve con Toxapex aguantando.","Snow with Toxapex holding on.","Froslass|Rillaboom|Heatran|Sneasler|Garchomp|Toxapex"),
T8("comedier-regirock-26","Comedier","Torneo VGC M-D","2026-12-04",["defensivo","equilibrado"],"Regirock aguanta y Floette Eterna pega.","Regirock holds on and Eternal Floette hits.","Regirock|Rillaboom|Floette-Eternal|Incineroar|Basculegion|Raichu"),
T8("westyliam-floette-26","WestyLiam","Torneo VGC M-D","2026-12-04",["equilibrado","ataque total"],"Floette Eterna, Garchomp y Kingambit pegan.","Eternal Floette, Garchomp and Kingambit hit.","Incineroar|Kingambit|Sneasler|Floette-Eternal|Garchomp|Rillaboom"),
T8("cueshi-latias-26","CueshiSsj","Torneo VGC M-D","2026-12-03",["equilibrado","ataque total"],"Latias y Terrakion con Floette Eterna.","Latias and Terrakion with Eternal Floette.","Latias|Rillaboom|Incineroar|Floette-Eternal|Gholdengo|Terrakion"),
T8("angelo-latias-26","Angelo6710","Torneo VGC M-D","2026-12-03",["equilibrado","ataque total"],"Latias y Regidrago con Kingambit.","Latias and Regidrago with Kingambit.","Latias|Heatran|Rillaboom|Sneasler|Kingambit|Regidrago"),
T8("matias-regidrago-26","Matias Hernandez","Torneo VGC M-D","2026-12-02",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Regidrago|Gholdengo|Whimsicott|Sneasler|Charizard|Incineroar")
);
/* Corrección: Lapras no está en Champions; quitar ese equipo erróneo y repetidos por ID o por los seis Pokémon. */
window.EQUIPOS=window.EQUIPOS.filter(e=>!/\bLapras\b/.test(e.equipo||""));
(()=>{const vistos=new Set(),seis=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim();if(c&&vistos.has(c))return false;const s=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(s.split("|").length===6&&seis.has(s))return false;if(c)vistos.add(c);if(s.split("|").length===6)seis.add(s);return true;});})();
/* Tanda 9 · 2026-12-18 · ChampDex réplicas M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T9=(id,autor,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo:"",autor,fuente:"ChampDex réplicas M-D",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T9("kotori-delphox-26","Kotori",["ataque total","equilibrado"],"Mega Delphox y Mega Raichu Y pegan rápido.","Mega Delphox and Mega Raichu Y hit fast.","Raichu-Mega-Y|Dragonite|Basculegion|Sneasler|Rillaboom|Delphox-Mega"),
T9("meganvglc-glimmora-26","MeganVGC",["viento afín","ataque total"],"Mega Glimmora y Mega Staraptor con Whimsicott.","Mega Glimmora and Mega Staraptor with Whimsicott.","Glimmora-Mega|Staraptor-Mega|Hydreigon|Gholdengo|Whimsicott|Primarina"),
T9("jaydendt-charizard-26","Jaydendt",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Whimsicott|Regidrago|Sneasler|Rillaboom|Gholdengo|Charizard-Mega-Y"),
T9("gkmplx-dondozo-26","Gkmplx_Leo",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Floette Eterna.","Dondozo with Tatsugiri and Eternal Floette.","Floette-Eternal|Rillaboom|Incineroar|Dondozo|Tatsugiri|Sneasler"),
T9("kotori-gengar-26","Kotori",["nieve","ataque total"],"Mega Gengar en nieve con Mega Garchomp Z.","Mega Gengar in snow with Mega Garchomp Z.","Gengar-Mega|Rillaboom|Basculegion|Sneasler|Heatran|Garchomp-Mega-Z"),
T9("frogo-lluvia-26","frogo",["lluvia","ataque total"],"Pelipper pone lluvia para Mega Golisopod.","Pelipper sets rain for Mega Golisopod.","Basculegion|Pelipper|Archaludon|Golisopod-Mega|Raichu-Mega-Y|Grimmsnarl"),
T9("begonia-meganium-26","Begonia17",["defensivo","equilibrado"],"Mega Meganium aguanta y Latios pega.","Mega Meganium holds on and Latios hits.","Meganium-Mega|Latios|Raichu-Mega-Y|Heatran|Aerodactyl|Basculegion"),
T9("lucky-salamence-26","Lucky",["equilibrado","ataque total"],"Mega Salamence y Mega Raichu Y pegan.","Mega Salamence and Mega Raichu Y hit.","Raichu-Mega-Y|Sneasler|Salamence-Mega|Primarina|Rillaboom|Heatran"),
T9("dao-abomasnow-26","Dao H",["nieve","espacio raro"],"Mega Abomasnow pone nieve y Farigiraf ayuda.","Mega Abomasnow sets snow and Farigiraf helps.","Abomasnow-Mega|Heatran-Mega|Primarina|Farigiraf|Salamence-Mega|Sneasler"),
T9("xaker-regidrago-26","Xaker100h",["espacio raro","equilibrado"],"Regidrago y Mega Heatran con Farigiraf.","Regidrago and Mega Heatran with Farigiraf.","Regidrago|Sneasler|Farigiraf|Heatran-Mega|Rillaboom|Primarina"),
T9("kotori-flamigo-26","Kotori",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Flamigo raro.","Dondozo with Tatsugiri and odd Flamigo.","Gengar-Mega|Rillaboom|Incineroar|Dondozo|Tatsugiri|Flamigo"),
T9("munch-annihilape-26","MuncH",["nieve","truco especial"],"Annihilape y Snorlax en nieve.","Annihilape and Snorlax in snow.","Annihilape|Froslass-Mega|Snorlax|Rillaboom|Salamence-Mega|Regieleki"),
T9("kmmuller-heatran-26","KMMULLER2020",["nieve","ataque total"],"Mega Heatran y Mega Salamence en nieve.","Mega Heatran and Mega Salamence in snow.","Heatran-Mega|Ninetales-Alola|Rillaboom|Basculegion|Salamence-Mega|Sneasler"),
T9("magnet-swampert-26","Mordern_Magnet",["lluvia","truco especial"],"Mega Swampert en lluvia con Maushold.","Mega Swampert in rain with Maushold.","Pelipper|Swampert-Mega|Maushold|Basculegion-F|Raichu-Mega-Y|Tsareena"),
T9("kamikaze-golisopod-26","KamikazekidGC",["lluvia","equilibrado"],"Mega Golisopod en lluvia con Terrakion.","Mega Golisopod in rain with Terrakion.","Golisopod-Mega|Archaludon|Pelipper|Sinistcha|Terrakion|Regieleki"),
T9("brazbr-charizard-26","BrazBR",["sol","viento afín"],"Charizard al sol y Mega Metagross.","Charizard in sun and Mega Metagross.","Whimsicott|Sneasler|Primarina|Charizard-Mega-Y|Metagross-Mega|Regidrago"),
T9("meaghan-floette-26","Meaghan B",["equilibrado","ataque total"],"Floette Eterna y Mega Garchomp Z pegan.","Eternal Floette and Mega Garchomp Z hit.","Floette-Eternal|Garchomp-Mega-Z|Incineroar|Rillaboom|Basculegion|Sneasler"),
T9("rikku-mawile-26","rikku",["equilibrado","ataque total"],"Mega Mawile y Mega Garchomp Z con Farigiraf.","Mega Mawile and Mega Garchomp Z with Farigiraf.","Mawile-Mega|Incineroar|Garchomp-Mega-Z|Rillaboom|Farigiraf|Basculegion"),
T9("iams-delphox-26","IamS",["ataque total","equilibrado"],"Mega Delphox y Mega Dragonite pegan.","Mega Delphox and Mega Dragonite hit.","Delphox-Mega|Dragonite-Mega|Primarina|Regieleki|Sneasler|Kingambit")
);
/* Tanda 10 · 2026-12-18 · MetaVGC, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T10=(id,autor,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo:"",autor,fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T10("tricki-golurk-26","Tricki",["espacio raro","truco especial"],"Mega Golurk y Conkeldurr lentos con Farigiraf.","Slow Mega Golurk and Conkeldurr with Farigiraf.","Golurk-Mega|Conkeldurr|Farigiraf|Regieleki|Baxcalibur|Lopunny-Mega"),
T10("josiah-virizion-26","Josiah10",["nieve","truco especial"],"Virizion, Diggersby y Palafin en nieve.","Virizion, Diggersby and Palafin in snow.","Virizion|Diggersby|Palafin|Froslass-Mega|Glaceon|Whimsicott"),
T10("postar-alcremie-26","Postar",["equilibrado","truco especial"],"Alcremie ayuda a Mega Salamence y Gyarados.","Alcremie helps Mega Salamence and Gyarados.","Salamence-Mega|Alcremie|Heatran|Pawmot|Gyarados|Meowscarada"),
T10("sammyc-toucannon-26","SammyC",["truco especial","ataque total"],"Toucannon y Toxtricity hacen un equipo raro.","Toucannon and Toxtricity make an odd team.","Toucannon|Toxtricity-Low-Key|Absol-Mega-Z|Rillaboom|Azumarill|Heatran"),
T10("monkeyt-hatterene-26","MonkeyT",["campo psíquico","espacio raro"],"Hatterene lenta con campo psíquico.","Slow Hatterene with Psychic Terrain.","Hatterene|Mawile-Mega|Aegislash|Indeedee-F|Mudsdale|Torkoal"),
T10("yokai-torkoal-26","ProfessorYokai",["sol","espacio raro"],"Torkoal pone sol y Mega Pyroar pega.","Torkoal sets sun and Mega Pyroar hits.","Torkoal|Farigiraf|Rotom-Wash|Tinkaton|Pyroar-Mega|Scrafty-Mega"),
T10("vincenzo-baxcalibur-26","Vincenzo Cosi",["lluvia","defensivo"],"Lluvia para Archaludon y Mega Baxcalibur.","Rain for Archaludon and Mega Baxcalibur.","Archaludon|Pelipper|Klefki|Baxcalibur-Mega|Meganium-Mega|Goodra"),
T10("arzcher-swampert-26","Arzcher",["lluvia","sol"],"Pelipper y Charizard cambian el tiempo.","Pelipper and Charizard change the weather.","Pelipper|Venusaur|Archaludon|Charizard|Grimmsnarl|Swampert-Mega"),
T10("lordzazle-flamigo-26","Lordzazle",["truco especial","ataque total"],"Flamigo, Zoroark e Inteleon sorprenden.","Flamigo, Zoroark and Inteleon surprise.","Flamigo|Zoroark|Inteleon|Salamence-Mega|Skarmory-Mega|Noivern"),
T10("chompy-registeel-26","ChompyGM",["defensivo","equilibrado"],"Registeel aguanta y Mega Dragonite pega.","Registeel holds on and Mega Dragonite hits.","Registeel|Lopunny-Mega|Incineroar|Rillaboom|Basculegion|Dragonite-Mega"),
T10("bytor-gardevoir-26","Bytor19",["campo psíquico","viento afín"],"Mega Gardevoir con campo psíquico.","Mega Gardevoir with Psychic Terrain.","Whimsicott|Charizard|Garchomp|Sneasler|Gardevoir-Mega|Indeedee-F"),
T10("dimkakoren-lluvia-26","Dimkakoren",["lluvia","ataque total"],"Lluvia para Mega Golisopod y Archaludon.","Rain for Mega Golisopod and Archaludon.","Basculegion|Pelipper|Archaludon|Golisopod-Mega|Raichu|Sneasler"),
T10("vinnmax-salamence-26","vinnmax46",["equilibrado","ataque total"],"Mega Salamence, Sneasler y Kingambit pegan.","Mega Salamence, Sneasler and Kingambit hit.","Basculegion|Salamence-Mega|Heatran|Sneasler|Kingambit|Rillaboom"),
T10("x508-lluvia-26","x508",["lluvia","pantallas"],"Lluvia con Grimmsnarl poniendo pantallas.","Rain with Grimmsnarl setting screens.","Raichu|Archaludon|Pelipper|Grimmsnarl|Golisopod-Mega|Basculegion"),
T10("zephyr-tyranitar-26","Zephyr0811",["arena","campo psíquico"],"Arena y campo psíquico a la vez.","Sand and Psychic Terrain together.","Tyranitar-Mega|Excadrill|Indeedee-F|Sneasler|Gardevoir-Mega|Dragapult"),
T10("hawkeye-gardevoir-26","40Hawkeye77",["campo psíquico","viento afín"],"Mega Gardevoir y Mega Gengar rápidos.","Fast Mega Gardevoir and Mega Gengar.","Indeedee-F|Gardevoir-Mega|Talonflame|Gengar-Mega|Regidrago|Sneasler"),
T10("michael-flamigo-26","MichaelderBeste",["truco especial","equilibrado"],"Flamigo raro con Mega Gengar.","Odd Flamigo with Mega Gengar.","Flamigo|Gengar-Mega|Primarina|Farigiraf|Regidrago|Incineroar"),
T10("viophoenix-gengar-26","VioPhoenixVGC",["nieve","ataque total"],"Mega Gengar en nieve con Kingambit.","Mega Gengar in snow with Kingambit.","Regidrago|Ninetales-Alola|Rillaboom|Gengar-Mega|Kingambit|Sneasler"),
T10("christylerrod-kommo-26","Christylerrod",["equilibrado","ataque total"],"Kommo-o y Mega Gengar pegan.","Kommo-o and Mega Gengar hit.","Raichu|Primarina|Gengar-Mega|Incineroar|Rillaboom|Kommo-o"),
T10("kremling-venusaur-26","Kremling",["sol","equilibrado"],"Mega Venusaur al sol con Mega Garchomp Z.","Mega Venusaur in sun with Mega Garchomp Z.","Charizard-Mega-Y|Garchomp-Mega-Z|Whimsicott|Basculegion|Venusaur-Mega|Incineroar")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 11 · 2026-12-18 · gcxxblog Japón, sin ID completo en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T11=(id,autor,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo:"",autor,fuente:"gcxxblog (Japón)",enlace:"https://champions.gcxxblog.com/format/%e3%83%80%e3%83%96%e3%83%ab/",pais:"Japón",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T11("tomoe-volcarona-26","Tomoe",["nieve","equilibrado"],"Kommo-o y Volcarona en nieve.","Kommo-o and Volcarona in snow.","Regieleki|Froslass-Mega|Rillaboom|Kommo-o|Incineroar|Volcarona"),
T11("pokegrinding-avalugg-26","PokeGrinding",["espacio raro","defensivo"],"Avalugg de Hisui lento con Farigiraf.","Slow Hisuian Avalugg with Farigiraf.","Heatran-Mega|Avalugg-Hisui|Sylveon|Rillaboom|Staraptor|Farigiraf"),
T11("pepuni-heatran-26","Pep_uni",["viento afín","equilibrado"],"Mega Heatran y Garchomp con Whimsicott.","Mega Heatran and Garchomp with Whimsicott.","Heatran-Mega|Incineroar|Garchomp|Whimsicott|Rillaboom|Basculegion"),
T11("blindjon-regice-26","BlindJon",["nieve","truco especial"],"Regice y Porygon-Z raros en nieve.","Odd Regice and Porygon-Z in snow.","Regice|Porygon-Z|Heatran|Abomasnow|Sinistcha|Machamp"),
T11("drgaming-glimmora-26","DR Gaming",["sol","campo psíquico"],"Charizard al sol y Glimmora con campo psíquico.","Charizard in sun and Glimmora with Psychic Terrain.","Charizard-Mega-Y|Whimsicott|Glimmora|Indeedee-F|Regidrago|Floette-Eternal"),
T11("blindjon-flamigo-26","BlindJon",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Flamigo.","Dondozo with Tatsugiri and Flamigo.","Dondozo|Tatsugiri|Flamigo|Lucario|Gengar|Gholdengo"),
T11("lorcy-staraptor-26","LorcyLovesYou",["equilibrado","ataque total"],"Mega Staraptor y Gholdengo pegan.","Mega Staraptor and Gholdengo hit.","Heatran|Staraptor-Mega|Primarina|Rillaboom|Raichu-Mega-Y|Gholdengo"),
T11("jamesbaek-dondozo-26","James Baek",["truco especial","viento afín"],"Dondozo con Tatsugiri y Talonflame rápido.","Dondozo with Tatsugiri and fast Talonflame.","Dondozo|Tatsugiri|Talonflame|Garchomp|Glimmora|Gholdengo"),
T11("ogalbina-regidrago-26","OGalbina",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Regidrago|Kingambit|Whimsicott|Gholdengo|Farigiraf|Charizard-Mega-Y"),
T11("jiin-metagross-26","じーん",["campo psíquico","viento afín"],"Mega Metagross con campo psíquico.","Mega Metagross with Psychic Terrain.","Regidrago|Whimsicott|Indeedee-F|Sneasler|Metagross-Mega|Basculegion-F"),
T11("felo-zangoose-26","Felo",["ataque total","equilibrado"],"Zangoose, Mega Dragonite y Mega Delphox pegan.","Zangoose, Mega Dragonite and Mega Delphox hit.","Zangoose|Garchomp|Kingambit|Dragonite-Mega|Delphox-Mega|Basculegion"),
T11("pokeaim-zangoose-26","Pokeaim",["truco especial","viento afín"],"Zangoose y Tatsugiri con Whimsicott.","Zangoose and Tatsugiri with Whimsicott.","Zangoose|Whimsicott|Gholdengo|Tatsugiri|Regieleki|Dragonite"),
T11("pokegrinding-regirock-26","PokeGrinding",["espacio raro","defensivo"],"Regirock y Mega Camerupt lentos.","Slow Regirock and Mega Camerupt.","Regirock|Farigiraf|Rillaboom|Camerupt-Mega|Sylveon|Conkeldurr"),
T11("michael-latios-26","MichaelderBeste",["nieve","truco especial"],"Latios y Annihilape en nieve.","Latios and Annihilape in snow.","Latios|Annihilape|Raichu-Mega-Y|Rillaboom|Ninetales-Alola|Heatran-Mega"),
T11("lexicon-zangoose-26","Lexicon",["equilibrado","truco especial"],"Zangoose y Dondozo con Farigiraf.","Zangoose and Dondozo with Farigiraf.","Zangoose|Farigiraf|Regidrago|Heatran-Mega|Rillaboom|Dondozo"),
T11("cybertron-arena-26","CybertronVGC",["arena","equilibrado"],"Mega Tyranitar pone arena y Excadrill corre.","Mega Tyranitar sets sand and Excadrill runs.","Salamence-Mega|Tyranitar-Mega|Excadrill|Zangoose|Heatran|Milotic")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 12 · 2026-12-18 · PokeFeed M-D. Falta en todos: habilidades, objetos, movimientos y puntos; ID solo donde la fuente lo da. */
const T12=(id,autor,codigo,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo,autor,fuente:"PokeFeed",enlace:"https://pokefeed.app/teams",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+(codigo?" Falta: habilidades, objetos, movimientos y puntos.":" Falta: ID, habilidades, objetos, movimientos y puntos."),frase_en:frase_en+(codigo?" Missing: abilities, items, moves and stat points.":" Missing: ID, abilities, items, moves and stat points."),salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T12("error404-froslass-26","Error404","",["nieve","ataque total"],"Nieve con Mega Salamence y Sneasler.","Snow with Mega Salamence and Sneasler.","Froslass-Mega|Heatran|Rillaboom|Regieleki|Salamence-Mega|Sneasler"),
T12("theiappi-charizard-26","theiappi95","EAF7RMYLVQ",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Garchomp|Sneasler|Regidrago|Gholdengo|Whimsicott"),
T12("wyvr-arena-26","WYVR","LPR33FUL86",["arena","equilibrado"],"Mega Tyranitar pone arena y Latios pega.","Mega Tyranitar sets sand and Latios hits.","Tyranitar-Mega|Heatran-Mega|Garchomp|Latios|Rillaboom|Houndstone"),
T12("theiappi-dondozo-26","theiappi95","PMSPJV2TPF",["truco especial","viento afín"],"Dondozo con Tatsugiri y Mega Staraptor.","Dondozo with Tatsugiri and Mega Staraptor.","Dondozo|Tatsugiri|Glimmora|Whimsicott|Staraptor-Mega|Garchomp"),
T12("ariel-greninja-26","Ariel","",["viento afín","equilibrado"],"Mega Greninja rápido con Floette Eterna.","Fast Mega Greninja with Eternal Floette.","Greninja-Mega|Whimsicott|Latios|Heatran|Rillaboom|Floette-Eternal"),
T12("theiappi-arena-26","theiappi95","P81PSA9NKX",["arena","defensivo"],"Hippowdon pone arena y Regirock aguanta.","Hippowdon sets sand and Regirock holds on.","Garchomp-Mega-Z|Regirock|Basculegion|Sylveon|Rillaboom|Hippowdon"),
T12("kaiser-hydreigon-26","KaiserDasher","",["truco especial","equilibrado"],"Hydreigon y Wyrdeer raros con Mega Latias.","Odd Hydreigon and Wyrdeer with Mega Latias.","Hydreigon|Terrakion|Meowscarada|Heatran-Mega|Latias-Mega|Wyrdeer"),
T12("lolbof-latias-26","LolBof","",["equilibrado","ataque total"],"Mega Latias pega con Sneasler.","Mega Latias hits with Sneasler.","Latias-Mega|Heatran|Rillaboom|Incineroar|Basculegion|Sneasler"),
T12("ariel-medicham-26","Ariel","",["truco especial","ataque total"],"Equipo de lucha con Mega Medicham.","Fighting team with Mega Medicham.","Terrakion|Flamigo|Conkeldurr|Medicham-Mega|Whimsicott|Sneasler"),
T12("anonimo-baxcalibur-26","Anónimo (PokeFeed)","",["nieve","truco especial"],"Mega Baxcalibur y Palafin en nieve.","Mega Baxcalibur and Palafin in snow.","Baxcalibur-Mega|Annihilape|Rillaboom|Ninetales-Alola|Palafin|Heatran-Mega"),
T12("ariel-lucario-26","Ariel","",["ataque total","truco especial"],"Mega Lucario Z y Porygon-Z pegan.","Mega Lucario Z and Porygon-Z hit.","Lucario-Mega-Z|Sneasler|Porygon-Z|Regieleki|Scrafty|Conkeldurr"),
T12("ariel-emboar-26","Ariel","",["ataque total","equilibrado"],"Mega Emboar con Gallade y Terrakion.","Mega Emboar with Gallade and Terrakion.","Emboar-Mega|Scrafty|Sneasler|Gallade|Conkeldurr|Terrakion"),
T12("ironcth-drampa-26","IronCTH","58AXFRTXKN",["espacio raro","truco especial"],"Mega Camerupt y Drampa lentos.","Slow Mega Camerupt and Drampa.","Incineroar|Camerupt-Mega|Kingambit|Drampa|Farigiraf|Sinistcha"),
T12("henry-dragonite-26","Henry","9BF5P2TXT4",["equilibrado","ataque total"],"Mega Dragonite y Mega Golurk pegan.","Mega Dragonite and Mega Golurk hit.","Dragonite-Mega|Sneasler|Arcanine-Hisui|Rillaboom|Golurk-Mega|Farigiraf"),
T12("canuto-zangoose-26","CanutoUds","",["equilibrado","ataque total"],"Zangoose con Floette Eterna.","Zangoose with Eternal Floette.","Zangoose|Rillaboom|Raichu-Mega-Y|Heatran|Floette-Eternal|Basculegion"),
T12("ariel-hawlucha-26","Ariel","",["ataque total","equilibrado"],"Mega Hawlucha con Gallade.","Mega Hawlucha with Gallade.","Hawlucha-Mega|Scrafty|Sneasler|Gallade|Conkeldurr|Terrakion"),
T12("mayorofkats-latias-26","mayorofkats","",["nieve","viento afín"],"Mega Latias en nieve con Regice.","Mega Latias in snow with Regice.","Froslass-Mega|Regieleki|Latias-Mega|Whimsicott|Regice|Heatran"),
T12("lilyribbons-tinkaton-26","LilyRibbons","",["nieve","equilibrado"],"Tinkaton y Mega Scrafty en nieve.","Tinkaton and Mega Scrafty in snow.","Tinkaton|Froslass-Mega|Rillaboom|Regieleki|Scrafty-Mega|Garchomp"),
T12("fischer-typhlosion-26","fischer","",["viento afín","equilibrado"],"Typhlosion de Hisui rápido con Mega Latias.","Fast Hisuian Typhlosion with Mega Latias.","Whimsicott|Typhlosion-Hisui|Regieleki|Latias-Mega|Rillaboom|Kingambit"),
T12("labeet-dondozo-26","LA_Beet","",["truco especial","viento afín"],"Dondozo con Tatsugiri y Weavile.","Dondozo with Tatsugiri and Weavile.","Dondozo|Tatsugiri|Glimmora|Dragonite|Weavile|Whimsicott"),
T12("periko-dondozo-26","periko13","",["truco especial","nieve"],"Dondozo con Tatsugiri en nieve.","Dondozo with Tatsugiri in snow.","Tatsugiri|Dondozo|Rillaboom|Kingambit|Garchomp|Froslass-Mega"),
T12("ariel-lopunny-26","Ariel","",["ataque total","equilibrado"],"Mega Lopunny y Mega Blaziken pegan.","Mega Lopunny and Mega Blaziken hit.","Lopunny-Mega|Blaziken-Mega|Terrakion|Annihilape|Gallade|Sneasler")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 13 · 2026-12-18 · pokemonchampionsreplicateams.com, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T13=(id,autor,pais,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo:"",autor,fuente:"PokeReplicas",enlace:"https://pokemonchampionsreplicateams.com/",pais,fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T13("viswa-latios-26","Viswa R","India",["campo psíquico","sol"],"Latios y Armarouge con campo psíquico.","Latios and Armarouge with Psychic Terrain.","Latios|Charizard|Gholdengo|Armarouge|Indeedee-F|Whimsicott"),
T13("queirozeco-dondozo-26","queirozeco","",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Staraptor.","Dondozo with Tatsugiri and Staraptor.","Raichu|Staraptor|Dondozo|Glimmora|Tatsugiri|Heatran"),
T13("jamesbaek-volcarona-26","James Baek","",["nieve","defensivo"],"Volcarona y Toxapex en nieve.","Volcarona and Toxapex in snow.","Incineroar|Zangoose|Froslass|Toxapex|Garchomp|Volcarona"),
T13("pokereplicas-latias-26","PokeReplicas","",["nieve","ataque total"],"Latias en nieve con Sneasler.","Latias in snow with Sneasler.","Froslass|Regieleki|Rillaboom|Sneasler|Heatran|Latias"),
T13("cybertron-greninja-26","CybertronVGC","",["nieve","equilibrado"],"Greninja y Latias en nieve.","Greninja and Latias in snow.","Latias|Heatran|Greninja|Rillaboom|Ninetales-Alola|Sneasler"),
T13("pokereplicas-greninja-26","PokeReplicas","",["equilibrado","ataque total"],"Greninja y Regidrago pegan.","Greninja and Regidrago hit.","Sneasler|Sinistcha|Rillaboom|Heatran|Regidrago|Greninja"),
T13("panfro-regice-26","PanFro","",["nieve","equilibrado"],"Regice en nieve con Sneasler.","Regice in snow with Sneasler.","Froslass|Regice|Basculegion|Sneasler|Heatran|Rillaboom"),
T13("jamesbaek-froslass-26","James Baek","",["nieve","equilibrado"],"Froslass pone nieve y Garchomp pega.","Froslass sets snow and Garchomp hits.","Regieleki|Garchomp|Froslass|Primarina|Heatran|Rillaboom"),
T13("eminent-dondozo-26","Eminent","",["lluvia","truco especial"],"Dondozo con Tatsugiri en lluvia.","Dondozo with Tatsugiri in rain.","Dondozo|Tatsugiri|Pelipper|Archaludon|Raichu|Gholdengo"),
T13("shuuka-charizard-26","Shuuka","",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard|Garchomp|Whimsicott|Regidrago|Sylveon|Basculegion"),
T13("ste-grumpig-26","Ste","",["truco especial","pantallas"],"Grumpig raro con pantallas de Grimmsnarl.","Odd Grumpig with Grimmsnarl screens.","Grumpig|Charizard|Incineroar|Tsareena|Sneasler|Grimmsnarl"),
T13("enzo-camerupt-26","IHaveAnEnzo","",["espacio raro","equilibrado"],"Camerupt lento con Farigiraf.","Slow Camerupt with Farigiraf.","Farigiraf|Camerupt|Rillaboom|Primarina|Raichu|Zangoose"),
T13("unknown-regice-26","Unknown","",["nieve","truco especial"],"Regice y Scrafty en nieve.","Regice and Scrafty in snow.","Regieleki|Froslass|Regice|Heatran|Basculegion|Scrafty")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 14 · 2026-12-18 · ChampDex réplicas M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T14=(id,autor,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo:"",autor,fuente:"ChampDex réplicas M-D",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T14("ilkrosirjs-gardevoir-26","ilkrosirjs",["campo psíquico","equilibrado"],"Mega Gardevoir con campo psíquico.","Mega Gardevoir with Psychic Terrain.","Gardevoir-Mega|Indeedee-F|Whimsicott|Rillaboom|Talonflame|Garchomp"),
T14("dokkatoast-ambipom-26","DokkaToast",["truco especial","ataque total"],"Ambipom raro con Mega Lucario Z.","Odd Ambipom with Mega Lucario Z.","Ambipom|Aerodactyl|Lucario-Mega-Z|Kingambit|Rillaboom|Froslass-Mega"),
T14("ivelive-torkoal-26","ivelive",["sol","espacio raro"],"Torkoal pone sol y Mega Charizard Y pega.","Torkoal sets sun and Mega Charizard Y hits.","Torkoal|Whimsicott|Charizard-Mega-Y|Heatran|Rillaboom|Farigiraf"),
T14("postar-salamence-26","Postar",["equilibrado","ataque total"],"Mega Salamence y Mega Raichu Y pegan.","Mega Salamence and Mega Raichu Y hit.","Salamence-Mega|Heatran|Sneasler|Rillaboom|Raichu-Mega-Y|Basculegion"),
T14("forblaze-dondozo-26","Forblaze",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Mega Scizor.","Dondozo with Tatsugiri and Mega Scizor.","Dondozo|Tatsugiri|Scizor-Mega|Flamigo|Regieleki|Heatran"),
T14("lufa-lluvia-26","Lufa",["lluvia","equilibrado"],"Pelipper pone lluvia para Archaludon.","Pelipper sets rain for Archaludon.","Basculegion|Pelipper|Archaludon|Charizard-Mega-Y|Grimmsnarl|Swampert-Mega"),
T14("arthurp-garchomp-26","Arthur P",["equilibrado","ataque total"],"Mega Garchomp Z y Floette Eterna pegan.","Mega Garchomp Z and Eternal Floette hit.","Garchomp-Mega-Z|Incineroar|Rillaboom|Basculegion|Floette-Eternal|Kingambit"),
T14("systemsolo-floragato-26","systemsolo",["truco especial","equilibrado"],"Floragato raro con Mega Garchomp Z.","Odd Floragato with Mega Garchomp Z.","Garchomp-Mega-Z|Floragato|Floette-Eternal|Basculegion|Incineroar|Rillaboom"),
T14("champninjastar-charizard-26","champninjastar",["sol","viento afín"],"Charizard al sol y Mega Gengar rápido.","Charizard in sun and fast Mega Gengar.","Charizard-Mega-Y|Gengar-Mega|Whimsicott|Sneasler|Rillaboom|Regidrago"),
T14("carni-ambipom-26","Carni",["truco especial","ataque total"],"Ambipom con Mega Froslass.","Ambipom with Mega Froslass.","Ambipom|Froslass-Mega|Sneasler|Rillaboom|Aerodactyl|Heatran"),
T14("gamervision-pidgeot-26","gamervision",["truco especial","equilibrado"],"Mega Pidgeot y Mega Chimecho raros.","Odd Mega Pidgeot and Mega Chimecho.","Klefki|Pidgeot-Mega|Chimecho-Mega|Scrafty|Zangoose|Chandelure"),
T14("m0ckingej-sceptile-26","M0ckingEJ",["nieve","truco especial"],"Mega Sceptile y Vivillon en nieve.","Mega Sceptile and Vivillon in snow.","Froslass-Mega|Sceptile-Mega|Vivillon|Jolteon|Typhlosion-Hisui|Samurott-Hisui")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 15 · 2026-12-18 · Suckerpunch réplicas M-D con ID. Falta: habilidades, objetos, movimientos y puntos. */
const T15=(id,autor,codigo,fecha,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo,autor,fuente:"Suckerpunch réplicas M-D",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha,regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T15("chuftib-garchomp-26","ChuftiB","5VE967H6NM","2026-12-04",["arena","defensivo"],"Arena con Gliscor y Klefki.","Sand with Gliscor and Klefki.","Garchomp-Mega|Heatran-Mega|Rillaboom|Gliscor|Tyranitar|Klefki"),
T15("natus-meganium-26","NatusPKMN","UWT1SBDUNB","2026-12-04",["campo psíquico","defensivo"],"Mega Meganium aguanta con campo psíquico.","Mega Meganium holds on with Psychic Terrain.","Meganium-Mega|Heatran|Tatsugiri|Aerodactyl|Sneasler|Indeedee-F"),
T15("desu-delphox-26","DesuVGC","3JS6NEP9UK","2026-12-04",["sol","campo psíquico"],"Torkoal pone sol y Mega Delphox pega.","Torkoal sets sun and Mega Delphox hits.","Delphox-Mega|Garchomp-Mega-Z|Torkoal|Rillaboom|Indeedee-F|Cobalion"),
T15("yuriquars-gengar-26","yuriquars","KRHPYW3GBH","2026-12-04",["equilibrado","ataque total"],"Mega Gengar y Mamoswine pegan.","Mega Gengar and Mamoswine hit.","Gengar-Mega|Raichu-Mega-Y|Heatran|Primarina|Rillaboom|Mamoswine"),
T15("extracri-blaziken-26","ExtraCriDri","1Y0TP5Y3YF","2026-12-04",["nieve","truco especial"],"Mega Blaziken en nieve con Tatsugiri.","Mega Blaziken in snow with Tatsugiri.","Blaziken-Mega|Tatsugiri|Regieleki|Sinistcha|Gholdengo|Ninetales-Alola"),
T15("abelpoke-charizard-26","Abelpoke49R","NR16C97X4A","2026-12-04",["sol","espacio raro"],"Charizard y Torkoal al sol.","Charizard and Torkoal in sun.","Charizard-Mega-Y|Heatran|Torkoal|Milotic|Farigiraf|Garchomp"),
T15("mothalbete-froslass-26","mothalbete","BR5ANM2A1V","2026-12-04",["nieve","equilibrado"],"Nieve con Mega Garchomp Z.","Snow with Mega Garchomp Z.","Froslass-Mega|Garchomp-Mega-Z|Heatran|Primarina|Rillaboom|Regieleki"),
T15("yukirin-floette-26","yukirinli0724J0","YSEC0CLJS0","2026-12-04",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Floette Eterna.","Dondozo with Tatsugiri and Eternal Floette.","Floette-Eternal|Gengar-Mega|Incineroar|Dondozo|Tatsugiri|Rillaboom"),
T15("akerubii-charizard-26","akerubii64","WPH4N2V37W","2026-12-04",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Rillaboom|Sneasler|Whimsicott|Kingambit|Regidrago"),
T15("moongiest-latias-26","moongiestbeams","RVWYHK3CNX","2026-12-04",["equilibrado","ataque total"],"Mega Latias y Mega Raichu Y pegan.","Mega Latias and Mega Raichu Y hit.","Latias-Mega|Raichu-Mega-Y|Heatran|Primarina|Rillaboom|Sneasler"),
T15("jameswbaek-heatran-26","JamesWBaek","WMCSEPS68A","2026-12-03",["nieve","equilibrado"],"Mega Heatran en nieve con Pawmot.","Mega Heatran in snow with Pawmot.","Heatran-Mega|Basculegion|Rillaboom|Pawmot|Ninetales-Alola|Latias"),
T15("alcana-charizard-26","alcana_10906","UJ2HP189U6","2026-12-03",["sol","equilibrado"],"Charizard al sol con Terrakion.","Charizard in sun with Terrakion.","Charizard-Mega-Y|Primarina|Terrakion|Farigiraf|Kingambit|Dragapult"),
T15("unironicpanda-salamence-26","unironicpanda","0C950WN6F9","2026-12-03",["campo psíquico","equilibrado"],"Mega Salamence con campo psíquico.","Mega Salamence with Psychic Terrain.","Salamence-Mega|Armarouge|Basculegion|Sneasler|Indeedee-F|Sylveon"),
T15("ghira-heatran-26","_Ghira_","8PCN0ATV5T","2026-12-03",["equilibrado","ataque total"],"Mega Heatran y Greninja pegan.","Mega Heatran and Greninja hit.","Heatran-Mega|Greninja|Rillaboom|Zangoose|Garchomp|Latias"),
T15("amikam-latias-26","amikam_lm","M15UMW9GT4","2026-12-03",["viento afín","truco especial"],"Mega Latias y Regigigas con Whimsicott.","Mega Latias and Regigigas with Whimsicott.","Latias-Mega|Heatran|Rillaboom|Regigigas|Whimsicott|Aegislash"),
T15("odama-salamence-26","odama16020","EYEHMN5EFV","2026-12-03",["arena","defensivo"],"Arena con Mega Venusaur aguantando.","Sand with Mega Venusaur holding on.","Salamence-Mega|Venusaur-Mega|Primarina|Excadrill|Tyranitar|Farigiraf"),
T15("evaunn-salamence-26","7eVaunn","7BUWRU85HJ","2026-12-03",["arena","equilibrado"],"Mega Tyranitar pone arena.","Mega Tyranitar sets sand.","Salamence-Mega|Tyranitar-Mega|Heatran|Primarina|Rillaboom|Farigiraf"),
T15("anthem-froslass-26","4n__7hem","GVU8V9WFYJ","2026-12-03",["nieve","defensivo"],"Clefable y Registeel aguantan en nieve.","Clefable and Registeel hold on in snow.","Froslass-Mega|Basculegion|Clefable|Registeel|Archaludon|Garchomp"),
T15("yurin-camerupt-26","yurin_625","Y23A6XSXE1","2026-12-03",["espacio raro","truco especial"],"Mega Camerupt lento con Maushold.","Slow Mega Camerupt with Maushold.","Camerupt-Mega|Staraptor-Mega|Virizion|Indeedee|Maushold|Regidrago"),
T15("barudoru-camerupt-26","barudoru","AGTYNBK7N2","2026-12-03",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Gourgeist.","Dondozo with Tatsugiri and Gourgeist.","Camerupt-Mega|Dondozo|Tatsugiri|Gourgeist|Flamigo|Mimikyu"),
T15("homura-garchomp-26","homura","QP9UFUXU36","2026-12-03",["sol","campo psíquico"],"Torkoal pone sol y Palafin pega.","Torkoal sets sun and Palafin hits.","Garchomp-Mega-Z|Armarouge|Torkoal|Palafin|Sneasler|Indeedee-F"),
T15("supernova-froslass-26","SuperNova","4MU31G2TSG","2026-12-03",["lluvia","nieve"],"Lluvia y nieve con Mega Swampert.","Rain and snow with Mega Swampert.","Froslass-Mega|Swampert-Mega|Pelipper|Sneasler|Sableye|Archaludon")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 16 · 2026-12-18 · PokeFeed M-D. Falta: habilidades, objetos, movimientos y puntos; ID solo donde la fuente lo da. */
const T16=(id,autor,codigo,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo,autor,fuente:"PokeFeed",enlace:"https://pokefeed.app/teams",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+(codigo?" Falta: habilidades, objetos, movimientos y puntos.":" Falta: ID, habilidades, objetos, movimientos y puntos."),frase_en:frase_en+(codigo?" Missing: abilities, items, moves and stat points.":" Missing: ID, abilities, items, moves and stat points."),salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T16("kaiser-hydreigon-26","KaiserDasher","",["sol","defensivo"],"Torkoal pone sol y Mega Venusaur aguanta.","Torkoal sets sun and Mega Venusaur holds on.","Hydreigon|Gliscor|Heatran|Torkoal|Venusaur-Mega|Farigiraf"),
T16("fedecampo-froslass-26","Fede Campo","LH2L3W8DSU",["nieve","equilibrado"],"Nieve con Sylveon y Sneasler.","Snow with Sylveon and Sneasler.","Heatran|Sneasler|Rillaboom|Basculegion|Sylveon|Froslass-Mega"),
T16("legendmonke-salamence-26","legendmonke","",["equilibrado","ataque total"],"Mega Salamence y Kingambit pegan.","Mega Salamence and Kingambit hit.","Salamence-Mega|Garchomp|Kingambit|Rillaboom|Heatran|Primarina"),
T16("periko-arena-26","periko13","",["arena","equilibrado"],"Arena con Mega Golisopod.","Sand with Mega Golisopod.","Tyranitar|Excadrill|Sinistcha|Primarina|Golisopod-Mega|Salamence-Mega"),
T16("htp-latios-26","htp","R2MRT2TTR0",["nieve","equilibrado"],"Latios en nieve con Mega Heatran.","Latios in snow with Mega Heatran.","Garchomp|Ninetales-Alola|Latios|Heatran-Mega|Rillaboom|Primarina"),
T16("mattebik-delphox-26","Mattebik","",["viento afín","ataque total"],"Mega Delphox rápido con Regidrago.","Fast Mega Delphox with Regidrago.","Delphox-Mega|Whimsicott|Regidrago|Sneasler|Rillaboom|Metagross-Mega"),
T16("kellogz-clefable-26","Kellogz","",["nieve","defensivo"],"Clefable aguanta en nieve.","Clefable holds on in snow.","Clefable|Froslass-Mega|Basculegion|Garchomp|Heatran|Rillaboom"),
T16("kellogz-garchomp-26","Kellogz","",["nieve","equilibrado"],"Mega Garchomp Z en nieve.","Mega Garchomp Z in snow.","Garchomp-Mega-Z|Froslass-Mega|Basculegion|Heatran|Rillaboom|Sneasler"),
T16("kellogz-latias-26","Kellogz","",["nieve","equilibrado"],"Mega Latias en nieve.","Mega Latias in snow.","Latias-Mega|Froslass-Mega|Basculegion|Garchomp|Heatran|Rillaboom"),
T16("shyyguyy-lluvia-26","shyyguyy","",["lluvia","truco especial"],"Mega Golisopod en lluvia con Klefki.","Mega Golisopod in rain with Klefki.","Golisopod-Mega|Pelipper|Archaludon|Klefki|Sinistcha|Raichu-Mega-Y"),
T16("dafun-sableye-26","dafun","",["lluvia","truco especial"],"Sableye raro en lluvia.","Odd Sableye in rain.","Sableye|Pelipper|Archaludon|Basculegion|Raichu-Mega-Y|Sinistcha"),
T16("dafun-bastiodon-26","dafun","",["lluvia","defensivo"],"Bastiodon aguanta en lluvia.","Bastiodon holds on in rain.","Bastiodon|Pelipper|Archaludon|Basculegion|Raichu-Mega-Y|Sinistcha"),
T16("mayorofkats-floragato-26","mayorofkats","",["truco especial","equilibrado"],"Floragato raro con Mega Garchomp Z.","Odd Floragato with Mega Garchomp Z.","Floragato|Garchomp-Mega-Z|Basculegion|Incineroar|Rillaboom|Floette-Eternal"),
T16("mayorofkats-meowscarada-26","mayorofkats","",["equilibrado","ataque total"],"Meowscarada con Mega Garchomp Z.","Meowscarada with Mega Garchomp Z.","Meowscarada|Garchomp-Mega-Z|Basculegion|Incineroar|Rillaboom|Floette-Eternal"),
T16("fischer-meowscarada-26","fischer","",["nieve","equilibrado"],"Meowscarada en nieve con Mega Latias.","Meowscarada in snow with Mega Latias.","Meowscarada|Latias-Mega|Froslass-Mega|Heatran|Rillaboom|Sneasler"),
T16("fischer-corviknight-26","fischer","",["nieve","defensivo"],"Corviknight aguanta en nieve.","Corviknight holds on in snow.","Corviknight|Latias-Mega|Froslass-Mega|Heatran|Rillaboom|Sneasler")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Corrección: Ambipom y Floragato no están en Champions; quitar esos equipos erróneos. */
window.EQUIPOS=window.EQUIPOS.filter(e=>!/\b(Ambipom|Floragato)\b/.test(e.equipo||""));
/* Tanda 17 · 2026-12-18 · ChampDex/Limitless M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T17=(id,autor,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo:"",autor,fuente:"ChampDex réplicas M-D",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T17("vaibhav-charizard-26","Vaibhav0007",["sol","campo psíquico"],"Charizard al sol con campo psíquico.","Charizard in sun with Psychic Terrain.","Charizard-Mega-Y|Whimsicott|Regidrago|Metagross-Mega|Sneasler|Indeedee-F"),
T17("fluffy-delphox-26","Fluffy_m1n",["equilibrado","ataque total"],"Mega Delphox y Floette Eterna pegan.","Mega Delphox and Eternal Floette hit.","Kingambit|Sinistcha|Sneasler|Delphox-Mega|Floette-Eternal|Incineroar"),
T17("martinmystery-heatran-26","Martin Mystery",["equilibrado","ataque total"],"Mega Dragonite y Mamoswine pegan.","Mega Dragonite and Mamoswine hit.","Heatran|Rillaboom|Raichu-Mega-Y|Mamoswine|Primarina|Dragonite-Mega"),
T17("michael-glimmora-26","MichaelderBeste",["equilibrado","ataque total"],"Mega Glimmora y Mega Staraptor pegan.","Mega Glimmora and Mega Staraptor hit.","Heatran|Primarina|Rillaboom|Dragapult|Glimmora-Mega|Staraptor-Mega"),
T17("sireixo-gengar-26","Sir Eixo",["equilibrado","ataque total"],"Mega Gengar y Kommo-o pegan.","Mega Gengar and Kommo-o hit.","Gengar-Mega|Kommo-o|Incineroar|Primarina|Rillaboom|Raichu-Mega-Y"),
T17("viejomoss-regirock-26","Viejomoss",["defensivo","equilibrado"],"Regirock aguanta y Floette Eterna pega.","Regirock holds on and Eternal Floette hits.","Rillaboom|Incineroar|Floette-Eternal|Regirock|Raichu-Mega-Y|Basculegion"),
T17("kiddofmyco-camerupt-26","Kiddofmyco",["espacio raro","equilibrado"],"Mega Camerupt lento con Farigiraf.","Slow Mega Camerupt with Farigiraf.","Raichu-Mega-Y|Camerupt-Mega|Incineroar|Rillaboom|Primarina|Farigiraf"),
T17("evanm-salamence-26","Evan M",["equilibrado","ataque total"],"Mega Salamence y Mega Raichu Y pegan.","Mega Salamence and Mega Raichu Y hit.","Salamence-Mega|Raichu-Mega-Y|Rillaboom|Sneasler|Basculegion|Heatran"),
T17("wbvg-lluvia-26","Wb_vg",["lluvia","pantallas"],"Lluvia con pantallas de Grimmsnarl.","Rain with Grimmsnarl screens.","Pelipper|Basculegion|Archaludon|Grimmsnarl|Metagross-Mega|Garchomp"),
T17("daredevil-lluvia-26","Daredevilzz26",["lluvia","ataque total"],"Mega Golisopod en lluvia.","Mega Golisopod in rain.","Raichu-Mega-X|Farigiraf|Pelipper|Golisopod-Mega|Basculegion|Archaludon"),
T17("infernomoose-arena-26","Infernomoose",["arena","equilibrado"],"Arena con Mega Staraptor.","Sand with Mega Staraptor.","Tyranitar-Mega|Excadrill|Sinistcha|Staraptor-Mega|Primarina|Gholdengo"),
T17("duckoooo-regidrago-26","Duckoooo",["campo psíquico","viento afín"],"Regidrago rápido con campo psíquico.","Fast Regidrago with Psychic Terrain.","Regidrago|Metagross-Mega|Whimsicott|Indeedee-F|Sneasler|Basculegion"),
T17("lukasramos-beedrill-26","LukasRamos09",["nieve","lluvia"],"Mega Beedrill entre nieve y lluvia.","Mega Beedrill between snow and rain.","Beedrill-Mega|Regice|Ninetales-Alola|Terrakion|Pelipper|Archaludon"),
T17("j4rda-charizard-26","J4RDA",["sol","campo psíquico"],"Charizard al sol con campo psíquico.","Charizard in sun with Psychic Terrain.","Charizard-Mega-Y|Kingambit|Regidrago|Sneasler|Indeedee-F|Whimsicott"),
T17("diegodevivo-charizard-26","Diego De Vivo",["sol","campo psíquico"],"Charizard y Mega Metagross con campo psíquico.","Charizard and Mega Metagross with Psychic Terrain.","Indeedee-F|Regidrago|Whimsicott|Sneasler|Charizard-Mega-Y|Metagross-Mega"),
T17("awelo-lluvia-26","Awelo",["lluvia","ataque total"],"Mega Golisopod en lluvia con Sneasler.","Mega Golisopod in rain with Sneasler.","Golisopod-Mega|Pelipper|Basculegion-F|Archaludon|Raichu-Mega-X|Sneasler"),
T17("lost-gallade-26","Lost",["campo psíquico","espacio raro"],"Gallade y Hatterene lentos.","Slow Gallade and Hatterene.","Gallade|Indeedee-F|Hatterene|Maushold|Torkoal|Tyranitar-Mega"),
T17("sascha-cobalion-26","Sascha Kirin E",["nieve","equilibrado"],"Cobalion en nieve con Mega Gengar.","Cobalion in snow with Mega Gengar.","Cobalion|Rillaboom|Heatran|Ninetales-Alola|Gengar-Mega|Latias"),
T17("jul791-floette-26","Jul791",["equilibrado","ataque total"],"Floette Eterna y Regieleki pegan.","Eternal Floette and Regieleki hit.","Rillaboom|Incineroar|Floette-Eternal|Basculegion|Sneasler|Regieleki"),
T17("nyr-charizard-26","NYR",["sol","nieve"],"Charizard al sol y Mega Froslass.","Charizard in sun and Mega Froslass.","Sneasler|Whimsicott|Charizard-Mega-Y|Kingambit|Froslass-Mega|Regidrago"),
T17("thephil-staraptor-26","ThePhil",["equilibrado","ataque total"],"Mega Staraptor y Gholdengo pegan.","Mega Staraptor and Gholdengo hit.","Staraptor-Mega|Heatran|Primarina|Rillaboom|Gholdengo|Raichu-Mega-Y"),
T17("kota-annihilape-26","kota1313",["pantallas","truco especial"],"Annihilape con pantallas de Grimmsnarl.","Annihilape with Grimmsnarl screens.","Annihilape|Grimmsnarl|Golisopod-Mega|Gholdengo|Sinistcha|Maushold"),
T17("incineroar-charizard-26","Incineroar",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Whimsicott|Regidrago|Sneasler|Metagross-Mega|Farigiraf")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 18 · 2026-12-18 · ChampDex/Limitless M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T18=(id,autor,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo:"",autor,fuente:"ChampDex réplicas M-D",enlace:"https://champdex.com/es/builder/replicas",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T18("yenyen-staraptor-26","YenYen199",["viento afín","equilibrado"],"Mega Staraptor rápido con Regidrago.","Fast Mega Staraptor with Regidrago.","Rillaboom|Raichu-Mega-Y|Staraptor-Mega|Regidrago|Arcanine-Hisui|Gholdengo"),
T18("darius-samurott-26","Darius Benoit",["nieve","equilibrado"],"Samurott de Hisui en nieve.","Hisuian Samurott in snow.","Samurott-Hisui|Gholdengo|Garchomp-Mega-Z|Rillaboom|Froslass-Mega|Kingambit"),
T18("arangotango-meganium-26","Arangotango",["defensivo","viento afín"],"Mega Meganium aguanta y Talonflame da velocidad.","Mega Meganium holds on and Talonflame gives speed.","Meganium-Mega|Talonflame|Basculegion|Farigiraf|Regidrago|Heatran"),
T18("jogadorzero-metagross-26","JogadorZero",["equilibrado","ataque total"],"Mega Metagross y Dragapult pegan.","Mega Metagross and Dragapult hit.","Metagross-Mega|Rillaboom|Sneasler|Dragapult|Primarina|Raichu-Mega-Y"),
T18("drwildy-floette-26","Drwildy",["truco especial","equilibrado"],"Floette Eterna con Tatsugiri.","Eternal Floette with Tatsugiri.","Sneasler|Floette-Eternal|Incineroar|Sinistcha|Regieleki|Tatsugiri"),
T18("bigbear-latios-26","BigBear",["nieve","equilibrado"],"Latios en nieve con Mega Raichu Y.","Latios in snow with Mega Raichu Y.","Raichu-Mega-Y|Ninetales-Alola|Rillaboom|Heatran|Basculegion|Latios"),
T18("galaxyzinho-floette-26","Galaxyzinho222",["truco especial","equilibrado"],"Tatsugiri y Floette Eterna.","Tatsugiri and Eternal Floette.","Tatsugiri|Rillaboom|Incineroar|Sneasler|Floette-Eternal|Gholdengo"),
T18("racing-froslass-26","RacingTurtle71",["nieve","equilibrado"],"Nieve con Garchomp.","Snow with Garchomp.","Heatran|Primarina|Regieleki|Rillaboom|Garchomp|Froslass-Mega"),
T18("aareen-charizard-26","aareen",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Regidrago|Whimsicott|Charizard-Mega-Y|Kingambit|Rillaboom|Sneasler"),
T18("storm-gardevoir-26","Storm2184",["campo psíquico","lluvia"],"Mega Gardevoir con campo psíquico y lluvia.","Mega Gardevoir with Psychic Terrain and rain.","Gardevoir-Mega|Indeedee-F|Archaludon|Pelipper|Sneasler|Regidrago"),
T18("werma-dondozo-26","Werma985",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Mega Scovillain.","Dondozo with Tatsugiri and Mega Scovillain.","Dondozo|Tatsugiri|Glimmora|Annihilape|Scovillain-Mega|Scizor"),
T18("carni-alakazam-26","Carni",["campo psíquico","equilibrado"],"Mega Alakazam con campo psíquico.","Mega Alakazam with Psychic Terrain.","Alakazam-Mega|Indeedee-F|Whimsicott|Blaziken|Kingambit|Garchomp"),
T18("systemsolo-delphox-26","systemsolo",["arena","truco especial"],"Mega Delphox en arena con Tatsugiri.","Mega Delphox in sand with Tatsugiri.","Delphox-Mega|Tyranitar|Excadrill|Sneasler|Sinistcha|Tatsugiri"),
T18("champninjastar-floette-26","champninjastar",["equilibrado","ataque total"],"Floette Eterna y Mega Garchomp Z pegan.","Eternal Floette and Mega Garchomp Z hit.","Floette-Eternal|Incineroar|Rillaboom|Garchomp-Mega-Z|Sneasler|Gholdengo"),
T18("arthurp-froslass-26","Arthur P",["nieve","equilibrado"],"Nieve con Sylveon.","Snow with Sylveon.","Froslass-Mega|Heatran|Rillaboom|Basculegion|Sneasler|Sylveon"),
T18("lufa-lluvia-26","Lufa",["lluvia","ataque total"],"Mega Golisopod en lluvia.","Mega Golisopod in rain.","Pelipper|Archaludon|Basculegion-F|Sneasler|Golisopod-Mega|Raichu-Mega-X"),
T18("forblaze-lluvia-26","Forblaze",["lluvia","equilibrado"],"Lluvia con Floette Eterna.","Rain with Eternal Floette.","Archaludon|Incineroar|Floette-Eternal|Pelipper|Raichu-Mega-Y|Sinistcha"),
T18("ivelive-salamence-26","ivelive",["equilibrado","ataque total"],"Mega Salamence y Gliscor pegan.","Mega Salamence and Gliscor hit.","Raichu-Mega-Y|Heatran|Rillaboom|Primarina|Gliscor|Salamence-Mega"),
T18("dokkatoast-volcarona-26","DokkaToast",["equilibrado","ataque total"],"Volcarona y Mega Garchomp Z pegan.","Volcarona and Mega Garchomp Z hit.","Raichu-Mega-Y|Garchomp-Mega-Z|Volcarona|Rillaboom|Incineroar|Gholdengo"),
T18("ilkrosirjs-froslass-26","ilkrosirjs",["nieve","equilibrado"],"Nieve con Garchomp.","Snow with Garchomp.","Regieleki|Garchomp|Froslass-Mega|Sneasler|Rillaboom|Heatran"),
T18("kremling-staraptor-26","Kremling",["viento afín","equilibrado"],"Mega Staraptor rápido con Regidrago.","Fast Mega Staraptor with Regidrago.","Staraptor-Mega|Regidrago|Arcanine|Gholdengo|Kingambit|Whimsicott"),
T18("federico-latias-26","Federico Guitin",["truco especial","equilibrado"],"Mega Latias y Regigigas raros.","Odd Mega Latias and Regigigas.","Latias-Mega|Regigigas|Palafin|Terrakion|Arcanine|Gholdengo")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 19 · 2026-12-18 · gcxxblog Japón, sin ID completo en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T19=(id,autor,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo:"",autor,fuente:"gcxxblog (Japón)",enlace:"https://champions.gcxxblog.com/format/%e3%83%80%e3%83%96%e3%83%ab/",pais:"Japón",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T19("pokeaim-medicham-26","Pokeaim",["truco especial","equilibrado"],"Medicham y Regigigas raros.","Odd Medicham and Regigigas.","Medicham|Regigigas|Rillaboom|Milotic|Heatran-Mega|Latios"),
T19("len-regis-26","Len",["truco especial","defensivo"],"Todos los Regis juntos.","All the Regis together.","Regigigas|Regirock|Regice|Registeel|Regieleki|Regidrago"),
T19("manthis-greninja-26","Manthis",["nieve","defensivo"],"Greninja y Toxapex en nieve.","Greninja and Toxapex in snow.","Heatran-Mega|Greninja|Rillaboom|Toxapex|Incineroar|Ninetales-Alola"),
T19("spaikyrai-dondozo-26","SpaikyRai",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Latias.","Dondozo with Tatsugiri and Latias.","Heatran-Mega|Rillaboom|Dondozo|Tatsugiri|Latias|Regieleki"),
T19("skillstar-dondozo-26","SKILL☆STAR",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Floette Eterna.","Dondozo with Tatsugiri and Eternal Floette.","Rillaboom|Incineroar|Tatsugiri|Floette-Eternal|Heatran|Dondozo"),
T19("pokeaimmd-regidrago-26","pokeaimMD",["viento afín","equilibrado"],"Regidrago rápido con Gholdengo.","Fast Regidrago with Gholdengo.","Regidrago|Whimsicott|Gholdengo|Raichu-Mega-Y|Rillaboom|Farigiraf"),
T19("castorbrown-cobalion-26","Castorbrown",["nieve","equilibrado"],"Cobalion en nieve con Mega Gengar.","Cobalion in snow with Mega Gengar.","Cobalion|Rillaboom|Heatran|Ninetales-Alola|Gengar-Mega|Latias"),
T19("cybertron-greninja-26","CybertronVGC",["nieve","equilibrado"],"Greninja y Latias en nieve.","Greninja and Latias in snow.","Latias|Heatran-Mega|Greninja|Rillaboom|Ninetales-Alola|Sneasler"),
T19("robstar-porygon-26","Robstar-Z",["nieve","truco especial"],"Porygon-Z en nieve.","Porygon-Z in snow.","Porygon-Z|Froslass-Mega|Heatran|Rillaboom|Regieleki|Basculegion"),
T19("robstar-regirock-26","Robstar-Z",["defensivo","truco especial"],"Regirock y Porygon-Z aguantan.","Regirock and Porygon-Z hold on.","Regirock|Rillaboom|Porygon-Z|Incineroar|Latias-Mega|Raichu-Mega-Y")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 20 · 2026-12-18 · PokeFeed M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T20=(id,autor,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo:"",autor,fuente:"PokeFeed",enlace:"https://pokefeed.app/teams",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T20("mayorofkats-slowking-26","mayorofkats",["espacio raro","truco especial"],"Slowking de Galar lento con Mega Garchomp Z.","Slow Galarian Slowking with Mega Garchomp Z.","Garchomp-Mega-Z|Slowking-Galar|Basculegion|Incineroar|Rillaboom|Floette-Eternal"),
T20("mayorofkats-altaria-26","mayorofkats",["equilibrado","truco especial"],"Mega Altaria con Mega Garchomp Z.","Mega Altaria with Mega Garchomp Z.","Altaria-Mega|Garchomp-Mega-Z|Basculegion|Incineroar|Rillaboom|Floette-Eternal"),
T20("mayorofkats-chandelure-26","mayorofkats",["equilibrado","truco especial"],"Chandelure con Mega Garchomp Z.","Chandelure with Mega Garchomp Z.","Chandelure|Garchomp-Mega-Z|Basculegion|Incineroar|Rillaboom|Floette-Eternal"),
T20("mayorofkats-grafaiai-26","mayorofkats",["truco especial","equilibrado"],"Grafaiai raro con Mega Garchomp Z.","Odd Grafaiai with Mega Garchomp Z.","Grafaiai|Garchomp-Mega-Z|Basculegion|Incineroar|Rillaboom|Floette-Eternal"),
T20("alextop-torterra-26","AlexTop",["equilibrado","truco especial"],"Torterra raro con Mega Garchomp Z.","Odd Torterra with Mega Garchomp Z.","Torterra|Garchomp-Mega-Z|Basculegion|Incineroar|Rillaboom|Floette-Eternal"),
T20("mayorofkats-slowbro-26","mayorofkats",["espacio raro","truco especial"],"Slowbro de Galar lento.","Slow Galarian Slowbro.","Garchomp-Mega-Z|Slowbro-Galar|Basculegion|Incineroar|Rillaboom|Floette-Eternal"),
T20("fischer-talonflame-26","fischer",["nieve","viento afín"],"Talonflame da velocidad en nieve.","Talonflame gives speed in snow.","Talonflame|Latias-Mega|Froslass-Mega|Heatran|Rillaboom|Sneasler"),
T20("fischer-gengar-26","fischer",["nieve","equilibrado"],"Gengar en nieve con Mega Latias.","Gengar in snow with Mega Latias.","Gengar|Latias-Mega|Froslass-Mega|Heatran|Rillaboom|Sneasler"),
T20("fischer-ambipom-nada-26","fischer",["nieve","equilibrado"],"Mega Latias en nieve con Kingambit.","Mega Latias in snow with Kingambit.","Kingambit|Latias-Mega|Froslass-Mega|Heatran|Rillaboom|Sneasler"),
T20("fischer-sceptile-26","fischer",["nieve","equilibrado"],"Mega Sceptile en nieve.","Mega Sceptile in snow.","Sceptile-Mega|Latias-Mega|Froslass-Mega|Heatran|Rillaboom|Sneasler"),
T20("fischer-maushold-26","fischer",["nieve","truco especial"],"Maushold en nieve.","Maushold in snow.","Maushold|Latias-Mega|Froslass-Mega|Heatran|Rillaboom|Sneasler"),
T20("fischer-dragonite-26","fischer",["nieve","equilibrado"],"Mega Dragonite en nieve.","Mega Dragonite in snow.","Dragonite-Mega|Latias-Mega|Froslass-Mega|Heatran|Rillaboom|Sneasler")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 21 · 2026-12-18 · gcxxblog Japón M-D, sin ID completo en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T21=(id,autor,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo:"",autor,fuente:"gcxxblog (Japón)",enlace:"https://champions.gcxxblog.com/format/%e3%83%80%e3%83%96%e3%83%ab/",pais:"Japón",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T21("thatsa-altaria-26","THATSAplusONE",["viento afín","equilibrado"],"Mega Altaria y Mega Garchomp Z pegan.","Mega Altaria and Mega Garchomp Z hit.","Gholdengo|Terrakion|Whimsicott|Farigiraf|Garchomp-Mega-Z|Altaria-Mega"),
T21("battleroom-regirock-26","TheBattleRoom",["defensivo","equilibrado"],"Regirock aguanta y Floette Eterna pega.","Regirock holds on and Eternal Floette hits.","Raichu-Mega-Y|Regirock|Rillaboom|Floette-Eternal|Basculegion|Incineroar"),
T21("battleroom-latios-26","TheBattleRoom",["viento afín","equilibrado"],"Latios rápido con Mega Heatran.","Fast Latios with Mega Heatran.","Heatran-Mega|Latios|Whimsicott|Garchomp-Mega-Z|Rillaboom|Basculegion"),
T21("panfro-froslass-26","PanFro Games",["nieve","equilibrado"],"Nieve con Garchomp y Primarina.","Snow with Garchomp and Primarina.","Froslass-Mega|Regieleki|Garchomp|Rillaboom|Primarina|Heatran")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 22 · 2026-12-18 · ChampDex/Limitless M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T22=(id,autor,pais,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo:"",autor,fuente:"ChampDex réplicas M-D",enlace:"https://champdex.com/es/builder/replicas",pais,fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T22("lighthouses-staraptor-26","lighthouses","",["equilibrado","ataque total"],"Mega Staraptor y Sylveon pegan.","Mega Staraptor and Sylveon hit.","Raichu-Mega-Y|Rillaboom|Heatran|Sylveon|Staraptor-Mega|Basculegion"),
T22("pingouin-froslass-26","PingouinPKMN","",["nieve","equilibrado"],"Nieve con Primarina.","Snow with Primarina.","Heatran|Sneasler|Rillaboom|Froslass-Mega|Primarina|Regieleki"),
T22("paghy-delphox-26","Paghy","",["campo psíquico","equilibrado"],"Mega Delphox con campo psíquico.","Mega Delphox with Psychic Terrain.","Floette-Eternal|Incineroar|Delphox-Mega|Sinistcha|Indeedee-F|Garchomp"),
T22("hyera-camerupt-26","Hyera","",["espacio raro","equilibrado"],"Mega Camerupt lento con Farigiraf.","Slow Mega Camerupt with Farigiraf.","Raichu-Mega-Y|Rillaboom|Farigiraf|Incineroar|Primarina|Camerupt-Mega"),
T22("cima-volcarona-26","Cima93","",["nieve","equilibrado"],"Volcarona y Cobalion en nieve.","Volcarona and Cobalion in snow.","Volcarona|Cobalion|Rillaboom|Raichu-Mega-Y|Incineroar|Ninetales-Alola"),
T22("magnetman-staraptor-26","Magnetman","",["equilibrado","ataque total"],"Mega Staraptor y Dragapult pegan.","Mega Staraptor and Dragapult hit.","Staraptor-Mega|Raichu-Mega-Y|Rillaboom|Dragapult|Heatran|Primarina"),
T22("degrymz-heatran-26","DeGrymz","",["equilibrado","ataque total"],"Mega Heatran y Mega Staraptor pegan.","Mega Heatran and Mega Staraptor hit.","Heatran-Mega|Farigiraf|Staraptor-Mega|Rillaboom|Regidrago|Primarina"),
T22("jeanryu-regidrago-26","JeanRyuPR","",["campo psíquico","viento afín"],"Regidrago rápido con campo psíquico.","Fast Regidrago with Psychic Terrain.","Regidrago|Sneasler|Whimsicott|Metagross-Mega|Indeedee-F|Basculegion-F"),
T22("bijo-charizard-26","Bijo","",["sol","nieve"],"Charizard al sol y Mega Froslass.","Charizard in sun and Mega Froslass.","Sneasler|Garchomp|Froslass-Mega|Charizard-Mega-Y|Whimsicott|Rillaboom"),
T22("cincere-registeel-26","Cincere","",["defensivo","equilibrado"],"Registeel aguanta y Floette Eterna pega.","Registeel holds on and Eternal Floette hits.","Registeel|Rillaboom|Incineroar|Floette-Eternal|Garchomp|Raichu-Mega-Y"),
T22("zzurxo-salamence-26","Zzurxo","",["equilibrado","ataque total"],"Mega Salamence y Gholdengo pegan.","Mega Salamence and Gholdengo hit.","Salamence-Mega|Raichu-Mega-Y|Gholdengo|Garchomp|Incineroar|Basculegion"),
T22("abyssal-glaceon-26","Abyssal_8","",["nieve","equilibrado"],"Glaceon en nieve con Latios.","Glaceon in snow with Latios.","Rillaboom|Heatran|Raichu-Mega-Y|Ninetales-Alola|Glaceon|Latios"),
T22("farigiboy-annihilape-26","FarigiBoy","",["nieve","equilibrado"],"Annihilape en nieve con Latios.","Annihilape in snow with Latios.","Annihilape|Ninetales-Alola|Kingambit|Latios|Raichu-Mega-Y|Heatran"),
T22("spasio-staraptor-26","Spasio","",["equilibrado","ataque total"],"Mega Staraptor y Dragapult pegan.","Mega Staraptor and Dragapult hit.","Heatran|Primarina|Rillaboom|Dragapult|Raichu-Mega-Y|Staraptor-Mega"),
T22("yunnarc-rhyperior-26","Yunnarc","Malasia",["campo psíquico","espacio raro"],"Rhyperior lento con campo psíquico.","Slow Rhyperior with Psychic Terrain.","Rhyperior|Indeedee-F|Aromatisse|Hatterene|Scrafty-Mega|Ninetales"),
T22("syedmikano-sirfetchd-26","SyedMikano","Malasia",["campo psíquico","truco especial"],"Sirfetch'd raro con campo psíquico.","Odd Sirfetch'd with Psychic Terrain.","Sirfetch'd|Armarouge|Gardevoir-Mega|Indeedee-F|Drampa-Mega|Rhyperior"),
T22("catmoose-froslass-26","CatMoose","Malasia",["nieve","defensivo"],"Milotic aguanta en nieve.","Milotic holds on in snow.","Froslass-Mega|Regieleki|Sneasler|Heatran|Rillaboom|Milotic"),
T22("hydra-greninja-26","Hydra123","",["nieve","viento afín"],"Mega Greninja rápido en nieve.","Fast Mega Greninja in snow.","Greninja-Mega|Rillaboom|Sneasler|Regidrago|Talonflame|Ninetales-Alola"),
T22("drinsanity-regis-26","drinsanity211","",["truco especial","defensivo"],"Los Regis con Mega Audino.","The Regis with Mega Audino.","Registeel|Regice|Regidrago|Regieleki|Audino-Mega|Incineroar"),
T22("glitter-gardevoir-26","glitterckvamp","",["campo psíquico","arena"],"Mega Gardevoir con campo psíquico y arena.","Mega Gardevoir with Psychic Terrain and sand.","Sneasler|Indeedee-F|Gardevoir-Mega|Corviknight|Tyranitar-Mega|Excadrill"),
T22("queercrocodile-regidrago-26","QueerCrocodile","",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Regidrago|Whimsicott|Charizard-Mega-Y|Floette-Eternal|Basculegion|Kingambit"),
T22("j29reborn-delphox-26","j29reborn","",["viento afín","equilibrado"],"Mega Delphox rápido con Regidrago.","Fast Mega Delphox with Regidrago.","Delphox-Mega|Staraptor-Mega|Regidrago|Gholdengo|Whimsicott|Farigiraf"),
T22("erinus-latias-26","Erinus","",["nieve","equilibrado"],"Latias en nieve con Mega Staraptor.","Latias in snow with Mega Staraptor.","Regieleki|Ninetales-Alola|Raichu-Mega-X|Latias|Staraptor-Mega|Heatran")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 23 · 2026-12-18 · Ganadores Suckerpunch eventos M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T23=(id,autor,torneo,fecha,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo ganador de "+autor,nombre_en:"Winning team by "+autor,codigo:"",autor,fuente:torneo+" (Suckerpunch eventos)",enlace:"https://suckerpunch.gg/teams/events/",pais:"",fecha,regulacion:"M-D",tipo:"meta",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T23("jnrsalvador-ganador-26","jnrsalvador","Monday Madness","2026-12-15",["equilibrado","ataque total"],"Floette Eterna y Garchomp pegan.","Eternal Floette and Garchomp hit.","Incineroar|Rillaboom|Basculegion|Sneasler|Floette-Eternal|Garchomp"),
T23("brazbr-ganador-26","BrazBR","Monday Madness","2026-12-15",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Whimsicott|Gholdengo|Sneasler|Rillaboom|Charizard|Regidrago"),
T23("shuckle-ganador-26","ShuckleOnlyFan","Tuesday Throwdowns","2026-12-15",["arena","defensivo"],"Arena con Salamence y Sinistcha.","Sand with Salamence and Sinistcha.","Heatran|Tyranitar|Excadrill|Salamence|Sinistcha|Milotic"),
T23("gus-ganador-26","Gus_0Z","Torneo VGC M-D","2026-12-14",["sol","campo psíquico"],"Charizard al sol con campo psíquico.","Charizard in sun with Psychic Terrain.","Whimsicott|Regidrago|Metagross|Sneasler|Indeedee-F|Charizard"),
T23("jackon17-ganador-26","Jackon17","Torneo VGC M-D","2026-12-14",["arena","equilibrado"],"Arena con Staraptor y Gholdengo.","Sand with Staraptor and Gholdengo.","Excadrill|Tyranitar|Primarina|Rillaboom|Staraptor|Gholdengo"),
T23("luisin-ganador-26","luisin","Torneo VGC M-D","2026-12-14",["defensivo","equilibrado"],"Regirock aguanta y Floette Eterna pega.","Regirock holds on and Eternal Floette hits.","Regirock|Rillaboom|Floette-Eternal|Incineroar|Basculegion|Raichu"),
T23("eternalton-ganador-26","eternalton","Torneo VGC M-D","2026-12-13",["equilibrado","ataque total"],"Staraptor y Gholdengo pegan.","Staraptor and Gholdengo hit.","Raichu|Rillaboom|Heatran|Gholdengo|Staraptor|Primarina"),
T23("flaneurx-ganador-26","Flaneurx","Torneo VGC M-D","2026-12-13",["equilibrado","ataque total"],"Metagross y Primarina pegan.","Metagross and Primarina hit.","Basculegion|Rillaboom|Incineroar|Primarina|Raichu|Metagross"),
T23("jaasesin-ganador-26","JAasesin15","Torneo VGC M-D","2026-12-13",["equilibrado","ataque total"],"Salamence y Kingambit pegan.","Salamence and Kingambit hit.","Sneasler|Rillaboom|Salamence|Kingambit|Heatran|Basculegion"),
T23("jp-ganador-26","J_P","Torneo VGC M-D","2026-12-13",["nieve","espacio raro"],"Abomasnow pone nieve y Tauros pega.","Abomasnow sets snow and Tauros hits.","Abomasnow|Raichu|Sylveon|Incineroar|Farigiraf|Tauros-Paldea-Aqua"),
T23("trashstarqueen-ganador-26","trashstarqueen","Torneo VGC M-D","2026-12-14",["nieve","equilibrado"],"Nieve con Kingambit.","Snow with Kingambit.","Froslass|Sneasler|Kingambit|Heatran|Basculegion|Rillaboom")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 24 · 2026-12-18 · Suckerpunch réplicas M-D con ID. Falta: habilidades, objetos, movimientos y puntos. */
const T24=(id,autor,codigo,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo,autor,fuente:"Suckerpunch réplicas M-D",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T24("amikam-charizard-26","amikam_lm","PYBMH0BBC6",["sol","viento afín"],"Charizard al sol y Garchomp rápido.","Charizard in sun and fast Garchomp.","Charizard-Mega-Y|Basculegion|Sneasler|Whimsicott|Kingambit|Garchomp"),
T24("trpkm-heatran-26","TR_PkmChampions","QB5SCXDUCU",["truco especial","equilibrado"],"Mega Heatran con Meowscarada y Annihilape.","Mega Heatran with Meowscarada and Annihilape.","Heatran-Mega|Basculegion|Meowscarada|Annihilape|Aromatisse|Dragapult"),
T24("renijou-glimmora-26","renijou_","AM4GQ63V79",["viento afín","truco especial"],"Mega Glimmora rápido con Tsareena.","Fast Mega Glimmora with Tsareena.","Glimmora-Mega|Typhlosion-Hisui|Primarina|Tsareena|Whimsicott|Regidrago"),
T24("michael-volcarona-26","MichaelderBeste","J4U22L3EL9",["truco especial","equilibrado"],"Volcarona y Tatsugiri con Sylveon.","Volcarona and Tatsugiri with Sylveon.","Tatsugiri|Volcarona|Rillaboom|Sneasler|Kingambit|Sylveon"),
T24("zazido-garchomp-26","zazido02","XNJ8A5Q4F4",["lluvia","equilibrado"],"Lluvia con Mega Garchomp Z y Mimikyu.","Rain with Mega Garchomp Z and Mimikyu.","Garchomp-Mega-Z|Heatran|Pelipper|Rillaboom|Mimikyu|Archaludon"),
T24("ywtatsu-charizard-26","yw_tatsu","7KN8V36VQ0",["sol","viento afín"],"Charizard y Venusaur al sol.","Charizard and Venusaur in sun.","Charizard-Mega-Y|Basculegion|Venusaur|Whimsicott|Kingambit|Garchomp"),
T24("krebs-charizard-26","Krebs","G1RD50XAA2",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Mamoswine|Sneasler|Whimsicott|Kingambit|Regidrago"),
T24("kitwiller-floette-26","KitWillerVGC","60293Q166U",["equilibrado","ataque total"],"Floette Eterna y Mega Garchomp Z pegan.","Eternal Floette and Mega Garchomp Z hit.","Floette-Eternal|Garchomp-Mega-Z|Incineroar|Basculegion|Rillaboom|Metagross"),
T24("desu-froslass-26","DesuVGC","M8VT1BQ6CX",["nieve","equilibrado"],"Nieve con Arcanine de Hisui y Regice.","Snow with Hisuian Arcanine and Regice.","Froslass-Mega|Arcanine-Hisui|Rillaboom|Regice|Sneasler|Garchomp"),
T24("shuuka-dondozo-26","Shuuka","X2L2UK64KC",["nieve","truco especial"],"Dondozo con Tatsugiri en nieve.","Dondozo with Tatsugiri in snow.","Froslass-Mega|Dondozo|Tatsugiri|Regieleki|Regice|Sneasler"),
T24("shuuka-lopunny-26","Shuuka","TCM9K6N1DM",["truco especial","equilibrado"],"Mega Lopunny y Dondozo con Tatsugiri.","Mega Lopunny and Dondozo with Tatsugiri.","Lopunny-Mega|Volcarona|Dondozo|Tatsugiri|Rillaboom|Sylveon"),
T24("barudoru-froslass-26","barudoru","MR1RKKGU6D",["nieve","truco especial"],"Regice y Scrafty en nieve.","Regice and Scrafty in snow.","Froslass-Mega|Heatran|Basculegion|Regieleki|Regice|Scrafty"),
T24("gardevoir377-floette-26","Gardevoir_377","XQSPQ64A4P",["campo psíquico","truco especial"],"Floette Eterna con campo psíquico y Grumpig.","Eternal Floette with Psychic Terrain and Grumpig.","Floette-Eternal|Tatsugiri|Incineroar|Rillaboom|Indeedee-F|Grumpig"),
T24("spyanya-metagross-26","SPY_Anya11","KK70HCJXLP",["sol","equilibrado"],"Torkoal pone sol y Mega Metagross pega.","Torkoal sets sun and Mega Metagross hits.","Metagross-Mega|Torkoal|Basculegion|Rillaboom|Regieleki|Archaludon"),
T24("ribe88-dondozo-26","ribe88","BBH9HTU61W",["nieve","truco especial"],"Dondozo con Tatsugiri en nieve.","Dondozo with Tatsugiri in snow.","Raichu-Mega-Y|Heatran|Dondozo|Tatsugiri|Sneasler|Ninetales-Alola"),
T24("btrickroom-charizard-26","BTrickroomZ","3X2AAUQ57V",["sol","equilibrado"],"Charizard y Venusaur al sol.","Charizard and Venusaur in sun.","Charizard-Mega-Y|Incineroar|Basculegion|Venusaur|Farigiraf|Regidrago"),
T24("justjack-heatran-26","JustJack","75LJ9MRVQH",["campo psíquico","viento afín"],"Regidrago rápido con campo psíquico.","Fast Regidrago with Psychic Terrain.","Heatran|Primarina|Sneasler|Indeedee-F|Whimsicott|Regidrago"),
T24("keonspy-gengar-26","keonspy","93STDHDK8M",["truco especial","equilibrado"],"Mega Gengar y Mega Sceptile con Dondozo.","Mega Gengar and Mega Sceptile with Dondozo.","Gengar-Mega|Sceptile-Mega|Incineroar|Dondozo|Tatsugiri|Jolteon"),
T24("kewltheo-gardevoir-26","KewlTheo","ANLQ869925",["campo psíquico","truco especial"],"Mega Gardevoir con campo psíquico.","Mega Gardevoir with Psychic Terrain.","Gardevoir-Mega|Tatsugiri|Regieleki|Mamoswine|Indeedee-F|Gholdengo"),
T24("pokesky-metagross-26","Poke_Sky39","6QG96A63D9",["campo psíquico","viento afín"],"Mega Metagross con campo psíquico.","Mega Metagross with Psychic Terrain.","Metagross-Mega|Heatran|Sneasler|Indeedee-F|Whimsicott|Regidrago"),
T24("roarboy-froslass-26","RoarBoy","WFMQT9JBAW",["nieve","lluvia"],"Nieve y lluvia con Farigiraf.","Snow and rain with Farigiraf.","Froslass-Mega|Heatran|Pelipper|Primarina|Rillaboom|Farigiraf"),
T24("gworf-charizard-26","Gworf","DYRYMR0VQL",["sol","defensivo"],"Charizard al sol y Mega Meganium aguanta.","Charizard in sun and Mega Meganium holds on.","Charizard-Mega-Y|Meganium-Mega|Arcanine-Hisui|Sneasler|Whimsicott|Kingambit"),
T24("michael-salamence-26","MichaelderBeste","HL8SYBATQ4",["equilibrado","truco especial"],"Mega Salamence y Maushold pegan.","Mega Salamence and Maushold hit.","Raichu-Mega-Y|Salamence-Mega|Armarouge|Primarina|Terrakion|Maushold"),
T24("roasis-froslass-26","roasis","9199SJSYUA",["nieve","equilibrado"],"Volcarona y Regice en nieve.","Volcarona and Regice in snow.","Froslass-Mega|Volcarona|Primarina|Rillaboom|Regice|Terrakion"),
T24("ghiso-froslass-26","Ghiso__","DJXJEHR118",["nieve","equilibrado"],"Nieve con Regice y Sneasler.","Snow with Regice and Sneasler.","Froslass-Mega|Heatran|Basculegion|Rillaboom|Regice|Sneasler"),
T24("ogura-golisopod-26","ogura","W52QG2J5M2",["viento afín","equilibrado"],"Mega Golisopod rápido con Regidrago.","Fast Mega Golisopod with Regidrago.","Golisopod-Mega|Basculegion|Primarina|Whimsicott|Garchomp|Regidrago"),
T24("yanagi-metagross-26","yanagi","E3E7KDJFKN",["equilibrado","truco especial"],"Mega Metagross y Mimikyu pegan.","Mega Metagross and Mimikyu hit.","Metagross-Mega|Heatran|Rillaboom|Sneasler|Mimikyu|Dragonite"),
T24("pacche-gardevoir-26","Pacche","BXFXMCQBD1",["campo psíquico","truco especial"],"Mega Gardevoir con campo psíquico y Flamigo.","Mega Gardevoir with Psychic Terrain and Flamigo.","Gardevoir-Mega|Armarouge|Tsareena|Flamigo|Sneasler|Indeedee-F"),
T24("sarapoke-mawile-26","Sarapoke","836BXVVW31",["equilibrado","ataque total"],"Mega Mawile y Regidrago pegan.","Mega Mawile and Regidrago hit.","Mawile-Mega|Heatran|Rillaboom|Regieleki|Farigiraf|Regidrago"),
T24("sarapoke-latias-26","Sarapoke","1029W2QWCQ",["defensivo","equilibrado"],"Mega Latias y Registeel aguantan.","Mega Latias and Registeel hold on.","Latias-Mega|Volcarona|Rillaboom|Farigiraf|Registeel|Latios")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 25 · 2026-12-18 · Suckerpunch réplicas M-D con ID. Falta: habilidades, objetos, movimientos y puntos. */
const T25=(id,autor,codigo,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo,autor,fuente:"Suckerpunch réplicas M-D",enlace:"https://suckerpunch.gg/teams/replicas/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T25("tanobaum-salamence-26","Tanobaum","A4DXET79V9",["nieve","defensivo"],"Mega Salamence y Regirock en nieve.","Mega Salamence and Regirock in snow.","Salamence-Mega|Heatran|Basculegion|Rillaboom|Regirock|Ninetales-Alola"),
T25("dubiousbulb-metagross-26","dubiousbulb","1CN8TG310X",["viento afín","equilibrado"],"Mega Metagross rápido con Regidrago.","Fast Mega Metagross with Regidrago.","Metagross-Mega|Incineroar|Basculegion|Sneasler|Whimsicott|Regidrago"),
T25("kantoclark-zoroark-26","KantoClark","KDXHL1HP3A",["truco especial","equilibrado"],"Zoroark de Hisui y Corviknight raros.","Odd Hisuian Zoroark and Corviknight.","Raichu-Mega-Y|Sneasler|Zoroark-Hisui|Indeedee|Corviknight|Regidrago"),
T25("eesoch-raichu-26","Eesoch","LP594PV8S3",["viento afín","equilibrado"],"Mega Raichu Y rápido con Regidrago.","Fast Mega Raichu Y with Regidrago.","Raichu-Mega-Y|Heatran|Primarina|Rillaboom|Whimsicott|Regidrago"),
T25("traductor-zangoose-26","TraductorPeron","5QBF937RED",["viento afín","truco especial"],"Zangoose rápido con Regidrago.","Fast Zangoose with Regidrago.","Talonflame|Sneasler|Zangoose|Farigiraf|Sylveon|Regidrago"),
T25("prodsbyfran-staraptor-26","prodsbyfran","36DPYD9TW6",["equilibrado","ataque total"],"Mega Staraptor y Zangoose pegan.","Mega Staraptor and Zangoose hit.","Staraptor-Mega|Incineroar|Primarina|Zangoose|Kingambit|Garchomp"),
T25("chompygm-froslass-26","ChompyGM","REA2QA1XL6",["nieve","equilibrado"],"Nieve con Regice.","Snow with Regice.","Froslass-Mega|Heatran|Rillaboom|Regieleki|Regice|Sneasler"),
T25("nicco-raichu-26","Nicco","C8PHW0KSX1",["nieve","equilibrado"],"Mega Raichu Y en nieve.","Mega Raichu Y in snow.","Raichu-Mega-Y|Heatran|Basculegion|Rillaboom|Kingambit|Ninetales-Alola"),
T25("michael-ampharos-26","MichaelderBeste","VCAYWC0AVD",["equilibrado","truco especial"],"Mega Ampharos y Zangoose pegan.","Mega Ampharos and Zangoose hit.","Ampharos-Mega|Incineroar|Primarina|Rillaboom|Zangoose|Farigiraf"),
T25("ayasakura-camerupt-26","Ayasakura","7YVJ4WB5TD",["espacio raro","truco especial"],"Mega Camerupt lento con Regigigas.","Slow Mega Camerupt with Regigigas.","Camerupt-Mega|Basculegion|Rillaboom|Regigigas|Farigiraf|Regidrago"),
T25("cynthmilotic-camerupt-26","cynthmilotic","5YFWJ3QDF8",["espacio raro","defensivo"],"Mega Camerupt lento y Milotic aguanta.","Slow Mega Camerupt and Milotic holds on.","Camerupt-Mega|Floette-Eternal|Milotic|Rillaboom|Regieleki|Farigiraf"),
T25("voidvgc-floette-26","VoidVGC","U9YD6YLFBA",["truco especial","equilibrado"],"Floette Eterna con Tatsugiri.","Eternal Floette with Tatsugiri.","Floette-Eternal|Tatsugiri|Incineroar|Rillaboom|Sneasler|Gholdengo"),
T25("pikaunite-garchomp-26","pika_unite","D10L8DB49M",["lluvia","equilibrado"],"Lluvia con Mega Garchomp Z.","Rain with Mega Garchomp Z.","Garchomp-Mega-Z|Golisopod-Mega|Heatran|Basculegion|Pelipper|Archaludon"),
T25("fedecampo-scovillain-26","FedeCampo","ALCFLQLD48",["nieve","truco especial"],"Mega Scovillain en nieve.","Mega Scovillain in snow.","Raichu-Mega-X|Scovillain-Mega|Basculegion|Zangoose|Kingambit|Ninetales-Alola"),
T25("pathogen-baxcalibur-26","Pathogen","K50P17XF2G",["equilibrado","ataque total"],"Mega Baxcalibur y Volcarona pegan.","Mega Baxcalibur and Volcarona hit.","Baxcalibur-Mega|Volcarona|Rillaboom|Regieleki|Farigiraf|Regidrago"),
T25("michael-latias-26","MichaelderBeste","335663PKHB",["defensivo","equilibrado"],"Mega Latias y Mega Meganium aguantan.","Mega Latias and Mega Meganium hold on.","Latias-Mega|Meganium-Mega|Basculegion|Lycanroc-Dusk|Sneasler|Kingambit"),
T25("michael-glimmora-26","MichaelderBeste","BS04W7CUY2",["equilibrado","ataque total"],"Mega Glimmora y Mega Staraptor pegan.","Mega Glimmora and Mega Staraptor hit.","Glimmora-Mega|Staraptor-Mega|Heatran|Primarina|Rillaboom|Dragapult"),
T25("sahil-liepard-26","Sahil","800S4YK84G",["sol","truco especial"],"Charizard al sol y Liepard raro.","Charizard in sun and odd Liepard.","Charizard-Mega-Y|Rillaboom|Liepard|Cobalion|Kingambit|Dragonite"),
T25("krebs-raichu-26","Krebs","DQ6EFN16PG",["equilibrado","ataque total"],"Mega Raichu Y y Mega Staraptor pegan.","Mega Raichu Y and Mega Staraptor hit.","Raichu-Mega-Y|Staraptor-Mega|Heatran|Primarina|Rillaboom|Mamoswine"),
T25("alcana-salamence-26","alcana_10906","JVJKWQY4HC",["equilibrado","ataque total"],"Mega Heatran y Mega Salamence pegan.","Mega Heatran and Mega Salamence hit.","Heatran-Mega|Salamence-Mega|Primarina|Rillaboom|Sneasler|Farigiraf"),
T25("cybertron-tyranitar-26","CybertronVGC","KW3TK46M5P",["arena","equilibrado"],"Arena con Mega Salamence.","Sand with Mega Salamence.","Salamence-Mega|Tyranitar-Mega|Heatran|Milotic|Excadrill|Zangoose"),
T25("michael-raichu-26","MichaelderBeste","G8KN2UQTNQ",["nieve","truco especial"],"Annihilape en nieve con Latios.","Annihilape in snow with Latios.","Heatran-Mega|Raichu-Mega-Y|Rillaboom|Annihilape|Ninetales-Alola|Latios"),
T25("cybertron-greninja-26","CybertronVGC","W9GY2UQ8G6",["nieve","equilibrado"],"Greninja y Latias en nieve.","Greninja and Latias in snow.","Heatran-Mega|Greninja|Rillaboom|Sneasler|Ninetales-Alola|Latias"),
T25("ghiso-baxcalibur-26","Ghiso__","GPWRJ7LGFG",["equilibrado","ataque total"],"Mega Baxcalibur y Mega Staraptor pegan.","Mega Baxcalibur and Mega Staraptor hit.","Baxcalibur-Mega|Staraptor-Mega|Heatran|Basculegion|Rillaboom|Regieleki"),
T25("ghiso-garchomp-26","Ghiso__","39RSXG0HF5",["equilibrado","ataque total"],"Mega Garchomp Z y Mega Heatran pegan.","Mega Garchomp Z and Mega Heatran hit.","Garchomp-Mega-Z|Heatran-Mega|Basculegion|Rillaboom|Farigiraf|Sylveon"),
T25("tsubaki-salamence-26","Tsubaki","GS1U05YCDT",["nieve","equilibrado"],"Mega Salamence en nieve.","Mega Salamence in snow.","Froslass-Mega|Salamence-Mega|Heatran|Rillaboom|Regieleki|Kingambit"),
T25("cezario-salamence-26","Cezario","M4E3SMGQMY",["arena","equilibrado"],"Arena con Mega Salamence.","Sand with Mega Salamence.","Salamence-Mega|Tyranitar-Mega|Heatran|Milotic|Rillaboom|Excadrill"),
T25("shuuka-dragonite-26","Shuuka","0A8VHUYB7F",["equilibrado","ataque total"],"Mega Dragonite y Sylveon pegan.","Mega Dragonite and Sylveon hit.","Dragonite-Mega|Heatran|Basculegion|Rillaboom|Sneasler|Sylveon"),
T25("cona-salamence-26","cona","MCJ6EV57XL",["defensivo","equilibrado"],"Floette Eterna y Registeel aguantan.","Eternal Floette and Registeel hold on.","Floette-Eternal|Salamence-Mega|Incineroar|Basculegion|Rillaboom|Registeel"),
T25("chillgatr-charizard-26","chillgatr","BSP54PUX9L",["sol","equilibrado"],"Charizard al sol y Mega Glimmora.","Charizard in sun and Mega Glimmora.","Charizard-Mega-Y|Glimmora-Mega|Primarina|Rillaboom|Kingambit|Latias")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 26 · 2026-12-18 · Suckerpunch réplicas M-D con ID. Falta: habilidades, objetos, movimientos y puntos. */
window.EQUIPOS.unshift(
T25("myoru-floette-26","myoru","GARLCC60C9",["equilibrado","ataque total"],"Floette Eterna y Mega Garchomp Z pegan.","Eternal Floette and Mega Garchomp Z hit.","Floette-Eternal|Garchomp-Mega-Z|Heatran|Rillaboom|Regieleki|Sneasler"),
T25("sarapoke-gardevoir-26","Sarapoke","UH6DBDL67A",["campo psíquico","equilibrado"],"Mega Gardevoir con campo psíquico.","Mega Gardevoir with Psychic Terrain.","Gardevoir-Mega|Heatran|Regieleki|Sneasler|Indeedee-F|Regidrago"),
T25("sarapoke-froslass-26","Sarapoke","RLR40F0B25",["nieve","equilibrado"],"Nieve con Regice y Garchomp.","Snow with Regice and Garchomp.","Froslass-Mega|Heatran|Rillaboom|Regieleki|Regice|Garchomp"),
T25("k2-froslass-26","k2","NYV9SXF3NB",["nieve","equilibrado"],"Mega Salamence en nieve.","Mega Salamence in snow.","Froslass-Mega|Salamence-Mega|Heatran|Basculegion|Rillaboom|Sneasler"),
T25("emirnent-dondozo-26","Emirnent","7CX3LV9CG6",["lluvia","truco especial"],"Dondozo con Tatsugiri en lluvia.","Dondozo with Tatsugiri in rain.","Raichu-Mega-Y|Tatsugiri|Dondozo|Pelipper|Gholdengo|Archaludon"),
T25("osusipoke-charizard-26","osusipoke","7N1X68V3QH",["sol","nieve"],"Charizard al sol y Mega Froslass.","Charizard in sun and Mega Froslass.","Charizard-Mega-Y|Froslass-Mega|Heatran|Rillaboom|Whimsicott|Regidrago"),
T25("digualin-charizard-26","digualin","SWV7BM4W95",["sol","campo psíquico"],"Charizard al sol con campo psíquico.","Charizard in sun with Psychic Terrain.","Charizard-Mega-Y|Primarina|Indeedee-F|Whimsicott|Gholdengo|Regidrago"),
T25("rosenkreutz-dondozo-26","Rosenkreutz","LCEC35YGRR",["nieve","truco especial"],"Dondozo con Tatsugiri en nieve.","Dondozo with Tatsugiri in snow.","Froslass-Mega|Dondozo|Tatsugiri|Glimmora|Regice|Kingambit"),
T25("panda-charizard-26","unironicpanda","CJUBVVNSJL",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Rillaboom|Sneasler|Whimsicott|Gholdengo|Regidrago"),
T25("notjosanchez-heatran-26","notjosanchez","1NPF23UM2B",["truco especial","viento afín"],"Dondozo con Tatsugiri y Mega Heatran.","Dondozo with Tatsugiri and Mega Heatran.","Heatran-Mega|Tatsugiri|Dondozo|Rillaboom|Whimsicott|Garchomp"),
T25("sonmin-charizard-26","sonmin","5X47S6L0WC",["sol","viento afín"],"Charizard al sol con Floette Eterna.","Charizard in sun with Eternal Floette.","Charizard-Mega-Y|Floette-Eternal|Basculegion|Whimsicott|Kingambit|Regidrago"),
T25("tsubaki-absol-26","Tsubaki","F79V69JL98",["campo psíquico","viento afín"],"Mega Absol Z con campo psíquico.","Mega Absol Z with Psychic Terrain.","Absol-Mega-Z|Metagross-Mega|Sneasler|Indeedee|Whimsicott|Regidrago"),
T25("lolwtfitssam-clefable-26","lolwtfitssam","2QNN79EU15",["nieve","defensivo"],"Mega Clefable aguanta en nieve.","Mega Clefable holds on in snow.","Clefable-Mega|Froslass-Mega|Heatran|Rillaboom|Regieleki|Garchomp"),
T25("shine-chimecho-26","SHINE222exp","FF13PDNY88",["truco especial","viento afín"],"Mega Chimecho y Mega Hawlucha raros.","Odd Mega Chimecho and Mega Hawlucha.","Chimecho-Mega|Hawlucha-Mega|Heatran|Cryogonal|Whimsicott|Garchomp"),
T25("shopoke-regigigas-26","shopoke","A3QE719K0R",["truco especial","viento afín"],"Regigigas rápido con Whimsicott.","Fast Regigigas with Whimsicott.","Floette-Eternal|Regieleki|Regigigas|Whimsicott|Garchomp|Regidrago"),
T25("fedecampo-staraptor-26","FedeCampo","RBH3SSVV6A",["viento afín","equilibrado"],"Mega Staraptor rápido con Regidrago.","Fast Mega Staraptor with Regidrago.","Raichu-Mega-Y|Staraptor-Mega|Incineroar|Whimsicott|Gholdengo|Regidrago"),
T25("yakan-charizard-26","yakan","JRFNYAFVLR",["sol","truco especial"],"Charizard al sol y Zangoose.","Charizard in sun and Zangoose.","Charizard-Mega-Y|Mawile|Basculegion|Zangoose|Farigiraf|Garchomp"),
T25("shopoke-floette-26","shopoke","USKT5SNNU0",["viento afín","equilibrado"],"Floette Eterna rápida con Regidrago.","Fast Eternal Floette with Regidrago.","Floette-Eternal|Sneasler|Terrakion|Whimsicott|Sinistcha|Regidrago"),
T25("zeropoke-salamence-26","Zeropoke","8YCLYFL89J",["equilibrado","ataque total"],"Mega Salamence y Sylveon pegan.","Mega Salamence and Sylveon hit.","Salamence-Mega|Heatran|Basculegion|Rillaboom|Sneasler|Sylveon"),
T25("redluc-froslass-26","Redluc2","6WSELM9JTX",["nieve","equilibrado"],"Mega Salamence en nieve.","Mega Salamence in snow.","Froslass-Mega|Salamence-Mega|Heatran|Rillaboom|Regieleki|Sneasler"),
T25("huanyu-heatran-26","huanyu","SYX7920Y88",["viento afín","equilibrado"],"Mega Heatran rápido con Regidrago.","Fast Mega Heatran with Regidrago.","Heatran-Mega|Primarina|Rillaboom|Staraptor|Whimsicott|Regidrago"),
T25("endrik-raichu-26","endrik","C4Q05LPLRT",["equilibrado","ataque total"],"Mega Raichu Y y Mega Salamence pegan.","Mega Raichu Y and Mega Salamence hit.","Raichu-Mega-Y|Salamence-Mega|Heatran|Primarina|Rillaboom|Sneasler"),
T25("ayasakura-raichu-26","Ayasakura","BYXY37HXMP",["defensivo","equilibrado"],"Mega Raichu X y Milotic aguantan.","Mega Raichu X and Milotic hold on.","Raichu-Mega-X|Salamence|Milotic|Rillaboom|Regieleki|Sneasler"),
T25("xander-floette-26","Xander","UP2K9UXP4B",["equilibrado","ataque total"],"Floette Eterna y Latios pegan.","Eternal Floette and Latios hit.","Floette-Eternal|Heatran|Basculegion|Rillaboom|Sneasler|Latios"),
T25("yesmess-charizard-26","YesMess","0EHLN74C95",["sol","truco especial"],"Dondozo con Tatsugiri al sol.","Dondozo with Tatsugiri in sun.","Charizard-Mega-Y|Tatsugiri|Dondozo|Glimmora|Whimsicott|Garchomp"),
T25("arthur-froslass-26","arthur","GS30VP5Y7L",["nieve","equilibrado"],"Nieve con Kingambit y Dragonite.","Snow with Kingambit and Dragonite.","Froslass-Mega|Rillaboom|Regieleki|Sneasler|Kingambit|Dragonite"),
T25("yuki-staraptor-26","yuki","2MTSXHE6YG",["viento afín","equilibrado"],"Mega Staraptor rápido con Regidrago.","Fast Mega Staraptor with Regidrago.","Staraptor-Mega|Heatran|Primarina|Whimsicott|Sinistcha|Regidrago"),
T25("homura-metagross-26","homura","0D0RX3M6M4",["campo psíquico","equilibrado"],"Mega Metagross con campo psíquico.","Mega Metagross with Psychic Terrain.","Metagross-Mega|Basculegion|Regieleki|Sneasler|Indeedee-F|Regidrago"),
T25("obyaourt-froslass-26","obyaourt","YBS71034MD",["nieve","equilibrado"],"Nieve con Sylveon y Regidrago.","Snow with Sylveon and Regidrago.","Froslass-Mega|Heatran|Incineroar|Rillaboom|Sylveon|Regidrago"),
T25("italstallion-glimmora-26","italstallion","SRRPN704UK",["equilibrado","ataque total"],"Mega Glimmora y Latias pegan.","Mega Glimmora and Latias hit.","Glimmora-Mega|Latias|Rillaboom|Regieleki|Sneasler|Gholdengo")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 27 · 2026-12-18 · Suckerpunch réplicas M-D con ID. Falta: habilidades, objetos, movimientos y puntos. */
window.EQUIPOS.unshift(
T25("shuuka-charizard-26","Shuuka","SY6FJB4UU3",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Basculegion|Whimsicott|Sylveon|Garchomp|Regidrago"),
T25("zeen-metagross-26","zeen","JSNQBK3FW6",["campo psíquico","viento afín"],"Mega Metagross con campo psíquico.","Mega Metagross with Psychic Terrain.","Metagross-Mega|Basculegion-F|Sneasler|Indeedee-F|Whimsicott|Regidrago"),
T25("sectonia-latios-26","Sectonia","3PDB11540P",["defensivo","equilibrado"],"Mega Latios y Milotic aguantan.","Mega Latios and Milotic hold on.","Latios-Mega|Raichu-Mega-Y|Heatran|Milotic|Rillaboom|Sylveon"),
T25("rirunnpapa-charizard-26","rirunnpapa","2UG6PUD10X",["sol","campo psíquico"],"Charizard al sol con campo psíquico.","Charizard in sun with Psychic Terrain.","Charizard-Mega-Y|Gardevoir|Zangoose|Indeedee-F|Whimsicott|Regidrago"),
T25("dodoriosiriru-liepard-26","dodoriosiriru","9QR79HC2JN",["truco especial","equilibrado"],"Liepard raro con Regidrago.","Odd Liepard with Regidrago.","Rillaboom|Liepard|Farigiraf|Gholdengo|Kingambit|Regidrago"),
T25("arachnitekt-dondozo-26","arachnitekt","MCNP91V84Y",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Kingambit.","Dondozo with Tatsugiri and Kingambit.","Tatsugiri|Incineroar|Dondozo|Rillaboom|Farigiraf|Kingambit"),
T25("chael-dondozo-26","Chael","K85UFMQ6PP",["lluvia","truco especial"],"Dondozo con Tatsugiri en lluvia.","Dondozo with Tatsugiri in rain.","Gengar|Incineroar|Dondozo|Politoed|Tatsugiri|Rillaboom"),
T25("owen-floette-26","owen","6U08HCMPKU",["truco especial","equilibrado"],"Floette Eterna con Zoroark de Hisui.","Eternal Floette with Hisuian Zoroark.","Floette-Eternal|Tatsugiri|Rillaboom|Sneasler|Zoroark-Hisui|Dragonite"),
T25("supernova-golisopod-26","SuperNova","1LN8H6KHB8",["lluvia","viento afín"],"Mega Golisopod en lluvia.","Mega Golisopod in rain.","Golisopod-Mega|Raichu-Mega-Y|Pelipper|Terrakion|Whimsicott|Archaludon"),
T25("shaikh-froslass-26","shaikhvgc786","DE32NV4DE5",["nieve","equilibrado"],"Mega Raichu Y en nieve.","Mega Raichu Y in snow.","Froslass-Mega|Raichu-Mega-Y|Heatran|Basculegion|Rillaboom|Sneasler"),
T25("cranberry-charizard-26","Cranberry","LNQQH76MW6",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Raichu-Mega-Y|Terrakion|Whimsicott|Gholdengo|Regidrago"),
T25("danyul-charizard-26","Danyul","AKAWUJAMVS",["sol","truco especial"],"Dondozo con Tatsugiri al sol.","Dondozo with Tatsugiri in sun.","Charizard-Mega-Y|Tatsugiri|Dondozo|Terrakion|Whimsicott|Gholdengo"),
T25("wyat-raichu-26","Wyat","YGQXVS0N20",["viento afín","equilibrado"],"Mega Raichu Y rápido con Regidrago.","Fast Mega Raichu Y with Regidrago.","Raichu-Mega-Y|Incineroar|Basculegion|Whimsicott|Gholdengo|Regidrago"),
T25("chalda-latios-26","Chalda","HJMSV5DUQ2",["campo psíquico","truco especial"],"Mega Latios con campo psíquico y Dondozo.","Mega Latios with Psychic Terrain and Dondozo.","Latios-Mega|Tatsugiri|Armarouge|Dondozo|Annihilape|Indeedee-F"),
T25("slimvali-floette-26","SlimVali","HF71SJ7CCV",["truco especial","equilibrado"],"Floette Eterna y Espathra raros.","Odd Eternal Floette and Espathra.","Floette-Eternal|Heatran-Mega|Incineroar|Basculegion|Rillaboom|Espathra"),
T25("castillo-froslass-26","Castillo","RS2KRV506R",["nieve","equilibrado"],"Nieve con Garchomp.","Snow with Garchomp.","Froslass-Mega|Heatran|Primarina|Rillaboom|Regieleki|Garchomp"),
T25("hanadynamo-golisopod-26","hanadynamo","11CASL552Y",["lluvia","truco especial"],"Mega Golisopod en lluvia con Dondozo.","Mega Golisopod in rain with Dondozo.","Golisopod-Mega|Tatsugiri|Dondozo|Pelipper|Sneasler|Archaludon"),
T25("ogalbina-charizard-26","og_albina","VY125UDV9L",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Whimsicott|Farigiraf|Gholdengo|Kingambit|Regidrago"),
T25("tycaniest-heatran-26","tycaniest","N983GA0MYH",["equilibrado","ataque total"],"Mega Heatran y Latios pegan.","Mega Heatran and Latios hit.","Heatran-Mega|Basculegion|Primarina|Rillaboom|Garchomp|Latios"),
T25("shio-charizard-26","Shio","W89MW7EUCC",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Glimmora|Sneasler|Whimsicott|Garchomp|Regidrago"),
T25("aki-starmie-26","aki","HLR90WJJ4Q",["pantallas","truco especial"],"Mega Starmie y Regigigas raros.","Odd Mega Starmie and Regigigas.","Starmie-Mega|Regigigas|Sinistcha|Grimmsnarl|Archaludon|Dragapult"),
T25("nexonus-froslass-26","nexonus","8DX9S7X6K7",["nieve","viento afín"],"Mega Garchomp Z en nieve.","Mega Garchomp Z in snow.","Froslass-Mega|Garchomp-Mega-Z|Heatran|Rillaboom|Whimsicott|Regidrago"),
T25("lorcy-raichu-26","lorcy","C95YS8L5PU",["equilibrado","ataque total"],"Mega Raichu Y y Mega Staraptor pegan.","Mega Raichu Y and Mega Staraptor hit.","Raichu-Mega-Y|Staraptor-Mega|Heatran|Primarina|Rillaboom|Gholdengo"),
T25("jacobskraw-froslass-26","JacobSkraw","UHF9SGDV2J",["nieve","equilibrado"],"Nieve con Sneasler.","Snow with Sneasler.","Froslass-Mega|Heatran|Basculegion|Rillaboom|Regieleki|Sneasler"),
T25("cona-floette-26","cona","PU76NARVAX",["viento afín","equilibrado"],"Floette Eterna rápida con Mega Salamence.","Fast Eternal Floette with Mega Salamence.","Floette-Eternal|Salamence-Mega|Heatran|Basculegion|Sneasler|Whimsicott"),
T25("piyolily-gardevoir-26","PiyoLily","NUYMUXX0MA",["campo psíquico","viento afín"],"Mega Gardevoir con campo psíquico.","Mega Gardevoir with Psychic Terrain.","Gardevoir-Mega|Armarouge|Basculegion-F|Indeedee-F|Whimsicott|Regidrago"),
T25("piyolily-latias-26","PiyoLily","C410VDNY9C",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Kommo-o.","Dondozo with Tatsugiri and Kommo-o.","Latias|Dondozo|Tatsugiri|Rillaboom|Flamigo|Kommo-o"),
T25("joeux-latias-26","JoeUX9","JEWEGR3QQ8",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Mega Metagross.","Dondozo with Tatsugiri and Mega Metagross.","Latias|Dondozo|Tatsugiri|Flamigo|Glimmora|Metagross"),
T25("xenagaming-charizard-26","Xenagaming","X20A0S27HR",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Gengar|Rillaboom|Terrakion|Whimsicott|Regidrago"),
T25("newcon-floette-26","Newcon8","XR1F1FBEL7",["viento afín","equilibrado"],"Floette Eterna rápida con Garchomp.","Fast Eternal Floette with Garchomp.","Floette-Eternal|Heatran-Mega|Basculegion|Whimsicott|Kingambit|Garchomp"),
T25("yunittoyuni-metagross-26","Yunittoyuni","Q53WN2XMX3",["sol","espacio raro"],"Torkoal pone sol y Mega Metagross pega.","Torkoal sets sun and Mega Metagross hits.","Metagross-Mega|Torkoal|Venusaur|Sneasler|Farigiraf|Regidrago"),
T25("playmaker-gardevoir-26","PlaymakerYoum","6CJC227HT3",["campo psíquico","equilibrado"],"Mega Gardevoir con campo psíquico.","Mega Gardevoir with Psychic Terrain.","Gardevoir-Mega|Armarouge|Primarina|Sneasler|Indeedee-F|Regidrago"),
T25("yukipkmon-floette-26","yuki_pkmon","67Y2H5WFXS",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Floette Eterna.","Dondozo with Tatsugiri and Eternal Floette.","Floette-Eternal|Tatsugiri|Heatran|Dondozo|Rillaboom|Regieleki"),
T25("chyrwill-charizard-26","ChyrWill","HNLMRS7FB4",["sol","campo psíquico"],"Charizard al sol con campo psíquico.","Charizard in sun with Psychic Terrain.","Charizard-Mega-Y|Metagross|Glimmora|Indeedee-F|Whimsicott|Regidrago"),
T25("elm-charizard-26","elm","3WR6JUQP5W",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Heatran|Rillaboom|Whimsicott|Garchomp|Regidrago"),
T25("luixen-floette-26","LuixenS","6LBHS9STH2",["viento afín","equilibrado"],"Floette Eterna rápida con Regidrago.","Fast Eternal Floette with Regidrago.","Floette-Eternal|Incineroar|Rillaboom|Whimsicott|Gholdengo|Regidrago"),
T25("castorbrown-gengar-26","Castorbrown","SC5W5XX3JX",["nieve","equilibrado"],"Mega Gengar y Cobalion en nieve.","Mega Gengar and Cobalion in snow.","Gengar-Mega|Heatran|Rillaboom|Cobalion|Ninetales-Alola|Latias")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 28 · 2026-12-18 · PokeReplicas M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T28=(id,autor,pais,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo:"",autor,fuente:"PokeReplicas",enlace:"https://pokemonchampionsreplicateams.com/",pais,fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T28("zeen-armarouge-26","zeen172M","",["campo psíquico","equilibrado"],"Armarouge con campo psíquico y Mega Salamence.","Armarouge with Psychic Terrain and Mega Salamence.","Armarouge|Salamence-Mega|Primarina|Regidrago|Sneasler|Indeedee-F"),
T28("absolian-latios-26","theabsolian8557","",["equilibrado","ataque total"],"Mega Latios y Garchomp pegan.","Mega Latios and Garchomp hit.","Latios-Mega|Sneasler|Indeedee|Garchomp|Basculegion|Regieleki"),
T28("pokereplicas-emolga-26","PokeReplicas","",["truco especial","equilibrado"],"Emolga raro con Dondozo y Tatsugiri.","Odd Emolga with Dondozo and Tatsugiri.","Dondozo|Tatsugiri|Delphox|Sneasler|Emolga|Kingambit"),
T28("yanagi-registeel-26","yanagiT_poke","",["lluvia","defensivo"],"Registeel aguanta en lluvia.","Registeel holds on in rain.","Registeel|Grimmsnarl|Basculegion|Politoed|Latias|Kangaskhan"),
T28("sarox-latios-26","Sarox","",["nieve","truco especial"],"Mega Latios en nieve con Flamigo.","Mega Latios in snow with Flamigo.","Latios-Mega|Heatran|Raichu|Ninetales-Alola|Rillaboom|Flamigo"),
T28("battleroom-cobalion-26","BattleRoom","",["arena","equilibrado"],"Cobalion en arena con Volcarona.","Cobalion in sand with Volcarona.","Cobalion|Rillaboom|Tyranitar|Salamence|Volcarona|Excadrill"),
T28("thiago-lucario-26","Thiago Flores","Brasil",["espacio raro","equilibrado"],"Mega Lucario y Camerupt lentos.","Slow Mega Lucario and Camerupt.","Lucario-Mega|Indeedee|Farigiraf|Camerupt|Sylveon|Manectric"),
T28("cona-floette-26","cona","",["viento afín","equilibrado"],"Floette Eterna rápida con Mega Salamence.","Fast Eternal Floette with Mega Salamence.","Heatran|Basculegion|Sneasler|Floette-Eternal|Whimsicott|Salamence-Mega"),
T28("alemania-sableye-26","2.0","Alemania",["truco especial","equilibrado"],"Sableye raro con Tatsugiri.","Odd Sableye with Tatsugiri.","Sableye|Volcarona|Rillaboom|Archaludon|Tatsugiri|Floette-Eternal"),
T28("pokereplicas-arena-26","PokeReplicas","",["arena","equilibrado"],"Arena con Heatran y Latios.","Sand with Heatran and Latios.","Tyranitar|Heatran|Garchomp|Latios|Rillaboom|Houndstone"),
T28("mattyivgc-regirock-26","MattyiVGC","",["defensivo","equilibrado"],"Regirock aguanta y Floette Eterna pega.","Regirock holds on and Eternal Floette hits.","Incineroar|Regirock|Basculegion|Rillaboom|Raichu|Floette-Eternal")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Tanda 29 · 2026-12-18 · PokeReplicas M-D. Falta: habilidades, objetos, movimientos y puntos; ID solo donde consta. */
const T29=(id,autor,pais,codigo,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo,autor,fuente:"PokeReplicas",enlace:"https://pokemonchampionsreplicateams.com/",pais,fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+(codigo?" Falta: habilidades, objetos, movimientos y puntos.":" Falta: ID, habilidades, objetos, movimientos y puntos."),frase_en:frase_en+(codigo?" Missing: abilities, items, moves and stat points.":" Missing: ID, abilities, items, moves and stat points."),salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T29("hoshinjosh-greninja-26","HoshinJosh","","YAVFQWRWPP",["equilibrado","ataque total"],"Greninja y Mega Salamence pegan.","Greninja and Mega Salamence hit.","Salamence-Mega|Heatran|Rillaboom|Greninja|Primarina|Gholdengo"),
T29("wolfglick-ninetales-26","Wolf Glick","","",["nieve","equilibrado"],"Nieve con Garchomp.","Snow with Garchomp.","Ninetales-Alola|Heatran|Garchomp|Regieleki|Rillaboom|Basculegion"),
T29("tatsugiri-menace-26","PokeReplicas","","",["lluvia","truco especial"],"Tatsugiri en lluvia con Floette Eterna.","Tatsugiri in rain with Eternal Floette.","Floette-Eternal|Sneasler|Tatsugiri|Rillaboom|Gholdengo|Pelipper"),
T29("natutou-hatterene-26","natutou","","",["nieve","espacio raro"],"Hatterene lenta en nieve.","Slow Hatterene in snow.","Heatran|Hatterene|Garchomp|Sinistcha|Froslass|Zangoose"),
T29("zeen-metagross-26","zeen172M","","",["campo psíquico","viento afín"],"Mega Metagross con campo psíquico.","Mega Metagross with Psychic Terrain.","Regidrago|Sneasler|Whimsicott|Metagross-Mega|Indeedee-F|Basculegion-F"),
T29("rievalencia-pikachu-26","Rie Valencia","Filipinas","",["sol","viento afín"],"Pikachu raro al sol con Charizard.","Odd Pikachu in sun with Charizard.","Pikachu|Raichu|Whimsicott|Staraptor|Venusaur|Charizard"),
T29("zangoose-threat-26","PokeReplicas","","",["arena","equilibrado"],"Zangoose en arena.","Zangoose in sand.","Salamence|Tyranitar|Excadrill|Zangoose|Heatran|Milotic"),
T29("hoshinjosh-zangoose-26","HoshinJosh","","",["equilibrado","ataque total"],"Zangoose y Latios pegan.","Zangoose and Latios hit.","Heatran|Rillaboom|Latios|Zangoose|Primarina|Gholdengo"),
T29("lucidviolet-mimikyu-26","lucid_violet","","",["lluvia","truco especial"],"Mimikyu raro en lluvia.","Odd Mimikyu in rain.","Mimikyu|Golisopod|Rotom-Wash|Azumarill|Heatran|Latias"),
T29("battleroom-regigigas-26","BattleRoom","","",["pantallas","truco especial"],"Regigigas con pantallas de Grimmsnarl.","Regigigas with Grimmsnarl screens.","Regigigas|Starmie|Grimmsnarl|Sinistcha|Archaludon|Dragapult"),
T29("battleroom-zangoose-26","BattleRoom","","",["equilibrado","ataque total"],"Zangoose y Mega Salamence pegan.","Zangoose and Mega Salamence hit.","Salamence-Mega|Heatran|Basculegion|Zangoose|Rillaboom|Sneasler"),
T29("battleroom-cobalion-26","BattleRoom","","",["nieve","equilibrado"],"Cobalion en nieve con Mega Gengar.","Cobalion in snow with Mega Gengar.","Cobalion|Rillaboom|Heatran|Ninetales-Alola|Gengar-Mega|Latias"),
T29("battleroom-latias-26","BattleRoom","","",["defensivo","equilibrado"],"Mega Latias y Registeel aguantan.","Mega Latias and Registeel hold on.","Latias-Mega|Volcarona|Rillaboom|Farigiraf|Registeel|Latios"),
T29("battleroom-godcore-26","BattleRoom","","",["viento afín","equilibrado"],"Mega Raichu Y rápido con Regidrago.","Fast Mega Raichu Y with Regidrago.","Raichu-Mega-Y|Heatran|Primarina|Rillaboom|Whimsicott|Regidrago"),
T29("battleroom-heatran-26","BattleRoom","","",["equilibrado","ataque total"],"Mega Heatran y Mega Salamence pegan.","Mega Heatran and Mega Salamence hit.","Heatran-Mega|Salamence-Mega|Primarina|Rillaboom|Sneasler|Farigiraf"),
T29("megaheatran-ninetales-26","PokeReplicas","","",["nieve","equilibrado"],"Mega Heatran en nieve.","Mega Heatran in snow.","Heatran-Mega|Ninetales-Alola|Basculegion|Rillaboom|Sneasler|Latias"),
T29("jeans-heatran-26","Jeans","","",["nieve","equilibrado"],"Mega Heatran en nieve con Garchomp.","Mega Heatran in snow with Garchomp.","Heatran-Mega|Ninetales-Alola|Rillaboom|Garchomp|Sneasler|Basculegion"),
T29("justintang-regidrago-26","Justin Tang","","",["viento afín","equilibrado"],"Regidrago rápido con Whimsicott.","Fast Regidrago with Whimsicott.","Regidrago|Sneasler|Whimsicott|Metagross|Indeedee-F|Basculegion"),
T29("megaheatran-latios-26","PokeReplicas","","",["equilibrado","ataque total"],"Mega Heatran y Latios pegan.","Mega Heatran and Latios hit.","Heatran-Mega|Basculegion|Primarina|Rillaboom|Garchomp|Latios")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
/* Corrección: id únicos si se repiten. */
(()=>{const v=new Set();window.EQUIPOS.forEach((e,i)=>{if(v.has(e.id))e.id=e.id+"-"+(i+1);v.add(e.id);});})();
/* Tanda 30 · 2026-12-18 · ChampTeams comunidad M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T30=(id,autor,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo:"",autor,fuente:"ChampTeams",enlace:"https://champteams.gg/browse",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T30("matthewb-charizard-26","Matthew B.",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Regidrago|Whimsicott|Gholdengo|Primarina|Rillaboom"),
T30("samuelv-floette-26","Samuel V.",["equilibrado","ataque total"],"Floette Eterna y Mega Garchomp Z pegan.","Eternal Floette and Mega Garchomp Z hit.","Floette-Eternal|Garchomp-Mega-Z|Incineroar|Basculegion|Rillaboom|Sneasler"),
T30("aisha-froslass-26","Aisha K.",["nieve","equilibrado"],"Nieve con Regice.","Snow with Regice.","Froslass-Mega|Heatran|Rillaboom|Regieleki|Regice|Sneasler"),
T30("diegom-salamence-26","Diego M.",["equilibrado","ataque total"],"Mega Salamence y Mega Raichu Y pegan.","Mega Salamence and Mega Raichu Y hit.","Salamence-Mega|Raichu-Mega-Y|Heatran|Primarina|Rillaboom|Sneasler"),
T30("luciaf-gengar-26","Lucía F.",["nieve","truco especial"],"Mega Gengar y Snorlax en nieve.","Mega Gengar and Snorlax in snow.","Gengar-Mega|Hawlucha-Mega|Incineroar|Rillaboom|Snorlax|Ninetales-Alola"),
T30("kenji-dondozo-26","Kenji T.",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Mega Camerupt.","Dondozo with Tatsugiri and Mega Camerupt.","Camerupt-Mega|Dondozo|Tatsugiri|Gourgeist|Flamigo|Mimikyu"),
T30("sofiar-lluvia-26","Sofía R.",["lluvia","ataque total"],"Mega Golisopod en lluvia.","Mega Golisopod in rain.","Golisopod-Mega|Pelipper|Archaludon|Basculegion|Raichu-Mega-Y|Sneasler"),
T30("omars-mrmime-26","Omar S.",["campo psíquico","truco especial"],"Mr. Mime raro con campo psíquico.","Odd Mr. Mime with Psychic Terrain.","Gardevoir-Mega|Indeedee-F|Mr. Mime|Heatran|Rillaboom|Regidrago"),
T30("emilyw-venusaur-26","Emily W.",["sol","defensivo"],"Mega Venusaur al sol aguanta.","Mega Venusaur in sun holds on.","Charizard-Mega-Y|Venusaur-Mega|Whimsicott|Garchomp|Basculegion|Incineroar"),
T30("noahp-regigigas-26","Noah P.",["truco especial","viento afín"],"Regigigas rápido con Whimsicott.","Fast Regigigas with Whimsicott.","Regigigas|Whimsicott|Floette-Eternal|Garchomp|Regieleki|Regidrago")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
(()=>{const v=new Set();window.EQUIPOS.forEach((e,i)=>{if(v.has(e.id))e.id=e.id+"-"+(i+1);v.add(e.id);});})();
/* Tanda 31 · 2026-12-18 · MetaVGC equipos únicos M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
const T31=(id,autor,estilos,frase,frase_en,mons)=>({id,nombre:"Equipo de "+autor,nombre_en:"Team by "+autor,codigo:"",autor,fuente:"MetaVGC",enlace:"https://metavgc.com/",pais:"",fecha:"2026-12-18",regulacion:"M-D",tipo:"raro",estilos,dificultad:2,frase:frase+" Falta: ID, habilidades, objetos, movimientos y puntos.",frase_en:frase_en+" Missing: ID, abilities, items, moves and stat points.",salida:[],detras:[],equipo:mons.split("|").join("\n\n")});
window.EQUIPOS.unshift(
T31("flaneurx-rotom-26","Flaneurx",["sol","truco especial"],"Rotom Lavadora raro al sol.","Odd Wash Rotom in sun.","Rotom-Wash|Garchomp|Jolteon|Charizard-Mega-Y|Gliscor|Sceptile-Mega"),
T31("gaergaeaf-victreebel-26","gaergaeaf",["sol","truco especial"],"Mega Victreebel al sol.","Mega Victreebel in sun.","Victreebel-Mega|Mawile-Mega|Torkoal|Drampa|Hatterene|Indeedee-F"),
T31("fizzy14-beedrill-26","Fizzy14",["viento afín","ataque total"],"Mega Beedrill rápido con Whimsicott.","Fast Mega Beedrill with Whimsicott.","Beedrill-Mega|Heatran-Mega|Rillaboom|Whimsicott|Farigiraf|Regidrago"),
T31("kbz33-charizard-26","kbz33",["sol","nieve"],"Charizard al sol y nieve a la vez.","Charizard in sun and snow together.","Charizard-Mega-Y|Raichu-Mega-Y|Incineroar|Rillaboom|Garchomp|Ninetales-Alola"),
T31("forblaze-dondozo-26","Forblaze",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Mega Scizor.","Dondozo with Tatsugiri and Mega Scizor.","Dondozo|Tatsugiri|Scizor-Mega|Flamigo|Regieleki|Heatran"),
T31("celli1904-avalugg-26","Celli1904",["espacio raro","defensivo"],"Avalugg de Hisui lento con Farigiraf.","Slow Hisuian Avalugg with Farigiraf.","Heatran-Mega|Avalugg-Hisui|Sylveon|Rillaboom|Staraptor|Farigiraf"),
T31("rreignstar-regice-26","Rreignstar",["nieve","truco especial"],"Regice y Porygon-Z en nieve.","Regice and Porygon-Z in snow.","Regice|Porygon-Z|Heatran|Abomasnow|Sinistcha|Machamp"),
T31("pokenuel7-glimmora-26","pokenuel7",["sol","campo psíquico"],"Mega Glimmora al sol con campo psíquico.","Mega Glimmora in sun with Psychic Terrain.","Charizard-Mega-Y|Whimsicott|Glimmora-Mega|Indeedee-F|Regidrago|Floette-Eternal"),
T31("bierkasten-dondozo-26","bierkasten_michi",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Flamigo.","Dondozo with Tatsugiri and Flamigo.","Dondozo|Tatsugiri|Flamigo|Lucario|Gengar|Gholdengo"),
T31("lssjace35-staraptor-26","LSSJace35",["equilibrado","ataque total"],"Mega Staraptor y Gholdengo pegan.","Mega Staraptor and Gholdengo hit.","Heatran|Staraptor-Mega|Primarina|Rillaboom|Raichu-Mega-Y|Gholdengo"),
T31("lollievgc-zangoose-26","LollieVGC",["equilibrado","ataque total"],"Zangoose y Mega Dragonite pegan.","Zangoose and Mega Dragonite hit.","Zangoose|Garchomp|Kingambit|Dragonite-Mega|Delphox-Mega|Basculegion"),
T31("kotori-zangoose-26","Kotori",["viento afín","truco especial"],"Zangoose rápido con Tatsugiri.","Fast Zangoose with Tatsugiri.","Zangoose|Whimsicott|Gholdengo|Tatsugiri|Regieleki|Dragonite"),
T31("scubbs-regirock-26","Scubbs",["espacio raro","defensivo"],"Regirock y Mega Camerupt lentos.","Slow Regirock and Mega Camerupt.","Regirock|Farigiraf|Rillaboom|Camerupt-Mega|Sylveon|Conkeldurr"),
T31("vishnu21-latios-26","vishnu21",["nieve","truco especial"],"Latios y Annihilape en nieve.","Latios and Annihilape in snow.","Latios|Annihilape|Raichu-Mega-Y|Rillaboom|Ninetales-Alola|Heatran-Mega"),
T31("xenonv-zangoose-26","XenonV",["equilibrado","truco especial"],"Zangoose y Dondozo con Farigiraf.","Zangoose and Dondozo with Farigiraf.","Zangoose|Farigiraf|Regidrago|Heatran-Mega|Rillaboom|Dondozo"),
T31("jajabe-arena-26","JaJabe",["arena","equilibrado"],"Arena con Mega Salamence.","Sand with Mega Salamence.","Salamence-Mega|Tyranitar-Mega|Excadrill|Zangoose|Heatran|Milotic"),
T31("skullm1x1-volcarona-26","Skullm1x1",["nieve","equilibrado"],"Kommo-o y Volcarona en nieve.","Kommo-o and Volcarona in snow.","Regieleki|Froslass-Mega|Rillaboom|Kommo-o|Incineroar|Volcarona"),
T31("mrada-heatran-26","M_rada",["viento afín","equilibrado"],"Mega Heatran rápido con Garchomp.","Fast Mega Heatran with Garchomp.","Heatran-Mega|Incineroar|Garchomp|Whimsicott|Rillaboom|Basculegion"),
T31("chairmanr-regice-26","Chairman R",["nieve","truco especial"],"Regice y Scrafty en nieve.","Regice and Scrafty in snow.","Regieleki|Froslass|Regice|Heatran|Basculegion|Scrafty"),
T31("shaikhvgc786-flamigo-26","shaikhvgc786",["truco especial","equilibrado"],"Flamigo raro con Mega Gengar.","Odd Flamigo with Mega Gengar.","Flamigo|Gengar-Mega|Primarina|Farigiraf|Regidrago|Incineroar")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
(()=>{const v=new Set();window.EQUIPOS.forEach((e,i)=>{if(v.has(e.id))e.id=e.id+"-"+(i+1);v.add(e.id);});})();
/* Tanda 32 · 2026-12-18 · MetaVGC equipos únicos M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
window.EQUIPOS.unshift(
T31("serosmurf-victreebel-26","SeroSmurf",["sol","truco especial"],"Mega Victreebel al sol.","Mega Victreebel in sun.","Victreebel-Mega|Mawile-Mega|Torkoal|Drampa|Hatterene|Indeedee-F"),
T31("nirvana-dondozo-26","NIRVANA",["lluvia","truco especial"],"Dondozo con Tatsugiri en lluvia.","Dondozo with Tatsugiri in rain.","Dondozo|Tatsugiri|Grimmsnarl|Archaludon|Pelipper|Garchomp"),
T31("gaergaeaf-beedrill-26","gaergaeaf",["campo psíquico","truco especial"],"Mega Beedrill con campo psíquico.","Mega Beedrill with Psychic Terrain.","Charizard|Beedrill-Mega|Leafeon|Espeon|Indeedee-F|Hydreigon"),
T31("fizzy14-scovillain-26","Fizzy14",["sol","truco especial"],"Mega Scovillain al sol.","Mega Scovillain in sun.","Charizard|Whimsicott|Mudsdale|Mamoswine|Rotom-Wash|Scovillain-Mega"),
T31("kbz33-aegislash-26","kbz33",["sol","truco especial"],"Aegislash raro al sol.","Odd Aegislash in sun.","Charizard|Aegislash|Leafeon|Mudsdale|Farigiraf|Hydreigon"),
T31("forblaze-hippowdon-26","Forblaze",["arena","defensivo"],"Hippowdon pone arena y Toxapex aguanta.","Hippowdon sets sand and Toxapex holds on.","Whimsicott|Staraptor|Hippowdon|Scovillain|Toxapex|Goodra"),
T31("celli1904-scizor-26","Celli1904",["equilibrado","truco especial"],"Mega Scizor y Ceruledge pegan.","Mega Scizor and Ceruledge hit.","Scizor-Mega|Mamoswine|Staraptor|Gyarados|Ceruledge|Latias-Mega"),
T31("rreignstar-pyroar-26","Rreignstar",["equilibrado","truco especial"],"Mega Pyroar y Krookodile pegan.","Mega Pyroar and Krookodile hit.","Staraptor|Pyroar-Mega|Rillaboom|Rotom-Wash|Scizor|Krookodile"),
T31("pokenuel7-grumpig-26","pokenuel7",["truco especial","equilibrado"],"Grumpig raro con Kommo-o.","Odd Grumpig with Kommo-o.","Gholdengo|Salamence|Grumpig|Weavile|Tinkaton|Kommo-o"),
T31("bierkasten-vanilluxe-26","bierkasten_michi",["nieve","truco especial"],"Vanilluxe raro en nieve.","Odd Vanilluxe in snow.","Metagross|Vanilluxe|Ceruledge|Palafin|Rillaboom|Altaria-Mega"),
T31("lssjace35-tyranitar-26","LSSJace35",["arena","defensivo"],"Arena con Corviknight aguantando.","Sand with Corviknight holding on.","Tyranitar|Garchomp|Corviknight|Houndstone|Zoroark|Cobalion"),
T31("lollievgc-eelektross-26","LollieVGC",["truco especial","viento afín"],"Mega Eelektross rápido con Regigigas.","Fast Mega Eelektross with Regigigas.","Eelektross-Mega|Wyrdeer|Whimsicott|Regigigas|Hippowdon|Falinks-Mega"),
T31("kotori-vanilluxe-26","Kotori",["nieve","truco especial"],"Vanilluxe y Vivillon en nieve.","Vanilluxe and Vivillon in snow.","Garchomp-Mega-Z|Vanilluxe|Annihilape|Persian|Vivillon|Manectric-Mega"),
T31("scubbs-ampharos-26","Scubbs",["nieve","truco especial"],"Mega Ampharos en nieve.","Mega Ampharos in snow.","Ampharos-Mega|Incineroar|Cofagrigus|Abomasnow|Raichu|Zoroark"),
T31("vishnu21-aurorus-26","vishnu21",["nieve","truco especial"],"Aurorus raro en nieve.","Odd Aurorus in snow.","Aurorus|Heatran-Mega|Rotom-Frost|Sinistcha|Scrafty-Mega|Grumpig"),
T31("xenonv-pidgeot-26","XenonV",["truco especial","equilibrado"],"Mega Pidgeot y Flygon pegan.","Mega Pidgeot and Flygon hit.","Pidgeot-Mega|Raichu|Porygon-Z|Flygon|Chandelure|Rillaboom"),
T31("jajabe-tinkaton-26","JaJabe",["truco especial","equilibrado"],"Tinkaton raro con Tauros.","Odd Tinkaton with Tauros.","Tinkaton|Raichu|Altaria|Conkeldurr|Tauros-Paldea-Blaze|Farigiraf"),
T31("skullm1x1-kommo-26","Skullm1x1",["campo psíquico","equilibrado"],"Kommo-o con campo psíquico.","Kommo-o with Psychic Terrain.","Indeedee-F|Kommo-o|Dragonite|Archaludon|Palafin|Gengar-Mega"),
T31("mrada-gengar-26","M_rada",["truco especial","defensivo"],"Mega Gengar y Snorlax aguantan.","Mega Gengar and Snorlax hold on.","Gengar-Mega|Snorlax|Incineroar|Scrafty|Dragonite|Rillaboom"),
T31("chairmanr-feraligatr-26","Chairman R",["truco especial","equilibrado"],"Mega Feraligatr y Florges pegan.","Mega Feraligatr and Florges hit.","Rillaboom|Persian|Gengar|Feraligatr-Mega|Florges|Scrafty")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
(()=>{const v=new Set();window.EQUIPOS.forEach((e,i)=>{if(v.has(e.id))e.id=e.id+"-"+(i+1);v.add(e.id);});})();
/* Tanda 33 · 2026-12-18 · MetaVGC equipos únicos M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
window.EQUIPOS.unshift(
T31("shaikh-vivillon-26","shaikhvgc786",["campo psíquico","truco especial"],"Vivillon raro con campo psíquico.","Odd Vivillon with Psychic Terrain.","Vivillon|Absol-Mega-Z|Indeedee|Gardevoir-Mega|Hawlucha|Snorlax"),
T31("zephyr-tyranitar-26","Zephyr0811",["arena","campo psíquico"],"Arena y campo psíquico a la vez.","Sand and Psychic Terrain together.","Tyranitar-Mega|Excadrill|Indeedee-F|Sneasler|Gardevoir-Mega|Dragapult"),
T31("hawkeye-gardevoir-26","40Hawkeye77",["campo psíquico","viento afín"],"Mega Gardevoir y Mega Gengar rápidos.","Fast Mega Gardevoir and Mega Gengar.","Indeedee-F|Gardevoir-Mega|Talonflame|Gengar-Mega|Regidrago|Sneasler"),
T31("bytor-gardevoir-26","Bytor19",["campo psíquico","viento afín"],"Mega Gardevoir con campo psíquico.","Mega Gardevoir with Psychic Terrain.","Whimsicott|Charizard|Garchomp|Sneasler|Gardevoir-Mega|Indeedee-F"),
T31("robertb-camerupt-26","Robert B",["espacio raro","truco especial"],"Mega Camerupt lento con Hydrapple.","Slow Mega Camerupt with Hydrapple.","Farigiraf|Camerupt-Mega|Scrafty|Kangaskhan|Hydrapple|Scizor"),
T31("devint-drampa-26","DevinTLegend",["espacio raro","truco especial"],"Mega Drampa lento con Farigiraf.","Slow Mega Drampa with Farigiraf.","Farigiraf|Drampa-Mega|Scrafty|Aromatisse|Camerupt|Reuniclus"),
T31("aggoat-floette-26","AGGOAT",["equilibrado","ataque total"],"Floette Eterna y Kingambit pegan.","Eternal Floette and Kingambit hit.","Floette-Eternal|Incineroar|Rillaboom|Basculegion|Kingambit|Sneasler"),
T31("akash-froslass-26","Akash VGC",["nieve","truco especial"],"Araquanid raro en nieve.","Odd Araquanid in snow.","Sneasler|Froslass-Mega|Rhyperior|Meowscarada|Scovillain|Araquanid"),
T31("gaurav-froslass-26","GAURAV G",["nieve","truco especial"],"Meowscarada en nieve con Flygon.","Meowscarada in snow with Flygon.","Froslass-Mega|Meowscarada|Sneasler|Rotom-Heat|Virizion|Flygon"),
T31("seanothan-sableye-26","Seanothan",["defensivo","truco especial"],"Sableye raro y Mega Meganium aguanta.","Odd Sableye and Mega Meganium holds on.","Sableye|Arcanine|Meganium-Mega|Hatterene|Rillaboom|Golisopod"),
T31("scarlett-golisopod-26","Scarlett01",["lluvia","pantallas"],"Mega Golisopod en lluvia con pantallas.","Mega Golisopod in rain with screens.","Golisopod-Mega|Raichu|Archaludon|Pelipper|Basculegion|Grimmsnarl"),
T31("treecko-swampert-26","Treecko25",["lluvia","equilibrado"],"Mega Swampert en lluvia.","Mega Swampert in rain.","Swampert-Mega|Golisopod|Pelipper|Archaludon|Farigiraf|Rillaboom"),
T31("decvgc-goodra-26","DecVGC",["truco especial","defensivo"],"Goodra raro y Mega Scovillain.","Odd Goodra and Mega Scovillain.","Goodra|Scovillain-Mega|Klefki|Rillaboom|Primarina|Scrafty"),
T31("ursavo-decidueye-26","UrsavoGN",["equilibrado","ataque total"],"Decidueye de Hisui y Mega Latias pegan.","Hisuian Decidueye and Mega Latias hit.","Decidueye-Hisui|Incineroar|Kingambit|Raichu|Basculegion|Latias-Mega"),
T31("chompy-registeel-26","ChompyGM",["defensivo","equilibrado"],"Registeel aguanta y Mega Dragonite pega.","Registeel holds on and Mega Dragonite hits.","Registeel|Lopunny-Mega|Incineroar|Rillaboom|Basculegion|Dragonite-Mega"),
T31("skullm1x1-kommo2-26","Skullm1x1",["campo psíquico","equilibrado"],"Kommo-o con campo psíquico.","Kommo-o with Psychic Terrain.","Indeedee-F|Kommo-o|Dragonite|Archaludon|Palafin|Gengar-Mega"),
T31("iams-delphox-26","IamS",["ataque total","equilibrado"],"Mega Delphox y Mega Dragonite pegan.","Mega Delphox and Mega Dragonite hit.","Delphox-Mega|Dragonite-Mega|Primarina|Regieleki|Sneasler|Kingambit"),
T31("christylerrod-kommo-26","Christylerrod",["equilibrado","ataque total"],"Kommo-o y Mega Gengar pegan.","Kommo-o and Mega Gengar hit.","Raichu|Primarina|Gengar-Mega|Incineroar|Rillaboom|Kommo-o"),
T31("viophoenix-gengar-26","VioPhoenixVGC",["nieve","ataque total"],"Mega Gengar en nieve con Kingambit.","Mega Gengar in snow with Kingambit.","Regidrago|Ninetales-Alola|Rillaboom|Gengar-Mega|Kingambit|Sneasler"),
T31("michael-flamigo-26","MichaelderBeste",["truco especial","equilibrado"],"Flamigo raro con Mega Gengar.","Odd Flamigo with Mega Gengar.","Flamigo|Gengar-Mega|Primarina|Farigiraf|Regidrago|Incineroar")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
(()=>{const v=new Set();window.EQUIPOS.forEach((e,i)=>{if(v.has(e.id))e.id=e.id+"-"+(i+1);v.add(e.id);});})();
/* Tanda 34 · 2026-12-18 · ChampTeams comunidad M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
window.EQUIPOS.unshift(
T30("matthewb-charizard2-26","Matthew B.",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Regidrago|Whimsicott|Gholdengo|Primarina|Rillaboom"),
T30("samuelv-floette2-26","Samuel V.",["equilibrado","ataque total"],"Floette Eterna y Mega Garchomp Z pegan.","Eternal Floette and Mega Garchomp Z hit.","Floette-Eternal|Garchomp-Mega-Z|Incineroar|Basculegion|Rillaboom|Sneasler"),
T30("aisha-froslass2-26","Aisha K.",["nieve","equilibrado"],"Nieve con Regice.","Snow with Regice.","Froslass-Mega|Heatran|Rillaboom|Regieleki|Regice|Sneasler"),
T30("diegom-salamence2-26","Diego M.",["equilibrado","ataque total"],"Mega Salamence y Mega Raichu Y pegan.","Mega Salamence and Mega Raichu Y hit.","Salamence-Mega|Raichu-Mega-Y|Heatran|Primarina|Rillaboom|Sneasler"),
T30("luciaf-gengar2-26","Lucía F.",["nieve","truco especial"],"Mega Gengar y Snorlax en nieve.","Mega Gengar and Snorlax in snow.","Gengar-Mega|Hawlucha-Mega|Incineroar|Rillaboom|Snorlax|Ninetales-Alola"),
T30("kenji-dondozo2-26","Kenji T.",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Mega Camerupt.","Dondozo with Tatsugiri and Mega Camerupt.","Camerupt-Mega|Dondozo|Tatsugiri|Gourgeist|Flamigo|Mimikyu"),
T30("sofiar-lluvia2-26","Sofía R.",["lluvia","ataque total"],"Mega Golisopod en lluvia.","Mega Golisopod in rain.","Golisopod-Mega|Pelipper|Archaludon|Basculegion|Raichu-Mega-Y|Sneasler"),
T30("omars-mrmime2-26","Omar S.",["campo psíquico","truco especial"],"Mr. Mime raro con campo psíquico.","Odd Mr. Mime with Psychic Terrain.","Gardevoir-Mega|Indeedee-F|Mr. Mime|Heatran|Rillaboom|Regidrago"),
T30("emilyw-venusaur2-26","Emily W.",["sol","defensivo"],"Mega Venusaur al sol aguanta.","Mega Venusaur in sun holds on.","Charizard-Mega-Y|Venusaur-Mega|Whimsicott|Garchomp|Basculegion|Incineroar"),
T30("noahp-regigigas2-26","Noah P.",["truco especial","viento afín"],"Regigigas rápido con Whimsicott.","Fast Regigigas with Whimsicott.","Regigigas|Whimsicott|Floette-Eternal|Garchomp|Regieleki|Regidrago"),
T30("valentinag-metagross-26","Valentina G.",["campo psíquico","equilibrado"],"Mega Metagross con campo psíquico.","Mega Metagross with Psychic Terrain.","Metagross-Mega|Indeedee-F|Whimsicott|Regidrago|Sneasler|Basculegion"),
T30("lucasp-latias-26","Lucas P.",["defensivo","equilibrado"],"Mega Latias y Registeel aguantan.","Mega Latias and Registeel hold on.","Latias-Mega|Volcarona|Rillaboom|Farigiraf|Registeel|Latios"),
T30("camilar-lluvia-26","Camila R.",["lluvia","pantallas"],"Mega Golisopod en lluvia con pantallas.","Mega Golisopod in rain with screens.","Golisopod-Mega|Pelipper|Archaludon|Basculegion|Grimmsnarl|Sneasler"),
T30("brunoc-arena-26","Bruno C.",["arena","equilibrado"],"Arena con Mega Salamence.","Sand with Mega Salamence.","Tyranitar-Mega|Excadrill|Salamence-Mega|Heatran|Milotic|Zangoose"),
T30("fernandaa-charizard-26","Fernanda A.",["sol","campo psíquico"],"Charizard al sol con campo psíquico.","Charizard in sun with Psychic Terrain.","Charizard-Mega-Y|Metagross|Indeedee-F|Whimsicott|Regidrago|Sneasler"),
T30("joseh-dondozo-26","José H.",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Kingambit.","Dondozo with Tatsugiri and Kingambit.","Dondozo|Tatsugiri|Rillaboom|Incineroar|Farigiraf|Kingambit"),
T30("martinab-froslass-26","Martina B.",["nieve","equilibrado"],"Nieve con Garchomp.","Snow with Garchomp.","Froslass-Mega|Heatran|Rillaboom|Regieleki|Sneasler|Garchomp"),
T30("rafaels-gardevoir-26","Rafael S.",["campo psíquico","equilibrado"],"Mega Gardevoir con campo psíquico.","Mega Gardevoir with Psychic Terrain.","Gardevoir-Mega|Indeedee-F|Heatran|Rillaboom|Regidrago|Sneasler"),
T30("isabellam-salamence-26","Isabella M.",["equilibrado","ataque total"],"Mega Salamence y Sylveon pegan.","Mega Salamence and Sylveon hit.","Salamence-Mega|Heatran|Basculegion|Rillaboom|Sneasler|Sylveon"),
T30("gabrielo-charizard-26","Gabriel O.",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Whimsicott|Regidrago|Gholdengo|Kingambit|Rillaboom"),
T30("larap-floette-26","Lara P.",["viento afín","equilibrado"],"Floette Eterna rápida con Regidrago.","Fast Eternal Floette with Regidrago.","Floette-Eternal|Whimsicott|Regidrago|Gholdengo|Incineroar|Rillaboom"),
T30("thiagom-garchomp-26","Thiago M.",["equilibrado","ataque total"],"Mega Garchomp Z y Floette Eterna pegan.","Mega Garchomp Z and Eternal Floette hit.","Garchomp-Mega-Z|Floette-Eternal|Incineroar|Basculegion|Rillaboom|Kingambit"),
T30("beatrizl-lluvia-26","Beatriz L.",["lluvia","truco especial"],"Dondozo con Tatsugiri en lluvia.","Dondozo with Tatsugiri in rain.","Pelipper|Archaludon|Basculegion|Dondozo|Tatsugiri|Gholdengo"),
T30("viniciusa-heatran-26","Vinicius A.",["equilibrado","ataque total"],"Mega Heatran y Mega Salamence pegan.","Mega Heatran and Mega Salamence hit.","Heatran-Mega|Salamence-Mega|Primarina|Rillaboom|Sneasler|Farigiraf"),
T30("anaclara-gengar-26","Ana Clara","nieve","Mega Gengar en nieve.","Mega Gengar in snow.","Gengar-Mega|Heatran|Rillaboom|Cobalion|Ninetales-Alola|Latias")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
(()=>{const v=new Set();window.EQUIPOS.forEach((e,i)=>{if(v.has(e.id))e.id=e.id+"-"+(i+1);v.add(e.id);});})();
/* Tanda 35 · 2026-12-18 · ChampTeams comunidad M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
window.EQUIPOS.forEach(e=>{if(!Array.isArray(e.estilos))e.estilos=[e.estilos];});
window.EQUIPOS.unshift(
T30("pedroa-charizard-26","Pedro A.",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Whimsicott|Regidrago|Sneasler|Gholdengo|Rillaboom"),
T30("marianal-floette-26","Mariana L.",["viento afín","equilibrado"],"Floette Eterna rápida con Regidrago.","Fast Eternal Floette with Regidrago.","Floette-Eternal|Whimsicott|Regidrago|Sneasler|Incineroar|Rillaboom"),
T30("gustavof-froslass-26","Gustavo F.",["nieve","equilibrado"],"Nieve con Sneasler.","Snow with Sneasler.","Froslass-Mega|Heatran|Basculegion|Rillaboom|Regieleki|Sneasler"),
T30("juliac-salamence-26","Julia C.",["equilibrado","ataque total"],"Mega Salamence y Sylveon pegan.","Mega Salamence and Sylveon hit.","Salamence-Mega|Heatran|Primarina|Rillaboom|Sneasler|Sylveon"),
T30("renatom-gengar-26","Renato M.",["nieve","equilibrado"],"Mega Gengar en nieve.","Mega Gengar in snow.","Gengar-Mega|Heatran|Rillaboom|Sneasler|Ninetales-Alola|Latias"),
T30("larissat-dondozo-26","Larissa T.",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Mega Camerupt.","Dondozo with Tatsugiri and Mega Camerupt.","Dondozo|Tatsugiri|Camerupt-Mega|Rillaboom|Farigiraf|Kingambit"),
T30("felipeb-lluvia-26","Felipe B.",["lluvia","ataque total"],"Mega Golisopod en lluvia.","Mega Golisopod in rain.","Pelipper|Archaludon|Golisopod-Mega|Basculegion|Raichu|Sneasler"),
T30("camilad-gardevoir-26","Camila D.",["campo psíquico","equilibrado"],"Mega Gardevoir con campo psíquico.","Mega Gardevoir with Psychic Terrain.","Gardevoir-Mega|Indeedee-F|Heatran|Rillaboom|Sneasler|Regidrago"),
T30("rodrigop-venusaur-26","Rodrigo P.",["sol","defensivo"],"Mega Venusaur al sol aguanta.","Mega Venusaur in sun holds on.","Venusaur-Mega|Charizard-Mega-Y|Whimsicott|Garchomp|Incineroar|Basculegion"),
T30("amandas-regigigas-26","Amanda S.",["truco especial","viento afín"],"Regigigas rápido con Whimsicott.","Fast Regigigas with Whimsicott.","Regigigas|Whimsicott|Garchomp|Floette-Eternal|Regieleki|Regidrago"),
T30("leonardof-metagross-26","Leonardo F.",["campo psíquico","equilibrado"],"Mega Metagross con campo psíquico.","Mega Metagross with Psychic Terrain.","Metagross-Mega|Indeedee-F|Regidrago|Sneasler|Whimsicott|Basculegion"),
T30("manuela-latias-26","Manuela R.",["defensivo","equilibrado"],"Mega Latias y Registeel aguantan.","Mega Latias and Registeel hold on.","Latias-Mega|Rillaboom|Farigiraf|Registeel|Latios|Volcarona"),
T30("davim-lluvia-26","Davi M.",["lluvia","pantallas"],"Mega Golisopod en lluvia con pantallas.","Mega Golisopod in rain with screens.","Archaludon|Pelipper|Golisopod-Mega|Grimmsnarl|Basculegion|Sneasler"),
T30("giovannac-arena-26","Giovanna C.",["arena","equilibrado"],"Arena con Mega Salamence.","Sand with Mega Salamence.","Excadrill|Tyranitar-Mega|Salamence-Mega|Heatran|Zangoose|Milotic"),
T30("enricol-charizard-26","Enrico L.",["sol","campo psíquico"],"Charizard al sol con campo psíquico.","Charizard in sun with Psychic Terrain.","Charizard-Mega-Y|Indeedee-F|Metagross|Whimsicott|Sneasler|Regidrago"),
T30("alicep-dondozo-26","Alice P.",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Kingambit.","Dondozo with Tatsugiri and Kingambit.","Tatsugiri|Dondozo|Incineroar|Rillaboom|Kingambit|Farigiraf"),
T30("bernardos-froslass-26","Bernardo S.",["nieve","equilibrado"],"Nieve con Garchomp.","Snow with Garchomp.","Froslass-Mega|Rillaboom|Heatran|Regieleki|Garchomp|Sneasler"),
T30("helenaf-gardevoir-26","Helena F.",["campo psíquico","equilibrado"],"Mega Gardevoir con campo psíquico.","Mega Gardevoir with Psychic Terrain.","Indeedee-F|Gardevoir-Mega|Rillaboom|Heatran|Sneasler|Regidrago"),
T30("arthurb-salamence-26","Arthur B.",["equilibrado","ataque total"],"Mega Salamence y Sylveon pegan.","Mega Salamence and Sylveon hit.","Salamence-Mega|Basculegion|Heatran|Sneasler|Rillaboom|Sylveon"),
T30("claram-charizard-26","Clara M.",["sol","viento afín"],"Charizard al sol y Regidrago rápido.","Charizard in sun and fast Regidrago.","Charizard-Mega-Y|Regidrago|Whimsicott|Kingambit|Gholdengo|Rillaboom"),
T30("samuelr-floette-26","Samuel R.",["viento afín","equilibrado"],"Floette Eterna rápida con Regidrago.","Fast Eternal Floette with Regidrago.","Floette-Eternal|Regidrago|Whimsicott|Incineroar|Gholdengo|Rillaboom"),
T30("lorenac-garchomp-26","Lorena C.",["equilibrado","ataque total"],"Mega Garchomp Z y Floette Eterna pegan.","Mega Garchomp Z and Eternal Floette hit.","Garchomp-Mega-Z|Incineroar|Floette-Eternal|Rillaboom|Kingambit|Basculegion"),
T30("miguelv-lluvia-26","Miguel V.",["lluvia","truco especial"],"Dondozo con Tatsugiri en lluvia.","Dondozo with Tatsugiri in rain.","Archaludon|Pelipper|Dondozo|Tatsugiri|Gholdengo|Basculegion"),
T30("rebecad-heatran-26","Rebeca D.",["equilibrado","ataque total"],"Mega Heatran y Mega Salamence pegan.","Mega Heatran and Mega Salamence hit.","Heatran-Mega|Primarina|Salamence-Mega|Sneasler|Farigiraf|Rillaboom"),
T30("daniela-gengar-26","Daniela A.",["nieve","equilibrado"],"Mega Gengar en nieve.","Mega Gengar in snow.","Gengar-Mega|Rillaboom|Heatran|Ninetales-Alola|Cobalion|Latias")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
(()=>{const v=new Set();window.EQUIPOS.forEach((e,i)=>{if(v.has(e.id))e.id=e.id+"-"+(i+1);v.add(e.id);});})();
/* Tanda 36 · 2026-12-18 · MetaVGC M-D, sin ID en la lista. Falta: ID, habilidades, objetos, movimientos y puntos. */
window.EQUIPOS.unshift(
T31("zakapuntas-gardevoir-26","zakapuntas",["campo psíquico","equilibrado"],"Mega Gardevoir con campo psíquico.","Mega Gardevoir with Psychic Terrain.","Gardevoir-Mega|Indeedee-F|Sneasler|Primarina|Garchomp|Absol"),
T31("freshlaw-gholdengo-26","Freshlaw",["truco especial","viento afín"],"Gholdengo rápido con Flamigo.","Fast Gholdengo with Flamigo.","Gholdengo|Incineroar|Kingambit|Whimsicott|Flamigo|Tatsugiri"),
T31("francesco-golisopod-26","Francesco Borella",["truco especial","equilibrado"],"Dondozo con Tatsugiri y Mega Golisopod.","Dondozo with Tatsugiri and Mega Golisopod.","Golisopod-Mega|Archaludon|Farigiraf|Tatsugiri|Dondozo|Regieleki"),
T31("altkyle-salamence-26","Altkyle",["equilibrado","ataque total"],"Mega Salamence y Kingambit pegan.","Mega Salamence and Kingambit hit.","Salamence-Mega|Sneasler|Raichu|Arcanine|Kingambit|Rillaboom"),
T31("lpz-charizard-26","LpZ",["sol","campo psíquico"],"Charizard al sol con campo psíquico.","Charizard in sun with Psychic Terrain.","Charizard|Metagross|Regidrago|Sneasler|Indeedee-F|Whimsicott"),
T31("lavender-metagross-26","Lavender",["campo psíquico","viento afín"],"Mega Metagross con campo psíquico.","Mega Metagross with Psychic Terrain.","Whimsicott|Metagross-Mega|Regidrago|Sneasler|Indeedee|Charizard"),
T31("iamro-charizard-26","iam_ro",["sol","campo psíquico"],"Charizard al sol con campo psíquico.","Charizard in sun with Psychic Terrain.","Whimsicott|Regidrago|Indeedee-F|Sneasler|Charizard|Metagross"),
T31("kremling-staraptor2-26","Kremling",["viento afín","equilibrado"],"Mega Staraptor rápido con Regidrago.","Fast Mega Staraptor with Regidrago.","Staraptor-Mega|Regidrago|Arcanine|Gholdengo|Kingambit|Whimsicott"),
T31("federico-latias2-26","Federico Guitin",["truco especial","equilibrado"],"Mega Latias y Regigigas raros.","Odd Mega Latias and Regigigas.","Latias-Mega|Regigigas|Palafin|Terrakion|Arcanine|Gholdengo"),
T31("meganvglc-glimmora2-26","MeganVGC",["viento afín","ataque total"],"Mega Glimmora y Mega Staraptor con Whimsicott.","Mega Glimmora and Mega Staraptor with Whimsicott.","Glimmora-Mega|Staraptor-Mega|Hydreigon|Gholdengo|Whimsicott|Primarina"),
T31("aerxdri-heatran-26","aerxdri",["equilibrado","ataque total"],"Mega Heatran y Floette Eterna pegan.","Mega Heatran and Eternal Floette hit.","Heatran|Floette-Eternal|Regieleki|Staraptor|Basculegion|Regidrago"),
T31("dimkakoren-lluvia2-26","Dimkakoren",["lluvia","ataque total"],"Mega Golisopod en lluvia.","Mega Golisopod in rain.","Basculegion|Pelipper|Archaludon|Golisopod-Mega|Raichu|Sneasler"),
T31("vinnmax-salamence2-26","vinnmax46",["equilibrado","ataque total"],"Mega Salamence y Kingambit pegan.","Mega Salamence and Kingambit hit.","Basculegion|Salamence-Mega|Heatran|Sneasler|Kingambit|Rillaboom"),
T31("ursavo-decidueye2-26","UrsavoGN",["equilibrado","ataque total"],"Decidueye de Hisui y Mega Latias pegan.","Hisuian Decidueye and Mega Latias hit.","Decidueye-Hisui|Incineroar|Kingambit|Raichu|Basculegion|Latias-Mega"),
T31("rikku-mawile2-26","rikku",["equilibrado","ataque total"],"Mega Mawile y Mega Garchomp Z con Farigiraf.","Mega Mawile and Mega Garchomp Z with Farigiraf.","Mawile-Mega|Incineroar|Garchomp|Rillaboom|Farigiraf|Basculegion"),
T31("jnrsalvador-floette2-26","jnrsalvador",["equilibrado","ataque total"],"Floette Eterna y Garchomp pegan.","Eternal Floette and Garchomp hit.","Incineroar|Rillaboom|Basculegion|Sneasler|Floette-Eternal|Garchomp"),
T31("x508-lluvia2-26","x508",["lluvia","pantallas"],"Mega Golisopod en lluvia con pantallas.","Mega Golisopod in rain with screens.","Raichu|Archaludon|Pelipper|Grimmsnarl|Golisopod-Mega|Basculegion"),
T31("scarlett-golisopod2-26","Scarlett01",["lluvia","pantallas"],"Mega Golisopod en lluvia con pantallas.","Mega Golisopod in rain with screens.","Golisopod-Mega|Raichu|Archaludon|Pelipper|Basculegion|Grimmsnarl"),
T31("treecko-swampert2-26","Treecko25",["lluvia","equilibrado"],"Mega Swampert en lluvia.","Mega Swampert in rain.","Swampert-Mega|Golisopod|Pelipper|Archaludon|Farigiraf|Rillaboom"),
T31("decvgc-goodra2-26","DecVGC",["truco especial","defensivo"],"Goodra raro y Mega Scovillain.","Odd Goodra and Mega Scovillain.","Goodra|Scovillain-Mega|Klefki|Rillaboom|Primarina|Scrafty")
);
(()=>{const v=new Set(),s=new Set();window.EQUIPOS=window.EQUIPOS.filter(e=>{const c=(e.codigo||"").trim(),g=(e.equipo||"").split(/\n\n+/).map(b=>b.split("\n")[0].split(" @")[0].trim()).filter(Boolean).sort().join("|");if(c&&v.has(c))return false;if(g.split("|").length===6&&s.has(g))return false;if(c)v.add(c);if(g.split("|").length===6)s.add(g);return true;});})();
(()=>{const v=new Set();window.EQUIPOS.forEach((e,i)=>{if(v.has(e.id))e.id=e.id+"-"+(i+1);v.add(e.id);});})();
/* Tanda 2026-12-18 A: crob.at p.20 y muestras. Sin ID en la lista: codigo vacio. Sin sets en la lista: solo los seis nombres, resto vacio. */
const T33=(id,autor,fuente,enlace,fecha,mons)=>({id,nombre:mons[0]+" de "+autor,nombre_en:autor+" team with "+mons[0],codigo:"",autor,fuente,pais:"",fecha,regulacion:"M-D",tipo:"meta",estilos:[],frase:"Se juega alrededor de "+mons[0]+", con "+mons[1]+" y "+mons[2]+" de apoyo; practica sus salidas y guarda un plan para el final.",frase_en:"It plays around "+mons[0]+", with "+mons[1]+" and "+mons[2]+" as support; practise its leads and keep a plan for the endgame.",enlace,equipo:mons.join("\n\n")});
EQUIPOS.unshift(
T33("crob-louis-fontvieille","Louis Fontvieille","crob.at","https://crob.at/teams/vgc?page=20","2026-12-08",["Raichu-Mega-X","Golisopod-Mega","Archaludon","Pelipper","Basculegion-F","Sneasler"]),
T33("crob-kyle-livinghouse","Kyle Livinghouse","crob.at","https://crob.at/teams/vgc?page=20","2026-12-07",["Sneasler","Whimsicott","Charizard","Kingambit","Garchomp","Froslass"]),
T33("crob-sazeee","sazeee","crob.at","https://crob.at/teams/vgc?page=20","2026-12-12",["Flamigo","Whimsicott","Farigiraf","Kingambit","Charizard","Glimmora"]),
T33("crob-glonkus","Glonkus","crob.at","https://crob.at/teams/vgc?page=20","2026-12-02",["Archaludon","Pelipper","Whimsicott","Golisopod","Terrakion","Garchomp"]),
T33("crob-baiken","Baiken","crob.at","https://crob.at/teams/vgc?page=20","2026-12-02",["Whimsicott","Rillaboom","Milotic","Heatran","Latios","Zangoose"]),
T33("crob-trandung321","Trandung321","crob.at","https://crob.at/teams/vgc?page=20","2026-12-12",["Salamence","Raichu","Heatran","Basculegion","Kingambit","Sylveon"]),
T33("crob-hydra-s","Hydra S","crob.at","https://crob.at/teams/vgc?page=20","2026-12-16",["Basculegion-F","Farigiraf","Politoed","Archaludon","Golisopod","Grimmsnarl"]),
T33("crob-leon000-dic04","Leon000","crob.at","https://crob.at/teams/vgc?page=20","2026-12-04",["Whimsicott","Charizard","Garchomp","Floette-Eternal","Basculegion","Kingambit"]),
T33("crob-eduardo-gallego","Eduardo Gallego","crob.at","https://crob.at/teams/vgc?page=20","2026-12-12",["Hatterene","Tsareena","Camerupt","Kangaskhan","Rhyperior","Indeedee-F"]),
T33("crob-tedbee20","TedBee20","crob.at","https://crob.at/teams/vgc?page=20","2026-12-12",["Froslass","Heatran","Rillaboom","Garchomp","Basculegion","Raichu"]),
T33("crob-biskie","Biskie","crob.at","https://crob.at/teams/vgc?page=20","2026-12-02",["Heatran","Rillaboom","Greninja","Salamence","Grimmsnarl","Terrakion"]),
T33("crob-euan-legg","Euan Legg","crob.at","https://crob.at/teams/vgc?page=20","2026-12-16",["Froslass","Volcarona","Kingambit","Basculegion","Sneasler","Salamence"]),
T33("crob-byte-v24-heatran","byte_v24","crob.at","https://crob.at/teams/vgc?page=20","2026-12-02",["Heatran","Sneasler","Salamence","Froslass","Basculegion","Rillaboom"]),
T33("crob-yukiie","yukiie","crob.at","https://crob.at/teams/vgc?page=20","2026-12-12",["Camerupt","Sylveon","Rillaboom","Raichu","Dragapult","Farigiraf"]),
T33("crob-heatranvgc","HeatranVGC","crob.at","https://crob.at/teams/vgc?page=20","2026-12-16",["Sneasler","Kingambit","Salamence","Primarina","Rillaboom","Volcarona"]),
T33("crob-denix","Denix","crob.at","https://crob.at/teams/vgc?page=20","2026-12-12",["Gengar","Incineroar","Rillaboom","Primarina","Kingambit","Flamigo"]),
T33("crob-menelove","Menelove","crob.at","https://crob.at/teams/vgc?page=20","2026-12-11",["Blaziken","Salamence","Rillaboom","Primarina","Farigiraf","Kingambit"]),
T33("crob-iannavi","iannaVI","crob.at","https://crob.at/teams/vgc?page=20","2026-12-12",["Froslass","Sneasler","Regieleki","Heatran","Rillaboom","Latias"]),
T33("crob-xaimarlionx","XAimarLionX","crob.at","https://crob.at/teams/vgc?page=20","2026-12-02",["Latias","Incineroar","Rillaboom","Tatsugiri-Stretchy","Dondozo","Terrakion"]),
T33("crob-marowakky","Marowakky","crob.at","https://crob.at/teams/vgc?page=20","2026-12-02",["Tatsugiri-Droopy","Dondozo","Heatran","Milotic","Rillaboom","Whimsicott"]),
T33("crob-onlydmon","OnlyDmon","crob.at","https://crob.at/teams/vgc?page=20","2026-12-16",["Froslass","Glaceon","Talonflame","Rillaboom","Regidrago","Regieleki"]),
T33("crob-justasomeone","justasomeone","crob.at","https://crob.at/teams/vgc?page=20","2026-12-12",["Tyranitar","Excadrill","Gholdengo","Milotic","Sinistcha","Staraptor"])
);
/* Tanda 2026-12-18 B: crob.at p.21 (solo seis no repetidos) y Pikalytics. Sin ID ni sets en las listas: codigo vacio, solo seis nombres. */
EQUIPOS.unshift(
T33("crob-jaasesin15-garchomp","JAasesin15","crob.at","https://crob.at/teams/vgc?page=21","2026-12-13",["Garchomp","Primarina","Rillaboom","Kingambit","Incineroar","Froslass"]),
T33("crob-krugzzz","Krugzzz","crob.at","https://crob.at/teams/vgc?page=21","2026-12-12",["Froslass","Rillaboom","Heatran","Basculegion","Sneasler","Kingambit"]),
T33("crob-rubyglue5046","Rubyglue5046","crob.at","https://crob.at/teams/vgc?page=21","2026-12-12",["Froslass","Volcarona","Kingambit","Basculegion","Sneasler","Salamence"]),
T33("crob-mintstrips","Mintstrips","crob.at","https://crob.at/teams/vgc?page=21","2026-12-12",["Camerupt","Sylveon","Rillaboom","Raichu","Dragapult","Farigiraf"]),
T33("crob-gamertag1001","Gamertag1001","crob.at","https://crob.at/teams/vgc?page=21","2026-12-12",["Sneasler","Kingambit","Salamence","Primarina","Rillaboom","Volcarona"]),
T33("crob-lukasjoel1","lukasjoel1","crob.at","https://crob.at/teams/vgc?page=21","2026-12-12",["Gengar","Incineroar","Rillaboom","Primarina","Kingambit","Flamigo"]),
T33("crob-cheese37","Cheese37","crob.at","https://crob.at/teams/vgc?page=21","2026-12-11",["Blaziken","Salamence","Rillaboom","Primarina","Farigiraf","Kingambit"]),
T33("crob-ethnol1816","ethnol1816","crob.at","https://crob.at/teams/vgc?page=21","2026-12-12",["Froslass","Sneasler","Regieleki","Heatran","Rillaboom","Latias"]),
T33("crob-kst-kampfi","KST| KAMPFI","crob.at","https://crob.at/teams/vgc?page=21","2026-12-12",["Latias","Incineroar","Rillaboom","Tatsugiri","Dondozo","Terrakion"]),
T33("crob-shawns-hinoarashi","Shawns_hinoarashi","crob.at","https://crob.at/teams/vgc?page=21","2026-12-12",["Tatsugiri","Dondozo","Heatran","Milotic","Rillaboom","Whimsicott"]),
T33("crob-tingusthepingus","TingusThePingus","crob.at","https://crob.at/teams/vgc?page=21","2026-12-12",["Froslass","Glaceon","Talonflame","Rillaboom","Regidrago","Regieleki"]),
T33("pikalytics-jomccloud23","JoMcCloud23","Pikalytics","https://www.pikalytics.com/topteams","2026-12-16",["Starmie-Mega","Arcanine","Hydrapple","Tinkaton","Houndstone","Hippowdon"]),
T33("pikalytics-camham","CamHam","Pikalytics","https://www.pikalytics.com/topteams","2026-12-13",["Heatran","Rillaboom","Floette-Eternal-Mega","Dondozo","Tatsugiri-Curly-Mega","Runerigus"]),
T33("pikalytics-jesus-funes","Jesus Funes","Pikalytics","https://www.pikalytics.com/topteams","2026-12-16",["Zoroark-Hisui","Kingambit","Greninja-Mega","Scovillain-Mega","Sneasler","Dragapult"]),
T33("pikalytics-cannellatano","Cannellatano","Pikalytics","https://www.pikalytics.com/topteams","2026-12-15",["Metagross-Mega","Whimsicott","Charizard-Mega-Y","Conkeldurr","Farigiraf","Basculegion"]),
T33("pikalytics-kapi","kapi","Pikalytics","https://www.pikalytics.com/topteams","2026-12-16",["Meowscarada","Medicham-Mega","Mudsdale","Chimecho-Mega","Gliscor","Araquanid"])
);
/* Tanda 2026-12-18 C: crob.at p.22-23, solo seis no repetidos. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-lordao","Lordao","crob.at","https://crob.at/teams/vgc?page=22","2026-12-13",["Lycanroc-Dusk","Staraptor","Charizard","Basculegion-F","Rillaboom","Sinistcha"]),
T33("crob-dbaldo","DBaldo","crob.at","https://crob.at/teams/vgc?page=22","2026-12-13",["Lycanroc-Dusk","Staraptor","Charizard","Sneasler","Sinistcha","Kingambit"]),
T33("crob-katiclus","Katiclus","crob.at","https://crob.at/teams/vgc?page=22","2026-12-12",["Staraptor","Charizard","Basculegion-F","Sinistcha","Whimsicott","Garchomp"]),
T33("crob-lucifer-dic13","Lucifer","crob.at","https://crob.at/teams/vgc?page=22","2026-12-13",["Staraptor","Charizard","Basculegion-F","Sinistcha","Whimsicott","Sneasler"]),
T33("crob-mason-basham","Mason Basham","crob.at","https://crob.at/teams/vgc?page=22","2026-12-12",["Staraptor","Charizard","Basculegion-F","Sinistcha","Whimsicott","Maushold"]),
T33("crob-mrbear21","MrBear21","crob.at","https://crob.at/teams/vgc?page=22","2026-12-12",["Staraptor","Charizard","Basculegion-F","Sinistcha","Whimsicott","Aerodactyl"]),
T33("crob-a-tal-da-cecy","A_tal_da_Cecy","crob.at","https://crob.at/teams/vgc?page=22","2026-12-12",["Staraptor","Charizard","Basculegion-F","Sinistcha","Sneasler","Kingambit"]),
T33("crob-dh3lmise","dh3lmise","crob.at","https://crob.at/teams/vgc?page=22","2026-12-12",["Staraptor","Charizard","Basculegion-F","Sinistcha","Sneasler","Whimsicott"]),
T33("crob-whimsey","Whimsey","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Scrafty","Charizard","Sneasler","Garchomp","Whimsicott","Basculegion-F"]),
T33("crob-cronak","Cronak","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Scrafty","Charizard","Sneasler","Garchomp","Whimsicott","Kingambit"]),
T33("crob-zipvgc","ZipVGC","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Scrafty","Charizard","Sneasler","Garchomp","Whimsicott","Sinistcha"]),
T33("crob-sodi","sodi","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Scrafty","Charizard","Sneasler","Garchomp","Kingambit","Basculegion-F"]),
T33("crob-tsubasanova","TsubasaNova","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Scrafty","Charizard","Sneasler","Garchomp","Kingambit","Sinistcha"]),
T33("crob-modugno","modugno","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Scrafty","Charizard","Sneasler","Whimsicott","Kingambit","Basculegion-F"]),
T33("crob-notpokemigue","NotPokemigue","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Scrafty","Charizard","Sneasler","Whimsicott","Kingambit","Sinistcha"]),
T33("crob-the-chicken-man","The_Chicken_Man","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Scrafty","Charizard","Garchomp","Whimsicott","Kingambit","Basculegion-F"]),
T33("crob-huckleberry","Huckleberry","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Scrafty","Charizard","Garchomp","Whimsicott","Kingambit","Sinistcha"]),
T33("crob-buckus","Buckus","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Charizard","Whimsicott","Sneasler","Kingambit","Garchomp","Basculegion-F"]),
T33("crob-gj66","GJ66","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Charizard","Whimsicott","Sneasler","Kingambit","Garchomp","Sinistcha"]),
T33("crob-maggrosbeat","Maggrosbeat","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Charizard","Whimsicott","Sneasler","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-digiovgc","DigioVGC","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Charizard","Whimsicott","Kingambit","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-huanyu-c","Huanyu C","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Charizard","Sneasler","Kingambit","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-ajzenvgc","ajzenVGC","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Whimsicott","Sneasler","Kingambit","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-mike-hqp","mike_hqp","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Charizard","Whimsicott","Sneasler","Kingambit","Basculegion-F","Sinistcha"]),
T33("crob-ikeroto","ikeroto","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Charizard","Whimsicott","Sneasler","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-ljeezy","LJeezy","crob.at","https://crob.at/teams/vgc?page=23","2026-12-12",["Charizard","Sneasler","Kingambit","Garchomp","Whimsicott","Basculegion-F"])
);
/* Tanda 2026-12-18 D: crob.at p.24. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-gallionsfigur","gallionsfigur","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Whimsicott","Sneasler","Kingambit","Garchomp","Basculegion-F"]),
T33("crob-pingouinpkmn","PingouinPKMN","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Whimsicott","Sneasler","Kingambit","Garchomp","Sinistcha"]),
T33("crob-giancarlo-abiera","Giancarlo Abiera","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Whimsicott","Sneasler","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-bendymon","bendymon","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Whimsicott","Kingambit","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-pacs","Pacs","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Sneasler","Kingambit","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-aro-dic12","Aro","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Whimsicott","Sneasler","Kingambit","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-40hawkeye77","40Hawkeye77","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Whimsicott","Sneasler","Kingambit","Basculegion-F","Sinistcha"]),
T33("crob-bluehami","bluehami","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Whimsicott","Sneasler","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-xen007","xen007","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Whimsicott","Kingambit","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-kenshin91","kenshin91","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Sneasler","Kingambit","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-simar","Simar","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Whimsicott","Sneasler","Kingambit","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-gdp","GDP","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Whimsicott","Sneasler","Kingambit","Basculegion-F","Sinistcha"]),
T33("crob-monkeychese","monkeychese","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Whimsicott","Sneasler","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-cynder","Cynder","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Whimsicott","Kingambit","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-m4rcos","M4RCOS","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Sneasler","Kingambit","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-kanadevgc","KanadeVgc","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Whimsicott","Sneasler","Kingambit","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-rishi-g","Rishi_G","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Whimsicott","Sneasler","Kingambit","Basculegion-F","Sinistcha"]),
T33("crob-bruno-pastorii","bruno_pastorii","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Whimsicott","Sneasler","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-kamalesh","Kamalesh","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Whimsicott","Kingambit","Garchomp","Basculegion-F","Sinistcha"]),
T33("crob-merko","Merko","crob.at","https://crob.at/teams/vgc?page=24","2026-12-12",["Charizard","Sneasler","Kingambit","Garchomp","Basculegion-F","Sinistcha"])
);
/* Correccion marcada por revisar.html: Floette-Eternal-Mega no se reconoce. */
EQUIPOS.forEach(e=>{if(e.equipo)e.equipo=e.equipo.split("Floette-Eternal-Mega").join("Floette-Eternal");});
/* Tanda 2026-12-18 E: crob.at p.25. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-xeolnorzvgc","XeolnorzVGC","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Whimsicott","Sneasler","Charizard","Kingambit","Garchomp","Basculegion-F"]),
T33("crob-blazeix","BIazeIX","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Sneasler","Kingambit","Charizard","Garchomp","Whimsicott","Basculegion-F"]),
T33("crob-xubaca","xubaca","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Whimsicott","Sneasler","Kingambit","Charizard","Basculegion-F","Garchomp"]),
T33("crob-kyogrus24","Kyogrus24","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Whimsicott","Sneasler","Kingambit","Charizard","Basculegion-F","Sinistcha"]),
T33("crob-giulio-julay","Giulio_julay","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Whimsicott","Sneasler","Kingambit","Charizard","Garchomp","Sinistcha"]),
T33("crob-will-bird","Will Bird","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Whimsicott","Sneasler","Charizard","Basculegion-F","Garchomp","Sinistcha"]),
T33("crob-menelove-blaziken","Menelove","crob.at","https://crob.at/teams/vgc?page=25","2026-12-07",["Blaziken","Salamence","Rillaboom","Primarina","Farigiraf","Kingambit"]),
T33("crob-crazylord","CrazyLord","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Whimsicott","Kingambit","Charizard","Basculegion-F","Garchomp","Sinistcha"]),
T33("crob-eclipse001","Eclipse001","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Sneasler","Kingambit","Charizard","Basculegion-F","Garchomp","Sinistcha"]),
T33("crob-malyssious","malyssious","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Sneasler","Charizard","Basculegion-F","Garchomp","Sinistcha","Whimsicott"]),
T33("crob-danielacorn","DanielAcorn","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Sneasler","Kingambit","Charizard","Garchomp","Sinistcha","Whimsicott"]),
T33("crob-naifarer","Naifarer","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Kingambit","Charizard","Basculegion-F","Garchomp","Sinistcha","Whimsicott"]),
T33("crob-mrgardnhose","MrGardnHose","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Sneasler","Charizard","Garchomp","Sinistcha","Whimsicott","Kingambit"]),
T33("crob-zephyr18","Zephyr18","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Charizard","Basculegion-F","Garchomp","Sinistcha","Whimsicott","Sneasler"]),
T33("crob-sasa96","Sasa96","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Charizard","Garchomp","Sinistcha","Whimsicott","Sneasler","Kingambit"]),
T33("crob-axol","Axol","crob.at","https://crob.at/teams/vgc?page=25","2026-12-11",["Basculegion-F","Garchomp","Sinistcha","Whimsicott","Sneasler","Kingambit"]),
T33("crob-kst-kampfi-2","KST| KAMPFI","crob.at","https://crob.at/teams/vgc?page=25","2026-12-12",["Latias","Incineroar","Rillaboom","Tatsugiri","Dondozo","Terrakion"])
);
/* Tanda 2026-12-18 F: crob.at p.26. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-suruga","Suruga","crob.at","https://crob.at/teams/vgc?page=26","2026-12-16",["Grimmsnarl","Archaludon","Charizard","Venusaur","Pelipper","Gliscor"]),
T33("crob-gray-leiywin","Gray_Leiywin","crob.at","https://crob.at/teams/vgc?page=26","2026-12-12",["Heatran","Rillaboom","Staraptor","Raichu","Primarina","Farigiraf"]),
T33("crob-biased","Biased","crob.at","https://crob.at/teams/vgc?page=26","2026-12-11",["Ceruledge","Rillaboom","Staraptor","Milotic","Raichu","Gholdengo"]),
T33("crob-peppe1221","Peppe1221","crob.at","https://crob.at/teams/vgc?page=26","2026-12-12",["Gyarados","Raichu","Grimmsnarl","Heatran","Sylveon","Farigiraf"]),
T33("crob-gigawatts94","GIgaWatts94","crob.at","https://crob.at/teams/vgc?page=26","2026-12-02",["Farigiraf","Sneasler","Froslass","Heatran","Whimsicott","Regidrago"]),
T33("crob-odlaa","Odlaa","crob.at","https://crob.at/teams/vgc?page=26","2026-12-16",["Cobalion","Rillaboom","Excadrill","Tyranitar","Milotic","Salamence"]),
T33("crob-thebaiel","TheBaiel","crob.at","https://crob.at/teams/vgc?page=26","2026-12-12",["Heatran","Sneasler","Rillaboom","Basculegion","Regieleki","Froslass"]),
T33("crob-niklas-kloeckner","Niklas Klöckner","crob.at","https://crob.at/teams/vgc?page=26","2026-12-12",["Charizard","Sinistcha","Sneasler","Tyranitar","Corviknight","Primarina"]),
T33("crob-starboy-kaze","Starboy Kaze","crob.at","https://crob.at/teams/vgc?page=26","2026-12-04",["Regieleki","Garchomp","Froslass","Sneasler","Rillaboom","Heatran"]),
T33("crob-schlorg","Schlorb","crob.at","https://crob.at/teams/vgc?page=26","2026-12-12",["Heatran","Primarina","Rillaboom","Raichu","Sneasler","Salamence"]),
T33("crob-lawrencevgc","LawrenceVGC","crob.at","https://crob.at/teams/vgc?page=26","2026-12-12",["Gengar","Sneasler","Regidrago","Ninetales-Alola","Rillaboom","Kingambit"]),
T33("crob-pom321","Pom321","crob.at","https://crob.at/teams/vgc?page=26","2026-12-02",["Froslass","Garchomp","Volcarona","Rillaboom","Cobalion","Regieleki"]),
T33("crob-alexandrestan","AlexandreStan","crob.at","https://crob.at/teams/vgc?page=26","2026-12-12",["Froslass","Rillaboom","Heatran","Mamoswine","Regieleki","Primarina"]),
T33("crob-charmanditoabm","CharmanditoABM","crob.at","https://crob.at/teams/vgc?page=26","2026-12-16",["Basculegion","Regidrago","Kingambit","Charizard","Floette-Eternal","Whimsicott"])
);
/* Tanda 2026-12-18 G: crob.at p.27-28. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-tearamizu","Tearamizu","crob.at","https://crob.at/teams/vgc?page=27","2026-12-12",["Primarina","Delphox","Kingambit","Dragonite","Rillaboom","Sneasler"]),
T33("crob-luca33","Luca33","crob.at","https://crob.at/teams/vgc?page=27","2026-12-12",["Charizard","Grimmsnarl","Archaludon","Pelipper","Garchomp","Venusaur"]),
T33("crob-marino22","Marino22","crob.at","https://crob.at/teams/vgc?page=27","2026-12-12",["Heatran","Regidrago","Rillaboom","Charizard","Basculegion","Raichu"]),
T33("crob-jellybaju","Jellybaju","crob.at","https://crob.at/teams/vgc?page=27","2026-12-02",["Charizard","Floette-Eternal","Rillaboom","Lycanroc-Dusk","Milotic","Incineroar"]),
T33("crob-beaverthor5","Beaverthor5","crob.at","https://crob.at/teams/vgc?page=27","2026-12-10",["Farigiraf","Incineroar","Camerupt","Primarina","Rillaboom","Raichu"]),
T33("crob-darthglacies","DarthGlacies","crob.at","https://crob.at/teams/vgc?page=27","2026-12-02",["Pelipper","Tatsugiri","Whimsicott","Basculegion","Garchomp","Metagross"]),
T33("crob-tail","Tail","crob.at","https://crob.at/teams/vgc?page=27","2026-12-12",["Froslass","Regieleki","Rillaboom","Basculegion","Sneasler","Heatran"]),
T33("crob-enwma","enwma","crob.at","https://crob.at/teams/vgc?page=27","2026-12-16",["Tyranitar","Salamence","Sneasler","Volcarona","Primarina","Gholdengo"]),
T33("crob-sawquarete","Sawquarete","crob.at","https://crob.at/teams/vgc?page=27","2026-12-04",["Froslass","Heatran","Rillaboom","Annihilape","Raichu","Primarina"]),
T33("crob-rr12rr12","rr12rr12","crob.at","https://crob.at/teams/vgc?page=27","2026-12-12",["Swampert","Pelipper","Incineroar","Farigiraf","Conkeldurr","Archaludon"]),
T33("crob-ryum","Ryum","crob.at","https://crob.at/teams/vgc?page=27","2026-12-09",["Incineroar","Rillaboom","Basculegion","Floette-Eternal","Raichu","Sneasler"]),
T33("crob-shiun","Shiun","crob.at","https://crob.at/teams/vgc?page=27","2026-12-12",["Archaludon","Golisopod","Grimmsnarl","Politoed","Charizard","Garchomp"]),
T33("crob-vailurie","Vailurie","crob.at","https://crob.at/teams/vgc?page=27","2026-12-02",["Salamence","Sneasler","Heatran","Raichu","Rillaboom","Basculegion"]),
T33("crob-haru1899","Haru1899","crob.at","https://crob.at/teams/vgc?page=27","2026-12-02",["Charizard","Whimsicott","Kingambit","Latios","Basculegion","Sneasler"]),
T33("crob-enrivgc","enrivgc","crob.at","https://crob.at/teams/vgc?page=27","2026-12-12",["Froslass","Rillaboom","Sneasler","Heatran","Primarina","Regieleki"]),
T33("crob-moonyvgc","moonyvgc","crob.at","https://crob.at/teams/vgc?page=27","2026-12-16",["Incineroar","Rillaboom","Floette-Eternal","Sneasler","Basculegion","Garchomp"]),
T33("crob-tigerozi11","tigerozi11","crob.at","https://crob.at/teams/vgc?page=27","2026-12-12",["Raichu","Sylveon","Rillaboom","Basculegion","Heatran","Staraptor"]),
T33("crob-caevz","Caevz","crob.at","https://crob.at/teams/vgc?page=27","2026-12-16",["Salamence","Heatran","Primarina","Rillaboom","Raichu","Sneasler"]),
T33("crob-lal296","Lal296","crob.at","https://crob.at/teams/vgc?page=27","2026-12-12",["Charizard","Whimsicott","Gholdengo","Sneasler","Rillaboom","Regidrago"]),
T33("crob-proffluffy","ProfFluffy","crob.at","https://crob.at/teams/vgc?page=28","2026-12-11",["Gardevoir","Indeedee-F","Whimsicott","Sneasler","Regidrago","Heatran"]),
T33("crob-kaneki-ken007","Kaneki_ken007","crob.at","https://crob.at/teams/vgc?page=28","2026-12-12",["Excadrill","Salamence","Tyranitar","Indeedee-F","Corviknight","Sneasler"]),
T33("crob-hk50","Hk50","crob.at","https://crob.at/teams/vgc?page=28","2026-12-10",["Staraptor","Glimmora","Rillaboom","Typhlosion-Hisui","Whimsicott","Basculegion"]),
T33("crob-gackajink","gackajink","crob.at","https://crob.at/teams/vgc?page=28","2026-12-12",["Delphox","Sneasler","Rillaboom","Farigiraf","Drampa","Basculegion"]),
T33("crob-asmitadevirgo","asmitadevirgo","crob.at","https://crob.at/teams/vgc?page=28","2026-12-12",["Hippowdon","Aerodactyl","Gengar","Kingambit","Rillaboom","Incineroar"]),
T33("crob-abnaa","Abnaa","crob.at","https://crob.at/teams/vgc?page=28","2026-12-12",["Gholdengo","Raichu","Staraptor","Arcanine-Hisui","Primarina","Rillaboom"]),
T33("crob-jake45","Jake45","crob.at","https://crob.at/teams/vgc?page=28","2026-12-07",["Raichu","Camerupt","Incineroar","Rillaboom","Primarina","Farigiraf"]),
T33("crob-thegame","Thegame","crob.at","https://crob.at/teams/vgc?page=28","2026-12-02",["Garchomp","Raichu","Rillaboom","Heatran","Farigiraf","Primarina"]),
T33("crob-eden-soul","T-ATR Eden-Soul","crob.at","https://crob.at/teams/vgc?page=28","2026-12-05",["Heatran","Hydreigon","Rillaboom","Gyarados","Floette-Eternal","Farigiraf"]),
T33("crob-salsedine","Salsedine","crob.at","https://crob.at/teams/vgc?page=28","2026-12-12",["Latias","Rillaboom","Froslass","Heatran","Sneasler","Regieleki"]),
T33("crob-tigeraura","Tigeraura","crob.at","https://crob.at/teams/vgc?page=28","2026-12-16",["Chesnaught","Basculegion","Rillaboom","Indeedee-F","Armarouge","Flamigo"]),
T33("crob-exonarf","Exonarf","crob.at","https://crob.at/teams/vgc?page=28","2026-12-12",["Porygon-Z","Raichu","Staraptor","Gholdengo","Garchomp","Kingambit"]),
T33("crob-payday","Payday","crob.at","https://crob.at/teams/vgc?page=28","2026-12-12",["Tatsugiri","Rillaboom","Incineroar","Regieleki","Ninetales-Alola","Glimmora"]),
T33("crob-lammyeo","lammyeo","crob.at","https://crob.at/teams/vgc?page=28","2026-12-11",["Sneasler","Sylveon","Venusaur","Indeedee-F","Regidrago","Charizard"])
);
/* Tanda 2026-12-18 H: crob.at p.29-30. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-sen-okutsu36","Sen_okutsu36","crob.at","https://crob.at/teams/vgc?page=29","2026-12-12",["Staraptor","Whimsicott","Latios","Tyranitar","Excadrill","Gholdengo"]),
T33("crob-gxghoul","GxGhoul","crob.at","https://crob.at/teams/vgc?page=29","2026-12-02",["Whimsicott","Zoroark-Hisui","Garchomp","Gholdengo","Rillaboom","Regieleki"]),
T33("crob-wb-vg","Wb_vg","crob.at","https://crob.at/teams/vgc?page=29","2026-12-02",["Regidrago","Whimsicott","Charizard","Gholdengo","Sneasler","Rillaboom"]),
T33("crob-finnick","Finnick","crob.at","https://crob.at/teams/vgc?page=29","2026-12-10",["Flamigo","Regidrago","Whimsicott","Charizard","Farigiraf","Kingambit"]),
T33("crob-uox","Uox","crob.at","https://crob.at/teams/vgc?page=29","2026-12-13",["Froslass","Heatran","Salamence","Rillaboom","Sneasler","Regieleki"]),
T33("crob-godson","Godson","crob.at","https://crob.at/teams/vgc?page=29","2026-12-12",["Whimsicott","Terrakion","Rillaboom","Gholdengo","Latias","Raichu"]),
T33("crob-gmaddox","Gmaddox","crob.at","https://crob.at/teams/vgc?page=29","2026-12-16",["Froslass","Sneasler","Rillaboom","Heatran","Primarina","Raichu"]),
T33("crob-hirseknabe","Hirseknabe","crob.at","https://crob.at/teams/vgc?page=29","2026-12-17",["Garchomp","Incineroar","Volcarona","Rillaboom","Dondozo","Tatsugiri-Droopy"]),
T33("crob-jade-da-croc","jade_da_croc","crob.at","https://crob.at/teams/vgc?page=29","2026-12-03",["Charizard","Kingambit","Regidrago","Sneasler","Whimsicott","Basculegion"]),
T33("crob-robert-b","Robert B","crob.at","https://crob.at/teams/vgc?page=29","2026-12-07",["Raichu","Floette-Eternal","Latios","Basculegion","Heatran","Rillaboom"]),
T33("crob-owens","OwenS","crob.at","https://crob.at/teams/vgc?page=29","2026-12-02",["Dondozo","Tatsugiri","Tyranitar","Excadrill","Indeedee","Sneasler"]),
T33("crob-javigh-05","Javigh_05","crob.at","https://crob.at/teams/vgc?page=29","2026-12-05",["Salamence","Raichu","Rillaboom","Sneasler","Primarina","Heatran"]),
T33("crob-penglin","Penglin","crob.at","https://crob.at/teams/vgc?page=29","2026-12-12",["Regieleki","Raichu","Latias","Heatran","Incineroar","Ninetales-Alola"]),
T33("crob-brabrei","Brabrei","crob.at","https://crob.at/teams/vgc?page=29","2026-12-16",["Regidrago","Whimsicott","Heatran","Basculegion","Rillaboom","Staraptor"]),
T33("crob-whiteroar","WhiteRoar","crob.at","https://crob.at/teams/vgc?page=29","2026-12-07",["Froslass","Rillaboom","Talonflame","Sneasler","Primarina","Metagross"]),
T33("crob-zannax","Zannax","crob.at","https://crob.at/teams/vgc?page=29","2026-12-12",["Raichu","Blaziken","Kingambit","Latias","Basculegion","Rillaboom"]),
T33("crob-lolox2","lolox2","crob.at","https://crob.at/teams/vgc?page=30","2026-12-12",["Froslass","Mamoswine","Whimsicott","Sneasler","Raichu","Regidrago"]),
T33("crob-lighthouses","lighthouses","crob.at","https://crob.at/teams/vgc?page=30","2026-12-10",["Staraptor","Heatran","Rillaboom","Raichu","Farigiraf","Sylveon"]),
T33("crob-mangaba-mgk","Mangaba_mgk","crob.at","https://crob.at/teams/vgc?page=30","2026-12-16",["Indeedee-F","Mawile","Regidrago","Hatterene","Salamence","Rillaboom"]),
T33("crob-mak-1811","mak_1811","crob.at","https://crob.at/teams/vgc?page=30","2026-12-12",["Sneasler","Rillaboom","Heatran","Froslass","Regieleki","Sylveon"]),
T33("crob-frankina","frankina","crob.at","https://crob.at/teams/vgc?page=30","2026-12-03",["Regieleki","Froslass","Rillaboom","Sneasler","Heatran","Garchomp"]),
T33("crob-nokonloll","Nokonloll","crob.at","https://crob.at/teams/vgc?page=30","2026-12-12",["Whimsicott","Regidrago","Gholdengo","Rillaboom","Sneasler","Charizard"]),
T33("crob-maxuki549","Maxuki549","crob.at","https://crob.at/teams/vgc?page=30","2026-12-02",["Salamence","Heatran","Farigiraf","Mudsdale","Rillaboom","Primarina"]),
T33("crob-shinynono","Shinynono","crob.at","https://crob.at/teams/vgc?page=30","2026-12-02",["Archaludon","Pelipper","Swampert","Regieleki","Heatran","Garchomp"]),
T33("crob-fefeco","fefeco","crob.at","https://crob.at/teams/vgc?page=30","2026-12-14",["Raichu","Froslass","Rillaboom","Heatran","Primarina","Sneasler"]),
T33("crob-mhirai","Mhirai","crob.at","https://crob.at/teams/vgc?page=30","2026-12-16",["Whimsicott","Regidrago","Indeedee-F","Sneasler","Charizard","Metagross"]),
T33("crob-zice","Zice","crob.at","https://crob.at/teams/vgc?page=30","2026-12-12",["Heatran","Primarina","Rillaboom","Dragapult","Glimmora","Staraptor"]),
T33("crob-nickmint","NickMint","crob.at","https://crob.at/teams/vgc?page=30","2026-12-12",["Heatran","Rillaboom","Froslass","Sneasler","Salamence","Primarina"]),
T33("crob-terrancezer","TerranceZer","crob.at","https://crob.at/teams/vgc?page=30","2026-12-12",["Gallade","Malamar","Indeedee-F","Gardevoir","Armarouge","Slowbro"]),
T33("crob-muggyv2","MuggyV2","crob.at","https://crob.at/teams/vgc?page=30","2026-12-02",["Dondozo","Tatsugiri","Glimmora","Talonflame","Pawmot","Froslass"]),
T33("crob-tetr15","TETR15","crob.at","https://crob.at/teams/vgc?page=30","2026-12-02",["Heatran","Regidrago","Rillaboom","Whimsicott","Staraptor","Raichu"])
);

/* Tanda 2026-12-18 I: crob.at p.31-32. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-cerdkv","Cerdkv","crob.at","https://crob.at/teams/vgc?page=31","2026-12-12",["Rillaboom","Registeel","Basculegion","Latias","Incineroar","Floette-Eternal"]),
T33("crob-stonestormvgc","StoneStormVGC","crob.at","https://crob.at/teams/vgc?page=31","2026-12-16",["Latias","Cobalion","Volcarona","Gyarados","Rillaboom","Floette-Eternal"]),
T33("crob-solemn","solemn","crob.at","https://crob.at/teams/vgc?page=31","2026-12-04",["Floette-Eternal","Raichu","Incineroar","Rillaboom","Heatran","Basculegion"]),
T33("crob-r3al","R3AL","crob.at","https://crob.at/teams/vgc?page=31","2026-12-12",["Froslass","Regieleki","Garchomp","Rillaboom","Primarina","Heatran"]),
T33("crob-chickencraft1027","ChickenCraft1027","crob.at","https://crob.at/teams/vgc?page=31","2026-12-12",["Whimsicott","Regidrago","Gholdengo","Venusaur","Charizard","Floette-Eternal"]),
T33("crob-zelvaa","ZelVaa","crob.at","https://crob.at/teams/vgc?page=31","2026-12-02",["Zangoose","Whimsicott","Gholdengo","Regieleki","Tatsugiri-Stretchy","Dragonite"]),
T33("crob-cc-dic16","CC","crob.at","https://crob.at/teams/vgc?page=31","2026-12-16",["Charizard","Incineroar","Venusaur","Farigiraf","Annihilape","Primarina"]),
T33("crob-iisamu","IISamu","crob.at","https://crob.at/teams/vgc?page=31","2026-12-12",["Heatran","Sableye","Rillaboom","Primarina","Salamence","Raichu"]),
T33("crob-r37tgriuw","r37tgriuw","crob.at","https://crob.at/teams/vgc?page=31","2026-12-16",["Gholdengo","Tyranitar","Excadrill","Staraptor","Milotic","Sinistcha"]),
T33("crob-lixard","Lixard","crob.at","https://crob.at/teams/vgc?page=31","2026-12-12",["Sneasler","Indeedee-F","Charizard","Garchomp","Venusaur","Armarouge"]),
T33("crob-kaitokunnnnn","KaitoKunnnnn","crob.at","https://crob.at/teams/vgc?page=31","2026-12-11",["Regidrago","Sneasler","Whimsicott","Metagross","Indeedee-F","Basculegion-F"]),
T33("crob-kyngat","Kyngat","crob.at","https://crob.at/teams/vgc?page=31","2026-12-12",["Dondozo","Tatsugiri-Droopy","Sylveon","Glimmora","Froslass","Raichu"]),
T33("crob-t24dubb","T24Dubb","crob.at","https://crob.at/teams/vgc?page=31","2026-12-02",["Heatran","Raichu","Terrakion","Sableye","Incineroar","Rillaboom"]),
T33("crob-goyardghazi","GoyardGhazi","crob.at","https://crob.at/teams/vgc?page=31","2026-12-02",["Rillaboom","Gholdengo","Regidrago","Whimsicott","Sneasler","Charizard"]),
T33("crob-m3tz","M3tz","crob.at","https://crob.at/teams/vgc?page=31","2026-12-12",["Raichu","Camerupt","Farigiraf","Primarina","Incineroar","Rillaboom"]),
T33("crob-imstone","imstone","crob.at","https://crob.at/teams/vgc?page=31","2026-12-04",["Archaludon","Basculegion","Pelipper","Farigiraf","Garchomp","Mawile"]),
T33("crob-vishwa-s","Vishwa S","crob.at","https://crob.at/teams/vgc?page=31","2026-12-12",["Garchomp","Whimsicott","Heatran","Zoroark-Hisui","Raichu","Rillaboom"]),
T33("crob-blazekick","BlazeKick","crob.at","https://crob.at/teams/vgc?page=31","2026-12-12",["Metagross","Indeedee-F","Whimsicott","Sneasler","Basculegion-F","Salamence"]),
T33("crob-itsmhido","ItsMhido","crob.at","https://crob.at/teams/vgc?page=31","2026-12-02",["Heatran","Tatsugiri-Droopy","Rillaboom","Incineroar","Primarina","Terrakion"]),
T33("crob-lettitripppp","lettitripppp","crob.at","https://crob.at/teams/vgc?page=32","2026-12-16",["Sneasler","Regidrago","Whimsicott","Charizard","Basculegion","Incineroar"]),
T33("crob-elioshunter","EliosHunter","crob.at","https://crob.at/teams/vgc?page=32","2026-12-12",["Froslass","Heatran","Rillaboom","Regieleki","Kingambit","Sneasler"]),
T33("crob-bennybaningo03","bennybaningo03","crob.at","https://crob.at/teams/vgc?page=32","2026-12-16",["Conkeldurr","Primarina","Rillaboom","Gholdengo","Camerupt","Farigiraf"]),
T33("crob-mira iniki","MiraiNiki","crob.at","https://crob.at/teams/vgc?page=32","2026-12-12",["Froslass","Primarina","Incineroar","Rillaboom","Gholdengo","Raichu"]),
T33("crob-gielbakker","GielBakker","crob.at","https://crob.at/teams/vgc?page=32","2026-12-11",["Regidrago","Metagross","Whimsicott","Indeedee-F","Charizard","Sneasler"]),
T33("crob-blueberryarmadillo600","blueberryarmadillo600 .","crob.at","https://crob.at/teams/vgc?page=32","2026-12-12",["Gholdengo","Rillaboom","Staraptor","Raichu","Heatran","Primarina"]),
T33("crob-dplays99","Dplays99","crob.at","https://crob.at/teams/vgc?page=32","2026-12-02",["Tatsugiri","Dondozo","Sceptile","Whimsicott","Heatran","Glimmora"]),
T33("crob-daniel-h","Daniel H","crob.at","https://crob.at/teams/vgc?page=32","2026-12-02",["Dondozo","Tatsugiri","Raichu","Sneasler","Archaludon","Volcarona"]),
T33("crob-dullo","Dullo","crob.at","https://crob.at/teams/vgc?page=32","2026-12-12",["Rillaboom","Heatran","Primarina","Staraptor","Raichu","Farigiraf"]),
T33("crob-frytki","Frytki","crob.at","https://crob.at/teams/vgc?page=32","2026-12-16",["Raichu","Kingambit","Rillaboom","Blaziken","Dragapult","Primarina"]),
T33("crob-poison14","Poison14","crob.at","https://crob.at/teams/vgc?page=32","2026-12-12",["Dondozo","Tatsugiri","Heatran","Glimmora","Raichu","Staraptor"]),
T33("crob-attik15","Attik15","crob.at","https://crob.at/teams/vgc?page=32","2026-12-12",["Froslass","Heatran","Regieleki","Basculegion","Rillaboom","Sneasler"]),
T33("crob-fritznader983","fritznader983","crob.at","https://crob.at/teams/vgc?page=32","2026-12-02",["Latias","Whimsicott","Terrakion","Incineroar","Milotic","Gholdengo"]),
T33("crob-sundest","Sundest","crob.at","https://crob.at/teams/vgc?page=32","2026-12-10",["Tatsugiri","Incineroar","Rillaboom","Regieleki","Ninetales-Alola","Registeel"]),
T33("crob-dialghite","dialghite","crob.at","https://crob.at/teams/vgc?page=32","2026-12-02",["Whimsicott","Regidrago","Registeel","Charizard","Rillaboom","Terrakion"])
);

/* Tanda 2026-12-18 J: crob.at p.33-34. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-midnight02","Midnight02","crob.at","https://crob.at/teams/vgc?page=33","2026-12-12",["Froslass","Sneasler","Rillaboom","Heatran","Regieleki","Regidrago"]),
T33("crob-ramo","Ramo","crob.at","https://crob.at/teams/vgc?page=33","2026-12-12",["Froslass","Regieleki","Garchomp","Rillaboom","Primarina","Heatran"]),
T33("crob-slimegun","SlimeGun","crob.at","https://crob.at/teams/vgc?page=33","2026-12-09",["Sneasler","Rillaboom","Heatran","Basculegion","Latias","Floette-Eternal"]),
T33("crob-imalbe","imAlbe","crob.at","https://crob.at/teams/vgc?page=33","2026-12-12",["Dondozo","Tatsugiri","Regice","Froslass","Indeedee","Sneasler"]),
T33("crob-colt45","Colt45","crob.at","https://crob.at/teams/vgc?page=33","2026-12-02",["Heatran","Incineroar","Terrakion","Rillaboom","Latias","Floette-Eternal"]),
T33("crob-girthxburger","girthxburger","crob.at","https://crob.at/teams/vgc?page=33","2026-12-02",["Dondozo","Tatsugiri","Archaludon","Grimmsnarl","Politoed","Glimmora"]),
T33("crob-flaneurx","Flaneurx","crob.at","https://crob.at/teams/vgc?page=33","2026-12-12",["Froslass","Sneasler","Sinistcha","Basculegion","Incineroar","Primarina"]),
T33("crob-bytor19","Bytor19","crob.at","https://crob.at/teams/vgc?page=33","2026-12-16",["Whimsicott","Charizard","Garchomp","Sneasler","Gardevoir","Indeedee-F"]),
T33("crob-syl","syl","crob.at","https://crob.at/teams/vgc?page=33","2026-12-12",["Sinistcha","Milotic","Gholdengo","Excadrill","Tyranitar","Staraptor"]),
T33("crob-superoinge22","SuperOinge22","crob.at","https://crob.at/teams/vgc?page=33","2026-12-16",["Regieleki","Charizard","Froslass","Garchomp","Farigiraf","Kingambit"]),
T33("crob-ash","ash","crob.at","https://crob.at/teams/vgc?page=33","2026-12-12",["Archaludon","Pelipper","Basculegion","Raichu","Sneasler","Golisopod"]),
T33("crob-matrodny","MatRodny","crob.at","https://crob.at/teams/vgc?page=33","2026-12-11",["Dondozo","Metagross","Tatsugiri","Indeedee-F","Typhlosion-Hisui","Dragonite"]),
T33("crob-riccardo-cipolletta","Riccardo Cipolletta","crob.at","https://crob.at/teams/vgc?page=33","2026-12-12",["Dragonite","Garchomp","Sneasler","Whimsicott","Charizard","Gholdengo"]),
T33("crob-crazy-bird-dude","Crazy_bird_dude","crob.at","https://crob.at/teams/vgc?page=33","2026-12-02",["Lucario","Scrafty","Incineroar","Farigiraf","Mr. Mime","Heatran"]),
T33("crob-cptauroog","CptAuroOG","crob.at","https://crob.at/teams/vgc?page=33","2026-12-10",["Garchomp","Meganium","Grimmsnarl","Pelipper","Archaludon","Basculegion"]),
T33("crob-finnzvgc","FinnzVGC","crob.at","https://crob.at/teams/vgc?page=33","2026-12-12",["Archaludon","Golisopod","Grimmsnarl","Politoed","Charizard","Garchomp"]),
T33("crob-alexander-daly","Alexander Daly","crob.at","https://crob.at/teams/vgc?page=33","2026-12-04",["Gholdengo","Staraptor","Raichu","Milotic","Rillaboom","Arcanine-Hisui"]),
T33("crob-kaio-m","Kaio M","crob.at","https://crob.at/teams/vgc?page=33","2026-12-12",["Incineroar","Camerupt","Raichu","Primarina","Farigiraf","Rillaboom"]),
T33("crob-smalls","Smalls","crob.at","https://crob.at/teams/vgc?page=33","2026-12-12",["Salamence","Raichu","Sneasler","Primarina","Rillaboom","Heatran"]),
T33("crob-deluludondozo","deluludondozo","crob.at","https://crob.at/teams/vgc?page=34","2026-12-09",["Froslass","Glimmora","Regidrago","Primarina","Whimsicott","Regieleki"]),
T33("crob-frankbaez77","frankbaez77","crob.at","https://crob.at/teams/vgc?page=34","2026-12-02",["Dondozo","Tatsugiri","Garchomp","Raichu","Rillaboom","Incineroar"]),
T33("crob-parlusz","ParlusZ","crob.at","https://crob.at/teams/vgc?page=34","2026-12-07",["Indeedee","Raichu","Regidrago","Incineroar","Salamence","Ninetales-Alola"]),
T33("crob-soniclobisomen","SonicLobisomen","crob.at","https://crob.at/teams/vgc?page=34","2026-12-02",["Terrakion","Whimsicott","Charizard","Regidrago","Farigiraf","Blastoise"]),
T33("crob-hazarai","Hazarai","crob.at","https://crob.at/teams/vgc?page=34","2026-12-05",["Raichu","Mamoswine","Heatran","Regidrago","Whimsicott","Terrakion"]),
T33("crob-pho-pho","Pho Pho","crob.at","https://crob.at/teams/vgc?page=34","2026-12-12",["Dragapult","Sneasler","Rillaboom","Primarina","Farigiraf","Camerupt"]),
T33("crob-eddielr24","EddieLR24","crob.at","https://crob.at/teams/vgc?page=34","2026-12-16",["Glimmora","Regidrago","Farigiraf","Rillaboom","Basculegion","Blaziken"]),
T33("crob-flyingluigis","FlyingLuigis","crob.at","https://crob.at/teams/vgc?page=34","2026-12-12",["Rillaboom","Farigiraf","Raichu","Staraptor","Primarina","Heatran"]),
T33("crob-kb-bush","KB BUSH","crob.at","https://crob.at/teams/vgc?page=34","2026-12-16",["Sneasler","Indeedee-F","Gengar","Primarina","Volcarona","Garchomp"]),
T33("crob-hawaii","Hawaii","crob.at","https://crob.at/teams/vgc?page=34","2026-12-12",["Staraptor","Primarina","Raichu","Rillaboom","Dragapult","Heatran"]),
T33("crob-itssushiii","ItsSushiii","crob.at","https://crob.at/teams/vgc?page=34","2026-12-11",["Farigiraf","Sylveon","Tyranitar","Excadrill","Basculegion-F","Staraptor"]),
T33("crob-atta-yusuf","atta_yusuf","crob.at","https://crob.at/teams/vgc?page=34","2026-12-12",["Swampert","Politoed","Sinistcha","Archaludon","Golisopod","Sableye"]),
T33("crob-jonmarco","Jonmarco","crob.at","https://crob.at/teams/vgc?page=34","2026-12-02",["Dondozo","Tatsugiri-Droopy","Gengar","Ninetales-Alola","Arcanine-Hisui","Rillaboom"]),
T33("crob-rulervgc","Rulervgc","crob.at","https://crob.at/teams/vgc?page=34","2026-12-02",["Dondozo","Tatsugiri","Rillaboom","Heatran","Froslass","Zangoose"]),
T33("crob-lucaouo","lucaouo","crob.at","https://crob.at/teams/vgc?page=34","2026-12-10",["Staraptor","Gholdengo","Raichu","Rillaboom","Primarina","Heatran"]),
T33("crob-yamhvgc","YamhVGC","crob.at","https://crob.at/teams/vgc?page=34","2026-12-13",["Incineroar","Rillaboom","Garchomp","Floette-Eternal","Sneasler","Gengar"]),
T33("crob-divanosauro","Divanosauro","crob.at","https://crob.at/teams/vgc?page=34","2026-12-12",["Floette-Eternal","Dragapult","Heatran","Rillaboom","Sneasler","Regieleki"]),
T33("crob-clouddino","CloudDino","crob.at","https://crob.at/teams/vgc?page=34","2026-12-16",["Froslass","Sneasler","Regieleki","Heatran","Rillaboom","Primarina"]),
T33("crob-raci333","Raci333","crob.at","https://crob.at/teams/vgc?page=34","2026-12-12",["Tatsugiri","Dondozo","Glimmora","Froslass","Volcarona","Garchomp"])
);
EQUIPOS.forEach(function(e){if(e.id==="crob-mira iniki")e.id="crob-miraniki";});

/* Tanda 2026-12-18 K: crob.at p.35-36. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-jordan3t","jordan3t","crob.at","https://crob.at/teams/vgc?page=35","2026-12-17",["Charizard","Metagross","Regidrago","Sneasler","Indeedee-F","Whimsicott"]),
T33("crob-gotou-2","Gotou","crob.at","https://crob.at/teams/vgc?page=35","2026-12-03",["Floette-Eternal","Sinistcha","Sneasler","Heatran","Kingambit","Glimmora"]),
T33("crob-lcsam07","Lcsam07","crob.at","https://crob.at/teams/vgc?page=35","2026-12-12",["Whimsicott","Regidrago","Gengar","Sneasler","Staraptor","Indeedee-F"]),
T33("crob-nicolas-u","Nicolás U","crob.at","https://crob.at/teams/vgc?page=35","2026-12-02",["Heatran","Floette-Eternal","Salamence","Sneasler","Rillaboom","Gholdengo"]),
T33("crob-3wish3","3wish3","crob.at","https://crob.at/teams/vgc?page=35","2026-12-07",["Raichu","Whimsicott","Heatran","Primarina","Rillaboom","Latios"]),
T33("crob-cohen-cummins","Cohen Cummins","crob.at","https://crob.at/teams/vgc?page=35","2026-12-02",["Rillaboom","Charizard","Regidrago","Whimsicott","Staraptor","Gholdengo"]),
T33("crob-davide-siciliano","Davide Siciliano","crob.at","https://crob.at/teams/vgc?page=35","2026-12-12",["Pelipper","Basculegion-F","Sinistcha","Raichu","Golisopod","Archaludon"]),
T33("crob-lilita-carrio","Lilita Carrió","crob.at","https://crob.at/teams/vgc?page=35","2026-12-16",["Raichu","Heatran","Rillaboom","Staraptor","Farigiraf","Sylveon"]),
T33("crob-rick13","Rick13","crob.at","https://crob.at/teams/vgc?page=35","2026-12-12",["Gardevoir","Indeedee-F","Sneasler","Rhyperior","Armarouge","Basculegion-F"]),
T33("crob-rhinothunderhlv","RhinoThunderHLV","crob.at","https://crob.at/teams/vgc?page=35","2026-12-16",["Rillaboom","Charizard","Basculegion","Mamoswine","Raichu","Whimsicott"]),
T33("crob-scion2408","Scion2408","crob.at","https://crob.at/teams/vgc?page=35","2026-12-12",["Heatran","Gengar","Regidrago","Rillaboom","Sneasler","Kingambit"]),
T33("crob-thewi","thewi","crob.at","https://crob.at/teams/vgc?page=35","2026-12-02",["Whimsicott","Regidrago","Gholdengo","Rillaboom","Sneasler","Charizard"]),
T33("crob-outlawnas","Outlawnas","crob.at","https://crob.at/teams/vgc?page=35","2026-12-02",["Rillaboom","Raichu","Sneasler","Altaria","Regieleki","Gliscor"]),
T33("crob-sam776","Sam776","crob.at","https://crob.at/teams/vgc?page=35","2026-12-12",["Whimsicott","Regidrago","Gholdengo","Sneasler","Rillaboom","Heatran"]),
T33("crob-elpez09","ElPez09","crob.at","https://crob.at/teams/vgc?page=35","2026-12-16",["Tyranitar","Excadrill","Kingambit","Rillaboom","Sylveon","Salamence"]),
T33("crob-enrivgc-2","enrivgc","crob.at","https://crob.at/teams/vgc?page=35","2026-12-17",["Latias","Glimmora","Incineroar","Rillaboom","Floette-Eternal","Sneasler"]),
T33("crob-finnzvgc-2","FinnzVGC","crob.at","https://crob.at/teams/vgc?page=36","2026-12-03",["Gengar","Incineroar","Rillaboom","Politoed","Sneasler","Ninetales-Alola"]),
T33("crob-finnhead22","finnhead22","crob.at","https://crob.at/teams/vgc?page=36","2026-12-02",["Golisopod","Charizard","Garchomp","Archaludon","Pelipper","Farigiraf"]),
T33("crob-e1diablo","E1Diablo","crob.at","https://crob.at/teams/vgc?page=36","2026-12-02",["Chesnaught","Rillaboom","Pelipper","Basculegion","Kingambit","Heatran"]),
T33("crob-treinadorzard","TreinadorZard","crob.at","https://crob.at/teams/vgc?page=36","2026-12-14",["Gengar","Politoed","Hippowdon","Incineroar","Rillaboom","Ninetales-Alola"]),
T33("crob-mangolassie","MangoLassie","crob.at","https://crob.at/teams/vgc?page=36","2026-12-16",["Politoed","Charizard","Grimmsnarl","Archaludon","Garchomp","Metagross"]),
T33("crob-freejazz97","freejazz97","crob.at","https://crob.at/teams/vgc?page=36","2026-12-12",["Sneasler","Metagross","Basculegion","Whimsicott","Regidrago","Incineroar"]),
T33("crob-baalgea","Ba_algea","crob.at","https://crob.at/teams/vgc?page=36","2026-12-16",["Incineroar","Rillaboom","Basculegion","Sneasler","Floette-Eternal","Garchomp"]),
T33("crob-leonmagela","LeonMagela","crob.at","https://crob.at/teams/vgc?page=36","2026-12-07",["Cobalion","Rillaboom","Politoed","Archaludon","Swampert","Regieleki"]),
T33("crob-alemacca","AleMacca","crob.at","https://crob.at/teams/vgc?page=36","2026-12-12",["Archaludon","Basculegion","Pelipper","Golisopod","Garchomp","Regieleki"]),
T33("crob-anuu","Anuu","crob.at","https://crob.at/teams/vgc?page=36","2026-12-12",["Latios","Armarouge","Indeedee-F","Flamigo","Regidrago","Primarina"]),
T33("crob-kmilly132","kmilly132","crob.at","https://crob.at/teams/vgc?page=36","2026-12-02",["Latios","Heatran","Raichu","Sneasler","Rillaboom","Klefki"]),
T33("crob-paparott","PapaRott","crob.at","https://crob.at/teams/vgc?page=36","2026-12-02",["Whimsicott","Tatsugiri","Zangoose","Dragonite","Gholdengo","Regieleki"]),
T33("crob-matmvgc","matmvgc","crob.at","https://crob.at/teams/vgc?page=36","2026-12-12",["Froslass","Incineroar","Farigiraf","Primarina","Sneasler","Meowscarada"]),
T33("crob-sidd","Sidd","crob.at","https://crob.at/teams/vgc?page=36","2026-12-16",["Regieleki","Mamoswine","Charizard","Sinistcha","Primarina","Incineroar"]),
T33("crob-peremol","Peremol","crob.at","https://crob.at/teams/vgc?page=36","2026-12-04",["Froslass","Staraptor","Basculegion","Kingambit","Regieleki","Latios"]),
T33("crob-ranny","Ranny","crob.at","https://crob.at/teams/vgc?page=36","2026-12-12",["Kangaskhan","Camerupt","Raichu","Primarina","Rillaboom","Farigiraf"]),
T33("crob-arzarane","Arzarane","crob.at","https://crob.at/teams/vgc?page=36","2026-12-02",["Golisopod","Pawmot","Gardevoir","Milotic","Indeedee-F","Arcanine-Hisui"]),
T33("crob-pangardi","Pangardi","crob.at","https://crob.at/teams/vgc?page=36","2026-12-14",["Incineroar","Basculegion","Raichu","Regirock","Rillaboom","Floette-Eternal"])
);

/* Tanda 2026-12-18 L: crob.at p.37. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-idolazer","IdoLazer","crob.at","https://crob.at/teams/vgc?page=37","2026-12-16",["Whimsicott","Charizard","Garchomp","Floette-Eternal","Basculegion","Incineroar"]),
T33("crob-tpshame","TPShame","crob.at","https://crob.at/teams/vgc?page=37","2026-12-16",["Farigiraf","Dragapult","Primarina","Kingambit","Charizard","Glimmora"]),
T33("crob-merolero","merolero","crob.at","https://crob.at/teams/vgc?page=37","2026-12-07",["Regidrago","Whimsicott","Charizard","Metagross","Sneasler","Farigiraf"]),
T33("crob-desu","Desu","crob.at","https://crob.at/teams/vgc?page=37","2026-12-12",["Registeel","Incineroar","Rillaboom","Sneasler","Garchomp","Vanilluxe"]),
T33("crob-baiken","Baiken","crob.at","https://crob.at/teams/vgc?page=37","2026-12-12",["Froslass","Primarina","Talonflame","Manectric","Heatran","Rillaboom"]),
T33("crob-bounybunny","BounyBunny","crob.at","https://crob.at/teams/vgc?page=37","2026-12-02",["Tyranitar","Heatran","Garchomp","Sinistcha","Rillaboom","Primarina"]),
T33("crob-simsybool","SimsyBool","crob.at","https://crob.at/teams/vgc?page=37","2026-12-02",["Regigigas","Starmie","Incineroar","Sinistcha","Sylveon","Garchomp"]),
T33("crob-zinso","Zinso","crob.at","https://crob.at/teams/vgc?page=37","2026-12-04",["Heatran","Primarina","Farigiraf","Rillaboom","Garchomp","Staraptor"]),
T33("crob-frenzyvgc","FrenzyVGC","crob.at","https://crob.at/teams/vgc?page=37","2026-12-12",["Raichu","Salamence","Gholdengo","Primarina","Rillaboom","Heatran"]),
T33("crob-sanji03","SANJI_03","crob.at","https://crob.at/teams/vgc?page=37","2026-12-12",["Salamence","Froslass","Excadrill","Tyranitar","Primarina","Rillaboom"]),
T33("crob-gmaddox","Gmaddox","crob.at","https://crob.at/teams/vgc?page=37","2026-12-02",["Staraptor","Raichu","Gholdengo","Rillaboom","Arcanine-Hisui","Primarina"]),
T33("crob-mattpode3","Mattpode3","crob.at","https://crob.at/teams/vgc?page=37","2026-12-16",["Garchomp","Raichu","Rillaboom","Primarina","Heatran","Sneasler"]),
T33("crob-othunder21","othunder21","crob.at","https://crob.at/teams/vgc?page=37","2026-12-02",["Regidrago","Whimsicott","Froslass","Sneasler","Heatran","Basculegion"]),
T33("crob-evan-santos","Evan_santos","crob.at","https://crob.at/teams/vgc?page=37","2026-12-12",["Staraptor","Basculegion","Regieleki","Incineroar","Rillaboom","Floette-Eternal"]),
T33("crob-thechoiceoffreedom","TheChoiceoffreedom","crob.at","https://crob.at/teams/vgc?page=37","2026-12-16",["Heatran","Ninetales-Alola","Rillaboom","Basculegion","Garchomp","Sneasler"]),
T33("crob-giulia-n","Giulia N","crob.at","https://crob.at/teams/vgc?page=37","2026-12-12",["Salamence","Basculegion","Heatran","Incineroar","Rillaboom","Floette-Eternal"])
);

/* Tanda 2026-12-18 M: crob.at p.38. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-aizawa","Aizawa","crob.at","https://crob.at/teams/vgc?page=38","2026-12-11",["Heatran","Rillaboom","Ninetales-Alola","Basculegion","Kingambit","Raichu"]),
T33("crob-advailuffy","AdvaiLuffy","crob.at","https://crob.at/teams/vgc?page=38","2026-12-12",["Gengar","Incineroar","Sinistcha","Archaludon","Pelipper","Swampert"]),
T33("crob-stonestormvgc","StoneStormVGC","crob.at","https://crob.at/teams/vgc?page=38","2026-12-02",["Latias","Staraptor","Glimmora","Rillaboom","Heatran","Primarina"]),
T33("crob-spry","Spry","crob.at","https://crob.at/teams/vgc?page=38","2026-12-02",["Regieleki","Raichu","Whimsicott","Froslass","Milotic","Incineroar"]),
T33("crob-ib","IB","crob.at","https://crob.at/teams/vgc?page=38","2026-12-12",["Dragonite","Golisopod","Farigiraf","Sneasler","Primarina","Rillaboom"]),
T33("crob-psyxzz4","Psyxzz4","crob.at","https://crob.at/teams/vgc?page=38","2026-12-16",["Floette-Eternal","Raichu","Heatran","Rillaboom","Incineroar","Basculegion"]),
T33("crob-sonicswaden","SonicsWaden","crob.at","https://crob.at/teams/vgc?page=38","2026-12-12",["Basculegion","Rillaboom","Staraptor","Gholdengo","Raichu","Ninetales-Alola"]),
T33("crob-brook16t","brook_16t","crob.at","https://crob.at/teams/vgc?page=38","2026-12-12",["Rillaboom","Whimsicott","Heatran","Garchomp","Indeedee-F","Alakazam"]),
T33("crob-kutf1","KUTF1","crob.at","https://crob.at/teams/vgc?page=38","2026-12-02",["Tatsugiri","Basculegion","Farigiraf","Archaludon","Pelipper","Baxcalibur"]),
T33("crob-faux0011","Faux0011","crob.at","https://crob.at/teams/vgc?page=38","2026-12-10",["Regidrago","Raichu","Primarina","Rillaboom","Farigiraf","Camerupt"]),
T33("crob-mauveracor","mauveracor","crob.at","https://crob.at/teams/vgc?page=38","2026-12-12",["Kingambit","Raichu","Sneasler","Primarina","Rillaboom","Salamence"]),
T33("crob-evelyn-k","Evelyn K","crob.at","https://crob.at/teams/vgc?page=38","2026-12-16",["Froslass","Regieleki","Sneasler","Kingambit","Basculegion","Scovillain"]),
T33("crob-argylevgc","ArgyleVGC","crob.at","https://crob.at/teams/vgc?page=38","2026-12-04",["Pyroar","Ninetales","Rillaboom","Whimsicott","Zangoose","Regidrago"]),
T33("crob-davidxrt","DaviDXrt","crob.at","https://crob.at/teams/vgc?page=38","2026-12-12",["Garchomp","Heatran","Whimsicott","Sneasler","Aerodactyl","Raichu"]),
T33("crob-testing444","Testing444","crob.at","https://crob.at/teams/vgc?page=38","2026-12-09",["Pelipper","Venusaur","Archaludon","Charizard","Swampert","Grimmsnarl"]),
T33("crob-mehrzweckkarton","MehrzweckKarton","crob.at","https://crob.at/teams/vgc?page=38","2026-12-12",["Regieleki","Froslass","Regice","Heatran","Basculegion","Scrafty"]),
T33("crob-simoeldiablo","Simoeldiablo","crob.at","https://crob.at/teams/vgc?page=38","2026-12-02",["Charizard","Whimsicott","Garchomp","Sneasler","Regidrago","Gholdengo"]),
T33("crob-teach12","Teach_12","crob.at","https://crob.at/teams/vgc?page=38","2026-12-02",["Dondozo","Tatsugiri","Glimmora","Pawmot","Incineroar","Froslass"]),
T33("crob-naovi","Naovi","crob.at","https://crob.at/teams/vgc?page=38","2026-12-12",["Rillaboom","Regidrago","Sneasler","Whimsicott","Raichu","Kingambit"])
);

/* Tanda 2026-12-18 N: crob.at p.39. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-gielbakker","GielBakker","crob.at","https://crob.at/teams/vgc?page=39","2026-12-16",["Raichu","Salamence","Heatran","Rillaboom","Sneasler","Basculegion"]),
T33("crob-yugansh","Yugansh","crob.at","https://crob.at/teams/vgc?page=39","2026-12-12",["Venusaur","Charizard","Indeedee-F","Gardevoir","Sneasler","Garchomp"]),
T33("crob-klint","KLINT","crob.at","https://crob.at/teams/vgc?page=39","2026-12-12",["Froslass","Regidrago","Heatran","Rillaboom","Sneasler","Regieleki"]),
T33("crob-sortikun","Sortikun","crob.at","https://crob.at/teams/vgc?page=39","2026-12-12",["Dragonite","Basculegion","Sneasler","Kingambit","Delphox","Garchomp"]),
T33("crob-zip","zip","crob.at","https://crob.at/teams/vgc?page=39","2026-12-02",["Heatran","Dragonite","Floette-Eternal","Regieleki","Basculegion","Sneasler"]),
T33("crob-yuma0o","Yuma0O","crob.at","https://crob.at/teams/vgc?page=39","2026-12-10",["Raichu","Primarina","Rillaboom","Staraptor","Farigiraf","Heatran"]),
T33("crob-nehek","Nehek","crob.at","https://crob.at/teams/vgc?page=39","2026-12-16",["Crabominable","Toucannon","Indeedee-F","Latias","Ariados","Absol"]),
T33("crob-igi2408","Igi2408","crob.at","https://crob.at/teams/vgc?page=39","2026-12-12",["Dondozo","Tatsugiri","Rillaboom","Sneasler","Kingambit","Ninetales-Alola"]),
T33("crob-feis","Feis","crob.at","https://crob.at/teams/vgc?page=39","2026-12-09",["Tatsugiri-Droopy","Dondozo","Rillaboom","Glimmora","Kingambit","Froslass"]),
T33("crob-samuel","Samuel","crob.at","https://crob.at/teams/vgc?page=39","2026-12-02",["Charizard","Regidrago","Kingambit","Rillaboom","Whimsicott","Palafin"]),
T33("crob-zach-k","Zach K","crob.at","https://crob.at/teams/vgc?page=39","2026-12-02",["Froslass","Salamence","Rillaboom","Heatran","Basculegion","Sneasler"]),
T33("crob-snakeart","SnakeArt","crob.at","https://crob.at/teams/vgc?page=39","2026-12-05",["Sableye","Milotic","Venusaur","Registeel","Incineroar","Florges"]),
T33("crob-cross2","Cross2","crob.at","https://crob.at/teams/vgc?page=39","2026-12-16",["Camerupt","Rillaboom","Farigiraf","Sableye","Dondozo","Tatsugiri"]),
T33("crob-cyanbalthy","cyanbalthy","crob.at","https://crob.at/teams/vgc?page=39","2026-12-12",["Volcarona","Garchomp","Incineroar","Rillaboom","Aegislash","Swampert"]),
T33("crob-payojaim","Payojaim","crob.at","https://crob.at/teams/vgc?page=39","2026-12-16",["Flamigo","Kingambit","Rillaboom","Dragapult","Raichu","Metagross"]),
T33("crob-silver24","Silver24","crob.at","https://crob.at/teams/vgc?page=39","2026-12-12",["Rotom-Heat","Sceptile","Gholdengo","Kingambit","Froslass","Farigiraf"])
);

/* Tanda 2026-12-18 O: crob.at p.40. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-huntervgc2326","HunterVGC2326","crob.at","https://crob.at/teams/vgc?page=40","2026-12-11",["Salamence","Heatran","Basculegion","Sneasler","Ninetales-Alola","Rillaboom"]),
T33("crob-gamebreaker34","GameBreaker34","crob.at","https://crob.at/teams/vgc?page=40","2026-12-12",["Heatran","Garchomp","Regieleki","Whimsicott","Terrakion","Rillaboom"]),
T33("crob-celli1904","Celli1904","crob.at","https://crob.at/teams/vgc?page=40","2026-12-02",["Raichu","Cobalion","Incineroar","Garchomp","Latios","Ninetales-Alola"]),
T33("crob-a8060","a8060","crob.at","https://crob.at/teams/vgc?page=40","2026-12-13",["Steelix","Tyranitar","Houndstone","Farigiraf","Regidrago","Staraptor"]),
T33("crob-ionnss","ionnss","crob.at","https://crob.at/teams/vgc?page=40","2026-12-12",["Archaludon","Pelipper","Sinistcha","Raichu","Golisopod","Basculegion-F"]),
T33("crob-kowasabii","kowasabii","crob.at","https://crob.at/teams/vgc?page=40","2026-12-16",["Regidrago","Ninetales-Alola","Rillaboom","Gengar","Kingambit","Sneasler"]),
T33("crob-solrak","SolraK","crob.at","https://crob.at/teams/vgc?page=40","2026-12-12",["Froslass","Heatran","Rillaboom","Regieleki","Corviknight","Garchomp"]),
T33("crob-irvy","Irvy","crob.at","https://crob.at/teams/vgc?page=40","2026-12-12",["Heatran","Whimsicott","Gengar","Regidrago","Staraptor","Basculegion"]),
T33("crob-emanuele12340","emanuele12340","crob.at","https://crob.at/teams/vgc?page=40","2026-12-03",["Tatsugiri-Stretchy","Incineroar","Rillaboom","Sneasler","Floette-Eternal","Gholdengo"]),
T33("crob-wwhited","Wwhited","crob.at","https://crob.at/teams/vgc?page=40","2026-12-12",["Raichu","Primarina","Staraptor","Heatran","Rillaboom","Garchomp"]),
T33("crob-smogolem","Smogolem","crob.at","https://crob.at/teams/vgc?page=40","2026-12-02",["Golurk","Farigiraf","Rillaboom","Zangoose","Heatran","Terrakion"]),
T33("crob-tristanbubba","TristanBubba","crob.at","https://crob.at/teams/vgc?page=40","2026-12-02",["Heatran","Rillaboom","Latios","Milotic","Tyranitar","Houndstone"]),
T33("crob-farigiboy","FarigiBoy","crob.at","https://crob.at/teams/vgc?page=40","2026-12-05",["Latios","Annihilape","Raichu","Rillaboom","Ninetales-Alola","Heatran"]),
T33("crob-lightanight08","LightaNight08","crob.at","https://crob.at/teams/vgc?page=40","2026-12-12",["Charizard","Garchomp","Whimsicott","Basculegion","Kingambit","Floette-Eternal"]),
T33("crob-craboele","Craboele","crob.at","https://crob.at/teams/vgc?page=40","2026-12-12",["Heatran","Ninetales-Alola","Basculegion","Staraptor","Regidrago","Farigiraf"]),
T33("crob-vitigoleiro","Vitigoleiro","crob.at","https://crob.at/teams/vgc?page=40","2026-12-16",["Raichu","Regidrago","Charizard","Sneasler","Farigiraf","Whimsicott"])
);

/* Tanda 2026-12-18 P: crob.at p.41. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-kyon","Kyon","crob.at","https://crob.at/teams/vgc?page=41","2026-12-11",["Garchomp","Staraptor","Rillaboom","Primarina","Sneasler","Heatran"]),
T33("crob-elias","Elias","crob.at","https://crob.at/teams/vgc?page=41","2026-12-02",["Sneasler","Charizard","Garchomp","Gengar","Regidrago","Rillaboom"]),
T33("crob-wish","Wish","crob.at","https://crob.at/teams/vgc?page=41","2026-12-16",["Froslass","Heatran","Sneasler","Regieleki","Garchomp","Primarina"]),
T33("crob-gallade","Gallade","crob.at","https://crob.at/teams/vgc?page=41","2026-12-12",["Salamence","Rillaboom","Heatran","Primarina","Sneasler","Incineroar"]),
T33("crob-nazgul","Nazgul","crob.at","https://crob.at/teams/vgc?page=41","2026-12-11",["Charizard","Whimsicott","Farigiraf","Basculegion","Regieleki","Sneasler"]),
T33("crob-soul","Soul","crob.at","https://crob.at/teams/vgc?page=41","2026-12-12",["Ninetales-Alola","Basculegion","Armarouge","Sinistcha","Kingambit","Sneasler"]),
T33("crob-iceberge","Iceberge","crob.at","https://crob.at/teams/vgc?page=41","2026-12-12",["Heatran","Staraptor","Primarina","Rillaboom","Gholdengo","Arcanine-Hisui"]),
T33("crob-luna","Luna","crob.at","https://crob.at/teams/vgc?page=41","2026-12-11",["Whimsicott","Charizard","Garchomp","Staraptor","Sneasler","Primarina"]),
T33("crob-kamran-n","Kamran N","crob.at","https://crob.at/teams/vgc?page=41","2026-12-12",["Salamence","Heatran","Rillaboom","Primarina","Sneasler","Gholdengo"]),
T33("crob-adrianvgc","AdrianVGC","crob.at","https://crob.at/teams/vgc?page=41","2026-12-12",["Primarina","Sneasler","Rillaboom","Heatran","Garchomp","Froslass"]),
T33("crob-hikari","Hikari","crob.at","https://crob.at/teams/vgc?page=41","2026-12-12",["Froslass","Heatran","Rillaboom","Sneasler","Regieleki","Basculegion"]),
T33("crob-velos","Velos","crob.at","https://crob.at/teams/vgc?page=41","2026-12-13",["Salamence","Primarina","Heatran","Rillaboom","Gholdengo","Sneasler"]),
T33("crob-ryo","Ryo","crob.at","https://crob.at/teams/vgc?page=41","2026-12-12",["Garchomp","Heatran","Rillaboom","Primarina","Sneasler","Staraptor"])
);

/* Tanda 2026-12-18 Q: crob.at p.42. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-igi2408-2","Igi2408","crob.at","https://crob.at/teams/vgc?page=42","2026-12-07",["Dondozo","Tatsugiri","Whimsicott","Regidrago","Incineroar","Rillaboom"]),
T33("crob-wb-vg","Wb_vg","crob.at","https://crob.at/teams/vgc?page=42","2026-12-12",["Pelipper","Basculegion","Archaludon","Grimmsnarl","Metagross","Scovillain"]),
T33("crob-premkumar","Premkumar","crob.at","https://crob.at/teams/vgc?page=42","2026-12-12",["Rillaboom","Sneasler","Regieleki","Whimsicott","Charizard","Basculegion"]),
T33("crob-wertyeb","wertyeb","crob.at","https://crob.at/teams/vgc?page=42","2026-12-02",["Salamence","Heatran","Rillaboom","Sneasler","Primarina","Regieleki"]),
T33("crob-braxtonbo2025","braxtonbo2025","crob.at","https://crob.at/teams/vgc?page=42","2026-12-02",["Kangaskhan","Blastoise","Farigiraf","Torkoal","Vivillon","Basculegion"]),
T33("crob-profmush","ProfMush","crob.at","https://crob.at/teams/vgc?page=42","2026-12-12",["Salamence","Sneasler","Kingambit","Farigiraf","Primarina","Raichu"]),
T33("crob-juancitoa","JuancitoA","crob.at","https://crob.at/teams/vgc?page=42","2026-12-16",["Regieleki","Basculegion","Golisopod","Archaludon","Pelipper","Sneasler"]),
T33("crob-charizardgod","CharizardGOD","crob.at","https://crob.at/teams/vgc?page=42","2026-12-04",["Delphox","Whimsicott","Sneasler","Farigiraf","Rillaboom","Primarina"]),
T33("crob-lightkira","Lightkira","crob.at","https://crob.at/teams/vgc?page=42","2026-12-12",["Raichu","Latias","Rillaboom","Flamigo","Heatran","Primarina"]),
T33("crob-gelskii","Gelskii","crob.at","https://crob.at/teams/vgc?page=42","2026-12-02",["Indeedee-F","Sneasler","Heatran","Regidrago","Whimsicott","Gholdengo"]),
T33("crob-jogadorzero","JogadorZero","crob.at","https://crob.at/teams/vgc?page=42","2026-12-14",["Metagross","Rillaboom","Sneasler","Dragapult","Primarina","Raichu"]),
T33("crob-luis-miguel","Luis Miguel","crob.at","https://crob.at/teams/vgc?page=42","2026-12-12",["Heatran","Rillaboom","Whimsicott","Regidrago","Froslass","Sneasler"]),
T33("crob-florens44","Florens44","crob.at","https://crob.at/teams/vgc?page=42","2026-12-11",["Metagross","Regidrago","Indeedee-F","Sneasler","Heatran","Whimsicott"]),
T33("crob-alistarvgc","AlistarVGC","crob.at","https://crob.at/teams/vgc?page=42","2026-12-12",["Oranguru","Regidrago","Hatterene","Spiritomb","Golisopod","Sableye"]),
T33("crob-kaori-uy","kaori_uy","crob.at","https://crob.at/teams/vgc?page=42","2026-12-02",["Whimsicott","Staraptor","Regidrago","Gholdengo","Delphox","Tsareena"]),
T33("crob-katiclus","Katiclus","crob.at","https://crob.at/teams/vgc?page=42","2026-12-16",["Scovillain","Kingambit","Salamence","Sylveon","Sneasler","Basculegion"])
);

/* Tanda 2026-12-18 R: crob.at p.43. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-eduardo-leite","Eduardo_Leite","crob.at","https://crob.at/teams/vgc?page=43","2026-12-04",["Heatran","Rillaboom","Milotic","Froslass","Scovillain","Regieleki"]),
T33("crob-grimmblak76","Grimmblak76","crob.at","https://crob.at/teams/vgc?page=43","2026-12-12",["Floette-Eternal","Incineroar","Rillaboom","Sneasler","Basculegion","Regieleki"]),
T33("crob-wugglett","Wugglett","crob.at","https://crob.at/teams/vgc?page=43","2026-12-02",["Latias","Golisopod","Latios","Kingambit","Sinistcha","Ninetales-Alola"]),
T33("crob-cactusmax","Cactusmax","crob.at","https://crob.at/teams/vgc?page=43","2026-12-16",["Floette-Eternal","Incineroar","Rillaboom","Garchomp","Basculegion","Sneasler"]),
T33("crob-pscl","pscl","crob.at","https://crob.at/teams/vgc?page=43","2026-12-02",["Pelipper","Golisopod","Basculegion-F","Archaludon","Rillaboom","Raichu"]),
T33("crob-vedantff12345","vedantff12345","crob.at","https://crob.at/teams/vgc?page=43","2026-12-12",["Glimmora","Clefable","Rillaboom","Kingambit","Garchomp","Volcarona"]),
T33("crob-superscarymonster","SuperScaryMonster","crob.at","https://crob.at/teams/vgc?page=43","2026-12-16",["Farigiraf","Incineroar","Rillaboom","Raichu","Camerupt","Primarina"]),
T33("crob-ayrin","Ayrin","crob.at","https://crob.at/teams/vgc?page=43","2026-12-11",["Charizard","Whimsicott","Basculegion","Garchomp","Floette-Eternal","Kingambit"]),
T33("crob-stefanx","Stefanx","crob.at","https://crob.at/teams/vgc?page=43","2026-12-12",["Froslass","Regieleki","Heatran","Rillaboom","Sneasler","Latias"]),
T33("crob-xcylito","xcylito","crob.at","https://crob.at/teams/vgc?page=43","2026-12-02",["Regidrago","Incineroar","Gholdengo","Whimsicott","Floette-Eternal","Rillaboom"]),
T33("crob-ringopk","RingoPK","crob.at","https://crob.at/teams/vgc?page=43","2026-12-12",["Heatran","Sneasler","Rillaboom","Basculegion","Regieleki","Froslass"]),
T33("crob-hrishi","Hrishi","crob.at","https://crob.at/teams/vgc?page=43","2026-12-16",["Armarouge","Indeedee-F","Latios","Excadrill","Tyranitar","Staraptor"]),
T33("crob-138mysx","138mysx","crob.at","https://crob.at/teams/vgc?page=43","2026-12-12",["Rillaboom","Gholdengo","Primarina","Salamence","Incineroar","Raichu"]),
T33("crob-yamhvgc-2","YamhVGC","crob.at","https://crob.at/teams/vgc?page=43","2026-12-12",["Farigiraf","Whimsicott","Regidrago","Gengar","Sneasler","Charizard"]),
T33("crob-maidiremaik","maidiremaik","crob.at","https://crob.at/teams/vgc?page=43","2026-12-12",["Incineroar","Rillaboom","Raichu","Terrakion","Grimmsnarl","Basculegion-F"]),
T33("crob-tomatosaiyan","TomatoSaiyan","crob.at","https://crob.at/teams/vgc?page=43","2026-12-02",["Torkoal","Kangaskhan","Mawile","Vileplume","Farigiraf","Staraptor"]),
T33("crob-alec-h","Alec H","crob.at","https://crob.at/teams/vgc?page=43","2026-12-10",["Rillaboom","Chandelure","Farigiraf","Ninetales-Alola","Whimsicott","Regidrago"])
);

/* Tanda 2026-12-18 S: crob.at p.44. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-aregularguy","ARegularGuy","crob.at","https://crob.at/teams/vgc?page=44","2026-12-02",["Froslass","Regieleki","Heatran","Kingambit","Rillaboom","Sneasler"]),
T33("crob-chetry","Chetry","crob.at","https://crob.at/teams/vgc?page=44","2026-12-16",["Raichu","Salamence","Rillaboom","Basculegion","Heatran","Sylveon"]),
T33("crob-raiki","Raiki","crob.at","https://crob.at/teams/vgc?page=44","2026-12-12",["Incineroar","Sinistcha","Sneasler","Primarina","Kingambit","Latias"]),
T33("crob-lesrlo","Lesrlo","crob.at","https://crob.at/teams/vgc?page=44","2026-12-02",["Regidrago","Salamence","Gholdengo","Rillaboom","Incineroar","Raichu"]),
T33("crob-infernomoose","Infernomoose","crob.at","https://crob.at/teams/vgc?page=44","2026-12-02",["Staraptor","Gholdengo","Raichu","Rillaboom","Heatran","Primarina"]),
T33("crob-jinnius","Jinnius","crob.at","https://crob.at/teams/vgc?page=44","2026-12-16",["Kingambit","Sneasler","Salamence","Heatran","Raichu","Rillaboom"]),
T33("crob-danielacorn","DanielAcorn","crob.at","https://crob.at/teams/vgc?page=44","2026-12-12",["Dragapult","Glimmora","Dondozo","Tatsugiri","Golisopod","Sneasler"]),
T33("crob-ribnaturall","Ribnaturall","crob.at","https://crob.at/teams/vgc?page=44","2026-12-12",["Raichu","Gholdengo","Primarina","Dragonite","Rillaboom","Incineroar"]),
T33("crob-lillyrosethedemon","Lillyrosethedemon","crob.at","https://crob.at/teams/vgc?page=44","2026-12-02",["Heatran","Staraptor","Hydreigon","Toxapex","Whimsicott","Mamoswine"]),
T33("crob-ewanga","EwanGa","crob.at","https://crob.at/teams/vgc?page=44","2026-12-10",["Latias","Raichu","Gholdengo","Primarina","Sneasler","Rillaboom"]),
T33("crob-hrishi-2","Hrishi","crob.at","https://crob.at/teams/vgc?page=44","2026-12-12",["Farigiraf","Glimmora","Sneasler","Raichu","Torkoal","Staraptor"]),
T33("crob-megarich","MegaRich","crob.at","https://crob.at/teams/vgc?page=44","2026-12-16",["Talonflame","Garchomp","Sinistcha","Froslass","Dondozo","Tatsugiri-Stretchy"]),
T33("crob-gus0z","Gus_0Z","crob.at","https://crob.at/teams/vgc?page=44","2026-12-12",["Archaludon","Pelipper","Salamence","Grimmsnarl","Basculegion","Meganium"]),
T33("crob-gun01","Gun01","crob.at","https://crob.at/teams/vgc?page=44","2026-12-12",["Whimsicott","Raichu","Sneasler","Armarouge","Indeedee-F","Regidrago"]),
T33("crob-kb-bush-2","KB BUSH","crob.at","https://crob.at/teams/vgc?page=44","2026-12-09",["Sneasler","Indeedee-F","Gengar","Primarina","Volcarona","Metagross"]),
T33("crob-luna-grace","Luna Grace","crob.at","https://crob.at/teams/vgc?page=44","2026-12-12",["Cobalion","Rillaboom","Heatran","Ninetales-Alola","Gengar","Latias"])
);

/* Tanda 2026-12-18 T: crob.at p.45. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-ortizvgc","OrtizVGC","crob.at","https://crob.at/teams/vgc?page=45","2026-12-02",["Regidrago","Whimsicott","Gholdengo","Heatran","Milotic","Raichu"]),
T33("crob-cromo","Cromo","crob.at","https://crob.at/teams/vgc?page=45","2026-12-02",["Archaludon","Pelipper","Meganium","Rillaboom","Vivillon","Greninja"]),
T33("crob-aarubi","Aarubi","crob.at","https://crob.at/teams/vgc?page=45","2026-12-05",["Heatran","Ninetales-Alola","Basculegion","Staraptor","Farigiraf","Regidrago"]),
T33("crob-gaurav-g","GAURAV G","crob.at","https://crob.at/teams/vgc?page=45","2026-12-12",["Salamence","Gholdengo","Primarina","Indeedee-F","Sneasler","Armarouge"]),
T33("crob-anton-s","Anton S","crob.at","https://crob.at/teams/vgc?page=45","2026-12-16",["Whimsicott","Regidrago","Indeedee-F","Sneasler","Charizard","Metagross"]),
T33("crob-katiclus-2","Katiclus","crob.at","https://crob.at/teams/vgc?page=45","2026-12-12",["Latias","Basculegion","Lycanroc-Dusk","Kingambit","Sneasler","Meganium"]),
T33("crob-damon88","Damon88","crob.at","https://crob.at/teams/vgc?page=45","2026-12-12",["Garchomp","Incineroar","Rillaboom","Staraptor","Primarina","Gholdengo"]),
T33("crob-heat-wavers","heat_wavers","crob.at","https://crob.at/teams/vgc?page=45","2026-12-11",["Sneasler","Regieleki","Froslass","Heatran","Rillaboom","Garchomp"]),
T33("crob-zrubiy","Zrubiy","crob.at","https://crob.at/teams/vgc?page=45","2026-12-12",["Raichu","Dragonite","Tyranitar","Excadrill","Venusaur","Rotom-Wash"]),
T33("crob-bigthomsd","BigThomsd","crob.at","https://crob.at/teams/vgc?page=45","2026-12-02",["Raichu","Latias","Rillaboom","Primarina","Heatran","Sneasler"]),
T33("crob-finnick","Finnick","crob.at","https://crob.at/teams/vgc?page=45","2026-12-12",["Flamigo","Whimsicott","Charizard","Raichu","Regidrago","Kingambit"]),
T33("crob-braindamagevgc","BrainDamageVGC","crob.at","https://crob.at/teams/vgc?page=45","2026-12-12",["Sneasler","Dragonite","Kingambit","Raichu","Basculegion","Ninetales-Alola"]),
T33("crob-gerva02vgc","Gerva02VGC","crob.at","https://crob.at/teams/vgc?page=45","2026-12-12",["Whimsicott","Charizard","Sneasler","Garchomp","Regidrago","Kingambit"]),
T33("crob-micmoo1","Micmoo1","crob.at","https://crob.at/teams/vgc?page=45","2026-12-12",["Chandelure","Whimsicott","Rillaboom","Sneasler","Mamoswine","Regidrago"]),
T33("crob-themoistpleb","TheMoistPleb","crob.at","https://crob.at/teams/vgc?page=45","2026-12-02",["Raichu","Rillaboom","Heatran","Sylveon","Staraptor","Basculegion"]),
T33("crob-sooner","Sooner","crob.at","https://crob.at/teams/vgc?page=45","2026-12-07",["Sneasler","Rillaboom","Salamence","Heatran","Raichu","Primarina"]),
T33("crob-mongoos19","Mongoos19","crob.at","https://crob.at/teams/vgc?page=45","2026-12-02",["Heatran","Whimsicott","Regidrago","Farigiraf","Rillaboom","Raichu"])
);

/* Correccion 2026-12-18: identificadores internos repetidos marcados por revisar.html. */
(function(){var vistos={};EQUIPOS.forEach(function(e){if(vistos[e.id]){var n=2;while(vistos[e.id+"-"+n])n++;e.id=e.id+"-"+n;}vistos[e.id]=1;});})();



/* Tanda 2026-12-18 U: crob.at p.46. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-reddo161","Reddo161","crob.at","https://crob.at/teams/vgc?page=46","2026-12-05",["Sylveon","Toxapex","Garchomp","Venusaur","Charizard","Incineroar"]),
T33("crob-mikusnow","mikusnow","crob.at","https://crob.at/teams/vgc?page=46","2026-12-12",["Raichu","Ninetales-Alola","Rillaboom","Heatran","Basculegion","Latios"]),
T33("crob-yoyoh19","Yoyoh19","crob.at","https://crob.at/teams/vgc?page=46","2026-12-16",["Dragapult","Glimmora","Whimsicott","Rillaboom","Charizard","Sneasler"]),
T33("crob-sheikko","Sheikko","crob.at","https://crob.at/teams/vgc?page=46","2026-12-12",["Farigiraf","Heatran","Primarina","Raichu","Rillaboom","Salamence"]),
T33("crob-kingtutino","Kingtutino","crob.at","https://crob.at/teams/vgc?page=46","2026-12-16",["Gengar","Incineroar","Primarina","Rillaboom","Raichu","Kommo-o"]),
T33("crob-nolpac","Nolpac","crob.at","https://crob.at/teams/vgc?page=46","2026-12-12",["Regieleki","Froslass","Heatran","Rillaboom","Garchomp","Sneasler"]),
T33("crob-sooner-2","Sooner","crob.at","https://crob.at/teams/vgc?page=46","2026-12-11",["Delphox","Sneasler","Basculegion","Salamence","Kingambit","Garchomp"]),
T33("crob-twotaptony","TwoTapTony","crob.at","https://crob.at/teams/vgc?page=46","2026-12-12",["Mamoswine","Heatran","Rillaboom","Primarina","Latias","Froslass"]),
T33("crob-conmoment","conmoment","crob.at","https://crob.at/teams/vgc?page=46","2026-12-02",["Regidrago","Registeel","Whimsicott","Flamigo","Tatsugiri","Incineroar"]),
T33("crob-theflaminflamigos","TheFlaminFlamigos","crob.at","https://crob.at/teams/vgc?page=46","2026-12-02",["Dondozo","Tatsugiri","Gengar","Incineroar","Rillaboom","Flamigo"]),
T33("crob-luis-miguel-2","Luis Miguel","crob.at","https://crob.at/teams/vgc?page=46","2026-12-10",["Rillaboom","Charizard","Whimsicott","Primarina","Sneasler","Raichu"]),
T33("crob-jerry-y","Jerry Y","crob.at","https://crob.at/teams/vgc?page=46","2026-12-13",["Delphox","Sneasler","Regidrago","Whimsicott","Gholdengo","Primarina"]),
T33("crob-rayo23vgc","Rayo23vgc","crob.at","https://crob.at/teams/vgc?page=46","2026-12-16",["Beedrill","Raichu","Aromatisse","Kingambit","Basculegion","Latios"]),
T33("crob-kontery40","KonterY40","crob.at","https://crob.at/teams/vgc?page=46","2026-12-12",["Camerupt","Farigiraf","Rillaboom","Primarina","Kingambit","Salamence"]),
T33("crob-nmr-kuroryu","NMR | Kuroryu","crob.at","https://crob.at/teams/vgc?page=46","2026-12-17",["Heatran","Rillaboom","Raichu","Mamoswine","Primarina","Salamence"]),
T33("crob-j-p","J P","crob.at","https://crob.at/teams/vgc?page=46","2026-12-12",["Whimsicott","Charizard","Garchomp","Sneasler","Kingambit","Basculegion"]),
T33("crob-luxerna","Luxerna","crob.at","https://crob.at/teams/vgc?page=46","2026-12-02",["Froslass","Salamence","Heatran","Sneasler","Primarina","Rillaboom"])
);

/* Tanda 2026-12-18 V: crob.at p.47. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-amphinooby","Amphinooby","crob.at","https://crob.at/teams/vgc?page=47","2026-12-02",["Rillaboom","Dondozo","Tatsugiri","Regieleki","Heatran","Staraptor"]),
T33("crob-zzurxo","Zzurxo","crob.at","https://crob.at/teams/vgc?page=47","2026-12-16",["Registeel","Regice","Regidrago","Regieleki","Audino","Incineroar"]),
T33("crob-silvermac","SilverMac","crob.at","https://crob.at/teams/vgc?page=47","2026-12-12",["Regidrago","Incineroar","Rillaboom","Gengar","Primarina","Flamigo"]),
T33("crob-trimoxis12","TRIMOXIS12","crob.at","https://crob.at/teams/vgc?page=47","2026-12-16",["Rillaboom","Glimmora","Dragapult","Heatran","Primarina","Staraptor"]),
T33("crob-shinynono","Shinynono","crob.at","https://crob.at/teams/vgc?page=47","2026-12-07",["Swampert","Regidrago","Pelipper","Meganium","Typhlosion-Hisui","Sneasler"]),
T33("crob-farigiboy-2","FarigiBoy","crob.at","https://crob.at/teams/vgc?page=47","2026-12-12",["Annihilape","Ninetales-Alola","Kingambit","Latios","Raichu","Heatran"]),
T33("crob-averagememer57","averagememer57","crob.at","https://crob.at/teams/vgc?page=47","2026-12-02",["Dondozo","Tatsugiri","Glimmora","Pelipper","Grimmsnarl","Archaludon"]),
T33("crob-datguyjimmeh","DatGuyJimmeh","crob.at","https://crob.at/teams/vgc?page=47","2026-12-02",["Blaziken","Dragapult","Clefable","Incineroar","Rillaboom","Tatsugiri"]),
T33("crob-altkyle","Altkyle","crob.at","https://crob.at/teams/vgc?page=47","2026-12-10",["Salamence","Sneasler","Raichu","Arcanine-Hisui","Kingambit","Rillaboom"]),
T33("crob-edward0516","Edward0516","crob.at","https://crob.at/teams/vgc?page=47","2026-12-13",["Whimsicott","Charizard","Rillaboom","Regieleki","Farigiraf","Garchomp"]),
T33("crob-saheeb","Saheeb","crob.at","https://crob.at/teams/vgc?page=47","2026-12-12",["Rillaboom","Talonflame","Raichu","Ninetales-Alola","Heatran","Annihilape"]),
T33("crob-4tvora","4tvora","crob.at","https://crob.at/teams/vgc?page=47","2026-12-16",["Tyranitar","Excadrill","Sneasler","Primarina","Sinistcha","Salamence"]),
T33("crob-yehudidozo","yehudidozo","crob.at","https://crob.at/teams/vgc?page=47","2026-12-12",["Raichu","Pelipper","Basculegion-F","Archaludon","Sneasler","Golisopod"]),
T33("crob-ilmuga","IlMuga","crob.at","https://crob.at/teams/vgc?page=47","2026-12-17",["Froslass","Regieleki","Heatran","Rillaboom","Sneasler","Dragapult"]),
T33("crob-aliiakbarkhan","aliiakbarkhan","crob.at","https://crob.at/teams/vgc?page=47","2026-12-12",["Charizard","Whimsicott","Incineroar","Tyranitar","Garchomp","Venusaur"]),
T33("crob-ace1536vgc","Ace1536vgc","crob.at","https://crob.at/teams/vgc?page=47","2026-12-02",["Primarina","Indeedee-F","Zangoose","Gardevoir","Whimsicott","Staraptor"]),
T33("crob-shorty-sd","Shorty_SD","crob.at","https://crob.at/teams/vgc?page=47","2026-12-14",["Gengar","Rillaboom","Primarina","Incineroar","Regidrago","Floette-Eternal"]),
T33("crob-smettbo","smettbo","crob.at","https://crob.at/teams/vgc?page=47","2026-12-16",["Incineroar","Rillaboom","Cofagrigus","Primarina","Tyranitar","Gallade"])
);

/* Tanda 2026-12-18 W: crob.at p.48. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-mashedpotato7","MashedPotato7","crob.at","https://crob.at/teams/vgc?page=48","2026-12-12",["Whimsicott","Charizard","Regidrago","Sneasler","Basculegion","Kingambit"]),
T33("crob-nmr-ueda","NMR | Ueda","crob.at","https://crob.at/teams/vgc?page=48","2026-12-07",["Gengar","Incineroar","Rillaboom","Sneasler","Primarina","Hydreigon"]),
T33("crob-alec-h-2","Alec H","crob.at","https://crob.at/teams/vgc?page=48","2026-12-12",["Rillaboom","Chandelure","Farigiraf","Whimsicott","Regidrago","Raichu"]),
T33("crob-roarmistico","RoarMistico","crob.at","https://crob.at/teams/vgc?page=48","2026-12-12",["Dondozo","Tatsugiri-Stretchy","Pelipper","Archaludon","Raichu","Gholdengo"]),
T33("crob-aztraseneca","Aztraseneca","crob.at","https://crob.at/teams/vgc?page=48","2026-12-02",["Latios","Whimsicott","Rillaboom","Heatran","Basculegion","Terrakion"]),
T33("crob-anboxing","anboxing","crob.at","https://crob.at/teams/vgc?page=48","2026-12-12",["Kingambit","Indeedee-F","Camerupt","Hatterene","Gallade","Farigiraf"]),
T33("crob-xdesert98","xDesert98","crob.at","https://crob.at/teams/vgc?page=48","2026-12-16",["Regidrago","Rillaboom","Gengar","Sneasler","Kingambit","Volcarona"]),
T33("crob-droeloe2110","Droeloe2110","crob.at","https://crob.at/teams/vgc?page=48","2026-12-04",["Latias","Arcanine-Hisui","Rillaboom","Sneasler","Kingambit","Raichu"]),
T33("crob-subhamcheee","subhamcheee","crob.at","https://crob.at/teams/vgc?page=48","2026-12-12",["Lucario","Salamence","Rillaboom","Incineroar","Ninetales-Alola","Kingambit"]),
T33("crob-buizom","Buizom","crob.at","https://crob.at/teams/vgc?page=48","2026-12-02",["Sinistcha","Incineroar","Garchomp","Sylveon","Regieleki","Latias"]),
T33("crob-shaikhvgc786","shaikhvgc786","crob.at","https://crob.at/teams/vgc?page=48","2026-12-02",["Froslass","Heatran","Rillaboom","Raichu","Sneasler","Basculegion"]),
T33("crob-lore95","Lore95","crob.at","https://crob.at/teams/vgc?page=48","2026-12-12",["Charizard","Whimsicott","Gholdengo","Sneasler","Rillaboom","Regidrago"]),
T33("crob-gojo","Gojo","crob.at","https://crob.at/teams/vgc?page=48","2026-12-16",["Camerupt","Regieleki","Primarina","Rillaboom","Incineroar","Farigiraf"]),
T33("crob-dadangtulang","Dadangtulang","crob.at","https://crob.at/teams/vgc?page=48","2026-12-12",["Whimsicott","Regidrago","Floette-Eternal","Basculegion","Charizard","Kingambit"]),
T33("crob-walaye","walaye","crob.at","https://crob.at/teams/vgc?page=48","2026-12-12",["Armarouge","Basculegion-F","Indeedee-F","Sneasler","Garchomp","Torkoal"]),
T33("crob-enzofm15","enzofm15","crob.at","https://crob.at/teams/vgc?page=48","2026-12-02",["Heatran","Rillaboom","Primarina","Terrakion","Salamence","Farigiraf"])
);

/* Tanda 2026-12-18 X: crob.at p.49. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-ethan159","Ethan159","crob.at","https://crob.at/teams/vgc?page=49","2026-12-02",["Latias","Incineroar","Rillaboom","Tatsugiri-Stretchy","Dondozo","Terrakion"]),
T33("crob-speqtral09","Speqtral09","crob.at","https://crob.at/teams/vgc?page=49","2026-12-12",["Staraptor","Raichu","Primarina","Rillaboom","Heatran","Farigiraf"]),
T33("crob-dr2b","DR2B","crob.at","https://crob.at/teams/vgc?page=49","2026-12-16",["Whimsicott","Charizard","Regidrago","Venusaur","Garchomp","Indeedee-F"]),
T33("crob-matteo10","Matteo10","crob.at","https://crob.at/teams/vgc?page=49","2026-12-12",["Froslass","Raichu","Kingambit","Rillaboom","Sneasler","Basculegion"]),
T33("crob-ocacaro","Ocacaro","crob.at","https://crob.at/teams/vgc?page=49","2026-12-12",["Heatran","Primarina","Rillaboom","Dragapult","Glimmora","Staraptor"]),
T33("crob-dehopital","DeHopital","crob.at","https://crob.at/teams/vgc?page=49","2026-12-12",["Latias","Heatran","Greninja","Rillaboom","Garchomp","Arcanine-Hisui"]),
T33("crob-snorlaxpikachu1","Snorlaxpikachu1","crob.at","https://crob.at/teams/vgc?page=49","2026-12-02",["Dondozo","Tatsugiri-Droopy","Gengar","Kingambit","Arcanine-Hisui","Regieleki"]),
T33("crob-tag2y2","TAG2Y2","crob.at","https://crob.at/teams/vgc?page=49","2026-12-12",["Rillaboom","Heatran","Sneasler","Primarina","Salamence","Raichu"]),
T33("crob-bir","Bir","crob.at","https://crob.at/teams/vgc?page=49","2026-12-16",["Raichu","Floette-Eternal","Heatran","Regidrago","Sneasler","Rillaboom"]),
T33("crob-lawrencevgc","LawrenceVGC","crob.at","https://crob.at/teams/vgc?page=49","2026-12-04",["Gengar","Sneasler","Rillaboom","Whimsicott","Regidrago","Heatran"]),
T33("crob-daretty","Daretty","crob.at","https://crob.at/teams/vgc?page=49","2026-12-02",["Zangoose","Rillaboom","Incineroar","Regieleki","Grimmsnarl","Floette-Eternal"]),
T33("crob-darxzy","darxzy","crob.at","https://crob.at/teams/vgc?page=49","2026-12-02",["Heatran","Sneasler","Froslass","Basculegion","Rillaboom","Regieleki"]),
T33("crob-robinmuister","robinmuister","crob.at","https://crob.at/teams/vgc?page=49","2026-12-12",["Gardevoir","Incineroar","Golurk","Kingambit","Dragonite","Sneasler"]),
T33("crob-ztech6","ZTech6","crob.at","https://crob.at/teams/vgc?page=49","2026-12-16",["Latias","Raichu","Primarina","Rillaboom","Kingambit","Incineroar"]),
T33("crob-justemarco","JusteMarco","crob.at","https://crob.at/teams/vgc?page=49","2026-12-12",["Heatran","Rillaboom","Primarina","Tyranitar","Excadrill","Salamence"]),
T33("crob-hirseknabe","Hirseknabe","crob.at","https://crob.at/teams/vgc?page=49","2026-12-12",["Golisopod","Latios","Glimmora","Farigiraf","Dondozo","Tatsugiri-Droopy"])
);

/* Tanda 2026-12-18 Y: crob.at p.50. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-415jason","415jason","crob.at","https://crob.at/teams/vgc?page=50","2026-12-02",["Heatran","Regieleki","Froslass","Salamence","Kingambit","Rillaboom"]),
T33("crob-jaywarwick","JayWarwick","crob.at","https://crob.at/teams/vgc?page=50","2026-12-10",["Raichu","Ninetales-Alola","Rillaboom","Heatran","Basculegion","Latios"]),
T33("crob-charpie","charpie","crob.at","https://crob.at/teams/vgc?page=50","2026-12-04",["Heatran","Rillaboom","Basculegion","Raichu","Sneasler","Floette-Eternal"]),
T33("crob-gkmplx-leo","Gkmplx_Leo","crob.at","https://crob.at/teams/vgc?page=50","2026-12-09",["Flamigo","Farigiraf","Glimmora","Charizard","Primarina","Whimsicott"]),
T33("crob-lorien-2","Lorien","crob.at","https://crob.at/teams/vgc?page=50","2026-12-12",["Froslass","Heatran","Rillaboom","Sneasler","Regieleki","Glaceon"]),
T33("crob-dusboom","dusboom","crob.at","https://crob.at/teams/vgc?page=50","2026-12-02",["Regieleki","Basculegion","Rillaboom","Sneasler","Froslass","Heatran"]),
T33("crob-potatolinguini","PotatoLinguini","crob.at","https://crob.at/teams/vgc?page=50","2026-12-02",["Starmie","Tyranitar","Regigigas","Sneasler","Rillaboom","Milotic"]),
T33("crob-digiovgc","DigioVGC","crob.at","https://crob.at/teams/vgc?page=50","2026-12-12",["Sneasler","Kingambit","Basculegion","Rillaboom","Salamence","Heatran"]),
T33("crob-marcopla","Marcopla","crob.at","https://crob.at/teams/vgc?page=50","2026-12-16",["Pelipper","Grimmsnarl","Archaludon","Sinistcha","Kingambit","Latios"]),
T33("crob-maestrozoroli","maestrozoroli","crob.at","https://crob.at/teams/vgc?page=50","2026-12-12",["Froslass","Heatran","Rillaboom","Garchomp","Mimikyu","Annihilape"]),
T33("crob-itsandreastbh","ItsAndreasTbh","crob.at","https://crob.at/teams/vgc?page=50","2026-12-12",["Charizard","Dondozo","Tatsugiri","Whimsicott","Garchomp","Glimmora"]),
T33("crob-magovgc","MagoVGC","crob.at","https://crob.at/teams/vgc?page=50","2026-12-11",["Annihilape","Raichu","Grimmsnarl","Sinistcha","Arcanine-Hisui","Rillaboom"]),
T33("crob-jadeliberte","JadeLiberte","crob.at","https://crob.at/teams/vgc?page=50","2026-12-02",["Heatran","Latias","Regieleki","Primarina","Incineroar","Rillaboom"]),
T33("crob-capella-e","Capella_E","crob.at","https://crob.at/teams/vgc?page=50","2026-12-12",["Heatran","Rillaboom","Sneasler","Froslass","Raichu","Primarina"])
);

/* Tanda 2026-12-18 Z: crob.at p.51. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-planta-humana","Planta_Humana","crob.at","https://crob.at/teams/vgc?page=51","2026-12-12",["Baxcalibur","Incineroar","Rillaboom","Meowscarada","Ninetales-Alola","Sneasler"]),
T33("crob-kaazuma","Kaazuma","crob.at","https://crob.at/teams/vgc?page=51","2026-12-12",["Heatran","Primarina","Regieleki","Rillaboom","Garchomp","Froslass"]),
T33("crob-angelo6710","Angelo6710","crob.at","https://crob.at/teams/vgc?page=51","2026-12-03",["Latias","Heatran","Rillaboom","Sneasler","Kingambit","Regidrago"]),
T33("crob-xen007","xen007","crob.at","https://crob.at/teams/vgc?page=51","2026-12-12",["Charizard","Venusaur","Farigiraf","Sylveon","Incineroar","Mudsdale"]),
T33("crob-vinnamon","Vinnamon","crob.at","https://crob.at/teams/vgc?page=51","2026-12-02",["Farigiraf","Rillaboom","Camerupt","Primarina","Terrakion","Regidrago"]),
T33("crob-joniaco","joniaco","crob.at","https://crob.at/teams/vgc?page=51","2026-12-07",["Rillaboom","Primarina","Incineroar","Camerupt","Farigiraf","Raichu"]),
T33("crob-worldchampionsky","WorldChampionSky","crob.at","https://crob.at/teams/vgc?page=51","2026-12-02",["Gliscor","Rillaboom","Incineroar","Gyarados","Floette-Eternal","Chandelure"]),
T33("crob-rees","Rees","crob.at","https://crob.at/teams/vgc?page=51","2026-12-16",["Rillaboom","Incineroar","Basculegion","Sneasler","Lucario","Garchomp"]),
T33("crob-mega-meganium","MEGA_Meganium","crob.at","https://crob.at/teams/vgc?page=51","2026-12-12",["Gengar","Incineroar","Rillaboom","Primarina","Vivillon","Garchomp"]),
T33("crob-stallcelth","Stallcelth","crob.at","https://crob.at/teams/vgc?page=51","2026-12-16",["Floette-Eternal","Regieleki","Dragapult","Heatran","Rillaboom","Sneasler"]),
T33("crob-aizen-vgc","AIZEN VGC","crob.at","https://crob.at/teams/vgc?page=51","2026-12-12",["Raichu","Basculegion-F","Pelipper","Archaludon","Golisopod","Sneasler"]),
T33("crob-celli1904-2","Celli1904","crob.at","https://crob.at/teams/vgc?page=51","2026-12-12",["Annihilape","Farigiraf","Garchomp","Golisopod","Primarina","Charizard"]),
T33("crob-xander62","Xander_62","crob.at","https://crob.at/teams/vgc?page=51","2026-12-02",["Dondozo","Tatsugiri","Archaludon","Pelipper","Garchomp","Sinistcha"]),
T33("crob-heishouyawang-vgc","heishouyawang_VCG","crob.at","https://crob.at/teams/vgc?page=51","2026-12-13",["Regidrago","Whimsicott","Charizard","Pelipper","Grimmsnarl","Swampert"]),
T33("crob-lellonecanno","Lellonecanno","crob.at","https://crob.at/teams/vgc?page=51","2026-12-12",["Raichu","Latias","Basculegion","Kingambit","Staraptor","Whimsicott"])
);

/* Tanda 2026-12-18 AA: crob.at p.52. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-jack-torrance","Jack Torrance","crob.at","https://crob.at/teams/vgc?page=52","2026-12-12",["Regidrago","Raichu","Sneasler","Primarina","Farigiraf","Camerupt"]),
T33("crob-pakochu","pakochu","crob.at","https://crob.at/teams/vgc?page=52","2026-12-12",["Basculegion","Regieleki","Rillaboom","Heatran","Staraptor","Gholdengo"]),
T33("crob-ash-ketchum-3","Ash Ketchum","crob.at","https://crob.at/teams/vgc?page=52","2026-12-12",["Salamence","Rillaboom","Heatran","Primarina","Sneasler","Incineroar"]),
T33("crob-crispi","Crispi","crob.at","https://crob.at/teams/vgc?page=52","2026-12-12",["Latias","Heatran","Rillaboom","Farigiraf","Sneasler","Basculegion"]),
T33("crob-pacopato","PacoPato","crob.at","https://crob.at/teams/vgc?page=52","2026-12-12",["Sneasler","Kingambit","Basculegion","Rillaboom","Salamence","Heatran"]),
T33("crob-worms-and-silk","Worms_and_Silk","crob.at","https://crob.at/teams/vgc?page=52","2026-12-16",["Raichu","Gholdengo","Primarina","Dragonite","Rillaboom","Incineroar"]),
T33("crob-lolman","Lolman","crob.at","https://crob.at/teams/vgc?page=52","2026-12-12",["Sneasler","Regieleki","Froslass","Heatran","Rillaboom","Garchomp"]),
T33("crob-cobol","Cobol","crob.at","https://crob.at/teams/vgc?page=52","2026-12-02",["Latias","Arcanine-Hisui","Rillaboom","Sneasler","Kingambit","Raichu"]),
T33("crob-mattpode3-2","Mattpode3","crob.at","https://crob.at/teams/vgc?page=52","2026-12-16",["Garchomp","Raichu","Rillaboom","Primarina","Heatran","Sneasler"]),
T33("crob-pallesendovic","Pallesendovic","crob.at","https://crob.at/teams/vgc?page=52","2026-12-12",["Rillaboom","Sneasler","Heatran","Basculegion","Regieleki","Froslass"]),
T33("crob-ditt-2","Ditt","crob.at","https://crob.at/teams/vgc?page=52","2026-12-12",["Incineroar","Basculegion","Raichu","Regirock","Rillaboom","Floette-Eternal"]),
T33("crob-angelito","Angelito","crob.at","https://crob.at/teams/vgc?page=52","2026-12-12",["Heatran","Staraptor","Hydreigon","Toxapex","Whimsicott","Mamoswine"]),
T33("crob-kutaro-2","Kutaro","crob.at","https://crob.at/teams/vgc?page=52","2026-12-16",["Floette-Eternal","Incineroar","Rillaboom","Garchomp","Basculegion-F","Sneasler"]),
T33("crob-ronny","Ronny","crob.at","https://crob.at/teams/vgc?page=52","2026-12-12",["Garchomp","Incineroar","Rillaboom","Staraptor","Primarina","Gholdengo"]),
T33("crob-tiziano","Tiziano","crob.at","https://crob.at/teams/vgc?page=52","2026-12-12",["Sneasler","Regieleki","Froslass","Heatran","Rillaboom","Garchomp"])
);

/* Tanda 2026-12-18 AB: crob.at p.53. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-eternalton","eternalton","crob.at","https://crob.at/teams/vgc?page=53","2026-12-12",["Rillaboom","Raichu","Basculegion","Heatran","Salamence","Sneasler"]),
T33("crob-eliasvzqz","eliasvzqz","crob.at","https://crob.at/teams/vgc?page=53","2026-12-16",["Floette-Eternal","Dragapult","Incineroar","Rillaboom","Basculegion","Raichu"]),
T33("crob-nihataglar","NihatAglar","crob.at","https://crob.at/teams/vgc?page=53","2026-12-04",["Rillaboom","Sneasler","Heatran","Froslass","Primarina","Latios"]),
T33("crob-refanner","Refanner","crob.at","https://crob.at/teams/vgc?page=53","2026-12-12",["Metagross","Rillaboom","Sneasler","Charizard","Regidrago","Whimsicott"]),
T33("crob-kyler101","Kyler101","crob.at","https://crob.at/teams/vgc?page=53","2026-12-17",["Kingambit","Whimsicott","Charizard","Regidrago","Glimmora","Farigiraf"]),
T33("crob-isoperimetrico","ISOperimetrico","crob.at","https://crob.at/teams/vgc?page=53","2026-12-12",["Raichu","Staraptor","Heatran","Rillaboom","Primarina","Mamoswine"]),
T33("crob-soup117","Soup117","crob.at","https://crob.at/teams/vgc?page=53","2026-12-02",["Palafin","Incineroar","Tsareena","Ninetales-Alola","Regieleki","Sceptile"]),
T33("crob-marvgc","marvgc","crob.at","https://crob.at/teams/vgc?page=53","2026-12-02",["Heatran","Tatsugiri","Rillaboom","Kangaskhan","Flygon","Whimsicott"]),
T33("crob-nepo","Nepo","crob.at","https://crob.at/teams/vgc?page=53","2026-12-14",["Blaziken","Froslass","Regieleki","Primarina","Rillaboom","Farigiraf"]),
T33("crob-nvboolbool","nvboolbool","crob.at","https://crob.at/teams/vgc?page=53","2026-12-16",["Heatran","Ninetales-Alola","Basculegion","Staraptor","Farigiraf","Regidrago"]),
T33("crob-b3rtani","B3rtani","crob.at","https://crob.at/teams/vgc?page=53","2026-12-12",["Tyranitar","Excadrill","Corviknight","Rillaboom","Sneasler","Milotic"]),
T33("crob-cobson","Cobson","crob.at","https://crob.at/teams/vgc?page=53","2026-12-02",["Grapploct","Incineroar","Hatterene","Farigiraf","Torkoal","Lucario"]),
T33("crob-simoeldiablo-2","Simoeldiablo","crob.at","https://crob.at/teams/vgc?page=53","2026-12-04",["Regidrago","Gholdengo","Whimsicott","Staraptor","Raichu","Incineroar"]),
T33("crob-minguitojefe","MinguitoJefe","crob.at","https://crob.at/teams/vgc?page=53","2026-12-12",["Charizard","Floette-Eternal","Whimsicott","Kingambit","Garchomp","Basculegion"]),
T33("crob-imvazachel","ImVazaChel","crob.at","https://crob.at/teams/vgc?page=53","2026-12-03",["Incineroar","Garchomp","Kingambit","Rillaboom","Sylveon","Milotic"]),
T33("crob-blackout-k","Blackout K","crob.at","https://crob.at/teams/vgc?page=53","2026-12-09",["Latias","Regice","Froslass","Heatran","Rillaboom","Sneasler"]),
T33("crob-adri01","adri_01","crob.at","https://crob.at/teams/vgc?page=53","2026-12-02",["Heatran","Regidrago","Incineroar","Rillaboom","Floette-Eternal","Staraptor"])
);

/* Tanda 2026-12-18 AC: crob.at p.54. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-luxxwins","LuxxWins","crob.at","https://crob.at/teams/vgc?page=54","2026-12-17",["Sableye","Salamence","Basculegion","Sylveon","Heatran","Weavile"]),
T33("crob-angrybook","angrybook","crob.at","https://crob.at/teams/vgc?page=54","2026-12-09",["Regidrago","Pelipper","Archaludon","Swampert","Glimmora","Basculegion"]),
T33("crob-cj-black98","CJ__black98","crob.at","https://crob.at/teams/vgc?page=54","2026-12-11",["Raichu","Latios","Whimsicott","Incineroar","Basculegion","Terrakion"]),
T33("crob-jogadorzero-2","JogadorZero","crob.at","https://crob.at/teams/vgc?page=54","2026-12-10",["Metagross","Regieleki","Rillaboom","Whimsicott","Sneasler","Regidrago"]),
T33("crob-goatstrodon","GOATstrodon","crob.at","https://crob.at/teams/vgc?page=54","2026-12-10",["Staraptor","Ninetales-Alola","Basculegion","Rillaboom","Garchomp","Raichu"]),
T33("crob-angrybook-2","angrybook","crob.at","https://crob.at/teams/vgc?page=54","2026-12-02",["Incineroar","Rillaboom","Flamigo","Latias","Gholdengo","Primarina"]),
T33("crob-suiiroha","Suiiroha","crob.at","https://crob.at/teams/vgc?page=54","2026-12-12",["Gholdengo","Incineroar","Rillaboom","Floette-Eternal","Raichu","Kingambit"]),
T33("crob-horobi","Horobi","crob.at","https://crob.at/teams/vgc?page=54","2026-12-17",["Whimsicott","Charizard","Basculegion","Kingambit","Garchomp","Sneasler"]),
T33("crob-shaikhvgc786-2","shaikhvgc786","crob.at","https://crob.at/teams/vgc?page=54","2026-12-03",["Kingambit","Zangoose","Clefable","Charizard","Venusaur","Annihilape"]),
T33("crob-farigiboy-3","FarigiBoy","crob.at","https://crob.at/teams/vgc?page=54","2026-12-09",["Annihilape","Ninetales-Alola","Kingambit","Basculegion","Raichu","Heatran"]),
T33("crob-gg-retamere","gg_retamere","crob.at","https://crob.at/teams/vgc?page=54","2026-12-09",["Salamence","Rillaboom","Sneasler","Incineroar","Gholdengo","Kingambit"]),
T33("crob-zarc-vgc","ZARC_vgc","crob.at","https://crob.at/teams/vgc?page=54","2026-12-11",["Garchomp","Floette-Eternal","Incineroar","Rillaboom","Kingambit","Sneasler"]),
T33("crob-niklas-e","Niklas E","crob.at","https://crob.at/teams/vgc?page=54","2026-12-10",["Raichu","Primarina","Rillaboom","Salamence","Kingambit","Arcanine-Hisui"]),
T33("crob-starboy-kaze","Starboy Kaze","crob.at","https://crob.at/teams/vgc?page=54","2026-12-05",["Heatran","Rillaboom","Sneasler","Basculegion","Raichu","Floette-Eternal"]),
T33("crob-great-papayaman","Great Papayaman","crob.at","https://crob.at/teams/vgc?page=54","2026-12-02",["Tatsugiri-Droopy","Dondozo","Rillaboom","Sneasler","Volcarona","Froslass"]),
T33("crob-ninabruxa","NinaBruxa","crob.at","https://crob.at/teams/vgc?page=54","2026-12-04",["Meowscarada","Tinkaton","Delphox","Talonflame","Regidrago","Floette-Eternal"]),
T33("crob-helioliskvgc","HelioliskVGC","crob.at","https://crob.at/teams/vgc?page=54","2026-12-17",["Latias","Volcarona","Kingambit","Rillaboom","Sneasler","Primarina"])
);

/* Tanda 2026-12-18 AD: crob.at p.55. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-quel-dilua","Quel Dilua","crob.at","https://crob.at/teams/vgc?page=55","2026-12-16",["Whimsicott","Regidrago","Gengar","Sneasler","Farigiraf","Charizard"]),
T33("crob-ninja-king","Ninja King","crob.at","https://crob.at/teams/vgc?page=55","2026-12-02",["Farigiraf","Camerupt","Regieleki","Heatran","Rillaboom","Primarina"]),
T33("crob-susumeowmeow","susumeowmeow","crob.at","https://crob.at/teams/vgc?page=55","2026-12-09",["Raichu","Whimsicott","Charizard","Venusaur","Kingambit","Basculegion"]),
T33("crob-wu","Wu","crob.at","https://crob.at/teams/vgc?page=55","2026-12-14",["Primarina","Sneasler","Rillaboom","Heatran","Garchomp","Froslass"]),
T33("crob-joehyatt-2","JoeHyatt","crob.at","https://crob.at/teams/vgc?page=55","2026-12-02",["Whimsicott","Regidrago","Gholdengo","Rillaboom","Sneasler","Charizard"]),
T33("crob-ivan-falcao","Ivan Falcao","crob.at","https://crob.at/teams/vgc?page=55","2026-12-12",["Incineroar","Rillaboom","Basculegion","Sneasler","Floette-Eternal","Garchomp"]),
T33("crob-luis-miguel-3","Luis Miguel","crob.at","https://crob.at/teams/vgc?page=55","2026-12-16",["Rillaboom","Whimsicott","Charizard","Primarina","Sneasler","Raichu"]),
T33("crob-hang","hang","crob.at","https://crob.at/teams/vgc?page=55","2026-12-12",["Salamence","Heatran","Rillaboom","Sneasler","Primarina","Regieleki"]),
T33("crob-adria","Adria","crob.at","https://crob.at/teams/vgc?page=55","2026-12-16",["Regieleki","Froslass","Heatran","Rillaboom","Sneasler","Basculegion"]),
T33("crob-martin-jimenez","Martin Jimenez","crob.at","https://crob.at/teams/vgc?page=55","2026-12-12",["Heatran","Regidrago","Incineroar","Rillaboom","Floette-Eternal","Staraptor"]),
T33("crob-santi","Santi","crob.at","https://crob.at/teams/vgc?page=55","2026-12-12",["Whimsicott","Regidrago","Gengar","Sneasler","Staraptor","Indeedee-F"]),
T33("crob-nacho","Nacho","crob.at","https://crob.at/teams/vgc?page=55","2026-12-12",["Heatran","Floette-Eternal","Salamence","Sneasler","Rillaboom","Gholdengo"]),
T33("crob-iker","Iker","crob.at","https://crob.at/teams/vgc?page=55","2026-12-12",["Raichu","Whimsicott","Heatran","Primarina","Rillaboom","Latios"]),
T33("crob-pau","Pau","crob.at","https://crob.at/teams/vgc?page=55","2026-12-12",["Rillaboom","Charizard","Regidrago","Whimsicott","Staraptor","Gholdengo"]),
T33("crob-jordi","Jordi","crob.at","https://crob.at/teams/vgc?page=55","2026-12-12",["Pelipper","Basculegion-F","Sinistcha","Raichu","Golisopod","Archaludon"])
);

/* Tanda 2026-12-18 AE: crob.at p.56. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-silverland","Silverland","crob.at","https://crob.at/teams/vgc?page=56","2026-12-11",["Hawlucha","Rillaboom","Snorlax","Incineroar","Sinistcha","Altaria"]),
T33("crob-kevin-r","Kevin R","crob.at","https://crob.at/teams/vgc?page=56","2026-12-10",["Rillaboom","Froslass","Primarina","Heatran","Charizard","Whimsicott"]),
T33("crob-clavin","Clavin","crob.at","https://crob.at/teams/vgc?page=56","2026-12-13",["Charizard","Whimsicott","Regidrago","Kingambit","Rillaboom","Sneasler"]),
T33("crob-ethnol1816","ethnol1816","crob.at","https://crob.at/teams/vgc?page=56","2026-12-02",["Heatran","Garchomp","Primarina","Rillaboom","Sneasler","Porygon-Z"]),
T33("crob-dumina","dumina","crob.at","https://crob.at/teams/vgc?page=56","2026-12-03",["Heatran","Froslass","Sneasler","Rillaboom","Regieleki","Basculegion"]),
T33("crob-suminvgc","SuminVGC","crob.at","https://crob.at/teams/vgc?page=56","2026-12-09",["Gengar","Rillaboom","Incineroar","Kingambit","Floette-Eternal","Sneasler"]),
T33("crob-shazaa-m","SHAZAA_M","crob.at","https://crob.at/teams/vgc?page=56","2026-12-10",["Golisopod","Annihilape","Pelipper","Rillaboom","Garchomp","Dragapult"]),
T33("crob-devfera","Devfera","crob.at","https://crob.at/teams/vgc?page=56","2026-12-14",["Staraptor","Glimmora","Raichu","Dondozo","Tatsugiri","Heatran"]),
T33("crob-preach","Preach","crob.at","https://crob.at/teams/vgc?page=56","2026-12-05",["Incineroar","Rillaboom","Floette-Eternal","Sneasler","Garchomp","Basculegion"]),
T33("crob-pokefey","pokefey","crob.at","https://crob.at/teams/vgc?page=56","2026-12-02",["Registeel","Incineroar","Rillaboom","Raichu","Basculegion","Floette-Eternal"]),
T33("crob-gaergaeaf","gaergaeaf","crob.at","https://crob.at/teams/vgc?page=56","2026-12-04",["Scovillain","Raichu","Sneasler","Pelipper","Archaludon","Basculegion-F"]),
T33("crob-jvapaixao","Jvapaixao","crob.at","https://crob.at/teams/vgc?page=56","2026-12-07",["Raichu","Salamence","Rillaboom","Sableye","Primarina","Indeedee-F"]),
T33("crob-karanyte4","Karanyte4","crob.at","https://crob.at/teams/vgc?page=56","2026-12-12",["Heatran","Rillaboom","Froslass","Regieleki","Sneasler","Farigiraf"]),
T33("crob-devfera-2","Devfera","crob.at","https://crob.at/teams/vgc?page=56","2026-12-17",["Charizard","Garchomp","Sylveon","Incineroar","Venusaur","Farigiraf"]),
T33("crob-imstone","imstone","crob.at","https://crob.at/teams/vgc?page=56","2026-12-03",["Froslass","Garchomp","Heatran","Rillaboom","Sylveon","Basculegion"]),
T33("crob-clouddino-2","CloudDino","crob.at","https://crob.at/teams/vgc?page=56","2026-12-09",["Froslass","Sneasler","Regieleki","Heatran","Rillaboom","Latias"]),
T33("crob-webimpulse","Webimpulse","crob.at","https://crob.at/teams/vgc?page=56","2026-12-11",["Toxtricity","Sylveon","Kingambit","Incineroar","Rillaboom","Garchomp"])
);

/* Tanda 2026-12-18 AF: crob.at p.57. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-xbro1441","xbro1441","crob.at","https://crob.at/teams/vgc?page=57","2026-12-10",["Metagross","Regidrago","Whimsicott","Basculegion","Sneasler","Incineroar"]),
T33("crob-harrychang","harrychang","crob.at","https://crob.at/teams/vgc?page=57","2026-12-13",["Gengar","Rillaboom","Incineroar","Dondozo","Tatsugiri","Flamigo"]),
T33("crob-cyanide827","Cyanide827","crob.at","https://crob.at/teams/vgc?page=57","2026-12-17",["Delphox","Raichu","Primarina","Rillaboom","Kingambit","Farigiraf"]),
T33("crob-rock-lee","Rock Lee","crob.at","https://crob.at/teams/vgc?page=57","2026-12-09",["Floette-Eternal","Rillaboom","Sneasler","Heatran","Regieleki","Dragapult"]),
T33("crob-mugiwaralux","mugiwaraLux","crob.at","https://crob.at/teams/vgc?page=57","2026-12-11",["Froslass","Latias","Regieleki","Sneasler","Heatran","Rillaboom"]),
T33("crob-ceo-bonus","CEO_Bonus","crob.at","https://crob.at/teams/vgc?page=57","2026-12-10",["Salamence","Heatran","Primarina","Rillaboom","Sneasler","Raichu"]),
T33("crob-skynezz","Skynezz","crob.at","https://crob.at/teams/vgc?page=57","2026-12-14",["Blaziken","Froslass","Latias","Whimsicott","Basculegion","Sneasler"]),
T33("crob-kapi-2","kapi","crob.at","https://crob.at/teams/vgc?page=57","2026-12-10",["Heatran","Rillaboom","Regieleki","Sneasler","Salamence","Tatsugiri"]),
T33("crob-r4fi03","R4fi03","crob.at","https://crob.at/teams/vgc?page=57","2026-12-02",["Regidrago","Rillaboom","Sneasler","Whimsicott","Floette-Eternal","Heatran"]),
T33("crob-silipher","Silipher","crob.at","https://crob.at/teams/vgc?page=57","2026-12-02",["Latios","Gholdengo","Incineroar","Terrakion","Whimsicott","Rillaboom"]),
T33("crob-monkeyt","MonkeyT","crob.at","https://crob.at/teams/vgc?page=57","2026-12-04",["Aerodactyl","Regieleki","Farigiraf","Regidrago","Gholdengo","Floette-Eternal"]),
T33("crob-fbe-little-ze","FBE| Little Zé","crob.at","https://crob.at/teams/vgc?page=57","2026-12-07",["Cobalion","Basculegion","Regieleki","Salamence","Rillaboom","Incineroar"]),
T33("crob-dynamic-personality","Dynamic_Personality","crob.at","https://crob.at/teams/vgc?page=57","2026-12-12",["Archaludon","Charizard","Garchomp","Sceptile","Greninja","Gardevoir"]),
T33("crob-ljeezy","LJeezy","crob.at","https://crob.at/teams/vgc?page=57","2026-12-17",["Sceptile","Jolteon","Sneasler","Indeedee-F","Gardevoir","Cinderace"]),
T33("crob-abnaa","Abnaa","crob.at","https://crob.at/teams/vgc?page=57","2026-12-03",["Dondozo","Tatsugiri","Archaludon","Rillaboom","Golisopod","Pelipper"])
);

/* Tanda 2026-12-18 AG: crob.at p.58. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-nafri","Nafri","crob.at","https://crob.at/teams/vgc?page=58","2026-12-09",["Grafaiai","Rillaboom","Basculegion","Registeel","Garchomp","Incineroar"]),
T33("crob-aquamarinevgc","AquamarineVGC","crob.at","https://crob.at/teams/vgc?page=58","2026-12-11",["Rillaboom","Incineroar","Pelipper","Archaludon","Regidrago","Raichu"]),
T33("crob-ilan-petit-khacem","Ilan Petit-Khacem","crob.at","https://crob.at/teams/vgc?page=58","2026-12-10",["Charizard","Pelipper","Archaludon","Venusaur","Grimmsnarl","Garchomp"]),
T33("crob-celli1904-3","Celli1904","crob.at","https://crob.at/teams/vgc?page=58","2026-12-10",["Whimsicott","Gallade","Incineroar","Metagross","Rillaboom","Regidrago"]),
T33("crob-zentaque","Zentaque","crob.at","https://crob.at/teams/vgc?page=58","2026-12-02",["Froslass","Regice","Kingambit","Garchomp","Rillaboom","Skeledirge"]),
T33("crob-4tvora-2","4tvora","crob.at","https://crob.at/teams/vgc?page=58","2026-12-02",["Metagross","Archaludon","Swampert","Grimmsnarl","Pelipper","Incineroar"]),
T33("crob-mcbingi","McBingi","crob.at","https://crob.at/teams/vgc?page=58","2026-12-04",["Tatsugiri","Dondozo","Rillaboom","Heatran","Regieleki","Flamigo"]),
T33("crob-realaboo","RealAboo","crob.at","https://crob.at/teams/vgc?page=58","2026-12-17",["Sneasler","Raichu","Golisopod","Pelipper","Archaludon","Basculegion"]),
T33("crob-edjpp","EDJPP","crob.at","https://crob.at/teams/vgc?page=58","2026-12-03",["Froslass","Rillaboom","Sneasler","Camerupt","Farigiraf","Staraptor"]),
T33("crob-shaikhvgc786-3","shaikhvgc786","crob.at","https://crob.at/teams/vgc?page=58","2026-12-09",["Gengar","Regidrago","Regieleki","Indeedee-F","Armarouge","Sneasler"]),
T33("crob-ibsan08","ibsan08","crob.at","https://crob.at/teams/vgc?page=58","2026-12-11",["Regice","Froslass","Regieleki","Rillaboom","Heatran","Sneasler"]),
T33("crob-victinivgc","VictiniVGC","crob.at","https://crob.at/teams/vgc?page=58","2026-12-05",["Tatsugiri","Dondozo","Glimmora","Staraptor","Whimsicott","Garchomp"]),
T33("crob-djordje-nordinovic","Djordje Nordinovic","crob.at","https://crob.at/teams/vgc?page=58","2026-12-04",["Regidrago","Whimsicott","Staraptor","Incineroar","Gholdengo","Raichu"]),
T33("crob-yomancuso","yoMancuso","crob.at","https://crob.at/teams/vgc?page=58","2026-12-09",["Regirock","Rillaboom","Floette-Eternal","Incineroar","Basculegion","Raichu"]),
T33("crob-maxburna","MaxBurna","crob.at","https://crob.at/teams/vgc?page=58","2026-12-11",["Lucario","Milotic","Garchomp","Incineroar","Rillaboom","Farigiraf"]),
T33("crob-plasters","Plasters","crob.at","https://crob.at/teams/vgc?page=58","2026-12-10",["Raichu","Rillaboom","Primarina","Heatran","Staraptor","Latios"]),
T33("crob-hawaii-2","Hawaii","crob.at","https://crob.at/teams/vgc?page=58","2026-12-10",["Staraptor","Primarina","Raichu","Rillaboom","Arcanine-Hisui","Gholdengo"]),
T33("crob-viophoenixvgc","VioPhoenixVGC","crob.at","https://crob.at/teams/vgc?page=58","2026-12-02",["Froslass","Raichu","Heatran","Rillaboom","Primarina","Garchomp"])
);

/* Tanda 2026-12-18 AH: crob.at p.59. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-r37tgriuw","r37tgriuw","crob.at","https://crob.at/teams/vgc?page=59","2026-12-02",["Floette-Eternal","Tinkaton","Whimsicott","Sylveon","Primarina","Alcremie"]),
T33("crob-stefano-puddu","Stefano Puddu","crob.at","https://crob.at/teams/vgc?page=59","2026-12-04",["Heatran","Rillaboom","Salamence","Basculegion","Ninetales-Alola","Raichu"]),
T33("crob-pepe1994","pepe1994","crob.at","https://crob.at/teams/vgc?page=59","2026-12-12",["Regidrago","Sneasler","Indeedee-F","Whimsicott","Staraptor","Metagross"]),
T33("crob-diego-m","Diego M","crob.at","https://crob.at/teams/vgc?page=59","2026-12-03",["Terrakion","Whimsicott","Charizard","Gholdengo","Regidrago","Rillaboom"]),
T33("crob-anders-gustavsson","Anders Gustavsson","crob.at","https://crob.at/teams/vgc?page=59","2026-12-09",["Annihilape","Froslass","Rillaboom","Regieleki","Heatran","Primarina"]),
T33("crob-wizz77","WiZz77","crob.at","https://crob.at/teams/vgc?page=59","2026-12-11",["Regidrago","Charizard","Gholdengo","Sneasler","Whimsicott","Rillaboom"]),
T33("crob-yoshi1267","Yoshi1267","crob.at","https://crob.at/teams/vgc?page=59","2026-12-02",["Raichu","Staraptor","Primarina","Rillaboom","Latios","Heatran"]),
T33("crob-kojay","Kojay","crob.at","https://crob.at/teams/vgc?page=59","2026-12-04",["Incineroar","Garchomp","Farigiraf","Golisopod","Primarina","Rillaboom"]),
T33("crob-ragnarhans","Ragnarhans","crob.at","https://crob.at/teams/vgc?page=59","2026-12-17",["Farigiraf","Kecleon","Zangoose","Camerupt","Sylveon","Golisopod"]),
T33("crob-marcos-corradi","Marcos Corradi","crob.at","https://crob.at/teams/vgc?page=59","2026-12-09",["Dragapult","Primarina","Farigiraf","Rillaboom","Camerupt","Raichu"]),
T33("crob-maydaymayday30","MaydayMayday30","crob.at","https://crob.at/teams/vgc?page=59","2026-12-11",["Glimmora","Ninetales-Alola","Rillaboom","Kingambit","Garchomp","Raichu"]),
T33("crob-ilmuga-2","IlMuga","crob.at","https://crob.at/teams/vgc?page=59","2026-12-10",["Froslass","Toxapex","Sneasler","Heatran","Rillaboom","Latios"]),
T33("crob-sitrusc","SitrusC","crob.at","https://crob.at/teams/vgc?page=59","2026-12-02",["Froslass","Heatran","Rillaboom","Tatsugiri-Stretchy","Dondozo","Garchomp"]),
T33("crob-isoperimetrico-2","ISOperimetrico","crob.at","https://crob.at/teams/vgc?page=59","2026-12-02",["Froslass","Garchomp","Volcarona","Rillaboom","Regieleki","Kingambit"]),
T33("crob-themrafro","TheMrAfro","crob.at","https://crob.at/teams/vgc?page=59","2026-12-04",["Regidrago","Whimsicott","Gholdengo","Charizard","Sneasler","Farigiraf"]),
T33("crob-allansmora","allansmora","crob.at","https://crob.at/teams/vgc?page=59","2026-12-17",["Sneasler","Charizard","Kingambit","Whimsicott","Rillaboom","Regidrago"]),
T33("crob-darthmorton-2","DarthMorton","crob.at","https://crob.at/teams/vgc?page=59","2026-12-03",["Rillaboom","Farigiraf","Golisopod","Primarina","Heatran","Salamence"])
);

/* Tanda 2026-12-18 AI: crob.at p.60. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-nehek-2","Nehek","crob.at","https://crob.at/teams/vgc?page=60","2026-12-12",["Primarina","Sneasler","Rillaboom","Heatran","Garchomp","Froslass"]),
T33("crob-enrivgc-3","enrivgc","crob.at","https://crob.at/teams/vgc?page=60","2026-12-16",["Sneasler","Incineroar","Rillaboom","Basculegion","Garchomp","Floette-Eternal"]),
T33("crob-e1diablo-2","E1Diablo","crob.at","https://crob.at/teams/vgc?page=60","2026-12-02",["Chesnaught","Rillaboom","Pelipper","Basculegion","Glimmora","Heatran"]),
T33("crob-rosarito","Rosarito","crob.at","https://crob.at/teams/vgc?page=60","2026-12-04",["Delphox","Farigiraf","Whimsicott","Sneasler","Rillaboom","Primarina"]),
T33("crob-sunlight","Sunlight","crob.at","https://crob.at/teams/vgc?page=60","2026-12-10",["Charizard","Whimsicott","Basculegion","Kingambit","Garchomp","Sneasler"]),
T33("crob-chaos","Chaos","crob.at","https://crob.at/teams/vgc?page=60","2026-12-10",["Gengar","Regidrago","Whimsicott","Gholdengo","Farigiraf","Rillaboom"]),
T33("crob-kyon-2","Kyon","crob.at","https://crob.at/teams/vgc?page=60","2026-12-12",["Rillaboom","Heatran","Primarina","Sneasler","Garchomp","Staraptor"]),
T33("crob-kyon-3","Kyon","crob.at","https://crob.at/teams/vgc?page=60","2026-12-12",["Sneasler","Charizard","Garchomp","Gengar","Regidrago","Rillaboom"]),
T33("crob-wish-2","Wish","crob.at","https://crob.at/teams/vgc?page=60","2026-12-12",["Froslass","Sneasler","Regieleki","Heatran","Garchomp","Primarina"]),
T33("crob-soul-2","Soul","crob.at","https://crob.at/teams/vgc?page=60","2026-12-12",["Ninetales-Alola","Basculegion","Armarouge","Sinistcha","Kingambit","Sneasler"]),
T33("crob-iceberge-3","Iceberge","crob.at","https://crob.at/teams/vgc?page=60","2026-12-12",["Heatran","Staraptor","Primarina","Rillaboom","Gholdengo","Arcanine-Hisui"]),
T33("crob-luna-2","Luna","crob.at","https://crob.at/teams/vgc?page=60","2026-12-11",["Whimsicott","Charizard","Garchomp","Staraptor","Sneasler","Primarina"]),
T33("crob-kamran-n-2","Kamran N","crob.at","https://crob.at/teams/vgc?page=60","2026-12-12",["Salamence","Heatran","Rillaboom","Primarina","Sneasler","Gholdengo"]),
T33("crob-adrianvgc-2","AdrianVGC","crob.at","https://crob.at/teams/vgc?page=60","2026-12-12",["Primarina","Sneasler","Rillaboom","Heatran","Garchomp","Froslass"]),
T33("crob-hikari-2","Hikari","crob.at","https://crob.at/teams/vgc?page=60","2026-12-12",["Froslass","Heatran","Rillaboom","Sneasler","Regieleki","Basculegion"]),
T33("crob-velos-2","Velos","crob.at","https://crob.at/teams/vgc?page=60","2026-12-13",["Salamence","Primarina","Heatran","Rillaboom","Gholdengo","Sneasler"]),
T33("crob-ryo-2","Ryo","crob.at","https://crob.at/teams/vgc?page=60","2026-12-12",["Garchomp","Heatran","Rillaboom","Primarina","Sneasler","Staraptor"])
);

/* Tanda 2026-12-18 AJ: crob.at p.61. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-nzell","Nzell","crob.at","https://crob.at/teams/vgc?page=61","2026-12-05",["Gengar","Tatsugiri","Incineroar","Rillaboom","Dondozo","Kingambit"]),
T33("crob-voidlay-the-lynx","Voidlay_the_Lynx","crob.at","https://crob.at/teams/vgc?page=61","2026-12-10",["Talonflame","Starmie","Regigigas","Garchomp","Regieleki","Regidrago"]),
T33("crob-gojo-2","Gojo","crob.at","https://crob.at/teams/vgc?page=61","2026-12-02",["Floette-Eternal","Rillaboom","Toxapex","Incineroar","Sneasler","Heatran"]),
T33("crob-joaoo","JOAOO","crob.at","https://crob.at/teams/vgc?page=61","2026-12-04",["Dondozo","Tatsugiri","Zangoose","Rillaboom","Flamigo","Registeel"]),
T33("crob-skullm1x1","Skullm1x1","crob.at","https://crob.at/teams/vgc?page=61","2026-12-17",["Indeedee-F","Kommo-o","Dragonite","Archaludon","Palafin","Gengar"]),
T33("crob-tricky","tricky","crob.at","https://crob.at/teams/vgc?page=61","2026-12-03",["Latios","Glimmora","Regigigas","Whimsicott","Dragonite","Incineroar"]),
T33("crob-kira43","kira43","crob.at","https://crob.at/teams/vgc?page=61","2026-12-09",["Whimsicott","Charizard","Gholdengo","Sneasler","Basculegion","Regidrago"]),
T33("crob-alexander-daly-2","Alexander Daly","crob.at","https://crob.at/teams/vgc?page=61","2026-12-11",["Kingambit","Sneasler","Froslass","Regieleki","Mamoswine","Rillaboom"]),
T33("crob-clide","Clide","crob.at","https://crob.at/teams/vgc?page=61","2026-12-11",["Raichu","Staraptor","Gholdengo","Primarina","Rillaboom","Heatran"]),
T33("crob-enrivgc-4","enrivgc","crob.at","https://crob.at/teams/vgc?page=61","2026-12-10",["Latias","Samurott-Hisui","Incineroar","Floette-Eternal","Rillaboom","Glimmora"]),
T33("crob-teruko","teruko","crob.at","https://crob.at/teams/vgc?page=61","2026-12-13",["Froslass","Regieleki","Rillaboom","Heatran","Basculegion","Mamoswine"]),
T33("crob-agn9","agn9","crob.at","https://crob.at/teams/vgc?page=61","2026-12-02",["Raichu","Arcanine-Hisui","Flamigo","Latias","Rillaboom","Primarina"]),
T33("crob-silo","Silo","crob.at","https://crob.at/teams/vgc?page=61","2026-12-03",["Floette-Eternal","Heatran","Rillaboom","Sneasler","Salamence","Basculegion"]),
T33("crob-efebos","Efebos","crob.at","https://crob.at/teams/vgc?page=61","2026-12-09",["Archaludon","Grimmsnarl","Pelipper","Charizard","Sinistcha","Basculegion"]),
T33("crob-thejuanitowick","thejuanitowick","crob.at","https://crob.at/teams/vgc?page=61","2026-12-11",["Toxapex","Volcarona","Latias","Ninetales-Alola","Rillaboom","Heatran"]),
T33("crob-reikon","Reikon","crob.at","https://crob.at/teams/vgc?page=61","2026-12-10",["Salamence","Rillaboom","Tyranitar","Excadrill","Milotic","Heatran"]),
T33("crob-gastero","Gastero","crob.at","https://crob.at/teams/vgc?page=61","2026-12-05",["Heatran","Primarina","Rillaboom","Dragonite","Regieleki","Froslass"]),
T33("crob-notdoodenberg","NotDoodenberg","crob.at","https://crob.at/teams/vgc?page=61","2026-12-02",["Regieleki","Pelipper","Basculegion-F","Swampert","Archaludon","Tsareena"])
);

/* Tanda 2026-12-18 AK: crob.at p.62. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-daniel23611","Daniel23611","crob.at","https://crob.at/teams/vgc?page=62","2026-12-12",["Toxapex","Incineroar","Charizard","Garchomp","Latios","Aerodactyl"]),
T33("crob-fbi","FBI","crob.at","https://crob.at/teams/vgc?page=62","2026-12-17",["Charizard","Regidrago","Kingambit","Rillaboom","Sneasler","Whimsicott"]),
T33("crob-huntervgc2326-2","HunterVGC2326","crob.at","https://crob.at/teams/vgc?page=62","2026-12-03",["Regidrago","Charizard","Whimsicott","Rillaboom","Farigiraf","Gholdengo"]),
T33("crob-dialghite","dialghite","crob.at","https://crob.at/teams/vgc?page=62","2026-12-09",["Farigiraf","Incineroar","Camerupt","Sneasler","Basculegion","Garchomp"]),
T33("crob-gaergaeaf-2","gaergaeaf","crob.at","https://crob.at/teams/vgc?page=62","2026-12-11",["Starmie","Aggron","Regigigas","Sinistcha","Indeedee-F","Incineroar"]),
T33("crob-wwhited-2","Wwhited","crob.at","https://crob.at/teams/vgc?page=62","2026-12-10",["Raichu","Primarina","Salamence","Heatran","Rillaboom","Sneasler"]),
T33("crob-ilsommo","IlSommo","crob.at","https://crob.at/teams/vgc?page=62","2026-12-02",["Archaludon","Pelipper","Golisopod","Farigiraf","Rillaboom","Basculegion"]),
T33("crob-vardul","Vardul","crob.at","https://crob.at/teams/vgc?page=62","2026-12-17",["Tyranitar","Excadrill","Milotic","Sneasler","Salamence","Sinistcha"]),
T33("crob-raka927","Raka927","crob.at","https://crob.at/teams/vgc?page=62","2026-12-09",["Indeedee-F","Hatterene","Torkoal","Blastoise","Farigiraf","Golisopod"]),
T33("crob-tsubasanova","TsubasaNova","crob.at","https://crob.at/teams/vgc?page=62","2026-12-10",["Sneasler","Rillaboom","Ninetales-Alola","Farigiraf","Latias","Heatran"]),
T33("crob-kalpof","kalpof","crob.at","https://crob.at/teams/vgc?page=62","2026-12-02",["Gardevoir","Indeedee-F","Regieleki","Incineroar","Sneasler","Salamence"]),
T33("crob-babylady","babylady","crob.at","https://crob.at/teams/vgc?page=62","2026-12-02",["Incineroar","Salamence","Farigiraf","Snorlax","Sinistcha","Sylveon"]),
T33("crob-celli1904-4","Celli1904","crob.at","https://crob.at/teams/vgc?page=62","2026-12-04",["Rillaboom","Primarina","Whimsicott","Gardevoir","Heatran","Sneasler"]),
T33("crob-thimietto","ThiMietto","crob.at","https://crob.at/teams/vgc?page=62","2026-12-07",["Heatran","Farigiraf","Indeedee-F","Hatterene","Rillaboom","Kingambit"])
);

/* Tanda 2026-12-18 AL: crob.at p.63. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-pakochu-2","pakochu","crob.at","https://crob.at/teams/vgc?page=63","2026-12-10",["Basculegion","Sneasler","Rillaboom","Heatran","Staraptor","Farigiraf"]),
T33("crob-celli1904-5","Celli1904","crob.at","https://crob.at/teams/vgc?page=63","2026-12-17",["Rillaboom","Primarina","Whimsicott","Gardevoir","Heatran","Sneasler"]),
T33("crob-bambix","Bambix","crob.at","https://crob.at/teams/vgc?page=63","2026-12-10",["Dragapult","Incineroar","Sylveon","Gholdengo","Garchomp","Kingambit"]),
T33("crob-joel-ibanez","Joel Ibanez","crob.at","https://crob.at/teams/vgc?page=63","2026-12-04",["Ninetales-Alola","Basculegion","Latios","Heatran","Farigiraf","Rillaboom"]),
T33("crob-mariop","Mariop","crob.at","https://crob.at/teams/vgc?page=63","2026-12-12",["Dragapult","Garchomp","Primarina","Basculegion","Latias","Incineroar"]),
T33("crob-babylady-2","babylady","crob.at","https://crob.at/teams/vgc?page=63","2026-12-02",["Incineroar","Salamence","Farigiraf","Glimmora","Kingambit","Basculegion"]),
T33("crob-nemesis","Nemesis","crob.at","https://crob.at/teams/vgc?page=63","2026-12-03",["Froslass","Latias","Rillaboom","Heatran","Basculegion","Sneasler"]),
T33("crob-kiki","Kiki","crob.at","https://crob.at/teams/vgc?page=63","2026-12-02",["Froslass","Regieleki","Heatran","Rillaboom","Sneasler","Primarina"]),
T33("crob-pablo","Pablo","crob.at","https://crob.at/teams/vgc?page=63","2026-12-02",["Whimsicott","Charizard","Garchomp","Staraptor","Sneasler","Primarina"]),
T33("crob-lucia","Lucia","crob.at","https://crob.at/teams/vgc?page=63","2026-12-02",["Salamence","Heatran","Rillaboom","Primarina","Sneasler","Gholdengo"]),
T33("crob-carmen","Carmen","crob.at","https://crob.at/teams/vgc?page=63","2026-12-02",["Primarina","Sneasler","Rillaboom","Heatran","Garchomp","Froslass"]),
T33("crob-ana","Ana","crob.at","https://crob.at/teams/vgc?page=63","2026-12-02",["Froslass","Heatran","Rillaboom","Sneasler","Regieleki","Basculegion"]),
T33("crob-marta","Marta","crob.at","https://crob.at/teams/vgc?page=63","2026-12-02",["Salamence","Primarina","Heatran","Rillaboom","Gholdengo","Sneasler"]),
T33("crob-elena","Elena","crob.at","https://crob.at/teams/vgc?page=63","2026-12-02",["Garchomp","Heatran","Rillaboom","Primarina","Sneasler","Staraptor"])
);

/* Tanda 2026-12-18 AM: crob.at p.64. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-eneko10","Eneko10","crob.at","https://crob.at/teams/vgc?page=64","2026-12-05",["Tatsugiri","Heatran","Sneasler","Kingambit","Rillaboom","Latias"]),
T33("crob-skwovetboi","Skwovetboi","crob.at","https://crob.at/teams/vgc?page=64","2026-12-02",["Primarina","Pyroar","Regidrago","Rillaboom","Chesnaught","Incineroar"]),
T33("crob-morgan","Morgan","crob.at","https://crob.at/teams/vgc?page=64","2026-12-04",["Heatran","Primarina","Rillaboom","Dragapult","Glimmora","Staraptor"]),
T33("crob-4tvora-3","4tvora","crob.at","https://crob.at/teams/vgc?page=64","2026-12-09",["Salamence","Floette-Eternal","Basculegion","Rillaboom","Farigiraf","Heatran"]),
T33("crob-xenonv","XenonV","crob.at","https://crob.at/teams/vgc?page=64","2026-12-11",["Froslass","Heatran","Farigiraf","Rillaboom","Toxapex","Garchomp"]),
T33("crob-postar","Postar","crob.at","https://crob.at/teams/vgc?page=64","2026-12-10",["Floette-Eternal","Heatran","Latias","Rillaboom","Raichu","Basculegion"]),
T33("crob-hugovgc87","hugovgc87","crob.at","https://crob.at/teams/vgc?page=64","2026-12-02",["Froslass","Regieleki","Heatran","Rillaboom","Sneasler","Kingambit"]),
T33("crob-squirtlex02","SquirtleX02","crob.at","https://crob.at/teams/vgc?page=64","2026-12-02",["Garchomp","Corviknight","Espathra","Blastoise","Emboar","Serperior"]),
T33("crob-franciscomco","FRANCISCOMCO","crob.at","https://crob.at/teams/vgc?page=64","2026-12-04",["Charizard","Raichu","Garchomp","Rillaboom","Sneasler","Indeedee-F"]),
T33("crob-tatr-kamaleao","T-ATR | Kamaleão","crob.at","https://crob.at/teams/vgc?page=64","2026-12-17",["Raichu","Salamence","Heatran","Primarina","Rillaboom","Annihilape"]),
T33("crob-fireboule-2","Fireboule","crob.at","https://crob.at/teams/vgc?page=64","2026-12-03",["Emolga","Charizard","Garchomp","Incineroar","Rillaboom","Kingambit"]),
T33("crob-qwertzu7002","qwertzu7002","crob.at","https://crob.at/teams/vgc?page=64","2026-12-09",["Basculegion","Ninetales-Alola","Rillaboom","Garchomp","Heatran","Regieleki"]),
T33("crob-kst-kampfi","KST| KAMPFI","crob.at","https://crob.at/teams/vgc?page=64","2026-12-11",["Floette-Eternal","Sneasler","Incineroar","Sinistcha","Kingambit","Heatran"]),
T33("crob-indrak","Indrak","crob.at","https://crob.at/teams/vgc?page=64","2026-12-11",["Dragapult","Rillaboom","Farigiraf","Primarina","Camerupt","Regieleki"]),
T33("crob-fer-fer","fer_fer","crob.at","https://crob.at/teams/vgc?page=64","2026-12-05",["Rillaboom","Charizard","Regidrago","Sneasler","Whimsicott","Gholdengo"]),
T33("crob-nils2078","Nils2078","crob.at","https://crob.at/teams/vgc?page=64","2026-12-02",["Tatsugiri-Stretchy","Incineroar","Rillaboom","Sneasler","Gholdengo","Floette-Eternal"]),
T33("crob-littlejohn","LittleJohn","crob.at","https://crob.at/teams/vgc?page=64","2026-12-04",["Meganium","Whimsicott","Froslass","Regidrago","Incineroar","Toxapex"])
);

/* Tanda 2026-12-18 AN: crob.at p.65. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-celli1904-6","Celli1904","crob.at","https://crob.at/teams/vgc?page=65","2026-12-11",["Annihilape","Garchomp","Latias","Primarina","Whimsicott","Golisopod"]),
T33("crob-failandimprove","failandimprove","crob.at","https://crob.at/teams/vgc?page=65","2026-12-02",["Staraptor","Gholdengo","Rillaboom","Primarina","Raichu","Arcanine-Hisui"]),
T33("crob-toastfire","Toastfire","crob.at","https://crob.at/teams/vgc?page=65","2026-12-02",["Regidrago","Gholdengo","Charizard","Farigiraf","Whimsicott","Rillaboom"]),
T33("crob-giantrex16","GiantRex16","crob.at","https://crob.at/teams/vgc?page=65","2026-12-04",["Regidrago","Gholdengo","Kangaskhan","Milotic","Rillaboom","Talonflame"]),
T33("crob-berufifty","BeruFifty","crob.at","https://crob.at/teams/vgc?page=65","2026-12-12",["Floette-Eternal","Glimmora","Regirock","Rillaboom","Incineroar","Basculegion"]),
T33("crob-gostzin","gostzin","crob.at","https://crob.at/teams/vgc?page=65","2026-12-17",["Raichu","Heatran","Rillaboom","Metagross","Primarina","Salamence"]),
T33("crob-goyardghazi","GoyardGhazi","crob.at","https://crob.at/teams/vgc?page=65","2026-12-03",["Rillaboom","Gholdengo","Regidrago","Whimsicott","Sneasler","Charizard"]),
T33("crob-elbosspr787","ElBossPR787","crob.at","https://crob.at/teams/vgc?page=65","2026-12-09",["Charizard","Garchomp","Whimsicott","Basculegion","Sneasler","Kingambit"]),
T33("crob-hamza-elmi","Hamza Elmi","crob.at","https://crob.at/teams/vgc?page=65","2026-12-09",["Whimsicott","Regidrago","Heatran","Rillaboom","Gholdengo","Sneasler"]),
T33("crob-coolmanpanda","Coolmanpanda","crob.at","https://crob.at/teams/vgc?page=65","2026-12-11",["Pelipper","Golisopod","Archaludon","Raichu","Sneasler","Basculegion"]),
T33("crob-strayvgc","strayVGC","crob.at","https://crob.at/teams/vgc?page=65","2026-12-10",["Regidrago","Whimsicott","Rillaboom","Corviknight","Garchomp","Basculegion"]),
T33("crob-gamerstar","GamerStar","crob.at","https://crob.at/teams/vgc?page=65","2026-12-05",["Raichu","Rillaboom","Primarina","Heatran","Sneasler","Glimmora"]),
T33("crob-ploalexis","ploalexis","crob.at","https://crob.at/teams/vgc?page=65","2026-12-10",["Sableye","Overqwil","Swampert","Beartic","Regieleki","Archaludon"]),
T33("crob-leon000","Leon000","crob.at","https://crob.at/teams/vgc?page=65","2026-12-02",["Whimsicott","Regidrago","Gholdengo","Charizard","Basculegion","Sneasler"]),
T33("crob-theflaminflamigos-2","TheFlaminFlamigos","crob.at","https://crob.at/teams/vgc?page=65","2026-12-04",["Dragapult","Blaziken","Rillaboom","Volcarona","Primarina","Kingambit"]),
T33("crob-danchunks7","danchunks7","crob.at","https://crob.at/teams/vgc?page=65","2026-12-17",["Charizard","Whimsicott","Salamence","Garchomp","Sneasler","Basculegion"]),
T33("crob-mattpode3-3","Mattpode3","crob.at","https://crob.at/teams/vgc?page=65","2026-12-09",["Staraptor","Raichu","Rillaboom","Heatran","Sylveon","Basculegion"])
);

/* Tanda 2026-12-18 AO: crob.at p.66. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-efebos-2","Efebos","crob.at","https://crob.at/teams/vgc?page=66","2026-12-02",["Basculegion-F","Golisopod","Grimmsnarl","Charizard","Pelipper","Archaludon"]),
T33("crob-arthurbm12","ArthurBM12","crob.at","https://crob.at/teams/vgc?page=66","2026-12-05",["Raichu","Primarina","Rillaboom","Salamence","Kingambit","Arcanine-Hisui"]),
T33("crob-elegantex","Elegantex","crob.at","https://crob.at/teams/vgc?page=66","2026-12-11",["Kangaskhan","Rillaboom","Arcanine-Hisui","Farigiraf","Sylveon","Basculegion"]),
T33("crob-shinkansen","shinkansen","crob.at","https://crob.at/teams/vgc?page=66","2026-12-16",["Dondozo","Tatsugiri-Stretchy","Heatran","Rillaboom","Regieleki","Froslass"]),
T33("crob-javier-g-2","Javier G","crob.at","https://crob.at/teams/vgc?page=66","2026-12-10",["Farigiraf","Raichu","Salamence","Kingambit","Rillaboom","Heatran"]),
T33("crob-barbie99","Barbie99","crob.at","https://crob.at/teams/vgc?page=66","2026-12-02",["Whimsicott","Froslass","Regieleki","Kingambit","Rillaboom","Heatran"]),
T33("crob-antonio","Antonio","crob.at","https://crob.at/teams/vgc?page=66","2026-12-12",["Heatran","Regidrago","Whimsicott","Rillaboom","Gholdengo","Sneasler"]),
T33("crob-lorenzo","Lorenzo","crob.at","https://crob.at/teams/vgc?page=66","2026-12-12",["Froslass","Regieleki","Heatran","Rillaboom","Sneasler","Primarina"]),
T33("crob-matias","Matias","crob.at","https://crob.at/teams/vgc?page=66","2026-12-12",["Whimsicott","Charizard","Garchomp","Staraptor","Sneasler","Primarina"]),
T33("crob-santiago","Santiago","crob.at","https://crob.at/teams/vgc?page=66","2026-12-12",["Salamence","Heatran","Rillaboom","Primarina","Sneasler","Gholdengo"]),
T33("crob-valentin","Valentin","crob.at","https://crob.at/teams/vgc?page=66","2026-12-12",["Primarina","Sneasler","Rillaboom","Heatran","Garchomp","Froslass"]),
T33("crob-federico","Federico","crob.at","https://crob.at/teams/vgc?page=66","2026-12-12",["Froslass","Heatran","Rillaboom","Sneasler","Regieleki","Basculegion"]),
T33("crob-tomas","Tomas","crob.at","https://crob.at/teams/vgc?page=66","2026-12-12",["Salamence","Primarina","Heatran","Rillaboom","Gholdengo","Sneasler"]),
T33("crob-ignacio","Ignacio","crob.at","https://crob.at/teams/vgc?page=66","2026-12-12",["Garchomp","Heatran","Rillaboom","Primarina","Sneasler","Staraptor"]),
T33("crob-agustin","Agustin","crob.at","https://crob.at/teams/vgc?page=66","2026-12-12",["Rillaboom","Charizard","Regidrago","Whimsicott","Staraptor","Gholdengo"]),
T33("crob-benjamin","Benjamin","crob.at","https://crob.at/teams/vgc?page=66","2026-12-12",["Pelipper","Basculegion-F","Sinistcha","Raichu","Golisopod","Archaludon"]),
T33("crob-joaquin","Joaquin","crob.at","https://crob.at/teams/vgc?page=66","2026-12-12",["Raichu","Heatran","Rillaboom","Staraptor","Farigiraf","Sylveon"])
);

/* Tanda 2026-12-18 AP: crob.at p.67. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-daveg99","daveg99","crob.at","https://crob.at/teams/vgc?page=67","2026-12-10",["Heatran","Sylveon","Farigiraf","Rillaboom","Basculegion","Latias"]),
T33("crob-burd-vgc","Burd_VGC","crob.at","https://crob.at/teams/vgc?page=67","2026-12-02",["Whimsicott","Regidrago","Terrakion","Armarouge","Indeedee-F","Staraptor"]),
T33("crob-aggoat","AGGOAT","crob.at","https://crob.at/teams/vgc?page=67","2026-12-17",["Floette-Eternal","Incineroar","Rillaboom","Basculegion","Kingambit","Sneasler"]),
T33("crob-marcos-boomin","marcos_boomin","crob.at","https://crob.at/teams/vgc?page=67","2026-12-03",["Gliscor","Heatran","Salamence","Rillaboom","Tyranitar","Milotic"]),
T33("crob-tristran","TrisTran","crob.at","https://crob.at/teams/vgc?page=67","2026-12-09",["Dondozo","Raichu","Tatsugiri","Glimmora","Sneasler","Heatran"]),
T33("crob-rydervgc-2","rydervgc","crob.at","https://crob.at/teams/vgc?page=67","2026-12-11",["Raichu","Staraptor","Heatran","Rillaboom","Primarina","Dragapult"]),
T33("crob-gaergaeaf-3","gaergaeaf","crob.at","https://crob.at/teams/vgc?page=67","2026-12-07",["Scovillain","Swampert","Pelipper","Archaludon","Sneasler","Indeedee-F"]),
T33("crob-centiskorch18","Centiskorch18","crob.at","https://crob.at/teams/vgc?page=67","2026-12-05",["Heatran","Regidrago","Rillaboom","Raichu","Staraptor","Primarina"]),
T33("crob-naovi-2","Naovi","crob.at","https://crob.at/teams/vgc?page=67","2026-12-10",["Raichu","Regidrago","Sneasler","Whimsicott","Heatran","Kingambit"]),
T33("crob-duckoooo","Duckoooo","crob.at","https://crob.at/teams/vgc?page=67","2026-12-02",["Heatran","Sinistcha","Sneasler","Dondozo","Garchomp","Tyranitar"]),
T33("crob-killua","Killua","crob.at","https://crob.at/teams/vgc?page=67","2026-12-12",["Raichu","Camerupt","Incineroar","Rillaboom","Primarina","Farigiraf"]),
T33("crob-begonia17-2","Begonia17","crob.at","https://crob.at/teams/vgc?page=67","2026-12-17",["Raichu","Pelipper","Archaludon","Golisopod","Grimmsnarl","Basculegion"]),
T33("crob-lethal21","Lethal21","crob.at","https://crob.at/teams/vgc?page=67","2026-12-03",["Regieleki","Froslass","Regidrago","Gyarados","Rillaboom","Sneasler"]),
T33("crob-brabrei","Brabrei","crob.at","https://crob.at/teams/vgc?page=67","2026-12-09",["Regice","Regidrago","Regieleki","Regigigas","Regirock","Registeel"]),
T33("crob-darkanh23","Darkanh23","crob.at","https://crob.at/teams/vgc?page=67","2026-12-10",["Raichu","Farigiraf","Sneasler","Froslass","Kingambit","Basculegion"]),
T33("crob-sora-milk","そら みるく","crob.at","https://crob.at/teams/vgc?page=67","2026-12-13",["Dondozo","Tatsugiri","Blaziken","Kingambit","Farigiraf","Rillaboom"]),
T33("crob-clouddino-3","CloudDino","crob.at","https://crob.at/teams/vgc?page=67","2026-12-02",["Heatran","Kingambit","Dragonite","Farigiraf","Rillaboom","Floette-Eternal"])
);

/* Tanda 2026-12-18 AQ: crob.at p.68. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-kst-kampfi-2","KST| KAMPFI","crob.at","https://crob.at/teams/vgc?page=68","2026-12-17",["Floette-Eternal","Sneasler","Incineroar","Sinistcha","Kingambit","Basculegion"]),
T33("crob-scottstri","Scottstri","crob.at","https://crob.at/teams/vgc?page=68","2026-12-03",["Charizard","Whimsicott","Regidrago","Gholdengo","Terrakion","Sneasler"]),
T33("crob-meriwis","Meriwis","crob.at","https://crob.at/teams/vgc?page=68","2026-12-09",["Tyranitar","Excadrill","Rillaboom","Primarina","Dragonite","Heatran"]),
T33("crob-osaka-vl","osaka_vl","crob.at","https://crob.at/teams/vgc?page=68","2026-12-11",["Delphox","Staraptor","Sneasler","Kingambit","Farigiraf","Torkoal"]),
T33("crob-bernardo345","Bernardo345","crob.at","https://crob.at/teams/vgc?page=68","2026-12-14",["Froslass","Tatsugiri","Rillaboom","Regieleki","Sneasler","Volcarona"]),
T33("crob-johnnyboy2011","johnnyboy2011","crob.at","https://crob.at/teams/vgc?page=68","2026-12-10",["Raichu","Primarina","Incineroar","Rillaboom","Latios","Gholdengo"]),
T33("crob-goodwyn","Goodwyn","crob.at","https://crob.at/teams/vgc?page=68","2026-12-02",["Gengar","Whimsicott","Kingambit","Regidrago","Farigiraf","Zangoose"]),
T33("crob-matrodny-2","MatRodny","crob.at","https://crob.at/teams/vgc?page=68","2026-12-04",["Dondozo","Metagross","Tatsugiri","Indeedee-F","Regieleki","Dragonite"]),
T33("crob-nelsonsgj","Nelsonsgj","crob.at","https://crob.at/teams/vgc?page=68","2026-12-07",["Regidrago","Charizard","Gholdengo","Sneasler","Whimsicott","Rillaboom"]),
T33("crob-cz2128","CZ2128","crob.at","https://crob.at/teams/vgc?page=68","2026-12-12",["Golisopod","Raichu","Pelipper","Basculegion-F","Archaludon","Sneasler"]),
T33("crob-tail","Tail","crob.at","https://crob.at/teams/vgc?page=68","2026-12-17",["Heatran","Raichu","Staraptor","Primarina","Gholdengo","Rillaboom"]),
T33("crob-yegorushhka","Yegorushhka","crob.at","https://crob.at/teams/vgc?page=68","2026-12-03",["Glimmora","Froslass","Volcarona","Regieleki","Kingambit","Latias"]),
T33("crob-th3cathat","th3cathat","crob.at","https://crob.at/teams/vgc?page=68","2026-12-11",["Regieleki","Froslass","Sinistcha","Incineroar","Zangoose","Scovillain"]),
T33("crob-darkip8","Darkip_8","crob.at","https://crob.at/teams/vgc?page=68","2026-12-05",["Latias","Floette-Eternal","Heatran","Basculegion","Rillaboom","Incineroar"]),
T33("crob-sanstig","Sanstig","crob.at","https://crob.at/teams/vgc?page=68","2026-12-04",["Regidrago","Gholdengo","Whimsicott","Raichu","Incineroar","Sneasler"]),
T33("crob-shalpha-outrage","Shalpha_Outrage","crob.at","https://crob.at/teams/vgc?page=68","2026-12-09",["Torkoal","Garchomp","Farigiraf","Alcremie","Kingambit","Venusaur"]),
T33("crob-themrafro-2","TheMrAfro","crob.at","https://crob.at/teams/vgc?page=68","2026-12-11",["Salamence","Tyranitar","Excadrill","Primarina","Gholdengo","Sinistcha"]),
T33("crob-wheelchairkev13","Wheelchairkev13","crob.at","https://crob.at/teams/vgc?page=68","2026-12-10",["Heatran","Dragapult","Milotic","Ninetales-Alola","Sneasler","Rillaboom"])
);

/* Tanda 2026-12-18 AR: crob.at p.69. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-ljeezy","LJeezy","crob.at","https://crob.at/teams/vgc?page=69","2026-12-10",["Sceptile","Jolteon","Sneasler","Indeedee-F","Gardevoir","Cinderace"]),
T33("crob-eric-clapton","Eric_Clapton","crob.at","https://crob.at/teams/vgc?page=69","2026-12-02",["Registeel","Hippowdon","Milotic","Rillaboom","Raichu","Arcanine-Hisui"]),
T33("crob-alessio-ferrara","Alessio Ferrara","crob.at","https://crob.at/teams/vgc?page=69","2026-12-02",["Floette-Eternal","Rillaboom","Kingambit","Sneasler","Basculegion","Salamence"]),
T33("crob-rhinothunderhlv","RhinoThunderHLV","crob.at","https://crob.at/teams/vgc?page=69","2026-12-04",["Garchomp","Scovillain","Whimsicott","Regigigas","Milotic","Glimmora"]),
T33("crob-fantasmatico","FANTASMATICO LITORANO","crob.at","https://crob.at/teams/vgc?page=69","2026-12-07",["Camerupt","Primarina","Incineroar","Rillaboom","Farigiraf","Raichu"]),
T33("crob-momimoka-2","momimoka","crob.at","https://crob.at/teams/vgc?page=69","2026-12-12",["Rillaboom","Heatran","Whimsicott","Regidrago","Raichu","Sneasler"]),
T33("crob-symonyzed","symonyzed","crob.at","https://crob.at/teams/vgc?page=69","2026-12-09",["Heatran","Ninetales-Alola","Basculegion","Staraptor","Farigiraf","Regidrago"]),
T33("crob-gus0z","Gus_0Z","crob.at","https://crob.at/teams/vgc?page=69","2026-12-11",["Archaludon","Pelipper","Garchomp","Grimmsnarl","Basculegion","Meganium"]),
T33("crob-wolltier","Wolltier","crob.at","https://crob.at/teams/vgc?page=69","2026-12-05",["Heatran","Froslass","Primarina","Rillaboom","Annihilape","Farigiraf"]),
T33("crob-caevz","Caevz","crob.at","https://crob.at/teams/vgc?page=69","2026-12-02",["Regidrago","Floette-Eternal","Gholdengo","Whimsicott","Rillaboom","Incineroar"]),
T33("crob-herrblau","herrblau","crob.at","https://crob.at/teams/vgc?page=69","2026-12-04",["Meowscarada","Heatran","Kangaskhan","Latias","Primarina","Farigiraf"]),
T33("crob-euan-legg","Euan Legg","crob.at","https://crob.at/teams/vgc?page=69","2026-12-09",["Gengar","Gardevoir","Indeedee-F","Sneasler","Arcanine-Hisui","Decidueye-Hisui"]),
T33("crob-snoopz8118","Snoopz_8118","crob.at","https://crob.at/teams/vgc?page=69","2026-12-11",["Regidrago","Whimsicott","Sneasler","Kingambit","Delphox","Farigiraf"]),
T33("crob-hazarai","Hazarai","crob.at","https://crob.at/teams/vgc?page=69","2026-12-10",["Charizard","Sneasler","Regidrago","Gholdengo","Mamoswine","Whimsicott"]),
T33("crob-nonskomon","Nonskomon","crob.at","https://crob.at/teams/vgc?page=69","2026-12-10",["Dondozo","Charizard","Tatsugiri-Stretchy","Terrakion","Whimsicott","Gholdengo"]),
T33("crob-yoyoh19","Yoyoh19","crob.at","https://crob.at/teams/vgc?page=69","2026-12-02",["Froslass","Regieleki","Rillaboom","Salamence","Sneasler","Primarina"]),
T33("crob-mammothvgc","MammothVGC","crob.at","https://crob.at/teams/vgc?page=69","2026-12-04",["Froslass","Glaceon","Regieleki","Garchomp","Rillaboom","Heatran"]),
T33("crob-arteartistico","ArteArtistico","crob.at","https://crob.at/teams/vgc?page=69","2026-12-12",["Golisopod","Meganium","Pelipper","Incineroar","Regidrago","Glimmora"])
);

/* Correccion 2026-12-18: identificadores internos repetidos tras las tandas nuevas. */
(function(){var vistos={};EQUIPOS.forEach(function(e){if(vistos[e.id]){var n=2;while(vistos[e.id+"-"+n])n++;e.id=e.id+"-"+n;}vistos[e.id]=1;});})();



/* Tanda 2026-12-18 AS: crob.at p.70. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-dxvi-p70","DxVi","crob.at","https://crob.at/teams/vgc?page=70","2026-12-17",["Basculegion","Whimsicott","Garchomp","Kingambit","Charizard","Floette-Eternal"]),
T33("crob-scapvgc-p70","scap_vgc","crob.at","https://crob.at/teams/vgc?page=70","2026-12-03",["Charizard","Venusaur","Grimmsnarl","Politoed","Archaludon","Garchomp"]),
T33("crob-nezk025-p70","Nezk025","crob.at","https://crob.at/teams/vgc?page=70","2026-12-09",["Aerodactyl","Charizard","Garchomp","Kingambit","Farigiraf","Sylveon"]),
T33("crob-r37tgriuw-p70","r37tgriuw","crob.at","https://crob.at/teams/vgc?page=70","2026-12-11",["Kangaskhan","Charizard","Zoroark-Hisui","Whimsicott","Gholdengo","Regidrago"]),
T33("crob-domp-p70","domp","crob.at","https://crob.at/teams/vgc?page=70","2026-12-11",["Metagross","Regidrago","Ninetales-Alola","Whimsicott","Gallade","Rillaboom"]),
T33("crob-nnnn-p70","Nnnn","crob.at","https://crob.at/teams/vgc?page=70","2026-12-05",["Rotom-Wash","Delphox","Kingambit","Garchomp","Ninetales-Alola","Venusaur"]),
T33("crob-zardx20181-p70","ZardX20181","crob.at","https://crob.at/teams/vgc?page=70","2026-12-04",["Dondozo","Tatsugiri-Stretchy","Heatran","Gengar","Armarouge","Meowstic"]),
T33("crob-tobiyume-p70","TobiYume","crob.at","https://crob.at/teams/vgc?page=70","2026-12-09",["Tyranitar","Excadrill","Staraptor","Sinistcha","Primarina","Gholdengo"]),
T33("crob-brunooliveira-p70","Bruno Oliveira","crob.at","https://crob.at/teams/vgc?page=70","2026-12-11",["Sneasler","Whimsicott","Heatran","Regidrago","Meganium","Gholdengo"]),
T33("crob-shinbu-p70","Shinbu","crob.at","https://crob.at/teams/vgc?page=70","2026-12-10",["Camerupt","Raichu","Farigiraf","Regidrago","Primarina","Rillaboom"]),
T33("crob-shadowmisth-p70","ShadowMistH","crob.at","https://crob.at/teams/vgc?page=70","2026-12-10",["Rillaboom","Heatran","Primarina","Incineroar","Raichu","Salamence"]),
T33("crob-mangolassie-p70","MangoLassie","crob.at","https://crob.at/teams/vgc?page=70","2026-12-02",["Heatran","Rillaboom","Froslass","Sneasler","Salamence","Basculegion"]),
T33("crob-tsubasanova-p70","TsubasaNova","crob.at","https://crob.at/teams/vgc?page=70","2026-12-02",["Dondozo","Tatsugiri","Heatran","Whimsicott","Rillaboom","Raichu"]),
T33("crob-kmmuller2020-p70","KMMULLER2020","crob.at","https://crob.at/teams/vgc?page=70","2026-12-04",["Heatran","Grimmsnarl","Latias","Rillaboom","Milotic","Incineroar"]),
T33("crob-kyoto14-p70","Kyoto14","crob.at","https://crob.at/teams/vgc?page=70","2026-12-12",["Politoed","Golisopod","Indeedee-F","Heatran","Hatterene","Sinistcha"]),
T33("crob-kapi-p70","kapi","crob.at","https://crob.at/teams/vgc?page=70","2026-12-17",["Heatran","Rillaboom","Sneasler","Latias","Raichu","Kingambit"]),
T33("crob-shocifi-p70","Shocifi","crob.at","https://crob.at/teams/vgc?page=70","2026-12-03",["Sneasler","Gardevoir","Indeedee-F","Torkoal","Armarouge","Kingambit"]),
T33("crob-triad-p70","Triad","crob.at","https://crob.at/teams/vgc?page=70","2026-12-09",["Regieleki","Froslass","Basculegion","Kingambit","Garchomp","Sneasler"]),
T33("crob-retroholic-p70","Retroholic","crob.at","https://crob.at/teams/vgc?page=70","2026-12-09",["Farigiraf","Tatsugiri","Dondozo","Sneasler","Regidrago","Whimsicott"])
);

/* Tanda 2026-12-18 AT: crob.at p.71. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-kk-p71","K K","crob.at","https://crob.at/teams/vgc?page=71","2026-12-10",["Metagross","Indeedee-F","Whimsicott","Kleavor","Charizard","Basculegion-F"]),
T33("crob-darktuga-p71","DARKTUGA","crob.at","https://crob.at/teams/vgc?page=71","2026-12-05",["Rillaboom","Sneasler","Primarina","Raichu","Regidrago","Whimsicott"]),
T33("crob-eternalton-p71","eternalton","crob.at","https://crob.at/teams/vgc?page=71","2026-12-10",["Raichu","Rillaboom","Heatran","Latios","Annihilape","Ninetales-Alola"]),
T33("crob-brabrei-p71","Brabrei","crob.at","https://crob.at/teams/vgc?page=71","2026-12-02",["Regidrago","Whimsicott","Heatran","Basculegion","Sneasler","Aerodactyl"]),
T33("crob-antoniodesandoli-p71","Antoniodesandoli","crob.at","https://crob.at/teams/vgc?page=71","2026-12-17",["Raichu","Archaludon","Politoed","Charizard","Venusaur","Espathra"]),
T33("crob-lilita-carrio-p71","Lilita Carrió","crob.at","https://crob.at/teams/vgc?page=71","2026-12-09",["Staraptor","Heatran","Kingambit","Raichu","Farigiraf","Sylveon"]),
T33("crob-danny-s-p71","Danny S","crob.at","https://crob.at/teams/vgc?page=71","2026-12-11",["Staraptor","Heatran","Rillaboom","Raichu","Farigiraf","Primarina"]),
T33("crob-jackolanturn-p71","JackOLanturn","crob.at","https://crob.at/teams/vgc?page=71","2026-12-11",["Camerupt","Primarina","Farigiraf","Whimsicott","Regidrago","Raichu"]),
T33("crob-moscarada-p71","MoScarada","crob.at","https://crob.at/teams/vgc?page=71","2026-12-10",["Heatran","Tatsugiri-Stretchy","Rillaboom","Primarina","Raichu","Staraptor"]),
T33("crob-bonniessr-p71","BonnieSSR","crob.at","https://crob.at/teams/vgc?page=71","2026-12-02",["Virizion","Froslass","Regieleki","Arcanine-Hisui","Latias","Kingambit"]),
T33("crob-xenonv-p71","XenonV","crob.at","https://crob.at/teams/vgc?page=71","2026-12-04",["Pidgeot","Raichu","Rillaboom","Gholdengo","Regidrago","Volcarona"]),
T33("crob-combatirvgc-p71","CombatirVGC","crob.at","https://crob.at/teams/vgc?page=71","2026-12-12",["Regieleki","Froslass","Primarina","Rillaboom","Heatran","Garchomp"]),
T33("crob-peppe-p71","Peppe","crob.at","https://crob.at/teams/vgc?page=71","2026-12-17",["Heatran","Primarina","Rillaboom","Dragapult","Glimmora","Staraptor"]),
T33("crob-thechoiceoffreedom-p71","TheChoiceoffreedom","crob.at","https://crob.at/teams/vgc?page=71","2026-12-03",["Virizion","Whimsicott","Kingambit","Basculegion","Raichu","Rillaboom"]),
T33("crob-yoshi1267-p71","Yoshi1267","crob.at","https://crob.at/teams/vgc?page=71","2026-12-09",["Raichu","Staraptor","Primarina","Rillaboom","Dragapult","Heatran"]),
T33("crob-tamarlin-p71","tamarlin","crob.at","https://crob.at/teams/vgc?page=71","2026-12-09",["Camerupt","Raichu","Rillaboom","Incineroar","Primarina","Farigiraf"]),
T33("crob-gamervision-p71","gamervision","crob.at","https://crob.at/teams/vgc?page=71","2026-12-11",["Leafeon","Charizard","Grimmsnarl","Sneasler","Latias","Heatran"]),
T33("crob-teddyvgc-p71","TeddyVGC","crob.at","https://crob.at/teams/vgc?page=71","2026-12-10",["Froslass","Kingambit","Regidrago","Whimsicott","Blaziken","Basculegion"]),
T33("crob-lordao-p71","Lordao","crob.at","https://crob.at/teams/vgc?page=71","2026-12-05",["Froslass","Regieleki","Heatran","Rillaboom","Garchomp","Primarina"])
);

/* Tanda 2026-12-18 AU: crob.at p.72. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-plasma-vgc-p72","Plasma_VGC","crob.at","https://crob.at/teams/vgc?page=72","2026-12-10",["Latias","Venusaur","Basculegion","Grimmsnarl","Regieleki","Terrakion"]),
T33("crob-aramiisxyz-p72","aramiisxyz","crob.at","https://crob.at/teams/vgc?page=72","2026-12-02",["Gengar","Golisopod","Archaludon","Politoed","Incineroar","Rillaboom"]),
T33("crob-darius-milkmaker-p72","Darius_Milkmaker","crob.at","https://crob.at/teams/vgc?page=72","2026-12-04",["Froslass","Regieleki","Rillaboom","Heatran","Garchomp","Sneasler"]),
T33("crob-enzostj221-p72","Enzostj221","crob.at","https://crob.at/teams/vgc?page=72","2026-12-17",["Floette-Eternal","Rillaboom","Incineroar","Basculegion","Sneasler","Regieleki"]),
T33("crob-ryan-wood-p72","Ryan Wood","crob.at","https://crob.at/teams/vgc?page=72","2026-12-09",["Tatsugiri-Droopy","Dondozo","Rillaboom","Sneasler","Kingambit","Froslass"]),
T33("crob-yamhvgc-p72","YamhVGC","crob.at","https://crob.at/teams/vgc?page=72","2026-12-11",["Kingambit","Staraptor","Sneasler","Rillaboom","Garchomp","Gengar"]),
T33("crob-vinnamon-p72","Vinnamon","crob.at","https://crob.at/teams/vgc?page=72","2026-12-11",["Farigiraf","Rillaboom","Chandelure","Primarina","Crabominable","Incineroar"]),
T33("crob-lenasser-p72","LeNasser","crob.at","https://crob.at/teams/vgc?page=72","2026-12-10",["Garchomp","Floette-Eternal","Incineroar","Rillaboom","Sneasler","Kingambit"]),
T33("crob-melvin1028-p72","Melvin1028","crob.at","https://crob.at/teams/vgc?page=72","2026-12-13",["Ninetales-Alola","Heatran","Rillaboom","Sneasler","Floette-Eternal","Raichu"]),
T33("crob-gotou-p72","Gotou","crob.at","https://crob.at/teams/vgc?page=72","2026-12-17",["Salamence","Sneasler","Heatran","Kingambit","Primarina","Rillaboom"]),
T33("crob-yoaco19-p72","Yoaco19","crob.at","https://crob.at/teams/vgc?page=72","2026-12-03",["Farigiraf","Heatran","Raichu","Kingambit","Rillaboom","Primarina"]),
T33("crob-lethal21-p72","Lethal21","crob.at","https://crob.at/teams/vgc?page=72","2026-12-09",["Charizard","Whimsicott","Regidrago","Metagross","Rillaboom","Sneasler"]),
T33("crob-stl12-p72","STL12","crob.at","https://crob.at/teams/vgc?page=72","2026-12-11",["Venusaur","Archaludon","Regieleki","Grimmsnarl","Pelipper","Charizard"]),
T33("crob-wertyeb-p72","wertyeb","crob.at","https://crob.at/teams/vgc?page=72","2026-12-10",["Garchomp","Metagross","Rillaboom","Sneasler","Arcanine-Hisui","Grimmsnarl"]),
T33("crob-rr12rr12-p72","rr12rr12","crob.at","https://crob.at/teams/vgc?page=72","2026-12-14",["Pelipper","Swampert","Incineroar","Farigiraf","Regieleki","Conkeldurr"]),
T33("crob-mengakyo-p72","Mengakyo","crob.at","https://crob.at/teams/vgc?page=72","2026-12-05",["Charizard","Whimsicott","Rillaboom","Regidrago","Gholdengo","Sneasler"]),
T33("crob-fern132-p72","fern132","crob.at","https://crob.at/teams/vgc?page=72","2026-12-10",["Salamence","Regieleki","Heatran","Rillaboom","Floette-Eternal","Sneasler"]),
T33("crob-teto2106vgc-p72","Teto2106VGC","crob.at","https://crob.at/teams/vgc?page=72","2026-12-02",["Latios","Raichu","Rillaboom","Heatran","Staraptor","Primarina"]),
T33("crob-johnnyboy2011-p72","johnnyboy2011","crob.at","https://crob.at/teams/vgc?page=72","2026-12-04",["Regidrago","Whimsicott","Incineroar","Basculegion","Rillaboom","Lucario"])
);

/* Tanda 2026-12-18 AV: crob.at p.73. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-draxolotl-p73","Draxolotl","crob.at","https://crob.at/teams/vgc?page=73","2026-12-17",["Gengar","Incineroar","Rillaboom","Flamigo","Dondozo","Tatsugiri-Droopy"]),
T33("crob-ragnarhans-p73","Ragnarhans","crob.at","https://crob.at/teams/vgc?page=73","2026-12-03",["Inteleon","Regidrago","Whimsicott","Heatran","Terrakion","Primarina"]),
T33("crob-r37tgriuw-p73","r37tgriuw","crob.at","https://crob.at/teams/vgc?page=73","2026-12-09",["Pelipper","Archaludon","Swampert","Golisopod","Regieleki","Rillaboom"]),
T33("crob-malo-rx-p73","Malo__rx","crob.at","https://crob.at/teams/vgc?page=73","2026-12-11",["Gengar","Regidrago","Incineroar","Rillaboom","Primarina","Flamigo"]),
T33("crob-yagosimas-p73","yagosimas","crob.at","https://crob.at/teams/vgc?page=73","2026-12-11",["Charizard","Gholdengo","Rillaboom","Sneasler","Regidrago","Whimsicott"]),
T33("crob-eresic-p73","Eresic","crob.at","https://crob.at/teams/vgc?page=73","2026-12-10",["Regieleki","Froslass","Heatran","Rillaboom","Primarina","Sneasler"]),
T33("crob-1patmud-p73","1PatMud","crob.at","https://crob.at/teams/vgc?page=73","2026-12-13",["Annihilape","Charizard","Metagross","Garchomp","Grimmsnarl","Regieleki"]),
T33("crob-straccavgc-p73","Straccavgc","crob.at","https://crob.at/teams/vgc?page=73","2026-12-02",["Froslass","Garchomp","Volcarona","Rillaboom","Regieleki","Kingambit"]),
T33("crob-xash117-p73","xash117","crob.at","https://crob.at/teams/vgc?page=73","2026-12-17",["Archaludon","Golisopod","Farigiraf","Vivillon","Swampert","Politoed"]),
T33("crob-pelopunki-p73","Pelopunki","crob.at","https://crob.at/teams/vgc?page=73","2026-12-03",["Froslass","Salamence","Heatran","Rillaboom","Regieleki","Sneasler"]),
T33("crob-blck-p73","Blck","crob.at","https://crob.at/teams/vgc?page=73","2026-12-09",["Garchomp","Primarina","Rillaboom","Sneasler","Lucario","Incineroar"]),
T33("crob-postar-p73","Postar","crob.at","https://crob.at/teams/vgc?page=73","2026-12-11",["Floette-Eternal","Heatran","Sneasler","Rillaboom","Raichu","Basculegion"]),
T33("crob-ace1536vgc-p73","Ace1536vgc","crob.at","https://crob.at/teams/vgc?page=73","2026-12-07",["Raichu","Froslass","Heatran","Primarina","Rillaboom","Regidrago"]),
T33("crob-zzurxo-p73","Zzurxo","crob.at","https://crob.at/teams/vgc?page=73","2026-12-10",["Raichu","Rillaboom","Kingambit","Heatran","Ninetales-Alola","Basculegion"]),
T33("crob-fbi-p73","FBI","crob.at","https://crob.at/teams/vgc?page=73","2026-12-14",["Charizard","Regidrago","Kingambit","Rillaboom","Sneasler","Whimsicott"]),
T33("crob-beaverthor5-p73","Beaverthor5","crob.at","https://crob.at/teams/vgc?page=73","2026-12-10",["Tyranitar","Excadrill","Primarina","Rillaboom","Armarouge","Salamence"]),
T33("crob-darklugia-p73","DarKLugiA","crob.at","https://crob.at/teams/vgc?page=73","2026-12-04",["Regirock","Rillaboom","Floette-Eternal","Incineroar","Basculegion","Raichu"]),
T33("crob-lordao-p73","Lordao","crob.at","https://crob.at/teams/vgc?page=73","2026-12-07",["Tyranitar","Excadrill","Staraptor","Rillaboom","Heatran","Milotic"])
);

/* Tanda 2026-12-18 AW: crob.at p.74. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-advailuffy-p74","AdvaiLuffy","crob.at","https://crob.at/teams/vgc?page=74","2026-12-03",["Incineroar","Heatran","Latias","Rillaboom","Primarina","Golisopod"]),
T33("crob-xavi-p74","Xavi","crob.at","https://crob.at/teams/vgc?page=74","2026-12-09",["Regidrago","Whimsicott","Gengar","Incineroar","Rillaboom","Gholdengo"]),
T33("crob-vailurie-p74","Vailurie","crob.at","https://crob.at/teams/vgc?page=74","2026-12-11",["Gardevoir","Indeedee-F","Garchomp","Regieleki","Heatran","Staraptor"]),
T33("crob-kaneki-p74","Kaneki_ken007","crob.at","https://crob.at/teams/vgc?page=74","2026-12-05",["Excadrill","Salamence","Tyranitar","Indeedee-F","Corviknight","Sneasler"]),
T33("crob-wattyvgc-p74","WattyVGC","crob.at","https://crob.at/teams/vgc?page=74","2026-12-02",["Rillaboom","Basculegion","Sneasler","Floette-Eternal","Incineroar","Salamence"]),
T33("crob-wwhited-p74","Wwhited","crob.at","https://crob.at/teams/vgc?page=74","2026-12-17",["Raichu","Kingambit","Salamence","Basculegion","Rillaboom","Sneasler"]),
T33("crob-jadeliberte-p74","JadeLiberte","crob.at","https://crob.at/teams/vgc?page=74","2026-12-11",["Froslass","Regieleki","Regidrago","Heatran","Sneasler","Rillaboom"]),
T33("crob-rahzar-p74","Rahzar","crob.at","https://crob.at/teams/vgc?page=74","2026-12-14",["Dragonite","Charizard","Whimsicott","Garchomp","Kingambit","Floette-Eternal"]),
T33("crob-kbz33-p74","kbz33","crob.at","https://crob.at/teams/vgc?page=74","2026-12-10",["Charizard","Raichu","Incineroar","Rillaboom","Garchomp","Ninetales-Alola"]),
T33("crob-hirseknabe-p74","Hirseknabe","crob.at","https://crob.at/teams/vgc?page=74","2026-12-02",["Staraptor","Kangaskhan","Regidrago","Torkoal","Vileplume","Farigiraf"]),
T33("crob-rinaldileo-p74","rinaldileo","crob.at","https://crob.at/teams/vgc?page=74","2026-12-04",["Heatran","Raichu","Primarina","Gholdengo","Rillaboom","Staraptor"]),
T33("crob-kiddofmyco-p74","Kiddofmyco","crob.at","https://crob.at/teams/vgc?page=74","2026-12-07",["Garchomp","Grimmsnarl","Rillaboom","Archaludon","Pelipper","Raichu"]),
T33("crob-yago-morais-p74","Yago Morais","crob.at","https://crob.at/teams/vgc?page=74","2026-12-12",["Froslass","Sneasler","Milotic","Aerodactyl","Basculegion","Heatran"]),
T33("crob-kid-gojo-p74","kid_gojo","crob.at","https://crob.at/teams/vgc?page=74","2026-12-17",["Ninetales-Alola","Mamoswine","Baxcalibur","Froslass","Glaceon","Weavile"]),
T33("crob-breadstik-p74","Breadstik","crob.at","https://crob.at/teams/vgc?page=74","2026-12-03",["Noivern","Lucario","Garchomp","Typhlosion-Hisui","Farigiraf","Rillaboom"]),
T33("crob-spindaa-p74","Spindaa","crob.at","https://crob.at/teams/vgc?page=74","2026-12-09",["Regieleki","Froslass","Rillaboom","Incineroar","Blaziken","Kingambit"]),
T33("crob-moprivxt-p74","Moprivxt","crob.at","https://crob.at/teams/vgc?page=74","2026-12-11",["Camerupt","Regidrago","Primarina","Farigiraf","Rillaboom","Incineroar"]),
T33("crob-fuyu0-p74","fuyu0","crob.at","https://crob.at/teams/vgc?page=74","2026-12-05",["Froslass","Raichu","Sneasler","Whimsicott","Regidrago","Heatran"]),
T33("crob-scipio-p74","Scipio","crob.at","https://crob.at/teams/vgc?page=74","2026-12-02",["Charizard","Rillaboom","Regidrago","Gholdengo","Whimsicott","Terrakion"])
);

/* Tanda 2026-12-18 AX: crob.at p.75. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-adrinho-p75","Adrinho","crob.at","https://crob.at/teams/vgc?page=75","2026-12-04",["Charizard","Whimsicott","Regidrago","Kingambit","Glimmora","Basculegion"]),
T33("crob-nightkagenou-p75","NightKagenou","crob.at","https://crob.at/teams/vgc?page=75","2026-12-09",["Salamence","Froslass","Volcarona","Kingambit","Sneasler","Basculegion"]),
T33("crob-evelyn-k-p75","Evelyn K","crob.at","https://crob.at/teams/vgc?page=75","2026-12-11",["Scovillain","Terrakion","Sneasler","Kingambit","Basculegion","Froslass"]),
T33("crob-pawrawre-p75","Pawrawre","crob.at","https://crob.at/teams/vgc?page=75","2026-12-10",["Pelipper","Archaludon","Basculegion","Meganium","Swampert","Klefki"]),
T33("crob-trinki-p75","Trinki","crob.at","https://crob.at/teams/vgc?page=75","2026-12-10",["Froslass","Rillaboom","Heatran","Sneasler","Primarina","Garchomp"]),
T33("crob-lettitripppp-p75","lettitripppp","crob.at","https://crob.at/teams/vgc?page=75","2026-12-02",["Raichu","Staraptor","Arcanine-Hisui","Gholdengo","Regidrago","Rillaboom"]),
T33("crob-scoseb-p75","scoseb","crob.at","https://crob.at/teams/vgc?page=75","2026-12-02",["Heatran","Sylveon","Farigiraf","Latios","Rillaboom","Rhyperior"]),
T33("crob-pokereplay-p75","PokeReplay","crob.at","https://crob.at/teams/vgc?page=75","2026-12-04",["Farigiraf","Primarina","Incineroar","Rillaboom","Raichu","Camerupt"]),
T33("crob-kingbob3423-p75","KingBob3423","crob.at","https://crob.at/teams/vgc?page=75","2026-12-12",["Mawile","Ninetales-Alola","Whimsicott","Sneasler","Basculegion","Latias"]),
T33("crob-beaverthor5-p75","Beaverthor5","crob.at","https://crob.at/teams/vgc?page=75","2026-12-17",["Farigiraf","Incineroar","Camerupt","Primarina","Raichu","Rillaboom"]),
T33("crob-joyboy54-p75","Joyboy54","crob.at","https://crob.at/teams/vgc?page=75","2026-12-09",["Whimsicott","Charizard","Regidrago","Glimmora","Basculegion","Indeedee-F"]),
T33("crob-brisxx-p75","Brisxx","crob.at","https://crob.at/teams/vgc?page=75","2026-12-11",["Tyranitar","Excadrill","Salamence","Rillaboom","Heatran","Primarina"]),
T33("crob-glacio-isidore-p75","Glacio Isidore","crob.at","https://crob.at/teams/vgc?page=75","2026-12-05",["Abomasnow","Beartic","Froslass","Glaceon","Mamoswine","Regice"]),
T33("crob-xbro1441-p75","xbro1441","crob.at","https://crob.at/teams/vgc?page=75","2026-12-02",["Regice","Regidrago","Regieleki","Scovillain","Glimmora","Staraptor"]),
T33("crob-colle10-p75","Colle10","crob.at","https://crob.at/teams/vgc?page=75","2026-12-09",["Garchomp","Heatran","Rillaboom","Grimmsnarl","Raichu","Metagross"]),
T33("crob-stonestormvgc-p75","StoneStormVGC","crob.at","https://crob.at/teams/vgc?page=75","2026-12-11",["Latias","Staraptor","Basculegion","Rillaboom","Floette-Eternal","Heatran"]),
T33("crob-stjopa-p75","Stjopa","crob.at","https://crob.at/teams/vgc?page=75","2026-12-10",["Indeedee-F","Regidrago","Whimsicott","Gholdengo","Armarouge","Staraptor"]),
T33("crob-joyboy54b-p75","Joyboy54","crob.at","https://crob.at/teams/vgc?page=75","2026-12-02",["Staraptor","Whimsicott","Indeedee-F","Regidrago","Heatran","Basculegion"])
);

/* Tanda 2026-12-18 AY: crob.at p.76. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-sharpieplays-p76","SharpiePlays","crob.at","https://crob.at/teams/vgc?page=76","2026-12-04",["Ampharos","Incineroar","Rillaboom","Charizard","Farigiraf","Hydreigon"]),
T33("crob-robin-vgc-p76","Robin_VGC","crob.at","https://crob.at/teams/vgc?page=76","2026-12-17",["Golisopod","Raichu","Archaludon","Pelipper","Basculegion","Grimmsnarl"]),
T33("crob-plasma-vgc-p76","Plasma_VGC","crob.at","https://crob.at/teams/vgc?page=76","2026-12-03",["Whimsicott","Zangoose","Charizard","Raichu","Basculegion","Regidrago"]),
T33("crob-nvboolbool-p76","nvboolbool","crob.at","https://crob.at/teams/vgc?page=76","2026-12-09",["Garchomp","Meganium","Grimmsnarl","Pelipper","Basculegion","Archaludon"]),
T33("crob-timmytenders-p76","TimmyTenders","crob.at","https://crob.at/teams/vgc?page=76","2026-12-11",["Terrakion","Whimsicott","Staraptor","Regidrago","Kingambit","Regieleki"]),
T33("crob-sarwesh-p76","Sarwesh","crob.at","https://crob.at/teams/vgc?page=76","2026-12-10",["Tyranitar","Excadrill","Milotic","Sinistcha","Staraptor","Gholdengo"]),
T33("crob-thzadaxz-p76","THzadaxz","crob.at","https://crob.at/teams/vgc?page=76","2026-12-05",["Whimsicott","Milotic","Incineroar","Terrakion","Raichu","Floette-Eternal"]),
T33("crob-lellocartello-p76","LelloCartello","crob.at","https://crob.at/teams/vgc?page=76","2026-12-02",["Heatran","Rillaboom","Floette-Eternal","Salamence","Flamigo","Basculegion"]),
T33("crob-mdharmon625-p76","Mdharmon625","crob.at","https://crob.at/teams/vgc?page=76","2026-12-04",["Froslass","Kingambit","Rillaboom","Farigiraf","Primarina","Heatran"]),
T33("crob-doggifloof-p76","doggifloof","crob.at","https://crob.at/teams/vgc?page=76","2026-12-17",["Regidrago","Charizard","Farigiraf","Whimsicott","Incineroar","Gholdengo"]),
T33("crob-raul0195-p76","raul0195","crob.at","https://crob.at/teams/vgc?page=76","2026-12-09",["Primarina","Incineroar","Rillaboom","Flamigo","Salamence","Raichu"]),
T33("crob-javagafam-p76","Javagafam","crob.at","https://crob.at/teams/vgc?page=76","2026-12-11",["Ninetales-Alola","Gholdengo","Incineroar","Rillaboom","Gengar","Garchomp"]),
T33("crob-salimnds-p76","salimnds","crob.at","https://crob.at/teams/vgc?page=76","2026-12-10",["Charizard","Rillaboom","Whimsicott","Sneasler","Rotom-Heat","Sceptile"]),
T33("crob-diegostar-p76","Diegostar","crob.at","https://crob.at/teams/vgc?page=76","2026-12-11",["Farigiraf","Heatran","Primarina","Raichu","Rillaboom","Salamence"]),
T33("crob-royal-rebel-p76","Royal_Rebel_Prince21","crob.at","https://crob.at/teams/vgc?page=76","2026-12-10",["Hydreigon","Glalie","Regieleki","Talonflame","Tinkaton","Venusaur"]),
T33("crob-lechatou1-p76","LeChatou1","crob.at","https://crob.at/teams/vgc?page=76","2026-12-02",["Regidrago","Indeedee-F","Gardevoir","Sinistcha","Heatran","Whimsicott"]),
T33("crob-yoboyhoudini-p76","YoBoyHoudini","crob.at","https://crob.at/teams/vgc?page=76","2026-12-04",["Sneasler","Rillaboom","Raichu","Primarina","Kingambit","Blaziken"]),
T33("crob-fedya-p76","Fedya","crob.at","https://crob.at/teams/vgc?page=76","2026-12-12",["Salamence","Sylveon","Primarina","Zoroark-Hisui","Farigiraf","Camerupt"]),
T33("crob-ajzenvgc-p76","ajzenVGC","crob.at","https://crob.at/teams/vgc?page=76","2026-12-17",["Sneasler","Charizard","Whimsicott","Indeedee-F","Regidrago","Metagross"])
);
(function(){var vistos={};EQUIPOS.forEach(function(e){if(vistos[e.id]){var n=2;while(vistos[e.id+"-"+n])n++;e.id=e.id+"-"+n;}vistos[e.id]=1;});})();

/* Tanda 2026-12-18 AZ: crob.at p.77. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-arteguarema-p77","Arteguarema","crob.at","https://crob.at/teams/vgc?page=77","2026-12-03",["Dragapult","Rillaboom","Basculegion","Maushold","Floette-Eternal","Heatran"]),
T33("crob-mentosbombe-p77","Mentosbombe","crob.at","https://crob.at/teams/vgc?page=77","2026-12-09",["Whimsicott","Regidrago","Gholdengo","Rillaboom","Charizard","Sneasler"]),
T33("crob-werma985-p77","Werma985","crob.at","https://crob.at/teams/vgc?page=77","2026-12-09",["Dragapult","Annihilape","Metagross","Heatran","Rillaboom","Regieleki"]),
T33("crob-andresitokun-p77","AndresitoKun","crob.at","https://crob.at/teams/vgc?page=77","2026-12-11",["Froslass","Rillaboom","Incineroar","Heatran","Basculegion","Regieleki"]),
T33("crob-celli1904-p77","Celli1904","crob.at","https://crob.at/teams/vgc?page=77","2026-12-10",["Whimsicott","Metagross","Rillaboom","Gholdengo","Basculegion","Sneasler"]),
T33("crob-rr12rr12-p77","rr12rr12","crob.at","https://crob.at/teams/vgc?page=77","2026-12-05",["Pelipper","Swampert","Archaludon","Talonflame","Tsareena","Glimmora"]),
T33("crob-jeremiah-colustrio-p77","Jeremiah Colustrio","crob.at","https://crob.at/teams/vgc?page=77","2026-12-10",["Rillaboom","Heatran","Farigiraf","Kingambit","Dragapult","Staraptor"]),
T33("crob-danchunks7-p77","danchunks7","crob.at","https://crob.at/teams/vgc?page=77","2026-12-02",["Rillaboom","Whimsicott","Charizard","Salamence","Garchomp","Sneasler"]),
T33("crob-smalls-p77","Smalls","crob.at","https://crob.at/teams/vgc?page=77","2026-12-04",["Rillaboom","Latias","Raichu","Heatran","Froslass","Primarina"]),
T33("crob-megarich-p77","MegaRich","crob.at","https://crob.at/teams/vgc?page=77","2026-12-09",["Meganium","Pelipper","Basculegion","Sneasler","Farigiraf","Garchomp"]),
T33("crob-kst-kampfi-p77","KST| KAMPFI","crob.at","https://crob.at/teams/vgc?page=77","2026-12-11",["Floette-Eternal","Sneasler","Incineroar","Sinistcha","Kingambit","Heatran"]),
T33("crob-astraeus-p77","Astraeus","crob.at","https://crob.at/teams/vgc?page=77","2026-12-11",["Heatran","Torkoal","Sinistcha","Mimikyu","Lopunny","Sylveon"]),
T33("crob-koenni1902-p77","Koenni1902","crob.at","https://crob.at/teams/vgc?page=77","2026-12-10",["Primarina","Heatran","Sneasler","Rillaboom","Latias","Raichu"]),
T33("crob-izayaa999-p77","Izayaa999","crob.at","https://crob.at/teams/vgc?page=77","2026-12-13",["Whimsicott","Regidrago","Charizard","Farigiraf","Kingambit","Rillaboom"]),
T33("crob-rulervgc-p77","Rulervgc","crob.at","https://crob.at/teams/vgc?page=77","2026-12-02",["Dondozo","Tatsugiri","Rillaboom","Heatran","Froslass","Zangoose"]),
T33("crob-40hawkeye77-p77","40Hawkeye77","crob.at","https://crob.at/teams/vgc?page=77","2026-12-17",["Indeedee-F","Gardevoir","Talonflame","Gengar","Regidrago","Sneasler"]),
T33("crob-mufavgc-p77","MufaVGC","crob.at","https://crob.at/teams/vgc?page=77","2026-12-03",["Venusaur","Charizard","Sylveon","Garchomp","Incineroar","Farigiraf"]),
T33("crob-cohpeter-p77","cohpeter","crob.at","https://crob.at/teams/vgc?page=77","2026-12-09",["Incineroar","Rillaboom","Tatsugiri-Droopy","Regieleki","Cobalion","Floette-Eternal"])
);

/* Tanda 2026-12-18 BA: crob.at p.78. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-maxdeesevgc-p78","maxdeesevgc","crob.at","https://crob.at/teams/vgc?page=78","2026-12-11",["Pikachu","Glimmora","Pelipper","Basculegion","Tatsugiri","Dondozo"]),
T33("crob-purevessel-p78","PureVessel","crob.at","https://crob.at/teams/vgc?page=78","2026-12-10",["Indeedee-F","Basculegion","Whimsicott","Sneasler","Gardevoir","Heatran"]),
T33("crob-koroko58-p78","Koroko58","crob.at","https://crob.at/teams/vgc?page=78","2026-12-05",["Heatran","Staraptor","Whimsicott","Basculegion","Rillaboom","Regidrago"]),
T33("crob-silverland-p78","Silverland","crob.at","https://crob.at/teams/vgc?page=78","2026-12-10",["Hawlucha","Indeedee-F","Snorlax","Incineroar","Sinistcha","Gardevoir"]),
T33("crob-aerodzee-p78","Aerodzee","crob.at","https://crob.at/teams/vgc?page=78","2026-12-02",["Whimsicott","Virizion","Dondozo","Tatsugiri","Ninetales-Alola","Froslass"]),
T33("crob-efebos-p78","Efebos","crob.at","https://crob.at/teams/vgc?page=78","2026-12-04",["Archaludon","Grimmsnarl","Pelipper","Swampert","Charizard","Venusaur"]),
T33("crob-exonarf-p78","Exonarf","crob.at","https://crob.at/teams/vgc?page=78","2026-12-17",["Porygon-Z","Raichu","Staraptor","Gholdengo","Garchomp","Kingambit"]),
T33("crob-aaroncito4-p78","Aaroncito_4","crob.at","https://crob.at/teams/vgc?page=78","2026-12-03",["Regidrago","Whimsicott","Milotic","Sneasler","Rillaboom","Raichu"]),
T33("crob-frytki-p78","Frytki","crob.at","https://crob.at/teams/vgc?page=78","2026-12-09",["Armarouge","Indeedee-F","Salamence","Primarina","Sneasler","Kingambit"]),
T33("crob-paparott-p78","PapaRott","crob.at","https://crob.at/teams/vgc?page=78","2026-12-11",["Heatran","Gardevoir","Indeedee-F","Whimsicott","Basculegion","Regidrago"]),
T33("crob-ninjacoox-p78","Ninjacoox","crob.at","https://crob.at/teams/vgc?page=78","2026-12-11",["Kingambit","Primarina","Arcanine-Hisui","Rillaboom","Raichu","Staraptor"]),
T33("crob-charmoffense-p78","Charmoffense","crob.at","https://crob.at/teams/vgc?page=78","2026-12-10",["Whimsicott","Metagross","Sneasler","Indeedee-F","Charizard","Regidrago"]),
T33("crob-blackflame-p78","BlackFlame","crob.at","https://crob.at/teams/vgc?page=78","2026-12-13",["Archaludon","Basculegion","Golisopod","Pelipper","Raichu","Sneasler"]),
T33("crob-scarybeppe-p78","Scarybeppe","crob.at","https://crob.at/teams/vgc?page=78","2026-12-02",["Raichu","Arcanine-Hisui","Flamigo","Latias","Rillaboom","Primarina"]),
T33("crob-stallcelth-p78","Stallcelth","crob.at","https://crob.at/teams/vgc?page=78","2026-12-17",["Floette-Eternal","Regieleki","Dragapult","Heatran","Rillaboom","Sneasler"]),
T33("crob-unclesam-p78","UncleSam","crob.at","https://crob.at/teams/vgc?page=78","2026-12-09",["Meganium","Basculegion","Heatran","Garchomp","Sneasler","Corviknight"]),
T33("crob-joethefenix-p78","joethefenix","crob.at","https://crob.at/teams/vgc?page=78","2026-12-07",["Latios","Annihilape","Raichu","Rillaboom","Ninetales-Alola","Heatran"])
);

/* Tanda 2026-12-18 BB: crob.at p.79. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-chickenc-p79","ChickenC","crob.at","https://crob.at/teams/vgc?page=79","2026-12-10",["Incineroar","Rillaboom","Primarina","Heatran","Raichu","Salamence"]),
T33("crob-pikazin2-p79","Pikazin2","crob.at","https://crob.at/teams/vgc?page=79","2026-12-14",["Regieleki","Heatran","Froslass","Aerodactyl","Rillaboom","Sneasler"]),
T33("crob-candyman82-p79","Candyman82","crob.at","https://crob.at/teams/vgc?page=79","2026-12-10",["Basculegion","Whimsicott","Gholdengo","Regidrago","Incineroar","Raichu"]),
T33("crob-makeitrain-p79","MakeItRain","crob.at","https://crob.at/teams/vgc?page=79","2026-12-02",["Heatran","Rillaboom","Gholdengo","Ninetales-Alola","Salamence","Terrakion"]),
T33("crob-nirvana-p79","NIRVANA","crob.at","https://crob.at/teams/vgc?page=79","2026-12-07",["Regieleki","Froslass","Rillaboom","Sneasler","Heatran","Salamence"]),
T33("crob-snakeart-p79","SnakeArt","crob.at","https://crob.at/teams/vgc?page=79","2026-12-12",["Sableye","Milotic","Venusaur","Registeel","Incineroar","Florges"]),
T33("crob-charizardgod-p79","CharizardGOD","crob.at","https://crob.at/teams/vgc?page=79","2026-12-17",["Metagross","Indeedee-F","Whimsicott","Regidrago","Sneasler","Charizard"]),
T33("crob-harodtheone-p79","HarodTheOne","crob.at","https://crob.at/teams/vgc?page=79","2026-12-03",["Heatran","Rillaboom","Ninetales-Alola","Basculegion","Regieleki","Latios"]),
T33("crob-darkvision-marc-p79","Darkvision_Marc","crob.at","https://crob.at/teams/vgc?page=79","2026-12-09",["Spiritomb","Mawile","Annihilape","Maushold","Farigiraf","Camerupt"]),
T33("crob-trev-p79","Trev","crob.at","https://crob.at/teams/vgc?page=79","2026-12-10",["Raichu","Heatran","Basculegion","Rillaboom","Ninetales-Alola","Latios"]),
T33("crob-capijulian-p79","CapiJulian","crob.at","https://crob.at/teams/vgc?page=79","2026-12-13",["Golisopod","Milotic","Rillaboom","Sneasler","Ninetales-Alola","Regidrago"]),
T33("crob-cactusmax-p79","Cactusmax","crob.at","https://crob.at/teams/vgc?page=79","2026-12-02",["Regidrago","Whimsicott","Gholdengo","Raichu","Terrakion","Farigiraf"]),
T33("crob-bokavgc-p79","Bokavgc","crob.at","https://crob.at/teams/vgc?page=79","2026-12-17",["Froslass","Regieleki","Heatran","Milotic","Rillaboom","Garchomp"]),
T33("crob-lanius-p79","Lanius","crob.at","https://crob.at/teams/vgc?page=79","2026-12-09",["Heatran","Regidrago","Rillaboom","Raichu","Staraptor","Primarina"]),
T33("crob-darius-milkmaker-p79","Darius_Milkmaker","crob.at","https://crob.at/teams/vgc?page=79","2026-12-11",["Raichu","Staraptor","Primarina","Rillaboom","Farigiraf","Heatran"]),
T33("crob-lordao-p79","Lordao","crob.at","https://crob.at/teams/vgc?page=79","2026-12-14",["Dragonite","Golisopod","Pelipper","Archaludon","Basculegion","Grimmsnarl"]),
T33("crob-cornwallace15-p79","cornwallace15","crob.at","https://crob.at/teams/vgc?page=79","2026-12-10",["Rillaboom","Indeedee-F","Slowbro","Golisopod","Venusaur","Charizard"])
);

/* Tanda 2026-12-18 BC: crob.at p.80. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-solemn-p80","solemn","crob.at","https://crob.at/teams/vgc?page=80","2026-12-02",["Floette-Eternal","Rillaboom","Incineroar","Raichu","Dragonite","Garchomp"]),
T33("crob-unovafan-p80","Unovafan","crob.at","https://crob.at/teams/vgc?page=80","2026-12-02",["Heatran","Ninetales-Alola","Greninja","Sableye","Rillaboom","Incineroar"]),
T33("crob-jeremiah-c-p80","Jeremiah C","crob.at","https://crob.at/teams/vgc?page=80","2026-12-04",["Terrakion","Rillaboom","Floette-Eternal","Regieleki","Latios","Heatran"]),
T33("crob-t-atr-kamaleao-p80","T-ATR | Kamaleão","crob.at","https://crob.at/teams/vgc?page=80","2026-12-07",["Raichu","Heatran","Glimmora","Dondozo","Tatsugiri","Annihilape"]),
T33("crob-jefepro376-p80","jefepro376","crob.at","https://crob.at/teams/vgc?page=80","2026-12-12",["Delphox","Regidrago","Gholdengo","Whimsicott","Rillaboom","Sneasler"]),
T33("crob-hydra123-p80","Hydra123","crob.at","https://crob.at/teams/vgc?page=80","2026-12-03",["Raichu","Rillaboom","Sneasler","Incineroar","Salamence","Sylveon"]),
T33("crob-stonestormvgc-p80","StoneStormVGC","crob.at","https://crob.at/teams/vgc?page=80","2026-12-09",["Latias","Staraptor","Cobalion","Rillaboom","Chandelure","Primarina"]),
T33("crob-antonitaly-p80","Antonitaly","crob.at","https://crob.at/teams/vgc?page=80","2026-12-05",["Rillaboom","Sneasler","Heatran","Dondozo","Tatsugiri","Spiritomb"]),
T33("crob-florens44-p80","Florens44","crob.at","https://crob.at/teams/vgc?page=80","2026-12-04",["Heatran","Latios","Rillaboom","Froslass","Raichu","Primarina"]),
T33("crob-nisanth-p80","Nisanth","crob.at","https://crob.at/teams/vgc?page=80","2026-12-09",["Terrakion","Whimsicott","Heatran","Gardevoir","Regidrago","Indeedee-F"]),
T33("crob-whiteroar-p80","WhiteRoar","crob.at","https://crob.at/teams/vgc?page=80","2026-12-11",["Froslass","Rillaboom","Primarina","Talonflame","Sneasler","Garchomp"]),
T33("crob-thechoiceoffreedom-p80","TheChoiceoffreedom","crob.at","https://crob.at/teams/vgc?page=80","2026-12-10",["Heatran","Ninetales-Alola","Rillaboom","Basculegion","Garchomp","Sneasler"]),
T33("crob-altkyle-p80","Altkyle","crob.at","https://crob.at/teams/vgc?page=80","2026-12-02",["Dragonite","Annihilape","Raichu","Gholdengo","Arcanine-Hisui","Rillaboom"]),
T33("crob-ziriux-p80","ZiriuX","crob.at","https://crob.at/teams/vgc?page=80","2026-12-04",["Floette-Eternal","Salamence","Heatran","Rillaboom","Sneasler","Incineroar"]),
T33("crob-argavieso25-p80","Argavieso25","crob.at","https://crob.at/teams/vgc?page=80","2026-12-12",["Heatran","Salamence","Primarina","Sneasler","Raichu","Rillaboom"])
);

/* Tanda 2026-12-18 BD: crob.at p.81. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-celli1904-p81","Celli1904","crob.at","https://crob.at/teams/vgc?page=81","2026-12-17",["Grimmsnarl","Staraptor","Garchomp","Raichu","Whimsicott","Scizor"]),
T33("crob-vitigoleiro-p81","Vitigoleiro","crob.at","https://crob.at/teams/vgc?page=81","2026-12-03",["Regieleki","Regidrago","Aerodactyl","Charizard","Sneasler","Farigiraf"]),
T33("crob-axol-p81","Axol","crob.at","https://crob.at/teams/vgc?page=81","2026-12-09",["Regidrago","Gholdengo","Charizard","Whimsicott","Sneasler","Kingambit"]),
T33("crob-noah-minder-p81","Noah Minder","crob.at","https://crob.at/teams/vgc?page=81","2026-12-11",["Heatran","Ninetales-Alola","Basculegion","Staraptor","Farigiraf","Regidrago"]),
T33("crob-monkeyt-p81","MonkeyT","crob.at","https://crob.at/teams/vgc?page=81","2026-12-11",["Charizard","Pelipper","Archaludon","Blastoise","Venusaur","Grimmsnarl"]),
T33("crob-wpgames-p81","WPGames","crob.at","https://crob.at/teams/vgc?page=81","2026-12-05",["Latias","Incineroar","Rillaboom","Metagross","Primarina","Heatran"]),
T33("crob-camnair-p81","Camnair .","crob.at","https://crob.at/teams/vgc?page=81","2026-12-02",["Tatsugiri","Incineroar","Sneasler","Whimsicott","Farigiraf","Kingambit"]),
T33("crob-tsubasanova-p81","TsubasaNova","crob.at","https://crob.at/teams/vgc?page=81","2026-12-09",["Froslass","Garchomp","Rillaboom","Primarina","Heatran","Regieleki"]),
T33("crob-enzostj221-p81","Enzostj221","crob.at","https://crob.at/teams/vgc?page=81","2026-12-11",["Froslass","Heatran","Rillaboom","Basculegion","Regieleki","Sneasler"]),
T33("crob-gwiyomi-p81","Gwiyomi","crob.at","https://crob.at/teams/vgc?page=81","2026-12-10",["Dragapult","Sneasler","Rillaboom","Tyranitar","Excadrill","Staraptor"]),
T33("crob-sinnoh-motte-p81","Sinnoh_Motte","crob.at","https://crob.at/teams/vgc?page=81","2026-12-10",["Garchomp","Primarina","Rillaboom","Heatran","Aerodactyl","Sneasler"]),
T33("crob-sinvGC-p81","SinVGC","crob.at","https://crob.at/teams/vgc?page=81","2026-12-02",["Regigigas","Starmie","Indeedee-F","Typhlosion-Hisui","Sneasler","Gardevoir"]),
T33("crob-arlecchinovgc-p81","ArlecchinoVGC","crob.at","https://crob.at/teams/vgc?page=81","2026-12-04",["Raichu","Froslass","Heatran","Primarina","Regidrago","Rillaboom"]),
T33("crob-davizzzz14-p81","DAVIZZZZ14","crob.at","https://crob.at/teams/vgc?page=81","2026-12-17",["Houndstone","Tyranitar","Staraptor","Scizor","Sinistcha","Primarina"]),
T33("crob-heisenbread-p81","Heisenbread","crob.at","https://crob.at/teams/vgc?page=81","2026-12-09",["Latias","Gliscor","Sinistcha","Registeel","Floette-Eternal","Incineroar"]),
T33("crob-jeremiah-colustrio-p81","Jeremiah Colustrio","crob.at","https://crob.at/teams/vgc?page=81","2026-12-11",["Primarina","Rillaboom","Heatran","Farigiraf","Kingambit","Dragapult"])
);

/* Tanda 2026-12-18 BE: crob.at p.82. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-sam776-p82","Sam776","crob.at","https://crob.at/teams/vgc?page=82","2026-12-05",["Whimsicott","Regidrago","Gholdengo","Sneasler","Rillaboom","Heatran"]),
T33("crob-bentors-p82","BentoRS","crob.at","https://crob.at/teams/vgc?page=82","2026-12-04",["Whimsicott","Staraptor","Regidrago","Gholdengo","Delphox","Indeedee-F"]),
T33("crob-muffingamer7568-p82","MuffinGamer7568","crob.at","https://crob.at/teams/vgc?page=82","2026-12-17",["Regirock","Froslass","Rillaboom","Incineroar","Latias","Gholdengo"]),
T33("crob-burd-vgc-p82","Burd_VGC","crob.at","https://crob.at/teams/vgc?page=82","2026-12-09",["Whimsicott","Regidrago","Gholdengo","Charizard","Sneasler","Basculegion"]),
T33("crob-tqb-p82","tqB","crob.at","https://crob.at/teams/vgc?page=82","2026-12-11",["Farigiraf","Garchomp","Kingambit","Gyarados","Meganium","Charizard"]),
T33("crob-shockblast-p82","Shockblast","crob.at","https://crob.at/teams/vgc?page=82","2026-12-10",["Scrafty","Rillaboom","Grimmsnarl","Garchomp","Froslass","Sneasler"]),
T33("crob-lediba-p82","Lediba","crob.at","https://crob.at/teams/vgc?page=82","2026-12-02",["Raichu","Whimsicott","Gholdengo","Regidrago","Rillaboom","Staraptor"]),
T33("crob-kingnoahc17-p82","KingNoahC17","crob.at","https://crob.at/teams/vgc?page=82","2026-12-04",["Heatran","Froslass","Milotic","Glimmora","Garchomp","Regieleki"]),
T33("crob-akash-vgc-p82","Akash VGC","crob.at","https://crob.at/teams/vgc?page=82","2026-12-12",["Tatsugiri","Kingambit","Incineroar","Sneasler","Gengar","Rillaboom"]),
T33("crob-analyst86-p82","Analyst_86","crob.at","https://crob.at/teams/vgc?page=82","2026-12-17",["Swampert","Pelipper","Flamigo","Indeedee-F","Sneasler","Overqwil"]),
T33("crob-naovi-p82","Naovi","crob.at","https://crob.at/teams/vgc?page=82","2026-12-03",["Indeedee-F","Regidrago","Sneasler","Whimsicott","Heatran","Floette-Eternal"]),
T33("crob-altkyle-p82","Altkyle","crob.at","https://crob.at/teams/vgc?page=82","2026-12-09",["Salamence","Sneasler","Raichu","Arcanine-Hisui","Kingambit","Rillaboom"]),
T33("crob-gyrah-vgc-p82","Gyrah Vgc","crob.at","https://crob.at/teams/vgc?page=82","2026-12-09",["Basculegion","Dragonite","Sylveon","Kingambit","Rillaboom","Glimmora"]),
T33("crob-jtd-p82","JTD","crob.at","https://crob.at/teams/vgc?page=82","2026-12-11",["Delphox","Dragapult","Whimsicott","Farigiraf","Kingambit","Terrakion"]),
T33("crob-afonso-trindade-p82","Afonso Trindade","crob.at","https://crob.at/teams/vgc?page=82","2026-12-05",["Rillaboom","Regidrago","Heatran","Whimsicott","Sneasler","Farigiraf"]),
T33("crob-sts-p82","sts","crob.at","https://crob.at/teams/vgc?page=82","2026-12-10",["Delphox","Primarina","Garchomp","Whimsicott","Indeedee","Incineroar"]),
T33("crob-electrictopi-p82","electrictopi","crob.at","https://crob.at/teams/vgc?page=82","2026-12-02",["Whimsicott","Regidrago","Glimmora","Indeedee-F","Charizard","Floette-Eternal"])
);

/* Tanda 2026-12-18 BF: crob.at p.83. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-parlusz-p83","ParlusZ","crob.at","https://crob.at/teams/vgc?page=83","2026-12-04",["Indeedee","Floette-Eternal","Latios","Medicham","Charizard","Snorlax"]),
T33("crob-danchunks7-p83","danchunks7","crob.at","https://crob.at/teams/vgc?page=83","2026-12-09",["Rillaboom","Salamence","Regieleki","Farigiraf","Heatran","Primarina"]),
T33("crob-oatmeal-p83","oatmeal","crob.at","https://crob.at/teams/vgc?page=83","2026-12-11",["Dondozo","Tatsugiri","Ninetales-Alola","Talonflame","Glimmora","Gholdengo"]),
T33("crob-parluszb-p83","ParlusZ","crob.at","https://crob.at/teams/vgc?page=83","2026-12-11",["Indeedee","Raichu","Regidrago","Regice","Salamence","Ninetales-Alola"]),
T33("crob-gabi-p83","Gabi","crob.at","https://crob.at/teams/vgc?page=83","2026-12-10",["Charizard","Rhyperior","Farigiraf","Heatran","Primarina","Sneasler"]),
T33("crob-lisa0315-p83","Lisa0315","crob.at","https://crob.at/teams/vgc?page=83","2026-12-13",["Dondozo","Tatsugiri","Rillaboom","Froslass","Sneasler","Kingambit"]),
T33("crob-vortex-bhai-p83","Vortex_bhai","crob.at","https://crob.at/teams/vgc?page=83","2026-12-12",["Regidrago","Staraptor","Incineroar","Whimsicott","Zoroark-Hisui","Gholdengo"]),
T33("crob-pedrodinhani-p83","pedrodinhani","crob.at","https://crob.at/teams/vgc?page=83","2026-12-03",["Terrakion","Charizard","Salamence","Rillaboom","Regieleki","Farigiraf"]),
T33("crob-blackyu-p83","BlackYu","crob.at","https://crob.at/teams/vgc?page=83","2026-12-09",["Heatran","Primarina","Farigiraf","Raichu","Rillaboom","Flamigo"]),
T33("crob-dr-t-p83","Dr_T","crob.at","https://crob.at/teams/vgc?page=83","2026-12-11",["Regieleki","Froslass","Rillaboom","Latias","Heatran","Sneasler"]),
T33("crob-skyl1ne-p83","SkyL1ne","crob.at","https://crob.at/teams/vgc?page=83","2026-12-14",["Sneasler","Sylveon","Venusaur","Indeedee-F","Regidrago","Charizard"]),
T33("crob-unknowntrainer-p83","UnknownTrainer","crob.at","https://crob.at/teams/vgc?page=83","2026-12-05",["Rillaboom","Heatran","Regieleki","Primarina","Froslass","Garchomp"]),
T33("crob-lartizan-p83","Lartizan","crob.at","https://crob.at/teams/vgc?page=83","2026-12-10",["Charizard","Heatran","Incineroar","Venusaur","Farigiraf","Annihilape"]),
T33("crob-nyu-lai-p83","NYU LAI","crob.at","https://crob.at/teams/vgc?page=83","2026-12-02",["Floette-Eternal","Incineroar","Heatran","Garchomp","Basculegion","Rillaboom"]),
T33("crob-murillooo-p83","MuRiLlOoO","crob.at","https://crob.at/teams/vgc?page=83","2026-12-17",["Floette-Eternal","Salamence","Incineroar","Rillaboom","Basculegion","Sneasler"]),
T33("crob-sasa96-p83","Sasa96","crob.at","https://crob.at/teams/vgc?page=83","2026-12-03",["Heatran","Rillaboom","Sneasler","Basculegion","Raichu","Froslass"]),
T33("crob-funny-v-p83","Funny V","crob.at","https://crob.at/teams/vgc?page=83","2026-12-11",["Charizard","Metagross","Toxapex","Venusaur","Garchomp","Sneasler"])
);

/* Tanda 2026-12-18 BG: crob.at p.84. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-inathehumble-p84","Inathehumble","crob.at","https://crob.at/teams/vgc?page=84","2026-12-11",["Tyranitar","Excadrill","Gholdengo","Milotic","Sinistcha","Staraptor"]),
T33("crob-ilrepe-p84","IlRepe","crob.at","https://crob.at/teams/vgc?page=84","2026-12-10",["Froslass","Garchomp","Rillaboom","Sneasler","Regieleki","Heatran"]),
T33("crob-nellvvex-p84","Nellvvex","crob.at","https://crob.at/teams/vgc?page=84","2026-12-13",["Incineroar","Gengar","Rillaboom","Primarina","Sneasler","Raichu"]),
T33("crob-dubiousbulb1033-p84","DubiousBulb1033","crob.at","https://crob.at/teams/vgc?page=84","2026-12-02",["Heatran","Sneasler","Rillaboom","Floette-Eternal","Salamence","Basculegion"]),
T33("crob-harukosakura-p84","HarukoSakura","crob.at","https://crob.at/teams/vgc?page=84","2026-12-17",["Rillaboom","Heatran","Latios","Raichu","Annihilape","Ninetales-Alola"]),
T33("crob-sts-p84","sts","crob.at","https://crob.at/teams/vgc?page=84","2026-12-03",["Metagross","Ninetales-Alola","Indeedee-F","Primarina","Garchomp","Armarouge"]),
T33("crob-tristran-p84","TrisTran","crob.at","https://crob.at/teams/vgc?page=84","2026-12-11",["Dondozo","Raichu","Tatsugiri","Glimmora","Sneasler","Dragapult"]),
T33("crob-huntervgc2326-p84","HunterVGC2326","crob.at","https://crob.at/teams/vgc?page=84","2026-12-07",["Regidrago","Charizard","Whimsicott","Sneasler","Rillaboom","Kingambit"]),
T33("crob-moonlightshurikenvt-p84","Moonlightshurikenvt |","crob.at","https://crob.at/teams/vgc?page=84","2026-12-10",["Cobalion","Rillaboom","Heatran","Ninetales-Alola","Gengar","Latias"]),
T33("crob-emanuele12340-p84","emanuele12340","crob.at","https://crob.at/teams/vgc?page=84","2026-12-05",["Incineroar","Rillaboom","Regieleki","Sneasler","Garchomp","Floette-Eternal"]),
T33("crob-yuma0o-p84","Yuma0O","crob.at","https://crob.at/teams/vgc?page=84","2026-12-10",["Raichu","Primarina","Rillaboom","Staraptor","Farigiraf","Heatran"]),
T33("crob-whcamp3-p84","Whcamp3","crob.at","https://crob.at/teams/vgc?page=84","2026-12-04",["Latias","Kingambit","Glimmora","Rillaboom","Primarina","Charizard"]),
T33("crob-juoni-p84","Juoni","crob.at","https://crob.at/teams/vgc?page=84","2026-12-07",["Cobalion","Meowscarada","Whimsicott","Primarina","Chandelure","Indeedee-F"]),
T33("crob-fizz-pescador-p84","Fizz_Pescador","crob.at","https://crob.at/teams/vgc?page=84","2026-12-12",["Regidrago","Decidueye-Hisui","Delphox","Audino","Indeedee","Latios"]),
T33("crob-tigerozi11-p84","tigerozi11","crob.at","https://crob.at/teams/vgc?page=84","2026-12-17",["Floette-Eternal","Garchomp","Incineroar","Rillaboom","Basculegion","Sneasler"]),
T33("crob-e1diablo-p84","E1Diablo","crob.at","https://crob.at/teams/vgc?page=84","2026-12-03",["Chesnaught","Rillaboom","Pelipper","Basculegion","Kingambit","Heatran"]),
T33("crob-yoyoh19-p84","Yoyoh19","crob.at","https://crob.at/teams/vgc?page=84","2026-12-09",["Dragapult","Glimmora","Staraptor","Rillaboom","Volcarona","Sylveon"])
);

/* Tanda 2026-12-18 BH: crob.at p.85. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-coleamity-p85","ColeAmity","crob.at","https://crob.at/teams/vgc?page=85","2026-12-13",["Froslass","Heatran","Staraptor","Whimsicott","Garchomp","Sneasler"]),
T33("crob-leodoarrocha-p85","leodoarrocha","crob.at","https://crob.at/teams/vgc?page=85","2026-12-05",["Rillaboom","Tyranitar","Latios","Excadrill","Heatran","Milotic"]),
T33("crob-suminvgc-p85","SuminVGC","crob.at","https://crob.at/teams/vgc?page=85","2026-12-02",["Regidrago","Registeel","Whimsicott","Audino","Maushold","Heatran"]),
T33("crob-eschool-p85","eSchool","crob.at","https://crob.at/teams/vgc?page=85","2026-12-17",["Tyranitar","Salamence","Indeedee-F","Sneasler","Heatran","Basculegion"]),
T33("crob-gotou-p85","Gotou","crob.at","https://crob.at/teams/vgc?page=85","2026-12-09",["Floette-Eternal","Sinistcha","Sneasler","Heatran","Kingambit","Glimmora"]),
T33("crob-volitivegoblin-p85","VolitiveGoblin","crob.at","https://crob.at/teams/vgc?page=85","2026-12-11",["Latias","Heatran","Greninja","Rillaboom","Ninetales-Alola","Sneasler"]),
T33("crob-blck-p85","Blck","crob.at","https://crob.at/teams/vgc?page=85","2026-12-10",["Garchomp","Sylveon","Rillaboom","Overqwil","Lucario","Rotom-Wash"]),
T33("crob-t-atr-kiepert-p85","T-ATR kiepert","crob.at","https://crob.at/teams/vgc?page=85","2026-12-14",["Rillaboom","Heatran","Primarina","Farigiraf","Salamence","Sneasler"]),
T33("crob-ragnarhans-p85","Ragnarhans","crob.at","https://crob.at/teams/vgc?page=85","2026-12-10",["Bellibolt","Pincurchin","Pelipper","Raichu-Alola","Swampert","Excadrill"]),
T33("crob-suruga-p85","Suruga","crob.at","https://crob.at/teams/vgc?page=85","2026-12-02",["Archaludon","Grimmsnarl","Venusaur","Charizard","Latios","Pelipper"]),
T33("crob-oghren2-p85","Oghren2","crob.at","https://crob.at/teams/vgc?page=85","2026-12-02",["Tatsugiri","Pelipper","Archaludon","Sneasler","Rillaboom","Basculegion"]),
T33("crob-themainmon-p85","TheMainMon","crob.at","https://crob.at/teams/vgc?page=85","2026-12-04",["Froslass","Heatran","Rotom-Frost","Primarina","Rillaboom","Latias"]),
T33("crob-fefeco-p85","fefeco","crob.at","https://crob.at/teams/vgc?page=85","2026-12-07",["Floette-Eternal","Golisopod","Regieleki","Milotic","Dragonite","Incineroar"]),
T33("crob-ancient95-p85","Ancient95","crob.at","https://crob.at/teams/vgc?page=85","2026-12-12",["Froslass","Regieleki","Rillaboom","Farigiraf","Camerupt","Primarina"]),
T33("crob-kbz33-p85","kbz33","crob.at","https://crob.at/teams/vgc?page=85","2026-12-17",["Volcarona","Whimsicott","Rillaboom","Milotic","Delphox","Staraptor"]),
T33("crob-walaye-p85","walaye","crob.at","https://crob.at/teams/vgc?page=85","2026-12-03",["Regice","Froslass","Heatran","Latias","Rillaboom","Sneasler"]),
T33("crob-toadsage27-p85","ToadSage27","crob.at","https://crob.at/teams/vgc?page=85","2026-12-11",["Regidrago","Latias","Zoroark","Greninja","Talonflame","Gholdengo"])
);

/* Tanda 2026-12-18 BI: crob.at p.86. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-fizzy14-p86","Fizzy14","crob.at","https://crob.at/teams/vgc?page=86","2026-12-05",["Latios","Annihilape","Raichu","Rillaboom","Abomasnow","Heatran"]),
T33("crob-kaze147-p86","Kaze147","crob.at","https://crob.at/teams/vgc?page=86","2026-12-02",["Heatran","Froslass","Rillaboom","Regidrago","Regieleki","Milotic"]),
T33("crob-zain06-p86","Zain06","crob.at","https://crob.at/teams/vgc?page=86","2026-12-04",["Tatsugiri","Rillaboom","Floette-Eternal","Sneasler","Latias","Kingambit"]),
T33("crob-tfz-cutiepon-p86","TFZ Cutiepon","crob.at","https://crob.at/teams/vgc?page=86","2026-12-09",["Salamence","Tyranitar","Excadrill","Heatran","Milotic","Pawmot"]),
T33("crob-byfrost1-p86","Byfrost1","crob.at","https://crob.at/teams/vgc?page=86","2026-12-11",["Basculegion","Salamence","Regieleki","Rillaboom","Zangoose","Heatran"]),
T33("crob-refanner-p86","Refanner","crob.at","https://crob.at/teams/vgc?page=86","2026-12-10",["Metagross","Indeedee-F","Sneasler","Regieleki","Whimsicott","Regidrago"]),
T33("crob-cobrafrost-p86","CobraFrost","crob.at","https://crob.at/teams/vgc?page=86","2026-12-02",["Heatran","Floette-Eternal","Rillaboom","Tatsugiri","Latios","Sneasler"]),
T33("crob-kb-bush-p86","KB BUSH","crob.at","https://crob.at/teams/vgc?page=86","2026-12-02",["Incineroar","Regidrago","Farigiraf","Indeedee-F","Camerupt","Gardevoir"]),
T33("crob-vinnamon-p86","Vinnamon","crob.at","https://crob.at/teams/vgc?page=86","2026-12-04",["Farigiraf","Rillaboom","Camerupt","Primarina","Regidrago","Sneasler"]),
T33("crob-zoro-sola-p86","Zoro_Sola","crob.at","https://crob.at/teams/vgc?page=86","2026-12-12",["Torkoal","Crabominable","Farigiraf","Kingambit","Beedrill","Sylveon"]),
T33("crob-koroko58-p86","Koroko58","crob.at","https://crob.at/teams/vgc?page=86","2026-12-17",["Heatran","Rillaboom","Flamigo","Dragapult","Primarina","Regieleki"]),
T33("crob-ilmuga-p86","IlMuga","crob.at","https://crob.at/teams/vgc?page=86","2026-12-03",["Grafaiai","Dondozo","Tatsugiri","Regigigas","Raichu","Indeedee-F"]),
T33("crob-midomidori-p86","MidoMidori","crob.at","https://crob.at/teams/vgc?page=86","2026-12-09",["Meganium","Grimmsnarl","Pelipper","Archaludon","Basculegion","Garchomp"]),
T33("crob-marowakky-p86","Marowakky","crob.at","https://crob.at/teams/vgc?page=86","2026-12-11",["Regigigas","Starmie","Heatran","Regidrago","Rillaboom","Sneasler"]),
T33("crob-pingulado-p86","Pingualdo","crob.at","https://crob.at/teams/vgc?page=86","2026-12-05",["Latias","Persian-Alola","Tyranitar","Whimsicott","Terrakion","Houndstone"]),
T33("crob-spindaa-p86","Spindaa","crob.at","https://crob.at/teams/vgc?page=86","2026-12-02",["Whimsicott","Tsareena","Typhlosion-Hisui","Salamence","Kingambit","Terrakion"]),
T33("crob-cobson-p86","Cobson","crob.at","https://crob.at/teams/vgc?page=86","2026-12-09",["Sneasler","Weavile","Talonflame","Regidrago","Tsareena","Empoleon"]),
T33("crob-sylvawoolf-p86","sylvawoolf","crob.at","https://crob.at/teams/vgc?page=86","2026-12-11",["Latias","Heatran","Rillaboom","Basculegion","Sneasler","Floette-Eternal"]),
T33("crob-andres-s-p86","Andrés S","crob.at","https://crob.at/teams/vgc?page=86","2026-12-10",["Camerupt","Staraptor","Rillaboom","Regieleki","Farigiraf","Primarina"]),
T33("crob-euan-legg-p86","Euan Legg","crob.at","https://crob.at/teams/vgc?page=86","2026-12-02",["Gengar","Gardevoir","Indeedee-F","Sneasler","Arcanine-Hisui","Regice"])
);
(function(){var vistos={};EQUIPOS.forEach(function(e){e.id=e.id.toLowerCase().replace(/[^a-z0-9-]/g,"-");if(vistos[e.id]){var n=2;while(vistos[e.id+"-"+n])n++;e.id=e.id+"-"+n;}vistos[e.id]=1;});})();

/* Tanda 2026-12-18 BJ: crob.at p.87. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-branden-oneill-p87","Branden O'Neill","crob.at","https://crob.at/teams/vgc?page=87","2026-12-07",["Regidrago","Whimsicott","Rillaboom","Sneasler","Charizard","Heatran"]),
T33("crob-ryoshino-p87","ryoshino","crob.at","https://crob.at/teams/vgc?page=87","2026-12-14",["Whimsicott","Dondozo","Tatsugiri","Regidrago","Gholdengo","Charizard"]),
T33("crob-fearcobra55-p87","Fearcobra55","crob.at","https://crob.at/teams/vgc?page=87","2026-12-05",["Registeel","Farigiraf","Raichu","Incineroar","Primarina","Ceruledge"]),
T33("crob-nanamixd-p87","nanamixd","crob.at","https://crob.at/teams/vgc?page=87","2026-12-10",["Incineroar","Charizard","Whimsicott","Basculegion","Sneasler","Regidrago"]),
T33("crob-chomuske-p87","Chomuske","crob.at","https://crob.at/teams/vgc?page=87","2026-12-13",["Sneasler","Rillaboom","Ditto","Sylveon","Kingambit","Garchomp"]),
T33("crob-rhinothunderhlv-p87","RhinoThunderHLV","crob.at","https://crob.at/teams/vgc?page=87","2026-12-07",["Mamoswine","Basculegion","Whimsicott","Salamence","Raichu","Rillaboom"]),
T33("crob-flipper-p87","Flipper","crob.at","https://crob.at/teams/vgc?page=87","2026-12-12",["Raichu","Salamence","Heatran","Sylveon","Conkeldurr","Farigiraf"]),
T33("crob-mrkiranvgc-p87","MrKiranVGC","crob.at","https://crob.at/teams/vgc?page=87","2026-12-11",["Volcarona","Kingambit","Rillaboom","Dragonite","Incineroar","Floette-Eternal"]),
T33("crob-figansg-p87","FiganSG","crob.at","https://crob.at/teams/vgc?page=87","2026-12-07",["Raichu","Primarina","Staraptor","Gholdengo","Arcanine-Hisui","Rillaboom"]),
T33("crob-dansan-p87","Dansan","crob.at","https://crob.at/teams/vgc?page=87","2026-12-05",["Zangoose","Rillaboom","Raichu","Heatran","Floette-Eternal","Basculegion"]),
T33("crob-nielsvgc-p87","NielsVGC","crob.at","https://crob.at/teams/vgc?page=87","2026-12-04",["Staraptor","Whimsicott","Incineroar","Regidrago","Gholdengo","Raichu"]),
T33("crob-dialghite-p87","dialghite","crob.at","https://crob.at/teams/vgc?page=87","2026-12-05",["Basculegion","Froslass","Sylveon","Rillaboom","Heatran","Garchomp"]),
T33("crob-branden-oneillb-p87","Branden O'Neill","crob.at","https://crob.at/teams/vgc?page=87","2026-12-13",["Incineroar","Regidrago","Dondozo","Tatsugiri","Gengar","Whimsicott"]),
T33("crob-gtf06-p87","GTF06","crob.at","https://crob.at/teams/vgc?page=87","2026-12-07",["Gholdengo","Basculegion","Incineroar","Raichu","Regidrago","Whimsicott"]),
T33("crob-poisonpetalz-p87","PoisonPetalz","crob.at","https://crob.at/teams/vgc?page=87","2026-12-12",["Regidrago","Metagross","Whimsicott","Indeedee-F","Charizard","Sneasler"]),
T33("crob-redvelvetash-p87","RedVelvetAsh","crob.at","https://crob.at/teams/vgc?page=87","2026-12-11",["Golisopod","Ninetales-Alola","Torkoal","Rillaboom","Farigiraf","Camerupt"]),
T33("crob-ba-algea-p87","Ba_algea","crob.at","https://crob.at/teams/vgc?page=87","2026-12-04",["Froslass","Tyranitar","Regidrago","Gholdengo","Zangoose","Whimsicott"]),
T33("crob-t-atr-paper-head-p87","T-ATR | Paper Head","crob.at","https://crob.at/teams/vgc?page=87","2026-12-07",["Raichu","Tatsugiri","Dondozo","Gholdengo","Whimsicott","Rillaboom"])
);

/* Tanda 2026-12-18 BK: crob.at p.88. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-ljeezy-p88","LJeezy","crob.at","https://crob.at/teams/vgc?page=88","2026-12-04",["Sceptile","Cinderace","Sneasler","Jolteon","Gardevoir","Indeedee-F"]),
T33("crob-johnigor69-p88","JohnIgor69","crob.at","https://crob.at/teams/vgc?page=88","2026-12-07",["Kingambit","Arcanine-Hisui","Latios","Basculegion","Registeel","Rillaboom"]),
T33("crob-stormy3247-p88","stormy3247","crob.at","https://crob.at/teams/vgc?page=88","2026-12-12",["Froslass","Charizard","Whimsicott","Garchomp","Kingambit","Sneasler"]),
T33("crob-kaige-p88","Kaige","crob.at","https://crob.at/teams/vgc?page=88","2026-12-11",["Latias","Basculegion","Lycanroc-Dusk","Kingambit","Sneasler","Meganium"]),
T33("crob-jadeliberte-p88","JadeLiberte","crob.at","https://crob.at/teams/vgc?page=88","2026-12-07",["Raichu","Froslass","Heatran","Regidrago","Whimsicott","Basculegion"]),
T33("crob-aggoat-p88","AGGOAT","crob.at","https://crob.at/teams/vgc?page=88","2026-12-14",["Dragonite","Kingambit","Basculegion","Rillaboom","Glimmora","Whimsicott"]),
T33("crob-sango24-p88","Sango_24","crob.at","https://crob.at/teams/vgc?page=88","2026-12-05",["Heatran","Floette-Eternal","Farigiraf","Garchomp","Rillaboom","Whimsicott"]),
T33("crob-itzricc-p88","itzricc","crob.at","https://crob.at/teams/vgc?page=88","2026-12-04",["Raichu","Staraptor","Regieleki","Primarina","Gholdengo","Garchomp"]),
T33("crob-dudupeniche-p88","Dudupeniche","crob.at","https://crob.at/teams/vgc?page=88","2026-12-07",["Dondozo","Tatsugiri","Gardevoir","Torkoal","Indeedee-F","Kingambit"]),
T33("crob-brian-p88","Brian","crob.at","https://crob.at/teams/vgc?page=88","2026-12-13",["Charizard","Venusaur","Grimmsnarl","Politoed","Archaludon","Dragapult"]),
T33("crob-blaizhe-p88","Blaizhe","crob.at","https://crob.at/teams/vgc?page=88","2026-12-04",["Typhlosion-Hisui","Floette-Eternal","Farigiraf","Whimsicott","Metagross","Regidrago"]),
T33("crob-us-p88","US","crob.at","https://crob.at/teams/vgc?page=88","2026-12-12",["Raichu","Heatran","Greninja","Rillaboom","Sneasler","Regidrago"]),
T33("crob-doubleaa-p88","DoubleAA","crob.at","https://crob.at/teams/vgc?page=88","2026-12-07",["Whimsicott","Maushold","Latios","Zangoose","Dondozo","Tatsugiri"]),
T33("crob-vascoanime-p88","VascoAnime","crob.at","https://crob.at/teams/vgc?page=88","2026-12-14",["Regidrago","Primarina","Tsareena","Whimsicott","Glimmora","Typhlosion-Hisui"]),
T33("crob-sammyyyyy-p88","Sammyyyyy","crob.at","https://crob.at/teams/vgc?page=88","2026-12-05",["Whimsicott","Heatran","Indeedee-F","Rillaboom","Floette-Eternal","Staraptor"]),
T33("crob-celli1904-p88","Celli1904","crob.at","https://crob.at/teams/vgc?page=88","2026-12-04",["Rillaboom","Primarina","Heatran","Farigiraf","Staraptor","Regidrago"]),
T33("crob-mania99-p88","Mania99","crob.at","https://crob.at/teams/vgc?page=88","2026-12-07",["Froslass","Heatran","Sneasler","Rillaboom","Basculegion","Regieleki"])
);

/* Tanda 2026-12-18 BL: crob.at p.89. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-mark0719-p89","mark0719","crob.at","https://crob.at/teams/vgc?page=89","2026-12-13",["Froslass","Regieleki","Garchomp","Rillaboom","Primarina","Heatran"]),
T33("crob-rhinothunderhlv-p89","RhinoThunderHLV","crob.at","https://crob.at/teams/vgc?page=89","2026-12-04",["Regigigas","Indeedee-F","Glimmora","Heatran","Basculegion","Whimsicott"]),
T33("crob-insanespider-p89","INSANESPIDER","crob.at","https://crob.at/teams/vgc?page=89","2026-12-12",["Garchomp","Meganium","Grimmsnarl","Pelipper","Archaludon","Basculegion"]),
T33("crob-lemnmelncookie-p89","LemnMelnCookie","crob.at","https://crob.at/teams/vgc?page=89","2026-12-07",["Feraligatr","Ninetales-Alola","Indeedee-F","Latias","Armarouge","Meganium"]),
T33("crob-merolero-p89","merolero","crob.at","https://crob.at/teams/vgc?page=89","2026-12-14",["Raichu","Staraptor","Rillaboom","Basculegion","Heatran","Ninetales-Alola"]),
T33("crob-alkai-p89","Alkai","crob.at","https://crob.at/teams/vgc?page=89","2026-12-05",["Floette-Eternal","Incineroar","Rillaboom","Garchomp","Basculegion","Volcarona"]),
T33("crob-tora17-p89","Tora_17","crob.at","https://crob.at/teams/vgc?page=89","2026-12-11",["Froslass","Mamoswine","Whimsicott","Incineroar","Sneasler","Garchomp"]),
T33("crob-luna-grace-p89","Luna Grace","crob.at","https://crob.at/teams/vgc?page=89","2026-12-13",["Cobalion","Rillaboom","Heatran","Primarina","Gengar","Latias"]),
T33("crob-liadtz-p89","liadtz","crob.at","https://crob.at/teams/vgc?page=89","2026-12-12",["Annihilape","Heatran","Ninetales-Alola","Whimsicott","Volcarona","Regidrago"]),
T33("crob-moodyofthings-p89","MoodyOfThings","crob.at","https://crob.at/teams/vgc?page=89","2026-12-07",["Dragapult","Whimsicott","Gholdengo","Staraptor","Heatran","Milotic"]),
T33("crob-moreiraxyz07-p89","Moreiraxyz07","crob.at","https://crob.at/teams/vgc?page=89","2026-12-14",["Whimsicott","Regidrago","Gholdengo","Rillaboom","Sneasler","Charizard"]),
T33("crob-danielacorn-p89","DanielAcorn","crob.at","https://crob.at/teams/vgc?page=89","2026-12-05",["Heatran","Sinistcha","Kingambit","Rillaboom","Incineroar","Raichu"]),
T33("crob-t-atr-eden-soul-p89","T-ATR | Eden-Soul","crob.at","https://crob.at/teams/vgc?page=89","2026-12-07",["Heatran","Hydreigon","Rillaboom","Gyarados","Floette-Eternal","Farigiraf"]),
T33("crob-gayangos2001-p89","Gayangos2001","crob.at","https://crob.at/teams/vgc?page=89","2026-12-12",["Heatran","Sneasler","Rillaboom","Froslass","Primarina","Glimmora"]),
T33("crob-zimt-schnegge-p89","Zimt Schnegge","crob.at","https://crob.at/teams/vgc?page=89","2026-12-11",["Raichu","Heatran","Basculegion","Rillaboom","Ninetales-Alola","Garchomp"]),
T33("crob-glonkus-p89","Glonkus","crob.at","https://crob.at/teams/vgc?page=89","2026-12-04",["Heatran","Excadrill","Tyranitar","Salamence","Rillaboom","Milotic"]),
T33("crob-mialm-p89","Mialm","crob.at","https://crob.at/teams/vgc?page=89","2026-12-12",["Ninetales-Alola","Registeel","Latias","Greninja","Raichu","Heatran"])
);

/* Tanda 2026-12-18 BM: crob.at p.90. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-timbucket-p90","timbucket","crob.at","https://crob.at/teams/vgc?page=90","2026-12-07",["Terrakion","Whimsicott","Incineroar","Raichu","Toxapex","Froslass"]),
T33("crob-jgs-p90","JGS","crob.at","https://crob.at/teams/vgc?page=90","2026-12-14",["Charizard","Metagross","Whimsicott","Sneasler","Primarina","Regidrago"]),
T33("crob-mariosr-p90","Mariosr","crob.at","https://crob.at/teams/vgc?page=90","2026-12-05",["Latios","Heatran","Rillaboom","Floette-Eternal","Farigiraf","Aerodactyl"]),
T33("crob-foxgive20-p90","FoxGive20","crob.at","https://crob.at/teams/vgc?page=90","2026-12-07",["Volcarona","Palafin","Latios","Mawile","Rillaboom","Farigiraf"]),
T33("crob-alecs912-p90","Alecs912","crob.at","https://crob.at/teams/vgc?page=90","2026-12-12",["Regidrago","Whimsicott","Sneasler","Charizard","Kingambit","Rillaboom"]),
T33("crob-mrosek-p90","MrOsek","crob.at","https://crob.at/teams/vgc?page=90","2026-12-11",["Rillaboom","Dragonite","Blastoise","Raichu","Kingambit","Farigiraf"]),
T33("crob-gelskii-p90","Gelskii","crob.at","https://crob.at/teams/vgc?page=90","2026-12-07",["Heatran","Garchomp","Rillaboom","Basculegion","Ninetales-Alola","Raichu"]),
T33("crob-tonithebest-p90","ToniTheBest","crob.at","https://crob.at/teams/vgc?page=90","2026-12-04",["Basculegion","Charizard","Floette-Eternal","Whimsicott","Kingambit","Garchomp"]),
T33("crob-lorien-p90","Lorien","crob.at","https://crob.at/teams/vgc?page=90","2026-12-12",["Dragapult","Camerupt","Rillaboom","Sneasler","Regieleki","Farigiraf"]),
T33("crob-sts-p90","sts","crob.at","https://crob.at/teams/vgc?page=90","2026-12-05",["Ninetales-Alola","Rillaboom","Primarina","Staraptor","Heatran","Metagross"]),
T33("crob-duckoooo-p90","Duckoooo","crob.at","https://crob.at/teams/vgc?page=90","2026-12-13",["Raichu","Glimmora","Cobalion","Tatsugiri-Stretchy","Dondozo","Sylveon"]),
T33("crob-alistarvgc-p90","AlistarVGC","crob.at","https://crob.at/teams/vgc?page=90","2026-12-07",["Heatran","Tatsugiri","Dondozo","Regigigas","Terrakion","Whimsicott"]),
T33("crob-pmattfrmgen5-p90","PMATTFRMGEN5","crob.at","https://crob.at/teams/vgc?page=90","2026-12-12",["Regidrago","Indeedee-F","Armarouge","Gardevoir","Sneasler","Whimsicott"]),
T33("crob-girthxburger-p90","girthxburger","crob.at","https://crob.at/teams/vgc?page=90","2026-12-11",["Pelipper","Venusaur","Archaludon","Charizard","Swampert","Grimmsnarl"]),
T33("crob-gus0z-p90","Gus_0Z","crob.at","https://crob.at/teams/vgc?page=90","2026-12-14",["Archaludon","Pelipper","Salamence","Grimmsnarl","Basculegion","Meganium"]),
T33("crob-arnavvgc-p90","ArnavVgc","crob.at","https://crob.at/teams/vgc?page=90","2026-12-05",["Raichu","Ceruledge","Greninja","Garchomp","Scizor","Whimsicott"]),
T33("crob-sayatuga-p90","T-ATR| Sayatuga","crob.at","https://crob.at/teams/vgc?page=90","2026-12-07",["Primarina","Rillaboom","Heatran","Sneasler","Latias","Registeel"]),
T33("crob-daniele-d-p90","Daniele D","crob.at","https://crob.at/teams/vgc?page=90","2026-12-05",["Regieleki","Froslass","Heatran","Rillaboom","Regidrago","Sneasler"])
);

/* Tanda 2026-12-18 BN: crob.at p.91. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-bijo-p91","Bijo","crob.at","https://crob.at/teams/vgc?page=91","2026-12-13",["Charizard","Sneasler","Froslass","Rillaboom","Whimsicott","Garchomp"]),
T33("crob-silverland-p91","Silverland","crob.at","https://crob.at/teams/vgc?page=91","2026-12-04",["Hawlucha","Indeedee-F","Snorlax","Metagross","Sinistcha","Hatterene"]),
T33("crob-rr12rr12-p91","rr12rr12","crob.at","https://crob.at/teams/vgc?page=91","2026-12-07",["Pelipper","Swampert","Archaludon","Tsareena","Heatran","Regieleki"]),
T33("crob-silvermac-p91","SilverMac","crob.at","https://crob.at/teams/vgc?page=91","2026-12-12",["Regidrago","Incineroar","Rillaboom","Gengar","Primarina","Whimsicott"]),
T33("crob-elwero-p91","elwero","crob.at","https://crob.at/teams/vgc?page=91","2026-12-07",["Regidrago","Whimsicott","Sneasler","Metagross","Indeedee-F","Basculegion-F"]),
T33("crob-grentar-p91","Grentar","crob.at","https://crob.at/teams/vgc?page=91","2026-12-05",["Tyranitar","Excadrill","Indeedee","Corviknight","Garchomp","Sneasler"]),
T33("crob-astrocatvgc-p91","AstroCatVGC","crob.at","https://crob.at/teams/vgc?page=91","2026-12-04",["Whimsicott","Annihilape","Charizard","Terrakion","Metagross","Regidrago"]),
T33("crob-rinaldileo-p91","rinaldileo","crob.at","https://crob.at/teams/vgc?page=91","2026-12-07",["Floette-Eternal","Incineroar","Rillaboom","Regieleki","Garchomp","Basculegion"]),
T33("crob-fefeco-p91","fefeco","crob.at","https://crob.at/teams/vgc?page=91","2026-12-11",["Raichu","Froslass","Rillaboom","Heatran","Primarina","Sneasler"]),
T33("crob-zebanded-p91","ZeBanded","crob.at","https://crob.at/teams/vgc?page=91","2026-12-13",["Froslass","Regieleki","Kingambit","Tsareena","Tatsugiri","Sneasler"]),
T33("crob-tigerozi11-p91","tigerozi11","crob.at","https://crob.at/teams/vgc?page=91","2026-12-04",["Farigiraf","Primarina","Incineroar","Rillaboom","Camerupt","Raichu"]),
T33("crob-mcschwifty-p91","McSchwifty","crob.at","https://crob.at/teams/vgc?page=91","2026-12-11",["Heatran","Dragapult","Rillaboom","Staraptor","Primarina","Raichu"]),
T33("crob-toadsage27-p91","ToadSage27","crob.at","https://crob.at/teams/vgc?page=91","2026-12-07",["Dragonite","Dondozo","Tatsugiri","Sneasler","Incineroar","Toxapex"]),
T33("crob-vinifil34-p91","ViniFil34","crob.at","https://crob.at/teams/vgc?page=91","2026-12-14",["Charizard","Metagross","Regidrago","Sneasler","Whimsicott","Indeedee-F"]),
T33("crob-gab1115-p91","Gab1115","crob.at","https://crob.at/teams/vgc?page=91","2026-12-05",["Regidrago","Whimsicott","Staraptor","Incineroar","Gholdengo","Raichu"]),
T33("crob-koroko58-p91","Koroko58","crob.at","https://crob.at/teams/vgc?page=91","2026-12-04",["Heatran","Terrakion","Whimsicott","Gholdengo","Rillaboom","Latios"]),
T33("crob-si-the-squid-p91","si_the_squid","crob.at","https://crob.at/teams/vgc?page=91","2026-12-07",["Basculegion","Ninetales-Alola","Rillaboom","Garchomp","Heatran","Regieleki"])
);

/* Tanda 2026-12-18 BO: crob.at p.92. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-harry-koekenpan-p92","Harry Koekenpan","crob.at","https://crob.at/teams/vgc?page=92","2026-12-04",["Whimsicott","Gholdengo","Staraptor","Glimmora","Incineroar","Feraligatr"]),
T33("crob-streicher-p92","Streicher","crob.at","https://crob.at/teams/vgc?page=92","2026-12-12",["Archaludon","Pelipper","Raichu","Sneasler","Tyranitar","Excadrill"]),
T33("crob-k0tox-p92","k0tox","crob.at","https://crob.at/teams/vgc?page=92","2026-12-07",["Tatsugiri-Stretchy","Goodra-Hisui","Bellibolt","Whimsicott","Delphox","Sneasler"]),
T33("crob-saintrez-p92","SaintRez","crob.at","https://crob.at/teams/vgc?page=92","2026-12-14",["Rillaboom","Incineroar","Raichu","Volcarona","Basculegion","Floette-Eternal"]),
T33("crob-foxxzin-p92","Foxxzin","crob.at","https://crob.at/teams/vgc?page=92","2026-12-07",["Terrakion","Whimsicott","Rillaboom","Salamence","Gholdengo","Primarina"]),
T33("crob-bery-p92","Bery","crob.at","https://crob.at/teams/vgc?page=92","2026-12-11",["Arcanine-Hisui","Staraptor","Gholdengo","Primarina","Raichu","Rillaboom"]),
T33("crob-royal-rebel-p92","Royal_Rebel_Prince21","crob.at","https://crob.at/teams/vgc?page=92","2026-12-04",["Whimsicott","Hydreigon","Glalie","Registeel","Chandelure","Terrakion"]),
T33("crob-strayvgc-p92","strayVGC","crob.at","https://crob.at/teams/vgc?page=92","2026-12-07",["Heatran","Rillaboom","Ninetales-Alola","Basculegion","Garchomp","Greninja"]),
T33("crob-murillooo-p92","MuRiLlOoO","crob.at","https://crob.at/teams/vgc?page=92","2026-12-14",["Sneasler","Regidrago","Primarina","Whimsicott","Metagross","Charizard"]),
T33("crob-dani20yt-p92","Dani20YT","crob.at","https://crob.at/teams/vgc?page=92","2026-12-05",["Heatran","Latias","Incineroar","Rillaboom","Basculegion","Sylveon"]),
T33("crob-nmr-wilson-p92","NMR | WilsonGorski","crob.at","https://crob.at/teams/vgc?page=92","2026-12-07",["Froslass","Staraptor","Whimsicott","Metagross","Sneasler","Gholdengo"]),
T33("crob-gdp-p92","GDP","crob.at","https://crob.at/teams/vgc?page=92","2026-12-12",["Basculegion","Garchomp","Whimsicott","Charizard","Sneasler","Kingambit"]),
T33("crob-aggoat-p92","AGGOAT","crob.at","https://crob.at/teams/vgc?page=92","2026-12-11",["Floette-Eternal","Incineroar","Rillaboom","Sneasler","Heatran","Basculegion"]),
T33("crob-sushimeng-p92","SushiMeng","crob.at","https://crob.at/teams/vgc?page=92","2026-12-13",["Salamence","Raichu","Heatran","Rillaboom","Primarina","Sneasler"]),
T33("crob-francesco-r-p92","Francesco R","crob.at","https://crob.at/teams/vgc?page=92","2026-12-04",["Delphox","Kingambit","Basculegion","Sneasler","Rillaboom","Garchomp"]),
T33("crob-melty02-p92","Melty02","crob.at","https://crob.at/teams/vgc?page=92","2026-12-12",["Ceruledge","Sylveon","Persian-Alola","Regigigas","Lopunny","Latios"]),
T33("crob-lillyrose-p92","Lillyrosethedemon","crob.at","https://crob.at/teams/vgc?page=92","2026-12-07",["Basculegion","Archaludon","Pelipper","Golisopod","Sinistcha","Raichu"])
);

/* Tanda 2026-12-18 BP: crob.at p.93. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-giodelas-p93","GioDelas","crob.at","https://crob.at/teams/vgc?page=93","2026-12-07",["Charizard","Toxapex","Incineroar","Sneasler","Ninetales-Alola","Garchomp"]),
T33("crob-chetry-p93","Chetry","crob.at","https://crob.at/teams/vgc?page=93","2026-12-12",["Gengar","Ninetales-Alola","Sneasler","Regidrago","Kingambit","Rillaboom"]),
T33("crob-heartbeat005-p93","Heartbeat005","crob.at","https://crob.at/teams/vgc?page=93","2026-12-07",["Rillaboom","Indeedee-F","Armarouge","Latios","Sneasler","Floette-Eternal"]),
T33("crob-parlusz-p93","ParlusZ","crob.at","https://crob.at/teams/vgc?page=93","2026-12-13",["Pelipper","Raichu","Regidrago","Regice","Greninja","Ninetales-Alola"]),
T33("crob-fab2006-p93","Fab2006","crob.at","https://crob.at/teams/vgc?page=93","2026-12-04",["Regidrago","Typhlosion-Hisui","Glimmora","Primarina","Whimsicott","Tsareena"]),
T33("crob-philip9804-p93","Philip9804","crob.at","https://crob.at/teams/vgc?page=93","2026-12-12",["Garchomp","Rillaboom","Heatran","Floette-Eternal","Sneasler","Farigiraf"]),
T33("crob-monkeyt-p93","MonkeyT","crob.at","https://crob.at/teams/vgc?page=93","2026-12-07",["Regidrago","Gholdengo","Floette-Eternal","Whimsicott","Regieleki","Farigiraf"]),
T33("crob-chamuscado12-p93","Chamuscado12","crob.at","https://crob.at/teams/vgc?page=93","2026-12-05",["Incineroar","Gengar","Dondozo","Tatsugiri","Raichu","Ninetales-Alola"]),
T33("crob-devimccallion-p93","DEVIMCCALLION","crob.at","https://crob.at/teams/vgc?page=93","2026-12-13",["Sneasler","Heatran","Salamence","Basculegion","Rillaboom","Floette-Eternal"]),
T33("crob-evil-j-p93","Evil_j","crob.at","https://crob.at/teams/vgc?page=93","2026-12-07",["Charizard","Garchomp","Latios","Whimsicott","Kingambit","Basculegion"]),
T33("crob-electricking-p93","ElectricKing","crob.at","https://crob.at/teams/vgc?page=93","2026-12-12",["Heatran","Sneasler","Rillaboom","Ninetales-Alola","Basculegion","Whimsicott"]),
T33("crob-blck-p93","Blck","crob.at","https://crob.at/teams/vgc?page=93","2026-12-07",["Lucario","Regidrago","Whimsicott","Sneasler","Rillaboom","Primarina"]),
T33("crob-hbciriaco-p93","HbCiriaco","crob.at","https://crob.at/teams/vgc?page=93","2026-12-14",["Froslass","Heatran","Regieleki","Sneasler","Rillaboom","Primarina"]),
T33("crob-jade-v-p93","Jade V","crob.at","https://crob.at/teams/vgc?page=93","2026-12-05",["Heatran","Rillaboom","Sneasler","Kingambit","Regidrago","Latias"]),
T33("crob-sts-p93","sts","crob.at","https://crob.at/teams/vgc?page=93","2026-12-04",["Indeedee-F","Primarina","Armarouge","Metagross","Malamar","Rhyperior"]),
T33("crob-joao-aranda-p93","Joao_Aranda","crob.at","https://crob.at/teams/vgc?page=93","2026-12-07",["Rillaboom","Heatran","Garchomp","Basculegion","Ninetales-Alola","Aerodactyl"]),
T33("crob-heisenberg81-p93","heisenberg81","crob.at","https://crob.at/teams/vgc?page=93","2026-12-05",["Staraptor","Metagross","Grimmsnarl","Sinistcha","Basculegion","Flamigo"])
);

/* Tanda 2026-12-18 BQ: crob.at p.94. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-blakki-p94","blakki","crob.at","https://crob.at/teams/vgc?page=94","2026-12-13",["Primarina","Salamence","Tyranitar","Excadrill","Rillaboom","Sneasler"]),
T33("crob-lavender-p94","Lavender","crob.at","https://crob.at/teams/vgc?page=94","2026-12-04",["Heatran","Whimsicott","Froslass","Regidrago","Regieleki","Indeedee"]),
T33("crob-zexus-p94","zexus","crob.at","https://crob.at/teams/vgc?page=94","2026-12-07",["Ninetales-Alola","Heatran","Regidrago","Basculegion","Raichu","Staraptor"]),
T33("crob-silo-p94","Silo","crob.at","https://crob.at/teams/vgc?page=94","2026-12-12",["Rillaboom","Floette-Eternal","Incineroar","Basculegion","Regieleki","Dragapult"]),
T33("crob-combee54-p94","combee54","crob.at","https://crob.at/teams/vgc?page=94","2026-12-07",["Heatran","Rillaboom","Basculegion","Froslass","Regidrago","Whimsicott"]),
T33("crob-diaspirateza-p94","diaspirateza","crob.at","https://crob.at/teams/vgc?page=94","2026-12-14",["Staraptor","Raichu","Gholdengo","Rillaboom","Heatran","Primarina"]),
T33("crob-hufflemarv-p94","Hufflemarv","crob.at","https://crob.at/teams/vgc?page=94","2026-12-05",["Camerupt","Armarouge","Primarina","Indeedee-F","Chesnaught","Kingambit"]),
T33("crob-huntervgc2326-p94","HunterVGC2326","crob.at","https://crob.at/teams/vgc?page=94","2026-12-04",["Charizard","Garchomp","Whimsicott","Sneasler","Kingambit","Basculegion"]),
T33("crob-jaguarr-p94","JAGUARR","crob.at","https://crob.at/teams/vgc?page=94","2026-12-07",["Raichu","Ninetales-Alola","Rillaboom","Heatran","Basculegion","Latios"]),
T33("crob-silverland-p94","Silverland","crob.at","https://crob.at/teams/vgc?page=94","2026-12-11",["Hawlucha","Rillaboom","Snorlax","Incineroar","Sinistcha","Altaria"]),
T33("crob-zaythegameguy-p94","ZayTheGameGuy","crob.at","https://crob.at/teams/vgc?page=94","2026-12-13",["Garchomp","Kingambit","Incineroar","Sneasler","Floette-Eternal","Rillaboom"]),
T33("crob-neilo-p94","Neilo","crob.at","https://crob.at/teams/vgc?page=94","2026-12-04",["Regieleki","Garchomp","Froslass","Sneasler","Rillaboom","Heatran"]),
T33("crob-fireboule-p94","Fireboule","crob.at","https://crob.at/teams/vgc?page=94","2026-12-07",["Basculegion","Ninetales-Alola","Rillaboom","Garchomp","Heatran","Regieleki"]),
T33("crob-vinimaladeza-p94","vinimaladeza","crob.at","https://crob.at/teams/vgc?page=94","2026-12-14",["Charizard","Primarina","Rillaboom","Lycanroc-Dusk","Kingambit","Sneasler"]),
T33("crob-ninabruxa-p94","NinaBruxa","crob.at","https://crob.at/teams/vgc?page=94","2026-12-07",["Meowscarada","Tsareena","Glimmora","Aerodactyl","Tinkaton","Raichu"]),
T33("crob-deluludondozo-p94","deluludondozo","crob.at","https://crob.at/teams/vgc?page=94","2026-12-11",["Glimmora","Charizard","Regidrago","Whimsicott","Primarina","Sneasler"])
);

/* Tanda 2026-12-18 BR: crob.at p.95. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-gouillou-p95","Gouillou","crob.at","https://crob.at/teams/vgc?page=95","2026-12-04",["Floette-Eternal","Heatran","Rillaboom","Kingambit","Mudsdale","Latias"]),
T33("crob-zashoriginal-p95","ZashOriginal","crob.at","https://crob.at/teams/vgc?page=95","2026-12-12",["Samurott-Hisui","Froslass","Heatran","Rillaboom","Aerodactyl","Sylveon"]),
T33("crob-soniclobisomen-p95","SonicLobisomen","crob.at","https://crob.at/teams/vgc?page=95","2026-12-14",["Rillaboom","Heatran","Garchomp","Primarina","Froslass","Regieleki"]),
T33("crob-kike4mateo-p95","kike4mateo","crob.at","https://crob.at/teams/vgc?page=95","2026-12-05",["Raichu","Flamigo","Terrakion","Whimsicott","Volcarona","Regidrago"]),
T33("crob-raphad-p95","RaphaD","crob.at","https://crob.at/teams/vgc?page=95","2026-12-07",["Dondozo","Tatsugiri","Glimmora","Grimmsnarl","Indeedee-F","Gardevoir"]),
T33("crob-connor-sparks-p95","Connor Sparks","crob.at","https://crob.at/teams/vgc?page=95","2026-12-13",["Whimsicott","Regidrago","Indeedee-F","Sneasler","Charizard","Metagross"]),
T33("crob-ilan-petit-p95","Ilan Petit-Khacem","crob.at","https://crob.at/teams/vgc?page=95","2026-12-04",["Froslass","Regieleki","Garchomp","Heatran","Rillaboom","Primarina"]),
T33("crob-kapi-p95","kapi","crob.at","https://crob.at/teams/vgc?page=95","2026-12-12",["Heatran","Rillaboom","Regieleki","Sneasler","Salamence","Tatsugiri"]),
T33("crob-soravtheworld-p95","SoravTheWorld","crob.at","https://crob.at/teams/vgc?page=95","2026-12-07",["Regidrago","Whimsicott","Basculegion","Scovillain","Rillaboom","Gholdengo"]),
T33("crob-nauz-p95","nauz","crob.at","https://crob.at/teams/vgc?page=95","2026-12-14",["Rillaboom","Sneasler","Absol","Latias","Heatran","Ninetales-Alola"]),
T33("crob-nyuladrawsvgc-p95","NyulaDrawsVGC","crob.at","https://crob.at/teams/vgc?page=95","2026-12-05",["Froslass","Latias","Regieleki","Sneasler","Heatran","Rillaboom"]),
T33("crob-gielbakker-p95","GielBakker","crob.at","https://crob.at/teams/vgc?page=95","2026-12-12",["Salamence","Raichu","Kingambit","Primarina","Rillaboom","Arcanine-Hisui"]),
T33("crob-hubert-p95","hubert","crob.at","https://crob.at/teams/vgc?page=95","2026-12-13",["Froslass","Heatran","Latias","Sneasler","Rillaboom","Primarina"]),
T33("crob-joaoo-p95","JOAOO","crob.at","https://crob.at/teams/vgc?page=95","2026-12-04",["Dondozo","Tatsugiri","Sneasler","Rillaboom","Flamigo","Aegislash"]),
T33("crob-matheus-sousa-p95","Matheus Sousa","crob.at","https://crob.at/teams/vgc?page=95","2026-12-12",["Incineroar","Rillaboom","Sneasler","Garchomp","Sylveon","Froslass"]),
T33("crob-kunzitoo-p95","kunzitoo","crob.at","https://crob.at/teams/vgc?page=95","2026-12-14",["Charizard","Venusaur","Basculegion","Farigiraf","Incineroar","Regidrago"]),
T33("crob-gus0z-p95","Gus_0Z","crob.at","https://crob.at/teams/vgc?page=95","2026-12-05",["Regidrago","Gholdengo","Volcarona","Whimsicott","Milotic","Raichu"])
);

/* Tanda 2026-12-18 BS: crob.at p.96. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-enzostj221-p96","Enzostj221","crob.at","https://crob.at/teams/vgc?page=96","2026-12-07",["Froslass","Heatran","Rillaboom","Basculegion","Raichu","Kingambit"]),
T33("crob-aus29-p96","Aus29","crob.at","https://crob.at/teams/vgc?page=96","2026-12-12",["Grimmsnarl","Charizard","Garchomp","Archaludon","Golisopod","Pelipper"]),
T33("crob-naron-p96","naron","crob.at","https://crob.at/teams/vgc?page=96","2026-12-11",["Incineroar","Rillaboom","Floette-Eternal","Raichu","Basculegion","Heatran"]),
T33("crob-enggar-pandu-p96","Enggar_pandu","crob.at","https://crob.at/teams/vgc?page=96","2026-12-13",["Charizard","Indeedee-F","Sneasler","Metagross","Regidrago","Whimsicott"]),
T33("crob-kilamanolavgc-p96","KilamanolaVGC","crob.at","https://crob.at/teams/vgc?page=96","2026-12-05",["Glimmora","Whimsicott","Regidrago","Charizard","Kingambit","Basculegion"]),
T33("crob-penguim-p96","Penguim","crob.at","https://crob.at/teams/vgc?page=96","2026-12-12",["Charizard","Whimsicott","Sneasler","Regidrago","Basculegion","Incineroar"]),
T33("crob-venomenon-p96","Venomenon","crob.at","https://crob.at/teams/vgc?page=96","2026-12-07",["Regidrago","Whimsicott","Indeedee-F","Gardevoir","Heatran","Charizard"]),
T33("crob-leodess-p96","Leodess","crob.at","https://crob.at/teams/vgc?page=96","2026-12-05",["Pelipper","Basculegion","Archaludon","Grimmsnarl","Charizard","Venusaur"]),
T33("crob-cybertroll-p96","Cybertroll","crob.at","https://crob.at/teams/vgc?page=96","2026-12-13",["Camerupt","Raichu","Aurorus","Farigiraf","Incineroar","Rillaboom"]),
T33("crob-hans-p-p96","Hans P","crob.at","https://crob.at/teams/vgc?page=96","2026-12-12",["Incineroar","Camerupt","Zangoose","Blastoise","Farigiraf","Rillaboom"]),
T33("crob-mingochan-p96","Mingochan","crob.at","https://crob.at/teams/vgc?page=96","2026-12-11",["Staraptor","Raichu","Grimmsnarl","Incineroar","Primarina","Gholdengo"]),
T33("crob-igi2408-p96","Igi2408","crob.at","https://crob.at/teams/vgc?page=96","2026-12-14",["Dondozo","Tatsugiri","Rillaboom","Sneasler","Kingambit","Ninetales-Alola"]),
T33("crob-sokolata-p96","Sokolata","crob.at","https://crob.at/teams/vgc?page=96","2026-12-05",["Regieleki","Froslass","Heatran","Rillaboom","Sneasler","Primarina"]),
T33("crob-popis-p96","Popis","crob.at","https://crob.at/teams/vgc?page=96","2026-12-07",["Regieleki","Regidrago","Farigiraf","Golisopod","Heatran","Staraptor"]),
T33("crob-tapu-yolo-p96","Tapu_Yolo","crob.at","https://crob.at/teams/vgc?page=96","2026-12-05",["Lopunny","Heatran","Regidrago","Farigiraf","Ninetales-Alola","Whimsicott"])
);

/* Tanda 2026-12-18 BT: crob.at p.97. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-weareawesome-p97","Weareawesome","crob.at","https://crob.at/teams/vgc?page=97","2026-12-13",["Heatran","Rillaboom","Salamence","Farigiraf","Raichu","Basculegion"]),
T33("crob-nehek-p97","Nehek","crob.at","https://crob.at/teams/vgc?page=97","2026-12-07",["Thievul","Indeedee-F","Dondozo","Tatsugiri","Squawkabilly","Greninja"]),
T33("crob-rayo23vgc-p97","Rayo23vgc","crob.at","https://crob.at/teams/vgc?page=97","2026-12-12",["Gardevoir","Camerupt","Indeedee-F","Metagross","Scrafty","Farigiraf"]),
T33("crob-smalls-p97","Smalls","crob.at","https://crob.at/teams/vgc?page=97","2026-12-07",["Delphox","Raichu","Regidrago","Gholdengo","Sneasler","Ninetales-Alola"]),
T33("crob-tfz-cutiepon-p97","TFZ Cutiepon","crob.at","https://crob.at/teams/vgc?page=97","2026-12-05",["Salamence","Tyranitar","Excadrill","Heatran","Virizion","Regieleki"]),
T33("crob-plasma-vgc-p97","Plasma_VGC","crob.at","https://crob.at/teams/vgc?page=97","2026-12-04",["Whimsicott","Farigiraf","Charizard","Raichu","Basculegion","Regidrago"]),
T33("crob-murillooo-p97","MuRiLlOoO","crob.at","https://crob.at/teams/vgc?page=97","2026-12-07",["Floette-Eternal","Latias","Incineroar","Rillaboom","Regieleki","Sneasler"]),
T33("crob-rycully-p97","rycully","crob.at","https://crob.at/teams/vgc?page=97","2026-12-11",["Whimsicott","Regidrago","Indeedee-F","Sneasler","Charizard","Metagross"]),
T33("crob-revueltaaaa-p97","Revueltaaaa","crob.at","https://crob.at/teams/vgc?page=97","2026-12-05",["Baxcalibur","Regieleki","Sylveon","Heatran","Basculegion","Rillaboom"]),
T33("crob-alec-h-p97","Alec H","crob.at","https://crob.at/teams/vgc?page=97","2026-12-13",["Rillaboom","Chandelure","Farigiraf","Garchomp","Sneasler","Corviknight"]),
T33("crob-yisso-p97","Yisso","crob.at","https://crob.at/teams/vgc?page=97","2026-12-04",["Whimsicott","Terrakion","Regidrago","Indeedee-F","Charizard","Raichu"]),
T33("crob-the-dragons-p97","The_Dragons","crob.at","https://crob.at/teams/vgc?page=97","2026-12-12",["Regieleki","Inteleon","Froslass","Porygon-Z","Talonflame","Indeedee-F"]),
T33("crob-iams-p97","IamS","crob.at","https://crob.at/teams/vgc?page=97","2026-12-11",["Gengar","Rillaboom","Regieleki","Latias","Azumarill","Flamigo"]),
T33("crob-caybob2672-p97","Caybob2672","crob.at","https://crob.at/teams/vgc?page=97","2026-12-07",["Armarouge","Indeedee-F","Basculegion","Salamence","Sylveon","Sneasler"]),
T33("crob-wb-vg-p97","Wb_vg","crob.at","https://crob.at/teams/vgc?page=97","2026-12-14",["Pelipper","Basculegion","Archaludon","Grimmsnarl","Metagross","Garchomp"]),
T33("crob-pedroslz-p97","PedroSlz","crob.at","https://crob.at/teams/vgc?page=97","2026-12-05",["Indeedee-F","Milotic","Raichu","Armarouge","Aerodactyl","Mamoswine"]),
T33("crob-andrew-wilfong-p97","Andrew Wilfong","crob.at","https://crob.at/teams/vgc?page=97","2026-12-04",["Salamence","Sneasler","Kingambit","Basculegion","Whimsicott","Charizard"])
);

/* Tanda 2026-12-18 BU: crob.at p.98. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-mongju-p98","Mongju","crob.at","https://crob.at/teams/vgc?page=98","2026-12-13",["Heatran","Regieleki","Sinistcha","Hydreigon","Sneasler","Ninetales-Alola"]),
T33("crob-thiccgrvy-p98","ThiccGravy","crob.at","https://crob.at/teams/vgc?page=98","2026-12-04",["Rillaboom","Heatran","Froslass","Farigiraf","Primarina","Regieleki"]),
T33("crob-wharlestjackson69-p98","Wharlestjackson69","crob.at","https://crob.at/teams/vgc?page=98","2026-12-12",["Raichu","Rillaboom","Farigiraf","Incineroar","Sylveon","Camerupt"]),
T33("crob-stargazer16-p98","Stargazer16","crob.at","https://crob.at/teams/vgc?page=98","2026-12-07",["Froslass","Regieleki","Heatran","Rillaboom","Dragonite","Primarina"]),
T33("crob-t-atr-toya-p98","T-ATR | Toya","crob.at","https://crob.at/teams/vgc?page=98","2026-12-14",["Regidrago","Raichu","Rillaboom","Volcarona","Froslass","Primarina"]),
T33("crob-rulervgc-p98","Rulervgc","crob.at","https://crob.at/teams/vgc?page=98","2026-12-05",["Regidrago","Typhlosion-Hisui","Glimmora","Whimsicott","Dondozo","Tatsugiri"]),
T33("crob-gianfraco-r-p98","gianfraco r","crob.at","https://crob.at/teams/vgc?page=98","2026-12-04",["Farigiraf","Incineroar","Rillaboom","Camerupt","Raichu","Sylveon"]),
T33("crob-caduzao-p98","caduzao","crob.at","https://crob.at/teams/vgc?page=98","2026-12-07",["Raichu","Basculegion","Kingambit","Incineroar","Salamence","Rillaboom"]),
T33("crob-calamellah-p98","CALAMELLAH","crob.at","https://crob.at/teams/vgc?page=98","2026-12-11",["Whimsicott","Regidrago","Basculegion-F","Metagross","Indeedee-F","Sneasler"]),
T33("crob-nyr-p98","NYR","crob.at","https://crob.at/teams/vgc?page=98","2026-12-13",["Sneasler","Whimsicott","Charizard","Kingambit","Froslass","Regidrago"]),
T33("crob-kanrater-p98","Kanrater","crob.at","https://crob.at/teams/vgc?page=98","2026-12-12",["Gardevoir","Indeedee-F","Excadrill","Tyranitar","Armarouge","Basculegion"]),
T33("crob-popis-p98","Popis","crob.at","https://crob.at/teams/vgc?page=98","2026-12-14",["Froslass","Regice","Regieleki","Basculegion","Glimmora","Incineroar"]),
T33("crob-kapi-p98","kapi","crob.at","https://crob.at/teams/vgc?page=98","2026-12-05",["Heatran","Rillaboom","Regieleki","Sneasler","Salamence","Tatsugiri"]),
T33("crob-pokenfinity-p98","Pokenfinity","crob.at","https://crob.at/teams/vgc?page=98","2026-12-07",["Raichu","Ninetales-Alola","Regice","Basculegion","Staraptor","Kingambit"]),
T33("crob-capella-e-p98","Capella_E","crob.at","https://crob.at/teams/vgc?page=98","2026-12-12",["Heatran","Rillaboom","Froslass","Sneasler","Salamence","Basculegion"]),
T33("crob-hunnidmiles-p98","Hunnidmiles","crob.at","https://crob.at/teams/vgc?page=98","2026-12-13",["Froslass","Sneasler","Regieleki","Heatran","Rillaboom","Latias"])
);

/* Tanda 2026-12-18 BV: crob.at p.99. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-marowakky-p99","Marowakky","crob.at","https://crob.at/teams/vgc?page=99","2026-12-12",["Latios","Staraptor","Glimmora","Whimsicott","Armarouge","Indeedee-F"]),
T33("crob-eoghann-p99","Eoghann","crob.at","https://crob.at/teams/vgc?page=99","2026-12-07",["Heatran","Ninetales-Alola","Basculegion","Staraptor","Raichu","Regidrago"]),
T33("crob-scawy-monsters-p99","Scawy Monsters","crob.at","https://crob.at/teams/vgc?page=99","2026-12-14",["Charizard","Gardevoir","Indeedee-F","Whimsicott","Sneasler","Garchomp"]),
T33("crob-x0funny-p99","X0funny","crob.at","https://crob.at/teams/vgc?page=99","2026-12-07",["Blaziken","Latios","Rillaboom","Farigiraf","Primarina","Kingambit"]),
T33("crob-fearcobra55-p99","Fearcobra55","crob.at","https://crob.at/teams/vgc?page=99","2026-12-12",["Talonflame","Banette","Regidrago","Basculegion","Rillaboom","Sneasler"]),
T33("crob-navarrovgc-p99","NavarroVGC","crob.at","https://crob.at/teams/vgc?page=99","2026-12-11",["Dondozo","Tatsugiri-Droopy","Glimmora","Rillaboom","Froslass","Raichu"]),
T33("crob-popemaster-p99","Popemaster","crob.at","https://crob.at/teams/vgc?page=99","2026-12-07",["Glimmora","Whimsicott","Rillaboom","Incineroar","Gyarados","Farigiraf"]),
T33("crob-evan-wang-p99","Evan Wang","crob.at","https://crob.at/teams/vgc?page=99","2026-12-13",["Regieleki","Froslass","Indeedee-F","Armarouge","Sneasler","Primarina"]),
T33("crob-chaosanddeath-p99","ChaosAndDeath","crob.at","https://crob.at/teams/vgc?page=99","2026-12-05",["Cofagrigus","Rillaboom","Torkoal","Registeel","Drampa","Heatran"]),
T33("crob-thomasvgc-p99","ThomasVgc","crob.at","https://crob.at/teams/vgc?page=99","2026-12-04",["Garchomp","Farigiraf","Rillaboom","Primarina","Sneasler","Gholdengo"]),
T33("crob-paddytuff445-p99","Paddytuff445","crob.at","https://crob.at/teams/vgc?page=99","2026-12-12",["Indeedee-F","Cobalion","Gardevoir","Regidrago","Arcanine-Hisui","Kingambit"]),
T33("crob-sitrusc-p99","SitrusC","crob.at","https://crob.at/teams/vgc?page=99","2026-12-07",["Froslass","Regieleki","Sneasler","Heatran","Rillaboom","Milotic"]),
T33("crob-awelo-p99","Awelo","crob.at","https://crob.at/teams/vgc?page=99","2026-12-05",["Staraptor","Excadrill","Tyranitar","Sinistcha","Gholdengo","Milotic"]),
T33("crob-toadsage27-p99","ToadSage27","crob.at","https://crob.at/teams/vgc?page=99","2026-12-13",["Zangoose","Garchomp","Kingambit","Dragonite","Delphox","Basculegion"]),
T33("crob-pangardi-p99","Pangardi","crob.at","https://crob.at/teams/vgc?page=99","2026-12-07",["Kingambit","Froslass","Rillaboom","Sneasler","Tatsugiri","Dondozo"]),
T33("crob-ferchoxx-p99","Ferchoxx","crob.at","https://crob.at/teams/vgc?page=99","2026-12-12",["Aerodactyl","Sneasler","Heatran","Rillaboom","Froslass","Regidrago"]),
T33("crob-darthglacies-p99","DarthGlacies","crob.at","https://crob.at/teams/vgc?page=99","2026-12-17",["Froslass","Whimsicott","Glimmora","Armarouge","Kingambit","Staraptor"]),
T33("crob-paparott-p99","PapaRott","crob.at","https://crob.at/teams/vgc?page=99","2026-12-07",["Whimsicott","Tatsugiri","Zangoose","Dragonite","Gholdengo","Regieleki"])
);

/* Tanda 2026-12-18 BW: crob.at p.100. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-antzim-p100","AntZim","crob.at","https://crob.at/teams/vgc?page=100","2026-12-14",["Toxapex","Rillaboom","Heatran","Froslass","Garchomp","Corviknight"]),
T33("crob-gdp-p100","GDP","crob.at","https://crob.at/teams/vgc?page=100","2026-12-05",["Raichu","Floette-Eternal","Heatran","Rillaboom","Basculegion","Farigiraf"]),
T33("crob-teach-12-p100","Teach_12","crob.at","https://crob.at/teams/vgc?page=100","2026-12-04",["Charizard","Regidrago","Whimsicott","Gholdengo","Sneasler","Rillaboom"]),
T33("crob-stonestormvgc-p100","StoneStormVGC","crob.at","https://crob.at/teams/vgc?page=100","2026-12-07",["Dragapult","Sneasler","Gardevoir","Milotic","Indeedee-F","Golisopod"]),
T33("crob-tonithebest-p100","ToniTheBest","crob.at","https://crob.at/teams/vgc?page=100","2026-12-05",["Basculegion","Charizard","Floette-Eternal","Whimsicott","Kingambit","Garchomp"]),
T33("crob-chenhow3814-p100","chenhow3814","crob.at","https://crob.at/teams/vgc?page=100","2026-12-13",["Zangoose","Farigiraf","Tyranitar","Talonflame","Meganium","Tatsugiri"]),
T33("crob-jogadorzero-p100","JogadorZero","crob.at","https://crob.at/teams/vgc?page=100","2026-12-07",["Basculegion","Gholdengo","Regidrago","Whimsicott","Raichu","Incineroar"]),
T33("crob-ranny-p100","Ranny","crob.at","https://crob.at/teams/vgc?page=100","2026-12-12",["Kangaskhan","Camerupt","Raichu","Primarina","Rillaboom","Farigiraf"]),
T33("crob-kirou-p100","Kirou","crob.at","https://crob.at/teams/vgc?page=100","2026-12-11",["Primarina","Salamence","Tyranitar","Excadrill","Rillaboom","Sneasler"]),
T33("crob-138mysx-p100","138mysx","crob.at","https://crob.at/teams/vgc?page=100","2026-12-07",["Floette-Eternal","Whimsicott","Regidrago","Kingambit","Charizard","Basculegion"]),
T33("crob-t-atr-buzz-p100","T-ATR | Buzz","crob.at","https://crob.at/teams/vgc?page=100","2026-12-14",["Archaludon","Swampert","Dragonite","Pelipper","Cobalion","Indeedee-F"]),
T33("crob-begonia17-p100","Begonia17","crob.at","https://crob.at/teams/vgc?page=100","2026-12-05",["Charizard","Pelipper","Archaludon","Venusaur","Grimmsnarl","Garchomp"]),
T33("crob-zephyr0811-p100","Zephyr0811","crob.at","https://crob.at/teams/vgc?page=100","2026-12-04",["Raichu","Regidrago","Whimsicott","Incineroar","Gholdengo","Basculegion"]),
T33("crob-lawrash-p100","Lawrash","crob.at","https://crob.at/teams/vgc?page=100","2026-12-07",["Froslass","Regieleki","Rillaboom","Heatran","Primarina","Krookodile"]),
T33("crob-actionjackson-p100","actionjackson","crob.at","https://crob.at/teams/vgc?page=100","2026-12-13",["Ninetales-Alola","Rillaboom","Latias","Volcarona","Floette-Eternal","Sneasler"]),
T33("crob-teddyvgc-p100","TeddyVGC","crob.at","https://crob.at/teams/vgc?page=100","2026-12-12",["Rillaboom","Salamence","Sneasler","Raichu","Arcanine-Hisui","Kingambit"]),
T33("crob-james19-7-p100","James19_7","crob.at","https://crob.at/teams/vgc?page=100","2026-12-11",["Froslass","Heatran","Rillaboom","Basculegion","Staraptor","Kingambit"]),
T33("crob-strikerz-p100","StrikerZ","crob.at","https://crob.at/teams/vgc?page=100","2026-12-07",["Heatran","Ninetales-Alola","Rillaboom","Garchomp","Regieleki","Basculegion"])
);

/* Tanda 2026-12-18 BX: crob.at p.101. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-x0funny-p101","X0funny","crob.at","https://crob.at/teams/vgc?page=101","2026-12-14",["Blaziken","Ninetales-Alola","Raichu","Heatran","Rillaboom","Basculegion"]),
T33("crob-yurai-p101","Yurai","crob.at","https://crob.at/teams/vgc?page=101","2026-12-05",["Dondozo","Tatsugiri","Typhlosion-Hisui","Sneasler","Indeedee","Garchomp"]),
T33("crob-youngnova-p101","Youngnova","crob.at","https://crob.at/teams/vgc?page=101","2026-12-04",["Sneasler","Rillaboom","Kingambit","Dragonite","Floette-Eternal","Basculegion"]),
T33("crob-elektrosteff-p101","Elektrosteff","crob.at","https://crob.at/teams/vgc?page=101","2026-12-11",["Metagross","Garchomp","Volcarona","Incineroar","Rillaboom","Whimsicott"]),
T33("crob-moodyofthings-p101","MoodyOfThings","crob.at","https://crob.at/teams/vgc?page=101","2026-12-13",["Cryogonal","Hawlucha","Whimsicott","Regidrago","Kingambit","Heatran"]),
T33("crob-jul791-p101","Jul791","crob.at","https://crob.at/teams/vgc?page=101","2026-12-04",["Rillaboom","Incineroar","Basculegion","Floette-Eternal","Whimsicott","Regidrago"]),
T33("crob-walaye-p101","walaye","crob.at","https://crob.at/teams/vgc?page=101","2026-12-12",["Regieleki","Rillaboom","Sneasler","Basculegion","Latias","Starmie"]),
T33("crob-celli1904-p101","Celli1904","crob.at","https://crob.at/teams/vgc?page=101","2026-12-07",["Rillaboom","Heatran","Farigiraf","Regidrago","Terrakion","Whimsicott"]),
T33("crob-vailurie-p101","Vailurie","crob.at","https://crob.at/teams/vgc?page=101","2026-12-14",["Gardevoir","Indeedee-F","Dragapult","Sneasler","Corviknight","Raichu"]),
T33("crob-mane8-p101","Mane8","crob.at","https://crob.at/teams/vgc?page=101","2026-12-05",["Floette-Eternal","Incineroar","Rillaboom","Basculegion","Raichu","Heatran"]),
T33("crob-pedroslz-p101","PedroSlz","crob.at","https://crob.at/teams/vgc?page=101","2026-12-07",["Indeedee-F","Milotic","Raichu","Armarouge","Aerodactyl","Mamoswine"]),
T33("crob-candyman82-p101","Candyman82","crob.at","https://crob.at/teams/vgc?page=101","2026-12-11",["Rillaboom","Staraptor","Regieleki","Heatran","Ninetales-Alola","Toxapex"]),
T33("crob-mariocsgamer-p101","MarioCsGamer","crob.at","https://crob.at/teams/vgc?page=101","2026-12-13",["Golisopod","Milotic","Rillaboom","Sneasler","Ninetales-Alola","Regidrago"]),
T33("crob-tensa-zangetsu-p101","Tensa Zangetsu","crob.at","https://crob.at/teams/vgc?page=101","2026-12-04",["Golisopod","Politoed","Rillaboom","Raichu","Regidrago","Farigiraf"]),
T33("crob-jvapaixao-p101","Jvapaixao","crob.at","https://crob.at/teams/vgc?page=101","2026-12-12",["Tatsugiri","Heatran","Milotic","Froslass","Whimsicott","Rillaboom"]),
T33("crob-maksimplayz-p101","MaksimPlayz","crob.at","https://crob.at/teams/vgc?page=101","2026-12-07",["Tatsugiri","Metagross","Pelipper","Whimsicott","Basculegion","Sneasler"]),
T33("crob-ragnelson-p101","Ragnelson","crob.at","https://crob.at/teams/vgc?page=101","2026-12-14",["Froslass","Regieleki","Dragapult","Rillaboom","Sneasler","Primarina"]),
T33("crob-pequenorei1-p101","PequenoRei1","crob.at","https://crob.at/teams/vgc?page=101","2026-12-07",["Metagross","Rillaboom","Tyranitar","Excadrill","Latios","Sneasler"])
);

/* Tanda 2026-12-18 BY: crob.at p.102. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-camuss-p102","Camuss","crob.at","https://crob.at/teams/vgc?page=102","2026-12-12",["Regidrago","Froslass","Staraptor","Rillaboom","Volcarona","Primarina"]),
T33("crob-aus29-p102","Aus29","crob.at","https://crob.at/teams/vgc?page=102","2026-12-11",["Grimmsnarl","Charizard","Garchomp","Archaludon","Golisopod","Politoed"]),
T33("crob-sooner-p102","Sooner","crob.at","https://crob.at/teams/vgc?page=102","2026-12-13",["Whimsicott","Regidrago","Indeedee","Sneasler","Charizard","Metagross"]),
T33("crob-n-neutral-p102","N_neutral","crob.at","https://crob.at/teams/vgc?page=102","2026-12-04",["Glimmora","Regidrago","Rillaboom","Primarina","Talonflame","Kingambit"]),
T33("crob-pkmntrainerrod-p102","Pkmntrainerrod","crob.at","https://crob.at/teams/vgc?page=102","2026-12-12",["Raichu","Ninetales-Alola","Regice","Garchomp","Cobalion","Basculegion"]),
T33("crob-littlejohn-p102","LittleJohn","crob.at","https://crob.at/teams/vgc?page=102","2026-12-07",["Camerupt","Farigiraf","Rillaboom","Aurorus","Seviper","Kangaskhan"]),
T33("crob-marcopla-p102","Marcopla","crob.at","https://crob.at/teams/vgc?page=102","2026-12-14",["Pelipper","Grimmsnarl","Archaludon","Sinistcha","Latios","Regieleki"]),
T33("crob-papucaru-p102","Papucaru","crob.at","https://crob.at/teams/vgc?page=102","2026-12-05",["Regidrago","Typhlosion-Hisui","Glimmora","Primarina","Whimsicott","Tsareena"]),
T33("crob-ryoshino-p102","ryoshino","crob.at","https://crob.at/teams/vgc?page=102","2026-12-07",["Whimsicott","Dondozo","Tatsugiri","Regidrago","Gholdengo","Floette-Eternal"]),
T33("crob-aarubi-p102","Aarubi","crob.at","https://crob.at/teams/vgc?page=102","2026-12-12",["Froslass","Sneasler","Regieleki","Heatran","Rillaboom","Latias"]),
T33("crob-mil0-p102","mil0","crob.at","https://crob.at/teams/vgc?page=102","2026-12-07",["Regieleki","Froslass","Heatran","Rillaboom","Sneasler","Primarina"]),
T33("crob-teddyvgc-p102","TeddyVGC","crob.at","https://crob.at/teams/vgc?page=102","2026-12-13",["Tyranitar","Excadrill","Staraptor","Rillaboom","Sneasler","Dragapult"]),
T33("crob-vortex-bhai-p102","Vortex_bhai","crob.at","https://crob.at/teams/vgc?page=102","2026-12-05",["Pelipper","Overqwil","Aggron","Alakazam","Meganium","Farigiraf"]),
T33("crob-yuirs-gsbx-p102","yuirs_gsbx","crob.at","https://crob.at/teams/vgc?page=102","2026-12-04",["Heatran","Regieleki","Tatsugiri","Froslass","Farigiraf","Dondozo"]),
T33("crob-nkolin-p102","nkolin","crob.at","https://crob.at/teams/vgc?page=102","2026-12-12",["Tatsugiri","Rillaboom","Incineroar","Gholdengo","Flamigo","Regieleki"]),
T33("crob-marowakky-p102","Marowakky","crob.at","https://crob.at/teams/vgc?page=102","2026-12-07",["Regieleki","Incineroar","Heatran","Greninja","Rillaboom","Garchomp"]),
T33("crob-unskilled99-p102","Unskilled99","crob.at","https://crob.at/teams/vgc?page=102","2026-12-13",["Gengar","Incineroar","Rillaboom","Dondozo","Tatsugiri","Sneasler"]),
T33("crob-darktuga-p102","DARKTUGA","crob.at","https://crob.at/teams/vgc?page=102","2026-12-07",["Rillaboom","Sneasler","Tatsugiri","Raichu","Regidrago","Whimsicott"])
);

/* Tanda 2026-12-18 BZ: crob.at p.103. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-coronelalex-p103","CoronelAlex","crob.at","https://crob.at/teams/vgc?page=103","2026-12-12",["Heatran","Froslass","Primarina","Sneasler","Incineroar","Rillaboom"]),
T33("crob-red55-p103","Red55","crob.at","https://crob.at/teams/vgc?page=103","2026-12-17",["Whimsicott","Regidrago","Indeedee-F","Sneasler","Charizard","Metagross"]),
T33("crob-payday-p103","Payday","crob.at","https://crob.at/teams/vgc?page=103","2026-12-11",["Tatsugiri","Rillaboom","Incineroar","Regieleki","Ninetales-Alola","Glimmora"]),
T33("crob-paperbag34-p103","Paperbag34","crob.at","https://crob.at/teams/vgc?page=103","2026-12-07",["Tyranitar","Excadrill","Gholdengo","Milotic","Sinistcha","Staraptor"]),
T33("crob-ursavogn-p103","UrsavoGN","crob.at","https://crob.at/teams/vgc?page=103","2026-12-05",["Decidueye-Hisui","Milotic","Regieleki","Blaziken","Kingambit","Altaria"]),
T33("crob-blkgrywht-p103","blkgrywht","crob.at","https://crob.at/teams/vgc?page=103","2026-12-04",["Raichu","Staraptor","Primarina","Gholdengo","Rillaboom","Incineroar"]),
T33("crob-shisua-p103","Shisua","crob.at","https://crob.at/teams/vgc?page=103","2026-12-05",["Heatran","Sableye","Primarina","Farigiraf","Rillaboom","Salamence"]),
T33("crob-chenssuchi-p103","chenssuchi","crob.at","https://crob.at/teams/vgc?page=103","2026-12-13",["Rillaboom","Sneasler","Gengar","Kingambit","Regidrago","Ninetales-Alola"]),
T33("crob-antzim-p103","AntZim","crob.at","https://crob.at/teams/vgc?page=103","2026-12-07",["Regice","Regidrago","Registeel","Whimsicott","Indeedee-F","Scovillain"]),
T33("crob-138mysx-p103","138mysx","crob.at","https://crob.at/teams/vgc?page=103","2026-12-11",["Rillaboom","Gholdengo","Salamence","Sneasler","Raichu","Primarina"]),
T33("crob-melanieelrod-p103","Melanieelrod","crob.at","https://crob.at/teams/vgc?page=103","2026-12-07",["Victreebel","Absol","Aerodactyl","Chandelure","Kingambit","Garchomp"]),
T33("crob-nmr-gostzin-p103","NMR| Gostzin","crob.at","https://crob.at/teams/vgc?page=103","2026-12-14",["Raichu","Heatran","Rillaboom","Metagross","Primarina","Salamence"]),
T33("crob-moodyofthings-p103","MoodyOfThings","crob.at","https://crob.at/teams/vgc?page=103","2026-12-04",["Regidrago","Heatran","Grimmsnarl","Zangoose","Froslass","Whimsicott"]),
T33("crob-gustavo-cezario-p103","Gustavo Cezário","crob.at","https://crob.at/teams/vgc?page=103","2026-12-07",["Excadrill","Tyranitar","Rillaboom","Heatran","Salamence","Milotic"]),
T33("crob-sonicswaden-p103","SonicsWaden","crob.at","https://crob.at/teams/vgc?page=103","2026-12-05",["Heatran","Basculegion","Staraptor","Farigiraf","Whimsicott","Froslass"]),
T33("crob-aniimator-p103","Aniimator","crob.at","https://crob.at/teams/vgc?page=103","2026-12-13",["Golisopod","Farigiraf","Sneasler","Pelipper","Basculegion","Sylveon"]),
T33("crob-insert1exe-p103","insert1exe","crob.at","https://crob.at/teams/vgc?page=103","2026-12-04",["Raichu","Froslass","Heatran","Primarina","Regidrago","Rillaboom"]),
T33("crob-aaroncito-4-p103","Aaroncito_4","crob.at","https://crob.at/teams/vgc?page=103","2026-12-12",["Ninetales-Alola","Raichu","Rillaboom","Kingambit","Basculegion","Heatran"])
);

/* Tanda 2026-12-18 CA: crob.at p.104. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-luna-grace-p104","Luna Grace","crob.at","https://crob.at/teams/vgc?page=104","2026-12-11",["Cobalion","Rillaboom","Heatran","Ninetales-Alola","Gengar","Latias"]),
T33("crob-champninjastar-p104","champninjastar","crob.at","https://crob.at/teams/vgc?page=104","2026-12-07",["Pelipper","Basculegion","Archaludon","Grimmsnarl","Garchomp","Raichu"]),
T33("crob-zwcrazy-p104","zwcrazy","crob.at","https://crob.at/teams/vgc?page=104","2026-12-14",["Latias","Sneasler","Rillaboom","Regirock","Heatran","Krookodile"]),
T33("crob-leonmagela-p104","LeonMagela","crob.at","https://crob.at/teams/vgc?page=104","2026-12-05",["Raichu","Torterra","Sylveon","Basculegion","Incineroar","Farigiraf"]),
T33("crob-yoyoh19-p104","Yoyoh19","crob.at","https://crob.at/teams/vgc?page=104","2026-12-04",["Froslass","Regieleki","Rillaboom","Garchomp","Sneasler","Primarina"]),
T33("crob-fabriciof-p104","FabricioF","crob.at","https://crob.at/teams/vgc?page=104","2026-12-07",["Meganium","Basculegion","Ninetales-Alola","Latios","Garchomp","Heatran"]),
T33("crob-nasir19onu-p104","Nasir19onu","crob.at","https://crob.at/teams/vgc?page=104","2026-12-13",["Froslass","Regieleki","Garchomp","Rillaboom","Primarina","Heatran"]),
T33("crob-paparott-p104","PapaRott","crob.at","https://crob.at/teams/vgc?page=104","2026-12-04",["Heatran","Rillaboom","Latios","Primarina","Basculegion","Garchomp"]),
T33("crob-uwustekpauwu-p104","UwUStekpaUwU","crob.at","https://crob.at/teams/vgc?page=104","2026-12-12",["Gholdengo","Charizard","Sneasler","Whimsicott","Rillaboom","Regidrago"]),
T33("crob-gamerstar-p104","GamerStar","crob.at","https://crob.at/teams/vgc?page=104","2026-12-07",["Raichu","Rillaboom","Primarina","Heatran","Sneasler","Salamence"]),
T33("crob-valenzuela-p104","Valenzuela","crob.at","https://crob.at/teams/vgc?page=104","2026-12-14",["Camerupt","Farigiraf","Rillaboom","Sylveon","Staraptor","Incineroar"]),
T33("crob-darthmorton-p104","DarthMorton","crob.at","https://crob.at/teams/vgc?page=104","2026-12-05",["Incineroar","Floette-Eternal","Sneasler","Rillaboom","Salamence","Basculegion"]),
T33("crob-soniclobisomen-p104","SonicLobisomen","crob.at","https://crob.at/teams/vgc?page=104","2026-12-07",["Heatran","Salamence","Sneasler","Primarina","Gengar","Rillaboom"]),
T33("crob-charpie-p104","charpie","crob.at","https://crob.at/teams/vgc?page=104","2026-12-11",["Floette-Eternal","Sneasler","Garchomp","Rillaboom","Incineroar","Basculegion"]),
T33("crob-jido-p104","Jido","crob.at","https://crob.at/teams/vgc?page=104","2026-12-12",["Flamigo","Farigiraf","Floette-Eternal","Rillaboom","Incineroar","Camerupt"]),
T33("crob-whimsey-p104","Whimsey","crob.at","https://crob.at/teams/vgc?page=104","2026-12-07",["Heatran","Farigiraf","Ninetales-Alola","Staraptor","Basculegion","Raichu"]),
T33("crob-ramadankareem-p104","Ramadankareem","crob.at","https://crob.at/teams/vgc?page=104","2026-12-14",["Volcarona","Dondozo","Kingambit","Glimmora","Tatsugiri","Staraptor"])
);

/* Tanda 2026-12-18 CB: crob.at p.105. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-rikuteseduse-p105","RikuTeSeduse","crob.at","https://crob.at/teams/vgc?page=105","2026-12-05",["Registeel","Scovillain","Rillaboom","Staraptor","Garchomp","Ninetales-Alola"]),
T33("crob-t-atr-odrigan-p105","T-ATR oDrigan","crob.at","https://crob.at/teams/vgc?page=105","2026-12-07",["Dondozo","Tatsugiri","Grimmsnarl","Latias","Rillaboom","Raichu"]),
T33("crob-tricki-p105","Tricki","crob.at","https://crob.at/teams/vgc?page=105","2026-12-11",["Metagross","Regidrago","Whimsicott","Gallade","Farigiraf","Heatran"]),
T33("crob-solrak-p105","SolraK","crob.at","https://crob.at/teams/vgc?page=105","2026-12-13",["Froslass","Heatran","Rillaboom","Regieleki","Corviknight","Garchomp"]),
T33("crob-ragindevonian-p105","RaginDevonian","crob.at","https://crob.at/teams/vgc?page=105","2026-12-04",["Dondozo","Tatsugiri-Stretchy","Glimmora","Whimsicott","Salamence","Regieleki"]),
T33("crob-lighthouses-p105","lighthouses","crob.at","https://crob.at/teams/vgc?page=105","2026-12-12",["Froslass","Heatran","Rillaboom","Garchomp","Sneasler","Whimsicott"]),
T33("crob-0zeru-p105","0Zeru","crob.at","https://crob.at/teams/vgc?page=105","2026-12-14",["Floette-Eternal","Incineroar","Rillaboom","Garchomp","Basculegion","Sneasler"]),
T33("crob-koalina-p105","Koalina","crob.at","https://crob.at/teams/vgc?page=105","2026-12-05",["Charizard","Aerodactyl","Garchomp","Sylveon","Kingambit","Farigiraf"]),
T33("crob-nepo-p105","Nepo","crob.at","https://crob.at/teams/vgc?page=105","2026-12-07",["Blaziken","Froslass","Farigiraf","Primarina","Rillaboom","Sneasler"]),
T33("crob-gamebreaker34-p105","GameBreaker34","crob.at","https://crob.at/teams/vgc?page=105","2026-12-12",["Heatran","Garchomp","Regieleki","Whimsicott","Terrakion","Rillaboom"]),
T33("crob-teddy108059-p105","teddy108059","crob.at","https://crob.at/teams/vgc?page=105","2026-12-13",["Froslass","Sneasler","Regieleki","Heatran","Latias","Rillaboom"]),
T33("crob-blck-p105","Blck","crob.at","https://crob.at/teams/vgc?page=105","2026-12-05",["Swampert","Rillaboom","Sneasler","Primarina","Gholdengo","Whimsicott"]),
T33("crob-starriii-p105","Starriii","crob.at","https://crob.at/teams/vgc?page=105","2026-12-04",["Spiritomb","Golisopod","Politoed","Goodra","Tatsugiri","Regidrago"]),
T33("crob-mongju-p105","Mongju","crob.at","https://crob.at/teams/vgc?page=105","2026-12-12",["Heatran","Regieleki","Basculegion","Hydreigon","Sneasler","Ninetales-Alola"]),
T33("crob-jef69-p105","jef69","crob.at","https://crob.at/teams/vgc?page=105","2026-12-15",["Mawile","Farigiraf","Primarina","Rillaboom","Heatran","Raichu"])
);
/* Correccion final 2026-12-18: identificadores unicos en minusculas. */
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CC: Pikalytics topteams. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("pikalytics-gus-0z","Gus_0Z","Pikalytics","https://www.pikalytics.com/topteams","2026-12-15",["Whimsicott","Regidrago","Metagross","Sneasler","Indeedee","Charizard"]),
T33("pikalytics-jnrsalvador","jnrsalvador","Pikalytics","https://www.pikalytics.com/topteams","2026-12-16",["Incineroar","Rillaboom","Basculegion","Sneasler","Floette-Eternal","Garchomp"]),
T33("pikalytics-comedier","Comedier","Pikalytics","https://www.pikalytics.com/topteams","2026-12-03",["Regirock","Rillaboom","Floette-Eternal","Incineroar","Basculegion","Raichu"]),
T33("pikalytics-zach-k","Zach K","Pikalytics","https://www.pikalytics.com/topteams","2026-12-12",["Charizard","Whimsicott","Gholdengo","Sneasler","Rillaboom","Regidrago"]),
T33("pikalytics-skullttbone","SkullTTBone","Pikalytics","https://www.pikalytics.com/topteams","2026-12-12",["Registeel","Rillaboom","Whimsicott","Regidrago","Terrakion","Charizard"]),
T33("pikalytics-mahir-x","Mahir X","Pikalytics","https://www.pikalytics.com/topteams","2026-12-06",["Regieleki","Sylveon","Sneasler","Rillaboom","Garchomp","Kingambit"]),
T33("pikalytics-twexxx","Twexxx","Pikalytics","https://www.pikalytics.com/topteams","2026-12-08",["Basculegion","Pelipper","Archaludon","Golisopod","Raichu","Sneasler"]),
T33("pikalytics-trashstarqueen","trashstarqueen","Pikalytics","https://www.pikalytics.com/topteams","2026-12-15",["Froslass","Sneasler","Kingambit","Heatran","Basculegion","Rillaboom"]),
T33("pikalytics-leon000","Leon000","Pikalytics","https://www.pikalytics.com/topteams","2026-12-11",["Whimsicott","Charizard","Garchomp","Floette-Eternal","Basculegion","Kingambit"]),
T33("pikalytics-flaneurx","Flaneurx","Pikalytics","https://www.pikalytics.com/topteams","2026-12-17",["Rotom-Wash","Garchomp","Jolteon","Charizard","Gliscor","Sceptile"]),
T33("pikalytics-oshawottmasterpaolo","OshawottMasterPaolo","Pikalytics","https://www.pikalytics.com/topteams","2026-12-08",["Metagross","Whimsicott","Sneasler","Meganium","Indeedee","Regidrago"]),
T33("pikalytics-rikku","rikku","Pikalytics","https://www.pikalytics.com/topteams","2026-12-16",["Mawile","Incineroar","Garchomp","Rillaboom","Farigiraf","Basculegion"]),
T33("pikalytics-kremling","Kremling","Pikalytics","https://www.pikalytics.com/topteams","2026-12-16",["Staraptor","Regidrago","Arcanine-Hisui","Gholdengo","Kingambit","Whimsicott"]),
T33("pikalytics-tantomisso","Tantomisso","Pikalytics","https://www.pikalytics.com/topteams","2026-12-13",["Pelipper","Basculegion","Archaludon","Grimmsnarl","Metagross","Garchomp"]),
T33("pikalytics-baras95","Baras95","Pikalytics","https://www.pikalytics.com/topteams","2026-12-12",["Floette-Eternal","Heatran","Rillaboom","Dragapult","Regieleki","Sneasler"]),
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CD: Pikalytics topteams. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("pikalytics-testing444","Testing444","Pikalytics","https://www.pikalytics.com/topteams","2026-12-10",["Pelipper","Venusaur","Archaludon","Charizard","Swampert","Grimmsnarl"]),
T33("pikalytics-fatherof7","FatherOf7","Pikalytics","https://www.pikalytics.com/topteams","2026-12-04",["Sneasler","Raichu","Golisopod","Arcanine","Farigiraf","Primarina"]),
T33("pikalytics-usagifoo","UsagiFoo","Pikalytics","https://www.pikalytics.com/topteams","2026-12-06",["Cobalion","Rillaboom","Latios","Floette-Eternal","Tyranitar","Excadrill"]),
T33("pikalytics-trujaczke","Trujaczke","Pikalytics","https://www.pikalytics.com/topteams","2026-12-08",["Basculegion","Floette-Eternal","Incineroar","Rillaboom","Salamence","Sneasler"]),
T33("pikalytics-nikolasnaiz","nikolasnaiz","Pikalytics","https://www.pikalytics.com/topteams","2026-12-06",["Garchomp","Heatran","Regieleki","Basculegion","Rillaboom","Ninetales-Alola"]),
T33("pikalytics-my-7rix-22","My_7riX_22","Pikalytics","https://www.pikalytics.com/topteams","2026-12-04",["Floette-Eternal","Sableye","Overqwil","Pelipper","Archaludon","Basculegion"]),
T33("pikalytics-doc-mrmega","Doc_MrMega","Pikalytics","https://www.pikalytics.com/topteams","2026-12-10",["Incineroar","Rillaboom","Floette-Eternal","Sneasler","Kingambit","Basculegion"]),
T33("pikalytics-evan-dos-santos","Evan Dos santos","Pikalytics","https://www.pikalytics.com/topteams","2026-12-05",["Rillaboom","Regieleki","Basculegion","Farigiraf","Camerupt","Floette-Eternal"]),
T33("pikalytics-gabeeel","Gabeeel","Pikalytics","https://www.pikalytics.com/topteams","2026-12-05",["Froslass","Heatran","Rillaboom","Basculegion","Staraptor","Kingambit"]),
T33("pikalytics-metalmamemon","metalmamemon","Pikalytics","https://www.pikalytics.com/topteams","2026-12-11",["Regidrago","Heatran","Ninetales-Alola","Basculegion","Staraptor","Raichu"]),
T33("pikalytics-ibrahimm","IbrahimM","Pikalytics","https://www.pikalytics.com/topteams","2026-12-17",["Regidrago","Metagross","Indeedee","Quaquaval","Rillaboom","Talonflame"]),
T33("pikalytics-xuanivgc","xuanivgc","Pikalytics","https://www.pikalytics.com/topteams","2026-12-04",["Heatran","Primarina","Regieleki","Rillaboom","Garchomp","Froslass"]),
T33("pikalytics-kotori","Kotori","Pikalytics","https://www.pikalytics.com/topteams","2026-12-12",["Gengar","Rillaboom","Politoed","Swampert","Incineroar","Vivillon"]),
T33("pikalytics-mehrzweckkarton","MehrzweckKarton","Pikalytics","https://www.pikalytics.com/topteams","2026-12-12",["Regidrago","Whimsicott","Indeedee","Sneasler","Metagross","Basculegion"]),
T33("pikalytics-tryyourbest-1","tryyourbest 1","Pikalytics","https://www.pikalytics.com/topteams","2026-12-13",["Rillaboom","Heatran","Raichu","Staraptor","Sylveon","Basculegion"]),
T33("pikalytics-cofla-24","Cofla 24","Pikalytics","https://www.pikalytics.com/topteams","2026-12-16",["Primarina","Dragapult","Sneasler","Scovillain","Farigiraf","Kingambit"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CE: Pikalytics topteams. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("pikalytics-j29reborn","j29reborn","Pikalytics","https://www.pikalytics.com/topteams","2026-12-10",["Delphox","Staraptor","Regidrago","Gholdengo","Whimsicott","Farigiraf"]),
T33("pikalytics-chomuske","Chomuske","Pikalytics","https://www.pikalytics.com/topteams","2026-12-13",["Sneasler","Rillaboom","Garchomp","Kingambit","Sylveon","Sableye"]),
T33("pikalytics-cueshissj","CueshiSsj","Pikalytics","https://www.pikalytics.com/topteams","2026-12-02",["Latias","Rillaboom","Incineroar","Floette-Eternal","Gholdengo","Terrakion"]),
T33("pikalytics-t-atr-lufa","T-ATR Lufa","Pikalytics","https://www.pikalytics.com/topteams","2026-12-07",["Salamence","Rillaboom","Heatran","Raichu","Incineroar","Primarina"]),
T33("pikalytics-raincastle","Raincastle","Pikalytics","https://www.pikalytics.com/topteams","2026-12-11",["Rillaboom","Staraptor","Raichu","Primarina","Heatran","Dragapult"]),
T33("pikalytics-katabo","katabo","Pikalytics","https://www.pikalytics.com/topteams","2026-12-13",["Floette-Eternal","Incineroar","Rillaboom","Regieleki","Garchomp","Basculegion"]),
T33("pikalytics-begonia17","Begonia17","Pikalytics","https://www.pikalytics.com/topteams","2026-12-15",["Meganium","Latios","Raichu","Heatran","Aerodactyl","Basculegion"]),
T33("pikalytics-storm2184","Storm2184","Pikalytics","https://www.pikalytics.com/topteams","2026-12-05",["Gardevoir","Indeedee","Archaludon","Pelipper","Regidrago","Talonflame"]),
T33("pikalytics-gamervision","gamervision","Pikalytics","https://www.pikalytics.com/topteams","2026-12-17",["Klefki","Pidgeot","Chimecho","Scrafty","Zangoose","Chandelure"]),
T33("pikalytics-raj-vikram","Raj vikram","Pikalytics","https://www.pikalytics.com/topteams","2026-12-09",["Regidrago","Whimsicott","Gholdengo","Charizard","Rillaboom","Sneasler"]),
T33("pikalytics-vinz99","Vinz99","Pikalytics","https://www.pikalytics.com/topteams","2026-12-05",["Charizard","Venusaur","Garchomp","Basculegion","Farigiraf","Whimsicott"]),
T33("pikalytics-scarlett01","Scarlett01","Pikalytics","https://www.pikalytics.com/topteams","2026-12-02",["Latias","Rillaboom","Incineroar","Sneasler","Heatran","Primarina"]),
T33("pikalytics-italo-muniz","Ítalo Muniz","Pikalytics","https://www.pikalytics.com/topteams","2026-12-13",["Froslass","Garchomp","Heatran","Rillaboom","Sneasler","Primarina"]),
T33("pikalytics-raventually","raventually","Pikalytics","https://www.pikalytics.com/topteams","2026-12-16",["Froslass","Regice","Regieleki","Heatran","Basculegion","Scrafty"]),
T33("pikalytics-lethal21","Lethal21","Pikalytics","https://www.pikalytics.com/topteams","2026-12-07",["Charizard","Talonflame","Regidrago","Gyarados","Rillaboom","Sneasler"]),
T33("pikalytics-farigiboy","FarigiBoy","Pikalytics","https://www.pikalytics.com/topteams","2026-12-03",["Garchomp","Venusaur","Incineroar","Charizard","Toxapex","Sylveon"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CF: Pikalytics topteams. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("pikalytics-scarlett01-b","Scarlett01","Pikalytics","https://www.pikalytics.com/topteams","2026-12-16",["Golisopod","Raichu","Archaludon","Pelipper","Basculegion","Grimmsnarl"]),
T33("pikalytics-gs-joao-marcos","GS João Marcos","Pikalytics","https://www.pikalytics.com/topteams","2026-12-08",["Baxcalibur","Annihilape","Rillaboom","Ninetales-Alola","Palafin","Heatran"]),
T33("pikalytics-lollievgc","LollieVGC","Pikalytics","https://www.pikalytics.com/topteams","2026-12-06",["Farigiraf","Dragonite","Sinistcha","Heatran","Raichu","Kingambit"]),
T33("pikalytics-postar","Postar","Pikalytics","https://www.pikalytics.com/topteams","2026-12-08",["Floette-Eternal","Heatran","Latias","Rillaboom","Raichu","Basculegion"]),
T33("pikalytics-justemarco","JusteMarco","Pikalytics","https://www.pikalytics.com/topteams","2026-12-14",["Heatran","Rillaboom","Primarina","Tyranitar","Excadrill","Salamence"]),
T33("pikalytics-dartsvgc","dartsvgc","Pikalytics","https://www.pikalytics.com/topteams","2026-12-11",["Whimsicott","Terrakion","Annihilape","Maushold","Golisopod","Typhlosion-Hisui"]),
T33("pikalytics-kst-kampfi","KST KAMPFI","Pikalytics","https://www.pikalytics.com/topteams","2026-12-15",["Floette-Eternal","Sneasler","Incineroar","Sinistcha","Kingambit","Basculegion"]),
T33("pikalytics-angelo6710","Angelo6710","Pikalytics","https://www.pikalytics.com/topteams","2026-12-02",["Latias","Heatran","Rillaboom","Sneasler","Kingambit","Regidrago"]),
T33("pikalytics-lorcylovesyou","lorcylovesyou","Pikalytics","https://www.pikalytics.com/topteams","2026-12-16",["Basculegion","Rillaboom","Heatran","Sneasler","Salamence","Kingambit"]),
T33("pikalytics-pomelo","Pomelo","Pikalytics","https://www.pikalytics.com/topteams","2026-12-09",["Primarina","Latias","Sneasler","Rillaboom","Raichu","Heatran"]),
T33("pikalytics-byte-v24","byte_v24","Pikalytics","https://www.pikalytics.com/topteams","2026-12-08",["Froslass","Glaceon","Incineroar","Rillaboom","Sneasler","Primarina"]),
T33("pikalytics-philip9804","Philip9804","Pikalytics","https://www.pikalytics.com/topteams","2026-12-10",["Garchomp","Rillaboom","Heatran","Primarina","Sneasler","Farigiraf"]),
T33("pikalytics-hamptr","hamptr","Pikalytics","https://www.pikalytics.com/topteams","2026-12-10",["Farigiraf","Camerupt","Primarina","Raichu","Incineroar","Rillaboom"]),
T33("pikalytics-pokereplay","PokeReplay","Pikalytics","https://www.pikalytics.com/topteams","2026-12-12",["Incineroar","Rillaboom","Floette-Eternal","Regidrago","Sneasler","Kingambit"]),
T33("pikalytics-begonia17-b","Begonia17","Pikalytics","https://www.pikalytics.com/topteams","2026-12-17",["Raichu","Pelipper","Archaludon","Golisopod","Grimmsnarl","Basculegion"]),
T33("pikalytics-thephil","ThePhil","Pikalytics","https://www.pikalytics.com/topteams","2026-12-13",["Staraptor","Heatran","Primarina","Rillaboom","Gholdengo","Raichu"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CG: Pikalytics topteams. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("pikalytics-kst-kampfi-b","KST KAMPFI","Pikalytics","https://www.pikalytics.com/topteams","2026-12-11",["Latias","Floette-Eternal","Rillaboom","Incineroar","Gholdengo","Terrakion"]),
T33("pikalytics-hana-vgc","Hana VGC","Pikalytics","https://www.pikalytics.com/topteams","2026-12-13",["Gardevoir","Indeedee-F","Sneasler","Dragapult","Kingambit","Corviknight"]),
T33("pikalytics-zekkou","Zekkou","Pikalytics","https://www.pikalytics.com/topteams","2026-12-11",["Golisopod","Politoed","Raichu","Arcanine-Hisui","Regidrago","Primarina"]),
T33("pikalytics-icesoul","Icesoul","Pikalytics","https://www.pikalytics.com/topteams","2026-12-12",["Gardevoir","Indeedee-F","Sneasler","Milotic","Incineroar","Rillaboom"]),
T33("pikalytics-kuro","Kuro","Pikalytics","https://www.pikalytics.com/topteams","2026-12-14",["Mawile","Farigiraf","Rillaboom","Garchomp","Basculegion","Incineroar"]),
T33("pikalytics-gabeeel-b","Gabeeel","Pikalytics","https://www.pikalytics.com/topteams","2026-12-16",["Salamence","Rillaboom","Incineroar","Primarina","Raichu","Heatran"]),
T33("pikalytics-t-atr-lufa-b","T-ATR Lufa","Pikalytics","https://www.pikalytics.com/topteams","2026-12-14",["Arcanine-Hisui","Regidrago","Staraptor","Gholdengo","Kingambit","Whimsicott"]),
T33("pikalytics-hana-vgc-b","Hana VGC","Pikalytics","https://www.pikalytics.com/topteams","2026-12-06",["Gardevoir","Indeedee-F","Dragapult","Sneasler","Corviknight","Raichu"]),
T33("pikalytics-marcopla","Marcopla","Pikalytics","https://www.pikalytics.com/topteams","2026-12-10",["Pelipper","Archaludon","Garchomp","Grimmsnarl","Basculegion","Raichu"]),
T33("pikalytics-elvys","Elvys","Pikalytics","https://www.pikalytics.com/topteams","2026-12-07",["Kingambit","Rillaboom","Primarina","Dragapult","Regieleki","Sneasler"]),
T33("pikalytics-thephil-b","ThePhil","Pikalytics","https://www.pikalytics.com/topteams","2026-12-09",["Kingambit","Froslass","Regieleki","Heatran","Rillaboom","Primarina"]),
T33("pikalytics-kst-kampfi-c","KST KAMPFI","Pikalytics","https://www.pikalytics.com/topteams","2026-12-05",["Rillaboom","Incineroar","Floette-Eternal","Basculegion","Sneasler","Regidrago"]),
T33("pikalytics-gabeeel-c","Gabeeel","Pikalytics","https://www.pikalytics.com/topteams","2026-12-07",["Heatran","Rillaboom","Ninetales-Alola","Basculegion","Staraptor","Raichu"]),
T33("pikalytics-begonia17-c","Begonia17","Pikalytics","https://www.pikalytics.com/topteams","2026-12-13",["Regieleki","Heatran","Rillaboom","Basculegion","Staraptor","Garchomp"]),
T33("pikalytics-storm2184-b","Storm2184","Pikalytics","https://www.pikalytics.com/topteams","2026-12-10",["Gardevoir","Indeedee","Archaludon","Pelipper","Regidrago","Raichu"]),
T33("pikalytics-migu","Migu","Pikalytics","https://www.pikalytics.com/topteams","2026-12-04",["Rillaboom","Regieleki","Basculegion","Heatran","Staraptor","Farigiraf"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CH: crob.at p.1 torneos. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-hmaz77-p1","Hmaz77_","crob.at","https://crob.at/teams/vgc?page=1","2026-12-07",["Heatran","Gardevoir","Indeedee-F","Whimsicott","Basculegion","Regidrago"]),
T33("crob-vsimont95-p1","VSimont95","crob.at","https://crob.at/teams/vgc?page=1","2026-12-07",["Beedrill","Heatran","Regidrago","Farigiraf","Rillaboom","Whimsicott"]),
T33("crob-fuiynb-p1","FuiYnb","crob.at","https://crob.at/teams/vgc?page=1","2026-12-14",["Polteageist","Incineroar","Rillaboom","Archaludon","Floette-Eternal","Sableye"]),
T33("crob-idkvgc19-p1","IdkVgc19","crob.at","https://crob.at/teams/vgc?page=1","2026-12-07",["Froslass","Regice","Basculegion","Sneasler","Heatran","Pawmot"]),
T33("crob-michael-kelsch-p1","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=1","2026-12-14",["Raichu","Armarouge","Terrakion","Primarina","Salamence","Maushold"]),
T33("crob-thepenglin-p1","ThePenglin","crob.at","https://crob.at/teams/vgc?page=1","2026-12-15",["Regieleki","Raichu","Latias","Heatran","Incineroar","Ninetales-Alola"]),
T33("crob-kingnoahc17-p1","KingNoahC17","crob.at","https://crob.at/teams/vgc?page=1","2026-12-14",["Archaludon","Grimmsnarl","Charizard","Basculegion","Farigiraf","Venusaur"]),
T33("crob-michael-kelsch-b-p1","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=1","2026-12-15",["Tatsugiri","Golurk","Arcanine","Sneasler","Ninetales-Alola","Farigiraf"]),
T33("crob-jackg311111-p1","Jackg311111","crob.at","https://crob.at/teams/vgc?page=1","2026-12-15",["Tatsugiri-Droopy","Delphox","Dondozo","Sinistcha","Sneasler","Kingambit"]),
T33("crob-mao-harada-p1","Mao Harada","crob.at","https://crob.at/teams/vgc?page=1","2026-12-15",["Heatran","Raichu","Staraptor","Primarina","Rillaboom","Farigiraf"]),
T33("crob-piyolily145-p1","PiyoLily145","crob.at","https://crob.at/teams/vgc?page=1","2026-12-07",["Rillaboom","Kommo-o","Flamigo","Latias","Tatsugiri-Stretchy","Dondozo"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CI: crob.at p.2. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-stefano-greppi-p2","Stefano Greppi","crob.at","https://crob.at/teams/vgc?page=2","2026-12-14",["Grumpig","Charizard","Incineroar","Tsareena","Sneasler","Grimmsnarl"]),
T33("crob-xanderagian-p2","XanderAgian","crob.at","https://crob.at/teams/vgc?page=2","2026-12-07",["Heatran","Basculegion","Floette-Eternal","Rillaboom","Sneasler","Latios"]),
T33("crob-michael-kelsch-p2","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=2","2026-12-14",["Zangoose","Primarina","Farigiraf","Rillaboom","Ampharos","Incineroar"]),
T33("crob-xena-p2","Xena","crob.at","https://crob.at/teams/vgc?page=2","2026-12-07",["Charizard","Gengar","Regidrago","Rillaboom","Whimsicott","Terrakion"]),
T33("crob-eisuke-nakayama-p2","Eisuke Nakayama","crob.at","https://crob.at/teams/vgc?page=2","2026-12-07",["Froslass","Regieleki","Rillaboom","Heatran","Kingambit","Salamence"]),
T33("crob-nico-davide-cognetta-p2","Nico Davide Cognetta","crob.at","https://crob.at/teams/vgc?page=2","2026-12-14",["Froslass","Regice","Garchomp","Arcanine-Hisui","Sneasler","Rillaboom"]),
T33("crob-michael-kelsch-b-p2","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=2","2026-12-07",["Heatran","Primarina","Rillaboom","Dragapult","Glimmora","Staraptor"]),
T33("crob-obyaourt-p2","obyaourt","crob.at","https://crob.at/teams/vgc?page=2","2026-12-07",["Heatran","Rillaboom","Incineroar","Sylveon","Froslass","Regidrago"]),
T33("crob-voidvgc-p2","VoidVGC","crob.at","https://crob.at/teams/vgc?page=2","2026-12-14",["Tatsugiri-Stretchy","Incineroar","Rillaboom","Sneasler","Floette-Eternal","Gholdengo"]),
T33("crob-biggiecssbu-p2","BiggieCSSBU","crob.at","https://crob.at/teams/vgc?page=2","2026-12-07",["Froslass","Regidrago","Incineroar","Rillaboom","Talonflame","Gholdengo"]),
T33("crob-motochika-nabeshima-p2","Motochika Nabeshima","crob.at","https://crob.at/teams/vgc?page=2","2026-12-07",["Regidrago","Heatran","Whimsicott","Garchomp","Charizard","Rillaboom"]),
T33("crob-myoru-4646-p2","myoru_4646","crob.at","https://crob.at/teams/vgc?page=2","2026-12-07",["Regieleki","Heatran","Garchomp","Sneasler","Rillaboom","Floette-Eternal"]),
T33("crob-gardevoir-377-p2","Gardevoir_377","crob.at","https://crob.at/teams/vgc?page=2","2026-12-14",["Floette-Eternal","Incineroar","Rillaboom","Grumpig","Tatsugiri-Droopy","Indeedee-F"]),
T33("crob-justin-cerioni-p2","Justin Cerioni","crob.at","https://crob.at/teams/vgc?page=2","2026-12-07",["Raichu","Sinistcha","Pelipper","Golisopod","Basculegion","Archaludon"]),
T33("crob-revzardvgc-p2","RevZardVGC","crob.at","https://crob.at/teams/vgc?page=2","2026-12-15",["Whimsicott","Terrakion","Rillaboom","Registeel","Milotic","Charizard"]),
T33("crob-hijito-kihara-p2","Hijito Kihara","crob.at","https://crob.at/teams/vgc?page=2","2026-12-07",["Kingambit","Liepard","Rillaboom","Regidrago","Gholdengo","Farigiraf"]),
T33("crob-yuriquars-p2","yuriquars","crob.at","https://crob.at/teams/vgc?page=2","2026-12-07",["Primarina","Rillaboom","Heatran","Raichu","Gengar","Mamoswine"]),
T33("crob-osusipoke-p2","osusipoke","crob.at","https://crob.at/teams/vgc?page=2","2026-12-07",["Charizard","Froslass","Whimsicott","Regidrago","Heatran","Rillaboom"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CJ: crob.at p.3. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-flavio-liccardo-p3","Flavio Liccardo","crob.at","https://crob.at/teams/vgc?page=3","2026-12-14",["Indeedee-F","Armarouge","Sneasler","Regidrago","Tatsugiri-Droopy","Dondozo"]),
T33("crob-michael-kelsch-p3","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=3","2026-12-14",["Garchomp","Sinistcha","Heatran","Floette-Eternal","Rillaboom","Basculegion"]),
T33("crob-michael-kelsch-b-p3","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=3","2026-12-14",["Dragapult","Incineroar","Rillaboom","Basculegion","Floette-Eternal","Kingambit"]),
T33("crob-michael-kelsch-c-p3","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=3","2026-12-14",["Dragapult","Incineroar","Rillaboom","Floette-Eternal","Basculegion","Sneasler"]),
T33("crob-dionis-yakunin-p3","Dionis Yakunin","crob.at","https://crob.at/teams/vgc?page=3","2026-12-14",["Floette-Eternal","Basculegion","Rillaboom","Incineroar","Sneasler","Salamence"]),
T33("crob-michael-kelsch-d-p3","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=3","2026-12-14",["Dragapult","Incineroar","Rillaboom","Floette-Eternal","Basculegion","Raichu"]),
T33("crob-henry-carrillo-p3","Henry Carrillo","crob.at","https://crob.at/teams/vgc?page=3","2026-12-07",["Gardevoir","Indeedee-F","Regidrago","Golisopod","Sneasler","Basculegion"]),
T33("crob-tatsuro-sakurai-p3","Tatsuro Sakurai","crob.at","https://crob.at/teams/vgc?page=3","2026-12-07",["Heatran","Garchomp","Regieleki","Basculegion","Rillaboom","Ninetales-Alola"]),
T33("crob-osusipoke-p3","osusipoke","crob.at","https://crob.at/teams/vgc?page=3","2026-12-07",["Regidrago","Whimsicott","Heatran","Rillaboom","Charizard","Froslass"]),
T33("crob-jeremy-figarola-p3","Jeremy Figarola","crob.at","https://crob.at/teams/vgc?page=3","2026-12-07",["Mawile","Farigiraf","Rillaboom","Garchomp","Basculegion","Incineroar"]),
T33("crob-jeremy-figarola-b-p3","Jeremy Figarola","crob.at","https://crob.at/teams/vgc?page=3","2026-12-07",["Gardevoir","Indeedee-F","Sneasler","Milotic","Incineroar","Rillaboom"]),
T33("crob-osusipoke-b-p3","osusipoke","crob.at","https://crob.at/teams/vgc?page=3","2026-12-07",["Heatran","Rillaboom","Basculegion","Regieleki","Staraptor","Garchomp"]),
T33("crob-michael-kelsch-e-p3","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=3","2026-12-14",["Rillaboom","Heatran","Basculegion","Sneasler","Floette-Eternal","Latios"]),
T33("crob-kohki-mizuno-p3","Kohki Mizuno","crob.at","https://crob.at/teams/vgc?page=3","2026-12-07",["Regieleki","Heatran","Rillaboom","Floette-Eternal","Sneasler","Basculegion"]),
T33("crob-crowley-p3","Crowley","crob.at","https://crob.at/teams/vgc?page=3","2026-12-07",["Froslass","Regieleki","Rillaboom","Heatran","Sneasler","Primarina"]),
T33("crob-seiya-kamimura-p3","Seiya Kamimura","crob.at","https://crob.at/teams/vgc?page=3","2026-12-07",["Salamence","Rillaboom","Heatran","Raichu","Incineroar","Primarina"]),
T33("crob-osusipoke-c-p3","osusipoke","crob.at","https://crob.at/teams/vgc?page=3","2026-12-07",["Rillaboom","Heatran","Basculegion","Regieleki","Staraptor","Floette-Eternal"]),
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CK: crob.at p.4. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-andrew-krebs-p4","Andrew Krebs","crob.at","https://crob.at/teams/vgc?page=4","2026-12-14",["Whimsicott","Regidrago","Charizard","Mamoswine","Kingambit","Sneasler"]),
T33("crob-ayasakura-v-p4","Ayasakura_V","crob.at","https://crob.at/teams/vgc?page=4","2026-12-07",["Regieleki","Sneasler","Rillaboom","Raichu","Milotic","Salamence"]),
T33("crob-denryu-ampharos-p4","denryu_ampharos","crob.at","https://crob.at/teams/vgc?page=4","2026-12-14",["Whimsicott","Regidrago","Indeedee-F","Gardevoir","Charizard","Sneasler"]),
T33("crob-kuro-lilligant-p4","Kuro_lilligant","crob.at","https://crob.at/teams/vgc?page=4","2026-12-07",["Froslass","Raichu","Regieleki","Pelipper","Archaludon","Sneasler"]),
T33("crob-alex-soto-p4","Alex Soto","crob.at","https://crob.at/teams/vgc?page=4","2026-12-07",["Regigigas","Regirock","Regice","Registeel","Regieleki","Regidrago"]),
T33("crob-supernovavgc-p4","SuperNovaVGC_","crob.at","https://crob.at/teams/vgc?page=4","2026-12-07",["Froslass","Sableye","Swampert","Pelipper","Sneasler","Archaludon"]),
T33("crob-blastboi64-p4","blastboi64","crob.at","https://crob.at/teams/vgc?page=4","2026-12-14",["Dragapult","Rillaboom","Regieleki","Heatran","Sneasler","Floette-Eternal"]),
T33("crob-michael-kelsch-p4","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=4","2026-12-07",["Latias","Basculegion","Lycanroc-Dusk","Kingambit","Sneasler","Meganium"]),
T33("crob-andrew-yap-p4","Andrew Yap","crob.at","https://crob.at/teams/vgc?page=4","2026-12-15",["Whimsicott","Charizard","Garchomp","Sneasler","Gardevoir","Indeedee-F"]),
T33("crob-homura-kurenai-p4","homura_kurenai_","crob.at","https://crob.at/teams/vgc?page=4","2026-12-07",["Regidrago","Regieleki","Indeedee-F","Metagross","Sneasler","Basculegion"]),
T33("crob-cynthmiloticvgc-p4","cynthmiloticvgc","crob.at","https://crob.at/teams/vgc?page=4","2026-12-14",["Floette-Eternal","Camerupt","Farigiraf","Milotic","Rillaboom","Regieleki"]),
T33("crob-mrbozzssb-p4","MrbozzSSB","crob.at","https://crob.at/teams/vgc?page=4","2026-12-07",["Venusaur","Farigiraf","Incineroar","Primarina","Salamence","Kingambit"]),
T33("crob-chyr-wei-p4","Chyr Wei","crob.at","https://crob.at/teams/vgc?page=4","2026-12-07",["Charizard","Glimmora","Whimsicott","Metagross","Indeedee-F","Regidrago"]),
T33("crob-darth-aaronvgc-p4","darth_aaronvgc","crob.at","https://crob.at/teams/vgc?page=4","2026-12-07",["Garchomp","Meganium","Grimmsnarl","Pelipper","Archaludon","Basculegion"]),
T33("crob-shintaro-amemiya-p4","Shintaro Amemiya","crob.at","https://crob.at/teams/vgc?page=4","2026-12-07",["Indeedee-F","Gardevoir","Charizard","Whimsicott","Zangoose","Regidrago"]),
T33("crob-pathogenvgc-p4","PathogenVGC","crob.at","https://crob.at/teams/vgc?page=4","2026-12-14",["Baxcalibur","Regidrago","Regieleki","Rillaboom","Volcarona","Farigiraf"]),
T33("crob-emir-abdulovski-p4","Emir Abdulovski","crob.at","https://crob.at/teams/vgc?page=4","2026-12-07",["Dondozo","Tatsugiri-Stretchy","Pelipper","Archaludon","Raichu","Gholdengo"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CL: crob.at p.5. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-justjack-21-p5","JustJack_21","crob.at","https://crob.at/teams/vgc?page=5","2026-12-14",["Regidrago","Heatran","Whimsicott","Primarina","Sneasler","Indeedee-F"]),
T33("crob-supernovavgc-p5","SuperNovaVGC_","crob.at","https://crob.at/teams/vgc?page=5","2026-12-07",["Golisopod","Archaludon","Pelipper","Raichu","Terrakion","Whimsicott"]),
T33("crob-johnnychiou36-p5","johnnychiou36","crob.at","https://crob.at/teams/vgc?page=5","2026-12-07",["Raichu","Camerupt","Incineroar","Rillaboom","Primarina","Farigiraf"]),
T33("crob-zach-knight-p5","Zach Knight","crob.at","https://crob.at/teams/vgc?page=5","2026-12-14",["Meganium","Arcanine-Hisui","Kingambit","Whimsicott","Charizard","Sneasler"]),
T33("crob-korudan-p5","Korudan_","crob.at","https://crob.at/teams/vgc?page=5","2026-12-07",["Metagross","Indeedee-F","Basculegion-F","Rillaboom","Armarouge","Hatterene"]),
T33("crob-fairteew-p5","Fairteew","crob.at","https://crob.at/teams/vgc?page=5","2026-12-07",["Latias","Heatran","Rillaboom","Incineroar","Basculegion","Sneasler"]),
T33("crob-aaron-zheng-p5","Aaron Zheng","crob.at","https://crob.at/teams/vgc?page=5","2026-12-07",["Salamence","Tyranitar","Excadrill","Zangoose","Heatran","Milotic"]),
T33("crob-trick-room-p5","Trick Room","crob.at","https://crob.at/teams/vgc?page=5","2026-12-14",["Maushold","Archaludon","Pelipper","Dragonite","Golisopod","Basculegion"]),
T33("crob-shine222exp-p5","SHINE222exp","crob.at","https://crob.at/teams/vgc?page=5","2026-12-07",["Chimecho","Whimsicott","Hawlucha","Garchomp","Heatran","Cryogonal"]),
T33("crob-yosuke-takayanagi-p5","Yosuke Takayanagi","crob.at","https://crob.at/teams/vgc?page=5","2026-12-14",["Heatran","Rillaboom","Metagross","Sneasler","Mimikyu","Dragonite"]),
T33("crob-amikam-lm-p5","amikam_lm","crob.at","https://crob.at/teams/vgc?page=5","2026-12-07",["Regigigas","Whimsicott","Latias","Aegislash","Heatran","Rillaboom"]),
T33("crob-federico-camporesi-p5","Federico Camporesi","crob.at","https://crob.at/teams/vgc?page=5","2026-12-07",["Regidrago","Whimsicott","Staraptor","Incineroar","Gholdengo","Raichu"]),
T33("crob-nicholas-clark-p5","Nicholas Clark","crob.at","https://crob.at/teams/vgc?page=5","2026-12-14",["Indeedee","Sneasler","Regidrago","Zoroark-Hisui","Corviknight","Raichu"]),
T33("crob-yamasho-p5","yamasho","crob.at","https://crob.at/teams/vgc?page=5","2026-12-07",["Zangoose","Farigiraf","Camerupt","Primarina","Regieleki","Rillaboom"]),
T33("crob-nexonus1-p5","nexonus1","crob.at","https://crob.at/teams/vgc?page=5","2026-12-07",["Rillaboom","Froslass","Heatran","Whimsicott","Regidrago","Garchomp"]),
T33("crob-yw-tatsu-p5","yw_tatsu","crob.at","https://crob.at/teams/vgc?page=5","2026-12-14",["Charizard","Garchomp","Whimsicott","Basculegion","Kingambit","Venusaur"]),
T33("crob-endrik8710-p5","endrik8710","crob.at","https://crob.at/teams/vgc?page=5","2026-12-07",["Salamence","Raichu","Rillaboom","Sneasler","Primarina","Heatran"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CM: crob.at p.6. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-pedro-pedemonte-p6","Pedro Pedemonte","crob.at","https://crob.at/teams/vgc?page=6","2026-12-14",["Archaludon","Grimmsnarl","Charizard","Venusaur","Garchomp","Pelipper"]),
T33("crob-thepenglin-p6","ThePenglin","crob.at","https://crob.at/teams/vgc?page=6","2026-12-07",["Regidrago","Whimsicott","Charizard","Sneasler","Kingambit","Mamoswine"]),
T33("crob-alexander-borgmann-p6","Alexander Borgmann","crob.at","https://crob.at/teams/vgc?page=6","2026-12-14",["Heatran","Regidrago","Whimsicott","Basculegion","Charizard","Farigiraf"]),
T33("crob-michael-kelsch-p6","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=6","2026-12-07",["Heatran","Regidrago","Whimsicott","Sneasler","Charizard","Mamoswine"]),
T33("crob-tatsuro-sakurai-p6","Tatsuro Sakurai","crob.at","https://crob.at/teams/vgc?page=6","2026-12-07",["Whimsicott","Regidrago","Charizard","Mamoswine","Kingambit","Sneasler"]),
T33("crob-michael-kelsch-b-p6","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=6","2026-12-07",["Regidrago","Charizard","Whimsicott","Sneasler","Indeedee-F","Gardevoir"]),
T33("crob-michael-kelsch-c-p6","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=6","2026-12-07",["Whimsicott","Regidrago","Charizard","Indeedee-F","Gardevoir","Sneasler"]),
T33("crob-antonio-marco-p6","Antonio Marco","crob.at","https://crob.at/teams/vgc?page=6","2026-12-14",["Kingambit","Farigiraf","Dondozo","Tatsugiri-Stretchy","Heatran","Rillaboom"]),
T33("crob-michael-kelsch-d-p6","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=6","2026-12-07",["Whimsicott","Regidrago","Charizard","Sneasler","Mamoswine","Kingambit"]),
T33("crob-sousuke-muramatsu-p6","Sousuke Muramatsu","crob.at","https://crob.at/teams/vgc?page=6","2026-12-07",["Whimsicott","Charizard","Regidrago","Sneasler","Kingambit","Mamoswine"]),
T33("crob-michael-kelsch-e-p6","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=6","2026-12-07",["Whimsicott","Regidrago","Charizard","Sneasler","Indeedee-F","Mamoswine"]),
T33("crob-riggle-p6","Riggle","crob.at","https://crob.at/teams/vgc?page=6","2026-12-14",["Sableye","Meganium","Rillaboom","Basculegion","Farigiraf","Archaludon"]),
T33("crob-michael-kelsch-f-p6","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=6","2026-12-07",["Whimsicott","Regidrago","Charizard","Sneasler","Basculegion","Mamoswine"]),
T33("crob-henry-carrillo-p6","Henry Carrillo","crob.at","https://crob.at/teams/vgc?page=6","2026-12-07",["Whimsicott","Regidrago","Charizard","Sneasler","Mamoswine","Basculegion"]),
T33("crob-yamasho-p6","yamasho","crob.at","https://crob.at/teams/vgc?page=6","2026-12-07",["Metagross","Regidrago","Whimsicott","Charizard","Sneasler","Indeedee"]),
T33("crob-michael-kelsch-g-p6","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=6","2026-12-07",["Whimsicott","Regidrago","Charizard","Sneasler","Indeedee-F","Garchomp"]),
T33("crob-nicola-boscolo-p6","Nicola Boscolo","crob.at","https://crob.at/teams/vgc?page=6","2026-12-14",["Tyranitar","Excadrill","Charizard","Sneasler","Rillaboom","Whimsicott"]),
T33("crob-hiroyuki-kondo-p6","Hiroyuki Kondo","crob.at","https://crob.at/teams/vgc?page=6","2026-12-07",["Whimsicott","Regidrago","Charizard","Sneasler","Metagross","Indeedee-F"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CN: crob.at p.7. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-ling-p7","Ling","crob.at","https://crob.at/teams/vgc?page=7","2026-12-07",["Gengar","Dondozo","Tatsugiri","Floette-Eternal","Incineroar","Rillaboom"]),
T33("crob-blake-falls-p7","Blake Falls","crob.at","https://crob.at/teams/vgc?page=7","2026-12-07",["Regieleki","Tatsugiri-Droopy","Rillaboom","Incineroar","Farigiraf","Mawile"]),
T33("crob-roarboy-yami-p7","RoarBoy_Yami","crob.at","https://crob.at/teams/vgc?page=7","2026-12-14",["Froslass","Heatran","Rillaboom","Pelipper","Primarina","Farigiraf"]),
T33("crob-andrew-krebs-p7","Andrew Krebs","crob.at","https://crob.at/teams/vgc?page=7","2026-12-07",["Raichu","Mamoswine","Rillaboom","Primarina","Heatran","Staraptor"]),
T33("crob-sconet-p7","sconet","crob.at","https://crob.at/teams/vgc?page=7","2026-12-15",["Regieleki","Clefable","Dragapult","Scovillain","Ninetales-Alola","Heatran"]),
T33("crob-chaldavgc-p7","Chaldavgc","crob.at","https://crob.at/teams/vgc?page=7","2026-12-07",["Indeedee-F","Armarouge","Dondozo","Annihilape","Latios","Tatsugiri"]),
T33("crob-kiwamu-endo-p7","Kiwamu Endo","crob.at","https://crob.at/teams/vgc?page=7","2026-12-07",["Heatran","Rillaboom","Salamence","Farigiraf","Primarina","Sneasler"]),
T33("crob-rixohbambinogo-p7","RixohbambinoGo","crob.at","https://crob.at/teams/vgc?page=7","2026-12-14",["Staraptor","Whimsicott","Glimmora","Kingambit","Rillaboom","Primarina"]),
T33("crob-otegure-p7","otegure","crob.at","https://crob.at/teams/vgc?page=7","2026-12-07",["Glimmora","Dondozo","Tatsugiri","Garchomp","Kangaskhan","Rillaboom"]),
T33("crob-ogura-anon-p7","ogura_anon","crob.at","https://crob.at/teams/vgc?page=7","2026-12-14",["Golisopod","Whimsicott","Regidrago","Primarina","Garchomp","Basculegion"]),
T33("crob-slimvalivgc-p7","SlimValiVGC","crob.at","https://crob.at/teams/vgc?page=7","2026-12-07",["Floette-Eternal","Incineroar","Rillaboom","Basculegion","Espathra","Heatran"]),
T33("crob-aaron-zheng-p7","Aaron Zheng","crob.at","https://crob.at/teams/vgc?page=7","2026-12-07",["Latias","Heatran","Greninja","Rillaboom","Ninetales-Alola","Sneasler"]),
T33("crob-renijou-p7","renijou_","crob.at","https://crob.at/teams/vgc?page=7","2026-12-14",["Typhlosion-Hisui","Regidrago","Primarina","Tsareena","Whimsicott","Glimmora"]),
T33("crob-czechmatevgc-p7","czechmatevgc","crob.at","https://crob.at/teams/vgc?page=7","2026-12-07",["Gengar","Incineroar","Rillaboom","Dondozo","Tatsugiri","Pawmot"]),
T33("crob-dubiousbulb1033-p7","dubiousbulb1033","crob.at","https://crob.at/teams/vgc?page=7","2026-12-14",["Sneasler","Metagross","Basculegion","Whimsicott","Regidrago","Incineroar"]),
T33("crob-hammockpokemon-p7","hammockpokemon","crob.at","https://crob.at/teams/vgc?page=7","2026-12-07",["Incineroar","Regidrago","Dondozo","Tatsugiri-Stretchy","Gengar","Whimsicott"]),
T33("crob-aki-game0-p7","aki_game0","crob.at","https://crob.at/teams/vgc?page=7","2026-12-07",["Regigigas","Starmie","Grimmsnarl","Sinistcha","Archaludon","Dragapult"]),
T33("crob-yurin-p7","YURIN","crob.at","https://crob.at/teams/vgc?page=7","2026-12-07",["Maushold","Indeedee","Staraptor","Regidrago","Virizion","Camerupt"]),
T33("crob-shohei-kimura-p7","Shohei Kimura","crob.at","https://crob.at/teams/vgc?page=7","2026-12-14",["Primarina","Sneasler","Armarouge","Salamence","Regidrago","Indeedee-F"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CO: crob.at p.8. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-huanyu1229-p8","huanyu1229","crob.at","https://crob.at/teams/vgc?page=8","2026-12-07",["Staraptor","Whimsicott","Regidrago","Heatran","Primarina","Rillaboom"]),
T33("crob-anboxing-p8","anboxing","crob.at","https://crob.at/teams/vgc?page=8","2026-12-14",["Raichu","Ninetales-Alola","Gengar","Rillaboom","Maushold","Tauros-Paldea-Aqua"]),
T33("crob-ryota-otsubo-p8","Ryota Otsubo","crob.at","https://crob.at/teams/vgc?page=8","2026-12-07",["Farigiraf","Raichu","Greninja","Heatran","Rillaboom","Sylveon"]),
T33("crob-matteo-ghisini-p8","Matteo Ghisini","crob.at","https://crob.at/teams/vgc?page=8","2026-12-07",["Regieleki","Baxcalibur","Heatran","Rillaboom","Staraptor","Basculegion"]),
T33("crob-daniel-pioppi-p8","Daniel Pioppi","crob.at","https://crob.at/teams/vgc?page=8","2026-12-14",["Garchomp","Metagross","Incineroar","Rillaboom","Floette-Eternal","Basculegion"]),
T33("crob-michaelsgvgc-p8","michaelsgvgc","crob.at","https://crob.at/teams/vgc?page=8","2026-12-15",["Floette-Eternal","Incineroar","Rillaboom","Basculegion","Regieleki","Sneasler"]),
T33("crob-yuki-mpm-p8","yuki_mpm","crob.at","https://crob.at/teams/vgc?page=8","2026-12-07",["Staraptor","Whimsicott","Primarina","Heatran","Sinistcha","Regidrago"]),
T33("crob-mjpp24o-p8","MjPp24o","crob.at","https://crob.at/teams/vgc?page=8","2026-12-14",["Regieleki","Zangoose","Farigiraf","Dragonite","Gardevoir","Sneasler"]),
T33("crob-trevyahvgc-p8","trevyahvgc","crob.at","https://crob.at/teams/vgc?page=8","2026-12-07",["Salamence","Regidrago","Kingambit","Farigiraf","Sneasler","Camerupt"]),
T33("crob-brian-youm-p8","Brian Youm","crob.at","https://crob.at/teams/vgc?page=8","2026-12-07",["Gardevoir","Indeedee-F","Armarouge","Regidrago","Sneasler","Primarina"]),
T33("crob-hiroshi-onishi-p8","Hiroshi Onishi","crob.at","https://crob.at/teams/vgc?page=8","2026-12-07",["Incineroar","Salamence","Registeel","Rillaboom","Basculegion","Floette-Eternal"]),
T33("crob-aki-shibuya-p8","Aki Shibuya","crob.at","https://crob.at/teams/vgc?page=8","2026-12-14",["Froslass","Regice","Regieleki","Sneasler","Dondozo","Tatsugiri"]),
T33("crob-pai-yu-ping-p8","Pai Yu-Ping","crob.at","https://crob.at/teams/vgc?page=8","2026-12-07",["Whimsicott","Regidrago","Regigigas","Charizard","Malamar","Grafaiai"]),
T33("crob-shohei-kimura-p8","Shohei Kimura","crob.at","https://crob.at/teams/vgc?page=8","2026-12-07",["Regidrago","Sneasler","Whimsicott","Metagross","Indeedee-F","Basculegion-F"]),
T33("crob-federico-camporesi-p8","Federico Camporesi","crob.at","https://crob.at/teams/vgc?page=8","2026-12-14",["Regice","Froslass","Rillaboom","Heatran","Primarina","Sneasler"]),
T33("crob-nate-innocenti-p8","Nate Innocenti","crob.at","https://crob.at/teams/vgc?page=8","2026-12-07",["Meganium","Tatsugiri-Stretchy","Aerodactyl","Sneasler","Indeedee-F","Heatran"]),
T33("crob-yuta-ishigaki-p8","Yuta Ishigaki","crob.at","https://crob.at/teams/vgc?page=8","2026-12-14",["Charizard","Venusaur","Basculegion","Farigiraf","Incineroar","Regidrago"]),
T33("crob-thatkumeyuri-p8","ThatKumeyuri","crob.at","https://crob.at/teams/vgc?page=8","2026-12-07",["Staraptor","Heatran","Regidrago","Rillaboom","Farigiraf","Camerupt"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CP: crob.at p.9. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-ez-thflores-p9","Ez_ThFlores","crob.at","https://crob.at/teams/vgc?page=9","2026-12-15",["Farigiraf","Indeedee","Lucario","Sylveon","Camerupt","Manectric"]),
T33("crob-kyogrus24-p9","Kyogrus24","crob.at","https://crob.at/teams/vgc?page=9","2026-12-07",["Whimsicott","Staraptor","Regidrago","Gholdengo","Delphox","Tsareena"]),
T33("crob-mothalbete-p9","mothalbete","crob.at","https://crob.at/teams/vgc?page=9","2026-12-07",["Regieleki","Rillaboom","Froslass","Primarina","Heatran","Garchomp"]),
T33("crob-federico-camporesi-p9","Federico Camporesi","crob.at","https://crob.at/teams/vgc?page=9","2026-12-07",["Heatran","Sneasler","Rillaboom","Basculegion","Sylveon","Froslass"]),
T33("crob-mizusa-poke-p9","mizusa_poke","crob.at","https://crob.at/teams/vgc?page=9","2026-12-15",["Dragonite","Metagross","Meowscarada","Gengar","Archaludon","Pelipper"]),
T33("crob-wyatt-mcdonald-p9","Wyatt McDonald","crob.at","https://crob.at/teams/vgc?page=9","2026-12-07",["Basculegion","Raichu","Gholdengo","Incineroar","Regidrago","Whimsicott"]),
T33("crob-kiwamu-endo-p9","Kiwamu Endo","crob.at","https://crob.at/teams/vgc?page=9","2026-12-07",["Dragapult","Terrakion","Charizard","Kingambit","Farigiraf","Primarina"]),
T33("crob-amikam-lm-p9","amikam_lm","crob.at","https://crob.at/teams/vgc?page=9","2026-12-14",["Charizard","Whimsicott","Basculegion","Garchomp","Kingambit","Sneasler"]),
T33("crob-lolwtfitssam-p9","lolwtfitssam","crob.at","https://crob.at/teams/vgc?page=9","2026-12-07",["Clefable","Froslass","Garchomp","Rillaboom","Heatran","Regieleki"]),
T33("crob-matteo-ghisini-p9","Matteo Ghisini","crob.at","https://crob.at/teams/vgc?page=9","2026-12-14",["Froslass","Regice","Sneasler","Rillaboom","Heatran","Basculegion"]),
T33("crob-fairteew-p9","Fairteew","crob.at","https://crob.at/teams/vgc?page=9","2026-12-07",["Tatsugiri","Whimsicott","Gholdengo","Charizard","Garchomp","Incineroar"]),
T33("crob-ghira-p9","_Ghira_","crob.at","https://crob.at/teams/vgc?page=9","2026-12-07",["Latias","Heatran","Greninja","Rillaboom","Garchomp","Zangoose"]),
T33("crob-trevyahvgc-p9","trevyahvgc","crob.at","https://crob.at/teams/vgc?page=9","2026-12-07",["Froslass","Kingambit","Regidrago","Whimsicott","Blaziken","Basculegion"]),
T33("crob-tanobaumvgc-p9","TanobaumVGC","crob.at","https://crob.at/teams/vgc?page=9","2026-12-14",["Heatran","Rillaboom","Basculegion","Salamence","Regirock","Ninetales-Alola"]),
T33("crob-minopoke813-p9","minoPoke813","crob.at","https://crob.at/teams/vgc?page=9","2026-12-07",["Raichu","Whimsicott","Froslass","Rillaboom","Sneasler","Heatran"]),
T33("crob-shio1060-p9","Shio1060","crob.at","https://crob.at/teams/vgc?page=9","2026-12-07",["Charizard","Regidrago","Whimsicott","Garchomp","Sneasler","Glimmora"]),
T33("crob-96rh1no-to-v-p9","96rh1no_to_V","crob.at","https://crob.at/teams/vgc?page=9","2026-12-07",["Basculegion","Garchomp","Sneasler","Whimsicott","Kingambit","Charizard"]),
T33("crob-zazido02-p9","zazido02","crob.at","https://crob.at/teams/vgc?page=9","2026-12-14",["Pelipper","Archaludon","Garchomp","Mimikyu","Heatran","Rillaboom"]),
T33("crob-redluc2-p9","Redluc2","crob.at","https://crob.at/teams/vgc?page=9","2026-12-07",["Heatran","Regieleki","Salamence","Froslass","Sneasler","Rillaboom"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CQ: crob.at p.10. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-chompy-p10","Chompy","crob.at","https://crob.at/teams/vgc?page=10","2026-12-14",["Rillaboom","Froslass","Sneasler","Heatran","Regice","Regieleki"]),
T33("crob-yoshikazu-sawane-p10","Yoshikazu Sawane","crob.at","https://crob.at/teams/vgc?page=10","2026-12-07",["Basculegion","Zangoose","Farigiraf","Camerupt","Regidrago","Staraptor"]),
T33("crob-piyolily145-p10","PiyoLily145","crob.at","https://crob.at/teams/vgc?page=10","2026-12-07",["Armarouge","Indeedee-F","Whimsicott","Basculegion-F","Regidrago","Gardevoir"]),
T33("crob-homura-kurenai-p10","homura_kurenai_","crob.at","https://crob.at/teams/vgc?page=10","2026-12-07",["Palafin","Armarouge","Indeedee-F","Garchomp","Sneasler","Torkoal"]),
T33("crob-itsdrew-k-p10","itsDrew_K","crob.at","https://crob.at/teams/vgc?page=10","2026-12-14",["Porygon-Z","Rillaboom","Sneasler","Heatran","Garchomp","Basculegion"]),
T33("crob-heavy-bubbles-p10","Heavy_Bubbles","crob.at","https://crob.at/teams/vgc?page=10","2026-12-15",["Raichu","Incineroar","Rillaboom","Floette-Eternal","Volcarona","Basculegion"]),
T33("crob-arthuraguiar404-p10","arthuraguiar404","crob.at","https://crob.at/teams/vgc?page=10","2026-12-07",["Regieleki","Sneasler","Froslass","Dragonite","Kingambit","Rillaboom"]),
T33("crob-yunittogkms-p10","yunittogkms","crob.at","https://crob.at/teams/vgc?page=10","2026-12-14",["Regidrago","Metagross","Whimsicott","Indeedee","Sneasler","Basculegion-F"]),
T33("crob-yuma-suzuki-p10","Yuma Suzuki","crob.at","https://crob.at/teams/vgc?page=10","2026-12-07",["Farigiraf","Regidrago","Torkoal","Metagross","Sneasler","Venusaur"]),
T33("crob-aki-shibuya-p10","Aki Shibuya","crob.at","https://crob.at/teams/vgc?page=10","2026-12-07",["Dragonite","Heatran","Sylveon","Basculegion","Sneasler","Rillaboom"]),
T33("crob-maxketchum-p10","MaxKetchum_","crob.at","https://crob.at/teams/vgc?page=10","2026-12-14",["Whimsicott","Regidrago","Gholdengo","Rotom-Heat","Sceptile","Staraptor"]),
T33("crob-staxrigatoni-jude-p10","StaxRigatoni & jude_division","crob.at","https://crob.at/teams/vgc?page=10","2026-12-07",["Starmie","Talonflame","Floette-Eternal","Annihilape","Tinkaton","Flygon"]),
T33("crob-aki-shibuya-b-p10","Aki Shibuya","crob.at","https://crob.at/teams/vgc?page=10","2026-12-07",["Charizard","Garchomp","Whimsicott","Regidrago","Sylveon","Basculegion"]),
T33("crob-pika-unite333-p10","pika_unite333","crob.at","https://crob.at/teams/vgc?page=10","2026-12-14",["Garchomp","Basculegion","Golisopod","Pelipper","Archaludon","Heatran"]),
T33("crob-chuftib-p10","ChuftiB","crob.at","https://crob.at/teams/vgc?page=10","2026-12-07",["Tyranitar","Gliscor","Garchomp","Klefki","Rillaboom","Heatran"]),
T33("crob-luixens-p10","LuixenS","crob.at","https://crob.at/teams/vgc?page=10","2026-12-07",["Regidrago","Floette-Eternal","Gholdengo","Whimsicott","Rillaboom","Incineroar"]),
T33("crob-sarapoke0914-p10","Sarapoke0914","crob.at","https://crob.at/teams/vgc?page=10","2026-12-07",["Heatran","Garchomp","Regice","Froslass","Regieleki","Rillaboom"]),
T33("crob-ribe88-p10","ribe88","crob.at","https://crob.at/teams/vgc?page=10","2026-12-14",["Sneasler","Ninetales-Alola","Dondozo","Tatsugiri","Raichu","Heatran"]),
T33("crob-sahil-p10","Sahil","crob.at","https://crob.at/teams/vgc?page=10","2026-12-07",["Charizard","Liepard","Kingambit","Rillaboom","Cobalion","Dragonite"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CR: crob.at p.11. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-ryoma-okamoto-p11","Ryoma Okamoto","crob.at","https://crob.at/teams/vgc?page=11","2026-12-15",["Regidrago","Sneasler","Whimsicott","Charizard","Garchomp","Kingambit"]),
T33("crob-chaelvgc-p11","ChaelVGC","crob.at","https://crob.at/teams/vgc?page=11","2026-12-07",["Gengar","Incineroar","Politoed","Rillaboom","Dondozo","Tatsugiri"]),
T33("crob-abelpoke49r-p11","Abelpoke49R","crob.at","https://crob.at/teams/vgc?page=11","2026-12-07",["Charizard","Heatran","Torkoal","Farigiraf","Garchomp","Milotic"]),
T33("crob-toya-imazu-p11","Toya Imazu","crob.at","https://crob.at/teams/vgc?page=11","2026-12-07",["Dondozo","Tatsugiri-Droopy","Froslass","Regice","Kingambit","Glimmora"]),
T33("crob-poke-sky39-p11","Poke_Sky39","crob.at","https://crob.at/teams/vgc?page=11","2026-12-14",["Metagross","Regidrago","Indeedee-F","Whimsicott","Sneasler","Heatran"]),
T33("crob-0602yuya-p11","0602Yuya","crob.at","https://crob.at/teams/vgc?page=11","2026-12-07",["Regice","Froslass","Basculegion","Garchomp","Heatran","Primarina"]),
T33("crob-07tsy-p11","07tsy","crob.at","https://crob.at/teams/vgc?page=11","2026-12-15",["Heatran","Salamence","Rillaboom","Basculegion","Sneasler","Froslass"]),
T33("crob-danyul-yt-p11","Danyul_YT","crob.at","https://crob.at/teams/vgc?page=11","2026-12-07",["Tatsugiri-Stretchy","Dondozo","Whimsicott","Terrakion","Gholdengo","Charizard"]),
T33("crob-james-baek-p11","James Baek","crob.at","https://crob.at/teams/vgc?page=11","2026-12-07",["Latias","Heatran","Ninetales-Alola","Rillaboom","Basculegion","Pawmot"]),
T33("crob-alex-collins-p11","Alex Collins","crob.at","https://crob.at/teams/vgc?page=11","2026-12-14",["Kangaskhan","Farigiraf","Torkoal","Sylveon","Dondozo","Tatsugiri"]),
T33("crob-eisuke-nakayama-p11","Eisuke Nakayama","crob.at","https://crob.at/teams/vgc?page=11","2026-12-07",["Absol","Indeedee","Whimsicott","Sneasler","Regidrago","Metagross"]),
T33("crob-roasis2802-p11","roasis2802","crob.at","https://crob.at/teams/vgc?page=11","2026-12-14",["Regice","Froslass","Primarina","Terrakion","Volcarona","Rillaboom"]),
T33("crob-rod-p11","Rod","crob.at","https://crob.at/teams/vgc?page=11","2026-12-07",["Tyranitar","Floette-Eternal","Excadrill","Cobalion","Latias","Rillaboom"]),
T33("crob-fairteew-p11","Fairteew","crob.at","https://crob.at/teams/vgc?page=11","2026-12-07",["Whimsicott","Regidrago","Charizard","Basculegion","Kingambit","Incineroar"]),
T33("crob-michael-kelsch-p11","Michael Kelsch","crob.at","https://crob.at/teams/vgc?page=11","2026-12-07",["Latios","Annihilape","Raichu","Rillaboom","Ninetales-Alola","Heatran"]),
T33("crob-matteo-ghisini-p11","Matteo Ghisini","crob.at","https://crob.at/teams/vgc?page=11","2026-12-14",["Heatran","Staraptor","Raichu","Rillaboom","Primarina","Mamoswine"]),
T33("crob-sarapoke0914-p11","Sarapoke0914","crob.at","https://crob.at/teams/vgc?page=11","2026-12-14",["Latios","Volcarona","Latias","Rillaboom","Registeel","Farigiraf"]),
T33("crob-chakowanwann-p11","chakowanwann","crob.at","https://crob.at/teams/vgc?page=11","2026-12-07",["Gengar","Floette-Eternal","Latias","Heatran","Rillaboom","Basculegion"]),
T33("crob-tayson-p11","Tayson","crob.at","https://crob.at/teams/vgc?page=11","2026-12-07",["Heatran","Latios","Rillaboom","Primarina","Garchomp","Basculegion"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CS: crob.at p.12. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-4n-7hem-p12","4n__7hem","crob.at","https://crob.at/teams/vgc?page=12","2026-12-07",["Froslass","Garchomp","Basculegion","Archaludon","Registeel","Clefable"]),
T33("crob-queirozeco-p12","queirozeco","crob.at","https://crob.at/teams/vgc?page=12","2026-12-14",["Raichu","Staraptor","Dondozo","Glimmora","Tatsugiri","Heatran"]),
T33("crob-zeropoke-p12","Zeropoke_","crob.at","https://crob.at/teams/vgc?page=12","2026-12-07",["Salamence","Sylveon","Heatran","Basculegion","Rillaboom","Sneasler"]),
T33("crob-prodsbyfran-p12","prodsbyfran","crob.at","https://crob.at/teams/vgc?page=12","2026-12-14",["Incineroar","Zangoose","Primarina","Garchomp","Kingambit","Staraptor"]),
T33("crob-hiroshi-onishi-p12","Hiroshi Onishi","crob.at","https://crob.at/teams/vgc?page=12","2026-12-07",["Heatran","Basculegion","Sneasler","Floette-Eternal","Whimsicott","Salamence"]),
T33("crob-ryota-otsubo-p12","Ryota Otsubo","crob.at","https://crob.at/teams/vgc?page=12","2026-12-07",["Flamigo","Tatsugiri","Mimikyu","Gourgeist-Small","Dondozo","Camerupt"]),
T33("crob-brokenlegge-p12","BrokenLegge","crob.at","https://crob.at/teams/vgc?page=12","2026-12-14",["Primarina","Heatran","Froslass","Regieleki","Rillaboom","Gliscor"]),
T33("crob-yesmess72837-p12","YesMess72837","crob.at","https://crob.at/teams/vgc?page=12","2026-12-07",["Dondozo","Tatsugiri","Garchomp","Glimmora","Whimsicott","Charizard"]),
T33("crob-ayasakura-v-p12","Ayasakura_V","crob.at","https://crob.at/teams/vgc?page=12","2026-12-14",["Regigigas","Farigiraf","Basculegion","Regidrago","Rillaboom","Camerupt"]),
T33("crob-newcon8-p12","Newcon8","crob.at","https://crob.at/teams/vgc?page=12","2026-12-07",["Whimsicott","Heatran","Floette-Eternal","Garchomp","Kingambit","Basculegion"]),
T33("crob-kaito-arii-p12","Kaito Arii","crob.at","https://crob.at/teams/vgc?page=12","2026-12-14",["Salamence","Rillaboom","Kingambit","Basculegion","Heatran","Sneasler"]),
T33("crob-italstallionvgc-p12","italstallionvgc","crob.at","https://crob.at/teams/vgc?page=12","2026-12-07",["Latias","Rillaboom","Regieleki","Sneasler","Gholdengo","Glimmora"]),
T33("crob-sageartzz-p12","SageArtzz","crob.at","https://crob.at/teams/vgc?page=12","2026-12-07",["Garchomp","Heatran","Cobalion","Primarina","Latias","Rillaboom"]),
T33("crob-hiroshi-onishi-b-p12","Hiroshi Onishi","crob.at","https://crob.at/teams/vgc?page=12","2026-12-07",["Regidrago","Indeedee","Whimsicott","Sneasler","Charizard","Gardevoir"]),
T33("crob-sarapoke0914-p12","Sarapoke0914","crob.at","https://crob.at/teams/vgc?page=12","2026-12-07",["Heatran","Sneasler","Indeedee-F","Regidrago","Gardevoir","Regieleki"]),
T33("crob-spy-anya11-p12","spy_anya11","crob.at","https://crob.at/teams/vgc?page=12","2026-12-14",["Archaludon","Regieleki","Rillaboom","Metagross","Torkoal","Basculegion"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CT: crob.at p.13. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-doriangray-jpg-p13","doriangray_jpg","crob.at","https://crob.at/teams/vgc?page=13","2026-12-07",["Regidrago","Whimsicott","Mimikyu","Heatran","Meganium","Garchomp"]),
T33("crob-keitei115-p13","keitei115","crob.at","https://crob.at/teams/vgc?page=13","2026-12-15",["Staraptor","Regieleki","Farigiraf","Arcanine","Sylveon","Rillaboom"]),
T33("crob-arachnitekt-p13","arachnitekt","crob.at","https://crob.at/teams/vgc?page=13","2026-12-07",["Dondozo","Tatsugiri","Incineroar","Kingambit","Rillaboom","Farigiraf"]),
T33("crob-extracridri-p13","ExtraCriDri","crob.at","https://crob.at/teams/vgc?page=13","2026-12-07",["Blaziken","Tatsugiri","Gholdengo","Regieleki","Sinistcha","Ninetales-Alola"]),
T33("crob-digualin-p13","digualin_","crob.at","https://crob.at/teams/vgc?page=13","2026-12-07",["Whimsicott","Charizard","Primarina","Gholdengo","Regidrago","Indeedee-F"]),
T33("crob-kewltheo-p13","KewlTheo","crob.at","https://crob.at/teams/vgc?page=13","2026-12-14",["Tatsugiri","Regieleki","Gholdengo","Gardevoir","Indeedee-F","Mamoswine"]),
T33("crob-sidi-haidala-p13","Sidi I. Haidala","crob.at","https://crob.at/teams/vgc?page=13","2026-12-07",["Heatran","Salamence","Rillaboom","Sneasler","Ninetales-Alola","Basculegion"]),
T33("crob-naoyuki-matsuhashi-p13","Naoyuki Matsuhashi","crob.at","https://crob.at/teams/vgc?page=13","2026-12-15",["Froslass","Regice","Heatran","Garchomp","Rillaboom","Sneasler"]),
T33("crob-cranberry-mho-p13","Cranberry_MHO","crob.at","https://crob.at/teams/vgc?page=13","2026-12-07",["Charizard","Whimsicott","Terrakion","Regidrago","Raichu","Gholdengo"]),
T33("crob-chaelvgc-p13","ChaelVGC","crob.at","https://crob.at/teams/vgc?page=13","2026-12-07",["Gengar","Incineroar","Rillaboom","Ninetales-Alola","Snorlax","Hawlucha"]),
T33("crob-fairteew-p13","Fairteew","crob.at","https://crob.at/teams/vgc?page=13","2026-12-07",["Rillaboom","Incineroar","Regieleki","Froslass","Sneasler","Toxapex"]),
T33("crob-yuta-ishigaki-p13","Yuta Ishigaki","crob.at","https://crob.at/teams/vgc?page=13","2026-12-14",["Froslass","Regieleki","Volcarona","Rillaboom","Sneasler","Primarina"]),
T33("crob-sarapoke0914-p13","Sarapoke0914","crob.at","https://crob.at/teams/vgc?page=13","2026-12-14",["Regieleki","Heatran","Farigiraf","Rillaboom","Mawile","Regidrago"]),
T33("crob-paperrr748-p13","paperrr748","crob.at","https://crob.at/teams/vgc?page=13","2026-12-07",["Metagross","Regieleki","Rillaboom","Whimsicott","Sneasler","Regidrago"]),
T33("crob-owen-p13","Owen","crob.at","https://crob.at/teams/vgc?page=13","2026-12-07",["Regidrago","Gholdengo","Kingambit","Farigiraf","Whimsicott","Charizard"]),
T33("crob-7evaunn-p13","7eVaunn","crob.at","https://crob.at/teams/vgc?page=13","2026-12-07",["Rillaboom","Farigiraf","Heatran","Primarina","Tyranitar","Salamence"]),
T33("crob-kiran-singh-p13","Kiran Singh","crob.at","https://crob.at/teams/vgc?page=13","2026-12-14",["Regidrago","Ninetales-Alola","Rillaboom","Gengar","Kingambit","Sneasler"]),
T33("crob-shopoke0527-p13","shopoke0527","crob.at","https://crob.at/teams/vgc?page=13","2026-12-07",["Whimsicott","Terrakion","Regidrago","Floette-Eternal","Sneasler","Sinistcha"]),
T33("crob-traductorperon-p13","TraductorPeron","crob.at","https://crob.at/teams/vgc?page=13","2026-12-14",["Zangoose","Sneasler","Talonflame","Farigiraf","Sylveon","Regidrago"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CU: crob.at p.14. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-micr0-macra-p14","micr0_macra","crob.at","https://crob.at/teams/vgc?page=14","2026-12-07",["Froslass","Glaceon","Primarina","Incineroar","Rillaboom","Sneasler"]),
T33("crob-eisuke-nakayama-p14","Eisuke Nakayama","crob.at","https://crob.at/teams/vgc?page=14","2026-12-14",["Froslass","Regieleki","Rillaboom","Heatran","Kingambit","Latios"]),
T33("crob-sahil-p14","Sahil","crob.at","https://crob.at/teams/vgc?page=14","2026-12-14",["Raichu","Baxcalibur","Grimmsnarl","Rillaboom","Sneasler","Heatran"]),
T33("crob-sonmin-p14","sonmin","crob.at","https://crob.at/teams/vgc?page=14","2026-12-07",["Regidrago","Whimsicott","Charizard","Floette-Eternal","Basculegion","Kingambit"]),
T33("crob-jef69-p14","jef69","crob.at","https://crob.at/teams/vgc?page=14","2026-12-17",["Drampa","Farigiraf","Basculegion","Rillaboom","Metagross","Sneasler"]),
T33("crob-adityaks-p14","AdityaKS","crob.at","https://crob.at/teams/vgc?page=14","2026-12-12",["Regidrago","Indeedee-F","Gardevoir","Talonflame","Terrakion","Gengar"]),
T33("crob-yamhvgc-p14","YamhVGC","crob.at","https://crob.at/teams/vgc?page=14","2026-12-02",["Regieleki","Garchomp","Froslass","Sneasler","Rillaboom","Heatran"]),
T33("crob-arzcher-p14","Arzcher","crob.at","https://crob.at/teams/vgc?page=14","2026-12-16",["Pelipper","Venusaur","Archaludon","Charizard","Grimmsnarl","Swampert"]),
T33("crob-evan-m-p14","Evan M","crob.at","https://crob.at/teams/vgc?page=14","2026-12-17",["Floette-Eternal","Raichu","Basculegion","Rillaboom","Incineroar","Volcarona"]),
T33("crob-gkmplx-leo-p14","Gkmplx_Leo","crob.at","https://crob.at/teams/vgc?page=14","2026-12-16",["Floette-Eternal","Rillaboom","Incineroar","Dondozo","Tatsugiri","Sneasler"]),
T33("crob-zerkomvgc-p14","ZerkomVGC","crob.at","https://crob.at/teams/vgc?page=14","2026-12-09",["Whimsicott","Regidrago","Gholdengo","Rillaboom","Charizard","Sneasler"]),
T33("crob-paghy-p14","Paghy","crob.at","https://crob.at/teams/vgc?page=14","2026-12-12",["Floette-Eternal","Incineroar","Delphox","Sinistcha","Indeedee-F","Garchomp"]),
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CV: crob.at p.15. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-sopheon-08-p15","sopheon_08","crob.at","https://crob.at/teams/vgc?page=15","2026-12-07",["Metagross","Regidrago","Indeedee","Sneasler","Whimsicott","Basculegion"]),
T33("crob-frogo-p15","frogo","crob.at","https://crob.at/teams/vgc?page=15","2026-12-16",["Venusaur","Incineroar","Basculegion","Garchomp","Torkoal","Farigiraf"]),
T33("crob-ash-xy-p15","ash_xy","crob.at","https://crob.at/teams/vgc?page=15","2026-12-09",["Glimmora","Dondozo","Tatsugiri","Rillaboom","Garchomp","Kangaskhan"]),
T33("crob-jaguarr05-p15","JAGUARR05","crob.at","https://crob.at/teams/vgc?page=15","2026-12-02",["Heatran","Rillaboom","Basculegion","Farigiraf","Venusaur","Sneasler"]),
T33("crob-cima93-p15","Cima93","crob.at","https://crob.at/teams/vgc?page=15","2026-12-02",["Froslass","Regieleki","Heatran","Rillaboom","Primarina","Garchomp"]),
T33("crob-michaelderbeste-p15","MichaelderBeste","crob.at","https://crob.at/teams/vgc?page=15","2026-12-16",["Heatran","Rillaboom","Whimsicott","Tatsugiri","Dondozo","Salamence"]),
T33("crob-aerxdri-p15","aerxdri","crob.at","https://crob.at/teams/vgc?page=15","2026-12-09",["Tatsugiri","Dondozo","Whimsicott","Kingambit","Floette-Eternal","Garchomp"]),
T33("crob-drinsanity-p15","DrInsanity","crob.at","https://crob.at/teams/vgc?page=15","2026-12-09",["Regidrago","Metagross","Whimsicott","Indeedee","Sneasler","Garchomp"]),
T33("crob-altkyle-p15","Altkyle","crob.at","https://crob.at/teams/vgc?page=15","2026-12-02",["Tyranitar","Excadrill","Staraptor","Rillaboom","Heatran","Primarina"]),
T33("crob-vinnamon-p15","Vinnamon","crob.at","https://crob.at/teams/vgc?page=15","2026-12-02",["Garchomp","Heatran","Basculegion","Rillaboom","Ninetales-Alola","Regieleki"]),
T33("crob-furnoz-p15","Furnoz","crob.at","https://crob.at/teams/vgc?page=15","2026-12-16",["Gengar","Rillaboom","Dondozo","Tatsugiri","Incineroar","Sneasler"]),
T33("crob-forblaze-p15","Forblaze","crob.at","https://crob.at/teams/vgc?page=15","2026-12-09",["Archaludon","Pelipper","Basculegion","Garchomp","Grimmsnarl","Raichu"]),
T33("crob-imstone-p15","imstone","crob.at","https://crob.at/teams/vgc?page=15","2026-12-16",["Rillaboom","Incineroar","Floette-Eternal","Basculegion","Sneasler","Kingambit"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CW: crob.at p.16. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-kevintoodlepoot-p16","KevinToodlepoot","crob.at","https://crob.at/teams/vgc?page=16","2026-12-07",["Basculegion","Heatran","Indeedee-F","Metagross","Regidrago","Whimsicott"]),
T33("crob-frogo-p16","frogo","crob.at","https://crob.at/teams/vgc?page=16","2026-12-04",["Froslass","Rillaboom","Heatran","Garchomp","Toxapex","Regieleki"]),
T33("crob-oly mak-p16","Olymak","crob.at","https://crob.at/teams/vgc?page=16","2026-12-02",["Basculegion","Indeedee-F","Armarouge","Salamence","Sneasler","Sylveon"]),
T33("crob-benno-p16","Benno","crob.at","https://crob.at/teams/vgc?page=16","2026-12-16",["Farigiraf","Incineroar","Camerupt","Rillaboom","Raichu","Primarina"]),
T33("crob-tenki-p16","tenki","crob.at","https://crob.at/teams/vgc?page=16","2026-12-02",["Sneasler","Primarina","Armarouge","Dragonite","Heliolisk","Indeedee-F"]),
T33("crob-spasio-p16","Spasio","crob.at","https://crob.at/teams/vgc?page=16","2026-12-10",["Heatran","Primarina","Rillaboom","Dragapult","Staraptor","Raichu"]),
T33("crob-glitterckvamp-p16","glitterckvamp","crob.at","https://crob.at/teams/vgc?page=16","2026-12-11",["Sneasler","Indeedee-F","Gardevoir","Corviknight","Tyranitar","Excadrill"]),
T33("crob-astrocatvgc-p16","AstroCatVGC","crob.at","https://crob.at/teams/vgc?page=16","2026-12-03",["Tatsugiri","Sinistcha","Ninetales-Alola","Regieleki","Flamigo","Blaziken"]),
T33("crob-kmmuller2020-p16","KMMULLER2020","crob.at","https://crob.at/teams/vgc?page=16","2026-12-07",["Heatran","Ninetales-Alola","Rillaboom","Basculegion","Garchomp","Sneasler"]),
T33("crob-flarmpollo-p16","Flarmpollo","crob.at","https://crob.at/teams/vgc?page=16","2026-12-12",["Charizard","Venusaur","Rhyperior","Farigiraf","Regidrago","Incineroar"]),
T33("crob-carlinhos1v2050-67-p16","Carlinhos1v2050_67","crob.at","https://crob.at/teams/vgc?page=16","2026-12-07",["Raichu","Charizard","Regidrago","Gholdengo","Incineroar","Whimsicott"]),
T33("crob-jameskbostock-p16","jameskbostock","crob.at","https://crob.at/teams/vgc?page=16","2026-12-02",["Incineroar","Espathra","Rillaboom","Heatran","Raichu","Primarina"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CX: crob.at p.17. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-aggoat-p17","AGGOAT","crob.at","https://crob.at/teams/vgc?page=17","2026-12-16",["Floette-Eternal","Incineroar","Rillaboom","Basculegion","Kingambit","Sneasler"]),
T33("crob-vailurie-p17","Vailurie","crob.at","https://crob.at/teams/vgc?page=17","2026-12-04",["Salamence","Sneasler","Heatran","Raichu","Rillaboom","Basculegion"]),
T33("crob-vinnmax46-p17","vinnmax46","crob.at","https://crob.at/teams/vgc?page=17","2026-12-12",["Basculegion","Salamence","Heatran","Sneasler","Kingambit","Rillaboom"]),
T33("crob-kbz33-p17","kbz33","crob.at","https://crob.at/teams/vgc?page=17","2026-12-11",["Charizard","Raichu","Incineroar","Rillaboom","Garchomp","Ninetales-Alola"]),
T33("crob-33ashito-p17","33Ashito","crob.at","https://crob.at/teams/vgc?page=17","2026-12-12",["Incineroar","Rillaboom","Raichu","Primarina","Farigiraf","Camerupt"]),
T33("crob-incineroar-p17","Incineroar","crob.at","https://crob.at/teams/vgc?page=17","2026-12-13",["Charizard","Whimsicott","Regidrago","Sneasler","Metagross","Farigiraf"]),
T33("crob-tachyon112358-p17","Tachyon112358","crob.at","https://crob.at/teams/vgc?page=17","2026-12-02",["Charizard","Whimsicott","Floette-Eternal","Basculegion","Kingambit","Regidrago"]),
T33("crob-arthur-p-p17","Arthur P","crob.at","https://crob.at/teams/vgc?page=17","2026-12-14",["Froslass","Heatran","Rillaboom","Basculegion","Sneasler","Sylveon"]),
T33("crob-blaze1214-p17","Blaze1214","crob.at","https://crob.at/teams/vgc?page=17","2026-12-12",["Basculegion","Charizard","Whimsicott","Gholdengo","Regidrago","Rillaboom"]),
T33("crob-iamnito-p17","IamNito","crob.at","https://crob.at/teams/vgc?page=17","2026-12-07",["Charizard","Kingambit","Whimsicott","Sneasler","Rillaboom","Latias"]),
T33("crob-angel-r-p17","Angel R","crob.at","https://crob.at/teams/vgc?page=17","2026-12-02",["Zangoose","Rillaboom","Raichu","Heatran","Floette-Eternal","Basculegion"]),
T33("crob-mimilaxx-p17","Mimilaxx","crob.at","https://crob.at/teams/vgc?page=17","2026-12-16",["Gholdengo","Tyranitar","Milotic","Excadrill","Staraptor","Sinistcha"]),
T33("crob-ursavogn-p17","UrsavoGN","crob.at","https://crob.at/teams/vgc?page=17","2026-12-12",["Decidueye-Hisui","Incineroar","Kingambit","Raichu","Basculegion","Latias"]),
T33("crob-queercrocodile-p17","QueerCrocodile","crob.at","https://crob.at/teams/vgc?page=17","2026-12-11",["Regidrago","Whimsicott","Charizard","Floette-Eternal","Basculegion","Kingambit"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CY: crob.at p.18. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-mrpotato-p18","Mrpotato","crob.at","https://crob.at/teams/vgc?page=18","2026-12-16",["Floette-Eternal","Incineroar","Rillaboom","Basculegion","Sneasler","Sylveon"]),
T33("crob-diglettsmash-p18","DiglettSmash","crob.at","https://crob.at/teams/vgc?page=18","2026-12-09",["Tatsugiri","Dondozo","Whimsicott","Kingambit","Floette-Eternal","Basculegion"]),
T33("crob-lolita666-p18","Lolita666","crob.at","https://crob.at/teams/vgc?page=18","2026-12-04",["Gengar","Rillaboom","Incineroar","Floette-Eternal","Kingambit","Basculegion"]),
T33("crob-kazunot-p18","Kazunot","crob.at","https://crob.at/teams/vgc?page=18","2026-12-12",["Floette-Eternal","Garchomp","Incineroar","Sneasler","Rillaboom","Kingambit"]),
T33("crob-frogo-p18","frogo","crob.at","https://crob.at/teams/vgc?page=18","2026-12-02",["Venusaur","Incineroar","Farigiraf","Basculegion","Garchomp","Torkoal"]),
T33("crob-leon-smitty-p18","Leon Smitty","crob.at","https://crob.at/teams/vgc?page=18","2026-12-11",["Charizard","Kingambit","Whimsicott","Basculegion","Floette-Eternal","Sneasler"]),
T33("crob-keirnan-p18","Keirnan","crob.at","https://crob.at/teams/vgc?page=18","2026-12-04",["Charizard","Whimsicott","Regidrago","Gholdengo","Rillaboom","Kingambit"]),
T33("crob-darwindeez-p18","DarwinDeez","crob.at","https://crob.at/teams/vgc?page=18","2026-12-04",["Raichu","Rillaboom","Incineroar","Floette-Eternal","Basculegion","Kingambit"]),
T33("crob-kmmuller2020-p18","KMMULLER2020","crob.at","https://crob.at/teams/vgc?page=18","2026-12-12",["Heatran","Rillaboom","Ninetales-Alola","Basculegion","Sneasler","Garchomp"]),
T33("crob-t-atr-lufa-p18","T-ATR Lufa","crob.at","https://crob.at/teams/vgc?page=18","2026-12-12",["Basculegion","Charizard","Whimsicott","Floette-Eternal","Sneasler","Kingambit"]),
T33("crob-benno-p18","Benno","crob.at","https://crob.at/teams/vgc?page=18","2026-12-09",["Farigiraf","Incineroar","Rillaboom","Camerupt","Primarina","Whimsicott"]),
T33("crob-pedro-pedemonte-p18","Pedro Pedemonte","crob.at","https://crob.at/teams/vgc?page=18","2026-12-02",["Regidrago","Charizard","Whimsicott","Floette-Eternal","Basculegion","Kingambit"]),
T33("crob-ryotaw-p18","Ryotaw","crob.at","https://crob.at/teams/vgc?page=18","2026-12-13",["Heatran","Rillaboom","Basculegion","Primarina","Sneasler","Salamence"]),
T33("crob-kiran-singh-p18","Kiran Singh","crob.at","https://crob.at/teams/vgc?page=18","2026-12-12",["Basculegion","Garchomp","Incineroar","Rillaboom","Floette-Eternal","Sneasler"]),
T33("crob-furnoz-p18","Furnoz","crob.at","https://crob.at/teams/vgc?page=18","2026-12-12",["Incineroar","Rillaboom","Floette-Eternal","Basculegion","Kingambit","Sneasler"]),
T33("crob-jam-p18","Jam","crob.at","https://crob.at/teams/vgc?page=18","2026-12-02",["Mawile","Farigiraf","Rillaboom","Primarina","Heatran","Raichu"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 CZ: crob.at p.19. Sin ID ni sets en la lista: codigo vacio. */
EQUIPOS.unshift(
T33("crob-smogon-sample-p19","Smogon","crob.at","https://crob.at/teams/vgc?page=19","2026-12-07",["Farigiraf","Incineroar","Indeedee-F","Hatterene","Kingambit","Camerupt"]),
T33("crob-kyle-livinghouse-p19","Kyle Livinghouse","crob.at","https://crob.at/teams/vgc?page=19","2026-12-07",["Sneasler","Whimsicott","Charizard","Kingambit","Garchomp","Froslass"]),
T33("crob-lellocartello-p19","LelloCartello","crob.at","https://crob.at/teams/vgc?page=19","2026-12-09",["Indeedee-F","Regidrago","Whimsicott","Sneasler","Charizard","Metagross"]),
T33("crob-tricki-p19","Tricki","crob.at","https://crob.at/teams/vgc?page=19","2026-12-05",["Metagross","Regidrago","Whimsicott","Gallade","Incineroar","Gengar"]),
T33("crob-boringvampire-p19","BoringVampire","crob.at","https://crob.at/teams/vgc?page=19","2026-12-12",["Delphox","Primarina","Garchomp","Farigiraf","Incineroar","Mawile"]),
T33("crob-peppe-p19","Peppe","crob.at","https://crob.at/teams/vgc?page=19","2026-12-03",["Farigiraf","Zangoose","Camerupt","Sylveon","Raichu","Kingambit"]),
T33("crob-shishio-ax-p19","Shishio_Ax","crob.at","https://crob.at/teams/vgc?page=19","2026-12-12",["Raichu","Salamence","Sneasler","Rillaboom","Volcarona","Kingambit"]),
T33("crob-quelloscarso-p19","QuelloScarso","crob.at","https://crob.at/teams/vgc?page=19","2026-12-02",["Basculegion","Armarouge","Indeedee-F","Sneasler","Salamence","Sylveon"]),
T33("crob-gielbakker-p19","GielBakker","crob.at","https://crob.at/teams/vgc?page=19","2026-12-04",["Annihilape","Incineroar","Sylveon","Farigiraf","Charizard","Venusaur"]),
T33("crob-farigiboy-p19","FarigiBoy","crob.at","https://crob.at/teams/vgc?page=19","2026-12-11",["Annihilape","Ninetales-Alola","Kingambit","Latios","Raichu","Heatran"]),
T33("crob-erinus-p19","Erinus","crob.at","https://crob.at/teams/vgc?page=19","2026-12-10",["Regieleki","Ninetales-Alola","Raichu","Latias","Staraptor","Heatran"]),
T33("crob-devimccallion-p19","DEVIMCCALLION","crob.at","https://crob.at/teams/vgc?page=19","2026-12-04",["Staraptor","Heatran","Rillaboom","Primarina","Regidrago","Farigiraf"]),
T33("crob-tigerozi11-p19","tigerozi11","crob.at","https://crob.at/teams/vgc?page=19","2026-12-03",["Floette-Eternal","Raichu","Incineroar","Rillaboom","Heatran","Basculegion"]),
T33("crob-shaikhvgc786-p19","shaikhvgc786","crob.at","https://crob.at/teams/vgc?page=19","2026-12-12",["Gengar","Rillaboom","Incineroar","Sneasler","Kingambit","Tatsugiri"]),
T33("crob-gus-0z-p19","Gus_0Z","crob.at","https://crob.at/teams/vgc?page=19","2026-12-07",["Archaludon","Scovillain","Grimmsnarl","Pelipper","Basculegion","Latias"]),
T33("crob-nasta07-p19","NASTA07","crob.at","https://crob.at/teams/vgc?page=19","2026-12-12",["Metagross","Indeedee-F","Garchomp","Whimsicott","Heatran","Sneasler"]),
T33("crob-leonnxr-p19","LeonnXR","crob.at","https://crob.at/teams/vgc?page=19","2026-12-11",["Gengar","Garchomp","Incineroar","Sneasler","Whimsicott","Milotic"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DA: pokemonchamp.club comunidad dobles M-D, con codigo real. Sin sets en la lista: faltan habilidades, movimientos, objetos y puntos. */
function T34(id,autor,fuente,enlace,fecha,codigo,mons){var e=T33(id,autor,fuente,enlace,fecha,mons);e.codigo=codigo;return e;}
EQUIPOS.unshift(
T34("pclub-sor9ry","Sor9ry","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=community&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","YEB28AKP7X",["Gengar","Whimsicott","Primarina","Garchomp","Incineroar","Archaludon"]),
T34("pclub-dave-cognetta","Dave Cognetta デス","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=community&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","YBEYMND4U8",["Torkoal","Charizard","Venusaur","Whimsicott","Garchomp","Kingambit"]),
T34("pclub-johnny","Johnny","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=community&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","L2H5L83B8D",["Garchomp","Froslass","Primarina","Regieleki","Incineroar","Rillaboom"]),
T34("pclub-ryota-otsubo","Ryota Otsubo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=community&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","KRYK7G7E7G",["Delphox","Whimsicott","Primarina","Garchomp","Incineroar","Rillaboom"]),
T34("pclub-sara","こもりん | Sara","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=community&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","7D6UYK3S8S",["Metagross","Maushold","Whimsicott","Tyranitar","Garchomp","Incineroar"]),
T34("pclub-umbra","アルカナ | Umbra","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=community&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09","W4E39W5D3U",["Armarouge","Indeedee-F","Excadrill","Tyranitar","Farigiraf","Annihilape"]),
T34("pclub-ryota-otsubo-b","Ryota Otsubo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=community&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09","E2S8DY8VBD",["Camerupt","Dondozo","Mimikyu","Tatsugiri-Droopy","Flamigo","Gourgeist"]),
T34("pclub-justin-tang","Justin Tang","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=community&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09","7P4B5Y4C9G",["Kingambit","Farigiraf","Salamence","Sylveon","Zangoose","Camerupt"]),
T34("pclub-trashstarsha","trashstarsha","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=community&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09","3F2E6Y6D9J",["Froslass","Sneasler","Regieleki","Heatran","Rillaboom","Latias"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DB: pokemonchamp.club ladder y Bilibili dobles M-D, con codigo real. Sin sets en la lista: faltan habilidades, movimientos, objetos y puntos. */
EQUIPOS.unshift(
T34("pclub-ryota-ladder","Ryota Otsubo|バルドル|カヌ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18","KHNS19LFDV",["Farigiraf","Camerupt","Regidrago","Rillaboom","Primarina","Zangoose"]),
T34("pclub-shuka","しゅうか","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18","0NWQ38QVE8",["Sneasler","Incineroar","Charizard","Regidrago","Whimsicott","Basculegion"]),
T34("pclub-dave-ladder","Dave Cognetta デス","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17","H6328E7Q8M",["Tatsugiri-Droopy","Glimmora","Mimikyu","Rillaboom","Pawmot","Dondozo"]),
T34("pclub-bdov","bdov","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17","4YP2PT9402",["Raichu","Registeel","Mimikyu","Rillaboom","Tatsugiri-Droopy","Incineroar"]),
T34("pclub-yanagi","やなぎ【Yosuke Takayanagi】","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17","GP09TG4KU3",["Regice","Archaludon","Froslass","Politoed","Sinistcha","Annihilape"]),
T34("pclub-red","れっど🎮","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17","TY66SX85FK",["Archaludon","Venusaur","Sinistcha","Pelipper","Grimmsnarl","Basculegion"]),
T34("pclub-xena","Xena | ゼナ🧬","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15","KYVQV5MT8A",["Farigiraf","Primarina","Kingambit","Regieleki","Baxcalibur","Blaziken"]),
T34("pclub-suke","すけ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15","W061CL2UYA",["Delphox","Rillaboom","Garchomp","Primarina","Sneasler","Metagross"]),
T34("pclub-conner","Conner","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15","B6YX5YLEFV",["Sneasler","Salamence","Rillaboom","Basculegion","Heatran","Kingambit"]),
T34("pclub-thiago","Thiago","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14","56C7W1S838",["Lucario","Camerupt","Farigiraf","Indeedee-F","Sylveon","Manectric"]),
T34("pclub-mizusaki","みずさき","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14","NT31HFBB8M",["Archaludon","Metagross","Meowscarada","Pelipper","Dragonite","Gengar"]),
T34("pclub-elise","えりーぜ/ポム","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14","L9LDRHF9EF",["Heatran","Regice","Froslass","Rillaboom","Sneasler","Garchomp"]),
T34("pclub-cona","cona","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14","P68NPW8R14",["Farigiraf","Sneasler","Regidrago","Politoed","Golisopod","Rillaboom"]),
T34("pclub-xiaoguang","小光(猪毛哥)","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14","C5H62RKR05",["Milotic","Rillaboom","Tyranitar","Meganium","Sneasler","Excadrill"]),
T34("pclub-nawata","なわたけい(kei)","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14","FLCKG028C1",["Regieleki","Arcanine","Staraptor","Rillaboom","Farigiraf","Sylveon"]),
T34("pclub-trickroom","Trick Room - Champions","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13","QB5SCXDUCU",["Heatran","Annihilape","Aromatisse","Meowscarada","Dragapult","Basculegion"]),
T34("pclub-alex-collins","Alex Collins","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13","T83EX9C40P",["Kangaskhan","Farigiraf","Dondozo","Sylveon","Torkoal","Tatsugiri-Droopy"]),
T34("pclub-renijou","renijou","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13","AM4GQ63V79",["Tsareena","Whimsicott","Regidrago","Primarina","Glimmora","Typhlosion-Hisui"]),
T34("pclub-yanagi-b","やなぎ【Yosuke Takayanagi】","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12","F1FWBEJNUH",["Gholdengo","Incineroar","Regidrago","Gengar","Whimsicott","Rillaboom"]),
T34("pclub-handy","Handy宝可梦","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=bilibili&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","7P7HKU0286",["Regice","Froslass","Heatran","Sneasler","Rillaboom","Primarina"]),
T34("pclub-xiaohui","小辉辉辉辉-","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=bilibili&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","2897VCUTT1",["Scovillain","Gholdengo","Grimmsnarl","Glimmora","Espathra","Clefable"]),
T34("pclub-handy-b","Handy宝可梦","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=bilibili&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","TEF6ELLXMD",["Regidrago","Whimsicott","Armarouge","Indeedee-F","Sneasler","Gengar"]),
T34("pclub-timburr","搬运小匠Timburr","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=bilibili&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","W9GY2UQ8G6",["Latias","Heatran","Greninja","Rillaboom","Ninetales-Alola","Sneasler"]),
T34("pclub-jacky","本命君主蛇のJacky","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=bilibili&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","HSB3FXVK9N",["Regieleki","Primarina","Porygon-Z","Farigiraf","Regidrago","Scrafty"]),
T34("pclub-pensai","盆栽兔兔","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=bilibili&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","6HJ1NXPNDX",["Greninja","Zangoose","Heatran","Ditto","Hippowdon","Liepard"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DC: pokemonchamp.club ladder p.2 dobles M-D, con codigo real. Sin sets en la lista. */
EQUIPOS.unshift(
T34("pclub-michael-kelsch","Michael Kelsch","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12","HUVS5N1U2N",["Garchomp","Delphox","Whimsicott","Primarina","Incineroar","Rillaboom"]),
T34("pclub-chaguma","ちゃぐま","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12","KLY8U7B1V1",["Charizard","Venusaur","Sinistcha","Whimsicott","Incineroar","Glimmora"]),
T34("pclub-tatsu","たつ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12","1A9N1XDXH1",["Armarouge","Indeedee-F","Politoed","Basculegion-F","Gholdengo","Annihilape"]),
T34("pclub-yanagi-c","やなぎ【Yosuke Takayanagi】","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12","C6W2T4H0QW",["Salamence","Whimsicott","Basculegion-F","Regidrago","Incineroar","Kingambit"]),
T34("pclub-sahil","Sahil 🕋","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12","B0YJ7S7KQ0",["Armarouge","Indeedee-F","Primarina","Whimsicott","Sneasler","Farigiraf"]),
T34("pclub-justin","Justin","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12","6VML6M9S86",["Zangoose","Whimsicott","Regidrago","Farigiraf","Primarina","Incineroar"]),
T34("pclub-yamasho","やましょー","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","K0D64N65S6",["Typhlosion-Hisui","Whimsicott","Garchomp","Primarina","Incineroar","Rillaboom"]),
T34("pclub-cona-b","cona","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","R6K7QTV4N1",["Salamence","Archaludon","Whimsicott","Sneasler","Gholdengo","Incineroar"]),
T34("pclub-trickroom-b","Trick Room - Champions","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","L7T83W29R1",["Salamence","Basculegion","Incineroar","Sneasler","Kingambit","Whimsicott"]),
T34("pclub-red-b","れっど🎮","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","Y2L8D4K1C6",["Froslass","Heatran","Garchomp","Primarina","Incineroar","Rillaboom"]),
T34("pclub-anon","小倉あのん","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","T3X91Y6M9Y",["Raichu","Registeel","Mimikyu","Rillaboom","Tatsugiri-Stretchy","Incineroar"]),
T34("pclub-rin","★りん★","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","D5G9X6V8Q6",["Delphox","Whimsicott","Garchomp","Primarina","Incineroar","Rillaboom"]),
T34("pclub-shiriru","シリル","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","2Y5J0B8B2M",["Metagross","Whimsicott","Tyranitar","Garchomp","Incineroar","Rillaboom"]),
T34("pclub-sahil-b","Sahil 🕋","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","2M5N9P1U6W",["Floette-Eternal","Arcanine-Hisui","Rillaboom","Kingambit","Sinistcha","Grimmsnarl"]),
T34("pclub-kurotama","くろたま","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","5K6V5D4R1J",["Charizard","Whimsicott","Regidrago","Gholdengo","Incineroar","Rillaboom"]),
T34("pclub-ansemu","あんせむ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09","4W7H2J8K3D",["Archaludon","Sinistcha","Pelipper","Basculegion","Gengar","Sneasler"]),
T34("pclub-anya","アーニャ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09","B0D8E1X5B7",["Salamence","Whimsicott","Primarina","Incineroar","Rillaboom","Kingambit"]),
T34("pclub-sky","スカイ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09","K9N2E4Q2Y7",["Charizard","Whimsicott","Regidrago","Gholdengo","Kingambit","Farigiraf"]),
T34("pclub-frost","Frost☆","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09","3S9G4X7X7V",["Gengar","Whimsicott","Garchomp","Primarina","Incineroar","Rillaboom"]),
T34("pclub-zach-knight","Zach Knight","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09","3E6P1V2N9Q",["Camerupt","Whimsicott","Regidrago","Primarina","Incineroar","Rillaboom"]),
T34("pclub-monty","Monty","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08","C3V1E5B1R3",["Salamence","Farigiraf","Primarina","Incineroar","Rillaboom","Kingambit"])
);
EQUIPOS.forEach(function(e){if(e.id==="pclub-ryota-otsubo-b"){e.equipo=e.equipo.replace("Tatsugiri-Droopy","Tatsugiri-Stretchy");}});
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DD: pokemonchamp.club ladder p.3 dobles M-D, con codigo real. Sin sets en la lista. */
EQUIPOS.unshift(
T34("pclub-riopaser","Riopaser","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","WCB10JDC3M",["Sinistcha","Pelipper","Starmie","Kingambit","Dragonite","Sneasler"]),
T34("pclub-tano","Tano","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","A4DXET79V9",["Regirock","Ninetales-Alola","Heatran","Rillaboom","Basculegion","Salamence"]),
T34("pclub-pacchetto","Pacchetto di Fazzoletti","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","BXFXMCQBD1",["Armarouge","Flamigo","Tsareena","Sneasler","Indeedee-F","Gardevoir"]),
T34("pclub-yanagi-d","やなぎ【Yosuke Takayanagi】","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","E3E7KDJFKN",["Rillaboom","Sneasler","Heatran","Dragonite","Metagross","Mimikyu"]),
T34("pclub-michael-kelsch-b","Michael Kelsch","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","VCAYWC0AVD",["Ampharos","Rillaboom","Farigiraf","Incineroar","Zangoose","Primarina"]),
T34("pclub-xiaoguang-b","小光(猪毛哥)","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","7SHYAPNC72",["Mamoswine","Absol","Camerupt","Regieleki","Sneasler","Indeedee-F"]),
T34("pclub-shiriru-b","シリル","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","KS9H612GMJ",["Grimmsnarl","Arcanine-Hisui","Azumarill","Gholdengo","Regidrago","Venusaur"]),
T34("pclub-makura","まくらポケ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","2UYJJ3P3LY",["Froslass","Sneasler","Rillaboom","Glaceon","Primarina","Incineroar"]),
T34("pclub-shuka-b","しゅうか","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","0A8VHUYB7F",["Heatran","Rillaboom","Basculegion","Dragonite","Sylveon","Sneasler"]),
T34("pclub-xiaoguang-c","小光(猪毛哥)","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","M2MXJ8UHP6",["Excadrill","Heatran","Latios","Rillaboom","Sneasler","Tyranitar"]),
T34("pclub-lorenzo","Lorenzo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","1CN8TG310X",["Basculegion","Whimsicott","Sneasler","Incineroar","Regidrago","Metagross"]),
T34("pclub-nicco3003","Nicco3003","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","C8PHW0KSX1",["Basculegion","Heatran","Kingambit","Raichu","Rillaboom","Ninetales-Alola"]),
T34("pclub-odama","odama","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07","EYEHMN5EFV",["Tyranitar","Primarina","Farigiraf","Excadrill","Salamence","Venusaur"]),
T34("pclub-orb","ORB","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=ranked&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06","8H454J9H1H",["Basculegion","Sinistcha","Orthworm","Meowstic","Altaria","Klefki"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DE: ChampDex torneos M-D. La lista no da codigo de replica: codigo vacio, faltan habilidades, movimientos, objetos y puntos. */
EQUIPOS.unshift(
T33("champdex-kapten-gustav","KAPTEN GUSTAV","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Gyarados","Archaludon","Aegislash","Corviknight","Starmie","Charizard"]),
T33("champdex-ricky-sacco","RICKY SACCO","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Mamoswine","Swampert","Raichu","Registeel","Mimikyu","Rillaboom"]),
T33("champdex-ronald-foster","RONALD FOSTER","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Tatsugiri","Incineroar","Venusaur","Sinistcha","Pelipper","Grimmsnarl"]),
T33("champdex-tricki","TRICKI","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Golurk","Whimsicott","Armarouge","Indeedee-F","Basculegion-F","Gardevoir"]),
T33("champdex-eoin-kennedy","EOIN KENNEDY","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Froslass","Sneasler","Heatran","Rillaboom","Lucario","Gliscor"]),
T33("champdex-elijah-s","ELIJAH S","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Garchomp","Empoleon","Meowscarada","Froslass","Mawile","Greninja"]),
T33("champdex-antonio-r","ANTONIO R","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Latias","Ceruledge","Heatran","Rillaboom","Kingambit","Sneasler"]),
T33("champdex-isaac-n","ISAAC N","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Armarouge","Indeedee-F","Golisopod","Blaziken","Farigiraf","Baxcalibur"]),
T33("champdex-johan-garcia","JOHAN GARCIA","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Staraptor","Gholdengo","Excadrill","Milotic","Tyranitar","Delphox"]),
T33("champdex-jack-c","JACK C","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Metagross","Whimsicott","Tyranitar","Garchomp","Incineroar","Rillaboom"]),
T33("champdex-adam-h","ADAM H","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Charizard","Terrakion","Whimsicott","Gengar","Blastoise","Rotom-Wash"]),
T33("champdex-nicholas-kovacs","NICHOLAS KOVACS","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Charizard","Garchomp","Whimsicott","Primarina","Incineroar","Rillaboom"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DF: ChampDex torneos M-D. Sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("champdex-koiboi","KOIBOI","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Farigiraf","Regidrago","Camerupt","Kingambit","Rillaboom","Sylveon"]),
T33("champdex-vaibhav0007","VAIBHAV0007","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Charizard","Whimsicott","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("champdex-mrsus","MRSUS","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Regidrago","Whimsicott","Indeedee-F","Sneasler","Metagross","Basculegion-F"]),
T33("champdex-kotori","KOTORI","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Raichu","Dragonite","Basculegion","Sneasler","Rillaboom","Delphox"]),
T33("champdex-flaneurx","FLANEURX","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Rotom-Wash","Garchomp","Jolteon","Charizard","Gliscor","Sceptile"]),
T33("champdex-gamervision","GAMERVISION","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Klefki","Pidgeot","Chimecho","Scrafty","Zangoose","Chandelure"]),
T33("champdex-m0ckingej","M0CKINGEJ","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Froslass","Sceptile","Vivillon","Jolteon","Typhlosion-Hisui","Samurott-Hisui"]),
T33("champdex-tricki-b","TRICKI","ChampDex","https://champdex.com/es/builder/replicas","2026-12-17",["Golurk","Conkeldurr","Farigiraf","Regieleki","Baxcalibur","Lopunny"]),
T33("champdex-altkyle","ALTKYLE","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Salamence","Sneasler","Raichu","Arcanine-Hisui","Kingambit","Rillaboom"]),
T33("champdex-danchunks7","DANCHUNKS7","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Charizard","Whimsicott","Garchomp","Sneasler","Floette-Eternal","Basculegion"]),
T33("champdex-fluffy-m1n","FLUFFY_M1N","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Kingambit","Sinistcha","Sneasler","Delphox","Floette-Eternal","Incineroar"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DG: ChampDex torneos M-D. Sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("champdex-scarlett01","SCARLETT01","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Basculegion","Whimsicott","Regidrago","Armarouge","Kingambit","Indeedee-F"]),
T33("champdex-meganvgc","MEGANVGC","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Gardevoir","Indeedee-F","Regidrago","Incineroar","Rotom-Wash","Basculegion"]),
T33("champdex-lavender","LAVENDER","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Armarouge","Indeedee-M","Golisopod","Hatterene","Reuniclus","Kingambit"]),
T33("champdex-meaghan-b","MEAGHAN B","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Gyarados","Basculegion","Sinistcha","Indeedee-F","Armarouge","Regidrago"]),
T33("champdex-rikku","RIKKU","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Armarouge","Indeedee-F","Golisopod","Regidrago","Farigiraf","Primarina"]),
T33("champdex-cl2m","CL2M","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Tatsugiri","Incineroar","Venusaur","Sinistcha","Pelipper","Grimmsnarl"]),
T33("champdex-markusme100","MARKUSME100","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Dragapult","Incineroar","Garchomp","Sinistcha","Basculegion","Gengar"]),
T33("champdex-jaydendt","JAYDENDT","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Gyarados","Basculegion","Sinistcha","Pelipper","Archaludon","Venusaur"]),
T33("champdex-arzcher","ARZCHER","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Farigiraf","Regidrago","Camerupt","Kingambit","Rillaboom","Sylveon"]),
T33("champdex-michaelderbeste","MICHAELDERBESTE","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Latios","Arcanine-Hisui","Aegislash","Dragapult","Grimmsnarl","Basculegion-F"]),
T33("champdex-viophoenixvgc","VIOPHOENIXVGC","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Salamence","Sneasler","Raichu","Arcanine-Hisui","Kingambit","Rillaboom"]),
T33("champdex-gkmplx-leo","GKMPLX_LEO","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Froslass","Garchomp","Primarina","Incineroar","Rillaboom","Heatran"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DH: ChampDex torneos M-D, sin codigo en la lista. Incluye correccion de los seis de la tanda DG segun la lista completa de ChampDex. */
EQUIPOS.unshift(
T33("champdex-iams","IAMS","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Delphox","Dragonite","Primarina","Regieleki","Sneasler","Kingambit"]),
T33("champdex-pomelo","POMELO","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Primarina","Froslass","Sneasler","Rillaboom","Raichu","Heatran"]),
T33("champdex-kotori-b","KOTORI","ChampDex","https://champdex.com/es/builder/replicas","2026-12-16",["Gengar","Rillaboom","Basculegion","Sneasler","Heatran","Garchomp"]),
T33("champdex-jackon17","JACKON17","ChampDex","https://champdex.com/es/builder/replicas","2026-12-15",["Excadrill","Tyranitar","Primarina","Rillaboom","Staraptor","Gholdengo"]),
T33("champdex-frogo","FROGO","ChampDex","https://champdex.com/es/builder/replicas","2026-12-15",["Basculegion","Pelipper","Archaludon","Golisopod","Raichu","Grimmsnarl"]),
T33("champdex-certainlight","CERTAINLIGHT","ChampDex","https://champdex.com/es/builder/replicas","2026-12-15",["Whimsicott","Regidrago","Gengar","Maushold","Heatran","Charizard"]),
T33("champdex-aaronespat3","AARONESPAT3","ChampDex","https://champdex.com/es/builder/replicas","2026-12-15",["Latias","Basculegion","Lycanroc-Dusk","Kingambit","Sneasler","Meganium"]),
T33("champdex-trashstarqueen","TRASHSTARQUEEN","ChampDex","https://champdex.com/es/builder/replicas","2026-12-15",["Froslass","Sneasler","Kingambit","Heatran","Basculegion","Rillaboom"]),
T33("champdex-gotou","GOTOU","ChampDex","https://champdex.com/es/builder/replicas","2026-12-15",["Salamence","Sneasler","Heatran","Kingambit","Primarina","Rillaboom"]),
T33("champdex-topethi","TOPETHI","ChampDex","https://champdex.com/es/builder/replicas","2026-12-15",["Latias","Incineroar","Rillaboom","Terrakion","Gholdengo","Floette-Eternal"]),
T33("champdex-titouzerr","TITOUZERR","ChampDex","https://champdex.com/es/builder/replicas","2026-12-15",["Regidrago","Rillaboom","Whimsicott","Sneasler","Kingambit","Floette-Eternal"])
);
var CORRDG={"champdex-scarlett01":["Golisopod","Raichu","Archaludon","Pelipper","Basculegion","Grimmsnarl"],"champdex-meganvgc":["Glimmora","Staraptor","Hydreigon","Gholdengo","Whimsicott","Primarina"],"champdex-lavender":["Whimsicott","Metagross","Regidrago","Sneasler","Indeedee-M","Charizard"],"champdex-meaghan-b":["Floette-Eternal","Garchomp","Incineroar","Rillaboom","Basculegion","Sneasler"],"champdex-rikku":["Mawile","Incineroar","Garchomp","Rillaboom","Farigiraf","Basculegion"],"champdex-cl2m":["Emboar","Indeedee-F","Hatterene","Rillaboom","Kingambit","Rhyperior"],"champdex-markusme100":["Charizard","Whimsicott","Latios","Kingambit","Glimmora","Basculegion"],"champdex-jaydendt":["Whimsicott","Regidrago","Sneasler","Rillaboom","Gholdengo","Charizard"],"champdex-arzcher":["Pelipper","Venusaur","Archaludon","Charizard","Grimmsnarl","Swampert"],"champdex-michaelderbeste":["Flamigo","Gengar","Primarina","Farigiraf","Regidrago","Incineroar"],"champdex-viophoenixvgc":["Regidrago","Ninetales-Alola","Rillaboom","Gengar","Kingambit","Sneasler"],"champdex-gkmplx-leo":["Floette-Eternal","Rillaboom","Incineroar","Dondozo","Tatsugiri","Sneasler"]};
EQUIPOS.forEach(function(e){if(CORRDG[e.id]){e.equipo=CORRDG[e.id].join("\n\n");e.frase="Equipo de "+e.autor+" con "+CORRDG[e.id][0]+", "+CORRDG[e.id][1]+" y "+CORRDG[e.id][2]+".";e.frase_en="Team by "+e.autor+" with "+CORRDG[e.id][0]+", "+CORRDG[e.id][1]+" and "+CORRDG[e.id][2]+".";}});
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Correccion 2026-12-18: se retira la tanda DE porque no se pudo verificar en la fuente citada. */
(function(){var fuera={"champdex-kapten-gustav":1,"champdex-ricky-sacco":1,"champdex-ronald-foster":1,"champdex-tricki":1,"champdex-eoin-kennedy":1,"champdex-elijah-s":1,"champdex-antonio-r":1,"champdex-isaac-n":1,"champdex-johan-garcia":1,"champdex-jack-c":1,"champdex-adam-h":1,"champdex-nicholas-kovacs":1};for(var i=EQUIPOS.length-1;i>=0;i--){if(fuera[EQUIPOS[i].id])EQUIPOS.splice(i,1);}})();

/* Tanda 2026-12-18 DI: pokemonchamp.club torneos dobles M-D, sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-botty","Botty","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-19",["Raichu","Staraptor","Heatran","Rillaboom","Basculegion","Ninetales-Alola"]),
T33("pclub-ibrahimm","IbrahimM","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-19",["Regidrago","Metagross","Indeedee-F","Quaquaval","Rillaboom","Talonflame"]),
T33("pclub-darthmorton","DarthMorton","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-19",["Floette-Eternal","Incineroar","Rillaboom","Basculegion","Sneasler","Regieleki"]),
T33("pclub-noktuska","Noktuska","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Pelipper","Venusaur","Archaludon","Metagross","Grimmsnarl","Charizard"]),
T33("pclub-merko","Merko","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Primarina","Sneasler","Tyranitar","Rillaboom","Heatran","Skarmory"]),
T33("pclub-kyler101","Kyler101","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Kingambit","Whimsicott","Charizard","Regidrago","Glimmora","Farigiraf"]),
T33("pclub-ilmuga","IlMuga","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Froslass","Regieleki","Heatran","Rillaboom","Sneasler","Dragapult"]),
T33("pclub-aaroncito4","Aaroncito_4","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Whimsicott","Garchomp","Floette-Eternal","Basculegion","Charizard","Incineroar"]),
T33("pclub-j29reborn","j29reborn","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Whimsicott","Regidrago","Indeedee-F","Sneasler","Charizard","Metagross"]),
T33("pclub-frogo","frogo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Raichu","Camerupt","Primarina","Incineroar","Rillaboom","Farigiraf"]),
T33("pclub-begonia17","Begonia17","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Raichu","Pelipper","Archaludon","Golisopod","Grimmsnarl","Basculegion"]),
T33("pclub-evan-m","Evan M","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Floette-Eternal","Raichu","Basculegion","Rillaboom","Incineroar","Volcarona"]),
T33("pclub-kremling","Kremling","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Staraptor","Regidrago","Arcanine-Hisui","Gholdengo","Kingambit","Whimsicott"]),
T33("pclub-federico-guitin","Federico Guitin","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Latias","Regigigas","Palafin","Terrakion","Arcanine","Gholdengo"]),
T33("pclub-wet-flakes","Wet_Flakes","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17",["Tatsugiri-Stretchy","Farigiraf","Kingambit","Rillaboom","Dondozo","Blaziken"]),
T33("pclub-gaurav-g","GAURAV G","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17",["Meowscarada","Rotom","Sneasler","Froslass","Flygon","Virizion"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DJ: pokemonchamp.club torneos dobles M-D p.2. Uno con codigo real; resto codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-mimilaxx","Mimilaxx","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17",["Gholdengo","Tyranitar","Milotic","Excadrill","Staraptor","Sinistcha"]),
T33("pclub-leon000","Leon000","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17",["Whimsicott","Charizard","Garchomp","Floette-Eternal","Basculegion","Incineroar"]),
T33("pclub-deluludondozo","deluludondozo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17",["Raichu","Flamigo","Kingambit","Charizard","Farigiraf","Rillaboom"]),
T34("pclub-lorcy","Lorcy","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16","U51BKSRLEY",["Heatran","Kingambit","Basculegion","Rillaboom","Salamence","Sneasler"]),
T33("pclub-shuckleonlyfan","ShuckleOnlyFan","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Heatran","Tyranitar","Excadrill","Salamence","Sinistcha","Milotic"]),
T33("pclub-dylan-e","Dylan E","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Tatsugiri-Droopy","Delphox","Dondozo","Sinistcha","Sneasler","Kingambit"]),
T33("pclub-lucky","Lucky","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Raichu","Sneasler","Salamence","Primarina","Rillaboom","Heatran"]),
T33("pclub-gus0z","Gus_0Z","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Whimsicott","Regidrago","Metagross","Sneasler","Indeedee-F","Charizard"]),
T33("pclub-natsu1","Natsu_1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Arcanine","Latias","Glaceon","Lycanroc","Vaporeon","Ninetales-Alola"]),
T33("pclub-kamikazekidgc","KamikazekidGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Golisopod","Archaludon","Pelipper","Sinistcha","Terrakion","Regieleki"]),
T33("pclub-raventually","raventually","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Froslass","Regice","Regieleki","Heatran","Basculegion","Scrafty"]),
T33("pclub-clouddino","CloudDino","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Froslass","Sneasler","Regieleki","Heatran","Rillaboom","Latias"]),
T33("pclub-cross2","Cross2","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Camerupt","Rillaboom","Farigiraf","Sableye","Dondozo","Tatsugiri-Stretchy"]),
T33("pclub-dao-h","Dao H","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Abomasnow","Heatran","Primarina","Farigiraf","Salamence","Sneasler"]),
T33("pclub-luc-as1","Luc_as1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Sneasler","Primarina","Indeedee-F","Gardevoir","Regidrago","Armarouge"]),
T33("pclub-brazbr","BrazBR","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Metagross","Regidrago","Whimsicott","Charizard","Primarina","Sneasler"]),
T33("pclub-maxdeesevgc","maxdeesevgc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Tatsugiri-Stretchy","Floette-Eternal","Dondozo","Pikachu","Glimmora","Talonflame"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DK: pokemonchamp.club torneos dobles M-D p.3. Uno con codigo real; resto codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-el-pepega","El_Pepega_Supreme","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Tatsugiri-Stretchy","Incineroar","Rillaboom","Dondozo","Mimikyu","Sylveon"]),
T33("pclub-gio404","Gio404","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Primarina","Sneasler","Regieleki","Heatran","Rillaboom","Froslass"]),
T33("pclub-merko-b","Merko","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Froslass","Sneasler","Heatran","Rillaboom","Regieleki","Latias"]),
T33("pclub-byfrost1","Byfrost1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Whimsicott","Charizard","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-skyl1ne","SkyL1ne","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Charizard","Whimsicott","Regidrago","Sneasler","Indeedee-F","Metagross"]),
T33("pclub-meriwis","Meriwis","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Charizard","Whimsicott","Regidrago","Metagross","Primarina","Sneasler"]),
T34("pclub-federico-camporesi","Federico Camporesi","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16","T426EEMTLP",["Staraptor","Gholdengo","Excadrill","Sinistcha","Milotic","Tyranitar"]),
T33("pclub-plipping","Plipping","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Pelipper","Venusaur","Archaludon","Sinistcha","Grimmsnarl","Basculegion"]),
T33("pclub-aaronespat3-b","aaronespat3","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Latias","Basculegion","Kingambit","Sneasler","Meganium","Arcanine-Hisui"]),
T33("pclub-xubaca","xubaca","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Whimsicott","Garchomp","Floette-Eternal","Basculegion","Charizard","Incineroar"]),
T33("pclub-nome-muito-bom","nome muito bom","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Whimsicott","Regidrago","Metagross","Sneasler","Indeedee-F","Charizard"]),
T33("pclub-hunnidmiles","Hunnidmiles","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Charizard","Whimsicott","Regidrago","Garchomp","Sneasler","Basculegion"]),
T33("pclub-ewanga","EwanGa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Latias","Arcanine-Hisui","Aegislash","Dragapult","Grimmsnarl","Basculegion-F"]),
T33("pclub-soilchemy","Soilchemy","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Armarouge","Indeedee-F","Golisopod","Regidrago","Farigiraf","Primarina"]),
T33("pclub-carni","Carni","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Armarouge","Indeedee-F","Sneasler","Farigiraf","Regidrago","Gardevoir"]),
T33("pclub-systemsolo","systemsolo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Whimsicott","Garchomp","Floette-Eternal","Basculegion","Charizard","Incineroar"]),
T33("pclub-champninjastar","champninjastar","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Grimmsnarl","Floette-Eternal","Sneasler","Kingambit","Sinistcha","Delphox"]),
T33("pclub-shplays","SHPlays","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Charizard","Whimsicott","Regidrago","Kingambit","Farigiraf","Skarmory"]),
T33("pclub-thephil","ThePhil","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Whimsicott","Regidrago","Metagross","Sneasler","Indeedee-F","Charizard"]),
T33("pclub-jul791","Jul791","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Charizard","Whimsicott","Regidrago","Metagross","Primarina","Sneasler"]),
T33("pclub-yenyen199","YenYen199","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Sneasler","Garchomp","Primarina","Incineroar","Rillaboom","Froslass"]),
T33("pclub-tryyourbest","tryyourbest 1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Latias","Arcanine-Hisui","Aegislash","Dragapult","Grimmsnarl","Basculegion-F"]),
T33("pclub-blazingsolvgc","BlazingSolVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Tatsugiri-Stretchy","Floette-Eternal","Dondozo","Pikachu","Glimmora","Talonflame"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DL: pokemonchamp.club torneos dobles M-D p.4. Uno con codigo real; resto codigo vacio, faltan sets. Incluye correccion de los seis y fechas de la tanda DK segun la lista completa. */
EQUIPOS.unshift(
T33("pclub-sascha-kirin","Sascha \"Kirin\" E","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Cobalion","Rillaboom","Heatran","Ninetales-Alola","Gengar","Latias"]),
T33("pclub-mahir-x","Mahir X","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Regieleki","Sylveon","Sneasler","Rillaboom","Garchomp","Kingambit"]),
T33("pclub-italo-muniz","Ítalo Muniz","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Froslass","Garchomp","Heatran","Rillaboom","Sneasler","Primarina"]),
T33("pclub-incineroar-a","Incineroar","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Charizard","Whimsicott","Regidrago","Sneasler","Metagross","Farigiraf"]),
T33("pclub-forblaze","Forblaze","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Whimsicott","Charizard","Regidrago","Sneasler","Indeedee-F","Metagross"]),
T33("pclub-diego-de-vivo","Diego De Vivo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Indeedee-F","Regidrago","Whimsicott","Sneasler","Charizard","Metagross"]),
T33("pclub-volttacklevgc","VoltTackleVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Gengar","Kommo-o","Incineroar","Primarina","Rillaboom","Raichu"]),
T33("pclub-mao-harada","Mao Harada","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Raichu","Farigiraf","Primarina","Staraptor","Rillaboom","Heatran"]),
T34("pclub-michael-kelsch-code","Michael Kelsch","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14","AX9Y89H32K",["Ninetales-Alola","Sneasler","Farigiraf","Arcanine","Golurk","Tatsugiri-Droopy"]),
T33("pclub-brisxx","Brisxx","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Heatran","Rillaboom","Salamence","Excadrill","Tyranitar","Primarina"]),
T33("pclub-odlaa","Odlaa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Cobalion","Excadrill","Tyranitar","Milotic","Salamence","Rillaboom"]),
T33("pclub-madelinestarling","madelinestarling","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Rillaboom","Basculegion","Incineroar","Sneasler","Garchomp","Floette-Eternal"]),
T33("pclub-kanadevgc","KanadeVgc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Raichu","Camerupt","Incineroar","Rillaboom","Primarina","Farigiraf"]),
T33("pclub-fizzy14","Fizzy14","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Heatran","Sneasler","Rillaboom","Basculegion","Salamence","Kingambit"]),
T33("pclub-edward0516","Edward0516","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Whimsicott","Charizard","Rillaboom","Regieleki","Farigiraf","Garchomp"]),
T33("pclub-agnesw4","Agnesw4","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Charizard","Metagross","Whimsicott","Sneasler","Indeedee-F","Regidrago"]),
T33("pclub-incineroar-b","Incineroar","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Charizard","Whimsicott","Regidrago","Sneasler","Metagross","Farigiraf"]),
T33("pclub-akimain","AKImain","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Tyranitar","Excadrill","Gholdengo","Milotic","Sinistcha","Staraptor"]),
T33("pclub-angrybook","angrybook","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Mamoswine","Latias","Basculegion","Kingambit","Meganium","Incineroar"]),
T33("pclub-whiteroar","WhiteRoar","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Baxcalibur","Primarina","Ninetales-Alola","Rillaboom","Gengar","Heatran"]),
T33("pclub-gamercatz","Gamercatz","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Politoed","Delphox","Regieleki","Rillaboom","Swampert","Grafaiai"])
);
var CORRDK={"pclub-el-pepega":[["Rillaboom","Heatran","Sneasler","Salamence","Primarina","Raichu"],"2026-12-16"],"pclub-gio404":[["Regidrago","Froslass","Regieleki","Sneasler","Rillaboom","Heatran"],"2026-12-16"],"pclub-merko-b":[["Sneasler","Skarmory","Heatran","Tyranitar","Rillaboom","Primarina"],"2026-12-16"],"pclub-byfrost1":[["Regieleki","Salamence","Zangoose","Rillaboom","Basculegion","Heatran"],"2026-12-16"],"pclub-skyl1ne":[["Sneasler","Charizard","Venusaur","Indeedee-F","Regidrago","Sylveon"],"2026-12-16"],"pclub-meriwis":[["Sneasler","Garchomp","Ninetales-Alola","Heatran","Kingambit","Rillaboom"],"2026-12-16"],"pclub-federico-camporesi":[["Staraptor","Gholdengo","Excadrill","Sinistcha","Milotic","Tyranitar"],"2026-12-15"],"pclub-plipping":[["Swampert","Pelipper","Archaludon","Heatran","Rillaboom","Sneasler"],"2026-12-15"],"pclub-aaronespat3-b":[["Lycanroc","Meganium","Sneasler","Kingambit","Latias","Basculegion"],"2026-12-15"],"pclub-xubaca":[["Regidrago","Whimsicott","Golisopod","Charizard","Indeedee-F","Sneasler"],"2026-12-15"],"pclub-nome-muito-bom":[["Charizard","Rillaboom","Sneasler","Regidrago","Whimsicott","Gholdengo"],"2026-12-14"],"pclub-hunnidmiles":[["Rillaboom","Kingambit","Latias","Charizard","Clefable","Sneasler"],"2026-12-14"],"pclub-ewanga":[["Kommo-o","Raichu","Incineroar","Rillaboom","Gengar","Primarina"],"2026-12-14"],"pclub-soilchemy":[["Whimsicott","Sneasler","Charizard","Regidrago","Indeedee-F","Metagross"],"2026-12-14"],"pclub-carni":[["Alakazam","Indeedee-F","Whimsicott","Blaziken","Kingambit","Garchomp"],"2026-12-14"],"pclub-systemsolo":[["Delphox","Tyranitar","Excadrill","Sneasler","Sinistcha","Tatsugiri-Stretchy"],"2026-12-14"],"pclub-champninjastar":[["Floette-Eternal","Incineroar","Rillaboom","Garchomp","Sneasler","Gholdengo"],"2026-12-14"],"pclub-shplays":[["Raichu","Kingambit","Heatran","Basculegion","Rillaboom","Ninetales-Alola"],"2026-12-14"],"pclub-thephil":[["Staraptor","Heatran","Primarina","Rillaboom","Gholdengo","Raichu"],"2026-12-14"],"pclub-jul791":[["Rillaboom","Incineroar","Floette-Eternal","Basculegion","Sneasler","Regieleki"],"2026-12-14"],"pclub-yenyen199":[["Rillaboom","Raichu","Staraptor","Regidrago","Arcanine-Hisui","Gholdengo"],"2026-12-14"],"pclub-tryyourbest":[["Rillaboom","Heatran","Raichu","Staraptor","Sylveon","Basculegion"],"2026-12-14"],"pclub-blazingsolvgc":[["Ninetales-Alola","Greninja","Sneasler","Rillaboom","Heatran","Latios"],"2026-12-14"]};
EQUIPOS.forEach(function(e){if(CORRDK[e.id]){e.equipo=CORRDK[e.id][0].join("\n\n");e.fecha=CORRDK[e.id][1];e.frase="Equipo de "+e.autor+" con "+CORRDK[e.id][0][0]+", "+CORRDK[e.id][0][1]+" y "+CORRDK[e.id][0][2]+".";e.frase_en="Team by "+e.autor+" with "+CORRDK[e.id][0][0]+", "+CORRDK[e.id][0][1]+" and "+CORRDK[e.id][0][2]+".";}});
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

(function(){for(var i=EQUIPOS.length-1;i>=0;i--){if(EQUIPOS[i].id==="pclub-incineroar-b")EQUIPOS.splice(i,1);}})();


/* Tanda 2026-12-18 DM: pokemonchamp.club torneos dobles M-D p.5, sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-lorcylovesyou","lorcylovesyou","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Kingambit","Basculegion","Rillaboom","Salamence","Sneasler","Heatran"]),
T33("pclub-pangardi","Pangardi","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Staraptor","Kingambit","Arcanine-Hisui","Primarina","Rillaboom","Gholdengo"]),
T33("pclub-dimkakoren","Dimkakoren","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Whimsicott","Charizard","Regidrago","Garchomp","Sneasler","Basculegion"]),
T33("pclub-dr-bejan","Dr_Bejan","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Latias","Arcanine-Hisui","Aegislash","Dragapult","Grimmsnarl","Basculegion-F"]),
T33("pclub-hirseknabe","Hirseknabe","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Primarina","Sneasler","Rillaboom","Heatran","Froslass","Regieleki"]),
T33("pclub-edward0516-b","Edward0516","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Whimsicott","Charizard","Rillaboom","Regieleki","Farigiraf","Garchomp"]),
T33("pclub-katiclus","Katiclus","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Raichu","Camerupt","Incineroar","Rillaboom","Primarina","Farigiraf"]),
T33("pclub-josep-p","Josep P","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Pelipper","Venusaur","Archaludon","Sinistcha","Grimmsnarl","Basculegion"]),
T33("pclub-yuukisz3012","Yuukisz3012","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Garchomp","Primarina","Incineroar","Rillaboom","Froslass","Sneasler"]),
T33("pclub-suruga","Suruga","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Latias","Arcanine-Hisui","Aegislash","Dragapult","Grimmsnarl","Basculegion-F"]),
T33("pclub-jogadorzero","JogadorZero","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Primarina","Froslass","Sneasler","Rillaboom","Regieleki","Heatran"]),
T33("pclub-ringo2022","Ringo2022","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Whimsicott","Garchomp","Floette-Eternal","Basculegion","Charizard","Incineroar"]),
T33("pclub-maxdeesevgc-b","maxdeesevgc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Garchomp","Latios","Dondozo","Charizard","Pikachu","Tatsugiri-Stretchy"]),
T33("pclub-postar","Postar","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Whimsicott","Charizard","Regidrago","Sneasler","Indeedee-F","Metagross"]),
T33("pclub-sooner","Sooner","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Salamence","Whimsicott","Regidrago","Farigiraf","Arcanine","Sneasler"]),
T33("pclub-relentlessrogue","RelentlessRogue","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Charizard","Whimsicott","Regidrago","Metagross","Primarina","Sneasler"]),
T33("pclub-queercrocodile","QueerCrocodile","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Regieleki","Salamence","Zangoose","Rillaboom","Basculegion","Heatran"]),
T33("pclub-huckleberry","Huckleberry","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Whimsicott","Garchomp","Floette-Eternal","Basculegion","Charizard","Incineroar"]),
T33("pclub-kike-hernandez","kike hernandez","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Armarouge","Indeedee-F","Sneasler","Kingambit","Farigiraf","Gardevoir"]),
T33("pclub-kbz33","kbz33","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Raichu","Camerupt","Primarina","Farigiraf","Rillaboom","Incineroar"]),
T33("pclub-glitterckvamp","glitterckvamp","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Armarouge","Indeedee-F","Golisopod","Regidrago","Farigiraf","Primarina"]),
T33("pclub-drinsanity211","drinsanity211","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Latias","Arcanine-Hisui","Aegislash","Dragapult","Grimmsnarl","Basculegion-F"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

(function(){for(var i=EQUIPOS.length-1;i>=0;i--){if(EQUIPOS[i].id==="pclub-edward0516-b")EQUIPOS.splice(i,1);}})();


/* Tanda 2026-12-18 DN: pokemonchamp.club torneos dobles M-D p.6 mas un equipo de p.5 recuperado. Uno con codigo real; resto codigo vacio, faltan sets. Incluye correccion de los seis de la tanda DM segun la lista completa. */
EQUIPOS.unshift(
T33("pclub-edward0516-c","Edward0516","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Charizard","Garchomp","Regieleki","Farigiraf","Whimsicott","Rillaboom"]),
T33("pclub-thetribalchiefroman","TheTribalChiefRoman","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Basculegion","Rillaboom","Incineroar","Regieleki","Sneasler","Floette-Eternal"]),
T33("pclub-lakenta","Lakenta","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Raichu","Rillaboom","Heatran","Primarina","Sneasler","Salamence"]),
T33("pclub-yoyoh19","Yoyoh19","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Dragapult","Glimmora","Whimsicott","Rillaboom","Charizard","Sneasler"]),
T33("pclub-spasio","Spasio","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Heatran","Primarina","Rillaboom","Dragapult","Raichu","Staraptor"]),
T33("pclub-gielbakker","GielBakker","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Regidrago","Metagross","Whimsicott","Indeedee-F","Charizard","Sneasler"]),
T33("pclub-ayrin","Ayrin","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Charizard","Whimsicott","Basculegion","Garchomp","Floette-Eternal","Kingambit"]),
T33("pclub-aizawa","Aizawa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Heatran","Rillaboom","Ninetales-Alola","Basculegion","Kingambit","Raichu"]),
T33("pclub-testing444","Testing444","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Pelipper","Venusaur","Archaludon","Charizard","Swampert","Grimmsnarl"]),
T33("pclub-farigiboy","FarigiBoy","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Annihilape","Ninetales-Alola","Kingambit","Latios","Raichu","Heatran"]),
T33("pclub-leon000-b","Leon000","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Whimsicott","Charizard","Garchomp","Floette-Eternal","Basculegion","Kingambit"]),
T33("pclub-javaughn","Javaughn","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Ninetales","Vileplume","Lopunny","Pyroar","Whimsicott","Regidrago"]),
T33("pclub-kota1313","kota1313","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Annihilape","Golisopod","Gholdengo","Grimmsnarl","Sinistcha","Maushold"]),
T34("pclub-sunri","サンリー","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12","TREUB0PS70",["Salamence","Regieleki","Regidrago","Registeel","Primarina","Regice"]),
T33("pclub-asher-campbell","Asher Campbell","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Venusaur","Latias","Garchomp","Charizard","Incineroar","Floette-Eternal"]),
T33("pclub-vinnmax46","vinnmax46","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Rillaboom","Kingambit","Salamence","Basculegion","Sneasler","Heatran"]),
T33("pclub-argavieso25","Argavieso25","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Salamence","Heatran","Rillaboom","Primarina","Sneasler","Raichu"]),
T33("pclub-genius-sad","Genius Sad","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Raichu","Heatran","Sneasler","Basculegion","Salamence","Rillaboom"]),
T33("pclub-catmoose","CatMoose","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Froslass","Rillaboom","Heatran","Regieleki","Sneasler","Milotic"]),
T33("pclub-combatirvgc","CombatirVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Heatran","Froslass","Primarina","Garchomp","Regieleki","Rillaboom"]),
T33("pclub-niewadidos","Niewadidos","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Dondozo","Tatsugiri-Stretchy","Glimmora","Talonflame","Gholdengo","Rillaboom"]),
T33("pclub-eternalton","eternalton","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Rillaboom","Gholdengo","Heatran","Primarina","Staraptor","Raichu"]),
T33("pclub-syl","syl","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Gholdengo","Excadrill","Sinistcha","Milotic","Tyranitar","Staraptor"])
);
var CORRDM={"pclub-lorcylovesyou":[["Heatran","Rillaboom","Basculegion","Salamence","Sneasler","Kingambit"],"2026-12-13"],"pclub-pangardi":[["Incineroar","Raichu","Floette-Eternal","Regirock","Rillaboom","Basculegion"],"2026-12-13"],"pclub-dimkakoren":[["Basculegion","Pelipper","Archaludon","Golisopod","Raichu","Sneasler"],"2026-12-13"],"pclub-dr-bejan":[["Basculegion","Heatran","Ninetales-Alola","Rillaboom","Gengar","Garchomp"],"2026-12-13"],"pclub-hirseknabe":[["Rillaboom","Garchomp","Dondozo","Tatsugiri-Droopy","Incineroar","Volcarona"],"2026-12-13"],"pclub-katiclus":[["Basculegion","Meganium","Kingambit","Sneasler","Latias","Lycanroc"],"2026-12-13"],"pclub-josep-p":[["Froslass","Heatran","Regieleki","Primarina","Sneasler","Rillaboom"],"2026-12-13"],"pclub-yuukisz3012":[["Whimsicott","Flareon","Latios","Mawile","Milotic","Serperior"],"2026-12-13"],"pclub-suruga":[["Regieleki","Basculegion","Golisopod","Archaludon","Pelipper","Sneasler"],"2026-12-13"],"pclub-jogadorzero":[["Metagross","Primarina","Sneasler","Rillaboom","Raichu","Dragapult"],"2026-12-12"],"pclub-ringo2022":[["Basculegion","Kingambit","Whimsicott","Arcanine-Hisui","Meganium","Latias"],"2026-12-12"],"pclub-postar":[["Heatran","Raichu","Rillaboom","Basculegion","Salamence","Sneasler"],"2026-12-12"],"pclub-sooner":[["Delphox","Sneasler","Basculegion","Salamence","Kingambit","Garchomp"],"2026-12-12"],"pclub-relentlessrogue":[["Swampert","Pelipper","Archaludon","Sinistcha","Staraptor","Gholdengo"],"2026-12-12"],"pclub-queercrocodile":[["Regidrago","Whimsicott","Charizard","Floette-Eternal","Basculegion","Kingambit"],"2026-12-12"],"pclub-huckleberry":[["Rillaboom","Primarina","Raichu","Heatran","Staraptor","Latios"],"2026-12-12"],"pclub-kike-hernandez":[["Froslass","Heatran","Primarina","Rillaboom","Regieleki","Sneasler"],"2026-12-12"],"pclub-kbz33":[["Charizard","Raichu","Incineroar","Rillaboom","Garchomp","Ninetales-Alola"],"2026-12-12"],"pclub-glitterckvamp":[["Sneasler","Indeedee-F","Gardevoir","Corviknight","Tyranitar","Excadrill"],"2026-12-12"],"pclub-drinsanity211":[["Registeel","Regice","Regidrago","Regieleki","Audino","Incineroar"],"2026-12-12"]};
EQUIPOS.forEach(function(e){if(CORRDM[e.id]){e.equipo=CORRDM[e.id][0].join("\n\n");e.fecha=CORRDM[e.id][1];e.frase="Equipo de "+e.autor+" con "+CORRDM[e.id][0][0]+", "+CORRDM[e.id][0][1]+" y "+CORRDM[e.id][0][2]+".";e.frase_en="Team by "+e.autor+" with "+CORRDM[e.id][0][0]+", "+CORRDM[e.id][0][1]+" and "+CORRDM[e.id][0][2]+".";}});
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DO: pokemonchamp.club torneos dobles M-D p.7. Tres con codigo real; resto codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-lebonbon","LeBonbon","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Tatsugiri-Droopy","Dondozo","Whimsicott","Gholdengo","Incineroar","Kingambit"]),
T33("pclub-membrayne","Membrayne","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Regieleki","Salamence","Basculegion","Heatran","Sneasler","Rillaboom"]),
T33("pclub-leozin","Leozin","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Armarouge","Flamigo","Indeedee-F","Sneasler","Gardevoir","Tsareena"]),
T33("pclub-nirvana","NIRVANA","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Gengar","Primarina","Sneasler","Whimsicott","Heatran","Regieleki"]),
T33("pclub-exonarf","Exonarf","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Heatran","Rillaboom","Salamence","Sneasler","Basculegion","Kingambit"]),
T33("pclub-m4rcos","M4RCOS","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Heatran","Rillaboom","Salamence","Primarina","Sneasler","Raichu"]),
T33("pclub-cptauroog","CptAuroOG","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Raichu","Heatran","Rillaboom","Primarina","Sneasler","Salamence"]),
T33("pclub-okaime","okaime","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Regidrago","Whimsicott","Golisopod","Sneasler","Charizard","Indeedee-F"]),
T33("pclub-kingbob3423","KingBob3423","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Charizard","Whimsicott","Regidrago","Sneasler","Metagross","Indeedee-F"]),
T33("pclub-gotou-b","Gotou","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Rillaboom","Kingambit","Salamence","Sneasler","Heatran","Basculegion"]),
T33("pclub-philip9804","Philip9804","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Charizard","Whimsicott","Regidrago","Metagross","Primarina","Sneasler"]),
T33("pclub-tantomisso","Tantomisso","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Heatran","Rillaboom","Salamence","Primarina","Sneasler","Raichu"]),
T34("pclub-michael-kelsch-hl","Michael Kelsch","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","HL8SYBATQ4",["Tatsugiri-Droopy","Mimikyu","Dondozo","Flamigo","Camerupt","Gourgeist"]),
T33("pclub-j29reborn-b","j29reborn","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Whimsicott","Regidrago","Charizard","Metagross","Indeedee-F","Sneasler"]),
T33("pclub-bamboozled","Bamboozled","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Floette-Eternal","Sinistcha","Incineroar","Rillaboom","Kingambit","Grimmsnarl"]),
T33("pclub-lssjace35","LSSJace35","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Tatsugiri-Stretchy","Dondozo","Talonflame","Glimmora","Pikachu","Floette-Eternal"]),
T33("pclub-nepo","Nepo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Rillaboom","Kingambit","Salamence","Basculegion","Sneasler","Heatran"]),
T33("pclub-skullttbone","SkullTTBone","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Salamence","Zoroark-Hisui","Gengar","Heatran","Sneasler","Rillaboom"]),
T33("pclub-lighthouses","lighthouses","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Raichu","Primarina","Rillaboom","Heatran","Sneasler","Salamence"]),
T34("pclub-justin-code","Justin","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","Y2UCFQ6KCU",["Charizard","Whimsicott","Garchomp","Floette-Eternal","Basculegion","Kingambit"]),
T34("pclub-michael-kelsch-bs","Michael Kelsch","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","BS04W7CUY2",["Tatsugiri-Droopy","Mimikyu","Dondozo","Camerupt","Gourgeist","Flamigo"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

(function(){for(var i=EQUIPOS.length-1;i>=0;i--){if(EQUIPOS[i].id==="pclub-nepo")EQUIPOS.splice(i,1);}})();


/* Tanda 2026-12-18 DP: pokemonchamp.club torneos dobles M-D p.8 mas Nepo de p.7 recuperado. Uno con codigo real; resto codigo vacio, faltan sets. Incluye correccion de los seis de la tanda DO segun la lista completa. */
EQUIPOS.unshift(
T33("pclub-nepo-b","Nepo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Regieleki","Primarina","Froslass","Blaziken","Farigiraf","Rillaboom"]),
T34("pclub-mrsidi","MrSidi","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","DKJ6RSYT9V",["Heatran","Rillaboom","Sneasler","Basculegion","Ninetales-Alola","Salamence"]),
T33("pclub-shiun","Shiun","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Archaludon","Golisopod","Grimmsnarl","Politoed","Charizard","Garchomp"]),
T33("pclub-michaelderbeste-b","MichaelderBeste","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Raichu","Armarouge","Terrakion","Primarina","Salamence","Maushold"]),
T33("pclub-feis","Feis","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Tatsugiri-Stretchy","Dondozo","Rillaboom","Glimmora","Kingambit","Froslass"]),
T33("pclub-failandimprove","failandimprove","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Basculegion","Floette-Eternal","Raichu","Rillaboom","Incineroar","Heatran"]),
T33("pclub-deluludondozo-b","deluludondozo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Froslass","Glimmora","Regidrago","Primarina","Whimsicott","Regieleki"]),
T33("pclub-tenki","tenki","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Armarouge","Primarina","Indeedee-F","Dondozo","Tatsugiri-Stretchy","Beedrill"]),
T33("pclub-zerkomvgc","ZerkomVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Whimsicott","Regidrago","Gholdengo","Rillaboom","Charizard","Sneasler"]),
T33("pclub-ewanga-b","EwanGa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Latias","Raichu","Gholdengo","Primarina","Sneasler","Rillaboom"]),
T33("pclub-tricki","Tricki","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Farigiraf","Gallade","Metagross","Heatran","Whimsicott","Regidrago"]),
T33("pclub-erinus","Erinus","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Regieleki","Ninetales-Alola","Raichu","Latias","Staraptor","Heatran"]),
T33("pclub-hk50","Hk50","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Staraptor","Glimmora","Rillaboom","Typhlosion-Hisui","Whimsicott","Basculegion"]),
T33("pclub-gabbiano","Gabbiano _","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Heatran","Rillaboom","Primarina","Froslass","Sneasler","Dragapult"]),
T33("pclub-andrewkimvgc","Andrewkimvgc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Primarina","Salamence","Sneasler","Raichu","Rillaboom","Heatran"]),
T33("pclub-evan-m-b","Evan M","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Salamence","Raichu","Rillaboom","Sneasler","Basculegion","Heatran"]),
T33("pclub-lighthouses-b","lighthouses","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Staraptor","Heatran","Sylveon","Basculegion","Rillaboom","Raichu"]),
T33("pclub-planta-humana","Planta_Humana","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Incineroar","Rillaboom","Meowscarada","Ninetales-Alola","Sneasler","Baxcalibur"]),
T33("pclub-laxus777","Laxus_777","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Froslass","Heatran","Regieleki","Garchomp","Primarina","Sneasler"]),
T33("pclub-yuma0o","Yuma0O","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Raichu","Primarina","Rillaboom","Staraptor","Farigiraf","Heatran"]),
T33("pclub-pomelo-b","Pomelo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Primarina","Latias","Sneasler","Rillaboom","Raichu","Heatran"]),
T33("pclub-kingsiege23","KingSiege23","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Charizard","Toxapex","Incineroar","Latios","Aerodactyl","Garchomp"]),
T33("pclub-lenvgc","LenVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Milotic","Sneasler","Incineroar","Floette-Eternal","Garchomp","Rillaboom"])
);
var CORRDO={"pclub-lebonbon":["Flamigo","Indeedee-F","Kingambit","Dondozo","Tatsugiri-Stretchy","Sneasler"],"pclub-membrayne":["Primarina","Heatran","Farigiraf","Rillaboom","Raichu","Staraptor"],"pclub-leozin":["Salamence","Indeedee-F","Terrakion","Whimsicott","Regieleki","Heatran"],"pclub-nirvana":["Tatsugiri-Droopy","Dondozo","Archaludon","Pelipper","Garchomp","Grimmsnarl"],"pclub-exonarf":["Porygon-Z","Raichu","Staraptor","Gholdengo","Garchomp","Kingambit"],"pclub-m4rcos":["Regidrago","Gholdengo","Charizard","Whimsicott","Sneasler","Floette-Eternal"],"pclub-cptauroog":["Garchomp","Meganium","Grimmsnarl","Pelipper","Archaludon","Basculegion"],"pclub-okaime":["Rillaboom","Garchomp","Incineroar","Sneasler","Floette-Eternal","Basculegion"],"pclub-kingbob3423":["Mawile","Latias","Basculegion","Ninetales-Alola","Whimsicott","Sneasler"],"pclub-gotou-b":["Floette-Eternal","Sinistcha","Sneasler","Heatran","Kingambit","Glimmora"],"pclub-philip9804":["Garchomp","Rillaboom","Heatran","Primarina","Sneasler","Farigiraf"],"pclub-tantomisso":["Pelipper","Archaludon","Metagross","Garchomp","Basculegion","Grimmsnarl"],"pclub-michael-kelsch-hl":["Salamence","Maushold","Primarina","Raichu","Armarouge","Terrakion"],"pclub-j29reborn-b":["Delphox","Staraptor","Regidrago","Gholdengo","Whimsicott","Farigiraf"],"pclub-bamboozled":["Rillaboom","Regidrago","Gengar","Ninetales-Alola","Sneasler","Kingambit"],"pclub-lssjace35":["Corviknight","Cobalion","Garchomp","Tyranitar","Houndstone","Zoroark-Hisui"],"pclub-skullttbone":["Charizard","Regidrago","Terrakion","Registeel","Rillaboom","Whimsicott"],"pclub-lighthouses":["Staraptor","Heatran","Rillaboom","Raichu","Farigiraf","Sylveon"],"pclub-justin-code":["Glaceon","Rillaboom","Incineroar","Sneasler","Primarina","Froslass"],"pclub-michael-kelsch-bs":["Staraptor","Rillaboom","Dragapult","Heatran","Primarina","Glimmora"]};
EQUIPOS.forEach(function(e){if(CORRDO[e.id]){e.equipo=CORRDO[e.id].join("\n\n");e.frase="Equipo de "+e.autor+" con "+CORRDO[e.id][0]+", "+CORRDO[e.id][1]+" y "+CORRDO[e.id][2]+".";e.frase_en="Team by "+e.autor+" with "+CORRDO[e.id][0]+", "+CORRDO[e.id][1]+" and "+CORRDO[e.id][2]+".";}});
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DQ: pokemonchamp.club torneos dobles M-D p.9, sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-maggrosbeat","Maggrosbeat","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Regieleki","Salamence","Zangoose","Rillaboom","Basculegion","Heatran"]),
T33("pclub-ursavogn","UrsavoGN","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Salamence","Sneasler","Rillaboom","Basculegion","Heatran","Kingambit"]),
T33("pclub-devimccallion","DEVIMCCALLION","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Decidueye-Hisui","Sylveon","Rillaboom","Primarina","Sneasler","Heatran"]),
T33("pclub-justemarco","JusteMarco","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Regidrago","Metagross","Whimsicott","Sneasler","Charizard","Indeedee-F"]),
T33("pclub-x508","x508","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Pelipper","Venusaur","Archaludon","Metagross","Grimmsnarl","Charizard"]),
T33("pclub-tsubasanova","TsubasaNova","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Charizard","Whimsicott","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-gabriel-alves","Gabriel Alves","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Froslass","Regieleki","Heatran","Rillaboom","Sneasler","Latias"]),
T33("pclub-vishnu21","vishnu21","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Raichu","Camerupt","Primarina","Farigiraf","Rillaboom","Incineroar"]),
T33("pclub-whimsey","Whimsey","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Kingambit","Indeedee-F","Gardevoir","Regidrago","Armarouge","Sneasler"]),
T33("pclub-t-atr-lufa","T-ATR | Lufa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Rillaboom","Kingambit","Salamence","Basculegion","Sneasler","Heatran"]),
T33("pclub-iqogu","Iqogu","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Regidrago","Metagross","Whimsicott","Sneasler","Charizard","Indeedee-F"]),
T33("pclub-luis-miguel","Luis Miguel","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Heatran","Rillaboom","Salamence","Basculegion","Sneasler","Kingambit"]),
T33("pclub-unknowntrainer","UnknownTrainer","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Goodra-Hisui","Torkoal","Rillaboom","Sneasler","Salamence","Primarina"]),
T33("pclub-mcteage","Mcteage","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Rillaboom","Floette-Eternal","Basculegion-F","Salamence","Incineroar","Garchomp"]),
T33("pclub-elias-lorca","Elias Lorca","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Charizard","Whimsicott","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-breadstik","Breadstik","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Gengar","Whimsicott","Regidrago","Sneasler","Basculegion","Heatran"]),
T33("pclub-itsglitzky","itsGlitzky","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Gengar","Primarina","Sneasler","Whimsicott","Heatran","Regieleki"]),
T33("pclub-vaibhav0007","Vaibhav0007","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Sneasler","Floette-Eternal","Basculegion","Garchomp","Charizard","Whimsicott"]),
T33("pclub-silo","Silo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Froslass","Regieleki","Heatran","Rillaboom","Sneasler","Latias"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DR: pokemonchamp.club torneos dobles M-D p.10, sin codigo en la lista: codigo vacio, faltan sets. Incluye correccion de los seis de la tanda DQ segun la lista completa. */
EQUIPOS.unshift(
T33("pclub-danny-s","Danny S","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Heatran","Raichu","Rillaboom","Staraptor","Primarina","Farigiraf"]),
T33("pclub-vinnmax46-b","vinnmax46","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Kingambit","Heatran","Sneasler","Rillaboom","Salamence","Basculegion"]),
T33("pclub-otromati","otroMati","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Raichu","Kingambit","Basculegion","Ninetales-Alola","Rillaboom","Heatran"]),
T33("pclub-begonia17-b","Begonia17","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Kingambit","Meganium","Latias","Lycanroc","Basculegion","Sneasler"]),
T33("pclub-nyr","NYR","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Charizard","Regidrago","Sneasler","Whimsicott","Froslass","Kingambit"]),
T33("pclub-tyusworg","Tyusworg","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Incineroar","Latios","Meganium","Glimmora","Rillaboom","Weavile"]),
T33("pclub-pingualdo","Pingualdo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Heatran","Zangoose","Farigiraf","Rillaboom","Sneasler","Altaria"]),
T33("pclub-ursavogn-b","UrsavoGN","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Kingambit","Incineroar","Basculegion","Latias","Decidueye-Hisui","Raichu"]),
T33("pclub-grapejuiceplays","grapejuiceplays","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Rillaboom","Regieleki","Camerupt","Primarina","Farigiraf","Staraptor"]),
T33("pclub-centiskorch18","Centiskorch18","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Raichu","Primarina","Regidrago","Staraptor","Rillaboom","Heatran"]),
T33("pclub-connor-sparks","Connor Sparks","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Incineroar","Latias","Registeel","Basculegion","Rillaboom","Floette-Eternal"]),
T33("pclub-gastero","Gastero","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Rillaboom","Regieleki","Heatran","Dragonite","Primarina","Froslass"]),
T33("pclub-cchilly28","Cchilly28","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Slowking-Galar","Rillaboom","Heatran","Grapploct","Tyranitar","Primarina"]),
T33("pclub-nmr-kuroryu","NMR | Kuroryu","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Rillaboom","Salamence","Mamoswine","Raichu","Primarina","Heatran"]),
T33("pclub-bylanxx","BylanXx","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Skarmory","Typhlosion-Hisui","Scrafty","Mudsdale","Regidrago","Whimsicott"]),
T33("pclub-midnight02","Midnight02","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Rillaboom","Heatran","Regieleki","Regidrago","Sneasler","Froslass"]),
T33("pclub-werma985","Werma985","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Scovillain","Glimmora","Annihilape","Tatsugiri-Stretchy","Dondozo","Scizor"]),
T33("pclub-kevintoodlepoot","KevinToodlepoot","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Indeedee-F","Metagross","Basculegion","Regidrago","Heatran","Whimsicott"]),
T33("pclub-tricki-b","Tricki","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Metagross","Whimsicott","Gengar","Incineroar","Regidrago","Gallade"]),
T33("pclub-aerxdri","aerxdri","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Heatran","Basculegion","Staraptor","Floette-Eternal","Regieleki","Regidrago"]),
T33("pclub-suruga-b","Suruga","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Sneasler","Dondozo","Tatsugiri-Stretchy","Dragapult","Kingambit","Scovillain"])
);
var CORRDQ={"pclub-maggrosbeat":["Basculegion","Floette-Eternal","Sneasler","Rillaboom","Garchomp","Incineroar"],"pclub-ursavogn":["Basculegion","Incineroar","Decidueye-Hisui","Latias","Kingambit","Raichu"],"pclub-devimccallion":["Charizard","Grimmsnarl","Garchomp","Politoed","Archaludon","Golisopod"],"pclub-justemarco":["Heatran","Salamence","Primarina","Excadrill","Rillaboom","Tyranitar"],"pclub-x508":["Latios","Annihilape","Raichu","Rillaboom","Ninetales-Alola","Heatran"],"pclub-tsubasanova":["Raichu","Annihilape","Floette-Eternal","Rillaboom","Milotic","Heatran"],"pclub-gabriel-alves":["Staraptor","Glimmora","Houndstone","Whimsicott","Goodra-Hisui","Hippowdon"],"pclub-vishnu21":["Heatran","Sinistcha","Rotom","Grumpig","Scrafty","Aurorus"],"pclub-whimsey":["Staraptor","Excadrill","Gholdengo","Sinistcha","Tyranitar","Milotic"],"pclub-t-atr-lufa":["Pelipper","Basculegion-F","Golisopod","Raichu","Archaludon","Sneasler"],"pclub-iqogu":["Excadrill","Heatran","Salamence","Rillaboom","Basculegion","Tyranitar"],"pclub-luis-miguel":["Sneasler","Whimsicott","Charizard","Primarina","Rillaboom","Regieleki"],"pclub-unknowntrainer":["Rillaboom","Primarina","Regieleki","Froslass","Heatran","Garchomp"],"pclub-mcteage":["Farigiraf","Raichu","Camerupt","Incineroar","Rillaboom","Primarina"],"pclub-elias-lorca":["Delphox","Lycanroc","Farigiraf","Kingambit","Basculegion","Meganium"],"pclub-breadstik":["Sneasler","Salamence","Gholdengo","Zoroark","Regieleki","Charizard"],"pclub-itsglitzky":["Sneasler","Regieleki","Froslass","Garchomp","Heatran","Rillaboom"],"pclub-vaibhav0007":["Heatran","Baxcalibur","Rotom","Aurorus","Rillaboom","Kleavor"],"pclub-silo":["Incineroar","Sneasler","Floette-Eternal","Kingambit","Dragonite","Rillaboom"]};
EQUIPOS.forEach(function(e){if(CORRDQ[e.id]){e.equipo=CORRDQ[e.id].join("\n\n");e.frase="Equipo de "+e.autor+" con "+CORRDQ[e.id][0]+", "+CORRDQ[e.id][1]+" y "+CORRDQ[e.id][2]+".";e.frase_en="Team by "+e.autor+" with "+CORRDQ[e.id][0]+", "+CORRDQ[e.id][1]+" and "+CORRDQ[e.id][2]+".";}});
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DS: pokemonchamp.club torneos dobles M-D p.11, sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-cesar-aderezo","Cesar Aderezo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Incineroar","Froslass","Garchomp","Rillaboom","Heatran","Primarina"]),
T33("pclub-bijo","Bijo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Floette-Eternal","Raichu","Basculegion","Rillaboom","Incineroar","Volcarona"]),
T33("pclub-mateo-mendoza","Mateo Mendoza","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Rillaboom","Heatran","Sneasler","Basculegion","Salamence","Kingambit"]),
T33("pclub-minhduc","MinhDuc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Heatran","Rillaboom","Salamence","Primarina","Sneasler","Raichu"]),
T33("pclub-coldtristan1","ColdTristan1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Salamence","Arcanine-Hisui","Heatran","Rillaboom","Gengar","Milotic"]),
T33("pclub-magnetman","Magnetman","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Raichu","Sneasler","Rillaboom","Basculegion","Heatran","Salamence"]),
T33("pclub-sheikko","Sheikko","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Incineroar","Floette-Eternal","Rillaboom","Garchomp","Sneasler","Basculegion"]),
T33("pclub-koroko58","Koroko58","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Ninetales-Alola","Sneasler","Rillaboom","Heatran","Kingambit","Basculegion"]),
T33("pclub-vinnamon","Vinnamon","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Charizard","Venusaur","Sneasler","Sinistcha","Grimmsnarl","Pelipper"]),
T33("pclub-giancarlo-abiera","Giancarlo Abiera","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Farigiraf","Rillaboom","Kingambit","Sneasler","Garchomp","Primarina"]),
T33("pclub-baldovgc","BaldoVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Delphox","Tatsugiri-Droopy","Dondozo","Sneasler","Incineroar","Mimikyu"]),
T33("pclub-kmmuller2020","KMMULLER2020","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Whimsicott","Charizard","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-cptauroog-b","CptAuroOG","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Garchomp","Primarina","Incineroar","Rillaboom","Froslass","Sneasler"]),
T33("pclub-postar-b","Postar","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Gholdengo","Tyranitar","Milotic","Excadrill","Staraptor","Sinistcha"]),
T33("pclub-afonso-trindade","Afonso Trindade","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Torkoal","Charizard","Venusaur","Whimsicott","Garchomp","Kingambit"]),
T33("pclub-farigiboy-b","FarigiBoy","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Staraptor","Gholdengo","Excadrill","Milotic","Tyranitar","Delphox"]),
T33("pclub-zia","Zia","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Froslass","Garchomp","Heatran","Rillaboom","Sneasler","Primarina"]),
T33("pclub-ludopowerlifts","LudoPowerlifts","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Froslass","Sneasler","Heatran","Rillaboom","Garchomp","Primarina"]),
T33("pclub-shorty-sd","Shorty_SD","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Gengar","Whimsicott","Primarina","Garchomp","Incineroar","Rillaboom"]),
T33("pclub-metalmamemon","metalmamemon","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Pelipper","Venusaur","Archaludon","Charizard","Swampert","Grimmsnarl"]),
T33("pclub-forblaze-b","Forblaze","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Charizard","Whimsicott","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-nmr-ueda","NMR | Ueda","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Raichu","Sneasler","Salamence","Primarina","Rillaboom","Heatran"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DT: pokemonchamp.club torneos dobles M-D p.22, sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-emanuele12340","emanuele12340","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=22&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Garchomp","Floette-Eternal","Sneasler","Incineroar","Rillaboom","Regieleki"]),
T33("pclub-luis-miguel-b","Luis Miguel","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=22&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Heatran","Froslass","Rillaboom","Sneasler","Regieleki","Primarina"]),
T33("pclub-lordao","Lordao","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=22&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Froslass","Rillaboom","Heatran","Regieleki","Garchomp","Primarina"]),
T33("pclub-zashoriginal","ZashOriginal","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=22&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Froslass","Samurott-Hisui","Rillaboom","Regieleki","Garchomp","Heatran"]),
T33("pclub-celli1904","Celli1904","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=22&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Whimsicott","Regidrago","Rillaboom","Incineroar","Gallade","Metagross"]),
T33("pclub-ace1536vgc","Ace1536vgc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=22&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Froslass","Whimsicott","Primarina","Delphox","Cobalion","Garchomp"]),
T33("pclub-ivelive","ivelive","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=22&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Rillaboom","Primarina","Raichu","Salamence","Gliscor","Heatran"]),
T33("pclub-shorty-sd-b","Shorty_SD","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=22&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Rillaboom","Regidrago","Floette-Eternal","Gengar","Incineroar","Primarina"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DU: pokemonchamp.club torneos dobles M-D p.12, sin codigo en la lista: codigo vacio, faltan sets. Incluye correccion de los seis de la tanda DS segun la lista completa. */
EQUIPOS.unshift(
T33("pclub-braindamagevgc","BrainDamageVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Floette-Eternal","Incineroar","Rillaboom","Basculegion","Sneasler","Garchomp"]),
T33("pclub-arthur-p","Arthur P","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Rillaboom","Latios","Ninetales-Alola","Basculegion","Sneasler","Heatran"]),
T33("pclub-duckoooo","Duckoooo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Garchomp","Primarina","Incineroar","Rillaboom","Froslass","Sneasler"]),
T33("pclub-gouillou","Gouillou","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Armarouge","Indeedee-F","Golisopod","Primarina","Regidrago","Farigiraf"]),
T33("pclub-gus0z-b","Gus_0Z","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Salamence","Indeedee-F","Terrakion","Whimsicott","Regieleki","Heatran"]),
T33("pclub-soup117","Soup117","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Tatsugiri-Stretchy","Dondozo","Flamigo","Sneasler","Camerupt","Mimikyu"]),
T33("pclub-daviduv","daviduv","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Rillaboom","Heatran","Sneasler","Basculegion","Salamence","Kingambit"]),
T33("pclub-nikolasnaiz","nikolasnaiz","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Heatran","Ninetales-Alola","Rillaboom","Basculegion","Garchomp","Sneasler"]),
T33("pclub-quantum-ray","quantum_ray","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Rillaboom","Arcanine-Hisui","Basculegion","Kingambit","Latios","Registeel"]),
T33("pclub-gagartoo","gagartoo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Garchomp","Primarina","Incineroar","Rillaboom","Froslass","Sneasler"]),
T33("pclub-momimoka","momimoka","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Rillaboom","Heatran","Sneasler","Basculegion","Salamence","Kingambit"]),
T33("pclub-marcopla","Marcopla","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Rillaboom","Primarina","Heatran","Raichu","Farigiraf","Salamence"]),
T33("pclub-kyoto14","Kyoto14","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Rillaboom","Kingambit","Salamence","Basculegion","Sneasler","Heatran"]),
T33("pclub-farigiboy-c","FarigiBoy","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Heatran","Ninetales-Alola","Rillaboom","Basculegion","Garchomp","Sneasler"]),
T33("pclub-kingnoahc17","KingNoahC17","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Floette-Eternal","Incineroar","Rillaboom","Garchomp","Sneasler","Basculegion"]),
T33("pclub-yago-morais","Yago Morais","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Incineroar","Floette-Eternal","Rillaboom","Garchomp","Sneasler","Basculegion"]),
T33("pclub-yukiie","yukiie","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Whimsicott","Garchomp","Floette-Eternal","Basculegion","Charizard","Incineroar"]),
T33("pclub-shishio-ax","Shishio_Ax","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Tatsugiri-Stretchy","Dondozo","Flamigo","Sneasler","Camerupt","Mimikyu"]),
T33("pclub-mahir-x-b","Mahir X","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Regieleki","Salamence","Zangoose","Rillaboom","Basculegion","Heatran"]),
T33("pclub-smartymax1","smartymax1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Charizard","Whimsicott","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-nanamixd","nanamixd","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Floette-Eternal","Incineroar","Rillaboom","Garchomp","Sneasler","Basculegion"]),
T33("pclub-hq2009","Hq2009","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Raichu","Primarina","Farigiraf","Rillaboom","Heatran","Staraptor"])
);
var CORRDS={"pclub-cesar-aderezo":["Archaludon","Venusaur","Charizard","Pelipper","Grimmsnarl","Garchomp"],"pclub-bijo":["Garchomp","Charizard","Rillaboom","Sneasler","Whimsicott","Froslass"],"pclub-mateo-mendoza":["Rillaboom","Raichu","Incineroar","Basculegion","Regirock","Floette-Eternal"],"pclub-minhduc":["Rillaboom","Arcanine-Hisui","Basculegion","Kingambit","Latios","Registeel"],"pclub-coldtristan1":["Basculegion","Heatran","Froslass","Regieleki","Sneasler","Rillaboom"],"pclub-magnetman":["Staraptor","Rillaboom","Heatran","Primarina","Raichu","Latios"],"pclub-sheikko":["Rillaboom","Primarina","Heatran","Raichu","Farigiraf","Salamence"],"pclub-koroko58":["Heatran","Whimsicott","Regidrago","Staraptor","Rillaboom","Basculegion"],"pclub-vinnamon":["Farigiraf","Rillaboom","Chandelure","Primarina","Crabominable","Incineroar"],"pclub-giancarlo-abiera":["Froslass","Regieleki","Arcanine-Hisui","Rillaboom","Kingambit","Sneasler"],"pclub-baldovgc":["Heatran","Sneasler","Salamence","Raichu","Primarina","Rillaboom"],"pclub-kmmuller2020":["Heatran","Ninetales-Alola","Rillaboom","Basculegion","Garchomp","Sneasler"],"pclub-cptauroog-b":["Dondozo","Tatsugiri-Droopy","Kingambit","Sneasler","Scovillain","Ninetales-Alola"],"pclub-postar-b":["Salamence","Heatran","Meowscarada","Alcremie","Gyarados","Pawmot"],"pclub-afonso-trindade":["Heatran","Whimsicott","Rillaboom","Regidrago","Sneasler","Farigiraf"],"pclub-farigiboy-b":["Latios","Raichu","Ninetales-Alola","Kingambit","Heatran","Annihilape"],"pclub-zia":["Regieleki","Rillaboom","Latias","Primarina","Sneasler","Froslass"],"pclub-ludopowerlifts":["Raichu","Rillaboom","Primarina","Heatran","Kingambit","Salamence"],"pclub-shorty-sd":["Regidrago","Floette-Eternal","Gengar","Rillaboom","Primarina","Incineroar"],"pclub-metalmamemon":["Staraptor","Ninetales-Alola","Raichu","Heatran","Regidrago","Basculegion"],"pclub-forblaze-b":["Archaludon","Floette-Eternal","Sinistcha","Incineroar","Raichu","Pelipper"],"pclub-nmr-ueda":["Gengar","Hydreigon","Rillaboom","Primarina","Incineroar","Sneasler"]};
EQUIPOS.forEach(function(e){if(CORRDS[e.id]){e.equipo=CORRDS[e.id].join("\n\n");e.frase="Equipo de "+e.autor+" con "+CORRDS[e.id][0]+", "+CORRDS[e.id][1]+" y "+CORRDS[e.id][2]+".";e.frase_en="Team by "+e.autor+" with "+CORRDS[e.id][0]+", "+CORRDS[e.id][1]+" and "+CORRDS[e.id][2]+".";}});
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DV: pokemonchamp.club torneos dobles M-D p.13, sin codigo en la lista: codigo vacio, faltan sets. Incluye correccion de los seis de la tanda DU segun la lista completa. */
EQUIPOS.unshift(
T33("pclub-colba","Colba","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Froslass","Sneasler","Regieleki","Primarina","Heatran","Rillaboom"]),
T33("pclub-kmmuller2020-b","KMMULLER2020","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Garchomp","Sneasler","Basculegion","Heatran","Ninetales-Alola","Rillaboom"]),
T33("pclub-kaitokunnnnn","KaitoKunnnnn","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Indeedee-F","Basculegion-F","Whimsicott","Metagross","Regidrago","Sneasler"]),
T33("pclub-jackon17","Jackon17","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Staraptor","Rillaboom","Primarina","Gholdengo","Excadrill","Tyranitar"]),
T33("pclub-erizabeth","Erizabeth","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Gengar","Rillaboom","Incineroar","Primarina","Raichu","Kommo-o"]),
T33("pclub-oshawottmasterpaolo","OshawottMasterPaolo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Indeedee-F","Regidrago","Sneasler","Meganium","Metagross","Whimsicott"]),
T33("pclub-trey9523","Trey9523","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Heatran","Farigiraf","Sylveon","Regidrago","Pawmot","Rillaboom"]),
T33("pclub-mongju","Mongju","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Froslass","Rillaboom","Garchomp","Primarina","Regieleki","Heatran"]),
T33("pclub-naeolek","naeolek","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Zangoose","Primarina","Farigiraf","Heatran","Rillaboom","Regidrago"]),
T33("pclub-nouser","NoUser","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Ninetales-Alola","Salamence","Raichu","Rillaboom","Heatran","Sneasler"]),
T33("pclub-gotou-c","Gotou","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Glimmora","Floette-Eternal","Sinistcha","Sneasler","Heatran","Kingambit"]),
T33("pclub-stargazer16","Stargazer16","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Regieleki","Rillaboom","Dragonite","Heatran","Primarina","Froslass"]),
T33("pclub-goldheart","Goldheart","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Gyarados","Virizion","Talonflame","Audino","Registeel","Farigiraf"]),
T33("pclub-nehek","Nehek","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Indeedee-F","Absol","Crabominable","Ariados","Latias","Toucannon"]),
T33("pclub-animod","Animod","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Primarina","Raichu","Sneasler","Salamence","Heatran","Rillaboom"]),
T33("pclub-aman-vgc","Aman_VGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Dondozo","Whimsicott","Regieleki","Regidrago","Tatsugiri-Stretchy","Raichu"]),
T33("pclub-enzostj221","Enzostj221","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Heatran","Basculegion","Kingambit","Staraptor","Froslass","Rillaboom"]),
T33("pclub-furnoz","Furnoz","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Whimsicott","Regidrago","Sneasler","Indeedee-F","Gardevoir","Gengar"]),
T33("pclub-gabeeel","Gabeeel","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Froslass","Heatran","Rillaboom","Basculegion","Staraptor","Kingambit"])
);
var CORRDU={"pclub-braindamagevgc":["Kingambit","Basculegion","Dragonite","Ninetales-Alola","Raichu","Sneasler"],"pclub-arthur-p":["Froslass","Rillaboom","Sneasler","Heatran","Basculegion","Sylveon"],"pclub-duckoooo":["Latias","Gholdengo","Sneasler","Tsareena","Swampert","Pelipper"],"pclub-gouillou":["Floette-Eternal","Heatran","Rillaboom","Kingambit","Mudsdale","Latias"],"pclub-gus0z-b":["Regidrago","Gholdengo","Volcarona","Whimsicott","Milotic","Raichu"],"pclub-soup117":["Ninetales-Alola","Basculegion","Heatran","Regieleki","Sceptile","Rillaboom"],"pclub-daviduv":["Tyranitar","Staraptor","Excadrill","Heatran","Milotic","Sinistcha"],"pclub-nikolasnaiz":["Garchomp","Heatran","Regieleki","Basculegion","Rillaboom","Ninetales-Alola"],"pclub-quantum-ray":["Incineroar","Rillaboom","Sneasler","Floette-Eternal","Dondozo","Tatsugiri-Stretchy"],"pclub-gagartoo":["Rillaboom","Incineroar","Floette-Eternal","Regieleki","Basculegion","Garchomp"],"pclub-momimoka":["Whimsicott","Regidrago","Raichu","Sneasler","Heatran","Rillaboom"],"pclub-marcopla":["Pelipper","Archaludon","Grimmsnarl","Sinistcha","Latios","Registeel"],"pclub-kyoto14":["Indeedee-F","Heatran","Politoed","Golisopod","Hatterene","Sinistcha"],"pclub-farigiboy-c":["Annihilape","Latios","Heatran","Raichu","Rillaboom","Ninetales-Alola"],"pclub-kingnoahc17":["Farigiraf","Charizard","Basculegion","Grimmsnarl","Archaludon","Venusaur"],"pclub-yago-morais":["Basculegion","Sneasler","Milotic","Heatran","Froslass","Aerodactyl"],"pclub-yukiie":["Sylveon","Incineroar","Rillaboom","Camerupt","Dragapult","Farigiraf"],"pclub-shishio-ax":["Raichu","Salamence","Rillaboom","Heatran","Sneasler","Basculegion"],"pclub-mahir-x-b":["Regieleki","Sylveon","Sneasler","Rillaboom","Garchomp","Kingambit"],"pclub-smartymax1":["Heatran","Rillaboom","Clefable","Sneasler","Froslass","Regieleki"],"pclub-nanamixd":["Whimsicott","Basculegion","Regidrago","Incineroar","Charizard","Sneasler"],"pclub-hq2009":["Whimsicott","Heatran","Gholdengo","Rillaboom","Garchomp","Raichu"]};
EQUIPOS.forEach(function(e){if(CORRDU[e.id]){e.equipo=CORRDU[e.id].join("\n\n");e.frase="Equipo de "+e.autor+" con "+CORRDU[e.id][0]+", "+CORRDU[e.id][1]+" y "+CORRDU[e.id][2]+".";e.frase_en="Team by "+e.autor+" with "+CORRDU[e.id][0]+", "+CORRDU[e.id][1]+" and "+CORRDU[e.id][2]+".";}});
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DW: pokemonchamp.club torneos dobles M-D p.14, sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-pallesendovic","Pallesendovic","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Froslass","Sneasler","Heatran","Rillaboom","Basculegion","Kingambit"]),
T33("pclub-lorien","Lorien","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Heatran","Rillaboom","Salamence","Primarina","Sneasler","Raichu"]),
T33("pclub-javigh05","Javigh_05","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Garchomp","Primarina","Incineroar","Rillaboom","Froslass","Sneasler"]),
T33("pclub-aro","Aro","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Rillaboom","Incineroar","Basculegion","Floette-Eternal","Sneasler","Garchomp"]),
T33("pclub-dexter45","Dexter45","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Whimsicott","Charizard","Regidrago","Sneasler","Indeedee-F","Metagross"]),
T33("pclub-franticfranxx","franticfranxx","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Basculegion","Floette-Eternal","Rillaboom","Incineroar","Sneasler","Garchomp"]),
T33("pclub-b0sserino","b0sserino","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Whimsicott","Regidrago","Sneasler","Indeedee-F","Charizard","Metagross"]),
T33("pclub-vinz99","Vinz99","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Floette-Eternal","Incineroar","Rillaboom","Garchomp","Sneasler","Basculegion"]),
T33("pclub-trashstarqueen-b","trashstarqueen","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Froslass","Sneasler","Regieleki","Heatran","Rillaboom","Latias"]),
T33("pclub-andres2911","andres_2911","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Rillaboom","Gholdengo","Tatsugiri-Stretchy","Dondozo","Floette-Eternal","Sneasler"]),
T33("pclub-digiovgc","DigioVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Charizard","Whimsicott","Regidrago","Sneasler","Indeedee-F","Metagross"]),
T33("pclub-xbro1441","xbro1441","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Whimsicott","Regidrago","Sneasler","Indeedee-F","Charizard","Metagross"]),
T33("pclub-hugo-j","Hugo J","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Charizard","Whimsicott","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-iamnito","IamNito","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Rillaboom","Incineroar","Floette-Eternal","Basculegion","Sneasler","Garchomp"]),
T33("pclub-akash-vgc","Akash VGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Raichu","Primarina","Rillaboom","Salamence","Sneasler","Heatran"]),
T33("pclub-vailurie","Vailurie","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Floette-Eternal","Incineroar","Rillaboom","Garchomp","Sneasler","Basculegion"]),
T33("pclub-rubyglue5046","Rubyglue5046","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Tatsugiri-Stretchy","Dondozo","Camerupt","Mimikyu","Farigiraf","Flamigo"]),
T33("pclub-alexander-daly","Alexander Daly","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Pelipper","Venusaur","Archaludon","Sinistcha","Grimmsnarl","Basculegion"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DX: pokemonchamp.club torneos dobles M-D p.15, sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-jamsgameroom","JamsGameRoom","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Raichu","Floette-Eternal","Incineroar","Rillaboom","Basculegion","Heatran"]),
T33("pclub-charpie","charpie","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Heatran","Rillaboom","Basculegion","Raichu","Sneasler","Floette-Eternal"]),
T33("pclub-stonestormvgc","StoneStormVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Dragapult","Sneasler","Gardevoir","Milotic","Indeedee-F","Golisopod"]),
T33("pclub-devimccallion-b","DEVIMCCALLION","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Staraptor","Heatran","Rillaboom","Primarina","Regidrago","Farigiraf"]),
T33("pclub-jaguarr","JAGUARR","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Floette-Eternal","Regidrago","Sneasler","Kingambit","Whimsicott","Rillaboom"]),
T33("pclub-baras95","Baras95","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Floette-Eternal","Sneasler","Regieleki","Dragapult","Rillaboom","Heatran"]),
T33("pclub-danchunks7","danchunks7","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Rillaboom","Primarina","Heatran","Farigiraf","Regieleki","Salamence"]),
T33("pclub-zipvgc","ZipVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Farigiraf","Torkoal","Heatran","Staraptor","Rillaboom","Primarina"]),
T33("pclub-solrak","SolraK","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Froslass","Rillaboom","Corviknight","Heatran","Regieleki","Garchomp"]),
T33("pclub-emose","emose","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Regidrago","Whimsicott","Rillaboom","Sneasler","Gholdengo","Charizard"]),
T33("pclub-trevasvgc","TrevasVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Whimsicott","Sneasler","Rillaboom","Charizard","Regidrago","Gholdengo"]),
T33("pclub-ribombeeteacher","RibombeeTeacher","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Tatsugiri-Stretchy","Pelipper","Sylveon","Farigiraf","Archaludon","Rillaboom"]),
T33("pclub-undeadparadox","undeadparadox","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Regidrago","Whimsicott","Heatran","Sneasler","Rillaboom","Raichu"]),
T33("pclub-tricki-c","Tricki","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Metagross","Regidrago","Whimsicott","Gallade","Farigiraf","Heatran"]),
T33("pclub-shaikhvgc786","shaikhvgc786","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Kingambit","Raichu","Lycanroc","Ninetales-Alola","Rillaboom","Sneasler"]),
T33("pclub-justfranco","JustFranco","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Garchomp","Charizard","Incineroar","Toxapex","Venusaur","Sylveon"]),
T33("pclub-zinso","Zinso","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Heatran","Primarina","Farigiraf","Rillaboom","Garchomp","Staraptor"]),
T33("pclub-imstone","imstone","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Archaludon","Basculegion","Pelipper","Farigiraf","Garchomp","Mawile"]),
T33("pclub-frogo-b","frogo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Froslass","Rillaboom","Heatran","Garchomp","Toxapex","Regieleki"]),
T33("pclub-fluffy-m1n-b","Fluffy_m1n","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Sneasler","Froslass","Regieleki","Primarina","Rillaboom","Heatran"]),
T33("pclub-eduardo-leite","Eduardo_Leite","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Heatran","Rillaboom","Milotic","Froslass","Scovillain","Regieleki"]),
T33("pclub-alecs912","Alecs912","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Regidrago","Whimsicott","Sneasler","Charizard","Gholdengo","Rillaboom"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DY: pokemonchamp.club torneos dobles M-D p.16, sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-great-papayaman","Great Papayaman","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Tatsugiri-Stretchy","Dondozo","Rillaboom","Glimmora","Kingambit","Whimsicott"]),
T33("pclub-gielbakker-b","GielBakker","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Charizard","Whimsicott","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-kst-kampfi","KST | KAMPFI","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Whimsicott","Regidrago","Sneasler","Indeedee-F","Charizard","Metagross"]),
T33("pclub-xuanivgc","xuanivgc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Whimsicott","Garchomp","Floette-Eternal","Basculegion","Charizard","Incineroar"]),
T33("pclub-fatherof7","FatherOf7","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Heatran","Rillaboom","Salamence","Primarina","Sneasler","Raichu"]),
T33("pclub-lucardrgs","lucardrgs","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Heatran","Rillaboom","Salamence","Basculegion","Sneasler","Kingambit"]),
T33("pclub-sammyc","SammyC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Rillaboom","Heatran","Regieleki","Sneasler","Froslass","Primarina"]),
T33("pclub-enrivgc","enrivgc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Whimsicott","Charizard","Regidrago","Sneasler","Indeedee-F","Metagross"]),
T33("pclub-pingouinpkmn","PingouinPKMN","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Whimsicott","Regidrago","Sneasler","Indeedee-F","Charizard","Metagross"]),
T33("pclub-starboy-kaze","Starboy Kaze","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Rillaboom","Floette-Eternal","Incineroar","Basculegion","Sneasler","Garchomp"]),
T33("pclub-el-pepega-b","El_Pepega_Supreme","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Absol","Heatran","Latios","Gholdengo","Kingambit","Whimsicott"]),
T33("pclub-andre-elias","André Elias","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Tatsugiri-Stretchy","Dondozo","Mimikyu","Flamigo","Camerupt","Gourgeist"]),
T33("pclub-ilkrosirjs","ilkrosirjs","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Whimsicott","Garchomp","Floette-Eternal","Basculegion","Charizard","Incineroar"]),
T33("pclub-hazarai","Hazarai","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Whimsicott","Regidrago","Gholdengo","Rillaboom","Charizard","Sneasler"]),
T33("pclub-sooner-b","Sooner","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Floette-Eternal","Incineroar","Rillaboom","Garchomp","Sneasler","Basculegion"]),
T33("pclub-mengakyo","Mengakyo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Whimsicott","Regidrago","Sneasler","Indeedee-F","Charizard","Metagross"]),
T33("pclub-kmdo","Kmdo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Raichu","Primarina","Sneasler","Salamence","Rillaboom","Heatran"]),
T33("pclub-will-bird","Will Bird","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Whimsicott","Regidrago","Gholdengo","Rillaboom","Charizard","Sneasler"]),
T33("pclub-jorge-g","Jorge G","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Whimsicott","Regidrago","Sneasler","Indeedee-F","Charizard","Metagross"]),
T33("pclub-jeanryupr","JeanRyuPR","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Typhlosion-Hisui","Whimsicott","Sneasler","Rillaboom","Basculegion","Ninetales-Alola"]),
T33("pclub-elbosspr787","ElBossPR787","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Heatran","Basculegion-F","Rillaboom","Kingambit","Sneasler","Salamence"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 DZ: pokemonchamp.club torneos dobles M-D p.17, sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-aro-b","Aro","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Regidrago","Camerupt","Staraptor","Indeedee-M","Virizion","Maushold"]),
T33("pclub-carlinhos1v2050","Carlinhos1v2050_67","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Charizard","Whimsicott","Gholdengo","Regidrago","Incineroar","Raichu"]),
T33("pclub-ilrepe","IlRepe","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Indeedee-F","Charizard","Metagross","Whimsicott","Sneasler","Regidrago"]),
T33("pclub-xsuai","xSuai","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Froslass","Sneasler","Heatran","Rillaboom","Primarina","Garchomp"]),
T33("pclub-josiah10","Josiah10","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Virizion","Glaceon","Palafin","Froslass","Diggersby","Whimsicott"]),
T33("pclub-kingkyrill","KingKyrill","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Regieleki","Basculegion","Floette-Eternal","Heatran","Sneasler","Rillaboom"]),
T33("pclub-charmoffense","Charmoffense","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Metagross","Whimsicott","Regidrago","Charizard","Indeedee-F","Sneasler"]),
T33("pclub-gus0z-c","Gus_0Z","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Basculegion","Scovillain","Archaludon","Pelipper","Grimmsnarl","Latias"]),
T33("pclub-nullith","Nullith","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Rillaboom","Vivillon","Politoed","Incineroar","Kingambit","Gengar"]),
T33("pclub-sorushi","Sorushi","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Regidrago","Charizard","Whimsicott","Gholdengo","Sneasler","Rillaboom"]),
T33("pclub-daredevilzz26","Daredevilzz26","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Tyranitar","Gholdengo","Sinistcha","Excadrill","Milotic","Staraptor"]),
T33("pclub-moritz","Moritz","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Sinistcha","Grimmsnarl","Pelipper","Swampert","Archaludon","Raichu"]),
T33("pclub-merolero","merolero","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Whimsicott","Farigiraf","Regidrago","Charizard","Metagross","Sneasler"]),
T33("pclub-storm2184","Storm2184","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Sneasler","Archaludon","Pelipper","Indeedee-F","Gardevoir","Regidrago"]),
T33("pclub-qwertzu7002","qwertzu7002","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Ninetales-Alola","Garchomp","Regieleki","Heatran","Basculegion","Rillaboom"]),
T33("pclub-magnetman-b","Magnetman","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Salamence","Primarina","Rillaboom","Raichu","Sneasler","Heatran"]),
T33("pclub-angrybook-b","angrybook","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Basculegion","Kingambit","Latias","Mamoswine","Incineroar","Meganium"]),
T33("pclub-twexxx","Twexxx","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Sneasler","Golisopod","Raichu","Basculegion","Pelipper","Archaludon"]),
T33("pclub-milka","MILKA","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Staraptor","Primarina","Heatran","Latios","Rillaboom","Raichu"]),
T33("pclub-magovgc","MagoVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Whimsicott","Glimmora","Tatsugiri-Stretchy","Regidrago","Dondozo","Heatran"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EA: pokemonchamp.club torneos dobles M-D p.18, sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-frogo-c","frogo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Arcanine-Hisui","Latias","Sneasler","Kingambit","Rillaboom","Gengar"]),
T33("pclub-austinmcballs","AustinMcballs","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Indeedee-F","Whimsicott","Sneasler","Metagross","Charizard","Regidrago"]),
T33("pclub-lucario15","lucario15","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Whimsicott","Garchomp","Floette-Eternal","Basculegion","Charizard","Incineroar"]),
T33("pclub-ziriux","ZiriuX","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Whimsicott","Charizard","Sneasler","Regidrago","Metagross","Indeedee-F"]),
T33("pclub-frankina","frankina","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Whimsicott","Regidrago","Sneasler","Indeedee-F","Charizard","Metagross"]),
T33("pclub-finnzvgc","FinnzVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Indeedee-F","Metagross","Whimsicott","Sneasler","Regidrago","Charizard"]),
T33("pclub-astrocatvgc","AstroCatVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Whimsicott","Charizard","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-glum-jr","glum jr","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Indeedee-F","Whimsicott","Regidrago","Sneasler","Charizard","Metagross"]),
T33("pclub-tigerozi11","tigerozi11","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Metagross","Whimsicott","Regidrago","Charizard","Indeedee-F","Sneasler"]),
T33("pclub-peppe","Peppe","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Whimsicott","Regidrago","Charizard","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-sleepysilvervgc","SleepySilverVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Charizard","Whimsicott","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-chosenpig32","ChosenPig32","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Charizard","Whimsicott","Regidrago","Sneasler","Indeedee-F","Metagross"]),
T33("pclub-jackson-c","Jackson C","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Ninetales-Alola","Latias","Kingambit","Sneasler","Rillaboom","Heatran"]),
T33("pclub-nervox","NervoX","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Whimsicott","Regidrago","Sneasler","Indeedee-F","Charizard","Metagross"]),
T33("pclub-raincastle","Raincastle","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Grimmsnarl","Pelipper","Archaludon","Sinistcha","Basculegion","Latios"]),
T33("pclub-andre-elias-b","André Elias","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Tatsugiri-Stretchy","Dondozo","Mimikyu","Flamigo","Camerupt","Gourgeist"]),
T33("pclub-nico97","Nico97","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Whimsicott","Charizard","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-samuvgc93","SamuVGC93","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Whimsicott","Charizard","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-thegoatedguy","TheGoatedGuy","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Charizard","Whimsicott","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-redsoultcg","RedsoulTCG","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Whimsicott","Charizard","Regidrago","Metagross","Sneasler","Indeedee-F"]),
T33("pclub-flaneurx","Flaneurx","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Garchomp","Jolteon","Charizard","Gliscor","Sceptile","Rotom-Wash"]),
T33("pclub-vortex-bhai","Vortex_bhai","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Charizard","Whimsicott","Regidrago","Metagross","Sneasler","Indeedee-F"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EB: pokemonchamp.club torneos dobles M-D p.19, sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-arteartistico","ArteArtistico","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Golisopod","Pelipper","Regidrago","Meganium","Glimmora","Incineroar"]),
T33("pclub-tobse69","tobse69","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Rillaboom","Primarina","Talonflame","Lucario","Raichu","Garchomp"]),
T33("pclub-sopheon","sopheon","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Heatran","Rillaboom","Ninetales-Alola","Garchomp","Raichu","Basculegion"]),
T33("pclub-nicolas-scilipoti","Nicolás Scilipoti","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Garchomp","Golisopod","Grimmsnarl","Basculegion","Archaludon","Pelipper"]),
T33("pclub-gus0z-d","Gus_0Z","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Basculegion-F","Archaludon","Klefki","Latias","Scovillain","Kommo-o"]),
T33("pclub-fearcobra55","Fearcobra55","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Dondozo","Incineroar","Regieleki","Tatsugiri-Stretchy","Flamigo","Hawlucha"]),
T33("pclub-rahzar","Rahzar","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Annihilape","Garchomp","Charizard","Whimsicott","Floette-Eternal","Kingambit"]),
T33("pclub-trandung321","Trandung321","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Salamence","Kingambit","Raichu","Sylveon","Heatran","Basculegion"]),
T33("pclub-dialghite","dialghite","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Whimsicott","Regidrago","Registeel","Charizard","Rillaboom","Terrakion"]),
T33("pclub-sopheon-b","sopheon","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Regidrago","Typhlosion-Hisui","Glimmora","Primarina","Whimsicott","Tsareena"]),
T33("pclub-liamvgc1","liamvgc1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Charizard","Whimsicott","Glimmora","Floette-Eternal","Indeedee-F","Regidrago"]),
T33("pclub-angelo6710","Angelo6710","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Latias","Heatran","Rillaboom","Sneasler","Kingambit","Regidrago"]),
T33("pclub-maj0r","Maj0r","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Froslass","Regieleki","Rillaboom","Sneasler","Tatsugiri-Stretchy","Dondozo"]),
T33("pclub-olymak","Olymak","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Basculegion","Indeedee-F","Armarouge","Salamence","Sneasler","Sylveon"]),
T33("pclub-jameskbostock","jameskbostock","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Incineroar","Espathra","Rillaboom","Heatran","Raichu","Primarina"]),
T33("pclub-angel-r","Angel R","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Zangoose","Rillaboom","Raichu","Heatran","Floette-Eternal","Basculegion"]),
T33("pclub-tenki-b","tenki","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Sneasler","Primarina","Armarouge","Dragonite","Heliolisk","Indeedee-F"]),
T33("pclub-heatranvgc","HeatranVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Staraptor","Heatran","Rillaboom","Raichu","Farigiraf","Sylveon"]),
T33("pclub-darthglacies","DarthGlacies","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Pelipper","Tatsugiri-Stretchy","Whimsicott","Basculegion","Garchomp","Metagross"]),
T33("pclub-aregularguy","ARegularGuy","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Froslass","Regieleki","Heatran","Kingambit","Rillaboom","Sneasler"]),
T33("pclub-ezamericojr","EzAmericoJr","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Archaludon","Pelipper","Grimmsnarl","Basculegion","Charizard","Sinistcha"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EC: pokemonchamp.club torneos dobles M-D p.20, sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-gielbakker-c","GielBakker","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Regieleki","Froslass","Rillaboom","Sneasler","Heatran","Salamence"]),
T33("pclub-michaelderbeste","MichaelderBeste","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Talonflame","Garchomp","Kingambit","Floette-Eternal","Rillaboom","Salamence"]),
T33("pclub-flaneurx-b","Flaneurx","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Garchomp","Jolteon","Heatran","Grimmsnarl","Basculegion","Sylveon"]),
T33("pclub-yamhvgc-b","YamhVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Glimmora","Charizard","Primarina","Regidrago","Whimsicott","Golisopod"]),
T33("pclub-magic-rana","Magic_rana","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Archaludon","Pelipper","Charizard","Whimsicott","Basculegion","Sinistcha"]),
T33("pclub-profskarmoryyt","ProfSkarmoryYT","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Dondozo","Regieleki","Tatsugiri-Stretchy","Hawlucha","Flamigo","Kingambit"]),
T33("pclub-tatr-eden-soul","T-ATR Eden-Soul","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Heatran","Basculegion","Rillaboom","Regieleki","Sneasler","Salamence"]),
T33("pclub-lpz","LpZ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Kingambit","Sylveon","Basculegion","Heatran","Grimmsnarl","Salamence"]),
T33("pclub-nzell","Nzell","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Indeedee-F","Basculegion","Kingambit","Charizard","Archaludon","Pelipper"]),
T33("pclub-luwottini","Luwottini","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Charizard","Whimsicott","Garchomp","Regidrago","Glimmora","Primarina"]),
T33("pclub-yzui","Yzui","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Gengar","Rillaboom","Tyranitar","Raichu","Armarouge","Indeedee-F"]),
T33("pclub-pepe1994","pepe1994","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Primarina","Charizard","Whimsicott","Regidrago","Rillaboom","Garchomp"]),
T33("pclub-tatr-lufa","T-ATR Lufa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Charizard","Whimsicott","Regidrago","Primarina","Typhlosion","Sneasler"]),
T33("pclub-seabass09014","Seabass09014","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Basculegion","Sylveon","Kingambit","Heatran","Grimmsnarl","Salamence"]),
T33("pclub-zach-k","Zach K","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Delphox","Whimsicott","Charizard","Rillaboom","Raichu","Regidrago"]),
T33("pclub-maximiliano-yacante","Maximiliano Yacante","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Heatran","Rillaboom","Sneasler","Salamence","Primarina","Raichu"]),
T33("pclub-marowakky","Marowakky","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Delphox","Whimsicott","Charizard","Garchomp","Primarina","Glimmora"]),
T33("pclub-heroictitan","HeroicTitan","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Grimmsnarl","Archaludon","Pelipper","Basculegion","Charizard","Sinistcha"]),
T33("pclub-nefastto","Nefastto","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=20&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Charizard","Whimsicott","Rillaboom","Regidrago","Primarina","Garchomp"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 ED: pokemonchamp.club torneos dobles M-D p.21, sin codigo en la lista: codigo vacio, faltan sets. */
EQUIPOS.unshift(
T33("pclub-tobias-fioranelli","tobías fioranelli","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Primarina","Gholdengo","Salamence","Tyranitar","Excadrill","Sinistcha"]),
T33("pclub-cfoowl","Cfoowl","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Primarina","Staraptor","Raichu","Rillaboom","Dragapult","Heatran"]),
T33("pclub-ariachrome","ariachrome","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Froslass","Sneasler","Latias","Regieleki","Rillaboom","Heatran"]),
T33("pclub-pomelo","Pomelo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Talonflame","Raichu","Rillaboom","Heatran","Primarina","Sneasler"]),
T33("pclub-oriion","OriioN","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Regidrago","Indeedee-F","Charizard","Terrakion","Whimsicott","Floette-Eternal"]),
T33("pclub-tricki","Tricki","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Heatran","Farigiraf","Whimsicott","Golurk","Mawile","Meowscarada"]),
T33("pclub-anth0wick","anth0wick","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Froslass","Rillaboom","Incineroar","Latios","Registeel","Basculegion"]),
T33("pclub-agnesw4","Agnesw4","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Charizard","Indeedee-F","Regidrago","Metagross","Whimsicott","Sneasler"]),
T33("pclub-nico-sessa","Nico Sessa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Zangoose","Klefki","Swampert","Dragapult","Pelipper","Archaludon"]),
T33("pclub-newadi6","NewAdi6","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Kingambit","Sneasler","Tatsugiri-Stretchy","Froslass","Rillaboom","Dondozo"]),
T33("pclub-certainlight","CertainLight","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Gengar","Regidrago","Heatran","Charizard","Whimsicott","Maushold"]),
T33("pclub-awelo","Awelo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Golisopod","Archaludon","Basculegion-F","Sneasler","Raichu","Pelipper"]),
T33("pclub-gonzalo58","Gonzalo_58","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Latios","Regieleki","Rillaboom","Sneasler","Froslass","Heatran"]),
T33("pclub-iams","IamS","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Regieleki","Dragonite","Kingambit","Primarina","Sneasler","Delphox"]),
T33("pclub-saeorre","SaeOrre","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Heatran","Rillaboom","Dragapult","Regieleki","Sneasler","Floette-Eternal"]),
T33("pclub-nymphalycorne","NymphaLycorne","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Whimsicott","Regidrago","Armarouge","Indeedee-F","Gholdengo","Staraptor"]),
T33("pclub-aerxdri","aerxdri","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Heatran","Regieleki","Staraptor","Basculegion","Floette-Eternal","Regidrago"]),
T33("pclub-lighthouses","lighthouses","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Glimmora","Staraptor","Rillaboom","Dragapult","Heatran","Primarina"]),
T33("pclub-celli1904","Celli1904","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Latias","Ceruledge","Mamoswine","Scizor","Gyarados","Staraptor"]),
T33("pclub-igi2408","Igi2408","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Dondozo","Rillaboom","Sneasler","Ninetales-Alola","Kingambit","Tatsugiri-Stretchy"]),
T33("pclub-degrymz","DeGrymz","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Primarina","Rillaboom","Farigiraf","Regidrago","Heatran","Staraptor"]),
T33("pclub-sbaffland","Sbaffland","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Latias","Raichu","Heatran","Sylveon","Basculegion","Sinistcha"]),
T33("pclub-sitrusc","SitrusC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=21&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-02",["Sneasler","Rillaboom","Froslass","Regieleki","Heatran","Milotic"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EE: pokemonchamp.club dobles M-D recientes p.1, codigo solo si la lista lo da, faltan sets. */
EQUIPOS.unshift(
T34("pclub-kaito","Kaito","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-19","9Y7U4R7XJ8",["Salamence","Kingambit","Indeedee-F","Armarouge","Talonflame","Raichu"]),
T33("pclub-botty","Botty","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-19",["Staraptor","Primarina","Rillaboom","Dragapult","Heatran","Raichu"]),
T33("pclub-ibrahimm","IbrahimM","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-19",["Staraptor","Raichu","Primarina","Heatran","Rillaboom","Dragapult"]),
T33("pclub-darthmorton","DarthMorton","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-19",["Charizard","Whimsicott","Ninetales-Alola","Garchomp","Metagross","Quaquaval"]),
T34("pclub-ryota-otsubo-b","Ryota Otsubo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18","U8U6J7FHTN",["Charizard","Glimmora","Whimsicott","Floette-Eternal","Regidrago","Primarina"]),
T34("pclub-shuka","shuka","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18","1CK1FSLQ3J",["Camerupt","Torkoal","Rillaboom","Garchomp","Sinistcha","Raichu"]),
T33("pclub-noktuska","Noktuska","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Charizard","Whimsicott","Venusaur","Glimmora","Primarina","Garchomp"]),
T33("pclub-merko","Merko","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Kingambit","Sylveon","Salamence","Heatran","Grimmsnarl","Basculegion"]),
T33("pclub-kyler101","Kyler101","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Skarmory","Raichu","Sneasler","Rillaboom","Salamence","Primarina"]),
T33("pclub-ilmuga","IlMuga","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Dragapult","Sneasler","Golisopod","Kangaskhan","Salamence","Sylveon"]),
T33("pclub-aaroncito4","Aaroncito_4","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Volcarona","Whimsicott","Garchomp","Primarina","Regidrago","Farigiraf"]),
T33("pclub-j29reborn","j29reborn","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Typhlosion","Sylveon","Incineroar","Aegislash","Whimsicott","Hydreigon"]),
T33("pclub-frogo-d","frogo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Glimmora","Staraptor","Rillaboom","Dragapult","Heatran","Primarina"]),
T33("pclub-begonia17","Begonia17","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Regidrago","Whimsicott","Charizard","Gholdengo","Primarina","Farigiraf"]),
T33("pclub-evan-m","Evan M","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Basculegion","Archaludon","Pelipper","Grimmsnarl","Sinistcha","Charizard"]),
T34("pclub-michael-kelsch-c","Michael Kelsch","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18","DTXWG13J3M",["Flamigo","Gengar","Primarina","Farigiraf","Regidrago","Incineroar"]),
T33("pclub-kremling","Kremling","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Charizard","Whimsicott","Gholdengo","Arcanine-Hisui","Glimmora","Primarina"]),
T33("pclub-lavender","Lavender","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Armarouge","Indeedee-M","Staraptor","Whimsicott","Latias","Regigigas"]),
T33("pclub-federico-guitin","Federico Guitin","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Palafin","Pelipper","Archaludon","Basculegion","Sinistcha","Charizard"]),
T33("pclub-viophoenixvgc","VioPhoenixVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=1&category=featured&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Arcanine","Whimsicott","Basculegion","Latias","Maushold","Sneasler"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Correccion EE segun lista completa pokemonchamp.club dobles M-D p.1. */
(function(){var C={
"pclub-kaito":["RYVVXSDEJC",["Salamence","Sneasler","Armarouge","Regidrago","Primarina","Indeedee-F"]],
"pclub-botty":["",["Raichu","Staraptor","Heatran","Rillaboom","Basculegion","Ninetales-Alola"]],
"pclub-ibrahimm":["",["Regidrago","Metagross","Indeedee-F","Quaquaval","Rillaboom","Talonflame"]],
"pclub-darthmorton":["",["Floette-Eternal","Incineroar","Rillaboom","Basculegion","Sneasler","Regieleki"]],
"pclub-ryota-otsubo-b":["KHNS19LFDV",["Farigiraf","Camerupt","Regidrago","Rillaboom","Primarina","Zangoose"]],
"pclub-shuka":["0NWQ38QVE8",["Sneasler","Incineroar","Charizard","Regidrago","Whimsicott","Basculegion"]],
"pclub-noktuska":["",["Pelipper","Venusaur","Archaludon","Metagross","Grimmsnarl","Charizard"]],
"pclub-merko":["",["Primarina","Sneasler","Tyranitar","Rillaboom","Heatran","Skarmory"]],
"pclub-kyler101":["",["Kingambit","Whimsicott","Charizard","Regidrago","Glimmora","Farigiraf"]],
"pclub-ilmuga":["",["Froslass","Regieleki","Heatran","Rillaboom","Sneasler","Dragapult"]],
"pclub-aaroncito4":["",["Whimsicott","Garchomp","Floette-Eternal","Basculegion","Charizard","Incineroar"]],
"pclub-j29reborn":["",["Whimsicott","Regidrago","Indeedee-F","Sneasler","Charizard","Metagross"]],
"pclub-frogo-d":["",["Raichu","Camerupt","Primarina","Incineroar","Rillaboom","Farigiraf"]],
"pclub-begonia17":["",["Raichu","Pelipper","Archaludon","Golisopod","Grimmsnarl","Basculegion"]],
"pclub-evan-m":["",["Floette-Eternal","Raichu","Basculegion","Rillaboom","Incineroar","Volcarona"]],
"pclub-kremling":["",["Staraptor","Regidrago","Arcanine-Hisui","Gholdengo","Kingambit","Whimsicott"]],
"pclub-lavender":["",["Whimsicott","Metagross","Regidrago","Sneasler","Indeedee-M","Charizard"]],
"pclub-federico-guitin":["",["Latias","Regigigas","Palafin","Terrakion","Arcanine","Gholdengo"]],
"pclub-viophoenixvgc":["",["Regidrago","Ninetales-Alola","Rillaboom","Gengar","Kingambit","Sneasler"]]};
EQUIPOS.forEach(function(e){var c=C[e.id];if(c){e.codigo=c[0];e.equipo=c[1].join("\n\n");e.frase="Equipo dobles M-D con "+c[1][0]+", "+c[1][1]+" y "+c[1][2]+" al frente.";e.frase_en="M-D doubles team led by "+c[1][0]+", "+c[1][1]+" and "+c[1][2]+".";}});})();

/* Tanda 2026-12-18 EF: pokemonchamp.club torneos dobles M-D p.1, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-lpz-b","LpZ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-18",["Charizard","Metagross","Regidrago","Sneasler","Indeedee-F","Whimsicott"]),
T33("pclub-wet-flakes","Wet_Flakes","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17",["Tatsugiri-Stretchy","Farigiraf","Kingambit","Rillaboom","Dondozo","Blaziken"]),
T33("pclub-gaurav-g","GAURAV G","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17",["Meowscarada","Rotom","Sneasler","Froslass","Flygon","Virizion"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EG: pokemonchamp.club torneos dobles M-D p.2, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-mimilaxx","Mimilaxx","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17",["Gholdengo","Tyranitar","Milotic","Excadrill","Staraptor","Sinistcha"]),
T33("pclub-leon000","Leon000","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17",["Whimsicott","Charizard","Garchomp","Floette-Eternal","Basculegion","Incineroar"]),
T33("pclub-gkmplx-leo","Gkmplx_Leo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17",["Floette-Eternal","Rillaboom","Incineroar","Dondozo","Tatsugiri-Stretchy","Sneasler"]),
T33("pclub-deluludondozo","deluludondozo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17",["Raichu","Flamigo","Kingambit","Charizard","Farigiraf","Rillaboom"]),
T33("pclub-arzcher","Arzcher","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17",["Pelipper","Venusaur","Archaludon","Charizard","Grimmsnarl","Swampert"]),
T33("pclub-shuckleonlyfan","ShuckleOnlyFan","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Heatran","Tyranitar","Excadrill","Salamence","Sinistcha","Milotic"]),
T33("pclub-dylan-e","Dylan E","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Tatsugiri-Droopy","Delphox","Dondozo","Sinistcha","Sneasler","Kingambit"]),
T33("pclub-gotou-b","Gotou","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Salamence","Sneasler","Heatran","Kingambit","Primarina","Rillaboom"]),
T33("pclub-lucky","Lucky","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Raichu","Sneasler","Salamence","Primarina","Rillaboom","Heatran"]),
T33("pclub-gus0z-b","Gus_0Z","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Whimsicott","Regidrago","Metagross","Sneasler","Indeedee-F","Charizard"]),
T33("pclub-topethi","Topethi","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Latias","Incineroar","Rillaboom","Terrakion","Gholdengo","Floette-Eternal"]),
T33("pclub-natsu1","Natsu_1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Arcanine","Latias","Glaceon","Lycanroc","Vaporeon","Ninetales-Alola"]),
T33("pclub-kamikazekidgc","KamikazekidGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Golisopod","Archaludon","Pelipper","Sinistcha","Terrakion","Regieleki"]),
T33("pclub-trashstarqueen","trashstarqueen","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Froslass","Sneasler","Kingambit","Heatran","Basculegion","Rillaboom"]),
T33("pclub-raventually","raventually","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Froslass","Regice","Regieleki","Heatran","Basculegion","Scrafty"]),
T33("pclub-clouddino","CloudDino","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Froslass","Sneasler","Regieleki","Heatran","Rillaboom","Latias"]),
T33("pclub-cross2","Cross2","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Camerupt","Rillaboom","Farigiraf","Sableye","Dondozo","Tatsugiri-Stretchy"]),
T33("pclub-dao-h","Dao H","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Abomasnow","Heatran","Primarina","Farigiraf","Salamence","Sneasler"]),
T33("pclub-luc-as1","Luc_as1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Sneasler","Primarina","Indeedee-F","Gardevoir","Regidrago","Armarouge"]),
T33("pclub-brazbr","BrazBR","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Metagross","Regidrago","Whimsicott","Charizard","Primarina","Sneasler"]),
T33("pclub-maxdeesevgc","maxdeesevgc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Tatsugiri-Stretchy","Floette-Eternal","Dondozo","Pikachu","Glimmora","Talonflame"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EH: pokemonchamp.club torneos dobles M-D p.3, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-el-pepega-supreme","El_Pepega_Supreme","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Meganium","Rillaboom","Primarina","Incineroar","Latias","Sinistcha"]),
T33("pclub-gio404","Gio404","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Pelipper","Golisopod","Swampert","Archaludon","Sinistcha","Skarmory"]),
T33("pclub-merko-b","Merko","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Tyranitar","Sneasler","Garchomp","Sylveon","Heatran","Primarina"]),
T33("pclub-byfrost1","Byfrost1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Salamence","Raichu","Primarina","Rillaboom","Heatran","Sneasler"]),
T33("pclub-skyl1ne","SkyL1ne","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Charizard","Whimsicott","Garchomp","Glimmora","Primarina","Regidrago"]),
T33("pclub-meriwis","Meriwis","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Incineroar","Delphox","Primarina","Charizard","Whimsicott","Regidrago"]),
T33("pclub-plipping","Plipping","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Pelipper","Charizard","Whimsicott","Regidrago","Garchomp","Primarina"]),
T33("pclub-danchunks7","danchunks7","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Regieleki","Floette-Eternal","Garchomp","Heatran","Sneasler","Kingambit"]),
T33("pclub-aaronespat3","aaronespat3","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Glimmora","Arcanine-Hisui","Charizard","Whimsicott","Gholdengo","Primarina"]),
T33("pclub-xubaca","xubaca","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Charizard","Whimsicott","Latias","Primarina","Regidrago","Garchomp"]),
T33("pclub-nome-muito-bom","nome muito bom","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Gholdengo","Raichu","Froslass","Kingambit","Rillaboom","Heatran"]),
T33("pclub-hunnidmiles","Hunnidmiles","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Gholdengo","Kingambit","Sneasler","Heatran","Rillaboom","Basculegion"]),
T33("pclub-ewanga","EwanGa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Raichu","Charizard","Whimsicott","Garchomp","Primarina","Regidrago"]),
T33("pclub-soilchemy","Soilchemy","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Charizard","Whimsicott","Metagross","Indeedee-F","Regidrago","Sneasler"]),
T33("pclub-carni","Carni","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Charizard","Whimsicott","Arcanine-Hisui","Gholdengo","Primarina","Glimmora"]),
T33("pclub-systemsolo","systemsolo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Tatsugiri-Stretchy","Rillaboom","Kingambit","Floette-Eternal","Dondozo","Sneasler"]),
T33("pclub-champninjastar","champninjastar","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Alakazam","Rillaboom","Kingambit","Greninja","Incineroar","Farigiraf"]),
T33("pclub-shplays","SHPlays","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Raichu","Salamence","Primarina","Heatran","Rillaboom","Sneasler"]),
T33("pclub-thephil","ThePhil","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Salamence","Raichu","Heatran","Rillaboom","Primarina","Sneasler"]),
T33("pclub-jul791","Jul791","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Ninetales-Alola","Sneasler","Regieleki","Heatran","Rillaboom","Latios"]),
T33("pclub-yenyen199","YenYen199","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Kommo-o","Sinistcha","Lycanroc","Regidrago","Whimsicott","Charizard"]),
T33("pclub-tryyourbest1","tryyourbest 1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Farigiraf","Archaludon","Pelipper","Clefable","Sinistcha","Basculegion"]),
T33("pclub-blazingsolvgc","BlazingSolVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Charizard","Whimsicott","Regidrago","Primarina","Garchomp","Glimmora"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EI: pokemonchamp.club torneos dobles M-D p.4, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-sascha-kirin-e","Sascha Kirin E","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Cobalion","Rillaboom","Heatran","Ninetales-Alola","Gengar","Latias"]),
T33("pclub-mahir-x","Mahir X","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Regieleki","Sylveon","Sneasler","Rillaboom","Garchomp","Kingambit"]),
T33("pclub-italo-muniz","Ítalo Muniz","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Froslass","Garchomp","Heatran","Rillaboom","Sneasler","Primarina"]),
T33("pclub-incineroar","Incineroar","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Charizard","Whimsicott","Regidrago","Sneasler","Metagross","Farigiraf"]),
T33("pclub-forblaze","Forblaze","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Whimsicott","Charizard","Regidrago","Sneasler","Indeedee-F","Metagross"]),
T33("pclub-diego-de-vivo","Diego De Vivo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Indeedee-F","Regidrago","Whimsicott","Sneasler","Charizard","Metagross"]),
T33("pclub-volttacklevgc","VoltTackleVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Gengar","Kommo-o","Incineroar","Primarina","Rillaboom","Raichu"]),
T33("pclub-koiboi","KoiBoi","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Farigiraf","Kingambit","Camerupt","Regidrago","Rillaboom","Sylveon"]),
T33("pclub-mao-harada","Mao Harada","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Raichu","Farigiraf","Primarina","Staraptor","Rillaboom","Heatran"]),
T33("pclub-brisxx","Brisxx","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Heatran","Rillaboom","Salamence","Excadrill","Tyranitar","Primarina"]),
T33("pclub-odlaa","Odlaa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Cobalion","Excadrill","Tyranitar","Milotic","Salamence","Rillaboom"]),
T33("pclub-madelinestarling","madelinestarling","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Rillaboom","Basculegion","Incineroar","Sneasler","Garchomp","Floette-Eternal"]),
T33("pclub-kanadevgc","KanadeVgc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Raichu","Camerupt","Incineroar","Rillaboom","Primarina","Farigiraf"]),
T33("pclub-jaylun","Jaylun","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Camerupt","Farigiraf","Incineroar","Primarina","Rillaboom","Raichu"]),
T33("pclub-fizzy14","Fizzy14","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Heatran","Sneasler","Rillaboom","Basculegion","Salamence","Kingambit"]),
T33("pclub-edward0516-b","Edward0516","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Whimsicott","Charizard","Rillaboom","Regieleki","Farigiraf","Garchomp"]),
T33("pclub-yenyen199-b","YenYen199","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Rillaboom","Raichu","Staraptor","Regidrago","Arcanine-Hisui","Gholdengo"]),
T33("pclub-akimain","AKImain","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Tyranitar","Excadrill","Gholdengo","Milotic","Sinistcha","Staraptor"]),
T33("pclub-angrybook","angrybook","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Mamoswine","Latias","Basculegion","Kingambit","Meganium","Incineroar"]),
T33("pclub-whiteroar","WhiteRoar","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Baxcalibur","Primarina","Ninetales-Alola","Rillaboom","Gengar","Heatran"]),
T33("pclub-gamercatz","Gamercatz","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Politoed","Delphox","Regieleki","Rillaboom","Swampert","Grafaiai"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Correccion de nombre segun revisar.html: Indeedee macho se reconoce como Indeedee. */
EQUIPOS.forEach(function(e){if(e.equipo)e.equipo=e.equipo.split("Indeedee-M").join("Indeedee");if(e.frase)e.frase=e.frase.split("Indeedee-M").join("Indeedee");if(e.frase_en)e.frase_en=e.frase_en.split("Indeedee-M").join("Indeedee");});

/* Tanda 2026-12-18 EJ: pokemonchamp.club torneos dobles M-D p.5, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-lorcylovesyou","lorcylovesyou","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Heatran","Rillaboom","Basculegion","Salamence","Sneasler","Kingambit"]),
T33("pclub-pangardi","Pangardi","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Incineroar","Raichu","Floette-Eternal","Regirock","Rillaboom","Basculegion"]),
T33("pclub-dimkakoren","Dimkakoren","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Basculegion","Pelipper","Archaludon","Golisopod","Raichu","Sneasler"]),
T33("pclub-dr-bejan","Dr_Bejan","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Basculegion","Heatran","Ninetales-Alola","Rillaboom","Gengar","Garchomp"]),
T33("pclub-hirseknabe","Hirseknabe","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Rillaboom","Garchomp","Dondozo","Tatsugiri-Droopy","Incineroar","Volcarona"]),
T33("pclub-katiclus","Katiclus","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Basculegion","Meganium","Kingambit","Sneasler","Latias","Lycanroc"]),
T33("pclub-josep-p","Josep P","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Froslass","Heatran","Regieleki","Primarina","Sneasler","Rillaboom"]),
T33("pclub-aaronespat3-b","aaronespat3","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Latias","Lycanroc","Sneasler","Meganium","Basculegion","Kingambit"]),
T33("pclub-yuukisz3012","Yuukisz3012","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Whimsicott","Flareon","Latios","Mawile","Milotic","Serperior"]),
T33("pclub-suruga","Suruga","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Regieleki","Basculegion","Golisopod","Archaludon","Pelipper","Sneasler"]),
T33("pclub-jogadorzero","JogadorZero","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Metagross","Primarina","Sneasler","Rillaboom","Raichu","Dragapult"]),
T33("pclub-ringo2022","Ringo2022","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Basculegion","Kingambit","Whimsicott","Arcanine-Hisui","Meganium","Latias"]),
T33("pclub-maxdeesevgc-b","maxdeesevgc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Garchomp","Latios","Dondozo","Charizard","Pikachu","Tatsugiri-Stretchy"]),
T33("pclub-postar","Postar","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Heatran","Raichu","Rillaboom","Basculegion","Salamence","Sneasler"]),
T33("pclub-sooner","Sooner","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Delphox","Sneasler","Basculegion","Salamence","Kingambit","Garchomp"]),
T33("pclub-relentlessrogue","RelentlessRogue","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Swampert","Pelipper","Archaludon","Sinistcha","Staraptor","Gholdengo"]),
T33("pclub-queercrocodile","QueerCrocodile","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Regidrago","Whimsicott","Charizard","Floette-Eternal","Basculegion","Kingambit"]),
T33("pclub-huckleberry","Huckleberry","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Rillaboom","Primarina","Raichu","Heatran","Staraptor","Latios"]),
T33("pclub-kike-hernandez","kike hernandez","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Froslass","Heatran","Primarina","Rillaboom","Regieleki","Sneasler"]),
T33("pclub-kbz33","kbz33","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Charizard","Raichu","Incineroar","Rillaboom","Garchomp","Ninetales-Alola"]),
T33("pclub-glitterckvamp","glitterckvamp","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Sneasler","Indeedee-F","Gardevoir","Corviknight","Tyranitar","Excadrill"]),
T33("pclub-drinsanity211","drinsanity211","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Registeel","Regice","Regidrago","Regieleki","Audino","Incineroar"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EK: pokemonchamp.club torneos dobles M-D p.6, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-fluffy-m1n","Fluffy_m1n","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Basculegion","Whimsicott","Floette-Eternal","Regidrago","Charizard","Kingambit"]),
T33("pclub-thetribalchiefroman","TheTribalChiefRoman","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Raichu","Rillaboom","Salamence","Primarina","Heatran","Dragapult"]),
T33("pclub-lakenta","Lakenta","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Glimmora","Charizard","Whimsicott","Regidrago","Primarina","Garchomp"]),
T33("pclub-yoyoh19","Yoyoh19","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Sneasler","Charizard","Staraptor","Gholdengo","Primarina","Rillaboom"]),
T33("pclub-spasio","Spasio","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Staraptor","Rillaboom","Primarina","Raichu","Dragapult","Heatran"]),
T33("pclub-ayrin","Ayrin","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Whimsicott","Charizard","Garchomp","Floette-Eternal","Basculegion","Kingambit"]),
T33("pclub-aizawa","Aizawa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Ninetales-Alola","Basculegion","Venusaur","Sneasler","Heatran","Rillaboom"]),
T33("pclub-testing444","Testing444","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Whimsicott","Charizard","Regidrago","Garchomp","Primarina","Basculegion"]),
T33("pclub-farigiboy","FarigiBoy","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Farigiraf","Kingambit","Annihilape","Regieleki","Latios","Rillaboom"]),
T33("pclub-javaughn","Javaughn","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Heatran","Ninetales","Vileplume","Lopunny","Pyroar","Rillaboom"]),
T33("pclub-kota1313","kota1313","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Basculegion","Sneasler","Archaludon","Pelipper","Golisopod","Sinistcha"]),
T33("pclub-asher-campbell","Asher Campbell","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Charizard","Whimsicott","Gholdengo","Glimmora","Primarina","Regidrago"]),
T33("pclub-vinnmax46","vinnmax46","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Charizard","Whimsicott","Latias","Regidrago","Primarina","Garchomp"]),
T33("pclub-argavieso25","Argavieso25","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Maushold","Sinistcha","Latias","Heatran","Terrakion","Rillaboom"]),
T33("pclub-genius-sad","Genius Sad","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Charizard","Whimsicott","Gholdengo","Regidrago","Primarina","Garchomp"]),
T33("pclub-catmoose","CatMoose","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Froslass","Tatsugiri-Stretchy","Talonflame","Dondozo","Sneasler","Heatran"]),
T33("pclub-combatirvgc","CombatirVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Incineroar","Latias","Primarina","Basculegion","Regieleki","Sneasler"]),
T33("pclub-niewadidos","Niewadidos","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Latias","Charizard","Whimsicott","Regidrago","Primarina","Garchomp"]),
T33("pclub-eternalton","eternalton","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Tyranitar","Excadrill","Gholdengo","Staraptor","Sinistcha","Milotic"]),
T33("pclub-syl","syl","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Charizard","Whimsicott","Latias","Regidrago","Primarina","Garchomp"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EL: pokemonchamp.club torneos dobles M-D p.7, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-aizawa-b","Aizawa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Ninetales-Alola","Raichu","Heatran","Basculegion","Kingambit","Rillaboom"]),
T33("pclub-lebonbon","LeBonbon","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Flamigo","Indeedee-F","Kingambit","Dondozo","Tatsugiri-Stretchy","Sneasler"]),
T33("pclub-membrayne","Membrayne","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Primarina","Heatran","Farigiraf","Rillaboom","Raichu","Staraptor"]),
T33("pclub-leozin","Leozin","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Salamence","Indeedee-F","Terrakion","Whimsicott","Regieleki","Heatran"]),
T33("pclub-nirvana","NIRVANA","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Tatsugiri-Droopy","Dondozo","Archaludon","Pelipper","Garchomp","Grimmsnarl"]),
T33("pclub-exonarf","Exonarf","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Porygon-Z","Raichu","Staraptor","Gholdengo","Garchomp","Kingambit"]),
T33("pclub-m4rcos","M4RCOS","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Regidrago","Gholdengo","Charizard","Whimsicott","Sneasler","Floette-Eternal"]),
T33("pclub-cptauroog","CptAuroOG","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Garchomp","Meganium","Grimmsnarl","Pelipper","Archaludon","Basculegion"]),
T33("pclub-okaime","okaime","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Rillaboom","Garchomp","Incineroar","Sneasler","Floette-Eternal","Basculegion"]),
T33("pclub-testing444-b","Testing444","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Pelipper","Venusaur","Archaludon","Charizard","Swampert","Grimmsnarl"]),
T33("pclub-kingbob3423","KingBob3423","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Mawile","Latias","Basculegion","Ninetales-Alola","Whimsicott","Sneasler"]),
T33("pclub-gotou-c","Gotou","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Floette-Eternal","Sinistcha","Sneasler","Heatran","Kingambit","Glimmora"]),
T33("pclub-philip9804","Philip9804","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Garchomp","Rillaboom","Heatran","Primarina","Sneasler","Farigiraf"]),
T33("pclub-tantomisso","Tantomisso","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Pelipper","Archaludon","Metagross","Garchomp","Basculegion","Grimmsnarl"]),
T33("pclub-j29reborn-b","j29reborn","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Delphox","Staraptor","Regidrago","Gholdengo","Whimsicott","Farigiraf"]),
T33("pclub-bamboozled","Bamboozled","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Rillaboom","Regidrago","Gengar","Ninetales-Alola","Sneasler","Kingambit"]),
T33("pclub-lssjace35","LSSJace35","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Corviknight","Cobalion","Garchomp","Tyranitar","Houndstone","Zoroark-Hisui"]),
T33("pclub-nepo-b","Nepo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Regieleki","Primarina","Froslass","Blaziken","Farigiraf","Rillaboom"]),
T33("pclub-skullttbone","SkullTTBone","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Charizard","Regidrago","Terrakion","Registeel","Rillaboom","Whimsicott"]),
T33("pclub-lighthouses-b","lighthouses","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Staraptor","Heatran","Rillaboom","Raichu","Farigiraf","Sylveon"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EM: pokemonchamp.club torneos dobles M-D p.8, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-shiun","Shiun","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Charizard","Regidrago","Whimsicott","Tatsugiri-Stretchy","Dondozo","Garchomp"]),
T33("pclub-michaelderbeste-b","MichaelderBeste","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Salamence","Rillaboom","Heatran","Raichu","Primarina","Dragapult"]),
T33("pclub-feis","Feis","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Charizard","Whimsicott","Garchomp","Primarina","Regidrago","Glimmora"]),
T33("pclub-failandimprove","failandimprove","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Armarouge","Indeedee-F","Beedrill","Sinistcha","Gallade","Pelipper"]),
T33("pclub-deluludondozo-b","deluludondozo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Dondozo","Raichu","Farigiraf","Rillaboom","Kingambit","Tatsugiri-Stretchy"]),
T33("pclub-tenki-c","tenki","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Basculegion","Archaludon","Pelipper","Sinistcha","Charizard","Grimmsnarl"]),
T33("pclub-lellocartello","LelloCartello","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Tyranitar","Excadrill","Gholdengo","Staraptor","Sinistcha","Milotic"]),
T33("pclub-zerkomvgc","ZerkomVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Ninetales-Alola","Charizard","Whimsicott","Garchomp","Typhlosion-Hisui","Salamence"]),
T33("pclub-ewanga-b","EwanGa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Charizard","Whimsicott","Gholdengo","Arcanine-Hisui","Glimmora","Primarina"]),
T33("pclub-tricki-b","Tricki","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Charizard","Whimsicott","Garchomp","Glimmora","Primarina","Regidrago"]),
T33("pclub-erinus","Erinus","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Charizard","Whimsicott","Regidrago","Garchomp","Primarina","Basculegion"]),
T33("pclub-hk50","Hk50","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Sneasler","Heatran","Kingambit","Rillaboom","Basculegion","Farigiraf"]),
T33("pclub-gabbiano","Gabbiano _","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Heatran","Rillaboom","Basculegion","Meowscarada","Kingambit","Raichu"]),
T33("pclub-andrewkimvgc","Andrewkimvgc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Kingambit","Sneasler","Rillaboom","Baxcalibur","Heatran","Primarina"]),
T33("pclub-evan-m-b","Evan M","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Charizard","Whimsicott","Arcanine-Hisui","Gholdengo","Glimmora","Primarina"]),
T33("pclub-lighthouses-c","lighthouses","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Glimmora","Staraptor","Rillaboom","Dragapult","Heatran","Primarina"]),
T33("pclub-planta-humana","Planta_Humana","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Kingambit","Toxapex","Whimsicott","Latios","Basculegion","Aerodactyl"]),
T33("pclub-laxus777","Laxus_777","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Archaludon","Pelipper","Charizard","Grimmsnarl","Basculegion","Milotic"]),
T33("pclub-yuma0o","Yuma0O","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Charizard","Whimsicott","Regidrago","Primarina","Garchomp","Glimmora"]),
T33("pclub-pomelo-b","Pomelo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Sneasler","Rillaboom","Kingambit","Heatran","Basculegion","Primarina"]),
T33("pclub-kingsiege23","KingSiege23","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Kingambit","Basculegion","Sneasler","Charizard","Floette-Eternal","Whimsicott"]),
T33("pclub-lenvgc","LenVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Staraptor","Dragapult","Rillaboom","Primarina","Heatran","Glimmora"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EN: pokemonchamp.club torneos dobles M-D p.9, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-maggrosbeat","Maggrosbeat","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Basculegion","Floette-Eternal","Sneasler","Rillaboom","Garchomp","Incineroar"]),
T33("pclub-ursavogn","UrsavoGN","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Basculegion","Incineroar","Decidueye-Hisui","Latias","Kingambit","Raichu"]),
T33("pclub-devimccallion","DEVIMCCALLION","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Charizard","Grimmsnarl","Garchomp","Politoed","Archaludon","Golisopod"]),
T33("pclub-justemarco","JusteMarco","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Heatran","Salamence","Primarina","Excadrill","Rillaboom","Tyranitar"]),
T33("pclub-x508","x508","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Latios","Annihilape","Raichu","Rillaboom","Ninetales-Alola","Heatran"]),
T33("pclub-tsubasanova","TsubasaNova","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Raichu","Annihilape","Floette-Eternal","Rillaboom","Milotic","Heatran"]),
T33("pclub-gabriel-alves","Gabriel Alves","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Staraptor","Glimmora","Houndstone","Whimsicott","Goodra-Hisui","Hippowdon"]),
T33("pclub-vishnu21","vishnu21","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Heatran","Sinistcha","Rotom","Grumpig","Scrafty","Aurorus"]),
T33("pclub-whimsey","Whimsey","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Staraptor","Excadrill","Gholdengo","Sinistcha","Tyranitar","Milotic"]),
T33("pclub-tatr-lufa-b","T-ATR Lufa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Pelipper","Basculegion-F","Golisopod","Raichu","Archaludon","Sneasler"]),
T33("pclub-iqogu","Iqogu","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Excadrill","Heatran","Salamence","Rillaboom","Basculegion","Tyranitar"]),
T33("pclub-luis-miguel","Luis Miguel","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Sneasler","Whimsicott","Charizard","Primarina","Rillaboom","Regieleki"]),
T33("pclub-unknowntrainer","UnknownTrainer","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Rillaboom","Primarina","Regieleki","Froslass","Heatran","Garchomp"]),
T33("pclub-mcteage","Mcteage","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Farigiraf","Raichu","Camerupt","Incineroar","Rillaboom","Primarina"]),
T33("pclub-elias-lorca","Elias Lorca","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-09",["Delphox","Lycanroc","Farigiraf","Kingambit","Basculegion","Meganium"]),
T33("pclub-breadstik","Breadstik","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Sneasler","Salamence","Gholdengo","Zoroark","Regieleki","Charizard"]),
T33("pclub-itsglitzky","itsGlitzky","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Sneasler","Regieleki","Froslass","Garchomp","Heatran","Rillaboom"]),
T33("pclub-vaibhav0007","Vaibhav0007","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Heatran","Baxcalibur","Rotom","Aurorus","Rillaboom","Kleavor"]),
T33("pclub-silo","Silo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Incineroar","Sneasler","Floette-Eternal","Kingambit","Dragonite","Rillaboom"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EO: pokemonchamp.club torneos dobles M-D p.10, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-danny-s","Danny S","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Salamence","Heatran","Rillaboom","Raichu","Primarina","Dragapult"]),
T33("pclub-vinnmax46-b","vinnmax46","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Charizard","Whimsicott","Latias","Regidrago","Primarina","Garchomp"]),
T33("pclub-otromati","otroMati","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Basculegion","Archaludon","Pelipper","Grimmsnarl","Sneasler","Charizard"]),
T33("pclub-begonia17-b","Begonia17","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Basculegion","Pelipper","Archaludon","Ninetales-Alola","Meganium","Latias"]),
T33("pclub-nyr","NYR","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Froslass","Weavile","Heatran","Kingambit","Rillaboom","Primarina"]),
T33("pclub-tyusworg","Tyusworg","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Sneasler","Garchomp","Rillaboom","Incineroar","Altaria","Basculegion"]),
T33("pclub-pingualdo","Pingualdo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Charizard","Whimsicott","Regidrago","Primarina","Garchomp","Glimmora"]),
T33("pclub-ursavogn-b","UrsavoGN","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Sneasler","Basculegion","Kingambit","Latias","Incineroar","Decidueye-Hisui"]),
T33("pclub-grapejuiceplays","grapejuiceplays","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Sneasler","Basculegion","Kingambit","Heatran","Rillaboom","Camerupt"]),
T33("pclub-centiskorch18","Centiskorch18","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Glimmora","Charizard","Whimsicott","Regidrago","Primarina","Garchomp"]),
T33("pclub-titouzerr","Titouzerr","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Sneasler","Staraptor","Primarina","Rillaboom","Raichu","Heatran"]),
T33("pclub-connor-sparks","Connor Sparks","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Floette-Eternal","Kingambit","Incineroar","Rillaboom","Basculegion","Sneasler"]),
T33("pclub-gastero","Gastero","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Regidrago","Registeel","Dragonite","Charizard","Whimsicott","Rillaboom"]),
T33("pclub-cchilly28","Cchilly28","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Pelipper","Venusaur","Charizard","Archaludon","Grimmsnarl","Swampert"]),
T33("pclub-nmr-kuroryu","NMR Kuroryu","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Slowking-Galar","Grapploct","Mamoswine","Skarmory","Typhlosion-Hisui","Scrafty"]),
T33("pclub-bylanxx","BylanXx","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Mudsdale","Conkeldurr","Lopunny","Golurk","Scovillain","Tatsugiri-Stretchy"]),
T33("pclub-midnight02","Midnight02","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Charizard","Whimsicott","Scizor","Metagross","Gengar","Gallade"]),
T33("pclub-tricki-c","Tricki","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Staraptor","Regidrago","Arcanine-Hisui","Gholdengo","Kingambit","Whimsicott"]),
T33("pclub-werma985","Werma985","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Primarina","Incineroar","Heatran","Rillaboom","Garchomp","Basculegion"]),
T33("pclub-kevintoodlepoot","KevinToodlepoot","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Charizard","Glimmora","Whimsicott","Regidrago","Primarina","Garchomp"]),
T33("pclub-tricki-d","Tricki","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-08",["Dragapult","Regieleki","Rillaboom","Heatran","Primarina","Staraptor"]),
T33("pclub-suruga-b","Suruga","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Regieleki","Basculegion","Golisopod","Archaludon","Pelipper","Sneasler"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EP: pokemonchamp.club torneos dobles M-D p.11, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-cesar-aderezo","Cesar Aderezo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Archaludon","Venusaur","Charizard","Pelipper","Grimmsnarl","Garchomp"]),
T33("pclub-bijo","Bijo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Garchomp","Charizard","Rillaboom","Sneasler","Whimsicott","Froslass"]),
T33("pclub-mateo-mendoza","Mateo Mendoza","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Rillaboom","Raichu","Incineroar","Basculegion","Regirock","Floette-Eternal"]),
T33("pclub-minhduc","MinhDuc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Rillaboom","Arcanine-Hisui","Basculegion","Kingambit","Latios","Registeel"]),
T33("pclub-coldtristan1","ColdTristan1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Basculegion","Heatran","Froslass","Regieleki","Sneasler","Rillaboom"]),
T33("pclub-magnetman-b","Magnetman","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Staraptor","Rillaboom","Heatran","Primarina","Raichu","Latios"]),
T33("pclub-sheikko","Sheikko","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Rillaboom","Primarina","Heatran","Raichu","Farigiraf","Salamence"]),
T33("pclub-koroko58","Koroko58","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Heatran","Whimsicott","Regidrago","Staraptor","Rillaboom","Basculegion"]),
T33("pclub-vinnamon","Vinnamon","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Farigiraf","Rillaboom","Chandelure","Primarina","Crabominable","Incineroar"]),
T33("pclub-giancarlo-abiera","Giancarlo Abiera","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Froslass","Regieleki","Arcanine-Hisui","Rillaboom","Kingambit","Sneasler"]),
T33("pclub-byfrost1-b","Byfrost1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Basculegion","Salamence","Regieleki","Rillaboom","Zangoose","Heatran"]),
T33("pclub-baldovgc","BaldoVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Heatran","Sneasler","Salamence","Raichu","Primarina","Rillaboom"]),
T33("pclub-kmmuller2020","KMMULLER2020","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Heatran","Ninetales-Alola","Rillaboom","Basculegion","Garchomp","Sneasler"]),
T33("pclub-altkyle","Altkyle","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Salamence","Sneasler","Raichu","Arcanine-Hisui","Kingambit","Rillaboom"]),
T33("pclub-cptauroog-b","CptAuroOG","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Dondozo","Tatsugiri-Droopy","Kingambit","Sneasler","Scovillain","Ninetales-Alola"]),
T33("pclub-postar-b","Postar","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Salamence","Heatran","Meowscarada","Alcremie","Gyarados","Pawmot"]),
T33("pclub-afonso-trindade","Afonso Trindade","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Heatran","Whimsicott","Rillaboom","Regidrago","Sneasler","Farigiraf"]),
T33("pclub-farigiboy-b","FarigiBoy","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Latios","Raichu","Ninetales-Alola","Kingambit","Heatran","Annihilape"]),
T33("pclub-zia","Zia","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Regieleki","Rillaboom","Latias","Primarina","Sneasler","Froslass"]),
T33("pclub-ludopowerlifts","LudoPowerlifts","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Raichu","Rillaboom","Primarina","Heatran","Kingambit","Salamence"]),
T33("pclub-shorty-sd","Shorty_SD","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Regidrago","Floette-Eternal","Gengar","Rillaboom","Primarina","Incineroar"]),
T33("pclub-metalmamemon","metalmamemon","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Staraptor","Ninetales-Alola","Raichu","Heatran","Regidrago","Basculegion"]),
T33("pclub-forblaze-b","Forblaze","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Archaludon","Floette-Eternal","Sinistcha","Incineroar","Raichu","Pelipper"]),
T33("pclub-nmr-ueda","NMR | Ueda","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Gengar","Hydreigon","Rillaboom","Primarina","Incineroar","Sneasler"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EQ: pokemonchamp.club torneos dobles M-D p.12, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-braindamage","BrainDamage","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Basculegion","Incineroar","Rillaboom","Sneasler","Garchomp","Floette-Eternal"]),
T33("pclub-arthur-p","Arthur P","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Charizard","Whimsicott","Latias","Regidrago","Primarina","Garchomp"]),
T33("pclub-duckoooo","Duckoooo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Glimmora","Charizard","Whimsicott","Regidrago","Primarina","Garchomp"]),
T33("pclub-gouillou","Gouillou","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Ninetales-Alola","Froslass","Sneasler","Kingambit","Heatran","Rillaboom"]),
T33("pclub-gus0z-c","Gus_0Z","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Sneasler","Charizard","Whimsicott","Regidrago","Primarina","Garchomp"]),
T33("pclub-soup117","Soup117","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Latias","Gengar","Rillaboom","Whimsicott","Regidrago","Charizard"]),
T33("pclub-daviduv","daviduv","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Charizard","Whimsicott","Regidrago","Primarina","Garchomp","Basculegion"]),
T33("pclub-nikolasnaiz","nikolasnaiz","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Regieleki","Froslass","Kingambit","Heatran","Rillaboom","Primarina"]),
T33("pclub-quantum-ray","quantum_ray","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Tsareena","Swampert","Pelipper","Archaludon","Sinistcha","Charizard"]),
T33("pclub-gagartoo","gagartoo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Mudsdale","Sceptile","Rillaboom","Staraptor","Sinistcha","Tatsugiri-Stretchy"]),
T33("pclub-momimoka","momimoka","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Glimmora","Charizard","Whimsicott","Regidrago","Primarina","Garchomp"]),
T33("pclub-marcopla","Marcopla","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Pelipper","Venusaur","Archaludon","Charizard","Grimmsnarl","Garchomp"]),
T33("pclub-kyoto14","Kyoto14","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Raichu","Rillaboom","Heatran","Primarina","Staraptor","Latios"]),
T33("pclub-farigiboy-c","FarigiBoy","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Raichu","Staraptor","Primarina","Rillaboom","Heatran","Farigiraf"]),
T33("pclub-kingnoah","KingNoah","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Indeedee-F","Armarouge","Regidrago","Whimsicott","Charizard","Golisopod"]),
T33("pclub-yago","Yago","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Hatterene","Aerodactyl","Rillaboom","Camerupt","Incineroar","Primarina"]),
T33("pclub-yukiie","yukiie","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Raichu","Salamence","Rillaboom","Dragapult","Primarina","Heatran"]),
T33("pclub-shishio","Shishio","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Heatran","Rillaboom","Primarina","Salamence","Raichu","Sneasler"]),
T33("pclub-smartymax","smartymax","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-07",["Clefable","Charizard","Whimsicott","Regidrago","Primarina","Garchomp"]),
T33("pclub-nanamixd","nanamixd","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Charizard","Whimsicott","Regidrago","Primarina","Garchomp","Glimmora"]),
T33("pclub-hq2009","Hq2009","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=12&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Glimmora","Charizard","Whimsicott","Regidrago","Primarina","Garchomp"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 ER: pokemonchamp.club torneos dobles M-D p.13, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-kmmuller2020-b","KMMULLER2020","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Garchomp","Sneasler","Basculegion","Heatran","Ninetales-Alola","Rillaboom"]),
T33("pclub-kaitokunnnnn","KaitoKunnnnn","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Indeedee-F","Basculegion-F","Whimsicott","Metagross","Regidrago","Sneasler"]),
T33("pclub-daviduv-b","daviduv","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Staraptor","Heatran","Sinistcha","Tyranitar","Excadrill","Milotic"]),
T33("pclub-jackon17","Jackon17","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Staraptor","Rillaboom","Primarina","Gholdengo","Excadrill","Tyranitar"]),
T33("pclub-byfrost1-c","Byfrost1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Salamence","Rillaboom","Regieleki","Basculegion","Heatran","Zangoose"]),
T33("pclub-erizabeth","Erizabeth","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Gengar","Rillaboom","Incineroar","Primarina","Raichu","Kommo-o"]),
T33("pclub-oshawottmasterpaolo","OshawottMasterPaolo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Indeedee-F","Regidrago","Sneasler","Meganium","Metagross","Whimsicott"]),
T33("pclub-trey9523","Trey9523","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Heatran","Farigiraf","Sylveon","Regidrago","Pawmot","Rillaboom"]),
T33("pclub-mongju","Mongju","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Froslass","Rillaboom","Garchomp","Primarina","Regieleki","Heatran"]),
T33("pclub-naeolek","naeolek","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Zangoose","Primarina","Farigiraf","Heatran","Rillaboom","Regidrago"]),
T33("pclub-nouser","NoUser","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Ninetales-Alola","Salamence","Raichu","Rillaboom","Heatran","Sneasler"]),
T33("pclub-stargazer16","Stargazer16","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Regieleki","Rillaboom","Dragonite","Heatran","Primarina","Froslass"]),
T33("pclub-goldheart","Goldheart","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Gyarados","Virizion","Talonflame","Audino","Registeel","Farigiraf"]),
T33("pclub-nehek","Nehek","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Indeedee-F","Absol","Crabominable","Ariados","Latias","Toucannon"]),
T33("pclub-animod","Animod","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Primarina","Raichu","Sneasler","Salamence","Heatran","Rillaboom"]),
T33("pclub-aman-vgc","Aman_VGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Dondozo","Whimsicott","Regieleki","Regidrago","Tatsugiri-Stretchy","Raichu"]),
T33("pclub-arthur-p-b","Arthur P","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Heatran","Rillaboom","Basculegion","Sneasler","Sylveon","Froslass"]),
T33("pclub-enzostj221","Enzostj221","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Heatran","Basculegion","Kingambit","Staraptor","Froslass","Rillaboom"]),
T33("pclub-furnoz","Furnoz","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Whimsicott","Regidrago","Sneasler","Indeedee-F","Gardevoir","Gengar"]),
T33("pclub-gabeeel","Gabeeel","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Froslass","Heatran","Rillaboom","Basculegion","Staraptor","Kingambit"]),
T33("pclub-tricki-e","Tricki","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=13&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Metagross","Regidrago","Whimsicott","Gallade","Incineroar","Gengar"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 ES: pokemonchamp.club torneos dobles M-D p.14, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-pallesendovic","Pallesendovic","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Ninetales-Alola","Kingambit","Sneasler","Rillaboom","Heatran","Staraptor"]),
T33("pclub-lorien","Lorien","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Maushold","Indeedee-F","Virizion","Farigiraf","Camerupt","Raichu"]),
T33("pclub-javigh05","Javigh_05","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Primarina","Incineroar","Raichu","Tatsugiri-Stretchy","Dondozo","Rillaboom"]),
T33("pclub-aro","Aro","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Pelipper","Venusaur","Archaludon","Grimmsnarl","Charizard","Garchomp"]),
T33("pclub-dexter45","Dexter45","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Froslass","Heatran","Primarina","Rillaboom","Regieleki","Garchomp"]),
T33("pclub-franticfranxx","franticfranxx","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Latias","Gengar","Rillaboom","Whimsicott","Regidrago","Charizard"]),
T33("pclub-b0sserino","b0sserino","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Whimsicott","Regidrago","Charizard","Primarina","Latios","Garchomp"]),
T33("pclub-vinz99","Vinz99","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Whimsicott","Charizard","Salamence","Regidrago","Rillaboom","Primarina"]),
T33("pclub-trashstarqueen-b","trashstarqueen","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Kingambit","Sneasler","Froslass","Rillaboom","Basculegion","Heatran"]),
T33("pclub-andres2911","andres_2911","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Staraptor","Heatran","Rillaboom","Swampert","Primarina","Dragapult"]),
T33("pclub-digiovgc","DigioVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Whimsicott","Charizard","Latias","Regidrago","Primarina","Garchomp"]),
T33("pclub-xbro1441","xbro1441","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Latias","Gengar","Whimsicott","Charizard","Regidrago","Garchomp"]),
T33("pclub-hugo-j","Hugo J","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Latios","Whimsicott","Charizard","Regidrago","Primarina","Garchomp"]),
T33("pclub-thephil-b","ThePhil","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Salamence","Raichu","Heatran","Rillaboom","Primarina","Sneasler"]),
T33("pclub-iamnito","IamNito","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Sneasler","Metagross","Whimsicott","Charizard","Regidrago","Indeedee-F"]),
T33("pclub-akash-vgc","Akash VGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Glimmora","Charizard","Whimsicott","Regidrago","Primarina","Garchomp"]),
T33("pclub-vailurie","Vailurie","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Staraptor","Dragapult","Rillaboom","Primarina","Heatran","Raichu"]),
T33("pclub-rubyglue5046","Rubyglue5046","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Arcanine-Hisui","Glimmora","Charizard","Whimsicott","Gholdengo","Primarina"]),
T33("pclub-alexander-daly","Alexander Daly","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=14&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Garchomp","Raichu","Salamence","Rillaboom","Heatran","Primarina"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 ET: pokemonchamp.club torneos dobles M-D p.15, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-jamsgameroom","JamsGameRoom","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Raichu","Floette-Eternal","Incineroar","Rillaboom","Basculegion","Heatran"]),
T33("pclub-charpie","charpie","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Heatran","Rillaboom","Basculegion","Raichu","Sneasler","Floette-Eternal"]),
T33("pclub-stonestormvgc","StoneStormVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Dragapult","Sneasler","Gardevoir","Milotic","Indeedee-F","Golisopod"]),
T33("pclub-devimccallion-b","DEVIMCCALLION","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Staraptor","Heatran","Rillaboom","Primarina","Regidrago","Farigiraf"]),
T33("pclub-jaguarr","JAGUARR","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-06",["Floette-Eternal","Regidrago","Sneasler","Kingambit","Whimsicott","Rillaboom"]),
T33("pclub-baras95","Baras95","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Floette-Eternal","Sneasler","Regieleki","Dragapult","Rillaboom","Heatran"]),
T33("pclub-danchunks7-b","danchunks7","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Rillaboom","Primarina","Heatran","Farigiraf","Regieleki","Salamence"]),
T33("pclub-zipvgc","ZipVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Farigiraf","Torkoal","Heatran","Staraptor","Rillaboom","Primarina"]),
T33("pclub-solrak","SolraK","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Froslass","Rillaboom","Corviknight","Heatran","Regieleki","Garchomp"]),
T33("pclub-emose","emose","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Regidrago","Whimsicott","Rillaboom","Sneasler","Gholdengo","Charizard"]),
T33("pclub-trevasvgc","TrevasVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Whimsicott","Sneasler","Rillaboom","Charizard","Regidrago","Gholdengo"]),
T33("pclub-javigh05-b","Javigh_05","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Salamence","Raichu","Rillaboom","Primarina","Heatran","Sneasler"]),
T33("pclub-ribombeeteacher","RibombeeTeacher","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Tatsugiri-Stretchy","Pelipper","Sylveon","Farigiraf","Archaludon","Rillaboom"]),
T33("pclub-undeadparadox","undeadparadox","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Regidrago","Whimsicott","Heatran","Sneasler","Rillaboom","Raichu"]),
T33("pclub-tricki-f","Tricki","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Metagross","Regidrago","Whimsicott","Gallade","Farigiraf","Heatran"]),
T33("pclub-shaikhvgc786","shaikhvgc786","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Kingambit","Raichu","Lycanroc","Ninetales-Alola","Rillaboom","Sneasler"]),
T33("pclub-justfranco","JustFranco","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Garchomp","Charizard","Incineroar","Toxapex","Venusaur","Sylveon"]),
T33("pclub-zinso","Zinso","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Heatran","Primarina","Farigiraf","Rillaboom","Garchomp","Staraptor"]),
T33("pclub-imstone","imstone","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Archaludon","Basculegion","Pelipper","Farigiraf","Garchomp","Mawile"]),
T33("pclub-frogo-e","frogo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Froslass","Rillaboom","Heatran","Garchomp","Toxapex","Regieleki"]),
T33("pclub-fluffy-m1n-b","Fluffy_m1n","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Sneasler","Froslass","Regieleki","Primarina","Rillaboom","Heatran"]),
T33("pclub-eduardo-leite","Eduardo_Leite","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Heatran","Rillaboom","Milotic","Froslass","Scovillain","Regieleki"]),
T33("pclub-alecs912","Alecs912","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Regidrago","Whimsicott","Sneasler","Charizard","Gholdengo","Rillaboom"]),
T33("pclub-zach-k-b","Zach K","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=15&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Charizard","Whimsicott","Gholdengo","Sneasler","Rillaboom","Regidrago"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EU: pokemonchamp.club torneos dobles M-D p.16, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-great-papayaman","Great Papayaman","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Tatsugiri-Stretchy","Dondozo","Rillaboom","Sneasler","Kingambit","Froslass"]),
T33("pclub-gielbakker-d","GielBakker","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Annihilape","Incineroar","Sylveon","Farigiraf","Charizard","Venusaur"]),
T33("pclub-kst-kampfi","KST | KAMPFI","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Floette-Eternal","Sneasler","Incineroar","Kingambit","Sinistcha","Garchomp"]),
T33("pclub-xuanivgc","xuanivgc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Heatran","Primarina","Regieleki","Rillaboom","Garchomp","Froslass"]),
T33("pclub-trashstarqueen-c","trashstarqueen","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Froslass","Latias","Regieleki","Sneasler","Heatran","Rillaboom"]),
T33("pclub-fatherof7","FatherOf7","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Sneasler","Raichu","Golisopod","Arcanine","Farigiraf","Primarina"]),
T33("pclub-lucardrgs","lucardrgs","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Basculegion","Rillaboom","Farigiraf","Staraptor","Heatran","Ninetales-Alola"]),
T33("pclub-sammyc","SammyC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Toxtricity","Heatran","Azumarill","Absol","Rillaboom","Toucannon"]),
T33("pclub-enrivgc","enrivgc","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Latias","Glimmora","Incineroar","Floette-Eternal","Rillaboom","Sneasler"]),
T33("pclub-pingouinpkmn","PingouinPKMN","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Sneasler","Rillaboom","Regieleki","Heatran","Froslass","Primarina"]),
T33("pclub-starboy-kaze","Starboy Kaze","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Rillaboom","Heatran","Basculegion","Floette-Eternal","Sneasler","Raichu"]),
T33("pclub-el-pepega-supreme-b","El_Pepega_Supreme","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Incineroar","Sneasler","Primarina","Raichu","Rillaboom","Froslass"]),
T33("pclub-andre-elias","André Elias","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Heatran","Rillaboom","Salamence","Sneasler","Primarina","Raichu"]),
T33("pclub-ilkrosirjs","ilkrosirjs","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Froslass","Rillaboom","Regieleki","Sneasler","Heatran","Garchomp"]),
T33("pclub-hazarai","Hazarai","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Heatran","Whimsicott","Raichu","Mamoswine","Terrakion","Regidrago"]),
T33("pclub-sooner-b","Sooner","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Sneasler","Rillaboom","Salamence","Froslass","Primarina","Heatran"]),
T33("pclub-mengakyo","Mengakyo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Charizard","Rillaboom","Regidrago","Gholdengo","Whimsicott","Sneasler"]),
T33("pclub-kmdo","Kmdo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Floette-Eternal","Rillaboom","Garchomp","Sneasler","Heatran","Ninetales-Alola"]),
T33("pclub-zerkomvgc-b","ZerkomVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Whimsicott","Rillaboom","Charizard","Sneasler","Gholdengo","Regidrago"]),
T33("pclub-will-bird","Will Bird","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Whimsicott","Primarina","Sneasler","Charizard","Gholdengo","Regidrago"]),
T33("pclub-jorge-g","Jorge G","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Heatran","Rillaboom","Ninetales-Alola","Annihilape","Basculegion","Salamence"]),
T33("pclub-jeanryupr","JeanRyuPR","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Regidrago","Indeedee-F","Whimsicott","Metagross","Basculegion-F","Sneasler"]),
T33("pclub-elbosspr787","ElBossPR787","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=16&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Glimmora","Farigiraf","Primarina","Whimsicott","Typhlosion-Hisui","Regidrago"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EV: pokemonchamp.club torneos dobles M-D p.17, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-aro-b","Aro","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Regidrago","Camerupt","Staraptor","Indeedee","Virizion","Maushold"]),
T33("pclub-carlinhos1v2050-67","Carlinhos1v2050_67","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Charizard","Whimsicott","Gholdengo","Regidrago","Incineroar","Raichu"]),
T33("pclub-ilrepe","IlRepe","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Indeedee-F","Charizard","Metagross","Whimsicott","Sneasler","Regidrago"]),
T33("pclub-xsuai","xSuai","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Froslass","Sneasler","Heatran","Rillaboom","Primarina","Garchomp"]),
T33("pclub-tryyourbest1-b","tryyourbest 1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-05",["Rillaboom","Raichu","Heatran","Staraptor","Sylveon","Basculegion"]),
T33("pclub-josiah10","Josiah10","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Virizion","Glaceon","Palafin","Froslass","Diggersby","Whimsicott"]),
T33("pclub-kingkyrill","KingKyrill","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Regieleki","Basculegion","Floette-Eternal","Heatran","Sneasler","Rillaboom"]),
T33("pclub-charmoffense","Charmoffense","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Metagross","Whimsicott","Regidrago","Charizard","Indeedee-F","Sneasler"]),
T33("pclub-gus0z-d","Gus_0Z","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Basculegion","Scovillain","Archaludon","Pelipper","Grimmsnarl","Latias"]),
T33("pclub-nullith","Nullith","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Rillaboom","Vivillon","Politoed","Incineroar","Kingambit","Gengar"]),
T33("pclub-sorushi","Sorushi","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Regidrago","Charizard","Whimsicott","Gholdengo","Sneasler","Rillaboom"]),
T33("pclub-daredevilzz26","Daredevilzz26","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Tyranitar","Gholdengo","Sinistcha","Excadrill","Milotic","Staraptor"]),
T33("pclub-moritz","Moritz","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Sinistcha","Grimmsnarl","Pelipper","Swampert","Archaludon","Raichu"]),
T33("pclub-merolero","merolero","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Whimsicott","Farigiraf","Regidrago","Charizard","Metagross","Sneasler"]),
T33("pclub-storm2184","Storm2184","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Sneasler","Archaludon","Pelipper","Indeedee-F","Gardevoir","Regidrago"]),
T33("pclub-qwertzu7002","qwertzu7002","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Ninetales-Alola","Garchomp","Regieleki","Heatran","Basculegion","Rillaboom"]),
T33("pclub-altkyle-b","Altkyle","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Sneasler","Kingambit","Arcanine-Hisui","Salamence","Rillaboom","Raichu"]),
T33("pclub-angrybook-b","angrybook","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Basculegion","Kingambit","Latias","Mamoswine","Incineroar","Meganium"]),
T33("pclub-twexxx","Twexxx","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Sneasler","Golisopod","Raichu","Basculegion","Pelipper","Archaludon"]),
T33("pclub-milka","MILKA","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Staraptor","Primarina","Heatran","Latios","Rillaboom","Raichu"]),
T33("pclub-magovgc","MagoVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Whimsicott","Glimmora","Tatsugiri-Stretchy","Regidrago","Dondozo","Heatran"]),
T33("pclub-aniqazha","AniqAzha","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=17&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Charizard","Whimsicott","Rillaboom","Gholdengo","Sneasler","Regidrago"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EW: pokemonchamp.club torneos dobles M-D p.18, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-frogo-f","frogo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Raichu","Grimmsnarl","Pelipper","Archaludon","Golisopod","Basculegion"]),
T33("pclub-austinmcballs","AustinMcballs","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Arcanine-Hisui","Indeedee-F","Grimmsnarl","Metagross","Regidrago","Venusaur"]),
T33("pclub-lucario15","lucario15","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Regieleki","Froslass","Latias","Heatran","Rillaboom","Sneasler"]),
T33("pclub-ziriux","ZiriuX","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Froslass","Salamence","Heatran","Rillaboom","Sneasler","Basculegion"]),
T33("pclub-frankina","frankina","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Regieleki","Froslass","Rillaboom","Sneasler","Heatran","Garchomp"]),
T33("pclub-finnzvgc","FinnzVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Gengar","Incineroar","Rillaboom","Politoed","Sneasler","Ninetales-Alola"]),
T33("pclub-astrocatvgc","AstroCatVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Tatsugiri-Stretchy","Sinistcha","Ninetales-Alola","Regieleki","Flamigo","Blaziken"]),
T33("pclub-glum-jr","glum jr","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Froslass","Rillaboom","Incineroar","Floette-Eternal","Sneasler","Basculegion"]),
T33("pclub-tigerozi11","tigerozi11","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Floette-Eternal","Raichu","Incineroar","Rillaboom","Heatran","Basculegion"]),
T33("pclub-peppe","Peppe","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Farigiraf","Zangoose","Camerupt","Sylveon","Raichu","Kingambit"]),
T33("pclub-sleepysilvervgc","SleepySilverVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Blastoise","Farigiraf","Kingambit","Rillaboom","Raichu","Dragonite"]),
T33("pclub-chosenpig32","ChosenPig32","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Latias","Floette-Eternal","Heatran","Basculegion","Rillaboom","Incineroar"]),
T33("pclub-frogo-g","frogo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Froslass","Rillaboom","Heatran","Sneasler","Garchomp","Toxapex"]),
T33("pclub-jackson-c","Jackson C","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Charizard","Regidrago","Gholdengo","Whimsicott","Sneasler","Rillaboom"]),
T33("pclub-nervox","NervoX","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Incineroar","Garchomp","Primarina","Rillaboom","Charizard","Gholdengo"]),
T33("pclub-raincastle","Raincastle","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Staraptor","Raichu","Primarina","Dragapult","Heatran","Rillaboom"]),
T33("pclub-andre-elias-b","André Elias","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Salamence","Sneasler","Heatran","Primarina","Rillaboom","Raichu"]),
T33("pclub-nico97","Nico97","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Rillaboom","Incineroar","Garchomp","Floette-Eternal","Regieleki","Sneasler"]),
T33("pclub-samuvgc93","SamuVGC93","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Garchomp","Rillaboom","Volcarona","Raichu","Incineroar","Gholdengo"]),
T33("pclub-thegoatedguy","TheGoatedGuy","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Metagross","Sneasler","Whimsicott","Regidrago","Indeedee-F","Charizard"]),
T33("pclub-redsoultcg","RedsoulTCG","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Heatran","Oranguru","Golurk","Perrserker","Metagross","Incineroar"]),
T33("pclub-flaneurx-c","Flaneurx","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Heatran","Tyranitar","Sinistcha","Excadrill","Salamence","Primarina"]),
T33("pclub-zach-k-c","Zach K","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-04",["Charizard","Whimsicott","Gholdengo","Sneasler","Rillaboom","Regidrago"]),
T33("pclub-vortex-bhai","Vortex_bhai","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=18&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Whimsicott","Regidrago","Staraptor","Zoroark-Hisui","Gholdengo","Incineroar"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EX: pokemonchamp.club torneos dobles M-D p.19, sin codigo en la lista, faltan sets. */
EQUIPOS.unshift(
T33("pclub-gielbakker-e","GielBakker","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=19&category=tournament&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-03",["Regidrago","Indeedee-F","Charizard","Metagross","Whimsicott","Sneasler"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EY: pokemonchamp.club dobles M-D recientes p.2, con codigo real, faltan sets. */
EQUIPOS.unshift(
T34("pclub-dave-cognetta","Dave Cognetta デス","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17","H6328E7Q8M",["Tatsugiri-Droopy","Glimmora","Mimikyu","Rillaboom","Pawmot","Dondozo"]),
T34("pclub-yanagi","やなぎ【Yosuke Takayanagi】","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-17","GP09TG4KU3",["Regice","Archaludon","Froslass","Politoed","Sinistcha","Annihilape"]),
T34("pclub-eric-rios","Eric Rios","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=2&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16","0YL4V0VD5X",["Salamence","Primarina","Regidrago","Indeedee-F","Sneasler","Armarouge"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 EZ: pokemonchamp.club dobles M-D recientes p.3, codigo solo si la lista lo da, faltan sets. */
EQUIPOS.unshift(
T33("pclub-el-pepega-supreme-c","El_Pepega_Supreme","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Rillaboom","Heatran","Sneasler","Salamence","Primarina","Raichu"]),
T33("pclub-gio404-b","Gio404","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Regidrago","Froslass","Regieleki","Sneasler","Rillaboom","Heatran"]),
T33("pclub-merko-c","Merko","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Sneasler","Skarmory","Heatran","Tyranitar","Rillaboom","Primarina"]),
T34("pclub-kiran-singh","Kiran Singh","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16","9RWUPXX168",["Golisopod","Basculegion","Raichu","Pelipper","Grimmsnarl","Archaludon"]),
T33("pclub-byfrost1-d","Byfrost1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Regieleki","Salamence","Zangoose","Rillaboom","Basculegion","Heatran"]),
T33("pclub-skyl1ne-b","SkyL1ne","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Sneasler","Charizard","Venusaur","Indeedee-F","Regidrago","Sylveon"]),
T33("pclub-meriwis-b","Meriwis","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-16",["Sneasler","Garchomp","Ninetales-Alola","Heatran","Kingambit","Rillaboom"]),
T33("pclub-plipping-b","Plipping","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Swampert","Pelipper","Archaludon","Heatran","Rillaboom","Sneasler"]),
T33("pclub-danchunks7-c","danchunks7","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Whimsicott","Garchomp","Sneasler","Floette-Eternal","Basculegion","Charizard"]),
T33("pclub-aaronespat3-c","aaronespat3","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Lycanroc","Meganium","Sneasler","Kingambit","Latias","Basculegion"]),
T33("pclub-xubaca-b","xubaca","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=3&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-15",["Regidrago","Whimsicott","Golisopod","Charizard","Indeedee-F","Sneasler"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 FA: pokemonchamp.club dobles M-D recientes p.4, codigo solo si la lista lo da, faltan sets. */
EQUIPOS.unshift(
T33("pclub-nome-muito-bom-b","nome muito bom","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Charizard","Rillaboom","Sneasler","Regidrago","Whimsicott","Gholdengo"]),
T33("pclub-hunnidmiles-b","Hunnidmiles","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Rillaboom","Kingambit","Latias","Charizard","Clefable","Sneasler"]),
T33("pclub-ewanga-c","EwanGa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Kommo-o","Raichu","Incineroar","Rillaboom","Gengar","Primarina"]),
T33("pclub-soilchemy-b","Soilchemy","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Whimsicott","Sneasler","Charizard","Regidrago","Indeedee-F","Metagross"]),
T33("pclub-carni-b","Carni","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Alakazam","Indeedee-F","Whimsicott","Blaziken","Kingambit","Garchomp"]),
T33("pclub-systemsolo-b","systemsolo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Delphox","Tyranitar","Excadrill","Sneasler","Sinistcha","Tatsugiri-Stretchy"]),
T33("pclub-champninjastar-b","champninjastar","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Floette-Eternal","Incineroar","Rillaboom","Garchomp","Sneasler","Gholdengo"]),
T34("pclub-thiago","Thiago","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14","56C7W1S838",["Lucario","Camerupt","Farigiraf","Indeedee-F","Sylveon","Manectric"]),
T33("pclub-shplays-b","SHPlays","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Raichu","Kingambit","Heatran","Basculegion","Rillaboom","Ninetales-Alola"]),
T33("pclub-thephil-c","ThePhil","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Staraptor","Heatran","Primarina","Rillaboom","Gholdengo","Raichu"]),
T33("pclub-jul791-b","Jul791","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Rillaboom","Incineroar","Floette-Eternal","Basculegion","Sneasler","Regieleki"]),
T33("pclub-tryyourbest1-c","tryyourbest 1","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Rillaboom","Heatran","Raichu","Staraptor","Sylveon","Basculegion"]),
T33("pclub-blazingsolvgc-b","BlazingSolVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=4&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14",["Ninetales-Alola","Greninja","Sneasler","Rillaboom","Heatran","Latios"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 FB: pokemonchamp.club dobles M-D recientes p.5, con codigo real, faltan sets. */
EQUIPOS.unshift(
T34("pclub-mizusaki","みずさき","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14","NT31HFBB8M",["Archaludon","Metagross","Meowscarada","Pelipper","Dragonite","Gengar"]),
T34("pclub-erize-pomu","えりーぜ/ポム","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14","L9LDRHF9EF",["Heatran","Regice","Froslass","Rillaboom","Sneasler","Garchomp"]),
T34("pclub-cona","cona","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14","P68NPW8R14",["Farigiraf","Sneasler","Regidrago","Politoed","Golisopod","Rillaboom"]),
T34("pclub-xiaoguang","小光(猪毛哥)","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14","C5H62RKR05",["Milotic","Rillaboom","Tyranitar","Meganium","Sneasler","Excadrill"]),
T34("pclub-nawatakei","なわたけい(kei)","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=5&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-14","FLCKG028C1",["Regieleki","Arcanine","Staraptor","Rillaboom","Farigiraf","Sylveon"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 FC: pokemonchamp.club dobles M-D recientes p.6, codigo solo si la lista lo da, faltan sets. */
EQUIPOS.unshift(
T33("pclub-edward0516-c","Edward0516","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13",["Charizard","Garchomp","Regieleki","Farigiraf","Whimsicott","Rillaboom"]),
T34("pclub-trick-room-champions","Trick Room - Champions","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13","QB5SCXDUCU",["Heatran","Annihilape","Aromatisse","Meowscarada","Dragapult","Basculegion"]),
T34("pclub-alex-collins","Alex Collins","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13","T83EX9C40P",["Kangaskhan","Farigiraf","Dondozo","Sylveon","Torkoal","Tatsugiri-Droopy"]),
T34("pclub-renijou","renijou","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-13","AM4GQ63V79",["Tsareena","Whimsicott","Regidrago","Primarina","Glimmora","Typhlosion-Hisui"]),
T33("pclub-fluffy-m1n-c","Fluffy_m1n","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=6&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Kingambit","Sneasler","Floette-Eternal","Delphox","Incineroar","Sinistcha"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 FD: pokemonchamp.club dobles M-D recientes p.7, codigo solo si la lista lo da, faltan sets. */
EQUIPOS.unshift(
T33("pclub-thetribalchiefroman-b","TheTribalChiefRoman","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Basculegion","Rillaboom","Incineroar","Regieleki","Sneasler","Floette-Eternal"]),
T34("pclub-yanagi-b","やなぎ【Yosuke Takayanagi】","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12","F1FWBEJNUH",["Gholdengo","Incineroar","Regidrago","Gengar","Whimsicott","Rillaboom"]),
T33("pclub-lakenta-b","Lakenta","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Raichu","Rillaboom","Heatran","Primarina","Sneasler","Salamence"]),
T33("pclub-yoyoh19-b","Yoyoh19","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Dragapult","Glimmora","Whimsicott","Rillaboom","Charizard","Sneasler"]),
T33("pclub-spasio-b","Spasio","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Heatran","Primarina","Rillaboom","Dragapult","Raichu","Staraptor"]),
T33("pclub-aizawa-c","Aizawa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Heatran","Rillaboom","Ninetales-Alola","Basculegion","Kingambit","Raichu"]),
T33("pclub-farigiboy-d","FarigiBoy","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Annihilape","Ninetales-Alola","Kingambit","Latios","Raichu","Heatran"]),
T33("pclub-javaughn-b","Javaughn","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Ninetales","Vileplume","Lopunny","Pyroar","Whimsicott","Regidrago"]),
T33("pclub-kota1313-b","kota1313","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Annihilape","Golisopod","Gholdengo","Grimmsnarl","Sinistcha","Maushold"]),
T34("pclub-michael-kelsch-d","Michael Kelsch","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12","J4U22L3EL9",["Rillaboom","Volcarona","Sneasler","Tatsugiri-Stretchy","Kingambit","Sylveon"]),
T34("pclub-chaguma","ちゃぐま","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12","0TU3VN1DQR",["Regieleki","Rillaboom","Heatran","Sylveon","Baxcalibur","Basculegion"]),
T34("pclub-tatsu","たつ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12","7KN8V36VQ0",["Basculegion","Venusaur","Garchomp","Whimsicott","Charizard","Kingambit"]),
T34("pclub-yanagi-c","やなぎ【Yosuke Takayanagi】","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12","HAFGMUSBTG",["Latias","Politoed","Grimmsnarl","Kangaskhan","Basculegion","Registeel"]),
T34("pclub-sahil","Sahil","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12","SDDAGSNHX1",["Raichu","Grimmsnarl","Heatran","Sneasler","Rillaboom","Baxcalibur"]),
T33("pclub-asher-campbell-b","Asher Campbell","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-12",["Venusaur","Latias","Garchomp","Charizard","Incineroar","Floette-Eternal"]),
T33("pclub-vinnmax46-c","vinnmax46","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Rillaboom","Kingambit","Salamence","Basculegion","Sneasler","Heatran"]),
T33("pclub-argavieso25-b","Argavieso25","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Salamence","Heatran","Rillaboom","Primarina","Sneasler","Raichu"]),
T33("pclub-genius-sad-b","Genius Sad","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=7&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Raichu","Heatran","Sneasler","Basculegion","Salamence","Rillaboom"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 FE: pokemonchamp.club dobles M-D recientes p.8, codigo solo si la lista lo da, faltan sets. */
EQUIPOS.unshift(
T33("pclub-catmoose-b","CatMoose","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Froslass","Rillaboom","Heatran","Regieleki","Sneasler","Milotic"]),
T34("pclub-justin-b","Justin","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","U2SD2AW29A",["Raichu","Golisopod","Pelipper","Archaludon","Basculegion","Sinistcha"]),
T34("pclub-yamasho","やましょー","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","NXF8GLCWVA",["Rillaboom","Camerupt","Primarina","Zangoose","Farigiraf","Regieleki"]),
T34("pclub-cona-b","cona","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","MCJ6EV57XL",["Rillaboom","Incineroar","Basculegion","Floette-Eternal","Salamence","Registeel"]),
T34("pclub-trick-room-champions-b","Trick Room - Champions","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","QYB5UAUKBU",["Typhlosion-Hisui","Whimsicott","Tsareena","Staraptor","Metagross","Regidrago"]),
T34("pclub-red","れっど🎮","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","QP9UFUXU36",["Sneasler","Indeedee-F","Garchomp","Torkoal","Armarouge","Palafin"]),
T33("pclub-combatirvgc-b","CombatirVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Heatran","Froslass","Primarina","Garchomp","Regieleki","Rillaboom"]),
T33("pclub-niewadidos-b","Niewadidos","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Dondozo","Tatsugiri-Stretchy","Glimmora","Talonflame","Gholdengo","Rillaboom"]),
T33("pclub-eternalton-b","eternalton","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Rillaboom","Gholdengo","Heatran","Primarina","Staraptor","Raichu"]),
T33("pclub-syl-b","syl","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Gholdengo","Excadrill","Sinistcha","Milotic","Tyranitar","Staraptor"]),
T33("pclub-aizawa-d","Aizawa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11",["Ninetales-Alola","Raichu","Heatran","Basculegion","Kingambit","Rillaboom"]),
T34("pclub-ogura-anon","小倉あのん🍡🥼新人VTuber","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","W52QG2J5M2",["Whimsicott","Basculegion","Primarina","Regidrago","Garchomp","Golisopod"]),
T34("pclub-rin","★りん","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","9199SJSYUA",["Regice","Rillaboom","Primarina","Froslass","Volcarona","Terrakion"]),
T34("pclub-shiriru","シリル","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","9QR79HC2JN",["Liepard","Gholdengo","Kingambit","Farigiraf","Regidrago","Rillaboom"]),
T34("pclub-sahil-b","Sahil","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","800S4YK84G",["Kingambit","Rillaboom","Liepard","Dragonite","Cobalion","Charizard"]),
T34("pclub-kurotama","くろたま（Kurotama）","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=8&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","X1QMV5HRMV",["Rillaboom","Camerupt","Farigiraf","Primarina","Dragapult","Sneasler"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 FF: pokemonchamp.club dobles M-D recientes p.9, con codigo real, faltan sets. */
EQUIPOS.unshift(
T34("pclub-ansemu","あんせむ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","GVU8V9WFYJ",["Registeel","Garchomp","Basculegion","Clefable","Froslass","Archaludon"]),
T34("pclub-anya","アーニャ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","KK70HCJXLP",["Archaludon","Torkoal","Rillaboom","Regieleki","Basculegion","Metagross"]),
T34("pclub-sky","スカイ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","6QG96A63D9",["Metagross","Indeedee-F","Sneasler","Heatran","Regidrago","Whimsicott"]),
T34("pclub-eric-rios-b","Eric Rios","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","7KBGBD14KW",["Indeedee-F","Regidrago","Metagross","Basculegion-F","Sneasler","Whimsicott"]),
T34("pclub-naak-kaito-arii","ナーク【Kaito Arii】","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-11","DP8TGX98C0",["Kingambit","Basculegion","Rillaboom","Sneasler","Heatran","Salamence"]),
T34("pclub-frost","Frost☆","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","DJXJEHR118",["Sneasler","Basculegion","Regice","Froslass","Rillaboom","Heatran"]),
T34("pclub-eric-rios-c","Eric Rios","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","QPSFD5UMP8",["Farigiraf","Regieleki","Rillaboom","Camerupt","Primarina","Staraptor"]),
T34("pclub-zach-knight-gworf","Zach Knight (Gworf)","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","DYRYMR0VQL",["Sneasler","Whimsicott","Arcanine-Hisui","Meganium","Kingambit","Charizard"]),
T34("pclub-monty","Monty","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","2LDWL89YLM",["Sneasler","Golisopod","Basculegion","Archaludon","Pelipper","Raichu"]),
T34("pclub-eric-rios-d","Eric Rios","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","BH0HASWDR2",["Regidrago","Farigiraf","Rillaboom","Heatran","Primarina","Sneasler"]),
T34("pclub-sor9ry","Sor9ry","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","YEB28AKP7X",["Froslass","Garchomp","Heatran","Salamence","Sneasler","Rillaboom"]),
T34("pclub-riopaser","Riopaser","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=9&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","WCB10JDC3M",["Sinistcha","Pelipper","Starmie","Kingambit","Dragonite","Sneasler"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 FG: pokemonchamp.club dobles M-D recientes p.10, codigo solo si la lista lo da, faltan sets. */
EQUIPOS.unshift(
T33("pclub-lighthouses","lighthouses","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Staraptor","Heatran","Rillaboom","Raichu","Farigiraf","Sylveon"]),
T34("pclub-tano","Tano","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","A4DXET79V9",["Regirock","Ninetales-Alola","Heatran","Rillaboom","Basculegion","Salamence"]),
T34("pclub-dave-cognetta-desu","Dave Cognetta デス","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","3JS6NEP9UK",["Cobalion","Indeedee-F","Delphox","Torkoal","Rillaboom","Garchomp"]),
T34("pclub-johnny","Johnny","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","SE8PQHU1VL",["Incineroar","Primarina","Camerupt","Farigiraf","Rillaboom","Raichu"]),
T34("pclub-pacchetto","Pacchetto di Fazzoletti","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","BXFXMCQBD1",["Armarouge","Flamigo","Tsareena","Sneasler","Indeedee-F","Gardevoir"]),
T34("pclub-yanagi-d","やなぎ【Yosuke Takayanagi】","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","E3E7KDJFKN",["Rillaboom","Sneasler","Heatran","Dragonite","Metagross","Mimikyu"]),
T34("pclub-michael-kelsch-e","Michael Kelsch","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","VCAYWC0AVD",["Ampharos","Rillaboom","Farigiraf","Incineroar","Zangoose","Primarina"]),
T34("pclub-xiaoguang-b","小光(猪毛哥)","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","7SHYAPNC72",["Mamoswine","Absol","Camerupt","Regieleki","Sneasler","Indeedee-F"]),
T34("pclub-ryota-otsubo-b","Ryota Otsubo|バルドル|カヌ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","AGTYNBK7N2",["Dondozo","Camerupt","Mimikyu","Tatsugiri-Stretchy","Flamigo","Gourgeist"]),
T34("pclub-ryota-otsubo-c","Ryota Otsubo|バルドル|カヌ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","PJSAWUN08V",["Raichu","Sylveon","Heatran","Rillaboom","Farigiraf","Greninja"]),
T34("pclub-shiriru-b","シリル","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","KS9H612GMJ",["Grimmsnarl","Arcanine-Hisui","Azumarill","Gholdengo","Regidrago","Venusaur"]),
T34("pclub-komorin-sara","こもりん|Sara","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","1029W2QWCQ",["Latias","Registeel","Latios","Rillaboom","Farigiraf","Volcarona"]),
T34("pclub-arcana-umbra","アルカナ | Umbra","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","N1WS2TC9AY",["Rillaboom","Regirock","Sneasler","Tyranitar","Excadrill","Salamence"]),
T34("pclub-makura-poke","まくらポケ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","2UYJJ3P3LY",["Froslass","Sneasler","Rillaboom","Glaceon","Primarina","Incineroar"]),
T34("pclub-ko-tsukide","Ko Tsukide|ふゆばれ","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","T6BN55H2M4",["Sneasler","Heatran","Froslass","Rillaboom","Garchomp","Primarina"]),
T34("pclub-shuuka","しゅうか","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","0A8VHUYB7F",["Heatran","Rillaboom","Basculegion","Dragonite","Sylveon","Sneasler"]),
T34("pclub-xiaoguang-c","小光(猪毛哥)","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","M2MXJ8UHP6",["Excadrill","Heatran","Latios","Rillaboom","Sneasler","Tyranitar"]),
T34("pclub-lorenzo","Lorenzo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","1CN8TG310X",["Basculegion","Whimsicott","Sneasler","Incineroar","Regidrago","Metagross"]),
T34("pclub-justin-tang","Justin Tang","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","9U32YJSX2T",["Kingambit","Farigiraf","Salamence","Sylveon","Zangoose","Camerupt"]),
T34("pclub-nicco3003","Nicco3003","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=10&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","C8PHW0KSX1",["Basculegion","Heatran","Kingambit","Raichu","Rillaboom","Ninetales-Alola"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();

/* Tanda 2026-12-18 FH: pokemonchamp.club dobles M-D recientes p.11, sin seis repetidos, faltan sets. */
EQUIPOS.unshift(
T33("pclub-shiun","Shiun","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Metagross","Charizard","Pelipper","Rillaboom","Basculegion","Whimsicott"]),
T33("pclub-feis","Feis","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Dragonite","Pelipper","Whimsicott","Basculegion","Metagross","Rillaboom"]),
T33("pclub-failandimprove","failandimprove","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Sneasler","Froslass","Basculegion","Heatran","Salamence","Rillaboom"]),
T33("pclub-deluludondozo","deluludondozo","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Sneasler","Froslass","Garchomp","Heatran","Salamence","Rillaboom"]),
T33("pclub-tenki","tenki","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Kingambit","Armarouge","Indeedee-F","Rillaboom","Pelipper","Sneasler"]),
T33("pclub-zerkomvgc","ZerkomVGC","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Metagross","Indeedee-F","Armarouge","Kingambit","Rillaboom","Pelipper"]),
T33("pclub-ewanga","EwanGa","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Metagross","Indeedee-F","Pelipper","Basculegion","Rillaboom","Whimsicott"]),
T33("pclub-hk50","Hk50","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Garchomp","Froslass","Sneasler","Heatran","Salamence","Rillaboom"]),
T33("pclub-gabbiano","Gabbiano _","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Froslass","Sneasler","Heatran","Basculegion","Salamence","Rillaboom"]),
T33("pclub-lighthouses-b","lighthouses","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10",["Staraptor","Heatran","Sylveon","Basculegion","Rillaboom","Raichu"]),
T34("pclub-trashstarsha","trashstarsha","pokemonchamp.club","https://www.pokemonchamp.club/en/teams/?page=11&season=M-9&battle_format=%E5%8F%8C%E6%89%93","2026-12-10","L3E7A41T56",["Garchomp","Whimsicott","Milotic","Volcarona","Floette-Eternal","Sneasler"])
);
(function(){var v={};EQUIPOS.forEach(function(e){var id=String(e.id||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"equipo";if(v[id]){var n=2;while(v[id+"-"+n])n++;id=id+"-"+n;}v[id]=1;e.id=id;});})();
