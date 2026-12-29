import {abrir,guardar,fecha,usuario} from './base.mjs'

// El motor reordena los elegidos al cambiar de Pokémon. La pareja inicial
// solo existe en el primer turno. Nunca usar los dos que terminan en campo.
export function lector(archivar){
 let clave, salida=[], escrita=false
 return s=>{
  const c=s?.estado?.combate
  if(!c?.id||![0,1].includes(c.yo)||s.pagina!=='combate')return
  const id='ec:'+c.id+':'+c.partida
  if(clave!==id){clave=id;salida=[];escrita=false}
  const yo=c.lados[c.yo],rival=c.lados[1-c.yo]
  if(c.fase==='turno'&&c.turno===1&&!salida.length)salida=yo.campo.filter(Number.isInteger)
  if(escrita||!['entre','fin'].includes(c.fase))return
  const fin=c.partidas?.find(x=>x.n===c.partida)
  if(!fin)return
  const nombre=x=>x.nombre, mega=yo.equipo.find(x=>x.mega)
  escrita=true
  archivar({id,source:'ec',mode:c.modo,date:fecha(Date.now()),opponent:c.jugadores[1-c.yo].nombre,
   roster:yo.equipo.map(nombre),rivals:rival.equipo.map(nombre),
   lead:salida.map(i=>nombre(yo.equipo[i])),
   back:(yo.elegidos||[]).filter(i=>!salida.includes(i)).map(i=>nombre(yo.equipo[i])),
   mega:mega?.nombre||'-',result:fin.ganador===null?'E':fin.ganador===c.yo?'G':'P'})
 }
}

// Observa la presentación pública de las tres vistas tras pintar. No toca
// el estado, los mandos, la conexión ni las funciones internas del juego.
export function observar(){
 const copia=lector(async fila=>{
  try{
   const db=await abrir(usuario())
   try{await guardar(db,'finales',fila)}finally{db.close()}
  }catch(e){console.warn('Cuaderno',e)}
 })
 function instalar(){
  if(typeof VistaArena==='undefined')return
  document.removeEventListener('load',instalar,true)
  for(const k of ['pintar','refrescar']){
   const mostrar=VistaArena[k]
   VistaArena[k]=function(...args){
    const salida=mostrar.apply(this,args)
    try{copia(args[0])}catch(e){console.warn('Cuaderno',e)}
    return salida
   }
  }
 }
 document.addEventListener('load',instalar,true)
 instalar()
}
