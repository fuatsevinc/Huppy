# "Roket çantası" oyununun metal ve kum dokularını, simgesini üretir (src/engine/jetpack3d.js). Kullanım: python3 tools/tesis/yap.py [metal] [kum] [simge]. Gerekenler: pip install numpy scipy pillow, simge için ayrıca bpy
# Dokular kodla üretilir, kenarları birbirini tutar; dışarıdan resim alınmaz. -n: yüzeyin eğimi. Koridor, deniz dibi, mercanlar ve balıklar oyunun kendi kodundadır.
import math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'tesis'
sys.path[:0] = [str(HERE.parent / 'yaban')]
N = 1024
def fbm(seed, slope=1.9, low=2, sx=1, sy=1):
    r = np.random.default_rng(seed); fx, fy = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N); f = np.hypot(fx * sx, fy * sy); a = np.where(f < low, 0, 1 / np.maximum(f, 1) ** slope); n = np.fft.ifft2(np.fft.fft2(r.normal(size=(N, N))) * a).real; return (n - n.mean()) / n.std()
def save(n, rgb, q=84): Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).save(OUT / f'{n}.webp', quality=q, method=6); print(n, flush=True)
def normal(h, k): dx, dy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; v = np.stack([-dx, dy, np.ones_like(h)], -1); return v / np.linalg.norm(v, axis=-1, keepdims=True) * .5 + .5
def metal():
    # Bir döşeme dört levhadır: aralarında ince yarık, köşelerinde perçin; boyada hafif kir ve çizik.
    y, x = np.mgrid[:N, :N].astype(float); H = np.zeros((N, N)); tone = np.zeros((N, N)); dirt = np.zeros((N, N)); R = np.random.default_rng(4)
    for x0, y0, w, h in ((0, 0, 640, 512), (640, 0, 384, 512), (0, 512, 384, 512), (384, 512, 640, 512)):
        m = (x >= x0) & (x < x0 + w) & (y >= y0) & (y < y0 + h); e = np.minimum(np.minimum(x - x0, x0 + w - 1 - x), np.minimum(y - y0, y0 + h - 1 - y)); H[m] = np.clip(e / 5, 0, 1)[m]; tone[m] = R.normal(0, .02); dirt[m] = np.exp(-np.maximum(e, 0) / 26)[m]
        for i in range(max(2, w // 170)):
            for cy in (y0 + 26, y0 + h - 26): cx = x0 + 26 + (w - 52) * i / (max(2, w // 170) - 1); d = np.hypot(x - cx, y - cy); H += .8 * np.sqrt(np.clip(1 - (d / 8) ** 2, 0, 1)); dirt += .5 * np.exp(-((d - 9) / 3) ** 2)
    a, b, s = fbm(11), fbm(12, 1.1, 12), fbm(13, .9, 30, 6, 1); g = .80 + tone + .022 * a + .014 * b + .012 * s - .13 * np.clip(dirt * (.6 + .4 * a), 0, 1) - .35 * (1 - np.clip(H, 0, 1)); save('metal', g[..., None] * np.array((1.0, 1.0, 1.0))); save('metal-n', normal(gaussian_filter(H * 1.6 + .02 * b + .015 * s, 1.0, mode='wrap'), 1.7))
def sand():
    y, x = np.mgrid[:N, :N] / N * math.tau; w = fbm(21, 2.2); r = np.sin(y * 13 + 1.5 * w + .5 * np.sin(x * 2)); f, b = fbm(22, .6, 60), fbm(23, 1.8); save('kum', (.74 + .05 * r + .045 * f + .035 * b)[..., None] * np.array((1.05, .98, .84))); save('kum-n', normal(gaussian_filter(.9 * r + .30 * f + .5 * b, 1.1, mode='wrap'), 2.2))
def icon(path):
    import bpy
    from mathutils import Vector
    from kit import fresh, sun, sky, area, camera, render, plain, sphere
    s = fresh(900, 900, 96, True, .1); sky((.55, .72, 1), .9); sun((.55, .62, -.55), 4.2, (1, .90, .74), 3); area((2, -8, 4), (0, 0, 0), 260, 6, (.9, .94, 1))
    white, dark, teal, glow, red, steel, navy = plain((.88, .89, .90), .3, Coat_Weight=.5), plain((.01, .01, .02), .1, Coat_Weight=1.), plain((.02, .55, .60), .25), plain((.1, .9, 1), .3, Emission_Color=(.1, .85, 1, 1), Emission_Strength=2.2), plain((.95, .10, .03), .25, Coat_Weight=1.), plain((.35, .38, .43), .25, Metallic=.9), plain((.03, .025, .13), .4)
    fire = [plain(c, .5, Emission_Color=(*c, 1), Emission_Strength=k) for c, k in (((1, .22, .01), 1.6), ((1, .55, .03), 2.2), ((1, .92, .55), 3))]
    P = lambda x, z, y=0: (x * .90 + z * .43, y, -x * .43 + z * .90)   # bütün robot ileri yatıktır
    def rod(a, b, r, m, r2=None):
        a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r, radius2=r if r2 is None else r2, depth=(b - a).length, location=(a + b) / 2); o = bpy.context.object; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); bpy.ops.object.shade_smooth()
    sphere(P(.02, 0), .40, white, (.95, .85, 1.1)); sphere(P(.02, -.34), .33, navy, (1, .85, .6)); sphere(P(.04, .82), .56, white, (1, .92, .88)); sphere(P(.13, .82, -.24), .44, dark, (1, .66, .74)); sphere(P(.04, 1.42), .08, teal)
    for k in (1, -1): sphere(P(.13 + k * .16, .86, -.54), .07, glow, (.8, .4, 1.3)); sphere(P(.04 + k * .55, .82), .13, teal, (.55, 1, 1))
    for x, y in ((-.62, -.12), (-.50, .34)):
        rod(P(x, -.34, y), P(x, .42, y), .23, red); sphere(P(x, .42, y), .23, white, (1, 1, 1.3)); rod(P(x, -.02, y), P(x, .16, y), .242, white); rod(P(x, -.62, y), P(x, -.34, y), .25, steel, .15)
        for i, (r, l) in enumerate(((.21, 1.15), (.15, .85), (.09, .55))): sphere(P(x, -.62, y - .05 * i), r, fire[i]); rod(P(x, -.62 - l, y - .05 * i), P(x, -.64, y - .05 * i), .01, fire[i], r)
    rod(P(.30, .20, -.2), P(.86, .30, -.3), .09, white); sphere(P(.92, .31, -.3), .14, teal)
    for x, a in ((-.10, -.12), (.18, .16)): rod(P(x, -.5), P(x + a, -.98), .12, white); sphere(P(x + a + .05, -1.02), .17, teal, (1.3, 1, .75))
    camera((0, -12, .5), (0, 0, 0), 19); render(path)
if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    if sys.argv[1:2] == ['--simge']: icon(sys.argv[2]); sys.exit()
    for n in sys.argv[1:] or ['metal', 'kum', 'simge']:
        if n != 'simge': {'metal': metal, 'kum': sand}[n](); continue
        p = Path(tempfile.gettempdir()) / 'roketli.png'; subprocess.run([sys.executable, __file__, '--simge', str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()); k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); k.resize((512, 512), Image.LANCZOS).save(OUT.parent / 'sprites' / 'roketli.webp', quality=86, method=6); print('simge')
