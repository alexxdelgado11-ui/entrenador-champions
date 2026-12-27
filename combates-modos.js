// Los cuatro modos de Combates. Aquí solo se avisa pronto: el servidor vuelve a comprobarlo (fallosModo en combates/catalogo.mjs).
// Cada Pokémon llega como {nombre, tipos, mega}. Los tipos son los de antes de megaevolucionar.
const ModosArena = (() => {
  const MODOS = [
    ['personalizado', 'Normal', 'Con uno de tus equipos', 'espadas'],
    ['aleatorio', 'Aleatorio', 'Un equipo al azar para cada uno', 'cambio'],
    ['tipo', 'Un solo tipo', 'Los seis comparten un tipo', 'estado'],
    ['megas', 'Solo Megas', 'Los seis pueden megaevolucionar', 'forma'],
  ]
  const nombre = (liga) => MODOS.find((m) => m[0] === liga)?.[1] || liga
  // Tipos que tienen todos. Si no hay ninguno, el que más se repite.
  function comunes(mons) {
    if (!mons.length) return []
    const todos = mons[0].tipos.filter((t) => mons.every((m) => m.tipos.includes(t)))
    if (todos.length) return todos
    const veces = new Map()
    for (const m of mons) for (const t of m.tipos) veces.set(t, (veces.get(t) || 0) + 1)
    return [...veces].sort((a, b) => b[1] - a[1]).slice(0, 1).map((x) => x[0])
  }
  const T = (s, ...v) => (globalThis.IdiomaCombates ? IdiomaCombates.T(s, ...v) : s.reduce((a, b, i) => a + v[i - 1] + b))
  // Qué Pokémon no valen y por qué: [{i, t}].
  function fallos(liga, mons) {
    const mal = (vale, texto) => mons.flatMap((m, i) => (vale(m) ? [] : [{ i, t: texto(m.nombre) }]))
    if (liga === 'megas') return mal((m) => m.mega, (n) => T`${n} no puede megaevolucionar`)
    if (liga !== 'tipo' || !mons.length) return []
    const [tipo] = comunes(mons)
    return mal((m) => m.tipos.includes(tipo), (n) => T`${n} no es de tipo ${globalThis.IdiomaCombates?.nombre('T', tipo) || tipo}`)
  }
  // ¿Se puede añadir este Pokémon a los que ya hay? Lo usa el buscador al crear el equipo.
  function cabe(liga, otros, m) {
    if (liga === 'megas') return m.mega
    if (liga !== 'tipo' || !otros.length) return true
    return comunes(otros).some((t) => m.tipos.includes(t))
  }
  // Mientras sea false, nada del online público se enseña ni se puede pedir (combates-config.js).
  const PUBLICO = globalThis.COMBATES_PUBLICO === true
  return { PUBLICO, MODOS, nombre, comunes, fallos, cabe }
})()
