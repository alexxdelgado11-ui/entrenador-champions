// Competitivo, Ilusión y las habilidades que responden solas, con combates simulados foto a foto. node --test scripts/panel-habilidades.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Combate,EQ,ctx,set,equipo} from './combate.mjs';

const FAR=['Farigiraf',100,224],INC=['Incineroar',100,202],KIN=['Kingambit',100],SAL=['Salamence',100],LAT=['Latias',100];
const riv=(c,s)=>c.E.riv.find(r=>r?.s===s),yo=(c,s)=>c.E.yo.find(r=>r?.s===s),bo=r=>[...(r?.bo||[0,0,0,0,0,0])],iR=(c,s)=>c.E.riv.findIndex(r=>r?.s===s),iY=(c,s)=>c.E.yo.findIndex(r=>r?.s===s);
const nuevo=(...a)=>{const c=new Combate(...a);c.menu();return c},texto=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const inti=(c,s='Incineroar',n=0)=>{for(let k=0;k<2;k++)c.foto('',{cartel:['Intimidación',s,n]})};

test('Intimidación contra Competitivo: el Ataque queda en +1 se lea lo que se lea',()=>{
 const BAJA='¡El Ataque del Kingambit rival ha disminuido!',SUBE='¡El Ataque del Kingambit rival ha aumentado mucho!',CART={cartel:['Competitivo','Kingambit',1]};
 for(const [q,pasos] of [['nada',[]],['solo la bajada',[[BAJA],[BAJA]]],['la bajada y el cartel',[[BAJA],['',CART],['',CART]]],['solo el cartel',[['',CART]]],['todo',[[BAJA],[BAJA],['',CART],[SUBE],[SUBE],[SUBE]]],['solo la subida',[[SUBE],[SUBE]]],['la subida sin cartel',[[BAJA],[SUBE]]]]){
  const c=new Combate([FAR,INC],[KIN,LAT]);c.foto();inti(c);for(const p of pasos)c.foto(...p);c.menu();
  assert.equal(bo(riv(c,'Kingambit'))[1],1,q);assert.equal(bo(riv(c,'Latias'))[1],-1,'el otro sí baja: '+q);
  const h=texto(c.p.escena());assert.match(h,/Competitivo : Ataque \+2/,q);assert.match(h,/Ahora está en \+1/,q);assert.match(h,/▲ Atq \+1/,q);
  c.menu();c.menu();assert.equal(bo(riv(c,'Kingambit'))[1],1,'no se acumula: '+q)}
});
test('con Competitivo, el daño del rival usa el nivel de verdad',()=>{
 const c=new Combate([FAR,INC],[KIN,LAT]);c.foto();const i=iR(c,'Kingambit'),j=iY(c,'Farigiraf'),a=c.p.dano(1,i,j,'ironhead');inti(c);c.menu();const b=c.p.dano(1,i,j,'ironhead');assert(Math.abs((b.l+b.h)/(a.l+a.h)-1.5)<.05,'×1,5 y no ×0,67')
});
test('Tenacidad sube el At. Esp., también con Alarido, y a los míos les pasa igual',()=>{
 let c=new Combate([FAR,INC],[['Milotic',100],LAT]);c.foto();inti(c);c.menu();assert.deepEqual(bo(riv(c,'Milotic')).slice(1,4),[-1,0,2]);assert.match(texto(c.p.escena()),/Tenacidad : At\. Esp\. \+2/);
 c=nuevo([['Kingambit',100,207],INC],[SAL,LAT],equipo([set('Kingambit','lifeorb','defiant','ironhead-suckerpunch-protect-kowtowcleave'),set('Incineroar','','intimidate','flareblitz')]));
 c.turno('¡El Latias rival ha usado Viento Hielo!',[()=>c.yo=[['Kingambit',88,207],['Incineroar',90,202]]],'');assert.deepEqual([bo(yo(c,'Kingambit'))[1],bo(yo(c,'Kingambit'))[5]],[2,-1]);assert.deepEqual([bo(yo(c,'Incineroar'))[1],bo(yo(c,'Incineroar'))[5]],[0,-1])
});
test('bajarse uno mismo algo no activa Competitivo',()=>{
 for(const m of ['','¡La Defensa del Annihilape rival ha disminuido!']){const c=nuevo([FAR,INC],[['Annihilape',100],LAT]);c.turno('¡El Annihilape rival ha usado A Bocajarro!',[()=>c.yo=[FAR,['Incineroar',30,202]]],m,'');assert.deepEqual(bo(riv(c,'Annihilape')).slice(1,3),[0,-1],m)}
});
test('Respondón sube, Coraza Reflejo devuelve la bajada y Perro Guardián gana Ataque',()=>{
 let c=new Combate([FAR,INC],[['Serperior',100],LAT]);c.foto();riv(c,'Serperior').a='contrary';inti(c);c.menu();assert.equal(bo(riv(c,'Serperior'))[1],1);
 c=new Combate([FAR,INC],[['Corviknight',100],LAT]);c.p.datos({uso:JSON.parse(fs.readFileSync(new URL('../torneos-jugados/uso.json',import.meta.url)))});c.foto();inti(c);c.menu();assert.equal(bo(riv(c,'Corviknight'))[1],0);assert.equal(bo(yo(c,'Incineroar'))[1],-1);
 c=new Combate([FAR,INC],[['Mabosstiff',100],LAT]);c.foto();riv(c,'Mabosstiff').a='guarddog';inti(c);c.menu();assert.equal(bo(riv(c,'Mabosstiff'))[1],1)
});
test('Firmeza, Justiciero y Autoestima cuentan aunque se escape su mensaje, y una sola vez si se lee',()=>{
 for(const m of ['','¡La Defensa del Archaludon rival ha aumentado!']){const c=nuevo([FAR,INC],[['Archaludon',100],LAT]);c.turno('¡Incineroar ha usado Golpe Mordaza!',[()=>c.riv=[['Archaludon',80],LAT]],m,'');assert.equal(bo(riv(c,'Archaludon'))[2],1,'Firmeza '+m)}
 let c=nuevo([FAR,INC],[['Lucario',100],LAT]);riv(c,'Lucario').a='justified';c.turno('¡Incineroar ha usado Golpe Mordaza!',[()=>c.riv=[['Lucario',70],LAT]],'');assert.equal(bo(riv(c,'Lucario'))[1],1);
 c=nuevo([FAR,INC],[['Gyarados',100],LAT]);riv(c,'Gyarados').a='moxie';c.foto('¡El Gyarados rival ha usado Cascada!');c.yo=[FAR,['Incineroar',0,202]];c.foto('¡Incineroar se ha debilitado!');c.foto();c.yo=[FAR,null];c.menu();assert.equal(bo(riv(c,'Gyarados'))[1],1)
});

