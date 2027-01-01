import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import meta from '../meta-datos.js'

const equipo=(fecha='2026-12-28',piedras=1)=>({
 fecha,autor:'A',evento:'Copa',puesto:1,origen:'torneo',
 m:Array.from('ABCDEF',(s,i)=>({s,i:i<piedras?'mega':'obj'+s,a:'a',n:'Hardy',p:[32,32,2,0,0,0],m:['a','b','c','d']})),
 faltas:Array.from({length:6},()=>[])
})
const prepara=L=>meta.prepara(L,(s,i)=>i==='mega'?{n:s+'-Mega'}:null)

test('Una aparición por equipo, todas las combinaciones repetidas y orden independiente',()=>{
 const a=equipo(),b=equipo()
 b.m.reverse()
 const f=prepara([a,b])
 assert.deepEqual(meta.nucleos(f).slice(2).map(x=>x.length),[15,20,15,6,1])
 assert.equal(meta.nucleos(f)[6][0].n,2)
 assert.equal(meta.nucleos(f.slice(1))[2].length,0)
 assert.equal(meta.resumen(f).uso.datos[0].n,2)
})

test('No presupone una mega única, objetos, habilidades ni puntos si faltan datos',()=>{
 const a=equipo(),b=equipo(undefined,2),c=equipo()
 c.faltas[0]=['habilidad','naturaleza','puntos','movimientos']
 c.faltas[2]=['objeto']
 c.m[0].sc='an'
 const f=prepara([a,b,c]),r=meta.resumen(f)
 assert.equal(r.solas.total,2)
 assert.equal(r.solas.datos[0].n,1)
 assert.deepEqual(r.parejas.datos,[{k:'A-Mega|B-Mega',n:1}])
 assert.equal(r.objetos.total,2)
 assert.equal(r.objetos.datos.find(x=>x.k==='mega').n,2)
 const p=meta.ficha(f,'A')
 for(const k of ['habilidad','naturaleza','puntos','movimientos'])assert.equal(p[k].total,2)
 assert.equal(p.socios.total,3)
 assert.equal(p.item.total,3)
 assert.equal(meta.ficha(f,'C').item.total,2)
 assert.equal(r.tendencia,undefined)
})

test('Tendencias con dos semanas comparables y denominadores independientes',()=>{
 const f=prepara(Array.from({length:70},(_,i)=>{
  const e=equipo('2026-12-'+(i<30?15+i%7:22+i%7))
  if(i>=30)e.m[0].s='G'
  if(i%2)e.faltas[0]=['objeto']
  return e
 }))
 const r=meta.resumen(f)
 assert.equal(r.tendencia.anterior,30)
 assert.equal(r.tendencia.actual,40)
 assert.equal(r.tendencia.cambios.get('A').delta,-100)
 assert.equal(r.tendencia.cambios.get('G').delta,100)
 assert.equal(r.tendenciaObj,undefined)
 assert.equal(meta.resumen(f.slice(0,40)).tendencia,undefined)
})

test('Ganadores requieren torneo, primer puesto, jugador y evento',()=>{
 const f=prepara([{}, {autor:''},{evento:''},{puesto:2},{origen:'ladder'}].map(x=>({...equipo(),...x})))
 assert.equal(meta.resumen(f).ganadores.length,1)
})

test('Cada etiqueta de Meta incluye los nueve idiomas',()=>{
 const codigo=readFileSync(new URL('../meta-idiomas.js',import.meta.url),'utf8')
 for(const [,lista] of codigo.matchAll(/^  \w+:'(.+)'/gm))assert.equal(lista.split('|').filter(Boolean).length,9)
 const textos=runInNewContext(codigo+';MetaIdioma')
 for(const l of ['es','en','ja','pt-BR','it','fr','de','ko','zh-TW'])assert.ok(textos(l).objetos)
})

test('Ventana de siete días, sin mezclar el histórico, fechas futuras ni equipos incompletos',()=>{
 const dias=['2026-12-10','2026-12-23','2026-12-24','2026-12-30','2026-12-31','2026-12-32']
 const r=meta.reciente(prepara(dias.map(f=>equipo(f))),'2026-12-30')
 assert.deepEqual(r.filas.map(f=>f.fecha),['2026-12-30','2026-12-24'])
 assert.equal(r.solas.total,2)
 assert.equal(meta.antigua('2026-12-30','2026-12-31'),false)
 assert.equal(meta.antigua('2026-12-30','2027-01-01'),true)
})
test('Si cambia la última fecha se desplazan a la vez lista, tendencias y ficha',()=>{
 const f=prepara(Array.from({length:150},(_,i)=>equipo('2026-12-'+(17+i%15))))
 const a=meta.reciente(f,'2026-12-30'),b=meta.reciente(f,'2026-12-31')
 assert.equal(a.filas.at(-1).fecha,'2026-12-24')
 assert.equal(b.filas.at(-1).fecha,'2026-12-25')
 assert.equal(b.tendencia.actual,b.uso.total)
 assert.equal(b.tendencia.fin,b.filas[0].fecha)
 assert.equal(meta.ficha(b.filas,'A').datos.length,b.uso.total)
})

test('Solo comparar torneos de las mismas reglas, también al cambiar la última fecha',async()=>{
 const {especial,referencia}=await import('./fuentes/torneos.mjs')
 assert.equal(especial('Copa M-D (NEW restricted list)'),true)
 assert.equal(especial('Copa M-D (No restrictions)'),false)
 const prev={n:130,fecha:'2026-12-31',eventos:[
  ['a','2026-12-31',30,'Cup (restricted list)'],['b','2026-12-30',100,'M-D']
 ],fuentes:[{fuente:'Limitless',n:130,fecha:'2026-12-31'}]}
 const corte=referencia(prev)
 assert.equal(corte.fecha,'2026-12-30')
 assert.equal(corte.n,100)
 assert.equal(corte.fuentes[0].fecha,corte.fecha)
 assert.equal(prev.n,130)
})

test('Comunidad conserva los eventos especiales fuera del ranking semanal',()=>{
 const f=prepara([equipo(),{...equipo('2026-12-29'),evento:'Copa (lista restringida)'}])
 assert.equal(meta.resumen(f).uso.total,2)
 assert.equal(meta.reciente(f,'2026-12-30').uso.total,1)
})
test('El dibujo de Vivillon no deja la ficha con cinco miembros ni cambia la fuente',()=>{
 const fuente={id:'a',equipo:'Vivillon-Fancy @ Focus Sash\n- Protect\n\nVivillon-Fancy'}
 const {junta,texto}=runInNewContext(readFileSync(new URL('../equipos-partes.js',import.meta.url),'utf8')+';EquiposPartes')
 const [e]=junta([fuente],{listas:[],fichas:[]})
 assert.equal(e,fuente)
 assert.equal(texto(e.equipo),'Vivillon @ Focus Sash\n- Protect\n\nVivillon')
 assert.match(fuente.equipo,/Fancy/)
})
