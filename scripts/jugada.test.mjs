// La mejor jugada del turno, en situaciones con una respuesta clara. node --test scripts/jugada.test.mjs
// Lo que rinde en partidas enteras se mide aparte, con Showdown: node scripts/jugada-showdown.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Combate,ctx,set,equipo} from './combate.mjs';

const eq=l=>equipo(l.map(x=>set(...x))),r=(s,ps=100,vistos=[],x={})=>({s,ps,vistos,campo:true,en:9,bo:[0,0,0,0,0,0],st:'',fx:{desde:1},...x});
// yo y riv: los que están en el campo van primero; el resto, a la reserva
function mesa(e,yo,riv,x={}){const p=ctx.hazPanel(()=>{});p.equipos([ctx.descodifica(eq(e))]);p.pon({fase:'c',visto:Date.now(),yo,riv,act:[[0,1].filter(i=>yo[i]),[0,1].filter(i=>riv[i])],turno:3,movido:false,campo:{},...x});return p}
const de=(j,u)=>j.j.find(a=>a.u===u);
const GAR=['Garchomp','','roughskin','earthquake-dragonclaw-rockslide-protect','Jolly',[2,32,0,0,0,32]],INC=['Incineroar','','intimidate','fakeout-flareblitz-throatchop-partingshot','Adamant',[32,32,2,0,0,0]],
 WHI=['Whimsicott','','prankster','tailwind-moonblast-encore-protect','Timid',[2,0,0,32,0,32]],FAR=['Farigiraf','','armortail','psychic-helpinghand-trickroom-protect','Calm',[29,0,14,0,23,0]];

