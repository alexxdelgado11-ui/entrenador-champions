// La recuperación se publica aparte, en el origen antiguo. Prueba su script y la restauración real, sin escribir en el origen.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {contexto,partida,apunte,T0} from './coach-fixtures.mjs';
const html=await readFile(new URL('../docs/recuperar/index.html',import.meta.url),'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=contexto(),{Almacen:A,LS}=ctx;
const p=(id,n)=>partida(ctx,{id,ts:T0+n*864e5,semilla:n+10}),copia=o=>JSON.parse(JSON.stringify(o));
const v=p=>copia(A.deRegistro(p));
const manual=apunte({id:'manual0001',ts:T0+3*864e5,txt:'Nota a conservar'}),corta=apunte({id:'cortaa01',pa:'antigua01',ts:T0+864e5}),perdida=apunte({id:'cortaa02',pa:'perdida01',ts:T0+4*864e5});
const antigua=p('antigua01',1),moderna=p('moderna01',2),reserva=p('reserva01',5),borrada=p('borrada01',6);
async function exporta(ls={},db=null){
 const status={textContent:''},boton={disabled:true},datos=new Map(Object.entries(ls).map(([k,x])=>['ec-'+k,typeof x==='string'?x:JSON.stringify(x)]));let blob;
 const pide=val=>{const r={};queueMicrotask(()=>{r.result=copia(val);r.onsuccess()});return r};
 const indexedDB={open(){const r={};queueMicrotask(()=>{if(!db){r.transaction={abort:()=>queueMicrotask(()=>r.onerror())};r.onupgradeneeded()}else{r.result={objectStoreNames:{contains:k=>Object.hasOwn(db,k)},transaction:()=>({objectStore:k=>({getAll:()=>pide(db[k])})}),close(){}};r.onsuccess()}});return r}};
 const document={querySelector:s=>s==='#e'?status:boton,body:{append(){}},createElement:()=>({click(){},remove(){}})};
 await vm.runInNewContext(js,{document,localStorage:{getItem:k=>datos.get(k)??null},indexedDB,Blob,URL:{createObjectURL:b=>{blob=b;return 'blob:test'},revokeObjectURL(){}},setTimeout:(fn,ms)=>ms===8000?setTimeout(fn,ms):0,clearTimeout,console});
 if(!boton.disabled)boton.onclick();return {status:status.textContent,backup:blob?JSON.parse(await blob.text()):null}
}
async function restaura(backup){LS.clear();await A._memoria(null);const t=JSON.stringify(backup),R=A.valida(t);assert.equal(R.malas,0);await A.restaura(R);const total=(await A.resumenes({})).length;await A.restaura(t);assert.equal((await A.resumenes({})).length,total,'restaurar dos veces no duplica');return total}
const nombres=o=>o.partidas.map(x=>x.id).sort();
test('origen antiguo: recupera las partidas largas, manuales y las que solo quedaban en historial',async()=>{
 const {backup,status}=await exporta({partidas:[antigua],fights:[corta,manual,perdida]});assert.match(status,/3 partidas/);assert.deepEqual(nombres(backup),['antigua01','manual0001','perdida01']);assert.equal(await restaura(backup),3);assert.equal((await A.una('manual0001')).ap.txt,manual.txt);assert.deepEqual(copia((await A.una('antigua01')).p.ev),copia(ctx.Partidas.sana(antigua).ev));assert.equal((await A.una('perdida01')).p,null)
});
test('origen moderno: mantiene correcciones y notas',async()=>{const f={...v(moderna),nota:'moderna',corr:[{c:'res',ts:T0,v:'P'}]};const {backup}=await exporta({}, {partidas:[f]});assert.equal(await restaura(backup),1);assert.equal((await A.una(f.id)).nota,'moderna');assert.equal((await A.una(f.id)).corr[0].v,'P')});
test('origen mixto: recupera las antiguas que faltan sin duplicar, conserva la corrección y no resucita borradas',async()=>{
 const f={...v(antigua),nota:'mi nota',corr:[{c:'res',ts:T0,v:'P'}]}, {backup}=await exporta({partidas:[antigua,borrada],fights:[corta,manual,perdida],almacen:{partidas:{[reserva.id]:v(reserva),[antigua.id]:v(antigua)}}},{partidas:[f,v(moderna)],borradas:[{id:borrada.id}]});assert.deepEqual(nombres(backup),['antigua01','manual0001','moderna01','perdida01','reserva01']);assert.equal(await restaura(backup),5);assert.equal((await A.una(f.id)).nota,'mi nota');assert.equal((await A.una(f.id)).corr[0].v,'P');assert.equal(await A.una(borrada.id),null)
});
test('reserva local sin IndexedDB, e historial corrupto no oculto aunque haya partidas modernas',async()=>{const {backup,status}=await exporta({almacen:{partidas:{[reserva.id]:v(reserva)}},partidas:'{roto'},{partidas:[v(moderna)]});assert.match(status,/2 partidas/);assert.match(status,/No borres/);assert.equal(await restaura(backup),2)});
test('sin datos no se ofrece una descarga vacía',async()=>{const {backup,status}=await exporta();assert.equal(backup,null);assert.match(status,/no hay nada guardado/)});
