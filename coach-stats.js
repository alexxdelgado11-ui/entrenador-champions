// Estadísticas de las partidas. Recibe resúmenes (coach-modelo.js → resume) y devuelve cifras: ni pantalla ni almacén.
// Cada bloque dice cuántas partidas ha usado (n) y cuántas ha dejado fuera y por qué (fuera). Fórmulas en docs/COACH.md.
const CoachStats=(()=>{
 const M=CoachModelo,sabe=r=>r.res==='G'||r.res==='P'||r.res==='E',pct=(a,b)=>b?a/b*100:null;
 // Intervalo de Wilson al 95 % para una proporción. Con pocas partidas sale ancho, que es justo lo que hay que ver
 function wilson(g,n,z=1.96){if(!n)return null;const p=g/n,d=1+z*z/n,c=p+z*z/(2*n),m=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n));return [Math.max(0,(c-m)/d*100),Math.min(100,(c+m)/d*100)]}
 // Cuánto vale una muestra. No es significación estadística: solo pone palabras al tamaño
 const MUESTRA=[[20,'alta','Mayor evidencia descriptiva'],[10,'media','Tendencia orientativa'],[5,'baja','Tendencia inicial'],[0,'nula','Datos insuficientes']],nivel=n=>MUESTRA.find(m=>n>=m[0]);
 // El porcentaje de victorias se calcula sobre las partidas con resultado: victorias / (victorias + derrotas + empates)
 function cuenta(L){let g=0,p=0,e=0,x=0;for(const r of L)r.res==='G'?g++:r.res==='P'?p++:r.res==='E'?e++:x++;const n=g+p+e;return {n:L.length,g,p,e,x,con:n,wr:pct(g,n),ic:wilson(g,n),nivel:nivel(n)[1]}}
 const media=l=>l.length?l.reduce((a,b)=>a+b,0)/l.length:null;
 // Apartados de calidad: con menos del mínimo, esa partida no entra en ese análisis
 let MIN=M.CALIDAD.minimos;const minimos=c=>{MIN=c.minimos};
 const cat=(r,c)=>r.cc[M.CATS.indexOf(c)],min=c=>MIN[c]??50;
 function separa(L,pasos){const fuera={};let l=L;for(const [t,f] of pasos){const q=l.filter(f);if(q.length<l.length)fuera[t]=l.length-q.length;l=q}return {l,fuera}}
 const CON_TURNOS=['Sin registro del lector',r=>r.turnos],CON_RES=['Sin resultado',sabe],CON_MOV=['Movimientos poco leídos',r=>cat(r,'movimientos')>=min('movimientos')],CON_VIDA=['Vida poco leída',r=>cat(r,'vida')>=min('vida')];

 function general(L){
  const c=cuenta(L),l=L.filter(sabe).sort((a,b)=>b.ts-a.ts),T=L.filter(r=>r.turnos),q=L.filter(r=>r.cal>=0);let act=0;for(const r of l){if(r.res!==l[0].res)break;act++}
  let g=0,p=0,mg=0,mp=0;for(const r of l){g=r.res==='G'?g+1:0;p=r.res==='P'?p+1:0;mg=Math.max(mg,g);mp=Math.max(mp,p)}
  const m=Math.min(10,Math.floor(l.length/2));
  return {...c,racha:l.length?{res:l[0].res,n:act}:null,mejor:mg,peor:mp,dur:media(T.filter(r=>r.dur>0).map(r=>r.dur)),tur:media(T.map(r=>r.tur)),cal:media(q.map(r=>r.cal)),calN:q.length,forma:l.slice(0,10).map(r=>r.res),ahora:m>=3?cuenta(l.slice(0,m)):null,antes:m>=3?cuenta(l.slice(m,2*m)):null,regs:[...new Set(L.map(r=>r.reg))],modos:[...new Set(L.map(r=>r.modo))]}
 }
 // Grupos por día, semana (de lunes a domingo) o mes, en la hora local
 const inicio=(ts,de)=>{const d=new Date(ts);d.setHours(0,0,0,0);if(de==='semana')d.setDate(d.getDate()-(d.getDay()+6)%7);if(de==='mes')d.setDate(1);return d.getTime()};
 function agrupa(L,f){const m=new Map;for(const r of L)for(const k of [].concat(f(r)))if(k!=null&&k!==''){if(!m.has(k))m.set(k,[]);m.get(k).push(r)}return m}
 const serie=(L,de='semana')=>[...agrupa(L,r=>inicio(r.ts,de))].sort((a,b)=>a[0]-b[0]).map(([t,l])=>({t,...cuenta(l)}));
 // Porcentaje de victorias de las últimas k partidas, partida a partida
 function movil(L,k=10,{vale=sabe,si=r=>r.res==='G'}={}){const l=L.filter(vale).sort((a,b)=>a.ts-b.ts),o=[];for(let i=k-1;i<l.length;i++)o.push({t:l[i].ts,i:i+1,wr:pct(l.slice(i-k+1,i+1).filter(si).length,k)});return o}
 // Errores que se pueden contar partida a partida: en cuáles se puede mirar y en cuáles pasó
 const ERRORES={t1:{n:'Pierdes a uno en el turno 1',vale:r=>r.turnos,si:r=>r.t1[0]>0},ventaja:{n:'Pierdes yendo por delante',vale:r=>r.turnos&&r.mx>0&&sabe(r),si:r=>r.res==='P'}};
 const veces=(L,e)=>{const l=L.filter(e.vale),g=l.filter(e.si).length;return {g,con:l.length,wr:pct(g,l.length)}},serieDe=(L,e,de='semana')=>[...agrupa(L.filter(e.vale),r=>inicio(r.ts,de))].sort((a,b)=>a[0]-b[0]).map(([t,l])=>({t,...veces(l,e)}));
 const por=(L,f,extra)=>[...agrupa(L,f)].map(([k,l])=>({k,ids:l.map(r=>r.id),...cuenta(l),...(extra?.(k,l)||{})})).sort((a,b)=>b.n-a.n||(b.wr??-1)-(a.wr??-1));

 // Pokémon propios. e: 2 entró al campo · 1 elegido, pero no se sabe si entró · 0 no se sabe si se eligió · −1 no se eligió (ya se vieron los otros cuatro)
 function pokemon(L){
  const m=new Map,de=s=>{if(!m.has(s))m.set(s,{s,equipo:0,sel:0,no:0,sinSaber:0,campo:0,L:[],lead:[],res:[],ko:0,cae:0,g:0,x:0,vida:0,mv:{},con:new Map});return m.get(s)};
  for(const r of L){const el=r.m.filter(x=>x.e>0).map(x=>x.s);
   for(const x of r.m){const o=de(x.s);o.equipo++;if(x.e===0){o.sinSaber++;continue}if(x.e<0){o.no++;continue}o.sel++;if(x.e===2)o.campo++;o.L.push(r);(x.l?o.lead:o.res).push(r);
    for(const s of el)if(s!==x.s){if(!o.con.has(s))o.con.set(s,[]);o.con.get(s).push(r)}
    if(x.e===2){o.ko+=x.k||0;if(x.c)o.cae++;if(cat(r,'vida')>=min('vida')){o.vida++;o.g+=x.g||0;o.x+=x.x||0}if(cat(r,'movimientos')>=min('movimientos'))for(const k in x.mv||{})if(k){const q=o.mv[k]??=[0,0,0,0];x.mv[k].forEach((v,i)=>q[i]+=v)}}}}
  return [...m.values()].map(({L,lead,res,con,mv,...o})=>{const c=cuenta(L),par=[...con].map(([s,l])=>({s,...cuenta(l)})).filter(p=>p.con>=5).sort((a,b)=>b.wr-a.wr||b.con-a.con)[0]||null;
   return {...o,...c,ids:L.map(r=>r.id),pSel:pct(o.sel,o.sel+o.no),pSelN:o.sel+o.no,nLead:lead.length,pLead:pct(lead.length,o.sel),enLead:cuenta(lead),enReserva:cuenta(res),vive:pct(o.campo-o.cae,o.campo),dano:o.vida?o.g/o.vida:null,recibe:o.vida?o.x/o.vida:null,mov:Object.entries(mv).map(([k,q])=>({k,n:q[0],dano:q[2]?q[1]/q[2]:null,golpes:q[2],fallos:q[3]})).sort((a,b)=>b.n-a.n),par}}).sort((a,b)=>b.sel-a.sel||b.equipo-a.equipo)
 }
 // Partidas que no entran en el daño ni en los movimientos de la tabla de Pokémon, y por qué
 const pokemonFuera=L=>({dano:separa(L,[CON_TURNOS,CON_VIDA]).fuera,mov:separa(L,[CON_TURNOS,CON_MOV]).fuera});
 // Salidas. El orden no cuenta: A + B es lo mismo que B + A. En dobles hacen falta los dos; en individuales, uno
 const llave=(l,modo)=>l.length>=(modo==='I'?1:2)?(modo==='I'?l.slice(0,1):l.slice().sort()).join('+'):'';
 function leads(L,lado='le'){
  const {l,fuera}=separa(L,[['Salida sin leer',r=>!!llave(r[lado],r.modo)]]),t=l.length;
  return {n:t,fuera,l:por(l,r=>llave(r[lado],r.modo),(k,l)=>{const T=l.filter(r=>r.turnos),v=T.filter(r=>cat(r,'vida')>=min('vida'));return {mons:k.split('+'),uso:pct(l.length,t),t1:pct(T.filter(r=>r.t1[0]).length,T.length),t1N:T.length,dif2:media(v.map(r=>r.d2[0]-r.d2[1])),contra:lado==='le'?por(l.filter(r=>llave(r.lr,r.modo)),r=>llave(r.lr,r.modo)).slice(0,3).map(x=>({...x,mons:x.k.split('+')})):[]}})}
 }
 // Rivales: «visto» es que iba en su equipo de seis; «usado», que salió al campo
 function matchups(L){
  const {l:usados,fuera}=separa(L,[['No se sabe quién salió',r=>r.sr.length>0]]),nucleos=r=>{const s=r.sr.slice().sort(),o=[];for(let i=0;i<s.length;i++)for(let j=i+1;j<s.length;j++)o.push(s[i]+'+'+s[j]);return o};
  const par=x=>({...x,mons:x.k.split('+')});
  return {fuera,visto:por(L,r=>[...new Set(r.riv)]),usado:por(usados,r=>[...new Set(r.sr)]),leads:leads(L,'lr'),nucleos:por(usados,nucleos).filter(x=>x.n>1).map(par),equipos:por(L.filter(r=>r.riv.length>3),r=>r.riv.slice().sort().join('+')).filter(x=>x.n>1).map(par)}
 }
 // Estrategias por lado (1 el rival, 0 yo): usada, sin confirmar o solo posible. Nunca se suman entre sí
 function estrategias(L,lado=1){
  const {l,fuera}=separa(L,[CON_TURNOS]);
  return {n:l.length,fuera,l:M.ESTRATEGIAS.map(e=>{const q=v=>l.filter(r=>r.es[lado][e.id]===v),u=q('u'),c=q('c'),p=q('p');return {id:e.id,n:e.n,usada:{...cuenta(u),ids:u.map(r=>r.id)},duda:c.length,posible:p.length,sin:cuenta(l.filter(r=>r.es[lado][e.id]!=='u'))}}).filter(e=>e.usada.n||e.duda||e.posible).sort((a,b)=>b.usada.n-a.usada.n||b.duda-a.duda)}
 }
 const FAM={apoyo:'helpinghand followme ragepowder partingshot taunt encore willowisp spore sleeppowder yawn snarl haze allyswitch coaching decorate'.split(' ')};
 function movimientos(L,J){
  const {l,fuera}=separa(L,[CON_TURNOS,CON_MOV]),m=new Map,sin=new Map;let pro=0,apoyo=0,vel=0,fallos=0,ent=0,tot=0;const V=M.EST;
  for(const r of l)for(const x of r.m){if(x.e!==2)continue;ent+=x.en||0;
   for(const k in x.mv||{}){if(!k)continue;const q=x.mv[k],c=x.s+'·'+k,o=m.get(c)||{s:x.s,k,n:0,d:0,dn:0,f:0,par:0};o.n+=q[0];o.d+=q[1];o.dn+=q[2];o.f+=q[3];o.par++;m.set(c,o);tot+=q[0];fallos+=q[3];if(M.PROT.test(k))pro+=q[0];else if(V.velocidad.m.includes(k)||k==='tailwind'||k==='trickroom')vel+=q[0];else if(FAM.apoyo.includes(k))apoyo+=q[0]}
   // Solo se puede decir que un movimiento no se usó si el set era conocido y se leyó bien esa partida
   if(x.set)for(const k of x.set){const c=x.s+'·'+k,o=sin.get(c)||{s:x.s,k,par:0,usa:0};o.par++;if(x.mv?.[k])o.usa++;sin.set(c,o)}}
  return {n:l.length,fuera,l:[...m.values()].map(o=>({...o,dano:o.dn?o.d/o.dn:null})).sort((a,b)=>b.n-a.n),nunca:[...sin.values()].filter(o=>o.par>=3).map(o=>({...o,p:pct(o.usa,o.par)})).sort((a,b)=>a.p-b.p||b.par-a.par),total:tot,pro,apoyo,vel,fallos,entradas:ent}
 }
 // Compara dos muestras. La diferencia va en puntos porcentuales y solo se da con partidas en las dos
 const compara=(A,B)=>{const a=cuenta(A),b=cuenta(B);return {a,b,dif:a.wr==null||b.wr==null?null:b.wr-a.wr,solapan:!!a.ic&&!!b.ic&&a.ic[0]<=b.ic[1]&&b.ic[0]<=a.ic[1]}};
 const ultimas=(L,n)=>{const l=L.filter(sabe).sort((a,b)=>b.ts-a.ts);return l.length<n+1?null:{...compara(l.slice(n,2*n),l.slice(0,n)),n}};
 function versiones(L,V){return V.map(v=>{const l=L.filter(r=>r.ver===v.id),e=estrategias(l).l.filter(e=>e.usada.con);return {v,...cuenta(l),ids:l.map(r=>r.id),estrategias:e,pokemon:pokemon(l),serie:serie(l)}})}
 function calidad(L){const q=L.filter(r=>r.cal>=0),n={alta:0,buena:0,parcial:0,insuficiente:0,'':L.length-q.length};for(const r of q)n[M.nivelCal(r.cal)]++;return {n:L.length,media:media(q.map(r=>r.cal)),con:q.length,niveles:n,cats:Object.fromEntries(M.CATS.map(c=>[c,media(L.map(r=>cat(r,c)).filter(v=>v>=0))])),corregidas:L.filter(r=>r.corr).length}}
 // Todo lo que no se vio ni lo confirmó nadie se quita: daño de autor dudoso, regulación o modalidad deducidas y versiones enlazadas por fecha
 const seguro=L=>L.filter(r=>!['inf','est'].includes(r.regO)&&!['inf','est'].includes(r.modoO)).map(r=>r.verO==='inf'?{...r,ver:'',verO:'des'}:r);
 return {ERRORES,veces,serieDe,pokemonFuera,minimos,wilson,nivel,MUESTRA,cuenta,general,serie,movil,por,pokemon,leads,matchups,estrategias,movimientos,compara,ultimas,versiones,calidad,seguro,separa,agrupa,inicio,llave,media,pct,sabe,cat}
})();
