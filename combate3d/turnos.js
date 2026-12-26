// Combate de ejemplo, ya escrito. El daño sale de la calculadora de la página con sets normales (nivel 50, dobles, Campo de Hierba e Intimidación).
// Puestos: p0 y p1 son los tuyos; r0 y r1, los del rival.
export let EQUIPO = {
  Rillaboom: { nombre: 'Rillaboom', alto: 2.1, tipos: ['Planta'], ps: 207 },
  Sneasler: { nombre: 'Sneasler', alto: 1.3, tipos: ['Lucha', 'Veneno'], ps: 155 },
  Incineroar: { nombre: 'Incineroar', alto: 1.8, tipos: ['Fuego', 'Siniestro'], ps: 202 },
  'Basculegion-F': { nombre: 'Basculegion', alto: 3, signo: '♀', tipos: ['Agua', 'Fantasma'], ps: 195, gif: 'basculegion-f' },
  Garchomp: { nombre: 'Garchomp', alto: 1.9, tipos: ['Dragón', 'Tierra'], ps: 183 },
}
export let SALEN = { p0: 'Rillaboom', p1: 'Sneasler', r0: 'Incineroar', r1: 'Basculegion-F' }
export let RESERVA = ['Garchomp']

// Cambia el combate de ejemplo por otro guion con la misma forma (partida.js).
export function usa(g) { EQUIPO = g.EQUIPO; SALEN = g.SALEN; RESERVA = g.RESERVA; TURNOS = g.TURNOS }

export let TURNOS = [
  { titulo: 'Inicio', pasos: [
    { k: 'entra', pos: 'r0', mon: 'Incineroar' }, { k: 'entra', pos: 'r1', mon: 'Basculegion-F' }, { k: 'dice', t: 'El rival saca a Incineroar y a Basculegion.' },
    { k: 'entra', pos: 'p0', mon: 'Rillaboom' }, { k: 'entra', pos: 'p1', mon: 'Sneasler' }, { k: 'dice', t: '¡Adelante, Rillaboom y Sneasler!' },
    { k: 'campo', v: 'hierba', t: 'Herbogénesis de Rillaboom: el campo se cubre de hierba.' },
    { k: 'marca', pos: ['p0', 'p1'], m: 'Ataque ↓', baja: true, t: 'Intimidación de Incineroar: baja el Ataque de tus dos Pokémon.' },
    { k: 'marca', pos: ['p1'], m: '', t: 'Sneasler usa su Hierba Blanca y recupera su Ataque.' },
  ] },
  { titulo: 'Turno 1', pasos: [
    { k: 'usa', pos: 'p1', mov: 'Sorpresa', id: 'fakeout', tipo: 'Normal', contacto: true, a: { r0: 171 }, t: '¡Sneasler usa Sorpresa contra Incineroar!' },
    { k: 'usa', pos: 'p0', mov: 'Fitoimpulso', id: 'grassyglide', tipo: 'Planta', contacto: true, a: { r1: 32 }, t: '¡Rillaboom usa Fitoimpulso contra Basculegion!', luego: '¡Es muy eficaz!' },
    { k: 'usa', pos: 'r1', mov: 'Envite Acuático', id: 'wavecrash', tipo: 'Agua', contacto: true, a: { p0: 136 }, t: '¡Basculegion usa Envite Acuático contra Rillaboom!', luego: 'No es muy eficaz.' },
    { k: 'vida', pos: { r1: 9 }, herido: true, t: 'Basculegion también se hace daño por el golpe.' },
    { k: 'susto', pos: 'r0', t: 'Incineroar se ha asustado y no puede atacar.' },
    { k: 'vida', pos: { p0: 148, r0: 183, r1: 21 }, t: 'La hierba del campo cura un poco a los que están heridos.' },
  ] },
  { titulo: 'Turno 2', pasos: [
    { k: 'cambia', pos: 'r1', mon: 'Garchomp', t: 'El rival retira a Basculegion.', luego: '¡Y saca a Garchomp!' },
    { k: 'usa', pos: 'p0', mov: 'Fitoimpulso', id: 'grassyglide', tipo: 'Planta', contacto: true, a: { r1: 123 }, t: '¡Rillaboom usa Fitoimpulso contra Garchomp!' },
    { k: 'vida', pos: { p0: 123 }, herido: true, t: 'La Piel Tosca de Garchomp hiere a Rillaboom.' },
    { k: 'usa', pos: 'p1', mov: 'Garra Nociva', id: 'direclaw', tipo: 'Veneno', contacto: true, a: { r0: 91 }, t: '¡Sneasler usa Garra Nociva contra Incineroar!' },
    { k: 'vida', pos: { r0: 141 }, t: 'Incineroar se come su Baya Zidra y recupera vida.' },
    { k: 'usa', pos: 'r0', mov: 'Envite Ígneo', id: 'flareblitz', tipo: 'Fuego', contacto: true, a: { p1: 30 }, t: '¡Incineroar usa Envite Ígneo contra Sneasler!' },
    { k: 'vida', pos: { r0: 99 }, herido: true, t: 'Incineroar también se hace daño por el golpe.' },
    { k: 'vida', pos: { p0: 135, p1: 39, r0: 111, r1: 134 }, t: 'La hierba del campo cura un poco a los que están heridos.' },
  ] },
  { titulo: 'Turno 3', pasos: [
    { k: 'usa', pos: 'p0', mov: 'Fitoimpulso', id: 'grassyglide', tipo: 'Planta', contacto: true, a: { r1: 74 }, t: '¡Rillaboom usa Fitoimpulso contra Garchomp!' },
    { k: 'vida', pos: { p0: 110 }, herido: true, t: 'La Piel Tosca de Garchomp hiere a Rillaboom.' },
    { k: 'usa', pos: 'p1', mov: 'A Bocajarro', id: 'closecombat', tipo: 'Lucha', contacto: true, a: { r0: 0 }, t: '¡Sneasler usa A Bocajarro contra Incineroar!', luego: '¡Es muy eficaz!' },
    { k: 'cae', pos: 'r0', t: '¡Incineroar se ha debilitado!' },
    { k: 'marca', pos: ['p1'], m: 'Defensas ↓', baja: true, t: 'A Bocajarro baja las defensas de Sneasler.' },
    { k: 'usa', pos: 'r1', mov: 'Avalancha', id: 'rockslide', tipo: 'Roca', a: { p0: 60 }, falla: ['p1'], t: '¡Garchomp usa Avalancha contra los dos!', luego: '¡Sneasler la esquiva!' },
    { k: 'vida', pos: { p0: 72, p1: 48, r1: 85 }, t: 'La hierba del campo cura un poco a los que están heridos.' },
    { k: 'entra', pos: 'r0', mon: 'Basculegion-F', t: 'El rival saca otra vez a Basculegion.' },
    { k: 'dice', t: 'Aquí termina la prueba. Puedes repetirla o cambiar la calidad.' },
  ] },
]
