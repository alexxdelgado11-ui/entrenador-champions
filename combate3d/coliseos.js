// Dos coliseos propios para Gran Coliseo: la Cúpula Submarina y la Fragua de Lava. Cada uno trae sus colores, su suelo, su cielo y lo que lo rodea; la grada, la pantalla, las cámaras y el acabado son los de pc.js.
// Todo se dibuja con código: no se descarga nada. «adorno» (calidad) decide cuántas piezas lleva.
const al = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2

const RUIDO = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float nn(vec2 p){return n(p)*.55+n(p*2.1+3.1)*.3+n(p*4.3+7.7)*.15;}`
const VERT = 'varying vec3 w;varying vec2 v;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}'
const degradado = (g, w, h, L) => { const r = g.createLinearGradient(0, 0, 0, h); for (const [k, c] of L) r.addColorStop(k, c); g.fillStyle = r; g.fillRect(0, 0, w, h) }
const mancha = (g, x, y, r, c, a = '55') => { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, c + a); d.addColorStop(1, c + '00'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2) }

// Piezas a mano: el three.js de la página va recortado y no trae formas extruidas ni octaedros.
const malla = (T, tri) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(tri.flat(2)), 3)); g.computeVertexNormals(); return g }
const cuadro = (a, b, c, d) => [a, b, c, a, c, d]
// Pez: cuerpo de rombo y cola en abanico, mirando hacia +x.
const pezDe = (T) => { const A = [0.72, 0, 0], B = [-0.55, 0, 0], L = [[0.08, 0.3, 0], [0.08, 0, 0.14], [0.08, -0.3, 0], [0.08, 0, -0.14]], t = []; for (let i = 0; i < 4; i++) { const p = L[i], q = L[(i + 1) % 4]; t.push([A, p, q], [B, q, p]) } t.push([[-0.45, 0, 0], [-0.95, 0.32, 0], [-0.82, 0, 0]], [[-0.45, 0, 0], [-0.82, 0, 0], [-0.95, -0.32, 0]]); return malla(T, t) }
// Engranaje de radio 1: corona dentada, cinco radios y eje.
const ruedaDe = (T, dientes = 14, h = 0.08) => {
  const t = [], P = (r, a, z) => [Math.cos(a) * r, Math.sin(a) * r, z], n = dientes * 4, R = (i) => ((i % n) % 4 < 2 ? 1 : 0.84), caja = (r0, r1, a, e) => { const u = [Math.cos(a), Math.sin(a)], v = [-u[1] * e, u[0] * e], q = (r, k, z) => [u[0] * r + v[0] * k, u[1] * r + v[1] * k, z]; t.push(cuadro(q(r0, -1, h), q(r1, -1, h), q(r1, 1, h), q(r0, 1, h)), cuadro(q(r0, 1, -h), q(r1, 1, -h), q(r1, -1, -h), q(r0, -1, -h)), cuadro(q(r0, 1, h), q(r1, 1, h), q(r1, 1, -h), q(r0, 1, -h)), cuadro(q(r0, -1, -h), q(r1, -1, -h), q(r1, -1, h), q(r0, -1, h))) }
  const corona = (n2, fuera, dentro) => { for (let i = 0; i < n2; i++) { const a = (i / n2) * TAU, b = ((i + 1) / n2) * TAU, r = fuera(i), s = fuera(i + 1); t.push(cuadro(P(dentro, a, h), P(r, a, h), P(s, b, h), P(dentro, b, h)), cuadro(P(dentro, b, -h), P(s, b, -h), P(r, a, -h), P(dentro, a, -h)), cuadro(P(r, a, -h), P(s, b, -h), P(s, b, h), P(r, a, h)), cuadro(P(dentro, a, h), P(dentro, b, h), P(dentro, b, -h), P(dentro, a, -h))) } }
  corona(n, R, 0.64); corona(18, () => 0.24, 0.09); for (let i = 0; i < 5; i++) caja(0.2, 0.68, (i / 5) * TAU, 0.075); return malla(T, t)
}

// ---------- Cúpula Submarina ----------
const marea = {
  sol: ['#f2fbff', 2.3], cielo: ['#cfeef8', '#2f5f6c', 0.62], contra: [['#7ff0e0', 1.3, -9, 5, -7], ['#8fc8ff', 1.2, -6, 4, 10]], niebla: ['#0e5a74', 34, 130],
  claro: 0.74, espejo: [0.3, 0.05], canto: '#8f8a78', filas: 7, pasillo: '#123a46', gradas: ['#0a2833', '#1a4f60', '#2f7482', '#cdbf94', '#f4e6bc'], rotulo: ['#0b3644', '#f4fbe8', '#ffb27a'],
  ropa: { ropa: ['#ff8a6a', '#ffd166', '#f4f7f2', '#3fb6c8', '#2f6fb0', '#f27ca0', '#7fd0a0', '#f2a65a'], luz: ['#e4fbff', '#d6f4f0', '#fff4e0'], borde: '#c8fff4' }, flash: '#dffcff', banderas: ['#ff7f6a', '#ffd166', '#35c4c0', '#3f7fd8'], cinta: ['#ffd9a0', '#6ff0e0'], charcos: ['#7fffe6', '#bff4ff', '#ffe2a8', '#5fc8ff'], charco: 0.2,
  marco: '#14566a', luz: '#8ff5e6', fondoRotulo: '#06323ef0', borde: '#9fe8e0', tarima: '#2f5a62', golpe: '#7ab8b0', altoTele: 8.8, exposicion: 1.02,
  // Una concha en abanico
  emblema(g) { g.save(); g.translate(128, 112); g.strokeStyle = g.fillStyle = '#00000066'; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = Math.PI * (1.12 + i * 0.127); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 66, Math.sin(a) * 74); g.stroke(); g.beginPath(); g.arc(Math.cos(a) * 66, Math.sin(a) * 74, 10, 0, 7); g.fill() } g.beginPath(); g.roundRect(-20, 2, 40, 14, 6); g.fill(); g.restore() },
  pintaCielo(g, w, h) {
    degradado(g, w, h, [[0, '#dffdf6'], [0.1, '#8fe6e4'], [0.26, '#36a9bd'], [0.42, '#15708f'], [0.52, '#0c4c6a'], [0.7, '#083348'], [1, '#062634']])
    for (let i = 0; i < 46; i++) { const x = al(0, w), l = al(20, 90); g.save(); g.globalAlpha = al(0.04, 0.12); g.fillStyle = '#eafffb'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + l * 0.35, 0); g.lineTo(x + l + al(-40, 40), h * 0.46); g.lineTo(x - l * 0.4, h * 0.46); g.fill(); g.restore() }
    for (let i = 0; i < 24; i++) mancha(g, al(0, w), al(h * 0.34, h * 0.52), al(50, 130), ['#0a3f5c', '#1a7f92', '#0d5570'][i % 3], '66')
  },
  pintaSuelo(g, { gajo, PIES }) {
    const c = 512; g.fillStyle = '#c9bd9c'; g.fillRect(0, 0, 1024, 1024)
    // Teselas en corona: arena fuera, turquesas dentro
    for (let r = 508; r > 96; r -= 17) { const n = Math.round(r / 3.1), T = r > 440 ? ['#e6dabb', '#d9caa4', '#efe5cb'] : r > 404 ? ['#e8795c', '#f0906e', '#db6b50'] : r > 300 ? ['#2f8f9c', '#3aa0aa', '#277f8e'] : r > 284 ? ['#f0dca4', '#e6cd8c'] : ['#1f6d86', '#2a7f95', '#195f78']; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + (r % 2 ? 0.01 : 0); gajo(r - 1.2, r - 15.6, a, a + TAU / n - 2 / r, T[(Math.random() * T.length) | 0]) } }
    // Olas entre los dos anillos
    for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, P = (r, x) => [c + Math.cos(x) * r, c + Math.sin(x) * r]; g.fillStyle = i % 2 ? '#d6f3ec' : '#a7e0da'; g.beginPath(); g.moveTo(...P(312, a)); g.quadraticCurveTo(...P(392, a + 0.05), ...P(382, a + 0.2)); g.quadraticCurveTo(...P(352, a + 0.16), ...P(346, a + 0.235)); g.quadraticCurveTo(...P(330, a + 0.25), ...P(312, a + 0.3)); g.fill() }
    // Caracola en espiral en el centro
    g.fillStyle = '#123f54'; g.beginPath(); g.arc(c, c, 112, 0, 7); g.fill(); g.lineCap = 'round'
    for (const [col, an] of [['#f7ead0', 26], ['#f0a184', 15]]) { g.strokeStyle = col; for (let k = 0; k < 130; k++) { const a = k * 0.125, r = 5 + 5.1 * a * 1.02; g.lineWidth = Math.max(3, an * (0.25 + r / 110)); g.beginPath(); g.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r); g.lineTo(c + Math.cos(a + 0.14) * (r + 0.7), c + Math.sin(a + 0.14) * (r + 0.7)); g.stroke() } }
    for (const [x, y] of PIES) { g.fillStyle = '#f0e2bc'; g.beginPath(); g.arc(x, y, 60, 0, 7); g.fill(); g.fillStyle = '#17586c'; g.beginPath(); g.arc(x, y, 53, 0, 7); g.fill(); for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; g.strokeStyle = '#8fd8d0'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y + 30); g.lineTo(x + Math.cos(a) * 40, y + 22 + Math.sin(a) * 46); g.stroke() } }
  },
  pintaBrillo(g, { aroD }) { g.shadowColor = '#7ffff0'; g.shadowBlur = 16; aroD(g, 505, 5, '#7fe8dc'); aroD(g, 292, 3, '#bfa868') },
  monta({ T, m, q, escena, pon, copias, S, B, aro, oculta, borde, techo, bueno }) {
    aro(15, 1.72, 0.045, '#8ff5e6', 1.7); aro(11.85, 0.18, 0.04, '#ffe2a0', 1.5); aro(borde + 0.45, techo + 1.05, 0.07, '#c8fff4', 1.5)
    // Costillas y aros de la cúpula
    const RC = 31, metal = S('#d9e6df', { side: 0, roughness: 0.35, metalness: 0.35 })
    copias(new T.TorusGeometry(RC, 0.2, 6, 48, Math.PI), metal, 8, (o, i) => { o.position.y = 1; o.rotation.y = (i / 8) * Math.PI })
    for (const k of [0.34, 0.62, 0.86]) { const o = pon(new T.TorusGeometry(RC * Math.cos(k * 1.5), 0.13, 6, 90), metal, 0, 1 + RC * Math.sin(k * 1.5)); o.rotation.x = Math.PI / 2 }
    const cristal = pon(new T.SphereGeometry(RC - 0.1, 48, 20, 0, TAU, 0, Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, uniforms: { uT: m.tiempo }, vertexShader: VERT, fragmentShader: `uniform float uT;varying vec3 w;varying vec2 v;${RUIDO}
