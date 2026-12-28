// La mejor jugada del turno. La usan el panel de OBS (panel.js) y el nivel Campeón de Combates (campeon.mjs); está en combates/ porque el servidor solo ve esa carpeta.
// No sabe nada de la pantalla: recibe quién está en el campo y cuánto hace cada golpe, y devuelve qué hacer y por qué.
// Prueba cada pareja de acciones mías contra las respuestas probables del rival, resuelve el turno (prioridad, velocidad, protecciones, debilitados)
// y se queda con la que deja mejor el combate. Mira un turno: no adivina lo que el rival no ha enseñado; reparte lo que puede hacer según lo que suele hacer.
// Cada Pokémon (u): {id, n: 0 yo · 1 rival, ps, st, tipos, h: habilidad, i: objeto, movs: [{k, p: lo seguro que es que lo tenga, s: lo seguro que es que pueda usarlo (Mofa, Anulación…)}], nuevo: acaba de entrar, pro: protecciones seguidas, fijo: movimiento al que está atado, ult: el que usó el turno anterior}
// C: {M: movimientos, lados: [[ids], [ids]], reserva: [ids míos que pueden entrar], reservaR: [ids del rival que se sabe que tiene detrás; si falta, no se cuentan sus cambios], quedan: [míos, suyos], u: {id: u}, golpe(a, t, k, refuerzo), antes(a, t, vientoMio, vientoSuyo), campo, raro, queda: turnos de Espacio Raro después de este, viento: [,], pan: [,]}
const Jugada=(()=>{
 const l=t=>new Set(t.split(' ')),PRO=l('protect detect spikyshield kingsshield banefulbunker silktrap burningbulwark obstruct'),SENUELO=l('followme ragepowder'),
  // Un turno preparando y otro golpeando: aquí solo cuenta la promesa del golpe
  LENTO=l('fly dig dive bounce phantomforce shadowforce skyattack skullbash razorwind geomancy futuresight doomdesire'),RECARGA=l('hyperbeam gigaimpact blastburn frenzyplant hydrocannon rockwrecker roaroftime eternabeam meteorassault prismaticlaser'),
  ADIOS=l('explosion selfdestruct mistyexplosion memento healingwish lunardance finalgambit'),ENTORNO=l('earthquake surf discharge lavaplume explosion selfdestruct bulldoze boomburst sludgewave petalblizzard brutalswing paraboliccharge sparklingaria mistyexplosion'),
  PRIMERO=l('fakeout firstimpression'),SEGUIDO=l('gigatonhammer bloodmoon'),SALE=l('uturn voltswitch flipturn partingshot teleport chillyreception shedtail batonpass'),FRENO=l('armortail queenlymajesty dazzling'),
  VALIENTE=l('innerfocus owntempo oblivious scrappy guarddog hypercutter clearbody whitesmoke mirrorarmor contrary defiant competitive fullmetalbody'),
  // Le bajan algo al que reciben. Con Competitivo o Tenacidad es un regalo: por cada bajada suben 2 niveles
  BAJAN=l('icywind electroweb snarl strugglebug breakingswipe spiritbreak mysticalfire lunge chillingwater rocktomb lowsweep mudshot drumbeating pounce skittersmack acidspray luminacrash partingshot charm featherdance tickle screech faketears scaryface stringshot cottonspore eerieimpulse nobleroar tearfullook'),
  POLVO=l('spore sleeppowder stunspore poisonpowder ragepowder'),
  // Lo que se quita de encima quien lo usa: vale menos aunque pegue lo mismo
  COSTE={dracometeor:.1,overheat:.1,leafstorm:.1,makeitrain:.05,fleurcannon:.1,psychoboost:.1,closecombat:.05,headlongrush:.05,armorcannon:.05,superpower:.08,hammerarm:.03,icehammer:.03,clangingscales:.03},
  // Lo que deja además del daño, por cada rival al que da
  EXTRA={icywind:.09,electroweb:.09,snarl:.08,strugglebug:.08,breakingswipe:.08,spiritbreak:.06,mysticalfire:.06,lunge:.06,chillingwater:.06,rocktomb:.07,lowsweep:.07,mudshot:.07,drumbeating:.07,pounce:.06,skittersmack:.06,knockoff:.05,nuzzle:.1,saltcure:.12,throatchop:.03,acidspray:.05,luminacrash:.05,direclaw:.08,scald:.04,lavaplume:.05,discharge:.05,rockslide:.04,ironhead:.03,airslash:.03,zenheadbutt:.02,uturn:.05,voltswitch:.05,flipturn:.05,flamecharge:.06,trailblaze:.06,aquastep:.06,torchsong:.08,poweruppunch:.06},
  // Subirse estadísticas: solo sirve si se sigue en pie
  SUBE={swordsdance:.26,nastyplot:.26,calmmind:.2,bulkup:.18,dragondance:.27,quiverdance:.32,shellsmash:.4,shiftgear:.27,coil:.18,irondefense:.12,acidarmor:.12,amnesia:.12,cosmicpower:.12,cottonguard:.14,agility:.12,rockpolish:.12,tidyup:.2,howl:.14,growth:.14,curse:.12,victorydance:.3,stockpile:.1,charge:.08,noretreat:.3,clangoroussoul:.3,substitute:.12,focusenergy:.08,bellydrum:.3},
  CURA=l('recover roost slackoff softboiled synthesis moonlight morningsun shoreup milkdrink healorder strengthsap wish'),
  ESTADO={spore:'slp',sleeppowder:'slp',hypnosis:'slp',lovelykiss:'slp',sing:'slp',darkvoid:'slp',yawn:'yawn',willowisp:'brn',thunderwave:'par',stunspore:'par',glare:'par',toxic:'tox',poisonpowder:'psn',toxicthread:'psn'},
  MOLESTA={taunt:.1,encore:.12,disable:.08,partingshot:.14,charm:.1,featherdance:.1,tickle:.07,screech:.08,faketears:.08,scaryface:.08,stringshot:.08,cottonspore:.12,eerieimpulse:.1,leechseed:.1,confuseray:.06,swagger:.04,torment:.04,memento:.2,trick:.06,switcheroo:.06,healblock:.03,skillswap:.02,gastroacid:.05,nobleroar:.08,tearfullook:.08};
 // Cuánto vale cada cosa al acabar el turno, frente a un Pokémon entero (1). Se ajustan con scripts/jugada-showdown.mjs
 // astuto: cuánto se cuenta con que el rival también piensa y responde a lo mío. listo: cuánto se equivoca al elegir. clave: cuánto más vale el único que puede con uno del rival
 const PESO={vida:.5,rapidez:.07,amenaza:.2,fin:2.5,riesgo:.12,cambio:.08,azar:.2,astuto:.25,listo:.3,clave:.2};
 // Lo que deja de verdad un movimiento que baja estadísticas, según a quién se lo hagas
 function deja(b,k,x){
  if(!BAJAN.has(k))return x;if(b.h==='defiant')return b.fis?-.2:-.06;if(b.h==='competitive')return b.fis?-.06:-.2;if(b.h==='contrary'||b.h==='mirrorarmor')return -x;
  return b.h==='clearbody'||b.h==='whitesmoke'||b.h==='fullmetalbody'||b.i==='clearamulet'?0:x
 }

 // ¿Le puede entrar ese problema de estado?
 function entra(C,a,t,k){
  const e=ESTADO[k],T=t.tipos,h=t.h;if(t.st)return 0;if(C.campo.t==='Misty'&&t.suelo)return 0;
  if(a.h==='prankster'&&T.includes('Dark')||POLVO.has(k)&&(T.includes('Grass')||h==='overcoat'||t.i==='safetygoggles'))return 0;if(['goodasgold','purifyingsalt','comatose'].includes(h)||h==='magicbounce'||t.i==='lumberry')return 0;
  if(e==='brn')return T.includes('Fire')||['waterveil','waterbubble','thermalexchange'].includes(h)?0:1;
  if(e==='par')return T.includes('Electric')||h==='limber'||k==='thunderwave'&&T.includes('Ground')?0:1;
  if(e==='tox'||e==='psn')return T.includes('Steel')||T.includes('Poison')||h==='immunity'?0:1;
  return C.campo.t==='Electric'&&t.suelo||['insomnia','vitalspirit','sweetveil'].includes(h)||t.i==='chestoberry'?0:1
 }
 const precision=(C,k)=>{const w=C.campo.w;if(w==='Rain'&&(k==='thunder'||k==='hurricane')||w==='Snow'&&k==='blizzard')return 1;if(w==='Sun'&&(k==='thunder'||k==='hurricane'))return .5;return (C.M[k].q||100)/100};
 function prioridad(C,u,k){const v=C.M[k];return v.r+(u.h==='prankster'&&v.c==='-'?1:0)+(u.h==='galewings'&&v.t==='Flying'&&u.ps>99?1:0)+(k==='grassyglide'&&C.campo.t==='Grassy'&&u.suelo?1:0)}

 // Golpe ya preparado para simular: tiradas en % de vida, de menor a mayor
 function tabla(C){
  const m=new Map();return (a,t,k,hh)=>{const c=a+'|'+t+'|'+k+(hh?'+':'');let v=m.get(c);if(v===undefined){v=C.golpe(a,t,k,hh)||null;if(v){v.m=v.r.reduce((x,y)=>x+y,0)/v.r.length;if(!v.m)v=null}m.set(c,v)}return v}
 }
 // Qué puede hacer cada uno. a: ataque · p: se protege · c: se cambia · e: movimiento de estado · n: nada
 function acciones(C,T,u){
  const L=[],otros=C.lados[1-u.n],cp=C.lados[u.n].find(x=>x!==u.id);
  for(const {k,p,s} of u.movs){
   const v=C.M[k];if(!v||u.fijo&&u.fijo!==k||u.i==='assaultvest'&&v.c==='-')continue;const base={k,p,s,pr:prioridad(C,u,k)};
   if(PRIMERO.has(k)&&!u.nuevo||SEGUIDO.has(k)&&u.ult===k)continue;
   if(v.c!=='-'){
    const amplio=C.amplio(k),da=otros.filter(t=>T(u.id,t,k));if(!da.length)continue;
    if(amplio)L.push({...base,q:'a',ts:otros,al:ENTORNO.has(k)&&cp?cp:null});else for(const t of da)L.push({...base,q:'a',ts:[t]});continue}
   if(PRO.has(k)){L.push({...base,q:'p'});continue}
   if(k==='helpinghand'){if(cp)L.push({...base,q:'e',cp});continue}
   if(ESTADO[k]||MOLESTA[k]&&!C.amplio(k)){for(const t of otros)if(MOLESTA[k]||entra(C,u,C.u[t],k))L.push({...base,q:'e',ts:[t]});continue}
   if(k==='tailwind'&&C.viento[u.n]||k==='reflect'&&C.pan[u.n].r||k==='lightscreen'&&C.pan[u.n].l||k==='trickroom'&&C.raro&&C.queda===0||k==='auroraveil'&&(C.pan[u.n].v||C.campo.w!=='Snow')||SENUELO.has(k)&&!cp)continue;
   L.push({...base,q:'e',ts:[]})}
  // El rival que está recargando (Hiperrayo) no tiene movimientos, y tampoco puede cambiar
  if(!u.atrapado&&!(u.n&&!u.movs.length))for(const r of u.n?C.reservaR||[]:C.reserva)L.push({q:'c',r,p:1,pr:9,k:''});
  return L.length?L:[{q:'n',p:1,pr:0,k:''}]
 }
 // Lo que probablemente haga el rival: pesa lo que quita, lo que debilita y si ya lo ha enseñado
 function reparto(C,T,u,L){
  const miedo=Math.max(0,...C.lados[1-u.n].flatMap(a=>C.u[a].movs.map(({k})=>{const g=C.M[k].c!=='-'&&T(a,u.id,k);return g?Math.min(1,g.m/Math.max(1,u.ps)):0}))),val=L.map(x=>{
   if(x.q==='a'){let s=0;for(const t of x.ts){const g=T(u.id,t,x.k),z=C.u[t];if(g)s+=Math.min(g.m,z.ps)/100+(g.r[g.r.length>>1]>=z.ps?.55:0)}return s*precision(C,x.k)*(LENTO.has(x.k)?.4:1)+(PRIMERO.has(x.k)?.35:0)-(ADIOS.has(x.k)?.4:0)}
   if(x.q==='p')return (.22+.4*(miedo>=.9?1:miedo*.5))*3**-u.pro;
   // Se cambia cuando el que tiene delante está en apuros y el que entra aguanta mejor
   if(x.q==='c'){const m=t=>Math.min(1,Math.max(0,...C.lados[1-u.n].map(a=>(C.amenaza[a+'|'+t]||0)*100/Math.max(1,C.u[t].ps))));return .05+.55*Math.max(0,m(u.id)-m(x.r))}
   if(x.k==='tailwind')return .55;if(x.k==='trickroom')return C.raro?.05:.6;if(SENUELO.has(x.k))return .4;
   return ESTADO[x.k]==='slp'?.6:SUBE[x.k]||MOLESTA[x.k]?.35:.25});
  const m=Math.max(...val);let z=val.map((v,i)=>Math.exp((v-m)/PESO.azar)*L[i].p),s=z.reduce((a,b)=>a+b,0);let R=L.map((x,i)=>[x,z[i]/s]).sort((a,b)=>b[1]-a[1]).filter((x,i)=>i<5&&(x[1]>.04||!i));s=R.reduce((a,b)=>a+b[1],0);return R.map(([x,p])=>[x,p/s])
 }
 // Un turno. A: [[id, acción]…]. voltea: pareja con la velocidad dudosa que se prueba al revés
 function turno(C,T,A,voltea){
  const e={};for(const x in C.u)e[x]={v:[[C.u[x].ps,1]],pr:0,fl:0,inc:C.u[x].st==='slp'?.6:C.u[x].st==='frz'?.75:C.u[x].st==='par'?.125:0,f:1,hh:0,hizo:0,x:0,se:0};
  const campo=[[...C.lados[0]],[...C.lados[1]]],viento=[...C.viento];let raro=C.raro,ex=0;const ancha=[0,0];const vivo=x=>e[x].v.reduce((s,[h,w])=>s+(h>0?w:0),0),acc=new Map(A.map(([u,x])=>[u,x])),signo=u=>C.u[u].n?-1:1;
  const cola=A.slice().sort(([u,x],[w,y])=>{if(y.pr!==x.pr)return y.pr-x.pr;let p=C.antes(u,w,C.viento[0],C.viento[1]);let a=p>=.5?-1:1;if(voltea&&(voltea[0]===u&&voltea[1]===w||voltea[0]===w&&voltea[1]===u))a=-a;return a});
  const en=(t,de)=>campo[C.u[t].n].includes(t)?t:de[t]??t,cambio={};
  const pega=(u,t,k,p,hh,uno)=>{
   const g=T(u,t,k,hh);if(!g||p<=0)return;const z=e[t],a=C.u[u],f=C.M[k].c==='P'?e[u].f:1,ag=g.ag||0,out=[];let dado=0;p*=1-z.pr;if(p<=0)return;
   for(const [h,w] of z.v){if(h<=0){out.push([h,w]);continue}if(p<1)out.push([h,w*(1-p)]);
    const u_=Math.floor(g.ps*h/100+1e-6)/g.ps*100,c=1/g.r.length;let s=0,n=0;for(const d of g.r){const q=d*f;if(q<u_-1e-6){s+=h-q;n++}dado+=Math.min(h,q)*w*p*c}
    let pk=1-n*c;if(ag&&h>99.4&&pk>0){const q=ag===1?1:.55;out.push([1,w*p*pk*q]);pk*=1-q}if(pk>0){out.push([0,w*p*pk])}if(n)out.push([s/n,w*p*n*c])}
   // Dos estados bastan para el siguiente golpe: los muertos y, de los vivos, los distintos
   const d=out.filter(x=>x[0]<=0).reduce((s,x)=>s+x[1],0),b=out.filter(x=>x[0]>0&&x[1]>.004);z.v=d>0?[[0,d],...b]:b;
   const x=EXTRA[k];if(x&&!uno)ex+=signo(u)*deja(C.u[t],k,x)*p*(a.h==='sheerforce'?0:1)*vivo(t);if(k==='fakeout'&&C.u[t].h!=='innerfocus')z.fl=1-(1-z.fl)*(1-p);
   if(g.rc||g.cu){const q=dado/100;e[u].v=e[u].v.map(([h,w])=>h<=0?[h,w]:[Math.min(100,Math.max(g.rc?0:1,h-(g.fijo||0)*p-g.rc*p+g.cu*p)),w])}
  };
  for(const [u,x] of cola){
   const a=C.u[u],z=e[u],vive=vivo(u);z.hizo=1;if(vive<.01)continue;
   if(x.q==='c'){const i=campo[a.n].indexOf(u);campo[a.n][i]=x.r;cambio[u]=x.r;if(C.u[x.r].h==='intimidate')for(const t of campo[1-a.n])if(!VALIENTE.has(C.u[t].h)&&C.u[t].i!=='clearamulet'){e[t].f*=.67;if(C.u[t].fis)ex+=signo(u)*.07}else if(/defiant|competitive/.test(C.u[t].h))ex-=signo(u)*.15;continue}
   let p=vive*(1-z.fl)*(1-z.inc)*(x.s??1);if(p<.01||x.q==='n')continue;const v=C.M[x.k],sg=signo(u);
   if(x.q==='p'){z.pr=p/vive*3**-a.pro;continue}
   if(x.pr>0&&(x.ts?.length)&&campo[1-a.n].some(t=>FRENO.has(C.u[t].h)&&vivo(t)>.5))continue;
   if(x.q==='a'){
    p*=precision(C,x.k);if(RECARGA.has(x.k))ex-=sg*.22*p;if(COSTE[x.k])ex-=sg*COSTE[x.k]*p;if(x.k==='focuspunch')p*=.35;
    if(LENTO.has(x.k)&&!a.cargado){ex+=sg*.12*p;continue}
    const libre=t=>!(x.pr>0&&C.campo.t==='Psychic'&&C.u[t].suelo);
    if(x.ts.length>1||x.al||C.amplio(x.k)){for(const t of x.ts){const w=en(t,cambio);if(libre(w))pega(u,w,x.k,p*(1-ancha[1-a.n]),z.hh,0)}if(x.al)pega(u,en(x.al,cambio),x.k,p,z.hh,1)}
    else{
     let t=en(x.ts[0],cambio);const o=campo[1-a.n].find(w=>w!==t),se=campo[1-a.n].find(w=>e[w].se>0&&w!==t);
     if(se&&a.h!=='stalwart'&&a.h!=='propellertail'){const q=e[se].se*vivo(se);if(libre(se))pega(u,se,x.k,p*q,z.hh,0);p*=1-q}
     if((x.k==='suckerpunch'||x.k==='thunderclap')&&(e[t].hizo||acc.get(x.ts[0])?.q!=='a'))continue;
     // Si el objetivo ya ha caído, el golpe va al compañero
     const viv=vivo(t);if(viv<.999&&o&&viv<.99){if(libre(o))pega(u,o,x.k,p*(1-viv),z.hh,0)}
     if(libre(t))pega(u,t,x.k,viv>0?p:0,z.hh,0)}
    if(ADIOS.has(x.k))z.v=[[0,1]];continue}
   // Estado
   const t=x.ts?.[0]!=null?en(x.ts[0],cambio):null,q=p*(t!=null?precision(C,x.k)*(1-e[t].pr)*vivo(t):1);
   if(x.k==='helpinghand')e[x.cp].hh=p>.5?1:0;
   else if(SENUELO.has(x.k))z.se=p/vive;
   else if(x.k==='tailwind')viento[a.n]=1;else if(x.k==='trickroom')raro=!raro;
   else if(x.k==='reflect'||x.k==='lightscreen'||x.k==='auroraveil'){const s=C.lados[1-a.n].map(t=>C.u[t].fis),n=x.k==='auroraveil'?s.length:s.filter(f=>x.k==='reflect'?f:!f).length;ex+=sg*p*(.04+.1*n)}
   else if(CURA.has(x.k)){z.v=z.v.map(([h,w])=>[h>0?Math.min(100,h+50):h,w])}
   else if(x.k==='wideguard')ancha[a.n]=p;
   else if(ESTADO[x.k]&&t!=null){const s=ESTADO[x.k],b=C.u[t];if(entra(C,a,b,x.k)){if(s==='slp'){e[t].inc=1-(1-e[t].inc)*(1-q);ex+=sg*.3*q}else if(s==='yawn')ex+=sg*.18*q;else if(s==='brn'){if(b.fis&&b.h!=='guts')e[t].f*=1-.5*q;ex+=sg*(b.h==='guts'?-.1:b.fis?.2:.08)*q}else if(s==='par'){e[t].inc=1-(1-e[t].inc)*(1-.125*q);ex+=sg*.14*q}else ex+=sg*(s==='tox'?.13:.07)*q}}
   else if(MOLESTA[x.k]&&(t==null||!(a.h==='prankster'&&C.u[t].tipos.includes('Dark'))&&C.u[t].h!=='goodasgold'))ex+=sg*(t==null?MOLESTA[x.k]:deja(C.u[t],x.k,MOLESTA[x.k]))*q;
   else if(SUBE[x.k])z.x+=SUBE[x.k]*p*Math.max(.2,1-Math.max(0,...(a.bo||[]))*.25);
   if(ADIOS.has(x.k))z.v=[[0,1]]
  }
  // ---------- Cómo queda
  const val=[0,0],am=[0,0],viv={};for(const x in e){const u=C.u[x];let s=0;for(const [h,w] of e[x].v)if(h>0)s+=w*(1-PESO.vida+PESO.vida*h/100);viv[x]=vivo(x);val[u.n]+=s*(C.vale?.[x]||1);ex+=signo(x)*e[x].x*viv[x]}
  for(const n of [0,1])for(const a of campo[n])am[n]+=viv[a]*Math.max(0,...campo[1-n].map(t=>viv[t]*(C.amenaza[a+'|'+t]||0)));
  // Espacio Raro solo cuenta por los turnos que le quedan: en el último se acaba solo y quitarlo no gana nada
  const sigue=raro?C.raro?(C.queda??4)/4:1:0;let ra=0;for(const a of campo[0])for(const t of campo[1]){const q=C.antes(a,t,viento[0],viento[1]),normal=C.raro?1-q:q,pr=sigue*(1-normal)+(1-sigue)*normal;ra+=(pr*2-1)*viv[a]*viv[t]}
  let v=val[0]-val[1]+PESO.amenaza*(am[0]-am[1])+PESO.rapidez*ra+ex;
  if(C.quedan[1]<=C.lados[1].length)v+=PESO.fin*campo[1].reduce((s,t)=>s*(1-viv[t]),1);if(C.quedan[0]<=campo[0].length)v-=PESO.fin*campo[0].reduce((s,t)=>s*(1-viv[t]),1);
  return {v,viv,ps:e}
 }
 // Las parejas de acciones que tienen sentido juntas
 const juntas=(x,y)=>!(x.q==='c'&&y.q==='c'&&x.r===y.r)&&!(x.k==='helpinghand'&&y.q!=='a')&&!(y.k==='helpinghand'&&x.q!=='a')&&!(x.q==='e'&&y.q==='e'&&x.k===y.k&&!x.ts?.length)&&!(SENUELO.has(x.k)&&SENUELO.has(y.k));
 const clave=l=>l.map(([u,x])=>u+x.q+x.k+(x.ts?.join()||'')+(x.r??'')).join('/');

 // tope: milisegundos para pensar. Si se acaban, decide entre lo que ya ha mirado a fondo
 function mejor(C,previa,tope=1e9){
  const T0=Date.now();
  if(!C.lados[0].length||!C.lados[1].length)return null;const T=tabla(C);C.amenaza={};
  for(const a in C.u)for(const t in C.u)if(C.u[a].n!==C.u[t].n)C.amenaza[a+'|'+t]=Math.min(1,Math.max(0,...C.u[a].movs.map(({k,p})=>{const g=C.M[k].c!=='-'&&!PRIMERO.has(k)&&T(a,t,k);return g?g.m/100*precision(C,k)*(p<1?.85:1):0})));
  // El único que puede con uno del rival vale más: perderlo ahora se paga al final
  C.vale={};{const l=[0,1].map(n=>Object.keys(C.u).filter(x=>C.u[x].n===n)),s=(a,t)=>C.amenaza[a+'|'+t]-C.amenaza[t+'|'+a];
   for(const n of [0,1])if(l[n].length>1)for(const a of l[n])C.vale[a]=1+PESO.clave*l[1-n].reduce((z,t)=>z+Math.max(0,s(a,t)-Math.max(...l[n].filter(b=>b!==a).map(b=>s(b,t)))),0)/l[1-n].length}
  const mias=C.lados[0].map(a=>acciones(C,T,C.u[a]).map(x=>[a,x])),suyas=C.lados[1].map(a=>reparto(C,T,C.u[a],acciones(C,T,C.u[a])).map(([x,p])=>[a,x,p]));
  const J=mias.length>1?mias[0].flatMap(x=>mias[1].filter(y=>juntas(x[1],y[1])).map(y=>[x,y])):mias[0].map(x=>[x]);
  let R=(suyas.length>1?suyas[0].flatMap(x=>suyas[1].filter(y=>juntas(x[1],y[1])).map(y=>[[x,y],x[2]*y[2]])):suyas[0].map(x=>[[x],x[2]])).sort((a,b)=>b[1]-a[1]).slice(0,14);if(!R.length)R=[[C.lados[1].map(a=>[a,{q:'n',p:1,pr:0,k:''},1]),1]];const sR=R.reduce((s,x)=>s+x[1],0);R=R.map(([x,p])=>[x.map(([a,b])=>[a,b]),p/sR]);
  // La pareja de velocidades más dudosa se prueba también al revés, con su probabilidad
  let duda=null,pd=.88;for(const a of C.lados[0])for(const t of C.lados[1]){const p=C.antes(a,t,C.viento[0],C.viento[1]),q=Math.max(p,1-p);if(q<pd){pd=q;duda=[a,t]}}
  // vs: lo que sale contra cada respuesta, [media, media del cuadrado, quién queda en pie]
  const suma=l=>l.reduce((a,b)=>a+b,0),mira=(j,Rs)=>({j,vs:Rs.map(([r])=>{let s=0,s2=0;const viv={};for(const [d,q] of duda?[[null,pd],[duda,1-pd]]:[[null,1]]){const o=turno(C,T,[...j,...r],d);s+=q*o.v;s2+=q*o.v*o.v;for(const x in o.viv)viv[x]=(viv[x]||0)+q*o.viv[x]}return [s,s2,viv]})});
  const pesa=(o,q,riesgo=PESO.riesgo)=>{let s=0,s2=0;o.vs.forEach((v,i)=>{s+=q[i]*v[0];s2+=q[i]*v[1]});const d=Math.sqrt(Math.max(0,s2-s*s));for(const [,x] of o.j)if(x.q==='c')s-=PESO.cambio;return s-riesgo*d};
  const nota=(j,Rs)=>{const o=mira(j,Rs);o.v=pesa(o,Rs.map(r=>r[1]));return o};
  // Primero todas contra lo más probable; las doce mejores, contra todo
  const R0=R.slice(0,4),s0=R0.reduce((s,x)=>s+x[1],0),todas=J.map(j=>nota(j,R0.map(([r,p])=>[r,p/s0]))).sort((a,b)=>b.v-a.v),fin=todas.slice(0,12).map((o,i)=>i>3&&Date.now()-T0>tope?null:nota(o.j,R)).filter(Boolean);
  // El rival también piensa: sabe con qué suelo contestar y se inclina por lo que más me duele. Se mezcla lo que suele hacer la gente con lo que le conviene
  const suele=R.map(r=>r[1]);let q=suele;
  if(fin.length)for(let v=0;v<3;v++){const w=fin.map(o=>pesa(o,q)),m=Math.max(...w),e=w.map(x=>Math.exp((x-m)/.12)),S=suma(e),duele=suele.map((_,i)=>suma(fin.map((o,j)=>e[j]/S*o.vs[i][0]))),lo=Math.min(...duele),z=suele.map((p,i)=>p*Math.exp((lo-duele[i])/PESO.listo)),Z=suma(z);q=suele.map((p,i)=>(1-PESO.astuto)*p+PESO.astuto*z[i]/Z)}
  for(const o of fin){o.v=pesa(o,q);o.viv={};o.vs.forEach((v,i)=>{for(const x in v[2])o.viv[x]=(o.viv[x]||0)+q[i]*v[2][x]})}fin.sort((a,b)=>b.v-a.v);
  // Que no cambie de idea por un 1 % de vida leído distinto
  // El mejor cambio por cada uno de la reserva, para cuando se abre la lista de Pokémon
  const cambios=C.reserva.flatMap(r=>{const o=todas.find(o=>o.j.some(([,x])=>x.q==='c'&&x.r===r));return o?[{r,u:o.j.find(([,x])=>x.r===r&&x.q==='c')[0],v:o.v}]:[]}).sort((a,b)=>b.v-a.v);
  let b=fin[0];if(!b)return null/* ninguna pareja de órdenes posible */;if(previa){const p=fin.find(o=>clave(o.j)===previa);if(p&&b.v-p.v<.04)b=p}
  const otras=fin.filter(o=>o!==b&&o.j.some(([,x],i)=>{const y=b.j[i][1];return x.q!==y.q||x.k!==y.k||x.r!==y.r||x.ts?.join()!==y.ts?.join()})),otra=otras[0];
  // Lo que puede salir mal: la respuesta que más estropea la jugada, si no es rara, y a quién me cuesta. Con riesgo, la segunda opción es la que mejor aguanta esa respuesta
  let riesgo=null;R.forEach(([r],i)=>{const d=b.v-b.vs[i][0],cae=C.lados[0].filter(a=>b.vs[i][2][a]<.45&&b.viv[a]-b.vs[i][2][a]>.2);if(q[i]>=.07&&d>.3&&(!riesgo||d*q[i]>riesgo.d*riesgo.p))riesgo={d,p:q[i],i,r,cae}});
  const firme=riesgo?otras.filter(o=>o.v>b.v-.45&&o.vs[riesgo.i][0]>b.vs[riesgo.i][0]+.15).sort((x,y)=>pesa(y,q,.6)-pesa(x,q,.6))[0]:null;
  // Lo que hará cada rival, contando con que piensa
  const espera=C.lados[1].map(t=>{const m=new Map;R.forEach(([r],i)=>{const x=r.find(z=>z[0]===t)?.[1];if(!x)return;const k=x.q+x.k+(x.r??'')+(x.ts||[]).join(),y=m.get(k)||{u:t,...x,p:0};y.p+=q[i];m.set(k,y)});return [...m.values()].sort((a,b)=>b.p-a.p)[0]}).filter(Boolean);
  // Cambiar o quedarse: el mejor de los dos, medido igual
  const conC=o=>o.j.some(([,x])=>x.q==='c'),mira1=f=>{const o=fin.find(f)||todas.find(f);if(!o)return null;if(!fin.includes(o)){const z=nota(o.j,R);z.v=pesa(z,q);return z}return o},contra=mira1(conC(b)?o=>!conC(o):conC),cx=contra&&(conC(b)?b:contra).j.find(([,x])=>x.q==='c');
  const cambio=cx?{si:conC(b),u:cx[0],r:cx[1].r,dif:Math.abs(b.v-contra.v)}:null;
  // Quién me puede debilitar si no hago nada raro: el golpe rival más probable que lo consigue
  const peligro=C.lados[0].map(a=>{let m=null;for(const l of suyas)for(const [r,x,p] of l){if(x.q!=='a'||!x.ts.includes(a))continue;const g=T(r,a,x.k);if(!g)continue;const pk=g.r.filter(d=>d>=C.u[a].ps).length/g.r.length*precision(C,x.k);if(pk>.3&&(!m||pk*p>m.n))m={a,r,k:x.k,pk,n:pk*p}}return m}).filter(Boolean);
  return {clave:clave(b.j),v:b.v,margen:otra?b.v-otra.v:1,j:b.j.map(([u,x])=>({u,...x})),otra:otra?.j.map(([u,x])=>({u,...x}))||null,ko:C.lados[1].map(t=>({t,p:C.u[t].ps>0?1-b.viv[t]:0})),caen:C.lados[0].map(a=>({a,p:1-b.viv[a]})),peligro,cambios,espera,cambio,riesgo:riesgo&&{p:riesgo.p,r:riesgo.r.map(([u,x])=>({u,...x})),cae:riesgo.cae},segunda:firme?{j:firme.j.map(([u,x])=>({u,...x})),segura:1}:otra&&b.v-otra.v<.3?{j:otra.j.map(([u,x])=>({u,...x}))}:null}
 }

 // ---------- Selección: qué cuatro sacar. V[i][j] es lo bien que le va a mi Pokémon i contra el suyo j, de -1 a 1; ap[i], lo que ayuda sin pegar.
 // o.piedra[i]: lleva megapiedra. Solo hay una Mega por combate: el que evoluciona cuenta con Vm y los demás, con su forma normal. Dos piedras en los cuatro desperdician un objeto y casi nunca salen.
 // o.pesos: probabilidad de que el rival saque a cada uno de los suyos, y o.combos: sus selecciones más probables, [{l, p}]. Así no se gasta un hueco en responder a quien no va a venir
 // o.k: cuántos se sacan (4 en dobles, 3 en individuales) y o.del: cuántos salen. o.modos: planes que cambian quién va antes, {V, Vm, con: quién lo pone, bono}. El que lo pone sale delante
 function cuatro(V,ap=[],o={}){
  const n=V.length,m=V[0]?.length||0,K=o.k||4,DEL=o.del||2;if(n<K||!m)return null;const piedra=o.piedra||[],modos=o.modos||[{V}];let b=null;
  const W=o.pesos||Array(m).fill(1),sW=W.reduce((s,z)=>s+z,0),peor=x=>{if(!o.combos?.length)return Math.min(...x);let s=0,t=0;for(const c of o.combos){s+=c.p*Math.min(...c.l.map(j=>x[j]));t+=c.p}return s/t},
   grupos=(k,d=0)=>k?Array.from({length:n-d},(_,i)=>i+d).flatMap(i=>grupos(k-1,i+1).map(l=>[i,...l])):[[]];
  const media=(F,l,j)=>{const s=l.map(i=>F(i)[j]).sort((a,b)=>b-a);return s[0]+.45*(s[1]??0)},suma=l=>l.reduce((s,z)=>s+z,0),ayuda=(l,x=1)=>l.reduce((s,i)=>s+(ap[i]||0)*x,0);
  for(const l of grupos(K)){
   const P=l.filter(i=>piedra[i]);
   for(const M of modos){if(M.con&&!l.some(i=>M.con[i]))continue;
    for(const g of P.length?P:[null]){
     const F=i=>i===g&&M.Vm?.[i]||M.V[i];
     // Un plan que estorba a otro de los cuatro no es un plan: Espacio Raro con uno muy rápido, por ejemplo
     if(M.con&&l.some(i=>!M.con[i]&&(suma(F(i))-suma(i===g&&modos[0].Vm?.[i]||modos[0].V[i]))/m<-.1))continue;
     const x=Array.from({length:m},(_,j)=>media(F,l,j)),v=x.reduce((s,z,j)=>s+z*W[j],0)/sW+.5*peor(x)+ayuda(l)+(M.bono||0)-2*Math.max(0,P.length-1);
     if(!b||v>b.v)b={v,l,g,M,F}}}}
  let p=null;for(const l of grupos(DEL))if(l.every(i=>b.l.includes(i))&&(!b.M.con||l.some(i=>b.M.con[i]))){const v=Array.from({length:m},(_,j)=>l.reduce((s,i)=>s+b.F(i)[j],0)*W[j]).reduce((s,z)=>s+z,0)/sW+ayuda(l,1.6);if(!p||v>p.v)p={v,l}}
  return {salen:p.l,detras:b.l.filter(i=>!p.l.includes(i)),v:b.v,mega:b.g,plan:b.M.plan||'',V:b.l.map(i=>[i,b.F(i)])}
 }
 // La misma pregunta con pesos aprendidos: 3.200 partidas simuladas en Showdown con equipos de torneo y cuatro al azar (28-12-2026). Acierta quién gana el 64 % de las veces; «cuatro», el 61 %.
 // N[i][j]: cruce de mi i contra su j; F[i][j]: lo que le quita, de 0 a 1,1. Nm y Fm, con su Mega. combos: lo que puede sacar él, [{l, p}]. prio, inti y raro: 1 si lleva prioridad, Intimidación o Espacio Raro
 const SEL={media:1.41,peor:.48,pega:.53,salida:.61,piedras:-.36,prio:.1,inti:.14,raro:.21};
 function elige({N,Nm=[],F,Fm=[],piedra=[],prio=[],inti=[],raro=[]},{k=4,del=2,combos,delante}={}){
  const n=N.length,m=N[0]?.length||0;if(n<k||!m)return null;const C=combos?.length?combos:[{l:[...Array(m).keys()],p:1}],sp=C.reduce((s,c)=>s+c.p,0),med=l=>l.reduce((a,b)=>a+b,0)/l.length;
  const grupos=(k,d=0)=>k?Array.from({length:n-d},(_,i)=>i+d).flatMap(i=>grupos(k-1,i+1).map(l=>[i,...l])):[[]],pares=grupos(del),L=[];
  for(const l of grupos(k)){
   const P=l.filter(i=>piedra[i]);let b=null;
   for(const g of P.length?P:[null]){
    const f=i=>i===g&&Nm[i]||N[i],h=i=>i===g&&Fm[i]||F[i];let fijo=SEL.piedras*Math.max(0,P.length-1)+SEL.prio*l.filter(i=>prio[i]).length;
    for(const c of C)fijo+=c.p/sp*(SEL.media*med(l.map(i=>med(c.l.map(j=>f(i)[j]))))+SEL.peor*Math.min(...c.l.map(j=>Math.max(...l.map(i=>f(i)[j]))))+SEL.pega*med(c.l.map(j=>Math.max(...l.map(i=>h(i)[j])))));
    for(const s of pares){if(!s.every(i=>l.includes(i))||delante&&!s.some(i=>delante.includes(i)))continue;const v=fijo+SEL.inti*s.filter(i=>inti[i]).length+SEL.raro*s.filter(i=>raro[i]).length+SEL.salida*C.reduce((z,c)=>z+c.p/sp*med(s.map(i=>med(c.l.map(j=>f(i)[j])))),0);if(!b||v>b.v)b={v,l,g,s,f}}}
   if(b)L.push(b)}
  L.sort((a,b)=>b.v-a.v);const b=L[0];return b?{salen:b.s,detras:b.l.filter(i=>!b.s.includes(i)),v:b.v,mega:b.g,plan:'',V:b.l.map(i=>[i,b.f(i)]),margen:L[1]?b.v-L[1].v:1}:null
 }
 return {mejor,cuatro,elige,PESO}
})();
