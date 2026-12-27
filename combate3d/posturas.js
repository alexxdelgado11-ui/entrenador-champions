// Pokémon que con la postura de su modelo quedan mal en el campo (una sirena de pie, un pez plano en vertical, brazos en cruz). Se corrige aquí, sin rehacer el modelo.
// huesos: giros fijos [x, y, z] que se suman a los de la espera y los gestos. baja: cuánto baja la cadera (con el Pokémon de 1 de alto). sin: huesos que no siguen la espera del modelo. caja: [ancho, alto, fondo] ya colocado.
// Ejes: x positivo inclina hacia delante (o lleva hacia atrás lo que cuelga); en los brazos, z acerca al cuerpo (izquierdo negativo, derecho positivo).
export const POSTURAS = {
  // Sentada en la arena, con la cola tumbada hacia atrás y apoyada en las manos, como en su dibujo.
  Primarina: { huesos: { torso: [0.12, 0, 0], cola1: [1.02, 0.12, 0], cola2: [0.62, 0.2, 0], cola3: [0.1, 0.2, 0], m3: [-0.55, 0, 0], brazoI: [-0.62, 0, -0.05], antebrazoI: [-0.15, 0, -0.2], brazoD: [-0.62, 0, 0.05], antebrazoD: [-0.15, 0, 0.2] }, baja: 0.41, caja: [0.42, 0.66, 0.62] },
  Palafin: { flota: 0.16, mide: 'largo' /* su altura oficial es lo que mide de punta a punta */, sin: ['pelvis'], huesos: { pecho: [-0.22, 0, 0], cola2: [-0.15, 0, 0] } },
  'Palafin-Hero': { huesos: { cabeza: [0.82, 0, 0], brazoI: [0.1, 0, 0.18], brazoD: [-0.35, 0, 0], antebrazoD: [-0.7, 0, 0.25] } },
  Stunfisk: { huesos: { pelvis: [-0.36, 0, 0] }, baja: 0.27 },
  Regidrago: { huesos: { pelvis: [0, 0.35, 0.62], m1: [0, 0, -0.4], m2: [0, 0, 0.75] } },
  'Toxtricity-Low-Key': { huesos: { brazoI: [0.05, 0, -0.42], brazoD: [0.05, 0, 0.42], antebrazoI: [-0.35, 0, 0], antebrazoD: [-0.35, 0, 0] } },
  Pangoro: { huesos: { brazoI: [-0.75, 0, -0.7], antebrazoI: [-1.45, 0, 0], brazoD: [-0.4, 0, 0.75], antebrazoD: [-1.25, 0, 0] } },
  // Cintas, mechones, bigotes y brazos de llavero que el modelo trae estirados a los lados: caen y ondean.
  'Medicham-Mega': { huesos: { m1: [0, 0, 0.5], m5: [0, 0, 0.05], m2: [0, 0, -0.5], m6: [0, 0, -0.05], m3: [0, 0, 0.2], m7: [0, 0, -0.3], m4: [0, 0, -0.2], m8: [0, 0, 0.3] }, ondea: { m1: [2, 0.1, 0], m5: [2, 0.2, 0.9], m2: [2, 0.1, 1.5], m6: [2, 0.2, 2.4], m3: [2, 0.1, 3], m7: [2, 0.2, 3.9], m4: [2, 0.1, 4.5], m8: [2, 0.2, 5.4] } },
  Mawile: { huesos: { m6: [0, 0, -0.55], m5: [0, 0, 0.55] }, ondea: { m6: [2, 0.05, 0], m5: [2, 0.05, 1] } },
  'Mawile-Mega': { huesos: { m7: [0, 0, -0.6], m8: [0, 0, 0.6] }, ondea: { m7: [2, 0.06, 0], m8: [2, 0.06, 1] } },
  Klefki: { encoge: ['m5', 'm6'] }, // dos barras sueltas que en su dibujo no se ven
  'Gyarados-Mega': { dobla: ['cabeza', 0.34, 0.22, 0.75, 0.5] },
  'Typhlosion-Hisui': { encoge: ['m5'] }, 'Slowking-Galar': { encoge: ['m2', 'm3'] }, // un trozo suelto bajo los pies
  Pawmot: { cuelga: { cabeza: ['mandibula', 'x10', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6'] }, sinLinea: true }, // la boca, el pelo y las orejas iban sueltos de la cabeza, y el contorno se le metía en la boca
  'Lycanroc-Dusk': { nitida: true }, // su textura es una paleta: un punto por cara
  'Greninja-Mega': { shuriken: [1.02, 0.62] },
  Infernape: { llama: ['cabeza', 0.2, 0.34] },
  // Piezas lisas (número: posición en el modelo) con el color de su variocolor.
  Espeon: { brillante: { 0: '#63cc56' } }, 'Dragalge-Mega': { brillante: { 6: '#a6e08c' } }, Dragalge: { brillante: { 3: [0.75, 0.42, 1.9] } },
  'Rotom-Fan': { brillante: { 1: '#eec2a4' } }, 'Rotom-Frost': { brillante: { 4: '#eec2a4' } }, 'Rotom-Heat': { brillante: { 1: '#eec2a4' } }, 'Rotom-Mow': { brillante: { 3: '#eec2a4' } }, 'Rotom-Wash': { brillante: { 6: '#eec2a4' } },
  Slowbro: { tono: [0.99, 1.16, 1.42] }, Forretress: { tono: [0.8, 0.94, 1.16] }, Aerodactyl: { tono: [0.98, 1.12, 1.5] }, 'Aerodactyl-Mega': { tono: [0.98, 1.1, 1.4] }, Spiritomb: { claro: 0.74, encima: [0, 3] },
  Salazzle: { huesos: { brazoI: [-0.25, 0, -0.35], brazoD: [-0.25, 0, 0.35] } },
}
for (const n of ['Gourgeist', 'Gourgeist-Small', 'Gourgeist-Large', 'Gourgeist-Super']) POSTURAS[n] = { huesos: { brazoI: [-0.25, 0, 1.15], antebrazoI: [0, 0, 0.45], brazoD: [-0.2, 0, 0.25], antebrazoD: [-0.7, 0, 0.35] } }
