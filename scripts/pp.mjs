// Los PP máximos de cada movimiento en Pokémon Champions, para que el panel avise de los que le quedan al rival. Escribe juego/pp.json.
// Salen del simulador de combates/showdown-md (reglas de Champions). Se repite solo si cambia el simulador. Uso: node scripts/pp.mjs
// Cada movimiento es [PP máximos, a quién apunta]: 0 a nadie del otro lado, 1 a un rival, 2 a todos. Lo segundo hace falta para Presión
import fs from 'node:fs';
import {createRequire} from 'node:module';
const pide=createRequire(import.meta.url),{Dex}=pide('../combates/showdown-md/sim/dex.js'),D=JSON.parse(fs.readFileSync(new URL('../juego/datos.json',import.meta.url))),dex=Dex.mod('champions'),{Scripts}=pide('../combates/showdown-md/data/mods/champions/scripts.js');
const M=Object.fromEntries(Object.keys(D.moves).map(k=>{const m=dex.moves.get(k);if(!m.exists)throw Error('Falta '+k);const a=m.pressureTarget||m.target;return [k,[Scripts.calculatePP(m,3),/^(all|foeSide|allAdjacent|allAdjacentFoes)$/.test(a)?2:/^(normal|any|adjacentFoe|randomNormal|scripted)$/.test(a)?1:0]]}));
fs.writeFileSync(new URL('../juego/pp.json',import.meta.url),JSON.stringify(M)+'\n');console.log(Object.keys(M).length+' movimientos')
