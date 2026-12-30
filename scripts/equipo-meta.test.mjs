import test from 'node:test'
import assert from 'node:assert/strict'
import {carga} from './carga.mjs'
import {textos} from '../equipo-meta-idiomas.mjs'
import {muestra,defensa,cobertura,amenazas,amenazasPorLotes,panel,orden,alternarPanuelos} from '../equipo-meta-calculos.mjs'

const K=carga(['cruces.js'])
K.eficacia=K.Cruces.mejor
const mon=(s,a='',i='')=>({s,a,i,n:'Jolly',p:[2,32,0,0,0,32],m:['earthquake','dragonclaw','','']})
const g=mon('Garchomp')
test('Defensa por tipo, inmunidades activas y objetos',()=>{
 for(const [a,t] of Object.entries({levitate:'Ground',flashfire:'Fire',waterabsorb:'Water',stormdrain:'Water',lightningrod:'Electric',voltabsorb:'Electric',sapsipper:'Grass',eartheater:'Ground'})){
  assert.equal(defensa(t,mon('Snorlax',a),K),0)
 }
 assert.equal(defensa('Ground',mon('Snorlax','','airballoon'),K),0)
 assert.equal(defensa('Ice',g,K),4)
 assert.equal(defensa('Ice',mon('Snorlax','thickfat'),K),.5)
})
test('Cobertura real, sin suponer ataques en huecos vacíos',()=>{
 assert.deepEqual(cobertura([g],[['Fire/Steel'],['Ice'],['Flying/Fairy']],K).map(x=>x.v),[4,1,0])
 assert.equal(cobertura([{...g,m:['protect']}],[['Fire']],K)[0].v,-1)
})
test('La muestra descarta archivos y regulaciones anteriores, cuenta cada combinación una vez y exige sets publicados',()=>{
 const x={s:g.s,movimientos:[],puntos:'1',naturaleza:'Jolly',item:'choicescarf',habilidad:'roughskin'}
 const f={e:{regulacion:'actual',m:[g,g]},miembros:[x,x]}
 const r=muestra({...K,M:{reg:'actual'},ciclo:{fin:Infinity,actual:()=>true},muestra:()=>[f,{...f,e:{arch:true,regulacion:'actual'}},{...f,e:{regulacion:'anterior'}}]})
 assert.equal(r.filas.length,1)
 assert.deepEqual(r.dobles,[['Dragon/Ground',1]])
 assert.equal(r.rivales.length,0)
})
test('Pañuelo, Viento Afín, parálisis y cambios se combinan sin modificar el set ni el otro panel',()=>{
 const a=panel([g]),b=panel([g]),v=()=>orden([a,b],false,K).find(o=>!o.lado).v
 assert.equal(v(),169)
 assert.ok(orden([a,b],false,K).every(o=>o.empate&&o.puesto===1))
 a.pan[0]=true
 assert.equal(v(),253)
 a.tw=true
 assert.equal(v(),507)
 a.par=true
 assert.equal(v(),253)
 assert.equal(orden([a,b],true,K)[0].lado,1)
 assert.equal(g.i,'')
 assert.equal(b.pan[0],false)
 for(let i=-6;i<=6;i++){
  a.grado=i
  assert.equal(v(),Math.floor(Math.floor(169*(2+Math.max(i,0))/(2+Math.max(-i,0)))*1.5))
 }
})
test('Habilidades según clima, campo, parálisis y activación',()=>{
 for(const [a,k,w] of [['swiftswim','clima','Rain'],['chlorophyll','clima','Sun'],['sandrush','clima','Sand'],['slushrush','clima','Snow'],['surgesurfer','elec',true],['unburden','un',true],['slowstart','ab',true],['quickfeet','par',true]]){
  const p=panel([mon('Garchomp',a)])
  p[k]=w
  assert.equal(orden([p],false,K)[0].v,a==='slowstart'?169:a==='quickfeet'?253:338)
 }
})
test('Los mejores movimientos de los dos lados coinciden con la calculadora',()=>{
 const y=mon('Tyranitar','sandstream')
 const [r]=amenazas([g],{filas:[{}],rivales:[{y,n:1}]},K)
 const {a,b}=r.cruces[0]
 assert.equal(a.k,'earthquake')
 assert.equal(a.hi,K.golpe(g,y,a.k).hi)
 assert.equal(b.lo,K.golpe(y,g,b.k).lo)
})
test('Todos los textos están en los nueve idiomas',()=>{
 for(const l of Object.values(textos))assert.equal(l.split('|').filter(Boolean).length,9)
})

test('El Pañuelo de todo el panel se aplica una sola vez y permite recuperar los ajustes individuales',()=>{
 const p=panel([{...g,i:'choicescarf'},g,{...g,i:'garchompite'}])
 const permite=x=>x.i!=='garchompite'
 p.tw=true
 alternarPanuelos(p,permite)
 assert.deepEqual(p.pan,[true,true,false])
 assert.equal(orden([p],false,K).find(o=>o.i===0).v,507)
 alternarPanuelos(p,permite)
 assert.deepEqual(p.pan,[true,false,false])
 assert.equal(p.tw,true)
})

test('Volver a Análisis reutiliza la muestra solo mientras siga vigente y no cambien los datos',()=>{
 let base=[],api={...K,M:{reg:'M-D'},muestra:()=>base,ciclo:{fin:Infinity,actual:()=>true}}
 const r=muestra(api)
 assert.equal(muestra(api),r)
 base=[...base]
 assert.notEqual(muestra(api),r)
 const nueva=muestra(api)
 api.ciclo.fin=0
 assert.notEqual(muestra(api),nueva)
 assert.equal(muestra(api).rivales.length,0)
})
test('El cálculo por tandas conserva el orden y los daños del top 30',async()=>{
 const datos={filas:[{}],rivales:Array.from({length:34},(_,i)=>({y:mon('Tyranitar','sandstream'),n:i+1}))}
 const real=await amenazasPorLotes([g],datos,K,()=>true)
 assert.equal(real.length,30)
 assert.deepEqual(real,amenazas([g],datos,K))
})
