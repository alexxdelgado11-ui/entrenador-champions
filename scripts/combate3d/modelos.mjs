// Aligera los modelos 3D del combate: menos polígonos, texturas pequeñas, sin animaciones y con los huesos renombrados por su papel.
// Uso: npm i && npm run modelos. Descarga los originales, deja los ligeros en combate3d/modelos/ y escribe modelos.json con el peso real.
// Para añadir un Pokémon basta con una línea en LISTA; si no trae brazos en T no hace falta «pose».
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression, EXTTextureWebP, KHRTextureTransform } from '@gltf-transform/extensions'
import { dedup, prune, quantize, reorder, simplify, textureCompress, weld } from '@gltf-transform/functions'
import draco from 'draco3dgltf'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'

const FUENTE = 'https://raw.githubusercontent.com/Pokemon-3D-api/assets/main/models/opt/'
const DESTINO = new URL('../../combate3d/modelos/', import.meta.url).pathname
const TRIANGULOS = 6000
const BRAZOS_T = { brazoI: [0.1, 0, -1.05], brazoD: [0.1, 0, 1.05], antebrazoI: [-0.35, 0, -0.1], antebrazoD: [-0.35, 0, 0.1] }

// alto: tamaño real en metros (en los alargados, el largo). pose: giros de huesos, por papel o por su nombre original, para bajar los brazos de los que vienen en T.
// tinte: color de una textura que en el juego llega en gris.
const LISTA = {
  Rillaboom: { num: 812, archivo: 'regular/812', alto: 2.1, quita: /Steick/, tinte: [/BodyA02/, '#a5937c'], pose: { ...BRAZOS_T, HairB1: [0.75, 0, 0], HairB3: [0.55, 0, 0], HairB5: [0.35, 0, 0], HairB7: [0.2, 0, 0] } },
  Sneasler: { num: 903, archivo: 'regular/903', alto: 1.3 },
  Incineroar: { num: 727, archivo: 'regular/727', alto: 1.8, quitaMaterial: /FireSten/, fuego: /^BodyC/, pose: { brazoI: [0.1, 0, -0.6], brazoD: [0.1, 0, 0.6], antebrazoI: [-0.6, 0, 0], antebrazoD: [-0.6, 0, 0] } },
  'Basculegion-F': { num: 10248, archivo: 'regular/902', alto: 3, largo: true, flota: 0.45 },
  Garchomp: { num: 445, archivo: 'regular/445', alto: 1.9, pose: { cola1: [0.42, 0, 0], cola3: [0.2, 0, 0], brazoI: [0.15, 0, -0.35], brazoD: [0.15, 0, 0.35], antebrazoI: [-0.5, 0, 0], antebrazoD: [-0.5, 0, 0] } },
}

