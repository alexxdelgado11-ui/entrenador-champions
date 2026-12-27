// Qué hace el cuerpo en cada movimiento. No hay una animación por movimiento: cada uno cae en un estilo, y el estilo se adapta a los huesos que tenga cada Pokémon.
// Los identificadores son los del motor (combates/juego.json). Lo que no esté aquí se decide por clase y tipo.
const LISTA = {
  // Con contacto
  garra: 'dragonclaw shadowclaw crushclaw slash xscissor crosspoison nightslash leafblade razorshell stoneaxe sacredsword ceaselessedge bitterblade kowtowcleave solarblade aerialace direclaw throatchop knockoff thief covet assurance lashout payback crosschop brickbreak fakeout populationbomb woodhammer crabhammer gigatonhammer',
  puno: 'firepunch focuspunch thunderpunch icepunch drainpunch meteormash bulletpunch dynamicpunch shadowpunch hammerarm headlongrush machpunch icehammer jetpunch ragefist poisonjab closecombat counter upperhand suckerpunch superpower hardpress comeuppance doubleshock reversal beatup',
  patada: 'megakick blazekick highjumpkick lowkick lowsweep axekick tropkick tripleaxel stompingtantrum highhorsepower aquastep trailblaze',
  mordisco: 'bite crunch firefang icefang poisonfang psychicfangs thunderfang jawlock bugbite leechlife superfang snaptrap fellstinger pluck',
  cola: 'irontail aquatail dragontail tailslap breakingswipe brutalswing firelash skittersmack',
  salto: 'bodyslam bodypress fly bounce dig dive heavyslam heatcrash pounce flyingpress steelroller supercellslam seismictoss stormthrow circlethrow acrobatics playrough phantomforce lunge avalanche skyattack',
  embestida: 'meteorassault',
  giro: 'rapidspin gyroball icespinner mortalspin darkestlariat drillrun flipturn drillpeck',
  // Sin contacto, contra alguien
  latigo: 'powerwhip wrap bind grassknot infestation octolock',
  rayo: 'hyperbeam solarbeam icebeam flashcannon steelbeam meteorbeam chargebeam thunderbolt electroshot twinbeam zapcannon triattack lusterpurge freezedry lightofruin dragonenergy voltswitch spiritshackle gigadrain drainingkiss',
  chorro: 'flamethrower fireblast firespin overheat inferno blastburn hydropump hydrocannon scald waterspout snipeshot chillingwater mudshot mudslap acidspray belch burnup torchsong mysticalfire frostbreath armorcannon matchagotcha appleacid fierydance clearsmog spitup',
  proyectil: 'pyroball energyball sludgebomb weatherball focusblast pollenpuff electroball shadowball mistball syrupbomb aurasphere moonblast gunkshot seedbomb rockwrecker beakblast fling futuresight luminacrash ficklebeam gravapple flowertrick orderup finalgambit',
  rafaga: 'triplearrows bulletseed rockblast pinmissile iceshard iciclespear scaleshot powergem watershuriken venoshock barbbarrage dragondarts smackdown bonerush makeitrain ancientpower aurawheel shellsidearm feint saltcure',
  tajo: 'psychocut aquacutter aircutter airslash vacuumwave',
  cielo: 'rockslide rocktomb iciclecrash dracometeor thunder mountaingale thundercage',
  suelo: 'earthquake bulldoze stoneedge earthpower fissure sandtomb muddywater surf scorchingsands eruption lavaplume frenzyplant drumbeating magmastorm whirlpool sludgewave',
  viento: 'heatwave hurricane blizzard icywind petalblizzard electroweb burningjealousy sheercold leafstorm petaldance',
  estallido: 'explosion selfdestruct mistyexplosion discharge dazzlinggleam paraboliccharge risingvoltage nightdaze ragingfury expandingforce metalburst mirrorcoat',
  sonido: 'round snore bugbuzz uproar snarl alluringvoice psychicnoise hypervoice eeriespell boomburst sparklingaria clangingscales overdrive strugglebug terrainpulse dragonpulse darkpulse waterpulse',
  mente: 'psychic psyshock storedpower extrasensory hex nightshade infernalparade lastrespects poltergeist bittermalice',
  // De apoyo
  escudo: 'protect detect endure spikyshield kingsshield banefulbunker wideguard quickguard substitute lightscreen reflect auroraveil safeguard',
  sube: 'shellsmash conversion2 magnetrise shedtail lockon amnesia growth swordsdance bellydrum irondefense agility focusenergy stockpile charge nastyplot calmmind cosmicpower bulkup rockpolish minimize acidarmor cottonguard shiftgear noretreat clangoroussoul coil tidyup doubleteam howl coaching helpinghand dragoncheer aromaticmist acupressure decorate stuffcheeks ragepowder followme destinybond powertrick conversion',
  baile: 'dragondance quiverdance teeterdance featherdance raindance batonpass encore',
  cura: 'ingrain rest synthesis roost aquaring swallow wish healingwish moonlight morningsun recover slackoff shelter recycle revivalblessing healpulse lifedew milkdrink healbell strengthsap painsplit',
  campo: 'grassyterrain sunnyday sandstorm haze electricterrain magicroom psychicterrain gravity mistyterrain wonderroom snowscape trickroom chillyreception fairylock courtchange tailwind toxicspikes stealthrock spikes stickyweb magneticflux defog perishsong teatime corrosivegas',
  polvo: 'leechseed poisonpowder sleeppowder toxic stunspore willowisp magicpowder sweetscent cottonspore stringshot toxicthread soak worryseed yawn thunderwave confuseray',
}
const DE = new Map(Object.entries(LISTA).flatMap(([e, l]) => l.split(' ').map((id) => [id, e])))
export const CONTACTO = new Set(['garra', 'puno', 'patada', 'mordisco', 'cola', 'salto', 'giro', 'embestida'])
export const APOYO = new Set(['escudo', 'sube', 'baile', 'cura', 'campo', 'polvo', 'mira'])
// Sin identificador conocido: el tipo da el carácter.
const ESPECIAL = { Fuego: 'chorro', Agua: 'chorro', Eléctrico: 'rayo', Hielo: 'rayo', Volador: 'viento', Psíquico: 'mente', Fantasma: 'proyectil', Tierra: 'suelo', Roca: 'rafaga', Acero: 'rayo', Dragón: 'rayo', Bicho: 'sonido', Siniestro: 'sonido', Veneno: 'chorro' }
export function estilo(id, tipo, clase) {
  const e = DE.get(id)
  if (clase === 'estado') return APOYO.has(e) ? e : 'mira'
  if (e && !APOYO.has(e)) return e
  return clase === 'físico' ? 'embestida' : ESPECIAL[tipo] || 'proyectil'
}
export const conocidos = () => [...DE.keys()]

