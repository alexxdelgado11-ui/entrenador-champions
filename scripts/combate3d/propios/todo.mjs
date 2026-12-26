// node todo.mjs carpeta-con-los-zip carpeta-de-salida [nombres…]   Abre cada ZIP (se llaman como su número en la web: 572474.zip) y lo convierte. Luego: node ../modelos.mjs --propios=carpeta-de-salida
// lista.json: Pokémon → [número del ZIP, qué archivo .dae si trae varias formas].
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const [zips, sal, ...solo] = process.argv.slice(2), aqui = (f) => fileURLToPath(new URL(f, import.meta.url)), L = JSON.parse(readFileSync(aqui('lista.json'))), ficha = (n) => n.toLowerCase().replace(/ /g, '-')
const cola = Object.entries(L).filter(([n, [id]]) => existsSync(`${zips}/${id}.zip`) && (solo.length ? solo.includes(n) : !existsSync(`${sal}/${ficha(n)}.glb`))); mkdirSync(sal, { recursive: true })
for (const id of new Set(cola.map((x) => x[1][0]))) {
  const d = `${sal}/abiertos/${id}`, z = `${zips}/${id}.zip`; if (existsSync(d)) continue
  // Solo dibujos y modelos, y nada que se salga de su carpeta.
  const raro = execFileSync('tar', ['-tf', z], { encoding: 'utf8' }).trim().split(/\r?\n/).find((x) => /(^|[\\/])\.\.([\\/]|$)|^[\\/]|^\w:/.test(x) || !/\/$|\.(png|dae|fbx|obj|mtl|txt|blend|tga|jpg|psd|glb|gltf|bin|smd|json|qc)$/i.test(x)); if (raro) { console.log(id, 'trae algo raro:', raro); continue }
  mkdirSync(d, { recursive: true }); execFileSync('tar', ['-xf', z, '-C', d])
}
await Promise.all([1, 2, 3, 4].map(async () => { while (cola.length) { const [n, [id, re]] = cola.shift(); await new Promise((ok) => spawn(process.execPath, [aqui('de-zip.mjs'), `${sal}/abiertos/${id}`, `${sal}/${ficha(n)}.glb`, ...(re ? ['--dae=' + re] : [])], { stdio: ['ignore', 'inherit', 'inherit'] }).on('close', ok)) } }))
