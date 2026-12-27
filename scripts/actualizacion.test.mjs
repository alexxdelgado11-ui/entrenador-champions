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
