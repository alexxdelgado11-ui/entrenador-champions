// Acerca los colores de los modelos a los de su dibujo oficial. Muchos vienen de fuentes con la textura gris, lavada o de otra variante.
// Uso: node colores.mjs medida.json [--salida=carpeta] [--modelos=carpeta] [nombres…]. La medida la hace combates/colores-3d.mjs. Va siempre DESPUÉS de modelos.mjs: rehacer un modelo le devuelve su color de origen.
// Empareja cada color importante del modelo con el que le toca en el dibujo (tono, luz y cuánto ocupa) y mueve solo esos, con transición suave. Si no mejora de verdad, no lo toca.
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'
import sharp from 'sharp'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const arg = (k) => process.argv.find((x) => x.startsWith('--' + k + '='))?.slice(k.length + 3), MOD = (arg('modelos') || fileURLToPath(new URL('../../combate3d/modelos', import.meta.url))).replace(/[\\/]?$/, '/'), SAL = (arg('salida') || MOD).replace(/[\\/]?$/, '/'), [medida, ...ped] = process.argv.slice(2).filter((x) => !x.startsWith('--')); mkdirSync(SAL, { recursive: true })
const MED = JSON.parse(readFileSync(medida, 'utf8')), indice = JSON.parse(readFileSync(MOD + 'modelos.json', 'utf8')), destino = existsSync(SAL + 'modelos.json') ? JSON.parse(readFileSync(SAL + 'modelos.json', 'utf8')) : {}
// Aquí el emparejado se equivoca y su color de origen es mejor. Ni esto ni los pares a mano valen para los modelos propios, que ya traen los colores del juego.
const IGUAL = new Set('Bellibolt Lucario-Mega-Z Chesnaught-Mega Glimmora Greninja-Mega Vivillon'.split(' '))
// Propios que se quedan con el color del juego: el humo del dibujo de uno le volvía beige el metal, y al otro le apagaba el azul.
const JUEGO = new Set('Heatran-Mega Metagross-Mega'.split(' '))
// Rotom con electrodoméstico: la fuente los trae rosas y son naranjas.
const ROTOM = [[[254, 71, 116], [250, 128, 54]], [[235, 60, 100], [240, 112, 44]], [[213, 86, 116], [230, 104, 46]], [[251, 184, 176], [255, 214, 170]], [[221, 156, 167], [250, 190, 140]]]
// A mano, cuando la fuente trae otra variante: [de, a] en RGB.
const PARES = {
  'Rotom-Heat': [...ROTOM, [[235, 199, 170], [222, 92, 80]]], 'Rotom-Fan': [...ROTOM, [[234, 197, 171], [253, 216, 86]]], 'Rotom-Frost': [...ROTOM, [[235, 199, 170], [160, 160, 222]]], 'Rotom-Mow': ROTOM,
  Dragalge: [[[140, 98, 89], [152, 91, 69]], [[220, 108, 132], [244, 48, 58]], [[196, 159, 211], [214, 146, 208]], [[168, 128, 150], [202, 135, 196]]],
  Morpeko: [[[99, 26, 125], [250, 238, 150]], [[92, 37, 116], [250, 238, 150]], [[86, 56, 104], [214, 204, 131]], [[40, 10, 53], [60, 44, 30]], [[218, 4, 3], [40, 32, 32]], [[84, 81, 93], [86, 89, 89]]],
  Hippowdon: [[[88, 103, 119], [203, 172, 34]], [[137, 149, 167], [226, 198, 74]], [[53, 59, 68], [99, 104, 107]], [[3, 6, 9], [6, 6, 6]]],
  Toxicroak: [[[86, 122, 170], [53, 156, 192]], [[131, 166, 218], [86, 200, 236]], [[255, 0, 0], [249, 71, 107]], [[204, 85, 73], [249, 84, 110]], [[86, 106, 136], [37, 108, 135]]],
  Snorlax: [[[18, 85, 90], [0, 106, 142]], [[187, 171, 147], [250, 243, 228]], [[154, 139, 103], [216, 207, 188]], [[73, 101, 89], [70, 120, 140]]],
  Abomasnow: [[[172, 179, 181], [246, 247, 248]], [[132, 137, 139], [204, 206, 213]], [[59, 117, 105], [62, 122, 128]]],
  Meowscarada: [[[25, 37, 13], [38, 118, 54]], [[104, 117, 92], [70, 160, 86]], [[183, 196, 170], [226, 246, 212]]],
  'Excadrill-Mega': [[[133, 134, 136], [214, 210, 206]], [[86, 20, 20], [226, 84, 70]], [[101, 53, 54], [216, 91, 91]], [[27, 19, 18], [80, 64, 60]]],
  'Swampert-Mega': [[[70, 116, 155], [62, 146, 206]], [[43, 83, 124], [50, 116, 168]], [[183, 44, 37], [240, 70, 56]]],
  Polteageist: [[[86, 87, 88], [222, 226, 230]], [[75, 102, 100], [150, 214, 218]], [[135, 137, 135], [240, 242, 244]], [[107, 139, 135], [103, 184, 183]], [[87, 75, 40], [240, 200, 96]], [[118, 101, 55], [250, 217, 115]], [[108, 67, 117], [135, 75, 152]], [[120, 87, 103], [164, 92, 184]]],
}
const lin = (x) => ((x /= 255) > 0.04045 ? ((x + 0.055) / 1.055) ** 2.4 : x / 12.92), F = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), G = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787)
const lab = (r, g, b) => { r = lin(r); g = lin(g); b = lin(b); const x = F((r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047), y = F(r * 0.2126 + g * 0.7152 + b * 0.0722), z = F((r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)] }
const rgb = (L, a, b) => { const y = (L + 16) / 116, X = G(y + a / 500) * 0.95047, Y = G(y), Z = G(y - b / 200) * 1.08883; return [X * 3.2406 - Y * 1.5372 - Z * 0.4986, -X * 0.9689 + Y * 1.8758 + Z * 0.0415, X * 0.0557 - Y * 0.204 + Z * 1.057].map((v) => Math.max(0, Math.min(255, 255 * (v > 0.0031308 ? 1.055 * v ** (1 / 2.4) - 0.055 : 12.92 * v)))) }
const dist = (a, b) => Math.hypot((a[0] - b[0]) * 0.45, a[1] - b[1], a[2] - b[2]), error = (A, B) => { const m = (X, Y) => X.reduce((s, x) => s + x[1] * Math.min(...Y.map((y) => dist(x[0], y[0]))), 0) / X.reduce((s, x) => s + x[1], 0); return (m(A, B) + m(B, A)) / 2 }
export function pares(m, mano) {
  const A = m.oficial.map((x) => [lab(...x), x[3]]), B = m.modelo.map((x) => [lab(...x), x[3]])
  if (mano) return { P: mano.map(([a, b]) => { const x = lab(...a), y = lab(...b); return [x, y.map((v, e) => v - x[e])] }), antes: error(A, B), queda: null }
  const P = B.map(([b, w]) => {
    const cb = Math.hypot(b[1], b[2]); let mejor = null, co = 1e9
    for (const [a, v] of A) { const ca = Math.hypot(a[1], a[2]), cos = cb && ca ? (a[1] * b[1] + a[2] * b[2]) / (ca * cb) : 1, tono = cb > 7 && ca > 7 ? 55 * (1 - cos) * Math.min(1, Math.min(ca, cb) / 22) : Math.max(0, Math.abs(ca - cb) - 14) * 0.9, c = 0.55 * Math.abs(a[0] - b[0]) + tono + 0.22 * Math.abs(ca - cb) + 9 * Math.abs(v - w); if (c < co) { co = c; mejor = a } }
    // Los casi negros y casi blancos se quedan donde están: son líneas, pupilas y dientes.
    const k = co > 34 || b[0] < 14 ? 0 : b[0] > 93 && cb < 5 ? 0.25 : 1; return [b, [0.62 * k * (mejor[0] - b[0]), 0.9 * k * (mejor[1] - b[1]), 0.9 * k * (mejor[2] - b[2])]]
  }), C = B.map(([b, w], i) => [b.map((x, e) => x + P[i][1][e]), w])
  return { P, antes: error(A, B), queda: error(A, C) }
}
// Tabla de 32×32×32 con el cambio de cada color: así cuesta lo mismo una textura que diez.
function tabla(P) { const T = new Float32Array(32768 * 3), s2 = 2 * 13 * 13; for (let i = 0; i < 32768; i++) { const c = lab(((i >> 10) & 31) * 8 + 4, ((i >> 5) & 31) * 8 + 4, (i & 31) * 8 + 4); let s = 0, d = [0, 0, 0]; for (const [b, m] of P) { const w = Math.exp(-((c[0] - b[0]) ** 2 * 0.5 + (c[1] - b[1]) ** 2 + (c[2] - b[2]) ** 2) / s2); s += w; for (let e = 0; e < 3; e++) d[e] += m[e] * w } const f = s > 1e-4 ? Math.min(1, s * 1.6) / s : 0; for (let e = 0; e < 3; e++) T[i * 3 + e] = d[e] * f } return T }
const cambia = (T, r, g, b) => { const v = [r, g, b].map((x) => Math.max(0, Math.min(30.999, (x - 4) / 8))), i = v.map((x) => x | 0), f = v.map((x, e) => x - i[e]), d = [0, 0, 0]; for (let k = 0; k < 8; k++) { const w = (k & 1 ? f[0] : 1 - f[0]) * (k & 2 ? f[1] : 1 - f[1]) * (k & 4 ? f[2] : 1 - f[2]); if (!w) continue; const q = (((i[0] + (k & 1)) << 10) | ((i[1] + ((k >> 1) & 1)) << 5) | (i[2] + ((k >> 2) & 1))) * 3; for (let e = 0; e < 3; e++) d[e] += T[q + e] * w } const c = lab(r, g, b); return rgb(Math.max(0, Math.min(100, c[0] + d[0])), c[1] + d[1], c[2] + d[2]) }
if (medida) {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]); const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder }); let n = 0
  for (const nom of ped.length ? ped : Object.keys(MED)) {
    const m = MED[nom], x = indice[nom], propio = x?.fuente?.startsWith('propio/'); if (!m || !x || x.figura || (!propio && IGUAL.has(nom)) || (propio && JUEGO.has(nom)) || (x.color && MOD === SAL)) continue
    const { P, antes, queda } = pares(m, propio ? null : PARES[nom]); if (queda !== null && (antes < 5 || antes - queda < 1.2)) continue
    const doc = await io.read(MOD + x.archivo), T = tabla(P), srgb = (v) => 255 * (v > 0.0031308 ? 1.055 * v ** (1 / 2.4) - 0.055 : 12.92 * v)
    for (const t of doc.getRoot().listTextures()) { const { data: d, info } = await sharp(t.getImage()).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); for (let i = 0; i < d.length; i += 4) { const c = cambia(T, d[i], d[i + 1], d[i + 2]); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2] } t.setImage(new Uint8Array(await sharp(d, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 80 }).toBuffer())).setMimeType('image/webp') }
    for (const v of doc.getRoot().listMaterials()) if (!v.getBaseColorTexture() && v.getName() !== 'fuego') { const f = v.getBaseColorFactor(); v.setBaseColorFactor([...cambia(T, ...f.slice(0, 3).map(srgb)).map(lin), f[3]]) }
    const b = await io.writeBinary(doc); writeFileSync(SAL + x.archivo, b); destino[nom] = { ...x, v: createHash('sha1').update(b).digest('hex').slice(0, 8), peso: b.length, color: true }; n++; if (process.env.VER) console.log(nom, antes.toFixed(1), '→', queda?.toFixed(1) ?? 'a mano')
  }
  writeFileSync(SAL + 'modelos.json', '{\n' + Object.keys(destino).sort().map((k) => JSON.stringify(k) + ':' + JSON.stringify(destino[k])).join(',\n') + '\n}\n'); console.log(n, 'modelos con el color corregido')
}
