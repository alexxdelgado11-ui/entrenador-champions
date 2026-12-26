// Lo común a las dos vistas 3D: Pokémon, gestos, efectos por tipo y calidad. El escenario y la cámara los pone cada vista (movil.js o pc.js).
export const al = (a, b) => a + Math.random() * (b - a)
export const lim = (v, a, b) => Math.max(a, Math.min(b, v))
export const suave = (k) => k * k * (3 - 2 * k)
const entra2 = (k) => k * k, sale2 = (k) => 1 - (1 - k) * (1 - k)

export const CALIDADES = {
  alta: { px: 2, sombra: 1024, borde: true, partes: 1, adorno: 1 },
  media: { px: 1.5, sombra: 512, borde: true, partes: 0.7, adorno: 0.6 },
  baja: { px: 1, sombra: 0, borde: false, partes: 0.4, adorno: 0.3 },
}

// ---- Gestos ----
// Giros [x, y, z] por hueso en los ejes del modelo (mira a +z). Los mismos para todos: a quien no tiene brazos solo le mueven lo que tiene.
const GESTOS = {
  quieto: {},
  carga: { torso: [-0.12, 0.35, 0], pecho: [-0.08, 0.2, 0], cabeza: [0.1, -0.35, 0], brazoD: [0.8, 0, -0.45], antebrazoD: [-0.9, 0, 0], brazoI: [-0.5, 0, 0.15], cola1: [0.15, 0.3, 0] },
  golpe: { torso: [0.3, -0.4, 0], pecho: [0.12, -0.25, 0], cabeza: [-0.15, 0.4, 0], brazoD: [-1.5, 0, 0.15], antebrazoD: [-0.25, 0, 0], brazoI: [0.6, 0, 0.35], mandibula: [0.3, 0, 0], cola1: [0.1, -0.4, 0], cola2: [0, -0.3, 0] },
  especial: { torso: [0.2, 0, 0], pecho: [0.1, 0, 0], cabeza: [-0.25, 0, 0], brazoD: [-0.9, 0, -0.35], brazoI: [-0.9, 0, 0.35], mandibula: [0.4, 0, 0], cola1: [0.3, 0, 0] },
  dolor: { torso: [-0.3, 0.12, 0.06], pecho: [-0.15, 0, 0], cabeza: [-0.3, 0.15, 0.12], brazoD: [-0.35, 0, -0.5], brazoI: [-0.35, 0, 0.5], cola1: [0.3, 0, 0] },
  caido: { torso: [0.35, 0, 0.1], pecho: [0.3, 0, 0], cabeza: [0.55, 0, 0.1], brazoD: [-0.3, 0, -0.1], brazoI: [-0.3, 0, 0.1] },
}
class Pokemon {
  constructor(m, pos, mon) {
    const { T } = m
    this.m = m; this.pos = pos; this.mon = mon; this.f = m.fichas[mon] || {}
    this.grupo = new T.Group(); this.cuerpo = new T.Group(); this.grupo.add(this.cuerpo)
    this.talla = lim(1.62 * Math.pow((this.f.alto || 1.5) / 1.6, m.escala || 0.55), 0.85, this.f.largo ? 4.2 : 3.3) // uno de 30 cm se ve y uno de 9 m cabe
    this.flota = this.f.flota || 0
    this.gesto = 'quieto'; this.rapidez = 9; this.fase = al(0, 9); this.brillo = 0; this.tinte = new T.Color(1, 1, 1); this.mats = []; this.huesos = {}; this.actual = {}
    const p = m.puestos[pos]; this.casa = new T.Vector3(p[0], 0, p[1]); this.mira = p[2]
    this.grupo.position.copy(this.casa); this.grupo.rotation.y = this.mira
    // Sombra sencilla de contacto: la única que hay en calidad baja.
    this.contacto = new T.Mesh(m.geo.plano, new T.MeshBasicMaterial({ map: m.tex.sombra, transparent: true, depthWrite: false, opacity: 0.5 }))
    this.contacto.rotation.x = -Math.PI / 2; this.contacto.position.y = 0.015; this.contacto.scale.setScalar(this.talla * 1.05); this.grupo.add(this.contacto)
  }
  viste(gltf) {
    const { T } = this.m, r = gltf.scene
    this.quitaDibujo(); r.scale.setScalar(this.talla)
    r.traverse((o) => { if (o.isBone || o.name.startsWith('ec_')) this.huesos[o.name.slice(3)] = o })
    const mallas = []; r.traverse((o) => { if (o.isSkinnedMesh) mallas.push(o) })
    for (const o of mallas) {
      const v = o.material, fuego = v.name === 'fuego'
      // Mismo material para todos, venga de donde venga el modelo: así parecen del mismo juego.
      const n = fuego ? this.m.matFuego() : this.m.piel ? this.m.piel(v) : new T.MeshToonMaterial({ map: v.map, color: v.color, gradientMap: this.m.tex.tonos, side: T.DoubleSide, alphaTest: v.alphaTest })
      if (v.map) { v.map.anisotropy = 4 }
      o.material = n; o.frustumCulled = false; o.castShadow = !fuego; o.receiveShadow = !!this.m.piel && !fuego
      if (!fuego) this.mats.push(n)
      if (!fuego && this.m.q.borde && !this.m.piel) { const b = new T.SkinnedMesh(o.geometry, this.m.matBorde); b.bind(o.skeleton, o.bindMatrix); b.frustumCulled = false; b.position.copy(o.position); b.quaternion.copy(o.quaternion); b.scale.copy(o.scale); o.parent.add(b) }
    }
    this.dibujo = r; this.cuerpo.add(r); this.en3d = true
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
  centro(v = 0.55) { return new this.m.T.Vector3(this.grupo.position.x, this.grupo.position.y + this.talla * v * (this.f.largo ? 0.6 : 1) + this.flota, this.grupo.position.z) }
  cuadro(dt, t) {
    const g = GESTOS[this.gesto], k = 1 - Math.exp((-dt / 1000) * this.rapidez), s = t / 1000 + this.fase
    const vivo = this.gesto === 'caido' ? 0 : 1, r = Math.sin(s * 2.1), l = Math.sin(s * 1.05)
    const idle = { torso: [0.025 * r, 0.03 * l, 0], pecho: [0.03 * r, 0.02 * l, 0], cabeza: [-0.03 * r, 0.09 * l, 0], brazoI: [0.03 * r, 0, 0.045 * r], brazoD: [0.03 * r, 0, -0.045 * r], cola1: [0.04 * r, 0.12 * Math.sin(s * 1.6), 0], cola2: [0, 0.14 * Math.sin(s * 1.6 - 0.7), 0], cola3: [0, 0.16 * Math.sin(s * 1.6 - 1.4), 0], mandibula: [0.03 + 0.03 * r, 0, 0] }
    for (const n in this.huesos) {
      const h = this.huesos[n], a = (this.actual[n] ||= [0, 0, 0]), o = g[n] || [0, 0, 0], i = idle[n]
      for (let e = 0; e < 3; e++) a[e] += (o[e] - a[e]) * k
      h.rotation.set(a[0] + (i ? i[0] * vivo : 0), a[1] + (i ? i[1] * vivo : 0), a[2] + (i ? i[2] * vivo : 0))
    }
    if (this.dibujo) { this.dibujo.position.y = (this.cartel ? this.talla * 0.575 : 0) + this.flota * (1 + 0.18 * Math.sin(s * 1.7)); if (!this.cartel) this.dibujo.scale.set(this.talla, this.talla * (1 + 0.008 * r * vivo), this.talla) }
    if (this.cartel) this.cartel.rotation.y = this.m.camara.rotation.y - this.grupo.rotation.y
    this.contacto.material.opacity = 0.5 * lim(1 - this.grupo.position.y / 2.5, 0, 1) * this.cuerpo.scale.y
    this.contacto.position.y = 0.015 - this.grupo.position.y
    for (const x of this.mats) { x.emissive.copy(this.tinte); x.emissiveIntensity = this.brillo * (this.m.destelloPiel || 1) }
    if (this.cartel) this.cartel.material.color.setScalar(1 + this.brillo * 3)
    // Quemado, envenenado, paralizado…: de vez en cuando le salta una chispa de su color.
    if (this.sufre && (this.reloj3 = (this.reloj3 || 0) + dt) > 420) { this.reloj3 = 0; const { T } = this.m; this.m.chispas.una(this.sufre, this.centro(al(0.3, 0.8)).add(new T.Vector3(al(-0.4, 0.4), 0, al(-0.4, 0.4))), new T.Vector3(0, 0.7, 0), { ms: 700, tam: 0.2 }) }
  }
}

// ---- Efectos por tipo: [borde, cuerpo, núcleo], dibujo y movimiento ----
const TIPOS = {
  Normal: ['#efe3c6', '#ffffff', 'estrella', 'estalla'], Fuego: ['#ff5a10', '#ffd24a', 'llama', 'sube'], Agua: ['#2f86f5', '#d3f1ff', 'gota', 'salpica'], Eléctrico: ['#ffc400', '#fffbd1', 'rayo', 'salta'],
  Planta: ['#3fa53a', '#c6f59a', 'hoja', 'gira'], Hielo: ['#7fdcff', '#ffffff', 'cristal', 'estalla'], Lucha: ['#ff6a3a', '#ffe9c9', 'estrella', 'estalla'], Veneno: ['#a03fd0', '#f0c6ff', 'burbuja', 'sube'],
  Tierra: ['#a8703a', '#f0d29a', 'roca', 'salpica'], Volador: ['#b9d3ff', '#ffffff', 'pluma', 'gira'], Psíquico: ['#f04f96', '#ffd6ea', 'mota', 'gira'], Bicho: ['#9ab81f', '#f2ff9f', 'hoja', 'estalla'],
  Roca: ['#8a7850', '#dfd0a4', 'roca', 'salpica'], Fantasma: ['#6a48c0', '#d9c4ff', 'humo', 'sube'], Dragón: ['#5a50f0', '#cfc8ff', 'llama', 'gira'], Siniestro: ['#5a3468', '#e0a8f0', 'garra', 'estalla'],
  Acero: ['#90a8bc', '#ffffff', 'esquirla', 'estalla'], Hada: ['#ff8acb', '#fff0f8', 'estrella', 'sube'], Luz: ['#a8dcff', '#ffffff', 'mota', 'estalla'], Polvo: ['#c8c2b4', '#f4f1ea', 'humo', 'suelo'], Cura: ['#5fd86a', '#eaffd8', 'mota', 'sube'], Baja: ['#5a7cf0', '#cfdcff', 'baja', 'cae'], Rojo: ['#ff4a4a', '#ffe0e0', 'mota', 'sube'],
}
const FORMAS = {
  llama: 'M12 1c1 5 7 7 7 13.5a7 7 0 0 1-14 0C5 11 7 10 8 7.5c1 1 1.500 2 2 3.200C11 8 11 5 12 1z', gota: 'M12 1.500c3.500 5.500 7 8.700 7 13.200a7 7 0 0 1-14 0C5 10.200 8.500 7 12 1.500z', rayo: 'M14.500.5 4.500 13.200h6L8 23.500 19.500 9.500h-6.700z',
  hoja: 'M2 22C1 10 8 2 22 2c0 13-7 20-17 18z', cristal: 'M12 .5 18 9l-6 14.500L6 9z', roca: 'M5 5l8-3.500 7 5 2 9-6 6.500H7l-5-7z', pluma: 'M3 21C4 9 11 2 22 2c-1 9-6 16-15 16z', estrella: 'M12 0c1 7.500 4.500 11 12 12-7.500 1-11 4.500-12 12-1-7.500-4.500-11-12-12C7.500 11 11 7.500 12 0z',
  garra: 'M4 1c9 5 15 12 16 22C13 18 6 11 4 1z', esquirla: 'M12 0l2.500 12L12 24 9.500 12z', baja: 'M8 2h8v10h5l-9 10-9-10h5z',
}
class Chispas {
  constructor(m) { this.m = m; this.vivas = []; this.libres = []; this.tex = {} }
  textura(tipo) {
    if (this.tex[tipo]) return this.tex[tipo]
    if (this.m.particula) return (this.tex[tipo] = this.m.particula(tipo, TIPOS[tipo] || TIPOS.Normal, FORMAS))
    const [a, b, forma] = TIPOS[tipo] || TIPOS.Normal, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 64
    if (FORMAS[forma]) {
      const p = new Path2D(FORMAS[forma]); g.scale(2.5, 2.5); g.translate(0.8, 0.8); g.fillStyle = a; g.strokeStyle = a; g.lineWidth = 1.6; g.lineJoin = 'round'; g.stroke(p); g.fill(p)
      g.translate(12, forma === 'llama' || forma === 'gota' ? 14 : 12); g.scale(0.58, 0.58); g.translate(-12, -12); g.fillStyle = b; g.fill(p)
    } else if (forma === 'burbuja') { g.fillStyle = b + '88'; g.strokeStyle = a; g.lineWidth = 6; g.beginPath(); g.arc(32, 32, 25, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(23, 22, 6, 0, 7); g.fill() }
    else { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, forma === 'mota' ? '#fff' : b); r.addColorStop(0.35, forma === 'mota' ? b : a + 'aa'); r.addColorStop(1, a + '00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64) }
    const t = new this.m.T.CanvasTexture(c); t.colorSpace = this.m.T.SRGBColorSpace
    return (this.tex[tipo] = t)
  }
  // Una pieza con velocidad (unidades por segundo), peso y vida en ms.
  una(tipo, p, v, { ms = 600, tam = 0.25, peso = 0, giro = 0, crece = 0, brilla = false, alfa = 1 } = {}) {
    const { T } = this.m; if (this.vivas.length > 150 * this.m.q.partes) return
    if (this.m.particula) brilla = !['roca', 'hoja', 'humo', 'pluma'].includes((TIPOS[tipo] || TIPOS.Normal)[2])
    const s = this.libres.pop() || new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false }))
    s.material.map = this.textura(tipo); s.material.blending = brilla ? T.AdditiveBlending : 1; s.material.rotation = al(0, giro ? 6.3 : 0); s.material.opacity = alfa; s.material.color.set('#fff'); if (this.m.particula && brilla) s.material.color.multiplyScalar(1.8); s.material.needsUpdate = true
    s.position.copy(p); s.scale.setScalar(tam); this.m.escena.add(s)
    this.vivas.push({ s, v: v.clone(), t: 0, ms, tam, peso, giro, crece, alfa })
  }
  // Reparto alrededor de un punto según el tipo.
  rocia(tipo, c, { n = 14, radio = 1, fuerza = 1, tam = 0.26, ms = 620 } = {}) {
    const { T } = this.m, [, , forma, modo] = TIPOS[tipo] || TIPOS.Normal; n = Math.max(3, Math.round(n * this.m.q.partes))
    for (let i = 0; i < n; i++) {
      const a = al(0, 6.283), h = al(-0.5, 0.9), d = new T.Vector3(Math.cos(a), h, Math.sin(a)), p = c.clone().addScaledVector(d, radio * al(0, 0.35)), f = fuerza * al(0.6, 1.3)
      const o = { ms: ms * al(0.7, 1.2), tam: tam * al(0.7, 1.4), brilla: ['mota', 'llama', 'rayo'].includes(forma) && this.m.oscuro }
      if (modo === 'sube') this.una(tipo, p, d.multiplyScalar(f * 0.8).add(new T.Vector3(0, 1.6 * f, 0)), { ...o, crece: -0.5 })
      else if (modo === 'salpica') this.una(tipo, p, d.multiplyScalar(f * 2.4).add(new T.Vector3(0, 2.4 * f, 0)), { ...o, peso: 9, giro: forma === 'roca' ? 5 : 0 })
      else if (modo === 'gira') this.una(tipo, p, new T.Vector3(-d.z, 0.5 + h, d.x).multiplyScalar(2.2 * f), { ...o, giro: 6 })
      else if (modo === 'cae') this.una(tipo, p.add(new T.Vector3(0, 0.8, 0)), new T.Vector3(0, -1.4, 0), o)
      else if (modo === 'suelo') this.una(tipo, new T.Vector3(p.x, 0.15, p.z), new T.Vector3(d.x * 1.6 * f, 0.4, d.z * 1.6 * f), { ...o, crece: 1.4, alfa: 0.6 })
      else this.una(tipo, p, d.multiplyScalar(3 * f), { ...o, giro: modo === 'salta' ? 0 : 3, crece: -0.4 })
    }
  }
  cuadro(dt) {
    const d = dt / 1000
    for (let i = this.vivas.length - 1; i >= 0; i--) {
      const x = this.vivas[i]; x.t += dt; const k = x.t / x.ms
      if (k >= 1) { this.m.escena.remove(x.s); this.libres.push(x.s); this.vivas.splice(i, 1); continue }
      x.v.y -= x.peso * d; x.s.position.addScaledVector(x.v, d); if (x.peso && x.s.position.y < 0.06) { x.s.position.y = 0.06; x.v.set(x.v.x * 0.5, -x.v.y * 0.3, x.v.z * 0.5) }
      x.s.material.rotation += x.giro * d; x.s.scale.setScalar(x.tam * (1 + x.crece * k)); x.s.material.opacity = x.alfa * (k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4)
    }
  }
  limpia() { this.vivas.forEach((x) => { this.m.escena.remove(x.s); this.libres.push(x.s) }); this.vivas = [] }
}

