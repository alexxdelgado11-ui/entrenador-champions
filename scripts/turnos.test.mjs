import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../duelo.js';
import {titular} from '../turnos.js';
const {simula}=globalThis.Duelo;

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

test('al acabar el turno se aplican quemadura, curas y Drenadoras',()=>{
 const t=[golpe([[40]])];
 const fin=[{lado:1,v:()=>-6},{lado:1,v:()=>-12,roba:true}];
 assert.deepEqual(simula([100,100],[50,100],0,[t,t],fin).map(f=>f.rangos.slice(0,2)),[[[62,62],[42,42]],[[62,62],[0,0]]]);
 assert.deepEqual(simula([100,100],[100,100],0,[t],[{lado:1,v:()=>60}])[0].rangos[1],[100,100])
});
test('la Vidasfera se paga una vez por turno aunque haya varios impactos',()=>{
 assert.deepEqual(combate([[golpe([[10],[10]],{coste:10})]])[0].rangos[0],[90,90]);
 assert.deepEqual(combate([[golpe([[60],[60],[60]],{coste:10})]])[0].rangos[0],[90,90])
});
test('el titular dice en cuántos golpes cae',()=>{
 const di=(ataque,n,fin)=>{const plan=Array(n).fill([golpe([ataque])]);return titular(simula([100,100],[100,100],0,plan,fin),n)};
 assert.equal(di([100],4),'Cae al primer golpe.');
 assert.equal(di([38],4),'Aguanta 2 golpes y cae al 3.');
 assert.equal(di([45,55],4),'Puede caer al 2 y seguro que cae al 3.');
 assert.equal(di([20],4),'No cae ni en 4 golpes.');
 assert.equal(di([24,26],4),'Puede caer al 4, pero no es seguro en 4 golpes.');
 assert.equal(di([20],4,[{lado:1,v:()=>-6}]),'Aguanta 3 golpes y cae al 4.')
});

// Lo que salva a un Pokémon. El lado 1 recibe
const con=(o,ataques,ps=100,otro={})=>simula([100,100],[100,ps],0,ataques.map(a=>[a,null]),[],[otro,o]).map(f=>[f.ko,...f.rangos[1]]);
test('la Banda Aguante salva una vez y solo con toda la vida',()=>{
 const g=golpe([[150]]);
 assert.deepEqual(con({banda:true},[g,g]),[[0,1,1],[100,0,0]]);
 assert.deepEqual(con({banda:true},[g],99),[[100,0,0]]);
 assert.deepEqual(con({banda:true},[golpe([[150],[5]])]),[[100,0,0]]);   // el segundo impacto lo tumba
 assert.deepEqual(con({robusto:true},[g]),[[0,1,1]]);
 assert.deepEqual(con({robusto:true},[golpe([[150]],{perfora:true})]),[[100,0,0]])
});
test('la Baya cura una vez al quedarse en la mitad o menos, también entre impactos',()=>{
 const g=golpe([[50]]),o={baya:25};
 assert.deepEqual(con(o,[g,g]),[[0,75,75],[0,25,25]]);
 assert.deepEqual(con(o,[golpe([[49]])]),[[0,51,51]]);
 assert.deepEqual(con(o,[golpe([[50],[50]])]),[[0,25,25]]);
 assert.deepEqual(con(o,[golpe([[100]])]),[[100,0,0]])
});
test('Desarme quita la Baya antes de que cure, y la Banda ya gastada no se recupera',()=>{
 const f=simula([100,100],[100,100],0,[[golpe([[60]],{quita:true}),null]],[],[{},{baya:25}])[0];
 assert.deepEqual(f.rangos[1],[40,40]);assert.equal(f.uso[1],0)
});
