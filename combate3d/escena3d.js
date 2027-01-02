// Lo común a las dos vistas 3D: Pokémon (gestos y física), ataques y calidad. Los estilos de ataque están en ataques.js y los dibujos en efectos.js. El escenario y la cámara los pone cada vista (movil.js o pc.js).
import { CONTACTO, CUERPO, GESTOS, POSES, estilo } from './ataques.js'
import { Chispas, Efectos, TIPOS } from './efectos.js'
import { Firmas, VARIOS } from './firmas.js'
import { Ball, rayo } from './ball.js'
import { POSTURAS, POSTURAS_3DS, SERENOS, SERENOS_3DS, EN_EL_AIRE, TENDIDOS, BOCA, MODERA } from './posturas.js'
import { CALMAS, CALMAS_3DS } from './calmas.js'
import { Objetos } from './objetos.js'
import { emblema } from './emblemas.js'
import { crisalida } from './crisalida.js'
import { Energia } from './energia.js'
import { guarda, suelta } from './calor.js'
export const al = (a, b) => a + Math.random() * (b - a)
export const lim = (v, a, b) => Math.max(a, Math.min(b, v))
export const suave = (k) => k * k * (3 - 2 * k)
const entra2 = (k) => k * k, sale2 = (k) => 1 - (1 - k) * (1 - k)

export const CALIDADES = {
  alta: { px: 2, sombra: 2048, borde: true, partes: 1, adorno: 1 },
  media: { px: 2, sombra: 1024, borde: true, partes: 0.7, adorno: 0.6 },
  baja: { px: 1.5, sombra: 0, borde: false, partes: 0.4, adorno: 0.3 },
}

