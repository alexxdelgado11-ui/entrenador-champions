import test from 'node:test'
import assert from 'node:assert/strict'
import {conserva,clasificado,presencial,smogon} from './fuentes/origenes.mjs'
import {calcula,duplicados,paginas,ordena} from './fuentes/torneos.mjs'
import J from '../jugados.js'

test('Una caída, una fecha anterior o una respuesta extraña no sustituyen la última captura',async()=>{
 const avisos=[],viejo={fecha:'2026-12-29',n:100}
 for(const fn of [()=>{throw Error('HTTP 503')},()=>({fecha:'2026-12-01'}),()=>clasificado({},Date.now(),async()=>({}))]){
  assert.equal(await conserva('Dobles',viejo,fn,avisos),viejo)
 }
 assert.equal(avisos.length,3)
 assert.match(avisos[0],/Dobles.*503.*conserva/)
})
test('No reutilizar el corte ni la regulación equivocados',async()=>{
 assert.equal(await smogon('2026-11','M-D',async()=>'<a href="gen9championsvgc2026regmc-0.json">'),null)
 await assert.rejects(smogon('2026-11','M-C',async(u,j=true)=>j?{info:{}}:'<a href="gen9championsvgc2026regmc-0.json">'),/muestra/)
})
test('Una combinación desordenada y un código repetido no se publican dos veces',()=>{
 const check=duplicados([{regulacion:'M-D',autor:'Alex',codigo:'X123',equipo:'A @ Item\n\nB\n\nC\n\nD\n\nE\n\nF'}])
 assert.ok(check('M-D','ALEX','','FEDCBA'.split('')))
 assert.ok(check('M-D','Otro','x123','GHIJKL'.split('')))
 assert.ok(!check('M-E','Alex','','FEDCBA'.split('')))
})
test('La muestra del torneo no se reduce al deduplicar Copiar. Ganar pesa más',()=>{
 const mons=[...'ABCDEFG'].map(n=>({n}))
 const T=J.compacta({id:'a'.repeat(24),date:'2026-12-16',format:'M-D',name:'M-D'},null,
  Array.from({length:30},(_,i)=>({player:'p'+i,placing:i+1,decklist:[...(i?'ABCDEG':'ABCDEF')].map(name=>({name}))})))
 const r=calcula([T],[],{mons},Date.parse('2026-12-30')).regs['M-D']
 assert.equal(r.meta.n,30);assert.equal(r.equipos.length,2)
 const [,uso,peso]=r.meta.lista.find(x=>x[0]==='F')
 assert.ok(peso>uso);assert.equal(r.equipos[0].grado,0)
})
test('Agenda con hora de sede y enlace oficial',()=>{
 const t={country:'FR',when:'2027-01-03 15:00:00',city:'Paris',name:'Cup',pokemon_url:'https://events.pokemon.com/events/1234'}
 assert.equal(presencial(t).pais,'Francia')
 assert.throws(()=>presencial({...t,pokemon_url:'https://example.org/12345'}))
})
test('50 000 referencias sin imágenes ni fichas en el índice de apertura',()=>{
 const a=paginas(ordena(Array.from({length:50000},(_,i)=>({id:String(i),fecha:'2026-12-12',puesto:1,grado:1,nombres:[]})),[]))
 assert.equal(a[0].length,36);assert.ok(a.every(b=>b.length<=256))
 assert.equal(a.flat().length,50000)
})
