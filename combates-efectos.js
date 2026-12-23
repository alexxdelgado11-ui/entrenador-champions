// Efectos propios de Combates: preparación, estela, impacto, luz y momentos especiales (entrar, retirarse, caer, megaevolucionar).
// Van encima de las animaciones de Showdown (combates-anim.js) y no las sustituyen. Todos los dibujos de aquí son nuestros.
// Cada pieza es un elemento con una sola animación del navegador que mueve «transform» y «opacity», y se borra al terminar o cancelarse.
const EfectosArena = (() => {
  // ---------- Dibujos (24×24). A, B y C se cambian por los colores del tipo: borde, cuerpo y núcleo ----------
  const FORMAS = {
    llama: '<path d="M12 1c1 5 7 7 7 13.5a7 7 0 0 1-14 0C5 11 7 10 8 7.500c1 1 1.500 2 2 3.200C11 8 11 5 12 1z" fill="A"/><path d="M12.300 7c.8 3.200 4.200 5 4.200 8.500a4.500 4.500 0 0 1-9 0c0-2.200 1.500-3 2.200-4.600.6.700.9 1.300 1.200 2 .7-1.600 1-3.500 1.400-5.900z" fill="B"/><path d="M12 13c.6 1.700 2.300 2.400 2.300 4.200a2.300 2.300 0 0 1-4.600 0c0-1.500 1.700-2.300 2.300-4.200z" fill="C"/>',
    gota: '<path d="M12 1.500c3.500 5.500 7 8.700 7 13.200a7 7 0 0 1-14 0C5 10.200 8.500 7 12 1.500z" fill="A"/><path d="M12 5c2.700 4.300 5.200 6.600 5.200 9.800a5.200 5.200 0 0 1-10.400 0C6.800 11.600 9.300 9.300 12 5z" fill="B"/><path d="M9 13.500c-.6 2.500.8 4.300 2.600 4.700" fill="none" stroke="C" stroke-width="1.800" stroke-linecap="round"/>',
    rayo: '<path d="M14.500.500 4.500 13.200h6L8 23.500 19.500 9.500h-6.700z" fill="A"/><path d="M13 4.200 6.800 12.200h5.400l-1.700 6.600 6.600-8.300h-5.700z" fill="C"/>',
    hoja: '<path d="M2 22C1 10 8 2 22 2c0 13-7 20-17 18z" fill="A"/><path d="M4.500 19.500C4.500 11 10 5 19.500 4.500c-.7 8.800-6 14-13.500 13.500z" fill="B"/><path d="M3 21C7 15 11 11 17 7" fill="none" stroke="C" stroke-width="1.300"/>',
    cristal: '<path d="M12 .500 18 9l-6 14.500L6 9z" fill="A"/><path d="M12 3l4.200 6L12 20z" fill="B"/><path d="M12 3 7.800 9 12 20z" fill="C"/>',
    roca: '<path d="M5 5l8-3.500 7 5 2 9-6 6.500H7l-5-7z" fill="A"/><path d="M6.500 6.500 13 3.800l5.400 4-4 4.700-6 .500z" fill="C"/><path d="M8.400 13l6-.500 5.600 2.700-4.600 5H8z" fill="B"/>',
    pluma: '<path d="M3 21C4 9 11 2 22 2c-1 9-6 16-15 16z" fill="A"/><path d="M6 17C8 10 13 5 20 4c-1.500 7-6 11.500-12.500 12z" fill="C"/><path d="M2 22 17 7" stroke="B" stroke-width="1.200"/>',
    estrella: '<path d="M12 0c1 7.500 4.500 11 12 12-7.500 1-11 4.500-12 12-1-7.500-4.500-11-12-12C7.500 11 11 7.500 12 0z" fill="B"/><path d="M12 5.500c.6 4 2.500 5.900 6.500 6.500-4 .6-5.900 2.500-6.500 6.500-.6-4-2.500-5.900-6.500-6.500 4-.6 5.900-2.500 6.500-6.500z" fill="C"/>',
    burbuja: '<circle cx="12" cy="12" r="10" fill="B" fill-opacity=".55" stroke="A" stroke-width="2.500"/><path d="M6.500 11a6 6 0 0 1 4-4.500" fill="none" stroke="C" stroke-width="2.200" stroke-linecap="round"/>',
    humo: '<radialGradient id="h"><stop stop-color="C" stop-opacity=".9"/><stop offset=".45" stop-color="B" stop-opacity=".7"/><stop offset="1" stop-color="A" stop-opacity="0"/></radialGradient><circle cx="12" cy="12" r="12" fill="url(#h)"/>',
    garra: '<path d="M4 1c9 5 15 12 16 22C13 18 6 11 4 1z" fill="A"/><path d="M6 4c7 5 11 9.500 12.500 16C12.500 15.500 8 10.500 6 4z" fill="C"/>',
    esquirla: '<path d="M12 0l2.500 12L12 24 9.500 12z" fill="B"/><path d="M12 5l1 7-1 7-1-7z" fill="C"/>',
    mota: '<radialGradient id="m"><stop stop-color="#fff"/><stop offset=".3" stop-color="C"/><stop offset=".6" stop-color="B" stop-opacity=".7"/><stop offset="1" stop-color="B" stop-opacity="0"/></radialGradient><circle cx="12" cy="12" r="12" fill="url(#m)"/>',
  }
  // Por tipo: colores [borde, cuerpo, núcleo], dibujo y cómo se mueve al golpear.
  const TIPOS = {
    Normal: [['#b9a98a', '#efe3c6', '#ffffff'], 'estrella', 'estalla'],
    Fuego: [['#f0410f', '#ff9a1f', '#fff0a8'], 'llama', 'sube'],
    Agua: [['#1f6fe0', '#59b7ff', '#e6f8ff'], 'gota', 'salpica'],
    Eléctrico: [['#f2a900', '#ffdc2e', '#fffbd1'], 'rayo', 'salta'],
    Planta: [['#2f8f35', '#74cf4a', '#e2ffc2'], 'hoja', 'gira'],
    Hielo: [['#4bb6d8', '#a5ecff', '#ffffff'], 'cristal', 'estalla'],
    Lucha: [['#b53a1f', '#ff8a4d', '#fff0dd'], 'estrella', 'estalla'],
    Veneno: [['#7a2fa8', '#c56bf0', '#f7dcff'], 'burbuja', 'sube'],
    Tierra: [['#8a5a2b', '#cf9a55', '#f6dfae'], 'roca', 'salpica'],
    Volador: [['#7f9fd8', '#cfe2ff', '#ffffff'], 'pluma', 'gira'],
    Psíquico: [['#e0357f', '#ff8fc0', '#fff0f7'], 'mota', 'gira'],
    Bicho: [['#7c9416', '#bfe03a', '#f7ffc9'], 'hoja', 'estalla'],
    Roca: [['#6f6044', '#ad9a6d', '#e8dcb8'], 'roca', 'salpica'],
    Fantasma: [['#3e2a78', '#8a62d8', '#e3d2ff'], 'humo', 'sube'],
    Dragón: [['#3a35d0', '#8b7bff', '#eae6ff'], 'llama', 'gira'],
    Siniestro: [['#2b2138', '#7a4f86', '#f1c9ff'], 'garra', 'estalla'],
    Acero: [['#5f7488', '#b6c9d8', '#ffffff'], 'esquirla', 'estalla'],
    Hada: [['#e667b0', '#ffb3df', '#fff5fb'], 'estrella', 'sube'],
    Luz: [['#8fd4ff', '#dff4ff', '#ffffff'], 'mota', 'estalla'],
    Polvo: [['#8d8d99', '#c9c9d2', '#f2f2f5'], 'humo', 'suelo'],
  }
  const datos = (t) => TIPOS[t] || TIPOS.Normal
  const hechos = new Map()
  const imagen = (tipo, forma) => {
    const [col, f] = datos(tipo),
      k = tipo + (forma || f)
    if (!hechos.has(k)) hechos.set(k, `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${FORMAS[forma || f].replace(/"([ABC])"/g, (_, x) => `"${col['ABC'.indexOf(x)]}"`)}</svg>`)}")`)
    return hechos.get(k)
  }
  const al = (a, b) => a + Math.random() * (b - a)
  const lim = (v, a, b) => Math.max(a, Math.min(b, v))

  // ---------- Fluidez ----------
  // Si el móvil no llega, se dibujan menos partículas. Se mide solo mientras hay efectos.
  let calidad = 1,
    midiendo = false
  function vigila() {
    if (midiendo) return
    midiendo = true
    let n = 0,
      ini = 0
    const tic = (t) => {
      ini ||= t
      if (++n < 14) return requestAnimationFrame(tic)
      midiendo = false
      const ms = (t - ini) / (n - 1)
      if (document.hidden || ms > 400) return
      calidad = lim(calidad * (ms > 22 ? 0.6 : ms < 18.5 ? 1.1 : 1), 0.35, 1)
    }
    requestAnimationFrame(tic)
  }

  // capa: delante de los Pokémon. suelo: bajo sus pies. velo: pantalla entera. vel(): velocidad del turno.
  function crear({ esc, capa, suelo, velo, vel }) {
    let vivos = 0
    // El tamaño se lee una vez: preguntarlo después de cada pieza obligaría al navegador a recolocar la página cada vez.
    const W = esc.clientWidth,
      H = esc.clientHeight
    const tope = () => (W < 700 ? 52 : 110) * calidad
    // Una pieza: aparece, hace su animación y desaparece.
    function pieza(casa, { x, y, w, h = w, fondo, clase = '', css = '' }, cuadros, ms, op = {}) {
      const n = document.createElement('i')
      n.className = 'ar-fxp ' + clase
      n.style.cssText = `left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px;${fondo ? 'background:' + fondo + ';' : ''}${css}`
      casa.append(n)
      vivos++
      const v = vel()
      const a = n.animate(cuadros, { duration: ms / v, delay: (op.espera || 0) / v, easing: op.easing || 'ease-out', fill: 'both' })
      a.onfinish = a.oncancel = () => {
        a.onfinish = a.oncancel = null
        vivos--
        n.remove()
      }
      return a
    }
    const caja = (el) => {
      const c = el._caja
      return { x: c.cx, y: c.cy, w: c.w, h: c.h, m: lim(Math.max(c.w, c.h), 54, 210), sx: c.x, sy: c.y }
    }
    // Hacia dónde empuja un golpe: del que ataca al que recibe.
    const lado = (el) => (el.dataset.pos[0] === 'r' ? 1 : -1)

    // ---- Piezas sueltas ----
    const giro = (a) => ` rotate(${a.toFixed(0)}deg)`
    function rocia(tipo, x, y, { n = 8, radio = 60, tam = 18, ms = 560, modo, forma, espera = 0 } = {}) {
      vigila()
      const cuantas = Math.min(Math.max(2, Math.round(n * calidad)), Math.max(0, Math.floor(tope() - vivos)))
      const fondo = `${imagen(tipo, forma)} center/contain no-repeat`
      modo ||= datos(tipo)[2]
      for (let i = 0; i < cuantas; i++) {
        const a = ((i + al(-0.35, 0.35)) / cuantas) * Math.PI * 2,
          r = radio * al(0.65, 1.1),
          w = Math.round((tam * al(0.65, 1.25)) / 4) * 4 || 4, // pocos tamaños distintos: cada uno se dibuja una sola vez
          dx = Math.cos(a) * r,
          dy = Math.sin(a) * r * 0.8,
          g = al(-70, 70)
        const t = (px, py, s, rot = 0) => `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)${giro(rot)} scale(${s})`
        const K = {
          estalla: [{ transform: t(dx * 0.12, dy * 0.12, 0.5, (a * 180) / Math.PI + 90), opacity: 1 }, { transform: t(dx * 0.85, dy * 0.85, 1.1, (a * 180) / Math.PI + 90), opacity: 1, offset: 0.45 }, { transform: t(dx * 1.1, dy * 1.1 + r * 0.1, 0.35, (a * 180) / Math.PI + 90), opacity: 0 }],
          sube: [{ transform: t(dx * 0.45, dy * 0.35 + r * 0.2, 0.35, g / 5), opacity: 0 }, { transform: t(dx * 0.6, dy * 0.4, 1.1, -g / 5), opacity: 1, offset: 0.25 }, { transform: t(dx * 0.75, dy * 0.4 - r * 1.15, 0.3, g / 4), opacity: 0 }],
          salpica: [{ transform: t(0, 0, 0.5, g), opacity: 1 }, { transform: t(dx * 0.75, -Math.abs(dy) - r * 0.45, 1, g * 1.6), opacity: 1, offset: 0.42, easing: 'ease-in' }, { transform: t(dx * 1.25, r * 0.55, 0.7, g * 2.6), opacity: 0 }],
          salta: [{ transform: t(dx * 0.2, dy * 0.2, 0.7, g), opacity: 1 }, { transform: t(dx * 0.8, dy * 0.8, 1.25, -g), opacity: 1, offset: 0.3 }, { transform: t(dx * 0.7, dy * 0.9, 1, g), opacity: 0.25, offset: 0.45 }, { transform: t(dx, dy, 1.1, -g), opacity: 1, offset: 0.6 }, { transform: t(dx * 1.1, dy * 1.1, 0.6, g), opacity: 0 }],
          gira: [0, 0.33, 0.66, 1].map((q) => ({ transform: t(Math.cos(a + q * 3) * r * (0.35 + q * 0.7), Math.sin(a + q * 3) * r * (0.35 + q * 0.7) * 0.7, 0.5 + q * 0.7 - q * q * 0.6, g + q * 260), opacity: q === 1 ? 0 : 1 })),
          suelo: [{ transform: t(dx * 0.2, 0, 0.4), opacity: 0.75 }, { transform: t(dx, -Math.abs(dy) * 0.3, 1.6), opacity: 0 }],
          reune: [{ transform: t(dx * 1.25, dy * 1.25, 0.4, g), opacity: 0 }, { transform: t(dx * 0.8, dy * 0.8, 1, 0), opacity: 1, offset: 0.4 }, { transform: t(0, 0, 0.3, -g), opacity: 0.9 }],
        }[modo]
        pieza(capa, { x, y, w, fondo }, K, ms * al(0.85, 1.1), { espera: espera + (modo === 'reune' || modo === 'sube' ? i * 14 : 0), easing: modo === 'reune' ? 'ease-in' : 'ease-out' })
      }
    }
    const destello = (x, y, w, color, ms = 260, espera = 0) =>
      pieza(capa, { x, y, w, clase: 'ar-fxp-golpe', fondo: `radial-gradient(closest-side,#fff 18%,${color} 42%,transparent)` }, [{ transform: 'scale(.55)', opacity: 1 }, { transform: 'scale(1)', opacity: 0.95, offset: 0.35 }, { transform: 'scale(1.25)', opacity: 0 }], ms, { espera })
    const onda = (x, y, w, color, { ms = 420, espera = 0, enSuelo = false } = {}) =>
      pieza(enSuelo ? suelo : capa, { x, y, w, h: enSuelo ? w * 0.3 : w, clase: 'ar-fxp-onda', css: `color:${color};` }, [{ transform: 'scale(.25)', opacity: 1 }, { transform: 'scale(1.15)', opacity: 0 }], ms, { espera })
    // Luz de color sobre el suelo.
    const luz = (x, y, w, color, ms = 480, op = 0.75, espera = 0) =>
      pieza(suelo, { x, y, w, h: w * 0.32, fondo: `radial-gradient(closest-side,${color},transparent)` }, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: op, transform: 'scale(1)', offset: 0.22 }, { opacity: 0, transform: 'scale(1.15)' }], ms, { espera })
    const polvo = (el, n = 6) => {
      const c = caja(el)
      rocia('Polvo', c.sx, c.sy - 4, { n, radio: c.w * 0.6, tam: c.m * 0.24, ms: 420, modo: 'suelo' })
    }
    // Rayas que salen del centro: solo en los críticos.
    function rayas(x, y, w, color, n = 9) {
      for (let i = 0; i < n; i++) {
        const a = (360 / n) * i + al(-9, 9),
          l = w * al(0.5, 0.85)
        pieza(capa, { x, y, w: 7, h: l, fondo: `linear-gradient(transparent,${color} 30%,#fff 80%,transparent)`, css: 'border-radius:50%;' }, [{ transform: `rotate(${a}deg) translateY(${-w * 0.35}px) scale(1,.3)`, opacity: 1 }, { transform: `rotate(${a}deg) translateY(${-w * 0.8}px) scale(1,1)`, opacity: 1, offset: 0.4 }, { transform: `rotate(${a}deg) translateY(${-w * 1.15}px) scale(.3,.5)`, opacity: 0 }], 340)
      }
    }
    const pantalla = (fondo, op, ms, medio = 0.15) => pieza(velo, { x: W / 2, y: H / 2, w: W, h: H, fondo }, [{ opacity: 0 }, { opacity: op, offset: medio }, { opacity: 0 }], ms, { easing: 'linear' })

    // ---- Movimiento del cuerpo y de la cámara ----
    const cuerpo = (el) => el?.querySelector('.ar-cuerpo')
    const mueve = (el, cuadros, ms, op = {}) => el?.animate(cuadros, { duration: ms / vel(), delay: (op.espera || 0) / vel(), easing: op.easing || 'ease-out', fill: op.fill || 'none' })
    const TINTE = 'var(--tinte)'
    function camara(f) {
      const d = 3 + 9 * f,
        k = 1 + 0.012 * f,
        K = [[0, 0], [-1, 0.6], [0.8, -0.7], [-0.5, 0.4], [0.25, -0.2], [0, 0]].map(([x, y], i) => ({ transform: `translate(${(x * d).toFixed(1)}px,${(y * d * 0.7).toFixed(1)}px) scale(${i && i < 5 ? k + (0.7 * d) / Math.max(200, W / 2) : 1})` }))
      mueve(esc.querySelector('.ar-sprites'), K, 220 + 160 * f)
      // El estadio es la imagen más grande: solo tiembla con los golpes fuertes y si el móvil va sobrado.
      if (f > 0.5 && calidad > 0.8) mueve(esc.querySelector('.ar-estadio'), K, 220 + 160 * f)
    }
    // Pausa mínima al golpear: todo lo que se mueve se congela un instante.
    function pausa(ms) {
      const l = esc.getAnimations({ subtree: true }).filter((a) => !(a instanceof CSSAnimation) && !(a instanceof CSSTransition) && a.playState === 'running')
      for (const a of l) a.pause()
      setTimeout(() => l.forEach((a) => a.playState === 'paused' && a.play()), ms / vel())
    }

    // ---------- Los tres tiempos de un ataque ----------
    // 1. Preparación. Ocurre mientras se lee «X usa Y»: no alarga el turno.
    function prepara(el, tipo, clase, ms) {
      const c = caja(el),
        [col] = datos(tipo),
        d = -lado(el) // hacia el rival
      if (clase === 'físico') {
        // Se echa atrás, se encoge y sale.
        mueve(cuerpo(el), [{ transform: 'none' }, { transform: `translate(${-d * c.w * 0.09}px,0) scale(1.05,.92) rotate(${-d * 3}deg)`, offset: 0.55, easing: 'ease-in' }, { transform: `translate(${d * c.w * 0.07}px,-3%) scale(.97,1.05) rotate(${d * 4}deg)`, offset: 0.85 }, { transform: 'none' }], ms + 130)
        setTimeout(() => el.isConnected && polvo(el, 5), (ms * 0.7) / vel())
      } else if (clase === 'especial') {
        // Junta energía de su tipo.
        rocia(tipo, c.x, c.y, { n: 8, radio: c.m * 0.85, tam: c.m * 0.16, ms: ms * 0.8, modo: 'reune' })
        luz(c.sx, c.sy, c.m * 1.8, col[1], ms + 160, 0.6)
        pieza(capa, { x: c.x, y: c.y, w: c.m * 0.9, fondo: `radial-gradient(closest-side,${col[2]},${col[1]} 35%,transparent)` }, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(.8)', opacity: 0.7, offset: 0.75 }, { transform: 'scale(1.15)', opacity: 0 }], ms + 120)
        mueve(cuerpo(el), [{ transform: 'none' }, { transform: 'scale(1.035,.95)', offset: 0.6 }, { transform: `translateX(${d * 4}px) scale(.98,1.04)`, offset: 0.88 }, { transform: 'none' }], ms + 160)
      } else {
        // Los de estado: un saltito y un aro de su color.
        mueve(cuerpo(el), [{ transform: 'none' }, { transform: 'scale(1.05,.93)', offset: 0.22 }, { transform: 'translateY(-9%) scale(.97,1.04)', offset: 0.5 }, { transform: 'scale(1.03,.96)', offset: 0.8 }, { transform: 'none' }], ms)
        onda(c.sx, c.sy, c.m * 1.7, col[1], { ms: ms + 200, espera: ms * 0.35, enSuelo: true })
        rocia(tipo, c.x, c.y, { n: 5, radio: c.m * 0.6, tam: c.m * 0.13, ms: 620, modo: 'sube', espera: ms * 0.3 })
      }
    }
    // Si la animación de Showdown no mueve al atacante, embiste o se inclina él.
    function acompana(a, b, clase, golpe) {
      const A = caja(a),
        B = caja(b)
      const dx = B.x - A.x,
        dy = B.y - A.y
      if (clase === 'físico')
        return void mueve(a.querySelector('.ar-sprite'), [{ transform: 'none' }, { transform: `translate(${dx * 0.62}px,${dy * 0.62}px) scale(${1 + 0.1 * -lado(b)})`, offset: 0.5, easing: 'ease-out' }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 10}px)`, offset: 0.62 }, { transform: 'none' }], Math.max(320, golpe * 2), { easing: 'ease-in' })
      const d = lado(b)
      mueve(cuerpo(a), [{ transform: 'none' }, { transform: `translate(${d * A.w * 0.06}px,-2%) rotate(${d * 3}deg)`, offset: 0.35 }, { transform: 'none' }], Math.max(300, golpe + 200))
    }
    // Estela: lo que va del atacante al objetivo deja rastro de su tipo y alumbra el suelo por donde pasa.
    function estela(a, b, tipo, t0, t1) {
      const A = caja(a),
        B = caja(b),
        [col] = datos(tipo),
        dura = Math.max(120, t1 - t0),
        fondo = `${imagen(tipo)} center/contain no-repeat`
      const dx = B.x - A.x,
        dy = B.y - A.y,
        n = Math.min(Math.round(12 * calidad), Math.max(0, Math.floor(tope() - vivos)))
      for (let i = 0; i < n; i++) {
        const w = A.m * al(0.16, 0.3),
          j = () => al(-0.14, 0.14) * A.m,
          x = j(),
          y = j(),
          g = al(-120, 120)
        pieza(capa, { x: A.x, y: A.y, w, fondo }, [{ transform: `translate(${x * 0.3}px,${y * 0.3}px) rotate(${g}deg) scale(.4)`, opacity: 0 }, { transform: `translate(${dx * 0.25 + x}px,${dy * 0.25 + y}px) rotate(0deg) scale(1.1)`, opacity: 1, offset: 0.25 }, { transform: `translate(${dx * 0.92 + x * 1.6}px,${dy * 0.92 + y * 1.6}px) rotate(${-g}deg) scale(.55)`, opacity: 0.1 }], dura * al(0.9, 1.15), { espera: t0 + (i / n) * 170, easing: 'linear' })
      }
      const w = A.m * 1.3
      pieza(suelo, { x: A.sx, y: A.sy, w, h: w * 0.32, fondo: `radial-gradient(closest-side,${col[1]},transparent)` }, [{ transform: 'scale(.5)', opacity: 0 }, { transform: `translate(${(B.sx - A.sx) * 0.3}px,${(B.sy - A.sy) * 0.3}px)`, opacity: 0.7, offset: 0.3 }, { transform: `translate(${B.sx - A.sx}px,${B.sy - A.sy}px) scale(.9)`, opacity: 0.55 }], dura, { espera: t0, easing: 'linear' })
      destello(A.x - lado(a) * A.w * 0.3, A.y, A.m * 0.5, col[1], 240, t0)
    }
    // Chorro: los rayos y llamaradas llevan un cuerpo continuo en dos capas, borde de color y núcleo claro.
    function chorro(a, b, tipo, t0, t1) {
      const A = caja(a),
        B = caja(b),
        [col] = datos(tipo),
        x0 = A.x + lado(b) * A.w * 0.28,
        y0 = A.y - A.h * 0.12,
        dx = B.x - x0,
        dy = B.y - y0,
        l = Math.hypot(dx, dy),
        ang = (Math.atan2(dy, dx) * 180) / Math.PI,
        dura = t1 - t0 + 330
      for (const [g, fondo, op] of [[0.42, `linear-gradient(transparent,${col[0]} 28%,${col[1]} 50%,${col[0]} 72%,transparent)`, 0.7], [0.2, `linear-gradient(transparent,${col[2]} 35%,#fff 50%,${col[2]} 65%,transparent)`, 0.95]]) {
        const h = A.m * g
        pieza(capa, { x: x0 + l / 2, y: y0, w: l, h, fondo, css: `transform-origin:0 50%;border-radius:${h}px;-webkit-mask:linear-gradient(90deg,transparent,#000 9%,#000 86%,transparent);mask:linear-gradient(90deg,transparent,#000 9%,#000 86%,transparent);` }, [
          { transform: `rotate(${ang}deg) scale(.05,.4)`, opacity: 0 },
          { transform: `rotate(${ang}deg) scale(.35,.8)`, opacity: op, offset: 0.12 },
          { transform: `rotate(${ang}deg) scale(1,1.1)`, opacity: op, offset: lim((t1 - t0) / dura, 0.2, 0.7) },
          { transform: `rotate(${ang}deg) scale(1,.85)`, opacity: op, offset: lim((t1 - t0 + 170) / dura, 0.72, 0.85) },
          { transform: `rotate(${ang}deg) scale(1,.05)`, opacity: 0 },
        ], dura, { espera: t0, easing: 'linear' })
      }
    }
    // Rayas de velocidad de quien embiste.
    function rafaga(a, b, hasta) {
      const A = caja(a),
        B = caja(b),
        dx = B.x - A.x,
        dy = B.y - A.y,
        ang = (Math.atan2(dy, dx) * 180) / Math.PI
      for (let i = 0; i < 4; i++) {
        const o = (i - 1.5) * A.h * 0.2,
          l = A.m * al(0.5, 0.9)
        pieza(capa, { x: A.x, y: A.y + o, w: l, h: 4, fondo: 'linear-gradient(90deg,transparent,#ffffffd0)', css: 'border-radius:4px;' }, [{ transform: `translate(${dx * 0.1}px,${dy * 0.1}px) rotate(${ang}deg) scaleX(.3)`, opacity: 0 }, { transform: `translate(${dx * 0.45}px,${dy * 0.45}px) rotate(${ang}deg)`, opacity: 0.85, offset: 0.5 }, { transform: `translate(${dx * 0.8}px,${dy * 0.8}px) rotate(${ang}deg) scaleX(.4)`, opacity: 0 }], 220, { espera: Math.max(0, hasta - 210 + i * 16), easing: 'linear' })
      }
    }
    // 2. Golpe. quita: % de vida perdido. ef: 'muy eficaz' o 'poco eficaz'.
    function golpe(el, { tipo, quita = 20, crit, ef }) {
      const c = caja(el),
        [col] = datos(tipo),
        d = lado(el),
        poco = ef === 'poco eficaz',
        muy = ef === 'muy eficaz'
      const f = lim((quita / 55) * (poco ? 0.55 : 1) + (crit ? 0.25 : 0), 0.16, 1.15),
        w = c.m * (0.75 + 0.5 * f)
      destello(c.x, c.y, w * (poco ? 0.7 : 1.05), poco ? '#c9cfdd' : col[1], 230 + 90 * f)
      rocia(tipo, c.x, c.y, { n: poco ? 4 : 7 + 6 * f, radio: w * 0.72, tam: c.m * (0.15 + 0.08 * f), ms: 480 + 140 * f })
      luz(c.sx, c.sy, c.m * (1.6 + f), col[1], 460, poco ? 0.35 : 0.85)
      if (!poco) onda(c.x, c.y, w * 1.25, col[2], { ms: 360 })
      if (muy) {
        // Supereficaz: segundo aro dorado y otra tanda de su tipo.
        onda(c.x, c.y, w * 1.9, '#ffd84d', { ms: 460, espera: 70 })
        rocia('Luz', c.x, c.y, { n: 6, radio: w * 0.95, tam: c.m * 0.15, ms: 520, forma: 'estrella', modo: 'estalla' })
      }
      if (crit) {
        rayas(c.x, c.y, w, '#ffb347')
        pantalla('radial-gradient(circle,#fff,#ffd9a0)', 0.42, 240)
      }
      // Retroceso y destello del que recibe.
      const r = c.w * (0.05 + 0.13 * f),
        luzB = poco ? 1.35 : 2.6
      mueve(cuerpo(el), [
        { transform: 'none', filter: `${TINTE} brightness(${luzB})` },
        { transform: `translate(${d * r}px,${-r * 0.25}px) scale(${1 - 0.05 * f},${1 + 0.03 * f}) rotate(${d * 5 * f}deg)`, filter: `${TINTE} brightness(${(luzB + 1) / 2})`, offset: 0.2 },
        { transform: `translate(${d * r * 0.75}px,0) scale(${1 + 0.05 * f},${1 - 0.07 * f})`, filter: `${TINTE} brightness(1)`, offset: 0.5 },
        { transform: `translate(${-d * r * 0.12}px,0)`, filter: `${TINTE} brightness(1)`, offset: 0.8 },
        { transform: 'none', filter: `${TINTE} brightness(1)` },
      ], 330 + 170 * f)
      // La luz alcanza a quien tiene al lado.
      const otro = !poco && f > 0.4 && esc.querySelector(`.ar-puesto[data-pos="${el.dataset.pos[0]}${1 - el.dataset.pos[1]}"]`)
      if (otro?._caja && calidad > 0.9) mueve(cuerpo(otro), [{ filter: `${TINTE} brightness(1.18)` }, { filter: `${TINTE} brightness(1)` }], 260)
      if (f > 0.3 || crit) camara(f)
      return f
    }
    const parar = (f, crit) => pausa(lim(34 + 46 * f, 34, 84) + (crit ? 30 : 0))
    // Al fallar, el objetivo se aparta y el ataque pasa de largo.
    function esquiva(el) {
      const c = caja(el),
        d = lado(el)
      mueve(cuerpo(el), [{ transform: 'none', opacity: 1 }, { transform: `translateX(${d * c.w * 0.32}px) skewX(${-d * 7}deg)`, opacity: 0.6, offset: 0.35 }, { transform: `translateX(${d * c.w * 0.3}px)`, opacity: 0.8, offset: 0.6 }, { transform: 'none', opacity: 1 }], 480)
      for (let i = 0; i < 3; i++)
        pieza(capa, { x: c.x, y: c.y + (i - 1) * c.h * 0.24, w: c.m * 0.8, h: 4, fondo: 'linear-gradient(90deg,transparent,#fff,transparent)', css: 'border-radius:4px;' }, [{ transform: `translateX(${-d * c.w * 0.5}px) scaleX(.3)`, opacity: 0 }, { transform: 'none', opacity: 0.85, offset: 0.4 }, { transform: `translateX(${d * c.w * 0.8}px) scaleX(.5)`, opacity: 0 }], 320, { espera: i * 45 })
    }
    // Inmune: el ataque se deshace en un muro gris y él no se mueve.
    function inmune(el) {
      const c = caja(el)
      for (const [k, t] of [[1.25, 0], [0.95, 80]]) pieza(capa, { x: c.x, y: c.y, w: c.m * k, clase: 'ar-fxp-muro' }, [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(1)', opacity: 0.8, offset: 0.25 }, { transform: 'scale(1.04)', opacity: 0 }], 520, { espera: t })
      rocia('Polvo', c.x, c.y, { n: 5, radio: c.m * 0.6, tam: c.m * 0.2, ms: 480, modo: 'suelo' })
    }

    // ---------- Entrar, retirarse, caer y megaevolucionar ----------
    function entra(el) {
      const c = caja(el),
        s = el.querySelector('.ar-sprite')
      pieza(capa, { x: c.sx, y: c.sy - c.h * 0.9, w: c.w * 0.75, h: c.h * 2, fondo: 'linear-gradient(transparent,#e9f8ffd8 35%,#ffffff)', css: 'border-radius:40px 40px 50% 50%/40px 40px 12px 12px;' }, [{ transform: 'scaleX(.15)', opacity: 0 }, { transform: 'scaleX(1)', opacity: 0.9, offset: 0.35 }, { transform: 'scaleX(.05)', opacity: 0 }], 460)
      mueve(s, [{ transform: `translateY(${-c.h * 0.7}px) scale(.25,.6)`, opacity: 0, filter: 'brightness(4)' }, { transform: `translateY(${-c.h * 0.22}px) scale(.85,1.08)`, opacity: 1, filter: 'brightness(2.6)', offset: 0.45, easing: 'ease-in' }, { transform: 'scale(1.08,.9)', filter: 'brightness(1.3)', offset: 0.68 }, { transform: 'scale(.98,1.03)', offset: 0.85 }, { transform: 'none', filter: 'brightness(1)' }], 560)
      for (const z of el.querySelectorAll('.ar-silueta,.ar-contacto')) mueve(z, [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, {}], 560)
      onda(c.sx, c.sy, c.m * 1.9, '#dff4ff', { ms: 420, espera: 370, enSuelo: true })
      luz(c.sx, c.sy, c.m * 2, '#cfeeff', 620, 0.7)
      setTimeout(() => el.isConnected && polvo(el, 6), 370 / vel())
    }
    function sale(el, ms) {
      const c = caja(el)
      rocia('Luz', c.x, c.y, { n: 7, radio: c.m * 0.6, tam: c.m * 0.13, ms: ms + 120, modo: 'sube' })
      mueve(el.querySelector('.ar-sprite'), [{ transform: 'none', opacity: 1, filter: 'brightness(1)' }, { transform: 'scale(1.06,.94)', opacity: 1, filter: 'brightness(2.6)', offset: 0.35 }, { transform: `translateY(${-c.h * 0.5}px) scale(.1,.5)`, opacity: 0, filter: 'brightness(4)' }], ms, { fill: 'forwards', easing: 'ease-in' })
      for (const z of el.querySelectorAll('.ar-silueta,.ar-contacto')) mueve(z, [{}, { opacity: 0 }], ms, { fill: 'forwards' })
    }
    function cae(el, ms) {
      const c = caja(el),
        d = lado(el)
      mueve(cuerpo(el), [
        { transform: 'none', opacity: 1, filter: `${TINTE} brightness(1.9)` },
        { transform: `translateX(${d * 4}px) rotate(${d * 3}deg)`, opacity: 1, filter: `${TINTE} brightness(1) saturate(.7)`, offset: 0.22 },
        { transform: `translate(${d * c.w * 0.05}px,3%) rotate(${d * 9}deg) scale(1.02,.9)`, opacity: 1, filter: `${TINTE} brightness(.8) saturate(.35)`, offset: 0.55, easing: 'ease-in' },
        { transform: `translate(${d * c.w * 0.12}px,18%) rotate(${d * 16}deg) scale(1.05,.55)`, opacity: 0, filter: `${TINTE} brightness(.5) saturate(0)` },
      ], ms, { fill: 'forwards', easing: 'ease-in-out' })
      for (const z of el.querySelectorAll('.ar-silueta,.ar-contacto')) mueve(z, [{}, { opacity: 0 }], ms, { fill: 'forwards' })
      rocia('Luz', c.x, c.y + c.h * 0.2, { n: 7, radio: c.m * 0.65, tam: c.m * 0.11, ms: 620, modo: 'sube', espera: ms * 0.45 })
      setTimeout(() => el.isConnected && polvo(el, 7), (ms * 0.62) / vel())
    }
    // La megaevolución, por partes: carga → estallido → silueta → aparición.
    const BLANCO = 'brightness(0) invert(1)'
    function megaCarga(el, tipo, ms) {
      const c = caja(el),
        [col] = datos(tipo)
      pantalla(`radial-gradient(circle at ${c.x}px ${c.y}px,${col[1]}40,#0d0626e6 62%)`, 0.85, ms + 620, 0.4)
      for (let i = 0; i < 2; i++) rocia(i ? tipo : 'Luz', c.x, c.y, { n: 9, radio: c.m * 1.25, tam: c.m * 0.15, ms: ms * 0.55, modo: 'reune', espera: i * ms * 0.3 })
      for (let i = 0; i < 3; i++) pieza(suelo, { x: c.sx, y: c.sy, w: c.m * 2, h: c.m * 0.6, clase: 'ar-fxp-onda', css: `color:${col[i % 2 ? 1 : 2]};` }, [{ transform: 'scale(1.25)', opacity: 0 }, { transform: 'scale(.8)', opacity: 0.95, offset: 0.5 }, { transform: 'scale(.15)', opacity: 0 }], ms * 0.6, { espera: i * ms * 0.2, easing: 'ease-in' })
      luz(c.sx, c.sy, c.m * 2.6, col[1], ms + 200, 0.95)
      pieza(capa, { x: c.x, y: c.y, w: c.m * 1.5, fondo: `radial-gradient(closest-side,#fff,${col[1]} 45%,transparent)` }, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(.75)', opacity: 0.55, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }], ms + 40, { easing: 'ease-in' })
      return mueve(cuerpo(el), [{ transform: 'none', filter: `${TINTE} brightness(1)` }, { transform: 'scale(1.03,.96)', filter: `${TINTE} brightness(1.5)`, offset: 0.35 }, { transform: 'translateX(-2px) scale(.98,1.03)', offset: 0.55, filter: `${TINTE} brightness(2.4)` }, { transform: 'translateX(2px) scale(1.02,.98)', offset: 0.7, filter: `${TINTE} brightness(5)` }, { transform: 'scale(1.06)', filter: `${TINTE} ${BLANCO}` }], ms, { fill: 'forwards', easing: 'linear' })
    }
    function megaAparece(el, tipo, subir) {
      const c = caja(el),
        [col] = datos(tipo),
        cu = cuerpo(el)
      // Estallido.
      pieza(capa, { x: c.x, y: c.y, w: c.m * 2.6, fondo: `radial-gradient(closest-side,#fff 40%,${col[2]} 60%,transparent)` }, [{ transform: 'scale(.35)', opacity: 1 }, { transform: 'scale(1)', opacity: 0.95, offset: 0.3 }, { transform: 'scale(1.25)', opacity: 0 }], 520)
      onda(c.x, c.y, c.m * 3, '#ffffff', { ms: 560 })
      onda(c.sx, c.sy, c.m * 3.6, col[1], { ms: 720, enSuelo: true })
      camara(0.7)
      // Silueta blanca de la forma nueva. Luego vuelve el color.
      mueve(cu, [{ transform: 'scale(.9)', filter: `${TINTE} ${BLANCO}` }, { transform: 'scale(1.05)', filter: `${TINTE} ${BLANCO}`, offset: 0.42 }, { transform: 'scale(1)', filter: `${TINTE} brightness(2.2)`, offset: 0.6 }, { transform: 'none', filter: `${TINTE} brightness(1)` }], 900)
      // Los que ahora flotan suben despacio desde el suelo y dejan la sombra debajo.
      if (subir && el._caja.flota) eleva(el, 1000)
      rocia(tipo, c.x, c.y, { n: 11, radio: c.m * 1.05, tam: c.m * 0.19, ms: 760, espera: 420 })
      rocia('Luz', c.x, c.y, { n: 7, radio: c.m * 1.2, tam: c.m * 0.15, ms: 820, forma: 'estrella', modo: 'estalla', espera: 440 })
      luz(c.sx, c.sy, c.m * 2.8, col[1], 1100, 0.9)
    }
    const eleva = (el, ms) => mueve(el.querySelector('.ar-sprite'), [{ transform: `translateY(${el._caja.flota}px)` }, { transform: `translateY(${el._caja.flota}px)`, offset: 0.3, easing: 'cubic-bezier(.4,0,.3,1)' }, { transform: 'none' }], ms, { easing: 'linear' })
    return { prepara, acompana, estela, chorro, rafaga, golpe, parar, pausa, camara, esquiva, inmune, entra, sale, cae, megaCarga, megaAparece, eleva, onda, luz, rocia, polvo, caja }
  }
  return { crear, TIPOS, get calidad() { return calidad }, set calidad(v) { calidad = v } }
})()
