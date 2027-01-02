// Lo que cambia el campo entero: clima, campos (hierba, eléctrico, psíquico, niebla) y Espacio Raro. Igual para móvil y ordenador.
// La lluvia, la nieve y la arena las mueve la tarjeta gráfica en una sola orden de dibujo: no cuestan nada al procesador ni descargan imágenes.
const al = (a, b) => a + Math.random() * (b - a)
// luz: cuánto queda del sol y del cielo. tiñe: color del cielo de fondo. bruma: color y cuánto se acerca.
const CLIMA = {
  lluvia: { luz: 0.55, cielo: 0.85, color: '#a9c4ff', tine: '#5f7396', bruma: '#54688c', cerca: 0.5 },
  sol: { luz: 1.45, cielo: 1.05, color: '#ffdf9a', tine: '#fff0c8', bruma: '#ffe2a0', cerca: 0.95 },
  arena: { luz: 0.8, cielo: 0.95, color: '#ffd698', tine: '#cfa566', bruma: '#c79c60', cerca: 0.3 },
  nieve: { luz: 0.85, cielo: 1.1, color: '#dcefff', tine: '#b9cfe4', bruma: '#d5e6f4', cerca: 0.42 },
  niebla: { luz: 0.76, cielo: 1.08, color: '#cfebff', tine: '#bbd7e5', bruma: '#bddded', cerca: 0.32 },
  turbulencia: { luz: 0.8, cielo: 1, color: '#b4ffe4', tine: '#6fb3ac', bruma: '#6aa9a4', cerca: 0.6 },
}
const TERRENO = { hierba: ['#4fe05a', '#d2ff8a'], eléctrico: ['#ffd91f', '#fffbc8'], psíquico: ['#ff4fc0', '#ffd2f4'], niebla: ['#ff9fe0', '#fff0fb'] }

