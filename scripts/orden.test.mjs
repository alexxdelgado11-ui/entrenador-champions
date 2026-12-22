// Orden del equipo al arrastrar (ordenar.js): cálculo del orden nuevo. El gesto entero se prueba en scripts/orden-navegador.mjs.
// node --test scripts/orden.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const nada=()=>{},ctx=vm.createContext({matchMedia:()=>({matches:false}),addEventListener:nada,document:{addEventListener:nada}});
vm.runInContext(fs.readFileSync(new URL('../ordenar.js',import.meta.url),'utf8')+';globalThis.O=Ordenar',ctx);
const O=ctx.O,mueve=(l,de,a,libre)=>[...O.aplicar(l,O.orden(l.length,de,a,libre))];
test('del primero al último y del último al primero',()=>{
 assert.deepEqual(mueve([..."ABCDEF"],0,5),[..."BCDEFA"]);assert.deepEqual(mueve([..."ABCDEF"],5,0),[..."FABCDE"]);assert.deepEqual(mueve([..."ABCDEF"],1,3),[..."ACDBEF"]);
});
test('a un hueco libre se cambian el sitio y nadie más se mueve',()=>assert.deepEqual(mueve(['A','B',null,null,null,null],0,4,true),[null,'B',null,null,'A',null]));
test('no se pierde ni se repite ninguno en ningún movimiento',()=>{for(let n=2;n<=6;n++)for(let d=0;d<n;d++)for(let a=0;a<n;a++)for(const libre of [false,true]){const l=Array.from({length:n},(_,i)=>({i})),r=mueve(l,d,a,libre);assert.equal(new Set(r).size,n);assert.equal(r[a],l[d])}});
test('se mueve el Pokémon entero, con sus datos',()=>{const x={s:'Garchomp',m:['earthquake'],i:'choicescarf',p:[2,32,0,0,0,32],n:'Jolly'};assert.equal(mueve([x,{s:'B'},{s:'C'}],0,2)[2],x)});
