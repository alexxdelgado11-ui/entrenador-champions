// Los efectos grandes y los que tienen forma propia: chorros con cuerpo, ráfagas que barren el campo, rocas y meteoros que caen, grietas, y el sello de algunos movimientos (Llamarada, Fuerza Lunar, Danza Espada, Viento Afín, Espacio Raro…).
// Sirven para las dos vistas y tampoco descargan nada: se dibujan con código, igual que efectos.js.
import { TIPOS } from './efectos.js'
const al = (a, b) => a + Math.random() * (b - a), TAU = 6.283
// Contacto: los que pegan varias veces seguidas.
export const VARIOS = new Set('closecombat populationbomb tripleaxel beatup ragefist comeuppance'.split(' '))
export class Firmas {
  constructor(m) { this.m = m }
  get E() { return this.m.efectos }
  get C() { return this.m.chispas }
  col(tipo) { return TIPOS[tipo] || TIPOS.Normal }
  v(x, y, z) { return new this.m.T.Vector3(x, y, z) }
  luego(ms, fn) { const r = this.m.reloj; r.espera(Math.max(1, ms)).then(() => r.salta || fn()) }

  // Malla vacía para una tira de N puntos.
  malla(mat, N) {
    const { T } = this.m, g = new T.BufferGeometry(), P = new Float32Array(N * 6), U = new Float32Array(N * 4), I = []; for (let i = 0; i < N; i++) { U.set([i / (N - 1), 0, i / (N - 1), 1], i * 4); if (i) { const q = i * 2; I.push(q - 2, q - 1, q, q, q - 1, q + 1) } }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(I); const o = new T.Mesh(g, mat); o.frustumCulled = false; o.renderOrder = 3; return o
  }
  // Tira de cara a la cámara. map: una textura o un material de energia.js. sitio(k, t, x, p) coloca el punto x (0 a 1) en p y devuelve [medio ancho, u de la textura].
  tira(map, { N = 24, ms = 700, alfa = 1, luz = 0.9, color = '#fff', apaga = 0.7 }, sitio) {
    const { T, camara } = this.m, mat = map.isMaterial ? map : new T.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, fog: false }); if (luz && !map.isMaterial) this.E.luz(mat, luz)
    const o = this.malla(mat, N), g = o.geometry, P = g.attributes.position.array, U = g.attributes.uv.array, pts = [...Array(N)].map(() => new T.Vector3()), an = new Array(N), tan = new T.Vector3(), p = new T.Vector3(), s = new T.Vector3()
    return this.E.pon(o, ms, (k, t = 0) => {
      for (let i = 0; i < N; i++) an[i] = sitio(k, t, i / (N - 1), pts[i])
      for (let i = 0; i < N; i++) {
        tan.subVectors(pts[Math.min(i + 1, N - 1)], pts[Math.max(i - 1, 0)]); p.copy(camara.position).sub(pts[i]); s.crossVectors(tan, p); const l = s.length(), [w, u = i / (N - 1)] = an[i]; const cerca = Math.min(1, p.length() / 4) ** 2 /* pegada a la cámara taparía la pantalla */; s.multiplyScalar(l > 1e-6 ? (w * cerca) / l : 0)
        P.set([pts[i].x + s.x, pts[i].y + s.y, pts[i].z + s.z, pts[i].x - s.x, pts[i].y - s.y, pts[i].z - s.z], i * 6); U.set([u, 0, u, 1], i * 4)
      }
      g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true; mat.opacity = alfa * (k > apaga ? 1 - (k - apaga) / (1 - apaga) : 1)
    })
  }
  // Materia que corre: la mueve la propia tira (u), así que aquí no hace falta velocidad.
  flujo(tipo, op) { return this.m.energia.mat('corre', tipo, { rompe: 1.1, largo: 1.5, ...op }) }
  // Trazo de viento: varias líneas finas que se afilan por las puntas.
  brisa() { return this.E.dibuja('brisa', 256, 64, (g) => { for (const [y, h, a] of [[32, 9, 'cc'], [18, 4, '88'], [47, 5, '99'], [8, 2, '66'], [57, 2, '66']]) { const q = g.createLinearGradient(0, 0, 256, 0); for (const [k, c] of [[0, '#fff0'], [0.35, '#ffffff' + a], [0.75, '#ffffff' + a], [1, '#fff0']]) q.addColorStop(k, c); g.fillStyle = q; g.beginPath(); g.ellipse(128, y, 126, h / 2 + 1, 0, 0, 7); g.fill() } }) }

  // Llamas, agua, veneno, barro…: sale fino de la boca y se abre hasta cubrir al otro.
  chorro(tipo, de, a, { ms = 900, ancho = 0.75, sale = 0.32, n = 24 } = {}) {
    const eje = a.clone().sub(de), arr = tipo === 'Fuego' ? 0.35 : tipo === 'Agua' ? -0.1 : 0
    for (const [f, e, al1, fase] of [[1.15, 1, 0.88, 0], [0.55, 1.5, 0.9, 1.7]]) this.tira(this.flujo(tipo, { rompe: fase ? 0.8 : 1.35, brillo: fase ? 1.1 : 0.85 }), { ms, alfa: al1, luz: fase ? 0.48 : 0, apaga: 0.8 }, (k, t, x, p) => {
      const fin = Math.min(1, k / sale), ini = k > 0.7 ? ((k - 0.7) / 0.3) * 0.75 : 0, y = ini + (fin - ini) * x; p.copy(de).addScaledVector(eje, y); p.y += Math.sin(y * 8 - t * 0.018 + fase) * 0.12 * y + arr * y * y * 0.6; p.x += Math.cos(y * 7 - t * 0.015 + fase) * 0.06 * y
      return [ancho * f * (0.18 + 0.82 * y + 0.07 * Math.sin(y * 19 - t * 0.024)) * Math.min(1, (1 - x) * 5 + 0.35), y * 1.8 - t * 0.0042 * e]
    })
    const { reloj, q } = this.m, V = this.v(0, 0, 0); for (let i = 0; i < Math.max(6, n * q.partes); i++) this.luego((i * ms * 0.6) / (n * q.partes), () => { const f = a.clone().add(this.v(al(-0.4, 0.4), al(-0.4, 0.4), al(-0.4, 0.4))); this.C.una(tipo, de, V.copy(f.sub(de)).divideScalar(0.4), { ms: 420, tam: al(0.22, 0.36) * (ancho + 0.3), crece: 1.7, giro: 2, alfa: 0.9 }) })
  }
  // Ráfaga que cruza de un lado a otro.
  soplo(tipo, de, a, { ms = 620, ancho = 0.28, tramo = 0.5, sube = 0.25, alfa = 0.9 } = {}) {
    const eje = a.clone().sub(de), f = al(0, 6), [c1, c2] = this.col(tipo)
    this.tira(this.brisa(), { ms, alfa, luz: 1.1, color: Math.random() < 0.5 ? c1 : c2, apaga: 0.85 }, (k, t, x, p) => { const y = Math.max(0, Math.min(1, k * (1 + tramo) - tramo + x * tramo)); p.copy(de).addScaledVector(eje, y); p.y += Math.sin(y * 7 + f) * sube; p.x += Math.cos(y * 5 + f) * sube * 0.8; return [ancho] })
  }
  // El frente de la onda: cortinas de materia viva, de lado a lado, que salen de quien ataca, crecen al avanzar y rompen contra el otro.
  frente(tipo, a, x, { ms = 700, alto = 1, capas = 3 } = {}) {
    const de = a.centro(0.42), f = x.centro(0.45), d = f.clone().sub(de), l = this.v(d.z, 0, -d.x).normalize(), ta = Math.min(1.25, Math.max(0.8, x.alto / 2))
    for (let c = 0; c < capas; c++) this.luego(1 + c * 85, () => this.tira(this.flujo(tipo, { rompe: c ? 1.5 : 1.1, largo: 1.3, corre: c % 2 ? -0.7 : 0.7, brillo: c ? 0.75 : 0.95 }), { N: 26, ms, alfa: c ? 0.55 : 0.8, apaga: 0.68 }, (k, t, q, p) => {
      const y = Math.min(1.12, (k * ms) / 470), u = (q - 0.5) * 2, an = (0.45 + 1.35 * y) * ta; p.copy(de).addScaledVector(d, y - 0.16 * u * u * y - c * 0.05).addScaledVector(l, u * an * 1.25); p.y += Math.sin(u * 4 + t * 0.011 + c * 2) * 0.13 * y + (c - 1) * 0.16
      return [alto * ta * (0.22 + 0.62 * Math.min(1, y)) * (1 - 0.75 * u * u) * (0.9 + 0.1 * Math.sin(t * 0.02 + u * 6)), q * 1.7 + c * 0.37]
    }))
  }
  barre(tipo, a, x, n = 7, onda = true) {
    if (onda) this.frente(tipo, a, x, { alto: n < 5 ? 0.75 : n > 9 ? 0.8 : 1 }); n = Math.ceil(n * 0.55) // las líneas de viento y las chispas acompañan; la onda es el frente
    const de = a.centro(0.5), f = x.centro(0.5), d = f.clone().sub(de), l = this.v(d.z, 0, -d.x).normalize(), fin = f.clone().addScaledVector(d, 0.35), q = this.m.q.partes
    for (let i = 0; i < Math.max(4, n * q); i++) this.luego(i * 38, () => { const s = al(-1.3, 1.3), h = al(-0.8, 1); this.soplo(tipo, de.clone().addScaledVector(l, s * 0.5).add(this.v(0, h * 0.4, 0)), fin.clone().addScaledVector(l, s).add(this.v(0, h, 0)), { ancho: al(0.18, 0.42) }) })
    for (let i = 0; i < 15 * q; i++) this.luego(i * 26, () => { const ini = de.clone().addScaledVector(l, al(-1, 1)).add(this.v(0, al(-0.5, 0.8), 0)), g = fin.clone().addScaledVector(l, al(-1.4, 1.4)).add(this.v(0, al(-0.6, 1), 0)); this.C.una(tipo, ini, g.sub(ini).divideScalar(0.52), { ms: 540, tam: al(0.2, 0.42), giro: 6, crece: 0.4 }) })
  }
  // Remolino en forma de embudo.
  embudo(tipo, pie, alto, r = 0.9, { ms = 800, vueltas = 1.6, n = 3, ancho = 0.2 } = {}) {
    for (let i = 0; i < n; i++) this.tira(this.flujo(tipo), { N: 40, ms, alfa: 0.85, luz: 0.7 }, (k, t, x, p) => { const y = x * Math.min(1, k * 3), an = y * vueltas * TAU + t * 0.013 + (i / n) * TAU, R = r * (0.22 + 0.95 * y); p.set(pie.x + Math.cos(an) * R, pie.y + 0.05 + y * alto, pie.z + Math.sin(an) * R); return [ancho * (0.4 + y) * Math.min(1, x * 6, (1 - x) * 5), x * 2 - t * 0.002] })
  }
  // Rocas o carámbanos de verdad que caen, golpean y rebotan.
  caen(tipo, f, { n = 5, tam = 0.62, alto = 6, ms = 480, abre = 0.95 } = {}) {
    const { T, geo } = this.m, hielo = tipo === 'Hielo', g = new T.Group(), forma = hielo ? (geo.carambano ||= new T.ConeGeometry(0.26, 1.5, 5)) : (geo.piedra ||= new T.IcosahedronGeometry(0.5, 0)), pz = tipo === 'Roca' && this.m.objetos?.piezas?.piedra, mat = pz ? new T.MeshLambertMaterial({ map: pz.material.map }) : new T.MeshLambertMaterial({ color: { Hielo: '#a8ecff', Acero: '#93a4b4', Planta: '#6b8a3f' }[tipo] || '#94805c', flatShading: true, emissive: hielo ? '#2a7fa8' : '#000' })
    for (let i = 0; i < n; i++) { const o = new T.Mesh(pz ? pz.geometry : forma, mat), an = (i / n) * TAU + al(0, 0.8), r = i ? abre * al(0.5, 1) : 0; o.castShadow = true; o.userData = { x: f.x + Math.cos(an) * r, z: f.z + Math.sin(an) * r, dx: Math.cos(an), dz: Math.sin(an), d: i * 60, e: tam * (i ? al(0.65, 1.15) : 1.35), g: al(0, 6) }; o.scale.setScalar(0); g.add(o) }
    this.E.pon(g, ms + n * 60 + 620, (k, t = 0) => {
      for (const o of g.children) {
        const u = o.userData, q = (t - u.d) / ms, suelo = u.e * (hielo ? 0.6 : 0.42); if (q <= 0) continue
        if (q < 1) { o.position.set(u.x + u.dx * 0.5 * (1 - q), alto + (suelo - alto) * q * q, u.z + u.dz * 0.5 * (1 - q)); o.rotation.set(hielo ? Math.PI : u.g + q * 5, u.g, hielo ? 0 : q * 3); o.scale.set(u.e, u.e, u.e); continue }
        if (!u.toco) { u.toco = true; this.m.temblor = Math.max(this.m.temblor, 0.12); this.C.rocia('Polvo', this.v(u.x, 0.1, u.z), { n: 4, tam: 0.6, ms: 600 }) }
        const s = Math.min(1, (t - u.d - ms) / 560); o.position.set(u.x + u.dx * s * 0.7, suelo + Math.sin(Math.min(1, s * 1.5) * Math.PI) * 0.4 * (hielo ? 0 : 1), u.z + u.dz * s * 0.7); if (!hielo) o.rotation.x += 0.06; o.scale.setScalar(u.e * (1 - Math.max(0, (s - 0.55) / 0.45)))
      }
    }, true)
  }
  // Meteoro: bola encendida con cola.
  cometa(tipo, de, fin, ms = 460, tam = 1.4) {
    this.E.orbe(tipo, ms, tam, (k) => [de.clone().lerp(fin, k * k), 1])
    this.tira(this.flujo(tipo), { ms: ms + 160, alfa: 1, luz: 0.8, apaga: 0.75 }, (k, t, x, p) => { const h = Math.min(1, (k * (ms + 160)) / ms) ** 2; p.copy(de).lerp(fin, Math.max(0, h - 0.5 * (1 - x))); return [tam * 0.42 * x, x - t * 0.004] })
    this.luego(ms, () => { this.C.rocia('Fuego', fin, { n: 9, fuerza: 1.7, tam: 0.5, ms: 520 }); this.C.rocia(tipo, fin, { n: 9, fuerza: 1.9, tam: 0.42, ms: 520 }); this.grieta(fin, { r: 1.6, color: this.col(tipo)[0] }); this.m.temblor = Math.max(this.m.temblor, 0.16) })
  }
  grieta(p, { r = 2, ms = 1300, color = '#2a1a10' } = {}) {
    const { T, geo } = this.m, map = this.E.dibuja('grieta', 256, 256, (g) => { g.strokeStyle = '#fff'; g.lineCap = 'round'; let s = 7; const az = () => (s = (s * 16807) % 2147483647) / 2147483647; const rama = (x, y, a, l, w) => { for (let i = 0; i < l; i++) { const X = x + Math.cos(a) * 13, Y = y + Math.sin(a) * 13; g.lineWidth = w * (1 - i / l) + 1; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); if (w > 5 && i > 1 && az() < 0.45) rama(X, Y, a + (az() < 0.5 ? -0.8 : 0.8), 4, w * 0.5); x = X; y = Y; a += (az() - 0.5) * 0.9 } }; for (let i = 0; i < 8; i++) rama(128, 128, (i / 8) * TAU + az() * 0.4, 9, 10) })
    const o = new T.Mesh((geo.losa ||= new T.PlaneGeometry(2, 2)), new T.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false })); o.rotation.set(-Math.PI / 2, 0, al(0, 6)); o.position.set(p.x, 0.035, p.z); o.renderOrder = 1; if (color !== '#2a1a10') this.E.luz(o.material, 1.3)
    this.E.pon(o, ms, (k) => { o.scale.setScalar(r * (0.25 + 0.75 * Math.min(1, k * 7))); o.material.opacity = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 0.95 }, true)
  }
  // Dibujo suelto que se mueve. sitio(k) devuelve [dónde, tamaño, giro].
  dibujo(map, ms, sitio, luz = 0.9) { const { T } = this.m, s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false })); if (luz) this.E.luz(s.material, luz); s.renderOrder = 4; this.E.pon(s, ms, (k, t = 0) => { const [p, e, g = 0, o = 1] = sitio(k, t); s.position.copy(p); s.scale.setScalar(e); s.material.rotation = g; s.material.opacity = o }, true) }
  // El cuerpo entero envuelto en su elemento mientras embiste.
  estela(tipo, a, de, ms) {
    this.tira(this.flujo(tipo), { ms: ms + 140, alfa: 0.9, luz: 0.6, apaga: 0.72 }, (k, t, x, p) => { p.copy(a.centro(0.5)); p.lerp(de, 0.55 * (1 - x)); return [a.talla * 0.42 * (0.1 + 0.9 * x), x * 1.4 - t * 0.004] })
  }

  // ---- Sello propio. Devuelven cuándo llega el golpe (ms); los que no están aquí usan el de su estilo ----
  lanza(id, tipo, a, todos, punto, grande) {
    if (id === 'fireblast') { // la llama en forma de 大
      const [c1, c2] = this.col('Fuego'), map = this.E.dibuja('dai', 256, 256, (g) => { g.lineCap = g.lineJoin = 'round'; for (const [w, c] of [[62, c1 + '44'], [48, c1 + 'aa'], [36, c1], [22, c2], [9, '#fff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(40, 98); g.lineTo(216, 98); g.moveTo(128, 36); g.lineTo(128, 128); g.lineTo(52, 218); g.moveTo(128, 128); g.lineTo(204, 218); g.stroke() } })
      for (const x of todos) { const b = a.boca(), f = punto(x); this.dibujo(map, 980, (k) => { const q = Math.min(1, k / 0.48); return [b.clone().lerp(f, q), (0.5 + 2.1 * q + (k > 0.48 ? 0.5 * (k - 0.48) : 0)) * grande, 0, k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1] }, 0.75); for (let i = 0; i < 16 * this.m.q.partes; i++) this.luego(i * 26, () => { const p = b.clone().lerp(f, Math.min(1, (i * 26) / 470)); this.C.una('Fuego', p.add(this.v(al(-0.5, 0.5), al(-0.5, 0.5), al(-0.3, 0.3))), this.v(0, al(0.5, 1.4), 0), { ms: 480, tam: 0.5, crece: -0.6 }) }) }
      return 470
    }
    if (id === 'moonblast') {
      const map = this.E.dibuja('luna', 256, 256, (g) => { let r = g.createRadialGradient(128, 128, 60, 128, 128, 126); r.addColorStop(0, '#ff9fd8'); r.addColorStop(0.35, '#ff8acb88'); r.addColorStop(1, '#ff8acb00'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); r = g.createRadialGradient(108, 104, 8, 128, 128, 78); r.addColorStop(0, '#fffdf4'); r.addColorStop(0.75, '#ffe9f4'); r.addColorStop(1, '#f7bfe0'); g.fillStyle = r; g.beginPath(); g.arc(128, 128, 76, 0, 7); g.fill(); g.fillStyle = '#e9b2d2aa'; for (const [x, y, q] of [[104, 100, 14], [150, 118, 19], [118, 156, 12], [160, 164, 9], [92, 138, 7], [138, 84, 7]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill() } })
      for (const x of todos) { const b = a.manos().add(this.v(0, 0.5, 0)), f = punto(x); this.dibujo(map, 560, (k) => { const q = k * k; const p = b.clone().lerp(f, q); p.y += Math.sin(k * Math.PI) * 0.8; return [p, (1.5 + 1.1 * Math.min(1, k * 3)) * grande, k * 1.5] }, 0); for (let i = 0; i < 16 * this.m.q.partes; i++) this.luego(i * 30, () => { const k = Math.min(1, (i * 30) / 560), p = b.clone().lerp(f, k * k); p.y += Math.sin(k * Math.PI) * 0.8; this.C.una('Hada', p.add(this.v(al(-0.6, 0.6), al(-0.6, 0.6), 0)), this.v(0, -0.5, 0), { ms: 620, tam: al(0.16, 0.36), giro: 2 }) }) }
      return 560
    }
    if (['wrap', 'bind', 'infestation', 'grassknot', 'snaptrap', 'octolock'].includes(id)) { // se enrosca en el rival y aprieta
      const q = id === 'grassknot' ? 'Planta' : tipo; for (const x of todos) { this.E.cinta(q, a.manos(), x.centro(0.4), { ms: 520, ancho: 0.15 * grande, camino: 'arco', sale: 0.5, amplio: 0.25 }); this.luego(230, () => { for (const fase of [0, 2.1, 4.2]) this.E.cinta(q, x.grupo.position.clone(), x.centro(0.95), { ms: 900, ancho: 0.2 * grande, camino: 'ronda', vueltas: 2.6, amplio: Math.max(0.5, (x.ancho || x.talla) * 0.42), fase, sale: 0.35 }) }) } return 430
    }
    if (id === 'leafstorm' || id === 'petaldance') { for (const x of todos) { this.barre(id === 'petaldance' ? 'Hada' : 'Planta', a, x, 11); this.barre('Planta', a, x, 5, false); this.luego(280, () => this.embudo('Planta', x.grupo.position, x.alto * 1.4 + 0.6, 1.1 * grande, { ms: 820, n: 4, ancho: 0.22 })) } this.m.temblor = Math.max(this.m.temblor, 0.06); return 520 }
    if (id === 'hurricane' || id === 'whirlpool' || id === 'magmastorm') { for (const x of todos) { this.barre(tipo, a, x, 3); this.embudo(tipo, x.grupo.position, x.alto * 1.5 + 0.8, 1.25 * grande, { ms: 1000, n: 5, ancho: 0.3 }) } return 520 }
    if (id === 'surf' || id === 'muddywater' || id === 'sludgewave') { this.ola(tipo, a, todos, id === 'muddywater' ? ['#7a5a34', '#c9a878'] : null); return 620 }
    if (id === 'explosion' || id === 'selfdestruct' || id === 'mistyexplosion') {
      const hada = id === 'mistyexplosion', c = a.centro(0.5), pie = a.grupo.position, q = hada ? 'Hada' : 'Fuego'; this.E.orbe(q, 640, 5.2 * grande, (k) => [c, 0.12 + 0.95 * (1 - (1 - k) ** 3)]); for (const [ms, dx, dy, dz, e] of [[1, 0, 0, 0, 2.3], [90, 0.9, 0.5, 0.3, 1.5], [150, -0.8, 0.8, -0.4, 1.6], [230, 0.2, 1.3, 0.5, 1.9]]) this.luego(ms, () => this.m.energia.golpe(c.clone().add(this.v(dx, dy, dz).multiplyScalar(grande)), q, e * grande, { ms: 520, chispas: 9 })); for (let i = 0; i < 22 * this.m.q.partes; i++) this.luego(1 + i * 14, () => { const a2 = al(0, TAU); this.C.una(q, c.clone(), this.v(Math.cos(a2) * al(1, 4.4), al(0.4, 4.6), Math.sin(a2) * al(1, 4.4)), { ms: al(420, 820), tam: al(0.3, 0.85), crece: -0.5, giro: 2, peso: 2 }) }); this.luego(120, () => { this.C.rocia('Polvo', pie, { n: 16, fuerza: 2.4, tam: 1.3, ms: 1000 }); this.C.rocia('Roca', c, { n: 12, fuerza: 1.6, tam: 0.4, ms: 900 }) }); this.grieta(pie, { r: 3.4, ms: 1600 }); this.m.temblor = 0.32; return 420
    }
    return 0
  }
  // Una ola de lado a lado que avanza, se alza y rompe. Tiene cuerpo: se ve bien de frente y de costado.
  ola(tipo, a, todos, tinte) {
    const { T } = this.m, mat = this.m.energia.mat('ola', tipo, { color: tinte?.[0], cuerpo: 0.94, brillo: this.m.particula ? 0.95 : 1 })
    const PERFIL = [[-1.7, 0], [-1.25, 0.22], [-0.8, 0.55], [-0.4, 0.84], [0, 1], [0.38, 1.02], [0.62, 0.88], [0.6, 0.68], [0.36, 0.44], [0.3, 0.2], [0.5, 0]], N = 26, M = PERFIL.length, largo = todos.length > 1 ? 12 : 8.500, P = [], U = [], I = []
    for (let i = 0; i < N; i++) { const x = i / (N - 1), s = Math.sin(x * Math.PI), h = 2.05 * s ** 0.7 * (0.9 + 0.07 * Math.sin(i * 1.9) + 0.06 * Math.sin(i * 0.8 + 1)); PERFIL.forEach(([z, y], k) => { P.push((x - 0.5) * largo, y * h, z * (0.45 + 0.27 * h) + 0.14 * Math.sin(i * 1.1) - (1 - s) * 1.1 /* en arco: el centro va por delante */); U.push(x * 2, k / (M - 1)); if (i && k) { const q = i * M + k; I.push(q - M - 1, q - 1, q, q - M - 1, q, q - M) } }) }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); geo.setAttribute('uv', new T.BufferAttribute(new Float32Array(U), 2)); geo.setIndex(I)
    const de = a.grupo.position.clone(), f = todos.reduce((s, x) => s.add(x.grupo.position), this.v(0, 0, 0)).divideScalar(todos.length), d = f.clone().sub(de).setY(0), lado = this.v(d.z, 0, -d.x).normalize(), o = new T.Mesh(geo, mat); o.rotation.y = Math.atan2(d.x, d.z); o.renderOrder = 2; o.frustumCulled = false
    this.E.pon(o, 1000, (k) => { const q = Math.min(1.25, (k * 1000) / 620); o.scale.set(1, Math.max(0.01, Math.min(1, q * 2.2) * (k > 0.7 ? 1 - ((k - 0.7) / 0.3) ** 1.500 : 1)), 1); o.position.copy(de).addScaledVector(d, 0.14 + 0.86 * q); o.material.opacity = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1 })
    const n = 46 * this.m.q.partes; for (let i = 0; i < n; i++) this.luego((i / n) * 760, () => { const q = Math.min(1.1, (i / n) * 1.22), p = de.clone().addScaledVector(d, 0.2 + 0.88 * q).addScaledVector(lado, al(-0.36, 0.36) * largo).setY(al(1.3, 2.3)); this.C.una(tinte ? 'Tierra' : tipo, p, d.clone().multiplyScalar(0.4).setY(al(0.8, 2.4)), { ms: 560, tam: al(0.2, 0.42), peso: 8 }) })
  }
  // Señales que van de uno a otro (corazones, notas, lágrimas…): salen en arco y se reparten al llegar.
  manda(que, a, x, { n = 6, ms = 620, tam = 0.54, arco = 0.9, cada = 60 } = {}) {
    const N = Math.max(3, Math.round(n * (0.4 + 0.6 * this.m.q.partes)))
    for (let i = 0; i < N; i++) this.luego(1 + (i * cada * n) / N, () => { const de = a.manos().add(this.v(al(-0.3, 0.3), al(0, 0.5), 0)), f = x.centro(al(0.45, 1)).add(this.v(al(-0.5, 0.5), 0, al(-0.3, 0.3))), v = f.clone().sub(de).divideScalar(ms / 1000), g = (8 * arco) / (ms / 1000) ** 2; v.y += (g * (ms / 1000)) / 2; this.C.una(que, de, v, { ms, tam: tam * al(0.8, 1.15), peso: g }) })
    this.luego(ms, () => this.C.rocia(que, x.centro(0.8), { n: 5, radio: 1.3, tam: tam * 0.8, fuerza: 0.6, ms: 900 }))
  }
  // Las mismas señales alrededor de alguien, subiendo despacio.
  ronda(que, x, { n = 6, ms = 950, tam = 0.5, cada = 90, alto = 0.75 } = {}) {
    for (let i = 0; i < Math.max(3, n * (0.4 + 0.6 * this.m.q.partes)); i++) this.luego(1 + i * cada, () => { const an = i * 2.4, r = Math.max(0.45, (x.ancho || x.talla) * 0.42); this.C.una(que, x.centro(alto).add(this.v(Math.cos(an) * r, 0, Math.sin(an) * r)), this.v(Math.cos(an) * 0.25, 0.75, Math.sin(an) * 0.25), { ms, tam, crece: 0.25 }) })
  }
  // Dos luces que se cruzan: lo que uno tiene pasa al otro.
  cruza(tipo, a, x) {
    const p = a.centro(0.6), f = x.centro(0.6), l = this.v(f.z - p.z, 0, p.x - f.x).normalize()
    for (const [de, fin, s, q] of [[p, f, 1, tipo], [f, p, -1, 'Luz']]) this.E.orbe(q, 820, 0.85, (k) => { const u = k * k * (3 - 2 * k), r = de.clone().lerp(fin, u).addScaledVector(l, Math.sin(k * Math.PI) * 0.9 * s); r.y += Math.sin(k * Math.PI) * 0.8; return [r, 1] })
    this.luego(800, () => { for (const y of [a, x]) { this.m.senal(y, 'aura', this.col(tipo)[0]); this.C.rocia(tipo, y.centro(0.6), { n: 7, tam: 0.26 }) } })
  }
  // Una mirada que asusta: dos ojos enormes que se abren sobre quien mira.
  mirada(a, x, color = '#ff3048') {
    const map = this.E.dibuja('ojos' + color, 256, 256, (g) => { for (const s of [-1, 1]) { g.save(); g.translate(128 + s * 62, 128); g.scale(s, 1); const r = g.createRadialGradient(0, 0, 4, 0, 0, 60); r.addColorStop(0, color + 'aa'); r.addColorStop(1, color + '00'); g.fillStyle = r; g.fillRect(-62, -60, 124, 120); g.fillStyle = '#fff'; g.strokeStyle = '#1a0818'; g.lineWidth = 6; g.beginPath(); g.moveTo(-46, 12); g.quadraticCurveTo(4, -46, 46, -26); g.quadraticCurveTo(38, 34, -46, 12); g.fill(); g.stroke(); g.fillStyle = color; g.beginPath(); g.arc(12, -8, 15, 0, 7); g.fill(); g.fillStyle = '#1a0818'; g.beginPath(); g.ellipse(12, -8, 5, 13, 0, 0, 7); g.fill(); g.restore() } })
    const s = Math.max(1.6, (x || a).talla * 0.8); this.dibujo(map, 1000, (k) => { const e = k < 0.2 ? 1 - (1 - k / 0.2) ** 3 : 1; return [(x || a).centro(1.05).add(this.v(0, 0.25, 0)), s * (0.7 + 0.3 * e), 0, Math.min(1, k * 6) * (k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1)] }, 0)
    if (x) this.luego(330, () => { this.m.senal(x, 'golpe', color); this.C.rocia('Baja', x.centro(0.9), { n: 6, radio: 1.6, tam: 0.3, ms: 700 }) })
  }
  // Telaraña que vuela abierta y se queda pegada al suelo del otro lado.
  telarana(a) {
    const { T } = this.m, l = a.pos[0] === 'p' ? 'r' : 'p', P = [this.m.puestos[l + '0'], this.m.puestos[l + '1']], f = this.v((P[0][0] + P[1][0]) / 2, 0.06, (P[0][1] + P[1][1]) / 2), de = a.boca(), map = this.E.dibuja('telarana', 256, 256, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 3.500; for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(an) * 124, 128 + Math.sin(an) * 124); g.stroke() } for (let r = 22; r < 124; r += 20) { g.beginPath(); for (let i = 0; i <= 12; i++) { const an = (i / 12) * TAU, b = an - TAU / 24; if (i) g.quadraticCurveTo(128 + Math.cos(b) * r * 0.84, 128 + Math.sin(b) * r * 0.84, 128 + Math.cos(an) * r, 128 + Math.sin(an) * r); else g.moveTo(128 + r, 128) } g.stroke() } })
    const o = new T.Mesh((this.m.geo.losa ||= new T.PlaneGeometry(2, 2)), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); o.renderOrder = 3
    this.E.pon(o, 1500, (k) => { const v = Math.min(1, k / 0.42), u = 1 - (1 - v) ** 2; o.position.copy(de).lerp(f, u); o.position.y += Math.sin(v * Math.PI) * 1.5; o.rotation.set(-Math.PI / 2 + (1 - u) * 1.3, 0, v * 2.4); o.scale.setScalar(0.3 + 2.6 * u); o.material.opacity = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 0.95 }, true)
  }
  // Variocolor: al pisar el campo, un destello y tres tandas de estrellas que le suben girando alrededor. Corto y sin taparlo.
  destello(a) {
    const r = Math.max(0.55, (a.ancho || a.talla) * 0.5), h = a.alto + a.flota, pie = a.grupo.position
    this.m.energia.lamina('halo', 'Brillante', 620, (k) => [a.centro(0.5), h * 1.5 + 0.9, 0, 0.5 * Math.sin(k * Math.PI)], { orden: 2, cuerpo: 0.1 })
    for (let t = 0; t < 3; t++) for (let i = 0; i < 6; i++) this.luego(1 + t * 210 + i * 34, () => {
      const an = i * 1.047 + t * 0.52, p = this.v(pie.x + Math.cos(an) * r * 1.15, pie.y + h * (0.2 + 0.3 * t) + al(-0.1, 0.1), pie.z + Math.sin(an) * r * 1.15)
      this.C.una('Brillante', p, this.v(-Math.sin(an) * 0.9, 0.85, Math.cos(an) * 0.9), { ms: 760, tam: al(0.3, 0.5) * Math.min(1.3, 0.7 + a.talla * 0.2), crece: -0.55, veta: 1 })
    })
  }
  // La base de todos los de apoyo, debajo del sello de cada uno: si es para uno mismo, la energía le sube por el cuerpo; si es para otro, una corriente viaja hasta él y lo envuelve.
  aliento(a, otros, tipo, e) {
    const En = this.m.energia, q = this.m.q.partes, lejos = this.m.particula ? 1 : 1.65 /* en Campo Libre el rival queda al fondo y pequeño: lo que va hacia él, más grande */, sube = (x, t, fuerza = 1) => {
      const pie = x.grupo.position, r = Math.max(0.45, (x.ancho || x.talla) * 0.4), h = x.alto * 1.15 + 0.35 + x.flota
      for (let i = 0; i < 3; i++) this.luego(1 + i * 90, () => this.tira(this.flujo(t, { rompe: 0.9, largo: 1.6, corre: 1.2, brillo: 0.85 }), { N: 34, ms: 820, alfa: 0.85 * fuerza, apaga: 0.6 }, (k, t2, u, p) => { const an = i * 2.094 + 0.5 + u * 3.7 + k * 2.6, y = u * Math.min(1, k * 2.2); p.set(pie.x + Math.cos(an) * r * (1 - 0.25 * u), pie.y + 0.06 + y * h, pie.z + Math.sin(an) * r * (1 - 0.25 * u)); return [0.1 * Math.min(1.2, 0.6 + x.talla * 0.25) * Math.sin(Math.min(1, u * 1.02) * Math.PI) ** 0.6, u] }))
      En.lamina('halo', t, 760, (k) => [x.centro(0.45), x.alto * 1.5 + 0.7, 0, 0.4 * fuerza * Math.sin(k * Math.PI)], { orden: 2, cuerpo: 0.15 })
      for (let i = 0; i < 9 * q; i++) this.luego(1 + i * 55, () => { const an = al(0, TAU); this.C.una(t, this.v(pie.x + Math.cos(an) * r, pie.y + al(0.05, 0.5), pie.z + Math.sin(an) * r), this.v(0, al(1.1, 2.1), 0), { ms: 700, tam: al(0.16, 0.3), crece: -0.4 }) })
    }
    const rivales = otros.filter((x) => x.pos[0] !== a.pos[0])
    if (!rivales.length) { if (e !== 'escudo') sube(a, e === 'cura' ? 'Cura' : tipo, e === 'campo' ? 0.8 : 1); for (const x of otros) this.luego(260, () => sube(x, e === 'cura' ? 'Cura' : tipo, 0.9)); return }
    for (const x of rivales) {
      const de = a.boca().lerp(a.manos(), 0.5), f = x.centro(0.55), d = f.clone().sub(de)
      for (let c = 0; c < 2; c++) this.tira(this.flujo(tipo, { rompe: c ? 1.5 : 1.15, largo: 1.4, corre: 1 }), { N: 26, ms: 900, alfa: c ? 0.5 : 0.8, apaga: 0.62 }, (k, t, u, p) => { const fin = Math.min(1, k / 0.42), ini = Math.max(0, (k - 0.3) / 0.7) * 0.9, y = ini + (fin - ini) * u; p.copy(de).addScaledVector(d, y); p.y += Math.sin(y * Math.PI) * 0.45 + Math.sin(y * 9 - t * 0.008 + c * 2) * 0.14; p.x += Math.cos(y * 8 - t * 0.007 + c * 3) * 0.12; return [lejos * (0.14 + 0.34 * y) * (c ? 1.3 : 1) * Math.sin(Math.min(1, u * 1.02) * Math.PI) ** 0.5, y * 1.8 - t * 0.002] })
      this.luego(380, () => { En.lamina('halo', tipo, 900, (k) => [x.centro(0.5), (x.alto * 1.5 + 0.8) * (0.5 + 0.5 * lejos), 0, Math.min(0.75, 0.5 * lejos) * Math.sin(k * Math.PI)], { orden: 4, cuerpo: 0.3 }); for (let i = 0; i < 12 * q; i++) this.luego(1 + i * 38, () => { const an = al(0, TAU), r = Math.max(0.5, (x.ancho || x.talla) * 0.5); this.C.una(tipo, x.centro(al(0.1, 0.95)).add(this.v(Math.cos(an) * r, 0, Math.sin(an) * r)), this.v(-Math.cos(an) * 0.5, al(0.1, 0.6), -Math.sin(an) * 0.5), { ms: 800, tam: al(0.18, 0.36) * lejos, giro: 2 }) }) })
    }
  }
  // Lo que hace cada movimiento de estado. Sin sello propio, el de su estilo (escena3d.js).
  apoyo(id, tipo, a, otros = []) {
    const x = otros[0], E = this.E, C = this.C, m = this.m, todosEn = Object.values(m.actores).filter(Boolean), ve = (l) => l.split(' ').includes(id)
    if (x) {
      if (ve('attract charm babydolleyes sweetkiss flatter captivate')) { for (const y of otros) { this.manda('Amor', a, y, { n: 7 }); if (id === 'sweetkiss') this.luego(700, () => this.ronda('Mareo', y, { n: 5, alto: 1 })) } return true }
      if (ve('sing encore entrainment')) { for (const y of otros) this.manda('Nota', a, y, { n: 8, arco: 0.6, cada: 70, ms: 700 }); return true }
      if (id === 'yawn') { for (const y of otros) { this.manda('Zeta', a, y, { n: 4, cada: 120, ms: 760, arco: 0.5 }); this.luego(760, () => this.ronda('Zeta', y, { n: 3, alto: 1 })) } return true }
      if (id === 'hypnosis') { for (const y of otros) for (let i = 0; i < 7; i++) this.luego(1 + i * 95, () => E.aro('Psíquico', a.boca(), y.centro(0.8), { r0: 0.15, r1: 1.1, ms: 480 })); return true }
      if (ve('scaryface glare meanlook block leer partingshot')) { this.mirada(a, x, { glare: '#e8b400', meanlook: '#a02ad8', block: '#a02ad8' }[id]); return true }
      if (ve('taunt torment swagger')) { this.ronda('Aviso', a, { n: 3, alto: 1.05, tam: 0.5 }); for (const y of otros) this.luego(420, () => { this.ronda('Aviso', y, { n: 4, alto: 1, tam: 0.46 }); C.rocia('Rojo', y.centro(0.8), { n: 8, tam: 0.24 }) }); return true }
      if (ve('screech metalsound nobleroar roar')) { for (const y of otros) for (let i = 0; i < 7; i++) this.luego(1 + i * 70, () => E.aro(id === 'metalsound' ? 'Acero' : 'Normal', a.boca(), y.centro(0.6), { r0: 0.2, r1: 1.6, ms: 380 })); m.temblor = Math.max(m.temblor, 0.09); return true }
      if (id === 'whirlwind') { for (const y of otros) { this.barre('Volador', a, y, 9); this.embudo('Volador', y.grupo.position, y.alto * 1.3 + 0.5, 1.1, { ms: 900, n: 4, ancho: 0.24 }) } return true }
      if (ve('faketears tearfullook')) { this.ronda('Lagrima', a, { n: 6, alto: 0.95, tam: 0.3, cada: 60 }); for (const y of otros) this.luego(480, () => C.rocia('Baja', y.centro(0.9), { n: 8, radio: 1.5, tam: 0.3, ms: 800 })); return true }
      if (id === 'featherdance') { for (const y of otros) this.manda('Volador', a, y, { n: 14, arco: 0.7, cada: 40, tam: 0.44 }); return true }
      if (id === 'willowisp') { for (const y of otros) for (let i = 0; i < 5; i++) this.luego(1 + i * 90, () => { const b = a.manos(), f = y.centro(0.6), an = i * 1.26; E.orbe('Fatuo', 640, 0.62, (k) => { const p = b.clone().lerp(f, k), r = Math.sin(k * Math.PI) * 0.75; return [p.add(this.v(Math.cos(an + k * 7) * r, Math.sin(an + k * 7) * r * 0.7 + 0.2, 0)), 1] }) }); for (const y of otros) this.luego(700, () => C.rocia('Fatuo', y.centro(0.5), { n: 12, tam: 0.5, radio: 1.4, ms: 800 })); return true }
      if (id === 'confuseray') { for (const y of otros) { for (let i = 0; i < 3; i++) this.luego(1 + i * 130, () => { const b = a.manos(), f = y.centro(0.8); E.orbe('Mareo', 620, 0.6, (k) => [b.clone().lerp(f, k).add(this.v(Math.sin(k * 12 + i * 2) * 0.5, Math.cos(k * 10 + i) * 0.35, 0)), 1]) }); this.luego(680, () => this.ronda('Mareo', y, { n: 6, alto: 1 })) } return true }
      if (id === 'teeterdance') { this.ronda('Nota', a, { n: 6 }); for (const y of otros) this.luego(400, () => this.ronda('Mareo', y, { n: 6, alto: 1 })); return true }
      if (ve('stringshot toxicthread')) { const q = id === 'toxicthread' ? 'Veneno' : 'Luz'; for (const y of otros) for (let i = 0; i < 6; i++) this.luego(1 + i * 55, () => E.cinta(q, a.boca(), y.centro(0.2 + i * 0.13), { ms: 760, ancho: 0.07, camino: 'arco', sale: 0.4, amplio: 0.2 + 0.1 * (i % 3) })); return true }
      if (ve('trick switcheroo skillswap powerswap guardswap speedswap guardsplit powersplit painsplit roleplay reflecttype psychup simplebeam topsyturvy doodle afteryou instruct quash')) { this.cruza(tipo === 'Normal' ? 'Mareo' : tipo, a, x); return true }
      if (ve('spite curse memento')) { for (const y of otros) { for (const f of [0, 3.14]) E.cinta('Fantasma', a.centro(0.6), y.centro(0.6), { ms: 900, ancho: 0.2, camino: 'espiral', fase: f, vueltas: 3, amplio: 0.5, sale: 0.4 }); this.luego(420, () => { C.rocia('Fantasma', y.centro(0.5), { n: 14, tam: 0.7, radio: 1.4, ms: 900 }); y.tinte.set('#5a30a0'); m.reloj.anima(500, (k) => { y.brillo = 0.5 * Math.sin(k * Math.PI) }).then(() => { y.brillo = 0 }) }) } if (id === 'memento') C.rocia('Siniestro', a.centro(0.5), { n: 16, fuerza: 1.6, tam: 0.5, ms: 900 }); return true }
      if (id === 'thunderwave' || id === 'eerieimpulse' || id === 'electrify') { for (const y of otros) for (let i = 0; i < 3; i++) this.luego(1 + i * 130, () => { E.cinta('Eléctrico', a.manos(), y.centro(0.5), { ms: 420, ancho: 0.13, camino: 'zigzag', sale: 0.2, amplio: 0.4 }); C.rocia('Eléctrico', y.centro(0.5), { n: 5, tam: 0.28 }) }); return true }
      if (id === 'soak') { for (const y of otros) this.chorro('Agua', a.boca(), y.centro(0.55), { ancho: 0.8 }); return true }
      if (id === 'defog') { for (const y of otros) this.barre('Volador', a, y, 10); return true }
      if (id === 'helpinghand' || id === 'coaching' || id === 'aromaticmist') { for (const y of otros) { E.cinta('Luz', a.manos(), y.centro(0.6), { ms: 700, ancho: 0.16, camino: 'arco', sale: 0.4 }); this.luego(300, () => this.ronda('Cura', y, { n: 8, tam: 0.3 })) } return true }
    }
    if (id === 'rest' || id === 'sleeptalk') { this.ronda('Zeta', a, { n: 5, alto: 1, tam: 0.5, cada: 170, ms: 1100 }); if (id === 'rest') C.rocia('Cura', a.centro(0.3), { n: 12, radio: 1.6, tam: 0.26, ms: 950 }); return true }
    if (id === 'perishsong') { for (const y of todosEn) this.ronda('Nota', y, { n: 6, cada: 120 }); m.onda(a.grupo.position, '#5a3468', 9, 1000, true); C.rocia('Siniestro', a.centro(0.7), { n: 12, tam: 0.4 }); return true }
    if (ve('howl healbell clangoroussoul')) { this.ronda('Nota', a, { n: 7, alto: 0.9 }); m.onda(a.grupo.position, id === 'healbell' ? '#7fe8b8' : '#8f86b8', 5, 700, true); for (const p of [0, 1]) { const y = m.actores[a.pos[0] + p]; if (y) this.luego(350, () => C.rocia(id === 'healbell' ? 'Cura' : 'Normal', y.centro(0.4), { n: 9, radio: 1.6, tam: 0.28, ms: 900 })) } return true }
    if (id === 'followme' || id === 'ragepowder') { this.ronda('Aviso', a, { n: 3, alto: 1.05, tam: 0.6, cada: 160 }); m.brota(a, tipo); if (id === 'ragepowder') C.rocia('Rojo', a.centro(0.6), { n: 18, radio: 2, tam: 0.3, ms: 900 }); return true }
    if (id === 'stickyweb') { this.telarana(a); return true }
    if (id === 'bellydrum') { for (let i = 0; i < 5; i++) this.luego(1 + i * 150, () => { m.onda(a.grupo.position, i % 2 ? '#ffffff' : '#ffb040', 2.6 + i * 0.5, 420, true); C.rocia('Mareo', a.centro(0.45), { n: 6, tam: 0.3, ms: 420, fuerza: 1.4 }); a.haz(i % 2 ? 'garra1' : 'manos0', 24); this.luego(700, () => a.haz('alza', 10)); m.temblor = Math.max(m.temblor, 0.07); a.bota(0.7) }); return true }
    if (ve('wish healingwish')) { const c = a.centro(1); E.orbe('Mareo', 950, 0.8, (k) => [c.clone().add(this.v(0, k * k * 6, 0)), 1 - k * 0.4]); this.luego(120, () => m.columna(a, '#fff2b0', 900)); C.rocia('Mareo', c, { n: 10, tam: 0.3, ms: 900 }); return true }
    if (ve('synthesis morningsun moonlight')) { const luna = id === 'moonlight'; m.columna(a, luna ? '#c8d4ff' : '#ffe58a', 1100, 1.3); C.rocia('Cura', a.centro(0.3), { n: 14, radio: 1.8, tam: 0.26, ms: 950 }); C.rocia(luna ? 'Hada' : 'Mareo', a.centro(0.9), { n: 8, tam: 0.26, ms: 900 }); return true }
    if (id === 'gravity') { for (const y of todosEn) for (let i = 0; i < 3; i++) this.luego(1 + i * 140, () => { const c = y.casa; E.aro('Psíquico', this.v(c.x, 4, c.z), this.v(c.x, 0.1, c.z), { r0: 1.5, r1: 1.2, ms: 420 }) }); this.luego(480, () => { m.temblor = Math.max(m.temblor, 0.2); for (const y of todosEn) { y.bota(1.2); m.onda(y.casa, '#c070ff', 2.4, 460, true) } }); return true }
    if (id === 'haze' || id === 'corrosivegas' || id === 'mist') { const q = id === 'haze' ? 'Siniestro' : id === 'mist' ? 'Luz' : 'Veneno'; for (const y of todosEn) for (let i = 0; i < 6 * m.q.partes; i++) this.luego(1 + i * 70, () => C.una(id === 'corrosivegas' ? 'Veneno' : id === 'haze' ? 'Fantasma' : 'Polvo', y.centro(al(0.1, 0.8)).add(this.v(al(-0.9, 0.9), 0, al(-0.6, 0.6))), this.v(al(-0.6, 0.6), 0.25, 0), { ms: 1000, tam: 0.95, crece: 0.8, alfa: 0.6 })); C.rocia(q, a.centro(0.5), { n: 8, tam: 0.3 }); return true }
    if (ve('doubleteam agility minimize allyswitch')) { m.reloj.anima(760, (k) => { a.cuerpo.position.x = Math.sin(k * 60) * 0.55 * Math.sin(k * Math.PI) }).then(() => { a.cuerpo.position.x = 0 }); for (let i = 0; i < 5; i++) this.luego(1 + i * 110, () => this.soplo('Volador', a.centro(al(0.2, 0.9)).add(this.v(-1.6, 0, 0)), a.centro(al(0.2, 0.9)).add(this.v(1.6, 0, 0)), { ms: 380, ancho: 0.2 })); return true }
    if (id === 'substitute' || id === 'shedtail') { C.rocia('Polvo', a.centro(0.3), { n: 18, fuerza: 1.4, tam: 0.9, ms: 900 }); C.rocia('Normal', a.centro(0.6), { n: 10, tam: 0.34 }); return true }
    if (id === 'charge') { for (let i = 0; i < 5; i++) this.luego(1 + i * 120, () => { const p = () => a.centro(al(0.1, 1)).add(this.v(al(-0.9, 0.9), 0, al(-0.6, 0.6))); E.cinta('Eléctrico', p(), p(), { ms: 260, ancho: 0.11, camino: 'zigzag', sale: 0.05, amplio: 0.35 }) }); E.orbe('Eléctrico', 780, 1.8, (k) => [a.centro(0.5), 1.2 - k * 0.8]); return true }
    if (id === 'lifedew') { for (const p of [0, 1]) { const y = m.actores[a.pos[0] + p]; if (y) { m.brota(y, 'Agua'); C.rocia('Cura', y.centro(0.3), { n: 9, radio: 1.6, tam: 0.26, ms: 950 }) } } return true }
      if (ve('aquaring')) { for (let i = 0; i < 4; i++) this.luego(1 + i * 140, () => m.onda(a.grupo.position, '#7fd0ff', 2.4, 620, true)); for (const p of id === 'lifedew' ? [0, 1] : [+a.pos[1]]) { const y = m.actores[a.pos[0] + p]; if (y) { E.cinta('Agua', y.grupo.position.clone(), y.centro(1.1), { ms: 900, ancho: 0.16, camino: 'ronda', vueltas: 2.5, amplio: Math.max(0.7, y.talla * 0.4) }); C.rocia('Cura', y.centro(0.3), { n: 9, radio: 1.6, tam: 0.26, ms: 950 }) } } return true }
    if (id === 'destinybond' || id === 'curse') { C.rocia('Fantasma', a.centro(0.4), { n: 16, tam: 0.8, radio: 1.6, ms: 1000 }); m.brota(a, 'Fantasma'); return true }
    return this.sello(id, tipo, a)
  }
  sello(id, tipo, a) {
    const pie = a.grupo.position, s = Math.sign(pie.z) || 1, { q, actores } = this.m
    if (id === 'swordsdance') {
      const map = this.E.dibuja('espada', 64, 256, (g) => { g.fillStyle = '#e8f2ff'; g.beginPath(); g.moveTo(32, 4); g.lineTo(46, 34); g.lineTo(43, 176); g.lineTo(21, 176); g.lineTo(18, 34); g.fill(); g.fillStyle = '#9fb8d8'; g.beginPath(); g.moveTo(32, 4); g.lineTo(46, 34); g.lineTo(43, 176); g.lineTo(32, 176); g.fill(); g.fillStyle = '#e0a93a'; g.fillRect(6, 174, 52, 14); g.fillStyle = '#6a3f2a'; g.fillRect(26, 188, 12, 44); g.fillStyle = '#e0a93a'; g.beginPath(); g.arc(32, 238, 10, 0, 7); g.fill() }), { T } = this.m, g = new T.Group(), r = Math.max(0.9, a.talla * 0.62)
      for (let i = 0; i < 5; i++) { const o = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false })); o.renderOrder = 4; g.add(o) }
      this.E.pon(g, 1100, (k, t = 0) => g.children.forEach((o, i) => { const an = (i / 5) * TAU + t * 0.0075, R = r * (k > 0.8 ? 1 - (k - 0.8) * 3.500 : 1), h = a.talla * 0.62; o.position.set(pie.x + Math.cos(an) * R, pie.y + a.talla * (0.3 + 0.35 * Math.min(1, k * 2)), pie.z + Math.sin(an) * R); o.scale.set(h * 0.25, h, 1); o.material.opacity = Math.min(1, k * 6, (1 - k) * 6) }), true); return true
    }
    if (id === 'tailwind') { for (let i = 0; i < Math.max(6, 16 * q.partes); i++) this.luego(i * 45, () => { const y = al(0.2, 2.8), z = pie.z - al(-0.6, 2.5) * s; this.soplo('Volador', this.v(-5.500, y, z + 0.8 * s), this.v(5.500, y + al(0, 0.5), z - 1.2 * s), { ms: 640, ancho: al(0.3, 0.62), sube: 0.15, alfa: 1 }) }); return true }
    if (id === 'trickroom' || id === 'magicroom' || id === 'wonderroom') {
      const { T } = this.m, map = this.m.lienzo(64, 64, (g) => { g.fillStyle = '#ffffff0c'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64) }, 8), P = Object.values(actores).filter(Boolean).map((x) => x.casa || x.grupo.position), z = P.map((p) => p.z), z0 = Math.min(...z) - 2, z1 = Math.max(...z) + 1.5, o = new T.Mesh(new T.BoxGeometry(10, 5, z1 - z0), new T.MeshBasicMaterial({ map, color: this.col(tipo)[0], transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }))
      this.E.luz(o.material, 0.8); o.renderOrder = 2; this.E.pon(o, 1300, (k) => { const h = 1 - (1 - Math.min(1, k * 2.6)) ** 3; o.scale.set(1, Math.max(0.01, h), 1); o.position.set(0, 2.5 * h, (z0 + z1) / 2); o.material.opacity = 0.3 * (k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1) }); this.luego(1350, () => map.dispose()); return true
    }
    return false
  }
}
