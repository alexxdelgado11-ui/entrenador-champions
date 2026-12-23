// Animaciones de Combates con el motor de verdad: la vida baja con el golpe, no queda nada colgado y se respetan los ajustes.
// node scripts/animaciones-navegador.mjs · Con WEB=carpeta mide otra versión de la página. Necesita Playwright y las dependencias de combates/.
import assert from 'node:assert/strict';
import {abrir,partida,ficha,criaturas} from './escena.mjs';
import {decidir} from '../combates/motor.mjs';
const e=await abrir(),fallos=[];let hechas=0;
const mega=(n,i,...m)=>ficha(n,[...m,'Protección'],{objeto:criaturas[n].megas[i].piedra});
const lucha=()=>partida([ficha('Charizard',['Lanzallamas','Terremoto','Protección']),ficha('Blastoise',['Hidrobomba','Protección'])],[ficha('Pikachu',['Rayo','Protección']),ficha('Venusaur',['Bomba Germen','Protección'])]);
const ORD=[[{m:'Lanzallamas',a:1},{m:'Hidrobomba',a:0}],[{m:'Rayo',a:1},{m:'Bomba Germen',a:1}]];
// Apunta cuándo baja cada vida y cuándo aparece cada destello, y cuántas piezas hay a la vez.
const vigila=p=>p.evaluate(()=>{const esc=document.querySelector('.ar-escena');window.__v={vida:[],golpe:[],max:0,mov:0};
 new MutationObserver(l=>{const t=performance.now();for(const m of l){if(m.type==='attributes'&&m.attributeName==='aria-valuenow'&&+m.target.getAttribute('aria-valuenow')<+m.oldValue)__v.vida.push(t);for(const n of m.addedNodes)if(n.classList?.contains('ar-fxp-golpe'))__v.golpe.push(t)}__v.max=Math.max(__v.max,esc.querySelectorAll('.ar-fxp,.ar-capa-ps>*').length)}).observe(esc,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['aria-valuenow']});
 (function mira(){__v.mov=Math.max(__v.mov,esc.getAnimations({subtree:true}).filter(a=>!(a instanceof CSSAnimation)&&!(a instanceof CSSTransition)).length);requestAnimationFrame(mira)})()});
const limpio=async p=>{await p.waitForTimeout(500);assert.deepEqual(await p.evaluate(()=>{const s=document.querySelector('.ar-escena');return [s.querySelectorAll('.ar-fxp,.ar-capa-ps>*,.ar-capa-fx>*,.ar-destellos>*,.ar-suelo-fx>*,.ar-actua').length,s.getAnimations({subtree:true}).filter(a=>!(a instanceof CSSAnimation)&&!(a instanceof CSSTransition)).length]}),[0,0],'restos')};
async function turno(op,g=lucha(),ord=ORD,durante){const p=await e.pagina(op);await p.pone(g.ve());await p.waitForTimeout(1500);await vigila(p);const v=g.juega(...ord),t=Date.now();await p.pone(v);if(durante)await durante(p);await p.acabado();const ms=Date.now()-t;await limpio(p);assert.deepEqual(p.errores,[]);
 // El campo acaba como dice el motor.
 for(const [l,s] of v.lados.entries())for(const x of s.puestos)if(x)assert.equal(+await p.locator(`.ar-placa[data-lado="${l}"][data-ficha="${x.i}"] .ar-vida`).getAttribute('aria-valuenow'),x.vida);
 const r={ms,v,...await p.evaluate(()=>__v)};await p.context().close();return r}
