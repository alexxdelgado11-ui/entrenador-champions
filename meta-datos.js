// Las entradas de Comunidad ya han pasado los controles de regulación y duplicados.
// Usamos solo los campos publicados, nunca los sets sugeridos por el editor.
const MetaDatos=(()=>{
 const minimo=30;
 const dia=f=>String(f||'').slice(0,10);
 const desplaza=(f,n)=>new Date(Date.parse(f)+86400000*n).toISOString().slice(0,10);
 const suma=(map,k,n=1)=>map.set(k,(map.get(k)||0)+n);
 const orden=map=>Array.from(map,([k,n])=>({k,n})).sort((a,b)=>b.n-a.n||a.k.localeCompare(b.k));
 const lista=(filas,claves)=>{
  const conteo=new Map();
  for(const f of filas)for(const k of new Set(claves(f)))if(k)suma(conteo,k);
  return {total:filas.length,datos:orden(conteo)}
 };
 function prepara(equipos,mega){
  return equipos.map(e=>{
   const miembros=e.m.map((x,i)=>{
    const f=e.faltas[i],sc=x.sc||'';
    const item=!f.includes('objeto')&&!sc.includes('i')?x.i:'';
    return {s:x.s,item,mega:item?mega(x.s,item)?.n:x.formaPublicada,
     habilidad:!f.includes('habilidad')&&!sc.includes('a')?x.a:'',
     naturaleza:!f.includes('naturaleza')&&!sc.includes('n')?x.n:'',
     puntos:!f.includes('puntos')&&x.p.some(Boolean)?x.p.join('/'):'',
     movimientos:f.includes('movimientos')?[]:x.m.filter(Boolean)}
   });
   return {e,fecha:dia(e.fecha),miembros,mons:[...new Set(miembros.map(m=>m.s))].sort(),
    megas:miembros.map(m=>m.mega).filter(Boolean).sort(),
    conMega:miembros.every(m=>m.item||m.mega),conItems:miembros.every(m=>m.item)}
  }).sort((a,b)=>b.fecha.localeCompare(a.fecha))
 }
 // Se agrupan las alineaciones idénticas antes de generar sus 57 subconjuntos.
 function nucleos(filas){
  const conteos=Array.from({length:7},()=>new Map()),grupos=new Map();
  for(const f of filas)suma(grupos,f.mons.join('|'));
  for(const [k,n] of grupos){
   const mons=k.split('|');
   function combina(i,tamano,clave){
    if(tamano>=2)suma(conteos[tamano],clave,n);
    for(let j=i;j<mons.length;j++)combina(j+1,tamano+1,clave?clave+'|'+mons[j]:mons[j])
   }
   combina(0,0,'')
  }
  return conteos.map(m=>{
   for(const [k,v] of m)if(v<2)m.delete(k);
   return orden(m)
  })
 }
 function ficha(filas,s){
  const datos=filas.filter(f=>f.mons.includes(s)),miembros=datos.map(f=>f.miembros.find(m=>m.s===s));
  const campo=k=>lista(miembros.filter(m=>m[k]),m=>[m[k]]);
  return {datos,item:campo('item'),habilidad:campo('habilidad'),naturaleza:campo('naturaleza'),puntos:campo('puntos'),
   movimientos:lista(miembros.filter(m=>m.movimientos.length),m=>m.movimientos),
   socios:lista(datos,f=>f.mons.filter(k=>k!==s))}
 }
 const objetos=filas=>lista(filas.filter(f=>f.conItems),f=>f.miembros.map(m=>m.item));
 const uso=filas=>lista(filas,f=>f.mons);
 const pares=filas=>lista(filas,f=>f.mons.flatMap((m,i)=>f.mons.slice(i+1).map(o=>m+'|'+o)));
 function tendencias(filas,medir){
  if(!filas.length)return;
  const fin=filas[0].fecha,inicio=desplaza(fin,-6),previo=desplaza(fin,-13);
  const a=filas.filter(f=>f.fecha>=inicio),b=filas.filter(f=>f.fecha>=previo&&f.fecha<inicio);
  // Excluir semanas truncadas al inicio de una regulación y muestras pequeñas.
  if(filas.at(-1).fecha>previo||[a,b].some(l=>l.length<minimo||new Set(l.map(f=>f.fecha)).size<2))return;
  const actual=medir(a),anterior=medir(b);
  const cambios=new Map([...actual.datos,...anterior.datos].map(({k})=>[k,{k,hoy:0,antes:0}]));
  for(const {k,n} of actual.datos)cambios.get(k).hoy=n;
  for(const {k,n} of anterior.datos)cambios.get(k).antes=n;
  for(const c of cambios.values())c.delta=Math.round(1000*(c.hoy/actual.total-c.antes/anterior.total))/10;
  return {cambios,inicio,fin,previo,hasta:desplaza(inicio,-1),actual:actual.total,anterior:anterior.total}
 }
 function resumen(filas){
  const items=filas.filter(f=>f.conItems),megas=filas.filter(f=>f.conMega);
  return {filas,uso:uso(filas),objetos:objetos(items),items,
   tendencia:tendencias(filas,uso),tendenciaObj:tendencias(items,objetos),
   solas:lista(megas,f=>f.megas.length===1?f.megas:[]),
   parejas:lista(megas,f=>f.megas.flatMap((m,i)=>f.megas.slice(i+1).map(o=>m+'|'+o))),
   ganadores:filas.filter(({e})=>e.origen==='torneo'&&e.puesto===1&&e.evento&&e.autor)}
 }
 return {minimo,prepara,nucleos,ficha,resumen,lista,pares,tendencias}
})();
if(typeof module!=='undefined')module.exports=MetaDatos;
