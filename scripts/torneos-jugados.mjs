// Guarda en torneos-jugados/ los torneos terminados de Pokémon Champions en dobles que publica la API de Limitless.
// Uso: node scripts/torneos-jugados.mjs [--dias 30] [--minimo 16]. No pide clave. Límite de la API: 50 consultas cada 5 minutos.
// indice.json lleva lo justo para la lista; cada torneo va en su archivo. Nunca borra: si algo falla, se queda lo que había y se prueba al día siguiente.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import Jugados from '../jugados.js';

const API='https://play.limitlesstcg.com/api/tournaments',RAIZ=fileURLToPath(new URL('../',import.meta.url));
const espera=ms=>new Promise(ok=>setTimeout(ok,ms));

// Una consulta cada vez, con pausa. Respeta el límite que dice la propia API y reintenta los fallos pasajeros
export function cliente({pide=fetch,duerme=espera,pausa=1000,intentos=4,avisa=()=>{}}={}){
 let turno=0,frena=0;
 const segundos=r=>+r.headers.get('retry-after')||+/\bt=(\d+)/.exec(r.headers.get('ratelimit')||'')?.[1]||0;
 return async function trae(url){
  for(let i=1;;i++){
   if(frena){avisa(`Límite de la API: espero ${frena} s`);await duerme(frena*1000);frena=0}
   else if(turno++)await duerme(pausa);
   let fallo,pasajero=true;
   try{
    const r=await pide(url,{signal:AbortSignal.timeout(30000),headers:{'user-agent':'entrenador-champions'}});
    const quedan=/\br=(\d+)/.exec(r.headers.get('ratelimit')||'')?.[1];
    if(r.ok){const d=await r.json();if(quedan!==undefined&&+quedan<1)frena=segundos(r)+1;return d}
    fallo='HTTP '+r.status;pasajero=r.status===429||r.status>=500;
    if(r.status===429)frena=Math.min(600,(segundos(r)||60)+1)
   }catch(e){fallo=e.message}
   if(!pasajero||i>=intentos)throw Error(`${fallo} · ${url}`);
   avisa(`${fallo}. Reintento ${i}`);if(!frena)await duerme(2000*2**i)
  }
 }
}
const lee=(f,d)=>{if(!fs.existsSync(f))return d;return JSON.parse(fs.readFileSync(f,'utf8'))};
// Primero en un archivo aparte: si se corta a medias, el bueno sigue entero
const escribe=(f,texto)=>{fs.writeFileSync(f+'.tmp',texto);fs.renameSync(f+'.tmp',f)};
// Un torneo por línea: los cambios de cada día se ven bien en GitHub
const textoIndice=I=>`{"v":1,"actualizado":${JSON.stringify(I.actualizado)},"torneos":[\n${I.torneos.map(t=>JSON.stringify(t)).join(',\n')}\n]}\n`;

