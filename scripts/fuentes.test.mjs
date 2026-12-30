import test from 'node:test'
import assert from 'node:assert/strict'
import {conserva,clasificado,presencial,smogon} from './fuentes/origenes.mjs'
import {calcula,duplicados,paginas,ordena,buscador} from './fuentes/torneos.mjs'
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
 const a=paginas(ordena(Array.from({length:50000},(_,i)=>({autor:'Entrenador'+i,id:String(i),fecha:'2026-12-12',puesto:1,grado:1,nombres:[]})),[]))
 assert.equal(a[0].length,36);assert.ok(a.every(b=>b.length<=256))
 assert.equal(a.flat().length,50000)
 const indice=buscador(a,a.map((_,i)=>String(i)))
 assert.equal(Object.values(indice).filter(x=>x.texto.includes('Entrenador49999')).length,1)
})

import {exclusivas} from '../eventos-fuentes.mjs'
import {calendario,puestos} from './fuentes/agenda.mjs'
test('Deduplica tienda y fuente oficial sin ocultar el mismo nombre en otro país',()=>{
 const t={ciudad:'Murcia',pais:'España',fecha:'2027-01-02T10:00:00',nombre:'Copa local',enlace:'https://events.pokemon.com/events/123'}
 const manual=[{lugar:'Murcia',pais:'España',fecha:'2027-01-02T09:00:00Z',nombre:'Copa local (League Cup VGC)',enlace:'https://tienda.example'}]
 assert.deepEqual(exclusivas([t,{...t,enlace:t.enlace+'4',pais:'Perú'}],manual).map(x=>x.pais),['Perú'])
})
test('No se mezclan las regulaciones de Victory Road. Exige seis especies reconocidas',()=>{
 const fila=(...c)=>'<tr>'+c.map(x=>'<td>'+x+'</td>').join('')+'</tr>'
 const l=calendario(fila('5–6 Dec 2026','<a href="https://victoryroad.pro/2027-las-vegas/">Las Vegas</a>','','M-C'))
 assert.equal(l[0].reg,'M-C')
 assert.equal(l[0].fecha,'2026-12-06')
 const mons=[...'ABCDEF'].map(n=>({n}))
 const html=fila('1','6-1','','Jugador','','<img alt="A Mega">'+mons.slice(1).map(m=>'<img alt="'+m.n+'">').join(''))
 assert.equal(puestos(html,mons).length,1)
 assert.equal(puestos(html,mons.slice(1)).length,0)
})

import {recogeCalendario} from './fuentes/agenda.mjs'
import {tendencia} from './fuentes/torneos.mjs'
test('Compara dos semanas de uso real, incluso si una especie desaparece',()=>{
 const l=Array.from({length:140},(_,i)=>({fecha:'2026-12-'+String(17+Math.floor(i/10)),fuente:'Limitless',peso:1,nombres:i<70?['A']:['B']}))
 const v=tendencia(l)
 assert.deepEqual(v.cambios,[['B',0,100,100],['A',100,0,-100]])
 assert.equal(v.anterior.fecha,'2026-12-23')
 assert.equal(v.n,70)
 assert.equal(tendencia(l.slice(10)).anterior,undefined)
 assert.equal(tendencia(l.slice(-25)),undefined)
})
test('Mismo torneo en dos fuentes cuenta una vez. Un equipo sin puesto que jugó cuenta en uso',()=>{
 const mons=[...'ABCDEFG'].map(n=>({n}))
 const T=J.compacta({id:'b'.repeat(24),date:'2026-12-16',format:'M-D',name:'Regional'},null,
  Array.from({length:30},(_,i)=>({player:'p'+i,placing:i===29?0:i+1,record:{wins:1},decklist:[...'ABCDEF'].map(name=>({name}))})))
 const ev={enlace:'https://victoryroad.pro/2027-ejemplo/',nombre:'Regional',reg:'M-D',fecha:'2026-12-17',puestos:[{puesto:1,autor:'p0',equipo:[...'ABCDEF']}]}
 const otro={...ev,enlace:ev.enlace.replace('ejemplo','otro'),fecha:'2026-12-25'}
 const r=calcula([T],[],{mons},Date.parse('2026-12-30'),[ev,otro,otro]).regs['M-D']
 assert.equal(r.meta.n,31)
 assert.deepEqual(r.meta.fuentes.map(x=>x.n),[30,1])
 assert.equal(r.meta.fecha,otro.fecha)
 assert.ok(r.equipos.every(e=>e.puesto>0))
})
test('Regional de dos meses, más allá del octavo, enlace solo para consultar y fallo aislado',async()=>{
 const mons=[...'ABCDEF'].map(n=>({n}))
 const fila=(...c)=>'<tr>'+c.map(x=>'<td>'+x+'</td>').join('')+'</tr>'
 const url='https://victoryroad.pro/2027-gdansk/'
 const e=calendario(fila('31 Oct–1 Nov 2026','<a href="'+url+'">Gdańsk Regional</a>','','M-C'))[0]
 assert.equal(e.fecha,'2026-11-01')
 const html=Array.from({length:12},(_,i)=>fila(i+1,'','','P'+i,'',mons.map(m=>'<img alt="'+m.n+'">').join(''))).join('')
 const avisos=[],urls=[]
 const r=await recogeCalendario([e],Date.parse('2026-11-03'),mons,null,async u=>{urls.push(u);return html},avisos)
 assert.deepEqual(urls,[url])
 assert.equal(r.lista[0].puestos.length,12)
 assert.equal(r.lista[0].consulta,'https://www.rk9.gg/event/pokemon-gdansk-2027')
 const despues=await recogeCalendario([e],Date.parse('2026-11-04'),mons,r,async()=>'<html>error</html>',avisos)
 assert.deepEqual(despues.lista,r.lista)
 assert.match(avisos[0],/Victory Road.*gdansk.*conserva/)
})

test('Una limitación del proveedor detiene las demás lecturas del dominio',async()=>{
 const eventos=['a','b'].map(n=>({nombre:'Regional '+n,fecha:'2026-12-10',reg:'M-D',enlace:'https://victoryroad.pro/2027-'+n+'/'}))
 const avisos=[],urls=[]
 const r=await recogeCalendario(eventos,Date.parse('2026-12-11'),[],null,async u=>{urls.push(u);throw Error('HTTP 429')},avisos)
 assert.equal(urls.length,1)
 assert.equal(r.lista.length,0)
 assert.match(avisos[0],/429/)
})
