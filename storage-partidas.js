// Almacén de partidas en IndexedDB, sin límite fijo. Si el navegador no lo permite, usa el almacenamiento local de siempre y lo avisa.
// Aquí solo se guarda, se busca, se migra y se copia. Qué significa cada dato está en coach-modelo.js; el esquema, en docs/COACH.md.
function crearAlmacen(){
 let sufijo='',original;
 const NOMBRE='entrenador-champions',VERSION=1,POR_TS=['reg','equipo','ver','res','ori','modo'];
 // Tiendas e índices. Para cambiar el esquema: sube VERSION y añade un paso en sube(), sin tocar los anteriores
 const TIENDAS={
  partidas:{k:'id'},                                    // la ficha entera, con todos sus sucesos
  resumenes:{k:'id',i:{ts:'ts',cal:'cal',hu:'hu',alias:['alias',{multiEntry:true}],...Object.fromEntries(POR_TS.map(c=>[c,[[c,'ts']]]))}},   // lo que usan listas y estadísticas
  analisis:{k:'id'},                                    // resultado del análisis individual, para no repetirlo
  equipos:{k:'id'},versiones:{k:'id',i:{equipo:'equipo',hu:'hu'}},
  informes:{k:'id',i:{ts:'ts'}},objetivos:{k:'id',i:{ts:'ts'}},
  dudas:{k:'id'},borradas:{k:'id'},ajustes:{k:'k'},respaldo:{k:'k'}};
 const NOMBRES=Object.keys(TIENDAS);
 function sube(db,desde){
  if(desde<1)for(const [n,d] of Object.entries(TIENDAS)){const s=db.createObjectStore(n,{keyPath:d.k});for(const [i,v] of Object.entries(d.i||{}))Array.isArray(v)?s.createIndex(i,v[0],v[1]):s.createIndex(i,v)}
 }
 const fallo=(code,e)=>Object.assign(new Error(e?.message||code),{code,causa:e}),lleno=e=>e?.name==='QuotaExceededError'||e?.code===22;
 const pide=r=>new Promise((ok,mal)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>mal(r.error)});

 // ---------- IndexedDB
 function rango(r){if(!r)return null;if('es' in r)return IDBKeyRange.only(r.es);const de=r.de!==undefined,a=r.a!==undefined;return de&&a?IDBKeyRange.bound(r.de,r.a):de?IDBKeyRange.lowerBound(r.de):a?IDBKeyRange.upperBound(r.a):null}
 function conIDB(db){
  return {modo:'idb',cierra:()=>db.close(),tx:(tiendas,modo,fn)=>new Promise((ok,mal)=>{
   let t,v,roto;try{t=db.transaction(tiendas,modo==='rw'?'readwrite':'readonly')}catch(e){return mal(fallo('cerrada',e))}
   t.oncomplete=()=>ok(v);t.onabort=()=>mal(roto||(lleno(t.error)?fallo('lleno',t.error):fallo('tx',t.error)));
   const st=n=>t.objectStore(n),src=(n,o)=>o?.indice?st(n).index(o.indice):st(n);
   const m={get:(n,k)=>pide(st(n).get(k)),pon:(n,x)=>pide(st(n).put(x)),quita:(n,k)=>pide(st(n).delete(k)),vacia:n=>pide(st(n).clear()),todos:(n,o)=>pide(src(n,o).getAll(rango(o?.rango),o?.max)),claves:(n,o)=>pide(src(n,o).getAllKeys(rango(o?.rango),o?.max)),cuenta:(n,o)=>pide(src(n,o).count(rango(o?.rango)||undefined)),
    recorre:(n,o,f)=>new Promise((ok,mal)=>{const r=src(n,o).openCursor(rango(o?.rango),o?.atras?'prev':'next');r.onerror=()=>mal(r.error);r.onsuccess=()=>{const c=r.result;if(!c||f(c.value)===false)return ok();c.continue()}})};
   Promise.resolve().then(()=>fn(m)).then(x=>{v=x},e=>{roto=lleno(e)?fallo('lleno',e):e;try{t.abort()}catch{mal(roto)}})
  })}
 }
 // ---------- Reserva: todo en memoria y una copia en localStorage. Mismo trato, con el límite de unos 5 MB del navegador
 const orden=x=>Array.isArray(x)?3:typeof x==='string'?2:1,cmp=(a,b)=>{const p=orden(a),q=orden(b);if(p!==q)return p-q;if(p<3)return a<b?-1:a>b?1:0;for(let i=0;i<Math.max(a.length,b.length);i++){if(i>=a.length)return -1;if(i>=b.length)return 1;const c=cmp(a[i],b[i]);if(c)return c}return 0};
 function conMemoria(guardado,escribe){
  let S={};for(const n of NOMBRES)S[n]=new Map(Object.entries(guardado?.[n]||{}));let cola=Promise.resolve();
  const copia=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
  const lista=(n,o)=>{const d=TIENDAS[n],i=o?.indice&&d.i[o.indice],k=i?Array.isArray(i)?i[0]:i:d.k,multi=Array.isArray(i)&&i[1]?.multiEntry,l=[],r=o?.rango,ok=c=>!r||('es' in r?(typeof r.es==='string'?c===r.es:!cmp(c,r.es)):(r.de===undefined||cmp(c,r.de)>=0)&&(r.a===undefined||cmp(c,r.a)<=0));
   for(const x of S[n].values()){if(multi){for(const c of x[k]||[])if(ok(c))l.push([c,x]);continue}const c=Array.isArray(k)?k.map(q=>x[q]):x[k];if(c==null||Array.isArray(c)&&c.some(v=>v==null))continue;if(ok(c))l.push([c,x])}
   const z=l.sort((a,b)=>cmp(a[0],b[0])||cmp(a[1][d.k],b[1][d.k])).map(x=>x[1]);return o?.max?z.slice(0,o.max):z};
  const m={get:async(n,k)=>copia(S[n].get(String(k))),pon:async(n,x)=>void S[n].set(String(x[TIENDAS[n].k]),copia(x)),quita:async(n,k)=>void S[n].delete(String(k)),vacia:async n=>void S[n].clear(),todos:async(n,o)=>copia(lista(n,o)),claves:async(n,o)=>lista(n,o).map(x=>x[TIENDAS[n].k]),cuenta:async(n,o)=>lista(n,o).length,recorre:async(n,o,f)=>{const l=lista(n,o);if(o?.atras)l.reverse();for(const x of l)if(f(copia(x))===false)return}};
  return {modo:escribe?'local':'memoria',cierra(){},tx:(tiendas,modo,fn)=>{const r=cola.then(async()=>{const antes=modo==='rw'?Object.fromEntries(tiendas.map(n=>[n,new Map(S[n])])):null;
    try{const v=await fn(m);if(antes)escribe?.(Object.fromEntries(NOMBRES.map(n=>[n,Object.fromEntries(S[n])])));return v}catch(e){if(antes)Object.assign(S,antes);throw lleno(e)?fallo('lleno',e):e}});cola=r.catch(()=>{});return r}}
 }

 let J,ls,sanaP,B=null,abriendo=null,aviso='',canal=null,cambio=0,lector=null;const oyentes=new Set;
 const sin=()=>({modo:'',aviso});
 function anuncia(q){cambio++;oyentes.forEach(f=>{try{f(q)}catch(e){console.error(e)}});try{canal?.postMessage(q)}catch{}}
 function abreIDB(){
  return new Promise((ok,mal)=>{
   let r;try{if(typeof indexedDB==='undefined'||!indexedDB)throw 0;r=indexedDB.open(NOMBRE+sufijo,VERSION)}catch(e){return mal(fallo('no',e))}
   const t=setTimeout(()=>mal(fallo('bloqueada')),8000);
   r.onupgradeneeded=e=>sube(r.result,e.oldVersion);
   r.onblocked=()=>{aviso='Cierra las otras pestañas de Entrenador Champions para terminar de actualizar tus partidas.'};
   r.onerror=()=>{clearTimeout(t);mal(fallo(r.error?.name==='VersionError'?'antigua':'no',r.error))};
   r.onsuccess=()=>{clearTimeout(t);const db=r.result;
    // Otra pestaña trae una versión más nueva: se suelta la base para no bloquearla y se vuelve a abrir al hacer falta
    db.onversionchange=()=>{db.close();B=abriendo=null;aviso='Hay una versión nueva de la página abierta en otra pestaña. Recarga esta.';anuncia('version')};db.onclose=()=>{B=abriendo=null};ok(db)}
  })
 }
 let LOCAL='almacen';
 // Abrir incluye migrar: quien lee espera a que termine. Lo de dentro de la migración usa la base directamente (tx)
 function abre(){
  return abriendo??=(async()=>{
   try{B=conIDB(await abreIDB())}
   catch(e){
    if(e.code==='antigua'){aviso='Esta pestaña usa una versión anterior de la página. Recárgala para ver tus partidas.';abriendo=null;throw e}
    aviso='Este navegador no deja usar el almacén grande (IndexedDB), quizá por la ventana privada. Tus partidas se guardan en el almacenamiento local, que admite unos 5 MB. Haz copias de seguridad.';
    B=conMemoria(ls.crudo(LOCAL)?JSON.parse(ls.crudo(LOCAL)):null,o=>ls.pon(LOCAL,JSON.stringify(o)))
   }
   if(!canal&&typeof BroadcastChannel!=='undefined'){canal=new BroadcastChannel('ec-almacen'+sufijo);canal.unref?.();canal.onmessage=e=>{cambio++;oyentes.forEach(f=>f(e.data,true))}}
   try{await migra()}catch(e){console.error(e);aviso=e.code==='lleno'?SIN_SITIO:'No se han podido pasar todas las partidas antiguas al almacén nuevo. Siguen guardadas y se volverá a intentar.'}
   try{cfgCal=(await B.tx(['ajustes'],'r',t=>t.get('ajustes','calidad')))?.v||null;CoachModelo.usaCal(cal())}catch{}
   return B
  })()
 }
 const SIN_SITIO='No queda sitio en este navegador. Haz una copia de seguridad y borra partidas que no necesites.';
 const tx=async(t,m,f)=>{try{return await (B||await abre()).tx(t,m,f)}catch(e){if(e.code==='cerrada'){B=abriendo=null;return (await abre()).tx(t,m,f)}if(e.code==='lleno')aviso=SIN_SITIO;throw e}};
 const pausa=()=>new Promise(r=>setTimeout(r));
 const ajuste=(k,d=null)=>tx(['ajustes'],'r',t=>t.get('ajustes',k)).then(x=>x?x.v:d),ponAjuste=(k,v)=>tx(['ajustes'],'rw',t=>t.pon('ajustes',{k,v}));

 // ---------- Meter partidas: el único camino, venga de donde venga (lector, QR, archivo, copia, grabación, a mano o migración)
 // auto: la trae el programa solo; no resucita lo que borraste. Todo pasa en una transacción, así que dos pestañas a la vez no duplican
 const META=['partidas','resumenes','equipos','versiones','dudas','borradas'];
 let cfgCal;
 async function mete(lista,{auto=false,equipos=[]}={}){
  const R={nuevas:[],unidas:[],iguales:0,posibles:0,borradas:0};if(!lista.length)return R;cfgCal??=await ajuste('calidad',null);
  lista=lista.slice().sort((a,b)=>a.ts-b.ts);
  for(let i=0;i<lista.length;i+=20){
   const r=await tx(META,'rw',async t=>{
    const lote=lista.slice(i,i+20),cerca=new Map((await t.todos('resumenes',{indice:'ts',rango:{de:lote[0].ts-1728e5,a:lote.at(-1).ts+1728e5}})).map(x=>[x.id,x])),mio=async f=>{const s=CoachModelo.resume(f,J,cal());cerca.set(s.id,s);await t.pon('partidas',f);await t.pon('resumenes',s)};
    const r={nuevas:[],unidas:[],iguales:0,posibles:0,borradas:0},V=await t.todos('versiones'),EQ=await t.todos('equipos'),ata=async f=>{const {nuevas,...z}=enlaza(f,V,EQ,equipos);for(const v of nuevas||[]){await t.pon('versiones',v);V.push(v)}return z};
    for(const f0 of lote){
     let f={corr:[],alias:[],creada:Date.now(),...f0};
     if(await t.get('borradas',f.id)){if(auto){r.borradas++;continue}f.mod=Date.now();await t.quita('borradas',f.id)}
     const s=CoachModelo.resume(f,J,cal()),vis=new Map,mira=l=>l.forEach(x=>vis.set(x.id,x));
     // La misma, por identificador o por huella, en todo el almacén; y las parecidas, solo entre las cercanas en el tiempo
     for(const id of [f.id,...f.alias,...(f.ap?.pa?[f.ap.pa]:[])])mira(await t.todos('resumenes',{indice:'alias',rango:{es:id}}));
     mira(await t.todos('resumenes',{indice:'hu',rango:{es:s.hu},max:20}));
     for(const x of cerca.values()){const d=x.ts-f.ts;if(d>-72e5&&d<72e5||s.rk&&x.rk===s.rk&&Math.abs(d)<1728e5||x.turnos!==s.turnos&&Math.abs(d)<432e5)vis.set(x.id,x)}
     let hecho=false;const quiza=[];
     for(const id of vis.keys()){
      let q=CoachModelo.relacion(vis.get(id),s);if(q==='distinta')continue;if(q==='posible'){quiza.push(id);continue}
      const a=await t.get('partidas',id);if(!a)continue;
      if(q==='igual'&&(!a.p?.res&&f.p?.res||!a.p?.eq&&f.p?.eq||(f.corr||[]).length>(a.corr||[]).length||!a.ver&&f.ver||f.nota&&!a.nota))q='complemento';
      if(q==='igual'){r.iguales++;hecho=true;break}
      if(q==='complemento'){const z=await ata(CoachModelo.fusiona(a,f));await mio(z);r.unidas.push(z);hecho=true;break}
     }
     if(hecho)continue;
     f=await ata(f);
     await mio(f);r.nuevas.push(f);
     for(const id of quiza){const k=[id,f.id].sort().join('|');if(!await t.get('dudas',k)){await t.pon('dudas',{id:k,a:id,b:f.id,ts:Date.now(),es:'pend'});r.posibles++}}
    }
    return r});
   for(const k in R)Array.isArray(R[k])?R[k].push(...r[k]):R[k]+=r[k];
   if(lista.length>20)await pausa()
  }
  if(R.nuevas.length||R.unidas.length)anuncia('partidas');return R
 }
 const cal=()=>cfgCal?{...CoachModelo.CALIDAD,...cfgCal,pesos:{...CoachModelo.CALIDAD.pesos,...cfgCal.pesos},minimos:{...CoachModelo.CALIDAD.minimos,...cfgCal.minimos}}:CoachModelo.CALIDAD;
 // ¿Con qué versión del equipo se jugó? Exacta si el registro trae la configuración entera; por fecha si encaja con la que había; si no, incompleta. Nunca se usa el equipo de ahora por las buenas
 function enlaza(f,V,EQ,equipos){
  if(f.ver&&V.some(v=>v.id===f.ver))return f;const M=CoachModelo,p=M.aplica(f,J),guarda=f.equipo||'';
  if(!p)return {...f,ver:f.ver||'',verO:f.ver?f.verO||'man':'des'};
  const l=p.yo.filter(Boolean).map(r=>r.s),igual=t=>t.mons.length===l.length&&t.mons.every(x=>l.includes(x.s)),cfg=M.configura(p),hu=cfg.ok?M.huellaEq(cfg.mons):'';
  if(hu){const v=V.filter(v=>v.hu===hu).sort((a,b)=>Math.abs(a.ts-f.ts)-Math.abs(b.ts-f.ts))[0];if(v)return {...f,equipo:v.equipo,ver:v.id,verO:'obs'}}
  const conN=equipos.filter(t=>t.name===p.eq),c=(conN.length?conN:equipos).filter(igual),T=c.length===1?c[0]:null,eq=guarda||T?.id||EQ.find(e=>e.nombre===p.eq&&V.some(v=>v.equipo===e.id&&igual({mons:v.mons})))?.id||'';
  if(!eq)return {...f,ver:'',verO:'des'};
  // La configuración del registro es completa y no está entre las conocidas: es una versión de verdad de ese equipo, y se guarda como tal
  if(hu&&EQ.some(e=>e.id===eq)){const n=Math.max(0,...V.filter(v=>v.equipo===eq).map(v=>v.n))+1,v={id:eq+'.r'+hu,equipo:eq,n,hu,ts:f.ts,nombre:'',notas:'',reg:p.reg||'',ori:'registro',mons:cfg.mons};return {...f,equipo:eq,ver:v.id,verO:'obs',nuevas:[v]}}
  const E=EQ.find(e=>e.id===eq),h=(E?.hist||[]).filter(x=>x.ts<=f.ts).at(-1),v=h&&V.find(v=>v.id===h.ver);
  if(v&&M.encaja(p,v.mons))return {...f,equipo:eq,ver:v.id,verO:'inf'};
  return {...f,equipo:eq,ver:'',verO:'des'}
 }
 const rehaz=async(t,f)=>{await t.pon('partidas',f);await t.pon('resumenes',CoachModelo.resume(f,J,cal()));await t.quita('analisis',f.id)};
 async function cambia(id,fn){const f=await tx(['partidas','resumenes','analisis'],'rw',async t=>{const f=await t.get('partidas',id);if(!f)return null;const z=fn(f)||f;z.mod=Date.now();await rehaz(t,z);return z});anuncia('partidas');return f}
 async function borra(ids){ids=[].concat(ids);for(let i=0;i<ids.length;i+=100){const l=ids.slice(i,i+100);await tx(['partidas','resumenes','analisis','dudas','borradas'],'rw',async t=>{
   for(const id of l){const f=await t.get('partidas',id);for(const k of [id,...(f?.alias||[])])await t.pon('borradas',{id:k,ts:Date.now()});await t.quita('partidas',id);await t.quita('resumenes',id);await t.quita('analisis',id)}
   for(const d of await t.todos('dudas'))if(l.includes(d.a)||l.includes(d.b))await t.quita('dudas',d.id)});await pausa()}anuncia('partidas');return ids.length}

 // ---------- Buscar
 // f: desde, hasta, equipo, ver, reg, modo, tipo, yo, riv, res, cal (mínima), ori, n (las últimas n). '*' o vacío es «todas»; '?' es «desconocida»
 const vale=v=>v!=null&&v!==''&&v!=='*',valor=v=>v==='?'?'':v;
 function pasa(r,f){
  if(vale(f.desde)&&r.ts<f.desde||vale(f.hasta)&&r.ts>f.hasta)return false;
  for(const c of ['reg','equipo','ver','res','ori','modo','tipo'])if(vale(f[c])&&r[c]!==valor(f[c]))return false;
  if(vale(f.yo)&&!r.sy.includes(f.yo)||vale(f.riv)&&!r.riv.includes(f.riv)||vale(f.cal)&&+f.cal>0&&r.cal<+f.cal)return false;
  return !f.ids||f.ids.includes(r.id)
 }
 // Se entra por el índice que más recorta y el resto se comprueba al pasar
 function plan(f,hasta){const c=['ver','equipo','reg','ori','modo','res'].find(c=>vale(f[c])),de=vale(f.desde)?+f.desde:0,a=Math.min(vale(f.hasta)?+f.hasta:9e15,hasta??9e15);return c?{indice:c,rango:{de:[valor(f[c]),de],a:[valor(f[c]),a]}}:{indice:'ts',rango:{de,a}}}
 // Una página de resúmenes, de la más nueva a la más antigua. «sigue» se pasa tal cual para pedir la siguiente
 async function pagina(f={},{max=20,sigue=null}={}){
  const l=[];let mas=false;await abre();await tx(['resumenes'],'r',t=>t.recorre('resumenes',{...plan(f,sigue?.ts),atras:true},r=>{if(sigue&&(r.ts>sigue.ts||r.ts===sigue.ts&&sigue.ids.includes(r.id))||!pasa(r,f))return;if(l.length>=max){mas=true;return false}l.push(r)}));
  const u=l.at(-1);return {l,sigue:mas&&u?{ts:u.ts,ids:[...(sigue?.ts===u.ts?sigue.ids:[]),...l.filter(r=>r.ts===u.ts).map(r=>r.id)]}:null}
 }
 // Todos los resúmenes de un filtro. Se guarda el último pedido hasta que cambie algo
 let memo={k:'',l:null};
 async function resumenes(f={}){
  await abre();const {n,...q}=f,k=cambio+JSON.stringify(q);
  if(memo.k!==k){const v=cambio,l=(await tx(['resumenes'],'r',t=>t.todos('resumenes',plan(q)))).filter(r=>pasa(r,q)).sort((a,b)=>b.ts-a.ts||(a.id<b.id?1:-1));await repasa(l);memo={k:v+JSON.stringify(q),l}}
  return +n>0?memo.l.slice(0,+n):memo.l.slice()
 }
 // Resúmenes hechos con reglas anteriores: se rehacen desde la ficha
 async function repasa(l){const v=l.filter(r=>r.rv!==CoachModelo.RV);for(let i=0;i<v.length;i+=50){await tx(['partidas','resumenes'],'rw',async t=>{for(const r of v.slice(i,i+50)){const f=await t.get('partidas',r.id);if(f){const n=CoachModelo.resume(f,J,cal());await t.pon('resumenes',n);l[l.indexOf(r)]=n}}});await pausa()}}
 async function rehazTodo(){const ids=await tx(['partidas'],'r',t=>t.claves('partidas'));for(let i=0;i<ids.length;i+=50){await tx(['partidas','resumenes'],'rw',async t=>{for(const id of ids.slice(i,i+50)){const f=await t.get('partidas',id);if(f)await t.pon('resumenes',CoachModelo.resume(f,J,cal()))}});await pausa()}anuncia('partidas')}
 const una=async id=>(await abre(),tx(['partidas','resumenes'],'r',async t=>await t.get('partidas',id)||await t.get('partidas',(await t.todos('resumenes',{indice:'alias',rango:{es:id},max:1}))[0]?.id||'')||null));
 const varias=ids=>tx(['partidas'],'r',async t=>{const l=[];for(const id of ids){const f=await t.get('partidas',id);if(f)l.push(f)}return l});
 // Una lista con los valores que hay, para los filtros
 async function valores(){const l=await resumenes({}),c=k=>{const m=new Map;for(const r of l){const v=r[k];for(const x of Array.isArray(v)?new Set(v):[v])m.set(x,(m.get(x)||0)+1)}return [...m].sort((a,b)=>b[1]-a[1])};return {total:l.length,reg:c('reg'),modo:c('modo'),ori:c('ori'),equipo:c('equipo'),ver:c('ver'),tipo:c('tipo'),yo:c('sy'),riv:c('riv')}}

 // ---------- Posibles duplicados
 const dudas=()=>tx(['dudas','resumenes'],'r',async t=>{const l=[];for(const d of await t.todos('dudas'))if(d.es==='pend'){const a=await t.get('resumenes',d.a),b=await t.get('resumenes',d.b);if(a&&b)l.push({...d,A:a,B:b})}return l});
 async function resuelve(id,misma){
  await tx(META.concat('analisis'),'rw',async t=>{const d=await t.get('dudas',id);if(!d)return;if(!misma)return void await t.pon('dudas',{...d,es:'distintas'});
   let a=await t.get('partidas',d.a),b=await t.get('partidas',d.b);if(!a||!b)return void await t.quita('dudas',id);if(!a.p&&b.p)[a,b]=[b,a];
   await rehaz(t,{...CoachModelo.fusiona(a,b),mod:Date.now()});await t.pon('borradas',{id:b.id,ts:Date.now()});for(const n of ['partidas','resumenes','analisis'])await t.quita(n,b.id);await t.quita('dudas',id);
   for(const x of await t.todos('dudas'))if(x.a===b.id||x.b===b.id)await t.quita('dudas',x.id)});anuncia('partidas')
 }

 // ---------- Versiones de equipo. Se mira al dejar de editar, no a cada tecla: una tarde de cambios es una versión
 async function versiona(teams,fechas={}){
  let n=0;const M=CoachModelo;
  await tx(['equipos','versiones'],'rw',async t=>{
   for(const q of teams){if(!q?.id||!q.mons?.length)continue;const e=await t.get('equipos',q.id)||{id:q.id,nombre:q.name,ts:q.ts||Date.now(),hist:[]},hu=M.huellaEq(q.mons),V=await t.todos('versiones',{indice:'equipo',rango:{es:q.id}}),act=V.find(v=>v.id===e.hist.at(-1)?.ver);
    if(act?.hu===hu){if(e.nombre!==q.name)await t.pon('equipos',{...e,nombre:q.name});continue}
    const ts=fechas[q.id]||Date.now();let v=V.filter(v=>v.hu===hu).sort((a,b)=>b.n-a.n)[0];
    if(!v){v={id:q.id+'.'+(Math.max(0,...V.map(v=>v.n))+1)+hu.slice(0,4),equipo:q.id,n:Math.max(0,...V.map(v=>v.n))+1,hu,ts,nombre:'',notas:'',reg:q.reg||'',ori:e.hist.length?'cambio':'inicial',mons:M.copiaMons(q.mons)};await t.pon('versiones',v)}
    e.nombre=q.name;e.hist=[...e.hist,{ver:v.id,ts}];await t.pon('equipos',e);n++}
  });if(n)anuncia('equipos');return n
 }
 // Volver a una versión anterior crea otra nueva con su contenido: la antigua y sus partidas no cambian
 async function restauraVersion(id){const v=await tx(['equipos','versiones'],'rw',async t=>{const a=await t.get('versiones',id);if(!a)return null;const V=await t.todos('versiones',{indice:'equipo',rango:{es:a.equipo}}),n=Math.max(...V.map(v=>v.n))+1,v={...a,id:a.equipo+'.'+n+'v'+a.n,n,ts:Date.now(),nombre:'',notas:'',ori:'restaurada',de:a.id,mons:CoachModelo.copiaMons(a.mons)},e=await t.get('equipos',a.equipo);await t.pon('versiones',v);if(e)await t.pon('equipos',{...e,hist:[...e.hist,{ver:v.id,ts:v.ts}]});return v});if(v)anuncia('equipos');return v}
 const cambiaVersion=(id,o)=>tx(['versiones'],'rw',async t=>{const v=await t.get('versiones',id);if(v)await t.pon('versiones',{...v,...('nombre' in o?{nombre:String(o.nombre).slice(0,60)}:{}),...('notas' in o?{notas:String(o.notas).slice(0,2000)}:{})})}).then(()=>anuncia('equipos'));
 const equipos=()=>tx(['equipos'],'r',t=>t.todos('equipos')),versiones=eq=>tx(['versiones'],'r',async t=>(await t.todos('versiones',eq?{indice:'equipo',rango:{es:eq}}:undefined)).sort((a,b)=>a.n-b.n)),version=id=>tx(['versiones'],'r',t=>t.get('versiones',id));
 const actual=async eq=>(await tx(['equipos'],'r',t=>t.get('equipos',eq)))?.hist.at(-1)?.ver||'';

 // ---------- Informes, objetivos y análisis guardados
 const lista=n=>tx([n],'r',t=>t.todos(n)).then(l=>l.sort((a,b)=>(b.ts||0)-(a.ts||0))),pon=(n,x)=>tx([n],'rw',t=>t.pon(n,x)).then(()=>{anuncia(n);return x}),quita=(n,id)=>tx([n],'rw',t=>t.quita(n,id)).then(()=>anuncia(n));
 const analisis=ids=>tx(['analisis'],'r',async t=>{const m=new Map;for(const id of ids){const x=await t.get('analisis',id);if(x)m.set(id,x)}return m}),ponAnalisis=l=>tx(['analisis','partidas'],'rw',async t=>{for(const x of l)if(await t.get('partidas',x.id))await t.pon('analisis',x)});

 // ---------- Migración del guardado anterior (localStorage: ec-partidas con 80 como mucho y ec-fights)
 // 1) copia literal al respaldo, 2) se mete por el camino normal, 3) se comprueba una a una, 4) solo entonces se da por hecha. Repetirla no cambia nada y cortarla solo obliga a seguir
 const deApunte=f=>({id:String(f.pa||f.id||'').replace(/[^\w-]/g,'').slice(0,40),ts:+f.ts||0,ori:f.pa?'lector':'manual',p:null,equipo:'',ver:'',verO:'des',
  ap:{id:String(f.id||'').slice(0,40),ts:+f.ts||0,team:String(f.team||'').slice(0,40),tn:String(f.tn||'').slice(0,60),mine:(Array.isArray(f.mine)?f.mine:[]).filter(s=>J.P[s]).slice(0,6),riv:(Array.isArray(f.riv)?f.riv:[]).filter(s=>J.P[s]).slice(0,6),res:/^[GPE]$/.test(f.res)?f.res:'',txt:String(f.txt||'').slice(0,20000),an:f.an&&typeof f.an==='object'?f.an:null,...(f.pa?{pa:String(f.pa).slice(0,40)}:{}),...(f.reg?{reg:String(f.reg).replace(/[^\w-]/g,'').slice(0,8)}:{}),...(/^[DI]$/.test(f.modo||'')?{modo:f.modo}:{}),...(Array.isArray(f.eq)?{eq:f.eq.filter(s=>J.P[s]).slice(0,6)}:{})}});
 const deRegistro=(crudo,ori)=>{const p=sanaP(crudo);return p?{id:p.id,ts:p.ts,ori:ori||(p.vi?'video':'lector'),p,ap:null,mal:CoachModelo.anomalias(crudo,p),equipo:'',ver:'',verO:'des'}:null};
 async function migra(){
  if(sufijo)return;
  const P0=ls.crudo('partidas'),F0=ls.crudo('fights'),A0=B.modo==='idb'?ls.crudo(LOCAL):null;if(!P0&&!F0&&!A0)return;
  const M='migracion',hu=CoachModelo.hash([P0,F0,A0].map(x=>x||'').join('\n')),st=await B.tx(['ajustes'],'r',t=>t.get('ajustes',M));if(st?.v?.hu===hu&&st.v.ok)return;
  const lee=t=>{try{return JSON.parse(t)}catch{return null}},L=lee(P0),F=lee(F0),teams=(lee(ls.crudo('teams'))||[]).filter(t=>t?.mons);
  if(B.modo==='idb')await B.tx(['respaldo'],'rw',async t=>{for(const [k,x] of [['partidas',P0],['fights',F0],['almacen',A0]])if(x)await t.pon('respaldo',{k:k+'-'+CoachModelo.hash(x),de:'ec-'+k,ts:Date.now(),txt:x})});
  const malos=[],fs=[];
  for(const c of Array.isArray(L)?L:[]){const f=deRegistro(c);f?fs.push(f):malos.push(String(c?.id||'?'))}
  // De cada partida del panel había además una copia corta en el historial. Si el registro largo sigue, la copia no aporta nada; si ya se perdió por el límite de 80, es lo único que queda y se conserva
  const largas=new Set(fs.map(f=>f.id));for(const c of Array.isArray(F)?F:[]){if(c?.pa&&largas.has(c.pa))continue;const f=c&&deApunte(c);if(f?.id&&f.ts){if(f.ap.team&&teams.some(t=>t.id===f.ap.team))f.equipo=f.ap.team;fs.push(f)}else malos.push(String(c?.id||'?'))}
  if(A0){const a=lee(A0);for(const f of Object.values(a?.partidas||{})){const z=sanaFicha(f);if(z)fs.push(z)}
   for(const n of ['equipos','versiones','informes','objetivos'])for(const x of Object.values(a?.[n]||{}))await B.tx([n],'rw',async t=>{if(!await t.get(n,x.id))await t.pon(n,x)})}
  cfgCal=(await B.tx(['ajustes'],'r',t=>t.get('ajustes','calidad')))?.v||null;
  // Los equipos que hay ahora son la primera versión conocida, con fecha de hoy: a las partidas anteriores solo se enlazan si su registro lo demuestra
  await versiona(teams);await mete(fs,{auto:true,equipos:teams});
  const faltan=[];for(const f of fs){const ok=await B.tx(['resumenes','partidas','borradas'],'r',async t=>{if(await t.get('borradas',f.id))return true;const r=(await t.todos('resumenes',{indice:'alias',rango:{es:f.id},max:1}))[0]||(await t.todos('resumenes',{indice:'hu',rango:{es:CoachModelo.resume(f,J,cal()).hu},max:1}))[0],x=r&&await t.get('partidas',r.id);return !!x&&(!f.p||x.p?.ev.length>=f.p.ev.length)});if(!ok)faltan.push(f.id)}
  const v={hu,ok:!faltan.length,ts:Date.now(),largas:Array.isArray(L)?L.length:0,apuntes:Array.isArray(F)?F.length:0,pasadas:fs.length-faltan.length,malos,faltan};
  await B.tx(['ajustes'],'rw',t=>t.pon('ajustes',{k:M,v}));if(faltan.length)throw fallo('migracion')
 }
 // La copia antigua de localStorage solo se quita si el jugador lo pide y todo está comprobado. Queda la del respaldo
 async function liberaAntigua(){const st=await ajuste('migracion');if(!st?.ok||(await abre()).modo!=='idb')return false;for(const k of ['partidas','fights',LOCAL])ls.quita(k);await ponAjuste('migracion',{...st,hu:CoachModelo.hash('\n\n'),libre:Date.now()});return true}

 // ---------- Comprobar lo que llega de fuera
 const txt=(x,n)=>String(x??'').slice(0,n),num=(x,d=0)=>Number.isFinite(+x)?+x:d,idOk=x=>typeof x==='string'&&/^[\w.-]{3,80}$/.test(x);
 function sanaMons(l){return (Array.isArray(l)?l:[]).filter(x=>x&&J.P[x.s]&&!J.P[x.s].of).slice(0,6).map(x=>{const y=J.limpio({s:x.s,i:Object.hasOwn(J.D.items,x.i||'')?x.i:'',a:Object.hasOwn(J.D.abil,x.a||'')?x.a:'',n:x.n,m:(Array.isArray(x.m)?x.m:[]).map(k=>Object.hasOwn(J.D.moves,k||'')?k:'').slice(0,4),p:Array.isArray(x.p)&&x.p.length===6?x.p:null,sc:txt(x.sc,4).replace(/[^ani]/g,'')});if(J.P[x.formaPublicada])y.formaPublicada=x.formaPublicada;return y})}
 function sanaCorr(l){return (Array.isArray(l)?l:[]).slice(0,300).map(c=>{if(!c||!/^(res|reg|modo|tipo|temp|mon|mov|obj|hab|quita)$/.test(c.c))return null;const v=txt(c.v,40),D=J.D;if(c.c==='res'&&!/^[GPE]?$/.test(v)||c.c==='modo'&&!/^[DI]?$/.test(v)||c.c==='mon'&&!J.P[v]||c.c==='mov'&&v&&!Object.hasOwn(D.moves,v)||c.c==='obj'&&v&&!Object.hasOwn(D.items,v)||c.c==='hab'&&!Object.hasOwn(D.abil,v)||c.c==='tipo'&&!/^(rank|amis|torneo)?$/.test(v)||c.c==='reg'&&!/^[\w-]{0,8}$/.test(v)||c.c==='temp'&&!/^([1-9]\d?)?$/.test(v))return null;
  const w=c.w==null?null:+c.w;if(w!=null&&!(Number.isInteger(w)&&(w>=0&&w<6||w>9&&w<16)))return null;if(/^(mon|obj|hab)$/.test(c.c)&&w==null)return null;return {c:c.c,ts:num(c.ts),v,de:txt(c.de,40),...(w!=null?{w}:{}),...(c.ev?{ev:txt(c.ev,24)}:{})}}).filter(Boolean)}
 function sanaFicha(x){try{
  if(!x||!idOk(x.id))return null;let f=x.p?deRegistro(x.p,/^(lector|video|manual)$/.test(x.ori)?x.ori:''):null;const ap=x.ap?deApunte({...x.ap,ts:x.ts}).ap:null;if(!f&&!ap)return null;if(!f&&!(+x.ts>1.4e12&&+x.ts<4e12))return null;
  f??={ori:/^(lector|video|manual)$/.test(x.ori)?x.ori:'manual',p:null};return {...f,id:x.id,ts:f.ts||+x.ts,ap,mal:Math.max(0,Math.min(999,num(x.mal,f.mal||0))),corr:sanaCorr(x.corr),alias:(Array.isArray(x.alias)?x.alias:[]).filter(idOk).slice(0,20),equipo:idOk(x.equipo)?x.equipo:'',ver:idOk(x.ver)?x.ver:'',verO:CoachModelo.PROC[x.verO]?x.verO:'des',nota:txt(x.nota,5000),creada:num(x.creada,Date.now())}}catch{return null}}
 const sanaVersion=v=>{const mons=v&&idOk(v.id)&&idOk(v.equipo)?sanaMons(v.mons):[];return mons.length?{id:v.id,equipo:v.equipo,n:Math.max(1,Math.min(9999,Math.round(num(v.n,1)))),hu:CoachModelo.huellaEq(mons),ts:num(v.ts),nombre:txt(v.nombre,60),notas:txt(v.notas,2000),reg:txt(v.reg,8).replace(/[^\w-]/g,''),ori:/^(inicial|cambio|registro|restaurada)$/.test(v.ori)?v.ori:'cambio',...(idOk(v.de)?{de:v.de}:{}),mons}:null};
 const sanaInforme=x=>x&&idOk(x.id)?{id:x.id,ts:num(x.ts),titulo:txt(x.titulo,120),obj:txt(x.obj,120),equipo:txt(x.equipo,80),ver:txt(x.ver,80),eqn:txt(x.eqn,80),reg:txt(x.reg,40),desde:num(x.desde),hasta:num(x.hasta),n:num(x.n),ids:(Array.isArray(x.ids)?x.ids:[]).filter(idOk).slice(0,5000),texto:txt(x.texto,200000),nota:txt(x.nota,20000),rec:(Array.isArray(x.rec)?x.rec:[]).slice(0,60).map(r=>({t:txt(r?.t,600),ok:r?.ok?1:0}))}:null;
 const sanaObjetivo=x=>x&&idOk(x.id)?{id:x.id,ts:num(x.ts),titulo:txt(x.titulo,160),met:txt(x.met,40),arg:txt(x.arg,40),meta:x.meta==null?null:num(x.meta),base:x.base==null?null:num(x.base),filtro:x.filtro&&typeof x.filtro==='object'?Object.fromEntries(Object.entries(x.filtro).slice(0,12).map(([k,v])=>[txt(k,12),typeof v==='number'?v:txt(v,80)])):{},ok:x.ok?1:0,nota:txt(x.nota,2000)}:null;

 // Ajustes de calidad y de patrones: números de 0 a 100, algún apartado con peso y categorías en orden
 const cien=(x,d)=>Math.max(0,Math.min(100,Math.round(num(x,d))));
 function sanaCal(c){if(!c||typeof c!=='object')return null;const K=CoachModelo.CALIDAD,o=(q,b)=>Object.fromEntries(Object.entries(b).map(([k,v])=>[k,cien(q?.[k],v)])),n=K.cortes.map(([v,k])=>[cien((Array.isArray(c.cortes)?c.cortes:[]).find(x=>x?.[1]===k)?.[0],v),k]);n[3][0]=0;
  const r={pesos:o(c.pesos,K.pesos),minimos:o(c.minimos,K.minimos),cortes:n[0][0]>n[1][0]&&n[1][0]>n[2][0]&&n[2][0]>0?n:K.cortes,reglas:{minimo:Math.max(3,Math.min(50,Math.round(num(c.reglas?.minimo,5)))),diferencia:Math.max(5,Math.min(50,Math.round(num(c.reglas?.diferencia,12))))}};return Object.values(r.pesos).some(Boolean)?r:null}

 // El plan de un equipo: salidas con nombre y notas
 const sanaPlan=p=>{let n=txt(p?.notas,2000);const salidas=(Array.isArray(p?.salidas)?p.salidas:[]).slice(0,12).map(s=>({n:txt(s?.n,40),x:(Array.isArray(s?.x)?s.x:[]).filter(q=>Object.hasOwn(J.P,q)).slice(0,4),nota:txt(s?.nota,200)}));return salidas.length||n?{plan:{salidas,notas:n}}:{}};
 // ---------- Las cartas de Mi equipo: álbum, estilo de cada carta y ajustes. Viven en el almacenamiento local, en estas claves
 const leeLS=(k,d)=>{try{return JSON.parse(ls.crudo(k))??d}catch{return d}},esObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 const leeCartas=()=>({album:leeLS('album',[]),estilos:leeLS('cartasEst',{}),ajustes:leeLS('cartas',null)});
 // Una carta de un Pokémon que hoy no está en los datos también se conserva: puede volver con otra regulación
 const claveOk=k=>typeof k==='string'&&/^[a-z0-9]{1,40}$/.test(k)&&!(k in {}),especieOk=s=>typeof s==='string'&&/^[\p{L}\p{M}\d .:'’%-]{1,40}$/u.test(s)&&!(s in {});
 const sanaCarta=x=>{const m=Array.isArray(x?.m)?x.m:[],p=Array.isArray(x?.p)&&x.p.length===6?x.p:[0,0,0,0,0,0];return x&&especieOk(x.s)?{s:x.s,i:claveOk(x.i)?x.i:'',a:claveOk(x.a)?x.a:'',n:/^[A-Z][a-z]{2,9}$/.test(x.n)?x.n:'Hardy',m:[0,1,2,3].map(i=>claveOk(m[i])?m[i]:''),p:p.map(v=>Math.max(0,Math.min(32,Math.round(num(v))))),
  ...(x.shiny?{shiny:true}:{}),...(/^[MF]$/.test(x.sexo)?{sexo:x.sexo}:{}),...(x.apodo?{apodo:txt(x.apodo,20)}:{}),...(especieOk(x.formaPublicada)?{formaPublicada:x.formaPublicada}:{}),...(/^[ani]{1,3}$/.test(x.sc)?{sc:x.sc}:{})}:null};
 const sanaEstilo=e=>{if(typeof e==='string')return txt(e,12);if(!esObj(e))return null;const v=x=>Array.isArray(x)?x.slice(0,3).map(c=>txt(c,12)):x==null?null:txt(x,20);return {f:v(e.f),p:v(e.p),n:v(e.n),m:v(e.m),a:v(e.a),v:Math.round(num(e.v,1))}};
 function sanaCartas(c){
  const album=(Array.isArray(c?.album)?c.album:[]).slice(0,5000).map(k=>{const x=k&&idOk(k.id)?sanaCarta(k.x):null;return x?{id:k.id,x,e:sanaEstilo(k.e),o:!!k.o,r:txt(k.r,8).replace(/[^\w-]/g,''),t:num(k.t)}:null}).filter(Boolean);
  const estilos=Object.fromEntries((esObj(c?.estilos)?Object.entries(c.estilos):[]).slice(0,2000).filter(([id,o])=>idOk(id)&&!(id in {})&&esObj(o)).map(([id,o])=>[id,Object.fromEntries(Object.entries(o).slice(0,40).filter(([s])=>especieOk(s)).map(([s,e])=>[s,sanaEstilo(e)]).filter(([,e])=>e))]));
  return {album,estilos,ajustes:esObj(c?.ajustes)?{oculto:!!c.ajustes.oculto,...(typeof c.ajustes.estilo==='string'?{estilo:txt(c.ajustes.estilo,12)}:{})}:null}
 }
 // Suma lo que falta. Lo que ya hay aquí manda. Se llama después de guardar los equipos, para no quitarles el sitio
 // Entra todo o nada: si no cabe, queda como estaba. Devuelve cuántas cartas entran y si no han cabido
 function sumaCartas(c){
  const mio=leeCartas(),a=Array.isArray(mio.album)?mio.album:[],E=esObj(mio.estilos)?mio.estilos:{},igual=k=>JSON.stringify([sanaCarta(k?.x),sanaEstilo(k?.e),!!k?.o]),ids=new Set(a.map(k=>k?.id)),ya=new Set(a.map(igual)),n=c.album.filter(k=>!ids.has(k.id)&&!ya.has(igual(k))&&ids.add(k.id));
  const antes=['album','cartasEst','cartas'].map(k=>[k,ls.crudo(k)]);
  try{
   if(n.length)ls.pon('album',JSON.stringify([...a,...n]));
   if(Object.keys(c.estilos).length){const T={...E};for(const [id,o] of Object.entries(c.estilos))T[id]={...o,...(esObj(E[id])?E[id]:{})};ls.pon('cartasEst',JSON.stringify(T))}
   if(c.ajustes&&!mio.ajustes)ls.pon('cartas',JSON.stringify(c.ajustes));
   return {cartas:n.length,sinSitio:false}
  }catch(e){console.error(e);for(const [k] of antes)ls.quita(k);for(const [k,t] of antes)if(t!=null)try{ls.pon(k,t)}catch(x){console.error(x)}return {cartas:0,sinSitio:true}}
 }

 // ---------- Copia de seguridad: un archivo JSON con todo. No es el archivo para la IA
 const FORMATO='entrenador-champions-copia',MAXCOPIA=300e6;
 async function copia({solo=false}={}){
  const ids=await tx(['partidas'],'r',t=>t.claves('partidas')),trozos=[`{"formato":"${FORMATO}","version":1,"creada":${JSON.stringify(new Date().toISOString())},"partidas":[`];
  for(let i=0;i<ids.length;i+=50){const l=await varias(ids.slice(i,i+50));trozos.push((i?',':'')+l.map(f=>JSON.stringify(f)).join());await pausa()}trozos.push(']');
  if(!solo){for(const n of ['equipos','versiones','informes','objetivos','dudas'])trozos.push(`,"${n}":${JSON.stringify(await tx([n],'r',t=>t.todos(n)))}`);let teams=[];try{teams=JSON.parse(ls.crudo('teams'))||[]}catch{}trozos.push(`,"misEquipos":${JSON.stringify(teams)},"calidad":${JSON.stringify(cfgCal||null)},"cartas":${JSON.stringify(leeCartas())}`)}
  trozos.push('}');return {n:ids.length,blob:new Blob(trozos,{type:'application/json'})}
 }
 // Se comprueba entera antes de escribir nada. Vale la copia completa, solo el historial o la lista de partidas del lector (partidas.json)
 function valida(t){
  if(t.length>MAXCOPIA)throw fallo('grande');let o;try{o=JSON.parse(t)}catch{throw fallo('json')}
  const L=Array.isArray(o)?o:o?.formato===FORMATO?o.partidas:null;if(!Array.isArray(L))throw fallo('formato');if(!Array.isArray(o)&&!(o.version<=1))throw fallo('version');
  const partidas=[];let malas=0;for(const x of L){const f=Array.isArray(o)?deRegistro(x):sanaFicha(x);f?partidas.push(f):malas++}
  const c=(n,s)=>(Array.isArray(o[n])?o[n]:[]).map(s).filter(Boolean),R={partidas,malas,versiones:c('versiones',sanaVersion),informes:c('informes',sanaInforme),objetivos:c('objetivos',sanaObjetivo),teams:c('misEquipos',t=>t&&idOk(t.id)&&sanaMons(t.mons).length?{id:t.id,name:txt(t.name,40)||'Equipo',ts:num(t.ts),rev:1,...(t.reg?{reg:txt(t.reg,8).replace(/[^\w-]/g,'')}:{}),...(idOk(t.codigo)?{codigo:t.codigo}:{}),...(t.soloCaja?{soloCaja:true}:{}),...sanaPlan(t.plan),mons:sanaMons(t.mons)}:null)};
  R.equipos=c('equipos',e=>e&&idOk(e.id)?{id:e.id,nombre:txt(e.nombre,60),ts:num(e.ts),hist:(Array.isArray(e.hist)?e.hist:[]).filter(h=>R.versiones.some(v=>v.id===h?.ver)).map(h=>({ver:h.ver,ts:num(h.ts)}))}:null);
  R.distintas=(Array.isArray(o.dudas)?o.dudas:[]).filter(d=>d?.es==='distintas'&&idOk(d.a)&&idOk(d.b)).map(d=>({id:[d.a,d.b].sort().join('|'),a:d.a,b:d.b,ts:num(d.ts),es:'distintas'}));
  R.calidad=sanaCal(o.calidad);R.cartas=sanaCartas(o.cartas);
  if(!partidas.length&&!R.versiones.length&&!R.informes.length&&!R.teams.length&&!R.cartas.album.length)throw fallo('vacia');return R
 }
 async function restaura(t){
  const R=typeof t==='string'?valida(t):t;
  await tx(['equipos','versiones','informes','objetivos','dudas'],'rw',async t=>{
   for(const v of R.versiones)if(!await t.get('versiones',v.id))await t.pon('versiones',v);
   for(const e of R.equipos){const a=await t.get('equipos',e.id);await t.pon('equipos',a?{...a,hist:[...a.hist,...e.hist.filter(h=>!a.hist.some(x=>x.ver===h.ver&&x.ts===h.ts))].sort((x,y)=>x.ts-y.ts)}:e)}
   for(const n of ['informes','objetivos'])for(const x of R[n])if(!await t.get(n,x.id))await t.pon(n,x);for(const d of R.distintas)await t.pon('dudas',d)});
  if(R.calidad&&!cfgCal)await ponCalidad(R.calidad);   // si aquí ya hay ajustes propios, mandan esos
  const r=await mete(R.partidas,{equipos:R.teams});anuncia('todo');return {...r,cartas:R.cartas,malas:R.malas,teams:R.teams,informes:R.informes.length}
 }

 // ---------- Espacio
 async function espacio(){
  const o=await tx(['partidas','resumenes','ajustes','respaldo'],'r',async t=>({n:await t.cuenta('partidas'),mig:(await t.get('ajustes','migracion'))?.v||null,ids:await t.claves('partidas',{max:4000})}));
  const paso=Math.max(1,Math.floor(o.ids.length/40)),m=await varias(o.ids.filter((_,i)=>i%paso===0).slice(0,40)),media=m.length?m.reduce((a,f)=>a+JSON.stringify(f).length,0)/m.length:0;let uso=null,tope=null,fijo=null;try{const e=await navigator.storage.estimate();uso=e.usage;tope=e.quota;fijo=await navigator.storage.persisted?.()}catch{}
  return {modo:B.modo,n:o.n,partidas:Math.round(media*o.n*1.15),uso,tope,fijo,migracion:o.mig,antigua:['partidas','fights'].reduce((a,k)=>a+(ls.crudo(k)?.length||0),0),aviso}
 }
 const ponCalidad=async v=>{cfgCal=sanaCal(v);CoachModelo.usaCal(cal());await ponAjuste('calidad',cfgCal);await rehazTodo()};
 // Solo las fichas y las bajas. El análisis se vuelve a calcular con el motor local.
 async function envia(){
  return tx(['partidas','borradas'],'r',async t=>{
   const fichas=await t.todos('partidas'),ids=new Set(fichas.map(f=>f.id));
   return fichas.concat((await t.todos('borradas')).filter(x=>!ids.has(x.id)).map(x=>({id:x.id,baja:x.ts})))
  })
 }
 async function recibe(registros){
  const nuevas=[];let cambio=false;
  await tx([...META,'analisis'],'rw',async t=>{
   for(const x of registros){
    if(!idOk(x?.id))throw Error('Identificador');
    const f=await t.get('partidas',x.id),b=await t.get('borradas',x.id);
    const fecha=num(x.baja||x.mod||x.creada);
    if(b&&(x.baja||x.mod||0)<=b.ts)continue;
    if(x.baja){
     if(f&&fecha<f.mod)continue;
     await t.pon('borradas',{id:x.id,ts:fecha});
     for(const n of ['partidas','resumenes','analisis'])await t.quita(n,x.id);
     cambio=true;continue
    }
    if(f&&(!x.mod||x.mod<=(f.mod||0)))continue;
    const z=sanaFicha(x);if(!z)throw Error('Ficha');
    if(x.mod)z.mod=num(x.mod);
    if(b)await t.quita('borradas',x.id);
    if(f){await rehaz(t,z);cambio=true}else nuevas.push(z)
   }
  });
  const r=await mete(nuevas,{auto:true});
  if(cambio)anuncia('partidas');
  return cambio||!!(r.nuevas.length||r.unidas.length)
 }
 const respaldo=()=>tx(['respaldo'],'r',t=>t.todos('respaldo'));
 return {
  cuenta(id,lsLocal){
   if(B||abriendo)throw Error('Almacén abierto');
   sufijo='-'+id;LOCAL='almacen'+sufijo;original=lsLocal
  },
  async invitadas(){
   const local=crearAlmacen();
   local.inicia({J,ls:original,sana:sanaP});
   try{return (await local.envia()).filter(f=>!f.baja)}
   finally{local._cierra();CoachModelo.usaCal(cal())}
  },
  envia,recibe,refrescar(){oyentes.forEach(f=>f('partidas',true))},
  inicia(d){J=d.J;ls=d.ls;sanaP=d.sana},abre,tx,mete,cambia,borra,una,varias,pagina,resumenes,valores,pasa,dudas,resuelve,versiona,restauraVersion,cambiaVersion,equipos,versiones,version,actual,lista,pon,quita,analisis,ponAnalisis,copia,valida,sumaCartas,restaura,espacio,respaldo,liberaAntigua,rehazTodo,ajuste,ponAjuste,deApunte,deRegistro,sanaInforme,sanaObjetivo,cal,
  ponCalidad,
  escucha(f){oyentes.add(f);return ()=>oyentes.delete(f)},get aviso(){return aviso},get modo(){return B?.modo||''},get cambio(){return cambio},
  // Solo para pruebas: empezar con una base en memoria o cerrar la que hay
  _memoria(guardado,escribe){B=conMemoria(guardado,escribe);aviso='';cambio++;cfgCal=null;CoachModelo.usaCal();return abriendo=migra().then(()=>B)},_cierra(){canal?.close();canal=null;B?.cierra();B=abriendo=null;cambio++;cfgCal=undefined;CoachModelo.usaCal()}
 }
}
const Almacen=crearAlmacen();