// ---- Pokémon ----
// El variocolor es el mismo modelo con otras texturas: van todas en una imagen, una debajo de otra, y solo se descarga si hace falta. r.t: { nombre de la textura: [desde qué altura, ancho, alto] }
export async function brilla(g, r, bytes) {
  const im = new Blob([bytes], { type: 'image/webp' }), hechas = new Map(), mapas = new Set()
  g.scene.traverse((o) => { const m = o.material?.map; if (m && r.t[m.name]) mapas.add(m) })
  for (const m of mapas) { const [y, w, h] = r.t[m.name]; if (!hechas.has(m.source)) hechas.set(m.source, createImageBitmap(im, 0, y, w, h, { premultiplyAlpha: 'none' }).then((b) => { m.image = b })); await hechas.get(m.source); m.needsUpdate = true }
}
const MARCA = { garra: 'garra', puno: 'puno', patada: 'puno', mordisco: 'diente', cola: 'tajo', latigo: 'tajo', tajo: 'tajo' }
// Contacto: altura del salto, duración del viaje e inclinación del cuerpo.
const VIAJE = { embestida: [0.12, 360, 0.3], garra: [0.4, 380, 0.15], puno: [0.18, 360, 0.18], patada: [0.85, 420, -0.25], mordisco: [0.3, 380, 0.2], cola: [0.45, 420, 0.05], salto: [2.3, 560, 0.55], giro: [0.25, 420, 0.1] }
const CERO = [0, 0, 0], TAU = 6.283
// De la altura oficial (m) a lo que mide en el campo. La curva sube siempre: uno de 20 cm se ve, uno de 12 m cabe y nunca sale más grande el que es más pequeño. medida: [tope al que se acerca, curva, fuerza].
export const enCampo = (h, [M, c, p] = [3.2, 1.6, 0.85]) => Math.max(0.48, (M * h ** p) / (c + h ** p)) /* los de 20 cm no se pierden de vista */
// Lo que cuenta como su tamaño: de pie, el alto; a cuatro patas o alargado, también el largo; con las alas abiertas, parte del ancho.
export const bulto = ([x, y, z]) => Math.max(y, 0.62 * z, 0.5 * x)
// Los puntos que pueden tocar el suelo: de cada hueso, lo más bajo, lo más alto y lo más alejado que mueve. Con ellos se sabe en cada momento hasta dónde llega el cuerpo sin mirar toda la malla.
const visto = (h) => { for (; h?.isBone || h?.name?.startsWith('ec_'); h = h.parent) if (h.scale.x < 0.01) return false; return true }
const deCola = (h, patas) => { for (; h?.name?.startsWith('ec_'); h = h.parent) if (patas ? patas.test(h.name) : /^ec_(cola|cabeza)/.test(h.name)) return patas ? 0 : 1; else if (patas && /^ec_brazo/.test(h.name)) return 3; return patas ? 1 : 0 } // 1: no es pata (cola, melena, brazos)
function puntas(mallas, T, patas) {
  const v = new T.Vector3(), c = new T.Vector3(), L = []
  for (const o of mallas) {
    const P = o.geometry.attributes.position, S = o.geometry.attributes.skinIndex, W = o.geometry.attributes.skinWeight, H = new Map(); if (!S) continue
    const fuera = o.geometry.userData.sueltos /* bigotes y mechones: que rocen el suelo no levanta el cuerpo */; for (let i = 0; i < P.count; i++) { if (fuera?.has(i)) continue; let h = 0, w = -1; for (let k = 0; k < 4; k++) if (W.getComponent(i, k) > w) { w = W.getComponent(i, k); h = S.getComponent(i, k) } v.fromBufferAttribute(P, i); const e = H.get(h) || H.set(h, { n: 0, c: [0, 0, 0], y0: [9e9, 0], y1: [-9e9, 0], z0: [9e9, 0], z1: [-9e9, 0], x0: [9e9, 0], x1: [-9e9, 0], a0: [9e9, 0], a1: [-9e9, 0], b0: [9e9, 0], b1: [-9e9, 0] }).get(h); e.n++; for (const [k, x] of [['y', v.y], ['z', v.z], ['x', v.x], ['a', v.y + v.z], ['b', v.y - v.z]]) { if (x < e[k + 0][0]) e[k + 0] = [x, i]; if (x > e[k + 1][0]) e[k + 1] = [x, i] } }
    for (const [h, e] of H) if (visto(o.skeleton.bones[h]) /* lo que se ha escondido no cuenta */) for (const k of new Set([e.y0[1], e.y1[1], e.z0[1], e.z1[1], e.x0[1], e.x1[1], e.a0[1], e.a1[1], e.b0[1], e.b1[1]])) L.push([o, k, deCola(o.skeleton.bones[h], patas)])
  }
  return L
}
// Hay modelos cuya única animación es correr, saltar o pegar. Para esperar se toma su postura (la media de todo el gesto, o la de un momento) y de lo demás queda solo un balanceo, más lento. s: [cuánto se mueve, rapidez, momento de 0 a 1]
function serena(e, s) {
  if (!s) return; const [k, v = 1, en] = s
  for (const p of e.pistas) {
    const a = p.giro ? 4 : 3, n = p.t.length, V = Float32Array.from(p.v), M = new Float32Array(a)
    if (en != null) { const i = Math.round(en * (n - 1)) * a; for (let j = 0; j < a; j++) M[j] = V[i + j] } else for (let i = 0; i < n - 1 || !i; i++) { let q = 0; if (p.giro) for (let j = 0; j < 4; j++) q += V[j] * V[i * a + j]; for (let j = 0; j < a; j++) M[j] += (q < 0 ? -1 : 1) * V[i * a + j] }
    const l = p.giro ? Math.hypot(...M) : en != null ? 1 : Math.max(1, n - 1); for (let j = 0; j < a; j++) M[j] /= l || 1
    for (let i = 0; i < n; i++) { let q = 0; if (p.giro) for (let j = 0; j < 4; j++) q += M[j] * V[i * a + j]; for (let j = 0; j < a; j++) V[i * a + j] = M[j] + ((q < 0 ? -1 : 1) * V[i * a + j] - M[j]) * k; if (p.giro) { const h = Math.hypot(V[i * a], V[i * a + 1], V[i * a + 2], V[i * a + 3]) || 1; for (let j = 0; j < 4; j++) V[i * a + j] /= h } }
    p.v = V
  }
  e.dura /= v
}
// Cambios de forma: colores de las ondas, chispas, tinte del cuerpo y colores de las esquirlas (solo la ilusión se rompe en trozos).
const MODOS = {
  mega: [['#ff5ac8', '#5ad0ff', '#ffe08a'], ['Hada', 'Luz', 'Eléctrico'], '#ffffff', null] /* los trozos morados de Dragón parecían piedras sueltas */,
  ilusion: [['#ff2a55', '#8a2aff', '#ff7a90'], ['Siniestro', 'Fantasma', 'Rojo'], '#a01850', ['#ff2a55', '#8a2aff', '#1a0826', '#ff8aa0']],
  copia: [['#d79aff', '#ffb8ec', '#a98bff'], ['Psíquico', 'Hada', 'Luz'], '#d8a8ff', null],
}
export class Pokemon {
  constructor(m, pos, mon) {
    const { T } = m
    this.m = m; this.pos = pos; this.mon = mon.replace('*', ''); this.raro = mon.endsWith('*'); this.f = m.fichas[mon] || {}; this.post = (this.f.sitio === 'modelos3ds/' && POSTURAS_3DS[this.mon]) || POSTURAS[this.mon] // «Charizard*» es el variocolor
    this.grupo = new T.Group(); this.cuerpo = new T.Group(); this.grupo.add(this.cuerpo)
    this.talla = this.talla0 = enCampo(this.f.alto || 1.5, m.medida)
    this.flota = this.post?.flota ?? this.f.flota ?? 0; this.alto = this.talla * (this.f.largo ? 0.6 : 1)
    this.masa = lim((this.f.alto || 1.5) / 1.5, 0.6, 2.2) // los grandes se mueven y rebotan más despacio
    this.calma = (this.f.sitio === 'modelos3ds/' ? CALMAS_3DS : CALMAS)[this.mon] || [1, 1, 1]; this.modera = (m.moderan?.[this.mon] ?? MODERA[this.mon] ?? 1) * this.calma[2]; this.abreBoca = BOCA[this.mon] ?? 1; this.gesto = 'quieto'; this.rapidez = 9; this.corre = 0; this.fis = { x: 0, vx: 0, z: 0, vz: 0, s: 0, vs: 0 }; this.muelles = {}; this.vel = new T.Vector3(); this.donde = null; this.fase = al(0, 9); this.brillo = 0; this.tinte = new T.Color(1, 1, 1); this.mats = []; this.huesos = {}; this.actual = {}
    const p = m.puestos[pos]; this.casa = new T.Vector3(p[0], 0, p[1]); this.mira = p[2]
    this.grupo.position.copy(this.casa); this.grupo.rotation.y = this.mira
    // Sombra sencilla de contacto: la única que hay en calidad baja.
    this.contacto = new T.Mesh(m.geo.plano, new T.MeshBasicMaterial({ map: m.tex.sombra, transparent: true, depthWrite: false, opacity: 0.5 }))
    this.contacto.rotation.x = -Math.PI / 2; this.contacto.position.y = 0.015; this.contacto.scale.setScalar(this.talla * 1.05); this.grupo.add(this.contacto)
  }
  viste(gltf) {
    const { T } = this.m, r = gltf.scene, f = this.f
    this.quitaDibujo()
    // La espera del propio juego: giros de cada hueso, que se suman a los gestos de aquí.
    const c = gltf.animations?.find((a) => a.name === 'espera'); this.espera = c && { dura: c.duration, pistas: c.tracks.map((x) => { const [h, que] = x.name.split('.'); return { h: h.replace(/^ec_/, ''), giro: que === 'quaternion', t: x.times, v: x.values } }), q: {} }; const calma = (f.sitio === 'modelos3ds/' && SERENOS_3DS[this.mon]) || SERENOS[this.mon]; if (this.espera) serena(this.espera, calma); this.apoya = !this.flota && !EN_EL_AIRE.has(this.mon) && !f.persona && !f.figura; // los de tierra pisan: si su animación los levanta, bajan
    this.pelvisViva = this.espera?.pistas.some((x) => x.h === 'pelvis' && !x.giro) // la espera ya recoloca la cadera en cada cuadro
    if (this.post?.caja) f.caja = this.post.caja
    if (!f.caja) { const b = new T.Box3().setFromObject(r, true), v = b.getSize(new T.Vector3()); f.caja = [v.x, v.y, v.z] }
// La altura de la Pokédex es la que se ve. A los alargados (cuatro patas, peces) el modelo viene medido de largo: se pasa a su altura.
    if (f.persona) this.talla = this.talla0
    else { this.talla = (this.talla0 * (f.enrosca ? 0.9 : 1)) / (this.post?.mide === 'largo' ? Math.max(...f.caja) : bulto(f.caja)); if (f.largo && !TENDIDOS.has(this.mon)) this.talla *= lim((0.9 * this.talla0) / (this.talla * f.caja[1]), 1, this.m.crece || 1.28) /* a cuatro patas o con mucha cola: que no salgan más bajos que uno que mide menos */; const tope = (this.pos[0] === 'p' && this.m.topeCerca) || this.m.topeAncho || 4.4, an = this.talla * f.caja[0]; const mio = this.pos[0] === 'p' && this.m.topeMio, gr = this.talla * Math.max(f.caja[0], f.caja[2] * 0.9, f.caja[1]); if (mio && gr > mio) this.talla *= (mio / gr) ** 0.75; if (an > tope && !mio) this.talla *= (tope / an) ** 0.7 /* los muy anchos ceden un poco, sin perder su sitio entre los demás */ }
    this.ancho = this.talla * f.caja[0]; this.alto = this.talla * f.caja[1]; this.fondo = this.talla * f.caja[2]; this.contacto.scale.setScalar(this.talla * lim(Math.max(f.caja[0], f.caja[2]) * 0.8, 0.7, 1.3)); r.scale.setScalar(this.talla)
    r.traverse((o) => { if (o.isBone || o.name.startsWith('ec_')) this.huesos[o.name.slice(3)] = o })
    for (const h in this.post?.nombra || {}) { const n = this.post.nombra[h], o = this.huesos[h]; if (!o) continue; delete this.huesos[h]; this.huesos[n] = o; for (const p of this.espera?.pistas || []) if (p.h === h) p.h = n } // huesos que el modelo trae sin nombre
    this.entero = !this.huesos.torso && !this.huesos.pecho ? (this.huesos.brazoI ? 0.55 : 0.85) : 0 // sin tronco que doblar (un Rotom, una piña de Falinks): el gesto lo hace el cuerpo entero
    // A cuatro patas los «brazos» son las patas de delante: los gestos se suavizan.
    const alt = (h) => { let y = 0, z = 0; for (; h && h.name.startsWith('ec_'); h = h.parent) { y += h.position.y; z += h.position.z } return [y, z] }, H = this.huesos, A = H.pelvis, B = H.pecho || H.torso; this.cuatro = f.cuatro || false; if (A && B && H.brazoI) { const p = alt(A), q = alt(H.cabeza || B); this.cuatro ||= q[1] - p[1] > Math.abs(q[0] - p[0]) * 1.15 }
    if (this.post?.bipedo) this.cuatro = false
    this.sueltos = Object.keys(H).filter((n) => /^m\d|^cola[23]$/.test(n)); this.aletea = !!(H.alaI || f.alas)
    const mallas = []; r.traverse((o) => { if (o.isSkinnedMesh) mallas.push(o) }); this.retoca(mallas)
    for (const o of mallas) {
      const v = o.material, fuego = v.name === 'fuego', claro = v.name === 'claro'; if (this.post?.entero === true || this.post?.entero?.includes(mallas.indexOf(o))) v.alphaTest = 0 // su textura dice transparente donde no lo es: se le recortaban trozos (las patas negras de Thievul)
      // Mismo material para todos, venga de donde venga el modelo: así parecen del mismo juego.
      const n = fuego ? this.m.matFuego() : claro ? new T.MeshLambertMaterial({ map: v.map, color: v.color, transparent: true, opacity: 0.34, depthWrite: false, side: 0 }) : this.m.piel ? this.m.piel(v, f.figura || !!f.vistas) : new T.MeshToonMaterial({ map: v.map, color: v.color, gradientMap: this.m.tex.tonos, side: v.side, alphaTest: v.alphaTest, alphaToCoverage: v.alphaTest > 0 })
      if (v.map) { v.map.anisotropy = 4 }
      if (claro && this.post?.claro) n.opacity = this.post.claro
      const suyo = this.raro && this.post?.brillante?.[mallas.indexOf(o)]; if (Array.isArray(suyo)) { n.color.r *= suyo[0]; n.color.g *= suyo[1]; n.color.b *= suyo[2] } else if (suyo) { n.color.set(suyo); n.map = null } // piezas de color liso: su variocolor no va en la textura
      if (this.post?.tono && !this.raro && !fuego) { const [x, y, z] = this.post.tono; n.color.r *= x; n.color.g *= y; n.color.b *= z } // el color de su dibujo
      if (!this.m.piel && !fuego && !claro) n.color.multiplyScalar(0.84) // al sol, la luz suma más de 1 y blanqueaba los colores
      // Figuras en móvil: el contorno de los demás. Su transparencia dice a qué distancia está el borde: lo de fuera, hasta donde llega el recorte, va del color de la línea.
      if (f.vistas) { this.proyecta(n, f, o.geometry); o.onBeforeRender = (_, __, cam) => this.angulo(cam) }
      if (f.figura && !f.persona && !this.m.piel && this.m.q.borde) { n.alphaTest = 0.3; n.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat orilla = diffuseColor.a;').replace('#include <opaque_fragment>', 'outgoingLight = mix( vec3( 0.012, 0.007, 0.03 ), outgoingLight, smoothstep( 0.46, 0.56, orilla ) );\n#include <opaque_fragment>') } }
      if (v.userData.dentro) { const c = new T.Color(v.userData.dentro), antes = n.onBeforeCompile; n.side = T.DoubleSide; n.onBeforeCompile = (s, r) => { antes?.call(n, s, r); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb=vec3(${[c.r, c.g, c.b].map((x) => x.toFixed(3))});`) }; n.customProgramCacheKey = () => 'dentro' + v.userData.dentro + (this.m.piel ? 'p' : '') }
      if (v.userData.encima) { n.transparent = true; n.polygonOffset = true; n.polygonOffsetFactor = 0; n.polygonOffsetUnits = -9000 }
      o.material = n; o.frustumCulled = false; o.castShadow = !fuego && !claro; o.receiveShadow = !!this.m.piel && !fuego && !claro && !f.figura; if (f.figura && this.m.piel) n.color.multiplyScalar(0.72); if (claro) { o.renderOrder = v.userData.encima ? 2 : 1; if (v.userData.encima) n.opacity = 0.95; continue }
      if (!fuego) this.mats.push(n)
      if (!fuego && this.m.q.borde && !this.m.piel && !f.figura && !f.vistas && !f.sinBorde && !this.post?.sinLinea) { const b = new T.SkinnedMesh(o.geometry, this.m.linea(n)); b.bind(o.skeleton, o.bindMatrix); b.frustumCulled = false; b.position.copy(o.position); b.quaternion.copy(o.quaternion); b.scale.copy(o.scale); o.parent.add(b) }
    }
    this.pisa = f.persona || f.figura ? null : puntas(mallas.filter((o) => !/^(claro|fuego)$/.test(o.material.name)), T, this.huesos.musloI && (this.cuatro ? /^ec_(muslo|brazo)/ : /^ec_muslo/)); this.alza = 0
    this.dibujo = r; r.rotation.order = 'YXZ'; if (f.figura) this.caras = [r.getObjectByName('cuerpo'), r.getObjectByName('espalda')]; this.cuerpo.add(r); if (this.gira) r.add(this.gira); this.en3d = true
  }
  // Arreglos de posturas.js que no son un giro: piezas que sobran, bigotes que venían rectos y lo que al modelo le falta.
  retoca(mallas) {
    const p = this.post, { T } = this.m; if (!p) return
    // une: { hueso: otro } engancha al otro hueso lo que colgaba del primero (brazos atados a la raíz, que se quedaban en el aire al moverse el cuerpo).
    for (const de in p.une || {}) for (const o of mallas) {
      const B = o.skeleton.bones, a = B.findIndex((b) => b.name === 'ec_' + de), b = B.findIndex((x) => x.name === 'ec_' + p.une[de]), S = o.geometry.attributes.skinIndex; if (a < 0 || b < 0 || o.geometry.userData['une' + de]) continue; o.geometry.userData['une' + de] = true
      const V = new Uint16Array(S.count * 4); for (let i = 0; i < V.length; i++) { const x = S.getComponent(i >> 2, i & 3); V[i] = x === a ? b : x } o.geometry.setAttribute('skinIndex', new T.BufferAttribute(V, 4))
    }
    for (const h in p.cuelga || {}) { this.huesos[h]?.updateWorldMatrix(true, false); for (const n of p.cuelga[h]) if (this.huesos[n]) this.huesos[h].attach(this.huesos[n]) }
    if (this.espera && p.sin) { const S = new Set([...Object.keys(p.mueve || {}), ...Object.values(p.cuelga || {}).flat()].filter((h) => p.sin.includes(h))); if (S.size) this.espera.pistas = this.espera.pistas.filter((x) => x.giro || !S.has(x.h)) } // que su animación no los devuelva a donde estaban
    for (const h in p.mueve || {}) this.huesos[h]?.position.set(...p.mueve[h]) // piezas que en su dibujo van en otro sitio
    if (p.nitida) for (const o of mallas) { const t = o.material.map; if (t) { t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true } }
    for (const i of p.encima || []) if (mallas[i]) { const o = mallas[i]; o.material.userData.encima = true; o.renderOrder = 2 } // la cara de Spiritomb va por delante de su niebla
    for (const h of p.encoge || []) this.huesos[h]?.scale.setScalar(0.0001)
    for (const h in p.escala || {}) this.huesos[h]?.scale.setScalar(p.escala[h]) // una cola demasiado larga
    // corre: { hueso: [x, y, z] } mueve los puntos de ese hueso sin mover los que cuelgan de él. curva: [[huesos], cuánto, ondas, eje] riza lo que venía recto (llamas, colas).
    if (p.corre || p.curva) for (const o of mallas) {
      const g = o.geometry, Q = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight; if (!I || g.userData.corrida) continue; g.userData.corrida = true
      const B = o.skeleton.bones, V = new Float32Array(Q.count * 3), M = new T.Matrix4(), raiz = new T.Vector3(), q = new T.Vector3(), de = (h, L) => { for (; h?.name?.startsWith('ec_'); h = h.parent) if (L.includes(h.name.slice(3))) return h; return null }, dom = (i) => { let h = 0, w = -1; for (let k = 0; k < 4; k++) if (W.getComponent(i, k) > w) { w = W.getComponent(i, k); h = I.getComponent(i, k) } return h }
      const inv = o.bindMatrix.clone().invert(), donde = (h, v) => v.setFromMatrixPosition(M.copy(o.skeleton.boneInverses[B.indexOf(h)]).invert()).applyMatrix4(inv)
      for (let i = 0; i < Q.count; i++) { q.fromBufferAttribute(Q, i); const m = p.corre?.[B[dom(i)].name.slice(3)]; if (m) q.add(raiz.set(...m)); q.toArray(V, i * 3) }
      for (const [L, cuanto, ondas, eje = 1] of p.curva || []) { const por = new Map(); for (let i = 0; i < Q.count; i++) { const h = de(B[dom(i)], L); if (h) (por.get(h) || por.set(h, []).get(h)).push(i) } for (const [h, l] of por) { if (!B.includes(h)) continue; donde(h, raiz); let X = 0; const d = l.map((i) => { const x = q.fromArray(V, i * 3).distanceTo(raiz); X = Math.max(X, x); return x }); l.forEach((i, k) => { const u = d[k] / X; V[i * 3 + eje] += cuanto * X * u * Math.sin(u * ondas * 6.283) }) } }
      g.setAttribute('position', new T.BufferAttribute(V, 3))
    }
    if (p.dobla) for (const o of mallas) {
      const Q = o.geometry.attributes.position, I = o.geometry.attributes.skinIndex, W = o.geometry.attributes.skinWeight, L = []; if (o.geometry.userData.doblada || !I) continue; o.geometry.userData.doblada = true
      const V = new Float32Array(Q.count * 3), [hueso, de, baja, atras, junta] = p.dobla; let X = 0; for (let i = 0; i < Q.count; i++) { V.set([Q.getX(i), Q.getY(i), Q.getZ(i)], i * 3); let h = 0, w = -1; for (let q = 0; q < 4; q++) if (W.getComponent(i, q) > w) { w = W.getComponent(i, q); h = I.getComponent(i, q) } if (o.skeleton.bones[h].name === 'ec_' + hueso) { L.push(i); X = Math.max(X, Math.abs(V[i * 3])) } }
      for (const i of L) { const x = V[i * 3], k = (Math.abs(x) / X - de) / (1 - de); if (k > 0) { (o.geometry.userData.sueltos ||= new Set()).add(i); V[i * 3] = x * (1 - junta * k); V[i * 3 + 1] -= baja * X * k * k; V[i * 3 + 2] -= atras * X * k } } o.geometry.setAttribute('position', new T.BufferAttribute(V, 3))
    }
    // copia: { huesos: de } pinta los puntos de unos huesos con el color de otro (una pieza que venía en negro).
    for (const de in p.copia || {}) for (const o of mallas) {
      const g = o.geometry, I = g.attributes.skinIndex, W = g.attributes.skinWeight, U = g.attributes.uv; if (!I || !U || g.userData['copia' + de]) continue; g.userData['copia' + de] = true
      const B = o.skeleton.bones, dom = (i) => { let h = 0, w = -1; for (let k = 0; k < 4; k++) if (W.getComponent(i, k) > w) { w = W.getComponent(i, k); h = I.getComponent(i, k) } return B[h].name.slice(3) }, suyos = de.split(','), L = [], V = new Float32Array(U.count * 2); let modelo = null
      for (let i = 0; i < U.count; i++) { V[i * 2] = U.getX(i); V[i * 2 + 1] = U.getY(i); const d = dom(i); if (suyos.includes(d)) L.push(i); else if (d === p.copia[de] && !modelo) modelo = [U.getX(i), U.getY(i)] }
      if (modelo && L.length) { for (const i of L) V.set(modelo, i * 2); g.setAttribute('uv', new T.BufferAttribute(V, 2)) }
    }
    // abre: [[desde, hasta, cuánto, abanico], …] levanta gajos enteros de un cuerpo redondo por su bisagra [radio, altura] (las patas de Toxapex, que venían cerradas y le tapaban la cara). Ángulos desde el frente. dentro: el color de la cara de dentro.
    if (p.abre) for (const o of mallas) {
      if (o.geometry.userData.abierta) continue; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), pieza = gajos(o.geometry), I = o.geometry.index?.array; g.userData = { ...o.geometry.userData, abierta: true }
      const Q = g.attributes.position, N = g.attributes.normal, V = new Float32Array(Q.count * 3), U = new Float32Array(Q.count * 3), v = new T.Vector3(), n = new T.Vector3(), e = new T.Vector3(), b = new T.Vector3(), q = new T.Quaternion(), q2 = new T.Quaternion(), z = new T.Vector3(0, 0, 1), [r0, y0] = p.bisagra
      for (let k = 0; k < Q.count; k += 3) {
        let x = 0, w = 0; for (let c = 0; c < 3; c++) { x += Q.getX(k + c); w += Q.getZ(k + c) } const [a0, cuantos, radio] = pieza[I ? I[k] : k], a = cuantos < 60 ? a0 : Math.atan2(x, w), s = (cuantos < 60 ? radio : Math.hypot(x, w) / 3) > r0 && p.abre.find(([d, h]) => a > d && a < h)
        if (s) { const m = (s[0] + s[1]) / 2; e.set(Math.cos(m), 0, -Math.sin(m)); b.set(Math.sin(m) * r0, y0, Math.cos(m) * r0); q.setFromAxisAngle(e, -s[2]).premultiply(q2.setFromAxisAngle(z, -(s[3] || 0))) }
        for (let c = k; c < k + 3; c++) { v.fromBufferAttribute(Q, c); n.fromBufferAttribute(N, c); if (s) { v.sub(b).applyQuaternion(q).add(b); n.applyQuaternion(q) } v.toArray(V, c * 3); n.toArray(U, c * 3) }
      }
      g.setAttribute('position', new T.BufferAttribute(V, 3)); g.setAttribute('normal', new T.BufferAttribute(U, 3)); o.geometry = g; o.material.side = T.DoubleSide; o.material.userData.dentro = p.dentro
    }
    if (p.quita) { const [i, fuera] = p.quita, g = mallas[i]?.geometry, Q = g?.attributes.position; if (Q && !g.userData.quitada) { g.userData.quitada = true; const n = (g.userData.sueltos ||= new Set()), I = g.index.array, s = []; for (let v = 0; v < Q.count; v++) if (fuera(Q.getX(v), Q.getY(v), Q.getZ(v))) n.add(v); for (let k = 0; k < I.length; k += 3) if (!n.has(I[k])) s.push(I[k], I[k + 1], I[k + 2]); g.setIndex(s) } } // un trozo suelto que no es del Pokémon
    if (p.recoge) { // recoge: [malla, x, y]: lo que sobresale a los lados por encima de esa altura se mete dentro
      const [i, mx, my] = p.recoge, g = mallas[i]?.geometry, Q = g?.attributes.position; if (Q && !g.userData.recogida) { g.userData.recogida = true; const V = new Float32Array(Q.count * 3); for (let v = 0; v < Q.count; v++) V.set(Math.abs(Q.getX(v)) > mx && Q.getY(v) > my ? [0, my, 0] : [Q.getX(v), Q.getY(v), Q.getZ(v)], v * 3); g.setAttribute('position', new T.BufferAttribute(V, 3)) }
    }
    // Brazos sin huesos: sus puntos pasan de una línea (de) a otra (a). traza: [malla, lado, de, a, fondo]
    for (const [i, lado, de, a, z] of p.traza || []) {
      const g = mallas[i]?.geometry, Q = g?.attributes.position; if (!Q || g.userData['traza' + lado]) continue; g.userData['traza' + lado] = true
      const n = Q.count, V = new Float32Array(n * 3), N = g.attributes.normal, U = new Float32Array(n * 3), norma = (L) => L.map((_, k) => { let x = 0, y = 0; for (const [u, w] of [[k - 1, k], [k, k + 1]]) if (L[u] && L[w]) { const l = Math.hypot(L[w][0] - L[u][0], L[w][1] - L[u][1]); x -= (L[w][1] - L[u][1]) / l; y += (L[w][0] - L[u][0]) / l } const l = Math.hypot(x, y); return [x / l, y / l] }), nd = norma(de), na = norma(a)
      for (let v = 0; v < n; v++) {
        const x = Q.getX(v) * lado, y = Q.getY(v); let X = x, Y = y, Z = Q.getZ(v), nx = N.getX(v) * lado, ny = N.getY(v), m = 9, k = 0, t = 0
        if (x > de[0][0]) for (let s = 0; s < de.length - 1; s++) { const [ax, ay] = de[s], bx = de[s + 1][0] - ax, by = de[s + 1][1] - ay, u = ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by), w = lim(u, s ? 0 : -9, s < de.length - 2 ? 1 : 9), e = Math.hypot(x - ax - bx * w, y - ay - by * w); if (e < m) { m = e; k = s; t = w } }
        if (m < 9 && (k || t > 0)) {
          const en = (L) => [0, 1].map((e) => L[k][e] + (L[k + 1][e] - L[k][e]) * t), tt = lim(t, 0, 1), eje = (L) => { const r = [0, 1].map((e) => L[k][e] + (L[k + 1][e] - L[k][e]) * tt), l = Math.hypot(...r); return r.map((o) => o / l) }, p0 = en(de), p1 = en(a), e0 = eje(nd), e1 = eje(na), d = (x - p0[0]) * e0[0] + (y - p0[1]) * e0[1], c = e0[0] * e1[0] + e0[1] * e1[1], s = e0[0] * e1[1] - e0[1] * e1[0]
          X = p1[0] + e1[0] * d; Y = p1[1] + e1[1] * d; [nx, ny] = [nx * c - ny * s, nx * s + ny * c]; if (z != null) Z += (z - Z) * lim(k + t, 0, 1) * 0.92
        }
        V.set([X * lado, Y, Z], v * 3); U.set([nx * lado, ny, N.getZ(v)], v * 3)
      }
      g.setAttribute('position', new T.BufferAttribute(V, 3)); g.setAttribute('normal', new T.BufferAttribute(U, 3))
    }
    if (p.shuriken) { // cuatro cuchillas de agua que giran sobre él
      const V = [], n = 4, P = (i) => { const a = (i / n) * Math.PI + (i % 2 ? 0.32 : 0), q = i % 2 ? 0.2 : 1; return [Math.cos(a) * q, 0, Math.sin(a) * q] }; for (const y of [0.09, -0.09]) for (let i = 0; i < n * 2; i++) V.push(0, y, 0, ...(y > 0 ? [...P(i + 1), ...P(i)] : [...P(i), ...P(i + 1)])); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(V), 3)); g.computeVertexNormals()
      const o = new T.Mesh(g, new T.MeshLambertMaterial({ color: '#4fd0ff', emissive: '#1f86c8', emissiveIntensity: 0.55, transparent: true, opacity: 0.82, side: T.DoubleSide })), [y, e] = p.shuriken; o.position.y = y; o.scale.setScalar(e); this.gira = o
    }
  }
  // Mientras el modelo no llega (o si no existe) se ve su imagen, siempre de cara a la cámara.
  imagen(tex) {
    if (this.en3d) return
    const { T } = this.m; this.quitaDibujo()
    const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.35, side: T.DoubleSide }), p = new T.Mesh(this.m.geo.plano, mat)
    const e = this.talla * 1.15; p.scale.set(e, e, 1); p.position.y = e / 2; this.dibujo = p; this.cartel = p; this.cuerpo.add(p)
  }
  quitaDibujo() { if (this.dibujo) { this.cuerpo.remove(this.dibujo); this.dibujo = this.cartel = null } }
  haz(g, rapidez = 9) { this.gesto = g; this.rapidez = rapidez }
  centro(v = 0.55) { return new this.m.T.Vector3(this.grupo.position.x, this.grupo.position.y + this.alto * v + this.flota, this.grupo.position.z) }
  delante() { const y = this.grupo.rotation.y; return new this.m.T.Vector3(Math.sin(y), 0, Math.cos(y)) }
  // De dónde sale lo que lanza: de la boca o de entre las manos.
  boca() { const h = this.huesos.cabeza, p = new this.m.T.Vector3(); if (h) h.getWorldPosition(p); else p.copy(this.centro(0.7)); return p.addScaledVector(this.delante(), Math.min(this.fondo || 1, 2.4) * (this.cuatro ? 0.22 : 0.4)) }
  manos() { return this.centro(0.55).addScaledVector(this.delante(), Math.min(this.fondo || 1, 2) * 0.45 + 0.25) }
  // Lo que se nota del movimiento: el cuerpo se inclina al arrancar y frenar, se aplasta al caer, y orejas, colas y cintas llegan tarde.
  fisica(dt) {
    const { T } = this.m, F = this.fis, d = dt / 1000, giro = this.grupo.rotation.y, p = this.cuerpo.position.clone().applyAxisAngle(this.m.eje, giro).add(this.grupo.position); if (!d) return
    if (!this.donde) { this.donde = p; this.giro0 = giro; this.vgiro = 0; return }
    const v = p.clone().sub(this.donde).divideScalar(d), dv = v.clone().sub(this.vel), vg = (giro - this.giro0) / d, dg = lim(vg - this.vgiro, -12, 12); this.donde = p; this.giro0 = giro; this.vgiro = vg; this.vel.copy(v)
    if (dv.length() < 30 && !this.m.quieto) {
      dv.applyAxisAngle(this.m.eje, -giro); dv.x = lim(dv.x, -9, 9); dv.y = lim(dv.y, -9, 9); dv.z = lim(dv.z, -9, 9)
      F.vx += dv.z * 0.3; F.vz -= dv.x * 0.3; F.vs -= dv.y * 0.34
      this.sueltos?.forEach((n, i) => { const q = (this.muelles[n] ||= [0, 0, 0, 0, 0, 0]); q[3] -= dv.z * 0.75 + dv.y * 0.45; q[4] -= dg * 0.35; q[5] += dv.x * 0.7 })
    }
    const w = 13 / Math.sqrt(this.masa), n = Math.max(1, Math.ceil(dt / 16)), h = d / n
    for (let i = 0; i < n; i++) { for (const [a, b, k, z] of [['x', 'vx', w * 0.8, 0.32], ['z', 'vz', w * 0.8, 0.32], ['s', 'vs', w * 1.15, 0.28]]) { F[b] += (-k * k * F[a] - 2 * z * k * F[b]) * h; F[a] += F[b] * h }
      for (const m in this.muelles) { const q = this.muelles[m], k = 9 + (m.charCodeAt(m.length - 1) % 4) * 1.6; for (let e = 0; e < 3; e++) { q[e + 3] += (-k * k * q[e] - 0.4 * k * q[e + 3]) * h; q[e] = lim(q[e] + q[e + 3] * h, -0.75, 0.75) } } }
    F.x = lim(F.x, -0.4, 0.4); F.z = lim(F.z, -0.4, 0.4); F.s = lim(F.s, -0.26, 0.26)
  }
  // Las figuras hechas con su dibujo oficial miran siempre hacia la cámara, con un poco de giro propio, y enseñan la espalda si van de espaldas. Devuelve -1 si hay que reflejarlas para que miren hacia donde toca.
  gira2d() {
    const c = this.m.camara.position, p = this.grupo.position, cam = Math.atan2(c.x - p.x, c.z - p.z), y = this.grupo.rotation.y, en = (a) => Math.atan2(Math.sin(a), Math.cos(a)), rel = en(y - cam)
    const atras = !!this.caras[1] && Math.abs(rel) > (this.atras ? 1.85 : 2.15) && !this.f.persona, res = lim(atras ? en(rel - Math.PI) : rel, -0.38, 0.38)
    if (this.atras !== atras) { this.atras = atras; this.caras[0].visible = !atras; if (this.caras[1]) this.caras[1].visible = atras }
    if (Math.abs(rel) > 0.12 && Math.abs(rel) < 3.02) this.dcha = rel > 0
    this.dibujo.rotation.y = en(cam + res * 0.8 - y); return this.dcha === !atras ? -1 : 1
  }
  // Pokémon sacados de un vídeo girándolos: la forma es 3D y su color es el fotograma del ángulo desde el que se mira, proyectado sobre ella como desde la cámara que lo grabó. Se mezclan los dos ángulos vecinos.
  proyecta(n, f, g) {
    const antes = n.onBeforeCompile, clave = n.customProgramCacheKey?.() || '', linea = !this.m.piel && this.m.q.borde, u = (this.proy ||= { uAng: { value: [0, 0] }, uCas: { value: [0, 0, 0, 0] }, uMez: { value: 0 }, uDim: { value: [f.columnas, Math.ceil(f.vistas.length / f.columnas)] }, uCam: { value: f.camara }, uGir: { value: [0, 1, 0] } }), alto = (q) => { q.computeBoundingBox?.(); let a = Infinity, b = -Infinity; for (let i = 0; i < q.count; i++) { const v = q.getY(i); a = Math.min(a, v); b = Math.max(b, v) } return b - a }; u.uGir.value[2] = alto(g.attributes.position) / alto(g.attributes._base)
    n.alphaTest = linea ? 0.4 : 0.5; n.defines = { ...n.defines, APLASTA: (f.aplasta ?? 0.7).toFixed(2) } // la forma sacada de siluetas engorda en los huecos: se acerca en parte a la imagen, sin perder el volumen
    n.customProgramCacheKey = () => clave + 'proyecta' + (linea ? 1 : 0)
    n.onBeforeCompile = (s, r) => {
      antes?.call(n, s, r); Object.assign(s.uniforms, u)
      s.vertexShader = `attribute vec3 _base;uniform vec2 uAng;uniform vec3 uGir;uniform vec4 uCam;varying vec4 vPro;
vec2 desde(vec3 p,float t){float s=sin(t),q=cos(t),a=sin(uCam.x),b=cos(uCam.x),x=p.x*q+p.z*s,z=-p.x*s+p.z*q,f=uCam.y/(uCam.y-z*b-p.y*a);return vec2(.5+.5*x*f,1.-((p.y*b-z*a)*f+uCam.w)/uCam.z);}
` + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed-=vec3(-uGir.x,0.,uGir.y)*(_base.z*uGir.y-_base.x*uGir.x)*uGir.z*APLASTA;\nvPro=vec4(desde(_base,uAng.x),desde(_base,uAng.y));')
      s.fragmentShader = 'uniform vec4 uCas;uniform vec2 uDim;uniform float uMez;varying vec4 vPro;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec4 pA=texture2D(map,(uCas.xy+clamp(vPro.xy,.006,.994))/uDim),pB=texture2D(map,(uCas.zw+clamp(vPro.zw,.006,.994))/uDim);
float mA=(1.-uMez)*smoothstep(.3,.6,pA.a)+.0001,mB=uMez*smoothstep(.3,.6,pB.a);float orilla=mix(pA.a,pB.a,uMez);diffuseColor.rgb*=(pA.rgb*mA+pB.rgb*mB)/(mA+mB);diffuseColor.a*=orilla;`)
      if (linea) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight=mix(vec3(.012,.007,.03),outgoingLight,smoothstep(.44,.52,orilla));\n#include <opaque_fragment>')
    }
  }
  // Los dos fotogramas entre los que está la cámara.
  angulo(cam) {
    const c = { x: cam.matrixWorld.elements[12], z: cam.matrixWorld.elements[14] }, p = this.grupo.position, V = this.f.vistas, n = V.length, G = 2 * Math.PI, den = (a) => ((a % G) + G) % G, r = this.grupo.rotation.y - Math.atan2(c.x - p.x, c.z - p.z), k = this.f.columnas; let a = 0, m = 9; for (let i = 0; i < n; i++) { const d = den(r - V[i]); if (d < m) { m = d; a = i } } const b = (a + 1) % n, x = lim(m / Math.max(0.01, den(V[b] - V[a])), 0, 1), u = this.proy, t = lim((x - 0.25) * 2, 0, 1)
    u.uGir.value[0] = Math.sin(r); u.uGir.value[1] = Math.cos(r); u.uAng.value = [V[a], V[b]]; u.uCas.value = [a % k, Math.floor(a / k), b % k, Math.floor(b / k)]; u.uMez.value = t * t * (3 - 2 * t)
  }
  // Congelado: un bloque de hielo de caras planas lo envuelve mientras dura.
  hiela(si) {
    if (si === !!this.hielo) return; if (!si) { this.grupo.remove(this.hielo); this.hielo.geometry.dispose(); this.hielo.material.dispose(); this.hielo = null; return } if (!this.en3d) return
    const { T } = this.m, g = new T.IcosahedronGeometry(0.62, 1), o = (this.hielo = new T.Mesh(g, new T.MeshLambertMaterial({ color: '#9fe2ff', emissive: '#2f86b8', emissiveIntensity: 0.35, transparent: true, opacity: 0.34, depthWrite: false, flatShading: true }))); o.scale.set(Math.max(0.7, this.ancho || 1), Math.max(0.7, this.alto * 1.05), Math.max(0.7, this.fondo || 1)); o.position.y = this.alto * 0.5 + this.flota; o.renderOrder = 3; this.grupo.add(o)
  }
  bota(f = 1) { this.fis.vs -= 2.2 * f }
  // Gestos sueltos en reposo: uno cada 5 a 10 segundos, nunca el mismo dos veces seguidas ni dos Pokémon a la vez. Devuelve [cabeza x, cabeza y, tronco x, giro del cuerpo, salto, cabeza z, boca].
  capricho(dt) {
    const o = [0, 0, 0, 0, 0, 0, 0], M = this.m; if (M.quieto || this.gesto !== 'quieto' || this.corre || this.f.persona) { this.cap = null; this.capEn = al(3000, 7000); return o }
    if (!this.cap) {
      this.capEn = (this.capEn ?? al(2500, 8000)) - dt; if (this.capEn > 0) return o
      const ya = M.reloj.ahora; if (ya - (M.ultimoCap ?? -9e9) < 1100) { this.capEn = al(500, 1400); return o } M.ultimoCap = ya
      const L = (this.cansado ? ['jadea', 'ladea', 'mira'] : ['mira', 'ladea', 'estira', 'olfatea', 'sacude', 'planta', this.flota || this.masa > 1.5 ? 'planta' : 'salta', this.huesos.mandibula ? 'ruge' : 'estira']).filter((x) => x !== this.capAntes), que = L[Math.floor(Math.random() * L.length)]
      this.cap = { que, t: 0, l: Math.random() < 0.5 ? -1 : 1 }; this.capAntes = que; if (que === 'sacude') this.agita(1.6); if (que === 'planta') this.agita(0.8); return o
    }
    const c = this.cap, ms = { mira: 2300, ladea: 1700, estira: 1900, olfatea: 1800, salta: 620, sacude: 800, planta: 1300, ruge: 1500, jadea: 2200 }[c.que] * Math.sqrt(this.masa), k = (c.t += dt) / ms; if (k >= 1) { this.cap = null; this.capEn = Math.max(2500, al(5000, 9000) - ms) /* de un gesto al siguiente, de 5 a 10 segundos contando lo que dura */; if (c.que === 'salta') this.bota(0.6); return o }
    const s = Math.sin(k * Math.PI), q = this.cuatro ? 0.8 : 1, f = this.modera
    if (c.que === 'mira') { o[1] = 0.42 * c.l * Math.sin(k * TAU) * q; o[3] = o[1] * 0.3 }
    else if (c.que === 'ladea') { o[5] = 0.22 * c.l * s * q; o[1] = 0.1 * c.l * s }
    else if (c.que === 'estira') { o[0] = -0.24 * s * f; o[2] = -0.12 * s * f }
    else if (c.que === 'olfatea') { o[0] = (0.2 * s + 0.035 * Math.sin(k * 44) * s) * f; o[2] = 0.06 * s * f }
    else if (c.que === 'salta') o[4] = 0.13 * Math.abs(Math.sin(k * TAU)) * Math.min(1.4, this.talla / 2)
    else if (c.que === 'planta') { o[2] = 0.09 * s * f; o[3] = 0.06 * c.l * s; o[0] = -0.08 * s }
    else if (c.que === 'ruge') { const a = Math.min(1, s * 1.6); o[0] = -0.2 * a * f; o[2] = -0.06 * a * f; o[6] = 0.34 * a * Math.min(f, this.abreBoca) }
    else if (c.que === 'jadea') { o[0] = 0.07 * Math.sin(k * 25) * s; o[2] = 0.05 * Math.sin(k * 25 - 0.6) * s }
    else o[3] = 0.055 * Math.sin(k * 30) * Math.sin(Math.min(1, k * 5) * 1.5708) * (1 - k) * Math.min(1, 1.6 / Math.max(1, (this.fondo || 1) / this.alto))
    return o
  }
  // Un empujón a lo que cuelga (colas, orejas, cintas): llega tarde y se asienta solo.
  agita(f) { this.sueltos?.forEach((n, i) => { const q = (this.muelles[n] ||= [0, 0, 0, 0, 0, 0]); q[3] += al(-0.6, 0.6) * f; q[4] += (i % 2 ? -1 : 1) * f; q[5] += al(-0.6, 0.6) * f }) }
  // Dónde va la espera en este momento. «fuerza» la apaga poco a poco al caer.
  // Casi todas las esperas duran unos 2 segundos y, repetidas igual, parecían un robot: las cortas van más despacio y cada vuelta cambia de rapidez y de fuerza (al: cuánto se aparta de su postura media).
  respira(dt, vivo) {
    const { T } = this.m, e = this.espera, s = (e.s = (e.s ?? this.fase * 7) + dt / 1000)
    if (!e.medias) { e.medias = true; for (const p of e.pistas) { const a = p.giro ? 4 : 3, n = p.t.length, M = new Float32Array(a); if (p.giro) { p.v = Float32Array.from(p.v); for (let i = 1; i < n; i++) { let q = 0; for (let j = 0; j < 4; j++) q += p.v[(i - 1) * 4 + j] * p.v[i * 4 + j]; if (q < 0) for (let j = 0; j < 4; j++) p.v[i * 4 + j] *= -1 } } for (let i = 0; i < n; i++) { let q = 0; if (p.giro) for (let j = 0; j < 4; j++) q += p.v[j] * p.v[i * a + j]; for (let j = 0; j < a; j++) M[j] += (q < 0 ? -1 : 1) * p.v[i * a + j] } const l = p.giro ? Math.hypot(...M) || 1 : n; p.m = M.map((x) => x / l); if (p.giro) { let u = 1; for (let i = 0; i < n; i++) u = Math.min(u, Math.abs(p.m[0] * p.v[i * 4] + p.m[1] * p.v[i * 4 + 1] + p.m[2] * p.v[i * 4 + 2] + p.m[3] * p.v[i * 4 + 3])); p.da = u < 0.6 /* gira más de media vuelta: no tiene postura media que valga */; p.quieta = u > 0.9999 } }
      const fijas = new Set(e.pistas.filter((p) => p.giro && !p.quieta).map((p) => p.h)); this.tiesas = Object.keys(this.huesos).filter((h) => /^(m\d|cola\d)/.test(h) && !fijas.has(h) && !this.post?.ondea?.[h]); e.ritmo = this.apoya ? lim(e.dura / 3.6, 0.55, 1) : lim(e.dura / 2.2, 0.8, 1) /* quien vuela no puede aletear a cámara lenta */ }
    const va = e.ritmo * this.calma[1] * (1 + 0.16 * Math.sin(s * 0.37) + 0.09 * Math.sin(s * 0.83 + 2)) * (this.cansado ? 1.25 : 1), am = this.m.quieto ? 1 : this.calma[0] * ((this.apoya ? 0.8 : 0.9) + (this.apoya ? 0.2 : 0.1) * Math.sin(s * 0.53 + 1) * Math.cos(s * 0.21))
    e.f = (e.f ?? 1) + (vivo - (e.f ?? 1)) * Math.min(1, dt / 250); e.t = ((e.t ?? this.fase) + (dt / 1000) * vivo * va) % e.dura; if (this.m.quieto) e.t = 0
    for (const p of e.pistas) { const n = p.t.length - 1, x = (e.t / e.dura) * n, i = Math.min(n - 1, Math.floor(x)), k = x - i, a = p.giro ? 4 : 3, q = [0, 0, 0, 0]; for (let j = 0; j < a; j++) q[j] = p.v[i * a + j] * (1 - k) + p.v[(i + 1) * a + j] * k; if (p.giro) { const g = q[0] * p.m[0] + q[1] * p.m[1] + q[2] * p.m[2] + q[3] * p.m[3] < 0 ? -1 : 1; if (!p.da) for (let j = 0; j < 4; j++) q[j] = p.m[j] + (g * q[j] - p.m[j]) * am; (e.q[p.h] ||= new T.Quaternion()).set(q[0] * e.f, q[1] * e.f, q[2] * e.f, q[3]).normalize() } else this.huesos[p.h]?.position.set(p.m[0] + (q[0] - p.m[0]) * am, p.m[1] + (q[1] - p.m[1]) * am, p.m[2] + (q[2] - p.m[2]) * am) }
  }
  cuadro(dt, t) {
    this.fisica(dt)
    const g = GESTOS[this.gesto] || GESTOS.quieto, s = t / 1000 + this.fase, vivo = this.gesto === 'caido' || this.gesto === 'vencido' ? 0 : 1, vive = s / Math.sqrt(this.masa) // los grandes respiran más lento
    const r = Math.sin(vive * 2.3), l = Math.sin(vive * 1.05), c = this.corre * Math.sin(t * 0.024), q4 = this.cuatro, propia = this.espera, alas = this.f.alas, vuela = this.aletea && (this.flota > 0 || this.corre > 0 || this.grupo.position.y > 0.3), bat = this.aletea && !propia ? Math.sin((s * 8.5) / Math.sqrt(this.talla)) * (vuela ? 0.5 : 0.07) * vivo : 0, bat2 = this.aletea && !propia ? Math.sin((s * 8.5) / Math.sqrt(this.talla) - 0.9) * (vuela ? 0.3 : 0.04) * vivo : 0
    if (propia) this.respira(dt, vivo); const [cx0, cy, ct0, cg, cs, cz, cb] = this.capricho(dt), agota = (this.agotaK = (this.agotaK || 0) + ((this.cansado && !this.m.quieto ? 1 : 0) - (this.agotaK || 0)) * Math.min(1, dt / 600)) /* con poca vida: encorvado y con la respiración más honda */, cx = cx0 + agota * (0.13 + 0.05 * r) * this.modera, ct = ct0 + agota * (0.1 + 0.045 * r) * this.modera, poca = this.f.espera === 'prestada' ? 0.8 : 0.35 /* a quien toma el movimiento de otro se le nota poco: se le suma parte del calculado */
    const idle = propia ? { torso: [0.03 * r * poca + ct, 0.04 * l * poca, 0.015 * l * poca], pecho: [0.03 * r * poca, 0, 0], cabeza: [-0.035 * r * poca + cx, 0.09 * Math.sin(vive * 0.8) * poca + cy, cz], mandibula: [cb, 0, 0], cola1: [0, 0.09 * Math.sin(vive * 1.6) * poca, 0], brazoI: [-c, 0, 0], brazoD: [c * (q4 ? 0.8 : 1), 0, 0], musloI: [q4 ? -c : c, 0, 0], musloD: [q4 ? -c * 0.8 : -c, 0, 0] } : { torso: [0.035 * r + ct, 0.05 * l, 0.02 * l], pecho: [0.04 * r, 0.03 * l, 0], cabeza: [-0.05 * r + cx, 0.13 * Math.sin(vive * 0.8) + 0.05 * l + cy, 0.03 * l + cz], brazoI: q4 ? [c, 0, 0] : alas ? [0, 0, bat] : [0.05 * r - c, 0, 0.06 * r], brazoD: q4 ? [c * 0.8, 0, 0] : alas ? [0, 0, -bat] : [0.05 * r + c, 0, -0.06 * r], antebrazoI: alas ? [0, 0, bat2] : [-0.05 * r, 0, 0], antebrazoD: alas ? [0, 0, -bat2] : [-0.05 * r, 0, 0], alaI: [0, 0, bat], alaD: [0, 0, -bat], musloI: [q4 ? -c : c, 0, 0], musloD: [q4 ? -c * 0.8 : -c, 0, 0], cola1: [0.05 * r, 0.16 * Math.sin(vive * 1.6), 0], cola2: [0, 0.18 * Math.sin(vive * 1.6 - 0.7), 0], cola3: [0, 0.2 * Math.sin(vive * 1.6 - 1.4), 0], mandibula: [0.03 + 0.03 * r + cb, 0, 0] }
    // Cada hueso va hacia su gesto como un muelle: arranca, se pasa un poco y se asienta.
    const w = this.rapidez * 1.35, n = Math.max(1, Math.ceil(dt / 14)), h = dt / 1000 / n
    const f2 = this.f.figura // puntas de las figuras y de los entrenadores: ondean también hacia el fondo. Los brazos (brazos, extra: entrenadores.js) no son tela.
    for (const b in this.huesos) {
      const a = (this.actual[b] ||= [0, 0, 0, 0, 0, 0]), o = g[b] || CERO, i = idle[b] || CERO, brazo = this.brazos?.includes(b), x = this.extra?.[b] || CERO, m = brazo ? this.muelles[b]?.map((v) => v * 0.3) : this.muelles[b], pata = q4 && /^(ante)?brazo|^muslo/.test(b), ala = alas && /brazo/.test(b), kx = pata ? 0.55 : ala ? 0.15 : q4 && b === 'torso' ? 0.6 : 1, kz = pata ? 0.2 : 1
      const O = [o[0] * kx, ala ? 0 : o[1], o[2] * kz], P = this.post?.huesos?.[b] || CERO, D = this.post?.ondea?.[b] /* cintas y bigotes: [eje, cuánto, desfase] */
      const fz = b === 'mandibula' ? Math.min(this.modera, this.abreBoca) : this.modera; if (fz < 1) { O[0] *= fz; O[1] *= fz; O[2] *= fz }
      for (let e = 0; e < 3; e++) { for (let j = 0; j < n; j++) { a[e + 3] += (w * w * (O[e] - a[e]) - 1.3 * w * a[e + 3]) * h; a[e] += a[e + 3] * h } }
      const tela = f2 && !brazo && b[0] === 'm' && b[1] < 'a', y = propia && this.tiesas?.includes(b) ? 0.05 * Math.sin(vive * 1.5 - (b.charCodeAt(b.length - 1) % 7) * 0.9) * vivo * Math.min(1, this.modera + 0.3) : !propia && b[0] === 'm' && b[1] < 'a' ? 0.05 * Math.sin(vive * 1.9 + b.charCodeAt(1) * 1.7) * vivo * (brazo ? 0.6 : 1) : 0
      this.huesos[b].rotation.set(P[0] + x[0] + a[0] + i[0] * vivo + (m ? m[0] : 0) + y - (b === 'cabeza' && this.pos[0] === 'r' && this.f.num !== 303 ? (this.m.alzaCara || 0) * vivo : 0), P[1] + x[1] + a[1] + i[1] * vivo + (m ? m[1] : 0) + (tela ? y * 3 : 0), P[2] + x[2] + a[2] + i[2] * vivo + (m ? m[2] : 0) + y)
      if (D) this.huesos[b].rotation['xyz'[D[0]]] += D[1] * Math.sin(vive * 1.7 + D[2]) * vivo
      if (propia?.q[b] && !this.post?.sin?.includes(b)) this.huesos[b].quaternion.premultiply(propia.q[b])
    }
    const E = this.entero && (this.actual.entero_ ||= [0, 0, 0, 0, 0, 0]); if (E) { const o = g.torso || CERO, z = g.cabeza || CERO; for (let e = 0; e < 3; e++) for (let j = 0; j < n; j++) { E[e + 3] += (w * w * ((o[e] + z[e] * 0.25) * this.entero - E[e]) - 1.1 * w * E[e + 3]) * h; E[e] += E[e + 3] * h } }
    if (this.post?.baja && this.huesos.pelvis) { const h = this.huesos.pelvis; if (!propia || !this.pelvisViva) h.position.y = (this.pelvisY ??= h.position.y) - this.post.baja; else h.position.y -= this.post.baja }
    if (this.dibujo) {
      const F = this.fis, e = 1 + F.s + (propia ? 0 : 0.012 * r * vivo); this.dibujo.position.y = (this.cartel ? this.talla * 0.575 : 0) + this.flota * (1 + 0.18 * Math.sin(s * 1.7)) + (vuela ? -bat * 0.12 : 0) + cs; this.giroCap = cg
      if (!this.cartel) { const x = this.talla * (1 - F.s * 0.5 - 0.005 * r * vivo); this.dibujo.scale.set(x * (this.caras ? this.gira2d() : 1), this.talla * e, x); this.dibujo.rotation.x = F.x + (E ? E[0] : 0); if (!this.caras) this.dibujo.rotation.y = this.giroCap + (E ? E[1] : 0); this.dibujo.rotation.z = (this.tumba || 0) + F.z + (E ? E[2] : 0) + (propia ? 0 : this.flota ? 0.04 * l : 0.012 * l) * vivo }
      else this.dibujo.scale.set(this.talla * 1.15 * (1 - F.s * 0.5), this.talla * 1.15 * e, 1)
    }
    // Nadie atraviesa el suelo: si alguna punta quedó por debajo, sube lo justo. Al caer debilitado se nota más el peso, así que se le deja hundirse un poco.
    if (this.pisa && this.dibujo && !this.oculto) {
      // En reposo basta con mirarlo una vez de cada tres.
      const v = (this.m.vPisa ||= new this.m.T.Vector3()); let y = 9; if (this.gesto !== 'quieto' || (this.turnoPisa = ((this.turnoPisa || 0) + 1) % 3) === 1) { this.dibujo.position.x = this.dibujo.position.z = 0; this.grupo.updateMatrixWorld(true) /* con la postura de ahora, no la del cuadro anterior: si no, en los gestos rápidos llegaba tarde */; const roza = this.apoya && this.gesto !== 'quieto' ? this.talla * (this.huesos.musloI ? 0.32 : 0.14) : 0 /* al moverse, la cola o la melena pueden rozar el suelo: no levantan los pies */; for (const [o, i, cola] of this.pisa) { const h = o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld).y + cola * roza; if (h < y) y = h } }
      if (y < 9 && Math.abs(y) < 9) { const falta = -y + (this.gesto === 'vencido' ? -0.03 : 0.01); if (this.alzaQ != null && !/^(quieto|vencido|caido)$/.test(this.gesto) && falta > this.alzaQ + this.talla * 0.2) this.modera = (this.m.moderan ||= {})[this.mon] = Math.max(0.3, this.modera - dt / 400) // el gesto lo clava en el suelo: lo hace más corto, y se acuerda
        const va = (this.post?.hunde ? -this.post.hunde * this.alto : 0) + Math.max(!this.apoya ? 0 : this.gesto === 'quieto' && this.grupo.position.y < 0.02 && this.cuerpo.position.y < 0.02 ? -this.talla * 0.6 : Math.min(0, this.alzaQ || 0) /* en pleno salto no se tira de ?l hacia abajo */, Math.min(this.talla, falta, this.gesto === 'vencido' || this.alzaQ == null ? 9 : this.alzaQ + this.talla * 0.3 /* una punta que baja (un bigote, un ala) no lanza el cuerpo entero hacia arriba */)); if (this.gesto === 'quieto') this.alzaQ = va; if (this.apoya && !this.pisado) { this.pisado = true; this.alza = va } this.alza += (va - this.alza) * Math.min(1, dt / (va > this.alza ? 12 : this.apoya && this.gesto === 'quieto' ? 80 : 260)) }
      // Siempre hacia el cielo, también con el cuerpo tumbado.
      v.set(0, this.alza / Math.max(0.2, this.cuerpo.scale.y), 0).applyQuaternion((this.m.qPisa ||= new this.m.T.Quaternion()).copy(this.cuerpo.quaternion).invert()); this.dibujo.position.x = v.x; this.dibujo.position.z = v.z; this.dibujo.position.y += v.y
    }
    if (this.gira && !this.m.quieto) this.gira.rotation.y = t * 0.0022
    // Fuego vivo en la cabeza, las manos… a quien su modelo lo trae apagado.
    if (this.post?.llama && !this.oculto && !this.m.quieto && (this.reloj5 = (this.reloj5 || 0) + dt) > 90) { this.reloj5 = 0; const { T } = this.m, [h, y, tam] = this.post.llama, p = new T.Vector3(); this.huesos[h]?.getWorldPosition(p); p.y += y * this.talla; this.m.chispas.una('Fuego', p.add(new T.Vector3(al(-0.07, 0.07), al(-0.04, 0.05), al(-0.07, 0.07)).multiplyScalar(this.talla)), new T.Vector3(al(-0.15, 0.15), 0.75, 0).addScaledVector(this.delante(), -0.35), { ms: 560, tam: tam * this.talla, crece: -0.75 }) }
    if (this.cartel) this.cartel.rotation.y = this.m.camara.rotation.y - this.grupo.rotation.y
    this.contacto.material.opacity = (this.m.q.sombra ? 0.57 : 0.67) * lim(1 - this.grupo.position.y / 2.5, 0, 1) * this.cuerpo.scale.y
    this.contacto.position.y = 0.015 - this.grupo.position.y
    const luce = (this.luceK = (this.luceK || 0) + ((this.luce ? 1 : 0) - (this.luceK || 0)) * Math.min(1, dt / 160)), late = luce > 0.01 && this.brillo < 0.02 ? luce * (0.11 + 0.07 * Math.sin(t * 0.0052)) : 0 // se le puede elegir
    for (const x of this.mats) { if (late) x.emissive.set('#ffffff'); else x.emissive.copy(this.tinte); x.emissiveIntensity = (late || this.brillo) * (this.m.destelloPiel || 1) }
    if (this.cartel) this.cartel.material.color.setScalar(1 + this.brillo * 3)
    // Quemado, envenenado, paralizado…: de vez en cuando le salta una chispa de su color.
    const pompa = this.sufre === 'Sueno' || this.sufre === 'Toxina', humo = this.sufre === 'Humo', V3 = this.m.T.Vector3, lado = () => al(-0.35, 0.35) * Math.max(0.8, this.ancho || 1)
    this.hiela(this.sufre === 'Hielo' && !this.oculto)
    if ((pompa || humo) && !this.oculto && !this.m.quieto && (this.reloj3 = (this.reloj3 || 0) + dt) > (pompa ? 520 : 260)) { this.reloj3 = 0; const de = this.centro(this.sufre === 'Sueno' ? 0.92 : al(0.35, 0.9)); this.m.chispas.una(this.sufre, de.add(new V3(lado(), 0, lado())), new V3(al(-0.12, 0.12), humo ? 0.75 : 0.5, al(-0.12, 0.12)), humo ? { ms: 1300, tam: 0.34, crece: 1.5, alfa: 0.55, giro: 0.5 } : { ms: 1500, tam: al(0.13, 0.27), crece: 0.35, alfa: 0.9 }); if (humo && Math.random() < 0.3) this.m.chispas.una('Fuego', this.centro(al(0.3, 0.8)).add(new V3(lado(), 0, lado())), new V3(0, 0.7, 0), { ms: 480, tam: 0.16, crece: -0.6 }) }
    else if (this.sufre && !pompa && !humo && !this.m.quieto && (this.reloj3 = (this.reloj3 || 0) + dt) > (this.sufre === 'Zeta' ? 900 : 420)) { this.reloj3 = 0; const { T } = this.m, z = this.sufre === 'Zeta'; this.m.chispas.una(this.sufre, this.centro(z ? 0.95 : al(0.3, 0.8)).add(new T.Vector3(al(-0.4, 0.4), 0, al(-0.4, 0.4))), new T.Vector3(z ? 0.3 : 0, 0.7, 0), z ? { ms: 1300, tam: 0.34, crece: 0.7 } : { ms: 700, tam: 0.2 }) }
    // Confuso, enamorado o con Drenadoras: su señal alrededor de la cabeza mientras dure.
    if (this.marea && !this.m.quieto && !this.oculto && (this.reloj4 = (this.reloj4 || 0) + dt) > 340) { this.reloj4 = 0; const { T } = this.m, an = t * 0.004, r = Math.max(0.4, (this.ancho || this.talla) * 0.36); this.m.chispas.una(this.marea, this.centro(this.marea === 'Planta' ? 0.3 : 1).add(new T.Vector3(Math.cos(an) * r, 0.1, Math.sin(an) * r)), new T.Vector3(-Math.sin(an) * 0.7, 0.12, Math.cos(an) * 0.7), { ms: 900, tam: 0.27 }) }
  }
}

// De cada punto de una malla: en qué ángulo está el centro de su pieza suelta, cuántos puntos tiene y a qué distancia del eje queda.
function gajos(g) {
  const Q = g.attributes.position, I = g.index.array, de = Array.from({ length: Q.count }, (_, i) => i), raiz = (i) => { while (de[i] !== i) i = de[i] = de[de[i]]; return i }, ya = new Map()
  for (let i = 0; i < Q.count; i++) { const k = [Q.getX(i), Q.getY(i), Q.getZ(i)].map((x) => Math.round(x * 2000)).join(); if (ya.has(k)) de[raiz(i)] = raiz(ya.get(k)); else ya.set(k, i) }
  for (let k = 0; k < I.length; k += 3) { de[raiz(I[k])] = raiz(I[k + 1]); de[raiz(I[k + 1])] = raiz(I[k + 2]) }
  const c = new Map(); for (let i = 0; i < Q.count; i++) { const r = raiz(i), s = c.get(r) || c.set(r, [0, 0, 0]).get(r); s[0] += Q.getX(i); s[1] += Q.getZ(i); s[2]++ }
  return Array.from({ length: Q.count }, (_, i) => { const s = c.get(raiz(i)); return [Math.atan2(s[0] / s[2], s[1] / s[2]), s[2], Math.hypot(s[0], s[1]) / s[2]] })
}

// ---- El mundo: lo que usa el director ----
export class Mundo {
  constructor({ T, lienzo, reloj, calidad, fichas, modelo, persona, imagen, puestos, oscuro, quieto }) {
    Object.assign(this, { T, reloj, fichas, modelo, persona, pideImagen: imagen, puestos, oscuro, quieto, actores: {}, q: CALIDADES[calidad], calidad, adornos: [], ondas: [] })
    this.pinta = new T.WebGLRenderer({ canvas: lienzo, antialias: true /* sin esto los bordes salen en sierra; a la gráfica casi no le cuesta */, powerPreference: 'high-performance' }); this.pinta.debug.checkShaderErrors = !!globalThis.PRUEBA3D // preguntarlo obliga a esperar a la gráfica
    this.pinta.shadowMap.enabled = !!this.q.sombra; this.pinta.shadowMap.type = T.PCFShadowMap
    this.escena = new T.Scene(); this.camara = new T.PerspectiveCamera(40, 1, 0.1, 260)
    const tonos = new T.DataTexture(new Uint8Array([123, 194, 248, 255]), 4, 1, T.RedFormat); tonos.minFilter = tonos.magFilter = T.LinearFilter; tonos.needsUpdate = true
    this.tex = { tonos, sombra: this.lienzo(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, '#000'); r.addColorStop(0.31, '#090925cf'); r.addColorStop(0.66, '#120f2844'); r.addColorStop(1, '#0000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64) }) }
    this.geo = { plano: new T.PlaneGeometry(1, 1), aro: new T.PlaneGeometry(2.2, 2.2) /* con pulso(): luz suave que se abre, nunca un aro de borde fino */, bola: new T.SphereGeometry(0.16, 14, 10) }
    this.matBorde = new T.MeshBasicMaterial({ color: oscuro ? '#120a24' : '#1d1530', side: T.BackSide })
    this.uLinea = { value: 0.002 }; this.trazo(this.matBorde)
    this.tiempo = { value: 0 }; this.emocion = { value: 0 }
    this.chispas = new Chispas(this); this.efectos = new Efectos(this); this.firmas = new Firmas(this); this.energia = new Energia(this); this.objetos = new Objetos(this); this.eje = new T.Vector3(0, 1, 0); this.temblor = 0; this.polvo = 'Polvo' /* lo que levantan los pies: la vista lo cambia si el suelo es otro, por ejemplo 'Agua' */; this.ojo = new T.Vector3(0, 3, 9); this.blanco = new T.Vector3()
    this.sol = new T.DirectionalLight('#fff', 2.5); this.cielo = new T.HemisphereLight('#fff', '#889', 1.7); this.escena.add(this.sol, this.sol.target, this.cielo)
    if (this.q.sombra) { const s = this.sol; s.castShadow = true; s.shadow.mapSize.set(this.q.sombra, this.q.sombra); Object.assign(s.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 }); s.shadow.radius = 1.6; s.shadow.bias = -0.0015; s.shadow.normalBias = 0.03 }
  }
  lienzo(w, h, fn, repite) { const { T } = this, c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d', { willReadFrequently: w <= 512 && h <= 256 /* los dibujos pequeños de los ataques, sin ir y volver de la gráfica: si no, da un tirón la primera vez */ }), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (repite) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repite, repite) } return t }
  matFuego() {
    const m = new this.T.MeshBasicMaterial({ color: '#fff', side: this.T.DoubleSide })
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = this.tiempo
      s.vertexShader = 'varying vec3 vN2;varying vec3 vP2;uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vN2=normal;vP2=position;vec3 transformed=position+normal*(.012+.012*sin(uT*9.+position.x*40.+position.y*22.));')
      s.fragmentShader = 'varying vec3 vN2;varying vec3 vP2;uniform float uT;\n' + s.fragmentShader.replace('#include <map_fragment>', 'float h=.5+.5*vN2.y+.22*sin(vP2.x*34.+vP2.z*28.-uT*7.);diffuseColor.rgb=mix(vec3(1.,.62,.06),vec3(.92,.09,.01),clamp(h,0.,1.));')
    }
    return m
  }
  // Contorno fino y del color de cada pieza, oscurecido: siempre igual de ancho en la pantalla, esté cerca o lejos y sea grande o pequeño.
  trazo(mat) {
    mat.onBeforeCompile = (s) => {
      s.uniforms.uLinea = this.uLinea
      s.vertexShader = 'uniform float uLinea;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nmvPosition.xyz-=normalize(transformedNormal)*uLinea*length(mvPosition.xyz);gl_Position=projectionMatrix*mvPosition;')
      s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n#ifdef USE_MAP\ndiffuseColor.rgb=pow(diffuseColor.rgb,vec3(1.35))*vec3(.25,.235,.3)+vec3(.003,.002,.006);\n#endif')
    }
    mat.customProgramCacheKey = () => 'linea'; return mat
  }
  linea(v) { const { T } = this; return v.map ? this.trazo(new T.MeshBasicMaterial({ map: v.map, color: v.color, side: T.BackSide, alphaTest: v.alphaTest, alphaToCoverage: v.alphaTest > 0 })) : this.trazo(new T.MeshBasicMaterial({ color: v.color.clone().multiplyScalar(0.2), side: T.BackSide })) }
  mide(w, h) { this.w = w; this.h = h; const mas = 1 + (this.extra || 0) / this.q.px /* más nitidez en el móvil que puede: ver afina() en puente.js */; this.pinta.setPixelRatio(Math.min(devicePixelRatio || 1, mas * Math.min(this.q.px, Math.max(1, Math.sqrt((this.topePx || 1e9) / (w * h)))))); this.pinta.setSize(w, h, false); this.camara.aspect = w / h; this.encuadra?.(w, h); if (this.sube) this.camara.setViewOffset(w, h, 0, h * this.sube, w, h); this.camara.updateProjectionMatrix(); this.alMedir?.(w, h) }
  actor(pos) { return this.actores[pos] }

