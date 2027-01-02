// Vista del ordenador: coliseo con grada llena, pantalla gigante y cámara de retransmisión. Los escenarios están en ESCENARIOS. Aquí no hay nada del campo del móvil.
import { CONTACTO } from './ataques.js'
import { ambiente } from './ambiente.js'
import { Mundo, al } from './escena3d.js'
import { entrenadores } from './entrenadores.js'
import { PROPIOS } from './coliseos.js'
import { acabado, flashes, golpes, particula, piel, publico, reflejo, banderas, charcos, cinta } from './pc-luz.js'
export const ESCENARIOS = { neon: 'Coliseo nocturno', planeta: 'Coliseo planetario', piedra: 'Ruinas al atardecer', marea: 'Cúpula Submarina', fragua: 'Fragua de Lava' }
const WEB = 'entrenadorchampions.com' // lo que anuncian las vallas y la pantalla gigante
const PUESTOS = { p0: [-1.7, 4.3, Math.PI - 0.1], p1: [1.7, 3.7, Math.PI + 0.1], r0: [-1.7, -3.9, 0.1], r1: [1.7, -4.4, -0.1] }

export function crear(op) {
  const P = PROPIOS[op.escenario] /* los de coliseos.js traen sus colores y sus dibujos */, planeta = op.escenario === 'planeta', ruinas = op.escenario === 'piedra', neon = !ruinas /* los dos de noche */, m = new Mundo({ ...op, puestos: PUESTOS, oscuro: neon }), { T, escena, q } = m, bueno = m.calidad !== 'baja', TAU = Math.PI * 2
  const S = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, side: T.DoubleSide, ...o })
  // Lo que da luz pasa de 1 para que el acabado lo haga resplandecer.
  const B = (c, x = 1, o) => { const b = new T.MeshBasicMaterial({ color: c, ...o }); b.color.multiplyScalar(bueno ? x : 1); return b }
  const pon = (g, mat, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, mat); o.position.set(x, y, z); escena.add(o); return o }
  const copias = (geo, mat, n, fn) => { const x = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < n; i++) { o.rotation.set(0, 0, 0); o.scale.setScalar(1); const t = fn(o, i); o.updateMatrix(); x.setMatrixAt(i, o.matrix); if (t) x.setColorAt(i, c.set(t)) } x.frustumCulled = false; escena.add(x); return x }
  const aro = (r, y, g, c, x) => { const o = pon(new T.TorusGeometry(r, g, 6, 110), B(c, x, { fog: false }), 0, y); o.rotation.x = Math.PI / 2; return o }

  // Luces: una principal que hace sombra y dos por detrás que recortan la silueta.
  const contra = (c, i, x, y, z) => { const l = new T.DirectionalLight(c, i); l.position.set(x, y, z); escena.add(l) }
  if (P) { m.sol.color.set(P.sol[0]); m.sol.intensity = P.sol[1]; m.sol.position.set(6, 12, 5); m.cielo.color.set(P.cielo[0]); m.cielo.groundColor.set(P.cielo[1]); m.cielo.intensity = P.cielo[2]; P.contra.forEach((x) => contra(...x)); escena.fog = new T.Fog(...P.niebla) }
  else if (planeta) { m.sol.color.set('#f4f0ff'); m.sol.intensity = 2.5; m.sol.position.set(6, 12, 5); m.cielo.color.set('#aab8ff'); m.cielo.groundColor.set('#4a3c5c'); m.cielo.intensity = 0.6; contra('#e07bff', 1.3, -9, 5, -7); contra('#6fd0ff', 1.2, -6, 4, 10); escena.fog = new T.Fog('#1a1440', 45, 210) }
  else if (neon) { m.sol.color.set('#fff2da'); m.sol.intensity = 2.65; m.sol.position.set(6, 12, 5); m.cielo.color.set('#dfe6ff'); m.cielo.groundColor.set('#3a4a78'); m.cielo.intensity = 0.8; contra('#ffb0dc', 1.1, -9, 5, -7); contra('#7fc0ff', 1.3, -6, 4, 10); escena.fog = new T.Fog('#0f1638', 38, 165) }
  else { m.sol.color.set('#ffb578'); m.sol.intensity = 3.05; m.sol.position.set(-8, 8.5, -7); m.cielo.color.set('#b9b2e6'); m.cielo.groundColor.set('#6a5560'); m.cielo.intensity = 0.95; contra('#ff9a62', 1, -9, 3, -8); contra('#a4b0ff', 1, 9, 5, 4); escena.fog = new T.Fog('#8a6276', 55, 300) }
  // Luz de relleno que acompaña a la cámara: las caras no se quedan a oscuras.
  const relleno = new T.DirectionalLight(neon ? '#fff8f2' : '#fff0e4', neon ? 0.83 : 1.28); escena.add(relleno, relleno.target)
  m.pinta.shadowMap.type = T.PCFSoftShadowMap; if (m.sol.shadow) { const s = m.sol.shadow.camera; s.left = s.bottom = -8.5; s.right = s.top = 8.5; m.sol.shadow.mapSize.setScalar(m.calidad === 'alta' ? 2048 : 512); m.sol.shadow.radius = 4 }

  // Cielo
  const estrella = (g, x, y, r, gira = 0) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2 + gira, k = i % 2 ? r * 0.46 : r; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k) } g.closePath() }
  const cieloRuinas = (g, w, h) => {
    const r = g.createLinearGradient(0, 0, 0, h); for (const [k, x] of [[0, '#23264c'], [0.2, '#3f3a68'], [0.33, '#6a4f7c'], [0.42, '#a8657a'], [0.475, '#d98a68'], [0.5, '#eba66c'], [0.51, '#a86a62'], [0.6, '#4a3a54'], [1, '#221e34']]) r.addColorStop(k, x); g.fillStyle = r; g.fillRect(0, 0, w, h)
    // Nubes largas: panza violeta y canto encendido
    for (let i = 0; i < 130; i++) { const y = h * (0.14 + 0.32 * Math.sqrt(Math.random())), l = al(90, 420) * (0.4 + (y / h) * 1.2), a = al(5, 20), x = al(0, w), bajo = y / h; for (const [dy, col] of [[0, bajo > 0.38 ? '#6e4462' : '#383760'], [-a * 0.55, bajo > 0.38 ? '#f0a070' : '#9a7090']]) for (const X of [x, x - w, x + w]) { g.save(); g.translate(X, y + dy); g.scale(l, a); const d = g.createRadialGradient(0, 0, 0, 0, 0, 1); d.addColorStop(0, col + (dy ? '77' : '88')); d.addColorStop(1, col + '00'); g.fillStyle = d; g.fillRect(-1, -1, 2, 2); g.restore() } }
  }
  const cieloPlaneta = (g, w, h) => {
    const r = g.createLinearGradient(0, 0, 0, h * 0.56); for (const [k, x] of [[0, '#0b0a26'], [0.45, '#1c1650'], [0.75, '#3a2670'], [0.92, '#24466a'], [1, '#1d3350']]) r.addColorStop(k, x); g.fillStyle = r; g.fillRect(0, 0, w, h)
    // Nebulosas: manchas grandes y suaves, magenta arriba y turquesa cerca del suelo
    for (let i = 0; i < 90; i++) { const x = al(0, w), y = al(h * 0.08, h * 0.5), k = al(60, 210), d = g.createRadialGradient(x, y, 0, x, y, k); d.addColorStop(0, y > h * 0.38 ? '#2f8f9a26' : ['#8a2f9a2c', '#5a3ad02a', '#b03a8a22'][i % 3]); d.addColorStop(1, '#0000'); g.fillStyle = d; g.fillRect(x - k, y - k, k * 2, k * 2) }
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,255,255,${al(0.15, 0.8)})`; g.fillRect(al(0, w), al(0, h * 0.5), al(0.8, 2), al(0.8, 2)) }
    g.shadowColor = '#fff6c8'; for (let i = 0; i < 190; i++) { const gorda = i % 5 === 0; g.shadowBlur = gorda ? 16 : 9; g.fillStyle = i % 4 ? '#fffbe6' : '#ffe9a8'; estrella(g, al(0, w), al(h * 0.12, h * 0.485), gorda ? al(10, 15) : al(3, 8), al(-0.4, 0.4)); g.fill() } g.shadowBlur = 0
  }
  m.fondo = pon(new T.SphereGeometry(190, 32, 18), B('#fff', 1, { side: T.BackSide, fog: false, map: m.lienzo(neon && !planeta ? 1024 : 2048, neon && !planeta ? 512 : 1024, (g, w, h) => {
    if (P) return P.pintaCielo(g, w, h); if (planeta) return cieloPlaneta(g, w, h); if (ruinas) return cieloRuinas(g, w, h)
    const r = g.createLinearGradient(0, 0, 0, h); for (const [k, c] of [[0, '#03050f'], [0.35, '#0c1434'], [0.49, '#2f4a94'], [0.56, '#111b40'], [1, '#070b1e']]) r.addColorStop(k, c)
    g.fillStyle = r; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(255,255,255,${al(0.2, 0.95)})`; g.fillRect(al(0, w), al(0, h * 0.46), al(0.6, 1.8), al(0.6, 1.8)) }
  }) })).material

  // Suelo pulido: dibujo, luz de los aros y, encima, el reflejo de lo que hay sobre él
  const aroD = (g, r, a, col) => { g.strokeStyle = col; g.lineWidth = a; g.beginPath(); g.arc(512, 512, r, 0, 7); g.stroke() }
  // Puestos de los cuatro Pokémon en el dibujo del suelo (el disco mide 23 unidades).
  const PIES = Object.values(PUESTOS).map(([x, z], i) => [512 + (x / 23) * 1024, 512 + (z / 23) * 1024, i < 2])
  const base = m.lienzo(2048, 2048, (g) => {
    g.scale(2, 2); const c = 512, gajo = (r1, r0, a, b, col) => { g.fillStyle = col; g.beginPath(); g.arc(c, c, r1, a, b); g.arc(c, c, r0, b, a, true); g.fill() }
    if (P) P.pintaSuelo(g, { gajo, aroD, PIES })
    else if (planeta) {
      // Losas grises, corona de cristal, llamas granates y ocres, y una luna en el centro
      g.fillStyle = '#34333a'; g.fillRect(0, 0, 1024, 1024); for (let y = 0; y < 1024; y += 48) for (let x = 0; x < 1024; x += 48) { g.fillStyle = ['#4b4a50', '#424147', '#525056', '#3d3c43'][(Math.random() * 4) | 0]; g.fillRect(x + (y % 96 ? 24 : 0), y, 46, 46) }
      gajo(506, 424, 0, TAU, '#456a94'); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; gajo(498, 432, a + 0.02, a + TAU / 16 - 0.02, i % 2 ? '#7ba0c6' : '#6890b8') }
      gajo(424, 408, 0, TAU, '#3b3a40')
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, b = a + TAU / 12, llama = (r, col, m2) => { g.fillStyle = col; g.beginPath(); g.moveTo(c + Math.cos(a + m2) * 214, c + Math.sin(a + m2) * 214); g.quadraticCurveTo(c + Math.cos(a + m2) * r * 0.86, c + Math.sin(a + m2) * r * 0.86, c + Math.cos((a + b) / 2 + 0.05) * r, c + Math.sin((a + b) / 2 + 0.05) * r); g.quadraticCurveTo(c + Math.cos(b - m2) * r * 0.86, c + Math.sin(b - m2) * r * 0.86, c + Math.cos(b - m2) * 214, c + Math.sin(b - m2) * 214); g.fill() }; llama(398, '#8a6c2c', 0.012); llama(378, '#5a2a2c', 0.04) }
      gajo(222, 200, 0, TAU, '#947534'); gajo(200, 118, 0, TAU, '#57555c'); for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; gajo(196, 122, a, a + 0.012, '#35343a') } gajo(118, 104, 0, TAU, '#947534'); gajo(104, 0, 0, TAU, '#232a52')
      // Un planeta con su anillo entre estrellas
      for (const [x, y, r] of [[-62, -44, 9], [58, -58, 7], [66, 40, 10], [-48, 60, 7], [8, -80, 6]]) { g.fillStyle = '#d8d2a8'; estrella(g, c + x, c + y, r); g.fill() }
      g.save(); g.translate(c, c); g.rotate(-0.45); const aro2 = (de, a) => { g.strokeStyle = '#c9a24a'; g.lineWidth = 11; g.beginPath(); g.ellipse(0, 0, 78, 22, 0, de, a); g.stroke() }; aro2(Math.PI, TAU); g.fillStyle = '#8a86c4'; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.fill(); g.fillStyle = '#a7a3dc'; g.beginPath(); g.ellipse(-4, -14, 36, 10, 0, 0, 7); g.fill(); g.fillStyle = '#6c68a8'; g.beginPath(); g.ellipse(4, 18, 36, 8, 0, 0, 7); g.fill(); aro2(0, Math.PI); g.restore()
      for (const [x, y, mio] of PIES) { g.fillStyle = '#47464e'; g.beginPath(); g.arc(x, y, 58, 0, 7); g.fill(); g.fillStyle = '#6b5a34'; estrella(g, x, y, 46); g.fill(); g.fillStyle = '#7d6a3e'; estrella(g, x, y, 27); g.fill() }
    } else if (neon) {
      const junta = (w = 2.5) => { g.strokeStyle = '#0a0518'; g.lineWidth = w; g.stroke() }
      g.fillStyle = '#141b3a'; g.fillRect(0, 0, 1024, 1024)
      // Anillo de cristal, gajos de dos morados y losas; en el centro, la bola.
      for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, b = a + TAU / 24; gajo(500, 426, a, b, i % 2 ? '#2b4a86' : '#24407a'); junta(4) }
      for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, b = a + TAU / 16; for (const [r1, r0, x] of [[418, 346, 0], [346, 268, 1], [268, 196, 2]]) for (let k = 0; k < 2; k++) { const t = (b - a) / 2; gajo(r1, r0, a + t * k, a + t * (k + 1), (i % 2 ? ['#33457e', '#2c3c70', '#263462'] : ['#222b50', '#1e2647', '#1a213e'])[x]); junta() } }
      gajo(196, 120, 0, TAU, '#3b4f8c'); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; gajo(190, 126, a + 0.03, a + 0.26, '#4a62a6') }
      g.fillStyle = '#4a62a6'; g.beginPath(); g.arc(c, c, 112, Math.PI, TAU); g.fill(); g.fillStyle = '#2b3868'; g.beginPath(); g.arc(c, c, 112, 0, Math.PI); g.fill(); g.fillStyle = '#0f0822'; g.fillRect(c - 112, c - 8, 224, 16); g.beginPath(); g.arc(c, c, 34, 0, 7); g.fill(); g.fillStyle = '#dfe6ff'; g.beginPath(); g.arc(c, c, 22, 0, 7); g.fill()
      for (const [x, y, mio] of PIES) { g.fillStyle = '#120a2a'; g.beginPath(); g.arc(x, y, 58, 0, 7); g.fill(); g.fillStyle = '#22305c'; g.beginPath(); g.arc(x, y, 52, 0, 7); g.fill(); g.fillStyle = mio ? '#5f86d8' : '#c0587c'; estrella(g, x, y, 42); g.fill() }
    } else {
      // Sillares gastados en corona, un rombo de ocho puntas ocre, cenefa azul y los óvalos azules de cada Pokémon
      g.fillStyle = '#4e4038'; g.fillRect(0, 0, 1024, 1024); let n0 = 0
      for (let r = 512; r > 30; r -= 40) { const n = Math.max(9, Math.round(r / 11)), gira = n0++ % 2 ? 0.5 : 0; for (let i = 0; i < n; i++) { const a = ((i + gira) / n) * TAU; gajo(r - 1.5, Math.max(0, r - 38.5), a + 1.6 / r, a + TAU / n - 1.6 / r, ['#a58d78', '#97806c', '#b09a84', '#8b7564', '#9f8673', '#a8937f'][(Math.random() * 6) | 0]) } }
      for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, col = ['#5f6f9c', '#b9964e', '#4d5c88'][i % 3]; gajo(500, 462, a + 0.012, a + TAU / 48 - 0.012, col) } aroD(g, 504, 5, '#d8bd84'); aroD(g, 458, 5, '#d8bd84')
      for (const [k, col, col2] of [[0, '#b8985a', '#c9ab6c'], [Math.PI / 8, '#6878a4', '#7a8ab4']]) for (let i = 0; i < 8; i++) { const a = k + (i / 8) * TAU, P = (r, x) => [c + Math.cos(x) * r, c + Math.sin(x) * r], R1 = k ? 330 : 440, m2 = Math.PI / 8; for (const [s, q] of [[-1, col], [1, col2]]) { g.fillStyle = q; g.beginPath(); g.moveTo(...P(150, a)); g.lineTo(...P(R1 * 0.62, a + s * m2 * 0.5)); g.lineTo(...P(R1, a)); g.fill(); g.strokeStyle = '#6a553e'; g.lineWidth = 2.5; g.stroke() } }
      gajo(150, 128, 0, TAU, '#5f6f9c'); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; gajo(148, 130, a, a + TAU / 48, '#d8bd84') } gajo(126, 0, 0, TAU, '#a8906c'); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; gajo(122, 60, a + 0.02, a + TAU / 12 - 0.02, i % 2 ? '#b89a62' : '#97806c') } gajo(58, 0, 0, TAU, '#5f6f9c'); g.fillStyle = '#e0c68e'; estrella(g, c, c, 50); g.fill()
      for (const [x, y] of PIES) { g.fillStyle = '#5a4838'; g.beginPath(); g.arc(x, y, 63, 0, 7); g.fill(); g.fillStyle = '#8f7c66'; g.beginPath(); g.arc(x, y, 60, 0, 7); g.fill(); g.fillStyle = '#5f6a88'; g.beginPath(); g.arc(x, y, 50, 0, 7); g.fill(); g.fillStyle = '#6d7896'; estrella(g, x, y, 44); g.fill() }
      // Grietas y musgo
      for (let i = 0; i < 46; i++) { let x = al(0, 1024), y = al(0, 1024), a = al(0, 6.3); g.strokeStyle = '#3a2c2466'; g.lineWidth = al(1, 2.6); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { a += al(-0.8, 0.8); x += Math.cos(a) * al(6, 20); y += Math.sin(a) * al(6, 20); g.lineTo(x, y) } g.stroke() }
      for (let i = 0; i < 110; i++) { const a = al(0, TAU), r = al(250, 510), k = al(5, 20), x = c + Math.cos(a) * r, y = c + Math.sin(a) * r, d = g.createRadialGradient(x, y, 0, x, y, k); d.addColorStop(0, '#5e6a3a4d'); d.addColorStop(1, '#5e6a3a00'); g.fillStyle = d; g.fillRect(x - k, y - k, k * 2, k * 2) }
    }
    // Desgaste: manchas y rayas finas para que no parezca plástico
    for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? '#ffffff07' : '#0000000d'; g.beginPath(); g.ellipse(al(0, 1024), al(0, 1024), al(10, 70), al(5, 30), al(0, 3), 0, 7); g.fill() }
    for (let i = 0; i < 240; i++) { const x = al(0, 1024), y = al(0, 1024), a = al(0, 6.3), l = al(10, 60); g.strokeStyle = '#ffffff0b'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke() }
  })
  const brilla = P ? m.lienzo(1024, 1024, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); P.pintaBrillo(g, { aroD }) }) : planeta ? m.lienzo(1024, 1024, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.shadowColor = '#6fd8ff'; g.shadowBlur = 14; aroD(g, 503, 6, '#9fe6ff'); aroD(g, 426, 4, '#6fc4ef')
  }) : neon ? m.lienzo(1024, 1024, (g) => {
    const c = 512; g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.shadowColor = '#3b8bff'; g.shadowBlur = 18
    aroD(g, 500, 7, '#6a9cf0'); aroD(g, 422, 4, '#3a62b8'); aroD(g, 196, 3, '#a04a80')
    g.shadowColor = '#5ab4ff'; for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + 0.13; g.fillStyle = '#5fb0ea'; g.beginPath(); g.arc(c + Math.cos(a) * 463, c + Math.sin(a) * 463, i % 3 ? 4 : 9, 0, 7); g.fill() }
  }) : null
  base.anisotropy = 8; if (brilla) brilla.anisotropy = 8
  const suelo = pon(new T.CircleGeometry(11.5, 90), S('#fff', { map: base, side: 0, roughness: neon ? 0.82 : 0.9, ...(brilla ? { emissive: '#fff', emissiveMap: brilla, emissiveIntensity: bueno ? 0.85 : 0.9 } : {}) })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; suelo.material.color.multiplyScalar(P ? P.claro : planeta ? 1.35 : neon ? 1.6 : 1.12)
  const oculta = [] // lo que no se refleja: con toda la grada dentro, el suelo se comía a los Pokémon
  const espejo = bueno ? reflejo(T, m, suelo, { fuerza: P ? P.espejo[0] : planeta ? 0.3 : neon ? 0.3 : 0.14, base: P ? P.espejo[1] : planeta ? 0.03 : neon ? 0.07 : 0, oculta, res: m.calidad === 'alta' ? 0.44 : 0.28 }) : null
  pon(new T.LatheGeometry([[11.5, 0], [11.55, 0.16], [12.1, 0.16], [12.2, -0.6], [15, -0.6]].map((p) => new T.Vector2(...p)), 90), S(P ? P.canto : planeta ? '#4c4a52' : neon ? '#1b2448' : '#8a7462', { roughness: neon ? 0.5 : 0.95 }))

  m.moja = (k) => {
    suelo.material.roughness = (neon ? 0.82 : 0.9) - k * 0.17
    espejo?.lluvia(k)
  }
  // Muro con rótulo de luces y grada con gente
  const FILAS = P ? P.filas : planeta ? 5 : ruinas ? 3 : 11, techo = 1.3 + FILAS * 0.68, borde = 15.25 + FILAS * 0.98, perfil = [[15, -0.6], [15, 1.7], [15.25, 1.7]]; for (let i = 0; i < FILAS; i++) perfil.push([15.25 + i * 0.98, 1.3 + i * 0.68], [16.23 + i * 0.98, 1.3 + i * 0.68]); perfil.push([borde + 0.05, techo + 1], [borde + 0.9, techo + 1], [borde + 0.9, -2])
  // Cada fila: respaldos de los asientos, canto iluminado y una escalera cada quince grados.
  const PASILLOS = 24, gradas = m.lienzo(1024, 128, (g) => {
    const [suelo, silla, luz, canto, paso] = P ? P.gradas : planeta ? ['#22141a', '#5a2f30', '#74443c', '#c49a66', '#f0cf94'] : neon ? ['#0f1630', '#24305c', '#45589a', '#7f9be0', '#dbe6ff'] : ['#57453a', '#7d6856', '#94806c', '#b89f82', '#cdb594']
    g.fillStyle = suelo; g.fillRect(0, 0, 1024, 128); g.fillStyle = canto; g.fillRect(0, 60, 1024, 4)
    if (ruinas) { for (const [y, h, k] of [[2, 27, 0], [30, 28, 1], [66, 28, 0], [95, 31, 1]]) for (let x = 40 - k * 62; x < 986;) { const w = al(92, 150), x0 = Math.max(39, x), x1 = Math.min(985, x + w); g.fillStyle = ['#7d6856', '#86705e', '#77634f', '#8c7664', '#806a5c'][(Math.random() * 5) | 0]; g.beginPath(); g.roundRect(x0 + 1, y, x1 - x0 - 2, h, 4); g.fill(); g.fillStyle = '#ffe2bc1c'; g.fillRect(x0 + 5, y + 1, x1 - x0 - 10, 3); g.fillStyle = '#2a181426'; g.fillRect(x0 + 4, y + h - 4, x1 - x0 - 8, 3); if (Math.random() < 0.3) { g.strokeStyle = '#3a2820'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + w * 0.4, y); g.lineTo(x0 + w * 0.46, y + h * 0.5); g.lineTo(x0 + w * 0.38, y + h); g.stroke() } x += w } for (const y of [0, 64]) { const s = g.createLinearGradient(0, y, 0, y + 60); s.addColorStop(0, '#1e100c00'); s.addColorStop(1, '#1e100c66'); g.fillStyle = s; g.fillRect(0, y, 1024, 60) } }
    else for (let i = 0; i < 8; i++) { const x = 84 + i * 116; g.fillStyle = silla; g.beginPath(); g.roundRect(x, 68, 104, 50, 14); g.fill(); g.fillStyle = luz; g.beginPath(); g.roundRect(x + 5, 70, 94, 9, 5); g.fill(); g.fillStyle = silla; g.beginPath(); g.roundRect(x, 24, 104, 30, 8); g.fill() }
    g.fillStyle = P ? P.pasillo : planeta ? '#4a2e30' : neon ? '#1f2a54' : '#6e5a4a'; g.fillRect(0, 0, 38, 128); g.fillRect(986, 0, 38, 128); g.fillStyle = paso; g.fillRect(0, 56, 32, 8); g.fillRect(992, 56, 32, 8)
  }); gradas.wrapS = gradas.wrapT = T.RepeatWrapping; gradas.repeat.set(PASILLOS, FILAS + 2.5); gradas.anisotropy = 8
  pon(new T.LatheGeometry(perfil.map((p) => new T.Vector2(...p)), 90), S('#fff', { map: gradas, flatShading: true, roughness: 0.9, ...(neon ? { emissive: '#fff', emissiveMap: gradas, emissiveIntensity: planeta ? 0.14 : 0.22 } : {}) }))
  const rotulo = m.lienzo(2048, 128, (g) => {
    g.fillStyle = P ? P.rotulo[0] : planeta ? '#2c1024' : neon ? '#0b1230' : '#3e2c22'; g.fillRect(0, 0, 2048, 128); g.font = '700 54px Unbounded,Lexend,sans-serif'; g.textBaseline = 'middle'
    for (let i = 0; i < 2; i++) { g.fillStyle = P ? P.rotulo[1] : planeta ? '#fff0c8' : neon ? '#e8f0ff' : '#ffd890'; g.fillText(WEB, 40 + i * 1024, 66, 890); g.fillStyle = P ? P.rotulo[2] : planeta ? '#7fe4ff' : neon ? '#bdf04f' : '#8fa0d8'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(958 + i * 1024 + k * 20, 40); g.lineTo(974 + i * 1024 + k * 20, 66); g.lineTo(958 + i * 1024 + k * 20, 92); g.lineTo(966 + i * 1024 + k * 20, 92); g.lineTo(984 + i * 1024 + k * 20, 66); g.lineTo(966 + i * 1024 + k * 20, 40); g.fill() } }
    if (neon) { g.fillStyle = '#0005'; for (let y = 0; y < 128; y += 4) g.fillRect(0, y, 2048, 1) }
  }); rotulo.wrapS = T.RepeatWrapping; rotulo.repeat.set(-9, 1); rotulo.anisotropy = 8
  pon(new T.CylinderGeometry(14.96, 14.96, 0.62, 90, 1, true), B('#fff', neon ? 0.5 : 0.5, { map: rotulo, side: T.BackSide }), 0, 1.2); m.adornos.push((dt) => { rotulo.offset.x = (rotulo.offset.x + dt * 0.000032) % 1 })
  const sitios = []; for (let f = 0; f < FILAS; f++) { const r = 15.72 + f * 0.98, n = Math.floor((TAU * r) / 0.56); for (let i = 0; i < n; i++) { const a = ((i + al(-0.16, 0.16)) / n) * TAU, h = (a / TAU) * PASILLOS; if (Math.abs(h - Math.round(h)) > 0.42 / r * PASILLOS / TAU + 0.02 && Math.random() < (ruinas ? 0.88 : bueno ? 0.95 - f * 0.007 : 0.72)) sitios.push([a, r + al(-0.12, 0.12), 1.24 + f * 0.68, al(0.8, 1.14)]) } }
  oculta.push(publico(T, m, sitios, P ? P.ropa : planeta ? { ropa: ['#f0d23a', '#e0559a', '#8a4fc0', '#f2efe6', '#d8443a', '#4a90d0', '#f09a3a', '#56308a'], luz: ['#ffeed0', '#ffdfe8', '#f0e4ff'], borde: '#ffe6b0' } : neon ? { ropa: ['#e8e4f4', '#c8445a', '#3f7fd0', '#f0b83a', '#7a4fc0', '#3fa68a', '#e07ab0', '#4a4470'], luz: ['#dfe4ff', '#d0e0ff', '#f4e0f4', '#dcebff'], borde: '#e8f0ff' } : { ropa: ['#c4553c', '#d99a3c', '#efe2c8', '#4f74b0', '#8a4a7a', '#5f9468', '#d8708a', '#6a4a3a'], luz: ['#ffdcbc', '#f4cfc4', '#ffe6c8'], borde: '#ffcf94' }))
  oculta.push(flashes(T, m, sitios, Math.round((planeta ? 220 : neon ? 420 : 110) * q.adorno), P ? P.flash : neon ? '#e4ecff' : '#fff0d0'))

  // Vida: banderas entre la gente, una cinta de luces y focos de color que se pasean por el suelo (en las ruinas, el resplandor de las antorchas).
  oculta.push(...banderas(T, m, sitios, Math.round((ruinas ? 16 : planeta ? 24 : 40) * Math.max(0.6, q.adorno)), P ? P.banderas : planeta ? ['#ffd23a', '#ff5aa0', '#4ab0ff', '#9a5af0'] : neon ? ['#ff4a6a', '#2fb4ff', '#ffc42e', '#b45aff', '#3ae09a'] : ['#e8482e', '#f2a92a', '#2f7fd0', '#3aa86a'], P?.emblema))
  if (neon) oculta.push(cinta(T, m, 14.93, 1.61, 0.13, P ? P.cinta : planeta ? ['#ffd070', '#6fd8ff'] : ['#ff5ad8', '#5ac8ff']))
  if (neon) oculta.push(charcos(T, m, (P ? P.charcos : planeta ? ['#ffb84a', '#5ac8ff', '#ff6ac0', '#8a7bff'] : ['#ff6fb8', '#4fb4ff', '#ffc46a', '#38e0c0', '#ff8a5a', '#8fb0ff']).slice(0, bueno ? 6 : 4).map((c) => ({ c, k: P ? P.charco : planeta ? 0.34 : 0.3 })), (o, l, t, i) => { const a = t * (0.22 + 0.05 * i) * (i % 2 ? -1 : 1) + i * 2.1, r = 5.6 + 3 * Math.sin(t * 0.31 + i * 1.7); o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); const e = 1.9 + 0.35 * Math.sin(t * 0.6 + i); o.scale.set(e, 1, e) }))
  else oculta.push(charcos(T, m, [...Array(8)].map(() => ({ c: '#ff9a4a', k: 0.42 })), (o, l, t, i) => { const a = ((i + 0.5) / 8) * TAU, e = 2.5 + 0.18 * Math.sin(t * 9 + i * 2) + 0.12 * Math.sin(t * 21 + i); o.position.set(Math.sin(a) * 10.7, 0, Math.cos(a) * 10.7); o.scale.set(e, 1, e) }))
  if (P) P.monta({ T, m, q, escena, pon, copias, S, B, aro, oculta, borde, techo, bueno })
  else if (planeta) {
    aro(15, 1.72, 0.05, '#ffe3a0', 1.7); aro(11.85, 0.18, 0.045, '#8fe4ff', 1.9); aro(borde + 0.45, techo + 1.05, 0.07, '#fff0c0', 1.7)
    // Colinas de roca con caminos de luz
    const loma = (a, r) => Math.max(-1.5, (r - 24) * 0.12 + 2.2 * Math.sin(a * 5 + r * 0.11) + 1.6 * Math.sin(a * 11 - r * 0.2) + 1.1 * Math.sin(a * 23 + r * 0.5)) + 0.5
    const tierra = new T.RingGeometry(borde + 0.6, 150, 150, 14), tp = tierra.attributes.position; for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), r = Math.hypot(x, y); tp.setXYZ(i, x, r < borde + 2 ? 0 : loma(Math.atan2(y, x), r) * Math.min(1, (r - borde) / 8), y) } tierra.computeVertexNormals()
    pon(tierra, S('#4d3f44', { flatShading: true, roughness: 1 }))
    const paso = (i, [r0, fase]) => { const a = (i / 110) * TAU, r = r0 + 2.5 * Math.sin(a * 6 + fase); return new T.Vector3(Math.cos(a) * r, Math.max(0.2, loma(a, r) * Math.min(1, (r - borde) / 8)) + 0.35, Math.sin(a) * r) }, caminos = [[37, 0], [46, 1.3], [60, 2.4]]
    copias(new T.BoxGeometry(0.3, 0.12, 1), B('#fff0b8', 1.5, { fog: false }), 330, (o, i) => { const c2 = caminos[(i / 110) | 0], p = paso(i % 110, c2), s = paso((i % 110) + 1, c2); o.position.copy(p).lerp(s, 0.5); o.lookAt(s); o.scale.z = p.distanceTo(s) * 0.86 })
    // Ocho torres: metal oscuro, bandas de ventanas, ojos de buey, escudo azul y aros de neón que flotan alrededor
    const NT = 8, RT = 30, giraT = (i) => ((i + 0.5) / NT) * TAU, enT = (o, i, r, y) => { const a = giraT(i); o.position.set(Math.sin(a) * r, y, Math.cos(a) * r); o.rotation.y = a + Math.PI }
    const metal = m.lienzo(256, 256, (g) => { g.fillStyle = '#8c8f96'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 64) { g.fillStyle = ['#84878f', '#94979d', '#7c7f88'][(Math.random() * 3) | 0]; g.fillRect(x + (y % 64 ? 32 : 0), y, 62, 30) } for (let i = 0; i < 90; i++) { g.fillStyle = '#0000001c'; g.fillRect(al(0, 256), al(0, 256), al(2, 5), al(20, 70)) } }, 1); metal.wrapS = metal.wrapT = T.RepeatWrapping; metal.repeat.set(6, 2)
    copias(new T.LatheGeometry([[6.2, -3], [6.2, 3.2], [5.5, 3.7], [5.5, 6], [6.4, 6.4], [6.4, 7.4], [5, 8.1], [4.8, 10.8], [5.2, 11.1], [5.2, 11.9], [4.1, 12.4], [3.9, 14.2], [2.9, 16.2], [1.4, 17.3], [0, 17.6]].map((p) => new T.Vector2(...p)), 28), S('#fff', { side: 0, map: metal, roughness: 0.5, metalness: 0.35 }), NT, (o, i) => { enT(o, i, RT, 0); return i % 2 ? '#6c6f7a' : '#5c5f6a' })
    const ventana = m.lienzo(512, 32, (g) => { g.fillStyle = '#15131c'; g.fillRect(0, 0, 512, 32); for (let i = 0; i < 16; i++) { g.fillStyle = i % 5 ? '#fff2c0' : '#ffe08a'; g.beginPath(); g.roundRect(i * 32 + 3, 4, 26, 24, 4); g.fill() } }); ventana.wrapS = T.RepeatWrapping; ventana.repeat.set(2, 1)
    for (const [r, y, h] of [[6.46, 6.9, 0.7], [5.26, 11.5, 0.6], [6.24, 2.3, 0.5]]) copias(new T.CylinderGeometry(r, r, h, 28, 1, true), B('#fff', 1.45, { map: ventana, fog: false }), NT, (o, i) => { enT(o, i, RT, y) })
    const buey = m.lienzo(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, '#fffef2'); r.addColorStop(0.62, '#fff3cc'); r.addColorStop(0.7, '#3a3a44'); r.addColorStop(1, '#22222a'); g.fillStyle = r; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill() })
    copias(new T.CircleGeometry(0.72, 20), B('#fff', 1.35, { map: buey, alphaTest: 0.5, alphaToCoverage: true, fog: false }), NT * 5, (o, i) => { const k = (i % 5) - 2, a = giraT((i / 5) | 0), g = a + Math.PI + k * 0.42, x = Math.sin(a) * RT, z = Math.cos(a) * RT; o.position.set(x + Math.sin(g) * 5.62, 4.85, z + Math.cos(g) * 5.62); o.rotation.y = g })
    const escudo = m.lienzo(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 10, 128, 128, 126); r.addColorStop(0, '#5fd2ff'); r.addColorStop(0.8, '#1f86c8'); r.addColorStop(1, '#0c3f70'); g.fillStyle = r; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = '#e6fbff'; g.lineWidth = 13; g.beginPath(); g.arc(128, 128, 92, 0, 7); g.moveTo(36, 128); g.lineTo(98, 128); g.moveTo(158, 128); g.lineTo(220, 128); g.stroke(); g.beginPath(); g.arc(128, 128, 30, 0, 7); g.stroke(); g.fillStyle = '#e6fbff'; estrella(g, 128, 129, 19); g.fill() })
    copias(new T.CircleGeometry(1.75, 32), B('#fff', 1.5, { map: escudo, alphaTest: 0.5, alphaToCoverage: true, fog: false }), NT, (o, i) => { enT(o, i, RT - 5.75, 9.4) })
    const aros = copias(new T.TorusGeometry(1, 0.012, 6, 60, 4.7), B('#d04bff', 1.9, { fog: false }), NT * 5, () => {}), oa = new T.Object3D(); oculta.push(aros)
    m.adornos.push((dt, t2) => { for (let i = 0; i < NT * 5; i++) { const n = (i / 5) | 0, k = i % 5, a = giraT(n); oa.position.set(Math.sin(a) * RT, 8.4 + k * 0.36 + 0.18 * Math.sin(t2 * 0.7 + n), Math.cos(a) * RT); oa.rotation.set(Math.PI / 2, 0, t2 * (n % 2 ? 0.1 : -0.1) + n * 1.7, 'YXZ'); oa.scale.set(7.4 + k * 0.06, 7.4 + k * 0.06, 8); oa.updateMatrix(); aros.setMatrixAt(i, oa.matrix) } aros.instanceMatrix.needsUpdate = true })
    // Focos hacia el cielo desde las torres impares
    copias(new T.SphereGeometry(1.7, 20, 14), S('#fff', { side: 0, roughness: 0.3, metalness: 0.6 }), NT / 2, (o, i) => { enT(o, i * 2, RT, 18.4); return '#2a2a34' })
    const luz = m.lienzo(64, 128, (g) => { const r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, '#000'); r.addColorStop(1, '#fff'); g.fillStyle = r; g.fillRect(0, 0, 64, 128) }), haces = !bueno ? [] : [...Array(NT * 2)].map((_, i) => { const n = i >> 2, a = giraT(n * 2), f = pon(new T.CylinderGeometry(3.6, 0.35, 34, 18, 1, true), B(['#8fd6ff', '#c79bff', '#ff9bf0', '#a8f0ff'][i % 4], 1, { map: luz, transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }), Math.sin(a) * RT, 19, Math.cos(a) * RT); f.geometry.translate(0, 17, 0); return f })
    oculta.push(...haces); m.adornos.push((dt, t2) => haces.forEach((f, i) => { f.rotation.set(0.42 * Math.sin(t2 * 0.35 + i * 1.6), 0, 0.5 * Math.cos(t2 * 0.28 + i * 2.1)) }))
    // Bolas de cristal con estrella y cúpulas azules tras la última fila
    const bola = m.lienzo(128, 128, (g) => { const r = g.createRadialGradient(48, 42, 4, 64, 64, 62); r.addColorStop(0, '#ffffffcc'); r.addColorStop(0.5, '#a8d8f466'); r.addColorStop(1, '#5f9ccc99'); g.fillStyle = r; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.strokeStyle = '#e8f8ff'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#ffe79a'; estrella(g, 64, 68, 38); g.fill() })
    copias(new T.PlaneGeometry(1.5, 1.5), B('#fff', 0.85, { map: bola, transparent: true, depthWrite: false, fog: false }), 28, (o, i) => { const a = ((i + 0.5) / 28) * TAU; o.position.set(Math.sin(a) * (borde + 0.45), techo + 2.6, Math.cos(a) * (borde + 0.45)); o.rotation.y = a + Math.PI })
    copias(new T.SphereGeometry(0.8, 20, 10, 0, TAU, 0, Math.PI / 2), S('#fff', { side: 0, roughness: 0.35, metalness: 0.2 }), 28, (o, i) => { const a = ((i + 0.5) / 28) * TAU; o.position.set(Math.sin(a) * (borde + 0.45), techo + 1, Math.cos(a) * (borde + 0.45)); return i % 2 ? '#2f6ea8' : '#275a92' })
    // Rocas que flotan en el cielo y la luna
    copias(new T.IcosahedronGeometry(1, 0), S('#fff', { flatShading: true, fog: false }), Math.round(170 * Math.max(0.4, q.adorno)), (o) => { const a = al(0, TAU), r = al(70, 130); o.position.set(Math.sin(a) * r, al(12, 46), Math.cos(a) * r); o.rotation.set(al(0, 3), al(0, 3), 0); o.scale.setScalar(al(0.4, 1.7)); return ['#6a5560', '#574858', '#7a6468'][(Math.random() * 3) | 0] })
    const luna = new T.Sprite(new T.SpriteMaterial({ fog: false, depthWrite: false, map: m.lienzo(512, 512, (g) => { const h = g.createRadialGradient(256, 256, 150, 256, 256, 256); h.addColorStop(0, '#fff2c866'); h.addColorStop(1, '#fff2c800'); g.fillStyle = h; g.fillRect(0, 0, 512, 512); const r = g.createRadialGradient(210, 200, 20, 256, 256, 190); r.addColorStop(0, '#fffdf0'); r.addColorStop(0.7, '#f1e4c0'); r.addColorStop(1, '#c9b494'); g.fillStyle = r; g.beginPath(); g.arc(256, 256, 180, 0, 7); g.fill(); g.save(); g.clip(); for (let i = 0; i < 34; i++) { const x = al(90, 420), y = al(90, 420), k = al(6, 36); g.fillStyle = '#a8957a44'; g.beginPath(); g.arc(x, y, k, 0, 7); g.fill(); g.fillStyle = '#fff8e033'; g.beginPath(); g.arc(x + k * 0.18, y + k * 0.18, k * 0.82, 0, 7); g.fill() } g.restore() }) })); luna.material.color.multiplyScalar(0.92); luna.position.set(-112, 50, -128); luna.scale.setScalar(74); escena.add(luna)
  } else if (neon) {
    for (const x of [[15, 1.72, 0.045, '#8fc4ff', 2.3], [15, 0.8, 0.025, '#5b8bff', 2.2], [11.85, 0.18, 0.04, '#bdf04f', 1.8], [26.4, 9.95, 0.12, '#5b9bff', 2.4], [21.6, 14.4, 0.18, '#4b8bff', 2.6], [22.8, 15.3, 0.08, '#ff7ae0', 2.6], [19.5, 13.7, 0.06, '#7ab8ff', 2.4]]) aro(...x)
    pon(new T.LatheGeometry([[19.4, 13.7], [21.4, 14.3], [23, 15.4], [22.6, 16.2], [20, 15]].map((p) => new T.Vector2(...p)), 90), S('#1a2750', { roughness: 0.35, metalness: 0.5 }))
    copias(new T.BoxGeometry(0.9, 15, 1.4), S('#fff', { side: 0, roughness: 0.4, metalness: 0.4 }), 12, (o, i) => { const a = ((i + 0.5) / 12) * TAU; o.position.set(Math.sin(a) * 26.8, 8, Math.cos(a) * 26.8); o.rotation.y = a; return '#2c4380' })
    copias(new T.BoxGeometry(0.13, 13, 0.1), B('#fff', 2.6, { fog: false }), 24, (o, i) => { const k = i >> 1, a = ((k + 0.5) / 12) * TAU + (i % 2 ? 0.012 : -0.012); o.position.set(Math.sin(a) * 26, 9.6, Math.cos(a) * 26); o.rotation.y = a; return k % 2 ? '#ff8ad0' : '#6ac0ff' })
    const ventanas = m.lienzo(64, 128, (g) => { g.fillStyle = '#0c0622'; g.fillRect(0, 0, 64, 128); for (let y = 4; y < 128; y += 6) for (let x = 4; x < 64; x += 6) if (Math.random() < 0.5) { g.fillStyle = ['#8a6bff', '#ff8ad8', '#6ac8ff', '#ffe08a'][(Math.random() * 4) | 0]; g.fillRect(x, y, 3, 3) } })
    copias(new T.BoxGeometry(1, 1, 1), B('#fff', 1.5, { map: ventanas, fog: false }), 60, (o, i) => { const a = (i / 60) * TAU, r = al(62, 95), h = al(22, 60); o.position.set(Math.sin(a) * r, h / 2 - 3, Math.cos(a) * r); o.scale.set(al(5, 10), h, al(5, 10)); o.rotation.y = a; return ['#8a7ac0', '#6a5aa8', '#a88ad0'][i % 3] })
    const luz = m.lienzo(64, 128, (g) => { const r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, '#fff'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 64, 128) })
    const focos = !bueno ? [] : [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * TAU + 0.4, f = pon(new T.ConeGeometry(1.5, 15, 20, 1, true), B(['#dfe8ff', '#ff9ad0', '#6ab8ff'][i % 3], 1, { map: luz, transparent: true, opacity: 0.17, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }), Math.sin(a) * 20.5, 14, Math.cos(a) * 20.5); f.geometry.translate(0, -7.5, 0); return f })
    m.adornos.push((dt, t) => focos.forEach((f, i) => { const a = (i / 8) * TAU + 0.4, s = 0.75 + 0.3 * Math.sin(t * 0.5 + i * 1.3); f.rotation.set(Math.cos(a) * s, 0, -Math.sin(a) * s) }))
  } else {
    // El mar: ondas que reflejan el cielo y un camino de luz hacia el sol
    const SOL = new T.Vector3(-126, 17, -121), rumbo = SOL.clone().normalize()
    const mar = pon(new T.CircleGeometry(188, 64), new T.ShaderMaterial({ uniforms: { uT: m.tiempo, uS: { value: rumbo } }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `uniform float uT;uniform vec3 uS;varying vec3 w;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float o(vec2 p){return n(p*.5+vec2(uT*.35,uT*.12))+.55*n(p*1.25-vec2(uT*.3,-uT*.42))+.25*n(p*3.1+uT*.7);}
void main(){vec2 p=w.xz;float d=length(cameraPosition-w),e=.12,k=1./(1.+d*.03);float a=o(p);vec3 N=normalize(vec3((a-o(p+vec2(e,0.)))*1.1*k,e*3.2,(a-o(p+vec2(0.,e)))*1.1*k)),V=normalize(cameraPosition-w),R=reflect(-V,N);R.y=abs(R.y);
float f=pow(1.-max(dot(N,V),0.),4.);vec3 cielo=mix(vec3(.62,.27,.13),vec3(.14,.09,.2),smoothstep(0.,.45,R.y));cielo=mix(cielo,vec3(1.25,.55,.2),pow(max(dot(normalize(vec3(R.x,.02,R.z)),normalize(vec3(uS.x,.02,uS.z))),0.),9.)*.8);
vec3 c=mix(vec3(.028,.04,.09),cielo,.1+.85*f);float s=max(dot(R,uS),0.);c+=vec3(2.6,1.25,.45)*(pow(s,220.)*1.6+pow(s,28.)*.16);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` }), 0, -1.9); mar.rotation.x = -Math.PI / 2; oculta.push(mar)
    // Muro en ruinas: tramos con arco, unos enteros y otros rotos. El dibujo lleva el hueco recortado; el grosor lo ponen dos caras y el intradós.
    const NB = 20, RM = 19.9, GR = 1.3, BASE = 3.1, AM = 9.6, centro = (i) => ((i + 0.5) / NB) * TAU, TEMPLO = new Set([2, 6, 11, 15, 18]), forma = (i) => (i === 12 ? 3 : [0, 1, 0, 2, 1][(i * 7) % 5]), sillar = ['#9a7f68', '#8a705c', '#a88c72', '#7e6654', '#93796a', '#a38468']
    const fachada = m.lienzo(2048, 768, (g) => { for (let v = 0; v < 4; v++) {
      g.save(); g.translate(v * 512, 0); g.beginPath(); g.rect(0, 0, 512, 768); g.clip(); g.beginPath(); g.moveTo(-4, 772)
      const P = [[[0, 96], [70, 70], [150, 90], [256, 60], [360, 84], [430, 66], [512, 96]], [[0, 96], [60, 130], [120, 110], [190, 190], [260, 178], [330, 240], [400, 200], [450, 130], [512, 96]], [[0, 96], [40, 200], [95, 236], [150, 330], [260, 372], [350, 340], [420, 250], [470, 180], [512, 96]], [[0, 96], [30, 260], [70, 420], [130, 520], [230, 590], [330, 574], [420, 470], [470, 280], [512, 96]]][v]
      P.forEach(([x, y], k) => { if (k) for (let q = 1; q < 4; q++) { const [a, b] = P[k - 1]; g.lineTo(a + ((x - a) * q) / 4 + al(-5, 5), b + ((y - b) * q) / 4 + al(-9, 9)) } g.lineTo(x, y) }); g.lineTo(516, 772); g.closePath(); g.clip()
      g.fillStyle = '#4c3a30'; g.fillRect(0, 0, 512, 768); for (let y = 0; y < 768; y += 38) for (let x = -40; x < 512; x += 82) { const X = x + ((y / 38) % 2) * 41 + al(-3, 3); g.fillStyle = sillar[(Math.random() * 6) | 0]; g.beginPath(); g.roundRect(X, y + 2, 78, 34, 5); g.fill(); g.fillStyle = '#ffe2b41c'; g.fillRect(X + 4, y + 4, 70, 4); g.fillStyle = '#0000001f'; g.fillRect(X + 3, y + 29, 72, 6) }
      for (let i = 0; i < 70; i++) { g.fillStyle = i % 2 ? '#00000014' : '#5e6a3a30'; g.beginPath(); g.ellipse(al(0, 512), al(0, 768), al(8, 50), al(6, 30), 0, 0, 7); g.fill() }
      if (v < 3) { for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; g.save(); g.translate(256 + Math.cos(a) * 163, 560 + Math.sin(a) * 163); g.rotate(a + Math.PI / 2); g.fillStyle = i % 2 ? '#b89a7a' : '#a58868'; g.fillRect(-20, -24, 40, 48); g.strokeStyle = '#4c3a30'; g.lineWidth = 3; g.strokeRect(-20, -24, 40, 48); g.restore() } g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(116, 780); g.lineTo(116, 560); g.arc(256, 560, 140, Math.PI, TAU); g.lineTo(396, 780); g.closePath(); g.fillStyle = '#000'; g.fill(); g.globalCompositeOperation = 'source-over' }
      g.restore()
    } }); fachada.anisotropy = 8
    // El mismo sillar para el zócalo, los pilares y los basamentos
    const piedraMapa = (x, y) => { const p = m.lienzo(512, 256, (g) => { g.fillStyle = '#4c3a30'; g.fillRect(0, 0, 512, 256); for (let y2 = 0; y2 < 256; y2 += 32) for (let x2 = -32; x2 < 512; x2 += 64) { g.fillStyle = sillar[(Math.random() * 6) | 0]; g.beginPath(); g.roundRect(x2 + ((y2 / 32) % 2) * 32, y2 + 2, 60, 28, 5); g.fill() } for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#0000001a' : '#5e6a3a2c'; g.beginPath(); g.ellipse(al(0, 512), al(0, 256), al(8, 40), al(5, 22), 0, 0, 7); g.fill() } }); p.wrapS = p.wrapT = T.RepeatWrapping; p.repeat.set(x, y); return p }
    pon(new T.CylinderGeometry(RM + GR + 0.02, RM + GR + 1.4, 5.4, 60, 1, true), S('#fff', { map: piedraMapa(22, 1.6), roughness: 1 }), 0, BASE - 2.7)
    const muroMat = S('#fff', { map: fachada, alphaTest: 0.5, alphaToCoverage: true, roughness: 1 }), vp = [], vu = [], vi = []
    for (let i = 0; i < NB; i++) if (!TEMPLO.has(i)) for (const [r, esp] of [[RM, 0], [RM + GR, 1]]) for (let k = 0; k < 5; k++) { const v = forma(i), n = vp.length / 3; for (const q of [k, k + 1]) for (const y of [0, 1]) { const a = ((i + q / 5) / NB) * TAU; vp.push(Math.sin(a) * r, BASE + y * AM, Math.cos(a) * r); vu.push((v + 0.004 + (q / 5) * 0.992) / 4, y) } vi.push(...(esp ? [n, n + 2, n + 1, n + 1, n + 2, n + 3] : [n, n + 1, n + 2, n + 1, n + 3, n + 2])) }
    const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(new Float32Array(vp), 3)); mg.setAttribute('uv', new T.BufferAttribute(new Float32Array(vu), 2)); mg.setIndex(vi); mg.computeVertexNormals(); pon(mg, muroMat)
    const conArco = [...Array(NB).keys()].filter((i) => !TEMPLO.has(i) && forma(i) < 3), intra = new T.CylinderGeometry(1.76, 1.76, GR + 0.1, 16, 1, true, 0, Math.PI); intra.rotateZ(Math.PI / 2); intra.rotateY(Math.PI / 2); const enM = (o, i, r, y, dx = 0) => { const a = centro(i); o.position.set(Math.sin(a) * r + Math.cos(a) * dx, y, Math.cos(a) * r - Math.sin(a) * dx); o.rotation.y = a }
    copias(intra, S('#6e5847', { roughness: 1 }), conArco.length, (o, k) => { enM(o, conArco[k], RM + GR / 2 - 0.12, BASE + 2.6) }); copias(new T.BoxGeometry(0.12, 2.6, GR), S('#6e5847', { side: 0, roughness: 1 }), conArco.length * 2, (o, k) => { enM(o, conArco[k >> 1], RM + GR / 2 - 0.12, BASE + 1.3, k % 2 ? 1.78 : -1.78) })
    // Pilares entre tramos y escombros
    copias(new T.BoxGeometry(1.15, 1, 1.9), S('#fff', { side: 0, roughness: 1, map: piedraMapa(0.36, 1.7) }), NB, (o, i) => { const a = (i / NB) * TAU, h = 5.9 + 1.3 * Math.sin(i * 4.1); o.position.set(Math.sin(a) * (RM + 0.5), BASE + h / 2, Math.cos(a) * (RM + 0.5)); o.rotation.y = a; o.scale.y = h; return i % 2 ? '#fff' : '#e6d8cc' })
    copias(new T.IcosahedronGeometry(1, 0), S('#fff', { side: 0, flatShading: true, roughness: 1 }), 90, (o) => { const a = al(0, TAU), r = al(21.5, 26), e = al(0.3, 1.4); o.position.set(Math.sin(a) * r, al(-1.8, -0.6), Math.cos(a) * r); o.rotation.set(al(0, 3), al(0, 3), 0); o.scale.set(e, e * 0.8, e); return sillar[(Math.random() * 6) | 0] })
    // Templetes: basamento, ocho columnas y cúpula de mosaico
    const mosaico = m.lienzo(512, 128, (g) => { g.fillStyle = '#b8924e'; g.fillRect(0, 0, 512, 128); for (let y = 0; y < 128; y += 16) for (let x = 0; x < 512; x += 16) { g.fillStyle = ['#c49e58', '#a8843f', '#b8924e'][(Math.random() * 3) | 0]; g.fillRect(x + 1, y + 1, 14, 14) } for (let i = 0; i < 8; i++) { const x = 32 + i * 64; g.fillStyle = '#3f5c94'; g.beginPath(); g.moveTo(x, 18); g.lineTo(x + 27, 64); g.lineTo(x, 110); g.lineTo(x - 27, 64); g.fill(); g.fillStyle = '#7f9ccc'; g.beginPath(); g.moveTo(x, 42); g.lineTo(x + 12, 64); g.lineTo(x, 86); g.lineTo(x - 12, 64); g.fill() } g.fillStyle = '#e4c684'; g.fillRect(0, 0, 512, 6); g.fillRect(0, 122, 512, 6) }); mosaico.wrapS = T.RepeatWrapping; mosaico.repeat.set(2, 1)
    const TP = [...TEMPLO], enTp = (o, k, y) => { const a = centro(TP[k]); o.position.set(Math.sin(a) * 21, y, Math.cos(a) * 21); return a }, YT = 4.1
    copias(new T.CylinderGeometry(3.05, 3.3, 5.8, 20), S('#fff', { side: 0, roughness: 1, map: piedraMapa(4, 1.6) }), 5, (o, k) => { enTp(o, k, YT - 2.9) })
    copias(new T.CylinderGeometry(0.27, 0.32, 4.1, 10), S('#fff', { side: 0, roughness: 0.9 }), 40, (o, i) => { const a = enTp(o, (i / 8) | 0, YT + 2.05), b = a + ((i % 8) / 8) * TAU; o.position.x += Math.sin(b) * 2.45; o.position.z += Math.cos(b) * 2.45; return '#b79a78' })
    copias(new T.CylinderGeometry(2.95, 2.8, 0.85, 24), S('#fff', { side: 0, map: mosaico, roughness: 0.8 }), 5, (o, k) => { enTp(o, k, YT + 4.5) })
    copias(new T.SphereGeometry(2.85, 24, 12, 0, TAU, 0, Math.PI / 2), S('#fff', { map: mosaico, roughness: 0.75 }), 5, (o, k) => { enTp(o, k, YT + 4.9); o.scale.y = 0.82 })
    // Antorchas: ocho pebeteros junto al campo y una llama en cada pilar y en cada templete
    const pies = [...Array(8)].map((_, i) => { const a = ((i + 0.5) / 8) * TAU; return [Math.sin(a) * 13.5, 1.05, Math.cos(a) * 13.5, 1] }), altas = [...Array(NB)].map((_, i) => { const a = (i / NB) * TAU; return [Math.sin(a) * 19.1, 5.2, Math.cos(a) * 19.1, 0.75] }), dentro = TP.map((i) => [Math.sin(centro(i)) * 21, YT + 0.8, Math.cos(centro(i)) * 21, 0.95])
    copias(new T.CylinderGeometry(0.55, 0.32, 1.5, 12), S('#fff', { side: 0, roughness: 0.5, metalness: 0.4 }), 8, (o, i) => { o.position.set(pies[i][0], 0.1, pies[i][2]); return '#5a3e2a' }); copias(new T.CylinderGeometry(0.26, 0.12, 0.6, 8), S('#fff', { side: 0, roughness: 0.6, metalness: 0.3 }), NB, (o, i) => { o.position.set(altas[i][0], 4.75, altas[i][2]); return '#4a3626' })
    const fuegos = [...pies, ...altas, ...dentro], llamas = copias(new T.PlaneGeometry(1, 1), B('#ffb45a', 1.7, { map: particula(T, m)('Fuego', ['#ff5a10', '#ffd24a', 'llama']), blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }), fuegos.length * 2, () => {}), of = new T.Object3D()
    m.adornos.push((dt, t2) => { fuegos.forEach(([x, y, z, e], i) => { const g2 = Math.atan2(m.camara.position.x - x, m.camara.position.z - z); for (let k = 0; k < 2; k++) { const s = e * (1 + 0.18 * Math.sin(t2 * 11 + i * 2.1 + k) + 0.1 * Math.sin(t2 * 23 + i)); of.position.set(x + 0.05 * Math.sin(t2 * 9 + i), y + (k ? 0.55 : 0.3) * e, z); of.rotation.set(0, g2, 0); of.scale.set((k ? 0.75 : 1.2) * s, (k ? 1.9 : 1.6) * s, 1); of.updateMatrix(); llamas.setMatrixAt(i * 2 + k, of.matrix) } }); llamas.instanceMatrix.needsUpdate = true })
    // Restos que asoman del mar, dólmenes y orillas con bosque a los lados; hacia el sol queda despejado
    const lejosDelSol = (a) => Math.cos(a - Math.atan2(SOL.x, SOL.z)) < 0.955
    copias(new T.BoxGeometry(1, 1, 1), S('#fff', { side: 0, flatShading: true, roughness: 1 }), 34, (o, i) => { const a = al(0, TAU), r = al(31, 78), h = al(4, 15) * (lejosDelSol(a) ? 1 : 0.55); o.position.set(Math.sin(a) * r, h * 0.32 - 2, Math.cos(a) * r); o.rotation.set(al(-0.28, 0.28), al(0, 3), al(-0.28, 0.28)); o.scale.set(al(1.4, 3), h, al(1.2, 2.4)); return ['#7a665a', '#6a5850', '#86725f'][i % 3] })
    const dol = [0.3, 1.2, 2.2, 3.05, 4.75, 5.6].map((a, i) => [a, 44 + 9 * (i % 3)]); copias(new T.BoxGeometry(1, 1, 1), S('#fff', { side: 0, flatShading: true, roughness: 1 }), 18, (o, i) => { const [a, r] = dol[(i / 3) | 0], k = i % 3, dx = k === 2 ? 0 : k ? 3 : -3; o.position.set(Math.sin(a) * r + Math.cos(a) * dx, k === 2 ? 9 : 3, Math.cos(a) * r - Math.sin(a) * dx); o.rotation.y = a; o.scale.set(...(k === 2 ? [9.6, 1.5, 2.6] : [1.9, 11, 1.9])); return '#7c6a5e' })
    copias(new T.IcosahedronGeometry(1, 1), S('#fff', { side: 0, flatShading: true, roughness: 1 }), Math.round(260 * Math.max(0.45, q.adorno)), (o, i) => { let a; do a = al(0, TAU); while (Math.cos(a - Math.atan2(SOL.x, SOL.z)) > 0.9); const r = 112 + 24 * Math.random() + 9 * Math.sin(a * 5), e = al(4, 8); o.position.set(Math.sin(a) * r, al(-1, 4), Math.cos(a) * r); o.scale.set(e * 1.25, e, e * 1.25); return ['#3c4a36', '#33402f', '#475540'][i % 3] })
    // Sol bajo con su resplandor
    const disco = (paradas) => m.lienzo(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); paradas.forEach(([k, x]) => r.addColorStop(k, x)); g.fillStyle = r; g.fillRect(0, 0, 256, 256) })
    for (const [mapa, e, x, z] of [[disco([[0, '#ffb06099'], [0.3, '#ff8a4a4a'], [0.65, '#ff7a4014'], [1, '#ff7a4000']]), 96, 0.75, 0.56], [disco([[0, '#fffbe6'], [0.3, '#fff0b8'], [0.36, '#ffc870aa'], [0.7, '#ffa05022'], [1, '#ffa05000']]), 52, 1.7, 0.9]]) { const s = new T.Sprite(new T.SpriteMaterial({ map: mapa, transparent: true, fog: false, depthWrite: false, blending: T.AdditiveBlending })); s.material.color.multiplyScalar(x); s.position.copy(SOL).multiplyScalar(z); s.scale.setScalar(e); s.renderOrder = -1; escena.add(s) }
  }

  // Pantalla gigante: enseña de cerca al que actúa y, entre ataque y ataque, va pasando por todos. Hay otra igual enfrente, que se ve al sobrevolar el campo.
  const marco = new T.Group(); const altoTele = P ? P.altoTele : planeta ? 9.1 : ruinas ? 9.4 : 8.1; marco.position.set(-18.6, altoTele, -5.2); marco.scale.setScalar(neon && !planeta ? 1.18 : 1.05); marco.rotation.y = 1.3; marco.rotation.order = 'YXZ'; marco.rotation.x = 0.12; if (ruinas) { marco.position.set(-16.6, altoTele, -4.6); for (const x of [-4.6, 4.6]) { const p = new T.Mesh(new T.CylinderGeometry(0.28, 0.4, 7, 10), S('#6e5a4a', { side: 0 })); p.position.set(x, -6.6, -0.5); marco.add(p) } } escena.add(marco)
  /* siempre con imagen: en calidad baja era una lámina morada. Ahí solo se pinta más pequeña y menos a menudo */ const ladoTele = { alta: 768, media: 480 }[m.calidad] || 320, tele = new T.WebGLRenderTarget(ladoTele, Math.round((ladoTele * 9) / 16), { samples: m.calidad === 'alta' ? 2 : 0 }), cadaTele = { alta: 3, media: 4 }[m.calidad] || 9, camTele = new T.PerspectiveCamera(30, 16 / 9, 0.1, 120)
  const mk = (g, mat, z) => { const o = new T.Mesh(g, mat); o.position.z = z; marco.add(o); return o }
  mk(new T.BoxGeometry(12.2, 7.2, 0.5), S(P ? P.marco : neon ? '#1c2850' : '#6a4224', { side: 0, roughness: 0.4, metalness: 0.4 }), -0.3)
  if (neon) for (const [w, h, x, y] of [[11.7, 0.07, 0, 3.35], [11.7, 0.07, 0, -3.35], [0.07, 6.7, 5.85, 0], [0.07, 6.7, -5.85, 0]]) mk(new T.BoxGeometry(w, h, 0.05), B(P ? P.luz : planeta ? '#e07bff' : '#8fc4ff', 2.2), 0.02).position.set(x, y, 0.02)
  const cristal = mk(new T.PlaneGeometry(11.2, 6.3), B('#fff', 1, { map: tele.texture, fog: false }), 0)
  // Rótulo de retransmisión: el nombre de quien sale, con una franja del color de su lado, y la trama de la pantalla.
  const rotula = (g, nombre = WEB, mio = true) => {
    g.clearRect(0, 0, 1024, 576); g.fillStyle = '#0000001a'; for (let y = 0; y < 576; y += 6) g.fillRect(0, y, 1024, 2)
    const r = g.createLinearGradient(0, 420, 0, 576); r.addColorStop(0, '#0000'); r.addColorStop(1, P ? P.fondoRotulo : neon ? '#0a1236f0' : '#3a160cf0'); g.fillStyle = r; g.fillRect(0, 420, 1024, 156)
    g.fillStyle = mio ? '#bdf04f' : '#ff5a8a'; g.beginPath(); g.moveTo(40, 480); g.lineTo(60, 480); g.lineTo(48, 540); g.lineTo(28, 540); g.fill(); g.font = '700 56px "Cabin Condensed",Lexend,sans-serif'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(nombre, 78, 512, 860)
    g.fillStyle = '#e8334a'; g.beginPath(); g.roundRect(850, 34, 136, 50, 12); g.fill(); g.fillStyle = '#fff'; g.font = '700 29px "Cabin Condensed",Lexend,sans-serif'; g.fillText(/^es/.test(document.documentElement.lang || 'es') ? 'EN VIVO' : 'LIVE', 866, 60, 104); g.strokeStyle = neon ? '#d8e6ff88' : '#ffe0b088'; g.lineWidth = 6; g.strokeRect(14, 14, 996, 548)
  }
  const letrero = m.lienzo(1024, 576, (g) => rotula(g)); mk(new T.PlaneGeometry(11.2, 6.3), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, map: letrero }), 0.03)
  const otra = marco.clone(); otra.position.set(-marco.position.x, altoTele, -marco.position.z); otra.rotation.y = 1.3 + Math.PI; escena.add(otra); const cristales = [cristal, otra.children[marco.children.indexOf(cristal)]]

  m.sitioSol = ruinas ? [-24, 9, -23] : [-20, 17, -16]
  // Piel, golpes y acabado
  m.topePx = op.ancho ? 3e6 : bueno ? 1.25e6 : 6e5 // más allá no se nota y a una gráfica normal le cuesta el doble
  m.piel = piel(T, m, P ? P.borde : planeta ? '#b9a0ff' : neon ? '#9ab4f4' : '#ffa870'); m.destelloPiel = 0.4; m.medida = [4.2, 2.225, 0.9] /* el estadio es grande: más diferencia entre pequeños y gigantes */; const tr = (m.entrenadores = entrenadores(m, { p: [0, 10.3], r: [0, -10.4], tarima: P ? P.tarima : planeta ? '#4a4654' : neon ? '#25336a' : '#8f6e56', neon })); m.ondaSuave = true; m.calido = op.escenario === 'fragua' || op.escenario === 'marea' || ruinas; m.particula = particula(T, m); golpes(T, m, P ? P.golpe : planeta ? '#8a8078' : neon ? '#5f78b8' : '#a87448'); ambiente(m)
  // Los materiales reciben la luz del propio coliseo.
  if (bueno) { const pm = new T.PMREMGenerator(m.pinta); escena.environment = pm.fromScene(escena, 0.03, 0.1, 220, { size: 128, position: new T.Vector3(0, 2, 0) }).texture; escena.environmentIntensity = neon ? 0.42 : 0.5; pm.dispose() }
  const post = bueno ? acabado(T, m, neon ? { brillo: 0.2, exposicion: P?.exposicion || 1.03, tinte: '#ffffff' } : { brillo: 0.2, exposicion: 1, tinte: '#fffaf6' }) : null
  m.destino = () => post?.escena /* dónde se pinta la escena: lo pide calor.js */; m.alMedir = (w, h) => { post?.mide(w, h); espejo?.mide(w, h) }; m.alCerrar = () => { post?.cierra(); espejo?.cierra(); tele.dispose() }

  let selloG = '', tomaG = null, enTele = null, cuadro = 0, dicho = '', corte = 0
  const llama = (n) => { const [b, ...f] = n.split('-'); return f[0] === 'Mega' ? `Mega ${b}${f[1] ? ' ' + f[1] : ''}` : f.length ? `${b} ${f.join(' ')}` : b }
  // Quién sale en la pantalla: el del plano o, en los generales, uno distinto cada tres segundos y medio.
  // Nunca se queda sin nada que enseñar: los Pokémon, los entrenadores, la grada y el campo desde lo alto.
  const sale = () => {
    if (que !== 'general' && que !== 'grada' && enTele?.grupo.parent) return enTele
    const vivos = Object.values(m.actores).filter((x) => x?.grupo.parent && !x.oculto && x.dibujo), [u, v] = ['p', 'r'].map((l) => tr.actor(l)).map((x) => (x?.grupo.visible ? [x] : [])), L = [...vivos, ...u, 'grada', ...v, 'campo']
    return L[Math.floor(m.tiempo.value / 3.5) % L.length]
  }
  m.pinta.shadowMap.autoUpdate = false
  m.dibuja = () => {
    m.pinta.shadowMap.needsUpdate = true // una vez por cuadro, aunque la escena se dibuje varias
    m.camara.updateMatrixWorld()
    if (++cuadro % cadaTele === 1) {
      const a = sale(), s = m.tiempo.value
      if (typeof a === 'string') {
        if (dicho !== a) { dicho = a; corte = s; rotula(letrero.image.getContext('2d')); letrero.needsUpdate = true }
        const grada = a === 'grada', g = corte * 0.9 + (s - corte) * 0.12, r = grada ? 3 : 11; camTele.position.set(Math.sin(g) * r, grada ? 3.4 : 8, Math.cos(g) * r); camTele.lookAt(grada ? Math.sin(g) * 20 : 0, grada ? 5.2 : 0.4, grada ? Math.cos(g) * 20 : 0); cristal.material.color.setScalar(0.6 + 1.6 * Math.max(0, 1 - (s - corte) * 5))
        cristales.forEach((x) => { x.visible = false }); m.pinta.setRenderTarget(tele); m.pinta.clear(); m.pinta.render(escena, camTele); m.pinta.setRenderTarget(null); cristales.forEach((x) => { x.visible = true })
      } else if (a) {
        if (dicho !== a.pos + a.mon) { dicho = a.pos + a.mon; corte = s; rotula(letrero.image.getContext('2d'), a.f.persona ? tr.nombre(a.pos[1]) : llama(a.mon), a.pos[a.f.persona ? 1 : 0] === 'p'); letrero.needsUpdate = true }
        // La cámara de la pantalla rodea despacio al Pokémon y se le va acercando.
        const k = Math.min(1, (s - corte) / 3.5), g = a.grupo.rotation.y + 0.55 * Math.sin(corte * 1.7) + (k - 0.5) * 0.7, c = a.centro(0.6), l = Math.max(2.1, Math.max(a.alto, (a.ancho || 1) * 0.62) * 2.19) * (1.18 - 0.23 * k); c.y -= a.alto * 0.02
        camTele.position.set(c.x + Math.sin(g) * l, c.y + l * 0.06, c.z + Math.cos(g) * l); camTele.position.y = Math.max(0.3, camTele.position.y); camTele.lookAt(c); cristal.material.color.setScalar(0.6 + 1.6 * Math.max(0, 1 - (s - corte) * 5)); cristales.forEach((x) => { x.visible = false })
        // Las figuras miran a la cámara: mientras se pinta la pantalla, a la suya.
        const giran = [a, ...Object.values(m.actores)].filter((x, i, l) => x?.caras && x.dibujo && l.indexOf(x) === i).map((x) => { const p = x.grupo.position, [f, e] = x.caras, v = [x, x.dibujo.rotation.y, f.visible, e?.visible], de = x === a || !e || Math.cos(Math.atan2(camTele.position.x - p.x, camTele.position.z - p.z) - x.grupo.rotation.y) > 0; x.dibujo.rotation.y = Math.atan2(camTele.position.x - p.x, camTele.position.z - p.z) - x.grupo.rotation.y; f.visible = de; if (e) e.visible = !de; return v })
        m.pinta.setRenderTarget(tele); m.pinta.clear(); m.pinta.render(escena, camTele); giran.forEach(([x, y, f, e]) => { x.dibujo.rotation.y = y; x.caras[0].visible = f; if (x.caras[1]) x.caras[1].visible = e }); m.pinta.setRenderTarget(null); cristales.forEach((x) => { x.visible = true }) }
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
  // En vertical, desde más atrás y más alto: los cuatro se reparten hacia el fondo y no sobra suelo.
  const ALTAS = [
    [[4.3, 3.3, 9.6], [3.2, 3, 9.9], [0, 1, -1], 44],
    [[-4.6, 3.5, 9.2], [-3.4, 3.1, 9.7], [0.1, 1, -1], 44],
    [[5.6, 4.6, 8.4], [4.6, 3.9, 9], [-0.1, 0.8, -0.9], 44],
  ]
  const ZOOM = [0.74, 1.32]
  const DEFRENTE = new Set(['rayo', 'chorro', 'proyectil', 'rafaga', 'viento', 'tajo', 'sonido']); let turnoCam = false, reves = false /* a distancia se alternan dos planos: tras quien ataca y, de frente, desde el lado del rival */, salta = false, critico = false, salida = -1, abre = 40, golpeCam = 0, vAbre = 0, tomas = TOMAS, pausa = 0, vueltas = 0, listo = false, cambia = false
  // Vuelo de entrada: baja desde lo alto de la grada hasta el campo, como al empezar en Gran Coliseo.
  const RUTA = [...(ruinas ? [V(-12, 13.5, 12), V(-3, 9, 16), V(8, 4.5, 13)] /* por dentro del muro */ : [V(-19, 15.5, 17), V(-4, 10, 20), V(9, 4.5, 14)]), V(7.4, 2, 7.2)], VUELO = 4.2; let vuelo = null
  m.vuela = (fin) => { vuelo = { t: m.tiempo.value, fin }; return ESCENARIOS[op.escenario] || ESCENARIOS.neon }
  m.aterriza = () => { const f = vuelo?.fin; vuelo = null; f?.() }
  m.encuadra = (w, h) => { m.topeMio = w / h < 1.15 ? 2.5 : 0 /* en vertical, los tuyos están muy cerca: los enormes no se comen el campo */; tomas = w / h < 1.15 ? ALTAS : TOMAS; toma %= tomas.length; m.fov = tomas === ALTAS ? 1.12 : Math.min(1.45, Math.max(0.94, 1.65 / (w / h))) }
  // Quien va a atacar se ve de frente y desde abajo, con su entrenador detrás.
  m.mirada = (pos) => { const x = m.actores[pos]; if (x) { m.plano('mirada', x); tr.ordena(pos[0]) } }
  const pieGolpe = V(0, 0, 0) // dónde estaba quien ataca al dar el golpe
  m.plano = (q2, x, y, e, crit = false) => {
    // El plano general no corta un ataque a medias: espera un instante y, si llega otro plano, ni sale.
    if (q2 === 'general' && !m.quieto && !listo) { const x2 = tr.reacciona(); if (x2) { salta = true; que = 'reaccion'; a = x2; o = null; est = ''; desde = m.tiempo.value; pausa = desde + 1.7; return } }
    if (q2 === 'general' && !m.quieto && ['impacto', 'apoyo', 'lanza', 'cae'].includes(que) && !listo) { pausa = m.tiempo.value + ({ cae: 0.2, apoyo: 0.7 }[que] || 0.5); return } pausa = 0
    if (q2 === 'impacto' && y) pieGolpe.copy(y.grupo.position)
    // Como en la tele: al arrancar la carrera y al volver del golpe se corta de plano, en vez de cruzar todo el campo.
    if (q2 === 'viaje' || (q2 === 'general' && que === 'impacto' && CONTACTO.has(est))) salta = true
    critico = crit && !m.quieto
    if (q2 === 'prepara') salida = -1
    if (q2 === 'lanza') salida = m.tiempo.value
    cambia = true; const antes = que; if (q2 === 'prepara' && antes === 'mirada' && a === x && CONTACTO.has(e)) { o = y; est = e; return } /* ya lo está enfocando */ if (q2 === 'prepara' && y && e && !CONTACTO.has(e)) q2 = 'lanza'; if (q2 === 'apoyo' && y && y.pos[0] !== x.pos[0]) q2 = 'lanza'; if (q2 === 'lanza' && antes === 'lanza') { est = e || ''; return } if (q2 === 'lanza') { salta = true; turnoCam = !turnoCam; reves = turnoCam && !m.varios && DEFRENTE.has(e) } que = q2; a = x; o = y; est = e || ''; desde = m.tiempo.value; if (x) enTele = x; if (q2 === 'impacto') golpeCam = critico ? 1.25 : 0.55; if (q2 === 'general' && antes !== 'general') toma = (toma + 1) % tomas.length }
  const alto = (x) => x.alto + x.flota, ancho = (x) => Math.max(x.ancho || x.talla * 0.8, (x.fondo || 0) * 0.8)
  // A qué distancia cabe entero, con aire alrededor. Sirve igual para uno de 30 cm que para uno de 9 m.
  const lejos = (x, f, aire = 1.35) => { const t = Math.tan((f * (m.fov || 1) * Math.PI) / 360); return Math.max((alto(x) * aire) / (2 * t), (ancho(x) * aire) / (2 * t * m.camara.aspect)) + (x.fondo || 0.6) * 0.35 }
  const retrato = (x, dir, f, aire, s) => { const d = Math.max(2.3, lejos(x, f, aire)) - s * 0.25; ojo.copy(x.casa).addScaledVector(dir.normalize(), d); blanco.copy(x.casa); blanco.y = alto(x) * 0.5 + 0.06; ojo.y = Math.max(0.4, alto(x) * 0.22) }
  // Plano general: gira y se aleja lo justo para que los cuatro queden enteros.
  const encaja = (f) => {
    const de = blanco.clone().sub(ojo), largo = de.length(), der = V(-de.z, 0, de.x).normalize(), tope = Math.tan((f * (m.fov || 1) * Math.PI) / 360) * m.camara.aspect * 0.9; de.normalize(); let lo = 9, hi = -9
    for (const p in m.actores) { const x = m.actores[p]; if (!x) continue; const r = x.casa.clone().sub(ojo), z = Math.max(1, r.dot(de)), u = r.dot(der), w = ancho(x) * 0.5; lo = Math.min(lo, (u - w) / z); hi = Math.max(hi, (u + w) / z) }
    if (hi < lo) return
    const c = (lo + hi) / 2, e = Math.min(m.camara.aspect < 1.2 ? 1.85 : 1.5, Math.max(1, (hi - lo) / 2 / tope)); blanco.addScaledVector(der, c * largo); ojo.addScaledVector(de, -(e - 1) * largo)
  }
  m.mueveCamara = (dt, t) => {
    if (vuelo && m.quieto) m.aterriza()
    if (pausa && m.tiempo.value >= pausa) { listo = true; m.plano('general'); listo = false }
    // Cámara viva: si no pasa nada, cada nueve segundos enseña a alguien un momento (un Pokémon, otro, un entrenador, la grada) y vuelve al combate. Mientras se elige a quién atacar no se mueve.
    const elige = Object.values(m.actores).some((x) => x?.luce)
    if (m.paseo && !m.quieto && !vuelo && que === 'general' && t - desde > 9 && !elige) {
      const L = [...Object.values(m.actores).filter((x) => x?.en3d && !x.oculto), tr.actor('p'), 'grada', tr.actor('r')].filter(Boolean), x = L[vueltas++ % L.length]
      m.plano(x === 'grada' ? 'grada' : 'paseo', x === 'grada' ? null : x); salta = true; pausa = t + 3.4
    } else if ((que === 'paseo' || que === 'grada') && (!m.paseo || elige)) { m.plano('general'); salta = true }
    if (vuelo) {
      const k = Math.max(0, Math.min(1, (t - vuelo.t) / VUELO)), s = k * k * (3 - 2 * k); m.ojo.set(0, 0, 0); RUTA.forEach((p, i) => m.ojo.addScaledVector(p, [1, 3, 3, 1][i] * s ** i * (1 - s) ** (3 - i))); m.blanco.set(-0.4, 2.4 - 1.2 * s, -4 + 3.4 * s); abre = 54 - 14 * s; m.camara.fov = abre * (m.fov || 1); m.camara.updateProjectionMatrix()
      relleno.position.copy(m.ojo); relleno.target.position.copy(m.blanco); relleno.target.updateMatrixWorld(); primero = false; desde = t; rap = 1.2; if (k === 1) m.aterriza(); return
    }
    const s = que === 'general' ? t - desde : Math.min(t - desde, 1.8); let f = 40, r = 3.2
    if (que === 'grada' && !m.quieto) { const g = 2.2 + desde * 0.7 + (t - desde) * 0.07; ojo.set(Math.sin(g) * 2, 3, Math.cos(g) * 2); blanco.set(Math.sin(g) * 20, 5, Math.cos(g) * 20); f = 38; r = 3 }
    else if (que === 'general' || m.quieto || !a) { const [d, h, b, ap0] = tomas[m.quieto ? 0 : toma], ap = ap0, k = m.quieto ? 0 : 0.5 - 0.5 * Math.cos(Math.min(s, 40) * 0.32); ojo.set(...d).lerp(V(...h), k); blanco.set(...b); f = ap * ZOOM[0]; r = s < 1.6 ? 3.6 : 2.1 /* llega pronto a que se vean los cuatro */
      // La toma se corrige para que los cuatro quepan centrados, nadie tape a nadie y ninguno quede bajo los paneles. El paseo de la cámara va encima.
      const n = m.quieto ? 0 : toma, ya = n + '·' + m.sello(); if (ya !== selloG || !tomaG) { selloG = ya; const medio = V(...d).lerp(V(...h), 0.5), lejano = medio.clone().sub(blanco).multiplyScalar(ZOOM[1]).add(blanco) /* más lejos y con más zoom: los rivales no salen diminutos */; tomaG = m.encuadre(lejano, V(...b), ap * ZOOM[0] * (m.fov || 1), { radio: 14.2, giros: [0, -0.12, 0.12, -0.24, 0.24, -0.38, 0.38, -0.55, 0.55, -0.75, 0.75], alzas: [0, -0.6, 0.7, 1.5, 2.4], lejos: [0.7, 1.4], ...m.zona }); tomaG.medio = medio }
      ojo.sub(tomaG.medio).multiplyScalar(0.55).add(tomaG.ojo); blanco.copy(tomaG.blanco); if (!m.quieto) { ojo.y += 0.7 * m.vistaCampo; f += 2 * m.vistaCampo } if (m.quieto) r = 99 }
    else {
      const hacia = a.casa.z > 0 ? -1 : 1 // hacia el centro del campo
      if (que === 'mirada' || que === 'prepara') { f = 44; r = 5; retrato(a, V(0.5 - a.casa.x * 0.12, 0, hacia), f, 1.45, s); if (o && est && o !== a) blanco.x += 0.12 }
      else if (que === 'lanza' && ['suelo', 'estallido'].includes(est)) {
        ojo.set(5, 5.4, 8.6); blanco.set(0, 0.8, 0); f = 49; r = 4; encaja(f)
      }
      else if (que === 'lanza' && o) { // en diagonal: uno en primer término y el otro al fondo, con el ataque cruzando el plano
        const at = reves ? o : a, ob = reves ? a : o, u = V(ob.casa.x - at.casa.x, 0, ob.casa.z - at.casa.z).normalize(), l = V(-u.z, 0, u.x), amigo = m.actores[at.pos[0] + (1 - at.pos[1])]
        if (amigo ? l.dot(V(amigo.casa.x - at.casa.x, 0, amigo.casa.z - at.casa.z)) > 0 : l.x < 0) l.negate()
        const g = alto(at), g2 = alto(ob), w = ancho(at), e2 = Math.min(1.5, Math.max(1, 1.3 / m.camara.aspect)) * (m.varios ? 1.15 : 1), t2 = m.tiempo.value - desde, k = salida >= 0 ? Math.min(1, (m.tiempo.value - salida) / 0.5) : 0
        f = (reves ? 38 : est === 'cielo' ? 50 : 45) - 3 * k; r = 6
        ojo.copy(at.casa).addScaledVector(u, -(1.5 + 0.55 * g + 0.45 * w) * e2 + 0.3 * k + 0.12 * Math.min(2, t2)).addScaledVector(l, (1.7 + 0.35 * g + 0.6 * w) * e2); ojo.y = 0.75 + Math.max(g * 0.42, g2 * 0.24)
        blanco.copy(at.casa).lerp(ob.casa, (reves ? 0.38 : 0.42) + 0.1 * k); blanco.y = Math.max(0.8, g * 0.3 + g2 * 0.2) + (est === 'cielo' ? 0.8 : 0)
      }
      else if ((que === 'viaje' || que === 'impacto') && o && CONTACTO.has(est)) { // detrás del hombro de quien ataca: los dos en el plano desde la carrera hasta el golpe
        const va = que === 'viaje', at = va ? a : o, ob = va ? o : a, pie = va ? at.grupo.position : pieGolpe, u = V(ob.casa.x - at.casa.x, 0, ob.casa.z - at.casa.z).normalize(), l = V(-u.z, 0, u.x), amigo = m.actores[at.pos[0] + (1 - at.pos[1])]
        if (amigo && l.dot(V(amigo.casa.x - at.casa.x, 0, amigo.casa.z - at.casa.z)) > 0) l.negate()
        const g = Math.max(alto(at), alto(ob) * 0.85), w = Math.max(ancho(at), ancho(ob) * 0.8), e2 = Math.min(1.55, Math.max(1, 1.35 / m.camara.aspect))
        f = critico ? 41 : 46; r = va ? 8 : 9
        ojo.set(pie.x, 0, pie.z).addScaledVector(u, -(0.9 + 0.62 * g + 0.25 * w) * e2).addScaledVector(l, (1.5 + 0.7 * w) * e2); ojo.y = 0.55 + g * 0.42 + pie.y * 0.25
        blanco.set(pie.x, 0, pie.z).lerp(ob.casa, va ? 0.45 : 0.56); blanco.y = g * 0.44 + pie.y * 0.45
      }
      else if (que === 'viaje') { const g = Math.max(alto(a), alto(o)); f = 48; r = 7; const z = a.grupo.position.z * 0.4 + o.casa.z * 0.5; ojo.set(Math.max(a.casa.x, o.casa.x) + 3.6 + g * 0.8, 0.8 + g * 0.12, z * 0.35); blanco.set((a.grupo.position.x + o.casa.x) / 2, g * 0.45 + a.grupo.position.y * 0.3, z) }
      else if (que === 'impacto') { f = critico ? 38 : 42; r = critico ? 9 : 6.5; const g = Math.max(alto(a), o && est !== 'x' ? alto(o) * 0.8 : 0), d = Math.max(3.1, lejos(a, f, 1.5)); ojo.copy(a.casa).addScaledVector(V(1.05, 0, hacia * 0.95).normalize(), d + 0.4); ojo.y = (critico ? 0.24 : 0.55) + g * 0.18; blanco.copy(a.casa); blanco.z += hacia * 0.55; blanco.y = alto(a) * 0.48 + 0.05 }
      else if (que === 'apoyo') { f = 44; r = 4; retrato(a, V(0.95 - a.casa.x * 0.1, 0, hacia), f, 1.75, s) }
      else if (que === 'cae') { f = 42; r = 4; retrato(a, V(0.8, 0, hacia), f, 1.7, 0); ojo.y = 0.75 + alto(a) * 0.22; blanco.y = alto(a) * 0.32 }
      else if (que === 'tira') { f = 42; r = 5; retrato(a, V(0.62, 0, hacia), f, 1.9, 0); ojo.y = 1.15; blanco.y = 1.35; blanco.z += hacia * 0.7 } // el entrenador lanza la Ball hacia el campo
      else if (que === 'paseo') { f = 38; r = 2.6; retrato(a, V(a.casa.z > 0 ? -0.6 : 0.6, 0, hacia), f, a.f.persona ? 1.35 : 1.6, s); if (a.f.persona) { ojo.y = 1.1; blanco.y = 1.35 } }
      else if (que === 'reaccion') { f = 36; r = 3; retrato(a, V(a.casa.z > 0 ? -0.5 : 0.5, 0, hacia), f, 1.3, s * 1.4); ojo.y = 1.05; blanco.y = 1.35 } // cómo se lo toma su entrenador
      else if (que === 'gana') { f = 44; r = 2.4; retrato(a, V(0.04, 0, hacia) /* por el pasillo entre los dos Pokémon */, f, 1.75, s); ojo.y = 1.3; blanco.y = 1.3 }
      else { f = 42; r = que === 'mega' ? 4 : 3.4; retrato(a, V(0.45, 0, hacia), f, que === 'mega' ? 1.6 : 1.7, s) } // entra, retira, mega
    }
    // El lanzamiento arranca en la mano y acaba en la posición del Pokémon.
    if (!m.quieto && que === 'entra' && a) {
      const k = Math.max(0, 1 - s / 0.46)
      ojo.y += k * 0.58; blanco.y += k * 0.94; f += k * 6
    }
    // Arranca y frena con suavidad: la rapidez también se desliza.
    rap += (r - rap) * Math.min(1, dt * 0.012)
    // De un plano a otro: si está cerca y mira parecido, la cámara va; si no, se corta, como en la tele. Un barrido que cruza medio estadio marea.
    if (cambia) { cambia = false; const va = V().subVectors(m.blanco, m.ojo).normalize(), viene = V().subVectors(blanco, ojo).normalize(); if (m.ojo.distanceTo(ojo) > 6.5 || va.dot(viene) < 0.35) salta = true }
    if (primero || salta || m.quieto) {
      m.corta(ojo, blanco); if (salta && !m.quieto) m.ojo.addScaledVector(V().subVectors(ojo, blanco), 0.055) // tras el corte entra un poco más abierta y se asienta
      abre = f; vAbre = 0; primero = salta = false
    } else { m.lleva(dt, ojo, blanco, rap); const w = 5, h = Math.min(dt, 60) / 1000, x = w * h, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), d = abre - f, q3 = (vAbre + w * d) * h; vAbre = (vAbre - w * q3) * e; abre = f + (d + q3) * e }
    m.ojo.y = Math.max(0.35, m.ojo.y)
    // Si al pasar roza a alguien que no es el protagonista, se aparta por fuera en vez de atravesarlo.
    if (!m.quieto) for (const p in m.actores) { const x = m.actores[p]; if (!x) continue; const dx = m.ojo.x - x.grupo.position.x, dz = m.ojo.z - x.grupo.position.z, d = Math.hypot(dx, dz) || 0.01, hueco = Math.max(0.9, ancho(x) * 0.55 + 0.35); if (d < hueco && m.ojo.y < alto(x) + 0.5) { const e = ((hueco - d) / d) * Math.min(1, dt * 0.012); m.ojo.x += dx * e; m.ojo.z += dz * e } }
    // En un plano cerrado, quien no actúa y se queda justo delante del protagonista no se dibuja mientras dure.
    for (const p in m.actores) { const x = m.actores[p]; if (!x) continue; let tapa = false; if (a && x !== a && !m.quieto && ['mirada', 'paseo', 'prepara', 'apoyo', 'mega', 'viaje', 'impacto', 'lanza'].includes(que) && (x !== o || que === 'mirada')) { const vx = a.grupo.position.x - m.ojo.x, vz = a.grupo.position.z - m.ojo.z, L = Math.hypot(vx, vz) || 1, qx = x.grupo.position.x - m.ojo.x, qz = x.grupo.position.z - m.ojo.z, h = (qx * vx + qz * vz) / L; tapa = h > -0.6 && h < L * 0.85 && Math.abs(qx * vz - qz * vx) / L < ancho(x) * 0.45 + ancho(a) * 0.3 } x.grupo.visible = !tapa && !x.oculto }
    golpeCam *= Math.exp(-dt / 130)
    relleno.position.copy(m.ojo); relleno.position.y += 2.5; relleno.target.position.copy(m.blanco); relleno.target.updateMatrixWorld()
    const v = abre * (m.fov || 1) * (1 - (m.quieto || m.calma ? 0 : golpeCam * 0.07)); if (Math.abs(v - m.camara.fov) > 0.01) { m.camara.fov = v; m.camara.updateProjectionMatrix() }
  }
  return m
}
