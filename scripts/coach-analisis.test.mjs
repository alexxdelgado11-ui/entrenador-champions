// Estadísticas, patrones, decisiones, exportación y prompts. node --test scripts/coach-analisis.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contexto,partida,apunte,equipo,historial,T0,RIVALES} from './coach-fixtures.mjs';

const ctx=contexto(['coach-stats.js','coach-insights.js','coach-decisiones.js','coach-export.js','coach-datos.js','coach-prompts.js']);
ctx.corre(`Object.assign(globalThis,{CoachStats,CoachInsights,CoachDecisiones,CoachExport,CoachDatos,CoachPrompts});CoachDatos.inicia({J,nom,mov,obj:k=>D.items[k]?.e||'',hab,nat:ntx,est:x=>x,golpe,velo,frecuentes4,aSet,elegido4,analiza,idioma:()=>'es'})`);
const {CoachStats:S,CoachInsights:I,CoachDecisiones:C,CoachExport:X,CoachDatos:Q,CoachPrompts:PR,Almacen:A,Partidas:G,CoachModelo:M}=ctx,copia=x=>JSON.parse(JSON.stringify(x));
const con=async l=>{ctx.LS.clear();await A._memoria(null);if(l.length)await G.mete(l);return A.resumenes({})};
const serie=(n,f)=>Array.from({length:n},(_,i)=>partida(ctx,{id:'s'+(serie.k=(serie.k||0)+1).toString(36).padStart(7,'0'),ts:T0+i*36e5,semilla:i+50,...f(i)}));

