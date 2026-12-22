// Cruces, etiquetas de búsqueda y cálculo del día con los datos de verdad. node --test scripts/cruces.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ctx,set} from './combate.mjs';
import '../cruces.js';
ctx.corre('Object.assign(globalThis,{K:{D,POT,INM,ha,forma,eff},lleva,etiquetas})');
const {K}=ctx,por=(a,d,k)=>globalThis.Cruces.multiplica(a,{t:K.forma(d).t,h:K.ha(d),i:d.i},k,K);

test('eficacia de tipos, dobles tipos e inmunidades por habilidad',()=>{
 const g=set('Garchomp','','roughskin','earthquake-protect');
 assert.equal(por(g,set('Heatran'),'earthquake'),4);assert.equal(por(g,set('Salamence'),'earthquake'),0);assert.equal(por(g,set('Heatran'),'protect'),null);
 assert.equal(por(set('Torkoal'),set('Heatran','','flashfire'),'eruption'),0);assert.equal(por(g,set('Heatran','airballoon'),'earthquake'),0)
});
test('la habilidad del que ataca cambia el tipo o se salta la inmunidad',()=>{
 assert.equal(por(set('Salamence','salamencite'),set('Sneasler'),'hypervoice'),2);   // Piel Celeste
 assert.equal(por(set('Torkoal','','drought'),set('Rillaboom'),'weatherball'),2);     // Meteorobola con Sequía
 assert.equal(por(set('Kangaskhan','','scrappy'),set('Gengar'),'fakeout'),1);
 assert.equal(por(set('Excadrill','','moldbreaker'),set('Rotom-Wash','','levitate'),'earthquake'),2)
});
test('buscar por movimiento, habilidad y tipo',()=>{
 const e=n=>ctx.etiquetas(n)[0];
 assert.deepEqual([e('sorpresa').v,e('intimidate').v,e('fuego').v],['fakeout','intimidate','Fire']);assert.equal(ctx.etiquetas('a').length,0);
 assert(['sorpresa','intimidate','fuego'].every(n=>ctx.lleva('Incineroar',e(n))));assert(!ctx.lleva('Rillaboom',e('fuego')));
 assert(ctx.lleva('Charizard',{c:'a',v:'drought'}),'cuenta la habilidad de su mega')
});
