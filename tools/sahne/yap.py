# "Ritim zıplayışı" oyununun simgesini üretir. Kullanım: python3 tools/sahne/yap.py. Gerekenler: pip install pillow bpy
# Sahne, şehir, kalabalık ve engeller oyunun kendi kodundadır (src/engine/rhythm3d.js); metal dokusu tools/tesis ile üretilir.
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
    white, dark, teal, glow, red, steel, navy = plain((.88, .89, .90), .3, Coat_Weight=.5), plain((.01, .01, .02), .1, Coat_Weight=1.), plain((.02, .55, .60), .25), plain((.1, .9, 1), .3, Emission_Color=(.1, .85, 1, 1), Emission_Strength=2.2), plain((.95, .10, .03), .25, Coat_Weight=1.), plain((.35, .38, .43), .25, Metallic=.9), plain((.03, .025, .13), .4)
    gold, pink = plain((1, .55, .03), .25, Coat_Weight=1., Emission_Color=(1, .5, .03, 1), Emission_Strength=.4), plain((1, .10, .38), .25, Coat_Weight=1., Emission_Color=(1, .1, .4, 1), Emission_Strength=.4)
    P = lambda x, z, y=0: (x * .90 + z * .43, y, -x * .43 + z * .90)   # bütün robot ileri yatıktır
    def rod(a, b, r, m, r2=None):
        a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r, radius2=r if r2 is None else r2, depth=(b - a).length, location=(a + b) / 2); o = bpy.context.object; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); bpy.ops.object.shade_smooth()
    sphere(P(.02, 0), .40, white, (.95, .85, 1.1)); sphere(P(.02, -.34), .33, navy, (1, .85, .6)); sphere(P(.04, .82), .56, white, (1, .92, .88)); sphere(P(.13, .82, -.24), .44, dark, (1, .66, .74)); sphere(P(.04, 1.42), .08, teal)
    for k in (1, -1): sphere(P(.13 + k * .16, .86, -.54), .07, glow, (.8, .4, 1.3)); sphere(P(.04 + k * .55, .82), .13, teal, (.55, 1, 1))
    # Kulaklık, takla atan bacaklar ve iki nota.
    bpy.ops.mesh.primitive_torus_add(major_segments=80, minor_segments=20, major_radius=.66, minor_radius=.07, location=P(.04, .86), rotation=(math.pi / 2, .44, 0)); bpy.context.object.data.materials.append(red); bpy.ops.object.shade_smooth()
    for k in (1, -1): sphere(P(.04 + k * .60, .80, -.06), .22, red, (.62, 1, 1.15)); sphere(P(.04 + k * .69, .80, -.08), .14, gold, (.5, 1, 1.1))
    rod(P(-.30, .20, -.2), P(-.78, .52, -.3), .09, white); sphere(P(-.84, .56, -.3), .14, teal); rod(P(.32, .20, -.2), P(.82, .44, -.3), .09, white); sphere(P(.88, .47, -.3), .14, teal)
    for x, a in ((-.12, -.42), (.20, .40)): rod(P(x, -.5), P(x + a, -.86), .12, white); sphere(P(x + a * 1.2, -.92), .17, teal, (1.3, 1, .75))
    for x, z, m in ((-1.32, 1.05, gold), (1.38, 1.0, pink)): sphere((x, -.2, z), .17, m, (1.25, .7, .9)); rod((x + .17, -.2, z + .03), (x + .17, -.2, z + .70), .045, m); rod((x + .17, -.2, z + .68), (x + .46, -.2, z + .46), .06, m)
    camera((0, -12, .5), (0, 0, .2), 19); render(path)
if __name__ == '__main__':
    if sys.argv[1:2] == ['--simge']: icon(sys.argv[2]); sys.exit()
    p = Path(tempfile.gettempdir()) / 'ritimci.png'; subprocess.run([sys.executable, __file__, '--simge', str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()); k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); k.resize((512, 512), Image.LANCZOS).save(OUT / 'ritimci.webp', quality=86, method=6); print('simge')