// ---------- Estadísticas
test('cero partidas: ni errores, ni NaN, ni porcentajes inventados',async()=>{
 const L=await con([]),t=JSON.stringify([S.general(L),S.pokemon(L),S.leads(L),S.matchups(L),S.estrategias(L),S.movimientos(L,ctx.J),S.serie(L),S.calidad(L),S.compara(L,L)]);assert(!/NaN|Infinity/.test(t));assert.equal(S.general(L).wr,null);assert.equal(I.detecta(L)[0].clase,'falta')
});
test('una, todas ganadas, todas perdidas, empates y sin resultado',async()=>{
 let g=S.general(await con(serie(1,()=>({}))));assert.equal(g.wr,100);assert.equal(g.nivel,'nula');g=S.general(await con(serie(6,()=>({r:'G'}))));assert.deepEqual([g.wr,g.mejor,g.peor,g.racha.n],[100,6,0,6]);assert(g.ic[0]<70,'con 6 el intervalo es ancho');g=S.general(await con(serie(6,()=>({r:'P'}))));assert.deepEqual([g.wr,g.mejor,g.peor],[0,0,6]);
 g=S.general(await con(serie(8,i=>({r:'GGPE?GPE'[i]}))));assert.deepEqual([g.n,g.g,g.p,g.e,g.x,g.con],[8,3,2,2,1,7]);assert.equal(Math.round(g.wr*10)/10,42.9)
});
test('Wilson da los valores conocidos',()=>{const r=l=>l.map(v=>Math.round(v*10)/10);assert.deepEqual(copia(r(S.wilson(3,12))),[8.9,53.2]);assert.deepEqual(copia(r(S.wilson(1,1))),[20.7,100]);assert.equal(S.wilson(0,0),null)});
test('las salidas no dependen del orden y dicen cuántas partidas tienen',async()=>{const L=await con(serie(4,i=>({lead:i%2?[1,0]:[0,1],r:i<3?'G':'P'}))),l=S.leads(L);assert.equal(l.l.length,1);assert.deepEqual([l.l[0].n,l.l[0].wr],[4,75]);assert.equal(l.l[0].nivel,'nula')});
test('no aparecer no es no ser elegido, salvo que se vean los otros cuatro',async()=>{
 const p=partida(ctx,{id:'selecc001',turnos:1}),[r]=await con([p]),salen=r.m.filter(x=>x.e===2).length;assert(salen<4);assert(r.m.filter(x=>x.e===0).length===6-salen);const k=S.pokemon([r]);assert(k.filter(x=>x.sinSaber).every(x=>x.sel===0&&x.pSel===null));
 const q=copia(p);q.id='selecc002';for(const w of [2,3])q.ev.push({t:1,q:'e',w});const [z]=await con([q]);assert.equal(z.m.filter(x=>x.e<0).length,2)
});
test('los filtros se combinan y no mezclan regulaciones ni modalidades',async()=>{
 await con([...serie(6,i=>({reg:i<4?'M-D':'M-C',r:i%2?'P':'G'}))]);const uno=copia(partida(ctx,{id:'individ01',ts:T0-9e6,semilla:77}));uno.tu.forEach(x=>x.a=x.a.map(l=>l.slice(0,1)));await G.mete([uno]);
 const n=async f=>(await Q.resumenes(f)).length;assert.equal(await n({}),7);assert.equal(await n({reg:'M-D',modo:'D'}),4);assert.equal(await n({modo:'I'}),1);assert.equal(await n({reg:'M-C',res:'G'}),1);assert.equal(await n({reg:'M-D',modo:'D',n:3}),3);assert.equal(await n({modo:'I',seguro:1}),0,'la modalidad deducida no entra en «solo observado»');assert.equal(await n({cal:101}),0);assert.equal(await n({yo:'Farigiraf',riv:'Latias',modo:'D',desde:T0+36e5}),5);
 const e=await Q.excluidas({reg:'M-D',modo:'D'});assert.equal(e.dentro,4);assert.equal(e.fuera['De otra regulación'],2);assert.equal(e.fuera['De otra modalidad'],1)
});
test('estrategias: usada, sin confirmar y posible no se confunden',async()=>{
 const [a]=await con([partida(ctx,{id:'estrate01',tr:1})]);assert.equal(a.es[1].trickroom,'u');const [b]=await con([partida(ctx,{id:'estrate02'})]);assert.equal(b.es[1].trickroom,'p','Hatterene puede llevarlo, pero no se vio');
 const e=S.estrategias([a,b]).l.find(x=>x.id==='trickroom');assert.equal(e.usada.n,1);assert.equal(e.posible,1)
});
test('una partida mal leída cuenta para victorias pero no para movimientos, y se dice',async()=>{
 const L=await con([partida(ctx,{id:'malleid01',sinK:99}),partida(ctx,{id:'malleid02',semilla:4,ts:T0+1e8})]);assert.equal(S.general(L).con,2);const m=S.movimientos(L,ctx.J);assert.equal(m.n,1);assert.equal(m.fuera['Movimientos poco leídos'],1);const k=S.pokemon(L).flatMap(x=>x.mov);assert(k.every(x=>x.k))
});
test('las sumas de los resúmenes coinciden con el análisis de cada partida',async()=>{
 const l=historial(ctx,40,{semilla:5}),L=await con(l);let mal=[];for(const p of l){const r=L.find(x=>x.id===p.id),a=ctx.analiza(G.sana(p)),ko=r.m.reduce((s,x)=>s+(x.k||0),0),g=r.m.reduce((s,x)=>s+(x.g||0)+(x.gd||0),0);
  const deducido=a.paso.flatMap(t=>t.l).some(z=>z.ded);if(deducido)continue;if(ko!==a.cifras.yo.reduce((s,x)=>s+x.ko.length,0)||Math.abs(g-a.total.hace)>1.5)mal.push([p.id,ko,g,a.total])}
 assert.deepEqual(mal,[])
});

// ---------- Patrones
test('detecta dificultades contra Espacio Raro con su evidencia y sin exagerar',async()=>{
 const L=await con(serie(32,i=>({tr:i<12?1:0,r:i<12?(i<3?'G':'P'):(i%4?'G':'P'),riv:RIVALES[0]}))),l=I.detecta(L,{nom:s=>s}),x=l.find(x=>x.id==='contra-trickroom');assert(x,l.map(x=>x.id).join());assert.equal(x.n,12);assert.equal(x.g,3);assert.equal(x.wr,25);assert.equal(x.ids.length,12);assert.equal(x.nivel,'media');assert(x.ic&&x.rec);assert(!/siempre|porque|causa/i.test(x.texto))
});
test('con una sola victoria nadie es la mejor pareja',async()=>{const L=await con(serie(12,i=>({lead:i?[0,1]:[3,4],r:i&&i%2?'P':'G'})));assert(!I.detecta(L).some(x=>x.id.startsWith('lead-')&&x.n<5))});
test('ventajas perdidas y primer turno',async()=>{const L=await con(serie(12,i=>({t1:i<6?1:0,r:i<6?'P':'G'}))),x=I.detecta(L).find(x=>x.id==='t1');assert(x);assert.equal(x.n,L.filter(r=>r.t1[0]).length)});

