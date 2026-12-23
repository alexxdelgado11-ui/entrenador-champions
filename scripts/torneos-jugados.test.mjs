// Torneos jugados: regulación, qué se guarda, reintentos y que un fallo nunca borre lo bueno. node --test scripts/torneos-jugados.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import J from '../jugados.js';
import {actualiza,cliente} from './torneos-jugados.mjs';

const id=n=>String(n).padStart(24,'0'),AHORA=Date.parse('2026-12-23T12:00Z'),mons=['Rillaboom','Floette-Eternal','Goodra-Hisui','Incineroar','Raichu','Regirock'];
const mon=(i,mas={})=>({id:i,name:i,item:'Leftovers',ability:'Intimidate',attacks:['Protect','Fake Out'],nature:'Jolly',tera:null,...mas});
const jugador=(placing,player,decklist,mas={})=>({placing,player,name:player.toUpperCase(),country:'ES',record:{wins:3,losses:1,ties:0},drop:null,decklist,...mas});
const lista=(n,mas={})=>({id:id(n),name:'Copa '+n+' Reg M-D',date:'2026-12-2'+n%3+'T10:00:00.000Z',format:'CUSTOM',players:20,...mas});
const equipo=['rillaboom','floette-eternal','goodra-hisui','incineroar','raichu','regirock'].map(x=>mon(x,x==='floette-eternal'?{name:'Eternal Flower Floette'}:{}));
const clasif=[jugador(null,'sinpuesto',[],{drop:2}),jugador(2,'dos',equipo),jugador(1,'uno',equipo,{name:'<img src=x onerror=alert(1)>'})];
const carpeta=()=>fs.mkdtempSync(path.join(os.tmpdir(),'tj-'));
const falso=(L,otras={})=>{const pedidas=[];return Object.assign(async url=>{pedidas.push(url);for(const [k,v] of Object.entries(otras))if(url.includes(k)){if(v instanceof Error)throw v;return v}
 if(/standings$/.test(url))return clasif;if(/details$/.test(url))return {organizer:{name:'Ana'},platform:'SWITCH'};return /page=1$/.test(url)?L:[]},{pedidas})};

