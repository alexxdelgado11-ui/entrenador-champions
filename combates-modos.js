// Los cuatro modos de Combates. Aquí solo se avisa pronto: el servidor vuelve a comprobarlo (fallosModo en combates/catalogo.mjs).
// Cada Pokémon llega como {nombre, tipos, mega}. Los tipos son los de antes de megaevolucionar.
const ModosArena = (() => {
  const MODOS = [
    ['personalizado', 'Clasificatorio', 'Con uno de tus equipos', 'trofeo'],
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
  // Qué Pokémon no valen y por qué: [{i, t}].
  function fallos(liga, mons) {
    const mal = (vale, texto) => mons.flatMap((m, i) => (vale(m) ? [] : [{ i, t: m.nombre + ' ' + texto }]))
    if (liga === 'megas') return mal((m) => m.mega, 'no puede megaevolucionar')
    if (liga !== 'tipo' || !mons.length) return []
    const [tipo] = comunes(mons)
    return mal((m) => m.tipos.includes(tipo), 'no es de tipo ' + tipo)
  }
  // ¿Se puede añadir este Pokémon a los que ya hay? Lo usa el buscador al crear el equipo.
  function cabe(liga, otros, m) {
    if (liga === 'megas') return m.mega
    if (liga !== 'tipo' || !otros.length) return true
    return comunes(otros).some((t) => m.tipos.includes(t))
  }
  return { MODOS, nombre, comunes, fallos, cabe }
})()
