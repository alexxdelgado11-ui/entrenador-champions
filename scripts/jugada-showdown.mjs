// Pone a prueba la jugada que propone el panel: juega partidas enteras en Pokémon Showdown (regulación M-D) contra un rival que siempre busca el golpe que más quita.
// Cada pareja de equipos se juega dos veces, cambiando de lado, para que no gane el equipo sino quien decide. El panel solo sabe del rival lo que se ha visto.
//   node scripts/jugada-showdown.mjs                120 parejas de equipos, repartidas en varios procesos
//   node scripts/jugada-showdown.mjs --parejas 30   menos
//   node scripts/jugada-showdown.mjs --pesos '{"vida":.6}'   prueba otros pesos de jugada.js; --semilla N cambia las partidas
//   node scripts/jugada-showdown.mjs --seleccion  mide solo qué cuatro sacar: el panel elige, el otro lado saca cuatro al azar y los dos juegan igual
//   node scripts/jugada-showdown.mjs --seleccion --prediccion   los dos eligen con el panel: uno con la selección aprendida y lo que espera del otro, y el otro con la fórmula de antes
//   --reales  juega con equipos de seis publicados en torneos; --panel  en la selección, los dos mueven con el panel en vez de ir al golpe más fuerte
//   node scripts/jugada-showdown.mjs --relevo     mide solo a quién sacar cuando cae uno o vuelve con su ataque: el panel elige, el otro lado saca al primero que queda y los dos juegan igual
//   node scripts/jugada-showdown.mjs --contra otra-jugada.js   el rival no es el del golpe más fuerte, sino otra versión del mismo cerebro
//   node scripts/jugada-showdown.mjs --control      los dos lados juegan al golpe que más quita: tiene que salir cerca del 50 %
// Necesita npm ci --omit=dev --prefix combates
import {createRequire} from 'node:module';
import {fork} from 'node:child_process';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ctx,equipo} from './combate.mjs';
import {WEB} from './carga.mjs';

const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]??true},AQUI=fileURLToPath(import.meta.url);
const {Battle}=createRequire(path.join(WEB,'combates','package.json'))('./showdown-md'),{datos:D,P}=ctx,Q=['','atk','def','spa','spd','spe'];
const azar=z=>()=>{z=(z*1664525+1013904223)>>>0;return z/4294967296};
const LISTA=D.mons.filter(m=>!m.of&&!m.bo&&ctx.frecuentes4(m.n).length).map(m=>m.n);
function equipoAzar(r,n=4){const l=[];while(l.length<n){const s=LISTA[Math.floor(r()*LISTA.length)];if(l.some(x=>x.s.split('-')[0]===s.split('-')[0]))continue;const f=ctx.frecuentes4(s).slice(0,4),x=ctx.aSet(s,f[Math.floor(r()*f.length)]);if(x.m.filter(Boolean).length<4||!x.p.some(Boolean)||l.some(y=>y.i&&y.i===x.i))continue;l.push(x)}return l}
let REALES=null;const equipoReal=(r,n)=>{const e=[...REALES[Math.floor(r()*REALES.length)]];for(let i=5;i;i--){const j=Math.floor(r()*(i+1));[e[i],e[j]]=[e[j],e[i]]}return e.slice(0,n)};
const deSD=x=>({name:x.s,species:x.s,item:x.i||'',ability:x.a,moves:x.m,nature:x.n,evs:{hp:x.p[0],atk:x.p[1],def:x.p[2],spa:x.p[3],spd:x.p[4],spe:x.p[5]},ivs:{hp:31,atk:31,def:31,spa:31,spd:31,spe:31},level:50});
const W={sunnyday:'Sun',desolateland:'Sun',raindance:'Rain',primordialsea:'Rain',sandstorm:'Sand',snowscape:'Snow',snow:'Snow'};

