# "Robot bovling" oyununun parlak yol dokusunu ve simgesini üretir (src/engine/bowling3d.js). Kullanım: python3 tools/bovling/yap.py [yol] [simge]. Gerekenler: pip install numpy scipy pillow, simge için ayrıca bpy
# Doku kodla üretilir, uçları birbirini tutar; dışarıdan resim alınmaz. Labutlar, salon ve top oyunun kendi kodundadır.
import math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'sprites'
YER = OUT.parent / 'bovling'
sys.path[:0] = [str(HERE.parent / 'yaban')]
N = 1024
def fbm(seed, slope=1.9, low=2, sx=1, sy=1):
    r = np.random.default_rng(seed); fx, fy = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N); f = np.hypot(fx * sx, fy * sy); a = np.where(f < low, 0, 1 / np.maximum(f, 1) ** slope); n = np.fft.ifft2(np.fft.fft2(r.normal(size=(N, N))) * a).real; return (n - n.mean()) / n.std()
def save(n, rgb, q=84): Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).save(YER / f'{n}.webp', quality=q, method=6); print(n, flush=True)
# Damar: uzun lifler, yer yer halkalanan koyu çizgiler. off her tahtada damarı kaydırır.
def grain(off, seed=1): y, x = np.mgrid[:N, :N]; w, f, l = (np.roll(fbm(s, p, lo, 9, 1), off, (0, 1)) for s, p, lo in ((seed, 1.9, 2), (seed + 1, .7, 40), (seed + 2, 1.7, 3))); return .5 + .5 * np.sin(w * 5.5 + l), f
# Yol: boyuna dizilmiş yirmi ince akçaağaç tahta, tahtaların uçları şaşırtmalı.
def yol():
    y, x = np.mgrid[:N, :N]; R = np.random.default_rng(11); rgb = np.zeros((N, N, 3)); n = 20; packs = [tuple(q.T for q in grain((int(R.integers(N)), int(R.integers(N))), 30 + 3 * k)) for k in range(3)]; col = np.minimum(x * n // N, n - 1)
    for c in range(n):
        cut = int(R.integers(N)); half = N // 2 + int(R.integers(-90, 90)); Y = (y - cut) % N
        for a, b in ((0, half), (half, N)):
            m = (col == c) & (Y >= a) & (Y < b); g, f = packs[R.integers(3)]; g, f = (np.roll(q, (int(R.integers(N)), int(R.integers(N))), (0, 1)) for q in (g, f)); base = np.array((.90, .66, .39)) * (1 + R.normal(0, .045)); k = base * (1 - .11 * g[..., None] * np.array((.7, 1, 1.3))) + .012 * f[..., None]; e = np.minimum(np.minimum(x - c * N / n, (c + 1) * N / n - 1 - x), np.minimum(Y - a, b - 1 - Y)); rgb[m] = (k * (.72 + .28 * np.clip(e / 2.2, 0, 1))[..., None])[m]
    save('yol', rgb)
DOKU = {'yol': yol}
def icon(path):
    import bpy
    from mathutils import Vector
    from kit import fresh, sun, sky, area, camera, render, plain, sphere
    s = fresh(900, 900, 96, True, .1); sky((.55, .72, 1), .9); sun((.55, .62, -.55), 4.2, (1, .90, .74), 3); area((2, -8, 4), (0, 0, 0), 260, 6, (.9, .94, 1))
    white, dark, teal, glow, red, steel, navy = plain((.88, .89, .90), .3, Coat_Weight=.5), plain((.01, .01, .02), .1, Coat_Weight=1.), plain((.02, .55, .60), .25), plain((.1, .9, 1), .3, Emission_Color=(.1, .85, 1, 1), Emission_Strength=2.2), plain((.70, .01, .01), .25, Coat_Weight=1.), plain((.35, .38, .43), .25, Metallic=.9), plain((.03, .025, .13), .4)
    pink = plain((.75, .01, .13), .22, Coat_Weight=1.)
    P = lambda x, z, y=0: (x * .90 + z * .43, y, -x * .43 + z * .90)   # bütün robot ileri yatıktır
    def rod(a, b, r, m, r2=None):
        a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r, radius2=r if r2 is None else r2, depth=(b - a).length, location=(a + b) / 2); o = bpy.context.object; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); bpy.ops.object.shade_smooth()
    sphere(P(.02, 0), .40, white, (.95, .85, 1.1)); sphere(P(.02, -.34), .33, navy, (1, .85, .6)); sphere(P(.04, .82), .56, white, (1, .92, .88)); sphere(P(.13, .82, -.24), .44, dark, (1, .66, .74)); sphere(P(.04, 1.42), .08, teal)
    for k in (1, -1): sphere(P(.13 + k * .16, .86, -.54), .07, glow, (.8, .4, 1.3)); sphere(P(.04 + k * .55, .82), .13, teal, (.55, 1, 1))
    # Sol el havada, sağ kol topu kucaklar; yanda iki labut.
    rod(P(-.30, .22, -.2), P(-.66, .70, -.3), .09, white); sphere(P(-.70, .78, -.3), .14, teal); rod(P(.30, .22, -.1), P(.58, -.08, -.45), .09, white)
    for x, a in ((-.17, -.10), (.17, .12)): rod(P(x, -.48), P(x + a, -.98, -.05), .12, white); sphere(P(x + a * 1.2, -1.04, -.12), .17, teal, (1.1, 1.4, .75))
    sphere(P(.60, -.30, -.62), .42, pink)
    for a, c in ((-.10, .02), (.06, .06), (-.04, .18)): sphere(P(.50 + a, -.18 + c, -1.02), .045, dark)
    def pin(x, z, lean, k):
        g = [(0, .22), (.08, .25), (.32, .34), (.52, .33), (.80, .17), (.92, .15), (1.08, .20), (1.20, .185), (1.30, .09), (1.32, 0)]; c, d = math.cos(lean), math.sin(lean); v, f, S = [], [], 48
        for h, r in g:
            for i in range(S): t = i / S * math.tau; X, Y, Z = r * math.cos(t), r * math.sin(t), h; v.append((x + k * (X * c + Z * d), .55 + k * Y, z + k * (-X * d + Z * c)))
        for j in range(len(g) - 1):
            for i in range(S): f.append((j * S + i, j * S + (i + 1) % S, (j + 1) * S + (i + 1) % S, (j + 1) * S + i))
        m = bpy.data.meshes.new('l'); m.from_pydata(v, [], f); m.materials.append(white); m.materials.append(red); o = bpy.data.objects.new('l', m); s.collection.objects.link(o)
        for q in m.polygons: q.use_smooth = True; q.material_index = 1 if q.index // S in (4,) else 0
        u = o.modifiers.new('s', 'SUBSURF'); u.levels = u.render_levels = 2
    pin(-1.02, -1.15, -.28, 1.05); pin(-.62, -1.35, .10, 1.05)
    camera((0, -12, .5), (-.1, 0, -.05), 21); render(path)
if __name__ == '__main__':
    if sys.argv[1:2] == ['--simge']: icon(sys.argv[2]); sys.exit()
    YER.mkdir(parents=True, exist_ok=True)
    for n in sys.argv[1:]:
        if n in DOKU: DOKU[n]()
    if sys.argv[1:] and 'simge' not in sys.argv: sys.exit()
    if not sys.argv[1:]: [f() for f in DOKU.values()]
    p = Path(tempfile.gettempdir()) / 'bovlingci.png'; subprocess.run([sys.executable, __file__, '--simge', str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()); k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); k.resize((512, 512), Image.LANCZOS).save(OUT / 'bovlingci.webp', quality=86, method=6); print('simge')
