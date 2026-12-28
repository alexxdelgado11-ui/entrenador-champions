// Cuánto acierta la predicción de lo que saca el rival, con partidas guardadas por el lector, y qué pesos aciertan más.
//   node scripts/prediccion-ajuste.mjs C:\ruta\partidas.json            mide los pesos de prediccion.js
//   node scripts/prediccion-ajuste.mjs C:\ruta\partidas.json --busca    prueba otros pesos
// Cada partida se predice sin contarla a ella: lo que sacaron los rivales sale solo de las demás.
import fs from 'node:fs';
import {ctx} from './combate.mjs';

const L=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).filter(p=>(p.riv||[]).filter(Boolean).length===6),{Prediccion:X}=ctx;
const uso=JSON.parse(fs.readFileSync(new URL('../torneos-jugados/uso.json',import.meta.url)));
const H=X.deRegistro(L),casos=L.map((p,k)=>{
 const q=ctx.hazPanel(()=>{});q.datos({uso});q.pon({fase:'s',yo:p.yo.filter(Boolean).map(x=>({s:x.s,i:x.i,ps:100,vistos:[]})),riv:p.riv.map(x=>({s:x.s,ps:100,vistos:[]}))});
 const v=q.previa();return {...v.pred0,vino:p.riv.map((x,j)=>x.m?j:-1).filter(j=>j>=0),T:X.tasas(H.filter((_,i)=>i!==k)),previas:X.antes(H.filter((_,i)=>i!==k),p.riv.map(x=>x.s)).filter(p=>p.igual===6&&p.vino.length>2).slice(0,3).map(p=>p.vino)}});
console.log('con equipo repetido: '+casos.filter(c=>c.previas.length).length);
// Lo que se vio es seguro; del resto no se sabe. Probabilidad de que los cuatro contengan a los que salieron
function mide(){
 let ll=0,l0=0,top1=0,top3=0,cua=0,br=0,b0=0,nb=0;
 for(const c of casos){const r=X.cuales(c.V,c.especies,{...c,k:4}),ok=x=>c.vino.every(j=>x.l.includes(j)),p=r.combos.filter(ok).reduce((s,x)=>s+x.p,0);
  ll+=Math.log(p);l0+=Math.log(r.combos.filter(ok).length/15);if(c.vino.length===4){cua++;if(ok(r.combos[0]))top1++;if(r.combos.slice(0,3).some(ok))top3++;c.especies.forEach((_,j)=>{const y=c.vino.includes(j)?1:0;br+=(r.cada[j]-y)**2;b0+=(4/6-y)**2;nb++})}}
 return {ll:ll/casos.length,l0:l0/casos.length,top1,top3,cua,br:br/nb,b0:b0/nb}
}
const di=m=>`por partida ${m.ll.toFixed(3)} (al azar ${m.l0.toFixed(3)}) · los cuatro clavados ${m.top1}/${m.cua} (al azar ${(m.cua/15).toFixed(1)}) · entre las tres primeras ${m.top3}/${m.cua} (al azar ${(m.cua/5).toFixed(1)}) · error por Pokémon ${m.br.toFixed(3)} (sin saber nada ${m.b0.toFixed(3)})`;
console.log(casos.length+' partidas. '+di(mide()));
for(const k of ['cruce','gente','junto','mega','repite'])if(!process.argv.includes('--busca')){const v=X.PESO[k];X.PESO[k]=0;console.log('  sin «'+k+'»: '+mide().ll.toFixed(3));X.PESO[k]=v}
if(process.argv.includes('--busca')){
 const R={cruce:[0,.5,1,1.5,2,3],gente:[0,.5,.8,1,1.3],junto:[0,.4,.8,1.2],mega:[0,.4,.8],dosMegas:[0,-.5,-1],frena:[3,6,10]};let m=mide().ll;
 for(let v=0;v<3;v++)for(const k in R)for(const x of R[k]){const a=X.PESO[k];X.PESO[k]=x;const z=mide().ll;if(z>m+1e-6)m=z;else X.PESO[k]=a}
 console.log(JSON.stringify(X.PESO),di(mide()))}
