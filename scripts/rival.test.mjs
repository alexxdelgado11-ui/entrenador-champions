// A quién sacar contra un rival y qué Pokémon suben y bajan. node --test scripts/rival.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ctx,set} from './combate.mjs';
import fs from 'node:fs';
ctx.$=()=>null;ctx.NV={};ctx.cur=()=>null;ctx.toma=ctx.toast=()=>{};ctx.$$=()=>[];
for(const f of ['cruces.js','equipo-vistas.js','rival.js'])ctx.corre(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),f);
ctx.corre('IXP');ctx.corre(`globalThis.R=Rival;globalThis.K={...kEquipo(),S,golpe,koTxt,busca,mismo};globalThis.TE=tendencias`);
const {R,K}=ctx,copia=x=>JSON.parse(JSON.stringify(x));
const garchomp=set('Garchomp','lifeorb','roughskin','earthquake-rockslide-dragonclaw-protect','Jolly',[2,32,0,0,0,32]),incineroar=set('Incineroar','sitrusberry','intimidate','fakeout-flareblitz-partingshot-darkestlariat','Careful',[32,0,2,0,32,0]),
 whim=set('Whimsicott','focussash','prankster','tailwind-moonblast-encore-protect','Timid',[2,0,0,32,0,32]),charX=set('Charizard','charizarditex','blaze','flareblitz-dragonclaw-protect-dragondance','Jolly',[2,32,0,0,0,32]),
 charY=set('Venusaur','venusaurite','chlorophyll','sludgebomb-gigadrain-protect-sleeppowder','Modest',[32,0,0,32,2,0]),king=set('Kingambit','blackglasses','defiant','suckerpunch-kowtowcleave-ironhead-protect','Adamant',[32,32,0,0,2,0]);
const A=[garchomp,incineroar,whim,charX,charY,king],B=[set('Rillaboom','assaultvest','grassysurge','fakeout-grassyglide-woodhammer-uturn','Adamant',[32,32,0,0,2,0]),set('Heatran','leftovers','flashfire','heatwave-earthpower-flashcannon-protect','Modest',[32,0,0,32,2,0])];

test('la nota de un cruce es simétrica y ordena bien',()=>{
 for(let a=1;a<7;a++)for(let b=1;b<7;b++)for(const o of [-1,0,1])assert(Math.abs(R.valora(a,b,o)+R.valora(b,a,-o))<1e-9,[a,b,o].join());
 assert.equal(R.valora(1,1,1),2);assert.equal(R.valora(1,1,-1),-2);assert.equal(R.valora(1,1,0),0);assert.equal(R.valora(6,6,1),0);assert(R.valora(2,4,1)>R.valora(3,4,1))
});
test('usa el daño y la velocidad de la calculadora',()=>{
 const c=R.cruce(garchomp,B[1],false,K);assert.equal(c.a.k,'earthquake');assert.equal(c.da,1);assert.equal(c.orden,1);assert(c.v>1.25);
 assert.equal(c.a.hi,K.golpe(garchomp,B[1],'earthquake').hi);
 // En individual, Terremoto no pierde la cuarta parte
 assert(R.cruce(garchomp,B[1],true,K).a.hi>c.a.hi);
 // Sorpresa no cuenta como ataque de todos los turnos, y la Banda Aguante salva un golpe
 assert.notEqual(R.cruce(incineroar,whim,false,K).a.k,'fakeout');assert(R.cruce(incineroar,whim,false,K).da>=2)
});
test('saca cuatro con dos delante, o tres con uno, sin dos megas ni repetidos',()=>{
 for(const plan of ['eq','se','ag'])for(const individual of [false,true]){
  const r=R.elige(A,B,{plan,individual},K),n=individual?3:4;assert.equal(r.orden.length,n);assert.equal(new Set(r.orden).size,n);assert.equal(r.del,individual?1:2);assert.equal(r.fuera.length,6-n);
  assert(r.orden.filter(i=>K.mega(A[i].s,A[i].i)).length<2);assert.equal(r.duros.length,2);assert(r.duros[0].v<=r.duros[1].v)}
});
test('con menos de cuatro o un solo rival también responde, y no cambia el equipo',()=>{
 const antes=copia(A);assert.equal(R.elige([garchomp],[B[0]],{},K).orden.length,1);assert.equal(R.elige(A.slice(0,3),B,{},K).orden.length,3);assert.deepEqual(copia(A),antes)
});
test('avisa si el ataque da al compañero',()=>{
 const r=R.elige([garchomp,incineroar],[B[1]],{},K);assert(r.fuego.some(f=>f.k==='earthquake'&&f.pc>10))
});
test('lee nombres sueltos, listas y enlaces',()=>{
 assert.deepEqual(copia(R.lee('Garchomp, incineroar\nNoexiste; Whimsicott @ Focus Sash',K)),{si:['Garchomp','Incineroar','Whimsicott'],no:['Noexiste']});
 const l=[{s:'Charizard',i:'charizarditey'},{s:'Garchomp'}];assert.deepEqual(copia(R.deEnlace(R.enlace(l),K.P,K.D)),l);
 assert.deepEqual(copia(R.deEnlace('Garchomp,Garchomp,<b>,constructor,%E0%A4%A,Heatran~nada',K.P,K.D)),[{s:'Garchomp'},{s:'Heatran'}])
});
test('suben y bajan: 7 días contra los 7 anteriores, y nada con pocos equipos',()=>{
 const e=(f,s)=>({fecha:f,m:[s,'Heatran','Incineroar','Whimsicott','Kingambit','Venusaur'].map(s=>({s}))}),L=[...Array(60)].flatMap((_,i)=>[e('2026-12-20',i<45?'Garchomp':'Rillaboom'),e('2026-12-12',i<15?'Garchomp':'Rillaboom'),e('2026-11-01','Garchomp')]);
 const t=copia(ctx.TE(L));assert.deepEqual([t.n,t.antes],[60,60]);assert.deepEqual(t.suben,[{s:'Garchomp',a:25,b:75,d:50}]);assert.equal(t.bajan[0].s,'Rillaboom');assert.deepEqual(copia(ctx.TE(L.slice(0,30)).suben),[])
});
