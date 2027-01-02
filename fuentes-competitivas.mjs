import {exclusivas} from './eventos-fuentes.mjs'
const origen='https://raw.githubusercontent.com/alexxdelgado11-ui/entrenador-champions/estado-fuentes/'
const cache=new Map()
async function leer(url){
 const r=await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error('HTTP '+r.status)
 return r.json()
}
export function datos(k='indice'){
 if(!/^(indice|[0-9a-f]{20})$/.test(k))throw Error('Clave no válida')
 const c=cache.get(k)
 if(c&&c.fin>Date.now())return c.p
 // El índice cambia en cada publicación. Los bloques por hash son inmutables.
 const minuto=k==='indice'?'?minuto='+Math.floor(Date.now()/60000):''
 const p=leer(origen+k+'.json'+minuto).catch(e=>{cache.delete(k);throw e})
 cache.set(k,{p,fin:k==='indice'?Date.now()+60000:Infinity})
 return p
}
const palabras={
 es:'Torneos|Clasificado|Número de combates desconocido|equipos|combates|Uso|Por puesto|Comunidad|Más|Hora local|Próximos torneos|Todos los países|Ganador ×4, puestos 2–4 ×3, 5–8 ×2 y resto ×1. Media ponderación si falta la hoja.|Fuente|Reintentar|Repeticiones',
 en:'Tournaments|Ranked|Battle count unavailable|teams|battles|Usage|By placement|Community|More|Local time|Upcoming tournaments|All countries|Winner ×4, places 2–4 ×3, 5–8 ×2 and others ×1. Half weight for partial sheets.|Source|Retry|Replays',
 fr:'Tournois|Classé|Nombre de combats inconnu|équipes|combats|Utilisation|Par place|Communauté|Plus|Heure locale|Tournois à venir|Tous les pays|Vainqueur ×4, places 2–4 ×3, 5–8 ×2, autres ×1. Poids réduit de moitié si la fiche est incomplète.|Source|Réessayer|Replays',
 de:'Turniere|Rangliste|Kampfzahl unbekannt|Teams|Kämpfe|Nutzung|Nach Platz|Community|Mehr|Ortszeit|Kommende Turniere|Alle Länder|Sieger ×4, Plätze 2–4 ×3, 5–8 ×2, übrige ×1. Halbes Gewicht bei unvollständiger Liste.|Quelle|Erneut versuchen|Wiederholungen',
 it:'Tornei|Classificata|Numero di lotte non disponibile|squadre|lotte|Uso|Per piazzamento|Community|Altro|Ora locale|Prossimi tornei|Tutti i paesi|Vincitore ×4, posti 2–4 ×3, 5–8 ×2, altri ×1. Peso dimezzato per schede parziali.|Fonte|Riprova|Replay',
 pt:'Torneios|Ranqueada|Número de batalhas indisponível|equipes|batalhas|Uso|Por posição|Comunidade|Mais|Hora local|Próximos torneios|Todos os países|Vencedor ×4, posições 2–4 ×3, 5–8 ×2, demais ×1. Metade do peso para fichas parciais.|Fonte|Tentar de novo|Replays',
 ja:'大会|ランクバトル|対戦数非公開|チーム|試合|使用率|順位別|コミュニティ|もっと見る|現地時間|開催予定の大会|すべての国|優勝 ×4、2～4位 ×3、5～8位 ×2、その他 ×1。情報不足の場合は半分。|出典|再試行|リプレイ',
 ko:'대회|랭크배틀|배틀 수 비공개|팀|경기|사용률|순위별|커뮤니티|더 보기|현지 시간|예정된 대회|모든 국가|우승 ×4, 2~4위 ×3, 5~8위 ×2, 나머지 ×1. 정보가 부족하면 절반 적용.|출처|다시 시도|리플레이',
 zh:'賽事|級別對戰|未公開對戰數|支隊伍|場對戰|使用率|按名次|社群|更多|當地時間|即將舉行的賽事|所有國家|冠軍 ×4，第 2–4 名 ×3，第 5–8 名 ×2，其餘 ×1。資料不全時權重減半。|來源|重試|重播'
}
const txt=()=> (palabras[document.documentElement.lang.split('-')[0]]||palabras.es).split('|')
const el=(tag,text,clase)=>{
 const n=document.createElement(tag)
 if(text!=null)n.textContent=text
 if(clase)n.className=clase
 return n
}
const boton=(t,fn,on)=>{
 const b=el('button',t)
 b.onclick=e=>{e.stopPropagation();fn()}
 if(on!==undefined)b.setAttribute('aria-pressed',String(on))
 return b
}
const link=(s,url)=>{
 const a=el('a',s)
 if(/^https:\/\//.test(url)){a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
 return a
}
const key=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
const num=n=>n.toLocaleString(document.documentElement.lang)
export function regulaciones(i){return [i.reg,...Object.keys(i.regs).filter(r=>r!==i.reg).sort().reverse()]}
export async function estadisticas(ancla,api,meta){
 const {M,nom,D,NT,ver}=api,t=txt()
 const cont=ancla.parentNode
 if(!cont)return
 const otros=[...cont.children].filter(x=>x!==ancla)
 const {formatoUso}=await import('./formato-uso.mjs?v=2')
 if(!ancla.isConnected)return
 formatoUso(ancla,api,datos,{el,boton,link,leer,key,num})
 let i=await datos()
 if(!ancla.isConnected||M.reg!==i.reg)return
 if(meta)ancla.parentNode.append(ancla)
 // El selector sigue disponible al consultar regulaciones anteriores.
 let periodo='semana',r=i.reg,fuente=meta?'meta':i.regs[r].juego?'juego':'meta',turno=0
 const iniciales=otros.map(x=>({oculto:x.hidden,display:x.style.display,prioridad:x.style.getPropertyPriority('display')}))
 const caja=el('section',null,'box')
 caja.setAttribute('data-nt','')
 async function pinta(){
  const p=i.regs[r],id=++turno
  if(!p[fuente])fuente=p.meta?'meta':p.juego?'juego':'smogon'
  const total=await datos(p[fuente])
  const f=fuente==='meta'&&periodo==='semana'&&total.semana||total
  if(id!==turno||!ancla.isConnected)return
  const juego=fuente==='juego',tor=fuente==='meta'
  const barra=el('div',null,'row'),tabs=el('div',null,'row')
  for(const reg of regulaciones(i))barra.append(boton(reg,()=>{r=reg;actualiza()},r===reg))
  for(const [k,s] of [['meta',t[0]],['juego',t[1]],['smogon',meta?t[5]+' · Bo1':'Showdown']])if(p[k])tabs.append(boton(s,()=>{fuente=k;actualiza()},fuente===k))
  const titulo=el('h2',meta?'Meta · '+r:t[5]+' · '+r)
  let datosFuente=el('small')
  const lenguaje=document.documentElement.lang
  const etiqueta=MetaIdioma(({pt:'pt-BR',zh:'zh-TW'})[lenguaje.split('-')[0]]||lenguaje.split('-')[0])
  const muestra=x=>x.desde+' – '+x.fecha+' · '+num(x.n)+' '+t[3]
  const fuentes=x=>{
   const linea=el('small')
   linea.append(muestra(x))
   for(const a of x.fuentes||[{fuente:x.fuente,n:x.n,desde:x.desde,fecha:x.fecha}]){
    const vr=a.fuente==='Victory Road'
    const texto=meta?(vr?etiqueta.resultados:etiqueta.online):a.fuente
    linea.append(a.n===x.n?' · ':el('br'),link(texto,vr?'https://victoryroad.pro/':'https://play.limitlesstcg.com/tournaments/completed?game=VGC'),a.n===x.n?'':' · '+num(a.n)+' · '+a.desde+' – '+a.fecha)
   }
   return linea
  }
  if(tor){
   if(total.semana){
    for(const [k,l] of [['semana','7 '+({es:'días',en:'days',de:'Tage',fr:'jours',pt:'dias',it:'giorni',ja:'日',ko:'일',zh:'天'}[lenguaje.split('-')[0]]||'days')],['todo',etiqueta.historico+' · '+etiqueta.reg+' '+r]]){
     tabs.append(boton(l,()=>{periodo=k;actualiza()},periodo===k))
    }
   }
   datosFuente=fuentes(f)
   if(f===total||r!==i.reg)datosFuente.prepend(etiqueta.historico+' · ')
   if(r===i.reg&&MetaDatos.antigua(f.fecha))datosFuente.append(el('strong',' · '+etiqueta.vieja+' '+f.fecha,'mt-warning'))
  }else{
   datosFuente.append(link(meta?(juego?t[1]:etiqueta.historico+' · Bo1'):f.fuente,f.enlace||f.url),' · '+f.fecha+' · '+(juego?f.season+' · '+t[2]:num(f.n)+' '+t[4]))
   if(juego)datosFuente.append(' · ',link('JSON',f.url))
  }
  if(juego&&r===i.reg&&MetaDatos.antigua(f.fecha))datosFuente.append(el('strong',' · '+etiqueta.vieja+' '+f.fecha,'mt-warning'))
  const lista=el('div'),pie=el('div',null,'row')
  caja.replaceChildren(titulo,barra,tabs,datosFuente)
  if(tor){
   const eventos=el('details')
   const seleccion=total.eventos.filter(([,d])=>d>=f.desde&&d<=f.fecha)
   eventos.append(el('summary',seleccion.length+' '+t[0]))
   eventos.ontoggle=()=>{
    if(!eventos.open||eventos.childElementCount>1)return
    for(const [id,d,n,nombre,consulta] of seleccion){
     const vr=id.startsWith('https://victoryroad.pro/')
     const url=vr?id:'https://play.limitlesstcg.com/tournament/'+id+'/standings'
     eventos.append(link(d+' · '+(nombre||t[0])+' · '+n+' '+t[3]+' ↗',url))
     if(consulta)eventos.append(' · ',link(t[13]+' ↗',consulta))
     eventos.append(el('br'))
    }
   }
   caja.append(eventos)
   if(meta&&f.anterior&&f.cambios.length){
    const panel=el('div',null,'mt-block'),grid=el('div',null,'mt-grid')
    panel.dataset.tendencias=r
    datosFuente.remove()
    panel.append(el('h3',etiqueta.tendencias),el('small',etiqueta.cambio),fuentes(f.anterior),datosFuente,grid)
    panel.append(eventos)
    const pct=n=>n.toLocaleString(lenguaje,{maximumFractionDigits:2})+'%'
    for(const signo of [1,-1]){
     const cambios=f.cambios.filter(x=>x[3]*signo>0)
     if(signo<0)cambios.reverse()
     if(!cambios.length)continue
     const col=el('div'),mas=boton(t[8],siguiente),arriba=signo>0
     col.append(el('b',arriba?'↑ '+etiqueta.sube:'↓ '+etiqueta.baja))
     let n=0
     function siguiente(){
      mas.remove()
      for(const [s,a,b] of cambios.slice(n,n+(n?10:3))){
       const fila=el('div',null,'mt-delta '+(arriba?'up':'down')),nombre=boton(nom(s),()=>ver(s))
       nombre.className='lk x'
       fila.append(nombre,el('span',pct(a)+' → '+pct(b)));col.append(fila);n++
      }
      if(n<cambios.length)col.append(mas)
     }
     siguiente();grid.append(col)
    }
    caja.append(panel)
   }
   caja.append(el('h3',t[5]+' / '+t[6]),el('small',t[12]))
  }
  let cantidad=0
  function mas(){
   const orden=tor?[...f.lista].sort((a,b)=>b[1]-a[1]):f.lista
   for(const [s,n,x,y,z,nat] of orden.slice(cantidad,cantidad+(cantidad?20:5))){
    const nombre=nom(s)
    const valor=juego?'#'+n:(n===0&&!tor?'<'+num(.01):num(n))+'%'+(tor?' / '+num(x)+'%':'')
    const row=el('div',null,'row'),b=boton(nombre,()=>ver(s))
    b.className='lk x';row.append(b,el('b',valor))
    if(tor)lista.append(row)
    else{
     const info=el('details'),cab=el('summary')
     cab.append(el('b',nombre),' · '+valor)
     info.append(cab)
     for(const [l,dict] of [[x,D.moves],[y,D.items],[z,D.abil],[nat,NT]])if(l?.length){
      info.append(el('p',l.map(([k,v])=>(dict[key(k)]?.e||dict[k]?.[0]||dict[key(k)]?.[0]||k)+' '+num(v)+'%').join(' · ')))
     }
     info.append(b);lista.append(info)
    }
    cantidad++
   }
   pie.replaceChildren()
   if(cantidad<orden.length)pie.append(boton(t[8],mas))
  }
  mas();caja.append(lista,pie)
  // Las reglas de cuadrícula de la comunidad prevalecen sobre el atributo hidden.
  otros.forEach((x,j)=>{
   const previo=iniciales[j],archivo=r!==i.reg
   x.hidden=archivo||previo.oculto
   if(archivo)x.style.setProperty('display','none','important')
   else x.style.setProperty('display',previo.display,previo.prioridad)
  })
  if(i.victory&&meta&&tor){
   const hojas=el('details')
   hojas.append(el('summary',etiqueta.resultados+' · '+t[3]+' · '+r))
   hojas.ontoggle=async()=>{
    if(!hojas.open||hojas.childElementCount>1)return
    try{
     const vr=await datos(i.victory)
     const disponibles=vr.lista.filter(e=>e.reg===r)
     if(!disponibles.length)hojas.append(el('p',etiqueta.vacio))
     for(const ev of disponibles){
      const d=el('details')
      d.append(el('summary',ev.nombre+' · '+ev.fecha+' · '+ev.puestos.length+' '+t[3]),link(etiqueta.resultados,ev.enlace))
      if(ev.consulta)d.append(' · ',link(t[13]+' ↗',ev.consulta))
      const mas=boton(t[8],siguiente)
      let n=0
      function siguiente(){
       mas.remove()
       for(const j of ev.puestos.slice(n,n+8)){
        const x=el('p','#'+j.puesto+' · '+j.autor+' · '+j.equipo.map(nom).join(' · '))
        if(j.paste)x.append(' ',link(t[13],j.paste))
        d.append(x);n++
       }
       if(n<ev.puestos.length)d.append(mas)
      }
      d.ontoggle=()=>{if(d.open&&!n)siguiente()}
      hojas.append(d)
     }
    }catch{hojas.append(boton(t[14],actualiza))}
   }
   caja.append(hojas)
  }
  if(meta)titulo.textContent=etiqueta.otras+' · '+r
  if(!caja.parentNode)ancla.append(caja)
 }
 const actualiza=()=>pinta().catch(()=>caja.append(boton(t[14],actualiza)))
 await pinta()
 const reloj=setInterval(async()=>{
  if(!ancla.isConnected)return clearInterval(reloj)
  if(document.hidden||!ancla.getClientRects().length||caja.querySelector('details[open]'))return
  const nuevo=await datos().catch(()=>null)
  if(!nuevo||nuevo.reg!==M.reg||!nuevo.regs[r]||JSON.stringify(nuevo.regs[r])===JSON.stringify(i.regs[r])&&nuevo.victory===i.victory)return
  i=nuevo
  actualiza()
 },60000)
}
export async function agenda(ancla,actuales,pa,F,dePais,tr,informar){
 const tipo=F.tipo
 const i=await datos(),t=txt(),hoy=new Date().toLocaleDateString('sv-SE')
 
 for(const [k,web] of [['agenda','Pokedata'],['online','Limitless']]){
  const red=k==='online'
  if(!i[k])continue
  const a=await datos(i[k]),lista=el('div'),caja=el('section',null,'box')
  const disponibles=exclusivas(a.lista,actuales).filter(e=>red?Date.parse(e.fecha)>Date.now():e.fecha.slice(0,10)>=hoy)
  if(!red)informar(disponibles)
  if(tipo&&(tipo==='casa')!==red||F.rapidos.includes('premio')||F.rapidos.includes('abierta')||F.es)continue
  const europa=new Set(['España','Alemania','Suiza','Francia','Italia','Grecia','Reino Unido','Polonia','Bélgica','Dinamarca','Suecia','Países Bajos','Austria','Finlandia','Portugal','Noruega','Luxemburgo'])
  const l=disponibles.filter(e=>{
   const d=red?new Date(e.fecha).toLocaleDateString('sv-SE'):e.fecha.slice(0,10)
   if(F.rapidos.includes('gratis')&&(!red||String(e.precio)!=='0')||F.rapidos.includes('pago')&&(!red||!(parseFloat(e.precio)>0)))return false
   if(F.eu&&!europa.has(e.pais)||F.dia&&F.dia!==d||F.rapidos.includes('hoy')&&d!==hoy)return false
   if(F.rapidos.includes('semana')&&(Date.parse(d)-Date.parse(hoy))/86400000>(7-new Date().getDay())%7)return false
   return red||dePais(e.pais,pa)
  })
  if(!l.length||!ancla.isConnected)continue
  caja.setAttribute('data-nt','')
  caja.append(el('h3',t[10]+' · '+(red?'Online':'VGC')+' · '+num(l.length)),el('small',a.fecha+' · '+num(l.length)),lista)
  let n=0
  const mas=()=>{
   for(const e of l.slice(n,n+5)){
    const fila=el('p')
    const hora=red?new Date(e.fecha).toLocaleString(document.documentElement.lang):e.fecha.slice(0,16).replace('T',' ')+' · '+t[9]
    fila.append(link(e.nombre,e.enlace),el('br'),[e.ciudad,e.pais&&tr(e.pais),hora,e.formato,e.precio===0?'🎟 0':e.precio,e.premio&&'🏆 '+e.premio].filter(Boolean).join(' · '))
    lista.append(fila);n++
   }
   b.hidden=n>=l.length
  }
  const b=boton(t[8],mas)
  mas();caja.append(b);ancla.append(caja)
  const vacio=ancla.parentNode?.querySelector(':scope > .vacio')
  if(vacio)vacio.hidden=true
 }
}
