# "Sarmal kule" oyununun taş ve lav dokularını, simgesini üretir (src/engine/helix3d.js). Kullanım: python3 tools/sarmal/yap.py [ad ...]. Gerekenler: pip install numpy scipy pillow, simge için ayrıca bpy
# Dokular kodla üretilir, kenarları birbirini tutar; dışarıdan resim alınmaz. duvar: örme taş, tas: tek parça kaya, lav: çatlaklarından ışık sızan kaya. -n: yüzeyin eğimi (normal haritası), lavda alfa yerine -i: ışığın yeri.
import math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'sarmal'
sys.path[:0] = [str(HERE.parent / 'yaban')]
N = 512
def fbm(seed, slope=1.9, low=2):
    """Kenarları tutan gürültü, ortalaması 0, sapması 1."""
    r = np.random.default_rng(seed); f = np.hypot(*np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N)); a = np.where(f < low, 0, 1 / np.maximum(f, 1) ** slope); n = np.fft.ifft2(np.fft.fft2(r.normal(size=(N, N))) * a).real; return (n - n.mean()) / n.std()
def save(n, rgb): Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).save(OUT / f'{n}.webp', quality=86, method=6); print(n, flush=True)
def normal(h, k):
    dx, dy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; v = np.stack([-dx, dy, np.ones_like(h)], -1); return v / np.linalg.norm(v, axis=-1, keepdims=True) * .5 + .5
mix = lambda a, b, t: np.array(a) * (1 - t[..., None]) + np.array(b) * t[..., None]
def cells(seed, n, warp=9):
    """Kenarları tutan Voronoi: en yakın iki tohuma uzaklık farkı ve hücrenin numarası."""
    r = np.random.default_rng(seed); p = r.random((n, 2)) * N; q = np.concatenate([p + [a * N, b * N] for a in (-1, 0, 1) for b in (-1, 0, 1)]); y, x = np.mgrid[:N, :N]; d, i = cKDTree(q).query(np.c_[(x + warp * fbm(seed + 1)).ravel(), (y + warp * fbm(seed + 2)).ravel()], 2); return (d[:, 1] - d[:, 0]).reshape(N, N), (i[:, 0] % n).reshape(N, N)
def rock(tone, seed):
    a, b, c = fbm(seed), fbm(seed + 1, 1.2, 8), fbm(seed + 2, 2.4); col = mix((.50, .44, .36), (.80, .73, .61), np.clip(.5 + .22 * a + tone, 0, 1)); col = mix_in(col, (.40, .43, .28), np.clip(c * .5 - .35, 0, .55)); return col * (1 + .07 * b[..., None]), a, b
def mix_in(col, to, t): return col * (1 - t[..., None]) + np.array(to) * t[..., None]
def wall():
    y, x = np.mgrid[:N, :N].astype(float); x += 3 * fbm(5, 2.4); y += 3 * fbm(6, 2.4); R = np.random.default_rng(3); rows = 6; h = N / rows; k = np.floor(y / h).astype(int) % rows; edge = np.zeros((N, N)); tone = np.zeros((N, N))
    for r in range(rows):
        m = k == r; n = 4; cut = np.sort((np.arange(n) + R.uniform(-.17, .17, n)) / n + (r % 2) * .5 / n) * N; t = R.normal(0, .17, n + 1); xs = x[m] % N; i = np.searchsorted(cut, xs) % n; lo = cut[i - 1]; hi = cut[i]; dl, dr = (xs - lo) % N, (hi - xs) % N; v = (y[m] % h); edge[m] = np.minimum(np.minimum(dl, dr), np.minimum(v, h - v)); tone[m] = t[i]
    col, a, b = rock(tone, 21); face = np.clip(edge / 9, 0, 1) ** .6; col = col * (.34 + .66 * face[..., None]); H = face * 1.0 + .10 * a * face + .05 * b; save('duvar', col); save('duvar-n', normal(gaussian_filter(H, .8, mode='wrap'), 3.4))
def stone():
    e, i = cells(40, 26); t = np.random.default_rng(1).normal(0, .10, 26)[i]; col, a, b = rock(t, 31); crack = np.clip(e / 5, 0, 1) ** .7; col = col * (.62 + .38 * crack[..., None]); save('tas', col); save('tas-n', normal(gaussian_filter(.35 * a + .10 * b + .35 * crack, .9, mode='wrap'), 3.2))
