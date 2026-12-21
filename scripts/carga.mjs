// Carga el cálculo de la web sin navegador. No copia líneas sueltas: cada función de app.js se busca por su nombre la primera vez que hace falta
// y se lee entera, ocupe lo que ocupe. Si app.js cambia o una función usa otra nueva, no hay que tocar nada aquí.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const WEB=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),lee=f=>fs.readFileSync(path.join(WEB,f),'utf8');
class SinImagen{decode(){return Promise.reject(new Error('sin red'))}}
class SinLienzo{getContext(){return {clearRect(){},drawImage(){},getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})}}}

export function carga(extra=[]){
 const ctx={console,Response,Blob,CompressionStream,DecompressionStream,TextDecoder,Uint8Array,btoa,atob,BigInt,URLSearchParams,TextEncoder,setTimeout,clearTimeout,performance,AbortSignal,window:{},location:{hash:'#panel',hostname:'127.0.0.1'},navigator:{userAgent:'prueba'},Image:SinImagen,OffscreenCanvas:SinLienzo,fetch:()=>Promise.reject(new Error('sin red'))};
 ctx.globalThis=ctx;vm.createContext(ctx);const corre=(t,f)=>vm.runInContext(t,ctx,{filename:f});
 ctx.datos=JSON.parse(lee('juego/datos.json'));for(const f of ['juego/calc.js','datos/sets.js','duelo.js'])corre(lee(f),f);
 corre(`var D=datos,P={};D.mons.forEach(m=>P[m.n]=m);var S=window.SETS,M={equipos:[],reg:'M-D'},IMG={p:{},o:{}},U={},teams=[];const uT=1;`,'base');
 const L=lee('app.js').split(/\r?\n/),de=new Map(),apunta=(n,k)=>{if(!de.has(n))de.set(n,k)};
 L.forEach((l,k)=>{const m=/^(?:const|let|var|(?:async )?function\*?|class) (\w+)/.exec(l);if(m)apunta(m[1],k)});
 L.forEach((l,k)=>{if(/^(?:const|let) /.test(l))for(const m of l.matchAll(/[,;] ?(\w+)=(?![=>])/g))apunta(m[1],k)});   // «const a=1,b=2»
 const hechas=new Set(),buscando=new Set();
 const trae=n=>{
  const k=de.get(n);if(buscando.has(n))throw new ReferenceError(n+' no está en app.js');
  if(hechas.has(k)){buscando.add(n);try{return corre(n)}finally{buscando.delete(n)}}hechas.add(k);let t='';
  for(let j=k;j<L.length;j++){t+=L[j]+'\n';try{new vm.Script(t)}catch(e){if(e instanceof SyntaxError)continue;throw e}corre(t,'app.js:'+(k+1));return corre(n)}
  throw new Error('no se puede leer '+n+' en app.js')
 };
 for(const n of de.keys())if(!(n in ctx)&&!corre(`typeof ${n}!=='undefined'`))Object.defineProperty(ctx,n,{configurable:true,get:()=>trae(n),set:v=>Object.defineProperty(ctx,n,{configurable:true,writable:true,value:v})});
 for(const f of extra)corre(lee(f),f);
 return Object.assign(ctx,{corre})
}
