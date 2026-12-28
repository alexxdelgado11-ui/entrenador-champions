import test from 'node:test'
import assert from 'node:assert/strict'
import {contexto,historial} from '../scripts/coach-fixtures.mjs'
import {conectarHistorial} from './historial.mjs'

test('seis del PC al móvil, análisis, notas, otra de vuelta, conflicto, borrado',async()=>{
 let fila={rev:1,datos:{teams:[],miCaja:{v:1,h:[],c:{}}}},conflicto=true
 const servidor={
  leer:async rev=>rev<fila.rev?structuredClone(fila):null,
  escribir:async(rev,datos)=>{
    if(conflicto){conflicto=false;fila.rev++;fila.datos.puntosVGC2027=['ejemplo']}
    if(rev!==fila.rev)return false
    fila={rev:rev+1,datos:structuredClone(datos)}
    return true
  }
 }
 async function dispositivo(){
  const c=contexto()
  await c.Almacen._memoria()
  return Object.assign(c,{sync:conectarHistorial(servidor,c.Almacen,()=>true,()=>{})})
 }
 const pc=await dispositivo(),movil=await dispositivo()
 const seis=historial(pc,6)
 await pc.Partidas.mete(seis)
 await pc.sync.sincronizar()
 assert.deepEqual(fila.datos.puntosVGC2027,['ejemplo'])
 await movil.sync.sincronizar()
 assert.equal((await movil.Almacen.envia()).length,6)
 for(const p of seis)assert.ok(movil.analiza((await movil.Almacen.una(p.id)).p))
 const rev=fila.rev
 await pc.sync.sincronizar()
 await movil.sync.sincronizar()
 assert.equal(fila.rev,rev)
 await movil.Almacen.cambia(seis[1].id,f=>({...f,nota:'prueba'}))
 await movil.Partidas.mete(historial(movil,1,{semilla:9,desde:Date.UTC(2026,11,15)}))
 await movil.sync.sincronizar()
 await pc.sync.sincronizar()
 assert.equal((await pc.Almacen.envia()).length,7)
 assert.equal((await pc.Almacen.una(seis[1].id)).nota,'prueba')
 await pc.Almacen.borra(seis[0].id)
 await pc.sync.sincronizar()
 await movil.sync.sincronizar()
 assert.equal(await movil.Almacen.una(seis[0].id),null)
 const copia=await pc.sync.editor.leer(0)
 assert.ok(!copia.datos.historialV1)
 assert.ok(await pc.sync.editor.escribir(copia.rev,copia.datos))
 assert.ok(fila.datos.historialV1)
})
