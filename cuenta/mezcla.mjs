// Solo los datos personales del editor. No se incluyen sesiones, claves ni preferencias del navegador.
export const sincronizable = k => ['teams','miCaja','puntosVGC2027'].includes(k) ||
  /^creador-[\w-]+-(equipo|mon|catalogo)$/.test(k)

function ordenado(v) {
  if (Array.isArray(v)) return v.map(ordenado)
  if (v && typeof v === 'object')
    return Object.fromEntries(Object.keys(v).sort().map(k => [k, ordenado(v[k])]))
  return v
}
export const igual = (a,b) => JSON.stringify(ordenado(a)) === JSON.stringify(ordenado(b))
const claves = (...objetos) => new Set(objetos.flatMap(o => Object.keys(o || {})))

export function validar(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw Error('Formato desconocido')
  for (const [k,v] of Object.entries(d)) {
    if (!sincronizable(k)) throw Error('Dato fuera de la cuenta')
    if (k === 'teams') {
      if (!Array.isArray(v) || v.some(t => !t || typeof t.name !== 'string' ||
        typeof t.id !== 'string' || !t.id || !Array.isArray(t.mons) || t.mons.some(m=>typeof m?.s!=='string')) ||
        new Set(v.map(t=>t.id)).size !== v.length) throw Error('Revisa los equipos antes de unirlos')
    } else if (k === 'miCaja') {
      if (v?.v !== 1 || !Array.isArray(v.h) || v.h.some(x=>x!=null && typeof x?.x?.s!=='string') ||
          !v.c || Object.keys(v.c).some(i=>!/^\d+$/.test(i))) throw Error('Revisa Mi caja antes de unirla')
    } else if (!Array.isArray(v) || v.some(id=>typeof id !== 'string')) throw Error('Favoritos no válidos')
  }
  return d
}

// Un cambio en un solo lado se conserva, incluido el borrado. Dos ediciones distintas
// del mismo equipo conservan las dos versiones. Un borrado nunca gana a una edición simultánea.
function decidir(base, local, remoto, conflicto) {
  if (igual(local,base)) return remoto
  if (igual(remoto,base) || igual(local,remoto)) return local
  if (local == null || remoto == null) return local ?? remoto
  return conflicto(local,remoto)
}

function equipos(b=[],l=[],r=[]) {
  const indice = a=>new Map(a.map(t=>[t.id,t]))
  const [B,L,R]=[b,l,r].map(indice)
  const salida=[], usados=new Set([...R.keys(),...L.keys()])
  for (const id of usados) {
    const t=decidir(B.get(id),L.get(id),R.get(id),(a,z)=>{
      let sufijo=1, nuevo
      do { nuevo=id+'-copia'+sufijo++ } while (usados.has(nuevo))
      salida.push({...a,id:nuevo,name:a.name.slice(0,32)+' (copia)'})
      return z
    })
    if(t) salida.push(t)
  }
  return salida.sort((a,b)=>(b.ts||0)-(a.ts||0))
}

function caja(b,l,r) {
  const h=[], c={}, extras=[], nombres=[]
  const n=Math.max(...[b,l,r].map(x=>x?.h.length||0))
  for(let i=0;i<n;i++) {
    h[i]=decidir(b?.h[i]??null,l.h[i]??null,r.h[i]??null,(a,z)=>{
      if(!igual(a.x,z.x)) extras.push(a)
      return z
    })
  }
  for(const k of claves(b?.c,l.c,r.c)) {
    const v=decidir(b?.c[k],l.c[k],r.c[k],(a,z)=>{nombres.push(a);return z})
    if(v)c[k]=v
  }
  for(const x of extras) {
    const i=h.indexOf(null)
    h[i<0?h.length:i]=x
  }
  let libre=Math.max(Math.ceil(h.length/30),...Object.keys(c).map(i=>Number(i)+1))
  for(const v of nombres)c[libre++]=v
  while(h.length&&!h.at(-1))h.pop()
  return {...r,c,h}
}

export function unir(base,local,remoto) {
  ;[base,local,remoto].forEach(validar)
  const out={}
  for(const k of claves(base,local,remoto)) {
    const b=base[k],l=local[k],r=remoto[k]
    const v=decidir(b,l,r,(a,z)=>{
      if(k==='teams')return equipos(b,a,z)
      if(k==='miCaja')return caja(b,a,z)
      const antes=new Set(b)
      return [...new Set([...z,...a])].filter(id=>!antes.has(id)||(a.includes(id)&&z.includes(id)))
    })
    if(v!==undefined)out[k]=v
  }
  return validar(out)
}

