// Clasificación de reserva. No mezclar los porcentajes de dobles y de individuales.
const archivo=["Primarina","Garchomp","Golisopod","Salamence","Heatran","Archaludon","Meowscarada","Hippowdon","Dragonite","Lucario","Mimikyu","Corviknight","Latios","Rillaboom","Basculegion","Charizard","Gengar","Metagross","Gyarados","Gholdengo","Latias","Gliscor","Greninja-Bond","Regieleki","Cinderace","Baxcalibur","Dondozo","Aegislash","Rotom-Wash","Umbreon"]
const base='https://raw.githubusercontent.com/Gheist23/pokemonbattledata/main/data/meta/'
const origen=base+'M9/01_01_2027/Singles.json'
const clave='ec-formato-uso'
const textos={
 es:'Individual|Dobles|Uso en individuales|Buscar Pokémon|Ver más|Sin resultados',
 en:'Singles|Doubles|Singles usage|Find Pokémon|Show more|No results',
 pt:'Individual|Duplas|Uso em individuais|Buscar Pokémon|Ver mais|Sem resultados',
 it:'Singolo|Doppio|Uso in singolo|Cerca Pokémon|Mostra altri|Nessun risultato',
 fr:'Solo|Duo|Utilisation en solo|Chercher un Pokémon|Voir plus|Aucun résultat',
 de:'Einzel|Doppel|Einsatz im Einzel|Pokémon suchen|Mehr anzeigen|Keine Ergebnisse',
 ja:'シングル|ダブル|シングル使用率|ポケモン検索|もっと見る|結果なし',
 ko:'싱글|더블|싱글 사용 순위|포켓몬 검색|더 보기|결과 없음',
 zh:'單打|雙打|單打使用排名|搜尋寶可夢|顯示更多|沒有結果'
}
export function formatoUso(ancla,api,datos,utils){
 const {el,boton,link,leer,key,num}=utils,{nom,ver,D,NT,busca}=api
 const idioma=document.documentElement.lang.split('-')[0],t=(textos[idioma]||textos.en).split('|')
 const zona=ancla.parentNode
 let individual=false
 try{individual=localStorage.getItem(clave)==='individual'}catch{}
 const barra=el('div',null,'row'),panel=el('div',null,'box')
 barra.classList.add('formato-uso')
 barra.dataset.nt=panel.dataset.nt=''
 barra.style.cssText='display:flex;gap:8px;margin-block:10px'
 const ocultar=document.createElement('style')
 ocultar.textContent='.ec-uso-solo>:not(.formato-uso,.ec-singles,.ec-uso-ancla),.ec-uso-solo>.ec-uso-ancla>section.box{display:none!important}.formato-uso button{flex:1;min-height:44px}.formato-uso [aria-pressed=true]{color:white!important;background:#a71932!important;border-color:#a71932!important}.ec-singles[hidden]{display:none!important}.ec-singles summary{min-height:44px;padding:10px 0;cursor:pointer}.ec-singles input{width:100%;margin-block:10px}.ec-singles p{overflow-wrap:anywhere}'
 barra.append(ocultar)
 panel.classList.add('ec-singles')
 const controles=[boton(t[0],()=>elegir(true)),boton(t[1],()=>elegir(false))]
 barra.append(...controles)
 // En Más usados, conserva el panel de datos como primer bloque de la vista.
 if(zona.id==='to2'){
  ancla.classList.add('ec-uso-ancla')
  ancla.prepend(barra,panel)
 }else zona.prepend(barra,panel)
 let lista=null
 function elegir(solo,guardar=true){
  individual=solo
  if(guardar)try{localStorage.setItem(clave,solo?'individual':'dobles')}catch{}
  zona.classList.toggle('ec-uso-solo',solo)
  controles.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===Number(!solo))))
  panel.hidden=!solo
  if(solo&&!lista){
   lista=cargar()
  }
 }
 async function cargar(){
  const q=el('input'),ref=el('small'),resultados=el('div')
  q.type='search';q.placeholder=t[3];q.setAttribute('aria-label',t[3])
  panel.append(el('h2',t[2]),ref,q,resultados)
  let filas=[],limite=10
  function dibujar(){
   const texto=q.value.trim().toLocaleLowerCase()
   const visibles=filas.filter(([s])=>[s,nom(busca(s)||s)].some(x=>x.toLocaleLowerCase().includes(texto)))
   resultados.replaceChildren()
   for(const [s,v] of visibles.slice(0,limite)){
    const id=busca(s)||s,nombre=nom(id)
    const d=el('details'),res=el('summary','#'+v.position+' · '+nombre)
    d.append(res)
    for(const [grupo,dict] of [[v.move,D.moves],[v.held_item,D.items],[v.ability,D.abil],[v.stat_alignment,NT]]){
     if(!grupo?.length)continue
     d.append(el('p',grupo.slice(0,4).map(([k,n])=>(dict[key(k)]?.e||dict[k]?.[0]||dict[key(k)]?.[0]||k)+' '+num(n)+'%').join(' · ')))
    }
    if(busca(s))d.append(boton(nombre,()=>ver(id)))
    resultados.append(d)
   }
   if(!visibles.length)resultados.textContent=t[5]
   if(limite<visibles.length)resultados.append(boton(t[4],()=>{limite+=20;dibujar()}))
  }
  q.oninput=()=>{limite=10;dibujar()}
  function fuente(url,temporada,fecha){
   ref.replaceChildren(link(t[2]+' ↗',url),' · '+temporada+' · '+fecha)
   if(MetaDatos.antigua(fecha.slice(0,10)))ref.append(el('strong',MetaIdioma(({pt:'pt-BR',zh:'zh-TW'})[idioma]||idioma).vieja+' '+fecha.slice(0,10),'mt-warning'))
  }
  fuente(origen,'M9','2027-01-01 · Top 30')
  filas=archivo.map((s,i)=>[s,{position:i+1}])
  dibujar()
  try{
   const i=await datos(),dobles=await datos(i.regs[i.reg].juego)
   if(!dobles.url.startsWith(base)||!dobles.url.endsWith('/Doubles.json'))return
   const url=dobles.url.replace(/Doubles\.json$/,'Singles.json')
   const singles=await leer(url)
   if(singles.format!=='Singles'||singles.season!==dobles.season||singles.date!==dobles.fecha.split('-').reverse().join('_'))return
   const orden=Object.entries(singles.pokemon).filter(([,v])=>Number.isInteger(v.position)&&v.position>0).sort((a,b)=>a[1].position-b[1].position)
   if(!orden.length||!panel.isConnected)return
   filas=orden
   fuente(url,singles.season,dobles.fecha+' · Top '+num(filas.length))
   dibujar()
  }catch{ /* La lista de reserva lleva fecha y enlace propios. */ }
 }
 elegir(individual,false)
}
