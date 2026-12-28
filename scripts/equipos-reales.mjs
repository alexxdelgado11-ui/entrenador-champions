// Equipos de seis publicados en torneos (torneos-jugados/), para probar la IA con equipos que existen y no con Pokémon sueltos al azar.
// Los torneos no publican los puntos: se completan con el set usado que más se parece.
import fs from 'node:fs';
import path from 'node:path';
import {ctx} from './combate.mjs';
import {WEB} from './carga.mjs';

const llano=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,''),D=ctx.datos;
const mapa=l=>new Map(l.flatMap(([k,...ns])=>[k,...ns].map(n=>[llano(n),k])));
const MON=mapa(D.mons.filter(m=>!m.of&&!m.bo).map(m=>[m.n])),OBJ=mapa(Object.entries(D.items).map(([k,v])=>[k,v.n])),HAB=mapa(Object.entries(D.abil).map(([k,v])=>[k,v.n])),MOV=mapa(Object.entries(D.moves).map(([k,v])=>[k,v.n]));
export function equiposReales(max=600){
 const dir=path.join(WEB,'torneos-jugados'),I=JSON.parse(fs.readFileSync(path.join(dir,'indice.json'),'utf8')).torneos.filter(t=>t.r==='M-D').slice(0,60),E=[];
 for(const {id} of I){if(E.length>=max)break;const T=JSON.parse(fs.readFileSync(path.join(dir,id+'.json'),'utf8')),x=i=>T.t[i]||'';
  for(const j of T.j.slice(0,Math.max(8,T.j.length>>2))){const e=(j[8]||[]).map(([s,o,a,n,...m])=>{const k=MON.get(llano(x(s)));if(!k)return null;const h=HAB.get(llano(x(a)));
    return ctx.completaSet({s:k,i:OBJ.get(llano(x(o)))||'',a:ctx.P[k].a.includes(h)?h:'',n:x(n),m:m.map(q=>MOV.get(llano(x(q)))||'').filter(q=>q&&ctx.P[k].m.includes(D.mk.indexOf(q))),p:null})});
   if(e.length===6&&e.every(z=>z&&z.m.filter(Boolean).length>2)&&new Set(e.map(z=>z.s.split('-')[0])).size===6&&new Set(e.map(z=>z.i)).size>4)E.push(e.map(({du,sc,...z})=>z))}}
 return E
}
