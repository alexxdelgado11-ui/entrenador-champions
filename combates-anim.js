// Adaptador de las animaciones de Pokémon Showdown (combates-movimientos.js) al campo de Combates.
// El original usa jQuery y una escena fija de 640×360. Aquí cada efecto es una sola animación del navegador (Web Animations)
// que solo mueve «transform» y «opacity», y las coordenadas se traducen a la posición real de cada Pokémon.
const AnimArena = (() => {
  const FX = 'combates-fx/'
  const PROPIAS = new Set(['icicle', 'icicle-pink', 'lightning', 'rocks', 'rock1', 'rock2', 'bone', 'alpha', 'omega', 'z-symbol'])
  const ruta = (u) => {
    const n = u.replace(/\.png$/, '')
    return PROPIAS.has(n) ? FX + n + '.svg' : FX + u
  }
  // Curvas del original. Las de salto son distintas en vertical, así que se trazan por puntos.
  const CURVA = {
    lineal: (x) => x,
    swing: (x) => 0.5 - Math.cos(x * Math.PI) / 2,
    quadUp: (x) => 1 - (1 - x) * (1 - x),
    quadDown: (x) => x * x,
    ballisticUp: (x) => -3 * x * x + 4 * x,
    ballisticDown: (x) => 1 - (-3 * (1 - x) * (1 - x) + 4 * (1 - x)),
  }
  const CSS = { swing: 'cubic-bezier(.37,0,.63,1)', accel: 'cubic-bezier(.11,0,.5,0)', decel: 'cubic-bezier(.5,1,.89,1)' }
  const vertical = (t, sube, z) =>
    ({
      ballistic: sube ? 'ballisticUp' : 'ballisticDown', ballisticUp: 'ballisticUp', ballisticUnder: sube ? 'ballisticDown' : 'ballisticUp', ballistic2: sube ? 'quadUp' : 'quadDown',
      ballistic2Back: z > 0 ? 'quadUp' : 'quadDown', ballistic2back: z > 0 ? 'quadUp' : 'quadDown', ballistic2Under: sube ? 'quadDown' : 'quadUp',
    })[t]

  // Fondos que pide el original: aquí son degradados propios.
  const FONDOS = {
    'bg-space': 'radial-gradient(circle at 30% 30%,#2b2360,#05040f 70%)', 'weather-sunnyday': 'linear-gradient(#ffdf7a,#ff9d2e)', 'weather-raindance': 'linear-gradient(#274a7d,#0c1b33)', 'weather-hail': 'linear-gradient(#cfeeff,#6fb2d8)',
    'weather-trickroom': 'radial-gradient(circle,#ff8ad8,#4a1d86)', 'weather-psychicterrain': 'radial-gradient(circle,#ff9bea,#6d2b9c)', 'weather-electricterrain': 'radial-gradient(circle,#fff08a,#c48a00)', 'bg-earthycave': 'linear-gradient(#5b4029,#23160c)', 'bg-icecave': 'linear-gradient(#a8e2f7,#2e6f99)',
  }
  const pintura = (bg) => {
    const m = /\/([\w-]+)\.(?:jpg|png)/.exec(bg)
    return m ? FONDOS[m[1]] || '#101018' : bg
  }

  // geo: { cerca:{x,y}, lejos:{x,y}, kc, kl } — centros de cada fila en pantalla y píxeles por unidad de Showdown.
  function crear({ capa, destellos, suelo, geo, vel = 1 }) {
    const guion = [],
      esc = { timeOffset: 0 }
    let fin = 0
    const escala = (z) => Math.max(geo.kc * 0.1, geo.kc + ((geo.kl - geo.kc) * z) / 200)
    const lugar = (loc, obj = { w: 0, h: 0 }) => {
      const { x = 0, y = 0, z = 0, scale = 1, opacity = 1 } = loc
      const k = escala(z),
        xs = loc.xscale ?? scale,
        ys = loc.yscale ?? scale
      return { x: geo.cerca.x + ((geo.lejos.x - geo.cerca.x) * z) / 200 + x * k, y: geo.cerca.y + ((geo.lejos.y - geo.cerca.y) * z) / 200 - y * k + (obj.y || 0) * k * ys, sx: k * xs, sy: k * ys, o: Math.max(0, Math.min(1, opacity)) }
    }
    // Pasa de coordenadas de pantalla a las de Showdown, para saber dónde está cada Pokémon.
    const inversa = (px, py, z) => {
      const k = escala(z)
      return { x: (px - geo.cerca.x - ((geo.lejos.x - geo.cerca.x) * z) / 200) / k, y: -(py - geo.cerca.y - ((geo.lejos.y - geo.cerca.y) * z) / 200) / k, z }
    }
    const tramo = (a, b, trans, hecho) => {
      const v = vertical(trans, b.y < a.y, hecho?.z || 0)
      if (!v) return [{ ...a, e: CSS[trans] || 'linear' }, { ...b, e: 'linear' }]
      const n = 9
      return Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n,
          m = (k, f) => a[k] + (b[k] - a[k]) * f(t)
        return { x: m('x', CURVA.lineal), y: m('y', CURVA[v]), sx: m('sx', CURVA.lineal), sy: m('sy', CURVA.lineal), o: m('o', CURVA.lineal), e: 'linear' }
      })
    }

    // ---- Efectos ----
    const animar = (ef, obj, ini, end, trans, despues) => {
      ini = { ...ini }
      end = { ...end }
      const t0 = (ini.time || 0) + esc.timeOffset
      const t1 = Math.max(t0 + 1, (end.time || (ini.time || 0) + 500) + esc.timeOffset)
      for (const k of ['scale', 'xscale', 'yscale']) if (!end[k] && end[k] !== 0 && ini[k]) end[k] = ini[k]
      end = { ...ini, ...end }
      const a = lugar(ini, obj),
        b = lugar(end, obj)
      const cuadros = tramo(a, b, trans, end).map((c, i, l) => ({ ...c, t: t0 + ((t1 - t0) * i) / (l.length - 1) }))
      let ultimo = t1
      if (despues === 'fade') cuadros.push({ ...b, o: 0, t: (ultimo = t1 + 100), e: 'linear' })
      if (despues === 'explode') cuadros.push({ ...b, sx: b.sx * 3, sy: b.sy * 3, o: 0, t: (ultimo = t1 + 200), e: 'linear' })
      ef.cuadros.push(...cuadros)
      ef.queda = despues !== 'fade' && despues !== 'explode' && b.o > 0
      fin = Math.max(fin, ultimo)
      return ef
    }
    esc.showEffect = (que, ini, end, trans, despues, css) => {
      const obj = typeof que === 'string' ? AnimacionesPS.BattleEffects[que] : que
      if (!obj) return null
      const ef = { obj, css, cuadros: [], src: obj.rawHTML ? null : /^(https?:|combates)/.test(obj.url) ? obj.url : ruta(obj.url), clase: obj.rawHTML?.match(/class="([\w-]+)"/)?.[1] }
      guion.push(ef)
      return animar(ef, obj, ini, end, trans, despues)
    }
    esc.animateEffect = (ef, que, ini, end, trans, despues) => (ef ? animar(ef, ef.obj, ini, end, trans, despues) : null)
    const fondos = []
    esc.backgroundEffect = (bg, dura, op = 1, espera = 0) => {
      if (esc.mudo) return
      fondos.push({ bg: pintura(bg), t0: espera + esc.timeOffset, dura, op: Math.min(op, 0.72) })
      fin = Math.max(fin, espera + esc.timeOffset + dura)
    }
    esc.wait = (t) => {
      esc.timeOffset += t
      fin = Math.max(fin, esc.timeOffset)
    }
    // Terremoto y parecidos mueven el fondo: aquí tiembla el estadio.
    const temblor = { t: 0, c: [] }
    esc.$bg = {
      delay(t) {
        temblor.t += t
        return this
      },
      animate(p, t) {
        temblor.t += t
        temblor.c.push([temblor.t, (p.top ?? -90) + 90])
        fin = Math.max(fin, temblor.t)
        return this
      },
    }

    // ---- Pokémon ----
    const actores = new Map()
    function actor(el, frente) {
      if (actores.has(el)) return actores.get(el)
      const c = el._caja,
        z = frente ? 200 : 0
      const casa = inversa(c.cx, c.cy, z)
      const s = {
        ...casa, el, frente, isFrontSprite: frente, scene: esc, t: 0, golpe: null, cuadros: [],
        sp: { url: el.querySelector('.ar-cuerpo img')?.currentSrc || '', w: c.w / escala(z), h: c.h / escala(z) },
        behindx: (o) => s.x + (frente ? 1 : -1) * o, behindy: (o) => s.y + (frente ? -1 : 1) * o, leftof: (o) => s.x + (frente ? 1 : -1) * o, behind: (o) => s.z + (frente ? 1 : -1) * o,
        delay: (t) => {
          s.t += t
          return s
        },
        anim: (end, trans) => {
          const p = { x: s.x, y: s.y, z: s.z, scale: 1, opacity: 1, time: 500, ...end }
          const b = lugar(p),
            h = lugar(s)
          const q = { x: b.x - h.x, y: b.y - h.y, sx: b.sx / h.sx, sy: b.sy / h.sy, o: b.o }
          const a = s.ahora || { x: 0, y: 0, sx: 1, sy: 1, o: 1 }
          s.golpe ??= s.t
          const d = Math.max(1, p.time)
          s.cuadros.push(...tramo(a, q, trans, p).map((c, i, l) => ({ ...c, t: s.t + (d * i) / (l.length - 1) })))
          s.t += d
          s.ahora = q
          fin = Math.max(fin, s.t)
          return s
        },
      }
      actores.set(el, s)
      return s
    }
    // Doble que recoge lo que haría el atacante al repetir la animación para otro objetivo.
    const doble = (s) => ({ ...s, delay() { return this }, anim() { return this }, leftof: s.leftof, behind: s.behind })
    esc.battle = { get mySide() { return { x: geo.lado ?? 0, y: 0, z: 0 } } }

    function lanzar(nombre, atacante, objetivos, { tabla = 'BattleMoveAnims', parte = 'anim' } = {}) {
      const A = AnimacionesPS[tabla]?.[nombre]
      if (!A?.[parte]) return false
      const [a, ...d] = [atacante, ...objetivos]
      A[parte](esc, d.length ? [a, ...d] : [a, a])
      // Hay ataques a varios que solo animan al primero: se repite el dibujo para los demás.
      for (const o of d.slice(1))
        if (!o.cuadros.length && !guion.some((e) => e.toca === o)) {
          esc.mudo = true
          A[parte](esc, [doble(a), o])
          esc.mudo = false
        }
      return true
    }

    // Cuándo se nota el golpe: al llegar el primer efecto hasta el objetivo o al sacudirse, lo que pase más tarde.
    function llegada(s) {
      const c = s.el._caja,
        r = Math.max(c.w, c.h) * 0.75
      const cerca = (q) => Math.hypot(q.x - c.cx, q.y - c.cy) < r
      const llegan = guion.map((e) => [e.cuadros.find((q, i) => i && q.o > 0 && cerca(q)), e.cuadros[0]]).filter(([q, a]) => q && !cerca(a)).map(([q]) => q.t)
      const t = Math.max(s.golpe ?? 0, llegan.length ? Math.min(...llegan) : 0)
      return Math.min(fin * 0.92, t > 90 ? t : Math.max(160, fin * 0.55))
    }

    // Si algo sale del atacante y llega al objetivo, cuándo sale y cuándo llega. Sirve para dibujarle la estela.
    function viaja(a, s) {
      const dentro = (q, x) => {
        const c = x.el._caja
        return Math.hypot(q.x - c.cx, q.y - c.cy) < Math.max(c.w, c.h) * 0.7
      }
      let t = null
      for (const e of guion) {
        if (!dentro(e.cuadros[0], a) || dentro(e.cuadros[0], s)) continue
        const q = e.cuadros.find((x, i) => i && x.o > 0 && dentro(x, s))
        if (q) t = [Math.min(t?.[0] ?? 1e9, e.cuadros[0].t), Math.min(t?.[1] ?? 1e9, q.t)]
      }
      return t && t[1] > t[0] ? t : null
    }

    // Convierte lo anotado en animaciones reales. Devuelve cuánto dura y cuándo llega el golpe a cada objetivo.
    const vivas = [],
      nodos = []
    function empezar() {
      const v = typeof vel === 'function' ? vel() : vel
      const dura = fin + 40
      const crea = (el, cuadros, op = {}) => {
        const t0 = cuadros[0].t,
          tf = Math.max(t0 + 1, cuadros.at(-1).t)
        const a = el.animate(
          cuadros.map((c) => ({ transform: c.tf, opacity: c.o, easing: c.e || 'linear', offset: Math.min(1, Math.max(0, (c.t - t0) / (tf - t0))) })),
          { duration: (tf - t0) / v, delay: t0 / v, fill: op.fill || 'none' },
        )
        vivas.push(a)
        return a
      }
      const orden = (c) => c.sort((x, y) => x.t - y.t)
      for (const f of fondos) {
        const d = document.createElement('i')
        d.style.background = f.bg
        destellos.append(d)
        nodos.push(d)
        const s = Math.min(250, f.dura / 2)
        crea(d, [{ t: f.t0, o: 0 }, { t: f.t0 + s, o: f.op }, { t: f.t0 + Math.max(s, f.dura - s), o: f.op }, { t: f.t0 + f.dura + 1, o: 0 }])
      }
      const trozo = document.createDocumentFragment()
      for (const e of guion) {
        const { obj } = e
        const n = document.createElement(e.src ? 'img' : 'i')
        if (e.src) {
          n.src = e.src
          n.alt = ''
          n.decoding = 'async'
        } else n.className = e.clase || ''
        n.style.cssText = `width:${obj.w}px;height:${obj.h}px;margin:${-obj.h / 2}px 0 0 ${-obj.w / 2}px`
        if (e.css) for (const [k, x] of Object.entries(e.css)) if (/^(filter|transform|borderRadius|rotate)$/.test(k)) n.style[k === 'transform' ? 'rotate' : k] = k === 'transform' ? /rotate\(([^)]+)\)/.exec(x)?.[1] || '' : x
        trozo.append(n)
        nodos.push(n)
        e.nodo = n
      }
      capa.append(trozo)
      for (const e of guion) {
        const c = orden(e.cuadros)
        if (e.queda && c.at(-1).t < fin) c.push({ ...c.at(-1), t: fin })
        crea(e.nodo, c.map((x) => ({ ...x, tf: `translate(${x.x.toFixed(1)}px,${x.y.toFixed(1)}px) scale(${x.sx.toFixed(3)},${x.sy.toFixed(3)})` })))
      }
      for (const s of actores.values()) {
        if (!s.cuadros.length) continue
        const c = s.cuadros
        // Siempre vuelve a su sitio.
        const u = c.at(-1)
        if (Math.abs(u.x) + Math.abs(u.y) > 1 || u.sx !== 1 || u.o !== 1) c.push({ x: 0, y: 0, sx: 1, sy: 1, o: 1, t: u.t + 200, e: 'linear' })
        crea(s.el.querySelector('.ar-sprite'), c.map((x) => ({ ...x, tf: `translate(${x.x.toFixed(1)}px,${x.y.toFixed(1)}px) scale(${x.sx.toFixed(3)},${x.sy.toFixed(3)})` })))
        fin = Math.max(fin, c.at(-1).t)
      }
      if (temblor.c.length && suelo) crea(suelo, [{ t: 0, tf: 'none' }, ...temblor.c.map(([t, y]) => ({ t, tf: `translateY(${(y * 0.45).toFixed(1)}px)` }))])
      return { dura: Math.max(dura, fin), golpe: (s) => llegada(s), movido: (s) => s.cuadros.length > 0, viaja }
    }
    function limpiar() {
      for (const a of vivas) a.cancel()
      for (const n of nodos) n.remove()
      vivas.length = nodos.length = guion.length = 0
    }
    return { esc, actor, lanzar, empezar, limpiar }
  }

  // Animación de respaldo por tipo y categoría para los movimientos que Showdown no anima.
  const RESPALDO = {
    Normal: ['bodyslam', 'swift', 'workup'], Fuego: ['firepunch', 'flamethrower', 'willowisp'], Agua: ['waterfall', 'surf', 'aquaring'], Eléctrico: ['thunderpunch', 'thunderbolt', 'charge'], Planta: ['leafblade', 'energyball', 'synthesis'],
    Hielo: ['icepunch', 'icebeam', 'haze'], Lucha: ['closecombat', 'aurasphere', 'bulkup'], Veneno: ['poisonjab', 'sludgebomb', 'toxic'], Tierra: ['bulldoze', 'earthpower', 'sandattack'], Volador: ['wingattack', 'airslash', 'tailwind'],
    Psíquico: ['zenheadbutt', 'psychic', 'calmmind'], Bicho: ['xscissor', 'bugbuzz', 'quiverdance'], Roca: ['stoneedge', 'powergem', 'rockpolish'], Fantasma: ['shadowclaw', 'shadowball', 'confuseray'], Dragón: ['dragonclaw', 'dragonpulse', 'dragondance'],
    Siniestro: ['crunch', 'darkpulse', 'nastyplot'], Acero: ['ironhead', 'flashcannon', 'irondefense'], Hada: ['playrough', 'moonblast', 'charm'],
  }
  function elegir(id, tipo, clase) {
    const T = AnimacionesPS.BattleMoveAnims
    if (id && T[id]?.anim) return id
    const l = RESPALDO[tipo] || RESPALDO.Normal
    return [l[clase === 'físico' ? 0 : clase === 'especial' ? 1 : 2], 'tackle'].find((x) => T[x]?.anim)
  }
  // Las animaciones (50 KB comprimidas) solo se descargan al entrar en un combate.
  let carga
  const listo = () => !!window.AnimacionesPS
  const cargar = () =>
    (carga ||= new Promise((ok) => {
      if (listo()) return ok()
      const s = document.createElement('script')
      s.src = 'combates-movimientos.js?v=1'
      s.onload = ok
      s.onerror = () => {
        carga = null
        ok()
      }
      document.head.append(s)
    }))
  // Pide las imágenes de un movimiento antes de que haga falta.
  const pedidas = new Set()
  function precargar(ids) {
    if (!listo()) return
    for (const id of ids) {
      const A = AnimacionesPS.BattleMoveAnims[id]
      if (!A || pedidas.has(id)) continue
      pedidas.add(id)
      for (const [, n] of A.anim.toString().matchAll(/showEffect\(["'`](\w+)["'`]/g)) {
        const e = AnimacionesPS.BattleEffects[n]
        if (e?.url && !pedidas.has(e.url)) {
          pedidas.add(e.url)
          new Image().src = ruta(e.url)
        }
      }
    }
  }
  return { crear, elegir, cargar, listo, precargar }
})()
