import test from 'node:test'
import assert from 'node:assert/strict'
import {conserva,clasificado,presencial,smogon} from './fuentes/origenes.mjs'
import {calcula,duplicados,paginas,ordena,buscador} from './fuentes/torneos.mjs'
import J from '../jugados.js'

test('Una caída, una fecha anterior o una respuesta extraña no sustituyen la última captura',async()=>{
 const avisos=[],viejo={fecha:'2026-12-29',n:100}
 for(const fn of [()=>{throw Error('HTTP 503')},()=>({fecha:'2026-12-01'}),()=>clasificado({},Date.now(),async()=>({}))]){
  assert.equal(await conserva('Dobles',viejo,fn,avisos),viejo)
 }
 assert.equal(avisos.length,3)
 assert.match(avisos[0],/Dobles.*503.*conserva/)
})
test('No reutilizar el corte ni la regulación equivocados',async()=>{
 assert.equal(await smogon('2026-11','M-D',async()=>'<a href="gen9championsvgc2026regmc-0.json">'),null)
 await assert.rejects(smogon('2026-11','M-C',async(u,j=true)=>j?{info:{}}:'<a href="gen9championsvgc2026regmc-0.json">'),/muestra/)
})
test('El nivel y el formato deben coincidir con el fichero, sin sustituir cortes ausentes',async()=>{
 const metagame='gen9championsvgc2026regmdbo3'
 const respuesta={info:{metagame,cutoff:1760,'number of battles':1200},data:Object.fromEntries(
  Array.from({length:30},(_,i)=>['p'+i,{usage:.2,Abilities:{a:1},Moves:{a:2},Items:{a:1}}]))}
 const pedir=async url=>url.endsWith('/')?'<a href="'+metagame+'-1760.json">':respuesta
 const d=await smogon('2026-12','M-D',pedir,'Bo3',1760)
 assert.deepEqual([d.corte,d.formato,d.n,d.lista[0][1]],[1760,'Bo3',1200,20])
 assert.deepEqual(d.lista[0],['p0',20])
 assert.equal(await smogon('2026-12','M-D',pedir,'Bo1',1760),null)
 assert.equal(await smogon('2026-12','M-D',pedir,'Bo3',1630),null)
 respuesta.info.cutoff=0
 await assert.rejects(smogon('2026-12','M-D',pedir,'Bo3',1760),/corte/)
})
test('Una combinación desordenada y un código repetido no se publican dos veces',()=>{
 const check=duplicados([{regulacion:'M-D',autor:'Alex',codigo:'X123',equipo:'A @ Item\n\nB\n\nC\n\nD\n\nE\n\nF'}])
 assert.ok(check('M-D','ALEX','','FEDCBA'.split('')))
 assert.ok(check('M-D','Otro','x123','GHIJKL'.split('')))
 assert.ok(!check('M-E','Alex','','FEDCBA'.split('')))
})
test('La muestra del torneo no se reduce al deduplicar Copiar. Ganar pesa más',()=>{
 const mons=[...'ABCDEFG'].map(n=>({n}))
 const T=J.compacta({id:'a'.repeat(24),date:'2026-12-16',format:'M-D',name:'M-D'},null,
  Array.from({length:30},(_,i)=>({player:'p'+i,placing:i+1,decklist:[...(i?'ABCDEG':'ABCDEF')].map(name=>({name}))})))
 const r=calcula([T],[],{mons},Date.parse('2026-12-30')).regs['M-D']
 assert.equal(r.meta.n,30);assert.equal(r.equipos.length,2)
 const [,uso,peso]=r.meta.lista.find(x=>x[0]==='F')
 assert.ok(peso>uso);assert.equal(r.equipos[0].grado,0)
})
test('Agenda con hora de sede y enlace oficial',()=>{
 const t={country:'FR',when:'2027-01-03 15:00:00',city:'Paris',name:'Cup',pokemon_url:'https://events.pokemon.com/events/1234'}
 assert.equal(presencial(t).pais,'Francia')
 assert.throws(()=>presencial({...t,pokemon_url:'https://example.org/12345'}))
})
test('50 000 referencias sin imágenes ni fichas en el índice de apertura',()=>{
 const a=paginas(ordena(Array.from({length:50000},(_,i)=>({autor:'Entrenador'+i,id:String(i),fecha:'2026-12-12',puesto:1,grado:1,nombres:[]})),[]))
 assert.equal(a[0].length,36);assert.ok(a.every(b=>b.length<=256))
 assert.equal(a.flat().length,50000)
 const indice=buscador(a,a.map((_,i)=>String(i)))
 assert.equal(Object.values(indice).filter(x=>x.texto.includes('Entrenador49999')).length,1)
})

