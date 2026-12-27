// Suaviza los modelos que venían con una cara plana por triángulo (se veían a facetas) y junta los puntos repetidos: se ven redondos y pesan menos.
// node suaviza.mjs [Nombre[:ángulo] …]   Sin nombres, los de la lista. El ángulo es a partir del cual una arista se respeta (62 si no se dice).
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { prune, reorder, weld } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
// Normales suaves en todo el documento: cada punto toma la media de las caras que tocan ahí, sin pasar de la arista.
export function redondea(doc, grados = 62) {
  const tope = Math.cos((grados * Math.PI) / 180)
  for (const m of doc.getRoot().listMeshes()) {
    const caras = new Map(), P = m.listPrimitives(), k = (a, i) => a[i * 3] + ',' + a[i * 3 + 1] + ',' + a[i * 3 + 2], fuera = []
    for (const p of P) { const V = p.getAttribute('POSITION').getArray(), I = p.getIndices()?.getArray(), c = I ? I.length : V.length / 3; for (let t = 0; t < c; t += 3) { const [a, b, d] = [0, 1, 2].map((x) => (I ? I[t + x] : t + x)), u = [0, 1, 2].map((x) => V[b * 3 + x] - V[a * 3 + x]), v = [0, 1, 2].map((x) => V[d * 3 + x] - V[a * 3 + x]), x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z); if (l) for (const i of [a, b, d]) { const e = k(V, i); (caras.get(e) || caras.set(e, []).get(e)).push([x, y, z, l]) } } }
    for (const p of P) {
      const V = p.getAttribute('POSITION').getArray(), A = p.getAttribute('NORMAL'), n1 = V.length / 3, S = new Int8Array(n1 * 3), e = []
      for (let i = 0; i < n1; i++) { A.getElement(i, e); const l0 = Math.hypot(...e) || 1; let x = 0, y = 0, z = 0; for (const c of caras.get(k(V, i)) || []) if ((c[0] * e[0] + c[1] * e[1] + c[2] * e[2]) / (c[3] * l0) > tope) { x += c[0]; y += c[1]; z += c[2] } const l = Math.hypot(x, y, z), r = l ? [x / l, y / l, z / l] : e.map((w) => w / l0); for (let q2 = 0; q2 < 3; q2++) S[i * 3 + q2] = Math.round(Math.max(-1, Math.min(1, r[q2])) * 127) }
      fuera.push(doc.createAccessor().setType('VEC3').setArray(S).setNormalized(true).setBuffer(A.getBuffer()))
    }
    P.forEach((p, i) => p.setAttribute('NORMAL', fuera[i]))
  }
}
const LISTA = 'Conkeldurr Annihilape Delphox-Mega Reuniclus Feraligatr-Mega Eelektross-Mega Hatterene Politoed Farigiraf Pelipper Skeledirge Floette-Mega Flygon Greninja-Mega Kingambit Sandaconda Beartic Empoleon Lycanroc-Dusk Greninja Greninja-Bond Garganacl:35 Malamar-Mega Staraptor Araquanid Ceruledge:50 Excadrill-Mega:50 Kecleon Raichu-Mega-X Dragonite Golurk:38 Tsareena Cofagrigus:50 Banette Infernape Toxicroak Kangaskhan-Mega'.split(' ')
if (process.argv[1]?.endsWith('suaviza.mjs')) await todo()
async function todo() {
const D = new URL('../../combate3d/modelos/', import.meta.url), J = JSON.parse(readFileSync(new URL('modelos.json', D), 'utf8')), que = process.argv.slice(2).length ? process.argv.slice(2) : LISTA
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]); const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
let antes = 0, ahora = 0
for (const q of que) {
  const [n, grados = 62] = q.split(':'), f = J[n]; if (!f) { console.log('no existe', n); continue } const ruta = new URL(f.archivo, D), crudo = readFileSync(ruta), doc = await io.readBinary(new Uint8Array(crudo)); let p0 = 0, p1 = 0
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) p0 += p.getAttribute('POSITION').getCount()
  redondea(doc, +grados)
  await doc.transform(weld(), prune({ keepLeaves: true, keepAttributes: true }), reorder({ encoder: MeshoptEncoder })); for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) p1 += p.getAttribute('POSITION').getCount()
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE }); const s = await io.writeBinary(doc); writeFileSync(ruta, s); antes += crudo.length; ahora += s.length; f.v = createHash('sha1').update(s).digest('hex').slice(0, 8); f.peso = s.length
  console.log(`${n} ${p0} → ${p1} puntos · ${Math.round(crudo.length / 1024)} → ${Math.round(s.length / 1024)} KB`)
}
writeFileSync(new URL('modelos.json', D), '{\n' + Object.entries(J).map(([n, f]) => JSON.stringify(n) + ':' + JSON.stringify(f)).join(',\n') + '\n}\n'); console.log(`en total ${Math.round(antes / 1024)} → ${Math.round(ahora / 1024)} KB`)
}
