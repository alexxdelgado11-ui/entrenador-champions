// Guarda los modelos en el navegador (Cache Storage). No instala nada: se borra desde aquí o desde los ajustes del navegador.
// Cada modelo se pide por su huella (?v=): si no cambia, no se vuelve a descargar; al pasar del límite se borran los que más llevan sin usarse.
const CAJA = 'ec-3d-modelos', INDICE = 'ec-3d-indice'
const leer = () => { try { return JSON.parse(localStorage.getItem(INDICE)) || {} } catch { return {} } }
const escribir = (x) => { try { localStorage.setItem(INDICE, JSON.stringify(x)) } catch {} }
const abrir = async () => { try { return 'caches' in globalThis ? await caches.open(CAJA) : null } catch { return null } }

export const cuenta = { red: 0, guardados: 0, bajados: 0 }

// Devuelve los bytes de un modelo. avance(bytes) se llama mientras llega.
export async function pide(url, avance = () => {}) {
  const c = await abrir(), clave = new URL(url, location.href).href
  const ya = await c?.match(clave).catch(() => null)
  if (ya) {
    const b = await ya.arrayBuffer()
    if (b.byteLength) { cuenta.guardados++; apunta(clave, b.byteLength); avance(b.byteLength); return b }
  }
  const r = await fetch(url)
  if (!r.ok) throw new Error('No se pudo descargar ' + url)
  const trozos = []; let n = 0
  if (r.body?.getReader) { const l = r.body.getReader(); for (;;) { const { done, value } = await l.read(); if (done) break; trozos.push(value); n += value.length; avance(value.length) } }
  else { const b = new Uint8Array(await r.arrayBuffer()); trozos.push(b); n = b.length; avance(n) }
  const b = await new Blob(trozos).arrayBuffer()
  cuenta.red += n; cuenta.bajados++
  if (c) try { await c.put(clave, new Response(b.slice(0), { headers: { 'content-type': 'model/gltf-binary' } })); apunta(clave, n) } catch {} // sin sitio: se usa igual, sin guardar
  return b
}
const apunta = (k, p) => { const i = leer(); i[k] = { p, u: Date.now() }; escribir(i) }

// Deja lo guardado por debajo del límite. «enUso» no se toca nunca.
export async function recorta(limite, enUso = []) {
  const c = await abrir(); if (!c) return 0
  const i = leer(), fijo = new Set(enUso.map((u) => new URL(u, location.href).href))
  // Lo que haya en la caja y no esté apuntado también cuenta.
  for (const q of await c.keys()) if (!i[q.url]) i[q.url] = { p: (await (await c.match(q)).arrayBuffer()).byteLength, u: 0 }
  let total = Object.values(i).reduce((s, x) => s + x.p, 0), fuera = 0
  for (const [k, x] of Object.entries(i).sort((a, b) => a[1].u - b[1].u)) {
    if (total <= limite) break
    if (fijo.has(k)) continue
    await c.delete(k); delete i[k]; total -= x.p; fuera++
  }
  escribir(i)
  return fuera
}
export const ocupado = () => Object.values(leer()).reduce((s, x) => s + x.p, 0)
export async function borra() { try { await caches.delete(CAJA) } catch {} try { localStorage.removeItem(INDICE) } catch {} }
