// Empaqueta en un solo archivo lo justo de three.js que usa el combate 3D. Uso: npm i && npm run motor
import { build } from 'esbuild'
import { readFileSync, statSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
const sale = new URL('../../combate3d/motor/three.js', import.meta.url).pathname
await build({ entryPoints: [new URL('three-entrada.js', import.meta.url).pathname], outfile: sale, bundle: true, minify: true, format: 'esm', target: 'es2020', legalComments: 'inline', banner: { js: '/* three.js (MIT, mrdoob y colaboradores) y meshoptimizer (MIT, Arseny Kapoulkine). Se genera con scripts/combate3d/motor.mjs; no se edita a mano. */' } })
console.log((statSync(sale).size / 1024).toFixed(0), 'KB,', (gzipSync(readFileSync(sale)).length / 1024).toFixed(0), 'KB comprimido')
