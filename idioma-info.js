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
  const url = new URL('juego/' + idioma + '.json', document.currentScript.src)
  const dic = await fetch(url).then(r => r.json()).catch(() => null)
  if (!dic) return
  const textos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (textos.nextNode()) {
    const nodo = textos.currentNode
    if (nodo.parentElement.closest('script,style')) continue
    const original = nodo.data.trim()
    if (Object.hasOwn(dic, original)) nodo.data = nodo.data.replace(original, () => dic[original])
  }
  document.documentElement.lang = idioma
  document.title = document.querySelector('h1').textContent + ' · Entrenador Champions'
})()
