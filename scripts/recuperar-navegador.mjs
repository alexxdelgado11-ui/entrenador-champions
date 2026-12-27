// Descarga real en Chromium, en móvil y ordenador, desde un origen de prueba distinto de la página publicada.
// node scripts/recuperar-navegador.mjs (necesita Playwright; CHROMIUM permite elegir binario local).
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {contexto,partida,apunte,T0} from './coach-fixtures.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright');
const html=await readFile(new URL('../docs/recuperar/index.html',import.meta.url));
const srv=createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html;charset=utf-8'});r.end(q.url==='/prepara'?'<!doctype html>':html)});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));const base=`http://127.0.0.1:${srv.address().port}`,b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),ctx=contexto(),A=ctx.Almacen;
const p=(id,n)=>partida(ctx,{id,ts:T0+n*864e5,semilla:n+1}),v=p=>JSON.parse(JSON.stringify(A.deRegistro(p))),vieja=p('antigua01',1),nueva=p('moderna01',2),reserva=p('reserva01',4),manual=apunte({id:'manual0001',ts:T0+3*864e5,txt:'Nota privada'}),corta=apunte({id:'cortaa01',pa:vieja.id,ts:vieja.ts}),borrada=p('borrada01',5);
const ejemplos=[
 {nombre:'antiguo',ls:{partidas:[vieja],fights:[manual,corta]},idb:null,ids:['antigua01','manual0001']},
 {nombre:'moderno',ls:{},idb:{partidas:[v(nueva)]},ids:['moderna01']},
 {nombre:'mixto',ls:{partidas:[vieja,borrada],fights:[manual,corta],almacen:{partidas:{reserva01:v(reserva)}}},idb:{partidas:[{...v(vieja),nota:'moderna'},v(nueva)],borradas:[{id:borrada.id}]},ids:['antigua01','manual0001','moderna01','reserva01']}
];
try{for(const ancho of [390,1280])for(const e of ejemplos){
 const c=await b.newContext({viewport:{width:ancho,height:850},isMobile:ancho<760,hasTouch:ancho<760,acceptDownloads:true});try{
 const page=await c.newPage(),errors=[];page.on('pageerror',err=>errors.push(err.message));await page.goto(base+'/prepara');
 await page.evaluate(async({ls,idb})=>{for(const k in ls)localStorage.setItem('ec-'+k,JSON.stringify(ls[k]));if(idb)await new Promise((ok,no)=>{const r=indexedDB.open('entrenador-champions',1);r.onupgradeneeded=()=>{for(const [n,l] of Object.entries(idb)){const s=r.result.createObjectStore(n,{keyPath:'id'});for(const x of l)s.put(x)}};r.onsuccess=()=>{r.result.close();ok()};r.onerror=()=>no(r.error)})},{ls:e.ls,idb:e.idb});
 const antes=await page.evaluate(()=>JSON.stringify({...localStorage}));await page.goto(base+'/recuperar/');await page.waitForFunction(()=>!document.querySelector('#d').disabled);
 assert.match(await page.textContent('#e'),new RegExp(e.ids.length+' partida'));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
 const [d]=await Promise.all([page.waitForEvent('download'),page.click('#d')]),o=JSON.parse(await readFile(await d.path(),'utf8'));assert.deepEqual(o.partidas.map(x=>x.id).sort(),e.ids);assert.equal(await page.evaluate(()=>JSON.stringify({...localStorage})),antes);assert.deepEqual(errors,[]);
 // El archivo descargado debe pasar el importador real de Entrenador Champions.
 ctx.LS.clear();await A._memoria(null);const t=JSON.stringify(o),r=A.valida(t);assert.equal(r.malas,0);await A.restaura(r);assert.equal((await A.resumenes({})).length,e.ids.length);
 if(e.ls.fights)assert.equal((await A.una(manual.id)).ap.txt,manual.txt);
 if(e.nombre==='mixto')assert.equal((await A.una(vieja.id)).nota,'moderna');
 console.log(`✔ ${e.nombre} · ${ancho}px · descarga y restauración (${e.ids.length} partidas)`)
 }finally{await c.close()}
}}finally{await b.close();srv.close()}
