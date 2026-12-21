# Estadio de Combates: modelo propio hecho por código y renderizado con Blender (Cycles).
# Uso: python estadio.py <tema> <salida.png> [ancho] [muestras]     (pip install bpy)
# La cámara de abajo es la misma que usa combates-campo.js para apoyar a los Pokémon en el suelo: si cambias una, cambia la otra.
import bpy, math, random, sys
from mathutils import Vector

CAM = dict(y=-17.0, z=4.3, cabeceo=7.0, f=1.374)  # f = focal en altos de imagen
TEMAS = {
    'arena':     dict(cielo=(.004, .008, .03), led=(.05, .32, 1), led2=(.1, .85, 1), foco=(.72, .86, 1), suelo=(.006, .022, .085), linea=(.35, .7, 1), butaca=(.02, .05, .16), techo=1, potencia=1.0),
    'final':     dict(cielo=(.012, .007, .003), led=(1, .42, .03), led2=(1, .75, .25), foco=(1, .87, .66), suelo=(.05, .028, .010), linea=(1, .72, .3), butaca=(.10, .045, .015), techo=1, potencia=1.05),
    'carmesi':   dict(cielo=(.02, .002, .008), led=(1, .03, .12), led2=(1, .25, .35), foco=(1, .80, .82), suelo=(.055, .008, .018), linea=(1, .4, .5), butaca=(.12, .012, .03), techo=1, potencia=1.0),
    'atardecer': dict(cielo=(.55, .20, .16), cielo2=(.10, .06, .22), led=(1, .30, .06), led2=(1, .6, .3), foco=(1, .74, .5), suelo=(.10, .055, .035), linea=(1, .85, .7), butaca=(.10, .05, .09), techo=0, sol=((1, .55, .28), 3.2, 14), potencia=.45),
    'pradera':   dict(cielo=(.62, .80, 1), cielo2=(.10, .28, .72), led=(.05, .55, .22), led2=(.5, 1, .5), foco=(1, .98, .9), suelo=(.045, .16, .035), linea=(.95, 1, .92), butaca=(.12, .22, .40), techo=0, sol=((1, .95, .84), 4.0, 48), potencia=.12, cesped=1),
    'glaciar':   dict(cielo=(.01, .05, .09), led=(.10, .75, 1), led2=(.75, .97, 1), foco=(.82, .95, 1), suelo=(.045, .14, .20), linea=(.8, .97, 1), butaca=(.04, .13, .19), techo=1, potencia=1.0, hielo=1),
}
tema, salida = sys.argv[1], sys.argv[2]
ancho = int(sys.argv[3]) if len(sys.argv) > 3 else 1920
muestras = int(sys.argv[4]) if len(sys.argv) > 4 else 96
T = TEMAS[tema]
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
esc = bpy.context.scene
col = esc.collection

