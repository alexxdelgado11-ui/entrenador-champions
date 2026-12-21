// Un combate largo al azar, cortes en medio y dos partidas seguidas: nunca falla, nunca enseña un dato roto y nada pasa de una partida a otra
// node --test scripts/largo.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Combate,ctx,set,equipo} from './combate.mjs';

const {datos:D,P}=ctx,sinMega=D.mons.filter(m=>!m.of&&!m.bo&&m.m?.length>3);
function azar(semilla){let z=semilla;return n=>{z=(z*1103515245+12345)&0x7fffffff;return Math.floor(z/0x7fffffff*n)%n}}
function partida(semilla,turnos,c){
 const r=azar(semilla),de=l=>l[r(l.length)],distintos=n=>{const l=[];while(l.length<n){const m=de(sinMega);if(!l.some(x=>x.n.split('-')[0]===m.n.split('-')[0]))l.push(m)}return l};
 const yo=distintos(4),riv=distintos(4),arma=m=>set(m.n,'',de(m.a),[...new Set([0,1,2,3,4,5].map(()=>D.mk[de(m.m)]))].slice(0,4).join('-'),'Hardy',[1,0,0,0,0,0]),eq=yo.map(arma),max=m=>ctx.stat(P[m.n],eq[yo.indexOf(m)],0);
 const V=[yo.map(()=>100),riv.map(()=>100)],act=[[0,1],[0,1]],placa=n=>act[n].map(i=>i==null?null:n?[riv[i].e.split(' ')[0],V[1][i]]:[yo[i].e.split(' ')[0],V[0][i],max(yo[i])]);
 c??=new Combate([],[]);c.p.equipos([ctx.descodifica(equipo(eq))]);const pinta=()=>{c.yo=placa(0);c.riv=placa(1)};pinta();c.menu();
 const mira=()=>{const h=c.p.escena();assert(!/undefined|NaN|\bnull\b|Infinity/.test(h),h.match(/.{60}(undefined|NaN|\bnull\b|Infinity).{40}/)?.[0]);const v=[0,1].reduce((a,n)=>a+act[n].filter(i=>i!=null&&V[n][i]>0).length,0),t=(h.match(/class="pa-(r|m)[" ]/g)||[]).length;assert.equal(t,v,'una tarjeta por Pokémon en pie');return h};
 let peor=0;
 for(let t=0;t<turnos;t++){
  for(const n of [0,1])for(const k of [0,1]){
   const i=act[n][k];if(i==null||V[n][i]<=0)continue;const m=(n?riv:yo)[i],mv=D.moves[D.mk[de(m.m)]],q=n?'El '+m.e.split(' ')[0]+' rival':m.e.split(' ')[0];
   c.foto('¡'+q+' ha usado '+mv.e+'!');if(r(9)===0)c.foto('¡Pero ha fallado!');
   else if(mv.c!=='-'){const j=de(act[1-n].filter(x=>x!=null&&V[1-n][x]>0).concat(null));if(j!=null){V[1-n][j]=Math.max(0,V[1-n][j]-1-r(45));pinta();c.foto();if(V[1-n][j]===0){const w=(n?yo:riv)[j].e.split(' ')[0];c.foto(n?'¡'+w+' se ha debilitado!':'¡El '+w+' rival se ha debilitado!');act[1-n][act[1-n].indexOf(j)]=null;pinta()}}}
   c.foto()}
  for(const n of [0,1])for(const k of [0,1])if(act[n][k]==null){const i=V[n].findIndex((v,i)=>v>0&&!act[n].includes(i));if(i>=0){act[n][k]=i;pinta();c.foto()}}
  if(r(6)===0){c.ms+=15000+r(30000);c.foto()}   // se pierden fotos
  if(![0,1].every(n=>V[n].some(v=>v>0)))break;const t0=performance.now();c.menu();mira();peor=Math.max(peor,performance.now()-t0);
  if(r(4)===0)for(const n of [0,1])V[n]=V[n].map(v=>v>0?Math.min(100,v+30):0);pinta()
 }
 return {c,peor,yo,riv}
}
test('doce combates largos al azar: ningún error, ningún dato roto y siempre una tarjeta por Pokémon',()=>{
 const mal=[];ctx.console.error=e=>mal.push(String(e?.stack||e).slice(0,300));for(let k=0;k<12;k++)partida(1000+k*77,25);assert.equal(mal.length,0,mal[0])
});
test('dos partidas seguidas en el mismo panel: la segunda empieza limpia',()=>{
 const a=partida(5,12);a.c.foto('¡Has ganado!');assert(a.c.partida,'la primera se guarda');const b=partida(6,1,a.c);
 const n=l=>l.map(m=>m.n.split('-')[0]).sort().join();assert(b.c.E.riv.every(r=>n(b.riv).includes(r.s.split('-')[0])),b.c.E.riv.map(r=>r.s)+' / '+n(b.riv));assert(b.c.E.turno<=3);assert(b.c.E.pan.length===2)
});
test('un corte del lector a mitad: el panel recupera lo que sabía y sigue',()=>{
 const c=new Combate([['Farigiraf',100,224],['Incineroar',100,202]],[['Latias',100],['Grimmsnarl',100]]);c.menu();c.turno('¡El Grimmsnarl rival ha usado Reflejo!','','¡El Latias rival ha usado Pulso Dragón!','');
 const m=JSON.parse(JSON.stringify(c.E));m.visto=Date.now()-30000;const d=new Combate(c.yo,c.riv);d.p.recuerda(m);assert.equal(d.p.escena(),'','aún no enseña nada');
 d.ms=Date.now();d.menu();assert(d.E.riv.find(r=>r.s==='Latias').vistos.includes('dragonpulse'));assert(d.E.pan[1].r,'el Reflejo sigue');assert(d.E.turno>=2)
});