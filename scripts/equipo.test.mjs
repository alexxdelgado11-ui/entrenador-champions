// Mi equipo: orden de velocidad, tipos, amenazas, rellenar y el plan que se guarda con el equipo. node --test scripts/equipo.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ctx,set} from './combate.mjs';
import {contexto} from './coach-fixtures.mjs';
import fs from 'node:fs';
ctx.$=()=>null;ctx.NV={};ctx.cur=()=>null;ctx.toma=ctx.toast=()=>{};ctx.$$=()=>[];
for(const f of ['cruces.js','equipo-vistas.js'])ctx.corre(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),f);
ctx.corre(`M.uso=[['Rillaboom',59],['Sneasler',50],['Kingambit',18],['Garchomp',17]];globalThis.V=EquipoVistas;globalThis.K=kEquipo()`);
const {V,K}=ctx,copia=x=>JSON.parse(JSON.stringify(x)),nom=L=>copia(L.map(o=>[o.x.s,o.yo,o.v]));
const garchomp=set('Garchomp','','','earthquake-dragonclaw','Jolly',[2,32,0,0,0,32]),incineroar=set('Incineroar','','','flareblitz','Careful',[32,0,0,0,0,0]),
 whim=set('Whimsicott','focussash','prankster','tailwind-moonblast','Timid',[2,0,0,32,0,32]);