def lava():
    e, i = cells(77, 34, 13); e2, _ = cells(90, 120, 9); a, b = fbm(71), fbm(72, 1.2, 8); hot = np.exp(-(e / 7.5) ** 1.3) + .45 * np.exp(-(e2 / 2.6) ** 1.4) * np.clip(.4 + .5 * a, 0, 1); col = mix((.075, .055, .055), (.20, .15, .14), np.clip(.5 + .3 * a, 0, 1)) * (1 + .16 * b[..., None]); save('lav', col); save('lav-n', normal(gaussian_filter(np.clip(e / 16, 0, 1) ** .6 + .10 * a + .06 * b, .9, mode='wrap'), 4.)); g = np.clip(hot, 0, 1); save('lav-i', np.stack([g, g ** 2.2 * .52, g ** 5 * .20], -1))
def icon(path):
    import bpy
    from kit import fresh, sun, sky, area, camera, render, plain, sphere, mesh
    s = fresh(900, 900, 96, True, .1); sky((.55, .72, 1), .9); sun((.55, .62, -.55), 4.2, (1, .90, .74), 3); area((2, -8, 4), (0, 0, 0), 260, 6, (.9, .94, 1)); wallm, slab, hot, grass = plain((.42, .32, .20), .75), plain((.36, .28, .18), .8), plain((.7, .05, .01), .5, Emission_Color=(1, .10, .01, 1), Emission_Strength=.7), plain((.09, .27, .03), .85)
    def ring(z, a0, a1, r0, r1, h, m):
        n = max(3, int((a1 - a0) / .06)); a = np.linspace(a0, a1, n); P = [(r0, z), (r1 - .05, z), (r1, z - .05), (r1, z - h + .05), (r1 - .05, z - h), (r0, z - h)]; v = [(math.sin(t) * r, -math.cos(t) * r, q) for t in a for r, q in P]; k = len(P); f = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n - 1) for j in range(k)] + [tuple(range(k))[::-1], tuple((n - 1) * k + j for j in range(k))]; mesh('halka', np.array(v), f, np.ones((len(v), 3)), m)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.42, depth=4.6, location=(0, 0, 0)); bpy.context.object.data.materials.append(wallm)
    for z, a, w in ((1.62, -.2, 1.7), (.0, -1.25, 1.0), (-1.45, 1.2, 1.0)):
        ring(z, a + w / 2, a + math.tau - w / 2 - .75, .4, 1.5, .26, slab); ring(z + .05, a + w / 2, a + math.tau - w / 2 - .75, .4, 1.5, .09, grass); ring(z + .02, a + math.tau - w / 2 - .75, a + math.tau - w / 2, .4, 1.5, .30, hot)
    white, dark, teal, glow = plain((.88, .89, .90), .3, Coat_Weight=.5), plain((.01, .01, .02), .1, Coat_Weight=1.), plain((.02, .55, .60), .3), plain((.1, .9, 1), .3, Emission_Color=(.1, .85, 1, 1), Emission_Strength=2.2); o = lambda c, r, m, q=(1, 1, 1): sphere((c[0] - .1, c[1] - 1.05, c[2] + .06), r, m, q)
    o((0, 0, .36), .24, white, (1, .85, 1.1)); o((0, 0, .84), .34, white, (1, .92, .88)); o((0, -.15, .84), .27, dark, (1, .66, .74)); o((0, 0, 1.19), .05, teal)
    for k in (1, -1): o((k * .10, -.325, .86), .042, glow, (.8, .4, 1.3)); o((k * .34, 0, .85), .085, teal, (.55, 1, 1)); o((k * .33, -.03, .52), .085, white, (1.5, .8, .9)); o((k * .12, -.03, .07), .10, teal, (1, 1.3, .7))
    camera((-1.0, -9, 3.6), (0, 0, .12), 26); render(path)
if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    if sys.argv[1:2] == ['--simge']: icon(sys.argv[2]); sys.exit()
    for n in sys.argv[1:] or ['duvar', 'tas', 'lav', 'simge']:
        if n != 'simge': {'duvar': wall, 'tas': stone, 'lav': lava}[n](); continue
        p = Path(tempfile.gettempdir()) / 'sarmal.png'; subprocess.run([sys.executable, __file__, '--simge', str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()); k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); k.resize((512, 512), Image.LANCZOS).save(OUT.parent / 'sprites' / 'sarmal.webp', quality=86, method=6); print('simge')
