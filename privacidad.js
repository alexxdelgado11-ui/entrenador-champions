(() => {
  // Esta preferencia no autoriza a cargar AdSense. Al activarlo se pedirá un consentimiento nuevo.
  const clave = 'ec-publicidad-previa-v1'
  const cambiar = document.querySelector('.ec-preferencias')
  const contenido = document.querySelector('main')
  const aviso = document.createElement('div')
  aviso.id = 'ec-cookies'
  aviso.setAttribute('role', 'region')
  aviso.setAttribute('aria-label', 'Cookies de publicidad')
  aviso.innerHTML = `
    <p><strong>Cookies de publicidad</strong> · Google podría usarlas para personalizar y medir anuncios. Hoy no hay anuncios. <a href="privacidad.html">Privacidad</a></p>
    <div><button type="button" value="si">Aceptar</button><button type="button" value="no">Rechazar</button></div>`

  function leer() {
    try {
      const dato = JSON.parse(localStorage.getItem(clave))
      if (dato?.hasta > Date.now() && ['si', 'no'].includes(dato.valor)) return dato.valor
    } catch {}
  }

  cambiar.hidden = false
  cambiar.onclick = () => {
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
    if (aviso.querySelector('[aria-pressed]')) cambiar.focus({preventScroll:true})
  }

  if (!leer()) {
    if (contenido.classList.contains('txt')) contenido.querySelector('h1').after(aviso)
    else contenido.before(aviso)
  }
})()
