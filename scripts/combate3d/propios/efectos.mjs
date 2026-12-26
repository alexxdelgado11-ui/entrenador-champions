// node efectos.mjs carpeta-con-los-zip-abiertos   Junta los objetos de los ataques (Pokémon X/Y y Sol/Luna, The Models Resource) en combate3d/efectos3d.glb.
// Cada uno queda como una malla con su nombre, centrada, con su lado mayor midiendo 1 y su textura en pequeño. lista: nombre → [número del ZIP, archivo .dae].
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions'
const LISTA = {
  espada: [299348, 'ew014_at_ca_sword01'], filo: [299348, 'ew348_df_ca_sword01'], meteoro: [299346, 'ew434'], rocas: [299347, 'ew444'], pua: [299349, 'ew191'], puaToxica: [299349, 'ew390'], tronco: [299350, 'ew452'],
  concha: [299351, 'ew504_at_ca_husks01'], conchaRota: [299351, 'ew504_at_ca_husksbrk01'], taladro: [299352, 'ew529'], cuerno: [299353, 'ew532'], placa: [299344, 'ew334_at_ca_ironguard01\\.dae'], cristal: [299345, 'ew408'], navaja: [299354, 'ew534'],
  rodillo: [299355, 'ew537'], engranaje: [299356, 'ew544'], hueso: [299357, 'ew198'], moneda: [299360, 'ew006'], piedra: [299362, 'ew091'], aguja: [299364, 'ew131'], brote: [299487, 'ew073_1_df_ca_sprout01'], muneco: [294906, 'ob0226'],
}
const dir = process.argv[2], tmp = mkdtempSync(join(tmpdir(), 'fx-')), io = new NodeIO().registerExtensions(ALL_EXTENSIONS), doc = new Document(), B = doc.createBuffer(), esc = doc.createScene(); doc.createExtension(EXTTextureWebP).setRequired(true)
for (const [n, [id, re]] of Object.entries(LISTA)) {
  const f = join(tmp, n + '.glb')
  try { execFileSync(process.execPath, [fileURLToPath(new URL('de-zip.mjs', import.meta.url)), `${dir}/${id}`, f, '--dae=' + re], { stdio: ['ignore', 'pipe', 'pipe'] }) } catch (e) { console.log(n, 'NO', String(e.stderr).split('\n').find((x) => /Error|hueso|sin/.test(x))); continue }
  const d = await io.read(f), P = [], N = [], U = [], I = []; let tex = null, color = [1, 1, 1, 1]
  for (const o of d.getRoot().listNodes()) { const m = o.getMesh(); if (!m) continue; for (const p of m.listPrimitives()) { const q = p.getAttribute('POSITION'), no = p.getAttribute('NORMAL'), uv = p.getAttribute('TEXCOORD_0'), ix = p.getIndices(), b = P.length / 3; const M = o.getSkin() ? null : o.getWorldMatrix(), v = [0, 0, 0]; for (let i = 0; i < q.getCount(); i++) { q.getElement(i, v); P.push(...(M ? [0, 1, 2].map((r) => M[r] * v[0] + M[4 + r] * v[1] + M[8 + r] * v[2] + M[12 + r]) : v)); if (no) N.push(...no.getElement(i, [])); U.push(...(uv ? uv.getElement(i, []) : [0, 0])) } if (ix) for (let i = 0; i < ix.getCount(); i++) I.push(b + ix.getScalar(i)); else for (let i = 0; i < q.getCount(); i++) I.push(b + i); const t = p.getMaterial()?.getBaseColorTexture(); if (t && !tex) tex = t.getImage(); if (!t && p.getMaterial()) color = p.getMaterial().getBaseColorFactor() } }
  if (!P.length) { console.log(n, 'vacío'); continue }
  const mi = [9e9, 9e9, 9e9], ma = [-9e9, -9e9, -9e9]; P.forEach((x, i) => { mi[i % 3] = Math.min(mi[i % 3], x); ma[i % 3] = Math.max(ma[i % 3], x) }); const l = Math.max(...ma.map((x, i) => x - mi[i])); for (let i = 0; i < P.length; i++) P[i] = (P[i] - (mi[i % 3] + ma[i % 3]) / 2) / l
  const acc = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(B), mat = doc.createMaterial(n).setMetallicFactor(0).setDoubleSided(true).setBaseColorFactor(tex ? [1, 1, 1, 1] : color)
  if (tex) { const im = sharp(tex), me = await im.metadata(); mat.setBaseColorTexture(doc.createTexture(n).setMimeType('image/webp').setImage(new Uint8Array(await im.resize(Math.min(128, me.width), Math.min(128, me.height), { fit: 'fill' }).webp({ quality: 78 }).toBuffer()))); if (me.hasAlpha && (await sharp(tex).stats()).channels[3]?.min < 200) mat.setAlphaMode('MASK').setAlphaCutoff(0.4) }
  const pr = doc.createPrimitive().setAttribute('POSITION', acc('VEC3', new Float32Array(P))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(U))).setIndices(acc('SCALAR', new Uint16Array(I))).setMaterial(mat); if (N.length === P.length) pr.setAttribute('NORMAL', acc('VEC3', new Float32Array(N)))
  esc.addChild(doc.createNode(n).setMesh(doc.createMesh(n).addPrimitive(pr))); console.log(n, I.length / 3, 'triángulos', ma.map((x, i) => ((x - mi[i]) / l).toFixed(2)).join(' × '), tex ? '' : 'sin textura')
}
const sale = new URL('../../../combate3d/efectos3d.glb', import.meta.url), b = await io.writeBinary(doc); writeFileSync(sale, b); rmSync(tmp, { recursive: true }); console.log((b.length / 1024).toFixed(0), 'KB'); readFileSync(sale)
