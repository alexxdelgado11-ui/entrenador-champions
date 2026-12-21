// Pruebas del panel sin navegador ni juego: un combate simulado, foto a foto, con los textos que escribe el juego.
// node --test scripts/panel.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const W=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),lee=f=>fs.readFileSync(path.join(W,f),'utf8');
const L=lee('app.js').split(/\r?\n/),linea=re=>{const l=L.find(l=>re.test(l));if(!l)throw new Error('falta '+re);return l},g=L.findIndex(l=>/^const golpe=/.test(l));
export const ctx={console,Response,Blob,CompressionStream,DecompressionStream,TextDecoder,Uint8Array,btoa,atob,BigInt,URLSearchParams,TextEncoder,setTimeout,clearTimeout,performance,window:{},location:{hash:'#panel',hostname:'127.0.0.1'},navigator:{userAgent:'prueba'},Image:class{decode(){return Promise.reject(new Error('sin red'))}},OffscreenCanvas:class{getContext(){return {clearRect(){},drawImage(){},getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})}}}};
ctx.globalThis=ctx;vm.createContext(ctx);
ctx.datos=JSON.parse(lee('juego/datos.json'));for(const f of ['juego/calc.js','datos/sets.js'])vm.runInContext(lee(f),ctx);
vm.runInContext(`var D=datos,P={};D.mons.forEach(m=>P[m.n]=m);var S=window.SETS,M={equipos:[],reg:'M-D'},IMG={p:{},o:{}};const apodoSeguro=x=>x;const uT=1;`+['K=\\[\'hp\'','TY=','NT=','frecuentes4=','mega=','forma=','nat=','stat=','nom=','G=','ha=','habUsada=','limpio=','completaSet=','sinDato=','tipico=','supuesto=','deMon=','mejores=','ob=','MULTI=','spk=','sid=','intim=','aSet=','elegido4=','VEL=','velo='].map(x=>linea(new RegExp('^const '+x))).join('\n')+'\n'+L.slice(g,g+7).join('\n')+'\n'+lee('panel.js')+'\n'+lee('partidas.js')+'\n'+lee('analisis.js')+`
 const esc=s=>String(s),descodifica=h=>{const [n,...L]=h.slice(2).split('_');return {name:decodeURIComponent(n),mons:L.map(z=>{const [s,i,a,na,m,p]=z.split('~');return limpio({s:decodeURIComponent(s),i,a,n:na,m:m.split('-'),p:p?p.split('-').map(Number):null})})}};
 globalThis.hazPanel=(partida)=>panelAuto({V_:x=>x,root:{},D,P,S,IMG,M,esc,nom,nomx,mov,golpe,elegido4,frecuentes4,aSet,limpio,completaSet,forma,stat,velo,imT:()=>'',elige(){},opMon(){},teams:[],codifica(){},descodifica,video:{partida}});
 globalThis.analiza=R=>analizaPartida(R,{D,P,golpe,velo,stat,forma,elegido4,nom,mov,obj,tipo:s=>P[s].t.map(t=>TY[t][0])});Object.assign(globalThis,{descodifica,golpe,elegido4,aSet,limpio,tonoGolpe,Partidas});Partidas.inicia({D,P,limpio,ls:{g:(k,d)=>d,s(){}}})`,ctx);

