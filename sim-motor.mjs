// Modelo reducido de dobles para comparar propuestas en el navegador.
// La búsqueda y la evaluación final usan muestras distintas y la misma IA en ambos lados.
const clima = {drizzle:'rain',drought:'sun',snowwarning:'snow',sandstream:'sand',
 raindance:'rain',sunnyday:'sun',snowscape:'snow',sandstorm:'sand'}
const rapidez = {swiftswim:'rain',chlorophyll:'sun',slushrush:'snow',sandrush:'sand'}
const protecciones = ['protect','detect','spikyshield','kingsshield','banefulbunker']
const especie = x => x.s.split('-')[0]
const claveSeis = equipo => equipo.map(especie).sort().join('|')
const plan = (x,k) => !k || k==='balance' || x.m.includes(k) || clima[x.a]===k ||
 clima[x.mega?.a]===k || x.m.some(m=>clima[m]===k)
function generador(n){
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}

const boosts=['swordsdance','dragondance','nastyplot','quiverdance','calmmind','bulkup','irondefense','shellsmash','bellydrum','curse','coil','workup','agility']
const cura=['recover','roost','slackoff','softboiled','synthesis','moonlight','morningsun','shoreup','healorder','lifedew']
const desgaste=['saltcure','leechseed','toxic','willowisp','yawn','perishsong','snarl','strugglebug','partingshot','charm']
const control=['tailwind','trickroom','icywind','electroweb','thunderwave','scaryface','nuzzle','bulldoze']
const tiene=(x,l)=>x.m.some(m=>l.includes(m))
const forma=x=>x.mega||x
const ciclo=x=>tiene(x,['uturn','voltswitch','partingshot','flipturn','chillyreception','teleport'])||['regenerator','intimidate'].includes(x.a)
const ayuda=x=>x.a==='intimidate'||tiene(x,[...apoyo,...control,'wideguard','encore','taunt'])
const muro=x=>forma(x).v[0]*(forma(x).v[2]+forma(x).v[4])>=39600
const golpe=x=>Math.max(forma(x).v[1],forma(x).v[3])>=145&&(x.fisico||x.especial)
const cubre=x=>tiene(x,['followme','ragepowder','fakeout','lightscreen','reflect','auroraveil','wideguard'])
const recobra=x=>tiene(x,cura)||x.a==='regenerator'||x.i==='leftovers'||tiene(x,['leechseed','rest','wish','drainpunch','gigadrain'])
const impulso=x=>tiene(x,boosts)
const pantalla=x=>tiene(x,['lightscreen','reflect'])||x.m.includes('auroraveil')&&[x.a,x.mega?.a].includes('snowwarning')
const aprovecha=(x,k)=>rapidez[forma(x).a]===k||
 ({rain:['electroshot','hurricane','thunder'],sun:['solarbeam','solarblade'],snow:['blizzard','auroraveil'],sand:[]}[k]||[]).some(m=>x.m.includes(m))||
 forma(x).t.includes(({rain:'Water',sun:'Fire',sand:'Rock',snow:'Ice'})[k])&&golpe(x)