import {exclusivas} from '../eventos-fuentes.mjs'
import {calendario,puestos} from './fuentes/agenda.mjs'
test('Deduplica tienda y fuente oficial sin ocultar el mismo nombre en otro país',()=>{
 const t={ciudad:'Murcia',pais:'España',fecha:'2027-01-02T10:00:00',nombre:'Copa local',enlace:'https://events.pokemon.com/events/123'}
 const manual=[{lugar:'Murcia',pais:'España',fecha:'2027-01-02T09:00:00Z',nombre:'Copa local (League Cup VGC)',enlace:'https://tienda.example'}]
 assert.deepEqual(exclusivas([t,{...t,enlace:t.enlace+'4',pais:'Perú'}],manual).map(x=>x.pais),['Perú'])
})
test('No se mezclan las regulaciones de Victory Road. Exige seis especies reconocidas',()=>{
 const fila=(...c)=>'<tr>'+c.map(x=>'<td>'+x+'</td>').join('')+'</tr>'
 const l=calendario(fila('5–6 Dec 2026','<a href="https://victoryroad.pro/2027-las-vegas/">Las Vegas</a>','','M-C'))
 assert.equal(l[0].reg,'M-C')
 assert.equal(l[0].fecha,'2026-12-06')
 const mons=[...'ABCDEF'].map(n=>({n}))
 const html=fila('1','6-1','','Jugador','','<img alt="A Mega">'+mons.slice(1).map(m=>'<img alt="'+m.n+'">').join(''))
 assert.equal(puestos(html,mons).length,1)
 assert.equal(puestos(html,mons.slice(1)).length,0)
})

import {recogeCalendario} from './fuentes/agenda.mjs'
import {tendencia} from './fuentes/torneos.mjs'
test('Compara dos semanas de uso real, incluso si una especie desaparece',()=>{
 const l=Array.from({length:140},(_,i)=>({fecha:'2026-12-'+String(17+Math.floor(i/10)),fuente:'Limitless',peso:1,nombres:i<70?['A']:['B']}))
 const v=tendencia(l)
 assert.deepEqual(v.cambios,[['B',0,100,100],['A',100,0,-100]])
 assert.equal(v.anterior.fecha,'2026-12-23')
 assert.equal(v.n,70)
 assert.equal(tendencia(l.slice(10)).anterior,undefined)
 assert.equal(tendencia(l.slice(-25)),undefined)
})
test('Mismo torneo en dos fuentes cuenta una vez. Un equipo sin puesto que jugó cuenta en uso',()=>{
 const mons=[...'ABCDEFG'].map(n=>({n}))
 const T=J.compacta({id:'b'.repeat(24),date:'2026-12-16',format:'M-D',name:'Regional'},null,
  Array.from({length:30},(_,i)=>({player:'p'+i,placing:i===29?0:i+1,record:{wins:1},decklist:[...'ABCDEF'].map(name=>({name}))})))
 const ev={enlace:'https://victoryroad.pro/2027-ejemplo/',nombre:'Regional',reg:'M-D',fecha:'2026-12-17',puestos:[{puesto:1,autor:'p0',equipo:[...'ABCDEF']}]}
 const otro={...ev,enlace:ev.enlace.replace('ejemplo','otro'),fecha:'2026-12-25'}
 const r=calcula([T],[],{mons},Date.parse('2026-12-30'),[ev,otro,otro]).regs['M-D']
 assert.equal(r.meta.n,31)
 assert.deepEqual(r.meta.fuentes.map(x=>x.n),[30,1])
 assert.equal(r.meta.fecha,otro.fecha)
 assert.ok(r.equipos.every(e=>e.puesto>0))
})
test('Regional de dos meses, más allá del octavo, enlace solo para consultar y fallo aislado',async()=>{
 const mons=[...'ABCDEF'].map(n=>({n}))
 const fila=(...c)=>'<tr>'+c.map(x=>'<td>'+x+'</td>').join('')+'</tr>'
 const url='https://victoryroad.pro/2027-gdansk/'
 const e=calendario(fila('31 Oct–1 Nov 2026','<a href="'+url+'">Gdańsk Regional</a>','','M-C'))[0]
 assert.equal(e.fecha,'2026-11-01')
 const html=Array.from({length:12},(_,i)=>fila(i+1,'','','P'+i,'',mons.map(m=>'<img alt="'+m.n+'">').join(''))).join('')
 const avisos=[],urls=[]
 const r=await recogeCalendario([e],Date.parse('2026-11-03'),mons,null,async u=>{urls.push(u);return html},avisos)
 assert.deepEqual(urls,[url])
 assert.equal(r.lista[0].puestos.length,12)
 assert.equal(r.lista[0].consulta,'https://www.rk9.gg/event/pokemon-gdansk-2027')
 const despues=await recogeCalendario([e],Date.parse('2026-11-04'),mons,r,async()=>'<html>error</html>',avisos)
 assert.deepEqual(despues.lista,r.lista)
 assert.match(avisos[0],/Victory Road.*gdansk.*conserva/)
})

