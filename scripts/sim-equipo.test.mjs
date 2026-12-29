import test from 'node:test'
import assert from 'node:assert/strict'
import { propuestas,simular } from '../sim-motor.mjs'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import MetaDatos from '../meta-datos.js'

const set=(s,m='attack',mega=false)=>({
 s,m:[m],i:s+'item',x:{s,m:[m]},a:'',t:['Normal'],v:[100,100,100,100,100,100],
 mega:mega?{a:'',t:['Normal'],v:[100,140,110,110,110,110]}:null
})
const opciones=['a','b','c','d','e','f','g','h','i','j'].map((s,i)=>set(s,'attack',i>6))
const datos={fijos:[],excluir:[],opciones,megas:-1,modo:'',semilla:456,ligera:true,
 movs:{attack:{p:65,q:100,t:'Normal',c:'P',r:0}},tabla:{Normal:{Normal:1}},inmunes:{},
 rivales:Array.from({length:44},(_,i)=>({id:String(i),m:opciones.slice(i%4,i%4+6)}))}

test('de cero a seis fijos conserva el orden, respeta exclusiones y la cuota de megas',()=>{
 for(let i=0;i<=6;i++){
  const fijos=opciones.slice(0,i)
  for(const megas of [0,1,2]){
   const [grupo]=propuestas({...datos,fijos,megas,excluir:['j']},()=>.15,1)
   if(6-i<megas){assert.equal(grupo,undefined);continue}
   assert.equal(new Set(grupo.map(x=>x.s)).size,6)
   assert.deepEqual(grupo.slice(0,i),fijos)
   assert.equal(grupo.filter(x=>x.mega).length,megas)
   assert.ok(!grupo.some(x=>x.s==='j'))
  }
 }
})
test('un veto, una especie repetida o dos objetos iguales no alteran los fijos',()=>{
 for(const fijos of [[opciones[0],set('a-X')],[opciones[1],{...opciones[3],i:opciones[1].i}],[opciones[2]]])
  assert.deepEqual(propuestas({...datos,fijos,excluir:['c']},()=>.25,2),[])
})
test('los seis planes exigen un movimiento o habilidad compatible',()=>{
 for(const [modo,m] of Object.entries({rain:'raindance',sun:'sunnyday',snow:'snowscape',sand:'sandstorm',trickroom:'trickroom',tailwind:'tailwind'})){
  const [grupo]=propuestas({...datos,modo,opciones:[...opciones,set('support',m)]},()=>.17,1)
  assert.ok(grupo.some(x=>x.m.includes(m)))
  assert.deepEqual(propuestas({...datos,modo},()=>.3,1),[])
 }
})
test('una evaluación se reproduce con su semilla y solo cuenta las partidas finales',async()=>{
 const resultado=await simular(datos)
 assert.equal(resultado.partidas,resultado.rondas*12)
 assert.ok(resultado.total>resultado.partidas)
 assert.equal(new Set(resultado.seleccion).size,4)
 const repetido=await simular({...datos,fijos:resultado.equipo.map(x=>opciones.find(o=>o.s===x.s))})
 for(const k of ['victorias','empates','seleccion','duros'])assert.deepEqual(repetido[k],resultado[k])
 await assert.rejects(simular({...datos,rivales:[]}),/sinDatos/)
})
test('una pareja se mide una vez por equipo y en el mismo periodo que el uso',()=>{
 const filas=Array.from({length:14},(_,i)=>Array.from({length:5},()=>({fecha:'2026-12-'+(28-i),mons:i<7?['a','b','c']:['a','c','d']}))).flat()
 const c=MetaDatos.tendencias(filas,MetaDatos.pares)
 assert.equal(c.cambios.get('a|b').delta,100)
 assert.equal(c.cambios.get('a|d').delta,-100)
 assert.equal(c.cambios.get('a|c').delta,0)
 assert.equal(MetaDatos.tendencias(filas.slice(0,10),MetaDatos.pares),undefined)
})
test('los textos del simulador están en los nueve idiomas',()=>{
 const fuente=readFileSync(new URL('../sim-idiomas.js',import.meta.url),'utf8')
 for(const [,fila] of fuente.matchAll(/^ +\w+:'(.+)'/gm))assert.equal(fila.split('|').length,9)
 for(const lg of ['es','en','ja','pt-BR','it','fr','de','ko','zh-TW']){
  const t=runInNewContext(fuente+'; SimIdioma(lg)',{lg,MetaIdioma:()=>({})})
  assert.ok(t.titulo&&t.simular&&t.aviso&&t.enlace)
 }
})

test('las tres propuestas se miden contra los mismos rivales y al pedir más no cambia solo el set',async()=>{
 const base={...datos,comparar:true,fijos:[{s:'a'},{s:'b'},{s:'c'}],
  opciones:[...opciones,...opciones.map(x=>({...x,x:{...x.x,n:'Adamant'}}))]}
 const primeras=await simular(base)
 const siguientes=await simular({...base,anteriores:primeras.map(r=>r.clave)})
 assert.equal(primeras.length,3)
 assert.equal(siguientes.length,3)
 const todas=[...primeras,...siguientes]
 assert.equal(new Set(todas.map(r=>r.equipo.map(x=>x.s).sort().join('|'))).size,6)
 for(const r of todas){
  assert.deepEqual(r.equipo.slice(0,3).map(x=>x.s),['a','b','c'])
  assert.deepEqual(r.cruces.map(c=>c.id),primeras[0].cruces.map(c=>c.id))
  assert.equal(r.victorias,r.cruces.reduce((n,c)=>n+c.gana,0))
 }
 await assert.rejects(simular({...base,opciones:opciones.slice(0,6)}),/faltan/)
})
test('equilibrado requiere daño físico, especial y apoyo',()=>{
 const grupo=opciones.map((x,i)=>({...x,fisico:i===1,especial:i===2,a:i===3?'intimidate':''}))
 const base={...datos,comparar:true,modo:'balance',opciones:grupo}
 const equipos=propuestas(base,()=>.15,1)
 assert.ok(equipos.length)
 for(const e of equipos){
  assert.ok(e.some(x=>x.fisico)&&e.some(x=>x.especial)&&e.some(x=>x.a==='intimidate'))
 }
 assert.deepEqual(propuestas({...base,opciones:grupo.slice(2)},()=>.2,1),[])
})
