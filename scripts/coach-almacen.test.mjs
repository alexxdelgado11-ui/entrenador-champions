// Almacén, migración, duplicados, correcciones, calidad y versiones, sin navegador (usa la base de reserva, que comparte todo el código con IndexedDB).
// IndexedDB de verdad se prueba en scripts/coach-navegador.mjs. node --test scripts/coach-almacen.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contexto,partida,apunte,equipo,historial,T0,RIVALES,YO} from './coach-fixtures.mjs';

const ctx=contexto(),{Almacen:A,Partidas:G,CoachModelo:M,LS}=ctx,copia=x=>JSON.parse(JSON.stringify(x));
const limpia=async({ls={},escribe}={})=>{LS.clear();for(const k in ls)LS.set(k,JSON.stringify(ls[k]));await A._memoria(null,escribe)};
const total=async f=>(await A.resumenes(f||{})).length;

// ---------- Migración
test('migra partidas y combates antiguos, conserva todo y no borra el original',async()=>{
 const l=historial(ctx,80),man=apunte({ts:T0+1e6,riv:['Dragonite','Kingambit'],txt:'Nota mía'}),perdida=apunte({id:'pviejaviejа'.replace('а','a'),pa:'viejavieja',ts:T0-9e9,riv:RIVALES[1]}),copias=l.map(p=>apunte({id:'p'+p.id,pa:p.id,ts:p.ts,res:p.res,riv:p.riv.map(r=>r.s)}));
 await limpia({ls:{partidas:l,fights:[...copias,man,perdida]}});
 assert.equal(await total(),82,'80 con turnos, la apuntada a mano y la que solo quedaba en el historial');
 const f=await A.una(l[3].id);assert.deepEqual(copia(f.p.ev),copia(G.sana(l[3]).ev));assert.equal(f.ts,l[3].ts);assert.equal(f.p.res,l[3].res);assert.equal(f.p.reg,'M-D');
 const m=await A.una(man.id);assert.equal(m.ap.txt,'Nota mía');assert.equal(m.ori,'manual');const v=await A.una('viejavieja');assert.equal(v.p,null);assert.equal(v.ori,'lector');assert.deepEqual(copia(v.ap.riv),RIVALES[1]);
 assert(LS.has('partidas')&&LS.has('fights'),'los datos antiguos siguen');const mig=await A.ajuste('migracion');assert(mig.ok);assert.equal(mig.pasadas,82)
});
test('repetir la migración no duplica y no resucita lo borrado',async()=>{
 const l=historial(ctx,12);await limpia({ls:{partidas:l}});await A.borra(l[0].id);assert.equal(await total(),11);
 LS.set('partidas',JSON.stringify([...l,partida(ctx,{id:'nuevaaa1',ts:T0+5e6})]));A._cierra;const S=await A.tx(['partidas'],'r',t=>t.todos('partidas'));assert.equal(S.length,11);
 // Otra pestaña con la página antigua añadió una: se vuelve a pasar sobre la misma base
 const g=await vuelca();await A._memoria(g);assert.equal(await total(),12);assert.equal(await A.una(l[0].id),null)
});
async function vuelca(){const o={};for(const n of ['partidas','resumenes','analisis','equipos','versiones','informes','objetivos','dudas','borradas','ajustes','respaldo'])o[n]=await A.tx([n],'r',async t=>Object.fromEntries((await t.todos(n)).map(x=>[x.id??x.k,x])));return copia(o)}
test('una migración cortada a medias se reanuda y acaba completa',async()=>{
 const l=historial(ctx,60);LS.clear();LS.set('partidas',JSON.stringify(l));let n=0,medio=null;
 // El tercer lote falla, como si se cerrara la pestaña o se llenara el disco
 await A._memoria(null,o=>{n++;if(n===4)throw Object.assign(new Error('lleno'),{name:'QuotaExceededError'});if(n<4)medio=copia(o)}).catch(()=>{});
 assert(LS.has('partidas'));const antes=Object.keys(medio.partidas||{}).length;assert(antes<60,'se cortó de verdad: '+antes);assert(!medio.ajustes?.migracion?.v?.ok);
 await A._memoria(medio);assert.equal(await total(),60);assert((await A.ajuste('migracion')).ok)
});
test('un registro ilegible no para la migración y queda apuntado y en su sitio',async()=>{const l=historial(ctx,3);await limpia({ls:{partidas:[...l,{v:1,id:'rota'}]}});assert.equal(await total(),3);assert.deepEqual(copia((await A.ajuste('migracion')).malos),['rota']);assert(LS.get('partidas').includes('rota'))});
test('sin sitio: avisa, no deja nada a medias y lo guardado sigue',async()=>{
 let tope=1e9;await limpia({escribe:o=>{if(JSON.stringify(o).length>tope)throw Object.assign(new Error('x'),{name:'QuotaExceededError'})}});
 await G.mete([partida(ctx,{id:'cabeeee1'})]);tope=10;await assert.rejects(G.mete([partida(ctx,{id:'nocabee1',ts:T0+1e7})]),e=>e.code==='lleno');assert.equal(await total(),1);assert.equal(await A.una('nocabee1'),null);assert.match(A.aviso,/No queda sitio/)
});
test('más de 80 partidas: 1.000 caben y se consultan por páginas y por filtros',async()=>{
 await limpia();const l=historial(ctx,1000);const t0=performance.now();await G.mete(l);const t1=performance.now();assert.equal(await total(),1000);
 let s=null,ids=[];do{const r=await A.pagina({res:'G'},{max:50,sigue:s});ids.push(...r.l.map(x=>x.id));s=r.sigue}while(s);
 const g=l.filter(p=>p.res==='G').map(p=>p.id).reverse();assert.deepEqual(copia(ids),g);console.log(`# 1.000 partidas guardadas en ${Math.round(t1-t0)} ms`)
});
test('páginas con la misma hora: no se salta ni se repite ninguna',async()=>{await limpia();await G.mete(Array.from({length:9},(_,i)=>partida(ctx,{id:'igualh'+i,ts:T0,semilla:i+1,riv:RIVALES[i%3],lead:[i%5,5]})));const n=await total();let s=null,v=[];do{const r=await A.pagina({},{max:2,sigue:s});v.push(...r.l.map(x=>x.id));s=r.sigue}while(s);assert.equal(new Set(v).size,n);assert.equal(v.length,n)});