const EQ='e=Equipo%201_Farigiraf~sitrusberry~armortail~Calm~psychic-helpinghand-trickroom-protect~29-0-14-0-23-0_Camerupt~cameruptite~solidrock~Quiet~protect-ancientpower-earthpower-heatwave~30-0-11-25-0-0_Regieleki~choicespecs~transistor~Timid~electroweb-voltswitch-thunderbolt-electroball~0-12-0-32-0-22_Floette-Eternal~floettite~flowerveil~Modest~calmmind-protect-drainingkiss-dazzlinggleam~20-0-22-5-0-19_Incineroar~lifeorb~intimidate~Adamant~fakeout-flareblitz-throatchop-closecombat~32-32-2-0-0-0_Rillaboom~assaultvest~grassysurge~Adamant~fakeout-woodhammer-grassyglide-uturn~30-16-1-0-19-0';
// Un combate: yo y riv son [[nombre en la placa, % de vida, PS máximos]]. Cada mensaje es una foto; '' es una foto sin mensaje
class Combate{
 constructor(yo,riv,eq=EQ){this.yo=yo;this.riv=riv;this.partida=null;this.ms=1.8e12;this.p=ctx.hazPanel(p=>this.partida=p);this.p.equipos(eq?[ctx.descodifica(eq)]:[])}
 get E(){return this.p.estado()}
 foto(t='',{menu=false,rotulo='',cartel}={}){
  const l=[],B=[[180,576],[1224,1620]],N=[[160,556],[1205,1603]],V=[this.yo,this.riv],pon=(t,x,y,w=200,h=30)=>l.push({t,x,y,w,h});
  V.forEach((L,n)=>L.forEach((m,k)=>{if(!m)return;pon(m[0],N[n][k],n?60:942);n?pon(Math.ceil(m[1])+' %',B[1][k]+110,130,60):pon(`${Math.round(m[1]/100*m[2])}/${m[2]}`,B[0][k]+80,1013,120)}));
  if(t)pon(t,305,800,700,44);if(menu){pon('Historial',140,395);pon('Info Pokémon',1710,385)}if(rotulo)pon(rotulo,334,64);if(cartel){pon(cartel[0],cartel[2]?1600:120,400,160);pon('de '+cartel[1],cartel[2]?1600:120,445,160)}
  const g={getImageData(x,y,w,h){const d=new Uint8ClampedArray(w*h*4),pinta=(i,c)=>{d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=255};
   for(const n of [0,1])for(const k of [0,1]){const m=V[n][k];if(!m)continue;if(w===1&&h===1&&x===(n?[1400,1795]:[350,746])[k]&&y===(n?90:972))pinta(0,n?[140,10,70]:[55,45,170]);if(w===225&&x===B[n][k]&&y===[1003,121][n])for(let i=0;i<225;i++)pinta(i,i<m[1]*2.25?[120,230,30]:[60,64,72])}
   return {data:d}}};
  this.p.cuadro({},g,l,this.ms+=this.paso||1000)}
 turno(...m){for(const x of m){if(Array.isArray(x)){x[0]();this.foto(x[1]||'');this.foto()}else this.foto(x)}this.foto();this.foto();this.menu()}
 menu(o){for(let k=0;k<3;k++)this.foto('',{menu:true,...o})}
}
const nuevo=(...a)=>{const c=new Combate(...a);c.menu();return c},LAT=['Latias',100],GRI=['Grimmsnarl',100],FAR=['Farigiraf',100,224],INC=['Incineroar',100,202];
const movs=c=>c.E.reg.ev.filter(e=>e.q==='m');

