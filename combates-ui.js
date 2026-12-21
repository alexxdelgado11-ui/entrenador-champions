const VistaArena = (() => {
  const e = (x) =>
    String(x ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    )
  const boton = (accion, texto, valor = '', extra = '') =>
    `<button type="button" data-accion="${accion}" data-valor="${e(valor)}" ${extra}>${e(texto)}</button>`
  const go = (a, n, v = '') => boton(a, n, v, 'class="go"')
  const opciones = (lista, valor) =>
    lista
      .map((x) => {
        const [v, n] = Array.isArray(x) ? x : [x, x]
        return `<option value="${e(v)}" ${v === valor ? 'selected' : ''}>${e(n)}</option>`
      })
      .join('')
  const select = (k, n, lista, v) => `<label>${n}<select name="${k}">${opciones(lista, v)}</select></label>`
  const campo = (k, n, v = '', attr = '') =>
    `<label>${n}<input name="${k}" value="${e(v)}" ${attr}></label>`
  const caja = (h) => '<div class="box">' + h + '</div>'
  const fila = (h) => '<div class="ar-fila">' + h + '</div>'
  const grupo = (h) => '<div class="ar-rejilla">' + h + '</div>'
  const info = (titulo, h, abierto = false) =>
    `<details ${abierto ? 'open' : ''}><summary>${e(titulo)}</summary><div class="ar-lista">${h}</div></details>`
  const persona = (u) => u.avatar + ' ' + u.nombre + (u.conectado ? ' · en línea' : ' · sin conexión')
  const ligas = [
    ['aleatorio', 'Aleatorios'],
    ['personalizado', 'Mis equipos'],
  ]
  const menu = [
    ['jugar', 'Jugar'],
    ['equipos', 'Equipos'],
    ['clasificacion', 'Top 100'],
    ['social', 'Amigos'],
    ['perfil', 'Perfil'],
    ['ver', 'Espectador'],
  ]
  const claves = ['PS', 'Ataque', 'Defensa', 'At. esp.', 'Def. esp.', 'Velocidad']
  function carga(titulo, detalle) {
    return `<div class="box ar-carga" role="status"><progress aria-label="Conectando"></progress><h3>${e(titulo)}</h3><p>${e(detalle)}</p><span id="ar-espera"></span><a href="#mas">Volver a Más</a></div>`
  }
  function entrada() {
    return caja(`<h3>Accede para jugar</h3><p>Tu cuenta de Combates es independiente de los equipos que ya tienes en el navegador.</p>
   <form id="ar-acceso" class="ar-lista">${campo('email', 'Correo electrónico', '', 'type="email" autocomplete="email" required')}${campo('clave', 'Contraseña', '', 'type="password" minlength="10" maxlength="128" autocomplete="current-password" required')}
   <button class="go" type="submit">Iniciar sesión</button>${boton('registro', 'Crear cuenta')}</form>
   <small>Al registrarte usa una contraseña nueva de al menos 10 caracteres. <a href="privacidad.html">Privacidad</a></small>`)
  }
  function alta(s) {
    return caja(
      '<h3>Tu perfil público</h3><p>Usa un apodo, sin datos personales.</p>' +
        campo('nombre', 'Nombre de usuario', '', 'maxlength="20" autocomplete="off"') +
        select('avatar', 'Avatar', s.cat.avatares) +
        go('alta', 'Guardar perfil') +
        boton('salir', 'Cerrar sesión'),
    )
  }
  function portada(s) {
    const { sala, invitaciones } = s.estado
    if (sala)
      return caja(`<h3>${sala.codigo ? 'Sala privada' : 'Buscando rival por Elo…'}</h3>
   <p>${e(sala.modo)} · ${e(sala.liga)} · ${sala.reglas.hoja} · BO${sala.reglas.bo}</p>
   ${sala.codigo ? '<strong>Código ' + e(sala.codigo) + '</strong>' : ''}<p>Caduca en <span data-fin="${sala.caduca}"></span></p>${boton('cancelarSala', 'Cancelar búsqueda')}`)
    const equipos = [['', 'Elige un equipo'], ...s.equipos.map((x) => [x.id, x.nombre])]
    return grupo(
      caja(`<h3>Nuevo combate</h3><p>Dobles · Nivel 50 · Elige cuatro de seis</p>
   ${select(
     'modo',
     'Modalidad',
     [
       ['ia', 'Contra la IA'],
       ['clasificatorio', 'Clasificatorio'],
       ['amistoso', 'Amistoso'],
       ['privado', 'Sala privada'],
     ],
     s.desafio ? 'privado' : 'ia',
   )}
   ${select('liga', 'Equipo', ligas)}
   ${select('equipo', 'Equipo guardado para partidas personalizadas', equipos)}
   ${!s.equipos.length ? boton('equipos', 'Crear mi primer equipo') : ''}
   <div class="ar-duo">${select('hoja', 'Hoja rival', [
     ['OTS', 'Abierta · OTS'],
     ['CTS', 'Cerrada · CTS'],
   ])}${select('bo', 'Serie', [
     [1, 'Una · BO1'],
     [3, 'Al mejor de 3'],
   ])}</div>
   ${info(
     'Reglas y tiempos',
     `<small>En clasificatorio se aplican los valores iniciales. En amistoso debes coincidir con las reglas de tu rival.</small>
    ${campo('seleccion', 'Selección en segundos', 90, 'type="number" min="10" max="300"')}${campo('turno', 'Turno en segundos', 60, 'type="number" min="10" max="300"')}${campo('duracion', 'Partida en segundos', 1200, 'type="number" min="60" max="3600"')}
    <label class="ar-fila"><input type="checkbox" name="transformacion" checked>Una transformación por jugador</label>`,
   )}
   ${campo('invitado', 'Amigo invitado (solo sala privada)', s.desafio || '', 'maxlength="20"')}
   ${go('entrar', 'Jugar')}`) +
        caja(`<h3>Unirse a una sala</h3><p>Para equipos personalizados elige primero tu equipo guardado.</p>
    ${campo('codigo', 'Código privado', '', 'maxlength="12"')}${boton('unirse', 'Unirme con código')}
    ${invitaciones.map((x) => boton('unirse', x.de + ' te invita · ' + x.liga + ' · BO' + x.reglas.bo + ' · ' + x.reglas.hoja, x.codigo)).join('')}
    ${guia(s.cat)}`),
    )
  }
  function guia(cat) {
    const definiciones = (tabla) =>
      Object.entries(tabla)
        .map(([k, v]) => '<p><b>' + e(k) + '</b> · ' + e(v) + '</p>')
        .join('')
    return info(
      'Cómo jugar y tabla de tipos',
      `<p>Selecciona en orden dos titulares y dos reservas. Cada turno elige una acción por titular. Los cambios van primero, después cuentan la prioridad y la velocidad. Los empates se sortean.</p>
   <p>La transformación cambia el tipo hasta el final de la partida. Amparo pierde fiabilidad si lo repites. Sol y lluvia potencian Brasa y Marea respectivamente, y debilitan el otro tipo. Pradera cura y Carga potencia Rayo. Duran cinco turnos.</p>
   <p>El veneno resta 1/8 de PS por turno. La quemadura resta 1/16 y reduce a la mitad el daño físico. La parálisis reduce la velocidad a la mitad y puede impedir actuar.</p>
   ${Object.entries(cat.tabla)
     .map(
       ([k, [f, r, i]]) =>
         '<p><b>' +
         k +
         '</b> · ×2 ' +
         f.join(', ') +
         ' · ×½ ' +
         r.join(', ') +
         (i.length ? ' · ×0 ' + i.join(', ') : '') +
         '</p>',
     )
     .join('')}
   ${info('Habilidades', definiciones(cat.habilidades))}${info('Objetos', definiciones(cat.objetos))}`,
    )
  }
  function editor(s) {
    const { datos, nombre, id } = s.edicion
    return caja(
      campo('nombre', 'Nombre del equipo', nombre, 'maxlength="40"') +
        grupo(
          datos
            .map((x, i) => {
              const c = s.cat.criaturas[x.nombre]
              const vector = (k, max) =>
                `<b>${k.toUpperCase()} · ${x[k].reduce((a, b) => a + b)}</b><div class="ar-estadisticas">${claves.map((n, j) => campo(k + i + '-' + j, n, x[k][j], `type="number" min="0" max="${max}"`)).join('')}</div>`
              return info(
                i + 1 + ' · ' + x.nombre + ' · ' + c.tipo,
                select('especie' + i, 'Especie', Object.keys(s.cat.criaturas), x.nombre) +
                  select('habilidad' + i, 'Habilidad', c.habilidades, x.habilidad) +
                  select('objeto' + i, 'Objeto', Object.keys(s.cat.objetos), x.objeto) +
                  select(
                    'naturaleza' + i,
                    'Naturaleza',
                    Object.entries(s.cat.naturalezas).map(([n, [a, b]]) => [
                      n,
                      n + (a ? ' +' + claves[a] + ' −' + claves[b] : ''),
                    ]),
                    x.naturaleza,
                  ) +
                  select('forma' + i, 'Transformación', s.cat.tipos, x.forma) +
                  x.movs
                    .map((m, j) => select('mov' + i + '-' + j, 'Movimiento ' + (j + 1), c.movimientos, m))
                    .join('') +
                  vector('ev', 252) +
                  vector('iv', 31),
                s.abierto === i,
              )
            })
            .join(''),
        ) +
        fila(
          boton('validar', 'Validar') +
            boton('guardar', id ? 'Guardar cambios' : 'Guardar equipo') +
            boton('equipos', 'Volver'),
        ) +
        '<label>Texto del equipo<textarea name="texto" spellcheck="false"></textarea></label>' +
        fila(boton('exportar', 'Exportar a texto') + boton('importar', 'Importar texto')) +
        guia(s.cat),
    )
  }
  function equipos(s) {
    return caja(
      '<h3>Mis equipos de Combates</h3><p>Empieza con seis criaturas compatibles y edita los puestos que quieras. Puedes importar texto desde el editor.</p>' +
        go('nuevo', 'Crear equipo') +
        s.equipos
          .map((x) =>
            info(
              x.nombre,
              x.datos.map((d) => e(d.nombre)).join(' · ') +
                fila(
                  boton('editar', 'Editar', x.id) +
                    boton('duplicar', 'Duplicar', x.id) +
                    boton('eliminar', 'Eliminar', x.id),
                ),
            ),
          )
          .join(''),
    )
  }
  function social(s) {
    return caja(
      campo('rival', 'Nombre de usuario') +
        fila(boton('amistad', 'Solicitar amistad') + boton('buscar', 'Ver perfil')) +
        s.amigos
          .map(
            (u) =>
              '<b>' +
              e(persona(u)) +
              '</b>' +
              fila(
                boton('perfil', 'Ver perfil', u.nombre) +
                  (u.estado === 'amigos'
                    ? boton('desafio', 'Desafiar', u.nombre)
                    : u.estado === 'recibida'
                      ? boton('amistad', 'Aceptar', u.nombre)
                      : 'Solicitud enviada') +
                  boton('quitar', u.estado === 'amigos' ? 'Quitar' : 'Cancelar', u.nombre),
              ),
          )
          .join(''),
    )
  }
  function balance(f) {
    return `${f.victorias} victorias · ${f.derrotas} derrotas · ${f.empates} empates · ${f.porcentaje} %`
  }
  function perfil(s) {
    const p = s.perfil
    return caja(
      `<h3>${e(persona(p))}</h3><p>${balance(p)}</p>` +
        p.ligas
          .map(
            (l) =>
              `<p>${l.insignia} ${l.liga} · ${l.elo} Elo · ${l.puesto ? 'Puesto ' + l.puesto : 'Sin clasificar'}</p>`,
          )
          .join('') +
        (p.nombre === s.estado.yo.nombre
          ? select('avatar', 'Avatar', s.cat.avatares, p.avatar) + boton('avatar', 'Cambiar avatar')
          : '') +
        '<h3>Últimos combates</h3>' +
        p.historial
          .map((h) =>
            fila(
              e(
                new Date(h.fecha).toLocaleDateString('es') +
                  ' · ' +
                  h.resultado +
                  ' ante ' +
                  h.rival +
                  ' · ' +
                  h.modo +
                  ' · ' +
                  h.liga,
              ) + (h.id ? boton('repeticion', 'Ver repetición', h.id) : ''),
            ),
          )
          .join(''),
    )
  }
  function clasificacion(s) {
    const r = s.ranking
    return caja(
      '<h3>Clasificación mundial</h3>' +
        select('liga', 'Liga', ligas, r.liga) +
        select('mes', 'Temporada', r.temporadas, r.mes) +
        boton('tabla', 'Consultar') +
        `<strong>Tu posición · ${r.yo.puesto ?? 'Sin clasificar'} · ${r.yo.elo} Elo ${r.yo.insignia}</strong>` +
        (r.top
          .map(
            (f) =>
              `<div class="ar-elo"><b>${f.puesto}. ${f.insignia} ${f.avatar} ${e(f.nombre)} · ${f.elo} Elo</b><p>${balance(f)} · Racha ${f.racha}</p>${boton('perfil', 'Perfil', f.nombre)}</div>`,
          )
          .join('') || '<p>Aún no hay resultados en esta liga.</p>'),
    )
  }
  function ver(s) {
    return caja(
      '<h3>Combates en directo</h3>' +
        campo('espectador', 'Identificador del combate') +
        boton('observar', 'Ver con identificador') +
        s.directos.map((x) => boton('observar', x.a + ' contra ' + x.b + ' · ' + x.liga, x.id)).join('') +
        boton('ver', 'Actualizar lista'),
    )
  }
  function ficha(x) {
    const m = Object.entries(x.mod || {}).map(([k, v]) => (claves[k] || k) + ' ' + (v > 0 ? '+' : '') + v)
    return `<div class="ar-campo"><b>${e(x.nombre)} · ${e(x.tipo)}</b>
    ${x.vida === undefined ? '' : `<div class="ar-barra"><i style="width:${x.vida}%"></i></div><span>${x.stats ? x.ps + '/' + x.stats[0] + ' PS · ' : ''}${x.vida}% ${e(x.estado)} ${x.transformado ? ' · Transformación' : ''}</span>`}
    <small>${e(m.join(' · '))}</small></div>`
  }
  function hoja(s, titulo) {
    return info(
      titulo,
      s.equipo
        .map(
          (
            x,
          ) => `<div class="ar-cuadro">${ficha(x)}<small>${e([x.objeto, x.habilidad, x.forma && 'Forma ' + x.forma].filter(Boolean).join(' · '))}</small>
   ${x.movs ? '<span>' + e(x.movs.join(' · ')) + '</span>' : ''}
   ${x.stats ? '<small>' + x.naturaleza + ' · ' + x.stats.join(' / ') + '</small>' : ''}</div>`,
        )
        .join(''),
    )
  }
  function acciones(c, s) {
    if (c.yo < 0 || ['entre', 'fin'].includes(c.fase)) return ''
    const propio = c.lados[c.yo],
      rival = c.lados[1 - c.yo]
    if (c.confirmado)
      return caja(
        '<p>Esperando al rival…</p>' +
          (c.fase === 'relevo' && !propio.faltan.length ? '' : boton('anular', 'Cancelar decisión')),
      )
    if (c.fase === 'seleccion')
      return caja(
        '<h3>Elige cuatro en orden · ' +
          s.seleccion.length +
          '/4</h3><p>Las dos primeras salen al campo.</p><div class="ar-duo">' +
          propio.equipo
            .map((x, i) => {
              const n = s.seleccion.indexOf(i)
              return boton(
                'elegir',
                (n >= 0 ? n + 1 + '. ' : '') + x.nombre + ' · ' + x.tipo,
                i,
                'aria-pressed="' + (n >= 0) + '"',
              )
            })
            .join('') +
          '</div>' +
          go('confirmar', 'Confirmar selección'),
      )
    const reserva = propio.banco.map((n) => [
      'c' + n,
      'Cambiar a ' + propio.equipo[n].nombre + ' · ' + propio.equipo[n].vida + '%',
    ])
    return caja(
      grupo(
        propio.campo
          .map((n, i) => {
            if (c.fase === 'relevo')
              return propio.faltan.includes(i)
                ? select('accion' + i, 'Relevo ' + (i + 1), [['', 'Elige reserva'], ...reserva])
                : ''
            if (n === null) return ''
            const x = propio.equipo[n]
            const movs = x.movs.flatMap((m, j) => {
              const a = s.cat.movimientos[m],
                aliado = a.objetivo === 'aliado'
              if (!aliado && a.objetivo !== 'rival') return [['m' + j, m + ' · ' + a.objetivo]]
              const lado = aliado ? propio : rival
              return lado.campo.flatMap((p, k) =>
                p === null ? [] : [['m' + j + k, m + ' → ' + lado.equipo[p].nombre]],
              )
            })
            return (
              '<div class="ar-cuadro">' +
              select('accion' + i, x.nombre, [['', 'Elige acción'], ...movs, ...reserva]) +
              (c.reglas.transformacion && !propio.usada
                ? '<label class="ar-fila"><input name="forma' +
                  i +
                  '" type="checkbox">Transformar · ' +
                  x.forma +
                  '</label>'
                : '') +
              info(
                'Detalles de movimientos',
                x.movs
                  .map((m) => {
                    const a = s.cat.movimientos[m]
                    return (
                      '<small>' +
                      e(m) +
                      ' · ' +
                      a.clase +
                      ' · ' +
                      (a.efecto || 'Potencia ' + a.potencia) +
                      ' · ' +
                      a.precision +
                      ' % · Prioridad ' +
                      a.prioridad +
                      '</small>'
                    )
                  })
                  .join(''),
              ) +
              '</div>'
            )
          })
          .join(''),
      ) + go('confirmar', c.fase === 'relevo' ? 'Confirmar relevos' : 'Confirmar turno'),
    )
  }
  function combate(c, s, repeticion = false) {
    const { jugadores: j, marcador: m, lados: l, reglas: r } = c
    const nombres = j.map((x) => x.nombre)
    const fase = {
      seleccion: 'Selección',
      relevo: 'Relevos',
      turno: 'Turno ' + c.turno,
      entre: 'Siguiente partida',
      fin: c.ganador == null ? 'Empate' : 'Gana ' + nombres[c.ganador],
    }[c.fase]
    return `<h3>${e(nombres[0])} ${m[0]} – ${m[1]} ${e(nombres[1])}</h3>
   <div class="ar-fila"><b>${e(fase)}</b> · Partida ${c.partida} · BO${r.bo} · ${r.hoja}
   ${!repeticion && c.limite ? '<span class="ar-tiempo" data-fin="' + c.limite + '"></span>' : ''}
   ${c.yo >= 0 ? ' · Eres ' + e(j[c.yo].nombre) : ' · Espectador'}</div>
   ${[c.clima, c.terreno]
     .filter(Boolean)
     .map((x) => '<span>' + e(x.nombre) + ' · ' + x.restan + ' turnos</span>')
     .join('')}
   ${c.fase === 'seleccion' ? '' : grupo(l.map((lado, i) => '<div class="ar-cuadro"><b>' + e(nombres[i]) + '</b><div class="ar-duo">' + lado.campo.map((n) => (n === null ? '<div>Sin titular</div>' : ficha(lado.equipo[n]))).join('') + '</div></div>').join(''))}
   ${grupo(l.map((lado, i) => hoja(lado, 'Equipo de ' + nombres[i])).join(''))}
   ${acciones(c, s)}
   <div class="ar-log">${c.log.map((t) => '<p>' + e(t) + '</p>').join('')}</div>
   ${
     repeticion
       ? ''
       : c.fase === 'fin'
         ? go('volver', 'Volver a la sala') + boton('repeticion', 'Ver repetición', c.id)
         : c.yo < 0
           ? boton('volver', 'Dejar de observar')
           : info(
               'Tiempo, espectador y rendición',
               '<p>Tiempo de partida <span data-fin="' +
                 c.fin +
                 '"></span></p><p>Comparte este identificador solo con quien pueda observar</p><code>' +
                 e(c.id) +
                 '</code>' +
                 boton('rendir', 'Rendirme'),
             )
   }
   ${guia(s.cat)}`
  }
  function pintar(s) {
    if (s.pagina === 'acceso') return entrada()
    if (s.pagina === 'alta') return alta(s)
    if (s.pagina === 'combate') return combate(s.estado.combate, s)
    if (s.pagina === 'observar') return combate(s.vista, s)
    if (s.pagina === 'repeticion') {
      const { pasos, jugadores } = s.rep
      return (
        fila(
          boton('paso', 'Anterior', -1) +
            (s.paso + 1) +
            ' / ' +
            pasos.length +
            boton('paso', 'Siguiente', 1) +
            boton('volver', 'Salir'),
        ) + combate({ ...pasos[s.paso], jugadores }, s, true)
      )
    }
    return (
      fila('<b>' + e(persona(s.estado.yo)) + '</b>' + boton('salir', 'Cerrar sesión')) +
      fila(
        menu
          .map(([a, n]) =>
            boton(
              a,
              n + (a === 'social' && s.estado.solicitudes ? ' (' + s.estado.solicitudes + ')' : ''),
              '',
              'aria-pressed="' + (s.pagina === a) + '"',
            ),
          )
          .join(''),
      ) +
      { jugar: portada, equipos, editor, social, clasificacion, perfil, ver }[s.pagina](s)
    )
  }
  return { pintar, carga, boton, e }
})()
