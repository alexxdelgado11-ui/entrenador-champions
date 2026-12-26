// Vista del ordenador: coliseo con grada llena, pantalla gigante y cámara de retransmisión. Dos escenarios. Aquí no hay nada del campo del móvil.
import { CONTACTO } from './ataques.js'
import { ambiente } from './ambiente.js'
import { Mundo, al } from './escena3d.js'
import { entrenadores } from './entrenadores.js'
import { acabado, flashes, golpes, particula, piel, publico, reflejo } from './pc-luz.js'
export const ESCENARIOS = { neon: 'Coliseo nocturno', piedra: 'Coliseo al atardecer' }
const PUESTOS = { p0: [-1.7, 4.3, Math.PI - 0.1], p1: [1.7, 3.7, Math.PI + 0.1], r0: [-1.7, -3.9, 0.1], r1: [1.7, -4.4, -0.1] }

export function crear(op) {
  const neon = op.escenario !== 'piedra', m = new Mundo({ ...op, puestos: PUESTOS, oscuro: neon }), { T, escena, q } = m, bueno = m.calidad !== 'baja', TAU = Math.PI * 2
  const S = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, side: T.DoubleSide, ...o })
  // Lo que da luz pasa de 1 para que el acabado lo haga resplandecer.
  const B = (c, x = 1, o) => { const b = new T.MeshBasicMaterial({ color: c, ...o }); b.color.multiplyScalar(bueno ? x : 1); return b }
  const pon = (g, mat, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, mat); o.position.set(x, y, z); escena.add(o); return o }
  const copias = (geo, mat, n, fn) => { const x = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < n; i++) { o.rotation.set(0, 0, 0); o.scale.setScalar(1); const t = fn(o, i); o.updateMatrix(); x.setMatrixAt(i, o.matrix); if (t) x.setColorAt(i, c.set(t)) } x.frustumCulled = false; escena.add(x); return x }
  const aro = (r, y, g, c, x) => { const o = pon(new T.TorusGeometry(r, g, 6, 110), B(c, x, { fog: false }), 0, y); o.rotation.x = Math.PI / 2; return o }

  // Luces: una principal que hace sombra y dos por detrás que recortan la silueta.
  const contra = (c, i, x, y, z) => { const l = new T.DirectionalLight(c, i); l.position.set(x, y, z); escena.add(l) }
  if (neon) { m.sol.color.set('#fffaf4'); m.sol.intensity = 3.9; m.sol.position.set(6, 12, 5); m.cielo.color.set('#a58cff'); m.cielo.groundColor.set('#6a2fd0'); m.cielo.intensity = 0.55; contra('#b86bff', 1.5, -9, 5, -7); contra('#5f9bff', 1.2, -6, 4, 10); escena.fog = new T.Fog('#1a0d3c', 30, 130) }
  else { m.sol.color.set('#ffdcb4'); m.sol.intensity = 4; m.sol.position.set(8, 7, -5); m.cielo.color.set('#f4dcd6'); m.cielo.groundColor.set('#9a6a4a'); m.cielo.intensity = 1.1; contra('#ffa066', 1.3, -9, 4, -6); contra('#9fb0ff', 1.1, -4, 6, 9); escena.fog = new T.Fog('#e89a6a', 45, 180) }
  // Luz de relleno que acompaña a la cámara: las caras no se quedan a oscuras.
  const relleno = new T.DirectionalLight(neon ? '#f4eeff' : '#fff0dc', neon ? 1.5 : 0.7); escena.add(relleno, relleno.target)
  m.pinta.shadowMap.type = T.PCFSoftShadowMap; if (m.sol.shadow) { const s = m.sol.shadow.camera; s.left = s.bottom = -8.5; s.right = s.top = 8.5; if (m.calidad === 'alta') m.sol.shadow.mapSize.set(2048, 2048); m.sol.shadow.radius = 4 }

  // Cielo
  m.fondo = pon(new T.SphereGeometry(190, 32, 18), B('#fff', 1, { side: T.BackSide, fog: false, map: m.lienzo(neon ? 1024 : 512, 512, (g, w, h) => {
    const r = g.createLinearGradient(0, 0, 0, h); for (const [k, c] of neon ? [[0, '#05020f'], [0.35, '#120732'], [0.49, '#4a1c94'], [0.56, '#1a0d3c'], [1, '#0a0520']] : [[0, '#3f4394'], [0.25, '#9a5a90'], [0.4, '#ec7f52'], [0.49, '#ffd08a'], [0.53, '#e89a6a'], [1, '#7a4a3a']]) r.addColorStop(k, c)
    g.fillStyle = r; g.fillRect(0, 0, w, h)
    if (neon) for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(255,255,255,${al(0.2, 0.95)})`; g.fillRect(al(0, w), al(0, h * 0.46), al(0.6, 1.8), al(0.6, 1.8)) }
    else for (let i = 0; i < 34; i++) { g.fillStyle = ['#ffb98a55', '#ff8a7a44', '#ffe0b055'][i % 3]; g.beginPath(); g.ellipse(al(0, w), al(h * 0.22, h * 0.46), al(30, 90), al(3, 9), 0, 0, 7); g.fill() }
  }) })).material

  // Suelo pulido: dibujo, luz de los aros y, encima, el reflejo de lo que hay sobre él
  const aroD = (g, r, a, col) => { g.strokeStyle = col; g.lineWidth = a; g.beginPath(); g.arc(512, 512, r, 0, 7); g.stroke() }
  const base = m.lienzo(1024, 1024, (g) => {
    const c = 512
    if (neon) {
      g.fillStyle = '#120b26'; g.fillRect(0, 0, 1024, 1024)
      for (let r = 512; r > 40; r -= 58) { const n = Math.max(6, Math.round(r / 26)); for (let i = 0; i < n; i++) { const a = ((i + (r % 4) / 4) / n) * TAU; g.fillStyle = ['#17102e', '#1d1438', '#120c26', '#211642'][(Math.random() * 4) | 0]; g.beginPath(); g.arc(c, c, r, a, a + TAU / n); g.arc(c, c, Math.max(0, r - 58), a + TAU / n, a, true); g.fill(); g.strokeStyle = '#080414'; g.lineWidth = 3; g.stroke() } }
    } else {
      g.fillStyle = '#a3836b'; g.fillRect(0, 0, 1024, 1024)
      for (let r = 512; r > 30; r -= 43) { const n = Math.max(8, Math.round(r / 13)); for (let i = 0; i < n; i++) { const a = ((i + (r % 2) / 2) / n) * TAU; g.fillStyle = ['#b0917a', '#a3836b', '#bd9f86', '#967760', '#ab8b72'][(Math.random() * 5) | 0]; g.beginPath(); g.arc(c, c, r, a, a + TAU / n); g.arc(c, c, Math.max(0, r - 43), a + TAU / n, a, true); g.fill(); g.strokeStyle = '#5c4636'; g.lineWidth = 3; g.stroke() } }
      aroD(g, 330, 12, '#ecd09a'); aroD(g, 120, 9, '#ecd09a')
    }
    // Desgaste: manchas y rayas finas para que no parezca plástico
    for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? '#ffffff07' : '#0000000d'; g.beginPath(); g.ellipse(al(0, 1024), al(0, 1024), al(10, 70), al(5, 30), al(0, 3), 0, 7); g.fill() }
    for (let i = 0; i < 240; i++) { const x = al(0, 1024), y = al(0, 1024), a = al(0, 6.3), l = al(10, 60); g.strokeStyle = '#ffffff0b'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke() }
  })
  const brilla = neon ? m.lienzo(1024, 1024, (g) => {
    const c = 512; g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.shadowColor = '#a03bff'; g.shadowBlur = 18
    aroD(g, 494, 7, '#c88bff'); aroD(g, 330, 5, '#b06bff'); aroD(g, 316, 2, '#e8c8ff'); aroD(g, 126, 4, '#b06bff'); aroD(g, 64, 3, '#8a4be0')
    for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, r0 = 350 + (i % 3) * 24, r1 = r0 + 52; g.strokeStyle = '#7a3bd0'; g.lineWidth = 2.5; g.beginPath(); g.arc(c, c, r0, a, a + 0.09); g.lineTo(c + Math.cos(a + 0.09) * r1, c + Math.sin(a + 0.09) * r1); g.stroke() }
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; g.strokeStyle = '#6a32c0'; g.lineWidth = 2; g.beginPath(); g.moveTo(c + Math.cos(a) * 140, c + Math.sin(a) * 140); g.lineTo(c + Math.cos(a) * (i % 2 ? 200 : 300), c + Math.sin(a) * (i % 2 ? 200 : 300)); g.stroke() }
    g.shadowColor = '#bdf04f'; g.strokeStyle = '#a5d83a'; g.lineWidth = 4; g.beginPath(); g.moveTo(182, c); g.lineTo(386, c); g.moveTo(638, c); g.lineTo(842, c); g.stroke()
  }) : null
  base.anisotropy = 8; if (brilla) brilla.anisotropy = 8
  const suelo = pon(new T.CircleGeometry(11.5, 90), S('#fff', { map: base, side: 0, roughness: 1, ...(brilla ? { emissive: '#fff', emissiveMap: brilla, emissiveIntensity: bueno ? 0.85 : 0.9 } : {}) })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true
  const oculta = [] // lo que no se refleja: con toda la grada dentro, el suelo se comía a los Pokémon
  const espejo = bueno ? reflejo(T, m, suelo, { fuerza: neon ? 0.75 : 0.28, base: neon ? 0.22 : 0.04, oculta, res: m.calidad === 'alta' ? 0.5 : 0.33 }) : null
  pon(new T.LatheGeometry([[11.5, 0], [11.55, 0.16], [12.1, 0.16], [12.2, -0.6], [15, -0.6]].map((p) => new T.Vector2(...p)), 90), S(neon ? '#1a1036' : '#8f6238', { roughness: 0.5 }))

  // Muro con rótulo de luces y grada con gente
  const FILAS = 11, perfil = [[15, -0.6], [15, 1.7], [15.25, 1.7]]; for (let i = 0; i < FILAS; i++) perfil.push([15.25 + i * 0.98, 1.3 + i * 0.68], [16.23 + i * 0.98, 1.3 + i * 0.68]); perfil.push([26.1, 9.8], [27, 9.8], [27, 0])
  // Cada fila: respaldos de los asientos, canto iluminado y una escalera cada quince grados.
  const PASILLOS = 24, gradas = m.lienzo(1024, 128, (g) => {
    const [suelo, silla, luz, canto, paso] = neon ? ['#120a28', '#33206a', '#4b3192', '#8a5be8', '#c9a4ff'] : ['#8a6a52', '#8c3a2c', '#ab4f3a', '#d8b48c', '#f0d8ae']
    g.fillStyle = suelo; g.fillRect(0, 0, 1024, 128); g.fillStyle = canto; g.fillRect(0, 60, 1024, 4)
    for (let i = 0; i < 8; i++) { const x = 84 + i * 116; g.fillStyle = silla; g.beginPath(); g.roundRect(x, 68, 104, 50, 14); g.fill(); g.fillStyle = luz; g.beginPath(); g.roundRect(x + 5, 70, 94, 9, 5); g.fill(); g.fillStyle = silla; g.beginPath(); g.roundRect(x, 24, 104, 30, 8); g.fill() }
    g.fillStyle = neon ? '#22164a' : '#b8977a'; g.fillRect(0, 0, 38, 128); g.fillRect(986, 0, 38, 128); g.fillStyle = paso; g.fillRect(0, 56, 32, 8); g.fillRect(992, 56, 32, 8)
  }); gradas.wrapS = gradas.wrapT = T.RepeatWrapping; gradas.repeat.set(PASILLOS, 13.5); gradas.anisotropy = 8
  pon(new T.LatheGeometry(perfil.map((p) => new T.Vector2(...p)), 90), S('#fff', { map: gradas, flatShading: true, roughness: 0.9, ...(neon ? { emissive: '#fff', emissiveMap: gradas, emissiveIntensity: 0.35 } : {}) }))
  const rotulo = m.lienzo(2048, 128, (g) => {
    g.fillStyle = neon ? '#12072e' : '#5a2418'; g.fillRect(0, 0, 2048, 128); g.font = '800 62px Unbounded,Lexend,sans-serif'; g.textBaseline = 'middle'
    for (let i = 0; i < 2; i++) { g.fillStyle = neon ? '#e6c8ff' : '#ffd890'; g.fillText('ENTRENADOR CHAMPIONS', 40 + i * 1024, 68, 900); g.fillStyle = neon ? '#bdf04f' : '#ff9a4a'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(958 + i * 1024 + k * 20, 40); g.lineTo(974 + i * 1024 + k * 20, 66); g.lineTo(958 + i * 1024 + k * 20, 92); g.lineTo(966 + i * 1024 + k * 20, 92); g.lineTo(984 + i * 1024 + k * 20, 66); g.lineTo(966 + i * 1024 + k * 20, 40); g.fill() } }
    if (neon) { g.fillStyle = '#0005'; for (let y = 0; y < 128; y += 4) g.fillRect(0, y, 2048, 1) }
  }); rotulo.wrapS = T.RepeatWrapping; rotulo.repeat.set(-5, 1); rotulo.anisotropy = 8
  pon(new T.CylinderGeometry(14.96, 14.96, 0.62, 90, 1, true), B('#fff', neon ? 0.5 : 0.5, { map: rotulo, side: T.BackSide }), 0, 1.2); m.adornos.push((dt) => { rotulo.offset.x = (rotulo.offset.x + dt * 0.000018) % 1 })
  const sitios = []; for (let f = 0; f < FILAS; f++) { const r = 15.72 + f * 0.98, n = Math.floor((TAU * r) / 0.56); for (let i = 0; i < n; i++) { const a = ((i + al(-0.16, 0.16)) / n) * TAU, h = (a / TAU) * PASILLOS; if (Math.abs(h - Math.round(h)) > 0.42 / r * PASILLOS / TAU + 0.02 && Math.random() < 0.95 * Math.max(q.adorno, 0.45)) sitios.push([a, r + al(-0.12, 0.12), 1.24 + f * 0.68, al(0.84, 1.08)]) } }
  oculta.push(publico(T, m, sitios, neon ? { ropa: ['#3b3560', '#6a4a7c', '#33506e', '#a9a2bd', '#2a2540', '#5c6a4c', '#74455a', '#3a5c62'], luz: '#8a80b0', borde: '#c9a6ff' } : { ropa: ['#7d4636', '#a07a48', '#c4b698', '#4d5f7c', '#5a3a2c', '#5f6e4c', '#7c5262', '#bdb4a8'], luz: '#cfae92', borde: '#ffe0b0' }))
  oculta.push(flashes(T, m, sitios, Math.round((neon ? 420 : 110) * q.adorno), neon ? '#d8c4ff' : '#fff0d0'))

  if (neon) {
    for (const x of [[15, 1.72, 0.045, '#e07bff', 2.6], [15, 0.8, 0.025, '#9a5bff', 2.4], [11.85, 0.18, 0.04, '#bdf04f', 1.8], [26.4, 9.95, 0.12, '#b05bff', 2.6], [21.6, 14.4, 0.18, '#a24bff', 3], [22.8, 15.3, 0.08, '#ff7ae0', 2.6], [19.5, 13.7, 0.06, '#7ab8ff', 2.4]]) aro(...x)
    pon(new T.LatheGeometry([[19.4, 13.7], [21.4, 14.3], [23, 15.4], [22.6, 16.2], [20, 15]].map((p) => new T.Vector2(...p)), 90), S('#20124a', { roughness: 0.35, metalness: 0.5 }))
    copias(new T.BoxGeometry(0.9, 15, 1.4), S('#fff', { side: 0, roughness: 0.4, metalness: 0.4 }), 12, (o, i) => { const a = ((i + 0.5) / 12) * TAU; o.position.set(Math.sin(a) * 26.8, 8, Math.cos(a) * 26.8); o.rotation.y = a; return '#3a2478' })
    copias(new T.BoxGeometry(0.13, 13, 0.1), B('#fff', 2.6, { fog: false }), 24, (o, i) => { const k = i >> 1, a = ((k + 0.5) / 12) * TAU + (i % 2 ? 0.012 : -0.012); o.position.set(Math.sin(a) * 26, 9.6, Math.cos(a) * 26); o.rotation.y = a; return k % 2 ? '#d77bff' : '#6aa8ff' })
    const ventanas = m.lienzo(64, 128, (g) => { g.fillStyle = '#0c0622'; g.fillRect(0, 0, 64, 128); for (let y = 4; y < 128; y += 6) for (let x = 4; x < 64; x += 6) if (Math.random() < 0.5) { g.fillStyle = ['#8a6bff', '#ff8ad8', '#6ac8ff', '#ffe08a'][(Math.random() * 4) | 0]; g.fillRect(x, y, 3, 3) } })
    copias(new T.BoxGeometry(1, 1, 1), B('#fff', 1.5, { map: ventanas, fog: false }), 60, (o, i) => { const a = (i / 60) * TAU, r = al(62, 95), h = al(22, 60); o.position.set(Math.sin(a) * r, h / 2 - 3, Math.cos(a) * r); o.scale.set(al(5, 10), h, al(5, 10)); o.rotation.y = a; return ['#8a7ac0', '#6a5aa8', '#a88ad0'][i % 3] })
    const luz = m.lienzo(64, 128, (g) => { const r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, '#fff'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 64, 128) })
    const focos = !bueno ? [] : [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * TAU + 0.4, f = pon(new T.ConeGeometry(1.5, 15, 20, 1, true), B(['#8a5bff', '#ff5ad0', '#5aa8ff'][i % 3], 1, { map: luz, transparent: true, opacity: 0.05, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }), Math.sin(a) * 20.5, 14, Math.cos(a) * 20.5); f.geometry.translate(0, -7.5, 0); return f })
    m.adornos.push((dt, t) => focos.forEach((f, i) => { const a = (i / 8) * TAU + 0.4, s = 0.75 + 0.3 * Math.sin(t * 0.5 + i * 1.3); f.rotation.set(Math.cos(a) * s, 0, -Math.sin(a) * s) }))
  } else {
    const N2 = 20, en = (i, r) => { const a = (i / N2) * TAU; return [Math.sin(a) * r, Math.cos(a) * r, a] }
    copias(new T.CylinderGeometry(0.62, 0.78, 8, 14), S('#fff', { side: 0 }), N2, (o, i) => { const [x, z] = en(i, 26.6); o.position.set(x, 13.6, z); return '#d6b394' })
    copias(new T.BoxGeometry(2, 0.6, 2), S('#fff', { side: 0 }), N2 * 2, (o, i) => { const [x, z, a] = en(i >> 1, 26.6); o.position.set(x, i % 2 ? 17.7 : 9.9, z); o.rotation.y = a; return '#bf9a7a' })
    copias(new T.TorusGeometry(3.6, 0.5, 8, 20, Math.PI), S('#fff', { side: 0 }), N2, (o, i) => { const [x, z, a] = en(i + 0.5, 26.3); o.position.set(x, 17.9, z); o.rotation.y = a; return '#cba585' })
    copias(new T.BoxGeometry(8.9, 1.3, 1.7), S('#fff', { side: 0 }), N2, (o, i) => { const [x, z, a] = en(i + 0.5, 26.4); o.position.set(x, 22.2, z); o.rotation.y = a; return '#c59f7e' })
    const tela2 = m.lienzo(64, 160, (g) => { const r = g.createLinearGradient(0, 0, 64, 0); for (let i = 0; i <= 6; i++) r.addColorStop(i / 6, i % 2 ? '#a5202f' : '#74121f'); g.fillStyle = r; g.fillRect(0, 0, 64, 160); g.strokeStyle = '#f0c060'; g.lineWidth = 5; g.strokeRect(5, 5, 54, 150); g.fillStyle = '#f0c060'; g.translate(32, 74); g.rotate(0.785); g.fillRect(-13, -13, 26, 26); g.clearRect(-6, -6, 12, 12) })
    copias(new T.PlaneGeometry(1.7, 4.6), S('#fff', { map: tela2 }), N2, (o, i) => { const [x, z, a] = en(i, 25.7); o.position.set(x, 14.2, z); o.rotation.y = a + Math.PI; return '#fff' })
    const pies = [...Array(8)].map((_, i) => { const a = ((i + 0.5) / 8) * TAU; return [Math.sin(a) * 13.5, Math.cos(a) * 13.5] })
    copias(new T.CylinderGeometry(0.62, 0.36, 1.5, 12), S('#fff', { side: 0, roughness: 0.4, metalness: 0.5 }), 8, (o, i) => { o.position.set(pies[i][0], 0.1, pies[i][1]); return '#6a4224' })
    const llama = particula(T, m)('Fuego', ['#ff5a10', '#ffd24a', 'llama']), fuegos = pies.flatMap(([x, z]) => [0, 1, 2].map((k) => { const s = new T.Sprite(new T.SpriteMaterial({ map: llama, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); s.material.color.multiplyScalar(0.8); s.position.set(x, 1.2 + k * 0.32, z); escena.add(s); return [s, k] }))
    m.adornos.push((dt, t) => fuegos.forEach(([s, k], i) => { const f = 1 + 0.18 * Math.sin(t * 11 + i * 2.1) + 0.1 * Math.sin(t * 23 + i); s.scale.set((1.5 - k * 0.38) * f, (1.8 - k * 0.3) * f, 1) }))
    copias(new T.ConeGeometry(1, 1, 7), S('#fff', { side: 0, flatShading: true }), 34, (o, i) => { const a = (i / 34) * TAU, h = al(16, 40); o.position.set(Math.sin(a) * 120, h / 2 - 4, Math.cos(a) * 120); o.scale.set(al(18, 30), h, al(18, 30)); return ['#7a4a6a', '#8a5570', '#6a4268'][i % 3] })
    const sol = new T.Sprite(new T.SpriteMaterial({ map: m.lienzo(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, '#fffbe0'); r.addColorStop(0.2, '#ffe29a'); r.addColorStop(1, '#ff9a5000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) }), fog: false, depthWrite: false })); sol.material.color.multiplyScalar(1.5); sol.position.set(-140, 34, -40); sol.scale.setScalar(80); escena.add(sol)
  }

  // Pantalla gigante: enseña de cerca al que actúa.
  const marco = new T.Group(); marco.position.set(-18.9, 7.6, -5.2); marco.rotation.y = 1.3; marco.rotation.order = 'YXZ'; marco.rotation.x = 0.12; escena.add(marco)
  const viva = q.adorno > 0.5, tele = viva ? new T.WebGLRenderTarget(480, 270) : null, camTele = new T.PerspectiveCamera(30, 16 / 9, 0.1, 120)
  const mk = (g, mat, z) => { const o = new T.Mesh(g, mat); o.position.z = z; marco.add(o); return o }
  mk(new T.BoxGeometry(12.2, 7.2, 0.5), S(neon ? '#24154e' : '#6a4224', { side: 0, roughness: 0.4, metalness: 0.4 }), -0.3)
  if (neon) for (const [w, h, x, y] of [[11.7, 0.07, 0, 3.35], [11.7, 0.07, 0, -3.35], [0.07, 6.7, 5.85, 0], [0.07, 6.7, -5.85, 0]]) mk(new T.BoxGeometry(w, h, 0.05), B('#e07bff', 2.4), 0.02).position.set(x, y, 0.02)
  const cristal = mk(new T.PlaneGeometry(11.2, 6.3), B(viva ? '#fff' : neon ? '#7a3fd0' : '#d08a4a', 1, { map: tele?.texture || null, fog: false }), 0)
  // Rótulo de retransmisión y trama de la pantalla
  mk(new T.PlaneGeometry(11.2, 6.3), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, map: m.lienzo(512, 288, (g) => {
    g.fillStyle = '#0000001f'; for (let y = 0; y < 288; y += 3) g.fillRect(0, y, 512, 1)
    const r = g.createLinearGradient(0, 226, 0, 288); r.addColorStop(0, '#0000'); r.addColorStop(1, neon ? '#160638e6' : '#3a160ce6'); g.fillStyle = r; g.fillRect(0, 226, 512, 62); g.font = '800 20px Unbounded,Lexend,sans-serif'; g.fillStyle = '#fff'; g.fillText('CHAMPIONS', 22, 268)
    g.fillStyle = '#e8334a'; g.beginPath(); g.arc(478, 28, 9, 0, 7); g.fill(); g.strokeStyle = neon ? '#e9c8ff88' : '#ffe0b088'; g.lineWidth = 3; g.strokeRect(8, 8, 496, 272)
  }) }), 0.03)

  m.sitioSol = [-20, 17, -16]
  // Piel, golpes y acabado
  m.topePx = 3e6 // más allá no se nota y a una gráfica normal le cuesta el doble
  m.piel = piel(T, m, neon ? '#b9a0ff' : '#ffc090'); m.destelloPiel = 0.4; m.escala = 0.8 /* tamaños casi reales */; const tr = (m.entrenadores = entrenadores(m, { p: [0, 8.9], r: [0, -9.1], tarima: neon ? '#241548' : '#8f6e56', neon })); m.ondaSuave = true; m.particula = particula(T, m); golpes(T, m, neon ? '#2c1d55' : '#a87448'); ambiente(m)
  // Los materiales reciben la luz del propio coliseo.
  if (bueno) { const pm = new T.PMREMGenerator(m.pinta); escena.environment = pm.fromScene(escena, 0.03, 0.1, 220, { size: 128, position: new T.Vector3(0, 2, 0) }).texture; escena.environmentIntensity = neon ? 0.6 : 0.5; pm.dispose() }
  const post = bueno ? acabado(T, m, neon ? { brillo: 0.3, exposicion: 0.92, tinte: '#ffffff' } : { brillo: 0.22, exposicion: 0.72, tinte: '#fff8f0' }) : null
  m.alMedir = (w, h) => { post?.mide(w, h); espejo?.mide(w, h) }; m.alCerrar = () => { post?.cierra(); espejo?.cierra(); tele?.dispose() }

  let enTele = null, cuadro = 0
  m.pinta.shadowMap.autoUpdate = false
  m.dibuja = () => {
    m.pinta.shadowMap.needsUpdate = true // una vez por cuadro, aunque la escena se dibuje varias
    m.camara.updateMatrixWorld()
    if (viva && ++cuadro % 3 === 1) {
      const a = enTele?.grupo.parent ? enTele : m.actores.p0 || m.actores.r0
      if (a) { const c = a.centro(0.65), d = new T.Vector3(Math.sin(a.grupo.rotation.y), 0.12, Math.cos(a.grupo.rotation.y)); camTele.position.copy(c).addScaledVector(d, 4.4); camTele.position.x += 0.8; camTele.lookAt(c); cristal.visible = false
        // Las figuras miran a la cámara: mientras se pinta la pantalla, a la suya.
        const giran = [a, ...Object.values(m.actores)].filter((x, i, l) => x?.caras && x.dibujo && l.indexOf(x) === i).map((x) => { const p = x.grupo.position, [f, e] = x.caras, v = [x, x.dibujo.rotation.y, f.visible, e?.visible], de = x === a || !e || Math.cos(Math.atan2(camTele.position.x - p.x, camTele.position.z - p.z) - x.grupo.rotation.y) > 0; x.dibujo.rotation.y = Math.atan2(camTele.position.x - p.x, camTele.position.z - p.z) - x.grupo.rotation.y; f.visible = de; if (e) e.visible = !de; return v })
        m.pinta.setRenderTarget(tele); m.pinta.clear(); m.pinta.render(escena, camTele); giran.forEach(([x, y, f, e]) => { x.dibujo.rotation.y = y; x.caras[0].visible = f; if (x.caras[1]) x.caras[1].visible = e }); m.pinta.setRenderTarget(null); cristal.visible = true }
    }
    espejo?.pinta()
    if (post) post.pinta(); else m.pinta.render(escena, m.camara)
  }

  // ---- Cámara de retransmisión ----
  // Siempre por el mismo costado y en el pasillo que queda libre entre los dos equipos: así ningún compañero tapa al que actúa, y se pasa de un plano a otro deslizándose, sin cortes.
  const V = (x, y, z) => new T.Vector3(x, y, z), ojo = V(), blanco = V(); let que = 'general', a = null, o = null, est = '', desde = 0, primero = true, toma = 0, rap = 3
  // [desde, hacia, mira, apertura]: cada plano general se desliza despacio de un punto a otro.
  const TOMAS = [
    [[7.6, 1.55, 6.4], [6.6, 1.3, 7.2], [-0.9, 1.35, -0.6], 40],
    [[9.2, 2.3, -2.9], [9.4, 1.9, -2], [0, 1.45, -0.1], 42],
    [[6.4, 1.2, 8.4], [5.3, 1.6, 8.9], [-0.5, 1.4, -1.2], 38],
    [[8.8, 3.9, 4.6], [8.2, 3.2, 3.2], [-0.4, 0.95, -0.4], 40],
  ]
  let abre = 40, golpeCam = 0
  m.encuadra = (w, h) => { m.fov = Math.min(1.45, Math.max(0.94, 1.65 / (w / h))) }
  // Quien va a atacar se ve de frente y desde abajo, con su entrenador detrás.
  m.mirada = (pos) => { const x = m.actores[pos]; if (x) { m.plano('mirada', x); tr.manda(pos[0]) } }
  m.plano = (q2, x, y, e) => { const antes = que; if (q2 === 'prepara' && antes === 'mirada' && a === x && CONTACTO.has(e)) { o = y; est = e; return } /* ya lo está enfocando */ if (q2 === 'prepara' && y && e && !CONTACTO.has(e)) q2 = 'lanza'; if (q2 === 'apoyo' && y && y.pos[0] !== x.pos[0]) q2 = 'lanza'; if (q2 === 'lanza' && antes === 'lanza') { est = e || ''; return } que = q2; a = x; o = y; est = e || ''; desde = m.tiempo.value; if (x) enTele = x; if (q2 === 'impacto') golpeCam = 1; if (q2 === 'general' && antes !== 'general') toma = (toma + 1) % TOMAS.length }
  const alto = (x) => x.alto + x.flota, ancho = (x) => Math.max(x.ancho || x.talla * 0.8, (x.fondo || 0) * 0.8)
  // A qué distancia cabe entero, con aire alrededor. Sirve igual para uno de 30 cm que para uno de 9 m.
  const lejos = (x, f, aire = 1.35) => { const t = Math.tan((f * (m.fov || 1) * Math.PI) / 360); return Math.max((alto(x) * aire) / (2 * t), (ancho(x) * aire) / (2 * t * m.camara.aspect)) + (x.fondo || 0.6) * 0.35 }
  const retrato = (x, dir, f, aire, s) => { const d = Math.max(2.3, lejos(x, f, aire)) - s * 0.25; ojo.copy(x.casa).addScaledVector(dir.normalize(), d); blanco.copy(x.casa); blanco.y = alto(x) * 0.5 + 0.06; ojo.y = Math.max(0.4, alto(x) * 0.22) }
  // Plano general: gira y se aleja lo justo para que los cuatro queden enteros.
  const encaja = (f) => {
    const de = blanco.clone().sub(ojo), largo = de.length(), der = V(-de.z, 0, de.x).normalize(), tope = Math.tan((f * (m.fov || 1) * Math.PI) / 360) * m.camara.aspect * 0.9; de.normalize(); let lo = 9, hi = -9
    for (const p in m.actores) { const x = m.actores[p]; if (!x) continue; const r = x.casa.clone().sub(ojo), z = Math.max(1, r.dot(de)), u = r.dot(der), w = ancho(x) * 0.5; lo = Math.min(lo, (u - w) / z); hi = Math.max(hi, (u + w) / z) }
    if (hi < lo) return
    const c = (lo + hi) / 2, e = Math.min(1.5, Math.max(1, (hi - lo) / 2 / tope)); blanco.addScaledVector(der, c * largo); ojo.addScaledVector(de, -(e - 1) * largo)
  }
  m.mueveCamara = (dt, t) => {
    const s = que === 'general' ? t - desde : Math.min(t - desde, 1.8); let f = 40, r = 3.2
    if (que === 'general' || m.quieto || !a) { const [d, h, b, ap] = TOMAS[m.quieto ? 0 : toma], k = m.quieto ? 0 : 0.5 - 0.5 * Math.cos(Math.min(s, 40) * 0.32); ojo.set(...d).lerp(V(...h), k); blanco.set(...b); f = ap; r = 2.1; const c = m.actores.p1, g = c ? Math.max(alto(c), ancho(c)) : 0, e = 1 + Math.min(0.42, Math.max(0, g - 1.9) * 0.2); ojo.x *= e; ojo.z *= e /* el tuyo que queda en primer término, si es grande, no se come el plano */; if (m.sube) blanco.y += 0.4 /* las tarjetas de vida ocupan las esquinas de arriba */; if (!m.quieto) encaja(f); if (m.quieto) r = 99 }
    else {
      const hacia = a.casa.z > 0 ? -1 : 1 // hacia el centro del campo
      if (que === 'mirada' || que === 'prepara') { f = 44; r = 5; retrato(a, V(0.5 - a.casa.x * 0.12, 0, hacia), f, 1.45, s); if (o && est && o !== a) blanco.x += 0.12 }
      else if (que === 'lanza' && o) { // de lado y abierto: caben quien lanza, el ataque y a quién va
        const g = Math.max(alto(a), alto(o)), t = Math.tan((48 * (m.fov || 1) * Math.PI) / 360) * m.camara.aspect, z = (a.casa.z + o.casa.z) / 2, d = (Math.abs(a.casa.z - o.casa.z) / 2 + Math.max(ancho(a), ancho(o)) * 0.4 + 0.3) / t; f = 48; r = m.tiempo.value - desde < 0.55 ? 2.8 : 5
        ojo.set(Math.max(a.casa.x, o.casa.x) + d, est === 'cielo' ? 0.7 : 1 + g * 0.2, z + hacia * -1.2); blanco.set((a.casa.x + o.casa.x) / 2, Math.max(1, g * (est === 'cielo' ? 0.72 : 0.5)), z) }
      else if (que === 'viaje') { const g = Math.max(alto(a), alto(o)); f = 48; r = 7; const z = a.grupo.position.z * 0.4 + o.casa.z * 0.5; ojo.set(Math.max(a.casa.x, o.casa.x) + 3.6 + g * 0.8, 0.8 + g * 0.12, z * 0.35); blanco.set((a.grupo.position.x + o.casa.x) / 2, g * 0.45 + a.grupo.position.y * 0.3, z) }
      else if (que === 'impacto') { f = 42; r = 6.5; const g = Math.max(alto(a), o && est !== 'x' ? alto(o) * 0.8 : 0), d = Math.max(3.1, lejos(a, f, 1.5)); ojo.copy(a.casa).addScaledVector(V(1.05, 0, hacia * 0.95).normalize(), d + 0.4); ojo.y = 0.55 + g * 0.18; blanco.copy(a.casa); blanco.z += hacia * 0.55; blanco.y = alto(a) * 0.48 + 0.05 }
      else if (que === 'apoyo') { f = 44; r = 4; retrato(a, V(0.95 - a.casa.x * 0.1, 0, hacia), f, 1.75, s) }
      else if (que === 'cae') { f = 42; r = 4; retrato(a, V(0.8, 0, hacia), f, 1.7, 0); ojo.y = 0.75 + alto(a) * 0.22; blanco.y = alto(a) * 0.32 }
      else if (que === 'gana') { f = 44; r = 2.4; retrato(a, V(0.55, 0, hacia), f, 2.5, s); ojo.y = 1.1; blanco.y = 1.35 }
      else { f = 42; r = que === 'mega' ? 4 : 3.4; retrato(a, V(0.45, 0, hacia), f, que === 'mega' ? 1.6 : 1.7, s) } // entra, retira, mega
    }
    // Arranca y frena con suavidad: la rapidez también se desliza.
    rap += (r - rap) * Math.min(1, dt * 0.012)
    if (primero || m.quieto) { m.ojo.copy(ojo); m.blanco.copy(blanco); abre = f; primero = false } else { m.lleva(dt, ojo, blanco, rap); abre += (f - abre) * Math.min(1, dt * 0.005) }
    m.ojo.y = Math.max(0.35, m.ojo.y)
    // Si al pasar roza a alguien que no es el protagonista, se aparta por fuera en vez de atravesarlo.
    if (!m.quieto) for (const p in m.actores) { const x = m.actores[p]; if (!x) continue; const dx = m.ojo.x - x.grupo.position.x, dz = m.ojo.z - x.grupo.position.z, d = Math.hypot(dx, dz) || 0.01, hueco = Math.max(0.9, ancho(x) * 0.55 + 0.35); if (d < hueco && m.ojo.y < alto(x) + 0.5) { const e = ((hueco - d) / d) * Math.min(1, dt * 0.012); m.ojo.x += dx * e; m.ojo.z += dz * e } }
    golpeCam *= Math.exp(-dt / 130)
    relleno.position.copy(m.ojo); relleno.position.y += 2.5; relleno.target.position.copy(m.blanco); relleno.target.updateMatrixWorld()
    const v = abre * (m.fov || 1) * (1 - (m.quieto ? 0 : golpeCam * 0.07)); if (Math.abs(v - m.camara.fov) > 0.01) { m.camara.fov = v; m.camara.updateProjectionMatrix() }
  }
  return m
}
