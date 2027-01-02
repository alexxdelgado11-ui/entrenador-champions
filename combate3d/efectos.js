// Efectos de los ataques: partículas por tipo, cintas (rayos, relámpagos, látigos), marcas de golpe, picos que salen del suelo y lo que cada tipo deja al dar.
// Todo se dibuja aquí con código: no descarga ninguna imagen. La materia y la luz (chorros, esferas, estallidos, tajos) están en energia.js.
import { grano, VETAS } from './energia.js'
const al = (a, b) => a + Math.random() * (b - a)

// ---- Efectos por tipo: [borde, cuerpo, núcleo], dibujo y movimiento ----
export const TIPOS = {
  Normal: ['#efe3c6', '#ffffff', 'estrella', 'estalla'], Fuego: ['#ff5a10', '#ffd24a', 'llama', 'sube'], Agua: ['#2f86f5', '#d3f1ff', 'gota', 'salpica'], Eléctrico: ['#ffc400', '#fffbd1', 'rayo', 'salta'],
  Planta: ['#3fa53a', '#c6f59a', 'hoja', 'gira'], Hielo: ['#7fdcff', '#ffffff', 'cristal', 'estalla'], Lucha: ['#ff6a3a', '#ffe9c9', 'estrella', 'estalla'], Veneno: ['#a03fd0', '#f0c6ff', 'burbuja', 'sube'],
  Tierra: ['#a8703a', '#f0d29a', 'roca', 'salpica'], Volador: ['#b9d3ff', '#ffffff', 'pluma', 'gira'], Psíquico: ['#f04f96', '#ffd6ea', 'mota', 'gira'], Bicho: ['#9ab81f', '#f2ff9f', 'hoja', 'estalla'],
  Roca: ['#8a7850', '#dfd0a4', 'roca', 'salpica'], Fantasma: ['#6a48c0', '#d9c4ff', 'humo', 'sube'], Dragón: ['#5a50f0', '#cfc8ff', 'llama', 'gira'], Siniestro: ['#5a3468', '#e0a8f0', 'garra', 'estalla'],
  Acero: ['#90a8bc', '#ffffff', 'esquirla', 'estalla'], Hada: ['#ff8acb', '#fff0f8', 'estrella', 'sube'], Luz: ['#a8dcff', '#ffffff', 'mota', 'estalla'], Polvo: ['#c8c2b4', '#f4f1ea', 'humo', 'suelo'], Cura: ['#5fd86a', '#eaffd8', 'mota', 'sube'], Baja: ['#ff7a45', '#ffe2d2', 'baja', 'cae'], Sube: ['#2fcf86', '#dcffec', 'subida', 'sube'], Rojo: ['#ff4a4a', '#ffe0e0', 'mota', 'sube'],
  // Señales de los movimientos de estado
  Brillante: ['#ffd95a', '#ffffff', 'estrella', 'estalla'], Sueno: ['#3f9dff', '#dff2ff', 'pompa', 'sube'], Toxina: ['#a03fd0', '#efc8ff', 'pompa', 'sube'], Humo: ['#4a4440', '#a89c92', 'humo', 'sube'],
  Zeta: ['#4a63e0', '#ffffff', 'zeta', 'sube'], Amor: ['#ff4f93', '#ffd6e8', 'corazon', 'sube'], Nota: ['#8a4be0', '#fff2a8', 'nota', 'sube'], Aviso: ['#d8203a', '#ffe14a', 'exclama', 'sube'], Mareo: ['#e09a00', '#fff7b0', 'estrella', 'gira'], Fatuo: ['#3f6bff', '#d9c8ff', 'llama', 'sube'], Lagrima: ['#3f9bff', '#e8f8ff', 'gota', 'cae'],
}
const FORMAS = {
  llama: 'M12 1c1 5 7 7 7 13.5a7 7 0 0 1-14 0C5 11 7 10 8 7.5c1 1 1.500 2 2 3.200C11 8 11 5 12 1z', gota: 'M12 1.500c3.500 5.500 7 8.700 7 13.200a7 7 0 0 1-14 0C5 10.200 8.500 7 12 1.500z', rayo: 'M14.500.5 4.500 13.200h6L8 23.500 19.500 9.500h-6.700z',
  hoja: 'M2 22C1 10 8 2 22 2c0 13-7 20-17 18z', cristal: 'M12 .5 18 9l-6 14.500L6 9z', roca: 'M5 5l8-3.500 7 5 2 9-6 6.500H7l-5-7z', pluma: 'M3 21C4 9 11 2 22 2c-1 9-6 16-15 16z', estrella: 'M12 0c1 7.500 4.500 11 12 12-7.500 1-11 4.500-12 12-1-7.500-4.500-11-12-12C7.500 11 11 7.500 12 0z',
  garra: 'M4 1c9 5 15 12 16 22C13 18 6 11 4 1z', esquirla: 'M12 0l2.500 12L12 24 9.500 12z', baja: 'M12 22 2 11l4-3.500 6 6.500 6-6.500 4 3.500zM12 13 5 5.500 8 3l4 4.500L16 3l3 2.500z', subida: 'M12 2l10 11-4 3.500-6-6.500-6 6.500L2 13zM12 11l7 7.500L16 21l-4-4.500L8 21l-3-2.500z',
  pompa: 'M12 2a10 10 0 1 0 .01 0z', zeta: 'M4 3h16v4.5L11 16.500h9V21H4v-4.500L13 7.500H4z', corazon: 'M12 21.500C3.500 14.500.5 10 3 5.800c2.200-3.600 7-3.300 9 .7 2-4 6.800-4.300 9-.7 2.500 4.200-.5 8.700-9 15.700z', nota: 'M9 3.500 21 1v14.500a3.800 3.300 0 1 1-2.600-3.100V6L11.600 7.500V19a3.800 3.300 0 1 1-2.600-3.100z', exclama: 'M8.500 1.500h7L14 15.500h-4zM9.500 18h5v4.500h-5z',
}
export class Chispas {
  constructor(m) { this.m = m; this.vivas = []; this.libres = []; this.tex = {} }
  textura(tipo) {
    if (this.tex[tipo]) return this.tex[tipo]
    return (this.tex[tipo] = grano(this.m, tipo, TIPOS[tipo] || TIPOS.Normal, FORMAS))
  }
  // Una pieza con velocidad (unidades por segundo), peso y vida en ms.
  una(tipo, p, v, { ms = 600, tam = 0.25, peso = 0, giro = 0, crece = 0, brilla = false, alfa = 1, veta /* cuánto se estira al ir deprisa */ } = {}) {
    const { T } = this.m; if (this.vivas.length > 150 * this.m.q.partes) return
    const forma = (TIPOS[tipo] || TIPOS.Normal)[2]; veta ??= VETAS.has(forma) ? 2.6 : 0; if (veta && !VETAS.has(forma) && !['mota', 'llama'].includes(forma)) veta = 0
    if (this.m.particula) brilla = !['roca', 'hoja', 'humo', 'pluma', 'garra'].includes(forma)
    // Lo que pasa pegado a la cámara no llena la pantalla.
    const cerca = p.distanceTo(this.m.camara.position); if (cerca < 4.5) tam *= Math.max(0.25, cerca / 4.5)
    const s = this.libres.pop() || new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false }))
    s.material.map = this.textura(tipo); s.material.blending = brilla ? T.AdditiveBlending : 1; s.material.rotation = veta ? 0 : al(0, giro ? 6.3 : 0); s.material.opacity = alfa; s.material.color.set('#fff'); if (this.m.particula && brilla) s.material.color.multiplyScalar(1.15); s.material.needsUpdate = true
    s.position.copy(p); s.scale.setScalar(tam); this.m.escena.add(s)
    const x = { s, v: v.clone(), t: 0, ms, tam, peso, giro: veta ? 0 : giro, crece, alfa, veta }; if (veta) this.estira(x, tam); this.vivas.push(x)
  }
  // Las chispas dejan trazo: se tumban hacia donde van y se alargan con la velocidad.
  estira(x, e) {
    const { camara } = this.m, A = (this.pA ||= new this.m.T.Vector3()), B = (this.pB ||= new this.m.T.Vector3()); A.copy(x.s.position).project(camara); B.copy(x.s.position).addScaledVector(x.v, 0.03).project(camara)
    const dx = (B.x - A.x) * camara.aspect, dy = B.y - A.y, l = Math.hypot(dx, dy); if (l > 1e-5) x.s.material.rotation = Math.atan2(dy, dx); const f = Math.min(x.veta, 1 + x.v.length() * 0.3 * Math.min(1, l * 40)); x.s.scale.set(e * f, e / Math.sqrt(f), 1)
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
      if (x.veta) { x.v.multiplyScalar(Math.exp(-d * 1.4)); this.estira(x, x.tam * (1 + x.crece * k) * (1 - 0.55 * k * k)) } else { x.s.material.rotation += x.giro * d; x.s.scale.setScalar(x.tam * (1 + x.crece * k)) } x.s.material.opacity = x.alfa * (k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4)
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
    const zig = camino === 'zigzag', mat = this.m.energia.mat('corre', tipo, zig ? { rompe: 0.3, largo: 3, corre: 6 } : { rompe: veta ? 0.35 : 0.95, largo: Math.max(1.2, de.distanceTo(a) * 0.55), corre: camino === 'recta' ? 3.4 : 1.8 })
    // Un rayo gordo lleva alrededor su luz, y un relámpago, sus ramas.
    if (this.m.q.partes > 0.5 && !this.rama) {
      this.rama = true
      if (camino === 'recta' && ancho > 0.3) { const l = this.cinta(tipo, de, a, { ms, ancho: ancho * 2.1, sale, alfa: (this.m.particula ? 0.16 : 0.34) * alfa }); l.renderOrder = 2 }
      if (zig && ancho > 0.12) for (let i = 0; i < 3; i++) { const x = al(0.2, 0.75), o = de.clone().lerp(a, x), l = de.distanceTo(a) * al(0.14, 0.26); this.cinta(tipo, o, o.clone().lerp(a, 0.25).add(new T.Vector3(al(-l, l), al(-l, l), al(-l, l) * 0.5)), { ms: ms * al(0.35, 0.7), ancho: ancho * 0.45, camino, sale: 0.12, amplio: amplio * 0.45, alfa: 0.85 * alfa }) }
      this.rama = false
    }
    const eje = a.clone().sub(de), u = new T.Vector3(-eje.z, 0, eje.x).normalize(), v = new T.Vector3().crossVectors(eje, u).normalize(), p = new T.Vector3(), s = new T.Vector3(), tan = new T.Vector3(), pts = [...Array(N)].map(() => new T.Vector3()), ruido = pts.map(() => [0, 0]); let ultimo = -99
    const o = new T.Mesh(g, mat); o.frustumCulled = false; o.renderOrder = 3
    return this.pon(o, ms, (k, t = 0) => {
      if (zig && t - ultimo > 55) { ultimo = t; const G = [0, 1].map(() => Array.from({ length: 6 }, () => al(-1, 1))); ruido.forEach((r, i) => { const y = i / (N - 1), q = Math.sin(y * Math.PI) ** 0.5, j = Math.min(4, Math.floor(y * 5)), z = y * 5 - j; for (const c of [0, 1]) r[c] = amplio * q * (0.72 * (G[c][j] * (1 - z) + G[c][j + 1] * z) + al(-0.42, 0.42)) }) } /* quiebros grandes y pequeños, no un temblor parejo */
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
    const En = this.m.energia, tajo = (tipo2, e, giro, ms, dx = 0, dy = 0, espera = 0) => { const q = c.clone().add(new T.Vector3(dx, dy, 0).applyQuaternion(camara.quaternion)); this.m.firmas.luego(espera, () => { En.lamina('tajo', tipo2, ms + 130, (k, t, u) => { u.uK.value = Math.max(0, k * 1.08 - 0.08); return [q, e * tam * 1.16, giro] }, { encima: true, orden: 5, color, cuerpo: 0.85, brillo: 0.62, alfa: 0.9 }); En.lamina('tajo', tipo2, ms, (k, t, u) => { u.uK.value = k; return [q, e * tam, giro] }, { encima: true, orden: 6, color }) }) }
    if (que === 'garra') { for (const i of [-1, 0, 1]) tajo('Normal', 2.7 - Math.abs(i) * 0.35, -0.95, 400, i * 0.34 * tam, i * 0.26 * tam, 1 + (i + 1) * 35) }
    else if (que === 'tajo') { tajo('Normal', 3.3, -0.45, 420); tajo('Normal', 2.5, 0.75, 340, 0, 0, 70) }
    else if (que === 'diente') { const t = une('diente', (g) => { // dos colmillos curvos y los pequeños entre medias, sobre una encía en arco
      g.beginPath(); g.moveTo(14, 92); g.quadraticCurveTo(128, 8, 242, 92); g.quadraticCurveTo(128, 46, 14, 92); g.fill(); for (const [x, w, h] of [[38, 30, 70], [80, 40, 150], [128, 26, 74], [176, 40, 150], [218, 30, 70]]) { const y = 84 - 34 * (1 - ((x - 128) / 114) ** 2); g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x - w * 0.3, y + h * 0.6, x + (x < 128 ? 1 : x > 128 ? -1 : 0) * w * 0.2, y + h); g.quadraticCurveTo(x + w * 0.4, y + h * 0.5, x + w / 2, y); g.fill() } }); for (const y of [1, -1]) pinta(t, 1.7, 420, (s, k) => { const j = 1 - Math.min(1, k * 4) ** 2; s.position.copy(c); s.position.y += y * (0.32 + j * 0.75) * tam; s.scale.y *= y }) }
    else En.golpe(p, 'Normal', (que === 'puno' ? 0.95 : 1.2) * tam * (this.m.particula ? 0.8 : 1) /* en los planos cercanos taparía a los dos */, { color, chispas: que === 'puno' ? 8 : 12 })
  }
  // Un tajo que sale volando hacia el rival.
  filo(tipo, de, a, ms) {
    const g = al(-0.7, 0.7), E = this.m.energia
    E.lamina('tajo', tipo, ms + 60, (k, t, u) => { u.uK.value = 0.3 + 0.12 * k; if (Math.random() < 0.5 * this.m.q.partes) this.m.chispas.una(tipo, de.clone().lerp(a, k), new this.m.T.Vector3(al(-0.6, 0.6), 0.4, al(-0.6, 0.6)), { ms: 300, tam: 0.18 }); return [de.clone().lerp(a, k), 1.5 + k * 0.9, g] })
  }
  // Una lasca: bloque alto y desigual, cortado en punta.
  lasca() {
    const { T } = this.m, g = new T.CylinderGeometry(0.1, 0.27, 1, 5, 2), P = g.attributes.position, d = new Map()
    for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((x) => x.toFixed(3)).join(), v = d.get(k) || d.set(k, [al(-0.07, 0.07), P.getY(i) > 0.4 ? al(-0.2, 0.06) : al(-0.05, 0.05), al(-0.07, 0.07)]).get(k); P.setXYZ(i, P.getX(i) + v[0], P.getY(i) + v[1], P.getZ(i) + v[2]) }
    g.computeVertexNormals(); return g
  }
  // Picos que salen del suelo: piedra, hielo, raíces…
  brotan(tipo, p, { n = 6, r = 0.6, alto = 1, ms = 900 } = {}) {
    const { T } = this.m, g = new T.Group(), hielo = tipo === 'Hielo', geo = hielo || tipo === 'Planta' ? new T.ConeGeometry(0.17, 1, 5) : this.lasca(), mat = new T.MeshLambertMaterial({ color: { Tierra: '#7a5636', Roca: '#75695a', Hielo: '#a8ecff', Planta: '#4f9a3a' }[tipo] || this.color(tipo), flatShading: true, emissive: hielo ? '#2a7fa8' : '#000', transparent: hielo, opacity: hielo ? 0.85 : 1 })
    for (let i = 0; i < n; i++) { const o = new T.Mesh(geo, mat), a = (i / n) * 6.283 + al(0, 0.6), d = i ? r * al(0.6, 1.2) : 0; o.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); o.rotation.set(Math.sin(a) * 0.35 * !!i, al(0, 3), -Math.cos(a) * 0.35 * !!i); o.userData.h = alto * (i ? al(0.55, 0.95) : 1.2); o.castShadow = true; g.add(o) }
    g.position.set(p.x, 0, p.z); this.pon(g, ms, (k) => { const s = k < 0.16 ? 1 - (1 - k / 0.16) ** 3 : k > 0.75 ? 1 - ((k - 0.75) / 0.25) ** 2 : 1; for (const o of g.children) { const h = Math.max(0.001, o.userData.h * s); o.scale.set(0.6 + h * 0.5, h, 0.6 + h * 0.5); o.position.y = h * 0.42 } })
  }
  // Bola de energía que se carga y luego viaja. sitio() devuelve dónde está en cada momento.
  orbe(tipo, ms, tam, sitio) {
    const { T } = this.m, gorda = tam > 2.4
    this.m.energia.lamina('esfera', tipo, ms, (k, t) => { const [p, e = 1] = sitio(k); if (Math.random() < 0.5 * this.m.q.partes + 0.15) this.m.chispas.una(tipo, p.clone(), new T.Vector3(al(-0.7, 0.7), al(-0.4, 0.7), al(-0.7, 0.7)), { ms: 380, tam: Math.min(0.5, tam * 0.24), giro: 3 }); return [p, tam * e * 1.35 * (1 + 0.05 * Math.sin(t * 0.05)), 0, gorda ? 0.92 * (1 - k ** 3) : Math.min(1, (1 - k) * 9)] }, { encima: gorda /* si no, el suelo la corta en línea recta */ })
  }
  // Aro que viaja (sonido y pulsos) o que se cierra sobre alguien (mente).
  aro(tipo, de, a, { r0 = 0.3, r1 = 1.2, ms = 420, grueso = 1, alfa = 0.6 } = {}) {
    const { T } = this.m, o = new T.Mesh(this.m.geo.aro, new T.MeshBasicMaterial({ color: this.color(tipo), map: this.m.pulso(), transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, fog: false })); this.luz(o.material, 1.2); if (a !== de) o.lookAt(a.clone().sub(de)); else o.quaternion.copy(this.m.camara.quaternion); o.renderOrder = 3
    this.pon(o, ms, (k) => { o.position.lerpVectors(de, a, k); const r = r0 + (r1 - r0) * k; o.scale.set(r, r, grueso); o.material.opacity = alfa * Math.min(1, k * 5) * (1 - Math.max(0, (k - 0.6) / 0.4)) }, true)
  }
  // Cúpula de los movimientos de protección.
  // golpe: ya estaba protegido y le han dado. La cúpula aparece de golpe, se hunde un poco y suelta ondas.
  escudo(a, tipo, ms = 1350, golpe = false) {
    const { T } = this.m, r = Math.max(a.alto * 0.62, (a.ancho || a.talla) * 0.6, (a.fondo || 0) * 0.55, 0.62), mat = this.m.energia.mat('cupula', tipo || 'Luz', { alfa: 1, ...(tipo ? {} : { color: '#2fd6ff' }) }), o = new T.Mesh((this.bolaU ||= new T.SphereGeometry(1, 40, 26)), mat), u = mat.uniforms, c = () => a.centro(0.48); o.renderOrder = 4; mat.side = T.FrontSide; u.uD.value.copy(a.delante()); u.uV.value = -1; u.uK.value = 0; u.uE.value = 0; u.uS.value = this.m.particula ? 0.45 : 0.8
    // Se levanta desde el suelo, aguanta y se deshace por celdas. Si le dan, aparece ya entera, se hunde y la onda corre desde el golpe.
    this.pon(o, ms, (k, t = 0) => { const s = Math.min(1, t / (golpe ? 60 : 340)), z = golpe ? 0.1 * Math.exp(-t / 150) * Math.cos(t * 0.03) : 0; o.position.copy(c()); o.scale.setScalar(r * (golpe ? 1 - z : 0.94 + 0.06 * s)); u.uK.value = 1 - (1 - s) ** 2; u.uV.value = golpe && t < 620 ? t / 620 : -1; u.uE.value = k > 0.68 ? (k - 0.68) / 0.32 : 0 }, true)
    if (golpe) { const p = c().add(a.delante().multiplyScalar(r * 0.95)); this.m.energia.golpe(p, 'Luz', 0.85, { ms: 340, color: '#2fd6ff', chispas: 12 }) } else this.m.chispas.rocia('Luz', a.centro(0.15), { n: 7, radio: r * 1.1, fuerza: 0.7, tam: 0.2, ms: 620 })
  }

  // Lo que cada tipo deja en quien recibe el golpe. Es lo que los distingue de un vistazo.
  huella(tipo, x, f = 1) {
    const m = this.m, { T, chispas: C, reloj } = m, c = x.centro(0.5), pie = x.grupo.position.clone(), t = Math.max(1, x.talla * 0.55), arriba = (y) => new T.Vector3(al(-0.3, 0.3), y, al(-0.3, 0.3)), cerca = (h = 0.5) => x.centro(al(0.5 - h / 2, 0.5 + h / 2)).add(new T.Vector3(al(-0.6, 0.6) * t, 0, al(-0.6, 0.6) * t))
    const llueve = (n, cada, fn) => { for (let i = 0; i < Math.max(2, n * m.q.partes); i++) reloj.espera(1 + i * cada).then(() => reloj.salta || fn(i)) }
    switch (tipo) {
      case 'Fuego': llueve(12, 45, () => C.una('Fuego', cerca(0.7), arriba(al(1, 2.4)), { ms: al(380, 680), tam: al(0.26, 0.62) * t, crece: -0.7, giro: 1.5 })); llueve(4, 110, () => C.una('Polvo', x.centro(0.9), arriba(1), { ms: 900, tam: 0.6, crece: 1.2, alfa: 0.35 })); break
      case 'Agua': for (let i = 0, n = 18 * m.q.partes; i < n; i++) { const a = (i / n) * 6.283; C.una('Agua', pie.clone().add(new T.Vector3(Math.cos(a) * 0.4, 0.15, Math.sin(a) * 0.4)), new T.Vector3(Math.cos(a) * 2, al(3.4, 5), Math.sin(a) * 2), { ms: 900, tam: 0.24, peso: 10 }) } break
      case 'Eléctrico': llueve(6, 80, () => this.cinta('Eléctrico', cerca(0.9), cerca(0.9), { ms: 150, ancho: 0.09, camino: 'zigzag', sale: 0.01, amplio: 0.3 })); break
      case 'Planta': C.rocia('Planta', c, { n: 14 * f, fuerza: 0.6, tam: 0.3, ms: 1200, radio: 1.4 }); break
      case 'Hielo': this.brotan('Hielo', pie, { n: 7, r: 0.55 * t, alto: 0.75 * t, ms: 800 }); llueve(6, 40, () => C.una('Hielo', cerca(), arriba(-0.4), { ms: 900, tam: 0.18, giro: 2 })); break
      case 'Lucha': this.m.energia.golpe(c, 'Lucha', 1.1 * t, { ms: 340, chispas: 14 }); break
      case 'Veneno': llueve(9, 60, () => C.una('Veneno', cerca(0.8), arriba(al(0.4, 1)), { ms: 1100, tam: al(0.18, 0.42), crece: 0.4 })); break
      case 'Tierra': for (let i = 0; i < 9 * m.q.partes; i++) C.una('Tierra', pie.clone().setY(0.15), new T.Vector3(al(-2, 2), al(2, 4.5), al(-2, 2)), { ms: 900, tam: al(0.16, 0.34), peso: 11, giro: 6 }); C.rocia('Polvo', pie, { n: 8, tam: 0.8, ms: 800 }); break
      case 'Volador': m.firmas.embudo('Volador', pie, x.alto * 1.1, 0.8 * t, { ms: 520, n: 2, ancho: 0.14 }); llueve(5, 60, () => C.una('Volador', cerca(), new T.Vector3(al(-0.8, 0.8), 0.5, al(-0.8, 0.8)), { ms: 1200, tam: 0.26, giro: 2, peso: 0.7 })); break
      case 'Psíquico': this.orbe('Psíquico', 460, 1.9 * t, (k) => [c, 1.1 - 0.95 * k * k]); llueve(12, 26, (i) => { const a = i * 2.4, p = c.clone().add(new T.Vector3(Math.cos(a) * 1.5 * t, al(-0.8, 0.9) * t, Math.sin(a) * 1.2 * t)); C.una('Psíquico', p, c.clone().sub(p).multiplyScalar(2.6), { ms: 360, tam: 0.24, veta: 3 }) }); break
      case 'Bicho': llueve(12, 30, (i) => C.una('Bicho', cerca(0.9), new T.Vector3(Math.cos(i * 2.4) * 2, al(-1, 1.6), Math.sin(i * 2.4) * 2), { ms: 420, tam: 0.18, giro: 8 })); break
      case 'Roca': for (let i = 0; i < 9 * m.q.partes; i++) C.una('Roca', cerca(0.6), new T.Vector3(al(-2.4, 2.4), al(1.5, 4), al(-2.4, 2.4)), { ms: 1100, tam: al(0.2, 0.46), peso: 13, giro: 7 }); break
      case 'Fantasma': llueve(8, 70, () => C.una('Fantasma', cerca(0.6), arriba(al(0.5, 1.1)), { ms: 1000, tam: 0.85, crece: 0.7, alfa: 0.7 })); break
      case 'Dragón': for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4, q = pie.clone().add(new T.Vector3(Math.cos(a) * 0.55 * t, 0.1, Math.sin(a) * 0.55 * t)); m.firmas.luego(1 + i * 55, () => this.cinta('Dragón', q, q.clone().add(new T.Vector3(al(-0.3, 0.3), x.alto * al(0.9, 1.4), 0)), { ms: 520, ancho: 0.16, sale: 0.5, veta: true })) } llueve(7, 50, () => C.una('Dragón', cerca(0.7), arriba(al(1, 2)), { ms: 560, tam: 0.5 * t, crece: -0.6 })); break
      case 'Siniestro': this.marca('tajo', c, '#8a4aa0', 1.1); llueve(6, 60, () => C.una('Fantasma', cerca(0.6), arriba(0.5), { ms: 700, tam: 0.6, crece: 0.6, alfa: 0.55 })); break
      case 'Acero': for (let i = 0; i < 14 * m.q.partes; i++) C.una('Acero', c.clone(), new T.Vector3(al(-3.4, 3.4), al(0.5, 4), al(-3.4, 3.4)), { ms: 620, tam: 0.24, peso: 9, giro: 9 }); break
      case 'Hada': llueve(12, 55, () => C.una('Hada', cerca(0.9), arriba(al(0.3, 0.8)), { ms: 1000, tam: al(0.14, 0.4), giro: 2, crece: -0.6 })); break
      default: C.rocia('Normal', c, { n: 8, fuerza: 1.7, tam: 0.24, ms: 420 })
    }
  }
}
