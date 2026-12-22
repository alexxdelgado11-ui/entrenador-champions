// Tablero de Partidas: sesiones, balance, partidas destacadas y la fila que comparten la lista y las ventanas.
// Recibe resúmenes (coach-modelo.js → resume). No guarda nada: todo sale de las partidas que ya hay.
const Tablero=(()=>{
 const SALTO=3*36e5,DEST=3,sabe=r=>r.res==='G'||r.res==='P'||r.res==='E';
 // Una sesión son partidas seguidas con menos de 3 horas entre el final de una y el principio de la siguiente. La más reciente, primero
 function sesiones(L){
  const o=[];let fin=-Infinity;
  for(const r of L.slice().sort((a,b)=>a.ts-b.ts)){const nueva=r.ts-fin>=SALTO,final=r.ts+(r.dur||0)*1000;if(nueva)o.push({ini:r.ts,l:[],g:0,p:0,e:0});fin=nueva?final:Math.max(fin,final);const s=o.at(-1);s.fin=fin;s.l.push(r);if(r.res==='G')s.g++;if(r.res==='P')s.p++;if(r.res==='E')s.e++}
  return o.reverse()
 }
 // Victorias menos derrotas, partida a partida, de la más antigua a la más reciente
 function balance(L){let v=0;return L.filter(sabe).sort((a,b)=>a.ts-b.ts).map((r,i)=>({t:r.ts,i:i+1,res:r.res,v:v+=r.res==='G'?1:r.res==='P'?-1:0}))}
 const caidos=l=>l.filter(x=>x.c).length;
 // De 1 a 5 estrellas según lo reñida que fue, y por qué. Solo con registro de turnos fiable y resultado: si no, null
 function interes(r){
  if(!r.turnos||r.res!=='G'&&r.res!=='P'||r.cal>=0&&r.cal<50)return null;
  const n=r.modo==='I'?3:4,yo=caidos(r.m),riv=caidos(r.r),gana=r.res==='G',por=[];let k=1;const da=(p,t)=>{k+=p;por.push(t)};
  if(gana)k++;
  if(gana&&r.mn<=-2)da(2,'Gran remontada');else if(gana&&r.mn<0)da(1,'Remontada');
  if(!gana&&r.mx>=2)da(1,'Perdida yendo por delante');
  if(!r.ret){if(gana&&yo===n-1)da(2,'Ganas con uno en pie');if(!gana&&riv===n-1)da(1,'Se escapa por uno');if(gana&&!yo&&riv===n)da(1,'Sin perder a ninguno')}
  if(r.tur>=8)da(1,'Combate largo');
  return {n:Math.min(5,k),por}
 }
 const destacada=r=>(interes(r)?.n||0)>=DEST;
 // Línea pequeña sin ejes para la tarjeta del balance
 function chispa(P){
  if(P.length<2)return '';const v=P.map(p=>p.v),lo=Math.min(...v),hi=Math.max(...v),X=i=>i/(P.length-1)*300,Y=y=>hi===lo?26:4+(hi-y)/(hi-lo)*44,l=v.map((y,i)=>X(i).toFixed(1)+' '+Y(y).toFixed(1)).join('L');
  return `<svg class="tb-ch" viewBox="0 0 300 52" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="M${l}L300 52L0 52Z"/><path class="l" d="M${l}"/></svg>`
 }
 const RES={G:'Victoria',P:'Derrota',E:'Empate','':'Sin resultado'},estrellas=n=>`<span class="tb-st" role="img" aria-label="${n} de 5">${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>`;
 // ic(especie,clase) pinta el icono; num es el puesto en la sesión; cuando, la fecha u hora ya escrita; antes, lo que va al principio (la casilla de marcar)
 function fila(r,{ic,esc,cuando,num,cal='',antes='',extra=''}){
  const ko=l=>new Set(l.filter(x=>x.c).map(x=>x.s)),yo=ko(r.m),riv=ko(r.r),fuera=r.riv.filter(s=>!r.sr.includes(s)),x=interes(r),nota=[r.turnos?`${r.tur} ${r.tur===1?'turno':'turnos'}`:'sin registro de turnos',r.ret?'retirada':'',r.corr?'corregida':''].filter(Boolean);
  // Los rivales que no salieron van apagados; si no se sabe quién salió, van todos igual
  const suyos=r.sr.length?r.sr.map(s=>ic(s,riv.has(s)?'ko':'')).join('')+fuera.map(s=>ic(s,'no')).join(''):r.riv.map((s,i)=>ic(s,i>3?'tb-mas':'')).join('');
  return `<button class="tb-fila ${r.res||'N'}" data-p="${esc(r.id)}"${extra}>${antes}<span class="tb-res">${RES[r.res]||RES['']}</span><span class="tb-num">${num?`<b>Partida ${num}</b>`:''}<small><span data-nt>${esc(cuando)}</span>${nota.map(t=>` · <span>${t}</span>`).join('')}</small></span><span class="tb-eq"><span class="pt-fila">${r.sy.map(s=>ic(s,yo.has(s)?'ko':'')).join('')}</span>${r.riv.length||r.sr.length?`<i data-nt>VS</i><span class="pt-fila">${suyos}</span>`:''}</span>${x?`<span class="tb-est${x.n<DEST?' tb-po':''}">${estrellas(x.n)}${x.por.length?`<small>${x.por.slice(0,2).map(t=>`<span>${t}</span>`).join(' · ')}</small>`:''}</span>`:'<span class="tb-est"></span>'}<span class="tb-dcha">${r.turnos?`<b class="tb-ko" title="KO hechos y sufridos" data-nt>${riv.size} – ${yo.size}</b>`:''}${cal}</span></button>`
 }
 return {SALTO,DEST,sesiones,balance,interes,destacada,chispa,estrellas,fila,RES}
})();
