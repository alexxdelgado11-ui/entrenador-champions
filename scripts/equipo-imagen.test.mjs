// Importar un equipo desde una imagen: lo que se decide con los textos ya leídos. node --test scripts/equipo-imagen.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../equipo-imagen-datos.js';
const lee=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),D=JSON.parse(lee('juego/datos.json')),L=['en','ja','ko','zh-TW','de','fr','it','pt-BR'];
const T=Object.fromEntries(L.map(l=>[l,JSON.parse(lee('juego/nombres-'+l+'.json'))])),NT=Function(lee('app.js').match(/^const NT=.*$/m)[0]+'return NT')();
const I=ImagenDatos.crea({D,T,NT}),P=Object.fromEntries(D.mons.map(m=>[m.n,m]));
const nom=(l,z,k)=>{if(l==='es')return (z==='P'?P[k]:z==='I'?D.items[k]:z==='M'?D.moves[k]:D.abil[k]).e;const x=T[l][z][k];return Array.isArray(x)?x[0]:x};
// El equipo que se ve en el vídeo de muestra
const EQ=[['Froslass','cursedbody','froslassite',['blizzard','shadowball','auroraveil','protect']],['Dragapult','clearbody','choicespecs',['dracometeor','shadowball','hydropump','fireblast']],
 ['Sneasler','unburden','whiteherb',['closecombat','gunkshot','fakeout','protect']],['Kingambit','defiant','lifeorb',['kowtowcleave','suckerpunch','swordsdance','protect']]];
const textos=(l,[s,a,i,m])=>({nombre:nom(l,'P',s),habilidad:nom(l,'A',a),objeto:nom(l,'I',i),movs:m.map(k=>nom(l,'M',k))});

for(const l of ['es',...L])test('lee fichas exactas en '+l+' sin dudas',()=>{for(const e of EQ){const r=I.ficha(textos(l,e),l);assert.deepEqual([r.s,r.a,r.i,r.m],e);assert.deepEqual([r.dudas,r.faltan],[[],[]])}});
test('reconoce el idioma',()=>{for(const l of ['es',...L].filter(l=>l!=='pt-BR')){const t=EQ.flatMap(e=>{const x=textos(l,e);return [x.habilidad,x.objeto,...x.movs]}),r=I.idioma(t);assert.equal(r.l,l);assert.equal(r.duda,false,l)}assert.equal(I.idioma([]).l,null)});
test('todos los Pokémon salen con su nombre exacto, o dudan si comparten nombre',()=>{for(const l of ['es',...L])for(const m of D.mons.filter(m=>!m.of&&!m.bo)){
 const r=I.ficha({nombre:nom(l,'P',m.n),habilidad:nom(l,'A',m.a[0]),movs:m.m.slice(0,4).map(i=>nom(l,'M',D.mk[i]))},l);assert(r.s===m.n||r.otros.s?.includes(m.n),l+' '+m.n+' → '+r.s)}});
test('una letra mal en cada campo no cambia nada',()=>{const mal=t=>{const i=Math.floor(t.length/2);return t.slice(0,i)+'x'+t.slice(i+1)};
 for(const l of ['es','en','fr','de','it'])for(const e of EQ){const x=textos(l,e),r=I.ficha({nombre:mal(x.nombre),habilidad:mal(x.habilidad),objeto:mal(x.objeto),movs:x.movs.map(mal)},l);assert.deepEqual([r.s,r.a,r.i,r.m],e,l)}});
test('lo ilegible queda pendiente y nunca se rellena',()=>{
 const r=I.ficha({nombre:'Dragapult',habilidad:'',objeto:'###',movs:['Cometa Draco','qqqqqqqqqq']},'es');assert.equal(r.s,'Dragapult');assert.equal(r.a,'');assert.equal(r.i,'');assert.deepEqual(r.m,['dracometeor','','','']);assert.deepEqual(r.faltan,['a','i','m1','m2','m3']);
 assert.equal(I.ficha({nombre:'zzzzzzzzzzzz'},'es').s,null)});
