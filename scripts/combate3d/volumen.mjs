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
// Una pieza cerrada con la silueta del dibujo: TX, lado de la textura; RED, casillas de la malla.
export async function pieza(buf, TX, RED, fino, gordo = 0.17) {
  // El primer fotograma de Showdown es pequeño y lleva un perfil negro: se amplía suave y se le quita ese borde.
  let base = await sharp(buf, { pages: 1 }).ensureAlpha().trim({ threshold: 8 }).toBuffer(); const m = await sharp(base).metadata(), e = (TX - 8) / Math.max(m.width, m.height), W = Math.round(m.width * e), H = Math.round(m.height * e)
  const F = await sharp(base).resize(W, H, { fit: 'fill', kernel: fino ? 'cubic' : 'lanczos3' }).raw().toBuffer(), al = new Uint8Array(W * H).map((_, i) => F[i * 4 + 3])
  if (fino) { const q = Math.round(e * 0.9), b = await sharp(Buffer.from(al), { raw: { width: W, height: H, channels: 1 } }).blur(Math.max(0.6, q * 0.8)).toColourspace('b-w').raw().toBuffer(); for (let i = 0; i < W * H; i++) al[i] = Math.max(0, Math.min(255, (b[i] - 150) * 5)) }
  const c = new Float32Array(W * H * 3), v = new Uint8Array(W * H); let q = []; for (let i = 0; i < W * H; i++) if (al[i] > 200) { v[i] = 1; for (let k = 0; k < 3; k++) c[i * 3 + k] = F[i * 4 + k]; q.push(i) }
  while (q.length) { const s = []; for (const i of q) { const x = i % W, y = (i / W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, j = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || v[j]) continue; v[j] = 1; for (let k = 0; k < 3; k++) c[j * 3 + k] = c[i * 3 + k]; s.push(j) } } q = s }
  const at = Buffer.alloc(TX * TX * 4), ox = (TX - W) >> 1, oy = TX - 4 - H; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, j = ((y + oy) * TX + x + ox) * 4; for (let k = 0; k < 3; k++) at[j + k] = c[i * 3 + k]; at[j + 3] = al[i] }
  const textura = await sharp(at, { raw: { width: TX, height: TX, channels: 4 } }).webp({ quality: 82, alphaQuality: 80 }).toBuffer()
  // Distancia al borde → grosor redondeado: lo ancho sale gordo y lo fino, fino.
  const dist = new Float32Array(W * H).map((_, i) => (al[i] > 128 ? 1e6 : 0)), mira = (i, x, y, k) => { dist[i] = Math.min(dist[i], x < 0 || y < 0 || x >= W || y >= H ? k : dist[y * W + x] + k) }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; mira(i, x - 1, y, 1); mira(i, x, y - 1, 1); mira(i, x - 1, y - 1, 1.41); mira(i, x + 1, y - 1, 1.41) }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; mira(i, x + 1, y, 1); mira(i, x, y + 1, 1); mira(i, x + 1, y + 1, 1.41); mira(i, x - 1, y + 1, 1.41) }
  const R = Math.max(W, H) * gordo, paso = Math.max(W, H) / RED, nx = Math.ceil(W / paso), ny = Math.ceil(H / paso), g = new Float32Array((nx + 1) * (ny + 1)), G = (i, j) => g[j * (nx + 1) + i]
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = Math.min(W - 1, Math.round(i * paso)), y = Math.min(H - 1, Math.round(j * paso)), d = Math.min(1, dist[y * W + x] / R); g[j * (nx + 1) + i] = Math.sqrt(1 - (1 - d) ** 2) * R * 0.95 }
  for (let t = 0; t < 2; t++) { const o = g.slice(); for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) if (o[j * (nx + 1) + i]) g[j * (nx + 1) + i] = (o[j * (nx + 1) + i] * 4 + o[j * (nx + 1) + i - 1] + o[j * (nx + 1) + i + 1] + o[(j - 1) * (nx + 1) + i] + o[(j + 1) * (nx + 1) + i]) / 8 }
  const hay = (i, j) => { for (let y = Math.floor(j * paso); y < Math.min(H, (j + 1) * paso); y += 2) for (let x = Math.floor(i * paso); x < Math.min(W, (i + 1) * paso); x += 2) if (al[y * W + x] > 60) return true; return false }
  const p = { textura, pos: [], nor: [], uv: [], hue: [], pes: [], ind: [] }
  for (const z of [1, -1]) {
    const id = new Map(), V = (i, j) => { const q = j * (nx + 1) + i; if (id.has(q)) return id.get(q); const X = Math.min(W, i * paso), Y = Math.min(H, j * paso), y = (H - Y) / H, dx = ((G(Math.min(nx, i + 1), j) - G(Math.max(0, i - 1), j)) / (2 * paso)) * 0.8, dy = ((G(i, Math.min(ny, j + 1)) - G(i, Math.max(0, j - 1))) / (2 * paso)) * 0.8, l = Math.hypot(dx, dy, 1), k = p.pos.length / 3
      p.pos.push((X - W / 2) / H, y, (z * G(i, j) * (z > 0 ? 1 : 0.8)) / H); p.nor.push(-dx / l, dy / l, z / l); p.uv.push((X + ox) / TX, (Y + oy) / TX); const ca = S(0.58, 0.76, y), to = (1 - ca) * S(0.2, 0.48, y); p.hue.push(3, 2, 1, 0); p.pes.push(ca, to, 1 - ca - to, 0); id.set(q, k); return k }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (hay(i, j)) { const a = V(i, j), b = V(i + 1, j), d = V(i, j + 1), f = V(i + 1, j + 1); z > 0 ? p.ind.push(a, d, b, b, d, f) : p.ind.push(a, b, d, b, f, d) }
  }
  return p
}
// caras: [['cuerpo', pieza], ['espalda', pieza]]. alturas: dónde van pelvis, torso y cabeza.
export async function monta(caras, extras = null) {
  const out = new Document(), buf = out.createBuffer(), esc = out.createScene(), acc = (t, a) => out.createAccessor().setType(t).setArray(a).setBuffer(buf), sit = [0, 0.25, 0.4, 0.68], H4 = ['raiz', 'pelvis', 'torso', 'cabeza'].map((x) => out.createNode('ec_' + x)); H4.forEach((h, i) => { if (i) H4[i - 1].addChild(h.setTranslation([0, sit[i] - sit[i - 1], 0])) })
  esc.addChild(H4[0]); if (extras) H4[0].setExtras(extras) // «alto»: la altura del dibujo, que da la estatura
  for (const [nom, p] of caras) {
    const piel = out.createSkin().setInverseBindMatrices(acc('MAT4', new Float32Array(sit.flatMap((y) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, -y, 0, 1])))); H4.forEach((h) => piel.addJoint(h))
    const mat = out.createMaterial('piel').setDoubleSided(true).setMetallicFactor(0).setAlphaMode('MASK').setAlphaCutoff(0.5).setBaseColorTexture(out.createTexture().setImage(p.textura).setMimeType('image/webp'))
    esc.addChild(out.createNode(nom).setSkin(piel).setMesh(out.createMesh(nom).addPrimitive(out.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', new Uint32Array(p.ind))).setAttribute('POSITION', acc('VEC3', new Float32Array(p.pos))).setAttribute('NORMAL', acc('VEC3', new Float32Array(p.nor))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(p.uv))).setAttribute('JOINTS_0', acc('VEC4', new Uint8Array(p.hue))).setAttribute('WEIGHTS_0', acc('VEC4', new Float32Array(p.pes))))))
  }
  await out.transform(reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }))
  out.createExtension(EXTTextureWebP).setRequired(true); out.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
  return io.writeBinary(out)
}
