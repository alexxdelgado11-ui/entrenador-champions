// Pruebas del panel sin navegador ni juego: un combate simulado, foto a foto, con los textos que escribe el juego.
// node --test scripts/panel.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Combate,EQ,ctx,set,equipo} from './combate.mjs';

const nuevo=(...a)=>{const c=new Combate(...a);c.menu();return c},LAT=['Latias',100],GRI=['Grimmsnarl',100],FAR=['Farigiraf',100,224],INC=['Incineroar',100,202];
const movs=c=>c.E.reg.ev.filter(e=>e.q==='m');

test('todas las formas y megas se reconocen por su nombre en español, en inglés y sin la forma',()=>{
 for(const m of ctx.datos.mons.filter(m=>!m.of&&!m.bo)){const c=nuevo([FAR,INC],[[m.e,100],['Garchomp',100]]);assert.equal(c.E.riv[c.E.act[1][0]]?.s,m.n,m.e)}
 for(const t of ['Floette','Floette Eterna','Floette-Eternal','Mega-Floette','Mega Floette']){const c=nuevo([[t,100,169],INC],[LAT,GRI]);assert.equal(c.E.yo[c.E.act[0][0]]?.s,'Floette-Eternal',t)}
});
test('Reflejo y Pantalla de Luz se aplican las dos, cada una a su lado',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);
 c.turno('¡El Grimmsnarl rival ha usado Pantalla de Luz!','');assert.deepEqual(Object.keys(c.E.pan[1]),['l']);
 c.turno('¡El Grimmsnarl rival ha usado Reflejo!','');assert.deepEqual(Object.keys(c.E.pan[1]).sort(),['l','r']);assert.deepEqual(Object.keys(c.E.pan[0]),[])
});
test('si se escapa el mensaje de Reflejo, el rótulo del juego lo recupera con su turno y su autor',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno('¡El Grimmsnarl rival ha usado Pantalla de Luz!','');
 for(const m of ['¡Farigiraf ha usado Psíquico!','','¡El Latias rival ha usado Protección!','','¡Incineroar ha usado Golpe Mordaza!','',''])c.foto(m);
 c.menu({rotulo:'Reflejo'});assert.equal(c.E.pan[1].r.t,2);assert.equal(c.E.riv[c.E.pan[1].r.i].s,'Grimmsnarl');assert(c.E.riv.find(r=>r.s==='Grimmsnarl').vistos.includes('reflect'));
 assert(movs(c).some(e=>e.k==='reflect'&&e.t===2))
});
test('sin mensaje ni rótulo, un golpe físico que quita un tercio menos delata el Reflejo',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno('¡El Grimmsnarl rival ha usado Pantalla de Luz!','');
 c.turno('¡Farigiraf ha usado Psíquico!','','¡El Latias rival ha usado Protección!','','¡Incineroar ha usado Sorpresa!','');assert.equal(c.E.pan[1].r,undefined);
 const inc=ctx.descodifica(EQ).mons[4],lat=ctx.elegido4('Latias'),n=ctx.golpe(inc,lat,'throatchop',{B:{rf:1}});
 c.turno('¡Incineroar ha usado Golpe Mordaza!',[()=>c.riv=[['Latias',100-(n.lo+n.hi)/2],GRI]]);assert(c.E.pan[1].r)
});
test('las pantallas se quitan a los 5 turnos, con su mensaje y con Demolición',()=>{
 let c=nuevo([FAR,INC],[LAT,GRI]);c.turno('¡El Grimmsnarl rival ha usado Reflejo!','');for(let k=0;k<3;k++)c.turno('¡Farigiraf ha usado Protección!','');assert(c.E.pan[1].r);
 c.foto('¡Farigiraf ha usado Psíquico!');c.foto();c.foto('¡El Reflejo del equipo rival ha desaparecido!');assert.equal(c.E.pan[1].r,undefined);
 c=nuevo([FAR,['Incineroar',100,202]],[LAT,GRI]);c.turno('¡El Grimmsnarl rival ha usado Reflejo!','','¡El Grimmsnarl rival ha usado Pantalla de Luz!','');
 c.foto('¡Incineroar ha usado Demolición!');c.riv=[LAT,['Grimmsnarl',80]];c.foto();c.foto();assert.deepEqual(Object.keys(c.E.pan[1]),[],'cae en cuanto baja la vida, sin esperar al menú')
});
test('mi Reflejo protege a los míos, no al rival',()=>{const c=nuevo([['Grimmsnarl',100,202],INC],[LAT,['Garchomp',100]],EQ.replace('Camerupt~cameruptite~solidrock~Quiet~protect-ancientpower-earthpower-heatwave','Grimmsnarl~lightclay~prankster~Careful~reflect-lightscreen-spiritbreak-fakeout'));c.turno('¡Grimmsnarl ha usado Reflejo!','');assert(c.E.pan[0].r);assert(!c.E.pan[1].r)});
test('Farigiraf y Floette de mi equipo están confirmados aunque el juego marque otros PS',()=>{
 const c=nuevo([['Farigiraf',100,227],['Floette',100,171]],[LAT,GRI]);c.menu();c.turno('¡Farigiraf ha usado Psíquico!','');c.foto('¡Has ganado!');
 const y=c.partida.yo,f=y.find(r=>r?.s==='Farigiraf'),e=y.find(r=>r?.s==='Floette-Eternal');
 assert.equal(f.pt,1);assert.equal(f.p[0],32);assert.deepEqual([...f.dp],[227,224]);assert.equal(e.pt,1);assert.equal(e.p[0],22)
});
test('un mensaje de uso fallado, bloqueado o esquivado cuenta como usado',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);
 c.turno('¡El Latias rival ha usado Protección!','','¡Incineroar ha usado Golpe Mordaza!','¡El Latias rival se ha protegido!','','¡El Grimmsnarl rival ha usado Reflejo!','');
 c.turno('¡El Grimmsnarl rival ha usado Reflejo!','¡Pero ha fallado!','');
 const m=movs(c);assert.deepEqual([...m.find(e=>e.k==='throatchop').x[0]],[10,'p']);assert.equal(m.filter(e=>e.k==='reflect').length,2);assert.equal(m.at(-1).f,1);assert(c.E.pan[1].r,'sigue la del turno anterior')
});
test('si solo se lee «se ha protegido», la protección se apunta delante del ataque',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno('¡Incineroar ha usado Golpe Mordaza!','¡El Latias rival se ha protegido!','');
 assert.deepEqual([...movs(c).map(e=>e.w+e.k)],['10protect','3throatchop'].map(x=>x.replace(/^3/,String(c.E.yo.findIndex(r=>r.s==='Incineroar')))))
});
test('en un espejo, el artículo dice que es el rival aunque «rival» salga torcido',()=>{
 const c=nuevo([FAR,INC],[['Farigiraf',100],GRI]);c.turno('¡El Farigiraf rlual ha usado Psíquico!','');assert.equal(movs(c)[0].w,10);c.turno('¡Farigiraf ha usado Psíquico!','');assert.equal(movs(c)[1].w,c.E.yo.findIndex(r=>r.s==='Farigiraf'))
});
test('lo que sale de Copión no se apunta como movimiento suyo',()=>{const c=nuevo([FAR,INC],[['Whimsicott',100],GRI]);c.turno('¡El Whimsicott rival ha usado Copión!','','¡El Whimsicott rival ha usado Psíquico!','¡El Whimsicott rival ha usado Psíquico!','');assert.deepEqual([...c.E.riv[0].vistos],['copycat']);assert.equal(movs(c).length,2)});
test('nada de un combate pasa al siguiente',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno('¡El Grimmsnarl rival ha usado Reflejo!','','¡El Ataque de Incineroar ha disminuido!','');c.foto('¡Has ganado!');c.riv=[['Garchomp',100],['Sylveon',100]];c.menu();
 assert.deepEqual([c.E.pan,c.E.turno,c.E.riv.length,c.E.yo.some(r=>r?.bo)].map(x=>JSON.stringify(x)),['[{},{}]','1','2','false'])
});
test('el color del golpe usa la misma regla para los dos lados',()=>{
 const t=ctx.tonoGolpe;assert.equal(t({lo:100,hi:120},100),'ko');assert.equal(t({lo:90,hi:101},100),'casi');assert.equal(t({lo:60,hi:80},100),'');assert.equal(t({lo:60,hi:80},55),'ko');assert.equal(t({lo:110,hi:130},100,1),'banda');assert.equal(t({lo:110,hi:130},100,2),'casi');assert.equal(t(null,100),'cero')
});
test('pantallas en dobles: 2732/4096, sin acumularse, y los críticos las ignoran',()=>{
 const a=ctx.elegido4('Incineroar'),b=ctx.elegido4('Latias'),v=(k,f)=>{const g=ctx.golpe({...a,i:''},{...b,i:''},k,f);return g.l+g.h},r=(f,k='throatchop')=>v(k,f)/v(k,{});
 for(const f of [{B:{rf:1}},{B:{av:1}},{B:{rf:1,av:1}},{uno:1,B:{rf:1}}])assert(Math.abs(r(f)-2732/4096)<.01,JSON.stringify(f));
 assert.equal(r({B:{lz:1}}),1);assert.equal(v('throatchop',{A:{cr:1},B:{rf:1}}),v('throatchop',{A:{cr:1}}));assert.equal(r({B:{rf:1}},'brickbreak'),1)
});
test('leyendo dos veces por segundo, una barra a medio bajar no parte el golpe en dos',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);c.paso=500;for(const x of ['¡Incineroar ha usado Golpe Mordaza!','',''])c.foto(x);
 for(const ps of [80,80,37,37,37,37]){c.riv=[['Latias',ps],GRI];c.foto()}
 assert.deepEqual([...movs(c)[0].d[0]],[10,100,37]);assert(!c.E.reg.ev.some(e=>e.q==='h'))
});
const DON=['Dondozo',100],TAT=['Tatsugiri',100],bo=(c,n,s)=>[...((n?c.E.riv:c.E.yo).find(r=>r?.s===s)?.bo||[0,0,0,0,0,0])],TODO=[0,2,2,2,2,2],CERO=[0,0,0,0,0,0];
test('Tatsugiri en la boca de Dondozo: +2 a todo una sola vez, se lean o no los mensajes',()=>{
 let c=nuevo([FAR,INC],[DON,TAT]);assert.deepEqual(bo(c,1,'Dondozo'),TODO);assert.deepEqual(bo(c,1,'Tatsugiri'),CERO);
 c.turno('¡Farigiraf ha usado Protección!','');c.turno('¡Farigiraf ha usado Psíquico!','');assert.deepEqual(bo(c,1,'Dondozo'),TODO,'no se acumula');
 c.riv=[DON,['Tatsugiri',0]];c.foto('¡El Tatsugiri rival se ha debilitado!');c.riv=[DON,null];c.menu();assert.deepEqual(bo(c,1,'Dondozo'),TODO,'sigue sin Tatsugiri');
 c.riv=[LAT,null];c.foto();c.foto();c.menu();c.riv=[DON,null];c.foto();c.menu();assert.deepEqual(bo(c,1,'Dondozo'),CERO,'al salir lo pierde');
 c=nuevo([DON,INC].map((m,k)=>k?m:[...m,257]),[LAT,GRI]);assert.deepEqual(bo(c,0,'Dondozo'),CERO);
 c.foto('¡Incineroar, ven aquí!');c.yo=[['Dondozo',100,257],['Tatsugiri',100,175]];c.foto('¡Adelante, Tatsugiri!');
 for(const s of ['El Ataque','La Defensa','El Ataque Especial','La Defensa Especial','La Velocidad'])for(let k=0;k<3;k++)c.foto('¡'+s+' de Dondozo ha aumentado mucho!');
 assert.deepEqual(bo(c,0,'Dondozo'),TODO,'con los mensajes');c.menu();assert.deepEqual(bo(c,0,'Dondozo'),TODO);
 c.turno('¡El Grimmsnarl rival ha usado Choque Anímico!',[()=>c.yo=[['Dondozo',70,257],['Tatsugiri',100,175]]],'');assert.deepEqual(bo(c,0,'Dondozo'),[0,2,2,1,2,2])
});
test('las formas de Tatsugiri también, y con Colector no pasa nada',()=>{
 for(const t of ['Tatsugiri Droopy','Tatsugiri Stretchy'])assert.deepEqual(bo(nuevo([FAR,INC],[DON,[t,100]]),1,'Dondozo'),TODO,t);
 const c=new Combate([FAR,INC],[DON,TAT]);c.foto('',{cartel:['Colector','Tatsugiri',1]});c.foto('',{cartel:['Colector','Tatsugiri',1]});c.menu();assert.deepEqual(bo(c,1,'Dondozo'),CERO)
});
test('si Tatsugiri ataca, se protege, se retira o enseña Colector con Dondozo en pie, no se lo ha tragado: fuera el +2',()=>{
 for(const [m,o] of [['¡El Tatsugiri rival ha usado Pulso Dragón!'],['¡El Tatsugiri rival se está protegiendo!'],['¡Rival retira a Tatsugiri!'],['',{cartel:['Colector','Tatsugiri',1]}]]){
  const c=nuevo([FAR,INC],[DON,TAT]);assert.deepEqual(bo(c,1,'Dondozo'),TODO);c.foto(m,o);assert.deepEqual(bo(c,1,'Dondozo'),CERO,m);
  c.menu();assert.deepEqual(bo(c,1,'Dondozo'),CERO,'no vuelve: '+m);assert.equal(c.E.riv.find(r=>r.s==='Tatsugiri').a,'stormdrain');assert(!c.E.reg?.ev.some(e=>e.q==='b'&&c.E.riv[e.w-10].s==='Dondozo'),'ni queda en el registro')}
});
test('con Comandar, si Dondozo cae, Tatsugiri ataca y sigue siendo Comandar; y otro cambio de Dondozo no se toca',()=>{
 let c=nuevo([FAR,INC],[DON,TAT]);c.riv=[['Dondozo',0],TAT];c.foto('¡El Dondozo rival se ha debilitado!');c.riv=[null,TAT];c.turno('¡El Tatsugiri rival ha usado Pulso Dragón!','');assert.notEqual(c.E.riv.find(r=>r.s==='Tatsugiri').a,'stormdrain');
 c=nuevo([FAR,INC],[DON,TAT]);c.foto('¡El Ataque del Dondozo rival ha disminuido!');c.foto();c.foto('¡El Tatsugiri rival ha usado Pulso Dragón!');assert.deepEqual(bo(c,1,'Dondozo'),[0,-1,0,0,0,0])
});
test('Intimidación baja el Ataque una vez, se lea o no el mensaje, y respeta a quien es inmune',()=>{
 for(const msg of [null,'¡El Ataque del Latias y el Garchomp rivales ha disminuido!']){
  const c=new Combate([FAR,INC],[LAT,['Garchomp',100]]);c.foto();for(let k=0;k<2;k++)c.foto('',{cartel:['Intimidación','Incineroar',0]});if(msg)for(let k=0;k<3;k++)c.foto(msg);c.menu();
  assert.deepEqual([bo(c,1,'Latias')[1],bo(c,1,'Garchomp')[1]],[-1,-1],String(msg))}
 const c=new Combate([FAR,INC],[LAT,['Dragonite',100]]);c.foto();c.foto('',{cartel:['Intimidación','Incineroar',0]});c.menu();assert.equal(bo(c,1,'Dragonite')[1],-ctx.datos.mons.find(m=>m.n==='Dragonite').a.every(a=>a!=='innerfocus')||0)
});
test('los golpes que bajan siempre algo lo bajan aunque se escape el mensaje',()=>{
 for(const [s,m,q] of [['Incineroar','Alarido',3],['Garchomp','Vasto Impacto',1]]){const c=nuevo([FAR,INC],[[s,100],GRI]);c.turno('¡El '+s+' rival ha usado '+m+'!',[()=>c.yo=[['Farigiraf',80,224],['Incineroar',80,202]]],'');assert.equal(movs(c).length,1,m);assert.equal(bo(c,0,'Farigiraf')[q],-1,m);assert.equal(bo(c,0,'Incineroar')[q],-1,m)}
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno('¡El Grimmsnarl rival ha usado Choque Anímico!',[()=>c.yo=[['Farigiraf',60,224],INC]],'¡El Ataque Especial de Farigiraf ha disminuido!','');assert.equal(bo(c,0,'Farigiraf')[3],-1,'con mensaje no cuenta dos veces')
});
// ---------- Análisis: los mismos combates simulados, de principio a fin
function jugada(){
 const c=nuevo([FAR,INC],[LAT,GRI]);
 c.turno('¡El Latias rival ha usado Protección!','','¡Incineroar ha usado Golpe Mordaza!','¡El Latias rival se ha protegido!','','¡El Grimmsnarl rival ha usado Reflejo!','');
 c.turno('¡Farigiraf ha usado Psíquico!','','¡El Grimmsnarl rival ha usado Reflejo!','¡Pero ha fallado!','');
 c.turno('¡Incineroar ha usado Envite Ígneo!',[()=>c.riv=[LAT,['Grimmsnarl',40]]],'¡El Latias rival ha usado Pulso Dragón!',[()=>c.yo=[['Farigiraf',45,224],INC]]);
 c.foto('¡Has ganado!');return c.partida
}
test('el análisis cuenta los fallados y bloqueados como usados y nunca dice que alguien no atacó sin haberlo leído',()=>{
 const p=jugada(),a=ctx.analiza(p),f=s=>[...a.cifras.yo,...a.cifras.riv].find(x=>a.n(x.w)===s);
 assert.equal(f('Incineroar').parados,1);assert.equal(f('Incineroar').usos,2);assert.equal(f('Grimmsnarl').fallos,1);assert.equal(f('Grimmsnarl').usos,2);assert.equal(f('Latias').pro,1);
 assert(Math.abs(a.total.hace-60)<=1&&Math.abs(a.total.recibe-55)<=1,JSON.stringify(a.total));assert(a.lectura.si<a.lectura.de);
 const t=JSON.stringify(a.paso);assert(t.includes('acción sin leer'));assert(!/no (llegó a )?atac/.test(JSON.stringify([a.mal,a.bien,a.claves,a.resumen])))
});
test('siempre hay de 3 a 5 claves y ninguna frase sale rota',()=>{
 const a=ctx.analiza(jugada());assert(a.claves.length>=3&&a.claves.length<=5,String(a.claves.length));assert(!/undefined|NaN|null/.test([...a.claves.map(c=>c.titulo+c.txt),...a.mal.map(x=>x.txt),...a.bien.map(x=>x.txt),...a.resumen,...a.fiable,...a.claveT.flatMap(x=>[...x.hechos,x.alt])].join(' ')))
});
test('la partida guarda el fallo y los PS distintos al pasarla a otro dispositivo',async()=>{
 const p=jugada(),u=await ctx.Partidas.enlace([p]),[q]=await ctx.Partidas.abre(u);assert.equal(q.ev.filter(e=>e.f&&e.q==='m').length,p.ev.filter(e=>e.f&&e.q==='m').length);assert.equal(q.ev.length,p.ev.length);const r=await ctx.Partidas.mete([q]);assert.equal(r.nuevas.length,1);assert.equal(r.nuevas[0].p.ev.length,p.ev.length)
});
// El daño del panel cuenta todo lo que hay en el campo: cada efecto cambia el golpe en la proporción del juego (con un poco de margen por el redondeo)
test('el clima, los campos, las pantallas, Refuerzo, los cambios y la quemadura cambian el daño lo que toca',()=>{
 const set=s=>ctx.limpio({s,i:'',a:ctx.P[s].a[0],n:'Hardy',m:[],p:[0,0,0,0,0,0]}),f=o=>({w:o.w,t:o.t,[o.pan?'uno':'sg']:!!o.sg,A:{hp:100,mg:0,bo:o.boA,st:o.st,hh:o.hh},B:{hp:100,mg:0,bo:o.boB,rf:o.rf,lz:o.lz,av:o.av}});
 const media=(a,d,k,o)=>{const r=ctx.golpe(set(a),set(d),k,f(o));return r?(r.l+r.h)/2:0},T=2732/4096;
 for(const [q,a,d,k,o,x] of [['Sol baja el agua','Basculegion','Incineroar','wavecrash',{w:'Sun'},.5],['Sol sube el fuego','Incineroar','Garchomp','flareblitz',{w:'Sun'},1.5],['Lluvia sube el agua','Basculegion','Incineroar','wavecrash',{w:'Rain'},1.5],['Lluvia baja el fuego','Incineroar','Garchomp','flareblitz',{w:'Rain'},.5],
  ['Arena protege a la roca del especial','Hatterene','Tyranitar','dazzlinggleam',{w:'Sand',sg:1},2/3],['Nieve protege al hielo del físico','Garchomp','Glalie','dragonclaw',{w:'Snow'},2/3],['Campo de Hierba sube la planta','Rillaboom','Garchomp','woodhammer',{t:'Grassy'},1.3],['Campo de Hierba baja Terremoto','Garchomp','Incineroar','earthquake',{t:'Grassy',sg:1},.5],
  ['Campo Eléctrico','Raichu','Incineroar','thunderbolt',{t:'Electric'},1.3],['Campo Psíquico','Hatterene','Garchomp','psychic',{t:'Psychic'},1.3],['Campo de Niebla baja el dragón','Garchomp','Incineroar','dragonclaw',{t:'Misty'},.5],['Campo de Niebla no protege al que vuela','Garchomp','Charizard','dragonclaw',{t:'Misty'},1],
  ['Reflejo','Garchomp','Incineroar','dragonclaw',{rf:1,pan:1},T],['Pantalla de Luz','Hatterene','Garchomp','psychic',{lz:1,pan:1},T],['Velo Aurora','Garchomp','Incineroar','dragonclaw',{av:1,pan:1},T],['Refuerzo','Garchomp','Incineroar','dragonclaw',{hh:1},1.5],
  ['Ataque +2','Garchomp','Incineroar','dragonclaw',{boA:[0,2,0,0,0,0]},2],['Def. Esp. rival +2','Hatterene','Garchomp','psychic',{boB:[0,0,0,0,2,0]},.5],['Quemado','Garchomp','Incineroar','dragonclaw',{st:'brn'},.5]]){
  const sin=media(a,d,k,{sg:o.sg,pan:o.pan}),r=media(a,d,k,o)/sin;assert(Math.abs(r-x)<=.04*x+.02,`${q}: esperado ${x.toFixed(2)}, sale ${r.toFixed(2)}`)}
 const r=media('Garchomp','Incineroar','earthquake',{})/media('Garchomp','Incineroar','earthquake',{sg:1});assert(Math.abs(r-.75)<.03,'un ataque a varios en dobles: '+r.toFixed(2))
});
// ---------- Problemas de estado
const zan=(a='toxicboost')=>equipo([set('Zangoose','',a,'facade-closecombat'),set('Conkeldurr','','guts','drainpunch-machpunch'),set('Incineroar','','intimidate','flareblitz')]);
const pega=(c,n,i,j,k)=>{const g=c.p.dano(n,i,j,k);return (g.l+g.h)/2},veces=(a,b,x,t)=>assert(Math.abs(a/b-x)<.05*x,`${t}: esperado ×${x}, sale ×${(a/b).toFixed(2)}`);
test('los estados se leen, se enseñan y cambian el daño: quemadura, Agallas e Ímpetu Tóxico',()=>{
 const c=new Combate([['Zangoose',100,148],['Conkeldurr',100,180]],[['Milotic',100],['Incineroar',100]],zan());c.menu();
 const z=pega(c,0,0,0,'closecombat'),q=pega(c,0,1,0,'drainpunch'),f=pega(c,0,0,0,'facade'),i=c.E.riv.findIndex(r=>r?.s==='Incineroar'),r=pega(c,1,i,0,'flareblitz');
 c.turno('¡Zangoose ha sido gravemente envenenado!','','¡Conkeldurr se ha quemado!','','¡El Incineroar rival se ha quemado!','');
 assert.deepEqual([c.E.yo[0].st,c.E.yo[1].st,c.E.riv[i].st],['tox','brn','brn']);
 veces(pega(c,0,0,0,'closecombat'),z,2,'Ímpetu Tóxico (×2 en Champions)');veces(pega(c,0,1,0,'drainpunch'),q,1.5,'Agallas quemado');veces(pega(c,0,0,0,'facade'),f,4,'Fachada con Ímpetu Tóxico');veces(pega(c,1,i,0,'flareblitz'),r,.5,'quemado sin Agallas');
 const h=c.p.escena();assert.match(h,/pa-st-tox">Muy envenenado <small>Físico ×2</);assert.match(h,/pa-st-brn">Quemado <small>Atq ×1,5</);assert.match(h,/pa-st-brn">Quemado <small>Físico ×½</)
});
test('cada estado con las frases del juego, y las que lo quitan',()=>{
 for(const [t,st] of [['¡El Milotic rival se ha envenenado!','psn'],['¡El Milotic rival ha sido envenenado!','psn'],['¡El Milotic rival está gravemente envenenado!','tox'],['¡El Milotic rival está paralizado! ¡Quizás no se pueda mover!','par'],['¡El Milotic rival sufre parálisis! ¡No se puede mover!','par'],['¡El Milotic rival se ha dormido!','slp'],['El Milotic rival está dormido como un tronco.','slp'],['¡El Milotic rival se ha congelado!','frz'],['¡El veneno resta PS al Milotic rival!','psn'],['¡El Milotic rival se resiente de las quemaduras!','brn'],['¡La quemadura resta PS al Milotic rival!','brn']]){
  const c=new Combate([['Zangoose',100,148],['Conkeldurr',100,180]],[['Milotic',100],['Incineroar',100]],zan()),m=()=>c.E.riv.find(r=>r?.s==='Milotic').st||'';c.menu();c.foto(t);assert.equal(m(),st,t);
  c.foto('');c.foto('¡El Milotic rival se ha recuperado de la confusión!');assert.equal(m(),st,'la confusión no lo cura');
  c.foto('');c.foto({psn:'¡El Milotic rival se ha curado del envenenamiento!',tox:'¡El Milotic rival ya no está envenenado!',par:'¡El Milotic rival se ha curado de la parálisis!',slp:'¡El Milotic rival se ha despertado!',frz:'¡El Milotic rival se ha descongelado!',brn:'¡El Milotic rival se ha curado!'}[st]);assert.equal(m(),'',t+' curado')}
});
test('el envenenamiento grave no se rebaja, sigue al cambiar de Pokémon y Cura Natural lo quita',()=>{
 const c=new Combate([['Zangoose',100,148],['Conkeldurr',100,180]],[['Milotic',100],['Starmie',100]],zan()),r=s=>c.E.riv.find(r=>r?.s===s);c.menu();r('Milotic').a='marvelscale';r('Starmie').a='naturalcure';
 c.foto('¡El Milotic rival ha sido gravemente envenenado!');c.foto('');c.foto('¡El veneno resta PS al Milotic rival!');assert.equal(r('Milotic').st,'tox');c.foto('');c.foto('¡El Starmie rival está paralizado! ¡Quizás no se pueda mover!');
 c.riv=[['Garchomp',100],['Latias',100]];c.foto();c.menu();assert.equal(r('Milotic').st,'tox','sigue envenenado en la reserva');assert.equal(r('Starmie').st,'','Cura Natural')
});
test('la parálisis cambia quién va antes; la Toxisfera y la Baya Ziuela también cuentan',()=>{
 const c=new Combate([['Zangoose',100,148],['Conkeldurr',100,180]],[['Regieleki',100],['Incineroar',100]],zan());c.menu();// En la tira de «Mueve antes», quién sale primero de los dos
 const v=()=>{const t=/class="pa-orden[^>]*>(.*?)<\/div>/.exec(c.p.escena())[1],ic=s=>t.indexOf(`/${ctx.IMG.p[s]?.[1]||0}.png`);return /class="(tu|el)"/.exec(t)[1]};
 assert.equal(v(),'el');c.foto('¡El Regieleki rival está paralizado! ¡Quizás no se pueda mover!');c.menu();assert.match(c.p.escena(),/pa-st-par">Paralizado <small>Vel ×½</);
 c.foto('',{cartel:['Toxisfera','Zangoose',0]});assert.equal(c.E.yo[0].st,'tox');c.foto();c.foto('',{cartel:['Baya Ziuela','Regieleki',1]});assert.equal(c.E.riv.find(r=>r?.s==='Regieleki').st,'')
});

// Del combate de Alex del 22 de diciembre de 2026
const RARO='¡Farigiraf ha usado Espacio Raro!',ALTERA='¡Farigiraf ha alterado las dimensiones!';
test('elegir sustituto no cuenta como otro turno: Espacio Raro no se acaba antes de tiempo',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno(RARO,ALTERA,'');assert.equal(c.E.turno,2);
 c.foto('¡El Latias rival ha usado Psíquico!');c.yo[1]=['Incineroar',0,202];c.foto('¡Incineroar se ha debilitado!');c.yo=[FAR,null];c.riv=[null,null];
 for(let k=0;k<4;k++)c.foto('',{sustituto:true,rotulo:['Espacio Raro','3/5']});assert.equal(c.E.turno,2,'todavía no ha empezado el turno');
 c.riv=[LAT,GRI];c.foto('¡Adelante, Camerupt!');c.yo=[FAR,['Camerupt',100,175]];c.foto();c.menu();assert.equal(c.E.turno,3);assert.equal(c.E.raro,1);
 c.turno('¡El Latias rival ha usado Protección!','');assert.equal(c.E.turno,4);c.turno('¡El Latias rival ha usado Psíquico!','');assert.equal(c.E.turno,5);assert.equal(c.E.raro,1,'es su último turno y sigue activo');assert.match(c.p.escena(),/Espacio Raro · 1 turno</)
});
test('«Se han restaurado las dimensiones alteradas» quita Espacio Raro, no lo pone',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno(RARO,ALTERA,'');assert.equal(c.E.raro,1);c.turno('¡El Latias rival ha usado Protección!','','Se han restaurado las dimensiones alteradas.','');assert.equal(c.E.raro,null);
 c.foto('Se han restaurado las dimensiones alteradas.');assert.equal(c.E.raro,null)
});
test('manda el rótulo del juego: con «1/5» le queda un turno, aunque el panel lo diera por acabado',()=>{
 for(const n of ['1/5','l/5','I/5','115','1/S']){const c=nuevo([FAR,INC],[LAT,GRI]);c.turno(RARO,ALTERA,'');c.E.turno=5;c.E.movido=true;c.menu();assert.equal(c.E.raro,null,'mal contado');
  c.menu({rotulo:'Espacio Raro'});assert.equal(c.E.turno-c.E.raro,4,'sin leer el número');c.menu({rotulo:['Espacio Raro',n]});assert.equal(c.E.turno-c.E.raro,4,n);assert.match(c.p.escena(),/Espacio Raro · 1 turno</);assert.notEqual(c.p.jugada().j.find(a=>a.u===0).k,'trickroom')}
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno(RARO,ALTERA,'');c.menu({rotulo:['Espacio Raro','2/5']});assert.equal(c.E.turno-c.E.raro,3)
});

// ---------- Bloques que se pueden encender y apagar. Un caso por punto del encargo del 23 de diciembre de 2026
const SEIS=['Salamence','Kingambit','Sneasler','Rillaboom','Heatran','Basculegion'],bloque=(h,c)=>new RegExp(`<section class="${c}[^>]*>(.*?)</section>`,'s').exec(h)?.[1]||'';
const conSeis=()=>{const c=nuevo([FAR,INC],[['Sneasler',100],['Rillaboom',100]]);for(const s of SEIS)if(!c.E.riv.some(r=>r.s===s))c.E.riv.push({s,ps:100,vistos:[]});return c};
const dosKO=c=>{c.turno('¡Incineroar ha usado Envite Ígneo!',[()=>c.riv=[['Sneasler',0],['Rillaboom',0]]],'¡El Rillaboom rival se ha debilitado!','¡El Sneasler rival se ha debilitado!');c.riv=[['Salamence',100],['Kingambit',100]];c.foto('¡Rival saca a Salamence y Kingambit!');c.foto();c.foto();c.menu()};
test('1. los seis del rival: en el campo, sin salir, KO, cuántos le quedan y quién no ha venido',()=>{
 const c=conSeis();let h=bloque(c.p.escena(),'pa-banca pa-seis');assert.match(h,/Quedan 4\/4/);assert.equal(h.split('class="den"').length-1,2);assert.equal(h.split('class="sin"').length-1,4);assert(!/venido/.test(h));
 dosKO(c);h=bloque(c.p.escena(),'pa-banca pa-seis');assert.match(h,/Quedan 2\/4/);assert.equal(h.split('class="ko"').length-1,2);assert.match(h,/No han venido/);assert(!h.includes('class="sin"'));
 const s=c.E.riv.find(r=>r.s==='Salamence');s.vistos=['hypervoice'];s.i='sitrusberry';s.gasta=true;c.riv=[null,['Kingambit',100]];s.ps=62;c.E.act[1]=[null,c.E.riv.findIndex(r=>r.s==='Kingambit')];h=bloque(c.p.escena(),'pa-banca pa-seis');assert.match(h,/62 %/);assert.match(h,/pa-ob gas/,'objeto gastado, tachado');
 c.p.ver('seis',0);assert.match(c.p.escena(),/<section class="pa-banca">/,'apagado, vuelve la tira de antes')
});
test('2. mis reservas: solo los que se sabe que he traído, con estado y objeto gastado',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);for(const s of ['Camerupt','Regieleki','Floette-Eternal','Rillaboom'])if(!c.E.yo.some(r=>r.s===s))c.E.yo.push({s,ps:100,vistos:[]});assert.equal(bloque(c.p.escena(),'pa-mias'),'','nada seguro, nada en pantalla');
 c.foto('¡Farigiraf se ha quemado!');c.foto('¡Farigiraf, ven aquí!');c.yo=[['Rillaboom',100,205],INC];c.foto('¡Adelante, Rillaboom!');c.foto();c.foto();c.menu();let h=bloque(c.p.escena(),'pa-mias');
 assert.equal(h.split('<div>').length-1,1,'los que no han salido no se dan por traídos');assert.match(h,/100 %/);assert.match(h,/Quemado/);assert.match(h,/Baya Zidra/);
 c.E.yo.find(r=>r.s==='Farigiraf').gasta=true;assert.match(bloque(c.p.escena(),'pa-mias'),/pa-oj gas/);c.foto('¡Incineroar ha usado Sorpresa!');assert.equal(bloque(c.p.escena(),'pa-mias'),'','durante el turno se quita')
});
test('3. turno anterior: dos KO en el mismo turno, vida de antes y después, y fuera mientras se juega',()=>{
 const c=conSeis();c.turno('¡El Sneasler rival ha usado Sorpresa!',[()=>c.yo=[['Farigiraf',88,224],INC]],'¡Incineroar ha usado Envite Ígneo!',[()=>c.riv=[['Sneasler',100],['Rillaboom',0]]],'¡El Rillaboom rival se ha debilitado!','¡Farigiraf ha usado Psíquico!',[()=>c.riv=[['Sneasler',0],['Rillaboom',0]]],'¡El Sneasler rival se ha debilitado!');
 const h=bloque(c.p.escena(),'pa-res');assert.match(h,/Turno 1/);assert.equal((h.match(/→ KO/g)||[]).length,2);assert.match(h,/100 → 88 %/);assert(h.indexOf('Envite Ígneo')<h.indexOf('Sorpresa'),'primero los KO');assert((h.match(/<p /g)||[]).length<=5);
 c.foto('¡Incineroar ha usado Sorpresa!');assert.equal(bloque(c.p.escena(),'pa-res'),'')
});
test('3. turno anterior: cambios, Megas y golpes parados; y con el panel recargado a mitad de combate sigue igual',()=>{
 const c=nuevo([['Camerupt',100,190],INC],[LAT,GRI]);c.turno('¡Camerupt ha evolucionado a Mega-Camerupt!','','¡Incineroar ha usado Golpe Mordaza!','¡El Latias rival se ha protegido!','');let h=bloque(c.p.escena(),'pa-res');assert.match(h,/<u>Mega<\/u>/);assert.match(h,/Se protege/);
 const d=new Combate([['Camerupt',100,190],INC],[LAT,GRI]);d.p.recuerda({...JSON.parse(JSON.stringify(c.E)),visto:Date.now()});d.p.estado().fase='c';assert.equal(d.E.turno,2);assert.equal(d.p.escena(),'','hasta leer una foto no enseña nada')
 const e=new Combate([['Camerupt',100,190],INC],[LAT,GRI]);e.p.pon(JSON.parse(JSON.stringify(c.E)));assert.equal(bloque(e.p.escena(),'pa-res'),h);assert.match(e.p.escena(),/pa-seis/)
});
const USO={p:{Latias:{n:50,m:[['psychic',90],['dracometeor',80],['protect',70],['tailwind',3]],i:[['assaultvest',60],['sitrusberry',30]]}}};
test('4. qué más puede llevar: con %, sin lo ya visto, y nada si no hay datos',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);c.p.datos({uso:USO});assert(!c.p.escena().includes('pa-us'),'apagado de entrada');c.p.ver('uso',1);let h=c.p.escena();assert.match(h,/pa-us">.*?Psíquico<\/span> <b>90 %/);assert.equal(h.split('class="pa-us"').length-1,5,'Grimmsnarl no tiene datos y no sale; lo que casi no se usa, tampoco');
 c.turno('¡El Latias rival ha usado Protección!','');h=c.p.escena();assert(!/pa-us">[^/]*Protección/.test(h.replace(/<i[^>]*>/g,'')));assert(!h.includes('Chaleco Asalto</span> <b>'),'con un movimiento de estado, el Chaleco queda descartado');
 const r=c.E.riv.find(r=>r.s==='Latias');r.vistos=['protect','psychic','dracometeor','tailwind'];r.i='sitrusberry';assert(!c.p.escena().includes('pa-us'),'con los cuatro y el objeto vistos no sale nada')
});
test('5. en cuántos golpes cae: distingue seguro de posible y usa la vida de ahora',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]),i=c.E.yo.findIndex(r=>r.s==='Incineroar'),r=c.E.riv[0],q=(ps,l,h,k='throatchop')=>{r.ps=ps;const z=c.p.cuantos(0,i,0,k,{l,h,ps:100});return z&&[z.n,!!z.s].join()};
 r.i='';assert.equal(q(100,50,60),'2,true');assert.equal(q(100,45,50),'2,false');assert.equal(q(100,34,40),'3,true');assert.equal(q(100,30,34),'3,false');assert.equal(q(100,20,33),null,'más de 3, nada');assert.equal(q(60,30,36),'2,true');
 assert.equal(q(100,50,60,'fakeout'),null,'Sorpresa no se repite');r.ps=100;
 // Cometa Draco baja el At. Esp. 2 niveles: el segundo quita más o menos la mitad
 const d=nuevo([FAR,INC],[LAT,GRI]),k=d.p.dano(1,0,1,'dracometeor'),v=d.E.yo.find(r=>r.s==='Incineroar');v.ps=Math.min(100,(k.l*1.8)/k.ps*100);assert.notEqual(d.p.cuantos(1,0,d.E.yo.indexOf(v),'dracometeor',k)?.s&&d.p.cuantos(1,0,d.E.yo.indexOf(v),'dracometeor',k).n,2);
 assert.match(c.p.escena(),/pa-g( q)?">en [23]\??</);c.p.ver('golpes',0);assert(!c.p.escena().includes('pa-g'))
});
test('6. la Mega solo sale si cambia el resultado o 10 puntos, y desaparece al megaevolucionar',()=>{
 const c=nuevo([['Floette',100,169],INC],[['Salamence',60],['Kingambit',100]]),i=c.E.yo.findIndex(r=>r.s==='Floette-Eternal'),a=c.p.dano(0,i,0,'drainingkiss');let h=c.p.escena();assert.match(h,/pa-mg/);
 for(const m of h.matchAll(/class="pa-mg">.*?<em class="([^"]*)">([\d–]+)%/g))assert(m[2]);assert.deepEqual([c.E.yo[i].mega,JSON.stringify(c.E.campo)],[undefined,'{}'],'deja todo como estaba');assert.equal(c.p.dano(0,i,0,'drainingkiss').hi,a.hi);
 c.E.yo[i].i='floettite';c.E.yo[i].mega=true;assert.match(c.p.escena(),/≈ <i>Mega/,'la del rival sigue saliendo, estimada');c.E.riv.find(r=>r.s==='Salamence').i='';assert(!c.p.escena().includes('pa-mg'));
 const d=nuevo([FAR,INC],[['Kingambit',100],['Rillaboom',100]]);assert(!d.p.escena().includes('pa-mg'),'sin piedras no ocupa sitio')
});
test('7. probabilidad de mover antes: número si no es seguro, y al revés con Espacio Raro',()=>{
 const c=nuevo([FAR,INC],[['Kingambit',100],['Rillaboom',100]]),n=()=>[...bloque(c.p.escena(),'pa-orden').matchAll(/pa-pc">(\d+)%/g)].map(m=>+m[1]);const a=n();assert(a.length&&a.every(v=>v>0&&v<100),a.join());
 c.E.raro=1;const b=n();assert.match(c.p.escena(),/Lentos primero/);assert(b.length&&b.every(v=>v>=50&&v<100),'con Espacio Raro la probabilidad se da la vuelta y el más lento va delante: '+b);c.p.ver('prob',0);assert.equal(n().length,0);assert.match(c.p.escena(),/<i>[≈?]<\/i>/)
});
test('8. marcador: la última sesión, sin contar las partidas sin resultado',()=>{
 const t=1.8e12,p=(h,res)=>({ts:t-h*36e5,dur:600,res}),f=ctx.corre('sesionPanel'),L=[p(9,'P'),p(5,'G'),p(2.5,'G'),p(2,'P'),p(1.5,''),p(1,'G'),p(.5,'G')];
 const m=f(L,t);assert.deepEqual([m.g,m.p,m.racha,m.gana,m.tope],[4,1,2,true,false],'la de hace 9 h es otra sesión');assert.equal(f(L,t+3.5*36e5),null,'pasadas 3 horas empieza otra');assert.equal(f([p(1,'')],t),null);assert.equal(f(Array.from({length:60},(_,k)=>p(k*.05,'G')),t).tope,true);
 const c=nuevo([FAR,INC],[LAT,GRI]);c.p.datos({marca:{...m,fin:c.ms}});assert(!c.p.escena().includes('pa-marc'));c.p.ver('marcador',1);assert.match(c.p.escena(),/4 V<.*1 D<.*80 %<.*2 victorias seguidas/);c.E.fase='n';assert.match(c.p.escena(),/pa-marc/,'también entre combates')
});
const PP=JSON.parse((await import('node:fs')).readFileSync(new URL('../juego/pp.json',import.meta.url)));
test('9. PP del rival: máximos de Champions, avisa con 2 o menos, ≈ si se perdió algo y Presión gasta el doble',()=>{
 // Lo que enseña el juego en el menú: Pájaro Osado 16, Taladradora 12, Danza Espada 20 y Respiro 8
 assert.deepEqual(['bravebird','drillrun','swordsdance','roost'].map(k=>PP[k][0]),[16,12,20,8]);
 const c=nuevo([FAR,INC],[LAT,GRI]);c.p.datos({pp:PP});c.p.ver('pp',1);c.E.ini=true;const r=c.E.riv.find(r=>r.s==='Latias'),v=()=>/pa-pp">(.*?)<\/span><\/span>/.exec(c.p.escena())?.[1].replace(/<[^>]+>/g,'')||'';
 for(let k=0;k<5;k++)c.turno('¡El Latias rival ha usado Protección!','','¡El Grimmsnarl rival ha usado Reflejo!','');assert.equal(r.pp.protect,5);assert.equal(v(),'');c.turno('¡El Latias rival ha usado Protección!','','¡El Grimmsnarl rival ha usado Reflejo!','');assert.equal(v(),'Protección Quedan 2 PP');
 c.turno('¡El Grimmsnarl rival ha usado Reflejo!','');assert.match(v(),/^≈/,'Latias siguió en pie y no se leyó qué hizo');
 const d=nuevo([['Weavile',100,145],['Weavile',100,145]].map((x,k)=>k?INC:x),[LAT,GRI],equipo([set('Weavile','','pressure','iceshard')]));d.E.yo[0].a='pressure';d.turno('¡El Latias rival ha usado Pulso Dragón!','');const q=d.E.riv.find(r=>r.s==='Latias');assert(q.pp.dragonpulse===1&&q.ppD,'no se sabe a cuál de los dos: ≈');d.E.yo[1].a='pressure';d.foto('¡El Latias rival ha usado Onda Ígnea!');d.foto();d.turno('¡El Latias rival ha usado Psíquico!','');assert.equal(q.pp.psychic,2)
});
test('10. la URL solo lleva lo que cambia, y cada bloque se apaga por separado',()=>{
 const u=ctx.corre('urlPanel'),B=ctx.corre('BLOQUES_PANEL');assert.equal(u(),'http://127.0.0.1:8771/#panel?obs=1');assert.equal(u({resumen:0,uso:1,mega:1}),'http://127.0.0.1:8771/#panel?obs=1&resumen=0&uso=1');assert.equal(u({resumen:0,mega:0},true),'http://127.0.0.1:8771/#panel?obs=1&vertical=1&mega=0');
 assert.deepEqual([...B.filter(b=>!b[2]).map(b=>b[0])],['uso','pp','marcador']);
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno('¡Incineroar ha usado Sorpresa!','');for(const [k,cl] of [['ley','pa-ley'],['riv','class="pa-riv'],['yo','class="pa-m"'],['orden','pa-orden'],['jugada','pa-jug'],['resumen','pa-res'],['refuerzo','class="pa-ref'],['seis','pa-seis']]){assert(c.p.escena().includes(cl),k+' encendido');c.p.ver(k,0);assert(!c.p.escena().includes(cl),k+' apagado');c.p.ver(k,1)}
 const h=c.p.ejemplo();for(const x of ['pa-seis','pa-mias','pa-res','pa-g','pa-mg'])assert(h.includes(x),'el ejemplo enseña '+x);assert.equal(c.E.turno,2,'y no toca el combate')
});
test('5. los golpes siguientes: Desarme sin el ×1,5, Firmeza sube la Defensa y Armadura Frágil la baja',()=>{
 const dos=(riv,k,o)=>{const c=nuevo([FAR,INC],[[riv,100],GRI]),i=c.E.yo.findIndex(r=>r.s==='Incineroar'),r=c.E.riv.find(r=>r.s===riv),j=c.E.riv.indexOf(r);Object.assign(r,o);const g=c.p.dano(0,i,j,k);return {c,i,j,r,g,q:x=>{r.ps=x/g.ps*100+.001;return c.p.cuantos(0,i,j,k,g)}}};
 let d=dos('Rillaboom','knockoff',{i:'sitrusberry'}),sin=ctx.golpe({...d.c.p.set(0,d.i)},{...d.c.p.set(1,d.j),i:''},'knockoff',{A:{hp:100,mg:0},B:{hp:100,mg:0}});assert(d.g.h>sin.h*1.4);
 assert(!d.q(Math.min(d.g.ps-1,2*d.g.l))?.s,'dos veces el primer golpe no es seguro');d=dos('Dondozo','knockoff',{i:'leftovers'});sin=ctx.golpe({...d.c.p.set(0,d.i)},{...d.c.p.set(1,d.j),i:''},'knockoff',{A:{hp:100,mg:0},B:{hp:100,mg:0}});assert.equal(d.q(d.g.h+sin.h-1).n,2);assert.equal(d.q(d.g.h+sin.h+2).n,3,'el segundo ya no lleva el ×1,5');
 d=dos('Archaludon','throatchop',{a:'stamina'});assert(!(d.q(2*d.g.l)?.n===2&&d.q(2*d.g.l).s),'con Firmeza el segundo quita menos');
 d=dos('Armarouge','throatchop',{a:'weakarmor'});const e=dos('Armarouge','throatchop',{a:'flashfire'}),x=Math.min(d.g.ps-1,2*d.g.h+2);if(2*d.g.h+2<d.g.ps){assert.equal(d.q(x)?.n,2);assert.notEqual(e.q(x)?.n,2)}
});
test('9. PP: un ataque de dos turnos o que se repite solo gasta uno, y al volver a empezar, otro',()=>{
 for(const [s,m,k,n,gasta] of [['Dragapult','Golpe Fantasma','phantomforce',2,1],['Dragapult','Golpe Fantasma','phantomforce',4,2],['Salamence','Enfado','outrage',2,1],['Latias','Psíquico','psychic',3,3]]){
  assert(ctx.P[s].m.includes(ctx.D.mk.indexOf(k)),s+' aprende '+m);const c=nuevo([FAR,INC],[[s,100],GRI]);for(let t=0;t<n;t++)c.turno(`¡El ${s} rival ha usado ${m}!`,'','¡El Grimmsnarl rival ha usado Reflejo!','');assert.equal(c.E.riv.find(r=>r.s===s).pp[k],gasta,m+' '+n)}
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno('¡El Latias rival se está protegiendo!','','¡El Latias rival ha usado Protección!','');assert.equal(c.E.riv.find(r=>r.s==='Latias').pp.protect,1,'el mismo uso leído de dos formas')
});
