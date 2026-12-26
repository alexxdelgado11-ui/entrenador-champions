// «Tus partidas» en 3D: el guion que sale de un registro cuadra con lo que se leyó.
import test from 'node:test';import assert from 'node:assert/strict';
import {contexto,partida} from './coach-fixtures.mjs';import {guion} from '../combate3d/partida.js';
const ctx=contexto(),{D,P}=ctx.J,J={P,D,tipo:t=>t,mega:(s,i)=>D.mons.find(m=>m.of===s&&m.st&&m.st===i)};
test('todas las partidas de prueba dan un guion que se puede reproducir',()=>{
 for(let n=1;n<=40;n++){const p=partida(ctx,{semilla:n,turnos:3+n%7,r:n%2?'G':'P',t1:n%5===0,tr:n%4===0?2:0,sinK:n%3===0?2:0}),g=guion(p,J);assert(g,'sin guion '+n);
  const en={},vida={};for(const q in g.SALEN)assert(g.EQUIPO[g.SALEN[q]]);
  for(const t of g.TURNOS)for(const x of t.pasos){
   if(x.k==='entra'){assert(!en[x.pos],`semilla ${n}, ${t.titulo}: ${x.pos} ya está ocupado`);en[x.pos]=x.mon}
   if(x.k==='cambia'){assert(en[x.pos]);en[x.pos]=x.mon}
   if(x.mon)assert(g.EQUIPO[x.mon],x.mon);
   if(x.k==='usa'){assert(en[x.pos],'ataca quien no está');for(const [q,v] of Object.entries(x.a)){assert(en[q],'recibe quien no está');assert(v>=0&&v<=100);vida[en[q]]=v}assert(x.mov&&x.tipo)}
   if(x.k==='cae'){assert(en[x.pos]);en[x.pos]=null}
  }
  const dichos=g.TURNOS.flatMap(t=>t.pasos).filter(x=>x.k==='usa').length,leidos=p.ev.filter(e=>e.q==='m').length;assert.equal(dichos,leidos,'faltan ataques en '+n);
  assert.equal(g.TURNOS.flatMap(t=>t.pasos).filter(x=>x.k==='cae').length,p.ev.filter(e=>e.q==='k').length)}
});
test('un registro sin ataques no se ofrece',()=>{const p=partida(ctx,{semilla:3});p.ev=p.ev.filter(e=>e.q==='e');assert.equal(guion(p,J),null)});
test('el clima y los campos leídos salen en el guion y se quitan al acabar',()=>{const p=partida(ctx,{semilla:3});p.ev=[...p.ev.filter(e=>e.q!=='c'),{t:1,q:'c',v:'Rain'},{t:1,q:'c',v:'Grassy'},{t:2,q:'c',v:'Rain',f:1},{t:2,q:'c',v:'Sand',f:1}].sort((a,b)=>a.t-b.t);const c=guion(p,J).TURNOS.flatMap(t=>t.pasos).filter(x=>x.k==='campo').map(x=>x.v);assert.deepEqual(c,[{clima:'lluvia'},{terreno:'hierba'},{clima:null}])});
