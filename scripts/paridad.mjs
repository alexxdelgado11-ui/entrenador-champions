// Compara el daño de la web con el de Pokémon Showdown (mod «champions»), golpe a golpe, con la tirada mínima y la máxima. Margen: 1 PS.
//   node scripts/paridad.mjs                 todo, repartido en varios procesos
//   node scripts/paridad.mjs --rapido        una muestra (lo que corre en GitHub con cada cambio)
//   node scripts/paridad.mjs --azar 60000    cuántas combinaciones de clima, campo, pantallas, subidas, crítico, estados, objetos y objetivos
// Usa el simulador con la regulación M-D de combates/showdown-md (npm ci --omit=dev --prefix combates para sus dependencias)
import {createRequire} from 'node:module';
import {fork} from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {WEB,carga} from './carga.mjs';

const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]??true},AQUI=fileURLToPath(import.meta.url);

// Diferencias conocidas. Cada una dice quién tiene razón y por qué; la prueba falla si aparece otra
export const SABIDAS=[
 ['electropalmas',x=>x.k==='doubleshock'&&x.A.a==='ironfist','Electropalmas con Puño Férreo: la calculadora de Smogon lo cuenta como puñetazo y Showdown no. Sin confirmar en el juego: el panel lo marca con ≈'],
];

// ---------- Un Showdown en el que solo se da un golpe cada vez
function motorSD(){
 const {Battle,Dex}=createRequire(path.join(WEB,'combates','package.json'))('./showdown-md'),SD=Dex.mod('champions');
 const FALSO={choice:'move',priority:0,move:{category:'Physical',priority:0,id:'tackle',flags:{}}};
 let b=null,clave='';
 const limpiaMon=(p,z)=>{
  p.fainted=false;p.faintQueued=false;p.volatiles={};p.boosts={atk:0,def:0,spa:0,spd:0,spe:0,accuracy:0,evasion:0};p.status='';p.statusState={id:'',target:p};
  p.setSpecies(p.baseSpecies);p.addedType='';p.ability=z.a;p.abilityState={id:z.a,target:p};p.item=z.i||'';p.itemState={id:p.item,target:p};p.lastItem='';p.usedItemThisTurn=false;p.ateBerry=true;p.hp=p.maxhp;
  p.activeMoveActions=0;p.newlySwitched=false;p.hurtThisTurn=null;p.attackedBy=[];p.timesAttacked=0;p.moveThisTurnResult=undefined;p.moveLastTurnResult=undefined;p.statsLoweredThisTurn=false;p.switchFlag=false;p.forceSwitchFlag=false
 };
 const mon=z=>({name:z.n,species:z.n,item:z.i||'',ability:z.a,moves:['protect'],nature:z.na||'Serious',evs:{hp:z.p[0],atk:z.p[1],def:z.p[2],spa:z.p[3],spd:z.p[4],spe:z.p[5]},ivs:{hp:31,atk:31,def:31,spa:31,spd:31,spe:31},level:50});
 const RELLENO={n:'Audino',a:'healer',p:[0,0,0,0,0,0]};
 return (A,D,k,o={})=>{
  const c=JSON.stringify([A.n,A.p,A.na,D.n,D.p,D.na]);
  if(c!==clave){
   clave=c;b=new Battle({formatid:'gen9championsvgc2026regmd',seed:[1,2,3,4],p1:{name:'A',team:[mon(A),mon(RELLENO)]},p2:{name:'B',team:[mon(D),mon(RELLENO)]}});
   if(b.requestState==='teampreview'){b.choose('p1','team 12');b.choose('p2','team 12')}
   b.add=()=>{};b.faintMessages=b.resolveFaints=()=>false;b.random=(m,n)=>n===undefined?(m?m-1:.99):n-1;b.randomChance=(n,d)=>n>=d;   // solo lo seguro: Ensañamiento es crítico siempre contra un envenenado
   const g=b.actions.getDamage.bind(b.actions);b.suma=0;b.actions.getDamage=(s,t,m,q)=>{const d=g(s,t,m,q);if(t===b.blanco&&typeof d==='number')b.suma+=d;return d};
   for(const s of b.sides)for(const p of s.active)p.damage=d=>{p.hp=Math.max(1,p.hp-d);return d};
  }
  const [a,ca]=b.sides[0].active,[d,cd]=b.sides[1].active;b.blanco=d;const fa=o.A||{},fd=o.B||{};
  const da=roll=>{
   limpiaMon(a,A);limpiaMon(ca,{a:fa.ss?'steelyspirit':fa.mas?'minus':'healer'});limpiaMon(d,D);limpiaMon(cd,{a:fd.fg?'friendguard':o.fa?'fairyaura':'healer'});
   b.faintQueue=[];b.log=[];b.field.weather='';b.field.weatherState={id:''};b.field.terrain='';b.field.terrainState={id:''};b.field.pseudoWeather={};b.sides[0].sideConditions={};b.sides[1].sideConditions={};
   if(o.w){const w={Sun:'sunnyday',Rain:'raindance',Sand:'sandstorm',Snow:'snowscape'}[o.w];b.field.weather=w;b.field.weatherState={id:w}}
   if(o.t){const t=o.t.toLowerCase()+'terrain';b.field.terrain=t;b.field.terrainState={id:t}}
   if(o.gr)b.field.pseudoWeather.gravity={id:'gravity'};
   for(const [q,n] of [['rf','reflect'],['lz','lightscreen'],['av','auroraveil']])if(fd[q])b.sides[1].sideConditions[n]={id:n,target:b.sides[1]};
   const Q=['','atk','def','spa','spd','spe'];for(const [p,f] of [[a,fa],[d,fd]]){(f.bo||[]).forEach((v,i)=>{if(i)p.boosts[Q[i]]=v});if(f.st){p.status=f.st;p.statusState={id:f.st,target:p,stage:0}}if(f.hp&&f.hp<100)p.hp=Math.max(1,Math.floor(p.maxhp*f.hp/100))}
   if(fa.hh)a.volatiles.helpinghand={id:'helpinghand',target:a,multiplier:1.5};if(fa.fuego&&A.a==='flashfire')a.volatiles.flashfire={id:'flashfire',target:a};if(fa.cg)a.volatiles.charge={id:'charge',target:a};
   if(A.a==='slowstart')a.abilityState.counter=fa.ab?0:5;if(A.a==='supremeoverlord')a.abilityState.fallen=fa.ca||0;d.activeTurns=fa.ab?0:1;a.gender=d.gender='';b.sides[0].totalFainted=fa.ca||0;a.timesAttacked=fa.recibidos||0;
   if(o.solo){cd.hp=0;cd.fainted=true;ca.hp=0;ca.fainted=true}
   if(k==='electroshot'||k==='meteorbeam')a.boosts.spa=Math.max(-6,Math.min(6,a.boosts.spa+(A.a==='contrary'?-1:A.a==='simple'?2:1)));
   if(k==='spitup')a.volatiles.stockpile={id:'stockpile',target:a,layers:fa.reservas||0,def:0,spd:0};
   b.queue.willMove=p=>o.ult?null:{...FALSO,pokemon:p,move:{...FALSO.move,priority:k==='upperhand'?1:0}};b.queue.willSwitch=()=>null;
   b.randomizer=x=>b.trunc(b.trunc(x*(100-(roll?0:15)))/100);b.sample=l=>roll?l.at(-1):l[0];
   const m=b.dex.getActiveMove(k);m.accuracy=true;m.hit=0;if(m.multiaccuracy)m.multihit=roll?m.multihit:1;if(m.multihit===10)m.multihit=roll?10:1;if(fa.cr)m.willCrit=true;if(k==='futuresight')m.ignoreImmunity=false;delete m.onTryMove;if(['lastresort','futuresight','snore','burnup','fakeout','firstimpression','focuspunch','belch'].includes(k)){delete m.onTry;delete m.onTryHit;delete m.beforeMoveCallback}
   b.suma=0;b.actions.useMove(m,a,{target:d});return b.suma
  };
  return [da(0),da(1)]
 }
}