def material(nombre, color=(.5, .5, .5), rugoso=.5, metal=0.0, emite=None, fuerza=0.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rugoso
    b.inputs['Metallic'].default_value = metal
    if emite:
        b.inputs['Emission Color'].default_value = (*emite, 1)
        b.inputs['Emission Strength'].default_value = fuerza
    return m

def malla(nombre, verts, caras, mat, suave=False):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(verts, [], caras)
    me.materials.append(mat)
    if suave:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(nombre, me)
    col.objects.link(o)
    return o

def caja(c, t, mat, rz=0):
    x, y, z = (k / 2 for k in t)
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    o = malla('caja', v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat)
    o.location, o.rotation_euler = c, (0, 0, rz)
    return o

# Planta del estadio: óvalo. r = 1 es el borde de la pista.
RX, RY, CY = 21.0, 17.0, -1.0
def oval(a, d=0.0, z=0.0):
    return ((RX + d) * math.cos(a), CY + (RY + d) * math.sin(a), z)
def anillo(d0, z0, d1, z1, mat, n=160, a0=0, a1=2 * math.pi):
    v, c = [], []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        v += [oval(a, d0, z0), oval(a, d1, z1)]
        if i: c.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
    return malla('anillo', v, c, mat)

# ---- Suelo ----
suelo = material('suelo', T['suelo'], .22 if not T.get('cesped') else .75)
nt = suelo.node_tree
b = nt.nodes['Principled BSDF']
if T.get('cesped'):
    # Franjas de siega y briznas finas.
    tc = nt.nodes.new('ShaderNodeTexCoord'); w = nt.nodes.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'X'
    w.inputs['Scale'].default_value = .055; w.inputs['Distortion'].default_value = 0
    r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'
    r.color_ramp.elements[0].color = (.030, .125, .022, 1); r.color_ramp.elements[1].position = .5; r.color_ramp.elements[1].color = (.055, .19, .036, 1)
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 60; n.inputs['Detail'].default_value = 8
    mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'OVERLAY'; mx.inputs[0].default_value = .7
    nt.links.new(tc.outputs['Object'], w.inputs['Vector']); nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    nt.links.new(w.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], mx.inputs[1]); nt.links.new(n.outputs['Fac'], mx.inputs[2])
    nt.links.new(mx.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5
    nt.links.new(n.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
else:
    # Losas pulidas con pequeñas diferencias de brillo.
    tc = nt.nodes.new('ShaderNodeTexCoord'); br = nt.nodes.new('ShaderNodeTexBrick')
    br.offset = 0; br.inputs['Scale'].default_value = .5; br.inputs['Mortar Size'].default_value = .006; br.inputs['Brick Width'].default_value = 1; br.inputs['Row Height'].default_value = 1
    c0 = T['suelo']
    br.inputs['Color1'].default_value = (*c0, 1); br.inputs['Color2'].default_value = (*[k * 1.25 for k in c0], 1); br.inputs['Mortar'].default_value = (*[k * .35 for k in c0], 1)
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.4; n.inputs['Detail'].default_value = 6
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .12 if T.get('hielo') else .16; mr.inputs['To Max'].default_value = .34 if T.get('hielo') else .42
    nt.links.new(tc.outputs['Object'], br.inputs['Vector']); nt.links.new(br.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(tc.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs['Fac'], mr.inputs['Value']); nt.links.new(mr.outputs['Result'], b.inputs['Roughness'])
malla('suelo', [(-80, -80, 0), (80, -80, 0), (80, 80, 0), (-80, 80, 0)], [(0, 1, 2, 3)], suelo)

# ---- Marcas de la pista: diseño propio (dos campos, un rombo central y arcos) ----
brillo = .25 if T.get('cesped') else .55
linea = material('linea', T['linea'], .4, emite=T['linea'], fuerza=brillo)
def tira(pts, g, z=.012, cerrar=False, mat=linea):
    if cerrar: pts = pts + [pts[0]]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) or 1; nx, ny = -dy / L * g / 2, dx / L * g / 2
        malla('tira', [(x0 + nx, y0 + ny, z), (x0 - nx, y0 - ny, z), (x1 - nx, y1 - ny, z), (x1 + nx, y1 + ny, z)], [(0, 1, 2, 3)], mat)
def arco(cx, cy, rx, ry, a0, a1, g, n=64, z=.012):
    tira([(cx + rx * math.cos(a0 + (a1 - a0) * i / n), cy + ry * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)], g, z)
MY = -2.6  # línea media entre los dos equipos
tira([(-11.5, MY - 7.6), (11.5, MY - 7.6), (11.5, MY + 7.6), (-11.5, MY + 7.6)], .11, cerrar=True)
tira([(-11.5, MY), (-2.1, MY)], .11); tira([(2.1, MY), (11.5, MY)], .11)
tira([(-2.1, MY), (0, MY + 2.1), (2.1, MY), (0, MY - 2.1)], .11, cerrar=True)
tira([(-1.2, MY), (0, MY + 1.2), (1.2, MY), (0, MY - 1.2)], .06, cerrar=True)
arco(0, MY, 3.6, 3.6, 0, 2 * math.pi, .07, 96)
for s in (1, -1): arco(0, MY + s * 7.6, 4.2, 2.6, math.pi if s > 0 else 0, 2 * math.pi if s > 0 else math.pi, .07)
led = material('led', (0, 0, 0), .4, emite=T['led'], fuerza=2.6 if T['techo'] else 1.6)
led2 = material('led2', (0, 0, 0), .4, emite=T['led2'], fuerza=3.2 if T['techo'] else 2)
oscuro = material('oscuro', (.012, .013, .018), .35, .3)
gris = material('gris', (.09, .095, .11) if T['techo'] else (.35, .36, .38), .55)

# ---- Valla con publicidad luminosa sin marcas ----
anillo(0, 0, 0, 1.15, oscuro); anillo(0, 1.15, .5, 1.15, oscuro)
anillo(-.03, .98, -.03, 1.08, led2); anillo(-.03, .05, -.03, .12, led)
panel = bpy.data.materials.new('panel'); panel.use_nodes = True
nt = panel.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Roughness'].default_value = .25
tc = nt.nodes.new('ShaderNodeTexCoord'); w = nt.nodes.new('ShaderNodeTexWave'); w.bands_direction = 'DIAGONAL'; w.inputs['Scale'].default_value = .35; w.inputs['Distortion'].default_value = 1.2
r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*[k * .12 for k in T['led']], 1); r.color_ramp.elements[1].color = (*T['led'], 1); r.color_ramp.elements[0].position = .35
nt.links.new(tc.outputs['Object'], w.inputs['Vector']); nt.links.new(w.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .8 if T['techo'] else .6
anillo(-.02, .2, -.02, .92, panel)

# ---- Gradas en tres anillos, con pasillos ----
butaca = material('butaca', T['butaca'], .6)
filas = []
d, z = 1.6, 1.5
for grada, n in enumerate((8, 9, 9) if T['techo'] else (7, 5)):
    for k in range(n):
        anillo(d, z, d + .95, z, gris); anillo(d + .95, z, d + .95, z + .55, butaca)
        filas.append((d + .45, z)); d += .95; z += .55
    # Balcón con cinta luminosa.
    anillo(d, z, d, z + 1.5, oscuro); anillo(d - .04, z + .55, d - .04, z + 1.0, led if grada % 2 else led2)
    d += .5; z += 1.5
if T['techo']: anillo(d, z, d, z + 9, oscuro)

# ---- Público: siluetas con ropa variada ----
def persona(c, i):
    m = material('p%d' % i, c, .8)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=.17, location=(0, 0, .92)); cab = bpy.context.object
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=.26, depth=.72, location=(0, 0, .42)); cue = bpy.context.object
    piel = material('piel%d' % i, random.choice([(.55, .33, .22), (.35, .19, .11), (.68, .45, .33), (.16, .08, .05)]), .6)
    cab.data.materials.append(piel); cue.data.materials.append(m)
    for o in (cab, cue): o.select_set(True)
    bpy.context.view_layer.objects.active = cue; bpy.ops.object.join()
    me = cue.data; bpy.data.objects.remove(cue); return me
