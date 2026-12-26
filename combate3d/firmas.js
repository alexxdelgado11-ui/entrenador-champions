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

  // Tira de cara a la cámara. sitio(k, t, x, p) coloca el punto x (0 a 1) en p y devuelve [medio ancho, u de la textura].
  tira(map, { N = 24, ms = 700, alfa = 1, luz = 0.9, color = '#fff', apaga = 0.7 }, sitio) {
    const { T, camara } = this.m, g = new T.BufferGeometry(), P = new Float32Array(N * 6), U = new Float32Array(N * 4), I = []; for (let i = 1; i < N; i++) { const q = i * 2; I.push(q - 2, q - 1, q, q, q - 1, q + 1) }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(I)
    const mat = new T.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }); if (luz) this.E.luz(mat, luz)
    const o = new T.Mesh(g, mat), pts = [...Array(N)].map(() => new T.Vector3()), an = new Array(N), tan = new T.Vector3(), p = new T.Vector3(), s = new T.Vector3(); o.frustumCulled = false; o.renderOrder = 3
    return this.E.pon(o, ms, (k, t = 0) => {
      for (let i = 0; i < N; i++) an[i] = sitio(k, t, i / (N - 1), pts[i])
      for (let i = 0; i < N; i++) {
        tan.subVectors(pts[Math.min(i + 1, N - 1)], pts[Math.max(i - 1, 0)]); p.copy(camara.position).sub(pts[i]); s.crossVectors(tan, p); const l = s.length(), [w, u = i / (N - 1)] = an[i]; const cerca = Math.min(1, p.length() / 4) ** 2 /* pegada a la cámara taparía la pantalla */; s.multiplyScalar(l > 1e-6 ? (w * cerca) / l : 0)
        P.set([pts[i].x + s.x, pts[i].y + s.y, pts[i].z + s.z, pts[i].x - s.x, pts[i].y - s.y, pts[i].z - s.z], i * 6); U.set([u, 0, u, 1], i * 4)
      }
      g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true; mat.opacity = alfa * (k > apaga ? 1 - (k - apaga) / (1 - apaga) : 1)
    })
  }
  // Materia que corre: el borde ondula y se repite sin costura.
  flujo(tipo) {
    const [c1, c2] = this.col(tipo), osc = tipo === 'Fantasma' || tipo === 'Siniestro', t = this.E.dibuja('flujo' + tipo, 256, 64, (g) => {
      for (let x = 0; x < 256; x += 2) {
        const u = (x / 256) * TAU, r = 21 + 5 * Math.sin(u * 2) + 3.500 * Math.sin(u * 5 + 1) + 2 * Math.sin(u * 11 + 2), y = 32 + 3 * Math.sin(u * 3 + 0.6), q = g.createLinearGradient(0, y - r, 0, y + r), n = 0.42 + 0.05 * Math.sin(u * 7)
        for (const [k, c] of [[0, c1 + '00'], [0.16, c1 + 'cc'], [0.3, c1], [n, c2], [0.5, osc ? '#1c0c30' : '#ffffff'], [1 - n, c2], [0.7, c1], [0.84, c1 + 'cc'], [1, c1 + '00']]) q.addColorStop(k, c)
        g.fillStyle = q; g.fillRect(x, 0, 2, 64)
      }
    }); t.wrapS = this.m.T.RepeatWrapping; return t
  }
  // Trazo de viento: varias líneas finas que se afilan por las puntas.
  brisa() { return this.E.dibuja('brisa', 256, 64, (g) => { for (const [y, h, a] of [[32, 9, 'cc'], [18, 4, '88'], [47, 5, '99'], [8, 2, '66'], [57, 2, '66']]) { const q = g.createLinearGradient(0, 0, 256, 0); for (const [k, c] of [[0, '#fff0'], [0.35, '#ffffff' + a], [0.75, '#ffffff' + a], [1, '#fff0']]) q.addColorStop(k, c); g.fillStyle = q; g.beginPath(); g.ellipse(128, y, 126, h / 2 + 1, 0, 0, 7); g.fill() } }) }

  // Llamas, agua, veneno, barro…: sale fino de la boca y se abre hasta cubrir al otro.
  chorro(tipo, de, a, { ms = 900, ancho = 0.75, sale = 0.32, n = 24 } = {}) {
    const eje = a.clone().sub(de), arr = tipo === 'Fuego' ? 0.35 : tipo === 'Agua' ? -0.1 : 0
    for (const [f, e, al1, fase] of [[1, 1, 0.9, 0], [0.43, 1.5, 0.82, 1.7]]) this.tira(this.flujo(tipo), { ms, alfa: al1, luz: fase ? 0.48 : 0, apaga: 0.8 }, (k, t, x, p) => {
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
  barre(tipo, a, x, n = 7) {
    const de = a.centro(0.5), f = x.centro(0.5), d = f.clone().sub(de), l = this.v(d.z, 0, -d.x).normalize(), fin = f.clone().addScaledVector(d, 0.35), q = this.m.q.partes
    for (let i = 0; i < Math.max(4, n * q); i++) this.luego(i * 38, () => { const s = al(-1.3, 1.3), h = al(-0.8, 1); this.soplo(tipo, de.clone().addScaledVector(l, s * 0.5).add(this.v(0, h * 0.4, 0)), fin.clone().addScaledVector(l, s).add(this.v(0, h, 0)), { ancho: al(0.18, 0.42) }) })
    for (let i = 0; i < 26 * q; i++) this.luego(i * 15, () => { const ini = de.clone().addScaledVector(l, al(-1, 1)).add(this.v(0, al(-0.5, 0.8), 0)), g = fin.clone().addScaledVector(l, al(-1.4, 1.4)).add(this.v(0, al(-0.6, 1), 0)); this.C.una(tipo, ini, g.sub(ini).divideScalar(0.52), { ms: 540, tam: al(0.25, 0.6), giro: 6, crece: 0.4 }) })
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
    if (id === 'hurricane' || id === 'whirlpool' || id === 'magmastorm') { for (const x of todos) { this.barre(tipo, a, x, 3); this.embudo(tipo, x.grupo.position, x.alto * 1.5 + 0.8, 1.25 * grande, { ms: 1000, n: 5, ancho: 0.3 }) } return 520 }
    if (id === 'surf' || id === 'muddywater' || id === 'sludgewave') { this.ola(tipo, a, todos, id === 'muddywater' ? ['#7a5a34', '#c9a878'] : null); return 620 }
    if (id === 'explosion' || id === 'selfdestruct' || id === 'mistyexplosion') {
      const hada = id === 'mistyexplosion', c = a.centro(0.5), pie = a.grupo.position, q = hada ? 'Hada' : 'Fuego'; this.E.orbe(q, 640, 7 * grande, (k) => [c, 0.12 + 0.95 * (1 - (1 - k) ** 3)]); this.C.rocia(q, c, { n: 34, fuerza: 3, tam: 0.8, ms: 800 }); this.luego(120, () => { this.C.rocia('Polvo', pie, { n: 16, fuerza: 2.4, tam: 1.3, ms: 1000 }); this.C.rocia('Roca', c, { n: 12, fuerza: 1.6, tam: 0.4, ms: 900 }) }); this.grieta(pie, { r: 3.4, ms: 1600 }); for (const [r, ms] of [[5, 420], [8, 680]]) this.m.onda(pie, '#ffffff', r, ms, true); this.m.temblor = 0.32; return 420
    }
    return 0
  }
  // Una ola de lado a lado que avanza, se alza y rompe. Tiene cuerpo: se ve bien de frente y de costado.
  ola(tipo, a, todos, tinte) {
    const { T } = this.m, [c1, c2] = tinte || this.col(tipo), map = this.E.dibuja('ola' + c1, 256, 256, (g) => { // de abajo atrás (v=0) a la cresta y abajo delante (v=1)
      const q = g.createLinearGradient(0, 256, 0, 0); for (const [k, c] of [[0, c1], [0.28, c1], [0.36, c2], [0.41, '#ffffff'], [0.45, '#ffffff'], [0.52, c2], [0.62, c1], [1, c1]]) q.addColorStop(k, c); g.fillStyle = q; g.fillRect(0, 0, 256, 256)
      g.strokeStyle = c2 + '99'; for (let i = 0; i < 9; i++) { g.lineWidth = 3 + (i % 3) * 2; g.beginPath(); for (let x = 0; x <= 256; x += 8) g.lineTo(x, 6 + i * 30 + 7 * Math.sin((x / 256) * TAU * 2 + i * 1.7)); g.stroke() }
      g.fillStyle = '#ffffff'; for (let x = 0; x < 256; x += 8) for (const y of [152, 143]) { g.beginPath(); g.arc(x + (y % 5), y + 6 * Math.sin(x * 0.9 + y), 4 + 3 * Math.sin(x * 1.7), 0, 7); g.fill() }
    })
    const PERFIL = [[-1.7, 0], [-1.25, 0.22], [-0.8, 0.55], [-0.4, 0.84], [0, 1], [0.38, 1.02], [0.62, 0.88], [0.6, 0.68], [0.36, 0.44], [0.3, 0.2], [0.5, 0]], N = 26, M = PERFIL.length, largo = todos.length > 1 ? 8.500 : 5.500, P = [], U = [], I = []
    for (let i = 0; i < N; i++) { const x = i / (N - 1), h = 2.1 * Math.min(1, Math.sin(x * Math.PI) * 1.9) * (0.92 + 0.08 * Math.sin(i * 1.9)); PERFIL.forEach(([z, y], k) => { P.push((x - 0.5) * largo, y * h, z * (0.45 + 0.27 * h) + 0.14 * Math.sin(i * 1.1)); U.push(x * 2, k / (M - 1)); if (i && k) { const q = i * M + k; I.push(q - M - 1, q - 1, q, q - M - 1, q, q - M) } }) }
    map.wrapS = T.RepeatWrapping; const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); geo.setAttribute('uv', new T.BufferAttribute(new Float32Array(U), 2)); geo.setIndex(I)
    const de = a.grupo.position.clone(), f = todos.reduce((s, x) => s.add(x.grupo.position), this.v(0, 0, 0)).divideScalar(todos.length), d = f.clone().sub(de).setY(0), lado = this.v(d.z, 0, -d.x).normalize(), o = new T.Mesh(geo, new T.MeshBasicMaterial({ map, transparent: true, side: T.DoubleSide, fog: false })); o.rotation.y = Math.atan2(d.x, d.z); o.renderOrder = 2; o.frustumCulled = false
    this.E.pon(o, 1000, (k) => { const q = Math.min(1.25, (k * 1000) / 620); o.scale.set(1, Math.max(0.01, Math.min(1, q * 2.2) * (k > 0.7 ? 1 - ((k - 0.7) / 0.3) ** 1.500 : 1)), 1); o.position.copy(de).addScaledVector(d, 0.14 + 0.86 * q); o.material.opacity = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 0.93 })
    const n = 30 * this.m.q.partes; for (let i = 0; i < n; i++) this.luego((i / n) * 760, () => { const q = Math.min(1.1, (i / n) * 1.22), p = de.clone().addScaledVector(d, 0.2 + 0.88 * q).addScaledVector(lado, al(-0.4, 0.4) * largo).setY(al(1.2, 2.2)); this.C.una(tinte ? 'Tierra' : tipo, p, d.clone().multiplyScalar(0.4).setY(al(0.8, 2.4)), { ms: 560, tam: al(0.2, 0.42), peso: 8 }) })
  }
  apoyo(id, tipo, a) {
    const pie = a.grupo.position, s = Math.sign(pie.z) || 1, { q, actores } = this.m
    if (id === 'swordsdance') {
      const map = this.E.dibuja('espada', 64, 256, (g) => { g.fillStyle = '#e8f2ff'; g.beginPath(); g.moveTo(32, 4); g.lineTo(46, 34); g.lineTo(43, 176); g.lineTo(21, 176); g.lineTo(18, 34); g.fill(); g.fillStyle = '#9fb8d8'; g.beginPath(); g.moveTo(32, 4); g.lineTo(46, 34); g.lineTo(43, 176); g.lineTo(32, 176); g.fill(); g.fillStyle = '#e0a93a'; g.fillRect(6, 174, 52, 14); g.fillStyle = '#6a3f2a'; g.fillRect(26, 188, 12, 44); g.fillStyle = '#e0a93a'; g.beginPath(); g.arc(32, 238, 10, 0, 7); g.fill() }), { T } = this.m, g = new T.Group(), r = Math.max(0.9, a.talla * 0.62)
      for (let i = 0; i < 5; i++) { const o = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false })); o.renderOrder = 4; g.add(o) }
      this.E.pon(g, 1100, (k, t = 0) => g.children.forEach((o, i) => { const an = (i / 5) * TAU + t * 0.0075, R = r * (k > 0.8 ? 1 - (k - 0.8) * 3.500 : 1), h = a.talla * 0.62; o.position.set(pie.x + Math.cos(an) * R, pie.y + a.talla * (0.3 + 0.35 * Math.min(1, k * 2)), pie.z + Math.sin(an) * R); o.scale.set(h * 0.25, h, 1); o.material.opacity = Math.min(1, k * 6, (1 - k) * 6) }), true); return true
    }
    if (id === 'tailwind') { for (let i = 0; i < Math.max(6, 16 * q.partes); i++) this.luego(i * 45, () => { const y = al(0.2, 2.8), z = pie.z - al(-0.6, 2.5) * s; this.soplo('Volador', this.v(-5.500, y, z + 0.8 * s), this.v(5.500, y + al(0, 0.5), z - 1.2 * s), { ms: 640, ancho: al(0.3, 0.62), sube: 0.15, alfa: 1 }) }); return true }
    if (id === 'trickroom' || id === 'magicroom' || id === 'wonderroom') {
      const { T } = this.m, map = this.m.lienzo(64, 64, (g) => { g.fillStyle = '#ffffff22'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64) }, 8), P = Object.values(actores).filter(Boolean).map((x) => x.casa || x.grupo.position), z = P.map((p) => p.z), z0 = Math.min(...z) - 2, z1 = Math.max(...z) + 1.5, o = new T.Mesh(new T.BoxGeometry(10, 5, z1 - z0), new T.MeshBasicMaterial({ map, color: this.col(tipo)[0], transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }))
      this.E.luz(o.material, 0.8); o.renderOrder = 2; this.E.pon(o, 1300, (k) => { const h = 1 - (1 - Math.min(1, k * 2.6)) ** 3; o.scale.set(1, Math.max(0.01, h), 1); o.position.set(0, 2.5 * h, (z0 + z1) / 2); o.material.opacity = 0.6 * (k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1) }); this.luego(1350, () => map.dispose()); return true
    }
    return false
  }
}
