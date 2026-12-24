const Combates = (() => {
  const raiz = document.getElementById('arena')
  const UI = VistaArena
  const T = (s, ...v) => IdiomaCombates.T(s, ...v)
  const base = window.SERVIDOR_COMBATES.replace(/\/$/, '')
  const local = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/
  // Supabase puede volver de la confirmación con credenciales en el fragmento.
  // El enlace de «He olvidado mi contraseña» vuelve igual, con type=recovery: se guarda aquí y se quita de la dirección.
  let recupera = null
  if (location.search.includes('confirmado=1') && /^#(access_token=|error=|$)/.test(location.hash)) {
    const h = new URLSearchParams(location.hash.slice(1))
    if (h.get('type') === 'recovery' && h.get('access_token'))
      recupera = { token: h.get('access_token'), renovar: h.get('refresh_token'), vence: Date.now() + (Number(h.get('expires_in')) || 3600) * 1000 }
    // El enlace vale una sola vez: que version.js no recargue la página a medias.
    if (recupera) document.documentElement.classList.add('en-clave')
    else if (h.has('error')) recupera = { caducado: true }
    history.replaceState(null, '', location.pathname + '#combates')
  }
  const MEMORIA = 'ec-combates-ultimo'
  let apagar
  function cerrar() {
    apagar?.()
    apagar = null
    raiz.replaceChildren()
  }
  function abrir(app) {
    if (apagar) return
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
    // Enlace de una repetición: #combates?rep=ID. Se ve sin cuenta.
    const enlazada = () => /^#combates\?rep=([\da-f-]{36})$/i.exec(location.hash)?.[1].toLowerCase()
    const $ = (sel) => raiz.querySelector(sel)
    const input = (k) => $('[name="' + k + '"]')
    const valor = (k) => input(k)?.value ?? ''
    // Los avisos flotan sobre la página: ni ocupan sitio ni la mueven.
    const aviso = (msg) => activo() && UI.avisar(msg)
    const contenedor = (h) => {
      if (activo()) raiz.innerHTML = '<h2>Combates</h2><p id="ar-aviso" role="status" aria-live="polite"></p>' + h
    }
    // En pleno combate el campo se queda en pantalla y solo se avisa del corte.
    const esperando = (titulo, detalle) => {
      if (!activo()) return
      if (s.pagina !== 'combate' || !$('.ar-escena')) {
        // Si ya se ve la carga, solo cambia el texto: la bola no da un salto.
        if ($('.ar-carga')) {
          $('.ar-carga h3').textContent = titulo
          $('.ar-carga p').textContent = detalle
          return
        }
        contenedor(UI.carga(titulo, detalle))
        return BolaCarga.anima(raiz)
      }
      if (!$('.ar-corte')) raiz.insertAdjacentHTML('beforeend', '<p class="ar-corte" role="status"></p>')
      $('.ar-corte').textContent = 'Reconectando… El reloj de la partida sigue en marcha.'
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
    function reloj() {
      for (const z of raiz.querySelectorAll('[data-minuto]')) z.hidden = Date.now() + desfase - z.dataset.minuto < 60000
      if ($('#ar-espera')) $('#ar-espera').textContent = Math.floor((Date.now() - espera) / 1000) + ' s'
      for (const z of raiz.querySelectorAll('[data-fin]')) {
        const seg = Math.max(0, Math.ceil((Number(z.dataset.fin) - Date.now() - desfase) / 1000))
        z.textContent = Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0')
      }
    }
    const pulso = setInterval(reloj, 500)
    function pintar(p = s.pagina) {
      const misma = s.pagina === p
      s.pagina = p
      if (!activo()) return
      // En pleno combate solo se cambia lo que ha cambiado; el campo y sus imágenes siguen siendo los mismos.
      if (!misma || !UI.refrescar(s)) {
        contenedor(UI.pintar(s))
        if (['acceso', 'olvido', 'claveNueva'].includes(p)) UI.rotaPortada(raiz)
        if (p === 'editor') ordenarEditor()
      }
      // Al pasar a otra pantalla se empieza por arriba. En la misma, la página no se mueve nunca.
      if (!misma && !$('.ar-juego') && raiz.getBoundingClientRect().top < 0) raiz.scrollIntoView({ block: 'start', behavior: 'instant' })
      $('.ar-corte')?.remove()
      reloj()
    }
    function desconectar() {
      clearInterval(intervalo)
      clearTimeout(reintento)
      const previo = ws
      ws = null
      previo?.close()
      for (const p of pendientes.values()) p.no(Error('Conexión interrumpida'))
      pendientes.clear()
    }
    apagar = () => {
      fin.abort()
      desconectar()
      clearInterval(pulso)
    }
    function pedir(op, d = {}) {
      return new Promise((ok, no) => {
        if (ws?.readyState !== 1) return no(Error('Servidor desconectado'))
        const id = ++n
        const limite = setTimeout(() => {
          pendientes.delete(id)
          no(Error('El servidor tarda en responder. Reintenta.'))
        }, 20000)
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
    function recibir(estado, forzar = false) {
      // Una consulta de estado anterior a la confirmación no debe reabrir el turno.
      if (estado.combate && estado.combate.id === s.estado?.combate?.id &&
          estado.combate.version < s.estado.combate.version) return
      const previo = s.estado,
        antes = previo?.combate,
        c = estado.combate
      s.estado = estado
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
            c.confirmado !== antes?.confirmado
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
        s.resumen = { id: c.id, ...UI.resumir(await pedir('repeticion', { id: c.id }), c.yo) }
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
    Object.assign(s, { recordar, copias: recordado.copias || {}, liga: recordado.liga || recordado.partida?.liga, ultimoEquipo: recordado.equipo, ultimoNombre: recordado.nombre, guiadoVisto: !!recordado.guiado, partida: recordado.partida, modo: recordado.partida?.modo, hoja: recordado.partida?.hoja, bo: recordado.bo ?? recordado.partida?.bo })
    // Deja listo en el servidor el equipo marcado. Los de la pestaña Equipos se copian la primera vez.
    async function equipoMarcado() {
      if (s.elegido === 'azar') return null
      const x = UI.disponibles(s).find((y) => y.clave === s.elegido)
      if (!x) throw Error('Elige un equipo.')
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
      if (recordado.linea) await pedir('linea', { activo: true }).catch(() => {})
      recibir(await pedir('estado', { anterior: s.estado?.combate?.id }), true)
      clearInterval(intervalo)
      intervalo = setInterval(actualizar, 15000)
    }
    function fallo(mensaje) {
      contenedor(
        '<div class="box" role="alert"><h3>No se puede entrar en Combates</h3><p>' +
          UI.e(mensaje) +
          '</p>' +
          UI.boton('reintentar', 'Reintentar') +
          UI.boton('salir', 'Volver al acceso') +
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
      esperando('Conectando…', 'Preparando tu sala de combate.')
      const lento = setTimeout(
        () =>
          esperando(
            'Despertando el servidor…',
            'El primer arranque puede tardar un minuto. Volveremos a intentarlo automáticamente.',
          ),
        1300,
      )
      // Un servidor dormido no contesta o da un 5xx mientras arranca. Si rechaza la petición o no hay internet, esperar no lo arregla
      let motivo = ''
      while (activo() && !motivo && Date.now() - espera < 100000) {
        try {
          const r = await fetch(base + '/salud', {
            cache: 'no-store',
            signal: AbortSignal.any([fin.signal, AbortSignal.timeout(12000)]),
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
        }
        if (activo() && !motivo) await new Promise((ok) => setTimeout(ok, 2500))
      }
      clearTimeout(lento)
      if (!activo()) return
      if (!config) return fallo(motivo || 'El servidor no ha respondido en 100 segundos. Puedes reintentar o volver a Más.')
      if (enlazada()) return verEnlazada()
      if (recupera?.caducado) return enlaceCaducado()
      if (recupera) {
        s.correo = correoDe(recupera.token)
        return pintar('claveNueva')
      }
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
    // Cambia el orden del equipo que se está editando arrastrando sus tarjetas. Se guarda con «Guardar».
    function ordenarEditor() {
      const lista = () => raiz.querySelector('.ar-ed-orden')
      Ordenar.activar(lista(), {
        celda: '.ar-ed-orden > article',
        no: 'details',
        busca: lista,
        nombre: (_, i) => s.edicion.datos[i].nombre,
        mover: (o) => {
          leerEditor()
          const texto = input('texto').value
          s.edicion.datos = Ordenar.aplicar(s.edicion.datos, o)
          pintar()
          input('texto').value = texto
        },
      })
    }
    function leerEditor() {
      s.edicion.nombre = valor('nombre')
    }
    async function guardarEquipo() {
      const { id, equipos } = await pedir('guardar', s.edicion)
      s.equipos = equipos
      s.elegido = 's:' + id
    }
    async function actuar(a, v) {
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
          guardar()
          input('clave').value = ''
          await conectar()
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
          const mal = UI.noVale(s)
          if (mal) return aviso(T`${mal.t}. Cambia los Pokémon de la lista o elige otro equipo.`)
          const d = UI.datosEntrar()
          d.equipo = await equipoMarcado()
          d.liga = s.liga
          const nombre = s.estado.yo.nombre
          recibir(await pedir('entrar', contraIA(d)), true)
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
          const codigo = v || valor('codigo').trim()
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
          const d = { ...sala.reglas, liga: sala.liga, equipo, bo, modo: a === 'conIA' ? 'ia' : sala.modo, dificultad: s.dificultad || 'medio', hoja: s.hoja || 'OTS' }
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
            await pedir('orden', { id: c.id, version: c.version, orden: a === 'anular' ? null : UI.orden(c) }),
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
        case 'nuevo':
        case 'editar':
          s.edicion =
            a === 'nuevo'
              ? { nombre: T`Mi equipo`, datos: await pedir('generar') }
              : structuredClone(s.equipos.find((x) => x.id === Number(v)))
          // Equipos guardados antes del cambio a Pokémon reales: se proponen seis nuevos y se avisa.
          const antiguo = s.edicion.datos.some((x) => !s.cat.criaturas[x.nombre] || !Array.isArray(x.puntos))
          if (antiguo) s.edicion.datos = await pedir('generar')
          pintar('editor')
          if (antiguo) aviso('Este equipo usaba criaturas inventadas. Te proponemos seis Pokémon reales: cámbialos y guarda.')
          break
        case 'crearApp':
          // El creador de equipos es el mismo de la pestaña Equipo: se crea allí y se vuelve a este modo.
          app.crear({ liga: s.liga === 'aleatorio' ? 'personalizado' : s.liga, modo: s.modo })
          break
        case 'editarEquipo': {
          const x = UI.disponibles(s).find((y) => y.clave === v)
          if (!x) return
          if (x.pagina) app.abrir(app.equipos()[x.i], { liga: s.liga === 'aleatorio' ? 'personalizado' : s.liga, modo: s.modo })
          else {
            s.edicion = { id: x.id, nombre: x.nombre, datos: structuredClone(x.datos), volver: 'jugar' }
            pintar('editor')
          }
          break
        }
        case 'usar':
          s.elegido = s.tocado = v
          if (s.liga === 'aleatorio') recordar('liga', (s.liga = 'personalizado'))
          pintar('jugar')
          aviso('Equipo elegido. Ahora el modo y a jugar.')
          break
        case 'arreglar': {
          const x = UI.disponibles(s).find((y) => y.clave === v)
          if (!x) return
          const f = x.faltas[0]
          // Los de la pestaña Equipo se corrigen allí. Los que solo están en Combates, aquí.
          if (x.pagina) return actuar('editarEquipo', v)
          s.edicion = { id: x.id, nombre: x.nombre, datos: structuredClone(x.datos) }
          pintar('editor')
          aviso(f.t)
          if (s.cat.criaturas[x.datos[f.i]?.nombre]) await actuar('editarPokemon', f.i)
          break
        }
        case 'duplicar':
        case 'eliminar':
          if (a === 'eliminar' && !confirm(T`¿Eliminar este equipo?`)) return
          await pedir(a, { id: Number(v) })
          return actuar('equipos')
        case 'importar': {
          let datos
          try {
            datos = JSON.parse(valor('texto'))
          } catch {
            throw Error('El texto debe ser un equipo JSON válido.')
          }
          s.edicion = { nombre: T`Importado`, datos: await pedir('validar', { datos }) }
          pintar()
          break
        }
        case 'editarPokemon': {
          leerEditor()
          const i = Number(v)
          const equipo = s.edicion
          app.editar(s.cat, equipo.datos[i], { liga: s.liga, otros: equipo.datos.filter((_, j) => j !== i).map((x) => s.cat.criaturas[x.nombre]?.id) }, mon => {
            if (!activo() || s.edicion !== equipo || s.pagina !== 'editor') return
            equipo.datos[i] = UI.aCombate(s.cat, { mons: [mon] }, app).datos[0]
            pintar()
            raiz.querySelectorAll('[data-accion="editarPokemon"]')[i]?.focus()
          })
          break
        }
        case 'validar':
        case 'guardar':
        case 'exportar':
          leerEditor()
          if (a === 'guardar') {
            const { volver } = s.edicion
            await guardarEquipo()
            pintar(volver || 'equipos')
            break
          }
          if (a === 'exportar') {
            input('texto').value = JSON.stringify(s.edicion.datos, null, 2)
            input('texto').select()
            break
          }
          await pedir('validar', s.edicion)
          aviso('Equipo válido.')
          break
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
    async function ejecutar(a, v) {
      if (ocupado) return
      ocupado = true
      if (a !== 'elegir') UI.avisar('')
      try {
        await actuar(a, v)
      } catch (e) {
        if (a === 'confirmar' || a === 'anular') cambio = true
        aviso(e instanceof TypeError ? 'No se pudo conectar. Inténtalo otra vez.' : e.message)
      } finally {
        ocupado = false
        if (cambio) {
          cambio = false
          actualizar()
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
      if (!enlazada() || (s.pagina === 'repeticion' && enlazada() === s.rep.id) || (c && c.fase !== 'fin')) return
      s.pagina = 'acceso'
      despertar()
    }, opciones)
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
