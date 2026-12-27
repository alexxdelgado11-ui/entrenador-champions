// El emblema de cada movimiento de apoyo: un dibujo de trazo que salta un momento sobre la cabeza de quien lo usa (o de quien lo recibe). Así se sabe cuál es de un vistazo, aunque la luz y el gesto se parezcan a los de otro.
// Trazos en una caja de 24 × 24. Solo los llevan los que no tienen ya una escena propia en firmas.js u objetos.js.
const TRAZO = {
  idea: 'M9 18h6M10 21h4M8.5 15C6.5 13.700 5.5 11.800 5.5 9.500a6.500 6.500 0 0 1 13 0c0 2.300-1 4.200-3 5.500z',
  duda: 'M8 8.500a4 4 0 1 1 6 3.500c-1.400.9-2 1.700-2 3.200M12 19.500v.2',
  diana: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 1.500v6M12 16.500v6M1.500 12h6M16.500 12h6',
  engranaje: 'M12 5.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM12 9.800a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
  iman: 'M5 4v8a7 7 0 0 0 14 0V4h-4.500v8a2.500 2.500 0 0 1-5 0V4zM5 8h4.500M14.500 8H19',
  escudo: 'M12 2.500 4.500 5.500V11c0 5 3.200 8.500 7.500 10.500 4.300-2 7.500-5.500 7.500-10.500V5.500z',
  fuerza: 'M2.500 9.500v5M6 6.500v11M18 6.500v11M21.500 9.500v5M6 12h12',
  cambio: 'M4 8h15l-4.500-4.500M20 16H5l4.500 4.500',
  rapido: 'M4 5l7 7-7 7M12.500 5l7 7-7 7',
  brillo: 'M12 2.500c.8 6 3.500 8.700 9.500 9.500-6 .8-8.700 3.500-9.500 9.500-.8-6-3.500-8.700-9.500-9.500 6-.8 8.700-3.500 9.500-9.500z',
  espiral: 'M12 12a2 2 0 1 1 2 2c-3 0-5-2-5-4.500S11.500 5 14.500 5.500 20 9 19.500 13s-4.500 7-8.500 6.500S4 15.500 4.500 11',
  loto: 'M12 4c3 3.500 3 9 0 14-3-5-3-10.500 0-14zM4 9c4 .5 7 4 8 9-5 0-8-4-8-9zM20 9c-4 .5-7 4-8 9 5 0 8-4 8-9z',
  brote: 'M12 21.500V12M12 13c0-4.500-2.700-7-7.500-7 0 4.700 2.700 7 7.500 7zM12 10.500c0-4 2.500-6.500 7.500-7 0 4.700-2.700 7-7.500 7',
  mas: 'M12 4.500v15M4.500 12h15',
  menos: 'M9.500 3.500v6h-6M14.500 20.500v-6h6M14.500 3.500v6h6M9.500 20.500v-6h-6',
  mascara: 'M3 6c3 1.500 6 1.500 9 0 3 1.500 6 1.500 9 0v6c0 5-4 8-9 9-5-1-9-4-9-9zM7.500 11.500H10M14 11.500h2.500M9 16.500c2 1.200 4 1.200 6 0',
  copia: 'M9 9h11.500v11.500H9zM15 9V3.500H3.500V15H9',
  candado: 'M5.500 11h13v9.500h-13zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 15v2',
  prohibido: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM6 6l12 12',
  taza: 'M4.500 9.500H16V15a4.500 4.500 0 0 1-4.500 4.500H9A4.500 4.500 0 0 1 4.500 15zM16 11h2a2.300 2.300 0 0 1 0 4.600h-2M8 6V3.500M12.500 6V3.500',
  pluma: 'M4 20.500 14 10.500M6 18c8.500 1 13.500-4 14.500-14.500C10 4 5 9.500 6 18z',
  fantasma: 'M5 20.500V10a7 7 0 0 1 14 0v10.500l-2.300-2-2.300 2-2.400-2-2.400 2-2.300-2zM9.500 10v1M14.500 10v1',
  arbol: 'M12 21.500V13M12 15.500c-5 0-7.500-2.700-7.500-6S7 2.500 12 2.500s7.500 3.700 7.500 7-2.500 6-7.500 6z',
  orden: 'M3 12h12M10.500 6.500 16 12l-5.500 5.500M20.500 5v14',
  tambor: 'M4 10c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3zM4 10v7c0 1.700 3.600 3 8 3s8-1.300 8-3v-7M14.500 6 20 2.500M9.500 6 4 2.500',
  comida: 'M6 3v6.500a3 3 0 0 0 6 0V3M9 3v18M17.500 3c-2.300 1.500-3 4.500-3 8h3v10',
  gota: 'M12 2.500c3.700 4.700 6.500 8 6.500 11.700a6.500 6.500 0 0 1-13 0C5.500 10.500 8.300 7.200 12 2.500z',
  reciclar: 'M4 12a8 8 0 0 1 14-5l2 2M20.500 3.500V9H15M20 12a8 8 0 0 1-14 5l-2-2M3.500 20.500V15H9',
  limpia: 'M14 3l-3.500 9M7 12.500l8.500 3-2 6L3.500 18zM19 4v3M17.500 5.500h3M20 11v2',
  llama: 'M12 2.500c1 4 6 6 6 11.500a6 6 0 0 1-12 0c0-2.500 1.200-3.700 2.200-5.500 1 .8 1.600 1.700 1.800 2.700C11.500 8.500 11.500 5.500 12 2.500z',
  flor: 'M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM12 9.500C9 7 10 3 12 3s3 4 0 6.500zM12 14.500c3 2.500 2 6.500 0 6.500s-3-4 0-6.500zM9.500 12C7 15 3 14 3 12s4-3 6.500 0zM14.500 12c2.500-3 6.500-2 6.500 0s-4 3-6.500 0z',
  estrella: 'M12 2.800l2.800 6 6.500.7-4.900 4.400 1.400 6.500L12 17.100l-5.800 3.300 1.400-6.500L2.700 9.500l6.500-.7z',
  ojo: 'M2 12c3-5 6.300-7 10-7s7 2 10 7c-3 5-6.300 7-10 7s-7-2-10-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
}
const LISTA = {
  idea: 'nastyplot', duda: 'amnesia', diana: 'focusenergy lockon', engranaje: 'shiftgear', iman: 'magnetrise magneticflux', escudo: 'counter mirrorcoat comeuppance metalburst noretreat endure shelter',
  fuerza: 'bulkup dragoncheer coaching powertrick', cambio: 'batonpass courtchange allyswitch', rapido: 'agility rockpolish', brillo: 'decorate moonlight wish', espiral: 'coil', loto: 'calmmind', brote: 'growth ingrain',
  mas: 'stockpile acupressure recover slackoff softboiled milkdrink healpulse roost', menos: 'minimize', mascara: 'transform copycat roleplay', copia: 'conversion conversion2 doubleteam doodle', candado: 'fairylock imprison meanlook block', prohibido: 'disable taunt torment',
  taza: 'teatime', pluma: 'tickle', fantasma: 'trickortreat', arbol: 'forestscurse', orden: 'instruct afteryou quash followme', tambor: 'bellydrum', comida: 'stuffcheeks swallow', gota: 'gastroacid soak', reciclar: 'recycle revivalblessing', limpia: 'tidyup defog',
  llama: 'spicyextract dragondance', flor: 'sweetscent aromaticmist', estrella: 'shelltrap helpinghand', ojo: 'detect mindreader',
}
const DE = new Map(Object.entries(LISTA).flatMap(([f, l]) => l.split(' ').map((id) => [id, f])))
// Estos se dibujan sobre quien los recibe.
const AL_OTRO = new Set('disable taunt torment tickle gastroacid soak trickortreat forestscurse instruct afteryou quash spicyextract decorate healpulse sweetscent meanlook block helpinghand coaching dragoncheer'.split(' '))

