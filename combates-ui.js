// Interfaz visual de Combates. Solo pinta HTML a partir del estado que entrega combates.js
// y añade interacción local (elegir ataque y objetivo, cajones, ajustes y animaciones).
// Las acciones que hablan con el servidor siguen pasando por los botones data-accion.
const VistaArena = (() => {
  const e = (x) =>
    String(x ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    )
  // Idioma: T`…` busca la frase entera en el idioma elegido y nom(clase, nombre) da el nombre de un Pokémon, ataque, objeto…
  // Los textos sueltos los traduce la página al pintarse. Lo que lleva data-nt no se toca: nombres de jugadores y equipos
  // y lo que aquí ya se pinta traducido, como la narración.
  // Sin la página (en las pruebas) todo queda en español.
  const T = (s, ...v) => (window.IdiomaCombates ? IdiomaCombates.T(s, ...v) : s.reduce((a, b, i) => a + v[i - 1] + b))
  // Un nombre ya traducido va entre marcas invisibles que la página quita al pintarlo: así «Sol», que en francés es el tipo Tierra, no se traduce otra vez.
  const nom = (k, t) => {
    const n = window.IdiomaCombates?.nombre(k, t, 2)
    return n ? '\u2063' + n + '\u2063' : t
  }
  const sinMarca = (t) => t.replace(/\u2063/g, '')
  const nomP = (t) => nom('P', t)
  // En los sitios estrechos se quita la aclaración entre paréntesis: el dibujo ya dice qué forma es, y la ficha lleva el nombre entero.
  const nomC = (t) => nomP(t)?.replace(/ ?\([^)]*\)/, '')
  const desc = (k, t, si) => window.IdiomaCombates?.nombre(k, t, 1) || si
  const rotulo = (el, t) => el.setAttribute('aria-label', t.replace(/\u2063/g, ''))
  const traducir = (el) => el && window.IdiomaCombates?.pinta(el)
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
  const oculto = (t) => `<span class="ar-sr">${e(t)}</span>`
  // El modo de combate se llama «liga» en el servidor. «modo» es contra quién se juega.
  const nombreLiga = ModosArena.nombre
  const { PUBLICO } = ModosArena
  const INVITADO = !PUBLICO // sin cuentas: solo un nombre (ver combates.js)
  const nombreModo = (m) =>
    ({ ...(PUBLICO ? { clasificatorio: 'Por puntos', amistoso: 'Sin puntos' } : { clasificatorio: '', amistoso: '' }), privado: 'Con un amigo', ia: 'Contra la máquina' })[
      m
    ] ?? m
  const menu = [
    ['jugar', 'Jugar', 'espadas'],
    ['equipos', 'Equipos', 'equipos'],
    ...(PUBLICO ? [['clasificacion', 'Top 100', 'trofeo']] : []),
    ...(INVITADO ? [] : [['social', 'Amigos', 'amigos']]),
    ['perfil', INVITADO ? 'Tu entrenador' : 'Perfil', 'perfil'],
    ...(PUBLICO ? [['ver', 'En vivo', 'ojo']] : []),
  ]
  const claves = ['PS', 'Ataque', 'Defensa', 'At. esp.', 'Def. esp.', 'Velocidad']
  const cortas = { 1: 'Atq', 2: 'Def', 3: 'AtE', 4: 'DfE', 5: 'Vel', puntería: 'Prec', evasión: 'Eva' }

  // Las tres maneras de ver un combate, en cualquier aparato: [clave, nombre, corto para el botón, explicación].
  const VISTAS = [
    ['2d', '2D', '2D', 'La de siempre. Ligera y rápida.'],
    ['zafiro', 'Campo Libre', 'Campo', '3D al aire libre, con vista de siempre.'],
    ['revolution', 'Gran Coliseo', 'Coliseo', '3D en un gran estadio, con cámara de cine.'],
  ]
  // Los campos de cada manera de verlo: [clave, nombre]. Los del 3D son los de movil.js (LUGARES) y pc.js (ESCENARIOS); los del 2D salen de CampoArena.
  const SITIOS = {
    zafiro: [['bosque', 'Claro del bosque'], ['pradera', 'Pradera'], ['canon', 'Cañón'], ['otono', 'Bosque de otoño'], ['nieve', 'Monte nevado'], ['playa', 'Costa de coral'], ['cueva', 'Gruta de cristal'], ['agua', 'Lago subterráneo'], ['liga', 'Sala de la Liga']],
    revolution: [['neon', 'Coliseo nocturno'], ['planeta', 'Coliseo planetario'], ['piedra', 'Ruinas al atardecer'], ['marea', 'Cúpula Submarina'], ['fragua', 'Fragua de Lava']],
  }

  // ---------- Preferencias guardadas en este navegador ----------
  const AJ = 'ec-combates-ajustes'
  const VISTA_INICIAL = 'revolution'
  const menosMovimiento = matchMedia('(prefers-reduced-motion: reduce)')
  // Ritmo del turno: [nombre, velocidad de los movimientos, cuánto se alargan las pausas para leer].
  const RITMOS = { lenta: ['Tranquilo', 0.72, 2], normal: ['Normal', 0.95, 1.35], rapida: ['Rápido', 1.8, 1], no: ['Sin animación', 1, 1.5] }
  // Con las animaciones del aparato apagadas, el combate se mueve pero la cámara no tiembla ni vuela, hasta que se elija un ritmo a mano.
  const enCalma = () => menosMovimiento.matches && !pref.animE
  const pref = (() => {
    let p = {}
    try {
      p = JSON.parse(localStorage.getItem(AJ)) || {}
    } catch {}
    return {
      // El combate se mueve siempre, salvo que se elija «Sin animación» aquí. Antes, quien tenía apagadas las animaciones de Windows veía el combate parado
      // y se le guardaba «no» sin haberlo elegido: animE dice que la elección es suya.
      anim: p.animE && RITMOS[p.anim] ? p.anim : p.anim === 'rapida' ? 'rapida' : p.anim === 'no' && !menosMovimiento.matches ? 'no' : 'lenta',
      animE: !!p.animE,
      musica: p.musica !== false,
      efectos: p.efectos !== false,
      vibra: p.vibra !== false,
      zoom: p.zoom !== false, // la cámara se acerca al atacar y al megaevolucionar
      letras: !!p.letras, // textos grandes
      vol: [0.45, 1, 1.5].includes(p.vol) ? p.vol : 1,
      camara: p.camara !== false, // cámara viva del Gran Coliseo: si no pasa nada, enseña a los Pokémon, a los entrenadores y la grada
      escenario: p.escenario || 'auto',
      sitios: { zafiro: 'auto', revolution: 'auto', ...p.sitios },
      velRep: [0.5, 1, 2, 4].includes(p.velRep) ? p.velRep : 1,
      // Conserva una vista ya elegida para recuperar una partida interrumpida.
      // Al entrar de nuevo en el menú Jugar, se selecciona Gran Coliseo.
      vista: VISTAS.some(([v]) => v === p.vista) ? p.vista : VISTA_INICIAL,
    }
  })()
  const ponLetras = () => document.documentElement?.classList?.toggle('ar-letras', pref.letras)
  ponLetras()
  let pendienteVistaInicial = true
  const guardarPref = () => {
    try {
      localStorage.setItem(AJ, JSON.stringify(pref))
    } catch {}
  }

  // ---------- Combate en 3D ----------
  // Todo lo del 3D está en combate3d/ y no se descarga hasta que se pide. Aquí solo se le avisa de lo que pasa.
  let D3 = null, // el puente (combate3d/puente.js), cuando está cargado
    pide3 = null
  const en3 = (esc) => !!esc && !!D3?.viva(esc)
  const cargar3 = () =>
    (pide3 ||= import('./combate3d/puente.js?v=campo31')
      .then((m) => m.crear({ ...window.PRUEBA3D, quieto: () => pref.anim === 'no', calma: enCalma, paseo: () => pref.camara && !enCalma(), zoom: () => pref.zoom, sitio: (v) => (SITIOS[v]?.some(([k]) => k === pref.sitios[v]) ? pref.sitios[v] : ''), suena: (k, mon) => (sonar(k), ['sale', 'mega', 'ilusion', 'copia'].includes(k) ? gritar(mon) : k === 'cae' && gritar(mon, { grave: 0.72, vol: 0.24 })), imagenes: IMG.p, avisa: avisar, alApagar: apagado3, aligera: aligerar3, alListo: () => quitarCarga3() }))
      .then((d) => ((D3 = d), window.PRUEBA3D && (window.PRUEBA3D.puente = d), d))
      .catch((err) => {
        console.error(err)
        pide3 = null
        apagado3()
        avisar('No se ha podido abrir el 3D: sigues en 2D.')
      }))
  const es3 = () => pref.vista !== '2d'
  // Viéndolo en 3D no se descarga lo que solo se ve en 2D (el Pokémon de espaldas, el fondo y los dibujos de los ataques): sus imágenes esperan dormidas y se piden si se pasa a 2D.
  const duerme = (h) => (es3() ? h.replace(/ (src|srcset)="/g, ' data-$1="') : h)
  function despierta2() {
    if (es3() || !escViva) return
    for (const x of escViva.querySelectorAll('[data-srcset],[data-src]')) for (const k of ['srcset', 'src']) if (x.dataset[k]) (x[k] = x.dataset[k]), delete x.dataset[k]
    AnimArena.cargar().then(precargarMovs)
  }
  function marcar3() {
    for (const x of $$('.ar-sitios')) x.outerHTML = sitios()
    resumenPliegues()
    for (const b of $$('[data-ar="juego3"]')) b.setAttribute('aria-pressed', b.dataset.v === pref.vista)
    for (const b of $$('.ar-b-3d[data-ar="vistas"]')) (b.textContent = VISTAS.find((x) => x[0] === pref.vista)[2]), (b.dataset.v = pref.vista)
  }
  // Mientras se prepara el campo elegido no se enseña otro: una portada suya lo tapa todo, y el combate no arranca hasta que se ve y acaba la entrada.
  let carga3 = null
  function ponerCarga3(v) {
    if (carga3?.dataset.v === v) return
    quitarCarga3(true)
    const d = (carga3 = document.createElement('div'))
    d.className = 'ar-carga3'
    d.dataset.v = v
    d.setAttribute('role', 'status')
    d.innerHTML = `<i></i><b data-nt>${VISTAS.find((x) => x[0] === v)[1]}</b><span>${T`Preparando el campo…`}</span>`
    document.body.append(d)
    // Si algo tarda demasiado, nunca se queda tapado.
    d._t = setTimeout(() => carga3 === d && quitarCarga3(), 15000)
  }
  function quitarCarga3(ya) {
    const d = carga3
    carga3 = null
    if (!d) return
    clearTimeout(d._t)
    if (ya) return d.remove()
    d.classList.add('fuera')
    setTimeout(() => d.remove(), 450)
  }
  const lista3 = async (r) => {
    const t = performance.now()
    while (es3() && !r.saltar && !r.cancelado && performance.now() - t < 20000 && (carga3 || escViva?.classList.contains('ar-vuela'))) await new Promise((ok) => setTimeout(ok, 60))
  }
  function apagado3(esc) {
    quitarCarga3()
    pref.vista = '2d'
    guardarPref()
    marcar3()
    despierta2()
    if (esc?.isConnected) CampoArena.recolocar(esc), marcarCampo()
  }
  // El aparato no llega a mover el Gran Coliseo ni en calidad baja: sigue en Campo Libre, que es mucho más ligero.
  function aligerar3() {
    ponerVista('zafiro')
    avisar('Tu aparato va justo con el Gran Coliseo: te pasamos a Campo Libre.')
  }
  function ponerVista(v) {
    if (v === pref.vista) return
    pref.vista = v
    guardarPref()
    marcar3()
    if (!escViva?.isConnected) return
    ponerMusica(escViva)
    despierta2()
    if (!es3()) return D3?.apaga()
    precargar3(vistaActual())
    escena3(escViva)
  }
  // Monta el 3D sobre la escena que se está viendo y lo deja como va el combate.
  function escena3(esc) {
    const v = pref.vista
    if (!es3() || !esc?.isConnected || (en3(esc) && D3.estilo() === v)) return
    ponerCarga3(v)
    if (!D3?.lista(v))
      return void cargar3()
        .then(() => D3?.prepara(v))
        .then(() => D3?.lista(v) && escena3(escViva))
        .catch((err) => (console.error(err), D3.apaga(), apagado3(), avisar('No se ha podido abrir el 3D: sigues en 2D.')))
    try {
      D3.monta(esc, v, (repro ? repro.c : ultimaVista)?.id)
    } catch (err) {
      console.error(err)
      return D3.apaga('No se ha podido abrir el 3D: sigues en 2D.')
    }
    const c = repro ? repro.c : ultimaVista
    if (c) estado3(esc, repro?.V || estadoFinal(c), c, false)
    marcarCampo()
  }
  const estado3 = (esc, V, c, vivo) => D3.estado(esc, V, c, filas(c).flatMap(([l, f]) => [0, 1].map((k) => [f + k, disfrazado(ocupante(V, l, k))])), vivo, Object.fromEntries(filas(c).map(([l, f]) => [f, { l, avatar: c.jugadores[l].avatar, nombre: nomJ(c, l) }])))
  // Los doce del combate se van bajando mientras se eligen los cuatro. Primero, los que están en el campo.
  function precargar3(c) {
    if (!es3() || !c?.lados) return
    const id = (x) => x.especieId || x.nombre
    cargar3().then(() => D3?.prepara(pref.vista).catch(() => {})) // el propio campo, también desde que se eligen los cuatro
    cargar3().then(() => D3?.precarga(c.lados.flatMap((l) => (l.campo || []).map((n) => l.equipo[n]).filter(Boolean).map(id)), c.lados.flatMap((l) => l.equipo.map(id)), pref.vista))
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
    lapiz: '<path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8 18.500zM14 6.500l3.500 3.500"/>',
    medalla: '<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 3 12 9l3.5-6M12 12v5"/>',
    aviso: '<path d="M12 3 2.500 20h19ZM12 9v5M12 17h.01"/>',
    visto: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    deshacer: '<path d="M9 7 4 12l5 5M4 12h10a5.500 5.500 0 0 1 0 11h-2" transform="translate(0 -3)"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    candado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    bombilla: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.7.500 1 1.200 1 2.100h5c0-.900.3-1.600 1-2.100A6 6 0 0 0 12 3Z"/>',
    inicio: '<path d="M6 5v14M19 6l-9 6 9 6z"/>',
    final: '<path d="M18 5v14M5 6l9 6-9 6z"/>',
    compartir: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.3 10.7 7.400-4.300M8.3 13.3l7.400 4.300"/>',
    historial: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1M3.5 4v4.5H8M12 8v4.5l3 2"/>',
  }
  const ico = (k, cls = '') =>
    `<svg class="ar-ico ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONO[k] || ''}</svg>`
  // Reserva por si no carga el icono original de un tipo (ver icoTipo).
  const GLIFO = {
    Normal: '<circle cx="12" cy="12" r="6.5" fill="none" stroke="currentColor" stroke-width="4"/>',
    Fuego: '<path d="M12.500 2c.8 4-3.800 5.600-3.800 10 0 1 .3 1.900.8 2.600-1.600-.6-2.600-2-2.700-3.800C4.900 12.500 4 14.300 4 16.200 4 19.700 7.600 22 12 22s8-2.600 8-6.800C20 9.500 14.500 7.500 12.500 2Z"/>',
    Agua: '<path d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13Z"/>',
    Eléctrico: '<path d="M14.500 1.500 4.500 14h6l-2 8.500L19.500 9.500h-6.500Z"/>',
    Planta: '<path d="M20.500 3.500C9 3 3.500 8.500 4.500 16.500L2.500 20l1.700 1.500 2.600-3C15.500 20 21 14 20.500 3.500ZM8 15.500c2-3.500 5-6 9-8-3 3-6 5.500-9 8Z"/>',
    Hielo: '<path d="M11 1h2v5l3-2.500 1.200 1.600L13 8.800v1.500l1.400-.8.8-5 2 .3-.7 3.900 4.400-2.500 1 1.700-4.400 2.500 3.700 1.400-.7 1.800-4.800-1.700-1.400.9 1.400.8 4.800-1.700.7 1.800-3.700 1.400 4.400 2.500-1 1.700-4.400-2.500.7 3.900-2 .3-.8-5-1.400-.8v1.500l4.200 3.700-1.200 1.600L13 18v5h-2v-5l-3 2.500-1.200-1.600 4.200-3.700v-1.500l-1.400.8-.8 5-2-.3.7-3.900-4.400 2.500-1-1.700 4.400-2.500-3.700-1.400.7-1.800 4.800 1.700 1.400-.8-1.400-.9-4.800 1.700-.7-1.800 3.700-1.400L2.100 7.900l1-1.700 4.400 2.500-.7-3.900 2-.3.8 5 1.400.8V8.800L6.800 5.100 8 3.500 11 6Z"/>',
    Lucha: '<path d="M6 5.500a2 2 0 0 1 3.300-1.200A2 2 0 0 1 12.600 4a2 2 0 0 1 3.300.6A2 2 0 0 1 19 6.500V13c0 4.500-2.600 8-7 8s-7.500-3-8-7.500c-.2-2 1-3.300 3-3.300h5.500v2.300H8.500l-.7 1.300C6.500 11 6 8 6 5.500Z"/>',
    Veneno: '<path d="M12 2a8.500 8.500 0 0 0-5 15.300V21h3v-2h4v2h3v-3.700A8.500 8.500 0 0 0 12 2ZM8.500 13a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm7 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z"/>',
    Tierra: '<path d="M2 19 9 6l4 6 2.500-4L22 19Z"/><path d="M2 21h20v1.800H2Z"/>',
    Volador: '<path d="M2 7c6 2 11 1 20-4-1 8-6 12-13 12 2 1.500 4 2 6.500 1.700C11.500 21 5 19 3.500 13.500c1.200.7 2.500 1 4 .9C5 12.500 2.700 10.500 2 7Z"/>',
    Psíquico: '<path d="M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7Zm0 11.500a4.500 4.500 0 1 1 0-9 4.500 4.500 0 0 1 0 9Zm0-2.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/>',
    Bicho: '<path d="M9 3 7.500 4l2 2.700A5 5 0 0 0 7 11v1H3v2h4v1.500L3.500 18l1.300 1.600 2.700-2A5 5 0 0 0 11 21V9h2v12a5 5 0 0 0 3.500-3.400l2.700 2L20.500 18 17 15.500V14h4v-2h-4v-1a5 5 0 0 0-2.500-4.300l2-2.700L15 3l-2.300 3h-1.400Z"/>',
    Roca: '<path d="M8 3h8l5.500 7L18 20H6L2.500 10Zm1 2.500L6 10h6Zm6.500 1L13.500 11 16.500 17l2-6.500Z"/>',
    Fantasma: '<path d="M12 2a8 8 0 0 0-8 8v12l3-2.500L9.500 22l2.500-2.500 2.500 2.500 2.500-2.500L20 22V10a8 8 0 0 0-8-8ZM9 12a1.800 1.800 0 1 1 0-3.600A1.800 1.800 0 0 1 9 12Zm6 0a1.800 1.800 0 1 1 0-3.600 1.800 1.800 0 0 1 0 3.600Z"/>',
    Dragón: '<path d="M4 3c2 2 4 2.500 7 2.500C17 5.500 21 9.500 21 14.500c0 4-3 7-7 7.500 1.500-1.500 2-3 1.500-4.500-3 1.500-7 1-9.500-2l3.500-.5C7 13.500 5.500 12 5 9.500l3 .8C5.500 8.300 4 6 4 3Zm10 8.500a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600Z"/>',
    Siniestro: '<path d="M14.500 2.500A10 10 0 1 0 21.500 15 8 8 0 0 1 14.500 2.500Z"/>',
    Acero: '<path d="M7 3h10l5 9-5 9H7l-5-9Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/>',
    Hada: '<path d="M12 1.500 14.600 9l7.900.2-6.200 4.900 2.200 7.600L12 17.200l-6.500 4.500 2.200-7.600L1.500 9.200 9.400 9Z"/>',
  }
  // Iconos originales del juego, los mismos que usa el resto de la página: el tipo y la clase del ataque.
  // Si una imagen falla, app.js prueba las de data-f; la última es un dibujo propio y no puede fallar.
  const N_TIPO = ['Normal', 'Lucha', 'Volador', 'Veneno', 'Tierra', 'Roca', 'Bicho', 'Fantasma', 'Acero', 'Fuego', 'Agua', 'Planta', 'Eléctrico', 'Psíquico', 'Hielo', 'Dragón', 'Siniestro', 'Hada']
  const dibujo = (h) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${h}</svg>`)
  const icoTipo = (t) => {
    const k = N_TIPO.includes(t) ? t : 'Normal',
      ruta = `types/generation-ix/champions/small/${N_TIPO.indexOf(k) + 1}.png`
    const reserva = dibujo(`color="#fff" fill="#fff"><rect width="24" height="24" rx="3" fill="${TIPOS[k][0]}"/><g transform="translate(3 3) scale(.75)">${GLIFO[k]}</g>`)
    return `<img class="ar-ti" src="${PA[0]}${ruta}" data-f="${e([...PA.slice(1).map((b) => b + ruta), reserva].join('|'))}" alt="" draggable="false">`
  }
  const CLASE = { físico: 'Physical', especial: 'Special', estado: 'Status' }
  const icoClase = (k) =>
    CLASE[k] ? `<img class="ar-clase" src="${SD}categories/${CLASE[k]}.png" data-f="${e(dibujo(`fill="none" stroke="#fff" stroke-width="2">${ICONO[k]}`))}" alt="" draggable="false">` : ''

  // Uno o dos tipos. «corto» deja solo el icono con el nombre para lectores de pantalla.
  const insigniaTipo = (t, corto = false) =>
    []
      .concat(t || [])
      .map((x) =>
        corto
          ? `<span class="ar-tipo ar-tipo-c" style="--t:${tipoDe(x).c}" title="${e(nom('T', x))}">${icoTipo(x)}<span class="ar-sr">${e(nom('T', x))}</span></span>`
          : `<span class="ar-tipo" style="--t:${tipoDe(x).c}">${icoTipo(x)}${e(nom('T', x))}</span>`,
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
        // Sin GIF, la espalda de PokeAPI va antes: en Showdown faltan muchas y otras están de frente.
        ...(fija && n ? PA.map((b) => `${b}pokemon/back/${n}.png`) : []),
        SD + 'gen5-back/' + a + '.png',
        ...(n ? [...(fija ? [] : [`${PA[0]}pokemon/back/${n}.png`]), ...PA.map(b => `${b}pokemon/other/home/${n}.png`)] : []),
        SD + 'gen5/' + a + '.png',
      ]
    const home = n ? PA.map((b) => `${b}pokemon/other/home/${n}.png`) : []
    return [
      ...(fija ? [] : [SD + 'ani/' + a + '.gif', ...(n ? [`${PA[0]}pokemon/other/showdown/${n}.gif`] : [])]),
      ...home,
      SD + 'gen5/' + a + '.png',
    ]
  }
  const buenas = new Map() // primera imagen de la lista → la que de verdad existe (ver preparar)
  const marcador = (x) =>
    `<span class="ar-hueco-img" style="--t:${tipoDe(x.tipos).c}" aria-hidden="true">${e((x.nombre || '?')[0])}</span>`
  // vista: 'frente' (rival, mira a la izquierda) o 'espalda' (tus Pokémon, se refleja para mirar al rival).
  function criatura(x, vista = 'frente', clase = '') {
    const l = fotos(x, vista === 'espalda')
    if (!l.length) return `<span class="ar-pk ${clase}">${marcador(x)}</span>`
    return `<span class="ar-pk ${vista === 'espalda' ? 'ar-pk-back' : ''} ${clase}"><img src="${e(l[0])}" data-r="${e(l.slice(1).join('|'))}" data-letra="${e((x.nombre || '?')[0])}" alt="" loading="lazy" decoding="async" draggable="false"></span>`
  }
  // El dibujo oficial, quieto: el de la pantalla de elegir. Pesa como el animado y se ve nítido.
  function retrato(x) {
    const l = fotos(x).sort((a, b) => /home/.test(b) - /home/.test(a))
    return l.length ? `<span class="ar-pk"><img src="${e(l[0])}" data-r="${e(l.slice(1).join('|'))}" data-letra="${e(x.nombre[0])}" alt="" decoding="async" draggable="false"></span>` : `<span class="ar-pk">${marcador(x)}</span>`
  }
  // En pequeño y sin animar: doce imágenes con movimiento a la vez pesan demasiado.
  function icono(x) {
    const l = fotos(x.nombre).filter((y) => !/\.gif$/.test(y)).sort((a, b) => /gen5/.test(b) - /gen5/.test(a))
    return l.length ? `<span class="ar-pk"><img src="${e(l[0])}" data-r="${e(l.slice(1).join('|'))}" data-letra="${e(x.nombre[0])}" alt="" decoding="async" draggable="false"></span>` : `<span class="ar-pk">${marcador(x)}</span>`
  }
  // Si una imagen falla se prueba la siguiente de la lista; si fallan todas, queda un marcador (sin buscar en otras webs).
  document.addEventListener(
    'error',
    (ev) => {
      const i = ev.target
      if (i.tagName !== 'IMG') return
      if (i.closest?.('#arena .ar-avatar, #arena .ar-avatares')) return i.src === RESERVA_AV ? undefined : void (i.src = RESERVA_AV)
      const caja = i.closest?.('#arena .ar-pk, #arena .ar-cuerpo')
      if (!caja) return
      const [sig, ...resto] = (i.dataset.r || '').split('|').filter(Boolean)
      if (sig) {
        i.dataset.r = resto.join('|')
        if (!/other\/showdown/.test(sig)) delete i.dataset.m
        i.src = sig
      } else i.outerHTML = `<span class="ar-hueco-img" aria-hidden="true">${e(i.dataset.letra || (i.closest('[data-nombre]')?.dataset.nombre || '?')[0])}</span>`
    },
    true,
  )

  // ---------- Música y sonidos ----------
  // Todo está en combate3d/musica.js y no se descarga hasta que hay un combate en pantalla. Sirve igual para el 2D y para el 3D.
  let SON = null,
    yaSuena = null // el mismo, sin esperas: el iPhone exige que se use en el propio toque
  const conSonido = () =>
    (SON ||= import('./combate3d/musica.js?v=8')
      .then((m) => (yaSuena = m.crear(() => ({ musica: pref.musica, efectos: pref.efectos, vol: pref.vol }))))
      .catch(() => ({ despierta() {}, ajusta() {}, pon() {}, corta() {}, suenan: () => [], fx() {}, grito() {}, fin() {} })))
  const sonar = (tipo, x) => void (SON && pref.efectos && SON.then((s) => s.fx(tipo, x)))
  // Un toque corto en el móvil cuando a uno de los tuyos le dan fuerte. El iPhone no deja vibrar a las páginas: allí ni se ofrece.
  const puedeVibrar = () => 'vibrate' in navigator && matchMedia('(pointer: coarse)').matches
  const vibrar = (ms) => pref.vibra && puedeVibrar() && navigator.vibrate(ms)
  const gritar = (n, o) => void (SON && SON.then((s) => s.grito(n, o)))
  // El navegador no deja sonar nada hasta que se toca la página.
  for (const x of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(x, () => yaSuena?.despierta(), { passive: true, capture: true }) // para el iPhone, tocar es levantar el dedo
  // Un tema por momento: elegir a los cuatro, el combate (según cómo se vea), cuando a alguien solo le queda uno, y ganar o perder.
  let temaPuesto = null,
    apurado = '', // qué partida está ya en su recta final: no vuelve atrás
    finPuesto = null // de qué combate ha sonado ya el final
  const tocaFin = (c, gana) => {
    // Si ya se ha salido del combate, el final no suena.
    if (finPuesto === c.id || !$('.ar-juego')) return
    finPuesto = c.id
    temaPuesto = null
    SON?.then((s) => s.fin(gana))
  }
  const ultimoEnPie = (V) => !!V?.lados && [0, 1].some((l) => V.lados[l].vidas && enPie(V, l) < 2)
  // Fuera del combate no suena nada suyo, tampoco la música de haber ganado o perdido.
  function silencio() {
    temaPuesto = null
    apurado = ''
    SON?.then((s) => s.corta())
  }
  function ponerMusica(esc, V) {
    const fin = esc && esc !== 'elige' && !repro && !enRepeticion && ultimaVista?.fase === 'fin' && ultimaVista
    // Se ha saltado el último turno: suena el final, no el combate.
    if (fin) return void (temaPuesto && tocaFin(fin, fin.yo < 0 || fin.ganador == null || fin.ganador === fin.yo))
    const clave = !enRepeticion && ultimaVista ? ultimaVista.id + '.' + ultimaVista.partida : ''
    if (esc !== 'elige' && ultimoEnPie(V || repro?.V || (ultimaVista?.lados && estadoFinal(ultimaVista)))) apurado = clave || apurado
    const cual = esc === 'elige' ? 'elige' : esc && !$('.ar-final.ver', esc) ? (clave && apurado === clave ? 'final' : { revolution: 'revolution', zafiro: 'zafiro' }[pref.vista] || 'clasico') : null
    if (cual === temaPuesto) return
    temaPuesto = cual
    if (cual || SON) conSonido().then((s) => (s.pon(cual), cual && s.despierta()))
  }
  // Qué se oye: todo, sin música, solo música o nada. Se elige en el botón del altavoz o en el menú, y se recuerda.
  const SONIDOS = [['todo', 'Música y efectos', true, true], ['efectos', 'Sin música', false, true], ['musica', 'Solo música', true, false], ['nada', 'Todo en silencio', false, false]]
  const sonidoDe = () => SONIDOS.find((x) => x[2] === !!pref.musica && x[3] === !!pref.efectos)[0]
  const dibujoSon = (v) => `<svg class="ar-ico" viewBox="0 0 24 24" aria-hidden="true">${v === 'musica' ? '<path d="M9 18V6l10-2v11"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="15" r="2.500"/>' : '<path d="M4 9v6h4l5 4V5L8 9z"/>' + (v === 'todo' ? '<path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>' : v === 'efectos' ? '<path d="M16.500 8.500a5 5 0 0 1 0 7"/>' : '<path d="m16.500 9.500 5 5m0-5-5 5"/>')}</svg>`
  const opcionesSon = () => SONIDOS.map(([v, n]) => local('sonido', `${dibujoSon(v)}<span>${n}</span>`, `data-v="${v}" aria-pressed="${v === sonidoDe()}" class="ar-son-o"`)).join('')
  const botonSon = () => `<span class="ar-vistas-c">${local('son', dibujoSon(sonidoDe()), `class="ar-b-3d ar-b-son" data-son="${sonidoDe()}" aria-expanded="false" aria-label="Música y sonidos" title="Música y sonidos"`)}<span class="ar-vistas ar-sons" role="group" aria-label="Música y sonidos" hidden>${opcionesSon()}</span></span>`
  // ---------- Entrenadores ----------
  // Imágenes de Pokémon Showdown. Si una no carga, sale una silueta propia: nunca un hueco roto.
  const RESERVA_AV =
    'data:image/svg+xml,' +
    encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><path d="M40 14c8 0 13 6 13 14s-5 15-13 15-13-7-13-15 5-14 13-14Zm0 33c15 0 24 9 26 27H14c2-18 11-27 26-27Z" fill="#a493d6"/><path d="M26 25c1-9 7-14 14-14s14 4 15 13l8 2-9 3c-9-3-19-3-28-4Z" fill="#6f5bb0"/></svg>')
  const NOMBRES_AV = { ltsurge: 'Teniente Surge', n: 'N', az: 'AZ', crasherwake: 'Brega', teamrocket: 'Team Rocket', 'cynthia-anime': 'Cynthia (serie)', 'serena-anime': 'Serena (serie)', 'ash-kalos': 'Ash (Kalos)', youngster: 'Joven', lass: 'Chica', bugcatcher: 'Cazabichos', camper: 'Campista', picnicker: 'Dominguera', hiker: 'Montañero', fisherman: 'Pescador', swimmer: 'Nadador', swimmerf: 'Nadadora', sailor: 'Marinero', blackbelt: 'Karateka', battlegirl: 'Luchadora', psychic: 'Médium', psychicf: 'Médium (chica)', acetrainer: 'Entrenador guay', acetrainerf: 'Entrenadora guay', veteran: 'Veterano', veteranf: 'Veterana', pokemonbreeder: 'Criapokémon', pokemonbreederf: 'Criapokémon (chica)', pokemonranger: 'Pokémon Ranger', pokemonrangerf: 'Pokémon Ranger (chica)', backpacker: 'Mochilero', backpackerf: 'Mochilera', scientist: 'Científico', scientistf: 'Científica', birdkeeper: 'Ornitólogo', dragontamer: 'Domadragón', ninjaboy: 'Chico ninja', kimonogirl: 'Chica kimono', clown: 'Payaso', guitarist: 'Guitarrista', dancer: 'Bailarín', harlequin: 'Arlequín', artist: 'Artista', baker: 'Panadera', nurse: 'Enfermera', doctor: 'Médico', maid: 'Doncella', pokekid: 'Pokéniña', pokemaniac: 'Pokémaníaco', 'hexmaniac': 'Bruja', furisodegirl: 'Furisode', ruinmaniac: 'Ruinamaníaco', ballguy: 'Señor Ball', beauty: 'Bella', gentleman: 'Caballero', richboy: 'Niño bien', lady: 'Damisela', roughneck: 'Calvo', punkgirl: 'Chica punk', punkguy: 'Chico punk', rocketgrunt: 'Recluta Rocket', rocketgruntf: 'Recluta Rocket (chica)', plasmagrunt: 'Recluta Plasma', galacticgrunt: 'Recluta Galaxia', skullgrunt: 'Recluta Skull', skullgruntf: 'Recluta Skull (chica)', yellgrunt: 'Recluta Yell' }
  const nombreAv = (a) => {
    const b = a.replace(/-(gen\d|[sv]|pink)$/, '')
    return NOMBRES_AV[a] || NOMBRES_AV[b] || b[0].toUpperCase() + b.slice(1)
  }
  const srcAv = (a) => (/^[a-z0-9-]+$/.test(a || '') ? 'https://play.pokemonshowdown.com/sprites/trainers/' + a + '.png' : RESERVA_AV)
  const avatar = (u, clase = '') => `<span class="ar-avatar ${clase}" aria-hidden="true"><img src="${srcAv(u?.avatar)}" alt="" width="80" height="80" decoding="async" draggable="false"></span>`
  // De momento no se ofrecen: en el dibujo salen sentados, tumbados, en grupo o con piezas sueltas y en el campo no quedan bien. Quien ya tuviera uno lo conserva.
  const AV_FUERA = new Set('aaron akari alder amarys archer ariana artist ash ash-kalos atticus az backpackerf baker ballguy barry bertha bianca birdkeeper blaine brassius brock bruno brycen bugsy burgh burnet byron caitlin candice carmine chase cheren chili chuck cilan clair clay clown crasherwake cress crispin cynthia-anime dancer dawn doctor drayden drayton elaine elesa elio elm emmet eri erika ethan falkner fantina fisherman flint florian-s furisodegirl-pink galacticgrunt gardenia geeta gloria grusha guzma hala harlequin hassel hexmaniac-gen6 hilbert hilda hugh iris jasmine juan juliana-s juniper jupiter karen kieran kimonogirl kofu koga kris kukui lacey lance larry laventon leaf-gen3 lenora liko ltsurge lucas lucian lyra malva marlon mars marshal maylene misty morty mustard n nate nurse oak-gen3 palmer peony petrel plasmagrunt poppy proton pryce psychic psychicf rei rika riley roark rocketgrunt rocketgruntf rosa roughneck rowan roxie ruinmaniac ryme sabrina saturn selene shauntal sidney-gen3 silver skyla swimmer taunie teamrocket trace tulip urbain victor volkner volo wallace whitney wikstrom will yellow'.split(' '))
  const selectorAvatar = (lista, actual) =>
    `<input type="hidden" name="avatar" value="${e(actual)}"><div class="ar-opciones"><label class="ar-campo-f">Busca un entrenador<input type="search" data-ar-buscar-av placeholder="Red, Cynthia, nadadora…" autocomplete="off" enterkeyhint="search"></label>
     <details class="ar-lista"><summary data-nt>${Orden.t("avatars")}</summary><div class="ar-avatares" role="group" aria-label="Elige avatar">${lista.filter((a) => !AV_FUERA.has(a) || a === actual).map((a) => local('avatar', `<img src="${srcAv(a)}" alt="" width="80" height="80" loading="lazy" decoding="async" draggable="false"><small data-nt>${e(nombreAv(a))}</small>`, `data-v="${e(a)}" aria-pressed="${a === actual}"`)).join('')}</div><p class="ar-av-nada" hidden>No hay ningún entrenador con ese nombre.</p></details></div>`
  // ---------- Pantallas generales ----------
  function carga(titulo, detalle) {
    return `<div class="ar-carga" role="status"><canvas class="ar-bola" width="480" height="480" aria-hidden="true"></canvas><h3>${e(titulo)}</h3><p>${e(detalle)}</p><span id="ar-espera"></span><a href="#mas">Volver a Más</a></div>`
  }
  // Ilustraciones de la portada: archivo en combates-retratos/, color de su fondo, ancho, alto y qué punto se enseña si no cabe entera
  // (izquierda-derecha y arriba-abajo, de 0 a 1). Es la única lista: también salen de aquí los fondos de Mi caja (caja-fondos.js),
  // que usan las miniaturas de combates-retratos/mini/.
  const PORTADA = [
    ['cintia', '#7ccdf8', 951, 801, 0.5, 0.45],
    ['atanasio', '#d1afe2', 929, 888, 0.45, 0.5],
    ['sabrina', '#ff99b6', 496, 564, 0.3, 0.4],
    ['guzman', '#99e4ce', 1157, 1257, 0.47, 0.6],
    ['lance', '#bce6ea', 828, 760, 0.42, 0.35],
    ['n', '#d9f09d', 723, 704, 0.62, 0.25],
    ['chandelure', '#9fa0e5', 535, 866, 0.5, 0.42],
    ['rojo', '#d9494b', 733, 685, 0.35, 0.3],
    ['misty', '#3edfcc', 656, 671, 0.4, 0.35],
    ['lectro', '#fef3d3', 637, 591, 0.4, 0.35],
    ['iris', '#ffa566', 1060, 1103, 0.35, 0.7],
    ['kissera', '#d5b6e0', 751, 610, 0.4, 0.4],
    ['roxy', '#d7a1a7', 519, 829, 0.5, 0.12],
    ['azul', '#a0c3dd', 987, 952, 0.45, 0.45],
    ['giovanni', '#626844', 567, 613, 0.3, 0.2],
    ['maximo', '#c1c4cb', 841, 501, 0.2, 0.5],
    ['eco', '#fce686', 652, 529, 0.3, 0.4],
    ['lionel', '#ffd0b2', 726, 708, 0.4, 0.4],
    ['brock', '#e6dac4', 831, 1009, 0.5, 0.5],
  ]
  let turnoPortada = Math.floor(Math.random() * PORTADA.length)
  const ilustra = ([n, color, w, h]) => `<div class="ar-ilus" style="--fondo:${color}"><img src="combates-retratos/${n}.webp" alt="" width="${w}" height="${h}" decoding="async" draggable="false"></div>`
  // Cambia de ilustración cada 6 segundos. La siguiente se descarga entera antes de enseñarla: si falla, se queda la que hay
  // y a la próxima se prueba otra. Si falla la primera, se cambia al momento y nunca se ve una imagen rota.
  function rotaPortada(raiz) {
    const z = raiz.querySelector('.ar-galeria')
    if (!z) return
    let cambiando = false
    const cambia = async () => {
      if (cambiando) return false
      cambiando = true
      turnoPortada = (turnoPortada + 1) % PORTADA.length
      const t = document.createElement('div')
      t.innerHTML = ilustra(PORTADA[turnoPortada])
      const el = t.firstChild
      let bien = true
      try {
        await el.firstChild.decode()
      } catch {
        bien = false
      }
      cambiando = false
      if (!bien || !z.isConnected) return false
      const antes = [...z.children]
      el.classList.add('ar-entra')
      z.append(el)
      setTimeout(() => antes.forEach((x) => x.remove()), 900)
      return true
    }
    const primera = z.querySelector('img'),
      rota = async () => {
        primera.hidden = true
        for (let i = 0; i < 3 && z.isConnected; i++) if (await cambia()) return
      }
    if (primera.complete && !primera.naturalWidth) rota()
    else primera.addEventListener('error', rota, { once: true })
    if (menosMovimiento.matches) return
    const reloj = setInterval(() => {
      if (!z.isConnected) return clearInterval(reloj)
      if (!document.hidden) cambia()
    }, 6000)
  }
  function entrada(s) {
    const correo = (v = '') => campo('email', 'Correo electrónico', v, 'type="email" autocomplete="email" inputmode="email" placeholder="tu@correo.com" required')
    const vuelve = boton('volverAcceso', 'Volver a iniciar sesión', '', 'class="ar-sec"')
    const cuerpo =
      s.pagina === 'olvido'
        ? s.enviado
          ? `<h3>Mira tu correo</h3><p data-nt><b>${e(s.enviado)}</b></p><p>Si hay una cuenta con ese correo, te llegará un enlace para poner una contraseña nueva. Mira también en el correo no deseado. El enlace dura una hora.</p>${vuelve}`
          : `<h3>Recupera tu cuenta</h3><p>Escribe el correo de tu cuenta y te mandamos un enlace para poner una contraseña nueva. Tu perfil y tus equipos siguen igual.</p>
   <form id="ar-acceso">${correo(s.correo)}<button class="go" type="submit">Enviar el enlace</button>${vuelve}</form>`
        : s.pagina === 'claveNueva'
          ? `<h3>Pon una contraseña nueva</h3>
   <form id="ar-acceso"><label class="ar-campo-f">Cuenta<input name="cuenta" type="email" autocomplete="username" value="${e(s.correo)}" readonly></label>
   <div class="ar-clave">${campo('clave', 'Contraseña nueva', '', 'type="password" minlength="10" maxlength="128" autocomplete="new-password" placeholder="10 caracteres o más" required')}${local('clave', ico('ojo'), 'aria-label="Ver la contraseña" aria-pressed="false"')}</div>
   <button class="go" type="submit">Guardar y entrar</button>${vuelve}</form>`
          : `<h3>Accede para jugar</h3>
   <form id="ar-acceso">${correo()}
   <div class="ar-clave">${campo('clave', 'Contraseña', '', 'type="password" minlength="10" maxlength="128" autocomplete="current-password" placeholder="10 caracteres o más" required')}${local('clave', ico('ojo'), 'aria-label="Ver la contraseña" aria-pressed="false"')}</div>
   <button class="go" type="submit">Iniciar sesión</button>${boton('olvido', 'He olvidado mi contraseña', '', 'class="lk ar-olvido"')}<p class="ar-o"><span>¿Es tu primera vez?</span></p>${boton('registro', 'Crear cuenta', '', 'class="ar-sec"')}</form>
   <small>Esta cuenta es solo para Combates: tus equipos guardados en el navegador siguen igual. Usa una contraseña nueva. <a href="privacidad.html">Privacidad</a></small>`
    return `<div class="ar-acceso">
   <div class="ar-acceso-arte"><div class="ar-galeria" aria-hidden="true">${ilustra(PORTADA[turnoPortada])}</div>
   <div class="ar-acceso-lema"><h3>Combates dobles en tiempo real</h3><ul><li>${ico('robot')}Contra la máquina</li><li>${ico('amigos')}Con un amigo</li></ul></div></div>
   <div class="ar-acceso-form">${cuerpo}</div></div>`
  }
  function alta(s) {
    const vista=s.app?.vistaEquipo?.()
    const guia='<div class="ar-guia" data-nt><p>'+Orden.t('sala')+'</p>'+
      (vista?'<strong>'+e(vista[0])+'</strong><p>'+e(vista[1])+'</p>':'<p>'+Orden.t('azar')+'</p>')+'</div>'
    if (INVITADO) {
      const { nombre, avatar: av } = s.yo,
        ya = !!s.estado?.yo
      return caja(
        guia + `<h3>${ya ? 'Tu entrenador' : '¿Cómo te llamas?'}</h3><p>${ya ? 'Así te verá tu rival en el próximo combate.' : 'Es lo que verá tu amigo. No hace falta cuenta ni correo.'}</p>` +
          campo('nombre', 'Nombre', nombre || 'Entrenador' + (1000 + Math.floor(Math.random() * 9000)), 'maxlength="20" autocomplete="off" spellcheck="false"') +
          selectorAvatar(s.cat.avatares, av || 'red') +
          go('alta', ya ? 'Guardar' : 'Continuar') +
          (ya ? boton('jugar', 'Volver al menú', '', 'class="ar-sec"') : ''),
        'ar-alta',
      )
    }
    return caja(
      guia + '<h3>Crea tu entrenador</h3><p>Elige un apodo (sin datos personales) y tu entrenador.</p>' +
        campo('nombre', 'Nombre de usuario', '', 'maxlength="20" autocomplete="off"') +
        selectorAvatar(s.cat.avatares, s.cat.avatares[0]) +
        go('alta', 'Guardar perfil') +
        boton('salir', 'Cerrar sesión', '', 'class="ar-sec"'),
      'ar-alta',
    )
  }
  function eloConocido(s) {
    const yo = s.estado.yo
    if (s.perfil?.nombre === yo.nombre) {
      const todas = [...s.perfil.ligas, ...(s.perfil.ligas3 || [])]
      const l = todas.find((x) => x.puesto && x.liga === s.liga && (x.bo || 1) === boDe(s)) || todas.find((x) => x.puesto && x.liga === s.liga) || todas.find((x) => x.puesto) || todas[0]
      if (l) return { elo: l.elo, puesto: l.puesto, liga: l.liga, bo: l.bo }
    }
    if (s.ranking?.yo) return { elo: s.ranking.yo.elo, puesto: s.ranking.yo.puesto, liga: s.ranking.liga, bo: s.ranking.bo }
    return null
  }
  function cabecera(s) {
    const yo = s.estado.yo,
      elo = PUBLICO && eloConocido(s)
    return `<div class="ar-cab"><p>Juega contra la máquina o con un amigo.</p>${elo ? `<span class="ar-elo-mini">${ico('trofeo')}${elo.elo} Elo · ${elo.puesto ? 'Puesto mundial ' + elo.puesto : 'Sin clasificar'} · ${e(nombreLiga(elo.liga))} · ${nombreBo(elo.bo)}</span>` : ''}</div>
   <div class="ar-menu" role="navigation" aria-label="Secciones de Combates">${menu
     .map(([a, n, ic]) =>
       botonH(
         a,
         `${a === 'perfil' ? avatar(yo) : ico(ic)}<span>${n}</span>${a === 'social' && s.estado.solicitudes ? `<span class="ar-num">${s.estado.solicitudes}</span>${oculto(' solicitudes')}` : ''}`,
         '',
         `aria-pressed="${s.pagina === a}"`,
       ),
     )
     .join('')}</div>`
  }
  const MODOS = [
    ['ia', 'Contra la máquina', 'A tu ritmo, cuando quieras', 'robot'],
    ['privado', 'Con un amigo', 'Con un código o un enlace', 'amigos'],
    ...(PUBLICO ? [['clasificatorio', 'Rival por puntos', 'Cuenta para el Top 100', 'trofeo'], ['amistoso', 'Rival sin puntos', 'No cambia tu Elo', 'espadas']] : []),
  ]
  // Lo guardado de antes puede traer una forma de jugar que ya no se ofrece.
  const modoDe = (m) => (MODOS.some((x) => x[0] === m) ? m : 'ia')
  // Retos recibidos y quién está en línea. Va lo primero, para saber si hay con quién jugar.
  function gente(s) {
    const { linea, sala, invitaciones } = s.estado
    const retos = invitaciones.length
      ? `<div class="box ar-retos"><h3>Te han invitado</h3><div class="ar-invitaciones">${invitaciones.map((x) => `<div class="ar-reto">${botonH('unirse', `${ico('amigos')}<span><b>${e(T`${x.de} te reta`)}</b><small>${e(nombreLiga(x.liga))} · ${x.reglas.seis ? e(T`Con los seis`) + ' · ' : ''}${x.reglas.bo === 3 ? 'Al mejor de 3' : 'Una partida'}</small></span><em>Aceptar</em>`, x.codigo, 'class="ar-invita"')}${botonH('rechazar', `${ico('cerrar')}<span class="ar-sr">Rechazar</span>`, x.codigo, 'class="ar-sec"')}</div>`).join('')}</div></div>`
      : ''
    // Un servidor aún sin actualizar no manda la lista.
    if (!PUBLICO || !linea) return retos && `<div class="ar-gente">${retos}</div>`
    const n = linea.total,
      ocultos = linea.ocultos ? `<p>${linea.ocultos === 1 ? 'Hay 1 persona más en Combates que no se ha puesto en línea.' : `Hay ${linea.ocultos} personas más en Combates que no se han puesto en línea.`}</p>` : ''
    return `<div class="ar-gente">${retos}<section class="box ar-online" aria-labelledby="ar-online-t">
    <div class="ar-online-cab"><h3 id="ar-online-t"><span>Jugadores en línea</span><span class="ar-online-n ${n ? 'si' : ''}" data-nt>${n}</span></h3>
     <button type="button" role="switch" aria-checked="${linea.yo}" data-accion="linea" data-valor="${linea.yo ? 0 : 1}" class="ar-interruptor"><i aria-hidden="true"></i><span>${linea.yo ? 'Estás en línea' : 'Ponerme en línea'}</span></button></div>
    ${linea.yo ? '' : '<p>Ponte en línea para que los demás vean tu nombre y puedan retarte.</p>'}
    ${n ? `<ul class="ar-online-l">${linea.jugadores
      .map(
        (u) => `<li><div class="ar-entrenador">${avatar(u, 'ar-avatar-m')}<div><b data-nt>${e(u.nombre)}</b><span class="ar-linea ${u.estado === 'jugando' ? '' : 'si'}">${u.estado === 'jugando' ? 'En combate' : u.estado === 'buscando' ? `Buscando rival · ${e(nombreLiga(u.liga))}` : 'Libre para jugar'}</span></div></div>${u.estado === 'jugando' || sala ? '' : botonH('retar', `${ico('espadas')}Retar`, u.nombre, `class="go" aria-label="${e(T`Retar a ${u.nombre}`)}"`)}</li>`,
      )
      .join('')}</ul>${sala ? '' : '<small>El reto usa el modo y el equipo que tengas marcados abajo.</small>'}` : `<p class="ar-online-0"><b>No hay nadie más en línea ahora mismo.</b> <span>La lista se actualiza sola. Mientras, puedes jugar contra la IA.</span></p>`}
    ${ocultos}</section></div>`
  }
  // Cambia solo ese bloque: lo que se está escribiendo o eligiendo en la portada se queda como está.
  function ponerLinea(s) {
    ultimo = s
    if (!PUBLICO) return
    const z = $('.ar-gente'),
      t = document.createElement('div')
    t.innerHTML = gente(s)
    const nuevo = t.firstElementChild
    if (!z || !nuevo || z.dataset.html === t.innerHTML) return
    nuevo.dataset.html = t.innerHTML
    const act = document.activeElement,
      foco = z.contains(act) && act.dataset,
      alto = $('.ar-online-l', z)?.scrollTop
    z.replaceWith(nuevo)
    traducir(nuevo)
    if (alto) $('.ar-online-l', nuevo).scrollTop = alto
    if (foco) $$('[data-accion]', nuevo).find((b) => b.dataset.accion === foco.accion && (foco.accion === 'linea' || b.dataset.valor === foco.valor))?.focus({ preventScroll: true })
  }
  // Tras un minuto sin rival se ofrecen otras salidas. combates.js lo enseña cuando toca (ver data-minuto).
  function minuto(s, sala) {
    const otro = sala.reglas.bo === 3 ? 1 : 3
    return `<div class="ar-minuto" data-minuto="${Math.max(s.sigue || 0, sala.caduca - 600000)}" role="status" hidden><p><b>Ahora no hay nadie buscando lo mismo.</b></p>
    ${botonH('seguir', `${ico('reloj')}Seguir esperando`, '', 'class="ar-sec"')}
    ${botonH('otroBo', `${ico('cambio')}${otro === 3 ? 'Buscar al mejor de 3' : 'Buscar a una partida'}`, otro, 'class="ar-sec"')}
    ${botonH('conIA', `${ico('robot')}Jugar contra la IA`, '', 'class="go"')}</div>`
  }
  const tactil = () => !!navigator.share && matchMedia('(pointer: coarse)').matches
  // Las reglas de tiempo, escritas antes de empezar.
  const reglasTiempo = (r) =>
    `<ul class="ar-reglas"><li>${T`Cada turno dura ${r.turno} segundos. Si se acaban, el juego elige por ti.`}</li><li>${T`Cada uno tiene ${Math.round(r.propio / 60)} minutos en total para pensar. Si los gasta, pierde la partida.`}</li><li>${T`Si alguien se desconecta, se le espera 2 minutos. Si no vuelve, pierde.`}</li></ul>`
  const chipsSala = (x) => `<p class="ar-chips"><span>${e(nombreLiga(x.liga))}</span>${x.reglas.seis ? '<span>Con los seis</span>' : ''}<span>${x.reglas.bo === 3 ? 'Al mejor de 3' : 'Una partida'}</span><span>${x.reglas.hoja === 'CTS' ? 'Lista cerrada' : 'Lista abierta'}</span></p>`
  // Sala sin cuentas: el código, el enlace y quién falta.
  function salaAbierta(s, sala) {
    const texto = T`Juega conmigo en Entrenador Champions. Entra aquí:` + ' ' + s.enlaceSala(sala.codigo)
    const cuerpo = !sala.mia
      ? `<h3 id="ar-busca-t">${e(T`Estás en la sala de ${sala.amigo.nombre}`)}</h3>${chipsSala(sala)}<p>${e(T`${sala.amigo.nombre} ha salido un momento de la página. Empezáis en cuanto vuelva.`)}</p>`
      : `<h3 id="ar-busca-t">${sala.amigo ? e(T`${sala.amigo.nombre} ya está en tu sala`) : 'Esperando a tu amigo'}</h3>${chipsSala(sala)}
        <p>${sala.amigo ? 'Ha salido un momento de la página. Empezáis en cuanto vuelva.' : 'Pásale el enlace o el código. En cuanto entre, empezáis. Puedes salir a mandárselo: la sala no se cierra.'}</p>
        <strong class="ar-codigo" data-nt>${e(sala.codigo)}</strong>
        <div class="ar-sala-b"><a class="go ar-wa" href="https://wa.me/?text=${encodeURIComponent(texto)}" target="_blank" rel="noopener">${ico('compartir')}Enviar por WhatsApp</a>
        ${botonH('enlaceSala', `${ico('compartir')}${tactil() ? 'Compartir de otra forma' : 'Copiar enlace'}`, sala.codigo, 'class="ar-sec"')}${local('copiar', `${ico('hoja')}Copiar código`, `data-v="${e(sala.codigo)}" class="ar-sec"`)}</div>`
    return `<section class="box ar-buscando" aria-labelledby="ar-busca-t">
   <div class="ar-radar" aria-hidden="true"><i></i><i></i><i></i>${avatar(sala.mia ? s.estado.yo : sala.amigo, 'ar-avatar-xl')}</div>
   ${cuerpo}
   ${s.codigoSala && s.codigoSala !== sala.codigo ? `<div class="ar-noticia" role="alert">${ico('aviso')}<p>${e(T`Tienes el código de otra sala (${s.codigoSala}). Cierra esta para entrar en la de tu amigo.`)}</p></div>` : ''}
   ${reglasTiempo(sala.reglas)}
   <p>Caduca en <span data-fin="${sala.caduca}"></span></p>${botonH('cancelarSala', `${ico('cerrar')}${sala.mia ? 'Cerrar la sala' : 'Salir de la sala'}`, '', 'class="ar-sec"')}</section>`
  }
  // Quien llega con un código: de quién es la sala, cómo se juega y con qué equipo entra.
  function invitacion(s) {
    const x = s.invitacion
    return `<div class="ar-portada ar-llega-inv" data-modo="privado"><div class="ar-pasos3">
    <section class="box ar-inv" aria-labelledby="ar-inv-t">${avatar(x, 'ar-avatar-xl')}<div><h3 id="ar-inv-t">${e(T`Sala de ${x.nombre}`)}</h3>${chipsSala(x)}${reglasTiempo(x.reglas)}</div></section>
    ${pasoEquipo(s)}</div>
    <aside class="ar-lateral"><input type="hidden" name="modo" value="privado"><input type="hidden" name="codigo" value="${e(x.codigo)}"><input type="hidden" name="bo" value="${x.reglas.bo}"><input type="hidden" name="seis" value="${x.reglas.seis ? 1 : ''}">
     <section class="ar-jugar" aria-label="Jugar"><p class="ar-resumen" aria-live="polite"></p>
     ${botonH('entrar', `${ico('espadas')}<span class="ar-entrar-t">Entrar en la sala</span>`, '', 'class="go ar-buscar"')}
     ${botonH('dejaInvitacion', `${ico('atras')}No entrar`, '', 'class="ar-sec"')}</section></aside></div>`
  }
  // El rival se ha quedado sin conexión: hasta cuándo se le espera. Va suelto, por encima del combate, para no mover nada.
  function rivalIdo() {
    const c = ultimo?.pagina === 'combate' && ultimo.estado?.combate,
      vuelve = c && c.fase !== 'fin' && c.red?.vuelve
    let z = $('.ar-ido')
    if (!vuelve) return z?.remove()
    if (!z) raiz.insertAdjacentHTML('beforeend', '<p class="ar-corte ar-ido" role="status"></p>'), (z = $('.ar-ido'))
    // En vertical va debajo de los botones y de las placas del rival, para no tapar nada que se toque o se lea.
    const alto = innerWidth <= 600 ? Math.max(0, ...$$('.ar-barra, .ar-huds-r, .ar-huds-r *').map((x) => x.getBoundingClientRect()).filter((r) => r.width && r.bottom < innerHeight * 0.4).map((r) => r.bottom)) : 0
    z.style.top = alto ? alto + 8 + 'px' : ''
    const seg = Math.min(120, Math.round((vuelve - Date.now()) / 1000)) // hasta el primer tic del reloj
    z.innerHTML = `${e(T`${nomJ(c, 1 - c.yo)} se ha desconectado. Si no vuelve, ganas en`)} <span data-fin="${vuelve}">${seg > 0 ? Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0') : ''}</span>`
  }
  function buscando(s, sala) {
    if (INVITADO) return salaAbierta(s, sala)
    return `<section class="box ar-buscando" aria-labelledby="ar-busca-t">
   <div class="ar-radar" aria-hidden="true"><i></i><i></i><i></i>${avatar(s.estado.yo, 'ar-avatar-xl')}</div>
   <h3 id="ar-busca-t">${sala.invitado ? e(T`Reto enviado a ${sala.invitado}`) : sala.codigo ? 'Esperando a tu amigo' : 'Buscando rival…'}</h3>
   <p class="ar-chips">${sala.invitado ? '' : `<span>${e(nombreModo(sala.modo))}</span>`}<span>${e(nombreLiga(sala.liga))}</span>${sala.reglas.seis ? '<span>Con los seis</span>' : ''}<span>${sala.reglas.bo === 3 ? 'Al mejor de 3' : 'Una partida'}</span></p>
   ${sala.invitado ? '<p>Le ha salido el aviso en Combates. Si acepta, empezáis.</p>' : sala.codigo ? `<p>Pásale el enlace o el código a tu amigo. En cuanto entre, empezáis.</p><strong class="ar-codigo" data-nt>${e(sala.codigo)}</strong><div class="ar-sala-b">${botonH('enlaceSala', `${ico('compartir')}${tactil() ? 'Enviar enlace' : 'Copiar enlace'}`, sala.codigo, 'class="go"')}${local('copiar', `${ico('hoja')}Copiar código`, `data-v="${e(sala.codigo)}" class="ar-sec"`)}</div>` : '<p>Solo te cruzas con quien busca en este mismo modo. Empezamos por rivales de tu nivel y ampliamos poco a poco.</p>'}
   ${sala.codigo ? '' : minuto(s, sala)}
   <p>Caduca en <span data-fin="${sala.caduca}"></span></p>${botonH('cancelarSala', `${ico('cerrar')}Cancelar`, '', 'class="ar-sec"')}</section>`
  }

  // ---------- Equipos para jugar ----------
  // Qué le falta a un equipo para poder combatir. Son las mismas comprobaciones que hace el servidor.
  function faltas(cat, datos) {
    const l = []
    if (datos.length < 6) l.push({ i: datos.length, t: datos.length ? T`Faltan ${6 - datos.length} Pokémon` : T`No tiene Pokémon`, faltan: true })
    const vistos = new Set(),
      objetos = new Set()
    datos.forEach((x, i) => {
      const c = cat.criaturas[x.nombre],
        pon = (t) => l.push({ i, t: nomP(x.nombre) + ': ' + t })
      if (!c) return pon(T`no está en Pokémon Champions`)
      const especie = c.id.split('-')[0]
      if (vistos.has(especie)) pon(T`está repetido`)
      vistos.add(especie)
      if (x.objeto && !cat.objetos[x.objeto]) pon(T`ese objeto no existe en el juego`)
      else if (x.objeto && objetos.has(x.objeto)) pon(T`repite el objeto ${nom('I', x.objeto)}`)
      objetos.add(x.objeto)
      if (!c.habilidades.includes(x.habilidad)) pon(T`elige una habilidad`)
      if (!cat.naturalezas[x.naturaleza]) pon(T`elige una naturaleza`)
      if (!Array.isArray(x.puntos) || x.puntos.length !== 6 || x.puntos.some((p) => !(p >= 0 && p <= 32))) pon(T`revisa sus puntos`)
      else if (x.puntos.reduce((a, b) => a + b, 0) > 66) pon(T`tiene más de 66 puntos`)
      if (!x.movs?.length) pon(T`no tiene movimientos`)
      else {
        const sabe = aprende(cat, x.nombre),
          no = x.movs.find((m) => !sabe.includes(m))
        if (no) pon(cat.movimientos[no] ? T`no aprende ${nom('M', no)}` : T`tiene un movimiento que no existe`)
        else if (new Set(x.movs).size !== x.movs.length) pon(T`repite un movimiento`)
      }
    })
    return l
  }
  const fichas = (cat, datos) => datos.map((x) => ({ nombre: nomP(x.nombre), tipos: cat.criaturas[x.nombre]?.tipos || [], mega: !!cat.criaturas[x.nombre]?.megas?.length }))
  const valeYa = (x) => !x.faltas.length && !x.modo.length
  // Todos los equipos en una sola lista: los de Combates y los de la pestaña Equipos que aún no estén copiados.
  function disponibles(s) {
    const pagina = s.app
      .equipos()
      .map((t, i) => ({ clave: 'a:' + (t.id || i), i, ...aCombate(s.cat, t, s.app), pagina: true }))
      .filter((x) => x.datos.length)
    // Un equipo de la página y su copia en el servidor son el mismo: manda el de la página.
    const ya = new Set(pagina.map((x) => x.nombre + JSON.stringify(x.datos))),
      copias = new Set(pagina.map((x) => s.copias?.[x.clave]))
    const mios = s.equipos
      .map((x) => ({ clave: 's:' + x.id, nombre: x.nombre, datos: x.datos, id: x.id }))
      .filter((x) => !copias.has(x.id) && !ya.has(x.nombre + JSON.stringify(x.datos)))
    const l = [...pagina, ...mios].map((x) => {
      const mal = faltas(s.cat, x.datos)
      return { ...x, faltas: mal, modo: mal.length ? [] : ModosArena.fallos(s.liga, fichas(s.cat, x.datos)) }
    })
    if (['tipo', 'megas'].includes(s.liga)) l.sort((a, b) => !valeYa(a) - !valeYa(b))
    const u = l.findIndex((x) => x.clave === s.ultimoEquipo || (s.ultimoNombre && x.nombre === s.ultimoNombre))
    if (u > 0 && valeYa(l[u])) l.unshift(...l.splice(u, 1))
    return l
  }
  // El marcado: lo que se ha tocado, si no el último usado y si no el primero que esté listo.
  function marcado(s, lista) {
    if (s.liga === 'aleatorio') return 'azar'
    // Si se ha tocado uno que no vale para el modo, sigue marcado y se explica por qué no vale.
    if (lista.some((x) => x.clave === s.elegido && !x.faltas.length && (!x.modo.length || s.tocado === x.clave))) return s.elegido
    return lista.find(valeYa)?.clave || ''
  }
  const seis = (datos) => `<span class="ar-seis6">${Array.from({ length: 6 }, (_, i) => (datos[i] ? `<span class="ar-mini" title="${e(nomP(datos[i].nombre))}">${criatura(datos[i])}</span>` : '<span class="ar-mini ar-mini-v" aria-hidden="true">+</span>')).join('')}</span>`
  function tarjetaEquipo(x, sel, s) {
    const mal = x.faltas.length,
      no = x.modo.length,
      vale = s.liga === 'tipo' ? T`Vale · Tipo ${nom('T', ModosArena.comunes(fichas(s.cat, x.datos))[0])}` : s.liga === 'megas' ? 'Vale para Solo Megas' : x.ultimo ? 'Último usado' : 'Listo para jugar'
    return `<div class="ar-eq ${mal ? 'ar-eq-mal' : no ? 'ar-eq-no' : ''}">
     <button type="button" class="ar-eq-b" ${mal ? `data-accion="editarEquipo" data-valor="${e(x.clave)}"` : `data-ar="equipo" data-v="${e(x.clave)}" aria-pressed="${sel === x.clave}"`}>
      <span class="ar-eq-m" aria-hidden="true">${ico(mal ? 'aviso' : 'visto')}</span>
      <span class="ar-eq-n"><b data-nt>${e(x.nombre)}</b><small>${mal ? `<span class="ar-eq-f">${e(x.faltas[0].t)}${mal > 1 ? ' ' + T`y ${mal - 1} más` : ''}</span>` : no ? `<span class="ar-eq-f">${e(T`No vale: ${x.modo[0].t}`)}${no > 1 ? ' ' + T`y ${no - 1} más` : ''}</span>` : `<span class="ar-eq-ok">${vale}</span>`}</small></span>
      ${seis(x.datos)}</button>
     ${botonH('editarEquipo', `${ico('lapiz')}<span class="ar-eq-e">${mal ? 'Arreglar' : 'Editar'}</span>`, x.clave, `class="ar-sec" aria-label="${e(T`Editar ${x.nombre}`)}"`)}</div>`
  }
  // Se repinta solo al cambiar de modo y al volver del editor.
  function pasoEquipo(s) {
    const lista = disponibles(s)
    s.elegido = marcado(s, lista)
    const sel = s.elegido
    for (const x of lista) x.ultimo = x.clave === s.ultimoEquipo
    const corte = s.todos ? lista.length : 4,
      reglado = ['tipo', 'megas'].includes(s.liga)
    if (s.liga === 'aleatorio')
      return `<section class="ar-p3 ar-p-eq ar-p-azar" aria-labelledby="ar-p2">${ico('cambio')}<div><h3 id="ar-p2">Tu equipo</h3><p>No tienes que elegir: os toca uno al azar a cada uno.</p></div></section>`
    return `<section class="ar-p3 ar-p-eq" aria-labelledby="ar-p2"><div class="ar-p-cab"><h3 id="ar-p2">Tu equipo</h3>
     ${botonH('crearApp', `${ico('mas')}Crear equipo`, '', `class="${lista.some(valeYa) ? 'ar-sec' : 'go'}"`)}</div>
    ${lista.length ? '' : `<div class="ar-eq-nada"><p>Todavía no tienes equipos. Crea uno o juega con uno al azar.</p>${local('liga', `${ico('cambio')}Jugar con uno al azar`, 'data-v="aleatorio" class="ar-sec"')}</div>`}
    ${reglado && lista.length && !lista.some(valeYa) ? `<p class="ar-eq-nada">${e(T`Ninguno de tus equipos vale para ${T([nombreLiga(s.liga)])}. Crea uno: el buscador solo te enseña los Pokémon que valen.`)}</p>` : ''}
    <div class="ar-nomodo" role="status" hidden></div>
    <div class="ar-eqs">${lista.slice(0, corte).map((x) => tarjetaEquipo(x, sel, s)).join('')}</div>
    ${lista.length > corte ? local('todos', `Ver los ${lista.length} equipos`, 'class="ar-sec"') : ''}
   </section>`
  }
  // Repinta los equipos sin tocar lo demás de la pantalla.
  function ponerEquipos(s = ultimo) {
    const z = $('.ar-p-eq')
    if (!z) return
    const t = document.createElement('div')
    t.innerHTML = pasoEquipo(s)
    z.replaceWith(t.firstElementChild)
    traducir($('.ar-p-eq'))
    sincronizarJugar()
  }
  // Lo que le falta a un equipo de la pestaña Equipos para jugar en un modo. Lo usa el editor mientras se cambia: [{i, t}]
  function repasa(t, app, liga) {
    if (!ultimo?.cat) return []
    const { datos } = aCombate(ultimo.cat, t, app)
    return [...ModosArena.fallos(liga, fichas(ultimo.cat, datos)), ...faltas(ultimo.cat, datos)]
  }
  // Por qué el equipo marcado no puede jugar en ese modo.
  function noVale(s) {
    const x = s.liga !== 'aleatorio' && disponibles(s).find((y) => y.clave === s.elegido)
    if (!x || !x.modo.length) return null
    return { x, t: T`«${x.nombre}» no vale para ${T([nombreLiga(s.liga)])}` }
  }
  const boDe = (s) => (+s.bo === 3 ? 3 : 1)
  const PROPIO = { 4: 10, 6: 15 } // minutos de cada jugador para pensar en toda la partida
  const nombreBo = (bo) => (+bo === 3 ? 'BO3' : 'BO1')
  function portada(s) {
    const { sala } = s.estado
    const noticia = s.noticia ? `<div class="box ar-noticia" role="alert">${ico('aviso')}<p>${e(s.noticia)}</p></div>` : ''
    if (sala) return gente(s) + buscando(s, sala)
    if (s.invitacion) return invitacion(s)
    if (pendienteVistaInicial) {
      pref.vista = VISTA_INICIAL
      pendienteVistaInicial = false
      guardarPref()
    }
    const modo = s.desafio ? 'privado' : modoDe(s.modo)
    // Sin equipos propios se empieza por Aleatorio, que no los necesita.
    s.liga ||= s.app.equipos().length || s.equipos.length ? 'personalizado' : 'aleatorio'
    const portadaModo = ([v, t, d]) => local('liga', `<i class="ar-port-f" aria-hidden="true"></i><span><b>${t}</b><small>${d}</small></span><em aria-hidden="true">${ico('visto')}</em>`, `data-v="${v}" aria-pressed="${v === s.liga}" class="ar-port${v === 'personalizado' ? ' ar-port-n' : ''}"`)
    const pliegue = (titulo, k, h) => `<details class="ar-det ar-pliegue"><summary><span>${titulo}</span><small data-resumen="${k}"></small></summary><div class="ar-lista">${h}</div></details>`
    return `${gente(s)}${noticia}<div class="ar-portada" data-modo="${modo}">
   <div class="ar-pasos3">
   <section class="ar-p3" aria-labelledby="ar-p1"><h3 id="ar-p1">¿Contra quién juegas?</h3>
    <input type="hidden" name="modo" value="${modo}">
    <div class="ar-quien" role="group" aria-labelledby="ar-p1">${MODOS.map(([v, t, d, ic]) => local('modo', `${ico(ic)}<span><b>${t}</b><small>${d}</small></span><em aria-hidden="true">${ico('visto')}</em>`, `data-v="${v}" aria-pressed="${v === modo}" class="ar-rival"`)).join('')}</div>
    <div class="ar-invitado" ${modo === 'privado' ? '' : 'hidden'}>
     <div class="ar-sala-c"><h4>Crea una sala</h4><p>${INVITADO ? 'Elige abajo el modo y tu equipo y pulsa «Crear sala». Te damos un código y un enlace para tu amigo. No hace falta cuenta.' : 'Te damos un código y un enlace para tu amigo.'}</p>${INVITADO ? '' : campo('invitado', 'O invítale por su nombre (opcional)', s.desafio || '', 'maxlength="20" autocomplete="off"')}</div>
     <div class="ar-sala-c"><h4>¿Tienes un código?</h4><p>Escríbelo o pega el enlace que te ha pasado.</p><div class="ar-unir">${campo('codigo', 'Código de la sala', s.codigoSala || '', 'maxlength="200" autocomplete="off" autocapitalize="characters" spellcheck="false"')}${botonH('unirse', `${ico('llave')}Entrar`, '', 'class="ar-sec"')}</div></div>
    </div>
   </section>
   <section class="ar-p3" aria-labelledby="ar-p-modo"><h3 id="ar-p-modo">Modo de juego</h3>
    <div class="ar-portadas" role="group" aria-labelledby="ar-p-modo">${ModosArena.MODOS.map(portadaModo).join('')}</div>
   </section>
   ${pasoEquipo(s)}</div>
   <aside class="ar-lateral">
    <section class="ar-normas" aria-label="Reglas del combate">
     <div class="ar-cuantos"><h4 id="ar-p-seis">Pokémon en el combate</h4><input type="hidden" name="seis" value="${s.seis ? 1 : ''}">
      <div class="ar-bo" role="group" aria-labelledby="ar-p-seis">${[['', 'Eliges cuatro', 'Como en los torneos'], [1, 'Usas los seis', 'Siempre dos contra dos']].map(([v, t, d]) => local('seis', `<b>${t}</b><small>${d}</small>`, `data-v="${v}" aria-pressed="${!!v === !!s.seis}"`)).join('')}</div></div>
     <div class="ar-cuantos ar-hojas"><h4 id="ar-p-hoja">Lista del rival</h4><input type="hidden" name="hoja" value="${s.hoja === 'CTS' ? 'CTS' : 'OTS'}">
      <div class="ar-bo" role="group" aria-labelledby="ar-p-hoja">${[['OTS', 'Lista abierta', 'Ves sus movimientos, habilidad y objeto'], ['CTS', 'Lista cerrada', 'No los ves hasta que los use']].map(([v, t, d]) => local('hoja', `<b>${t}</b><small>${d}</small>`, `data-v="${v}" aria-pressed="${v === (s.hoja === 'CTS' ? 'CTS' : 'OTS')}"`)).join('')}</div></div></section>
    <section class="ar-jugar" aria-label="Jugar"><p class="ar-resumen" aria-live="polite"></p>
     ${botonH('entrar', `${ico('espadas')}<span class="ar-entrar-t">Jugar</span>`, '', 'class="go ar-buscar"')}</section>
    ${pliegue('Cómo se ve el combate', 'vista', `<div class="ar-visual-p"><div class="ar-visual" role="group" aria-label="Cómo ver el combate">${vistas()}</div>${sitios()}<small>La vista y el escenario se mantienen durante la partida. El 3D descarga cerca de 5 MB la primera vez.</small></div>`)}
    ${pliegue('Opciones', 'opciones', `<input type="hidden" name="bo" value="${boDe(s)}">
     <div class="ar-bo" role="group" aria-label="Cuántas partidas">${[[1, 'Una partida', 'BO1'], [3, 'Al mejor de 3', 'BO3']].map(([v, t, c]) => local('bo', `<b>${t}</b><small data-nt>${c}</small>`, `data-v="${v}" aria-pressed="${v === boDe(s)}"`)).join('')}</div>
     <div class="ar-cuadro3">${campo('seleccion', 'Elegir equipo (s)', 120, 'type="number" inputmode="numeric" min="10" max="300"')}${campo('turno', 'Cada turno (s)', 50, 'type="number" inputmode="numeric" min="10" max="300"')}${campo('duracion', 'Partida (min)', 30, 'type="number" inputmode="numeric" min="1" max="60"')}${campo('propio', 'Cada jugador (min)', PROPIO[s.seis ? 6 : 4], 'type="number" inputmode="numeric" min="1" max="60"')}</div>
     <small class="ar-nota-t"></small>`)}
    <div class="ar-ayudas">${botonH('guiado', `${ico('play')}<span>${s.guiadoVisto ? 'Combate guiado' : '¿Primera vez? Combate guiado'}</span>`, '', 'class="ar-guiado-b"')}
    ${guia(s.cat)}</div>
   </aside></div>`
  }
  const OBJETIVOS = {
    rival: 'Un rival',
    ambos: 'Los dos rivales',
    todos: 'Todos los demás, también tu aliado',
    aliado: 'Tu aliado',
    aliados: 'Tú y tu aliado',
    aliadoyo: 'Él mismo o su aliado',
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
    const lista = (tabla, clase, solo) =>
      Object.entries(tabla)
        .filter(([, v]) => !solo || !v.pendiente)
        .map(([k, v]) => '<p><b>' + e(nom(clase, k)) + '</b> · <span>' + e(desc(clase, k, v.desc)) + '</span>' + (v.pendiente ? ' ' + pendienteMarca : '') + '</p>')
        .join('')
    return info(
      'Cómo jugar y tabla de tipos',
      `<p>Son combates dobles a nivel 50 con Pokémon reales de Pokémon Champions. Elige en orden dos titulares y dos reservas. Cada turno das una orden a cada Pokémon en el campo.</p>
   <p>También puedes usar los seis: salen los dos primeros y los otros cuatro esperan detrás.</p>
   <p>El tiempo va como en los torneos. La partida dura 30 minutos como mucho y cada jugador tiene 10 para pensar, o 15 si usáis los seis. Si se acaba el turno, el juego elige por ti. Si gastas todo tu tiempo, pierdes.</p>
   <p>Primero entran los cambios. Después actúa quien tenga más prioridad y, a igualdad, el más rápido. Con Espacio Raro van antes los más lentos.</p>
   <p>Las estadísticas siguen la fórmula de Champions: 66 puntos para repartir, 32 como máximo en cada una, y la naturaleza sube un 10 % una estadística y baja otra.</p>
   <p>Un Pokémon que lleve su megapiedra puede megaevolucionar una vez por partida: enciende el botón «Megaevolucionar» antes de elegir su ataque.</p>
   <p>${VistaEC.t('motor')}</p>
   <div class="ar-tabla-tipos">${Object.entries(cat.tabla)
     .map(([k, v]) => {
       const g = (n) => Object.keys(v).filter((t) => v[t] === n)
       const p = [['×2', g(2)], ['×½', g(0.5)], ['×0', g(0)]].filter(([, l]) => l.length)
       return `<p>${insigniaTipo(k)}<span data-nt>${p.map(([n, l]) => n + ' ' + e(sinMarca(l.map((t) => nom('T', t)).join(', ')))).join(' · ')}</span></p>`
     })
     .join('')}</div>
   ${info('Habilidades', lista(cat.habilidades, 'A', true))}${info('Objetos', lista(cat.objetos, 'I'))}`,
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
  // Equipos guardados en la pestaña Equipos de la página (mismo navegador), pasados al formato de Combates.
  function aCombate(cat, t, app) {
    const por = (o, idc) => Object.keys(o).find((k) => o[k].id === idc)
    const nat = (n) => (cat.naturalezas[n] ? n : app.naturaleza(n) || 'Fuerte')
    return {
      nombre: (window.IdiomaCombates?.nombrePropio?.(t) || t.name || T`Equipo de la página`).slice(0, 40),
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
          ...(m.shiny ? { brillo: true } : {}),
        }
      }),
    }
  }
  function equipos(s) {
    const lista = disponibles(s)
    const una = (x) => {
      const id = x.clave.slice(2),
        mal = x.faltas.length,
        no = x.modo.length
      return `<article class="box ar-equipo"><div class="ar-titulo-equipo"><h4 data-nt>${e(x.nombre)}</h4><small>${x.pagina ? 'De la pestaña Equipos' : 'Guardado en Combates'}</small></div>
     <div class="ar-seis">${x.datos.map((d) => `<span title="${e(nomP(d.nombre))}"><span class="ar-mini">${criatura(d)}</span><small>${e(nomP(d.nombre))}</small></span>`).join('')}</div>
     ${mal || no ? `<ul class="ar-faltas">${[...x.faltas, ...x.modo.map((f) => ({ t: T`No vale para ${T([nombreLiga(s.liga)])}: ${f.t}` }))].slice(0, 4).map((f) => `<li>${e(f.t)}</li>`).join('')}</ul>` : ''}
     <div class="ar-fila">${mal ? boton('editarEquipo', 'Arreglar', x.clave, 'class="go"') : boton('usar', 'Jugar con este', x.clave, 'class="go"') + boton('editarEquipo', 'Editar', x.clave, 'class="ar-sec"')}${x.pagina ? '' : boton('duplicar', 'Duplicar', id, 'class="ar-sec"') + boton('eliminar', 'Eliminar', id, 'class="ar-sec ar-peligro"')}</div></article>`
    }
    return `<section class="ar-equipos" aria-labelledby="ar-eq-t">
   <div class="ar-sec-cab"><div><h3 id="ar-eq-t">Mis equipos</h3><p>Los de la pestaña Equipos y los que guardas aquí.</p></div><div class="ar-fila">${botonH('crearApp', `${ico('mas')}Crear equipo`, '', 'class="go"')}${botonH('nuevo', `${ico('espadas')}Equipo ya hecho`, '', 'class="ar-sec"')}</div></div>
   <div class="ar-equipos-l">${lista.map(una).join('') || '<p class="box ar-vacio">Todavía no tienes equipos. Pulsa «Crear equipo» y lo tendrás aquí y en la pestaña Equipos.</p>'}</div></section>`
  }
  function social(s) {
    return `<section class="ar-social">
   ${PUBLICO ? '' : caja(`<h3>Ver el combate de un amigo</h3><div class="ar-unir">${campo('espectador', 'Código que te ha pasado', '', 'autocomplete="off"')}${botonH('observar', `${ico('ojo')}Ver`, '', 'class="ar-sec"')}</div>`)}
   ${caja(`<h3>Buscar entrenador</h3>${campo('rival', 'Nombre de usuario', '', 'autocomplete="off"')}${fila(botonH('amistad', `${ico('mas')}Solicitar amistad`, '', 'class="ar-sec"') + botonH('buscar', `${ico('lupa')}Ver perfil`, '', 'class="ar-sec"'))}`)}
   <div class="ar-amigos">${
     s.amigos
       .map(
         (u) => `<article class="box ar-amigo">
     <div class="ar-entrenador">${avatar(u, 'ar-avatar-m')}<div><b data-nt>${e(u.nombre)}</b><span class="ar-linea ${u.conectado ? 'si' : ''}">${u.conectado ? 'En línea' : 'Sin conexión'}</span><span class="ar-estado-am">${{ amigos: 'Amigos', recibida: 'Te ha enviado una solicitud', enviada: 'Solicitud enviada' }[u.estado]}</span></div></div>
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
    return T`${f.victorias} victorias · ${f.derrotas} derrotas · ${f.empates} empates · ${f.porcentaje} %`
  }
  function perfil(s) {
    const p = s.perfil,
      mio = p.nombre === s.estado.yo.nombre
    const total = p.victorias + p.derrotas + p.empates
    return `<section class="ar-perfil">
   <div class="box ar-perfil-cab">
    ${avatar(p, 'ar-avatar-xl')}
    <div class="ar-perfil-id"><h3 data-nt>${e(p.nombre)}</h3><span class="ar-linea ${p.conectado ? 'si' : ''}">${p.conectado ? 'En línea' : 'Sin conexión'}</span>
    <div class="ar-insignias">${!PUBLICO ? '' : p.ligas.map((l, i) => `<span class="ar-insignia" title="${e(nombreLiga(l.liga))}">${e([l.insignia, p.ligas3?.[i]?.insignia].filter(Boolean).join('') || '—')}<small>${e(nombreLiga(l.liga))}</small></span>`).join('')}</div></div>
    <div class="ar-anillo" style="--p:${p.porcentaje}" role="img" aria-label="${p.porcentaje} % de victorias"><b>${p.porcentaje} %</b><small>victorias</small></div>
   </div>
   <div class="ar-kpis">
    <div class="box"><b>${p.victorias}</b><span>Victorias</span></div><div class="box"><b>${p.derrotas}</b><span>Derrotas</span></div><div class="box"><b>${p.empates}</b><span>Empates</span></div><div class="box"><b>${total}</b><span>Series</span></div>
   </div>
   <p class="ar-sr">${balance(p)}</p>
   <div class="ar-ligas">${(PUBLICO ? p.ligas : [])
     .map((l, i) => {
       const uno = (x) => (x ? `<div class="ar-liga-bo"><i data-nt>${nombreBo(x.bo)}</i><b>${x.elo} Elo</b><small>${x.puesto ? 'Puesto mundial ' + x.puesto : 'Sin clasificar'} ${e(x.insignia)}</small>${x.puesto ? `<small data-nt>${T`${x.victorias} V · ${x.derrotas} D`}</small>` : ''}</div>` : '')
       return `<div class="box ar-liga"><span>${e(nombreLiga(l.liga))}</span><div class="ar-liga-2">${uno(l)}${uno(p.ligas3?.[i])}</div></div>`
     })
     .join('')}</div>
   ${mio ? caja(`<h3>Cambia de entrenador</h3>${selectorAvatar(s.cat.avatares, p.avatar)}${boton('avatar', 'Guardar', '', 'class="go"')}`, 'ar-perfil-av') : ''}
   ${mio ? botonH('salir', `${ico('puerta')}Cerrar sesión`, '', 'class="ar-sec ar-salir"') : ''}
   <section class="box ar-historial" aria-labelledby="ar-hist-t"><h3 id="ar-hist-t">Últimos combates</h3>
   ${
     p.historial
       .map(
         (h) => `<div class="ar-partida ${h.resultado === 'Victoria' ? 'gana' : h.resultado === 'Derrota' ? 'pierde' : 'empata'}">
     <span class="ar-res">${e(h.resultado)}</span><span class="ar-partida-d"><b>${e(T`ante ${jugador(h.rival)}`)}</b><small>${e(new Date(h.fecha).toLocaleDateString(document.documentElement.lang || 'es'))}${nombreModo(h.modo) ? ' · ' + e(nombreModo(h.modo)) : ''} · ${e(nombreLiga(h.liga))}${h.bo === 3 ? ` · <span data-nt>BO3 ${h.marcador.join('–')}</span>` : ''}</small></span>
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
       <span class="ar-corona" aria-hidden="true">${e(f.insignia)}</span>${avatar(f, 'ar-avatar-g')}<b data-nt>${e(f.nombre)}</b><span>${f.elo} Elo</span><small>${T`${f.victorias} V · ${f.derrotas} D`}</small>
       <div class="ar-peana"><strong>${f.puesto}</strong></div>${boton('perfil', 'Perfil', f.nombre, 'class="ar-enlace"')}</div>`,
      )
      .join('')
    return `<section class="ar-ranking" aria-labelledby="ar-rk-t">
   <div class="box ar-rk-filtros"><h3 id="ar-rk-t">Top 100 Rank</h3>
   <div class="ar-bo" role="group" aria-label="Cuántas partidas">${[[1, 'Una partida'], [3, 'Al mejor de 3']].map(([v, t]) => botonH('tablaBo', `<b data-nt>${nombreBo(v)}</b><small>${t}</small>`, v, `aria-pressed="${v === (r.bo || 1)}"`)).join('')}</div>
   <div class="ar-cuadro3">${select('liga', 'Modo', ModosArena.MODOS.map(([v, n]) => [v, n]), r.liga)}${select('mes', 'Temporada', r.temporadas, r.mes)}${botonH('tabla', `${ico('lupa')}Actualizar`, '', 'class="ar-sec"')}</div>
   <small>Cada modo tiene un Elo a una partida y otro al mejor de 3. Una serie cuenta como una sola victoria o derrota.</small></div>
   <div class="box ar-tu-puesto"><strong data-nt>${T`Tu posición`} · ${r.yo.puesto ?? T`Sin clasificar`} · ${r.yo.elo} Elo ${r.yo.insignia}</strong><span>${balance(r.yo)}</span></div>
   ${r.top.length ? `<div class="ar-podio">${podio}</div>` : '<p class="box ar-vacio">Aún no hay jugadores</p>'}
   ${
     r.top.length > 3
       ? `<ol class="box ar-tabla" start="4">${r.top
           .slice(3)
           .map(
             (f) => `<li class="${f.nombre === yo ? 'yo' : ''}"><span class="ar-pos">${f.puesto}</span>${avatar(f)}<span class="ar-tabla-n"><b data-nt>${e(f.nombre)}</b><small data-nt>${balance(f)} · ${T`Racha ${f.racha}`}</small></span><span class="ar-tabla-elo">${f.elo}<small>Elo</small></span>${boton('perfil', 'Perfil', f.nombre, 'class="ar-enlace"')}</li>`,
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
           `<article class="box ar-directo-t"><span class="ar-vivo">En directo</span><b data-nt>${e(x.a)} ${T`contra`} ${e(x.b)}</b><small>${e(nombreLiga(x.liga))}</small>${botonH('observar', `${ico('ojo')}Ver combate`, x.id, 'class="go"')}</article>`,
       )
       .join('') || '<p class="box ar-vacio">No hay combates públicos ahora mismo.</p>'
   }</div></section>`
  }

  // ---------- Combate ----------
  // memoria guarda la última vista recibida para reproducir solo lo que cambia entre versiones.
  // ---------- Combate ----------
  // memoria guarda la última vista recibida para reproducir solo lo que cambia entre versiones.
  let memoria = { clave: null, version: -1, vista: null },
    ultimaVista = null,
    enRepeticion = false,
    ladoVisto = 0 // en una repetición, el lado que se ve de espaldas
  const abajoDe = (c) => (c.yo >= 0 ? c.yo : ladoVisto)
  const barra = (v) => (v > 50 ? 'alta' : v > 20 ? 'media' : 'baja')
  const NOMBRE_COND = {
    sol: 'Sol', lluvia: 'Lluvia', arena: 'Tormenta de arena', nieve: 'Nieve', turbulencia: 'Turbulencias',
    hierba: 'Campo de Hierba', eléctrico: 'Campo Eléctrico', psíquico: 'Campo Psíquico', niebla: 'Campo de Niebla', espacio: 'Espacio Raro',
    viento: 'Viento Afín', reflejo: 'Reflejo', pantalla: 'Pantalla de Luz', velo: 'Velo Aurora', velosagrado: 'Velo Sagrado', neblina: 'Neblina',
    rocas: 'Trampa Rocas', púas: 'Púas', toxipúas: 'Púas Tóxicas', red: 'Red Viscosa',
  }
  // Explicaciones cortas de lo que hay en el campo y de lo que le pasa a un Pokémon.
  const EXPLICA = {
    sol: 'Los ataques de Fuego hacen un 50 % más de daño y los de Agua, la mitad. Nadie puede congelarse.',
    lluvia: 'Los ataques de Agua hacen un 50 % más de daño y los de Fuego, la mitad. Trueno y Vendaval no fallan.',
    arena: 'Al acabar el turno quita PS a todos menos a los de tipo Roca, Tierra y Acero. Los de Roca aguantan más los ataques especiales.',
    nieve: 'Los de tipo Hielo aguantan un 50 % más los ataques físicos. Ventisca no falla.',
    turbulencia: 'Los puntos débiles del tipo Volador dejan de serlo.',
    hierba: 'Los que tocan el suelo hacen más daño con Planta y recuperan algo de PS cada turno. Terremoto hace la mitad.',
    eléctrico: 'Los que tocan el suelo hacen más daño con Eléctrico y no pueden dormirse.',
    psíquico: 'Los que tocan el suelo hacen más daño con Psíquico y no reciben ataques con prioridad.',
    niebla: 'Los que tocan el suelo no sufren problemas de estado y reciben la mitad de daño de Dragón.',
    espacio: 'Mientras dura, los Pokémon más lentos atacan antes que los rápidos.',
    viento: 'Los Pokémon de ese lado van al doble de velocidad.',
    reflejo: 'Los Pokémon de ese lado reciben un tercio menos de daño de los ataques físicos.',
    pantalla: 'Los Pokémon de ese lado reciben un tercio menos de daño de los ataques especiales.',
    velo: 'Los Pokémon de ese lado reciben un tercio menos de daño de todos los ataques.',
    velosagrado: 'Los Pokémon de ese lado no pueden sufrir problemas de estado.',
    neblina: 'A los Pokémon de ese lado no se les pueden bajar las estadísticas.',
    rocas: 'Quita PS a los Pokémon que entran en ese lado. Duele más a los débiles contra Roca.',
    púas: 'Quita PS a los Pokémon que entran en ese lado tocando el suelo.',
    toxipúas: 'Envenena a los Pokémon que entran en ese lado tocando el suelo.',
    red: 'Baja la velocidad de los Pokémon que entran en ese lado tocando el suelo.',
    quemadura: 'Pierde PS al acabar cada turno y sus ataques físicos hacen la mitad de daño.',
    parálisis: 'Va a la mitad de velocidad y a veces no puede moverse.',
    veneno: 'Pierde PS al acabar cada turno.',
    tóxico: 'Pierde PS al acabar cada turno, y cada vez más.',
    sueño: 'No puede atacar hasta que se despierte.',
    congelación: 'No puede moverse hasta que se descongele.',
    sustituto: 'Un muñeco recibe los golpes en su lugar hasta que se rompa.',
    confuso: 'A veces se golpea a sí mismo en vez de atacar.',
    drenadoras: 'Cada turno pierde PS y los recupera el rival.',
    mofa: 'Solo puede usar movimientos que hacen daño.',
    'otra vez': 'Tiene que repetir el último movimiento.',
    anulación: 'No puede usar uno de sus movimientos.',
    enamorado: 'A veces no ataca al Pokémon del que está enamorado.',
    tormento: 'No puede usar dos veces seguidas el mismo movimiento.',
    bostezo: 'Se dormirá al final del próximo turno si no lo cambias.',
    salazón: 'Pierde PS cada turno, y el doble si es de tipo Agua o Acero.',
    maldición: 'Pierde un cuarto de sus PS cada turno.',
    concentrado: 'Es más fácil que sus ataques sean críticos.',
    anticura: 'No puede recuperar PS.',
    'sin sonido': 'No puede usar movimientos de sonido.',
    arraigo: 'Recupera PS cada turno, pero no puede cambiarse.',
    'acua aro': 'Recupera un poco de PS cada turno.',
    atrapado: 'Pierde PS cada turno y no puede cambiarse.',
    caramelo: 'Su velocidad baja cada turno durante tres turnos.',
    levitón: 'Flota: no le afectan los ataques de Tierra.',
    comandando: 'Está dentro de la boca de Dondozo: no recibe daño ni recibe órdenes.',
    recarga: 'Tiene que descansar este turno.',
    oculto: 'Está fuera de alcance hasta que ataque el próximo turno.',
    mega: 'Ha megaevolucionado: cambian sus estadísticas y, a veces, su tipo y su habilidad. Dura toda la partida.',
    transformado: 'Copia el aspecto, el tipo y los movimientos de otro Pokémon.',
  }
  // Las clases de CSS usan nombres sin tildes.
  const claseCond = (n) => ({ hierba: 'pradera', eléctrico: 'carga', psíquico: 'psiquico', púas: 'puas', toxipúas: 'toxipuas' })[n] || n
  const NOMBRE_VOL = { 'otra vez': 'Otra Vez', comandando: 'Al mando', oculto: 'Oculto' }
  const mayus = (t) => t[0].toUpperCase() + t.slice(1)
  // Vida en números: PS exactos en los tuyos y porcentaje en los del rival, que es lo único que se sabe de ellos.
  const psDePlaca = (x) => (x.stats ? `${x.ps}<i>/${x.stats[0]}</i>` : `${x.vida ?? 0}<i>%</i>`)
  // El problema de estado se reconoce por el dibujo y el color antes de leerlo.
  const DIBUJO_ESTADO = {
    quemadura: 'M8.6 1c.5 2.6 4.4 4.3 4.4 8.2A5 5 0 0 1 8 14.500 5 5 0 0 1 3 9.300C3 7 4.300 5.800 4.900 4.300c.9.600 1.300 1.300 1.500 2.100C7.700 5.200 8.700 3.400 8.600 1z',
    veneno: 'M8 1.500c2 2.900 4.500 5.300 4.500 8.200a4.500 4.500 0 0 1-9 0c0-2.900 2.500-5.300 4.500-8.200zM6 8.600a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200zm4 0a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200z',
    parálisis: 'M9.500 1 3.500 9h3.700l-1 6 6.300-8.500H8.600z',
    sueño: 'M2.500 3h6v1.700L5 9h3.700v1.800H2.300V9.100L5.800 4.800H2.500zM9.800 8h4v1.300l-2.200 2.900h2.300v1.500H9.600v-1.300l2.200-2.900h-2z',
    congelación: 'M7.200 1h1.600v2.300l1.500-1 .8 1.300-2.300 1.500v1.600l1.400-.8.200-2.700 1.500.1-.1 1.800 2-1.100.8 1.300-2 1.200 1.600.8-.7 1.400-2.400-1.300-1.400.9 1.400.8 2.400-1.300.7 1.400-1.600.8 2 1.200-.8 1.300-2-1.100.1 1.800-1.500.1-.2-2.700-1.400-.8v1.600l2.300 1.500-.8 1.300-1.500-1V15H7.200v-2.300l-1.500 1-.8-1.300 2.300-1.500V9.300l-1.400.8-.2 2.700-1.500-.1.1-1.800-2 1.100-.8-1.300 2-1.200-1.600-.8.7-1.400 2.400 1.300 1.400-.8-1.400-.9-2.400 1.300-.7-1.400 1.600-.8-2-1.200.8-1.300 2 1.100-.1-1.800 1.500-.1.200 2.700 1.400.8V5.100L4.900 3.600l.8-1.300 1.500 1z',
  }
  const chipEstado = (n) => `<span class="ar-alt ar-alt-${e(n.normalize('NFD').replace(/[^a-z]/gi, ''))}"><svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="${DIBUJO_ESTADO[n === 'tóxico' ? 'veneno' : n] || ''}"/></svg>${e(T([ESTADO_L[n]?.[0] || mayus(n)]))}</span>`
  // Fila de avisos: estado, cambios y efectos activos. Lo que no cabe se resume en «+n» (ver ajustarChips).
  function pieDePlaca(x) {
    const mods = Object.entries(x.mod || {}).filter(([, v]) => v)
    return `<span class="ar-placa-t">${insigniaTipo(x.tipos || [], true)}</span><span class="ar-placa-a">${
      x.estado ? chipEstado(x.estado) : ''
    }${mods.map(([kk, vv]) => `<span class="ar-mod ${vv > 0 ? 'sube' : 'baja'}">${e(T([cortas[kk] || kk]))} ${vv > 0 ? '+' : '−'}${Math.abs(vv)}</span>`).join('')}${(x.vol || [])
      .map((v) => `<span class="ar-vol">${e(NOMBRE_VOL[v] || v)}</span>`)
      .join('')}</span>`
  }
  // Un Ditto transformado sigue llamándose Ditto: así se distingue de su copia.
  const cabDePlaca = (x) => `<b>${e(nomC((!x.transformado && x.especie) || x.nombre))}</b>${SEXO[x.sexo] ? `<span class="ar-sexo ar-sexo-${x.sexo}" role="img" aria-label="${SEXO[x.sexo][1]}">${SEXO[x.sexo][0]}</span>` : ''}<small class="ar-nv" aria-label="Nivel 50">Nv.50</small>`
  const SEXO = { M: ['♂', 'Macho'], F: ['♀', 'Hembra'] }
  const fotoDePlaca = (x) => criatura(x).replace(' loading="lazy"', '')
  // La placa inclinada del juego: el dibujo baja por la izquierda y la barra de vida queda debajo del nombre.
  const FORMA_PLACA = '<svg class="ar-placa-forma" viewBox="0 0 570 176" preserveAspectRatio="none" aria-hidden="true"><linearGradient id="ar-pf-luz"><stop stop-color="#fff" stop-opacity=".38"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient><path class="ar-pf-fondo" d="M92 5H556Q572 5 567 20L548 76Q543 90 528 90H216Q196 90 187 108L161 158Q153 171 138 171H16Q1 171 6 157L50 34Q62 5 92 5Z"/><path fill="url(#ar-pf-luz)" d="M92 5H556Q572 5 567 20L548 76Q543 90 528 90H216Q196 90 187 108L161 158Q153 171 138 171H16Q1 171 6 157L50 34Q62 5 92 5Z"/><path class="ar-pf-fin" d="M500 9H554Q566 9 562 21L544 73Q540 86 527 86H474Z"/></svg>'
  function placa(x, l, k, propio) {
    const v = x.vida ?? 0
    return `<button type="button" class="ar-placa ${propio ? 'ar-placa-yo' : ''}" data-ar="mira" data-l="${l}" data-i="${x.i}" data-lado="${l}" data-puesto="${k}" data-ficha="${x.i}" data-nombre="${e(x.nombre)}">
    <span class="ar-placa-caja">${FORMA_PLACA}
    <span class="ar-placa-foto" data-imagen="${e(x.especieId)}">${fotoDePlaca(x)}</span>
    <span class="ar-placa-cab">${cabDePlaca(x)}</span>
    <span class="ar-vida" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}" aria-label="${e(T`PS de ${nomP(x.nombre)}`)}" data-nivel="${barra(v)}"><i style="transform:scaleX(${v / 100})"></i><u style="transform:scaleX(${v / 100})"></u></span>
    <span class="ar-ps">${psDePlaca(x)}</span></span>
    <span class="ar-placa-pie">${pieDePlaca(x)}</span></button>`
  }
  // Muñeco que ocupa el sitio de quien usa Sustituto.
  const MUNECO = '<svg class="ar-muneco" viewBox="0 0 60 60" aria-hidden="true"><path d="M18 14 12 5l12 5h12l12-5-6 9c5 5 6 13 3 18 4 4 6 9 5 15-1 7-8 9-20 9S11 54 10 47c-1-6 1-11 5-15-3-5-2-13 3-18z" fill="#7fc98a" stroke="#2f6b3c" stroke-width="2.5" stroke-linejoin="round"/><path d="M23 24v5M37 24v5M25 35h10" stroke="#1d3a24" stroke-width="3" stroke-linecap="round"/></svg>'
  const clasePuesto = (x) => {
    const vol = x.vol || []
    return `ar-puesto ${x.mega || x.transformado ? 'ar-transformado' : ''} ${vol.includes('sustituto') ? 'ar-con-sustituto' : ''} ${vol.includes('oculto') || vol.includes('comandando') ? 'ar-oculto' : ''} ${x.estado ? 'ar-est-' + x.estado.normalize('NFD').replace(/[^a-z]/gi, '') : ''}`
  }
  // El punto de apoyo es el suelo: CampoArena coloca el dibujo encima, con sus sombras.
  // Tu Zoroark se dibuja con su disfraz hasta que se rompe la ilusión; en la placa sigues viendo quién es.
  const disfrazado = (x) => (x?.dis ? { ...x, ...x.dis } : x)
  function puesto(x, l, k, pos, vista) {
    x = disfrazado(x)
    const lista = fotos(x, vista === 'espalda'),
      m = lista[0]?.match(/\/(ani|ani-back)\/([^/]+)\.gif/),
      probada = buenas.get(lista[0]) // la que ya se ha descargado y medido
    const [src, ...resto] = probada ? lista.slice(lista.indexOf(probada)) : lista
    const quieta = src && !/\.gif$/.test(src)
    // En reposo cada uno respira a su ritmo: nunca van todos a la vez.
    const s = semilla(x.especieId + pos),
      ritmo = 2.6 + (s % 17) / 10
    const img = src
      ? duerme(`<img src="${e(src)}" data-r="${e(resto.join('|'))}" ${m ? `data-m="${m[1] === 'ani' ? 'f' : 'b'}${e(m[2])}"` : ''} alt="" decoding="${probada ? 'sync' : 'async'}" draggable="false">`)
      : marcador(x)
    return `<div class="${clasePuesto(x)}" ${quieta ? 'data-quieta' : ''} data-pos="${pos}" data-lado="${l}" data-puesto="${k}" data-ficha="${x.i}" data-imagen="${e(x.especieId)}" data-altura="${x.altura || ''}" data-nombre="${e(x.nombre)}" style="--t:${tipoDe(x.tipos).c};--ritmo:${ritmo}s;--fase:${-((s >> 5) % 40) / 10}s">
    <i class="ar-anillo-s"></i><canvas class="ar-silueta" aria-hidden="true"></canvas><i class="ar-contacto"></i><div class="ar-sprite"><div class="ar-cuerpo">${img}${MUNECO}</div></div></div>`
  }
  // Un punto por cada Pokémon que se juega (cuatro, o los seis): los que siguen en pie.
  const cuantos = (V) => ((V.reglas || ultimaVista?.reglas)?.seis ? 6 : 4)
  function enPie(V, l) {
    const lado = V.lados[l]
    return Math.max(0, cuantos(V) - lado.vidas.filter((v, i) => v === 0 && (!lado.elegidos || lado.elegidos.includes(i))).length)
  }
  function vivosDe(V, l) {
    const n = enPie(V, l)
    return `<span class="ar-vivos" data-vivos="${l}" role="img" aria-label="${n} de ${cuantos(V)} en pie">${Array.from({ length: cuantos(V) }, (_, i) => `<i class="${i < n ? '' : 'fuera'}"></i>`).join('')}</span>`
  }
  // Los seis de cada lado en pequeño. Sale de la escena que se está viendo, no del resultado: así no se adelanta nada.
  // Del rival solo se marca lo que ya ha salido al campo; los que no, quedan «sin ver».
  function seisDe(V, l) {
    const s = V.lados[l]
    return `<span class="ar-seis" role="group" aria-label="${e(sinMarca(T`Los seis de ${nomJ(V, l)}`))}">${s.equipo
      .map((x, i) => {
        const [clase, t] = s.puestos.some((y) => y?.i === i) ? ['campo', 'en el campo']
          : s.vidas[i] === 0 ? ['cae', 'debilitado']
            : s.elegidos ? (s.elegidos.includes(i) ? ['', 'en la reserva'] : ['no', 'no juega esta partida'])
              : s.vidas[i] == null ? ['no', 'sin ver'] : ['', 'en la reserva']
        return `<button type="button" class="ar-seis-b ${clase}" data-ar="ficha" data-l="${l}" data-i="${i}" aria-label="${e(sinMarca(nomP(x.nombre)))}: ${e(T([t]))}">${icono(x)}</button>`
      })
      .join('')}</span>`
  }
  // Junto a las placas de cada lado: los que quedan en pie y el tiempo del turno, que es el mismo para los dos.
  const relojCampo = () => (enRepeticion ? '' : reloj(ultimaVista))
  function condiciones(c, abajo) {
    const l = []
    const turnos = (n) => (n === '∞' ? '' : ' · ' + n)
    if (c.clima) l.push([c.clima.nombre, NOMBRE_COND[c.clima.nombre] + turnos(c.clima.restan)])
    if (c.terreno) l.push([c.terreno.nombre, NOMBRE_COND[c.terreno.nombre] + turnos(c.terreno.restan)])
    if (c.espacio) l.push(['espacio', 'Espacio Raro · ' + c.espacio.restan])
    c.lados.forEach((s, i) =>
      Object.entries(s.cond || {}).forEach(([k, n]) => l.push([k, NOMBRE_COND[k] + (CAPAS.includes(k) ? (n > 1 ? ' ×' + n : '') : ' · ' + n), i === abajo ? 'mio' : 'suyo'])),
    )
    return l
  }
  // La máquina no es un jugador con apodo (el servidor no deja llamarse así): su nombre sí se traduce.
  const jugador = (n) => (n === 'Máquina' ? T([n]) : n)
  const nomJ = (c, l) => jugador(c.jugadores[l].nombre)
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
    const abajo = abajoDe(c)
    return [
      [1 - abajo, 'r'],
      [abajo, 'p'],
    ]
  }
  const CAPA = {
    clima: (V) => (V.clima ? `ar-clima ar-clima-${claseCond(V.clima.nombre)}` : ''),
    terreno: (V) => (V.terreno ? `ar-terreno ar-terreno-${claseCond(V.terreno.nombre)}` : ''),
    espacio: (V) => (V.espacio ? 'ar-espacio-raro' : ''),
  }
  // Pantallas, viento y trampas de cada lado, dibujados en su mitad del suelo.
  const ladoFx = (V, l) => Object.keys(V.lados[l].cond || {}).map((k) => `<i class="ar-lc ar-lc-${claseCond(k)}"></i>`).join('')
  // De qué tipo es cada efecto: le da color e icono a su aviso.
  const TIPO_COND = { sol: 'Fuego', lluvia: 'Agua', arena: 'Roca', nieve: 'Hielo', turbulencia: 'Volador', hierba: 'Planta', eléctrico: 'Eléctrico', psíquico: 'Psíquico', niebla: 'Hada', espacio: 'Psíquico', viento: 'Volador', reflejo: 'Lucha', pantalla: 'Psíquico', velo: 'Hielo', velosagrado: 'Normal', neblina: 'Hielo', rocas: 'Roca', púas: 'Tierra', toxipúas: 'Veneno', red: 'Bicho' }
  const chipsCond = (V, c) =>
    condiciones({ ...V, yo: c.yo }, abajoDe(c))
      .map(([k, t, de]) => `<button type="button" data-ar="que" data-q="${e(k)}" class="ar-cond ar-cond-${claseCond(k)} ${de || ''}" style="--t:${tipoDe(TIPO_COND[k]).c}">${icoTipo(TIPO_COND[k])}<span>${e(t)}</span>${de ? oculto(de === 'mio' ? ' en tu lado' : ' en el lado rival') : ''}</button>`)
      .join('')
  const hueco = (V, c, l, k, pos, enCurso) => (!enCurso && c.fase === 'relevo' && V.lados[l].faltan?.includes(k) ? `<div class="ar-vacio-p" data-pos="${pos}" aria-hidden="true"></div>` : '')
  // Quién ganó una partida de la serie, dicho para quien mira.
  const quienGana = (c, p) => (!p ? '' : p.ganador == null ? T`Empate` : c.yo < 0 ? T`Gana ${nomJ(c, p.ganador)}` : p.ganador === c.yo ? T`La has ganado tú` : T`La ha ganado ${nomJ(c, p.ganador)}`)
  // La serie de un vistazo: una ficha por partida.
  function serie(c, ver) {
    if (c.reglas.bo < 2 || !c.partidas) return ''
    const yo = abajoDe(c),
      acabada = c.fase === 'fin'
    const fichas = Array.from({ length: c.reglas.bo }, (_, i) => {
      const p = c.partidas.find((x) => x.n === i + 1)
      const clase = p ? (p.ganador == null ? 'empate' : p.ganador === yo ? 'gana' : 'pierde') : !acabada && i + 1 === c.partida + (c.fase === 'entre' ? 1 : 0) ? 'ahora' : 'falta'
      const dice = p ? quienGana(c, p) : clase === 'ahora' ? (c.fase === 'entre' ? T`La siguiente` : T`Ahora`) : acabada ? T`No hizo falta` : T`Por jugar`
      const h = `<i data-nt>${i + 1}</i><span data-nt>${e(dice)}</span>`
      return p && ver ? botonH('repeticion', h + ico('play') + oculto('Ver repetición'), c.id + '|' + p.n, `class="ar-serie-p ${clase}"`) : `<div class="ar-serie-p ${clase}">${h}</div>`
    })
    return `<div class="ar-serie" role="group" aria-label="Partidas de la serie">${fichas.join('')}</div>`
  }
  function cartelFinal(c, enCurso) {
    if (c.fase === 'fin') {
      const gana = c.ganador,
        propio = c.yo >= 0
      const t = gana == null ? 'Empate' : propio ? (gana === c.yo ? '¡Victoria!' : 'Derrota') : T`Gana ${nomJ(c, gana)}`
      const clase = gana == null ? 'empate' : propio && gana !== c.yo ? 'derrota' : 'victoria'
      return `<div class="ar-final ar-final-${clase} ${enCurso ? 'ar-tras' : ''}">${gana != null ? avatar(c.jugadores[gana], 'ar-avatar-xl') : ''}<strong>${e(t)}</strong>${c.reglas.bo > 1 ? `<b class="ar-final-m" data-nt>${c.marcador[abajoDe(c)]}–${c.marcador[1 - abajoDe(c)]}</b>` : ''}<span>${e(c.motivo || '')}</span></div>`
    }
    if (c.fase === 'entre')
      return `<div class="ar-final ar-final-entre ${enCurso ? 'ar-tras' : ''}"><strong>${T`Partida ${c.partida} terminada`}</strong><span>${e(quienGana(c, c.partidas?.at(-1)))}</span><span>${T`Vais ${c.marcador[abajoDe(c)]} – ${c.marcador[1 - abajoDe(c)]}. La siguiente empieza en`} <span data-fin="${c.limite}"></span></span></div>`
    return ''
  }
  function escenarioDe(c, clave) {
    const l = Object.keys(CampoArena.ESCENAS)
    if (l.includes(pref.escenario)) return pref.escenario
    if (c?.modo === 'clasificatorio') return 'final'
    return l[semilla(clave || 'x') % l.length]
  }
  // Foto del campo en el que se va a jugar, para la pantalla de elegir. Con «Al azar» también: el reparto es el de ESTILOS.sitios (combate3d/puente.js).
  const AZAR3 = { zafiro: { arena: 'pradera', final: 'liga', carmesi: 'canon', atardecer: 'otono', pradera: 'bosque', glaciar: 'nieve', playa: 'playa', cueva: 'cueva', agua: 'agua', otro: 'bosque' }, revolution: { glaciar: 'planeta', carmesi: 'fragua', atardecer: 'piedra', pradera: 'piedra', playa: 'marea', agua: 'marea', cueva: 'fragua', otro: 'neon' } }
  function fotoCampo(c, clave) {
    const v = pref.vista,
      n = escenarioDe(c, clave)
    if (v === '2d') return CampoArena.fondo(n)
    const k = SITIOS[v].some(([x]) => x === pref.sitios[v]) ? pref.sitios[v] : AZAR3[v][n] || AZAR3[v].otro
    return `<img src="combate3d/vistas/elige-${v}-${k}.webp" alt="" decoding="async" draggable="false">`
  }
  function escenario(V, c, clave, enCurso) {
    const nombreEsc = escenarioDe(c, clave)
    let sprites = '',
      placas = ''
    for (const [l, fila] of filas(c)) {
      placas += `<div class="ar-huds ar-huds-${fila}"><div class="ar-tramo">${fila === 'r' ? `<div class="ar-condiciones">${chipsCond(V, c)}</div>` : local('cajon', ico('historial'), 'data-v="ar-cajon-log" class="ar-b-log" aria-label="Qué ha pasado"')}<div class="ar-fuerzas" data-fuerzas="${l}"><span>${seisDe(V, l)}</span><span>${vivosDe(V, l)}</span><span>${relojCampo()}</span></div></div>`
      for (const k of [0, 1]) {
        const x = ocupante(V, l, k),
          pos = fila + k
        sprites += x ? puesto(x, l, k, pos, fila === 'r' ? 'frente' : 'espalda') : hueco(V, c, l, k, pos, enCurso)
        placas += `<div class="ar-hud" data-hud="${l}${k}">${x ? placa(x, l, k, l === c.yo) : ''}</div>`
      }
      placas += '</div>'
    }
    const [[arriba], [abajo]] = filas(c)
    return `<div class="ar-escena ${pref.anim === 'no' ? 'ar-quieto' : ''}" data-escenario="${nombreEsc}">
    <div class="ar-estadio">${duerme(CampoArena.fondo(nombreEsc))}<i class="ar-luz"></i></div>
    ${['terreno', 'espacio', 'clima'].map((k) => `<div data-capa="${k}" class="${CAPA[k](V)}" aria-hidden="true"><i></i><i></i></div>`).join('')}
    <div class="ar-destellos" aria-hidden="true"></div>
    <div class="ar-lado-fx ar-lado-fx-r" data-lfx="${arriba}" aria-hidden="true">${ladoFx(V, arriba)}</div>
    <div class="ar-lado-fx ar-lado-fx-p" data-lfx="${abajo}" aria-hidden="true">${ladoFx(V, abajo)}</div>
    <div class="ar-suelo-fx" aria-hidden="true"></div>
    <div class="ar-sprites">${sprites}</div>
    <div class="ar-capa-ps" aria-hidden="true"></div>
    <div class="ar-placas">${placas}</div>
    <div class="ar-capa-fx" aria-hidden="true"></div>
    <div class="ar-texto" aria-hidden="true" data-nt></div>
    <div class="ar-cartel">${cartelFinal(c, enCurso)}</div>
    </div>`
  }
  // Cuánto tarda la barra en recorrer esos puntos (ms reales): un golpe pequeño se ve y uno grande no se hace eterno.
  const barraMs = (pct) => (pct ? (360 + 86 * Math.sqrt(Math.min(100, pct))) / Math.max(0.5, RITMOS[pref.anim][1]) : 0)
  function moverVida(b, ps, x, despacio) {
    const v = x.vida ?? 0,
      pv = x.stats ? x.ps : v,
      [i, u] = b.children,
      q = b._v
    if (q && q.v === v && q.pv === pv && (despacio || !q.anda)) return
    const v0 = q ? q.va : +(/[\d.]+/.exec(i.style.transform)?.[0] ?? 1) * 100,
      pv0 = q ? q.pva : parseInt(ps.textContent)
    const n = (b._v = { v, pv, va: v0, pva: Number.isFinite(pv0) ? pv0 : pv, anda: true })
    const pon = (k) => {
      n.va = v0 + (v - v0) * k
      n.pva = Math.round((Number.isFinite(pv0) ? pv0 : pv) + (pv - (Number.isFinite(pv0) ? pv0 : pv)) * k)
      i.style.transform = `scaleX(${n.va / 100})`
      b.dataset.nivel = barra(n.va)
      // Se conserva el máximo y la unidad. Evita reconstruir el DOM en cada fotograma.
      if (ps.firstChild?.nodeType === 3 && ps.firstChild.data !== String(n.pva)) ps.firstChild.data = String(n.pva)
      const unidad = ps.querySelector('i')
      const sufijo = x.stats ? '/' + x.stats[0] : '%'
      if (unidad && unidad.textContent !== sufijo) unidad.textContent = sufijo
    }
    const fin = () => (pon(1), (n.anda = false), (u.style.transform = `scaleX(${v / 100})`), b.classList.remove('ar-vida-anda'))
    if (!despacio || Math.abs(v - v0) < 0.5) return fin()
    if (v > v0) u.style.transform = `scaleX(${v / 100})`
    b.classList.add('ar-vida-anda')
    const ms = barraMs(Math.abs(v - v0)),
      t0 = performance.now()
    const paso = (t) => {
      if (b._v !== n) return
      const k = Math.max(0, Math.min(1, (t - t0) / ms))
      if (k >= 1 || !b.isConnected || repro?.saltar) return fin()
      pon(k * (2 - k))
      requestAnimationFrame(paso)
    }
    requestAnimationFrame(paso)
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
    let nuevos = false
    for (const [l, fila] of filas(c))
      for (const k of [0, 1]) {
        const x = ocupante(V, l, k),
          pos = fila + k
        const viejo = $(`[data-pos="${pos}"]`, caja)
        if (viejo && x && viejo.dataset.ficha === String(x.i) && viejo.dataset.imagen === disfrazado(x).especieId) {
          const extra = ['ar-actua', 'ar-ordena', 'ar-flota', 'ar-diana-si'].filter((q) => viejo.classList.contains(q))
          viejo.className = clasePuesto(x)
          viejo.classList.add(...extra)
          viejo.style.setProperty('--t', tipoDe(x.tipos).c)
          viejo.dataset.altura = disfrazado(x).altura || ''
        } else if (viejo || x || c.fase === 'relevo') {
          // Solo se crea el sprite cuando cambia: cada imagen animada nueva ocupa mucha memoria.
          const actua = x && viejo?.dataset.ficha === String(x.i) && viejo.classList.contains('ar-actua')
          viejo?.remove()
          caja.insertAdjacentHTML('beforeend', x ? puesto(x, l, k, pos, fila === 'r' ? 'frente' : 'espalda') : hueco(V, c, l, k, pos, enCurso))
          if (actua) caja.lastElementChild.classList.add('ar-actua')
          nuevos = true
        }
        const h = $(`[data-hud="${l}${k}"]`, esc),
          p = $('.ar-placa', h)
        if (!x) h.replaceChildren()
        else if (!p || p.dataset.ficha !== String(x.i)) {
          for (const a of h.getAnimations()) a.cancel()
          h.innerHTML = placa(x, l, k, l === c.yo)
          cabe($('.ar-placa-cab b', h))
        } else {
          const b = $('.ar-vida', p),
            v = x.vida ?? 0
          b.setAttribute('aria-valuenow', v)
          rotulo(b, T`PS de ${nomP(x.nombre)}`)
          moverVida(b, $('.ar-ps', p), x, enCurso && !repro?.saltar && !sinMovimiento())
          const foto = $('.ar-placa-foto', p)
          if (foto.dataset.imagen !== x.especieId) {
            foto.dataset.imagen = x.especieId
            foto.innerHTML = fotoDePlaca(x)
          }
          const cab = $('.ar-placa-cab', p),
            antes = cab._html
          cambia(cab, cabDePlaca(x))
          if (cab._html !== antes) cabe($('b', cab))
          cambia($('.ar-placa-pie', p), pieDePlaca(x))
        }
      }
    if (nuevos || !esc._P) CampoArena.recolocar(esc)
    CampoArena.iluminar(esc, esc.dataset.escenario, V.clima?.nombre)
    for (const [k, f] of Object.entries(CAPA)) {
      const el = $(`[data-capa="${k}"]`, esc),
        clase = f(V)
      if (el.className === clase) continue
      // El que se va se desvanece encima del que llega.
      if (el.className && !sinMovimiento()) {
        const adios = el.cloneNode(true)
        adios.removeAttribute('data-capa')
        el.after(adios)
        const a = adios.animate([{ opacity: 1 }, { opacity: 0 }], 600)
        a.onfinish = a.oncancel = () => adios.remove()
      }
      el.className = clase
      if (clase && !sinMovimiento()) el.animate([{ opacity: 0 }, { opacity: 1 }], 700)
    }
    for (const el of $$('.ar-lado-fx', esc)) cambia(el, ladoFx(V, +el.dataset.lfx))
    for (const el of $$('.ar-fuerzas', esc)) {
      const l = +el.dataset.fuerzas,
        [seis, vivos] = el.children
      // Las imágenes se quedan: solo cambia cómo está cada uno.
      if (!seis._n) cambia(seis, seisDe(V, l)), (seis._n = true)
      else {
        const t = document.createElement('div')
        t.innerHTML = seisDe(V, l)
        $$('.ar-seis-b', t).forEach((b, i) => {
          const a = $$('.ar-seis-b', seis)[i]
          a.className = b.className
          a.setAttribute('aria-label', b.getAttribute('aria-label'))
        })
      }
      cambia(vivos, vivosDe(V, l))
      cambia(el.lastElementChild, relojCampo())
    }
    cambia($('.ar-condiciones', esc), chipsCond(V, c))
    const cartel = $('.ar-cartel', esc),
      visto = $('.ar-final.ver', cartel)
    if (enCurso) cambia(cartel, cartelFinal(c, true))
    else if (!visto || cartel._fase !== c.fase + c.version) cambia(cartel, cartelFinal(c, false))
    cartel._fase = c.fase + c.version
    esc.classList.toggle('ar-quieto', pref.anim === 'no')
    ajustarChips(esc)
    pintaIns(esc, V, c)
    if (en3(esc)) estado3(esc, V, c, enCurso && !!repro?.anda && !repro.saltar && !sinMovimiento())
  }
  // Los efectos que no caben en la placa se cuentan en «+n»; al tocarla se ven todos explicados.
  function ajustarChips(esc) {
    ajustarPlacas(esc)
    const pies = $$('.ar-placa-a', esc).map((pie) => {
      $('.ar-mas-n', pie)?.remove()
      const chips = $$('.ar-alt,.ar-mod,.ar-vol', pie)
      for (const x of chips) if (x.hidden) x.hidden = false
      return [pie, chips]
    })
    for (const [pie, chips] of pies.filter(([pie, chips]) => chips.length && pie.scrollWidth > pie.clientWidth + 1)) {
      const n = document.createElement('span')
      n.className = 'ar-mas-n'
      pie.append(n)
      for (let i = chips.length; i-- > 1 && pie.scrollWidth > pie.clientWidth + 1; ) {
        chips[i].hidden = true
        n.textContent = '+' + (chips.length - i)
      }
    }
  }
  const vistas = (clase = '') => VISTAS.map(([v, n, , d]) => local('juego3', `<i class="ar-vista-f" data-f="${v}"></i><span><b>${n}</b><small>${d}</small></span>`, `data-v="${v}" aria-pressed="${v === pref.vista}" class="ar-vista ${clase}"`)).join('')
  // Dónde se juega: todos los campos de la vista elegida, con su foto. «Al azar» pone uno distinto en cada combate.
  const sitioDe = (v = pref.vista) => (v === '2d' ? pref.escenario : pref.sitios[v])
  function sitios() {
    const v = pref.vista,
      l = v === '2d' ? Object.entries(CampoArena.ESCENAS).map(([k, x]) => [k, x.nombre]) : SITIOS[v],
      hay = l.some(([k]) => k === sitioDe()) ? sitioDe() : 'auto'
    return `<div class="ar-sitios" role="group" aria-label="Escenario"><b>Escenario</b><div class="ar-sitios-l">${[['auto', 'Al azar'], ...l].map(([k, n]) => local('sitio', `<i style="${k === 'auto' ? '' : `background-image:url(combate3d/vistas/${v}-${k}.webp)`}">${k === 'auto' ? '?' : ''}</i><span>${n}</span>`, `data-v="${k}" aria-pressed="${k === hay}"`)).join('')}</div></div>`
  }
  function ponerSitio(k) {
    if (pref.vista === '2d') pref.escenario = k
    else pref.sitios[pref.vista] = k
    guardarPref()
    for (const b of $$('.ar-sitios [data-ar="sitio"]')) b.setAttribute('aria-pressed', b.dataset.v === k)
    const esc = $('.ar-escena')
    if (!esc) return
    const c = vistaActual(),
      nuevo = escenarioDe(c, esc.dataset.clave || c.id || 'x')
    if (pref.vista === '2d' || k === 'auto') {
      $('.ar-fondo', esc).outerHTML = duerme(CampoArena.fondo(nuevo))
      esc.dataset.escenario = nuevo
    }
    if (en3(esc)) {
      ponerCarga3(pref.vista)
      D3.monta(esc, pref.vista)
      estado3(esc, repro?.V || estadoFinal(c), c, false)
    }
    CampoArena.iluminar(esc, nuevo, c.clima?.nombre)
  }
  const boton3 = () => botonSon() + local('llena', '⛶', 'class="ar-b-3d ar-b-llena" aria-label="Pantalla completa" title="Pantalla completa"')
  // El desplegable del botón. Se cierra al elegir, al pulsar fuera o con Escape.
  function cerrarVistas() {
    for (const x of $$('.ar-vistas')) (x.hidden = true), x.previousElementSibling.setAttribute('aria-expanded', false)
  }
  const cerrarOtras = (b) => { for (const x of $$('.ar-vistas:not([hidden])')) if (x !== b.nextElementSibling) (x.hidden = true), x.previousElementSibling.setAttribute('aria-expanded', false) }
  function abrirVistas(b) {
    const x = b.nextElementSibling,
      abre = x.hidden
    x.hidden = !abre
    b.setAttribute('aria-expanded', abre)
    if (abre) x.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true })
  }
  function ajustesCombate() {
    return `<div class="ar-ajustes"><div><h4>Cómo se ve el combate</h4><small>${VISTAS.find(([v]) => v === pref.vista)[1]} · Escenario fijo durante la partida.</small></div><div role="group" aria-label="Ritmo del combate"><h4>Ritmo del combate</h4><div class="ar-seg">${Object.entries(RITMOS)
      .map(([v, [n]]) => local('anim', n, `data-v="${v}" aria-pressed="${pref.anim === v}"`))
      .join('')}</div>${enCalma() ? '<small>Tu aparato tiene las animaciones apagadas: el combate se mueve, pero la cámara va suave. Elige un ritmo para verla completa.</small>' : ''}</div>
     ${pref.vista === 'revolution' ? `<div role="group" aria-label="Cámara viva"><h4>Cámara viva</h4><div class="ar-seg">${[['si', 'Sí'], ['no', 'No']].map(([v, n]) => local('camara', n, `data-v="${v}" aria-pressed="${pref.camara === (v === 'si')}"`)).join('')}</div><small>Entre turno y turno enseña a los Pokémon, a los entrenadores y la grada.</small></div>` : ''}
     ${pref.vista === 'revolution' ? `<div role="group" aria-label="Zoom en los ataques"><h4>Zoom en los ataques</h4><div class="ar-seg">${[['si', 'Sí'], ['no', 'No']].map(([v, n]) => local('zoom', n, `data-v="${v}" aria-pressed="${pref.zoom === (v === 'si')}"`)).join('')}</div></div>` : ''}
     <div role="group" aria-label="Textos grandes"><h4>Textos grandes</h4><div class="ar-seg">${[['si', 'Sí'], ['no', 'No']].map(([v, n]) => local('letras', n, `data-v="${v}" aria-pressed="${pref.letras === (v === 'si')}"`)).join('')}</div></div>
     <div role="group" aria-label="Sonido"><h4>Sonido</h4><div class="ar-sons ar-sons-m">${opcionesSon()}</div></div>
     <div role="group" aria-label="Volumen"><h4>Volumen</h4><div class="ar-seg">${[[0.45, 'Bajo'], [1, 'Medio'], [1.5, 'Alto']].map(([v, n]) => local('volumen', n, `data-v="${v}" aria-pressed="${pref.vol === v}"`)).join('')}</div></div>
     ${puedeVibrar() ? `<div role="group" aria-label="Vibración"><h4>Vibración con los golpes fuertes</h4><div class="ar-seg">${[['si', 'Sí'], ['no', 'No']].map(([v, n]) => local('vibra', n, `data-v="${v}" aria-pressed="${pref.vibra === (v === 'si')}"`)).join('')}</div></div>` : ''}
     </div>`
  }
  function reloj(c) {
    if (!c.limite) return ''
    const { libre, seleccion, turno } = c.reglas,
      mio = ['turno', 'relevo'].includes(c.fase) && c.yo >= 0 && c.tiempo ? c.tiempo[c.yo] : null, // lo que te queda para pensar en toda la partida
      solo = libre && mio !== null // contra la máquina no hay límite por turno: se ve solo tu tiempo
    const total = c.fase === 'seleccion' ? (libre ? 600 : seleccion) : c.fase === 'entre' ? 10 : solo ? c.reglas.propio : turno
    const seg = Math.ceil(mio / 1000)
    const tuyo = mio === null || solo ? '' : `<span class="ar-mio"><small>Tu tiempo</small><span ${c.confirmado ? '>' + Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0') : `data-fin="${c.abre + mio}" data-tope="${seg}">`}</span></span>`
    return `<span class="ar-reloj" data-total="${total}" title="${solo ? 'Tu tiempo' : 'Tiempo para decidir'}">${ico('reloj')}<span class="ar-tiempo" data-fin="${c.limite}" data-tope="${solo ? seg : total}"></span><span class="ar-reloj-barra"><i></i></span>${tuyo}</span>`
  }

  // ---------- Inspección en el campo ----------
  // Al tocar un Pokémon (o su placa) se abre una ventana pequeña con cómo está él y cómo está el campo. No es un diálogo: el turno, el reloj y la escena siguen.
  // Va con el puesto, no con el Pokémon: si entra otro, enseña al nuevo. Se repinta en cada paso del turno, siempre con lo que ya se ha visto.
  let mira = null // { l, k, clave }
  // Solo lo que se sabe seguro: con la lista cerrada, lo que el rival no ha enseñado sale «Sin revelar», igual que en su ficha.
  function llevaIns(x, clase) {
    const A = clase === 'A',
      meg = x.mega && ultimo.cat.criaturas[x.nombre]?.megas?.find((y) => y.id === x.especieId)
    let n = A ? x.habilidad : x.objeto
    if (n === undefined && meg) n = A ? meg.habilidad : meg.piedra
    if (n) return `<b>${e(nom(clase, n))}</b>${!A && x.objUsado ? `<small>${T`gastado`}</small>` : ''}`
    return !A && (n === '' || x.objUsado) ? `<b>${T`Ninguno`}</b>` : `<em>${T`Sin revelar`}</em>`
  }
  // Qué significa cada cambio, sin tener que saberse las estadísticas.
  const enFacil = (q, v) => ({ 1: T`Pega ×${v} con golpes físicos`, 2: T`Aguanta ×${v} los golpes físicos`, 3: T`Pega ×${v} con golpes especiales`, 4: T`Aguanta ×${v} los golpes especiales`, 5: T`Es ×${v} de rápido`, puntería: T`Acierta ×${v}`, evasión: T`Esquiva ×${v}` })[q] || ''
  // Sus cuatro movimientos: del rival, con la lista cerrada, solo los que ya ha usado.
  function movsIns(x) {
    const L = (x.movs || []).filter(Boolean),
      faltan = Math.max(0, 4 - L.length)
    return `<h4>${T`Movimientos`}</h4><ul class="ar-ins-mv">${L.map((m) => { const d = ultimo.cat.movimientos[m]; return `<li style="--t:${tipoDe(d?.tipo).c}">${icoTipo(d?.tipo)}<b>${e(nom('M', m))}</b>${d?.potencia ? `<small data-nt>${d.potencia}</small>` : ''}</li>` }).join('')}${faltan && !x.stats?.length ? `<li><em>${T`Sin revelar`}${faltan > 1 ? ` ×${faltan}` : ''}</em></li>` : ''}</ul>`
  }
  const quedan = (k, n) => (n === '∞' ? T`Sin límite` : CAPAS.includes(k) ? (k === 'rocas' || k === 'red' ? T`Hasta quitarlas` : T`Capas: ${n}`) : +n === 1 ? T`Último turno` : T`Quedan ${n} turnos`)
  function campoIns(V, c) {
    const abajo = abajoDe(c),
      fila = (k, n) => `<li style="--t:${tipoDe(TIPO_COND[k]).c}">${icoTipo(TIPO_COND[k])}<b>${e(T([NOMBRE_COND[k]]))}</b><small>${e(quedan(k, n))}</small></li>`
    const G = [
      ['', [V.clima && [V.clima.nombre, V.clima.restan], V.terreno && [V.terreno.nombre, V.terreno.restan], V.espacio && ['espacio', V.espacio.restan]].filter(Boolean)],
      ...[abajo, 1 - abajo].map((l) => [c.yo < 0 ? nomJ(c, l) : l === c.yo ? T`Tu lado` : T`Lado rival`, Object.entries(V.lados[l].cond || {})]),
    ].filter(([, l]) => l.length)
    return `<section class="ar-ins-c"><h4>${T`El campo`}</h4>${G.map(([t, l]) => `${t ? `<h5 data-nt>${e(t)}</h5>` : ''}<ul>${l.map(([k, n]) => fila(k, n)).join('')}</ul>`).join('') || `<p>${T`Sin efectos ahora mismo.`}</p>`}</section>`
  }
  const cerrarIns = () => { mira = null; $('.ar-ins')?.remove() }
  function abrirIns(l, k) {
    const clave = escViva?.dataset.clave
    if (!clave || (mira && mira.l === l && mira.k === k)) return cerrarIns()
    mira = { l, k, clave }
    repintaIns()
  }
  const repintaIns = () => { const c = repro ? repro.c : ultimaVista; if (escViva && c) pintaIns(escViva, repro?.V || estadoFinal(c), c) }
  function pintaIns(esc, V, c) {
    if (!mira) return
    const { l, k, clave } = mira,
      y = clave === esc.dataset.clave && ocupante(V, l, k),
      tab = esc.closest('.ar-tablero')
    if (!y || !tab) return cerrarIns()
    // Mientras se ve el turno, lo que lleva es lo que se sabía antes de empezarlo: no adelanta lo que está por salir.
    const sabido = (repro?.c.previa || c).lados[l].equipo[y.i],
      x = { ...sabido, ...y, nombre: sabido.nombre }
    const mods = Object.entries(x.mod || {}).filter(([, v]) => v),
      por = (q, v) => (q === 'puntería' || q === 'evasión' ? (v > 0 ? (3 + v) / 3 : 3 / (3 - v)) : nivelMod(v)).toFixed(2).replace(/\.?0+$/, '').replace('.', ','),
      vol = (x.vol || []).map((v) => T([mayus(NOMBRE_VOL[v] || v)]))
    if (x.transformado) vol.push(T`Transformado`)
    const h = `<div class="ar-ins-cab"><span class="ar-mini">${criatura(disfrazado(x))}</span><div><b>${e(nombreEsp(x))}</b><span class="ar-tipos">${insigniaTipo(x.tipos, true)}</span></div>${local('ficha', `${ico('hoja')}<span class="ar-sr">${T`Ficha completa`}</span>`, `data-l="${l}" data-i="${x.i}" class="ar-ins-b" title="${e(T`Ficha completa`)}"`)}${local('mira-no', `${ico('cerrar')}<span class="ar-sr">Cerrar</span>`, 'class="ar-ins-b"')}</div>
     <div class="ar-ins-z"><section>
      <div class="ar-ins-v"><span class="ar-vida-m" data-nivel="${barra(x.vida ?? 0)}"><i style="width:${x.vida ?? 0}%"></i></span><b data-nt>${x.stats?.length ? `${x.ps}/${x.stats[0]}` : `${x.vida ?? 0} %`}</b></div>
      ${x.estado || mods.length || vol.length ? `<div class="ar-ins-m">${x.estado ? chipEstado(x.estado) : ''}${mods.map(([q, v]) => `<span class="ar-ins-s ${v > 0 ? 'sube' : 'baja'}">${e(T([NOMBRE_ST[q] || q]))} ${v > 0 ? '+' : '−'}${Math.abs(v)} <small>×${por(q, v)}</small></span>`).join('')}${vol.map((t) => `<span class="ar-ins-s">${e(t)}</span>`).join('')}</div>${mods.length ? `<p class="ar-ins-q">${mods.map(([q, v]) => e(enFacil(q, por(q, v)))).filter(Boolean).join('. ')}</p>` : ''}` : `<p>${T`Sin estados ni cambios.`}</p>`}
      <dl><dt>${T`Habilidad`}</dt><dd>${llevaIns(x, 'A')}</dd><dt>${T`Objeto`}</dt><dd>${llevaIns(x, 'I')}</dd></dl></section><section class="ar-ins-ms">${movsIns(x)}</section>${campoIns(V, c)}</div>`
    let z = $('.ar-ins', tab)
    const nueva = !z
    if (nueva) {
      z = document.createElement('aside')
      z.className = 'ar-ins'
      tab.append(z)
    }
    z.dataset.lado = l === abajoDe(c) ? 'p' : 'r'
    rotulo(z, nombreEsp(x))
    if (z._html === h) return
    const conFoco = z.contains(document.activeElement) && document.activeElement.dataset.ar
    z._html = h
    z.innerHTML = h
    traducir(z)
    if (nueva) apartaIns(z, esc)
    cabe($('.ar-ins-cab b', z))
    if (conFoco) $(`[data-ar="${conFoco}"]`, z)?.focus({ preventScroll: true })
  }
  // A pantalla completa la cámara cambia de plano: al abrirse mira dónde están los cuatro y se queda en el lado que menos tape. Luego ya no se mueve.
  function apartaIns(z, esc) {
    if (!document.documentElement.classList.contains('ar-grande')) return
    const m = esc.getBoundingClientRect(),
      k = m.width / esc.offsetWidth || 1,
      L = $$('.ar-puesto', esc).filter((p) => p._caja).map(({ _caja: q }) => ({ a: m.left + (q.cx - q.w / 2) * k, b: m.left + (q.cx + q.w / 2) * k, c: m.top + (q.cy - q.h / 2) * k, d: m.top + (q.cy + q.h / 2) * k }))
    const propio = z.dataset.lado === 'p' ? 'izq' : 'der'
    let mejor = null
    for (const s of [propio, propio === 'izq' ? 'der' : 'izq', ...(document.documentElement.classList.contains('ar-tumbado') ? ['cen'] : [])]) {
      z.dataset.sitio = s
      // Sin la animación de entrada, que la mueve unos puntos: vale su hueco.
      const r = z.getBoundingClientRect(),
        tapa = L.reduce((n, q) => n + (Math.max(0, Math.min(q.b, r.right) - Math.max(q.a, r.left)) * Math.max(0, Math.min(q.d, r.bottom) - Math.max(q.c, r.top))) / ((q.b - q.a) * (q.d - q.c)), 0)
      if (!mejor || tapa < mejor.tapa - 0.02) mejor = { s, tapa }
    }
    z.dataset.sitio = mejor.s
  }
  // Qué Pokémon hay donde se ha tocado. Vale igual en 2D y en 3D: los dos dejan en _caja dónde se ve cada uno.
  function tocado(esc, ev) {
    const r = esc.getBoundingClientRect(),
      z = r.width / esc.offsetWidth || 1,
      X = (ev.clientX - r.left) / z,
      Y = (ev.clientY - r.top) / z
    return $$('.ar-puesto', esc)
      .filter((p) => p._caja && !p.classList.contains('ar-oculto'))
      .map((p) => ({ p, d: Math.max(Math.abs(X - p._caja.cx) / Math.max(30, p._caja.w / 2), Math.abs(Y - p._caja.cy) / Math.max(30, p._caja.h / 2)) }))
      .filter((q) => q.d <= 1.05)
      .sort((a, b) => a.d - b.d)[0]?.p
  }

  // ---------- Mis sets: consulta rápida mientras se elige ----------
  // Los guardados en Mi caja y en Equipos. Primero, los de los doce de este combate.
  let buscaSet = ''
  const sinTildes = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  function misSets(c) {
    const L = ultimo.app?.sets?.() || [],
      ids = c.lados.map((s) => new Set(s.equipo.map((x) => ultimo.cat.criaturas[x.nombre]?.id))),
      yo = abajoDe(c)
    if (!L.length) return `<p class="ar-m-nota">${T`Aún no tienes sets guardados. Se guardan en Mi caja y en Equipos.`}</p>`
    const de = (x) => (ids[yo].has(x.s) ? 0 : ids[1 - yo].has(x.s) ? 1 : 2)
    const set = (x) => {
      const p = x.p.map((v, i) => v && `${v} ${T([i ? cortas[i] : 'PS'])}`).filter(Boolean).join(' · '),
        dos = [x.a, x.n].filter(Boolean).join(' · ')
      return `<article class="ar-set" data-nt data-k="${e(sinTildes([x.e, x.o, x.de, ...x.m.map((m) => m.n)].join(' ')))}" style="--t:${tipoDe(x.t).c}"><span class="ar-mini">${icono({ nombre: x.s })}</span><div><b>${e(x.e)}</b><small>${e(x.o || T`Sin objeto`)}</small></div>${x.de ? `<i>${e(x.de)}</i>` : ''}${dos ? `<p>${e(dos)}</p>` : ''}${p ? `<p>${e(p)}</p>` : ''}<ul>${x.m.map((m) => `<li style="--t:${tipoDe(m.t).c}">${icoTipo(m.t)}<span>${e(m.n)}</span></li>`).join('')}</ul></article>`
    }
    return `${L.length > 6 ? `<input class="ar-set-q" type="search" data-ar-buscar-set value="${e(buscaSet)}" placeholder="${e(T`Buscar en mis sets`)}" aria-label="${e(T`Buscar en mis sets`)}" autocomplete="off">` : ''}${[T`Tu equipo`, T`Equipo rival`, T`Otros sets`].map((t, i) => { const l = L.filter((x) => de(x) === i); return l.length ? `<section class="ar-sets"><h4 data-nt>${e(t)}</h4>${l.map(set).join('')}</section>` : '' }).join('')}<p class="ar-set-nada" hidden>${T`Ningún set con ese nombre.`}</p>`
  }
  function filtraSets() {
    const q = sinTildes(buscaSet.trim())
    for (const a of $$('.ar-set')) a.hidden = !!q && !a.dataset.k.includes(q)
    for (const s of $$('.ar-sets')) s.hidden = !$('.ar-set:not([hidden])', s)
    const nada = $('.ar-set-nada')
    if (nada) nada.hidden = !!$('.ar-set:not([hidden])')
  }
  const setsCajon = (c) => `<dialog class="ar-cajon ar-cajon-sets" id="ar-cajon-sets" aria-labelledby="ar-cajon-sets-t">${cabCajon('ar-cajon-sets', 'Mis sets').replace('</h3>', '</h3>' + reloj(c))}${alAbrir('ar-cajon-sets', () => `<div class="ar-sets-l">${misSets(c)}</div>`)}</dialog>`

  // ---------- Hojas: equipo, ficha de un Pokémon, historial y menú ----------
  const cabCajon = (idc, t) => `<div class="ar-cajon-cab"><h3 id="${idc}-t">${e(t)}</h3>${local('cerrar', `${ico('cerrar')}<span class="ar-sr">Cerrar</span>`, 'class="ar-cerrar"')}</div>`
  function fichaHoja(c, l, i, s, larga) {
    const x = { ...c.lados[l].equipo[i], ...c.lados[l].puestos?.find((y) => y?.i === i) }
    const movs = x.movs || [],
      esp = s.cat.criaturas[x.nombre],
      nat = x.naturaleza && s.cat.naturalezas[x.naturaleza]
    const h = s.cat.habilidades[x.habilidad],
      o = s.cat.objetos[x.objeto]
    const pasa = [
      ...(x.estado ? [[mayus(x.estado), EXPLICA[x.estado]]] : []),
      ...Object.entries(x.mod || {}).filter(([, v]) => v).map(([k, v]) => [`${T([NOMBRE_ST[k] || k])} ${v > 0 ? '+' : '−'}${Math.abs(v)}`, k === 'puntería' || k === 'evasión' ? `×${(v > 0 ? (3 + v) / 3 : 3 / (3 - v)).toFixed(2).replace('.', ',')}` : T`×${(v > 0 ? (2 + v) / 2 : 2 / (2 - v)).toFixed(2).replace(/\.?0+$/, '').replace('.', ',')} mientras siga en el campo.`]),
      ...(x.vol || []).map((v) => [mayus(NOMBRE_VOL[v] || v), v.startsWith('canto mortal') ? 'Se debilitará cuando la cuenta llegue a cero, salvo que lo cambies.' : EXPLICA[v]]),
      ...(x.mega ? [['Megaevolución', EXPLICA.mega]] : x.transformado ? [['Transformado', EXPLICA.transformado]] : []),
    ]
    const dato = (t, n, d, gastado) => `<div><dt>${t}</dt><dd><b>${e(n || 'Sin revelar')}</b>${gastado ? '<span> · gastado</span>' : ''}${d ? `<small>${e(d)}</small>` : ''}</dd></div>`
    return `<article class="ar-hoja-f" style="--t:${tipoDe(x.tipos).c}">
        <div class="ar-hoja-cab"><span class="ar-mini">${criatura(x)}</span><div><b>${e(nomP((!x.transformado && x.especie) || x.nombre))}</b><span class="ar-tipos">${insigniaTipo(x.tipos)}</span>${x.vida !== undefined ? `<span class="ar-vida-m" data-nivel="${barra(x.vida)}"><i style="width:${x.vida}%"></i></span><small>${x.stats ? T`${x.ps} de ${x.stats[0]} PS` : x.vida + ' % de PS'}</small>` : ''}</div></div>
        ${pasa.length ? `<ul class="ar-pasa">${pasa.map(([a, b]) => `<li><b>${e(a)}</b> ${e(b || '')}</li>`).join('')}</ul>` : ''}
        <dl>${dato('Habilidad', nom('A', x.habilidad), desc('A', x.habilidad, h?.desc))}${x.objeto === '' && !x.objUsado ? dato('Objeto', 'Ninguno') : dato('Objeto', nom('I', x.objeto) || (x.objUsado ? 'Ninguno' : ''), desc('I', x.objeto, o?.desc), x.objUsado)}${x.naturaleza ? dato('Naturaleza', nom('N', x.naturaleza), nat?.length ? T`Más ${T([claves[nat[0]]])}, menos ${T([claves[nat[1]]])}` : 'No cambia nada') : ''}</dl>
        <ul class="ar-hoja-movs">${[0, 1, 2, 3]
          .map((j) => {
            const m = movs[j],
              d = m && s.cat.movimientos[m]
            if (!m && j >= movs.length && x.stats) return ''
            return `<li style="--t:${tipoDe(d?.tipo).c}">${m ? `${icoTipo(d?.tipo)}<span><b>${e(nom('M', m))}</b><small>${d ? `${icoClase(d.clase)}${e(d.clase)}${d.potencia ? ' · ' + d.potencia : ''}` : ''}</small>${larga && d ? `<small>${e(desc('M', m, d.desc))}</small>` : ''}</span>` : '<em>Sin revelar</em>'}</li>`
          })
          .join('')}</ul>
        ${esp ? `<div class="ar-hoja-st"><small>${x.stats?.length ? 'Estadísticas a nivel 50' : 'Estadísticas base'}</small>${barras(x.stats?.length ? x.stats : esp.base, x.stats?.length ? 260 : 160, nat)}</div>` : ''}</article>`
  }
  // Lo que va dentro de un cajón cerrado se hace al abrirlo. Antes se creaba y se traducía entero (más de dos mil piezas) en cada repintado del combate.
  const luego = {}
  const alAbrir = (k, hace) => ((luego[k] = hace), `<div data-luego="${k}"></div>`)
  function hojaCajon(c, l, s, idc) {
    const propio = c.yo === l,
      abierta = propio || c.reglas.hoja === 'OTS'
    return `<dialog class="ar-cajon" id="${idc}" aria-labelledby="${idc}-t">${cabCajon(idc, propio ? 'Tu equipo' : T`Equipo de ${nomJ(c, l)}`)}
     <p class="ar-cajon-nota">${propio ? 'Los datos completos de tus seis Pokémon.' : abierta ? 'Lista abierta: ves todo lo que lleva.' : 'Lista cerrada: solo ves lo que ya ha enseñado.'}</p>
     ${alAbrir(idc, () => `<div class="ar-hoja">${c.lados[l].equipo.map((_, i) => fichaHoja(c, l, i, s)).join('')}</div>`)}</dialog>`
  }
  function menuCajon(c, s, modo, abajo, arriba) {
    const b = (ar, ic, t, extra) => local(ar, `${ico(ic)}<span>${t}</span>`, extra)
    return `<dialog class="ar-cajon ar-cajon-menu" id="ar-menu-c" aria-labelledby="ar-menu-c-t">${cabCajon('ar-menu-c', 'Menú')}
     <div class="ar-menu-l">${b('cajon', 'equipos', c.yo >= 0 ? 'Mi equipo' : e(c.jugadores[abajo].nombre), `data-v="ar-cajon-${abajo}"`)}${b('cajon', 'hoja', c.yo >= 0 ? 'Equipo rival' : e(c.jugadores[arriba].nombre), `data-v="ar-cajon-${arriba}"`)}${b('cajon', 'historial', 'Qué ha pasado', 'data-v="ar-cajon-log"')}</div>
     ${ajustesCombate()}
     <div class="ar-menu-l">${modo === 'vivo' && c.yo >= 0 && c.fase !== 'fin' ? botonH('rendir', `${ico('bandera')}<span>Rendirme</span>`, '', 'class="ar-peligro"') : ''}<a href="#mas">${ico('puerta')}<span>${modo === 'vivo' && c.yo >= 0 && c.fase !== 'fin' ? (INVITADO ? 'Salir a la página (te esperan 2 minutos)' : 'Salir a la página (la partida sigue)') : 'Salir a la página'}</span></a></div>
     ${modo === 'vivo' && c.yo >= 0 && c.fase !== 'fin' && c.modo !== 'ia' && !INVITADO ? `<div class="ar-comparte"><small>Para que alguien te vea jugar, pásale este código:</small><code data-nt>${e(c.id)}</code>${local('copiar', `${ico('hoja')}Copiar`, `data-v="${e(c.id)}" class="ar-sec"`)}</div>` : ''}
     ${alAbrir('guia', () => guia(s.cat))}</dialog>`
  }
  const iconoLinea = (t) =>
    /recibe (daño|un golpe)/.test(t)
      ? 'golpe' + (/muy eficaz/.test(t) ? ' ar-l-eficaz' : /poco eficaz/.test(t) ? ' ar-l-poco' : '') + (/crítico/.test(t) ? ' ar-l-crit' : '')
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
                  : / (baja|pierde (?:PS|un|\d+)|sufre|se quema|queda|se duerme|se congela)\b/.test(t)
                    ? 'mal'
                    : /(se protege|protege a|aguanta el golpe|no le afecta|es inmune)/.test(t)
                      ? 'cubre'
                      : /(falla|retrocede|no puede|sigue dormido|está congelado)/.test(t)
                        ? 'falla'
                        : /(llover|sol pega|tormenta de arena|nevar|niebla|hierba|electrifica|Espacio Raro|se activa|Se acaba|vuelve a la normalidad|muy raro|turbulencias)/.test(t)
                          ? 'campo'
                          : ''
  // Las frases salen en español (NarraArena.explica) y se guardan así; al pintarlas pasan al idioma elegido.
  const { ladoDe, explica } = NarraArena
  // t puede ser una lista: lo que pasa a la vez va en un solo párrafo.
  const narra = (t, c = ultimaVista) => [].concat(t).map((x) => NarraArena.traducir(x, c, { T, nom })).join(' ')
  // Historial completo de la partida: se guarda lo que se va viendo, turno a turno.
  let cronica = { clave: null, turnos: [] }
  const CR = 'ec-combates-cronica'
  function apunte(c) {
    if (c.fase === 'seleccion') return null
    if (c.antes && c.pasos) medirPasos(c)
    const l = c.pasos ? c.pasos.map((p) => frase(p, c)).filter(Boolean) : c.log.map((t) => explica(t, c, c.jugadores.map((x) => x.nombre)))
    if (c.pasos?.[0]?.k === 'turno') l.shift()
    return l.length ? { v: c.version, p: c.partida, titulo: tituloDe(c), l } : null
  }
  const tituloDe = (c) => (c.pasos?.[0]?.k === 'turno' ? c.pasos[0].t : c.pasos?.length === 1 && c.pasos[0].k === 'final' ? 'Final' : c.turno > 1 || c.fase !== 'turno' ? 'Relevos' : 'Salida al campo')
  function anotar(c, clave, guarda) {
    if (cronica.clave !== clave) {
      cronica = { clave, turnos: [] }
      // Al recargar la página a mitad de partida, lo que ya se había visto sigue ahí.
      if (guarda)
        try {
          const x = JSON.parse(sessionStorage.getItem(CR))
          if (x?.clave === clave) cronica = x
        } catch {}
    }
    if (cronica.turnos.some((t) => t.v === c.version)) return
    const t = apunte(c)
    if (!t) return
    cronica.turnos.push(t)
    if (guarda)
      try {
        sessionStorage.setItem(CR, JSON.stringify(cronica))
      } catch {}
  }
  const lineas = (l) => l.map((x) => `<p class="ar-l-${iconoLinea([].concat(x)[0])}">${cifras(e(narra(x)))}</p>`).join('')
  // El número no se separa de su unidad al partir la línea.
  const cifras = (h) => h.replace(/(\d) (%|PS)/g, '$1\u00a0$2')
  // El turno que se está viendo solo cuenta lo que ya se ha enseñado.
  function secciones() {
    const c = repro?.c
    const l = cronica.turnos.filter((t) => !c || t.v < c.version)
    if (c) l.push({ v: c.version, p: c.partida, titulo: tituloDe(c), l: repro.dicho || [] })
    return l.map((t) => `<section><h4>${ultimaVista?.reglas.bo > 1 && t.p ? T`Partida ${t.p}` + ' · ' : ''}${e(narra(t.titulo))}</h4>${lineas(t.l)}</section>`)
  }
  const nadaAun = () => `<p>${T`Todavía no ha pasado nada.`}</p>`
  // El combate entero, de arriba abajo. Baja solo; si se sube a leer, se queda donde está (ver «leyendo»).
  const cronicaHtml = () => `<div class="ar-log ar-cronica" data-nt role="log" aria-live="polite" aria-label="${T`Qué ha pasado`}" tabindex="0">${secciones().join('') || nadaAun()}</div>`
  let leyendo = null
  function bajarCronica() {
    const l = $('.ar-cronica')
    if (l) l.scrollTop = leyendo ?? l.scrollHeight
    else leyendo = null
  }
  const logCajon = () => `<dialog class="ar-cajon" id="ar-cajon-log" aria-labelledby="ar-cajon-log-t">${cabCajon('ar-cajon-log', 'Qué ha pasado')}<div class="ar-log" role="log" data-nt>${secciones().reverse().join('') || nadaAun()}</div></dialog>`

  function combate(c, s, modo = 'vivo') {
    const rep = modo === 'repeticion' ? s.rep : null
    const clave = rep ? 'rep:' + rep.id : c.id
    ladoVisto = rep?.lado || 0
    // Otro combate, o un paso atrás en la repetición: se enseña tal cual, sin animar.
    // Al elegir un turno de la repetición se ve entero; al ir al principio o al final, no.
    const salto = rep?.salto
    if (rep) rep.salto = null
    const nueva = memoria.clave === clave && (salto ? salto === 'ver' : c.version > memoria.version)
    if (!nueva && (salto || memoria.clave !== clave || c.version < memoria.version)) detener()
    if (rep) {
      rep.log ||= rep.pasos.map((x) => apunte({ ...x, jugadores: rep.jugadores })).filter(Boolean)
      cronica = { clave, turnos: rep.log.filter((t) => t.v <= c.version) }
    } else anotar(c, clave, modo === 'vivo')
    if (nueva) {
      const x = c.pasos ? c : pasosAntiguos(c, (rep && rep.pasos[s.paso - 1]) || memoria.vista)
      if (modo === 'repeticion') detener()
      if (x.antes && x.pasos.length) encolar({ ...x, jugadores: c.jugadores, previa: memoria.vista }, clave)
    }
    memoria = { clave, version: c.version, vista: c }
    ultimaVista = c
    enRepeticion = modo === 'repeticion'
    const enCurso = !!repro
    if (enCurso) c = repro.c
    const { jugadores: j, reglas: r } = c
    const m = [...c.marcador]
    // El marcador no adelanta el resultado.
    const cierre = enCurso && c.pasos.find((p) => p.k === 'final')
    if (cierre && cierre.l != null) m[cierre.l]--
    const nombres = j.map((_, l) => nomJ(c, l))
    const abajo = abajoDe(c),
      arriba = 1 - abajo
    const turnoVisto = enCurso && tituloDe(c)
    const fase = turnoVisto || {
      seleccion: r.bo > 1 ? 'Partida ' + c.partida : 'Selección',
      relevo: 'Relevos',
      turno: 'Turno ' + c.turno,
      entre: 'Descanso',
      fin: c.ganador == null ? 'Empate' : 'Fin',
    }[c.fase]
    const eligiendo = !enCurso && c.fase === 'seleccion' && modo !== 'repeticion'
    const V = enCurso ? repro.V || escenaInicial(c) : estadoFinal(c)
    // Contra la máquina, bajo su nombre va de dónde sale su equipo.
    const jug = (l, lado) => `<div class="ar-mj ar-mj-${lado}">${avatar(j[l])}<span><b data-nt>${e(nombres[l])}</b>${c.fase === 'seleccion' && !enCurso ? `<small>${c.yo === l ? 'Tú' : l === 1 && r.dificultad ? `<span class="ar-mj-o">${r.comunidad ? 'Equipo de la comunidad' : 'Equipo generado'}</span>` : j[l].conectado ? 'En línea' : 'Sin conexión'}</small>` : ''}</span></div>`
    const plegar = local('plegar', '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20"><path d="M4 13l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      `class="ar-plegar" aria-expanded="${!document.documentElement.classList.contains('ar-plegada')}" aria-label="${nombreBarra()}" title="${nombreBarra()}"`)
    const cab = `<div class="ar-barra">${local('cajon', `${ico('menu')}<span class="ar-sr">Menú</span>`, 'data-v="ar-menu-c" class="ar-b-menu"')}${eligiendo ? '' : boton3() + plegar}${jug(abajo, 'a')}
     <div class="ar-mc">${r.bo > 1 ? `<span class="ar-score" aria-label="${T`Marcador ${m[abajo]} a ${m[arriba]}`}">${m[abajo]}–${m[arriba]}</span>` : eligiendo ? '<strong class="ar-vs-x">VS</strong>' : ''}<b class="ar-fase-v">${e(fase)}</b></div>
     ${jug(arriba, 'b')}${eligiendo ? reloj(ultimaVista) : ''}</div>`
    const cajones = hojaCajon(c, arriba, s, 'ar-cajon-' + arriba) + hojaCajon(c, abajo, s, 'ar-cajon-' + abajo) + logCajon() + menuCajon(c, s, modo, abajo, arriba) + '<dialog class="ar-cajon ar-cajon-que" id="ar-que" aria-labelledby="ar-que-t"></dialog>'
    if (eligiendo)
      return `<div class="ar-combate ar-juego ar-en-seleccion"><div class="ar-pantalla" data-clave="${e(clave)}"><div class="ar-vs-foto" aria-hidden="true">${fotoCampo(c, clave)}</div>${cab}${tutor(c)}${enfrentamiento(c, s)}</div>${cajones}${c.yo >= 0 ? setsCajon(ultimaVista) : ''}</div>`
    // Mientras se ve el turno, el mando deja su sitio a lo que va pasando y al botón de saltar.
    const viendo = `<section class="ar-mando ar-viendo" aria-label="Turno en curso">${cronicaHtml()}${local('saltar', `${ico('flecha')}Saltar`, 'class="ar-sec"')}</section>`
    const bajo = modo === 'repeticion' ? mandosRep(s) : enCurso ? viendo : mando(c, s) + salida(c, s, modo)
    return `<div class="ar-combate ar-juego"><div class="ar-pantalla" data-clave="${e(clave)}">${cab}
     <div class="ar-tablero">
      <div class="ar-campo-b">${escenario(V, c, clave, enCurso)}</div>
      <div class="ar-bajo">${enCurso ? '' : tutor(c)}${bajo}</div>
     </div></div>${cajones}</div>`
  }

  // ---------- Combate guiado ----------
  // Un consejo cada vez, según lo que toca hacer.
  function tutor(c) {
    if (!c.reglas.guiado || c.yo < 0) return ''
    const yo = c.lados[c.yo]
    let t = ''
    const b = (k, x) => `<b>${e(k ? nom(k, x) : T([x]))}</b>`
    if (c.fase === 'seleccion') t = c.confirmado ? '' : T`Partida ${c.partida} · Elige dos titulares y dos reservas.`
    else if (c.fase === 'relevo') t = T`Ha caído uno de los tuyos. Toca quién entra en su lugar.`
    else if (c.fase === 'fin') t = c.ganador === c.yo ? T`¡Ya sabes jugar! Prueba ahora con tu equipo.` : T`Casi. Repite el combate guiado o prueba con tu equipo.`
    else if (c.fase === 'turno' && !c.confirmado)
      t = {
        1: T`Da una orden a cada Pokémon. Enciende ${b('', 'Megaevolucionar')} con ${nomP('Charizard')} y usa ${b('M', 'Onda Ígnea')}: da a los dos rivales. ${nomP('Incineroar')} puede usar ${b('M', 'Sorpresa')} para que uno no ataque.`,
        2: T`Fíjate en los avisos ${b('', 'Muy eficaz')} y ${b('', 'Poco eficaz')} de cada ataque. ${b('M', 'Protección')} te libra de todo un turno.`,
        3: T`Si uno lo pasa mal, tócalo y usa ${b('', 'Cambiar')}. Entra otro, pero pierdes ese ataque.`,
      }[c.turno] || (yo.banco.length ? T`Ataca los dos al mismo rival para quitarlo antes. Toca cualquier barra de vida para ver sus datos.` : T`Es tu último empujón: elige el ataque más eficaz.`)
    return t ? `<div class="ar-tutor" role="note" data-nt>${ico('bombilla')}<p>${sinMarca(t)}</p></div>` : ''
  }

  // ---------- Final ----------
  // Turno clave: aquel en el que más cambió la partida a favor de quien ganó.
  function resumir(rep, yo) {
    const fin = rep.pasos.at(-1)
    const gana = fin?.ganador
    const turnos = [],
      dano = new Map(),
      aguante = new Map() // lo que ha recibido cada uno, en % de su vida
    let caidos = [0, 0]
    for (const v of rep.pasos) {
      if (!v.pasos?.length || !v.antes || v.partida !== fin.partida) continue
      const t = v.pasos[0].k === 'turno' ? v.turno - (v.fase === 'turno' ? 1 : 0) : null
      const x = { n: +/\d+/.exec(v.pasos[0].t || '')?.[0] || t, saldo: [0, 0], cae: [], mov: null }
      const vida = v.antes.lados.map((l) => [...l.vidas])
      let ultimoGolpe = {}
      for (const p of v.pasos) {
        if (p.l === undefined || p.i === undefined) continue
        if (p.vida !== undefined && ['daño', 'herido', 'cura', 'entra'].includes(p.k)) {
          const antes = vida[p.l][p.i] ?? 100
          if (p.k !== 'entra') x.saldo[1 - p.l] += antes - p.vida
          if (p.k === 'daño' && antes > p.vida) aguante.set(p.l + '.' + p.i, (aguante.get(p.l + '.' + p.i) || 0) + antes - p.vida)
          if (p.k === 'daño' && p.a) {
            const de = v.lados[p.a[0]].puestos?.[p.a[1]] || v.antes.lados[p.a[0]].puestos[p.a[1]]
            const mov = v.pasos.slice(0, v.pasos.indexOf(p)).reverse().find((q) => q.k === 'usa' && q.l === p.a[0] && q.p === p.a[1])
            const k = mov ? mov.l + '.' + mov.i : de ? p.a[0] + '.' + de.i : null
            if (k) dano.set(k, (dano.get(k) || 0) + Math.max(0, antes - p.vida))
            ultimoGolpe[p.l + '.' + p.i] = mov
          }
          vida[p.l][p.i] = p.vida
        }
        if (p.k === 'cae') {
          caidos[p.l]++
          x.saldo[1 - p.l] += 60
          x.cae.push([p.l, p.i, ultimoGolpe[p.l + '.' + p.i]])
        }
      }
      if (x.n) turnos.push(x)
    }
    const nombre = (l, i) => nomP(fin.lados[l].equipo[i].nombre)
    const q = gana ?? (yo >= 0 ? yo : 0)
    const clave = turnos.reduce((a, b) => (!a || b.saldo[q] - b.saldo[1 - q] > a.saldo[q] - a.saldo[1 - q] ? b : a), null)
    // Sin daño de por medio (una rendición al empezar) no hay turno clave.
    const hay = clave && clave.saldo[q] > clave.saldo[1 - q]
    let frase = ''
    if (hay && gana != null) {
      const suyos = clave.cae.filter(([l]) => l !== q)
      const [, i, m] = suyos[0] || []
      frase = suyos.length > 1 ? T`Cayeron ${nombre(1 - q, suyos[0][1])} y ${nombre(1 - q, suyos[1][1])}.`
        : suyos.length && m ? T`${nombre(m.l, m.i)} debilitó a ${nombre(1 - q, i)} con ${nom('M', m.mov)}.`
          : suyos.length ? T`Cayó ${nombre(1 - q, i)}.` : T`Fue el turno con más diferencia de daño.`
    }
    const [mejor, cuanto] = [...dano].sort((a, b) => b[1] - a[1])[0] || []
    const [duro] = [...aguante].sort((a, b) => b[1] - a[1])[0] || []
    return {
      turno: hay && gana != null ? clave.n : null, frase, turnos: turnos.length ? Math.max(...turnos.map((t) => t.n)) : 0, caidos,
      mejor: mejor && { nombre: nombre(...mejor.split('.')), lado: +mejor[0], i: +mejor.split('.')[1], cuanto: Math.round(cuanto) },
      duro: duro && { nombre: nombre(...duro.split('.')), lado: +duro[0] },
    }
  }
  // Elo de antes y de después, si el combate era por puntos. Lo calcula y lo manda el servidor.
  function eloFinal(c) {
    if (!PUBLICO || !c.elo) return ''
    const uno = (l, clase) => {
      const { antes, cambio } = c.elo
      const v = cambio[l]
      return `<div class="ar-elo ${clase}"><small>${c.yo === l ? `Tu Elo · <span data-nt>${nombreBo(c.reglas.bo)}</span>` : `<span data-nt>${e(nomJ(c, l))}</span>`}</small><b data-nt>${antes[l]} → ${antes[l] + v}</b><em class="${v < 0 ? 'baja' : 'sube'}" data-nt>${v < 0 ? '−' : '+'}${Math.abs(v)}</em></div>`
    }
    const yo = abajoDe(c)
    return `<div class="ar-elos">${uno(yo, 'yo')}${uno(1 - yo, '')}</div>`
  }
  // Con un amigo hacen falta los dos: se ve quién la ha pedido y si el otro sigue ahí.
  function revancha(c) {
    const { revancha: [mia, suya], solo } = c.red,
      n = nomJ(c, 1 - c.yo)
    if (solo) return `<p class="ar-rev-t">${e(T`${n} ya se ha ido.`)}</p>`
    return `${suya && !mia ? `<p class="ar-rev-t"><b>${e(T`${n} quiere la revancha`)}</b></p>` : ''}${botonH('revancha', `${ico('espadas')}${mia ? e(T`Esperando a ${n}…`) : suya ? 'Aceptar la revancha' : 'Revancha'}`, '', `class="go" ${mia ? 'disabled' : ''}`)}`
  }
  function salida(c, s, modo) {
    if (c.fase === 'fin') {
      const r = s.resumen?.id === c.id && s.resumen.caidos ? s.resumen : null // mientras llega solo trae el id
      const yo = c.yo >= 0 ? c.yo : 0
      return `<section class="ar-fin" aria-label="Resumen del combate">
       ${r?.mejor ? `<div class="ar-fin-mvp"><span class="ar-mini">${criatura(c.lados[r.mejor.lado].equipo[r.mejor.i] || { nombre: r.mejor.nombre })}</span><div><small data-nt>MVP</small><b data-nt>${e(r.mejor.nombre)}</b><p>${T`El que más daño ha hecho`} · <span data-nt>${e(nomJ(c, r.mejor.lado))}</span></p></div></div>` : ''}
       ${r?.turno ? `<div class="ar-fin-clave"><small>Turno clave</small><b>Turno ${r.turno}</b><p>${e(r.frase)}</p></div>` : ''}
       ${r ? `<dl class="ar-fin-d"><div><dt>Turnos</dt><dd>${r.turnos || c.turno}</dd></div><div><dt>${c.yo >= 0 ? 'Debilitaste' : 'K. O.'}</dt><dd>${r.caidos[1 - yo]}</dd></div><div><dt>Perdiste</dt><dd>${r.caidos[yo]}</dd></div>${r.duro ? `<div class="ar-fin-m"><dt>Más aguante</dt><dd>${e(r.duro.nombre)}</dd></div>` : ''}</dl>` : ''}
       ${serie(c, true)}
       ${eloFinal(c)}
       <div class="ar-fin-acc">${c.red?.revancha ? revancha(c) : c.yo >= 0 && c.reglas.guiado ? botonH('volver', `${ico('espadas')}Jugar con mi equipo`, '', 'class="go"') : c.yo >= 0 && s.partida ? botonH('revancha', `${ico('espadas')}${c.modo === 'ia' || c.modo === 'privado' ? 'Revancha' : 'Jugar otra vez'}`, '', 'class="go"') : ''}
       ${botonH('repeticion', `${ico('play')}Ver repetición`, c.id, 'class="ar-sec"')}${INVITADO ? '' : botonH('compartir', `${ico('compartir')}Compartir`, c.id, 'class="ar-sec"')}${botonH('volver', `${ico('atras')}Volver al menú`, '', 'class="ar-sec"')}</div></section>`
    }
    if (modo !== 'observar') return c.fase === 'entre' ? `<section class="ar-fin" aria-label="Descanso">${serie(c)}<p class="ar-entre"><b>La siguiente empieza en</b> <span class="ar-entre-t" data-fin="${c.limite}"></span></p><p class="ar-entre">${c.reglas.seis ? 'Se juega con los mismos seis. Vuelves a elegir quién sale.' : 'Se juega con los mismos seis. Vuelves a elegir los cuatro.'}</p></section>` : ''
    return `<div class="ar-mira"><p>${c.fase === 'entre' ? 'Descanso entre partidas.' : 'Estás viendo el combate en directo.'}</p>${cronicaHtml()}${botonH('volver', `${ico('atras')}Dejar de observar`, '', 'class="ar-sec"')}</div>`
  }
  function mandosRep(s) {
    const { pasos } = s.rep,
      ultimoP = pasos.length - 1
    const ir = (v, ic, t, si) => botonH('irpaso', `${ico(ic)}<span class="ar-sr">${t}</span>`, v, `class="ar-sec" ${si ? '' : 'disabled'}`)
    // Un turno por opción. Con varias partidas, agrupados.
    const titulos = pasos.map((x, i) => [i, x]).filter(([, x]) => x.fase !== 'seleccion')
    const opcion = ([i, x]) => `<option value="${i}" ${i === s.paso ? 'selected' : ''}>${e(narra(tituloDe(x.pasos ? x : { ...x, pasos: [{ k: /^Turno/.test(x.log[0]) ? 'turno' : '', t: x.log[0] }] })))}</option>`
    const partidas = [...new Set(titulos.map(([, x]) => x.partida))]
    const lista = partidas.length > 1 ? partidas.map((n) => `<optgroup label="${T`Partida ${n}`}">${titulos.filter(([, x]) => x.partida === n).map(opcion).join('')}</optgroup>`).join('') : titulos.map(opcion).join('')
    const primero = titulos[0]?.[0] ?? 0
    return `<section class="ar-rep-m" aria-label="Repetición"><div class="ar-rep-barra">
     ${ir('0', 'inicio', 'Ir al principio', s.paso > primero)}
     ${botonH('paso', `${ico('atras')}<span class="ar-sr">Anterior</span>`, -1, `class="ar-sec" ${s.paso > primero ? '' : 'disabled'}`)}
     ${local('auto', `${ico(auto ? 'pausa' : 'play')}<span>${auto ? 'Pausar' : 'Reproducir'}</span>`, `class="go" aria-pressed="${!!auto}"`)}
     ${botonH('paso', `<span class="ar-sr">Siguiente</span>${ico('flecha')}`, 1, `class="ar-sec" ${s.paso < ultimoP ? '' : 'disabled'}`)}
     ${ir('fin', 'final', 'Ir al final', s.paso < ultimoP)}</div>
     <div class="ar-rep-op"><label><span class="ar-sr">Ir a un turno</span><select data-ar-turno data-nt>${lista}</select></label>
     <label><span class="ar-sr">Velocidad de la repetición</span><select data-ar-vel data-nt>${[0.5, 1, 2, 4].map((v) => `<option value="${v}" ${v === pref.velRep ? 'selected' : ''}>×${String(v).replace('.', ',')}</option>`).join('')}</select></label>
     ${local('lado', `${ico('cambio')}<span class="ar-sr">Cambiar de lado</span>`, 'class="ar-sec" title="Cambiar de lado"')}
     ${INVITADO && !s.publica ? '' : botonH('compartir', `${ico('compartir')}<span class="ar-sr">Compartir</span>`, s.rep.id, 'class="ar-sec" title="Compartir"')}</div>
     <span class="ar-rep-n"><span class="ar-medidor"><i style="width:${((s.paso + 1) / pasos.length) * 100}%"></i></span><b>${s.paso + 1} / ${pasos.length}</b></span>
     ${cronicaHtml()}
     ${botonH('volver', `${ico('puerta')}${s.publica ? 'Entrar en Combates' : 'Salir de la repetición'}`, '', 'class="ar-sec"')}</section>`
  }
  function repeticion(s) {
    const { pasos, jugadores } = s.rep
    return combate({ ...pasos[s.paso], jugadores }, s, 'repeticion')
  }
  // ---------- Elegir cuatro ----------
  // Se pinta una vez. Después, cada toque solo cambia la tarjeta, el contador, la bandeja y el botón: la página no se mueve.
  const ROL = ['Titular', 'Titular', 'Detrás', 'Detrás', 'Detrás', 'Detrás']
  // Con los seis basta con decir quién sale: los que no toques van detrás, en su orden.
  const basta = (c) => (c.reglas.seis ? 2 : 4)
  function enfrentamiento(c, s) {
    const abajo = c.yo >= 0 ? c.yo : 0,
      arriba = 1 - abajo
    const propio = c.lados[abajo],
      rival = c.lados[arriba],
      J = c.jugadores,
      elige = c.yo >= 0 && !c.confirmado
    const puesto = elige ? [] : propio.elegidos?.length ? propio.elegidos : s.seleccion || []
    const tarjeta = (x, i, l) =>
      `<button type="button" class="ar-vs-f" aria-label="${e(sinMarca(nomP(x.nombre)))}${l === abajo && puesto.includes(i) ? ' · ' + (puesto.indexOf(i) + 1) : ''}" data-ar="ficha" data-l="${l}" data-i="${i}" ${l === abajo && puesto.includes(i) ? `data-n="${puesto.indexOf(i) + 1}"` : ''}><span class="ar-mini">${retrato(x)}</span><span class="ar-tipos">${insigniaTipo(x.tipos, true)}</span></button>`
    const sexo = (x) => (SEXO[x.sexo] ? `<span class="ar-sexo ar-sexo-${x.sexo}" role="img" aria-label="${SEXO[x.sexo][1]}">${SEXO[x.sexo][0]}</span>` : '')
    const mia = (x, i) =>
      `<div class="ar-e4" data-i="${i}">${botonH('elegir', `<span class="ar-e4-n" aria-hidden="true"></span><span class="ar-e4-d"><span class="ar-e4-l">${sexo(x)}</span>${x.objeto ? `<span class="ar-e4-o">${s_icono(x.objeto)}<b>${e(nom('I', x.objeto))}</b></span>` : ''}</span><span class="ar-tipos">${insigniaTipo(x.tipos, true)}</span><span class="ar-mini">${retrato(x)}</span>`, i, 'class="ar-e4-b" aria-pressed="false"')}<button type="button" class="ar-e4-i" data-ar="ficha" data-l="${abajo}" data-i="${i}" aria-label="${e(T`Ver los datos de ${nomP(x.nombre)}`)}"><i>i</i></button></div>`
    return `<section class="ar-vs" aria-label="${elige ? 'Selecciona tu equipo' : c.yo >= 0 ? 'Tu equipo' : e(T`Equipo de ${nomJ(c, abajo)}`)}">
     <div class="ar-vs-propio"><div class="ar-vs-n" data-nt>${e(nomJ(c, abajo))}</div><div class="ar-e4s">${propio.equipo.map((x, i) => (elige ? mia(x, i) : tarjeta(x, i, abajo))).join('')}</div></div>
     <div class="ar-vs-rival"><div class="ar-vs-n" data-nt>${e(nomJ(c, arriba))}</div><div class="ar-e4s">${rival.equipo.map((x, i) => tarjeta(x, i, arriba)).join('')}</div></div>
     <div class="ar-vs-pie">${
       elige
         ? `${local('deshacer', `${ico('deshacer')}<span>Deshacer</span>`, 'class="ar-sec"')}${local('vaciar', `${ico('cerrar')}<span>Vaciar</span>`, 'class="ar-sec"')}${local('cajon', `${ico('hoja')}<span>Mis sets</span>`, 'data-v="ar-cajon-sets" class="ar-sec ar-b-sets"')}${botonH('confirmar', `<span class="ar-conf-t"></span><span class="ar-contador">0/${cuantos(c)}</span>`, '', 'class="go"')}`
         : c.yo >= 0
           ? esperando(c, propio)
           : botonH('volver', `${ico('atras')}Dejar de observar`, '', 'class="ar-sec"')
     }</div></section>`
  }
  function pintarSeleccion() {
    const s = ultimo,
      raizS = $('.ar-vs')
    if (!raizS || !$('.ar-e4', raizS)) return
    const c = s.estado.combate,
      eq = c.lados[c.yo].equipo,
      sel = s.seleccion,
      tope = cuantos(c),
      pide = basta(c)
    const texto = (el, t) => {
      if (!el || el.textContent === t) return
      el.textContent = t
      traducir(el)
    }
    for (const el of $$('.ar-e4', raizS)) {
      const i = +el.dataset.i,
        n = sel.indexOf(i)
      el.dataset.n = n < 0 ? '' : n
      el.classList.toggle('lleno', sel.length === tope && n < 0)
      const b = $('.ar-e4-b', el)
      b.setAttribute('aria-pressed', n >= 0)
      rotulo(b, n >= 0 ? T`${nomP(eq[i].nombre)}, puesto ${n + 1}, ${T([ROL[n]])}. Toca para quitar` : nomP(eq[i].nombre))
      texto($('.ar-e4-n', el), n >= 0 ? String(n + 1) : '')
    }
    texto($('.ar-contador', raizS), sel.length + '/' + tope)
    texto($('.ar-conf-t', raizS), sel.length >= pide ? 'Confirmar' : T`Selecciona ${pide} Pokémon`)
    $('[data-accion="confirmar"]', raizS).setAttribute('aria-disabled', sel.length < pide)
    for (const k of ['deshacer', 'vaciar']) $(`[data-ar="${k}"]`, raizS).disabled = !sel.length
    ajustarNombres()
  }
  function elegir(n) {
    const l = ultimo.seleccion
    if (l.includes(n)) l.splice(l.indexOf(n), 1)
    else if (l.length < cuantos(ultimo.estado.combate)) l.push(n)
    else return avisar('Equipo completo. Quita un Pokémon para cambiarlo.')
    pintarSeleccion()
  }
  // Todos a la misma altura, centrados y siempre dentro de su marco: se mide el dibujo sin el aire que trae alrededor.
  // Los muy alargados (Metagross, Avalugg…) se quedan en lo que da el ancho, sin salirse ni tapar nada.
  // Se repite cuando cambia el hueco: al girar el móvil, Safari da el tamaño bueno un poco más tarde.
  let mideMinis = null
  function igualarAlturas() {
    const L = $$('.ar-vs .ar-mini').map((z) => ({ img: $('img', z), w: z.clientWidth, h: z.clientHeight }))
    const alto = Math.min(...L.map((x) => Math.min(x.h, x.w / 1.35)))
    const grupo = $('.ar-vs')
    if (grupo && mideMinis?.grupo !== grupo) {
      mideMinis?.disconnect()
      mideMinis = new ResizeObserver(() => igualarAlturas())
      mideMinis.grupo = grupo
      for (const z of $$('.ar-vs .ar-mini')) mideMinis.observe(z)
    }
    if (!(alto > 0)) return
    for (const { img, w, h } of L) {
      if (!img?.complete || !img.naturalWidth) continue
      const [W, H, l, t, r, b] = CampoArena.medidas(img),
        k = Math.min(alto / (b - t), w / (r - l))
      Object.assign(img.style, { width: W * k + 'px', height: H * k + 'px', left: w / 2 - ((l + r) / 2) * k + 'px', top: h / 2 - ((t + b) / 2) * k + 'px' })
    }
  }
  document.addEventListener('load', (ev) => ev.target.closest?.('#arena .ar-vs .ar-mini') && igualarAlturas(), true)
  function esperando(c, propio) {
    return `<div class="ar-espera-rival" role="status"><span class="ar-puntos" aria-hidden="true"><i></i><i></i><i></i></span><p>${propio.espera ? 'El rival está eligiendo su relevo…' : 'Esperando al rival'}</p>${c.fase === 'relevo' && !propio.faltan.length ? '' : botonH('anular', `${ico('atras')}Cambiar selección`, '', 'class="ar-sec"')}</div>`
  }
  // ---------- Dar órdenes ----------
  // Estado del mando: qué orden lleva cada Pokémon, a quién se le está dando ahora y qué se ve.
  // Vive aquí, no en el formulario: así cada toque solo repinta el panel y el campo no se entera.
  let man = { clave: null, ordenes: {}, actor: null, vista: 'atacar', mov: null }
  const combateVivo = () => ultimo?.estado?.combate
  const deciden = (c) => {
    const p = c.lados[c.yo]
    return c.fase === 'relevo' ? p.faltan : p.campo.map((n, i) => (n === null || p.equipo[n].pasivo ? null : i)).filter((i) => i !== null)
  }
  // Plegaria Vital: en vez de elegir quién entra, se elige a quién revivir.
  const revive = (c, i) => c.fase === 'relevo' && !!c.lados[c.yo].reviven?.includes(+i)
  function ponerMando(c) {
    const clave = c.id + '.' + c.version
    if (man.clave === clave) return
    const l = deciden(c)
    man = { clave, ordenes: {}, actor: l[0] ?? null, vista: c.fase === 'relevo' ? 'cambiar' : 'atacar', mov: null }
  }
  // Solo al vencer el reloj. Conserva lo marcado y completa los huecos en orden de pantalla.
  // Si no se ha tocado nada, sigue decidiendo el servidor con su opción de siempre.
  function alAgotar(c) {
    if (c.fase === 'seleccion') {
      if (!ultimo.seleccion.length) return null
      return [...new Set([...ultimo.seleccion, 0, 1, 2, 3, 4, 5])].slice(0, cuantos(c))
    }
    if (man.clave !== c.id + '.' + c.version || (!Object.keys(man.ordenes).length && man.mov == null && man.mega == null)) return null
    const l = deciden(c), propias = c.lados[c.yo]
    const lista = [0, 1].map((i) => l.includes(i) ? man.ordenes[i] || null : null)
    for (const i of l) {
      if (lista[i]) continue
      if (c.fase === 'relevo') {
        const cambio = (revive(c, i) ? propias.caidos : propias.banco).find((n) => !lista.some((o) => o?.cambio === n))
        if (cambio == null) return null
        lista[i] = { cambio }
      } else {
        const x = quien(c, i)
        const mov = i === man.actor && man.mov != null ? man.mov : x.movs.findIndex((_, j) => !traba(c, i, j))
        if (mov < 0) return null
        const objetivo = listaObjetivos(c, i, datoMov(x, mov))?.l[0]
        lista[i] = { mov, ...(objetivo ? { obj: objetivo.k } : {}), ...(man.mega === i ? { mega: true } : {}) }
      }
    }
    return lista
  }
  // Lo que se envía al servidor.
  function orden(c) {
    if (c.fase === 'seleccion') return c.reglas.seis ? [...new Set([...ultimo.seleccion, 0, 1, 2, 3, 4, 5])] : ultimo.seleccion
    ponerMando(c)
    const l = deciden(c)
    const falta = l.find((i) => !man.ordenes[i])
    if (falta !== undefined) throw Error(c.fase === 'relevo' ? (revive(c, falta) ? 'Elige a quién revivir.' : 'Elige quién entra.') : T`Falta la orden de ${nomP(quien(c, falta).nombre)}.`)
    return [0, 1].map((i) => (l.includes(i) ? man.ordenes[i] : null))
  }
  const quien = (c, i) => c.lados[c.yo].equipo[c.lados[c.yo].campo[i]]
  const datoMov = (x, j) => {
    const m = x.movs[j],
      base = ultimo.cat.movimientos[m] || {}
    return { clase: 'estado', ...base, nombre: m, objetivo: x.objetivos?.[j] || base.objetivo, ay: x.ayudas?.[j] }
  }
  // Eficacia contra cada rival del campo. La calcula el servidor con el motor; si no llega, se usa la tabla de tipos.
  function eficacias(a, c, mega) {
    if (a.clase === 'estado' || (!a.potencia && !a.ay)) return []
    const r = c.lados[1 - c.yo],
      fuente = (mega && a.ay?.mega) || a.ay
    return r.campo.flatMap((n, k) => {
      if (n === null) return []
      const y = r.equipo[n]
      const z = fuente?.ef?.[k] || (fuente ? null : { x: [].concat(y.tipos || []).reduce((m, t) => m * (ultimo.cat.tabla[a.tipo]?.[t] ?? 1), 1) })
      return z ? [{ k, y, ...z }] : []
    })
  }
  const palabraEf = (f) => (f === 0 ? 'No le afecta' : f > 2 ? 'Superficaz' : f > 1 ? 'Muy eficaz' : f < 1 ? 'Poco eficaz' : 'Normal')
  const contraDice = (z) => (z.por ? T`${T([palabraEf(z.x)])} contra ${nomP(z.y.nombre)} por ${nom('A', z.por)}` : T`${T([palabraEf(z.x)])} contra ${nomP(z.y.nombre)}`)
  const claseEf = (f) => (f === 0 ? 'nada' : f > 1 ? 'sube' : f < 1 ? 'baja' : 'igual')
  const listaObjetivos = (c, i, a) => {
    const p = c.lados[c.yo],
      r = c.lados[1 - c.yo]
    const rival = r.campo.flatMap((n, k) => (n === null ? [] : [{ l: 1 - c.yo, k, y: r.equipo[n], de: 'Rival' }]))
    const otro = p.campo[1 - i] === null || p.equipo[p.campo[1 - i]].pasivo ? [] : [{ l: c.yo, k: 1 - i, y: p.equipo[p.campo[1 - i]], de: 'Tu compañero' }]
    if (a.objetivo === 'rival') return { l: [...rival, ...otro], preguntar: rival.length > 1 || (a.clase === 'estado' && otro.length > 0) }
    if (a.objetivo === 'aliado') return { l: otro, preguntar: false }
    if (a.objetivo === 'aliadoyo') return { l: [{ l: c.yo, k: i, y: p.equipo[p.campo[i]], de: 'Él mismo' }, ...otro], preguntar: otro.length > 0 }
    return null
  }
  // Por qué no se puede usar un movimiento (vacío si se puede).
  function traba(c, i, j) {
    const x = quien(c, i),
      a = datoMov(x, j)
    if (x.bloqueados?.includes(j)) return a.ay?.porque || 'No disponible este turno'
    const o = listaObjetivos(c, i, a)
    return o && !o.l.length ? (a.objetivo === 'aliado' ? 'No tiene compañero en el campo' : 'No hay a quién atacar') : ''
  }
  function detalleMov(a, c, i) {
    const datos = [
      a.potencia ? T`Potencia ${a.potencia}` : T`Sin daño directo`,
      a.precision ? T`Precisión ${a.precision} %` : T`No falla`,
      a.prioridad ? T`Prioridad ${(a.prioridad > 0 ? '+' : '−') + Math.abs(a.prioridad)}` : '',
      T([OBJETIVOS[a.objetivo] || a.objetivo]),
    ].filter(Boolean)
    return `<b>${e(nom('M', a.nombre))}</b><span>${datos.map(e).join(' · ')}</span><span>${e(desc('M', a.nombre, a.desc))}</span>`
  }
  const nombreEsp = (x) => nomP((!x.transformado && x.especie) || x.nombre)
  function textoOrden(c, i) {
    const o = man.ordenes[i]
    if (!o) return ''
    const p = c.lados[c.yo]
    if (o.cambio !== undefined) {
      const y = nomP(p.equipo[o.cambio].nombre)
      return revive(c, i) ? T`Revive a ${y}` : c.fase === 'relevo' ? T`Entra ${y}` : T`Cambia por ${y}`
    }
    const x = quien(c, i),
      a = datoMov(x, o.mov),
      r = c.lados[1 - c.yo]
    const a_quien =
      a.objetivo === 'rival' ? nomP(o.aliado ? p.equipo[p.campo[1 - i]].nombre : r.equipo[r.campo[o.obj]]?.nombre)
        : a.objetivo === 'aliado' || (a.objetivo === 'aliadoyo' && o.obj !== i) ? nomP(p.equipo[p.campo[1 - i]]?.nombre)
          : { ambos: T`los dos rivales`, todos: T`todos`, azar: T`un rival al azar` }[a.objetivo]
    return (o.mega ? 'Mega + ' : '') + nom('M', a.nombre) + (a_quien ? ' → ' + a_quien : '')
  }
  const megaLibre = (c, i) => {
    const x = quien(c, i)
    return x.megable && !c.lados[c.yo].usada && !Object.entries(man.ordenes).some(([k, o]) => +k !== i && o.mega)
  }
  // Cuál pega más este turno: potencia, tipo propio, eficacia, precisión y si es físico o especial. Sin dar números: solo lo señala.
  // Los que dejan fuera de juego a quien los usa, o le hacen perder un turno, cuentan menos.
  const CARO = { explosion: 0.2, selfdestruct: 0.2, mistyexplosion: 0.2, focuspunch: 0.3, hyperbeam: 0.5, gigaimpact: 0.5, blastburn: 0.5, frenzyplant: 0.5, hydrocannon: 0.5, rockwrecker: 0.5, roaroftime: 0.5, meteorassault: 0.5, eternabeam: 0.5, solarbeam: 0.5, solarblade: 0.5, skyattack: 0.5, skullbash: 0.5, razorwind: 0.5, fly: 0.6, dig: 0.6, dive: 0.6, bounce: 0.6, phantomforce: 0.7, meteorbeam: 0.6, electroshot: 0.6, geomancy: 0.5, lastresort: 0.3, dreameater: 0.3, belch: 0.5, futuresight: 0.5, doomdesire: 0.5 }
  const nivelMod = (n) => (n > 0 ? (2 + n) / 2 : 2 / (2 - (n || 0)))
  function mejorMov(c, i) {
    const x = quien(c, i)
    const l = x.movs.map((_, j) => {
      const a = datoMov(x, j)
      if (a.clase === 'estado' || !a.potencia || traba(c, i, j)) return 0
      const mega = man.mega === i && a.ay?.mega,
        tipo = mega ? mega.tipo : a.ay?.tipo || a.tipo,
        efs = eficacias(a, c, man.mega === i).map((z) => z.x)
      if (!efs.length) return 0
      const varios = ['ambos', 'todos'].includes(a.objetivo),
        ef = varios ? efs.reduce((m, z) => m + z, 0) * 0.75 : Math.max(...efs),
        k = a.clase === 'especial' ? 3 : 1
      return a.potencia * ef * (x.tipos?.includes(tipo) ? 1.5 : 1) * ((a.precision || 100) / 100) * (x.stats?.[k] || 100) * nivelMod(x.mod?.[k]) * (CARO[a.id] || 1) * (a.objetivo === 'todos' && c.lados[c.yo].campo[1 - i] !== null ? 0.7 : 1)
    })
    const m = Math.max(...l)
    return m > 0 && l.filter((v) => v > 0).length > 1 ? l.indexOf(m) : -1
  }
  function botonMov(c, i, j) {
    const x = quien(c, i),
      a = datoMov(x, j),
      no = traba(c, i, j)
    const mega = man.mega === i && a.ay?.mega
    const tipo = mega ? mega.tipo : a.ay?.tipo || a.tipo
    const efs = eficacias(a, c, man.mega === i)
    const o = man.ordenes[i],
      pid = `ar-pop-${i}-${j}`
    const iguales = efs.length > 1 && efs.every((z) => claseEf(z.x) === claseEf(efs[0].x) && palabraEf(z.x) === palabraEf(efs[0].x))
    const ef = no
      ? `<span class="ar-mov-no">${ico('candado')}${e(no)}</span>`
      : !efs.length
        ? `<span class="ar-ef igual">${e(OBJETIVOS[a.objetivo] || 'Apoyo')}</span>`
        : iguales
          ? `<span class="ar-ef ${claseEf(efs[0].x)}">${palabraEf(efs[0].x)}</span>`
          : efs.map((z) => `<span class="ar-ef ${claseEf(z.x)}" title="${e(contraDice(z))}"><span class="ar-mini">${criatura(z.y)}</span>${palabraEf(z.x)}</span>`).join('')
    const mejor = !no && mejorMov(c, i) === j
    const precision = a.precision ? a.precision + '%' : '—'
    const punteria = a.precision ? T`Precisión ${a.precision} %` : T`No falla`
    const dice = (mejor ? T`El que más daño hace ahora` + '. ' : '') + efs.map(contraDice).join(', ')
    return `<div class="ar-celda"><button type="button" class="ar-mov ${mejor ? 'ar-mov-mejor' : ''}" data-ar="mov" data-i="${i}" data-j="${j}" aria-pressed="${o?.mov === j}" ${no ? `aria-disabled="true" data-no="${e(no)}"` : ''} aria-describedby="${pid}" style="--t:${tipoDe(tipo).c}">
     <span class="ar-mov-i">${icoTipo(tipo)}</span><b>${e(nom('M', a.nombre))}</b>
     <span class="ar-mov-d">${oculto(nom('T', tipo) + '. ')}${icoClase(a.clase)}<span class="ar-mov-c">${mayus(a.clase)}</span>${a.potencia ? `<b>${a.potencia}</b>` : ''}<span class="ar-mov-p" aria-label="${e(punteria)}" title="${e(punteria)}"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5" stroke="currentColor" fill="none" stroke-width="1.6"/><path d="M8 0v5M8 11v5M0 8h5M11 8h5" stroke="currentColor" stroke-width="1.6"/></svg>${precision}</span>${a.ay?.max ? `<i class="${a.ay.pp === 0 ? 'nada' : a.ay.pp <= a.ay.max / 4 ? 'pocos' : ''}">PP ${a.ay.pp}/${a.ay.max}</i>` : ''}</span>
     <span class="ar-mov-e" aria-hidden="${no ? 'false' : 'true'}">${ef}</span>${mejor ? `<span class="ar-mov-m" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m8 1.300 2 4.300 4.700.6-3.500 3.200.9 4.700L8 11.800l-4.100 2.300.9-4.700L1.300 6.200 6 5.600z"/></svg>${T`Mejor ataque`}</span>` : ''}${dice ? oculto('. ' + dice) : ''}</button>
     <div class="ar-pop" role="tooltip" id="${pid}">${detalleMov(a, c, i)}${efs.some((z) => z.por) ? `<span class="ar-pop-e">${efs.filter((z) => z.por).map((z) => e(T`${nomP(z.y.nombre)} es inmune por ${nom('A', z.por)}`)).join('. ')}</span>` : ''}</div></div>`
  }
  // Cómo entra contra los rivales del campo, por los tipos que se ven: mal si alguno le pega fuerte, bien si aguanta a todos.
  function avisoEntrada(c, x) {
    const r = c.lados[1 - c.yo],
      L = r.campo.filter((n) => n !== null).map((n) => ({ y: r.equipo[n], f: Math.max(0, ...[].concat(r.equipo[n].tipos || []).map((t) => [].concat(x.tipos || []).reduce((m, u) => m * (ultimo.cat.tabla[t]?.[u] ?? 1), 1))) })),
      mal = L.filter((z) => z.f > 1)
    if (mal.length) return `<small class="ar-banco-av mal">${e(T`Débil contra ${mal.map((z) => nomP(z.y.nombre)).join(' + ')}`)}</small>`
    return L.length && L.every((z) => z.f < 1) ? `<small class="ar-banco-av bien">${T`Entra bien`}</small>` : ''
  }
  function listaCambios(c, i) {
    const p = c.lados[c.yo]
    if (c.fase === 'turno' && quien(c, i).atrapado) return `<p class="ar-m-nota">${ico('candado')}${e(T`${nomP(quien(c, i).nombre)} está atrapado y no puede cambiarse.`)}</p>`
    const lista = revive(c, i) ? p.caidos : p.banco
    if (!lista.length) return `<p class="ar-m-nota">No te quedan Pokémon para cambiar.</p>`
    // Quién sale y quién va a entrar, a la vista mientras se elige.
    const sale = c.fase === 'turno' && quien(c, i),
      va = man.ordenes[i]?.cambio !== undefined && p.equipo[man.ordenes[i].cambio]
    return `<div class="ar-bancos">${sale ? `<div class="ar-relevo"><span class="ar-mini">${criatura(sale)}</span><span>${T`Sale ${'⟦'}`.replace('⟦', `<b data-nt>${e(nomP(sale.nombre))}</b>`)}</span>${ico('cambio')}<span>${va ? `<b data-nt>${e(nomP(va.nombre))}</b>` : 'Elige quién entra'}</span></div>` : ''}${lista
      .map((n) => {
        const x = p.equipo[n],
          otro = Object.entries(man.ordenes).find(([k, o]) => +k !== i && o.cambio === n)
        return `<button type="button" class="ar-banco" data-ar="banco" data-i="${i}" data-n="${n}" aria-pressed="${man.ordenes[i]?.cambio === n}" ${otro ? `aria-disabled="true" data-no="${e(T`${nomP(x.nombre)} ya va a entrar por el otro puesto.`)}"` : ''} style="--t:${tipoDe(x.tipos).c}"><span class="ar-mini">${criatura(x)}</span><span class="ar-banco-d"><b>${e(nomP(x.nombre))}</b><span class="ar-vida-m" data-nivel="${barra(x.vida)}"><i style="width:${x.vida}%"></i></span><small>${otro ? 'Ya va a entrar' : `${x.ps} PS${x.estado ? ' · ' + e(x.estado) : ''}`}</small><span class="ar-tipos">${insigniaTipo(x.tipos, true)}</span>${avisoEntrada(c, x)}</span></button>`
      })
      .join('')}</div>`
  }
  // El botón de la megaevolución, con su piedra. Dice en qué momento está: se puede, va a hacerlo, la pide el compañero o ya se ha usado.
  function botonMega(c, i) {
    const x = quien(c, i),
      lado = c.lados[c.yo],
      meg = (ultimo.cat.criaturas[x.nombre]?.megas || []).find((y) => y.piedra === x.objeto)
    if (!meg && !x.megable) return ''
    const otro = Object.entries(man.ordenes).find(([k, o]) => +k !== i && o.mega),
      va = man.mega === i,
      nueva = man.megaToca
    man.megaToca = false
    const [estado, t, d] = lado.usada || x.mega ? ['usada', 'Megaevolución usada', x.mega ? 'Dura toda la partida' : 'Una vez por partida']
      : otro ? ['otro', 'Megaevolucionar', T`La va a usar ${nomP(quien(c, +otro[0]).nombre)}`]
        : !x.megable ? ['', '', '']
          : va ? ['va', 'Va a megaevolucionar', meg ? nomP(meg.nombre) : 'En este turno']
            : ['lista', 'Megaevolucionar', meg ? nomP(meg.nombre) + ' · ' + nom('A', meg.habilidad) : 'Una vez por partida']
    if (!estado) return ''
    const abierta = estado === 'va' || estado === 'lista'
    return `<button type="button" class="ar-mega" data-ar="mega" data-estado="${estado}" ${nueva ? 'data-toca=""' : ''} ${abierta ? `aria-pressed="${va}"` : `aria-disabled="true" data-no="${e(estado === 'usada' ? T`Ya has megaevolucionado en esta partida.` : d)}"`}><i class="ar-mega-p" aria-hidden="true">${s_icono(x.objeto)}</i><span><b>${T([t])}</b><small>${e(T([d]))}</small></span><i class="ar-mega-v" aria-hidden="true">${ico(estado === 'usada' || estado === 'otro' ? 'candado' : 'visto')}</i></button>`
  }
  const s_icono = (o) => ultimo.app?.icono?.(ultimo.cat.objetos[o]?.id)?.replace(' loading="lazy"', '') || ico('forma')
  function cuerpoMando(c) {
    const i = man.actor,
      l = deciden(c),
      p = c.lados[c.yo]
    if (man.vista === 'resumen')
      return `<div class="ar-rev"><h4>${l.some((k) => revive(c, k)) ? '¿Confirmas a quién revives?' : c.fase === 'relevo' ? '¿Confirmas el relevo?' : '¿Confirmas el turno?'}</h4>${l
        .map((k) => {
          const x = c.fase === 'relevo' ? p.equipo[man.ordenes[k].cambio] : quien(c, k)
          return `<div class="ar-rev-f" style="--t:${tipoDe(x.tipos).c}"><span class="ar-mini">${criatura(x)}</span><span><b>${e(nombreEsp(x))}</b><small>${e(textoOrden(c, k))}</small></span>${local('editar-orden', 'Editar', `data-v="${k}" class="ar-sec" aria-label="${e(T`Cambiar la orden de ${nomP(x.nombre)}`)}"`)}</div>`
        })
        .join('')}${botonH('confirmar', c.fase === 'relevo' ? 'Confirmar' : 'Confirmar turno', '', 'class="go"')}</div>`
    if (man.vista === 'objetivo') {
      const x = quien(c, i),
        a = datoMov(x, man.mov),
        o = listaObjetivos(c, i, a),
        efs = eficacias(a, c, man.mega === i)
      return `<div class="ar-objs"><h4>¿A quién? <span>${e(nom('M', a.nombre))}</span></h4><div class="ar-objs-l">${o.l
        .map((z) => {
          const f = z.l !== c.yo && efs.find((q) => q.k === z.k)
          return `<button type="button" class="ar-obj ${z.l === c.yo ? 'ar-obj-a' : ''}" data-ar="obj" data-l="${z.l}" data-k="${z.k}" style="--t:${tipoDe(z.y.tipos).c}"><span class="ar-mini">${criatura(z.y)}</span><span><b>${e(nombreEsp(z.y))}</b><small>${z.de} · ${z.y.vida} %</small></span>${f ? `<span class="ar-ef ${claseEf(f.x)}">${palabraEf(f.x)}</span>` : ''}</button>`
        })
        .join('')}</div><p class="ar-m-pista">También puedes tocarlo en el campo.</p>${local('atras', `${ico('atras')}Volver`, 'class="ar-sec"')}</div>`
    }
    if (man.vista === 'cambiar') return listaCambios(c, i)
    const x = quien(c, i)
    return `<div class="ar-movs" role="group" aria-label="${e(T`Ataques de ${nomP(x.nombre)}`)}">${x.movs.map((_, j) => botonMov(c, i, j)).join('')}</div>${botonMega(c, i)}`
  }
  function cabezaMando(c) {
    const l = deciden(c),
      p = c.lados[c.yo]
    const ficha = (k) => {
      const relevo = c.fase === 'relevo',
        x = relevo ? null : quien(c, k),
        o = textoOrden(c, k),
        y = relevo && man.ordenes[k] ? p.equipo[man.ordenes[k].cambio] : x
      const activo = man.vista !== 'resumen' && man.actor === k
      return `<button type="button" class="ar-ord ${o ? 'hecho' : ''}" data-ar="paso" data-v="${k}" aria-pressed="${activo}"><span class="ar-mini">${y ? criatura(y) : `<i>${k + 1}</i>`}</span><span><b>${relevo ? (l.length > 1 ? (k ? 'Puesto derecho' : 'Puesto izquierdo') : revive(c, k) ? 'Elige a quién revivir' : 'Elige quién entra') : e(nombreEsp(x))}</b><small>${o ? e(o) : activo ? (relevo ? (revive(c, k) ? 'Toca un debilitado' : 'Toca una reserva') : 'Dale una orden') : 'Sin orden'}</small></span></button>`
    }
    const pest =
      c.fase === 'turno' && ['atacar', 'cambiar'].includes(man.vista)
        ? `<div class="ar-tabs" role="group" aria-label="Qué hace">${local('vista', `${ico('espadas')}<span>Atacar</span>`, `data-v="atacar" aria-pressed="${man.vista === 'atacar'}"`)}${local('vista', `${ico('cambio')}<span>Cambiar</span>`, `data-v="cambiar" aria-pressed="${man.vista === 'cambiar'}"`)}</div>`
        : ''
    return `<div class="ar-ords">${l.map(ficha).join('')}</div>${pest}`
  }
  function mando(c, s) {
    if (c.yo < 0 || !['turno', 'relevo'].includes(c.fase)) return ''
    if (c.confirmado) return `<section class="ar-mando ar-en-espera">${esperando(c, c.lados[c.yo])}</section>`
    ponerMando(c)
    return `<section class="ar-mando" aria-label="${c.fase === 'relevo' ? 'Elige relevo' : 'Tus órdenes'}" data-vista="${man.vista}"><div class="ar-m-cab">${cabezaMando(c)}</div><div class="ar-m-cuerpo">${cuerpoMando(c)}</div>${turnoPasado()}</section>`
  }
  // En pantallas grandes sobra sitio bajo los ataques: se recuerda lo que acaba de pasar.
  function turnoPasado() {
    const t = cronica.turnos.at(-1)
    return t ? `<section class="ar-previo" aria-label="${T`Lo que ha pasado`}" data-nt><h4>${e(narra(t.titulo))}</h4>${lineas(t.l)}</section>` : ''
  }
  function pintarMando(enfocar) {
    const c = combateVivo(),
      m = $('.ar-mando')
    if (!c || !m || m.classList.contains('ar-viendo')) return
    m.dataset.vista = man.vista
    const cab = $('.ar-m-cab', m),
      cue = $('.ar-m-cuerpo', m)
    if (!cab) return
    cab.innerHTML = cabezaMando(c)
    cue.innerHTML = cuerpoMando(c)
    cue.scrollTop = 0
    traducir(m)
    if (enfocar) (typeof enfocar === 'string' ? $(enfocar, m) : $('button:not([aria-disabled=true])', cue))?.focus({ preventScroll: true })
    ajustarNombres()
    marcarCampo()
  }
  // En el campo: una flecha sobre quien recibe la orden y, al elegir objetivo, una etiqueta sobre cada uno que se puede tocar.
  function marcarCampo() {
    const esc = $('.ar-escena')
    if (!esc) return
    for (const el of $$('.ar-ordena,.ar-diana-si', esc)) el.classList.remove('ar-ordena', 'ar-diana-si')
    for (const el of $$('.ar-diana', esc)) el.remove()
    if (en3(esc)) D3.senala()
    const c = combateVivo()
    if (!c || ultimo.pagina !== 'combate' || c.yo < 0 || c.fase !== 'turno' || c.confirmado || repro || man.clave !== c.id + '.' + c.version || man.vista === 'resumen') return
    for (const el of $$(`[data-lado="${c.yo}"][data-puesto="${man.actor}"]`, esc)) el.classList.add('ar-ordena')
    if (man.vista !== 'objetivo') return
    const a = datoMov(quien(c, man.actor), man.mov),
      efs = eficacias(a, c, man.mega === man.actor),
      luce = [],
      marco = esc.getBoundingClientRect(),
      // Hasta dónde bajan las placas en esa columna: la etiqueta nunca se mete debajo.
      techo = (x) => Math.max(8, ...$$('.ar-huds, .ar-cond', esc).map((h) => h.getBoundingClientRect()).filter((h) => h.top - marco.top < marco.height * 0.4 && x > h.left - marco.left - 70 && x < h.right - marco.left + 70).map((h) => h.bottom - marco.top + 6))
    for (const z of listaObjetivos(c, man.actor, a).l) {
      // En un ataque normal solo se marcan los rivales: así no se toca al compañero sin querer.
      if (z.l === c.yo && a.objetivo === 'rival' && a.clase !== 'estado') continue
      const el = $(`.ar-puesto[data-lado="${z.l}"][data-puesto="${z.k}"]`, esc)
      if (!el?._caja) continue
      el.classList.add('ar-diana-si')
      const { w, h, flota } = el._caja,
        an = Math.max(56, w),
        al = Math.max(56, h + flota)
      const f = z.l !== c.yo && efs.find((q) => q.k === z.k)
      el.insertAdjacentHTML('beforeend', `<button type="button" class="ar-diana" data-ar="obj" data-l="${z.l}" data-k="${z.k}" style="width:${an}px;height:${al}px;left:${-an / 2}px;top:${-al}px;--ty:${Math.max(-8, al - el._caja.y + techo(el._caja.x) + 48)}px" aria-label="${e(T`Elegir a ${nomP(z.y.nombre)}`)}"><span class="ar-diana-t"><b data-nt>${e(nombreEsp(z.y))}</b>${f ? `<small class="${claseEf(f.x)}">${T([palabraEf(f.x)])}</small>` : ''}</span></button>`)
      luce.push(el.dataset.pos)
    }
    // Las etiquetas no se pisan ni se salen: se apartan a los lados y, si no caben, una sube.
    // En Gran Coliseo la cámara pasea, así que se repasa mientras están puestas.
    const aparta = () => {
    if (!esc.isConnected || !$('.ar-diana-t', esc)) return
    const marco = esc.getBoundingClientRect(), et = $$('.ar-diana-t', esc).map((d) => { const r = d.getBoundingClientRect(), x = r.left - marco.left - (d._tx || 0); return { d, a: r.width, h: r.height, x, y: r.top - marco.top - (d._sube || 0), x0: x } }).sort((p, q) => p.x - q.x), tope = (t) => Math.max(6, Math.min(marco.width - t.a - 6, t.x))
    for (const t of et) t.x = tope(t)
    for (let i = 1; i < et.length; i++) {
      const p = et[i - 1], q = et[i], falta = p.x + p.a + 6 - q.x
      if (falta <= 0 || Math.abs(p.y - q.y) > Math.max(p.h, q.h) + 6) continue
      p.x = tope({ ...p, x: p.x - falta / 2 }); q.x = tope({ ...q, x: p.x + p.a + 6 })
      if (q.x < p.x + p.a + 4) { p.x = tope({ ...p, x: q.x - p.a - 6 }); if (q.x < p.x + p.a + 4) q.sube = p.h + 8 - (q.y - p.y) }
    }
    // Ni suben por encima de las placas de vida o del clima cuando la cámara se mueve.
    const placas = $$('.ar-huds-r, .ar-cond', esc).map((h) => h.getBoundingClientRect()).filter((h) => h.width && h.top - marco.top < marco.height * 0.4)
    for (const t of et) for (const h of placas) if (t.x < h.right - marco.left && t.x + t.a > h.left - marco.left) t.sube = Math.max(t.sube || 0, h.bottom - marco.top + 4 - t.y)
    for (const t of et) { t.d._tx = Math.round(t.x - t.x0); t.d._sube = Math.round(t.sube || 0); t.d.style.setProperty('--tx', t.d._tx + 'px'); t.d.style.marginTop = t.d._sube + 'px' }
    if (en3(esc)) marcarCampo.t = setTimeout(aparta, 90)
    }
    clearTimeout(marcarCampo.t)
    aparta()
    if (en3(esc)) D3.senala(luce)
  }
  function darOrden(o) {
    const c = combateVivo()
    if (man.mega === man.actor && o.mov !== undefined) o.mega = true
    man.ordenes[man.actor] = o
    man.mov = null
    const falta = deciden(c).find((k) => !man.ordenes[k])
    if (falta === undefined) man.vista = 'resumen'
    else {
      man.actor = falta
      man.vista = c.fase === 'relevo' ? 'cambiar' : 'atacar'
    }
    pintarMando(man.vista === 'resumen' ? '[data-accion="confirmar"]' : true)
  }
  function accionMando(b) {
    const c = combateVivo(),
      { ar, v, i, j, n, l, k } = b.dataset
    if (!c || c.confirmado || repro) return
    if (ar === 'paso' || ar === 'editar-orden') {
      man.actor = +v
      man.vista = c.fase === 'relevo' || (ar === 'editar-orden' && man.ordenes[v]?.cambio !== undefined) ? 'cambiar' : 'atacar'
      man.mov = null
      pintarMando(true)
    } else if (ar === 'vista') {
      man.vista = v
      pintarMando(`[data-ar="vista"][data-v="${v}"]`)
    } else if (ar === 'atras') {
      man.vista = 'atacar'
      man.mov = null
      pintarMando(true)
    } else if (ar === 'mega') {
      if (!megaLibre(c, man.actor)) return
      man.mega = man.mega === man.actor ? null : man.actor
      man.megaToca = true
      const o = man.ordenes[man.actor]
      if (o?.mov !== undefined) o.mega = man.mega === man.actor
      pintarMando('[data-ar="mega"]')
    } else if (ar === 'mov') {
      const a = datoMov(quien(c, +i), +j),
        o = listaObjetivos(c, +i, a)
      if (!o) return darOrden({ mov: +j })
      if (!o.preguntar) return darOrden({ mov: +j, obj: o.l[0].k })
      man.mov = +j
      man.vista = 'objetivo'
      pintarMando(true)
    } else if (ar === 'obj') {
      const a = datoMov(quien(c, man.actor), man.mov)
      darOrden({ mov: man.mov, obj: +k, ...(a.objetivo === 'rival' && +l === c.yo ? { aliado: true } : {}) })
    } else if (ar === 'banco') darOrden({ cambio: +n })
  }
  function pintar(s) {
    ultimo = s
    let h
    if (['acceso', 'olvido', 'claveNueva'].includes(s.pagina)) h = entrada(s)
    else if (s.pagina === 'alta') h = alta(s)
    else if (s.pagina === 'combate') h = combate(s.estado.combate, s)
    else if (s.pagina === 'observar') h = combate(s.vista, s, 'observar')
    else if (s.pagina === 'repeticion') h = repeticion(s)
    else h = cabecera(s) + { jugar: portada, equipos, social, clasificacion, perfil, ver }[s.pagina](s)
    if (s.pagina !== 'repeticion' && auto) pararAuto()
    return `<div class="ar-app" data-pagina="${s.pagina}">${h}</div>`
  }

  // ---------- Interacción local ----------
  const raiz = document.getElementById('arena')
  const $ = (q, b = raiz) => b?.querySelector(q)
  const $$ = (q, b = raiz) => [...(b?.querySelectorAll(q) || [])]
  let foco = null,
    auto = null,
    abierto = null // hoja abierta: sigue abierta aunque la página se repinte
  // Aviso flotante: no ocupa sitio en la página, así que nunca la mueve.
  let quitarAviso
  function avisar(t) {
    const a = document.getElementById('ar-aviso')
    if (!a) return
    clearTimeout(quitarAviso)
    a.textContent = t || ''
    traducir(a)
    if (t) quitarAviso = setTimeout(() => (a.textContent = ''), Math.max(4500, t.length * 75))
  }
  // Repinta la página actual tocando lo menos posible. Devuelve false si hay que pintarla entera.
  function refrescar(s) {
    const app = $('.ar-app')
    if (!app || app.dataset.pagina !== s.pagina || !['combate', 'observar', 'repeticion'].includes(s.pagina)) return false
    ultimo = s
    repintar()
    return true
  }
  // Al cambiar de idioma se vuelve a pintar lo que lleva nombres. El acceso no: se perdería lo escrito.
  function idioma() {
    if (abierto?.id === 'ar-que') $('#ar-que')?.close()
    const app = $('.ar-app')
    if (app && ultimo && !['acceso', 'olvido', 'claveNueva', 'alta'].includes(app.dataset.pagina)) repintar()
  }
  function repintar() {
    const app = $('.ar-app')
    if (!app || !ultimo) return
    const t = document.createElement('div')
    t.innerHTML = pintar(ultimo)
    // El menú que estuviera abierto (cómo ver el combate, sonidos) sigue abierto: si no, se cerraba solo justo al ir a pulsar.
    for (const m of $$('.ar-vistas:not([hidden])', app)) {
      const b = $(`.ar-b-3d[data-ar="${m.previousElementSibling.dataset.ar}"]`, t)
      if (b) (b.nextElementSibling.hidden = false), b.setAttribute('aria-expanded', true)
    }
    // Los relojes conservan su texto hasta el próximo tic.
    const relojes = $$('[data-fin]', app)
    for (const z of $$('[data-fin]', t)) z.textContent = relojes.find((x) => x.dataset.fin === z.dataset.fin)?.textContent || ''
    const mia = $('.ar-pantalla', app),
      otra = $('.ar-pantalla', t)
    if (!escViva || !mia?.contains(escViva) || otra?.dataset.clave !== mia.dataset.clave || !$('.ar-escena', otra)) {
      app.replaceWith(t.firstElementChild)
      return montar()
    }
    // Mismo combate: el campo no se toca y se cambia lo de alrededor.
    for (const q of ['.ar-barra', '.ar-bajo']) $(q, mia).replaceWith($(q, otra))
    while (mia.nextSibling) mia.nextSibling.remove()
    while (otra.nextSibling) mia.parentElement.append(otra.nextSibling)
    montar()
  }
  function pararAuto() {
    clearInterval(auto)
    auto = null
  }
  // Portada: textos y campos según el equipo y el modo marcados.
  function sincronizarJugar() {
    const modo = $('[name="modo"]')
    if (!modo) return
    const v = modo.value,
      fijo = v === 'clasificatorio'
    for (const b of $$('[data-ar="modo"]')) b.setAttribute('aria-pressed', b.dataset.v === v)
    const inv = $('.ar-invitado')
    if (inv) inv.hidden = v !== 'privado'
    const seis = !fijo && !!$('[name="seis"]')?.value
    for (const b of $$('[data-ar="seis"]')) b.setAttribute('aria-pressed', !!b.dataset.v === seis), (b.disabled = fijo)
    for (const k of ['seleccion', 'turno', 'duracion', 'propio']) {
      const x = $(`[name="${k}"]`)
      if (!x) continue
      if (fijo) x.value = x.defaultValue
      x.disabled = fijo
    }
    const bo = +$('[name="bo"]').value
    for (const b of $$('[data-ar="bo"]')) b.setAttribute('aria-pressed', +b.dataset.v === bo)
    // Por puntos al mejor de 3 hay una sola cola por modo, siempre con la hoja abierta.
    const hoja = $('[name="hoja"]')
    if (hoja) {
      hoja.disabled = fijo && bo === 3
      hoja.value = hoja.disabled ? 'OTS' : ultimo.hoja || 'OTS'
      for (const b of $$('[data-ar="hoja"]')) b.setAttribute('aria-pressed', b.dataset.v === hoja.value), (b.disabled = hoja.disabled)
    }
    const nota = $('.ar-nota-t')
    if (nota) nota.textContent = fijo ? (bo === 3 ? 'Por puntos al mejor de 3 se juega siempre con la hoja abierta y los mismos tiempos.' : 'Por puntos se juega siempre con los mismos tiempos.') : v === 'amistoso' ? 'Solo te cruzas con quien haya elegido estas mismas opciones.' : 'Si se acaba el turno, el juego elige por ti. Si gastas todo tu tiempo, pierdes la partida.'
    const t = $('.ar-entrar-t')
    if (t) t.textContent = { ia: 'Jugar', clasificatorio: 'Buscar rival', amistoso: 'Buscar rival', privado: codigoSala() ? 'Entrar en la sala' : 'Crear sala' }[v]
    const s = ultimo,
      azar = s.liga === 'aleatorio'
    // La sala de un amigo ya trae su modo: puede ser Aleatorio, que no pide equipo.
    const eq = azar ? T`Equipo al azar` : $('.ar-eq-b[aria-pressed="true"] b')?.textContent || (v === 'privado' && codigoSala() ? T`Sin equipo` : '')
    const mal = noVale(s),
      z = $('.ar-nomodo')
    if (z) {
      z.hidden = !mal
      z.innerHTML = mal ? `<b>${e(mal.t)}</b><ul>${mal.x.modo.map((f) => `<li>${e(f.t)}</li>`).join('')}</ul>` : ''
    }
    const res = $('.ar-resumen')
    if (res) {
      const dato = [T([nombreModo(v)]), T([nombreLiga(s.liga)]), eq || T`Sin equipo`, $('[name="hoja"]')?.value === 'CTS' ? T`Lista cerrada` : T`Lista abierta`, ...(seis ? [T`Con los seis`] : []), ...(bo === 3 ? [T`Al mejor de 3`] : [])]
      res.innerHTML = dato.map((x, i) => `<${i ? 'span' : 'b'} data-nt>${e(x)}</${i ? 'span' : 'b'}>`).join('<i aria-hidden="true">·</i>')
    }
    $('.ar-buscar')?.setAttribute('aria-disabled', !eq)
    $('.ar-buscar')?.classList.toggle('ar-falta', !!mal)
    resumenPliegues()
  }
  const resumenPliegues = () => {
    const pon = (k, t) => { const z = $(`[data-resumen="${k}"]`); if (z) z.textContent = t }
    pon('vista', VISTAS.find((x) => x[0] === pref.vista)[1])
    pon('opciones', +$('[name="bo"]')?.value === 3 ? 'Al mejor de 3' : 'Una partida')
  }
  // El código se puede escribir o pegar con el enlace entero.
  const codigoSala = () => { const t = $('[name="codigo"]')?.value.trim() || ''; return (/[?&]sala=([\da-z]+)/i.exec(t)?.[1] || t).toUpperCase() }
  // Cambiar de modo repinta solo la lista de equipos: lo escrito en el resto se queda.
  function ponerLiga(v) {
    const s = ultimo
    s.liga = v
    s.tocado = null
    s.recordar?.('liga', v)
    for (const b of $$('.ar-port')) b.setAttribute('aria-pressed', b.dataset.v === v)
    ponerEquipos(s)
  }
  // Lo que se envía al pulsar Jugar.
  function datosEntrar() {
    const v = (k) => $(`[name="${k}"]`)?.value ?? ''
    return { modo: v('modo'), dificultad: 'medio' /* la máquina tiene un solo nivel */, hoja: v('hoja'), bo: +v('bo'), invitado: v('invitado').trim(), seleccion: +v('seleccion'), turno: +v('turno'), duracion: Math.round(v('duracion') * 60), propio: Math.round(v('propio') * 60), seis: !!v('seis') && v('modo') !== 'clasificatorio' }
  }
  function abrirCajon(id) {
    const d = document.getElementById(id)
    if (!d) return (abierto = null)
    if (d.open) return
    for (const x of $$('dialog[open]')) if (x !== d) x.close()
    if (id === 'ar-que' && abierto?.html) d.innerHTML = abierto.html
    const falta = $$('[data-luego]', d)
    for (const x of falta) x.outerHTML = luego[x.dataset.luego]()
    if (falta.length) traducir(d)
    if (id === 'ar-cajon-sets') filtraSets()
    abierto = { id, html: id === 'ar-que' ? d.innerHTML : null }
    d.addEventListener('close', () => d.isConnected && abierto?.id === id && (abierto = null), { once: true })
    if (esIphone && !d._quieta) d._quieta = d.addEventListener('close', () => { const y = scrollY; requestAnimationFrame(() => scrollY < y && scrollTo(0, y)) }) || true
    if (d.showModal) d.showModal()
    else d.setAttribute('open', '')
  }
  function explicar(titulo, html) {
    const d = document.getElementById('ar-que')
    if (!d) return
    d.innerHTML = cabCajon('ar-que', titulo) + html
    if (abierto) abierto.html = null
    abrirCajon('ar-que')
  }
  const vistaActual = () => (ultimo.pagina === 'observar' ? ultimo.vista : ultimo.pagina === 'repeticion' ? { ...ultimo.rep.pasos[ultimo.paso], jugadores: ultimo.rep.jugadores } : ultimo.estado.combate)
  const firma = (el) =>
    el.dataset.accion
      ? `[data-accion="${el.dataset.accion}"][data-valor="${CSS.escape(el.dataset.valor || '')}"]`
      : el.name
        ? `[name="${el.name}"]`
        : null
  async function copiar(t, dice = 'Copiado.') {
    try {
      await navigator.clipboard.writeText(t)
      avisar(dice)
    } catch {
      avisar(T`No se ha podido copiar. Código: ${t}`)
    }
  }
  if (raiz) {
    raiz.addEventListener(
      'click',
      (ev) => {
        const b = ev.target.closest('[data-accion],[data-ar],[name]')
        // Una acción del menú (rendirse…) lo cierra.
        if (b?.dataset.accion) b.closest('dialog')?.close(), (abierto = null)
        if (b) foco = { sel: firma(b), t: Date.now() }
        // El navegador exige un gesto real. Se solicita al confirmar la alineación.
        if (ev.isTrusted && b?.dataset.accion === 'confirmar' && b.closest('.ar-en-seleccion') && b.getAttribute('aria-disabled') !== 'true') ampliar()
        if (b?.getAttribute('aria-disabled') === 'true') {
          ev.stopPropagation()
          ev.preventDefault()
          // Un botón bloqueado dice por qué.
          if (b.dataset.no) avisar(b.dataset.no)
          else if (b.dataset.accion === 'confirmar') avisar(ultimo.estado?.combate?.reglas.seis ? 'Selecciona dos Pokémon para continuar.' : 'Selecciona cuatro Pokémon para continuar.')
          else if (b.dataset.accion === 'entrar') avisar('Elige antes un equipo.')
        }
      },
      true,
    )
    raiz.addEventListener('click', (ev) => {
      const pop = ev.target.closest('.ar-celda.ver')
      if (!pop) $$('.ar-celda.ver').forEach((x) => x.classList.remove('ver'))
      const b = ev.target.closest('[data-ar]')
      // Un toque en el campo: sobre un Pokémon abre su ventana; fuera, la cierra. Al elegir objetivo mandan sus botones.
      const campo = !b && ev.target.closest('.ar-escena')
      if (campo && !campo.classList.contains('ar-vuela') && !$('.ar-objs')) {
        const p = tocado(campo, ev)
        return p ? abrirIns(+p.dataset.lado, +p.dataset.puesto) : cerrarIns()
      }
      if (!b || b.disabled) return
      const { ar, v, l, i } = b.dataset
      // Solo se cambia la vista o el escenario desde la configuración previa.
      if (['vistas', 'sitio', 'juego3'].includes(ar) && (ultimo?.pagina !== 'jugar' || ultimo.estado?.sala || ultimo.invitacion)) return
      if (ar === 'clave') {
        const z = $('[name="clave"]'),
          ver = z.type === 'password'
        z.type = ver ? 'text' : 'password'
        b.setAttribute('aria-pressed', ver)
        b.setAttribute('aria-label', ver ? T`Ocultar la contraseña` : T`Ver la contraseña`)
      } else if (ar === 'modo') {
        $('[name="modo"]').value = ultimo.modo = v
        sincronizarJugar()
      } else if (ar === 'bo') {
        $('[name="bo"]').value = ultimo.bo = +v
        ultimo.recordar?.('bo', +v)
        sincronizarJugar()
      } else if (ar === 'seis') {
        const x = $('[name="propio"]'),
          antes = PROPIO[ultimo.seis ? 6 : 4]
        $('[name="seis"]').value = v
        ultimo.seis = !!v
        ultimo.recordar?.('seis', !!v)
        // El tiempo de cada uno crece con el equipo, si no lo has cambiado tú.
        if (x && +x.value === antes) x.value = PROPIO[v ? 6 : 4]
        sincronizarJugar()
      } else if (ar === 'hoja') {
        ultimo.hoja = v
        sincronizarJugar()
      } else if (ar === 'equipo') {
        ultimo.elegido = ultimo.tocado = v
        for (const x of $$('.ar-eq-b[data-ar="equipo"]')) x.setAttribute('aria-pressed', x === b)
        sincronizarJugar()
      } else if (ar === 'liga') {
        ponerLiga(v)
      } else if (ar === 'todos') {
        const s = ultimo,
          lista = disponibles(s)
        s.todos = true
        $('.ar-eqs').insertAdjacentHTML('beforeend', lista.slice(4).map((x) => tarjetaEquipo(x, s.elegido, s)).join(''))
        b.remove()
      } else if (ar === 'avatar') {
        $('[name="avatar"]').value = v
        for (const x of $$('[data-ar="avatar"]')) x.setAttribute('aria-pressed', x === b)
      } else if (ar === 'copiar') copiar(v)
      else if (ar === 'mov' && b.dataset.largo) delete b.dataset.largo
      else if (['paso', 'editar-orden', 'vista', 'atras', 'mega', 'mov', 'obj', 'banco'].includes(ar) && b.getAttribute('aria-disabled') === 'true') sonar('nop'), accionMando(b)
      else if (['paso', 'editar-orden', 'vista', 'atras', 'mega', 'mov', 'obj', 'banco'].includes(ar)) sonar(ar === 'atras' ? 'atras' : ar === 'mov' || ar === 'obj' ? 'elige' : 'clic'), accionMando(b)
      else if (ar === 'saltar') saltar()
      else if (ar === 'cajon') abrirCajon(v)
      else if (ar === 'cerrar') b.closest('dialog')?.close()
      else if (ar === 'mira') abrirIns(+l, +b.dataset.puesto)
      else if (ar === 'mira-no') cerrarIns()
      else if (ar === 'ficha') {
        // Mientras se ve el turno, la ficha es la de antes de empezarlo: no adelanta lo que está por salir.
        const c = repro?.c.previa ? { ...repro.c.previa, jugadores: repro.c.jugadores } : vistaActual()
        explicar(nomP(c.lados[l].equipo[i].nombre), fichaHoja(c, +l, +i, ultimo, true))
      } else if (ar === 'que') explicar(NOMBRE_COND[b.dataset.q] || mayus(b.dataset.q), `<p class="ar-que-t">${e(EXPLICA[b.dataset.q] || '')}</p>`)
      else if (ar === 'deshacer' || ar === 'vaciar') {
        if (ar === 'vaciar') ultimo.seleccion.length = 0
        else ultimo.seleccion.pop()
        pintarSeleccion()
      } else if (ar === 'plegar') {
        cerrarOtras(b)
        const plegada = document.documentElement.classList.toggle('ar-plegada')
        b.setAttribute('aria-expanded', String(!plegada))
        redimensionar()
      } else if (ar === 'llena') {
        const h = document.documentElement,
          ayuda = () => avisar('Desliza la pantalla hacia arriba para esconder la barra del navegador.')
        if (document.fullscreenElement) document.exitFullscreen().catch(ayuda)
        else if (h.requestFullscreen) h.requestFullscreen({ navigationUI: 'hide' }).then(() => { autoCompleta = true }).catch(ayuda)
        else ayuda()
      } else if (ar === 'vistas') {
        cerrarOtras(b)
        abrirVistas(b)
      } else if (ar === 'sitio') {
        ponerSitio(v)
      } else if (ar === 'juego3') {
        cerrarVistas()
        ponerVista(v)
      } else if (ar === 'son') {
        cerrarOtras(b)
        abrirVistas(b)
      } else if (ar === 'sonido') {
        ;[, , pref.musica, pref.efectos] = SONIDOS.find((x) => x[0] === v)
        guardarPref()
        cerrarVistas()
        for (const x of $$('[data-ar="sonido"]')) x.setAttribute('aria-pressed', x.dataset.v === v)
        for (const x of $$('[data-ar="son"]')) (x.innerHTML = dibujoSon(v)), (x.dataset.son = v)
        conSonido().then((s) => (s.ajusta(), s.despierta()))
      } else if (ar === 'zoom' || ar === 'letras') {
        pref[ar] = v === 'si'
        guardarPref()
        ponLetras()
        for (const x of $$(`[data-ar="${ar}"]`)) x.setAttribute('aria-pressed', x.dataset.v === v)
      } else if (ar === 'volumen') {
        pref.vol = +v
        guardarPref()
        for (const x of $$('[data-ar="volumen"]')) x.setAttribute('aria-pressed', x.dataset.v === v)
        conSonido().then((s) => (s.ajusta(), s.despierta(), s.fx('elige')))
      } else if (ar === 'camara') {
        pref.camara = v === 'si'
        guardarPref()
        for (const x of $$('[data-ar="camara"]')) x.setAttribute('aria-pressed', x.dataset.v === v)
      } else if (ar === 'vibra') {
        pref.vibra = v === 'si'
        guardarPref()
        vibrar(35)
        for (const x of $$('[data-ar="vibra"]')) x.setAttribute('aria-pressed', x.dataset.v === v)
      } else if (ar === 'anim') {
        pref.anim = v
        pref.animE = true
        guardarPref()
        for (const x of $$('[data-ar="anim"]')) x.setAttribute('aria-pressed', x.dataset.v === v)
        const esc = $('.ar-escena')
        esc?.classList.toggle('ar-quieto', v === 'no')
        if (v === 'no') guiadas(esc).forEach((a) => a.finish())
      } else if (ar === 'lado') {
        // Se da la vuelta al campo: hay que montarlo otra vez.
        const { rep } = ultimo
        detener()
        rep.lado = 1 - (rep.lado || 0)
        escViva = null
        repintar()
      } else if (ar === 'auto') {
        let pausa = Math.round(4 / pref.velRep) // cuartos de segundo entre un turno y el siguiente
        if (auto) pararAuto()
        else
          auto = setInterval(() => {
            if (repro || --pausa > 0) return
            pausa = Math.round(4 / pref.velRep)
            const sig = $('[data-accion="paso"][data-valor="1"]')
            const s = ultimo
            if (!sig || !s?.rep || s.paso >= s.rep.pasos.length - 1) return pararAuto(), repintar()
            sig.click()
          }, 250)
        repintar()
      }
    })
    raiz.addEventListener('click', (ev) => {
      if (ev.target.tagName === 'DIALOG') ev.target.close()
      if (!ev.target.closest('.ar-vistas-c')) cerrarVistas()
    })
    raiz.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape') return
      const abierto = $('.ar-vistas:not([hidden])')
        if (abierto) return cerrarVistas(), abierto.previousElementSibling.focus({ preventScroll: true })
      if ($('.ar-ins') && !$('dialog[open]')) return cerrarIns()
      if (man.vista === 'objetivo' && $('.ar-objs')) $('[data-ar="atras"]')?.click()
    })
    raiz.addEventListener('input', (ev) => {
      if (ev.target.name === 'codigo') sincronizarJugar()
      if (ev.target.matches('[data-ar-buscar-set]')) (buscaSet = ev.target.value), filtraSets()
      if (!ev.target.matches('[data-ar-buscar-av]')) return
      const limpio = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      const q = limpio(ev.target.value.trim())
      ev.target.closest('.ar-opciones').querySelector('details').open=true
      let n = 0
      for (const b of $$('[data-ar="avatar"]')) {
        b.hidden = !!q && !limpio(b.textContent + ' ' + b.dataset.v).includes(q)
        if (!b.hidden) n++
      }
      $('.ar-av-nada').hidden = n > 0
    })
    raiz.addEventListener('change', (ev) => {
      const t = ev.target
      if (t.matches('[data-ar-vel]')) {
        pref.velRep = +t.value
        guardarPref()
      }
    })
    // Quien sube a leer la crónica se queda donde está; al volver abajo, sigue sola.
    raiz.addEventListener(
      'scroll',
      (ev) => {
        const l = ev.target
        if (l.classList?.contains('ar-cronica')) leyendo = l.scrollHeight - l.clientHeight - l.scrollTop < 24 ? null : l.scrollTop
      },
      true,
    )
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
    // Cuando una imagen termina de cargar (o se prueba la siguiente) se apoya de nuevo en el suelo.
    raiz.addEventListener(
      'load',
      (ev) => {
        const p = ev.target.closest?.('.ar-puesto'),
          esc = p?.closest('.ar-escena')
        if (ev.target.closest?.('.ar-placa-foto')) CampoArena.encuadrar(ev.target)
        if (!esc?._P) return
        CampoArena.recolocar(esc)
        // Una imagen sin medida se mide por su contorno y se apoya otra vez.
        CampoArena.medir(ev.target.currentSrc || ev.target.src).then(() => p.isConnected && CampoArena.recolocar(esc))
      },
      true,
    )
    new MutationObserver((l) => {
      if (l.some((x) => [...x.addedNodes, ...x.removedNodes].some((n) => n.nodeType === 1))) montar()
    }).observe(raiz, { childList: true })
    setInterval(() => {
      for (const z of $$('.ar-reloj')) {
        const [m, s] = ($('.ar-tiempo', z)?.textContent || '').split(':').map(Number)
        if (Number.isNaN(m) || Number.isNaN(s)) continue
        const seg = m * 60 + s,
          total = Number(z.dataset.total) || 60
        z.style.setProperty('--p', Math.max(0, Math.min(1, seg / total)))
        z.classList.toggle('urge', seg <= 10)
        // Con el tiempo justo y órdenes por dar, la ventana se quita sola: nunca hace perder el turno.
        if (seg <= 10 && seg > 0 && mira && !repro && ultimaVista?.yo >= 0 && !ultimaVista.confirmado && ['turno', 'relevo'].includes(ultimaVista.fase)) cerrarIns()
        // Si se acaba el tiempo para decidir, el turno se resume para poder dar la orden.
        if (repro && ultimaVista.yo >= 0 && !ultimaVista.confirmado && ['seleccion', 'turno', 'relevo'].includes(ultimaVista.fase) && seg <= Math.min(15, total / 3)) saltar()
      }
    }, 500)
  }
  // ---------- El juego a pantalla completa ----------
  // En el móvil (y en pantallas bajas) el combate tapa la página entera, como un juego: no hay nada que desplazar.
  // En el ordenador ocupa justo el alto visible debajo del menú.
  // El iPhone no deja a una web ponerse a pantalla completa, pero esconde su barra al deslizar: tumbado, la página se puede deslizar debajo del juego.
  const esIphone = /iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone
  const inmersivo = matchMedia('(max-width: 979px), (max-height: 520px)')
  const horizontal = matchMedia('(orientation: landscape) and (max-height: 560px)')
  const nombreBarra = () => ({
    en: 'Battle toolbar', de: 'Kampfleiste', fr: 'Barre de combat', it: 'Barra di lotta',
    pt: 'Barra de batalha', ja: 'バトル操作バー', ko: '배틀 도구 모음', zh: '對戰工具列',
  })[document.documentElement.lang.split('-')[0]] || 'Barra de combate'
  let autoCompleta = false, pendienteGiro = false
  function ampliar() {
    pendienteGiro = false
    const h = document.documentElement
    if (!horizontal.matches || !matchMedia('(pointer: coarse)').matches || !document.fullscreenEnabled || document.fullscreenElement || !h.requestFullscreen) return
    h.requestFullscreen({ navigationUI: 'hide' }).then(() => {
      autoCompleta = true
      ajustarPantalla()
    }).catch(() => {}) // Safari y navegadores integrados pueden rechazarlo.
  }
  function restaurar() {
    document.documentElement.classList.remove('ar-plegada')
    $('.ar-plegar')?.setAttribute('aria-expanded', 'true')
    pendienteGiro = false
    if (autoCompleta && document.fullscreenElement === document.documentElement) document.exitFullscreen().catch(() => {})
    autoCompleta = false
  }
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) autoCompleta = false
  })
  horizontal.addEventListener?.('change', () => {
    pendienteGiro = horizontal.matches && !!$('.ar-escena')
    if (!horizontal.matches) restaurar()
    redimensionar()
  })
  raiz?.addEventListener('click', (ev) => {
    if (pendienteGiro && ev.isTrusted && ev.target.closest('.ar-mando')) ampliar()
  }, true)
  let vistaClave = null
  function ajustarPantalla() {
    const juego = $('.ar-juego')
    // Con un combate en marcha, index.html deja la pantalla del móvil tumbado a su tamaño real
    document.documentElement.classList.toggle('ar-jugando', !!juego)
    const lleno = !!juego && (inmersivo.matches || horizontal.matches)
    if (!juego) restaurar()
    else if (juego.classList.contains('ar-en-seleccion')) document.documentElement.classList.remove('ar-plegada')
    const html = document.documentElement
    // El viewport visual cambia también al plegar las barras, sin un giro.
    if (lleno && horizontal.matches) {
      const alto = Math.min(innerHeight, window.visualViewport?.height || innerHeight)
      html.style.setProperty('--ar-visible', Math.floor(alto) + 'px')
    } else html.style.removeProperty('--ar-visible')
    document.documentElement.classList.toggle('ar-inmersivo', lleno)
    const h = document.documentElement.classList,
      antes = h.contains('ar-sin-barra'),
      desliza = lleno && horizontal.matches && !document.fullscreenElement && !navigator.standalone && (esIphone || matchMedia('(pointer: coarse)').matches),
      nuevo = desliza && !h.contains('ar-desliza')
    h.toggle('ar-desliza', desliza)
    // Con la barra escondida, los botones de arriba bajan un poco: Safari la saca al tocar pegado al borde.
    h.toggle('ar-sin-barra', lleno && esIphone && matchMedia('(orientation: landscape)').matches && innerHeight > Math.min(screen.width, screen.height) * 0.88)
    // Al empezar, y cada vez que la barra vuelve, se empieza desde arriba: siempre queda recorrido para esconderla.
    if (nuevo || (desliza && antes && !h.contains('ar-sin-barra'))) scrollTo({ top: 0, behavior: 'instant' })
    const p = $('.ar-pantalla')
    if (!p) return (vistaClave = null)
    if (!lleno) {
      const nav = document.getElementById('nav'),
        st = nav && getComputedStyle(nav)
      const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1
      // En el ordenador el menú es una columna a la izquierda: no quita alto
      const arriba = st && ['fixed', 'sticky'].includes(st.position) && st.display !== 'none' && nav.offsetWidth > nav.offsetHeight ? (parseFloat(st.top) || 0) + nav.offsetHeight + 10 : 10
      // El campo guarda su proporción. Al elegir equipo no hay campo: se usa el alto libre, y como poco el que piden las seis tarjetas.
      const libre = Math.floor(innerHeight / z - arriba - 14)
      p.style.setProperty('--ar-alto', ($('.ar-en-seleccion') ? Math.max(660 + ($('.ar-tutor', p)?.offsetHeight || 0), Math.min(820, libre)) : Math.max(520, Math.min(p.offsetWidth * 0.56, libre))) + 'px')
      // La primera vez que se ve un combate, se coloca entero en pantalla. Después ya no se mueve.
      if (vistaClave !== p.dataset.clave) requestAnimationFrame(() => scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + scrollY - arriba * z), behavior: 'instant' }))
    }
    vistaClave = p.dataset.clave
    CampoArena.recolocar($('.ar-escena', p))
    marcarCampo()
    ajustarNombres()
  }
  // El nombre de cada placa (al megaevolucionar crece): si no cabe entero, se encoge la letra de una vez.
  // Se mide con decimales: por medio píxel ya salen los puntos suspensivos.
  function ajustarPlacas(z = document) {
    const L = $$('.ar-placa-cab b', z)
    for (const b of L) if (b.style.fontSize) b.style.fontSize = ''
    const anchos = L.map((b) => {
      const r = document.createRange()
      r.selectNodeContents(b)
      const largo = r.getBoundingClientRect().width,
        sitio = b.getBoundingClientRect().width - 3
      return [b, largo > sitio + 0.4 ? largo / Math.max(1, sitio) : 1, parseFloat(getComputedStyle(b).fontSize)]
    })
    for (const [b, k, t] of anchos) if (k > 1) b.style.fontSize = Math.max(8, Math.floor((t / k) * 4 - 0.4) / 4) + 'px'
  }
  // Nombres largos de ataques: la letra se reduce lo justo para que se lean enteros.
  function ajustarNombres() {
    // Todos a la vez: primero se escribe y luego se mide. De uno en uno, la página se recolocaba decenas de veces.
    cabe(...$$('.ar-mov > b, .ar-ord b, .ar-e4 b, .ar-vs-f b, .ar-conf-t, .ar-banco b, .ar-obj b, .ar-fin-m dd, .ar-mega b'))
    ajustarPlacas()
    if ($('.ar-vs')) igualarAlturas()
  }
  function cabe(...L) {
    for (const b of L) if (b.style.fontSize) b.style.fontSize = ''
    L = L.map((b) => ({ b, t: parseFloat(getComputedStyle(b).fontSize) }))
    while ((L = L.filter(({ b, t }) => t > 8 && (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 2))).length) for (const x of L) x.b.style.fontSize = (x.t -= 0.5) + 'px'
  }
  let medidor
  function montar() {
    const app = $('.ar-app')
    rivalIdo()
    traducir($('.ar-ido'))
    traducir(app) // antes de medir: los nombres y botones se ajustan al texto que de verdad se ve
    if (foco && Date.now() - foco.t < 4000 && (!document.activeElement || document.activeElement === document.body)) {
      const x = foco.sel && $(foco.sel)
      if (x) x.focus({ preventScroll: true })
      foco = null
    }
    apartarReglas(!!$('.ar-escena'))
    if (!$('.ar-vs') && mideMinis) {
      mideMinis.disconnect()
      mideMinis = null
    }
    if (!app) {
      restaurar()
      document.documentElement.style.removeProperty('--ar-visible')
      medidor?.disconnect()
      document.documentElement.classList.remove('ar-inmersivo', 'ar-desliza', 'ar-sin-barra', 'ar-jugando')
      vistaClave = null
      return prepararEscena()
    }
    if (app.dataset.pagina === 'jugar') sincronizarJugar()
    if ($('.ar-e4')) pintarSeleccion()
    if ($('.ar-juego')) es3() ? precargar3(vistaActual()) : AnimArena.cargar().then(precargarMovs)
    prepararEscena()
    ajustarPantalla()
    // El campo cambia de tamaño al girar el móvil o mover la ventana: los Pokémon se recolocan solos.
    medidor?.disconnect()
    const esc = $('.ar-escena')
    if (esc) {
      medidor = new ResizeObserver(() => {
        CampoArena.recolocar(esc)
        marcarCampo()
      })
      medidor.observe(esc)
    }
    bajarCronica()
    if (abierto) abrirCajon(abierto.id)
  }
  function precargarMovs() {
    const c = vistaActual()
    if (!c?.lados || !ultimo.cat) return
    AnimArena.precargar(c.lados.flatMap((l) => l.campo.flatMap((n) => (n === null ? [] : l.equipo[n].movs || []))).map((m) => ultimo.cat.movimientos[m]?.id).filter(Boolean))
  }
  let tareaPantalla
  function redimensionar() {
    if (!raiz || !$('.ar-juego') || tareaPantalla) return
    tareaPantalla = requestAnimationFrame(() => {
      tareaPantalla = 0
      ajustarPantalla()
      const esc = $('.ar-escena')
      if (esc) ajustarChips(esc)
    })
  }
  addEventListener('resize', redimensionar)
  window.visualViewport?.addEventListener('resize', redimensionar)
  document.addEventListener('fullscreenchange', redimensionar)
  // La letra llega un momento después: los nombres se vuelven a ajustar con sus medidas de verdad.
  document.fonts?.addEventListener?.('loadingdone', () => raiz && $('.ar-app') && ajustarNombres())

  // Unas pocas reglas de otras pestañas (cerradas durante el combate) hacen que el navegador revise la página entera cada vez que aparece un texto en el campo.
  // Son las que llevan :has() con un atributo. Se apartan mientras hay un combate a la vista y vuelven a su sitio al salir.
  const apartadas = []
  function apartarReglas(si) {
    if (si === !!apartadas.length) return
    if (!si) {
      while (apartadas.length) {
        const [g, i, css] = apartadas.pop()
        try { g.insertRule(css, i) } catch {}
      }
      return
    }
    const mira = (g) => {
      for (let i = g.cssRules.length; i--; ) {
        const x = g.cssRules[i]
        if (x.selectorText === undefined) x.cssRules && mira(x)
        else if (/:has\([^)]*(\[|:not\()/.test(x.selectorText) && !/#arena|\.ar-|^(html|body|:root|header|main)\b/.test(x.selectorText)) {
          apartadas.push([g, i, x.cssText])
          g.deleteRule(i)
        }
      }
    }
    for (const h of document.styleSheets) if (!/\/combate/.test(h.href || '')) try { mira(h) } catch {}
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
    // Plegaria Vital: vuelve a contar entre los que siguen en pie.
    if (p.k === 'cura' && s.vidas[p.i] === 0) s.vidas[p.i] = p.vida
    const x = s && p.p != null && s.puestos[p.k === 'permuta' ? 1 - p.p : p.p]
    if (!x) return
    if (p.x) Object.assign(x, p.x)
    for (const k of ['vida', 'ps', 'mod', 'vol', 'tipos']) if (p[k] !== undefined) x[k] = p[k]
    // Un Pokémon que entra deja de estar «sin ver».
    if (x.vida > 0) s.vidas[x.i] = x.vida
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
  const sinMovimiento = () => pref.anim === 'no'
  // ¿Se está viendo todavía un turno, o cargando el campo?
  const viendo = () => !!repro || !!carga3 || document.hidden
  // Tras un corte: lo que venga ahora se enseña tal cual está, sin animar lo que ya pasó.
  function alDia() {
    detener()
    memoria = { clave: null, version: -1, vista: null }
  }
  // Ataques que son un rayo o un chorro continuo.
  const CHORROS = new Set('flamethrower hydropump icebeam hyperbeam solarbeam flashcannon dragonpulse watergun bubblebeam psybeam aurorabeam signalbeam chargebeam steelbeam meteorbeam overheat moongeistbeam eternabeam sparklingaria scald steameruption dragonbreath frostbreath lusterpurge armorcannon prismaticlaser'.split(' '))
  const T_LEER = 840 // tiempo mínimo de lectura de una frase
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
    for (const q of ['.ar-capa-fx', '.ar-capa-ps', '.ar-destellos', '.ar-suelo-fx']) $(q, esc).replaceChildren()
    for (const el of $$('.ar-llega', esc)) el.classList.remove('ar-llega')
    $('.ar-texto', esc).classList.remove('ver')
    for (const el of $$('.ar-actua', esc)) el.classList.remove('ar-actua')
    if (en3(esc)) D3.asienta()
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
    D3?.salta()
    guiadas(escViva).forEach((a) => a.finish())
  }
  // Coloca la escena viva en la página recién pintada y arranca lo que esté pendiente.
  function prepararEscena() {
    const nueva = $('.ar-escena')
    if (!nueva) {
      if ($('.ar-juego')) ponerMusica('elige')
      else silencio()
      quitarCarga3(true)
      escViva = null
      return detener()
    }
    const clave = nueva.closest('.ar-pantalla').dataset.clave
    const c = repro ? repro.c : ultimaVista
    if (escViva && escViva.dataset.clave === clave) nueva.replaceWith(escViva)
    else escViva = nueva
    escViva.dataset.clave = clave
    escena3(escViva)
    ponerMusica(escViva)
    if (!repro) return sincronizar(escViva, estadoFinal(c), c)
    if (!repro.V) correr(repro)
  }
  async function correr(r) {
    for (;;) {
      precargar(r.c)
      r.V = escenaInicial(r.c)
      r.saltar = false
      sincronizar(escViva, r.V, r.c, true)
      await lista3(r)
      r.anda = true
      try {
        await reproducir(r, escViva)
      } catch (err) {
        // Un fallo al animar nunca deja el turno a medias: se enseña el resultado.
        console.error(err)
      }
      r.anda = false
      if (r.cancelado) return
      limpiar(escViva)
      if (!r.cola.length) break
      r.c = r.cola.shift()
      r.dicho = []
      repintar()
    }
    repro = null
    // Toca decidir: si la ventana está sobre los mandos (todo menos el 3D a pantalla completa), se aparta.
    if (ultimaVista?.yo >= 0 && !document.documentElement.classList.contains('ar-grande')) cerrarIns()
    repintar()
  }
  // Las imágenes de quien entra o cambia de forma se piden antes, para que no salga un hueco.
  // Quedan descargadas, decodificadas y medidas: al enseñarlas ya caen en su sitio y no dan un salto.
  const pedidas = new Map() // primera imagen de la lista → promesa
  function preparar(x, espalda) {
    if (espalda && es3()) return Promise.resolve() // de espaldas solo se ve en 2D
    const lista = fotos(x, espalda),
      clave = lista[0]
    if (!clave) return Promise.resolve()
    if (!pedidas.has(clave))
      pedidas.set(
        clave,
        (async () => {
          for (const src of lista) {
            const im = new Image()
            im.src = src
            if (!(await im.decode().then(() => 1, () => 0))) continue
            await CampoArena.medir(src)
            buenas.set(clave, src)
            return
          }
          pedidas.delete(clave) // sin red: se vuelve a intentar la próxima vez
        })(),
      )
    return pedidas.get(clave)
  }
  const fichaPaso = (c, p) => [{ ...p.x, nombre: c.lados[p.l].equipo[p.i].nombre }, p.l === abajoDe(c)]
  function precargar(c) {
    for (const p of c.pasos) if (p.x) preparar(...fichaPaso(c, p))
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
  const frase = (p, c) => (p.t ? NarraArena.conCantidad(explica(nombrar(p.t, c, p.k === 'entra'), c, c.jugadores.map((x) => x.nombre)), p) : '')
  // Cuánto quita o cura cada paso: lo mismo que se mueve la barra. En los tuyos se saben también los PS.
  // Se apunta en el propio paso (va = {pct, ps, sube}) para que el número del campo y la frase digan lo mismo.
  function medirPasos(c) {
    const V = escenaInicial(c)
    for (const p of c.pasos) {
      const x = V.lados[p.l]?.puestos[p.p],
        { vida, ps } = x || {}
      aplicar(V, p)
      if (p.vida === undefined || vida === undefined || p.x) continue
      const d = p.vida - vida,
        z = p.ps !== undefined && ps !== undefined ? p.ps - ps : null
      // Sin cambio y sin frase no ha pasado nada (el Disfraz de Mimikyu). Si no se mueve ni un 1 %, se dice «<1».
      if (z === 0 || (!d && !p.t)) continue
      p.va = { pct: d ? Math.abs(d) : '<1', ps: z === null ? null : Math.abs(z), sube: (z ?? d) > 0 || (!d && z === null && p.k === 'cura') }
    }
  }
  const MOTIVO_PARA = { flinch: 'Retrocede', par: 'Paralizado', slp: 'Dormido', frz: 'Congelado', recharge: 'Recargando', attract: 'Enamorado', habilidad: 'Bloqueado' }
  const ESTADO_L = { veneno: ['Envenenado', 'Veneno'], tóxico: ['Muy envenenado', 'Veneno'], quemadura: ['Quemado', 'Fuego'], parálisis: ['Paralizado', 'Eléctrico'], sueño: ['Dormido', 'Psíquico'], congelación: ['Congelado', 'Hielo'] }

  async function reproducir(r, esc) {
    const { c, V } = r
    r.vivas = new Set()
    const capa = $('.ar-capa-fx', esc)
    const seguir = () => !r.cancelado && esc.isConnected
    let prisa = 1 // los golpes repetidos de un mismo movimiento van más seguidos
    const vel = () => (enRepeticion ? pref.velRep : 1) * RITMOS[pref.anim][1] * (r.cola.length ? 1.8 : 1) * prisa
    // Espera en tramos cortos: se puede saltar, cambia de velocidad al momento y se para si la pestaña no se ve.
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
    const lee = (ms) => ms * RITMOS[pref.anim][2]
    const PAUSA = pref.anim === 'rapida' ? 120 : pref.anim === 'normal' ? 300 : 520 // el silencio entre dos acciones, para que no se peguen
    const leer = (ms) => espera(lee(Math.max(T_LEER, ms, Math.min(1850, String(dicho).length * 21))))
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
    const cuerpo = (el) => el && $('.ar-cuerpo', el)
    // Centro del cuerpo en reposo (sin contar el movimiento que lleve en ese momento).
    const centro = (el) => {
      if (en3(esc)) D3.coloca(el)
      const c = el._caja || { cx: 0, cy: 0, w: 80, h: 80 }
      return { x: c.cx, y: c.cy, w: Math.max(c.w, c.h) }
    }
    const nodo = (clase, estilo, ms, html = '') => {
      const d = document.createElement('div')
      d.className = clase
      d.style.cssText = estilo
      d.innerHTML = html
      capa.append(d)
      if (ms) {
        const dura = ms / vel()
        if (d.classList.contains('ar-flota-t')) d.style.animationDuration = dura + 'ms'
        setTimeout(() => d.remove(), dura)
      }
      return d
    }
    const efecto = (fx, el, { n = 10, color, tam = 1, ms = 850, v } = {}) => {
      if (!el || quieto()) return
      if (en3(esc)) return D3.efectos(vel).senal(el, fx, color, v) // en 3D, dentro de la escena: nada dibujado por encima
      const { x, y, w } = centro(el)
      nodo('ar-fx ar-fx-' + fx, `left:${x}px;top:${y}px;--tam:${Math.max(56, w * tam)}px;--c:${color || '#fff'}`, ms, Array.from({ length: n }, (_, i) => `<i style="--i:${i};--n:${n}"></i>`).join(''))
    }
    // Coloca un texto flotante dentro del campo y, si pisa a otro, lo sube (o lo baja si ya no hay sitio).
    const situar = (d, x, y) => {
      const an = d.offsetWidth / 2 + 6,
        al = d.offsetHeight
      const cx = Math.max(an, Math.min(esc.clientWidth - an, x))
      // Las coordenadas de la escena son locales, incluso con zoom o pantalla partida.
      const marco = esc.getBoundingClientRect()
      const escala = marco.height / esc.clientHeight || 1
      const ocupados = $$('.ar-flota-t', capa).map((o) => o._r).filter(Boolean)
      for (const pieza of $$('.ar-placa, .ar-cond, .ar-fuerzas', esc)) {
        const a = pieza.getBoundingClientRect()
        if (a.width && a.height) ocupados.push({
          x0: (a.left - marco.left) / escala, x1: (a.right - marco.left) / escala,
          y0: (a.top - marco.top) / escala, y1: (a.bottom - marco.top) / escala,
        })
      }
      const zona = ocupados.filter((o) => cx - an < o.x1 && cx + an > o.x0)
      const borde = (t) => Math.max(5, Math.min(esc.clientHeight - al - 5, t))
      const candidatos = [y, ...zona.flatMap((o) => [o.y0 - al - 5, o.y1 + 5])].map(borde)
      const coste = (t) => Math.abs(t - y) + 100 * zona.reduce((n, o) => n + Math.max(0, Math.min(t + al, o.y1) - Math.max(t, o.y0)), 0)
      const t = candidatos.reduce((a, b) => coste(b) < coste(a) ? b : a)
      d._r = { x0: cx - an, x1: cx + an, y0: t, y1: t + al }
      d.style.left = cx + 'px'
      d.style.top = t + 'px'
    }
    const letrero = (txt, el, clase = '') => {
      if (!el || r.saltar) return
      const { x, y, w } = centro(el)
      const d = nodo('ar-flota-t ' + clase, '', 1150)
      d.textContent = txt
      situar(d, x, y - (el._caja?.h || w) * 0.42)
    }
    // Subida o bajada de una estadística: flechas (una por nivel, hasta tres), su nombre y cuánto.
    const nivel = (p, el) => {
      if (!el || r.saltar) return
      const { x, y, w } = centro(el),
        n = Math.min(3, Math.abs(p.v)),
        d = nodo('ar-flota-t ar-nivel ' + (p.v > 0 ? 'sube' : 'baja'), '', 1700, `<span class="ar-nivel-f">${Array.from({ length: n }, (_, i) => `<i style="--i:${p.v > 0 ? n - 1 - i : i}"></i>`).join('')}</span><b>${e(T([mayus(p.que)]))}</b><em>${p.v > 0 ? '+' : '−'}${Math.abs(p.v)}</em>`)
      situar(d, x, y - (el._caja?.h || w) * 0.62)
    }
    // El número de lo que se acaba de recuperar, sobre el cuerpo.
    const cifra = (p, el) => {
      // Al pegar no sale ningún número encima: se ve en la barra y se lee en el texto. Al recuperar PS, sí.
      if (!p.va?.sube || !el || r.saltar) return
      const { pct, ps, sube } = p.va,
        lugar = p.l + '.' + p.p,
        signo = sube ? '+' : '−'
      for (const o of $$(`.ar-cifra[data-lugar="${lugar}"]`, capa)) o.remove()
      const d = nodo('ar-flota-t ar-cifra ' + (sube ? 'mas' : 'menos'), '', 1150, `<b>${signo}${e(pct)} %</b>${ps === null ? '' : `<small>${signo}${e(T`${ps} PS`)}</small>`}`)
      d.dataset.lugar = lugar
      const { x, y } = centro(el)
      situar(d, x, y - (el._caja?.h || 50) * 0.55 - d.offsetHeight / 2)
    }
    let dicho = ''
    const decir = (t) => {
      if (!t?.length || String(t) === String(dicho)) return
      dicho = t
      const texto = $('.ar-texto', esc)
      texto.textContent = narra(t, c)
      texto.classList.add('ver')
      narrar(t)
    }
    const activar = (l, k) => {
      for (const el of $$('.ar-actua', esc)) el.classList.remove('ar-actua')
      if (l === undefined) return
      sitio(l, k)?.classList.add('ar-actua')
      hud(l, k)?.classList.add('ar-actua')
    }
    const golpear = (el, fuerte) =>
      mueve(el, [
        { transform: 'translateX(0)', filter: 'brightness(1)' },
        { transform: `translateX(${fuerte ? -9 : -5}px)`, filter: 'brightness(2)', offset: 0.2 },
        { transform: `translateX(${fuerte ? 8 : 4}px)`, filter: 'brightness(1)', offset: 0.45 },
        { transform: 'translateX(-3px)', filter: 'brightness(1.5)', offset: 0.7 },
        { transform: 'translateX(0)', filter: 'brightness(1)' },
      ], 380)
    // Se decide en cada efecto: el 3D se puede encender o apagar a mitad de turno.
    const plano = EfectosArena.crear({ esc, capa, suelo: $('.ar-suelo-fx', esc), velo: $('.ar-destellos', esc), vel })
    const X = new Proxy(plano, { get: (o, k) => (en3(esc) ? D3.efectos(vel)[k] || (() => {}) : o[k]) })
    // Con el 3D, el paso siguiente espera a que acabe la animación, pero nunca más de unos segundos.
    const hecho = () => (en3(esc) && !quieto() ? Promise.race([D3.efectos(vel).hecho(), espera(7500)]) : null)
    // Espera a que la imagen que va a salir esté descargada y medida. Con mala conexión no se queda parado.
    const lista = (p) => (p.x && !r.saltar ? Promise.race([preparar(...fichaPaso(c, p)), espera(1200)]) : null)
    // ---- Animaciones de Showdown sobre este campo ----
    let sobra = 0 // lo que queda de la animación después del golpe
    const geometria = () => {
      const P = esc._P,
        m = (a, b) => ({ x: (P[a].x + P[b].x) / 2, y: (P[a].y + P[b].y) / 2 })
      const c = m('p0', 'p1'),
        l = m('r0', 'r1')
      return { cerca: { x: c.x, y: c.y - P.p0.talla * 0.5 }, lejos: { x: l.x, y: l.y - P.r0.talla * 0.5 }, kc: P.p0.talla / 88, kl: P.r0.talla / 88 }
    }
    // Monta una animación y devuelve cuándo llega el golpe (ms). Se limpia sola al terminar.
    function animacion(nombre, de, a = [], op) {
      if (en3(esc) || quieto() || !AnimArena.listo() || !de?._caja || !esc._P) return null
      const A = AnimArena.crear({ capa: $('.ar-capa-ps', esc), destellos: $('.ar-destellos', esc), suelo: $('.ar-estadio', esc), geo: geometria(), vel })
      const act = (el) => A.actor(el, el.dataset.pos[0] === 'r')
      const D = a.filter((x) => x?._caja).map(act)
      try {
        if (!A.lanzar(nombre, act(de), D, op)) return null
        const t = A.empezar()
        r.vivas.add(A)
        setTimeout(() => {
          A.limpiar()
          r.vivas.delete(A)
        }, t.dura / vel() + 260) // el margen cubre las pausas de los golpes
        return { dura: t.dura, golpe: D.length ? Math.min(...D.map(t.golpe)) : t.dura, movido: t.movido(act(de)), viaja: (el) => t.viaja(act(de), act(el)) }
      } catch (err) {
        // Un dibujo que falla nunca para el combate.
        console.error('Animación', nombre, err)
        A.limpiar()
        return null
      }
    }
    const idMov = (m) => ultimo?.cat?.movimientos?.[m]?.id
    // Del atacante a sus objetivos. Se resuelve en el momento del impacto.
    async function atacar(desde, blancos, { mov, tipo, clase }, corto = false) {
      const a = sitio(...desde)
      sobra = 0
      if (!a || quieto()) return espera(quieto() ? 0 : 200)
      const destinos = blancos.map(([l, k]) => sitio(l, k)).filter((el) => el && el !== a)
      if (en3(esc)) {
        sobra = (await Promise.race([D3.ataca(a, destinos, { tipo, clase, id: idMov(mov) }, corto), espera(6500)])) || 0
        return
      }
      if ([a, ...destinos].some((el) => !el._caja)) return espera(corto ? 160 : 380) // la escena ha cambiado a mitad de turno: no hay dónde dibujar
      const nombre = AnimArena.listo() && AnimArena.elegir(idMov(mov), tipo, clase)
      const t = nombre && animacion(nombre, a, destinos)
      const ofensivo = clase !== 'estado'
      if (!t) {
        // Sin las animaciones de Showdown (no han cargado) quedan las propias.
        const ms = corto ? 160 : 380
        for (const b of destinos) if (ofensivo) clase === 'físico' ? X.rafaga(a, b, ms) : X.estela(a, b, tipo, 0, ms)
        if (destinos[0] && ofensivo) X.acompana(a, destinos[0], clase, ms)
        else efecto('aura', a, { n: 3, color: tipoDe(tipo).c, tam: 1.15 })
        return espera(ms)
      }
      const llega = corto ? Math.min(t.golpe, 260) : t.golpe
      if (destinos.length && ofensivo) {
        if (!t.movido) X.acompana(a, destinos[0], clase, llega)
        else if (clase === 'físico') X.rafaga(a, destinos[0], llega)
        for (const b of destinos) {
          const v = t.viaja(b)
          if (CHORROS.has(idMov(mov))) X.chorro(a, b, tipo, Math.min(v?.[0] ?? 0, llega * 0.4), llega)
          if (v) X.estela(a, b, tipo, Math.min(v[0], llega * 0.6), llega)
        }
      }
      sobra = Math.max(0, t.dura - llega)
      await espera(llega)
      if (!destinos.length) sobra = 0
    }
    const acabar = async () => {
      const s = sobra
      sobra = 0
      if (s > 0) await espera(s)
    }
    // Lo que recibe cada objetivo. Los de un mismo ataque a varios van a la vez, como en el juego.
    function impacto(p) {
      const el = sitio(p.l, p.p),
        t = tipoDe(p.tipo)
      if (p.k === 'daño') {
        const quita = (V.lados[p.l].puestos[p.p]?.vida ?? 100) - (p.vida ?? 0)
        paso(p)
        let f = 0
        if (el && !quieto()) {
          f = X.golpe(el, { tipo: p.tipo, quita, crit: p.crit, ef: p.ef })
          mueve(hud(p.l, p.p), [{ transform: 'none' }, { transform: `translate(${3 + 5 * f}px,${2 * f}px)` }, { transform: `translate(${-2 - 3 * f}px,0)` }, { transform: 'none' }], 260)
        }
        if (p.vida === 0) sobra = Math.min(sobra, 250)
        cifra(p, el)
        if (p.crit) letrero('¡Golpe crítico!', el, 'crit')
        if (p.ef) letrero(p.ef === 'muy eficaz' ? '¡Muy eficaz!' : 'Poco eficaz', el, p.ef === 'muy eficaz' ? 'eficaz' : 'poco')
        if (p.l === abajoDe(c) && c.yo >= 0 && !enRepeticion && (quita >= 40 || p.vida === 0)) vibrar(p.vida === 0 ? 70 : 35)
        sonar('golpe', { tipo: p.tipo, crit: p.crit, ef: p.ef, fuerza: Math.min(1, quita / 60) })
        // Como en los juegos: si uno de los tuyos se queda en rojo, avisa.
        if (p.vida > 0 && p.vida <= 20 && p.l === abajoDe(c) && c.yo >= 0) setTimeout(() => !r.saltar && sonar('alarma'), 900 / vel())
        return f
      } else if (p.k === 'sustituto') {
        paso(p)
        efecto('golpe', el, { n: 1, color: t.c, ms: 420 })
        golpear($('.ar-muneco', el), false)
        letrero(p.roto ? 'Sustituto roto' : 'Sustituto', el, 'poco')
      } else if (p.k === 'protege') {
        paso(p)
        if (en3(esc)) !quieto() && X.escudo(el, true)
        else efecto('escudo', el, { n: 1, tam: 1.3, ms: 800 })
        letrero('Protegido', el, 'poco')
        sonar('escudoGolpe')
      } else if (p.k === 'inmune') {
        paso(p)
        if (el && !quieto()) X.inmune(el)
        letrero('No le afecta', el, 'inmune')
      } else if (p.k === 'fallo') {
        paso(p)
        if (el && !quieto()) X.esquiva(el)
        letrero('Falla', el, 'falla')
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
      if (p.k === 'turno') continue // ya es el título de la crónica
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
        decir(grupo.map((q) => frase(q, c)).filter(Boolean))
        const fuerza = Math.max(0, ...grupo.map((q) => impacto(q) || 0))
        // Pausa mínima: el golpe se queda clavado un instante.
        if (fuerza && !quieto()) X.parar(fuerza, grupo.some((q) => q.crit))
        const sigue = esImpacto(pasos[n + 1])
        const pausa = sigue && !quieto() ? 340 : lee(Math.max(T_LEER, grupo.some((q) => q.crit || q.ef) ? 860 : 700))
        // La barra acaba de bajar antes de seguir.
        await espera(Math.max(pausa, sigue ? 0 : sobra, sigue ? 0 : barraMs(Math.max(0, ...grupo.map((q) => q.va?.pct || 0))) * vel() + 260))
        // Cada uno vuelve a su sitio antes de que empiece el siguiente.
        if (!sigue && en3(esc)) await hecho(), D3.sinCine()
        sobra = 0
        continue
      }
      if (p.k !== 'entra' || pasos[n + 1]?.k !== 'entra' || pasos[n + 1].l !== p.l || pasos[n + 1].p === p.p) decir(frase(p, c))
      switch (p.k) {
        case 'usa': {
          if (p.quieto && !p.t) break
          uso = p
          yendo = new Set()
          if (n > 1 && p.t && !p.quieto) await espera(PAUSA) // un respiro entre una acción y la siguiente
          activar(p.l, p.p)
          if (en3(esc) && p.t && !p.quieto && el && !quieto()) X.anuncia(el, T`${nomC(c.lados[p.l].equipo[p.i].nombre)} usa`, T`¡${nom('M', p.mov)}!`, tipoDe(p.tipo).c)
          if (p.t && !p.quieto && el && !quieto()) X.prepara(el, p.tipo, p.clase, 430)
          if (p.t && !p.quieto) sonar('carga', p.tipo)
          await (p.t ? espera(lee(sinMovimiento() ? T_LEER : 430)) : 0)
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
          if (!golpeados.length) await acabar()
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
            for (const s of salen)
              if (s && !quieto()) {
                efecto('vuelve', s, { n: 1, ms: 460 })
                X.sale(s, 300)
              }
            await Promise.all([espera(300), hecho()])
          }
          await Promise.all(entran.map(lista))
          if (!seguir()) return
          for (const q of entran) aplicar(V, q)
          poner()
          for (const q of entran) {
            const z = sitio(q.l, q.p)
            if (z && !quieto()) X.entra(z)
          }
          if (!en3(esc)) for (const q of entran) sonar('sale'), gritar(V.lados[q.l].puestos[q.p]?.especieId)
          await Promise.all([leer(720), hecho()])
          break
        }
        case 'revela':
        case 'forma': {
          if (p.mega) {
            // Carga, estallido, silueta y aparición. La imagen nueva se descarga y se mide mientras carga.
            const tipo = p.x?.tipos?.[0],
              flotaba = el?._caja?.flota
            activar(p.l, p.p)
            if (el && !quieto()) X.megaCarga(el, tipo, 1700)
            await Promise.all([espera(en3(esc) ? 1700 : 850), lista(p)])
            if (!seguir()) return
            parar(cuerpo(el))
            paso(p)
            const z = sitio(p.l, p.p)
            if (z && !quieto()) X.megaAparece(z, tipo, !flotaba)
            // El letrero va en el fondo, por encima de todos: no tapa a nadie.
            const alto = z?._caja ? Math.max(8, Math.min(z._caja.cy - z._caja.h / 2 - 92, esc.clientHeight * 0.24)) : esc.clientHeight * 0.24
            if (!r.saltar) nodo('ar-letrero-mega', `--t:${tipoDe(p.x?.tipos).c};top:${alto}px`, 2300, `<small>Megaevolución</small><b>${e(p.x?.especie || 'Mega')}</b>`)
            if (!en3(esc)) sonar('mega'), gritar(p.x?.especieId)
            await Promise.all([espera(lee(1100)), hecho()])
            break
          }
          // En 3D, la ilusión se rompe y Ditto se transforma con su propia esfera, como la megaevolución pero de otro color.
          const modo = p.k === 'revela' ? 'ilusion' : p.transforma ? 'copia' : ''
          if (modo && en3(esc) && el && !quieto()) {
            activar(p.l, p.p)
            const ms = modo === 'ilusion' ? 1500 : 1250
            X.cambia(el, modo, ms)
            await Promise.all([espera(ms), lista(p)])
            if (!seguir()) return
            paso(p)
            letrero(modo === 'copia' ? 'Transformación' : '¡La ilusión se rompe!', sitio(p.l, p.p), 'habilidad')
            await Promise.all([leer(700), hecho()])
            await espera(PAUSA)
            break
          }
          efecto('forma', el, { n: 8, ms: 900 })
          mueve(cuerpo(el), [{ filter: 'var(--tinte) brightness(1)', transform: 'scale(1)' }, { filter: 'var(--tinte) brightness(0) invert(1)', transform: 'scale(1.06)' }], 260, { fill: 'forwards' })
          await Promise.all([espera(260), lista(p)])
          if (!seguir()) return
          const flotaba = el?._caja?.flota
          parar(cuerpo(el))
          paso(p)
          const nuevo = sitio(p.l, p.p)
          mueve(cuerpo(nuevo), [{ filter: 'var(--tinte) brightness(0) invert(1)', transform: 'scale(1.06)' }, { filter: 'var(--tinte) brightness(1)', transform: 'scale(1)' }], 420)
          if (nuevo?._caja?.flota && !flotaba && !quieto()) X.eleva(nuevo, 650)
          letrero(p.transforma ? 'Transformación' : p.k === 'revela' ? 'Se descubre' : 'Cambia de forma', sitio(p.l, p.p), 'habilidad')
          sonar('forma')
          await Promise.all([leer(700), hecho()])
          break
        }
        case 'permuta': {
          const a = sitio(p.l, 0),
            b = sitio(p.l, 1)
          if (a && b) {
            const d = b._caja.x - a._caja.x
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
          const est = { quemadura: 'brn', veneno: 'psn', tóxico: 'tox', confusión: 'confusedselfhit', maldición: 'cursed' }
          const cual = Object.keys(est).find((k) => p.t?.includes(k) || p.t?.includes(k.replace('tóxico', 'veneno')))
          if (!animacion(est[cual] === 'tox' ? 'psn' : est[cual], el, [], { tabla: 'BattleStatusAnims' })) efecto('golpe', el, { n: 1, color: t.c, ms: 420 })
          if (el && !quieto()) X.golpe(el, { tipo: p.tipo, quita: 8 })
          cifra(p, el)
          await leer(720)
          break
        }
        case 'cura':
          paso(p)
          if (!el) {
            await leer(700)
            break
          }
          if (p.reparte) efecto('aura', el, { n: 2, color: '#ff9ad5' })
          else efecto('cura', el, { n: 10 })
          cifra(p, el)
          if (p.t && !p.reparte && !p.va) letrero('Recupera PS', el, 'cura')
          sonar('cura')
          await (p.t ? leer(700) : espera(350))
          break
        case 'cae':
          if (!en3(esc)) sonar('cae'), gritar(V.lados[p.l].puestos[p.p]?.especieId, { grave: 0.72, vol: 0.24 })
          if (el && !quieto()) X.cae(el, 620)
          mueve(hud(p.l, p.p), [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], 620, { fill: 'forwards' })
          await Promise.all([leer(620), hecho()])
          paso(p)
          ponerMusica(esc, V)
          await espera(PAUSA)
          break
        case 'mod': {
          paso(p)
          if (p.v) {
            efecto(p.v > 0 ? 'sube' : 'baja', el, { n: 8, ms: 800, v: p.v })
            sonar(p.v > 0 ? 'sube' : 'baja')
            nivel(p, el)
          }
          await (p.t ? leer(600) : 0)
          break
        }
        case 'sufre': {
          paso(p)
          const [nombre, t] = ESTADO_L[p.estado] || [p.estado, 'Normal']
          const an = { veneno: 'psn', tóxico: 'psn', quemadura: 'brn', parálisis: 'par', sueño: 'slp', congelación: 'frz' }[p.estado]
          if (!animacion(an, el, [], { tabla: 'BattleStatusAnims' })) efecto('golpe', el, { n: 1, color: tipoDe(t).c, ms: 420, v: t })
          letrero(nombre, el, 'estado')
          await leer(720)
          break
        }
        case 'para':
          activar(p.l, p.p)
          uso = null
          paso(p)
          animacion({ par: 'par', slp: 'slp', frz: 'frz', flinch: 'flinch', attract: 'attracted' }[p.motivo], el, [], { tabla: 'BattleStatusAnims' })
          mueve(cuerpo(el), [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], 320)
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
          // En 3D la cúpula ya ha salido con el propio movimiento: solo falta la del compañero si protege a los dos.
          if (en3(esc)) p.equipo && !quieto() && [0, 1].filter((k) => k !== uso?.p && sitio(p.l, k)).forEach((k) => X.escudo(sitio(p.l, k)))
          else if (p.equipo) for (const k of [0, 1]) efecto('escudo', sitio(p.l, k), { n: 1, tam: 1.3, ms: 800 })
          else efecto('escudo', el, { n: 1, tam: 1.3, ms: 800 })
          sonar('escudo')
          await leer(660)
          break
        case 'activa':
          paso(p)
          letrero(nom('A', p.que), el, 'habilidad')
          await (p.t ? leer(680) : 0)
          break
        case 'efecto':
        case 'prepara':
          paso(p)
          const vol = { confuso: 'confused', maldición: 'cursed', enamorado: 'attracted' }[p.que]
          if (p.empieza && vol) animacion(vol, el, [], { tabla: 'BattleStatusAnims' })
          else if (p.empieza || p.k === 'prepara') efecto('aura', el, { n: 2, color: tipoDe(p.tipo || 'Psíquico').c })
          cifra(p, el) // el Sustituto se paga con PS
          if (p.que && p.empieza) letrero(nom('M', mayus(p.que)), el, 'estado')
          await (p.t ? leer(680) : 0)
          break
        case 'clima':
        case 'terreno':
        case 'espacio':
          if (p[p.k] && ['activa', undefined].includes(pasos[n - 1]?.k)) {
            // Lo pone una habilidad: se ve la animación del clima o del campo.
            const de = pasos[n - 1]?.k === 'activa' ? sitio(pasos[n - 1].l, pasos[n - 1].p) : null
            const id = { sol: 'sunnyday', lluvia: 'raindance', arena: 'sandstorm', nieve: 'snowscape', hierba: 'grassyterrain', eléctrico: 'electricterrain', psíquico: 'psychicterrain', niebla: 'mistyterrain' }[p[p.k].nombre]
            if (de && id) animacion(id, de, [])
          }
          paso(p)
          $(`[data-capa="${p.k}"]`, esc)?.classList.add('ar-llega')
          await leer(p[p.k] ? 1100 : 700)
          break
        case 'lado':
          paso(p)
          if (p.empieza) $(`[data-lfx="${p.l}"]`, esc)?.classList.add('ar-llega')
          await (p.t ? leer(720) : 0)
          break
        case 'final':
          await espera(350)
          paso(p)
          $('.ar-final', esc)?.classList.add('ver')
          if (en3(esc) && p.l != null) D3.fin(p.l === abajoDe(c) ? 'p' : 'r')
          // Entre dos partidas, un momento más para ver quién ha ganado y cómo va la serie.
          if (c.fase === 'entre') await espera(1500)
          tocaFin(enRepeticion || c.fase === 'entre' ? { id: Math.random() } : c, c.yo < 0 || p.l == null || p.l === c.yo)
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
  // Lo que va pasando se escribe al final de la crónica.
  function narrar(t) {
    if (!t?.length || !repro) return
    repro.dicho = [...(repro.dicho || []), t]
    const s = $('.ar-cronica section:last-child')
    if (!s) return
    s.insertAdjacentHTML('beforeend', lineas([t]))
    bajarCronica()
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
  // Se sortea sobre la misma lista visible, sin convertir miles de fichas en cada partida.
  function rivalComunidad({ cat, app, liga }, nivel) {
    const especies = new Map(Object.values(cat.criaturas).map(c => [c.id, c]))
    const candidatas = app.comunidad().filter(e => {
      if (e.m.length !== 6 || !e.m.every(x => especies.has(x.s) && x.m.filter(Boolean).length === 4)) return false
      if (liga !== 'megas' && liga !== 'tipo') return true
      const seis = e.m.map(x => especies.get(x.s))
      if (liga === 'megas') return seis.every(c => c.megas?.length)
      return seis[0].tipos.some(t => seis.every(c => c.tipos.includes(t)))
    })
    const destacados = nivel === 'campeon' ? candidatas.filter(e => e.puesto > 0 && e.puesto <= 8) : []
    for (const lista of [destacados, candidatas]) {
      while (lista.length) {
        const i = Math.floor(Math.random() * lista.length)
        const e = lista[i]
        lista[i] = lista[lista.length - 1]
        lista.pop()
        const { datos } = aCombate(cat, { mons: e.m }, app)
        if (faltas(cat, datos).length) continue
        // Muchas hojas de torneo no publican el reparto de puntos.
        for (const x of datos) if (!x.puntos.some(Boolean)) {
          const base = cat.criaturas[x.nombre].base
          x.puntos = base[5] >= 85 ? [2,0,0,0,0,32] : [32,0,2,0,0,0]
          x.puntos[base[1] >= base[3] ? 1 : 3] = 32
        }
        return datos
      }
    }
  }

  return { vistaInicial: () => { pendienteVistaInicial = true }, viendo, alDia, rivalComunidad, idioma, pintar, ponerLinea, ponerEquipos, codigoSala, modoDe, repasa, suenan: () => SON?.then((s) => s.suenan()), refrescar, avisar, noVale, copiar, medirPasos, elegir, orden, alAgotar, datosEntrar, disponibles, resumir, apunte, narra, carga, rotaPortada, PORTADA, boton, e, aCombate, escenaInicial, aplicar }
})()
