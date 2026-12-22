// Decisiones clave: turnos en los que había una opción mejor, con la calculadora de daño de la página.
// Solo se usa lo que se sabía en ese turno: lo que el rival enseñó después no cuenta. Lo que no se ve (puntos, objeto y habilidad del rival)
// se prueba con todos sus sets habituales y se da el peor y el mejor caso. Si falta algo esencial, no se opina.
const CoachDecisiones=(()=>{
 const M=CoachModelo,ln=w=>w>9?1:0;
 // Ataques que no se proponen: fallan según lo que haga el rival, tardan un turno o te dejan sin el siguiente
 const NO=/^(hyperbeam|gigaimpact|focuspunch|solarbeam|solarblade|skyattack|dreameater|selfdestruct|explosion|lastresort|futuresight|steelbeam|mindblown|belch|fakeout|firstimpression|suckerpunch|thunderclap|upperhand|meteorbeam|electroshot|skullbash|razorwind|blastburn|frenzyplant|hydrocannon|rockwrecker|roaroftime|prismaticlaser|eternabeam|meteorassault|synchronoise|finalgambit|memento|fling|naturalgift|snore|bounce|fly|dig|dive|phantomforce|shadowforce|beakblast|shelltrap|spitup|poltergeist|bloodmoon|gigatonhammer|doomdesire|outrage|petaldance|thrash|ragingfury|struggle|counter|mirrorcoat|metalburst|comeuppance|beatup)$/;
 const ELIGE=/^choice(band|specs|scarf)$/;
 // Lo que desvía un ataque, lo que ata al campo y lo que lo ata a él
 const CEBO=/^(followme|ragepowder|spotlight)$/,ATRAPA=/^(infestation|whirlpool|firespin|sandtomb|wrap|bind|snaptrap|thundercage|magmastorm|spiritshackle|jawlock|clamp)$/,ATA=/^(meanlook|block|spiderweb|fairylock)$/;
 // f: la ficha. h: {J:{D,P,limpio}, golpe, velo, frecuentes4, aSet, elegido4}. Devuelve {l: decisiones, sin: [{t,por}], vistos}
 function decisiones(f,h){
  const p=M.aplica(f,h.J),{D,P}=h.J,out=[],sin=[],vistos=new Set;if(!p||!p.tu.length)return {l:[],sin:[{t:0,por:'No hay registro de turnos'}],vistos:0};
  const T=M.fotos(p),ult=Math.max(1,...p.ev.map(e=>e.t)),proc=new Map,de=w=>{if(!proc.has(w))proc.set(w,M.procedencia(f,p,w,h.J));return proc.get(w)};
  const esMega=(w,x)=>x.mg?.includes(w)?1:0,ps=M.ps;
  const lado=(x,w,def)=>{const s=x.p?.[ln(w)]||'';return {hp:ps(x,w)||100,mg:esMega(w,x),bo:x.bo?.[w],st:x.st?.[w],...(def?{rf:s.includes('r'),lz:s.includes('l'),av:s.includes('v')}:{})}};
  // Lo mío: solo si el set y los puntos eran los de verdad
  const mio=w=>{const r=p.yo[w];return r?.m&&r.rl&&r.pt&&!(r.du||'').match(/[ainpm]/)?h.J.limpio(r):null};
  function perdio(w,t){return p.ev.some(e=>e.q==='o'&&e.f&&e.w===w&&e.t<t)}
  // Sets del rival que encajan con lo visto ANTES de ese turno
  const memo=new Map;
  function hipotesis(w,t){
   const c=w+'.'+t;if(memo.has(c))return memo.get(c);const r=p.riv[w-10],antes=p.ev.filter(e=>e.w===w&&(e.t<t)),mv=[...new Set(antes.filter(e=>e.q==='m'&&e.k).map(e=>e.k))],ob=antes.filter(e=>e.q==='o').at(-1),ha=antes.filter(e=>e.q==='a').at(-1),mega=T.get(t)?.mg?.includes(w),pie=mega&&D.mons.find(m=>m.of===r.s&&m.st&&(m.st===r.i))?.st;
   let l=h.frecuentes4(r.s).map(o=>h.aSet(r.s,o));if(!l.length)l=[h.elegido4(r.s)];
   l=l.map(x=>({...x,i:pie||(ob?(ob.f?'':ob.i):x.i),a:ha?.a||x.a}));const v=new Set;l=l.filter(x=>{const k=[x.i,x.a,x.n,x.p].join();if(v.has(k))return false;v.add(k);return true}).slice(0,6);
   const z={l,mv,sabe:[...(ob?['objeto']:[]),...(ha?['habilidad']:[])]};memo.set(c,z);return z
  }
  const amplio=(k,x)=>!!D.moves[k]?.g||k==='expandingforce'&&x.c==='Psychic';
  const rango=(l)=>{let lo=1e9,hi=-1;for(const g of l){if(!g)return null;lo=Math.min(lo,g.lo);hi=Math.max(hi,g.hi)}return hi<0?null:{lo,hi}};
  const dano=(a,d,k,x)=>{try{const viv=x.a[ln(d)].length,pan=x.p?.[ln(d)],F={w:x.w||undefined,t:x.c||undefined,[pan?'uno':'sg']:amplio(k,x)&&viv===1,A:lado(x,a),B:lado(x,d,1)};
   const quita=(s,w)=>perdio(w,x.t)?{...s,i:''}:s,A=a>9?hipotesis(a,x.t).l:[quita(mio(a),a)],B=d>9?hipotesis(d,x.t).l:[quita(mio(d),d)];return rango(A.flatMap(y=>B.map(z=>h.golpe(y,z,k,F))))}catch{return null}};
  // Quién va antes: con los sets habituales del rival. 1 yo seguro, -1 él seguro, 0 depende
  const antes=(a,r,x,ka,kr)=>{const pa=D.moves[ka]?.r||0,pr=kr?D.moves[kr]?.r||0:0;if(pa!==pr)return pa>pr?1:-1;const V=(s,w)=>{const l=ln(w);return h.velo(s,{w:x.w,t:x.c},{bo:x.bo?.[w]||[0,0,0,0,0,0],mg:esMega(w,x),tw:x.v?.[l],st:x.st?.[w]})};
   try{const v=V(mio(a),a),R=hipotesis(r,x.t).l.map(s=>V(s,r)),mn=Math.min(...R),mx=Math.max(...R),z=v>mx?1:v<mn?-1:0;return x.r?-z:z}catch{return 0}};
  // Atado por un objeto Elegido: solo puede repetir el ataque con el que empezó desde que entró
  const atado=(w,t)=>{const r=p.yo[w];if(!ELIGE.test(r.i)||perdio(w,t))return '';let k='';for(const e of p.ev){if(e.t>=t)break;if(e.w!==w)continue;if(e.q==='e')k='';if(e.q==='m'&&e.k&&!k)k=e.k}return k};
  const nota=(t,por)=>sin.push({t,por});
  // Habilidades que puede tener ahora mismo: la de su mega si ya la hizo; si no, la vista o las de sus sets habituales
  const habs=(w,x)=>{if(esMega(w,x)){const s=(w>9?p.riv[w-10]:p.yo[w]).s,g=D.mons.filter(m=>m.of===s&&m.st);return g.flatMap(m=>m.a||[])}return w>9?hipotesis(w,x.t).l.map(z=>z.a):[p.yo[w].a]};
  // ¿El ataque habría llegado a ese rival? Señuelo, Vastaguardia, Pararrayos y compañía lo cambian, y proponerlo sería un error
  const llega=(k,r,x,ms)=>{const m=D.moves[k],am=amplio(k,x),suyo=q=>ms.some(e=>e.w>9&&!e.f&&q(e));if(suyo(e=>am?e.k==='wideguard':CEBO.test(e.k)&&e.w!==r)||m.r>0&&suyo(e=>e.k==='quickguard'))return false;
   const en=x.a[1].map(i=>i+10).filter(o=>ps(x,o)>0),hay=(l,H)=>l.some(o=>habs(o,x).some(h=>H.includes(h)));if(m.r>0&&hay(en,['armortail','queenlymajesty','dazzling']))return false;return am||!hay(en.filter(o=>o!==r),m.t==='Water'?['stormdrain']:m.t==='Electric'?['lightningrod']:[])};
  // Otra Vez y Anulación. No se lee a cuál de los míos se lo hizo, así que cuenta para los dos
  const previo=(e,k,n)=>p.ev.slice(0,p.ev.indexOf(e)).filter(z=>z.q==='m'&&z.w>9&&!z.f&&z.k===k&&z.t>e.t-n),usado=(w,hasta)=>p.ev.slice(0,hasta?p.ev.indexOf(hasta):0).filter(z=>z.q==='m'&&z.w===w&&z.k).at(-1)?.k;
  // Sombra Trampa o un ataque que atrapa: no se podía cambiar. Los de tipo Fantasma se van siempre
  const atrapado=(w,x)=>{if(P[p.yo[w].s].t.includes('Ghost'))return false;if(x.a[1].some(i=>ps(x,i+10)>0&&habs(i+10,x).some(h=>h==='shadowtag'||h==='arenatrap'))&&!habs(w,x).includes('shadowtag'))return true;
   const l=p.ev.filter(e=>e.t<x.t),en=l.map((e,i)=>e.q==='e'&&e.w===w?i:-1).reduce((a,b)=>Math.max(a,b),0);return l.slice(en).some(e=>e.q==='m'&&e.w>9&&!e.f&&(ATA.test(e.k)||ATRAPA.test(e.k)&&e.d?.some(d=>d[0]===w)))};

  for(let t=1;t<=ult;t++){
   const x=T.get(t);if(!x){nota(t,'No se leyó cómo empezaba el turno');continue}
   const E=p.ev.filter(e=>e.t===t),ms=E.filter(e=>e.q==='m');
   for(const a of x.a[0]){
    if(ps(x,a)<=0)continue;const yo=mio(a),mia=ms.find(e=>e.w===a);
    if(!yo){nota(t,'No se conocen tu set o tus puntos exactos');continue}
    if(!mia){if(!E.some(e=>e.w===a&&(e.q==='k'||e.q==='r')))nota(t,'No se leyó qué hizo tu Pokémon');continue}
    if(!mia.k){nota(t,'No se leyó tu movimiento');continue}
    if(previo(mia,'encore',3).some(e=>usado(a,e)===mia.k)){nota(t,'Otra Vez pudo obligarte a repetir el movimiento');continue}
    vistos.add(t+'.'+a);const lazo=atado(a,t),veto=[...previo(mia,'disable',5),...previo(mia,'torment',99)].map(e=>e.k==='torment'?usado(a,mia):usado(a,e)),puede=yo.m.filter(k=>k&&D.moves[k]&&D.moves[k].c!=='-'&&!NO.test(k)&&(!lazo||lazo===k)&&!veto.includes(k));
    if(!puede.length)continue;
    const real=(mia.d||[]).filter(d=>d[0]>9&&!d[3]);
    for(const r of x.a[1].map(i=>i+10)){
     const vida=ps(x,r);if(vida<=0)continue;
     // Si el rival se protegió, se fue o cayó ese turno, la alternativa no habría cambiado nada o no se puede saber
     if(E.some(e=>e.q==='m'&&e.x?.some(z=>z[0]===r&&z[1]==='p'))||ms.some(e=>e.w===r&&M.PROT.test(e.k))||E.some(e=>e.q==='k'&&e.w===r)||fuera(r,t,x))continue;
     const ya=real.filter(d=>d[0]===r).reduce((s,d)=>s+d[1]-d[2],0);
     const op=puede.filter(k=>(k!==mia.k||!ya)&&llega(k,r,x,ms)).map(k=>({k,g:dano(a,r,k,x)})).filter(o=>o.g?.hi>0).sort((m,n)=>n.g.lo-m.g.lo);
     if(!op.length)continue;const b=op[0],q=D.moves[b.k].q,resp=ms.find(e=>e.w===r&&e.k),orden=antes(a,r,x,b.k,resp?.k),rival=ms.filter(e=>e.w===r).flatMap(e=>(e.d||[]).filter(d=>d[0]<10)).reduce((s,d)=>s+d[1]-d[2],0);
     const base={t,a,r,vida,uso:mia.k,ya:Math.round(ya),en:real.filter(d=>d[0]!==r).map(d=>({w:d[0],q:d[1]-d[2],ko:d[2]===0})),alt:b.k,g:b.g,q:q||0,orden,rival:Math.round(rival),sets:hipotesis(r,t).l.length,campo:campo(x,a,r),sabe:hipotesis(r,t).sabe};
     // Con toda la vida, Banda Aguante o Robustez aguantan con 1 PS: si alguno de sus sets las lleva, no hay KO seguro
     const aguanta=vida>=99.5&&hipotesis(r,t).l.some(z=>z.i==='focussash'||z.a==='sturdy');
     // El Disfraz de Mimikyu para el primer golpe entero
     if(habs(r,x).includes('disguise')&&!p.ev.slice(0,p.ev.indexOf(mia)).some(e=>e.q==='m'&&e.d?.some(d=>d[0]===r)))continue;
     // Si con lo que hizo ya debilitó a otro, no fue un desperdicio
     if(base.en.some(e=>e.ko))continue;
     if(aguanta&&b.g.hi>=vida)continue;
     if(b.g.lo>=vida)out.push({...base,tipo:'ko',seguro:1,peso:70+rival*.4+(orden>0?20:0)-(q&&q<85?15:0)});
     else if(b.g.hi>=vida&&b.g.lo>=vida*.8)out.push({...base,tipo:'ko',seguro:0,peso:42+rival*.3+(orden>0?10:0)-(q&&q<85?15:0)});
     else if(ya>0&&b.k!==mia.k&&b.g.lo>ya*1.5&&b.g.lo-ya>15&&mia.k!=='fakeout'&&!amplio(mia.k,x)&&real.length===1)out.push({...base,tipo:'dano',seguro:1,peso:25+(b.g.lo-ya)*.5-(q&&q<85?10:0)})
    }
   }
   // Cambio defensivo: solo contra un ataque que ese rival ya había enseñado antes
   for(const e of ms){if(e.w<10||!e.k||!D.moves[e.k]||D.moves[e.k].c==='-'||amplio(e.k,x)||!p.ev.some(z=>z.q==='m'&&z.w===e.w&&z.k===e.k&&z.t<t))continue;
    for(const d of e.d||[]){const w=d[0],q=d[1]-d[2];if(w>9||q<45||!x.a[0].includes(w)||d[3]||atrapado(w,x))continue;
     const salio=M.salen(p,0).filter(z=>p.ev.some(v=>v.w===z&&v.t<t)||x.a[0].includes(z)),banca=salio.filter(z=>!x.a[0].includes(z)&&ps(x,z)>0&&mio(z));
     const z=banca.map(b=>({b,g:dano(e.w,b,e.k,x)})).map(o=>({...o,g:o.g||{lo:0,hi:0}})).filter(o=>o.g.hi<ps(x,o.b)&&o.g.hi<=q*.55).sort((m,n)=>m.g.hi-n.g.hi)[0];
     if(z)out.push({t,tipo:'cambio',a:w,r:e.w,b:z.b,vida:ps(x,w),uso:e.k,ya:Math.round(q),alt:e.k,g:z.g,q:0,orden:0,rival:Math.round(q),ko:d[2]===0,sets:hipotesis(e.w,t).l.length,campo:campo(x,e.w,z.b),sabe:hipotesis(e.w,t).sabe,seguro:1,en:[],peso:35+q*.3+(d[2]===0?20:0)})}}
  }
  function fuera(r,t,x){const s=[...T.values()].find(y=>y.t>t);return !!s&&!s.a[1].includes(r-10)&&ps(s,r)>0}
  function campo(x,a,d){const l=[];if(x.w)l.push(x.w);if(x.c)l.push(x.c);if(x.r)l.push('raro');if(x.v?.[ln(a)])l.push('afin');const s=x.p?.[ln(d)]||'';if(s)l.push('pantalla');for(const [w,b] of Object.entries(x.bo||{}))if((+w===a||+w===d)&&b.some(Boolean))l.push('bo');return [...new Set(l)]}
  // Una por turno y Pokémon, la que más pesaba
  const v=new Set,l=out.sort((a,b)=>b.peso-a.peso).filter(o=>{const c=o.t+'.'+o.a;if(v.has(c))return false;v.add(c);return true}),s=[...new Map(sin.map(x=>[x.t+x.por,x])).values()];
  return {l,sin:s,vistos:vistos.size,de,p}
 }
 return {decisiones}
})();
