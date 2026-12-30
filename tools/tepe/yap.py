# "Tepe uçuşu" oyununun simgesini üretir: kanatlarıyla süzülen maskot. Kullanım: python3 tools/tepe/yap.py. Gerekenler: pip install numpy pillow bpy
# Tepeler ve kanatlar oyunun kendi kodundadır (src/engine/soar3d.js); ağaçlar ve ufuk public/ralli, bulutlar public/ada resimleridir.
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
    P = lambda x, z, y=0: (x * .50 + z * .87 - .1, y, -x * .87 + z * .50)   # bütün robot öne yatıktır, başı sağdadır
    def rod(a, b, r, m, r2=None):
        a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r, radius2=r if r2 is None else r2, depth=(b - a).length, location=(a + b) / 2); o = bpy.context.object; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); bpy.ops.object.shade_smooth()
    sphere(P(.02, 0), .40, white, (.95, .85, 1.1)); sphere(P(.02, -.34), .33, navy, (1, .85, .6)); sphere(P(.04, .82), .56, white, (1, .92, .88)); sphere(P(.13, .82, -.24), .44, dark, (1, .66, .74)); sphere(P(.04, 1.42), .08, teal)
    for k in (1, -1): sphere(P(.13 + k * .16, .86, -.54), .07, glow, (.8, .4, 1.3)); sphere(P(.04 + k * .55, .82), .13, teal, (.55, 1, 1))
    # Kollar yana açık, bacaklar geride; sırtta iki bez kanat: turuncu, krem, turkuaz.
    rod(P(.10, .22, -.3), P(.34, .34, -1.0), .09, white); sphere(P(.36, .36, -1.06), .14, teal)
    for y in (-.16, .16): rod(P(.02, -.5, y), P(-.06, -1.25, y), .12, white); sphere(P(-.02, -1.34, y), .16, teal, (1.1, 1.1, 1.2))
    import bmesh
    for k, col in ((1, 0), (-1, 1)):
        for a, b, c in ((0, .5, (.85, .13, .012)), (.5, .74, (.88, .80, .62)), (.74, 1, (.012, .42, .38))):
            bm = bmesh.new(); R = []
            for i in range(9):
                u = a + (b - a) * i / 8; row = []
                for j in range(9):
                    v = j / 8; ch = 1.25 * (1 - .62 * u); q = P(-.36 - 2.0 * u - .16 * math.sin(v * math.pi), .62 - .55 * u * u - v * ch + k * .0, k * (.16 + .55 * u)); row.append(bm.verts.new(q))
                R.append(row)
            for i in range(8):
                for j in range(8): bm.faces.new((R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j]))
            me = bpy.data.meshes.new('kanat'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('kanat', me); s.collection.objects.link(o); m = o.modifiers.new('k', 'SOLIDIFY'); m.thickness = .04; me.materials.append(plain(c, .4, Coat_Weight=.5)); [setattr(f, 'use_smooth', True) for f in me.polygons]
    camera((0, -12, .5), (.2, 0, .1), 20); render(path)
if __name__ == '__main__':
    if sys.argv[1:2] == ['--simge']: icon(sys.argv[2]); sys.exit()
    p = Path(tempfile.gettempdir()) / 'suzulen.png'; subprocess.run([sys.executable, __file__, '--simge', str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()); k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); k.resize((512, 512), Image.LANCZOS).save(OUT / 'suzulen.webp', quality=86, method=6); print('simge')