export function ambiente(m) {
  const { T, escena, q, sol, cielo } = m, V = (x, y, z) => new T.Vector3(x, y, z), casa = { sol: sol.intensity, cielo: cielo.intensity, color: sol.color.clone(), bruma: escena.fog?.color.clone(), near: escena.fog?.near, far: escena.fog?.far }, c = new T.Color(), blanco = new T.Color('#fff')
  // Atenuar una sola vez cada golpe fuerte. El motor desvanece el resto.
  let anterior = 0
  m.adornos.push(() => {
    if (m.temblor > anterior) m.temblor = m.temblor < 0.10 || m.quieto ? 0 : m.temblor * 0.32
    anterior = m.temblor
  })
  m.vistaCampo = 0
  let cambio = -10
  let clima = null, quiere = null, k = 0, terreno = null, quiereT = null, kt = 0, raro = false, kr = 0; const hechos = {}

  // Una nube de gotas, copos, granos o charcos que se repite sin fin en una caja.
  const VENTANA = [26, 10, 26]
  const cae = (n, { vel, ancho, alto, color, alfa, forma, vaiven = 0 }) => {
    n = Math.round(n * Math.max(0.35, q.adorno)); const g = new T.PlaneGeometry(1, 1), p = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) p[i] = Math.random(); g.setAttribute('aP', new T.InstancedBufferAttribute(p, 4))
    const u = { uT: m.tiempo, uV: { value: V(...vel) }, uB: { value: V(...VENTANA) }, uS: { value: new T.Vector2(ancho, alto) }, uC: { value: new T.Color(color) }, uA: { value: 0 }, uW: { value: vaiven } }
    const mat = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: `attribute vec4 aP;uniform float uT,uW;uniform vec3 uV,uB;uniform vec2 uS;varying vec2 v;varying float vk;
void main(){v=uv;vk=1.;${forma === 'charco' ? `
float f=uT*1.7+aP.w*9.;vec2 r=fract(vec2(aP.x,aP.z)+floor(f)*vec2(.37,.71))*uB.xz-uB.xz*.5;vk=fract(f);vec4 mv=modelViewMatrix*vec4(r.x+position.x*uS.x*(.2+vk),.03,r.y+position.y*uS.x*(.2+vk),1.);` : `
vec3 c=mod(aP.xyz*uB+uV*uT*(.8+.4*aP.w),uB)-vec3(uB.x*.5,0.,uB.z*.5);c.x+=sin(uT*1.4+aP.w*30.)*uW;c.z+=cos(uT*1.1+aP.x*30.)*uW;
vec4 mv=modelViewMatrix*vec4(c,1.);vec3 d=(modelViewMatrix*vec4(uV,0.)).xyz;vec2 e=uW>0.?vec2(0.,1.):normalize(d.xy+vec2(1e-4));float s=.7+.6*aP.w;mv.xy+=(vec2(e.y,-e.x)*position.x*uS.x+e*position.y*uS.y)*s;vk=smoothstep(.6,2.5,-mv.z);`}
gl_Position=projectionMatrix*mv;}`, fragmentShader: `uniform vec3 uC;uniform float uA;varying vec2 v;varying float vk;void main(){vec2 p=v-.5;float a=${{ raya: 'smoothstep(.5,.0,abs(p.x))*smoothstep(.5,.1,abs(p.y))*vk', copo: 'smoothstep(.5,.12,length(p))*vk', charco: 'smoothstep(.5,.44,length(p))*smoothstep(.34,.42,length(p))*(1.-vk)' }[forma]};gl_FragColor=vec4(uC,a*uA);
#include <colorspace_fragment>
}` })
    const o = new T.InstancedMesh(g, mat, n), id = new T.Matrix4(); for (let i = 0; i < n; i++) o.setMatrixAt(i, id); o.frustumCulled = false; o.renderOrder = 2; escena.add(o); return (x) => { u.uA.value = alfa * x; o.visible = x > 0.01 }
  }
  // Al aire libre: bruma pintada delante del paisaje, para que el fondo se difumine con el clima y no queden árboles recortados.
  const velo = m.radioFondo && (() => { const map = m.lienzo(4, 128, (g) => { const r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, '#fff0'); r.addColorStop(0.45, '#ffffff60'); r.addColorStop(0.8, '#ffffffd0'); r.addColorStop(1, '#ffffffe8'); g.fillStyle = r; g.fillRect(0, 0, 4, 128) }), h = 20, o = new T.Mesh(new T.CylinderGeometry(m.radioFondo, m.radioFondo, h, 48, 1, true), new T.MeshBasicMaterial({ map, side: T.BackSide, transparent: true, depthWrite: false, fog: false })); o.position.y = h / 2 - 1; o.renderOrder = 1; o.visible = false; escena.add(o); return o })()
  // Manto en el suelo (nieve, arena) que aparece poco a poco.
  const manto = (color, alfa) => { const o = new T.Mesh(new T.CircleGeometry(m.radioSuelo || 11.4, 48), new T.MeshLambertMaterial({ color, transparent: true, depthWrite: false, map: m.lienzo(256, 256, (g) => { g.clearRect(0, 0, 256, 256); for (let i = 0; i < 420; i++) { const x = al(0, 256), y = al(0, 256), r = al(6, 26), d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, '#ffffff66'); d.addColorStop(1, '#fff0'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2) } }) })); o.rotation.x = -Math.PI / 2; o.position.y = 0.016; o.renderOrder = 1 /* también sobre las bases */; o.receiveShadow = true; escena.add(o); return (x) => { o.material.opacity = alfa * (m.particula ? 1 : 0.8) * x; o.visible = x > 0.01 } }
  const HAZ = {
    lluvia: () => [cae(1500, { vel: [-1.6, -15, 0.6], ancho: 0.018, alto: 0.69, color: '#dcebff', alfa: 0.52, forma: 'raya' }), cae(170, { vel: [0, 0, 0], ancho: 0.75, alto: 1, color: '#e2f0ff', alfa: 0.6, forma: 'charco' })],
    nieve: () => [cae(1000, { vel: [-0.5, -1.5, 0.2], ancho: 0.1, alto: 0.1, color: '#ffffff', alfa: 0.95, forma: 'copo', vaiven: 0.35 }), manto('#f4faff', 0.9)],
    arena: () => [cae(1500, { vel: [-13, -0.7, 2], ancho: 0.03, alto: 0.75, color: '#f3d7a0', alfa: 0.6, forma: 'raya' }), cae(70, { vel: [-8, 0, 1], ancho: 2.6, alto: 2.6, color: '#dcb57a', alfa: 0.16, forma: 'copo', vaiven: 0.01 }), manto('#d9b072', 0.6)],
    niebla: () => [cae(65, { vel: [0.8, -0.08, 0], ancho: 5, alto: 2, color: '#d7f0ff', alfa: 0.11, forma: 'copo', vaiven: 0.25 })],
    turbulencia: () => [cae(800, { vel: [-15, 1.2, -5], ancho: 0.035, alto: 1.7, color: '#dcfff2', alfa: 0.45, forma: 'raya' })],
    // Rayos de sol que bajan del cielo, un disco muy vivo y motas doradas.
    sol: () => {
      const map = m.lienzo(64, 256, (g) => { const r = g.createLinearGradient(0, 0, 0, 256); r.addColorStop(0, '#fff'); r.addColorStop(0.62, m.particula ? '#fff6' : '#fffa'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 64, 256); g.globalCompositeOperation = 'destination-in'; const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, '#fff0'); h.addColorStop(m.particula ? 0.5 : 0.22, '#fff'); h.addColorStop(m.particula ? 0.5 : 0.62, m.particula ? '#fff' : '#fffb'); h.addColorStop(1, '#fff0'); g.fillStyle = h; g.fillRect(0, 0, 64, 256) }), grupo = new T.Group(), rayos = []
      for (let i = 0; i < 7; i++) { const a = new T.Mesh(new T.PlaneGeometry(m.particula ? al(1.2, 2.8) : al(0.45, 1.5), 17), new T.MeshBasicMaterial({ map, color: m.particula ? '#ffdf8a' : '#fff2b8', transparent: true, depthWrite: false, blending: m.particula ? T.AdditiveBlending : 1 /* al sol, sumar luz no se nota */, side: T.DoubleSide, fog: false })); a.position.set(m.particula ? -7 + i * 2.2 : -4.2 + i * 1.5, m.particula ? 6.2 : 6.6, al(-6.5, m.particula ? 1 : -1.5)); a.rotation.z = -0.42; a.renderOrder = 2 /* delante del telón */; grupo.add(a); rayos.push(a) }
      const disco = new T.Sprite(new T.SpriteMaterial({ map: m.lienzo(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(0.22, '#fff6cf'); r.addColorStop(0.5, '#ffd86a66'); r.addColorStop(1, '#ffc04000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) }), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); disco.position.set(...(m.sitioSol || [-9, 15, -24])); disco.scale.setScalar(15); grupo.add(disco); escena.add(grupo)
      return [(x, t) => { grupo.visible = x > 0.01; disco.material.opacity = x; rayos.forEach((r, i) => { r.material.opacity = x * (m.particula ? 0.34 : 0.85) * (0.65 + 0.35 * Math.sin(t * 0.7 + i * 1.9)) }) }, cae(130, { vel: [0.2, 0.5, 0], ancho: 0.09, alto: 0.09, color: '#ffe9a0', alfa: 0.8, forma: 'copo', vaiven: 0.5 })]
    },
  }
  // Dibujo del suelo de cada campo.
  const R = 8.6, DIBUJO = {
    hierba: (g) => { for (let i = 0; i < 900; i++) { const a = al(0, 6.3), r = 250 * Math.sqrt(Math.random()), x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r; g.strokeStyle = ['#5fe05aaa', '#2f9a3aaa', '#c6ff7a99'][i % 3]; g.lineWidth = al(2, 4); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + al(-6, 6), y - 10, x + al(-12, 12), y - al(14, 26)); g.stroke() } },
    eléctrico: (g) => { g.shadowColor = '#ffd91f'; g.shadowBlur = 12; g.strokeStyle = '#fff3a0'; for (let i = 0; i < 26; i++) { let a = (i / 26) * 6.283, r = 40; g.lineWidth = i % 2 ? 2 : 4; g.beginPath(); g.moveTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); while (r < 236) { r += al(14, 34); a += al(-0.13, 0.13); g.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r) } g.stroke() } },
    psíquico: (g) => { // una mandala de pétalos y rombos que gira despacio: sin círculos cerrados
      g.translate(256, 256); g.shadowColor = '#ff4fc0'; g.shadowBlur = 12; for (const [n, r0, r1, an, col, w] of [[12, 60, 240, 0.2, '#ffb0ea', 2.5], [12, 40, 170, 0.24, '#ff8adf', 2], [6, 0, 104, 0.42, '#ffd6f6', 3]]) for (let i = 0; i < n; i++) { g.save(); g.rotate((i / n) * 6.283 + (n === 12 && r1 < 200 ? 0.262 : 0)); g.strokeStyle = col; g.fillStyle = '#ff5ad024'; g.lineWidth = w; g.beginPath(); g.moveTo(r0, 0); g.quadraticCurveTo((r0 + r1) / 2, r1 * an, r1, 0); g.quadraticCurveTo((r0 + r1) / 2, -r1 * an, r0, 0); g.fill(); g.stroke(); g.restore() } for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, r = i % 2 ? 206 : 128, s = i % 2 ? 5 : 8, x = Math.cos(a) * r, y = Math.sin(a) * r; g.fillStyle = '#fff0fc'; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.7, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.7, y); g.fill() } },
    niebla: (g) => { for (let i = 0; i < 70; i++) { const a = al(0, 6.3), r = al(0, 200), x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r, s = al(30, 74), d = g.createRadialGradient(x, y, 0, x, y, s); d.addColorStop(0, i % 3 ? '#ffd9f260' : '#ff9fe05a'); d.addColorStop(1, '#fff0'); g.fillStyle = d; g.fillRect(x - s, y - s, s * 2, s * 2) } },
  }
  const suelo = {}
  const campo = (n) => suelo[n] ||= (() => {
    const [c1, c2] = TERRENO[n], g = new T.Group(), brilla = n !== 'niebla' && n !== 'hierba'
    const fondo = new T.Mesh(new T.CircleGeometry(R, 56), new T.MeshBasicMaterial({ color: c1, transparent: true, depthWrite: false, map: m.lienzo(128, 128, (x) => { const r = x.createRadialGradient(64, 64, 4, 64, 64, 63); r.addColorStop(0, '#fff4'); r.addColorStop(0.75, '#ffff'); r.addColorStop(1, '#fff0'); x.fillStyle = r; x.fillRect(0, 0, 128, 128) }) })), dibujo = new T.Mesh(fondo.geometry, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: m.lienzo(512, 512, DIBUJO[n]), ...(brilla && m.particula ? { blending: T.AdditiveBlending } : {}) }))
    // Borde de luz que se deshace, para leer hasta dónde llega el campo.
    const orla = new T.Mesh(fondo.geometry, new T.MeshBasicMaterial({ color: c2, transparent: true, depthWrite: false, map: m.lienzo(256, 256, (x) => { const r = x.createRadialGradient(128, 128, 90, 128, 128, 127); r.addColorStop(0, '#fff0'); r.addColorStop(0.72, '#ffffff50'); r.addColorStop(1, '#fff0'); x.fillStyle = r; x.fillRect(0, 0, 256, 256) }) }))
    for (const [o, y] of [[fondo, 0.04], [dibujo, 0.046], [orla, 0.05]]) { o.rotation.x = -Math.PI / 2; o.position.y = y; o.renderOrder = 1; g.add(o) }
    let matas = null, nubes = []
    if (n === 'hierba') { // brotes que crecen al ponerse el campo
      const v = []; for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.05; v.push(x - 0.022, 0, 0, x + 0.022, 0, 0, x * 2.4, 0.26 + 0.09 * (i % 2), 0.02 * i) } const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(v.length).map((_, i) => +(i % 3 === 1)), 3))
      const N = Math.round(620 * Math.max(0.35, q.adorno)), o = new T.Object3D(); const pasto = new T.MeshBasicMaterial({ color: m.particula ? '#a8a8a8' : '#fff', side: T.DoubleSide }); pasto.onBeforeCompile = (s) => { // se mece, la punta es más clara y, delante de la cámara, se tumba para no tapar a nadie
        s.uniforms.uT = m.tiempo; s.vertexShader = 'uniform float uT;varying float vh;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position;vh=clamp(position.y*3.,0.,1.);vec3 pie=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float lejos=length(pie-cameraPosition);transformed.y*=smoothstep(3.,7.5,lejos)*.92+.08;transformed.x+=sin(uT*1.9+pie.x*1.3+pie.z)*.09*position.y;`); s.fragmentShader = 'varying float vh;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.55+.6*vh;') }
      matas = new T.InstancedMesh(geo, pasto, N); for (let i = 0; i < N; i++) { const a = al(0, 6.3), r = R * 0.95 * Math.sqrt(Math.random()); o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); o.rotation.y = al(0, 3); o.scale.setScalar(al(0.7, 1.5)); o.updateMatrix(); matas.setMatrixAt(i, o.matrix); matas.setColorAt(i, c.set(['#58d24f', '#36a83f', '#a4f06a'][i % 3])) } matas.frustumCulled = false; g.add(matas)
    }
    if (n === 'niebla') { const map = m.lienzo(128, 128, (x) => { const r = x.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#ffffffc0'); r.addColorStop(0.5, '#ffe6f860'); r.addColorStop(1, '#fff0'); x.fillStyle = r; x.fillRect(0, 0, 128, 128) }); nubes = [...Array(Math.round(9 + 11 * q.adorno))].map((_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map, color: i % 3 ? '#ffe4f6' : '#ffb8e8', transparent: true, depthWrite: false })); s.userData = { a: al(0, 6.3), r: al(1.5, R), v: al(0.03, 0.09), y: al(0.25, 0.7) }; s.scale.set(al(3, 5), al(1, 1.8), 1); g.add(s); return s }) }
    escena.add(g); let t0 = 0
    return (x, t, dt) => {
      g.visible = x > 0.01; if (!g.visible) return; const l = 0.8 + 0.2 * Math.sin(t * (n === 'eléctrico' ? 7 : 1.6)); fondo.material.opacity = x * { hierba: 0.42, eléctrico: 0.32, psíquico: 0.32, niebla: 0.34 }[n] * l; dibujo.material.opacity = x * (n === 'hierba' ? 0.9 : l); g.scale.setScalar(0.25 + 0.75 * x)
      orla.material.opacity = x * (0.25 + 0.48 * l)
      if (n === 'psíquico') dibujo.rotation.z = t * 0.16; if (matas) matas.scale.y = Math.max(0.01, x)
      nubes.forEach((s) => { const u = s.userData; u.a += u.v * dt * 0.001; s.position.set(Math.cos(u.a) * u.r, u.y, Math.sin(u.a) * u.r); s.material.opacity = 0.42 * x })
      if ((t0 += dt) < 210 / q.partes || m.reloj.salta) return; t0 = 0; const a = al(0, 6.3), r = al(1, R * 0.85), p = V(Math.cos(a) * r, 0.1, Math.sin(a) * r)
      if (n === 'eléctrico') m.efectos.cinta('Eléctrico', p, p.clone().add(V(al(-1.4, 1.4), al(0.1, 0.9), al(-1.4, 1.4))), { ms: 170, ancho: 0.06, camino: 'zigzag', sale: 0.01, amplio: 0.25 })
      else m.chispas.una({ hierba: 'Planta', psíquico: 'Psíquico', niebla: 'Hada' }[n], p, V(al(-0.2, 0.2), al(0.5, 1), 0), { ms: 1500, tam: n === 'hierba' ? 0.2 : 0.17, giro: n === 'hierba' ? 2 : 0 })
    }
  })()
  // Espacio Raro: el combate queda dentro de una habitación de cuadrícula que se deforma.
  let sala = null
  const haySala = () => sala ||= (() => { const map = m.lienzo(256, 256, (g) => { g.fillStyle = '#ff5ad01c'; g.fillRect(0, 0, 256, 256); g.shadowColor = '#ff5ad0'; g.shadowBlur = 8; g.strokeStyle = '#ffc2f2'; g.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke() } }, 3), o = new T.Mesh(new T.BoxGeometry(18, 9, 20), new T.MeshBasicMaterial({ map, color: '#ff9ae8', transparent: true, depthWrite: false, side: T.BackSide, fog: false })); o.position.y = 4.55; escena.add(o); return (x, t) => { o.visible = x > 0.01; o.material.opacity = 0.55 * x; o.position.y = 0.05 + 4.5 * o.scale.y; map.offset.set(t * 0.035, Math.sin(t * 0.5) * 0.08); o.scale.set(1 + 0.02 * Math.sin(t * 1.1), 0.2 + 0.8 * x, 1 + 0.02 * Math.cos(t * 0.9)); o.rotation.y = 0.03 * Math.sin(t * 0.4) } })()

  m.adornos.push((dt, t) => {
    // Primero se va el que había; luego llega el nuevo.
    const va = (x, si) => Math.max(0, Math.min(1, x + (si ? dt / 1100 : -dt / 600)))
    if (clima !== quiere && k <= 0) clima = quiere; k = va(k, clima && clima === quiere)
    if (terreno !== quiereT && kt <= 0) terreno = quiereT; kt = va(kt, terreno && terreno === quiereT); kr = va(kr, raro)
    const C = CLIMA[clima], e = k * k * (3 - 2 * k); for (const n in hechos) if (n !== clima) hechos[n].forEach((f) => f(0, t))
    if (C) (hechos[clima] ||= HAZ[clima]()).forEach((f) => f(e, t))
    const lluvia = clima === 'lluvia' ? e : 0
    m.moja?.(lluvia)
    m.vistaCampo = m.quieto ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, t - cambio) / 1.5))
    const X = C || CLIMA.sol, y = (C ? e : 0) * (clima === 'arena' && m.calido ? 0.62 : 1) /* en un sitio ya anaranjado, la arena lo teñía todo */; sol.intensity = casa.sol * (1 + ((m.particula ? X.luz : Math.min(X.luz, 1.18)) - 1) * y); cielo.intensity = casa.cielo * (1 + (X.cielo - 1) * y); sol.color.copy(casa.color).lerp(c.set(X.color), 0.6 * y); m.fondo?.color.copy(blanco).lerp(c.set(X.tine), y)
    if (escena.fog) { escena.fog.color.copy(casa.bruma).lerp(c.set(X.bruma), 0.8 * y); const [n0, f0] = m.brumaMin || [0, 0] /* los rivales se ven siempre */; escena.fog.near = Math.max(n0 * y, casa.near * (1 + (X.cerca * 0.6 - 1) * y)); escena.fog.far = Math.max(f0 * y, casa.far * (1 + (X.cerca - 1) * y)) }
    if (velo) { const v = y * { lluvia: 0.5, arena: 0.85, nieve: 0.75, niebla: 0.92, turbulencia: 0.4, sol: 0.12 }[clima || 'sol']; velo.visible = v > 0.01; velo.material.opacity = v; velo.material.color.set(X.bruma) }
    for (const n in suelo) if (n !== terreno) suelo[n](0, t, dt); if (terreno) campo(terreno)(kt * kt * (3 - 2 * kt), t, dt)
    if (raro || sala) haySala()(kr, t)
  })
  m.clima = (n) => {
    if (n === 'granizo') n = 'nieve'
    n = CLIMA[n] ? n : null
    if (n !== quiere) cambio = m.tiempo.value
    quiere = n
  }
  m.terreno = (n) => { n = TERRENO[n] ? n : null; if (n !== quiereT) cambio = m.tiempo.value; if (n && n !== quiereT) { m.onda(V(0, 0, 0), TERRENO[n][0], 8, 1000, true) } quiereT = n }
  m.espacio = (si) => { raro = !!si }
  m.despeja = () => { quiere = quiereT = null; raro = false }
}
