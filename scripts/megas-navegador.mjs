// Colocación de las megas: las 88, de frente y de espaldas, en los dos puestos y junto a un compañero.
// Compara los pies del dibujo (medidos en los píxeles de la imagen, sin usar la tabla) con la línea del suelo y con la forma de antes.
// node scripts/megas-navegador.mjs [ancho…] · CAPTURAS=carpeta guarda cada mega. SOLO=texto filtra. Necesita Playwright y las dependencias de combates/.
import path from 'node:path';
import {abrir,partida,ficha,criaturas,altura} from './escena.mjs';
const megas=Object.entries(criaturas).flatMap(([n,c])=>(c.megas||[]).map(m=>({base:n,c,m}))).filter(x=>!process.env.SOLO||x.m.id.includes(process.env.SOLO));
// Además de las megas: los otros cambios de forma. [nombre de la especie, forma, tipos]
const OTRAS=process.env.SOLO?[]:[['Aegislash','Aegislash-Blade',['Acero','Fantasma']],['Castform','Castform-Rainy',['Agua']],['Castform','Castform-Sunny',['Fuego']],['Castform','Castform-Snowy',['Hielo']],['Mimikyu','Mimikyu-Busted',['Fantasma','Hada']],['Ditto','Garchomp',['Dragón','Tierra']],['Ditto','Raichu-Mega-X',['Eléctrico']],['Meowstic','Meowstic-F-Mega',['Psíquico']]].filter(([n])=>criaturas[n]);
const casos=[...megas.map(({base,c,m})=>({n:m.id,base:{nombre:base,especie:base,especieId:c.id,tipos:c.tipos,altura:altura(c.id)},x:{nombre:base,especie:m.nombre,especieId:m.id,tipos:m.tipos,altura:altura(m.id),mega:true}})),...OTRAS.map(([n,id,tipos])=>({n:n+'→'+id,base:{nombre:n,especie:n,especieId:criaturas[n].id,tipos:criaturas[n].tipos,altura:altura(criaturas[n].id)},x:{nombre:n,especie:id,especieId:id,tipos,altura:altura(id),transformado:n==='Ditto'}}))];
const anchos=process.argv.slice(2).map(Number),e=await abrir(),mal=[];let hechas=0,peor=0;const flotan=new Set();
const inc={nombre:'Incineroar',especie:'Incineroar',especieId:'Incineroar',tipos:['Fuego','Siniestro'],altura:1.8};
async function ancho(w,parte,de){
 const p=await e.pagina({ancho:w,alto:w<900?844:800,anim:'no'}),g=partida([ficha('Incineroar',['Lanzallamas'])],[ficha('Incineroar',['Lanzallamas'])]).ve();
 let v=1;const pon=async(a,b)=>{const c=structuredClone(g);c.version=++v;c.pasos=[];for(const l of [0,1])[a,b].forEach((x,k)=>{const y={...c.lados[l].puestos[k],...x,i:k};c.lados[l].puestos[k]=y;c.lados[l].equipo[k]={...c.lados[l].equipo[k],...x}});await p.pone(c)};
 const mide=()=>p.evaluate(async()=>{
  const espera=async i=>{for(let n=0;n<200;n++){if(i.isConnected&&i.complete&&i.naturalWidth)return;await new Promise(r=>setTimeout(r,25))}};
  const esc=document.querySelector('.ar-escena'),E=esc.getBoundingClientRect(),z=E.width/esc.clientWidth,out={},pies=window.__pies??=new Map();
  for(const q of ['p0','p1','r0','r1']){
   const el=esc.querySelector('.ar-puesto[data-pos='+q+']'),im=el.querySelector('.ar-cuerpo img');if(!im){out[q]={falta:1};continue}await espera(im);await new Promise(r=>setTimeout(r,10));
   const src=im.currentSrc;if(!pies.has(src)&&!/\.gif/.test(src)){const k=new Image();k.crossOrigin='';k.src=src;await k.decode();const c=document.createElement('canvas');c.width=k.naturalWidth;c.height=k.naturalHeight;const t=c.getContext('2d');t.drawImage(k,0,0);const d=t.getImageData(0,0,c.width,c.height).data;let b=0;for(let i=3;i<d.length;i+=4)if(d[i]>60)b=Math.floor(i/4/c.width)+1;pies.set(src,b/c.height)}
   const r=im.getBoundingClientRect(),k=el.querySelector('.ar-cuerpo').getBoundingClientRect();
   out[q]={src,suelo:(el.getBoundingClientRect().top-E.top)/z,pies:((pies.has(src)?r.top+pies.get(src)*r.height:k.bottom)-E.top)/z,flota:el._caja.flota,l:(k.left-E.left)/z,t:(k.top-E.top)/z,r:(k.right-E.left)/z,b:(k.bottom-E.top)/z,W:esc.clientWidth,H:esc.clientHeight};
  }
  const R=[...esc.querySelectorAll('.ar-huds-r .ar-placa-caja')].map(x=>x.getBoundingClientRect());out.barras=Math.max(...R.map(x=>(x.bottom-E.top)/z));return out});
 for(const [n,k] of casos.entries()){
  if(n%de!==parte)continue;
  for(const puesto of [0,1]){
   const orden=x=>puesto?[inc,x]:[x,inc];
   await pon(...orden(k.base));const a=await mide();await pon(...orden(k.x));const b=await mide();
   for(const q of ['p'+puesto,'r'+puesto]){
    const A=a[q],B=b[q],C=b[q[0]+(1-puesto)],d=(t)=>mal.push(`${w} ${k.n} ${q}: ${t}`);hechas++;
    if(B.falta){d('sin imagen');continue}
    if(B.flota)flotan.add(k.n);
    peor=Math.max(peor,Math.abs(B.pies+B.flota-B.suelo));
    if(Math.abs(B.pies+B.flota-B.suelo)>1.5)d(`pies a ${(B.pies+B.flota-B.suelo).toFixed(1)} px del suelo`);
    if(Math.abs(A.suelo-B.suelo)>.5)d('cambia la línea del suelo');
    if(B.l<0||B.r>B.W||B.t<0||B.b>B.H+1)d(`se sale ${[B.l,B.t,B.r,B.b].map(Math.round)}`);
    const tapa=Math.max(0,Math.min(B.r,C.r)-Math.max(B.l,C.l))/(C.r-C.l);if(tapa>.34)d(`tapa al compañero ${Math.round(tapa*100)} %`);
    const alto=(B.b-B.t)/(A.b-A.t),area=Math.sqrt(alto*(B.r-B.l)/(A.r-A.l));if(!/Ditto|Mimikyu|Aegis/.test(k.n)&&(area>1.45||area<.65))d(`tamaño ×${area.toFixed(2)}`);
    if(q[0]==='r'&&w<900&&B.t<b.barras-14)d(`tapa las barras ${Math.round(b.barras-B.t)} px`);
   }
   if(process.env.CAPTURAS)await p.locator('.ar-escena').screenshot({path:path.join(process.env.CAPTURAS,`${k.n.replace('→','_')}-${puesto}-${w}.png`)});
  }
 }
 if(p.errores.length)mal.push(w+' consola: '+p.errores.slice(0,3));await p.context().close()
}
for(const w of anchos.length?anchos:[390,1366])await Promise.all([0,1,2].map(i=>ancho(w,i,3)));
await e.cerrar();console.log(`${megas.length+OTRAS.filter(x=>/Mega$/.test(x[1])).length} megas y ${OTRAS.filter(x=>!/Mega$/.test(x[1])).length} formas, ${hechas} colocaciones. Peor diferencia con el suelo: ${peor.toFixed(2)} px. Flotan: ${[...flotan].join(', ')}`);
if(mal.length)console.log(mal.length+' fallos\n'+mal.join('\n'));process.exit(mal.length?1:0)