test('regulación: manda el nombre y un formato caducado no basta',()=>{
 const r=(f,n,d='2026-12-10T10:00Z')=>J.regulacion(f,n,d);
 assert.equal(r('CUSTOM','Express Reg M-D'),'M-D');assert.equal(r('CUSTOM','𝗡𝗲𝗺𝗲 𝗠-𝐃 𝗧𝗼𝘂𝗿'),'M-D');assert.equal(r('CUSTOM','Champions-MD|#85'),'M-D');assert.equal(r('CUSTOM','Regulation M-D Tournament'),'M-D');
 assert.equal(r('M-C','School; champions M/D #3'),'M-D','plantilla antigua con el nombre claro');
 assert.equal(r('M-C','Copa','2026-11-28T10:00Z'),'M-C');assert.equal(r('M-C','Copa'),'','M-C ya había terminado');assert.equal(r('M-D','Copa'),'M-D');
 assert.equal(r('CUSTOM','Pre-Vegas Reg MC #2'),'M-C');assert.equal(r('CUSTOM','Raichu Rivalry'),'');assert.equal(r('','DMV Open 4'),'');assert.equal(r('CUSTOM','De M-C a M-D'),'','dice dos')
});
test('solo Pokémon Champions en dobles',()=>{
 const hay=n=>mons.some(m=>J.clave(m)===J.clave(n)),c=(formato,nombre,S=clasif)=>J.esChampions({formato,nombre},S,hay);
 assert.equal(c('CUSTOM','Copa Reg M-D'),true);assert.equal(c('SVF','Reg F'),false);assert.equal(c('CUSTOM','Champions Singles'),false);
 assert.equal(c('CUSTOM','Copa Reg M-D',[jugador(1,'a',[mon('rillaboom',{tera:'Fire'})])]),false,'con teracristal es otro juego');
 assert.equal(c('CUSTOM','Raichu Rivalry'),false,'sin ninguna pista no se da por bueno');
 assert.equal(c('CUSTOM','Raichu Rivalry',[jugador(1,'a',[mon('raichu',{item:'Raichunite Y'})])]),true);
 assert.equal(c('CUSTOM','Champions Cup',[jugador(1,'a',[mon('koraidon')])]),false)
});
test('guarda el índice y un archivo por torneo, con todos los jugadores',async()=>{
 const d=carpeta(),r=await actualiza({trae:falso([lista(1),lista(2),lista(3,{players:15}),lista(4,{date:'2026-10-01T10:00:00.000Z'}),lista(5,{format:'SVF',name:'Reg F'}),lista(9)],{[id(9)+'/details']:{isPublic:false}}),carpeta:d,mons,ahora:AHORA});
 assert.deepEqual([r.nuevos,r.descartados,r.fallos.length],[2,2,0],'ni otros juegos ni torneos no listados');
 const I=JSON.parse(fs.readFileSync(path.join(d,'indice.json')));assert.deepEqual(I.torneos.map(t=>t.id),[id(2),id(1)],'los más recientes primero');
 assert.deepEqual(I.torneos[0].q,mons.map((_,i)=>['Rillaboom','Floette-Eternal','Goodra-Hisui','Incineroar','Raichu','Regirock'][i]));assert.equal(I.torneos[0].j,3);assert.equal(I.torneos[0].e,2);
 const T=J.abre(JSON.parse(fs.readFileSync(path.join(d,id(1)+'.json'))));assert.deepEqual(T.jugadores.map(j=>[j.puesto,j.usuario,j.ronda]),[[1,'uno',0],[2,'dos',0],[0,'sinpuesto',2]]);
 assert.deepEqual(T.jugadores[0].equipo[1],{s:'Floette-Eternal',i:'Leftovers',a:'Intimidate',n:'Jolly',m:['Protect','Fake Out']});
 assert.equal(T.jugadores[0].nombre,'<img src=x onerror=alert(1)>','se guarda tal cual: escaparlo es cosa de la página');
 const u=J.usados(T.jugadores);assert.equal(u.total,2,'solo cuentan los equipos publicados');assert.equal(u.lista[0].por,100);
 assert.match(J.texto(T.jugadores[0].equipo),/^Rillaboom @ Leftovers\nAbility: Intimidate\nLevel: 50\nJolly Nature\n- Protect/);assert.doesNotMatch(J.texto(T.jugadores[0].equipo),/EVs/)
});
test('no repite torneos ni descartados, y un fallo no borra lo bueno',async()=>{
 const d=carpeta(),L=[lista(1),lista(2),lista(5,{format:'SVF'})];await actualiza({trae:falso(L),carpeta:d,mons,ahora:AHORA});
 const otra=falso(L);await actualiza({trae:otra,carpeta:d,mons,ahora:AHORA});assert.equal(otra.pedidas.filter(u=>/standings|details/.test(u)).length,0);
 const lee=()=>JSON.parse(fs.readFileSync(path.join(d,'indice.json'))).torneos.map(t=>t.id),antes=fs.readFileSync(path.join(d,'indice.json'),'utf8');
 await assert.rejects(actualiza({trae:async()=>{throw Error('HTTP 500')},carpeta:d,mons,ahora:AHORA}));await assert.rejects(actualiza({trae:async()=>[],carpeta:d,mons,ahora:AHORA}));await assert.rejects(actualiza({trae:async()=>({error:1}),carpeta:d,mons,ahora:AHORA}));
 assert.equal(fs.readFileSync(path.join(d,'indice.json'),'utf8'),antes);
 const r=await actualiza({trae:falso([...L,lista(6),lista(7),lista(8)],{[id(6)+'/standings']:Error('HTTP 500'),[id(7)+'/standings']:clasif.filter(p=>p.placing!==1)}),carpeta:d,mons,ahora:AHORA});
 assert.equal(r.fallos.length,2);assert.deepEqual(lee().sort(),[id(1),id(2),id(8)]);assert.ok(!fs.existsSync(path.join(d,id(7)+'.json')),'sin cerrar no se guarda')
});
test('reintenta los fallos pasajeros y respeta el límite de la API',async()=>{
 const R=(status,h={},d=[])=>({ok:status===200,status,headers:new Headers(h),json:async()=>d}),esperas=[],duerme=async ms=>{esperas.push(ms)};
 const con=L=>{let i=0;return cliente({pide:async()=>{const x=L[Math.min(i++,L.length-1)];if(x instanceof Error)throw x;return x},duerme})};
 assert.deepEqual(await con([R(503),Error('red'),R(200,{},[7])])('u'),[7]);
 await assert.rejects(con([R(404)])('u'),/404/);await assert.rejects(con([R(500)])('u'),/500/);
 esperas.length=0;const t=con([R(429,{ratelimit:'"50-in-5min"; r=0; t=120'}),R(200,{ratelimit:'"50-in-5min"; r=0; t=90'},[1]),R(200,{},[2])]);
 await t('a');assert.ok(esperas.includes(121000),'espera lo que dice la API');await t('b');assert.ok(esperas.includes(91000),'sin consultas libres, espera antes de la siguiente')
});
test('filtros de la lista',()=>{
 const L=[{n:'Copa Ánima',f:'2026-12-22T10:00Z',r:'M-D',j:70},{n:'Liga',f:'2026-12-01T10:00Z',r:'',j:20}],n=f=>J.filtra(L,f,AHORA).map(e=>e.n);
 assert.deepEqual(n({q:'anima'}),['Copa Ánima']);assert.deepEqual(n({reg:'?'}),['Liga']);assert.deepEqual(n({min:64}),['Copa Ánima']);assert.deepEqual(n({dias:7}),['Copa Ánima']);assert.deepEqual(n({}).length,2)
});
test('una «x» en un dato es que no se ha querido publicar',()=>{
 const T=J.abre(J.compacta(lista(1),{},[jugador(1,'a',[mon('Raichu',{item:'x',ability:'REDACTED',attacks:['X','Protect']})])]));
 assert.deepEqual(T.jugadores[0].equipo,[{s:'Raichu',i:'',a:'',n:'Jolly',m:['Protect']}])
});
// Lo publicado: el índice y los archivos dicen lo mismo
test('los datos guardados cuadran',{skip:!fs.existsSync(new URL('../torneos-jugados/indice.json',import.meta.url))},()=>{
 const d=new URL('../torneos-jugados/',import.meta.url),I=JSON.parse(fs.readFileSync(new URL('indice.json',d)));assert.ok(I.torneos.length);
 for(const t of I.torneos){const T=JSON.parse(fs.readFileSync(new URL(t.id+'.json',d)));assert.deepEqual(J.resumen(T),t,t.id);assert.ok(T.j.every(x=>x[8].every(m=>m.every(k=>k<T.t.length))),t.id)}
 assert.equal(new Set(I.torneos.map(t=>t.id)).size,I.torneos.length)
});
// % de uso (scripts/uso.mjs): sale de las hojas publicadas, cuenta una vez a cada persona con el mismo set y no guarda lo que tiene pocos equipos
test('uso: cuenta equipos distintos de la regulación actual y descarta los que tienen pocos',async()=>{
 const {cuenta,MINIMO}=await import('./uso.mjs'),D=JSON.parse(fs.readFileSync(new URL('../juego/datos.json',import.meta.url))),desde=Date.parse(J.EMPIEZA['M-D']);
 const m=(o={})=>mon('Incineroar',{item:'Sitrus Berry',ability:'Intimidate',attacks:['Fake Out','Flare Blitz','Parting Shot','Darkest Lariat'],...o}),hoja=(r,f,L)=>({...J.compacta({id:'a'.repeat(24),name:'x',date:f},{},L),r});
 const L=Array.from({length:MINIMO},(_,k)=>jugador(k+1,'p'+k,[m(k?{}:{item:'Life Orb',attacks:['Fake Out','Flare Blitz','Parting Shot','Protect']})])),A=hoja('M-D','2026-12-10T10:00:00Z',L);
 const u=cuenta([A,A,hoja('M-C','2026-11-10T10:00:00Z',L)],D,'M-D',desde).p.Incineroar;assert.equal(u.n,MINIMO,'repetir el mismo set no suma');assert.deepEqual(u.m[0],['fakeout',100]);assert.deepEqual(u.m.find(x=>x[0]==='protect'),['protect',10]);assert.deepEqual(u.i,[['sitrusberry',90],['lifeorb',10]]);
 assert.equal(cuenta([hoja('M-D','2026-12-10T10:00:00Z',L.slice(1))],D,'M-D',desde).p.Incineroar,undefined,'con pocos equipos no hay porcentaje')
});