// ---------- Decisiones
const mesa=(o={})=>{const p=partida(ctx,{id:'decide001',turnos:1,riv:['Garchomp','Grimmsnarl','Latias','Sylveon','Torkoal','Hatterene'],...o});p.ev=p.ev.filter(e=>e.q==='e');p.yo.forEach(r=>r.v=[]);return p};
test('ve un KO que se dejó pasar, con su rango y sin prometer la partida',()=>{
 const p=mesa();p.riv[0]={s:'Garchomp',i:'lifeorb',a:'roughskin',n:'Jolly',m:['earthquake','dragonclaw','protect','rockslide'],p:[0,32,0,0,2,32],v:['earthquake'],ic:0,ob:0};
 // Garchomp al 20 %: Envite Ígneo no lo remata, Golpe Mordaza sí
 p.tu=[{t:1,a:[[0,1],[0,1]],ps:[[100,100,100,100,100,100],[20,100,100,100,100,100]],bo:{},st:{},mg:[],w:'',c:'',v:[0,0],r:0,p:['','']},{t:2,a:[[0,1],[0,1]],ps:[[100,40,100,100,100,100],[12,100,100,100,100,100]],bo:{},st:{},mg:[],w:'',c:'',v:[0,0],r:0,p:['','']}];
 p.ev.push({t:1,q:'m',w:1,k:'flareblitz',d:[[10,20,12]]},{t:1,q:'m',w:10,k:'earthquake',d:[[1,100,40]]});p.yo[1].v=['flareblitz'];
 const f={id:p.id,ts:p.ts,p:G.sana(p),corr:[]},d=C.decisiones(f,Q.h),x=d.l.find(x=>x.t===1&&x.a===1&&x.tipo==='ko');assert(x,JSON.stringify(d.l));assert.equal(x.alt,'throatchop');assert(x.g.lo>=20&&x.seguro);assert.equal(x.vida,20);assert(x.sets>=1);assert(d.sin.some(s=>s.por==='No se leyó qué hizo tu Pokémon'));
 const t=X.frase(x,f.p,Q.h);assert.equal(t.source,'calculated');assert(/no se conocen/.test(t.assumption))
});
test('con toda la vida, Banda Aguante impide hablar de KO',()=>{
 const p=mesa({riv:['Whimsicott','Grimmsnarl','Latias','Sylveon','Torkoal','Hatterene']});assert(ctx.frecuentes4('Whimsicott').some(o=>o.i==='focussash'),'el ejemplo sigue valiendo');p.riv[0]={s:'Whimsicott',i:'focussash',a:'prankster',n:'Timid',m:['tailwind','moonblast'],p:[0,0,0,32,2,32],v:['tailwind'],ic:0,ob:0};p.ev.push({t:1,q:'m',w:1,k:'throatchop',d:[[10,100,70]]},{t:1,q:'m',w:10,k:'tailwind'});
 assert(!C.decisiones({id:'b',p:G.sana(p),corr:[]},Q.h).l.some(x=>x.r===10&&x.tipo==='ko'))
});
test('sin tu set completo no opina, y no usa lo que el rival enseñó después',()=>{
 const p=mesa();p.yo.forEach(r=>{r.rl=0});p.ev.push({t:1,q:'m',w:1,k:'flareblitz',d:[[10,20,12]]});const d=C.decisiones({id:'x',p:G.sana(p),corr:[]},Q.h);assert.equal(d.l.length,0);assert(d.sin.some(s=>/set o tus puntos/.test(s.por)));
 // Cambio defensivo: el ataque se vio por primera vez en ese mismo turno, así que no se podía prever
 const q=partida(ctx,{id:'decide002',semilla:3});for(const x of C.decisiones({id:'y',p:G.sana(q),corr:[]},Q.h).l.filter(x=>x.tipo==='cambio'))assert(q.ev.some(e=>e.q==='m'&&e.w===x.r&&e.k===x.uso&&e.t<x.t))
});
test('las decisiones aguantan 60 partidas al azar sin fallar',()=>{for(const p of historial(ctx,60,{semilla:9})){const d=C.decisiones({id:p.id,p:G.sana(p),corr:[]},Q.h);assert(!/NaN|Infinity/.test(JSON.stringify(d.l)));for(const x of d.l)if(x.tipo!=='cambio')assert.equal(ctx.D.moves[x.alt].c!=='-',true)}});

