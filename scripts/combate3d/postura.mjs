// Pasa la postura y la espera de un modelo que las trae (el de Switch) a otro del mismo Pokémon que está tieso pero tiene bien el color y los ojos.
// Los dos esqueletos nombran igual las mismas partes con otra escritura: LForeArm y left_arm_02 son el mismo hueso. Los huesos sin pareja siguen a su padre.
const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]
const cj = (q) => [-q[0], -q[1], -q[2], q[3]], un = (q) => { const l = Math.hypot(...q) || 1; return q.map((x) => x / l) }, gira = (q, v) => qm(qm(q, [...v, 0]), cj(q)).slice(0, 3), menos = (a, b) => a.map((x, i) => x - b[i])
// Giro más corto que lleva una dirección a otra.
const entre = (a, b) => { a = un(a); b = un(b); const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; if (d < -0.999) return [1, 0, 0, 0]; return un([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0], 1 + d]) }
const deMatriz = (m) => { const s = [0, 1, 2].map((c) => Math.hypot(m[c * 4], m[c * 4 + 1], m[c * 4 + 2]) || 1), a = (r, c) => m[c * 4 + r] / s[c], t = a(0, 0) + a(1, 1) + a(2, 2); if (t > 0) { const k = Math.sqrt(t + 1) * 2; return un([(a(2, 1) - a(1, 2)) / k, (a(0, 2) - a(2, 0)) / k, (a(1, 0) - a(0, 1)) / k, k / 4]) } const i = a(0, 0) > a(1, 1) && a(0, 0) > a(2, 2) ? 0 : a(1, 1) > a(2, 2) ? 1 : 2, j = (i + 1) % 3, l = (i + 2) % 3, k = Math.sqrt(1 + a(i, i) - a(j, j) - a(l, l)) * 2, q = [0, 0, 0, 0]; q[i] = k / 4; q[j] = (a(j, i) + a(i, j)) / k; q[l] = (a(l, i) + a(i, l)) / k; q[3] = (a(l, j) - a(j, l)) / k; return un(q) }
const inversa = (m) => { const a = (r, c) => m[c * 4 + r], d = a(0, 0) * (a(1, 1) * a(2, 2) - a(1, 2) * a(2, 1)) - a(0, 1) * (a(1, 0) * a(2, 2) - a(1, 2) * a(2, 0)) + a(0, 2) * (a(1, 0) * a(2, 1) - a(1, 1) * a(2, 0)), o = new Array(16).fill(0), n = [[a(1, 1) * a(2, 2) - a(1, 2) * a(2, 1), a(0, 2) * a(2, 1) - a(0, 1) * a(2, 2), a(0, 1) * a(1, 2) - a(0, 2) * a(1, 1)], [a(1, 2) * a(2, 0) - a(1, 0) * a(2, 2), a(0, 0) * a(2, 2) - a(0, 2) * a(2, 0), a(0, 2) * a(1, 0) - a(0, 0) * a(1, 2)], [a(1, 0) * a(2, 1) - a(1, 1) * a(2, 0), a(0, 1) * a(2, 0) - a(0, 0) * a(2, 1), a(0, 0) * a(1, 1) - a(0, 1) * a(1, 0)]]; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[c * 4 + r] = n[r][c] / d; for (let r = 0; r < 3; r++) o[12 + r] = -(o[r] * m[12] + o[4 + r] * m[13] + o[8 + r] * m[14]); o[15] = 1; return o }
const punto = (m, p) => [0, 1, 2].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r])

