// La misma convocatoria puede enlazar a la tienda o al organizador oficial.
const normal=s=>String(s||'').normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\d]/gu,'')
export const claveEvento=t=>{
 const url=t.enlace||t.url||''
 const id=/\/tournament\/([a-f0-9]{24})\b/.exec(url)?.[1]||/\/(\d\d-\d\d-\d{6})\b/.exec(url)?.[1]
 return id||url.replace(/\/$/,'')
}
export function exclusivas(eventos,manual){
 const enlaces=new Set(manual.map(claveEvento)),sedes=new Set()
 const nombre=t=>normal((t.nombre||t.n||'').replace(/\s*\(League (?:Cup|Challenge) VGC\)$/i,''))
 const porDia=new Map()
 for(const t of manual){
  const k=(t.fecha||t.t||'').slice(0,10)+'|'+nombre(t)
  if(!porDia.has(k))porDia.set(k,[])
  porDia.get(k).push(t)
 }
 return eventos.filter(e=>{
  const id=claveEvento(e),k=e.fecha.slice(0,10)+'|'+nombre(e)
  if(!id||enlaces.has(id))return false
  enlaces.add(id)
  if(!e.ciudad)return true
  if(porDia.get(k)?.some(t=>t.pais===e.pais&&(!t.lugar&&!t.lu||e.ciudad.split(' / ').some(c=>normal(t.lugar||t.lu).includes(normal(c))||normal(c).includes(normal((t.lugar||t.lu).split(',')[0]))))))return false
  const sede=[k,normal(e.ciudad),e.pais,e.fecha,e.formato].join('|')
  if(sedes.has(sede))return false
  sedes.add(sede)
  return true
 })
}