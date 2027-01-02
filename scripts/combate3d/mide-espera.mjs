// Mide la animación de reposo de cada modelo: cuánto dura y cuánto se mueve. Dice quién repite demasiado pronto y quién parece una estatua.
// node scripts/combate3d/mide-espera.mjs [modelos|modelos3ds] [salida.json]
import { readFileSync, writeFileSync } from 'node:fs'
import { MeshoptDecoder } from 'meshoptimizer'

const juego = process.argv[2] || 'modelos', R = new URL(`../../combate3d/${juego}/`, import.meta.url), F = JSON.parse(readFileSync(new URL('modelos.json', R)))
await MeshoptDecoder.ready
const TIPO = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, N = { SCALAR: 1, VEC3: 3, VEC4: 4 }, DIV = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }
function lee(j, bin, i) {
  const a = j.accessors[i], v = j.bufferViews[a.bufferView], x = v.extensions?.EXT_meshopt_compression, n = N[a.type], C = TIPO[a.componentType]
  let b, paso = v.byteStride || n * C.BYTES_PER_ELEMENT
  if (x) { b = new Uint8Array(x.count * x.byteStride); MeshoptDecoder.decodeGltfBuffer(b, x.count, x.byteStride, bin.subarray(x.byteOffset || 0, (x.byteOffset || 0) + x.byteLength), x.mode, x.filter); paso = x.byteStride } else b = bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength)
  const D = new DataView(b.buffer, b.byteOffset, b.byteLength), pon = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType], s = new Float32Array(a.count * n)
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) { const y = D[pon]((a.byteOffset || 0) + k * paso + c * C.BYTES_PER_ELEMENT, true); s[k * n + c] = a.normalized ? Math.max(-1, y / DIV[a.componentType]) : y }
  return s
}
const filas = []
for (const [nombre, f] of Object.entries(F)) {
  const b = readFileSync(new URL(f.archivo, R)), l = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + l)), bin = b.subarray(28 + l), c = j.animations?.find((a) => a.name === 'espera')
  if (!c) { filas.push({ nombre, dura: 0, mueve: 0, huesos: 0 }); continue }
  let dura = 0, mueve = 0, huesos = 0
  for (const ch of c.channels) {
    const s = c.samplers[ch.sampler], t = lee(j, bin, s.input); dura = Math.max(dura, t[t.length - 1]); if (ch.target.path !== 'rotation') continue
    const q = lee(j, bin, s.output); let m = 0; for (let k = 4; k < q.length; k += 4) m = Math.max(m, 2 * Math.acos(Math.min(1, Math.abs(q[0] * q[k] + q[1] * q[k + 1] + q[2] * q[k + 2] + q[3] * q[k + 3])))) // mayor giro respecto al primer cuadro
    m *= 57.3; if (m > 1) huesos++; mueve = Math.max(mueve, m)
  }
  filas.push({ nombre, dura: +dura.toFixed(2), mueve: +mueve.toFixed(1), huesos })
}
const pc = (l) => `${l.length} (${Math.round((l.length / filas.length) * 100)} %)`, con = filas.filter((x) => x.dura)
console.log(juego, 'modelos', filas.length)
console.log('sin animación propia', pc(filas.filter((x) => !x.dura)))
for (const [a, b] of [[0, 1.5], [1.5, 2.5], [2.5, 4], [4, 99]]) console.log(`ciclo de ${a} a ${b} s`, pc(con.filter((x) => x.dura > a && x.dura <= b)))
console.log('casi quietos (menos de 4 grados)', pc(con.filter((x) => x.mueve < 4)), con.filter((x) => x.mueve < 4).slice(0, 30).map((x) => x.nombre).join(', '))
if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(filas))