// Cada juego llama a los huesos de una forma. Aquí se les da un nombre común para que todos usen los mismos gestos.
const PAPELES = [
  ['pelvis', /^(waist|hips)$/i], ['torso', /^spine(_?0?1)?$/i], ['pecho', /^spine_?0?2$/i], ['cabeza', /^head$/i],
  ['brazoI', /^(LArm|(tr)?left_arm_01)$/i], ['brazoD', /^(RArm|(tr)?right_arm_01)$/i],
  ['antebrazoI', /^(LForeArm|(tr)?left_arm_02)$/i], ['antebrazoD', /^(RForeArm|(tr)?right_arm_02)$/i],
  ['musloI', /^(LThigh|left_leg_01)$/i], ['musloD', /^(RThigh|right_leg_01)$/i],
  ['cola1', /^tail_?0?1$/i], ['cola2', /^tail_?0?2$/i], ['cola3', /^tail_?0?3$/i], ['mandibula', /^(jaw|lowerjaw|trroot_jaw)$/i],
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

await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco.createDecoderModule(), 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder,
})
mkdirSync(DESTINO, { recursive: true })
const indice = {}
for (const [nombre, f] of Object.entries(LISTA)) {
  const r = await fetch(FUENTE + f.archivo + '.glb')
  if (!r.ok) { console.log(nombre, 'sin modelo en la fuente: se verá en 2D'); continue }
  const bruto = new Uint8Array(await r.arrayBuffer())
  const doc = await io.readBinary(bruto)
  const raiz = doc.getRoot()
  const autor = raiz.getAsset().extras?.author || ''
  // Papeles de los huesos: gana el primero que aparece desde la raíz.
  const papel = new Map()
  const recorre = (n) => {
    const limpio = /^(spine|tail)_\d+$/i.test(n.getName()) ? n.getName() : n.getName().replace(/_\d+$/, '')
    const p = PAPELES.find(([x, re]) => ![...papel.values()].includes(x) && re.test(limpio))
    if (p) papel.set(n, p[0])
    n.listChildren().forEach(recorre)
  }
  raiz.listScenes()[0].listChildren().forEach(recorre)
  // Baja los brazos de los que vienen en T, girando el hueso en el espacio del modelo.
  for (const n of raiz.listNodes()) { const g = f.pose?.[papel.get(n)] || f.pose?.[n.getName().replace(/_\d+$/, '')]; if (g) giraEnMundo(n, g) }

  // Se congela la postura en los vértices y cada hueso secundario pasa su peso al hueso con papel más cercano.
  // Quedan unos 14 huesos sin giro propio en vez de 40-160: pesa menos y todos responden igual a los mismos gestos.
  const orden = [...papel.keys()], puesto = new Map(orden.map((n, i) => [n, i + 1])) // 0 es la raíz
  const dueño = (n) => { for (let x = n; x; x = x.getParentNode()) if (puesto.has(x)) return puesto.get(x); return 0 }
  const piezas = new Map() // material -> { pos, nor, uv, hue, pes, ind }
  for (const n of raiz.listNodes()) {
    const m = n.getMesh(), sk = n.getSkin()
    if (!m || f.quita?.test(n.getName()) || f.quita?.test(m.getName())) continue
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
  // Misma escala para todos: 1 de alto (o de largo), pies en el suelo y centrado.
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
  for (const g of piezas.values()) g.pos.forEach((x, i) => { lo[i % 3] = Math.min(lo[i % 3], x); hi[i % 3] = Math.max(hi[i % 3], x) })
  const k = 1 / (f.largo ? hi[2] - lo[2] : hi[1] - lo[1]), centro = f.largo ? (lo[2] + hi[2]) / 2 : 0
  const norma = (v) => [v[0] * k, (v[1] - lo[1]) * k, (v[2] - centro) * k]

  const out = new Document(), buf = out.createBuffer(), esc = out.createScene()
  const acc = (type, arr) => out.createAccessor().setType(type).setArray(arr).setBuffer(buf)
  const mundo = [[0, 0, 0], ...orden.map((n) => norma(n.getWorldTranslation()))]
  const huesos = mundo.map((_, i) => out.createNode(i ? 'ec_' + papel.get(orden[i - 1]) : 'ec_raiz'))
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
    const nuevo = out.createMaterial(f.fuego?.test(mat.getName()) ? 'fuego' : 'piel').setDoubleSided(true).setMetallicFactor(0)
    const tex = mat.getBaseColorTexture()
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
  await out.transform(dedup(), prune({ keepLeaves: true, keepAttributes: true }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 82 }), reorder({ encoder: MeshoptEncoder }),
    quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }))
  out.createExtension(EXTTextureWebP).setRequired(true)
  out.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
  const sale = await io.writeBinary(out)
  const archivo = nombre.toLowerCase() + '.glb'
  writeFileSync(DESTINO + archivo, sale)
  const { num, alto, largo, flota } = f
  indice[nombre] = { archivo, v: createHash('sha1').update(sale).digest('hex').slice(0, 8), peso: sale.length, num, alto, largo, flota, fuente: FUENTE + f.archivo + '.glb', autor }
  console.log(nombre.padEnd(14), (bruto.length / 1024).toFixed(0).padStart(4), 'KB →', (sale.length / 1024).toFixed(0).padStart(4), 'KB ·', antes, '→', Math.round(caras()), 'triángulos · huesos:', orden.length)
}
writeFileSync(DESTINO + 'modelos.json', JSON.stringify(indice, null, 1) + '\n')