test('las formas con el mismo nombre se deciden por lo que aprenden',()=>{
 const f=(s,movs)=>I.ficha({nombre:'Rotom',habilidad:nom('es','A','levitate'),movs:movs.map(k=>nom('es','M',k))},'es');
 assert.equal(f('w',['hydropump','thunderbolt']).s,'Rotom-Wash');assert.equal(f('h',['overheat','thunderbolt']).s,'Rotom-Heat');
 const d=f('?',['thunderbolt','protect']);assert(d.dudas.includes('s')&&d.otros.s.length>=4)});
test('Latias y Latios no se confunden en silencio',()=>{const r=I.ficha({nombre:'Latixs',movs:[]},'es');assert(r.dudas.includes('s'))});
test('no se da por buena la piedra de otro Pokémon',()=>{const r=I.ficha({nombre:'Dragapult',objeto:'Froslassite'},'es');assert.notEqual(r.i,'froslassite')});
test('objetos y Pokémon repetidos salen marcados',()=>{const a=I.ficha(textos('es',EQ[1]),'es'),b=I.ficha(textos('es',EQ[1]),'es');I.repasa([a,b]);assert(a.dudas.includes('s')&&b.dudas.includes('i'))});

const finales=(s,n,p)=>p.map((v,k)=>I.valor(s,n,k,v));
test('puntos: cuadra lo que se ve en el juego',()=>{
 assert.deepEqual(finales('Froslass','Modest',[32,0,0,2,9,23]).slice(3,4),[112]);
 for(const [s,n,p] of [['Froslass','Modest',[32,0,0,2,9,23]],['Dragapult','Modest',[2,0,5,31,0,28]],['Sneasler','Adamant',[28,10,0,0,4,24]],['Kingambit','Adamant',[32,32,0,0,2,0]]]){
  const F=finales(s,n,p),a=I.puntos(s,{final:F,puntos:p});assert.deepEqual([a.p,a.n,a.cuadra],[p,n,true],s);
  const b=I.puntos(s,{final:F,sube:NT[n][1],baja:NT[n][2]});assert.deepEqual([b.p,b.n],[p,n],s+' solo con los valores finales')}});
test('puntos: una cifra mal leída sale marcada',()=>{const F=finales('Kingambit','Adamant',[32,32,0,0,2,0]),r=I.puntos('Kingambit',{final:F,puntos:[32,32,8,0,2,0]});assert(r.dudas.includes('p2'));assert.equal(r.cuadra,false)});
test('puntos: respeta 32 y 66, y sin datos no inventa',()=>{
 assert.equal(I.puntos('Kingambit',{}).p,null);const r=I.puntos('Kingambit',{puntos:[32,32,32,0,0,0]});assert(r.dudas.length>=6);assert.equal(r.cuadra,false);
 assert.equal(I.puntos('Kingambit',{puntos:[32,32,2,0,0,0]}).n,null,'sin marca ni valores finales no hay naturaleza')});
test('puntos: mil casos al azar con los dos números y con uno',()=>{let x=7;const az=n=>(x=x*48271%2147483647)%n,B=D.mons.filter(m=>!m.of&&!m.bo),N=Object.keys(NT).filter(n=>NT[n][1]);let mal=0;
 for(let i=0;i<1000;i++){const s=B[az(B.length)].n,n=N[az(N.length)],p=[0,0,0,0,0,0];for(let q=66;q;){const k=az(6);if(p[k]<32){p[k]++;q--}}
  const F=finales(s,n,p),r=I.puntos(s,{final:F,puntos:p});assert.deepEqual([r.p,r.n,r.cuadra],[p,n,true]);
  const u=I.puntos(s,{final:F});if((u.n!==n||u.p.join()!==p.join())&&u.cuadra)mal++}
 assert.equal(mal,0,'ninguno se da por seguro si no lo es')});