const activa=(x,k)=>k==='setup'?impulso(x):k==='screens'?pantalla(x):plan(x,k)
const contar=(e,f)=>e.filter(f).length
// Requisitos mínimos comprobables en el set, independientes del resultado simulado.
function requisitos(estilo,modo){
 const r=({
  cycle:[[ciclo,2],[x=>tiene(x,['uturn','voltswitch','partingshot','flipturn','chillyreception','teleport']),1]],
  direct:[[golpe,3],[x=>golpe(x)&&forma(x).v[5]>=135,1]],
  build:[[impulso,1],[cubre,1]],stall:[[muro,3],[recobra,2],[x=>tiene(x,desgaste),2]],
  balance:[[x=>x.fisico,1],[x=>x.especial,1],[ayuda,1]],duo:[[cubre,1],[x=>tiene(x,control),1],[golpe,2]]
 })[estilo]||[]
 if(modo==='balance')r.push([x=>x.fisico,1],[x=>x.especial,1],[ayuda,1])
 else if(modo)r.unshift([x=>activa(x,modo),1])
 if(['rain','sun','snow','sand'].includes(modo))r.push([x=>!activa(x,modo)&&aprovecha(x,modo),1])
 if(modo==='trickroom')r.push([x=>forma(x).v[5]<=90,2])
 if(modo==='tailwind')r.push([golpe,2])
 if(modo==='setup')r.push([cubre,1])
 if(modo==='screens')r.push([x=>x.m.includes('reflect')||pantalla(x)&&x.m.includes('auroraveil'),1],[x=>x.m.includes('lightscreen')||pantalla(x)&&x.m.includes('auroraveil'),1])
 return r
}
const factorTipo=(tabla,t,x)=>forma(x).t.reduce((n,k)=>n*tabla[t][k],1)
function huecos(e,tabla){
 return Object.keys(tabla).filter(t=>e.some(x=>factorTipo(tabla,t,x)>1)&&!e.some(x=>factorTipo(tabla,t,x)<1))
}
function protege(x,megas,tabla){
 return megas.every(m=>Object.keys(tabla).some(t=>factorTipo(tabla,t,m)>1&&factorTipo(tabla,t,x)<1))
}
function ruta(e,tabla){
 const megas=e.filter(x=>x.mega),otros=e.filter(x=>!x.mega)
 if(megas.length!==2)return
 for(const y of otros.filter(x=>tiene(x,control))){
  const z=otros.find(x=>x!==y&&protege(x,megas,tabla))
  if(z)return [...megas,z,y,...otros.filter(x=>x!==y&&x!==z)]
 }
}
// El cambio de una plaza mantiene los papeles de las demás y los fijos.
export function alternativas(datos,equipo,i){
 const {prefs:p,tabla,excluir,fijos}=datos
 const base=equipo.map(y=>datos.opciones.find(x=>!x.extra&&x.s===y.s&&x.i===y.i&&x.m.join()===y.m.join()))
 if(base.some(x=>!x)||fijos.some(x=>x.s===equipo[i].s))return []
 const otros=base.filter((x,j)=>j!==i),pendientes=huecos(otros,tabla)
 return datos.opciones.filter(x=>{
  if(x.orden||x.extra||!!x.mega!==(i<2)||otros.some(y=>especie(x)===especie(y)||x.i===y.i)||
   excluir.some(s=>especie({s})===especie(x))||equipo[i].s===x.s)return false
  const e=base.slice();e[i]=x
  return protege(e[2],e.slice(0,2),tabla)&&tiene(e[3],control)&&valida(e,datos)
 }).map(x=>({x:x.x,puntos:preferencia(x,otros,p,tabla,pendientes)+Math.min(1.7,x.uso/16)}))
 .sort((a,b)=>b.puntos-a.puntos).map(o=>o.x)
}
const porPerfil=(x,p)=>p==='attack'?golpe(x):p==='defense'?muro(x):false
function preferencia(x,e,p,tabla,pendientesTipo){
 const rep=forma(x).t.filter(t=>e.some(y=>forma(y).t.includes(t))).length
 const falta=p.guia&&e.length>=3?pendientesTipo.filter(t=>factorTipo(tabla,t,x)<1).length:0
 return (porPerfil(x,p.perfil)?1.9:0)+(p.poco&&x.uso<2?2:0)-(p.tipos||0)*rep*1.6+
  (x.extra?(p.mezcla===2?2:-.5):0)+falta*1.5
}
function compatible(x,k){
 if(!['rain','sun','snow','sand'].includes(k))return true
 return ![x.a,x.mega?.a,...x.m].some(m=>clima[m]&&clima[m]!==k)
}
export function valida(e,datos){
 const {modo,megas,tabla,prefs:p={}}=datos
 if(!e.every(x=>compatible(x,modo)))return false
 if(megas>=0&&contar(e,x=>x.mega)!==megas)return false
 return requisitos(p.estilo,modo).every(([f,n])=>contar(e,f)>=n)&&(!p.guia||!!ruta(e,tabla))
}
function construir(datos,azar,limite,disponibles,porFijo,admitidos){
 const {anteriores=[],modo,prefs:p,tabla,megas,comparar}=datos
 const vistos=new Set(anteriores),salida=[],reglas=requisitos(p.estilo,modo)
 const maxMega=megas<0?2:megas
 const metrica=new Map(disponibles.map(x=>[x,reglas.map(([f])=>+!!f(x))]))
 const filtra=x=>!x.extra||p.mezcla&&!p.guia
 const libres=admitidos.filter(x=>filtra(x)&&compatible(x,modo))
 if(porFijo.every(l=>l.length===1)&&porFijo.length===6){
  const equipo=porFijo.flat()
  return new Set(equipo.map(especie)).size===6&&new Set(equipo.map(x=>x.i).filter(Boolean)).size===equipo.filter(x=>x.i).length&&contar(equipo,x=>x.mega)<=maxMega&&valida(equipo,datos)?[equipo]:[]
 }
 for(let vuelta=0;vuelta<limite*10&&salida.length<limite;vuelta++){
  const e=[],usados=new Set(),items=new Set()
  for(let i=0;i<6;i++){
   const fijos=i<porFijo.length,pendientes=reglas.map(([f,n])=>n-contar(e,f))
   const g=e.filter(x=>x.mega),faltan=megas-g.length
   const mega=!fijos&&faltan>0&&(p.guia||faltan===6-i)
   const escudo=p.guia&&g.length===2&&!e.some(x=>!x.mega&&protege(x,g,tabla))
   const vel=p.guia&&g.length===2&&!escudo&&!ruta(e,tabla)
   const pool=fijos?porFijo[i]:libres
   const pendientesTipo=p.guia&&i>=3?huecos(e,tabla):[]
   let mejor=-Infinity,elegido
   for(const x of pool){
    if(fijos&&!compatible(x,modo)||usados.has(especie(x))||x.i&&items.has(x.i)||x.mega&&g.length>=maxMega||mega&&!x.mega)continue
    if(!fijos&&(escudo&&!protege(x,g,tabla)||vel&&!tiene(x,control)))continue
    const aporte=metrica.get(x)||reglas.map(([f])=>+!!f(x))
    let nota=0
    for(let j=0;j<pendientes.length;j++)if(pendientes[j]>0&&aporte[j])nota+=pendientes[j]===6-i?15:4
    if(!fijos&&faltan>0&&x.mega)nota+=4
    if(p.estilo==='stall')nota+=.8*(muro(x)+recobra(x)+tiene(x,desgaste))
    if(p.estilo==='direct'&&golpe(x))nota+=.8
    if(x.a==='slowstart'||x.a==='truant')nota-=2
    const campo={psychicseed:'psychicsurge',grassyseed:'grassysurge',electricseed:'electricsurge',mistyseed:'mistysurge'}[x.i]
    if(campo&&!e.some(y=>y.a===campo))nota-=3
    if(modo==='trickroom'&&forma(x).v[5]>115)nota-=1
    if(modo==='rain'&&x.m.includes('electroshot')||rapidez[forma(x).a]===modo)nota+=1.2
    if(!fijos&&x.extra&&(!p.mezcla||p.mezcla===1&&e.some(y=>y.extra)||p.mezcla===2&&contar(e,y=>y.extra)>=3))continue
    if(p.guia&&x.orden>0&&(!fijos||pool.some(y=>y.orden<x.orden&&!!y.mega===!!x.mega&&!items.has(y.i)&&compatible(y,modo))))continue
    nota+=preferencia(x,e,p,tabla,pendientesTipo)+Math.min(2.6,Math.log1p(x.uso||0))-.22*(x.orden||0)
    nota+=-Math.log(-Math.log(Math.max(.000001,azar())))*.86
    if(nota>mejor){mejor=nota;elegido=x}
   }
   if(!elegido)break
   e.push(elegido);usados.add(especie(elegido));items.add(elegido.i)
  }
  if(e.length!==6||!valida(e,datos))continue
  const clave=comparar?claveSeis(e):JSON.stringify(e.map(x=>x.x))
  if(!vistos.has(clave)){vistos.add(clave);salida.push(p.guia?ruta(e,tabla):e)}
  if(porFijo.length===6&&porFijo.every(l=>l.length===1))break
 }
 return salida
}
export function propuestas(datos,azar,limite){
 const {fijos,opciones,excluir,megas,modo,comparar,anteriores=[]}=datos
 const vetados=new Set(excluir.map(s=>especie({s})))
 const disponibles=opciones.filter(x=>!vetados.has(especie(x)))
 const porFijo=fijos.map(f=>f.x?[f]:disponibles.filter(x=>x.s===f.s))
 const admitidos=disponibles.filter(x=>!fijos.some(f=>especie(f)===especie(x)))
 if(fijos.some(f=>vetados.has(especie(f)))||porFijo.some(l=>!l.length))return []
 if(datos.prefs)return construir(datos,azar,limite,disponibles,porFijo,admitidos)
 const vistos=new Set(anteriores),equipos=[]
 for(let intento=0;intento<limite*5&&equipos.length<limite;intento++){
  const elegidos=[],objetos=new Set(),usados=new Set()
  let presupuesto=100
  function busca(i,n,ok){
   if(i===6)return ok&&(megas<0?n<=2:n===megas)&&
    (modo!=='balance'||equilibrado(elegidos))
   if(--presupuesto<0)return false
   const faltan=megas-n,libre=i>=porFijo.length
   const lista=libre?admitidos:porFijo[i]
   const necesita=libre&&!ok, exigeMega=libre&&faltan>0&&!necesita
   const aptos=lista.filter(x=>!usados.has(especie(x))&&(!x.i||!objetos.has(x.i))&&
    (!x.mega||n<(megas<0?2:megas))&&(!necesita||plan(x,modo))&&
    (!exigeMega||x.mega)&&(faltan<6-i||x.mega))
   // Sesgo suave hacia los sets de uso frecuente, con variedad entre intentos.
   while(aptos.length&&presupuesto>0){
    const j=Math.floor(azar()**2*aptos.length),x=aptos.splice(j,1)[0]
    usados.add(especie(x));objetos.add(x.i);elegidos.push(x)
    if(busca(i+1,n+Number(!!x.mega),ok||plan(x,modo)))return true
    elegidos.pop();usados.delete(especie(x));objetos.delete(x.i)
   }
   return false
  }
  if(busca(0,0,!modo)){
   const clave=comparar?claveSeis(elegidos):elegidos.map(x=>JSON.stringify(x.x)).sort().join('|')
   if(!vistos.has(clave)){vistos.add(clave);equipos.push(elegidos)}
  }
  if(fijos.length===6&&fijos.every(f=>f.x))break
 }
 return equipos
}

