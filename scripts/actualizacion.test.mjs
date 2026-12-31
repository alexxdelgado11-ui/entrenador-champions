import {test} from 'node:test'
import assert from 'node:assert/strict'
import {comparar,origen,torneo} from './actualizacion.mjs'

test('Muse y Dot aparecen solo si constan en la publicación',()=>{
 assert.equal(origen('Muse · Equipos de hoy'),'Muse')
 assert.equal(origen('Merge pull request #7 from usuario/dot/actualiza'),'Dot')
 assert.equal(origen('Cambios a las 19:00'),'')
})
test('Las distintas citas de una tienda pueden compartir enlace',()=>{
 const t={nombre:'Copa',fecha:'2026-12-27',enlace:'https://tienda.es'}
 assert.notEqual(torneo(t),torneo({...t,fecha:'2027-01-03'}))
 const url='https://play.limitlesstcg.com/tournament/6b3052d91778cf2281e83bd9/'
 assert.equal(torneo({enlace:url+'details'}),torneo({enlace:url+'standings'}))
})
test('Diferencia altas, fichas completadas e ID incorporados y omite bajas',()=>{
 const antes={equipos:new Map([['a',{equipo:'A'}],['b',{}]]),ids:new Map()}
 const despues={equipos:new Map([['a',{equipo:'A completo'}],['c',{}]]),ids:new Map([['123',{}]])}
 assert.deepEqual(comparar(antes,despues),{equipos:1,hojas:1,ids:1})
 assert.deepEqual(comparar(despues,despues),{})
})

test('El archivo editorial de Inicio contiene publicaciones válidas',async()=>{
 const {readFile}=await import('node:fs/promises')
 const {fecha,publicaciones}=JSON.parse(await readFile(new URL('../datos/actualizacion.json',import.meta.url),'utf8'))
 assert.match(fecha,/^\d{4}-\d\d-\d\d$/)
 assert.equal(new Date(fecha).toISOString().slice(0,10),fecha)
 assert.ok(Array.isArray(publicaciones)&&publicaciones.length)
 const campos=new Set('equipos ids hojas videos canales torneos agenda resultados jugados noticias ediciones sets uso top8'.split(' '))
 for(const {hora,resumen,cambios={}} of publicaciones){
  assert.match(hora,/^([01]\d|2[0-3]):[0-5]\d$/)
  assert.ok(resumen?.trim()||Object.keys(cambios).length)
  for(const [k,v] of Object.entries(cambios)){
   assert.ok(campos.has(k),k)
   assert.ok(Number.isInteger(v)&&v>0,k)
  }
 }
})

test('El Top 8 solo cuenta altas y resultados recién confirmados',()=>{
 const torneo={origen:'torneo',autor:'Ejemplo',puesto:8}
 const antes={equipos:new Map([['a',{...torneo,puesto:9}],['b',torneo]])}
 const despues={equipos:new Map([['a',torneo],['b',torneo],['c',{origen:'torneo',resultado:'Top 8'}],['d',{...torneo,puesto:10}]])}
 assert.deepEqual(comparar(antes,despues),{equipos:2,top8:2})
 assert.deepEqual(comparar(despues,despues),{})
})
