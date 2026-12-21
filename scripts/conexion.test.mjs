// El panel no se queda pillado: fotos que no llegan, cortes del lector, tarjetas que fallan. node --test scripts/conexion.test.mjs
// El reloj es de mentira: los 4, 20 y 45 segundos pasan al momento
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {carga} from './carga.mjs';

const pasa=async()=>{for(let k=0;k<30;k++)await Promise.resolve();await new Promise(r=>setImmediate(r))};
function monta(){
 const ctx=carga(['panel.js']),R={t:1.8e12,cola:[],id:0,es:[],pide:[],post:[],modo:'bien',log:[]};
 const pon=(f,ms,cada)=>{const id=++R.id;R.cola.push({id,f,t:R.t+ms,cada});return id},quita=id=>{R.cola=R.cola.filter(x=>x.id!==id)};
 Object.assign(ctx,{setTimeout:(f,ms=0)=>pon(f,ms),setInterval:(f,ms)=>pon(f,ms,ms),clearTimeout:quita,clearInterval:quita,console:{...console,error:e=>R.log.push(String(e?.message||e))},AbortSignal:{timeout:()=>null}});
 ctx.corre('Date.now=()=>globalThis.reloj()');ctx.reloj=()=>R.t;ctx.location={hash:'#panel?obs=1',hostname:'127.0.0.1'};
 ctx.EventSource=class{constructor(){this.readyState=1;R.es.push(this)}close(){this.readyState=2}};
 ctx.createImageBitmap=async()=>({close(){},width:1,height:1});
 ctx.fetch=(u,o)=>{if(o?.method==='POST'){R.post.push(u);return Promise.resolve({ok:true})}if(!u.startsWith('/lector/foto'))return Promise.reject(new Error('sin red'));R.pide.push(+u.split('?')[1]);
  return R.modo==='nunca'?new Promise(()=>{}):R.modo==='falla'?Promise.reject(new Error('red')):Promise.resolve({blob:async()=>({})})};
 const el={dataset:{},attributes:[],childNodes:[]};R.root={innerHTML:'',querySelector:s=>s==='#pa'?el:null};
 ctx.document={createElement:()=>({attributes:[],childNodes:[],dataset:{},setAttribute(){},set innerHTML(v){R.html=v}})};ctx.root=R.root;
 R.fin=ctx.corre(`panelAuto({V_:x=>x,root,D,P,S,IMG,M,esc:s=>String(s),nom,nomx,mov,golpe,elegido4,frecuentes4,aSet,limpio,completaSet,forma,stat,velo,imT:()=>'',elige(){},opMon(){},teams:[],codifica(){},descodifica:()=>null})`);
 R.manda=m=>R.es.at(-1).onmessage({data:JSON.stringify(m)});R.foto=n=>R.manda({t:'foto',n,l:[]});
 R.avanza=async ms=>{const fin=R.t+ms;for(;;){const x=R.cola.filter(x=>x.t<=fin).sort((a,b)=>a.t-b.t)[0];if(!x)break;R.t=Math.max(R.t,x.t);if(x.cada)x.t+=x.cada;else quita(x.id);x.f();await pasa()}R.t=fin;await pasa()};
 return R
}
const leidas=R=>R.post.filter(u=>u==='/lector/estado').length;

test('una foto que no llega no bloquea las siguientes',async()=>{
 const R=monta();R.modo='nunca';R.foto(1);await pasa();assert.equal(leidas(R),0);
 R.modo='bien';R.foto(2);await pasa();assert.deepEqual(R.pide,[1],'espera a la primera');await R.avanza(5000);assert.deepEqual(R.pide,[1,2],'pasados 4,5 s sigue con la 2');assert.equal(leidas(R),1);
 R.modo='falla';R.foto(3);await pasa();R.modo='bien';R.foto(4);await pasa();assert.equal(leidas(R),2,'tras un error también sigue');R.fin()
});
test('si llegan varias fotos mientras lee una, solo se guarda la más nueva',async()=>{
 const R=monta();R.modo='nunca';R.foto(1);await pasa();R.modo='bien';for(const n of [2,3,4,5])R.foto(n);await R.avanza(5000);assert.deepEqual(R.pide,[1,5]);R.fin()
});
test('el vigilante mira la última foto leída, no la recibida',async()=>{
 const R=monta();R.foto(1);await pasa();R.modo='nunca';for(let n=2;n<32;n++){R.foto(n);await R.avanza(1000)}
 R.root.x=1;const m=R.log.filter(x=>/no llega/.test(x)).length;assert(m>=5,'las da por perdidas');R.modo='bien';const a=leidas(R);await R.avanza(5000);R.foto(40);await pasa();assert(leidas(R)>a,'y vuelve sola');R.fin()
});
test('si la conexión se cierra del todo, se vuelve a crear con esperas crecientes',async()=>{
 const R=monta(),t=[];for(let k=0;k<5;k++){const e=R.es.at(-1);e.readyState=2;const n=R.es.length,t0=R.t;e.onerror();while(R.es.length===n&&R.t-t0<60000)await R.avanza(500);t.push(R.t-t0)}
 assert.equal(R.es.length,6);assert(t[1]>t[0]&&t[2]>t[1]&&t[4]<=30500,t.join());R.manda({t:'aviso',texto:''});const e=R.es.at(-1);e.readyState=2;const t0=R.t,n=R.es.length;e.onerror();while(R.es.length===n)await R.avanza(500);assert(R.t-t0<=1500,'al volver, la espera empieza de nuevo');R.fin()
});
test('una conexión abierta pero muda también se rehace',async()=>{const R=monta();R.foto(1);await pasa();const n=R.es.length;await R.avanza(60000);assert(R.es.length>n);R.fin()});
test('una tarjeta que falla no apaga las demás ni para el panel',async()=>{
 const {Combate,ctx}=await import('./combate.mjs'),c=new Combate([['Farigiraf',100,224],['Incineroar',100,202]],[['Latias',100],['Grimmsnarl',100]]);c.menu();
 const n=h=>(h.match(/class="pa-(r|m)[" ]/g)||[]).length;assert.equal(n(c.p.escena()),4);const r=c.E.riv[c.E.act[1][0]],v=r.vistos,e=console.error;console.error=()=>{};
 Object.defineProperty(r,'vistos',{configurable:true,get(){throw new Error('dato roto')}});ctx.console.error=()=>{};const h=c.p.escena();console.error=e;Object.defineProperty(r,'vistos',{value:v,writable:true,configurable:true});
 assert(n(h)>=1,'siguen las que no dependen de él: '+n(h));assert.equal(n(c.p.escena()),4,'y al arreglarse vuelve')
});
test('al recuperar tras un corte no pisa lo nuevo con lo viejo, ni enseña datos de antes como actuales',async()=>{
 const {Combate}=await import('./combate.mjs'),c=new Combate([['Farigiraf',100,224],['Incineroar',100,202]],[['Latias',100],['Grimmsnarl',100]]);c.menu();const E=JSON.parse(JSON.stringify(c.E));
 const R=monta();R.manda({t:'hola',equipos:[],aviso:'',memoria:{...E,visto:R.t-60000}});await pasa();assert(!/pa-riv/.test(R.html||''),'no se dibuja hasta leer una foto');R.fin();
 const d=new Combate([['Farigiraf',100,224],['Incineroar',100,202]],[['Garchomp',100],['Milotic',100]]);d.menu();d.E.visto=Date.now();d.p.recuerda({...E,visto:Date.now()-5000});assert(d.E.riv.some(r=>r.s==='Garchomp'),'lo suyo era más nuevo')
});
