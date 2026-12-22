# Mide el margen transparente de las imágenes de los Pokémon para apoyar sus pies en el suelo de Combates.
# Guarda combates-medidas.js: por archivo, [ancho, alto, izquierda, arriba, derecha, abajo] del dibujo (unión de todos los fotogramas).
# Uso: python medidas.py [pokeapi|showdown]    (pip install pillow). Las de Showdown son las que usa la página.
import json, re, sys, io, os, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageSequence
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
fuente = sys.argv[1] if len(sys.argv) > 1 else 'showdown'
J = json.load(open(R + '/combates/juego.json', encoding='utf8'))
IMG = json.loads(re.search(r'window\.IMG=(\{.*\})', open(R + '/juego/imagenes.js', encoding='utf8').read()).group(1))['p']
ids = list(dict.fromkeys([*J['formas'], *IMG]))
# Nombre de archivo de Showdown de las formas que no están en imagenes.js: igual que archivoSD() en combates-ui.js.
def archivo(i):
    base, *resto = re.sub(r'[^a-z0-9-]', '', i.lower()).split('-')
    return base + ('-' + ''.join(resto) if resto else '')
PA = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/'
SD = 'https://play.pokemonshowdown.com/sprites/'
def baja(u):
    p = subprocess.run(['curl', '-sf', '-m', '40', '--retry', '2', u], capture_output=True)
    return p.stdout if p.returncode == 0 else None
def mide(b):
    im = Image.open(io.BytesIO(b)); W, H = im.size; c = None
    for f in ImageSequence.Iterator(im):
        q = f.convert('RGBA').getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()
        if q: c = q if c is None else (min(c[0], q[0]), min(c[1], q[1]), max(c[2], q[2]), max(c[3], q[3]))
    return [W, H, *(c or (0, 0, W, H))]
def uno(t):
    clave, urls = t
    for u in urls:
        b = baja(u)
        if b:
            try: return clave, mide(b)
            except Exception as e: print(clave, e, file=sys.stderr)
    return clave, None
tareas = {}
for i in ids:
    a, n, fija = ((IMG.get(i) or [archivo(i), 0]) + [0, 0])[:3]
    if not fija:
        for cl, sd, pa in (('f', 'ani/', 'other/showdown/'), ('b', 'ani-back/', 'other/showdown/back/')):
            tareas[cl + a] = [SD + sd + a + '.gif'] if fuente == 'showdown' else ([PA + pa + str(n) + '.gif'] if n else [])
    else:
        # Sin GIF: de espaldas se usa la imagen fija de PokeAPI (p) o la de Showdown (k).
        tareas['p' + str(n)] = [PA + 'back/' + str(n) + '.png']
        tareas['k' + a] = [SD + 'gen5-back/' + a + '.png']
    if n: tareas['h' + str(n)] = [PA + 'other/home/' + str(n) + '.png']
with ThreadPoolExecutor(12) as ex: res = dict(ex.map(uno, tareas.items()))
falta = sorted(k for k, v in res.items() if not v)
ok = {k: v for k, v in sorted(res.items()) if v}
open(R + '/combates-medidas.js', 'w', encoding='utf8').write('// Generado con scripts/medidas.py. No editar a mano.\nwindow.MEDIDAS=' + json.dumps(ok, separators=(',', ':')) + '\n')
print(len(ok), 'medidas,', len(falta), 'sin imagen:', ' '.join(falta[:80]))