paleta = [(.30, .30, .33), (.03, .03, .045), (.22, .04, .05), (.04, .08, .22), (.26, .20, .06), (.05, .13, .09), (.13, .06, .18), [k * .35 for k in T['led']], (.06, .06, .08), T['butaca']]
gente = [persona(c, i) for i, c in enumerate(paleta)]
movil = material('luces', (0, 0, 0), .5, emite=(1, 1, 1), fuerza=14 if T['techo'] else 2)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=.034); chispa = bpy.context.object.data; bpy.data.objects.remove(bpy.context.object); chispa.materials.append(movil)
for d0, z0 in filas:
    largo = math.pi * (RX + RY + 2 * d0) * .62; n = int(largo / .62)
    for i in range(n):
        a = -.12 * math.pi + 1.24 * math.pi * i / n + random.uniform(-.004, .004)
        if abs((a / (math.pi / 11)) % 1 - .5) > .47 or random.random() < .07: continue
        o = bpy.data.objects.new('g', random.choice(gente)); x, y, _ = oval(a, d0)
        o.location = (x, y, z0 + random.uniform(-.04, .12)); o.rotation_euler = (random.uniform(-.1, .1), random.uniform(-.1, .1), random.random() * 6)
        o.scale = (1, 1, random.uniform(.9, 1.12)); col.objects.link(o)
        if random.random() < .05:
            l = bpy.data.objects.new('m', chispa); l.location = (x, y - .3, z0 + .95); col.objects.link(l)

