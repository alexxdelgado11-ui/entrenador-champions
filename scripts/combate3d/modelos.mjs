// Aligera los modelos 3D del combate: menos polígonos, texturas pequeñas, sin animaciones y con los huesos renombrados por su papel.
// Uso: npm i && npm run modelos. Descarga los originales, deja los ligeros en combate3d/modelos/ y escribe modelos.json con el peso real.
// Sin nombres, prepara todos los de la página; con nombres, solo esos: npm run modelos -- Rillaboom Garchomp-Mega. --salida=carpeta los deja en otro sitio.
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression, EXTTextureWebP, KHRTextureTransform } from '@gltf-transform/extensions'
import { dedup, normals, prune, quantize, reorder, simplify, textureCompress, weld } from '@gltf-transform/functions'
import draco from 'draco3dgltf'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'
import { injerta, presta, traspasa } from './postura.mjs'
import { redondea } from './suaviza.mjs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const FUENTE = 'https://raw.githubusercontent.com/Pokemon-3D-api/assets/main/models/opt/'
let DESTINO = fileURLToPath(new URL('../../combate3d/modelos/', import.meta.url))
// Modelos de los juegos de Switch, con esqueleto y animación de espera. Los ojos llegan en blanco: se pintan en ojos.mjs.
const FUENTE_SWITCH = 'https://raw.githubusercontent.com/Unborne-Fetus/Pokedex-3D-Max/main/web/models/switch/'
// En esa carpeta, desde el 650 la numeración es la interna del juego: unos están en otro número y otros traen otra especie. null: no está.
const EN_SWITCH = { 702: 741, 706: 765, 707: 760, 709: 703, 711: null, 724: null, 727: null, 730: null, 733: null, 740: 860, 745: null, 748: null, 752: null, 758: null, 763: null, 765: null, 766: null, 768: 867, 823: 920, 866: null, 867: null, 902: null, 923: null, 964: null }
const enSwitch = (n) => { const x = EN_SWITCH[n]; return x === null ? null : 'switch/' + String(x || n).padStart(4, '0') }
const TRIANGULOS = 6000
const BRAZOS_T = { brazoI: [0.1, 0, -1.05], brazoD: [0.1, 0, 1.05], antebrazoI: [-0.35, 0, -0.1], antebrazoD: [-0.35, 0, 0.1] }

