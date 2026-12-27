// Indeedee hembra. No hay modelo suyo en las fuentes: se saca del macho, como en su dibujo oficial.
// Su peinado es el de él del revés (los rizos cuelgan a los lados), el cuerpo es más redondo y lleva la barriga, la cara y los pies pintados de otra manera.
// Uso: node indeedee-f.mjs [--salida=carpeta]. Sin salida, escribe en combate3d/modelos y actualiza modelos.json. Si se rehace Indeedee, volver a pasarlo.
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression, EXTTextureWebP } from '@gltf-transform/extensions'
import { dequantize, prune, quantize, reorder } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'
import sharp from 'sharp'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { readFileSync, writeFileSync } from 'node:fs'
const MOD = fileURLToPath(new URL('../../combate3d/modelos/', import.meta.url)), SAL = process.argv.find((x) => x.startsWith('--salida='))?.slice(9).replace(/[\\/]?$/, '/') || MOD
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }), doc = await io.read(MOD + 'indeedee.glb')
await doc.transform(dequantize({ pattern: /^(POSITION|NORMAL|TEXCOORD_0)$/ }))
const prims = doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives()), [cuerpo, ...ojos] = prims, piel = doc.getRoot().listSkins()[0].listJoints().map((j) => j.getName().replace('ec_', ''))
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k) }
const P = Float32Array.from(cuerpo.getAttribute('POSITION').getArray()), N = Float32Array.from(cuerpo.getAttribute('NORMAL').getArray()), UV = cuerpo.getAttribute('TEXCOORD_0').getArray(), I = cuerpo.getIndices().getArray(), n = P.length / 3
// Trozos sueltos de la malla: pelo, cabeza, cuerpo y brazos
const pa = [...Array(n).keys()], raiz = (x) => { while (pa[x] !== x) x = pa[x] = pa[pa[x]]; return x }, por = new Map()
for (let i = 0; i < n; i++) { const k = [0, 1, 2].map((e) => P[i * 3 + e].toFixed(3)).join(); por.has(k) ? (pa[raiz(i)] = raiz(por.get(k))) : por.set(k, i) }
for (let i = 0; i < I.length; i += 3) { pa[raiz(I[i])] = raiz(I[i + 1]); pa[raiz(I[i + 1])] = raiz(I[i + 2]) }
const caja = new Map(); for (let i = 0; i < n; i++) { const r = raiz(i), c = caja.get(r) || caja.set(r, { n: 0, a: [9, 9, 9], b: [-9, -9, -9] }).get(r); c.n++; for (let e = 0; e < 3; e++) { c.a[e] = Math.min(c.a[e], P[i * 3 + e]); c.b[e] = Math.max(c.b[e], P[i * 3 + e]) } }
const tipo = [...Array(n).keys()].map((i) => { const c = caja.get(raiz(i)); return c.b[1] > 0.9 ? 'pelo' : c.a[1] < -0.9 ? 'cuerpo' : c.a[0] < 0 && c.b[0] > 0 ? 'cabeza' : 'brazo' })
const P0 = Float32Array.from(P) // para saber de qué color era cada punto
// El pelo: media vuelta alrededor de su centro, un poco más abierto y pegado a la cabeza.
const J = cuerpo.getAttribute('JOINTS_0').getArray().slice(), W = Float32Array.from({ length: n * 4 }, (_, i) => cuerpo.getAttribute('WEIGHTS_0').getElement(i >> 2, [])[i & 3]), hueso = (x) => piel.indexOf(x)
for (let i = 0; i < n; i++) if (tipo[i] === 'pelo') {
  const s = Math.sign(P[i * 3]), cx = s * 0.33, cy = 0.68, q = s * 0.34, C = Math.cos(q), D = Math.sin(q), gira = (x, y) => [x * C - y * D, x * D + y * C], px = s * 0.16, py = 0.92
  let [x, y] = gira(2 * cx - P[i * 3] - px, 2 * cy - P[i * 3 + 1] - py); P[i * 3] = px + s * 0.03 + x * 0.94; P[i * 3 + 1] = py - 0.13 + y * 0.94;[x, y] = gira(-N[i * 3], -N[i * 3 + 1]); N[i * 3] = x; N[i * 3 + 1] = y
  const w = 0.55 * lim((0.8 - P[i * 3 + 1]) / 0.5); J.set([hueso('cabeza'), hueso(s > 0 ? 'm2' : 'm1'), 0, 0], i * 4); W.set([1 - w, w, 0, 0], i * 4)
}
// El cuerpo: del faldón con canto a una pera redonda.
const PERFIL = [[0.16, 0.1], [0.05, 0.15], [-0.08, 0.235], [-0.22, 0.325], [-0.36, 0.365], [-0.5, 0.345], [-0.62, 0.28], [-0.7, 0.23]], perfil = (y) => { for (let k = 1; k < PERFIL.length; k++) if (y >= PERFIL[k][0]) { const [a, ra] = PERFIL[k - 1], [b, rb] = PERFIL[k], t = (y - b) / (a - b), u = t * t * (3 - 2 * t); return rb + (ra - rb) * (0.5 * t + 0.5 * u) } return PERFIL.at(-1)[1] }
const eje = (y) => 0.0 - 0.02 * S(0.1, -0.4, y), cola = (i) => P0[i * 3 + 2] < -0.3 && P0[i * 3 + 1] > -0.22
const filas = []; for (let i = 0; i < n; i++) if (tipo[i] === 'cuerpo' && !cola(i)) { const y = P0[i * 3 + 1], r = Math.hypot(P0[i * 3], P0[i * 3 + 2] - eje(y)); const g = filas.find((q) => Math.abs(q[0] - y) < 0.022); g ? (g[1] = Math.max(g[1], r)) : filas.push([y, r]) } filas.sort((a, b) => a[0] - b[0])
const ancho = (y) => { let k = filas.findIndex((q) => q[0] >= y); if (k <= 0) return filas[Math.max(0, k)][1]; const [a, ra] = filas[k - 1], [b, rb] = filas[k]; return ra + ((rb - ra) * (y - a)) / (b - a) }
for (let i = 0; i < n; i++) if (tipo[i] === 'cuerpo') { const y = P0[i * 3 + 1], k = S(-0.74, -0.64, y) * S(0.16, 0.08, y); if (!k || cola(i)) continue; const e = lim(perfil(y) / ancho(y), 0.6, 2.2), f = 1 + (e - 1) * k; P[i * 3] *= f; P[i * 3 + 2] = eje(y) + (P0[i * 3 + 2] - eje(y)) * f }
const suma = new Map(), clave = (i) => tipo[i] + [0, 1, 2].map((e) => P[i * 3 + e].toFixed(3)).join(); for (let k = 0; k < I.length; k += 3) { const [a, b, d] = [I[k], I[k + 1], I[k + 2]], v = (i, e) => P[i * 3 + e], u = [0, 1, 2].map((e) => v(b, e) - v(a, e)), w = [0, 1, 2].map((e) => v(d, e) - v(a, e)), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const i of [a, b, d]) { const g = suma.get(clave(i)) || suma.set(clave(i), [0, 0, 0]).get(clave(i)); m.forEach((x, e) => (g[e] += x)) } }
for (let i = 0; i < n; i++) { const g = suma.get(clave(i)); if (!g) continue; const l = Math.hypot(...g) || 1; for (let e = 0; e < 3; e++) N[i * 3 + e] = g[e] / l }
for (const [k, v] of [['POSITION', P], ['NORMAL', N]]) cuerpo.getAttribute(k).setArray(v)
cuerpo.getAttribute('JOINTS_0').setArray(J); cuerpo.getAttribute('WEIGHTS_0').setNormalized(false).setArray(W)
// Ojos más grandes y redondos, sin párpado que los corte
for (const o of ojos) { const A = o.getAttribute('POSITION'), V = Float32Array.from(A.getArray()), m = V.length / 3; let cx = 0, cy = 0; for (let i = 0; i < m; i++) { cx += V[i * 3] / m; cy += V[i * 3 + 1] / m } for (let i = 0; i < m; i++) { const x = V[i * 3] - cx, y = V[i * 3 + 1] - cy; V[i * 3] = cx * 1.03 + x * 1.18; V[i * 3 + 1] = cy + 0.012 + y * 1.42; V[i * 3 + 2] += 0.014 - 0.9 * y * y } A.setArray(V) }
// ---- Pintura: cada punto de la textura se pinta según el sitio del cuerpo que cubre ----
const L = 1024, tx = cuerpo.getMaterial().getBaseColorTexture(), tr = cuerpo.getMaterial().getBaseColorTextureInfo().getExtension('KHR_texture_transform'), of = tr?.getOffset() || [0, 0], es = tr?.getScale() || [1, 1]
const viejo = await sharp(Buffer.from(tx.getImage())).resize(L, L, { kernel: 'cubic' }).removeAlpha().raw().toBuffer(), sale = Buffer.from(viejo), hecho = new Uint8Array(L * L)
const OSC = [84, 78, 118], BLA = [244, 241, 247], LILA = [172, 166, 205], MAG = [214, 74, 232], NEG = [58, 44, 66], mez = (a, b, k) => a.map((x, e) => x + (b[e] - x) * k), dentro = (x, y, cx, cy, rx, ry, q = 0) => { const c = Math.cos(q), s = Math.sin(q), u = (x - cx) * c + (y - cy) * s, v = -(x - cx) * s + (y - cy) * c; return Math.hypot(u / rx, v / ry) }
const pinta = (t, x, y, z, nz) => {
  if (t === 'pelo') return LILA
  if (t === 'cabeza') {
    if (y < 0.17 && z < 0.25 && y < 0.145) return BLA // el cuello
    let c = OSC; if (z < 0.06) return c; const a = Math.abs(x), B = 0.02
    const ojo = dentro(a, y, 0.158, 0.3, 0.098, 0.15, -0.12), hocico = dentro(a, y, 0, 0.17, 0.2, 0.082), moflete = dentro(a, y, 0.225, 0.222, 0.09, 0.05, 0.6), punta = dentro(a, y, 0.265, 0.262, 0.055, 0.02, 0.75)
    const k = Math.max(...[[ojo, 0.1], [hocico, 0.1], [moflete, 0.12], [punta, 0.2]].map(([d, b]) => 1 - S(1 - b, 1 + b, d))); c = mez(OSC, BLA, k)
    const ceja = a > 0.058 && a < 0.128 && y > 0.432 && y < 0.432 + Math.min((a - 0.05) * 3, 0.062 - (a - 0.058) * 0.75); // triangulito
    if (ceja) c = MAG
    const boca = Math.abs(y - (0.168 + (a < 0.045 ? a * 0.45 : 9))) < 0.0065; if (boca) c = NEG
    return c
  }
  if (t === 'brazo') { const r = Math.abs(x); return mez(OSC, BLA, S(0.4, 0.42, r + (-y - 0.3) * 0.35)) }
  if (z < -0.28 && y > -0.24) return mez(OSC, BLA, S(-0.13, -0.1, y)) // la cola
  if (y > 0.0) return mez(OSC, BLA, Math.max(S(-0.02, 0.03, z), S(0.09, 0.12, y))) // la pechera
  if (y < -0.8) return mez(OSC, BLA, S(-0.845, -0.865, y)) // los pies
  const an = Math.atan2(Math.abs(x), z) // 0: delante; se cierra hacia los lados, con dientes en el borde
  const borde = 1.62 - 1.1 * S(-0.32, -0.66, y) + 0.09 * Math.abs(((y * 9) % 1) - 0.5), bajo = -0.66 - 0.0 * x; return mez(OSC, BLA, (1 - S(borde - 0.05, borde + 0.05, an)) * S(bajo - 0.012, bajo + 0.012, y + 0.12 * x * x))
}
const luz = (k) => { const c = [0, 1, 2].map((e) => viejo[k * 3 + e]), l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11, base = l > 195 ? 222 : l > 125 ? 166 : 88; return lim(l / base, 0.86, 1.06) }
for (let f = 0; f < I.length; f += 3) {
  const v = [I[f], I[f + 1], I[f + 2]], q = v.map((i) => [(UV[i * 2] * es[0] + of[0]) * L, (UV[i * 2 + 1] * es[1] + of[1]) * L]), [a, b, c] = q, d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (!d) continue
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]) - 3)), x1 = Math.min(L - 1, Math.ceil(Math.max(a[0], b[0], c[0]) + 3)), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]) - 3)), y1 = Math.min(L - 1, Math.ceil(Math.max(a[1], b[1], c[1]) + 3)), t = tipo[v[0]], mg = 3 * Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(b[0] - c[0], b[1] - c[1]), Math.hypot(c[0] - a[0], c[1] - a[1])) / Math.abs(d)
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let u = ((b[1] - c[1]) * (x + 0.5 - c[0]) + (c[0] - b[0]) * (y + 0.5 - c[1])) / d, w = ((c[1] - a[1]) * (x + 0.5 - c[0]) + (a[0] - c[0]) * (y + 0.5 - c[1])) / d, r = 1 - u - w; const den = u >= 0 && w >= 0 && r >= 0, k = y * L + x; if (!den && (u < -mg || w < -mg || r < -mg || hecho[k])) continue; if (den && hecho[k] === 2) continue
    const p = [0, 1, 2].map((e) => P[v[0] * 3 + e] * u + P[v[1] * 3 + e] * w + P[v[2] * 3 + e] * r), g = luz(k), col = pinta(t, p[0], p[1], p[2]); for (let e = 0; e < 3; e++) sale[k * 3 + e] = lim(Math.round(col[e] * g), 0, 255); hecho[k] = den ? 2 : 1
  }
}
tx.setImage(await sharp(sale, { raw: { width: L, height: L, channels: 3 } }).webp({ quality: 78 }).toBuffer()).setMimeType('image/webp')
await doc.transform(prune({ keepLeaves: true, keepAttributes: true }), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }))
doc.createExtension(EXTTextureWebP).setRequired(true); doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
const b = Buffer.from(await io.writeBinary(doc)); writeFileSync(SAL + 'indeedee-f.glb', b)
if (SAL === MOD) { const t = readFileSync(MOD + 'modelos.json', 'utf8'), l = t.split('\n'), i = l.findIndex((x) => x.startsWith('"Indeedee-F":')), f = JSON.parse(l[i].trim().replace(/^"[^"]+":/, '').replace(/,$/, '')); l[i] = '"Indeedee-F":' + JSON.stringify({ ...f, v: createHash('sha1').update(b).digest('hex').slice(0, 8), peso: b.length }) + (/,\s*$/.test(l[i]) ? ',' : '') + (l[i].endsWith('\r') ? '\r' : ''); writeFileSync(MOD + 'modelos.json', l.join('\n')) }
console.log('Indeedee-F', (b.length / 1024).toFixed(0), 'KB')