// ---------- Ilusión
const SEIS=['Latias','Salamence','Zoroark','Rillaboom','Heatran','Kingambit'];
const con=(r,l=SEIS,eq)=>{const c=nuevo([FAR,INC],r,eq);c.E.ini=true;for(const s of l)if(!riv(c,s))c.E.riv.push({s,ps:100,vistos:[]});return c};
const es=(c,como)=>{assert(c.E.act[1].includes(iR(c,'Zoroark')),'Zoroark en el campo');assert(!c.E.act[1].includes(iR(c,como)));assert.equal(c.E.ilu?.z,iR(c,'Zoroark'))};
test('un ataque imposible para el disfraz descubre a Zoroark en el momento',()=>{
 const c=con([LAT,SAL]);c.foto('¡El Latias rival ha usado Tajo Umbrío!');es(c,'Latias');const h=c.p.escena(),t=texto(h);
 assert.match(t,/Ese Latias es Zoroark/);assert.match(t,/Ha usado Tajo Umbrío y no puede tenerlo/);assert.match(t,/Parece Latias/);
 c.foto('¡El Latias rival ha usado Tajo Umbrío!');c.foto();c.menu();es(c,'Latias');assert.deepEqual([...riv(c,'Zoroark').vistos],['nightslash']);assert.deepEqual([...riv(c,'Latias').vistos],[]);
 const m=c.E.reg.ev.filter(e=>e.q==='m');assert.equal(m.length,1,'una vez');assert.equal(m[0].w,10+iR(c,'Zoroark'));
 // Desde ahí, todo va para él: daño, velocidad y consejo
 assert.equal(c.p.dano(0,iY(c,'Farigiraf'),iR(c,'Zoroark'),'psychic').hi,0,'Psíquico no le afecta');c.turno('¡El Latias rival ha usado Pulso Umbrío!','');assert(riv(c,'Zoroark').vistos.includes('darkpulse'));
 const j=c.p.jugada();assert(j.j.some(a=>a.ts?.includes(10+iR(c,'Zoroark')))||j.j.length)
});
test('la vida del disfrazado es de Zoroark, y el de verdad sale después con la suya',()=>{
 const c=con([LAT,SAL]);c.turno('¡Incineroar ha usado Golpe Mordaza!',[()=>c.riv=[['Latias',55],SAL]]);c.foto('¡El Latias rival ha usado Tajo Umbrío!');assert(Math.abs(riv(c,'Zoroark').ps-55)<2);assert.equal(riv(c,'Latias').ps,100);
 c.foto('¡Rival retira a Latias!');assert.equal(c.E.act[1][0],iR(c,'Zoroark'));c.riv=[['Heatran',100],SAL];c.foto('¡Rival saca a Heatran!');c.foto();c.menu();assert.equal(c.E.ilu,null);
 c.foto('¡Rival retira a Heatran!');c.riv=[LAT,SAL];c.foto('¡Rival saca a Latias!');c.foto();c.menu();assert(c.E.act[1].includes(iR(c,'Latias')),'con el 100 % es el de verdad');
 c.foto('¡Rival retira a Latias!');c.riv=[['Heatran',100],SAL];c.foto('¡Rival saca a Heatran!');c.foto();c.menu();c.foto('¡Rival retira a Heatran!');c.riv=[['Latias',55],SAL];c.foto('¡Rival saca a Latias!');c.foto();c.foto();assert.equal(c.E.ilu?.z,iR(c,'Zoroark'),'con el 55 % vuelve a ser él');assert.match(texto(c.p.escena()),/vida de Zoroark/)
});
test('si un tipo le afecta al revés, es él; si lo puede explicar una habilidad, solo sospecha',()=>{
 // Lanzallamas no es muy eficaz contra Latias (Dragón) y contra Zoroark (Siniestro) hace lo normal: no dice nada. A Bocajarro es supereficaz solo contra Zoroark
 let c=con([LAT,SAL]);c.foto('¡Incineroar ha usado A Bocajarro!');c.foto('¡Es supereficaz contra el Latias rival!');es(c,'Latias');assert.match(texto(c.p.escena()),/A Bocajarro era supereficaz/);
 c=con([LAT,SAL]);c.foto('¡Farigiraf ha usado Psíquico!');c.foto('¡No afecta al Latias rival!');es(c,'Latias');
 c=con([LAT,SAL]);c.foto('¡Incineroar ha usado Golpe Mordaza!');c.foto('¡Es supereficaz contra el Latias rival!');assert.equal(c.E.ilu,undefined,'el Siniestro sí es supereficaz contra Latias')
});
test('el disfraz roto se ve por la placa o por el mensaje',()=>{
 let c=con([LAT,SAL]);c.foto('¡Incineroar ha usado Golpe Mordaza!');c.foto();c.riv=[['Zoroark',60],SAL];c.foto();c.foto();c.menu();assert(c.E.act[1].includes(iR(c,'Zoroark')));assert.equal(riv(c,'Latias').ps,100);assert.equal(riv(c,'Latias').campo,undefined);assert.match(texto(c.p.escena()),/caído el disfraz/);
 c=con([LAT,SAL]);c.foto('¡Incineroar ha usado Golpe Mordaza!');c.riv=[['Latias',60],SAL];c.foto();c.foto();c.foto('¡La ilusión del Latias rival se ha desvanecido!');es(c,'Latias')
});
test('cae disfrazado y luego sale el de verdad: el caído era Zoroark',()=>{
 const c=con([LAT,SAL]);c.foto('¡Incineroar ha usado Golpe Mordaza!');c.riv=[['Latias',0],SAL];c.foto('¡El Latias rival se ha debilitado!');c.riv=[null,SAL];c.menu();c.riv=[LAT,SAL];c.foto('¡Rival saca a Latias!');c.foto();c.foto();c.menu();
 assert(riv(c,'Zoroark').ko);assert(!riv(c,'Latias').ko);assert.equal(Math.round(riv(c,'Latias').ps),100);assert(c.E.act[1].includes(iR(c,'Latias')))
});
test('nadie es Zoroark sin motivo: ataques suyos, equipo sin Ilusión, ya caído o a la vista',()=>{
 let c=con([LAT,SAL]);c.turno('¡El Latias rival ha usado Pulso Dragón!','','¡El Salamence rival ha usado Cometa Draco!','');assert(!c.E.ilu&&!c.E.avis?.length);
 c=con([LAT,SAL],['Latias','Salamence','Garchomp','Rillaboom','Heatran','Kingambit']);c.turno('¡El Latias rival ha usado Tajo Umbrío!','');assert(!c.E.ilu&&!c.E.avis?.length,'nadie de su equipo tiene Ilusión');
 c=con([LAT,['Zoroark',100]]);c.turno('¡El Latias rival ha usado Tajo Umbrío!','');assert(!c.E.ilu,'Zoroark ya está fuera');
 c=con([LAT,SAL]);riv(c,'Zoroark').ko=true;riv(c,'Zoroark').ps=0;c.turno('¡El Latias rival ha usado Tajo Umbrío!','');assert(!c.E.ilu);
 c=con([LAT,SAL],['Latias','Salamence']);c.foto('¡El Latias rival ha usado Tajo Umbrío!');assert.match(texto(c.p.escena()),/Sospecha: Latias puede ser Zoroark/,'faltan por ver cuatro de su equipo: sospecha')
});
test('un daño imposible es sospecha; dos, seguro',()=>{
 // A Bocajarro le quita como mucho la mitad a Latias. A Zoroark, si le queda la Banda Aguante, todo menos 1 PS
 const c=con([LAT,SAL]);c.turno('¡Incineroar ha usado A Bocajarro!',[()=>c.riv=[['Latias',1],SAL]]);assert.match(texto(c.p.escena()),/Sospecha: Latias puede ser Zoroark El daño de A Bocajarro no cuadra/);assert(!c.E.ilu);
 // Uno normal no despierta sospechas
 const d=con([LAT,SAL]),g=d.p.dano(0,iY(d,'Incineroar'),0,'closecombat');d.turno('¡Incineroar ha usado A Bocajarro!',[()=>d.riv=[['Latias',100-(g.lo+g.hi)/2],SAL]]);assert(!d.E.avis?.length&&!d.E.ilu);
 // Se cura y vuelve a pasar con otro golpe: ya no hay duda
 c.riv=[['Latias',60],SAL];c.turno('¡Farigiraf ha usado Protección!','');c.turno('¡Incineroar ha usado A Bocajarro!',[()=>c.riv=[['Latias',1],SAL]]);es(c,'Latias')
});
