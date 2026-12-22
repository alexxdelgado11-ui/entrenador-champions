// Partidas inventadas para las pruebas del Coach. No usan datos de nadie y nunca salen en la página
import {carga} from './carga.mjs';
export const YO=['Farigiraf','Incineroar','Rillaboom','Pelipper','Archaludon','Camerupt'],RIVALES=[['Latias','Grimmsnarl','Garchomp','Sylveon','Torkoal','Hatterene'],['Pelipper','Archaludon','Basculegion','Rillaboom','Incineroar','Sinistcha'],['Whimsicott','Garchomp','Tyranitar','Excadrill','Incineroar','Rillaboom']];
export function contexto(archivos=[]){
 const ctx=carga(['analisis.js','coach-modelo.js','storage-partidas.js','partidas.js',...archivos]);
 ctx.LS=new Map;ctx.lsFalso={g:(k,d)=>ctx.LS.has(k)?JSON.parse(ctx.LS.get(k)):d,s:(k,v)=>ctx.LS.set(k,JSON.stringify(v)),crudo:k=>ctx.LS.get(k)??null,pon:(k,t)=>ctx.LS.set(k,t),quita:k=>ctx.LS.delete(k)};
 ctx.corre(`Object.assign(globalThis,{CoachModelo,Almacen,Partidas});Partidas.inicia({D,P,limpio,ls:lsFalso});globalThis.J={D,P,limpio};
 globalThis.analiza=R=>analizaPartida(R,{D,P,golpe,velo,stat,forma,elegido4,nom,mov,obj,tipo:s=>P[s].t.map(t=>TY[t][0])})`);
 return ctx
}
export const T0=Date.UTC(2026,11,5,18);
export function azar(z){return n=>{z=(z*1103515245+12345)&0x7fffffff;return Math.floor(z/0x7fffffff*n)%n}}
// Un equipo de seis con movimientos que aprende cada uno
export function equipo(ctx,l=YO,cambios={}){const {D,P}=ctx.J;return l.map(s=>{const o={Farigiraf:['trickroom','psychic','protect','helpinghand'],Incineroar:['fakeout','flareblitz','partingshot','throatchop'],Rillaboom:['fakeout','woodhammer','grassyglide','uturn'],Pelipper:['tailwind','hurricane','protect','weatherball'],Archaludon:['protect','flashcannon','dragonpulse','electroshot'],Camerupt:['protect','earthpower','heatwave','ancientpower']}[s]||P[s].m.slice(0,4).map(i=>D.mk[i]);return JSON.parse(JSON.stringify(ctx.J.limpio({s,i:{Farigiraf:'sitrusberry',Incineroar:'lifeorb',Rillaboom:'assaultvest'}[s]||'leftovers',a:P[s].a[0],n:'Modest',m:o,p:[20,0,10,26,4,6],...cambios[s]})))})}
let serie=0;
// r: resultado. lead: puestos de la salida. tr: turno en el que el rival pone Espacio Raro. t1: pierdo uno en el turno 1. sinK: movimientos sin leer
export function partida(ctx,{id,ts=T0,r='G',lead=[0,1],riv=RIVALES[0],mons,eq='Equipo prueba',semilla=1,turnos=5,tr=0,t1=0,sinK=0,reg='M-D',vi,ret,dur=420}={}){
 mons??=equipo(ctx);const z=azar(semilla*7919+13),ev=[],tu=[],PS=[[100,100,100,100,100,100],[100,100,100,100,100,100]],act=[[...lead],[0,1]],vistos=[[[],[],[],[],[],[]],[[],[],[],[],[],[]]],{D,P}=ctx.J;let raro=0;
 const at=s=>P[s].m.map(i=>D.mk[i]).filter(k=>D.moves[k].c!=='-'&&D.moves[k].p>50),foto=t=>tu.push({t,a:act.map((a,n)=>a.filter(i=>PS[n][i]>0)),ps:PS.map(l=>l.map(Math.round)),bo:{},st:{},mg:[],w:'',c:'',v:[0,0],r:raro?1:0,p:['','']});
 for(const n of [0,1])for(const i of act[n])ev.push({t:1,q:'e',w:n*10+i});
 for(let t=1;t<=turnos;t++){foto(t);
  if(tr===t){ev.push({t,q:'m',w:10,k:'trickroom'});vistos[1][0].push('trickroom');raro=t}
  for(const [n,k] of [[0,0],[1,0],[0,1],[1,1]]){const i=act[n][k];if(i==null||PS[n][i]<=0||tr===t&&n===1&&k===0)continue;const s=n?riv[i]:mons[i].s,M=n?at(s):mons[i].m.filter(k=>D.moves[k]?.c!=='-'),mv=M[z(M.length)]||'protect',ob=act[1-n].filter(j=>j!=null&&PS[1-n][j]>0),j=ob[z(ob.length||1)];if(j==null)continue;
   const gana=r==='G'?n===0:n===1,q=t1&&t===1&&n===1?100:(gana?22:9)+z(gana?38:22),de=PS[1-n][j],a=Math.max(0,Math.round(de-q)),nada=sinK>0&&sinK--;if(!nada&&!vistos[n][i].includes(mv))vistos[n][i].push(mv);
   ev.push({t,q:'m',w:n*10+i,k:nada?'':mv,d:[[(1-n)*10+j,de,a]]});PS[1-n][j]=a;if(!a){ev.push({t,q:'k',w:(1-n)*10+j});act[1-n][act[1-n].indexOf(j)]=null}}
  for(const n of [0,1])for(const k of [0,1])if(act[n][k]==null){const i=[0,1,2,3,4,5].find(i=>PS[n][i]>0&&!act[n].includes(i)&&unos(n).size<4);if(i!=null){act[n][k]=i;ev.push({t,q:'e',w:n*10+i})}}}
 function unos(n){return new Set(ev.filter(e=>e.q==='e'&&(e.w>9?1:0)===n).map(e=>e.w))}
 foto(turnos+1);
 const sal=unos(1);
 return {v:1,id:id||('t'+(serie++).toString(36).padStart(7,'0')),ts,dur,res:r==='?'?'':r,...(ret?{ret:1}:{}),...(vi?{vi:1}:{}),reg,eq,
  yo:mons.map((x,i)=>({s:x.s,i:x.i,a:x.a,n:x.n,m:x.m.filter(Boolean),p:x.p,v:vistos[0][i],pt:1,rl:1,du:''})),riv:riv.map((s,i)=>sal.has(10+i)?{s,i:'lifeorb',a:P[s].a[0],n:'Hardy',m:[...new Set([...vistos[1][i],...at(s)])].slice(0,4),p:[0,0,0,0,0,0],v:vistos[1][i].slice(0,4),ic:0,ob:0}:{s,v:[]}),ev,tu}
}
export const apunte=(o={})=>({id:'m'+(serie++).toString(36).padStart(8,'0'),ts:T0,team:'',tn:'Equipo prueba',mine:['Farigiraf','Incineroar','Rillaboom','Pelipper'],riv:RIVALES[0].slice(),res:'G',txt:'',an:null,...o});
// Un historial de n partidas repartidas en el tiempo, siempre el mismo con la misma semilla
export function historial(ctx,n,{desde=T0-n*9e5,paso=9e5,semilla=1}={}){const z=azar(semilla*31+7);return Array.from({length:n},(_,i)=>partida(ctx,{id:'h'+semilla+'x'+i.toString(36).padStart(5,'0'),ts:desde+i*paso,r:z(100)<56?'G':'P',lead:[[0,1],[1,2],[3,4],[0,5]][z(4)],riv:RIVALES[z(3)],semilla:semilla*1000+i,turnos:3+z(6),tr:z(4)===0?1:0,t1:z(6)===0?1:0,sinK:z(5)===0?z(4):0}))}