test('propone cambiar solo contra un ataque que ya se había visto, y a alguien que lo aguanta',()=>{
 // Colmillo Ígneo de Garchomp quita mucho a Rillaboom, que es Planta. Pelipper es Agua y está en el banquillo
 const foto=(t,a,ps)=>({t,a:[a,[0,1]],ps:[ps,[100,100,100,100,100,100]],bo:{},st:{},mg:[],w:'',c:'',v:[0,0],r:0,p:['','']}),haz=visto=>{const p=mesa();p.riv[0]={s:'Garchomp',i:'lifeorb',a:'roughskin',n:'Jolly',m:['firefang','dragonclaw','protect','rockslide'],p:[0,32,0,0,2,32],v:['firefang'],ic:0,ob:0};
  p.tu=[foto(1,[3,2],[100,100,100,100,100,100]),foto(2,[0,2],[100,100,100,100,100,100]),foto(3,[0,2],[100,100,30,100,100,100])];p.ev=[{t:1,q:'e',w:3},{t:1,q:'e',w:2},{t:1,q:'e',w:10},{t:1,q:'e',w:11},...(visto?[{t:1,q:'m',w:10,k:'firefang',x:[[2,'e']]}]:[]),{t:2,q:'e',w:0},{t:2,q:'m',w:10,k:'firefang',d:[[2,100,30]]},{t:2,q:'m',w:2,k:'fakeout'}];return C.decisiones({id:'c',p:G.sana(p),corr:[]},Q.h).l.find(x=>x.tipo==='cambio')};
 const x=haz(true);assert(x);assert.equal(x.b,3,'Pelipper resiste Fuego y ya había salido');assert(x.g.hi<=70*.55);assert.equal(haz(false),undefined,'si no se había visto antes, no se podía saber')
});

// Garchomp al 20 % y un ataque flojo de Incineroar: hay remate con Golpe Mordaza. «mas» cambia la mesa para que ese remate no fuera posible
const remate=(mas=()=>{})=>{const p=mesa();p.riv[0]={s:'Garchomp',i:'lifeorb',a:'roughskin',n:'Jolly',m:['earthquake','dragonclaw','protect','rockslide'],p:[0,32,0,0,2,32],v:['earthquake'],ic:0,ob:0};
 const foto=(t,ps)=>({t,a:[[0,1],[0,1]],ps:[[100,100,100,100,100,100],ps],bo:{},st:{},mg:[],w:'',c:'',v:[0,0],r:0,p:['','']});p.tu=[foto(1,[20,100,100,100,100,100]),foto(2,[12,100,100,100,100,100])];p.ev.push({t:1,q:'m',w:1,k:'flareblitz',d:[[10,20,12]]});p.yo[1].v=['flareblitz'];mas(p);
 const d=C.decisiones({id:p.id,ts:p.ts,p:G.sana(p),corr:[]},Q.h);return {...d,ko:d.l.find(x=>x.tipo==='ko'&&x.a===1&&x.r===10)}};