// Lo que vería el panel desde el lado n
function vista(b,n,mem){
 const S=[b.sides[n],b.sides[1-n]],idx=mem.idx,t=b.turn,f=b.field;
 const mon=(p,k)=>{const o=mem.de(p),act=p.isActive&&!p.fainted;return {s:o.set.s,ps:p.fainted?0:k?Math.ceil(p.hp/p.maxhp*100):p.hp/p.maxhp*100,vistos:[...o.vistos],bo:Q.map((q,i)=>i&&act?p.boosts[q]:0),st:p.status||'',mega:!!p.species.isMega,i:k?(p.species.isMega?o.set.i:undefined):o.set.i,a:undefined,gasta:!p.item&&!!o.set.i,campo:o.campo,...(k?{}:{m:o.set.m,max:p.maxhp,maxv:9}),en:9,ko:p.fainted,pro:o.pro,proN:o.proN,fx:{desde:o.desde,cargado:p.volatiles.twoturnmove?.move||null}}};
 const act=S.map((s,k)=>s.active.map(p=>p&&!p.fainted?idx[k?1-n:n].indexOf(p):null)),pan=S.map(s=>{const o={};for(const [q,c] of [['r','reflect'],['l','lightscreen'],['v','auroraveil']])if(s.sideConditions[c])o[q]={t};return o});
 return {fase:'c',visto:Date.now(),yo:idx[n].map(p=>mon(p,0)),riv:idx[1-n].map(p=>mem.de(p).campo?mon(p,1):null).map(r=>r||{s:'',ps:100,vistos:[]}),act,campo:{...(W[f.weather]?{w:{v:W[f.weather],t}}:{}),...(f.terrain?{t:{v:f.terrain.replace('terrain','').replace(/^./,c=>c.toUpperCase()),t}}:{})},viento:S.map(s=>s.sideConditions.tailwind?t:null),raro:f.pseudoWeather.trickroom?t-5+f.pseudoWeather.trickroom.duration:null,grav:null,turno:t,movido:false,pan,reg:{ev:mem.ev[n].map(e=>({...e}))}}
}
const pedidos=p=>p.side.activeRequest?.active?.[p.position]?.moves||p.getMoves(),puede=(p,k)=>pedidos(p).some(m=>m.id===k&&!m.disabled&&m.pp!==0);
// El objetivo solo se dice si el movimiento lo pide: los rivales son 1 y 2; el compañero, −1 o −2
const orden=(b,p,k,t)=>{const l=pedidos(p),i=l.findIndex(x=>x.id===k),z=l[i]?.target;return `move ${Math.max(0,i)+1}`+(z==='adjacentAlly'||z==='adjacentAllyOrSelf'?' -'+(z==='adjacentAlly'?2-p.position:p.position+1):['normal','any','adjacentFoe'].includes(z)&&t?' '+(t.position+1):'')};
// El rival del examen: conoce los equipos y elige el golpe que más quita, y mucho más si debilita
function fuerza(b,n,mem){
 const s=b.sides[n],o=b.sides[1-n];let mega=false;
 return s.active.map(p=>{
  if(!p||p.fainted)return 'pass';let m=null;const g=p.canMegaEvo&&!mega;if(g)mega=true;
  for(const x of pedidos(p)){if(x.disabled||x.pp===0||x.id==='fakeout'&&p.activeMoveActions)continue;const v=D.moves[x.id];if(!v||v.c==='-')continue;let suma=0,mejor=null;
   for(const t of o.active){if(!t||t.fainted)continue;const h=t.hp/t.maxhp*100,r=ctx.golpe(mem.de(p).set,mem.de(t).set,x.id,{w:W[b.field.weather],A:{mg:g||p.species.isMega?1:0,bo:Q.map((q,i)=>i?p.boosts[q]:0),st:p.status},B:{mg:t.species.isMega?1:0,bo:Q.map((q,i)=>i?t.boosts[q]:0),st:t.status}});if(!r||r.na||!r.hi)continue;
    const z=(Math.min(h,(r.lo+r.hi)/2)+((r.lo+r.hi)/2>=h?60:0))*(v.q||100)/100;if(v.g)suma+=z;else if(!mejor||z>mejor[0])mejor=[z,t]}
   const z=v.g?suma:mejor?.[0]||0;if(z&&(!m||z>m[0]))m=[z,orden(b,p,x.id,v.g?null:mejor[1])]}
  if(!m){const x=pedidos(p).find(x=>!x.disabled);m=[0,x?orden(b,p,x.id,o.active.find(t=>t&&!t.fainted)):'move 1']}
  return m[1]+(g?' mega':'')}).join(', ')
}
function panel(b,n,mem,cu,cerebro=NUEVO){
 const V=vista(b,n,mem),p=mem.panel[n];p.pon(V);Object.assign(ctx.Jugada,cerebro);const t0=performance.now(),j=p.jugada();if(cerebro!==NUEVO)cu={ms:[],nada:0,mal:0};else cu.ms.push(performance.now()-t0);if(!j){cu.nada++;return fuerza(b,n,mem)}
 const s=b.sides[n],lado=w=>w>9?mem.idx[1-n][w-10]:mem.idx[n][w];
 const F=fuerza(b,n,mem).split(', ');return s.active.map((p,k)=>{
  if(!p||p.fainted)return 'pass';const a=j.j.find(a=>lado(a.u)===p);if(!a||a.q==='n'){cu.nada++;return F[k].replace(' mega','')}
  if(a.q==='c')return p.trapped?(cu.mal++,F[k].replace(' mega','')):'switch '+(s.pokemon.indexOf(lado(a.r))+1);if(!puede(p,a.k)){cu.mal++;(cu.ej??=[]).length<6&&cu.ej.push(mem.de(p).set.s+' no puede '+a.k+' · '+pedidos(p).map(m=>m.id+(m.disabled?'x':'')).join(',')+' · '+Object.keys(p.volatiles));return F[k].replace(' mega','')}
  return orden(b,p,a.k,a.ts?.[0]!=null?lado(a.ts[0]):b.sides[1-n].active.find(t=>t&&!t.fainted))+(j.mega!=null&&lado(j.mega)===p&&p.canMegaEvo?' mega':'')}).join(', ')
}
ctx.corre('globalThis.Jugada=Jugada');const NUEVO={...ctx.Jugada},CONTRA=arg('contra','');const OTRO=CONTRA&&{...new Function(fs.readFileSync(CONTRA,'utf8')+';return Jugada')()};Object.assign(ctx.Jugada.PESO,JSON.parse(arg('pesos','{}')));
// A quién sacar, según el panel. Devuelve el Pokémon para cada hueco
function releva(b,n,mem,f,cu){
 const V=vista(b,n,mem),p=mem.panel[n],s=b.sides[n];V.yo.forEach(r=>r&&(r.traido=1));p.pon({...V,movido:true,lista:0,hizo:mem.ev[n].filter(e=>e.t===b.turn).map(e=>e.w)});
 const t0=performance.now(),v=p.relevo();cu.ms.push(performance.now()-t0);if(!v){cu.nada++;return null}const l=v.ops[0].is.map(i=>mem.idx[n][i]);return f.map(x=>x&&l.length?l.shift():null)
}
export function partida(eqs,semilla,quien,cu){
 const b=new Battle({formatid:'gen9championsvgc2026regmd',seed:[semilla&65535,semilla>>>16,7,11],p1:{name:'A',team:eqs[0].map(deSD)},p2:{name:'B',team:eqs[1].map(deSD)}});
 const M=new Map(),mem={de:p=>M.get(p),idx:b.sides.map(s=>[...s.pokemon]),ev:[[],[]],panel:b.sides.map((_,n)=>{if(quien[n]==='fuerza')return null;const p=ctx.hazPanel(()=>{});p.equipos([ctx.descodifica(equipo(eqs[n]))]);return p})};
 b.sides.forEach((s,n)=>s.pokemon.forEach((p,i)=>M.set(p,{set:eqs[n][i],vistos:[],campo:false,desde:1,pro:null,proN:0})));
 if(b.requestState==='teampreview'){b.choose('p1','team 1234');b.choose('p2','team 1234')}
 let leido=0;const lee=()=>{for(;leido<b.log.length;leido++){const z=b.log[leido].split('|');const p=()=>{const s=+z[2][1]-1,nom=z[2].split(': ')[1];return mem.idx[s].find(p=>p.name===nom)};
  if(z[1]==='switch'||z[1]==='drag'){const o=M.get(p());if(o){o.campo=true;o.desde=b.turn+(b.requestState==='switch'?1:0)||1;o.pro=null}}
  if(z[1]==='turn'){for(const s of b.sides)for(const q of s.active)if(q&&!q.fainted&&q.activeMoveActions===0&&q.newlySwitched)M.get(q).desde=b.turn}
  if(z[1]==='move'){const q=p(),o=M.get(q),k=b.dex.moves.get(z[3]).id;if(!o||!o.set.m.includes(k))continue;if(!o.vistos.includes(k))o.vistos.push(k);if(/^(protect|detect|spikyshield|kingsshield|banefulbunker|silktrap|burningbulwark)$/.test(k)){o.proN=o.pro===b.turn-1?o.proN+1:1;o.pro=b.turn}
   const s=q.side.n,i=mem.idx[s].indexOf(q);for(const n of [0,1])mem.ev[n].push({t:b.turn,q:'m',w:(s===n?0:10)+i,k})}}};
 for(let v=0;!b.ended&&b.turn<60&&v<400;v++){
  lee();for(const s of b.sides){if(s.isChoiceDone())continue;const r=s.activeRequest;if(!r||r.wait)continue;let c;
   if(r.forceSwitch){const libres=s.pokemon.filter(p=>!p.fainted&&!p.isActive),l=quien[s.n]==='relevo'&&libres.length>1?releva(b,s.n,mem,r.forceSwitch,cu):null;c=r.forceSwitch.map((f,k)=>{const q=f&&(l?l[k]:libres.shift());return q?'switch '+(s.pokemon.indexOf(q)+1):'pass'}).join(', ')}
   else{for(const x of b.sides)for(const p of x.active)if(p&&!p.fainted){M.get(p).campo=true;if(p.activeMoveActions===0)M.get(p).desde=b.turn}c=quien[s.n]==='panel'?panel(b,s.n,mem,cu):quien[s.n]==='otro'?panel(b,s.n,mem,cu,OTRO):fuerza(b,s.n,mem)}
   if(!b.choose(s.id,c)){cu.mal++;(cu.ej??=[]).length<5&&cu.ej.push(c+' → '+s.choice.error);if(!b.choose(s.id,fuerza(b,s.n,mem)))b.choose(s.id,'default')}}}
 cu.turnos+=b.turn;return b.winner==='A'?0:b.winner==='B'?1:-1
}
// Selección: el panel elige cuatro de seis y quién sale; el otro lado, al azar. Después los dos juegan igual
function saca(eq,otro,predice=1){ctx.corre('Prediccion').PESO.elige=predice;const p=ctx.hazPanel(()=>{});p.equipos([ctx.descodifica(equipo(eq))]);const m=l=>l.map(x=>({s:x.s,ps:100,vistos:[]}));p.pon({fase:'s',yo:m(eq),riv:m(otro)});const e=p.previa().e;return [...e.salen,...e.detras].map(s=>eq.find(x=>x.s===s))}
if(process.argv[1]===AQUI){
 const N=+arg('parejas',process.argv.includes('--seleccion')||process.argv.includes('--relevo')?200:120),seis=process.argv.includes('--seleccion'),rel=process.argv.includes('--relevo'),control=seis||process.argv.includes('--control'),parte=arg('parte',''),J=+arg('procesos',Math.min(os.cpus().length,8));
 if(parte){const [k,j]=parte.split('/').map(Number),cu={g:0,p:0,n:0,ms:[],mal:0,nada:0,turnos:0};
  if(process.argv.includes('--reales'))REALES=(await import('./equipos-reales.mjs')).equiposReales();
  for(let x=k;x<N;x+=j){const r=azar(7919*(x+1)+(+arg('semilla',0))),saca6=REALES?equipoReal:equipoAzar,e6=[saca6(r,seis?6:4),saca6(r,seis?6:4)];for(const lado of [0,1]){const e=seis?e6.map((l,n)=>n===lado?saca(l,e6[1-n]):arg('prediccion',0)?saca(l,e6[1-n],0):l.slice(0,4)):e6;const q=OTRO?['otro','otro']:seis&&process.argv.includes('--panel')?['panel','panel']:['fuerza','fuerza'];if(!control)q[lado]=rel?'relevo':'panel';const w=partida(e,104729*(x+1)+lado,q,cu);w<0?cu.n++:w===lado?cu.g++:cu.p++}}
  process.send(cu)}
 else{const L=await Promise.all(Array.from({length:J},(_,k)=>new Promise((ok,mal)=>{const h=fork(AQUI,[...process.argv.slice(2),'--parte',k+'/'+J]);h.on('message',ok);h.on('exit',c=>c&&mal(new Error('un proceso ha fallado')))})));
  const s=k=>L.reduce((a,x)=>a+x[k],0),g=s('g'),p=s('p'),n=g+p,pc=g/n,e=1.96*Math.sqrt(pc*(1-pc)/n),ms=L.flatMap(x=>x.ms).sort((a,b)=>a-b);
  console.log(`${rel?'A quién sacar':seis?'Selección':control?'Control':'Panel'}: gana ${g} de ${n} (${(pc*100).toFixed(1)} % ± ${(e*100).toFixed(1)}). Sin acabar: ${s('n')}. Turnos por partida: ${(s('turnos')/(n+s('n'))).toFixed(1)}`);
  if(ms.length)console.log(`Pensar: ${ms[ms.length>>1].toFixed(0)} ms de media, ${ms[Math.floor(ms.length*.95)].toFixed(0)} en el 5 % peor, ${ms.at(-1).toFixed(0)} el que más. Órdenes que el juego no acepta: ${s('mal')}. Sin propuesta: ${s('nada')}`);L.flatMap(x=>x.ej||[]).slice(0,8).forEach(x=>console.log('  '+x));
  if(!rel&&(seis||!control)&&pc-e<.5){console.error('La jugada propuesta no gana más que ir siempre al golpe más fuerte');process.exitCode=1}}
}
