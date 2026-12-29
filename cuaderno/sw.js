// Solo controla cuaderno/. No almacena repeticiones, respuestas de cuenta ni el resto de la web.
const cacheName='ec-cuaderno-v1'
const root=new URL('./',self.location)
const files=['./','cuaderno.css','base.mjs','modelo.mjs','vista.mjs','hoja.mjs','idiomas.mjs',
 '../coach-modelo.js','../icono.svg','../fuentes/unbounded.woff2','../fuentes/lexend.woff2','../juego/datos.json']
const urls=files.map(f=>new URL(f,root).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName)
 await c.addAll(urls)
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==root.origin||e.request.method!=='GET')return
 u.search=''
 if(u.href===root.href+'index.html')u.href=root.href
 if(!urls.includes(u.href)&&!/^\/juego\/nombres-(en|fr|de|it|pt-BR|ja|ko|zh-TW)\.json$/.test(u.pathname))return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  try{
   const r=await fetch(u,{cache:'no-cache',signal:AbortSignal.timeout(4500)})
   if(r.ok){await cache.put(u,r.clone()).catch(()=>{});return r}
   return await cache.match(u)||r
  }catch{return await cache.match(u)||Response.error()}
 })())
})