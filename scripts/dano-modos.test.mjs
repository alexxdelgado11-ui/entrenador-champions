// Las formas de calcular el daño: PS exactos por porcentaje y dos golpes seguidos. node --test scripts/dano-modos.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ctx,set} from './combate.mjs';
const {golpe,Duelo:_}=ctx,Duelo=ctx.corre?.('Duelo')??_,f=(B={})=>({A:{hp:100,mg:0},B:{hp:100,mg:0,...B}});
test('54 % de 198 PS son 107 o 108, y siempre hay alguno posible',()=>{
 assert.deepEqual([...Duelo.posibles(198,54)],[107,108]);assert.equal(Duelo.exactos(198,54),108);assert.equal(Duelo.exactos(198,54,107),107);assert.equal(Duelo.exactos(198,54,90),108);assert.equal(Duelo.exactos(198,100,90),198);
 for(let max=60;max<320;max+=13)for(let p=1;p<=100;p++)for(const n of Duelo.posibles(max,p))assert(n>=1&&n<=max)
});
test('dos golpes: la probabilidad es la de sumar todas las tiradas',()=>{
 const u={l:10,h:25,danio:Array.from({length:16},(_,i)=>10+i)},ko=t=>{let n=0;for(let a=10;a<26;a++)for(let b=10;b<26;b++)n+=a+b>=t;return n/256*100};
 for(const t of [21,30,35,44,50]){const r=Duelo.dos(u,()=>u,t);assert(Math.abs(r.prob-ko(t))<1e-9,t);assert.deepEqual([r.l,r.h],[20,50])}
 assert.equal(Duelo.dos(u,()=>u,20).prob,100);assert.equal(Duelo.dos(u,()=>u,51).prob,0)
});
test('Multiescamas solo frena el primer golpe',()=>{
 const d=set('Dragonite','','multiscale','protect'),a=set('Garchomp','','','dragonclaw'),uno=golpe(a,d,'dragonclaw',f()),seg=p=>golpe(a,d,'dragonclaw',f({actual:p})),r=Duelo.dos(uno,seg,uno.ps);
 assert(seg(uno.ps-1).l>uno.l*1.8);assert.equal(r.l,uno.l+seg(uno.ps-1).l)
});
