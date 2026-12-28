// Escribe aquí solo el origen público HTTPS de Render, sin barra final.
// El online público (buscar rival, puntos, Top 100 y jugadores en línea) está guardado para más adelante: con true vuelve a verse.
window.COMBATES_PUBLICO = false
window.SERVIDOR_COMBATES = 'https://entrenador-combates.onrender.com'
// Con true, Combates enseña «Próximamente» y se esconden sus botones. Para abrirlo, pon false y sube el ?v= de este archivo en index.html.
window.COMBATES_CERRADOS = false
// Prueba privada mientras está cerrado: quien abre la página con ?prueba=CLAVE lo ve abierto en ese navegador, y nadie más.
// Aquí solo está la huella de la clave, no la clave. Vacía, no hay prueba. Al abrir Combates a todos, esto deja de usarse.
window.HUELLA_PRUEBA = '1m0c4qlhl4h'
;(() => {
  if (!window.COMBATES_CERRADOS || !window.HUELLA_PRUEBA) return
  const huella = (t) => {
    let a = 0xdeadbeef, b = 0x41c6ce57
    for (const c of t) (a = Math.imul(a ^ c.charCodeAt(0), 2654435761)), (b = Math.imul(b ^ c.charCodeAt(0), 1597334677))
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36)
  }
  try {
    const q = new URLSearchParams(location.search).get('prueba')
    if (q) localStorage.setItem('ec-prueba', q), history.replaceState(history.state, '', location.pathname + location.hash)
    const k = localStorage.getItem('ec-prueba')
    if (k && huella(k) === window.HUELLA_PRUEBA) (window.COMBATES_CERRADOS = false), (window.CLAVE_PRUEBA = k)
  } catch {}
})()
