// El historial vive en IndexedDB. Solo la copia comprimida viaja junto al editor.
// Ambos escritores conservan los campos del otro y comprueban la revisión al escribir.
async function comprimir(datos) {
  const flujo=new Blob([JSON.stringify(datos)]).stream().pipeThrough(new CompressionStream('gzip'))
  const bytes=new Uint8Array(await new Response(flujo).arrayBuffer())
  let texto=''
  for(let i=0;i<bytes.length;i+=8192)texto+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(texto)
}
async function abrir(texto) {
  if(texto===undefined)return []
  const bytes=Uint8Array.from(atob(texto),c=>c.charCodeAt(0))
  const flujo=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  const datos=await new Response(flujo).json()
  if(!Array.isArray(datos))throw Error('Historial')
  return datos
}

export function conectarHistorial(remoto,db,activo,refrescar) {
  let fila,ultima,pendiente=true,tarea
  const cargar=async()=>{
    const nueva=await remoto.leer(fila?.rev||0)
    if(nueva&&(!fila||nueva.rev>fila.rev))fila=nueva
    return fila||{rev:0,datos:{}}
  }
  const editor={
    async leer(rev){
      const f=await cargar()
      if(f.rev<=rev)return null
      const {historialV1,...datos}=f.datos
      return {rev:f.rev,datos}
    },
    async escribir(rev,datos){
      if(!activo()||rev!==(fila?.rev||0))return false
      return remoto.escribir(rev,{...datos,historialV1:fila?.datos.historialV1})
    }
  }
  const parar=db.escucha(q=>{if(q==='partidas'||q==='todo')pendiente=true})
  async function ciclo(){
    for(let i=0;i<5&&activo();i++){
      const {rev,datos}=await cargar()
      if(!pendiente&&ultima===datos.historialV1)return
      pendiente=false
      const registros=await abrir(datos.historialV1)
      if(!activo())return
      const cambios=await db.recibe(registros)
      if(cambios)refrescar()
      const locales=await db.envia()
      if(!activo())return
      // El lector reconstruye algunos campos derivados. Una descarga sin editar
      // no debe reemplazar la ficha original ni provocar envíos de ida y vuelta.
      const porId=new Map(registros.map(x=>[x.id,x]))
      let modificado=false
      for(const f of locales){
        const anterior=porId.get(f.id)
        if(anterior&&(anterior.baja||anterior.mod||0)>=(f.baja||f.mod||0))continue
        porId.set(f.id,f)
        modificado=true
      }
      if(!modificado){
        ultima=datos.historialV1
        return
      }
      const paquete=await comprimir([...porId.values()])
      const nuevo={...datos,historialV1:paquete}
      // Deja margen para el formato jsonb del servidor. Nunca recortes registros.
      if(new Blob([JSON.stringify(nuevo)]).size>1950000)throw Error('Capacidad')
      if(activo()&&await remoto.escribir(rev,nuevo)){
        ultima=paquete
        return
      }
      pendiente=true
    }
    throw Error('Revisión')
  }
  function sincronizar(){
    return tarea??=ciclo().catch(e=>{pendiente=true;throw e}).finally(()=>{tarea=null})
  }
  return {editor,sincronizar,parar,pendiente:()=>pendiente||!!tarea}
}
