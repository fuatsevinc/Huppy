# "Kar kızağı" oyununun simgesini üretir: kızakla kayan maskot. Kullanım: python3 tools/kizak/yap.py. Gerekenler: pip install numpy pillow bpy
# Yamaç, kızak ve kayalar oyunun kendi kodundadır (src/engine/sled3d.js); kar, çam ve ufuk Robot koşusu'nun resimleridir (public/dag).
import math, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'sprites'
sys.path[:0] = [str(HERE.parent / 'yaban')]
def icon(path):
    import bpy
    from mathutils import Vector
    from kit import fresh, sun, sky, area, camera, render, plain, sphere
    s = fresh(900, 900, 96, True, .1); sky((.55, .72, 1), .9); sun((.55, .62, -.55), 4.2, (1, .90, .74), 3); area((2, -8, 4), (0, 0, 0), 260, 6, (.9, .94, 1))
    white, dark, teal, glow, red, steel, navy = plain((.88, .89, .90), .3, Coat_Weight=.5), plain((.01, .01, .02), .1, Coat_Weight=1.), plain((.02, .55, .60), .25), plain((.1, .9, 1), .3, Emission_Color=(.1, .85, 1, 1), Emission_Strength=2.2), plain((.70, .01, .01), .25, Coat_Weight=1.), plain((.35, .38, .43), .25, Metallic=.9), plain((.03, .025, .13), .4)
    ball = plain((.85, .16, .015), .5)
    P = lambda x, z, y=0: (x * .97 - z * .22 - .25, y, x * .22 + z * .97)   # bütün robot geriye yatıktır
    def rod(a, b, r, m, r2=None):
        a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r, radius2=r if r2 is None else r2, depth=(b - a).length, location=(a + b) / 2); o = bpy.context.object; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); bpy.ops.object.shade_smooth()
    sphere(P(.02, 0), .40, white, (.95, .85, 1.1)); sphere(P(.02, -.34), .33, navy, (1, .85, .6)); sphere(P(.04, .82), .56, white, (1, .92, .88)); sphere(P(.13, .82, -.24), .44, dark, (1, .66, .74)); sphere(P(.04, 1.42), .08, teal)
    for k in (1, -1): sphere(P(.13 + k * .16, .86, -.54), .07, glow, (.8, .4, 1.3)); sphere(P(.04 + k * .55, .82), .13, teal, (.55, 1, 1))
    # Bir kol havada, öbürü ipte; bacaklar öne uzanır. Kızak robotla aynı eğimdedir.
    rod(P(-.32, .20), P(-.80, .86, -.1), .09, white); sphere(P(-.84, .92, -.1), .14, teal); rod(P(.30, .20, -.2), P(.92, .10, -.42), .09, white); sphere(P(.98, .10, -.44), .14, teal)
    for y in (-.2, .2): rod(P(.10, -.48, y), P(.92, -.52, y), .13, white); sphere(P(1.04, -.44, y), .17, teal, (1, 1.1, 1.3))
    wood = plain((.55, .25, .07), .5)
    for y in (-.42, -.14, .14, .42): rod(P(-1.25, -.76, y), P(1.32, -.76, y), .115, red)
    for y in (-.46, .46):
        L = [(-1.35, -1.16), (1.25, -1.16), (1.55, -1.08), (1.74, -.88), (1.78, -.62), (1.62, -.44), (1.42, -.50)]
        for a, b in zip(L, L[1:]): rod(P(*a, y), P(*b, y), .075, steel); sphere(P(*b, y), .075, steel)
        for x in (-.9, 0, .9): rod(P(x, -1.14, y), P(x, -.8, y), .06, wood)
    snow = plain((.86, .92, 1), .8)
    for x, z, r in ((-1.5, -1.22, .24), (-1.78, -1.06, .17), (-1.98, -1.28, .13), (-1.30, -1.36, .16), (-2.0, -.84, .08)): sphere(P(x, z), r, snow)
    camera((0, -12, .5), (.2, 0, .1), 20); render(path)
if __name__ == '__main__':
    if sys.argv[1:2] == ['--simge']: icon(sys.argv[2]); sys.exit()
    p = Path(tempfile.gettempdir()) / 'kizakci.png'; subprocess.run([sys.executable, __file__, '--simge', str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()); k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); k.resize((512, 512), Image.LANCZOS).save(OUT / 'kizakci.webp', quality=86, method=6); print('simge')
