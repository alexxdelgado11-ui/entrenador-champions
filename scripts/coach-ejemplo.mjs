// Escribe docs/ejemplos/coach-export.json con partidas inventadas. node scripts/coach-ejemplo.mjs
import fs from 'node:fs';
import {contexto,historial,partida,equipo,T0,RIVALES} from './coach-fixtures.mjs';
const ctx=contexto(['coach-stats.js','coach-insights.js','coach-decisiones.js','coach-export.js','coach-datos.js']);
ctx.corre(`CoachDatos.inicia({J,nom,mov,obj:k=>D.items[k]?.e||'',hab,nat:ntx,est:x=>x,golpe,velo,frecuentes4,aSet,elegido4,analiza,idioma:()=>'es'});globalThis.CoachDatos=CoachDatos`);
const T={id:'ejemplo01',name:'Equipo de ejemplo',ts:T0-1e9,mons:equipo(ctx)};await ctx.Almacen._memoria(null);await ctx.Almacen.versiona([T]);
await ctx.Partidas.mete([0,1,2,3,4,5].map(i=>partida(ctx,{id:'ejempl'+i+'a',ts:T0+i*864e5,eq:T.name,r:'GPGGPP'[i],semilla:i+20,turnos:3,riv:RIVALES[i%3],tr:i%2?1:0})),{equipos:[T]});
const {archivos:[a]}=await ctx.CoachDatos.exportCoachData({},{nivel:'equilibrado'}),o=JSON.parse(a.txt);o.purpose+=' EJEMPLO CON DATOS INVENTADOS.';
fs.writeFileSync(new URL('../docs/ejemplos/coach-export.json',import.meta.url),JSON.stringify(o,null,1)+'\n');console.log(Math.round(a.tam/1024)+' kB, '+o.battles.length+' partidas');
