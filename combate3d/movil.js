// Vista del móvil: campo de hierba y cámara tranquila detrás de los tuyos, como en los juegos de 3DS. Aquí no hay nada del coliseo.
import { ambiente } from './ambiente.js'
import { Mundo, al, lim } from './escena3d.js'
const PUESTOS = { p0: [-1.02, 2.35, Math.PI - 0.16], p1: [1.18, 2.35, Math.PI + 0.12], r0: [-1.45, -4.5, 0.14], r1: [1.6, -4.9, -0.18] }

export function crear(op) {
  const m = new Mundo({ ...op, puestos: PUESTOS, oscuro: false }), { T, escena, q } = m, L = (c, o) => new T.MeshLambertMaterial({ color: c, ...o })
  m.topeAncho = 2.5 // en vertical, uno con las alas abiertas se saldría de la pantalla
  m.pinta.setClearColor('#8fd0ff'); escena.fog = new T.Fog('#bfe4f7', 26, 90)
  m.sol.color.set('#fff3d8'); m.sol.intensity = 2.7; m.sol.position.set(-6, 11, 5); m.cielo.color.set('#dff1ff'); m.cielo.groundColor.set('#7fae5a'); m.cielo.intensity = 1.75
  // Cielo
  const cielo = new T.Mesh(new T.SphereGeometry(150, 20, 12), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, map: m.lienzo(8, 256, (g) => { const r = g.createLinearGradient(0, 0, 0, 256); r.addColorStop(0, '#2f8fe8'); r.addColorStop(0.38, '#7cc6fb'); r.addColorStop(0.5, '#e2f5ff'); r.addColorStop(1, '#bfe4f7'); g.fillStyle = r; g.fillRect(0, 0, 8, 256) }) })); escena.add(cielo); m.fondo = cielo.material
  // Suelo pintado aquí mismo: no se descarga ninguna textura.
  const hierba = m.lienzo(512, 512, (g) => {
    g.fillStyle = '#69b445'; g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? '#7cc4522a' : '#4f98362a'; g.beginPath(); g.ellipse(al(0, 512), al(0, 512), al(20, 70), al(14, 46), al(0, 3), 0, 7); g.fill() }
    for (let i = 0; i < 2600; i++) { const x = al(0, 512), y = al(0, 512); g.strokeStyle = ['#8fd45f66', '#4a913166', '#a6e07055'][i % 3]; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + al(-3, 3), y - al(4, 10)); g.stroke() }
  }, 14)
  const suelo = new T.Mesh(new T.CircleGeometry(70, 40), L('#fff', { map: hierba })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; escena.add(suelo)
  // Dos círculos de combate marcados en el suelo
  const marca = m.lienzo(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 20, 128, 128, 126); r.addColorStop(0, '#e8dca0b0'); r.addColorStop(0.72, '#dccb8a90'); r.addColorStop(1, '#c9b87000'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#fff8dcc0'; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.stroke() })
  for (const [z, r] of [[2.35, 5.8], [-4.7, 6.6]]) { const c = new T.Mesh(m.geo.plano, new T.MeshLambertMaterial({ map: marca, transparent: true, depthWrite: false })); c.rotation.x = -Math.PI / 2; c.position.set(0, 0.012, z); c.scale.set(r, r * 0.62, 1); c.receiveShadow = true; escena.add(c) }
  // Muchas copias de una pieza en una sola orden de dibujo
  const copias = (geo, mat, n, pon, sombra) => { const x = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < n; i++) { o.rotation.set(0, 0, 0); o.scale.setScalar(1); const tono = pon(o, i); o.updateMatrix(); x.setMatrixAt(i, o.matrix); x.setColorAt(i, c.set(tono || '#fff')) } x.castShadow = !!sombra; escena.add(x); return x }
  // Matas de hierba que se mueven con el viento
  const mata = new T.BufferGeometry(), v = []; for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.05; v.push(x - 0.02, 0, 0, x + 0.02, 0, 0, x * 2.1, 0.2 + 0.07 * (i % 2), 0.02 * i) } mata.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); mata.setAttribute('normal', new T.BufferAttribute(new Float32Array(v.length).map((_, i) => +(i % 3 === 1)), 3))
  const viento = L('#fff', { side: T.DoubleSide }); viento.onBeforeCompile = (s) => { s.uniforms.uT = m.tiempo; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.x+=sin(uT*2.+instanceMatrix[3].x*1.7+instanceMatrix[3].z)*.35*position.y;') }
  const matas = copias(mata, viento, Math.round(900 * q.adorno), (o) => { let x, z; do { x = al(-11, 11); z = al(-13, 5) } while (Math.abs(x) < 3 && (Math.abs(z - 2.35) < 1.6 || Math.abs(z + 4.7) < 1.9)); o.position.set(x, 0, z); o.rotation.y = al(-0.7, 0.7); o.scale.setScalar(al(0.8, 1.7)); return ['#7ccf4f', '#59a83c', '#9be068'][(Math.random() * 3) | 0] })
  copias(new T.IcosahedronGeometry(0.055, 0), L('#fff'), Math.round(90 * q.adorno), (o) => { o.position.set(al(-10, 10), 0.17, al(-14, -7)); return ['#fff', '#ffd94a', '#ff9ac0'][(Math.random() * 3) | 0] })
  // Árboles, rocas, pared de piedra y cascada
  const arboles = [...Array(26)].map((_, i) => { const lado = i % 2 ? 1 : -1; return [lado * al(6.5, 21), al(-22, -9), al(1.5, 2.4)] })
  copias(new T.CylinderGeometry(0.2, 0.32, 2, 6), L('#fff'), arboles.length, (o, i) => { const [x, z, e] = arboles[i]; o.position.set(x, e, z); o.scale.setScalar(e); return '#7a5636' })
  const copa = new T.IcosahedronGeometry(1, 1)
  copias(copa, L('#fff', { flatShading: true }), arboles.length * 3, (o, i) => { const [x, z, e] = arboles[(i / 3) | 0], n = i % 3; o.position.set(x + (n - 1) * 0.75 * e, (2.1 + (n === 1 ? 0.8 : 0)) * e, z + al(-0.3, 0.3)); o.scale.setScalar(e * al(0.95, 1.2)); return ['#3f9a3c', '#58b549', '#348a40'][n] })
  copias(copa, L('#fff', { flatShading: true }), 34, (o, i) => { const s = i % 2 ? 1 : -1; o.position.set(s * al(4.6, 13), 0.1, al(-10.5, -8.2)); o.scale.set(al(0.4, 0.9), al(0.3, 0.7), al(0.4, 0.8)); o.rotation.y = al(0, 3); return i % 3 ? '#4faa45' : '#a9a49a' })
  copias(new T.IcosahedronGeometry(1, 0), L('#fff', { flatShading: true }), 26, (o, i) => { o.position.set(-34 + i * 2.7, al(-1, 1), al(-37, -33)); o.scale.set(al(3, 4.5), al(4, 8.5), 4); o.rotation.set(al(-0.2, 0.2), al(0, 3), 0); return ['#a59b8c', '#b7ad9c', '#948b7f'][i % 3] })
  const agua = m.lienzo(64, 128, (g) => { g.fillStyle = '#d8f2ff'; g.fillRect(0, 0, 64, 128); for (let i = 0; i < 46; i++) { g.fillStyle = i % 2 ? '#9fd8fb' : '#fff'; g.fillRect(al(0, 64), al(-20, 128), al(1, 4), al(20, 70)) } }); agua.wrapS = agua.wrapT = T.RepeatWrapping
  const cascada = new T.Mesh(new T.PlaneGeometry(2.8, 8), new T.MeshBasicMaterial({ map: agua })); cascada.position.set(6.5, 3.4, -28.6); escena.add(cascada)
  // Nubes
  const nube = m.lienzo(128, 64, (g) => { for (const [x, y, r] of [[40, 40, 22], [64, 30, 27], [90, 40, 21], [64, 46, 20]]) { const d = g.createRadialGradient(x, y, 2, x, y, r); d.addColorStop(0, '#fff'); d.addColorStop(0.7, '#ffffffd0'); d.addColorStop(1, '#fff0'); g.fillStyle = d; g.fillRect(0, 0, 128, 64) } })
  const nubes = [[-26, 25, 24], [14, 31, 30], [34, 22, 20], [-6, 38, 26]].map(([x, y, e]) => { const s = new T.Sprite(new T.SpriteMaterial({ map: nube, fog: false, depthWrite: false })); s.position.set(x, y, -80); s.scale.set(e, e / 2, 1); escena.add(s); return s })
  m.adornos.push((dt, t) => { agua.offset.y = t * 0.55; nubes.forEach((n, i) => { n.position.x += dt * 0.0003 * (1 + i * 0.3) }) })
  m.radioSuelo = 16; m.sitioSol = [-7, 13, -40]; ambiente(m)

  // ---- Cámara: casi fija. Acompaña un poco al que actúa, se acerca al golpe y vuelve. Nunca gira ni corta ----
  const base = new T.Vector3(), mira = new T.Vector3(), ojo = new T.Vector3(), blanco = new T.Vector3(); let foco = null, cerca = 0, hacia = 0, rap = 4, desde = 0, dura = 9
  m.encuadra = (w, h) => { const r = w / h, alto = lim((1.05 - r) / 0.5, 0, 1); m.camara.fov = 38 + 8 * alto; base.set(0.1, 3.5 + 0.75 * alto, 7.9 + 1.5 * alto); mira.set(0, 0.75 - 0.15 * alto, -1.1); if (r > 1.3) { base.set(0.6, 2.9, 7.6); m.camara.fov = 36 } }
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