export function emblema(m, id, color, a, otros) {
  const f = DE.get(id); if (!f) return
  const { T, efectos: E } = m, map = E.dibuja('emblema' + f + color, 160, 160, (g) => { const p = new Path2D(TRAZO[f]); g.translate(20, 20); g.scale(5, 5); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#0b1020'; g.globalAlpha = 0.72; g.lineWidth = 5.4; g.stroke(p); g.globalAlpha = 1; g.strokeStyle = color; g.lineWidth = 3.8; g.stroke(p); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(p) })
  for (const x of AL_OTRO.has(id) && otros.length ? otros : [a]) {
    const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: false, fog: false })), e = Math.min(1.25, Math.max(0.62, x.talla * 0.42)); s.renderOrder = 6
    m.reloj.espera(x === a ? 1 : 260).then(() => { if (m.reloj.salta) return s.material.dispose(); E.pon(s, 1250, (k) => { const q = Math.min(1, k / 0.16), z = q < 1 ? 1.16 * (1 - (1 - q) ** 3) : 1 + 0.16 * Math.max(0, 1 - (k - 0.16) / 0.1); s.position.copy(x.centro(1.06)); s.position.y += e * 0.62 + 0.14 * k; m.dentro(s.position, e, Math.min(1.5, (x.ancho || x.talla) * 0.5) + e * 0.45); s.scale.setScalar(e * z); s.material.opacity = k > 0.76 ? 1 - (k - 0.76) / 0.24 : 1 }, true) })
  }
}
