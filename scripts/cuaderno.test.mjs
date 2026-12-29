// node --test scripts/cuaderno.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {balance,cruces,parejas,validar,showdown,urlReplay,ficha} from '../cuaderno/modelo.mjs'
import {lector} from '../cuaderno/lectura.mjs'
import {idiomas,textos} from '../cuaderno/idiomas.mjs'

const url='https://replay.pokemonshowdown.com/gen9vgc-1234'
const log=`|t:|1798212000
|player|p1|A
|player|p2|B
|poke|p1|Sylveon, L50|
|poke|p2|Gengar, L50|
|poke|p2|Raichu, L50|
|start
|switch|p1a: Nick|Sylveon, L50
|switch|p2a: Ghost|Gengar, L50
|switch|p2b: Mouse|Raichu, L50
|turn|1
|-mega|p2a: Ghost|Gengar|Gengarite
|move|p1a: Nick|Trick Room|p1a: Nick
|switch|p2a: X|Rotom, L50
|win|B`
const g=showdown({log},url,'',['Raichu','Gengar'])
test('Showdown distingue lado, motes, fecha, plan observado y reservas ocultas',()=>{
 assert.deepEqual(g.lead,['Gengar','Raichu'])
 assert.deepEqual(g.back,['Rotom'])
 assert.equal(g.result,'G')
 assert.equal(g.type,'tr')
 assert.equal(g.mega,'Gengar')
 assert.match(g.date,/^2026-12-/)
 assert.throws(()=>showdown({log},url,'',[]),/alias/)
 assert.equal(showdown({log},url,'A',[]).result,'P')
 assert.equal(urlReplay(url+'.json?foo=1'),url)
 assert.equal(urlReplay(url.replace('replay.pokemonshowdown.com','psim.us/r')),url)
 assert.throws(()=>urlReplay(url.replace('.com','.com.evil')))
})
test('Partidas pendientes fuera del denominador, parejas sin orden',()=>{
 const list=[g,{...g,lead:[...g.lead].reverse(),result:'P'},{...g,result:''},{...g,result:'E'}]
 assert.deepEqual(balance(list),{n:3,w:1,loss:1,p:1/3,uses:4})
 assert.equal(parejas(list).length,1)
 assert.equal(cruces(list)[0].best.n,3)
 assert.equal(balance([]).p,null)
})
test('Solo archiva al terminar y conserva los dos iniciales aunque cambien',()=>{
 const rows=[],observe=lector(x=>rows.push(x))
 const lado={campo:[3,0],equipo:['A','B','C','D'].map(nombre=>({nombre})),elegidos:[3,0,2,1]}
 const c={id:'uno',partida:1,turno:1,yo:1,fase:'turno',lados:[lado,lado],jugadores:[{nombre:'A'},{nombre:'B'}]}
 const send=()=>observe({pagina:'combate',estado:{combate:c}})
 send()
 assert.equal(rows.length,0)
 Object.assign(lado,{campo:[1,2],elegidos:[1,2,3,0]})
 lado.equipo[3].mega=true
 c.partidas=[{n:1,ganador:1}]
 c.fase='entre';send();send()
 assert.equal(rows.length,1)
 assert.deepEqual(rows[0].lead,['D','A'])
 assert.deepEqual(rows[0].back,['B','C'])
 assert.equal(rows[0].mega,'D')
 c.partida=2;c.fase='fin';c.partidas.push({n:2,ganador:0});send()
 assert.equal(rows[1].result,'P')
 assert.deepEqual(rows[1].lead,[])
})
test('OBS conserva daños, notas, resultado corregido y ausencias',()=>{
 const model=runInNewContext(readFileSync(new URL('../coach-modelo.js',import.meta.url),'utf8')+';CoachModelo')
 const p={yo:[{s:'Raichu'}],riv:[{s:'Gengar'}],tu:[],ev:[{t:1,w:0,q:'m',d:[[10,90,30]]}],res:'G'}
 const game=ficha({id:'m',p,ori:'lector',corr:[{c:'res',v:'P'}],nota:'prueba'},null,model,{})
 assert.equal(game.source,'obs')
 assert.equal(game.result,'P')
 assert.equal(game.notes,'prueba')
 assert.equal(game.damage[0][4],30)
 assert.equal(game.mega,'')
 assert.equal(game.lead.length,0)
})
test('Copia completa y sin identificadores duplicados',()=>{
 const x={format:'ec-book-1',team:{id:'a',name:'A',mons:[{s:'Gengar'}]},games:[g],plans:[{id:'p',type:'tr',turn:'a',lead:g.lead}]}
 assert.deepEqual(validar(JSON.parse(JSON.stringify(x))),x)
 assert.throws(()=>validar({...x,games:[g,g]}))
 assert.throws(()=>validar({}))
})
test('Nueve idiomas completos',()=>{
 assert.equal(idiomas.length,9)
 for(const lang of idiomas)assert.ok(Object.values(textos(lang)).every(Boolean),lang)
})
