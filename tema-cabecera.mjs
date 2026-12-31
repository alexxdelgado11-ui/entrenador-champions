import {textos} from './av-textos.mjs'
const root=document.documentElement
const modo=document.getElementById('modo')
const boton=document.createElement('button')
boton.id='tema-cab'
boton.type='button'
boton.dataset.nt=''
boton.setAttribute('aria-haspopup','dialog')
boton.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20c2 0 3-2 2-3.5S13 15 16 15h2c6 0 5-13-6-13Z"/><circle cx="7" cy="10" r="1"/><circle cx="11" cy="6.8" r="1"/><circle cx="16" cy="8" r="1"/><circle cx="6.5" cy="15" r="1"/></svg><span></span>'
function ubicar(){
 if(modo.nextElementSibling!==boton)modo.after(boton)
}
function idioma(){
 const t=textos(root.lang).tema
 boton.title=t
 boton.setAttribute('aria-label',t)
 boton.querySelector('span').textContent=t
}
ubicar()
idioma()
const cabecera=new MutationObserver(ubicar)
for(const nodo of [document.querySelector('header'),document.getElementById('menuM-a')])cabecera.observe(nodo,{childList:true})
new MutationObserver(idioma).observe(root,{attributes:true,attributeFilter:['lang']})

boton.onclick=()=>{
 const T=textos(root.lang)
 const d=document.createElement('dialog')
 d.id='tema-dialog'
 d.dataset.nt=''
 d.setAttribute('aria-labelledby','tema-titulo')
 d.innerHTML=`<div class="row"><h2 class="x" id="tema-titulo">${T.tema}</h2><button type="button">×</button></div>
 <div class="tema-modos"><button data-luz="light">${T.claro}</button><button data-luz="dark">${T.oscuro}</button></div>
 <div class="avc">${['original','azul','coral','menta','oro'].map(k=>'<button data-color="'+k+'"><i data-acento="'+k+'"></i>'+T[k]+'</button>').join('')}</div>`
 const cerrar=d.querySelector('button')
 cerrar.setAttribute('aria-label',document.getElementById('menuM-x').textContent)
 const marca=()=>{
  const luz=root.dataset.modo||root.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')
  for(const b of d.querySelectorAll('[data-luz], [data-color]')){
   b.setAttribute('aria-pressed',b.dataset.luz?b.dataset.luz===luz:b.dataset.color===(root.dataset.acento||'original'))
  }
  for(const b of document.querySelectorAll('#da [data-theme-choice],#da [data-accent]')){
   b.setAttribute('aria-pressed',b.dataset.themeChoice?b.dataset.themeChoice===luz:b.dataset.accent===(root.dataset.acento||'original'))
  }
 }
 d.onclick=e=>{
  const b=e.target.closest('button')
  if(b===cerrar)return d.close()
  if(!b)return
  if(b.dataset.luz&&b.getAttribute('aria-pressed')!=='true')modo.click()
  if(b.dataset.color){
   const color=b.dataset.color==='original'?'':b.dataset.color
   root.dataset.acento=color
   try{localStorage.setItem('ec-acento',JSON.stringify(color))}catch{}
  }
  marca()
 }
 d.onclose=()=>d.remove()
 document.body.append(d)
 marca()
 d.showModal()
}