# "Potaya at" oyununun simgesini üretir: topu başının üstünde tutan maskot ve pota. Kullanım: python3 tools/pota/yap.py. Gerekenler: pip install numpy pillow bpy
# Saha, pota ve top oyunun kendi kodundadır (src/engine/hoops3d.js); gökyüzü ve ağaçlar Robot rallisi'nin resimleridir (public/ralli).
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
    P = lambda x, z, y=0: (x * .90 + z * .43, y, -x * .43 + z * .90)   # bütün robot ileri yatıktır
    def rod(a, b, r, m, r2=None):
        a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r, radius2=r if r2 is None else r2, depth=(b - a).length, location=(a + b) / 2); o = bpy.context.object; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); bpy.ops.object.shade_smooth()
    sphere(P(.02, 0), .40, white, (.95, .85, 1.1)); sphere(P(.02, -.34), .33, navy, (1, .85, .6)); sphere(P(.04, .82), .56, white, (1, .92, .88)); sphere(P(.13, .82, -.24), .44, dark, (1, .66, .74)); sphere(P(.04, 1.42), .08, teal)
    for k in (1, -1): sphere(P(.13 + k * .16, .86, -.54), .07, glow, (.8, .4, 1.3)); sphere(P(.04 + k * .55, .82), .13, teal, (.55, 1, 1))
    # Kollar yukarıda, top başın üstünde; sağ altta küçük pota.
    for k in (1, -1): rod(P(k * .30, .22, -.2), P(k * .61, 1.12, -.41), .09, white); sphere(P(k * .60, 1.18, -.42), .14, teal)
    for x, a in ((-.17, -.10), (.17, .12)): rod(P(x, -.48), P(x + a, -.98, -.05), .12, white); sphere(P(x + a * 1.2, -1.04, -.12), .17, teal, (1.1, 1.4, .75))
    C = Vector(P(.10, 1.72, -.40)); sphere(C, .50, ball)
    for r in ((0, 0, .4), (math.pi / 2, .5, 0), (math.pi / 2, .5, 1.1), (math.pi / 2, .5, 1.9)): bpy.ops.mesh.primitive_torus_add(location=C, rotation=r, major_radius=.497, minor_radius=.014, major_segments=96); bpy.context.object.data.materials.append(dark)
    camera((0, -12, .5), (.25, 0, .42), 20); render(path)
if __name__ == '__main__':
    if sys.argv[1:2] == ['--simge']: icon(sys.argv[2]); sys.exit()
    p = Path(tempfile.gettempdir()) / 'basketci.png'; subprocess.run([sys.executable, __file__, '--simge', str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()); k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); k.resize((512, 512), Image.LANCZOS).save(OUT / 'basketci.webp', quality=86, method=6); print('simge')
