// Vista del móvil: campo de hierba y cámara tranquila detrás de los tuyos, como en los juegos de 3DS. Aquí no hay nada del coliseo.
import { ambiente } from './ambiente.js'
import { entrenadores } from './entrenadores.js'
import { Mundo, al, lim } from './escena3d.js'
const PUESTOS = { p0: [-0.8, 2.35, Math.PI - 0.16], p1: [0.98, 2.35, Math.PI + 0.12], r0: [-1.45, -4.5, 0.14], r1: [1.6, -4.9, -0.18] }

export function crear(op) {
  const m = new Mundo({ ...op, puestos: PUESTOS, oscuro: false }), { T, escena, q } = m, L = (c, o) => new T.MeshLambertMaterial({ color: c, ...o })
  m.topeAncho = 2.25; m.topeCerca = 1.85; m.alzaCara = 0.24 /* la cámara está alta: los rivales levantan la cara hacia ella */ // en vertical, uno con las alas abiertas se saldría de la pantalla
  m.pinta.setClearColor('#8fd0ff'); escena.fog = new T.Fog('#a8dca0', 24, 95)
  m.sol.color.set('#fff3d8'); m.sol.intensity = 2.9; m.sol.position.set(-6, 11, 5); m.cielo.color.set('#dff1ff'); m.cielo.groundColor.set('#7fae5a'); m.cielo.intensity = 1.75
  // En vertical el campo es pequeño: se dibuja a más resolución que en el ordenador por el mismo coste.
  if (q.px === 1.5) m.q = { ...q, px: 2 }
  const fijo = (sem) => () => ((sem = (sem * 16807) % 2147483647) - 1) / 2147483646, az = fijo(77), en = (a, b) => a + az() * (b - a) // el paisaje es siempre el mismo
  // Paisaje: cielo, nubes, montañas y bosque pintados en una sola banda alrededor. Una orden de dibujo.
  const banda = m.lienzo(2048, 512, (g, w, h) => {
    const r = g.createLinearGradient(0, 0, 0, h * 0.8); for (const [k, c] of [[0, '#2a86e6'], [0.45, '#6fbdf8'], [0.8, '#c9eafe'], [1, '#eefaff']]) r.addColorStop(k, c); g.fillStyle = r; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 9; i++) { const x = (i + en(0.1, 0.8)) * (w / 9), y = en(40, 190), e = en(0.6, 1.25); for (const [c, dy] of [['#d3e9fb', 7], ['#ffffff', 0]]) { g.fillStyle = c; g.beginPath(); for (const [a, b, q2] of [[-62, 6, 24], [-32, -10, 32], [6, -20, 38], [42, -6, 29], [70, 8, 20]]) { g.moveTo(x + a * e + q2 * e, y + (b + dy) * e); g.arc(x + a * e, y + (b + dy) * e, q2 * e, 0, 7) } g.rect(x - 78 * e, y + (dy - 2) * e, 160 * e, 28 * e); g.fill() } }
    const sierra = (base, alto, paso, c1, c2, nieve) => { const P = []; for (let x = -paso; x <= w + paso; x += paso) P.push([x + en(-paso * 0.2, paso * 0.2), base - alto * en(0.45, 1)]); P[P.length - 1] = [w + P[1][0], P[1][1]]; const l = g.createLinearGradient(0, base - alto, 0, base); l.addColorStop(0, c1); l.addColorStop(1, c2); g.fillStyle = l; g.beginPath(); g.moveTo(0, h); P.forEach((p, i) => { if (i) { const o = P[i - 1]; g.lineTo((o[0] + p[0]) / 2, Math.max(o[1], p[1]) + alto * 0.34) } g.lineTo(...p) }); g.lineTo(w, h); g.fill()
      for (const [x, y] of P) { g.fillStyle = '#0a2a5a1f'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + paso * 0.5, y + alto * 0.62); g.lineTo(x + paso * 0.08, y + alto * 0.5); g.fill(); if (nieve) { g.fillStyle = '#ffffffe0'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + paso * 0.13, y + alto * 0.17); g.lineTo(x + paso * 0.05, y + alto * 0.13); g.lineTo(x, y + alto * 0.21); g.lineTo(x - paso * 0.06, y + alto * 0.13); g.lineTo(x - paso * 0.13, y + alto * 0.17); g.fill() } } }
    sierra(392, 150, 170, '#7fa9d8', '#cfe6f7', true); sierra(400, 84, 120, '#6fa99a', '#a9d3b4', false)
    for (const [y0, c, c2, t] of [[402, '#4f9a5c', '#7cc074', 17], [420, '#3a8a44', '#63b356', 23]]) for (let x = -20; x < w - 24; x += t * 0.72) { const y = y0 + en(-8, 5), k = t * en(0.8, 1.25); for (const X of [0, x < 40 ? w : -w]) { g.fillStyle = c; g.beginPath(); g.arc(x + X, y, k, 0, 7); g.rect(x + X - k, y, k * 2, 130); g.fill(); g.fillStyle = c2; g.beginPath(); g.arc(x + X - k * 0.24, y - k * 0.3, k * 0.56, 0, 7); g.fill() } }
  })
  banda.wrapS = T.RepeatWrapping; banda.repeat.x = 2
  const cielo = new T.Mesh(new T.CylinderGeometry(78, 78, 62, 40, 1, true), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, map: banda })); cielo.position.y = 19.5; escena.add(cielo); m.fondo = cielo.material
  // Césped: briznas nítidas que se repiten sin costura y, encima, manchas grandes de luz para que no se note la repetición.
  const hierba = m.lienzo(512, 512, (g) => {
    g.fillStyle = '#6abb47'; g.fillRect(0, 0, 512, 512); g.lineCap = 'round'
    for (let i = 0; i < 1500; i++) { const x = en(0, 512), y = en(0, 512), a = en(6, 15), d = en(-4, 4); g.strokeStyle = ['#7bcb55', '#58a83c', '#8ad863', '#62b242'][i & 3]; g.lineWidth = en(1.6, 3); for (const [X, Y] of [[0, 0], [x > 490 ? -512 : 0, y < 20 ? 512 : 0]]) { g.beginPath(); g.moveTo(x + X, y + Y); g.quadraticCurveTo(x + X + d * 0.3, y + Y - a * 0.6, x + X + d, y + Y - a); g.stroke() } }
  }, 30); hierba.anisotropy = 8
  const suelo = new T.Mesh(new T.CircleGeometry(76, 40), L('#fff', { map: hierba })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; escena.add(suelo)
  const luces = new T.Mesh(new T.PlaneGeometry(46, 46), L('#fff', { transparent: true, depthWrite: false, map: m.lienzo(256, 256, (g) => { for (let i = 0; i < 60; i++) { const x = en(0, 256), y = en(0, 256), k = en(14, 44), d = g.createRadialGradient(x, y, 0, x, y, k); d.addColorStop(0, i % 2 ? '#c9f07a55' : '#2f7a2f3d'); d.addColorStop(1, i % 2 ? '#c9f07a00' : '#2f7a2f00'); g.fillStyle = d; g.fillRect(x - k, y - k, k * 2, k * 2) } }) })); luces.rotation.x = -Math.PI / 2; luces.position.set(0, 0.006, -5); luces.receiveShadow = true; escena.add(luces)
  // Los dos círculos de combate: tierra apisonada con el borde comido por la hierba, línea blanca y la Poké Ball en el centro.
  const marca = m.lienzo(1024, 640, (g) => {
    g.scale(1, 0.625); const borde = (r, t) => { g.beginPath(); for (let i = 0; i <= 90; i++) { const a = (i / 90) * 6.283, k = r + (i % 90 ? en(-t, t) : 0); g.lineTo(512 + Math.cos(a) * k, 512 + Math.sin(a) * k) } g.closePath() }
    g.fillStyle = '#4c983588'; borde(498, 12); g.fill(); const d = g.createRadialGradient(512, 440, 60, 512, 512, 490); d.addColorStop(0, '#f2e3b0'); d.addColorStop(0.7, '#e4cf94'); d.addColorStop(1, '#cbb075'); g.fillStyle = d; borde(478, 9); g.fill()
    for (let i = 0; i < 420; i++) { const a = en(0, 6.28), r = 465 * Math.sqrt(az()); g.fillStyle = i % 3 ? '#b99a5e3a' : '#fff6d566'; g.beginPath(); g.ellipse(512 + Math.cos(a) * r, 512 + Math.sin(a) * r, en(2, 9), en(2, 5), 0, 0, 7); g.fill() }
    g.strokeStyle = '#ffffffeb'; g.lineWidth = 13; g.beginPath(); g.arc(512, 512, 408, 0, 7); g.stroke(); g.strokeStyle = '#ffffff8c'; g.lineWidth = 9; g.beginPath(); g.moveTo(106, 512); g.lineTo(440, 512); g.moveTo(584, 512); g.lineTo(918, 512); g.stroke(); g.beginPath(); g.arc(512, 512, 72, 0, 7); g.stroke()
  }); marca.anisotropy = 8
  for (const [z, r] of [[2.35, 6], [-4.7, 6.8]]) { const c = new T.Mesh(m.geo.plano, new T.MeshLambertMaterial({ map: marca, transparent: true, depthWrite: false })); c.rotation.x = -Math.PI / 2; c.position.set(0, 0.012, z); c.scale.set(r, r * 0.62, 1); c.receiveShadow = true; escena.add(c) }
  // Muchas copias de una pieza en una sola orden de dibujo
  const copias = (geo, mat, n, pon, sombra) => { const x = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < n; i++) { o.rotation.set(0, 0, 0); o.scale.setScalar(1); const tono = pon(o, i); o.updateMatrix(); x.setMatrixAt(i, o.matrix); x.setColorAt(i, c.set(tono || '#fff')) } x.castShadow = !!sombra; escena.add(x); return x }
  // Matas de hierba que se mueven con el viento
  const mata = new T.BufferGeometry(), v = []; for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.05; v.push(x - 0.02, 0, 0, x + 0.02, 0, 0, x * 2.1, 0.2 + 0.07 * (i % 2), 0.02 * i) } mata.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); mata.setAttribute('normal', new T.BufferAttribute(new Float32Array(v.length).map((_, i) => +(i % 3 === 1)), 3))
  const viento = L('#fff', { side: T.DoubleSide }); viento.onBeforeCompile = (s) => { s.uniforms.uT = m.tiempo; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.x+=sin(uT*2.+instanceMatrix[3].x*1.7+instanceMatrix[3].z)*.35*position.y;') }
  copias(mata, viento, Math.round(1000 * q.adorno), (o, i) => { let x, z; do { x = al(-11, 11); z = al(-13, 5) } while (((x / 3.05) ** 2 + ((z - 2.35) / 1.9) ** 2) < 1 || ((x / 3.45) ** 2 + ((z + 4.7) / 2.15) ** 2) < 1); if (i % 4 === 0) { const a = al(0, 6.283), c = i % 8 ? [2.35, 3.06, 1.9] : [-4.7, 3.46, 2.15], k = al(1, 1.09); x = Math.cos(a) * c[1] * k; z = c[0] + Math.sin(a) * c[2] * k } o.position.set(x, 0, z); o.rotation.y = al(-0.7, 0.7); o.scale.setScalar(al(0.7, i % 4 ? 1.6 : 1.05)); return ['#86d95a', '#5fb343', '#a6ea74', '#74c94f'][i & 3] })
  // Flores: tallo corto y cinco pétalos en una pieza
  const flor = new T.BufferGeometry(), fv = []; for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283, b = a + 0.62; fv.push(0, 0.2, 0, Math.cos(a) * 0.075, 0.215, Math.sin(a) * 0.075, Math.cos(b) * 0.075, 0.215, Math.sin(b) * 0.075) } flor.setAttribute('position', new T.BufferAttribute(new Float32Array(fv), 3)); flor.setAttribute('normal', new T.BufferAttribute(new Float32Array(fv.length).map((_, i) => +(i % 3 === 1)), 3))
  copias(flor, new T.MeshBasicMaterial({ side: T.DoubleSide }), Math.round(150 * q.adorno), (o, i) => { const s = i % 2 ? 1 : -1; o.position.set(s * al(3.6, 10), 0.02, al(-13, 1)); if (i % 5 === 0) o.position.set(al(-9, 9), 0.02, al(-13.5, -8.2)); o.rotation.set(0.35, al(0, 6), 0); o.scale.setScalar(al(1.1, 1.9)); return ['#ffffff', '#ffd94a', '#ff8fb8', '#b9a0ff'][i & 3] })
  // Árboles redondos de dos tonos, arbustos y rocas
  const arboles = [...Array(22)].map((_, i) => { const l = i % 2 ? 1 : -1; return [l * en(6.2, 19), en(-25, -13), en(1.25, 1.95)] })
  copias(new T.CylinderGeometry(0.18, 0.34, 2, 7), L('#fff'), arboles.length, (o, i) => { const [x, z, e] = arboles[i]; o.position.set(x, e, z); o.scale.setScalar(e); return '#8a5f3c' }, true)
  const copa = new T.IcosahedronGeometry(1, 2)
  copias(copa, L('#fff', { emissive: '#1d4a1a' }), arboles.length * 4, (o, i) => { const [x, z, e] = arboles[(i / 4) | 0], n = i % 4; o.position.set(x + [0, -0.72, 0.74, -0.16][n] * e, [2.15, 1.95, 2.02, 2.95][n] * e, z + [0.1, -0.1, 0.05, 0.25][n] * e); o.scale.set(e * [1.12, 0.88, 0.86, 0.82][n], e * [0.98, 0.78, 0.76, 0.7][n], e * 0.92); return ['#44a144', '#3c9440', '#4aab48', '#7bcb58'][n] }, true)
  copias(copa, L('#fff', { emissive: '#1d4a1a' }), 40, (o, i) => { const s = i % 2 ? 1 : -1; o.position.set(s * en(4.4, 14), 0.12, en(-11.5, -8.8)); o.scale.set(en(0.5, 1), en(0.36, 0.7), en(0.45, 0.8)); return i % 3 ? '#54b148' : '#79c957' })
  copias(new T.IcosahedronGeometry(1, 1), L('#fff', { flatShading: true, emissive: '#2c2a26' }), 16, (o, i) => { const s = i % 2 ? 1 : -1, c = i > 9; o.position.set(c ? 9.5 + (i - 12.5) * 2.3 : s * en(3.9, 7), c ? 0.8 : 0.05, c ? -29 : en(-9, 0.5)); o.scale.set(...(c ? [1.7, en(2.4, 4.2), 1.8] : [en(0.16, 0.42), en(0.12, 0.3), en(0.16, 0.36)])); o.rotation.set(en(-0.2, 0.2), en(0, 3), 0); return ['#b9b2a4', '#a49d90', '#cbc5b8'][i % 3] }, true)
  const agua = m.lienzo(64, 128, (g) => { g.fillStyle = '#d8f2ff'; g.fillRect(0, 0, 64, 128); for (let i = 0; i < 46; i++) { g.fillStyle = i % 2 ? '#9fd8fb' : '#fff'; g.fillRect(al(0, 64), al(-20, 128), al(1, 4), al(20, 70)) } }); agua.wrapS = agua.wrapT = T.RepeatWrapping
  const cascada = new T.Mesh(new T.PlaneGeometry(1.7, 3.8), new T.MeshBasicMaterial({ map: agua })); cascada.position.set(9.4, 1.5, -27); escena.add(cascada)
  m.adornos.push((dt, t) => { agua.offset.y = t * 0.55; banda.offset.x = t * 0.00012 })
  m.radioSuelo = 16; m.sitioSol = [-7, 13, -40]; ambiente(m)

  // Los entrenadores solo salen al empezar, para lanzar la Poké Ball, y al acabar. Pequeños y sin tapar a nadie.
  m.entrenadores = entrenadores(m, { p: [0.1, 3.1], r: [0.1, -6.6], talla: 1.45, aRatos: true })

  // ---- Cámara: casi fija. Acompaña un poco al que actúa, se acerca al golpe y vuelve. Nunca gira ni corta ----
  const base = new T.Vector3(), mira = new T.Vector3(), ojo = new T.Vector3(), blanco = new T.Vector3(); let foco = null, cerca = 0, hacia = 0, rap = 4, desde = 0, dura = 9
  m.encuadra = (w, h) => { const r = w / h, alto = lim((1.05 - r) / 0.5, 0, 1); m.camara.fov = 38 + 8 * alto; base.set(0.1, 3.4 + 0.55 * alto, 7.9 + 1.5 * alto); mira.set(0, 0.75 - 0.15 * alto, -1.1); if (r > 1.3) { base.set(0.6, 2.9, 7.6); m.camara.fov = 36 } }
  // [cuánto se acerca, cuánto mira hacia él, rapidez, cuánto dura]
  const PLANOS = { prepara: [0.04, 0.12, 3.5, 9], viaje: [0.05, 0.14, 4, 9], lanza: [0.04, 0.12, 4, 9], impacto: [0.17, 0.3, 9, 0.34], cae: [0.13, 0.26, 3.5, 1.4], mega: [0.24, 0.42, 4, 9], apoyo: [0.07, 0.16, 4, 0.8], retira: [0.05, 0.12, 4, 9] }
  m.plano = (que, a) => { const p = PLANOS[que]; if (!p || !a) { foco = null; rap = 3; return } foco = a; [cerca, hacia, rap, dura] = p; if (a.pos[0] === 'p') cerca *= 0.6; desde = m.tiempo.value } // los tuyos ya están cerca
  let primero = true
  m.mueveCamara = (dt, t) => {
    ojo.copy(base); blanco.copy(mira)
    if (!m.quieto) { ojo.x += Math.sin(t * 0.25) * 0.22; if (foco && t - desde < dura) { const c = foco.centro(0.5); blanco.lerp(c, hacia); ojo.lerp(c, cerca) } else if (foco) rap = 3.2 }
    if (primero) { m.ojo.copy(ojo); m.blanco.copy(blanco); primero = false }
    m.lleva(dt, ojo, blanco, rap)
  }
  return m
}
