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

export function propuestas({fijos,opciones,excluir,megas,modo,comparar,anteriores=[]},azar,limite){
 const vetados=new Set(excluir.map(s=>especie({s})))
 const disponibles=opciones.filter(x=>!vetados.has(especie(x)))
 const porFijo=fijos.map(f=>f.x?[f]:disponibles.filter(x=>x.s===f.s))
 const admitidos=disponibles.filter(x=>!fijos.some(f=>especie(f)===especie(x)))
 if(fijos.some(f=>vetados.has(especie(f)))||porFijo.some(l=>!l.length))return []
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

function finalistas(lista,modo){
 const salida=[]
 while(salida.length<3){
  let mejor,valor=-Infinity
  for(const {grupo,puntos} of lista){
   if(salida.includes(grupo))continue
   const comunes=Math.max(0,...salida.map(e=>grupo.filter(x=>e.some(y=>especie(x)===especie(y))).length))
   const nota=puntos+.065*afinidad(grupo,modo)-.12*comunes-(comunes>4?2:0)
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
  let a=x.v[p?1:3],d=y.v[p||k==='psyshock'?2:4]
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
  const mega=[false,false],viento=[0,0],vivos=l=>equipos[l].filter(x=>x.ps>0),activos=l=>vivos(l).slice(0,2)
  let sala=0,campo='',fin=0
  for(let turno=1;turno<=14;turno++){
   const lados=[activos(0),activos(1)]
   if(!lados[0].length||!lados[1].length)break
   const enCampo=lados.flat()
   if(turno>fin)campo=''
   for(const x of enCampo){
    x.cubre=x.frena=false
    if(!x.nuevo)continue
    const entra=a=>{
     if(clima[a]){campo=clima[a];fin=turno+4}
     if(a==='intimidate')for(const y of lados[1-x.l])y.baja=true
    }
    entra(x.a)
    if(x.mega&&!mega[x.l]){mega[x.l]=true;Object.assign(x,x.mega);entra(x.a)}
   }
   const velocidad=x=>x.v[5]*(viento[x.l]>=turno?2:1)*(x.i==='choicescarf'?1.5:1)*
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
    if(k==='tailwind'){viento[x.l]=turno+3;continue}
    if(k==='trickroom'){sala=sala>=turno?0:turno+4;continue}
    if(clima[k]){campo=clima[k];fin=turno+4;continue}
    const riv=lados[1-x.l].filter(z=>z.ps>0),m=movs[k]
    let acierto=false
    for(const z of m.g?riv:[y.ps>0?y:riv[0]]){
     if(!z||z.cubre||azar()*100>(m.q||100))continue
     if(k==='willowisp'&&!z.t.includes('Fire'))z.quemado=true
     if(k==='thunderwave'&&factor('Electric',z)&&!z.t.includes('Electric'))z.paralizado=true
     let golpe=Math.floor(dano(x,z,k,campo,riv.length>1)*(.85+.15*azar()))
     if(!golpe)continue
     acierto=true
     if(k==='fakeout'&&z.a!=='innerfocus'&&z.i!=='covertcloak')z.frena=true
     if(z.ps===z.v[0]&&(z.i==='focussash'||z.a==='sturdy'))golpe=Math.min(golpe,z.ps-1)
     z.ps-=golpe
     if(z.ps>0&&z.ps<=z.v[0]/2&&z.i==='sitrusberry'){z.ps+=Math.floor(z.v[0]/4);z.i=''}
     if(z.ps<=0&&x.l&&registro)registro.push([x.j,z.j,k])
    }
    if(acierto&&x.i==='lifeorb')x.ps-=Math.floor(x.v[0]/10)
   }
   for(const x of enCampo)if(x.ps>0&&x.quemado)x.ps-=Math.floor(x.v[0]/16)
  }
  const puntos=l=>vivos(l).reduce((n,x)=>n+1+x.ps/x.v[0]/5,0)
  return Math.sign(puntos(0)-puntos(1))
 }
 return {cuatro,juega}
}

export async function simular(datos,avisa=()=>{},ceder=async()=>{}){
 const {rivales,semilla}=datos
 let ligera=datos.ligera
 if(!rivales.length)throw Error('sinDatos')
 const azar=generador(semilla),{cuatro,juega}=simulador(datos)
 const lista=propuestas(datos,azar,ligera?8:28)
 if(datos.comparar&&lista.length<3)throw Error('faltan')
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
  for(let j=0;j<n;j++){
   const rival=rivales[orden[j]].m
   for(let p=0;p<pruebas;p++){
    puntos+=juega(grupo,rival,cuatro(grupo,rival,azar),cuatro(rival,grupo,azar),azar)
    total++
   }
  }
  evaluados.push({grupo,puntos:puntos/(n*pruebas)})
  avisa(Math.round(72*(i+1)/lista.length),ligera)
  await ceder()
  if(!ligera&&performance.now()-inicio>2300&&(!datos.comparar||i>=2)){ligera=true;break}
 }
 const equipos=datos.comparar?finalistas(evaluados,datos.modo):
  [evaluados.sort((a,b)=>b.puntos-a.puntos)[0].grupo]
 const resultados=[]
 for(const [j,equipo] of equipos.entries()){
  const progreso=n=>avisa(72+Math.round(28*(j+n)/equipos.length),ligera)
  resultados.push(await medir(equipo,progreso))
 }
 return datos.comparar?resultados:resultados[0]

 async function medir(equipo,progreso){
  // No se publica la tasa del mejor intento. Se vuelve a medir desde cero.
  const prueba=generador(semilla^0x732f),indices=orden.slice(corte,corte+(ligera?12:48))
  const rondas=ligera?8:16,cuenta=new Map(),cruces=[]
  let victorias=0,empates=0
  for(const [i,indice] of indices.entries()){
   const {m,id}=rivales[indice],golpes=new Map(),parejas=new Map()
   let gana=0,tablas=0
   for(let p=0;p<rondas;p++){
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
  return {clave:claveSeis(equipo),cruces,equipo:equipo.map(x=>x.x),ligera,partidas,victorias,empates,total:total+partidas,rondas,duros,
   seleccion:[...cuenta].sort((a,b)=>b[1]-a[1])[0][0],semilla}
 }
}

if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
 self.onmessage=async e=>{
  try{const resultado=await simular(e.data,(avance,ligera)=>postMessage({avance,ligera}));postMessage({resultado})}
  catch(err){postMessage({error:err.message})}
 }
}