test('todas las formas y megas se reconocen por su nombre en español, en inglés y sin la forma',()=>{
 for(const m of ctx.datos.mons.filter(m=>!m.of&&!m.bo)){const c=nuevo([FAR,INC],[[m.e,100],['Garchomp',100]]);assert.equal(c.E.riv[c.E.act[1][0]]?.s,m.n,m.e)}
 for(const t of ['Floette','Floette Eterna','Floette-Eternal','Mega-Floette','Mega Floette']){const c=nuevo([[t,100,169],INC],[LAT,GRI]);assert.equal(c.E.yo[c.E.act[0][0]]?.s,'Floette-Eternal',t)}
});
test('Reflejo y Pantalla de Luz se aplican las dos, cada una a su lado',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);
 c.turno('¡El Grimmsnarl rival ha usado Pantalla de Luz!','');assert.deepEqual(Object.keys(c.E.pan[1]),['l']);
 c.turno('¡El Grimmsnarl rival ha usado Reflejo!','');assert.deepEqual(Object.keys(c.E.pan[1]).sort(),['l','r']);assert.deepEqual(Object.keys(c.E.pan[0]),[])
});
test('si se escapa el mensaje de Reflejo, el rótulo del juego lo recupera con su turno y su autor',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno('¡El Grimmsnarl rival ha usado Pantalla de Luz!','');
 for(const m of ['¡Farigiraf ha usado Psíquico!','','¡El Latias rival ha usado Protección!','','¡Incineroar ha usado Golpe Mordaza!','',''])c.foto(m);
 c.menu({rotulo:'Reflejo'});assert.equal(c.E.pan[1].r.t,2);assert.equal(c.E.riv[c.E.pan[1].r.i].s,'Grimmsnarl');assert(c.E.riv.find(r=>r.s==='Grimmsnarl').vistos.includes('reflect'));
 assert(movs(c).some(e=>e.k==='reflect'&&e.t===2))
});
test('sin mensaje ni rótulo, un golpe físico que quita un tercio menos delata el Reflejo',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno('¡El Grimmsnarl rival ha usado Pantalla de Luz!','');
 c.turno('¡Farigiraf ha usado Psíquico!','','¡El Latias rival ha usado Protección!','','¡Incineroar ha usado Sorpresa!','');assert.equal(c.E.pan[1].r,undefined);
 const inc=ctx.descodifica(EQ).mons[4],lat=ctx.elegido4('Latias'),n=ctx.golpe(inc,lat,'throatchop',{B:{rf:1}});
 c.turno('¡Incineroar ha usado Golpe Mordaza!',[()=>c.riv=[['Latias',100-(n.lo+n.hi)/2],GRI]]);assert(c.E.pan[1].r)
});
test('las pantallas se quitan a los 5 turnos, con su mensaje y con Demolición',()=>{
 let c=nuevo([FAR,INC],[LAT,GRI]);c.turno('¡El Grimmsnarl rival ha usado Reflejo!','');for(let k=0;k<3;k++)c.turno('¡Farigiraf ha usado Protección!','');assert(c.E.pan[1].r);
 c.foto('¡Farigiraf ha usado Psíquico!');c.foto();c.foto('¡El Reflejo del equipo rival ha desaparecido!');assert.equal(c.E.pan[1].r,undefined);
 c=nuevo([FAR,['Incineroar',100,202]],[LAT,GRI]);c.turno('¡El Grimmsnarl rival ha usado Reflejo!','','¡El Grimmsnarl rival ha usado Pantalla de Luz!','');
 c.foto('¡Incineroar ha usado Demolición!');c.riv=[LAT,['Grimmsnarl',80]];c.foto();c.foto();assert.deepEqual(Object.keys(c.E.pan[1]),[],'cae en cuanto baja la vida, sin esperar al menú')
});
test('mi Reflejo protege a los míos, no al rival',()=>{const c=nuevo([['Grimmsnarl',100,202],INC],[LAT,['Garchomp',100]],EQ.replace('Camerupt~cameruptite~solidrock~Quiet~protect-ancientpower-earthpower-heatwave','Grimmsnarl~lightclay~prankster~Careful~reflect-lightscreen-spiritbreak-fakeout'));c.turno('¡Grimmsnarl ha usado Reflejo!','');assert(c.E.pan[0].r);assert(!c.E.pan[1].r)});
test('Farigiraf y Floette de mi equipo están confirmados aunque el juego marque otros PS',()=>{
 const c=nuevo([['Farigiraf',100,227],['Floette',100,171]],[LAT,GRI]);c.menu();c.turno('¡Farigiraf ha usado Psíquico!','');c.foto('¡Has ganado!');
 const y=c.partida.yo,f=y.find(r=>r?.s==='Farigiraf'),e=y.find(r=>r?.s==='Floette-Eternal');
 assert.equal(f.pt,1);assert.equal(f.p[0],32);assert.deepEqual([...f.dp],[227,224]);assert.equal(e.pt,1);assert.equal(e.p[0],22)
});
test('un mensaje de uso fallado, bloqueado o esquivado cuenta como usado',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);
 c.turno('¡El Latias rival ha usado Protección!','','¡Incineroar ha usado Golpe Mordaza!','¡El Latias rival se ha protegido!','','¡El Grimmsnarl rival ha usado Reflejo!','');
 c.turno('¡El Grimmsnarl rival ha usado Reflejo!','¡Pero ha fallado!','');
 const m=movs(c);assert.deepEqual([...m.find(e=>e.k==='throatchop').x[0]],[10,'p']);assert.equal(m.filter(e=>e.k==='reflect').length,2);assert.equal(m.at(-1).f,1);assert(c.E.pan[1].r,'sigue la del turno anterior')
});
test('si solo se lee «se ha protegido», la protección se apunta delante del ataque',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno('¡Incineroar ha usado Golpe Mordaza!','¡El Latias rival se ha protegido!','');
 assert.deepEqual([...movs(c).map(e=>e.w+e.k)],['10protect','3throatchop'].map(x=>x.replace(/^3/,String(c.E.yo.findIndex(r=>r.s==='Incineroar')))))
});
test('en un espejo, el artículo dice que es el rival aunque «rival» salga torcido',()=>{
 const c=nuevo([FAR,INC],[['Farigiraf',100],GRI]);c.turno('¡El Farigiraf rlual ha usado Psíquico!','');assert.equal(movs(c)[0].w,10);c.turno('¡Farigiraf ha usado Psíquico!','');assert.equal(movs(c)[1].w,c.E.yo.findIndex(r=>r.s==='Farigiraf'))
});
test('lo que sale de Copión no se apunta como movimiento suyo',()=>{const c=nuevo([FAR,INC],[['Whimsicott',100],GRI]);c.turno('¡El Whimsicott rival ha usado Copión!','','¡El Whimsicott rival ha usado Psíquico!','¡El Whimsicott rival ha usado Psíquico!','');assert.deepEqual([...c.E.riv[0].vistos],['copycat']);assert.equal(movs(c).length,2)});
test('nada de un combate pasa al siguiente',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno('¡El Grimmsnarl rival ha usado Reflejo!','','¡El Ataque de Incineroar ha disminuido!','');c.foto('¡Has ganado!');c.riv=[['Garchomp',100],['Sylveon',100]];c.menu();
 assert.deepEqual([c.E.pan,c.E.turno,c.E.riv.length,c.E.yo.some(r=>r?.bo)].map(x=>JSON.stringify(x)),['[{},{}]','1','2','false'])
});
test('el color del golpe usa la misma regla para los dos lados',()=>{
 const t=ctx.tonoGolpe;assert.equal(t({lo:100,hi:120},100),'ko');assert.equal(t({lo:90,hi:101},100),'casi');assert.equal(t({lo:60,hi:80},100),'');assert.equal(t({lo:60,hi:80},55),'ko');assert.equal(t({lo:110,hi:130},100,1),'banda');assert.equal(t({lo:110,hi:130},100,2),'casi');assert.equal(t(null,100),'cero')
});
test('pantallas en dobles: 2732/4096, sin acumularse, y los críticos las ignoran',()=>{
 const a=ctx.elegido4('Incineroar'),b=ctx.elegido4('Latias'),v=(k,f)=>{const g=ctx.golpe({...a,i:''},{...b,i:''},k,f);return g.l+g.h},r=(f,k='throatchop')=>v(k,f)/v(k,{});
 for(const f of [{B:{rf:1}},{B:{av:1}},{B:{rf:1,av:1}},{uno:1,B:{rf:1}}])assert(Math.abs(r(f)-2732/4096)<.01,JSON.stringify(f));
 assert.equal(r({B:{lz:1}}),1);assert.equal(v('throatchop',{A:{cr:1},B:{rf:1}}),v('throatchop',{A:{cr:1}}));assert.equal(r({B:{rf:1}},'brickbreak'),1)
});
test('leyendo dos veces por segundo, una barra a medio bajar no parte el golpe en dos',()=>{
 const c=nuevo([FAR,INC],[LAT,GRI]);c.paso=500;for(const x of ['¡Incineroar ha usado Golpe Mordaza!','',''])c.foto(x);
 for(const ps of [80,80,37,37,37,37]){c.riv=[['Latias',ps],GRI];c.foto()}
 assert.deepEqual([...movs(c)[0].d[0]],[10,100,37]);assert(!c.E.reg.ev.some(e=>e.q==='h'))
});
const DON=['Dondozo',100],TAT=['Tatsugiri',100],bo=(c,n,s)=>[...((n?c.E.riv:c.E.yo).find(r=>r?.s===s)?.bo||[0,0,0,0,0,0])],TODO=[0,2,2,2,2,2],CERO=[0,0,0,0,0,0];
test('Tatsugiri en la boca de Dondozo: +2 a todo una sola vez, se lean o no los mensajes',()=>{
 let c=nuevo([FAR,INC],[DON,TAT]);assert.deepEqual(bo(c,1,'Dondozo'),TODO);assert.deepEqual(bo(c,1,'Tatsugiri'),CERO);
 c.turno('¡Farigiraf ha usado Protección!','');c.turno('¡Farigiraf ha usado Psíquico!','');assert.deepEqual(bo(c,1,'Dondozo'),TODO,'no se acumula');
 c.riv=[DON,['Tatsugiri',0]];c.foto('¡El Tatsugiri rival se ha debilitado!');c.riv=[DON,null];c.menu();assert.deepEqual(bo(c,1,'Dondozo'),TODO,'sigue sin Tatsugiri');
 c.riv=[LAT,null];c.foto();c.foto();c.menu();c.riv=[DON,null];c.foto();c.menu();assert.deepEqual(bo(c,1,'Dondozo'),CERO,'al salir lo pierde');
 c=nuevo([DON,INC].map((m,k)=>k?m:[...m,257]),[LAT,GRI]);assert.deepEqual(bo(c,0,'Dondozo'),CERO);
 c.foto('¡Incineroar, ven aquí!');c.yo=[['Dondozo',100,257],['Tatsugiri',100,175]];c.foto('¡Adelante, Tatsugiri!');
 for(const s of ['El Ataque','La Defensa','El Ataque Especial','La Defensa Especial','La Velocidad'])for(let k=0;k<3;k++)c.foto('¡'+s+' de Dondozo ha aumentado mucho!');
 assert.deepEqual(bo(c,0,'Dondozo'),TODO,'con los mensajes');c.menu();assert.deepEqual(bo(c,0,'Dondozo'),TODO);
 c.turno('¡El Grimmsnarl rival ha usado Choque Anímico!',[()=>c.yo=[['Dondozo',70,257],['Tatsugiri',100,175]]],'');assert.deepEqual(bo(c,0,'Dondozo'),[0,2,2,1,2,2])
});
test('las formas de Tatsugiri también, y con Colector no pasa nada',()=>{
 for(const t of ['Tatsugiri Droopy','Tatsugiri Stretchy'])assert.deepEqual(bo(nuevo([FAR,INC],[DON,[t,100]]),1,'Dondozo'),TODO,t);
 const c=new Combate([FAR,INC],[DON,TAT]);c.foto('',{cartel:['Colector','Tatsugiri',1]});c.foto('',{cartel:['Colector','Tatsugiri',1]});c.menu();assert.deepEqual(bo(c,1,'Dondozo'),CERO)
});
test('si Tatsugiri ataca, se protege, se retira o enseña Colector con Dondozo en pie, no se lo ha tragado: fuera el +2',()=>{
 for(const [m,o] of [['¡El Tatsugiri rival ha usado Pulso Dragón!'],['¡El Tatsugiri rival se está protegiendo!'],['¡Rival retira a Tatsugiri!'],['',{cartel:['Colector','Tatsugiri',1]}]]){
  const c=nuevo([FAR,INC],[DON,TAT]);assert.deepEqual(bo(c,1,'Dondozo'),TODO);c.foto(m,o);assert.deepEqual(bo(c,1,'Dondozo'),CERO,m);
  c.menu();assert.deepEqual(bo(c,1,'Dondozo'),CERO,'no vuelve: '+m);assert.equal(c.E.riv.find(r=>r.s==='Tatsugiri').a,'stormdrain');assert(!c.E.reg?.ev.some(e=>e.q==='b'),'ni queda en el registro')}
});
test('con Comandar, si Dondozo cae, Tatsugiri ataca y sigue siendo Comandar; y otro cambio de Dondozo no se toca',()=>{
 let c=nuevo([FAR,INC],[DON,TAT]);c.riv=[['Dondozo',0],TAT];c.foto('¡El Dondozo rival se ha debilitado!');c.riv=[null,TAT];c.turno('¡El Tatsugiri rival ha usado Pulso Dragón!','');assert.notEqual(c.E.riv.find(r=>r.s==='Tatsugiri').a,'stormdrain');
 c=nuevo([FAR,INC],[DON,TAT]);c.foto('¡El Ataque del Dondozo rival ha disminuido!');c.foto();c.foto('¡El Tatsugiri rival ha usado Pulso Dragón!');assert.deepEqual(bo(c,1,'Dondozo'),[0,-1,0,0,0,0])
});
test('Intimidación baja el Ataque una vez, se lea o no el mensaje, y respeta a quien es inmune',()=>{
 for(const msg of [null,'¡El Ataque del Latias y el Garchomp rivales ha disminuido!']){
  const c=new Combate([FAR,INC],[LAT,['Garchomp',100]]);c.foto();for(let k=0;k<2;k++)c.foto('',{cartel:['Intimidación','Incineroar',0]});if(msg)for(let k=0;k<3;k++)c.foto(msg);c.menu();
  assert.deepEqual([bo(c,1,'Latias')[1],bo(c,1,'Garchomp')[1]],[-1,-1],String(msg))}
 const c=new Combate([FAR,INC],[LAT,['Dragonite',100]]);c.foto();c.foto('',{cartel:['Intimidación','Incineroar',0]});c.menu();assert.equal(bo(c,1,'Dragonite')[1],-ctx.datos.mons.find(m=>m.n==='Dragonite').a.every(a=>a!=='innerfocus')||0)
});
test('los golpes que bajan siempre algo lo bajan aunque se escape el mensaje',()=>{
 for(const [s,m,q] of [['Incineroar','Alarido',3],['Garchomp','Vasto Impacto',1]]){const c=nuevo([FAR,INC],[[s,100],GRI]);c.turno('¡El '+s+' rival ha usado '+m+'!',[()=>c.yo=[['Farigiraf',80,224],['Incineroar',80,202]]],'');assert.equal(movs(c).length,1,m);assert.equal(bo(c,0,'Farigiraf')[q],-1,m);assert.equal(bo(c,0,'Incineroar')[q],-1,m)}
 const c=nuevo([FAR,INC],[LAT,GRI]);c.turno('¡El Grimmsnarl rival ha usado Choque Anímico!',[()=>c.yo=[['Farigiraf',60,224],INC]],'¡El Ataque Especial de Farigiraf ha disminuido!','');assert.equal(bo(c,0,'Farigiraf')[3],-1,'con mensaje no cuenta dos veces')
});
// ---------- Análisis: los mismos combates simulados, de principio a fin
function jugada(){
 const c=nuevo([FAR,INC],[LAT,GRI]);
 c.turno('¡El Latias rival ha usado Protección!','','¡Incineroar ha usado Golpe Mordaza!','¡El Latias rival se ha protegido!','','¡El Grimmsnarl rival ha usado Reflejo!','');
 c.turno('¡Farigiraf ha usado Psíquico!','','¡El Grimmsnarl rival ha usado Reflejo!','¡Pero ha fallado!','');
 c.turno('¡Incineroar ha usado Envite Ígneo!',[()=>c.riv=[LAT,['Grimmsnarl',40]]],'¡El Latias rival ha usado Pulso Dragón!',[()=>c.yo=[['Farigiraf',45,224],INC]]);
 c.foto('¡Has ganado!');return c.partida
}
test('el análisis cuenta los fallados y bloqueados como usados y nunca dice que alguien no atacó sin haberlo leído',()=>{
 const p=jugada(),a=ctx.analiza(p),f=s=>[...a.cifras.yo,...a.cifras.riv].find(x=>a.n(x.w)===s);
 assert.equal(f('Incineroar').parados,1);assert.equal(f('Incineroar').usos,2);assert.equal(f('Grimmsnarl').fallos,1);assert.equal(f('Grimmsnarl').usos,2);assert.equal(f('Latias').pro,1);
 assert(Math.abs(a.total.hace-60)<=1&&Math.abs(a.total.recibe-55)<=1,JSON.stringify(a.total));assert(a.lectura.si<a.lectura.de);
 const t=JSON.stringify(a.paso);assert(t.includes('acción sin leer'));assert(!/no (llegó a )?atac/.test(JSON.stringify([a.mal,a.bien,a.claves,a.resumen])))
});
test('siempre hay de 3 a 5 claves y ninguna frase sale rota',()=>{
 const a=ctx.analiza(jugada());assert(a.claves.length>=3&&a.claves.length<=5,String(a.claves.length));assert(!/undefined|NaN|null/.test([...a.claves.map(c=>c.titulo+c.txt),...a.mal.map(x=>x.txt),...a.bien.map(x=>x.txt),...a.resumen,...a.fiable,...a.claveT.flatMap(x=>[...x.hechos,x.alt])].join(' ')))
});
test('la partida guarda el fallo y los PS distintos al pasarla a otro dispositivo',async()=>{
 const p=jugada(),u=await ctx.Partidas.enlace([p]),[q]=await ctx.Partidas.abre(u);assert.equal(q.ev.filter(e=>e.f&&e.q==='m').length,p.ev.filter(e=>e.f&&e.q==='m').length);assert.equal(q.ev.length,p.ev.length);assert.equal(ctx.Partidas.mete([q]).length,1)
});
// El daño del panel cuenta todo lo que hay en el campo: cada efecto cambia el golpe en la proporción del juego (con un poco de margen por el redondeo)
test('el clima, los campos, las pantallas, Refuerzo, los cambios y la quemadura cambian el daño lo que toca',()=>{
 const set=s=>ctx.limpio({s,i:'',a:ctx.P[s].a[0],n:'Hardy',m:[],p:[0,0,0,0,0,0]}),f=o=>({w:o.w,t:o.t,[o.pan?'uno':'sg']:!!o.sg,A:{hp:100,mg:0,bo:o.boA,st:o.st,hh:o.hh},B:{hp:100,mg:0,bo:o.boB,rf:o.rf,lz:o.lz,av:o.av}});
 const media=(a,d,k,o)=>{const r=ctx.golpe(set(a),set(d),k,f(o));return r?(r.l+r.h)/2:0},T=2732/4096;
 for(const [q,a,d,k,o,x] of [['Sol baja el agua','Basculegion','Incineroar','wavecrash',{w:'Sun'},.5],['Sol sube el fuego','Incineroar','Garchomp','flareblitz',{w:'Sun'},1.5],['Lluvia sube el agua','Basculegion','Incineroar','wavecrash',{w:'Rain'},1.5],['Lluvia baja el fuego','Incineroar','Garchomp','flareblitz',{w:'Rain'},.5],
  ['Arena protege a la roca del especial','Hatterene','Tyranitar','dazzlinggleam',{w:'Sand',sg:1},2/3],['Nieve protege al hielo del físico','Garchomp','Glalie','dragonclaw',{w:'Snow'},2/3],['Campo de Hierba sube la planta','Rillaboom','Garchomp','woodhammer',{t:'Grassy'},1.3],['Campo de Hierba baja Terremoto','Garchomp','Incineroar','earthquake',{t:'Grassy',sg:1},.5],
  ['Campo Eléctrico','Raichu','Incineroar','thunderbolt',{t:'Electric'},1.3],['Campo Psíquico','Hatterene','Garchomp','psychic',{t:'Psychic'},1.3],['Campo de Niebla baja el dragón','Garchomp','Incineroar','dragonclaw',{t:'Misty'},.5],['Campo de Niebla no protege al que vuela','Garchomp','Charizard','dragonclaw',{t:'Misty'},1],
  ['Reflejo','Garchomp','Incineroar','dragonclaw',{rf:1,pan:1},T],['Pantalla de Luz','Hatterene','Garchomp','psychic',{lz:1,pan:1},T],['Velo Aurora','Garchomp','Incineroar','dragonclaw',{av:1,pan:1},T],['Refuerzo','Garchomp','Incineroar','dragonclaw',{hh:1},1.5],
  ['Ataque +2','Garchomp','Incineroar','dragonclaw',{boA:[0,2,0,0,0,0]},2],['Def. Esp. rival +2','Hatterene','Garchomp','psychic',{boB:[0,0,0,0,2,0]},.5],['Quemado','Garchomp','Incineroar','dragonclaw',{st:'brn'},.5]]){
  const sin=media(a,d,k,{sg:o.sg,pan:o.pan}),r=media(a,d,k,o)/sin;assert(Math.abs(r-x)<=.04*x+.02,`${q}: esperado ${x.toFixed(2)}, sale ${r.toFixed(2)}`)}
 const r=media('Garchomp','Incineroar','earthquake',{})/media('Garchomp','Incineroar','earthquake',{sg:1});assert(Math.abs(r-.75)<.03,'un ataque a varios en dobles: '+r.toFixed(2))
});
