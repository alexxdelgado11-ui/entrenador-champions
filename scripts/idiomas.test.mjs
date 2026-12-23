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
// El diccionario propio de Combates: mismos textos en los ocho idiomas, y están todas las frases que el código pide con T`…`
for(const l of ['en','ja','pt-BR','it','fr','de','ko','zh-TW'])test('Combates completo en '+l,()=>{
 const base=Object.keys(lee('combates-en')),d=lee('combates-'+l);assert.deepEqual(Object.keys(d),base);
 assert.deepEqual(base.filter(k=>!d[k].trim()||huecos(d[k]).length!==huecos(k).length||huecos(d[k]).some(x=>x!==''&&+x>=huecos(k).length)),[],'huecos o vacíos')});
test('Combates: cada frase con T tiene traducción',()=>{
 const d=lee('combates-en'),pide=[];
 for(const f of ["combates-narra.js","combates-ui.js",'combates.js','combates-modos.js']){const s=fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
  for(const m of s.matchAll(/\bT`/g)){let k='',i=m.index+2;for(;s[i]!=='`';i++){if(s[i]==='$'&&s[i+1]==='{'){let n=1,t=false;i+=2;for(;n;i++){if(s[i]==='`')t=!t;else if(s[i]==='{')n++;else if(s[i]==='}')n--}i--;k+='{}'}else k+=s[i]}if(k!=='…')pide.push(k)}}
 assert(pide.length>60);assert.deepEqual([...new Set(pide)].filter(k=>!(k in d)),[])});
