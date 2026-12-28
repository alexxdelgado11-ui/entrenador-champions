import {igual, unir, validar, sincronizable} from './mezcla.mjs'

// La base es la última versión confirmada por el servidor, no el reloj del dispositivo.
// Un único registro local conserva también las ediciones pendientes al recargar.
export let cuentaActiva
export function almacen(usuario, remoto, storage, notifica, aplicar, ocupado) {
  const clave='ec-cuenta-v1-'+usuario
  const leer=()=>JSON.parse(storage.getItem(clave)||'null')
  let estado=leer() || {rev:0,datos:{}}, activo=true, enCurso, espera
  validar(estado.datos)
  const base=()=>estado.base??estado.datos
  function persistir(nuevo) {
    storage.setItem(clave,JSON.stringify(nuevo))
    estado=nuevo
  }
  function guardar(k,v) {
    if(!activo)throw Error('Sesión cerrada')
    const datos=validar({...estado.datos,[k]:structuredClone(v)})
    if(igual(datos,estado.datos))return
    try {
      persistir({...estado,base:base(),datos})
    } catch(e) {notifica('No hay espacio. No se ha guardado este cambio.');throw e}
    notifica('Guardado en este dispositivo. Pendiente de sincronizar.')
    clearTimeout(espera)
    espera=setTimeout(sincronizar,500)
  }
  async function ciclo(){
    // Si otro aparato escribió entre leer y guardar, se repite con su revisión.
    for(let i=0;i<5 && activo;i++) {
      const nube=await remoto.leer(estado.rev)
      if(!activo)return
      if(!nube && !estado.base){notifica('Sincronizado');return}
      if(nube && nube.rev<estado.rev)throw Error('Versión antigua')
      const rev=nube?.rev??estado.rev, servidor=nube?.datos??base()
      const combinado=unir(base(),estado.datos,servidor)
      if(!igual(combinado,estado.datos)) {
        if(ocupado()){notifica('Hay cambios en otro dispositivo. Se aplicarán al acabar de editar.');return}
        persistir(igual(combinado,servidor)?{rev,datos:combinado}:{rev,base:servidor,datos:combinado})
        aplicar()
      }
      if(igual(combinado,servidor)) {
        persistir({rev,datos:combinado})
        notifica('Sincronizado')
        return
      }
      if(!await remoto.escribir(rev,combinado))continue
      if(!activo)return
      // Pudo guardarse otra edición mientras viajaba la petición.
      const posterior=!igual(estado.datos,combinado)
      persistir({rev:rev+1,datos:estado.datos,...(posterior?{base:combinado}:{})})
      if(!posterior){notifica('Sincronizado');return}
    }
    if(activo)notifica('Cambios pendientes. Se volverá a intentar.')
  }
  function sincronizar(){
    if(!activo)return
    if(!enCurso)enCurso=ciclo().catch(()=>{
      if(activo)notifica(estado.base?'Guardado local. Se reintentará la sincronización.':'No se pudo consultar la cuenta. Se reintentará.')
    }).finally(()=>{enCurso=null})
    return enCurso
  }
  function importar(datos){
    const unido=unir({},validar(datos),estado.datos)
    persistir({...estado,base:base(),datos:unido})
    aplicar()
    return sincronizar()
  }
  function conectar(ls,anteriores) {
    const original={...ls}
    cuentaActiva=ls
    const privado=k=>['team','ver-pend','pend'].includes(k)?'editor-'+usuario+'-'+k:k
    const usa=k=>sincronizable(k)||/^creador-.*-(caja|setsCaja)$/.test(k)
    ls.g=(k,d)=>usa(k)?structuredClone(estado.datos[k]??d):original.g(privado(k),d)
    ls.crudo=k=>usa(k)?JSON.stringify(estado.datos[k])??null:original.crudo(privado(k))
    ls.pon=(k,t)=>sincronizable(k)?guardar(k,JSON.parse(t)):original.pon(privado(k),t)
    ls.s=(k,v)=>{
      if(!sincronizable(k))return original.s(privado(k),v)
      try{ls.pon(k,JSON.stringify(k==='teams'?[...v,...anteriores()]:v));return true}
      catch{return false}
    }
    ls.quita=k=>sincronizable(k)?guardar(k,[]):original.quita(privado(k))
  }
  return {conectar,guardar,importar,sincronizar,datos:()=>structuredClone(estado.datos),
    pendiente:()=>!!estado.base,cerrar(){cuentaActiva=null;activo=false;clearTimeout(espera)}}
}

