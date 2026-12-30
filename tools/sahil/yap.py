# "Hızlı teker" oyununun resimlerini üretir: iki palmiye, üç küçük ada ve oyunun simgesi. Kullanım: python3 tools/sahil/yap.py [ad ...]. Gerekenler: pip install bpy scikit-image scipy pillow
# Hepsi kodla kurulur ve Cycles ile çizilir. -y kameraya bakar, z yukarıdır; güneş sol öndedir, oyundaki güneşle aynı. Yol, deniz ve engeller oyunun kendi kodundadır (src/engine/dash3d.js).
import importlib.util, math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'sahil'
sys.path[:0] = [str(HERE.parent / 'yaban'), str(HERE.parent / 'dag')]
CARDS = {'palmiye-0': 640, 'palmiye-1': 640, 'adacik-0': 1000, 'adacik-1': 1000, 'adacik-2': 1000}
def load(n): s = importlib.util.spec_from_file_location('yap_' + n, HERE.parent / n / 'yap.py'); m = importlib.util.module_from_spec(s); sys.modules['yap_' + n] = m; s.loader.exec_module(m); return m

def palm(base, high, lean, seed, size=1.):
    """Palmiye: eğik, halkalı gövde; her dalı iki sıra ince yapraktan kurulur; tepede hindistan cevizleri."""
    from kit import mesh, mat, painted, plain, sphere
    C = load('cit'); R = np.random.default_rng(seed); base = np.array(base, float); n, m = 150, 28; t = np.repeat(np.linspace(0, 1, n), m); u = np.tile(np.linspace(0, 2 * np.pi, m, endpoint=False), n)
    path = lambda s: base + np.c_[lean * s ** 1.7, .05 * lean * np.sin(s * 3), high * s]; ring = .5 + .5 * np.abs(np.sin(t * high / size * 26)) ** .6; r = size * (.085 - .035 * t + .06 * np.exp(-t * 14)) * (.86 + .16 * ring); P = path(t) + np.c_[np.cos(u) * r, np.sin(u) * r, 0 * r]
    i = np.arange((n - 1) * m); j = (i // m) * m + (i + 1) % m; col = np.array([.30, .22, .145]) * (.45 + .7 * ring)[:, None] * (1 + .22 * np.sin(u * 7 + t * 90))[:, None]; mesh('govde', P, np.c_[i, j, j + m, i + m], col.clip(.01, 1), painted(.85))
    top = path(np.array([1.]))[0]; A, D, U, L, K = [], [], [], [], []; N = 19
    for k in range(N):
        a = k * 2.39996 + R.normal(0, .1); up = 1.15 - 1.5 * (k / N) + R.normal(0, .06); long = size * R.uniform(.95, 1.2) * (.85 if up > .8 else 1); out = np.array([math.cos(a), math.sin(a), 0]); s = np.linspace(0, 1, 46); q = top + out * (long * (s * math.cos(up * .75)))[:, None] + np.array([0, 0, 1.]) * (long * (math.sin(up * .75) * s - .78 * s ** 2.1))[:, None]; T = np.gradient(q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; side = np.cross(T, [0, 0, 1.]); side /= np.linalg.norm(side, axis=1)[:, None] + 1e-9; nor = np.cross(side, T)
        # Dalın sapı.
        w = size * .012; mesh('sap', np.concatenate([q - side * w, q + side * w, q + nor * w * 1.5]), np.array([[x, x + 1, y + x + 1, y + x] for x in range(45) for y in (46, 92)]), np.tile((.32, .34, .07), (138, 1)), painted(.5))
        for e in (1, -1):
            f = np.arange(3, 46); d = side[f] * e * .8 + T[f] * .75 + np.array([0, 0, -.30]) + R.normal(0, .09, (len(f), 3)); A.append(q[f]); D.append(d); U.append(nor[f] + side[f] * e * -.4); L.append(size * .42 * np.sin(np.pi * np.clip(s[f] * .86 + .12, 0, 1)) ** .7 * R.uniform(.85, 1.12, len(f))); old = np.clip(.25 + (k / N) * .7 + R.normal(0, .14, len(f)), 0, 1)[:, None]; K.append((np.array([.055, .17, .018]) * (1 - old) + np.array([.17, .27, .03]) * old) * R.uniform(.75, 1.25, (len(f), 1)))
    C.leaves(np.concatenate(A), np.concatenate(D), np.concatenate(U), np.concatenate(L), np.concatenate(K), wide=.055, curl=.18); nut = plain((.12, .055, .018), .5)
    for k in range(5): a = k * 1.3 + seed; sphere(tuple(top + size * np.array([.085 * math.cos(a), .085 * math.sin(a), -.07])), size * .062, nut)

def islet(seed):
    """Küçük ada: beyaz kumsal, gri kayalar, sık yeşillik ve birkaç palmiye."""
    from kit import mesh, painted
    from yap_dag import fractal, boulder
    C = load('cit'); R = np.random.default_rng(seed); n = 330; X, Y = np.meshgrid(np.linspace(-3.6, 3.6, n), np.linspace(-1.9, 1.9, n)); q = np.c_[X.ravel(), Y.ravel(), np.zeros(n * n)]; g = fractal(q, .7, 5, seed); d = np.sqrt((q[:, 0] / 3.1) ** 2 + (q[:, 1] / 1.55) ** 2) + .16 * g; hill = np.clip(1 - d * 1.15, 0, 1); z = .24 * np.clip(1 - d, -.4, 1) ** 1. + (.85 + .5 * (seed % 3 == 1)) * hill ** 1.1 * (1 + .5 * np.sin(q[:, 0] * 1.5 + seed)) * 1.0; q[:, 2] = z
    sand = np.array([.72, .60, .42]) * (1 + .10 * fractal(q, 9, 3, seed + 1))[:, None]; wet = np.clip((.035 - z) * 25, 0, 1)[:, None]; sand = sand * (1 - .45 * wet); green = np.array([.05, .10, .02]); k = np.clip((hill - .10) * 9, 0, 1)[:, None]; col = sand * (1 - k) + green * k; i = (np.arange(n - 1)[:, None] * n + np.arange(n - 1)).ravel(); F = np.c_[i, i + 1, i + n + 1, i + n]; ok = z[F].max(1) > -.02; mesh('ada', q, F[ok], col.clip(.01, 1), painted(.9))
    c = 30000; j = R.choice(np.flatnonzero(hill > .10), c); P = q[j] + R.normal(0, .02, (c, 3)); puff = .16 + .12 * fractal(P, 2.2, 3, seed + 5); P[:, 2] += np.abs(R.normal(0, 1, c)) * puff; D = R.normal(0, .7, (c, 3)) + [0, -.2, .5]; h = np.clip(.4 + .6 * fractal(P, 1.6, 3, seed + 7) + R.normal(0, .2, c), 0, 1)[:, None]; C.leaves(P, D, R.normal(0, .5, (c, 3)) + [0, -.5, 1], R.uniform(.07, .15, c), (np.array([.035, .11, .015]) * (1 - h) + np.array([.17, .28, .03]) * h) * R.uniform(.7, 1.3, (c, 1)), wide=.34)
    for _ in range(9): x = R.uniform(-2.7, 2.7); y = -R.uniform(.5, 1.25) * math.sqrt(max(.1, 1 - (x / 3.1) ** 2)); r = R.uniform(.10, .30); boulder((x, y, .03), (r * 1.4, r, r * 1.05), int(R.integers(999)), (.30, .265, .225), 0, 5, 20)
    for _ in range(5 + seed % 3): x = R.uniform(-1.9, 1.9); y = R.uniform(-.5, .4); jx = int((x + 3.6) / 7.2 * (n - 1)); jy = int((y + 1.9) / 3.8 * (n - 1)); palm((x, y, z.reshape(n, n)[jy, jx] - .05), R.uniform(1.0, 1.7), R.uniform(-.6, .6), int(R.integers(999)), .72)

def icon(path):
    import bpy
    from kit import fresh, sun, sky, area, camera, render, plain, sphere
    fresh(900, 900, 96, True, .1); sky((.55, .72, 1), .9); sun((.55, .62, -.55), 3.6, (1, .90, .74), 3); area((2, -8, 4), (0, 0, 0), 160, 6, (.9, .94, 1))
    white, dark, teal, glow, orange, cream = plain((.88, .89, .90), .3, Coat_Weight=.5), plain((.01, .01, .02), .1, Coat_Weight=1.), plain((.01, .36, .40), .3), plain((.1, .9, 1), .3, Emission_Color=(.1, .85, 1, 1), Emission_Strength=1.4), plain((.80, .085, .004), .3, Coat_Weight=.6), plain((.9, .82, .62), .3, Coat_Weight=.6)
    def torus(R, r, m, y=0): bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=96, minor_segments=28, location=(0, y, 0), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
    # Turuncu tekerin içinde kıvrılmış robot: başı ortada, elleri ve ayakları kenarda.
    torus(1.16, .20, orange); torus(1.16, .07, cream, -.17)
    for k in range(12): a = k * math.pi / 6; bpy.ops.mesh.primitive_cube_add(size=1, location=(1.36 * math.cos(a), 0, 1.36 * math.sin(a)), rotation=(0, -a, 0)); o = bpy.context.object; o.scale = (.10, .30, .24); o.data.materials.append(teal); b = o.modifiers.new('b', 'BEVEL'); b.width = .04; b.segments = 4
    sphere((.05, .1, -.42), .58, white, (1.1, .8, .8)); sphere((0, -.1, .22), .66, white, (1, .92, .88)); sphere((.06, -.42, .20), .52, dark, (1, .62, .72)); sphere((0, -.05, .86), .09, teal)
    for s in (1, -1): sphere((.06 + s * .19, -.765, .24), .08, glow, (.85, .4, 1.3)); sphere((s * .66, -.1, .2), .15, teal, (.55, 1, 1)); sphere((s * .62, -.42, -.52), .17, teal); sphere((s * .30, -.55, -.72), .20, teal, (1, 1.2, .8)); sphere((s * .48, -.2, -.42), .16, white)
    camera((-3.2, -11.5, 2.2), (0, 0, 0), 17); render(path)

def draw(name, path):
    if name == 'simge': return icon(path)
    import bpy
    from kit import fresh, sun, render, sky
    load('dag'); isle = name[:3] == 'ada'; fresh(1400 if isle else 900, 700 if isle else 900, 64, True, .2); sky((.50, .68, .95), .95); sun((.55, .55, -.62), 4.6, (1, .92, .78), 2)
    wide, mid = (7.2, 1.2) if isle else (3.1, 1.45); c = bpy.data.cameras.new('k'); c.type = 'ORTHO'; c.ortho_scale = wide; o = bpy.data.objects.new('k', c); bpy.context.collection.objects.link(o); e = math.radians(5); o.location = (0, -20 * math.cos(e), mid + 20 * math.sin(e)); o.rotation_euler = (math.pi / 2 - e, 0, 0); bpy.context.scene.camera = o
    if isle: islet(int(name[-1]) + 3)
    else: palm((-.25 if name[-1] == '0' else .2, 0, 0), 2.0 if name[-1] == '0' else 1.75, .5 if name[-1] == '0' else -.35, 5 + int(name[-1]))
    render(path)
if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == '--ciz': draw(sys.argv[2], sys.argv[3]); sys.exit()
    OUT.mkdir(parents=True, exist_ok=True); T = Path(tempfile.gettempdir()) / 'sahil'; T.mkdir(exist_ok=True)
    for n in sys.argv[1:] or [*CARDS, 'simge']:
        p = T / f'{n}.png'; subprocess.run([sys.executable, __file__, '--ciz', n, str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox())
        if n == 'simge': k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); k.resize((512, 512), Image.LANCZOS).save(OUT.parent / 'sprites' / 'hizli-teker.webp', quality=86, method=6)
        else: k = min(1, CARDS[n] / max(i.size)); i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS).save(OUT / f'{n}.webp', quality=84, method=6)
        print(n, i.size)
