import {almacen} from './almacen.mjs'
import {sincronizable,validar} from './mezcla.mjs'

// El invitado conserva su almacenamiento original. Solo se importa tras confirmar la cuenta.
export async function iniciar({ls, anteriores, actualizar, ocupado, proveedor, prueba}) {
  const marca='ec-editor-activo'
  const estado=document.createElement('span')
  estado.setAttribute('role','status')
  const mensaje=t=>{estado.textContent=t}
  const panel=document.createElement('div')
  panel.className='row'
  panel.dataset.nt=''
  panel.style.cssText='margin:10px 0;gap:8px;flex-wrap:wrap;font-size:14px;overflow-wrap:anywhere'
  const accion=(texto,fn)=>{
    const b=document.createElement('button')
    b.type='button'; b.textContent=texto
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
    accion(prueba?'Entrar en cuenta de prueba':'Entrar con Google',async()=>{
      mensaje('Conectando…')
      const auth=await proveedor()
      sessionStorage.setItem(marca,'1')
      try{await auth.entrar()}catch(e){sessionStorage.removeItem(marca);throw e}
    })
    const info=document.createElement('a')
    info.href='privacidad.html#cuenta-google'
    info.textContent='Cómo se guardan tus equipos'
    panel.append(info)
  }
  if(!sessionStorage.getItem(marca)&&!new URLSearchParams(location.search).has('cuenta')){
    invitado()
    return
  }
  mensaje('Recuperando tu cuenta…')
  let auth,usuario
  try{
    auth=await proveedor()
    usuario=await auth.sesion()
  }catch{
    invitado()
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
  let cuenta,intervalo
  accion('Cerrar sesión',async()=>{
    if(cuenta?.pendiente())await cuenta.sincronizar()
    if(cuenta?.pendiente()&&!confirm('Hay cambios sin enviar. Quedarán en este dispositivo hasta que vuelvas a entrar con la misma cuenta. ¿Cerrar sesión?'))return
    clearInterval(intervalo)
    cuenta?.cerrar()
    sessionStorage.removeItem(marca)
    try{await auth.salir()}finally{sessionStorage.removeItem('ec-sesion-editor');location.replace(location.pathname)}
  })
  try{
    cuenta=almacen(usuario.id,usuario,localStorage,mensaje,actualizar,ocupado)
    cuenta.conectar(ls,anteriores)
  }catch{
    mensaje('No se pudo leer la copia de esta cuenta. Se conserva sin modificar. Modo local.')
    return
  }
  const sincronizar=()=>cuenta.sincronizar()
  accion('Sincronizar ahora',sincronizar)
  const previo='ec-importado-'+usuario.id
  function ofreceImportar(){
    let datos
    try{datos=cargaLocal()}catch{mensaje('Revisa la copia local antes de importarla. No se ha modificado.');return}
    const n=datos.teams?.length||0, m=datos.miCaja?.h.filter(Boolean).length||0
    if(!n&&!m&&!Object.values(datos).some(v=>Array.isArray(v)&&v.length))return
    if(localStorage.getItem(previo)===JSON.stringify(datos))return
    const b=accion('Unir lo guardado aquí',async()=>{
      if(!confirm('¿Copiar los '+n+' equipos, '+m+' Pokémon y favoritos de este dispositivo a '+usuario.nombre+'? Se conservarán también los originales locales.'))return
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
