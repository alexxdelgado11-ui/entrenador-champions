// Las formas de calcular el daño: PS exactos por porcentaje y lo que salva a un Pokémon. node --test scripts/dano-modos.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ctx,set} from './combate.mjs';
const {golpe,Duelo:_}=ctx,Duelo=ctx.corre?.('Duelo')??_,f=(B={})=>({A:{hp:100,mg:0},B:{hp:100,mg:0,...B}});
test('54 % de 198 PS son 107 o 108, y siempre hay alguno posible',()=>{
 assert.deepEqual([...Duelo.posibles(198,54)],[107,108]);assert.equal(Duelo.exactos(198,54),108);assert.equal(Duelo.exactos(198,54,107),107);assert.equal(Duelo.exactos(198,54,90),108);assert.equal(Duelo.exactos(198,100,90),198);
 for(let max=60;max<320;max+=13)for(let p=1;p<=100;p++)for(const n of Duelo.posibles(max,p))assert(n>=1&&n<=max)
});
const {ladoDuelo,golpesDuelo,ataqueDuelo,stat,P}=ctx,F=(o={})=>({A:{hp:100,mg:0},B:{hp:100,mg:0},...o});
const cae=(a,d,k,o={})=>golpesDuelo(ladoDuelo(a,F(o).A),ladoDuelo(d,F(o).B),k,F(o));
test('la Banda Aguante, con Desarme, Zona Mágica y con menos vida',()=>{
 const a=set('Garchomp','','','earthquake'),frágil=i=>set('Gengar',i,'cursedbody','protect'),b=k=>set('Kingambit','','','suckerpunch');
 const r=golpe(b(),frágil(''),'suckerpunch',F());assert(r.l>=r.ps,'el ejemplo tumba de un golpe');
 assert.equal(cae(b(),frágil(''),'suckerpunch').seguro,1);
 const s=cae(b(),frágil('focussash'),'suckerpunch');assert.deepEqual([s.iz,s.de,s.prob,s.seguro],[1,1,0,2]);
 assert.equal(cae(b(),frágil('focussash'),'suckerpunch',{mr:1}).seguro,1);assert.equal(cae(b(),frágil('focussash'),'suckerpunch',{B:{hp:99,mg:0}}).seguro,1)
});
test('la Baya Zidra cura un cuarto, y con Nerviosismo enfrente no',()=>{
 const d=i=>set('Garchomp',i,'','protect'),max=stat(P.Garchomp,d(''),0);
 for(const [h,cura] of [['pressure',Math.floor(max/4)],['unnerve',0]]){
  const a=set('Aerodactyl','',h,'icefang'),sin=cae(a,d(''),'icefang'),con=cae(a,d('sitrusberry'),'icefang');
  assert(sin.de*2<=max&&sin.iz>0,'el ejemplo lo deja por debajo de la mitad');assert.equal(con.iz,sin.iz+cura);assert.equal(con.de,sin.de+cura)
 }
});
test('la Baya que frena el daño solo sirve una vez y Desarme no quita la megapiedra',()=>{
 const a=set('Garchomp','','','dragonclaw'),at=ataqueDuelo(ladoDuelo(a,F().A),ladoDuelo(set('Garchomp','habanberry','','protect'),F().B),'dragonclaw',F());
 assert(at.gasta);assert(Math.min(...at.recalcula(999,999,false,true)[0])>Math.min(...at.grupos[0])*1.8);
 const q=(s,i,k)=>ataqueDuelo(ladoDuelo(set('Incineroar','','','knockoff'),F().A),ladoDuelo(set(s,i,'','protect'),F().B),k,F()).quita;
 assert.equal(q('Charizard','charizarditey','knockoff'),false);assert.equal(q('Garchomp','lifeorb','knockoff'),true)
});
test('Poltergeist y Desarme no gastan una Baya de otro tipo',()=>{
 const at=(s,k,i,mio='')=>ataqueDuelo(ladoDuelo(set(s,mio,'',k),F().A),ladoDuelo(set('Garchomp',i,'','protect'),F().B),k,F());
 assert.equal(at('Ceruledge','poltergeist','habanberry').gasta,false);assert.equal(at('Incineroar','knockoff','habanberry').gasta,false);
 const n=i=>cae(set('Ceruledge','','','poltergeist'),set('Garchomp',i,'','protect'),'poltergeist');assert.equal(n('habanberry').seguro,n('leftovers').seguro);
 assert.equal(at('Incineroar','thief','sitrusberry').quita,true);assert.equal(at('Incineroar','thief','sitrusberry','lifeorb').quita,false)
});
test('si Robustez y una Baya coinciden, quien salva es Robustez',()=>{
 const a=set('Lucario','choiceband','','closecombat','Adamant',[0,32,0,0,0,0]),c=i=>cae(a,set('Aggron',i,'sturdy','protect'),'closecombat');
 for(const i of ['','chopleberry']){const g=c(i);assert.deepEqual([g.iz,g.de,g.por],[1,1,'Robustez'],i)}
});
test('Desarme pega menos cuando ya ha quitado el objeto, y las tablas lo saben',()=>{
 const a=set('Incineroar','','','knockoff'),c=i=>cae(a,set('Garchomp',i,'','protect'),'knockoff'),con=c('lifeorb'),r=golpe(a,set('Garchomp','lifeorb','','protect'),'knockoff',F());
 assert.equal(con.ayuda,true);assert(con.seguro>Math.ceil(r.ps/r.l),'el segundo golpe ya no lleva la potencia extra');assert.equal(c('').ayuda,false)
});
test('los Restos y el veneno cuentan al final del turno, sin cambiar cómo queda justo tras el golpe',()=>{
 const a=set('Garchomp','','','dragonclaw'),d=i=>set('Dondozo',i,'','protect'),max=stat(P.Dondozo,d(''),0),c=(i,B={})=>cae(a,d(i),'dragonclaw',{B:{hp:100,mg:0,...B}});
 const nada=c(''),restos=c('leftovers'),veneno=c('',{st:'psn'}),grave=c('',{st:'tox'});
 for(const x of [restos,veneno,grave])assert.deepEqual([x.iz,x.de,x.prob],[nada.iz,nada.de,nada.prob]);
 assert.equal(restos.fin.iz,Math.min(max,nada.iz+Math.floor(max/16)));assert.equal(veneno.fin.iz,nada.iz-Math.floor(max/8));assert.equal(grave.fin.iz,nada.iz-Math.floor(max/16));
 assert(restos.seguro>=nada.seguro&&veneno.seguro<nada.seguro)
});
test('un golpe que lo deja casi sin vida y el veneno: cae al final del turno, no de un golpe',()=>{
 const a=set('Garchomp','','','dragonclaw'),d=set('Dondozo','','','protect'),r=golpe(a,d,'dragonclaw',F()),max=r.ps,hp=Math.ceil(100*(r.h+2)/max),x=cae(a,d,'dragonclaw',{B:{hp,mg:0,st:'psn'}});
 assert.equal(x.prob,0);assert.equal(x.seguro,1);assert.equal(x.fin.prob,100)
});
test('la Cinta Aguante salva 1 de cada 10 veces, con cualquier vida, y no con Desarme ya usado ni en Zona Mágica',()=>{
 const b=set('Kingambit','','','suckerpunch'),g=set('Gengar','focusband','cursedbody','protect');
 for(const hp of [100,40]){const x=cae(b,g,'suckerpunch',{B:{hp,mg:0}});assert(Math.abs(x.prob-90)<1e-6,x.prob);assert.deepEqual([x.iz,x.de],[0,1])}
 assert.equal(cae(b,g,'suckerpunch',{mr:1}).prob,100)
});