// En equilibrio exigimos daño de ambos tipos y al menos una herramienta de apoyo.
const apoyo=['tailwind','trickroom','fakeout','followme','ragepowder','helpinghand','icywind','reflect','lightscreen','willowisp','thunderwave','snarl','partingshot','auroraveil']
function equilibrado(e){
 return e.some(x=>x.fisico)&&e.some(x=>x.especial)&&
  e.some(x=>x.a==='intimidate'||x.m.some(m=>apoyo.includes(m)))
}

function afinidad(e,modo){
 if(modo==='trickroom')return e.filter(x=>(x.mega||x).v[5]<=85).length
 if(modo==='tailwind')return e.filter(x=>x.m.includes('tailwind')||(x.mega||x).v[5]>=90).length
 if(modo==='balance')return new Set(e.flatMap(x=>x.t)).size/2
 if(!modo)return 0
 const tipo={rain:'Water',sun:'Fire',sand:'Rock',snow:'Ice'}[modo]
 return e.reduce((n,x)=>n+(rapidez[(x.mega||x).a]===modo?3:x.t.includes(tipo)?1:0),0)
}

function finalistas(lista,modo,cantidad,variedad=1){
 const salida=[]
 while(salida.length<cantidad){
  let mejor,valor=-Infinity
  for(const {grupo,puntos} of lista){
   if(salida.includes(grupo))continue
   const comunes=Math.max(0,...salida.map(e=>grupo.filter(x=>e.some(y=>especie(x)===especie(y))).length))
   const nota=puntos+.065*afinidad(grupo,modo)-variedad*(.12*comunes+(comunes>4?2:0))
   if(nota>valor){valor=nota;mejor=grupo}
  }
  salida.push(mejor)
 }
 return salida
}

