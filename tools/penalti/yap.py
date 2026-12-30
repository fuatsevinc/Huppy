# "Penaltı ustası" oyununun simgesini üretir: topa vuran maskot ve arkasında kale. Kullanım: python3 tools/penalti/yap.py. Gerekenler: pip install numpy pillow bpy
# Stadyum, kale ve top oyunun kendi kodundadır (src/engine/penalty3d.js); gökyüzü Robot rallisi'nin resmidir (public/ralli).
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
    # Kollar açık, sağ bacak topa savrulur; arkada kale direkleri ve file.
    rod(P(-.32, .20), P(-.98, .34, -.25), .09, white); sphere(P(-1.02, .36, -.27), .14, teal); rod(P(.34, .20, -.1), P(.86, -.10, -.5), .09, white); sphere(P(.90, -.12, -.52), .14, teal)
    rod(P(-.14, -.48), P(-.10, -1.05, 0), .12, white); sphere(P(-.06, -1.12, -.06), .17, teal, (1.4, 1.1, .75)); rod(P(.16, -.46), P(.80, -.86, -.35), .12, white); sphere(P(.90, -.88, -.38), .17, teal, (1.4, 1.1, .85))
    C = Vector((1.42, -.55, -.62)); sphere(C, .36, plain((.9, .9, .9), .3, Coat_Weight=.8)); f = (1 + 5 ** .5) / 2
    for v in [q for a in (-1, 1) for b in (-f, f) for q in ((0, a, b), (a, b, 0), (b, 0, a))]:
        n = Vector(v).normalized(); bpy.ops.mesh.primitive_circle_add(vertices=5, radius=.125, fill_type='NGON', location=C + n * .357); o = bpy.context.object; o.rotation_euler = n.to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(dark)
    post = plain((.9, .9, .9), .25, Coat_Weight=.8)
    for a, b in (((-1.35, 1.2, -1.2), (-1.35, 1.2, 1.35)), ((1.75, 1.2, -1.2), (1.75, 1.2, 1.35)), ((-1.35, 1.2, 1.35), (1.75, 1.2, 1.35))): rod(a, b, .07, post)
    for i in range(1, 12): rod((-1.35 + i * .258, 1.35, -1.2), (-1.35 + i * .258, 1.35, 1.33), .012, post)
    for i in range(1, 10): rod((-1.33, 1.35, -1.2 + i * .255), (1.73, 1.35, -1.2 + i * .255), .012, post)
    camera((0, -12, .5), (.2, 0, .1), 20); render(path)
if __name__ == '__main__':
    if sys.argv[1:2] == ['--simge']: icon(sys.argv[2]); sys.exit()
    p = Path(tempfile.gettempdir()) / 'penaltici.png'; subprocess.run([sys.executable, __file__, '--simge', str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()); k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); k.resize((512, 512), Image.LANCZOS).save(OUT / 'penaltici.webp', quality=86, method=6); print('simge')
