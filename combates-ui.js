// Interfaz visual de Combates. Solo pinta HTML a partir del estado que entrega combates.js
// y añade interacción local (elegir ataque y objetivo, cajones, ajustes y animaciones).
// Las acciones que hablan con el servidor siguen pasando por los botones data-accion.
const VistaArena = (() => {
  const e = (x) =>
    String(x ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    )
  const boton = (accion, texto, valor = '', extra = '') =>
    `<button type="button" data-accion="${accion}" data-valor="${e(valor)}" ${extra}>${e(texto)}</button>`
  // Igual que boton, pero con contenido HTML ya preparado (iconos).
  const botonH = (accion, html, valor = '', extra = '') =>
    `<button type="button" data-accion="${accion}" data-valor="${e(valor)}" ${extra}>${html}</button>`
  // Botón que solo cambia la vista en el navegador.
  const local = (ar, html, extra = '') => `<button type="button" data-ar="${ar}" ${extra}>${html}</button>`
  const go = (a, n, v = '') => boton(a, n, v, 'class="go"')
  const opciones = (lista, valor) =>
    lista
      .map((x) => {
        const [v, n] = Array.isArray(x) ? x : [x, x]
        return `<option value="${e(v)}" ${String(v) === String(valor ?? '') ? 'selected' : ''}>${e(n)}</option>`
      })
      .join('')
  const select = (k, n, lista, v, extra = '') =>
    `<label class="ar-campo-f">${n}<select name="${k}" ${extra}>${opciones(lista, v)}</select></label>`
  const campo = (k, n, v = '', attr = '') =>
    `<label class="ar-campo-f">${n}<input name="${k}" value="${e(v)}" ${attr}></label>`
  const caja = (h, clase = '') => `<div class="box ${clase}">${h}</div>`
  const fila = (h) => '<div class="ar-fila">' + h + '</div>'
  const grupo = (h) => '<div class="ar-rejilla">' + h + '</div>'
  const info = (titulo, h, abierto = false, clase = '') =>
    `<details class="ar-det ${clase}" ${abierto ? 'open' : ''}><summary>${e(titulo)}</summary><div class="ar-lista">${h}</div></details>`
  const persona = (u) => u.avatar + ' ' + u.nombre + (u.conectado ? ' · en línea' : ' · sin conexión')
  const oculto = (t) => `<span class="ar-sr">${e(t)}</span>`
  const ligas = [
    ['aleatorio', 'Aleatorios'],
    ['personalizado', 'Mis equipos'],
  ]
  const nombreLiga = (l) => Object.fromEntries(ligas)[l] || l
  const nombreModo = (m) =>
    ({ clasificatorio: 'Clasificatorio', amistoso: 'Aleatorio', privado: 'Sala privada', ia: 'Contra la IA' })[
      m
    ] || m
  const menu = [
    ['jugar', 'Jugar', 'espadas'],
    ['equipos', 'Equipos', 'equipos'],
    ['clasificacion', 'Top 100', 'trofeo'],
    ['social', 'Amigos', 'amigos'],
    ['perfil', 'Perfil', 'perfil'],
    ['ver', 'Espectador', 'ojo'],
  ]
  const claves = ['PS', 'Ataque', 'Defensa', 'At. esp.', 'Def. esp.', 'Velocidad']
  const cortas = { 1: 'Atq', 2: 'Def', 3: 'AtE', 4: 'DfE', 5: 'Vel', puntería: 'Prec', evasión: 'Eva' }

  // ---------- Preferencias guardadas en este navegador ----------
  const AJ = 'ec-combates-ajustes'
  const menosMovimiento = matchMedia('(prefers-reduced-motion: reduce)')
  const pref = (() => {
    let p = {}
    try {
      p = JSON.parse(localStorage.getItem(AJ)) || {}
    } catch {}
    return {
      anim: ['normal', 'rapida', 'no'].includes(p.anim) ? p.anim : menosMovimiento.matches ? 'no' : 'normal',
      sonido: !!p.sonido,
      escenario: p.escenario || 'auto',
    }
  })()
  const guardarPref = () => {
    try {
      localStorage.setItem(AJ, JSON.stringify(pref))
    } catch {}
  }

  // ---------- Tipos, colores e iconos ----------
  // Colores de los 18 tipos, los mismos que usa el resto de la página.
  const TIPOS = {
    Normal: ['#8a8a74', 'normal'],
    Fuego: ['#d9541e', 'fuego'],
    Agua: ['#3a6fd8', 'agua'],
    Eléctrico: ['#f5c518', 'electricidad'],
    Planta: ['#3f8f2f', 'planta'],
    Hielo: ['#7fd3d6', 'hielo'],
    Lucha: ['#b02a22', 'lucha'],
    Veneno: ['#94369a', 'veneno'],
    Tierra: ['#b08a35', 'tierra'],
    Volador: ['#7d74d6', 'viento'],
    Psíquico: ['#d93a70', 'psiquico'],
    Bicho: ['#7f8f14', 'bicho'],
    Roca: ['#8f7c2c', 'roca'],
    Fantasma: ['#5c4683', 'fantasma'],
    Dragón: ['#5526d9', 'dragon'],
    Siniestro: ['#54433a', 'siniestro'],
    Acero: ['#777793', 'acero'],
    Hada: ['#e79ab0', 'hada'],
  }
  const tipoDe = (t) => {
    const [c, fx] = TIPOS[[].concat(t)[0]] || ['#a493d6', 'normal']
    return { c, fx }
  }
  const ICONO = {
    físico: '<path d="m12 2.5 2.4 6.1 6.6.4-5.1 4.2 1.7 6.4L12 16l-5.6 3.6 1.7-6.4L3 9l6.6-.4z"/>',
    especial: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.6"/><circle cx="12" cy="12" r="10" opacity=".55"/>',
    estado: '<circle cx="12" cy="12" r="9"/><path d="M12 3a4.5 4.5 0 0 1 0 9 4.5 4.5 0 0 0 0 9"/>',
    espadas: '<path d="M4 4l9.5 9.5M4 4v4l8 8M4 4h4l8 8M20 4l-9.5 9.5M20 4v4l-3 3M20 4h-4l-3 3M13.5 16.5l4 4M10.5 16.5l-4 4M15 15l3-3M9 15l-3-3"/>',
    equipos: '<circle cx="7" cy="7" r="3.2"/><circle cx="17" cy="7" r="3.2"/><circle cx="7" cy="17" r="3.2"/><circle cx="17" cy="17" r="3.2"/>',
    trofeo: '<path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>',
    amigos: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.8"/><path d="M16.5 14a5 5 0 0 1 5.5 5"/>',
    perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    ojo: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    robot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 3v5M9 13h.01M15 13h.01M9 16.5h6"/>',
    reloj: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
    cambio: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>',
    forma: '<path d="M12 2.5l2.5 6.5 6.8.4-5.2 4.4 1.7 6.7L12 16.8l-5.8 3.7 1.7-6.7-5.2-4.4 6.8-.4z"/><path d="M12 8v5"/>',
    hoja: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>',
    bandera: '<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',
    ajustes: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    escudo: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6z"/>',
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    atras: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>',
    pausa: '<path d="M8 5v14M16 5v14"/>',
    sonido: '<path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    puerta: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
    llave: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/>',
    lupa: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    medalla: '<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 3 12 9l3.5-6M12 12v5"/>',
    historial: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1M3.5 4v4.5H8M12 8v4.5l3 2"/>',
  }
  const ico = (k, cls = '') =>
    `<svg class="ar-ico ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONO[k] || ''}</svg>`
  // Uno o dos tipos. «corto» deja solo un punto de color con el nombre para lectores de pantalla.
  const insigniaTipo = (t, corto = false) =>
    []
      .concat(t || [])
      .map((x) =>
        corto
          ? `<span class="ar-tipo ar-tipo-c" style="--t:${tipoDe(x).c}" title="${e(x)}"><span class="ar-sr">${e(x)}</span></span>`
          : `<span class="ar-tipo" style="--t:${tipoDe(x).c}">${e(x)}</span>`,
      )
      .join('')

  // ---------- Pequeñas utilidades ----------
  let uid = 0
  const nuevoId = () => 'ar' + (++uid).toString(36)
  const r1 = (v) => Math.round(v * 10) / 10
  const semilla = (t) => {
    let h = 2166136261
    for (const ch of String(t)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
    return h >>> 0
  }
  const azar = (s) => () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  let ultimo = null // último estado pintado (lo entrega combates.js)

  // ---------- Imágenes de los Pokémon ----------
  // Reutiliza la lista de imágenes de la página (juego/imagenes.js) y el mismo orden de respaldo que app.js:
  // GIF animado de Showdown, GIF de PokeAPI, imagen HOME de PokeAPI y sprite fijo. Si no hay, un marcador con la inicial.
  const IMG = window.IMG || { p: {} },
    SD = 'https://play.pokemonshowdown.com/sprites/',
    PA = ['https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/', 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/']
  // Nombre de archivo de Showdown para formas que no están en la lista (por ejemplo, Aegislash-Blade → aegislash-blade).
  const archivoSD = (id) => {
    const [base, ...resto] = String(id).toLowerCase().replace(/[^a-z0-9-]/g, '').split('-')
    return resto.length ? base + '-' + resto.join('') : base
  }
  function fotos(x, espalda = false) {
    const l = fotosDe(x, espalda)
    // Una forma sin foto propia usa la de su especie como último recurso.
    const forma = typeof x === 'object' && x.especieId && !IMG.p[x.especieId] && IMG.p[ultimo?.cat?.criaturas?.[x.nombre]?.id]
    return forma ? [...l, ...fotosDe(x.nombre, espalda)] : l
  }
  function fotosDe(x, espalda) {
    const nombre = typeof x === 'string' ? x : x.nombre
    const id = (typeof x === 'object' && x.especieId) || ultimo?.cat?.criaturas?.[nombre]?.id || nombre
    const dato = IMG.p[id] || (typeof x === 'object' && x.especieId ? [archivoSD(x.especieId), 0] : null)
    if (!dato) return []
    const [a, n, fija] = dato
    if (espalda)
      // Como en los juegos y en Showdown: tus Pokémon se ven de espaldas.
      return [
        ...(fija ? [] : [SD + 'ani-back/' + a + '.gif', ...(n ? [`${PA[0]}pokemon/other/showdown/back/${n}.gif`] : [])]),
        SD + 'gen5-back/' + a + '.png',
        ...(n ? [`${PA[0]}pokemon/back/${n}.png`, ...PA.map(b => `${b}pokemon/other/home/${n}.png`)] : []),
        SD + 'gen5/' + a + '.png',
      ]
    const home = n ? PA.map((b) => `${b}pokemon/other/home/${n}.png`) : []
    return [
      ...(fija ? [] : [SD + 'ani/' + a + '.gif', ...(n ? [`${PA[0]}pokemon/other/showdown/${n}.gif`] : [])]),
      ...home,
      SD + 'gen5/' + a + '.png',
    ]
  }
  const marcador = (x) =>
    `<span class="ar-hueco-img" style="--t:${tipoDe(x.tipos).c}" aria-hidden="true">${e((x.nombre || '?')[0])}</span>`
  // vista: 'frente' (rival, mira a la izquierda) o 'espalda' (tus Pokémon, se refleja para mirar al rival).
  function criatura(x, vista = 'frente', clase = '') {
    const l = fotos(x, vista === 'espalda')
    if (!l.length) return `<span class="ar-pk ${clase}">${marcador(x)}</span>`
    return `<span class="ar-pk ${vista === 'espalda' ? 'ar-pk-back' : ''} ${clase}"><img src="${e(l[0])}" data-r="${e(l.slice(1).join('|'))}" alt="" loading="lazy" decoding="async" draggable="false"></span>`
  }
  // Si una imagen falla se prueba la siguiente de la lista; si fallan todas, queda un marcador (sin buscar en otras webs).
  document.addEventListener(
    'error',
    (ev) => {
      const i = ev.target
      if (i.tagName !== 'IMG' || !i.closest?.('#arena .ar-pk')) return
      const [sig, ...resto] = (i.dataset.r || '').split('|').filter(Boolean)
      if (sig) {
        i.dataset.r = resto.join('|')
        i.src = sig
      } else i.closest('.ar-pk').innerHTML = `<span class="ar-hueco-img" aria-hidden="true">?</span>`
    },
    true,
  )

  // ---------- Escenarios originales ----------
  // Escenarios de retransmisión: luz de estadio, profundidad de campo, suelo brillante y viñeta.
  const ESCENAS = [
    ['arena', 'Arena Champions'],
    ['final', 'Gran final'],
    ['carmesi', 'Estadio carmesí'],
    ['atardecer', 'Coliseo al atardecer'],
    ['pradera', 'Campo abierto'],
    ['glaciar', 'Pabellón glaciar'],
  ]
  // Paletas: cielo/pared, público, luz principal, acento LED, suelo (dos tonos), líneas.
  const PRO = {
    arena: { cielo: ['#02030d', '#0a1236', '#18245e'], gente: ['#141b3d', '#1c2550', '#222d62', '#101633'], luz: '#bfe3ff', led: ['#2b7bff', '#35e0ff'], suelo: ['#0f1b3f', '#050913'], linea: '#7cc4ff', techo: 1 },
    final: { cielo: ['#060404', '#1d1405', '#3a2708'], gente: ['#241a0c', '#2e2210', '#3a2b13', '#1a1208'], luz: '#fff1c9', led: ['#ffb020', '#ffe27a'], suelo: ['#2a1d08', '#0b0703'], linea: '#ffd77a', techo: 1 },
    carmesi: { cielo: ['#08020a', '#2a0614', '#4d0b22'], gente: ['#2a0a16', '#36101e', '#421526', '#1e0610'], luz: '#ffd6de', led: ['#ff2e63', '#ff8fab'], suelo: ['#2b0813', '#0a0205'], linea: '#ff8fab', techo: 1 },
    atardecer: { cielo: ['#1c1240', '#a2405a', '#ff9e5e'], gente: ['#2a1730', '#35203a', '#402645', '#20122a'], luz: '#ffe0b8', led: ['#ff7b39', '#ffd29a'], suelo: ['#5a3a2c', '#1f120d'], linea: '#ffe2c4', techo: 0 },
    pradera: { cielo: ['#2a6fd6', '#7fb8f0', '#d9efff'], gente: [], luz: '#fffbe6', led: ['#4bd17a', '#c9ff8a'], suelo: ['#3f8f3a', '#17421a'], linea: '#f4ffe8', techo: 0, campo: 1 },
    glaciar: { cielo: ['#061420', '#0f3550', '#2a6f8f'], gente: ['#0f2a3a', '#153646', '#1b4254', '#0b2130'], luz: '#e6fbff', led: ['#5ee7ff', '#d6fbff'], suelo: ['#1d4a5e', '#061722'], linea: '#bdf3ff', techo: 1 },
  }
  function pro(nombre, r) {
    const P = PRO[nombre]
    const [a, b, c, d, f, v, h] = [nuevoId(), nuevoId(), nuevoId(), nuevoId(), nuevoId(), nuevoId(), nuevoId()]
    let out = `<defs>${grad(a, P.cielo.map((col, i) => [i / (P.cielo.length - 1), col]))}${grad(b, [
      [0, P.suelo[0]],
      [1, P.suelo[1]],
    ])}${grad(c, [
      [0, P.luz, 0.42],
      [1, P.luz, 0],
    ])}${grad(d, [
      [0, P.led[0]],
      [0.5, P.led[1]],
      [1, P.led[0]],
    ], false)}
    <filter id="${f}" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="2.4"/></filter>
    <radialGradient id="${v}" cx="50%" cy="55%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".72"/></radialGradient>
    <radialGradient id="${h}" cx="50%" cy="70%" r="45%"><stop offset="0" stop-color="${P.luz}" stop-opacity=".3"/><stop offset="1" stop-color="${P.luz}" stop-opacity="0"/></radialGradient></defs>
    <rect width="1600" height="900" fill="url(#${a})"/>`
    if (P.campo) {
      // Exterior: nubes suaves, colinas por capas con bruma y árboles lejanos.
      const colinas = (y, amp, n, col, op = 1) => {
        let dd = `M0 ${y}`
        for (let i = 0; i < n; i++) {
          const x0 = (1600 / n) * i,
            x1 = (1600 / n) * (i + 1)
          dd += ` Q${r1((x0 + x1) / 2)} ${r1(y - amp * (0.5 + r() * 0.5))} ${r1(x1)} ${r1(y - amp * 0.1 * r())}`
        }
        return `<path d="${dd} L1600 900 L0 900Z" fill="${col}" opacity="${op}"/>`
      }
      const nubes = Array.from({ length: 7 }, () => {
        const x = r() * 1600,
          y = 50 + r() * 170,
          w = 120 + r() * 160
        return `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(w)}" ry="${r1(w * 0.22)}"/><ellipse cx="${r1(x + w * 0.3)}" cy="${r1(y - w * 0.12)}" rx="${r1(w * 0.5)}" ry="${r1(w * 0.2)}"/>`
      }).join('')
      out +=
        `<filter id="${f}n" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="14"/></filter><g fill="#fff" opacity=".8" filter="url(#${f}n)">${nubes}</g>` +
        colinas(H - 30, 170, 4, '#9cc1de', 0.6) +
        colinas(H - 8, 110, 6, '#6c9a78', 0.9) +
        colinas(H + 4, 60, 9, '#467d47') +
        `<rect y="${H - 60}" width="1600" height="80" fill="#ffffff" opacity=".12" filter="url(#${f})"/>`
    } else {
      // Gradas: público en silueta, desenfocado como en una retransmisión, con flashes de cámaras.
      if (P.techo)
        out += `<path d="M0 0 H1600 V120 Q800 60 0 120Z" fill="#000" opacity=".55"/>${[1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${i * 200 - 40}" y="58" width="80" height="10" rx="5" fill="${P.luz}" opacity=".85"/><ellipse cx="${i * 200}" cy="70" rx="70" ry="22" fill="${P.luz}" opacity=".12"/>`).join('')}`
      out +=
        `<g filter="url(#${f})" opacity=".9">${publico(r, 150, H - 60, 8, P.gente, 'ar-publico-pro')}</g>` +
        particulas(r, 18, 'ar-p-flash', '#ffffff', [0, 1600, 150, H - 70], [1.5, 3]) +
        // Pantallas LED: banda corrida y dos videomarcadores.
        `<rect y="${H - 58}" width="1600" height="42" fill="#000" opacity=".8"/><rect y="${H - 52}" width="1600" height="30" fill="url(#${d})" opacity=".85" class="ar-led"/>` +
        `<rect y="${H - 52}" width="1600" height="30" fill="none" stroke="#fff" stroke-opacity=".15"/>` +
        [330, 1270]
          .map((x) => `<g><rect x="${x - 120}" y="128" width="240" height="120" rx="6" fill="#000" stroke="${P.led[1]}" stroke-opacity=".5" stroke-width="3"/><rect x="${x - 110}" y="138" width="220" height="100" rx="3" fill="url(#${d})" opacity=".35"/><path d="M${x - 70} 214 l30 -36 25 22 30 -42 45 56" stroke="${P.led[1]}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/></g>`)
          .join('')
    }
    // Suelo de la pista: brillo, líneas de juego, zonas de entrenador y reflejo de los focos.
    out +=
      `<rect y="${H - 16}" width="1600" height="${916 - H}" fill="url(#${b})"/>` +
      suelo(nuevoId(), P.suelo[0], P.suelo[1], P.linea, P.campo ? 0.06 : 0.1, H - 16).replace(/<rect[^>]*\/>/, '') +
      `<rect y="${H - 16}" width="1600" height="${916 - H}" fill="url(#${h})"/>` +
      `<g fill="none" stroke="${P.linea}" stroke-opacity="${P.campo ? 0.55 : 0.5}" stroke-width="4"><path d="M330 ${H + 14} L1270 ${H + 14} L1560 880 L40 880Z"/><line x1="185" y1="647" x2="1415" y2="647"/><ellipse cx="800" cy="647" rx="230" ry="66"/><ellipse cx="800" cy="647" rx="40" ry="12" fill="${P.linea}" fill-opacity=".35"/></g>` +
      `<g opacity=".5"><path d="M1060 ${H + 30} L1240 ${H + 30} L1300 560 L1080 560Z" fill="${P.led[0]}" opacity=".18"/><path d="M180 760 L560 760 L520 880 L100 880Z" fill="${P.led[0]}" opacity=".18"/></g>` +
      (P.campo
        ? ''
        : `<g class="ar-haz">${[220, 800, 1380].map((x, i) => `<path d="M${x - 30} -20 L${x + 30} -20 L${x + (i - 1) * 220 + 240} 900 L${x + (i - 1) * 220 - 240} 900Z" fill="url(#${c})" opacity=".5"/>`).join('')}</g>`) +
      `<rect width="1600" height="900" fill="url(#${v})"/>`
    return out
  }
  const H = 430 // horizonte
  const grad = (id, paradas, vertical = true) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${paradas.map(([o, c, op = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${op}"/>`).join('')}</linearGradient>`
  function suelo(id, a, b, linea, op = 0.25, horizonte = H) {
    let l = ''
    for (let i = -9; i <= 9; i++)
      l += `<line x1="${800 + i * 46}" y1="${horizonte}" x2="${800 + i * 300}" y2="900" stroke="${linea}" stroke-opacity="${op}" stroke-width="2"/>`
    for (let k = 1; k <= 7; k++) {
      const y = horizonte + (900 - horizonte) * (k / 7) ** 1.8
      l += `<line x1="0" y1="${r1(y)}" x2="1600" y2="${r1(y)}" stroke="${linea}" stroke-opacity="${op * 0.8}" stroke-width="2"/>`
    }
    return `<defs>${grad(id, [
      [0, a],
      [1, b],
    ])}</defs><rect y="${horizonte}" width="1600" height="${900 - horizonte}" fill="url(#${id})"/>${l}`
  }
  const cielo = (id, paradas) => `<defs>${grad(id, paradas)}</defs><rect width="1600" height="900" fill="url(#${id})"/>`
  function montes(r, y, amp, color, n = 9, extra = '') {
    let d = `M0 ${y}`
    for (let i = 0; i <= n; i++) {
      const x = (1600 / n) * i
      d += ` L${r1(x - 1600 / n / 2)} ${r1(y - amp * (0.4 + r() * 0.6))} L${r1(x)} ${r1(y - amp * 0.15 * r())}`
    }
    return `<path d="${d} L1600 ${y} L1600 900 L0 900Z" fill="${color}" ${extra}/>`
  }
  function publico(r, y0, y1, filas, colores, clase = 'ar-publico') {
    let s = ''
    for (let f = 0; f < filas; f++) {
      const y = y0 + ((y1 - y0) * f) / filas,
        paso = 26 - f
      let g = ''
      for (let x = 8 + (f % 2) * 10; x < 1600; x += paso + r() * 10) {
        const c = colores[Math.floor(r() * colores.length)]
        g += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(6 + f * 0.5)}" fill="${c}"/><rect x="${r1(x - 7)}" y="${r1(y + 5)}" width="${14 + f}" height="12" rx="5" fill="${c}" opacity=".75"/>`
      }
      s += `<g class="${clase}" style="animation-delay:${-(f * 0.37).toFixed(2)}s">${g}</g>`
    }
    return s
  }
  function particulas(r, n, clase, color, area = [0, 1600, -60, 860], tam = [2, 6], forma = 'c') {
    let s = ''
    for (let i = 0; i < n; i++) {
      const x = area[0] + r() * (area[1] - area[0]),
        y = area[2] + r() * (area[3] - area[2]),
        t = tam[0] + r() * (tam[1] - tam[0])
      const st = `style="animation-duration:${(6 + r() * 8).toFixed(1)}s;animation-delay:${(-r() * 14).toFixed(1)}s"`
      const c = Array.isArray(color) ? color[Math.floor(r() * color.length)] : color
      s +=
        forma === 'c'
          ? `<circle class="ar-p ${clase}" ${st} cx="${r1(x)}" cy="${r1(y)}" r="${r1(t)}" fill="${c}"/>`
          : `<rect class="ar-p ${clase}" ${st} x="${r1(x)}" y="${r1(y)}" width="${r1(t * 1.6)}" height="${r1(t)}" rx="${r1(t / 3)}" fill="${c}"/>`
    }
    return s
  }
  const pino = (x, y, h, c, nieve) =>
    `<path d="M${x} ${y - h}L${x + h * 0.32} ${y - h * 0.35}L${x + h * 0.18} ${y - h * 0.35}L${x + h * 0.4} ${y}L${x - h * 0.4} ${y}L${x - h * 0.18} ${y - h * 0.35}L${x - h * 0.32} ${y - h * 0.35}Z" fill="${c}"/>${nieve ? `<path d="M${x} ${y - h}L${x + h * 0.14} ${y - h * 0.72}L${x - h * 0.14} ${y - h * 0.72}Z" fill="#fff"/>` : ''}`
  const copa = (x, y, h, c1, c2) =>
    `<g class="ar-mece" style="transform-origin:${x}px ${y}px;animation-delay:${-(x % 7) / 2}s"><rect x="${x - 7}" y="${y - h * 0.45}" width="14" height="${h * 0.45}" fill="#4a3524"/><circle cx="${x}" cy="${y - h * 0.62}" r="${h * 0.3}" fill="${c1}"/><circle cx="${x - h * 0.2}" cy="${y - h * 0.5}" r="${h * 0.22}" fill="${c2}"/><circle cx="${x + h * 0.22}" cy="${y - h * 0.52}" r="${h * 0.2}" fill="${c2}"/></g>`
  const torre = (x, h, c = '#2a2150') =>
    `<rect x="${x - 6}" y="${H - h}" width="12" height="${h}" fill="${c}"/><rect x="${x - 46}" y="${H - h - 40}" width="92" height="44" rx="6" fill="${c}"/>${[0, 1, 2, 3]
      .map((i) => `<circle cx="${x - 33 + i * 22}" cy="${H - h - 18}" r="8" fill="#fffbe0"/>`)
      .join('')}<circle cx="${x}" cy="${H - h - 18}" r="90" fill="#fff6c8" opacity=".14"/>`
  function escena(nombre, sem) {
    const r = azar(semilla(nombre + sem)),
      a = nuevoId(),
      b = nuevoId(),
      c = nuevoId()
    const vivos = ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#f8f9fa', '#c0a2ff', '#bdf04f', '#ff9f43']
    let s = ''
    if (PRO[nombre]) return `<svg class="ar-fondo ar-fondo-pro" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${pro(nombre, r)}</svg>`
    switch (nombre) {
      case 'nocturno':
        s =
          cielo(a, [
            [0, '#03041a'],
            [0.6, '#151245'],
            [1, '#2a1f63'],
          ]) +
          particulas(r, 40, 'ar-p-titila', '#fff', [0, 1600, 0, 260], [1, 2.6]) +
          `<path d="M0 ${H - 10} L0 170 Q800 90 1600 170 L1600 ${H - 10}Z" fill="#0d0b2a"/>` +
          publico(r, 205, 395, 8, ['#2f2a63', '#3b3478', '#4b4291', '#262056']) +
          particulas(r, 22, 'ar-p-flash', '#ffffff', [0, 1600, 200, 390], [2, 4]) +
          `<rect y="${H - 34}" width="1600" height="34" fill="#141038"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${i * 200 + 10}" y="${H - 28}" width="180" height="20" rx="4" fill="${i % 2 ? '#4cc9f0' : '#c0a2ff'}" opacity=".7"/>`).join('')}` +
          torre(150, 250, '#1b1640') +
          torre(1450, 250, '#1b1640') +
          suelo(b, '#1d5a52', '#0b2a2c', '#8ff5ff', 0.22) +
          `<ellipse cx="800" cy="650" rx="560" ry="150" fill="none" stroke="#8ff5ff" stroke-opacity=".4" stroke-width="4"/><ellipse cx="800" cy="650" rx="190" ry="55" fill="none" stroke="#8ff5ff" stroke-opacity=".45" stroke-width="3"/>` +
          `<defs>${grad(c, [
            [0, '#fffbe0', 0.35],
            [1, '#fffbe0', 0],
          ])}</defs><g class="ar-haz"><path d="M120 150 L560 900 L250 900Z" fill="url(#${c})"/><path d="M1480 150 L1040 900 L1350 900Z" fill="url(#${c})"/></g><ellipse cx="420" cy="760" rx="260" ry="70" fill="#fff" opacity=".07"/><ellipse cx="1180" cy="760" rx="260" ry="70" fill="#fff" opacity=".07"/>`
        break
      case 'bosque':
        s =
          cielo(a, [
            [0, '#bfe3a5'],
            [0.7, '#eef6d2'],
            [1, '#f7f3d0'],
          ]) +
          montes(r, H, 140, '#9cc78e', 7) +
          Array.from({ length: 22 }, (_, i) => pino(i * 76 + r() * 30, H + 10, 150 + r() * 60, '#5d9a62')).join('') +
          Array.from({ length: 14 }, (_, i) => pino(i * 120 + r() * 50, H + 40, 220 + r() * 70, '#2f6b3f')).join('') +
          `<g class="ar-rayo-luz">${[300, 620, 1050, 1330].map((x) => `<path d="M${x} 0 L${x + 70} 0 L${x + 260} ${H + 120} L${x + 120} ${H + 120}Z" fill="#fffbe6" opacity=".16"/>`).join('')}</g>` +
          suelo(b, '#78c25e', '#2f7a33', '#1f4d23', 0.12) +
          `<ellipse cx="800" cy="680" rx="600" ry="170" fill="#b08a5c" opacity=".55"/><ellipse cx="800" cy="680" rx="520" ry="135" fill="#c7a171" opacity=".45"/>` +
          copa(90, 900, 520, '#1f5a31', '#2e7a40') +
          copa(1510, 900, 540, '#1f5a31', '#2e7a40') +
          copa(260, 560, 200, '#2f7a40', '#3f9450') +
          copa(1350, 560, 210, '#2f7a40', '#3f9450') +
          particulas(r, 22, 'ar-p-hoja', ['#e9a23b', '#7cc04f', '#c9d64a'], [0, 1600, -60, 860], [4, 8], 'r')
        break
      case 'playa':
        s =
          cielo(a, [
            [0, '#2f9ff0'],
            [0.75, '#bfe8ff'],
            [1, '#e9f8ff'],
          ]) +
          `<circle cx="1300" cy="150" r="70" fill="#fff6b0"/><circle class="ar-sol-halo" cx="1300" cy="150" r="140" fill="#fff6b0" opacity=".25"/>` +
          `<g class="ar-nube">${[
            [220, 120],
            [700, 80],
            [1000, 190],
          ]
            .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="90" ry="26" fill="#fff" opacity=".9"/><ellipse cx="${x + 40}" cy="${y - 16}" rx="50" ry="24" fill="#fff" opacity=".9"/>`)
            .join('')}</g>` +
          `<path d="M1050 ${H - 70} Q1150 ${H - 120} 1260 ${H - 70}Z" fill="#3c8f6e" opacity=".7"/>` +
          `<rect y="${H - 70}" width="1600" height="110" fill="#1c8fe0"/><rect y="${H - 70}" width="1600" height="40" fill="#46c6e8" opacity=".7"/>` +
          `<g class="ar-ola">${Array.from({ length: 6 }, (_, i) => `<path d="M-200 ${H - 40 + i * 14} q50 -10 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none"/>`).join('')}</g>` +
          suelo(b, '#f8e2a8', '#e5bd75', '#c59a52', 0.1, H + 40) +
          `<path class="ar-espuma" d="M0 ${H + 44} q80 16 160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 V${H + 36} H0Z" fill="#fff" opacity=".8"/>` +
          [80, 1480]
            .map(
              (x, i) =>
                `<path d="M${x} 900 Q${x + (i ? -40 : 40)} 650 ${x + (i ? -120 : 120)} 360" stroke="#7a5532" stroke-width="22" fill="none"/><g class="ar-mece" style="transform-origin:${x + (i ? -120 : 120)}px 360px">${[-60, -20, 20, 60, 110, 160]
                  .map((g) => {
                    const ang = ((g - 90) * Math.PI) / 180,
                      ox = x + (i ? -120 : 120)
                    return `<path d="M${ox} 360 Q${r1(ox + Math.cos(ang) * 100)} ${r1(360 + Math.sin(ang) * 60 - 40)} ${r1(ox + Math.cos(ang) * 190)} ${r1(360 + Math.sin(ang) * 110 + 30)}" stroke="#2f9a4f" stroke-width="20" fill="none" stroke-linecap="round"/>`
                  })
                  .join('')}</g>`,
            )
            .join('') +
          particulas(r, 4, 'ar-p-cruza', '#ffffff', [0, 400, 60, 220], [3, 5], 'r')
        break
      case 'volcan':
        s =
          cielo(a, [
            [0, '#1a0606'],
            [0.55, '#5c140c'],
            [1, '#ff6a2a'],
          ]) +
          `<path d="M470 ${H + 10} L720 120 L880 120 L1130 ${H + 10}Z" fill="#2a1412"/><ellipse class="ar-pulso" cx="800" cy="122" rx="90" ry="22" fill="#ff8a2a"/><path class="ar-pulso" d="M780 125 Q760 230 700 ${H} M820 125 Q850 260 900 ${H}" stroke="#ff5a1f" stroke-width="10" fill="none"/>` +
          particulas(r, 10, 'ar-p-humo', '#5a4a48', [700, 900, 40, 120], [30, 60]) +
          montes(r, H + 10, 120, '#1e0f0e', 8) +
          suelo(b, '#3b2420', '#120908', '#ff5a1f', 0.08) +
          `<g class="ar-pulso">${Array.from({ length: 8 }, () => {
            const x = r() * 1600,
              y = H + 60 + r() * 400
            return `<path d="M${r1(x)} ${r1(y)} l${r1(40 + r() * 60)} ${r1(r() * 30 - 15)} l${r1(30 + r() * 40)} ${r1(r() * 30 - 15)}" stroke="#ff6a1f" stroke-width="4" fill="none"/>`
          }).join('')}</g><ellipse cx="800" cy="690" rx="560" ry="150" fill="#ff6a1f" opacity=".08"/>` +
          particulas(r, 30, 'ar-p-sube', ['#ffb347', '#ff6a1f', '#ffd36e'], [0, 1600, 300, 900], [2, 5])
        break
      case 'nieve':
        s =
          cielo(a, [
            [0, '#9dbde6'],
            [1, '#eaf2fc'],
          ]) +
          montes(r, H, 300, '#c3d4ea', 5) +
          montes(r, H, 300, '#ffffff', 5, 'opacity=".55" transform="translate(0 -40) scale(1 .6)"') +
          montes(r, H + 20, 190, '#8aa6c9', 7) +
          Array.from({ length: 18 }, (_, i) => pino(i * 92 + r() * 40, H + 30, 120 + r() * 60, '#2c4a5c', true)).join(
            '',
          ) +
          suelo(b, '#f4f8fd', '#cfdcef', '#9bb3d4', 0.18) +
          `<ellipse cx="800" cy="680" rx="580" ry="160" fill="#b9cde6" opacity=".35"/>` +
          particulas(r, 50, 'ar-p-cae', '#ffffff', [0, 1600, -60, 860], [2, 6])
        break
      case 'ciudad':
        s =
          cielo(a, [
            [0, '#070219'],
            [0.6, '#2a0d5e'],
            [1, '#ff3fa4'],
          ]) +
          particulas(r, 20, 'ar-p-titila', '#fff', [0, 1600, 0, 200], [1, 2])
        for (const [capa, color, alto] of [
          [0, '#1b0f42', 300],
          [1, '#110930', 220],
        ]) {
          let x = -20
          while (x < 1600) {
            const w = 60 + r() * 90,
              h = alto * (0.4 + r() * 0.8)
            s += `<rect x="${r1(x)}" y="${r1(H - h)}" width="${r1(w)}" height="${r1(h)}" fill="${color}"/>`
            for (let wy = H - h + 14; wy < H - 10; wy += 22)
              for (let wx = x + 10; wx < x + w - 10; wx += 18)
                if (r() < 0.35)
                  s += `<rect class="${r() < 0.2 ? 'ar-ventana' : ''}" x="${r1(wx)}" y="${r1(wy)}" width="8" height="10" fill="${['#4cf0ff', '#ff5ec4', '#ffe066'][Math.floor(r() * 3)]}" opacity="${capa ? 0.9 : 0.5}"/>`
            if (r() < 0.3) s += `<circle class="ar-p-flash" cx="${r1(x + w / 2)}" cy="${r1(H - h - 6)}" r="4" fill="#ff3b3b"/>`
            x += w + 6
          }
        }
        s +=
          `<g class="ar-gira" style="transform-origin:800px 220px"><ellipse cx="800" cy="220" rx="120" ry="34" fill="none" stroke="#4cf0ff" stroke-width="3" opacity=".6"/><ellipse cx="800" cy="220" rx="80" ry="22" fill="none" stroke="#ff5ec4" stroke-width="3" opacity=".6"/></g>` +
          particulas(r, 5, 'ar-p-cruza', '#ffe066', [0, 400, 120, 300], [3, 4], 'r') +
          suelo(b, '#1b1438', '#050310', '#4cf0ff', 0.45) +
          `<ellipse cx="800" cy="680" rx="580" ry="160" fill="none" stroke="#ff5ec4" stroke-width="5" class="ar-pulso"/><ellipse cx="800" cy="680" rx="600" ry="170" fill="#ff5ec4" opacity=".06"/>`
        break
      case 'pradera':
        s =
          cielo(a, [
            [0, '#5fb8ff'],
            [1, '#dff3ff'],
          ]) +
          `<g class="ar-nube">${[
            [180, 110],
            [620, 70],
            [1100, 130],
            [1450, 80],
          ]
            .map(
              ([x, y]) =>
                `<ellipse cx="${x}" cy="${y}" rx="100" ry="30" fill="#fff"/><ellipse cx="${x + 45}" cy="${y - 20}" rx="58" ry="30" fill="#fff"/><ellipse cx="${x - 40}" cy="${y - 10}" rx="44" ry="22" fill="#fff"/>`,
            )
            .join('')}</g>` +
          `<path d="M0 ${H} Q300 ${H - 120} 650 ${H - 30} T1600 ${H - 60} V${H + 10} H0Z" fill="#8fd16a"/><path d="M0 ${H + 10} Q500 ${H - 60} 900 ${H} T1600 ${H - 10} V${H + 20} H0Z" fill="#6dbb4f"/>` +
          suelo(b, '#7ccf5e', '#3b9638', '#2b6e27', 0.1) +
          `<ellipse cx="800" cy="680" rx="580" ry="160" fill="#9be07a" opacity=".35"/>` +
          `<g>${Array.from({ length: 70 }, () => {
            const x = r() * 1600,
              y = H + 40 + r() * 460,
              h = 14 + (y - H) / 18
            return `<path class="ar-hierba" style="transform-origin:${r1(x)}px ${r1(y)}px;animation-delay:${(-r() * 3).toFixed(1)}s" d="M${r1(x)} ${r1(y)} q-3 ${r1(-h / 2)} ${r1(-6 + r() * 12)} ${r1(-h)}" stroke="#2f7d2c" stroke-width="3" fill="none" stroke-linecap="round"/>`
          }).join('')}</g>` +
          particulas(r, 30, 'ar-p-quieta', ['#ffffff', '#ffe066', '#ff8fc0'], [0, 1600, H + 30, 900], [3, 5]) +
          particulas(r, 6, 'ar-p-flota', ['#ffb3d9', '#fff3a0'], [0, 1600, H - 100, H + 200], [4, 6], 'r')
        break
      case 'ruinas':
        s =
          cielo(a, [
            [0, '#5b3a7a'],
            [0.5, '#ff7e5f'],
            [1, '#ffc27a'],
          ]) +
          `<circle cx="800" cy="${H - 20}" r="120" fill="#ffe1a0" opacity=".8"/>` +
          montes(r, H, 110, '#8a4e5c', 6) +
          suelo(b, '#c9a57a', '#7a5a3c', '#5a3f28', 0.35) +
          [140, 330, 1270, 1460]
            .map((x, i) => {
              const h = [330, 220, 260, 360][i]
              return `<rect x="${x - 34}" y="${H + 60 - h}" width="68" height="${h}" fill="#d9c09a"/><rect x="${x - 34}" y="${H + 60 - h}" width="14" height="${h}" fill="#bfa27a"/><rect x="${x - 46}" y="${H + 60 - h - 18}" width="92" height="20" fill="#e4cfaa"/><path d="M${x - 30} ${H + 60 - h + 30} q20 60 -6 130 q20 40 10 90" stroke="#4e7d3a" stroke-width="6" fill="none"/>`
            })
            .join('') +
          `<path d="M620 ${H + 20} V${H - 150} A180 180 0 0 1 980 ${H - 150} V${H + 20} H900 V${H - 150} A100 100 0 0 0 700 ${H - 150} V${H + 20}Z" fill="#c8ab84"/>` +
          `<ellipse cx="800" cy="680" rx="560" ry="150" fill="#e8cfa0" opacity=".35"/>` +
          particulas(r, 24, 'ar-p-flota', '#ffe6a8', [0, 1600, 200, 860], [1.5, 3.5])
        break
      case 'mundial':
        s =
          cielo(a, [
            [0, '#05081f'],
            [1, '#1d1352'],
          ]) +
          `<path d="M0 ${H - 10} L0 150 Q800 40 1600 150 L1600 ${H - 10}Z" fill="#120d38"/>` +
          publico(r, 170, 385, 9, ['#ffd166', '#f8f9fa', '#8f6bff', '#ffbf3c', '#5e4bd1']) +
          particulas(r, 18, 'ar-p-flash', '#ffffff', [0, 1600, 160, 380], [2, 4]) +
          [70, 1290]
            .map(
              (x) =>
                `<rect x="${x}" y="190" width="240" height="140" rx="10" fill="#0a0a22" stroke="#ffd166" stroke-width="5"/><rect class="ar-pantalla" x="${x + 12}" y="202" width="216" height="116" rx="6" fill="#5e4bd1"/>`,
            )
            .join('') +
          `<g transform="translate(800 120)"><path d="M-40 -30 h80 v20 a40 40 0 0 1 -80 0z" fill="#ffd166"/><rect x="-8" y="30" width="16" height="22" fill="#ffd166"/><rect x="-30" y="50" width="60" height="12" rx="3" fill="#ffbf3c"/><path d="M-70 10 q-30 -40 0 -60 M70 10 q30 -40 0 -60" stroke="#ffd166" stroke-width="6" fill="none"/></g>` +
          `<rect y="${H - 34}" width="1600" height="34" fill="#ffd166" opacity=".85"/>` +
          suelo(b, '#24195a', '#0a0720', '#ffd166', 0.18) +
          `<ellipse cx="800" cy="680" rx="600" ry="165" fill="none" stroke="#ffd166" stroke-width="6" opacity=".7"/><ellipse cx="800" cy="680" rx="250" ry="70" fill="none" stroke="#ffd166" stroke-width="4" opacity=".55"/><ellipse cx="800" cy="680" rx="600" ry="165" fill="#ffd166" opacity=".05"/>` +
          `<defs>${grad(c, [
            [0, '#fff6d0', 0.3],
            [1, '#fff6d0', 0],
          ])}</defs><g class="ar-haz"><path d="M300 0 L700 900 L420 900Z" fill="url(#${c})"/><path d="M1300 0 L900 900 L1180 900Z" fill="url(#${c})"/></g>` +
          particulas(r, 34, 'ar-p-confeti', ['#ffd166', '#ef476f', '#4cc9f0', '#bdf04f', '#ffffff'], [0, 1600, -60, 860], [3, 6], 'r')
        break
      default:
        s =
          cielo(a, [
            [0, '#2b1d6b'],
            [0.55, '#5b3fb0'],
            [1, '#f2a2c4'],
          ]) +
          `<path d="M0 ${H - 10} L0 160 Q800 60 1600 160 L1600 ${H - 10}Z" fill="#2a1a55"/>` +
          publico(r, 190, 392, 8, vivos) +
          `<rect y="${H - 36}" width="1600" height="36" fill="#1b1040"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${i * 200 + 12}" y="${H - 30}" width="176" height="24" rx="5" fill="${i % 2 ? '#bdf04f' : '#8f6bff'}"/>`).join('')}` +
          torre(110, 240) +
          torre(1490, 240) +
          suelo(b, '#34a35c', '#1c6b3d', '#ffffff', 0.08) +
          Array.from(
            { length: 7 },
            (_, i) =>
              `<path d="M${800 + (i - 3.5) * 92} ${H} L${800 + (i - 2.5) * 92} ${H} L${800 + (i - 2.5) * 600} 900 L${800 + (i - 3.5) * 600} 900Z" fill="#fff" opacity="${i % 2 ? 0.05 : 0}"/>`,
          ).join('') +
          `<path d="M520 ${H + 20} L1080 ${H + 20} L1520 880 L80 880Z" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5"/><ellipse cx="800" cy="640" rx="200" ry="62" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5"/><line x1="800" y1="${H + 20}" x2="800" y2="880" stroke="#fff" stroke-opacity=".6" stroke-width="4"/>` +
          particulas(r, 14, 'ar-p-flash', '#ffffff', [0, 1600, 190, 390], [2, 4])
    }
    return `<svg class="ar-fondo" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${s}</svg>`
  }
  function escenarioDe(c, clave) {
    if (pref.escenario !== 'auto' && ESCENAS.some(([k]) => k === pref.escenario)) return pref.escenario
    if (c?.modo === 'clasificatorio') return 'final'
    return ESCENAS[semilla(clave || 'x') % ESCENAS.length][0]
  }

  // ---------- Sonidos sintetizados (desactivados por ahora) ----------
  // Todo el código está listo, pero no suena nada. Para volver a usarlos: pon SONIDOS = true y añade
  // de nuevo el selector «Sonido» en ajustesCombate() (guarda pref.sonido como antes).
  const SONIDOS = false
  let audio
  function sonar(tipo) {
    if (!SONIDOS || !pref.sonido) return
    try {
      audio ||= new AudioContext()
      const t = audio.currentTime
      const nota = (f, ini, dur, forma = 'triangle', vol = 0.12, fin = f) => {
        const o = audio.createOscillator(),
          g = audio.createGain()
        o.type = forma
        o.frequency.setValueAtTime(f, t + ini)
        o.frequency.exponentialRampToValueAtTime(Math.max(30, fin), t + ini + dur)
        g.gain.setValueAtTime(vol, t + ini)
        g.gain.exponentialRampToValueAtTime(0.001, t + ini + dur)
        o.connect(g).connect(audio.destination)
        o.start(t + ini)
        o.stop(t + ini + dur + 0.02)
      }
      const S = {
        clic: () => nota(660, 0, 0.06, 'square', 0.05),
        entra: () => (nota(330, 0, 0.12), nota(660, 0.1, 0.18)),
        golpe: () => nota(180, 0, 0.18, 'sawtooth', 0.12, 60),
        critico: () => (nota(240, 0, 0.12, 'square', 0.12, 80), nota(120, 0.1, 0.25, 'sawtooth', 0.12, 40)),
        cae: () => nota(440, 0, 0.6, 'triangle', 0.12, 70),
        escudo: () => nota(880, 0, 0.25, 'sine', 0.08, 1200),
        cura: () => (nota(523, 0, 0.15, 'sine', 0.08), nota(784, 0.12, 0.2, 'sine', 0.08)),
        forma: () => [392, 523, 659, 784].forEach((f, i) => nota(f, i * 0.07, 0.2, 'sine', 0.08)),
        victoria: () => [523, 659, 784, 1046].forEach((f, i) => nota(f, i * 0.13, 0.3, 'triangle', 0.1)),
        derrota: () => [392, 330, 262].forEach((f, i) => nota(f, i * 0.18, 0.35, 'triangle', 0.1)),
      }
      S[tipo]?.()
    } catch {}
  }

  // ---------- Pantallas generales ----------
  const avatar = (u, clase = '') => `<span class="ar-avatar ${clase}" aria-hidden="true">${e(u?.avatar || '❔')}</span>`
  function carga(titulo, detalle) {
    return `<div class="box ar-carga" role="status"><div class="ar-emblema" aria-hidden="true"><i></i><i></i><b>${ico('espadas')}</b></div><progress aria-label="Conectando"></progress><h3>${e(titulo)}</h3><p>${e(detalle)}</p><span id="ar-espera"></span><a href="#mas">Volver a Más</a></div>`
  }
  function entrada() {
    return `<div class="ar-acceso">
   <div class="ar-acceso-arte" aria-hidden="true">${escena('estadio', 'acceso')}<div class="ar-acceso-par"><span>${criatura({ nombre: 'Charizard', tipos: ['Fuego'] }, 'espalda')}</span><span>${criatura({ nombre: 'Blastoise', tipos: ['Agua'] }, 'frente')}</span></div><p class="ar-acceso-lema">Dobles competitivos en tiempo real</p></div>
   ${caja(`<h3>Accede para jugar</h3><p>Tu cuenta de Combates es independiente de los equipos que ya tienes en el navegador.</p>
   <form id="ar-acceso" class="ar-lista">${campo('email', 'Correo electrónico', '', 'type="email" autocomplete="email" required')}${campo('clave', 'Contraseña', '', 'type="password" minlength="10" maxlength="128" autocomplete="current-password" required')}
   <button class="go" type="submit">Iniciar sesión</button>${boton('registro', 'Crear cuenta', '', 'class="ar-sec"')}</form>
   <small>Al registrarte usa una contraseña nueva de al menos 10 caracteres. <a href="privacidad.html">Privacidad</a></small>`)}</div>`
  }
  const selectorAvatar = (lista, actual) =>
    `<div class="ar-avatares" role="group" aria-label="Elige avatar">${lista.map((a) => local('avatar', `<span aria-hidden="true">${e(a)}</span>`, `data-v="${e(a)}" aria-pressed="${a === actual}" aria-label="Avatar ${e(a)}"`)).join('')}</div>`
  function alta(s) {
    return caja(
      '<h3>Tu perfil público</h3><p>Usa un apodo, sin datos personales.</p>' +
        campo('nombre', 'Nombre de usuario', '', 'maxlength="20" autocomplete="off"') +
        selectorAvatar(s.cat.avatares, s.cat.avatares[0]) +
        select('avatar', 'Avatar', s.cat.avatares) +
        go('alta', 'Guardar perfil') +
        boton('salir', 'Cerrar sesión', '', 'class="ar-sec"'),
      'ar-alta',
    )
  }
  function eloConocido(s) {
    const yo = s.estado.yo
    if (s.perfil?.nombre === yo.nombre) {
      const l = s.perfil.ligas.find((x) => x.puesto) || s.perfil.ligas[0]
      if (l) return { elo: l.elo, puesto: l.puesto, liga: l.liga }
    }
    if (s.ranking?.yo) return { elo: s.ranking.yo.elo, puesto: s.ranking.yo.puesto, liga: s.ranking.liga }
    return null
  }
  function cabecera(s) {
    const yo = s.estado.yo,
      elo = eloConocido(s)
    return `<div class="ar-cab">
   <div class="ar-entrenador">${avatar(yo, 'ar-avatar-g')}<div><b>${e(yo.nombre)}</b>
   <span class="ar-linea ${yo.conectado ? 'si' : ''}">${yo.conectado ? 'En línea' : 'Sin conexión'}</span>
   ${elo ? `<span class="ar-elo-mini">${ico('trofeo')}${elo.elo} Elo · ${elo.puesto ? 'Puesto mundial ' + elo.puesto : 'Sin clasificar'} · ${e(nombreLiga(elo.liga))}</span>` : botonH('perfil', `${ico('trofeo')}Ver mi Elo y puesto`, '', 'class="ar-enlace"')}</div></div>
   ${botonH('salir', `${ico('puerta')}Cerrar sesión`, '', 'class="ar-sec ar-salir"')}</div>
   <div class="ar-menu" role="navigation" aria-label="Secciones de Combates">${menu
     .map(([a, n, ic]) =>
       botonH(
         a,
         `${ico(ic)}<span>${n}</span>${a === 'social' && s.estado.solicitudes ? `<span class="ar-num">${s.estado.solicitudes}</span>${oculto(' solicitudes')}` : ''}`,
         '',
         `aria-pressed="${s.pagina === a || (s.pagina === 'editor' && a === 'equipos')}"`,
       ),
     )
     .join('')}</div>`
  }
  const MODOS = [
    ['clasificatorio', 'Clasificatorio', 'Suma o pierde Elo. Reglas fijas.', 'trofeo'],
    ['amistoso', 'Combate aleatorio', 'Rival de tu nivel. No puntúa.', 'espadas'],
    ['privado', 'Retar a un amigo', 'Sala privada con código o invitación.', 'amigos'],
    ['ia', 'Contra la IA', 'Practica sin presión.', 'robot'],
  ]
  function buscando(s, sala) {
    return `<section class="box ar-buscando" aria-labelledby="ar-busca-t">
   <div class="ar-radar" aria-hidden="true"><i></i><i></i><i></i>${avatar(s.estado.yo)}</div>
   <h3 id="ar-busca-t">${sala.codigo ? 'Sala privada' : 'Buscando rival por Elo…'}</h3>
   <p class="ar-chips"><span>${e(nombreModo(sala.modo))}</span><span>${e(nombreLiga(sala.liga))}</span><span>${e(sala.reglas.hoja)}</span><span>BO${e(sala.reglas.bo)}</span></p>
   ${sala.codigo ? `<p>Comparte este código con tu rival</p><strong class="ar-codigo">Código ${e(sala.codigo)}</strong>` : '<p>El margen de Elo se amplía cada 15 segundos.</p>'}
   <p>Caduca en <span data-fin="${sala.caduca}"></span></p>${botonH('cancelarSala', `${ico('cerrar')}Cancelar búsqueda`, '', 'class="ar-sec"')}</section>`
  }
  function portada(s) {
    const { sala, invitaciones } = s.estado
    if (sala) return buscando(s, sala)
    const inicial = s.desafio ? 'privado' : 'ia'
    const elegido = s.equipos.find(x => x.id === s.elegido)?.id
    const equipos = [['', 'Elige un equipo'], ...s.equipos.map((x) => [x.id, x.nombre])]
    return `<div class="ar-portada">
   <section class="ar-hero" aria-labelledby="ar-hero-t">
    <div class="ar-hero-fondo" aria-hidden="true">${escena('estadio', 'menu')}</div>
    <div class="ar-hero-txt"><h3 id="ar-hero-t">Nuevo combate</h3><p>Dobles · Nivel 50 · Elige cuatro de seis</p></div>
    <div class="ar-modos" role="group" aria-label="Modalidad">${MODOS.map(([v, t, d, ic]) => local('modo', `${ico(ic)}<b>${t}</b><small>${d}</small>`, `data-v="${v}" aria-pressed="${v === inicial}" class="ar-modo-t"`)).join('')}</div>
   </section>
   <section class="box ar-config" aria-label="Ajustes de la partida">
    <div class="ar-cuadro4">${select(
      'modo',
      'Modalidad',
      [
        ['ia', 'Contra la IA'],
        ['clasificatorio', 'Clasificatorio'],
        ['amistoso', 'Amistoso'],
        ['privado', 'Sala privada'],
      ],
      inicial,
    )}${select('liga', 'Equipo', ligas, elegido ? 'personalizado' : 'aleatorio')}${select('hoja', 'Hoja rival', [
      ['OTS', 'Abierta · OTS'],
      ['CTS', 'Cerrada · CTS'],
    ])}${select('bo', 'Serie', [
      [1, 'Una · BO1'],
      [3, 'Al mejor de 3'],
    ])}</div>
    ${select('equipo', 'Equipo guardado para partidas personalizadas', equipos, elegido)}
    ${!s.equipos.length ? botonH('equipos', `${ico('mas')}Crear mi primer equipo`, '', 'class="ar-sec"') : ''}
    <div class="ar-invitado">${campo('invitado', 'Amigo invitado (solo sala privada)', s.desafio || '', 'maxlength="20"')}</div>
    ${info(
      'Reglas y tiempos',
      `<small>En clasificatorio se aplican los valores iniciales. En amistoso debes coincidir con las reglas de tu rival.</small>
     <div class="ar-cuadro3">${campo('seleccion', 'Selección en segundos', 90, 'type="number" min="10" max="300"')}${campo('turno', 'Turno en segundos', 60, 'type="number" min="10" max="300"')}${campo('duracion', 'Partida en segundos', 1200, 'type="number" min="60" max="3600"')}</div>
     <small>Una megaevolución por jugador y partida, con el Pokémon que lleve su megapiedra.</small>`,
    )}
    <p class="ar-resumen" aria-live="polite"></p>
    ${botonH('entrar', `${ico('espadas')}<span class="ar-entrar-t">Buscar combate</span>`, '', 'class="go ar-buscar"')}
   </section>
   <aside class="ar-lateral">
    ${caja(`<h3>Unirse a una sala</h3><p>Para equipos personalizados elige primero tu equipo guardado.</p>
     <div class="ar-unir">${campo('codigo', 'Código privado', '', 'maxlength="12" autocomplete="off"')}${botonH('unirse', `${ico('llave')}Unirme con código`, '', 'class="ar-sec"')}</div>
     ${invitaciones.length ? `<div class="ar-invitaciones"><b>Invitaciones</b>${invitaciones.map((x) => botonH('unirse', `${ico('amigos')}<span><b>${e(x.de)} te invita</b><small>${e(nombreLiga(x.liga))} · BO${e(x.reglas.bo)} · ${e(x.reglas.hoja)}</small></span>`, x.codigo, 'class="ar-invita"')).join('')}</div>` : ''}`)}
    <div class="ar-accesos">${[
      ['equipos', 'Creador de equipos', 'Seis criaturas, objetos y puntos', 'equipos'],
      ['clasificacion', 'Ranking TOP 100', 'Podio y clasificación mundial', 'trofeo'],
      ['perfil', 'Historial de partidas', 'Tus 50 últimas series', 'historial'],
      ['social', 'Retar a un amigo', 'Amigos y solicitudes', 'amigos'],
      ['ver', 'Combates en directo', 'Mira partidas públicas', 'ojo'],
    ]
      .map(([a, t, d, ic]) => botonH(a, `${ico(ic)}<span><b>${t}</b><small>${d}</small></span>`, '', 'class="ar-acceso-t"'))
      .join('')}</div>
    ${guia(s.cat)}
   </aside></div>`
  }
  const OBJETIVOS = {
    rival: 'Un rival',
    ambos: 'Los dos rivales',
    todos: 'Todos los demás, también tu aliado',
    aliado: 'Tu aliado',
    aliados: 'Tú y tu aliado',
    propio: 'Solo el usuario',
    lado: 'Tu lado del campo',
    campo: 'Todo el campo',
    ladoRival: 'El lado rival',
    azar: 'Un rival al azar',
  }
  const NOMBRE_ST = { 1: 'Ataque', 2: 'Defensa', 3: 'At. esp.', 4: 'Def. esp.', 5: 'Velocidad', puntería: 'Precisión', evasión: 'Evasión' }
  // Frase sencilla con lo que hace un movimiento de estado en este simulador.
  function efectoEstado(a) {
    if (a.efecto === 'bloqueo') return 'Te protege este turno. Si lo repites seguido puede fallar.'
    if (a.clima) return (a.clima === 'sol' ? 'Sol' : 'Lluvia') + ' durante cinco turnos.'
    if (a.terreno) return (a.terreno === 'hierba' ? 'Campo de Hierba' : 'Campo Eléctrico') + ' durante cinco turnos.'
    if (a.estado) return 'Provoca ' + a.estado + ' al objetivo.'
    if (a.mods)
      return Object.entries(a.mods)
        .map(([k, v]) => (v > 0 ? 'Sube ' : 'Baja ') + NOMBRE_ST[k] + ' ' + Math.abs(v) + (Math.abs(v) > 1 ? ' niveles' : ' nivel'))
        .join(', ') + '.'
    if (a.cura) return a.cura === 'clima' ? 'Cura la mitad de los PS (más con sol, menos con lluvia).' : 'Cura ' + (a.cura === 0.5 ? 'la mitad' : 'un cuarto') + ' de los PS.'
    return a.desc
  }
  const pendienteMarca = '<span class="ar-pend">pendiente</span>'
  function guia(cat) {
    const lista = (tabla, solo) =>
      Object.entries(tabla)
        .filter(([, v]) => !solo || !v.pendiente)
        .map(([k, v]) => '<p><b>' + e(k) + '</b> · ' + e(v.desc) + (v.pendiente ? ' ' + pendienteMarca : '') + '</p>')
        .join('')
    return info(
      'Cómo jugar y tabla de tipos',
      `<p>Son combates dobles a nivel 50 con Pokémon reales de Pokémon Champions. Elige en orden dos titulares y dos reservas. Cada turno das una orden a cada Pokémon en el campo.</p>
   <p>Primero entran los cambios. Después actúa quien tenga más prioridad y, a igualdad, el más rápido. Con Espacio Raro van antes los más lentos.</p>
   <p>Las estadísticas siguen la fórmula de Champions: 66 puntos para repartir, 32 como máximo en cada una, y la naturaleza sube un 10 % una estadística y baja otra.</p>
   <p>Un Pokémon que lleve su megapiedra puede megaevolucionar una vez por partida: marca «Megaevolucionar» al darle la orden.</p>
   <p>El combate lo simula el motor de Pokémon Showdown con las reglas de Champions: todos los movimientos, habilidades, objetos y efectos funcionan como en el juego.</p>
   <div class="ar-tabla-tipos">${Object.entries(cat.tabla)
     .map(([k, v]) => {
       const g = (n) => Object.keys(v).filter((t) => v[t] === n)
       const p = [['×2', g(2)], ['×½', g(0.5)], ['×0', g(0)]].filter(([, l]) => l.length)
       return `<p>${insigniaTipo(k)}<span>${p.map(([n, l]) => n + ' ' + e(l.join(', '))).join(' · ')}</span></p>`
     })
     .join('')}</div>
   ${info('Habilidades que ya funcionan', lista(cat.habilidades, true))}${info('Objetos', lista(cat.objetos))}`,
      false,
      'ar-guia',
    )
  }

  // ---------- Creador de equipos ----------
  // Lista de movimientos que aprende un Pokémon (en el catálogo vienen como posiciones).
  const nombresMov = (cat) => (cat._lista ||= Object.keys(cat.movimientos))
  const aprende = (cat, n) => (cat.criaturas[n]?.movimientos || []).map((i) => (typeof i === 'number' ? nombresMov(cat)[i] : i))
  const barras = (vals, max = 200, nat) =>
    `<div class="ar-barras">${vals
      .map(
        (v, i) =>
          `<span class="${nat && i === nat[0] ? 'sube' : nat && i === nat[1] ? 'baja' : ''}"><small>${claves[i]}</small><i style="--w:${Math.min(100, (v / max) * 100)}%"></i><b>${v}</b></span>`,
      )
      .join('')}</div>`
  // Ficha de especie: tipos, estadísticas base, habilidades y movimientos que puede aprender.
  function fichaEspecie(cat, nombre) {
    const c = cat.criaturas[nombre]
    const movs = aprende(cat, nombre)
    return `<div class="ar-especie">
      <div class="ar-especie-st"><h4>Estadísticas base <span>Total ${c.base.reduce((a, b) => a + b)}</span></h4>${barras(c.base, 160)}</div>
      <div class="ar-especie-hab"><h4>Habilidades</h4>${c.habilidades
        .map((h) => `<p><b>${e(h)}</b> · ${e(cat.habilidades[h].desc)}${cat.habilidades[h].pendiente ? ' <span class="ar-pend" title="El simulador aún no aplica su efecto">efecto pendiente</span>' : ''}</p>`)
        .join('')}</div>
      ${info(
        `Movimientos que aprende (${movs.length})`,
        `<ul class="ar-movlista">${movs
          .map((m) => {
            const a = cat.movimientos[m]
            return `<li style="--t:${tipoDe(a.tipo).c}"><b>${e(m)}</b><small>${e(a.tipo)} · ${e(a.clase)}${a.potencia ? ' · ' + a.potencia : ''}</small>${a.pendiente ? pendienteMarca : ''}</li>`
          })
          .join('')}</ul>`,
      )}</div>`
  }
  function editor(s) {
    const { datos, nombre, id } = s.edicion
    const paneles = datos.map((x, i) => `
      <article class="box ar-equipo">
        <div class="ar-ed-cab"><div class="ar-ed-arte">${criatura(x)}</div>
          <div><h3>${i + 1} · ${e(x.nombre)}</h3>${megaNombre(x)}
          <p>${e(x.objeto || 'Sin objeto')} · ${e(x.habilidad)} · ${e(x.naturaleza)}</p></div>
        </div>
        <p>${e(x.movs.join(' · ') || 'Elige al menos un movimiento')}</p>
        ${boton('editarPokemon', 'Editar ' + x.nombre, i, 'class="ar-sec"')}
        ${s.cat.criaturas[x.nombre] ? info('Ficha y movimientos', fichaEspecie(s.cat, x.nombre)) : ''}
      </article>`).join('')
    return `<div class="ar-editor">
   <div class="box ar-ed-nombre">${campo('nombre', 'Nombre del equipo', nombre, 'maxlength="40"')}
   <div class="ar-fila ar-acciones">${botonH('validar', `${ico('escudo')}Validar`, '', 'class="ar-sec"')}${botonH('guardar', `${ico('hoja')}${id ? 'Guardar cambios' : 'Guardar equipo'}`, '', 'class="go"')}${botonH('equipos', `${ico('atras')}Volver`, '', 'class="ar-sec"')}</div></div>
   <div class="ar-equipos-l">${paneles}</div>
   ${caja(
     '<h3>Importar y exportar</h3><label class="ar-campo-f">Texto del equipo<textarea name="texto" spellcheck="false"></textarea></label>' +
       fila(boton('exportar', 'Exportar a texto', '', 'class="ar-sec"') + boton('importar', 'Importar texto', '', 'class="ar-sec"')),
     'ar-ed-texto',
   )}
   ${guia(s.cat)}</div>`
  }
  // Equipos guardados en la pestaña Equipos de la página (mismo navegador), pasados al formato de Combates.
  function aCombate(cat, t, app) {
    const por = (o, idc) => Object.keys(o).find((k) => o[k].id === idc)
    const nat = (n) => (cat.naturalezas[n] ? n : app.naturaleza(n) || 'Fuerte')
    return {
      nombre: (t.name || 'Equipo de la página').slice(0, 40),
      datos: (t.mons || []).filter((m) => m && m.s).map(app.preparar).map((m) => {
        const nombre = por(cat.criaturas, m.s) || m.s
        const c = cat.criaturas[nombre]
        return {
          nombre,
          objeto: por(cat.objetos, m.i) || '',
          habilidad: por(cat.habilidades, m.a) || c?.habilidades[0] || '',
          naturaleza: nat(m.n),
          puntos: (m.p || [0, 0, 0, 0, 0, 0]).map((v) => Math.min(32, Math.max(0, +v || 0))),
          movs: (m.m || []).filter(Boolean).map((id) => por(cat.movimientos, id) || id),
        }
      }),
    }
  }
  function deLaPagina(s) {
    const lista = s.app.equipos()
    if (!lista.length)
      return `<p class="box ar-vacio">En la pestaña Equipos aún no tienes equipos guardados. Pulsa «Crear equipo» para hacer uno igual que allí; al volver aparecerá aquí para usarlo.</p>`
    return `<div class="ar-pagina"><h4>Guardados en Equipo</h4><div class="ar-equipos-l">${lista
      .map((t, i) => {
        const x = aCombate(s.cat, t, s.app)
        const listo = x.datos.length === 6
        return `<article class="box ar-equipo ar-equipo-p"><div class="ar-titulo-equipo"><h4>${e(x.nombre)}</h4><small>${x.datos.length} / 6</small></div><div class="ar-seis">${x.datos
          .map((d) => `<span title="${e(d.nombre)}"><span class="ar-mini">${criatura(d)}</span><small>${e(d.nombre)}</small></span>`)
          .join('')}</div>${listo ? botonH('deApp', `${ico('espadas')}Usar en Combates`, i, 'class="go"') : '<small>Necesita seis Pokémon para combatir.</small>'}</article>`
      })
      .join('')}</div></div>`
  }
  const megaNombre = (x) => {
    const m = (ultimo?.cat?.criaturas?.[x.nombre]?.megas || []).find((y) => y.piedra === x.objeto)
    return m ? `<b class="ar-mega-n">${e(m.nombre)}</b>` : ''
  }
  function equipos(s) {
    return `<section class="ar-equipos" aria-labelledby="ar-eq-t">
   <div class="ar-sec-cab"><div><h3 id="ar-eq-t">Mis equipos de Combates</h3><p>Elige un equipo para jugar. Los cambios en Combates se guardan en una copia.</p></div><div class="ar-fila">${botonH('crearApp', `${ico('mas')}Crear equipo`, '', 'class="go"')}${botonH('nuevo', `${ico('espadas')}Equipo preparado`, '', 'class="ar-sec"')}</div></div>
   ${deLaPagina(s)}
   ${s.equipos.length ? '<h4>Guardados en Combates</h4>' : ''}
   <div class="ar-equipos-l">${
     s.equipos
       .map(
         (x) => `<article class="box ar-equipo">
     <h4>${e(x.nombre)}</h4>
     ${x.datos.some((d) => !s.cat.criaturas[d.nombre]) ? '<p class="ar-nota-mal">Equipo antiguo con criaturas inventadas. Ábrelo con «Editar» para cambiarlo por Pokémon reales.</p>' : ''}
     <div class="ar-seis">${x.datos.map((d) => `<span title="${e(d.nombre)}"><span class="ar-mini">${criatura(d)}</span><small>${e(d.nombre)}</small></span>`).join('')}</div>
     <div class="ar-fila">${x.datos.every(d => s.cat.criaturas[d.nombre]) ? boton('usar', 'Jugar con este equipo', x.id, 'class="go"') : ''}${boton('editar', 'Editar', x.id, 'class="ar-sec"')}${boton('duplicar', 'Duplicar', x.id, 'class="ar-sec"')}${boton('eliminar', 'Eliminar', x.id, 'class="ar-sec ar-peligro"')}</div></article>`,
       )
       .join('')
   }</div></section>`
  }
  function social(s) {
    return `<section class="ar-social">
   ${caja(`<h3>Buscar entrenador</h3>${campo('rival', 'Nombre de usuario', '', 'autocomplete="off"')}${fila(botonH('amistad', `${ico('mas')}Solicitar amistad`, '', 'class="ar-sec"') + botonH('buscar', `${ico('lupa')}Ver perfil`, '', 'class="ar-sec"'))}`)}
   <div class="ar-amigos">${
     s.amigos
       .map(
         (u) => `<article class="box ar-amigo">
     <div class="ar-entrenador">${avatar(u, 'ar-avatar-m')}<div><b>${e(u.nombre)}</b><span class="ar-linea ${u.conectado ? 'si' : ''}">${u.conectado ? 'En línea' : 'Sin conexión'}</span><span class="ar-estado-am">${{ amigos: 'Amigos', recibida: 'Te ha enviado una solicitud', enviada: 'Solicitud enviada' }[u.estado]}</span></div></div>
     ${fila(
       boton('perfil', 'Ver perfil', u.nombre, 'class="ar-sec"') +
         (u.estado === 'amigos'
           ? botonH('desafio', `${ico('espadas')}Desafiar`, u.nombre, 'class="go"')
           : u.estado === 'recibida'
             ? boton('amistad', 'Aceptar', u.nombre, 'class="go"')
             : '') +
         boton('quitar', u.estado === 'amigos' ? 'Quitar' : 'Cancelar', u.nombre, 'class="ar-sec"'),
     )}</article>`,
       )
       .join('') || '<p class="box ar-vacio">Todavía no tienes amigos en Combates.</p>'
   }</div></section>`
  }
  function balance(f) {
    return `${f.victorias} victorias · ${f.derrotas} derrotas · ${f.empates} empates · ${f.porcentaje} %`
  }
  function perfil(s) {
    const p = s.perfil,
      mio = p.nombre === s.estado.yo.nombre
    const total = p.victorias + p.derrotas + p.empates
    return `<section class="ar-perfil">
   <div class="box ar-perfil-cab">
    ${avatar(p, 'ar-avatar-xl')}
    <div class="ar-perfil-id"><h3>${e(p.nombre)}</h3><span class="ar-linea ${p.conectado ? 'si' : ''}">${p.conectado ? 'En línea' : 'Sin conexión'}</span>
    <div class="ar-insignias">${p.ligas.map((l) => `<span class="ar-insignia" title="${e(nombreLiga(l.liga))}">${e(l.insignia || '—')}<small>${e(nombreLiga(l.liga))}</small></span>`).join('')}</div></div>
    <div class="ar-anillo" style="--p:${p.porcentaje}" role="img" aria-label="${p.porcentaje} % de victorias"><b>${p.porcentaje} %</b><small>victorias</small></div>
   </div>
   <div class="ar-kpis">
    <div class="box"><b>${p.victorias}</b><span>Victorias</span></div><div class="box"><b>${p.derrotas}</b><span>Derrotas</span></div><div class="box"><b>${p.empates}</b><span>Empates</span></div><div class="box"><b>${total}</b><span>Series</span></div>
   </div>
   <p class="ar-sr">${balance(p)}</p>
   <div class="ar-ligas">${p.ligas.map((l) => `<div class="box ar-liga"><span>${e(nombreLiga(l.liga))}</span><b>${l.elo} Elo</b><small>${l.puesto ? 'Puesto mundial ' + l.puesto : 'Sin clasificar'} ${e(l.insignia)}</small></div>`).join('')}</div>
   ${mio ? caja(`<h3>Avatar</h3>${selectorAvatar(s.cat.avatares, p.avatar)}${select('avatar', 'Avatar', s.cat.avatares, p.avatar)}${boton('avatar', 'Cambiar avatar', '', 'class="ar-sec"')}`, 'ar-perfil-av') : ''}
   <section class="box ar-historial" aria-labelledby="ar-hist-t"><h3 id="ar-hist-t">Últimos combates</h3>
   ${
     p.historial
       .map(
         (h) => `<div class="ar-partida ${h.resultado === 'Victoria' ? 'gana' : h.resultado === 'Derrota' ? 'pierde' : 'empata'}">
     <span class="ar-res">${e(h.resultado)}</span><span class="ar-partida-d"><b>ante ${e(h.rival)}</b><small>${e(new Date(h.fecha).toLocaleDateString('es'))} · ${e(nombreModo(h.modo))} · ${e(nombreLiga(h.liga))}</small></span>
     ${h.id ? botonH('repeticion', `${ico('play')}Ver repetición`, h.id, 'class="ar-sec"') : ''}</div>`,
       )
       .join('') || '<p>Sin combates terminados todavía.</p>'
   }</section></section>`
  }
  function clasificacion(s) {
    const r = s.ranking,
      yo = s.estado.yo.nombre
    const podio = [1, 0, 2]
      .map((i) => r.top[i])
      .filter(Boolean)
      .map(
        (f) => `<div class="ar-podio-p ar-podio-${f.puesto} ${f.nombre === yo ? 'yo' : ''}">
       <span class="ar-corona" aria-hidden="true">${e(f.insignia)}</span>${avatar(f, 'ar-avatar-g')}<b>${e(f.nombre)}</b><span>${f.elo} Elo</span>
       <div class="ar-peana"><strong>${f.puesto}</strong></div>${boton('perfil', 'Perfil', f.nombre, 'class="ar-enlace"')}</div>`,
      )
      .join('')
    return `<section class="ar-ranking" aria-labelledby="ar-rk-t">
   <div class="box ar-rk-filtros"><h3 id="ar-rk-t">Clasificación mundial</h3>
   <div class="ar-cuadro3">${select('liga', 'Liga', ligas, r.liga)}${select('mes', 'Temporada', r.temporadas, r.mes)}${botonH('tabla', `${ico('lupa')}Consultar`, '', 'class="ar-sec"')}</div></div>
   <div class="box ar-tu-puesto"><strong>Tu posición · ${r.yo.puesto ?? 'Sin clasificar'} · ${r.yo.elo} Elo ${r.yo.insignia}</strong><span>${balance(r.yo)}</span></div>
   ${r.top.length ? `<div class="ar-podio">${podio}</div>` : '<p class="box ar-vacio">Aún no hay resultados en esta liga.</p>'}
   ${
     r.top.length > 3
       ? `<ol class="box ar-tabla" start="4">${r.top
           .slice(3)
           .map(
             (f) => `<li class="${f.nombre === yo ? 'yo' : ''}"><span class="ar-pos">${f.puesto}</span>${avatar(f)}<span class="ar-tabla-n"><b>${e(f.nombre)}</b><small>${balance(f)} · Racha ${f.racha}</small></span><span class="ar-tabla-elo">${f.elo}<small>Elo</small></span>${boton('perfil', 'Perfil', f.nombre, 'class="ar-enlace"')}</li>`,
           )
           .join('')}</ol>`
       : ''
   }</section>`
  }
  function ver(s) {
    return `<section class="ar-directo">
   ${caja(`<h3>Combates en directo</h3>${campo('espectador', 'Identificador del combate', '', 'autocomplete="off"')}${fila(botonH('observar', `${ico('ojo')}Ver con identificador`, '', 'class="ar-sec"') + botonH('ver', `${ico('historial')}Actualizar lista`, '', 'class="ar-sec"'))}`)}
   <div class="ar-directos">${
     s.directos
       .map(
         (x) =>
           `<article class="box ar-directo-t"><span class="ar-vivo">En directo</span><b>${e(x.a)} contra ${e(x.b)}</b><small>${e(nombreLiga(x.liga))}</small>${botonH('observar', `${ico('ojo')}Ver combate`, x.id, 'class="go"')}</article>`,
       )
       .join('') || '<p class="box ar-vacio">No hay combates públicos ahora mismo.</p>'
   }</div></section>`
  }

  // ---------- Combate ----------
  // memoria guarda la última vista recibida para reproducir solo lo que cambia entre versiones.
  let memoria = { clave: null, version: -1, vista: null },
    ultimaVista = null,
    turnosAbierto = false
  const barra = (v) => (v > 50 ? 'alta' : v > 20 ? 'media' : 'baja')
  const NOMBRE_COND = {
    sol: 'Sol',
    lluvia: 'Lluvia',
    hierba: 'Campo de Hierba',
    eléctrico: 'Campo Eléctrico',
    viento: 'Viento Afín',
    reflejo: 'Reflejo',
    pantalla: 'Pantalla de Luz',
    arena: 'Tormenta de arena',
    nieve: 'Nieve',
    turbulencia: 'Turbulencias',
    psíquico: 'Campo Psíquico',
    niebla: 'Campo de Niebla',
    velo: 'Velo Aurora',
    rocas: 'Trampa Rocas',
    púas: 'Púas',
    toxipúas: 'Púas Tóxicas',
    red: 'Red Viscosa',
    velosagrado: 'Velo Sagrado',
    neblina: 'Neblina',
  }
  // Las clases de CSS de clima y terreno usan nombres sin tildes.
  const claseCond = (n) => ({ hierba: 'pradera', eléctrico: 'carga', psíquico: 'psiquico', púas: 'puas', toxipúas: 'toxipuas' })[n] || n
  const NOMBRE_VOL = { 'otra vez': 'Otra Vez', comandando: 'Al mando', oculto: 'Oculto' }
  // Pie de la placa: vida, estado, cambios y efectos activos. Lo que no cabe se resume en «+n» (ver ajustarChips).
  function pieDePlaca(x) {
    const mods = Object.entries(x.mod || {}).filter(([, v]) => v)
    return `<span class="ar-pct">${x.vida ?? 0} %</span>${x.stats ? `<span class="ar-ps">${x.ps}/${x.stats[0]}</span>` : ''}${
      x.estado ? `<span class="ar-alt ar-alt-${e(x.estado.normalize('NFD').replace(/[^a-z]/gi, ''))}">${e(x.estado)}</span>` : ''
    }${mods.map(([kk, vv]) => `<span class="ar-mod ${vv > 0 ? 'sube' : 'baja'}" title="${e(NOMBRE_ST[kk] || kk)} ${vv > 0 ? '+' : ''}${vv}">${e(cortas[kk] || kk)} ${vv > 0 ? '▲' : '▼'}${Math.abs(vv)}</span>`).join('')}${(x.vol || [])
      .map((v) => `<span class="ar-vol">${e(NOMBRE_VOL[v] || v)}</span>`)
      .join('')}${x.mega ? `<span class="ar-forma-chip">${ico('forma')}Mega</span>` : x.transformado ? `<span class="ar-forma-chip">${ico('forma')}Transformado</span>` : ''}`
  }
  // Un Ditto transformado sigue llamándose Ditto: así se distingue de su copia.
  const cabDePlaca = (x) => `<b>${e((!x.transformado && x.especie) || x.nombre)}</b>${insigniaTipo(x.tipos, true)}<span class="ar-nv">Nv. 50</span>`
  function placa(x, l, k, propio) {
    const v = x.vida ?? 0
    return `<div class="ar-placa ${propio ? 'ar-placa-yo' : ''}" data-lado="${l}" data-puesto="${k}" data-ficha="${x.i}" data-nombre="${e(x.nombre)}">
    <div class="ar-placa-cab">${cabDePlaca(x)}</div>
    <div class="ar-vida" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}" aria-label="PS de ${e(x.nombre)}" data-nivel="${barra(v)}"><i style="width:${v}%"></i></div>
    <div class="ar-placa-pie">${pieDePlaca(x)}</div></div>`
  }
  // Muñeco que ocupa el sitio de quien usa Sustituto.
  const MUNECO = '<svg class="ar-muneco" viewBox="0 0 60 60" aria-hidden="true"><path d="M18 14 12 5l12 5h12l12-5-6 9c5 5 6 13 3 18 4 4 6 9 5 15-1 7-8 9-20 9S11 54 10 47c-1-6 1-11 5-15-3-5-2-13 3-18z" fill="#7fc98a" stroke="#2f6b3c" stroke-width="2.5" stroke-linejoin="round"/><path d="M23 24v5M37 24v5M25 35h10" stroke="#1d3a24" stroke-width="3" stroke-linecap="round"/></svg>'
  // Tres escalas visuales, con el mismo punto de apoyo al cambiar de forma.
  const tamDe = (x) => (x.altura < 0.9 ? 'pequeno' : x.altura >= 1.7 ? 'grande' : 'mediano')
  const clasePuesto = (x) => {
    const vol = x.vol || []
    return `ar-puesto ${x.mega || x.transformado ? 'ar-transformado' : ''} ${vol.includes('sustituto') ? 'ar-con-sustituto' : ''} ${vol.includes('oculto') || vol.includes('comandando') ? 'ar-oculto' : ''}`
  }
  function puesto(x, l, k, pos, vista) {
    const tam = tamDe(x)
    return `<div class="${clasePuesto(x)}" data-tam="${tam}" data-pos="${pos}" data-lado="${l}" data-puesto="${k}" data-ficha="${x.i}" data-imagen="${e(x.especieId)}" data-nombre="${e(x.nombre)}" style="--t:${tipoDe(x.tipos).c}">
    <i class="ar-sombra"></i><div class="ar-sprite">${criatura(x, vista).replace('loading="lazy"', '')}</div>${MUNECO}</div>`
  }
  // Los seis Pokémon de cada entrenador, en pequeño, dentro del campo.
  function lateral(V, c, l, pos) {
    const lado = V.lados[l],
      j = c.jugadores[l]
    const enCampo = lado.puestos.map((x) => x?.i)
    const fichas = lado.equipo
      .map((x, i) => {
        const fuera = lado.vidas[i] === 0,
          campo = enCampo.includes(i)
        const elegido = !lado.elegidos || lado.elegidos.includes(i)
        const estado = fuera ? 'debilitado' : campo ? 'en el campo' : elegido ? 'en reserva' : 'no elegido'
        return `<span class="ar-ficha ${fuera ? 'fuera' : ''} ${campo ? 'campo' : ''} ${elegido ? '' : 'banquillo'}" title="${e(x.nombre)} · ${estado}" style="--t:${tipoDe(x.tipos).c}"><span class="ar-mini">${criatura(x.nombre)}</span></span>`
      })
      .join('')
    const vivos = lado.equipo.filter((x, i) => lado.vidas[i] !== 0 && (!lado.elegidos || lado.elegidos.includes(i))).length
    return `<div class="ar-lado ar-lado-${pos}" aria-label="Equipo de ${e(j.nombre)}: ${vivos} en pie">${avatar(j)}<b>${e(j.nombre)}</b>${c.yo === l ? '<span class="ar-tu">Tú</span>' : ''}<div class="ar-fichas">${fichas}</div></div>`
  }
  function condiciones(c, abajo) {
    const l = []
    if (c.clima) l.push([claseCond(c.clima.nombre), NOMBRE_COND[c.clima.nombre] + ' · ' + c.clima.restan])
    if (c.terreno) l.push([claseCond(c.terreno.nombre), NOMBRE_COND[c.terreno.nombre] + ' · ' + c.terreno.restan])
    if (c.espacio) l.push(['espacio', 'Espacio Raro · ' + c.espacio.restan])
    c.lados.forEach((s, i) =>
      Object.entries(s.cond || {}).forEach(([k, n]) => l.push([claseCond(k), NOMBRE_COND[k] + (c.yo >= 0 ? (i === abajo ? ' (tuyo)' : ' (rival)') : ' (lado ' + (i + 1) + ')') + (CAPAS.includes(k) ? (n > 1 ? ' ×' + n : '') : ' · ' + n)])),
    )
    return l
  }
  // Trampas: no se agotan con los turnos, se acumulan por capas.
  const CAPAS = ['rocas', 'púas', 'toxipúas', 'red']
  // Lo que hay en el campo según la última vista del servidor.
  function estadoFinal(c) {
    return {
      ...c,
      lados: c.lados.map((s) => ({
        ...s,
        puestos: s.puestos || s.campo.map((n) => (n === null ? null : { i: n, ...s.equipo[n] })),
        vidas: s.equipo.map((x) => x.vida),
      })),
    }
  }
  const ocupante = (V, l, k) => {
    const s = V.lados[l],
      x = s.puestos[k]
    return x && { nombre: s.equipo[x.i].nombre, stats: s.equipo[x.i].stats, ...x }
  }
  const filas = (c) => {
    const abajo = c.yo >= 0 ? c.yo : 0
    return [
      [1 - abajo, 'r'],
      [abajo, 'p'],
    ]
  }
  const capaClima = (V) => (V.clima ? `ar-clima ar-clima-${e(claseCond(V.clima.nombre))}` : '')
  const capaTerreno = (V) => (V.terreno ? `ar-terreno ar-terreno-${e(claseCond(V.terreno.nombre))}` : '')
  const capaEspacio = (V) => (V.espacio ? 'ar-espacio-raro' : '')
  const chipsCond = (V, c) =>
    condiciones({ ...V, yo: c.yo }, c.yo >= 0 ? c.yo : 0)
      .map(([k, t]) => `<span class="ar-cond ar-cond-${e(k)}">${e(t)}</span>`)
      .join('')
  const hueco = (V, c, l, k, pos, enCurso) => (!enCurso && c.fase === 'relevo' && V.lados[l].faltan?.includes(k) ? `<div class="ar-vacio-p" data-pos="${pos}" aria-hidden="true"></div>` : '')
  function cartelFinal(c, enCurso) {
    if (c.fase === 'fin') {
      const gana = c.ganador,
        propio = c.yo >= 0
      const t = gana == null ? 'Empate' : propio ? (gana === c.yo ? '¡Victoria!' : 'Derrota') : 'Gana ' + c.jugadores[gana].nombre
      const clase = gana == null ? 'empate' : propio && gana !== c.yo ? 'derrota' : 'victoria'
      return `<div class="ar-final ar-final-${clase} ${enCurso ? 'ar-tras' : ''}"><div class="ar-confeti" aria-hidden="true">${Array.from({ length: clase === 'victoria' ? 24 : 0 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>${gana != null ? avatar(c.jugadores[gana], 'ar-avatar-xl') : ''}<strong>${e(t)}</strong><span>${e(c.motivo || '')}</span></div>`
    }
    if (c.fase === 'entre')
      return `<div class="ar-final ar-final-entre ${enCurso ? 'ar-tras' : ''}"><strong>Partida ${c.partida} terminada</strong><span>Marcador ${c.marcador[c.yo === 1 ? 1 : 0]} – ${c.marcador[c.yo === 1 ? 0 : 1]} · La siguiente empieza en <span data-fin="${c.limite}"></span></span></div>`
    return ''
  }
  function escenario(V, c, clave, enCurso) {
    const nombreEsc = escenarioDe(c, clave)
    let sprites = '',
      placas = ''
    for (const [l, fila] of filas(c))
      for (const k of [0, 1]) {
        const x = ocupante(V, l, k),
          pos = fila + k
        sprites += x ? puesto(x, l, k, pos, fila === 'r' ? 'frente' : 'espalda') : hueco(V, c, l, k, pos, enCurso)
        placas += `<div class="ar-hud ar-hud-${pos}" data-hud="${l}${k}">${x ? placa(x, l, k, l === c.yo) : ''}</div>`
      }
    const [[arriba], [abajo]] = filas(c)
    return `<div class="ar-escena ${pref.anim === 'no' ? 'ar-quieto' : ''} ${pref.anim === 'rapida' ? 'ar-rapido' : ''}" data-escenario="${nombreEsc}">
    ${escena(nombreEsc, clave)}
    ${['terreno', 'espacio', 'clima'].map((k) => `<div data-capa="${k}" class="${{ terreno: capaTerreno, espacio: capaEspacio, clima: capaClima }[k](V)}" aria-hidden="true"><i></i><i></i></div>`).join('')}
    <div class="ar-sprites">${sprites}</div>
    <div class="ar-placas">${placas}</div>
    ${lateral(V, c, arriba, 'arriba')}${lateral(V, c, abajo, 'abajo')}
    <div class="ar-condiciones">${chipsCond(V, c)}</div>
    <div class="ar-capa-fx" aria-hidden="true"></div>
    <div class="ar-texto" aria-hidden="true"></div>
    <div class="ar-cartel">${cartelFinal(c, enCurso)}</div>
    </div>`
  }
  // Lleva la escena viva al estado V cambiando solo lo distinto: ni parpadeos ni imágenes que se recargan.
  function sincronizar(esc, V, c, enCurso = false) {
    const cambia = (el, h) => {
      if (el && el._html !== h) {
        el._html = h
        el.innerHTML = h
      }
    }
    const caja = $('.ar-sprites', esc)
    for (const [l, fila] of filas(c))
      for (const k of [0, 1]) {
        const x = ocupante(V, l, k),
          pos = fila + k
        const viejo = $(`[data-pos="${pos}"]`, caja)
        if (viejo && x && viejo.dataset.ficha === String(x.i) && viejo.dataset.imagen === x.especieId) {
          const actua = viejo.classList.contains('ar-actua')
          viejo.className = clasePuesto(x)
          viejo.classList.toggle('ar-actua', actua)
          viejo.style.setProperty('--t', tipoDe(x.tipos).c)
          viejo.dataset.tam = tamDe(x)
        } else {
          // Solo se crea el sprite cuando cambia: cada imagen animada nueva ocupa mucha memoria.
          viejo?.remove()
          caja.insertAdjacentHTML('beforeend', x ? puesto(x, l, k, pos, fila === 'r' ? 'frente' : 'espalda') : hueco(V, c, l, k, pos, enCurso))
        }
        const h = $(`[data-hud="${l}${k}"]`, esc),
          p = $('.ar-placa', h)
        if (!x) h.replaceChildren()
        else if (!p || p.dataset.ficha !== String(x.i)) {
          for (const a of h.getAnimations()) a.cancel()
          h.innerHTML = placa(x, l, k, l === c.yo)
        } else {
          const b = $('.ar-vida', p),
            v = x.vida ?? 0
          b.setAttribute('aria-valuenow', v)
          b.dataset.nivel = barra(v)
          b.firstElementChild.style.width = v + '%'
          cambia($('.ar-placa-cab', p), cabDePlaca(x))
          cambia($('.ar-placa-pie', p), pieDePlaca(x))
        }
      }
    for (const [k, f] of [['terreno', capaTerreno], ['espacio', capaEspacio], ['clima', capaClima]]) {
      const el = $(`[data-capa="${k}"]`, esc),
        clase = f(V)
      if (el.className === clase) continue
      // El que se va se desvanece encima del que llega.
      if (el.className && !sinMovimiento()) {
        const adios = el.cloneNode(true)
        adios.removeAttribute('data-capa')
        el.after(adios)
        const a = adios.animate([{ opacity: 1 }, { opacity: 0 }], 500)
        a.onfinish = a.oncancel = () => adios.remove()
      }
      el.className = clase
      if (clase && !sinMovimiento()) el.animate([{ opacity: 0 }, { opacity: 1 }], 600)
    }
    const [[arriba], [abajo]] = filas(c)
    for (const [l, pos] of [[arriba, 'arriba'], [abajo, 'abajo']]) {
      const el = $('.ar-lado-' + pos, esc),
        h = lateral(V, c, l, pos)
      if (el._html !== h) {
        const t = document.createElement('div')
        t.innerHTML = h
        t.firstElementChild._html = h
        // La primera vez ya está bien pintado: solo se apunta.
        if (el._html || el.outerHTML !== t.firstElementChild.outerHTML) el.replaceWith(t.firstElementChild)
        else el._html = h
      }
    }
    cambia($('.ar-condiciones', esc), chipsCond(V, c))
    const cartel = $('.ar-cartel', esc),
      visto = $('.ar-final.ver', cartel)
    if (enCurso) cambia(cartel, cartelFinal(c, true))
    else if (!visto || cartel._fase !== c.fase + c.version) cambia(cartel, cartelFinal(c, false))
    cartel._fase = c.fase + c.version
    esc.classList.toggle('ar-quieto', pref.anim === 'no')
    ajustarChips(esc)
  }
  // Los efectos que no caben en la placa se cuentan en «+n»; el detalle está en la hoja del equipo.
  function ajustarChips(esc) {
    for (const pie of $$('.ar-placa-pie', esc)) {
      $('.ar-mas-n', pie)?.remove()
      const chips = $$('.ar-alt,.ar-mod,.ar-vol,.ar-forma-chip', pie)
      for (const x of chips) x.hidden = false
      if (pie.scrollWidth <= pie.clientWidth + 1) continue
      const n = document.createElement('span')
      n.className = 'ar-mas-n'
      pie.append(n)
      for (let i = chips.length; i-- > 1 && pie.scrollWidth > pie.clientWidth + 1; ) {
        chips[i].hidden = true
        n.textContent = '+' + (chips.length - i)
      }
    }
  }
  function ajustesCombate() {
    return `<details class="ar-ajustes"><summary aria-label="Ajustes">${ico('ajustes')}<span class="ar-sr">Ajustes</span></summary><div class="ar-ajustes-p">
     <div role="group" aria-label="Animaciones"><span>Animaciones</span><div class="ar-seg">${[
       ['normal', 'Normales'],
       ['rapida', 'Rápidas'],
       ['no', 'Sin animación'],
     ]
       .map(([v, n]) => local('anim', n, `data-v="${v}" aria-pressed="${pref.anim === v}"`))
       .join('')}</div></div>
     <label class="ar-campo-f">Escenario<select data-ar-escenario>${opciones([['auto', 'Automático'], ...ESCENAS], pref.escenario)}</select></label>
    </div></details>`
  }
  function reloj(c) {
    if (!c.limite) return ''
    const total = c.fase === 'seleccion' ? c.reglas.seleccion : c.fase === 'entre' ? 5 : c.reglas.turno
    return `<span class="ar-reloj" data-total="${total}" title="Tiempo para decidir">${ico('reloj')}<span class="ar-reloj-barra"><i></i></span><span class="ar-tiempo" data-fin="${c.limite}"></span></span>`
  }
  // Hoja de equipo: tipos, estadísticas, habilidad, objeto, naturaleza y movimientos de cada Pokémon.
  function hojaCajon(c, l, s, idc) {
    const lado = c.lados[l],
      j = c.jugadores[l],
      propio = c.yo === l
    const abierta = propio || c.reglas.hoja === 'OTS'
    const fichas = lado.equipo
      .map((x) => {
        const movs = x.movs || [],
          esp = s.cat.criaturas[x.nombre]
        const nat = x.naturaleza && s.cat.naturalezas[x.naturaleza]
        const h = x.habilidad && s.cat.habilidades[x.habilidad]
        return `<article class="ar-hoja-f" style="--t:${tipoDe(x.tipos).c}">
        <div class="ar-hoja-cab"><span class="ar-mini">${criatura(x)}</span><div><b>${e(x.nombre)}</b><span class="ar-tipos">${insigniaTipo(x.tipos)}</span>${x.vida !== undefined ? `<small>${x.vida} % de PS${x.estado ? ' · ' + e(x.estado) : ''}</small>` : ''}</div></div>
        <dl><dt>Objeto</dt><dd>${e(x.objeto || 'Sin revelar')}${x.objUsado ? ' (gastado)' : ''}</dd><dt>Habilidad</dt><dd>${e(x.habilidad || 'Sin revelar')}${h?.pendiente ? ' ' + pendienteMarca : ''}</dd>${x.naturaleza ? `<dt>Naturaleza</dt><dd>${e(x.naturaleza)}${nat?.length ? ' · +' + claves[nat[0]] + ' −' + claves[nat[1]] : ''}</dd>` : ''}${x.especie && x.especie !== x.nombre ? `<dt>Forma</dt><dd>${e(x.especie)}</dd>` : ''}</dl>
        <ul class="ar-hoja-movs">${[0, 1, 2, 3]
          .map((i) => {
            const m = movs[i],
              d = m && s.cat.movimientos[m]
            return `<li style="--t:${tipoDe(d?.tipo).c}">${m ? `<b>${e(m)}</b><small>${e(d.tipo)} · ${e(d.clase)}${d.potencia ? ' · ' + d.potencia : ''}</small>` : '<em>Sin revelar</em>'}</li>`
          })
          .join('')}</ul>
        ${esp ? `<div class="ar-hoja-st"><small>${x.stats ? 'Estadísticas a nivel 50' : 'Estadísticas base'}</small>${barras(x.stats || esp.base, x.stats ? 260 : 160, nat)}</div>` : ''}</article>`
      })
      .join('')
    return `<dialog class="ar-cajon" id="${idc}" aria-labelledby="${idc}-t"><div class="ar-cajon-cab"><h3 id="${idc}-t">${propio ? 'Tu equipo' : 'Equipo de ' + e(j.nombre)}</h3>${local('cerrar', `${ico('cerrar')}<span class="ar-sr">Cerrar</span>`, 'class="ar-cerrar" aria-label="Cerrar"')}</div>
     <p class="ar-cajon-nota">${propio ? 'Datos completos de tus seis Pokémon.' : abierta ? 'Hoja abierta (OTS): ves todo lo que lleva el rival.' : 'Hoja cerrada (CTS): solo ves lo que el rival ya ha usado.'}</p>
     <div class="ar-hoja">${fichas}</div></dialog>`
  }
  function enfrentamiento(c, s) {
    const abajo = c.yo >= 0 ? c.yo : 0,
      arriba = 1 - abajo
    const propio = c.lados[abajo],
      rival = c.lados[arriba],
      J = c.jugadores
    const tarjeta = (j, l) =>
      `<div class="ar-vs-j ar-vs-${l === abajo ? 'a' : 'b'}">${avatar(j, 'ar-avatar-xl')}<b>${e(j.nombre)}</b><span class="ar-linea ${j.conectado ? 'si' : ''}">${j.conectado ? 'En línea' : 'Sin conexión'}</span>${c.yo === l ? '<span class="ar-tu">Tú</span>' : ''}</div>`
    const rivalHtml = rival.equipo
      .map(
        (x) =>
          `<div class="ar-vs-f" style="--t:${tipoDe(x.tipos).c}"><span class="ar-mini">${criatura(x)}</span><b>${e(x.nombre)}</b><span class="ar-tipos">${insigniaTipo(x.tipos)}</span></div>`,
      )
      .join('')
    const elige = c.yo >= 0 && !c.confirmado
    const sel = s.seleccion
    const mios = propio.equipo
      .map((x, i) => {
        const n = sel.indexOf(i),
          rol = n < 0 ? '' : n < 2 ? 'Titular' : 'Reserva'
        const cont = `<span class="ar-orden" aria-hidden="true">${n >= 0 ? n + 1 : ''}</span><span class="ar-mini">${criatura(x)}</span><b>${e(x.nombre)}</b><span class="ar-tipos">${insigniaTipo(x.tipos)}</span><small class="ar-rol">${rol}</small>${n >= 0 ? oculto(` · puesto ${n + 1}, ${rol.toLowerCase()}`) : ''}`
        return elige
          ? botonH('elegir', cont, i, `class="ar-vs-f ar-elige ${rol ? 'ar-' + rol.toLowerCase() : ''}" aria-pressed="${n >= 0}" style="--t:${tipoDe(x.tipos).c}"`)
          : `<div class="ar-vs-f" style="--t:${tipoDe(x.tipos).c}"><span class="ar-mini">${criatura(x)}</span><b>${e(x.nombre)}</b><span class="ar-tipos">${insigniaTipo(x.tipos)}</span></div>`
      })
      .join('')
    const bandeja = elige
      ? `<div class="ar-bandeja" aria-label="Orden elegido">${[0, 1, 2, 3]
          .map((k) => {
            const i = sel[k],
              x = i === undefined ? null : propio.equipo[i]
            return `<div class="ar-hueco ${x ? 'lleno' : ''}"><small>${k < 2 ? 'Titular ' + (k + 1) : 'Reserva ' + (k - 1)}</small>${x ? `<span class="ar-mini">${criatura(x)}</span><b>${e(x.nombre)}</b><span class="ar-mover">${k > 0 ? local('subir', `${ico('atras')}<span class="ar-sr">Adelantar a ${e(x.nombre)}</span>`, `data-v="${k}"`) : ''}${k < sel.length - 1 ? local('bajar', `${ico('flecha')}<span class="ar-sr">Retrasar a ${e(x.nombre)}</span>`, `data-v="${k}"`) : ''}</span>` : '<span class="ar-hueco-v">—</span>'}</div>`
          })
          .join('')}</div>
        <div class="ar-fila ar-vs-acc">${sel.length ? boton('elegir', 'Deshacer la última', sel[sel.length - 1], 'class="ar-sec"') + local('vaciar', 'Empezar de nuevo', 'class="ar-sec"') : ''}
        ${botonH('confirmar', `${ico('escudo')}Confirmar equipo`, '', `class="go" ${sel.length === 4 ? '' : 'aria-disabled="true"'}`)}</div>`
      : c.yo >= 0
        ? esperando(c, propio)
        : ''
    return `<section class="ar-vs" aria-labelledby="ar-vs-t">
     <div class="ar-vs-cab">${escena(escenarioDe(c, c.id), c.id + 'vs')}${tarjeta(J[abajo], abajo)}<div class="ar-vs-centro"><strong id="ar-vs-t" class="ar-vs-x">VS</strong>${reloj(c)}<span>Partida ${c.partida} · BO${c.reglas.bo} · ${e(c.reglas.hoja)}</span></div>${tarjeta(J[arriba], arriba)}</div>
     <div class="box ar-vs-rival"><div class="ar-sec-cab"><h3>Equipo de ${e(J[arriba].nombre)}</h3>${local('cajon', `${ico('hoja')}Ver hoja del rival`, `data-v="ar-cajon-${arriba}" class="ar-sec"`)}</div><div class="ar-vs-seis">${rivalHtml}</div></div>
     <div class="box ar-vs-propio"><div class="ar-sec-cab"><h3>${c.yo >= 0 ? `Elige cuatro en orden · <span class="ar-contador">${sel.length}/4</span>` : 'Equipo de ' + e(J[abajo].nombre)}</h3>${c.yo >= 0 ? `<p>Pulsa en orden: 1 y 2 salen al campo, 3 y 4 esperan en reserva. Vuelve a pulsar para quitar.</p>${local('cajon', `${ico('equipos')}Ver mis datos`, `data-v="ar-cajon-${abajo}" class="ar-sec"`)}` : ''}</div>
     <div class="ar-vs-seis">${mios}</div>${bandeja}</div>
     ${hojaCajon(c, arriba, s, 'ar-cajon-' + arriba)}${hojaCajon(c, abajo, s, 'ar-cajon-' + abajo)}
    </section>`
  }
  function esperando(c, propio) {
    return `<div class="box ar-espera-rival" role="status"><span class="ar-puntos" aria-hidden="true"><i></i><i></i><i></i></span><p>${propio.espera ? 'El rival está eligiendo su relevo…' : 'Órdenes enviadas. Esperando al rival…'}</p>${c.fase === 'relevo' && !propio.faltan.length ? '' : botonH('anular', `${ico('atras')}Cambiar mis órdenes`, '', 'class="ar-sec"')}</div>`
  }
  // Eficacia de un ataque contra cada rival en el campo, en palabras sencillas.
  function eficacias(a, rival, s) {
    if (!a.potencia) return []
    return rival.campo
      .filter((p) => p !== null)
      .map((p) => {
        const y = rival.equipo[p]
        const f = [].concat(y.tipos || []).reduce((m, t) => m * (s.cat.tabla[a.tipo]?.[t] ?? 1), 1)
        return [y.nombre, f]
      })
  }
  const palabraEf = (f) => (f === 0 ? 'No le afecta' : f >= 2 ? 'Muy eficaz' : f < 1 ? 'Poco eficaz' : 'Normal')
  function detalleMov(m, a, rival, s) {
    const datos = [
      a.potencia ? 'Potencia ' + a.potencia : 'Sin daño directo',
      a.precision ? 'Precisión ' + a.precision + ' %' : 'No falla',
      a.prioridad ? 'Prioridad ' + (a.prioridad > 0 ? '+' : '') + a.prioridad : '',
      'Objetivo: ' + (OBJETIVOS[a.objetivo] || a.objetivo),
    ].filter(Boolean)
    const ef = eficacias(a, rival, s)
      .map(([n, f]) => palabraEf(f) + ' contra ' + n + ' (×' + String(f).replace('.', ',') + ')')
      .join(' · ')
    const nota = ''
    return `<b>${e(m)}</b><span>${datos.map(e).join(' · ')}</span><span>${e(a.clase === 'estado' ? efectoEstado(a) : a.desc)}</span>${nota ? `<span class="ar-pend-t">${e(nota)}</span>` : ''}${ef ? `<span class="ar-ef">${e(ef)}</span>` : ''}`
  }
  const MOTIVO = ['Elección: tiene que repetir el mismo movimiento', 'No disponible este turno']
  function mando(c, s) {
    if (c.yo < 0 || ['entre', 'fin'].includes(c.fase)) return ''
    const propio = c.lados[c.yo],
      rival = c.lados[1 - c.yo]
    if (c.confirmado) return esperando(c, propio)
    const reserva = propio.banco.map((n) => [
      'c' + n,
      'Cambiar a ' + propio.equipo[n].nombre + ' · ' + propio.equipo[n].vida + '%',
    ])
    // Solo se muestran las reservas que pueden entrar.
    const cambiar = (i, titulo) =>
      propio.banco.length
        ? `<div class="ar-cambiar"><h4>${titulo}</h4><div class="ar-cambiar-l">${propio.banco
            .map((n) => {
              const x = propio.equipo[n]
              return `<button type="button" data-ar="banco" data-i="${i}" data-n="${n}" class="ar-banco" style="--t:${tipoDe(x.tipos).c}"><span class="ar-mini">${criatura(x)}</span><span><b>${e(x.nombre)}</b><small>${x.vida} %${x.estado ? ' · ' + e(x.estado) : ''}</small></span><span class="ar-vida-m" data-nivel="${barra(x.vida)}"><i style="width:${x.vida}%"></i></span></button>`
            })
            .join('')}</div></div>`
        : `<p class="ar-sin-reserva">No quedan reservas para cambiar.</p>`
    if (c.fase === 'relevo') {
      return `<section class="ar-mando ar-relevos" aria-labelledby="ar-mando-t"><div class="ar-mando-cab"><h3 id="ar-mando-t">Elige ${propio.faltan.length === 1 ? 'un relevo' : 'dos relevos'}</h3></div>
       ${propio.campo
         .map((n, i) =>
           propio.faltan.includes(i)
             ? `<div class="ar-paso-p" data-i="${i}">${cambiar(i, i === 0 ? 'Puesto izquierdo' : 'Puesto derecho')}<small data-resumen="${i}" aria-live="polite"></small></div>`
             : '',
         )
         .join('')}
       <div class="ar-revision"><div class="ar-selects" hidden>${propio.campo
         .map((n, i) =>
           propio.faltan.includes(i)
             ? select('accion' + i, 'Relevo ' + (i + 1), [['', 'Elige reserva'], ...reserva])
             : '',
         )
         .join('')}</div>${botonH('confirmar', `${ico('escudo')}Confirmar relevos`, '', 'class="go"')}</div></section>`
    }
    const activos = propio.campo.map((n, i) => (n === null || propio.equipo[n].pasivo ? null : i)).filter((i) => i !== null)
    const mega = !propio.usada
    const pasos = activos
      .map((i, q) => {
        const x = propio.equipo[propio.campo[i]]
        const bloq = x.bloqueados || []
        const movs = x.movs
          .map((m, j) => {
            const a = { clase: 'estado', ...s.cat.movimientos[m], objetivo: x.objetivos?.[j] || s.cat.movimientos[m]?.objetivo },
              t = tipoDe(a.tipo),
              pid = `ar-pop-${i}-${j}`
            const efs = eficacias(a, rival, s)
            const mejor = efs.length ? Math.max(...efs.map(([, f]) => f)) : null
            const pista =
              mejor == null ? '' : mejor >= 2 ? '<span class="ar-pista sube">Muy eficaz</span>' : mejor === 0 ? '<span class="ar-pista baja">No afecta</span>' : mejor < 1 ? '<span class="ar-pista baja">Poco eficaz</span>' : ''
            const sinAliado = a.objetivo === 'aliado' && propio.campo[1 - i] == null
            const no = bloq.includes(j) || sinAliado
            return `<div class="ar-celda"><button type="button" class="ar-mov" data-ar="mov" data-i="${i}" data-j="${j}" aria-pressed="false" aria-describedby="${pid}" style="--t:${t.c}" ${no ? `disabled title="${e(sinAliado ? 'No hay compañero en el campo' : x.objeto?.includes('Elección') ? MOTIVO[0] : MOTIVO[1])}"` : ''}>
            <b>${e(m)}</b><span class="ar-mov-pie"><span class="ar-tipo" style="--t:${t.c}">${e(a.tipo)}</span><span class="ar-cat">${e(a.clase[0].toUpperCase() + a.clase.slice(1))}${a.potencia ? ' · ' + a.potencia : ''}</span>${pista}</span></button>
            <div class="ar-pop" role="tooltip" id="${pid}">${detalleMov(m, a, rival, s)}</div></div>`
          })
          .join('')
        return `<div class="ar-paso-p" data-i="${i}" ${q ? 'hidden' : ''}>
        <div class="ar-movs" role="group" aria-label="Movimientos de ${e(x.nombre)}">${movs}</div>
        <div class="ar-objetivos" hidden><h4>¿Contra quién?</h4><div class="ar-objetivos-l"></div>${local('anular-obj', 'Volver', 'class="ar-sec"')}</div>
        <div class="ar-mando-extra">${mega && x.megable ? `<label class="ar-check ar-forma-t ar-mega-t"><input name="mega${i}" type="checkbox"><span>Megaevolucionar</span>${megaNombre(x)}</label>` : ''}
        ${x.atrapado ? '<small>No puede cambiar mientras esté atrapado.</small>' : cambiar(i, 'Cambiar por')}</div></div>`
      })
      .join('')
    const pestañas = activos
      .map((i, q) => {
        const x = propio.equipo[propio.campo[i]]
        return local(
          'paso',
          `<span class="ar-mini">${criatura(x)}</span><span><b>${e(x.nombre)}</b><small data-resumen="${i}">Sin elegir</small></span>`,
          `data-v="${i}" aria-pressed="${!q}" class="ar-paso-t"`,
        )
      })
      .join('')
    return `<section class="ar-mando" aria-labelledby="ar-mando-t">
      <h3 id="ar-mando-t" class="ar-sr">Tus órdenes</h3>
      <div class="ar-pasos" role="group" aria-label="Pokémon al que das la orden">${pestañas}</div>
      ${pasos}
      <div class="ar-revision" aria-label="Confirmar órdenes"><div class="ar-selects" hidden>${propio.campo
        .map((n, i) => {
          if (!activos.includes(i)) return ''
          const x = propio.equipo[n]
          const movs = x.movs.flatMap((m, j) => {
            const a = { ...s.cat.movimientos[m], objetivo: x.objetivos?.[j] || s.cat.movimientos[m]?.objetivo }
            if (a.objetivo !== 'aliado' && a.objetivo !== 'rival') return [['m' + j, m + ' · ' + (OBJETIVOS[a.objetivo] || a.objetivo)]]
            const lado = a.objetivo === 'aliado' ? propio : rival
            return lado.campo.flatMap((p, k) =>
              p === null || (a.objetivo === 'aliado' && k === i) ? [] : [['m' + j + k, m + ' → ' + lado.equipo[p].nombre]],
            )
          })
          return select('accion' + i, x.nombre, [['', 'Elige acción'], ...movs, ...reserva])
        })
        .join('')}</div>
      ${botonH('confirmar', `${ico('escudo')}Confirmar turno`, '', 'class="go"')}</div></section>`
  }
  const iconoLinea = (t) =>
    /recibe (daño|un golpe)/.test(t)
      ? 'golpe'
      : / (cae|se debilita)\.?$/.test(t)
        ? 'cae'
        : /^(Entra|Sale al campo) /.test(t)
          ? 'entra'
          : / usa /.test(t)
            ? 'usa'
            : /^Turno \d+\.?$/.test(t)
              ? 'turno'
              : /( · (Empate|Gana)|: (empate|gana ))/.test(t)
                ? 'final'
                : / (sube|recupera) /.test(t)
                  ? 'bien'
                  : / (baja|pierde PS|sufre|se quema|queda|se duerme|se congela)\b/.test(t)
                    ? 'mal'
                    : ''
  // Explicador: pasa cada línea del registro del servidor a una frase sencilla.
  const ladoDe = (c, n) => (c.yo >= 0 ? (n === c.yo ? 'tu equipo' : 'el rival') : c.jugadores[n].nombre)
  const SUFRE = { quemadura: 'se quema', parálisis: 'queda paralizado', veneno: 'queda envenenado', tóxico: 'queda gravemente envenenado', sueño: 'se duerme', congelación: 'se congela' }
  function explica(t, c, nombres) {
    const lado = (n) => ladoDe(c, n)
    let m
    if ((m = t.match(/^Entra (.+) · lado (\d)$/))) return 'Sale al campo ' + m[1] + ' (' + lado(+m[2] - 1) + ').'
    if ((m = t.match(/^Es arrastrado al campo (.+) · lado (\d)$/))) return m[1] + ' es arrastrado al campo (' + lado(+m[2] - 1) + ').'
    if ((m = t.match(/^(.+) recibe daño( crítico)?( muy eficaz| poco eficaz)?$/)))
      return m[1] + ' recibe un golpe' + (m[3] ? (m[3].includes('muy') ? ' muy eficaz' : ' poco eficaz') : '') + (m[2] ? ' y es crítico' : '') + '.'
    if ((m = t.match(/^(.+) · (Empate|Gana el lado (\d))$/))) return m[1] + ': ' + (m[3] ? 'gana ' + nombres[+m[3] - 1] : 'empate') + '.'
    const zona = (n) => (c.yo < 0 ? 'el lado de ' + nombres[n] : n === c.yo ? 'tu lado' : 'el lado rival')
    if ((m = t.match(/^(.+) se activa en el lado (\d)$/))) return m[1] + ' se activa en ' + zona(+m[2] - 1) + '.'
    if ((m = t.match(/^Se acaba (.+) del lado (\d)$/))) return 'Se acaba ' + m[1] + ' en ' + zona(+m[2] - 1) + '.'
    if ((m = t.match(/^(.+) usa (.+)$/))) return m[1] + ' usa ' + m[2] + '.'
    if ((m = t.match(/^(.+) cae$/))) return m[1] + ' se debilita.'
    if ((m = t.match(/^(.+) es inmune$/))) return 'A ' + m[1] + ' no le afecta.'
    if ((m = t.match(/^Fallo frente a (.+)$/))) return 'El ataque falla contra ' + m[1] + '.'
    if ((m = t.match(/^(.+) activa (.+)$/))) return m[1] + ' usa su ' + m[2] + '.'
    if ((m = t.match(/^(.+) megaevoluciona en (.+)$/))) return m[1] + ' megaevoluciona en ' + m[2] + '.'
    if ((m = t.match(/^(.+) sufre (\S+)( por .+)?$/)) && SUFRE[m[2]]) return m[1] + ' ' + SUFRE[m[2]] + (m[3] || '') + '.'
    if (/ lado \d$/.test(t)) return t.replace(/ (del |al )?lado (\d)$/, (_, p, n) => ' (' + lado(+n - 1) + ')') + '.'
    return t + (/[.:!?]$/.test(t) ? '' : '.')
  }
  function contador(c) {
    const abajo = c.yo >= 0 ? c.yo : 0,
      arriba = 1 - abajo
    const fase = { seleccion: 'Eligiendo equipo', turno: 'Dando órdenes', relevo: 'Eligiendo relevos', entre: 'Entre partidas', fin: 'Terminado' }[c.fase]
    const vivos = (l) => c.lados[l].equipo.filter((x, i) => x.vida !== 0 && (!c.lados[l].elegidos || c.lados[l].elegidos.includes(i))).length
    const datos = [
      ['Turno', c.turno || '—'],
      ['Partida', c.partida + ' de ' + c.reglas.bo],
      ['Marcador', c.marcador[abajo] + ' – ' + c.marcador[arriba]],
      ['Fase', fase],
      ['Pokémon en pie', (c.yo >= 0 ? 'Tú ' : '') + (c.lados[abajo].elegidos ? vivos(abajo) : '4') + ' · Rival ' + Math.min(4, vivos(arriba))],
      ...(c.fase !== 'fin' && c.fin ? [['Tiempo de partida', `<span data-fin="${c.fin}"></span>`]] : []),
      ...condiciones(c, abajo).map(([, t]) => {
        const [n, r] = t.split(' · ')
        return [n, r + ' turnos']
      }),
    ]
    return `<dl class="ar-contador-t">${datos.map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${String(v).startsWith('<span') ? v : e(v)}</dd></div>`).join('')}</dl>`
  }
  function combate(c, s, modo = 'vivo') {
    const clave = modo === 'repeticion' ? 'rep:' + c.jugadores.map((x) => x.nombre).join('-') : c.id
    // Otro combate, o un paso atrás en la repetición: se enseña tal cual, sin animar.
    const nueva = memoria.clave === clave && c.version > memoria.version
    if (!nueva && (memoria.clave !== clave || c.version < memoria.version)) detener()
    if (nueva) {
      const x = c.pasos ? c : pasosAntiguos(c, memoria.vista)
      if (modo === 'repeticion') detener()
      if (x.antes && x.pasos.length) encolar({ ...x, jugadores: c.jugadores }, clave)
    }
    memoria = { clave, version: c.version, vista: c }
    ultimaVista = c
    const enCurso = !!repro
    if (enCurso) c = repro.c
    const { jugadores: j, reglas: r } = c
    const m = [...c.marcador]
    // El marcador no adelanta el resultado.
    const cierre = enCurso && c.pasos.find((p) => p.k === 'final')
    if (cierre && cierre.l != null) m[cierre.l]--
    const nombres = j.map((x) => x.nombre)
    const abajo = c.yo >= 0 ? c.yo : 0,
      arriba = 1 - abajo
    const turnoVisto = enCurso && (c.pasos[0].k === 'turno' ? c.pasos[0].t : c.turno > 1 || c.fase !== 'turno' ? 'Relevos' : 'Salida al campo')
    const fase = turnoVisto || {
      seleccion: 'Selección',
      relevo: 'Relevos',
      turno: 'Turno ' + c.turno,
      entre: 'Siguiente partida',
      fin: c.ganador == null ? 'Empate' : 'Gana ' + nombres[c.ganador],
    }[c.fase]
    const herramientas = `<div class="ar-herr">
      ${local('cajon', `${ico('equipos')}<span>${c.yo >= 0 ? 'Mi equipo' : e(nombres[abajo])}</span>`, `data-v="ar-cajon-${abajo}" class="ar-sec" title="Ver equipo completo"`)}
      ${local('cajon', `${ico('hoja')}<span>${c.yo >= 0 ? 'Rival' : e(nombres[arriba])}</span>`, `data-v="ar-cajon-${arriba}" class="ar-sec" title="${r.hoja === 'OTS' ? 'Hoja abierta del rival' : 'Lo que ya ha mostrado el rival'}"`)}
      ${modo === 'vivo' && c.yo >= 0 && ultimaVista.fase !== 'fin' ? botonH('rendir', `${ico('bandera')}<span>Rendirse</span>`, '', 'class="ar-sec ar-peligro"') : ''}
      ${ajustesCombate()}</div>`
    const marcador = `<div class="ar-marcador">
     <div class="ar-mj">${avatar(j[abajo])}<b>${e(nombres[abajo])}</b></div>
     <div class="ar-mc"><span class="ar-score" aria-label="Marcador ${m[abajo]} a ${m[arriba]}">${m[abajo]}–${m[arriba]}</span><b class="ar-fase-v">${e(fase)}</b></div>
     <div class="ar-mj ar-mj-b"><b>${e(nombres[arriba])}</b>${avatar(j[arriba])}</div>
     ${modo === 'repeticion' ? '' : reloj(ultimaVista)}${herramientas}</div>`
    if (!enCurso && c.fase === 'seleccion' && modo !== 'repeticion')
      return `<div class="ar-combate ar-en-seleccion">${marcador}${enfrentamiento(c, s)}${pie(c, s, modo)}</div>`
    const lineas = c.pasos ? c.pasos.map((p) => frase(p, c)).filter(Boolean) : c.log.map((t) => explica(t, c, nombres))
    const turnos = `<details class="ar-turnos" ${turnosAbierto ? 'open' : ''}><summary><span class="ar-turnos-t">${ico('historial')}<b>Turnos</b><span>${e(fase)}</span></span><small>Contador y explicación de lo que ha pasado</small></summary>
      <div class="ar-turnos-c">${contador(c)}
      <div class="ar-log" role="log" aria-label="Qué ha pasado en el último turno">${lineas.map((t) => `<p class="ar-l-${iconoLinea(t)}">${e(t)}</p>`).join('')}</div></div></details>`
    // Mientras se ve el turno, el mando deja su sitio a lo que va pasando y al botón de saltar.
    const viendo = `<section class="ar-mando ar-viendo" aria-label="Turno en curso"><div class="ar-narra" role="log" aria-live="polite">${[...(repro?.dicho || [])].reverse().map((t) => `<p>${e(t)}</p>`).join('')}</div>${local('saltar', `${ico('flecha')}Saltar animación`, 'class="ar-sec"')}</section>`
    return `<div class="ar-combate"><div class="ar-pantalla" data-clave="${e(clave)}" ${altoPantalla ? `style="--ar-alto:${altoPantalla}px"` : ''}>${marcador}
     <div class="ar-tablero ${enCurso || (c.yo >= 0 && !['entre', 'fin'].includes(c.fase)) ? 'ar-con-mando' : ''}">
      <div class="ar-campo-b">${escenario(enCurso ? escenaInicial(c) : estadoFinal(c), c, clave, enCurso)}</div>
      <div class="ar-bajo">${enCurso ? viendo : mando(c, s) + salida(c, modo) + turnos}</div>
     </div></div>
     ${hojaCajon(c, arriba, s, 'ar-cajon-' + arriba)}${hojaCajon(c, abajo, s, 'ar-cajon-' + abajo)}
     ${enCurso ? '' : pie(c, s, modo)}</div>`
  }
  // Al acabar (o mirando a otros), los botones de salida van junto al campo, sin bajar la página.
  function salida(c, modo) {
    if (modo === 'repeticion') return ''
    if (c.fase === 'fin') return `<div class="ar-fila ar-fin-acc">${botonH('volver', `${ico('atras')}Volver a la sala`, '', 'class="go"')}${botonH('repeticion', `${ico('play')}Ver repetición`, c.id, 'class="ar-sec"')}</div>`
    return c.yo < 0 ? `<div class="ar-fila ar-fin-acc">${botonH('volver', `${ico('atras')}Dejar de observar`, '', 'class="ar-sec"')}</div>` : ''
  }
  function pie(c, s, modo) {
    if (modo === 'repeticion') return ''
    if (c.fase === 'fin' || c.yo < 0) return guia(s.cat)
    return `<div class="ar-extra">${info(
      'Compartir y rendición',
      '<p>Comparte este identificador solo con quien pueda observar</p><code>' +
        e(c.id) +
        '</code>' +
        boton('rendir', 'Rendirme', '', 'class="ar-sec ar-peligro"'),
    )}${guia(s.cat)}</div>`
  }
  function repeticion(s) {
    const { pasos, jugadores } = s.rep
    return `<div class="ar-rep"><div class="box ar-rep-barra">
     ${botonH('paso', `${ico('atras')}Anterior`, -1, 'class="ar-sec"')}
     <span class="ar-rep-n"><b>${s.paso + 1} / ${pasos.length}</b><span class="ar-medidor"><i style="width:${((s.paso + 1) / pasos.length) * 100}%"></i></span></span>
     ${local('auto', `${ico(auto ? 'pausa' : 'play')}${auto ? 'Pausar' : 'Reproducir'}`, `class="ar-sec" aria-pressed="${!!auto}"`)}
     ${botonH('paso', `Siguiente${ico('flecha')}`, 1, 'class="ar-sec"')}
     ${botonH('volver', `${ico('puerta')}Salir`, '', 'class="ar-sec"')}</div>
     ${combate({ ...pasos[s.paso], jugadores }, s, 'repeticion')}</div>`
  }
  function pintar(s) {
    ultimo = s
    let h
    if (s.pagina === 'acceso') h = entrada()
    else if (s.pagina === 'alta') h = alta(s)
    else if (s.pagina === 'combate') h = combate(s.estado.combate, s)
    else if (s.pagina === 'observar') h = combate(s.vista, s, 'observar')
    else if (s.pagina === 'repeticion') h = repeticion(s)
    else h = cabecera(s) + { jugar: portada, equipos, editor, social, clasificacion, perfil, ver }[s.pagina](s)
    if (s.pagina !== 'repeticion' && auto) pararAuto()
    return `<div class="ar-app" data-pagina="${s.pagina}">${h}</div>`
  }

  // ---------- Interacción local ----------
  const raiz = document.getElementById('arena')
  const $ = (q, b = raiz) => b?.querySelector(q)
  const $$ = (q, b = raiz) => [...(b?.querySelectorAll(q) || [])]
  let foco = null,
    auto = null,
    abierto = null // hoja de equipo abierta: sigue abierta aunque la página se repinte
  function repintar() {
    const app = $('.ar-app')
    if (!app || !ultimo) return
    const t = document.createElement('div')
    t.innerHTML = pintar(ultimo)
    // Los relojes conservan su texto hasta el próximo tic.
    const relojes = $$('[data-fin]', app)
    for (const z of $$('[data-fin]', t)) z.textContent = relojes.find((x) => x.dataset.fin === z.dataset.fin)?.textContent || ''
    const mia = $('.ar-pantalla', app),
      otra = $('.ar-pantalla', t)
    if (!escViva || !mia?.contains(escViva) || otra?.dataset.clave !== mia.dataset.clave || !$('.ar-escena', otra)) return app.replaceWith(t.firstElementChild)
    // Mismo combate: el campo no se toca y se cambia lo de alrededor.
    $('.ar-tablero', mia).className = $('.ar-tablero', otra).className
    for (const q of ['.ar-marcador', '.ar-bajo']) $(q, mia).replaceWith($(q, otra))
    $('.ar-rep-barra', app)?.replaceWith($('.ar-rep-barra', t))
    while (mia.nextSibling) mia.nextSibling.remove()
    while (otra.nextSibling) mia.parentElement.append(otra.nextSibling)
    montar()
  }
  function pararAuto() {
    clearInterval(auto)
    auto = null
  }
  // Sincroniza las tarjetas de modalidad con los campos reales del formulario.
  function sincronizarJugar() {
    const modo = $('[name="modo"]')
    if (!modo) return
    for (const b of $$('[data-ar="modo"]')) b.setAttribute('aria-pressed', b.dataset.v === modo.value)
    const inv = $('.ar-invitado')
    if (inv) inv.hidden = modo.value !== 'privado'
    const t = $('.ar-entrar-t')
    if (t)
      t.textContent = {
        ia: 'Jugar contra la IA',
        clasificatorio: 'Buscar combate clasificatorio',
        amistoso: 'Buscar combate',
        privado: 'Crear sala privada',
      }[modo.value]
    const res = $('.ar-resumen')
    const val = (k) => $(`[name="${k}"]`)?.selectedOptions?.[0]?.textContent || ''
    if (res) res.textContent = [val('modo'), val('liga'), val('hoja'), val('bo')].join(' · ')
  }
  function accionSel(i) {
    return $(`[name="accion${i}"]`)
  }
  function resumen(i) {
    const sel = accionSel(i),
      out = $(`[data-resumen="${i}"]`)
    if (!sel) return
    const v = sel.value
    if (out) out.textContent = v ? sel.selectedOptions[0].textContent : 'Sin elegir'
    const panel = $(`.ar-paso-p[data-i="${i}"]`)
    if (!panel) return
    for (const b of $$('[data-ar="mov"]', panel)) b.setAttribute('aria-pressed', v[0] === 'm' && v[1] === b.dataset.j)
    for (const b of $$('[data-ar="banco"]', panel)) b.setAttribute('aria-pressed', v === 'c' + b.dataset.n)
    const f = $(`[name="mega${i}"]`)
    if (f) {
      f.disabled = v[0] === 'c'
      if (f.disabled) f.checked = false
    }
    // Una misma reserva no puede entrar en los dos puestos.
    const otros = $$('[name^="accion"]').filter((x) => x !== sel).map((x) => x.value)
    for (const b of $$('[data-ar="banco"]', panel))
      if (!b.hasAttribute('title')) b.disabled = otros.includes('c' + b.dataset.n)
    const confirmar = $('.ar-relevos [data-accion="confirmar"]')
    if (confirmar) confirmar.disabled = !v || otros.includes('') || otros.includes(v)
    $$('.ar-paso-t').forEach((b) => b.classList.toggle('hecho', !!accionSel(b.dataset.v)?.value))
  }
  function verPaso(i, enfocar = false) {
    for (const p of $$('.ar-mando .ar-paso-p')) p.hidden = p.dataset.i !== String(i)
    for (const b of $$('.ar-paso-t')) b.setAttribute('aria-pressed', b.dataset.v === String(i))
    marcarActor(i)
    quitarDianas()
    if (enfocar) $(`.ar-paso-p[data-i="${i}"] .ar-mov`)?.focus({ preventScroll: true })
  }
  // Resalta en el campo el Pokémon al que estás dando la orden.
  function marcarActor(i) {
    const c = ultimo?.estado?.combate
    for (const el of $$('.ar-escena .ar-ordena')) el.classList.remove('ar-ordena')
    if (!c || c.yo < 0 || c.fase !== 'turno' || c.confirmado || repro || i == null) return
    for (const el of $$(`.ar-escena [data-lado="${c.yo}"][data-puesto="${i}"]`)) el.classList.add('ar-ordena')
  }
  function quitarDianas() {
    $$('.ar-diana').forEach((d) => d.remove())
    for (const o of $$('.ar-objetivos')) o.hidden = true
  }
  function ponAccion(i, v) {
    const sel = accionSel(i)
    if (!sel) return
    sel.value = v
    for (const campo of $$('[name^="accion"]')) resumen(campo.name.slice(6))
    quitarDianas()
    sonar('clic')
    if (!v) return
    const siguiente = $$('[name^="accion"]').find((x) => x !== sel && !x.value)
    if (siguiente && $('.ar-paso-t')) verPaso(siguiente.name.slice(6), true)
    else $('.ar-revision [data-accion="confirmar"]')?.focus({ preventScroll: true })
  }
  function elegirMov(i, j) {
    const c = ultimo?.estado?.combate
    if (!c || c.yo < 0) return
    const propio = c.lados[c.yo],
      rival = c.lados[1 - c.yo]
    const x = propio.equipo[propio.campo[i]],
      m = x.movs[j],
      a = { ...ultimo.cat.movimientos[m], objetivo: x.objetivos?.[j] || ultimo.cat.movimientos[m]?.objetivo }
    if (a.objetivo !== 'rival' && a.objetivo !== 'aliado') return ponAccion(i, 'm' + j)
    const lado = a.objetivo === 'rival' ? rival : propio,
      l = a.objetivo === 'rival' ? 1 - c.yo : c.yo
    const caja = $(`.ar-paso-p[data-i="${i}"] .ar-objetivos`)
    const lista = lado.campo
      .map((p, k) => (p === null || (a.objetivo === 'aliado' && String(k) === String(i)) ? null : [k, lado.equipo[p]]))
      .filter(Boolean)
    if (!lista.length) return
    if (lista.length === 1) return ponAccion(i, 'm' + j + lista[0][0])
    quitarDianas()
    caja.hidden = false
    $('.ar-objetivos-l', caja).innerHTML = lista
      .map(
        ([k, y]) =>
          `<button type="button" class="ar-obj" data-ar="obj" data-i="${i}" data-v="m${j}${k}" style="--t:${tipoDe(y.tipos).c}"><span class="ar-mini">${criatura(y)}</span><span><b>${e(y.nombre)}</b><small>${a.objetivo === 'rival' ? 'Rival' : 'Aliado'} · ${k ? 'derecha' : 'izquierda'} · ${y.vida} %${a.potencia ? ' · ' + palabraEf([].concat(y.tipos || []).reduce((m, t) => m * (ultimo.cat.tabla[a.tipo]?.[t] ?? 1), 1)) : ''}</small></span></button>`,
      )
      .join('')
    for (const [k] of lista) {
      const p = $(`.ar-escena .ar-puesto[data-lado="${l}"][data-puesto="${k}"]`)
      if (!p) continue
      p.insertAdjacentHTML(
        'beforeend',
        `<button type="button" class="ar-diana" data-ar="obj" data-i="${i}" data-v="m${j}${k}" tabindex="-1" aria-hidden="true"></button>`,
      )
    }
    $('.ar-obj', caja)?.focus({ preventScroll: true })
  }
  function abrirCajon(id) {
    const d = document.getElementById(id)
    if (!d) return (abierto = null)
    if (d.open) return
    abierto = id
    d.addEventListener('close', () => d.isConnected && (abierto = null), { once: true })
    if (d.showModal) d.showModal()
    else d.setAttribute('open', '')
  }
  const firma = (el) =>
    el.dataset.accion
      ? `[data-accion="${el.dataset.accion}"][data-valor="${CSS.escape(el.dataset.valor || '')}"]`
      : el.dataset.ar
        ? `[data-ar="${el.dataset.ar}"]${el.dataset.v !== undefined ? `[data-v="${CSS.escape(el.dataset.v)}"]` : ''}${el.dataset.i !== undefined ? `[data-i="${el.dataset.i}"]` : ''}${el.dataset.j !== undefined ? `[data-j="${el.dataset.j}"]` : ''}`
        : el.name
          ? `[name="${el.name}"]`
          : null
  if (raiz) {
    raiz.addEventListener(
      'click',
      (ev) => {
        const b = ev.target.closest('[data-accion],[data-ar],[name]')
        if (b) foco = { sel: firma(b), t: Date.now() }
        if (b?.getAttribute('aria-disabled') === 'true') {
          ev.stopPropagation()
          ev.preventDefault()
        }
      },
      true,
    )
    raiz.addEventListener('click', (ev) => {
      const pop = ev.target.closest('.ar-celda.ver')
      if (!pop) $$('.ar-celda.ver').forEach((x) => x.classList.remove('ver'))
      const b = ev.target.closest('[data-ar]')
      if (!b || b.disabled) return
      const { ar, v, i, j, n } = b.dataset
      if (ar === 'modo') {
        const sel = $('[name="modo"]')
        sel.value = v
        sel.dispatchEvent(new Event('change', { bubbles: true }))
        sincronizarJugar()
        sonar('clic')
      } else if (ar === 'avatar') {
        const sel = $('[name="avatar"]')
        if (sel) sel.value = v
        for (const x of $$('[data-ar="avatar"]')) x.setAttribute('aria-pressed', x === b)
      } else if (ar === 'paso') verPaso(v, true)
      else if (ar === 'mov') {
        if (b.dataset.largo) return delete b.dataset.largo
        elegirMov(i, Number(j))
      } else if (ar === 'obj' || ar === 'banco') ponAccion(i, ar === 'banco' ? (accionSel(i)?.value === 'c' + n ? '' : 'c' + n) : v)
      else if (ar === 'anular-obj') {
        quitarDianas()
        $(`.ar-paso-p:not([hidden]) .ar-mov`)?.focus()
      } else if (ar === 'saltar') saltar()
      else if (ar === 'cajon') abrirCajon(v)
      else if (ar === 'cerrar') b.closest('dialog')?.close()
      else if (ar === 'subir' || ar === 'bajar') {
        const k = Number(v),
          o = ar === 'subir' ? k - 1 : k + 1,
          l = ultimo.seleccion
        ;[l[k], l[o]] = [l[o], l[k]]
        foco = { sel: `[data-ar="${ar}"][data-v="${o}"]`, t: Date.now() }
        repintar()
      } else if (ar === 'vaciar') {
        ultimo.seleccion = []
        foco = { sel: '[data-accion="elegir"]', t: Date.now() }
        repintar()
      } else if (ar === 'anim') {
        pref.anim = v
        guardarPref()
        for (const x of $$('[data-ar="anim"]')) x.setAttribute('aria-pressed', x === b)
        const esc = $('.ar-escena')
        esc?.classList.toggle('ar-quieto', v === 'no')
        esc?.classList.toggle('ar-rapido', v === 'rapida')
        if (v === 'no') guiadas(esc).forEach((a) => a.finish())
      } else if (ar === 'sonido') {
        pref.sonido = v === '1'
        guardarPref()
        for (const x of $$('[data-ar="sonido"]')) x.setAttribute('aria-pressed', x === b)
        sonar('clic')
      } else if (ar === 'auto') {
        if (auto) pararAuto()
        else
          auto = setInterval(() => {
            if (repro) return
            const sig = $('[data-accion="paso"][data-valor="1"]')
            const s = ultimo
            if (!sig || !s?.rep || s.paso >= s.rep.pasos.length - 1) return pararAuto(), repintar()
            sig.click()
          }, 1000)
        repintar()
      }
    })
    raiz.addEventListener('click', (ev) => {
      const d = ev.target
      if (d.tagName === 'DIALOG') d.close()
    })
    raiz.addEventListener(
      'toggle',
      (ev) => {
        if (ev.target.classList?.contains('ar-turnos')) turnosAbierto = ev.target.open
      },
      true,
    )
    raiz.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && $('.ar-objetivos:not([hidden])')) {
        quitarDianas()
        $('.ar-paso-p:not([hidden]) .ar-mov')?.focus()
      }
    })
    raiz.addEventListener('change', (ev) => {
      const t = ev.target
      if (t.matches('[data-ar-escenario]')) {
        pref.escenario = t.value
        guardarPref()
        const esc = $('.ar-escena') || $('.ar-vs-cab')
        const c = ultimo?.estado?.combate || ultimo?.vista
        const nuevo = escenarioDe(c, c?.id || 'x')
        const fondo = $('.ar-fondo', esc)
        if (fondo) fondo.outerHTML = escena(nuevo, c?.id || 'x')
        if (esc?.dataset.escenario) esc.dataset.escenario = nuevo
        return
      }
      if (t.name === 'equipo') $('[name="liga"]').value = t.value ? 'personalizado' : 'aleatorio'
      if (t.name === 'liga' && t.value === 'aleatorio') $('[name="equipo"]').value = ''
      if (/^(modo|liga|hoja|bo|equipo)$/.test(t.name)) sincronizarJugar()
      if (/^accion\d$/.test(t.name)) resumen(t.name.slice(6))
      if (/^mega\d$/.test(t.name) && t.checked)
        for (const f of $$('[name^="mega"]')) if (f !== t) f.checked = false
    })
    // Mantener pulsado un ataque en pantallas táctiles muestra su ficha.
    let pulsado
    raiz.addEventListener('pointerdown', (ev) => {
      const b = ev.target.closest('.ar-mov')
      if (!b || ev.pointerType === 'mouse') return
      clearTimeout(pulsado)
      pulsado = setTimeout(() => {
        $$('.ar-celda.ver').forEach((x) => x.classList.remove('ver'))
        b.parentElement.classList.add('ver')
        b.dataset.largo = '1'
      }, 450)
    })
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) raiz.addEventListener(t, () => clearTimeout(pulsado))
    raiz.addEventListener('contextmenu', (ev) => {
      if (ev.target.closest('.ar-mov')) ev.preventDefault()
    })
    new MutationObserver(montar).observe(raiz, { childList: true })
    setInterval(() => {
      for (const z of $$('.ar-reloj')) {
        const [m, s] = ($('.ar-tiempo', z)?.textContent || '').split(':').map(Number)
        if (Number.isNaN(m) || Number.isNaN(s)) continue
        const seg = m * 60 + s,
          total = Number(z.dataset.total) || 60
        z.style.setProperty('--p', Math.max(0, Math.min(1, seg / total)))
        z.classList.toggle('urge', seg <= 10)
        // Si se acaba el tiempo para decidir, el turno se resume para poder dar la orden.
        if (repro && ultimaVista.yo >= 0 && !ultimaVista.confirmado && ['seleccion', 'turno', 'relevo'].includes(ultimaVista.fase) && seg <= Math.min(15, total / 3)) saltar()
      }
    }, 500)
  }
  // ---------- Vista de un vistazo ----------
  // La pantalla del combate (marcador, campo y mando) ocupa justo el alto visible, sin contar la barra de navegación.
  let altoMando = 0,
    vistaClave = null,
    altoPantalla = 0
  function ajustarAlto() {
    const p = $('.ar-pantalla')
    if (!p) {
      vistaClave = null
      return
    }
    const nav = document.getElementById('nav')
    let abajo = 0,
      arriba = 0
    if (nav && getComputedStyle(nav).display !== 'none') {
      const r = nav.getBoundingClientRect(),
        st = getComputedStyle(nav)
      // Barra fija abajo (móvil) o pegada arriba (ordenador).
      if (st.position === 'fixed' && r.top > innerHeight / 2) abajo = innerHeight - r.top + 6
      else if (st.position === 'fixed' || st.position === 'sticky') arriba = (parseFloat(st.top) || 0) + r.height + 8
    }
    arriba = Math.max(arriba, 6)
    // En una repetición, su barra de mandos va encima y también tiene que verse.
    const marco = p.closest('.ar-rep') || p
    const barra = Math.round(p.getBoundingClientRect().top - marco.getBoundingClientRect().top)
    const tumbado = innerHeight <= 520 && innerWidth > innerHeight
    altoPantalla = Math.max(tumbado ? 280 : 440, Math.round(innerHeight - abajo - arriba - 6 - barra))
    p.style.setProperty('--ar-alto', altoPantalla + 'px')
    p.style.setProperty('--ar-arriba', arriba + 'px')
    // La primera vez que se ve un combate, se coloca entero en pantalla.
    if (vistaClave !== p.dataset.clave) {
      vistaClave = p.dataset.clave
      requestAnimationFrame(() => {
        const top = marco.getBoundingClientRect().top + scrollY - parseFloat(p.style.getPropertyValue('--ar-arriba'))
        if (Math.abs(top - scrollY) > 4) scrollTo({ top, behavior: 'instant' })
      })
    }
  }
  addEventListener('resize', () => requestAnimationFrame(ajustarAlto))
  // Al girar el móvil, el combate vuelve a quedar entero en pantalla.
  matchMedia('(orientation: portrait)').addEventListener('change', () => (vistaClave = ''))
  function montar() {
    const app = $('.ar-app')
    if (foco && Date.now() - foco.t < 4000 && (!document.activeElement || document.activeElement === document.body)) {
      const x = foco.sel && $(foco.sel)
      if (x) x.focus({ preventScroll: true })
      foco = null
    }
    if (!app) return prepararEscena()
    const pag = app.dataset.pagina
    if (pag === 'jugar') {
      sincronizarJugar()
      const modo = $('[name="modo"]')
      if (modo?.value === 'clasificatorio' && !$('[name="turno"]')?.disabled)
        modo.dispatchEvent(new Event('change', { bubbles: true }))
    }
    $$('[name^="accion"]').forEach((x) => resumen(x.name.slice(6)))
    // En móvil el panel del turno mide lo mismo que el mando: el campo no salta.
    const bajo = $('.ar-bajo')
    if (bajo && !repro && ultimaVista?.fase === 'turno' && !ultimaVista.confirmado) {
      const t = $('.ar-turnos', bajo)
      altoMando = bajo.scrollHeight - (t?.open ? t.offsetHeight - t.firstElementChild.offsetHeight : 0)
    }
    if (bajo && altoMando) bajo.style.setProperty('--alto-mando', altoMando + 'px')
    ajustarAlto()
    prepararEscena()
    marcarActor($('.ar-paso-t[aria-pressed="true"]')?.dataset.v)
    if (abierto) abrirCajon(abierto)
  }

  // ---------- Estado de la escena ----------
  // El servidor manda el campo tal como estaba («antes») y la lista ordenada de pasos.
  // «escenaInicial» prepara ese punto de partida y «aplicar» añade un paso. Al acabar, coincide con el motor.
  // Los que están en el campo van por puesto («puestos»), porque con Ilusión dos pueden parecer el mismo.
  function escenaInicial(c) {
    const a = c.antes
    return {
      ...c,
      clima: a.clima,
      terreno: a.terreno,
      espacio: a.espacio,
      lados: c.lados.map((s, l) => ({
        ...s,
        cond: { ...a.lados[l].cond },
        puestos: a.lados[l].puestos.map((x) => x && { ...x }),
        vidas: [...a.lados[l].vidas],
      })),
    }
  }
  function aplicar(V, p) {
    const s = V.lados[p.l]
    if (p.k === 'entra' || p.k === 'revela') s.puestos[p.p] = { i: p.i }
    else if (p.k === 'permuta') s.puestos.reverse()
    else if (p.k === 'clima' || p.k === 'sigue') V.clima = p.clima
    else if (p.k === 'terreno') V.terreno = p.terreno
    else if (p.k === 'espacio') V.espacio = p.espacio
    else if (p.k === 'lado') s.cond = p.cond
    else if (p.k === 'modTodos') {
      for (const l of V.lados) for (const y of l.puestos) if (y) y.mod = {}
    } else if (p.k === 'sanaTodos') for (const y of s.puestos) if (y) y.estado = ''
    const x = s && p.p != null && s.puestos[p.k === 'permuta' ? 1 - p.p : p.p]
    if (!x) return
    if (p.x) Object.assign(x, p.x)
    for (const k of ['vida', 'ps', 'mod', 'vol', 'tipos']) if (p[k] !== undefined) x[k] = p[k]
    if (p.k === 'sufre') x.estado = p.estado
    else if (p.k === 'sana') x.estado = ''
    if (p.k === 'cae') {
      s.vidas[x.i] = 0
      s.puestos[p.p] = null
    }
  }

  // ---------- Reproductor del turno ----------
  // Reproduce los pasos del motor sobre una escena viva: la página puede repintarse alrededor sin cortarla.
  // Si llegan más turnos mientras tanto, esperan en la cola. Con la pestaña oculta se queda en pausa.
  let repro = null, // { clave, cola, c, V, saltar, cancelado }
    escViva = null // la escena que se conserva entre repintados del mismo combate
  const sinMovimiento = () => pref.anim === 'no' || menosMovimiento.matches
  const T_LEER = 640 // tiempo mínimo de lectura de una frase
  function encolar(c, clave) {
    // Rendirse no obliga a ver el resto del turno.
    if (repro && c.motivo === 'Rendición') repro.saltar = true
    if (repro) repro.cola.push(c)
    else repro = { clave, cola: [], c }
  }
  const guiadas = (el) => (el?.getAnimations?.({ subtree: true }) || []).filter((a) => !(a instanceof CSSAnimation) && !(a instanceof CSSTransition))
  const parar = (el) => guiadas(el).forEach((a) => a.cancel())
  // Nada queda colgado: ni efectos, ni textos, ni sprites a medio mover.
  function limpiar(esc) {
    if (!esc) return
    parar(esc)
    $('.ar-capa-fx', esc).replaceChildren()
    $('.ar-texto', esc).classList.remove('ver')
    for (const el of $$('.ar-actua', esc)) el.classList.remove('ar-actua')
  }
  function detener() {
    if (!repro) return
    repro.cancelado = true
    repro = null
    limpiar(escViva)
  }
  function saltar() {
    if (!repro) return
    repro.saltar = true
    guiadas(escViva).forEach((a) => a.finish())
  }
  // Coloca la escena viva en la página recién pintada y arranca lo que esté pendiente.
  function prepararEscena() {
    const nueva = $('.ar-escena')
    if (!nueva) {
      escViva = null
      return detener()
    }
    const clave = nueva.closest('.ar-pantalla').dataset.clave
    const c = repro ? repro.c : ultimaVista
    if (escViva && escViva.dataset.clave === clave) nueva.replaceWith(escViva)
    else escViva = nueva
    escViva.dataset.clave = clave
    if (!repro) return sincronizar(escViva, estadoFinal(c), c)
    if (!repro.V) correr(repro)
  }
  async function correr(r) {
    for (;;) {
      precargar(r.c)
      r.V = escenaInicial(r.c)
      r.saltar = false
      sincronizar(escViva, r.V, r.c, true)
      try {
        await reproducir(r, escViva)
      } catch (err) {
        // Un fallo al animar nunca deja el turno a medias: se enseña el resultado.
        console.error(err)
      }
      if (r.cancelado) return
      limpiar(escViva)
      if (!r.cola.length) break
      r.c = r.cola.shift()
      r.dicho = []
      repintar()
    }
    repro = null
    repintar()
  }
  // Las imágenes de quien entra o cambia de forma se piden antes, para que no salga un hueco.
  const pedidas = new Set()
  function precargar(c) {
    for (const p of c.pasos)
      if (p.x) {
        const lista = fotos({ ...p.x, nombre: c.lados[p.l].equipo[p.i].nombre }, p.l === (c.yo >= 0 ? c.yo : 0))
        if (!lista.length || pedidas.has(lista[0])) continue
        pedidas.add(lista[0])
        const im = new Image()
        im.onerror = () => lista.length && (im.src = lista.shift())
        im.src = lista.shift()
      }
  }
  // Nombre de un Pokémon en una frase. Se distingue al rival, que puede llevar el mismo.
  function nombrar(t, c, sinLado) {
    return t.replace(/⟦(\d)\.(\d)⟧/g, (_, l, i) => {
      const n = c.lados[l].equipo[i].nombre
      if (sinLado) return n
      if (c.yo >= 0) return +l === c.yo ? n : n + ' rival'
      return c.lados[1 - l].equipo.some((x) => x.nombre === n) ? n + ' de ' + c.jugadores[l].nombre : n
    })
  }
  const frase = (p, c) => (p.t ? explica(nombrar(p.t, c, p.k === 'entra'), c, c.jugadores.map((x) => x.nombre)) : '')
  const MOTIVO_PARA = { flinch: 'Retrocede', par: 'Paralizado', slp: 'Dormido', frz: 'Congelado', recharge: 'Recargando', attract: 'Enamorado', habilidad: 'Bloqueado' }
  const ESTADO_L = { veneno: ['Envenenado', 'Veneno'], tóxico: ['Muy envenenado', 'Veneno'], quemadura: ['Quemado', 'Fuego'], parálisis: ['Paralizado', 'Eléctrico'], sueño: ['Dormido', 'Psíquico'], congelación: ['Congelado', 'Hielo'] }

  async function reproducir(r, esc) {
    const { c, V } = r
    const capa = $('.ar-capa-fx', esc)
    const seguir = () => !r.cancelado && esc.isConnected
    let prisa = 1 // los golpes repetidos de un mismo movimiento van más seguidos
    const vel = () => (pref.anim === 'rapida' ? 1.8 : 1) * (r.cola.length ? 1.8 : 1) * prisa
    // Espera en tramos cortos: se puede saltar, cambia de velocidad al momento y se para si la pestaña no se ve.
    // No usa requestAnimationFrame: obligaría a redibujar el estadio entero en cada fotograma.
    const espera = (ms) =>
      new Promise((ok) => {
        let queda = ms,
          antes = performance.now()
        const tic = () => {
          const t = performance.now()
          if (!document.hidden) queda -= Math.min(200, t - antes) * vel()
          antes = t
          if (queda <= 2 || r.saltar || !seguir()) ok()
          else setTimeout(tic, document.hidden ? 250 : Math.min(60, queda / vel()))
        }
        setTimeout(tic, Math.min(60, ms / vel()))
      })
    const leer = (ms) => espera(Math.max(T_LEER, ms))
    const quieto = () => r.saltar || sinMovimiento()
    const mueve = (el, cuadros, ms, op = {}) => (el && !quieto() ? el.animate(cuadros, { duration: ms / vel(), ...op }) : null)
    const poner = () => sincronizar(esc, V, c, true)
    const paso = (p) => {
      aplicar(V, p)
      poner()
    }
    const sitio = (l, k) => $(`.ar-puesto[data-lado="${l}"][data-puesto="${k}"]`, esc)
    const hud = (l, k) => $(`.ar-placa[data-lado="${l}"][data-puesto="${k}"]`, esc)?.parentElement
    const sprite = (el) => el && $('.ar-sprite', el)
    // Centro del cuerpo en reposo (sin contar el movimiento que lleve en ese momento).
    const centro = (el) => {
      const h = el.offsetWidth * (parseFloat(getComputedStyle(el).getPropertyValue('--escala')) || 1)
      return { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight - h / 2, w: h }
    }
    const nodo = (clase, estilo, ms, html = '') => {
      const d = document.createElement('div')
      d.className = clase
      d.style.cssText = estilo
      d.innerHTML = html
      capa.append(d)
      if (ms) setTimeout(() => d.remove(), ms / vel())
      return d
    }
    const efecto = (fx, el, { n = 10, color, tam = 1, ms = 850 } = {}) => {
      if (!el || quieto()) return
      const { x, y, w } = centro(el)
      nodo('ar-fx ar-fx-' + fx, `left:${x}px;top:${y}px;--tam:${Math.max(56, w * tam)}px;--c:${color || '#fff'}`, ms, Array.from({ length: n }, (_, i) => `<i style="--i:${i};--n:${n}"></i>`).join(''))
    }
    const letrero = (txt, el, clase = '') => {
      if (!el || r.saltar) return
      const { x, y, w } = centro(el)
      const lugar = el.dataset.lado + el.dataset.puesto
      const otros = $$(`.ar-flota-t[data-lugar="${lugar}"]`, capa).length
      const d = nodo('ar-flota-t ' + clase, '', 1150)
      d.dataset.lugar = lugar
      d.textContent = txt
      const medio = d.offsetWidth / 2 + 6
      d.style.left = Math.max(medio, Math.min(esc.clientWidth - medio, x)) + 'px'
      d.style.top = Math.max(4, y - w / 2 - 14 - otros * 26) + 'px'
    }
    let dicho = ''
    const decir = (t) => {
      if (!t || t === dicho) return
      dicho = t
      const texto = $('.ar-texto', esc)
      texto.textContent = t
      texto.classList.add('ver')
      narrar(t)
    }
    const activar = (l, k) => {
      for (const el of $$('.ar-actua', esc)) el.classList.remove('ar-actua')
      if (l === undefined) return
      sitio(l, k)?.classList.add('ar-actua')
      hud(l, k)?.classList.add('ar-actua')
    }
    const golpear = (cuerpo, fuerte) =>
      mueve(cuerpo, [
        { transform: 'translateX(0)', filter: 'brightness(1)' },
        { transform: `translateX(${fuerte ? -13 : -7}px)`, filter: 'brightness(2.2)', offset: 0.2 },
        { transform: `translateX(${fuerte ? 11 : 6}px)`, filter: 'brightness(1)', offset: 0.45 },
        { transform: 'translateX(-4px)', filter: 'brightness(1.6)', offset: 0.7 },
        { transform: 'translateX(0)', filter: 'brightness(1)' },
      ], 420)
    // Del atacante a sus objetivos. Se resuelve en el momento del impacto.
    async function atacar(desde, blancos, { tipo, clase }, corto = false) {
      const t = tipoDe(tipo),
        a = sitio(...desde)
      const destinos = blancos.map(([l, k]) => sitio(l, k)).filter((el) => el && el !== a)
      if (!a || quieto()) return espera(quieto() ? 0 : 200)
      const o = centro(a)
      if (!destinos.length) {
        // Sobre sí mismo, su lado o todo el campo.
        efecto('aura', a, { n: 3, color: t.c, tam: 1.15 })
        mueve(sprite(a), [{ filter: 'brightness(1)' }, { filter: `brightness(1.5) drop-shadow(0 0 14px ${t.c})` }, { filter: 'brightness(1)' }], 520)
        return espera(corto ? 160 : 380)
      }
      if (clase === 'físico') {
        // Se lanza hacia el objetivo (o al centro si son varios) y vuelve mientras se ve el golpe.
        const d = destinos.map(centro)
        const x = (d.reduce((s, q) => s + q.x, 0) / d.length - o.x) * 0.74,
          y = (d.reduce((s, q) => s + q.y, 0) / d.length - o.y) * 0.74
        const ms = corto ? 380 : 620
        mueve(sprite(a), [
          { transform: 'translate(0,0)', easing: 'cubic-bezier(.5,0,.9,.4)' },
          { transform: `translate(${-x * 0.06}px,${-y * 0.06}px)`, offset: 0.16, easing: 'cubic-bezier(.6,0,.9,.6)' },
          { transform: `translate(${x}px,${y}px)`, offset: 0.46, easing: 'ease-out' },
          { transform: 'translate(0,0)' },
        ], ms)
        return espera(ms * 0.46)
      }
      if (!corto) mueve(sprite(a), [{ filter: 'brightness(1)' }, { filter: `brightness(1.6) drop-shadow(0 0 16px ${t.c})` }, { filter: 'brightness(1)' }], 520)
      const estado = clase === 'estado'
      if (destinos.length > 1) nodo('ar-onda-t', `left:${o.x}px;top:${o.y}px;--c:${t.c};--tam:${o.w}px`, 700)
      if (!corto) await espera(estado ? 90 : 150)
      const ms = corto ? 220 : 340
      for (const el of destinos) {
        const q = centro(el),
          dx = q.x - o.x,
          dy = q.y - o.y
        if (!estado) {
          const largo = Math.hypot(dx, dy)
          const rayo = nodo('ar-rayo', `left:${o.x}px;top:${o.y}px;width:${largo}px;--c:${t.c};rotate:${Math.atan2(dy, dx)}rad`, ms * 2.2)
          mueve(rayo, [{ transform: 'translateY(-50%) scaleX(0)', opacity: 0.2 }, { transform: 'translateY(-50%) scaleX(1)', opacity: 0.95, offset: 0.5 }, { transform: 'translateY(-50%) scaleX(1) scaleY(.2)', opacity: 0 }], ms * 2, { fill: 'both' })
        }
        for (let i = 0; i < (estado ? 1 : 3); i++) {
          const bola = nodo('ar-proyectil ar-fx-' + t.fx, `left:${o.x}px;top:${o.y}px;--c:${t.c}`, ms + i * 70 + 60)
          mueve(bola, [
            { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0.4 },
            { transform: `translate(calc(${dx}px - 50%),calc(${dy}px - 50%)) scale(${estado ? 0.9 : 1.15})`, opacity: 1 },
          ], ms, { delay: (i * 70) / vel(), easing: 'ease-in', fill: 'both' })
        }
      }
      return espera(ms)
    }
    // Lo que recibe cada objetivo. Los de un mismo ataque a varios van a la vez, como en el juego.
    function impacto(p) {
      const el = sitio(p.l, p.p),
        t = tipoDe(p.tipo)
      if (p.k === 'daño') {
        paso(p)
        efecto(t.fx, el, { n: 12, color: t.c })
        if (p.clase === 'físico') efecto('golpe', el, { n: 1, color: t.c, tam: 0.9, ms: 420 })
        golpear(sprite(el), p.crit)
        if (p.crit) {
          mueve($('.ar-sprites', esc), [{ transform: 'none' }, { transform: 'translate(-6px,3px)' }, { transform: 'translate(5px,-4px)' }, { transform: 'translate(-3px,2px)' }, { transform: 'none' }], 380)
          letrero('¡Golpe crítico!', el, 'crit')
        }
        if (p.ef) letrero(p.ef === 'muy eficaz' ? '¡Muy eficaz!' : 'Poco eficaz', el, p.ef === 'muy eficaz' ? 'eficaz' : 'poco')
        sonar(p.crit ? 'critico' : 'golpe')
      } else if (p.k === 'sustituto') {
        paso(p)
        efecto(t.fx, el, { n: 8, color: t.c })
        golpear($('.ar-muneco', el), false)
        letrero(p.roto ? 'Sustituto roto' : 'Sustituto', el, 'poco')
      } else if (p.k === 'protege') {
        paso(p)
        efecto('escudo', el, { n: 1, tam: 1.3, ms: 800 })
        letrero('Protegido', el, 'poco')
        sonar('escudo')
      } else if (p.k === 'inmune') {
        paso(p)
        letrero('No le afecta', el, 'poco')
      } else if (p.k === 'fallo') {
        paso(p)
        mueve(sprite(el), [{ transform: 'translateX(0)' }, { transform: `translateX(${el?.dataset.pos[0] === 'r' ? 18 : -18}px)` }, { transform: 'translateX(0)' }], 420)
        letrero('Falla', el, 'poco')
      }
    }
    const IMPACTO = ['daño', 'sustituto', 'protege', 'inmune', 'fallo']
    const esImpacto = (p) => IMPACTO.includes(p?.k) && !p.empieza

    const pasos = c.pasos
    let uso = null, // el movimiento en marcha
      yendo = new Set() // objetivos a los que ya ha llegado la animación y esperan su golpe
    for (let n = 0; n < pasos.length; n++) {
      if (!seguir()) return
      const p = pasos[n],
        el = p.p != null ? sitio(p.l, p.p) : null
      if (p.k === 'turno') {
        narrar(p.t)
        continue
      }
      if (r.saltar) {
        aplicar(V, p)
        if (p.t) narrar(frase(p, c))
        continue
      }
      if (['usa', 'golpes', 'cae', 'para', 'entra', 'sigue'].includes(p.k)) prisa = 1
      if (esImpacto(p)) {
        const grupo = [p]
        while (esImpacto(pasos[n + 1]) && !grupo.some((q) => q.l === pasos[n + 1].l && q.p === pasos[n + 1].p)) grupo.push(pasos[++n])
        // Golpes siguientes de un movimiento múltiple u objetivo que ha cambiado por el camino.
        if (p.k === 'daño' && !p.a) uso = null
        const falta = grupo.filter((q) => !yendo.has(q.l + '.' + q.p))
        if (uso && falta.length) prisa = 1.6
        if (uso && falta.length && p.k !== 'protege') await atacar([uso.l, uso.p], falta.map((q) => [q.l, q.p]), uso, true)
        for (const q of grupo) yendo.delete(q.l + '.' + q.p)
        if (r.saltar || !seguir()) {
          for (const q of grupo) aplicar(V, q), narrar(frase(q, c))
          continue
        }
        decir(grupo.map((q) => frase(q, c)).join(' '))
        for (const q of grupo) impacto(q)
        const sigue = esImpacto(pasos[n + 1])
        await (sigue && !quieto() ? espera(300) : leer(grupo.some((q) => q.crit || q.ef) ? 860 : 700))
        continue
      }
      if (p.k !== 'entra' || pasos[n + 1]?.k !== 'entra' || pasos[n + 1].l !== p.l || pasos[n + 1].p === p.p) decir(frase(p, c))
      switch (p.k) {
        case 'usa': {
          if (p.quieto && !p.t) break
          uso = p
          yendo = new Set()
          activar(p.l, p.p)
          await (p.t ? espera(sinMovimiento() ? T_LEER : 430) : 0)
          if (r.saltar || p.quieto) {
            paso(p)
            if (p.quieto) await espera(200)
            break
          }
          // Objetivos reales: los que dice el motor o, si no, los que reciben algo a continuación.
          let blancos = p.obj || []
          const golpeados = []
          for (let k = n + 1; pasos[k] && !['usa', 'para', 'entra', 'sigue', 'turno', 'final'].includes(pasos[k].k); k++)
            if (esImpacto(pasos[k]) && (pasos[k].k !== 'daño' || (pasos[k].a && pasos[k].a[0] === p.l && pasos[k].a[1] === p.p))) golpeados.push([pasos[k].l, pasos[k].p])
          if (golpeados.length) blancos = [...blancos.filter(([l, k]) => V.lados[l]?.puestos[k]), ...golpeados].filter(([l, k], i, t) => t.findIndex((z) => z[0] === l && z[1] === k) === i)
          paso(p)
          blancos = blancos.filter(([l, k]) => V.lados[l].puestos[k])
          yendo = new Set(blancos.map((b) => b.join('.')))
          await atacar([p.l, p.p], blancos, p)
          if (p.clase === 'estado' && !golpeados.length) for (const [l, k] of blancos) if (l !== p.l || k !== p.p) efecto('aura', sitio(l, k), { n: 2, color: tipoDe(p.tipo).c })
          break
        }
        case 'entra': {
          // Si había alguien, primero se retira.
          const entran = [p]
          while (pasos[n + 1]?.k === 'entra' && pasos[n + 1].l === p.l && !entran.some((q) => q.p === pasos[n + 1].p)) entran.push(pasos[++n])
          if (entran.length > 1) {
            const [a, b] = entran.map((q) => c.lados[q.l].equipo[q.i].nombre)
            decir(`Salen al campo ${a} ${/^h?i(?!e)/i.test(b) ? 'e' : 'y'} ${b} (${ladoDe(c, p.l)}).`)
          }
          activar()
          uso = null
          const salen = entran.filter((q) => V.lados[q.l].puestos[q.p]).map((q) => sitio(q.l, q.p))
          if (salen.length) {
            for (const s of salen) mueve(sprite(s), [{ transform: 'scale(1)', opacity: 1, filter: 'brightness(1)' }, { transform: 'scale(.15)', opacity: 0, filter: 'brightness(3)' }], 300, { fill: 'forwards', easing: 'ease-in' })
            await espera(300)
          }
          for (const q of entran) aplicar(V, q)
          poner()
          for (const q of entran) {
            const z = sitio(q.l, q.p)
            efecto('entra', z, { n: 12 })
            mueve(sprite(z), [{ transform: 'scale(.15)', opacity: 0, filter: 'brightness(3)' }, { transform: 'scale(1.06)', opacity: 1, filter: 'brightness(1.6)', offset: 0.65 }, { transform: 'scale(1)', filter: 'brightness(1)' }], 460, { easing: 'ease-out' })
          }
          sonar('entra')
          await leer(720)
          break
        }
        case 'revela':
        case 'forma': {
          const mega = p.mega
          efecto('forma', el, { n: mega ? 14 : 8, ms: 900 })
          mueve(sprite(el), [{ filter: 'brightness(1)', transform: 'scale(1)' }, { filter: 'brightness(4) saturate(0)', transform: 'scale(1.08)' }], mega ? 420 : 260, { fill: 'forwards' })
          await espera(mega ? 420 : 260)
          parar(sprite(el))
          paso(p)
          mueve(sprite(sitio(p.l, p.p)), [{ filter: 'brightness(4)', transform: 'scale(1.08)' }, { filter: 'brightness(1)', transform: 'scale(1)' }], 380)
          letrero(mega ? 'Megaevolución' : p.transforma ? 'Transformación' : 'Cambia de forma', sitio(p.l, p.p), 'habilidad')
          sonar('forma')
          await leer(mega ? 900 : 700)
          break
        }
        case 'permuta': {
          const a = sitio(p.l, 0),
            b = sitio(p.l, 1)
          if (a && b) {
            const d = b.offsetLeft - a.offsetLeft
            mueve(sprite(a), [{ transform: 'translateX(0)' }, { transform: `translateX(${d}px)` }], 380, { fill: 'forwards', easing: 'ease-in-out' })
            mueve(sprite(b), [{ transform: 'translateX(0)' }, { transform: `translateX(${-d}px)` }], 380, { fill: 'forwards', easing: 'ease-in-out' })
            await espera(380)
          }
          paso(p)
          await leer(400)
          break
        }
        case 'herido': {
          paso(p)
          const t = tipoDe(p.tipo)
          efecto(t.fx, el, { n: 8, color: t.c })
          golpear(sprite(el), false)
          await leer(720)
          break
        }
        case 'cura':
          paso(p)
          if (p.reparte) efecto('aura', el, { n: 2, color: '#ff9ad5' })
          else efecto('cura', el, { n: 10 })
          if (p.t && !p.reparte) letrero('Recupera PS', el, 'cura')
          sonar('cura')
          await (p.t ? leer(700) : espera(350))
          break
        case 'cae':
          sonar('cae')
          mueve(sprite(el), [
            { transform: 'none', opacity: 1, filter: 'brightness(1)' },
            { transform: 'translateY(4%)', opacity: 1, filter: 'brightness(1.8) grayscale(.6)', offset: 0.25 },
            { transform: 'translateY(38%) scaleY(.45)', opacity: 0, filter: 'grayscale(1) brightness(.5)' },
          ], 620, { fill: 'forwards', easing: 'ease-in' })
          mueve(hud(p.l, p.p), [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], 620, { fill: 'forwards' })
          await leer(620)
          paso(p)
          await espera(180)
          break
        case 'mod': {
          paso(p)
          if (p.v) {
            efecto(p.v > 0 ? 'sube' : 'baja', el, { n: 8, ms: 800 })
            letrero((p.v > 0 ? '▲ ' : '▼ ') + p.que + (Math.abs(p.v) > 1 ? ' ×' + Math.abs(p.v) : ''), el, p.v > 0 ? 'sube' : 'baja')
          }
          await (p.t ? leer(600) : 0)
          break
        }
        case 'sufre': {
          paso(p)
          const [nombre, t] = ESTADO_L[p.estado] || [p.estado, 'Normal']
          efecto(tipoDe(t).fx, el, { n: 10, color: tipoDe(t).c })
          letrero(nombre, el, 'estado')
          await leer(720)
          break
        }
        case 'para':
          activar(p.l, p.p)
          uso = null
          paso(p)
          if (p.motivo === 'par') efecto('electricidad', el, { n: 6 })
          mueve(sprite(el), [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], 320)
          letrero(MOTIVO_PARA[p.motivo] || 'No puede actuar', el, 'poco')
          await leer(720)
          break
        case 'falla':
        case 'resiste':
          paso(p)
          letrero(p.k === 'falla' ? 'Falla' : 'Lo evita', el, 'poco')
          await leer(660)
          break
        case 'protege':
          paso(p)
          if (p.equipo) for (const k of [0, 1]) efecto('escudo', sitio(p.l, k), { n: 1, tam: 1.3, ms: 800 })
          else efecto('escudo', el, { n: 1, tam: 1.3, ms: 800 })
          sonar('escudo')
          await leer(660)
          break
        case 'activa':
          paso(p)
          letrero(p.que, el, 'habilidad')
          await (p.t ? leer(680) : 0)
          break
        case 'efecto':
        case 'prepara':
          paso(p)
          if (p.empieza || p.k === 'prepara') efecto('aura', el, { n: 2, color: tipoDe(p.tipo || 'Psíquico').c })
          if (p.que && p.empieza) letrero(p.que[0].toUpperCase() + p.que.slice(1), el, 'estado')
          await (p.t ? leer(680) : 0)
          break
        case 'clima':
        case 'terreno':
        case 'espacio':
          paso(p)
          await leer(p[p.k] ? 950 : 700)
          break
        case 'lado':
          paso(p)
          if (p.empieza) for (const k of [0, 1]) efecto('aura', sitio(p.l, k), { n: 2, color: '#9fe8ff', tam: 1.2 })
          await (p.t ? leer(720) : 0)
          break
        case 'final':
          await espera(350)
          paso(p)
          $('.ar-final', esc)?.classList.add('ver')
          sonar(c.yo < 0 || p.l == null || p.l === c.yo ? 'victoria' : 'derrota')
          await espera(1100)
          break
        default:
          paso(p)
          await (p.t ? leer(640) : 0)
      }
    }
    // Fin del turno: nada queda colgado.
    poner()
    if (!r.saltar) await espera(180)
  }
  // Lo que va pasando, junto al campo: lo último arriba.
  function narrar(t) {
    const lista = $('.ar-narra')
    if (!lista || !t) return
    repro.dicho = [...(repro.dicho || []), t]
    lista.insertAdjacentHTML('afterbegin', `<p>${e(t)}</p>`)
    lista.scrollTop = 0
  }

  // Partidas guardadas antes de que el servidor enviara los pasos: se deducen del registro de texto.
  function pasosAntiguos(c, previa) {
    const antes = estadoFinal(previa)
    const lados = antes.lados.map((s) => ({ campo: s.campo, cond: s.cond || {}, puestos: s.puestos.map((x) => x && { ...x }), vidas: s.vidas }))
    const quien = lados.map((s) => s.puestos.map((x) => x?.i))
    const donde = (n, evita) => {
      const l = [0, 1].flatMap((z) => [0, 1].map((k) => [z, k])).filter(([z, k]) => quien[z][k] != null && c.lados[z].equipo[quien[z][k]].nombre === n)
      const x = l.find(([z]) => z !== evita) || l[0]
      return x ? { l: x[0], p: x[1], i: quien[x[0]][x[1]] } : null
    }
    let usa = null
    const pasos = c.log.map((t) => {
      let m
      const con = (k, n, extra = {}, evita) => {
        const d = donde(n, evita)
        return d ? { k, t, ...d, ...extra } : { k: 'texto', t }
      }
      if ((m = t.match(/^Entra (.+) · lado (\d)$/))) {
        const l = +m[2] - 1,
          i = c.lados[l].equipo.findIndex((x) => x.nombre === m[1])
        let p = c.lados[l].campo.indexOf(i)
        if (p < 0) p = Math.max(0, quien[l].findIndex((x) => x == null))
        quien[l][p] = i
        return { k: 'entra', t, l, p, i, x: { ...c.lados[l].equipo[i], vida: c.lados[l].equipo[i].vida || 100 } }
      }
      if ((m = t.match(/^(.+) usa (.+)$/))) {
        const d = ultimo?.cat?.movimientos?.[m[2]] || {}
        usa = con('usa', m[1], { mov: m[2], tipo: d.tipo, clase: d.clase, obj: [] })
        return usa
      }
      const danio = { tipo: usa?.tipo, clase: usa?.clase }
      if ((m = t.match(/^(.+) recibe daño( crítico)?( muy eficaz| poco eficaz)?$/))) return con('daño', m[1], { crit: !!m[2], ef: m[3]?.trim(), ...danio }, usa?.l)
      if ((m = t.match(/^(.+) cae$/))) {
        const x = con('cae', m[1])
        if (x.k === 'cae') quien[x.l][x.p] = null
        return x
      }
      if ((m = t.match(/^(.+) se protege$/))) return con('protege', m[1])
      if ((m = t.match(/^(.+) es inmune$/))) return con('inmune', m[1], {}, usa?.l)
      if ((m = t.match(/^Fallo frente a (.+)$/))) return con('fallo', m[1], {}, usa?.l)
      if ((m = t.match(/^(.+) sufre (.+)$/))) return con('sufre', m[1], { estado: m[2] }, usa?.l)
      if ((m = t.match(/^(.+) megaevoluciona en (.+)$/))) return con('forma', m[1], { mega: true })
      if ((m = t.match(/^(.+) activa (.+)$/))) return con('activa', m[1], { que: m[2] })
      if ((m = t.match(/^(.+) recupera PS$/))) return con('cura', m[1])
      if ((m = t.match(/^(.+) (sube|baja) (.+?)( mucho| al máximo)?$/))) return con('mod', m[1], { v: m[2] === 'sube' ? 1 : -1, que: m[3] })
      if ((m = t.match(/^(.+) pierde PS por (.+)$/))) return con('herido', m[1])
      if ((m = t.match(/^(.+) (retrocede|no puede actuar)$/))) return con('para', m[1], { motivo: m[2] === 'retrocede' ? 'flinch' : 'par' })
      if ((m = t.match(/ · (Empate|Gana el lado (\d))$/))) return { k: 'final', t, l: m[2] ? +m[2] - 1 : undefined }
      return { k: /^Turno \d+$/.test(t) ? 'turno' : 'texto', t }
    })
    // La vida intermedia no se guardaba: cada uno llega a su valor final en su último cambio.
    const vistos = new Set()
    for (const p of [...pasos].reverse()) {
      const k = p.l + '.' + p.i
      if (p.k === 'cae') vistos.add(k + 'x')
      if (['daño', 'herido', 'cura'].includes(p.k) && !vistos.has(k)) {
        vistos.add(k)
        p.vida = vistos.has(k + 'x') ? 0 : c.lados[p.l].equipo[p.i].vida
      }
      if (p.k === 'forma') p.x = c.lados[p.l].equipo[p.i]
    }
    return { ...c, pasos, antes: { clima: antes.clima, terreno: antes.terreno, espacio: antes.espacio, lados } }
  }
  return { pintar, carga, boton, e, aCombate, escena, escenaInicial, aplicar }
})()
