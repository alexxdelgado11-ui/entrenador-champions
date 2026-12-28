import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const leer = f=>readFileSync(new URL('../'+f,import.meta.url),'utf8')
const pie = leer('index.html').match(/<footer>.*?<p>(Entrenador Champions es .*?)<\/p>/s)[1]
const privacidad = leer('privacidad.html').split('<body>')[1].split(/<[^>]+>/)
  .map(s=>s.trim()).filter(s=>s.length>1&&!['Entrenador Champions','GoatCounter'].includes(s)&&!s.includes('@'))
const frases = ['Instalar la web','Temporadas anteriores ({})','Panel de combate OBS','Principal','Torneo anterior','Torneo siguiente','Cookies de publicidad','Cookies aceptadas',
  'Cookies rechazadas','Aceptar','Rechazar','Cambiar cookies','Únete a Discord','Comprobando directos…',
  'Sin directos confirmados.','No se han podido comprobar los directos.','Twitch de {}','Kick de {}',
  'YouTube de {}','● Ver a {}','Actualización diaria',
  'Seguro en {} golpes.','KO en {} golpes con buenas tiradas; seguro en {}.',pie]
const aviso = leer('privacidad.js').match(/<\/strong>([^<]+)<a href="privacidad.html"/)[1].trim()

for(const idioma of ['en','ja','pt-BR','it','fr','de','ko','zh-TW']){
  test('Avisos, enlaces, y privacidad en '+idioma,()=>{
    const general=JSON.parse(leer('juego/'+idioma+'.json'))
    const legal=JSON.parse(leer('juego/privacidad-'+idioma+'.json'))
    assert.ok(privacidad.length>40)
    for(const clave of privacidad) assert.ok(legal[clave]?.trim()||general[clave]?.trim(),clave)
    for(const clave of [...frases,aviso]){
      assert.ok(general[clave]?.trim(),clave)
      assert.equal(general[clave].match(/\{\d*\}/g)?.length,clave.match(/\{\}/g)?.length,clave)
    }
  })
}
