;(()=>{
 const inicio=document.getElementById('in')
 const tarjeta=document.createElement('section')
 tarjeta.id='diaria'
 tarjeta.setAttribute('aria-label','Actualización diaria')
 const temas={
  equipos:['equipo','equipos','copiar'],ids:['ID nuevo','ID nuevos','copiar'],
  hojas:['ficha actualizada','fichas actualizadas','copiar'],
  videos:['vídeo','vídeos','videos'],canales:['canal','canales','videos'],
  torneos:['torneo','torneos','calendario'],agenda:['cambio de agenda','cambios de agenda','calendario'],
  resultados:['resultado','resultados','paises'],jugados:['torneo jugado','torneos jugados','jugados'],
  noticias:['noticia','noticias','noticias'],ediciones:['noticia actualizada','noticias actualizadas','noticias'],
  sets:['set actualizado','sets actualizados','pokedex'],uso:['Uso de Pokémon actualizado','','usados']
 }
 const poner=()=>{
  const ayuda=inicio.querySelector(':scope > .mos > .ayu[data-ir="chat"]')
  tarjeta.style.gridColumn='1 / -1'
  tarjeta.style.display=tarjeta.childElementCount?'grid':'none'
  if(ayuda)ayuda.replaceWith(tarjeta)
 }
 // Inicio se vuelve a crear al cambiar de pestaña.
 new MutationObserver(poner).observe(inicio,{childList:true})
 poner()
 function nodo(tipo,texto){
  const n=document.createElement(tipo)
  n.textContent=texto
  return n
 }
 let version='',fechaVisible=''
 function mostrar(datos){
  if(!datos?.publicaciones?.length||!/^\d{4}-\d\d-\d\d$/.test(datos.fecha))return
  const clave=JSON.stringify(datos)
  if(clave===version||datos.fecha<fechaVisible)return
  const fecha=new Date(datos.fecha+'T12:00Z')
  const cab=document.createElement('section')
  const marca=nodo('time',fecha.toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Madrid'}))
  marca.dateTime=datos.fecha
  cab.append(nodo('h3','Actualización diaria'),marca)
  const filas=[]
  for(const {hora,autor,resumen,cambios={}} of datos.publicaciones){
   const fila=document.createElement('div')
   const momento=nodo('strong',[autor,hora].filter(Boolean).join(' · '))
   momento.title='Hora de Madrid'
   fila.append(momento)
   if(resumen)fila.append(nodo('p',resumen))
   for(const [k,total] of Object.entries(cambios)){
    if(!Object.hasOwn(temas,k)||!(total>0))continue
    const [uno,varios,seccion]=temas[k]
    const a=nodo('a',k==='uso'?uno:total+' '+(total===1?uno:varios))
    a.href='#'+seccion
    fila.append(a)
   }
   if(fila.childElementCount>1)filas.push(fila)
  }
  if(!filas.length)return
  tarjeta.replaceChildren(cab,...filas)
  version=clave
  fechaVisible=datos.fecha
  poner()
 }
 const remoto='https://raw.githubusercontent.com/alexxdelgado11-ui/entrenador-champions/estado-diario/actualizacion.json'
 async function leer(url){
  const r=await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(7000)})
  if(!r.ok)throw Error(r.status)
  return r.json()
 }
 let ultima=0
 async function revisar(){
  if(document.hidden||Date.now()-ultima<60000)return
  ultima=Date.now()
  // El resumen escrito por Muse y Dot manda durante todo el día de su fecha.
  // El automático cubre días en que solo se publicaron datos sin resumen.
  try{
   const editorial=await leer('datos/actualizacion.json')
   mostrar(editorial)
   const hoy=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'})
   if(editorial.fecha>=hoy&&editorial.publicaciones?.length)return
  }catch{}
  try{
   const datos=await leer(remoto)
   if(datos.fecha>fechaVisible)mostrar(datos)
  }catch{}
 }
 revisar()
 document.addEventListener('visibilitychange',revisar)
 setInterval(revisar,300000)
})()