// ---- El mundo: lo que usa el director ----
export class Mundo {
  constructor({ T, lienzo, reloj, calidad, fichas, modelo, imagen, puestos, oscuro, quieto }) {
    Object.assign(this, { T, reloj, fichas, modelo, pideImagen: imagen, puestos, oscuro, quieto, actores: {}, q: CALIDADES[calidad], calidad, adornos: [], ondas: [] })
    this.pinta = new T.WebGLRenderer({ canvas: lienzo, antialias: calidad !== 'baja', powerPreference: 'high-performance' })
    this.pinta.shadowMap.enabled = !!this.q.sombra; this.pinta.shadowMap.type = T.PCFShadowMap
    this.escena = new T.Scene(); this.camara = new T.PerspectiveCamera(40, 1, 0.1, 260)
    const tonos = new T.DataTexture(new Uint8Array([140, 205, 255, 255]), 4, 1, T.RedFormat); tonos.minFilter = tonos.magFilter = T.LinearFilter; tonos.needsUpdate = true
    this.tex = { tonos, sombra: this.lienzo(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, '#000'); r.addColorStop(0.55, '#000a'); r.addColorStop(1, '#0000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64) }) }
    this.geo = { plano: new T.PlaneGeometry(1, 1), aro: new T.RingGeometry(0.93, 1, 48), bola: new T.SphereGeometry(0.16, 14, 10) }
    this.matBorde = new T.MeshBasicMaterial({ color: oscuro ? '#120a24' : '#1d1530', side: T.BackSide })
    this.matBorde.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * .011;') }
    this.tiempo = { value: 0 }; this.emocion = { value: 0 }
    this.chispas = new Chispas(this); this.temblor = 0; this.ojo = new T.Vector3(0, 3, 9); this.blanco = new T.Vector3()
    this.sol = new T.DirectionalLight('#fff', 2.5); this.cielo = new T.HemisphereLight('#fff', '#889', 1.7); this.escena.add(this.sol, this.sol.target, this.cielo)
    if (this.q.sombra) { const s = this.sol; s.castShadow = true; s.shadow.mapSize.set(this.q.sombra, this.q.sombra); Object.assign(s.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 }); s.shadow.bias = -0.002; s.shadow.normalBias = 0.03 }
  }
  lienzo(w, h, fn, repite) { const { T } = this, c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (repite) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repite, repite) } return t }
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
    this.chispas.cuadro(dt)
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
    const de = a.casa.clone().multiplyScalar(1.9).add(new T.Vector3(0, 1.2, 0)), fin = a.casa.clone().add(new T.Vector3(0, 0.9, 0)); this.escena.add(bola)
    await reloj.anima(420, (k) => { bola.position.lerpVectors(de, fin, k); bola.position.y += Math.sin(k * Math.PI) * 1.5; bola.rotation.set(k * 14, 0, k * 5) })
    this.escena.remove(bola); bola.material.dispose()
    if (!reloj.salta) { this.chispas.rocia('Luz', fin, { n: 18, fuerza: 1.2, tam: 0.3 }); this.onda(fin, '#ffffff', 1.7); this.onda(a.casa, '#bdf04f', 2, 600, true) }
    a.tinte.set('#cfe8ff')
    await reloj.anima(420, (k) => { const s = k < 0.7 ? sale2(k / 0.7) * 1.08 : 1.08 - 0.08 * suave((k - 0.7) / 0.3); a.cuerpo.scale.setScalar(Math.max(0.001, s)); a.brillo = 1.3 * (1 - k) })
    a.brillo = 0; if (!reloj.salta) this.chispas.rocia('Polvo', a.casa, { n: 7, tam: 0.5 })
    await reloj.espera(160)
  }
  async retira(pos) {
    const a = this.actores[pos]; if (!a) return
    this.plano('retira', a); a.tinte.set('#ff5050')
    await this.reloj.anima(520, (k) => { a.brillo = Math.min(1.4, k * 3); a.cuerpo.scale.setScalar(Math.max(0.001, 1 - entra2(k))); a.cuerpo.position.y = k * 0.5 })
    if (!this.reloj.salta) this.chispas.rocia('Rojo', a.centro(), { n: 10 })
    this.quita(pos); this.plano('general')
  }
  async ataca(pos, objetivos, { tipo, contacto, falla = [], seco }, golpe) {
    const { T, reloj } = this, a = this.actores[pos], todos = [...objetivos, ...falla].map((p) => this.actores[p]).filter(Boolean), o = this.actores[objetivos[0]] || todos[0]
    if (!a || !o) return golpe()
    const col = (TIPOS[tipo] || TIPOS.Normal)[0], punto = (x) => x.centro(0.6)
    this.plano('prepara', a, o); a.haz('carga', 11)
    const gira0 = a.grupo.rotation.y, d = o.grupo.position.clone().sub(a.grupo.position), giro = Math.atan2(d.x, d.z); let vuelta = giro - gira0; vuelta = Math.atan2(Math.sin(vuelta), Math.cos(vuelta))
    // Coge impulso y se rodea del color del movimiento.
    let ult = 0
    await reloj.anima(contacto ? 430 : 620, (k) => {
      a.grupo.rotation.y = gira0 + vuelta * suave(k); a.cuerpo.position.z = -0.22 * suave(k); a.cuerpo.scale.y = 1 - 0.07 * suave(k)
      if (k - ult > 0.12 && !reloj.salta) { ult = k; const an = al(0, 6.3), c = a.centro(0.5), p = c.clone().add(new T.Vector3(Math.cos(an) * 1.1, al(-0.4, 0.7), Math.sin(an) * 1.1)); this.chispas.una(tipo, p, c.sub(p).multiplyScalar(2.3), { ms: 400, tam: 0.24, brilla: this.oscuro }) }
    })
    const esquiva = (x) => this.esquiva(x), da = (x) => seco ? null : this.recibe(x, tipo, contacto)
    if (contacto) {
      const de = a.grupo.position.clone(), n = d.clone().normalize(), hasta = o.grupo.position.clone().addScaledVector(n, -(0.42 * a.talla + 0.42 * o.talla) * (a.f.largo ? 1.15 : 1))
      this.plano('viaje', a, o); if (!reloj.salta) this.chispas.rocia('Polvo', de, { n: 6, tam: 0.5 })
      let l = 0
      await reloj.anima(380, (k) => { const e = entra2(k); a.grupo.position.lerpVectors(de, hasta, e); a.grupo.position.y = Math.sin(e * Math.PI) * 0.55; a.cuerpo.position.z = -0.22 * (1 - k); a.cuerpo.scale.y = 0.93 + 0.07 * k; a.cuerpo.rotation.x = 0.22 * k; if (k > 0.55) a.haz('golpe', 26); if (k - l > 0.1 && !reloj.salta) { l = k; this.chispas.una(tipo, a.centro(0.5), new T.Vector3(al(-0.4, 0.4), al(0, 0.6), al(-0.4, 0.4)), { ms: 420, tam: 0.3, giro: 3, brilla: this.oscuro }) } })
      this.plano('impacto', o, a); golpe()
      const dano = Promise.all([...objetivos.map((p) => this.actores[p]).filter(Boolean).map(da), ...falla.map((p) => esquiva(this.actores[p]))])
      await reloj.espera(230) // el golpe se queda un instante pegado
      a.haz('quieto', 7)
      await reloj.anima(430, (k) => { const e = suave(k); a.grupo.position.lerpVectors(hasta, de, e); a.grupo.position.y = Math.sin(k * Math.PI) * 0.5; a.cuerpo.rotation.x = 0.22 * (1 - k); a.grupo.rotation.y = gira0 + vuelta * (1 - e) })
      await dano
    } else {
      a.haz('especial', 16); this.plano('lanza', a, o)
      const boca = a.centro(0.75), cae = ['Roca', 'Hielo'].includes(tipo) && !this.soloRecto
      if (!reloj.salta) for (const x of todos) for (let i = 0, n = Math.max(5, 14 * this.q.partes); i < n; i++) {
        const fin = punto(x).add(new T.Vector3(al(-0.5, 0.5), al(-0.5, 0.4), al(-0.5, 0.5))), ini = cae ? fin.clone().add(new T.Vector3(al(-0.5, 0.5), 5, al(-0.5, 0.5))) : boca.clone(), ms = cae ? 380 : 420
        reloj.espera(1 + i * 34).then(() => { if (!reloj.salta) this.chispas.una(tipo, ini, fin.sub(ini).divideScalar(ms / 1000), { ms, tam: cae ? al(0.4, 0.75) : al(0.28, 0.48), giro: cae ? 5 : 3, brilla: this.oscuro && !cae }) })
      }
      await reloj.anima(440, (k) => { a.cuerpo.position.z = -0.22 + 0.4 * suave(k); a.cuerpo.scale.y = 0.93 + 0.07 * k })
      this.plano('impacto', o, a); golpe()
      await Promise.all([...objetivos.map((p) => this.actores[p]).filter(Boolean).map(da), ...falla.map((p) => esquiva(this.actores[p])), reloj.anima(420, (k) => { a.grupo.rotation.y = gira0 + vuelta * (1 - suave(k)); a.cuerpo.position.z = 0.18 * (1 - k) })])
      a.haz('quieto', 7)
    }
    a.grupo.rotation.y = gira0; a.cuerpo.position.set(0, 0, 0); a.cuerpo.rotation.set(0, 0, 0); a.cuerpo.scale.setScalar(1)
    this.plano('general')
  }
  esquiva(x) { return this.reloj.anima(520, (k) => { const s = Math.sin(k * Math.PI); x.cuerpo.position.x = s * 1.05; x.cuerpo.position.y = s * 0.45; x.cuerpo.rotation.z = -s * 0.25 }).then(() => { x.cuerpo.position.set(0, 0, 0); x.cuerpo.rotation.z = 0 }) }
  // Lo que se ve al recibir un golpe. fuerza: 1 es un golpe normal.
  async recibe(x, tipo, contacto, fuerza = 1) {
    const { reloj } = this, col = (TIPOS[tipo] || TIPOS.Normal)[0], p = x.centro(0.6)
    if (!reloj.salta) { this.chispas.rocia(tipo, p, { n: 22 * fuerza, fuerza: 1.25, tam: 0.34, ms: 700 }); this.chispas.rocia('Luz', p, { n: 5, tam: 0.4, ms: 260 }); this.onda(p, '#ffffff', 1.3, 260); this.onda(p, col, 2, 460); this.onda(x.grupo.position, col, 2.3, 520, true); this.impacto?.(p, col, x, contacto) }
    x.haz('dolor', 22); x.tinte.set('#ffffff'); this.temblor = Math.max(this.temblor, (contacto ? 0.12 : 0.09) * fuerza); this.emocion.value = 1
    await reloj.anima(420, (k) => { x.brillo = k < 0.35 ? 0.5 * (1 - k / 0.35) : 0; x.cuerpo.position.z = -0.55 * fuerza * Math.sin(Math.min(1, k * 1.25) * Math.PI) * (1 - k * 0.4); x.cuerpo.position.x = Math.sin(k * 38) * 0.06 * (1 - k) })
    x.brillo = 0; x.cuerpo.position.set(0, 0, 0); x.haz('quieto', 6)
  }
  // Megaevolución: la energía lo envuelve en una esfera…
  async carga(pos, ms = 800) {
    const { T } = this, a = this.actores[pos]; if (!a) return
    this.plano('mega', a); a.haz('carga', 6); a.tinte.set('#ffffff')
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
    a.haz('especial', 9); await this.reloj.anima(700, (k) => { a.brillo = 2 * (1 - suave(k)); a.cuerpo.scale.setScalar(0.88 + 0.12 * suave(Math.min(1, k * 1.6))) }); a.brillo = 0; a.haz('quieto', 5)
    await this.reloj.espera(e ? 500 : 100); this.plano('general')
  }
  // Campo activo: tiñe el suelo.
  terreno(n) {
    if (n === this.hayTerreno) return; this.hayTerreno = n; const { T } = this, c = { hierba: '#5fe05a', eléctrico: '#ffe04a', psíquico: '#ff6ac0', niebla: '#ffc0ea' }[n]
    if (!this.disco) { this.disco = new T.Mesh(new T.CircleGeometry(8.5, 48), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0, map: this.lienzo(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 6, 64, 64, 63); r.addColorStop(0, '#fff6'); r.addColorStop(0.7, '#fffa'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) }) })); this.disco.rotation.x = -Math.PI / 2; this.disco.position.y = 0.02; this.escena.add(this.disco); let s = 0
      this.adornos.push((dt) => { const m = this.disco.material, q = this.hayTerreno ? 0.42 : 0; m.opacity += (q - m.opacity) * Math.min(1, dt / 400); this.disco.visible = m.opacity > 0.01; s += dt; if (this.hayTerreno && s > 260 / this.q.partes) { s = 0; this.chispas.una({ hierba: 'Planta', eléctrico: 'Eléctrico', psíquico: 'Psíquico', niebla: 'Hada' }[this.hayTerreno] || 'Luz', new T.Vector3(al(-5, 5), 0.1, al(-6, 5)), new T.Vector3(al(-0.2, 0.2), al(0.4, 0.9), 0), { ms: 1300, tam: 0.16 }) } }) }
    if (c) this.disco.material.color.set(c)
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
    await this.reloj.anima(800, (k) => { const e = entra2(k); a.cuerpo.rotation.x = -1.35 * e; a.cuerpo.position.y = -0.05 * e; if (k > 0.55) a.haz('dolor', 6) })
    if (!this.reloj.salta) { this.chispas.rocia('Polvo', a.casa, { n: 12, tam: 0.7 }); this.temblor = 0.07 }
    a.tinte.set('#ff5050'); await this.reloj.espera(450)
    await this.reloj.anima(420, (k) => { a.brillo = k * 1.2; a.cuerpo.scale.setScalar(Math.max(0.001, 1 - k)) })
    this.quita(pos); this.plano('general')
  }
  async campo(v) { if (v === 'hierba' && !this.reloj.salta) { this.onda(new this.T.Vector3(), '#8be05a', 7, 1100, true); for (const x of [-3, 0, 3]) this.chispas.rocia('Planta', new this.T.Vector3(x, 0.4, al(-2, 2)), { n: 9, radio: 2, ms: 1100, tam: 0.22 }) } this.hierba?.() }
  asienta() { this.chispas.limpia(); if (this.esfera) { this.escena.remove(this.esfera); this.esfera = null } this.temblor = 0; for (const p in this.actores) { const a = this.actores[p]; if (a) { a.haz('quieto', 20); a.brillo = 0; a.cuerpo.position.set(0, 0, 0); a.cuerpo.rotation.set(0, 0, 0); a.cuerpo.scale.setScalar(1); a.grupo.position.copy(a.casa); a.grupo.rotation.y = a.mira } } this.plano('general') }
  // Movimiento de apoyo o sin objetivo conocido.
  async aura(pos, tipo) { const a = this.actores[pos]; if (!a) return; a.haz('especial', 12); if (!this.reloj.salta) this.chispas.rocia(tipo, a.centro(0.5), { n: 14, radio: 1.4 }); await this.reloj.espera(620); a.haz('quieto', 6); this.plano('general') }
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
  vacia() { for (const p in this.actores) this.quita(p); this.actores = {}; for (const l in this.lados) this.lado(l, {}); this.chispas.limpia(); this.sinCampo?.() }
  cierra() { this.vacia(); this.alCerrar?.(); this.escena.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose() }) }); this.pinta.dispose() }
}
