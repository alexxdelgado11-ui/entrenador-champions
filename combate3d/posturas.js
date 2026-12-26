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
  Salazzle: { huesos: { brazoI: [-0.25, 0, -0.35], brazoD: [-0.25, 0, 0.35] } },
}
for (const n of ['Gourgeist', 'Gourgeist-Small', 'Gourgeist-Large', 'Gourgeist-Super']) POSTURAS[n] = { huesos: { brazoI: [-0.25, 0, 1.15], antebrazoI: [0, 0, 0.45], brazoD: [-0.2, 0, 0.25], antebrazoD: [-0.7, 0, 0.35] } }
