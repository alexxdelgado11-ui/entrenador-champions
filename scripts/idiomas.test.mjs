// Los ocho idiomas tienen los mismos textos y los mismos huecos que el inglés. node --test scripts/idiomas.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const lee=l=>JSON.parse(fs.readFileSync(new URL('../juego/'+l+'.json',import.meta.url),'utf8')),en=lee('en'),huecos=t=>[...t.matchAll(/\{(\d*)\}/g)].map(m=>m[1]);
// «{}» se rellena por orden; «{0}», «{1}»… sirven cuando el idioma pone las palabras en otro orden
for(const l of ['en','ja','pt-BR','it','fr','de','ko','zh-TW'])test('textos completos en '+l,()=>{
 const d=lee(l);assert.deepEqual(Object.keys(en).filter(k=>!(k in d)),[],'faltan');assert.deepEqual(Object.keys(d).filter(k=>!d[k].trim()),[],'vacíos');
 const mal=Object.keys(d).filter(k=>{const n=huecos(k).length,h=huecos(d[k]);return h.some(x=>x!==''&&+x>=n)||h.filter(x=>x==='').length>n});assert.deepEqual(mal,[],'huecos de más')
});
