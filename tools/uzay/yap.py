# "Uzay kalkanı" oyununun gemisini, gökyüzünü ve gezegenini üretir (src/engine/meteor3d.js). Kullanım: python3 tools/uzay/yap.py [gemi|gok|gezegen|simge]. Gerekenler: pip install bpy scikit-image scipy pillow
# Hepsi kodla üretilir; dışarıdan resim, marka ya da model alınmaz. Gemiyi dosyaya yazma işi tools/ralli/yap.py içindedir.
import importlib.util, math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'uzay'
q = importlib.util.spec_from_file_location('ralli', HERE.parent / 'ralli' / 'yap.py'); R = importlib.util.module_from_spec(q); q.loader.exec_module(R); ell, box, rod, add, cut, both = R.ell, R.box, R.rod, R.add, R.cut, R.both
least = lambda *a: np.minimum.reduce(a); LO, HI = (-1.56, -.06, -1.52), (1.56, .98, 1.50)
# ---- gemi: x sağ, y yukarı, ileri -z; birim metre
def body(P):
    Q = both(P); x, y, z = Q[..., 0], Q[..., 1], Q[..., 2]; d = ell(Q, (0, .30, -.12), (.43, .25, 1.28)); d = add(d, ell(Q, (0, .40, .42), (.40, .27, .74)), .10)
    S = np.stack([x, y - .05 * x, z - .50 * x], -1); d = add(d, box(S, (.74, .24, .16), (.66, .040, .34), .035), .10)   # geriye yatık kanat
    d = add(d, box(np.stack([x, y, z - .3 * y], -1), (1.38, .40, .92), (.035, .20, .26), .03), .05)   # kanat ucu
    d = add(d, rod(Q, (.50, .30, .42), (.50, .30, 1.12), .20), .06); d = add(d, box(np.stack([x, y, z - .5 * y], -1), (0, .68, .62), (.03, .18, .20), .03), .05)
    d = cut(d, rod(Q, (.50, .30, 1.26), (.50, .30, 1.6), .15), .02); d = cut(d, ell(P, (0, .60, -.02), (.31, .36, .44)), .03)
    return cut(d, np.maximum(np.abs(z - .5 * x - .30) - .007, .45 - x), .005)
def trim(P):
    Q = both(P); x, y, z = Q[..., 0], Q[..., 1], Q[..., 2]; r = np.hypot(x - .50, y - .30)
    d = np.maximum(np.abs(r - .185) - .028, np.abs(z - 1.24) - .07); d = least(d, np.maximum(np.abs(r - .212) - .012, np.abs(z - .62) - .03))   # motor halkaları
    e = np.sqrt((x / .315) ** 2 + ((z + .02) / .445) ** 2); d = least(d, np.maximum(np.abs(e - 1) * .36 - .026, np.abs(y - .535 + .12 * z) - .030))   # kokpit çerçevesi
    d = least(d, box(Q, (0, .42, .30), (.20, .22, .05), .05), box(Q, (0, .24, .04), (.22, .04, .28), .03), rod(Q, (.24, .22, -.55), (.24, .20, -1.34), .030), rod(Q, (.24, .20, -1.30), (.24, .20, -1.42), .045))   # koltuk, ışık çubukları
    return least(d, rod(Q, (.55, .10, .1), (.55, .06, .9), .04), box(Q, (.50, .47, .62), (.05, .02, .20), .015))
def ship(): R.body, R.trim, R.OUT = body, trim, Path(tempfile.mkdtemp()); R.car(LO, HI); (OUT / 'gemi.bin').write_bytes((R.OUT / 'araba.bin').read_bytes())
# ---- gürültü: küre üzerinde, dikişsiz
def field(D, seed, f, octaves, ridge=False):
    from scipy.ndimage import map_coordinates
    r = np.random.default_rng(seed); out, a, t = 0, 1, 0
    for _ in range(octaves):
        g = r.random((40, 40, 40)); n = map_coordinates(g, [(D[..., i] * f + 17.3 * i + 50) % 40 for i in range(3)], order=1, mode='grid-wrap') * 2 - 1
        if ridge: n = 1 - 2 * np.abs(n)
        out = out + n * a; t += a; a *= .53; f *= 2.07
    return out / t
def ball(w, h): lon, lat = np.meshgrid((np.arange(w) + .5) / w * 2 * np.pi, np.pi / 2 - (np.arange(h) + .5) / h * np.pi); return np.stack([np.cos(lat) * np.cos(lon), np.sin(lat), np.cos(lat) * np.sin(lon)], -1), lat
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def save(n, c, w=None): i = Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)); i = i.resize(w, Image.LANCZOS) if w else i; i.save(OUT / f'{n}.webp', quality=84, method=6); print(n, flush=True)
def sky():
    D, lat = ball(2048, 1024); w = np.stack([field(D, 7 + i, 1.6, 4) for i in range(3)], -1) * .55; a = field(D + w, 21, 1.7, 7); b = field(D + w * 1.4, 33, 2.4, 7, True); n = np.array([.22, .55, .80]); n = n / np.linalg.norm(n); band = np.exp(-((D @ n + .12 * a) / .30) ** 2)
    k = band * sm(-.25, .55, a); dust = band * sm(.12, .55, b); c = np.array([.006, .008, .022]) + k[..., None] * np.array([.20, .10, .34]) + (band * sm(.05, .6, field(D + w, 44, 2.1, 6)))[..., None] * np.array([.03, .20, .30]) + (band ** 3 * sm(.1, .5, a))[..., None] * np.array([.34, .20, .16]); c = c * (1 - .72 * dust[..., None])
    r = np.random.default_rng(3); m = (r.random(lat.shape) < .0055 * np.cos(lat) * (1 + 3 * band)) * r.random(lat.shape) ** 3; c = c + m[..., None] * (.75 + .25 * r.random(lat.shape + (3,))); save('gok', np.clip(c, 0, 1) ** (1 / 2.2))
