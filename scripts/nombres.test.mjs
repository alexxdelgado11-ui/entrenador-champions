// Leer mal el nombre no cambia de Pokémon: los 289 con letras cambiadas, letras perdidas, motes y espejos. node --test scripts/nombres.test.mjs
// Con «node scripts/nombres.test.mjs --lista» escribe el porcentaje y los que fallan
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Combate,ctx} from './combate.mjs';

const D=ctx.datos,B=D.mons.filter(m=>!m.of&&!m.bo),c0=new Combate([],[]),lee=t=>c0.p.posibles(t),norma=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
// Letras que el lector de Windows confunde de verdad, y una cualquiera
const CONFUNDE={i:'l',l:'i',o:'0',a:'o',e:'c',c:'e',u:'v',v:'u',n:'h',h:'n',m:'n',r:'n',s:'5',t:'f',g:'q',b:'8',z:'2',d:'o',p:'n',k:'x',f:'t',q:'g',y:'v',w:'v',x:'k',j:'i'};
const cambia=(t,i)=>t.slice(0,i)+(CONFUNDE[t[i]]||'x')+t.slice(i+1),pierde=(t,i)=>t.slice(0,i)+t.slice(i+1);
const base=m=>{const p=m.n.split('-')[0];return m.n.includes('-')&&m.e.startsWith(p+' ')?p:m.e};
function mide(f){const mal=[],dudas=[];let n=0,ok=0;for(const m of B){const t=norma(base(m));for(let i=0;i<t.length;i++){const z=lee(f(t,i));n++;if(z.ids.includes(m.n)&&z.bases===1)ok++;else if(z.ids.includes(m.n)||!z.ids.length)dudas.push(m.e+' «'+f(t,i)+'»');else mal.push(m.e+' «'+f(t,i)+'» → '+z.ids)}}return {n,ok,dudas,mal}}
const uno=mide(cambia),dos=mide(pierde);
if(process.argv.includes('--lista'))for(const [k,r] of [['Una letra cambiada',uno],['Una letra perdida',dos]])console.log(`${k}: ${r.ok}/${r.n} (${(100*r.ok/r.n).toFixed(1)} %) · lo decide el dibujo o se espera a otra foto: ${r.dudas.length} · se confunde con otro: ${r.mal.length}\n  dudas: ${r.dudas.join(', ')}\n  mal: ${r.mal.join(', ')}`);

test('los 289 se leen con su nombre exacto',()=>{assert.equal(B.length,289);for(const m of B)for(const n of [m.e,m.n,base(m)]){const z=lee(norma(n));assert(z.ids.includes(m.n)&&z.bases===1,n+' → '+z.ids)}});
test('con una letra cambiada o perdida acierta más del 98 %',()=>{for(const r of [uno,dos])assert(r.ok/r.n>.98,(100*r.ok/r.n).toFixed(1)+' %')});
test('los nombres cortos aguantan una letra mal leída',()=>{for(const [t,s] of [['gengor','Gengar'],['rotorn','Rotom'],['sclzor','Scizor'],['raichv','Raichu'],['abso','Absol'],['latlas','Latias'],['latlos','Latios']])assert(lee(t).ids.includes(s),t+' → '+lee(t).ids)});
test('las eles que el lector escribe como barra cuentan como eles',()=>{const c=new Combate([['Mudsda/e',100,177],['/ncineroar',100,202]],[['Ri//aboom',100],['Aerodacty\\',100]]);c.menu();assert.equal([0,1].map(n=>c.E.act[n].map(i=>(n?c.E.riv:c.E.yo)[i]?.s).join()).join(),'Mudsdale,Incineroar,Rillaboom,Aerodactyl')});
test('Latias y Latios no se confunden: si no se sabe cuál es, no se elige',()=>{
 assert.deepEqual([...lee('latias').ids],['Latias']);assert.deepEqual([...lee('latios').ids],['Latios']);assert.equal(lee('latis').bases,2);assert.notEqual(lee('latlds').bases,1);
 const c=new Combate([['Farigiraf',100,224],['Incineroar',100,202]],[['Latias',100],['Latios',100]]);c.menu();assert.equal([...c.E.act[1]].map(i=>c.E.riv[i].s).join(),'Latias,Latios');
 c.turno('¡El Latios rival ha usado Pulso Dragón!','');assert.equal(c.E.riv.find(r=>r.s==='Latios').vistos[0],'dragonpulse');assert.equal(c.E.riv.find(r=>r.s==='Latias').vistos.length,0)
});
test('las megas se reconocen por su nombre y por el de su forma normal',()=>{for(const g of D.mons.filter(m=>m.of&&m.st&&P(m.of))){const z=lee(norma(g.e));assert(z.ids.includes(g.of),g.e+' → '+z.ids)}function P(s){return B.some(m=>m.n===s)}});
test('un Pokémon confirmado no cambia por una lectura dudosa, y sí si se lee otro dos veces',()=>{
 const c=new Combate([['Farigiraf',100,224],['Incineroar',100,202]],[['Latias',100],['Garchomp',100]]);c.menu();const i=c.E.act[1][0];
 c.riv=[['Latios',100],['Garchomp',100]];c.foto();assert.equal(c.E.riv[i].s,'Latias','una sola vez no basta');c.foto();c.foto();assert.equal(c.E.riv[c.E.act[1][0]].s,'Latios');assert.equal(c.E.riv.length,2,'es el mismo, corregido')
});
test('motes y espejos: cada uno en su lado',()=>{
 const c=new Combate([['Farigiraf',100,224],['Pepito',100,202]],[['Farigiraf',100],['Incineroar',100]]);c.E.yo=[{s:'Farigiraf',ps:100,vistos:[]},{s:'Incineroar',ps:100,vistos:[],mote:'pepito'}];c.menu();
 assert.deepEqual([0,1].map(n=>c.E.act[n].map(i=>(n?c.E.riv:c.E.yo)[i].s).join()),['Farigiraf,Incineroar','Farigiraf,Incineroar']);
 c.riv=[['Farlgiraf',100],['lncineroar',100]];c.yo=[['Farigirof',100,224],['Pepifo',100,202]];c.foto();c.foto();assert.equal(c.E.yo.length,2);assert.equal(c.E.riv.length,2);
 c.turno('¡Pepito ha usado Envite Ígneo!','');assert.equal(c.E.yo[1].vistos[0],'flareblitz');assert.equal(c.E.riv[1].vistos.length,0)
});
