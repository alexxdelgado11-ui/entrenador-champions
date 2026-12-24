// Pone cada hoja publicada en su archivo: las de equipos con ID, en fichas-publicadas.js, que se lee al abrir la página.
// Las demás se quedan en equipos-partes/detalles.json. Solo mueve líneas enteras, no cambia ningún dato.
// Se ejecuta después de añadir hojas o IDs: node scripts/reparte-fichas.mjs
import fs from 'node:fs';
import vm from 'node:vm';
const url=f=>new URL('../'+f,import.meta.url),lee=f=>fs.readFileSync(url(f),'utf8');
const D='equipos-partes/detalles.json',F='fichas-publicadas.js',detalles=lee(D),fichas=lee(F);
const scripts=[...lee('index.html').matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]),c={};c.window=c;vm.createContext(c);
for(const f of scripts.slice(0,scripts.indexOf('juego/imagenes.js')))vm.runInContext(lee(f),c,{filename:f});
const conId=new Set([...c.EQUIPOS].filter(e=>e.codigo).map(e=>e.id)),clave=l=>JSON.parse('{'+l+'}'),mueve=[],queda=[];
for(const l of detalles.split('\n').slice(1,-2).map(l=>l.replace(/,$/,''))){
 const [id]=Object.keys(clave(l));if(conId.has(id)){if(!Object.hasOwn(c.FICHAS_PUBLICADAS,id))mueve.push(l)}else queda.push(l)
}
if(!mueve.length){console.log('Todo en su sitio.');process.exit()}
const nuevoD='{\n'+queda.join(',\n')+'\n}\n',nuevoF=fichas.trimEnd().replace(/,?\n\};$/,()=>',\n'+mueve.join(',\n')+'\n};')+'\n';
// Antes de escribir: entre los dos archivos tienen que seguir estando todas las hojas, iguales
const w={window:{}};vm.runInNewContext(nuevoF,w);
const antes={...c.FICHAS_PUBLICADAS,...JSON.parse(detalles)},luego={...JSON.parse(nuevoD),...w.window.FICHAS_PUBLICADAS};
for(const id in antes)if(JSON.stringify(antes[id])!==JSON.stringify(luego[id]))throw Error('Se perdería o cambiaría '+id);
fs.writeFileSync(url(D),nuevoD);fs.writeFileSync(url(F),nuevoF);
console.log(mueve.length+' hojas movidas. Sube el ?v= de '+F+' en index.html y el número V de equipos-partes.js.');
