// Aligera los modelos 3D del combate: menos polígonos, texturas pequeñas, sin animaciones y con los huesos renombrados por su papel.
// Uso: npm i && npm run modelos. Descarga los originales, deja los ligeros en combate3d/modelos/ y escribe modelos.json con el peso real.
// Sin nombres, prepara todos los de la página; con nombres, solo esos: npm run modelos -- Rillaboom Garchomp-Mega. --salida=carpeta los deja en otro sitio.
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression, EXTTextureWebP, KHRTextureTransform } from '@gltf-transform/extensions'
import { dedup, normals, prune, quantize, reorder, simplify, textureCompress, weld } from '@gltf-transform/functions'
import draco from 'draco3dgltf'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const FUENTE = 'https://raw.githubusercontent.com/Pokemon-3D-api/assets/main/models/opt/'
let DESTINO = new URL('../../combate3d/modelos/', import.meta.url).pathname
const TRIANGULOS = 6000
const BRAZOS_T = { brazoI: [0.1, 0, -1.05], brazoD: [0.1, 0, 1.05], antebrazoI: [-0.35, 0, -0.1], antebrazoD: [-0.35, 0, 0.1] }

// El tamaño en el campo sale de la altura real que manda el motor.
// tinte: color de una textura que en el juego llega en gris.
// Solo van aquí los que necesitan un retoque a mano. El resto se deduce del nombre y del propio modelo.
const OREJAS = { LEar1: [0, 0, -1.15], REar1: [0, 0, 1.15] }
const RETOQUES = {
  Rillaboom: { quita: /Steick/, tinte: [/BodyA02/, '#a5937c'], pose: { ...BRAZOS_T, HairB1: [0.75, 0, 0], HairB3: [0.55, 0, 0], HairB5: [0.35, 0, 0], HairB7: [0.2, 0, 0] } },
  Incineroar: { quitaMaterial: /FireSten/, fuego: /^BodyC/, pose: { brazoI: [0.1, 0, -0.6], brazoD: [0.1, 0, 0.6], antebrazoI: [-0.6, 0, 0], antebrazoD: [-0.6, 0, 0] } },
  Pikachu: { gira: [-Math.PI / 2, 0, 0] },
  Flareon: { gira: [0, Math.PI / 2, 0] },
  'Basculegion-F': { gira: [-0.4, 0, 0] }, Samurott: { gira: [0, Math.PI / 2, 0] }, Espeon: { gira: [0, 0.6, 0] }, Musharna: { gira: [0, 0.6, 0] }, 'Kangaskhan-Mega': { gira: [0, -0.6, 0] },
  Garchomp: { pose: { cola1: [0.42, 0, 0], cola3: [0.2, 0, 0], brazoI: [0.15, 0, -0.35], brazoD: [0.15, 0, 0.35], antebrazoI: [-0.5, 0, 0], antebrazoD: [-0.5, 0, 0] } },
  // Traen a la vez las piezas de dos posturas (alas abiertas y plegadas) o accesorios sueltos por el suelo.
  Decidueye: { quita: /WingOpen|Arrow/ }, 'Decidueye-Hisui': { quita: /Arrow/ }, Inteleon: { quita: /MantleOpen/ }, Delphox: { quita: /Stick/ }, Azumarill: { quita: /TailGlow/ }, Gogoat: { quita: /Vines/ }, Thievul: { quita: /ClawSkin|TongueSkin/ },
  Talonflame: { quita: /WingsClosed/ }, Meowscarada: { quita: /^Object_(9|11|13)$/ }, Ariados: { quitaMaterial: /Refl/ }, Falinks: { quitaMaterial: /Material_0\.001/, patas: 0.27 },
  // Cintas, orejas y brazos de más que vienen tiesos hacia los lados.
  Sylveon: { pose: { LFeelerH1: [0, 0.9, -0.6], LFeelerH3: [0, 0, -0.5], LFeelerH6: [0, 0, 0.6], RFeelerH1: [0, -0.9, 0.6], RFeelerH3: [0, 0, 0.5], RFeelerH6: [0, 0, -0.6], LFeelerB1: [0, 0.6, -1.1], LFeelerB3: [0, 0, 0.3], LFeelerC1: [0, 0.6, 1], LFeelerC3: [0, 0, -0.3] } },
  Machamp: { pose: { LArm2: [0, 0, -0.3], LForeArm2: [0, 0, 1.7], RArm2: [0, 0, 0.3], RForeArm2: [0, 0, -1.7] } }, Aegislash: { pose: { LFeeler1: [0, 0, -0.55], RFeeler1: [0, 0, 0.55], LFeeler9: [0, -0.6, 0], RFeeler9: [0, 0.6, 0] } },
  'Lucario-Mega': { pose: { L_Tail: [0, 0, -1.1], R_Tail: [0, 0, 1.1] } }, Archaludon: { deja: true },
  Lopunny: { pose: OREJAS }, 'Lopunny-Mega': { pose: OREJAS },
}
// Los que vienen sin huesos: aquí se les pone un esqueleto sencillo a partir de su forma.
// brazo/ala: [dónde empieza a los lados, desde qué altura, hasta qué altura, giro para bajarlo]. El giro puede ser [x, y, z]. Medidas con el Pokémon de 1 de alto (o de largo).
const FORMA = {
  Abomasnow: { brazo: [0.32, 0.42, 0.76, 0.85] }, Arboliva: { brazo: [0.12, 0.18, 0.62, 0] }, 'Ampharos-Mega': { brazo: [0.14, 0.44, 0.62, 0.75] }, Banette: { brazo: [0.16, 0.3, 0.45, 0.8] },
  Beartic: { brazo: [0.28, 0.55, 0.8, 1.1] }, Cinderace: { brazo: [0.09, 0.5, 0.66, 1.05] }, Conkeldurr: { brazo: [0.3, 0.56, 0.92, 0.6], carga: /Cylinder/ }, Crabominable: { brazo: [0.33, 0.2, 0.72, [0, 1, 0.12]] },
  Emboar: { brazo: [0.33, 0.36, 0.86, 0.3] }, Empoleon: { brazo: [0.2, 0.12, 0.62, 0] }, Excadrill: { brazo: [0.26, 0.36, 0.74, 0.7] }, Garbodor: { brazoI: [0.36, 0.44, 0.6, 0.5], brazoD: [0.4, 0.12, 0.36, [0, 0.8, 0.1]] },
  Grumpig: { brazo: [0.25, 0.44, 0.7, 0.8] }, Indeedee: { brazo: [0.13, 0.42, 0.58, 0.6] }, Kecleon: { brazo: [0.14, 0.43, 0.57, 0.95] }, Medicham: { brazo: [0.1, 0.5, 0.62, [0, 0.75, 0.85]] },
  Oranguru: { brazo: [0.16, 0.39, 0.54, 0.95] }, Passimian: { brazo: [0.17, 0.33, 0.78, 0] }, Politoed: { brazo: [0.24, 0.42, 0.58, 1.2] }, Regice: { brazo: [0.28, 0.35, 0.84, 0] }, Registeel: { brazo: [0.36, 0.02, 0.62, 0] },
  Rhyperior: { brazo: [0.42, 0.1, 1.1, 0] }, Simipour: { brazo: [0.13, 0.48, 0.61, 1] }, Simisear: { brazo: [0.14, 0.46, 0.59, 1] }, Slowking: { brazo: [0.17, 0.36, 0.52, 0.75] }, Snorlax: { brazo: [0.33, 0.44, 0.76, 0.95] },
  Watchog: { brazo: [0.13, 0.49, 0.64, 1.05] }, Pelipper: { ala: [0.38, 0.45, 0.68, 0] }, Skarmory: { ala: [0.12, 0.4, 1, 0] }, Staraptor: { ala: [0.22, 0.3, 0.9, 0] }, Volcarona: { ala: [0.28, -0.1, 1.1, 0] }, Salamence: { ala: [0.08, 0.17, 0.5, 0], cuatro: true },
  Appletun: { cuatro: true, patas: false }, 'Raichu-Alola': { atras: 0.2, eje: 0.36 }, 'Kangaskhan-Mega': {}, Falinks: {}, Hydrapple: {}, Sharpedo: {}, 'Sableye-Mega': {}, Tsareena: {}, Ceruledge: {}, 'Starmie-Mega': {}, 'Sirfetch’d': {},
  Forretress: {}, Alcremie: {}, Ditto: {}, Swalot: {}, Chimecho: {}, Polteageist: {}, Vanilluxe: {}, Toxapex: {}, Pincurchin: {}, Cryogonal: {}, Musharna: {}, Maushold: {}, Chandelure: { ala: [0.18, -0.1, 0.4, 0] },
}
// Sus brazos son alas: no se bajan, se baten.
const ALA_BRAZO = new Set('Pidgeot Pidgeot-Mega Talonflame Toucannon Altaria Altaria-Mega Aerodactyl Aerodactyl-Mega Noivern Skarmory-Mega Salamence-Mega Latias Latias-Mega Latios Latios-Mega Porygon-Z Gyarados-Mega Sharpedo-Mega Regieleki'.split(' '))
// En el combate van por el aire aunque el dibujo 2D los apoye.
const VUELAN = new Set('Pidgeot Staraptor'.split(' '))
// Vienen rotos, estirados o sin colocar en la fuente: mejor su imagen que un muñeco mal hecho.
const SOLO_2D = new Set('Araquanid Reuniclus Rotom Arbok Chesnaught-Mega Cofagrigus Corviknight Dragalge Excadrill-Mega Florges Gholdengo Greninja-Mega Milotic Quaquaval Runerigus Salazzle Seviper Serperior Skeledirge Spiritomb Steelix-Mega'.split(' '))
// Los Pokémon de la página (juego/imagenes.js) y los que no apoyan los pies (combates-campo.js).
const lee = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8')
const P = JSON.parse(lee('juego/imagenes.js').match(/window\.IMG=(\{.*\})/s)[1]).p
const FLOTAN = new Set([...lee('combates-campo.js').match(/FLOTAN = new Set\(([\s\S]*?)\.split/)[1].matchAll(/'([^']*)'/g)].flatMap((m) => m[1].trim().split(' ')))
// Dónde puede estar cada forma en la fuente. Si no está, no se inventa: se ve en 2D y queda en pendientes.
function caminos(n) {
  if (SOLO_2D.has(n)) return []
  const base = n.replace(/-(Mega|Alola|Hisui|Galar|Paldea|F|M|Bond|Eternal|Curly).*$/, ''), num = P[n][1] < 10000 ? P[n][1] : P[base]?.[1]
  if (n === 'Basculegion-F') return ['regular/902'] // el modelo de la fuente es la hembra
  if (n === 'Basculegion') return []
  if (/-Mega$/.test(n)) return base === n.slice(0, -5) ? ['mega/' + num] : []
  if (/-Mega/.test(n)) return []
  if (/-Alola$/.test(n)) return ['alolan/' + num]
  if (/-Hisui$/.test(n)) return ['hisuian/' + num]
  if (/-F$/.test(n)) return [`regular/${num}-F`]
  if (P[n][1] >= 10000) return []
  return [`regular/${num}`, `regular/${num}-M`]
}
const pedidos = process.argv.slice(2).filter((x) => !x.startsWith('--')), SALIDA = process.argv.find((x) => x.startsWith('--salida='))?.slice(9)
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

// Orejas, puntas de cola, crines, cintas, capas…: se guardan aparte para que se muevan solos con la inercia.
const SUELTO = /ear|feeler|hair|tail|wing|cape|cloak|crotch|_ex\d*$|ribbon|leaf|fur|mane|whisker|tongue/i, NUNCA = /end|eff|eye|mesh|skin|close|hold|socket|forearm|ik|jaw|_head|upperarm/i
const S = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a || 1e-9))); return k * k * (3 - 2 * k) }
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
const baja = async (c) => { const f = CACHE && CACHE + '/' + c.replace('/', '_') + '.glb'; if (f && existsSync(f)) return new Uint8Array(readFileSync(f)); const r = await fetch(FUENTE + c + '.glb').catch(() => null); if (!r?.ok) return null; const b = new Uint8Array(await r.arrayBuffer()); if (f) writeFileSync(f, b); return b }
async function uno(nombre) {
  if (!P[nombre]) return console.log(nombre, 'no está en juego/imagenes.js')
  const f = { ...RETOQUES[nombre] }
  let bruto = null, archivoFuente = ''
  for (const c of caminos(nombre)) { bruto = await baja(c); if (bruto) { archivoFuente = c; break } }
  if (!bruto) { pendientes.push(nombre); return }
  const doc = await io.readBinary(bruto)
  await doc.transform(normals({ overwrite: false }), weld())
  const raiz = doc.getRoot()
  const autor = raiz.getAsset().extras?.author || ''
  // Papeles de los huesos: gana el primero que aparece desde la raíz.
  const papel = new Map(), nodos = raiz.listNodes(), articula = [...new Set(raiz.listSkins().flatMap((k) => k.listJoints()))]
  // Algunos programas añaden un número al final de cada hueso, a veces dos: LArm_037_51.
  let colas = 0; for (const x of [/_\d+$/, /_\d+_\d+$/]) if (articula.filter((n) => x.test(n.getName())).length > articula.length * 0.85) colas++
  const limpio = (n) => { const x = n.getName().replace(/^\d+ /, '').replace(/^ValveBiped\.Bip01_|^bip_|^tr(?=[a-z]+_)/, ''); return x.replace([/$^/, /_\d+$/, /_\d+_\d+$/][colas], '') }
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
  if (!f.pose?.brazoI && !f.deja && !ALA_BRAZO.has(nombre)) {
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
  for (const n of raiz.listNodes()) { const g = f.pose?.[papel.get(n)] || f.pose?.[limpio(n)]; if (g) giraEnMundo(n, g) }

  // Se congela la postura en los vértices y cada hueso secundario pasa su peso al hueso con papel más cercano.
  // Quedan unos 14 huesos sin giro propio en vez de 40-160: pesa menos y todos responden igual a los mismos gestos.
  const quitada = (n, m) => f.quita?.test(n.getName()) || f.quita?.test(m.getName())
  if (papel.size) {
    const peso = new Map(); let total = 0
    for (const n of nodos) { const m = n.getMesh(), J = n.getSkin()?.listJoints(); if (!m || !J || quitada(n, m)) continue; for (const p of m.listPrimitives()) { const JO = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'); if (!JO) continue; for (let i = 0; i < JO.getCount(); i++) { const j = JO.getElement(i, []); W.getElement(i, []).forEach((w, k) => peso.set(J[j[k]], (peso.get(J[j[k]]) || 0) + w)); total++ } } }
    const vale = (n) => n && !papel.has(n) && SUELTO.test(limpio(n)) && !NUNCA.test(limpio(n)), carga = (n) => (peso.get(n) || 0) + n.listChildren().filter((x) => !papel.has(x)).reduce((a, x) => a + carga(x), 0), lista = []
    for (const n of nodos) { if (!vale(n)) continue; let g = 0; for (let x = n.getParentNode(); vale(x); x = x.getParentNode()) g++; if (g === 0 || g === 2) lista.push([n, carga(n) / total]) }
    lista.filter((x) => x[1] > 0.018).sort((a, b) => b[1] - a[1]).slice(0, 9).forEach(([n], i) => papel.set(n, 'm' + (i + 1)))
  }
  const orden = [...papel.keys()].sort((a, b) => nodos.indexOf(a) - nodos.indexOf(b)), puesto = new Map(orden.map((n, i) => [n, i + 1])) // 0 es la raíz
  const dueño = (n) => { for (let x = n; x; x = x.getParentNode()) if (puesto.has(x)) return puesto.get(x); return 0 }
  const piezas = new Map() // material -> { pos, nor, uv, hue, pes, ind }
  for (const n of raiz.listNodes()) {
    const m = n.getMesh(), sk = n.getSkin()
    if (!m || quitada(n, m)) continue
    const J = sk?.listJoints() || [n], ibm = sk?.getInverseBindMatrices()
    const mats = J.map((j, i) => mul(j.getWorldMatrix(), ibm ? ibm.getElement(i, []) : ID)), de = J.map(dueño)
    for (const p of m.listPrimitives()) {
      const mat = p.getMaterial()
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
      const I = p.getIndices(); for (let i = 0; i < I.getCount(); i++) g.ind.push(base + I.getScalar(i))
    }
  }
  // Algunos vienen mirando a otro lado.
  let giraSitio = (p) => p
  if (f.gira) { const [a, b2, c] = f.gira, q = qm(qm(eje(0, a), eje(1, b2)), eje(2, c)), inv = [-q[0], -q[1], -q[2], q[3]], rota = (l) => { for (let i = 0; i < l.length; i += 3) { const r = qm(qm(q, [l[i], l[i + 1], l[i + 2], 0]), inv); l[i] = r[0]; l[i + 1] = r[1]; l[i + 2] = r[2] } }; giraSitio = (p) => { const l = [...p]; rota(l); return l }; for (const g of piezas.values()) { rota(g.pos); rota(g.nor) } }
  // Misma escala para todos: 1 de alto (o de largo), pies en el suelo y centrado.
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
  for (const g of piezas.values()) g.pos.forEach((x, i) => { lo[i % 3] = Math.min(lo[i % 3], x); hi[i % 3] = Math.max(hi[i % 3], x) })
  if (piezas.size === 0) { pendientes.push(nombre); return }
  f.largo = hi[2] - lo[2] > 1.5 * (hi[1] - lo[1])
  const k = 1 / (f.largo ? hi[2] - lo[2] : hi[1] - lo[1]), sin = !papel.size, mitad = (e) => (lo[e] + hi[e]) / 2
  // Sin esqueleto, el centro es el del dibujo; con él, solo si viene muy desplazado de su sitio.
  const cx = sin || Math.abs(mitad(0)) * k > 0.3 ? mitad(0) : 0, centro = f.largo || sin || Math.abs(mitad(2)) * k > 0.6 ? mitad(2) : 0
  const norma = (v) => [(v[0] - cx) * k, (v[1] - lo[1]) * k, (v[2] - centro) * k]

  const out = new Document(), buf = out.createBuffer(), esc = out.createScene()
  const acc = (type, arr) => out.createAccessor().setType(type).setArray(arr).setBuffer(buf)
  const F = sin ? { suelto: nombre in FORMA, ...FORMA[nombre] } : null, nuevoEsq = sin ? inventa(F, norma(lo), norma(hi)) : null
  const mundo = nuevoEsq ? nuevoEsq.h.map((x) => x[2]) : [[0, 0, 0], ...orden.map((n) => norma(giraSitio(n.getWorldTranslation())))]
  const huesos = mundo.map((_, i) => out.createNode('ec_' + (nuevoEsq ? nuevoEsq.h[i][0] : i ? papel.get(orden[i - 1]) : 'raiz')))
  if (nuevoEsq) {
    // Reparte los puntos y, si venía con los brazos en T, se los baja girando desde el hombro.
    for (const [mat, g] of piezas) for (let i = 0; i < g.pos.length; i += 3) {
      const v = norma(g.pos.slice(i, i + 3)), e = nuevoEsq.reparte(v), t = e.reduce((a, b) => a + b[1], 0), w = i / 3 * 4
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
  const inversas = new Float32Array(mundo.flatMap((t) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -t[0], -t[1], -t[2], 1]))
  const piel = out.createSkin().setInverseBindMatrices(acc('MAT4', inversas)); huesos.forEach((h) => piel.addJoint(h))
  const malla = out.createMesh('cuerpo'), trans = out.createExtension(KHRTextureTransform)
  let antes = 0
  for (const [mat, g] of piezas) {
    antes += g.ind.length / 3
    for (let i = 0; i < g.pos.length; i += 3) norma(g.pos.slice(i, i + 3)).forEach((x, e) => (g.pos[i + e] = x))
    const nuevo = out.createMaterial(f.fuego?.test(mat.getName()) ? 'fuego' : 'piel').setDoubleSided(true).setMetallicFactor(0).setBaseColorFactor([...mat.getBaseColorFactor().slice(0, 3), 1])
    const tex = mat.getBaseColorTexture()
    // Patas con la textura rota: se pintan enteras con su propio color más repetido.
    if (tex && f.patas) {
      const { data, info: d } = await sharp(tex.getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true }), bajo = []; for (let i = 0; i < g.pos.length / 3; i++) if (g.pos[i * 3 + 1] < f.patas) bajo.push(i)
      const luz = (i) => { const x = Math.floor((((g.uv[i * 2] % 1) + 1) % 1) * d.width), y = Math.floor((((g.uv[i * 2 + 1] % 1) + 1) % 1) * d.height), o = (y * d.width + x) * 3; return data[o] + data[o + 1] + data[o + 2] }
      const m = [...bajo].sort((a, b) => luz(a) - luz(b))[bajo.length >> 2], uv = [g.uv[m * 2], g.uv[m * 2 + 1]]; for (const i of bajo) { g.uv[i * 2] = uv[0]; g.uv[i * 2 + 1] = uv[1] }
    }
    if (tex && nuevo.getName() !== 'fuego') {
      // Las coordenadas se llevan a 0-1 para poder guardarlas en 2 bytes; la textura deshace el cambio.
      const mn = [1e9, 1e9], mx = [-1e9, -1e9]; g.uv.forEach((x, i) => { mn[i % 2] = Math.min(mn[i % 2], x); mx[i % 2] = Math.max(mx[i % 2], x) })
      const es = [0, 1].map((e) => mx[e] - mn[e] || 1); g.uv = g.uv.map((x, i) => (x - mn[i % 2]) / es[i % 2])
      const im = f.tinte?.[0].test(mat.getName()) ? new Uint8Array(await sharp(tex.getImage()).tint(f.tinte[1]).webp({ quality: 90 }).toBuffer()) : tex.getImage()
      nuevo.setBaseColorTexture(out.createTexture().setImage(im).setMimeType(tex.getMimeType()))
      const de = mat.getBaseColorTextureInfo(), a = nuevo.getBaseColorTextureInfo().setWrapS(de.getWrapS()).setWrapT(de.getWrapT())
      a.setExtension('KHR_texture_transform', trans.createTransform().setOffset(mn).setScale(es))
      if (mat.getAlphaMode() !== 'OPAQUE') nuevo.setAlphaMode('MASK').setAlphaCutoff(0.4)
    }
    malla.addPrimitive(out.createPrimitive().setMaterial(nuevo).setIndices(acc('SCALAR', new Uint32Array(g.ind)))
      .setAttribute('POSITION', acc('VEC3', new Float32Array(g.pos))).setAttribute('NORMAL', acc('VEC3', new Float32Array(g.nor))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(g.uv)))
      .setAttribute('JOINTS_0', acc('VEC4', new Uint8Array(g.hue))).setAttribute('WEIGHTS_0', acc('VEC4', new Float32Array(g.pes))))
  }
  esc.addChild(huesos[0]); esc.addChild(out.createNode('cuerpo').setMesh(malla).setSkin(piel))
  const caras = () => malla.listPrimitives().reduce((a, p) => a + p.getIndices().getCount() / 3, 0)
  await out.transform(weld())
  if (antes > TRIANGULOS) await out.transform(simplify({ simplifier: MeshoptSimplifier, ratio: TRIANGULOS / antes, error: 0.006 }))
  // Los facetados no se dejan reducir: se sueldan por posición y se les calcula la luz de nuevo.
  if (caras() > TRIANGULOS * 1.6) {
    malla.listPrimitives().forEach((p) => { p.setAttribute('NORMAL', null); if (!p.getMaterial().getBaseColorTexture()) p.setAttribute('TEXCOORD_0', null) })
    await out.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: TRIANGULOS / caras(), error: 0.02 }), normals({ overwrite: true }), weld())
  }
  await out.transform(dedup(), prune({ keepLeaves: true, keepAttributes: true }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 72 }), reorder({ encoder: MeshoptEncoder }),
    quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }))
  out.createExtension(EXTTextureWebP).setRequired(true)
  out.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
  const sale = await io.writeBinary(out)
  const archivo = nombre.toLowerCase() + '.glb'
  writeFileSync(DESTINO + archivo, sale)
  indice[nombre] = { archivo, v: createHash('sha1').update(sale).digest('hex').slice(0, 8), peso: sale.length, num: P[nombre][1], alto: altura(nombre), ...(f.largo ? { largo: true } : {}), ...(FLOTAN.has(nombre) || VUELAN.has(nombre) || nombre.startsWith('Basculegion') ? { flota: 0.45 } : {}), ...(nuevoEsq?.cuatro ? { cuatro: true } : {}), ...(ALA_BRAZO.has(nombre) ? { alas: true } : {}), fuente: archivoFuente, ...(autor ? { autor } : {}) }
  console.log(nombre.padEnd(20), (bruto.length / 1024).toFixed(0).padStart(5), 'KB →', (sale.length / 1024).toFixed(0).padStart(4), 'KB ·', antes, '→', Math.round(caras()), '· huesos', huesos.length - 1, sin ? 'inventados' : '', f.pose && !RETOQUES[nombre] ? '· brazos bajados' : '')
}
// Altura real, de Pokémon Showdown (hace falta npm ci en combates/).
const altura = await import('../../combates/node_modules/pokemon-showdown/dist/sim/index.js').then((m) => (n) => (m.Dex || m.default.Dex).species.get(n).heightm).catch(() => (console.log('Sin alturas: falta npm ci en combates/'), () => undefined))
const cola = [...LISTA]
await Promise.all([1, 2, 3].map(async () => { while (cola.length) { const n = cola.shift(); try { await uno(n) } catch (e) { pendientes.push(n); console.log(n, 'FALLO', e.message.slice(0, 120)) } } }))
writeFileSync(previo, '{\n' + Object.keys(indice).sort().map((k) => JSON.stringify(k) + ':' + JSON.stringify(indice[k])).join(',\n') + '\n}\n')
const total = Object.values(indice).reduce((s, x) => s + x.peso, 0)
console.log(Object.keys(indice).length, 'modelos,', (total / 1048576).toFixed(1), 'MB. Pendientes (se ven en 2D):', pendientes.length, pendientes.sort().join(' '))
