// Ordenar un equipo arrastrando. Un solo módulo para todos los sitios donde se crea o se edita un equipo.
// Móvil: mantener pulsado levanta el Pokémon; si el dedo se mueve antes, la página se desplaza como siempre. PC: arrastrar.
// Teclado: Mayús + flechas. Usa Pointer Events: el arrastrar nativo de HTML no funciona en los móviles.
const Ordenar = (() => {
  const ESPERA = 350, // ms pulsado para levantarlo con el dedo
    TIEMBLA = 9, // px que puede moverse el dedo sin que cuente como desplazar la página
    RATON = 5, // px para empezar a arrastrar con el ratón
    PASO = 600, // ms parado en el borde o en una flecha para pasar a la lista de al lado
    BORDE = 70 // px desde el borde de la pantalla en los que la página avanza sola
  const calma = matchMedia('(prefers-reduced-motion: reduce)')
  let gesto = null, // el único arrastre en marcha
    cancelado = null // puntero de un arrastre cancelado que aún sigue pulsado

  // Orden que queda al llevar el puesto «de» al puesto «a»: lista de puestos antiguos. Sirve para enseñarlo y para aplicarlo.
  // Sobre un hueco libre se cambian el sitio; sobre otro Pokémon, los demás se apartan.
  function orden(n, de, a, libre) {
    const l = Array.from({ length: n }, (_, i) => i)
    if (libre) [l[de], l[a]] = [l[a], l[de]]
    else l.splice(a, 0, ...l.splice(de, 1))
    return l
  }
  const aplicar = (lista, o) => o.map((i) => lista[i] ?? null)

  const celdas = (c) => [...c.querySelectorAll(c._orden.celda)]
  const esLibre = (c, el) => !!c._orden.libre && el.matches(c._orden.libre)
  // Adónde va de verdad. En una lista sin huecos intermedios, soltar en un hueco lo deja el último.
  function destino(c, l, de, a) {
    // Con «cambia», los dos se cambian el sitio y los demás no se mueven.
    if (c._orden.cambia) return { a, libre: a !== de }
    const libre = esLibre(c, l[a])
    if (!libre || c._orden.huecos) return { a, libre }
    return { a: l.filter((x) => !esLibre(c, x)).length - 1, libre: false }
  }

  function decir(c, t) {
    const casa = c.closest('dialog') || document.body
    let v = casa.querySelector(':scope > .ord-voz')
    if (!v) {
      v = document.createElement('div')
      v.className = 'ord-voz'
      v.setAttribute('aria-live', 'assertive')
      v.setAttribute('data-nt', '')
      casa.append(v)
    }
    v.textContent = ''
    setTimeout(() => (v.textContent = t), 30)
  }
  // Cambia el orden y vuelve a enfocar el Pokémon movido, aunque la pantalla se haya pintado de nuevo.
  function mover(c, l, de, a, libre, enfocar) {
    const op = c._orden,
      nombre = op.nombre(l[de], de)
    op.mover(orden(l.length, de, a, libre), de, a)
    const nuevo = c.isConnected ? c : op.busca?.()
    const x = nuevo?._orden && celdas(nuevo)[a]
    if (enfocar && x) (x.matches('button') ? x : x.querySelector('button,[tabindex]'))?.focus({ preventScroll: false })
    decir(nuevo || c, api.T`${nombre}: puesto ${a + 1} de ${l.length}`)
  }

  // ---------- Arrastre ----------
  const caja = (el) => {
    const r = el.getBoundingClientRect()
    return { x: r.left, y: r.top, w: r.width, h: r.height }
  }
  function prepara(ev, c, el) {
    gesto = { c, el, id: ev.pointerId, dedo: ev.pointerType === 'touch', zona: 0, desde: 0, x0: ev.clientX, y0: ev.clientY, x: ev.clientX, y: ev.clientY }
    if (gesto.dedo) gesto.reloj = setTimeout(levantar, ESPERA)
    // En el propio Pokémon: si al pasar de caja sale de la pantalla, sus toques solo llegan aquí.
    if (c._orden.pasar && !el._sinRueda) {
      el._sinRueda = true
      el.addEventListener('touchmove', (e) => gesto?.arriba && e.cancelable && e.preventDefault(), { passive: false })
    }
  }
  function levantar() {
    const g = gesto
    if (!g || g.arriba) return
    clearTimeout(g.reloj)
    if (!g.el.isConnected) return (gesto = null)
    const l = (g.l = celdas(g.c)),
      base = caja(g.c)
    g.de = g.a = l.indexOf(g.el)
    // Sitio de cada puesto dentro del contenedor: así sigue valiendo aunque la página se desplace.
    g.sitios = l.map((x) => {
      const r = caja(x)
      return { ...r, x: r.x - base.x, y: r.y - base.y }
    })
    // La página y algunas ventanas llevan zoom: cuánto se mueve en pantalla cada píxel de «translate».
    g.el.style.transition = 'none'
    g.el.style.transform = 'translateX(100px)'
    g.k = (caja(g.el).x - base.x - g.sitios[g.de].x) / 100 || 1
    g.el.style.transform = ''
    g.px = g.x0 - base.x
    g.py = g.y0 - base.y
    g.arriba = true
    g.ruedas = desplazables(g.c)
    document.documentElement.classList.add('ord-activo')
    for (const x of l) x.classList.add('ord-celda')
    g.el.classList.add('ord-alzado')
    g.el.style.transition = ''
    getSelection()?.removeAllRanges()
    if (g.dedo)
      try {
        navigator.vibrate?.(14)
      } catch {}
    seguir()
    g.cuadro = requestAnimationFrame(bucle)
  }
  const desplazables = (c) => {
    const l = []
    for (let x = c.parentElement; x && x !== document.body && x !== document.documentElement; x = x.parentElement)
      if (x.scrollHeight > x.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(x).overflowY)) l.push(x)
    // Con una ventana abierta, la página de detrás no se mueve.
    if (!c.closest('dialog[open]')) l.push(document.scrollingElement)
    return l
  }
  // La otra lista, si se puede soltar en ella: señala el puesto que hay bajo el dedo y dice cuál es, o -1.
  function apunta(g) {
    const o = g.c._orden.otra,
      z = o?.busca()
    let el = null,
      l = []
    if (z) {
      const r = caja(z)
      if (g.x >= r.x && g.x <= r.x + r.w && g.y >= r.y && g.y <= r.y + r.h) {
        l = [...z.querySelectorAll(o.celda)]
        const lejos = (x) => {
          const s = caja(x)
          return Math.hypot(Math.max(s.x - g.x, 0, g.x - s.x - s.w), Math.max(s.y - g.y, 0, g.y - s.y - s.h))
        }
        for (const x of l) if (!el || lejos(x) < lejos(el)) el = x
      }
    }
    if (g.otraEl !== el) g.otraEl?.classList.remove('ord-destino')
    el?.classList.add('ord-destino')
    g.otraEl = el
    return (g.otra = l.indexOf(el))
  }
  // Un cuadro: avanza la página si hace falta y vigila que la pantalla no se haya pintado de nuevo por debajo.
  function bucle() {
    const g = gesto
    if (!g?.arriba || g.cae) return
    if (!g.viaje && !g.el.isConnected) return terminar()
    if (g.viaje && !g.c.isConnected) return terminar()
    // Parado sobre una flecha o el borde, pasa a la caja de al lado.
    const p = g.movido && g.c._orden.pasar
    if (p) {
      const z = p.zona(g.x, g.y) || 0,
        ya = performance.now()
      if (z !== g.zona) Object.assign(g, { zona: z, desde: ya })
      else if (z && ya - g.desde > PASO) {
        g.desde = ya
        viajar(g, z)
      }
    }
    for (const r of g.ruedas) {
      const raiz = r === document.scrollingElement,
        b = raiz ? { y: 0, h: innerHeight } : caja(r),
        arriba = Math.max(0, b.y),
        abajo = Math.min(innerHeight, b.y + b.h)
      // Solo si quedan puestos por ver en esa dirección.
      const e = caja(g.c),
        o = g.c._orden.otra?.busca()
      if (o) {
        const s = caja(o),
          fin = Math.max(e.y + e.h, s.y + s.h)
        e.y = Math.min(e.y, s.y)
        e.h = fin - e.y
      }
      const v = g.y < arriba + BORDE && e.y < arriba ? g.y - arriba - BORDE : g.y > abajo - BORDE && e.y + e.h > abajo ? g.y - abajo + BORDE : 0
      if (!v || !g.movido) continue
      const antes = r.scrollTop
      r.scrollTop += Math.max(-14, Math.min(14, v / 4))
      if (r.scrollTop !== antes) {
        seguir()
        break
      }
    }
    g.cuadro = requestAnimationFrame(bucle)
  }
  // Sale de su lista: una copia sigue al dedo y la pantalla se pinta con la lista siguiente.
  function viajar(g, z) {
    if (!g.viaje) {
      const r = caja(g.el),
        copia = g.el.cloneNode(true)
      for (const x of g.l) limpia(x)
      g.hueco?.remove()
      g.hueco = null
      copia.classList.remove('ord-celda', 'ord-fuera')
      copia.classList.add('ord-viaja')
      copia.setAttribute('aria-hidden', 'true')
      copia.removeAttribute('id')
      Object.assign(copia.style, { transform: '', width: g.sitios[g.de].w / g.k + 'px', height: g.sitios[g.de].h / g.k + 'px' })
      // Dentro de la misma zona, para que conserve su aspecto.
      g.c.parentElement.append(copia)
      const b = caja(copia)
      Object.assign(g, { viaje: true, copia, bx: b.x, by: b.y, ox: g.x - r.x, oy: g.y - r.y })
    }
    g.c._orden.pasar.ve(z, g.de)
    seguir()
  }
  function seguirViaje(g) {
    // La copia es fija: si la página se desplaza por debajo, no cambia.
    g.copia.style.transform = `translate(${(g.x - g.ox - g.bx) / g.k}px,${(g.y - g.oy - g.by) / g.k}px)`
    const l = celdas(g.c),
      otra = apunta(g) >= 0,
      i = otra ? -1 : l.findIndex((x) => {
        const s = caja(x)
        return g.x >= s.x && g.x <= s.x + s.w && g.y >= s.y && g.y <= s.y + s.h
      })
    l.forEach((x, j) => x.classList.toggle('ord-destino', j === i))
    g.a = i
  }
  const lleva = (g, x, i, j) => (x.style.transform = i === j ? '' : `translate(${(g.sitios[j].x - g.sitios[i].x) / g.k}px,${(g.sitios[j].y - g.sitios[i].y) / g.k}px)`)
  // Coloca el Pokémon bajo el dedo y aparta a los demás.
  function seguir() {
    if (gesto.viaje) return seguirViaje(gesto)
    const g = gesto,
      base = caja(g.c),
      x = g.x - base.x,
      y = g.y - base.y
    g.el.style.transform = `translate(${(x - g.px) / g.k}px,${(y - g.py) / g.k}px) scale(1.07)`
    const dist = (s) => Math.hypot(Math.max(s.x - x, 0, x - s.x - s.w), Math.max(s.y - y, 0, y - s.y - s.h))
    let cerca = 0
    g.sitios.forEach((s, i) => dist(s) < dist(g.sitios[cerca]) && (cerca = i))
    // Lejos de todos los puestos está fuera: si se suelta ahí, vuelve a su sitio.
    const otra = apunta(g) >= 0,
      fuera = !otra && dist(g.sitios[cerca]) > 48
    const d = fuera || otra ? { a: g.de, libre: false } : destino(g.c, g.l, g.de, cerca)
    g.el.classList.toggle('ord-fuera', fuera)
    if (d.a === g.a && d.libre === g.libre) return
    Object.assign(g, d)
    orden(g.l.length, g.de, g.a, g.libre).forEach((i, j) => i !== g.de && lleva(g, g.l[i], i, j))
    if (g.hueco) g.hueco.remove()
    g.hueco = null
    if (g.a !== g.de) marca(g)
  }
  // El hueco donde va a caer.
  function marca(g) {
    const s = g.sitios[g.a],
      h = (g.hueco = document.createElement('i'))
    h.className = 'ord-hueco'
    h.setAttribute('aria-hidden', 'true')
    g.c.append(h)
    // Se mide puesto en su sitio, para no depender de los márgenes ni del zoom de cada pantalla.
    const base = caja(g.c),
      r = caja(h)
    Object.assign(h.style, { width: s.w / g.k + 'px', height: s.h / g.k + 'px', transform: `translate(${(s.x - (r.x - base.x)) / g.k}px,${(s.y - (r.y - base.y)) / g.k}px)` })
  }
  // Baja el Pokémon hasta su sitio (el nuevo o el de antes) y entonces aplica el cambio.
  function soltar(vuelve) {
    const g = gesto
    if (!g) return
    if (!g.arriba) return terminar()
    if (g.cae) return
    if (!vuelve && g.otra >= 0) {
      const { c, de, otra } = g
      terminar()
      if (c.isConnected) c._orden.otra.soltar(de, otra)
      return
    }
    if (g.viaje) {
      const { c, de, a } = g
      if (vuelve) cancelado = g.id
      terminar()
      if (c.isConnected) c._orden.pasar.fin(vuelve ? -1 : a, de)
      return
    }
    g.cae = true
    if (vuelve) cancelado = g.id
    if (vuelve && g.a !== g.de) {
      g.l.forEach((x) => x !== g.el && (x.style.transform = ''))
      Object.assign(g, { a: g.de, libre: false })
    }
    g.el.classList.add('ord-baja')
    g.el.classList.remove('ord-fuera')
    lleva(g, g.el, g.de, g.a)
    setTimeout(() => {
      if (gesto !== g) return
      const { c, l, de, a, libre } = g
      terminar()
      if (a !== de && c.isConnected) mover(c, l, de, a, libre, false)
    }, calma.matches ? 0 : 170)
  }
  function terminar() {
    const g = gesto
    if (!g) return
    gesto = null
    clearTimeout(g.reloj)
    cancelAnimationFrame(g.cuadro)
    g.hueco?.remove()
    // Lo que esperaba para pintar la página puede seguir.
    document.dispatchEvent(new Event('orden-fin'))
    if (!g.arriba) return
    document.documentElement.classList.remove('ord-activo')
    g.copia?.remove()
    g.otraEl?.classList.remove('ord-destino')
    if (g.viaje) celdas(g.c).forEach((x) => x.classList.remove('ord-destino'))
    g.l.forEach(limpia)
  }
  // Sin transición: si no, al pintar el orden nuevo se vería a todos volver.
  function limpia(x) {
    x.style.transition = 'none'
    x.style.transform = ''
    x.classList.remove('ord-celda', 'ord-alzado', 'ord-baja', 'ord-fuera')
    requestAnimationFrame(() => (x.style.transition = ''))
  }
  // Tras arrastrar, el navegador manda un clic: no debe abrir ni quitar nada.
  function sinClic() {
    const quita = (e) => {
      e.stopPropagation()
      e.preventDefault()
      fin()
    }
    const fin = () => removeEventListener('click', quita, true)
    addEventListener('click', quita, true)
    setTimeout(fin, 60)
  }

  addEventListener('pointermove', (e) => {
    const g = gesto
    if (!g || e.pointerId !== g.id || g.cae) return
    g.x = e.clientX
    g.y = e.clientY
    const d = Math.hypot(g.x - g.x0, g.y - g.y0)
    if (g.arriba) {
      if (d > 3) g.movido = true
      return seguir()
    }
    if (g.dedo) d > TIEMBLA && terminar()
    else if (d > RATON) {
      levantar()
      if (gesto) gesto.movido = true
    }
  })
  addEventListener('pointerup', (e) => {
    // Soltar después de cancelar tampoco cuenta como toque.
    if (e.pointerId === cancelado) {
      cancelado = null
      sinClic()
    }
    if (!gesto || e.pointerId !== gesto.id) return
    if (gesto.arriba) sinClic()
    soltar()
  })
  addEventListener('pointercancel', (e) => gesto && e.pointerId === gesto.id && soltar(true))
  addEventListener('blur', () => soltar(true))
  document.addEventListener('visibilitychange', () => document.hidden && soltar(true))
  addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape' || !gesto?.arriba) return
      // Solo cancela el arrastre: la ventana sigue abierta.
      e.preventDefault()
      e.stopImmediatePropagation()
      soltar(true)
    },
    true,
  )
  addEventListener('cancel', (e) => gesto?.arriba && e.preventDefault(), true)

  // ---------- Conexión con cada pantalla ----------
  // c: contenedor. celda: selector de los puestos, en orden. libre: selector de los puestos vacíos.
  // huecos: true si puede quedar un puesto vacío entre dos Pokémon. mover(orden, de, a): aplica el orden y pinta.
  // cambia: true para que dos se cambien el sitio sin mover a los demás. columnas(): si es una cuadrícula, para las flechas arriba y abajo.
  // pasar: para seguir en otra lista (otra caja). zona(x, y): -1, 1 o 0; ve(dirección, de): pinta la otra; fin(a, de): suelta ahí, o -1 si se cancela;
  // tecla(dirección, de): lo mismo con el teclado, al pasarse del borde.
  // otra: para soltar en una lista distinta que se ve a la vez (del equipo a la caja). busca(): su contenedor, o nada si ahora no se puede;
  // celda: sus puestos; soltar(de, a): puesto de aquí y puesto de allí.
  // nombre(el): para el lector de pantalla. busca(): el contenedor nuevo si «mover» lo cambia por otro. no: zonas que no arrastran.
  function activar(c, op) {
    if (!c) return
    const nuevo = !c._orden
    c._orden = op
    c.classList.add('ord-zona')
    for (const x of celdas(c))
      if (!esLibre(c, x)) {
        x.classList.add('ord-si')
        const b = x.matches('button') ? x : x.querySelector('button')
        b?.setAttribute('aria-keyshortcuts', 'Shift+ArrowLeft Shift+ArrowRight')
      }
    if (!nuevo) return
    c.addEventListener('pointerdown', (e) => {
      if (gesto?.arriba || e.button || e.isPrimary === false) return
      const el = e.target.closest(c._orden.celda)
      if (!el || !c.contains(el) || esLibre(c, el) || e.target.closest('input,select,textarea,' + (c._orden.no || 'input'))) return
      cancelado = null
      if (celdas(c).length < 2) return
      terminar()
      prepara(e, c, el)
    })
    // Una vez levantado, el dedo mueve el Pokémon y no la página.
    c.addEventListener('touchmove', (e) => gesto?.arriba && e.cancelable && e.preventDefault(), { passive: false })
    c.addEventListener('contextmenu', (e) => gesto?.dedo && e.preventDefault())
    c.addEventListener('dragstart', (e) => e.target.closest?.(c._orden.celda) && e.preventDefault())
    c.addEventListener('keydown', (e) => {
      const col = c._orden.columnas?.() || 1,
        paso = { ArrowLeft: -1, ArrowUp: -col, ArrowRight: 1, ArrowDown: col }[e.key]
      if (!paso || !e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || gesto?.arriba || e.target.closest('input,select,textarea')) return
      const el = e.target.closest(c._orden.celda),
        l = celdas(c),
        de = l.indexOf(el)
      if (de < 0 || esLibre(c, el)) return
      e.preventDefault()
      const a = de + paso
      if (!l[a] && c._orden.pasar?.tecla) return c._orden.pasar.tecla(Math.sign(paso), de)
      if (!l[a] || (esLibre(c, l[a]) && !c._orden.huecos)) return decir(c, api.T`${c._orden.nombre(el, de)}: puesto ${de + 1} de ${l.length}`)
      mover(c, l, de, a, c._orden.cambia || esLibre(c, l[a]), true)
    })
  }
  // Pista corta. En el ordenador basta con arrastrar.
  const pista = (n = 2) => (n < 2 ? '' : '<p class="ord-pista"><span class="ord-dedo">Mantén pulsado para cambiar el orden</span><span class="ord-raton">Arrastra para cambiar el orden</span></p>')
  // T traduce los avisos: la página pone aquí su traductor.
  const api = { decir, activar, aplicar, orden, pista, activo: () => !!gesto, T: (s, ...v) => s.reduce((a, b, i) => a + v[i - 1] + b) }
  return api
})()
