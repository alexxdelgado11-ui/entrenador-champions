import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ordenar,comparar} from '../competicion.mjs'

const leer=r=>JSON.parse(readFileSync(new URL('../'+r,import.meta.url),'utf8'))
const eventos=leer('competiciones.json')
const catalogo=new Map(leer('juego/datos.json').mons.map(m=>[m.n,m]))

test('Competiciones con fecha, 40 fichas distintas y fuentes de verificación',()=>{
 assert.ok(eventos.length)
 assert.equal(ordenar(eventos).length,eventos.length)
 for(const e of eventos){
  assert.match(e.fuentes.puestos,/^https:\/\//)
  if(e.jugadores)assert.match(e.fuentes.muestra,/^https:\/\//)
  if(e.alta)assert.ok(e.alta>=e.fecha)
  for(const s of e.top)assert.ok(catalogo.get(s)?.t.length,s)
 }
})

test('Se ordena por cierre del evento y se descartan rankings incompletos',()=>{
 const e=eventos.find(e=>e.nombre==='2027 Global Challenge III')
 const anterior=eventos.find(e=>e.nombre==='2027 Global Challenge II')
 assert.deepEqual(ordenar([anterior,{...e,top:e.top.slice(1)},e,{...e,top:Array(40).fill(e.top[0])}]),[e,anterior])
 assert.equal(e.reg,'M-D')
 assert.equal(e.jugadores,240363)
 assert.deepEqual([e.top[0],e.top[12],e.top[28],e.top[39]],['Rillaboom','Indeedee-F','Ninetales-Alola','Dragapult'])
 assert.equal(anterior.reg,'M-C')
 assert.equal(anterior.top[35],'Basculegion-F')
})

test('Las flechas parten del puesto de la comunidad y respetan las ausencias',()=>{
 const e={top:['a','b','c','d']}
 const resultado=comparar(e,{datos:[{k:'b'},{k:'a'},{k:'c'}]})
 assert.deepEqual(resultado.map(x=>x.diferencia),[1,-1,0,null])
 assert.ok(comparar(e,{datos:[]}).every(x=>x.diferencia===null))
})