// ---------- Duplicados
test('el mismo QR y el mismo enlace dos veces: una sola partida',async()=>{
 await limpia();const p=G.sana(partida(ctx,{id:'qrqrqr01'})),lee=async()=>G.abre((await G.qr(p)).join(''));
 let r=await G.mete(await lee());assert.equal(r.nuevas.length,1);r=await G.mete(await lee());assert.deepEqual([r.nuevas.length,r.iguales],[0,1]);r=await G.mete(await G.abre(await G.enlace([p])));assert.equal(r.iguales,1);assert.equal(await total(),1);
 assert.deepEqual(copia((await A.una(p.id)).p),copia(p),'el QR no pierde ningún dato')
});
test('el lector manda la misma dos veces y luego otra más completa: se une y gana la completa',async()=>{
 await limpia();const p=partida(ctx,{id:'lector001'}),corta=copia(p);corta.ev=corta.ev.slice(0,-2);corta.res='';await G.mete([corta]);await G.mete([corta]);assert.equal(await total(),1);
 const r=await G.mete([p]);assert.equal(r.unidas.length,1);const f=await A.una(p.id);assert.equal(f.p.ev.length,G.sana(p).ev.length);assert.equal(f.p.res,'G')
});
test('dos paneles que leen el mismo combate con otro identificador se unen',async()=>{await limpia();const p=partida(ctx,{id:'panelho1'}),q={...copia(p),id:'panelve1',ts:p.ts+4000,ev:p.ev.slice(0,-1)};await G.mete([p]);const r=await G.mete([q]);assert.equal(r.unidas.length,1);assert.equal(await total(),1);assert.equal((await A.una('panelve1')).id,'panelho1','se encuentra por cualquiera de los dos')});
test('dos combates distintos con los mismos equipos y resultado cuentan los dos',async()=>{await limpia();const r=await G.mete([partida(ctx,{id:'dosdos01',semilla:4}),partida(ctx,{id:'dosdos02',semilla:9,ts:T0+12*6e4})]);assert.equal(r.nuevas.length,2);assert.equal(r.posibles,0);assert.equal(await total(),2)});
test('apuntar a mano una ya detectada: se avisa como posible y al unirlas queda una',async()=>{
 await limpia();const p=partida(ctx,{id:'manual001'});await G.mete([p]);const a=apunte({ts:T0+6e5,mine:p.yo.slice(0,2).map(r=>r.s),txt:'La conté yo'});const r=await G.apunta(a);assert.equal(r.posibles,1);
 const d=await A.dudas();assert.equal(d.length,1);await A.resuelve(d[0].id,true);assert.equal(await total(),1);const f=await A.una(p.id);assert.equal(f.ap.txt,'La conté yo');assert(f.p);assert.equal((await A.una(a.id)).id,p.id);
 assert.equal((await G.apunta(a)).nuevas.length,0,'volver a meterla no la separa')
});
test('si se cuenta desde la propia partida, se une sin preguntar',async()=>{await limpia();const p=partida(ctx,{id:'enlazada1'});await G.mete([p]);const r=await G.apunta(apunte({ts:T0+9e7,pa:p.id,txt:'Notas'}));assert.equal(r.unidas.length,1);assert.equal(await total(),1);assert.equal((await A.una(p.id)).ap.txt,'Notas')});
test('un posible duplicado marcado como distinto no se vuelve a preguntar',async()=>{await limpia();const p=partida(ctx,{id:'distint01'});await G.mete([p]);await G.apunta(apunte({ts:T0+6e5,mine:[]}));await A.resuelve((await A.dudas())[0].id,false);assert.equal((await A.dudas()).length,0);assert.equal(await total(),2)});
test('varias importaciones a la vez no duplican',async()=>{await limpia();const l=historial(ctx,30);await Promise.all([G.mete(l),G.mete(l),G.mete(copia(l))]);assert.equal(await total(),30)});
test('lo que borraste no vuelve al sincronizar, pero sí si lo importas tú',async()=>{await limpia();const p=partida(ctx,{id:'borrada01'});await G.mete([p]);await G.borra(p.id);const r=await G.mete([p],{auto:true});assert.equal(r.borradas,1);assert.equal(await total(),0);await G.mete([p]);assert.equal(await total(),1)});