export async function actualiza({trae,carpeta,mons,dias=30,minimo=16,ahora=Date.now(),avisa=()=>{}}){
 fs.mkdirSync(carpeta,{recursive:true});
 const fIndice=path.join(carpeta,'indice.json'),fFuera=path.join(carpeta,'descartados.json');
 const I=lee(fIndice,{v:1,actualizado:'',torneos:[]}),fuera=lee(fFuera,{}),ya=new Set(I.torneos.map(t=>t.id)),desde=ahora-dias*864e5;
 const porClave=new Map(mons.map(n=>[Jugados.clave(n),n])),nombreDe=m=>porClave.get(Jugados.clave(m.id))||porClave.get(Jugados.clave(m.name))||m.name,hay=n=>porClave.has(Jugados.clave(n));
 // La lista de la API solo trae torneos terminados, del más nuevo al más antiguo
 const L=new Map;
 for(let p=1;p<=60;p++){
  const d=await trae(`${API}?game=VGC&limit=50&page=${p}`);
  if(!Array.isArray(d))throw Error('La lista de torneos no tiene el formato esperado');
  for(const t of d)if(/^[\da-f]{24}$/.test(t?.id||'')&&Date.parse(t.date)>=desde&&Date.parse(t.date)<=ahora)L.set(t.id,t);
  if(!d.length||d.some(t=>Date.parse(t.date)<desde))break
 }
 if(!L.size)throw Error('La API no ha devuelto ningún torneo');
 const nuevos=[...L.values()].filter(t=>t.players>=minimo&&!ya.has(t.id)&&!fuera[t.id]),cuenta={nuevos:0,descartados:0,fallos:[]};
 avisa(`${L.size} torneos en ${dias} días, ${nuevos.length} por traer`);
 const guarda=()=>{
  I.torneos.sort((a,b)=>b.f.localeCompare(a.f)||a.id.localeCompare(b.id));I.actualizado=new Date(ahora).toISOString();
  escribe(fIndice,textoIndice(I));escribe(fFuera,JSON.stringify(fuera,null,1)+'\n')
 };
 for(const t of nuevos){
  try{
   if(Jugados.otroJuego(t.format)||Jugados.individual(t.name)){fuera[t.id]=t.name+' · otro juego o individuales';cuenta.descartados++;continue}
   const S=await trae(`${API}/${t.id}/standings`);
   if(!Array.isArray(S)||!S.length)throw Error('Clasificación vacía');
   // Sin primer puesto, la clasificación aún no está cerrada: se mira otra vez mañana
   if(!S.some(p=>p.placing===1))throw Error('Clasificación sin cerrar');
   if(!Jugados.esChampions({formato:t.format,nombre:t.name},S,hay)){fuera[t.id]=t.name+' · no consta que sea Champions en dobles';cuenta.descartados++;continue}
   const d=await trae(`${API}/${t.id}/details`);
   // Los que el organizador no lista solo se ven con su enlace: no son para publicarlos aquí
   if(d?.isPublic===false){fuera[t.id]='No listado';cuenta.descartados++;continue}
   const T=Jugados.compacta(t,d,S,nombreDe);
   escribe(path.join(carpeta,t.id+'.json'),JSON.stringify(T)+'\n');
   I.torneos.push(Jugados.resumen(T));cuenta.nuevos++;guarda();avisa(`${cuenta.nuevos} · ${T.j.length} jugadores · ${t.name}`)
  }catch(e){cuenta.fallos.push(`${t.id} ${t.name}: ${e.message}`);avisa('FALLO '+cuenta.fallos.at(-1));
   // Si la API ha dejado de responder, no se insiste con todos los demás
   if(cuenta.fallos.length>=5&&!cuenta.nuevos)break}
 }
 guarda();
 return {...cuenta,total:I.torneos.length,equipos:I.torneos.reduce((a,t)=>a+t.e,0),jugadores:I.torneos.reduce((a,t)=>a+t.j,0)}
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const opcion=(n,d)=>{const i=process.argv.indexOf('--'+n),v=i<0?d:Number(process.argv[i+1]);if(!Number.isFinite(v)||v<1)throw Error('--'+n+' tiene que ser un número');return v},avisa=t=>console.error(t);
 const carpeta=path.join(RAIZ,'torneos-jugados'),mons=JSON.parse(fs.readFileSync(path.join(RAIZ,'juego/datos.json'),'utf8')).mons.map(m=>m.n);
 const r=await actualiza({trae:cliente({avisa}),carpeta,mons,dias:opcion('dias',30),minimo:opcion('minimo',16),avisa});
 const peso=fs.readdirSync(carpeta).reduce((a,f)=>a+fs.statSync(path.join(carpeta,f)).size,0);
 console.log(`Torneos: ${r.total} (${r.nuevos} nuevos, ${r.descartados} descartados). Jugadores: ${r.jugadores}. Equipos: ${r.equipos}. Ocupa: ${(peso/1048576).toFixed(2)} MB.`);
 if(r.fallos.length){console.error('Sin traer:\n'+r.fallos.join('\n'));process.exitCode=1}
}
