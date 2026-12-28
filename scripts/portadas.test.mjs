import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {portadas} from './portadas.mjs'
import {bloqueDatos} from './actualizacion.mjs'

const leer = ruta => readFileSync(new URL('../'+ruta, import.meta.url),'utf8').replaceAll('\r\n','\n')
const web = 'https://entrenadorchampions.com/'
const idiomas = ['es','en','ja','pt-BR','it','fr','de','ko','zh-TW']
const ruta = l => l==='es'?'':l.toLowerCase()+'/'

test('El resumen diario solo lee los datos, incluso en la revisión sin marcas',()=>{
  const html=leer('index.html')
  const datos=bloqueDatos(html)
  assert.ok(datos.startsWith('<!-- DATOS:') && datos.endsWith('<!-- FUNCIONES'))
  const sinMarcas=bloqueDatos(html.replace(/<!--.*?-->/gs,''))
  assert.deepEqual(datos.match(/<script.*?>/g),sinMarcas.match(/<script.*?>/g))
  assert.ok(datos.includes('datos/novedades.js') && datos.includes('datos/sets.js'))
  assert.ok(!datos.includes('partidas.js'))
  assert.throws(()=>bloqueDatos('<script src="app.js"></script>'))
})

test('Las portadas publicadas coinciden con index.html y los diccionarios',()=>{
  for(const [f,html] of Object.entries(portadas()))
    assert.ok(leer(f)===html, f+' se ha quedado atrás. Ejecuta node scripts/portadas.mjs')
})

for(const l of idiomas)test('Portada de '+l+' en GitHub Pages',()=>{
  const html = leer(ruta(l)+'index.html'), url = web+ruta(l)
  assert.ok(html.includes('<html lang="'+l+'"'))
  assert.equal((html.match(/<link rel="canonical"/g)||[]).length,1)
  assert.ok(html.includes('<link rel="canonical" href="'+url+'">'))
  assert.equal(html.match(/hreflang=/g).length,10)
  for(const alt of [...idiomas,'x-default'])
    assert.ok(html.includes('hreflang="'+alt+'" href="'+web+(alt==='x-default'?'':ruta(alt))+'"'))
  const datos = JSON.parse(html.match(/application\/ld\+json">(.*?)<\/script>/)[1])
  assert.equal(datos.inLanguage,l)
  assert.equal(datos.url,url)
  assert.ok(html.includes('property="og:url" content="'+url+'"'))
  assert.ok(html.includes('name="description" content="'+datos.description+'"'))
  assert.ok(leer('sitemap.xml').includes('<loc>'+url+'</loc>'))
  if(l==='es')return
  const d=JSON.parse(leer('juego/'+l+'.json'))
  assert.ok(html.includes('<base href="/">'))
  assert.ok(html.includes('<title>Entrenador Champions · '+d.Equipos+' · '+d['Calculadora de daño']+'</title>'))
  assert.ok(html.includes('<h2>'+d['Crea tu equipo']+'</h2>'))
  assert.equal(datos.description,d['La página fácil para jugar a Pokémon Champions: crea tu equipo, copia equipos con ID y mira cuánto daño haces. Sin palabras raras.'])
})