test('Una limitación del proveedor detiene las demás lecturas del dominio',async()=>{
 const eventos=['a','b'].map(n=>({nombre:'Regional '+n,fecha:'2026-12-10',reg:'M-D',enlace:'https://victoryroad.pro/2027-'+n+'/'}))
 const avisos=[],urls=[]
 const r=await recogeCalendario(eventos,Date.parse('2026-12-11'),[],null,async u=>{urls.push(u);throw Error('HTTP 429')},avisos)
 assert.equal(urls.length,1)
 assert.equal(r.lista.length,0)
 assert.match(avisos[0],/429/)
})

// Ejecuta el mismo generador que Actions, con red simulada y carpetas desechables.
import {spawnSync} from 'node:child_process'
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
test('Publicación parcial, recuperación y caída total sin cambiar fechas',t=>{
 const cwd=mkdtempSync(join(tmpdir(),'ec-fuentes-'))
 t.after(()=>rmSync(cwd,{recursive:true,force:true}))
 const escribe=(p,d)=>writeFileSync(join(cwd,p),typeof d==='string'?d:JSON.stringify(d))
 const lee=k=>JSON.parse(readFileSync(join(cwd,'estado-fuentes',k+'.json'),'utf8'))
 for(const d of ['juego','equipos-partes','torneos-jugados','estado-fuentes'])mkdirSync(join(cwd,d))
 escribe('index.html','<!-- DATOS: --><script src="m.js"></script><!-- FUNCIONES -->')
 escribe('m.js','var EQUIPOS=[],NOVEDADES={torneos:[]}')
 escribe('regulacion.js',"function temporada(){return {vigente:true,reglas:{id:'M-D',desde:'2026-10-01',hasta:'2027-03-01'}}}")
 escribe('equipos-partes.js','var EquiposPartes={junta:()=>[]}')
 for(const n of ['limitless','suckerpunch'])escribe('equipos-partes/'+n+'.json',[])
 escribe('juego/datos.json',{mons:[...'ABCDEF'].map(n=>({n}))})
 const T=J.compacta({id:'b'.repeat(24),date:'2026-12-31',format:'M-D',name:'Copa'},null,
  Array.from({length:36},(_,i)=>({player:'p'+i,placing:i+1,decklist:[...'ABCDEF'].map(name=>({name}))})))
 escribe('torneos-jugados/'+T.id+'.json',T)
 escribe('torneos-jugados/indice.json',{torneos:[J.resumen(T)]})
 escribe('estado-fuentes/previo.json',{fecha:'2026-11',lista:[]})
 escribe('estado-fuentes/indice.json',{reg:'M-D',regs:{'M-D':{smogon:'previo'}}})
 escribe('red.mjs',`
 const Real=Date
 globalThis.Date=class extends Real{
  constructor(...a){super(...(a.length?a:['2027-01-01T10:00Z']))}
  static now(){return +new Date()}
 }
 globalThis.fetch=async url=>{
  if(process.env.CAIDA==='todas')throw Error('Sin conexión')
  if(url.endsWith('/robots.txt'))return new Response('User-agent: *')
  if(url.includes('victoryroad.pro'))return new Response('<tr><td>12 Feb 2027</td><td><a href="https://victoryroad.pro/2027-ejemplo/">Regional</a></td><td></td><td>M-D</td></tr>')
  if(url.includes('play.limitlesstcg'))return new Response('<tr data-name="Champions" data-date="2027-01-04" data-format="M-D"><a href="/tournament/aaaaaaaaaaaaaaaaaaaaaaaa/"></a></tr>')
  if(url.includes('pokedata'))return Response.json({pages:1,events:[{name:'Copa',city:'Madrid',country_code:'ES',when:'2027-01-04 18:00',pokemon_url:'https://events.pokemon.com/es-es/events/12345'}]})
  if(url.endsWith('index.json'))return Response.json({seasons:[{formats:['Doubles'],season:'M1',dates:['01_01_2027']}]})
  if(url.endsWith('Doubles.json')){
   const l=[['A',100]]
   return Response.json({season:'M1',format:'Doubles',date:'01_01_2027',pokemon:Object.fromEntries(Array.from({length:100},(_,i)=>['p'+i,{position:i+1,move:l,held_item:l,ability:l,stat_alignment:l}]))})
  }
  if(url.includes('smogon.com')){
   if(process.env.CAIDA==='smogon')return new Response('',{status:404})
   const base='gen9championsvgc2026regmd'
   if(url.endsWith('/'))return new Response(['','bo3'].flatMap(b=>[0,1500,1630,1760].map(c=>'<a href="'+base+b+'-'+c+'.json">')).join(''))
   const [metagame,c]=url.split('/').pop().split('.')[0].split('-')
   return Response.json({info:{metagame,cutoff:+c,'number of battles':500},data:Object.fromEntries(Array.from({length:30},(_,i)=>['p'+i,{usage:.2,Abilities:{a:1},Moves:{a:1},Items:{a:1}}]))})
  }
  throw Error('Origen inesperado')
 }`)
 function ejecuta(CAIDA,codigo){
  const r=spawnSync(process.execPath,['--import',pathToFileURL(join(cwd,'red.mjs')).href,fileURLToPath(new URL('./fuentes/genera.mjs',import.meta.url))],
   {cwd,encoding:'utf8',env:{...process.env,EC_SALIDA:'estado-fuentes',CAIDA}})
  assert.equal(r.status,codigo,r.stderr+r.stdout)
  return lee('indice')
 }
 const a=ejecuta('smogon',0),p=a.regs['M-D']
 assert.deepEqual(a.incidencias,[{fuente:'Smogon M-D · 2026-12',fecha:'2026-11',estado:'HTTP 404'}])
 assert.equal(p.smogon,'previo')
 assert.equal(lee(p.reciente).equipos.length,36)
 for(const k of [a.online,a.victory,a.agenda,p.juego])assert.equal(lee(k).fecha,'2027-01-01')
 console.log('Prueba 404: publicadas 36 participaciones, agendas y clasificado. Smogon conserva',lee(p.smogon).fecha)
 const b=ejecuta('ninguna',0)
 assert.deepEqual(b.alertas,[])
 assert.equal(lee(b.regs['M-D'].smogon).fecha,'2026-12')
 assert.equal(Object.keys(b.regs['M-D'].cortes).length,8)
 escribe('torneos-jugados/indice.json',{torneos:[]})
 const c=ejecuta('todas',2)
 assert.ok(c.alertas.length>=3)
 assert.deepEqual({...c,alertas:[],incidencias:[]},b)
})
