// PDF A4 de una página. Las fuentes estándar usan WinAnsi y cada carácter ocupa un byte.
function pdfTorneo(reg,filas,cerrada){
 const tinta='0.11 0.08 0.20',violeta='0.29 0.16 0.55';
 let dibujo='';
 function texto(x,y,valor,tam=10,negrita=false,ancho=535,color=tinta){
  const t=String(valor).normalize('NFC').replace(/♀/g,' hembra').replace(/♂/g,' macho').replace(/[’‘]/g,"'").replace(/[–−]/g,'-');
  if(/[^\x20-\xff]/.test(t))throw Error('Texto no compatible');
  const tipo=negrita?'Helvetica-Bold':'Helvetica';
  const ctx=medida;
  ctx.font=(negrita?'bold ':'')+tam+'px Arial';
  const size=Math.min(tam,tam*ancho/Math.max(1,ctx.measureText(t).width+2)).toFixed(2);
  const cadena=t.replace(/[()\\]/g,'\\$&');
  dibujo+=`BT ${color} rg /${tipo} ${size} Tf ${x} ${842-y} Td (${cadena}) Tj ET\n`
 }
 const medida=document.createElement('canvas').getContext('2d');
 function rect(x,y,w,h,color){dibujo+=`${color} rg ${x} ${842-y-h} ${w} ${h} re f\n`}
 texto(28,38,'Pokémon Champions',19,true);
 texto(330,37,'VGC    /    Regulación '+reg+'    /    Nivel 50',11,true,235,violeta);
 texto(28,58,cerrada?'LISTA CERRADA   /   JUEZ':'LISTA ABIERTA   /   RIVAL',11,true,530,violeta);
 texto(28,82,'Nombre de Entrenador en el juego',10,true);
 rect(203,84,362,.6,tinta);
 if(cerrada){
  texto(28,105,'Nombre completo',10,true);rect(122,107,443,.6,tinta);
  texto(28,128,'ID de jugador',10,true);rect(102,130,180,.6,tinta);
  texto(300,128,'Fecha de nacimiento',10,true);rect(411,130,154,.6,tinta)
 }else texto(28,111,'Copia para compartir antes del combate',11);
 filas.forEach((f,i)=>{
  const y=147+i*108;
  rect(28,y,539,22,'0.93 0.91 0.98');
  texto(35,y+15,(i+1)+'   '+f.nombre,12,true,185);
  texto(225,y+15,'Objeto · '+f.objeto,10,true,165);
  texto(396,y+15,'Habilidad · '+f.habilidad,10,true,164);
  f.movimientos.forEach((m,j)=>texto(35+132*j,y+43,(j+1)+'. '+m,10,false,127));
  if(cerrada){
   texto(35,y+66,'Naturaleza',9,true);texto(35,y+83,f.naturaleza,10,false,110);
   texto(148,y+80,'Puntos',9,true);texto(148,y+95,'Estadísticas',9,true);
   ['PS','Ataque','Defensa','At. Esp.','Def. Esp.','Velocidad'].forEach((n,j)=>{
    const x=219+58*j;
    texto(x,y+65,n,9,true,55,violeta);texto(x,y+80,f.puntos[j]);texto(x,y+95,f.stats[j],10,true)
   })
  }else{
   texto(35,y+74,'Notas',9,true,60,violeta);rect(73,y+76,485,.4,'0.70 0.68 0.75')
  }
 });
 rect(28,798,539,1,violeta);
 texto(28,814,'Entrenador Champions   /   '+reg,9,true);
 texto(420,814,cerrada?'Uso del juez     1 / 1':'Uso del rival     1 / 1',9,true);
 const objetos=[
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /Helvetica 4 0 R /Helvetica-Bold 5 0 R >> >> /Contents 6 0 R >>',
  ...['Helvetica','Helvetica-Bold'].map(n=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+n+' /Encoding /WinAnsiEncoding >>'),
  '<< /Length '+dibujo.length+' >>\nstream\n'+dibujo+'endstream'
 ];
 let pdf='%PDF-1.4\n%âãÏÓ\n',tabla='xref\n0 7\n0000000000 65535 f \n';
 objetos.forEach((o,j)=>{
  tabla+=String(pdf.length).padStart(10,'0')+' 00000 n \n';
  pdf+=(j+1)+' 0 obj\n'+o+'\nendobj\n'
 });
 pdf+=tabla+'trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n';
 return new Blob([Uint8Array.from(pdf,c=>c.charCodeAt(0))],{type:'application/pdf'})
}

function panelHoja(reg,filas,avisos,borrador,vigente,faltanStats){
 const d=document.createElement('dialog');
 d.id='hoja9';d.setAttribute('aria-labelledby','titulo9');
 d.innerHTML=`<form method="dialog"><div class="row"><h2 class="x" id="titulo9">Hoja de torneo</h2><button>Cerrar</button></div>
 <p>Regulación ${reg} · Una página A4 por copia.</p><div role="status"></div>
 <p>Comprueba el equipo con el juego. Rellena tus datos a mano al imprimir. Si el torneo pide registro en RK9, hazlo también allí.</p>
 <label hidden><input type="checkbox">He revisado en el juego los valores del borrador y los he corregido si hacía falta.</label>
 <button type="button" class="go">PDF abierto · Rival</button><small>Pokémon, objeto, habilidad y movimientos.</small>
 <button type="button">PDF cerrado · Juez</button><small>Añade naturaleza, puntos y estadísticas finales.</small></form>`;
 const estado=d.querySelector('[role=status]'),check=d.querySelector('input'),botones=d.querySelectorAll('[type=button]');
 if(avisos.length){
  estado.textContent=avisos.join(' ');
  for(const z of d.querySelectorAll('button[type=button],small,p:nth-of-type(2)'))z.hidden=true
 }else{
  if(faltanStats){
   botones[1].disabled=true;
   estado.textContent='Para la copia del juez, guarda el borrador y completa la naturaleza y los puntos en Mi equipo.'
  }
  if(borrador){
   check.parentElement.hidden=false;
   check.onchange=()=>botones.forEach(b=>b.disabled=!check.checked);
   check.onchange()
  }
  botones.forEach((b,j)=>b.onclick=()=>{
   if(!vigente()){estado.textContent='La regulación ha cambiado. Recarga la página.';return}
   try{
    const url=URL.createObjectURL(pdfTorneo(reg,filas,!!j)),a=document.createElement('a');
    a.href=url;a.download='Champions-'+reg+(j?'-juez':'-rival')+'.pdf';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000)
   }catch{estado.textContent='No se ha podido generar la hoja. Revisa los datos del equipo.'}
  })
 }
 document.body.append(d);d.onclose=()=>d.remove();d.showModal()
}
