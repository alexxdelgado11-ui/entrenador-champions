// Partición local. Nunca se escriben claves ni datos del editor o de Partidas.
export function usuario(){
 return JSON.parse(localStorage.getItem('ec-sesion-editor')||'null')?.user?.id||''
}
export function fecha(ts){
 if(!ts)return ''
 const d=new Date(ts)
 return isNaN(+d)?'':new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
export function abrir(id){
 return new Promise((ok,mal)=>{
  const r=indexedDB.open('ec-cuaderno-1:'+id,1)
  r.onupgradeneeded=()=>{ for(const k of ['libros','finales'])r.result.createObjectStore(k,{keyPath:'id'}) }
  r.onsuccess=()=>ok(r.result)
  r.onerror=()=>mal(r.error)
 })
}
export const leer=q=>new Promise((ok,mal)=>{
 q.onsuccess=()=>ok(q.result)
 q.onerror=()=>mal(q.error)
})
export function guardar(db,tabla,fila){
 return new Promise((ok,mal)=>{
  const tx=db.transaction(tabla,'readwrite'), store=tx.objectStore(tabla)
  const q=store.get(fila.id)
  q.onsuccess=()=>{
   if(tabla==='finales'&&q.result)return
   if((q.result?.rev||0)!==(fila.rev||0)){tx.abort();return}
   store.put({...fila,rev:(fila.rev||0)+1})
  }
  tx.oncomplete=()=>ok()
  tx.onabort=()=>mal(tx.error||Error('revision'))
 })
}
