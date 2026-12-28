// Este módulo sólo se descarga si se usa una traducción.
const $ = s => document.querySelector(s)
const es = {titulo:'Entrenador Champions: equipos, ID y calculadora de daño',
  descripcion:'Crea equipos para Pokémon Champions, copia equipos con ID y analiza tus combates. Usa la calculadora de daño y consulta la tabla de tipos.',
  imagen:'Entrenador Champions: crea tu equipo, copia equipos con ID y calcula el daño'}
const locales = {es:'es_ES', en:'en_US', ja:'ja_JP', 'pt-BR':'pt_BR', it:'it_IT', fr:'fr_FR', de:'de_DE', ko:'ko_KR', 'zh-TW':'zh_TW'}
let ruta
function direccion(){
  if(ruta && location.pathname !== ruta)
    history.replaceState(history.state,'',ruta+location.search+location.hash)
}
// Al volver a otra sección del historial se conserva el idioma que está en pantalla.
addEventListener('popstate',direccion,true)

// <base> mantiene los recursos compartidos en la raíz. Los enlaces a secciones
// necesitan su propia ruta, también al copiarlos o abrirlos en otra pestaña.
function enlace(a){
  a.dataset.ecRuta = ''
  a.setAttribute('href',ruta + location.search + a.getAttribute('href').slice(a.getAttribute('href').indexOf('#')))
}
const enlaces = new MutationObserver(cambios=>{
  for(const cambio of cambios)for(const n of cambio.addedNodes){
    if(n.nodeType!==1 || !n.isConnected) continue
    if(n.matches('a[href^="#"]')) enlace(n)
    if(n.childElementCount) n.querySelectorAll('a[href^="#"]').forEach(enlace)
  }
})

export function actualizar(l,dic){
  const oficial = $('link[hreflang="'+l+'"]').href
  const texto = k => dic[k] || k
  const {titulo,descripcion,imagen} = l==='es' ? es : {
    titulo:'Entrenador Champions · '+texto('Equipos')+' · '+texto('Calculadora de daño'),
    descripcion:texto('La página fácil para jugar a Pokémon Champions: crea tu equipo, copia equipos con ID y mira cuánto daño haces. Sin palabras raras.'),
    imagen:'Entrenador Champions · '+texto('Crea tu equipo')
  }
  $('link[rel=canonical]').href = oficial
  $('meta[name=description]').content = descripcion
  for(const [k,v] of Object.entries({locale:locales[l],url:oficial,title:titulo,description:descripcion,'image:alt':imagen}))
    $('meta[property="og:'+k+'"]').content = v
  $('meta[name="twitter:title"]').content = titulo
  $('meta[name="twitter:description"]').content = descripcion
  const json = $('script[type="application/ld+json"]')
  json.textContent = JSON.stringify({...JSON.parse(json.textContent),url:oficial,inLanguage:l,description:descripcion})
  document.title = titulo
  if(/^https?:$/.test(location.protocol)){
    if(!$('base')){
      const base=document.createElement('base')
      base.href='/'
      document.head.prepend(base)
    }
    ruta = new URL(oficial).pathname
    direccion()
    document.querySelectorAll('a[href^="#"],a[data-ec-ruta]').forEach(enlace)
    enlaces.observe(document.body,{subtree:true,childList:true})
  }
  return oficial
}
