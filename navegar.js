// Resumen de un duelo sin cambios de Pokémon ni acciones de apoyo.
const Navegar5=(()=>{
 function ganador(a,b){
  if(!a||!b)return null;
  const primero=a.prioridad-b.prioridad||a.velocidad-b.velocidad;
  if(a.lento<b.rapido||a.lento===b.rapido&&primero>0)return 0;
  if(b.lento<a.rapido||b.lento===a.rapido&&primero<0)return 1;
  return -1
 }
 function imagen(url){
  return new Promise(resolve=>{
   if(!url)return resolve(null);
   const img=new Image(),limite=setTimeout(()=>resolve(null),4500);
   img.crossOrigin='anonymous';
   img.onload=()=>{clearTimeout(limite);resolve(img)};
   img.onerror=()=>{clearTimeout(limite);resolve(null)};
   img.src=url
  })
 }
 async function dibujar(canvas,equipo){
  const {nombre,reg,miembros,oculto}=equipo;
  const alto=oculto?278:320;
  canvas.width=1200;canvas.height=192+Math.ceil(miembros.length/2)*alto;
  const ctx=canvas.getContext('2d');
  const fondo=ctx.createLinearGradient(0,0,1200,canvas.height);
  fondo.addColorStop(0,'#451ba9');fondo.addColorStop(.52,'#1b0a42');fondo.addColorStop(1,'#100921');
  ctx.fillStyle=fondo;ctx.fillRect(0,0,1200,canvas.height);
  function texto(str,x,y,tamano,ancho,color='#fff',peso=600){
   ctx.fillStyle=color;ctx.font=peso+' '+tamano+'px Arial, sans-serif';ctx.fillText(str,x,y,ancho)
  }
  texto('ENTRENADOR CHAMPIONS    /    '+reg,38,47,24,740,'#bef44a',800);
  texto(nombre,36,107,48,1110,'#fff',800);
  const fotos=await Promise.all(miembros.map(m=>imagen(m.url)));
  miembros.forEach((m,i)=>{
   const x=34+i%2*578,y=137+Math.floor(i/2)*alto;
   ctx.fillStyle='#2d194e';ctx.beginPath();ctx.roundRect(x,y,554,alto-18,24);ctx.fill();
   ctx.fillStyle=m.color;ctx.beginPath();ctx.arc(x+73,y+72,51,0,Math.PI*2);ctx.fill();
   if(fotos[i])ctx.drawImage(fotos[i],x+13,y+12,120,120);
   else texto(String(i+1).padStart(2,'0'),x+46,y+86,42,60);
   texto(m.nombre,x+144,y+47,30,392);
   texto(m.tipos,x+144,y+79,21,390,'#c7ff51');
   texto(m.objeto,x+144,y+109,22,386,'#e1d6fa');
   texto(m.habilidad,x+22,y+151,22,502);
   m.movimientos.forEach((n,j)=>texto(n,x+22+j%2*260,y+196+Math.floor(j/2)*36,22,240,'#e7e1fb',500));
   if(!oculto)texto(m.reparto,x+22,y+276,19,506,'#c7ff51')
  });
  texto(oculto?'Puntos y naturaleza ocultos':'Reparto de puntos y naturaleza',36,canvas.height-25,19,1080,'#d7c7ed');
  return new Promise((ok,fallo)=>canvas.toBlob(b=>b?ok(b):fallo(Error('PNG')),'image/png'))
 }
 return {ganador,dibujar}
})();
