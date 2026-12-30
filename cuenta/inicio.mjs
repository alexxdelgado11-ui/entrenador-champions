import {almacen} from './almacen.mjs'
import {sincronizable,validar} from './mezcla.mjs'
import {conectarHistorial} from './historial.mjs'
import {traducible,traducir} from './textos.mjs'

// El invitado conserva su almacenamiento original. Solo se importa tras confirmar la cuenta.
export async function iniciar({ls, anteriores, actualizar, ocupado, proveedor, prueba}) {
  const clave=prueba?'ec-sesion-prueba':'ec-sesion-editor'
  const marca=clave+'-estado'
  if(!prueba){
    for(const k of [clave,clave+'-code-verifier']){
      const anterior=sessionStorage.getItem(k)
      if(anterior&&!localStorage.getItem(k)&&!localStorage.getItem(marca))localStorage.setItem(k,anterior)
      sessionStorage.removeItem(k)
    }
    sessionStorage.removeItem('ec-editor-activo')
  }
  const estado=document.createElement('span')
  estado.setAttribute('role','status')
  const panel=document.createElement('div')
  const pintar=traducible(panel)
  let ultimo='',falloPartidas=false
  const mensaje=t=>{
    ultimo=t
    estado.hidden=false
    if(!t.endsWith('Solo en este dispositivo'))panel.classList.remove('invitadoEC')
    pintar(estado,falloPartidas&&t==='Sincronizado'?'Partidas pendientes. Se conservan aquí. Revisa la conexión y el espacio disponible.':t)
  }
  panel.className='row'
  new MutationObserver(()=>{if(ultimo==='Solo en este dispositivo'&&window.Orden)estado.textContent=Orden.t('local')}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
  panel.dataset.nt=''
  panel.style.cssText='margin:10px 0;gap:8px;flex-wrap:wrap;font-size:14px;overflow-wrap:anywhere'
  const accion=(texto,fn)=>{
    const b=document.createElement('button')
    b.type='button'; pintar(b,texto)
    b.onclick=async()=>{
      b.disabled=true
      try{await fn()}catch{mensaje('No se pudo completar. Se conservan los datos de este dispositivo.')}
      finally{b.disabled=false}
    }
    panel.append(b)
    return b
  }
  document.querySelector('#s-inicio').prepend(panel)
  panel.append(estado)
  const modo=prueba?'Prueba local · ':''
  const invitado=()=>{
    panel.replaceChildren(estado)
    mensaje(modo+'Solo en este dispositivo')
    if(!prueba&&window.Orden){
      estado.textContent=Orden.t('local')
      const cerrar=accion('×',()=>{estado.hidden=info.hidden=cerrar.hidden=true})
      cerrar.setAttribute('aria-label',Orden.t('cerrar'))
      cerrar.className='ocultarAviso'
      panel.classList.add('invitadoEC')
    }
    accion(prueba?'Entrar en cuenta de prueba':'Entrar con Google',async()=>{
      mensaje('Conectando…')
      const auth=await proveedor()
      await auth.entrar()
    })
    const info=document.createElement('a')
    info.href='privacidad.html#cuenta-google'
    pintar(info,'Cómo se guardan tus equipos')
    panel.append(info);if(panel.querySelector('.ocultarAviso'))panel.append(panel.querySelector('.ocultarAviso'))
  }
  const caducada=()=>mensaje('La sesión ha caducado. Vuelve a entrar con Google.')
  if(!localStorage.getItem(clave)&&!new URLSearchParams(location.search).has('cuenta')){
    invitado()
    if(localStorage.getItem(marca)==='activa')caducada()
    return
  }
  mensaje('Recuperando tu cuenta…')
  let auth,usuario
  try{
    auth=await proveedor()
    usuario=await auth.sesion()
    localStorage.setItem(marca,'activa')
  }catch(error){
    invitado()
    if(error?.status===401||['session_not_found','refresh_token_not_found','refresh_token_already_used','user_not_found'].includes(error?.code)){
      localStorage.removeItem(clave)
      caducada()
      return
    }
    if(!localStorage.getItem(clave)&&localStorage.getItem(marca)==='activa'){caducada();return}
    mensaje('Sin conexión a la cuenta. Estás en modo local.')
    accion('Reintentar',()=>location.reload())
    return
  }
  const nombre=document.createElement('strong')
  nombre.textContent=modo+usuario.nombre
  nombre.style.maxWidth='100%'
  panel.prepend(nombre)
  const originales={...ls}
  const cargaLocal=()=>{
    const d={}
    for(const k of Object.keys(localStorage)) {
      if(!k.startsWith('ec-')||!sincronizable(k.slice(3)))continue
      d[k.slice(3)]=JSON.parse(originales.crudo(k.slice(3)))
    }
    return validar(d)
  }
  let cuenta,intervalo,historial,cerrada=false,espera
  function detener(){
    cerrada=true
    clearInterval(intervalo)
    clearTimeout(espera)
    historial?.parar()
    cuenta?.cerrar()
  }
  auth.vigilar?.(usuario.id,()=>{
    if(!cerrada){detener();location.reload()}
  })
  addEventListener('storage',e=>{
    if(!cerrada&&(e.key===clave||e.key===null)&&!localStorage.getItem(clave)){
      detener()
      location.reload()
    }
  })
  addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
  const limite=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  accion('Cerrar sesión',async()=>{
    if(cuenta&&historial&&(cuenta.pendiente()||historial.pendiente()))
      await Promise.race([sincronizar(),limite(5000)])
    if((cuenta?.pendiente()||historial?.pendiente())&&!confirm(traducir('Hay cambios sin enviar. Quedarán en este dispositivo hasta que vuelvas a entrar con la misma cuenta. ¿Cerrar sesión?')))return
    detener()
    localStorage.setItem(marca,'cerrada')
    try{await Promise.race([auth.salir(),limite(5000)])}finally{
      localStorage.removeItem(clave)
      localStorage.removeItem(clave+'-code-verifier')
      location.replace(location.pathname)
    }
  })
  try{
    historial=conectarHistorial(usuario,Almacen,()=>!cerrada,()=>Almacen.refrescar())
    cuenta=almacen(usuario.id,historial.editor,localStorage,mensaje,actualizar,ocupado)
    Almacen.cuenta(usuario.id,originales)
    cuenta.conectar(ls,anteriores)
  }catch{
    mensaje('No se pudo leer la copia de esta cuenta. Se conserva sin modificar. Modo local.')
    return
  }
  const aviso=()=>{falloPartidas=true;mensaje(ultimo)}
  async function sincronizar(){
    if(cerrada)return
    await cuenta.sincronizar()
    if(cerrada)return
    try{
      await historial.sincronizar()
      if(falloPartidas){falloPartidas=false;mensaje(ultimo)}
    }catch{aviso()}
  }
  Almacen.escucha(q=>{
    if(!cerrada&&(q==='partidas'||q==='todo')){
      clearTimeout(espera)
      espera=setTimeout(sincronizar,600)
    }
  })
  accion('Sincronizar ahora',sincronizar)
  setTimeout(async()=>{
    try{
      const locales=await Almacen.invitadas()
      const importadas='ec-partidas-importadas-'+usuario.id
      const firma=JSON.stringify(locales.map(f=>[f.id,f.mod||f.creada]))
      if(cerrada||!locales.length||localStorage.getItem(importadas)===firma)return
      const b=accion('Importar partidas locales',async()=>{
        if(!confirm(traducir('¿Copiar las partidas y sus notas a esta cuenta? Se conservarán los originales.')+'\n'+usuario.nombre+' ('+locales.length+')'))return
        await Almacen.mete(locales)
        localStorage.setItem(importadas,firma)
        b.remove()
        await sincronizar()
      })
    }catch{aviso()}
  },0)
  const previo='ec-importado-'+usuario.id
  function ofreceImportar(){
    let datos
    try{datos=cargaLocal()}catch{mensaje('Revisa la copia local antes de importarla. No se ha modificado.');return}
    const n=datos.teams?.length||0, m=datos.miCaja?.h.filter(Boolean).length||0
    if(!n&&!m&&!Object.values(datos).some(v=>Array.isArray(v)&&v.length))return
    if(localStorage.getItem(previo)===JSON.stringify(datos))return
    const b=accion('Unir lo guardado aquí',async()=>{
      if(!confirm(traducir('¿Copiar equipos, Pokémon y favoritos a esta cuenta? Se conservarán los originales.')+'\n'+usuario.nombre))return
      await cuenta.importar(datos)
      localStorage.setItem(previo,JSON.stringify(datos))
      b.remove()
    })

  }
  ofreceImportar()
  // Al iniciar, la aplicación leerá los registros a través de ls. Las siguientes
  // entregas actualizan la vista sin cerrar un diálogo ni pisar un campo en edición.
  const revisar=()=>{if(!document.hidden)sincronizar()}
  addEventListener('online',revisar)
  addEventListener('focus',revisar)
  document.addEventListener('visibilitychange',revisar)
  document.addEventListener('close',revisar,true)
  intervalo=setInterval(revisar,prueba?1200:20000)
  setTimeout(revisar,0)
  return true
}
