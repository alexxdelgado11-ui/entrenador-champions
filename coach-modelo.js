// Modelo de datos de las partidas: de dónde sale cada dato, correcciones, calidad del registro, resumen, duplicados y versiones de equipo.
// No toca la pantalla ni el almacenamiento: recibe datos y devuelve datos. Documentado en docs/COACH.md.
// Una ficha es {id, p: registro del lector o null, ap: combate apuntado a mano o null, corr: correcciones, ...}. «p» y «ap» no se cambian nunca:
// las correcciones van aparte y se aplican al leer. En «p», cada Pokémon es 0-5 (míos) o 10-15 (rival).
const CoachModelo=(()=>{
 // Si cambia lo que calcula resume(), sube este número: los resúmenes guardados se rehacen solos
 const RV=1;
 // ---------- Procedencia de cada dato
 const PROC={obs:['Observado','Se leyó en pantalla durante el combate.'],con:['Confirmado','Lo has corregido o confirmado tú.'],man:['Manual','Lo escribiste tú, en tu equipo o al apuntar el combate.'],cal:['Calculado','Sale de la calculadora o de las reglas del juego.'],inf:['Inferido','Se deduce de lo que pasó. No se vio directamente.'],est:['Estimado','Es lo más usado en ese Pokémon. No se ha visto.'],des:['Desconocido','No se llegó a ver.']};
 // ---------- Ajustes de la calidad. Se pueden cambiar en Ajustes del Coach (se guardan en «ajustes/calidad»)
 const CALIDAD={pesos:{resultado:20,pokemon:20,movimientos:25,vida:15,turnos:20},cortes:[[90,'alta'],[75,'buena'],[50,'parcial'],[0,'insuficiente']],contradiccion:5,maxContradiccion:20,
  // Mínimo de cada apartado para entrar en cada análisis
  minimos:{movimientos:50,vida:50,turnos:50}};
 const CATS=['resultado','pokemon','movimientos','vida','turnos'],CAT_T={resultado:'Resultado',pokemon:'Pokémon',movimientos:'Movimientos',vida:'Vida y daño',turnos:'Turnos'};
 const CAL_T={alta:'Registro de calidad alta',buena:'Registro de calidad buena',parcial:'Registro parcial',insuficiente:'Registro insuficiente','':'Calidad desconocida'};
 // Los ajustes que valen ahora: los de siempre o los que haya cambiado el jugador (Almacen los pone al abrir y al guardarlos)
 let CFG=CALIDAD;const usaCal=c=>{CFG=c||CALIDAD},corte=n=>CFG.cortes.find(c=>c[1]===n)[0];
 const nivelCal=(g,cfg=CFG)=>g==null||g<0?'':cfg.cortes.find(c=>g>=c[0])[1];

 const es=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),unicos=l=>[...new Set(l)],ln=w=>w>9?1:0,reg=(p,w)=>(w>9?p.riv[w-10]:p.yo[w])||null;
 // Huella corta y estable de un texto (cyrb53). No es criptográfica: solo sirve para comparar
 function hash(t){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(36)}

 // ---------- Correcciones. Cada una guarda qué había y qué hay ahora; la última sobre el mismo dato es la que vale
 // La llave de un suceso no depende de su puesto en la lista: turno, clase, Pokémon y cuántos iguales van
 function llaves(ev){const n={};return ev.map(e=>{const k=e.t+'.'+e.q+'.'+(e.w??'');n[k]=(n[k]||0)+1;return k+'.'+n[k]})}
 const objetivo=c=>[c.c,c.w??'',c.ev??''].join();
 function vigentes(corr){const m=new Map;for(const c of corr||[])m.set(objetivo(c),c);return [...m.values()]}
 function aplica(f,J){
  if(!f.p)return null;const C=vigentes(f.corr);if(!C.length)return f.p;
  const p=JSON.parse(JSON.stringify(f.p)),K=llaves(p.ev),quita=new Set;
  for(const c of C){
   if(c.c==='mon'&&es(J.P,c.v)){const L=c.w>9?p.riv:p.yo,i=c.w%10,r=L[i],m=J.P[c.v],usa=(r?.v||[]);
    L[i]=c.w>9&&!r?.m?{s:c.v,v:[]}:{s:c.v,i:r?.i||'',a:m.a.includes(r?.a)?r.a:m.a[0],n:r?.n||'Hardy',m:usa.slice(0,4),p:[0,0,0,0,0,0],v:usa,...(c.w>9?{ic:r?.ic||0,ob:0}:{pt:0,rl:0})}}
  }
  for(const c of C){
   if(c.c==='mov'||c.c==='quita'){const j=K.indexOf(c.ev);if(j<0)continue;if(c.c==='quita'){quita.add(j);continue}
    const e=p.ev[j],r=reg(p,e.w),antes=e.k;if(!r)continue;e.k=c.v;
    if(r.v){if(antes&&!p.ev.some((x,i)=>i!==j&&x.q==='m'&&x.w===e.w&&x.k===antes))r.v=r.v.filter(k=>k!==antes);if(c.v&&!r.v.includes(c.v))r.v.push(c.v);if(r.m&&e.w>9)r.m=unicos([...r.v,...r.m.filter(k=>k!==antes)]).slice(0,4)}}
   const r=c.w!=null&&reg(p,c.w);
   if(c.c==='obj'&&r?.m){r.i=c.v;if(c.w>9)r.ic=1}
   if(c.c==='hab'&&r?.m)r.a=c.v;
   if(c.c==='res')p.res=c.v;
   if(c.c==='reg')p.reg=c.v;
  }
  if(quita.size)p.ev=p.ev.filter((_,j)=>!quita.has(j));
  return p
 }
 const corregido=(f,c,w)=>vigentes(f.corr).find(x=>x.c===c&&(w==null||x.w===w));

 // ---------- De dónde sale cada dato de un Pokémon
 function procedencia(f,p,w,J){
  const r=reg(p,w),o={s:'des',i:'des',a:'des',n:'des',p:'des',m:{}};if(!r)return o;
  const co=c=>corregido(f,c,w),vio=q=>p.ev.some(e=>e.q===q&&e.w===w);o.s=co('mon')?'con':'obs';
  if(!r.m)return o;const du=r.du,sin=x=>du!=null?du.includes(x):!(r.pt&&r.rl);
  if(w<10){
   o.i=co('obj')?'con':vio('o')?'obs':sin('i')?'est':'man';o.a=co('hab')?'con':vio('a')?'obs':(J.P[r.s]?.a.length===1)?'cal':sin('a')?'est':'man';o.n=o.p=r.pt?'man':'est';
   for(const k of r.m)o.m[k]=r.v.includes(k)?'obs':r.rl?'man':'est'
  }else{
   o.i=co('obj')?'con':r.ic||vio('o')?'obs':r.ob?'inf':'est';o.a=co('hab')?'con':r.ac||vio('a')?'obs':J.P[r.s]?.a.length===1?'cal':'est';o.n=o.p=r.ob?'inf':'est';
   for(const k of r.m)o.m[k]=r.v.includes(k)?'obs':'est'
  }
  for(const c of vigentes(f.corr))if(c.c==='mov'&&c.v&&p.ev[llaves(p.ev).indexOf(c.ev)]?.w===w)o.m[c.v]='con';
  return o
 }

 // ---------- Acciones leídas: por cada Pokémon en el campo y turno, ¿se vio qué hizo?
 const fotos=p=>{const T=new Map;for(const x of p.tu)if(!T.has(x.t))T.set(x.t,x);return T};
 const ultimo=p=>Math.max(1,...p.tu.map(x=>x.t),...p.ev.map(e=>e.t));
 const ps=(T,w)=>T.ps[ln(w)][w%10]??100;
 function cobertura(p){
  const T=fotos(p),ult=Math.max(1,...p.ev.map(e=>e.t)),faltan=[];let de=0,si=0,sinFoto=0;
  for(let t=1;t<=ult;t++){const x=T.get(t);if(!x){sinFoto++;continue}const E=p.ev.filter(e=>e.t===t),sig=[...T.values()].find(y=>y.t>t);
   for(const w of [...x.a[0],...x.a[1].map(i=>i+10)]){
    if(E.some(e=>e.w===w&&(e.q==='m'||e.q==='r'))){de++;si++;continue}
    if(E.some(e=>e.q==='k'&&e.w===w)||sig&&!sig.a[ln(w)].includes(w%10)&&ps(sig,w)>0||t===ult)continue;   // cayó, se fue o acabó el combate
    de++;faltan.push({t,w})}}
  return {de,si,sinFoto,ult,faltan}
 }

 // ---------- Calidad del registro, de 0 a 100. Solo con señales que se pueden comprobar en la propia ficha
 function calidad(f,p,cfg=CALIDAD){
  const d=[],c={resultado:null,pokemon:null,movimientos:null,vida:null,turnos:null},di=(ok,txt,n)=>d.push({ok,txt,...(n!=null?{n}:{})});
  const corr=vigentes(f.corr),res=resultado(f,p);
  c.resultado=res.v?100:0;
  if(!p){return {g:null,c,d:[{ok:res.v?1:0,txt:res.v?'Resultado apuntado a mano':'Sin resultado'},{ok:-1,txt:'No hay registro del lector'}]}}
  di(res.v?1:0,res.v?(res.o==='obs'?'Resultado reconocido':'Resultado confirmado por ti'):'No se leyó el resultado');
  const yo=p.yo.filter(Boolean).length,ri=p.riv.filter(Boolean).length;c.pokemon=Math.round((Math.min(6,yo)+Math.min(6,ri))/12*100);
  di(yo>5?1:0,yo>5?'Todos los Pokémon propios identificados':'{} de 6 Pokémon propios identificados',yo>5?undefined:yo);di(ri>5?1:0,ri>5?'Todos los Pokémon rivales identificados':'{} de 6 Pokémon rivales identificados',ri>5?undefined:ri);
  const m=p.ev.filter(e=>e.q==='m'),sin=m.filter(e=>!e.k),co=cobertura(p);
  // Movimientos: cuántas acciones se vieron y cuántas de ellas tienen nombre
  const acc=co.de?co.si/co.de:m.length?1:0,con=m.length?(m.length-sin.length)/m.length:0;c.movimientos=Math.round(100*acc*con);
  if(co.de)di(co.si===co.de?1:0,co.si===co.de?'Todas las acciones leídas':'{} acciones sin leer',co.si===co.de?undefined:co.de-co.si);
  for(const [l,t] of [[0,'propios'],[1,'rivales']]){const n=sin.filter(e=>ln(e.w)===l).length;if(n)di(0,n===1?`1 movimiento ${t==='propios'?'propio':'rival'} desconocido`:`{} movimientos ${t} desconocidos`,n===1?undefined:n)}
  // Vida: bajadas sin ataque que las explique y golpes repartidos entre varios ataques posibles
  const g=m.flatMap(e=>e.d||[]),solas=p.ev.filter(e=>e.q==='h'&&e.de-e.a>=8).length,dudas=g.filter(x=>x[3]).length,tot=g.length+solas;c.vida=tot?Math.round(100*(g.length-dudas*.5)/tot):p.tu.length?60:0;
  if(solas)di(0,solas===1?'1 variación de vida sin atribución':'{} variaciones de vida sin atribución',solas===1?undefined:solas);if(dudas)di(0,dudas===1?'1 golpe con autor dudoso':'{} golpes con autor dudoso',dudas===1?undefined:dudas);if(tot&&!solas&&!dudas)di(1,'Todo el daño atribuido');
  // Turnos: los que no tienen foto o están vacíos
  let vacios=0;for(let t=1;t<co.ult;t++)if(!p.ev.some(e=>e.t===t))vacios++;const malos=Math.min(co.ult,co.sinFoto+vacios);c.turnos=p.tu.length?Math.round(100*(1-malos/co.ult)):0;
  di(malos?0:1,malos?malos===1?'1 turno incompleto':'{} turnos incompletos':'Turnos seguidos, sin saltos',malos>1?malos:undefined);
  if(p.cg)di(0,p.cg===1?'La lectura se interrumpió 1 vez':'La lectura se interrumpió {} veces',p.cg===1?undefined:p.cg);
  const x=contradicciones(p)+(f.mal||0);if(x)di(0,x===1?'1 contradicción en los datos':'{} contradicciones en los datos',x===1?undefined:x);
  if(corr.length)di(1,corr.length===1?'1 dato corregido por ti':'{} datos corregidos por ti',corr.length===1?undefined:corr.length);
  const P=cfg.pesos,suma=CATS.reduce((a,k)=>a+P[k],0),bruto=CATS.reduce((a,k)=>a+c[k]*P[k],0)/suma;
  return {g:Math.max(0,Math.min(100,Math.round(bruto-Math.min(cfg.maxContradiccion,x*cfg.contradiccion)))),c,d}
 }
 // Cosas que no pueden pasar: actuar después de caer, caer dos veces, ganar vida con un golpe, dos acciones iguales en un turno o más de cuatro en el campo
 function contradicciones(p){
  let n=0;const ko=new Map,hizo=new Set;
  p.ev.forEach(e=>{if(e.q==='k'){if(ko.has(e.w))n++;ko.set(e.w,e.t)}
   if(e.q==='m'){if(ko.has(e.w)&&e.t>ko.get(e.w))n++;const c=e.t+'.'+e.w+'.'+e.k;if(e.k&&hizo.has(c)&&e.k!=='copycat')n++;hizo.add(c);n+=(e.d||[]).filter(d=>d[2]>d[1]).length}});
  for(const l of [0,1])if(salen(p,l).length>4)n+=salen(p,l).length-4;
  return n
 }
 // Se mira en lo que llega, antes de limpiarlo: porcentajes imposibles y sucesos que no valen
 function anomalias(crudo,limpio){
  const mal=v=>!(Number.isFinite(+v)&&+v>=0&&+v<=100);let n=0;for(const e of Array.isArray(crudo?.ev)?crudo.ev:[]){if(Array.isArray(e?.d))n+=e.d.filter(d=>Array.isArray(d)&&(mal(d[1])||mal(d[2]))).length;if(e?.q==='h'&&(mal(e.de)||mal(e.a)))n++}
  for(const x of Array.isArray(crudo?.tu)?crudo.tu:[])for(const l of Array.isArray(x?.ps)?x.ps:[])if(Array.isArray(l))n+=l.filter(mal).length;
  return n+Math.max(0,(crudo?.ev?.length||0)-(limpio?.ev?.length||0))
 }

 // ---------- Lo que pasó, sin interpretar
 const salen=(p,l)=>unicos([...p.tu.flatMap(x=>x.a[l].map(i=>i+l*10)),...p.ev.filter(e=>(e.q==='e'||e.q==='m')&&ln(e.w)===l).map(e=>e.w)]).filter(w=>reg(p,w));
 function salida(p,l){const T=p.tu.find(x=>x.t<=1),a=unicos((T?.a[l]||[]).map(i=>i+l*10));for(const e of p.ev)if(e.q==='e'&&e.t<2&&ln(e.w)===l&&a.length<2&&!a.includes(e.w))a.push(e.w);return a.filter(w=>reg(p,w))}
 function resultado(f,p){const c=corregido(f,'res');if(c)return {v:c.v,o:'con'};if(p?.res)return {v:p.res,o:'obs'};if(/^[GPE]$/.test(f.ap?.res||''))return {v:f.ap.res,o:'man'};return {v:'',o:'des'}}
 function regulacion(f,p){const c=corregido(f,'reg');if(c)return {v:c.v,o:'con'};if(p?.reg)return {v:p.reg,o:'obs'};if(f.ap?.reg)return {v:f.ap.reg,o:'man'};return {v:'',o:'des'}}
 function modalidad(f,p){const c=corregido(f,'modo');if(c)return {v:c.v,o:'con'};
  if(p){const n=Math.max(0,...p.tu.flatMap(x=>[x.a[0].length,x.a[1].length]));if(n>1)return {v:'D',o:'obs'};if(n===1&&p.tu.length>2&&Math.max(salen(p,0).length,salen(p,1).length)>1)return {v:'I',o:'inf'};return {v:'',o:'des'}}
  return f.ap?.modo?{v:f.ap.modo,o:'man'}:{v:'D',o:'inf'}}   // el formulario de apuntar combates siempre ha sido de dobles
 function tipoPartida(f){const c=corregido(f,'tipo');return c?{v:c.v,o:'con'}:f.ap?.tipo?{v:f.ap.tipo,o:'man'}:{v:'',o:'des'}}

 // Temporada: el lector no la ve. La pone el jugador o se deduce por la fecha, solo dentro del tramo en que consta cuál estaba en marcha. tabla: [{n,de,a}]
 function temporadaDe(ts,tabla){const x=(tabla||[]).find(x=>ts>=x.de&&ts<=x.a);return x?String(x.n):''}

 // ---------- Estrategias. Para añadir una: nombre, movimientos o habilidades que la activan
 const L_=t=>t.split(' ');
 const ESTRATEGIAS=[
  {id:'trickroom',n:'Espacio Raro',m:['trickroom']},{id:'tailwind',n:'Viento Afín',m:['tailwind']},
  {id:'rain',n:'Lluvia',c:'Rain',m:['raindance'],h:['drizzle','primordialsea']},{id:'sun',n:'Sol',c:'Sun',m:['sunnyday'],h:['drought','orichalcumpulse','desolateland']},{id:'sand',n:'Arena',c:'Sand',m:['sandstorm'],h:['sandstream','sandspit']},{id:'snow',n:'Nieve',c:'Snow',m:['snowscape','hail','chillyreception'],h:['snowwarning']},
  {id:'grassy',n:'Campo de Hierba',c:'Grassy',m:['grassyterrain'],h:['grassysurge','seedsower']},{id:'electric',n:'Campo Eléctrico',c:'Electric',m:['electricterrain'],h:['electricsurge','hadronengine']},{id:'psychic',n:'Campo Psíquico',c:'Psychic',m:['psychicterrain'],h:['psychicsurge']},{id:'misty',n:'Campo de Niebla',c:'Misty',m:['mistyterrain'],h:['mistysurge']},
  {id:'velocidad',n:'Bajar velocidad',m:L_('icywind electroweb thunderwave stringshot scaryface cottonspore bulldoze rocktomb lowsweep mudshot glare nuzzle')},
  {id:'redireccion',n:'Redirección',m:['followme','ragepowder','spotlight']},{id:'intimidacion',n:'Intimidación',h:['intimidate']},{id:'prioridad',n:'Prioridad',pr:1},
  {id:'pantallas',n:'Pantallas',m:['reflect','lightscreen','auroraveil']},
  {id:'defensiva',n:'Aguante y curación',m:L_('recover roost slackoff softboiled synthesis moonlight morningsun shoreup rest wish leechseed substitute strengthsap lifedew irondefense amnesia cosmicpower wideguard quickguard pollenpuff healpulse')},
  {id:'ofensiva',n:'Subir estadísticas',m:L_('swordsdance nastyplot dragondance calmmind quiverdance shellsmash bellydrum tidyup bulkup coil shiftgear filletaway clangoroussoul noretreat victorydance growth workup curse')},
  {id:'perish',n:'Canto Mortal',m:['perishsong']}];
 const EST=Object.fromEntries(ESTRATEGIAS.map(e=>[e.id,e]));
 const memoCap=new WeakMap;
 // Todo lo que puede llevar una especie: movimientos que aprende y habilidades suyas o de sus megas
 function puede(s,J){let m=memoCap.get(J.P);if(!m)memoCap.set(J.P,m=new Map);if(!m.has(s)){const x=J.P[s];m.set(s,{m:new Set((x?.m||[]).map(i=>J.D.mk[i])),h:new Set([...(x?.a||[]),...J.D.mons.filter(g=>g.of===s).flatMap(g=>g.a||[])])})}return m.get(s)}
 // Por lado: u usada, c puede que sí pero no se confirmó, p posible por los Pokémon que lleva
 function estrategias(p,J){
  const out=[{},{}],D=J.D,ms=p.ev.filter(e=>e.q==='m'&&e.k&&!e.f),clima=new Set([...p.ev.filter(e=>e.q==='c'&&!e.f).map(e=>e.v),...p.tu.flatMap(x=>[x.w,x.c]).filter(Boolean)]);
  const sale=[salen(p,0),salen(p,1)];
  const hab=(w,H)=>{const r=reg(p,w);if(w<10){const g=J.D.mons.find(m=>m.of===r.s&&m.st&&m.st===r.i);return H.includes(r.a)||!!g&&H.includes(g.a[0])}return [...puede(r.s,J).h].some(h=>H.includes(h))};
  for(const e of ESTRATEGIAS){
   const usa=l=>e.pr?ms.some(x=>ln(x.w)===l&&D.moves[x.k]?.r>0&&D.moves[x.k].c!=='-'):!!e.m&&ms.some(x=>ln(x.w)===l&&e.m.includes(x.k)),vio=l=>!!e.h&&p.ev.some(x=>x.q==='a'&&ln(x.w)===l&&e.h.includes(x.a)),quiza=l=>!!e.h&&sale[l].some(w=>hab(w,e.h));
   for(const l of [0,1]){
    let v='';if(e.c){if(usa(l)||vio(l))v='u';else if(clima.has(e.c)&&quiza(l))v=usa(1-l)||vio(1-l)||quiza(1-l)?'c':'u'}else if(usa(l)||vio(l))v='u';else if(quiza(l))v='c';
    if(!v){const L=(l?p.riv:p.yo).filter(Boolean);
     if(L.some(r=>{const x=puede(r.s,J),ms=!l&&r.m&&r.rl?new Set(r.m):x.m,hs=!l&&r.m?new Set([r.a]):x.h;return e.pr?[...ms].some(k=>D.moves[k]?.r>0&&D.moves[k].c!=='-'):(e.m||[]).some(k=>ms.has(k))||(e.h||[]).some(h=>hs.has(h))}))v='p'}
    if(v)out[l][e.id]=v}
  }
  return out
 }

 // ---------- Resumen de una partida: lo que necesitan listas y estadísticas, sin tener que abrir el registro entero
 const PROT=/^(protect|detect|spikyshield|kingsshield|banefulbunker|silktrap|burningbulwark|obstruct)$/,redondo=v=>Math.round(v*10)/10;
 function resume(f,J,cfg){
  const p=aplica(f,J),res=resultado(f,p),rg=regulacion(f,p),mo=modalidad(f,p),ti=tipoPartida(f),te=corregido(f,'temp')?.v,q=calidad(f,p,cfg),ap=f.ap;
  const b={id:f.id,rv:RV,ts:f.ts,res:res.v,resO:res.o,reg:rg.v,regO:rg.o,modo:mo.v,modoO:mo.o,tipo:ti.v,...(te?{temp:te,tempO:'con'}:{}),ori:f.ori||'manual',eqn:(p?.eq||ap?.tn||'').slice(0,40),equipo:f.equipo||'',ver:f.ver||'',verO:f.verO||'des',cal:q.g??-1,cc:CATS.map(k=>q.c[k]??-1),
   hu:p?huella(p):huellaAp(ap),rk:clave(p?p.riv.map(r=>r?.s):ap.riv),alias:[f.id,...(f.alias||[])],turnos:!!p,man:!!ap,nev:p?.ev.length||0,...(ap?.pa?{pa:ap.pa}:{}),corr:vigentes(f.corr).length,nota:!!(f.nota||ap?.txt)};
  if(!p){const mio=ap.mine||[];
   return {...b,dur:0,tur:0,yo:(ap.eq?.length?ap.eq:mio).slice(),riv:(ap.riv||[]).slice(),sy:mio.slice(),sr:[],le:mio.length>1?mio.slice(0,2).sort():[],lr:[],m:(ap.eq?.length?ap.eq:mio).map(s=>({s,e:mio.includes(s)?1:mio.length>3?-1:0,...(mio.indexOf(s)>-1&&mio.indexOf(s)<2?{l:1}:{})})),r:(ap.riv||[]).map(s=>({s,e:0})),es:[{},{}]}}
  const ms=p.ev.filter(e=>e.q==='m'),cae=new Map;p.ev.forEach(e=>{if(e.q==='k'&&!cae.has(e.w))cae.set(e.w,e.t)});
  const quien=w=>{const t=cae.get(w);if(t==null)return null;const m=ms.filter(e=>e.t===t&&e.d?.some(d=>d[0]===w&&d[2]===0)).at(-1);return m?m.w:p.ev.find(e=>e.q==='k'&&e.w===w).p??null};
  const mata=new Map;for(const w of cae.keys()){const q=quien(w);if(q!=null&&ln(q)!==ln(w))mata.set(q,(mata.get(q)||0)+1)}
  const S=[salen(p,0),salen(p,1)],LE=[salida(p,0),salida(p,1)];
  const mon=w=>{const r=reg(p,w),l=ln(w),u=ms.filter(e=>e.w===w),o={s:r.s,e:S[l].includes(w)?2:S[l].length>3?-1:0};if(LE[l].includes(w))o.l=1;if(mata.get(w))o.k=mata.get(w);if(cae.has(w))o.c=cae.get(w)||1;
   let g=0,gd=0,x=0,xd=0;const mv={};
   for(const e of u){const k=e.k||'';const q=mv[k]??=[0,0,0,0];q[0]++;if(e.f||!e.d?.length&&e.x?.some(z=>z[1]==='e'))q[3]++;for(const d of e.d||[])if(ln(d[0])!==l){const v=d[1]-d[2];if(d[3])gd+=v;else{g+=v;q[1]+=v;q[2]++}}}
   for(const e of ms)for(const d of e.d||[])if(d[0]===w&&ln(e.w)!==l){if(d[3])xd+=d[1]-d[2];else x+=d[1]-d[2]}
   if(g)o.g=redondo(g);if(gd)o.gd=redondo(gd);if(x)o.x=redondo(x);if(xd)o.xd=redondo(xd);if(u.length)o.mv=mv;const en=p.ev.filter(e=>e.q==='e'&&e.w===w&&e.t>1).length;if(en)o.en=en;if(l===0&&r.rl)o.set=r.m.slice();return o};
  const yo=[0,1,2,3,4,5].filter(i=>p.yo[i]).map(mon),riv=[0,1,2,3,4,5].filter(i=>p.riv[i]).map(i=>mon(i+10));
  // Ventaja numérica al final de cada turno: la mayor y la menor que tuve
  let mx=0,mn=0,v=0;const ult=ultimo(p);for(let t=0;t<=ult;t++){for(const [w,k] of cae)if(k===t)v+=w>9?1:-1;mx=Math.max(mx,v);mn=Math.min(mn,v)}
  // Quién se movió antes, solo entre ataques de la misma prioridad
  let si=0,de=0;for(let t=1;t<=ult;t++){const m=ms.filter(e=>e.t===t&&e.k&&J.D.moves[e.k]);m.forEach((a,i)=>{if(a.w<10)m.forEach((c,j)=>{if(c.w>9&&J.D.moves[c.k].r===J.D.moves[a.k].r&&!PROT.test(c.k)&&!PROT.test(a.k)){de++;if(i<j)si++}})})}
  const dt=(t0,t1,l)=>redondo(ms.filter(e=>e.t>=t0&&e.t<=t1&&ln(e.w)===l).flatMap(e=>(e.d||[]).filter(d=>ln(d[0])!==l)).reduce((a,d)=>a+d[1]-d[2],0));
  return {...b,dur:p.dur||0,ret:p.ret?1:0,tur:Math.max(1,...p.ev.map(e=>e.t)),yo:yo.map(x=>x.s),riv:riv.map(x=>x.s),sy:S[0].map(w=>reg(p,w).s),sr:S[1].map(w=>reg(p,w).s),le:LE[0].map(w=>reg(p,w).s).sort(),lr:LE[1].map(w=>reg(p,w).s).sort(),
   m:yo,r:riv,es:estrategias(p,J),mx,mn,vf:v,ini:[si,de],t1:[[...cae].filter(([w,t])=>w<10&&t<=1).length,[...cae].filter(([w,t])=>w>9&&t<=1).length],d2:[dt(0,2,0),dt(0,2,1)]}
 }

 // ---------- Duplicados
 const clave=l=>(l||[]).filter(Boolean).slice().sort().join();
 // La huella no usa ni la hora ni el puesto de cada Pokémon: solo quién hizo qué, con qué vida
 function huella(p){const n=w=>w==null?'':ln(w)+(reg(p,w)?.s||'');return hash(JSON.stringify([clave(p.yo.map(r=>r?.s)),clave(p.riv.map(r=>r?.s)),p.ev.map(e=>[e.t,e.q,n(e.w),e.q==='b'?[e.s,e.x]:e.q==='h'?[e.de,e.a]:e.k||e.v||e.st||e.i||e.a||'',(e.d||[]).map(d=>[n(d[0]),d[1],d[2]])])]))}
 const huellaAp=a=>'a'+hash(JSON.stringify([clave(a.mine),clave(a.riv),a.res,a.txt||'',a.tn||'']));
 // Se compara con los resúmenes, sin abrir los registros: así meter miles de partidas no se hace eterno
 const usos=r=>{const m=new Map;for(const [l,L] of [['0',r.m],['1',r.r]])for(const x of L)for(const k in x.mv||{})if(k)m.set(l+x.s+k,x.mv[k][0]);return m};
 function parecido(a,b){const A=usos(a),B=usos(b),t=m=>[...m.values()].reduce((x,y)=>x+y,0),n=Math.max(t(A),t(B));let k=0;for(const [c,v] of A)k+=Math.min(v,B.get(c)||0);return n?k/n:0}
 const dentro=(a,b)=>a.every(x=>b.includes(x)),alguno=(a,b)=>a.length>b.length?dentro(b,a):dentro(a,b);
 // igual · complemento (la misma partida, con otros datos) · posible (lo decide el jugador) · distinta
 function relacion(a,b){
  if(a.alias.some(i=>b.alias.includes(i))||a.pa&&b.alias.includes(a.pa)||b.pa&&a.alias.includes(b.pa))return a.turnos===b.turnos&&a.hu===b.hu?'igual':'complemento';
  const dif=Math.abs(a.ts-b.ts),choca=a.res&&b.res&&a.res!==b.res;
  if(a.turnos&&b.turnos){
   if(a.hu===b.hu&&(dif<90000||a.nev>=12))return 'igual';   // dos retiradas en el turno 1 pueden ser idénticas sin ser la misma
   if(!alguno(a.yo,b.yo)||!alguno(a.riv,b.riv)||Math.min(a.riv.length,b.riv.length)<2)return 'distinta';
   if(dif<90000&&!choca)return 'complemento';   // dos combates no pueden empezar con menos de minuto y medio de diferencia
   if(dif<1728e5&&!choca&&Math.min(a.nev,b.nev)>5&&parecido(a,b)>=.75)return 'posible';
   return dif<Math.max(a.dur,b.dur)*1000?'posible':'distinta'
  }
  if(!a.turnos&&!b.turnos)return a.hu===b.hu&&dif<120000?'igual':'distinta';
  const [t,m]=a.turnos?[a,b]:[b,a],pasa=(m.ts-t.ts)/1000;
  if(choca||!dentro(m.sy,t.yo)||!dentro(m.riv,t.riv))return 'distinta';
  if(m.riv.length>=3&&pasa>-600&&pasa<43200)return 'posible';
  return m.sy.length>=3&&pasa>=0&&pasa<(t.dur||600)+1800?'posible':'distinta'
 }
 // Junta dos fichas de la misma partida: manda el registro con más sucesos y no se pierde ninguna corrección
 function fusiona(a,b){
  const [x,y]=b.p&&(!a.p||b.p.ev.length>a.p.ev.length)?[b,a]:[a,b],p=x.p?{...x.p,...(!x.p.res&&y.p?.res?{res:y.p.res}:{}),...(!x.p.eq&&y.p?.eq?{eq:y.p.eq}:{})}:null;
  const corr=[...(a.corr||[])];for(const c of b.corr||[])if(!corr.some(z=>z.ts===c.ts&&objetivo(z)===objetivo(c)))corr.push(c);corr.sort((p,q)=>p.ts-q.ts);
  const con=a.verO&&a.verO!=='des'?a:b;
  return {...a,ts:p?(a.p?a.ts:b.ts):a.ts,p,ap:a.ap&&b.ap?(b.ap.ts||0)>(a.ap.ts||0)?b.ap:a.ap:a.ap||b.ap||null,ori:p?(a.p?a.ori:b.ori):a.ori,mal:p?x.mal||0:0,corr,alias:unicos([...(a.alias||[]),b.id,...(b.alias||[])]).filter(i=>i!==a.id),equipo:a.equipo||b.equipo||'',ver:con.ver||'',verO:con.verO||'des',nota:a.nota||b.nota||'',mod:Date.now()}
 }

 // ---------- Versiones de equipo
 const naturalP=p=>(p||[0,0,0,0,0,0]).map(v=>+v||0);
 // Solo cuenta lo que cambia un combate: ni nombre, ni notas, ni mote, ni brillante, ni el orden de los Pokémon o de sus movimientos
 const normaliza=mons=>(mons||[]).filter(x=>x?.s).map(x=>[x.s,x.i||'',x.a||'',x.n||'Hardy',(x.m||[]).filter(Boolean).slice().sort(),naturalP(x.p),x.formaPublicada||'']).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 const huellaEq=mons=>hash(JSON.stringify(normaliza(mons)));
 const copiaMons=mons=>JSON.parse(JSON.stringify(mons));
 // El registro del lector lleva el equipo con el que se jugó. Solo vale como configuración si no hay nada supuesto en ninguno
 function configura(p,n=6){const l=p.yo.filter(Boolean),ok=l.length>=Math.min(6,n)&&l.every(r=>r.m&&r.pt&&r.rl&&!r.du&&!r.dp);return {ok,mons:l.map(({s,i,a,n,m,p})=>({s,i:i||'',a,n,m:[...(m||[]),'','','',''].slice(0,4),p:naturalP(p)}))}}
 // ¿Contradice lo leído a esta versión? Sirve para enlazar por fecha sin inventar
 function encaja(p,mons){for(const r of p.yo.filter(Boolean)){const x=mons.find(x=>x.s===r.s);if(!x)return false;if(r.v?.some(k=>!x.m.includes(k)))return false;if(r.rl&&r.m.some(k=>!x.m.includes(k)))return false}return true}
 // Qué cambia de una versión a otra
 function diferencias(A,B){
  const out=[],a=new Map(A.map(x=>[x.s,x])),b=new Map(B.map(x=>[x.s,x]));
  for(const s of a.keys())if(!b.has(s))out.push({c:'sale',s});for(const s of b.keys())if(!a.has(s))out.push({c:'entra',s});
  for(const [s,x] of a){const y=b.get(s);if(!y)continue;const m=x.m.filter(Boolean),n=y.m.filter(Boolean),fuera=m.filter(k=>!n.includes(k)),den=n.filter(k=>!m.includes(k));
   if(fuera.length||den.length)out.push({c:'m',s,de:fuera,a:den});if((x.i||'')!==(y.i||''))out.push({c:'i',s,de:x.i||'',a:y.i||''});if(x.a!==y.a)out.push({c:'a',s,de:x.a,a:y.a});if((x.n||'Hardy')!==(y.n||'Hardy'))out.push({c:'n',s,de:x.n,a:y.n});
   if(naturalP(x.p).join()!==naturalP(y.p).join())out.push({c:'p',s,de:naturalP(x.p),a:naturalP(y.p)})}
  return out
 }
 return {RV,PROC,CALIDAD,CATS,CAT_T,CAL_T,usaCal,corte,temporadaDe,ESTRATEGIAS,EST,nivelCal,hash,llaves,vigentes,aplica,corregido,procedencia,cobertura,calidad,contradicciones,anomalias,salen,salida,resultado,regulacion,modalidad,tipoPartida,estrategias,puede,resume,huella,huellaAp,clave,relacion,fusiona,normaliza,huellaEq,copiaMons,configura,encaja,diferencias,fotos,ultimo,ps,PROT,reg,ln}
})();