// ---- Gestos ----
// Giros [x, y, z] por hueso en los ejes del modelo (mira a +z). A quien no tiene un hueso solo le mueven lo que tiene; el resto lo pone el cuerpo entero (CUERPO).
export const GESTOS = {
  quieto: {},
  dolor: { torso: [-0.3, 0.12, 0.06], pecho: [-0.15, 0, 0], cabeza: [-0.35, 0.2, 0.14], brazoD: [-0.45, 0, -0.55], brazoI: [-0.45, 0, 0.55], alaI: [0, 0, 0.6], alaD: [0, 0, -0.6], cola1: [0.35, 0, 0], musloI: [-0.2, 0, 0], musloD: [0.15, 0, 0], mandibula: [0.35, 0, 0] },
  caido: { torso: [0.35, 0, 0.1], pecho: [0.3, 0, 0], cabeza: [0.55, 0, 0.1], brazoD: [-0.3, 0, -0.1], brazoI: [-0.3, 0, 0.1], alaI: [0, 0, -0.7], alaD: [0, 0, 0.7] },
  // Quedarse sin fuerzas: se tambalea a un lado, al otro, y se vence.
  tambalea0: { torso: [0.22, 0.16, 0.2], pecho: [0.16, 0.06, 0.1], cabeza: [0.42, 0.22, 0.24], brazoD: [0.12, 0, 0.18], brazoI: [0.2, 0, 0.12], antebrazoD: [-0.2, 0, 0], antebrazoI: [-0.2, 0, 0], musloD: [-0.22, 0, 0], musloI: [0.16, 0, 0.08], alaI: [0, 0.2, -0.45], alaD: [0, -0.2, 0.55], cola1: [0.1, 0.35, 0], mandibula: [0.18, 0, 0] },
  tambalea1: { torso: [0.34, -0.18, -0.22], pecho: [0.24, -0.06, -0.1], cabeza: [0.6, -0.2, -0.26], brazoD: [0.24, 0, -0.1], brazoI: [0.1, 0, -0.2], antebrazoD: [-0.15, 0, 0], antebrazoI: [-0.15, 0, 0], musloD: [0.16, 0, -0.08], musloI: [-0.26, 0, 0], alaI: [0, 0.25, -0.65], alaD: [0, -0.25, 0.5], cola1: [0.2, -0.35, 0], mandibula: [0.1, 0, 0] },
  vencido: { torso: [0.3, 0, 0.08], pecho: [0.26, 0, 0.05], cabeza: [0.45, 0.1, 0.2], brazoD: [-0.7, 0, 0.1], brazoI: [-0.95, 0, -0.15], antebrazoD: [-0.45, 0, 0], antebrazoI: [-0.3, 0, 0], musloD: [-0.45, 0, 0], musloI: [-0.2, 0, 0], alaI: [0, 0.35, -0.75], alaD: [0, -0.35, 0.75], cola1: [-0.15, 0.2, 0], cola2: [0, 0.15, 0] },
  agacha: { torso: [0.32, 0, 0], pecho: [0.12, 0, 0], cabeza: [-0.35, 0, 0], brazoD: [0.55, 0, -0.25], brazoI: [0.55, 0, 0.25], antebrazoD: [-0.6, 0, 0], antebrazoI: [-0.6, 0, 0], alaI: [0, 0, 0.7], alaD: [0, 0, -0.7], cola1: [0.25, 0, 0] },
  embiste: { torso: [0.5, 0, 0], pecho: [0.2, 0, 0], cabeza: [0.15, 0, 0], brazoD: [0.8, 0, -0.35], brazoI: [0.8, 0, 0.35], alaI: [0, -0.7, 0.2], alaD: [0, 0.7, -0.2], cola1: [-0.25, 0, 0] },
  garra0: { torso: [-0.15, 0.55, 0], pecho: [-0.08, 0.25, 0], cabeza: [0.05, -0.55, 0], brazoD: [-2.3, 0, -0.35], antebrazoD: [-0.7, 0, 0], brazoI: [-0.6, 0, 0.2], alaI: [0, 0, 0.6], alaD: [0, 0, -0.9], cola1: [0.15, 0.4, 0] },
  garra1: { torso: [0.38, -0.6, 0], pecho: [0.15, -0.3, 0], cabeza: [-0.2, 0.55, 0], brazoD: [-0.45, 0, 0.75], antebrazoD: [-0.1, 0, 0], brazoI: [0.7, 0, 0.4], mandibula: [0.4, 0, 0], alaD: [0, 0, 0.5], alaI: [0, 0, 0.4], cola1: [0.1, -0.5, 0], cola2: [0, -0.3, 0] },
  puno0: { torso: [0.05, 0.6, 0], pecho: [0, 0.25, 0], cabeza: [0, -0.6, 0], brazoD: [0.85, 0, -0.15], antebrazoD: [-1.7, 0, 0], brazoI: [-1.1, 0, 0.1], antebrazoI: [-0.8, 0, 0], cola1: [0.1, 0.35, 0] },
  puno1: { torso: [0.25, -0.65, 0], pecho: [0.1, -0.3, 0], cabeza: [-0.1, 0.65, 0], brazoD: [-1.6, 0, 0.2], antebrazoD: [0, 0, 0], brazoI: [0.6, 0, 0.25], antebrazoI: [-1.1, 0, 0], cola1: [0.05, -0.4, 0] },
  patada0: { torso: [0.2, 0.4, 0], cabeza: [-0.1, -0.35, 0], musloD: [0.75, 0, 0], musloI: [-0.25, 0, 0], brazoD: [0.4, 0, -0.6], brazoI: [-0.7, 0, 0.6], cola1: [0.1, 0.3, 0] },
  patada1: { torso: [-0.35, -0.3, 0], cabeza: [0.3, 0.2, 0], musloD: [-1.65, 0, 0], musloI: [0.35, 0, 0], brazoD: [0.5, 0, -0.7], brazoI: [-0.3, 0, 0.8], cola1: [-0.2, -0.3, 0] },
  mordisco0: { torso: [-0.25, 0, 0], pecho: [-0.12, 0, 0], cabeza: [-0.4, 0, 0], mandibula: [0.75, 0, 0], brazoD: [0.5, 0, -0.3], brazoI: [0.5, 0, 0.3], cola1: [0.3, 0, 0] },
  mordisco1: { torso: [0.45, 0, 0], pecho: [0.15, 0, 0], cabeza: [0.3, 0, 0.18], mandibula: [0.05, 0, 0], brazoD: [-0.7, 0, 0.2], brazoI: [-0.7, 0, -0.2], cola1: [-0.2, 0, 0] },
  cola0: { torso: [0.1, 0.6, 0], pecho: [0, 0.3, 0], cabeza: [0, -0.7, 0], cola1: [0.1, 0.7, 0], cola2: [0, 0.5, 0], cola3: [0, 0.4, 0], brazoD: [0.2, 0, -0.5], brazoI: [0.2, 0, 0.5] },
  cola1: { torso: [0.15, -0.4, 0], cabeza: [0, 0.4, 0], cola1: [0.15, -0.8, 0], cola2: [0, -0.6, 0], cola3: [0, -0.5, 0], brazoD: [0.1, 0, -0.8], brazoI: [0.1, 0, 0.8] },
  salto1: { torso: [0.3, 0, 0], cabeza: [0.2, 0, 0], brazoD: [-1, 0, -0.8], brazoI: [-1, 0, 0.8], musloD: [-0.6, 0, 0], musloI: [-0.6, 0, 0], alaI: [0, 0, 0.7], alaD: [0, 0, -0.7], cola1: [0.4, 0, 0] },
  giro1: { torso: [0.1, 0, 0], brazoD: [0, 0, -1.1], brazoI: [0, 0, 1.1], cabeza: [0.1, 0, 0] },
  // A distancia
  boca0: { torso: [-0.3, 0, 0], pecho: [-0.2, 0, 0], cabeza: [-0.35, 0, 0], brazoD: [0.35, 0, -0.45], brazoI: [0.35, 0, 0.45], alaI: [0, 0, 0.6], alaD: [0, 0, -0.6], cola1: [0.25, 0, 0] },
  boca1: { torso: [0.32, 0, 0], pecho: [0.15, 0, 0], cabeza: [-0.15, 0, 0], mandibula: [0.65, 0, 0], brazoD: [0.75, 0, -0.35], brazoI: [0.75, 0, 0.35], alaI: [0, -0.4, 0.3], alaD: [0, 0.4, -0.3], cola1: [-0.15, 0, 0] },
  manos0: { torso: [-0.08, 0.3, 0], pecho: [0, 0.15, 0], cabeza: [0.05, -0.35, 0], brazoD: [-0.7, 0, 0.35], brazoI: [-1, 0, -0.45], antebrazoD: [-1, 0, 0], antebrazoI: [-0.8, 0, 0], alaI: [0, 0.4, 0], alaD: [0, -0.4, 0] },
  manos1: { torso: [0.3, -0.1, 0], pecho: [0.1, 0, 0], cabeza: [-0.2, 0, 0], brazoD: [-1.65, 0, 0.1], brazoI: [-1.65, 0, -0.1], mandibula: [0.35, 0, 0], alaI: [0, 0.6, 0.2], alaD: [0, -0.6, -0.2], cola1: [0.2, 0, 0] },
  cielo0: { torso: [-0.2, 0, 0], pecho: [-0.12, 0, 0], cabeza: [-0.45, 0, 0], brazoD: [-2.7, 0, -0.35], brazoI: [-2.7, 0, 0.35], mandibula: [0.4, 0, 0], alaI: [0, 0, 0.9], alaD: [0, 0, -0.9], cola1: [0.3, 0, 0] },
  suelo1: { torso: [0.6, 0, 0], pecho: [0.2, 0, 0], cabeza: [-0.45, 0, 0], brazoD: [-0.55, 0, -0.1], brazoI: [-0.55, 0, 0.1], alaI: [0, 0, -0.6], alaD: [0, 0, 0.6], musloD: [-0.3, 0, 0], musloI: [-0.3, 0, 0], cola1: [0.4, 0, 0] },
  mente1: { cabeza: [0.12, 0, 0], brazoD: [-1.15, 0, -0.5], brazoI: [-1.15, 0, 0.5], antebrazoD: [-0.5, 0, 0], antebrazoI: [-0.5, 0, 0], cola1: [0.2, 0, 0] },
  cruza: { torso: [0.18, 0, 0], cabeza: [0.2, 0, 0], brazoD: [-1.2, 0, 0.6], brazoI: [-1.2, 0, -0.6], antebrazoD: [-0.7, 0, 0.3], antebrazoI: [-0.7, 0, -0.3], alaI: [0, 0.9, 0], alaD: [0, -0.9, 0] },
  alza: { torso: [-0.18, 0, 0], pecho: [-0.12, 0, 0], cabeza: [-0.3, 0, 0], brazoD: [-0.9, 0, -0.9], brazoI: [-0.9, 0, 0.9], antebrazoD: [-0.9, 0, 0], antebrazoI: [-0.9, 0, 0], alaI: [0, 0, 0.7], alaD: [0, 0, -0.7], mandibula: [0.35, 0, 0], cola1: [0.35, 0, 0] },
  // Los entrenadores en reposo: los modelos vienen con los brazos abiertos. Relajado, con la mano en la cintura o con los puños listos.
  reposo0: { brazoI: [0.06, 0, -0.5], brazoD: [-0.04, 0, 0.5], antebrazoI: [-0.28, 0, 0], antebrazoD: [-0.34, 0, 0], musloI: [-0.05, 0, 0.05], musloD: [0.05, 0, -0.05] },
  reposo1: { torso: [0, 0.1, 0.03], pecho: [0, 0.05, 0.03], cabeza: [0, -0.1, -0.05], brazoI: [0.05, 0, -0.5], antebrazoI: [-0.25, 0, 0], brazoD: [0.42, 0, -0.1], antebrazoD: [-0.55, 0, 0.8], musloI: [0, 0, 0.08], musloD: [0.02, 0, -0.1] },
  reposo2: { torso: [0.05, 0.16, 0], pecho: [0.04, 0.08, 0], cabeza: [-0.05, -0.2, 0], brazoI: [-0.35, 0, -0.42], brazoD: [-0.12, 0, 0.42], antebrazoI: [-1.15, 0, -0.2], antebrazoD: [-0.95, 0, 0.2], musloI: [-0.16, 0, 0.07], musloD: [0.14, 0, -0.07] },
  // Con la Ball: la coge del cinturón, la enseña, la lanza y acompaña el gesto. Para recogerlo, la apunta con el brazo estirado y la guarda.
  saca: { torso: [0.1, -0.22, 0], pecho: [0.05, -0.1, 0], cabeza: [0.16, 0.1, 0], brazoD: [0.25, 0, 0.42], antebrazoD: [-0.75, 0, 0.3], brazoI: [-0.1, 0, -0.45], antebrazoI: [-0.4, 0, 0] },
  sigue: { torso: [0.3, -0.42, 0], pecho: [0.14, -0.2, 0], cabeza: [-0.25, 0.5, 0], brazoD: [-0.7, 0, 0.55], antebrazoD: [-0.15, 0, 0], brazoI: [0.35, 0, 0.1], musloI: [-0.45, 0, 0], musloD: [0.4, 0, 0] },
  apunta: { torso: [0.02, -0.3, 0], pecho: [0, -0.15, 0], cabeza: [0, 0.4, 0], brazoD: [-1.5, 0, 0.12], antebrazoD: [-0.03, 0, 0], brazoI: [0.12, 0, -0.42], antebrazoI: [-0.35, 0, 0], musloI: [-0.2, 0, 0.05], musloD: [0.18, 0, -0.05] },
  guarda: { torso: [0.08, 0, 0], pecho: [0.05, 0, 0], cabeza: [0.35, 0.05, 0], brazoD: [-0.75, 0, 0.42], antebrazoD: [-1.35, 0, 0], brazoI: [0.05, 0, -0.48], antebrazoI: [-0.3, 0, 0] },
  ordena: { torso: [0.14, -0.38, 0], pecho: [0.06, -0.18, 0], cabeza: [-0.05, 0.45, 0], brazoD: [-1.55, 0, 0.05], antebrazoD: [-0.05, 0, 0], brazoI: [0.3, 0, -0.35], antebrazoI: [-0.9, 0, 0], musloI: [-0.32, 0, 0.05], musloD: [0.26, 0, -0.05] },
  celebra: { torso: [-0.12, 0, 0], pecho: [-0.1, 0, 0], cabeza: [-0.22, 0, 0], brazoD: [-2.75, 0, -0.2], antebrazoD: [-0.35, 0, 0], brazoI: [-0.5, 0, -0.4], antebrazoI: [-1.4, 0, 0], musloI: [-0.12, 0, 0.08], musloD: [0.12, 0, -0.08] },
  puno: { torso: [0.1, -0.12, 0], pecho: [0.06, -0.08, 0], cabeza: [-0.02, 0.16, 0], brazoD: [-0.55, 0, 0.62], antebrazoD: [-2.1, 0, 0], brazoI: [0.12, 0, -0.45], antebrazoI: [-0.7, 0, 0], musloI: [-0.2, 0, 0.09], musloD: [0.16, 0, -0.09] },
  lamenta: { torso: [0.3, 0, 0], pecho: [0.22, 0, 0], cabeza: [0.55, 0, 0], brazoD: [-0.15, 0, 0.5], brazoI: [-0.15, 0, -0.5], antebrazoD: [-0.2, 0, 0], antebrazoI: [-0.2, 0, 0] },
  sobresalta: { torso: [-0.18, 0.1, 0], pecho: [-0.1, 0, 0], cabeza: [-0.18, 0, 0.06], brazoD: [-0.9, 0, 0.1], antebrazoD: [-1.5, 0, 0], brazoI: [-0.7, 0, -0.1], antebrazoI: [-1.3, 0, 0], musloD: [0.25, 0, 0] },
  // Coger impulso y lanzar la Poké Ball
  lanza0: { torso: [-0.08, 0.5, 0], pecho: [0, 0.2, 0], cabeza: [0.05, -0.55, 0], brazoD: [-1.9, 0, -0.55], antebrazoD: [-1.1, 0, 0], brazoI: [-0.8, 0, 0.3], musloI: [-0.25, 0, 0], musloD: [0.2, 0, 0] },
  lanza1: { torso: [0.22, -0.5, 0], pecho: [0.1, -0.2, 0], cabeza: [-0.1, 0.55, 0], brazoD: [-1.35, 0, 0.25], antebrazoD: [-0.05, 0, 0], brazoI: [0.5, 0, 0.35], musloI: [-0.4, 0, 0], musloD: [0.35, 0, 0] },
  senala: { torso: [0.15, -0.35, 0], cabeza: [0, 0.25, 0], brazoD: [-1.5, 0, 0.1], brazoI: [0.2, 0, 0.35], alaD: [0, -0.6, 0], cola1: [0, 0.4, 0] },
}
// Qué hace el cuerpo entero en los ataques a distancia: cómo coge impulso (pre) y cómo lo suelta (sol), de 0 a 1. c: el cuerpo; e: tamaño; t: ms desde que empieza.
const S = Math.sin, PI = Math.PI, su = (k) => k * k * (3 - 2 * k), pon = (c, x, y, z, rx = 0, ry = 0, rz = 0) => { c.position.set(x, y, z); c.rotation.set(rx, ry, rz) }
export const CUERPO = {
  // Coge aire echándose atrás y, al soltarlo, el retroceso lo empuja y tiembla mientras dura.
  rayo: { pre: (k, c, e) => pon(c, 0, 0.03 * S(k * 9) * k, -0.32 * e * su(k), -0.16 * su(k)), sol: (k, c, e, t) => pon(c, 0.02 * S(t * 0.07), 0, e * (0.22 * S(Math.min(1, k * 3) * PI * 0.5) - 0.34 * su(k)), 0.12 * (1 - k)) },
  // Tensa el cuerpo como un arco, da un paso y lanza.
  proyectil: { pre: (k, c, e) => pon(c, 0, 0.1 * e * S(k * PI), -0.3 * e * su(k), -0.1 * su(k), 0.45 * su(k)), sol: (k, c, e) => pon(c, 0, 0.12 * e * S(k * PI), -0.3 * e + 0.72 * e * su(Math.min(1, k * 1.7)), 0.16 * S(k * PI), 0.45 - 0.8 * su(Math.min(1, k * 1.7))) },
  // Una mano detrás de otra.
  rafaga: { pre: (k, c, e) => pon(c, 0, 0, -0.2 * e * su(k), 0, 0.3 * su(k)), sol: (k, c, e) => pon(c, 0.06 * S(k * 25), 0.05 * Math.abs(S(k * 25)), 0.16 * e, 0.08, 0.32 * S(k * 25 + 1.2)) },
  // Gira sobre sí mismo y suelta el tajo al dar la vuelta.
  tajo: { pre: (k, c, e) => pon(c, 0, 0, -0.18 * e * su(k), 0, 0.75 * su(k)), sol: (k, c, e) => pon(c, 0, 0.16 * e * S(k * PI), 0.3 * e * su(k), 0.1 * S(k * PI), 0.75 - 7.033 * su(Math.min(1, k * 1.25))) },
  latigo: { pre: (k, c, e) => pon(c, 0, 0, -0.22 * e * su(k), -0.08 * su(k), 0.5 * su(k)), sol: (k, c, e) => pon(c, 0, 0, 0.24 * e * su(Math.min(1, k * 2)), 0.14 * S(k * PI), 0.5 - 1.05 * su(Math.min(1, k * 2))) },
  // Se encoge, salta y cae con todo su peso justo cuando el suelo revienta.
  suelo: { pre: (k, c, e) => { const s = Math.max(0, (k - 0.3) / 0.7); pon(c, 0, 0.78 * e * S(Math.min(1, s * 1.04) ** 0.72 * PI), 0, s ? -0.22 * S(s * PI) : 0.1 * (k / 0.3)) }, sol: (k, c, e) => pon(c, 0, 0, 0.05 * e * S(k * 40) * (1 - k), 0.18 * (1 - su(k))) },
  // Levanta el cuerpo hacia el cielo y lo deja caer con el ataque.
  cielo: { pre: (k, c, e) => pon(c, 0, 0.2 * e * su(k), -0.06 * e * k, -0.2 * su(k)), sol: (k, c, e) => pon(c, 0, 0.2 * e * (1 - su(Math.min(1, k * 2.4))), 0.14 * e * su(k), -0.2 + 0.42 * su(Math.min(1, k * 2.4))) },
  viento: { pre: (k, c, e) => pon(c, 0, 0.16 * e * Math.abs(S(k * PI * 2)), -0.16 * e * su(k), -0.12 * S(k * PI * 2)), sol: (k, c, e) => pon(c, 0, 0.18 * e * S(k * PI), 0.24 * e * su(k), 0.16 * S(k * PI * 2)) },
  // Se recoge entero, temblando cada vez más, y se abre de golpe.
  estallido: { pre: (k, c, e) => { pon(c, 0.045 * S(k * 70) * k, 0.12 * e * su(k), 0, 0.14 * su(k)); c.scale.setScalar(1 - 0.09 * su(k)) }, sol: (k, c, e) => { pon(c, 0, 0.32 * e * S(Math.min(1, k * 1.3) * PI), 0, -0.18 * S(k * PI)); c.scale.setScalar(0.91 + 0.09 * Math.min(1, k * 4) + 0.1 * S(Math.min(1, k * 2) * PI)) } },
  sonido: { pre: (k, c, e) => { pon(c, 0, 0, -0.2 * e * su(k), -0.2 * su(k)); c.scale.setScalar(1 + 0.06 * su(k)) }, sol: (k, c, e, t) => { pon(c, 0, 0, 0.2 * e * su(Math.min(1, k * 3)), 0.16 + 0.03 * S(t * 0.09)); c.scale.setScalar(1.06 - 0.06 * k + 0.02 * S(t * 0.09)) } },
  mente: { pre: (k, c, e) => pon(c, 0.05 * S(k * 6), 0.3 * e * su(k), 0, -0.06 * su(k)), sol: (k, c, e, t) => pon(c, 0.05 * S(t * 0.01), 0.3 * e + 0.03 * S(t * 0.02), 0.08 * e * su(k), 0.1 * su(k)) },
}
CUERPO.chorro = CUERPO.rayo
// Gesto al prepararse y gesto al soltar el golpe.
export const POSES = {
  embestida: ['agacha', 'embiste'], garra: ['garra0', 'garra1'], puno: ['puno0', 'puno1'], patada: ['patada0', 'patada1'], mordisco: ['mordisco0', 'mordisco1'], cola: ['cola0', 'cola1'], salto: ['agacha', 'salto1'], giro: ['agacha', 'giro1'],
  latigo: ['garra0', 'garra1'], rayo: ['boca0', 'boca1'], chorro: ['boca0', 'boca1'], proyectil: ['manos0', 'manos1'], rafaga: ['manos0', 'senala'], tajo: ['garra0', 'garra1'], cielo: ['agacha', 'cielo0'], suelo: ['cielo0', 'suelo1'], viento: ['agacha', 'alza'], estallido: ['agacha', 'alza'], sonido: ['boca0', 'boca1'], mente: ['agacha', 'mente1'],
  escudo: ['quieto', 'cruza'], sube: ['agacha', 'alza'], baile: ['quieto', 'alza'], cura: ['agacha', 'mente1'], campo: ['agacha', 'cielo0'], polvo: ['agacha', 'senala'], mira: ['agacha', 'senala'],
}