test('las dos pestañas se unen por el nombre aunque cambie el orden',()=>{const A=EQ.map(e=>I.ficha(textos('ja',e),'ja')),B=[3,0,2,1].map(i=>({nombre:nom('ja','P',EQ[i][0]),de:EQ[i][0]})),r=I.une(A,B,'ja');assert.deepEqual(r.fichas.map(f=>f.stats.de),EQ.map(e=>e[0]));assert.deepEqual(r.sobran,[])});
test('un nombre ilegible se une por su sitio, con duda; uno de otro equipo, no',()=>{const A=EQ.map(e=>I.ficha(textos('es',e),'es')),B=EQ.map(e=>({nombre:P[e[0]].e}));B[1]={nombre:'##'};B[2]={nombre:'Garchomp'};const r=I.une(A,B,'es');assert(r.fichas[1].stats&&r.fichas[1].dudas.includes('stats'));assert.equal(r.fichas[2].stats,null);assert.deepEqual(r.sobran,[2])});
test('enlaces de X: solo el número del post',()=>{const v=ImagenDatos.enlaceX,n='2134676077519773955';
 for(const t of ['https://x.com/Huyubare_Poke/status/'+n,'twitter.com/a/status/'+n+'?s=20','https://mobile.twitter.com/a/status/'+n+'/photo/1',' https://x.com/i/web/status/'+n+' '])assert.equal(v(t),n,t);
 for(const t of ['','https://x.com/a','https://evil.com/x.com/a/status/'+n,'https://x.com.evil.com/a/status/'+n,'https://x.com/a/status/12a45','https://x.com@evil.com/a/status/'+n,'javascript:x.com/a/status/'+n,'https://x.com/a/status/'+n+'\nhttp://b.es'])assert.equal(v(t),null,t)});
test('ID del equipo',()=>{assert.equal(ImagenDatos.idEquipo('スロット10 チームID J51ELM3RRK'),'J51ELM3RRK');assert.equal(ImagenDatos.idEquipo('Replicate This Battle Team'),null);assert.equal(ImagenDatos.idEquipo('ABCDEFGHIJK1'),null)});
test('dos lecturas del mismo dato: cuenta la que encaja',()=>{const r=I.ficha({nombre:'###\nDragapult',habilidad:'zz\nCuerpo Puro',movs:['Cometa Drxxx\nCometa Draco']},'es');assert.equal(r.s,'Dragapult');assert.equal(r.a,'clearbody');assert.deepEqual(r.dudas,[])});
test('con el nombre ilegible se deduce por lo demás, siempre con duda',()=>{const t=textos('es',EQ[3]),r=I.ficha({...t,nombre:'@@'},'es');assert.equal(r.s,'Kingambit');assert(r.dudas.includes('s'));assert.equal(I.ficha({nombre:'@@',habilidad:t.habilidad,movs:['Protección']},'es').s,null)});
test('al elegir otro Pokémon se interpreta lo leído para él',()=>{const r=I.ficha({nombre:'Rotom',habilidad:'Levitación',movs:['Hidrobomba','Protección']},'es','Rotom-Heat');assert.equal(r.s,'Rotom-Heat');assert.equal(r.m[0],'');assert.equal(r.m[1],'protect')});
test('chino simplificado con nuestros nombres en tradicional',()=>{const r=I.ficha({nombre:'喷火龙',movs:['热风','气象球']},'zh-TW');assert.equal(r.s,'Charizard');assert.equal(r.m[0],'heatwave')});
test('puntos: la barra naranja descubre un 11 leído como 1, y sin flecha mandan los números',()=>{
 const p=[13,11,11,10,10,11],F=finales('Garchomp','Lax',p),r=I.puntos('Garchomp',{final:F,puntos:[13,1,11,10,10,11],barra:p,sube:0,baja:0});assert.deepEqual([r.p,r.n],[p,'Lax']);
 const s=I.puntos('Garchomp',{final:F,puntos:p,sube:0,baja:0});assert.equal(s.n,'Lax')});
test('Ditto solo tiene un movimiento: los huecos no son datos sin leer',()=>{const r=I.ficha({nombre:'メタモン',habilidad:'かわりもの',objeto:'レッドカード',movs:['へんしん','','','']},'ja');assert.deepEqual([r.s,r.m[0],r.faltan],['Ditto','transform',[]]);assert(I.ficha({nombre:'Garchomp',movs:['Terremoto']},'es').faltan.includes('m3'))});
test('puntos de una captura real en japonés: 64 de 66 y naturaleza por las flechas',()=>{const r=I.puntos('Ditto',{final:[155,68,68,68,110,61],puntos:[32,0,0,0,32,0],sube:4,baja:5,barra:[32,0,0,0,32,0]});assert.deepEqual([r.p,r.n,r.cuadra],[[32,0,0,0,32,0],'Sassy',true])});
