// Ejecutar con node scripts/portadas.mjs al cambiar index.html o los diccionarios.
// Pages sirve HTML estático. No se copian los datos, los estilos ni el código de la aplicación.
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const archivo = ruta => new URL('../' + ruta, import.meta.url)
const leer = ruta => readFileSync(archivo(ruta), 'utf8').replaceAll('\r\n', '\n')
const sitio = 'https://entrenadorchampions.com/'
const locales = {es:'es_ES', en:'en_US', ja:'ja_JP', 'pt-BR':'pt_BR', it:'it_IT', fr:'fr_FR', de:'de_DE', ko:'ko_KR', 'zh-TW':'zh_TW'}
const url = l => sitio + (l === 'es' ? '' : l.toLowerCase() + '/')
const idiomas = Object.keys(locales)
const alternos = [...idiomas, 'x-default'].map(l =>
  '<link rel="alternate" hreflang="'+l+'" href="'+url(l==='x-default'?'es':l)+'">').join('\n')
const html = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')

export function portadas(){
  const original = leer('index.html').replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+">\n/g,'')
  const raiz = original.replace(/<link rel="canonical" [^>]+>/, '$&\n'+alternos)
  const archivos = {'index.html':raiz}
  const intro = raiz.match(/<noscript>(.*?)<p>(.*?)<\/p>/s)[2]
  for(const l of idiomas.slice(1)){
    const dic = JSON.parse(leer('juego/'+l+'.json'))
    const texto = s => dic[s] || s
    const titulo = 'Entrenador Champions · '+texto('Equipos')+' · '+texto('Calculadora de daño')
    const descripcion = texto(intro)
    const metas = {'og:locale':locales[l], 'og:url':url(l), 'og:title':titulo, 'twitter:title':titulo,
      'og:description':descripcion, 'twitter:description':descripcion, description:descripcion,
      'og:image:alt':'Entrenador Champions · '+texto('Crea tu equipo')}
    const espera={en:'Loading…',ja:'読み込み中…','pt-BR':'Carregando…',it:'Caricamento…',fr:'Chargement…',de:'Wird geladen…',ko:'불러오는 중…','zh-TW':'載入中…'}
    const retry={en:'Retry',ja:'再試行','pt-BR':'Tentar novamente',it:'Riprova',fr:'Réessayer',de:'Erneut versuchen',ko:'다시 시도','zh-TW':'重試'}
    archivos[l.toLowerCase()+'/index.html'] = raiz
      .replace('<html lang="es"', '<html lang="'+l+'"')
      .replace('<meta charset="utf-8">','$&<base href="/">')
      .replace('</head>', '<link rel="preload" as="fetch" crossorigin href="juego/'+l+'.json?v=avisos3"><link rel="preload" as="fetch" crossorigin href="juego/nombres-'+l+'.json?v=formas30">'+
        '<style>html[data-traduciendo] body>:not(#idioma-carga){display:none!important}#idioma-carga{text-align:center;padding:15vh 1rem}#idioma-carga:not(.fallo) a{visibility:hidden;animation:mostrarReintento 0s 12s forwards}@keyframes mostrarReintento{to{visibility:visible}}</style>'+
        '<script>document.documentElement.dataset.traduciendo=""</script></head>')
      .replace('<body data-tab="inicio">','<body data-tab="inicio"><div id="idioma-carga" role="status">Entrenador Champions · '+espera[l]+' <a href="" onclick="location.reload();return false">'+retry[l]+'</a></div>')
      .replace(/<title>.*?<\/title>/, '<title>'+html(titulo)+'</title>')
      .replace(/(<meta (?:name|property)="([^"]+)" content=")[^"]*/g,
        (m,p,k)=>Object.hasOwn(metas,k)?p+html(metas[k]):m)
      .replace(/(<link rel="canonical" href=")[^"]+/, '$1'+url(l))
      .replace(/(<script type="application\/ld\+json">)(.*?)(<\/script>)/, (_,a,json,b)=>
        a+JSON.stringify({...JSON.parse(json),url:url(l),inLanguage:l,description:descripcion}).replaceAll('<','\\u003c')+b)
      .replace(/<noscript>(.*?)<\/noscript>/s, (_,contenido)=>'<noscript>'+
        contenido.replace(/>([^<>]+)</g,(m,s)=>s.trim()?'>'+html(texto(s))+'<':m)+'</noscript>')
  }
  const urls = idiomas.map(l=>' <url><loc>'+url(l)+'</loc></url>').join('\n')
  archivos['sitemap.xml'] = leer('sitemap.xml').replace(/(?: <url><loc>https:\/\/entrenadorchampions\.com\/(?:[a-z-]+\/)?<\/loc><\/url>\n)+/,urls+'\n')
  return archivos
}

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href){
  for(const [ruta,contenido] of Object.entries(portadas())){
    mkdirSync(new URL('.',archivo(ruta)),{recursive:true})
    writeFileSync(archivo(ruta),contenido)
  }
}
