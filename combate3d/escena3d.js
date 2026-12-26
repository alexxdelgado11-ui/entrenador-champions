// Lo común a las dos vistas 3D: Pokémon (gestos y física), ataques y calidad. Los estilos de ataque están en ataques.js y los dibujos en efectos.js. El escenario y la cámara los pone cada vista (movil.js o pc.js).
import { CONTACTO, GESTOS, POSES, estilo } from './ataques.js'
import { Chispas, Efectos, TIPOS } from './efectos.js'
import { Firmas, VARIOS } from './firmas.js'
export const al = (a, b) => a + Math.random() * (b - a)
export const lim = (v, a, b) => Math.max(a, Math.min(b, v))
export const suave = (k) => k * k * (3 - 2 * k)
const entra2 = (k) => k * k, sale2 = (k) => 1 - (1 - k) * (1 - k)

export const CALIDADES = {
  alta: { px: 2, sombra: 1024, borde: true, partes: 1, adorno: 1 },
  media: { px: 1.5, sombra: 512, borde: true, partes: 0.7, adorno: 0.6 },
  baja: { px: 1, sombra: 0, borde: false, partes: 0.4, adorno: 0.3 },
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
const CERO = [0, 0, 0]
export class Pokemon {
  constructor(m, pos, mon) {
    const { T } = m
    this.m = m; this.pos = pos; this.mon = mon.replace('*', ''); this.f = m.fichas[mon] || {} // «Charizard*» es el variocolor
    this.grupo = new T.Group(); this.cuerpo = new T.Group(); this.grupo.add(this.cuerpo)
    this.talla = lim(1.62 * Math.pow((this.f.alto || 1.5) / 1.6, m.escala || 0.55), 0.85, 3.3); this.talla0 = this.talla // uno de 30 cm se ve y uno de 9 m cabe
    this.flota = this.f.flota || 0; this.alto = this.talla * (this.f.largo ? 0.6 : 1)
    this.masa = lim((this.f.alto || 1.5) / 1.5, 0.6, 2.2) // los grandes se mueven y rebotan más despacio
    this.gesto = 'quieto'; this.rapidez = 9; this.corre = 0; this.fis = { x: 0, vx: 0, z: 0, vz: 0, s: 0, vs: 0 }; this.muelles = {}; this.vel = new T.Vector3(); this.donde = null; this.fase = al(0, 9); this.brillo = 0; this.tinte = new T.Color(1, 1, 1); this.mats = []; this.huesos = {}; this.actual = {}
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
    const c = gltf.animations?.find((a) => a.name === 'espera'); this.espera = c && { dura: c.duration, pistas: c.tracks.map((x) => { const [h, que] = x.name.split('.'); return { h: h.replace(/^ec_/, ''), giro: que === 'quaternion', t: x.times, v: x.values } }), q: {} }
    if (!f.caja) { const b = new T.Box3().setFromObject(r, true), v = b.getSize(new T.Vector3()); f.caja = [v.x, v.y, v.z] }
// La altura de la Pokédex es la que se ve. A los alargados (cuatro patas, peces) el modelo viene medido de largo: se pasa a su altura.
    const alto = f.enrosca ? Math.max(1.5, this.talla0 * 0.74) : this.talla0, tope = (this.pos[0] === 'p' && this.m.topeCerca) || this.m.topeAncho || 3.4; this.talla = f.largo ? Math.min((alto * 0.92) / f.caja[1], tope * 1.12 / f.caja[2]) : alto; this.talla = Math.min(this.talla, (tope * (f.alas ? 1.15 : 1)) / f.caja[0])
    this.ancho = this.talla * f.caja[0]; this.alto = this.talla * f.caja[1]; this.fondo = this.talla * f.caja[2]; this.contacto.scale.setScalar(this.talla * lim(Math.max(f.caja[0], f.caja[2]) * 0.8, 0.7, 1.3)); r.scale.setScalar(this.talla)
    r.traverse((o) => { if (o.isBone || o.name.startsWith('ec_')) this.huesos[o.name.slice(3)] = o })
    // A cuatro patas los «brazos» son las patas de delante: los gestos se suavizan.
    const alt = (h) => { let y = 0, z = 0; for (; h && h.name.startsWith('ec_'); h = h.parent) { y += h.position.y; z += h.position.z } return [y, z] }, H = this.huesos, A = H.pelvis, B = H.pecho || H.torso; this.cuatro = f.cuatro || false; if (A && B && H.brazoI) { const p = alt(A), q = alt(H.cabeza || B); this.cuatro ||= q[1] - p[1] > Math.abs(q[0] - p[0]) * 1.15 }
    this.sueltos = Object.keys(H).filter((n) => /^m\d|^cola[23]$/.test(n)); this.aletea = !!(H.alaI || f.alas)
    const mallas = []; r.traverse((o) => { if (o.isSkinnedMesh) mallas.push(o) })
    for (const o of mallas) {
      const v = o.material, fuego = v.name === 'fuego', claro = v.name === 'claro'
      // Mismo material para todos, venga de donde venga el modelo: así parecen del mismo juego.
      const n = fuego ? this.m.matFuego() : claro ? new T.MeshLambertMaterial({ map: v.map, color: v.color, transparent: true, opacity: 0.34, depthWrite: false, side: 0 }) : this.m.piel ? this.m.piel(v, f.figura || !!f.vistas) : new T.MeshToonMaterial({ map: v.map, color: v.color, gradientMap: this.m.tex.tonos, side: v.side, alphaTest: v.alphaTest })
      if (v.map) { v.map.anisotropy = 4 }
      if (!this.m.piel && !fuego && !claro) n.color.multiplyScalar(0.84) // al sol, la luz suma más de 1 y blanqueaba los colores
      // Figuras en móvil: el contorno de los demás. Su transparencia dice a qué distancia está el borde: lo de fuera, hasta donde llega el recorte, va del color de la línea.
      if (f.vistas) { this.proyecta(n, f, o.geometry); o.onBeforeRender = (_, __, cam) => this.angulo(cam) }
      if (f.figura && !f.persona && !this.m.piel && this.m.q.borde) { n.alphaTest = 0.3; n.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat orilla = diffuseColor.a;').replace('#include <opaque_fragment>', 'outgoingLight = mix( vec3( 0.012, 0.007, 0.03 ), outgoingLight, smoothstep( 0.46, 0.56, orilla ) );\n#include <opaque_fragment>') } }
      o.material = n; o.frustumCulled = false; o.castShadow = !fuego && !claro; o.receiveShadow = !!this.m.piel && !fuego && !claro && !f.figura; if (f.figura && this.m.piel) n.color.multiplyScalar(0.72); if (claro) { o.renderOrder = 1; continue }
      if (!fuego) this.mats.push(n)
      if (!fuego && this.m.q.borde && !this.m.piel && !f.figura && !f.vistas && !f.sinBorde) { const b = new T.SkinnedMesh(o.geometry, this.m.matBorde); b.bind(o.skeleton, o.bindMatrix); b.frustumCulled = false; b.position.copy(o.position); b.quaternion.copy(o.quaternion); b.scale.copy(o.scale); o.parent.add(b) }
    }
    this.dibujo = r; r.rotation.order = 'YXZ'; if (f.figura) this.caras = [r.getObjectByName('cuerpo'), r.getObjectByName('espalda')]; this.cuerpo.add(r); this.en3d = true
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
  bota(f = 1) { this.fis.vs -= 2.2 * f }
  // Dónde va la espera en este momento. «fuerza» la apaga poco a poco al caer.
  respira(dt, vivo) {
    const { T } = this.m, e = this.espera; e.f = (e.f ?? 1) + (vivo - (e.f ?? 1)) * Math.min(1, dt / 250); e.t = ((e.t ?? this.fase) + (dt / 1000) * vivo) % e.dura; if (this.m.quieto) e.t = 0
    for (const p of e.pistas) { const n = p.t.length - 1, x = (e.t / e.dura) * n, i = Math.min(n - 1, Math.floor(x)), k = x - i, a = p.giro ? 4 : 3, q = [0, 0, 0, 0]; for (let j = 0; j < a; j++) q[j] = p.v[i * a + j] * (1 - k) + p.v[(i + 1) * a + j] * k; if (p.giro) (e.q[p.h] ||= new T.Quaternion()).set((q[0] *= e.f), (q[1] *= e.f), (q[2] *= e.f), q[3]).normalize(); else this.huesos[p.h]?.position.set(q[0], q[1], q[2]) }
  }
  cuadro(dt, t) {
    this.fisica(dt)
    const g = GESTOS[this.gesto] || GESTOS.quieto, s = t / 1000 + this.fase, vivo = this.gesto === 'caido' ? 0 : 1, vive = s / Math.sqrt(this.masa) // los grandes respiran más lento
    const r = Math.sin(vive * 2.3), l = Math.sin(vive * 1.05), c = this.corre * Math.sin(t * 0.024), q4 = this.cuatro, propia = this.espera, alas = this.f.alas, vuela = this.aletea && (this.flota > 0 || this.corre > 0 || this.grupo.position.y > 0.3), bat = this.aletea && !propia ? Math.sin((s * 8.5) / Math.sqrt(this.talla)) * (vuela ? 0.5 : 0.07) * vivo : 0, bat2 = this.aletea && !propia ? Math.sin((s * 8.5) / Math.sqrt(this.talla) - 0.9) * (vuela ? 0.3 : 0.04) * vivo : 0
    if (propia) this.respira(dt, vivo)
    const idle = propia ? { brazoI: [-c, 0, 0], brazoD: [c * (q4 ? 0.8 : 1), 0, 0], musloI: [q4 ? -c : c, 0, 0], musloD: [q4 ? -c * 0.8 : -c, 0, 0] } : { torso: [0.035 * r, 0.05 * l, 0.02 * l], pecho: [0.04 * r, 0.03 * l, 0], cabeza: [-0.05 * r, 0.13 * Math.sin(vive * 0.8) + 0.05 * l, 0.03 * l], brazoI: q4 ? [c, 0, 0] : alas ? [0, 0, bat] : [0.05 * r - c, 0, 0.06 * r], brazoD: q4 ? [c * 0.8, 0, 0] : alas ? [0, 0, -bat] : [0.05 * r + c, 0, -0.06 * r], antebrazoI: alas ? [0, 0, bat2] : [-0.05 * r, 0, 0], antebrazoD: alas ? [0, 0, -bat2] : [-0.05 * r, 0, 0], alaI: [0, 0, bat], alaD: [0, 0, -bat], musloI: [q4 ? -c : c, 0, 0], musloD: [q4 ? -c * 0.8 : -c, 0, 0], cola1: [0.05 * r, 0.16 * Math.sin(vive * 1.6), 0], cola2: [0, 0.18 * Math.sin(vive * 1.6 - 0.7), 0], cola3: [0, 0.2 * Math.sin(vive * 1.6 - 1.4), 0], mandibula: [0.03 + 0.03 * r, 0, 0] }
    // Cada hueso va hacia su gesto como un muelle: arranca, se pasa un poco y se asienta.
    const w = this.rapidez * 1.35, n = Math.max(1, Math.ceil(dt / 14)), h = dt / 1000 / n
    const f2 = this.f.figura // puntas de las figuras y de los entrenadores: ondean también hacia el fondo. Los brazos (brazos, extra: entrenadores.js) no son tela.
    for (const b in this.huesos) {
      const a = (this.actual[b] ||= [0, 0, 0, 0, 0, 0]), o = g[b] || CERO, i = idle[b] || CERO, brazo = this.brazos?.includes(b), x = this.extra?.[b] || CERO, m = brazo ? this.muelles[b]?.map((v) => v * 0.3) : this.muelles[b], pata = q4 && /^(ante)?brazo|^muslo/.test(b), ala = alas && /brazo/.test(b), kx = pata ? 0.55 : ala ? 0.15 : q4 && b === 'torso' ? 0.6 : 1, kz = pata ? 0.2 : 1
      const O = [o[0] * kx, ala ? 0 : o[1], o[2] * kz]
      for (let e = 0; e < 3; e++) { for (let j = 0; j < n; j++) { a[e + 3] += (w * w * (O[e] - a[e]) - 1.3 * w * a[e + 3]) * h; a[e] += a[e + 3] * h } }
      const tela = f2 && !brazo && b[0] === 'm' && b[1] < 'a', y = !propia && b[0] === 'm' && b[1] < 'a' ? 0.05 * Math.sin(vive * 1.9 + b.charCodeAt(1) * 1.7) * vivo * (brazo ? 0.6 : 1) : 0
      this.huesos[b].rotation.set(x[0] + a[0] + i[0] * vivo + (m ? m[0] : 0) + y - (b === 'cabeza' && this.pos[0] === 'r' && this.f.num !== 303 ? (this.m.alzaCara || 0) * vivo : 0), x[1] + a[1] + i[1] * vivo + (m ? m[1] : 0) + (tela ? y * 3 : 0), x[2] + a[2] + i[2] * vivo + (m ? m[2] : 0) + y)
      if (propia?.q[b]) this.huesos[b].quaternion.premultiply(propia.q[b])
    }
    if (this.dibujo) {
      const F = this.fis, e = 1 + F.s + (propia ? 0 : 0.012 * r * vivo); this.dibujo.position.y = (this.cartel ? this.talla * 0.575 : 0) + this.flota * (1 + 0.18 * Math.sin(s * 1.7)) + (vuela ? -bat * 0.12 : 0)
      if (!this.cartel) { const x = this.talla * (1 - F.s * 0.5 - 0.005 * r * vivo); this.dibujo.scale.set(x * (this.caras ? this.gira2d() : 1), this.talla * e, x); this.dibujo.rotation.x = F.x; this.dibujo.rotation.z = (this.tumba || 0) + F.z + (propia ? 0 : this.flota ? 0.04 * l : 0.012 * l) * vivo }
      else this.dibujo.scale.set(this.talla * 1.15 * (1 - F.s * 0.5), this.talla * 1.15 * e, 1)
    }
    if (this.cartel) this.cartel.rotation.y = this.m.camara.rotation.y - this.grupo.rotation.y
    this.contacto.material.opacity = (this.m.q.sombra ? 0.57 : 0.67) * lim(1 - this.grupo.position.y / 2.5, 0, 1) * this.cuerpo.scale.y
    this.contacto.position.y = 0.015 - this.grupo.position.y
    for (const x of this.mats) { x.emissive.copy(this.tinte); x.emissiveIntensity = this.brillo * (this.m.destelloPiel || 1) }
    if (this.cartel) this.cartel.material.color.setScalar(1 + this.brillo * 3)
    // Quemado, envenenado, paralizado…: de vez en cuando le salta una chispa de su color.
    if (this.sufre && (this.reloj3 = (this.reloj3 || 0) + dt) > 420) { this.reloj3 = 0; const { T } = this.m; this.m.chispas.una(this.sufre, this.centro(al(0.3, 0.8)).add(new T.Vector3(al(-0.4, 0.4), 0, al(-0.4, 0.4))), new T.Vector3(0, 0.7, 0), { ms: 700, tam: 0.2 }) }
  }
}

// ---- El mundo: lo que usa el director ----
export class Mundo {
  constructor({ T, lienzo, reloj, calidad, fichas, modelo, persona, imagen, puestos, oscuro, quieto }) {
    Object.assign(this, { T, reloj, fichas, modelo, persona, pideImagen: imagen, puestos, oscuro, quieto, actores: {}, q: CALIDADES[calidad], calidad, adornos: [], ondas: [] })
    this.pinta = new T.WebGLRenderer({ canvas: lienzo, antialias: calidad !== 'baja', powerPreference: 'high-performance' }); this.pinta.debug.checkShaderErrors = !!globalThis.PRUEBA3D // preguntarlo obliga a esperar a la gráfica
    this.pinta.shadowMap.enabled = !!this.q.sombra; this.pinta.shadowMap.type = T.PCFShadowMap
    this.escena = new T.Scene(); this.camara = new T.PerspectiveCamera(40, 1, 0.1, 260)
    const tonos = new T.DataTexture(new Uint8Array([123, 194, 248, 255]), 4, 1, T.RedFormat); tonos.minFilter = tonos.magFilter = T.LinearFilter; tonos.needsUpdate = true
    this.tex = { tonos, sombra: this.lienzo(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, '#000'); r.addColorStop(0.31, '#090925cf'); r.addColorStop(0.66, '#120f2844'); r.addColorStop(1, '#0000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64) }) }
    this.geo = { plano: new T.PlaneGeometry(1, 1), aro: new T.RingGeometry(0.93, 1, 48), bola: new T.SphereGeometry(0.16, 14, 10) }
    this.matBorde = new T.MeshBasicMaterial({ color: oscuro ? '#120a24' : '#1d1530', side: T.BackSide })
    this.matBorde.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * .011;') }
    this.tiempo = { value: 0 }; this.emocion = { value: 0 }
    this.chispas = new Chispas(this); this.efectos = new Efectos(this); this.firmas = new Firmas(this); this.eje = new T.Vector3(0, 1, 0); this.temblor = 0; this.polvo = 'Polvo' /* lo que levantan los pies: la vista lo cambia si el suelo es otro, por ejemplo 'Agua' */; this.ojo = new T.Vector3(0, 3, 9); this.blanco = new T.Vector3()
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
  mide(w, h) { this.w = w; this.h = h; this.pinta.setPixelRatio(Math.min(devicePixelRatio || 1, this.q.px, Math.max(1, Math.sqrt((this.topePx || 1e9) / (w * h))))); this.pinta.setSize(w, h, false); this.camara.aspect = w / h; this.encuadra?.(w, h); if (this.sube) this.camara.setViewOffset(w, h, 0, h * this.sube, w, h); this.camara.updateProjectionMatrix(); this.alMedir?.(w, h) }
  actor(pos) { return this.actores[pos] }

  // ---- Un cuadro ----
  cuadro(dtReal) {
    const dt = this.reloj.avanza(dtReal); this.tiempo.value = this.reloj.ahora / 1000
    this.emocion.value *= Math.exp(-dt / 900)
    for (const p in this.actores) this.actores[p]?.cuadro(dt, this.reloj.ahora)
    this.chispas.cuadro(dt); this.efectos.cuadro(dt)
    for (let i = this.ondas.length - 1; i >= 0; i--) { const o = this.ondas[i]; o.t += dt; const k = o.t / o.ms; if (k >= 1) { this.escena.remove(o.m); o.m.material.dispose(); this.ondas.splice(i, 1); continue } o.m.scale.setScalar(o.r * (0.15 + 0.85 * sale2(k))); o.m.material.opacity = (1 - k) * 0.9 }
    this.adornos.forEach((f) => f(dt, this.reloj.ahora / 1000))
    this.mueveCamara(dt, this.reloj.ahora / 1000)
    this.camara.position.copy(this.ojo)
    if (this.temblor > 0.002 && !this.quieto) { const e = this.temblor; this.camara.position.x += al(-e, e); this.camara.position.y += al(-e, e); this.temblor *= Math.exp(-dt / 110) }
    this.camara.lookAt(this.blanco)
    this.antesDePintar?.()
    if (this.dibuja) this.dibuja(); else this.pinta.render(this.escena, this.camara)
  }
  // Lleva la cámara hacia un sitio sin saltos. rapidez alta = más pegada.
  lleva(dt, ojo, blanco, rapidez) { const k = 1 - Math.exp((-dt / 1000) * rapidez); this.ojo.lerp(ojo, k); this.blanco.lerp(blanco, k) }

  onda(p, color, r = 1.6, ms = 420, tumbada = false) {
    if (this.ondaSuave && !tumbada) return
    const { T } = this, m = new T.Mesh(this.geo.aro, new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: T.DoubleSide }))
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
    this.plano('entra', a)
    const bola = new T.Mesh(this.geo.bola, new T.MeshToonMaterial({ map: this.tex.bola ||= this.lienzo(64, 32, (g) => { g.fillStyle = '#e8383d'; g.fillRect(0, 0, 64, 16); g.fillStyle = '#f6f6f6'; g.fillRect(0, 16, 64, 16); g.fillStyle = '#1d1530'; g.fillRect(0, 14, 64, 4); g.beginPath(); g.arc(16, 16, 5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 3, 0, 7); g.fill() }), gradientMap: this.tex.tonos }))
    this.entrenadores?.manda(pos[0]); const de = this.entrenadores?.mano(pos[0]) || a.casa.clone().multiplyScalar(1.9).add(new T.Vector3(0, 1.2, 0)), fin = a.casa.clone().add(new T.Vector3(0, 0.9, 0)); this.escena.add(bola)
    await reloj.anima(460, (k) => { bola.position.lerpVectors(de, fin, k); bola.position.y += Math.sin(k * Math.PI) * 1.5; bola.rotation.set(k * 14, 0, k * 5) })
    this.escena.remove(bola); bola.material.dispose()
    if (!reloj.salta) { this.chispas.rocia('Luz', fin, { n: 18, fuerza: 1.2, tam: 0.3 }); this.onda(fin, '#ffffff', 1.7); this.onda(a.casa, '#bdf04f', 2, 600, true) }
    a.tinte.set('#cfe8ff')
    await reloj.anima(420, (k) => { const s = k < 0.7 ? sale2(k / 0.7) * 1.08 : 1.08 - 0.08 * suave((k - 0.7) / 0.3); a.cuerpo.scale.setScalar(Math.max(0.001, s)); a.brillo = 1.3 * (1 - k) })
    a.brillo = 0; a.bota(a.masa); if (!reloj.salta) this.chispas.rocia(this.polvo, a.casa, { n: 7, tam: 0.5 })
    await reloj.espera(160)
  }
  async retira(pos) {
    const a = this.actores[pos]; if (!a) return
    this.plano('retira', a); a.tinte.set('#ff5050')
    await this.reloj.anima(520, (k) => { a.brillo = Math.min(1.4, k * 3); a.cuerpo.scale.setScalar(Math.max(0.001, 1 - entra2(k))); a.cuerpo.position.y = k * 0.5 })
    if (!this.reloj.salta) this.chispas.rocia('Rojo', a.centro(), { n: 10 })
    this.quita(pos); this.plano('general')
  }
  async ataca(pos, objetivos, { tipo, contacto, falla = [], seco, id, clase }, golpe) {
    const { T, reloj, efectos: E, chispas: C } = this, a = this.actores[pos], todos = [...objetivos, ...falla].map((p) => this.actores[p]).filter(Boolean), o = this.actores[objetivos[0]] || todos[0]
    if (!a || !o) return golpe()
    const e = estilo(id, tipo, clase || (contacto ? 'físico' : 'especial')), cerca = CONTACTO.has(e), [g0, g1] = POSES[e], punto = (x) => x.centro(0.55), ve = () => !reloj.salta
    const golpeado = (this.golpeado = { marca: cerca || MARCA[e] ? MARCA[e] || 'choque' : '', cerca, t: reloj.ahora, a, e })
    this.plano('prepara', a, o, e); a.haz(g0, 11)
    const gira0 = a.grupo.rotation.y, d = o.grupo.position.clone().sub(a.grupo.position), giro = Math.atan2(d.x, d.z); let vuelta = giro - gira0; vuelta = Math.atan2(Math.sin(vuelta), Math.cos(vuelta))
    // Coge impulso y se rodea del color del movimiento.
    const pre = cerca ? 400 : 560; let ult = 0
    if (ve() && ['proyectil', 'rayo'].includes(e)) E.orbe(tipo, pre + 40, e === 'rayo' ? 0.7 : 0.95, (k) => [e === 'rayo' ? a.boca() : a.manos(), 0.2 + 0.8 * k])
    await reloj.anima(pre, (k) => {
      a.grupo.rotation.y = gira0 + vuelta * suave(k); a.cuerpo.position.z = -0.24 * suave(k); if (cerca) { a.cuerpo.rotation.x = -0.12 * suave(k); const s = Math.sin(k * Math.PI) * 0.05; a.cuerpo.scale.set(1 + s, 1 - s, 1 + s) /* se encoge un poco para coger impulso */ } a.cuerpo.position.y = e === 'mente' || e === 'estallido' ? 0.25 * suave(k) : 0
      if (k - ult > (cerca ? 0.17 : 0.1) && ve()) { ult = k; const an = al(0, 6.3), c = a.centro(0.5), p = c.clone().add(new T.Vector3(Math.cos(an) * 1.1, al(-0.4, 0.7), Math.sin(an) * 1.1)); C.una(tipo, p, c.sub(p).multiplyScalar(2.3), { ms: 400, tam: 0.24 }) }
    })
    const esquiva = (x) => this.esquiva(x), da = (x) => seco ? null : this.recibe(x, tipo, cerca), dan = () => [...objetivos.map((p) => this.actores[p]).filter(Boolean).map(da), ...falla.map((p) => this.actores[p]).filter(Boolean).map(esquiva)]
    if (cerca) {
      const [alto, ms, inclina] = VIAJE[e], de = a.grupo.position.clone(), n = d.clone().normalize(), hueco = Math.min(0.42 * a.talla, 1.1) + Math.min(0.42 * o.talla, 1.1) + (a.f.largo || a.cuatro ? 0.25 * Math.min(a.fondo || 0, 2.6) : 0), hasta = o.grupo.position.clone().addScaledVector(n.clone().applyAxisAngle(this.eje, (this.flanco || 0) * (o.casa.x < 0 ? 1 : -1) * Math.sign(n.z || 1) * (e === 'salto' ? 0 : -1)) /* de costado, donde la vista lo pida: así no tapa a quien golpea */, -hueco * (e === 'salto' ? 0.7 : 1)); let l = 0, fuera = false
      const encara = Math.atan2(o.grupo.position.x - hasta.x, o.grupo.position.z - hasta.z), tuerce = this.flanco && e !== 'salto' ? Math.atan2(Math.sin(encara - giro), Math.cos(encara - giro)) : 0
      this.plano('viaje', a, o, e); if (ve()) { C.rocia(this.polvo, de, { n: 7, tam: 0.55 }); if (e === 'embestida' && tipo !== 'Normal') this.firmas.estela(tipo, a, de.clone().setY(a.centro(0.5).y), ms) }
      a.corre = alto < 0.5 && e !== 'giro' ? 0.85 : 0
      await reloj.anima(ms, (k) => {
        const x = e === 'salto' ? suave(k) : entra2(k); a.grupo.position.lerpVectors(de, hasta, x); a.grupo.position.y = Math.sin((e === 'salto' ? k ** 0.8 : x) * Math.PI) * alto; a.cuerpo.position.z = -0.24 * (1 - k); a.cuerpo.rotation.x = -0.12 * (1 - k) * (1 - k) + inclina * suave(k); a.grupo.rotation.y = giro + tuerce * suave(Math.max(0, (k - 0.45) / 0.55))
        if (e === 'giro') a.cuerpo.rotation.y = x * 18.85; else if (e === 'cola') a.cuerpo.rotation.y = Math.max(0, (k - 0.5) * 2) ** 2 * 3
        if (!fuera && k > 0.62) { fuera = true; a.corre = 0; a.haz(g1, 24) }
        if (k - l > 0.09 && ve()) { l = k; C.una(tipo, (k > 0.5 && !a.cuatro ? a.manos() : a.centro(0.45)), new T.Vector3(al(-0.4, 0.4), al(0, 0.6), al(-0.4, 0.4)), { ms: 440, tam: 0.34, giro: 3 }); if (alto < 0.5) C.una(this.polvo, a.grupo.position.clone().setY(0.12), new T.Vector3(al(-0.3, 0.3), 0.3, al(-0.3, 0.3)), { ms: 500, tam: 0.4, crece: 1.2, alfa: 0.4 }) }
      })
      a.corre = 0; this.golpeado.t = reloj.ahora
      this.plano('impacto', o, a, e); golpe(); if (e === 'salto') { a.bota(1.4); if (ve()) this.onda(o.grupo.position, '#ffffff', 3, 520, true) }
      const dano = Promise.all(dan())
      if (VARIOS.has(id) && ve()) for (let i = 1; i < 6; i++) this.firmas.luego(i * 75, () => { a.haz(i % 2 ? g0 : g1, 34); E.marca('puno', o.centro(al(0.3, 0.75)).add(new T.Vector3(al(-0.6, 0.6), 0, al(-0.3, 0.3))), E.color(tipo), 0.7); this.temblor = Math.max(this.temblor, 0.08) })
      await reloj.anima(VARIOS.has(id) ? 460 : 230, (k) => { a.cuerpo.position.z = 0.26 * Math.sin(Math.min(1, k * 1.5) * Math.PI * 0.62); a.cuerpo.rotation.x = inclina + 0.14 * Math.sin(k * Math.PI); if (e === 'cola') a.cuerpo.rotation.y = 3 + 3.28 * suave(k) }) // el golpe se queda un instante pegado
      a.haz('quieto', 8); if (e === 'cola' || e === 'giro') a.cuerpo.rotation.y = 0
      await reloj.anima(440, (k) => { const x = suave(k); a.grupo.position.lerpVectors(hasta, de, x); a.grupo.position.y = Math.sin(k * Math.PI) * 0.6; a.cuerpo.rotation.x = inclina * (1 - k); a.grupo.rotation.y = gira0 + (vuelta + tuerce) * (1 - x) })
      a.grupo.position.copy(de); a.bota(0.5)
      await dano
    } else {
      a.haz(g1, 17); this.plano('lanza', a, o, e)
      const llega = ve() ? this.lanza(e, tipo, a, todos, punto, id) : 1
      await reloj.anima(llega, (k) => { a.cuerpo.position.z = -0.24 + 0.42 * suave(Math.min(1, k * 1.6)); a.cuerpo.position.y *= 0.9; if (e === 'tajo' || e === 'latigo') a.cuerpo.rotation.y = -0.35 * Math.sin(k * Math.PI) })
      this.golpeado.t = reloj.ahora; this.plano('impacto', o, a, e); golpe()
      await Promise.all([...dan(), reloj.anima(440, (k) => { a.grupo.rotation.y = gira0 + vuelta * (1 - suave(k)); a.cuerpo.position.z = 0.18 * (1 - k); if (k > 0.45 && a.gesto === g1) a.haz('quieto', 7) })])
      a.haz('quieto', 7)
    }
    a.grupo.rotation.y = gira0; a.cuerpo.position.set(0, 0, 0); a.cuerpo.rotation.set(0, 0, 0); a.cuerpo.scale.setScalar(1)
    golpeado.a = null; this.plano('general')
  }
  // Lo que sale del atacante a distancia, según el estilo. Devuelve cuándo llega (ms).
  lanza(e, tipo, a, todos, punto, id) {
    const { T, reloj, efectos: E, chispas: C } = this, q = this.q.partes, V = (x, y, z) => new T.Vector3(x, y, z), luego = (ms, fn) => reloj.espera(Math.max(1, ms)).then(() => reloj.salta || fn()), veces = (n, cada, fn) => { for (let i = 0; i < Math.max(3, n * q); i++) luego(i * cada / Math.min(1, q + 0.2), () => fn(i)) }
    const grande = lim(a.talla / 2, 0.75, 1.5), va = (x, ini, ms, op, abre = 0.35) => { const f = punto(x).add(V(al(-abre, abre), al(-abre, abre), al(-abre, abre))); C.una(op.tipo || tipo, ini, f.sub(ini).divideScalar(ms / 1000), { ms, ...op }) }
    const camino = { Eléctrico: 'zigzag', Psíquico: 'espiral', Dragón: 'espiral', Hada: 'espiral' }[tipo] || 'recta'
    const F = this.firmas, propio = F.lanza(id, tipo, a, todos, punto, grande); if (propio) return propio
    switch (e) {
      case 'rayo': {
        const b = a.boca(); for (const x of todos) { const f = punto(x); if (camino !== 'zigzag') E.cinta(tipo, b, f, { ms: 860, ancho: 0.42 * grande, sale: 0.26 }); else for (let i = 0; i < 3; i++) E.cinta(tipo, b, f, { ms: 760, ancho: i ? 0.09 : 0.17, camino, sale: 0.2, amplio: 0.3 + i * 0.15 }); if (camino === 'espiral') for (const fase of [0, 3.14]) E.cinta(tipo, b, f, { ms: 860, ancho: 0.13, camino, fase, vueltas: 4, amplio: 0.45, sale: 0.26 }) }
        E.orbe(tipo, 800, 1.1 * grande, () => [a.boca(), 1]); veces(8, 50, () => todos.forEach((x) => va(x, a.boca(), 330, { tam: 0.22, giro: 4 }, 0.5))); this.temblor = Math.max(this.temblor, 0.03); return 400 }
      case 'chorro': for (const x of todos) F.chorro(tipo, a.boca(), punto(x), { ancho: 1.05 * grande }); this.temblor = Math.max(this.temblor, 0.03); return 430
      case 'proyectil': for (const x of todos) { const b = a.manos(), f = punto(x), t = (tipo === 'Normal' ? 0.9 : 1.05) * grande; E.orbe(tipo, 420, t, (k) => { const p = b.clone().lerp(f, k * (0.6 + 0.4 * k)); p.y += Math.sin(k * Math.PI) * 0.45; return [p, 1] }) } return 420
      case 'rafaga': for (const x of todos) veces(9, 42, (i) => va(x, a.manos().add(V(al(-0.4, 0.4), al(-0.2, 0.5), 0)), 300, { tam: al(0.34, 0.5), giro: 7 }, i % 2 ? 0.5 : 0.2)); return 430
      case 'tajo': for (const x of todos) for (const y of [0.25, -0.2]) luego(y < 0 ? 110 : 0, () => E.filo(tipo, a.manos().add(V(0, y, 0)), punto(x).add(V(0, y, 0)), 340)); return 400
      case 'latigo': for (const x of todos) for (const f of [0.9, 0.45]) E.cinta(tipo === 'Normal' ? 'Planta' : tipo, a.manos(), punto(x).add(V(0, f - 0.6, 0)), { ms: 620, ancho: 0.13 * grande, camino: 'arco', sale: 0.55, amplio: f }); return 370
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
          else for (let i = 1; i <= 4; i++) luego(i * 85, () => { if (i % 2 === 0) F.grieta(de.clone().lerp(f, i / 4), { r: i === 4 ? 2.5 : 1.500, ...(tipo === 'Fuego' ? { color: '#ff6a1a' } : {}) }); if (i === 4) this.temblor = Math.max(this.temblor, 0.26); const p = de.clone().lerp(f, i / 4); E.brotan(tipo, p, { n: i === 4 ? 8 : 4, r: i === 4 ? 0.95 : 0.4, alto: i === 4 ? 1.500 * lim(x.talla / 2, 0.8, 1.3) : 0.65, ms: i === 4 ? 900 : 420 }); C.rocia(tipo, p.setY(0.3), { n: 5, tam: 0.24, fuerza: 0.8 }) }) } return 400 }
      case 'viento': for (const x of todos) F.barre(tipo, a, x); return 460
      case 'estallido': { const c = a.centro(0.5); E.orbe(tipo, 420, 3.4 * grande, (k) => [c, 0.15 + k]); this.onda(a.grupo.position, E.color(tipo), 7, 620, true); C.rocia(tipo, c, { n: 26, fuerza: 2.6, tam: 0.4, ms: 620 }); for (const x of todos) if (tipo === 'Eléctrico') for (let i = 0; i < 2; i++) E.cinta(tipo, c, punto(x), { ms: 560, ancho: 0.16, camino: 'zigzag', sale: 0.3 }); this.temblor = 0.1; return 360 }
      case 'sonido': for (const x of todos) for (let i = 0; i < 5; i++) luego(i * 75, () => E.aro(tipo, a.boca(), punto(x), { r0: 0.2, r1: 1.35 * grande, ms: 360 })); return 400
      default: for (const x of todos) { x.tinte.set(E.color(tipo)); for (let i = 0; i < 4; i++) luego(i * 85, () => { const c = punto(x); E.aro(tipo, c, c, { r0: 2.1, r1: 0.1, ms: 330 }) }); reloj.anima(420, (k) => { x.brillo = 0.55 * Math.sin(k * Math.PI); x.cuerpo.position.y = 0.28 * Math.sin(k * Math.PI * 0.5) }).then(() => { x.brillo = 0; reloj.anima(200, (k) => { x.cuerpo.position.y = 0.28 * (1 - k * k) }) }) } return 430
    }
  }
  // Movimientos de apoyo: protegerse, reforzarse, curarse, cambiar el campo o fastidiar a alguien.
  async apoyo(pos, objetivos = [], { tipo, id } = {}) {
    const { T, reloj, efectos: E, chispas: C } = this, a = this.actores[pos]; if (!a) return
    const e = estilo(id, tipo, 'estado'), [g0, g1] = POSES[e], otros = objetivos.filter((p) => p !== pos).map((p) => this.actores[p]).filter(Boolean), V = (x, y, z) => new T.Vector3(x, y, z), rival = otros.find((x) => x.pos[0] !== pos[0])
    this.plano('apoyo', a, otros[0], e); a.haz(g0, 10); await reloj.anima(200, (k) => { a.cuerpo.position.y = -0.05 * k })
    a.haz(g1, 13); const pie = a.grupo.position, col = E.color(tipo)
    if (!reloj.salta && !this.firmas.apoyo(id, tipo, a)) switch (e) {
      case 'escudo': E.escudo(a, tipo); break
      case 'sube': for (let i = 0; i < 3; i++) reloj.espera(1 + i * 110).then(() => reloj.salta || this.onda(V(pie.x, 0, pie.z), col, 1.7, 460, true)); E.cinta(tipo, pie.clone(), a.centro(1.2), { ms: 640, ancho: 0.17, camino: 'ronda', vueltas: 2.4, amplio: 0.75 * Math.max(1, a.talla / 2) }); C.rocia(tipo, a.centro(0.3), { n: 12, fuerza: 0.9, tam: 0.3, ms: 800, radio: 1.6 }); break
      case 'baile': C.rocia(tipo, a.centro(0.5), { n: 16, fuerza: 0.8, tam: 0.32, ms: 900, radio: 1.8 }); for (const fase of [0, 3.14]) E.cinta(tipo, pie.clone(), a.centro(1.1), { ms: 760, ancho: 0.15, camino: 'ronda', vueltas: 2, amplio: 0.9, fase }); break
      case 'cura': C.rocia('Cura', a.centro(0.2), { n: 16, radio: 1.8, tam: 0.26, ms: 950 }); this.onda(pie, '#5fd86a', 2.2, 700, true); for (const x of otros) C.rocia('Cura', x.centro(0.2), { n: 12, radio: 1.8, tam: 0.26, ms: 950 }); break
      case 'campo': this.onda(pie, col, 9, 900, true); this.onda(pie, '#ffffff', 6, 700, true); C.rocia(tipo, a.centro(0.6), { n: 18, fuerza: 1.6, tam: 0.34, ms: 900, radio: 2 }); this.emocion.value = Math.max(this.emocion.value, 0.7); break
      case 'polvo': for (const x of otros.length ? otros : [a]) for (let i = 0; i < Math.max(5, 16 * this.q.partes); i++) reloj.espera(1 + i * 18).then(() => { if (reloj.salta) return; const b = a.manos(), f = x.centro(al(0.4, 1)).add(V(al(-0.6, 0.6), 0, al(-0.6, 0.6))); C.una(tipo, b, f.sub(b).divideScalar(0.6), { ms: 640, tam: al(0.2, 0.4), giro: 2, crece: 0.4 }) }); break
      default: C.rocia(tipo, a.centro(0.6), { n: 7, radio: 1.2, tam: 0.24 }); for (const x of otros) reloj.espera(180).then(() => { if (reloj.salta) return; const c = x.centro(0.6); E.aro(tipo, c, c, { r0: 1.9, r1: 0.2, ms: 380 }); C.rocia(tipo, c, { n: 10, radio: 1.3, tam: 0.26 }) })
    }
    if (rival && this.actores[rival.pos] === rival) reloj.espera(240).then(() => reloj.anima(260, (k) => { rival.cuerpo.position.x = Math.sin(k * 24) * 0.05 * (1 - k) }))
    await reloj.anima(460, (k) => { if (e === 'baile') { a.cuerpo.rotation.y = suave(k) * 6.283; a.cuerpo.position.y = Math.abs(Math.sin(k * 9.4)) * 0.22 } else if (e === 'sube') a.cuerpo.position.y = Math.sin(k * Math.PI) * 0.12 })
    a.cuerpo.position.set(0, 0, 0); a.cuerpo.rotation.set(0, 0, 0); a.haz('quieto', 6); this.plano('general')
  }
  esquiva(x) { return this.reloj.anima(520, (k) => { const s = Math.sin(k * Math.PI); x.cuerpo.position.x = s * 1.05; x.cuerpo.position.y = s * 0.45; x.cuerpo.rotation.z = -s * 0.25 }).then(() => { x.cuerpo.position.set(0, 0, 0); x.cuerpo.rotation.z = 0 }) }
  // Lo que se ve al recibir un golpe. fuerza: 1 es un golpe normal. Si es crítico, la cámara recibe otra vez el plano de impacto con un quinto dato: plano('impacto', quien, atacante, estilo, true).
  async recibe(x, tipo, contacto, fuerza = 1, critico = false) {
    const { reloj } = this, col = (TIPOS[tipo] || TIPOS.Normal)[0], p = x.centro(0.55), g = this.golpeado && reloj.ahora - this.golpeado.t < 900 ? this.golpeado : null, lejos = (0.6 * fuerza) / Math.sqrt(x.masa)
    if (!reloj.salta) {
      this.chispas.rocia(tipo, p, { n: 14 * fuerza, fuerza: 1.25, tam: 0.34, ms: 700 }); this.chispas.rocia('Luz', p, { n: 5, tam: 0.4, ms: 260 }); this.onda(p, '#ffffff', 1.3, 260); this.onda(p, col, 2, 460); this.onda(x.grupo.position, col, 2.3, 520, true); this.impacto?.(p, col, x, contacto)
      if (g?.marca) this.efectos.marca(g.marca, p, col, lim(x.talla / 2, 0.75, 1.2) * (0.75 + 0.35 * fuerza)); this.efectos.huella(tipo, x, fuerza)
    }
    x.haz('dolor', 22); x.tinte.set('#ffffff'); this.temblor = Math.max(this.temblor, (contacto ? 0.13 : 0.09) * fuerza); this.emocion.value = 1; let polvo = 0
    const suelto = critico && !g?.a // sin un ataque en marcha (golpes repetidos), nadie devolvería la cámara a su sitio: lo hace este al acabar
    if (critico && !reloj.salta) { this.temblor = Math.max(this.temblor, 0.2); this.plano('impacto', x, g?.a || undefined, g?.e || '', true) }
    await reloj.anima(480, (k) => { x.brillo = k < 0.22 ? (this.particula ? 0.24 : 0.42) * (1 - k / 0.22) : 0; const e = k < 0.3 ? sale2(k / 0.3) : 1 - suave((k - 0.3) / 0.7); x.cuerpo.position.z = -lejos * e; x.cuerpo.position.y = fuerza > 0.85 ? Math.sin(Math.min(1, k * 2.4) * Math.PI) * 0.2 * fuerza : 0; x.cuerpo.position.x = Math.sin(k * 38) * 0.05 * (1 - k); x.cuerpo.rotation.x = -0.2 * Math.min(1.2, fuerza) * e /* el golpe lo echa hacia atrás */; if (k > 0.42 && x.gesto === 'dolor') x.haz('quieto', 7); if (contacto && k - polvo > 0.12 && k < 0.45 && !reloj.salta && !x.flota) { polvo = k; this.chispas.una(this.polvo, x.grupo.position.clone().setY(0.12), new this.T.Vector3(al(-0.5, 0.5), 0.4, al(-0.5, 0.5)), { ms: 520, tam: 0.5, crece: 1.1, alfa: 0.5 }) } })
    x.brillo = 0; x.cuerpo.position.set(0, 0, 0); x.cuerpo.rotation.x = 0; if (x.gesto === 'dolor') x.haz('quieto', 6)
    if (suelto && !reloj.salta && (!this.golpeado || !this.golpeado.a)) this.plano('general')
  }
  // Megaevolución: la energía lo envuelve en una esfera…
  async carga(pos, ms = 800) {
    const { T } = this, a = this.actores[pos]; if (!a) return
    this.plano('mega', a); a.haz('agacha', 6); a.tinte.set('#ffffff')
    const e = new T.Mesh(new T.SphereGeometry(1, 32, 20), new T.MeshBasicMaterial({ color: '#ff5ac8', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, map: this.tex.mega ||= this.lienzo(256, 128, (g) => { const r = g.createLinearGradient(0, 0, 256, 128); ['#ff5ac8', '#ffd0f4', '#8a7bff', '#5ad0ff', '#ffe08a', '#ff5ac8'].forEach((c, i) => r.addColorStop(i / 5, c)); g.fillStyle = r; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#fff'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(al(0, 256), 0); g.bezierCurveTo(al(0, 256), 40, al(0, 256), 90, al(0, 256), 128); g.stroke() } }) }))
    this.esfera = e; e.position.copy(a.centro(0.5)); this.escena.add(e); let u = 0
    await this.reloj.anima(ms, (k) => { e.scale.setScalar(a.talla * (1.5 - 0.62 * suave(k))); e.rotation.set(k * 2, k * 7, 0); e.material.opacity = 0.75 * k; a.brillo = 2 * k; if (k - u > 0.05 && !this.reloj.salta) { u = k; const t = al(0, 6.3), c = a.centro(0.5), p = c.clone().add(new T.Vector3(Math.cos(t), al(-0.7, 0.9), Math.sin(t)).multiplyScalar(a.talla * 1.3)); this.chispas.una(k > 0.5 ? 'Hada' : 'Luz', p, c.sub(p).multiplyScalar(2.2), { ms: 420, tam: 0.35 }) } })
  }
  // …que revienta y deja ver la forma nueva, de frente. También sirve para los cambios de forma, sin esfera.
  async transforma(pos, mon) {
    const v = this.actores[pos], e = this.esfera; this.esfera = null
    if (!e && v) { v.tinte.set('#ffffff'); await this.reloj.anima(240, (k) => { v.brillo = 2 * k }) }
    this.quita(pos); const a = this.coloca(pos, mon); a.tinte.set('#ffffff'); a.brillo = 2
    await Promise.race([a.listo, new Promise((ok) => setTimeout(ok, 1500))])
    if (e) { this.escena.remove(e); e.geometry.dispose(); e.material.dispose(); this.plano('mega', a) }
    const p = a.centro(0.55); if (!this.reloj.salta) { this.chispas.rocia('Luz', p, { n: 16, fuerza: 1.6, tam: 0.4 }); if (e) { this.chispas.rocia('Hada', p, { n: 24, fuerza: 1.8, tam: 0.4, ms: 900 }); this.temblor = 0.12; this.emocion.value = 1.5 } this.onda(a.casa, '#ff8ad8', 3.4, 700, true) }
    a.haz('alza', 9); await this.reloj.anima(700, (k) => { a.brillo = 2 * (1 - suave(k)); a.cuerpo.scale.setScalar(0.88 + 0.12 * suave(Math.min(1, k * 1.6))) }); a.brillo = 0; a.haz('quieto', 5)
    await this.reloj.espera(e ? 500 : 100); this.plano('general')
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
    const suelo = (n, geo, color, y, ex) => { const mt = new T.MeshLambertMaterial({ color, flatShading: true }); for (let j = 0; j < n; j++) { const o = new T.Mesh(geo, mt), t = (j / n) * 6.283; o.position.set((a[0] + b[0]) / 2 + Math.cos(t) * 2.7, y, z + Math.sin(t) * 1.15 + s * 0.3); ex?.(o, j); o.castShadow = true; g.add(o) } }
    if ('rocas' in cond) suelo(9, new T.IcosahedronGeometry(0.2, 0), '#9a8468', 0.55, (o, j) => { o.scale.set(0.8, 1.3, 0.8); o.rotation.set(j, j * 2, 0); o.position.y += (j % 3) * 0.16 })
    if ('púas' in cond) suelo(8 + 4 * cond['púas'], new T.ConeGeometry(0.08, 0.2, 4), '#a8b0bc', 0.1, (o, j) => { o.position.x *= 0.8 + (j % 3) * 0.12 })
    if ('toxipúas' in cond) suelo(8 + 4 * cond['toxipúas'], new T.ConeGeometry(0.08, 0.2, 4), '#a050d8', 0.1, (o, j) => { o.position.z += (j % 2) * 0.35 })
    if ('red' in cond) { const w = new T.Mesh(new T.RingGeometry(0.2, 2.6, 8, 5), new T.MeshBasicMaterial({ color: '#f4f8ff', wireframe: true, transparent: true, opacity: 0.55 })); w.rotation.x = -Math.PI / 2; w.position.set((a[0] + b[0]) / 2, 0.04, z); g.add(w) }
    this.escena.add(g)
    if (!this.soplos) { let t = 0; this.soplos = 1; this.adornos.push((dt) => { t += dt; for (const q in this.lados) for (const w of this.lados[q].muros || []) w.material.opacity = 0.03 + 0.17 * lim((this.camara.position.distanceTo(w.position) - 5) / 3, 0, 1); /* de cerca no lavan la imagen */ if (t < 130 / this.q.partes) return; t = 0; for (const q of ['p', 'r']) if (this.lados[q]?.viento) { const d = q === 'p' ? -1 : 1, z0 = this.puestos[q + '0'][1]; this.chispas.una('Volador', new T.Vector3(al(-3.4, 3.4), al(0.2, 2), z0 - d * 2.4), new T.Vector3(0, al(-0.1, 0.2), d * 7), { ms: 650, tam: 0.2 }) } }) }
  }
  async chispa(pos, que) {
    const a = this.actores[pos]; if (!a || this.reloj.salta) return
    if (que === 'cura') this.chispas.rocia('Cura', a.centro(0.3), { n: 9, radio: 1.6, tam: 0.2, ms: 850 })
    else if (que === 'baja') this.chispas.rocia('Baja', a.centro(0.6), { n: 6, radio: 1.8, tam: 0.26, ms: 700 })
    else { a.haz('dolor', 16); a.tinte.set(que === 'susto' ? '#8090ff' : '#ff6060'); await this.reloj.anima(420, (k) => { a.brillo = 0.45 * (1 - k); a.cuerpo.position.x = Math.sin(k * 40) * 0.05 * (1 - k) }); a.brillo = 0; a.haz('quieto', 6) }
  }
  async cae(pos) {
    const a = this.actores[pos]; if (!a) return
    this.plano('cae', a); a.haz('caido', 5); this.emocion.value = 1.4
    // Se le van las fuerzas, cae con su peso y rebota un poco. A cuatro patas o a ras de suelo cae de lado; el que flota, baja primero.
    const plano = !!a.caras, lado = a.cuatro || a.f.largo || !!a.cartel, ms = 780 * Math.sqrt(a.masa), baja = a.flota; let toco = false
    await this.reloj.anima(ms, (k) => {
      const c = lim((k - 0.22) / 0.42, 0, 1), rebote = k > 0.64 ? Math.abs(Math.sin(((k - 0.64) / 0.36) * Math.PI * 1.5)) * (1 - k) * 0.35 : 0, giro = (c * c * 1 - rebote * 0.5) * (lado ? 1.4 : 1.42)
      if (plano) { a.tumba = giro; a.cuerpo.position.y = 0.1 * a.ancho * c } else if (lado) { a.cuerpo.rotation.z = giro; a.cuerpo.position.y = 0.12 * (a.ancho || 1) * c } else a.cuerpo.rotation.x = -giro
      a.flota = baja * (1 - c); a.cuerpo.position.x = k < 0.22 ? Math.sin(k * 60) * 0.05 : 0
      if (k >= 0.64 && !toco) { toco = true; a.haz('dolor', 8); this.temblor = 0.05 * a.masa; if (!this.reloj.salta) this.chispas.rocia(this.polvo, a.casa, { n: 14, tam: 0.8 }) }
    })
    a.tinte.set('#ff5050'); await this.reloj.espera(450)
    await this.reloj.anima(420, (k) => { a.brillo = k * 1.2; a.cuerpo.scale.setScalar(Math.max(0.001, 1 - k)) })
    this.quita(pos); this.plano('general')
  }
  // Clima o campo que empieza en el visor de partidas: { clima, terreno, espacio }.
  async campo(v) { if (typeof v === 'string') v = { terreno: v }; if ('clima' in v) this.clima(v.clima); if ('terreno' in v) this.terreno(v.terreno); if ('espacio' in v) this.espacio(v.espacio) }
  asienta() { this.chispas.limpia(); this.efectos.limpia(); if (this.esfera) { this.escena.remove(this.esfera); this.esfera = null } this.temblor = 0; for (const p in this.actores) { const a = this.actores[p]; if (a) { a.haz('quieto', 20); a.corre = 0; a.flota = a.f.flota || 0; a.brillo = 0; a.cuerpo.position.set(0, 0, 0); a.cuerpo.rotation.set(0, 0, 0); a.cuerpo.scale.setScalar(1); a.grupo.position.copy(a.casa); a.grupo.rotation.y = a.mira } } this.plano('general') }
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
  cierra() { this.vacia(); this.alCerrar?.(); this.escena.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose() }) }); this.pinta.dispose() }
}
