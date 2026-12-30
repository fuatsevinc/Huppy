# "Kutudan kutuya" oyununun parke, ahşap ve halı dokularını, simgesini üretir (src/engine/leap3d.js). Kullanım: python3 tools/oda/yap.py [parke] [ahsap] [hali] [simge]. Gerekenler: pip install numpy scipy pillow, simge için ayrıca bpy
# Dokular kodla üretilir, kenarları birbirini tutar; dışarıdan resim alınmaz. -n: yüzeyin eğimi. Oyuncaklar oyunun kendi kodundadır.
import math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'sprites'
ODA = OUT.parent / 'oda'
sys.path[:0] = [str(HERE.parent / 'yaban')]
N = 1024
def fbm(seed, slope=1.9, low=2, sx=1, sy=1):
    r = np.random.default_rng(seed); fx, fy = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N); f = np.hypot(fx * sx, fy * sy); a = np.where(f < low, 0, 1 / np.maximum(f, 1) ** slope); n = np.fft.ifft2(np.fft.fft2(r.normal(size=(N, N))) * a).real; return (n - n.mean()) / n.std()
def save(n, rgb, q=84): (lambda i: i.resize((512, 512), Image.LANCZOS) if n.startswith('hali') else i)(Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8))).save(ODA / f'{n}.webp', quality=q, method=6); print(n, flush=True)
def normal(h, k): dx, dy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; v = np.stack([-dx, dy, np.ones_like(h)], -1); return v / np.linalg.norm(v, axis=-1, keepdims=True) * .5 + .5
# Damar: uzun lifler, yer yer halkalanan koyu çizgiler. off her tahtada damarı kaydırır.
def grain(off, seed=1): y, x = np.mgrid[:N, :N]; w, f, l = (np.roll(fbm(s, p, lo, 9, 1), off, (0, 1)) for s, p, lo in ((seed, 1.9, 2), (seed + 1, .7, 40), (seed + 2, 1.7, 3))); return .5 + .5 * np.sin(w * 5.5 + l), f
def parke():
    y, x = np.mgrid[:N, :N]; R = np.random.default_rng(7); rgb = np.zeros((N, N, 3)); H = np.ones((N, N)); rows = 8; h = N // rows; packs = [grain((int(R.integers(N)), int(R.integers(N))), 30 + 3 * k) for k in range(3)]
    for r in range(rows):
        cut = sorted(int(v) for v in (R.integers(60, 400), R.integers(560, 960)))
        for a, b in ((cut[0], cut[1]), (cut[1], cut[0] + N)):
            X = (x - a) % N; m = (y // h == r) & (X < (b - a)); g, f = packs[R.integers(3)]; g, f = (np.roll(q, (int(R.integers(N)), int(R.integers(N))), (0, 1)) for q in (g, f)); t = R.normal(0, .055); base = np.array((.74, .47, .26)) * (1 + t) + np.array((.02, 0, -.02)) * R.normal(); c = base * (1 - .20 * g[..., None] * np.array((.8, 1, 1.15))) + .018 * f[..., None]; rgb[m] = c[m]; e = np.minimum(np.minimum(y % h, h - 1 - y % h), np.minimum(X, b - a - 1 - X)); H[m] = np.clip(e / 3.5, 0, 1)[m] - .05 * g[m]
    save('parke', rgb * (1 - .55 * (1 - np.clip(H + .1, 0, 1)))[..., None]); save('parke-n', normal(gaussian_filter(H, .9, mode='wrap'), 1.3))
def ahsap(): g, f = grain((0, 0), 50); save('ahsap', (.90 - .13 * g + .02 * f)[..., None] * np.array((1.0, .88, .70)) + g[..., None] * np.array((.02, 0, -.01)))
def hali(): y, x = np.mgrid[:N, :N] / N * math.tau; w, f = fbm(61, 1.2, 8), fbm(62, .5, 90); k = np.abs(np.sin(x * 32 + .3 * w)) ** .6 * (.55 + .45 * np.abs(np.sin(y * 32 + np.sign(np.sin(x * 32)) * .8))); save('hali', (.60 + .34 * k + .045 * f + .03 * w)[..., None] * np.ones(3)); save('hali-n', normal(gaussian_filter(k + .18 * f, .8, mode='wrap'), 2.2))
DOKU = {'parke': parke, 'ahsap': ahsap, 'hali': hali}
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
    # Kollar yukarıda, bacaklar toplu; altta hediye kutusu.
    for k in (1, -1): rod(P(k * .30, .22, -.2), P(k * .62, .66, -.3), .09, white); sphere(P(k * .66, .72, -.3), .14, teal)
    for x, a in ((-.16, -.22), (.18, .30)): rod(P(x, -.48), P(x + a, -.78, -.25), .12, white); sphere(P(x + a * 1.2, -.84, -.30), .17, teal, (1.3, 1, .75))
    def box(c, d, m): bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=(.42, 0, .6)); o = bpy.context.object; o.scale = d; o.data.materials.append(m); v = o.modifiers.new('b', 'BEVEL'); v.width = .04; v.segments = 4; bpy.ops.object.shade_smooth()
    box((-.35, .3, -2.0), (1.5, 1.5, 1.1), gold); box((-.35, .3, -2.0), (.34, 1.53, 1.13), pink); box((-.35, .3, -2.0), (1.53, .34, 1.13), pink)
    camera((0, -12, .5), (0, 0, -.6), 23); render(path)
if __name__ == '__main__':
    if sys.argv[1:2] == ['--simge']: icon(sys.argv[2]); sys.exit()
    ODA.mkdir(parents=True, exist_ok=True)
    for n in sys.argv[1:]:
        if n in DOKU: DOKU[n]()
    if sys.argv[1:] and 'simge' not in sys.argv: sys.exit()
    if not sys.argv[1:]: [f() for f in DOKU.values()]
    p = Path(tempfile.gettempdir()) / 'kutucu.png'; subprocess.run([sys.executable, __file__, '--simge', str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()); k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); k.resize((512, 512), Image.LANCZOS).save(OUT / 'kutucu.webp', quality=86, method=6); print('simge')