// ---------- Qué se compara
function casos(ctx,azar,parte,partes,rapido){
 const {D,P}=ctx,sin=new Set(['stancechange']),formas=D.mons.filter(m=>!m.bo),L=[],K=k=>D.moves[k];
 const NO=k=>/^(counter|mirrorcoat|metalburst|comeuppance|fissure|horndrill|sheercold|guillotine|beatup|fling|painsplit|finalgambit|endeavor)$/.test(k);   // sin número fijo, o con prueba propia en dano.test.mjs
 const movs=m=>(m.m||P[m.of]?.m||[]).map(i=>D.mk[i]).filter(k=>K(k).c!=='-'&&!NO(k));
 const lado=(m,a,i,p,na)=>({n:m.n,s:m.of||m.n,a,i:m.st||i||'',p,na,mg:m.st?1:0});
 const DEF='Garchomp Incineroar Corviknight Sylveon Milotic Metagross Gengar Dragonite Tyranitar Snorlax Volcarona Abomasnow Clefable Bellibolt Hydreigon Venusaur'.split(' ').map(s=>P[s]).filter(Boolean);
 const quita=(m,j)=>m.a.filter(a=>D.abil[a]);
 let n=0;const mio=()=>n++%partes===parte;
 // 1. Todos los Pokémon y megas, con todas sus habilidades y todos los ataques que aprenden, contra varios defensores
 formas.forEach((m,j)=>quita(m).forEach((a,x)=>{if(!mio())return;for(let q=0;q<(rapido?1:5);q++){const d=DEF[(j*3+x+q*5)%DEF.length];for(const k of movs(m))L.push([lado(m,a,'',[0,32,0,32,0,0]),lado(d,d.a[(j+q)%d.a.length],'',[32,0,0,0,0,0]),k,{}])}}));
 // 2. Todos como defensores, con todas sus habilidades y un ataque de cada tipo y clase
 const at=P.Mew||P.Smeargle||P.Clefable,porTipo=[];for(const [k,v] of Object.entries(D.moves))if(v.c!=='-'&&v.p>=60&&v.p<=120&&!NO(k)&&!porTipo.some(q=>K(q).t===v.t&&K(q).c===v.c)&&!/^(dig|dive|fly|bounce|solarbeam|solarblade|skyattack|poltergeist|steelroller|lastresort|futuresight|suckerpunch|terrainpulse|belch|burnup)$/.test(k))porTipo.push(k);
 formas.forEach(m=>quita(m).forEach(a=>{if(!mio())return;for(const k of porTipo)L.push([lado(at,at.a[0],'',[0,16,0,16,0,0]),lado(m,a,'',[8,0,4,0,4,0]),k,{}])}));
 // Estados, uno a uno: todas las habilidades y ataques que dependen de ellos, con cada estado en el que ataca y en el que recibe
 const ESTADO=/^(facade|hex|venoshock|barbbarrage|infernalparade)$/,DEP=['guts','toxicboost','marvelscale','merciless','quickfeet'];
 formas.forEach((m,j)=>quita(m).forEach(a=>{if(!mio())return;const mv=movs(m),K1=mv.filter(k=>ESTADO.test(k)),K2=['P','S'].map(c=>mv.find(k=>K(k).c===c&&K(k).p>=60&&K(k).p<=120&&!ESTADO.test(k))).filter(Boolean);
  for(const k of [...K1,...(K1.length||DEP.includes(a)||j%7===0?K2:[])])for(const [x,y] of [['brn'],['par'],['psn'],['tox'],['','brn'],['','par'],['','psn'],['','tox'],['','slp'],['','frz'],['tox','brn']]){
   const d=[P.Milotic,P.Garchomp].filter(Boolean)[(j+k.length)%2]||DEF[0];L.push([lado(m,a,'',[0,32,0,32,0,0]),lado(d,d.a.includes('marvelscale')?'marvelscale':d.a[0],'',[32,0,0,0,0,0]),k,{A:{st:x||undefined},B:{st:y||undefined}}])}}));
 // 3. Al azar, con todo lo que cambia el daño a la vez. Semilla fija: siempre salen los mismos
 let z=987654321+parte*7919;const r=n=>{z=(z*1103515245+12345)&0x7fffffff;return Math.floor(z/0x7fffffff*n)%n},de=l=>l[r(l.length)],si=p=>r(100)<p;
 const OBJ=Object.keys(D.items).filter(i=>!D.mons.some(m=>m.st===i)&&!/seed$|metronome|ironball|quickclaw|focusband|mirrorherb/.test(i)),bo=()=>si(45)?[0,...[0,0,0,0,0].map(()=>r(100)<55?0:r(9)-4)]:undefined;
 for(let q=0;q<azar/partes;q++){
  const m=de(formas.filter(x=>movs(x).length)),d=de(formas.filter(x=>x.n!=='Mimikyu')),k=de(movs(m)),ma=de(m.a),da=de(d.a),p=()=>[r(33),r(33),r(33),r(33),r(33),r(33)];
  const f={w:si(35)?de(['Sun','Rain','Sand','Snow']):undefined,t:si(35)?de(['Grassy','Electric','Psychic','Misty']):undefined,gr:si(6)||undefined,fa:si(5)||undefined,solo:si(35)||undefined,ult:si(30)||undefined,
   A:{bo:bo(),st:si(20)?de(['brn','par','psn','tox']):undefined,hp:si(30)?1+r(99):100,cr:si(18)||undefined,hh:si(15)||undefined,ss:si(8)||undefined,fuego:si(8)||undefined,cg:si(6)||undefined,ca:r(4),recibidos:r(5),reservas:1+r(3),ab:si(50)||undefined},
   B:{bo:bo(),st:si(12)?de(['brn','par','psn','tox','slp']):undefined,hp:si(30)?1+r(99):100,...(si(30)?{[de(['rf','lz','av'])]:1}:{}),fg:si(12)||undefined}};
  if(f.solo){f.A.ss=undefined;f.B.fg=undefined;f.fa=undefined}if(f.B.fg)f.fa=undefined;
  L.push([lado(m,ma,si(75)?de(OBJ):'',p(),de(['Adamant','Modest','Brave','Quiet','Serious'])),lado(d,da,si(60)?de(OBJ):'',p(),de(['Bold','Calm','Impish','Careful','Serious'])),k,f])
 }
 return L
}
function web(ctx,A,D,k,f){
 const x=z=>({s:z.s,i:z.mg?ctx.P[z.n].st:z.i,a:z.a,n:z.na&&z.na!=='Serious'?z.na:'Hardy',m:[],p:z.p}),ab=['plus','minus'].includes(A.a)?0:f.A?.ab?1:0;
 const g=ctx.golpe(x(A),x(D),k,{w:f.w,t:f.t,gr:f.gr,fa:f.fa,rango:1,dos:!f.solo,[f.solo?'uno':'x']:!!f.solo,A:{hp:100,habya:1,...f.A,fuego:f.A?.fuego&&A.a==='flashfire',mg:A.mg,ab,ult:f.ult?1:0,payback:f.ult?1:0},B:{hp:100,...f.B,mg:D.mg}});
 return g?[g.l,g.h]:null
}
function trabaja(parte,partes,azar,rapido){
 const ctx=carga(),sd=motorSD(),R={n:0,iguales:0,uno:0,sabidas:{},mal:[]};
 for(const [A,D,k,f] of casos(ctx,azar,parte,partes,rapido)){
  let s,w;try{s=sd(A,D,k,f);w=web(ctx,A,D,k,f)}catch(e){s=['error '+e.message.slice(0,90)];w=null}
  R.n++;if(!w||typeof s[0]==='string'){R.mal.push({k,A,D,f,s,w});continue}
  const e=Math.max(Math.abs(s[0]-w[0]),Math.abs(s[1]-w[1]));if(!e)R.iguales++;else if(e<=1)R.uno++;
  else{const q=SABIDAS.find(q=>q[1]({k,A,D,f,s,w}));if(q)R.sabidas[q[0]]=(R.sabidas[q[0]]||0)+1;else R.mal.push({k,A,D,f,s,w})}
 }
 return R
}