# ---- Pantallas gigantes con un dibujo abstracto ----
def pantalla(x, y, z, rz, an=9, al=4.6):
    caja((x, y, z), (an + .5, .35, al + .5), oscuro, rz)
    n = Vector((math.sin(rz), -math.cos(rz), 0)); t = Vector((math.cos(rz), math.sin(rz), 0)); o = Vector((x, y, z)) + n * .2
    def q(u0, v0, u1, v1, m, k=0):
        p = [o + n * k + t * (u * an / 2) + Vector((0, 0, v * al / 2)) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))]
        malla('q', [tuple(i) for i in p], [(0, 1, 2, 3)], m)
    fondo = material('pf', (0, 0, 0), .3, emite=[k * .5 for k in T['led']], fuerza=1.2)
    q(-1, -1, 1, 1, fondo)
    for i in range(9):
        h = [.35, .6, .45, .85, 1.0, .8, .5, .65, .3][i]; q(-.86 + i * .2, -.8, -.86 + i * .2 + .11, -.8 + 1.5 * h, led2 if i % 2 else led, .02)
AP = 8.9 if T['techo'] else 9.6
pantalla(-13.5, 25, AP, math.radians(24), 7, 3.4); pantalla(13.5, 25, AP, math.radians(-24), 7, 3.4)

# ---- Cubierta, focos y haces ----
haz = bpy.data.materials.new('haz'); haz.use_nodes = True; nt = haz.node_tree; nt.nodes.clear()
sal = nt.nodes.new('ShaderNodeOutputMaterial'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); em = nt.nodes.new('ShaderNodeEmission'); mz = nt.nodes.new('ShaderNodeMixShader')
em.inputs['Color'].default_value = (*T['foco'], 1); em.inputs['Strength'].default_value = 1.2
tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5
inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; p2 = nt.nodes.new('ShaderNodeMath'); p2.operation = 'POWER'; p2.inputs[1].default_value = 2.5
g2 = nt.nodes.new('ShaderNodeMath'); g2.operation = 'POWER'; g2.inputs[1].default_value = 2.4; mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; m3 = nt.nodes.new('ShaderNodeMath'); m3.operation = 'MULTIPLY'; m3.inputs[1].default_value = .34
nt.links.new(tc.outputs['Generated'], sx.inputs[0]); nt.links.new(sx.outputs['Z'], g2.inputs[0]); nt.links.new(lw.outputs['Facing'], inv.inputs[1]); nt.links.new(inv.outputs[0], p2.inputs[0])
nt.links.new(p2.outputs[0], mu.inputs[0]); nt.links.new(g2.outputs[0], mu.inputs[1]); nt.links.new(mu.outputs[0], m3.inputs[0]); nt.links.new(m3.outputs[0], mz.inputs[0]); nt.links.new(tr.outputs[0], mz.inputs[1]); nt.links.new(em.outputs[0], mz.inputs[2]); nt.links.new(mz.outputs[0], sal.inputs[0])

def foco(x, y, z, hacia, fuerza, angulo=38, visible=True):
    l = bpy.data.lights.new('f', 'SPOT'); l.energy = fuerza * T['potencia']; l.color = T['foco']; l.spot_size = math.radians(angulo); l.spot_blend = .7; l.shadow_soft_size = .7
    o = bpy.data.objects.new('f', l); o.location = (x, y, z); dir_ = Vector(hacia) - o.location; o.rotation_euler = dir_.to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o); o.visible_glossy = False
    if visible and T['techo']:
        L = dir_.length; bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=L * math.tan(math.radians(angulo * .27)), radius2=.35, depth=L, end_fill_type='NOTHING')
        c = bpy.context.object; c.data.materials.append(haz); c.location = o.location + dir_ / 2; c.rotation_euler = o.rotation_euler
        for p in c.data.polygons: p.use_smooth = True
        c.visible_shadow = False; c.visible_diffuse = False; c.visible_glossy = False
