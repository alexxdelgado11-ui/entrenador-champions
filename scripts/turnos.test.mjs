import {test} from 'node:test';
import assert from 'node:assert/strict';
import {simula} from '../turnos.js';

const golpe=(grupos,efectos={})=>({grupos,...efectos});
const combate=(plan,escudo=0,inicio=[100,100])=>simula([100,100],inicio,escudo,plan);

test('acumula la probabilidad y conserva los casos que ya terminaron',()=>{
 const turno=[golpe([[45,55]])];
 assert.deepEqual(combate([turno,turno,turno,turno]).map(f=>f.ko),[0,75,100])
});
test('solo pasan al rival los impactos posteriores a romper el sustituto',()=>{
 const [f]=combate([[golpe([[20,30],[18]])]],25);
 assert.deepEqual(f.rangos,[[100,100],[82,100],[0,0]])
});
test('un ataque sonoro atraviesa el sustituto sin romperlo',()=>{
 assert.deepEqual(combate([[golpe([[30]],{atraviesa:true})]],25)[0].rangos,[[100,100],[70,70],[25,25]])
});
test('el drenaje y el retroceso se calculan sobre PS realmente perdidos',()=>{
 for(const [efectos,ps] of [[{drena:1/2},56],[{retro:1/3},46]]){
  assert.deepEqual(combate([[golpe([[90]],efectos)]],0,[50,11])[0].rangos[0],[ps,ps])
 }
});
test('la respuesta del rival también modifica su vida',()=>{
 const ataque=golpe([[40]]);
 const filas=combate([[ataque,golpe([[20]],{drena:1/2})],[ataque,golpe([[30]],{retro:1/3})]]);
 assert.deepEqual(filas.map(f=>f.rangos[1]),[[70,70],[20,20]])
});
test('si el atacante cae por contacto, no golpea más ni recibe respuesta',()=>{
 const turno=[golpe([[10],[20]],{contacto:16}),golpe([[50]],{drena:1/2})];
 const filas=combate([turno,turno],0,[15,100]);
 assert.equal(filas.length,1);
 assert.deepEqual(filas[0].rangos,[[0,0],[90,90],[0,0]])
});