function simulador({tabla,movs,inmunes}){
 const factor=(t,y)=>inmunes[y.a]===t?0:y.t.reduce((v,k)=>v*tabla[t][k],1)
 function dano(x,y,k,campo,doble){
  const m=movs[k],p=m.c==='P',t=m.t
  let potencia=m.p
  if(k==='eruption'||k==='waterspout')potencia=150*x.ps/x.v[0]
  if(k==='facade'&&x.quemado)potencia*=2
  if(k==='bodypress')potencia*=x.v[2]/x.v[1]
  if(k==='acrobatics'&&!x.i)potencia*=2
  if(k==='knockoff'&&y.i&&!y.mega)potencia*=1.5
  if(!potencia||m.c==='-')return 0
  let a=x.v[p?1:3]*(p?x.at||1:x.ae||1),d=y.v[p||k==='psyshock'?2:4]*(p?y.df||1:y.de||1)
  if(p?y.fis:y.esp)d*=1.5
  if(p&&x.lento)a*=.5
  if(p&&x.baja&&!['clearbody','innerfocus','defiant'].includes(x.a))a*=2/3
  if(p&&['hugepower','purepower'].includes(x.a))a*=2
  if(p&&x.quemado)a*=.5
  if(p&&x.i==='choiceband'||!p&&x.i==='choicespecs')a*=1.5
  if(!p&&y.i==='assaultvest'||!p&&campo==='sand'&&y.t.includes('Rock')||p&&campo==='snow'&&y.t.includes('Ice'))d*=1.5
  let f=factor(t,y)*(x.t.includes(t)?x.a==='adaptability'?2:1.5:1)
  if(m.g&&doble)f*=.75
  if(x.i==='lifeorb')f*=1.3
  if(t==='Water'||t==='Fire'){
   if(campo==='rain')f*=t==='Water'?1.5:.5
   if(campo==='sun')f*=t==='Fire'?1.5:.5
  }
  if(y.a==='multiscale'&&y.ps===y.v[0])f*=.5
  return Math.floor((Math.floor(22*potencia*a/d/50)+2)*f)
 }
 function cuatro(equipo,rival,azar){
  const orden=equipo.map((x,j)=>{
   const m=x.mega?{...x,...x.mega}:x
   let valor=0
   for(const y of rival){
    let mejor=0
    for(const k of x.m)mejor=Math.max(mejor,dano(m,y,k,'',true)/y.v[0])
    valor+=Math.min(1.3,mejor)
   }
   const abre=plan(m,'trickroom')||plan(m,'tailwind')||clima[m.a]||m.a==='intimidate'||m.m.includes('fakeout')
   return {j,valor:valor/6+(abre?.34:0)+azar()*.45}
  }).sort((a,b)=>b.valor-a.valor)
  return orden.slice(0,4).map(o=>o.j)
 }
 function juega(A,B,ia,ib,azar,registro){
  const equipos=[A,B].map((e,l)=>(l?ib:ia).map(j=>({...e[j],j,l,ps:e[j].v[0],nuevo:true})))
  const luz=[0,0],reflejo=[0,0]
  const mega=[false,false],viento=[0,0],vivos=l=>equipos[l].filter(x=>x.ps>0),activos=l=>vivos(l).slice(0,2)
  let sala=0,campo='',fin=0
  for(let turno=1;turno<=14;turno++){
   const lados=[activos(0),activos(1)]
   if(!lados[0].length||!lados[1].length)break
   const enCampo=lados.flat()
   if(turno>fin)campo=''
   for(const x of enCampo){
    x.cubre=x.frena=false
    x.esp=luz[x.l]>=turno;x.fis=reflejo[x.l]>=turno
    if(x.nuevo)x.entrada=turno
    x.lento=x.a==='slowstart'&&turno-x.entrada<5
    if(!x.nuevo)continue
    const entra=a=>{
     if(clima[a]){campo=clima[a];fin=turno+4}
     if(a==='intimidate')for(const y of lados[1-x.l])y.baja=true
    }
    entra(x.a)
    if(x.mega&&!mega[x.l]){mega[x.l]=true;Object.assign(x,x.mega);entra(x.a)}
   }
   const velocidad=x=>x.v[5]*(x.lento?.5:1)*(x.rap||1)*(viento[x.l]>=turno?2:1)*(x.i==='choicescarf'?1.5:1)*
    (rapidez[x.a]===campo?2:1)*(x.paralizado?.5:1)
   const orden=enCampo.map(x=>{
    const riv=lados[1-x.l]
    let mejor=-1,k='',y=riv[0]
    for(const m of x.m){
     if(!m||x.elegido&&x.elegido!==m||m==='fakeout'&&!x.nuevo)continue
     for(const z of riv){
      const golpe=dano(x,z,m,campo,riv.length>1)
      let puntos=Math.min(1,golpe/z.ps)*(movs[m].q||100)/100+(golpe>=z.ps?.3:0)
      if(movs[m].g&&riv.length>1)puntos*=1.45
      if(m==='fakeout'&&golpe>0&&z.a!=='innerfocus')puntos+=.76
      if(m==='trickroom'&&sala<turno&&velocidad(x)<velocidad(z)||
         m==='tailwind'&&viento[x.l]<turno||clima[m]&&clima[m]!==campo)puntos=1.35
      if(m==='reflect'&&!x.fis&&riv.some(o=>o.fisico)||m==='lightscreen'&&!x.esp&&riv.some(o=>o.especial)||m==='auroraveil'&&campo==='snow'&&!x.esp)puntos=1.15
      if(boosts.includes(m)&&!x.subio&&x.ps>x.v[0]*.7)puntos=1.05
      if(cura.includes(m)&&x.ps<x.v[0]*.51)puntos=1.12
      if(m==='leechseed'&&!z.drenado&&!z.t.includes('Grass')||m==='toxic'&&!z.toxico&&!z.quemado&&!z.paralizado&&!z.t.some(t=>['Poison','Steel'].includes(t)))puntos=.72
      if(protecciones.includes(m)&&!x.protegio&&azar()<.08)puntos=1.5
      if(m==='willowisp'&&!z.quemado&&z.v[1]>z.v[3]&&!z.t.includes('Fire')||
         m==='thunderwave'&&!z.paralizado&&factor('Electric',z)&&!z.t.includes('Electric'))puntos=.65
      puntos*=.85+azar()*.3
      if(puntos>mejor){mejor=puntos;k=m;y=z}
     }
    }
    return {x,k,y,prioridad:(movs[k]?.r||0)+(x.a==='prankster'&&movs[k]?.c==='-'?1:0),vel:velocidad(x)*(sala>=turno?-1:1)+azar()}
   }).sort((a,b)=>b.prioridad-a.prioridad||b.vel-a.vel)
   for(const {x,y,k} of orden){
    x.nuevo=x.protegio=false
    if(!k||x.ps<=0||x.frena||x.paralizado&&azar()<.25)continue
    if(x.i.startsWith('choice'))x.elegido=k
    if(protecciones.includes(k)){x.cubre=x.protegio=true;continue}
    if(k==='reflect'||k==='lightscreen'||k==='auroraveil'&&campo==='snow'){
     const fin=turno+(x.i==='lightclay'?7:4)
     if(k!=='reflect')luz[x.l]=fin
     if(k!=='lightscreen')reflejo[x.l]=fin
     for(const z of lados[x.l]){z.esp=luz[x.l]>=turno;z.fis=reflejo[x.l]>=turno}
     continue
    }
    if(boosts.includes(k)){
     if(x.subio)continue
     x.subio=true
     if(['swordsdance','dragondance','bulkup','bellydrum','shellsmash','curse','coil','workup'].includes(k))x.at=['swordsdance','shellsmash'].includes(k)?2:1.5
     if(['calmmind','quiverdance','nastyplot','shellsmash','workup'].includes(k))x.ae=['nastyplot','shellsmash'].includes(k)?2:1.5
     if(['irondefense','bulkup','curse','coil'].includes(k))x.df=k==='irondefense'?2:1.5
     if(['calmmind','quiverdance'].includes(k))x.de=1.5
     if(['dragondance','agility','quiverdance','shellsmash'].includes(k))x.rap=k==='agility'||k==='shellsmash'?2:1.5
     if(k==='bellydrum'&&x.ps>x.v[0]/2){x.ps-=Math.floor(x.v[0]/2);x.at=4}
     if(k==='shellsmash')x.df=x.de=2/3
     continue
    }
    if(cura.includes(k)){x.ps=Math.min(x.v[0],x.ps+Math.floor(x.v[0]/(k==='lifedew'?4:2)));continue}
    if(k==='tailwind'){viento[x.l]=turno+3;continue}
    if(k==='trickroom'){sala=sala>=turno?0:turno+4;continue}
    if(clima[k]){campo=clima[k];fin=turno+4;continue}
    const riv=lados[1-x.l].filter(z=>z.ps>0),m=movs[k]
    let acierto=false
    for(const z of m.g?riv:[y.ps>0?y:riv[0]]){
     if(!z||z.cubre||azar()*100>(m.q||100))continue
     if(k==='leechseed'&&!z.t.includes('Grass'))z.drenado=x
     if(k==='toxic'&&!z.toxico&&!z.quemado&&!z.paralizado&&!z.t.some(t=>['Poison','Steel'].includes(t)))z.toxico=1
     if(k==='saltcure')z.sal=true
     if(k==='willowisp'&&!z.toxico&&!z.t.includes('Fire'))z.quemado=true
     if(k==='thunderwave'&&!z.toxico&&factor('Electric',z)&&!z.t.includes('Electric'))z.paralizado=true
     let golpe=Math.floor(dano(x,z,k,campo,riv.length>1)*(.85+.15*azar()))
     if(!golpe)continue
     acierto=true
     if(k==='fakeout'&&z.a!=='innerfocus'&&z.i!=='covertcloak')z.frena=true
     if(z.ps===z.v[0]&&(z.i==='focussash'||z.a==='sturdy'))golpe=Math.min(golpe,z.ps-1)
     if(['icywind','electroweb','bulldoze'].includes(k)&&!['clearbody','whitesmoke'].includes(z.a)&&z.i!=='covertcloak')z.rap=Math.max(.25,(z.rap||1)*2/3)
     z.ps-=golpe
     if(z.ps>0&&z.ps<=z.v[0]/2&&z.i==='sitrusberry'){z.ps+=Math.floor(z.v[0]/4);z.i=''}
     if(z.ps<=0&&x.l&&registro)registro.push([x.j,z.j,k])
    }
    if(acierto&&x.i==='lifeorb')x.ps-=Math.floor(x.v[0]/10)
   }
   for(const x of enCampo)if(x.ps>0){
    const base=x.v[0]
    if(x.i==='leftovers')x.ps=Math.min(base,x.ps+Math.floor(base/16))
    if(x.quemado)x.ps-=Math.floor(base/16)
    if(x.toxico)x.ps-=Math.floor(base*x.toxico++/16)
    if(x.sal)x.ps-=Math.floor(base/(x.t.some(t=>['Water','Steel'].includes(t))?4:8))
    if(x.drenado){
     const n=Math.floor(base/8),y=x.drenado
     x.ps-=n
     if(y.ps>0)y.ps=Math.min(y.v[0],y.ps+n)
    }
   }
  }
  const puntos=l=>vivos(l).reduce((n,x)=>n+1+x.ps/x.v[0]/5,0)
  return Math.sign(puntos(0)-puntos(1))
 }
 return {cuatro,juega}
}

