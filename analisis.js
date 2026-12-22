// Análisis de una partida guardada por el panel o sacada de una grabación. Todo sale de reglas y de la calculadora: no usa IA.
// Cada Pokémon es un número: 0-5 los míos y 10-15 los del rival. Los porcentajes son de su vida total.
// Las frases van con T_`…`: en español se quedan como están y en otro idioma se buscan enteras, con {} en cada hueco. «une» junta una lista en ese idioma.
// Los títulos de las claves se guardan en español, que es su nombre fijo, y se traducen al pintarlos.
function analizaPartida(R,{D,P,golpe,velo,stat,forma,elegido4,nom,mov,obj,tipo,T_=(s,...v)=>s.reduce((a,b,i)=>a+v[i-1]+b),une,del=(m,q)=>m+' de '+q}){
 const ln=w=>w>9?1:0,mv=(w,k)=>mov(k)+(w<10&&!R.yo[w]?.rl&&!R.yo[w]?.v.includes(k)?T_` (si lo lleva)`:''),reg=w=>ln(w)?R.riv[w-10]:R.yo[w],n=w=>nom(reg(w)?.s)+(w>9&&R.yo.some(r=>r?.s===reg(w)?.s)?' rival':''),pc=v=>Math.round(v)+'\u00a0%',rango=g=>`${Math.floor(g.lo)}–${Math.ceil(g.hi)}\u00a0%`;
 const y=l=>l.length<2?l[0]||'':une?une(l):l.slice(0,-1).join(', ')+(/^h?i(?!e)/i.test(l.at(-1))?' e ':' y ')+l.at(-1),uno=(k,a,b)=>k===1?a:b,unicos=l=>[...new Set(l)];
 const sets=new Map,set=w=>{if(!sets.has(w)){const r=reg(w);sets.set(w,r?.m?{...r,m:[...r.m]}:{...elegido4(r.s),v:[]})}return sets.get(w)};
 const todos=k=>[0,1,2,3,4,5].map(i=>k*10+i).filter(w=>reg(w)?.s),ESTADO=k=>!D.moves[k]||D.moves[k].c==='-',esPro=k=>/^(protect|detect|spikyshield|kingsshield|banefulbunker|silktrap|burningbulwark|obstruct)$/.test(k);
 const amplio=(k,T)=>!!D.moves[k]?.g||k==='expandingforce'&&T?.c==='Psychic',es=(r,k)=>r.v?.includes(k);
 // ---------- Cómo estaba todo en cada turno
 const tu=R.tu.length?R.tu:[{t:1,a:[[],[]],ps:[[],[]],bo:{},st:{},mg:[],w:'',c:'',v:[0,0],r:0,p:['','']}],ev=R.ev.map(e=>({...e}));
 const ult=Math.max(...tu.map(x=>x.t),...ev.map(e=>e.t),1),ini=t=>tu.find(x=>x.t===t)||tu.filter(x=>x.t<t).at(-1)||tu[0],fin=t=>tu.find(x=>x.t>t)||tu.at(-1),psEn=(T,w)=>T.ps[ln(w)][w%10]??100;
 const salio=unicos([...ev.filter(e=>e.q==='e').map(e=>e.w),...ev.filter(e=>e.q==='m').map(e=>e.w),...tu.flatMap(x=>[...x.a[0],...x.a[1].map(i=>i+10)])]).filter(w=>reg(w)?.s);
 const mios=salio.filter(w=>w<10),suyos=salio.filter(w=>w>9),sinObj=(w,t)=>ev.some(e=>e.q==='o'&&e.f&&e.w===w&&e.t<t);
 const lado=(T,w,def)=>{const p=T.p?.[ln(w)]||'';return {hp:psEn(T,w)||100,mg:T.mg?.includes(w)?1:0,bo:T.bo?.[w],st:T.st?.[w],...(def?{rf:p.includes('r'),lz:p.includes('l'),av:p.includes('v')}:{})}};
 const memo=new Map;
 function dano(a,d,k,T,mas={}){
  const c=[a,d,k,T&&tu.indexOf(T),JSON.stringify(mas)].join();if(memo.has(c))return memo.get(c);
  const q=w=>T&&sinObj(w,T.t)?{...set(w),i:''}:set(w),viv=T?T.a[ln(d)].length:2;
  const pan=T?.p?.[ln(d)];   // con un solo rival en pie el golpe va entero, pero las pantallas quitan un tercio, como siempre en dobles
  const g=golpe(q(a),q(d),k,T?{w:T.w||undefined,t:T.c||undefined,[pan?'uno':'sg']:amplio(k,T)&&viv===1,A:{...lado(T,a),...mas},B:lado(T,d,1)}:{A:{mg:mas.mg??1},B:{mg:1}});const z=g?.hi?g:null;memo.set(c,z);return z
 }
 const mejor=(a,d,T,ms=set(a).m)=>ms.filter(k=>!ESTADO(k)&&!(k==='fakeout'||k==='firstimpression')).map(k=>({k,g:dano(a,d,k,T)})).filter(x=>x.g).sort((a,b)=>b.g.lo+b.g.hi-a.g.lo-a.g.hi)[0];
 // Vida que bajó sin un ataque apuntado. Primero se mira si encaja con un ataque ya leído que se quedó sin daño; si no, con alguien que aún no había hecho nada. Solo vale si el daño cuadra y no hay dos posibles
 const cuadra=(g,e)=>g&&(e.a?g.lo*.85-3<=e.de-e.a&&g.hi*1.15+3>=e.de-e.a:g.hi*1.15>=e.de-3);
 for(const e of ev)if(e.q==='h'&&e.de-e.a>=8){
  const T=ini(e.t),i=ev.indexOf(e),l=ln(e.w),leido=ev.slice(0,i).filter(m=>m.q==='m'&&m.t===e.t&&ln(m.w)!==l&&!ESTADO(m.k)&&!m.f&&!m.x?.some(x=>x[0]===e.w)&&!m.d?.some(d=>d[0]===e.w)&&(!m.d?.length||amplio(m.k,T))).filter(m=>cuadra(dano(m.w,e.w,m.k,T),e)).at(-1);
  if(leido){leido.d=[...(leido.d||[]),[e.w,e.de,e.a,1]];e.q='';continue}
  if(e.de-e.a<12)continue;
  const c=T.a[1-l].map(i=>i+(l?0:10)).filter(w=>!ev.some(x=>x.t===e.t&&x.q==='m'&&x.w===w)&&!ev.some(x=>x.t===e.t&&x.q==='k'&&x.w===w&&ev.indexOf(x)<i)).map(w=>({w,v:set(w).m.map(k=>({k,g:dano(w,e.w,k,T)})).filter(({g})=>cuadra(g,e)).sort((a,b)=>Math.abs((a.g.lo+a.g.hi)/2-e.de+e.a)-Math.abs((b.g.lo+b.g.hi)/2-e.de+e.a))})),z=c.filter(x=>x.v.length),q=z.length===1?z[0]:c.length===1?c[0]:null;
  if(q)Object.assign(e,{q:'m',k:q.v[0]?.k||'',d:[[e.w,e.de,e.a]],ded:1,w:q.w})
 }
 const ms=ev.filter(e=>e.q==='m'),de=w=>ms.filter(e=>e.w===w),cae=w=>ev.find(e=>e.q==='k'&&e.w===w),quita=(e,l)=>(e.d||[]).filter(d=>ln(d[0])===l).reduce((a,d)=>a+d[1]-d[2],0);
 const por=w=>{const k=cae(w);if(!k)return null;const m=ms.filter(e=>e.t===k.t&&e.d?.some(d=>d[0]===w&&d[2]===0)).at(-1);return m?m.w:k.p??null};
 const cuenta=w=>{const l=ln(w);return {w,pega:de(w).reduce((a,e)=>a+quita(e,1-l),0),ko:todos(1-l).filter(z=>por(z)===w),usos:de(w).length}};
 const T1=ini(1),yo0=unicos(T1.a[0]),riv0=unicos(T1.a[1].map(i=>i+10));
 // Siempre salen dos: si uno se leyó un momento tarde, es el primero que aparece en el turno 1
 for(const e of ev)if(e.q==='e'&&e.t<2){const l=e.w>9?riv0:yo0;if(l.length<2&&!l.includes(e.w))l.push(e.w)}
 const dorso=mios.filter(w=>!yo0.includes(w));
 // ---------- Ventaja: lo que queda vivo de cada lado. Los que aún no han salido cuentan enteros
 const valor=(T,k)=>{const l=k?suyos:mios;return l.reduce((a,w)=>{const p=psEn(T,w);return a+(p>0?.4+.6*p/100:0)},0)+Math.max(0,4-l.length)},ventaja=T=>valor(T,0)-valor(T,1)+.15*((T.v?.[0]||0)-(T.v?.[1]||0));
 const turnos=[];for(let t=1;t<=ult;t++){const a=ini(t),b=fin(t),e=ev.filter(x=>x.t===t);if(e.length)turnos.push({t,T:a,F:b,ev:e,dif:ventaja(b)-ventaja(a),van:ventaja(b)})}
 const peor=[...turnos].sort((a,b)=>a.dif-b.dif)[0],top=[...turnos].sort((a,b)=>b.dif-a.dif)[0];
 // ---------- Frases con lo que pasó
 const golpeTxt=(e,d)=>{const q=d[1]-d[2];return d[2]===0?T_`debilitó a ${n(d[0])}${d[1]<99?T_` (tenía un ${pc(d[1])})`:T_` desde la vida completa`}`:T_`quitó ${pc(q)} a ${n(d[0])}`},con=e=>e.k?mov(e.k):T_`un ataque sin leer`;
 const accion=e=>`${n(e.w)}: ${con(e)} ${y((e.d||[]).filter(d=>ln(d[0])!==ln(e.w)).map(d=>golpeTxt(e,d)))}`;
 // Qué hizo cada uno en el turno. «sinleer» es que el lector no vio su acción: nunca se da por hecho que no hizo nada
 const accionDe=(T,t,w)=>{const E=ev.filter(e=>e.t===t),F2=fin(t),l=ln(w);if(E.some(e=>e.q==='m'&&e.w===w))return 'actua';if(E.some(e=>e.q==='r'&&e.w===w))return 'retrocede';if(E.some(e=>e.q==='k'&&e.w===w))return 'cae';
  if(F2!==T&&!F2.a[l].includes(w%10)&&psEn(F2,w)>0||E.some(e=>e.q==='e'&&ln(e.w)===l&&e.w!==w&&!T.a[l].includes(e.w%10)&&E.indexOf(e)<E.findIndex(x=>x.q==='m')&&!E.some(x=>x.q==='k'&&ln(x.w)===l)))return 'cambia';return t===ult?'fin':'sinleer'};
 const F=[],pon=(tipo,peso,t,hecho,alt='',cl='')=>F.push({tipo,peso,t,hecho,alt,cl,txt:hecho+(alt?' '+alt:'')}),orden=(a,b,t)=>{const l=ms.filter(e=>e.t===t).map(e=>e.w),i=l.indexOf(a),j=l.indexOf(b);return i<0||j<0?0:i<j?1:-1};
 const hizo=(w,t)=>ms.filter(e=>e.w===w&&e.t>=t),estragos=(w,t)=>{const l=hizo(w,t).filter(e=>quita(e,0)>0);return {quita:l.reduce((a,e)=>a+quita(e,0),0),ko:mios.filter(m=>por(m)===w&&cae(m).t>=t)}};
 const dichos=new Set;
 for(const {t,T,ev:E} of turnos){
  const act=T.a[0],rv=T.a[1].map(i=>i+10),mm=E.filter(e=>e.q==='m');
  // Un rival tocado al que nadie remató y que luego hizo daño
  for(const r of rv){
   const ps=psEn(T,r),c='resto'+r;if(ps>40||ps<=0||dichos.has(c)||cae(r)?.t===t)continue;const x=estragos(r,t);if(x.quita<30&&!x.ko.length)continue;
   if(mm.some(e=>e.w<10&&(e.d?.some(d=>d[0]===r)||e.x?.some(z=>z[0]===r&&z[1]!=='n'))))continue;dichos.add(c);
   const op=act.map(a=>({a,b:mejor(a,r,T)})).filter(o=>o.b&&o.b.g.lo>=ps).sort((a,b)=>b.b.g.lo-a.b.g.lo)[0],dentro=op&&E.some(e=>e.q==='m'&&e.w===op.a),fue=E.find(e=>e.q==='m'&&e.w===op?.a),otro=op&&!dentro&&!E.some(e=>e.q==='k'&&e.w===op.a)&&E.find(e=>e.q==='e'&&e.w<10&&e.w!==op.a&&E.indexOf(e)<E.findIndex(x=>x.q==='m'));
   const quienQ=op&&!dentro&&accionDe(T,t,op.a);pon('mal',90+x.ko.length*25,t,T_`${n(r)} empezó el turno ${t} con un ${pc(ps)} y siguió en juego. Después ${x.ko.length?T_`debilitó a ${y(x.ko.map(n))}`:T_`hizo ${pc(x.quita)} de daño`}.`,op?T_`${mv(op.a,op.b.k)} de ${n(op.a)} debilitaba seguro a ${n(r)} (${rango(op.b.g)})${dentro?T_`; usaste ${con(fue)}`:otro?T_`; lo cambiaste por ${n(otro.w)}`:quienQ==='sinleer'?T_` (la acción de ese turno no se llegó a leer)`:''}.`:T_`Sin remate seguro en el campo: cambiar o protegerse era lo más sólido.`)
  }
  for(const e of mm.filter(e=>e.w<10)){
   // Sin efecto
   for(const [r] of (e.x||[]).filter(z=>z[1]==='n'&&z[0]>9)){const b=mejor(e.w,r,T,set(e.w).m.filter(k=>k!==e.k)),x=ms.find(z=>z.t===t&&z.w===r&&quita(z,0)>0),otro=(e.d||[]).find(d=>d[0]>9);
    pon('mal',(x?70:40)-(otro?10:0),t,T_`${con(e)} de ${n(e.w)} no afecta a ${n(r)} (${y(tipo(reg(r).s))}).${otro?T_` Solo dañó a ${n(otro[0])} (${pc(otro[1]-otro[2])}).`:''}${x?T_` ${n(r)} respondió con ${con(x)}: ${y(x.d.filter(d=>d[0]<10).map(d=>golpeTxt(x,d)))}.`:''}`,b&&b.g.hi>15?T_`${mv(e.w,b.k)} hacía ${rango(b.g)}.`:'','flojo')}
   // Un ataque flojo teniendo otro mucho mejor contra el mismo rival
   const d=e.d?.length===1&&e.d[0][0]>9&&!e.ded&&!amplio(e.k,T)?e.d[0]:null;
   if(d&&d[2]>0&&e.k!=='fakeout'&&e.k!=='knockoff'){const b=mejor(e.w,d[0],T,set(e.w).m.filter(k=>k!==e.k)),q=d[1]-d[2];if(b&&b.g.lo>q*1.5&&b.g.lo-q>15)pon('mal',(b.g.lo>=d[1]?65:35),t,T_`${con(e)} de ${n(e.w)} quitó ${pc(q)} a ${n(d[0])}.`,T_`${mv(e.w,b.k)} hacía ${rango(b.g)}${b.g.lo>=d[1]?T_` y debilitaba seguro a ${n(d[0])}`:''}.`,'flojo')}
   // Golpes que tumban de una vez
   for(const d of (e.d||[]).filter(d=>d[0]>9&&d[2]===0))pon('bien',d[1]>60?60:38,t,T_`${con(e)[0].toUpperCase()+con(e).slice(1)} de ${n(e.w)} debilitó a ${n(d[0])}${d[1]>98?T_` desde la vida completa`:T_` con un ${pc(d[1])} de vida`}${orden(e.w,d[0],t)>0?T_`, antes de que actuara`:''}${e.ded?T_` (deducido por el daño)`:''}.`)
  }
  // Cambiar y que el que entra se lleve el golpe
  for(const e of E.filter(e=>e.q==='e'&&e.w<10&&!act.includes(e.w)&&E.indexOf(e)<E.findIndex(x=>x.q==='m'))){const l=mm.filter(z=>z.w>9).flatMap(z=>(z.d||[]).filter(d=>d[0]===e.w).map(d=>[z,d])),q=l.reduce((a,[,d])=>a+d[1]-d[2],0);
   if(q>=45)pon('mal',cae(e.w)?.t===t?75:45,t,T_`El cambio a ${n(e.w)} costó ${pc(q)} de vida: recibió ${y(l.map(([z])=>del(con(z),n(z.w))))}${cae(e.w)?.t===t?T_` y cayó en ese turno`:''}.`,'','cambio');
   else if(!mm.some(z=>z.w>9&&z.d?.some(d=>d[0]===e.w)))pon('bien',22,t,T_`Cambio limpio: ${n(e.w)} entró sin recibir daño.`)}
  // Pudo protegerse
  for(const a of act){const k=E.find(e=>e.q==='k'&&e.w===a);if(!k||dichos.has('pro'+a)||E.some(e=>e.q==='m'&&e.w===a)||E.some(e=>e.q==='e'&&e.w===a))continue;const pr=set(a).m.find(esPro);if(!pr||!(reg(a).rl||es(reg(a),pr))||ms.some(e=>e.w===a&&e.t===t-1&&esPro(e.k)))continue;dichos.add('pro'+a);
   pon('mal',psEn(T,a)<60?50:40,t,T_`${n(a)} empezó el turno con un ${pc(psEn(T,a))} y cayó sin que se leyera ninguna acción suya.`,T_`${mov(pr)} evitaba ese KO y daba un turno más a ${n(act.find(b=>b!==a)??a)}.`)}
 }
 // Protecciones del rival en las que se perdió un ataque
 for(const r of suyos){const l=ms.filter(e=>e.w<10&&e.x?.some(z=>z[0]===r&&z[1]==='p'));if(l.length){const t=unicos(l.map(e=>e.t)),pr=de(r).filter(e=>esPro(e.k)).length;pon('mal',22+t.length*14,t[0],T_`${n(r)} bloqueó ${y(l.map(e=>`${con(e)} (T${e.t})`))} con su protección.`,t.length>1?T_`Repite el patrón: con amenaza de KO sobre él, ataca a su compañero.`:pr===1&&de(r)[0]?.k&&esPro(de(r)[0].k)?T_`La usó en su primera acción: es la jugada más habitual al quedar amenazado.`:T_`Con la protección ya vista, reparte los dos ataques entre objetivos.`)}}
 // Suerte: se cuenta con lo que habría quitado el golpe
 const suerte=[];
 for(const e of ms){const T=ini(e.t);
  for(const [w,q] of e.x||[])if(q==='e'&&ln(w)!==ln(e.w)){const g=e.k&&dano(e.w,w,e.k,T),ac=D.moves[e.k]?.q;if(!g||g.hi<12)continue;const mata=g.lo>=psEn(T,w);suerte.push({mia:w<10,peso:Math.min(100,(g.lo+g.hi)/2)+(mata?30:0),t:e.t,txt:T_`${con(e)} de ${n(e.w)} falló contra ${n(w)}${ac&&ac<100?T_` (precisión: ${ac} %)`:''}. Daño perdido: ${rango(g)}${mata?T_`, KO seguro`:''}`})}
  for(const w0 of e.c||[]){const w=w0<0?e.d?.[0]?.[0]:w0,d=e.d?.find(d=>d[0]===w);if(!d||!e.k)continue;const g=dano(e.w,w,e.k,T);suerte.push({mia:w>9,peso:d[1]-d[2],t:e.t,txt:T_`${con(e)} de ${n(e.w)} fue crítico contra ${n(w)}: ${pc(d[1]-d[2])}${g?T_` (sin crítico, ${rango(g)})`:''}`})}}
 suerte.sort((a,b)=>b.peso-a.peso);
 // Mega sin usar
 const mg=w=>{const r=reg(w);return D.mons.find(m=>m.of===r?.s&&m.st&&m.st===set(w).i)},usaMega=k=>todos(k).find(w=>tu.at(-1).mg?.includes(w));
 if(usaMega(0)===undefined){const a=mios.find(w=>mg(w)&&(reg(w).rl||reg(w).pt)&&de(w).length);if(a!==undefined)pon('mal',35,cae(a)?.t||ult,T_`${n(a)} actuó ${uno(de(a).length,T_`${de(a).length} vez`,T_`${de(a).length} veces`)} con su megapiedra y no megaevolucionó.`,'','mega')}
 // Control de velocidad
 const VEL=['tailwind','trickroom','icywind','electroweb','thunderwave','stringshot','scaryface','cottonspore'],cv=k=>ms.filter(e=>ln(e.w)===k&&VEL.includes(e.k)),antes1=(a,b)=>{let x=0,z=0;for(let t=a;t<=b;t++)for(const e of ms.filter(e=>e.t===t&&e.w>9&&!esPro(e.k)&&D.moves[e.k]?.r===0))for(const f of ms.filter(f=>f.t===t&&f.w<10&&D.moves[f.k]?.r===0)){z++;if(ms.indexOf(e)<ms.indexOf(f))x++}for(let t=a;t<=b;t++)for(const w of mios){const k=cae(w);if(k?.t===t&&!ms.some(e=>e.t===t&&e.w===w)){x++;z++}}return [x,z]};
 for(const e of cv(1).slice(0,1)){const [x,z]=antes1(e.t+1,Math.min(ult,e.t+(e.k==='trickroom'?4:3))),resp=todos(0).flatMap(w=>set(w).m.filter(k=>VEL.includes(k)||k==='taunt').map(k=>del(mov(k),n(w)))).slice(0,2);
  if(z&&x/z>.5)pon('mal',40+x*8,e.t,T_`${mov(e.k)} de ${n(e.w)} te quitó la iniciativa: el rival se movió antes en ${x} de ${uno(z,T_`${z} cruce`,T_`${z} cruces`)} mientras duró.`,resp.length?T_`Respuesta en tu equipo: ${y(resp)}.`:T_`Tu equipo no tiene respuesta: ni Viento Afín, ni Espacio Raro, ni Mofa.`)}
 for(const e of cv(0).filter(e=>e.k==='tailwind'||e.k==='trickroom').slice(0,1)){const h=ms.filter(x=>x.w<10&&x.t>=e.t&&x.t<e.t+(e.k==='trickroom'?5:4)),q=h.reduce((a,x)=>a+quita(x,1),0);pon(q>=90?'bien':'mal',q>=90?45:30,e.t,q>=90?T_`${mov(e.k)} de ${n(e.w)} rindió: ${pc(q)} de daño mientras estuvo activo.`:T_`${mov(e.k)} de ${n(e.w)} rindió poco: ${pc(q)} de daño mientras estuvo activo.`)}
 // ---------- Quién hizo qué
 const tablaR=suyos.map(cuenta).sort((a,b)=>b.pega+b.ko.length*30-a.pega-a.ko.length*30),tablaY=mios.map(cuenta).sort((a,b)=>b.pega+b.ko.length*30-a.pega-a.ko.length*30),ver=tablaR[0]?.pega>0?tablaR[0]:null,clave=tablaY[0]?.pega>0?tablaY[0]:null;
 const verMov=ver?unicos(de(ver.w).filter(e=>quita(e,0)>0).map(e=>e.k)).filter(Boolean).map(k=>({k,q:de(ver.w).filter(e=>e.k===k).reduce((a,e)=>a+quita(e,0),0)})).sort((a,b)=>b.q-a.q):[];
 // ---------- Los cuatro: cada cruce se mide con daño y velocidad, y cada grupo de cuatro con sus mejores respuestas
 const vel=w=>velo(set(w),{},{bo:[0,0,0,0,0,0],mg:mg(w)?1:0}),peso=r=>suyos.includes(r)?1:.25,cruce=new Map;
 for(const a of todos(0))for(const r of todos(1)){const o=mejor(a,r,null),d=mejor(r,a,null),oo=o?Math.min(100,(o.g.lo+o.g.hi)/2):0,dd=d?Math.min(100,(d.g.lo+d.g.hi)/2):0,va=vel(a),vr=vel(r);
  cruce.set(a+'-'+r,{o,d,v:va-vr,n:(oo-dd)/100+(va>vr?.12:va<vr?-.12:0)+(oo>=100&&va>vr?.25:0)-(dd>=100&&va<vr?.25:0)})}
 const AYUDA=[['tailwind',.35],['trickroom',.15],['fakeout',.2],['helpinghand',.12],['followme',.2],['ragepowder',.2],['wideguard',.08],['willowisp',.08],['partingshot',.1]];
 const grupo=l=>{let s=0;for(const r of todos(1)){const v=l.map(a=>cruce.get(a+'-'+r).n).sort((a,b)=>b-a);s+=peso(r)*(.65*v[0]+.35*(v[1]??v[0]))}for(const [k,x] of AYUDA)if(l.some(a=>set(a).m.includes(k)))s+=x;if(l.some(a=>set(a).a==='intimidate'))s+=.15;if(l.filter(a=>mg(a)).length>1)s-=.1;
  for(const a of l.filter(a=>mios.includes(a))){const c=cuenta(a);s+=.22*Math.min(2,c.pega/100)}return s};
 const combos=[],T0=todos(0);(function va(i,l){if(l.length===4)return void combos.push(l);for(;i<T0.length;i++)va(i+1,[...l,T0[i]])})(0,[]);
 const puntos=combos.map(l=>({l,s:grupo(l)})).sort((a,b)=>b.s-a.s),actual=puntos.find(c=>mios.every(a=>c.l.includes(a))),mej=puntos[0],abre=mej&&puntos.length>1?mej.s-puntos.at(-1).s||1:1,hueco=actual&&mej?(mej.s-actual.s)/abre:0;
 let cuatro=null;
 if(mej&&actual&&puntos.length>1){
  const fuera=actual.l.filter(a=>!mej.l.includes(a)&&mios.includes(a)),dentro=mej.l.filter(a=>!actual.l.includes(a)),nota=hueco<.18||!fuera.length?'bien':hueco<.5?'regular':'mal';
  const mejorDe=a=>suyos.map(r=>({r,c:cruce.get(a+'-'+r)})).filter(x=>x.c.o).sort((a,b)=>b.c.n-a.c.n)[0],peorDe=a=>suyos.map(r=>({r,c:cruce.get(a+'-'+r)})).filter(x=>x.c.d).sort((a,b)=>a.c.n-b.c.n)[0];
  const razon=[];for(const a of nota==='bien'?[]:fuera){const c=cuenta(a),p=peorDe(a);razon.push(`${n(a)} ${c.pega<1?T_`no hizo daño`:T_`hizo ${pc(c.pega)} de daño`}${cae(a)?T_` y cayó en el turno ${cae(a).t}`:''}${p?T_`. Contra ${n(p.r)} estaba en desventaja: ${mov(p.c.d.k)} le hace ${rango(p.c.d.g)}`:''}.`)}
  for(const a of nota==='bien'?[]:dentro){const m=mejorDe(a);if(m)razon.push(T_`${n(a)} mejoraba el grupo: ${mv(a,m.c.o.k)} hace ${rango(m.c.o.g)} a ${n(m.r)}${m.c.v>0?T_` y es más rápido`:''}.`)}
  if(nota==='bien')for(const a of mios.map(a=>({a,m:mejorDe(a)})).filter(x=>x.m&&x.m.c.o.g.lo>=50).sort((x,z)=>z.m.c.n-x.m.c.n).slice(0,2))razon.push(T_`${n(a.a)} tenía ventaja contra ${n(a.m.r)}: ${mv(a.a,a.m.c.o.k)} le hace ${rango(a.m.c.o.g)}.`);
  cuatro={nota,puesto:puntos.indexOf(actual)+1,de:puntos.length,fuera,dentro,razon,vistos:mios.length}
 }
 // ---------- La próxima vez
 let plan=null;
 if(mej&&riv0.length){
  const usar=cuatro?.nota==='bien'?actual.l:mej.l,par=[];for(let i=0;i<usar.length;i++)for(let j=i+1;j<usar.length;j++){const l=[usar[i],usar[j]];let s=0;for(const r of riv0){const v=l.map(a=>cruce.get(a+'-'+r).n).sort((a,b)=>b-a);s+=.7*v[0]+.3*v[1]}for(const [k,x] of AYUDA)if(l.some(a=>set(a).m.includes(k)))s+=x;par.push({l,s})}
  const d=par.sort((a,b)=>b.s-a.s)[0].l,pasos=riv0.map(r=>{const o=d.map(a=>({a,c:cruce.get(a+'-'+r)})).filter(x=>x.c?.o).sort((a,b)=>b.c.o.g.lo-a.c.o.g.lo)[0];return o?{r,...o}:null}).filter(Boolean).sort((a,b)=>b.c.o.g.lo-a.c.o.g.lo).map(({r,a,c})=>T_`${n(r)}: ${mv(a,c.o.k)} de ${n(a)} hace ${rango(c.o.g)}${c.v>0?T_`, y actúas antes`:c.v<0?T_`, pero actúa antes que tú`:''}.`);
  const pro=riv0.filter(r=>de(r)[0]?.t===1&&esPro(de(r)[0].k));if(pro.length)pasos.push(T_`${y(pro.map(n))} se protegió en el turno 1: reparte los dos ataques.`);
  plan={delante:d,detras:usar.filter(a=>!d.includes(a)),pasos,igual:d.every(a=>yo0.includes(a))}
 }
 // Cambios en el equipo: solo con movimientos que pueda aprender y con su porcentaje
 const cambios=[],RARO=/^(hyperbeam|gigaimpact|focuspunch|solarbeam|solarblade|skyattack|dreameater|selfdestruct|explosion|lastresort|futuresight|steelbeam|mindblown|belch|fakeout|firstimpression|suckerpunch|thunderclap|upperhand|meteorbeam|electroshot|skullbash|razorwind|blastburn|frenzyplant|hydrocannon|rockwrecker|roaroftime|prismaticlaser|eternabeam|meteorassault|synchronoise|finalgambit|memento|fling|naturalgift|snore|bounce|fly|dig|dive|phantomforce|shadowforce|beakblast|shelltrap|spitup|poltergeist|bloodmoon|gigatonhammer|doomdesire|outrage|petaldance|thrash|ragingfury|struggle)$/;
 for(const r of tablaR.filter(x=>x.pega>=40||x.ko.length).slice(0,2)){
  const l=T0.map(a=>({a,c:cruce.get(a+'-'+r.w)})).filter(x=>x.c.o).sort((a,b)=>b.c.o.g.lo-a.c.o.g.lo),m=l[0],bajo=m?(m.c.o.g.lo+m.c.o.g.hi)/2:0;
  if(m&&bajo>=60){const usado=ms.some(e=>e.w===m.a&&e.k===m.c.o.k&&e.d?.some(d=>d[0]===r.w));if(!usado)cambios.push({w:m.a,txt:T_`Contra ${n(r.w)} ya tienes respuesta: ${mv(m.a,m.c.o.k)} de ${n(m.a)} hace ${rango(m.c.o.g)}${D.moves[m.c.o.k].q<85&&D.moves[m.c.o.k].q?T_` (acierta un ${D.moves[m.c.o.k].q} %)`:''}${mios.includes(m.a)?T_` y en esta partida no llegó a usarse contra él`:T_`, pero no salió al campo`}.`});continue}
  let b=null;for(const a of T0){const s=set(a);if(!(reg(a).rl||reg(a).pt))continue;for(const i of P[s.s].m){const k=D.mk[i],v=D.moves[k];if(!v||v.c==='-'||RARO.test(k)||s.m.includes(k)||v.q&&v.q<85)continue;const g=dano(a,r.w,k,null);if(g){const x=(g.lo+g.hi)/2;if(x>=55&&x>bajo+22&&(!b||x*(mios.includes(a)?1.15:1)>b.x))b={a,k,g,x:x*(mios.includes(a)?1.15:1)}}}}
  if(b&&!cambios.some(c=>c.w===b.a)){const s=set(b.a),cob=m=>todos(1).reduce((a,q)=>a+peso(q)*(mejor(b.a,q,null,m)?.g.hi||0),0),total=cob(s.m),q=s.m.filter(k=>!esPro(k)&&!ESTADO(k)&&k!=='fakeout').map(k=>({k,p:total-cob(s.m.filter(x=>x!==k))+(de(b.a).some(e=>e.k===k)?25:0)})).sort((a,b)=>a.p-b.p)[0];
   if(q)cambios.push({w:b.a,txt:T_`Nadie de tus seis le quita más de ${m?Math.ceil(m.c.o.g.hi):0} % a ${n(r.w)}. Si ${n(b.a)} cambia ${mov(q.k)} por ${mov(b.k)}, hace ${rango(b.g)}.`})}
 }
 for(const a of mios.filter(a=>reg(a).pt)){const k=por(a);if(k===null||k===undefined||k<10)continue;const s=set(a),v=vel(a),vr=vel(k);if(v>vr||s.p[5]>=32)continue;
  for(let p=s.p[5]+1;p<=32;p++)if(velo({...s,p:[...s.p.slice(0,5),p]},{},{bo:[0,0,0,0,0,0],mg:mg(a)?1:0})>vr){const f=p-s.p[5];if(f<=14){const de0=[0,2,4].sort((x,z)=>s.p[z]-s.p[x])[0];if(s.p[de0]>=f)cambios.push({w:a,txt:T_`${n(a)} se queda a ${uno(vr-v+1,T_`${vr-v+1} punto`,T_`${vr-v+1} puntos`)} de velocidad de ${n(k)}, que lo debilitó. Pasar ${uno(f,T_`${f} punto`,T_`${f} puntos`)} de ${[T_`PS`,'',T_`Defensa`,'',T_`Def. Esp.`][de0]} a Velocidad hace que ataque antes${reg(k).ic?'':T_` (si lleva el set más usado)`}.`})}break}}
 // ---------- Cifras del combate
 const activos=x=>[...x.T.a[0],...x.T.a[1].map(i=>i+10)],suma=l=>l.reduce((a,b)=>a+b,0),estadoDe=x=>activos(x).map(w=>({w,q:accionDe(x.T,x.t,w)}));
 const lectura=(()=>{const l=turnos.filter(x=>x.t>0).flatMap(estadoDe).filter(z=>['actua','sinleer'].includes(z.q));return {de:l.length,si:l.filter(z=>z.q==='actua').length}})();
 const fallado=e=>e.f||!e.d?.length&&e.x?.some(x=>x[1]==='e'),parado=e=>!!e.x?.some(x=>x[1]==='p');
 const ficha=w=>{const u=de(w),c=cuenta(w),mo=unicos(u.map(e=>e.k).filter(Boolean)).map(k=>({k,n:u.filter(e=>e.k===k).length}));return {...c,recibe:suma(ms.flatMap(e=>(e.d||[]).filter(d=>d[0]===w).map(d=>d[1]-d[2]))),cae:cae(w)?.t||0,campo:turnos.filter(x=>x.t>0&&(activos(x).includes(w)||x.ev.some(e=>e.w===w&&(e.q==='m'||e.q==='e')))).length,fallos:u.filter(fallado).length,parados:u.filter(parado).length,pro:u.filter(e=>esPro(e.k)).length,entra:ev.filter(e=>e.q==='e'&&e.w===w&&e.t>1).length,mo}};
 const cifras={yo:tablaY.map(x=>ficha(x.w)),riv:tablaR.map(x=>ficha(x.w))},porTurno=turnos.filter(x=>x.t>0).map(x=>({t:x.t,hace:suma(x.ev.filter(e=>e.q==='m'&&e.w<10).map(e=>quita(e,1))),recibe:suma(x.ev.filter(e=>e.q==='m'&&e.w>9).map(e=>quita(e,0)))}));
 const total={hace:suma(cifras.yo.map(x=>x.pega)),recibe:suma(cifras.riv.map(x=>x.pega)),ko:suyos.filter(cae).length,caen:mios.filter(cae).length};
 // Iniciativa: solo cuentan los cruces con la misma prioridad, los que decide la velocidad
 const cruces=turnos.flatMap(x=>{const m=ms.filter(e=>e.t===x.t&&e.k&&!e.ded);return m.filter(e=>e.w<10).flatMap(a=>m.filter(b=>b.w>9&&D.moves[b.k].r===D.moves[a.k].r&&!esPro(b.k)).map(b=>ms.indexOf(a)<ms.indexOf(b)))}),inicia={si:cruces.filter(Boolean).length,de:cruces.length};
 const entero=x=>estadoDe(x).every(z=>z.q!=='sinleer');
 // Cada protección mía: «para» si bloqueó algo, «vacia» si el rival fue a por el otro o no atacó. Con acciones sin leer no se juzga
 const protes=ms.filter(e=>e.w<10&&esPro(e.k)&&!e.f).map(e=>{const x=turnos.find(x=>x.t===e.t),a=ms.filter(z=>z.t===e.t&&z.w>9&&!ESTADO(z.k)),para=a.some(z=>z.x?.some(q=>q[0]===e.w&&q[1]==='p')||amplio(z.k,x?.T));return {w:e.w,t:e.t,q:para?'para':x&&entero(x)&&a.every(z=>z.d?.length||z.x?.length)?'vacia':''}});
 const golpesR=ms.filter(e=>e.w>9&&e.k).map(e=>({e,q:quita(e,0)})).filter(x=>x.q>0),fisico=suma(golpesR.filter(x=>D.moves[x.e.k].c==='P').map(x=>x.q)),especial=suma(golpesR.filter(x=>D.moves[x.e.k].c==='S').map(x=>x.q));
 // ---------- Turnos decisivos: donde más cambió la ventaja, y qué había mejor si los datos lo dicen
 const banca=T=>todos(0).filter(w=>mios.includes(w)&&!T.a[0].includes(w)&&psEn(T,w)>0&&(dorso.includes(w)||yo0.includes(w)));
 function alternativa(x){
  const f=F.filter(f=>f.tipo==='mal'&&f.t===x.t&&f.alt).sort((a,b)=>b.peso-a.peso)[0];if(f)return f.alt;
  const malos=x.ev.filter(e=>e.q==='m'&&e.w>9&&e.k&&quita(e,0)>=20).sort((a,b)=>quita(b,0)-quita(a,0));
  for(const e of malos){const ps=psEn(x.T,e.w);for(const a of x.T.a[0]){const b=mejor(a,e.w,x.T);if(b&&b.g.lo>=ps&&orden(a,e.w,x.t)>0&&!ms.some(m=>m.t===x.t&&m.w===a&&m.d?.some(d=>d[0]===e.w)))return T_`${mv(a,b.k)} de ${n(a)} debilitaba a ${n(e.w)} antes de que actuara (${rango(b.g)}).`}}
  for(const e of malos){const d=e.d.filter(d=>d[0]<10).sort((a,b)=>b[1]-b[2]-a[1]+a[2])[0],w=d[0];if(!x.T.a[0].includes(w))continue;
   const p=set(w).m.find(esPro);if(p&&!ms.some(m=>m.w===w&&esPro(m.k)&&(m.t===x.t-1||m.t===x.t))&&(reg(w).rl||es(reg(w),p)))return T_`${mov(p)} con ${n(w)} evitaba ${con(e)} de ${n(e.w)} (${pc(d[1]-d[2])}).`;
   const z=banca(x.T).map(b=>({b,g:dano(e.w,b,e.k,x.T)})).map(o=>({...o,v:o.g?(o.g.lo+o.g.hi)/2:0})).sort((a,b)=>a.v-b.v)[0];if(z&&z.v<=35&&z.v<(d[1]-d[2])*.6)return T_`Cambiar ${n(w)} por ${n(z.b)} reducía el golpe de ${n(e.w)} a ${z.g?rango(z.g):'0 %'}.`}
  return ''}
 const opciones=x=>x.T.a[0].flatMap(a=>x.T.a[1].map(i=>i+10).map(r=>({a,r,b:mejor(a,r,x.T),d:mejor(r,a,x.T,reg(r).v||[])||mejor(r,a,x.T),ps:psEn(x.T,r)}))).filter(o=>o.b||o.d);
 const claveT=[...turnos].filter(x=>x.t>0&&Math.abs(x.dif)>=.3).sort((a,b)=>Math.abs(b.dif)-Math.abs(a.dif)).slice(0,3).sort((a,b)=>a.t-b.t).map(x=>{const m=x.ev.filter(e=>e.q==='m'&&quita(e,ln(e.w)?0:1)>=8).sort((a,b)=>ms.indexOf(a)-ms.indexOf(b)),k=x.ev.filter(e=>e.q==='k'&&!m.some(z=>z.d.some(d=>d[0]===e.w&&!d[2])));
  return {t:x.t,dif:x.dif,van:x.van,hechos:[...m.map(accion),...k.map(e=>T_`${n(e.w)} cayó`)],alt:x.dif<0?alternativa(x):'',op:x.dif<0?opciones(x):[]}});
 // ---------- Claves para mejorar: de 3 a 5, cada una con la cifra de la que sale
 const claves=[],clv=(peso,titulo,txt,tag='')=>claves.push({peso,titulo,txt,tag});
 {const tengo=(...k)=>todos(0).flatMap(w=>set(w).m.filter(m=>k.includes(m)).map(m=>del(mov(m),n(w)))),inti=todos(0).filter(w=>set(w).a==='intimidate').map(n);
  for(const w of mios){const p=protes.filter(x=>x.w===w),v=p.filter(x=>x.q==='vacia');if(v.length&&(v.length>1||p.length===1))clv(38+v.length*16,'Protección desperdiciada',T_`Protegiste con ${n(w)} en ${v.length} de ${uno(p.length,T_`${p.length} turno`,T_`${p.length} turnos`)} en los que el rival no lo atacó (T${v.map(x=>x.t).join(', T')}). Valora atacar o cambiar.`,'pro')}
  const tp=fisico+especial,f=fisico>=especial,parte=tp?Math.round(Math.max(fisico,especial)/tp*100):0;
  if(tp>=100&&parte>=60){const res=f?[...tengo('reflect','auroraveil','willowisp'),...(inti.length?[T_`Intimidación de ${y(inti)}`]:[])]:tengo('lightscreen','auroraveil','snarl');clv(48+(parte-60)/2,f?'Daño físico recibido':'Daño especial recibido',`${f?T_`El ${parte} % del daño recibido fue físico.`:T_`El ${parte} % del daño recibido fue especial.`} ${res.length?T_`En tu equipo lo reduce ${y(res.slice(0,2))}.`:f?T_`Considera Reflejo, Intimidación o quemar al atacante.`:T_`Considera Pantalla de Luz, Chaleco Asalto o más puntos en Def. Esp.`}`,'dan')}
  if(inicia.de>=4&&inicia.si/inicia.de<=.4){const v=tengo('tailwind','trickroom','icywind','electroweb');clv(60,'Control de velocidad',T_`Actuaste después en ${inicia.de-inicia.si} de ${inicia.de} cruces de velocidad. ${v.length?T_`Control de velocidad disponible: ${y(v.slice(0,3))}.`:T_`Tu equipo no tiene control de velocidad: valora Viento Afín, Espacio Raro o Viento Hielo.`}`,'vel')}
  const at=ms.filter(e=>e.w<10&&e.k&&!ESTADO(e.k)),pa=at.filter(parado);if(pa.length>1||at.length<7&&pa.length)clv(34+pa.length*10,'Ataques contra Protección',T_`${pa.length} de tus ${at.length} ataques ${uno(pa.length,T_`chocó`,T_`chocaron`)} con una protección (T${unicos(pa.map(e=>e.t)).join(', T')}). Cuando un rival esté amenazado de KO, dirige uno de los dos ataques a su compañero.`,'pro');
  const fa=at.filter(fallado);if(fa.length&&fa.some(e=>D.moves[e.k].q&&(D.moves[e.k].q<90||fa.length>1&&D.moves[e.k].q<100))){const k=unicos(fa.map(e=>e.k));clv(26+fa.length*9,'Precisión',T_`Fallaste ${fa.length} de ${at.length} ataques (${y(k.map(k=>`${mov(k)}, ${D.moves[k].q||100} %`))}). Si el turno es decisivo, prioriza un ataque con más precisión.`,'pre')}
  const resto=F.filter(f=>f.tipo==='mal'&&f.peso>=90).sort((a,b)=>b.peso-a.peso)[0];if(resto)clv(82,'Remate que faltó',resto.txt,'rem');
  if(ver&&total.recibe>=80&&ver.pega/total.recibe>=.45){const o=todos(0).map(a=>({a,c:cruce.get(a+'-'+ver.w)})).filter(x=>x.c.o).sort((a,b)=>(b.c.o.g.lo+(mios.includes(b.a)?20:0))-(a.c.o.g.lo+(mios.includes(a.a)?20:0)))[0];clv(58,'Amenaza principal',T_`${n(ver.w)} hizo el ${Math.round(ver.pega/total.recibe*100)} % del daño recibido. ${o?T_`Mejor respuesta: ${mv(o.a,o.c.o.k)} de ${n(o.a)} (${rango(o.c.o.g)}).`:T_`Ninguno de tus seis le hace daño: valora un cambio en el equipo.`}`,'ame')}
  const caro=F.filter(f=>f.tipo==='mal'&&f.cl==='cambio').sort((a,b)=>b.peso-a.peso)[0];if(caro)clv(52,'Cambio costoso',T_`${caro.hecho} Entra con protección del compañero o tras un KO.`,'cam');
  const mega=F.find(f=>f.cl==='mega');if(mega)clv(46,'Megaevolución',mega.hecho+T_` Úsala en el primer turno en que ataque.`,'meg');
  const floj=F.filter(f=>f.tipo==='mal'&&f.cl==='flojo').sort((a,b)=>b.peso-a.peso)[0];if(floj)clv(50,'Elección de ataque',T_`Turno ${floj.t}: ${floj.txt}`,'dan');
  if(cuatro&&cuatro.nota!=='bien'&&cuatro.dentro.length)clv(44,'Selección de los cuatro',T_`${y(cuatro.dentro.map(n))} por ${y(cuatro.fuera.map(n))} mejoraba los cruces contra este equipo.`,'sel');
  // Con pocos fallos claros, lo siguiente que más se nota
  const sinLeer=w=>turnos.filter(x=>x.t>0&&activos(x).includes(w)&&accionDe(x.T,x.t,w)==='sinleer').length,poco=cifras.yo.filter(x=>x.campo>=3&&x.usos&&sinLeer(x.w)<2).sort((a,b)=>a.pega/a.campo-b.pega/b.campo)[0];if(poco&&poco.pega<50&&poco.pega/poco.campo<15)clv(20,'Aportación baja',T_`${n(poco.w)} hizo ${pc(poco.pega)} de daño en ${poco.campo} turnos en el campo. Comprueba que su apoyo compensa ese hueco.`,'dan');
  if(R.res==='G'&&(!total.caen||total.recibe<80))clv(8,'Plan que repetir',T_`Solo recibiste ${pc(total.recibe)} de daño. Repite esta salida contra equipos parecidos.`,'ok');
  const bt=[...porTurno].sort((a,b)=>b.hace-a.hace)[0];if(bt?.hace>30)clv(6,'Mejor turno',T_`El turno ${bt.t} concentró ${pc(bt.hace)} de los ${pc(total.hace)} de daño. Busca esa misma posición antes en el combate.`,'ok');
  const pt=[...porTurno].sort((a,b)=>b.recibe-a.recibe)[0];if(pt?.recibe>30)clv(7,'Turno más caro',T_`En el turno ${pt.t} recibiste ${pc(pt.recibe)} de daño, el máximo del combate. Antes de ese turno, valora proteger o cambiar.`,'pro');
  if(plan)clv(5,'Salida recomendada',T_`Contra este equipo: ${y(plan.delante.map(n))} de salida${plan.detras.length?T_` y ${y(plan.detras.map(n))} detrás`:''}.`,'sel')}
 claves.sort((a,b)=>b.peso-a.peso);const fuertes=claves.filter(c=>c.peso>=20).length;claves.splice(Math.max(3,Math.min(5,fuertes)));
 // ---------- Resumen
 const quedan=mios.filter(w=>psEn(tu.at(-1),w)>0&&!cae(w)).length+(4-mios.length),quedanR=suyos.filter(w=>psEn(tu.at(-1),w)>0&&!cae(w)).length+(4-suyos.length),resumen=[];
 const min=Math.min(...turnos.map(x=>x.van),0),dTurnos=uno(ult,T_`${ult} turno`,T_`${ult} turnos`);
 if(R.res==='G')resumen.push(R.ret?T_`Victoria en ${dTurnos} por retirada del rival.`:T_`Victoria en ${dTurnos} con ${quedan} de 4 Pokémon en pie.`,min<-.6?T_`Remontada: llegaste a ir en desventaja.`:'');
 else if(R.res==='P')resumen.push(R.ret?T_`Derrota en ${dTurnos} por retirada, con ${quedanR} Pokémon rivales en pie.`:T_`Derrota en ${dTurnos}. Al rival le quedaban ${quedanR} Pokémon.`);else resumen.push(T_`Combate de ${dTurnos} sin resultado leído.`);
 if(clave)resumen.push(T_`Mayor aportación: ${n(clave.w)} (${pc(clave.pega)} de daño${clave.ko.length?`, ${clave.ko.length} KO`:''}).`);
 if(ver)resumen.push(T_`Mayor amenaza: ${n(ver.w)} (${pc(ver.pega)}${ver.ko.length?`, ${ver.ko.length} KO`:''}).`);
 const buena=suerte.filter(s=>s.mia),mala=suerte.filter(s=>!s.mia),sb=buena.reduce((a,s)=>a+s.peso,0),sm=mala.reduce((a,s)=>a+s.peso,0);
 if(R.res==='G'&&sb>sm+70)resumen.push(T_`El azar te favoreció: revisa los fallos del rival antes de repetir el plan.`);if(R.res==='P'&&sm>sb+90)resumen.push(T_`El azar fue en contra y pesó en el resultado.`);
 // Veredicto: en qué fase se decidió, como lo diría un entrenador. Una sola frase
 const veredicto=(()=>{
  const fase=(a,b)=>porTurno.filter(x=>x.t>=a&&x.t<=b).reduce((s,x)=>({h:s.h+x.hace,r:s.r+x.recibe}),{h:0,r:0}),sal=fase(1,2),giro=[...claveT].sort((a,b)=>Math.abs(b.dif)-Math.abs(a.dif))[0];
  if(R.res==='P'&&sm>sb+90)return T_`El azar pesó en contra: revisa el plan, pero no lo tires por este resultado.`;
  if(R.res==='G'&&sb>sm+70)return T_`Ganaste con ayuda del azar: el plan necesita ajustes antes de repetirlo.`;
  if(sal.r-sal.h>=60)return R.res==='G'?T_`Remontada: perdiste la salida (en T1–T2 recibiste ${pc(sal.r)} y quitaste ${pc(sal.h)}), pero le diste la vuelta.`:T_`La partida se torció en la salida: en T1–T2 recibiste ${pc(sal.r)} y quitaste ${pc(sal.h)}.`;
  if(sal.h-sal.r>=60)return R.res==='P'?T_`Ganaste la salida (en T1–T2 quitaste ${pc(sal.h)} y recibiste ${pc(sal.r)}), pero se te escapó después.`:T_`Ganaste la salida: en T1–T2 quitaste ${pc(sal.h)} y recibiste ${pc(sal.r)}.`;
  if(giro)return giro.dif>0?T_`El punto de inflexión fue el turno ${giro.t}: ahí tomaste ventaja.`:T_`El punto de inflexión fue el turno ${giro.t}: ahí perdiste la ventaja.`;
  return R.res==='G'?T_`Victoria controlada, sin un turno que la cambiara.`:R.res==='P'?T_`Derrota sin un turno decisivo: el rival sumó ventaja poco a poco.`:'';
 })();
 // ---------- Turno a turno
 const CL={Sun:T_`sol`,Rain:T_`lluvia`,Sand:T_`tormenta de arena`,Snow:T_`nieve`,Grassy:T_`Campo de Hierba`,Electric:T_`Campo Eléctrico`,Psychic:T_`Campo Psíquico`,Misty:T_`Campo de Niebla`},ES=['',T_`Ataque`,T_`Defensa`,T_`At. Esp.`,T_`Def. Esp.`,T_`Velocidad`];
 const linea=e=>{
  if(e.q==='m'){const d=(e.d||[]).map(d=>({w:d[0],de:d[1],a:d[2],ap:d[3]})),x=(e.x||[]).map(([w,q])=>({w,q}));return {w:e.w,k:e.k,txt:e.k?mov(e.k):T_`Ataque sin leer`,ok:e.w>9&&!!e.k&&!e.ded,ded:!!e.ded,crit:!!e.c,falla:!!e.f,d,x}}
  if(e.q==='e')return e.t<2&&(yo0.includes(e.w)||riv0.includes(e.w))?null:{w:e.w,nota:T_`entra`};if(e.q==='g')return {w:e.w,nota:T_`megaevoluciona`};
  if(e.q==='o')return {w:e.w,nota:e.f?T_`pierde ${obj(e.i)}`:obj(e.i)};if(e.q==='s'&&e.st)return {w:e.w,nota:({par:T_`queda paralizado`,brn:T_`se quema`,psn:T_`se envenena`,tox:T_`queda gravemente envenenado`,slp:T_`se duerme`,frz:T_`se congela`})[e.st]};
  if(e.q==='c')return {nota:e.f?T_`Se acaba ${CL[e.v]}`:T_`Empieza ${CL[e.v]}`};if(e.q==='r')return {w:e.w,nota:T_`retrocede y pierde el turno`};
  if(e.q==='b'&&Math.abs(e.x))return {w:e.w,nota:`${e.x>0?'+':'−'}${Math.abs(e.x)} ${ES[e.s]}`};
  if(e.q==='k'&&!ms.some(m=>m.t===e.t&&m.d?.some(d=>d[0]===e.w&&!d[2])))return {w:e.w,nota:T_`cae`};
  if(e.q==='h'&&Math.abs(e.de-e.a)>=4)return {w:e.w,nota:e.a>e.de?T_`recupera ${pc(e.a-e.de)}`:T_`pierde ${pc(e.de-e.a)}`};return null};
 const paso=[{t:0,l:ev.filter(e=>e.t===0&&e.q!=='e').map(linea).filter(Boolean)},...turnos.map(x=>({t:x.t,l:[...x.ev.map(linea).filter(Boolean),...(x.t>0?estadoDe(x).filter(z=>z.q==='sinleer').map(z=>({w:z.w,sl:1,nota:T_`acción sin leer`})):[])],van:x.van,dif:x.dif}))].map(x=>{const v=new Set;return {...x,l:x.l.filter(z=>{if(!z.nota)return true;const c=z.w+z.nota;if(v.has(c))return false;v.add(c);return true})}}).filter(x=>x.l.length);
 F.sort((a,b)=>b.peso-a.peso);const usados=new Set,saca=(tipo,max)=>F.filter(f=>f.tipo===tipo).filter(f=>{const c=f.t+f.txt.slice(0,46);if(usados.has(c))return false;usados.add(c);return true}).slice(0,max);
 const conf=suyos.reduce((a,w)=>a+(reg(w).v?.length||0),0),fiable=[...(lectura.de?[T_`${lectura.si} de ${lectura.de} acciones leídas (${Math.round(lectura.si/lectura.de*100)} %)`]:[]),uno(conf,T_`${conf} movimiento rival confirmado ✓`,T_`${conf} movimientos rivales confirmados ✓`),...(R.yo.some(r=>r?.dp)?R.yo.filter(r=>r?.dp).map(r=>T_`${nom(r.s)}: el juego marca ${r.dp[0]} PS y tu equipo guardado, ${r.dp[1]}; actualízalo en Mi equipo`):[mios.some(w=>!reg(w).pt&&!reg(w).p?.some(Boolean))?T_`faltan puntos en tu equipo guardado`:mios.some(w=>!reg(w).pt)?T_`revisa en Mi equipo los puntos de ${y(mios.filter(w=>!reg(w).pt).map(n))}: los PS del juego no coincidían`:T_`con tus puntos reales`]),T_`los puntos del rival son estimados`];
 return {R,resumen:resumen.filter(Boolean),veredicto,mvp:clave,amenaza:ver,ult,quedan,quedanR,kos:ev.filter(e=>e.q==='k').map(e=>({t:e.t,w:e.w})),yo0,riv0,dorso,mios,suyos,cifras,total,porTurno,inicia,protes,lectura,claveT,claves,mal:saca('mal',4),bien:saca('bien',3).filter((f,i)=>f.peso>30||!i),suerte:suerte.filter(s=>s.peso>=20).slice(0,3),cuatro,plan,cambios:cambios.slice(0,3),paso,fiable,n,mv}
}
