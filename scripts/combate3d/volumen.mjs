// Figura con volumen a partir de un dibujo recortado: la usan los Pokémon sin modelo (figuras.mjs) y los entrenadores (entrenadores.mjs).
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression, EXTTextureWebP } from '@gltf-transform/extensions'
import { quantize, reorder } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'
import sharp from 'sharp'
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
const S = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
// Scale2x: dobla el tamaño siguiendo las líneas del dibujo en vez de emborronarlo.
export function doble({ d, w, h }) {
  const o = Buffer.alloc(w * h * 16), P = (x, y) => (Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))) * 4, ig = (a, b) => (d[a + 3] < 128 && d[b + 3] < 128) || (Math.abs(d[a + 3] - d[b + 3]) < 60 && Math.abs(d[a] - d[b]) + Math.abs(d[a + 1] - d[b + 1]) + Math.abs(d[a + 2] - d[b + 2]) < 48)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = P(x, y), b = P(x, y - 1), f = P(x + 1, y), g = P(x, y + 1), c = P(x - 1, y), q = !ig(b, g) && !ig(c, f) ? [ig(c, b) ? c : e, ig(b, f) ? f : e, ig(c, g) ? c : e, ig(g, f) ? f : e] : [e, e, e, e]; q.forEach((s, i) => d.copy(o, ((y * 2 + (i >> 1)) * w * 2 + x * 2 + (i & 1)) * 4, s, s + 4)) }
  return { d: o, w: w * 2, h: h * 2 }
}
// Dónde empiezan pelvis, torso y cabeza: en un Pokémon y en una persona de pie.
const CORTES = { bicho: [0.2, 0.48, 0.58, 0.76], persona: [0.4, 0.6, 0.72, 0.82] }, SITIOS = { bicho: [0, 0.25, 0.4, 0.68], persona: [0, 0.42, 0.52, 0.78] }
// Color de piel, clara u oscura, sin confundirla con el pelo rubio.
const esPiel = (r, g, b) => { const a = Math.max(r, g, b), i = Math.min(r, g, b), h = a === r && a > i ? (60 * (g - b)) / (a - i) : -1; return h > 6 && h < 34 && a > 90 && (a - i) / a > 0.12 && (a - i) / a < 0.62 }
// Una pieza cerrada con la silueta del dibujo: TX, lado de la textura; RED, casillas de la malla.
export async function pieza(buf, TX, RED, fino, gordo = 0.17, puntas = 0, tipo = 'bicho') {
  // El primer fotograma de Showdown es pequeño y lleva un perfil negro: se amplía suave y se le quita ese borde.
  let base = await sharp(buf, { pages: 1 }).ensureAlpha().trim({ threshold: 8 }).toBuffer(); if (tipo === 'bicho') { const { width, height } = await sharp(base).metadata(), z = Math.ceil((Math.max(width, height) / TX) * 7); base = await sharp(base).extend({ top: z, bottom: z, left: z, right: z, background: '#0000' }).png().toBuffer() } const m = await sharp(base).metadata(), e = (TX - 8) / Math.max(m.width, m.height), W = Math.round(m.width * e), H = Math.round(m.height * e)
  const F = await sharp(base).resize(W, H, { fit: 'fill', kernel: fino ? 'cubic' : 'lanczos3' }).raw().toBuffer(), al = new Uint8Array(W * H).map((_, i) => F[i * 4 + 3])
  if (fino) { const q = Math.round(e * 0.9), b = await sharp(Buffer.from(al), { raw: { width: W, height: H, channels: 1 } }).blur(Math.max(0.6, q * 0.8)).toColourspace('b-w').raw().toBuffer(); for (let i = 0; i < W * H; i++) al[i] = Math.max(0, Math.min(255, (b[i] - 150) * 5)) }
  const c = new Float32Array(W * H * 3), v = new Uint8Array(W * H); let q = []; for (let i = 0; i < W * H; i++) if (al[i] > 200) { v[i] = 1; for (let k = 0; k < 3; k++) c[i * 3 + k] = F[i * 4 + k]; q.push(i) }
  while (q.length) { const s = []; for (const i of q) { const x = i % W, y = (i / W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, j = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || v[j]) continue; v[j] = 1; for (let k = 0; k < 3; k++) c[j * 3 + k] = c[i * 3 + k]; s.push(j) } } q = s }
  const at = Buffer.alloc(TX * TX * 4), ox = (TX - W) >> 1, oy = TX - 4 - H; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, j = ((y + oy) * TX + x + ox) * 4; for (let k = 0; k < 3; k++) at[j + k] = c[i * 3 + k]; at[j + 3] = al[i] }
  // Pokémon: la transparencia guarda a qué distancia queda el borde (la mitad es el borde justo). Así recorta liso a cualquier tamaño y deja sitio para el contorno del móvil (escena3d.js).
  let cubre = al
  if (tipo === 'bicho') {
    const M = 7, lado = (den) => { const q = new Float32Array(W * H), pasa = (x, y, l) => { let v = q[y * W + x]; for (const [a, b, k] of l) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < W && Y < H) v = Math.min(v, q[Y * W + X] + k) } q[y * W + x] = v }; for (let i = 0; i < W * H; i++) q[i] = al[i] > 127 === den ? 99 : 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) pasa(x, y, [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.41], [1, -1, 1.41]]); for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) pasa(x, y, [[1, 0, 1], [0, 1, 1], [1, 1, 1.41], [-1, 1, 1.41]]); return q }, den = lado(true), fue = lado(false)
    const sd = Buffer.from(Uint8Array.from(den, (v, i) => Math.max(0, Math.min(255, 128 + ((v ? v - 0.5 : 0.5 - fue[i]) / M) * 127)))); cubre = await sharp(sd, { raw: { width: W, height: H, channels: 1 } }).blur(1).toColourspace('b-w').raw().toBuffer()
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) at[((y + oy) * TX + x + ox) * 4 + 3] = cubre[y * W + x]
  }
  const textura = await sharp(at, { raw: { width: TX, height: TX, channels: 4 } }).webp({ quality: 82, alphaQuality: 80 }).toBuffer()
  // Distancia al borde → grosor redondeado: lo ancho sale gordo y lo fino, fino.
  const dist = new Float32Array(W * H).map((_, i) => (al[i] > 128 ? 1e6 : 0)), mira = (i, x, y, k) => { dist[i] = Math.min(dist[i], x < 0 || y < 0 || x >= W || y >= H ? k : dist[y * W + x] + k) }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; mira(i, x - 1, y, 1); mira(i, x, y - 1, 1); mira(i, x - 1, y - 1, 1.41); mira(i, x + 1, y - 1, 1.41) }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; mira(i, x + 1, y, 1); mira(i, x, y + 1, 1); mira(i, x + 1, y + 1, 1.41); mira(i, x - 1, y + 1, 1.41) }
  // En las personas el contorno queda plano y de frente: si cayera en el canto redondeado, se vería a trozos.
  const llano = tipo === 'persona' ? H * 0.022 : 0, R = Math.max(W, H) * gordo, paso = Math.max(W, H) / RED, nx = Math.ceil(W / paso), ny = Math.ceil(H / paso), g = new Float32Array((nx + 1) * (ny + 1)), G = (i, j) => g[j * (nx + 1) + i]
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = Math.min(W - 1, Math.round(i * paso)), y = Math.min(H - 1, Math.round(j * paso)), d = Math.min(1, Math.max(0, dist[y * W + x] - llano) / R); g[j * (nx + 1) + i] = Math.sqrt(1 - (1 - d) ** 2) * R * 0.95 }
  for (let t = 0; t < 2; t++) { const o = g.slice(); for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) if (o[j * (nx + 1) + i]) g[j * (nx + 1) + i] = (o[j * (nx + 1) + i] * 4 + o[j * (nx + 1) + i - 1] + o[j * (nx + 1) + i + 1] + o[(j - 1) * (nx + 1) + i] + o[(j + 1) * (nx + 1) + i]) / 8 }
  const hay = (i, j) => { for (let y = Math.floor(j * paso); y < Math.min(H, (j + 1) * paso); y += 2) for (let x = Math.floor(i * paso); x < Math.min(W, (i + 1) * paso); x += 2) if (cubre[y * W + x] > 60) return true; return false }
  const p = { textura, pos: [], nor: [], uv: [], hue: [], pes: [], ind: [], sueltos: [] }
  // Puntas de la silueta (alas, brazos, cintas, colas): se busca lo más alejado del centro yendo por dentro del dibujo. Cada una lleva su hueso; los pies no.
  const nw = nx + 1, dentro = (i, j) => i >= 0 && j >= 0 && i <= nx && j <= ny && (llano ? al[Math.min(H - 1, Math.round(j * paso)) * W + Math.min(W - 1, Math.round(i * paso))] > 128 : G(i, j) > 0), camino = (i0, j0) => { const d = new Float32Array(nw * (ny + 1)).fill(1e9), q = [[i0, j0]]; d[j0 * nw + i0] = 0; for (let k = 0; k < q.length; k++) { const [a, b] = q[k], v = d[b * nw + a]; for (const [x, y, c] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [-1, 1, 1.41], [1, -1, 1.41], [-1, -1, 1.41]]) if (dentro(a + x, b + y) && d[(b + y) * nw + a + x] > v + c + 1e-4) { d[(b + y) * nw + a + x] = v + c; q.push([a + x, b + y]) } } return d }
  if (puntas) {
    let c = [0, 0], m = -1; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const v = dist[Math.min(H - 1, Math.round(j * paso)) * W + Math.min(W - 1, Math.round(i * paso))] * (1 - 0.7 * Math.abs(i / nx - 0.5)); if (dentro(i, j) && v > m) { m = v; c = [i, j] } }
    const deC = camino(...c), vistas = [], corte = CORTES[tipo]
    // En una persona ni la cabeza ni las piernas son puntas: la cabeza va con el cuello y los pies no se mueven. Y una punta es un extremo: nada a su alrededor queda más lejos.
    const xs = [], lleno = (x, y) => x >= 0 && x < W && al[y * W + x] > 128; for (let y = 0; y < H * 0.16; y++) for (let x = 0; x < W; x++) if (lleno(x, y)) xs.push(x)
    const nuca = xs.sort((a, b) => a - b)[xs.length >> 1] || W / 2
    const extremo = (i, j) => { const v = deC[j * nw + i]; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (dentro(i + a, j + b) && deC[(j + b) * nw + i + a] < 1e8 && deC[(j + b) * nw + i + a] > v + 1e-3) return false; return true }
    const cabeza = (i, j) => tipo === 'persona' && ((1 - (j * paso) / H > corte[2] && Math.abs(i * paso - nuca) < H * 0.15) || !extremo(i, j))
    if (tipo === 'persona') p.cara = [(nuca - W / 2) / H, 0.87]; const CORTA = tipo === 'persona' ? 0.21 : 0.3
    const mano = (i, j) => { let n = 0, s = 0; const r = Math.round(H * 0.045), X = Math.round(i * paso), Y = Math.round(j * paso); for (let y = Math.max(0, Y - r); y < Math.min(H, Y + r); y++) for (let x = Math.max(0, X - r); x < Math.min(W, X + r); x++) { const q = y * W + x; if (al[q] > 128) { s++; if (esPiel(F[q * 4], F[q * 4 + 1], F[q * 4 + 2])) n++ } } return n / (s || 1) }
    for (let n = 0; n < puntas; n++) {
      let t = null, l = RED * CORTA; for (let j = 0; j <= ny * 0.86; j++) for (let i = 0; i <= nx; i++) { const v = deC[j * nw + i]; if (v < 1e8 && v > l && !cabeza(i, j) && vistas.every((d) => d[j * nw + i] > RED * CORTA)) { l = v; t = [i, j] } }
      if (!t) break; const d = camino(...t), L = l * 0.62; vistas.push(d); let piv = t, mejor = 1e9; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const v = Math.abs(d[j * nw + i] - L) + Math.max(0, deC[j * nw + i] + d[j * nw + i] - l) * 2; if (v < mejor) { mejor = v; piv = [i, j] } }
      const alto = 1 - (t[1] * paso) / H
      // El borde del dibujo queda fuera de la silueta: toma la distancia de su vecino de dentro, o se quedaría atrás al moverse la punta.
      for (let v = 0; v < 3; v++) { const o = d.slice(); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) if (o[j * nw + i] > 1e8) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (i + a >= 0 && i + a <= nx && j + b >= 0 && j + b <= ny) d[j * nw + i] = Math.min(d[j * nw + i], o[(j + b) * nw + i + a] + 1) }
      p.sueltos.push({ d, L, punta: [(t[0] * paso - W / 2) / H, alto], mano: tipo === 'persona' && alto > 0.44 ? +mano(...t).toFixed(2) : 0, sitio: [(Math.min(W, piv[0] * paso) - W / 2) / H, (H - Math.min(H, piv[1] * paso)) / H, 0] })
    }
  }
  for (const z of [1, -1]) {
    const id = new Map(), V = (i, j) => { const q = j * (nx + 1) + i; if (id.has(q)) return id.get(q); const X = Math.min(W, i * paso), Y = Math.min(H, j * paso), y = (H - Y) / H, dx = ((G(Math.min(nx, i + 1), j) - G(Math.max(0, i - 1), j)) / (2 * paso)) * 0.8, dy = ((G(i, Math.min(ny, j + 1)) - G(i, Math.max(0, j - 1))) / (2 * paso)) * 0.8, l = Math.hypot(dx, dy, 1), k = p.pos.length / 3
      p.pos.push((X - W / 2) / H, y, (z * G(i, j) * (z > 0 ? 1 : 0.8)) / H + (llano ? z * 0.006 : 0)) /* sin tocarse: si no, el borde sale dentado */; p.nor.push(-dx / l, dy / l, z / l); p.uv.push((X + ox) / TX, (Y + oy) / TX); const k4 = CORTES[tipo], ca = S(k4[2], k4[3], y), to = (1 - ca) * S(k4[0], k4[1], y); let w = 0, cual = 0; p.sueltos.forEach((s, n) => { const v = 1 - S(s.L * 0.25, s.L, s.d[j * (nx + 1) + i]); if (v > w) { w = v; cual = 4 + n } }); if (p.cara) w *= S(0.1, 0.18, Math.hypot((X - W / 2) / H - p.cara[0], y - p.cara[1])); p.hue.push(3, 2, 1, cual); p.pes.push(ca * (1 - w), to * (1 - w), (1 - ca - to) * (1 - w), w); id.set(q, k); return k }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (hay(i, j)) { const a = V(i, j), b = V(i + 1, j), d = V(i, j + 1), f = V(i + 1, j + 1); z > 0 ? p.ind.push(a, d, b, b, d, f) : p.ind.push(a, b, d, b, f, d) }
  }
  return p
}
// caras: [['cuerpo', pieza], ['espalda', pieza]]. alturas: dónde van pelvis, torso y cabeza.
export async function monta(caras, extras = null, tipo = 'bicho') {
  const out = new Document(), buf = out.createBuffer(), esc = out.createScene(), acc = (t, a) => out.createAccessor().setType(t).setArray(a).setBuffer(buf), sit = SITIOS[tipo], H4 = ['raiz', 'pelvis', 'torso', 'cabeza'].map((x) => out.createNode('ec_' + x)); H4.forEach((h, i) => { if (i) H4[i - 1].addChild(h.setTranslation([0, sit[i] - sit[i - 1], 0])) })
  const pie = sit.map((y) => [0, y, 0]); esc.addChild(H4[0]); if (extras) H4[0].setExtras(extras) // «alto»: la altura del dibujo, que da la estatura
  let nm = 0; for (const [, p] of caras) { const de = 4 + nm; p.hue = p.hue.map((x) => (x >= 4 ? x - 4 + de : x)); for (const s of p.sueltos) { const h = out.createNode('ec_m' + ++nm); H4[2].addChild(h.setTranslation([s.sitio[0], s.sitio[1] - sit[2], 0])); if (tipo === 'persona') h.setExtras({ punta: s.punta.map((x) => +x.toFixed(3)), mano: s.mano }); H4.push(h); pie.push(s.sitio) } }
  for (const [nom, p] of caras) {
    const piel = out.createSkin().setInverseBindMatrices(acc('MAT4', new Float32Array(pie.flatMap(([x, y, z]) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, -y, -z, 1])))); H4.forEach((h) => piel.addJoint(h))
    const mat = out.createMaterial('piel').setDoubleSided(true).setMetallicFactor(0).setAlphaMode('MASK').setAlphaCutoff(0.5).setBaseColorTexture(out.createTexture().setImage(p.textura).setMimeType('image/webp'))
    esc.addChild(out.createNode(nom).setSkin(piel).setMesh(out.createMesh(nom).addPrimitive(out.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', new Uint32Array(p.ind))).setAttribute('POSITION', acc('VEC3', new Float32Array(p.pos))).setAttribute('NORMAL', acc('VEC3', new Float32Array(p.nor))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(p.uv))).setAttribute('JOINTS_0', acc('VEC4', new Uint8Array(p.hue))).setAttribute('WEIGHTS_0', acc('VEC4', new Float32Array(p.pes))))))
  }
  await out.transform(reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }))
  out.createExtension(EXTTextureWebP).setRequired(true); out.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
  return io.writeBinary(out)
}
