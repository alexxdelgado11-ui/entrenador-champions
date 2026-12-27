// Efectos de los ataques: partículas por tipo, cintas (rayos, relámpagos, látigos), marcas de golpe, picos que salen del suelo y lo que cada tipo deja al dar.
// Todo se dibuja aquí con código: no descarga ninguna imagen.
const al = (a, b) => a + Math.random() * (b - a)

// ---- Efectos por tipo: [borde, cuerpo, núcleo], dibujo y movimiento ----
export const TIPOS = {
  Normal: ['#efe3c6', '#ffffff', 'estrella', 'estalla'], Fuego: ['#ff5a10', '#ffd24a', 'llama', 'sube'], Agua: ['#2f86f5', '#d3f1ff', 'gota', 'salpica'], Eléctrico: ['#ffc400', '#fffbd1', 'rayo', 'salta'],
  Planta: ['#3fa53a', '#c6f59a', 'hoja', 'gira'], Hielo: ['#7fdcff', '#ffffff', 'cristal', 'estalla'], Lucha: ['#ff6a3a', '#ffe9c9', 'estrella', 'estalla'], Veneno: ['#a03fd0', '#f0c6ff', 'burbuja', 'sube'],
  Tierra: ['#a8703a', '#f0d29a', 'roca', 'salpica'], Volador: ['#b9d3ff', '#ffffff', 'pluma', 'gira'], Psíquico: ['#f04f96', '#ffd6ea', 'mota', 'gira'], Bicho: ['#9ab81f', '#f2ff9f', 'hoja', 'estalla'],
  Roca: ['#8a7850', '#dfd0a4', 'roca', 'salpica'], Fantasma: ['#6a48c0', '#d9c4ff', 'humo', 'sube'], Dragón: ['#5a50f0', '#cfc8ff', 'llama', 'gira'], Siniestro: ['#5a3468', '#e0a8f0', 'garra', 'estalla'],
  Acero: ['#90a8bc', '#ffffff', 'esquirla', 'estalla'], Hada: ['#ff8acb', '#fff0f8', 'estrella', 'sube'], Luz: ['#a8dcff', '#ffffff', 'mota', 'estalla'], Polvo: ['#c8c2b4', '#f4f1ea', 'humo', 'suelo'], Cura: ['#5fd86a', '#eaffd8', 'mota', 'sube'], Baja: ['#ff7a45', '#ffe2d2', 'baja', 'cae'], Sube: ['#2fcf86', '#dcffec', 'subida', 'sube'], Rojo: ['#ff4a4a', '#ffe0e0', 'mota', 'sube'],
  // Señales de los movimientos de estado
  Zeta: ['#4a63e0', '#ffffff', 'zeta', 'sube'], Amor: ['#ff4f93', '#ffd6e8', 'corazon', 'sube'], Nota: ['#8a4be0', '#fff2a8', 'nota', 'sube'], Aviso: ['#d8203a', '#ffe14a', 'exclama', 'sube'], Mareo: ['#e09a00', '#fff7b0', 'estrella', 'gira'], Fatuo: ['#3f6bff', '#d9c8ff', 'llama', 'sube'], Lagrima: ['#3f9bff', '#e8f8ff', 'gota', 'cae'],
}
const FORMAS = {
  llama: 'M12 1c1 5 7 7 7 13.5a7 7 0 0 1-14 0C5 11 7 10 8 7.5c1 1 1.500 2 2 3.200C11 8 11 5 12 1z', gota: 'M12 1.500c3.500 5.500 7 8.700 7 13.200a7 7 0 0 1-14 0C5 10.200 8.500 7 12 1.500z', rayo: 'M14.500.5 4.500 13.200h6L8 23.500 19.500 9.500h-6.700z',
  hoja: 'M2 22C1 10 8 2 22 2c0 13-7 20-17 18z', cristal: 'M12 .5 18 9l-6 14.500L6 9z', roca: 'M5 5l8-3.500 7 5 2 9-6 6.500H7l-5-7z', pluma: 'M3 21C4 9 11 2 22 2c-1 9-6 16-15 16z', estrella: 'M12 0c1 7.500 4.500 11 12 12-7.500 1-11 4.500-12 12-1-7.500-4.500-11-12-12C7.500 11 11 7.500 12 0z',
  garra: 'M4 1c9 5 15 12 16 22C13 18 6 11 4 1z', esquirla: 'M12 0l2.500 12L12 24 9.500 12z', baja: 'M12 22 2 11l4-3.500 6 6.500 6-6.500 4 3.500zM12 13 5 5.500 8 3l4 4.500L16 3l3 2.500z', subida: 'M12 2l10 11-4 3.500-6-6.500-6 6.500L2 13zM12 11l7 7.500L16 21l-4-4.500L8 21l-3-2.500z',
  zeta: 'M4 3h16v4.5L11 16.500h9V21H4v-4.500L13 7.500H4z', corazon: 'M12 21.500C3.500 14.500.5 10 3 5.800c2.200-3.600 7-3.300 9 .7 2-4 6.800-4.300 9-.7 2.500 4.200-.5 8.700-9 15.700z', nota: 'M9 3.500 21 1v14.500a3.800 3.300 0 1 1-2.600-3.100V6L11.600 7.500V19a3.800 3.300 0 1 1-2.600-3.100z', exclama: 'M8.500 1.500h7L14 15.500h-4zM9.500 18h5v4.500h-5z',
}
export class Chispas {
  constructor(m) { this.m = m; this.vivas = []; this.libres = []; this.tex = {} }
  textura(tipo) {
    if (this.tex[tipo]) return this.tex[tipo]
    if (this.m.particula) return (this.tex[tipo] = this.m.particula(tipo, TIPOS[tipo] || TIPOS.Normal, FORMAS))
    const [a, b, forma] = TIPOS[tipo] || TIPOS.Normal, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 64
    if (FORMAS[forma]) {
      const p = new Path2D(FORMAS[forma]); g.scale(2.5, 2.5); g.translate(0.8, 0.8); g.fillStyle = a; g.strokeStyle = a; g.lineWidth = 1.6; g.lineJoin = 'round'; g.stroke(p); g.fill(p)
      if (forma === 'roca') { g.fillStyle = b; g.fill(new Path2D('M6.5 6.500 13 3.800l5.400 4-4 4.700-6 .500z')) } else { g.translate(12, forma === 'llama' || forma === 'gota' ? 14 : 12); g.scale(0.58, 0.58); g.translate(-12, -12); g.fillStyle = b; g.fill(p) }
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

// ---- Lo que no son partículas ----
const OSCUROS = new Set(['Fantasma', 'Siniestro'])
export class Efectos {
  constructor(m) { this.m = m; this.vivos = []; this.tex = {} }
  // Algo que vive ms y se dibuja con fn(k). Al acabar se quita y se suelta su memoria.
  pon(o, ms, fn, comun) { this.m.escena.add(o); this.vivos.push({ o, ms, t: 0, fn, comun }); fn(0) ; return o }
  cuadro(dt) { for (let i = this.vivos.length - 1; i >= 0; i--) { const v = this.vivos[i]; v.t += dt; if (v.t >= v.ms) { this.quita(v); this.vivos.splice(i, 1) } else v.fn(v.t / v.ms, v.t) } }
  quita(v) { this.m.escena.remove(v.o); v.o.traverse((x) => { if (x.geometry && !v.comun) x.geometry.dispose(); if (x.material) x.material.dispose() }) }
  limpia() { this.vivos.forEach((v) => this.quita(v)); this.vivos = [] }
  color(tipo) { return (TIPOS[tipo] || TIPOS.Normal)[0] }
  luz(mat, x = 1.7) { if (this.m.particula) { mat.blending = this.m.T.AdditiveBlending; mat.color.multiplyScalar(x) } return mat } // en el coliseo brillan; al sol se verían blancos
  dibuja(n, w, h, fn) { return (this.tex[n] ||= this.m.lienzo(w, h, fn)) }

  // Cinta de luz entre dos puntos, siempre de cara a la cámara. camino: recta, zigzag, espiral, arco o ronda (sube en espiral alrededor de un punto).
  cinta(tipo, de, a, { ms = 500, ancho = 0.3, camino = 'recta', sale = 0.3, vueltas = 2, fase = 0, amplio = 0.35, alfa = 1, veta = false /* un trazo suelto que recorre el camino, afilado por las dos puntas */ } = {}) {
    if (camino === 'ronda') { vueltas = Math.min(vueltas, 1); ancho *= 0.8 } // una estela que sube, no un aro que lo rodea
    const { T } = this.m, N = camino === 'ronda' || camino === 'espiral' ? 48 : 20, [c1, c2] = TIPOS[tipo] || TIPOS.Normal, g = new T.BufferGeometry(), P = new Float32Array(N * 6), U = new Float32Array(N * 4), I = []
    for (let i = 0; i < N; i++) { U.set([i / (N - 1), 0, i / (N - 1), 1], i * 4); if (i) { const q = i * 2; I.push(q - 2, q - 1, q, q, q - 1, q + 1) } }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(I)
    const mapa = this.dibuja('cinta' + tipo, 4, 64, (q) => { const r = q.createLinearGradient(0, 0, 0, 64); for (const [k, c] of [[0, c1 + '00'], [0.22, c1 + 'aa'], [0.4, c2], [0.5, OSCUROS.has(tipo) ? '#1c0c30' : '#fff'], [0.6, c2], [0.78, c1 + 'aa'], [1, c1 + '00']]) r.addColorStop(k, c); q.fillStyle = r; q.fillRect(0, 0, 4, 64) })
    const mat = new T.MeshBasicMaterial({ map: mapa, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }); if (!OSCUROS.has(tipo)) this.luz(mat, 0.85)
    const eje = a.clone().sub(de), u = new T.Vector3(-eje.z, 0, eje.x).normalize(), v = new T.Vector3().crossVectors(eje, u).normalize(), p = new T.Vector3(), s = new T.Vector3(), tan = new T.Vector3(), pts = [...Array(N)].map(() => new T.Vector3()), ruido = pts.map(() => [0, 0]); let ultimo = -99
    const o = new T.Mesh(g, mat); o.frustumCulled = false; o.renderOrder = 3
    return this.pon(o, ms, (k, t = 0) => {
      if (camino === 'zigzag' && t - ultimo > 45) { ultimo = t; ruido.forEach((r, i) => { const q = Math.sin((i / (N - 1)) * Math.PI) ** 0.5; r[0] = al(-amplio, amplio) * q; r[1] = al(-amplio, amplio) * q }) }
      const largo = Math.min(1, k / sale), cola = veta ? Math.max(0, (k - 0.22) / 0.78) ** 1.3 * 0.96 : 0
      pts.forEach((q, i) => {
        const x = cola + (i / (N - 1)) * (largo - cola); q.copy(de).addScaledVector(eje, x)
        if (camino === 'zigzag') q.addScaledVector(u, ruido[i][0]).addScaledVector(v, ruido[i][1])
        else if (camino === 'espiral') { const an = x * vueltas * 6.283 - t * 0.02 + fase, r = amplio * Math.sin(x * Math.PI); q.addScaledVector(u, Math.cos(an) * r).addScaledVector(v, Math.sin(an) * r) }
        else if (camino === 'arco') q.y += Math.sin(x * Math.PI) * amplio * 2.4 + Math.sin(x * 9 + t * 0.03) * 0.1
        else if (camino === 'ronda') { const an = x * vueltas * 6.283 + t * 0.008 + fase; q.x += Math.cos(an) * amplio; q.z += Math.sin(an) * amplio }
      })
      for (let i = 0; i < N; i++) {
        tan.subVectors(pts[Math.min(i + 1, N - 1)], pts[Math.max(i - 1, 0)]); p.copy(this.m.camara.position).sub(pts[i]); const x = i / (N - 1), w = ancho * (veta ? Math.sin(x * Math.PI) ** 0.8 : camino === 'recta' ? 0.55 + 0.45 * Math.min(1, x * 3) + 0.08 * Math.sin(t * 0.06 + i) : Math.min(1, x * 6, (1 - x) * 6 + 0.15))
        s.crossVectors(tan, p); const l = s.length(); s.multiplyScalar(l ? w / l : 0); P.set([pts[i].x + s.x, pts[i].y + s.y, pts[i].z + s.z, pts[i].x - s.x, pts[i].y - s.y, pts[i].z - s.z], i * 6)
      }
      g.attributes.position.needsUpdate = true; mat.opacity = alfa * (k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1)
    })
  }
  // La marca del golpe: tres zarpazos, un tajo, un puñetazo, dientes que se cierran o el choque de un cuerpo.
  marca(que, p, color, tam = 1) {
    const { T, camara } = this.m, c = p.clone().add(camara.position.clone().sub(p).normalize().multiplyScalar(0.6)), une = (n, fn) => this.dibuja(n, 256, 256, (g) => { g.fillStyle = g.strokeStyle = '#fff'; fn(g) })
    const pinta = (map, e, ms, fn, col = color, x = 1.15) => { const s = new T.Sprite(new T.SpriteMaterial({ map, color: col, transparent: true, depthWrite: false, depthTest: false, fog: false })); this.luz(s.material, x); s.position.copy(c); s.renderOrder = 5; this.pon(s, ms, (k) => { s.scale.setScalar(e * tam); s.material.opacity = 1 - Math.max(0, (k - 0.45) / 0.55); fn?.(s, k) }, true); return s }
    // Destellos radiales finos. Comparten textura entre impactos y se apagan antes de la marca.
    if (this.m.q.partes > 0.4 && !this.m.quieto) {
      const rayos = une('radiales', (g) => {
        g.translate(128, 128)
        const d = g.createRadialGradient(0, 0, 24, 0, 0, 126)
        d.addColorStop(0, '#fff0'); d.addColorStop(0.4, '#ffff'); d.addColorStop(1, '#fff0')
        g.fillStyle = d
        for (let i = 0; i < 13; i++) {
          g.rotate(2.4); g.beginPath(); g.moveTo(20, 0); g.lineTo(72, 2 + i % 3); g.lineTo(126 - i % 4 * 10, 0); g.fill()
        }
      })
      pinta(rayos, 3.4, 225, (s, k) => { s.scale.multiplyScalar(0.55 + k); s.material.rotation = k * 0.12 }, color, 0.6)
    }
    const zarpa = (g, x, w) => { g.beginPath(); g.moveTo(x + 70, 12); g.quadraticCurveTo(x + 40 + w, 130, x - 40, 246); g.quadraticCurveTo(x + 18, 130, x + 70, 12); g.fill() }
    const pop = (s, k) => s.scale.multiplyScalar(0.55 + 0.45 * Math.min(1, k * 5))
    if (que === 'garra') { const t = une('garra', (g) => [48, 112, 176].forEach((x) => zarpa(g, x, 26))); pinta(t, 2.5, 380, pop); pinta(t, 1.7, 200, pop, '#ffffff', 0.5) }
    else if (que === 'tajo') { const t = une('arco', (g) => { g.beginPath(); g.moveTo(6, 176); g.quadraticCurveTo(120, 24, 250, 90); g.quadraticCurveTo(128, 74, 6, 176); g.fill() }); pinta(t, 3.2, 380, pop); pinta(t, 2.3, 200, pop, '#ffffff', 0.5) }
    else if (que === 'diente') { const t = une('diente', (g) => { // dos colmillos curvos y los pequeños entre medias, sobre una encía en arco
      g.beginPath(); g.moveTo(14, 92); g.quadraticCurveTo(128, 8, 242, 92); g.quadraticCurveTo(128, 46, 14, 92); g.fill(); for (const [x, w, h] of [[38, 30, 70], [80, 40, 150], [128, 26, 74], [176, 40, 150], [218, 30, 70]]) { const y = 84 - 34 * (1 - ((x - 128) / 114) ** 2); g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x - w * 0.3, y + h * 0.6, x + (x < 128 ? 1 : x > 128 ? -1 : 0) * w * 0.2, y + h); g.quadraticCurveTo(x + w * 0.4, y + h * 0.5, x + w / 2, y); g.fill() } }); for (const y of [1, -1]) pinta(t, 1.7, 420, (s, k) => { const j = 1 - Math.min(1, k * 4) ** 2; s.position.copy(c); s.position.y += y * (0.32 + j * 0.75) * tam; s.scale.y *= y }) }
    else { // puño o choque: estallido de puntas
      const n = que === 'puno' ? 9 : 14, t = une('choque' + n, (g) => { g.translate(128, 128); g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI, r = i % 2 ? (n === 9 ? 52 : 74) : 122 - (i % 4) * 14; g.lineTo(Math.cos(a) * r, Math.sin(a) * r) } g.fill(); g.globalCompositeOperation = 'destination-in'; const d = g.createRadialGradient(0, 0, 0, 0, 0, 126); d.addColorStop(0, '#ffff'); d.addColorStop(0.45, '#fffc'); d.addColorStop(1, '#fff3'); g.fillStyle = d; g.fillRect(-128, -128, 256, 256) }) /* estallido lleno que se apaga hacia fuera: sin hueco no parece un aro */
      const giro = al(0, 6), x = this.m.particula ? 0.62 : 1 /* en los planos cercanos taparía a los dos */; pinta(t, 2 * x, 340, (s, k) => { pop(s, k); s.material.rotation = giro }); pinta(t, 1.2 * x, 190, (s, k) => { pop(s, k); s.material.rotation = giro + 0.3 }, '#ffffff', 0.7)
    }
  }
  // Un tajo que sale volando hacia el rival.
  filo(tipo, de, a, ms) {
    const map = this.dibuja('arco', 256, 256, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(6, 176); g.quadraticCurveTo(120, 24, 250, 90); g.quadraticCurveTo(128, 74, 6, 176); g.fill() }), s = new this.m.T.Sprite(new this.m.T.SpriteMaterial({ map, color: (TIPOS[tipo] || TIPOS.Normal)[1], transparent: true, depthWrite: false, fog: false, rotation: al(-0.6, 0.6) })); this.luz(s.material)
    this.pon(s, ms, (k) => { s.position.lerpVectors(de, a, k); s.scale.setScalar(1.1 + k * 0.7); if (Math.random() < 0.4) this.m.chispas.una(tipo, s.position, new this.m.T.Vector3(0, 0.3, 0), { ms: 300, tam: 0.2 }) }, true)
  }
  // Picos que salen del suelo: piedra, hielo, raíces…
  brotan(tipo, p, { n = 6, r = 0.6, alto = 1, ms = 900 } = {}) {
    const { T } = this.m, g = new T.Group(), geo = new T.ConeGeometry(0.17, 1, 5), hielo = tipo === 'Hielo', mat = new T.MeshLambertMaterial({ color: { Tierra: '#a3743f', Roca: '#8d7a58', Hielo: '#a8ecff', Planta: '#4f9a3a' }[tipo] || this.color(tipo), flatShading: true, emissive: hielo ? '#2a7fa8' : '#000', transparent: hielo, opacity: hielo ? 0.85 : 1 })
    for (let i = 0; i < n; i++) { const o = new T.Mesh(geo, mat), a = (i / n) * 6.283 + al(0, 0.6), d = i ? r * al(0.6, 1.2) : 0; o.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); o.rotation.set(Math.sin(a) * 0.35 * !!i, al(0, 3), -Math.cos(a) * 0.35 * !!i); o.userData.h = alto * (i ? al(0.55, 0.95) : 1.2); o.castShadow = true; g.add(o) }
    g.position.set(p.x, 0, p.z); this.pon(g, ms, (k) => { const s = k < 0.16 ? 1 - (1 - k / 0.16) ** 3 : k > 0.75 ? 1 - ((k - 0.75) / 0.25) ** 2 : 1; for (const o of g.children) { const h = Math.max(0.001, o.userData.h * s); o.scale.set(0.6 + h * 0.5, h, 0.6 + h * 0.5); o.position.y = h * 0.42 } })
  }
  // Bola de energía que se carga y luego viaja. sitio() devuelve dónde está en cada momento.
  orbe(tipo, ms, tam, sitio) {
    const { T } = this.m, [c1, c2] = TIPOS[tipo] || TIPOS.Normal, osc = OSCUROS.has(tipo), map = this.dibuja('orbe' + tipo, 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 62); for (const [k, c] of osc ? [[0, '#0d0518'], [0.42, '#241040'], [0.58, c1], [0.72, c2 + 'cc'], [1, c1 + '00']] : [[0, '#fff'], [0.3, c2], [0.55, c1], [0.72, c1 + '88'], [1, c1 + '00']]) r.addColorStop(k, c); g.fillStyle = r; g.fillRect(0, 0, 128, 128)
      g.strokeStyle = c2 + 'ba'; g.lineWidth = 2
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(64, 64, 37 + i * 5, i * 2, i * 2 + 1.3); g.stroke() }
      g.fillStyle = '#ffffffbe'; g.beginPath(); g.ellipse(49, 44, 9, 4, -0.56, 0, 7); g.fill()
    })
    const gorda = tam > 2.4, s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: !gorda /* si no, el suelo la corta en línea recta */, fog: false })); if (!osc) this.luz(s.material, 0.9); s.renderOrder = 4
    this.pon(s, ms, (k, t = 0) => { const [p, e = 1] = sitio(k); s.position.copy(p); s.scale.setScalar(tam * e * (1 + 0.08 * Math.sin(t * 0.05))); if (gorda) s.material.opacity = 0.9 * (1 - k ** 3); if (Math.random() < 0.5 * this.m.q.partes + 0.15) this.m.chispas.una(tipo, p.clone(), new T.Vector3(al(-0.5, 0.5), al(-0.3, 0.6), al(-0.5, 0.5)), { ms: 380, tam: tam * 0.3, giro: 3 }) }, true)
  }
  // Aro que viaja (sonido y pulsos) o que se cierra sobre alguien (mente).
  aro(tipo, de, a, { r0 = 0.3, r1 = 1.2, ms = 420, grueso = 1, alfa = 0.6 } = {}) {
    const { T } = this.m, o = new T.Mesh(this.m.geo.aro, new T.MeshBasicMaterial({ color: this.color(tipo), map: this.m.pulso(), transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); this.luz(o.material, 1.2); if (a !== de) o.lookAt(a.clone().sub(de)); else o.quaternion.copy(this.m.camara.quaternion); o.renderOrder = 3
    this.pon(o, ms, (k) => { o.position.lerpVectors(de, a, k); const r = r0 + (r1 - r0) * k; o.scale.set(r, r, grueso); o.material.opacity = alfa * Math.min(1, k * 5) * (1 - Math.max(0, (k - 0.6) / 0.4)) }, true)
  }
  // Cúpula de los movimientos de protección.
  // golpe: ya estaba protegido y le han dado. La cúpula aparece de golpe, se hunde un poco y suelta ondas.
  escudo(a, tipo, ms = 1350, golpe = false) {
    const { T } = this.m, map = this.dibuja('panal', 256, 128, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 3; g.fillStyle = '#fff3'; g.fillRect(0, 0, 256, 128); for (let y = -1; y < 6; y++) for (let x = -1; x < 10; x++) { const X = x * 28 + (y % 2) * 14, Y = y * 24; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(X + Math.sin(i * 1.047) * 16, Y + Math.cos(i * 1.047) * 16); g.closePath(); g.stroke() } })
    const o = new T.Mesh(new T.SphereGeometry(1, 28, 18), new T.MeshBasicMaterial({ map, color: tipo === 'Normal' || !tipo ? '#7de8b0' : this.color(tipo), transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })), r = Math.max(a.talla, a.ancho || 0) * 0.66; this.luz(o.material, 1.2); o.position.copy(a.centro(0.48))
    // Entra creciendo, se queda y se deshace despacio: sin parpadeos ni cortes al acabar.
    this.pon(o, ms, (k, t = 0) => { const s = 1 - (1 - Math.min(1, t / (golpe ? 90 : 260))) ** 3, z = golpe ? 0.09 * Math.exp(-t / 150) * Math.cos(t * 0.03) : 0, f = k > 0.6 ? (k - 0.6) / 0.4 : 0; o.position.copy(a.centro(0.48)); o.scale.setScalar(r * (0.72 + 0.28 * s - z + 0.05 * f)); o.rotation.y = t * 0.0009; o.material.opacity = 0.5 * s * (1 - f * f * (3 - 2 * f)) })
    if (golpe) { const c = a.centro(0.5); this.m.onda(c, '#c8ffe4', 1.6, 420); this.m.chispas.rocia('Cura', c.add(a.delante().multiplyScalar(r * 0.9)), { n: 10, fuerza: 1.5, tam: 0.24, ms: 480 }) }
  }

  // Lo que cada tipo deja en quien recibe el golpe. Es lo que los distingue de un vistazo.
  huella(tipo, x, f = 1) {
    const m = this.m, { T, chispas: C, reloj } = m, c = x.centro(0.5), pie = x.grupo.position.clone(), t = Math.max(1, x.talla * 0.55), arriba = (y) => new T.Vector3(al(-0.3, 0.3), y, al(-0.3, 0.3)), cerca = (h = 0.5) => x.centro(al(0.5 - h / 2, 0.5 + h / 2)).add(new T.Vector3(al(-0.6, 0.6) * t, 0, al(-0.6, 0.6) * t))
    const llueve = (n, cada, fn) => { for (let i = 0; i < Math.max(2, n * m.q.partes); i++) reloj.espera(1 + i * cada).then(() => reloj.salta || fn(i)) }
    switch (tipo) {
      case 'Fuego': llueve(12, 45, () => C.una('Fuego', cerca(0.7), arriba(al(1.2, 2.2)), { ms: 520, tam: 0.62 * t, crece: -0.7 })); llueve(4, 110, () => C.una('Polvo', x.centro(0.9), arriba(1), { ms: 900, tam: 0.6, crece: 1.2, alfa: 0.35 })); break
      case 'Agua': for (let i = 0, n = 18 * m.q.partes; i < n; i++) { const a = (i / n) * 6.283; C.una('Agua', pie.clone().add(new T.Vector3(Math.cos(a) * 0.4, 0.15, Math.sin(a) * 0.4)), new T.Vector3(Math.cos(a) * 2, al(3.4, 5), Math.sin(a) * 2), { ms: 900, tam: 0.3, peso: 10 }) } m.onda(pie, '#d3f1ff', 2.6, 620, true); break
      case 'Eléctrico': llueve(6, 80, () => this.cinta('Eléctrico', cerca(0.9), cerca(0.9), { ms: 150, ancho: 0.09, camino: 'zigzag', sale: 0.01, amplio: 0.3 })); break
      case 'Planta': C.rocia('Planta', c, { n: 14 * f, fuerza: 0.6, tam: 0.3, ms: 1200, radio: 1.4 }); break
      case 'Hielo': this.brotan('Hielo', pie, { n: 7, r: 0.55 * t, alto: 0.75 * t, ms: 800 }); llueve(6, 40, () => C.una('Hielo', cerca(), arriba(-0.4), { ms: 900, tam: 0.18, giro: 2 })); break
      case 'Lucha': this.aro('Lucha', c, c, { r0: 0.3, r1: 2.2 * t, ms: 300 }); C.rocia('Lucha', c, { n: 8, fuerza: 1.8, tam: 0.3, ms: 380 }); break
      case 'Veneno': llueve(9, 60, () => C.una('Veneno', cerca(0.8), arriba(al(0.4, 1)), { ms: 1100, tam: al(0.18, 0.42), crece: 0.4 })); break
      case 'Tierra': for (let i = 0; i < 9 * m.q.partes; i++) C.una('Tierra', pie.clone().setY(0.15), new T.Vector3(al(-2, 2), al(2, 4.5), al(-2, 2)), { ms: 900, tam: al(0.16, 0.34), peso: 11, giro: 6 }); C.rocia('Polvo', pie, { n: 8, tam: 0.8, ms: 800 }); break
      case 'Volador': m.firmas.embudo('Volador', pie, x.alto * 1.1, 0.8 * t, { ms: 520, n: 2, ancho: 0.14 }); llueve(5, 60, () => C.una('Volador', cerca(), new T.Vector3(al(-0.8, 0.8), 0.5, al(-0.8, 0.8)), { ms: 1200, tam: 0.26, giro: 2, peso: 0.7 })); break
      case 'Psíquico': llueve(3, 110, () => this.aro('Psíquico', c, c, { r0: 2 * t, r1: 0.15, ms: 380 })); break
      case 'Bicho': llueve(12, 30, (i) => C.una('Bicho', cerca(0.9), new T.Vector3(Math.cos(i * 2.4) * 2, al(-1, 1.6), Math.sin(i * 2.4) * 2), { ms: 420, tam: 0.18, giro: 8 })); break
      case 'Roca': for (let i = 0; i < 9 * m.q.partes; i++) C.una('Roca', cerca(0.6), new T.Vector3(al(-2.4, 2.4), al(1.5, 4), al(-2.4, 2.4)), { ms: 1100, tam: al(0.2, 0.46), peso: 13, giro: 7 }); break
      case 'Fantasma': llueve(8, 70, () => C.una('Fantasma', cerca(0.6), arriba(al(0.5, 1.1)), { ms: 1000, tam: 0.75, crece: 0.7, alfa: 0.75 })); this.aro('Fantasma', c, c, { r0: 1.8 * t, r1: 0.2, ms: 460 }); break
      case 'Dragón': m.firmas.embudo('Dragón', pie, x.alto * 1.2, 0.7 * t, { ms: 640, n: 2, vueltas: 1.2, ancho: 0.24 }); llueve(7, 50, () => C.una('Dragón', cerca(0.7), arriba(al(1, 2)), { ms: 560, tam: 0.5 * t, crece: -0.6 })); break
      case 'Siniestro': this.marca('tajo', c, '#8a4aa0', 1.1); llueve(6, 60, () => C.una('Fantasma', cerca(0.6), arriba(0.5), { ms: 700, tam: 0.6, crece: 0.6, alfa: 0.55 })); break
      case 'Acero': for (let i = 0; i < 14 * m.q.partes; i++) C.una('Acero', c.clone(), new T.Vector3(al(-3.4, 3.4), al(0.5, 4), al(-3.4, 3.4)), { ms: 620, tam: 0.24, peso: 9, giro: 9 }); break
      case 'Hada': llueve(12, 55, () => C.una('Hada', cerca(0.9), arriba(al(0.3, 0.8)), { ms: 1000, tam: al(0.14, 0.4), giro: 2, crece: -0.6 })); break
      default: C.rocia('Normal', c, { n: 6, fuerza: 1.5, tam: 0.3, ms: 420 })
    }
  }
}