void main(){vec2 p=v*vec2(34.,15.);float a=abs(n(p+uT*.22)-n(p*1.25-uT*.17+5.));float c=pow(1.-clamp(a*2.3,0.,1.),7.);gl_FragColor=vec4(vec3(.66,1.,.95),c*.2*smoothstep(3.,22.,w.y)+.025);
#include <colorspace_fragment>
}` }), 0, 1); oculta.push(cristal)
    // Fondo del mar
    const arena = new T.RingGeometry(borde + 0.6, 150, 110, 12), ap = arena.attributes.position, loma = (x, y) => 1.5 * Math.sin(x * 0.11) + 1.3 * Math.cos(y * 0.13 + x * 0.05); for (let i = 0; i < ap.count; i++) { const x = ap.getX(i), y = ap.getY(i), r = Math.hypot(x, y); ap.setXYZ(i, x, -1.2 + loma(x, y) * Math.min(1, (r - borde) / 14), y) } arena.computeVertexNormals(); pon(arena, S('#b9ad86', { flatShading: true, roughness: 1 }))
    const fuera = (r0, r1) => { const a = al(0, TAU), r = al(r0, r1); return [Math.sin(a) * r, Math.cos(a) * r, a] }, N = (n) => Math.max(6, Math.round(n * Math.max(0.35, q.adorno)))
    copias(new T.IcosahedronGeometry(1, 0), S('#fff', { side: 0, flatShading: true, roughness: 1 }), N(90), (o, i) => { const [x, z] = fuera(35, 90), e = al(1.2, 5.5); o.position.set(x, -1 + e * 0.25, z); o.rotation.set(al(0, 3), al(0, 3), 0); o.scale.set(e, e * al(0.7, 1.7), e); return ['#4f6f78', '#5f7f80', '#3f5f6c'][i % 3] })
    // Corales de rama y de abanico
    copias(new T.ConeGeometry(0.42, 3.2, 6), S('#fff', { side: 0, flatShading: true, roughness: 0.8 }), N(210), (o, i) => { const g = (i / 7) | 0, a = g * 2.399, r = 34 + ((g * 7.3) % 30); o.position.set(Math.sin(a) * r + al(-1.1, 1.1), 0.6, Math.cos(a) * r + al(-1.1, 1.1)); o.rotation.set(al(-0.7, 0.7), al(0, 3), al(-0.7, 0.7)); o.scale.setScalar(al(0.8, 1.9)); return ['#ff7f6a', '#ffb35c', '#f26fa0', '#ffd98a', '#9fe0c0'][g % 5] })
    // Algas: cintas que ondean con la corriente
    const hoja = new T.PlaneGeometry(0.9, 11, 1, 10); hoja.translate(0, 5.5, 0); const algas = S('#fff', { roughness: 0.9 }); algas.onBeforeCompile = (s) => { s.uniforms.uT = m.tiempo; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat k=position.y*.1;vec2 d=instanceMatrix[3].xz;transformed.x*=1.-k*.75;transformed.x+=sin(uT*.8+k*4.+d.x)*k*1.6;transformed.z+=cos(uT*.6+k*3.+d.y)*k*1.2;') }
    copias(hoja, algas, N(150), (o, i) => { const [x, z, a] = fuera(33, 62); o.position.set(x, -1, z); o.rotation.y = a + al(-0.6, 0.6); o.scale.set(1, al(0.7, 1.9), 1); return ['#2f8f5f', '#3fa56a', '#1f7560', '#6fae4f'][i % 4] })
    // Bancos de peces: cada uno da vueltas a la cúpula a su altura
    const pez = pezDe(T), NP = N(150), peces = copias(pez, S('#fff', { flatShading: true, roughness: 0.4, metalness: 0.2 }), NP, (o, i) => ['#ffd166', '#ff8a6a', '#dff6ff', '#6fd0e8'][(i % 6) % 4]), D = [...Array(NP)].map((_, i) => ({ b: i % 6, a: al(-0.34, 0.34), r: al(-2.2, 2.2), y: al(-1.4, 1.4), f: al(0, 6) })), op = new T.Object3D(); oculta.push(peces)
    m.adornos.push((dt, t) => { D.forEach((p, i) => { const s = p.b % 2 ? 1 : -1, a = s * t * (0.07 + p.b * 0.011) + p.b * 1.05 + p.a, r = 39 + p.b * 3.4 + p.r; op.position.set(Math.sin(a) * r, 7 + p.b * 2.9 + p.y + 0.5 * Math.sin(t * 0.8 + p.f), Math.cos(a) * r); op.rotation.set(0, a + (s > 0 ? 0 : Math.PI) + 0.22 * Math.sin(t * 6 + p.f), 0); op.updateMatrix(); peces.setMatrixAt(i, op.matrix) }); peces.instanceMatrix.needsUpdate = true })
    // Columnas de burbujas
    const pompa = m.lienzo(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 31); r.addColorStop(0, '#ffffff10'); r.addColorStop(0.78, '#d8fffb55'); r.addColorStop(0.92, '#f4ffffcc'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); mancha(g, 22, 20, 9, '#ffffff', 'ee') })
    const NB = N(160), burbujas = copias(new T.PlaneGeometry(1, 1), B('#fff', 1, { map: pompa, transparent: true, depthWrite: false, fog: false }), NB, () => {}), Q = [...Array(NB)].map((_, i) => { const a = ((i % 10) / 10) * TAU + 0.31; return [Math.sin(a) * 27.6 + al(-0.8, 0.8), al(0, 24), Math.cos(a) * 27.6 + al(-0.8, 0.8), al(0.14, 0.62), al(1.2, 2.6)] }); oculta.push(burbujas)
    m.adornos.push((dt, t) => { Q.forEach(([x, y, z, e, v], i) => { const k = (y + t * v) % 24; op.position.set(x + 0.35 * Math.sin(t * 1.6 + i), techo - 1 + k, z + 0.35 * Math.cos(t * 1.3 + i)); op.quaternion.copy(m.camara.quaternion); op.scale.setScalar(e * Math.min(1, k, (24 - k) * 0.5)); op.updateMatrix(); burbujas.setMatrixAt(i, op.matrix) }); op.scale.setScalar(1); burbujas.instanceMatrix.needsUpdate = true })
    // Rayos de luz que entran desde la superficie
    if (bueno) { const luz = m.lienzo(64, 128, (g) => { degradado(g, 64, 128, [[0, '#fff'], [0.8, '#333'], [1, '#000']]) }), haces = [...Array(5)].map((_, i) => { const a = (i / 5) * TAU + 0.2, o = pon(new T.CylinderGeometry(1.1, 3.4, 30, 16, 1, true), B('#c8fff6', 1, { map: luz, transparent: true, opacity: 0.1, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }), Math.sin(a) * 11.5, 15, Math.cos(a) * 11.5); oculta.push(o); return o }); m.adornos.push((dt, t) => haces.forEach((o, i) => { o.rotation.set(0.16 * Math.sin(t * 0.22 + i), 0, 0.16 * Math.cos(t * 0.19 + i * 1.7)); o.material.opacity = 0.085 + 0.045 * Math.sin(t * 0.5 + i * 2.1) })) }
  },
}

// ---------- Fragua de Lava ----------
const LAVA = `uniform float uT;varying vec3 w;varying vec2 v;${RUIDO}
vec3 lava(vec2 p,float q){float a=nn(p+vec2(nn(p*.6+uT*.05),nn(p*.6-uT*.06))*1.7);float costra=smoothstep(.4,.62,a+q);return mix(mix(vec3(2.3,.62,.07),vec3(3.,1.75,.42),smoothstep(.34,.1,a)),vec3(.07,.022,.018),costra);}`
const fragua = {
  sol: ['#ffe2c0', 2.7], cielo: ['#ffc9a0', '#8a3a1c', 0.8], contra: [['#ff7a30', 1.7, -9, 3, -8], ['#8fb0d8', 0.9, 9, 6, 6]], niebla: ['#33140d', 32, 140],
  claro: 1.3, espejo: [0.17, 0.02], canto: '#3a3230', filas: 5, pasillo: '#3a2f2c', gradas: ['#1e1817', '#3f3633', '#5c4f49', '#b4672c', '#ffc27a'], rotulo: ['#231613', '#ffd9a0', '#ff7a2e'],
  ropa: { ropa: ['#e8e0d4', '#d8582e', '#f2a33a', '#5f7f98', '#8f3a2a', '#c9b28c', '#4a6a70', '#f0c860'], luz: ['#ffd8b0', '#ffc898', '#ffe4c4'], borde: '#ffb070' }, flash: '#ffe6c0', banderas: ['#f2622e', '#f7b23a', '#dfe3e0', '#4f86a8'], cinta: ['#ff8a3a', '#ffd070'], charcos: ['#ff7a2a', '#ffb04a', '#ff5a24', '#ffd28a'], charco: 0.34,
  marco: '#3a2c28', luz: '#ff9a4a', fondoRotulo: '#2c120af0', borde: '#ffc08a', tarima: '#54443e', golpe: '#8a6a58', altoTele: 8.6, exposicion: 1,
  // Un martillo sobre su yunque
  emblema(g) { g.save(); g.translate(128, 80); g.fillStyle = '#00000070'; g.beginPath(); g.moveTo(-58, 14); g.lineTo(46, 14); g.lineTo(46, 30); g.lineTo(18, 36); g.lineTo(26, 58); g.lineTo(-26, 58); g.lineTo(-18, 36); g.quadraticCurveTo(-50, 34, -58, 14); g.fill(); g.rotate(-0.5); g.fillRect(-6, -46, 12, 50); g.beginPath(); g.roundRect(-30, -66, 60, 26, 5); g.fill(); g.restore() },
  pintaCielo(g, w, h) {
    degradado(g, w, h, [[0, '#0f0c10'], [0.2, '#211619'], [0.36, '#47221a'], [0.46, '#8e3c1a'], [0.5, '#c8601f'], [0.53, '#4a1d12'], [1, '#170a08']])
    for (let i = 0; i < 90; i++) { const x = al(0, w), y = h * (0.04 + 0.4 * Math.sqrt(Math.random())), r = al(40, 150); for (const X of [x, x - w, x + w]) { g.save(); g.translate(X, y); g.scale(1, 0.42); mancha(g, 0, 0, r, y > h * 0.3 ? '#1e1113' : '#2c2226', 'aa'); g.translate(0, r * 0.3); mancha(g, 0, 0, r * 0.7, '#e0661f', y > h * 0.28 ? '44' : '12'); g.restore() } }
  },
  pintaSuelo(g, { gajo, aroD, PIES }) {
    const c = 512, gris = ['#4c4643', '#544d49', '#45403d', '#5b534f']; g.fillStyle = '#211c1b'; g.fillRect(0, 0, 1024, 1024)
    // Planchas de hierro remachadas
    for (const [r1, r0, n, d] of [[504, 430, 32, 0], [422, 332, 24, 0.5], [318, 232, 16, 0], [222, 142, 12, 0.5]]) for (let i = 0; i < n; i++) { const a = ((i + d) / n) * TAU, b = a + TAU / n; gajo(r1, r0, a + 2.4 / r1, b - 2.4 / r1, gris[(Math.random() * 4) | 0]); gajo(r1 - 3, r1 - 7, a + 5 / r1, b - 5 / r1, '#ffffff16'); for (const [r, x] of [[r1 - 15, a + 14 / r1], [r1 - 15, b - 14 / r1], [r0 + 13, a + 14 / r0], [r0 + 13, b - 14 / r0]]) { g.fillStyle = '#857972'; g.beginPath(); g.arc(c + Math.cos(x) * r, c + Math.sin(x) * r, 4.2, 0, 7); g.fill(); g.fillStyle = '#2a2423'; g.beginPath(); g.arc(c + Math.cos(x) * r + 1.2, c + Math.sin(x) * r + 1.2, 2, 0, 7); g.fill() } }
    // Rueda dentada de cobre en el centro
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; gajo(134, 104, a, a + TAU / 32, '#a8622f') } gajo(112, 72, 0, TAU, '#bb7238'); gajo(106, 78, 0, TAU, '#9a5628'); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; gajo(74, 26, a - 0.13, a + 0.13, '#bb7238') } gajo(32, 0, 0, TAU, '#c9844a'); aroD(g, 20, 4, '#6a3a1c')
    for (const [x, y] of PIES) { g.fillStyle = '#9c5b2b'; g.beginPath(); g.arc(x, y, 61, 0, 7); g.fill(); g.fillStyle = '#2f2927'; g.beginPath(); g.arc(x, y, 54, 0, 7); g.fill(); g.fillStyle = '#5f5650'; for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * 46, y + Math.sin(a) * 46); g.lineTo(x + Math.cos(a + 0.5) * 25, y + Math.sin(a + 0.5) * 25); g.lineTo(x + Math.cos(a - 0.5) * 25, y + Math.sin(a - 0.5) * 25); g.fill() } }
  },
  pintaBrillo(g, { aroD }) {
    const c = 512; g.shadowColor = '#ff6a1a'; g.shadowBlur = 20; aroD(g, 426, 8, '#ff8a2c'); aroD(g, 325, 7, '#f0701f'); aroD(g, 227, 5, '#e0611a'); aroD(g, 138, 4, '#ff9a3c'); g.strokeStyle = '#ff8a2c'; g.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU; g.beginPath(); g.moveTo(c + Math.cos(a) * 325, c + Math.sin(a) * 325); g.lineTo(c + Math.cos(a) * 426, c + Math.sin(a) * 426); g.stroke() }
  },
  monta({ T, m, q, escena, pon, copias, S, B, aro, oculta, borde, techo }) {
    aro(15, 1.72, 0.045, '#ff9a4a', 1.9); aro(11.85, 0.18, 0.045, '#ff7a2a', 2); aro(borde + 0.45, techo + 1.05, 0.06, '#ffc27a', 1.5)
    const N = (n) => Math.max(6, Math.round(n * Math.max(0.35, q.adorno))), liquido = (cuerpo, o) => new T.ShaderMaterial({ uniforms: { uT: m.tiempo }, vertexShader: VERT, fragmentShader: LAVA + `void main(){${cuerpo}\n#include <colorspace_fragment>\n}`, ...o })
    // Lago de lava alrededor de la grada
    const lago = pon(new T.RingGeometry(borde + 0.5, 150, 90, 1), liquido('float d=length(w.xz);vec3 c=lava(w.xz*.13,.02);gl_FragColor=vec4(mix(c,vec3(.3,.085,.04),smoothstep(40.,140.,d)),1.);'), 0, -1.4); lago.rotation.x = -Math.PI / 2
    // Muralla de columnas de basalto, con huecos por donde cae la lava
    const CAE = [0.5, 1.75, 2.9, 4.05, 5.35], hueco = (a) => CAE.some((x) => Math.abs(Math.atan2(Math.sin(a - x), Math.cos(a - x))) < 0.085), prisma = new T.CylinderGeometry(1, 1.06, 1, 6), roca = S('#fff', { side: 0, flatShading: true, roughness: 0.95 })
    for (const [n, r0, r1, h0, h1] of [[84, 36, 38, 11, 19], [84, 40, 43, 17, 29], [70, 48, 54, 24, 42]]) copias(prisma, roca, n, (o, i) => { let a = ((i + al(-0.2, 0.2)) / n) * TAU; if (hueco(a)) a += 0.11; const h = al(h0, h1), r = al(r0, r1), e = (TAU * r) / n / 1.55; o.position.set(Math.sin(a) * r, h / 2 - 3, Math.cos(a) * r); o.rotation.y = al(0, 1); o.scale.set(e, h, e); return ['#3b302d', '#463834', '#312826', '#52413a'][i % 4] })
    copias(new T.CylinderGeometry(41, 41, 1, 5, 12, true, -0.085, 0.17), liquido('vec2 p=vec2(atan(w.x,w.z)*26.,w.y*.16+uT*.55);float o=abs(v.x-.5)*2.;vec3 c=lava(p,-.16+o*o*.5);gl_FragColor=vec4(c*(1.-o*.35),1.);', { side: T.DoubleSide, vertexShader: VERT.replace('modelMatrix*', 'modelMatrix*instanceMatrix*') }), CAE.length, (o, i) => { o.position.y = 10; o.scale.y = 27; o.rotation.y = CAE[i] })
    // Engranajes gigantes de cobre, unidos de dos en dos: giran al revés uno del otro
    const eng = ruedaDe(T), R = [1.12, 2.33, 3.5, 4.7, 5.95].flatMap((a) => [[a - 0.062, 5.2, 11.5, 1], [a + 0.135, 3.4, 15.4, -1]]), ruedas = copias(eng, S('#fff', { side: 0, flatShading: true, roughness: 0.45, metalness: 0.45 }), R.length, (o, i) => (i % 2 ? '#a9672f' : '#7d5136')), oe = new T.Object3D(); oe.rotation.order = 'YXZ'
    m.adornos.push((dt, t) => { R.forEach(([a, e, y, s], i) => { oe.position.set(Math.sin(a) * 34.5, y, Math.cos(a) * 34.5); oe.rotation.set(0, a + Math.PI, (s * t * 1.1) / e); oe.scale.set(e, e, 4); oe.updateMatrix(); ruedas.setMatrixAt(i, oe.matrix) }); ruedas.instanceMatrix.needsUpdate = true })
    // Chimeneas de la fragua tras la grada, con la boca encendida
    copias(new T.CylinderGeometry(0.85, 1.35, 8, 10), S('#fff', { side: 0, roughness: 0.8, metalness: 0.2 }), 10, (o, i) => { const a = ((i + 0.5) / 10) * TAU; o.position.set(Math.sin(a) * (borde + 2.4), techo + 0.5, Math.cos(a) * (borde + 2.4)); return i % 2 ? '#4a3c38' : '#5a4842' })
    copias(new T.CylinderGeometry(0.9, 0.9, 0.34, 10), B('#ff8a34', 2.1, { fog: false }), 10, (o, i) => { const a = ((i + 0.5) / 10) * TAU; o.position.set(Math.sin(a) * (borde + 2.4), techo + 4.3, Math.cos(a) * (borde + 2.4)) })
    // Brasas que suben del lago
    const brasa = m.lienzo(32, 32, (g) => { mancha(g, 16, 16, 16, '#ff7a20', 'cc'); mancha(g, 16, 16, 7, '#fff0c0', 'ff') }), NB = N(190), brasas = copias(new T.PlaneGeometry(1, 1), B('#fff', 1.6, { map: brasa, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }), NB, () => {}), Q = [...Array(NB)].map(() => { const a = al(0, TAU), r = al(17, 34); return [Math.sin(a) * r, al(0, 22), Math.cos(a) * r, al(0.07, 0.24), al(0.7, 2.1)] }), ob = new T.Object3D(); oculta.push(brasas)
    m.adornos.push((dt, t) => { Q.forEach(([x, y, z, e, v], i) => { const k = (y + t * v) % 22; ob.position.set(x + Math.sin(t * 0.7 + i) * 0.9, 1.5 + k, z + Math.cos(t * 0.6 + i * 1.3) * 0.9); ob.quaternion.copy(m.camara.quaternion); ob.scale.setScalar(e * Math.min(1, k * 0.5, (22 - k) * 0.2) * (0.8 + 0.3 * Math.sin(t * 9 + i * 2))); ob.updateMatrix(); brasas.setMatrixAt(i, ob.matrix) }); brasas.instanceMatrix.needsUpdate = true })
  },
}
export const PROPIOS = { marea, fragua }
