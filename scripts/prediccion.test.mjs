// Qué va a sacar el rival, qué saco yo, el historial y el set deducido. node --test scripts/prediccion.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Combate,EQ,ctx} from './combate.mjs';

const {Prediccion:X}=ctx,uso=JSON.parse(fs.readFileSync(new URL('../torneos-jugados/uso.json',import.meta.url))),m=l=>l.map(s=>({s,ps:100,vistos:[]})),texto=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const YO=['Farigiraf','Camerupt','Regieleki','Incineroar','Floette-Eternal','Rillaboom'],RIV=['Froslass','Regieleki','Heatran','Rillaboom','Primarina','Sneasler'];
const sel=(riv,x={},hist=[])=>{const p=ctx.hazPanel(()=>{});p.equipos([ctx.descodifica(EQ)]);p.datos({uso,hist});p.pon({fase:'s',yo:m(YO),riv:m(riv),...x});return p};
const partida=(id,ts,res,seis,vino,sets={})=>({v:1,id,ts,res,eq:'Equipo 1',reg:'M-D',yo:YO.map(s=>({s})),riv:seis.map(s=>vino.includes(s)?{s,m:['protect'],v:[],...sets[s]}:{s,v:[]}),ev:[],tu:[]});

test('las selecciones del rival suman 100 %, son de 4 en dobles y de 3 en individual',()=>{
 for(const [ind,k,n] of [[0,4,15],[1,3,20]]){const q=sel(RIV,{ind}).previa().pred;assert.equal(q.combos.length,n);assert(q.combos.every(c=>c.l.length===k));assert(Math.abs(q.combos.reduce((s,c)=>s+c.p,0)-1)<1e-9);assert(Math.abs(q.cada.reduce((s,v)=>s+v,0)-k)<1e-9);for(let i=1;i<n;i++)assert(q.combos[i-1].p>=q.combos[i].p)}
});
test('mis cuatro son cuatro distintos con dos delante; en individual, tres y uno',()=>{
 for(const [ind,k,d] of [[0,4,2],[1,3,1]]){const e=sel(RIV,{ind}).previa().e;assert.equal(e.salen.length,d);assert.equal(new Set([...e.salen,...e.detras]).size,k)}
});
test('la pantalla del juego dice si es individual',()=>{
 const p=ctx.hazPanel(()=>{}),g={getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},l=(t,x,y)=>({t,x,y,w:200,h:30}),foto=(...t)=>p.cuadro({},g,[l('¡Todo listo!',360,945),...t],1e12);
 foto(l('Combate Individual',1035,45));assert.equal(p.estado().ind,1);foto(l('Combate Doble',1035,45));assert.equal(p.estado().ind,0);foto(l('Selecciona 3 Pokémon para el combate.',700,265));assert.equal(p.estado().ind,1)
});
test('lo que sacan los rivales en mis partidas mueve la predicción, sin pasarse con pocas',()=>{
 const seis=['Rillaboom','Heatran','Garchomp','Milotic','Kingambit','Whimsicott'],H=n=>X.deRegistro(Array.from({length:n},(_,k)=>partida('a'+k,1e12+k,'G',seis,['Heatran','Garchomp','Milotic','Kingambit']))),con=n=>{const q=sel(['Whimsicott','Heatran','Sneasler','Primarina','Basculegion','Raichu'],{},H(n)).previa().pred;return q.cada[1]-q.cada[0]};
 const a=con(0),b=con(3),c=con(20);assert(b>a&&c>b,[a,b,c].join());assert(b-a<c-a)
});
test('Tatsugiri y Dondozo van juntos; el que corre con la lluvia pide al que la pone',()=>{
 const q=sel(['Dondozo','Tatsugiri','Heatran','Rillaboom','Garchomp','Sneasler']).previa().pred,uno=q.combos.filter(c=>c.l.includes(0)!==c.l.includes(1)).reduce((s,c)=>s+c.p,0),dos=q.combos.filter(c=>c.l.includes(0)&&c.l.includes(1)).reduce((s,c)=>s+c.p,0);assert(dos>uno*.6);
 assert.deepEqual([...X.parejas(['Swampert','Pelipper'],j=>[['swiftswim'],['drizzle']][j],()=>[])].map(String),['0,1'])
});
test('avisa si ya jugué contra ese equipo, a quién sacó y cómo quedó; con cuatro iguales, no',()=>{
 const H=X.deRegistro([partida('x',Date.UTC(2026,11,20,12),'G',RIV,['Froslass','Regieleki','Heatran','Sneasler'],{Heatran:{v:['heatwave','protect'],i:'shucaberry',ic:1}}),partida('y',Date.UTC(2026,11,22,12),'P',[...RIV.slice(0,5),'Garchomp'],['Heatran','Garchomp','Primarina','Rillaboom'])]);
 let t=texto(sel(RIV,{},H).escena());assert.match(t,/Ya jugaste contra este equipo 1 V · 1 D El 20 dic ganaste\. Sacó/);assert.match(t,/Puede sacar/);
 t=texto(sel([...RIV.slice(0,4),'Milotic','Kingambit'],{},H).escena());assert(!/Ya jugaste/.test(t));
 // Lo que enseñó Heatran entonces se usa hasta que enseñe otra cosa
 const p=sel(RIV,{},H),x=p.set(1,2);assert.equal(x.i,'shucaberry');assert(x.m.includes('heatwave'))
});
test('el historial no repite partidas y cuenta por equipo y por Pokémon',()=>{
 const a=X.deRegistro([partida('x',2,'G',RIV,RIV.slice(0,4)),partida('y',1,'P',RIV,RIV.slice(2,6))]),j=X.junta(a,X.deRegistro([partida('x',2,'G',RIV,RIV.slice(0,4)),partida('z',3,'G',RIV,RIV.slice(0,4))]));assert.deepEqual([...j.map(p=>p.id)],['y','x','z']);
 const c=X.cuentas(j);assert.deepEqual({...c.eq['Equipo 1']},{g:2,p:1,n:3});assert.deepEqual({...c.mon.Sneasler},{g:0,p:1,n:1});assert.equal(X.junta(j,[],2).length,2);assert.equal(X.deRegistro([null,{ts:1,riv:[]},{riv:null}]).length,0)
});
test('con Zoroark en su equipo lo avisa desde la selección',()=>assert.match(texto(sel(['Zoroark','Regieleki','Heatran','Rillaboom','Primarina','Sneasler']).escena()),/Lleva a Zoroark/));
test('el set deducido sale con su probabilidad y nunca como seguro',()=>{
 const c=new Combate([['Farigiraf',100,224],['Incineroar',100,202]],[['Garchomp',100],['Milotic',100]]);c.p.datos({uso});c.menu();
 const i=c.E.yo.findIndex(r=>r.s==='Incineroar'),z=ctx.limpio({s:'Garchomp',i:'lifeorb',a:'roughskin',n:'Adamant',m:['dragonclaw','earthquake','protect','rockslide'],p:[2,32,0,0,0,32]}),g=ctx.golpe(z,c.p.set(0,i),'dragonclaw',{}),d=(g.lo+g.hi)/2;
 c.turno('¡El Garchomp rival ha usado Garra Dragón!',[()=>c.yo=[['Farigiraf',100,224],['Incineroar',100-d,202]]],'');const r=c.E.riv.find(r=>r.s==='Garchomp');assert(r.obs.length,'medido');c.p.escena();
 for(const l of [r.prob.i,r.prob.n]){assert(Math.abs(l.reduce((s,x)=>s+x[1],0)-1)<1e-6);assert(l.every(x=>x[1]>=0&&x[1]<=1))}
 const t=texto(c.p.escena());if(/Probable/.test(t))assert.match(t,/≈ Probable .*?\d+ %/)
});
test('no se le supone un objeto que ya no puede llevar',()=>{
 const c=new Combate([['Farigiraf',100,224],['Incineroar',100,202]],[['Rillaboom',100],['Kingambit',100]]);c.p.datos({uso});c.menu();const i=c.E.riv.findIndex(r=>r.s==='Rillaboom'),k=1-i;assert.equal(c.p.set(1,i).i,'assaultvest');
 c.E.riv[k].i='assaultvest';assert.notEqual(c.p.set(1,i).i,'assaultvest','lo lleva su compañero');delete c.E.riv[k].i;c.E.riv[i].vistos=['swordsdance'];assert.notEqual(c.p.set(1,i).i,'assaultvest','ha usado uno de estado')
});
test('la jugada explica el porqué en pocas líneas, y no dice «no cambies» si el otro plan es cambiar',()=>{
 for(const riv of [[['Kingambit',88],['Salamence',100]],[['Garchomp',60],['Milotic',30]],[['Latias',100],['Heatran',45]],[['Sneasler',100],['Rillaboom',100]]])for(const ps of [100,45,12]){
  const c=new Combate([['Farigiraf',ps,224],['Incineroar',62,202]],riv);c.p.datos({uso});c.menu();for(const s of ['Camerupt','Rillaboom'])c.E.yo.push({s,ps:100,vistos:[],traido:1});c.menu();const h=c.p.escena(),b=/<div class="pa-porque">(.*?)<\/div><\/section>/s.exec(h)?.[1];
  assert(b,'hay explicación');assert.match(b,/Por qué/);const n=b.split('<p').length-1;assert(n<=4,n+' líneas');assert(!/undefined|NaN|null/.test(b),b);if(/No cambies/.test(b))assert(!c.p.jugada().segunda?.j.some(a=>a.q==='c'));for(const p of b.split('</p>'))assert(texto(p).length<130,texto(p))}
 const c=new Combate([['Farigiraf',50,224],['Incineroar',62,202]],[['Kingambit',88],['Salamence',100]]);c.menu();c.p.ver('porque',0);assert(!c.p.escena().includes('pa-porque'))
});