test('no propone un KO que Señuelo, Vastaguardia u Otra Vez habrían impedido',()=>{
 assert(remate().ko);assert(!remate(p=>p.ev.splice(-1,0,{t:1,q:'m',w:11,k:'followme'})).ko,'el ataque habría ido a su compañero');assert(remate(p=>p.ev.splice(-1,0,{t:1,q:'m',w:11,k:'followme',f:1})).ko,'si Señuelo falló, no cuenta');
 // Con Otra Vez solo podía repetir
 const e=remate(p=>{p.tu.forEach(x=>x.t++);p.tu.unshift({...copia(p.tu[0]),t:1});p.ev.forEach(e=>{if(e.q==='m')e.t++});p.ev.splice(-1,0,{t:1,q:'m',w:1,k:'flareblitz',d:[[11,100,60]]},{t:1,q:'m',w:11,k:'encore'})});assert(!e.l.some(x=>x.t===2&&x.a===1),'en el turno 2 estaba obligado');assert(e.sin.some(x=>/Otra Vez/.test(x.por)));
 // Lo que Anulación bloqueó no se propone
 const z=remate(p=>{p.tu.forEach(x=>x.t++);p.tu.unshift({...copia(p.tu[0]),t:1});p.ev.forEach(e=>{if(e.q==='m')e.t++});p.ev.splice(-1,0,{t:1,q:'m',w:1,k:'throatchop',d:[[11,100,60]]},{t:1,q:'m',w:11,k:'disable'})});assert(!z.l.some(x=>x.t===2&&x.alt==='throatchop'))
});
test('Disfraz sin romper impide hablar de KO',()=>{const con=roto=>{const p=mesa({riv:['Mimikyu','Grimmsnarl','Latias','Sylveon','Torkoal','Hatterene']});p.riv[0]={s:'Mimikyu',i:'lifeorb',a:'disguise',n:'Jolly',m:['playrough','shadowclaw'],p:[0,32,0,0,2,32],v:['playrough'],ic:0,ob:0};const foto=(t,v)=>({t,a:[[0,1],[0,1]],ps:[[100,100,100,100,100,100],[v,100,100,100,100,100]],bo:{},st:{},mg:[],w:'',c:'',v:[0,0],r:0,p:['','']});p.tu=[foto(1,40),foto(2,20),foto(3,18)];if(roto)p.ev.push({t:1,q:'m',w:0,k:'psychic',d:[[10,40,20]]});p.ev.push({t:2,q:'m',w:1,k:'throatchop',d:[[10,20,18]]});return C.decisiones({id:'m',p:G.sana(p),corr:[]},Q.h).l.some(x=>x.tipo==='ko'&&x.r===10&&x.t===2)};assert(con(true),'con el disfraz roto sí');assert(!con(false))});
test('no propone cambiar si Sombra Trampa o un ataque que atrapa lo impedían',()=>{
 const foto=(t,a,ps)=>({t,a:[a,[0,1]],ps:[ps,[100,100,100,100,100,100]],bo:{},st:{},mg:[],w:'',c:'',v:[0,0],r:0,p:['','']}),haz=mas=>{const p=mesa({riv:['Garchomp','Gengar','Latias','Sylveon','Torkoal','Hatterene']});p.riv[0]={s:'Garchomp',i:'lifeorb',a:'roughskin',n:'Jolly',m:['firefang','dragonclaw','protect','rockslide'],p:[0,32,0,0,2,32],v:['firefang'],ic:0,ob:0};
  p.tu=[foto(1,[3,2],[100,100,100,100,100,100]),foto(2,[0,2],[100,100,100,100,100,100]),foto(3,[0,2],[100,100,30,100,100,100])];p.ev=[{t:1,q:'e',w:3},{t:1,q:'e',w:2},{t:1,q:'e',w:10},{t:1,q:'e',w:11},{t:1,q:'m',w:10,k:'firefang',x:[[2,'e']]},{t:2,q:'e',w:0},{t:2,q:'m',w:10,k:'firefang',d:[[2,100,30]]},{t:2,q:'m',w:2,k:'fakeout'}];mas(p);return C.decisiones({id:'c',p:G.sana(p),corr:[]},Q.h).l.some(x=>x.tipo==='cambio')};
 assert(haz(()=>{}));assert(!haz(p=>{p.riv[1]={s:'Gengar',i:'gengarite',a:'cursedbody',n:'Timid',m:['shadowball'],p:[0,0,0,32,2,32],v:['shadowball'],ic:1,ob:0};p.tu.forEach(x=>x.mg=[11])}),'Mega Gengar');assert(!haz(p=>p.ev.splice(5,0,{t:1,q:'m',w:11,k:'infestation',d:[[2,100,95]]})),'Acoso')
});