test('dos retiradas en el turno 1 idénticas, en días distintos, cuentan las dos',async()=>{await limpia();const p=partida(ctx,{id:'retirada1',turnos:1});p.ev=p.ev.slice(0,5);const r=await G.mete([p,{...copia(p),id:'retirada2',ts:p.ts+864e5}]);assert.equal(r.nuevas.length,2)});

// ---------- Copia de seguridad
test('copia y restaura sin duplicar; en otro navegador queda igual',async()=>{
 await limpia({ls:{teams:[{id:'eqcopia1',name:'Equipo prueba',ts:1,mons:equipo(ctx)}]}});const l=historial(ctx,40);await G.mete(l);await A.cambia(l[2].id,f=>{f.corr.push({c:'res',ts:5,v:'E',de:'G'});f.nota='mía'});await A.pon('informes',{id:'informe1',ts:3,titulo:'<b>x</b>',texto:'hola',rec:[{t:'a',ok:1}],ids:[]});
 const t=await (await A.copia()).blob.text(),r=await A.restaura(t);assert.equal(r.nuevas.length,0);assert.equal(await total(),40);
 await limpia();const s=await A.restaura(t);assert.equal(s.nuevas.length,40);const f=await A.una(l[2].id);assert.equal(f.corr[0].v,'E');assert.equal(f.nota,'mía');assert.equal((await A.lista('informes'))[0].rec[0].ok,1);assert.equal(s.teams.length,1)
});
test('archivos rotos, de otro formato o con basura no cambian nada',async()=>{
 await limpia();await G.mete([partida(ctx,{id:'intacta01'})]);const antes=JSON.stringify(await vuelca());
 for(const [t,c] of [['{"a":',"json"],['{}','formato'],['[]','vacia'],['null','formato'],['{"formato":"entrenador-champions-copia","version":9,"partidas":[]}','version'],['[{"v":1,"id":"<img>"}]','vacia'],['"texto"','formato']])await assert.rejects(A.restaura(t),e=>e.code===c,t);
 assert.equal(JSON.stringify(await vuelca()),antes);
 const p=partida(ctx,{id:'sucia0001',ts:T0+1e7,semilla:8});p.eq='<script>alert(1)</script>';p.yo[0].__proto__={x:1};p.ev.push({t:1,q:'m',w:99,k:'nada'},{t:2,q:'zz'});const r=await A.restaura(JSON.stringify([p]));assert.equal(r.nuevas.length,1);assert(!(await A.una('sucia0001')).p.ev.some(e=>e.w===99))
});

