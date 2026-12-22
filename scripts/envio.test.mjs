// Mandar los equipos al lector desde 127.0.0.1, con un lector simulado que contesta como el de verdad. node --test scripts/envio.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {carga,lee} from './carga.mjs';

const ctx=carga(['panel.js']),{equiposLector,enlaceLector,mandaLector,guiaLector}=ctx.corre('({equiposLector,enlaceLector,mandaLector,guiaLector})'),copia=x=>JSON.parse(JSON.stringify(x));
async function conLector(contesta,f){
 const llega=[],s=createServer((q,r)=>{let b='';q.on('data',c=>b+=c);q.on('end',()=>{llega.push([q.method,q.url,JSON.parse(b)]);r.writeHead(contesta);r.end()})});
 await new Promise(ok=>s.listen(0,'127.0.0.1',ok));const base='http://127.0.0.1:'+s.address().port;ctx.fetch=(u,o)=>fetch(base+u,o);
 try{await f(llega,s)}finally{s.closeAllConnections();s.close()}
}
test('dice que sí solo cuando el lector ha guardado los equipos',()=>conLector(204,async llega=>{
 assert.equal(await mandaLector(['e=uno','e=dos']),true);assert.deepEqual(llega,[['POST','/lector/equipos',['e=uno','e=dos']]])
}));
test('si el lector lo rechaza o está cerrado, dice que no',async()=>{
 await conLector(403,async()=>assert.equal(await mandaLector(['e=uno']),false));
 await conLector(204,async(_,s)=>{s.closeAllConnections();await new Promise(ok=>s.close(ok));assert.equal(await mandaLector(['e=uno']),false)})
});
test('se mandan los de la regulación actual, con Pokémon y 40 como mucho',()=>{
 const mon=[{s:'Incineroar'}],l=[{id:1,mons:mon,reg:'M-D'},{id:2,mons:[],reg:'M-D'},{id:3,mons:mon,reg:'M-A'},{id:4,mons:mon},...Array.from({length:50},(_,i)=>({id:10+i,mons:mon,reg:'M-D'}))],v=equiposLector(l,'M-D');
 assert.equal(v.length,40);assert.deepEqual(copia(v.slice(0,3).map(t=>t.id)),[1,4,10])
});
test('el enlace del móvil y de la web es el que entienden los lectores ya instalados',()=>{
 const u=new URL(enlaceLector(['e=a+b/c&d']));assert.equal(u.origin,'http://127.0.0.1:8771');assert.match(u.hash,/^#panel\?equipos=/);
 assert.deepEqual(JSON.parse(new URLSearchParams(u.hash.split('?')[1]).get('equipos')),['e=a+b/c&d'])
});
test('un solo tutorial, completo y con el ZIP de la web publicada',()=>{
 const g=guiaLector();for(const t of ['Qué necesitas','Cómo instalarlo','Cada vez que juegues','Cómo leer el panel','Si algo falla','Cómo quitarlo'])assert(g.includes('<summary>'+t),t);
 assert(g.includes('href="https://alexxdelgado11-ui.github.io/entrenador-champions/descargas/lector-panel.zip"'));
 const veces=['app.js','partidas.js','panel.js'].map(f=>lee(f).split('Habilitar servidor WebSocket').length-1);assert.deepEqual(veces,[0,0,1])
});
