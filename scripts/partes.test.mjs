// Los equipos que se cargan después de abrir la página. node --test scripts/partes.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const lee=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),json=n=>JSON.parse(lee('equipos-partes/'+n+'.json'));
// Los mismos archivos y en el mismo orden que index.html
const index=lee('index.html'),scripts=[...index.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]),datos=scripts.slice(0,scripts.indexOf('juego/imagenes.js'));
const abre=()=>{const c={};c.window=c;vm.createContext(c);for(const f of [...datos,'equipos-partes.js'])vm.runInContext(lee(f),c,{filename:f});return c};
const partes={listas:json('suckerpunch'),fichas:json('limitless'),detalles:json('detalles')};
const junta=(c,p=partes)=>{c.p=p;return vm.runInContext('EquiposPartes.junta(EQUIPOS,p,EQUIPOS_FIJOS)',c)};

test('se juntan todos, sin repetir ninguno',()=>{
 const c=abre(),n=c.EQUIPOS.length,L=junta(c);
 assert.equal(new Set(L.map(e=>e.id)).size,L.length,'ids repetidos');
 assert.equal(c.EQUIPOS.length,n,'junta no debe tocar la lista de partida');
 assert(L.length>n+3000,'faltan equipos: '+L.length);
 for(const e of c.EQUIPOS)assert(L.includes(e),'se pierde '+e.id);
 for(const e of L)assert(e.id&&e.equipo&&e.fecha&&e.regulacion,'incompleto '+e.id)
});
test('los que tienen ID o vídeo están al abrir la página',()=>{
 assert.deepEqual(partes.fichas.filter(e=>e.codigo||e.video).map(e=>e.id),[])
 assert.deepEqual([...abre().EQUIPOS].filter(e=>e.codigo&&partes.detalles[e.id]).map(e=>e.id),[],'su detalle va en fichas-publicadas.js: node scripts/reparte-fichas.mjs')
});
test('lo diario manda sobre los fijos',()=>{
 const c=abre(),f=partes.fichas[0],[ruta]=partes.listas[0];
 c.EQUIPOS.unshift({id:f.id,nombre:'diario',enlace:'https://a'},{id:'otro',nombre:'mismo enlace',enlace:partes.fichas[1].enlace},{id:'mas',nombre:'suckerpunch',enlace:'https://suckerpunch.gg/teams/list/'+ruta+'/'});
 const L=junta(c);
 assert.equal(L.filter(e=>e.id===f.id).length,1);assert.equal(L.find(e=>e.id===f.id).nombre,'diario');
 assert(!L.some(e=>e.id===partes.fichas[1].id));assert(!L.some(e=>e.id==='vgc-'+ruta.replace('/','-')))
});
test('revisar.html lee los mismos archivos que la página',()=>{
 const r=lee('revisar.html');for(const f of [...datos.filter(f=>f.startsWith('diaria-')),'fuentes-md.js','equipos-partes.js'])assert(r.includes('<script src="'+f),f)
});
