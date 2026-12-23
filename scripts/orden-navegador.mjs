// Arrastra de verdad (dedo simulado y ratón) en todos los sitios donde se ordena un equipo.
// node scripts/orden-navegador.mjs [ancho…] · Con CAPTURAS=carpeta guarda imágenes. Necesita Playwright y las dependencias de combates/.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';
import assert from 'node:assert/strict';
import {contexto,equipo,T0} from './coach-fixtures.mjs';
import {WEB} from './carga.mjs';
import {entorno} from '../combates/entorno-prueba.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright'),TIPO={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',png:'image/png',webp:'image/webp',woff2:'font/woff2'};
const srv=createServer(async(q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(WEB,u==='/'?'index.html':u);try{const b=await readFile(f);r.writeHead(200,{'content-type':TIPO[f.split('.').pop()]||'application/octet-stream'});r.end(u==='/combates-config.js'?'window.SERVIDOR_COMBATES='+JSON.stringify(env.url):b)}catch{r.writeHead(404);r.end()}});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));const BASE='http://127.0.0.1:'+srv.address().port+'/',env=await entorno({origen:BASE.slice(0,-1),supabase:'https://demo.invalid',publica:'sb_publishable_demo'});
const fallos=[],anchos=process.argv.slice(2).map(Number);let hechas=0;
const mons=equipo(contexto()),EQ={id:'equipo01',name:'Orden',ts:T0,rev:1,reg:'M-D',mons},S=mons.map(x=>x.s);
async function abre(ancho,hash,ls={}){
 // Un navegador por página: perder el foco cancela el arrastre, como debe ser.
 const b=await chromium.launch(),movil=ancho<900,c=await b.newContext({viewport:{width:ancho,height:movil?780:850},locale:'es-ES',isMobile:movil,hasTouch:movil,deviceScaleFactor:1}),p=await c.newPage();
 p.errores=[];p.on('pageerror',e=>p.errores.push(e.message));p.setDefaultTimeout(8000);
 await p.route(u=>u.hostname!=='127.0.0.1',r=>process.env.CAPTURAS&&/sprites/.test(r.request().url())?r.continue():r.request().url().startsWith('https://demo.invalid')?r.fulfill({json:{access_token:'t'+ancho,refresh_token:'x',expires_in:3600}}):r.abort());
 // El catálogo grande repinta la página una vez al llegar: se deja fuera para que la prueba sea estable.
 await p.route('**/equipos-partes/**',r=>r.abort());
 await p.addInitScript(l=>{if(sessionStorage.getItem('puesto'))return;sessionStorage.setItem('puesto',1);for(const k in l)localStorage.setItem('ec-'+k,JSON.stringify(l[k]))},{modo:'dark',instala:'no',teams:[EQ],team:EQ.id,...ls});
 await p.goto(BASE+hash);await p.waitForFunction(()=>document.querySelector('#nav button[aria-current]'));await p.waitForTimeout(700);
 const cdp=movil&&await c.newCDPSession(p);
 const toque=(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'||t==='touchCancel'?[]:[{x,y,id:1}]});
 const centro=async(q,i)=>{const z=p.locator(q).nth(i);const r=await z.evaluate(e=>{const v=e.getBoundingClientRect();if(v.top<0||v.bottom>innerHeight)e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+Math.min(r.height/2,60)}});return r};
 // Baja, espera, mueve por pasos y suelta. «hasta» puede ser un puesto o un punto.
 p.arrastra=async(q,de,hasta,{fin='suelta',espera=450,foto,otra}={})=>{
  let a,z;
  // La página puede repintarse al llegar los equipos: se mide hasta que los dos puestos están en pantalla.
  do{a=await centro(q,de);z=await p.evaluate(([q,i])=>{const r=document.querySelectorAll(q)[i]?.getBoundingClientRect();return {x:r?.x+r?.width/2,y:r?.y+Math.min(r?.height/2,60)}},[q,hasta])}while(!(a.x>0&&z.x>0));
  if(movil){await toque('touchStart',a.x,a.y);await p.waitForTimeout(espera);
   // Si justo se ha repintado la página, el gesto se anula solo: se repite una vez.
   if(espera>400&&!otra&&!await p.locator('.ord-alzado').count()){console.log('  repintado a mitad del gesto',q);await toque('touchCancel');await p.waitForTimeout(500);return p.arrastra(q,de,hasta,{fin,espera,foto,otra:true})}
  }else{await p.mouse.move(a.x,a.y);await p.mouse.down()}
  for(let i=1;i<=8;i++){const x=a.x+(z.x-a.x)*i/8,y=a.y+(z.y-a.y)*i/8;movil?await toque('touchMove',x,y):await p.mouse.move(x,y);await p.waitForTimeout(16)}
  if(foto&&process.env.CAPTURAS){await p.waitForTimeout(250);await p.screenshot({path:path.join(process.env.CAPTURAS,foto+'-'+ancho+'.png')})}
  if(fin==='escape')await p.keyboard.press('Escape');
  if(fin==='cancela'&&movil)await toque('touchCancel');else if(movil)await toque('touchEnd');else await p.mouse.up();
  await p.waitForTimeout(330)
 };
 p.toca=async(q,i)=>{const a=await centro(q,i);movil?await p.touchscreen.tap(a.x,a.y):await p.mouse.click(a.x,a.y);await p.waitForTimeout(120)};
 p.movil=movil;p.toque=toque;p.centro=centro;return p
}
const rota=(l,de,a)=>{l=[...l];l.splice(a,0,...l.splice(de,1));return l},guardados=p=>p.evaluate(()=>JSON.parse(localStorage['ec-teams'])[0].mons);
async function comun(p,q,lee,n=S.length){ // primero al último, último al primero, fuera, Escape, cancelar y teclado
 let l=await lee();const cambia=async(de,a,op)=>{await p.arrastra(q,de,a,op);l=rota(l,de,a);assert.deepEqual(await lee(),l,`${q}: ${de}→${a}`)},igual=async m=>assert.deepEqual(await lee(),l,q+': '+m);
 await cambia(0,n-1);await cambia(n-1,0);await cambia(1,3);
 const v=p.viewportSize();
 await p.arrastra(q,0,2,{fin:'escape'});await igual('Escape');
 if(p.movil){await p.arrastra(q,0,2,{fin:'cancela'});await igual('cancelado por el sistema');await p.arrastra(q,0,2,{espera:0});await igual('mover antes de 350 ms no arrastra')}
 await p.locator(q).nth(0).evaluate(e=>(e.matches('button')?e:e.querySelector('button')).focus({preventScroll:true}));await p.keyboard.press('Shift+ArrowRight');l=rota(l,0,1);await p.waitForTimeout(120);await igual('teclado');
 assert.match(await p.evaluate(()=>[...document.querySelectorAll('.ord-voz')].map(x=>x.textContent).join()),/puesto 2 de/,'aviso para lector');
 assert.equal(await p.evaluate(q=>[...document.querySelectorAll(q)].findIndex(e=>e.contains(document.activeElement)),q),1,'el foco sigue al Pokémon');
 assert.equal(await p.evaluate(()=>document.querySelectorAll('.ord-hueco,.ord-alzado,.ord-celda,.ord-activo').length),0,'restos');
 return l
}
const cabe=async p=>{const d=await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth]);assert(d[0]<=d[1]+1,'desborda '+d)};
const pruebas={
 async selector(ancho){
  const bo=[...S.slice(0,4),null,null],p=await abre(ancho,'#inicio',{borr:bo}),q='#s-b>button',lee=()=>p.$$eval(q,L=>L.map(e=>e.dataset.q!==undefined?e.textContent.trim():null));
  await p.evaluate(()=>document.querySelector('#i-a').click());await p.waitForSelector('#dlg[open]');
  const ini=await lee();await p.arrastra(q,0,5,{foto:'selector'});let l=[null,...ini.slice(1,5),ini[0]];assert.deepEqual(await lee(),l,'a un hueco libre');
  assert(await p.evaluate(()=>document.querySelector('#dlg').open));await p.arrastra(q,5,0);assert.deepEqual(await lee(),ini,'y de vuelta');
  await p.toca(q,1);assert.equal(await p.locator('#s-ca').count(),1,'el toque corto sigue abriendo Cambiar y Quitar');await p.toca(q,1);
  l=await comun(p,q,lee,4);assert(await p.evaluate(()=>document.querySelector('#dlg').open),'Escape no cierra la ventana');await cabe(p);
  await p.locator('#s-ok').click();await p.waitForFunction(l=>localStorage['ec-borr']===l,JSON.stringify(l));await p.reload();await p.waitForSelector('#i-a');await p.evaluate(()=>document.querySelector('#i-a').click());await p.waitForSelector('#s-b>button');assert.deepEqual(await lee(),l,'tras recargar');return p
 },
 async equipo(ancho){
  const p=await abre(ancho,'#equipo'),q='#eq2 .six>[data-e]',lee=async()=>(await guardados(p)).map(x=>x.s);await p.waitForSelector(q);
  // Escape y soltar encima del mismo: no cuenta como toque.
  await p.toca(q,2);const o=await p.centro(q,0);if(!p.movil){await p.mouse.move(o.x,o.y);await p.mouse.down();await p.mouse.move(o.x+14,o.y,{steps:4});await p.keyboard.press('Escape');await p.waitForTimeout(350);await p.mouse.up();await p.waitForTimeout(200);assert.equal(await p.locator(q).nth(2).getAttribute('aria-pressed'),'true','Escape no deja un clic')}
  await p.arrastra(q,0,3,{foto:'equipo'});await p.arrastra(q,3,0);const l=await comun(p,q,lee);
  await p.toca(q,2);assert.equal(await p.locator(q).nth(2).getAttribute('aria-pressed'),'true','el toque corto sigue eligiendo');
  await p.reload();await p.waitForSelector(q);const m=await guardados(p);assert.deepEqual(m.map(x=>x.s),l);for(const x of m)assert.deepEqual(x,JSON.parse(JSON.stringify(mons.find(y=>y.s===x.s))),'el set va entero');
  const copia=async f=>{await p.evaluate(()=>{window._copia='';navigator.clipboard.writeText=async t=>{window._copia=t}});await f();await p.waitForFunction(()=>window._copia);return p.evaluate(()=>window._copia)};
  const sd=await copia(()=>p.evaluate(()=>document.querySelector('#copiarFicha').click()));assert.deepEqual(sd.trim().split(/\n\s*\n/).map(x=>x.match(/^[A-Za-z]+/)[0]),l.map(x=>x.split('-')[0]),'exportar');
  await p.evaluate(()=>document.querySelector('#compartirFicha').click());const enlace=await copia(()=>p.locator('#link5').click());await p.locator('#fin5').click();
  const r=await p.context().newPage();await r.route(u=>u.hostname!=='127.0.0.1',x=>x.abort());await r.goto(BASE+enlace.slice(enlace.indexOf('#')));await r.waitForSelector('#dlg[open]');const t=await r.locator('#dlg').innerText();const pos=l.map(k=>t.indexOf(k.split('-')[0]));assert(pos.every((x,i)=>x>=0&&(!i||x>pos[i-1])),'compartir '+pos);await r.close();
  if(p.movil){await p.evaluate(()=>scrollTo(0,0));const a=await p.centro(q,4),y=await p.evaluate(()=>scrollY);await p.toque('touchStart',a.x,a.y);for(let i=1;i<=10;i++){await p.toque('touchMove',a.x,a.y-i*20);await p.waitForTimeout(12)}await p.toque('touchEnd');await p.waitForTimeout(300);assert(await p.evaluate(()=>scrollY)>y+60,'desplaza la página');assert.deepEqual((await guardados(p)).map(x=>x.s),l)}
  await cabe(p);return p
 },
 async hueco(ancho){const p=await abre(ancho,'#equipo',{teams:[{...EQ,mons:mons.slice(0,4)}]});await p.waitForSelector('#q-a');await p.arrastra('#eq2 .six>.pk',0,4);assert.deepEqual((await guardados(p)).map(x=>x.s),rota(S.slice(0,4),0,3));return p},
 async caja(ancho){
  const p=await abre(ancho,'#equipo'),q='#slotsCaja>button',lee=async()=>(await guardados(p)).map(x=>x.s);await p.waitForSelector('#cajaActual',{state:'attached'});await p.evaluate(()=>document.querySelector('#cajaActual').click());await p.waitForSelector(q);
  await p.arrastra(q,0,2,{foto:'caja'});await p.arrastra(q,2,0);await comun(p,q,lee);await p.toca(q,1);assert.equal(await p.locator(q).nth(1).getAttribute('aria-pressed'),'true');assert(await p.evaluate(()=>document.querySelector('#dlg').open));return p
 },
 // Entre el equipo y la caja, en los dos sentidos, con deshacer y con los que no pueden entrar.
 async cruce(ancho){
  const x=(s,i,t)=>({x:{...mons[0],s,i},t}),P0='Garchomp',P1='Tyranitar',h=[x(P0,'choicescarf',1),x(P1,'lifeorb',2),{x:{...mons[2]},t:3}],p=await abre(ancho,'#equipo',{miCaja:{v:1,reg:'M-D',h,c:{}}}),q1='#casillasCaja>button',q2='#slotsCaja>*';
  const ver=async()=>[(await guardados(p)).map(m=>m.s),await p.evaluate(()=>JSON.parse(localStorage['ec-miCaja']).h.map(h=>h&&h.x.s))],ES=async(eq,ca,m)=>{assert.deepEqual(await ver(),[eq,ca],m);assert.equal(await p.evaluate(()=>document.querySelectorAll('.ord-destino,.ord-viaja,.ord-activo').length),0,'restos: '+m)};
  const lleva=async(qa,a,qb,b,{pasa,foto}={})=>{const o=await p.evaluate(([qa,a,qb,b])=>[[qa,a],[qb,b]].map(([q,i])=>{const r=document.querySelectorAll(q)[i].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}),[qa,a,qb,b]);
   const mv=async(x,y)=>{p.movil?await p.toque('touchMove',x,y):await p.mouse.move(x,y);await p.waitForTimeout(16)};
   if(p.movil){await p.toque('touchStart',...o[0]);await p.waitForTimeout(450)}else{await p.mouse.move(...o[0]);await p.mouse.down()}
   let de=o[0];if(pasa){const r=await p.locator(pasa).boundingBox(),c=[r.x+r.width/2,r.y+r.height/2];for(let i=1;i<=6;i++)await mv(de[0]+(c[0]-de[0])*i/6,de[1]+(c[1]-de[1])*i/6);await p.waitForTimeout(800);de=c}
   for(let i=1;i<=10;i++)await mv(de[0]+(o[1][0]-de[0])*i/10,de[1]+(o[1][1]-de[1])*i/10);
   await p.waitForTimeout(60);assert.equal(await p.locator('.ord-destino').count(),1,'se señala dónde cae');
   if(foto&&process.env.CAPTURAS)await p.screenshot({path:path.join(process.env.CAPTURAS,foto+'-'+ancho+'.png')});
   p.movil?await p.toque('touchEnd'):await p.mouse.up();await p.waitForTimeout(330)};
  const deshaz=async()=>{await p.locator('#avisoCaja [data-deshacer]').click();await p.waitForTimeout(100)};
  await p.waitForSelector('#cajaActual',{state:'attached'});await p.evaluate(()=>document.querySelector('#cajaActual').click());await p.waitForSelector(q1);const C=[P0,P1,S[2]],cambio=(l,i,v)=>l.map((x,j)=>j===i?v:x);
  await lleva(q1,0,q2,5,{foto:'cruce-a-equipo'});await ES(cambio(S,5,P0),cambio(C,0,S[5]),'caja → equipo ocupado: se cambian');await deshaz();await ES(S,C,'deshacer');
  await lleva(q2,1,q1,8,{foto:'cruce-a-caja'});const E1=S.filter((_,i)=>i!==1);await ES(E1,[...C,null,null,null,null,null,S[1]],'equipo → hueco: se muda');
  await lleva(q1,0,q2,5);await ES([...E1,P0],[null,...C.slice(1),null,null,null,null,null,S[1]],'caja → puesto libre');await deshaz();
  await lleva(q2,0,q1,1);await ES(cambio(E1,0,P1),[P0,S[0],S[2],null,null,null,null,null,S[1]],'equipo → caja ocupada: se cambian');
  const antes=await ver();await lleva(q1,2,q2,0);await ES(...antes,'el mismo Pokémon no entra dos veces');assert.match(await p.locator('#avisoCaja').innerText(),/dos veces/);
  // Parado en la flecha pasa de caja sin soltarlo, en los dos sentidos.
  await lleva(q2,1,q1,3,{pasa:'#cajaNext'});let v=await ver();assert.equal(v[1][33],antes[0][1],'a la caja 2');assert.equal(v[0].length,4);assert.match(await p.locator('#numCaja').innerText(),/Caja 2/);
  await lleva(q1,3,q2,4,{pasa:'#cajaPrev'});v=await ver();assert.equal(v[0][4],antes[0][1],'de vuelta al equipo');assert.match(await p.locator('#numCaja').innerText(),/Caja 2/,'se queda en la caja de la que salió');
  // El equipo se puede vaciar y volver a llenar.
  await p.locator('#cajaPrev').click();for(let i=0;i<5;i++)await lleva(q2,0,q1,15+i);assert.equal((await ver())[0].length,0);await lleva(q1,15,q2,0);assert.equal((await ver())[0].length,1);await cabe(p);
  await p.reload();await p.waitForTimeout(500);assert.equal((await ver())[0].length,1);return p
 },
 async ayuda(ancho){const p=await abre(ancho,'#chat'),q='.pegado .ban>button';await p.waitForSelector(q);await comun(p,q,async()=>(await guardados(p)).map(x=>x.s));await cabe(p);return p},
 async combates(ancho){
  await env.cuenta('t'+ancho);const p=await abre(ancho,'#combates');p.setDefaultTimeout(15000);p.on('dialog',d=>d.accept());const n='Orden'+ancho,A=a=>p.locator('#arena [data-accion="'+a+'"]').first();
  await p.locator('[name=email]').fill(n+'@example.invalid');await p.locator('[name=clave]').fill('SoloPrueba888');await A('registro').click();await p.locator('#arena [name=nombre]').fill(n);await A('alta').click();await A('entrar').waitFor();
  await A('equipos').click();await A('nuevo').click();const q='.ar-ed-orden>article',lee=()=>p.$$eval(q,L=>L.map(e=>e.querySelector('h3').textContent.replace(/^\d+ · /,'')));await p.waitForSelector(q);await p.locator('#arena [name=nombre]').fill('Mi orden');
  await p.arrastra(q,0,1,{foto:'combates'});await p.arrastra(q,1,0);
  let l=await lee();for(const [d,a] of [[0,2],[2,0],[1,2]]){if(p.movil&&Math.abs(d-a)>1)continue;await p.arrastra(q,d,a);l=rota(l,d,a);assert.deepEqual(await lee(),l,d+'→'+a)}
  await p.arrastra(q,0,1,{fin:'escape'});assert.deepEqual(await lee(),l);
  await p.locator(q+' button').first().focus();for(let i=0;i<5;i++){await p.keyboard.press('Shift+ArrowRight');await p.waitForTimeout(80)}l=rota(l,0,5);assert.deepEqual(await lee(),l,'teclado hasta el último');
  assert.equal(await p.locator('#arena [name=nombre]').inputValue(),'Mi orden');await cabe(p);
  await A('guardar').click();await p.waitForSelector('.ar-equipos .ar-seis');assert.deepEqual(await p.$$eval('.ar-equipos .ar-equipo:has(h4)',L=>[...L.find(e=>e.textContent.includes('Mi orden')).querySelectorAll('.ar-seis small')].map(e=>e.textContent)),l,'guardado en el servidor');return p
 },
};
const tareas=(anchos.length?anchos:[320,390,760,1024,1366]).flatMap(a=>Object.keys(pruebas).filter(k=>!process.env.SOLO||process.env.SOLO===k).map(k=>[k,a]));
await Promise.all([0,1,2].map(async()=>{for(let t;(t=tareas.shift());){const [k,a]=t,t0=Date.now();try{const p=await pruebas[k](a);assert.deepEqual(p.errores,[]);await p.context().browser().close();hechas++;console.log('✔',k,a,Date.now()-t0)}catch(e){fallos.push(k+a);console.log('✖',k,a,String(e.stack||e).split('\n').slice(0,14).join('\n   '))}}}));
srv.close();await env.cerrar();console.log(hechas+' bien, '+fallos.length+' mal');process.exit(fallos.length?1:0)
