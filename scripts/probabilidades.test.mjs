// Las cuentas de Tablas · Probabilidades y los puntos para ir antes. node --test scripts/probabilidades.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../probabilidades.js';
const D=JSON.parse(fs.readFileSync(new URL('../juego/datos.json',import.meta.url),'utf8')),{precision,todas,alguna,pct,puntosPara}=Azar,q=(k,o)=>precision(k,D.moves[k],o),cerca=(a,b)=>assert(Math.abs(a-b)<1e-9,a+' ≠ '+b);
test('precisión con clima, habilidad y objeto',()=>{
 cerca(q('hurricane'),.7);assert.equal(q('hurricane',{clima:'lluvia'}),null);cerca(q('hurricane',{clima:'sol'}),.5);assert.equal(q('blizzard',{clima:'nieve'}),null);
 cerca(q('rockslide',{objeto:'widelens'}),1);cerca(q('stoneedge',{objeto:'widelens'}),.88);cerca(q('sleeppowder',{habilidad:'compoundeyes'}),.98);cerca(q('sing',{habilidad:'compoundeyes'}),.72);assert.equal(q('toxic',{tipos:['Poison','Water']}),null);cerca(q('toxic',{tipos:['Water']}),.9);cerca(q('stoneedge',{habilidad:'hustle'}),.64);cerca(q('hydropump',{habilidad:'hustle'}),.8);
 assert.equal(q('dynamicpunch',{habilidad:'noguard'}),null);assert.equal(q('protect'),null);cerca(q('sheercold',{objeto:'widelens'}),.3)});
test('juntar probabilidades',()=>{cerca(todas([.9,.85]),.765);cerca(alguna([.3,.25]),.475);assert.equal(pct(.475),'47,5\u00a0%');assert.equal(pct(0),'0\u00a0%');assert.equal(pct(.0001),'<0,1\u00a0%')});
test('puntos para ir antes, y al revés en Espacio Raro',()=>{const v=p=>120+p;assert.equal(puntosPara(v,130),11);assert.equal(puntosPara(v,100),0);assert.equal(puntosPara(v,152),null);assert.equal(puntosPara(v,130,true),9);assert.equal(puntosPara(v,120,true),null)});
