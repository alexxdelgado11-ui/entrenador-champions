// La Master Ball de la pantalla de carga: puntos de luz como los de un televisor antiguo, dibujados en un canvas.
// Se cierra, se abre, una luz da la vuelta por dentro y vuelve a cerrarse. Idea visual: «pokeball crt loaders», de @iamnotsrc.
const BolaCarga = (() => {
  const N = 17, C = 8, CICLO = 3600
  const M = ['11...11', '111.111', '1111111', '11.1.11', '11...11']
  const mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
  const suave = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k) }
  const MORADO = [98, 52, 232], ROSA = [255, 62, 158], VIOLETA = [168, 72, 250], BLANCO = [246, 242, 255], LIMA = [196, 255, 84], NOCHE = [30, 16, 62]
  const dentro = (x, y) => x * x + y * y <= 74
  // Color de un punto. abre va de 0 (cerrada) a 1 (abierta) y giro es la vuelta que lleva la luz.
  function punto(x, y, abre, giro, barre) {
    const sube = Math.round(abre), franja = y - (1 - sube)
    let c
    const boton = Math.hypot(x, y + sube)
    if (boton < 1.6) c = mezcla(BLANCO, ROSA, abre * 0.45)
    else if (boton < 2.7) c = NOCHE
    else if (franja < -1) {
      const fila = M[y + 7 + sube], letra = Math.abs(x) <= 3 && fila && fila[x + 3] === '1'
      const lado = Math.hypot(Math.abs(x) - 8, (y + 3) * 1.1)
      c = letra ? BLANCO : lado < 3.6 ? ROSA : lado < 5 ? VIOLETA : MORADO
    } else if (franja <= 0) c = NOCHE
    else if (y <= 4 && abre > 0.5) {
      // Interior: la luz pasa por delante (abajo) y vuelve por detrás (arriba), más floja
      const px = Math.sin(giro) * 7, delante = Math.cos(giro), py = 2.4 + delante * 1.2
      const luz = Math.exp(-((x - px) ** 2 / 8 + (y - py) ** 2 / 1.6)) * (0.75 + 0.25 * delante)
      c = mezcla(mezcla(NOCHE, VIOLETA, 0.5), LIMA, Math.min(1, luz * 1.25))
    } else c = BLANCO
    // Barrido de luz al cerrarse
    const d = Math.abs(x + y - barre)
    return d < 3 ? mezcla(c, y > 0 ? ROSA : [255, 255, 255], (1 - d / 3) * 0.7) : c
  }
  function pinta(cv, ms) {
    const g = cv.getContext('2d'), W = cv.width, t = ms % CICLO, p = W / (N + 5), o = W / 2
    const abre = suave(1300, 1500, t) * (1 - suave(3250, 3450, t))
    const giro = ((t - 1500) / 1750) * Math.PI * 4 - Math.PI / 2, barre = -18 + (t / 1000) * 38
    const pulso = 0.94 + 0.06 * Math.sin(ms / 260)
    g.clearRect(0, 0, W, W)
    // Resplandor: la misma bola en 17 × 17, ampliada y suavizada por el navegador
    const m = (cv.mini ||= Object.assign(document.createElement('canvas'), { width: N + 6, height: N + 6 })), h = m.getContext('2d')
    h.clearRect(0, 0, N + 6, N + 6)
    const puntos = []
    for (let y = -C; y <= C; y++)
      for (let x = -C; x <= C; x++)
        if (dentro(x, y)) {
          const c = punto(x, y, abre, giro, barre).map((v) => Math.round(v * pulso))
          puntos.push([x, y, c])
          h.fillStyle = `rgb(${c})`
          h.fillRect(x + C + 3, y + C + 3, 1, 1)
        }
    g.imageSmoothingEnabled = true
    g.imageSmoothingQuality = 'high'
    for (const [k, a] of [[1.16, 0.16], [1, 0.3]]) {
      const l = p * (N + 6) * k
      g.globalAlpha = a
      g.drawImage(m, o - l / 2, o - l / 2, l, l)
    }
    g.globalAlpha = 1
    for (const [x, y, c] of puntos) {
      const cx = o + x * p, cy = o + y * p
      g.fillStyle = `rgb(${c})`
      g.beginPath()
      g.arc(cx, cy, p * 0.4, 0, 7)
      g.fill()
      g.fillStyle = `rgba(255,255,255,${(Math.max(...c) / 255) * 0.28})`
      g.beginPath()
      g.arc(cx - p * 0.08, cy - p * 0.1, p * 0.17, 0, 7)
      g.fill()
    }
  }
  // Mueve la bola mientras siga en la página. Sin movimiento, se queda quieta y cerrada.
  function anima(raiz) {
    const cv = raiz.querySelector('canvas.ar-bola')
    if (!cv) return
    cv.width = cv.height = Math.round(cv.clientWidth * Math.min(3, devicePixelRatio || 1)) || 480
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return pinta(cv, 1200)
    const paso = (ms) => {
      if (!cv.isConnected) return
      pinta(cv, ms)
      requestAnimationFrame(paso)
    }
    paso(performance.now())
  }
  return { anima, pinta }
})()
