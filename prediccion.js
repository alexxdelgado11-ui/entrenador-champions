// Qué va a sacar el rival y qué se sabe ya de él. Lo usan el panel de OBS (panel.js) y la vista «Rival» de Mi equipo (rival.js).
// No hay ninguna fuente que diga a quién sacan los rivales en los torneos: publican los seis, no los cuatro. Por eso el porcentaje sale de tres cosas:
// cómo le va a cada uno suyo contra los tuyos, si unos necesitan a otros (el que pone la lluvia y el que corre con ella) y a quién han sacado los rivales en tus partidas.
// Los pesos se ajustaron el 28-12-2026 con 41 partidas reales (scripts/prediccion-ajuste.mjs). Es una estimación: nunca se enseña como segura.
const Prediccion=(()=>{
 // repite: volver a sacar a los de la otra vez, si es el mismo equipo. elige: contar con la predicción al recomendar mis cuatro. cruce: lo que pesa cómo le va contra mí. gente: lo que pesa a quién sacan. junto: parejas que se necesitan. mega: llevar una; dosMegas: llevar dos
 const PESO={cruce:1.5,gente:.6,junto:.4,mega:.4,dosMegas:-.9,frena:8,repite:1,elige:1};
 const combina=(n,k,d=0)=>k?Array.from({length:n-d},(_,i)=>i+d).flatMap(i=>combina(n,k-1,i+1).map(l=>[i,...l])):[[]];
 const suma=l=>l.reduce((a,b)=>a+b,0);
 // Partidas guardadas → lo justo para comparar: los seis, quién salió, cómo acabó y qué llevaba
 function deRegistro(L){
  const o=[];for(const p of L||[]){const r=(p?.riv||[]).filter(x=>x?.s);if(!Number.isFinite(p?.ts)||r.length<4)continue;
   o.push({id:p.id,ts:p.ts,res:p.res||'',eq:p.eq||'',reg:p.reg||'',seis:r.map(x=>x.s),vino:r.filter(x=>x.m||x.v?.length).map(x=>x.s),mios:(p.yo||[]).filter(x=>x?.s).map(x=>x.s),
    sets:r.filter(x=>x.m).map(x=>({s:x.s,v:[...(x.v||[])],...(x.ic?{i:x.i}:{}),...(x.ac?{a:x.a}:{})}))})}
  return o
 }
 // Junta el historial guardado con las partidas nuevas, sin repetir. tope: para que no crezca sin fin
 function junta(viejo,nuevo,tope=400){const m=new Map;for(const p of [...(viejo||[]),...(nuevo||[])])if(p?.id&&Array.isArray(p.seis))m.set(p.id,p);return [...m.values()].sort((a,b)=>a.ts-b.ts).slice(-tope)}
 const base=s=>s.replace(/-(F|Mega.*)$/,'');
 // De cada Pokémon, cuántas veces lo llevaban y cuántas lo sacaron. Solo cuentan las partidas en las que se vio al menos a tres
 function tasas(H){const t={};for(const p of H||[]){if(p.vino.length<3)continue;for(const s of p.seis){const q=t[base(s)]??=[0,0];q[1]++;if(p.vino.includes(s))q[0]++}}return t}
 // Con pocas veces manda la media: 4 de 6
 const tasa=(T,s,k)=>{const q=T[base(s)]||[0,0],m=k/6;return (q[0]+PESO.frena*m)/(q[1]+PESO.frena)};
 // V[j][i]: lo bien que le va al suyo j contra el mío i (de -1 a 1). o: piedra[j], piden: [[j, k]…] j necesita a k, T: tasas, k: cuántos se sacan
 function cuales(V,especies,{piedra=[],piden=[],T={},k=4,previas=[]}={}){
  const n=V.length,m=V[0]?.length||0;if(n<=k||!m)return null;
  const L=combina(n,k).map(l=>{
   const x=Array.from({length:m},(_,i)=>{const s=l.map(j=>V[j][i]).sort((a,b)=>b-a);return s[0]+.45*(s[1]??0)}),g=l.filter(j=>piedra[j]).length;
   const u=PESO.cruce*(suma(x)/m+.5*Math.min(...x))+PESO.gente*suma(l.map(j=>{const p=tasa(T,especies[j],k);return Math.log(p/(1-p))}))+PESO.junto*suma(piden.map(([a,b])=>l.includes(a)?l.includes(b)?1:-1:0))+(previas.length?PESO.repite*suma(previas.map(v=>l.filter(j=>v.includes(especies[j])).length/v.length-k/n))/Math.sqrt(previas.length):0)+(g?PESO.mega:0)+PESO.dosMegas*Math.max(0,g-1);
   return {l,u}});
  const M=Math.max(...L.map(x=>x.u)),z=suma(L.map(x=>x.p=Math.exp(x.u-M)));for(const x of L)x.p/=z;L.sort((a,b)=>b.p-a.p);
  return {combos:L.map(({l,p})=>({l,p})),cada:Array.from({length:n},(_,j)=>suma(L.filter(x=>x.l.includes(j)).map(x=>x.p)))}
 }
 // Quién necesita a quién: el que corre o pega con un clima o un campo, y el que lo pone. hab(j) y movs(j) son lo que lleva o suele llevar
 const PIDE={swiftswim:'Rain',chlorophyll:'Sun',solarpower:'Sun',sandrush:'Sand',sandforce:'Sand',slushrush:'Snow',surgesurfer:'Electric'},PONE={drizzle:'Rain',drought:'Sun',sandstream:'Sand',sandspit:'Sand',snowwarning:'Snow',electricsurge:'Electric',psychicsurge:'Psychic',grassysurge:'Grassy'};
 function parejas(especies,hab,movs){
  const pone=especies.map((_,j)=>hab(j).map(h=>PONE[h]).find(Boolean)),o=[];
  especies.forEach((s,j)=>{const v=hab(j).map(h=>PIDE[h]).find(Boolean)||(movs(j).includes('expandingforce')?'Psychic':movs(j).includes('auroraveil')?'Snow':null);
   if(v&&pone[j]!==v){const k=pone.indexOf(v);if(k>=0&&k!==j)o.push([j,k])}
   if(s==='Dondozo'){const k=especies.findIndex(x=>x.startsWith('Tatsugiri'));if(k>=0)o.push([j,k],[k,j])}});return o
 }
 // Partidas contra ese equipo o uno casi igual: los seis, o cinco de los seis. Primero la más parecida y la más nueva
 function antes(H,seis){
  if(seis.length<5)return [];const q=new Set(seis);
  return (H||[]).map(p=>({...p,igual:p.seis.filter(s=>q.has(s)).length})).filter(p=>p.igual>=5||p.igual===seis.length).sort((a,b)=>b.igual-a.igual||b.ts-a.ts)
 }
 // Victorias y derrotas con cada equipo mío y contra cada Pokémon rival
 function cuentas(H){
  const eq={},mon={},mete=(o,k,r)=>{const q=o[k]??={g:0,p:0,n:0};q.n++;if(r==='G')q.g++;if(r==='P')q.p++};
  for(const p of H||[]){if(p.eq)mete(eq,p.eq,p.res);for(const s of p.vino)mete(mon,s,p.res)}return {eq,mon}
 }
 return {PESO,deRegistro,junta,tasas,cuales,parejas,antes,cuentas,combina}
})();
globalThis.Prediccion=Prediccion;
