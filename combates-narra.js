// La narración de Combates. «explica» pasa cada línea del registro del servidor a una frase sencilla en español y
// «traducir» la lleva al idioma elegido: busca su patrón en FRASES y rellena la traducción de juego/combates-*.json.
const NarraArena = (() => {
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
    if ((m = t.match(/^Se acaba el tiempo y se elige solo · lado (\d)$/))) return 'Se acaba el tiempo: el juego elige por ' + lado(+m[1] - 1) + '.'
    if ((m = t.match(/^(.+) usa (.+)$/))) return m[1] + ' usa ' + m[2] + '.'
    if ((m = t.match(/^(.+) cae$/))) return m[1] + ' se debilita.'
    if ((m = t.match(/^(.+) es inmune$/))) return 'A ' + m[1] + ' no le afecta.'
    if ((m = t.match(/^Fallo frente a (.+)$/))) return 'El ataque falla contra ' + m[1] + '.'
    if ((m = t.match(/^(.+) activa (.+)$/))) return m[1] + ' usa su ' + m[2] + '.'
    if ((m = t.match(/^(.+) megaevoluciona en (.+)$/))) return m[1] + ' megaevoluciona en ' + m[2] + '.'
    if ((m = t.match(/^(.+) sufre (\S+)( por .+)?$/)) && SUFRE[m[2]]) return m[1] + ' ' + SUFRE[m[2]] + (m[3] || '') + '.'
    if ((m = t.match(/^(.+) queda afectado por stockpile(\d)$/))) return m[1] + ' acumula reservas (' + m[2] + ').'
    if (/ lado \d$/.test(t)) return t.replace(/ (del |al )?lado (\d)$/, (_, p, n) => ' (' + lado(+n - 1) + ')') + '.'
    return t + (/[.:!?]$/.test(t) ? '' : '.')
  }

  // Añade cuánto quita o cura (p.va, ver medirPasos en combates-ui.js). En los tuyos, PS y porcentaje; en los demás, solo porcentaje.
  function conCantidad(t, p) {
    if (!p.va) return t
    const { pct, ps, sube } = p.va,
      n = ps === null ? `un ${pct} % de sus PS` : `${ps} PS (${pct} %)`
    const m = p.k === 'daño' ? null : t.match(/^(.+) (pierde|gasta|recupera) (?:parte de sus )?PS( por .+)?\.$/)
    return m ? `${m[1]} ${m[2]} ${n}${m[3] || ''}.` : `${t} ${sube ? 'Recupera' : 'Pierde'} ${n}.`
  }

  // Huecos: P Pokémon, E efecto (ataque, objeto, habilidad o estado), S estadísticas, T tipos, Z lado del campo, G quién, J jugador, N número.
  // Va antes lo más concreto: gana el primer patrón que encaja.
  const FRASES = [
    'Salen al campo {P} y {P} ({G}).',
    'Salen al campo {P} e {P} ({G}).',
    'Sale al campo {P} ({G}).',
    '{P} es arrastrado al campo ({G}).',
    'Se acaba el tiempo: el juego elige por {G}.',
    '{P} se descubre.',
    '{P} cambia de sitio con su compañero.',
    '{P} recibe un golpe muy eficaz y es crítico.',
    '{P} recibe un golpe poco eficaz y es crítico.',
    '{P} recibe un golpe muy eficaz.',
    '{P} recibe un golpe poco eficaz.',
    '{P} recibe un golpe y es crítico.',
    '{P} recibe un golpe.',
    '{E}: gana {J}.',
    '{E}: empate.',
    '{E} se activa en {Z}.',
    'Se acaba {E} en {Z}.',
    '{P} usa su {E}.',
    '{P} usa {E} ({E}).',
    '{P} usa {E}.',
    '{P} se debilita.',
    'A {P} no le afecta.',
    '{P} es inmune por {E}.',
    'El ataque falla contra {P}.',
    '{P} megaevoluciona en {P}.',
    '{P} se quema por {E}.',
    '{P} se quema.',
    '{P} queda paralizado por {E}.',
    '{P} queda paralizado.',
    '{P} queda gravemente envenenado por {E}.',
    '{P} queda gravemente envenenado.',
    '{P} queda envenenado por {E}.',
    '{P} queda envenenado.',
    '{P} se duerme por {E}.',
    '{P} se duerme.',
    '{P} se congela por {E}.',
    '{P} se congela.',
    '{E} de {P} impide usar {E}.',
    '{P} no puede usar movimientos de sonido.',
    '{P} no puede usar un movimiento.',
    '{P} no puede usar el movimiento ({E}).',
    '{P} no puede usar {E} ({E}).',
    '{P} retrocede.',
    '{P} no puede actuar.',
    '{P} sigue dormido.',
    '{P} está congelado.',
    '{P} tiene que recargar.',
    '{P} tendrá que recargar.',
    '{P} no tiene PP.',
    '{P} está enamorado y no ataca.',
    '{P} pierde la concentración.',
    '{P} no puede activar su trampa.',
    '{P} holgazanea.',
    '{P} gasta parte de sus PS.',
    '{P} gasta un {N} % de sus PS.',
    '{P} gasta {N} PS ({N} %).',
    '{P} pierde un {N} % de sus PS por {E}.',
    '{P} pierde {N} PS ({N} %) por {E}.',
    '{P} recupera un {N} % de sus PS por {E}.',
    '{P} recupera {N} PS ({N} %) por {E}.',
    '{P} recupera un {N} % de sus PS.',
    '{P} recupera {N} PS ({N} %).',
    'Pierde un {N} % de sus PS.',
    'Pierde {N} PS ({N} %).',
    'Recupera un {N} % de sus PS.',
    'Recupera {N} PS ({N} %).',
    '{P} pierde PS por {E}.',
    '{P} recupera PS por {E}.',
    '{P} recupera PS.',
    '{P} reparte sus PS.',
    '{P} revive.',
    '{P} falla su ataque.',
    '¡K.O. de un golpe!',
    '{P} protege a su equipo.',
    '{E} protege a {P}.',
    '{P} evita que baje sus estadísticas por {E}.',
    '{P} evita que baje sus estadísticas.',
    '{P} evita que baje {S} por {E}.',
    '{P} evita que baje {S}.',
    '{P} ya tiene todos sus PS.',
    '{P} ya tiene un problema de estado.',
    '{P} no tiene PS suficientes para el sustituto.',
    '{P} ya tiene un sustituto.',
    '{P}: el movimiento falla.',
    'No hay objetivo.',
    'No pasa nada.',
    '{P} se cura de {E}.',
    'Se curan los problemas de estado del equipo.',
    '{S} de {P} no puede subir más.',
    '{S} de {P} no puede bajar más.',
    '{P} sube {S} al máximo.',
    '{P} sube {S} muchísimo.',
    '{P} sube {S} mucho.',
    '{P} baja {S} mucho.',
    '{P} sube {S}.',
    '{P} baja {S}.',
    'Se anulan todos los cambios de estadísticas.',
    'Se anulan los cambios de estadísticas de {P}.',
    'Cambian las estadísticas de {P}.',
    'El tiempo vuelve a la normalidad.',
    'El sol pega fuerte.',
    'Empieza a llover.',
    'Se levanta una tormenta de arena.',
    'Empieza a nevar.',
    'Soplan unas turbulencias misteriosas.',
    'El campo se cubre de hierba.',
    'Se electrifica el campo.',
    'El campo se vuelve muy raro.',
    'Una niebla cubre el campo.',
    'Se crea un Espacio Raro: los más lentos van primero.',
    'El Espacio Raro desaparece.',
    'Empieza {E}.',
    'El campo vuelve a la normalidad.',
    'Se acaba {E}.',
    'Quien ha oído el Canto Mortal caerá en tres turnos.',
    '{E} afecta a todo el campo.',
    'Se intercambian los efectos de cada lado.',
    '{P} copia {E}.',
    '{P} intercambia su objeto.',
    '{P} intercambia su habilidad.',
    '{P} reparte sus defensas.',
    '{P} reparte su fuerza.',
    '{P} intercambia su Velocidad.',
    '{P} intercambia su Ataque y su Defensa.',
    '{P} fija el blanco: su próximo ataque no fallará.',
    '{P} queda electrificado.',
    '{P} repite su movimiento.',
    '{P} actuará a continuación.',
    '{P} actuará en último lugar.',
    '{P} pierde PP.',
    '{P} hace sonar un cascabel.',
    '{P} deja el campo limpio.',
    '{P} es atacado por su propio objeto.',
    '{P} ataca con toda su fuerza.',
    '{P} ahora tiene {E}.',
    '{P} pierde su habilidad.',
    '{P} pierde su protección.',
    '{P} pierde {E}.',
    '{P} se lleva consigo a su rival.',
    '{P} lleva {E}.',
    '{P} consigue {E}.',
    '{P} come {E}.',
    '{P} se transforma en {P}.',
    '{P} cambia a {P}.',
    '{P}: cuenta atrás {N}.',
    '{P} ahora es de tipo {T}.',
    '{P} se queda sin tipo.',
    '{P} acumula reservas ({N}).',
    '{P} queda afectado por {E}.',
    '{P} ya no está afectado por {E}.',
    '{P} ya no está confuso.',
    '{P} ya no está enamorado.',
    '{P} está confuso.',
    '{P} cae en la Mofa.',
    '{P} crea un sustituto.',
    '{P} tiene que repetir movimiento (Otra Vez).',
    '{P} queda plantado.',
    '{P} tiene sueño.',
    '{P} se enamora.',
    '{P} sufre Tormento.',
    '{P} no puede curarse.',
    '{P} se concentra.',
    '{P} se anima.',
    '{P} queda en salazón.',
    '{P} prevé un ataque.',
    '{P} queda maldito.',
    '{P} echa raíces.',
    '{P} se rodea de agua.',
    '{P} deja de levitar.',
    '{P} levita.',
    '{P} se carga de energía.',
    '{P} sella movimientos.',
    '{P} absorbe el fuego.',
    '{P} no rinde al máximo.',
    '{P} ya rinde al máximo.',
    '{P} cae al suelo.',
    '{P} arma un alboroto.',
    '{P} se calma.',
    '{P} queda inmovilizado.',
    '{P} ya no puede retirarse.',
    '{P} se aligera.',
    '{P} queda cubierto de caramelo.',
    '{P} queda cubierto de alquitrán.',
    '{P}: su sustituto se rompe.',
    '{P} se libra de la Mofa.',
    '{P} ya puede cambiar de movimiento.',
    '{P} recupera su movimiento.',
    '{P} recibe el ataque previsto.',
    '{P} se libra de las Drenadoras.',
    '{P} ya puede curarse.',
    '{P} se libra del Tormento.',
    '{P} ya puede usar movimientos de sonido.',
    '{P} se quita el caramelo.',
    '{P} ya puede usar su objeto.',
    '{P} gasta sus reservas.',
    '{P} se protege del ataque.',
    '{P} se protege.',
    '{P} atrae la atención.',
    '{P} ayuda a su compañero.',
    '{P} ayuda a {P}.',
    'El sustituto de {P} recibe el golpe.',
    '{P} no puede escapar.',
    '{P} aguanta el golpe.',
    '{P} se prepara para aguantar.',
    '{P} quiere llevarse a su rival.',
    '{P} queda atrapado por {E}.',
    'Golpea {N} veces.',
    '{P} se prepara para {E}.',
    'Partida {N} · Elige dos titulares y dos reservas.',
    'Turno {N}.',
    'Turno {N}',
  ]
  const patrones = FRASES.map((f) => {
    const clases = []
    const re = f.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{([A-Z])\}/g, (_, k) => (clases.push(k), k === 'N' ? '(<?\\d+)' : k === 'Z' ? '(tu lado|el lado rival|el lado de .+?)' : '(.+?)'))
    return { re: new RegExp('^' + re + '$'), clases, clave: f.replace(/\{[A-Z]\}/g, '{}') }
  })
  const buscar = (t) => {
    for (const p of patrones) {
      const m = t.match(p.re)
      if (m) return { ...p, v: m.slice(1) }
    }
    return null
  }
  function traducir(t, c, { T, nom }) {
    // Un golpe lleva detrás otra frase con lo que ha quitado: se traduce cada una por su lado.
    const dos = t && t.match(/^(.+[.!]) ((?:Pierde|Recupera) (?:un <?\d+ %|\d+ PS) .+)$/)
    if (dos) return traducir(dos[1], c, { T, nom }) + ' ' + traducir(dos[2], c, { T, nom })
    const p = t && buscar(t)
    if (!p) return t && T([t])
    // «Máquina» es la IA: un apodo no puede llevar tilde.
    const jugador = (x) => (x === 'Máquina' ? T([x]) : x)
    const pokemon = (x) => {
      if (x.endsWith(' rival')) return T`${nom('P', x.slice(0, -6))} rival`
      const j = c?.yo < 0 && c.jugadores.find((y) => x.endsWith(' de ' + y.nombre))
      return j ? T`${nom('P', x.slice(0, -4 - j.nombre.length))} de ${jugador(j.nombre)}` : nom('P', x)
    }
    const efecto = (x) => {
      for (const k of ['M', 'A', 'I', 'P']) if (nom(k, x) !== x) return nom(k, x)
      return T([x])
    }
    const pone = {
      P: pokemon,
      E: efecto,
      S: (x) => x.split(' y ').map((y) => T([y])).join(', '),
      T: (x) => x.split('/').map((y) => nom('T', y)).join('/'),
      Z: (x) => (x.startsWith('el lado de ') ? T`el lado de ${jugador(x.slice(11))}` : T([x])),
      J: jugador,
      G: (x) => (['tu equipo', 'el rival'].includes(x) ? T([x]) : jugador(x)),
    }
    return T(p.clave.split('{}'), ...p.v.map((x, i) => (pone[p.clases[i]] || String)(x))).replace(/\u2063/g, '')
  }
  return { ladoDe, explica, conCantidad, traducir, buscar, FRASES }
})()