export async function simular(datos,avisa=()=>{},ceder=async()=>{}){
 const {rivales,semilla,prefs={}}=datos
 const cantidad=datos.comparar?prefs.cantidad||3:1
 let ligera=datos.ligera
 if(!rivales.length)throw Error('sinDatos')
 const azar=generador(semilla),{cuatro,juega}=simulador(datos)
 const lista=propuestas(datos,azar,ligera?8:28)
 if(datos.comparar&&lista.length<cantidad)throw Error('faltan')
 if(!lista.length)throw Error('imposible')
 const sorteo=generador(semilla^0x2901)
 const orden=rivales.map((r,j)=>({j,v:sorteo()})).sort((a,b)=>a.v-b.v).map(o=>o.j)
 const n=Math.min(orden.length,ligera?8:24),pruebas=ligera?2:4
 const corte=orden.length>=28?24:0
 const evaluados=[]
 let total=0
 const inicio=performance.now()
 if(lista.length===1)evaluados.push({grupo:lista[0],puntos:0})
 else for(const [i,grupo] of lista.entries()){
  let puntos=0
  // En la guía se prueban variantes antes de medir la selección con sets comunes.
  const ensayo=grupo.slice()
  if(prefs.guia&&prefs.mezcla){
   let cupo=prefs.mezcla===1?1:3
   for(const [j,x] of grupo.entries()){
    if(!cupo)break
    const y=datos.opciones.find(y=>y.extra&&y.s===x.s&&y.i===x.i)
    if(!y)continue
    ensayo[j]=y
    if(valida(ensayo,datos))cupo--
    else ensayo[j]=x
   }
  }
  for(let j=0;j<n;j++){
   const rival=rivales[orden[j]].m
   for(let p=0;p<pruebas;p++){
    const equipo=p%2?ensayo:grupo
    puntos+=juega(equipo,rival,cuatro(equipo,rival,azar),cuatro(rival,equipo,azar),azar)
    total++
   }
  }
  evaluados.push({grupo,puntos:puntos/(n*pruebas)})
  avisa(Math.round(72*(i+1)/lista.length),ligera)
  await ceder()
  if(!ligera&&performance.now()-inicio>2300&&(!datos.comparar||i>=cantidad-1)){ligera=true;break}
 }
 const equipos=datos.comparar?finalistas(evaluados,datos.modo,cantidad,prefs.variedad):
  [evaluados.sort((a,b)=>b.puntos-a.puntos)[0].grupo]
 const resultados=[]
 for(const [j,equipo] of equipos.entries()){
  const progreso=n=>avisa(72+Math.round(28*(j+n)/equipos.length),ligera)
  resultados.push(await medir(equipo,progreso))
 }
 return datos.comparar?resultados:resultados[0]

 async function medir(equipo,progreso){
  // No se publica la tasa del mejor intento. Se vuelve a medir desde cero.
  const prueba=generador(semilla^0x732f)
  const limite=Math.min(orden.length-corte,ligera?12:48)
  let cuantos=limite
  if(prefs.combates)while(prefs.combates%cuantos)cuantos--
  const indices=orden.slice(corte,corte+cuantos)
  const rondas=prefs.combates?prefs.combates/cuantos:ligera?8:16,cuenta=new Map(),cruces=[]
  let victorias=0,empates=0
  for(const [i,indice] of indices.entries()){
   const {m,id}=rivales[indice],golpes=new Map(),parejas=new Map()
   let gana=0,tablas=0
   for(let p=0;p<rondas;p++){
    if(p&&p%64===0){progreso((i+p/rondas)/indices.length);await ceder()}
    const a=cuatro(equipo,m,prueba),b=cuatro(m,equipo,prueba),ko=[]
    const r=juega(equipo,m,a,b,prueba,ko)
    if(r>0)gana++
    if(!r)tablas++
    if(r<0)for(const g of ko){const k=g.join('|');golpes.set(k,(golpes.get(k)||0)+1)}
    const clave=[...a.slice(0,2).sort(),...a.slice(2).sort()].join('')
    for(const mapa of [cuenta,parejas])mapa.set(clave,(mapa.get(clave)||0)+(r>0?3:1))
   }
   const primero=mapa=>[...mapa].sort((a,b)=>b[1]-a[1])[0]?.[0]
   const golpe=primero(golpes)
   cruces.push({id,gana,tablas,ko:golpe?.split('|'),cuatro:primero(parejas)})
   victorias+=gana;empates+=tablas
   if(i%3===0){progreso((i+1)/indices.length);await ceder()}
  }
  const duros=cruces.filter(x=>x.ko).sort((a,b)=>a.gana-b.gana||a.tablas-b.tablas).slice(0,3)
  const partidas=rondas*indices.length
  return {clave:claveSeis(equipo),cruces,pruebas:equipo.filter(x=>x.extra).map(x=>x.s),equipo:equipo.map(x=>x.x),ligera,partidas,victorias,empates,total:total+partidas,rondas,duros,
   seleccion:[...cuenta].sort((a,b)=>b[1]-a[1])[0][0],semilla}
 }
}

if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
 self.onmessage=async e=>{
  try{const resultado=await simular(e.data,(avance,ligera)=>postMessage({avance,ligera}));postMessage({resultado})}
  catch(err){postMessage({error:err.message})}
 }
}
