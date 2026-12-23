// A quién sacar, Mofa y parecidos, y una sola Mega en la selección. Salen de los combates de Alex del 23 de diciembre de 2026
// node --test scripts/relevo.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Combate,EQ,ctx} from './combate.mjs';

const FAR=['Farigiraf',74,212],RIL=['Rillaboom',53,205],REG=['Regieleki',100,155],INC=['Incineroar',100,202],HEA=['Heatran',100],SAL=['Salamence',93];
const nuevo=(...a)=>{const c=new Combate(...a);c.menu();return c},de=(c,s)=>c.E.yo.findIndex(r=>r?.s===s),veto=(c,s)=>c.E.yo[de(c,s)].fx?.veto||{},accion=(c,s)=>c.p.jugada().j.find(a=>a.u===de(c,s)),ESTADO=k=>ctx.datos.moves[k]?.c==='-';
const LISTA=[['Farigiraf',157,212],['Rillaboom',109,205],['Camerupt',0,175],['Regieleki',155,155]];

test('selección: nunca dos Megas, dice cuál evoluciona y la respuesta es uno de los cuatro',()=>{
 const m=l=>l.map(s=>({s,ps:100,vistos:[]})),mios=ctx.descodifica(EQ).mons.map(x=>x.s);let planes=0;
 for(const riv of [['Raichu','Salamence','Primarina','Rillaboom','Sneasler','Heatran'],['Torkoal','Venusaur','Garchomp','Incineroar','Farigiraf','Kingambit'],['Pelipper','Archaludon','Dragonite','Milotic','Gengar','Weavile'],['Tyranitar','Excadrill','Whimsicott','Charizard','Metagross','Sylveon']]){
  const p=ctx.hazPanel(()=>{});p.equipos([ctx.descodifica(EQ)]);p.pon({fase:'s',yo:m(mios),riv:m(riv)});const v=p.previa(),q=[...v.e.salen,...v.e.detras],megas=q.filter(s=>['Camerupt','Floette-Eternal'].includes(s));
  assert.equal(new Set(q).size,4);assert(megas.length<2,q.join());assert.equal(v.e.mega,megas[0]||'');for(const r of v.riv)assert(q.includes(r.con));const h=p.escena();assert.equal(/<u>Mega<\/u>/.test(h),megas.length===1);planes+=!!v.e.plan;
  if(v.e.plan==='trickroom')assert(v.e.salen.includes('Farigiraf'))}
});
test('con Mofa no se propone Refuerzo ni otro movimiento de estado, y vuelve a los tres turnos',()=>{
 const c=nuevo([FAR,REG],[HEA,SAL]);c.turno('¡El Heatran rival ha usado Mofa!','');
 assert.equal(veto(c,'Farigiraf').mofa.s,1,'Regieleki no lleva ninguno de estado: iba a Farigiraf');
 for(let k=0;k<2;k++){const a=accion(c,'Farigiraf');assert(a.q==='c'||!ESTADO(a.k),a.k);const h=c.p.escena();assert.match(h,/Mofa/);assert.match(h,/vetado/);assert(!h.includes('pa-ref'),'ni el daño con Refuerzo');c.turno('¡El Heatran rival ha usado Protección!','')}
 assert.equal(c.E.turno,4);assert(!c.p.escena().includes('vetado'),'ya se ha pasado')
});
test('si ya se había movido, Mofa le cuenta un turno más',()=>{
 const c=nuevo([FAR,REG],[HEA,SAL]);c.turno('¡Farigiraf ha usado Protección!','','¡El Heatran rival ha usado Mofa!','');assert.equal(veto(c,'Farigiraf').mofa,undefined,'se había protegido');
 c.turno('¡Farigiraf ha usado Psíquico!','','¡El Heatran rival ha usado Mofa!','');assert.equal(veto(c,'Farigiraf').mofa.h,5)
});
test('Mofa fallada, bloqueada o borrada al cambiar no deja nada',()=>{
 for(const m of ['¡Pero ha fallado!','¡Farigiraf se ha protegido!','No afecta a Farigiraf.']){const c=nuevo([FAR,REG],[HEA,SAL]);c.turno('¡El Heatran rival ha usado Mofa!',m,'');assert.equal(veto(c,'Farigiraf').mofa,undefined,m)}
 const c=nuevo([FAR,REG],[HEA,SAL]);c.turno('¡El Heatran rival ha usado Mofa!','');c.yo=[INC,REG];c.foto();c.menu();c.yo=[FAR,REG];c.foto();c.menu();assert.equal(veto(c,'Farigiraf').mofa,undefined,'al salir se quita')
});
test('si pudo ser cualquiera de los dos, el mensaje que lo nombra lo aclara',()=>{
 const c=nuevo([FAR,['Floette',100,169]],[HEA,SAL]);c.turno('¡El Heatran rival ha usado Mofa!','');assert.equal(veto(c,'Farigiraf').mofa.s,.5);assert.equal(veto(c,'Floette-Eternal').mofa.s,.5);
 c.foto('¡Floette no puede usar Paz Mental por culpa de la mofa!');assert.equal(veto(c,'Floette-Eternal').mofa.s,1);assert.equal(veto(c,'Farigiraf').mofa,undefined)
});
test('sin haber leído Mofa, «no puede usar» basta; y si luego usa uno de estado, es que ya puede',()=>{
 const c=nuevo([FAR,REG],[HEA,SAL]);c.turno('¡Farigiraf no puede usar Refuerzo por culpa de la mofa!','');assert.equal(veto(c,'Farigiraf').mofa.s,1);assert.equal(c.E.turno,2);
 c.turno('¡Farigiraf ha usado Refuerzo!','');assert.equal(veto(c,'Farigiraf').mofa,undefined)
});
test('Otra Vez obliga a repetir y Anulación prohíbe solo ese movimiento',()=>{
 let c=nuevo([FAR,REG],[['Whimsicott',100],SAL]);c.turno('¡Farigiraf ha usado Refuerzo!','','¡El Whimsicott rival ha usado Otra Vez!','¡Farigiraf ha recibido los efectos de Otra Vez!','');
 assert.equal(veto(c,'Farigiraf').otra.k,'helpinghand');const a=accion(c,'Farigiraf');assert(a.q==='c'||a.k==='helpinghand',a.k);
 c=nuevo([FAR,REG],[['Gengar',100],SAL]);c.turno('¡Farigiraf ha usado Psíquico!','','¡El Gengar rival ha usado Anulación!','¡Psíquico de Farigiraf ha sido anulado!','');assert.equal(veto(c,'Farigiraf').anula.k,'psychic');assert.notEqual(accion(c,'Farigiraf').k,'psychic')
});
test('Golpe Mordaza deja al rival sin sus ataques de sonido',()=>{
 const c=nuevo([FAR,INC],[HEA,SAL]);c.turno('¡El Salamence rival ha usado Vozarrón!','','¡Incineroar ha usado Golpe Mordaza!',[()=>c.riv=[HEA,['Salamence',50]]]);const r=c.E.riv.find(r=>r.s==='Salamence');assert.equal(r.fx.veto.sonido.h,2);assert.match(c.p.escena(),/Sin sonido/);assert(!c.p.jugada().peligro.some(p=>p.k==='hypervoice'));
 c.turno('¡El Heatran rival ha usado Protección!','');assert.doesNotMatch(c.p.escena(),/Sin sonido/)
});
test('ha caído uno: dice a quién sacar, solo entre los de la lista, y no cambia nada de lo que sabe',()=>{
 const c=nuevo([FAR,['Camerupt',100,175]],[HEA,SAL]);c.foto('¡El Heatran rival ha usado Tierra Viva!');c.yo[1]=['Camerupt',0,175];c.foto();c.foto('¡Camerupt se ha debilitado!');c.yo=[FAR,null];c.foto();
 for(const s of ['Regieleki','Rillaboom','Incineroar'])c.E.yo.push({s,ps:100,vistos:[]});assert.equal(c.p.relevo().seguro,false,'aún no se sabe a quién se ha traído');for(let k=0;k<40;k++)c.foto('',{lista:LISTA});
 const limpio=()=>JSON.stringify(c.E,(k,v)=>k==='ajk'||k==='aj'?undefined:v),a=limpio(),v=c.p.relevo();assert.equal(limpio(),a);assert.equal(v.q,'k');assert(v.seguro);
 assert.deepEqual([...v.ops.flatMap(o=>o.is)].sort(),[de(c,'Rillaboom'),de(c,'Regieleki')].sort());assert.equal(Math.round(c.E.yo[de(c,'Rillaboom')].ps),53);
 const h=c.p.escena();assert.match(h,/Saca a</);assert(!h.includes('pa-r"'),'las tarjetas no tapan la lista');assert(!/undefined|NaN|null/.test(h),h);
 c.yo=[FAR,REG];c.foto('¡Adelante, Regieleki!');c.foto();c.menu();assert.equal(c.p.relevo(),null);assert.doesNotMatch(c.p.escena(),/pa-rel/)
});
test('con el panel abierto a mitad de combate, los de la lista salen del equipo aunque lleven mote',()=>{
 const c=nuevo([FAR,RIL],[HEA,SAL]);for(let k=0;k<3;k++)c.foto('',{lista:[['Courtois',157,212],['Donking',109,205],['Xx',0,999],['TDH',155,155]]});assert(c.E.yo.some(r=>r.s==='Regieleki'&&r.traido))
});
test('vuelve con Ida y Vuelta: el que sale es él y no se propone a sí mismo ni a los caídos',()=>{
 const c=nuevo([FAR,RIL],[HEA,SAL]);c.foto('¡Rillaboom ha usado Ida y Vuelta!');c.foto();for(let k=0;k<3;k++)c.foto('',{lista:LISTA});
 const v=c.p.relevo();assert.equal(v.q,'v');assert.deepEqual([...v.ops.map(o=>[...o.is])],[[de(c,'Regieleki')]]);assert.match(c.p.escena(),/Regieleki/)
});
test('al abrir la lista para cambiar, dice por quién; al cerrarla vuelven las tarjetas',()=>{
 const c=nuevo([FAR,RIL],[HEA,SAL]);for(let k=0;k<3;k++)c.foto('',{lista:LISTA});const v=c.p.relevo();assert.equal(v.q,'c');assert([de(c,'Farigiraf'),de(c,'Rillaboom')].includes(v.ops[0].por));assert.match(c.p.escena(),/en lugar de/);
 c.menu();assert.match(c.p.escena(),/pa-m/);assert.doesNotMatch(c.p.escena(),/pa-rel/)
});
test('caen los dos a la vez: propone una pareja; y si el rival también cambia, sigue contestando',()=>{
 const L=[['Farigiraf',0,212],['Camerupt',0,175],['Regieleki',155,155],['Incineroar',202,202]],c=nuevo([FAR,['Camerupt',100,175]],[HEA,SAL]);c.foto('¡El Salamence rival ha usado Vozarrón!');c.yo=[['Farigiraf',0,212],['Camerupt',0,175]];c.foto();c.foto('¡Farigiraf se ha debilitado!');c.foto('¡Camerupt se ha debilitado!');c.yo=[null,null];for(let k=0;k<3;k++)c.foto('',{lista:L});
 assert.equal(c.p.relevo().ops[0].is.length,2);assert.match(c.p.escena(),/Saca a estos dos/);
 for(const r of c.E.riv)r.ps=0;c.E.act[1]=[null,null];const v=c.p.relevo();assert.equal(v.ops[0].is.length,2);assert(!/undefined|NaN|null/.test(c.p.escena()))
});
// Los tres fallos que encontró el revisor
test('la lista también se lee con el botón «Info Pokémon» abajo, al caer uno y al cambiar',()=>{
 const c=nuevo([FAR,['Camerupt',100,175]],[HEA,SAL]);for(const s of ['Regieleki','Rillaboom','Incineroar'])c.E.yo.push({s,ps:100,vistos:[]});c.foto('¡El Heatran rival ha usado Tierra Viva!');c.yo[1]=['Camerupt',0,175];c.foto();c.foto('¡Camerupt se ha debilitado!');c.yo=[FAR,null];for(let k=0;k<4;k++)c.foto('',{lista:LISTA,sustituto:true});
 const v=c.p.relevo();assert(v.seguro);assert.deepEqual([...v.ops.flatMap(o=>o.is)].sort(),[de(c,'Rillaboom'),de(c,'Regieleki')].sort());assert.doesNotMatch(c.p.escena(),/pa-r"/);assert.equal(c.E.turno,1);
 const d=nuevo([FAR,RIL],[HEA,SAL]);for(let k=0;k<4;k++)d.foto('',{lista:LISTA,sustituto:true});assert.equal(d.p.relevo().q,'c')
});
test('«ha u5ado Mofa» es de quien la lanza, no de quien la recibe',()=>{
 const c=nuevo([FAR,REG],[HEA,SAL]);c.turno('¡El Heatran rival ha u5ado Mofa!','');assert.equal(veto(c,'Farigiraf').mofa.s,1);assert.equal(c.E.riv.find(r=>r.s==='Heatran').fx?.veto?.mofa,undefined);assert(c.E.riv.find(r=>r.s==='Heatran').vistos.includes('taunt'))
});
test('«no puede usar Mofa» u «Otra Vez» no pone a nadie bajo Mofa ni Otra Vez',()=>{
 const c=nuevo([FAR,REG],[['Whimsicott',100],SAL]);c.turno('¡El Whimsicott rival ha usado Viento Afín!','');
 for(const m of ['Mofa','Otra Vez']){c.turno(`¡El Whimsicott rival no puede usar ${m}!`,'');assert.deepEqual(Object.keys(c.E.riv.find(r=>r.s==='Whimsicott').fx?.veto||{}),[],m)}
});
test('«a causa de la Mofa» no se toma por un «ha usado» torcido, se haya leído antes Mofa o no',()=>{
 for(const antes of [0,1])for(const m of ['a causa de la Mofa','a causa de Mofa','por culpa de la mofa','debido a la mofa']){const c=nuevo([FAR,REG],[HEA,SAL]);if(antes)c.turno('¡El Heatran rival ha usado Mofa!','');const t=c.E.turno;c.turno(`¡Farigiraf no puede usar Refuerzo ${m}!`,'');
  assert.equal(c.E.turno,t+1,m);assert.equal(veto(c,'Farigiraf').mofa.s,1,m);const a=accion(c,'Farigiraf');assert(a.q==='c'||!ESTADO(a.k),m);assert.equal((c.E.reg?.ev||[]).filter(e=>e.k==='taunt').length,antes,m)}
});
