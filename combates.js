const Combates = (() => {
  const raiz = document.getElementById('arena')
  const UI = VistaArena
  const base = window.SERVIDOR_COMBATES.replace(/\/$/, '')
  const local = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/
  // Supabase puede volver de la confirmación con credenciales en el fragmento.
  if (location.search.includes('confirmado=1') && /^#(access_token=|error=|$)/.test(location.hash))
    history.replaceState(null, '', location.pathname + '#combates')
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
    const $ = (sel) => raiz.querySelector(sel)
    const input = (k) => $('[name="' + k + '"]')
    const valor = (k) => input(k)?.value ?? ''
    const aviso = (msg) => {
      if (activo() && $('#ar-aviso')) {
        $('#ar-aviso').textContent = msg
        $('#ar-aviso').scrollIntoView({ block: 'nearest' })
      }
    }
    const contenedor = (h) => {
      if (activo()) raiz.innerHTML = '<h2>Combates</h2><p id="ar-aviso" role="status"></p>' + h
    }
    // En pleno combate el campo se queda en pantalla y solo se avisa del corte.
    const esperando = (titulo, detalle) => {
      if (!activo()) return
      if (s.pagina !== 'combate' || !$('.ar-escena')) return contenedor(UI.carga(titulo, detalle))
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
      if ($('#ar-espera')) $('#ar-espera').textContent = Math.floor((Date.now() - espera) / 1000) + ' s'
      for (const z of raiz.querySelectorAll('[data-fin]')) {
        const seg = Math.max(0, Math.ceil((Number(z.dataset.fin) - Date.now() - desfase) / 1000))
        z.textContent = Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0')
      }
    }
    const pulso = setInterval(reloj, 500)
    function pintar(p = s.pagina) {
      s.pagina = p
      if (activo()) {
        contenedor(UI.pintar(s))
        reloj()
      }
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
    async function auth(ruta, body, acceso = false) {
      const headers = { apikey: config.publica, 'Content-Type': 'application/json' }
      if (acceso) headers.Authorization = 'Bearer ' + sesion.token
      const r = await fetch(config.supabase + '/auth/v1/' + ruta, {
        method: 'POST',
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
              : 'Comprueba el correo, su confirmación y la contraseña.',
        )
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
    function recibir(estado, forzar = false) {
      // Una consulta de estado anterior a la confirmación no debe reabrir el turno.
      if (estado.combate && estado.combate.id === s.estado?.combate?.id &&
          estado.combate.version < s.estado.combate.version) return
      const previo = s.estado,
        antes = previo?.combate,
        c = estado.combate
      s.estado = estado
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
          return
        }
      }
      if (forzar || s.pagina === 'combate') pintar('jugar')
      else if (s.pagina === 'jugar' && JSON.stringify(estado) !== JSON.stringify(previo)) {
        const campos = [...raiz.querySelectorAll('[name]')].map((x) => [x.name, x.value, x.checked])
        pintar()
        for (const [k, v, marcado] of campos)
          if (input(k)) {
            input(k).value = v
            input(k).checked = marcado
          }
      }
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
          fallo('No se pudo restablecer la sesión. ' + e.message)
        }
      } finally {
        conectando = false
      }
    }
    async function iniciar() {
      s.equipos = await pedir('equipos')
      recibir(await pedir('estado', { anterior: s.estado?.combate?.id }), true)
      clearInterval(intervalo)
      intervalo = setInterval(actualizar, 15000)
    }
    function fallo(mensaje) {
      contenedor(
        '<div class="box"><p>' +
          UI.e(mensaje) +
          '</p>' +
          UI.boton('reintentar', 'Reintentar') +
          UI.boton('salir', 'Volver al acceso') +
          '<a href="#mas">Volver a Más</a></div>',
      )
    }
    async function despertar() {
      if (!activo()) return
      config = null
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
      while (activo() && Date.now() - espera < 100000) {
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
          }
        } catch {}
        if (activo()) await new Promise((ok) => setTimeout(ok, 2500))
      }
      clearTimeout(lento)
      if (!activo()) return
      if (!config) return fallo('El servidor sigue sin responder. Puedes reintentar o volver a Más.')
      if (sesion) await conectar()
      else pintar('acceso')
    }
    function leerEditor() {
      s.edicion.nombre = valor('nombre')
    }
    async function guardarEquipo() {
      const { id, equipos } = await pedir('guardar', s.edicion)
      s.equipos = equipos
      s.elegido = id
    }
    function orden(c) {
      if (c.fase === 'seleccion') return s.seleccion
      return [0, 1].map((i) => {
        const a = valor('accion' + i)
        if (!a) {
          if (c.fase === 'relevo' && c.lados[c.yo].faltan.includes(i))
            throw Error('Elige el relevo del puesto ' + (i ? 'derecho' : 'izquierdo') + '.')
          return null
        }
        const mega = !!input('mega' + i)?.checked
        return a[0] === 'c' ? { cambio: Number(a[1]) } : { mov: Number(a[1]), obj: Number(a[2]), mega }
      })
    }
    async function actuar(a, v) {
      const c = s.estado?.combate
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
        case 'salir':
          desconectar()
          if (config && sesion)
            try {
              await auth('logout?scope=local', {}, true)
            } catch {}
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
        case 'entrar':
        case 'unirse': {
          const equipo = Number(valor('equipo')) || null
          if (a === 'entrar' && valor('liga') === 'personalizado' && !equipo) {
            input('equipo').focus()
            return aviso('Elige un equipo guardado o abre Equipos para importar uno.')
          }
          const d =
            a === 'unirse'
              ? { codigo: v || valor('codigo'), equipo }
              : {
                  modo: valor('modo'),
                  liga: valor('liga'),
                  hoja: valor('hoja'),
                  bo: Number(valor('bo')),
                  equipo,
                  invitado: valor('invitado'),
                  seleccion: Number(valor('seleccion')),
                  turno: Number(valor('turno')),
                  duracion: Number(valor('duracion')),
                }
          recibir(await pedir('entrar', d), true)
          break
        }
        case 'cancelarSala':
          recibir(await pedir(a), true)
          break
        case 'elegir': {
          const n = Number(v)
          if (s.seleccion.includes(n)) s.seleccion = s.seleccion.filter((i) => i !== n)
          else if (s.seleccion.length < 4) s.seleccion.push(n)
          pintar()
          break
        }
        case 'confirmar':
        case 'anular':
          recibir(
            await pedir('orden', { id: c.id, version: c.version, orden: a === 'anular' ? null : orden(c) }),
            true,
          )
          break
        case 'rendir':
          if (confirm('¿Rendirte y perder toda la serie?')) recibir(await pedir(a, { id: c.id }), true)
          break
        case 'equipos':
          s.equipos = await pedir(a)
          pintar(a)
          break
        case 'nuevo':
        case 'editar':
          s.edicion =
            a === 'nuevo'
              ? { nombre: 'Mi equipo', datos: await pedir('generar') }
              : structuredClone(s.equipos.find((x) => x.id === Number(v)))
          // Equipos guardados antes del cambio a Pokémon reales: se proponen seis nuevos y se avisa.
          const antiguo = s.edicion.datos.some((x) => !s.cat.criaturas[x.nombre] || !Array.isArray(x.puntos))
          if (antiguo) s.edicion.datos = await pedir('generar')
          pintar('editor')
          if (antiguo) aviso('Este equipo usaba criaturas inventadas. Te proponemos seis Pokémon reales: cámbialos y guarda.')
          break
        case 'crearApp':
          // El creador de equipos es el mismo de la pestaña Equipos: allí se crea y aquí se usa.
          location.hash = '#equipo'
          break
        case 'usar':
          s.elegido = Number(v)
          pintar('jugar')
          break
        case 'deApp': {
          const t = app.equipos()[Number(v)]
          if (!t) break
          s.edicion = UI.aCombate(s.cat, t, app)
          try {
            const guardado = s.equipos.find(x => x.nombre === s.edicion.nombre &&
              JSON.stringify(x.datos) === JSON.stringify(s.edicion.datos))
            if (guardado) s.elegido = guardado.id
            else await guardarEquipo()
            pintar('jugar')
            aviso('Equipo seleccionado · ' + s.edicion.nombre)
          } catch (err) {
            pintar('editor')
            aviso('Revisa el equipo antes de guardarlo: ' + err.message)
          }
          break
        }
        case 'duplicar':
        case 'eliminar':
          if (a === 'eliminar' && !confirm('¿Eliminar este equipo?')) return
          await pedir(a, { id: Number(v) })
          return actuar('equipos')
        case 'importar': {
          let datos
          try {
            datos = JSON.parse(valor('texto'))
          } catch {
            throw Error('El texto debe ser un equipo JSON válido.')
          }
          s.edicion = { nombre: 'Importado', datos: await pedir('validar', { datos }) }
          pintar()
          break
        }
        case 'editarPokemon': {
          leerEditor()
          const i = Number(v)
          const equipo = s.edicion
          app.editar(s.cat, equipo.datos[i], mon => {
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
            await guardarEquipo()
            pintar('equipos')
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
          s.ranking = await pedir(
            'ranking',
            a === 'tabla' ? { liga: valor('liga'), mes: valor('mes') } : { liga: 'aleatorio' },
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
          s.rep = await pedir('repeticion', { id: v })
          // Empieza en la salida al campo: en la selección aún no hay nada que ver.
          s.paso = Math.max(0, s.rep.pasos.findIndex((x) => x.fase !== 'seleccion'))
          pintar(a)
          break
        case 'paso':
          s.paso = Math.max(0, Math.min(s.rep.pasos.length - 1, s.paso + Number(v)))
          pintar()
          break
      }
    }
    async function ejecutar(a, v) {
      if (ocupado) return
      ocupado = true
      if ($('#ar-aviso')) $('#ar-aviso').textContent = ''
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
      'submit',
      (ev) => {
        ev.preventDefault()
        ejecutar('acceso')
      },
      opciones,
    )
    raiz.addEventListener(
      'change',
      (ev) => {
        if (ev.target.name === 'modo') {
          const fijo = ev.target.value === 'clasificatorio'
          for (const k of ['seleccion', 'turno', 'duracion']) {
            const x = input(k)
            if (fijo) {
              x.value = x.defaultValue
              x.checked = x.defaultChecked
            }
            x.disabled = fijo
          }
        }
      },
      opciones,
    )
    despertar()
  }
  return { abrir, cerrar }
})()