// ---------- Correcciones y procedencia
test('las correcciones no tocan el original, se conservan al sincronizar y cambian las cuentas',async()=>{
 await limpia();const p=partida(ctx,{id:'corrige01',sinK:1,r:'?'});await G.mete([p]);const f0=await A.una(p.id),k=M.llaves(f0.p.ev)[f0.p.ev.findIndex(e=>e.q==='m'&&!e.k)],w=f0.p.ev.find(e=>e.q==='m'&&!e.k).w,mv=ctx.D.mk[ctx.P[M.reg(f0.p,w).s].m[0]];
 await A.cambia(p.id,f=>{f.corr.push({c:'res',ts:1,v:'P',de:''},{c:'mov',ts:2,ev:k,w,v:mv,de:''},{c:'mon',ts:3,w:15,v:'Dragonite',de:f.p.riv[5].s})});
 const f=await A.una(p.id),q=M.aplica(f,ctx.J);assert.equal(f.p.res,'');assert.equal(q.res,'P');assert.equal(q.riv[5].s,'Dragonite');assert.equal(q.ev.find(e=>e.q==='m').k,mv);assert.equal(f.p.ev.find(e=>e.q==='m').k,'');
 const [r]=await A.resumenes({});assert.equal(r.res,'P');assert.equal(r.resO,'con');assert.equal(r.corr,3);assert(r.riv.includes('Dragonite'));
 const mas=copia(p);mas.ev.push({t:5,q:'m',w:1,k:'fakeout'});await G.mete([mas]);const z=M.aplica(await A.una(p.id),ctx.J);assert.equal(z.res,'P');assert.equal(z.riv[5].s,'Dragonite');assert.equal(z.ev.length,p.ev.length+1);
 assert(ctx.analiza(z),'la partida corregida se puede analizar')
});
test('cada dato dice de dónde sale y lo supuesto del rival no pasa por visto',()=>{
 const p=G.sana(partida(ctx,{id:'proced001'}));p.riv[1].ic=1;const f={id:'x',p,corr:[]},r=M.procedencia(f,p,10,ctx.J),usado=p.riv[0].v[0],sup=p.riv[0].m.find(k=>!p.riv[0].v.includes(k));
 assert.equal(r.m[usado],'obs');assert.equal(r.m[sup],'est');assert.equal(r.i,'est');assert.equal(M.procedencia(f,p,11,ctx.J).i,'obs');const y=M.procedencia(f,p,0,ctx.J);assert.equal(y.p,'man');assert.equal(y.s,'obs');
 const o=M.procedencia({...f,corr:[{c:'obj',w:10,v:'leftovers',ts:1}]},M.aplica({...f,corr:[{c:'obj',w:10,v:'leftovers',ts:1}]},ctx.J),10,ctx.J);assert.equal(o.i,'con');assert.equal(M.procedencia(f,p,15,ctx.J).i,'des','no salió: no se sabe')
});

// ---------- Calidad
test('la calidad baja con lo que falta, dice por qué y no confunde un campo con otro',()=>{
 const cal=(o,m)=>{const p=partida(ctx,o);m?.(p);const s=G.sana(p),f={id:s.id,p:s,corr:[],mal:M.anomalias(p,s)};return M.calidad(f,s)},buena=cal({}),mala=cal({sinK:4,r:'?'}),turno=cal({},p=>{p.tu=p.tu.filter(x=>x.t!==3);p.ev=p.ev.filter(e=>e.t!==3)}),rara=cal({},p=>{p.ev.find(e=>e.d).d[0][2]=-40;p.tu[1].ps[0][0]=230}),doble=cal({},p=>{const i=p.ev.findIndex(e=>e.q==='m');p.ev.splice(i,0,copia(p.ev[i]))});
 assert(buena.g>=90,String(buena.g));assert(mala.g<buena.g-20);assert.equal(mala.c.resultado,0);assert(mala.d.some(x=>/movimientos? (propio|rival)/.test(x.txt)));assert(turno.c.turnos<100);assert(turno.d.some(x=>/incompleto/.test(x.txt)));assert(rara.g<buena.g);assert(rara.d.some(x=>/contradicc/.test(x.txt)));assert(doble.d.some(x=>/contradicc/.test(x.txt)));
 const m=M.calidad({id:'m',p:null,ap:apunte(),corr:[]},null);assert.equal(m.g,null);assert.equal(M.CAL_T[M.nivelCal(m.g)],'Calidad desconocida');assert.equal(m.c.resultado,100);assert.deepEqual([95,80,60,10].map(g=>M.nivelCal(g)),['alta','buena','parcial','insuficiente'])
});

