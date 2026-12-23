// Lo que guarda Mi caja (caja.js): el paso de las claves antiguas, el cambio de regulación y que nada se pierda.
// node --test scripts/caja.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const codigo=fs.readFileSync(new URL('../caja.js',import.meta.url),'utf8')+';globalThis.C=Caja';
const set=(s,i='',x={})=>({s,i,a:'a',n:'Jolly',m:['x','y','',''],p:[1,2,3,4,5,6],...x});
function abre(guardado={},{reg='M-D',hay=['A','B','C'],lleno=false}={}){
 const T=new Map(Object.entries(guardado).map(([k,v])=>['ec-'+k,typeof v==='string'&&k==='miCaja'?v:JSON.stringify(v)])),st={lleno};
 const localStorage={get length(){return T.size},key:i=>[...T.keys()][i]};
 const ctx=vm.createContext({localStorage,addEventListener(){},JSON,Date});vm.runInContext(codigo,ctx);
 const ls={crudo:k=>T.get('ec-'+k)??null,pon:(k,v)=>{if(st.lleno)throw new Error('lleno');T.set('ec-'+k,v)},g:(k,d)=>{try{return JSON.parse(T.get('ec-'+k))??d}catch{return d}}};
 ctx.C.inicia({ls,P:Object.fromEntries(hay.map(s=>[s,{n:s}])),limpio:x=>({...x}),prohibido:()=>false,reg:()=>reg});
 return {C:ctx.C,T,st,datos:()=>JSON.parse(T.get('ec-miCaja')),especies:()=>JSON.parse(T.get('ec-miCaja')).h.map(h=>h&&h.x.s),plano:()=>Object.fromEntries([...T].map(([k,v])=>[k.slice(3),k==='ec-miCaja'?v:JSON.parse(v)]))}
}
const V=(reg='M-D')=>({['creador-'+reg+'-caja']:['A','B'],['creador-'+reg+'-setsCaja']:[set('C'),set('A','o'),set('ZZ')],['creador-'+reg+'-ordenCaja']:[null,'B',JSON.stringify(set('A','o'))]});
test('las claves antiguas pasan con su sitio, los sets sueltos y lo no disponible, y no se tocan',()=>{
 const a=abre(V()),antes=[...a.T];a.C.datos();
 assert.deepEqual(a.especies(),['C','B','A','ZZ']);for(const [k,v] of antes)assert.equal(a.T.get(k),v);
 assert.deepEqual([...a.C.sets()].map(x=>x.s),['C','A']);assert.deepEqual([...a.C.especies()],['C','B','A']);
});
test('en otra regulación sigue la misma caja y queda copia de la anterior',()=>{
 const a=abre(V());a.C.datos();const b=abre(a.plano(),{reg:'M-E',hay:['A','ZZ']});
 b.C.datos();assert.deepEqual([...b.C.especies()],['A','ZZ']);b.C.mete(set('A','q'));
 assert.deepEqual(b.especies(),['C','B','A','ZZ','A']);assert.equal(JSON.parse(b.T.get('ec-miCaja-M-D')).h.length,4);
 const c=abre(V('M-C'),{reg:'M-E'});c.C.datos();assert.equal(c.especies().length,4,'también desde las claves antiguas')
});
test('guardar rellena la especie sin set en su hueco, no repite el mismo set y sí admite otro',()=>{
 const a=abre(V());a.C.datos();assert.equal(a.C.mete(set('B','z')),1);assert.equal(a.C.mete(set('B','z')),1);assert.equal(a.C.mete(set('B','w')),4);a.C.meteEspecie('B');assert.deepEqual(a.especies(),['C','B','A','ZZ','B','B'])
});
test('si no se puede guardar lo dice, y al reintentar se guarda',()=>{const a=abre(V());a.C.datos();a.st.lleno=true;a.C.mete(set('B','k'));assert.equal(a.C.falla(),true);a.st.lleno=false;assert.equal(a.C.guarda(),true);assert.equal(a.datos().h[1].x.i,'k')});
test('unos datos ilegibles se apartan sin perderlos',()=>{const a=abre({...V(),miCaja:'{roto'});a.C.datos();assert.equal(a.T.get('ec-miCaja-rota'),'{roto');assert.equal(a.especies().length,4)});
test('nombre y fondo por caja, y deshacer',()=>{const a=abre(V());a.C.datos();const f=a.C.foto();a.C.ponCaja(1,{n:'Sol'});a.C.ponCaja(1,{f:{c:'rojo'}});a.C.guarda();assert.deepEqual(a.datos().c,{1:{n:'Sol',f:{c:'rojo'}}});a.C.ponCaja(1,{n:'',f:null});assert.deepEqual(JSON.stringify(a.C.datos().c),'{}');a.C.sacaEspecie('A');a.C.vuelve(f);assert.deepEqual(a.especies(),['C','B','A','ZZ'])});
test('devolver una especie quitada no toca lo que se ha hecho después',()=>{const a=abre(V());a.C.datos();const q=a.C.sacaEspecie('A');a.C.ponCaja(0,{n:'Sol'});a.C.meteEspecie('B',2);a.C.devuelve(q);assert.deepEqual(a.especies(),['C','B','B','ZZ','A']);assert.equal(a.datos().c[0].n,'Sol')});
