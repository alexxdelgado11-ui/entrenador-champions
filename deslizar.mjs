// Reutiliza los botones visibles y sus rutas. No guarda otra lista de pestañas.
const raiz=document.documentElement
const barras='#nav,#sub,.em-tabs,.vistasE,#ta>.seg[data-tabla]'
const ignorar='input,textarea,select,dialog,video,audio,canvas,iframe,[contenteditable],[draggable=true],[role=slider],[role=scrollbar],[aria-roledescription=carousel],.swiper,.carrusel,.ord-activo'
const pausa=()=>!raiz.matches('[data-movil],[data-horizontal]')||
 raiz.matches('.ar-jugando,.en-vivo,.solo-obs,.solo-panel,.solo-mando,.presentacion')||
 document.body.matches('.busca-on,[data-tab=combates],[data-tab=panel],[data-tab=directos],[data-tab=practica]')||
 document.querySelector('dialog[open]')||document.activeElement?.matches('input,textarea,select,[contenteditable]')||
 window.getSelection()?.isCollapsed===false||Math.abs((window.visualViewport?.scale||1)*parseFloat(raiz.style.getPropertyValue('--r')||1)-1)>.09

// El desplazamiento propio, incluida una tabla que se sale por un solo lado, tiene prioridad.
function reservado(el){
 for(let p=el;p&&p!==document.body;p=p.parentElement){
  if(p._orden||p.onpointerdown||p.scrollWidth>p.clientWidth+2&&/auto|scroll/.test(getComputedStyle(p).overflowX))return true
 }
 return false
}
function destino(el,paso){
 const propia=el.closest(barras)
 const interna=el.closest('.em-analisis')?.querySelector('.em-tabs')||el.closest('#ta')?.querySelector(':scope>.seg[data-tabla]')
 const opciones=propia?[propia]:[interna,document.querySelector('#sub'),document.querySelector('#nav')]
 for(const barra of opciones){
  if(!barra?.offsetHeight||barra.clientWidth<10)continue
  const botones=[...barra.querySelectorAll(':scope>button:enabled')].filter(b=>b.offsetWidth&&b.getAttribute('aria-disabled')!=='true')
  // getBoundingClientRect también recoge el orden personalizado con CSS.
  const rects=new Map(botones.map(b=>[b,b.getBoundingClientRect()]))
  botones.sort((a,b)=>{
   const x=rects.get(a),y=rects.get(b)
   return Math.abs(x.top-y.top)>3?x.top-y.top:x.left-y.left
  })
  const i=botones.findIndex(b=>b.matches('[aria-current=page],[aria-pressed=true]'))
  if(i<0||!botones[i+paso])continue
  const de=botones[i],a=botones[i+paso]
  return {barra,de,a,origen:rects.get(de),fin:rects.get(a)}
 }
}

// Una sola pastilla y dos etiquetas. Se miden una vez al fijar la dirección.
function preparar(d){
 const {barra,de,a,origen,fin}=d
 const rect=barra.getBoundingClientRect(),activo=getComputedStyle(de),otro=getComputedStyle(a)
 const estilo=document.createElement('style')
 estilo.textContent=`
  .ec-desliza{isolation:isolate}
  .ec-desliza::before{content:"";position:absolute;pointer-events:none;z-index:-1;
   left:${origen.left-rect.left+barra.scrollLeft-barra.clientLeft}px;top:${origen.top-rect.top+barra.scrollTop-barra.clientTop}px;
   width:${origen.width}px;height:${origen.height}px;border-radius:${activo.borderRadius};
   background:${activo.background};box-shadow:${activo.boxShadow};transform-origin:top left;transform:var(--ec-paso)}
  html body .ec-desliza>button:is(.ec-sale,.ec-entra){
   background:transparent!important;box-shadow:none!important;border-color:transparent!important;transition:none!important;
   color:color-mix(in srgb,${activo.color} var(--ec-color),${otro.color})!important}
  .ec-desliza>.ec-sale{--ec-color:calc(100% - var(--ec-avance))}
  .ec-desliza>.ec-entra{--ec-color:var(--ec-avance)}
 `
 if(getComputedStyle(barra).position==='static')estilo.textContent+=' .ec-desliza{position:relative}'
 document.head.append(estilo)
 barra.classList.add('ec-desliza')
 de.classList.add('ec-sale')
 a.classList.add('ec-entra')
 d.pinta=f=>{
  barra.style.setProperty('--ec-paso',`translate(${(fin.left-origen.left)*f}px,${(fin.top-origen.top)*f}px) scale(${1+(fin.width/origen.width-1)*f},${1+(fin.height/origen.height-1)*f})`)
  barra.style.setProperty('--ec-avance',100*f+'%')
 }
 d.limpia=()=>{
  estilo.remove()
  barra.classList.remove('ec-desliza')
  barra.style.removeProperty('--ec-paso')
  barra.style.removeProperty('--ec-avance')
  de.classList.remove('ec-sale')
  a.classList.remove('ec-entra')
 }
}

let gesto
function cancelar(){
 if(!gesto)return
 cancelAnimationFrame(gesto.frame)
 gesto.d?.limpia()
 gesto=null
}
function inicio(e){
 cancelar()
 if(e.touches.length!==1||pausa()||!e.target.closest('main,#nav,#sub')||e.target.closest(ignorar))return
 const {clientX:x,clientY:y}=e.touches[0]
 if(x<24||x>innerWidth-24)return
 gesto={x,y,el:e.target,ruta:location.hash,scroll:scrollY,ancho:Math.min(innerWidth*.29,170)}
}
function mueve(e){
 const g=gesto
 if(!g)return
 if(e.touches.length!==1||Math.abs(scrollY-g.scroll)>5||!g.el.isConnected)return cancelar()
 const dx=g.x-e.touches[0].clientX,dy=Math.abs(g.y-e.touches[0].clientY)
 if(!g.d){
  if(Math.max(Math.abs(dx),dy)<10)return
  if(Math.abs(dx)<dy*1.6||reservado(g.el)||pausa())return cancelar()
  g.paso=Math.sign(dx)
  g.d=destino(g.el,g.paso)
  if(!g.d)return cancelar()
  preparar(g.d)
 }
 g.f=Math.min(1,Math.max(0,dx*g.paso/g.ancho))
 if(!g.frame)g.frame=requestAnimationFrame(()=>{g.frame=0;g.d.pinta(g.f)})
}
function fin(e){
 const g=gesto
 cancelar()
 if(!g?.d||!g.el.isConnected||e.touches.length||!g.d.a.isConnected||g.ruta!==location.hash||pausa())return
 const t=e.changedTouches[0],x=(g.x-t.clientX)*g.paso
 if(x<g.ancho*.58||x<=Math.abs(g.y-t.clientY)*1.45||Math.abs(scrollY-g.scroll)>=6)return
 const {barra,a}=g.d
 a.click()
 if(barra.matches('.em-tabs')&&barra.getBoundingClientRect().top<0)barra.scrollIntoView({block:'start',behavior:'instant'})
}
for(const [nombre,fn] of Object.entries({touchstart:inicio,touchmove:mueve,touchend:fin,touchcancel:cancelar})){
 document.addEventListener(nombre,fn,{passive:true,capture:true})
}
for(const nombre of ['pagehide','orientationchange','blur','popstate'])window.addEventListener(nombre,cancelar)
