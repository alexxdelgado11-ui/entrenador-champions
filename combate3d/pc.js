// Vista del ordenador: coliseo con grada, pantalla gigante y cámara de retransmisión. Dos escenarios. Aquí no hay nada del campo del móvil.
import { Mundo, al } from './escena3d.js'
export const ESCENARIOS = { neon: 'Coliseo nocturno', piedra: 'Coliseo al atardecer' }
const PUESTOS = { p0: [-1.6, 4.3, Math.PI - 0.1], p1: [1.6, 3.8, Math.PI + 0.1], r0: [-1.6, -4, 0.1], r1: [1.6, -4.5, -0.1] }

export function crear(op) {
  const neon = op.escenario !== 'piedra', m = new Mundo({ ...op, puestos: PUESTOS, oscuro: neon }), { T, escena, q } = m
  const L = (c, o) => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide, ...o }), B = (c, o) => new T.MeshBasicMaterial({ color: c, ...o }), TAU = Math.PI * 2
  const pon = (g, mat, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, mat); o.position.set(x, y, z); escena.add(o); return o }
  const copias = (geo, mat, n, fn) => { const x = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < n; i++) { o.rotation.set(0, 0, 0); o.scale.setScalar(1); const t = fn(o, i); o.updateMatrix(); x.setMatrixAt(i, o.matrix); if (t) x.setColorAt(i, c.set(t)) } x.frustumCulled = false; escena.add(x); return x }
  if (neon) { m.sol.color.set('#e9e2ff'); m.sol.intensity = 2.5; m.sol.position.set(5, 11, 6); m.cielo.color.set('#b9a4ff'); m.cielo.groundColor.set('#5a2fb0'); m.cielo.intensity = 1.9; escena.fog = new T.Fog('#1a0d3c', 34, 130) }
  else { m.sol.color.set('#ffd9a0'); m.sol.intensity = 2.9; m.sol.position.set(9, 8, -3); m.cielo.color.set('#ffd2b8'); m.cielo.groundColor.set('#a8623a'); m.cielo.intensity = 1.8; escena.fog = new T.Fog('#e89a6a', 45, 170) }

  // Cielo
  pon(new T.SphereGeometry(190, 32, 18), B('#fff', { side: T.BackSide, fog: false, map: m.lienzo(neon ? 1024 : 512, 512, (g, w, h) => {
    const r = g.createLinearGradient(0, 0, 0, h); for (const [k, c] of neon ? [[0, '#070318'], [0.35, '#160a3c'], [0.5, '#4a1f8f'], [0.56, '#1a0d3c'], [1, '#0a0520']] : [[0, '#4a4a9a'], [0.25, '#a8628f'], [0.4, '#f08a5a'], [0.49, '#ffd38a'], [0.53, '#e89a6a'], [1, '#7a4a3a']]) r.addColorStop(k, c)
    g.fillStyle = r; g.fillRect(0, 0, w, h)
    if (neon) for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(255,255,255,${al(0.2, 0.95)})`; g.fillRect(al(0, w), al(0, h * 0.46), al(0.6, 1.8), al(0.6, 1.8)) }
    else for (let i = 0; i < 34; i++) { g.fillStyle = ['#ffb98a55', '#ff8a7a44', '#ffe0b055'][i % 3]; g.beginPath(); g.ellipse(al(0, w), al(h * 0.22, h * 0.46), al(30, 90), al(3, 9), 0, 0, 7); g.fill() }
  }) }))

  // Suelo de combate
  const dib = m.lienzo(1024, 1024, (g) => {
    const c = 512, aro = (r, a, col) => { g.strokeStyle = col; g.lineWidth = a; g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke() }
    if (neon) {
      g.fillStyle = '#1b1136'; g.fillRect(0, 0, 1024, 1024)
      g.strokeStyle = '#2c1d55'; g.lineWidth = 3; for (let i = 0; i <= 1024; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke() }
      g.shadowColor = '#b04bff'; g.shadowBlur = 22; aro(490, 9, '#d79bff'); aro(330, 5, '#a55bff'); aro(318, 2, '#e8c8ff'); aro(120, 5, '#c98bff'); aro(60, 3, '#a55bff')
      for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU, r0 = 345 + (i % 3) * 22, r1 = r0 + 60; g.strokeStyle = '#8a48e0'; g.lineWidth = 3; g.beginPath(); g.arc(c, c, r0, a, a + 0.12); g.lineTo(c + Math.cos(a + 0.12) * r1, c + Math.sin(a + 0.12) * r1); g.stroke() }
      g.shadowColor = '#bdf04f'; g.strokeStyle = '#bdf04f'; g.lineWidth = 5; g.beginPath(); g.moveTo(182, c); g.lineTo(390, c); g.moveTo(634, c); g.lineTo(842, c); g.stroke()
    } else {
      g.fillStyle = '#c99a6a'; g.fillRect(0, 0, 1024, 1024)
      for (let r = 500; r > 30; r -= 47) { const n = Math.max(8, Math.round(r / 11)); for (let i = 0; i < n; i++) { const a = ((i + (r % 2) / 2) / n) * TAU; g.fillStyle = ['#d3a675', '#c4925f', '#dcb285', '#b98755'][(Math.random() * 4) | 0]; g.beginPath(); g.arc(c, c, r, a, a + TAU / n); g.arc(c, c, r - 47, a + TAU / n, a, true); g.closePath(); g.fill(); g.strokeStyle = '#8f6238'; g.lineWidth = 3; g.stroke() } }
      aro(330, 10, '#f3dcae'); aro(120, 8, '#f3dcae'); g.strokeStyle = '#f3dcae'; g.lineWidth = 8; g.beginPath(); g.moveTo(182, c); g.lineTo(390, c); g.moveTo(634, c); g.lineTo(842, c); g.stroke()
    }
  }); dib.anisotropy = 8
  const suelo = pon(new T.CircleGeometry(11.5, 72), L('#fff', { map: dib, side: 0, ...(neon ? { emissive: '#fff', emissiveMap: dib, emissiveIntensity: 0.55 } : {}) })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true
  const borde = neon ? '#2a1a52' : '#b8844f'
  pon(new T.LatheGeometry([[11.5, 0], [11.9, 0.28], [12.5, 0.28], [12.5, -0.6], [15, -0.6]].map((p) => new T.Vector2(...p)), 72), L(borde))

  // Grada: escalones en redondo y público (una sola orden de dibujo)
  const FILAS = 9, perfil = [[15, -0.6], [15, 1.5]]; for (let i = 0; i < FILAS; i++) perfil.push([15.3 + i * 1.15, 1.5 + i * 0.78], [16.45 + i * 1.15, 1.5 + i * 0.78]); perfil.push([25.8, 9.6], [27, 9.6], [27, 0])
  pon(new T.LatheGeometry(perfil.map((p) => new T.Vector2(...p)), 72), L(neon ? '#241746' : '#c08a58', { flatShading: true }))
  const ropa = neon ? ['#6a3ad0', '#c04aa8', '#3a86c8', '#8a7ad8', '#b8acd8', '#4a2f90', '#7d9a3a'] : ['#b8452f', '#d89a3a', '#ead9b8', '#5a7ab0', '#8a4a2f', '#6a8a5a'], cara = neon ? ['#b88ab0', '#8a5a88', '#caa0c0'] : ['#f0c49a', '#c48a5a', '#8a5a3a']
  const salta = (c) => { const t = L(c, { side: 0 }); t.onBeforeCompile = (s) => { s.uniforms.uT = m.tiempo; s.uniforms.uE = m.emocion; s.vertexShader = 'uniform float uT;uniform float uE;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;float f=instanceMatrix[3].x*3.1+instanceMatrix[3].z*2.3;transformed.y+=(.03+.28*uE)*abs(sin(uT*(3.+4.*uE)+f));') }; return t }
  // Cada persona: cuerpo y cabeza, con un hueco parecido entre asientos.
  const N = Math.round(3600 * q.adorno), sitios = [...Array(N)].map((_, i) => { const f = i % FILAS; return [al(0, TAU), 15.75 + f * 1.15 + al(0, 0.5), 1.5 + f * 0.78, al(0.85, 1.12)] })
  const sienta = (h) => (o, i) => { const [a, r, y, e] = sitios[i]; o.position.set(Math.sin(a) * r, y + h * e, Math.cos(a) * r); o.rotation.y = a; o.scale.setScalar(e) }
  const cuerpo = sienta(0.3), cabeza = sienta(0.68), uno = (l) => l[(Math.random() * l.length) | 0]
  copias(new T.CylinderGeometry(0.12, 0.2, 0.6, 6), salta('#fff'), N, (o, i) => (cuerpo(o, i), uno(ropa)))
  copias(new T.IcosahedronGeometry(0.135, 1), salta('#fff'), N, (o, i) => (cabeza(o, i), uno(cara)))

  if (neon) {
    // Aros de luz, focos y ciudad
    for (const [r, y, g, c] of [[15, 1.55, 0.06, '#e07bff'], [12.5, 0.3, 0.05, '#bdf04f'], [26.4, 9.7, 0.13, '#b05bff'], [21, 14.5, 0.2, '#a24bff'], [22.4, 15.3, 0.09, '#ff7ae0']]) { const x = pon(new T.TorusGeometry(r, g, 6, 90), B(c, { fog: false }), 0, y); x.rotation.x = Math.PI / 2 }
    pon(new T.CylinderGeometry(22, 21.2, 0.8, 72, 1, true), L('#1e1240'), 0, 14.9)
    copias(new T.BoxGeometry(0.5, 14, 0.8), L('#33206a', { side: 0 }), 12, (o, i) => { const a = ((i + 0.5) / 12) * TAU; o.position.set(Math.sin(a) * 26.6, 8, Math.cos(a) * 26.6); o.rotation.y = a; return '#4a2f90' })
    copias(new T.BoxGeometry(0.16, 13.6, 0.1), B('#fff', { fog: false }), 12, (o, i) => { const a = ((i + 0.5) / 12) * TAU; o.position.set(Math.sin(a) * 26.1, 8, Math.cos(a) * 26.1); o.rotation.y = a; return i % 2 ? '#d77bff' : '#7ab8ff' })
    const ventanas = m.lienzo(64, 128, (g) => { g.fillStyle = '#120a2e'; g.fillRect(0, 0, 64, 128); for (let y = 4; y < 128; y += 8) for (let x = 4; x < 64; x += 8) if (Math.random() < 0.5) { g.fillStyle = ['#8a6bff', '#ff8ad8', '#6ac8ff', '#ffe08a'][(Math.random() * 4) | 0]; g.fillRect(x, y, 4, 4) } })
    copias(new T.BoxGeometry(1, 1, 1), B('#fff', { map: ventanas, fog: false }), 46, (o, i) => { const a = (i / 46) * TAU, r = al(62, 95), h = al(18, 52); o.position.set(Math.sin(a) * r, h / 2 - 3, Math.cos(a) * r); o.scale.set(al(6, 11), h, al(6, 11)); o.rotation.y = a; return ['#8a7ac0', '#6a5aa8', '#a88ad0'][i % 3] })
    const luz = m.lienzo(4, 128, (g) => { const r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, '#fff'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 4, 128) })
    const focos = q.adorno < 0.5 ? [] : [0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * TAU + 0.4, f = pon(new T.ConeGeometry(2.4, 24, 18, 1, true), B(['#8a5bff', '#ff5ad0', '#5aa8ff'][i % 3], { map: luz, transparent: true, opacity: 0.16, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }), Math.sin(a) * 21, 14, Math.cos(a) * 21); f.geometry.translate(0, -12, 0); return f })
    m.adornos.push((dt, t) => focos.forEach((f, i) => { f.rotation.set(Math.sin(t * 0.5 + i) * 0.5, 0, Math.cos(t * 0.4 + i * 1.7) * 0.5) }))
  } else {
    // Columnas con arcos, estandartes, fuegos y montañas
    const N2 = 20, en = (i, r) => { const a = (i / N2) * TAU; return [Math.sin(a) * r, Math.cos(a) * r, a] }
    copias(new T.CylinderGeometry(0.62, 0.75, 8, 10), L('#fff', { side: 0 }), N2, (o, i) => { const [x, z] = en(i, 26.6); o.position.set(x, 13.4, z); return '#e2b483' })
    copias(new T.BoxGeometry(2, 0.6, 2), L('#fff', { side: 0 }), N2 * 2, (o, i) => { const [x, z, a] = en(i >> 1, 26.6); o.position.set(x, i % 2 ? 17.5 : 9.7, z); o.rotation.y = a; return '#cf9c69' })
    copias(new T.TorusGeometry(3.6, 0.5, 6, 14, Math.PI), L('#fff', { side: 0 }), N2, (o, i) => { const [x, z, a] = en(i + 0.5, 26.3); o.position.set(x, 17.7, z); o.rotation.y = a; return '#dba975' })
    copias(new T.BoxGeometry(8.9, 1.3, 1.7), L('#fff', { side: 0 }), N2, (o, i) => { const [x, z, a] = en(i + 0.5, 26.4); o.position.set(x, 22, z); o.rotation.y = a; return '#d5a26e' })
    const tela2 = m.lienzo(64, 160, (g) => { g.fillStyle = '#9a1f2f'; g.fillRect(0, 0, 64, 160); g.strokeStyle = '#f0c060'; g.lineWidth = 5; g.strokeRect(5, 5, 54, 150); g.fillStyle = '#f0c060'; g.translate(32, 74); g.rotate(0.785); g.fillRect(-13, -13, 26, 26); g.clearRect(-6, -6, 12, 12) })
    copias(new T.PlaneGeometry(1.7, 4.6), L('#fff', { map: tela2 }), N2, (o, i) => { const [x, z, a] = en(i, 25.7); o.position.set(x, 14, z); o.rotation.y = a + Math.PI; return '#fff' })
    const pies = [...Array(8)].map((_, i) => { const a = ((i + 0.5) / 8) * TAU; return [Math.sin(a) * 13.7, Math.cos(a) * 13.7] })
    copias(new T.CylinderGeometry(0.62, 0.36, 1.5, 8), L('#fff', { side: 0 }), 8, (o, i) => { o.position.set(pies[i][0], 0.2, pies[i][1]); return '#8a5a35' })
    let s = 0; m.adornos.push((dt) => { s += dt; if (s > 90 / q.partes) { s = 0; for (const [x, z] of pies) if (Math.random() < 0.5) m.chispas.una('Fuego', new T.Vector3(x + al(-0.3, 0.3), 1.1, z + al(-0.3, 0.3)), new T.Vector3(al(-0.2, 0.2), al(1, 1.8), 0), { ms: 620, tam: al(0.6, 1), crece: -0.6 }) } })
    copias(new T.ConeGeometry(1, 1, 5), L('#fff', { side: 0, flatShading: true }), 30, (o, i) => { const a = (i / 30) * TAU, h = al(16, 38); o.position.set(Math.sin(a) * 120, h / 2 - 4, Math.cos(a) * 120); o.scale.set(al(18, 30), h, al(18, 30)); return ['#7a4a6a', '#8a5570', '#6a4268'][i % 3] })
    const sol = new T.Sprite(new T.SpriteMaterial({ map: m.lienzo(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, '#fffbe0'); r.addColorStop(0.25, '#ffe29a'); r.addColorStop(1, '#ff9a5000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) }), fog: false, depthWrite: false })); sol.position.set(140, 24, -70); sol.scale.setScalar(70); escena.add(sol)
  }

  // Pantalla gigante: enseña de cerca al que actúa. En calidad baja se queda con un dibujo fijo.
  const marco = new T.Group(); marco.position.set(-18.9, 7.4, -5.2); marco.rotation.y = 1.3; marco.rotation.order = 'YXZ'; marco.rotation.x = 0.12; escena.add(marco)
  const viva = q.adorno > 0.5, tele = viva ? new T.WebGLRenderTarget(384, 216) : null, camTele = new T.PerspectiveCamera(30, 16 / 9, 0.1, 120)
  const mk = (g, mat, z) => { const o = new T.Mesh(g, mat); o.position.z = z; marco.add(o); return o }
  mk(new T.BoxGeometry(12, 7, 0.5), L(neon ? '#3a2478' : '#8a5a35', { side: 0 }), -0.3)
  const cristal = mk(new T.PlaneGeometry(11.2, 6.3), B(viva ? '#fff' : neon ? '#7a3fd0' : '#d08a4a', { map: tele?.texture || null, fog: false }), 0)
  let enTele = null, cuadro = 0
  m.antesDePintar = () => {
    if (!viva || ++cuadro % 3) return
    const a = enTele?.grupo.parent ? enTele : m.actores.p0 || m.actores.r0; if (!a) return
    const c = a.centro(0.65), d = new T.Vector3(Math.sin(a.grupo.rotation.y), 0.12, Math.cos(a.grupo.rotation.y)); camTele.position.copy(c).addScaledVector(d, 4.4); camTele.position.x += 0.8; camTele.lookAt(c)
    cristal.visible = false; m.pinta.setRenderTarget(tele); m.pinta.render(escena, camTele); m.pinta.setRenderTarget(null); cristal.visible = true
  }

  // ---- Cámara de retransmisión: cortes al preparar, al pegar y al caer; vuelta lenta cuando no pasa nada ----
  const V = (x, y, z) => new T.Vector3(x, y, z), ojo = V(), blanco = V(); let que = 'general', a = null, o = null, desde = 0, corte = true
  m.encuadra = (w, h) => { m.camara.fov = w / h > 1.5 ? 36 : 44 }
  m.plano = (q2, x, y) => {
    const antes = que; que = q2; a = x; o = y; desde = m.tiempo.value; if (x) enTele = x
    corte = ['prepara', 'viaje', 'entra', 'cae', 'retira', 'general'].includes(q2) || (q2 === 'impacto' && antes === 'lanza')
  }
  m.mueveCamara = (dt, t) => {
    const s = t - desde; let rap = 4
    if (que === 'general' || m.quieto || !a) { const g = 1.3 + Math.sin(t * 0.16) * 0.34; ojo.set(Math.sin(g) * 11.3, 2.3 + Math.sin(t * 0.21) * 0.35, Math.cos(g) * 11.3); blanco.set(0, 1.6, 0.75); if (m.quieto) { ojo.set(10.4, 2.6, 4.2); corte = false; rap = 99 } }
    else {
      const c = a.centro(0.55), de = o ? o.centro(0.5) : V(), n = de.clone().sub(c).setY(0).normalize(), l = V(n.z, 0, -n.x), fuera = que === 'viaje' ? o : a
      if (l.x * (fuera?.casa.x || 1) < 0) l.negate() // siempre por el lado de fuera: el compañero no tapa
      if (que === 'prepara' || que === 'lanza') { ojo.copy(c).addScaledVector(n, -4.3 + s * 0.6).addScaledVector(l, 1.9); ojo.y = c.y + 0.8; blanco.copy(c).lerp(de, 0.4) }
      // De lado, con los dos en plano: se ve la carrera entera y la cámara se acerca al pegar, sin otro corte.
      else if (que === 'viaje') { ojo.copy(c).lerp(de, 0.62).addScaledVector(l, 5.6); ojo.y = 1.5; blanco.copy(c).lerp(de, 0.62); blanco.y = 1 }
      else if (que === 'impacto') { ojo.copy(c).addScaledVector(l, 4.3).addScaledVector(n, 0.9); ojo.y = 1.35; blanco.copy(c).addScaledVector(n, 0.45); blanco.y = 1.05; rap = 6 }
      else { const f = V(Math.sin(a.mira), 0, Math.cos(a.mira)); ojo.copy(a.casa).addScaledVector(f, que === 'cae' ? 4.6 : 4.9 - s * 0.5); ojo.x += que === 'cae' ? 1.8 : 1.3; ojo.y = que === 'cae' ? 2.3 : 0.95; blanco.copy(a.casa); blanco.y = que === 'cae' ? 0.5 : 1 }
    }
    if (corte) { m.ojo.copy(ojo); m.blanco.copy(blanco); corte = false } else m.lleva(dt, ojo, blanco, rap)
  }
  return m
}
