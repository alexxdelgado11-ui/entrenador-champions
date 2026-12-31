import {texto,boton} from './practica.mjs?v=1'

const archivo=()=>new Promise((resolve,reject)=>{
 const r=indexedDB.open('ec-series',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('partidas')
 r.onsuccess=()=>resolve(r.result)
 r.onerror=()=>reject(r.error)
})
async function usar(modo,fn){
 const db=await archivo()
 try{
  return await new Promise((ok,mal)=>{
   const tx=db.transaction('partidas',modo),req=fn(tx.objectStore('partidas'))
   tx.oncomplete=()=>ok(req.result)
   tx.onabort=()=>mal(tx.error)
  })
 }finally{db.close()}
}
export async function guardar(id,rep){
 if(!rep?.pasos?.length)return
 const contenido=new Blob([JSON.stringify(rep)])
 const datos=window.CompressionStream?await new Response(contenido.stream().pipeThrough(new CompressionStream('gzip'))).blob():contenido
 await usar('readwrite',tabla=>tabla.put({id,fecha:Date.now(),gzip:!!window.CompressionStream,datos},id))
}
async function leer(fila){
 const blob=fila.datos
 return fila.gzip?new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).json():JSON.parse(await blob.text())
}
const escapar=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const compartir=()=>texto('Compartir por turnos|Share turn by turn|ターン別に共有|Compartilhar por turno|Condividi per turno|Partager tour par tour|Zugfolge teilen|턴별 공유|分享回合紀錄')
export function portatil(rep,ui){
 const {jugadores,pasos}=structuredClone(rep)
 const titulo=escapar(jugadores.map(j=>j.nombre).join(' vs '))
 const filas=pasos.map(p=>{
  const c={...p,jugadores},a=ui.apunte(c)
  if(!a)return ''
  return '<details><summary>'+Number(a.p||1)+' · '+escapar(ui.narra(a.titulo,c))+'</summary>'+a.l.map(l=>'<p>'+escapar(ui.narra(l,c))+'</p>').join('')+'</details>'
 }).join('')
 return '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';style-src \'unsafe-inline\'"><title>'+titulo+'</title><style>body{font:1rem/1.5 system-ui;max-width:42rem;margin:auto;padding:1rem;color:#fcfcfc;background:#171922;overflow-wrap:anywhere}details{background:#242734;margin:.6rem 0;border-radius:1rem;padding:1rem}summary{cursor:pointer;font-weight:bold;color:#ff9b9b}h1{font-size:1.4rem}</style><h1>'+titulo+'</h1>'+filas
}
async function enviar(rep,ui){
 const f=new File([portatil(rep,ui)],'replay.html',{type:'text/html'})
 if(navigator.canShare?.({files:[f]}))try{return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}
 const a=document.createElement('a')
 a.download=f.name;a.href=URL.createObjectURL(f);a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
export function panel(raiz,s,abrir,ui){
 if(raiz.querySelector('[data-series]'))return
 const q=sel=>raiz.querySelector(sel)
 const reglas=q('.ar-normas'),fin=q('[data-accion="repeticion"]'),replay=q('[data-ar="auto"]')
 const zona=document.createElement('div')
 zona.dataset.series='';zona.dataset.nt=''
 zona.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;max-width:100%;margin-block:8px'
 if(s.pagina==='repeticion'){
  if(replay){
   zona.append(boton(compartir(),()=>enviar(s.rep,ui)))
   replay.closest('section')?.after(zona)
  }
  return
 }
 if(s.pagina==='combate'){
  if(fin){
   const b=boton(compartir(),async()=>{
    const r=await usar('readonly',t=>t.get(s.estado.combate.id))
    if(r)await enviar(await leer(r),ui)
    else fin.click()
   })
   fin.after(b);b.dataset.series=''
  }
  return
 }
 if(!reglas)return
 reglas.before(zona)
 const torneo=boton(texto('Práctica de torneo|Tournament practice|大会練習|Treino de torneio|Allenamento torneo|Entraînement tournoi|Turniertraining|대회 연습|大賽練習')+' · BO3 + OTS',()=>{
  for(const [k,v] of [['seis',''],['bo','3'],['hoja','OTS']])q('[data-ar="'+k+'"][data-v="'+v+'"]')?.click()
  if(q('[name=bo]')?.value==='3'&&q('[name=hoja]')?.value==='OTS'&&!q('[name=seis]')?.value)ui.avisar('✓ BO3 · OTS · 4/6')
 })
 const lista=document.createElement('details'),titulo=document.createElement('summary')
 titulo.textContent=texto('Repeticiones en este dispositivo|Replays on this device|端末のリプレイ|Replays neste dispositivo|Replay sul dispositivo|Replays sur cet appareil|Lokale Wiederholungen|기기 저장 리플레이|此裝置的重播')
 lista.append(titulo)
 lista.ontoggle=async()=>{
  if(!lista.open)return
  lista.replaceChildren(titulo)
  try{
   const filas=await usar('readonly',t=>t.getAll())
   if(!filas.length)lista.append('0')
   for(const r of filas.sort((a,b)=>b.fecha-a.fecha)){
    const fila=document.createElement('div')
    fila.className='row'
    fila.append(boton('▶ '+new Date(r.fecha).toLocaleString(document.documentElement.lang),async()=>abrir(r.id,await leer(r))),
     boton(compartir(),async()=>enviar(await leer(r),ui)),
     boton(texto('Borrar|Delete|削除|Apagar|Elimina|Supprimer|Löschen|삭제|刪除'),async e=>{
      if(!confirm(e.target.textContent+'?'))return
      await usar('readwrite',t=>t.delete(r.id));fila.remove()
     }))
    lista.append(fila)
   }
  }catch{lista.append('⚠ 💾')}
 }
 zona.append(torneo,lista)
}