const casos={
 async 'la vida baja en el momento del golpe'(){const r=await turno();assert(r.golpe.length>=3,r.golpe.length+' golpes');for(const t of r.vida)assert(r.golpe.some(q=>Math.abs(q-t)<40),'vida sin golpe');return `${r.ms} ms, ${r.max} piezas como mucho`},
 async 'rápida: dura menos y acaba igual'(){const r=await turno({anim:'rapida'});assert(r.ms<6200,r.ms+' ms');return r.ms+' ms'},
 async 'sin animaciones: nada se mueve'(){const r=await turno({anim:'no'});assert.equal(r.mov,0);assert.equal(r.max,0)},
 async 'movimiento reducido: nada se mueve'(){const r=await turno({reducido:true});assert.equal(r.mov,0);assert.equal(r.max,0)},
 async 'saltar a mitad de un golpe'(){const r=await turno({},undefined,undefined,async p=>{await p.waitForTimeout(1300);await p.locator('[data-ar=saltar]').click()});assert(r.ms<2600,r.ms+' ms')},
 async 'pestaña oculta: se para y sigue al volver'(){const r=await turno({},undefined,undefined,async p=>{const oculta=v=>p.evaluate(v=>{Object.defineProperty(document,'hidden',{value:v,configurable:true});document.dispatchEvent(new Event('visibilitychange'))},v);await p.waitForTimeout(900);await oculta(true);const a=await p.textContent('.ar-texto');await p.waitForTimeout(3000);assert.equal(await p.textContent('.ar-texto'),a,'sigue sola');await oculta(false)});assert(r.ms>8000)},
 async 'mega por los dos lados y en ordenador'(){for(const op of [{},{ancho:1366,alto:800}])await turno(op,partida([mega('Raichu',0,'Rayo'),ficha('Incineroar',['Lanzallamas'])],[mega('Charizard',1,'Lanzallamas'),ficha('Milotic',['Surf'])]),[[{m:'Protección',mega:true},null],[{m:'Protección',mega:true},null]])},
 async 'Plegaria Vital: se elige a quién revivir y vuelve a contar'(){const g=partida([ficha('Pawmot',['Plegaria Vital','Protección']),ficha('Gengar',['Bola Sombra'])],[ficha('Hydreigon',['Pulso Umbrío']),ficha('Milotic',['Protección'])]),rel=o=>{decidir(g.g,0,g.g.version,o,2);return g.ve()},hasta=(o,r)=>{let v;for(let k=0;k<6;k++){v=g.juega(o,[{m:'Pulso Umbrío',a:1},null]);if(v.fase==='relevo')return v}assert.fail(r)};
  const p=await e.pagina({anim:'rapida'});hasta([{m:'Protección'},{m:'Bola Sombra',a:1}],'Gengar no cae');await p.pone(rel([null,{cambio:2}]));await p.acabado();
  await p.pone(hasta([{m:'Plegaria Vital'},null],'no pide a quién revivir'));await p.acabado();assert.match(await p.textContent('.ar-m-cab'),/Elige a quién revivir/);assert.equal(await p.locator('.ar-vivos').last().getAttribute('aria-label'),'3 de 4 en pie');
  await p.locator('.ar-banco').click();await p.pone(rel(await p.evaluate(()=>VistaArena.orden(__s.estado.combate))));await p.acabado();assert.equal(await p.locator('.ar-vivos').last().getAttribute('aria-label'),'4 de 4 en pie');assert.deepEqual(p.errores,[]);await p.context().close()},
 async 'cambio de Pokémon y caída'(){const g=partida([ficha('Garchomp',['Terremoto','Protección'],{puntos:[0,32,0,0,0,32]}),ficha('Skarmory',['Protección'])],[ficha('Pikachu',['Rayo','Protección']),ficha('Raichu',['Rayo','Protección'])]);const r=await turno({},g,[[{m:'Terremoto'},{cambio:2}],[{m:'Rayo',a:1},{m:'Rayo',a:1}]]);assert(r.v.pasos.some(p=>p.k==='cae'));assert(r.v.pasos.some(p=>p.k==='entra'))},
};
const cola=Object.entries(casos).filter(([n])=>!process.argv[2]||n.includes(process.argv[2]));
await Promise.all([0,1].map(async()=>{for(let c;(c=cola.shift());)try{console.log('✔',c[0],await c[1]()||'');hechas++}catch(x){fallos.push(c[0]);console.log('✖',c[0],String(x.stack||x).split('\n').slice(0,8).join('\n  '))}}));
await e.cerrar();console.log(hechas+' bien, '+fallos.length+' mal');process.exit(fallos.length?1:0)
