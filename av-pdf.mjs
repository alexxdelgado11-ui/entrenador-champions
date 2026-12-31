// Hoja de Champions con las dos listas de campos publicadas por Play! Pokémon.
// https://www.pokemon.com/static-assets/content-assets/cms2/pdf/play-pokemon/rules/play-pokemon-vg-team-list.pdf
// Dibujar en el dispositivo permite respetar el alfabeto de cada jugador.
function a4(canvas){
 const jpg=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.97).split(',')[1]),c=>c.charCodeAt(0))
 const partes=[],offset=[0]
 let pos=0
 function add(data){
  const b=typeof data==='string'?new TextEncoder().encode(data):data
  partes.push(b)
  pos+=b.length
 }
 function obj(s){offset.push(pos);add(offset.length-1+' 0 obj\n'+s+'\nendobj\n')}
 add('%PDF-1.4\n')
 obj('<< /Type /Catalog /Pages 2 0 R >>')
 obj('<< /Type /Pages /Count 1 /Kids [3 0 R] >>')
 obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /F 5 0 R >> >> /Contents 4 0 R >>')
 const cmd='q 595 0 0 842 0 0 cm /F Do Q\n'
 obj('<< /Length '+cmd.length+' >>\nstream\n'+cmd+'endstream')
 offset.push(pos)
 add('5 0 obj\n<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n')
 add(jpg)
 add('\nendstream\nendobj\n')
 const inicio=pos
 add('xref\n0 6\n0000000000 65535 f \n'+offset.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join(''))
 add('trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n'+inicio+'\n%%EOF\n')
 return new Blob(partes,{type:'application/pdf'})
}
export function dibuja(K,T,L,X,datos,juez,pendiente){
 const lienzo=document.createElement('canvas')
 lienzo.width=1785;lienzo.height=2526
 const c=lienzo.getContext('2d')
 c.scale(3,3)
 const ink='#20183b',violeta='#563398',gris='#514960'
 const caja=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const txt=(x,y,t,w=250,size=10,bold=false,color=ink)=>{
  c.fillStyle=color
  c.font=(bold?'bold ':'')+size+'px Arial, sans-serif'
  c.fillText(t||'—',x,y,w)
 }
 caja(0,0,595,842,'white')
 caja(22,21,551,3,violeta)
 txt(22,46,'Pokémon Champions · '+L.sheet,385,16,true)
 txt(420,46,juez?'1 / 2 · '+L.staff:'2 / 2 · '+T.abierta,150,13,true,violeta)
 const fila=(x,y,n,v)=>{txt(x,y,n,110,9,false,gris);txt(x+116,y,v,145,10,true)}
 fila(22,68,L.player,datos.player)
 fila(22,86,L.trainer,datos.trainer)
 fila(22,104,L.team,datos.team)
 fila(22,122,'Nintendo Switch',datos.profile)
 fila(308,68,T.division,datos.division)
 if(juez){
  fila(308,86,'Player ID',datos.playerId)
  fila(308,104,L.birth,datos.birth)
  fila(308,122,'Support ID',datos.support)
 }
 if(pendiente)txt(22,139,L.pending,500,10,true,'#a02220')
 for(let j=0;j<6;j++){
  const m=X[j],x=22+281*(j%2),y=147+218*Math.floor(j/2)
  c.strokeStyle='#c9bfdc';c.lineWidth=.75;c.strokeRect(x,y,270,207)
  caja(x,y,270,26,'#eeeafa')
  txt(x+9,y+18,(j+1)+'   '+(m?K.nom(m.s):'—'),245,13,true)
  if(!m)continue
  const lines=[[L.nature,K.NT[m.n]?.[0]],[L.ability,K.hab(m.a)],[L.item,m.i?K.obj(m.i):T.sinObj]]
  lines.forEach(([label,value],i)=>{
   txt(x+9,y+44+i*18,label,80,9,false,gris)
   txt(x+96,y+44+i*18,value,165,10,true)
  })
  caja(x+9,y+90,251,.6,'#cec5df')
  txt(x+9,y+106,L.moves,145,9,true,violeta)
  for(let i=0;i<4;i++)txt(x+9,y+127+20*i,(i+1)+'   '+(m.m[i]?K.mov(m.m[i]):'—'),juez?148:248,10)
  if(juez)for(let i=0;i<6;i++){
   txt(x+166,y+107+17*i,K.KE[i],62,8,false,gris)
   txt(x+235,y+107+17*i,String(K.stat(K.P[m.s],m,i)),30,10,true)
  }
 }
 txt(22,820,'Entrenador Champions   ·   '+K.M.reg,500,9,false,gris)
 return lienzo
}
export function formulario(z,K,T,L,X){
 const equipo=K.cur()
 if(!equipo||!X.length){z.textContent=L.pending;return}
 const campos={player:L.player,trainer:L.trainer,team:L.team,profile:'Nintendo Switch',playerId:'Player ID',birth:L.birth,support:'Support ID'}
 const pendiente=equipo.borrador||X.length<4||X.length>6||X.some((m,i)=>m.sc||!K.P[m.s].a.includes(m.a)||m.m.filter(Boolean).length!==4||new Set(m.m).size<4||m.p.reduce((a,b)=>a+b,0)>66||X.slice(0,i).some(n=>n.s===m.s||n.i&&n.i===m.i))
 z.innerHTML=`<form autocomplete="off">
 <div class="av-out"><b>${K.esc(equipo.name)} · ${X.length} / 6</b>
 <small>${pendiente?L.pending+' · ':''}${T.privado}</small>
 <div class="av-grid"><button type="button" data-pdf="staff">PDF · ${L.staff}</button><button type="button" data-pdf="open">PDF · ${T.abierta}</button></div></div>
 <div class="av-grid">${Object.entries(campos).map(([k,v])=>'<label>'+v+'<input autocomplete="off" name="'+k+'" maxlength="55" type="'+(k==='birth'?'date':'text')+'" value="'+(k==='team'?K.esc(equipo.name):'')+'"></label>').join('')}
 <label>${T.division}<select name="division"><option value="">—</option><option>Junior</option><option>Senior</option><option>Master</option></select></label></div></form>`
 const form=z.querySelector('form')
 form.onsubmit=e=>e.preventDefault()
 for(const b of z.querySelectorAll('[data-pdf]'))b.onclick=()=>{
  const judge=b.dataset.pdf==='staff'
  const datos=Object.fromEntries(new FormData(form))
  const incompleto=pendiente||['player','trainer','team','profile','division',...(judge?['playerId','birth','support']:[])].some(k=>!datos[k].trim())
  const canvas=dibuja(K,T,L,X,datos,judge,incompleto)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(a4(canvas))
  a.download='Champions-'+b.dataset.pdf+'.pdf'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
}