if(process.send&&process.argv[2]==='--parte'){const [,,,p,n,a,r]=process.argv;process.send(trabaja(+p,+n,+a,r==='1'),()=>process.exit(0))}
else if(process.argv[1]===AQUI){
 const rapido=!!arg('rapido'),azar=+arg('azar',rapido?12000:60000),N=+arg('procesos',Math.max(1,Math.min(6,os.availableParallelism()-2))),t0=Date.now();
 const l=await Promise.all([...Array(N)].map((_,p)=>new Promise((ok,mal)=>{const h=fork(AQUI,['--parte',p,N,azar,rapido?1:0]);let r;h.on('message',m=>r=m);h.on('exit',c=>r?ok(r):mal(new Error('proceso '+p+' acabó con '+c)))})));
 const T=l.reduce((a,r)=>{a.n+=r.n;a.iguales+=r.iguales;a.uno+=r.uno;a.mal.push(...r.mal);for(const k in r.sabidas)a.sabidas[k]=(a.sabidas[k]||0)+r.sabidas[k];return a},{n:0,iguales:0,uno:0,sabidas:{},mal:[]});
 console.log(`${T.n} golpes en ${Math.round((Date.now()-t0)/1000)} s · iguales ${T.iguales} · a 1 PS ${T.uno} · diferencias conocidas ${Object.values(T.sabidas).reduce((a,b)=>a+b,0)} · sin explicar ${T.mal.length}`);
 for(const k in T.sabidas)console.log(`  ${T.sabidas[k]} × ${SABIDAS.find(q=>q[0]===k)[2]}`);
 if(T.mal.length){
  const cuenta=f=>{const m={};for(const x of T.mal)for(const y of [].concat(f(x)))m[y]=(m[y]||0)+1;return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,14).map(x=>x.join(' ')).join(' · ')};
  console.log('movimiento: '+cuenta(x=>x.k)+'\nhabilidad del que ataca: '+cuenta(x=>x.A.a)+'\nhabilidad del que recibe: '+cuenta(x=>x.D.a)+'\nobjetos: '+cuenta(x=>['A '+x.A.i,'D '+x.D.i])+'\nerrores: '+cuenta(x=>typeof x.s[0]==='string'?x.s[0]:[])+'\ncampo: '+cuenta(x=>[x.f.w,x.f.t,x.f.gr&&'gravedad',x.f.fa&&'aura'].filter(Boolean)));
  for(const x of T.mal.filter((x,i,l)=>l.findIndex(y=>y.k===x.k&&y.A.a===x.A.a)===i).slice(0,+arg('ver',25)))console.log(`${x.A.n} [${x.A.a}] ${x.A.i} ${x.k} → ${x.D.n} [${x.D.a}] ${x.D.i} · Showdown ${x.s} · web ${x.w} · ${JSON.stringify(x.f)}`)
 }
 process.exitCode=T.mal.length?1:0
}
