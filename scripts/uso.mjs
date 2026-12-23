// Cuánto se usa cada movimiento y cada objeto, contado en las hojas publicadas de torneos-jugados/. No inventa nada ni consulta internet.
// Escribe torneos-jugados/uso.json. Lo ejecuta cada día la tarea «Torneos jugados». Uso: node scripts/uso.mjs
//   n: en cuántos equipos distintos se ha contado · m movimientos · i objetos · a habilidades, en % de esos equipos
// Con menos de MINIMO equipos no se guarda: un 100 % de un solo equipo engaña
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
export const MINIMO=10;
const clave=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');

// torneos: el contenido de cada archivo. desde: cuándo empezó la regulación (ms)
export function cuenta(torneos,D,reg,desde){
 const pok=new Map(D.mons.filter(m=>!m.of&&!m.bo).map(m=>[clave(m.n),m])),vistos=new Set(),C=new Map();let de='',a='';
 for(const T of [...torneos].sort((x,y)=>y.f.localeCompare(x.f))){
  if(T.r!==reg&&!(T.r===''&&Date.parse(T.f)>=desde))continue;let usado=false;
  for(const j of T.j)for(const x of j[8]||[]){
   const m=pok.get(clave(T.t[x[0]]));if(!m)continue;
   const ms=[...new Set(x.slice(4).map(k=>clave(T.t[k])).filter(k=>D.moves[k]&&m.m.includes(D.mk.indexOf(k))))].sort(),i=clave(T.t[x[1]]);if(ms.length<4)continue;
   // La misma persona con el mismo set en varios torneos cuenta una vez
   const id=[j[2]||j[1],m.n,i,ms].join('|');if(vistos.has(id))continue;vistos.add(id);usado=true;
   const c=C.get(m.n)||{n:0,m:{},i:{},a:{}};C.set(m.n,c);c.n++;for(const k of ms)c.m[k]=(c.m[k]||0)+1;if(D.items[i])c.i[i]=(c.i[i]||0)+1;const h=clave(T.t[x[2]]);if(m.a.includes(h))c.a[h]=(c.a[h]||0)+1}
  if(usado){const f=T.f.slice(0,10);if(!de||f<de)de=f;if(f>a)a=f}
 }
 const top=(o,n,cuantos)=>Object.entries(o).map(([k,v])=>[k,Math.round(v/n*100)]).filter(([,p])=>p>0).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0])).slice(0,cuantos);
 const P={};for(const [s,c] of [...C].sort((x,y)=>y[1].n-x[1].n||x[0].localeCompare(y[0])))if(c.n>=MINIMO)P[s]={n:c.n,m:top(c.m,c.n,10),i:top(c.i,c.n,6),a:top(c.a,c.n,3)};
 return {v:1,reg,de,a,minimo:MINIMO,p:P}
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const R=f=>new URL('../'+f,import.meta.url),lee=f=>JSON.parse(fs.readFileSync(R(f),'utf8'));
 const {default:Jugados}=await import('../jugados.js'),[reg,desde]=Object.entries(Jugados.EMPIEZA).sort((a,b)=>Date.parse(b[1])-Date.parse(a[1]))[0];
 const I=lee('torneos-jugados/indice.json'),T=I.torneos.map(t=>lee('torneos-jugados/'+t.id+'.json'));
 const u=cuenta(T,lee('juego/datos.json'),reg,Date.parse(desde)),{p,...cab}=u;
 // Un Pokémon por línea: los cambios de cada día se ven bien en GitHub
 fs.writeFileSync(R('torneos-jugados/uso.json'),JSON.stringify(cab).slice(0,-1)+',"p":{\n'+Object.entries(p).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}}\n');
 console.log(`${Object.keys(p).length} Pokémon con ${MINIMO} equipos o más (${u.de} a ${u.a})`)
}
