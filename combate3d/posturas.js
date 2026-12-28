// Pokémon que con la postura de su modelo quedan mal en el campo (una sirena de pie, un pez plano en vertical, brazos en cruz). Se corrige aquí, sin rehacer el modelo.
// huesos: giros fijos [x, y, z] que se suman a los de la espera y los gestos. baja: cuánto baja la cadera (con el Pokémon de 1 de alto). sin: huesos que no siguen la espera del modelo. caja: [ancho, alto, fondo] ya colocado.
// Ejes: x positivo inclina hacia delante (o lleva hacia atrás lo que cuelga); en los brazos, z acerca al cuerpo (izquierdo negativo, derecho positivo).
import { PLANTAS, PLANTAS_3DS } from './plantas.js'
export const POSTURAS = {
  // Sentada en la arena, con la cola tumbada hacia atrás y apoyada en las manos, como en su dibujo.
  Primarina: { huesos: { torso: [0.12, 0, 0], cola1: [1.02, 0.12, 0], cola2: [0.62, 0.2, 0], cola3: [0.1, 0.2, 0], m3: [-0.55, 0, 0], brazoI: [-0.62, 0, -0.05], antebrazoI: [-0.15, 0, -0.2], brazoD: [-0.62, 0, 0.05], antebrazoD: [-0.15, 0, 0.2] }, baja: 0.41, caja: [0.42, 0.66, 0.62] },
  Palafin: { flota: 0.16, mide: 'largo' /* su altura oficial es lo que mide de punta a punta */, sin: ['pelvis'], huesos: { torso: [-0.6, 0, 0], pecho: [-0.22, 0, 0], cola2: [-0.15, 0, 0] } },
  'Palafin-Hero': { huesos: { cabeza: [0.45, 0, 0], brazoI: [0.1, 0, 0.18], brazoD: [-0.35, 0, 0], antebrazoD: [-0.7, 0, 0.25] } },
  Stunfisk: { huesos: { pelvis: [-0.36, 0, 0] }, baja: 0.27 },
  // Las dos mitades de la cabeza son sus brazos: van a los lados de la bola, no encima y debajo.
  // La de los cuernos enseña su lado de fuera y abraza la bola con los dientes; antes iba de frente y la tapaba.
  Regidrago: { flota: 0.25, caja: [1.15, 0.95, 0.7], mueve: { m1: [-0.2, 0.1, 0.06], m2: [0.2, 0.1, 0] }, huesos: { m1: [1.42,-0.12,2.002], m2: [1.42, 0.82, 1] } },
  // Aegislash no trae huesos en los brazos: se doblan como en su dibujo, con las manos detrás del escudo o sujetándolo.
  Aegislash: { traza: [1, -1].map((l) => [0, l, [[0.2,0.47],[0.36,0.2],[0.5,-0.08],[0.86,-0.83]], [[0.2,0.47],[0.45,0.28],[0.16,0.04],[0.88,-0.38]], -0.2]) },
  'Aegislash-Blade': { traza: [[0, 1, [[0.1, 0.22], [0.34, 0.3], [0.51, 0.35], [0.87, 0.57]], [[0.1, 0.22], [0.38, 0.2], [0.55, 0.05], [0.74, -0.24]], -0.5], [0, -1, [[0.2, 0.19], [0.35, 0.05], [0.5, -0.1], [0.9, -0.55]], [[0.2, 0.19], [0.44, 0.2], [0.58, 0.04], [0.64, -0.55]], null]] },
  'Raichu-Alola': { sin: ["cola1","cola2","cola3","m1","x16","m2","x17","x18","x19"], flota: 0.2, huesos: {"cola1":[0.4,-0.3,0.62],"cola2":[-0.02,0.23,-0.26],"cola3":[-0.22,-0.2,-0.47],"m1":[-0.17,-0.47,-0.7],"x16":[-0.12,-0.41,-0.93],"m2":[0.11,-0.33,-1.01],"x17":[0.15,-0.02,-1.11],"x18":[0.23,0.39,-0.85],"x19":[-0.2,0.48,-0.43]} }, // va subido a su cola
  'Raichu-Mega-X': { sin: ['m4', 'm5', 'x16', 'x13', 'x17'], huesos: { m4: [-0.83, 0.3, -1.21], m5: [-0.77, -0.29, 1.22] } }, // los dos rayos de la cola, hacia abajo
  'Gardevoir-Mega': { huesos: { x5: [0, 0, 0.95], x6: [0, 0, -0.95] } }, // los brazos iban metidos en el vestido
  Ninetales: { huesos: Object.fromEntries(['m4', 'm5', 'm6', 'm7', 'm8', 'm9', 'x1', 'x2'].map((h) => [h, [0.5, 0, 0]])), baja: 0.14 }, // las colas bajaban más que las patas
  'Stunfisk-Galar': { huesos: { pelvis: [0.32, 0, 0] } },
  'Froslass-Mega': { flota: 0 }, 'Tatsugiri-Curly-Mega': { flota: 0 }, 'Tatsugiri-Droopy-Mega': { flota: 0 }, 'Tatsugiri-Stretchy-Mega': { flota: 0 }, // su base va apoyada
  // Su animación le arrugaba las manos: se quedan abiertas, como en su dibujo, y se mecen solas.
  // Gyarados y su Mega venían enroscados, con la cola por delante. El cuerpo sube recto y la cola va hacia atrás, en S y ondeando.
  Gyarados: { caja: [0.5, 1.2, 1.1], baja: 0.12, sin: ['torso', 'pecho', 'x2', 'x4', 'x1', 'cola1', 'cola2', 'cola3', 'm1', 'x3', 'm2', 'x7', 'cabeza'], huesos: {torso: [-0.29, -1.29, 0], pecho: [-0.7, 0.61, 0.77], x2: [0.21, 0.7, -0.09], x4: [-0.23, 0.35, -0.07], x1: [3.05, -1.31, -3.08], cola1: [-0.16, -0.57, -0.25], cola2: [-0.15, -0.55, -0.19], cola3: [0, -0.23, 0.06], m1: [-0.03, 0.06, 0.09], x3: [0.21, -0.07, -0.04], m2: [0.06, -0.46, -0.05], x7: [0.11, -1, -0.01], cabeza: [0.99, 0.01, 0.5]}, ondea: { cola1: [1, 0.050, 0.00], cola2: [1, 0.059, -0.75], cola3: [1, 0.068, -1.50], m1: [1, 0.077, -2.25], x3: [1, 0.086, -3.00], m2: [1, 0.095, -3.75], x7: [1, 0.104, -4.50] } },
  'Gyarados-Mega': { huesos: { pecho: [0.12, 0, 0], cabeza: [0.05, 0, 0], cola1: [-0.3, 0.12, 0], cola2: [-0.32, 0.2, 0], cola3: [-0.05, 0.1, 0], m1: [0.45, -0.25, 0], m2: [0.5, -0.4, 0] }, ondea: { cola1: [1, 0.05, 0], cola2: [1, 0.07, -0.8], cola3: [1, 0.09, -1.6], m1: [1, 0.12, -2.4], m2: [1, 0.16, -3.2], m5: [0, 0.1, 0.6], m6: [0, 0.1, 1.5] } },
  Regieleki: { sinLinea: true }, Kleavor: { bipedo: true },
  Cinderace: { quita: [0, (x, y, z) => y < -0.8 && z > 0.3] }, // la piedra que chuta, tirada delante de sus pies
  Baxcalibur: { sin: ['brazoI', 'brazoD', 'antebrazoI', 'antebrazoD', 'x12', 'x14'] } /* se clavaba las garras de una mano en la otra */, Kangaskhan: { sin: ['x3', 'x4'], cuelga: { x2: ['x3', 'x4'] }, mueve: { x3: [-0.1, -0.12, 0.205], x4: [-0.1, -0.12, 0.205] } /* la cría, dentro de la bolsa y moviéndose con ella */, nombra: { x1: 'torso', x8: 'brazoI', x9: 'brazoD', x19: 'antebrazoI', x20: 'antebrazoD' } }, Regice: { nombra: { x1: 'brazoI', x2: 'brazoD' } },
  'Emboar-Mega': { cuelga: { antebrazoD: ['m1'] }, mueve: { m1: [-0.06, -0.12, 0.05] } }, // el bastón iba suelto a su espalda: en la mano
  'Chesnaught-Mega': { encoge: ['m2'], caja: [0.5, 0.45, 0.45], mueve: { pelvis: [0, 0.24, 0] }, huesos: { musloI: [0, 0, -0.22], musloD: [0, 0, 0.22] } }, // una púa suelta por el suelo lo hacía salir pequeño
  Flamigo: { huesos: { brazoI: [0, 0, -1.4], brazoD: [0, 0, 1.4] } }, // alas recogidas
  Pikachu: { huesos: { brazoI: [-0.5, 0, -0.1], brazoD: [-0.5, 0, 0.1], torso: [0.12, 0, 0] } },
  'Toxtricity-Low-Key': { huesos: { brazoI: [0.05, 0, -0.42], brazoD: [0.05, 0, 0.42], antebrazoI: [-0.35, 0, 0], antebrazoD: [-0.35, 0, 0] } },
  Pangoro: { huesos: { brazoI: [-0.75, 0, -0.7], antebrazoI: [-1.45, 0, 0], brazoD: [-0.4, 0, 0.75], antebrazoD: [-1.25, 0, 0] } },
  // Cintas, mechones, bigotes y brazos de llavero que el modelo trae estirados a los lados: caen y ondean.
  'Medicham-Mega': { huesos: { m1: [0, 0, 0.5], m5: [0, 0, 0.05], m2: [0, 0, -0.5], m6: [0, 0, -0.05], m3: [0, 0, 0.2], m7: [0, 0, -0.3], m4: [0, 0, -0.2], m8: [0, 0, 0.3] }, ondea: { m1: [2, 0.1, 0], m5: [2, 0.2, 0.9], m2: [2, 0.1, 1.5], m6: [2, 0.2, 2.4], m3: [2, 0.1, 3], m7: [2, 0.2, 3.9], m4: [2, 0.1, 4.5], m8: [2, 0.2, 5.4] } },
  Mawile: { huesos: { m6: [0, 0, -0.55], m5: [0, 0, 0.55] }, ondea: { m6: [2, 0.05, 0], m5: [2, 0.05, 1] } },
  'Mawile-Mega': { huesos: { m7: [0, 0, -0.6], m8: [0, 0, 0.6] }, ondea: { m7: [2, 0.06, 0], m8: [2, 0.06, 1] } },
  // Las colas, abiertas en abanico hacia arriba, y la melena al viento por un lado, como en su dibujo. Venían tumbadas y parecía derretido.
  'Ninetales-Alola': { tono: [1.03, 1.05, 1.13], huesos: { m1: [0.62, 0, 0], m2: [0.75, 1.1, 0], x26: [0.1, 0, 0], m5: [0.25, 0, 0.2], m6: [0.25, 0, -0.2] }, curva: [[['m2'], 0.07, 1.2, 1]], ondea: { m2: [0, 0.07, 0], x26: [0, 0.1, 0.9], m3: [0, 0.12, 1.8], m5: [2, 0.06, 0.5], m6: [2, 0.06, 2], x27: [2, 0.08, 1.2], x28: [2, 0.08, 2.8] } },
  // Las dos patas de delante, levantadas: se le ve la cara, que estaba encerrada.
  Toxapex: { abre: [[-0.5341, -0.001, 1.9, -0.25], [0.001, 0.5341, 1.9, 0.25]], bisagra: [0.2, -0.02], dentro: '#3d3a8c' },
  Aromatisse: { copia: { cola1: 'brazoI' } }, // la cola venía en negro
  Zangoose: { tono: [1.06, 1.17, 1.13] }, // era rosado: en su dibujo es blanco
  Castform: { tono: [1.01, 1, 1.07] },
  'Steelix-Mega': { huesos: { torso: [-0.4, 0, 0], cabeza: [0.4, 0, 0], cola2: [0, 0.2, 0], cola3: [0, 0.25, 0] } }, // iba aplastado contra el suelo
  Klefki: { encoge: ['m5', 'm6'] }, // dos barras sueltas que en su dibujo no se ven
  'Typhlosion-Hisui': { encoge: ['m5'] }, 'Slowking-Galar': { encoge: ['m2', 'm3'] }, // un trozo suelto bajo los pies
  Pawmot: { une: Object.fromEntries('mandibula,x10,m1,m2,m3,m4,m5,m6,x11,x12'.split(',').map((h) => [h, 'cabeza'])), sinLinea: true }, // la boca, el pelo y las orejas iban sueltos de la cabeza, y el contorno se le metía en la boca
  'Lycanroc-Dusk': { nitida: true }, // su textura es una paleta: un punto por cara
  'Greninja-Mega': { shuriken: [1.02, 0.62] },
  // Piezas lisas (número: posición en el modelo) con el color de su variocolor.
  Espeon: { brillante: { 0: '#63cc56' } }, 'Dragalge-Mega': { brillante: { 6: '#a6e08c' } }, Dragalge: { brillante: { 3: [0.75, 0.42, 1.9] } },
  'Rotom-Fan': { brillante: { 1: '#eec2a4' } }, 'Rotom-Frost': { brillante: { 4: '#eec2a4' } }, 'Rotom-Heat': { brillante: { 1: '#eec2a4' } }, 'Rotom-Mow': { brillante: { 3: '#eec2a4' } }, 'Rotom-Wash': { brillante: { 6: '#eec2a4' } },
  Thievul: { entero: true } /* sin cuello y sin patas negras: su textura las daba por transparentes */,
  Altaria: { huesos: { alaI: [0, 0, -0.5], alaD: [0, 0, 0.5] } }, // las alas de algodón, recogidas
  Slurpuff: { encoge: ['m7'] }, // la lengua, tiesa, le cruzaba la cara
  Slowbro: { tono: [0.99, 1.16, 1.42] }, Aerodactyl: { tono: [0.98, 1.12, 1.5] }, 'Aerodactyl-Mega': { tono: [0.98, 1.1, 1.4] }, Spiritomb: { flota: 0, claro: 0.74, encima: [0, 3] },
}
// Los modelos de 3DS (Campo Libre) tienen otros huesos: si aquí hay algo para ellos, se usa esto y no lo de arriba. Los demás comparten postura.
export const POSTURAS_3DS = {
  'Pinsir-Mega': { entero: true }, // las alas
  Klefki: { recoge: [0, 0.1, 0.3] }, // dos barras sueltas que en su dibujo no se ven
  Mawile: { huesos: { m5: [0, 0, -0.9], m6: [0, 0, 0.9] }, ondea: { m6: [2, 0.05, 0], m5: [2, 0.05, 1] } },
  'Mawile-Mega': { huesos: { m5: [0, 0, -0.7], m6: [0, 0, 0.7] }, ondea: { m5: [2, 0.06, 0], m6: [2, 0.06, 1] } },
  Aromatisse: { copia: { cola1: 'brazoI' } }, // la cola venía en negro
  'Audino-Mega': { encoge: ['m8'] }, // la punta del lazo le colgaba como un bastón
  'Latias-Mega': { huesos: { antebrazoI: [0, 0, 1.2] } }, // un ala le caía
  'Gardevoir-Mega': { huesos: { brazoI: [0, 0, 0.9], brazoD: [0, 0, -0.9] } },
}
for (const n of ['Gourgeist', 'Gourgeist-Small', 'Gourgeist-Large', 'Gourgeist-Super']) POSTURAS[n] = { huesos: { brazoI: [-0.25, 0, 1.15], antebrazoI: [0, 0, 0.45], brazoD: [-0.2, 0, 0.25], antebrazoD: [-0.7, 0, 0.35] } }
// Quien trae de «espera» una carrera, un salto o un golpe: [cuánto se mueve, rapidez, momento]. Lo aplica serena() en escena3d.js.
const pon = (s, n) => Object.fromEntries(n.split(',').map((x) => [x.trim(), s]))
export const SERENOS = {
  // Corrían o saltaban: casi quietos, respirando.
  'Starmie-Mega': [0.12, 0.6, 0.05], // giraba las puntas y por detrás se le rompían
  ...pon([0.14, 0.5], 'Feraligatr,Pikachu,Aggron,Aggron-Mega,Blastoise,Blastoise-Mega,Clefable,Glaceon,Leafeon,Umbreon,Vaporeon,Raichu,Pawmot,Rhyperior,Slowbro,Slowbro-Galar,Swampert,Eelektross,Flamigo,Kommo-o'),
  // Bailaban, pisoteaban o daban golpes al aire: se les nota el carácter, sin exagerar.
  ...pon([0.24, 0.6], 'Slowking,Slowking-Galar,Wigglytuff,Grumpig,Gholdengo,Empoleon,Mamoswine,Manectric,Persian,Persian-Alola,Politoed,Rampardos,Scovillain,Terrakion,Typhlosion,Morpeko,Morpeko-Hangry,Maushold,Abomasnow-Mega,Emboar,Emboar-Mega'),
  ...pon([0.3, 0.6], 'Ninetales,Ninetales-Alola,Dedenne,Inteleon,Heliolisk,Jolteon,Espeon,Passimian'),
  ...pon([0.4, 0.7], 'Alakazam,Abomasnow,Avalugg,Farfetch’d,Weavile,Medicham,Medicham-Mega,Gallade,Gallade-Mega,Lucario,Lucario-Mega,Lucario-Mega-Z,Mr. Mime,Incineroar,Infernape,Quaquaval,Liepard,Clawitzer,Dondozo,Goodra,Zangoose,Zoroark,Sableye,Scrafty,Scrafty-Mega,Scizor,Scizor-Mega,Appletun,Crabominable,Crabominable-Mega,Tinkaton,Stunfisk,Stunfisk-Galar'),
}
export const SERENOS_3DS = {}
// Su altura oficial es lo que miden de punta a punta (peces, serpientes, filas): no se les sube para que lleguen de pie.
export const TENDIDOS = new Set('Falinks,Dondozo,Basculegion,Basculegion-F,Palafin,Tatsugiri,Tatsugiri-Droopy,Tatsugiri-Stretchy,Tatsugiri-Curly-Mega,Tatsugiri-Droopy-Mega,Tatsugiri-Stretchy-Mega,Stunfisk,Stunfisk-Galar,Eelektross,Eelektross-Mega,Orthworm,Steelix,Steelix-Mega,Sandaconda,Gyarados,Gyarados-Mega,Seviper,Glimmora,Qwilfish,Rotom,Toxapex,Floette-Mega'.split(','))
// Vuelan o flotan con su propia animación, aunque su ficha no lo diga: a estos no se les baja al suelo.
export const EN_EL_AIRE = new Set('Aegislash,Aegislash-Blade,Qwilfish,Overqwil,Charizard,Charizard-Mega-X,Charizard-Mega-Y,Salamence,Salamence-Mega,Squawkabilly,Squawkabilly-Yellow,Squawkabilly-Blue,Squawkabilly-White,Alakazam-Mega,Gengar,Gengar-Mega,Meowstic-F-Mega,Meowstic-M-Mega,Victreebel,Raichu-Mega-X,Raichu-Mega-Y,Malamar,Malamar-Mega,Sharpedo,Sharpedo-Mega,Banette,Banette-Mega,Gardevoir,Gardevoir-Mega,Corviknight,Slowbro-Mega,Heatran-Mega,Gyarados-Mega,Palafin,Whimsicott,Forretress,Milotic,Cofagrigus,Runerigus,Mimikyu,Sinistcha,Polteageist,Delphox-Mega,Clefable-Mega,Greninja-Mega,Staraptor,Staraptor-Mega,Pidgeot,Pidgeot-Mega,Talonflame,Skarmory,Skarmory-Mega,Hydreigon,Noivern,Flygon,Pelipper,Altaria,Altaria-Mega,Aerodactyl,Aerodactyl-Mega'.split(','))
// Patas que, con esa postura, quedaban en el aire o de zancada: cuánto se inclina cada tramo para pisar (se suma a su postura). Salen de una búsqueda sobre el modelo.
export const PATAS = {
  Ninetales: {musloI:[0.92],x11:[1.28],x17:[-0.96],x28:[-0.64],musloD:[0.44],x12:[1.28],x18:[0.08],x29:[-0.68],brazoI:[-0.4],antebrazoI:[0.72],brazoD:[-1.04],antebrazoD:[0.88],x21:[0.08]},
  Krookodile: {musloI:[-0.28],x6:[0.32],x8:[0.32],x12:[0.32],musloD:[-0.2],x7:[-0.24],x9:[0.36],x13:[0.16]},
}
for (const n in PATAS) { const h = {}; for (const b in PATAS[n]) h[b] = [PATAS[n][b][0], 0, 0]; const suya = POSTURAS[n]; POSTURAS[n] = { ...suya, huesos: { ...h, ...suya?.huesos } } }
POSTURAS_3DS.Zoroark = { huesos: {musloI:[-0.36,0,0],x2:[-0.08,0,0],x4:[0.16,0,0],x7:[0.28,0,0],musloD:[0.52,0,0],x3:[0.04,0,0],x5:[-0.2,0,0],x8:[-0.24,0,0]} }
for (const [P, Q] of [[POSTURAS, PLANTAS], [POSTURAS_3DS, PLANTAS_3DS]]) for (const n in Q) P[n] = { ...P[n], ...Q[n], huesos: { ...P[n]?.huesos, ...Q[n].huesos }, sin: [...new Set([...(P[n]?.sin || []), ...(Q[n].sin || [])])] }
SERENOS.Infernape = [0.06, 0.5, 0.083]
// Bocas pequeñas o pintadas: al abrirlas del todo se estiraban. Cuánto se abren (1: como los demás).
export const BOCA = { ...pon(0.2, 'Clefable,Clefable-Mega,Wigglytuff,Heracross-Mega,Pawmot,Rotom-Frost,Rotom-Heat,Furfrou,Scizor,Scizor-Mega,Meowstic,Chimecho,Roserade,Indeedee,Indeedee-F'), ...pon(0.5, 'Ampharos,Ampharos-Mega,Persian-Alola,Zangoose,Vaporeon,Milotic,Pikachu,Raichu,Gallade-Mega,Metagross-Mega,Lopunny,Gardevoir-Mega,Empoleon'), ...pon(0.3, 'Whimsicott,Avalugg,Orthworm,Chesnaught,Cobalion,Samurott,Ninetales,Conkeldurr,Rotom-Mow,Pelipper,Sharpedo,Perrserker,Blastoise-Mega,Goodra'), ...pon(0.15, 'Slurpuff,Decidueye,Emolga') }
// Cuerpos macizos: con los gestos enteros se les abría el hombro.
export const MODERA = { ...pon(0.12, 'Steelix-Mega'), ...pon(0.3, 'Maushold'), ...pon(0.5, 'Tsareena,Mamoswine,Mabosstiff,Excadrill-Mega,Kleavor,Conkeldurr,Mawile,Zoroark,Clawitzer,Alakazam,Forretress'), Simipour: 0.7 }
