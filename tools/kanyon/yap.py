# "Kancalı robot" oyununun tüf kaya dokularını ve simgesini üretir (src/engine/swing3d.js). Kullanım: python3 tools/kanyon/yap.py [tuf] [simge]. Gerekenler: pip install numpy scipy pillow, simge için ayrıca bpy
# Dokular kodla üretilir, kenarları birbirini tutar; dışarıdan resim alınmaz. tuf: yatay katmanlı yumuşak kaya, tuf-n: yüzeyin eğimi. Peribacaları ve yamaçların biçimi oyunun kendi kodundadır.
import math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'kanyon'
sys.path[:0] = [str(HERE.parent / 'yaban')]
N = 1024
def fbm(seed, slope=1.9, low=2, sx=1, sy=1):
    r = np.random.default_rng(seed); fx, fy = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N); f = np.hypot(fx * sx, fy * sy); a = np.where(f < low, 0, 1 / np.maximum(f, 1) ** slope); n = np.fft.ifft2(np.fft.fft2(r.normal(size=(N, N))) * a).real; return (n - n.mean()) / n.std()
def save(n, rgb, q=84): Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).save(OUT / f'{n}.webp', quality=q, method=6); print(n, flush=True)
def tuff():
    # Katmanlar enine uzar, yağmur olukları aşağı akar, küçük gözenekler ve çakıllar serpilir.
    beds, run, big, fine = fbm(1, 1.5, 3, 7, 1), fbm(2, 1.7, 3, 1, 5), fbm(3, 2.1), fbm(4, 1.0, 20); spots = fbm(5, .6, 40); holes = np.clip(gaussian_filter(spots, 1.6, mode='wrap') * 3.2 - 2.1, 0, 1); bits = np.clip(gaussian_filter(-spots, 1.3, mode='wrap') * 3.0 - 2.2, 0, 1)
    H = .55 * beds + .42 * run + .45 * big + .16 * fine - 1.3 * holes + .8 * bits; g = .72 + .075 * beds + .05 * run + .05 * big + .035 * fine - .34 * holes + .10 * bits - .10 * np.clip(-H - .6, 0, 1); warm = .5 + .5 * np.tanh(big + .6 * beds)
    save('tuf', g[..., None] * (np.array((1.02, .97, .90)) * (1 - warm[..., None]) + np.array((1.06, .93, .82)) * warm[..., None])); h = gaussian_filter(H, .9, mode='wrap'); dx, dy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 2.1, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 2.1; v = np.stack([-dx, dy, np.ones_like(h)], -1); save('tuf-n', v / np.linalg.norm(v, axis=-1, keepdims=True) * .5 + .5)
def icon(path):
    import bpy
    from mathutils import Vector
    from kit import fresh, sun, sky, area, camera, render, plain, sphere
    s = fresh(900, 900, 96, True, .1); sky((.55, .72, 1), .9); sun((.55, .62, -.55), 4.2, (1, .90, .74), 3); area((2, -8, 4), (0, 0, 0), 260, 6, (.9, .94, 1))
    white, dark, teal, glow, rope, gold, navy = plain((.88, .89, .90), .3, Coat_Weight=.5), plain((.01, .01, .02), .1, Coat_Weight=1.), plain((.02, .55, .60), .25), plain((.1, .9, 1), .3, Emission_Color=(.1, .85, 1, 1), Emission_Strength=2.2), plain((.62, .40, .18), .8), plain((.95, .55, .05), .25), plain((.03, .025, .13), .4)
    def rod(a, b, r, m):
        a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r, depth=(b - a).length, location=(a + b) / 2); o = bpy.context.object; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); bpy.ops.object.shade_smooth()
    def ring(c, R, r, m): bpy.ops.mesh.primitive_torus_add(major_segments=80, minor_segments=24, major_radius=R, minor_radius=r, location=c, rotation=(math.pi / 2, 0, .25)); bpy.context.object.data.materials.append(m); bpy.ops.object.shade_smooth()
    top, hand = (-1.15, 0, 1.75), (-.42, -.15, .72); ring(top, .52, .13, teal); n = 9
    for i in range(n): a, b = [tuple(top[k] + (hand[k] - top[k]) * t - (0, .06, .42 * (1 - t))[k] for k in range(3)) for t in (i / n, (i + 1.15) / n)]; rod(a, b, .085, rope if i % 2 else gold)
    P = lambda x, z, y=0: (x * .86 + z * .5 + .12, y - .1, -x * .5 + z * .86 - .55)   # robotun gövdesi iple aynı yöne yatıktır
    sphere(P(0, 0), .36, white, (.95, .85, 1.1)); sphere(P(0, -.30), .30, navy, (1, .85, .6)); sphere(P(0, .74), .50, white, (1, .92, .88)); sphere(P(0, .74, -.23), .40, dark, (1, .66, .74)); sphere(P(0, 1.27), .07, teal)
    for k in (1, -1): sphere(P(k * .15, .77, -.485), .062, glow, (.8, .4, 1.3)); sphere(P(k * .50, .75), .12, teal, (.55, 1, 1))
    rod(P(-.32, .20), hand, .085, white); sphere(hand, .13, teal); rod(P(.30, .20), P(.86, .36), .085, white); sphere(P(.9, .38), .13, teal)
    for x, q in ((-.15, -.98), (.22, -.90)): rod(P(x * .9, -.35), P(x * 1.5, q), .10, white); sphere(P(x * 1.6, q - .06, -.05), .15, teal, (1.2, 1.3, .8))
    camera((-.4, -9, 1.2), (-.05, 0, .28), 27); render(path)
if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    if sys.argv[1:2] == ['--simge']: icon(sys.argv[2]); sys.exit()
    for n in sys.argv[1:] or ['tuf', 'simge']:
        if n == 'tuf': tuff(); continue
        p = Path(tempfile.gettempdir()) / 'kanca.png'; subprocess.run([sys.executable, __file__, '--simge', str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()); k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); k.resize((512, 512), Image.LANCZOS).save(OUT.parent / 'sprites' / 'kanca.webp', quality=86, method=6); print('simge')
