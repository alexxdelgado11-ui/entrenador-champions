// Los sets más usados de cada Pokémon, para que el nivel Campeón de Combates suponga lo que no ha visto del rival.
// Sale de los mismos datos que usa el panel (datos/sets.js). Uso: node scripts/combates-sets.mjs
import {writeFileSync} from 'node:fs';
import {ctx} from './combate.mjs';
const S={};let n=0;
for(const m of ctx.D.mons){if(m.of||m.bo)continue;const l=ctx.frecuentes4(m.n).filter(f=>f.m?.length).slice(0,4).map(f=>{const x=ctx.aSet(m.n,f);return [x.i||'',x.a,x.n,x.p,x.m.filter(Boolean),Math.round((f.pc||0)+(f.k||0)*3+1)]});if(l.length){S[m.n]=l;n++}}
writeFileSync(new URL('../combates/sets.json',import.meta.url),JSON.stringify(S)+'\n');console.log(n+' Pokémon con sets');
