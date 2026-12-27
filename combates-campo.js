// El campo de Combates: estadio renderizado, suelo con perspectiva y Pokémon apoyados en él.
// El estadio es un modelo propio (scripts/estadio/estadio.py). La cámara de aquí es la misma con la que se renderizó:
// así un punto del suelo del mundo cae en el píxel correcto de la imagen, sea cual sea la pantalla.
const CampoArena = (() => {
  const CAM = { y: -17, z: 4.3, cabeceo: (7 * Math.PI) / 180, f: 1.374 }
  const RATIO = 16 / 9
  const ANCLA = 0.7 // en pantallas muy anchas se recorta más por arriba que por abajo
  const cos = Math.cos(CAM.cabeceo),
    sen = Math.sin(CAM.cabeceo)
  const lim = (v, a, b) => Math.max(a, Math.min(b, v))

  // Escenarios: luz con la que se tiñe a los Pokémon y sombra que proyecta cada uno (inclinación, largo, fuerza).
  const ESCENAS = {
    arena: { nombre: 'Arena Champions', tinte: 'brightness(.97) saturate(1.02) hue-rotate(-2deg)', luz: '150,205,255', sombra: [-16, 0.34, 0.5] },
    final: { nombre: 'Gran final', tinte: 'brightness(.98) sepia(.14) saturate(1.1)', luz: '255,214,140', sombra: [16, 0.32, 0.5] },
    carmesi: { nombre: 'Estadio carmesí', tinte: 'brightness(.95) sepia(.1) saturate(1.12) hue-rotate(-8deg)', luz: '255,150,165', sombra: [-14, 0.34, 0.52] },
    atardecer: { nombre: 'Coliseo al atardecer', tinte: 'brightness(.95) sepia(.2) saturate(1.12)', luz: '255,186,120', sombra: [38, 0.46, 0.46] },
    pradera: { nombre: 'Campo abierto', tinte: 'brightness(1.02) saturate(1.04)', luz: '255,250,225', sombra: [30, 0.3, 0.42] },
    glaciar: { nombre: 'Pabellón glaciar', tinte: 'brightness(1) saturate(.94) hue-rotate(-4deg)', luz: '205,242,255', sombra: [-16, 0.3, 0.4] },
    playa: { nombre: 'Playa', tinte: 'brightness(1.03) saturate(1.05)', luz: '255,246,214', sombra: [28, 0.32, 0.42] },
    cueva: { nombre: 'Gruta de cristal', tinte: 'brightness(.93) saturate(.96) hue-rotate(4deg)', luz: '150,196,255', sombra: [-14, 0.3, 0.5] },
    agua: { nombre: 'Lago subterráneo', tinte: 'brightness(.95) saturate(1.02) hue-rotate(4deg)', luz: '140,226,255', sombra: [-14, 0.28, 0.46] },
  }
  // El clima también cambia la luz.
  const TINTE_CLIMA = { sol: 'brightness(1.07) sepia(.08)', lluvia: 'brightness(.88) saturate(.9)', arena: 'brightness(.97) sepia(.24)', nieve: 'brightness(1.03) saturate(.86)', turbulencia: 'brightness(.93)' }

  // Flotan los que vuelan sin apoyarse o levitan. El resto toca el suelo aunque sea de tipo Volador.
  const FLOTAN = new Set(
    ('Beedrill Beedrill-Mega Pidgeot-Mega Gengar-Mega Clefable-Mega Porygon-Z Aerodactyl Aerodactyl-Mega Gliscor Skarmory Skarmory-Mega Pelipper Flygon Altaria Altaria-Mega Banette-Mega Chimecho Chimecho-Mega ' +
      'Glalie Glalie-Mega Froslass Froslass-Mega Salamence-Mega Metagross-Mega Latias Latias-Mega Latios Latios-Mega Staraptor-Mega Spiritomb Rotom Rotom-Heat Rotom-Wash Rotom-Frost Rotom-Fan Rotom-Mow ' +
      'Musharna Reuniclus Vanilluxe Emolga Eelektross Eelektross-Mega Chandelure Chandelure-Mega Cryogonal Hydreigon Volcarona Vivillon Floette-Eternal Floette-Mega Klefki Noivern Dragalge Dragalge-Mega ' +
      'Mimikyu-Busted Polteageist Dragapult Regieleki Regidrago Castform Castform-Sunny Castform-Rainy Castform-Snowy Glimmora Glimmora-Mega Tatsugiri-Curly-Mega Tatsugiri-Droopy-Mega Tatsugiri-Stretchy-Mega ' +
      'Flapple Alcremie-None Dragonite-Mega Drampa-Mega Pinsir-Mega Starmie Starmie-Mega Charizard-Mega-Y Delphox-Mega Greninja-Mega Malamar-Mega Talonflame Forretress-None Sinistcha-None').split(' '),
  )

  // Medidas de la escena en píxeles y función que lleva un punto del suelo (X lateral, Y fondo, Z altura) a la pantalla.
  function camara(W, H) {
    const alto = Math.max(H, W / RATIO),
      ancho = alto * RATIO
    const x0 = (W - ancho) / 2,
      y0 = (H - alto) * ANCLA
    const mira = (X, Y, Z = 0) => {
      const dy = Y - CAM.y,
        dz = Z - CAM.z
      const fondo = dy * cos - dz * sen,
        sube = dy * sen + dz * cos
      return { x: x0 + ancho / 2 + (CAM.f * X * alto) / fondo, y: y0 + alto * (0.5 - (CAM.f * sube) / fondo), k: (CAM.f * alto) / fondo }
    }
    return { W, H, alto, ancho, x0, y0, mira }
  }
  // Dónde se apoya cada puesto. Los de una misma fila comparten suelo, con una pequeña diferencia de fondo.
  // x es la fracción de pantalla; con la profundidad se calcula el punto del mundo que cae ahí.
  function puestos(W, H) {
    const c = camara(W, H),
      r = W / H
    const t = lim((r - 1.15) / 0.55, 0, 1), // 0 en móvil vertical, 1 en campos anchos
      m = (a, b) => a + (b - a) * t
    const filas = { p0: [m(0.165, 0.19), -5.9], p1: [m(0.425, 0.4), -5.3], r0: [m(0.625, 0.615), m(5.6, 2.6)], r1: [m(0.868, 0.81), m(4.4, 1.6)] }
    const base = Math.min(H * 0.98, W * m(0.84, 0.6))
    const lejos = c.mira(0, 1.95).k,
      cerca = c.mira(0, -5.6).k
    const out = {}
    // Tus barras de vida van abajo: los pies quedan siempre por encima, salvo en campos anchos, donde están a un lado.
    const suelo = r >= 1.45 ? H : H - (W >= 640 ? 112 : H < 250 ? 56 : 72)
    for (const [pos, [fx, Y]] of Object.entries(filas)) {
      const q = c.mira(0, Y)
      const mio = pos[0] === 'p'
      // La perspectiva real dejaría a los del fondo demasiado pequeños en un móvil: se suaviza.
      const prof = Math.pow(q.k / cerca, 0.62)
      out[pos] = {
        x: W * fx, y: mio ? Math.min(q.y, suelo) : q.y, talla: base * m(0.335, 0.36) * prof,
        maxAncho: W * m(mio ? 0.32 : 0.25, mio ? 0.27 : 0.215), maxAlto: mio ? H * m(0.47, 0.6) : q.y - H * m(0.17, 0.06),
        plano: 0.2 + 0.05 * (q.k / cerca), mio,
      }
    }
    out.cam = c
    out.lejos = lejos
    return out
  }

  // ---- Tamaño ----
  // La altura real manda, pero suavizada: un Pokémon de 30 cm se ve y uno de 9 m cabe.
  const factor = (altura) => lim(Math.pow((altura || 1.4) / 1.5, 0.34), 0.62, 1.3)
  const claveDe = (src) => {
    let m
    if ((m = src.match(/\/sprites\/ani\/([^/]+)\.gif/))) return 'f' + m[1]
    if ((m = src.match(/\/ani-back\/([^/]+)\.gif/))) return 'b' + m[1]
    if ((m = src.match(/\/home\/(\d+)\.png/))) return 'h' + m[1]
    if ((m = src.match(/\/pokemon\/back\/(\d+)\.png/))) return 'p' + m[1]
    if ((m = src.match(/\/gen5-back\/([^/]+)\.png/))) return 'k' + m[1]
    return ''
  }
  // Contorno de las imágenes que no están en la tabla, medido una vez en el navegador.
  const vivas = new Map()
  function medir(src) {
    const M = window.MEDIDAS || {}
    if (M[claveDe(src)] || vivas.has(src)) return Promise.resolve()
    return new Promise((ok) => {
      const im = new Image()
      im.crossOrigin = 'anonymous' // sin permiso del servidor no se pueden leer los píxeles
      im.onload = () => {
        const m = contorno(im)
        if (m) vivas.set(src, m)
        ok()
      }
      im.onerror = () => ok()
      im.src = src
    })
  }
  function contorno(im) {
    const W = im.naturalWidth,
      H = im.naturalHeight
    const c = document.createElement('canvas'),
      g = c.getContext('2d', { willReadFrequently: true })
    c.width = W
    c.height = H
    try {
      g.drawImage(im, 0, 0)
      const d = g.getImageData(0, 0, W, H).data
      let l = W,
        t = H,
        r = 0,
        b = 0
      for (let y = 0, i = 3; y < H; y++)
        for (let x = 0; x < W; x++, i += 4)
          if (d[i] > 60) {
            if (x < l) l = x
            if (x >= r) r = x + 1
            if (y < t) t = y
            if (y >= b) b = y + 1
          }
      return r > l && b > t ? [W, H, l, t, r, b] : null
    } catch {
      return null
    }
  }
  // Las copias de PokeAPI son los mismos GIF: se reutiliza la medida de Showdown del mismo Pokémon.
  const medidas = (img) => {
    const M = window.MEDIDAS || {}
    const src = img.currentSrc || img.src
    const m = M[claveDe(src)] || vivas.get(src) || M[img.dataset.m]
    const w = img.naturalWidth || m?.[0] || 96,
      h = img.naturalHeight || m?.[1] || 96
    if (!m) return [w, h, 0, 0, w, h]
    // Si el archivo tiene ahora otro tamaño, se conserva la proporción del contorno.
    if (Math.abs(w - m[0]) < 2 && Math.abs(h - m[1]) < 2) return m
    const kx = w / m[0],
      ky = h / m[1]
    return [w, h, m[2] * kx, m[3] * ky, m[4] * kx, m[5] * ky]
  }
  // Los tuyos están delante: uno alto puede tapar al rival que tiene detrás. Si lo pisa, se encoge lo justo para
  // que del rival se vea al menos la parte de arriba (sin bajar del 60 % de su tamaño).
  function despejar(esc, P) {
    const en = (pos) => esc.querySelector(`.ar-puesto[data-pos="${pos}"]`)
    for (const pos of ['p0', 'p1']) {
      const el = en(pos)
      if (!el?._caja) continue
      let tope = Infinity
      for (const r of [en('r0'), en('r1')]) {
        const a = el._caja,
          b = r?._caja
        if (!b) continue
        const ancho = Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2)
        if (ancho < Math.min(b.w * 0.16, 14)) continue
        const pisa = b.y - b.flota - (a.y - a.flota - a.h) // cuánto sube el tuyo por encima de los pies del rival
        if (pisa > b.h * 0.3) tope = Math.min(tope, a.h - (pisa - b.h * 0.3))
      }
      if (tope < Infinity) {
        el._tope = { de: el.dataset.imagen + P.cam.W + 'x' + P.cam.H, alto: Math.max(tope, el._caja.h * 0.6) }
        colocar(el, P)
      }
    }
  }
  // Coloca un puesto: los pies del dibujo (no el borde de la imagen) caen en el punto del suelo.
  function colocar(el, P) {
    const p = P[el.dataset.pos]
    if (!p) return
    const img = el.querySelector('.ar-cuerpo img')
    el.style.left = p.x + 'px'
    el.style.top = p.y + 'px'
    const [W, H, l, t, r, b] = img ? medidas(img) : [96, 96, 0, 0, 96, 96]
    const w = r - l,
      h = b - t,
      forma = lim(w / h, 0.45, 2.2)
    // Área parecida para todos a igual altura; ni más ancho ni más alto que su sitio, ni ampliado hasta verse borroso.
    const talla = p.talla * factor(+el.dataset.altura)
    const tope = el._tope?.de === el.dataset.imagen + P.cam.W + 'x' + P.cam.H ? el._tope.alto : Infinity
    const flota = FLOTAN.has(el.dataset.imagen) ? p.talla * (h * ((talla * Math.sqrt(forma)) / w) < p.maxAlto * 0.8 ? 0.16 : 0.08) : 0
    const escala = (W, w, h, flota) => {
      const k = Math.min((talla * Math.sqrt(lim(w / h, 0.45, 2.2))) / w, (p.maxAncho * (w / h > 2.6 ? 1.1 : 1)) / w, (p.maxAlto - flota) / h)
      return W > 400 ? k : Math.min(k, p.mio ? 2.1 : 1.8)
    }
    let k = escala(W, w, h, flota)
    // Una mega puede ser algo mayor que su forma normal, pero no el doble de vistosa: como mucho, 1,3 veces.
    const normal = /-Mega/.test(el.dataset.imagen) && (window.MEDIDAS || {})[(p.mio ? 'b' : 'f') + window.IMG?.p[el.dataset.imagen.split('-Mega')[0]]?.[0]]
    if (normal) {
      const w0 = normal[4] - normal[2],
        h0 = normal[5] - normal[3]
      k = Math.min(k, (1.3 * escala(normal[0], w0, h0, 0) * Math.sqrt(w0 * h0)) / Math.sqrt(w * h))
    }
    k = Math.min(k, tope / h)
    const cw = w * k,
      ch = h * k
    // Que no se salga por los lados.
    // Los muy anchos se apartan un poco hacia fuera, para no tapar a su compañero.
    const aparta = Math.max(0, cw - p.maxAncho * 0.8) * 0.3 * (el.dataset.pos[1] === '0' ? -1 : 1)
    const x = lim(p.x + aparta, cw / 2 + 3, P.cam.W - cw / 2 - 3)
    el.style.left = x + 'px'
    const caja = el.querySelector('.ar-cuerpo')
    Object.assign(caja.style, { width: cw + 'px', height: ch + 'px', left: -cw / 2 + 'px', top: -ch - flota + 'px' })
    if (img) Object.assign(img.style, { width: W * k + 'px', height: H * k + 'px', left: -l * k + 'px', top: -t * k + 'px' })
    el._caja = { w: cw, h: ch, flota, x, y: p.y, cx: x, cy: p.y - flota - ch / 2 }
    el.style.setProperty('--alto', Math.round(ch + flota) + 'px')
    // Sombras: contacto bajo los pies y silueta tumbada en el suelo según la luz.
    const pie = Math.min(cw * (flota ? 0.62 : 0.86), p.talla * 1.25)
    const c = el.querySelector('.ar-contacto')
    if (c) Object.assign(c.style, { width: pie + 'px', height: pie * p.plano + 'px', left: -pie / 2 + 'px', top: (-pie * p.plano) / 2 + 'px', opacity: flota ? 0.92 : 1 })
    el.classList.toggle('ar-flota', !!flota)
    el.style.setProperty('--vaiven', (flota * 0.3).toFixed(1) + 'px')
    const s = el.querySelector('.ar-silueta')
    if (s) {
      Object.assign(s.style, { width: cw + 'px', height: ch + 'px', left: -cw / 2 + 'px', top: -ch + 'px' })
      if (img?.complete && img.naturalWidth) silueta(s, img, [l, t, w, h])
    }
  }
  // Silueta en un lienzo diminuto: al ampliarla queda difuminada sin gastar en filtros. No se anima.
  function silueta(lienzo, img, [l, t, w, h]) {
    const de = img.currentSrc || img.src
    if (lienzo._de === de) return
    lienzo._de = de
    const n = 30
    lienzo.width = Math.max(8, Math.round((n * w) / Math.max(w, h)))
    lienzo.height = Math.max(8, Math.round((n * h) / Math.max(w, h)))
    const g = lienzo.getContext('2d')
    try {
      g.drawImage(img, l, t, w, h, 1, 1, lienzo.width - 2, lienzo.height - 1)
      g.globalCompositeOperation = 'source-in'
      g.fillStyle = '#000'
      g.fillRect(0, 0, lienzo.width, lienzo.height)
    } catch {}
  }
  // Dibujo de una placa: se quita el margen transparente, llena el hueco todo lo que cabe y queda centrado.
  function encuadrar(img) {
    const caja = img?.closest('.ar-placa-foto')
    if (!caja?.clientWidth || !img.naturalWidth) return
    const [W, H, l, t, r, b] = medidas(img),
      w = r - l,
      h = b - t,
      k = Math.min(caja.clientWidth / w, caja.clientHeight / h)
    Object.assign(img.style, { width: W * k + 'px', height: H * k + 'px', left: (caja.clientWidth - w * k) / 2 - l * k + 'px', top: (caja.clientHeight - h * k) / 2 - t * k + 'px' })
  }
  function recolocar(esc) {
    if (!esc?.isConnected || !esc.clientWidth) return
    for (const img of esc.querySelectorAll('.ar-placa-foto img')) encuadrar(img)
    const P = puestos(esc.clientWidth, esc.clientHeight)
    esc._P = P
    for (const el of esc.querySelectorAll('.ar-puesto')) (el._tope = null), colocar(el, P)
    despejar(esc, P)
    for (const el of esc.querySelectorAll('.ar-vacio-p')) {
      const p = P[el.dataset.pos]
      const a = p.talla * 0.8
      Object.assign(el.style, { left: p.x - a / 2 + 'px', top: p.y - (a * p.plano) / 2 + 'px', width: a + 'px', height: a * p.plano + 'px' })
    }
  }
  const fondo = (nombre) => {
    const n = ESCENAS[nombre] ? nombre : 'arena'
    return `<picture class="ar-fondo"><source media="(max-width: 760px)" srcset="combates-fondos/${n}-m.webp"><img src="combates-fondos/${n}.webp" alt="" decoding="async" draggable="false"></picture>`
  }
  // Luz del escenario y del clima sobre los Pokémon. Se cambia con dos variables: no toca las imágenes.
  function iluminar(esc, nombre, clima) {
    const e = ESCENAS[nombre] || ESCENAS.arena
    esc.style.setProperty('--tinte', e.tinte + (clima ? ' ' + (TINTE_CLIMA[clima] || '') : ''))
    esc.style.setProperty('--luz', e.luz)
    const nublado = clima && clima !== 'sol'
    esc.style.setProperty('--sombra-x', e.sombra[0] + 'deg')
    esc.style.setProperty('--sombra-y', e.sombra[1])
    esc.style.setProperty('--sombra-o', e.sombra[2] * (nublado ? 0.55 : 1))
  }
  return { ESCENAS, medidas, camara, puestos, colocar, despejar, encuadrar, recolocar, fondo, iluminar, factor, medir, FLOTAN }
})()