// ---------- Versiones de equipo
const T=(mons,o={})=>({id:'equipo01',name:'Equipo prueba',ts:T0-1e9,mons,...o});
test('versión nueva solo si cambia algo que importa en combate',async()=>{
 await limpia();const e=equipo(ctx),v=async t=>{await A.versiona([t]);return (await A.versiones('equipo01')).length};
 assert.equal(await v(T(e)),1);assert.equal(await v(T(copia(e),{name:'Otro nombre'})),1);assert.equal(await v(T(copia(e).reverse())),1,'otro orden');const br=copia(e);br[0].shiny=true;br[0].apodo='Pepe';br[0].m.reverse();assert.equal(await v(T(br)),1);
 const cambios=[x=>x[0].m[0]='protect',x=>x[1].i='sitrusberry',x=>x[2].a=ctx.P[x[2].s].a.at(-1),x=>x[3].p=[32,0,0,32,0,2],x=>x[4].n='Timid',x=>x[5]=equipo(ctx,['Garchomp'])[0]];let k=1,x=copia(e);for(const c of cambios){const a=JSON.stringify(x);c(x);if(a!==JSON.stringify(x))k++;assert.equal(await v(T(copia(x))),k,String(c))}
 assert.equal(await v(T(e)),k,'volver a la de antes no crea otra');assert.equal((await A.equipos())[0].nombre,'Equipo prueba')
});
test('cada partida se queda con la versión con la que se jugó aunque el equipo cambie',async()=>{
 await limpia();const e=equipo(ctx),b=copia(e);b[1].m[1]='closecombat';await A.versiona([T(e)]);const p=partida(ctx,{id:'version01',mons:e});await G.mete([p],{equipos:[T(e)]});await A.versiona([T(b)]);await G.mete([partida(ctx,{id:'version02',mons:b,ts:T0+1e7,semilla:3})],{equipos:[T(b)]});
 const V=await A.versiones('equipo01'),f=await A.una('version01'),g=await A.una('version02');assert.equal(f.ver,V[0].id);assert.equal(f.verO,'obs');assert.equal(g.ver,V[1].id);assert.deepEqual(copia(M.diferencias(V[0].mons,V[1].mons)),[{c:'m',s:'Incineroar',de:['flareblitz'],a:['closecombat']}]);
 const r=await A.restauraVersion(V[0].id);assert.equal(r.n,3);assert.equal(r.de,V[0].id);assert.equal((await A.versiones('equipo01')).length,3);assert.deepEqual(copia((await A.version(V[0].id)).mons),copia(V[0].mons));assert.equal((await A.una('version01')).ver,V[0].id)
});
test('si la partida no trae la configuración entera, queda incompleta y no se inventa',async()=>{
 await limpia();const e=equipo(ctx),p=partida(ctx,{id:'incompl01',mons:e});p.yo.forEach(r=>{r.rl=0;r.pt=0;r.du='anpim'});await A.versiona([T(e)]);await G.mete([p],{equipos:[T(e)]});const f=await A.una(p.id);assert.equal(f.ver,'');assert.equal(f.verO,'des');assert.equal(f.equipo,'equipo01');
 // Distinta de todas las conocidas pero entera: se guarda como la versión de verdad que es
 const b=copia(e);b[0].i='leftovers';await G.mete([partida(ctx,{id:'incompl02',mons:b,ts:T0+1e7,semilla:3})],{equipos:[T(e)]});const g=await A.una('incompl02');assert.equal((await A.version(g.ver)).ori,'registro')
});
test('regulación y modalidad: las que no se saben se quedan como desconocidas',async()=>{await limpia();await G.mete([partida(ctx,{id:'regula001'})]);await G.apunta(apunte({ts:T0+9e7,riv:['Dragonite']}));const l=await A.resumenes({});assert.deepEqual(copia(l.map(r=>[r.reg,r.regO,r.modo,r.modoO])),[['','des','D','inf'],['M-D','obs','D','obs']]);assert.equal(await total({reg:'?'}),1);assert.equal(await total({reg:'M-D',modo:'D'}),1)});
test('las cartas entran en la copia: vuelven enteras, no se duplican, no pisan lo de aquí y lo roto se tira',async()=>{
 await limpia();const x={s:'Garchomp',i:'lifeorb',a:'roughskin',n:'Jolly',m:['earthquake','','',''],p:[2,32,0,0,0,32],shiny:true},e={f:'flor',p:['#112233','#445566','#778899'],n:['#ffffff','#000000'],m:'oro',a:'portal',v:7},carta={id:'carta0001',x,e,o:true,r:'M-D',t:5},vieja={...carta,id:'carta0002',x:{...x,s:'NoEstaHoy'},e:'brillo'};
 LS.set('album',JSON.stringify([carta,vieja]));LS.set('cartasEst',JSON.stringify({equipo001:{Garchomp:e,Incineroar:e}}));LS.set('cartas',JSON.stringify({oculto:true}));
 const t=await (await A.copia()).blob.text(),lee=k=>JSON.parse(LS.get(k)??'null');
 for(const k of ['album','cartasEst','cartas'])LS.delete(k);
 const r=await A.restaura(t);assert.equal(LS.has('album'),false,'los equipos van antes');assert.equal(A.sumaCartas(r.cartas).cartas,2);assert.deepEqual(lee('album'),[carta,vieja]);assert.deepEqual(lee('cartasEst'),{equipo001:{Garchomp:e,Incineroar:e}});assert.deepEqual(lee('cartas'),{oculto:true});
 const mio={...e,f:'cubos'};LS.set('cartasEst',JSON.stringify({equipo001:{Garchomp:mio}}));LS.set('cartas',JSON.stringify({oculto:false}));
 const otra=(await A.restaura(t)).cartas;assert.equal(A.sumaCartas(otra).cartas,0);assert.equal(A.sumaCartas({...otra,album:otra.album.map(k=>({...k,id:k.id+'b'}))}).cartas,0,'la misma carta con otro id no se repite');assert.equal(lee('album').length,2);assert.deepEqual(lee('cartasEst').equipo001,{Garchomp:mio,Incineroar:e});assert.equal(lee('cartas').oculto,false);
 const o=JSON.parse(t);o.cartas={album:[null,{id:'x'},{id:'mala00001',x:{s:'constructor',m:[],p:[]}},{id:'mala00002',x:{s:'<img>'}},{...carta,id:'carta0003',x:{...x,i:'<b>',m:'no',p:[99,-4,'a',0,0,0]},e:5}],estilos:{'<i>':{Garchomp:e},equipo002:[1]},ajustes:[]};
 const R=A.valida(JSON.stringify(o)).cartas;assert.equal(R.album.length,1);assert.deepEqual([R.album[0].x.i,[...R.album[0].x.m],[...R.album[0].x.p],R.album[0].e],['',['','','',''],[32,0,0,0,0,0],null]);assert.deepEqual(Object.keys(R.estilos),[]);assert.equal(R.ajustes,null);
 delete o.cartas;o.misEquipos=[{id:'equipo001',name:'x',mons:[x]}];assert.equal(A.valida(JSON.stringify(o)).cartas.album.length,0,'una copia de antes sigue valiendo');
 // Sin sitio para los estilos: el álbum vuelve a como estaba y se avisa
 LS.set('cartasEst','{}');const c2=A.valida(t).cartas,fijo=LS.get('album'),estAntes=LS.get('cartasEst'),set=LS.set;c2.album=[{...carta,id:'nueva0001',e:{...e,v:99}}];
 LS.set=function(k,v){if(k==='cartasEst'&&v!==estAntes)throw Object.assign(new Error('lleno'),{name:'QuotaExceededError'});return set.call(this,k,v)};
 try{assert.deepEqual({...A.sumaCartas(c2)},{cartas:0,sinSitio:true})}finally{delete LS.set}
 assert.equal(LS.get('album'),fijo);assert.equal(LS.get('cartasEst'),estAntes);
 for(const k of ['album','cartasEst','cartas'])LS.delete(k)
});
