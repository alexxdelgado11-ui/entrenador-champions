
// La fecha y la regulación se validan también si la pestaña se quedó abierta.
let ultima
function muestra(K){
 const {M,ciclo,P}=K
 const base=K.muestra(),hoy=Date.now()
 if(hoy>=ciclo.fin)return {filas:[],total:0,rivales:[],dobles:[]}
 // MetaVista sustituye la lista al actualizarse. No repetimos el recuento al volver de Daño.
 if(ultima?.base===base&&ultima.reg===M.reg&&ultima.ciclo===ciclo)return ultima.datos
 const filas=base.filter(({e})=>!e.arch&&e.regulacion===M.reg&&ciclo.actual(e))
 const dobles=new Map(),uso=new Map(),sets=new Map()
 let total=0
 const suma=(map,k)=>map.set(k,(map.get(k)||0)+1)
 for(const {e,miembros} of filas){
  const tipos=new Set()
  miembros.forEach((m,i)=>{
   const t=P[m.mega||m.s]?.t
   if(t?.length===2)tipos.add([...t].sort().join('/'))
   suma(uso,m.s)
   if(!m.item||!m.habilidad||!m.naturaleza||!m.puntos||m.movimientos.length!==4)return
   if(!sets.has(m.s))sets.set(m.s,new Map())
   const grupo=sets.get(m.s),id=[m.item,m.habilidad,m.naturaleza,m.puntos,...[...m.movimientos].sort()].join('|')
   if(!grupo.has(id))grupo.set(id,{x:e.m[i],n:0})
   grupo.get(id).n++
   total++
  })
  for(const k of tipos)suma(dobles,k)
 }
 // Meta ordena de más reciente a más antiguo. En un empate gana el más reciente.
 const rivales=Array.from(sets,([s,g])=>({y:K.limpio([...g.values()].sort((a,b)=>b.n-a.n)[0].x),n:uso.get(s)}))
 const datos={filas,total,rivales,dobles:[...dobles].sort((a,b)=>b[1]-a[1]).slice(0,30)}
 ultima={base,reg:M.reg,ciclo,datos}
 return datos
}
function defensa(tipo,x,K){
 const h=K.ha(x),i=x.i,t=K.forma(x).t
 if(tipo==='Ground'&&i==='ironball')return K.eff(tipo,t.filter(y=>y!=='Flying'))
 if(K.INM[h]===tipo||tipo==='Ground'&&i==='airballoon'||tipo==='Fire'&&h==='wellbakedbody')return 0
 let v=K.eff(tipo,t)
 if(h==='wonderguard'&&v<=1)return 0
 if(h==='thickfat'&&['Ice','Fire'].includes(tipo)||['heatproof','waterbubble'].includes(h)&&tipo==='Fire'||h==='purifyingsalt'&&tipo==='Ghost')v/=2
 if(h==='dryskin'&&tipo==='Fire')v*=1.25
 if(v>1&&['filter','solidrock','prismarmor'].includes(h))v*=.75
 return v
}
function cobertura(mons,tipos,K){
 return tipos.map(([nombre,n])=>{
  const t=nombre.split('/')
  return {t,n,v:Math.max(-1,...mons.map(x=>K.eficacia(x,{t},K)))}
 })
}
function* riesgos(mons,datos,K){
 const mejor=(a,d)=>{
  const f={A:K.lado(),B:K.lado(),w:'',t:''}
  return a.m.map(k=>K.golpe(a,d,k,f)).filter(Boolean).sort((a,b)=>b.hi-a.hi||b.lo-a.lo)[0]
 }
 const riesgo=g=>Math.min(100,g?.hi||0)
 for(const {y,n} of datos.rivales){
  const cruces=mons.map(x=>{
   const a=mejor(x,y),b=mejor(y,x)
   const ventaja=(K.D.moves[a?.k]?.r||0)-(K.D.moves[b?.k]?.r||0)||K.velo(x,{},K.lado())-K.velo(y,{},K.lado())
   const responde=a?.hi>=50&&(b?.hi<100||!b||ventaja>0)
   return {x,a,b,riesgo:riesgo(b)-riesgo(a)*.5-(responde?35:0)}
  }).sort((a,b)=>b.riesgo-a.riesgo)
  // El uso desempata cruces parecidos sin ocultar a un rival menos frecuente.
  const valor=cruces.reduce((n,c)=>n+c.riesgo,0)/mons.length+20*n/datos.filas.length
  yield {y,n,cruces,valor}
 }
}
const primeras=lista=>lista.sort((a,b)=>b.valor-a.valor||b.n-a.n).slice(0,30)
function amenazas(mons,datos,K){
 return primeras([...riesgos(mons,datos,K)])
}
// Ceder el hilo permite desplazarse o abandonar la vista durante el cálculo.
export async function amenazasPorLotes(mons,datos,K,activa){
 const lista=[]
 let inicio=performance.now()
 for(const r of riesgos(mons,datos,K)){
  lista.push(r)
  if(performance.now()-inicio<12)continue
  await new Promise(ok=>setTimeout(ok,0))
  if(!activa())return null
  inicio=performance.now()
 }
 return primeras(lista)
}
function panel(mons){
 return {mons,grado:0,clima:'',tw:false,par:false,elec:false,un:false,ab:false,pan:mons.map(x=>x.i==='choicescarf')}
}
// El simulador conserva la selección individual al activar y desactivar todo el panel.
export function alternarPanuelos(p,permite){
 if(p.panAntes){
  p.pan=p.panAntes
  delete p.panAntes
 }else{
  p.panAntes=p.pan
  p.pan=p.mons.map(permite)
 }
}
function orden(paneles,raro,K){
 const filas=paneles.flatMap((p,lado)=>p.mons.map((x,i)=>{
  const q=K.lado()
  q.bo[5]=p.grado
  Object.assign(q,{tw:p.tw,st:p.par?'par':'',un:p.un,ab:p.ab})
  const mon=p.pan[i]?{...x,i:'choicescarf'}:x.i==='choicescarf'?{...x,i:''}:x
  const v=K.velo(mon,{w:p.clima,t:p.elec?'Electric':''},q)
  return {x,i,lado,v}
 })).sort((a,b)=>raro?a.v-b.v:b.v-a.v)
 return filas.map(o=>({...o,puesto:filas.findIndex(a=>a.v===o.v)+1,empate:filas.some(a=>a!==o&&a.v===o.v)}))
}
export {muestra,defensa,cobertura,amenazas,panel,orden}
