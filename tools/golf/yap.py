# "Mini golf" oyununun simgesini üretir: elinde golf sopası, önünde top ve bayrak duran maskot. Kullanım: python3 tools/golf/yap.py. Gerekenler: pip install numpy pillow bpy
# Sahalar, yel değirmeni ve top oyunun kendi kodundadır (src/engine/golf3d.js); gökyüzü ve ağaçlar Robot rallisi'nin resimleridir (public/ralli).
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
    # İki kol önde sopayı tutar; sopa sağ alttaki topa iner, arkada bayraklı delik.
    H = P(.34, .02, -.62)
    for k in (1, -1): rod(P(k * .36, .20, -.1), (H[0] + k * .03, H[1], H[2] + k * .05), .09, white); sphere((H[0] + k * .03, H[1], H[2] + k * .06), .13, teal)
    for x, a in ((-.17, -.10), (.17, .12)): rod(P(x, -.48), P(x + a, -.98, -.05), .12, white); sphere(P(x + a * 1.2, -1.04, -.12), .17, teal, (1.1, 1.4, .75))
    rod((H[0] - .10, H[1], H[2] + .26), (H[0] + .08, H[1], H[2] - .20), .055, dark); rod(H, (.98, -.75, -1.18), .032, steel); rod((.86, -.75, -1.20), (1.16, -.75, -1.16), .085, red)
    sphere((1.42, -.80, -1.12), .20, plain((.9, .9, .9), .25, Coat_Weight=1.)); rod((1.45, .8, -1.2), (1.45, .8, .95), .035, plain((.88, .88, .88), .3))
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=.42, radius2=.42, depth=.05, location=(1.45 + .24, .8, .68), rotation=(math.pi / 2, math.pi / 2, 0)); bpy.context.object.data.materials.append(red)
    camera((0, -12, .5), (.35, 0, .22), 20); render(path)
if __name__ == '__main__':
    if sys.argv[1:2] == ['--simge']: icon(sys.argv[2]); sys.exit()
    p = Path(tempfile.gettempdir()) / 'golfcu.png'; subprocess.run([sys.executable, __file__, '--simge', str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()); k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); k.resize((512, 512), Image.LANCZOS).save(OUT / 'golfcu.webp', quality=86, method=6); print('simge')