// El tamaño en el campo sale de la altura real que manda el motor.
// tinte: color de una textura que en el juego llega en gris.
// Solo van aquí los que necesitan un retoque a mano. El resto se deduce del nombre y del propio modelo.
const S = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a || 1e-9))); return k * k * (3 - 2 * k) }
const OREJAS = { LEar1: [0, 0, -1.15], REar1: [0, 0, 1.15] }
const RETOQUES = {
  // De Switch: el modelo de antes venía recortado (pelo en pedazos, facetas, espadas mal puestas).
  // renombra: da material propio a esas piezas. macizo: color sólido para lo que en el juego brilla por código (llamas, hojas de luz).
  Hatterene: { quita: /_lod\d|hairopen|hipopen/, tri: 9000 }, Beartic: {}, Conkeldurr: {}, Hydreigon: {},
  Ceruledge: { quita: /_lod\d|[lr]_blade_mesh/, renombra: [/longblade/, 'hoja'], macizo: [[/^fire/, '#6f7bff'], [/^hoja/, '#b48cff']] },
  Forretress: {}, Infernape: { fuego: /^fire/ },
  Meowstic: { quita: /head_b|eye_[cd]|_lod\d/ },
  Armarouge: { quita: /shoulderarmor_b/ }, Bellibolt: { quita: /effect_mesh/ },
  Grimmsnarl: { quita: /right_arm_b|_lod\d/ },
  Squawkabilly: { color: [120, 214, 62] }, 'Squawkabilly-Blue': { color: [26, 150, 214] }, 'Squawkabilly-Yellow': { color: [248, 210, 56] },
  Glimmora: { vidrio: (m, y) => /^body_b/.test(m) && y > 0, claro: /vidrio/ },
  Grapploct: { gira: [0, 0.0001, 0], ojos: false },
  Rillaboom: { quita: /Steick/, tinte: [/BodyA02/, '#a5937c'], pose: { ...BRAZOS_T, HairB1: [0.75, 0, 0], HairB3: [0.55, 0, 0], HairB5: [0.35, 0, 0], HairB7: [0.2, 0, 0] } },
  Decidueye: { donante: 'hisuian/724', quita: /WingOpen|Arrow/ }, Lycanroc: { donante: 229 }, 'Lycanroc-Midnight': { donante: 571 },
  Incineroar: { donante: 257, quitaMaterial: /FireSten/, fuego: /^BodyC/, pose: { brazoI: [0.1, 0, -0.6], brazoD: [0.1, 0, 0.6], antebrazoI: [-0.6, 0, 0], antebrazoD: [-0.6, 0, 0] } },
  'Garchomp-Mega': { donante: 'za/445' },
  'Lucario-Mega-Z': { gira: [0, -0.4, 0] }, Pikachu: { donante: 26, gira: [-Math.PI / 2, 0, 0] },
  Flareon: { gira: [0, Math.PI / 2, 0] },
  Samurott: { gira: [0, Math.PI / 2, 0] }, Espeon: { gira: [0, 0.6, 0] }, Musharna: { gira: [0, 0.6 + Math.PI / 2, 0] }, 'Kangaskhan-Mega': { gira: [0, -0.6, 0], coloca: [[/^[13]$/, [0.02, 'suelo', 0.3]]] },
  Garchomp: { donante: 'za/445', pose: { cola1: [0.42, 0, 0], cola3: [0.2, 0, 0], brazoI: [0.15, 0, -0.35], brazoD: [0.15, 0, 0.35], antebrazoI: [-0.5, 0, 0], antebrazoD: [-0.5, 0, 0] } },
  // Traen a la vez las piezas de dos posturas (alas abiertas y plegadas) o accesorios sueltos por el suelo.
  'Decidueye-Hisui': { quita: /Arrow/ }, Inteleon: { quita: /MantleOpen/ }, Delphox: { quita: /Stick/, quitaMaterial: /#8[01]/, sinClip: true }, Azumarill: { quita: /TailGlow/ }, Gogoat: { quita: /Vines/ }, Thievul: { quita: /ClawSkin|TongueSkin/ },
  'Rotom-Heat': { claro: /FireMask/ }, 'Rotom-Frost': { claro: /FireMask|BodyHinoarashi00/ }, 'Rotom-Fan': { claro: /FireMask/ }, 'Rotom-Mow': { claro: /FireMask/ }, Spiritomb: { claro: /body_b_00|body_b_03/ }, Reuniclus: { claro: /Material\.001/ }, Araquanid: { claro: /body_b_02|body_a_01/ },
  Rotom: { cara: true, sinBorde: true }, 'Chesnaught-Mega': { quita: /^Object_(27|28|36)$/ }, Steelix: { zonas: [[(x, y, z) => S(-0.5, 0.7, z), [0, 0.45, 0], [-0.55, 0, 0]]] }, 'Steelix-Mega': { quitaMaterial: /sp_mat/, zonas: [[(x, y, z) => S(-0.5, 0.7, z), [0, 0.45, 0], [-0.95, 0, 0]], [(x, y, z) => S(0.75, 1.15, z), [0, 1.45, 0.95], [1.15, 0, 0]]] },
  Cofagrigus: { cara: true, sinBorde: true, zonas: [[(x, y) => S(0.72, 0.86, Math.abs(x)) * (y > 0.45), [0.8, 0.61, 0], [0, 0, 1.45]], [(x, y) => S(0.26, 0.34, Math.abs(x)) * (y > 0.45), [0.28, 0.61, 0], [0, -0.35, -0.12]], [(x, y) => S(0.72, 0.86, Math.abs(x)) * (y <= 0.45), [0.8, 0.29, 0], [0, 0, -0.9]], [(x, y) => S(0.26, 0.34, Math.abs(x)) * (y <= 0.45), [0.28, 0.29, 0], [0, -0.35, 0.25]]] },
  Salazzle: { zonas: [[(x, y) => S(0.07, 0.13, Math.abs(x)) * (y < 0.72 && y > 0.5), [0.08, 0.62, 0], [-0.25, 0, -1]], [(x, y) => S(0.07, 0.13, Math.abs(x)) * (y >= 0.72 && y < 0.9), [0.08, 0.8, 0], [-0.4, 0, -1]], [(x, y) => (1 - S(0.42, 0.58, y)) * (1 - S(0.05, 0.08, Math.abs(x))), [0, 0.56, 0], [1.3, 0, 0]]] },
  'Slowking-Galar': { corta: (x, y) => y < 0.2 && Math.abs(x) < 0.07 },
  Quaquaval: { quita: /_lod[12]|gel_mesh/ /* «feeler» son su cresta y su antifaz */, deja: true, gira: [Math.PI / 2, 0, 0], pose: { brazoI: [0, -1, 0], brazoD: [0, 1, 0] } }, Skeledirge: { quita: /bird/ }, Gholdengo: { quita: /coin|board/ }, Florges: { quita: /Vines/ }, Corviknight: { quita: /CloseWing|CloseLWing|CloseRWing/, opaco: true }, 'Excadrill-Mega': { quita: /body_b_mesh/ }, 'Greninja-Mega': { quitaMaterial: /body_c_01/ }, Serperior: { quita: /Vine/, serpiente: 1 },
  Arbok: { serpiente: 1 }, Seviper: { serpiente: 1 }, Milotic: { serpiente: 1 }, 'Aegislash-Blade': { quita: /ShieldGuard/, coloca: [[/#12$/, [0.6, -0.1, 0.06]]], pose: { LFeeler1: [0, 0, 0.9], RFeeler1: [0, 0, 0.35], LFeeler9: [0, -0.8, 0] } },
  Talonflame: { quita: /WingsClosed/ }, Meowscarada: { quita: /^Object_(9|11|13)$/ }, Ariados: { quitaMaterial: /Refl/ }, Falinks: { quitaMaterial: /Material_0\.001/, patas: 0.27, fila: [5, 0.78, 0.46], tri: 1500, sinEspera: true },
  // Tal como vienen están bien puestos: al copiarles la postura de otro modelo se torcían.
  Mawile: { sinClip: true }, 'Mawile-Mega': { sinClip: true }, Aurorus: { sinClip: true }, Virizion: { sinClip: true }, Flapple: { sinClip: true }, Heliolisk: { sinClip: true }, 'Skarmory-Mega': { sinClip: true }, Goodra: { sinClip: true, pose: { LFeelerE3: [-0.5, 0, 0], RFeelerE3: [-0.5, 0, 0], LFeelerE4: [-0.5, 0, 0], RFeelerE4: [-0.5, 0, 0], LFeelerE5: [-0.5, 0, 0], RFeelerE5: [-0.5, 0, 0], LFeelerE6: [-0.5, 0, 0], RFeelerE6: [-0.5, 0, 0], LFeelerE7: [-0.5, 0, 0], RFeelerE7: [-0.5, 0, 0] } }, Chimecho: { sinClip: true },
  Golurk: { gira: [0, -Math.PI / 2, 0], sinClip: true }, 'Pidgeot-Mega': { sinClip: true, pose: { Head_ex: [1.35, 0, 0] } }, Drampa: { sinClip: true, deja: true, gira: [Math.PI / 2, 0, 0], pose: { Neck2: [-0.9, 0, 0], Neck3: [-0.7, 0, 0], Neck5: [0.9, 0, 0], Neck6: [0.85, 0, 0], Neck8: [-0.4, 0, 0], Head: [0.35, 0, 0] } },
  // Traía dos peinados y siete pestañas a la vez; a Oranguru le flotaba el abanico; Morpeko venía hambriento.
  Primarina: { quita: /HairB|PearlsB|Eyelash[B-G]/ }, Oranguru: { corta: (x, y) => y > 0.615 }, Morpeko: { donante: 26, nombres: (n) => { const m = n.match(/^Arm\.([LR])(\.001)?$/); return m ? (m[1] === 'L' ? 'left' : 'right') + (m[2] ? '_arm_02' : '_arm_01') : { Hip: 'waist', Spine1: 'spine_01' }[n] } },
  // Cintas, orejas y brazos de más que vienen tiesos hacia los lados.
  'Tatsugiri-Droopy': { matiz: [['#f2a480', '#f0708c'], ['#e96535', '#e23a62']] }, 'Tatsugiri-Stretchy': { matiz: [['#f2a480', '#fbe04a'], ['#e96535', '#f0bf1c']] },
  'Toxtricity-Low-Key': { matiz: [['#f8df4e', '#7fd8f2']], tono: '#a5e6f5' }, 'Basculegion-F': { gira: [-0.4, 0, 0] }, Basculegion: { gira: [-0.4, 0, 0], matiz: [['#d4f2ee', '#f21d6b'], ['#c6eeee', '#f21d6b'], ['#e6ebe8', '#d9dfdc'], ['#5f8d70', '#566c60'], ['#6b3027', '#a8184c']] },
  Blaziken: { quitaMaterial: /#2[89]/ }, Charizard: { fuego: /_16$/, quitaMaterial: /_15$/ }, 'Charizard-Mega-Y': { fuego: /_16$/, quitaMaterial: /_15$/ },
  Sylveon: { nombres: (n) => { const m = n.match(/^([LR])Feeler(H)(\d)$/); return m ? (m[1] === 'L' ? 'left' : 'right') + '_feeler_a_0' + m[3] : n.match(/^LFeeler[BC]\d$/) ? 'feeler_' + (n[7] === 'B' ? 'c' : 'd') + '_0' + n[8] : null }, pose: { LFeelerH1: [0, 0.9, -0.6], LFeelerH3: [0, 0, -0.5], LFeelerH6: [0, 0, 0.6], RFeelerH1: [0, -0.9, 0.6], RFeelerH3: [0, 0, 0.5], RFeelerH6: [0, 0, -0.6], LFeelerB1: [0, 0.6, -1.1], LFeelerB3: [0, 0, 0.3], LFeelerC1: [0, 0.6, 1], LFeelerC3: [0, 0, -0.3] } },
  Raichu: { rigida: true, talla: 0.55 }, 'Raichu-Alola': { rigida: true, talla: 0.55, ojos: true }, Dedenne: { rigida: true },
  Sableye: { nombres: (n) => { const m = n.match(/^DEF-(upper_arm|forearm|hand|thigh|shin|foot)\.([LR])$/); return m ? (m[2] === 'L' ? 'left_' : 'right_') + { upper_arm: 'arm_01', forearm: 'arm_02', hand: 'hand', thigh: 'leg_01', shin: 'leg_02', foot: 'foot' }[m[1]] : { 'DEF-spine': 'waist', 'DEF-spine.002': 'spine_01', 'DEF-spine.003': 'spine_02', 'DEF-spine.004': 'head' }[n] } },
  Pawmot: { donante: 26, nombres: (n) => n.replace(/^(left|right)_leg$/, '$1_leg_01').replace(/_leg_sub$/, '_leg_02') },
  Kangaskhan: { nombres: (n) => { const m = n.match(/^([LR])(Shoulder|Arm|ForeArm|Hand|Thigh|Leg|Foot|Ear)$/), l = m && (m[1] === 'L' ? 'left_' : 'right_'); return m ? l + { Shoulder: 'shoulder_a', Arm: 'arm_a_01', ForeArm: 'arm_a_02', Hand: 'hand_a', Thigh: 'leg_a_01', Leg: 'leg_a_02', Foot: 'foot_a', Ear: 'ear_a' }[m[2]] : { Spine: 'spine_a', Head: 'head_a', Hips: 'hips_a', Tail1: 'tail_a_01', Tail2: 'tail_a_02', Tail3: 'tail_a_03' }[n] } },
  'Persian-Alola': { ojos: true }, 'Slowbro-Galar': { ojos: true }, 'Tauros-Paldea-Aqua': { ojos: true }, 'Tauros-Paldea-Blaze': { ojos: true }, 'Tauros-Paldea-Combat': { ojos: true },
  Crabominable: { sinClip: true, ojos: true }, 'Castform-Sunny': { sinClip: true, deja: true }, 'Castform-Rainy': { sinClip: true, deja: true }, 'Castform-Snowy': { sinClip: true, deja: true }, 'Rotom-Wash': { sinClip: true, deja: true, cara: true, sinBorde: true }, 'Stunfisk-Galar': { sinClip: true, deja: true, pose: { Hips: [0.75, 0, 0], Tail1: [0.8, 0, 0], Tail2: [0.35, 0, 0], Spine: [0.2, 0, 0] } }, 'Floette-Eternal': { sinClip: true, deja: true, pose: { LArm: [0, -0.9, -0.5], RArm: [0, 0.9, 0.5], LForeArm: [0, -0.9, 0], RForeArm: [0, 0.9, 0] } }, Perrserker: { sinClip: true }, 'Mr. Rime': { sinClip: true, deja: true, pose: { LArm: [0, 0, -0.75], RArm: [0, 0, 0.75] } },
  'Palafin-Hero': { sinClip: true, deja: true }, Sinistcha: { sinClip: true, deja: true, lado: 1536, pose: { left_arm_a_01: [0, -1.25, 0], right_arm_a_01: [0, 1.25, 0], left_arm_a_03: [0.95, 0, 0], right_arm_a_03: [0.95, 0, 0] } }, Hydrapple: { ojos: true, quita: /_lod\d|(body|tongue)_[b-e]_mesh|eye_[b-e]_\d|eye_a_0[2-4]|eye_close_._02/, encima: { neck_a_05: [-0.3, 0, 0], neck_a_07: [-0.35, 0, 0], head_a: [-0.35, 0, 0] } }, Grumpig: { sinClip: true }, 'Sableye-Mega': { sinClip: true, gira: [0, -0.75, 0] }, 'Zoroark-Hisui': { gira: [0, -0.9, 0] }, Vivillon: { quita: /Particles/, floral: /#10$/ }, Ampharos: { sinClip: true, pose: { Head: [0.55, 0, 0], Neck2: [0.1, 0, 0] } }, Orthworm: { encima: { spine_06: [-0.3, 0, 0], spine_07: [-0.35, 0, 0], spine_08: [-0.35, 0, 0], neck: [0.4, 0, 0], head: [0.45, 0, 0] } }, Cinderace: { quita: /ball|_lod\d/ },
  Machamp: { nombres: (n) => (/^[LR](Shoulder|Arm|ForeArm|Hand)2$/.test(n) ? (n[0] === 'L' ? 'left' : 'right') + '_b_' + { Shoulder: 'shoulder', Arm: 'arm_01', ForeArm: 'arm_02', Hand: 'hand' }[n.slice(1, -1)] : /^[LR](Shoulder|Arm|ForeArm|Hand)$/.test(n) ? (n[0] === 'L' ? 'left' : 'right') + '_a_' + { Shoulder: 'shoulder', Arm: 'arm_01', ForeArm: 'arm_02', Hand: 'hand' }[n.slice(1)] : null), pose: { LArm2: [0, 0, -0.3], LForeArm2: [0, 0, 1.7], RArm2: [0, 0, 0.3], RForeArm2: [0, 0, -1.7] } }, Aegislash: { quita: /ShieldBlade/, pose: { LFeeler1: [0, 0, -0.55], RFeeler1: [0, 0, 0.55], LFeeler9: [0, -0.6, 0], RFeeler9: [0, 0.6, 0] } },
  'Lucario-Mega': { pose: { L_Tail: [0, 0, -1.1], R_Tail: [0, 0, 1.1] } }, Archaludon: { deja: true },
  Lopunny: { pose: OREJAS }, 'Lopunny-Mega': { pose: OREJAS },
}
// Comparados con su dibujo oficial, estos están mejor con la postura con la que vienen: la copiada los sentaba, los torcía o les tapaba la cara. Conservan el movimiento de respirar.
const ORIGEN = new Set('Absol Absol-Mega Aerodactyl Barbaracle Aromatisse Banette-Mega Clawitzer Dragonite Altaria Flygon Gogoat Golisopod Heracross Heracross-Mega Hawlucha Krookodile Lopunny Lopunny-Mega Lycanroc Metagross Pangoro Regidrago Rillaboom Scizor Slowbro Stunfisk Swampert-Mega Thievul Tyrantrum Vileplume Simisage Simipour'.split(' '))
// Los que vienen sin huesos: aquí se les pone un esqueleto sencillo a partir de su forma.
// brazo/ala: [dónde empieza a los lados, desde qué altura, hasta qué altura, giro para bajarlo]. El giro puede ser [x, y, z]. Medidas con el Pokémon de 1 de alto (o de largo).
// Sin animación propia ni de su especie: de quién toma el movimiento (número en la carpeta de Switch). Solo se copia cuánto se mueve, no la postura.
const PRESTAMO = { 'Palafin-Hero': 448, Runerigus: 354, 'Barbaracle-Mega': 214, 'Falinks-Mega': 214, 'Drampa-Mega': 130, 'Toxtricity-Low-Key': 448, 'Castform-Sunny': 358, 'Castform-Rainy': 358, 'Castform-Snowy': 358, 'Rotom-Wash': 474, Perrserker: 52, 'Mr. Rime': 122, Sinistcha: 354, 'Floette-Eternal': 282, 'Absol-Mega-Z': 359, Barbaracle: 214, Aromatisse: 685, Pangoro: 448, Thievul: 229, Tyrantrum: 248, Heliolisk: 461, Aurorus: 389, Primarina: 282, Passimian: 214, Salazzle: 461, Gourgeist: 354, 'Gourgeist-Small': 354, 'Gourgeist-Large': 354, 'Gourgeist-Super': 354, Maushold: 184, Rotom: 474, 'Rotom-Heat': 474, 'Rotom-Frost': 474, 'Rotom-Fan': 474, 'Rotom-Mow': 474, Vivillon: 637, Aegislash: 354, 'Aegislash-Blade': 354, Alcremie: 685, Florges: 282, Furfrou: 229, Overqwil: 211, Toucannon: 18, Toxapex: 685, Tsareena: 282, Castform: 358, 'Lycanroc-Dusk': 229, Mimikyu: 354, Oranguru: 199, Polteageist: 354, 'Sirfetch’d': 83, Tatsugiri: 977, 'Tatsugiri-Droopy': 977, 'Tatsugiri-Stretchy': 977, Araquanid: 168, Falinks: 184, Pincurchin: 211, 'Starmie-Mega': 121 }
const FORMA = {
  Abomasnow: { brazo: [0.32, 0.42, 0.76, 0.85] }, Arboliva: { brazo: [0.12, 0.18, 0.62, 0] }, 'Ampharos-Mega': { brazo: [0.14, 0.44, 0.62, 0.75] }, Banette: { brazo: [0.16, 0.3, 0.45, 0.8] },
  Beartic: { brazo: [0.28, 0.55, 0.8, 1.1] }, Cinderace: { brazo: [0.09, 0.5, 0.66, 1.05] }, Conkeldurr: { brazo: [0.3, 0.56, 0.92, 0.6], carga: /Cylinder/ }, Crabominable: { brazo: [0.33, 0.2, 0.72, [0, 1, 0.12]] },
  Emboar: { brazo: [0.33, 0.36, 0.86, 0.3] }, Empoleon: { brazo: [0.2, 0.12, 0.62, 0] }, Excadrill: { brazo: [0.26, 0.36, 0.74, 0.7] }, Garbodor: { brazoI: [0.36, 0.44, 0.6, 0.5], brazoD: [0.4, 0.12, 0.36, [0, 0.8, 0.1]] },
  Grumpig: { brazo: [0.25, 0.44, 0.7, 0.8] }, Indeedee: { brazo: [0.13, 0.42, 0.58, 0.6] }, Kecleon: { brazo: [0.14, 0.43, 0.57, 0.95] }, Medicham: { brazo: [0.1, 0.5, 0.62, [0, 0.75, 0.85]] },
  Oranguru: { brazo: [0.26, 0.63, 0.88, 0.95] }, Passimian: { brazo: [0.17, 0.33, 0.78, 0] }, Politoed: { brazo: [0.24, 0.42, 0.58, 1.2] }, Regice: { brazo: [0.28, 0.35, 0.84, 0] }, Registeel: { brazo: [0.36, 0.02, 0.62, 0] },
  Rhyperior: { brazo: [0.42, 0.1, 1.1, 0] }, Simipour: { brazo: [0.13, 0.48, 0.61, 1] }, Simisear: { brazo: [0.14, 0.46, 0.59, 1] }, Slowking: { brazo: [0.17, 0.36, 0.52, 0.75] }, Snorlax: { brazo: [0.33, 0.44, 0.76, 0.95] },
  Watchog: { brazo: [0.13, 0.49, 0.64, 1.05] }, Pelipper: { ala: [0.38, 0.45, 0.68, 0] }, Skarmory: { ala: [0.12, 0.4, 1, 0] }, Staraptor: { ala: [0.22, 0.3, 0.9, 0] }, Volcarona: { ala: [0.28, -0.1, 1.1, 0] }, Salamence: { ala: [0.08, 0.17, 0.5, 0], cuatro: true },
  'Absol-Mega-Z': { cuatro: true }, 'Barbaracle-Mega': {}, Appletun: { cuatro: true, patas: false }, 'Raichu-Alola': { atras: 0.2, eje: 0.36 }, 'Kangaskhan-Mega': {}, Falinks: {}, Hydrapple: {}, Sharpedo: {}, 'Sableye-Mega': {}, Tsareena: {}, Ceruledge: {}, 'Starmie-Mega': {}, 'Sirfetch’d': {},
  Forretress: {}, Alcremie: {}, Ditto: {}, Swalot: {}, Chimecho: {}, Polteageist: {}, Vanilluxe: {}, Toxapex: {}, Pincurchin: {}, Cryogonal: {}, Musharna: {}, Maushold: {}, Chandelure: { ala: [0.18, -0.1, 0.4, 0] },
}
// Los que vienen ya montados con sus colores, sus ojos y su variocolor (propios/, hechos con de-zip.mjs). Mandan sobre las demás fuentes y tienen sus propios retoques.
// pega: [hueso, dónde va, separación] para piezas que el juego engancha al vuelo. guia: lleva una cadena de huesos por un camino (largo recorrido → sitio), en las medidas del archivo. suelta: huesos que no copian el movimiento de su especie.
// remata: como pega, pero después de colocar las cadenas. moldea: cambia la forma de las piezas de un material. mueven: los únicos huesos que ondean solos.
// Camino suave por unos puntos [número de hueso, x, y, z]; la cadena se estira o encoge lo que haga falta para pasar por ellos.
const hilo = (...P) => (s, i) => { let k = 0; while (k < P.length - 2 && i > P[k + 1][0]) k++; const [a, b, c, d] = [P[Math.max(0, k - 1)], P[k], P[k + 1], P[Math.min(P.length - 1, k + 2)]], h = c[0] - b[0], u = Math.min(1, (i - b[0]) / h), u2 = u * u, u3 = u2 * u; return [1, 2, 3].map((e) => (2 * u3 - 3 * u2 + 1) * b[e] + ((u3 - 2 * u2 + u) * h * (c[e] - a[e])) / (c[0] - a[0]) + (3 * u2 - 2 * u3) * c[e] + ((u3 - u2) * h * (d[e] - b[e])) / (d[0] - b[0])) }
const PERSONA_RETOQUES = existsSync(new URL('personas.json', import.meta.url)) ? JSON.parse(readFileSync(new URL('personas.json', import.meta.url), 'utf8')).retoques : {}
const TATSUGIRI = (centro, izq, der) => ({ liso: [/body_f/, '#f2652e'], pega: [['root_waist_' + centro, 'origin', [0, 0.1, -0.04]], ['root_waist_' + izq, 'origin', [-0.17, -0.02, 0.08], [0, -0.2, 0]], ['root_waist_' + der, 'origin', [0.17, -0.02, 0.04], [0, 0.35, 0]]], pose: { ['tail_' + centro + '_01']: [0.55, 0, 0], ['tail_' + centro + '_03']: [0.5, 0, 0], ['spine_' + centro + '_02']: [-0.25, 0, 0] } })
const RETOQUES_PROPIOS = {
  Decidueye: { quita: /WingOpen|Arrow/ }, Inteleon: { quita: /mantleopen/ }, Tsareena: { quita: /mabuta/, deja: true },
  Salazzle: { quita: 'fire_[ab]' }, // su fuego solo sale al atacar
  
  // Sus patas no son brazos en T: se abren un poco hacia fuera y nada más. Los cuatro brazos del Mega van hacia delante, con las garras a la vista.
  Metagross: { deja: true, pose: { left_arm_01: [0, -0.3, 0], right_arm_01: [0, 0.3, 0], left_leg_01: [0, 0.35, 0], right_leg_01: [0, -0.35, 0] } },
  'Metagross-Mega': { deja: true, mueven: /^(left|right)_(arm_[ab]_01|leg_a_01|leg_b)$/, pose: Object.assign({}, ...[['left', 1], ['right', -1]].map(([l, k]) => ({ [l + '_arm_a_01']: [0, 0, k * 0.5], [l + '_arm_a_02']: [-1.8, 0, 0], [l + '_arm_b_01']: [0, 0, k * -0.45], [l + '_arm_b_02']: [-1.2, 0, k * 0.95], [l + '_leg_a_02']: [1.2, 0, k * 0.4], [l + '_leg_b']: [1, 0, k * 0.5] }))) },
  Garchomp: { donante: 'za/445' }, 'Garchomp-Mega': { donante: 'za/445' }, 'Garchomp-Mega-Z': { donante: 'za/445' }, Pikachu: { donante: 26 },
  // Párpados que vienen cerrados y piezas de más.
  Heracross: { quita: /wing_mesh|up_eye|low_eye/ }, 'Heracross-Mega': { quita: /up_eye|low_eye/ }, 'Golurk-Mega': { quita: /rocket_mesh/ }, 'Farfetch’d': { quita: /onion_b/ }, 'Froslass-Mega': { claro: /body_b_01/ }, Gengar: { quita: /longtongue|eye_b/ }, Medicham: { quita: /eye_b/ }, 'Medicham-Mega': { quita: /eye_b/ }, Chesnaught: { quita: /shield/ }, Gholdengo: { quita: /board|coin/ },
  Slowbro: { quita: /eyelid/ }, 'Slowbro-Mega': { quita: /eyelid/ }, 'Slowbro-Galar': { quita: /eyelid/, pega: [['feeler_b', 'feeler_a', [0, 0, 0]]] }, Clefable: { quita: /eyelash/ }, 'Clefable-Mega': { quita: /eyelash/ }, Ariados: { quita: /eyelid/ }, Stunfisk: { quita: /eyelid/ }, 'Heatran-Mega': { quita: /eyelid/, deja: true }, Chandelure: { quita: /eyelid/ }, 'Chandelure-Mega': { quita: /eyelid/ }, 'Excadrill-Mega': { quita: /eyelid/ }, 'Feraligatr-Mega': { quita: /eyelid/ },
  Lopunny: { quita: /eyelid/, pose: { left_ear_03: [0, 0, -1.25], right_ear_03: [0, 0, 1.25] } }, 'Lopunny-Mega': { quita: /eyelid/, pose: { left_ear_03: [0, 0, -1.05], right_ear_03: [0, 0, 1.05] } },
  Mawile: { pose: { brazoI: [0.1, 0, -0.95], brazoD: [0.1, 0, 0.95] } }, 'Mawile-Mega': { pose: { brazoI: [0.1, 0, -0.8], brazoD: [0.1, 0, 0.8] } },
  // Llevan una capa de brillo por fuera: solo se ve por dentro, y hace de contorno.
  Rotom: { cara: true, sinBorde: true }, 'Rotom-Heat': { cara: true, sinBorde: true }, 'Rotom-Wash': { cara: true, sinBorde: true }, 'Rotom-Frost': { cara: true, sinBorde: true }, 'Rotom-Fan': { cara: true, sinBorde: true }, 'Rotom-Mow': { cara: true, sinBorde: true }, Cofagrigus: { cara: true, sinBorde: true },
  Meowstic: { quita: /head_b|eye_[cd]/ },
  // MONTADOS
  // Vienen con las piezas sueltas por el suelo, como las guarda el juego: aquí se montan mirando su dibujo oficial.
  'Drampa-Mega': { pose: { neck_01: [-0.4, 0, 0], neck_03: [0.25, 0, 0], neck_04: [0.35, 0, 0], neck_05: [0.4, 0, 0], head: [0.75, 0, 0] } },
  'Scovillain-Mega': { pega: [['head_a', 'left_neck_05', [0.13, 0.02, 0.08], [0, 0.35, 0]], ['head_b', 'right_neck_05', [0.02, 0.12, 0.05], [0, -0.1, 0]]] },
  'Barbaracle-Mega': { quita: /closed_arm|twist_arm/, pega: [['a', 1.42, 0.55, 0.12], ['b', 1.33, 1.05, 0.12], ['c', 1.3, 1.5, 0.16], ['d', 1.2, 1.95, 0.14]].flatMap(([l, y, g, x], i) => [['left', 1], ['right', -1]].map(([s, k]) => [`${s}_shoulder_${l}`, 'origin', [k * x, y, i % 2 ? 0.08 : -0.08], [0, 0, -k * g]])) },
﻿  Runerigus: { cara: true, sinBorde: true, pega: [['feeler_a_01', 'head_05', [0, 0, 0.05], [0.25, 0, 0]]],
    guia: [['left_arm', hilo([0, 0.02, 1.05, -0.13], [2, 0.27, 1.02, -0.16], [4, 0.43, 1.1, -0.06], [5.3, 0.44, 1.24, 0], [6.5, 0.38, 1.33, 0.02], [8, 0.475, 1.385, 0.05])], ['right_arm', hilo([0, -0.02, 1.08, -0.13], [2, -0.26, 1.04, -0.16], [4, -0.42, 1.08, -0.02], [6, -0.5, 1.18, 0.12], [8, -0.6, 1.26, 0.2])],
      ['tail', hilo([0, 0.14, 0.55, -0.08], [1, 0.1, 0.5, -0.2], [4, -0.35, 0.2, -0.38], [7, -0.78, 0.07, -0.16], [8.5, -0.86, 0.06, 0.08], [10, -0.62, 0.05, 0.3], [12.5, -0.1, 0.05, 0.42], [15, 0.52, 0.04, 0.4], [16.3, 0.72, 0.12, 0.32], [17, 0.74, 0.27, 0.26])]],
    remata: [['feeler_b_01', 'left_arm_09', [0, 0, 0], [0, 0, 0.7]], ['feeler_c_01', 'right_arm_09', [0, 0, 0], [0, 0, -0.75]], ['feeler_d_01', 'tail_18', [0, 0, 0]],
      ...[['left', 'feeler_b_02', [[0.34, -0.42], [0.42, -0.43], [0.49, -0.45], [0.56, -0.47], [0.62, -0.48]]], ['right', 'feeler_c_02', [[-0.26, -0.5], [-0.34, -0.54], [-0.42, -0.56], [-0.51, -0.55], [-0.59, -0.55]]]].flatMap(([l, losa, S1]) => ['thumb', 'index', 'middle', 'ring', 'pinky'].map((d, i) => [`${l}_${d}_01`, losa, [S1[i][0], S1[i][1] + 0.03, i === 0 ? 0.06 : 0], [Math.PI / 2, 0, 0]]))] },
  'Falinks-Mega': { quita: /shield_a|foot_[abcd]/, pega: [['waist_a', 'origin', [0, 0.92, 0]], ['waist_d', 'origin', [0, 0.52, 0.12]], ['waist_e', 'origin', [0.22, 0.17, 0]], ['waist_f', 'origin', [-0.22, 0.17, 0]], ['waist_b', 'origin', [-0.72, 0.87, 0.1], [0, 0, 0.9]], ['waist_c', 'origin', [0.72, 0.87, 0.1], [0, 0.3, 0]], ['feeler_a_01', 'origin', [0.85, 0.9, 0.42], [1.25, 0, -0.35]]] },
  'Dragalge-Mega': { cara: true, capa: [/body_b_01/, '#d2475a'] },
  // En la fuente van los tres juntos: el de delante es el que da nombre a la forma y es el que lleva las huevas.
  'Tatsugiri-Curly-Mega': { quita: /ikura_[ab]/, ...TATSUGIRI('c', 'a', 'b') }, 'Tatsugiri-Droopy-Mega': { quita: /ikura_[ac]/, ...TATSUGIRI('b', 'c', 'a') }, 'Tatsugiri-Stretchy-Mega': { quita: /ikura_[bc]/, ...TATSUGIRI('a', 'b', 'c') },
  Runerigus: { cara: true, sinBorde: true, pega: [['feeler_a_01', 'head_05', [0, 0, 0.13], [0.25, 0, 0]]],
    guia: [['head', hilo([0, 0, 1.03, -0.06], [4, 0, 1.03, 0.43], [6, 0, 1.03, 0.52])], ['left_arm', hilo([0, 0.02, 1.05, -0.13], [2, 0.27, 1.02, -0.16], [4, 0.43, 1.1, -0.06], [5.3, 0.44, 1.24, 0], [6.5, 0.38, 1.33, 0.02], [8, 0.475, 1.385, 0.05])], ['right_arm', hilo([0, -0.02, 1.08, -0.13], [2, -0.26, 1.04, -0.16], [4, -0.42, 1.08, -0.02], [6, -0.5, 1.18, 0.12], [8, -0.6, 1.26, 0.2])],
      ['tail', hilo([0, 0.14, 0.55, -0.08], [1, 0.1, 0.5, -0.2], [4, -0.35, 0.2, -0.38], [7, -0.78, 0.07, -0.16], [8.5, -0.86, 0.06, 0.08], [10, -0.62, 0.05, 0.3], [12.5, -0.1, 0.05, 0.42], [15, 0.52, 0.04, 0.4], [16.3, 0.72, 0.12, 0.32], [17, 0.74, 0.27, 0.26])]],
    remata: [['feeler_b_01', 'left_arm_09', [0, 0, 0], [0, 0, 0.7]], ['feeler_c_01', 'right_arm_09', [0, 0, 0], [0, 0, -0.75]], ['feeler_d_01', 'tail_18', [0, 0, 0]],
      ...[['left', 'feeler_b_02', [[0.34, -0.42], [0.42, -0.43], [0.49, -0.45], [0.56, -0.47], [0.62, -0.48]]], ['right', 'feeler_c_02', [[-0.26, -0.5], [-0.34, -0.54], [-0.42, -0.56], [-0.51, -0.55], [-0.59, -0.55]]]].flatMap(([l, losa, S1]) => ['thumb', 'index', 'middle', 'ring', 'pinky'].map((d, i) => [`${l}_${d}_01`, losa, [S1[i][0], S1[i][1] + 0.03, i === 0 ? 0.06 : 0], [Math.PI / 2, (l === 'left' ? 1 : -1) * [0.4, -0.05, -0.2, -0.33, -1.15][i], 0]]))] },
  // FIN MONTADOS
﻿  // Se quita la boca abierta y queda la cerrada, como en su dibujo. La liana da tres vueltas al cuello, rodea el cuerpo y saca la punta a un lado; por el otro extremo sube hasta la hoja.
  'Victreebel-Mega': { tri: 9000, quita: /(mouth|teeth|eye)_b_mesh/, mueven: /^(feeler_b_11|(left|right)_feeler_d_01)$/, moldea: [/body_a_0[01]/, (x, y, z) => { const k = 1 + 0.25 * S(2.05, 1.3, y); return [x * k, y, z * k] }], pega: [['feeler_b_01', 'neck', [0, 0, 0]], ['feeler_c_01', 'neck', [0, 0, 0]]], guia: [
    ['feeler_b', hilo([0, 0, 2.36, -0.26], [1, 0.24, 2.4, -0.3], [2, 0.5, 2.46, -0.35], [3, 0.74, 2.55, -0.42], [4, 0.86, 2.72, -0.5], [5, 0.82, 2.92, -0.58], [6, 0.62, 3.06, -0.64], [7, 0.38, 3.03, -0.66], [8, 0.17, 2.97, -0.62], [9, 0.03, 3.02, -0.54], [10, 0, 3.18, -0.48]), [0, 0, 0]],
    ['feeler_c', hilo(...Array.from({ length: 17 }, (_, i) => { const a = i * 1.2435, r = 0.25 + 0.03 * S(6, 0, i); return [i, -Math.sin(a) * r, 2.36 - i * 0.019, -Math.cos(a) * r] }), [17, -0.5, 2.02, 0.1], [18, -0.4, 1.94, 0.52], [19, 0.08, 1.88, 0.76], [20, 0.52, 1.96, 0.5], [21, 0.95, 2, -0.1], [22, 1.28, 1.85, -0.45], [23, 1.25, 1.5, -0.85], [24, 0.75, 1.2, -1.3], [25, 0, 1.05, -1.5], [26, -0.75, 0.95, -1.35], [27, -1.35, 1, -0.95], [28, -1.72, 1.15, -0.6], [29, -1.88, 1.42, -0.45], [30, -1.86, 1.68, -0.4])]],
    remata: [['feeler_c_18', 'hips', [-0.4, 0.07, 0.52]]] }, // el tramo que rodea el cuerpo se mueve con él, no con el cuello
}
// Comparados uno a uno, estos se ven mejor con el modelo que ya había.
const VIEJOS = new Set('Alakazam-Mega|Aegislash|Annihilape|Armarouge|Audino|Audino-Mega|Aromatisse|Aurorus|Avalugg|Avalugg-Hisui|Banette|Barbaracle|Camerupt|Camerupt-Mega|Ceruledge|Chandelure|Clawitzer|Cofagrigus|Corviknight|Cryogonal|Dedenne|Delphox|Delphox-Mega|Diggersby|Dragonite|Drampa|Eelektross|Eelektross-Mega|Excadrill-Mega|Floette-Eternal|Floette-Mega|Florges|Feraligatr-Mega|Garganacl|Glalie|Glimmora|Gogoat|Golisopod|Golurk|Goodra-Hisui|Grapploct|Greninja|Greninja-Mega|Gyarados-Mega|Hawlucha|Heliolisk|Malamar|Malamar-Mega|Mawile|Meowstic|Mimikyu|Mr. Mime|Mr. Rime|Pangoro|Perrserker|Pyroar|Raichu-Mega-X|Sableye-Mega|Sharpedo-Mega|Slowbro-Mega|Sirfetch’d|Steelix|Steelix-Mega|Stunfisk-Galar|Talonflame|Terrakion|Thievul|Tinkaton|Toxtricity|Tyrantrum|Vanilluxe|Virizion|Vivillon'.split('|'))
// Lo que el juego solo enseña en un ataque o en otra postura, y las copias de una pieza hechas para un brillo que aquí no hay.
const SOBRA = /_uv1|eff_|particle|closewing|closed_(wing|arm)|twist_arm|jet_mesh|wingopen|^pm\d+_\d+_\d+_open_|vine_mesh/
// A estos la postura de su especie en el otro juego los sienta o los tuerce: se quedan con la suya y solo toman el movimiento.
const QUIETOS = new Set('Victreebel-Mega Heatran-Mega Absol Absol-Mega Absol-Mega-Z Aerodactyl Aerodactyl-Mega Ampharos Ampharos-Mega Camerupt Chandelure-Mega Espeon Jolteon Golurk-Mega Heracross Heracross-Mega Lopunny Lopunny-Mega Mawile Mawile-Mega Metagross Metagross-Mega Pidgeot-Mega Raichu-Mega-X Sableye-Mega Salamence Skarmory-Mega Dragonite-Mega Swampert-Mega Watchog Gyarados-Mega Chesnaught-Mega Hawlucha-Mega Drampa-Mega Scovillain-Mega Barbaracle-Mega Runerigus Falinks-Mega Tatsugiri-Curly-Mega Tatsugiri-Droopy-Mega Tatsugiri-Stretchy-Mega'.split(' '))
// Los párpados se quedan como vienen: con el parpadeo de otro esqueleto se cerraban.
const PARPADO = /eye|lid|brow|lash|pupil/i
// Sus brazos son alas: no se bajan, se baten.
const ALA_BRAZO = new Set('Pidgeot Pidgeot-Mega Talonflame Toucannon Altaria Altaria-Mega Aerodactyl Aerodactyl-Mega Noivern Skarmory-Mega Salamence-Mega Latias Latias-Mega Latios Latios-Mega Porygon-Z Gyarados-Mega Sharpedo-Mega Regieleki'.split(' '))
// En el combate van por el aire aunque el dibujo 2D los apoye.
const VUELAN = new Set('Pidgeot Staraptor'.split(' '))
// Sin modelo que valga en la fuente: se ven con su dibujo oficial en volumen (scripts/combate3d/figuras.mjs). La lista completa sale al final como «pendientes».
const SIN_MODELO = new Set('Runerigus'.split(' '))
// Formas que no están donde diría su número.
const FUENTES = {
  'Castform-Sunny': 'video/castform-sunny', 'Castform-Rainy': 'video/castform-rainy', 'Castform-Snowy': 'video/castform-snowy', 'Rotom-Wash': 'video/rotom-wash', 'Stunfisk-Galar': 'video/stunfisk-galar', 'Floette-Eternal': 'video/floette-eternal', 'Perrserker': 'video/perrserker', 'Mr. Rime': 'video/mr.-rime',
  'Palafin-Hero': 'video/palafin-hero', Sinistcha: 'video/sinistcha', 'Absol-Mega-Z': 'video/absol-mega-z', 'Barbaracle-Mega': 'video/barbaracle-mega', Hydrapple: 'switch/1019', Palafin: 'switch/0963', Appletun: 'switch/0842', 'Kommo-o': 'switch/0784', Meowstic: 'switch/0678', Grafaiai: 'switch/0945', Tinkaton: 'switch/0959',
  Basculegion: 'regular/902', 'Tatsugiri-Droopy': 'regular/978', 'Tatsugiri-Stretchy': 'regular/978', 'Toxtricity-Low-Key': 'regular/849',
  Hatterene: 'switch/0858', Beartic: 'switch/0614', Conkeldurr: 'switch/0534', Ceruledge: 'switch/0937', Forretress: 'switch/0205', Hydreigon: 'switch/0635', Infernape: 'switch/0392',
  Tauros: 'switch/0128', Torterra: 'switch/0389', Bastiodon: 'switch/0411', Luxray: 'switch/0405', Mamoswine: 'switch/0473', Rhyperior: 'switch/0464', Volcarona: 'switch/0637', Whimsicott: 'switch/0547', Registeel: 'switch/0379', Regice: 'switch/0378', Torkoal: 'switch/0324', Arboliva: 'switch/0930', Cinderace: 'switch/0815', Indeedee: 'switch/0876', Ditto: 'switch/0132',
  Armarouge: 'switch/0936', Bellibolt: 'switch/0939', Dondozo: 'switch/0977', Espathra: 'switch/0956', Glimmora: 'switch/0970', Grapploct: 'switch/0853', Grimmsnarl: 'switch/0861', Houndstone: 'switch/0972', 'Indeedee-F': 'switch/0876', Orthworm: 'switch/0968', Scovillain: 'switch/0952',
  Squawkabilly: 'switch/0931', 'Squawkabilly-Blue': 'switch/0931', 'Squawkabilly-White': 'switch/0931', 'Squawkabilly-Yellow': 'switch/0931',
  'Slowbro-Galar': 'galar/80', 'Slowking-Galar': 'galar/199', 'Tauros-Paldea-Combat': 'multiform/128-1', 'Tauros-Paldea-Blaze': 'multiform/128-2', 'Tauros-Paldea-Aqua': 'multiform/128-3', 'Lycanroc-Dusk': 'multiform/LycanrocDuskForm', 'Lycanroc-Midnight': 'multiform/LycanrocMidnightForm',
  'Rotom-Heat': 'multiform/RotomHeat', 'Rotom-Frost': 'multiform/RotomFrost', 'Rotom-Fan': 'multiform/RotomFan', 'Rotom-Mow': 'multiform/RotomMow', 'Raichu-Mega-X': 'x/26', 'Raichu-Mega-Y': 'y/26', 'Charizard-Mega-X': 'x/6', 'Charizard-Mega-Y': 'y/6', 'Blastoise-Mega': 'y/9',
  'Garchomp-Mega-Z': 'za/445', 'Lucario-Mega-Z': 'za/448', 'Malamar-Mega': 'za/687', 'Floette-Mega': 'mega/670', 'Aegislash-Blade': 'regular/681', 'Gourgeist-Small': 'regular/711', 'Gourgeist-Large': 'regular/711', 'Gourgeist-Super': 'regular/711',
}
// Los Pokémon de la página (juego/imagenes.js) y los que no apoyan los pies (combates-campo.js).
const lee = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8')
const P = JSON.parse(lee('juego/imagenes.js').match(/window\.IMG=(\{.*\})/s)[1]).p
const FLOTAN = new Set([...lee('combates-campo.js').match(/FLOTAN = new Set\(([\s\S]*?)\.split/)[1].matchAll(/'([^']*)'/g)].flatMap((m) => m[1].trim().split(' ')))
// Dónde puede estar cada forma en la fuente. Si no está, no se inventa: se ve en 2D y queda en pendientes.
function caminos(n) {
  if (PROPIOS && (!VIEJOS.has(n) || process.argv.includes('--todos')) && existsSync(PROPIOS + '/' + ficha(n) + '.glb')) return ['propio/' + n]
  if (process.argv.includes('--switch') && P[n][1] < 1100) return [enSwitch(P[n][1])].filter(Boolean)
  if (SIN_MODELO.has(n)) return []
  if (FUENTES[n]) return [FUENTES[n]]
  const base = n.replace(/-(Mega|Alola|Hisui|Galar|Paldea|F|M|Bond|Eternal|Curly).*$/, ''), num = P[n][1] < 10000 ? P[n][1] : P[base]?.[1]
  if (n === 'Basculegion-F') return ['regular/902'] // el modelo de la fuente es la hembra
  if (/-Mega$/.test(n)) return base === n.slice(0, -5) ? ['mega/' + num] : []
  if (/-Mega/.test(n)) return []
  if (/-Alola$/.test(n)) return ['alolan/' + num]
  if (/-Hisui$/.test(n)) return ['hisuian/' + num]
  if (/-F$/.test(n)) return [`regular/${num}-F`]
  if (P[n][1] >= 10000) return []
  return [`regular/${num}`, `regular/${num}-M`]
}
// --personas: los mismos pasos para los entrenadores (entrenadores3d.mjs). Sin especie de la que copiar: se les bajan los brazos y se mueven con los gestos de escena3d.js.
const PERSONAS = process.argv.includes('--personas')
const PROPIOS = process.argv.find((x) => x.startsWith('--propios='))?.slice(10), ficha = (n) => n.toLowerCase().replace(/ /g, '-')
const pedidos = process.argv.slice(2).filter((x) => !x.startsWith('--')), SALIDA = process.argv.find((x) => x.startsWith('--salida='))?.slice(9)
for (const n of pedidos) if (n[0] === '@') { P[n] = ['', 1]; FUENTES[n] = 'switch/' + n.slice(1) } // @0846: mirar qué hay en un archivo de Switch
if (SALIDA) DESTINO = SALIDA.replace(/\/?$/, '/')
const LISTA = pedidos.length ? pedidos : Object.keys(P)

// Cada juego llama a los huesos de una forma. Aquí se les da un nombre común para que todos usen los mismos gestos.
const lado = (l, r) => (x) => [[x + 'I', new RegExp('^(' + l + ')$', 'i')], [x + 'D', new RegExp('^(' + r + ')$', 'i')]]
const dos = (x, re) => lado(re.replaceAll('#', 'l').replaceAll('@', 'left'), re.replaceAll('#', 'r').replaceAll('@', 'right'))(x)
const PAPELES = [
  ['pelvis', /^(waista?|hips?|hipn|pelvis)$/i], ['torso', /^(spinea?(_?0?1)?|body_armature|DEF-spine\.002)$/i], ['pecho', /^(spine_?0?2|DEF-spine\.003)$/i], ['cabeza', /^(headn?(_?0?1)?|head_armature|DEF-spine\.004)$/i],
  ...dos('brazo', '#arm[aj1]?|#_upper_?arm|@_arm_01|arm[._]#|DEF-upper_arm\\.#'), ...dos('antebrazo', '#forearm1?|#_forearm|@_arm_02|#armsub|arm[._]#[._]001|DEF-forearm\\.#'),
  ...dos('muslo', '#_?thigh|@_leg_01|DEF-thigh\\.#'), ...dos('ala', '#_?wing1?|@_(root_)?wing(_a)?(_01)?'),
  ['cola1', /^(tail(_a)?_?0?1|tail|tail_armature)$/i], ['cola2', /^tail(_a)?_?0?2$/i], ['cola3', /^tail(_a)?_?0?3$/i], ['mandibula', /^(jaw|jawn|lower_?jaw1?|jaw_01)$/i],
]

const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o }
// Cuaterniones [x,y,z,w]: gira un hueso alrededor de su sitio con ejes del modelo, no con los suyos.
const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]
const eje = (i, g) => { const q = [0, 0, 0, Math.cos(g / 2)]; q[i] = Math.sin(g / 2); return q }
function giraEnMundo(n, [x, y, z]) {
  const P = n.getParentNode()?.getWorldRotation() || [0, 0, 0, 1], inv = [-P[0], -P[1], -P[2], P[3]]
  const giro = qm(qm(eje(0, x), eje(1, y)), eje(2, z))
  n.setRotation(qm(qm(qm(inv, giro), P), n.getRotation()))
}

// Las serpientes vienen tiesas como un palo: se enrosca el cuerpo sobre un camino que va por el suelo haciendo eses y levanta la cabeza.
function enrosca(piezas, k, lo, cx, cz) {
  const N = 200, S01 = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q) }, grosor = new Array(N + 1).fill(0)
  const cada = (fn) => { for (const g of piezas.values()) for (let i = 0; i < g.pos.length; i += 3) fn(g, i, [(g.pos[i] - cx) * k, (g.pos[i + 1] - lo[1]) * k, (g.pos[i + 2] - cz) * k]) }
  cada((g, i, v) => { const b = Math.max(0, Math.min(N, Math.round(v[1] * N))); grosor[b] = Math.max(grosor[b], v[2]) }); for (let p = 0; p < 6; p++) for (let i = 1; i < N; i++) grosor[i] = Math.max(grosor[i] * 0.98, (grosor[i - 1] + grosor[i + 1]) / 2)
  const pitch = (s) => 1.5 * S01(0.5, 0.68, s) - 0.35 * S01(0.86, 0.97, s), yaw = (s) => 2.15 * Math.sin((s - 0.6) * 15) * (1 - S01(0.4, 0.62, s)), C = [[0, 0, 0]]
  for (let i = 1; i <= N; i++) { const s = i / N, a = pitch(s), y = yaw(s), p = C[i - 1]; C.push([p[0] + (Math.cos(a) * Math.sin(y)) / N, p[1] + Math.sin(a) / N, p[2] + (Math.cos(a) * Math.cos(y)) / N]) }
  const med = C.slice(0, 120).reduce((a, c) => [a[0] + c[0] / 120, a[1] + c[2] / 120], [0, 0]), en = (s) => { const q = Math.max(0, Math.min(1, s)) * N, i = Math.min(N - 1, Math.floor(q)), f = q - i, a = pitch(s), y = yaw(s), c = [0, 1, 2].map((e) => C[i][e] * (1 - f) + C[i + 1][e] * f); c[0] -= med[0]; c[2] -= med[1]; c[1] += grosor[i] * Math.cos(a) * 0.95; return { c, t: [Math.cos(a) * Math.sin(y), Math.sin(a), Math.cos(a) * Math.cos(y)], n: [Math.sin(a) * Math.sin(y), -Math.cos(a), Math.sin(a) * Math.cos(y)], r: [Math.cos(y), 0, -Math.sin(y)] } }
  const largo = []
  cada((g, i, v) => { const f = en(v[1]), m = [g.nor[i], g.nor[i + 1], g.nor[i + 2]]; largo.push([g, i / 3, v[1]]); for (let e = 0; e < 3; e++) { g.pos[i + e] = f.c[e] + f.r[e] * v[0] + f.n[e] * v[2]; g.nor[i + e] = f.r[e] * m[0] + f.t[e] * m[1] + f.n[e] * m[2] } })
  return { largo, en }
}
// Orejas, puntas de cola, crines, cintas, capas…: se guardan aparte para que se muevan solos con la inercia.
const SUELTO = /ear|feeler|hair|tail|wing|cape|cloak|crotch|_ex\d*$|ribbon|leaf|fur|mane|whisker|tongue/i, NUNCA = /end|eff|eye|mesh|skin|close|hold|socket|forearm|ik|jaw|_head|upperarm/i
// Esqueleto para quien no trae ninguno. Devuelve los huesos [papel, padre, sitio] y una función que reparte cada punto entre ellos.
function inventa(f, lo, hi) {
  const cuatro = f.cuatro ?? (!f.suelto && hi[2] - lo[2] > 1.05 * (hi[0] - lo[0]) && hi[2] - lo[2] > 0.8 * (hi[1] - lo[1])), H = hi[1], L = hi[2] - lo[2], h = [['raiz', 0, [0, 0, 0]]], pon = (n, p, s) => h.push([n, p, s]) - 1
  const pelvis = pon('pelvis', 0, cuatro ? [0, H * 0.45, lo[2] + L * 0.3] : [0, H * 0.25, f.eje || 0]), torso = pon('torso', pelvis, cuatro ? [0, H * 0.45, 0] : [0, H * 0.4, f.eje || 0]), zc = hi[2] - L * 0.3, yc = H * (f.cuello || 0.68), cabeza = pon('cabeza', torso, cuatro ? [0, H * 0.55, zc] : [0, yc, f.eje || 0])
  const zt = f.atras ?? lo[2] + L * 0.24, cola = cuatro || f.atras != null ? pon('cola1', pelvis, [0, H * 0.5, zt]) : 0, patas = cuatro && f.patas !== false ? ['brazoI', 'brazoD', 'musloI', 'musloD'].map((n, i) => pon(n, i < 2 ? torso : pelvis, [i % 2 ? -0.1 * L : 0.1 * L, H * 0.4, i < 2 ? hi[2] - L * 0.36 : lo[2] + L * 0.36])) : []
  const m = []; for (const [i, s] of [['I', 1], ['D', -1]]) for (const que of ['brazo', 'ala']) { const b = f[que + i] || f[que]; if (!b) continue; const [x, y0, y1] = b, fin = Math.max(Math.abs(s > 0 ? hi[0] : lo[0]), x + 0.1), y = (y0 + y1) / 2, a = pon(que + i, torso, [s * x, y, 0]), c = que === 'brazo' ? pon('antebrazo' + i, a, [s * (x + (fin - x) * 0.45), y, 0]) : 0; m.push({ s, x, y0, y1, fin, a, c, que, giro: b[3], z: [0, 0] }) }
  return { h, m, cuatro, reparte(v) {
    const w = new Map(), mas = (i, k) => k > 0.004 && w.set(i, (w.get(i) || 0) + k); let q = 1
    for (const b of m) { const d = v[0] * b.s, k = S(b.x - 0.05, b.x + 0.05, d) * S(b.y0 - 0.05, b.y0 + 0.02, v[1]) * (1 - S(b.y1 - 0.02, b.y1 + 0.05, v[1])); if (k <= 0) continue; const e = b.c ? S(-0.06, 0.06, d - b.x - (b.fin - b.x) * 0.45) : 0; mas(b.a, k * (1 - e)); if (b.c) mas(b.c, k * e); q -= k }
    if (cuatro) {
      const c = q * S(zc - L * 0.06, zc + L * 0.06, v[2]) * S(H * 0.22, H * 0.4, v[1]); mas(cabeza, c); q -= c
      const t = q * (1 - S(zt - L * 0.05, zt + L * 0.05, v[2])) * S(H * 0.3, H * 0.45, v[1]); mas(cola, t); q -= t
      const p = patas.length ? q * (1 - S(H * 0.2, H * 0.42, v[1])) : 0, del = S(-0.05 * L, 0.05 * L, v[2]), iz = S(-0.03 * L, 0.03 * L, v[0]); [[iz, del], [1 - iz, del], [iz, 1 - del], [1 - iz, 1 - del]].forEach(([a, b], i) => p && mas(patas[i], p * a * b)); q -= p
      const o = S(lo[2] + L * 0.3, lo[2] + L * 0.6, v[2]); mas(torso, q * o); mas(pelvis, q * (1 - o))
    } else { if (cola) { const t = q * (1 - S(zt - 0.05, zt + 0.05, v[2])); mas(cola, t); q -= t } const c = q * S(yc - 0.09 * H, yc + 0.06 * H, v[1]), o = (q - c) * S(H * 0.22, H * 0.48, v[1]); mas(cabeza, c); mas(torso, o); mas(pelvis, q - c - o) }
    return [...w].sort((a, b) => b[1] - a[1]).slice(0, 4)
  } }
}

await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco.createDecoderModule(), 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder,
})
mkdirSync(DESTINO, { recursive: true })
const indice = {}
// Se añade a lo que ya hubiera: así se puede preparar uno suelto sin rehacer los demás.
const previo = DESTINO + 'modelos.json'
if (existsSync(previo) && pedidos.length) Object.assign(indice, JSON.parse(readFileSync(previo)))
const pendientes = [], CACHE = process.argv.find((x) => x.startsWith('--cache='))?.slice(8)
if (CACHE) mkdirSync(CACHE, { recursive: true })
const baja = async (c) => { if (c.startsWith('propio/')) return new Uint8Array(readFileSync(PROPIOS + '/' + ficha(c.slice(7)) + '.glb')); if (c.startsWith('video/')) { const v = new URL('video/fuentes/' + c.slice(6) + '.glb', import.meta.url); return existsSync(v) ? new Uint8Array(readFileSync(v)) : null } const f = CACHE && CACHE + '/' + c.replace('/', '_') + '.glb'; if (f && existsSync(f)) return new Uint8Array(readFileSync(f)); const r = await fetch(c.startsWith('switch/') ? FUENTE_SWITCH + c.slice(7) + '/regular.glb' : FUENTE + c + '.glb').catch(() => null); if (!r?.ok) return null; const b = new Uint8Array(await r.arrayBuffer()); if (f) writeFileSync(f, b); return b }
// Los juegos pintan los ojos con capas que aquí no llegan: se dibujan mirando el dibujo oficial. Lienzo de 0 a 100, repetido.
const elipse = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`, brillo = (x, y, r) => elipse(x, y, r, r * 1.2, '#fff')
const vivo = (blanco, iris, x = 50, y = 50, a = 24, b = 32) => [blanco, elipse(x, y, a, b, iris) + elipse(x, y, a * 0.5, b * 0.56, '#120d12') + brillo(x - a * 0.4, y - b * 0.42, a * 0.24)]
const OJOS = {
  Meowstic: vivo('#ffffff', '#3fae6a', 50, 50, 24, 34), Grafaiai: vivo('#8fe3c4', '#3f9a86', 50, 50, 12, 16), Appletun: vivo('#f3dc6a', '#2a2018', 50, 50, 16, 22), 'Kommo-o': vivo('#fff4e0', '#c8322a', 50, 50, 20, 28), Tinkaton: vivo('#ffffff', '#5a4a6a', 50, 50, 24, 34),
  'Slowbro-Galar': vivo('#ffffff', '#6a4a9a', 50, 50, 10, 16), 'Raichu-Alola': vivo('#ffffff', '#3f9ad8', 50, 50, 26, 36), 'Persian-Alola': vivo('#f5e58a', '#5a6fa8', 50, 50, 14, 26), 'Tauros-Paldea-Aqua': vivo('#ffffff', '#3a7fd0', 50, 50, 15, 24), 'Tauros-Paldea-Blaze': vivo('#ffffff', '#d8402c', 50, 50, 15, 24), 'Tauros-Paldea-Combat': vivo('#ffffff', '#7a6a5a', 50, 50, 15, 24),
  Tauros: vivo('#ffffff', '#5a4a48', 50, 50, 15, 24), Torterra: vivo('#ffffff', '#b8402a', 50, 50, 16, 26), Bastiodon: vivo('#fff3d6', '#c23a2c', 50, 50, 17, 26), Luxray: vivo('#ffd84a', '#d43a2a', 50, 50, 17, 27), Mamoswine: vivo('#ffffff', '#4a5a78', 50, 50, 16, 25),
  Rhyperior: vivo('#ffffff', '#c8372c', 50, 50, 16, 25), Volcarona: vivo('#58c8ea', '#2a7fb8', 50, 50, 24, 34), Whimsicott: vivo('#f6922c', '#d9641a', 50, 50, 34, 42), Torkoal: ['#1b1418', brillo(38, 34, 9)], Arboliva: vivo('#ffffff', '#6f8f2a', 50, 50, 20, 32), Cinderace: vivo('#ffffff', '#d8402c', 50, 50, 20, 34), Indeedee: vivo('#ffffff', '#6d4034', 50, 54, 28, 38),
  Palafin: vivo('#ffffff', '#2f6fb0', 50, 50, 26, 36), Hydrapple: ['#f7e27c', ''], Crabominable: ['#ffffff', elipse(50, 50, 16, 22, '#17202a')], Ditto: ['#17131a', ''], Regice: ['#f2c21e', ''], Registeel: ['#e0383c', ''],
  'Indeedee-F': ['#ffffff', elipse(50, 52, 33, 46, '#8a5a48') + elipse(50, 56, 27, 36, '#6d4034') + elipse(50, 52, 14, 24, '#1a0f10') + brillo(38, 32, 8)],
  Hatterene: ['#1a1320', brillo(36, 34, 11) + elipse(62, 66, 8, 9, '#6a5f86')], Beartic: vivo('#ffffff', '#4a4f5c', 50, 50, 17, 24), Conkeldurr: vivo('#ffffff', '#2c2018', 50, 50, 14, 20),
  Ceruledge: ['#f6efff', elipse(50, 50, 20, 30, '#c46ae0') + elipse(50, 50, 9, 15, '#2a1440')], Forretress: ['#17131a', elipse(50, 50, 33, 33, '#ffffff') + elipse(50, 50, 23, 23, '#17131a') + elipse(50, 50, 10, 10, '#ffffff')],
  Hydreigon: vivo('#1c1418', '#e0406a', 50, 50, 30, 38), Infernape: vivo('#ffffff', '#3f86d8', 50, 50, 18, 27),
  Grimmsnarl: ['#f4efe2', elipse(50, 50, 19, 24, '#c22638') + elipse(50, 50, 8, 13, '#1a0a12')],
  Scovillain: ['#241a16', elipse(50, 52, 27, 34, '#5b3a22') + elipse(50, 52, 15, 20, '#120b08') + brillo(39, 36, 6)],
  Dondozo: ['#eef3f8', elipse(50, 50, 25, 30, '#2a3550') + elipse(50, 50, 15, 19, '#e8eef6') + elipse(50, 50, 9, 12, '#141a2c')],
  Espathra: ['#7ff2f4', elipse(50, 50, 34, 34, '#2fb9e0') + elipse(50, 50, 24, 24, '#bdfcff') + elipse(50, 50, 10, 10, '#2f8fd0')],
  Squawkabilly: ['#ffffff', elipse(48, 52, 12, 25, '#17151a') + brillo(45, 40, 4)],
  Orthworm: ['#5fb0dc', elipse(24, 25, 5, 9, '#101820') + elipse(24, 75, 5, 9, '#101820')], Glimmora: ['#fff23c', ''],
  Armarouge: ['#ffd927', elipse(52, 57, 9, 12, '#d9480f')], Bellibolt: ['#0fa588', elipse(24, 20, 4, 7, '#f2d21c')],
}
const ojo = (n) => { const [f, d] = OJOS[n.startsWith('Squawk') ? 'Squawkabilly' : n] || ['#fff', '']; return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 100 100"><rect width="100" height="100" fill="${f}"/>${d}</svg>`)).png().toBuffer() }
// Misma forma con otro color: cada color de la textura se cambia por el suyo. [de, a] en hexadecimal; lo que no se parece a ninguno se queda igual.
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
async function matiza(im, pares) {
  const { data: d, info } = await sharp(im).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), L = pares.map(([a, b]) => [hex(a), hex(b)])
  for (let i = 0; i < d.length; i += 4) { let s = 0; const m = [0, 0, 0]; for (const [a, b] of L) { const q = Math.exp(-((d[i] - a[0]) ** 2 + (d[i + 1] - a[1]) ** 2 + (d[i + 2] - a[2]) ** 2) / 900); s += q; for (let e = 0; e < 3; e++) m[e] += (b[e] - a[e]) * q } if (s > 0.02) { const f = Math.min(1, s * 1.4) / s; for (let e = 0; e < 3; e++) d[i + e] = Math.max(0, Math.min(255, d[i + e] + m[e] * f)) } }
  return new Uint8Array(await sharp(d, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer())
}
// Pinta la textura según el sitio del cuerpo donde cae cada punto: color(x, y, z, normal) devuelve [r, g, b, fuerza]. Solo toca los grises claros.
async function pinta(im, g, norma, color) {
  const { data: d, info: { width: w, height: h } } = await sharp(im).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), o = Buffer.from(d), vale = (i) => { const a = Math.max(d[i], d[i + 1], d[i + 2]), b = Math.min(d[i], d[i + 1], d[i + 2]); return a > 105 && a - b < 26 }
  for (let t = 0; t < g.ind.length; t += 3) {
    const v = [0, 1, 2].map((k) => g.ind[t + k]), U = v.map((i) => [g.uv[i * 2] * w, g.uv[i * 2 + 1] * h]), P = v.map((i) => norma(g.pos.slice(i * 3, i * 3 + 3))), N = v.map((i) => g.nor.slice(i * 3, i * 3 + 3)), ar = (U[1][0] - U[0][0]) * (U[2][1] - U[0][1]) - (U[2][0] - U[0][0]) * (U[1][1] - U[0][1]); if (Math.abs(ar) < 1e-6) continue
    const mn = [0, 1].map((e) => Math.floor(Math.min(...U.map((u) => u[e]))) - 1), mx = [0, 1].map((e) => Math.ceil(Math.max(...U.map((u) => u[e]))) + 1); if (mx[0] - mn[0] > w || mx[1] - mn[1] > h) continue
    for (let y = mn[1]; y <= mx[1]; y++) for (let x = mn[0]; x <= mx[0]; x++) {
      const a = ((U[1][0] - x) * (U[2][1] - y) - (U[2][0] - x) * (U[1][1] - y)) / ar, b = ((U[2][0] - x) * (U[0][1] - y) - (U[0][0] - x) * (U[2][1] - y)) / ar, c = 1 - a - b, m = 1.5 / Math.sqrt(Math.abs(ar)); if (a < -m || b < -m || c < -m) continue
      const i = ((((y % h) + h) % h) * w + (((x % w) + w) % w)) * 4; if (!vale(i)) continue
      const M = (l) => [0, 1, 2].map((e) => l[0][e] * a + l[1][e] * b + l[2][e] * c), q = color(...M(P), M(N)); for (let e = 0; e < 3; e++) o[i + e] = d[i + e] * (1 - q[3]) + ((d[i + e] * q[e]) / 236) * q[3]
    }
  }
  return new Uint8Array(await sharp(o, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer())
}
// Squawkabilly: pecho, cara y puntas de las alas blancos; el resto, del color de cada plumaje.
const LORO = (c) => ({ pinta: (x, y, z, n) => { const X = Math.abs(x), pecho = S(-0.05, 0.12, z) * S(0.05, 0.45, n[2]) * (1 - S(0.15, 0.21, X)) * (1 - S(0.62, 0.7, y)), cara = S(0.6, 0.66, y) * S(0.19, 0.25, z), punta = S(0.36, 0.42, X); return [...c, 1 - Math.max(pecho, cara, punta)] } })
const elige = (l, ruta) => (ruta.startsWith('switch/') ? l[0] : l.find((a) => /battlewait01|ba10_wait/i.test(a.getName())) || l.find((a) => /defaultwait01/i.test(a.getName())))
// Coloca los huesos como están en el segundo s de su animación.
const mueve = (canales, s) => { for (const c of canales) { const m = c.getSampler(), T = m.getInput().getArray(), O = m.getOutput(), cub = m.getInterpolation() === 'CUBICSPLINE', el = (i) => O.getElement(cub ? i * 3 + 1 : i, []); let i = 0; while (i < T.length - 2 && T[i + 1] <= s) i++; const a = el(Math.min(i, T.length - 1)); let v = a; if (T.length > 1 && s > T[i] && m.getInterpolation() !== 'STEP') { const b = el(i + 1), k = Math.min(1, (s - T[i]) / (T[i + 1] - T[i])), sg = c.getTargetPath() === 'rotation' && a.reduce((x, y, e) => x + y * b[e], 0) < 0 ? -1 : 1; v = a.map((x, e) => x + (b[e] * sg - x) * k); if (c.getTargetPath() === 'rotation') { const l = Math.hypot(...v); v = v.map((x) => x / l) } } const q = c.getTargetPath(); c.getTargetNode()['set' + q[0].toUpperCase() + q.slice(1)](v) } }
// Vivillon: la fuente lo trae con el dibujo blanco. Aquí se pinta con el floral, que es el oficial: alas rosas, franja magenta junto al borde negro y cuadros azules, blancos y magentas.
const CUADROS = [[50, 160, 1], [110, 188, 0], [87, 228, 1], [133, 243, 0], [99, 305, 1], [97, 130, 2], [215, 295, 1], [153, 322, 0], [180, 362, 1], [132, 377, 0], [167, 440, 2], [167, 263, 2]].flatMap(([x, y, c]) => [[x, y, c], [512 - x, y, c]]), TINTAS = [[86, 200, 236], [255, 255, 255], [190, 18, 96]]
async function floral(im) {
  const { data: d, info: { width: w, height: h } } = await sharp(im).resize(512, 512, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true }), luz = (i) => (d[i * 3] + d[i * 3 + 1] + d[i * 3 + 2]) / 3
  const negro = Buffer.from(Uint8Array.from({ length: w * h }, (_, i) => (luz(i) < 100 ? 255 : 0))), cerca = await sharp(negro, { raw: { width: w, height: h, channels: 1 } }).blur(17).toColourspace('b-w').raw().toBuffer(), o = Buffer.alloc(w * h * 3)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, l = luz(i), c = CUADROS.find(([a, b]) => Math.hypot(a - x, b - y) < 22), k = Math.max(0, Math.min(1, (cerca[i] - 62) / 14)), ala = [250 - 58 * k, 142 - 122 * k, 188 - 92 * k]; const p = l < 100 ? [30, 22, 28] : l < 218 && c ? TINTAS[c[2]] : l < 218 ? [206, 40, 112] : ala; for (let e = 0; e < 3; e++) o[i * 3 + e] = p[e] }
  return new Uint8Array(await sharp(o, { raw: { width: w, height: h, channels: 3 } }).png().toBuffer())
}
async function uno(nombre) {
  if (PERSONAS) P[nombre] ||= [nombre, 0]
  P['Palafin-Hero'] ??= ['palafin-hero', 10256] // solo existe en combate: no tiene ficha en juego/imagenes.js
  if (!P[nombre]) return console.log(nombre, 'no está en juego/imagenes.js')
  const propio = caminos(nombre)[0]?.startsWith('propio/'), f = { ...(propio ? RETOQUES_PROPIOS : RETOQUES)[nombre], ...(PERSONAS ? { sinClip: true, sinEspera: true, quita: /_lod\d/, ...PERSONA_RETOQUES[nombre] } : {}) }; if (typeof f.quita === 'string') f.quita = new RegExp(f.quita + '|_lod\\d'); if (process.env.TAL || (propio ? QUIETOS : ORIGEN).has(nombre)) f.sinClip = true // TAL=1: tal como viene, sin tomar postura de otro. Para comparar.
  let bruto = null, archivoFuente = ''
  for (const c of caminos(nombre)) { bruto = await baja(c); if (bruto) { archivoFuente = c; break } }
  if (!bruto) { pendientes.push(nombre); return }
  const origen = archivoFuente; if (f.color) Object.assign(f, LORO(f.color))
  if (archivoFuente.startsWith('switch/')) (f.gira ||= [Math.PI / 2, 0, 0], (f.ojos ??= !f.injertado), (f.quita ||= /_lod\d/))
  let doc = await io.readBinary(bruto), injerto = 0
  if (f.renombra) for (const n of doc.getRoot().listNodes()) if (n.getMesh() && f.renombra[0].test(n.getName())) for (const p of n.getMesh().listPrimitives()) p.setMaterial(p.getMaterial().clone().setName(f.renombra[1]))
  await doc.transform(normals({ overwrite: false }), weld())
  const autor = doc.getRoot().getAsset().extras?.author || '', especie = f.donante || (P[nombre][1] < 10000 ? P[nombre][1] : P[nombre.replace(/-(Mega|Alola|Hisui|Galar|Paldea|Dusk|Midnight|Small|Large|Super|Blade|F|M).*$/, '')]?.[1])
  // Sin huesos: se le injertan los de su especie.
  if (!f.sinClip && !archivoFuente.startsWith('switch/') && (f.injerta || !doc.getRoot().listSkins().length)) {
    const b = typeof especie === 'number' && enSwitch(especie) && (await baja(enSwitch(especie)))
    if (b) { const dd = await io.readBinary(b), g = f.gira || [0, 0, 0]; injerto = injerta(doc, dd, eje(0, Math.PI / 2), qm(qm(eje(0, g[0]), eje(1, g[1])), eje(2, g[2])), f.quita, f.rigida); if (injerto < (f.injerta || 0.07)) { doc = dd; bruto = b; archivoFuente = enSwitch(especie); f.gira = [Math.PI / 2, 0, 0]; f.quita = null; f.injertado = true } else console.log(nombre, 'no encaja', injerto.toFixed(3)) }
  }
  const raiz = doc.getRoot()
  // El esqueleto viene tumbado y en pulgadas, y la malla no: se endereza y se vuelven a unir.
  if (f.pulgadas) { const g = doc.createNode('pulgadas').setRotation(eje(0, -Math.PI / 2)).setScale([2.54, 2.54, 2.54]), e = raiz.listScenes()[0], J = new Set(raiz.listSkins().flatMap((k) => k.listJoints())), tiene = (n) => J.has(n) || n.listChildren().some(tiene); for (const n of e.listChildren()) if (tiene(n)) g.addChild(n); e.addChild(g); for (const k of raiz.listSkins()) k.setInverseBindMatrices(doc.createAccessor().setType('MAT4').setArray(new Float32Array(k.listJoints().flatMap((n) => { const m = n.getWorldMatrix(), s = [0, 1, 2].map((q) => m[q * 4] ** 2 + m[q * 4 + 1] ** 2 + m[q * 4 + 2] ** 2), o = new Array(16).fill(0); for (let r = 0; r < 3; r++) { for (let q = 0; q < 3; q++) o[q * 4 + r] = m[r * 4 + q] / s[r]; o[12 + r] = -(m[r * 4] * m[12] + m[r * 4 + 1] * m[13] + m[r * 4 + 2] * m[14]) / s[r] } o[15] = 1; return o })))) }
  if (PERSONAS && !f.pulgadas) { /* los de 3ds Max vienen tumbados: se ponen de pie antes de nada */ const c = raiz.listNodes().find((n) => /^(tr\d+_)?head$/i.test(n.getName())), w = c?.getWorldTranslation(); if (w && Math.abs(w[2]) > Math.abs(w[1]) * 2) { const g = doc.createNode('pie').setRotation(eje(0, -Math.PI / 2)), e = raiz.listScenes()[0]; for (const n of e.listChildren()) g.addChild(n); e.addChild(g) } }
  if (f.pega || f.guia) {
    const H = new Map(raiz.listNodes().map((n) => [n.getName(), n])), rel = (n, p) => { const w = n.getParentNode()?.getWorldMatrix() || ID, d = [0, 1, 2].map((e) => p[e] - w[12 + e]), s = [0, 1, 2].map((c) => w[c * 4] ** 2 + w[c * 4 + 1] ** 2 + w[c * 4 + 2] ** 2); n.setTranslation([0, 1, 2].map((c) => (w[c * 4] * d[0] + w[c * 4 + 1] * d[1] + w[c * 4 + 2] * d[2]) / s[c])) }
    const engancha = (l) => { for (const [de, a, sep, giro] of l || []) { const n = H.get(de), p = H.get(a); if (!n || !p) { console.log(nombre, 'sin hueso', de, a); continue } const q = n.getWorldRotation(), w = p.getWorldRotation(), sitio = p.getWorldTranslation(); p.addChild(n); n.setRotation(qm([-w[0], -w[1], -w[2], w[3]], q)); rel(n, sitio.map((x, e) => x + sep[e])); if (giro) giraEnMundo(n, giro) } }; engancha(f.pega)
    for (const [pre, camino, recta] of f.guia || []) {
      const L = []; for (let i = 1; H.has(pre + '_' + String(i).padStart(2, '0')); i++) L.push(H.get(pre + '_' + String(i).padStart(2, '0'))); const S0 = L.map((n) => n.getWorldTranslation()), Q0 = L.at(-1).getWorldRotation(); let s = 0; rel(L[0], camino(0, 0))
      for (let i = 0; i < L.length - 1; i++) { const largo = Math.hypot(...S0[i + 1].map((x, e) => x - S0[i][e])), a = L[i].getWorldTranslation(), b = L[i + 1].getWorldTranslation(), v = b.map((x, e) => x - a[e]), va = camino((s += largo), i + 1), w = va.map((x, e) => x - a[e]), lv = Math.hypot(...v), lw = Math.hypot(...w), c = [v[1] * w[2] - v[2] * w[1], v[2] * w[0] - v[0] * w[2], v[0] * w[1] - v[1] * w[0]].map((x) => x / lv / lw), q = [...c, 1 + (v[0] * w[0] + v[1] * w[1] + v[2] * w[2]) / lv / lw], l = Math.hypot(...q), P = L[i].getParentNode().getWorldRotation(); L[i].setRotation(qm(qm(qm([-P[0], -P[1], -P[2], P[3]], q.map((x) => x / l)), P), L[i].getRotation())); rel(L[i + 1], va) }
      if (recta) { const n = L.at(-1), P = n.getParentNode().getWorldRotation(); n.setRotation(qm([-P[0], -P[1], -P[2], P[3]], Q0)); giraEnMundo(n, recta) } // la última pieza no se queda torcida: conserva su giro
    }
    engancha(f.remata)
  }
  // La animación de espera del propio juego, si la trae: da la postura de verdad y el movimiento.
  const clips = raiz.listAnimations(); let clip = f.sinClip ? null : elige(clips, archivoFuente), canales = (clip?.listChannels() || []).filter((c) => c.getTargetNode() && ['translation', 'rotation', 'scale'].includes(c.getTargetPath())), dura = Math.max(0, ...canales.map((c) => c.getSampler().getInput().getMax([])[0])), don = null
  // «encima»: giros de más sobre su propio movimiento, para levantar a los que vienen tiesos sin perderlo.
  const de0 = f.encima ? raiz.listNodes().filter((n) => f.encima[n.getName()]).map((n) => [n, n.getRotation()]) : []
  const ponEn = (s) => { for (const [n, q] of de0) n.setRotation(q); mueve(canales, s); don?.aplica(); for (const [n] of de0) giraEnMundo(n, f.encima[n.getName()]) }
  if (clip) ponEn(0)
  // Papeles de los huesos: gana el primero que aparece desde la raíz.
  const articula = [...new Set(raiz.listSkins().flatMap((k) => k.listJoints()))]
  // Algunos programas añaden un número al final de cada hueso, a veces dos: LArm_037_51.
  let colas = 0; for (const x of [/_\d+$/, /_\d+_\d+$/]) if (articula.filter((n) => x.test(n.getName())).length > articula.length * 0.85) colas++
  const limpio = (n) => { const x = n.getName().replace(/^\d+ /, '').replace(/^ValveBiped\.Bip01_|^bip_|^tr(?=[a-z]+_)/, ''); return x.replace([/$^/, /_\d+$/, /_\d+_\d+$/][colas], '') }
  // Tieso o con una postura inventada: toma la del modelo de Switch de su especie.
  const papel = new Map(), nodos = raiz.listNodes()
  if (!clip && !f.sinClip && raiz.listSkins().length) {
    const num = especie, ruta = typeof num === 'string' ? num : num && enSwitch(num), b = ruta && (await baja(ruta))
    if (b) { const g = f.gira || [0, 0, 0], dd = await io.readBinary(b), X = traspasa(articula, (n) => (f.rigida && /^Tail\d+$/.test(limpio(n)) ? 'suelto' : f.nombres?.(limpio(n)) || (propio && (PARPADO.test(limpio(n)) || f.suelta?.test(limpio(n))) ? 'nada_' : '') + limpio(n)), dd, elige(dd.getRoot().listAnimations(), ruta), ruta.startsWith('switch/') ? eje(0, Math.PI / 2) : [0, 0, 0, 1], qm(qm(eje(0, g[0]), eje(1, g[1])), eje(2, g[2]))); if (process.env.VER) console.log(nombre, 'pares', X.pares, 'de', articula.length, X.canales.length); if (X.pares >= 6 && (X.pares > articula.length * 0.2 || X.pares >= 11)) { don = X; canales = X.canales; dura = Math.max(...canales.map((c) => c.getSampler().getInput().getMax([])[0])); clip = {}; for (const n of nodos) { const q = f.pose?.[limpio(n)]; if (q && !X.tiene(n)) giraEnMundo(n, q) } ponEn(0) } }
  }
  const recorre = (n) => {
    const l = limpio(n)
    const p = PAPELES.find(([x, re]) => ![...papel.values()].includes(x) && re.test(l))
    if (p) papel.set(n, p[0])
    n.listChildren().forEach(recorre)
  }
  raiz.listScenes()[0].listChildren().forEach(recorre)
  // Machamp tiene cuatro brazos; en otros el segundo tramo se llama LArm2.
  for (const l of ['I', 'D']) if (![...papel.values()].includes('antebrazo' + l)) { const n = nodos.find((x) => !papel.has(x) && (l === 'I' ? /^LArm2$/i : /^RArm2$/i).test(limpio(x))); if (n) papel.set(n, 'antebrazo' + l) }
  // Brazos en T: si salen casi horizontales y no son alas, se bajan hasta unos 60 grados.
  if (!clip && !f.pose?.brazoI && !f.deja && !ALA_BRAZO.has(nombre)) {
    const de = (p) => [...papel].find((x) => x[1] === p)?.[0]
    const punta = (n) => { let m = null, d = 0; const p = n.getWorldTranslation(), v = (x) => { const q = x.getWorldTranslation(), e = Math.hypot(...q.map((c, i) => c - p[i])); if (e > d) { d = e; m = x } x.listChildren().forEach(v) }; n.listChildren().forEach(v); return m }
    for (const l of ['I', 'D']) {
      const b = de('brazo' + l), a = de('antebrazo' + l) || (b && punta(b)); if (!a || !b) continue
      const p = b.getWorldTranslation(), q = a.getWorldTranslation(), d = q.map((v, i) => v - p[i]), h = Math.hypot(d[0], d[2]) || 1e-9, sube = Math.atan2(d[1], h)
      if (Math.abs(d[0]) < Math.abs(d[2]) || sube < -0.6) continue
      f.pose = { ...f.pose, ['brazo' + l]: [0.1, 0, Math.sign(d[0]) * -(sube + 1.0)], ['antebrazo' + l]: [-0.35, 0, 0] }
    }
  }
  // Baja los brazos de los que vienen en T, girando el hueso en el espacio del modelo.
  if (!clip) for (const n of raiz.listNodes()) { const g = f.pose?.[papel.get(n)] || f.pose?.[limpio(n)] || f.pose?.[n.getName()]; if (g) giraEnMundo(n, g) }

  // Se congela la postura en los vértices y cada hueso secundario pasa su peso al hueso con papel más cercano.
  // Quedan unos 14 huesos sin giro propio en vez de 40-160: pesa menos y todos responden igual a los mismos gestos.
  const quitada = (n, m) => [n.getName(), m.getName()].some((x) => f.quita?.test(x) || (propio && SOBRA.test(x)))
  if (papel.size) {
    const peso = new Map(); let total = 0
    for (const n of nodos) { const m = n.getMesh(), J = n.getSkin()?.listJoints(); if (!m || !J || quitada(n, m)) continue; for (const p of m.listPrimitives()) { const JO = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'); if (!JO) continue; for (let i = 0; i < JO.getCount(); i++) { const j = JO.getElement(i, []); W.getElement(i, []).forEach((w, k) => peso.set(J[j[k]], (peso.get(J[j[k]]) || 0) + w)); total++ } } }
    const vale = (n) => n && !papel.has(n) && (f.mueven ? f.mueven.test(limpio(n)) : SUELTO.test(limpio(n)) && !NUNCA.test(limpio(n))), carga = (n) => (peso.get(n) || 0) + n.listChildren().filter((x) => !papel.has(x)).reduce((a, x) => a + carga(x), 0), lista = []
    for (const n of nodos) { if (!vale(n)) continue; let g = 0; for (let x = n.getParentNode(); vale(x); x = x.getParentNode()) g++; if (g === 0 || g === 2) lista.push([n, carga(n) / total]) }
    lista.filter((x) => x[1] > 0.018).sort((a, b) => b[1] - a[1]).slice(0, 9).forEach(([n], i) => papel.set(n, 'm' + (i + 1)))
  }
  // Con animación se conservan también los huesos que de verdad se mueven por su cuenta. Los demás van con el suyo más cercano.
  const PASOS = clip ? Math.max(8, Math.min(40, Math.round(dura * 10))) : 0, foto = () => new Map(nodos.map((n) => [n, n.getWorldMatrix()])), cine = []
  if (clip) {
    for (let i = 0; i <= PASOS; i++) { ponEn((dura * i) / PASOS); cine.push(foto()) } ponEn(0)
    const usa = new Set(); for (const n of nodos) { const m = n.getMesh(), J = n.getSkin()?.listJoints(); if (!m || !J || quitada(n, m)) continue; for (const p of m.listPrimitives()) { const JO = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'); if (JO) for (let i = 0; i < JO.getCount(); i++) { const j = JO.getElement(i, []); W.getElement(i, []).forEach((w, k) => w > 0.15 && usa.add(J[j[k]])) } } }
    const ys = articula.map((n) => cine[0].get(n)), lado3 = Math.max(...[0, 1, 2].map((e) => Math.max(...ys.map((m) => m[12 + e])) - Math.min(...ys.map((m) => m[12 + e])))), inv = (m) => { const s = Math.hypot(m[0], m[1], m[2]) || 1, a = m.map((x) => x / s), o = new Array(16).fill(0); for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) o[c * 4 + r] = a[r * 4 + c] / s; o[12 + r] = -(a[r * 4] * m[12] + a[r * 4 + 1] * m[13] + a[r * 4 + 2] * m[14]) / s } o[15] = 1; return o }
    const va = (m, p) => [0, 1, 2].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]), nivel = (n) => { let g = 0; for (let x = n; x; x = x.getParentNode()) g++; return g }, lista = articula.filter((n) => !papel.has(n)).sort((a, b) => nivel(a) - nivel(b)), base = new Map(papel)
    const hijoUsa = (n) => usa.has(n) || n.listChildren().some((x) => !base.has(x) && hijoUsa(x))
    for (let umbral = 0.004; ; umbral *= 1.5) {
      papel.clear(); for (const [a, b] of base) papel.set(a, b); let c = 0
      for (const n of lista) { if (!hijoUsa(n)) continue; let o = n.getParentNode(); while (o && !papel.has(o)) o = o.getParentNode(); const p = cine[0].get(n).slice(12, 15), D = lado3 * 0.07, pts = [p, [p[0] + D, p[1], p[2]], [p[0], p[1] + D, p[2]], [p[0], p[1], p[2] + D]], a0 = inv(cine[0].get(n)), b0 = o && inv(cine[0].get(o)); let e = 0
        for (const f2 of cine) { const A = mul(f2.get(n), a0), B = o ? mul(f2.get(o), b0) : ID; for (const q of pts) { const u = va(A, q), v = va(B, q); e = Math.max(e, Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2])) } }
        if (e / lado3 > umbral) papel.set(n, 'x' + ++c) }
      if (papel.size <= 60) break
    }
  }
  const orden = [...papel.keys()].sort((a, b) => nodos.indexOf(a) - nodos.indexOf(b)), puesto = new Map(orden.map((n, i) => [n, i + 1])) // 0 es la raíz
  const dueño = (n) => { for (let x = n; x; x = x.getParentNode()) if (puesto.has(x)) return puesto.get(x); return 0 }
  let vidrio = null; const piezas = new Map() // material -> { pos, nor, uv, hue, pes, ind }
  for (const n of raiz.listNodes()) {
    const m = n.getMesh(), sk = n.getSkin()
    if (!m || quitada(n, m)) continue
    const J = sk?.listJoints() || [n], ibm = sk?.getInverseBindMatrices()
    const mats = J.map((j, i) => mul(j.getWorldMatrix(), ibm ? ibm.getElement(i, []) : ID)), de = J.map(dueño)
    for (const p of m.listPrimitives()) {
      let mat = p.getMaterial(); if (f.vidrio?.(mat.getName(), p.getAttribute('POSITION').getMin([])[1])) mat = vidrio ||= doc.createMaterial('vidrio').copy(mat).setName('vidrio')
      if (f.quitaMaterial?.test(mat.getName())) continue
      const g = piezas.get(mat) || piezas.set(mat, { pos: [], nor: [], uv: [], hue: [], pes: [], ind: [] }).get(mat)
      const base = g.pos.length / 3, A = (s) => p.getAttribute(s)
      const [P, N, U, JO, W] = ['POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0'].map(A)
      for (let i = 0; i < P.getCount(); i++) {
        const v = P.getElement(i, []), nn = N.getElement(i, []), jj = JO ? JO.getElement(i, []) : [0, 0, 0, 0], ww = W ? W.getElement(i, []) : [1, 0, 0, 0]
        const suma = ww.reduce((a, b) => a + b, 0) || 1, M = new Array(16).fill(0), pesos = new Map()
        ww.forEach((w, k) => { if (!w) return; w /= suma; const q = mats[jj[k]]; for (let e = 0; e < 16; e++) M[e] += q[e] * w; const d = de[jj[k]]; pesos.set(d, (pesos.get(d) || 0) + w) })
        g.pos.push(...[0, 1, 2].map((r) => M[r] * v[0] + M[4 + r] * v[1] + M[8 + r] * v[2] + M[12 + r]))
        const no = [0, 1, 2].map((r) => M[r] * nn[0] + M[4 + r] * nn[1] + M[8 + r] * nn[2]), l = Math.hypot(...no) || 1
        g.nor.push(...no.map((x) => x / l)); g.uv.push(...(U ? U.getElement(i, []) : [0, 0]))
        const e = [...pesos].sort((a, b) => b[1] - a[1]).slice(0, 4), t = e.reduce((a, b) => a + b[1], 0)
        while (e.length < 4) e.push([0, 0])
        g.hue.push(...e.map((x) => x[0])); g.pes.push(...e.map((x) => x[1] / t))
      }
      // Caras con el orden al revés de su luz: el contorno las taparía de negro.
      const I = p.getIndices(), v3 = (l, i) => l.slice(i * 3, i * 3 + 3), sobra = f.sinHueso && JO ? new RegExp(f.sinHueso) : null, suya = (i) => { const w = W.getElement(i, []); return sobra.test(J[JO.getElement(i, [])[w.indexOf(Math.max(...w))]].getName()) }; for (let i = 0; i < I.getCount(); i += 3) { if (sobra && suya(I.getScalar(i))) continue; const t = [0, 1, 2].map((e) => base + I.getScalar(i + e)), [a, b, c] = t.map((x) => v3(g.pos, x)), u = b.map((x, e) => x - a[e]), w = c.map((x, e) => x - a[e]), n3 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], s = t.reduce((x, k) => x + n3[0] * g.nor[k * 3] + n3[1] * g.nor[k * 3 + 1] + n3[2] * g.nor[k * 3 + 2], 0); g.ind.push(...(s < 0 && !f.cara ? [t[0], t[2], t[1]] : t)) }
    }
  }
  // Capa con el forro de otro color: las caras que miran hacia fuera van con ese color liso.
  if (f.capa) for (const [mat, g] of [...piezas]) { if (!f.capa[0].test(mat.getName())) continue; const m2 = doc.createMaterial('capa').setBaseColorFactor([...hex(f.capa[1]).map((x) => (x / 255) ** 2.2), 1]), fuera = [], dentro = []; for (let i = 0; i < g.ind.length; i += 3) { const t = g.ind.slice(i, i + 3), c = [0, 1, 2].map((e) => t.reduce((a, v) => a + g.pos[v * 3 + e] / 3, 0)), n = [0, 1, 2].map((e) => t.reduce((a, v) => a + g.nor[v * 3 + e], 0)); (n[0] * c[0] + n[1] * 0.3 + n[2] * (c[2] - 0.3) > 0 ? fuera : dentro).push(...t) } g.ind = dentro; piezas.set(m2, { pos: [...g.pos], nor: [...g.nor], uv: [...g.uv], hue: [...g.hue], pes: [...g.pes], ind: fuera }) }
  // Algunos vienen mirando a otro lado.
  let giraSitio = (p) => p
  if (f.gira) { const [a, b2, c] = f.gira, q = qm(qm(eje(0, a), eje(1, b2)), eje(2, c)), inv = [-q[0], -q[1], -q[2], q[3]], rota = (l) => { for (let i = 0; i < l.length; i += 3) { const r = qm(qm(q, [l[i], l[i + 1], l[i + 2], 0]), inv); l[i] = r[0]; l[i + 1] = r[1]; l[i + 2] = r[2] } }; giraSitio = (p) => { const l = [...p]; rota(l); return l }; for (const g of piezas.values()) { rota(g.pos); rota(g.nor) } }
  // Piezas que hay que llevar a otro sitio (por su material, en alturas del modelo) y filas de copias, cada una detrás de la anterior y algo más pequeña.
  if (f.coloca) {
    let y0 = 1e9, y1 = -1e9; for (const g of piezas.values()) for (let i = 1; i < g.pos.length; i += 3) { y0 = Math.min(y0, g.pos[i]); y1 = Math.max(y1, g.pos[i]) } const e = y1 - y0
    for (const [re, d] of f.coloca || []) { const S1 = [...piezas].filter(([mat]) => re.test(mat.getName())).map((x) => x[1]); let b = 1e9; for (const g of S1) for (let i = 1; i < g.pos.length; i += 3) b = Math.min(b, g.pos[i]); const dd = d.map((x) => (x === 'suelo' ? y0 - b : x * e)); for (const g of S1) for (let i = 0; i < g.pos.length; i++) g.pos[i] += dd[i % 3] }
  }
  // Trozos sueltos que estorban: fuera los triángulos que caen enteros en esa zona.
  if (f.corta) { const l0 = [1e9, 1e9], h0 = [-1e9, -1e9]; for (const g of piezas.values()) for (let i = 0; i < g.pos.length; i += 3) for (const e of [0, 1]) { l0[e] = Math.min(l0[e], g.pos[i + e]); h0[e] = Math.max(h0[e], g.pos[i + e]) } const e = h0[1] - l0[1], c = (l0[0] + h0[0]) / 2
    for (const g of piezas.values()) { const n = []; for (let i = 0; i < g.ind.length; i += 3) { const t = g.ind.slice(i, i + 3); if (!t.every((v) => f.corta((g.pos[v * 3] - c) / e, (g.pos[v * 3 + 1] - l0[1]) / e, g.pos[v * 3 + 2] / e))) n.push(...t) } g.ind = n; const usa = new Set(n); let q = n[0]; for (let v = 0; v < g.pos.length / 3; v++) if (!usa.has(v)) for (let e2 = 0; e2 < 3; e2++) g.pos[v * 3 + e2] = g.pos[q * 3 + e2] } }
  if (f.moldea) for (const [mat, g] of piezas) if (f.moldea[0].test(mat.getName())) for (let i = 0; i < g.pos.length; i += 3) f.moldea[1](...g.pos.slice(i, i + 3)).forEach((x, e) => (g.pos[i + e] = x))
  // Giros por zona para los que vienen sin huesos y en mala postura: [cuánto le toca a cada punto, eje de giro, giro]. En unidades de su altura.
  if (f.zonas) {
    const l0 = [1e9, 1e9, 1e9], h0 = [-1e9, -1e9, -1e9]; for (const g of piezas.values()) g.pos.forEach((x, i) => { l0[i % 3] = Math.min(l0[i % 3], x); h0[i % 3] = Math.max(h0[i % 3], x) })
    const e = h0[1] - l0[1], mx = (l0[0] + h0[0]) / 2
    for (const [cuanto, centro, giro] of f.zonas) for (const g of piezas.values()) for (let i = 0; i < g.pos.length; i += 3) {
      const v = [(g.pos[i] - mx) / e, (g.pos[i + 1] - l0[1]) / e, g.pos[i + 2] / e], w = cuanto(...v); if (w < 0.002) continue; const la = v[0] < 0 ? -1 : 1, c = [centro[0] * la, centro[1], centro[2]], q = qm(qm(eje(0, giro[0] * w), eje(1, giro[1] * w * la)), eje(2, giro[2] * w * la)), inv = [-q[0], -q[1], -q[2], q[3]], a = qm(qm(q, [v[0] - c[0], v[1] - c[1], v[2] - c[2], 0]), inv), n = qm(qm(q, [g.nor[i], g.nor[i + 1], g.nor[i + 2], 0]), inv)
      g.pos[i] = (a[0] + c[0]) * e + mx; g.pos[i + 1] = (a[1] + c[1]) * e + l0[1]; g.pos[i + 2] = (a[2] + c[2]) * e; g.nor[i] = n[0]; g.nor[i + 1] = n[1]; g.nor[i + 2] = n[2]
    }
  }
  // Misma escala para todos: 1 de alto (o de largo), pies en el suelo y centrado.
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
  for (const g of piezas.values()) g.pos.forEach((x, i) => { lo[i % 3] = Math.min(lo[i % 3], x); hi[i % 3] = Math.max(hi[i % 3], x) })
  if (piezas.size === 0) { pendientes.push(nombre); return }
  let curva = null
  if (f.serpiente && !clip) {
    curva = enrosca(piezas, 1 / (hi[1] - lo[1]), lo, (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2); lo.fill(1e9); hi.fill(-1e9)
    for (const g of piezas.values()) g.pos.forEach((x, i) => { lo[i % 3] = Math.min(lo[i % 3], x); hi[i % 3] = Math.max(hi[i % 3], x) })
    papel.clear(); orden.length = 0
  }
  f.largo = hi[2] - lo[2] > 1.5 * (hi[1] - lo[1])
  // La altura de la Pokédex es la del cuerpo: una cola o unas alas levantadas no cuentan.
  let cima = hi[1]
  if (clip && !f.largo) {
    const fuera = new Set([0]), sale = (n) => { for (let x = n; x; x = x.getParentNode()) if (/^(cola1|ala[ID])$/.test(papel.get(x) || '') || /^(left_|right_|[LR])?(wing|tail)/i.test(limpio(x))) return true; return false }; orden.forEach((n, i) => sale(n) && fuera.add(i + 1)); fuera.delete(0)
    let y = -1e9; for (const g of piezas.values()) for (let i = 0; i < g.pos.length / 3; i++) { let m = 0, q = 0; for (let e = 0; e < 4; e++) if (g.pes[i * 4 + e] > q) { q = g.pes[i * 4 + e]; m = g.hue[i * 4 + e] } if (!fuera.has(m)) y = Math.max(y, g.pos[i * 3 + 1]) }
    if (y > lo[1]) cima = Math.max(y, lo[1] + (hi[1] - lo[1]) * 0.6); if (f.talla) cima = lo[1] + (hi[1] - lo[1]) * f.talla
  }
  const k = 1 / (f.largo ? hi[2] - lo[2] : cima - lo[1]), sin = !papel.size, mitad = (e) => (lo[e] + hi[e]) / 2
  // Sin esqueleto, el centro es el del dibujo; con él, solo si viene muy desplazado de su sitio.
  let cx = sin || Math.abs(mitad(0)) * k > 0.3 ? mitad(0) : 0, centro = f.largo || sin || Math.abs(mitad(2)) * k > 0.6 ? mitad(2) : 0
  // Con esqueleto, su sitio es el de la cadera: si no, una cola larga o un origen raro lo sacan del puesto.
  if (PERSONAS) cx = centro = 0
  const cad = clip && !f.largo && (orden.find((n) => papel.get(n) === 'torso') || orden.find((n) => papel.get(n) === 'pelvis')), sitio = cad && giraSitio(cad.getWorldTranslation()); if (sitio && Math.abs(sitio[2]) * k > 0.15) centro = sitio[2]; if (sitio && Math.abs(sitio[0]) * k > 0.15) cx = sitio[0]
  const norma = (v) => [(v[0] - cx) * k, (v[1] - lo[1]) * k, (v[2] - centro) * k]

  const out = new Document(), buf = out.createBuffer(), esc = out.createScene()
  const acc = (type, arr) => out.createAccessor().setType(type).setArray(arr).setBuffer(buf)
  const F = sin ? { suelto: nombre in FORMA, ...FORMA[nombre] } : null, nuevoEsq = curva ? { h: [], m: [] } : sin ? inventa(F, norma(lo), norma(hi)) : null
  if (curva) { // cadena de huesos a lo largo del cuerpo
    const c = [['raiz', 0, null], ['pelvis', 0, 0.5], ['torso', 1, 0.63], ['pecho', 2, 0.74], ['cabeza', 3, 0.87], ['cola1', 1, 0.38], ['cola2', 5, 0.24], ['cola3', 6, 0.12]]
    nuevoEsq.h = c.map(([n, p, q]) => [n, p, q === null ? [0, 0, 0] : norma(curva.en(q).c)]); const orden = [7, 6, 5, 1, 2, 3, 4], q = [0.12, 0.24, 0.38, 0.5, 0.63, 0.74, 0.87], de = new Map(); for (const [g, i, s] of curva.largo) (de.get(g) || de.set(g, []).get(g))[i] = s; let g0 = null
    nuevoEsq.toma = (g) => { g0 = de.get(g) }; nuevoEsq.reparte = (v, i) => { const s = g0[i] + 0.06; let a = 0; while (a < 6 && s > q[a + 1]) a++; const f = Math.max(0, Math.min(1, (s - q[a]) / ((q[a + 1] ?? 1.2) - q[a]))), w = f * f * (3 - 2 * f); return a === 6 || w < 0.004 ? [[orden[a], 1]] : [[orden[a], 1 - w], [orden[a + 1], w]] }
  }
  const mundo = nuevoEsq ? nuevoEsq.h.map((x) => x[2]) : [[0, 0, 0], ...orden.map((n) => norma(giraSitio(n.getWorldTranslation())))]
  const huesos = mundo.map((_, i) => out.createNode('ec_' + (nuevoEsq ? nuevoEsq.h[i][0] : i ? papel.get(orden[i - 1]) : 'raiz')))
  if (nuevoEsq) {
    // Reparte los puntos y, si venía con los brazos en T, se los baja girando desde el hombro.
    for (const [mat, g] of piezas) for (let i = 0; i < g.pos.length; i += 3) {
      if (!i) nuevoEsq.toma?.(g)
      const v = norma(g.pos.slice(i, i + 3)), e = nuevoEsq.reparte(v, i / 3), t = e.reduce((a, b) => a + b[1], 0), w = i / 3 * 4
      const b = !F.carga?.test(mat.getName()) && nuevoEsq.m.find((b) => b.giro && e.some((x) => x[0] === b.a || x[0] === b.c)); while (e.length < 4) e.push([0, 0])
      if (F.carga?.test(mat.getName())) { const b2 = nuevoEsq.m.find((b) => v[0] * b.s > 0); e.splice(0, 4, [b2.c, t], [0, 0], [0, 0], [0, 0]) }
      e.forEach((x, j) => { g.hue[w + j] = x[0]; g.pes[w + j] = x[1] / t })
      if (b) {
        const p = e.reduce((a, x) => a + (x[0] === b.a || x[0] === b.c ? x[1] / t : 0), 0), G = Array.isArray(b.giro) ? [b.giro[0], -b.s * b.giro[1], -b.s * b.giro[2]] : [0.1, 0, -b.s * b.giro], q = qm(qm(eje(0, G[0] * p), eje(1, G[1] * p)), eje(2, G[2] * p)), inv = [-q[0], -q[1], -q[2], q[3]], c = mundo[b.a]
        const gi = (x) => qm(qm(q, [...x, 0]), inv), r2 = gi(v.map((x, j) => x - c[j])), n2 = gi(g.nor.slice(i, i + 3)); g.pos.splice(i, 3, ...[0, 1, 2].map((j) => (r2[j] + c[j]) / k + [cx, lo[1], centro][j])); g.nor.splice(i, 3, ...n2.slice(0, 3))
        b.q = [G, c]
      }
    }
    for (const b of nuevoEsq.m) if (b.q && b.c) { const [G, c] = b.q, q = qm(qm(eje(0, G[0]), eje(1, G[1])), eje(2, G[2])), r2 = qm(qm(q, [...mundo[b.c].map((x, j) => x - c[j]), 0]), [-q[0], -q[1], -q[2], q[3]]); mundo[b.c] = [0, 1, 2].map((j) => r2[j] + c[j]) }
    nuevoEsq.h.forEach(([, p], i) => { if (i) huesos[p].addChild(huesos[i].setTranslation(mundo[i].map((v, e) => v - mundo[p][e]))) })
  }
  orden.forEach((n, i) => {
    let padre = 0; for (let x = n.getParentNode(); x; x = x.getParentNode()) if (puesto.has(x)) { padre = puesto.get(x); break }
    huesos[padre].addChild(huesos[i + 1].setTranslation(mundo[i + 1].map((v, e) => v - mundo[padre][e])))
  })
  // La espera, como giros de cada hueso sobre su postura de partida.
  if (clip && !nuevoEsq) {
    const conj = (q) => [-q[0], -q[1], -q[2], q[3]], giraV = (q, v) => qm(qm(q, [...v, 0]), conj(q)).slice(0, 3), G = f.gira ? qm(qm(eje(0, f.gira[0]), eje(1, f.gira[1])), eje(2, f.gira[2])) : [0, 0, 0, 1], q0 = [], serie = orden.map(() => ({ q: [], p: [] })), padreDe = orden.map((n) => { for (let x = n.getParentNode(); x; x = x.getParentNode()) if (puesto.has(x)) return puesto.get(x); return 0 })
    for (let i = 0; i <= PASOS; i++) {
      ponEn((dura * i) / PASOS); const D = [[0, 0, 0, 1]], M = [[0, 0, 0]]
      orden.forEach((n, j) => { const q = n.getWorldRotation(); if (!i) q0[j] = conj(q); let d = qm(qm(qm(G, qm(q, q0[j])), conj(G)), [0, 0, 0, 1]); const l = Math.hypot(...d); D.push(d.map((x) => x / l)); M.push(norma(giraSitio(n.getWorldTranslation()))) })
      orden.forEach((_, j) => { const pa = padreDe[j], ip = conj(D[pa]); let q = qm(ip, D[j + 1]); const an = serie[j].q.at(-1); if (an ? an.reduce((a, x, e) => a + x * q[e], 0) < 0 : q[3] < 0) q = q.map((x) => -x); serie[j].q.push(q); serie[j].p.push(giraV(ip, M[j + 1].map((x, e) => x - M[pa][e]))) })
    }
    // El vaivén de todo el cuerpo se recorta: lo justo para que se note sin salirse de su sitio.
    serie.forEach((s, j) => { if (padreDe[j]) return; const b = s.p[0], m = Math.max(...s.p.map((p) => Math.hypot(...p.map((x, e) => x - b[e])))), k = m > 0.14 ? 0.14 / m : 1; s.p = s.p.map((p) => p.map((x, e) => b[e] + (x - b[e]) * k)) })
    ponEn(0)
    const an = out.createAnimation('espera'), T = acc('SCALAR', new Float32Array(Array.from({ length: PASOS + 1 }, (_, i) => (dura * i) / PASOS))), pista = (h, ruta, salida) => { const s = out.createAnimationSampler().setInput(T).setOutput(salida); an.addSampler(s).addChannel(out.createAnimationChannel().setTargetNode(h).setTargetPath(ruta).setSampler(s)) }
    serie.forEach((s, j) => { if (Math.max(...s.q.map((q) => Math.hypot(q[0], q[1], q[2]))) > 0.004) pista(huesos[j + 1], 'rotation', out.createAccessor().setType('VEC4').setNormalized(true).setArray(new Int16Array(s.q.flat().map((x) => Math.round(Math.max(-1, Math.min(1, x)) * 32767)))).setBuffer(buf)); if (Math.max(...s.p.map((p) => Math.hypot(...p.map((x, e) => x - s.p[0][e])))) > 0.003) pista(huesos[j + 1], 'translation', acc('VEC3', new Float32Array(s.p.flat()))) })
  }
  let prestado = null
  if (!clip && !f.serpiente && !f.sinEspera) {
    const num = PRESTAMO[nombre] || especie, ruta = num && enSwitch(num), b = ruta && (await baja(ruta)); if (b) {
      const dd = await io.readBinary(b), an0 = dd.getRoot().listAnimations()[0], cs = an0.listChannels().filter((c) => c.getTargetNode() && ['translation', 'rotation', 'scale'].includes(c.getTargetPath())), D = Math.max(...cs.map((c) => c.getSampler().getInput().getMax([])[0])), pon = (s) => mueve(cs, s), nom = huesos.map((h) => h.getName().slice(3)), cuatro = !!nuevoEsq?.cuatro || f.cuatro || (!nuevoEsq && f.largo)
      pon(0); const X = presta(dd, an0, eje(0, Math.PI / 2), nom, { quieto: cuatro ? /^(muslo|brazo|antebrazo)/ : /^muslo/ }), N = Math.max(8, Math.min(40, Math.round(D * 10))), vuela = FLOTAN.has(nombre) || VUELAN.has(nombre)
      if (X.hay >= 1) {
        const pa = huesos.map((h) => huesos.indexOf(h.getParentNode())), fotos = []; for (let i = 0; i <= N; i++) { pon((D * i) / N); fotos.push(X.lee()) }
        // Giro de cada parte en el mundo, recortado si se pasa; quien no tiene pareja sigue a su padre y los pies se quedan quietos.
        const ang = (q) => 2 * Math.acos(Math.min(1, Math.abs(q[3]))), mide = nom.map((_, j) => Math.max(0, ...fotos.map((x) => (x[j] ? ang(x[j].D) : 0)))), baja1 = (q, k) => { const s = q[3] < 0 ? -1 : 1, r2 = [q[0] * k * s, q[1] * k * s, q[2] * k * s, q[3] * s], l = Math.hypot(...r2); return r2.map((x) => x / l) }
        const S2 = nom.map(() => ({ q: [], p: [] })); for (const x of fotos) { const W = []; nom.forEach((n, j) => { const orden2 = (k) => { if (W[k]) return W[k]; const padre = pa[k] < 0 ? [0, 0, 0, 1] : orden2(pa[k]); const clava = /^(muslo|raiz)/.test(n = nom[k]) || (cuatro && /^brazo/.test(n)); return (W[k] = clava ? [0, 0, 0, 1] : x[k] ? baja1(x[k].D, Math.min(1, (/^ala/.test(n) ? 0.9 : 0.4) / (mide[k] || 1))) : padre) }; const w = orden2(j), p = pa[j] < 0 ? [0, 0, 0, 1] : orden2(pa[j]); S2[j].q.push(qm([-p[0], -p[1], -p[2], p[3]], w)); const t0 = huesos[j].getTranslation(); S2[j].p.push(n === 'pelvis' && x[j] && vuela ? t0.map((v, e) => v + Math.max(-0.1, Math.min(0.1, x[j].p[e]))) : t0) }) }
        const an = out.createAnimation('espera'), T = acc('SCALAR', new Float32Array(Array.from({ length: N + 1 }, (_, i) => (D * i) / N))), pista = (h, r2, o) => { const s = out.createAnimationSampler().setInput(T).setOutput(o); an.addSampler(s).addChannel(out.createAnimationChannel().setTargetNode(h).setTargetPath(r2).setSampler(s)) }
        S2.forEach((s, j) => { let a = null; s.q = s.q.map((q) => (a = a && a.reduce((m, x, e) => m + x * q[e], 0) < 0 ? q.map((x) => -x) : q)); if (Math.max(...s.q.map((q) => Math.hypot(q[0], q[1], q[2]))) > 0.004) pista(huesos[j], 'rotation', out.createAccessor().setType('VEC4').setNormalized(true).setArray(new Int16Array(s.q.flat().map((x) => Math.round(Math.max(-1, Math.min(1, x)) * 32767)))).setBuffer(buf)); if (Math.max(...s.p.map((p) => Math.hypot(...p.map((x, e) => x - s.p[0][e])))) > 0.003) pista(huesos[j], 'translation', acc('VEC3', new Float32Array(s.p.flat()))) })
        prestado = num
      }
    }
  }
  const inversas = new Float32Array(mundo.flatMap((t) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -t[0], -t[1], -t[2], 1]))
  const piel = out.createSkin().setInverseBindMatrices(acc('MAT4', inversas)); huesos.forEach((h) => piel.addJoint(h))
  const malla = out.createMesh('cuerpo'), trans = out.createExtension(KHRTextureTransform)
  let antes = 0; const raros = new Map()
  for (const [mat, g] of piezas) {
    antes += g.ind.length / 3
    for (let i = 0; i < g.pos.length; i += 3) norma(g.pos.slice(i, i + 3)).forEach((x, e) => (g.pos[i + e] = x))
    const nuevo = out.createMaterial(f.fuego?.test(mat.getName()) ? 'fuego' : f.claro?.test(mat.getName()) ? 'claro' : 'piel').setDoubleSided(!f.cara).setMetallicFactor(0).setBaseColorFactor([...(f.tono && !mat.getBaseColorTexture() ? hex(f.tono).map((x) => (x / 255) ** 2.2) : f.macizo?.some(([a]) => a.test(mat.getName())) ? [1, 1, 1] : mat.getBaseColorFactor().slice(0, 3)), 1])
    const tex = mat.getBaseColorTexture()
    // Patas con la textura rota: se pintan enteras con su propio color más repetido.
    if (tex && f.patas) {
      const { data, info: d } = await sharp(tex.getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true }), bajo = []; for (let i = 0; i < g.pos.length / 3; i++) if (g.pos[i * 3 + 1] < f.patas) bajo.push(i)
      const luz = (i) => { const x = Math.floor((((g.uv[i * 2] % 1) + 1) % 1) * d.width), y = Math.floor((((g.uv[i * 2 + 1] % 1) + 1) % 1) * d.height), o = (y * d.width + x) * 3; return data[o] + data[o + 1] + data[o + 2] }
      const m = [...bajo].sort((a, b) => luz(a) - luz(b))[bajo.length >> 2], uv = [g.uv[m * 2], g.uv[m * 2 + 1]]; for (const i of bajo) { g.uv[i * 2] = uv[0]; g.uv[i * 2 + 1] = uv[1] }
    }
    const pintaOjo = f.ojos && /eye/i.test(mat.getName())
    if (f.liso?.[0].test(mat.getName())) nuevo.setBaseColorFactor([...hex(f.liso[1]).map((x) => (x / 255) ** 2.2), 1])
    else if ((tex || pintaOjo) && nuevo.getName() !== 'fuego') {
      // Las coordenadas se llevan a 0-1 para poder guardarlas en 2 bytes; la textura deshace el cambio.
      const mn = [1e9, 1e9], mx = [-1e9, -1e9]; g.uv.forEach((x, i) => { mn[i % 2] = Math.min(mn[i % 2], x); mx[i % 2] = Math.max(mx[i % 2], x) })
      for (const e of [0, 1]) { const f0 = Math.floor(mn[e] + 0.001); if (f0 && mx[e] - f0 < 1.01) { mn[e] -= f0; mx[e] -= f0; for (let i = e; i < g.uv.length; i += 2) g.uv[i] -= f0 } } // fuera de 0-1 y sin repetir: saldría del color del borde
      const g0 = { ...g, uv: g.uv.slice() }, es = [0, 1].map((e) => mx[e] - mn[e] || 1); g.uv = g.uv.map((x, i) => (x - mn[i % 2]) / es[i % 2])
      const im = f.floral?.test(mat.getName()) ? await floral(tex.getImage()) : pintaOjo ? new Uint8Array(await ojo(nombre)) : f.matiz ? await matiza(tex.getImage(), f.matiz) : f.pinta ? await pinta(tex.getImage(), g0, (v) => v, f.pinta) : f.macizo?.some(([a]) => a.test(mat.getName())) ? new Uint8Array(await sharp({ create: { width: 8, height: 8, channels: 3, background: f.macizo.find(([a]) => a.test(mat.getName()))[1] } }).png().toBuffer()) : f.tinte?.[0].test(mat.getName()) ? new Uint8Array(await sharp(tex.getImage()).tint(f.tinte[1]).webp({ quality: 90 }).toBuffer()) : tex.getImage()
      nuevo.setBaseColorTexture(out.createTexture().setImage(im).setMimeType(pintaOjo || f.matiz || f.floral?.test(mat.getName()) ? 'image/png' : tex.getMimeType()))
      const vario = mat.getEmissiveTexture()?.getImage()
      if (vario) { const x = raros.get(vario) || { n: 'v' + raros.size, normal: im, vario }; raros.set(vario, x); nuevo.getBaseColorTexture().setName(x.n) }
      const de = mat.getBaseColorTextureInfo(), a = nuevo.getBaseColorTextureInfo(); if (de) a.setWrapS(de.getWrapS()).setWrapT(de.getWrapT())
      a.setExtension('KHR_texture_transform', trans.createTransform().setOffset(mn).setScale(es))
      if (mat.getAlphaMode() !== 'OPAQUE' && !f.opaco) nuevo.setAlphaMode('MASK').setAlphaCutoff(0.4)
    }
    malla.addPrimitive(out.createPrimitive().setMaterial(nuevo).setIndices(acc('SCALAR', new Uint32Array(g.ind)))
      .setAttribute('POSITION', acc('VEC3', new Float32Array(g.pos))).setAttribute('NORMAL', acc('VEC3', new Float32Array(g.nor))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(g.uv)))
      .setAttribute('JOINTS_0', acc('VEC4', new Uint8Array(g.hue))).setAttribute('WEIGHTS_0', acc('VEC4', new Float32Array(g.pes))))
  }
  esc.addChild(huesos[0]); esc.addChild(out.createNode('cuerpo').setMesh(malla).setSkin(piel))
  const caras = () => malla.listPrimitives().reduce((a, p) => a + p.getIndices().getCount() / 3, 0)
  await out.transform(weld())
  const TRIS = +process.env.TRI || f.tri || TRIANGULOS; if (antes > TRIS) await out.transform(simplify({ simplifier: MeshoptSimplifier, ratio: TRIS / antes, error: 0.006 }))
  // Los facetados no se dejan reducir: se sueldan por posición y se les calcula la luz de nuevo.
  if (caras() > TRIS * 1.6) {
    malla.listPrimitives().forEach((p) => { p.setAttribute('NORMAL', null); if (!p.getMaterial().getBaseColorTexture()) p.setAttribute('TEXCOORD_0', null) })
    await out.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, TRIS / caras()), error: 0.02 }), normals({ overwrite: true }), (d) => redondea(d, f.arista), weld())
  }
  // La fila se copia ya aligerada: cada una detrás de la anterior, algo más pequeña y un poco a un lado.
  if (f.fila) for (const p of malla.listPrimitives()) {
    const [N, tam, paso] = f.fila, P = p.getAttribute('POSITION').getArray(), I = p.getIndices().getArray(), n = P.length / 3, L = [...P], J = [...I]
    for (let k = 1; k <= N; k++) { for (let i = 0; i < n; i++) L.push(P[i * 3] * tam + 0.16 * Math.sin(k * 1.1), P[i * 3 + 1] * tam, P[i * 3 + 2] * tam - (k * paso + 0.12)); for (const x of I) J.push(x + k * n) }
    for (const s of p.listSemantics()) { const a = p.getAttribute(s), A = a.getArray(), R = new A.constructor(s === 'POSITION' ? L : A.length * (N + 1)); if (s !== 'POSITION') for (let k = 0; k <= N; k++) R.set(k && s === 'JOINTS_0' ? A.map(() => 0) : k && s === 'WEIGHTS_0' ? A.map((_, i) => (i % 4 ? 0 : 1)) : A, k * A.length); a.setArray(R) } p.getIndices().setArray(new Uint32Array(J)); f.largo = true
  }
  await out.transform(dedup(), prune({ keepLeaves: true, keepAttributes: true }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [f.lado || 512, f.lado || 512], quality: f.lado ? 80 : 72 }), reorder({ encoder: MeshoptEncoder }),
    quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }))
  out.createExtension(EXTTextureWebP).setRequired(true)
  out.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
  const sale = await io.writeBinary(out)
  const archivo = ficha(nombre) + '.glb', tiras = [], sitios = {}; let alto2 = 0, ancho2 = 0, raro = null
  for (const x of raros.values()) {
    const lado2 = f.lado || 512, mini = (b) => sharp(b).resize(32, 32, { fit: 'fill' }).removeAlpha().raw().toBuffer(), [a, b] = await Promise.all([mini(x.normal), mini(x.vario)]); let d = 0; a.forEach((v, i) => (d += Math.abs(v - b[i]))); if (d / a.length < 0.6) continue
    const { data, info } = await sharp(x.vario).resize(lado2, lado2, { fit: 'inside', withoutEnlargement: true }).png().toBuffer({ resolveWithObject: true }); sitios[x.n] = [alto2, info.width, info.height]; tiras.push({ input: data, left: 0, top: alto2 }); alto2 += info.height; ancho2 = Math.max(ancho2, info.width)
  }
  if (tiras.length) { const b = await sharp({ create: { width: ancho2, height: alto2, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(tiras).webp({ quality: 72 }).toBuffer(); raro = { archivo: ficha(nombre) + '.webp', v: createHash('sha1').update(b).digest('hex').slice(0, 8), peso: b.length, t: sitios }; writeFileSync(DESTINO + raro.archivo, b) }
  writeFileSync(DESTINO + archivo, sale)
  indice[nombre] = { archivo, v: createHash('sha1').update(sale).digest('hex').slice(0, 8), peso: sale.length, num: P[nombre][1], alto: altura(nombre), ...(f.largo ? { largo: true } : {}), ...(FLOTAN.has(nombre) || VUELAN.has(nombre) || nombre.startsWith('Basculegion') ? { flota: 0.45 } : {}), ...((f.serpiente && !clip) || /^(Gyarados|Eelektross|Steelix|Dragapult|Gyarados-Mega|Steelix-Mega)$/.test(nombre) ? { enrosca: true } : {}), ...(nuevoEsq?.cuatro ? { cuatro: true } : {}), ...(ALA_BRAZO.has(nombre) ? { alas: true } : {}), fuente: origen, ...(clip ? { espera: true } : prestado ? { espera: 'prestada' } : {}), ...(f.sinBorde ? { sinBorde: true } : {}), ...(raro ? { raro } : {}), ...(autor ? { autor } : {}) }
  console.log(nombre.padEnd(20), (bruto.length / 1024).toFixed(0).padStart(5), 'KB →', (sale.length / 1024).toFixed(0).padStart(4), 'KB ·', antes, '→', Math.round(caras()), '· huesos', huesos.length - 1, sin ? 'inventados' : '', clip ? '· espera ' + dura.toFixed(1) + ' s' + (f.injertado ? ` (injerto ${injerto.toFixed(3)})` : '') + (don ? ` (de Switch, ${don.pares}/${don.de} huesos)` : '') : f.pose && !RETOQUES[nombre] ? '· brazos bajados' : '')
}
// Altura real, de Pokémon Showdown (hace falta npm ci en combates/).
const altura = await import('../../combates/node_modules/pokemon-showdown/dist/sim/index.js').then((m) => (n) => (m.Dex || m.default.Dex).species.get(n).heightm).catch(() => (console.log('Sin alturas: falta npm ci en combates/'), () => undefined))
const cola = [...LISTA]
await Promise.all([1, 2, 3].map(async () => { while (cola.length) { const n = cola.shift(); try { await uno(n) } catch (e) { pendientes.push(n); console.log(n, 'FALLO', process.env.VER ? e.stack : e.message.slice(0, 120)) } } }))
writeFileSync(previo, '{\n' + Object.keys(indice).sort().map((k) => JSON.stringify(k) + ':' + JSON.stringify(indice[k])).join(',\n') + '\n}\n')
const total = Object.values(indice).reduce((s, x) => s + x.peso, 0)
console.log(Object.keys(indice).length, 'modelos,', (total / 1048576).toFixed(1), 'MB. Pendientes (se ven en 2D):', pendientes.length, pendientes.sort().join(' '))
