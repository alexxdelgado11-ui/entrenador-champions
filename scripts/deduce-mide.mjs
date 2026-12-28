// Cuánto acierta el panel al deducir el set del rival por el daño: se inventa un set de los que se usan, se le hacen dar y recibir golpes y se mira qué dice el panel.
//   node scripts/deduce-mide.mjs 60        60 rivales con 1, 2 y 4 golpes
import fs from 'node:fs';
import {ctx,EQ} from './combate.mjs';
const N=+process.argv[2]||60,uso=JSON.parse(fs.readFileSync(new URL('../torneos-jugados/uso.json',import.meta.url))),D=ctx.datos;let z=+process.argv[3]||11;const azar=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296},de=l=>l[Math.floor(azar()*l.length)];
const S=Object.keys(uso.p).filter(s=>ctx.frecuentes4(s).filter(o=>o.p&&o.i&&o.m?.filter(Boolean).length>3).length>1),sig=(n,k)=>Math.sign(ctx.stat({b:[0,90,90,90,90,90]},{n},k)-110);
const R={};let ms=[];
for(let v=0;v<N;v++){
 const s=de(S),x=ctx.aSet(s,de(ctx.frecuentes4(s).filter(o=>o.p&&o.i&&o.m?.filter(Boolean).length>3).slice(0,5))),mega=D.mons.some(m=>m.of===s&&m.st===x.i),at=x.m.filter(k=>D.moves[k]&&D.moves[k].c!=='-'&&!/^(fakeout|lastrespects|ragefist|electroball|gyroball|foulplay|suckerpunch)$/.test(k));if(!at.length||mega)continue;
 const p=ctx.hazPanel(()=>{});p.equipos([ctx.descodifica(EQ)]);p.datos({uso});const eq=ctx.descodifica(EQ).mons,yo=eq.map(m=>({s:m.s,ps:100,vistos:[],campo:true,fx:{desde:1}})),r={s,ps:100,vistos:[],campo:true,fx:{desde:1},obs:[]};
 p.pon({fase:'c',visto:Date.now(),yo,riv:[r],act:[[0,4],[0,null]],turno:3,movido:false,campo:{}});
 for(let h=0;h<4;h++){
  const q=h%2,o=de([0,4,5]),mio=p.set(0,o),k=q?de(mio.m.filter(k=>D.moves[k]&&D.moves[k].c!=='-')):de(at),L={hp:100,mg:0},g=q?ctx.golpe(mio,x,k,{A:L,B:L}):ctx.golpe(x,mio,k,{A:L,B:L});if(!g?.rolls?.length||!g.hi)continue;
  const d=de(g.rolls)/g.ps*100;if(d>=100)continue;if(!q&&!r.vistos.includes(k))r.vistos.push(k);r.obs.push({id:v+'.'+h,q,k,o,s:yo[o].s,d:Math.round(d*10)/10,e:q?.9:.5,m:0,A:L,B:L});
  if(![1,2,4].includes(r.obs.length))continue;const t0=performance.now(),y=p.set(1,0);ms.push(performance.now()-t0);const P=p.estado().riv[0].prob;if(!P)continue;
  const G=R[r.obs.length]??={n:0,i:0,pi:0,n1:0,pn:0,base:0,dano:0,antes:0},e=D.moves[at[0]].c==='P'?1:3;G.n++;G.i+=P.i[0][0]===x.i;G.pi+=P.i[0][1];const sg={};for(const [n,w] of P.n)sg[sig(n,e)]=(sg[sig(n,e)]||0)+w;const m=Object.entries(sg).sort((a,b)=>b[1]-a[1])[0];G.n1+=+m[0]===sig(x.n,e);G.pn+=m[1];
  // El daño que me hará su mejor golpe, con el set deducido y con el más usado
  const f=(a)=>{const g=ctx.golpe(a,mio,at[0],{A:L,B:L});return (g.lo+g.hi)/2},bien=f(x);if(bien){G.dano+=Math.abs(f(y)-bien)/bien;G.antes+=Math.abs(f({...ctx.elegido4(s)})-bien)/bien}}
}
for(const k in R){const G=R[k],q=v=>(v/G.n*100).toFixed(0)+' %';console.log(`${k} golpes (${G.n} casos): objeto acertado ${q(G.i)}, decía ${q(G.pi)} · naturaleza (sube, baja o nada en su ataque) ${q(G.n1)}, decía ${q(G.pn)} · fallo en el daño ${q(G.dano)}, sin deducir ${q(G.antes)}`)}
ms.sort((a,b)=>a-b);console.log(`Tarda ${ms[ms.length>>1].toFixed(0)} ms de media y ${ms.at(-1).toFixed(0)} el que más`);
