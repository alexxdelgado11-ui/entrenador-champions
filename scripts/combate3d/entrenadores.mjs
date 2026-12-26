// Entrenadores del combate 3D: el mismo dibujo que se elige en el perfil, ampliado con bordes limpios y con volumen. Así la foto y el del campo coinciden siempre.
// Uso: node entrenadores.mjs [--salida=carpeta] [nombres…]. Escribe combate3d/entrenadores/<nombre>.glb y lista.json. Fuente: play.pokemonshowdown.com/sprites/trainers.
import { doble, monta, pieza } from './volumen.mjs'
import sharp from 'sharp'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { avatares } from '../../combates/catalogo.mjs'
// No valen para estar de pie en su tarima: van sentados, tumbados, a cuatro patas o son varios a la vez.
// La lista es la misma que quita el selector del perfil (combates-ui.js).
const FUERA = new Set(readFileSync(new URL('../../combates-ui.js', import.meta.url), 'utf8').match(/AV_FUERA = new Set\('([^']*)'/)[1].split(' '))
const DESTINO = (process.argv.find((x) => x.startsWith('--salida='))?.slice(9) || new URL('../../combate3d/entrenadores', import.meta.url).pathname).replace(/\/?$/, '/'), CACHE = process.argv.find((x) => x.startsWith('--cache='))?.slice(8)
mkdirSync(DESTINO, { recursive: true }); const pedidos = process.argv.slice(2).filter((x) => !x.startsWith('--'))
const hechos = [], cola = (pedidos.length ? pedidos : avatares).filter((a) => !FUERA.has(a))
await Promise.all([1, 2, 3, 4].map(async () => { while (cola.length) { const a = cola.shift(); try {
  const f = CACHE && CACHE + '/' + a + '.png', b = f && existsSync(f) ? readFileSync(f) : Buffer.from(await (await fetch(`https://play.pokemonshowdown.com/sprites/trainers/${a}.png`)).arrayBuffer())
  const r = await sharp(b).ensureAlpha().trim({ threshold: 8 }).raw().toBuffer({ resolveWithObject: true }); let g = { d: r.data, w: r.info.width, h: r.info.height }; const alto = g.h; for (let i = 0; i < 3; i++) g = doble(g)
  const png = await sharp(g.d, { raw: { width: g.w, height: g.h, channels: 4 } }).blur(1.6).png().toBuffer(), sale = await monta([['cuerpo', await pieza(png, 288, 42, false, 0.13)]], { alto })
  writeFileSync(DESTINO + a + '.glb', sale); hechos.push(a)
} catch (e) { console.log(a, e.message) } } }))
console.log(hechos.length, 'entrenadores')
