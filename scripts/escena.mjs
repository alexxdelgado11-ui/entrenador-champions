// Monta un combate de verdad (motor de combates/) en la página, sin servidor ni cuenta, para mirar y medir el campo.
// Lo usan megas-navegador.mjs y animaciones-navegador.mjs. Necesita Playwright y las dependencias de combates/.
import {createServer} from 'node:http';
import {existsSync,mkdirSync} from 'node:fs';
import {readFile,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import {crear,decidir,vista} from '../combates/motor.mjs';
import {criaturas,catalogo,movimientos,validar} from '../combates/catalogo.mjs';
export {criaturas,catalogo,movimientos,vista};
const {Dex}=createRequire(import.meta.url)('../combates/showdown-md');
export const altura=id=>Dex.species.get(id).heightm;
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright'),WEB=process.env.WEB||path.resolve(import.meta.dirname,'..'),TIPO={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',png:'image/png',webp:'image/webp',woff2:'font/woff2'};
// Las imágenes de los Pokémon se guardan fuera del repositorio para no pedirlas en cada prueba.
const CACHE=path.join(os.tmpdir(),'ec-sprites');mkdirSync(CACHE,{recursive:true});
async function imagen(r){
 const u=r.request().url(),f=path.join(CACHE,createHash('sha1').update(u).digest('hex')),cab={'access-control-allow-origin':'*','cache-control':'max-age=9999'};
 if(existsSync(f+'.no'))return r.fulfill({status:404});
 if(!existsSync(f)){try{const x=await r.fetch({timeout:20000});if(x.status()===404){await writeFile(f+'.no','');return r.fulfill({status:404})}if(!x.ok())return r.abort();await writeFile(f,await x.body())}catch{return r.abort().catch(()=>{})}}
 return r.fulfill({body:await readFile(f),contentType:u.endsWith('.gif')?'image/gif':'image/png',headers:cab}).catch(()=>{})
}
export async function abrir(){
 const srv=createServer(async(q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname).replace('/entrenador-champions/','/'),f=path.join(WEB,u==='/'?'index.html':u);try{const b=await readFile(f);r.writeHead(200,{'content-type':TIPO[f.split('.').pop()]||'application/octet-stream'});r.end(u==='/combates-config.js'?'window.SERVIDOR_COMBATES=""':b)}catch{r.writeHead(404);r.end()}});
 await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));const b=await chromium.launch({args:['--enable-gpu-rasterization']});
 return {
  navegador:b,cerrar:async()=>{await b.close();srv.close()},
  async pagina({ancho=390,alto=844,anim='normal',escala=1,reducido=false,escenario='arena'}={}){
   const movil=ancho<900,c=await b.newContext({viewport:{width:ancho,height:alto},isMobile:movil,hasTouch:movil,deviceScaleFactor:escala,locale:'es-ES',reducedMotion:reducido?'reduce':'no-preference'}),p=await c.newPage();
   p.errores=[];p.on('pageerror',e=>p.errores.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_/.test(m.text()))p.errores.push(m.text())});
   await p.route(u=>u.hostname!=='localhost',r=>/sprites/.test(r.request().url())?imagen(r):r.abort());
   await p.addInitScript(a=>{localStorage.setItem('ec-modo','"dark"');localStorage.setItem('ec-instala','"no"');localStorage.setItem('ec-combates-ajustes',JSON.stringify(a))},{anim,escenario});
   await p.goto('http://localhost:'+srv.address().port+'/entrenador-champions/#combates');await p.waitForFunction(()=>document.querySelector('#arena')?.textContent.includes('Servidor pendiente'));
   await p.evaluate(cat=>{window.__s={pagina:'combate',cat,yo:{nombre:'Yo'},equipos:[],estado:{},liga:'personalizado',modo:'ia'};window.__z=document.querySelector('#arena')},catalogo);
   // Enseña una vista del motor. Si es el turno siguiente, se reproduce entero, como en un combate real.
   p.pone=c=>p.evaluate(c=>{const s=window.__s,ya=s.estado.combate?.id===c.id;s.estado={combate:c};if(!ya||!VistaArena.refrescar(s))window.__z.innerHTML='<p id="ar-aviso"></p>'+VistaArena.pintar(s);window.__t0=performance.now()},c);
   p.acabado=()=>p.waitForFunction(()=>!document.querySelector('.ar-viendo'),null,{timeout:60000,polling:50});
   return p
  }
 }
}
const P0=[0,0,0,0,0,0];
export const ficha=(nombre,movs,o={})=>({nombre,objeto:o.objeto||'',habilidad:o.habilidad||criaturas[nombre].habilidades[0],naturaleza:'Fuerte',puntos:o.puntos||P0,movs});
const RELLENO=['Audino','Snorlax','Milotic','Corviknight','Espeon','Umbreon'];
let serie=0;
// Partida con el equipo y las órdenes que se digan. ordenes: [[lado 0],[lado 1]] con {m:'Lanzallamas',a:0|1,mega} o null.
export function partida(A,B,semilla='00112233445566778899aabbccddeeff'){
 const llena=l=>validar([...l,...RELLENO.filter(n=>!l.some(x=>x.nombre===n)).map(n=>ficha(n,['Protección']))].slice(0,6));
 const g=crear([llena(A),llena(B)],{hoja:'CTS',bo:1,seleccion:45,turno:30,duracion:600},0),id='prueba'+ ++serie;g.sd.semilla='sodium,'+semilla;
 for(const l of [0,1])decidir(g,l,1,[0,1,2,3],1);
 const ve=()=>({...vista(g,0),id,limite:Date.now()+9e5,jugadores:[{nombre:'Yo',avatar:'red',conectado:true},{nombre:'Rival',avatar:'blue',conectado:true}]});
 return {g,ve,juega(a,b){const v=g.version;[a,b].forEach((o,l)=>{if(g.version!==v||g.pendientes[l])return;const lado=vista(g,l).lados[l];decidir(g,l,v,lado.campo.map((n,i)=>{const x=o?.[i];if(n===null)return null;if(x?.cambio!=null)return {cambio:x.cambio};return x?{mov:lado.equipo[n].movs.indexOf(x.m),obj:x.a,mega:!!x.mega}:{mov:Math.max(0,lado.equipo[n].movs.indexOf('Protección'))}}),2)});return ve()}}
}