  // ---- Un cuadro ----
  cuadro(dtReal) {
    const dt = this.reloj.avanza(dtReal * (this.lento || 1)) /* cámara lenta en los momentos grandes */; this.tiempo.value = this.reloj.ahora / 1000
    this.emocion.value *= Math.exp(-dt / 900)
    for (const p in this.actores) this.actores[p]?.cuadro(dt, this.reloj.ahora)
    this.chispas.cuadro(dt); this.efectos.cuadro(dt)
    for (let i = this.ondas.length - 1; i >= 0; i--) { const o = this.ondas[i]; o.t += dt; const k = o.t / o.ms; if (k >= 1) { this.escena.remove(o.m); o.m.material.dispose(); this.ondas.splice(i, 1); continue } o.m.scale.setScalar(o.r * (0.15 + 0.85 * sale2(k))); o.m.material.opacity = (1 - k) ** 1.4 }
    this.adornos.forEach((f) => f(dt, this.reloj.ahora / 1000))
    this.mueveCamara(dt, this.reloj.ahora / 1000)
    // Una cámara sin sitio (un número roto) ya no se recupera sola: solo se vería el color del fondo. Se vuelve al último plano bueno.
    if ([...this.ojo.toArray(), ...this.blanco.toArray(), this.camara.fov].every(Number.isFinite)) { (this.ojoBien ||= this.ojo.clone()).copy(this.ojo); (this.blancoBien ||= this.blanco.clone()).copy(this.blanco); this.fovBien = this.camara.fov } else { console.warn('Cámara perdida: se recoloca'); this.corta(this.ojoBien || new this.T.Vector3(0, 3, 9), this.blancoBien || new this.T.Vector3()); this.camara.fov = this.fovBien || 40; this.camara.updateProjectionMatrix() }
    this.camara.position.copy(this.ojo)
    if (this.temblor > 0.002 && !this.quieto && !this.calma) { const e = this.temblor; const s = this.reloj.ahora / 1000; this.camara.position.x += e * (0.7 * Math.sin(s * 71) + 0.4 * Math.sin(s * 113 + 1.3)); this.camara.position.y += e * (0.7 * Math.sin(s * 83 + 0.7) + 0.4 * Math.sin(s * 127)) /* sacudida con peso, no ruido */; this.temblor *= Math.exp(-dt / 110) }
    this.camara.lookAt(this.blanco); this.uLinea.value = Math.tan((this.camara.fov * Math.PI) / 360) * 0.0042
    this.antesDePintar?.()
    if (this.dibuja) this.dibuja(); else this.pinta.render(this.escena, this.camara)
    guarda(this)
  }
  // Lleva la cámara hacia un sitio sin saltos. rapidez alta = más pegada.
  // Como una cámara de verdad: arranca y frena con peso (muelle sin rebote) en vez de salir disparada.
  lleva(dt, ojo, blanco, rapidez) {
    const w = rapidez * 2.1, h = Math.min(dt, 60) / 1000, x = w * h, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), V = (this.velCam ||= [new this.T.Vector3(), new this.T.Vector3()])
    for (const [p, d, v] of [[this.ojo, ojo, V[0]], [this.blanco, blanco, V[1]]]) for (const k of ['x', 'y', 'z']) { const c = p[k] - d[k], q = (v[k] + w * c) * h; v[k] = (v[k] - w * q) * e; p[k] = d[k] + (c + q) * e }
  }
  // ---- Encuadre del plano general ----
  // Lo que ocupa cada uno en su sitio: ocho esquinas. Un hueco vacío cuenta como un Pokémon pequeño, para que la cámara no baile al caer uno.
  bultos() {
    const L = []
    for (const p in this.puestos) {
      if (p[0] === '@') continue
      const a = this.actores[p], [x, z, mira] = this.puestos[p], an = (a?.ancho || a?.talla || 1.1) * 0.46, fo = (a?.fondo || a?.talla || 1.1) * 0.46, y0 = a?.flota || 0, y1 = y0 + (a?.alto || a?.talla || 1.2), c = Math.cos(mira), s = Math.sin(mira), q = []
      for (const i of [-an, an]) for (const j of [-fo, fo]) for (const y of [y0, y1]) q.push([x + i * c + j * s, y, z - i * s + j * c])
      L.push({ p, q, hay: !!a, peso: a ? 1 : 0.15 })
    }
    // Tu entrenador, detrás de los tuyos: la cámara le deja sitio de cintura para arriba.
    if (this.sitioEntrena) { const [x, z, h] = this.sitioEntrena, q = []; for (const i of [-0.3, 0.3]) for (const y of [h * 0.45, h]) for (const j of [-0.1, 0.1]) q.push([x + i, y, z + j]); L.push({ p: '@p', q, hay: false, peso: 0.6 }) }
    return L
  }
  // Dónde cae cada bulto en la pantalla, de 0 a 1: [x0, y0, x1, y1, lejos].
  enPantalla(L, ojo, blanco, fov) {
    const { T } = this, f = new T.Vector3().subVectors(blanco, ojo).normalize(), r = new T.Vector3(-f.z, 0, f.x).normalize(), u = new T.Vector3().crossVectors(r, f), t = Math.tan((fov * Math.PI) / 360), tx = t * this.camara.aspect, d = new T.Vector3(), sube = this.sube || 0
    return L.map(({ p, q, hay, peso = hay ? 1 : 0.15 }) => { const c = [9, 9, -9, -9, 0]; for (const v of q) { d.set(...v).sub(ojo); const z = Math.max(0.3, d.dot(f)), X = (d.dot(r) / (z * tx) + 1) / 2, Y = (1 - d.dot(u) / (z * t)) / 2 - sube; c[0] = Math.min(c[0], X); c[1] = Math.min(c[1], Y); c[2] = Math.max(c[2], X); c[3] = Math.max(c[3], Y); c[4] += z / 8 } c.p = p; c.hay = hay; c.peso = peso; return c })
  }
  // Busca la cámara que deja a los cuatro enteros, centrados y sin taparse ni meterse bajo los paneles, lo más parecida posible a la que se le da.
  // zona: por dónde pueden estar. tapan: las placas y los mandos, en fracción de pantalla.
  encuadre(ojo, blanco, fov, { giros = [0], alzas = [0], lejos = [0.8, 1.5], zona = [0.02, 0.1, 0.98, 0.9], tapan = [], radio = 0 /* hasta dónde puede irse la cámara desde el centro: el muro del coliseo */ } = {}) {
    const { T } = this, L = this.bultos(), cx = (zona[0] + zona[2]) / 2, W = zona[2] - zona[0], H = zona[3] - zona[1], area = (c) => Math.max(1e-5, (c[2] - c[0]) * (c[3] - c[1])), cruza = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])), t = Math.tan((fov * Math.PI) / 360); let mejor = null
    const de0 = new T.Vector3().subVectors(ojo, blanco), largo = de0.length(), der = new T.Vector3()
    for (const g of giros) for (const al of alzas) for (const ancla of [0.5, 1, 0.75]) {
      const de = de0.clone().applyAxisAngle(this.eje, g); de.y += al; de.normalize(); const b = blanco.clone(), o = new T.Vector3(); let D = largo, C
      for (let i = 0; i < 6; i++) {
        o.copy(b).addScaledVector(de, D); C = this.enPantalla(L, o, b, fov)
        const M = C.filter((c) => c.p[0] !== '@'), E = C.find((c) => c.p[0] === '@'), x0 = Math.min(...M.map((c) => c[0]), ...(E && E[0] < 0.3 ? [E[0]] : [])), x1 = Math.max(...M.map((c) => c[2])), y0 = Math.min(...M.map((c) => c[1])), y1 = Math.max(...M.map((c) => c[3]), E ? Math.min(E[3], 0.97) - 0.06 : 0) /* centra a los Pokémon; el entrenador solo pide su sitio: abajo o, si está a un lado, en el borde */, s = Math.max((x1 - x0) / W, (y1 - y0) / H), D2 = lim(D * (1 + (s - 1) * 0.85), largo * lejos[0], largo * lejos[1]), k = D2 / D
        der.set(de.z, 0, -de.x).normalize(); b.addScaledVector(der, ((x0 + x1) / 2 - cx) * 2 * t * this.camara.aspect * D)
        const alto = (y1 - y0) / k, quiere = zona[1] + alto / 2 + Math.max(0, H - alto) * ancla; b.y -= ((y0 + y1) / 2 - quiere) * 2 * t * D; D = D2
      }
      o.copy(b).addScaledVector(de, D); if (o.y < 0.5) o.y = 0.5; let choca = 0; if (radio) { const q = Math.hypot(o.x, o.z); if (q > radio) { choca = q - radio; o.x *= radio / q; o.z *= radio / q } } C = this.enPantalla(L, o, b, fov)
      let coste = choca * 0.5 + Math.abs(g) * 0.22 + Math.abs(al) * 0.035 + (D / largo - 1) * 0.15 + (ancla === 0.5 ? 0 : 0.01) + 1.3 * (1 - Math.min(1, Math.max((Math.max(...C.map((c) => c[2])) - Math.min(...C.map((c) => c[0]))) / W, (Math.max(...C.map((c) => c[3])) - Math.min(...C.map((c) => c[1]))) / H)))
      for (const c of C) { const q = c.peso; coste += q * (6 * (Math.max(0, zona[0] - c[0]) + Math.max(0, c[2] - zona[2])) + 4 * (Math.max(0, -c[1]) + Math.max(0, c[3] - zona[3]))); for (const z of tapan) coste += (q * 2.7 * cruza(c, z)) / area(c) }
      for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) coste += (Math.max(0.2, 2.3 * C[i].peso * C[j].peso) * cruza(C[i], C[j])) / area(C[i][4] > C[j][4] ? C[i] : C[j]) // cuánto se tapa del que está detrás
      if (!mejor || coste < mejor.coste) mejor = { ojo: o.clone(), blanco: b.clone(), coste, giro: g, alza: al }
    }
    return mejor
  }
  // Solo se vuelve a calcular si cambia quién está en el campo, su tamaño o la pantalla.
  sello() { let s = (this.w | 0) + 'x' + (this.h | 0) + 's' + (this.sube || 0) + (this.sitioEntrena || []).map((x) => x.toFixed(1)); for (const p in this.actores) { const a = this.actores[p]; if (a) s += p + a.mon + ((a.ancho || 0) * 20 | 0) } return s }
  corta(ojo, blanco) { this.ojo.copy(ojo); this.blanco.copy(blanco); this.velCam?.forEach((v) => v.set(0, 0, 0)) }

  // Dibujo de los pulsos: luz que se abre, sin línea.
  pulso() { return (this.tex.onda ||= this.lienzo(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 63); for (const [k, a] of [[0, '00'], [0.42, '0c'], [0.7, '48'], [0.84, '8c'], [0.93, '3a'], [1, '00']]) r.addColorStop(k, '#ffffff' + a); g.fillStyle = r; g.fillRect(0, 0, 128, 128) })) }
  onda(p, color, r = 1.6, ms = 420, tumbada = false) {
    if (this.ondaSuave && !tumbada) return
    const { T } = this, m = new T.Mesh(this.geo.aro, new T.MeshBasicMaterial({ color, map: this.pulso(), transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true /* es plano: con una pasada basta y no se rehace en cada imagen */, fog: false }))
    m.position.copy(p); if (tumbada) { m.rotation.x = -Math.PI / 2; m.position.y = 0.05 } else m.quaternion.copy(this.camara.quaternion)
    this.escena.add(m); this.ondas.push({ m, r, ms, t: 0 })
  }

  // ---- Órdenes del director ----
  async entra(pos, mon) {
    const { T, reloj } = this
    this.quita(pos)
    const a = new Pokemon(this, pos, mon); this.actores[pos] = a; a.cuerpo.scale.setScalar(0.001); this.escena.add(a.grupo)
    // El modelo suele estar ya; si tarda, sale su imagen y se cambia sola al llegar.
    const llega = this.modelo(mon).then((g) => a.viste(g))
    await Promise.race([llega, new Promise((ok) => setTimeout(ok, 1200))]).catch(() => {})
    if (!a.en3d) { llega.catch(() => {}); this.pideImagen(mon).then((t) => a.imagen(t)).catch(() => {}) }
    const L = pos[0], falta = this.entrenadores?.manda(L) || 0; if (falta) { const quien = this.entrenadores?.actor(L); this.plano(quien && !this.aRatos ? 'tira' : 'mirada', quien && !this.aRatos ? quien : a); await reloj.espera(falta) }
    this.plano('entra', a)
    const ball = new Ball(this), de = this.entrenadores?.mano(L) || a.casa.clone().multiplyScalar(1.9).add(new T.Vector3(0, 1.2, 0)), alto = Math.min(2.5, Math.max(1.15, a.alto * 0.7)), fin = a.casa.clone().add(new T.Vector3(0, alto, 0)), gira = Math.atan2(-a.casa.x * 0.2, L === 'p' ? -1 : 1); let ult = 0
    this.suena?.('lanza'); if (!reloj.salta) this.energia.sigue(() => (ball.g.parent ? ball.g.position : null), 'Luz', 900, { ancho: 0.1, cola: 18, color: '#7fc8ff' })
    await reloj.anima(620, (k) => { ball.g.position.lerpVectors(de, fin, k); ball.g.position.y += Math.sin(k * Math.PI) * 1.3; ball.g.rotation.set(k * 18.85, gira, 0); if (k - ult > 0.1 && !reloj.salta) { ult = k; this.chispas.una('Luz', ball.g.position, new T.Vector3(al(-0.5, 0.5), al(-0.6, 0.2), al(-0.5, 0.5)), { ms: 420, tam: 0.1, veta: 3 }) } })
    this.suena?.('abre'); await reloj.anima(170, (k) => { ball.g.rotation.set(0, gira, 0); ball.abre(suave(k)) })
    // Se abre con un estallido de luz y la energía corre hacia el sitio donde se va a formar.
    if (!reloj.salta) { this.energia.golpe(fin, 'Luz', 0.85, { color: '#8fd2ff', ms: 520, chispas: 16 }); this.columna(a, '#bfe4ff', 760); const c = a.centro(0.5), R = Math.max(0.9, a.talla * 0.75); for (let i = 0; i < 18 * this.q.partes; i++) reloj.espera(1 + i * 16).then(() => { if (reloj.salta) return; const t = i * 2.4, p = c.clone().add(new T.Vector3(Math.cos(t) * R * al(0.9, 1.5), al(-0.5, 0.9) * R, Math.sin(t) * R * al(0.9, 1.5))); this.chispas.una('Luz', p, c.clone().sub(p).multiplyScalar(2.8), { ms: 340, tam: 0.17, veta: 4 }) }) }
    const haz = rayo(this, '#9fd8ff'), pie = a.centro(0.35); a.tinte.set('#cfe8ff'); this.suena?.('sale', a.mon)
    // Se forma en el aire, cae con su peso y planta los pies: los grandes hacen temblar el suelo. Quien vuela baja planeando.
    const cae0 = a.flota ? 0.55 : Math.min(1.1, 0.35 + a.alto * 0.3); a.haz(a.flota ? 'alza' : 'salto1', 12); let pisado = false
    await reloj.anima(720, (k) => {
      const s = k < 0.55 ? sale2(k / 0.55) : 1, c = Math.max(0, (k - 0.3) / 0.4); a.cuerpo.scale.setScalar(Math.max(0.001, s)); a.brillo = 1.7 * Math.max(0, 1 - k * 1.3); haz.pon(fin, pie, Math.min(1, k * 4), 1 - k)
      a.cuerpo.position.y = a.flota ? cae0 * (1 - suave(k)) : cae0 * Math.max(0, 1 - c * c)
      if (!a.flota && c >= 1 && !pisado) { pisado = true; a.haz('agacha', 20); a.bota(1.5); if (!reloj.salta) { this.pisa(a, 1); if (a.masa > 1.3) this.temblor = Math.max(this.temblor, 0.07 * a.masa) } }
    }); a.cuerpo.position.y = 0; a.cuerpo.scale.setScalar(1)
    haz.quita(); const vuelve = ball.g.position.clone(); reloj.anima(420, (k) => { ball.abre(1 - suave(Math.min(1, k * 2.5))); ball.g.position.lerpVectors(vuelve, de, entra2(k)); ball.g.position.y += Math.sin(k * Math.PI) * 0.5 }).then(() => ball.quita())
    if (a.raro && !reloj.salta) this.firmas.destello(a)
    reloj.anima(760).then(() => { if (this.actores[pos] === a && a.gesto === 'alza') a.haz('quieto', 6) }); a.haz('alza', 10)
    a.brillo = 0; await reloj.espera(160)
  }
  async retira(pos) {
    const a = this.actores[pos]; if (!a) return
    await this.recoge(a); this.quita(pos); this.plano('general')
  }
  async recoge(a, apagado) {
    const { reloj, T } = this, L = a.pos[0], falta = apagado ? 0 : this.entrenadores?.recoge(L) || 0 // al debilitarse, el entrenador ya está apuntando
    if (!apagado) { this.plano(falta ? 'mirada' : 'retira', a); await reloj.espera(falta || 120) }
    const mano = () => this.entrenadores?.mano(L) || a.casa.clone().multiplyScalar(1.8).add(new T.Vector3(0, 1.3, 0)), c = a.centro(apagado ? 0.42 : 0.5), haz = rayo(this, '#ff2a35'), x0 = a.grupo.position.clone(); let u = 0
    this.suena?.('recoge'); a.tinte.set('#ff3038')
    await reloj.anima(apagado ? 170 : 240, (k) => { haz.pon(mano(), c, k) })
    if (!reloj.salta) this.energia.golpe(c, 'Rojo', 0.75, { ms: 380, chispas: 10 })
    await reloj.anima(420, (k) => { haz.pon(mano(), c, 1); a.brillo = Math.min(2.2, k * 3.2) })
    // Ya es solo luz: se encoge mientras corre por el rayo hacia la Ball.
    await reloj.anima(520, (k) => { const h = mano(), q = entra2(k), p = c.clone().lerp(h, q); haz.pon(h, p, 1); a.cuerpo.scale.setScalar(Math.max(0.001, 1 - sale2(k) * 0.97)); a.grupo.position.set(x0.x + (h.x - x0.x) * q, x0.y + (h.y - 0.1 - x0.y) * q, x0.z + (h.z - x0.z) * q); if (k - u > 0.08 && !reloj.salta) { u = k; for (let i = 0; i < 2; i++) this.chispas.una('Rojo', p.clone().add(new T.Vector3(al(-0.3, 0.3), al(-0.3, 0.3), al(-0.3, 0.3))), h.clone().sub(p).multiplyScalar(0.9), { ms: 380, tam: 0.17, veta: 4 }) } })
    haz.quita(); a.grupo.visible = false; a.oculto = true; if (!reloj.salta) this.energia.golpe(mano(), 'Rojo', 0.4, { ms: 300, chispas: 7 }); this.suena?.('cierra'); await reloj.espera(apagado ? 520 : 300)
  }
  // La fuerza le sale de dentro: el cuerpo se enciende y sus chispas suben pegadas a él, con dos estelas que lo recorren de abajo arriba. Sin nada que lo rodee.
  async brota(a, tipo) {
    const { T, reloj, chispas: C, efectos: E } = this, col = E.color(tipo), R = Math.max(0.45, (a.ancho || a.talla) * 0.42), h = a.alto + a.flota, N = Math.round(20 * Math.max(0.5, this.q.partes)); let u = -1
    this.columna(a, col, 900, 0.62); a.tinte.set(col); for (let i = 0; i < 7; i++) this.reloj.espera(1 + i * 65).then(() => { if (this.reloj.salta || this.actores[a.pos] !== a) return; const an = i * 2.4 + 0.5, p = a.grupo.position, r = R * al(0.95, 1.25), h = a.alto + a.flota; E.cinta(tipo, new T.Vector3(p.x + Math.cos(an) * r, p.y + 0.04, p.z + Math.sin(an) * r), new T.Vector3(p.x + Math.cos(an) * r * 0.72, p.y + h * al(0.85, 1.2), p.z + Math.sin(an) * r * 0.72), { ms: 560, ancho: 0.075 * Math.min(1.5, Math.max(1, a.talla / 1.6)), sale: 0.6, alfa: 0.75, veta: true }) }) /* vetas de luz que suben pegadas al cuerpo: nada que lo rodee */
    await reloj.anima(900, (k) => { const j = Math.floor(k * 1.25 * N); while (u < j && u < N) { u++; const an = u * 2.4, r = R * al(0.55, 1.1), p = a.grupo.position; C.una(tipo, new T.Vector3(p.x + Math.cos(an) * r, p.y + al(0, 0.35) * h, p.z + Math.sin(an) * r), new T.Vector3(0, (h + 0.4) * al(1, 1.5), 0), { ms: 640, tam: al(0.2, 0.36) * lim(a.talla / 2, 0.8, 1.4), crece: -0.5, giro: 2 }) } a.brillo = 0.24 * Math.sin(Math.min(1, k * 1.15) * Math.PI) }); a.brillo = 0
  }
  // El polvo sale a ras de suelo hacia fuera, como lo levanta algo que cae con peso.
  pisa(a, f = 1) {
    const { T } = this, n = Math.max(5, Math.round(12 * this.q.partes * f)), r = Math.max(0.4, (a.ancho || a.talla) * 0.35)
    for (let i = 0; i < n; i++) { const t = (i / n) * 6.283 + al(0, 0.4), d = new T.Vector3(Math.cos(t), 0, Math.sin(t)); this.chispas.una(this.polvo, a.casa.clone().addScaledVector(d, r).setY(0.26), d.multiplyScalar(al(1.4, 2.4) * f).setY(al(0.2, 0.55)), { ms: al(520, 820), tam: al(0.4, 0.66), crece: 1.2, alfa: 0.5 }) }
  }
  // Haz de luz que baja del cielo sobre alguien.
  columna(a, color, ms = 800, ancho = 1) {
    const { T } = this, r = Math.max(0.55, (a.ancho || a.talla) * 0.55) * ancho * 1.5, g = new T.PlaneGeometry(r * 2, 9); g.translate(0, 4.5, 0)
    const mat = new T.MeshBasicMaterial({ color, map: (this.tex.columna ||= this.lienzo(128, 256, (q) => { // se apaga por los lados, por arriba y al llegar al suelo: ningún borde
      const l = q.createLinearGradient(0, 0, 128, 0); for (const [k, x] of [[0, '00'], [0.25, '10'], [0.4, '50'], [0.5, '9c'], [0.6, '50'], [0.75, '10'], [1, '00']]) l.addColorStop(k, '#ffffff' + x); q.fillStyle = l; q.fillRect(0, 0, 128, 256)
      q.globalCompositeOperation = 'destination-in'; const v = q.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#fff0'); v.addColorStop(0.6, '#ffff'); v.addColorStop(0.93, '#ffff'); v.addColorStop(1, '#fff0'); q.fillStyle = v; q.fillRect(0, 0, 128, 256) })), transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, blending: this.oscuro ? T.AdditiveBlending : 1, fog: false }), o = new T.Mesh(g, mat)
    o.position.set(a.grupo.position.x, 0, a.grupo.position.z); o.renderOrder = 3; return this.efectos.pon(o, ms, (k) => { const s = k < 0.2 ? sale2(k / 0.2) : 1 - suave((k - 0.2) / 0.8) * 0.85; o.scale.set(s, 1, 1); o.rotation.y = Math.atan2(this.camara.position.x - o.position.x, this.camara.position.z - o.position.z); mat.opacity = (this.oscuro ? 0.5 : 0.7) * (1 - k * k) })
  }
  async ataca(pos, objetivos, { tipo, contacto, falla = [], seco, id, clase }, golpe) {
    const { T, reloj, efectos: E, chispas: C } = this, a = this.actores[pos], todos = [...objetivos, ...falla].map((p) => this.actores[p]).filter(Boolean), o = this.actores[objetivos[0]] || todos[0]
    if (!a || !o) return golpe()
    const e = estilo(id, tipo, clase || (contacto ? 'físico' : 'especial')), cerca = CONTACTO.has(e), [g0, g1] = POSES[e], punto = (x) => x.centro(0.55), ve = () => !reloj.salta
    const golpeado = (this.golpeado = { marca: cerca || MARCA[e] ? MARCA[e] || 'choque' : '', cerca, t: reloj.ahora, a, e })
    this.varios = todos.length > 1; this.plano('prepara', a, o, e); a.haz(g0, 11)
    const gira0 = a.grupo.rotation.y, d = o.grupo.position.clone().sub(a.grupo.position), giro = Math.atan2(d.x, d.z); let vuelta = giro - gira0; vuelta = Math.atan2(Math.sin(vuelta), Math.cos(vuelta))
    // Coge impulso y se rodea del color del movimiento.
    const pre = cerca ? 520 : 680; let ult = 0
    if (ve() && ['proyectil', 'rayo'].includes(e)) E.orbe(tipo, pre + 40, e === 'rayo' ? 0.7 : 0.95, (k) => [e === 'rayo' ? a.boca() : a.manos(), 0.2 + 0.8 * k])
    const como = CUERPO[e], ta = lim(a.talla / 2, 0.55, 1.45), vuela = a.flota > 0 || EN_EL_AIRE.has(a.mon)
    if (e === 'viento') reloj.espera(pre * 0.42).then(() => a.haz(g1, 13)).then(() => reloj.espera(pre * 0.26)).then(() => a.haz(g0, 13)) // un aleteo de aviso
    await reloj.anima(pre, (k) => {
      a.grupo.rotation.y = gira0 + vuelta * suave(k); if (como) como.pre(k, a.cuerpo, ta); else a.cuerpo.position.z = -0.24 * suave(k); if (cerca) { a.cuerpo.rotation.x = -0.12 * suave(k); const s = Math.sin(k * Math.PI) * 0.05; a.cuerpo.scale.set(1 + s, 1 - s, 1 + s) /* se encoge un poco para coger impulso */; a.cuerpo.position.y = vuela ? 0.35 * ta * suave(k) : 0 /* quien vuela gana altura para el picado */ }
      if (k - ult > (cerca ? 0.17 : 0.1) && ve()) { ult = k; const an = al(0, 6.3), c = a.centro(0.5), p = c.clone().add(new T.Vector3(Math.cos(an) * 1.1, al(-0.4, 0.7), Math.sin(an) * 1.1)); C.una(tipo, p, c.sub(p).multiplyScalar(2.3), { ms: 400, tam: 0.24 }) }
    })
    const esquiva = (x) => this.esquiva(x), da = (x) => seco ? null : this.recibe(x, tipo, cerca), dan = () => [...objetivos.map((p) => this.actores[p]).filter(Boolean).map(da), ...falla.map((p) => this.actores[p]).filter(Boolean).map(esquiva)]
    if (cerca) {
      const [alto, ms, inclina] = VIAJE[e], paso0 = a.masa > 1.35 && alto < 0.5 && !vuela, de = a.grupo.position.clone(), n = d.clone().normalize(), hueco = Math.min(0.42 * a.talla, 1.1) + Math.min(0.42 * o.talla, 1.1) + (a.f.largo || a.cuatro ? 0.25 * Math.min(a.fondo || 0, 2.6) : 0), hasta = o.grupo.position.clone().addScaledVector(n.clone().applyAxisAngle(this.eje, (this.flanco || 0) * (o.casa.x < 0 ? 1 : -1) * Math.sign(n.z || 1) * (e === 'salto' ? 0 : -1)) /* de costado, donde la vista lo pida: así no tapa a quien golpea */, -hueco * (e === 'salto' ? 0.7 : 1)); let l = 0, fuera = false
      const encara = Math.atan2(o.grupo.position.x - hasta.x, o.grupo.position.z - hasta.z), tuerce = this.flanco && e !== 'salto' ? Math.atan2(Math.sin(encara - giro), Math.cos(encara - giro)) : 0
      this.plano('viaje', a, o, e); if (ve()) { C.rocia(this.polvo, de, { n: 7, tam: 0.55 }); if (e === 'embestida' && tipo !== 'Normal') this.firmas.estela(tipo, a, de.clone().setY(a.centro(0.5).y), ms); let corre = true; reloj.espera(ms + 60).then(() => { corre = false }); this.energia.sigue(() => (corre ? a.centro(e === 'patada' ? 0.3 : 0.5) : null), tipo, ms + 340, { ancho: (e === 'giro' ? 0.5 : 0.34) * ta, cola: 14, alfa: tipo === 'Normal' ? 0.5 : 0.85 }) }
      a.corre = alto < 0.5 && e !== 'giro' ? 0.85 : 0
      await reloj.anima(ms, (k) => {
        const x = e === 'salto' ? suave(k) : entra2(k); a.grupo.position.lerpVectors(de, hasta, x); a.grupo.position.y = Math.sin((e === 'salto' ? k ** 0.8 : x) * Math.PI) * alto; if (vuela) a.cuerpo.position.y = 0.35 * ta * (1 - suave(k)); a.cuerpo.position.z = -0.24 * (1 - k); a.cuerpo.rotation.x = -0.12 * (1 - k) * (1 - k) + inclina * suave(k); a.grupo.rotation.y = giro + tuerce * suave(Math.max(0, (k - 0.45) / 0.55))
        if (e === 'giro') a.cuerpo.rotation.y = x * 18.85; else if (e === 'cola') a.cuerpo.rotation.y = Math.max(0, (k - 0.5) * 2) ** 2 * 3
        if (!fuera && k > 0.62) { fuera = true; a.corre = 0; a.haz(g1, 24) }
        if (k - l > 0.09 && ve()) { l = k; C.una(tipo, (k > 0.5 && !a.cuatro ? a.manos() : a.centro(0.45)), new T.Vector3(al(-0.4, 0.4), al(0, 0.6), al(-0.4, 0.4)), { ms: 440, tam: 0.34, giro: 3 }); if (paso0) this.temblor = Math.max(this.temblor, 0.035 * a.masa) /* se nota lo que pesa */; if (alto < 0.5 && !vuela) C.una(this.polvo, a.grupo.position.clone().setY(0.12), new T.Vector3(al(-0.3, 0.3), 0.3, al(-0.3, 0.3)), { ms: 500, tam: 0.4, crece: 1.2, alfa: 0.4 }) }
      })
      a.corre = 0; this.golpeado.t = reloj.ahora
      this.plano('impacto', o, a, e); golpe(); if (ve()) for (const p of objetivos) if (this.actores[p]) this.objetos.golpea(id, tipo, a, this.actores[p]); if (e === 'salto') { a.bota(1.4); if (ve() && a.masa > 1.1) this.firmas.grieta(o.grupo.position, { r: 1.2 * ta, ms: 1100 }) }
      const dano = Promise.all(dan())
      if (VARIOS.has(id) && ve()) for (let i = 1; i < 6; i++) this.firmas.luego(i * 75, () => { a.haz(i % 2 ? g0 : g1, 34); E.marca('puno', o.centro(al(0.3, 0.75)).add(new T.Vector3(al(-0.6, 0.6), 0, al(-0.3, 0.3))), E.color(tipo), 0.7); this.temblor = Math.max(this.temblor, 0.08) })
      await reloj.anima(VARIOS.has(id) ? 520 : 330, (k) => { a.cuerpo.position.z = 0.26 * Math.sin(Math.min(1, k * 1.5) * Math.PI * 0.62); a.cuerpo.rotation.x = inclina + 0.14 * Math.sin(k * Math.PI); if (e === 'cola') a.cuerpo.rotation.y = 3 + 3.28 * suave(k) }) // el golpe se queda un instante pegado
      a.haz('quieto', 8); if (e === 'cola' || e === 'giro') a.cuerpo.rotation.y = 0
      let planta = false; await reloj.anima(640, (k) => { const x = suave(k); if (k > 0.86 && !planta && ve() && !vuela) { planta = true; C.rocia(this.polvo, de, { n: 4, tam: 0.42 }) } a.grupo.position.lerpVectors(hasta, de, x); a.grupo.position.y = vuela ? Math.sin(k * Math.PI) * 0.75 : Math.sin(Math.min(1, k * 1.15) * Math.PI) * 0.22 /* un paso atrás largo y bajo */; a.cuerpo.rotation.x = inclina * (1 - k) * (1 - k) - 0.1 * Math.sin(k * Math.PI); a.grupo.rotation.y = gira0 + (vuelta + tuerce) * (1 - x) })
      a.grupo.position.copy(de); a.bota(0.5)
      await dano
    } else {
      a.haz(g1, 17); this.plano('lanza', a, o, e); let turno2 = 0; const dura = ['rayo', 'chorro', 'viento', 'sonido'].includes(e) ? 700 : 480
      const llega = ve() ? this.lanza(e, tipo, a, todos, punto, id) : 1
      await reloj.anima(llega, (k) => { if (como) como.sol(k, a.cuerpo, ta, k * llega); if (e === 'rafaga') { const m2 = Math.floor(k * 4) % 2; if (m2 !== turno2) { turno2 = m2; a.haz(m2 ? g0 : g1, 26) } } })
      this.golpeado.t = reloj.ahora; this.plano('impacto', o, a, e); golpe()
      if (e === 'tajo') a.cuerpo.rotation.y = 0
      const c0 = [a.cuerpo.position.clone(), a.cuerpo.rotation.x, a.cuerpo.rotation.y], q0 = dura > 500 ? 0.42 : 0 // mientras el chorro sigue saliendo, aguanta el gesto
      await Promise.all([...dan(), reloj.anima(dura, (k) => { const s = suave(Math.max(0, (k - q0) / (1 - q0))); a.grupo.rotation.y = gira0 + vuelta * (1 - s); a.cuerpo.position.copy(c0[0]).multiplyScalar(1 - s); if (k < q0) a.cuerpo.position.x += 0.02 * Math.sin(k * 60); a.cuerpo.rotation.set(c0[1] * (1 - s), c0[2] * (1 - s), 0); if (k > Math.max(0.4, q0) && [g0, g1].includes(a.gesto)) a.haz('quieto', 7) })])
      a.haz('quieto', 7)
    }
    a.grupo.rotation.y = gira0; a.cuerpo.position.set(0, 0, 0); a.cuerpo.rotation.set(0, 0, 0); a.cuerpo.scale.setScalar(1)
    golpeado.a = null; await reloj.espera(160); this.plano('general')
  }
  // Lo que sale del atacante a distancia, según el estilo. Devuelve cuándo llega (ms).
  lanza(e, tipo, a, todos, punto, id) {
    const { T, reloj, efectos: E, chispas: C } = this, q = this.q.partes, V = (x, y, z) => new T.Vector3(x, y, z), luego = (ms, fn) => reloj.espera(Math.max(1, ms)).then(() => reloj.salta || fn()), veces = (n, cada, fn) => { for (let i = 0; i < Math.max(3, n * q); i++) luego(i * cada / Math.min(1, q + 0.2), () => fn(i)) }
    const grande = lim(a.talla / 2, 0.75, 1.5), va = (x, ini, ms, op, abre = 0.35) => { const f = punto(x).add(V(al(-abre, abre), al(-abre, abre), al(-abre, abre))); C.una(op.tipo || tipo, ini, f.sub(ini).divideScalar(ms / 1000), { ms, ...op }) }
    const camino = { Eléctrico: 'zigzag', Psíquico: 'espiral', Dragón: 'espiral', Hada: 'espiral' }[tipo] || 'recta'
    const F = this.firmas, propio = this.objetos.lanza(id, tipo, a, todos, punto, grande) || F.lanza(id, tipo, a, todos, punto, grande); if (propio) return propio
    switch (e) {
      case 'rayo': {
        const b = a.boca(); for (const x of todos) { const f = punto(x); if (camino !== 'zigzag') E.cinta(tipo, b, f, { ms: 860, ancho: 0.42 * grande, sale: 0.26 }); else for (let i = 0; i < 3; i++) E.cinta(tipo, b, f, { ms: 760, ancho: i ? 0.09 : 0.17, camino, sale: 0.2, amplio: 0.3 + i * 0.15 }); if (camino === 'espiral') for (const fase of [0, 3.14]) E.cinta(tipo, b, f, { ms: 860, ancho: 0.13, camino, fase, vueltas: 4, amplio: 0.45, sale: 0.26 }) }
        E.orbe(tipo, 800, 1.1 * grande, () => [a.boca(), 1]); veces(8, 50, () => todos.forEach((x) => va(x, a.boca(), 330, { tam: 0.22, giro: 4 }, 0.5))); this.temblor = Math.max(this.temblor, 0.03); return 400 }
      case 'chorro': for (const x of todos) F.chorro(tipo, a.boca(), punto(x), { ancho: 1.05 * grande }); this.temblor = Math.max(this.temblor, 0.03); return 430
      case 'proyectil': for (const x of todos) { const b = a.manos(), f = punto(x), t = (tipo === 'Normal' ? 0.9 : 1.05) * grande; const va2 = (k) => { const p = b.clone().lerp(f, k * (0.6 + 0.4 * k)); p.y += Math.sin(k * Math.PI) * 0.45; return p }, t0 = reloj.ahora, kk = () => (reloj.ahora - t0) / 420; E.orbe(tipo, 420, t * 1.22, (k) => [va2(k), 1 + 0.1 * Math.sin(k * 30)]); this.energia.sigue(() => (kk() < 1 ? va2(kk()) : null), tipo, 680, { ancho: 0.5 * t, cola: 15, alfa: 0.85 }); for (const s of [1, -1]) this.energia.sigue(() => { const k = kk(); if (k >= 1) return null; const p = va2(k), an = k * 19 * s; return p.add(V(Math.cos(an) * 0.42 * t, Math.sin(an) * 0.42 * t, 0)) }, tipo, 640, { ancho: 0.1 * t, cola: 13, alfa: 0.9 }) } return 420
      case 'rafaga': for (const x of todos) veces(13, 32, (i) => va(x, a.manos().add(V(al(-0.4, 0.4), al(-0.2, 0.5), 0)), 300, { tam: al(0.46, 0.7) * grande, giro: 7 }, i % 2 ? 0.5 : 0.2)); return 430
      case 'tajo': for (const x of todos) for (const y of [0.25, -0.2]) luego(y < 0 ? 110 : 0, () => E.filo(tipo, a.manos().add(V(0, y, 0)), punto(x).add(V(0, y, 0)), 340)); return 400
      case 'latigo': for (const x of todos) for (const f of [0.9, 0.45]) E.cinta(tipo === 'Normal' ? 'Planta' : tipo, a.manos(), punto(x).add(V(0, f - 0.6, 0)), { ms: 620, ancho: 0.17 * grande, camino: 'arco', sale: 0.55, amplio: f * 0.4 }); return 370
      case 'cielo': for (const x of todos) {
        const f = punto(x), pie = x.grupo.position
        if (tipo === 'Eléctrico') { luego(230, () => { for (let i = 0; i < 3; i++) E.cinta(tipo, V(pie.x + al(-0.8, 0.8), 9, pie.z + al(-0.8, 0.8)), V(pie.x, 0.05, pie.z), { ms: 480, ancho: i ? 0.14 : 0.42, camino: 'zigzag', sale: 0.12, amplio: 0.55 }); this.temblor = 0.14 }); continue }
        if (tipo === 'Dragón') { for (let i = 0; i < 4; i++) luego(i * 130, () => { const de = f.clone().add(V(al(-3, 3), 6.500, al(-2, 1))), fin = i ? V(pie.x + al(-1, 1), 0.3, pie.z + al(-0.9, 0.9)) : f.clone(); F.cometa(tipo, de, fin, 480, i ? 1.1 : 1.7) }); continue }
        if (tipo === 'Roca' || tipo === 'Hielo') { F.caen(tipo, pie, { n: Math.max(3, Math.round(6 * q)), tam: 0.62 * lim(x.talla / 2, 0.8, 1.3) }); continue }
        veces(13, 28, () => { const fin = f.clone().add(V(al(-0.7, 0.7), al(-0.6, 0.3), al(-0.7, 0.7))), ini = fin.clone().add(V(al(-0.6, 0.6), 5.5, al(-0.6, 0.6))); C.una(tipo, ini, fin.sub(ini).divideScalar(0.36), { ms: 360, tam: al(0.45, 0.85), giro: 5 }) })
      } return 500
      case 'suelo': { const de = a.grupo.position; a.bota(1.2); const firme = tipo !== 'Agua' && tipo !== 'Veneno'; this.temblor = Math.max(this.temblor, firme ? 0.24 : 0.1); this.onda(de, E.color(tipo), 3, 480, true); C.rocia(this.polvo, de, { n: 8, tam: 0.6 }); if (firme) F.grieta(de, { r: 1.7, ...(tipo === 'Fuego' ? { color: '#ff6a1a' } : {}) })
        for (const x of todos) { const f = x.grupo.position
          if (tipo === 'Agua' || tipo === 'Veneno') veces(26, 13, (i) => { const k = i / (26 * q), p = de.clone().lerp(f, k), l = V(f.z - de.z, 0, de.x - f.x).normalize(); C.una(tipo, p.addScaledVector(l, al(-1.3, 1.3)).setY(0.1), f.clone().sub(de).multiplyScalar(0.35).setY(al(2.6, 4.4)), { ms: 620, tam: al(0.4, 0.75), peso: 9 }) })
          else for (let i = 1; i <= 4; i++) luego(i * 85, () => { if (i % 2 === 0) F.grieta(de.clone().lerp(f, i / 4), { r: i === 4 ? 2.5 : 1.500, ...(tipo === 'Fuego' ? { color: '#ff6a1a' } : {}) }); if (i === 4) this.temblor = Math.max(this.temblor, 0.26); const p = de.clone().lerp(f, i / 4); for (let j = 0; j < 5 * q; j++) C.una(tipo === 'Fuego' ? 'Fuego' : this.polvo, p.clone().add(V(al(-0.7, 0.7), 0.15, al(-0.7, 0.7))), V(al(-0.5, 0.5), al(0.8, 2), al(-0.5, 0.5)), { ms: 720, tam: tipo === 'Fuego' ? al(0.25, 0.5) : al(0.5, 0.95), crece: tipo === 'Fuego' ? 0.2 : 1.1, alfa: 0.6 }); E.brotan(tipo, p, { n: i === 4 ? 9 : 5, r: i === 4 ? 0.95 : 0.45, alto: i === 4 ? 1.500 * lim(x.talla / 2, 0.8, 1.3) : 0.65, ms: i === 4 ? 900 : 420 }); C.rocia(tipo, p.setY(0.3), { n: 5, tam: 0.24, fuerza: 0.8 }) }) } return 400 }
      case 'viento': for (const x of todos) F.barre(tipo, a, x); return 460
      case 'estallido': { const c = a.centro(0.5); E.orbe(tipo, 420, 3.4 * grande, (k) => [c, 0.15 + k]); this.onda(a.grupo.position, E.color(tipo), 7, 620, true); this.energia.golpe(c, tipo, 1.9 * grande, { ms: 520, chispas: 16 }); luego(130, () => this.energia.golpe(a.centro(0.7), tipo, 1.4 * grande, { ms: 460, chispas: 8 })); for (const x of todos) if (tipo !== 'Eléctrico') F.frente(tipo, a, x, { ms: 560, alto: 0.7, capas: 1 }); C.rocia(tipo, c, { n: 16, fuerza: 2.6, tam: 0.36, ms: 620 }); for (const x of todos) if (tipo === 'Eléctrico') for (let i = 0; i < 2; i++) E.cinta(tipo, c, punto(x), { ms: 560, ancho: 0.16, camino: 'zigzag', sale: 0.3 }); this.temblor = 0.1; return 360 }
      case 'sonido': for (const x of todos) { F.frente(tipo, a, x, { ms: 620, alto: 0.72, capas: 2 }); for (let i = 0; i < 4; i++) luego(i * 90, () => E.aro(tipo, a.boca(), punto(x), { r0: 0.25, r1: 1.6 * grande, ms: 380, alfa: 0.6 })); veces(12, 34, () => va(x, a.boca(), 360, { tam: al(0.14, 0.28), veta: 4 }, 0.8)) } this.temblor = Math.max(this.temblor, 0.05); return 400
      default: for (const x of todos) { x.tinte.set(E.color(tipo))
        // La fuerza sale de quien ataca, viaja en espiral y envuelve al otro hasta que lo suelta.
        const m0 = a.boca().lerp(a.manos(), 0.5); E.orbe(tipo, 420, 0.85 * grande, (k) => [m0, 0.4 + 0.9 * Math.sin(k * Math.PI)]); for (const fase of [0, 2.1, 4.2]) E.cinta(tipo, m0, punto(x), { ms: 640, ancho: 0.17 * grande, camino: 'espiral', fase, vueltas: 2.6, amplio: 0.6 * grande, sale: 0.42 })
        E.orbe(tipo, 760, Math.max(1.7, x.alto * 1.12), (k) => [punto(x), 0.3 + 0.9 * suave(Math.min(1, k * 1.8)) + 0.05 * Math.sin(k * 26)]); for (let i = 0; i < 3; i++) luego(i * 110, () => { const c = punto(x), an = al(0, 6.28); E.cinta(tipo, c.clone().add(V(Math.cos(an) * 1.5, al(-0.6, 1), Math.sin(an) * 0.8)), c, { ms: 420, ancho: 0.2 * grande, camino: 'espiral', vueltas: 1.4, amplio: 0.4, sale: 0.4 }) }); reloj.anima(420, (k) => { x.brillo = 0.55 * Math.sin(k * Math.PI); x.cuerpo.position.y = 0.28 * Math.sin(k * Math.PI * 0.5) }).then(() => { x.brillo = 0; reloj.anima(200, (k) => { x.cuerpo.position.y = 0.28 * (1 - k * k) }) }) } return 430
    }
  }
  // Movimientos de apoyo: protegerse, reforzarse, curarse, cambiar el campo o fastidiar a alguien.
  async apoyo(pos, objetivos = [], { tipo, id } = {}) {
    const { T, reloj, efectos: E, chispas: C } = this, a = this.actores[pos]; if (!a) return
    const e = estilo(id, tipo, 'estado'), [g0, g1] = POSES[e], otros = objetivos.filter((p) => p !== pos).map((p) => this.actores[p]).filter(Boolean), V = (x, y, z) => new T.Vector3(x, y, z), rival = otros.find((x) => x.pos[0] !== pos[0])
    const trampa = ['stickyweb', 'stealthrock', 'spikes', 'toxicspikes'].includes(id) && this.actores[(pos[0] === 'p' ? 'r' : 'p') + '0']; this.plano('apoyo', a, trampa || otros[0], e) /* las trampas se ven caer al otro lado */; a.haz(g0, 10); await reloj.anima(200, (k) => { a.cuerpo.position.y = -0.05 * k })
    a.haz(g1, 13); const pie = a.grupo.position, col = E.color(tipo); if (!reloj.salta) { emblema(this, id, col, a, otros); this.firmas.aliento(a, otros, tipo, e) }
    const conObjeto = !reloj.salta && (this.objetos.apoyo(id, tipo, a, otros) || this.firmas.apoyo(id, tipo, a, otros)); if (!reloj.salta && !conObjeto) switch (e) {
      case 'escudo': E.escudo(a, tipo); break
      case 'sube': this.brota(a, tipo); break
      case 'baile': C.rocia(tipo, a.centro(0.5), { n: 14, fuerza: 0.9, tam: 0.32, ms: 900, radio: 1.8 }); this.brota(a, tipo); break
      case 'cura': C.rocia('Cura', a.centro(0.2), { n: 16, radio: 1.8, tam: 0.26, ms: 950 }); this.onda(pie, '#5fd86a', 2.2, 700, true); for (const x of otros) C.rocia('Cura', x.centro(0.2), { n: 12, radio: 1.8, tam: 0.26, ms: 950 }); break
      case 'campo': this.onda(pie, col, 9, 900, true); this.onda(pie, '#ffffff', 6, 700, true); C.rocia(tipo, a.centro(0.6), { n: 18, fuerza: 1.6, tam: 0.34, ms: 900, radio: 2 }); this.emocion.value = Math.max(this.emocion.value, 0.7); break
      case 'polvo': for (const x of otros.length ? otros : [a]) for (let i = 0; i < Math.max(5, 16 * this.q.partes); i++) reloj.espera(1 + i * 18).then(() => { if (reloj.salta) return; const b = a.manos(), f = x.centro(al(0.4, 1)).add(V(al(-0.6, 0.6), 0, al(-0.6, 0.6))); C.una(tipo, b, f.sub(b).divideScalar(0.6), { ms: 640, tam: al(0.2, 0.4), giro: 2, crece: 0.4 }) }); break
      default: C.rocia(tipo, a.centro(0.6), { n: 7, radio: 1.2, tam: 0.24 }); for (const x of otros) { E.cinta(tipo, a.manos(), x.centro(0.6), { ms: 620, ancho: 0.15, camino: 'arco', sale: 0.45 }); reloj.espera(300).then(() => { if (reloj.salta) return; C.rocia(tipo, x.centro(0.6), { n: 12, radio: 1.3, tam: 0.3 }); this.senal(x, 'aura', col) }) } if (!otros.length) this.senal(a, 'aura', col)
    }
    if (rival && this.actores[rival.pos] === rival) reloj.espera(240).then(() => reloj.anima(260, (k) => { rival.cuerpo.position.x = Math.sin(k * 24) * 0.05 * (1 - k) }))
    await reloj.anima(conObjeto ? 1250 : 760, (k) => { if (e === 'baile') { a.cuerpo.rotation.y = suave(k) * 6.283; a.cuerpo.position.y = Math.abs(Math.sin(k * 9.4)) * 0.22 } else if (e === 'sube') a.cuerpo.position.y = Math.sin(k * Math.PI) * 0.12 })
    a.cuerpo.position.set(0, 0, 0); a.cuerpo.rotation.set(0, 0, 0); a.haz('quieto', 6); this.plano('general')
  }
  esquiva(x) { return this.reloj.anima(520, (k) => { const s = Math.sin(k * Math.PI); x.cuerpo.position.x = s * 1.05; x.cuerpo.position.y = s * 0.45; x.cuerpo.rotation.z = -s * 0.25 }).then(() => { x.cuerpo.position.set(0, 0, 0); x.cuerpo.rotation.z = 0 }) }
  // Lo que se ve al recibir un golpe. fuerza: 1 es un golpe normal. Si es crítico, la cámara recibe otra vez el plano de impacto con un quinto dato: plano('impacto', quien, atacante, estilo, true).
  async recibe(x, tipo, contacto, fuerza = 1, critico = false) {
    const { reloj } = this, col = (TIPOS[tipo] || TIPOS.Normal)[0], p = x.centro(0.55), g = this.golpeado && reloj.ahora - this.golpeado.t < 900 ? this.golpeado : null, lejos = (0.6 * fuerza) / Math.sqrt(x.masa)
    if (!reloj.salta) {
      if (contacto) { const dir = g?.a ? x.grupo.position.clone().sub(g.a.grupo.position).setY(0) : x.delante().negate(); if (dir.lengthSq() < 0.01) dir.copy(x.delante().negate()); this.energia.choque(p, x.grupo.position, tipo, dir.normalize(), lim(fuerza, 0.5, 1.3)) }
      this.chispas.rocia(tipo, p, { n: (contacto ? 9 : 14) * fuerza, fuerza: 1.35, tam: 0.3, ms: 700 }); if (!g?.marca) this.energia.golpe(p, tipo, lim(x.talla / 2, 0.75, 1.3) * (0.7 + 0.35 * fuerza) * (this.particula ? 0.85 : 1)); if (!x.flota) this.pisa(x, 0.7); this.impacto?.(p, col, x, contacto)
      if (g?.marca) this.efectos.marca(g.marca, p, col, lim(x.talla / 2, 0.75, 1.2) * (0.75 + 0.35 * fuerza)); this.efectos.huella(tipo, x, fuerza)
    }
    if (fuerza > 0.78 && !reloj.salta && !this.quieto && (this.lento || 1) === 1) { this.lento = 0.22; reloj.espera(critico ? 24 : 15).then(() => { if (this.lento === 0.22) this.lento = 1 }) }
    x.haz('dolor', 22); x.tinte.set('#ffffff'); this.temblor = Math.max(this.temblor, (contacto ? 0.13 : 0.09) * fuerza); this.emocion.value = 1; let polvo = 0
    const suelto = critico && !g?.a // sin un ataque en marcha (golpes repetidos), nadie devolvería la cámara a su sitio: lo hace este al acabar
    if (critico && !reloj.salta) { this.temblor = Math.max(this.temblor, 0.2); this.plano('impacto', x, g?.a || undefined, g?.e || '', true) }
    await reloj.anima(480, (k) => { x.brillo = k < 0.22 ? (this.particula ? 0.24 : 0.42) * (1 - k / 0.22) : 0; const e = k < 0.3 ? sale2(k / 0.3) : 1 - suave((k - 0.3) / 0.7); x.cuerpo.position.z = -lejos * e; x.cuerpo.position.y = fuerza > 0.85 ? Math.sin(Math.min(1, k * 2.4) * Math.PI) * 0.2 * fuerza : 0; x.cuerpo.position.x = Math.sin(k * 38) * 0.05 * (1 - k); x.cuerpo.rotation.x = -0.2 * Math.min(1.2, fuerza) * e /* el golpe lo echa hacia atrás */; if (k > 0.42 && x.gesto === 'dolor') x.haz('quieto', 7); if (contacto && k - polvo > 0.12 && k < 0.45 && !reloj.salta && !x.flota) { polvo = k; this.chispas.una(this.polvo, x.grupo.position.clone().setY(0.12), new this.T.Vector3(al(-0.5, 0.5), 0.4, al(-0.5, 0.5)), { ms: 520, tam: 0.5, crece: 1.1, alfa: 0.5 }) } })
    x.brillo = 0; x.cuerpo.position.set(0, 0, 0); x.cuerpo.rotation.x = 0; if (x.gesto === 'dolor') x.haz('quieto', 6)
    if (suelto && !reloj.salta && (!this.golpeado || !this.golpeado.a)) this.plano('general')
  }
  // Megaevolución: la energía brota del suelo y corre hacia él, una esfera de energía lo envuelve, brilla cada vez más y…
  // La misma idea sirve para la ilusión de Zoroark (vidrio oscuro) y para Ditto (gelatina que tiembla).
  async carga(pos, ms = 1600, modo = 'mega') {
    const { T, reloj } = this, a = this.actores[pos]; if (!a) return
    const [COL, TIPOS3, tinte] = MODOS[modo]; this.modo = modo
    this.plano('mega', a); a.haz('agacha', 6); a.tinte.set(tinte); if (modo === 'mega') this.entrenadores?.ordena(pos[0]); this.suena?.(modo + 'Carga')
    const tam = Math.min(2.1, Math.max(a.talla * 0.95, (a.ancho || 1) * 0.6, a.alto) * 0.74), e = crisalida(this, modo); this.esfera?.quita(); this.esfera = e; e.position.copy(a.centro(0.5)); this.escena.add(e); let u = 0, v = -1
    if (!reloj.salta) this.columna(a, COL[0], ms * 0.8, 0.9)
    await reloj.anima(ms, (k) => {
      // La esfera crece de golpe, aprieta poco a poco y late cada vez más deprisa.
      const ap = lim((k - 0.22) / 0.78, 0, 1), sale = sale2(lim(ap * 3.2, 0, 1)), late = 1 + 0.05 * ap * Math.max(0, Math.sin(k * k * 46)), r = tam * (1.18 - 0.26 * suave(ap)) * sale * late
      e.scale.set(r, r * 1.1, r); if (modo !== 'copia') e.rotation.set(0.25, k * 2.6, 0.12); e.pon(lim(ap * 5, 0, 1), suave(lim((ap - 0.1) / 0.5, 0, 1)), lim((k - 0.6) / 0.38, 0, 1), 0.05 + 0.07 * ap)
      a.brillo = 0.9 * suave(lim(k * 1.8, 0, 1)); a.cuerpo.visible = !(ap > 0.62)
      if (modo === 'copia') { const w = Math.sin(k * 40) * 0.12 * k; a.cuerpo.scale.set(1 + w, 1 - w, 1 + w) } else if (modo === 'ilusion') a.cuerpo.position.x = Math.sin(k * 90) * 0.05 * k
      this.temblor = Math.max(this.temblor, 0.045 * ap)
      if (reloj.salta) return
      const j = Math.floor(k * 13); if (j !== v && k < 0.8) { v = j; const an = j * 2.4, d = tam * al(1.9, 2.7), p = a.casa.clone().add(new T.Vector3(Math.cos(an) * d, 0.05, Math.sin(an) * d)); this.efectos.cinta(TIPOS3[j % TIPOS3.length], p, a.centro(0.5), { ms: 430, ancho: 0.075, camino: 'arco', sale: 0.55, amplio: 0.32 * tam, alfa: 0.85 }); this.chispas.rocia(TIPOS3[j % TIPOS3.length], p, { n: 3, fuerza: 0.8, tam: 0.24 }) }
      if (k - u > 0.03) { u = k; const t = al(0, 6.3), c = a.centro(0.5), p = c.clone().add(new T.Vector3(Math.cos(t), al(-0.5, 0.9), Math.sin(t)).multiplyScalar(tam * al(1.6, 2.4))); this.chispas.una(TIPOS3[Math.floor(al(0, TIPOS3.length))], p, c.sub(p).multiplyScalar(2.1), { ms: 460, tam: al(0.18, 0.34), giro: 3 }) }
    })
  }
  // El vidrio de la ilusión salta en pedazos, como un espejo.
  esquirlas(p, r, colores) {
    const { T } = this; for (let i = 0; i < Math.round(34 * this.q.partes); i++) {
      const g = new T.BufferGeometry(), t = al(0.12, 0.34) * Math.min(1.6, r); g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, t, 0, -t * al(0.4, 0.9), -t * 0.6, 0, t * al(0.3, 0.8), -t * 0.4, 0]), 3))
      const mat = new T.MeshBasicMaterial({ color: colores[i % colores.length], transparent: true, side: T.DoubleSide, depthWrite: false, fog: false }), o = new T.Mesh(g, mat), an = al(0, TAU), al2 = al(-0.8, 1.2), d = new T.Vector3(Math.cos(an) * Math.cos(al2), Math.sin(al2), Math.sin(an) * Math.cos(al2)), de = p.clone().addScaledVector(d, r * 0.9), v = al(2.2, 4.6), gx = al(-9, 9), gy = al(-9, 9); o.renderOrder = 4
      this.efectos.pon(o, al(800, 1300), (k, ms = 0) => { const s = ms / 1000; o.position.copy(de).addScaledVector(d, v * s * (1 - 0.35 * k)); o.position.y = Math.max(0.05, o.position.y - 3.4 * s * s); o.rotation.set(gx * s, gy * s, an); mat.opacity = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 0.95 })
    }
  }
  // Baja un dibujo lo justo para que se vea entero, sin meterse bajo las placas de vida de arriba.
  // Si para caber tendría que taparle el cuerpo, se pone a su lado.
  dentro(p, alto, lado = 0) { const v = (this.vDentro ||= new this.T.Vector3()), tope = this.sube ? 0.62 : 0.86; for (let i = 0; i < 24 && (v.copy(p), v.y += alto * 0.5, v.project(this.camara).y > tope); i++) { if (i === 3 && lado) p.addScaledVector(v.set(1, 0, 0).applyQuaternion(this.camara.quaternion), lado); p.y -= 0.1 } }
  // El símbolo de la megaevolución: la hélice con los colores del arcoíris.
  simbolo(p, r, lado = 0) {
    const { T } = this, t = (this.tex.simbolo ||= this.lienzo(256, 256, (g) => { const l = g.createLinearGradient(40, 20, 216, 236); ['#ff4f7a', '#ffb13d', '#fff06a', '#5fe08a', '#4fc3ff', '#a46bff'].forEach((c, i) => l.addColorStop(i / 5, c)); g.lineCap = 'round'; for (const [an, c] of [[30, '#ffffffcc'], [18, l]]) { g.strokeStyle = c; g.lineWidth = an; for (const s of [1, -1]) { g.beginPath(); for (let i = 0; i <= 60; i++) { const y = 24 + (i / 60) * 208, x = 128 + s * 62 * Math.sin((i / 60) * Math.PI * 1.5 + 0.35); i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke() } g.lineWidth = an * 0.6; for (const y of [70, 128, 186]) { g.beginPath(); g.moveTo(92, y); g.lineTo(164, y); g.stroke() } } }))
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, fog: false })); s.position.copy(p); s.renderOrder = 6
    this.efectos.pon(s, 1500, (k) => { s.scale.setScalar(r * (k < 0.16 ? 1.25 * sale2(k / 0.16) : 1.25 - 0.25 * suave(Math.min(1, (k - 0.16) / 0.15)))); s.material.opacity = k > 0.65 ? 1 - (k - 0.65) / 0.35 : 1; s.position.y = p.y + 0.2 * k; s.position.x = p.x; s.position.z = p.z; this.dentro(s.position, r, lado) })
  }
  // …que se abre en luz (la de la ilusión, en trozos) y deja ver la forma nueva, de frente. También sirve para los cambios de forma, sin esfera.
  async transforma(pos, mon) {
    const { T, reloj } = this, v = this.actores[pos], e = this.esfera, modo = e ? this.modo : '', [COL, TIPOS3, tinte, trozos] = MODOS[modo] || MODOS.mega, mega = modo === 'mega'; this.esfera = null
    if (!e && v) { v.tinte.set('#ffffff'); await reloj.anima(240, (k) => { v.brillo = 2 * k }) }
    this.quita(pos); const a = this.coloca(pos, mon); a.tinte.set(tinte); a.brillo = 2
    await Promise.race([a.listo, new Promise((ok) => setTimeout(ok, 1500))])
    if (e) {
      this.plano('mega', a); this.suena?.(modo, a.mon); if (trozos && !reloj.salta) this.esquirlas(e.position, e.scale.x, trozos)
      const g0 = e.scale.x, gel = modo === 'copia'; reloj.anima(trozos ? 230 : gel ? 380 : 520, (k) => { e.scale.setScalar(g0 * (1 + (trozos ? 0.45 : gel ? 0.25 : 0.7) * sale2(k))); if (gel) e.scale.y = g0 * (1 - 0.85 * suave(k)); /* la gelatina se escurre */ e.pon((1 - k) * 0.9, 0.4 * (1 - k), 1 - k, 0.1) }).then(() => e.quita())
    }
    const p = a.centro(0.55); if (!reloj.salta) {
      this.chispas.rocia('Luz', p, { n: 16, fuerza: 1.6, tam: 0.4 })
      if (e) {
        for (const q of TIPOS3) this.chispas.rocia(q, p, { n: 14, fuerza: 2, tam: 0.42, ms: 950 }); this.columna(a, mega ? '#ffe9b8' : COL[1], 820, 0.95); this.temblor = 0.2; this.emocion.value = 2
        ;COL.slice(0, 3).forEach((c, i) => reloj.espera(1 + i * 130).then(() => reloj.salta || this.onda(a.casa, c, 4.2, 760, true))); if (mega) reloj.espera(420).then(() => reloj.salta || this.actores[pos] !== a || this.simbolo(a.centro(1).add(new T.Vector3(0, 0.42, 0)), lim(0.5 * a.talla, 0.75, 1.15), (a.ancho || a.talla) * 0.5 + 0.35))
      }
      this.onda(a.casa, COL[0], 3.4, 700, true)
    }
    a.haz('alza', 9); await reloj.anima(e ? 900 : 700, (k) => { a.brillo = (e ? 1.1 : 2) * (1 - suave(Math.min(1, k * 1.5))); a.cuerpo.scale.setScalar(e ? 0.72 + 0.28 * sale2(Math.min(1, k * 1.7)) : 0.88 + 0.12 * suave(Math.min(1, k * 1.6))) }); a.brillo = 0
    if (e) { a.bota(1.2); await reloj.espera(750) } a.haz('quieto', 5)
    await reloj.espera(e ? 450 : 100); this.plano('general')
  }
  // Lo que tiene activo cada lado: muros de luz, viento a favor y trampas en el suelo. lado: 'p' (tú) o 'r' (rival).
  lado(l, cond) {
    const { T } = this, k = Object.keys(cond).map((n) => n + cond[n]).join(); this.lados ||= {}
    const v = (this.lados[l] ||= { k: '' }); if (v.k === k) return
    if (v.g) { this.escena.remove(v.g); v.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() }) }
    v.muros = []; v.k = k; v.viento = 'viento' in cond; const g = (v.g = new T.Group()), [a, b] = [this.puestos[l + '0'], this.puestos[l + '1']], z = (a[1] + b[1]) / 2, s = l === 'p' ? -1 : 1 // hacia el otro lado
    let i = 0
    for (const [n, c] of [['reflejo', '#ffb84a'], ['pantalla', '#c88aff'], ['velo', '#6affe0'], ['velosagrado', '#bfe8ff'], ['neblina', '#e8f0ff']]) if (n in cond) {
      const w = new T.Mesh(new T.PlaneGeometry(5.6, 2.3), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false, map: this.tex.muro ||= this.lienzo(256, 128, (q) => { q.fillStyle = '#fff5'; q.fillRect(0, 0, 256, 128); q.strokeStyle = '#fff'; q.lineWidth = 2; for (let x = -128; x < 256; x += 22) { q.beginPath(); q.moveTo(x, 128); q.lineTo(x + 128, 0); q.stroke() } q.lineWidth = 7; q.strokeRect(3, 3, 250, 122) }) }))
      w.position.set((a[0] + b[0]) / 2, 1.2, z + s * (1.5 + i++ * 0.22)); g.add(w); (v.muros ||= []).push(w)
    }
    const suelo = (n, geo, color, y, ex) => { const pz = this.objetos.piezas?.[geo.objeto], mt = pz ? new T.MeshLambertMaterial({ map: pz.material.map, color: geo.objeto === 'pua' ? color : '#ffffff' }) : new T.MeshLambertMaterial({ color, flatShading: true }); if (pz) { geo = pz.geometry.clone(); const e = this.particula ? 0.42 : 0.66 /* en Campo Libre se ven de más lejos */; geo.scale(e, e, e) } else if (!this.particula && geo.objeto !== 'piedra') geo.scale(1.8, 1.8, 1.8); for (let j = 0; j < n; j++) { const o = new T.Mesh(geo, mt), t = (j / n) * 6.283; o.position.set((a[0] + b[0]) / 2 + Math.cos(t) * 2.7, y, z + Math.sin(t) * 1.15 + s * 0.3); ex?.(o, j); o.castShadow = true; g.add(o) } }
    if ('rocas' in cond) suelo(9, Object.assign(new T.IcosahedronGeometry(0.2, 0), { objeto: 'piedra' }), '#9a8468', 0.55, (o, j) => { o.scale.set(0.8, 1.3, 0.8); o.rotation.set(j, j * 2, 0); o.position.y += (j % 3) * 0.16 })
    if ('púas' in cond) suelo(8 + 4 * cond['púas'], Object.assign(new T.ConeGeometry(0.08, 0.2, 4), { objeto: 'pua' }), '#a8b0bc', 0.1, (o, j) => { o.position.x *= 0.8 + (j % 3) * 0.12 })
    if ('toxipúas' in cond) suelo(8 + 4 * cond['toxipúas'], Object.assign(new T.ConeGeometry(0.08, 0.2, 4), { objeto: 'puaToxica' }), '#a050d8', 0.1, (o, j) => { o.position.z += (j % 2) * 0.35 })
    if ('red' in cond) { const w = new T.Mesh(new T.RingGeometry(0.2, 2.6, 8, 5), new T.MeshBasicMaterial({ color: '#f4f8ff', wireframe: true, transparent: true, opacity: 0.55 })); w.rotation.x = -Math.PI / 2; w.position.set((a[0] + b[0]) / 2, 0.04, z); g.add(w) }
    this.escena.add(g)
    if (!this.soplos) { let t = 0; this.soplos = 1; this.adornos.push((dt) => { t += dt; for (const q in this.lados) for (const w of this.lados[q].muros || []) w.material.opacity = 0.03 + 0.17 * lim((this.camara.position.distanceTo(w.position) - 5) / 3, 0, 1); /* de cerca no lavan la imagen */ if (t < 130 / this.q.partes) return; t = 0; for (const q of ['p', 'r']) if (this.lados[q]?.viento) { const d = q === 'p' ? -1 : 1, z0 = this.puestos[q + '0'][1]; this.chispas.una('Volador', new T.Vector3(al(-3.4, 3.4), al(0.2, 2), z0 - d * 2.4), new T.Vector3(0, al(-0.1, 0.2), d * 7), { ms: 650, tam: 0.2 }); if ((this.nSoplo = (this.nSoplo || 0) + 1) % 2) { const x = al(-3.6, 3.6), y = al(0.3, 2.2); this.firmas.soplo('Volador', new T.Vector3(x, y, z0 - d * 3.2), new T.Vector3(x + al(-0.5, 0.5), y + al(-0.1, 0.4), z0 + d * 2.6), { ms: 820, ancho: this.particula ? 0.13 : 0.2, tramo: 0.6, sube: 0.08, alfa: this.particula ? 0.55 : 0.95 }) } } }) }
  }
  // Señales sobre un Pokémon: estadísticas, curas y estados. que: sube, baja, cura, aura, golpe. v: cuántos niveles.
  async senal(a, que, color, v = 1) {
    const { T, reloj, chispas: C, efectos: E } = this; if (reloj.salta || !a) return
    if (que === 'cura') { C.rocia('Cura', a.centro(0.25), { n: 14, radio: 1.7, tam: 0.24, ms: 950 }); a.tinte.set('#9dffc0'); await reloj.anima(620, (k) => { a.brillo = 0.3 * Math.sin(k * Math.PI) }); a.brillo = 0; return }
    if (que === 'aura') { a.tinte.set(color || '#ffffff'); C.rocia('Luz', a.centro(0.5), { n: 8, radio: 1.5, tam: 0.22, ms: 700, fuerza: 0.6 }); await reloj.anima(560, (k) => { a.brillo = 0.34 * Math.sin(k * Math.PI) }); a.brillo = 0; return }
    if (que === 'golpe') { const mal = color && Object.keys(TIPOS).find((t) => t === v); if (mal) this.efectos.huella(mal, a, 0.8); a.tinte.set(color || '#ffffff'); if (a.gesto === 'quieto') a.haz('dolor', 14); await reloj.anima(380, (k) => { a.brillo = 0.4 * (1 - k); a.cuerpo.position.x = Math.sin(k * 34) * 0.04 * (1 - k) }); a.brillo = 0; a.cuerpo.position.x = 0; if (a.gesto === 'dolor') a.haz('quieto', 6); return }
    if (que !== 'sube' && que !== 'baja') return
    // Más fuerte: se yergue y la luz le sube por el cuerpo. Más débil: se encoge y le cae.
    const sube = que === 'sube', n = Math.min(3, Math.abs(v)), f = 0.7 + 0.3 * n, R = Math.max(0.55, (a.ancho || a.talla) * 0.5), h = a.alto + a.flota, pie = a.grupo.position, libre = a.gesto === 'quieto'
    a.tinte.set(sube ? '#5cffb0' : '#ff8250'); if (libre) a.haz(sube ? 'alza' : 'caido', 8)
    this.columna(a, sube ? '#5cffb0' : '#ff7a50', 860, 0.9)
    let u = -1; const N = Math.round((11 + 5 * n) * Math.max(0.6, this.q.partes))
    await reloj.anima(760 + 90 * n, (k) => {
      const j = Math.floor(k * 0.8 * N); while (u < j && u < N * 0.8) { u++; const an = u * 2.4, r = R * al(0.75, 1.15); C.una(sube ? 'Sube' : 'Baja', new T.Vector3(pie.x + Math.cos(an) * r, pie.y + (sube ? al(0, 0.25) * h : h * al(0.8, 1.1)), pie.z + Math.sin(an) * r), new T.Vector3(0, (sube ? 1 : -1) * (h * 0.95 + 0.5) * al(0.9, 1.2), 0), { ms: 760, tam: al(0.34, 0.5) * lim(a.talla / 2, 0.8, 1.35), alfa: 1 }) }
      const s = Math.sin(k * Math.PI); a.brillo = 0.34 * f * s; a.cuerpo.scale.set(1 + (sube ? -0.03 : 0.045) * s * f, 1 + (sube ? 0.085 : -0.085) * s * f, 1 + (sube ? -0.03 : 0.045) * s * f)
      if (libre && k > 0.62 && (a.gesto === 'alza' || a.gesto === 'caido')) a.haz('quieto', 6)
    })
    a.brillo = 0; a.cuerpo.scale.setScalar(1)
  }
  async chispa(pos, que) {
    const a = this.actores[pos]; if (!a || this.reloj.salta) return
    if (que === 'cura') this.chispas.rocia('Cura', a.centro(0.3), { n: 9, radio: 1.6, tam: 0.2, ms: 850 })
    else if (que === 'baja') this.chispas.rocia('Baja', a.centro(0.6), { n: 6, radio: 1.8, tam: 0.26, ms: 700 })
    else { a.haz('dolor', 16); a.tinte.set(que === 'susto' ? '#8090ff' : '#ff6060'); await this.reloj.anima(420, (k) => { a.brillo = 0.45 * (1 - k); a.cuerpo.position.x = Math.sin(k * 40) * 0.05 * (1 - k) }); a.brillo = 0; a.haz('quieto', 6) }
  }
  // Se debilita: el golpe se congela un instante, se tambalea sin fuerzas y empieza a caer. Antes de tocar el suelo lo alcanza el rayo de su entrenador y se mete en la Ball.
  async cae(pos) {
    const { T, reloj } = this, a = this.actores[pos]; if (!a) return
    const plano = !!a.caras || !!a.cartel, peso = Math.min(1.25, Math.sqrt(a.masa)), baja = a.flota, fuera = a.casa.x >= (this.actores[pos[0] + (1 - pos[1])]?.casa.x ?? 0) ? 1 : -1, dir = fuera * (Math.cos(a.grupo.rotation.y) < 0 ? -1 : 1) /* hacia el lado contrario a su compañero, para que no se tapen */
    this.plano('cae', a); this.suena?.('cae', a.mon); this.entrenadores?.sobresalta(pos[0]); this.emocion.value = 1.4
    // 1. El instante en que se acaba: cámara lenta y un destello corto.
    a.haz('dolor', 18); a.tinte.set('#ffffff'); if (!this.quieto) this.lento = 0.38
    await reloj.anima(230, (k) => { a.brillo = 0.55 * (1 - k) ** 2; a.cuerpo.position.z = -0.12 * sale2(k); a.cuerpo.rotation.x = -0.1 * sale2(k) }); this.lento = 1; a.brillo = 0
    // 2. Intenta aguantar: un paso a cada lado, cada vez más bajo. El que vuela pierde altura dando tumbos.
    a.haz('tambalea0', 7); await reloj.anima(430 * peso, (k) => { const q = Math.sin(k * Math.PI); a.cuerpo.position.set(0.09 * suave(k) * dir, 0, -0.12 * (1 - k)); a.cuerpo.rotation.set(-0.1 * (1 - k) + 0.07 * k, 0.14 * q, 0.09 * suave(k) * -dir); a.flota = baja * (1 - 0.3 * suave(k)) })
    if (!reloj.salta && !baja) this.chispas.una(this.polvo, a.casa.clone().add(new T.Vector3(0.3 * fuera, 0.1, 0.1)), new T.Vector3(0.3 * fuera, 0.3, 0), { ms: 520, tam: 0.45, crece: 1.2, alfa: 0.5 })
    let apunta = false; a.haz('tambalea1', 6); await reloj.anima(520 * peso, (k) => { const q = suave(k); a.cuerpo.position.set((0.09 - 0.17 * q) * dir, 0, 0); a.cuerpo.rotation.set(0.07 + 0.09 * q, 0.14 * -Math.sin(k * Math.PI), (-0.09 + 0.17 * q) * dir); a.flota = baja * (0.7 - 0.2 * q); if (k > 0.45 && !apunta) { apunta = true; this.entrenadores?.recoge(pos[0]) /* ya tiene la Ball en la mano */ } })
    // 3. Se vence y empieza a caer, cada vez más rápido… y a media caída llega el rayo, que lo sujeta en el aire y se lo lleva.
    a.haz('vencido', 6); this.plano('mirada', a)
    const cayendo = (g) => { if (plano) a.tumba = -dir * 0.75 * g; else { a.cuerpo.rotation.set(0.16 + 0.24 * g, 0.22 * g * dir, dir * (0.08 - 0.82 * g)); a.cuerpo.position.x = (-0.08 * (1 - g) - a.alto * 0.12 * g) * dir } a.flota = baja * (0.5 - 0.3 * g) }
    await reloj.anima(300 * peso, (k) => cayendo(0.62 * k * k)); reloj.anima(620, (k) => cayendo(0.62 + 0.38 * sale2(k)))
    await this.recoge(a, true); this.quita(pos); this.plano('general')
  }
  // Clima o campo que empieza en el visor de partidas: { clima, terreno, espacio }.
  async campo(v) { if (typeof v === 'string') v = { terreno: v }; if ('clima' in v) this.clima(v.clima); if ('terreno' in v) this.terreno(v.terreno); if ('espacio' in v) this.espacio(v.espacio) }
  asienta() { this.chispas.limpia(); this.efectos.limpia(); if (this.esfera) { this.esfera.quita(); this.esfera = null } this.temblor = 0; for (const p in this.actores) { const a = this.actores[p]; if (a) { a.haz('quieto', 20); a.corre = 0; a.flota = a.f.flota || a.post?.flota || 0; a.brillo = 0; a.cuerpo.position.set(0, 0, 0); a.cuerpo.rotation.set(0, 0, 0); a.cuerpo.scale.setScalar(1); a.grupo.position.copy(a.casa); a.grupo.rotation.y = a.mira } } this.plano('general') }
  // Movimiento de apoyo o sin objetivo conocido.
  aura(pos, tipo, id) { return this.apoyo(pos, [], { tipo, id }) }
  // Para probar los colores de cada tipo sin guion.
  async muestra(tipo) { const o = this.actores.r1 ? 'r1' : 'r0'; await this.ataca('p0', [o], { tipo }, () => {}) }
  // Saca a un Pokémon y suelta la memoria que ocupaba.
  quita(pos) {
    const a = this.actores[pos]; if (!a) return
    this.escena.remove(a.grupo); this.actores[pos] = null
    a.grupo.traverse((o) => { if (o.isSkinnedMesh) { o.geometry.dispose(); o.skeleton.dispose() } if (o.material && o.material !== this.matBorde) { if (o.isSkinnedMesh) o.material.map?.dispose(); o.material.dispose() } })
  }
  // Pone a uno en su sitio sin animación: al cambiar de calidad o de escenario a mitad de combate.
  coloca(pos, mon) { this.quita(pos); const a = new Pokemon(this, pos, mon); this.actores[pos] = a; this.escena.add(a.grupo); a.listo = this.modelo(mon).then((g) => { if (this.actores[pos] === a) a.viste(g) }).catch(() => this.pideImagen(mon).then((t) => a.imagen(t)).catch(() => {})); return a }
  vacia() { this.entrenadores?.empieza(); for (const p in this.actores) this.quita(p); this.actores = {}; for (const l in this.lados) this.lado(l, {}); this.chispas.limpia(); this.efectos.limpia(); this.despeja?.() }
  cierra() { this.vacia(); this.alCerrar?.(); this.escena.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose() }) }); suelta(this); this.pinta.dispose() }
}
