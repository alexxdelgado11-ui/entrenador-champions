// Las páginas informativas comparten el idioma elegido en la aplicación.
(async () => {
  const idiomas = ['es', 'en', 'fr', 'it', 'de', 'ja', 'ko', 'pt-BR', 'zh-TW']
  const codigo = navigator.language.split('-')[0]
  let idioma = ({pt:'pt-BR', zh:'zh-TW', ca:'es', gl:'es', eu:'es'})[codigo] || codigo
  try {
    const guardado = JSON.parse(localStorage.getItem('ec-lang'))
    if (idiomas.includes(guardado)) idioma = guardado
  } catch {}
  if (!idiomas.includes(idioma)) idioma = 'en'
  if (idioma === 'es') return
  for (const enlace of document.querySelectorAll('a[href="./"],a[href="/"]')) enlace.href = '/' + idioma.toLowerCase() + '/'
  const base = document.currentScript.src
  const cargar = nombre => fetch(new URL('juego/'+nombre+'.json?v=avisos1',base))
    .then(r => r.ok ? r.json() : null).catch(() => null)
  const [dic, legal] = await Promise.all([cargar(idioma),
    document.getElementById('cookies') ? cargar('privacidad-'+idioma) : null])
  if (!dic) return
  Object.assign(dic,legal)
  function traducir(raiz) {
    const textos = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT)
    while (textos.nextNode()) {
      const nodo = textos.currentNode
      if (nodo.parentElement.closest('script,style')) continue
      const original = nodo.data.trim()
      if (Object.hasOwn(dic, original)) nodo.data = nodo.data.replace(original, () => dic[original])
    }
    const aviso = document.getElementById('ec-cookies')
    if (aviso && dic['Cookies de publicidad']) aviso.setAttribute('aria-label',dic['Cookies de publicidad'])
  }
  traducir(document.body)
  // El aviso se crea con defer y también se puede volver a abrir después de elegir.
  if (document.querySelector('.ec-preferencias')) {
    new MutationObserver(cambios => {
      for (const cambio of cambios) for (const nodo of cambio.addedNodes)
        if (nodo.id === 'ec-cookies') traducir(nodo)
    }).observe(document.body,{childList:true,subtree:true})
  }
  document.documentElement.lang = idioma
  document.title = document.querySelector('h1').textContent + ' · Entrenador Champions'
})()