test('quién va primero: velocidad real con puntos, naturaleza y pañuelo',()=>{
 // Garchomp Alegre con 32: (102+32+20)·1,1=169. Incineroar Cauto sin puntos: 60+20=80. Con pañuelo, 80·1,5=120
 const L=(q={},m=[garchomp,incineroar])=>nom(V.velocidades(m,[set('Kingambit','','','suckerpunch')],q,K));
 assert.deepEqual(L(),[['Garchomp',true,169],['Incineroar',true,80],['Kingambit',false,70]]);
 assert.equal(L({},[{...incineroar,i:'choicescarf'}])[0][2],120);
 assert.deepEqual(L({rival:true}).map(x=>x[0]),['Garchomp','Kingambit','Incineroar']);assert.equal(L({rival:true})[1][2],140);
 assert.equal(L({mio:true})[0][2],338);assert.deepEqual(L({raro:true}).map(x=>x[0]),['Kingambit','Incineroar','Garchomp'])
});
test('los empates se marcan solo entre uno mío y un rival',()=>{
 const e=(a,b)=>copia(V.velocidades(a,b,{},K).map(o=>o.empate));
 assert.deepEqual(e([garchomp],[garchomp]),[true,true]);assert.deepEqual(e([garchomp,garchomp],[incineroar]),[false,false,false])
});
test('tipos: quién es débil y quién pega fuerte con los ataques que lleva',()=>{
 const d=y=>V.defensa([garchomp,incineroar],K).find(v=>v.y===y),a=y=>V.ataque([garchomp,incineroar],K).find(v=>v.y===y),s=L=>copia(L.map(x=>x.s));
 assert.deepEqual(s(d('Ice').mal),['Garchomp']);assert.deepEqual(s(d('Ice').bien),['Incineroar']);assert.deepEqual(s(d('Ground').mal),['Incineroar']);
 assert.deepEqual(s(a('Steel').bien),['Garchomp','Incineroar']);assert.deepEqual(s(a('Fairy').bien),[]);
 assert.equal(V.ataque([set('Garchomp')],K).find(v=>v.y==='Steel').bien.length,0,'sin ataques no se inventa ninguno')
});
test('amenazas: la Banda Aguante cuenta, como en la calculadora',()=>{
 const L=V.amenazas([garchomp,whim],K);assert.equal(L.length,4);
 for(const r of L)for(const o of r.L)if(o.b?.hi>=100&&o.x.i==='focussash'&&o.b.k!=='surgingstrikes')assert.equal(o.tumba,false,r.p.n);
 assert(L.every((r,i)=>!i||L[i-1].v<=r.v))
});
test('rellenar no toca lo que ya estaba y no repite objeto ni Pokémon',()=>{
 const t={id:'x',name:'x',mons:[set('Garchomp','lifeorb','roughskin','earthquake','Jolly',[2,32,0,0,0,32]),incineroar]},antes=copia(t),L=V.propone(t,null,K);
 assert.deepEqual(copia(t),antes,'no cambia nada por su cuenta');const g=L.find(p=>p.i===0).y;
 assert(g.m.includes('earthquake'));assert.equal(g.m.filter(Boolean).length,4);assert.equal(g.i,'lifeorb');assert.deepEqual(copia(g.p),[2,32,0,0,0,32]);
 const M=t.mons.map((x,i)=>L.find(p=>p.i===i)?.y||x).concat(L.filter(p=>p.nuevo).map(p=>p.y));
 assert.equal(M.length,6);assert.equal(new Set(M.map(x=>x.s)).size,6);const it=M.map(x=>x.i).filter(Boolean);assert.equal(new Set(it).size,it.length)
});
test('mejores salidas: una derrota no cuenta como victoria',()=>{
 const r=(res,le)=>({res,le}),x=V.resumen([r('G',['A','B']),r('P',['A','B']),r('G',['A','C']),r('E',[])]);
 assert.deepEqual(copia([x.n,x.g,x.p]),[4,2,50]);assert.deepEqual(copia(x.leads.map(l=>[l.x.join(),l.g,l.n])),[['A,C',1,1],['A,B',1,2]])
});
test('el plan se guarda y se recupera con la copia de seguridad, y un equipo de antes sigue igual',async()=>{
 const c=contexto(),{Almacen:A,LS}=c,plan={salidas:[{n:'Contra lluvia',x:['Whimsicott','Garchomp'],nota:'Viento Afín'}],notas:'Ojo con Rillaboom'},mons=copia([garchomp,whim]);
 LS.set('teams',JSON.stringify([{id:'conplan01',name:'Con plan',ts:1,rev:1,reg:'M-D',mons,plan},{id:'sinplan01',name:'De antes',ts:1,rev:1,reg:'M-D',mons}]));await A._memoria(null);
 const {blob}=await A.copia(),R=A.valida(await blob.text()),[a,b]=copia(R.teams);
 assert.deepEqual(a.plan,plan);assert(!('plan' in b));assert.deepEqual(b.mons.map(x=>x.s),['Garchomp','Whimsicott']);
 const raro=JSON.parse(await blob.text());raro.misEquipos[0].plan={salidas:[{n:5,x:['Nadie','Garchomp'],nota:null}],notas:{}};
 assert.deepEqual(copia(A.valida(JSON.stringify(raro)).teams[0].plan.salidas[0].x),['Garchomp'])
});
test('al abrir la página, el equipo conserva el plan',()=>{
 const t=ctx.corre('valida')({id:'a',name:'a',rev:1,reg:'M-D',mons:copia([garchomp]),plan:{salidas:[],notas:'hola'}});assert.equal(t.plan.notas,'hola')
});
test('los cálculos fijados vuelven con la copia de seguridad y los rotos se tiran',async()=>{
 const c=contexto(),{Almacen:A,LS}=c,mons=copia([garchomp]),r=copia(incineroar),bueno={q:'ida',s:'Garchomp',k:'earthquake',r,a:[50,60]};
 LS.set('teams',JSON.stringify([{id:'confijos1',name:'x',ts:1,rev:1,reg:'M-D',mons,fijos:[bueno,{q:'vel',s:'Garchomp',k:'',r,a:[169,80]},{q:'otra',s:'Garchomp',k:'earthquake',r},{q:'ida',s:'Nadie',k:'earthquake',r},{q:'ida',s:'Garchomp',k:'noexiste',r},{q:'ida',s:'Garchomp',k:'earthquake',r:null}]}]));await A._memoria(null);
 const {blob}=await A.copia(),[t]=copia(A.valida(await blob.text()).teams);
 assert.deepEqual(t.fijos.map(f=>[f.q,f.k,f.r.s,f.a]),[['ida','earthquake','Incineroar',[50,60]],['vel','','Incineroar',[169,80]]])
});
test('Estudio: el daño fijado es el de la calculadora y se recalcula al cambiar los puntos',()=>{
 ctx.corre(fs.readFileSync(new URL('../equipo-estudio.js',import.meta.url),'utf8'),'equipo-estudio.js');ctx.corre('globalThis.Es=EquipoEstudio;globalThis.KS=kEstudio()');
 const f={q:'ida',s:'Garchomp',k:'earthquake',r:incineroar},m=ctx.Es.mide(f,garchomp,ctx.KS),r=ctx.golpe(garchomp,incineroar,'earthquake');
 assert.deepEqual(copia(m.a),[r.lo,r.hi]);assert(ctx.Es.mide(f,{...garchomp,p:[2,0,0,0,0,32]},ctx.KS).a[1]<m.a[1]);
 const v=ctx.Es.mide({q:'vel',s:'Garchomp',k:'',r:incineroar},garchomp,ctx.KS);assert.deepEqual(copia(v.a),[169,80]);assert.equal(v.t,'Vas primero')
});