def planet():
    D, lat = ball(2048, 1024); w = np.stack([field(D, 60 + i, 2.2, 4) for i in range(3)], -1) * .22; h = field(D + w, 71, 1.5, 9) - .07; sea = sm(.01, -.02, h); deep = sm(-.02, -.30, h); dry = sm(-.1, .3, field(D, 81, 2.6, 6) - np.abs(np.abs(lat) - .45) * .5 + .1); rock = sm(.18, .42, h + .12 * field(D, 91, 9, 5, True)); ice = sm(1.24, 1.36, np.abs(lat) + .14 * field(D, 95, 5, 5))
    g = lambda *c: np.array(c, float); L = lambda a, b, t: a * (1 - t[..., None]) + b * t[..., None]; land = L(np.broadcast_to(g(.10, .22, .07), D.shape), g(.46, .36, .19), dry); land = L(land, g(.33, .27, .22), rock) * (1 + .35 * field(D, 99, 14, 5))[..., None]; c = L(land, L(np.broadcast_to(g(.03, .22, .33), D.shape), g(.008, .055, .17), deep), sea); c = L(c, g(.88, .92, .96), ice)
    v = np.stack([field(D, 110 + i, 2.6, 4) for i in range(3)], -1) * .5; cl = sm(.06, .48, field(D * g(1, 1.9, 1) + v, 121, 2.6, 9) + .12 * np.cos(lat * 6)); c = L(c, g(.95, .96, .98), cl * .94); save('gezegen', np.clip(c, 0, 1) ** (1 / 2.2))
def icon(path):
    """Oyunun simgesi: maskotun gemisi, arkadan yukarıdan yandan."""
    from skimage.measure import marching_cubes
    from kit import fresh, sun, render, plain, sphere, camera, mesh
    Y = R.load('yol'); fresh(900, 900, 96, True, .1); Y.heaven(); sun((.35, .75, -.62), 3.6, (1, .92, .82), 4); up = lambda v: np.c_[v[:, 0], v[:, 2], v[:, 1]]
    for f, m in ((body, plain((.80, .82, .86), .28, Coat_Weight=1.)), (trim, plain((.02, .42, .50), .35, Metallic=.4))):
        step = .010; ax = [np.arange(a, b, step, dtype=np.float32) for a, b in zip(LO, HI)]; D = np.stack([f(np.stack(np.meshgrid([x], ax[1], ax[2], indexing='ij'), -1))[0] for x in ax[0]]); v, F, _, _ = marching_cubes(D, 0, spacing=(step,) * 3); mesh(f.__name__, up(v + LO), F, None, m)
    white, dark, teal, glow = plain((.88, .89, .90), .3, Coat_Weight=.5), plain((.01, .01, .02), .1, Coat_Weight=1.), plain((.02, .55, .60), .3), plain((.1, .9, 1), .3, Emission_Color=(.1, .85, 1, 1), Emission_Strength=2.2)
    h = .92; sphere((0, .02, .52), .20, white, (1, .9, 1)); sphere((0, 0, h), .33, white, (1, .92, .88)); sphere((0, -.14, h - .01), .26, dark, (1, .68, .74)); sphere((0, 0, h + .35), .045, teal)
    for s in (1, -1): sphere((s * .10, -.305, h), .042, glow, (.8, .4, 1.3)); sphere((s * .33, 0, h - .01), .085, teal, (.55, 1, 1)); sphere((s * .50, 1.22, .30), .16, plain((1, .6, .2), .3, Emission_Color=(.2, .8, 1, 1), Emission_Strength=6), (1, .5, 1))
    camera((3.2, -5.4, 3.6), (0, .0, .40), 31); render(path)
if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); name = sys.argv[1] if len(sys.argv) > 1 else None
    if name == 'gemi': ship()
    elif name == 'gok': sky()
    elif name == 'gezegen': planet()
    elif name == 'simge':
        p = tempfile.mktemp('.png'); icon(p); i = Image.open(p); i = i.crop(i.getbbox()); k = max(i.size); c = Image.new('RGBA', (k, k)); c.paste(i, ((k - i.width) // 2, (k - i.height) // 2)); c.resize((256, 256), Image.LANCZOS).save(OUT.parent / 'sprites' / 'uzay-gemisi.webp', quality=90, method=6)
    else: [subprocess.run([sys.executable, __file__, n], check=True) for n in ('gemi', 'gok', 'gezegen', 'simge')]
