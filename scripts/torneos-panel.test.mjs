import test from 'node:test'
import assert from 'node:assert/strict'
import {calcular,rivales} from '../torneos-2027.mjs'
import {almacen} from '../cuenta/almacen.mjs'
import {idioma} from '../torneos-idiomas.mjs'
const fecha='2026-12-28'
const fila=(tipo,puesto=1,n=60)=>({tipo,puesto,n,fecha})
test('mínimos, fechas y puestos',()=>{
 const r=calcular([fila('cup',5,16),fila('cup',5,17),fila('challenge',5,14),fila('otro'),fila('regional',5,4),{...fila('cup'),fecha:'2026-08-31'},fila('online',4,17)],fecha)
 assert.deepEqual(r.resultados.map(f=>f.suma),[0,25,8,0,0,0,54])
})
test('mejores resultados compartidos e independientes',()=>{
 const cinco=k=>Array.from({length:5},()=>fila(k))
 const r=calcular([...cinco('regional'),fila('internacional'),...cinco('cup'),...cinco('challenge')],fecha)
 assert.equal(r.total,4*350+500+4*50+4*15)
 assert.equal(r.resultados[4].suma,0)
})
test('solo cruces repetidos con resultado',()=>{
 const m={a:'a',b:'b',ganador:'a'}
 assert.deepEqual(rivales([m,{...m,ganador:'b'},{a:'a',b:'b'}, {...m,b:'c'}],'a'),[{rival:'b',n:2,v:1,d:1,e:0}])
})
test('dos dispositivos con una cuenta de prueba',async()=>{
 let rev=0,datos={}
 const remoto={leer:async v=>v===rev?null:{rev,datos},escribir:async(v,d)=>{assert.equal(v,rev);datos=d;return ++rev}}
 const dispositivo=()=>almacen('test',remoto,{getItem(){},setItem(){}},()=>{},()=>{},()=>false)
 const a=dispositivo(),b=dispositivo(),v=[JSON.stringify(fila('cup'))]
 a.guardar('puntosVGC2027',v)
 await a.sincronizar();await b.sincronizar()
 assert.deepEqual(b.datos().puntosVGC2027,v)
 a.cerrar();b.cerrar()
})
test('textos completos',()=>{
 for(const lang of ['es','en','ja','pt-BR','fr','it','de','ko','zh-TW']){
  global.document={documentElement:{lang}}
  assert.equal(idioma().filter(Boolean).length,40)
 }
})

test('El panel de torneos no se queda con los clics de Mi caja, que usa data-panel',async()=>{
 const {readFileSync}=await import('node:fs'), lee=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8')
 if(!/dataset\.panel/.test(lee('caja-vista.js')))throw Error('Mi caja ya no usa data-panel: revisa esta prueba')
 if(/data-panel|dataset\.panel/.test(lee('torneos-panel.mjs')))throw Error('torneos-panel.mjs vuelve a usar data-panel')
})
