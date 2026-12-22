// Enfrenta dos niveles de la IA de Combates con el motor de verdad. Cada pareja de equipos se juega dos veces, cambiando de lado.
//   node scripts/ia-niveles.mjs --a campeon --b dificil --parejas 40 --hoja CTS
//   --equipos azar usa los equipos aleatorios del servidor en vez de sets habituales; --pesos '{"vida":.6}' prueba otros pesos de jugada.js
// Necesita npm ci --omit=dev --prefix combates
import {fork} from 'node:child_process';
import os from 'node:os';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {crear,decidir,ia,validarOrden} from '../combates/motor.mjs';
import {criaturas,movimientos,habilidades,objetos,naturalezas,generar,validar} from '../combates/catalogo.mjs';
import {Jugada} from '../combates/campeon.mjs';

const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]??true},AQUI=fileURLToPath(import.meta.url);
const SETS=JSON.parse(readFileSync(new URL('../combates/sets.json',import.meta.url))),de=l=>l[Math.floor(dado()*l.length)];
let z=1;const dado=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296};   // con --semilla salen siempre los mismos equipos
const por=o=>Object.fromEntries(Object.entries(o).map(([n,x])=>[x.id,n])),E=por(criaturas),MV=por(movimientos),HA=por(habilidades),OB=por(objetos);
const K={Adamant:[1,3],Jolly:[5,3],Modest:[3,1],Timid:[5,1],Bold:[2,1],Calm:[4,1],Impish:[2,3],Careful:[4,3],Brave:[1,5],Quiet:[3,5],Relaxed:[2,5],Sassy:[4,5],Naive:[5,4],Hasty:[5,2],Naughty:[1,4],Lonely:[1,2],Mild:[3,2],Rash:[3,4],Lax:[2,4],Gentle:[4,2]};
const NA=n=>Object.entries(naturalezas).find(([,v])=>String(v)===String(K[n]||[]))[0];
// Seis Pokémon con sets que lleva la gente
function habitual(){
 for(;;)try{const l=[],esp=new Set,ob=new Set;let mg=0;
  while(l.length<6){const s=de(Object.keys(SETS)),r=s.split('-')[0],[i,a,n,p,m]=de(SETS[s]);if(esp.has(r)||ob.has(i)||!E[s]||objetos[OB[i]]?.mega&&mg++)continue;esp.add(r);ob.add(i);l.push({nombre:E[s],objeto:OB[i]||'',habilidad:HA[a],naturaleza:NA(n),puntos:p,movs:m.map(k=>MV[k])})}
  return validar(l)}catch{/* un set que no es legal en Combates: se prueba otro equipo */}
}
function juega(eq,niveles,hoja,ms,mal){
 const t=1e12,g=crear(eq,{hoja,bo:1,seleccion:90,turno:60,duracion:1e6},t);
 for(let v=0;g.fase!=='fin'&&v<400;v++){
  const ver=g.version;for(const l of [0,1])if(!g.pendientes[l]&&g.version===ver){const t0=performance.now(),o=ia(g,l,niveles[l]);if(g.fase==='turno'&&niveles[l]==='campeon')ms.push(performance.now()-t0);if(niveles[l]==='campeon')try{validarOrden(g,l,o)}catch(e){mal.push(g.fase+' '+e.message+' '+JSON.stringify(o))}decidir(g,l,ver,o,t)}
  if(g.version===ver)break}
 return [g.ganador??-1,g.turno]
}
if(process.send){
 Object.assign(Jugada.PESO,JSON.parse(arg('pesos','{}')));const R={g:0,p:0,n:0,t:0,ms:[],mal:[]},A=arg('a','campeon'),B=arg('b','dificil');
 for(let x=0;x<+arg('mias',1);x++){z=(+arg('semilla',Date.now()%1e6)*1000+ +arg('proceso',0)*100+x+1)>>>0;for(let k=0;k<5;k++)dado();const q=arg('equipos','habitual')==='habitual'?habitual:generar,e=[q(),q()];for(const l of [0,1]){const [w,t]=juega(e,l?[B,A]:[A,B],arg('hoja','OTS'),R.ms,R.mal);w<0?R.n++:w===l?R.g++:R.p++;R.t+=t}}
 process.send(R,()=>process.exit(0))
}else if(process.argv[1]===AQUI){
 const J=+arg('procesos',Math.min(8,os.cpus().length)),N=+arg('parejas',40);
 const L=await Promise.all([...Array(J)].map((_,k)=>new Promise((ok,mal)=>{const h=fork(AQUI,[...process.argv.slice(2),'--mias',Math.ceil(N/J),'--proceso',k]);let r;h.on('message',m=>r=m);h.on('exit',c=>r?ok(r):mal(new Error('un proceso ha fallado: '+c)))})));
 const s=k=>L.reduce((a,x)=>a+x[k],0),g=s('g'),n=g+s('p'),p=g/n,ms=L.flatMap(x=>x.ms).sort((a,b)=>a-b);
 console.log(`${arg('a','campeon')} gana ${g} de ${n} a ${arg('b','dificil')} (${(p*100).toFixed(1)} % ± ${(196*Math.sqrt(p*(1-p)/n)).toFixed(1)}) · ${arg('hoja','OTS')} · ${(s('t')/(n+s('n'))).toFixed(1)} turnos · empates ${s('n')}${ms.length?` · piensa ${ms[ms.length>>1].toFixed(0)} ms, ${ms[Math.floor(ms.length*.95)].toFixed(0)} en el 5 % peor, ${ms.at(-1).toFixed(0)} como mucho`:''}`);
 const mal=L.flatMap(x=>x.mal);if(mal.length)console.log('Órdenes que el juego no acepta: '+mal.length+'\n  '+mal.slice(0,6).join('\n  '))
}