lampara = material('lampara', (0, 0, 0), .4, emite=T['foco'], fuerza=38)
if T['techo']:
    acero = material('acero', (.05, .055, .07), .4, .8)
    for y in (18, 26, 34):
        for dz in (0, 1.3): caja((0, y, 11.9 + (y - 18) * .26 + dz), (70, .24, .24), acero)
        for i in range(-16, 17): caja((i * 2, y, 12.55 + (y - 18) * .26), (.1, .1, 1.4), acero)
        for i in range(-7, 8):
            h = 11.45 + (y - 18) * .26; caja((i * 3.6, y - .3, h), (1.5, .7, .5), oscuro); caja((i * 3.6, y - .72, h - .1), (1.1, .05, .26), lampara)
    for x in (-26, -13, 0, 13, 26): caja((x, 26, 16.6), (.3, 22, .3), acero)
    anillo(30, 19, -6, 24, material('cubierta', (.006, .007, .012), .8))
    foco(-12.6, 17.4, 11.4, (-4, -5, 0), 13000, 32); foco(12.6, 17.4, 11.4, (4, -5, 0), 13000, 32); foco(0, 17.4, 11.4, (0, -3, 0), 7000, 30)
    foco(-21.6, 17.4, 11.4, (-9, 1, 0), 6000, 26); foco(21.6, 17.4, 11.4, (9, 1, 0), 6000, 26); foco(-9, -14, 20, (-3, -5, 0), 9000, 44, False); foco(9, -14, 20, (3, -1, 0), 9000, 44, False)
    pass
    a = bpy.data.lights.new('rell', 'AREA'); a.energy = 5200; a.size = 46; a.color = T['foco']; o = bpy.data.objects.new('rell', a); o.location = (0, 6, 27); col.objects.link(o)
else:
    c, e, alt = T['sol']; s = bpy.data.lights.new('sol', 'SUN'); s.energy = e; s.color = c; s.angle = .02
    o = bpy.data.objects.new('sol', s); o.rotation_euler = (math.radians(90 - alt), 0, math.radians(-38)); col.objects.link(o)
    acero = material('acero', (.4, .42, .45), .4, .6)
    for x in (-21, 21):
        caja((x, 33, 17), (.7, .7, 34), acero); caja((x, 32.6, 27), (8, .5, 4), oscuro)
        for i in range(6):
            for k in range(3): caja((x - 3.1 + i * 1.24, 32.3, 25.8 + k * 1.2), (.9, .05, .8), lampara)
    for x in (-10, 10): foco(x, 10, 26, (x * .2, -4, 0), 26000, 50, False)

# ---- Cielo ----
w = bpy.data.worlds.new('mundo'); esc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
if T['techo']:
    bg.inputs[0].default_value = (*T['cielo'], 1); bg.inputs[1].default_value = .35
else:
    tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color = (*T['cielo'], 1); r.color_ramp.elements[0].position = .02; r.color_ramp.elements[1].color = (*T['cielo2'], 1); r.color_ramp.elements[1].position = .5
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.6, 1.6, 6); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 9
    r2 = nt.nodes.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = .52; r2.color_ramp.elements[1].position = .74
    mx = nt.nodes.new('ShaderNodeMixRGB'); mx.inputs[2].default_value = (1, .72, .6, 1) if tema == 'atardecer' else (1, 1, 1, 1)
    nt.links.new(tc.outputs['Generated'], sx.inputs[0]); nt.links.new(sx.outputs['Z'], r.inputs['Fac']); nt.links.new(tc.outputs['Generated'], mp.inputs['Vector']); nt.links.new(mp.outputs[0], n.inputs['Vector'])
    nt.links.new(n.outputs['Fac'], r2.inputs['Fac']); nt.links.new(r2.outputs['Color'], mx.inputs[0]); nt.links.new(r.outputs['Color'], mx.inputs[1]); nt.links.new(mx.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .75

# ---- Cámara con poca profundidad de campo: la grada queda desenfocada ----
c = bpy.data.cameras.new('cam'); c.sensor_fit = 'VERTICAL'; c.sensor_height = 24; c.lens = CAM['f'] * 24
c.dof.use_dof = True; c.dof.focus_distance = 13.5; c.dof.aperture_fstop = .11
o = bpy.data.objects.new('cam', c); o.location = (0, CAM['y'], CAM['z']); o.rotation_euler = (math.radians(90 - CAM['cabeceo']), 0, 0); col.objects.link(o); esc.camera = o

r = esc.render; r.engine = 'CYCLES'; r.resolution_x = ancho; r.resolution_y = round(ancho * 9 / 16); r.filepath = salida; r.image_settings.file_format = 'PNG'
k = esc.cycles; k.samples = muestras; k.use_denoising = True; k.denoiser = 'OPENIMAGEDENOISE'; k.max_bounces = 6; k.transparent_max_bounces = 24; k.sample_clamp_indirect = 5; k.use_adaptive_sampling = True
esc.view_settings.view_transform = 'AgX'; esc.view_settings.look = 'AgX - Medium High Contrast'; esc.view_settings.exposure = .1 if T['techo'] else -.1
bpy.ops.render.render(write_still=True)