test('si puede debilitar seguro antes de que le peguen, ataca a ese',()=>{
 const p=mesa([GAR,INC],[r('Garchomp',40),r('Incineroar',90)],[r('Torkoal',100),r('Milotic',12)]),j=p.jugada();
 assert(j.ko.find(x=>x.t===11).p>.8,JSON.stringify(j))
});
test('Sorpresa solo se propone recién salido, nunca contra un fantasma y nunca dos turnos seguidos',()=>{
 const e=[INC,GAR],yo=()=>[r('Incineroar'),r('Garchomp')],riv=()=>[r('Gengar'),r('Milotic')];
 let j=mesa(e,yo(),riv()).jugada();assert(!j.j.some(a=>a.k==='fakeout'),'lleva desde el turno 1');
 const nuevo=yo();nuevo[0].fx={desde:3};j=mesa(e,nuevo,riv()).jugada();for(const a of j.j)if(a.k==='fakeout')assert.deepEqual([...a.ts],[11],'a Gengar no le hace nada');
 const c=yo();c[0].fx={desde:3};j=mesa(e,c,riv(),{reg:{ev:[{t:3,q:'m',w:0,k:'fakeout'}],tu:[]}}).jugada();assert(!j.j.some(a=>a.k==='fakeout'))
});
test('con un objeto Elegido, solo el movimiento al que está atado',()=>{
 const e=[['Garchomp','choicescarf','roughskin','earthquake-dragonclaw-rockslide-stompingtantrum','Jolly',[2,32,0,0,0,32]],INC],j=mesa(e,[r('Garchomp'),r('Incineroar')],[r('Milotic'),r('Kingambit')],{reg:{ev:[{t:2,q:'m',w:0,k:'dragonclaw'}],tu:[]}}).jugada(),a=de(j,0);
 assert(a.q==='c'||a.k==='dragonclaw',JSON.stringify(a))
});
test('Viento Afín no se propone si ya está puesto ni Reflejo dos veces',()=>{
 const j=mesa([WHI,GAR],[r('Whimsicott'),r('Garchomp')],[r('Milotic'),r('Sneasler')],{viento:[3,null]}).jugada();assert.notEqual(de(j,0).k,'tailwind')
});
test('Espacio Raro no se propone en su último turno: se acaba solo',()=>{
 // Gengar es rápido y no pega a Incineroar: con turnos por delante compensa quitarlo, en el último no
 const GEN=(x=>['Gengar',x.i,x.a,x.m.join('-'),x.n,x.p])(ctx.elegido4('Gengar')),usa=raro=>de(mesa([FAR,GEN],[r('Farigiraf'),r('Gengar')],[r('Incineroar'),r('Weavile')],{turno:6,raro}).jugada(),0).k==='trickroom';
 assert.equal(usa(5),true,'quedan turnos');assert.equal(usa(2),false,'es el quinto y último')
});
test('si el rótulo corrige los turnos de Espacio Raro, la jugada se vuelve a calcular',()=>{
 const x=ctx.elegido4('Gengar'),p=mesa([FAR,['Gengar',x.i,x.a,x.m.join('-'),x.n,x.p]],[r('Farigiraf'),r('Gengar')],[r('Incineroar'),r('Weavile')],{turno:6,raro:6});
 assert.equal(de(p.jugada(),0).k,'trickroom');p.estado().raro=2;assert.notEqual(de(p.jugada(),0).k,'trickroom')
});
test('protegerse otra vez seguida vale menos que la primera',()=>{
 const yo=x=>[r('Garchomp',20,[],x),r('Incineroar',60)],riv=()=>[r('Weavile',100,['icepunch','tripleaxel']),r('Milotic',100,['icebeam'])],uno=mesa([GAR,INC],yo({}),riv()).jugada(),dos=mesa([GAR,INC],yo({pro:2,proN:1}),riv()).jugada();
 assert.equal(de(uno,0).k,'protect','lo debilitan de un golpe y va después: se protege');assert(dos.v<uno.v)
});
test('el peligro dice quién me debilita y con qué',()=>{
 const j=mesa([GAR,INC],[r('Garchomp',60),r('Incineroar')],[r('Torkoal'),r('Milotic',100,['icebeam'])]).jugada();assert(j.peligro.some(x=>x.a===0&&x.r===11&&x.k==='icebeam'),JSON.stringify(j.peligro))
});
test('nadie ataca a través de Cola Armadura con prioridad',()=>{
 const n=[r('Incineroar'),r('Garchomp')];n[0].fx={desde:3};const j=mesa([INC,GAR],n,[r('Farigiraf',100,[],{a:'armortail'}),r('Milotic')]).jugada();assert(!j.j.some(a=>a.k==='fakeout'))
});
test('la propuesta no cambia por un 1 % de vida leído distinto, y mientras se juega el turno es la misma',()=>{
 const yo=[r('Garchomp',71),r('Farigiraf',64)],riv=[r('Milotic',80),r('Kingambit',77)],p=mesa([GAR,FAR],yo,riv),a=p.jugada().clave;for(const v of [79,81,80,78]){p.estado().riv[0].ps=v;assert.equal(p.jugada().clave,a)}
 p.estado().movido=true;p.estado().riv[0].ps=10;const j=p.jugada();assert.equal(j.clave,a);assert.equal(j.pasada,1);p.estado().turno++;assert.equal(p.jugada(),null,'la de otro turno no se enseña')
});
test('un cambio solo se propone a uno que ya se sabe que se ha traído',()=>{
 const e=[GAR,INC,WHI,FAR],yo=[r('Garchomp',5),r('Incineroar',5),r('Whimsicott'),r('Farigiraf',100,[],{campo:false})],j=mesa(e,yo,[r('Weavile'),r('Milotic')]).jugada();for(const l of [j.j,j.otra||[]])for(const a of l)if(a.q==='c')assert.equal(a.r,2)
});
test('buscar la jugada no toca lo que sabe el panel (ni las Megas de prueba)',()=>{
 const e=[['Charizard','charizarditey','blaze','heatwave-solarbeam-airslash-protect','Timid',[2,0,0,32,0,32]],INC],p=mesa(e,[r('Charizard'),r('Incineroar')],[r('Kangaskhan'),r('Milotic')]);p.escena();
 const limpio=()=>JSON.stringify(p.estado(),(k,v)=>k==='ajk'||k==='aj'?undefined:v),a=limpio(),j=p.jugada();assert.equal(limpio(),a);assert.equal(j.mega,0,'Charizard megaevoluciona');assert.match(p.escena(),/<i>Mega<\/i>/)
});
test('selección: cuatro distintos del equipo, y nada si no se conocen los equipos',()=>{
 const l=['Garchomp','Incineroar','Whimsicott','Farigiraf','Milotic','Kingambit'],e=l.map(s=>{const x=ctx.elegido4(s);return [s,x.i,x.a,x.m.join('-'),x.n,x.p]}),m=l=>l.map(s=>({s,ps:100,vistos:[]})),p=mesa(e,m(l),m(['Sneasler','Pelipper','Archaludon','Rillaboom','Gengar','Dragonite']),{fase:'s',act:[[],[]]}),v=p.previa(),q=[...v.e.salen,...v.e.detras];
 assert.equal(new Set(q).size,4);assert(q.every(s=>l.includes(s)));assert.equal(v.riv.length,6);assert.match(p.escena(),/Saca/);
 p.estado().yo=[];assert.equal(p.previa(),null);assert.match(p.escena(),/Equipo rival/)
});