export function parte(n) {
  n = n.replace(/^PG_/, '').replace(/^Pelvis$/i, 'waist').replace(/^([LR])_(UpperArm|Forearm|Thigh|Calf|Hand|Foot|Wing|ear|Tail)/, (_, l, x) => l + x[0].toUpperCase() + x.slice(1)).replace(/^([LR])UpperArm/, '$1Arm').replace(/^([LR])Forearm/, '$1ForeArm').replace(/^([LR])Calf/, '$1Leg') // esqueletos de GO
  const jota = n.match(/^(.+?)(\d*)[NJ]$/); if (jota) n = (jota[1] + jota[2]).replace(/^([LR])Knee/, '$1Leg').replace(/^([LR])LegJ?$/, '$1Thigh')
  let lado = ''; const camello = /^[LR][A-Z]/.test(n); if (camello) { lado = n[0].toLowerCase(); n = n.slice(1) } else { const m = n.match(/^(left|right)_/i); if (m) { lado = m[1][0].toLowerCase(); n = n.slice(m[0].length) } }
  const viejo = /[A-Z]/.test(n)
  n = n.replace(/([a-z])([A-Z])/g, '$1_$2').replace(/([A-Za-z])(\d)/g, '$1_$2').toLowerCase().replace(/_0+(\d)/g, '_$1')
  if (viejo) n = n.replace(/^fore_arm(?=$|_1$)/, 'arm_2').replace(/^leg(?=$|_1$)/, 'leg_2').replace(/^thigh(?=$|_1$)/, 'leg_1')
  n = n.replace(/^forearm$/, 'arm_2').replace(/^thigh$/, 'leg_1').replace(/^(lower_|root_)?jaw$/, 'jaw')
  return lado + ':' + (/_\d+$/.test(n) ? n : n + '_1')
}
// Los que forman cadena se orientan como en el original; el tronco solo copia el giro.
const CADENA = /^.?:(arm|leg|foot|tail|wing|hair|ear|feeler|neck|shoulder|hand)/
export function traspasa(huesos, nombre, donante, clip, G, O) {
  const raiz = donante.getRoot(), piel = raiz.listSkins()[0], J = piel.listJoints(), ibm = piel.getInverseBindMatrices(), de = new Map(), cola = J.filter((n) => /_\d+$/.test(n.getName())).length > J.length * 0.85 // hay programas que numeran todos los huesos
  J.forEach((n, i) => { const m = inversa(ibm.getElement(i, [])), k = parte(n.getName().replace(/_\d+$/, (x) => (cola ? '' : x))); if (!de.has(k)) de.set(k, { n, q0: un(qm(G, deMatriz(m))), p0: gira(G, m.slice(12, 15)) }) })
  const dentro = new Set(huesos), mios = new Map(), Oi = cj(O)
  for (const n of huesos) { const k = parte(nombre(n)), d = de.get(k); if (d && ![...mios.values()].some((x) => x.k === k)) mios.set(n, { k, d, q0: un(qm(O, n.getWorldRotation())), p0: gira(O, n.getWorldTranslation()) }) }
  const alto = (l) => { const e = [0, 1, 2].map((c) => Math.max(...l.map((p) => p[c])) - Math.min(...l.map((p) => p[c]))); return Math.max(...e) || 1 }, pares = [...mios.values()], esc = pares.length > 2 ? alto(pares.map((x) => x.p0)) / alto(pares.map((x) => x.d.p0)) : 1
  // Mismo hijo en los dos: con él se sabe hacia dónde apunta cada tramo.
  const hijo = (n) => { let r = null; const v = (x) => { for (const c of x.listChildren()) { if (r) return; if (mios.has(c)) r = c; else v(c) } }; v(n); return r }
  for (const [n, x] of mios) { x.c = [0, 0, 0, 1]; if (!CADENA.test(x.k)) continue; const h = hijo(n), y = h && mios.get(h); if (!y) { x.hereda = true; continue } const a = menos(y.p0, x.p0), b = menos(y.d.p0, x.d.p0); if (Math.hypot(...a) > 1e-6 && Math.hypot(...b) > 1e-6) x.c = entre(a, b) }
  for (const [n, x] of mios) if (x.hereda) { let o = n.getParentNode(); while (o && !mios.has(o)) o = o.getParentNode(); if (o && CADENA.test(mios.get(o).k)) x.c = mios.get(o).c }
  const nivel = (n) => { let g = 0; for (let p = n; p; p = p.getParentNode()) g++; return g }, orden = [...mios.keys()].sort((a, b) => nivel(a) - nivel(b)), suelto = (n) => { for (let p = n.getParentNode(); p; p = p.getParentNode()) if (mios.has(p)) return false; return true }, libres = new Set(orden.filter(suelto))
  const canales = clip.listChannels().filter((c) => c.getTargetNode() && ['translation', 'rotation', 'scale'].includes(c.getTargetPath()))
  return { tiene: (n) => mios.has(n), pares: mios.size, de: dentro.size, canales, aplica() {
    const W = new Map(orden.map((n) => { const x = mios.get(n), q = un(qm(G, x.d.n.getWorldRotation())); return [n, { D: un(qm(q, cj(x.d.q0))), p: gira(G, x.d.n.getWorldTranslation()) }] }))
    for (const n of orden) {
      const x = mios.get(n), w = W.get(n), quiere = un(qm(Oi, qm(qm(w.D, x.c), x.q0))), pa = n.getParentNode(), pq = pa ? un(pa.getWorldRotation()) : [0, 0, 0, 1]
      n.setRotation(un(qm(cj(pq), quiere)))
      if (libres.has(n)) { const d = menos(w.p, x.d.p0).map((v) => v * esc), p = gira(Oi, x.p0.map((v, e) => v + d[e])); n.setTranslation(pa ? punto(inversa(pa.getWorldMatrix()), p) : p) }
    }
  } }
}
// Modelo sin huesos (o con unos que no sirven): se queda con su malla y su color y toma los huesos y pesos del de Switch, punto por punto, del sitio más cercano. Devuelve lo lejos que queda de media; si es mucho, no era la misma postura.
export function injerta(doc, donante, G, O, quita, rigida) {
  const rd = donante.getRoot(), piel = rd.listSkins()[0], ibm = piel.getInverseBindMatrices(), J = piel.listJoints(), Gi = cj(G), caja = (l) => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const p of l) for (let e = 0; e < 3; e++) { a[e] = Math.min(a[e], p[e]); b[e] = Math.max(b[e], p[e]) } return [a, b] }
  const base = J.findIndex((n) => /^hips$/.test(n.getName())), tope = J.map((n, i) => (rigida && base >= 0 && /^tail_0[1-9]$/.test(n.getName()) ? base : i)) // cola de una pieza: no se curva
  const P = [], JO = [], WE = [], mallasD = [], por = (m, v) => [0, 1, 2].map((r) => m[r] * v[0] + m[4 + r] * v[1] + m[8 + r] * v[2] + m[12 + r])
  for (const n of rd.listNodes()) { const m = n.getMesh(); if (!m) continue; mallasD.push(n); if (/_lod\d/.test(n.getName() + m.getName()) || !n.getSkin()) continue; for (const p of m.listPrimitives()) { const a = p.getAttribute('POSITION'), j = p.getAttribute('JOINTS_0'), w = p.getAttribute('WEIGHTS_0'); if (!j) continue; for (let i = 0; i < a.getCount(); i++) { P.push(gira(G, a.getElement(i, []))); JO.push(j.getElement(i, []).map((x) => tope[x])); WE.push(w.getElement(i, [])) } } }
  const mios = []; for (const n of doc.getRoot().listNodes()) { const m = n.getMesh(); if (!m || quita?.test(n.getName()) || quita?.test(m.getName())) continue; const sk = n.getSkin(), Mj = sk && sk.listJoints().map((j, i) => mulM(j.getWorldMatrix(), sk.getInverseBindMatrices().getElement(i, []))), W = n.getWorldMatrix(); for (const p of m.listPrimitives()) { const a = p.getAttribute('POSITION'), b = p.getAttribute('NORMAL'), j = sk && p.getAttribute('JOINTS_0'), w = sk && p.getAttribute('WEIGHTS_0'), pos = [], nor = []; for (let i = 0; i < a.getCount(); i++) { let M = W; if (j) { const q = j.getElement(i, []), s = w.getElement(i, []), t = s.reduce((x, y) => x + y, 0) || 1; M = new Array(16).fill(0); s.forEach((x, k) => { if (x) for (let e = 0; e < 16; e++) M[e] += (Mj[q[k]][e] * x) / t }) } pos.push(gira(O, por(M, a.getElement(i, [])))); const z = b ? b.getElement(i, []) : [0, 1, 0], o = [0, 0, 0, 0]; nor.push(un(gira(O, por([...M.slice(0, 12), ...o], z)))) } mios.push({ p, pos, nor }) } }
  const A = caja(mios.flatMap((x) => x.pos)), B = caja(P), es = [0, 1, 2].map((e) => (B[1][e] - B[0][e]) / (A[1][e] - A[0][e] || 1)), media = es[1], alto = B[1][1] - B[0][1], grande = Math.max(...[0, 1, 2].map((e) => B[1][e] - B[0][e]))
  // Misma escala en los tres ejes, salvo que apenas cambie: así no se deforma.
  const esc = es.map((x) => (Math.abs(x / media - 1) < 0.12 ? x : media)), lleva = (p) => p.map((x, e) => (e === 1 ? (x - A[0][1]) * esc[1] + B[0][1] : (x - (A[0][e] + A[1][e]) / 2) * esc[e] + (B[0][e] + B[1][e]) / 2))
  const c = grande / 40, red = new Map(), casa = (p) => p.map((x) => Math.floor(x / c)); P.forEach((p, i) => { const k = casa(p).join(); (red.get(k) || red.set(k, []).get(k)).push(i) })
  const cerca = (p) => { const q = casa(p), l = []; for (let r = 0; r < 14; r++) { for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) for (let z = -r; z <= r; z++) if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) === r) for (const i of red.get(`${q[0] + x},${q[1] + y},${q[2] + z}`) || []) l.push([Math.hypot(P[i][0] - p[0], P[i][1] - p[1], P[i][2] - p[2]), i]); if (l.length > 3 && r > 0) break } return l.sort((a, b) => a[0] - b[0]).slice(0, 4) }
  let suma = 0, n = 0; const buf = donante.createBuffer(), acc = (t, a) => donante.createAccessor().setType(t).setArray(a).setBuffer(buf), nueva = donante.createMesh('injerto')
  for (const { p, pos, nor } of mios) {
    const jj = new Uint16Array(pos.length * 4), ww = new Float32Array(pos.length * 4), q = []
    pos.forEach((v, i) => { const u = lleva(v), l = cerca(u), m = new Map(); suma += l[0]?.[0] ?? grande; n++; for (const [d, k] of l) { const f = 1 / (d + c * 0.1); JO[k].forEach((j, e) => WE[k][e] && m.set(j, (m.get(j) || 0) + WE[k][e] * f)) } const s = [...m].sort((a, b) => b[1] - a[1]).slice(0, 4), t = s.reduce((a, b) => a + b[1], 0) || 1; s.forEach(([j, w], e) => { jj[i * 4 + e] = j; ww[i * 4 + e] = w / t }); q.push(...gira(Gi, u)) })
    const mo = p.getMaterial(), mt = donante.createMaterial(mo.getName()).setBaseColorFactor(mo.getBaseColorFactor()).setAlphaMode(mo.getAlphaMode()).setDoubleSided(mo.getDoubleSided()), tx = mo.getBaseColorTexture(); if (tx) { mt.setBaseColorTexture(donante.createTexture(tx.getName()).setImage(tx.getImage()).setMimeType(tx.getMimeType())); const a = mo.getBaseColorTextureInfo(); mt.getBaseColorTextureInfo().setWrapS(a.getWrapS()).setWrapT(a.getWrapT()) }
    const uv = p.getAttribute('TEXCOORD_0'), o = donante.createPrimitive().setMaterial(mt).setIndices(acc('SCALAR', new Uint32Array(p.getIndices().getArray()))).setAttribute('POSITION', acc('VEC3', new Float32Array(q))).setAttribute('NORMAL', acc('VEC3', new Float32Array(nor.flatMap((v) => gira(Gi, v))))).setAttribute('JOINTS_0', acc('VEC4', jj)).setAttribute('WEIGHTS_0', acc('VEC4', ww)); if (uv) { const f = []; for (let i = 0; i < uv.getCount(); i++) f.push(...uv.getElement(i, [])); o.setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(f))) } nueva.addPrimitive(o)
  }
  for (const x of mallasD) x.setMesh(null).setSkin(null); rd.listScenes()[0].addChild(donante.createNode('injerto').setMesh(nueva).setSkin(piel))
  return suma / n / alto
}
const mulM = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o }
// Quien ya tiene una postura buena pero ningún movimiento propio toma prestado el de otro: solo cuánto se mueve cada parte desde su punto de partida. Los pies se quedan clavados.
const BUSCA = { pelvis: ['waist'], torso: ['spine_01', 'spine', 'spine_a', 'waist_a'], pecho: ['spine_02', 'spine_01', 'spine'], cabeza: ['head', 'head_a', 'neck', 'neck_01'], mandibula: ['jaw', 'lower_jaw', 'jaw_a', 'lower_jaw_01'], cola1: ['tail_01', 'tail_a_01'], cola2: ['tail_02', 'tail_a_02'], cola3: ['tail_03', 'tail_a_03'] }
for (const [i, l] of [['I', 'left'], ['D', 'right']]) Object.assign(BUSCA, { ['brazo' + i]: ['arm_01', 'arm_a_01', 'a_arm_01', 'feeler_01', 'wing_a_01'].map((x) => l + '_' + x), ['antebrazo' + i]: ['arm_02', 'arm_a_02', 'a_arm_02', 'feeler_02', 'wing_a_02'].map((x) => l + '_' + x), ['ala' + i]: ['wing_01', 'wing_a_01', 'wing', 'arm_01'].map((x) => l + '_' + x) })
export function presta(donante, clip, G, papeles, { quieto = /^muslo/, tope = 0.45, fuerza = 1 } = {}) {
  const J = donante.getRoot().listSkins()[0].listJoints(), por = new Map(J.map((n) => [n.getName().replace(/_\d{3}$/, ''), n])), de = papeles.map((p) => (quieto.test(p) ? null : (BUSCA[p] || []).map((x) => por.get(x)).find(Boolean) || null)), q0 = de.map((n) => n && cj(un(n.getWorldRotation()))), ps = de.map((n) => n && gira(G, n.getWorldTranslation())), todo = J.map((n) => gira(G, n.getWorldTranslation())), alto = Math.max(...[0, 1, 2].map((e) => Math.max(...todo.map((p) => p[e])) - Math.min(...todo.map((p) => p[e])))) || 1, Gi = cj(G)
  return { hay: de.filter(Boolean).length, lee: () => de.map((n, i) => (n ? { D: un(qm(qm(G, qm(un(n.getWorldRotation()), q0[i])), Gi)), p: menos(gira(G, n.getWorldTranslation()), ps[i]).map((x) => x / alto) } : null)), tope, fuerza }
}
export const giros = { qm, cj, un, gira }
