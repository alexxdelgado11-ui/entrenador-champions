const Combates = (() => {
  const raiz = document.getElementById('arena')
  const UI = VistaArena
  const T = (s, ...v) => IdiomaCombates.T(s, ...v)
  const base = window.SERVIDOR_COMBATES.replace(/\/$/, '')
  const local = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/
  // Vuelta del correo de confirmación o de «He olvidado mi contraseña»: la lee index.html nada más abrir la página.
  let recupera = window.VUELTA_COMBATES || null
  const MEMORIA = 'ec-combates-ultimo'
  let apagar
  let alSalir = null // avisa de que queda un combate a medias
  function cerrar() {
    alSalir?.()
    alSalir = null
    apagar?.()
    apagar = null
    raiz.replaceChildren()
  }
  function abrir(app) {
    if (apagar) return
    UI.vistaInicial()
    const s = { app, pagina: 'acceso', seleccion: [], equipos: [] }
    const pendientes = new Map(),
      fin = new AbortController()
    let config,
      ws,
      n = 0,
      desfase = 0,
      sesion,
      intervalo,
      reintento,
      espera = 0,
      conectando = false,
      ocupado = false,
      cambio = false
    const activo = () => !fin.signal.aborted
    // ---------- Sin cuenta ----------
    // Mientras el online público esté guardado no hay cuentas: se juega con un nombre y una clave que inventa este navegador.
    // Con esa clave el servidor reconoce al jugador al recargar o al abrir otra pestaña (combates/salas.mjs).
    const INVITADO = !ModosArena.PUBLICO,
      PROTOCOLO = 1 // el mismo que en salas.mjs
    const lee = (k) => {
      try {
        return JSON.parse(localStorage.getItem(k))
      } catch {
        return null
      }
    }
    const pon = (k, v) => {
      try {
        if (v == null) localStorage.removeItem(k)
        else localStorage.setItem(k, JSON.stringify(v))
      } catch {}
    }
    let yo = INVITADO ? lee('ec-invitado') : null,
      sello = INVITADO ? lee('ec-sello') : null, // copia cifrada de la sala: si el servidor se reinicia, se la devolvemos
      ultimoEstado = null,
      ultimoSello = null,
      nuevo = null, // lo último que ha mandado el servidor mientras se hacía otra cosa
      cortada = 0, // desde cuándo no hay conexión
      intentos = 0,
      intento = 0, // número del intento de conexión en curso: si empieza otro, el anterior se calla
      visto = '', // último turno del que se ha dicho «ya lo he visto»
      lenta = 0,
      pantalla = ''
    if (INVITADO && !yo?.clave) pon('ec-invitado', (yo = { clave: Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, '0')).join('') }))
    const CIERRES = {
      caducada: 'La sala ha caducado: nadie ha entrado en 30 minutos. Crea otra y pásale el enlace a tu amigo.',
      cerrada: 'Tu amigo ha cerrado la sala.',
      terminado: 'Ese combate ya ha terminado.',
      cortado: 'Tu combate se ha cortado porque el servidor se ha reiniciado o ha pasado demasiado tiempo. No cuenta como derrota.',
    }
    // El enlace de prueba (combates-config.js) va dentro del enlace de la sala, para que el amigo también pueda entrar mientras esté cerrado.
    s.enlaceSala = (cod) => location.origin + location.pathname + (window.CLAVE_PRUEBA ? '?prueba=' + window.CLAVE_PRUEBA : '') + '#combates?sala=' + cod
    s.yo = yo
    // Enlace de una repetición: #combates?rep=ID. Se ve sin cuenta.
    // Invitación a una sala: #combates?sala=CÓDIGO. Se guarda aparte para no perderla si hay que iniciar sesión.
    const { PUBLICO } = ModosArena
    const DORMIDAS = new Set(['clasificacion', 'tabla', 'tablaBo', 'linea', 'retar', 'ver', 'otroBo', 'conIA'])
    function lleganSala() {
      const cod = /^#combates\?sala=([\da-z]{4,20})$/i.exec(location.hash)?.[1].toUpperCase()
      if (!cod) return false
      try { sessionStorage.setItem('ec-sala', cod) } catch {}
      s.codigoSala = cod
      s.modo = 'privado'
      history.replaceState(history.state, '', location.pathname + location.search + '#combates')
      return true
    }
    const olvidaSala = () => {
      s.codigoSala = ''
      try { sessionStorage.removeItem('ec-sala') } catch {}
    }
    const enlazada = () => /^#combates\?rep=([\da-f-]{36})$/i.exec(location.hash)?.[1].toLowerCase()
    const $ = (sel) => raiz.querySelector(sel)
    const input = (k) => $('[name="' + k + '"]')
    const valor = (k) => input(k)?.value ?? ''
    // Los avisos flotan sobre la página: ni ocupan sitio ni la mueven.
    const aviso = (msg) => activo() && UI.avisar(msg)
    const contenedor = (h) => {
      if (activo()) raiz.innerHTML = '<h2>Combates</h2><p id="ar-aviso" role="status" aria-live="polite"></p>' + h
    }
    const enJuego = () => !!s.estado?.combate && s.estado.combate.fase !== 'fin'
    // En pleno combate el campo se queda en pantalla y solo se avisa del corte.
    const esperando = (titulo, detalle) => {
      if (!activo()) return
      if (INVITADO ? !$('.ar-app') : s.pagina !== 'combate' || !$('.ar-escena')) {
        // Si ya se ve la carga, solo cambia el texto: la bola no da un salto.
        if ($('.ar-carga')) {
          $('.ar-carga h3').textContent = titulo
          $('.ar-carga p').textContent = detalle
          return
        }
        contenedor(UI.carga(titulo, detalle))
        if(!s.estado && !recupera && !s.publica){
          const retry=document.createElement('button')
          retry.textContent=Orden.t('retry')
          retry.dataset.nt=''
          retry.onclick=()=>{if(activo()&&!s.estado){cerrar();abrir(app)}}
          $('.ar-carga').append(retry)
        }
        return BolaCarga.anima(raiz)
      }
      const mio = '.ar-corte:not(.ar-ido)'
      if (!$(mio)) raiz.insertAdjacentHTML('beforeend', '<p class="ar-corte" role="status"></p>')
      $(mio).textContent = !INVITADO ? 'Reconectando… El reloj de la partida sigue en marcha.' : navigator.onLine === false ? 'No tienes internet. En cuanto vuelva, sigues donde estabas.' : enJuego() ? 'Reconectando… Tu combate te espera 2 minutos.' : 'Reconectando…'
      IdiomaCombates.pinta($(mio))
    }
    const guardar = () => {
      try {
        if (sesion) sessionStorage.setItem('ec-combates', JSON.stringify(sesion))
        else sessionStorage.removeItem('ec-combates')
      } catch {}
    }
    try {
      sesion = JSON.parse(sessionStorage.getItem('ec-combates'))
    } catch {}
    let ultimoCierre = ''
    function reloj() {
      yaVisto()
      // Último segundo visible, con margen para el viaje al servidor. Una vez por decisión.
      const c = s.estado?.combate
      const resta = c?.limite - Date.now() - desfase
      if (s.pagina === 'combate' && c?.yo >= 0 && !c.confirmado && !ocupado && !conectando && resta > 0 && resta <= 900 &&
          ['seleccion', 'turno', 'relevo'].includes(c.fase) && !UI.viendo() && ultimoCierre !== c.id + ':' + c.version) {
        const orden = UI.alAgotar?.(c)
        if (orden) {
          ultimoCierre = c.id + ':' + c.version
          ejecutar('confirmar', '', orden)
        }
      }
      for (const z of raiz.querySelectorAll('[data-minuto]')) z.hidden = Date.now() + desfase - z.dataset.minuto < 60000
      if ($('#ar-espera')) $('#ar-espera').textContent = Math.floor((Date.now() - espera) / 1000) + ' s'
      for (const z of raiz.querySelectorAll('[data-fin]')) {
        // Mientras se ve el turno anterior el tiempo no corre: no pasa del tope.
        const seg = Math.min(z.dataset.tope ?? Infinity, Math.max(0, Math.ceil((Number(z.dataset.fin) - Date.now() - desfase) / 1000)))
        z.textContent = Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0')
      }
    }
    // El tiempo de decidir no empieza hasta que los dos han visto el turno: aquí se dice cuándo se ha acabado de ver.
    function yaVisto() {
      const c = s.estado?.combate
      if (!INVITADO || !c || s.pagina !== 'combate' || ws?.readyState !== 1 || conectando || !['turno', 'relevo'].includes(c.fase) || c.abre <= Date.now() + desfase || visto === c.id + c.version || UI.viendo()) return
      visto = c.id + c.version
      pedir('listo', { id: c.id, version: c.version }).catch(() => (visto = ''))
    }
    const pulso = setInterval(reloj, 500)
    function pintar(p = s.pagina) {
      const misma = s.pagina === p,
        // La sala y la invitación ocupan la pantalla de jugar, pero para quien mira son otra: también empiezan por arriba.
        cual = p + (p === 'jugar' && INVITADO ? (s.estado?.sala ? '+sala' : s.invitacion ? '+inv' : '') : ''),
        otra = cual !== pantalla
      pantalla = cual
      s.pagina = p
      if (!activo()) return
      // En pleno combate solo se cambia lo que ha cambiado; el campo y sus imágenes siguen siendo los mismos.
      if (!misma || !UI.refrescar(s)) {
        contenedor(UI.pintar(s))
        if (p === 'jugar' || p === 'repeticion' || p === 'combate' && s.estado?.combate?.fase === 'fin') {
          import('./series.mjs?v=1').then(m => {
            if (activo() && s.pagina === p) m.panel(raiz, s, abrirRep, UI)
          })
        }
        if (['acceso', 'olvido', 'claveNueva'].includes(p)) UI.rotaPortada(raiz)
      }
      // Al pasar a otra pantalla se empieza por arriba. En la misma, la página no se mueve nunca.
      if (otra && !$('.ar-juego') && raiz.getBoundingClientRect().top < 0) raiz.scrollIntoView({ block: 'start', behavior: 'instant' })
      $('.ar-corte:not(.ar-ido)')?.remove()
      reloj()
    }
    function desconectar() {
      clearInterval(intervalo)
      clearTimeout(reintento)
      const previo = ws
      ws = null
      previo?.close()
      for (const p of pendientes.values()) p.no(Object.assign(Error('Conexión interrumpida'), { corte: true }))
      pendientes.clear()
    }
    apagar = () => {
      fin.abort()
      desconectar()
      clearInterval(pulso)
      clearInterval(latido)
    }
    function pedir(op, d = {}, ms = INVITADO ? 10000 : 20000) {
      return new Promise((ok, no) => {
        if (ws?.readyState !== 1) return no(Object.assign(Error(INVITADO ? 'Sin conexión. En cuanto vuelva, sigues donde estabas.' : 'Servidor desconectado'), { corte: true }))
        const id = ++n
        const limite = setTimeout(() => {
          pendientes.delete(id)
          no(Object.assign(Error('El servidor tarda en responder. Reintenta.'), { corte: true }))
          // La conexión parece abierta pero no contesta: se empieza otra.
          if (INVITADO && !conectando) caida()
        }, ms)
        pendientes.set(id, {
          ok: (r) => {
            clearTimeout(limite)
            ok(r)
          },
          no: (e) => {
            clearTimeout(limite)
            no(e)
          },
        })
        ws.send(JSON.stringify({ n: id, op, d }))
      })
    }
    // Una petición que se corta a medias se vuelve a mandar al reconectar. El servidor no la cuenta dos veces.
    async function firme(op, d) {
      for (let i = 0; ; i++)
        try {
          return await pedir(op, d)
        } catch (e) {
          if (!INVITADO || !e.corte || i > 5 || !(await vuelve())) throw e
        }
    }
    const vuelve = () =>
      new Promise((ok) => {
        const desde = Date.now(),
          id = setInterval(() => {
            const si = ws?.readyState === 1 && !conectando && !cortada
            if (!si && activo() && Date.now() - desde < 90000) return
            clearInterval(id)
            ok(si)
          }, 150)
      })
    // Se ha ido la conexión: se vuelve a probar enseguida y cada vez más espaciado, sin quitar lo que hay en pantalla.
    function caida() {
      if (!activo()) return
      desconectar()
      cortada ||= Date.now()
      if (!s.estado) {
        if (++intentos > 8) return (intentos = 0), fallo('No se pudo conectar con el servidor. Comprueba tu conexión y reintenta.')
        reintento = setTimeout(despertar, 1500)
        return
      }
      esperando('Reconectando…', '')
      // Si tarda, puede que el servidor se esté reiniciando: así se despierta.
      if (Date.now() - cortada > 8000) fetch(base + '/salud', { mode: 'no-cors', cache: 'no-store', signal: fin.signal }).catch(() => {})
      reintento = setTimeout(conectarInvitado, Math.min(5000, 250 * 2 ** intentos++))
    }
    async function conectarInvitado() {
      if (conectando || !activo()) return
      conectando = true
      const este = ++intento
      clearTimeout(reintento)
      desconectar()
      const socket = (ws = new WebSocket(base.replace(/^http/, 'ws') + '/jugar'))
      try {
        await new Promise((ok, no) => {
          const id = setTimeout(() => no(Object.assign(Error('Conexión lenta'), { corte: true })), 8000)
          socket.onopen = () => (clearTimeout(id), ok())
          socket.onerror = socket.onclose = () => (clearTimeout(id), no(Object.assign(Error('No se pudo conectar'), { corte: true })))
        })
        socket.onmessage = (ev) => {
          if (ws !== socket) return
          const msg = JSON.parse(ev.data)
          desfase = msg.ahora - Date.now()
          // «=» es «lo mismo que te mandé antes»: ahorra datos en el móvil y en el servidor.
          const entera = (x) => {
            if (x === '=') return ultimoEstado
            if (!x || !('combate' in x)) return x
            const red = (x.combate || x.sala)?.red
            if (red?.sello === '=') red.sello = ultimoSello
            ultimoSello = red?.sello
            return (ultimoEstado = x)
          }
          msg.datos = entera(msg.datos)
          if (msg.evento === 'estado') {
            if (ocupado || conectando) nuevo = msg.datos
            else recibir(msg.datos)
            return
          }
          const p = pendientes.get(msg.n)
          if (!p) return
          pendientes.delete(msg.n)
          if (msg.error) return p.no(Object.assign(Error(msg.error), { codigo: msg.codigo }))
          if (msg.datos && 'combate' in msg.datos) nuevo = null // la respuesta va por delante de los avisos anteriores
          p.ok(msg.datos)
        }
        socket.onclose = () => ws === socket && !conectando && caida()
        const [datos, cat] = await Promise.all([
          pedir('sesion', { invitado: yo.clave, nombre: yo.nombre, avatar: yo.avatar, protocolo: PROTOCOLO, sello: sello || undefined }),
          s.cat || fetch('combates/juego.json?v=' + (config?.version || 1), { signal: AbortSignal.any([fin.signal, AbortSignal.timeout(20000)]) }).then((x) => (x.ok ? x.json() : Promise.reject(Object.assign(Error('catálogo'), { corte: true })))),
        ])
        if (!activo() || este !== intento) return
        s.cat = { ...cat, avatares: datos.avatares }
        const primera = !s.estado,
          antes = s.estado?.combate,
          c = datos.combate
        // Lo que ha pasado durante el corte no se vuelve a animar: se enseña cómo está el combate ahora.
        if (c && antes?.id === c.id && (c.version > antes.version + 1 || (c.version > antes.version && Date.now() - cortada > 5000))) UI.alDia()
        cortada = intentos = 0
        conectando = false
        $('.ar-corte:not(.ar-ido)')?.remove()
        if (primera && datos.corte) s.noticia = CIERRES.cortado
        if (!datos.yo) {
          s.estado = datos
          return pintar('alta')
        }
        recibir(datos, primera)
        // Lo que haya llegado mientras se terminaba de entrar (el amigo que entra justo entonces) va detrás.
        if (nuevo) {
          const x = nuevo
          nuevo = null
          recibir(x)
        }
        await mirarSala()
      } catch (e) {
        if (!activo() || este !== intento) return
        conectando = false
        if (e.codigo === 426) return paginaVieja()
        // Un aviso del propio servidor (no un corte) se enseña tal cual.
        if (!e.corte && e.codigo !== 503 && e.name === 'Error') return desconectar(), fallo(e.message)
        caida()
      }
    }
    function paginaVieja() {
      desconectar()
      contenedor(`<div class="box" role="alert"><h3>Hay una versión nueva de la página</h3><p>Recárgala para jugar con la misma que tu amigo.</p>${UI.boton('recargar', 'Recargar', '', 'class="go"')}</div>`)
      IdiomaCombates.pinta(raiz)
    }
    // Quien llega con un código ve de quién es la sala y cómo se juega antes de entrar.
    async function mirarSala() {
      if (!s.codigoSala) return
      if (enJuego() || s.estado?.sala?.codigo === s.codigoSala) return olvidaSala()
      // Con una sala propia abierta no se entra en otra sin querer: se dice, y al cerrarla se pasa a la del amigo (UI.salaAbierta).
      if (s.estado?.sala) return pintar('jugar')
      try {
        s.invitacion = await firme('sala', { codigo: s.codigoSala })
        s.liga = s.invitacion.liga
        s.modo = 'privado'
        s.noticia = ''
      } catch (e) {
        if (e.corte) return
        dejaInvitacion()
        s.noticia = e.message
      }
      pintar('jugar')
    }
    function dejaInvitacion() {
      olvidaSala()
      s.invitacion = null
      s.liga = recordado.liga || recordado.partida?.liga
    }
    // Un toque cada 10 segundos: así se nota enseguida un corte, y el servidor no se duerme mientras haya alguien.
    async function tantea(ms) {
      if (ws?.readyState !== 1 || conectando) return
      const t = Date.now()
      try {
        await pedir('pulso', {}, ms)
        if (Date.now() - t > 2500 && Date.now() - lenta > 60000 && enJuego()) (lenta = Date.now()), aviso('Tu conexión va lenta. El combate sigue cuando los dos estéis listos.')
      } catch {}
    }
    const latido = INVITADO && setInterval(() => tantea(8000), 10000)
    const titulo = document.title
    // Salir con un combate empezado: se dice cuánto espera, con un botón para volver. Al cerrar la pestaña, pregunta el navegador.
    const jugando = () => enJuego() && s.estado.combate.yo >= 0
    alSalir = () => jugando() && app.avisa?.(T`Tu combate sigue abierto. Vuelve antes de ${s.estado.combate.modo === 'ia' ? 30 : 2} minutos.`, T`Volver al combate`, () => (location.hash = 'combates'))
    addEventListener('beforeunload', (ev) => jugando() && (ev.preventDefault(), (ev.returnValue = '')), { signal: fin.signal })
    async function auth(ruta, body, acceso = false, method = 'POST') {
      const headers = { apikey: config.publica, 'Content-Type': 'application/json' }
      if (acceso) headers.Authorization = 'Bearer ' + sesion.token
      const r = await fetch(config.supabase + '/auth/v1/' + ruta, {
        method,
        headers,
        body: JSON.stringify(body),
        signal: AbortSignal.any([fin.signal, AbortSignal.timeout(20000)]),
      })
      if (!r.ok) {
        const error = Error(
          r.status === 429
            ? 'Demasiados intentos. Espera antes de repetir.'
            : ruta.startsWith('signup')
              ? 'No se pudo crear la cuenta. Revisa el correo y la contraseña.'
              : ruta.startsWith('recover')
                ? 'No se pudo enviar el correo. Inténtalo más tarde.'
                : 'Comprueba el correo, su confirmación y la contraseña.',
        )
        error.estado = r.status
        error.motivo = (await r.json().catch(() => null))?.error_code
        if (ruta.includes('refresh') && [400, 401, 403].includes(r.status)) error.codigo = 401
        throw error
      }
      if (acceso) return
      const datos = await r.json()
      if (!datos.access_token) return false
      sesion = {
        token: datos.access_token,
        renovar: datos.refresh_token,
        vence: Date.now() + datos.expires_in * 1000,
      }
      guardar()
      return true
    }
    async function renovar() {
      if (sesion.vence < Date.now() + 60000)
        await auth('token?grant_type=refresh_token', { refresh_token: sesion.renovar })
    }
    // Lo que se ve en la portada. Que un amigo se conecte no es motivo para repintarla.
    const portadaDe = (x) => JSON.stringify([x?.sala, x?.invitaciones, x?.solicitudes, x?.yo?.avatar])
    // Si cambia algo de esto hay que repintar aunque el turno sea el mismo: el reloj, quién está conectado y la revancha.
    const redDe = (c) => (c?.red ? JSON.stringify([c.limite, c.jugadores.map((x) => x.conectado), c.red.vuelve, c.red.revancha, c.red.solo]) : '')
    function recibir(estado, forzar = false) {
      // Una consulta de estado anterior a la confirmación no debe reabrir el turno.
      if (estado.combate && estado.combate.id === s.estado?.combate?.id &&
          estado.combate.version < s.estado.combate.version) return
      const previo = s.estado,
        antes = previo?.combate
      if (INVITADO) {
        const copia = (estado.combate || estado.sala)?.red?.sello || null
        if (copia !== sello) pon('ec-sello', (sello = copia))
        if (!forzar && !estado.combate) {
          // El resultado se queda en pantalla aunque el servidor ya haya recogido la sala.
          // Va en una copia: «estado» es también lo último que mandó el servidor, y ahí el combate ya no está.
          if (antes?.fase === 'fin' && s.pagina === 'combate') estado = { ...estado, combate: { ...antes, red: { ...antes.red, solo: true } } }
          else if (antes ? antes.fase !== 'fin' : previo?.sala && !estado.sala) s.noticia = CIERRES[estado.cierre] || CIERRES.cortado
        }
        if (document.hidden && estado.combate && estado.combate.id !== antes?.id) document.title = '⚔ ' + T`¡Empieza el combate!`
      }
      const c = estado.combate
      if (INVITADO && c && c.fase !== 'fin' && c.id !== antes?.id) olvidaSala() // ya se juega: el código de otra sala no vale
      s.estado = estado
      // Empieza un combate (un amigo ha entrado en la sala): el editor se cierra y se queda lo que hubiera.
      if (c && c.fase !== 'fin' && c.id !== antes?.id && app.editando()) app.cierra()
      // Un reto recién llegado se avisa en cualquier pantalla, menos en pleno combate.
      const reto = estado.invitaciones.find((x) => !previo?.invitaciones.some((y) => y.codigo === x.codigo))
      if (!c || c.fase === 'fin') {
        const msg = reto
          ? T`${reto.de} te reta`
          : !forzar && !c && previo?.sala?.invitado && !estado.sala
            ? T`${previo.sala.invitado} no ha aceptado el reto.`
            : ''
        // Después de pintar, que cambia el sitio del aviso.
        if (msg) setTimeout(() => aviso(msg))
      }
      if (c) {
        if (c.id !== antes?.id || c.version !== antes?.version) s.seleccion = []
        if (c.fase !== 'fin' || s.pagina === 'combate' || forzar) {
          if (
            forzar ||
            s.pagina !== 'combate' ||
            c.id !== antes?.id ||
            c.version !== antes?.version ||
            c.confirmado !== antes?.confirmado ||
            redDe(c) !== redDe(antes)
          )
            pintar('combate')
          if (c.fase === 'fin') cerrarResumen(c)
          return
        }
      }
      if (forzar || s.pagina === 'combate') pintar('jugar')
      else if (s.pagina === 'jugar' && portadaDe(estado) !== portadaDe(previo)) {
        const campos = [...raiz.querySelectorAll('[name]')].map((x) => [x.name, x.value, x.checked])
        pintar()
        for (const [k, v, marcado] of campos)
          if (input(k)) {
            input(k).value = v
            input(k).checked = marcado
          }
      } else if (s.pagina === 'jugar') UI.ponerLinea(s)
    }
    // Al terminar se pide la repetición para contar cuál fue el turno clave.
    async function cerrarResumen(c) {
      if (s.resumen?.id === c.id) return
      s.resumen = { id: c.id }
      if (c.reglas.guiado) recordar('guiado', true)
      try {
        const rep = await pedir('repeticion', { id: c.id })
        import('./series.mjs?v=1').then(m => m.guardar(c.id, rep)).catch(() => aviso('⚠ 💾'))
        s.resumen = { id: c.id, ...UI.resumir(rep, c.yo) }
        if (s.pagina === 'combate' && s.estado.combate?.id === c.id) pintar()
      } catch {}
    }
    // Lo último que se usó, para tenerlo ya puesto la próxima vez.
    const recordado = (() => {
      try {
        return JSON.parse(localStorage.getItem(MEMORIA)) || {}
      } catch {
        return {}
      }
    })()
    function contraIA(d) {
      return d.modo === 'ia' ? { ...d, comunidad: UI.rivalComunidad({ cat: s.cat, app, liga: d.liga }, d.dificultad) } : d
    }
    function recordar(k, v) {
      recordado[k] = v
      if (k === 'guiado') s.guiadoVisto = v
      if (k === 'equipo') s.ultimoEquipo = v
      if (k === 'nombre') s.ultimoNombre = v
      if (k === 'partida') s.partida = v
      if (k === 'copias') s.copias = v
      try {
        localStorage.setItem(MEMORIA, JSON.stringify(recordado))
      } catch {}
    }
    Object.assign(s, { recordar, copias: recordado.copias || {}, liga: recordado.liga || recordado.partida?.liga, ultimoEquipo: recordado.equipo, ultimoNombre: recordado.nombre, guiadoVisto: !!recordado.guiado, partida: recordado.partida && { ...recordado.partida, modo: UI.modoDe(recordado.partida.modo) }, modo: UI.modoDe(recordado.partida?.modo), hoja: recordado.partida?.hoja, bo: recordado.bo ?? recordado.partida?.bo, seis: !!recordado.seis })
    if (!lleganSala())
      try {
        if ((s.codigoSala = sessionStorage.getItem('ec-sala') || '')) s.modo = 'privado'
      } catch {}
    // Al volver del editor: se queda marcado el equipo guardado. Si se canceló (null), todo sigue como estaba.
    const alVolver = (antes) => (t) => {
      if (!activo()) return
      if (t) {
        antes?.(t)
        s.elegido = s.tocado = 'a:' + t.id
        recordar('equipo', s.elegido)
        recordar('nombre', t.name)
      }
      if (s.pagina === 'jugar') UI.ponerEquipos(s)
      else if (s.pagina === 'equipos') pintar()
      const x = t && s.cat && UI.disponibles(s).find((y) => y.clave === 'a:' + t.id)
      if (x?.faltas.length) aviso(x.faltas[0].t)
    }
    const ligaEditor = () => (s.liga === 'aleatorio' || !s.liga ? 'personalizado' : s.liga)
    // Deja listo en el servidor el equipo marcado. Los de la pestaña Equipos se copian la primera vez.
    async function equipoMarcado() {
      if (s.elegido === 'azar') return null
      const x = UI.disponibles(s).find((y) => y.clave === s.elegido)
      if (!x) throw Error('Elige un equipo.')
      if (INVITADO) {
        recordar('equipo', x.clave)
        recordar('nombre', x.nombre)
        return x.datos
      }
      let id = Number(x.clave.slice(2))
      if (x.pagina) {
        // Su copia en el servidor se pone al día en vez de crear otra cada vez que se edita.
        const igual = (y) => y.nombre === x.nombre && JSON.stringify(y.datos) === JSON.stringify(x.datos)
        const copia = s.equipos.find((y) => y.id === s.copias[x.clave]) || s.equipos.find(igual)
        if (copia && igual(copia)) id = copia.id
        else {
          const r = await pedir('guardar', { id: copia?.id, nombre: x.nombre, datos: x.datos })
          id = r.id
          s.equipos = r.equipos
        }
        recordar('copias', { ...s.copias, [x.clave]: id })
      }
      recordar('equipo', x.clave)
      recordar('nombre', x.nombre)
      return id
    }
    async function actualizar() {
      if (INVITADO) return
      if (ocupado || conectando) {
        cambio = true
        return
      }
      if (!s.estado || ws?.readyState !== 1) return
      const pagina = s.pagina
      try {
        if (sesion.vence < Date.now() + 60000) {
          await renovar()
          await pedir('sesion', { token: sesion.token })
        }
        const estado = await pedir('estado', { anterior: s.estado.combate?.id })
        if (ocupado || pagina !== s.pagina) {
          cambio = true
          return
        }
        recibir(estado)
        if (s.pagina === 'observar') {
          const v = await pedir('observar', { id: s.vista.id })
          if (s.pagina === 'observar' && s.vista.version !== v.version) {
            s.vista = v
            pintar()
          }
        }
      } catch (e) {
        if (e.codigo === 401) caducar()
        else aviso(e.message)
      }
    }
    function caducar() {
      sesion = null
      guardar()
      desconectar()
      s.estado = null
      pintar('acceso')
      aviso('Inicia sesión otra vez.')
    }
    async function conectar() {
      if (conectando || !activo()) return
      conectando = true
      desconectar()
      try {
        await renovar()
        if (!activo()) return
        const socket = (ws = new WebSocket(base.replace(/^http/, 'ws') + '/jugar'))
        socket.onmessage = (event) => {
          if (ws !== socket) return
          const msg = JSON.parse(event.data)
          desfase = msg.ahora - Date.now()
          if (msg.evento === 'actualizar') {
            actualizar()
            return
          }
          const p = pendientes.get(msg.n)
          if (!p) return
          pendientes.delete(msg.n)
          if (msg.error) p.no(Object.assign(Error(msg.error), { codigo: msg.codigo }))
          else p.ok(msg.datos)
        }
        socket.onclose = () => {
          if (ws !== socket || !activo()) return
          desconectar()
          espera = Date.now()
          esperando('Reconectando…', 'El reloj de la partida sigue en marcha.')
          reintento = setTimeout(despertar, 2000)
        }
        await new Promise((ok, no) => {
          const id = setTimeout(() => {
            no(Error('Conexión lenta'))
            socket.close()
          }, 15000)
          socket.onopen = () => {
            clearTimeout(id)
            ok()
          }
          socket.onerror = () => {
            clearTimeout(id)
            no(Error('No se pudo conectar'))
          }
        })
        const datos = await pedir('sesion', { token: sesion.token })
        s.cat = datos.catalogo
        if (!datos.yo) {
          pintar('alta')
          return
        }
        await iniciar()
      } catch (e) {
        if (e.codigo === 401) caducar()
        else if (activo()) {
          desconectar()
          fallo(T`No se pudo restablecer la sesión.` + ' ' + T([e.message]))
        }
      } finally {
        conectando = false
      }
    }
    async function iniciar() {
      s.equipos = await pedir('equipos')
      // Quien se puso en línea la última vez vuelve a estarlo al entrar o al reconectar.
      if (PUBLICO && recordado.linea) await pedir('linea', { activo: true }).catch(() => {})
      recibir(await pedir('estado', { anterior: s.estado?.combate?.id }), true)
      // Una búsqueda pública que quedara abierta de antes se cierra sola: ya no se ofrece.
      if (!PUBLICO && s.estado.sala && !s.estado.sala.codigo) recibir(await pedir('cancelarSala'), true)
      clearInterval(intervalo)
      intervalo = setInterval(actualizar, 15000)
    }
    function fallo(mensaje) {
      contenedor(
        '<div class="box" role="alert"><h3>No se puede entrar en Combates</h3><p>' +
          UI.e(mensaje) +
          '</p>' +
          UI.boton('reintentar', 'Reintentar') +
          (INVITADO ? '' : UI.boton('salir', 'Volver al acceso')) +
          '<a href="#mas">Volver a Más</a></div>',
      )
    }
    // De qué cuenta es el enlace, para que se vea antes de poner la contraseña.
    function correoDe(token) {
      try {
        const b = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
        return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), (x) => x.charCodeAt(0)))).email || ''
      } catch {
        return ''
      }
    }
    function enlaceCaducado() {
      recupera = null
      s.enviado = ''
      pintar('olvido')
      aviso('El enlace ha caducado o ya se ha usado. Pide otro.')
    }
    async function despertar() {
      if (!activo()) return
      config = null
      s.publica = !!enlazada()
      if (!base || !(base.startsWith('https://') || local.test(base))) {
        contenedor(
          '<div class="box"><h3>Servidor pendiente de conexión</h3><p>Combates aún no está disponible en esta instalación.</p><a href="#mas">Volver a Más</a></div>',
        )
        return
      }
      espera = Date.now()
      esperando(Orden.t('conexion'), Orden.t('tiempo'))
      const lento = setTimeout(
        () =>
          esperando(
            'Despertando el servidor…',
            'El primer arranque puede tardar un minuto. Volveremos a intentarlo automáticamente.',
          ),
        1300,
      )
      // Un servidor dormido no contesta o da un 5xx mientras arranca. Si rechaza la petición o no hay internet, esperar no lo arregla
      let motivo = '',
        ajena = 0
      while (activo() && !motivo && Date.now() - espera < 150000) {
        try {
          const r = await fetch(base + '/salud', {
            cache: 'no-store',
            signal: AbortSignal.any([fin.signal, AbortSignal.timeout(30000)]),
          })
          if (r.ok) {
            const c = await r.json()
            if (c.listo && c.publica && (c.supabase.startsWith('https://') || local.test(c.supabase))) {
              config = c
              break
            }
          } else if (r.status >= 400 && r.status < 500 && r.status !== 429) motivo = T`El servidor ha rechazado la conexión (${r.status}).`
        } catch {
          if (navigator.onLine === false) motivo = 'No hay conexión a internet. Compruébala y reintenta.'
          // Contesta, pero no a esta página: pasa si la web cambia de dirección y el servidor aún no la conoce. Mientras arranca también ocurre, así que se le da un rato.
          else if (Date.now() - espera > 75000 && (await fetch(base + '/salud', { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.any([fin.signal, AbortSignal.timeout(5000)]) }).then(() => true, () => false)) && ++ajena > 3)
            motivo = 'El servidor está encendido, pero no reconoce la dirección de esta página. No es tu conexión: avisa a Alex.'
        }
        if (activo() && !motivo) await new Promise((ok) => setTimeout(ok, 2500))
      }
      clearTimeout(lento)
      if (!activo()) return
      if (!config) return fallo(motivo || 'El servidor no ha respondido. Puedes reintentar o volver a Más.')
      if (enlazada()) return verEnlazada()
      if (recupera?.caducado) return enlaceCaducado()
      if (recupera) {
        s.correo = correoDe(recupera.token)
        return pintar('claveNueva')
      }
      if (INVITADO) return conectarInvitado()
      if (sesion) await conectar()
      else pintar('acceso')
    }
    async function verEnlazada() {
      const id = enlazada()
      esperando('Abriendo la repetición…', 'Preparando el combate.')
      try {
        const [r, cat] = await Promise.all([
          fetch(base + '/repeticion?id=' + id, { signal: AbortSignal.any([fin.signal, AbortSignal.timeout(20000)]) }),
          s.cat || fetch('combates/juego.json?v=1', { signal: fin.signal }).then((x) => x.json()),
        ])
        if (r.status === 404) {
          contenedor(`<div class="box" role="alert"><h3>No se encuentra esa repetición</h3><p>Puede que el enlace esté cortado o que el combate siga en juego.</p>${UI.boton('volver', 'Entrar en Combates', '', 'class="go"')}</div>`)
          return
        }
        if (!r.ok) throw Error('No se pudo abrir la repetición. Inténtalo otra vez.')
        s.cat = cat
        const rep = await r.json()
        abrirRep(id, rep)
      } catch (e) {
        if (activo()) fallo(e.name === 'Error' ? e.message : 'No se pudo abrir la repetición. Inténtalo otra vez.')
      }
    }
    function abrirRep(id, rep, partida = 0) {
      const yo = rep.jugadores.findIndex((x) => x.nombre === s.estado?.yo.nombre)
      s.rep = { ...rep, id, lado: Math.max(0, yo) }
      const de = partida ? s.rep.pasos.findIndex((x) => x.partida === partida && x.fase !== 'seleccion') : -1
      s.paso = de >= 0 ? de : primerPaso()
      pintar('repeticion')
    }
    // Empieza en la salida al campo: en la selección aún no hay nada que ver.
    const primerPaso = () => Math.max(0, s.rep.pasos.findIndex((x) => x.fase !== 'seleccion'))
    async function actuar(a, v, alCierre) {
      if (!PUBLICO && DORMIDAS.has(a)) return
      const c = s.estado?.combate
      // Al salir de una repetición abierta con su enlace se entra en Combates como siempre.
      if (s.publica && ['volver', 'salir', 'reintentar'].includes(a)) {
        s.publica = false
        if (a !== 'reintentar') history.replaceState(null, '', location.pathname + location.search + '#combates')
        if (a !== 'volver' || !s.estado || ws?.readyState !== 1) {
          s.pagina = 'acceso'
          return despertar()
        }
      }
      if (INVITADO)
        switch (a) {
          case 'alta': {
            const nombre = valor('nombre').trim(),
              avatar = valor('avatar'),
              r = await firme('alta', { nombre, avatar })
            pon('ec-invitado', Object.assign(yo, { nombre, avatar }))
            recibir(r, true)
            return mirarSala()
          }
          case 'perfil':
            return pintar('alta')
          case 'equipos':
            return pintar('equipos')
          case 'jugar':
          case 'volver':
            s.noticia = ''
            return recibir(await firme(c?.fase === 'fin' ? 'dejar' : 'estado'), true)
          case 'dejaInvitacion':
            dejaInvitacion()
            return pintar('jugar')
          case 'recargar':
            return location.replace(location.pathname + '?v=' + Date.now() + (s.codigoSala ? '#combates?sala=' + s.codigoSala : '#combates'))
          case 'unirse': {
            const codigo = v || UI.codigoSala()
            if (!codigo) {
              input('codigo')?.focus()
              return aviso('Escribe el código de la sala.')
            }
            if (s.invitacion?.codigo !== codigo) {
              s.codigoSala = codigo
              return mirarSala()
            }
            const mal = UI.noVale(s)
            if (mal) return aviso(T`${mal.t}. Cambia los Pokémon de la lista o elige otro equipo.`)
            try {
              const r = await firme('entrar', { codigo, equipo: await equipoMarcado() })
              dejaInvitacion()
              s.partida = null
              return recibir(r, true)
            } catch (e) {
              // La sala se ha llenado o cerrado mientras se elegía equipo: no se queda una pantalla que ya no sirve.
              if (!e.corte && /sala/i.test(e.message)) return dejaInvitacion(), (s.noticia = e.message), pintar('jugar')
              throw e
            }
          }
          case 'cancelarSala':
            recibir(await firme(a), true)
            return mirarSala()
          case 'revancha':
            if (c?.modo === 'privado') return recibir(await firme('revancha', { id: c.id }))
        }
      switch (a) {
        case 'reintentar':
          return despertar()
        case 'acceso':
        case 'registro': {
          if (!$('#ar-acceso').reportValidity()) return
          const url = location.origin + location.pathname + '?confirmado=1'
          const ruta =
            a === 'acceso' ? 'token?grant_type=password' : 'signup?redirect_to=' + encodeURIComponent(url)
          if (await auth(ruta, { email: valor('email').trim(), password: valor('clave') })) {
            input('clave').value = ''
            return conectar()
          }
          input('clave').value = ''
          aviso('Revisa tu correo para confirmar la cuenta y después inicia sesión.')
          break
        }
        case 'olvido':
          s.correo = valor('email').trim()
          s.enviado = ''
          pintar(a)
          break
        case 'volverAcceso':
          recupera = null
          pintar('acceso')
          break
        case 'enviarClave': {
          if (!$('#ar-acceso').reportValidity()) return
          const email = valor('email').trim()
          await auth('recover?redirect_to=' + encodeURIComponent(location.origin + location.pathname + '?confirmado=1'), { email })
          s.correo = s.enviado = email
          pintar()
          break
        }
        case 'cambiarClave': {
          if (!$('#ar-acceso').reportValidity()) return
          const previa = sesion
          sesion = recupera
          try {
            await auth('user', { password: valor('clave') }, true, 'PUT')
          } catch (e) {
            // Si repite la que ya tenía no hay nada que cambiar: entra igual.
            if (e.motivo !== 'same_password') {
              sesion = previa
              if (e.estado === 401 || e.estado === 403) return enlaceCaducado()
              if (e.motivo === 'weak_password') throw Error('No se pudo guardar la contraseña. Prueba con otra más larga.')
              throw e.estado && e.estado !== 429 ? Error('No se pudo guardar la contraseña. Inténtalo otra vez.') : e
            }
          }
          recupera = null
          if (INVITADO) sesion = null
          guardar()
          input('clave').value = ''
          await (INVITADO ? conectarInvitado() : conectar())
          aviso('Contraseña guardada.')
          break
        }
        case 'salir':
          desconectar()
          if (config && sesion)
            try {
              await auth('logout?scope=local', {}, true)
            } catch {}
          // En línea se pone cada cuenta: no pasa a quien entre después en este navegador.
          recordar('linea', false)
          sesion = null
          guardar()
          s.estado = null
          s.desafio = ''
          if (config) pintar('acceso')
          else await despertar()
          break
        case 'alta':
          await pedir('alta', { nombre: valor('nombre').trim(), avatar: valor('avatar') })
          await iniciar()
          break
        case 'avatar':
          s.estado.yo = await pedir('avatar', { avatar: valor('avatar') })
          return actuar('perfil')
        case 'jugar':
        case 'volver':
        case 'desafio':
          s.desafio = a === 'desafio' ? v : ''
          s.equipos = await pedir('equipos')
          recibir(await pedir('estado'), true)
          break
        case 'entrar': {
          if (valor('modo') === 'privado' && UI.codigoSala()) return actuar('unirse', '')
          const mal = UI.noVale(s)
          if (mal) return aviso(T`${mal.t}. Cambia los Pokémon de la lista o elige otro equipo.`)
          const d = UI.datosEntrar()
          d.modo = UI.modoDe(d.modo)
          d.equipo = await equipoMarcado()
          d.liga = s.liga
          const nombre = s.estado.yo.nombre
          s.noticia = ''
          recibir(await firme('entrar', contraIA(d)), true)
          recordar('partida', { ...d, nombre })
          break
        }
        case 'linea':
          recibir(await pedir('linea', { activo: v === '1' }))
          recordar('linea', v === '1')
          break
        // Reta a alguien que está en línea con el modo y el equipo marcados.
        case 'retar': {
          const mal = UI.noVale(s)
          if (mal) return aviso(T`${mal.t}. Cambia los Pokémon de la lista o elige otro equipo.`)
          const d = { ...UI.datosEntrar(), modo: 'privado', invitado: v }
          d.equipo = await equipoMarcado()
          d.liga = s.liga
          recibir(await pedir('entrar', d), true)
          s.partida = { ...d, nombre: s.estado.yo.nombre }
          break
        }
        case 'rechazar':
          recibir(await pedir('rechazar', { codigo: v }), true)
          break
        case 'unirse': {
          const codigo = v || UI.codigoSala()
          if (!codigo) {
            input('codigo').focus()
            return aviso('Escribe el código de la sala.')
          }
          // Una invitación dice su modo: si el equipo marcado no vale, se cambia a ese modo para elegir otro.
          const liga = s.estado.invitaciones.find((x) => x.codigo === codigo)?.liga
          // Con una sala propia abierta no se ve la lista de equipos: si hay que elegir, se cierra esa sala.
          const elegir = liga && liga !== 'aleatorio' && (liga !== s.liga || !s.elegido)
          if (elegir && s.estado.sala) recibir(await pedir('cancelarSala'), true)
          if (liga && (liga !== s.liga || elegir)) {
            s.liga = liga
            pintar()
            if (liga !== 'aleatorio') return aviso(T`La sala es de ${T([ModosArena.nombre(liga)])}. Elige tu equipo y acepta otra vez.`)
          }
          const equipo = s.elegido && s.elegido !== 'azar' ? await equipoMarcado() : null
          recibir(await pedir('entrar', { codigo, equipo }), true)
          olvidaSala()
          s.partida = null
          break
        }
        case 'revancha': {
          const d = { ...s.partida, revancha: c?.id }
          if (d.modo === 'privado') {
            d.invitado = c.jugadores[1 - c.yo].nombre
            try {
              recibir(await pedir('entrar', d), true)
            } catch {
              // Si no sois amigos no se le puede invitar: se abre la sala y se comparte el código.
              recibir(await pedir('entrar', { ...d, invitado: '' }), true)
            }
          } else recibir(await pedir('entrar', contraIA(d)), true)
          break
        }
        case 'guiado':
          recibir(await pedir('entrar', { modo: 'ia', guiado: true }), true)
          break
        case 'sinGuiado':
          recordar('guiado', true)
          pintar()
          break
        case 'seguir':
          s.sigue = Date.now() + desfase
          pintar()
          break
        // Un minuto sin rival: la misma búsqueda con otro número de partidas o contra la IA.
        case 'otroBo':
        case 'conIA': {
          const { sala } = s.estado
          if (!sala) return
          const { equipo } = s.partida?.liga === sala.liga ? s.partida : {}
          const estado = await pedir('cancelarSala')
          // Justo ahora ha aparecido un rival: se juega con él.
          if (estado.combate) return recibir(estado, true)
          s.sigue = 0
          const bo = a === 'otroBo' ? Number(v) : sala.reglas.bo
          const d = { ...sala.reglas, liga: sala.liga, equipo, bo, modo: a === 'conIA' ? 'ia' : sala.modo, dificultad: 'medio', hoja: s.hoja || 'OTS' }
          try {
            recibir(await pedir('entrar', contraIA(d)), true)
          } catch (e) {
            // No se ha podido cambiar: se vuelve a la búsqueda de antes en vez de dejarle fuera de la cola.
            const vuelta = await pedir('entrar', { ...sala.reglas, liga: sala.liga, equipo, modo: sala.modo }).catch(() => pedir('estado'))
            recibir(vuelta, true)
            throw e
          }
          recordar('partida', { ...d, nombre: s.estado.yo.nombre })
          if (a === 'otroBo') recordar('bo', (s.bo = bo))
          break
        }
        case 'cancelarSala':
          s.sigue = 0
          recibir(await pedir(a), true)
          break
        case 'elegir':
          UI.elegir(Number(v))
          break
        case 'confirmar':
        case 'anular':
          recibir(
            await firme('orden', { id: c.id, version: c.version, orden: a === 'anular' ? null : alCierre ?? UI.orden(c) }),
            true,
          )
          break
        case 'rendir':
          if (confirm(c.reglas.bo > 1 ? T`¿Rendirte? Pierdes toda la serie.` : T`¿Rendirte? Pierdes el combate.`)) recibir(await pedir(a, { id: c.id }), true)
          break
        case 'equipos':
          s.equipos = await pedir(a)
          pintar(a)
          break
        // Seis ya hechos al azar, para no empezar de cero.
        case 'nuevo':
          app.adopta(s.cat, { nombre: '', datos: await pedir('generar') }, { liga: ligaEditor(), fin: alVolver() })
          break
        case 'crearApp':
          app.crear({ liga: ligaEditor(), fin: alVolver() })
          break
        // Siempre el editor de la pestaña Equipos, sin salir de aquí.
        case 'editarEquipo': {
          const x = UI.disponibles(s).find((y) => y.clave === v)
          if (!x) return
          const o = { liga: ligaEditor(), i: (x.faltas[0] || x.modo[0])?.i }
          if (x.pagina) app.abrir(app.equipos()[x.i], { ...o, fin: alVolver() })
          else app.adopta(s.cat, x, { ...o, fin: alVolver((t) => recordar('copias', { ...s.copias, ['a:' + t.id]: x.id })) })
          break
        }
        case 'usar':
          s.elegido = s.tocado = v
          if (s.liga === 'aleatorio') recordar('liga', (s.liga = 'personalizado'))
          pintar('jugar')
          aviso('Equipo elegido.')
          break
        case 'duplicar':
        case 'eliminar':
          if (a === 'eliminar' && !confirm(T`¿Eliminar este equipo?`)) return
          await pedir(a, { id: Number(v) })
          return actuar('equipos')
        case 'perfil':
        case 'buscar':
          s.perfil = await pedir('perfil', { nombre: a === 'buscar' ? valor('rival') : v })
          pintar('perfil')
          break
        case 'social':
        case 'amistad':
        case 'quitar':
          s.amigos = await pedir(a === 'social' ? 'amigos' : 'amistad', {
            nombre: v || valor('rival'),
            quitar: a === 'quitar',
          })
          s.estado.solicitudes = s.amigos.filter((x) => x.estado === 'recibida').length
          pintar('social')
          break
        case 'clasificacion':
        case 'tabla':
        case 'tablaBo':
          // Se abre en lo último que se jugó.
          s.ranking = await pedir(
            'ranking',
            a === 'clasificacion'
              ? { liga: s.partida?.liga || s.liga || 'personalizado', bo: Number(s.partida?.bo) === 3 ? 3 : 1 }
              : { liga: valor('liga'), mes: valor('mes'), bo: a === 'tablaBo' ? Number(v) : s.ranking?.bo || 1 },
          )
          pintar('clasificacion')
          break
        case 'ver':
          s.directos = await pedir('directos')
          pintar(a)
          break
        case 'observar':
          s.vista = await pedir('observar', { id: v || valor('espectador').trim() })
          pintar(a)
          break
        case 'repeticion':
          // «id|2» abre la serie en su segunda partida.
          abrirRep(v.split('|')[0], await pedir('repeticion', { id: v.split('|')[0] }), +v.split('|')[1])
          break
        case 'compartir': {
          const url = location.origin + location.pathname + '#combates?rep=' + v
          // En el móvil se abre el menú de compartir; en el ordenador se copia.
          if (navigator.share && matchMedia('(pointer: coarse)').matches)
            try {
              return await navigator.share({ title: T`Repetición de Combates`, url })
            } catch (e) {
              if (e.name === 'AbortError') return
            }
          await UI.copiar(url, 'Enlace copiado. Cualquiera puede ver la repetición sin cuenta.')
          break
        }
        case 'enlaceSala': {
          const url = s.enlaceSala(v)
          if (navigator.share && matchMedia('(pointer: coarse)').matches)
            try {
              return await navigator.share({ title: T`Juega conmigo en Entrenador Champions`, url })
            } catch (e) {
              if (e.name === 'AbortError') return
            }
          await UI.copiar(url, 'Enlace copiado. Pásaselo a tu amigo.')
          break
        }
        case 'irpaso': {
          const n = v === 'fin' ? s.rep.pasos.length - 1 : v === '0' ? primerPaso() : +v
          s.rep.salto = v === 'fin' || v === '0' ? 'quieto' : 'ver'
          s.paso = n
          pintar()
          break
        }
        case 'paso':
          s.paso = Math.max(primerPaso(), Math.min(s.rep.pasos.length - 1, s.paso + Number(v)))
          // Entre partidas, la elección de los cuatro no tiene nada que enseñar.
          while (s.rep.pasos[s.paso].fase === 'seleccion' && s.paso < s.rep.pasos.length - 1) s.paso += Number(v)
          pintar()
          break
      }
    }
    async function ejecutar(a, v, alCierre) {
      if (ocupado) return
      ocupado = true
      if (a !== 'elegir') UI.avisar('')
      try {
        await actuar(a, v, alCierre)
      } catch (e) {
        if (a === 'confirmar' || a === 'anular') cambio = true
        aviso(!PUBLICO && /^Solo puedes retar/.test(e.message) ? 'Solo puedes invitar por su nombre a tus amigos. Crea la sala y pásale el enlace.' : e instanceof TypeError ? 'No se pudo conectar. Inténtalo otra vez.' : e.message)
      } finally {
        ocupado = false
        if (cambio) {
          cambio = false
          actualizar()
        }
        if (nuevo && !conectando) {
          const x = nuevo
          nuevo = null
          recibir(x)
        }
      }
    }
    const opciones = { signal: fin.signal }
    raiz.addEventListener(
      'click',
      (ev) => {
        const b = ev.target.closest('[data-accion]')
        if (b) ejecutar(b.dataset.accion, b.dataset.valor)
      },
      opciones,
    )
    raiz.addEventListener(
      'change',
      (ev) => {
        if (ev.target.matches('[data-ar-turno]')) ejecutar('irpaso', ev.target.value)
        if (s.pagina === 'clasificacion' && ev.target.matches('[name=liga],[name=mes]')) ejecutar('tabla')
      },
      opciones,
    )
    raiz.addEventListener(
      'submit',
      (ev) => {
        ev.preventDefault()
        ejecutar({ olvido: 'enviarClave', claveNueva: 'cambiarClave' }[s.pagina] || 'acceso')
      },
      opciones,
    )
    // Un enlace de repetición pegado con Combates ya abierto.
    addEventListener('hashchange', () => {
      const c = s.estado?.combate
      if (lleganSala()) return INVITADO ? s.estado?.yo && mirarSala() : s.pagina === 'jugar' && !s.estado?.sala && pintar()
      if (!enlazada() || (s.pagina === 'repeticion' && enlazada() === s.rep.id) || (c && c.fase !== 'fin')) return
      s.pagina = 'acceso'
      despertar()
    }, opciones)
    if (INVITADO) {
      // Al volver a la página (desbloquear el móvil, cambiar de aplicación) se comprueba la conexión al momento, sin esperar al siguiente latido.
      const mira = () => {
        if (document.hidden) return
        document.title = titulo
        if (ws?.readyState === 1) tantea(3500)
        else if (cortada && s.estado) {
          // Un intento de cuando no había red puede quedarse colgado: se deja y se empieza otro.
          intentos = 0
          conectando = false
          conectarInvitado()
        }
      }
      document.addEventListener('visibilitychange', mira, opciones)
      for (const x of ['online', 'pageshow', 'focus']) addEventListener(x, mira, opciones)
      addEventListener('offline', () => s.estado && caida(), opciones)
      // La otra pestaña cambia el nombre o la copia de la sala: las dos usan lo mismo.
      addEventListener('storage', (ev) => ev.key === 'ec-invitado' && Object.assign(yo, lee('ec-invitado')), opciones)
    }
    despertar()
  }
  // La pestaña Equipo deja dicho qué equipo se acaba de guardar y a qué modo se vuelve.
  function preparar({ equipo, nombre, liga, modo }) {
    try {
      const m = JSON.parse(localStorage.getItem(MEMORIA)) || {}
      Object.assign(m, { equipo: 'a:' + equipo, nombre, liga })
      if (modo) m.partida = { ...m.partida, modo }
      localStorage.setItem(MEMORIA, JSON.stringify(m))
    } catch {}
  }
  return { abrir, cerrar, preparar }
})()
