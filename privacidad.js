(() => {
  // Consentimiento nuevo para AdSense: la elección previa no autoriza a cargarlo.
  // El código de Google solo se carga si la persona acepta; si rechaza o no elige, no se carga.
  const clave = 'ec-publicidad-v1'
  const cambiar = document.querySelector('.ec-preferencias')
  const contenido = document.querySelector('main')
  const aviso = document.createElement('div')
  aviso.id = 'ec-cookies'
  aviso.setAttribute('role', 'region')
  aviso.setAttribute('aria-label', 'Cookies de publicidad')
  const plantilla = `
    <p><strong>Cookies de publicidad</strong> · Google AdSense podría usarlas para personalizar y medir anuncios. Solo se carga si aceptas. <a href="privacidad.html">Privacidad</a></p>
    <div><button type="button" value="si">Aceptar</button><button type="button" value="no">Rechazar</button></div>`

  aviso.innerHTML = plantilla
  function leer() {
    try {
      const dato = JSON.parse(localStorage.getItem(clave))
      if (dato?.hasta > Date.now() && ['si', 'no'].includes(dato.valor)) return dato.valor
    } catch {}
  }

  let adsenseCargado = false
  function cargarAdSense() {
    if (adsenseCargado) return
    adsenseCargado = true
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8589455938908280'
    script.crossOrigin = 'anonymous'
    document.head.append(script)
  }

  cambiar.hidden = false
  cambiar.onclick = () => {
    // El aviso pudo estar fuera del documento durante un cambio de idioma.
    aviso.innerHTML = plantilla
    aviso.setAttribute('aria-label', 'Cookies de publicidad')
    const actual = leer()
    for (const boton of aviso.querySelectorAll('button')) {
      boton.setAttribute('aria-pressed', String(boton.value === actual))
    }
    aviso.querySelector('strong').textContent = actual
      ? 'Cookies ' + (actual === 'si' ? 'aceptadas' : 'rechazadas')
      : 'Cookies de publicidad'
    cambiar.parentElement.after(aviso)
    aviso.querySelector('button').focus({preventScroll:true})
    aviso.scrollIntoView({block:'center'})
  }

  aviso.onclick = evento => {
    const boton = evento.target.closest('button')
    if (!boton) return
    const hasta = new Date()
    hasta.setMonth(hasta.getMonth() + 6)
    try {
      localStorage.setItem(clave, JSON.stringify({valor:boton.value, hasta:hasta.getTime()}))
    } catch {}
    aviso.remove()
    if (boton.value === 'si') cargarAdSense()
    if (aviso.querySelector('[aria-pressed]')) cambiar.focus({preventScroll:true})
  }

  if (leer() === 'si') cargarAdSense()
  if (!leer()) {
    if (contenido.classList.contains('txt')) contenido.querySelector('h1').after(aviso)
    else contenido.before(aviso)
  }
})()
