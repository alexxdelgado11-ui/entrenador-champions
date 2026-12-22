// Sesiones, balance y partidas destacadas de la portada de Partidas. node --test scripts/tablero.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(new URL('../tablero.js',import.meta.url),'utf8')+';globalThis.T=Tablero',ctx);const T=ctx.T,H=36e5,igual=(a,b)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),b);
const mon=(n,c)=>Array.from({length:n},(_,i)=>({s:'m'+i,...(i<c?{c:1}:{})}));
const r=(o={})=>({id:'a',ts:0,dur:600,res:'G',modo:'D',turnos:true,cal:90,tur:5,mx:0,mn:0,ret:0,riv:[],sr:[],sy:[],m:mon(6,2),r:mon(6,4),...o});
test('sesiones: se cortan con 3 horas de descanso, contando lo que duró la partida, y van de nueva a vieja',()=>{
 const s=T.sesiones([r({ts:10*H,res:'P'}),r({ts:0}),r({ts:H,res:'E'}),r({ts:3.5*H,res:''})]);
 igual(s.map(x=>[x.ini/H,x.l.length,x.g,x.p,x.e]),[[10,1,0,1,0],[0,3,1,0,1]]);assert.equal(s[0].fin,10*H+6e5);
 assert.equal(T.sesiones([r({dur:1800}),r({ts:3.4*H})]).length,1);assert.equal(T.sesiones([r(),r({ts:3.4*H})]).length,2);assert.equal(T.sesiones([]).length,0)
});
test('balance: ganar suma, perder resta, empatar no mueve y sin resultado no cuenta',()=>igual(T.balance([r({ts:4,res:'P'}),r({ts:1}),r({ts:2,res:'E'}),r({ts:3,res:''}),r({ts:5,res:'P'})]).map(p=>p.v),[1,1,0,-1]));
test('destacadas: sin turnos, sin resultado o mal leída no llevan estrellas',()=>{for(const o of [{turnos:false},{res:''},{res:'E'},{cal:40}])assert.equal(T.interes(r(o)),null)});
test('destacadas: una victoria normal no lo es; remontar, acabar con uno o escaparse sí',()=>{
 igual(T.interes(r()),{n:2,por:[]});assert(!T.destacada(r()));
 igual(T.interes(r({mn:-2,m:mon(6,3)})),{n:5,por:['Gran remontada','Ganas con uno en pie']});
 igual(T.interes(r({m:mon(6,0)})),{n:3,por:['Sin perder a ninguno']});
 igual(T.interes(r({res:'P',mx:2,m:mon(6,4),r:mon(6,3)})),{n:3,por:['Perdida yendo por delante','Se escapa por uno']});
 igual(T.interes(r({ret:1,m:mon(6,3)})),{n:2,por:[]});igual(T.interes(r({modo:'I',m:mon(6,2),r:mon(6,3)})),{n:4,por:['Ganas con uno en pie']})
});
test('la fila escapa lo que viene de fuera y marca caídos y rivales que no salieron',()=>{
 const h=T.fila(r({id:'x"><b>',sy:['m0','m5'],sr:['m1'],riv:['m1','m9']}),{ic:(s,c)=>`[${s}:${c}]`,esc:s=>String(s).replace(/[<>"]/g,'_'),cuando:'20:00',num:3});
 assert(h.includes('data-p="x____'.slice(0,12)));assert(!h.includes('<b>"'));assert(h.includes('[m0:ko][m5:]')&&h.includes('[m1:ko][m9:no]')&&h.includes('Partida 3')&&h.includes('4 – 2'))
});