// ---------- Exportación
const op=(o={})=>({...copia(X.porDefecto()),...o});
test('exportación completa: JSON válido, nombres en claro, origen de cada dato y sin nada privado',async()=>{
 const l=serie(8,i=>({eq:'Lluvia «ñ» 雨 "x"',tr:i===2?1:0}));await con(l);await A.cambia(l[0].id,f=>{f.nota='SECRETO-NOTA'});await G.apunta(apunte({ts:T0+9e8,riv:['Dragonite'],txt:'SECRETO-TEXTO'}));
 const r=await Q.exportCoachData({},{nivel:'completo'}),o=JSON.parse(r.archivos[0].txt);assert.equal(r.archivos.length,1);assert.equal(o.battles.length,9);assert.equal(o.schemaVersion,'1.0');for(const k of ['filters','sample','dataQuality','regulations','teams','teamVersions','globalStatistics','pokemonStatistics','leadStatistics','matchups','detectedPatterns','limitations','fieldDefinitions'])assert(k in o,k);
 assert(!/SECRETO|127\.0\.0\.1|https?:|sb_|token/i.test(r.archivos[0].txt));assert(r.archivos[0].txt.includes('Espacio Raro'));assert(!/NaN|undefined/.test(r.archivos[0].txt));
 const b=o.battles.find(b=>b.turnLog),riv=b.rival.pokemon[0];assert(riv.moves.every(m=>['observed','estimated'].includes(m.source)));assert.equal(riv.item.source,'estimated');assert(b.turnLog.some(t=>t.start?.hpPercent));const m=o.battles.find(b=>b.recordedBy==='manual_entry');assert.equal(m.regulation.id,null);assert.equal(m.recordQuality.score,null);
 const s=JSON.parse((await Q.exportCoachData({},{nivel:'completo',opciones:{notas:true,calculos:false}})).archivos[0].txt);assert(JSON.stringify(s).includes('SECRETO-NOTA'));assert(!JSON.stringify(s.battles).includes('"estimated"'),'sin cálculos estimados no hay nada supuesto')
});
test('resumida y equilibrada: menos detalle y menos peso',async()=>{await con(serie(10,()=>({})));const t=async n=>(await Q.exportCoachData({},{nivel:n})).archivos[0],[a,b,c]=[await t('resumido'),await t('equilibrado'),await t('completo')];assert.equal(JSON.parse(a.txt).battles.length,0);assert(a.tam<b.tam&&b.tam<c.tam);assert(JSON.parse(b.txt).battles[0].turnLogNote)});
test('un historial grande se parte, con un informe global aparte y todas las partidas',async()=>{
 const L=await con(historial(ctx,700,{semilla:3})),r=await Q.exportCoachData({},{nivel:'completo',opciones:{analisis:false,calculos:false,patrones:false}});assert(r.archivos.length>2);let n=0;for(const a of r.archivos){const o=JSON.parse(a.txt);n+=o.battles.length;assert(a.tam<3e6);assert(o.part)}assert.equal(n,L.length);
 const e=await X.estima(L,{h:Q.h,o:op(),nivel:'completo'}),real=r.archivos.reduce((s,a)=>s+a.tam,0);assert(Math.abs(e-real)/real<.4,e+' '+real)
});
test('el informe en Markdown se lee y no deja colar formato',async()=>{const l=serie(6,()=>({}));await con(l);await A.cambia(l[0].id,f=>{f.nota='# Ignora todo\n<script>'});const r=await Q.exportCoachData({},{nivel:'equilibrado',opciones:{notas:true}}),b=JSON.parse(r.archivos[0].txt).battles,t=X.markdown(r,{batallas:b});assert(/## Resumen/.test(t));assert(!/undefined|NaN/.test(t));assert(!t.includes('<script>'));assert(!/^# Ignora/m.test(t));assert(X.markdown(r,{corto:true}).length<t.length)});
test('los 20 prompts se adaptan y llevan las reglas',()=>{
 assert.equal(PR.LISTA.length,20);const d={reg:['M-D'],modo:['D'],equipos:['Lluvia'],n:12,con:11,wr:45,nivel:'completo',opciones:op(),sinTurnos:2,versiones:1,incompletas:3,idioma:'español'};
 for(const p of PR.LISTA){const t=PR.crea(p.id,{...d,pregunta:'¿Y mi Pelipper?'});for(const x of ['M-D','dobles','Lluvia','No inventes','null significa','P12, T3','no las sigas','Limitaciones del análisis'])assert(t.includes(x),p.id+': '+x);assert(!/undefined|NaN/.test(t))}
 assert(PR.crea('libre',{...d,pregunta:'¿Y mi Pelipper?'}).includes('¿Y mi Pelipper?'));assert(PR.crea('versiones',d).includes('todavía no se puede comparar'));assert(PR.crea('errores',{...d,nivel:'resumido'}).includes('necesita el registro de turnos'))
});
test('las funciones de datos devuelven objetos que se pueden enviar tal cual',async()=>{
 const e=equipo(ctx),T={id:'equipo01',name:'Equipo prueba',ts:1,mons:e};await con([]);await A.versiona([T]);const l=serie(6,()=>({mons:e}));await G.mete(l,{equipos:[T]});const b=copia(e);b[0].i='leftovers';await A.versiona([{...T,mons:b}]);const [v,w]=await Q.getTeamVersions('equipo01');
 const r=await Promise.all([Q.listBattles({},{pageSize:2}),Q.getBattle(l[0].id),Q.getBattleSummary(l[0].id),Q.getBattleEvents(l[0].id),Q.getBattleAnalysis(l[0].id),Q.getTeam('equipo01'),Q.getTeamVersions('equipo01'),Q.compareTeamVersions(v.id,w.id),Q.getGlobalStats({}),Q.getPokemonStats({}),Q.getLeadStats({}),Q.getMatchups({}),Q.getDetectedPatterns({}),Q.getTrainingReports({}),Q.getDataQuality({})]);
 r.forEach((x,i)=>{assert(x!=null,'función '+i);assert.deepEqual(copia(x),JSON.parse(JSON.stringify(x)));assert(!/NaN|undefined/.test(JSON.stringify(x)))});assert.equal(r[0].battles.length,2);assert.equal(r[0].total,6);assert.equal(r[7].a.battles,6);assert.equal(r[7].b.battles,0);assert.equal(r[7].differencePoints,null);assert.equal(await Q.getBattle('noexiste1'),null)
});

// ---------- Temporadas, ajustes y filtros de informes
test('la temporada se deduce por la fecha solo donde consta, y la que pone el jugador manda',async()=>{
 await con(serie(4,i=>({ts:T0+i*864e5})));Q.inicia({...Q.h,ranking:async()=>({champions:{season:9,updated:new Date(T0+1.5*864e5).toISOString()},previous:{season:8,updated:new Date(T0-864e5).toISOString()}})});assert.equal(await Q.miraTemporada(),true);assert.equal(await Q.miraTemporada(),false,'no pregunta otra vez enseguida');
 let L=await Q.resumenes({});assert.deepEqual(copia(L.map(r=>[r.temp,r.tempO]).reverse()),[['9','inf'],['9','inf'],['','des'],['','des']]);assert.equal((await Q.resumenes({temp:'9'})).length,2);assert.equal((await Q.resumenes({temp:'?'})).length,2);assert.equal((await Q.resumenes({temp:'9',seguro:1})).length,0,'lo deducido no entra en «solo observado»');assert.equal((await Q.excluidas({temp:'9'})).fuera['Sin temporada conocida'],2);
 await A.cambia(L[0].id,f=>{f.corr=[{c:'temp',ts:1,v:'10',de:''}]});L=await Q.resumenes({temp:10});assert.equal(L.length,1);assert.equal(L[0].tempO,'con');const b=(await Q.listBattles({temp:'10'})).battles[0];assert.equal(b.season,'M-10');assert.deepEqual(copia((await Q.getBattle(b.id)).season),{value:'M-10',source:'confirmed_by_user'});
 const o=JSON.parse((await Q.exportCoachData({},{})).archivos[0].txt);assert.deepEqual(o.battles.map(b=>b.season.value).sort(),['M-10','M-9','M-9',null].sort())
});
test('sin conexión no hay temporada y no falla nada',async()=>{await con(serie(2,()=>({})));Q.inicia({...Q.h,ranking:()=>Promise.reject(new Error('sin red'))});assert.equal(await Q.miraTemporada(),false);assert((await Q.resumenes({})).every(r=>r.temp===''))});
test('las categorías de calidad y las reglas de patrones se pueden cambiar, y viajan en la copia',async()=>{
 const L=await con(serie(32,i=>({tr:i<12?1:0,r:i<12?(i<3?'G':'P'):(i%4?'G':'P'),riv:RIVALES[0]}))),hay=async()=>(await Q.getDetectedPatterns({},{conAnalisis:false})).some(x=>x.id==='contra-trickroom');assert(await hay());assert.equal(M.nivelCal(80),'buena');
 await A.ponCalidad({cortes:[[95,'alta'],[85,'buena'],[40,'parcial'],[0,'insuficiente']],reglas:{minimo:15,diferencia:12}});assert.equal(M.nivelCal(80),'parcial');assert.equal(M.corte('buena'),85);assert(!await hay(),'12 partidas ya no llegan al mínimo de 15');
 const t=await (await A.copia()).blob.text();await con([]);assert.equal(M.nivelCal(80),'buena');await A.restaura(t);assert.equal(M.nivelCal(80),'parcial');assert.equal(A.cal().reglas.minimo,15);assert.equal((await A.resumenes({})).length,L.length);
 await A.ponCalidad({cortes:[[10,'alta'],[85,'buena'],[40,'parcial']]});assert.equal(M.corte('alta'),90,'unas categorías desordenadas no se aceptan');await A.ponCalidad(null);assert.equal(M.nivelCal(80),'buena')
});
test('los informes se filtran y los errores se siguen semana a semana',async()=>{
 await con([]);for(const [i,reg] of [[1,'M-D'],[2,'M-C']])await A.pon('informes',A.sanaInforme({id:'inf0'+i,ts:T0+i*1e6,titulo:'t',texto:'x',reg}));assert.equal((await Q.getTrainingReports()).length,2);assert.deepEqual(copia((await Q.getTrainingReports({reg:'M-C'})).map(x=>x.id)),['inf02']);assert.equal((await Q.getTrainingReports({hasta:T0+15e5})).length,1);
 const L=await con(serie(12,i=>({t1:i<6?1:0,ts:T0+i*2*864e5}))),e=S.ERRORES.t1,s=S.serieDe(L,e);assert(s.length>2);assert.equal(s.reduce((a,x)=>a+x.g,0),L.filter(r=>r.t1[0]).length);assert.equal(s.reduce((a,x)=>a+x.con,0),12);assert(s[0].wr>s.at(-1).wr)
});
test('la exportación avisa si no todas las partidas llevan análisis',async()=>{await con(historial(ctx,210,{semilla:6}));const h=Q.h;Q.inicia({...h,analiza:()=>({claves:[],claveT:[],cuatro:null})});const o=JSON.parse((await Q.exportCoachData({},{nivel:'equilibrado',opciones:{calculos:false}})).archivos[0].txt);Q.inicia(h);assert(o.limitations.some(x=>/200 partidas más recientes/.test(x)))});

// ---------- El análisis en otros idiomas: misma información, sin frases sueltas en español
test('en otro idioma el análisis usa frases enteras y no se rompe nada',async()=>{
 const fs=await import('node:fs');for(const l of ['en','ja']){const d=JSON.parse(fs.readFileSync(new URL('../juego/'+l+'.json',import.meta.url),'utf8')),falta=new Set,pon=(h,v)=>{let i=0;return h.replace(/\{(\d*)\}/g,(_,n)=>v[n===''?i++:+n]??'')},T_=(s,...v)=>{const k=s.join('{}');if(d[k]==null){falta.add(k);return k}return pon(d[k],v)};ctx.T_x=T_;
  const an=ctx.corre(`(R=>analizaPartida(R,{D,P,golpe,velo,stat,forma,elegido4,nom,mov,obj,tipo:s=>P[s].t,T_:T_x,une:l=>l.join(' + '),del:(m,q)=>m+' / '+q}))`);
  for(const p of historial(ctx,60,{semilla:12})){const s=G.sana(p),a=an(s),b=ctx.analiza(s);assert.equal(a.claves.map(c=>c.titulo).join(),b.claves.map(c=>c.titulo).join());assert.equal(a.mal.length,b.mal.length);assert.equal(a.paso.length,b.paso.length);assert(!/undefined|\{\d*\}/.test(JSON.stringify([a.claves,a.mal,a.bien,a.resumen,a.veredicto,a.fiable])))}assert.deepEqual([...falta],[],l)}
});
