// Estilos de ataque del 3D: todo movimiento del juego tiene uno, con sus dos gestos, y la lista no guarda nombres que no existen.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {APOYO,CONTACTO,GESTOS,POSES,conocidos,estilo} from '../combate3d/ataques.js';
const M=Object.values(JSON.parse(readFileSync(new URL('../combates/juego.json',import.meta.url))).movimientos),modelos=JSON.parse(readFileSync(new URL('../combate3d/modelos/modelos.json',import.meta.url)));
test('cada movimiento tiene estilo y gestos',()=>{for(const m of M){const e=estilo(m.id,m.tipo,m.clase),p=POSES[e];assert(p?.every(g=>GESTOS[g]),m.id+' → '+e);assert.equal(APOYO.has(e),m.clase==='estado',m.id);if(m.clase==='especial')assert(!CONTACTO.has(e),m.id)}});
test('la lista solo tiene movimientos del juego',()=>{const ids=new Set(M.map(m=>m.id));assert.deepEqual(conocidos().filter(x=>!ids.has(x)),[])});
test('ningún modelo se queda sin huesos',()=>{for(const [n,x] of Object.entries(modelos)){const b=readFileSync(new URL('../combate3d/modelos/'+x.archivo,import.meta.url));assert.equal(b.length,x.peso,n);const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));assert(j.nodes.filter(o=>o.name?.startsWith('ec_')).length>1,n)}});
