// Análisis de una partida guardada por el panel o sacada de una grabación. Todo sale de reglas y de la calculadora: no usa IA.
// Cada Pokémon es un número: 0-5 los míos y 10-15 los del rival. Los porcentajes son de su vida total.
function analizaPartida(R,{D,P,golpe,velo,stat,forma,elegido4,nom,mov,obj,tipo}){
 const ln=w=>w>9?1:0,mv=(w,k)=>mov(k)+(w<10&&!R.yo[w]?.rl&&!R.yo[w]?.v.includes(k)?' (si lo lleva)':''),reg=w=>ln(w)?R.riv[w-10]:R.yo[w],n=w=>nom(reg(w)?.s)+(w>9&&R.yo.some(r=>r?.s===reg(w)?.s)?' rival':''),pc=v=>Math.round(v)+'\u00a0%',rango=g=>`${Math.floor(g.lo)}–${Math.ceil(g.hi)}\u00a0%`;
 const y=l=>l.length<2?l[0]||'':l.slice(0,-1).join(', ')+(/^h?i(?!e)/i.test(l.at(-1))?' e ':' y ')+l.at(-1),uno=(k,a,b)=>k===1?a:b,unicos=l=>[...new Set(l)];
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
  const c=[a,d,k,T?.t,JSON.stringify(mas)].join();if(memo.has(c))return memo.get(c);
  const q=w=>T&&sinObj(w,T.t)?{...set(w),i:''}:set(w),viv=T?T.a[ln(d)].length:2;
  const g=golpe(q(a),q(d),k,T?{w:T.w||undefined,t:T.c||undefined,sg:amplio(k,T)&&viv===1,A:{...lado(T,a),...mas},B:lado(T,d,1)}:{A:{mg:mas.mg??1},B:{mg:1}});const z=g?.hi?g:null;memo.set(c,z);return z
 }
 const mejor=(a,d,T,ms=set(a).m)=>ms.filter(k=>!ESTADO(k)&&!(k==='fakeout'||k==='firstimpression')).map(k=>({k,g:dano(a,d,k,T)})).filter(x=>x.g).sort((a,b)=>b.g.lo+b.g.hi-a.g.lo-a.g.hi)[0];
 // Un golpe que se vio pero cuyo mensaje no se leyó: si solo pudo ser de uno, se le apunta
 for(const e of ev)if(e.q==='h'&&e.de-e.a>=12){
  const T=ini(e.t),c=T.a[1-ln(e.w)].map(i=>i+(ln(e.w)?0:10)).filter(w=>!ev.some(x=>x.t===e.t&&x.q==='m'&&x.w===w)&&!ev.some(x=>x.t===e.t&&x.q==='k'&&x.w===w&&ev.indexOf(x)<ev.indexOf(e)));if(c.length!==1)continue;
  const v=set(c[0]).m.map(k=>({k,g:dano(c[0],e.w,k,T)})).filter(({g})=>g&&(e.a?g.lo-5<=e.de-e.a&&g.hi+5>=e.de-e.a:g.hi>=e.de-3)).sort((a,b)=>b.g.hi-a.g.hi);
  Object.assign(e,{q:'m',k:v[0]?.k||'',d:[[e.w,e.de,e.a]],ded:1,w:c[0]})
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
 const golpeTxt=(e,d)=>{const q=d[1]-d[2];return d[2]===0?`tumbó a ${n(d[0])}${d[1]<99?` (le quedaba un ${pc(d[1])})`:' de un golpe'}`:`le quitó ${pc(q)} a ${n(d[0])}`},con=e=>e.k?mov(e.k):'un golpe que no se llegó a leer';
 const accion=e=>`${n(e.w)} con ${con(e)} ${y((e.d||[]).filter(d=>ln(d[0])!==ln(e.w)).map(d=>golpeTxt(e,d)))}`;
 const F=[],pon=(tipo,peso,t,txt)=>F.push({tipo,peso,t,txt}),orden=(a,b,t)=>{const l=ms.filter(e=>e.t===t).map(e=>e.w),i=l.indexOf(a),j=l.indexOf(b);return i<0||j<0?0:i<j?1:-1};
 const hizo=(w,t)=>ms.filter(e=>e.w===w&&e.t>=t),estragos=(w,t)=>{const l=hizo(w,t).filter(e=>quita(e,0)>0);return {quita:l.reduce((a,e)=>a+quita(e,0),0),ko:mios.filter(m=>por(m)===w&&cae(m).t>=t)}};
 const dichos=new Set;
 for(const {t,T,ev:E} of turnos){
  const act=T.a[0],rv=T.a[1].map(i=>i+10),mm=E.filter(e=>e.q==='m');
  // Un rival tocado al que nadie remató y que luego hizo daño
  for(const r of rv){
   const ps=psEn(T,r),c='resto'+r;if(ps>40||ps<=0||dichos.has(c)||cae(r)?.t===t)continue;const x=estragos(r,t);if(x.quita<30&&!x.ko.length)continue;
   if(mm.some(e=>e.w<10&&(e.d?.some(d=>d[0]===r)||e.x?.some(z=>z[0]===r&&z[1]!=='n'))))continue;dichos.add(c);
   const op=act.map(a=>({a,b:mejor(a,r,T)})).filter(o=>o.b&&o.b.g.lo>=ps).sort((a,b)=>b.b.g.lo-a.b.g.lo)[0],dentro=op&&E.some(e=>e.q==='m'&&e.w===op.a),fue=E.find(e=>e.q==='m'&&e.w===op?.a),otro=op&&!dentro&&!E.some(e=>e.q==='k'&&e.w===op.a)&&E.find(e=>e.q==='e'&&e.w<10&&e.w!==op.a&&E.indexOf(e)<E.findIndex(x=>x.q==='m'));
   pon('mal',90+x.ko.length*25,t,`${n(r)} empezó el turno ${t} con solo un ${pc(ps)} y nadie lo remató. Después ${x.ko.length?`tumbó a ${y(x.ko.map(n))}`:`te quitó ${pc(x.quita)} de vida`}. `+(op?`${mv(op.a,op.b.k)} de ${n(op.a)} lo tumbaba seguro (${rango(op.b.g)})${dentro?` y elegiste ${con(fue)}`:otro?`, y en ese turno lo cambiaste por ${n(otro.w)}`:', pero ese turno no llegó a atacar'}.`:'Con los dos que tenías delante no había un remate seguro: ahí valía la pena cambiar o protegerse.'))
  }
  for(const e of mm.filter(e=>e.w<10)){
   // Sin efecto
   for(const [r] of (e.x||[]).filter(z=>z[1]==='n'&&z[0]>9)){const b=mejor(e.w,r,T,set(e.w).m.filter(k=>k!==e.k)),x=ms.find(z=>z.t===t&&z.w===r&&quita(z,0)>0),otro=(e.d||[]).find(d=>d[0]>9);
    pon('mal',(x?70:40)-(otro?10:0),t,`En el turno ${t} usaste ${con(e)} con ${n(e.w)} y a ${n(r)} no le hace nada (es ${y(tipo(reg(r).s))}).${otro?` Solo le dio a ${n(otro[0])} (${pc(otro[1]-otro[2])}).`:''}${x?` ${n(r)} respondió con ${con(x)} y ${y(x.d.filter(d=>d[0]<10).map(d=>golpeTxt(x,d)))}.`:''}${b&&b.g.hi>15?` ${mv(e.w,b.k)} le quitaba ${rango(b.g)}.`:''}`)}
   // Un ataque flojo teniendo otro mucho mejor contra el mismo rival
   const d=e.d?.length===1&&e.d[0][0]>9&&!e.ded&&!amplio(e.k,T)?e.d[0]:null;
   if(d&&d[2]>0&&e.k!=='fakeout'&&e.k!=='knockoff'){const b=mejor(e.w,d[0],T,set(e.w).m.filter(k=>k!==e.k)),q=d[1]-d[2];if(b&&b.g.lo>q*1.5&&b.g.lo-q>15)pon('mal',(b.g.lo>=d[1]?65:35),t,`En el turno ${t}, ${con(e)} de ${n(e.w)} le quitó ${pc(q)} a ${n(d[0])}. ${mv(e.w,b.k)} le quitaba ${rango(b.g)}${b.g.lo>=d[1]?' y lo tumbaba':''}.`)}
   // Golpes que tumban de una vez
   for(const d of (e.d||[]).filter(d=>d[0]>9&&d[2]===0))pon('bien',d[1]>60?60:38,t,`${e.ded&&e.k?`Parece que ${con(e)}`:con(e)[0].toUpperCase()+con(e).slice(1)} de ${n(e.w)} tumbó a ${n(d[0])} en el turno ${t}${d[1]>98?' desde la vida completa':` cuando le quedaba un ${pc(d[1])}`}${orden(e.w,d[0],t)===0&&ms.every(z=>z.w!==d[0]||z.t!==t)?', antes de que pudiera atacar':''}.`)
  }
  // Cambiar y que el que entra se lleve el golpe
  for(const e of E.filter(e=>e.q==='e'&&e.w<10&&!act.includes(e.w)&&E.indexOf(e)<E.findIndex(x=>x.q==='m'))){const l=mm.filter(z=>z.w>9).flatMap(z=>(z.d||[]).filter(d=>d[0]===e.w).map(d=>[z,d])),q=l.reduce((a,[,d])=>a+d[1]-d[2],0);
   if(q>=45)pon('mal',cae(e.w)?.t===t?75:45,t,`Meter a ${n(e.w)} en el turno ${t} salió caro: entró y perdió ${pc(q)} con ${y(l.map(([z])=>`${con(z)} de ${n(z.w)}`))}${cae(e.w)?.t===t?'. Cayó sin atacar':''}.`);
   else if(!mm.some(z=>z.w>9&&z.d?.some(d=>d[0]===e.w)))pon('bien',22,t,`El cambio a ${n(e.w)} del turno ${t} salió limpio: entró sin perder vida.`)}
  // Pudo protegerse
  for(const a of act){const k=E.find(e=>e.q==='k'&&e.w===a);if(!k||dichos.has('pro'+a)||E.some(e=>e.q==='m'&&e.w===a)||E.some(e=>e.q==='e'&&e.w===a))continue;const pr=set(a).m.find(esPro);if(!pr||!(reg(a).rl||es(reg(a),pr))||ms.some(e=>e.w===a&&e.t===t-1&&esPro(e.k)))continue;dichos.add('pro'+a);
   pon('mal',psEn(T,a)<60?50:40,t,`${n(a)} cayó en el turno ${t} antes de moverse, con un ${pc(psEn(T,a))} al empezar. Lleva ${mov(pr)} y en ese turno no salió: le habría dado un turno más a ${n(act.find(b=>b!==a)??a)}.`)}
 }
 // Protecciones del rival en las que se perdió un ataque
 for(const r of suyos){const l=ms.filter(e=>e.w<10&&e.x?.some(z=>z[0]===r&&z[1]==='p'));if(l.length){const t=unicos(l.map(e=>e.t)),pr=de(r).filter(e=>esPro(e.k)).length;pon('mal',22+t.length*14,t[0],`${n(r)} se protegió de ${y(l.map(e=>`${con(e)} (turno ${e.t})`))}. ${t.length>1?'Repite la jugada: cuando vuelva a tener motivos para taparse, pega al otro.':pr===1&&de(r)[0]?.k&&esPro(de(r)[0].k)?`Fue lo primero que hizo al salir, algo normal en un Pokémon que quieres tumbar pronto.`:'Si ya sabes que lleva protección, reparte los dos ataques.'}`)}}
 // Suerte: se cuenta con lo que habría quitado el golpe
 const suerte=[];
 for(const e of ms){const T=ini(e.t);
  for(const [w,q] of e.x||[])if(q==='e'&&ln(w)!==ln(e.w)){const g=e.k&&dano(e.w,w,e.k,T),ac=D.moves[e.k]?.q;if(!g||g.hi<12)continue;const mata=g.lo>=psEn(T,w);suerte.push({mia:w<10,peso:Math.min(100,(g.lo+g.hi)/2)+(mata?30:0),t:e.t,txt:`${con(e)} de ${n(e.w)} falló contra ${n(w)} en el turno ${e.t}${ac&&ac<100?` (acierta un ${ac} %)`:''}: le habría quitado ${rango(g)}${mata?' y lo tumbaba':''}`})}
  for(const w0 of e.c||[]){const w=w0<0?e.d?.[0]?.[0]:w0,d=e.d?.find(d=>d[0]===w);if(!d||!e.k)continue;const g=dano(e.w,w,e.k,T);suerte.push({mia:w>9,peso:d[1]-d[2],t:e.t,txt:`${con(e)} de ${n(e.w)} fue crítico contra ${n(w)} en el turno ${e.t} y le quitó ${pc(d[1]-d[2])}${g?` (lo normal es ${rango(g)})`:''}`})}}
 suerte.sort((a,b)=>b.peso-a.peso);
 // Mega sin usar
 const mg=w=>{const r=reg(w);return D.mons.find(m=>m.of===r?.s&&m.st&&m.st===set(w).i)},usaMega=k=>todos(k).find(w=>tu.at(-1).mg?.includes(w));
 if(usaMega(0)===undefined){const a=mios.find(w=>mg(w)&&(reg(w).rl||reg(w).pt)&&de(w).length);if(a!==undefined)pon('mal',35,cae(a)?.t||ult,`${n(a)} llevaba su megapiedra, atacó ${de(a).length} ${uno(de(a).length,'vez','veces')} y no llegó a megaevolucionar.`)}
 // Control de velocidad
 const VEL=['tailwind','trickroom','icywind','electroweb','thunderwave','stringshot','scaryface','cottonspore'],cv=k=>ms.filter(e=>ln(e.w)===k&&VEL.includes(e.k)),antes1=(a,b)=>{let x=0,z=0;for(let t=a;t<=b;t++)for(const e of ms.filter(e=>e.t===t&&e.w>9&&!esPro(e.k)&&D.moves[e.k]?.r===0))for(const f of ms.filter(f=>f.t===t&&f.w<10&&D.moves[f.k]?.r===0)){z++;if(ms.indexOf(e)<ms.indexOf(f))x++}for(let t=a;t<=b;t++)for(const w of mios){const k=cae(w);if(k?.t===t&&!ms.some(e=>e.t===t&&e.w===w)){x++;z++}}return [x,z]};
 for(const e of cv(1).slice(0,1)){const [x,z]=antes1(e.t+1,Math.min(ult,e.t+(e.k==='trickroom'?4:3))),resp=todos(0).flatMap(w=>set(w).m.filter(k=>VEL.includes(k)||k==='taunt').map(k=>`${mov(k)} de ${n(w)}`)).slice(0,2);
  if(z&&x/z>.5)pon('mal',40+x*8,e.t,`${mov(e.k)} de ${n(e.w)} (turno ${e.t}) te quitó la iniciativa: mientras duró, el rival se movió antes en ${x} de ${z} ${uno(z,'cruce','cruces')}. ${resp.length?`En tu equipo lo ${uno(resp.length,'contesta','contestan')} ${y(resp)}.`:'En tu equipo no hay nada que lo conteste: ni Viento Afín, ni Espacio Raro, ni Mofa.'}`)}
 for(const e of cv(0).filter(e=>e.k==='tailwind'||e.k==='trickroom').slice(0,1)){const h=ms.filter(x=>x.w<10&&x.t>=e.t&&x.t<e.t+(e.k==='trickroom'?5:4)),q=h.reduce((a,x)=>a+quita(x,1),0);pon(q>=90?'bien':'mal',q>=90?45:30,e.t,q>=90?`Aprovechaste ${mov(e.k)} de ${n(e.w)}: mientras duró hiciste ${pc(q)} de daño en total.`:`${mov(e.k)} de ${n(e.w)} (turno ${e.t}) no se aprovechó: mientras duró solo hiciste ${pc(q)} de daño en total.`)}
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
  const razon=[];for(const a of nota==='bien'?[]:fuera){const c=cuenta(a),p=peorDe(a);razon.push(`${n(a)} ${c.pega<1?'no llegó a quitar vida':`hizo ${pc(c.pega)} de daño`}${cae(a)?` y cayó en el turno ${cae(a).t}`:''}${p?`. Contra ${n(p.r)} lo tenía mal: ${mov(p.c.d.k)} le quita ${rango(p.c.d.g)}`:''}.`)}
  for(const a of nota==='bien'?[]:dentro){const m=mejorDe(a);if(m)razon.push(`${n(a)} encajaba mejor: ${mv(a,m.c.o.k)} le quita ${rango(m.c.o.g)} a ${n(m.r)}${m.c.v>0?' y corre más':''}.`)}
  if(nota==='bien')for(const a of mios.map(a=>({a,m:mejorDe(a)})).filter(x=>x.m&&x.m.c.o.g.lo>=50).sort((x,z)=>z.m.c.n-x.m.c.n).slice(0,2))razon.push(`${n(a.a)} tenía buen cruce con ${n(a.m.r)}: ${mv(a.a,a.m.c.o.k)} le quita ${rango(a.m.c.o.g)}.`);
  cuatro={nota,puesto:puntos.indexOf(actual)+1,de:puntos.length,fuera,dentro,razon,vistos:mios.length}
 }
 // ---------- La próxima vez
 let plan=null;
 if(mej&&riv0.length){
  const usar=cuatro?.nota==='bien'?actual.l:mej.l,par=[];for(let i=0;i<usar.length;i++)for(let j=i+1;j<usar.length;j++){const l=[usar[i],usar[j]];let s=0;for(const r of riv0){const v=l.map(a=>cruce.get(a+'-'+r).n).sort((a,b)=>b-a);s+=.7*v[0]+.3*v[1]}for(const [k,x] of AYUDA)if(l.some(a=>set(a).m.includes(k)))s+=x;par.push({l,s})}
  const d=par.sort((a,b)=>b.s-a.s)[0].l,pasos=riv0.map(r=>{const o=d.map(a=>({a,c:cruce.get(a+'-'+r)})).filter(x=>x.c?.o).sort((a,b)=>b.c.o.g.lo-a.c.o.g.lo)[0];return o?{r,...o}:null}).filter(Boolean).sort((a,b)=>b.c.o.g.lo-a.c.o.g.lo).map(({r,a,c})=>`${n(r)}: ${mv(a,c.o.k)} de ${n(a)} le quita ${rango(c.o.g)}${c.v>0?', y atacas antes':c.v<0?', aunque se mueve antes que tú':''}.`);
  const pro=riv0.filter(r=>de(r)[0]?.t===1&&esPro(de(r)[0].k));if(pro.length)pasos.push(`${y(pro.map(n))} se protegió en el turno 1: reparte los ataques en vez de ir los dos a por él.`);
  plan={delante:d,detras:usar.filter(a=>!d.includes(a)),pasos,igual:d.every(a=>yo0.includes(a))}
 }
 // Cambios en el equipo: solo con movimientos que pueda aprender y con su porcentaje
 const cambios=[],RARO=/^(hyperbeam|gigaimpact|focuspunch|solarbeam|solarblade|skyattack|dreameater|selfdestruct|explosion|lastresort|futuresight|steelbeam|mindblown|belch|fakeout|firstimpression|suckerpunch|thunderclap|upperhand|meteorbeam|electroshot|skullbash|razorwind|blastburn|frenzyplant|hydrocannon|rockwrecker|roaroftime|prismaticlaser|eternabeam|meteorassault|synchronoise|finalgambit|memento|fling|naturalgift|snore|bounce|fly|dig|dive|phantomforce|shadowforce|beakblast|shelltrap|spitup|poltergeist|bloodmoon|gigatonhammer|doomdesire|outrage|petaldance|thrash|ragingfury|struggle)$/;
 for(const r of tablaR.filter(x=>x.pega>=40||x.ko.length).slice(0,2)){
  const l=T0.map(a=>({a,c:cruce.get(a+'-'+r.w)})).filter(x=>x.c.o).sort((a,b)=>b.c.o.g.lo-a.c.o.g.lo),m=l[0],bajo=m?(m.c.o.g.lo+m.c.o.g.hi)/2:0;
  if(m&&bajo>=60){const usado=ms.some(e=>e.w===m.a&&e.k===m.c.o.k&&e.d?.some(d=>d[0]===r.w));if(!usado)cambios.push({w:m.a,txt:`Contra ${n(r.w)} ya tienes respuesta: ${mv(m.a,m.c.o.k)} de ${n(m.a)} le quita ${rango(m.c.o.g)}${D.moves[m.c.o.k].q<85&&D.moves[m.c.o.k].q?` (acierta un ${D.moves[m.c.o.k].q} %)`:''}${mios.includes(m.a)?' y en esta partida no llegó a usarse contra él':', pero no salió al campo'}.`});continue}
  let b=null;for(const a of T0){const s=set(a);if(!(reg(a).rl||reg(a).pt))continue;for(const i of P[s.s].m){const k=D.mk[i],v=D.moves[k];if(!v||v.c==='-'||RARO.test(k)||s.m.includes(k)||v.q&&v.q<85)continue;const g=dano(a,r.w,k,null);if(g){const x=(g.lo+g.hi)/2;if(x>=55&&x>bajo+22&&(!b||x*(mios.includes(a)?1.15:1)>b.x))b={a,k,g,x:x*(mios.includes(a)?1.15:1)}}}}
  if(b&&!cambios.some(c=>c.w===b.a)){const s=set(b.a),cob=m=>todos(1).reduce((a,q)=>a+peso(q)*(mejor(b.a,q,null,m)?.g.hi||0),0),total=cob(s.m),q=s.m.filter(k=>!esPro(k)&&!ESTADO(k)&&k!=='fakeout').map(k=>({k,p:total-cob(s.m.filter(x=>x!==k))+(de(b.a).some(e=>e.k===k)?25:0)})).sort((a,b)=>a.p-b.p)[0];
   if(q)cambios.push({w:b.a,txt:`Nadie de tus seis le quita más de ${m?Math.ceil(m.c.o.g.hi):0} % a ${n(r.w)}. Si ${n(b.a)} cambia ${mov(q.k)} por ${mov(b.k)}, le quita ${rango(b.g)}.`})}
 }
 for(const a of mios.filter(a=>reg(a).pt)){const k=por(a);if(k===null||k===undefined||k<10)continue;const s=set(a),v=vel(a),vr=vel(k);if(v>vr||s.p[5]>=32)continue;
  for(let p=s.p[5]+1;p<=32;p++)if(velo({...s,p:[...s.p.slice(0,5),p]},{},{bo:[0,0,0,0,0,0],mg:mg(a)?1:0})>vr){const f=p-s.p[5];if(f<=14){const de0=[0,2,4].sort((x,z)=>s.p[z]-s.p[x])[0];if(s.p[de0]>=f)cambios.push({w:a,txt:`${n(a)} se queda a ${vr-v+1} ${uno(vr-v+1,'punto','puntos')} de velocidad de ${n(k)}, que lo tumbó. Pasar ${f} ${uno(f,'punto','puntos')} de ${['PS','','Defensa','','Def. Esp.'][de0]} a Velocidad hace que ataque antes${reg(k).ic?'':' (si lleva el set más usado)'}.`})}break}}
 // ---------- Resumen
 const quedan=mios.filter(w=>psEn(tu.at(-1),w)>0&&!cae(w)).length+(4-mios.length),quedanR=suyos.filter(w=>psEn(tu.at(-1),w)>0&&!cae(w)).length+(4-suyos.length),resumen=[];
 const min=Math.min(...turnos.map(x=>x.van),0),dTurnos=`${ult} ${uno(ult,'turno','turnos')}`;
 if(R.res==='G')resumen.push(R.ret?`Ganaste en ${dTurnos}: el rival se retiró.`:`Ganaste en ${dTurnos} con ${quedan} de 4 en pie.`,min<-.6?'Llegaste a ir por detrás y le diste la vuelta.':'');
 else if(R.res==='P')resumen.push(R.ret?`Perdiste en ${dTurnos}: te retiraste cuando al rival le ${uno(quedanR,'quedaba','quedaban')} ${quedanR} Pokémon.`:`Perdiste en ${dTurnos}; al rival le quedaban ${quedanR}.`);else resumen.push(`Partida de ${dTurnos} sin final leído.`);
 if(clave&&(R.res!=='P'||clave.pega>120))resumen.push(`${n(clave.w)} fue ${R.res==='P'?'quien más aportó':'la clave'}: ${pc(clave.pega)} de daño${clave.ko.length?` y ${clave.ko.length} ${uno(clave.ko.length,'debilitado','debilitados')}`:''}.`);
 if(ver&&R.res!=='G')resumen.push(`El problema fue ${n(ver.w)}: te quitó ${pc(ver.pega)} de vida${ver.ko.length?` y tumbó a ${y(ver.ko.map(n))}`:''}.`);
 const buena=suerte.filter(s=>s.mia),mala=suerte.filter(s=>!s.mia),sb=buena.reduce((a,s)=>a+s.peso,0),sm=mala.reduce((a,s)=>a+s.peso,0);
 if(R.res==='G'&&sb>sm+70)resumen.push('La suerte ayudó: mira los fallos del rival antes de repetir el plan tal cual.');if(R.res==='P'&&sm>sb+90)resumen.push('La suerte también pesó, y no fue solo cosa de tus jugadas.');
 // El turno clave
 let giro=null;const cruza=turnos.find((x,i)=>x.van<-.3&&turnos.slice(i).every(z=>z.van<-.15)),elige=R.res==='G'?(peor?.dif<-.35?peor:null):cruza||(peor?.dif<-.15?peor:null);
 const detalle=x=>{const malos=x.ev.filter(e=>e.q==='m'&&e.w>9&&quita(e,0)>=8).sort((a,b)=>quita(b,0)-quita(a,0)),b=x.ev.filter(e=>e.q==='m'&&e.w<10&&quita(e,1)>=8).sort((a,b)=>quita(b,1)-quita(a,1)),op=x.T.a[0].flatMap(a=>x.T.a[1].map(i=>i+10).map(r=>({a,r,b:mejor(a,r,x.T),d:mejor(r,a,x.T,reg(r).v||[])||mejor(r,a,x.T),ps:psEn(x.T,r),pa:psEn(x.T,a),v:orden(a,r,x.t)}))).filter(o=>o.b||o.d);return {malos:malos.map(accion),buenos:b.map(accion),op}};
 if(elige){const d=detalle(elige),v=elige.van;giro={t:elige.t,tipo:R.res==='G'?'susto':'giro',frases:d.malos,tuyo:d.buenos,op:d.op,queda:v<-.4?'Desde ahí ibas por detrás.':v>.4?'Aun así seguías por delante.':'La partida quedó igualada.'}}
 const mejorTurno=top?.dif>.3?{t:top.t,frases:detalle(top).buenos}:null;
 // ---------- Turno a turno
 const CL={Sun:'sol',Rain:'lluvia',Sand:'tormenta de arena',Snow:'nieve',Grassy:'Campo de Hierba',Electric:'Campo Eléctrico',Psychic:'Campo Psíquico',Misty:'Campo de Niebla'},ES=['','Ataque','Defensa','At. Esp.','Def. Esp.','Velocidad'];
 const linea=e=>{
  if(e.q==='m'){const d=(e.d||[]).map(d=>({w:d[0],de:d[1],a:d[2],ap:d[3]})),x=(e.x||[]).map(([w,q])=>({w,q}));return {w:e.w,k:e.k,txt:e.k?mov(e.k):'Ataque sin leer',ok:e.w>9&&!!e.k&&!e.ded,ded:!!e.ded,crit:!!e.c,d,x}}
  if(e.q==='e')return e.t<2&&(yo0.includes(e.w)||riv0.includes(e.w))?null:{w:e.w,nota:'entra'};if(e.q==='g')return {w:e.w,nota:'megaevoluciona'};
  if(e.q==='o')return {w:e.w,nota:(e.f?'pierde ':'')+obj(e.i)};if(e.q==='s'&&e.st)return {w:e.w,nota:({par:'queda paralizado',brn:'se quema',psn:'se envenena'})[e.st]};
  if(e.q==='c')return {nota:e.f?`Se acaba ${CL[e.v]}`:`Empieza ${CL[e.v]}`};if(e.q==='r')return {w:e.w,nota:'retrocede y no ataca'};
  if(e.q==='b'&&Math.abs(e.x))return {w:e.w,nota:`${e.x>0?'+':'−'}${Math.abs(e.x)} ${ES[e.s]}`};
  if(e.q==='k'&&!ms.some(m=>m.t===e.t&&m.d?.some(d=>d[0]===e.w&&!d[2])))return {w:e.w,nota:'cae'};
  if(e.q==='h'&&Math.abs(e.de-e.a)>=4)return {w:e.w,nota:e.a>e.de?`recupera ${pc(e.a-e.de)}`:`pierde ${pc(e.de-e.a)}`};return null};
 const paso=[{t:0,l:ev.filter(e=>e.t===0&&e.q!=='e').map(linea).filter(Boolean)},...turnos.map(x=>({t:x.t,l:x.ev.map(linea).filter(Boolean),van:x.van,dif:x.dif}))].filter(x=>x.l.length);
 F.sort((a,b)=>b.peso-a.peso);const usados=new Set,saca=(tipo,max)=>F.filter(f=>f.tipo===tipo).filter(f=>{const c=f.txt.slice(0,46);if(usados.has(c))return false;usados.add(c);return true}).slice(0,max);
 const conf=suyos.reduce((a,w)=>a+(reg(w).v?.length||0),0),fiable=[`${conf} ${uno(conf,'movimiento rival confirmado','movimientos rivales confirmados')} ✓`,mios.some(w=>!reg(w).pt)?'tus puntos son estimados (guarda este equipo en la web para afinar)':'con tus puntos reales','los puntos del rival son estimados'];
 return {R,resumen:resumen.filter(Boolean),yo0,riv0,dorso,mios,suyos,tablaR,tablaY,ver,verMov,giro,mejorTurno,mal:saca('mal',4),bien:saca('bien',3).filter((f,i)=>f.peso>30||!i),suerte:suerte.filter(s=>s.peso>=20).slice(0,3),cuatro,plan,cambios:cambios.slice(0,3),paso,fiable,n,mv}
}
