# "Karşıya geç" oyununun resimlerini üretir (src/engine/strider3d.js). Kullanım: python3 tools/yol/yap.py [ad ...]. Gerekenler: pip install bpy scikit-image scipy pillow
# Hepsi kodla yontulur ve Cycles ile çizilir; dışarıdan resim, marka ya da model alınmaz. Kamera hepsinde aynı eğimden bakar (PITCH), oyundaki kamera ile aynıdır.
# Araçların boyası kırmızı çizilir; oyun kırmızıyı istediği renge çevirir. Her resmin yerdeki orta noktaya göre ölçüsü olcu.json dosyasına yazılır: [sol, sağ, alt, üst], birim.
import importlib.util, json, math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'yol'
sys.path[:0] = [str(HERE.parent / 'yaban')]
PITCH, PPU = math.radians(50), 300   # çizimde birim başına piksel
KEEP = dict(araba=190, kamyonet=190, minibus=190, kamyon=170, otobus=170, lokomotif=150, vagon=150, tomruk2=150, tomruk3=150, tomruk4=150, yaprak=170, agac0=150, agac1=150, cam=150, kaya=150, kutuk=150)   # saklanan birim başına piksel

def load(n):
    q = importlib.util.spec_from_file_location('yap_' + n, HERE.parent / n / 'yap.py'); m = sys.modules['yap_' + n] = importlib.util.module_from_spec(q); q.loader.exec_module(m); return m
def poly(P, pts):
    """Noktaların çokgene işaretli uzaklığı (içi eksi)."""
    pts = np.array(pts, np.float32); d = np.full(len(P), 1e9, np.float32); s = np.ones(len(P), np.float32)
    for i in range(len(pts)):
        a, b = pts[i], pts[i - 1]; e = b - a; w = P - a; k = np.clip(w @ e / (e @ e), 0, 1); q = w - k[:, None] * e; d = np.minimum(d, (q ** 2).sum(1)); c = np.stack([P[:, 1] >= a[1], P[:, 1] < b[1], e[0] * w[:, 1] > e[1] * w[:, 0]]); s = np.where(c.all(0) | (~c).all(0), -s, s)
    return s * np.sqrt(d)
def smax(a, b, k): h = np.clip(.5 - .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h + k * h * (1 - h)

def paint(kind):
    """Araç yüzeyi: cam, kapı çizgisi ve alt koruma, noktalara yazılmış uzaklıklardan keskin sınırla ayrılır."""
    from kit import mat
    def M(N, L):
        def at(n): a = N.new('ShaderNodeAttribute'); a.attribute_name = n; return a.outputs['Fac']
        def step(v, e, w=.002): r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs['From Min'].default_value = e - w; r.inputs['From Max'].default_value = e + w; L.new(v, r.inputs['Value']); return r.outputs[0]
        def mixc(f, a, b):
            m = N.new('ShaderNodeMix'); m.data_type = 'RGBA'; L.new(f, m.inputs[0])
            for s, v in ((6, a), (7, b)):
                if isinstance(v, tuple): m.inputs[s].default_value = (*v, 1)
                else: L.new(v, m.inputs[s])
            return m.outputs[2]
        body = (.80, .012, .012) if kind != 'beyaz' else (.78, .78, .76); cam, low, c = at('cam'), at('alt'), body
        for q in ('kapi0', 'kapi1'): ab = N.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; L.new(at(q), ab.inputs[0]); c = mixc(step(ab.outputs[0], .005), (.03, .004, .004), c)
        c = mixc(step(low, 0), (.022, .022, .025), c); c = mixc(step(cam, .016), (.012, .012, .014), c); c = mixc(step(cam, 0), (.010, .016, .022), c)
        s = N.new('ShaderNodeBsdfPrincipled'); L.new(c, s.inputs['Base Color']); r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = -.002; r.inputs['From Max'].default_value = .002; r.inputs['To Min'].default_value = .03; r.inputs['To Max'].default_value = .34; L.new(cam, r.inputs['Value']); L.new(r.outputs[0], s.inputs['Roughness']); s.inputs['Coat Weight'].default_value = .35; s.inputs['Coat Roughness'].default_value = .06; s.inputs['Specular IOR Level'].default_value = .4; return s.outputs[0]
    return mat('boya', M)

def shell(prof, w, belt, tum, sides, ends, seam, low, r=.09, step=.0125, kind='', hubs=()):
    """prof: yandan görünen dış çizgi (x, z). w: yarı en, tum: camların üstünde daralma. sides: yan camlar, ends: ön ve arka camın z aralığı."""
    import bpy
    from kit import mesh
    from skimage.measure import marching_cubes
    pr = np.array(prof); lo = np.array([pr[:, 0].min() - .05, -w - .05, pr[:, 1].min() - .05]); hi = np.array([pr[:, 0].max() + .05, w + .05, pr[:, 1].max() + .05]); ax = [np.arange(a, b, step, dtype=np.float32) for a, b in zip(lo, hi)]; X, Z = np.meshgrid(ax[0], ax[2], indexing='ij'); d2 = poly(np.c_[X.ravel(), Z.ravel()], prof).reshape(X.shape); mid, half = (pr[:, 0].max() + pr[:, 0].min()) / 2, (pr[:, 0].max() - pr[:, 0].min()) / 2
    ww = w - tum * np.clip(Z - belt, 0, None) - .10 * np.clip(np.abs(X - mid) / half - .72, 0, 1) ** 1.5 * 2; D = smax(d2[:, None, :], np.abs(ax[1])[None, :, None] - ww[:, None, :], r)
    # Tekerlek yuvaları: yanlardan içeri oyulur.
    for hx, hr in hubs: q = np.hypot(X - hx, Z - hr); D = np.maximum(D, np.minimum(hr * 1.20 - q[:, None, :], np.abs(ax[1])[None, :, None] - (w - .24)))
    v, f, _, _ = marching_cubes(D, 0, spacing=(step,) * 3); v = v + lo
    T = v[f]; fn = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); n = np.zeros_like(v)
    for i in range(3): np.add.at(n, f[:, i], fn)
    n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9
    if (n * (v - v.mean(0))).sum() < 0: n = -n; f = f[:, ::-1]
    xz = v[:, [0, 2]]; cam = np.full(len(v), .5)
    for s in sides: cam = np.where(np.abs(n[:, 1]) > .5, np.minimum(cam, poly(xz, s) + .012), cam)
    for sg, z0, z1, m in ends: hw = w - tum * np.clip(v[:, 2] - belt, 0, None) - m; e = np.maximum(np.maximum(z0 - v[:, 2], v[:, 2] - z1), np.abs(v[:, 1]) - hw); cam = np.where((n[:, 0] * sg > .35) & (np.abs(n[:, 1]) < .75), np.minimum(cam, e), cam)
    sm = [np.where(np.abs(n[:, 1]) > .3, poly(xz, s), .5) for s in seam[:2]]; sm += [np.full(len(v), .5)] * (2 - len(sm)); hole = np.full(len(v), .5)
    for hx, hr in hubs: hole = np.minimum(hole, np.hypot(v[:, 0] - hx, v[:, 2] - hr) - hr * 1.24)
    al = np.minimum(v[:, 2] - low, hole); o = mesh('govde', v, f, None, paint(kind))
    for nme, a in (('cam', cam), ('kapi0', sm[0]), ('kapi1', sm[1]), ('alt', al)): o.data.attributes.new(nme, 'FLOAT', 'POINT').data.foreach_set('value', a.astype(np.float32))
    return o
def wheel(x, y, r, wide=.13):
    import bpy
    from kit import plain
    for rr, ww, m, dy in ((r, wide, plain((.018, .018, .02), .75), 0), (r * .64, wide + .012, plain((.62, .64, .68), .28, Metallic=1.), 0), (r * .50, wide + .018, plain((.10, .10, .11), .5), 0), (r * .22, wide + .03, plain((.7, .72, .76), .25, Metallic=1.), 0)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=rr, depth=ww, location=(x, y, r), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; b = o.modifiers.new('b', 'BEVEL'); b.width = min(.03, rr * .2); b.segments = 4; o.data.shade_smooth(); o.data.materials.append(m)
    for k in range(5): a = k * 2 * math.pi / 5; bpy.ops.mesh.primitive_cube_add(size=1, location=(x + math.cos(a) * r * .36, y, r + math.sin(a) * r * .36), rotation=(0, -a, 0)); o = bpy.context.object; o.scale = (r * .5, wide + .024, r * .13); o.data.materials.append(plain((.7, .72, .76), .28, Metallic=1.))
def block(c, s, m, bev=.03):
    import bpy
    bpy.ops.mesh.primitive_cube_add(size=1, location=c); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 5; o.data.shade_smooth(); o.data.materials.append(m); return o
def lamps(xf, xb, w, z, r=.055):
    from kit import plain, sphere
    for s in (1, -1): sphere((xf, s * w, z), r, plain((.95, .93, .85), .1, Emission_Color=(1, .95, .8, 1), Emission_Strength=1.4), (.55, 1.25, .9)); sphere((xb, s * w, z + .03), r, plain((.75, .16, .0), .2, Emission_Color=(1, .22, .0, 1), Emission_Strength=.5), (.45, 1.0, 1.1))
def glass(a, b, z0, z1, sl=0, sr=0): return [(a + sl, z1), (b - sr, z1), (b, z0), (a, z0)]

def car(name):
    from kit import plain, sphere
    dark, chrome, white = plain((.03, .03, .035), .6), plain((.75, .77, .8), .22, Metallic=1.), plain((.80, .80, .78), .45)
    if name == 'araba':
        W, L = .40, .86; shell([(-L, .20), (-L, .42), (-.80, .52), (-.66, .56), (-.44, .80), (.10, .82), (.42, .57), (.78, .49), (L, .40), (L, .20)], W, .54, .30, [glass(-.60, -.13, .565, .765, .20), glass(-.09, .40, .565, .765, 0, .30)], [(1, .57, .775, .07), (-1, .57, .77, .07)], [[(-.11, .24), (-.11, .9), (.36, .9), (.36, .24)], [(-.52, .24), (-.52, .9), (-.11, .9), (-.11, .24)]], .27, .07, hubs=[(-.52, .185), (.53, .185)])
        for x in (-.52, .53):
            for s in (1, -1): wheel(x, s * .325, .175)
        lamps(.835, -.845, .29, .42); block((.87, 0, .27), (.05, .5, .07), dark, .02); [block((.30, s * .43, .575), (.09, .08, .06), dark, .025) for s in (1, -1)]
    elif name == 'kamyonet':
        W, L = .42, .98; shell([(-L, .24), (-L, .60), (-.24, .60), (-.16, .95), (.22, .97), (.46, .66), (.90, .60), (L, .48), (L, .24)], W, .62, .22, [glass(-.10, .41, .665, .905, .02, .21)], [(1, .67, .91, .07), (-1, .69, .90, .09)], [[(-.12, .30), (-.12, 1.1), (.40, 1.1), (.40, .30)]], .30, .07, hubs=[(-.60, .215), (.60, .215)])
        block((-.60, 0, .605), (.66, .68, .03), dark, .01)
        for i, (x, y, s) in enumerate(((-.76, .14, .24), (-.48, -.13, .26), (-.78, -.18, .19))): block((x, y, .60 + s / 2), (s, s, s), plain([(.55, .33, .14), (.62, .40, .18), (.46, .27, .11)][i], .8), .012); block((x, y, .60 + s / 2), (s * .16, s * 1.01, s * 1.01), plain((.80, .66, .40), .6), .004)
        for x in (-.60, .60):
            for s in (1, -1): wheel(x, s * .345, .205, .14)
        lamps(.95, -.96, .31, .50); block((.985, 0, .33), (.05, .6, .09), dark, .02); [block((.38, s * .47, .70), (.08, .09, .10), dark, .025) for s in (1, -1)]
    elif name == 'minibus':
        W, L = .43, 1.03; shell([(-L, .22), (-L, .98), (-.92, 1.06), (.50, 1.06), (.86, .66), (.98, .58), (L, .46), (L, .22)], W, .60, .12, [glass(-.93, -.38, .66, .94), glass(-.32, .20, .66, .94), glass(.26, .78, .66, .94, 0, .24)], [(1, .67, .99, .06), (-1, .66, .94, .08)], [[(.23, .28), (.23, 1.2), (.76, 1.2), (.76, .28)], [(-.35, .28), (-.35, 1.2), (.23, 1.2), (.23, .28)]], .29, .08, hubs=[(-.62, .20), (.64, .20)])
        for x in (-.62, .64):
            for s in (1, -1): wheel(x, s * .355, .19, .14)
        lamps(.985, -1.01, .32, .47); block((1.03, 0, .30), (.05, .62, .08), dark, .02); [block((-.2, s * .30, 1.10), (1.1, .03, .03), chrome, .012) for s in (1, -1)]; [block((x, 0, 1.115), (.04, .66, .025), chrome, .01) for x in (-.6, .2)]; block((-.22, 0, 1.17), (.62, .44, .10), dark, .045)
    elif name == 'kamyon':
        W, L = .47, 1.48; o = shell([(.50, .28), (.50, 1.16), (.60, 1.22), (1.10, 1.22), (1.36, .82), (1.46, .74), (L, .58), (L, .28)], W, .74, .10, [glass(.74, 1.29, .80, 1.10, 0, .19)], [(1, .82, 1.14, .06)], [[(.68, .32), (.68, 1.3), (1.27, 1.3), (1.27, .32)]], .36, .08, hubs=[(1.02, .235)])
        box = block((-.52, 0, .92), (1.92, .96, 1.02), white, .05); block((-.52, 0, .36), (1.95, .62, .12), dark, .02); [block((x, -.485, .92), (.018, .02, .94), plain((.60, .60, .60), .5), .004) for x in np.linspace(-1.36, .32, 8)]; [block((-.52, y, z), (1.94, .03, .04), chrome, .01) for y in (-.475, .475) for z in (.425, 1.42)]
        for x in (-1.05, -.60, 1.02):
            for s in (1, -1): wheel(x, s * .40, .235, .17)
        lamps(1.45, -1.49, .35, .56); block((L, 0, .38), (.05, .7, .12), dark, .02); [block((1.24, s * .54, .92), (.06, .08, .20), dark, .025) for s in (1, -1)]
    elif name == 'otobus':
        W, L = .48, 1.83; e = 1.72; ws = [glass(a, a + .50, .74, 1.12) for a in np.arange(-1.74, .9, .545)]; shell([(-L, .26), (-L, 1.24), (-1.74, 1.33), (1.62, 1.33), (1.76, 1.22), (L, .62), (L, .26)], W, .70, .05, ws + [glass(1.08, 1.70, .42, 1.12, 0, .05)], [(1, .66, 1.19, .05), (-1, .78, 1.14, .09)], [[(1.05, .30), (1.05, 1.16), (1.72, 1.16), (1.72, .30)]], .34, .09, hubs=[(-1.12, .235), (.78, .235)])
        block((-.05, 0, 1.36), (2.5, .52, .08), white, .035); block((-.9, 0, 1.42), (.7, .42, .08), plain((.66, .67, .68), .5), .03); block((-.35, -.478, .56), (2.5, .02, .055), white, .008); block((-.35, .478, .56), (2.5, .02, .055), white, .008)
        for x in (-1.12, 1.0 - .22):
            for s in (1, -1): wheel(x, s * .405, .222, .15)
        lamps(1.80, -1.83, .36, .50); block((L, 0, .34), (.05, .74, .10), dark, .02); [block((1.72, s * .56, 1.02), (.06, .07, .22), dark, .025) for s in (1, -1)]
    else:
        W = .50; eng = name == 'lokomotif'
        if eng: shell([(-2.1, .30), (-2.1, 1.30), (-2.0, 1.40), (1.0, 1.40), (1.62, 1.06), (2.05, .62), (2.12, .44), (2.12, .30)], W, .84, .10, [glass(.30, 1.10, .92, 1.22, 0, .10)] + [glass(-1.9 + i * .52, -1.9 + i * .52 + .40, .92, 1.22) for i in range(4)], [(1, .98, 1.34, .08)], [[(.10, .34), (.10, 1.32), (.26, 1.32), (.26, .34)]], .40, .10)
        else: shell([(-2.1, .30), (-2.1, 1.30), (-2.0, 1.40), (2.0, 1.40), (2.1, 1.30), (2.1, .30)], W, .84, .10, [glass(-1.62 + i * .56, -1.62 + i * .56 + .43, .92, 1.22) for i in range(6)], [], [[(-2.0, .34), (-2.0, 1.30), (-1.72, 1.30), (-1.72, .34)], [(1.76, .34), (1.76, 1.30), (2.02, 1.30), (2.02, .34)]], .40, .10)
        n = 4.0 if not eng else 3.3; x0 = 0 if not eng else -.42; [block((x0, s * .503, .66), (n, .012, .07), white, .004) for s in (1, -1)]; block((x0, 0, 1.43), (n * .86, .50, .07), plain((.60, .61, .63), .5), .03); [block((x, 0, 1.48), (.5, .40, .08), plain((.42, .43, .46), .5), .03) for x in ((-1.2, 0, 1.2) if not eng else (-1.5, -.5))]; block((0, 0, .27), (3.9, .7, .14), dark, .03)
        for x in (-1.5, -1.05, 1.05, 1.5):
            for s in (1, -1): wheel(x, s * .40, .19, .12)
        if eng: lamps(2.04, -9, .34, .56, .07); block((2.12, 0, .30), (.10, .8, .14), dark, .03)

def leafy(name):
    """Yapraklı ağaç: gövde, içi dolu koyu kümeler ve üstünde binlerce gerçek yaprak."""
    from kit import plain, sphere
    C, D = load('cit'), load('dag'); k = int(name[-1]); R = np.random.default_rng(31 + k); D.trunk((0, 0, 0), (.02, .02, .85), .085, .06, 3 + k, False)
    cs = [((0, 0, 1.12), .44)] + [((math.cos(a) * .30, math.sin(a) * .28, .92 + .14 * math.sin(a * 2 + k)), .31) for a in np.linspace(0, 2 * math.pi, 6)[:-1] + k] + [((.10, -.06, 1.44), .27)] if k == 0 else [((0, 0, .72), .40), ((.05, .02, 1.10), .36), ((-.03, 0, 1.46), .29), ((.02, .02, 1.76), .19), ((-.2, -.1, .92), .25), ((.22, .08, 1.28), .22)]
    P, N = [], []
    for c, r in cs: sphere(c, r * .86, plain((.012, .028, .006), .95)); n = int(5200 * r * r / .16 * (.5 if k else .42)); d = R.normal(0, 1, (n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; P.append(np.array(c) + d * (r * R.uniform(.84, 1.10, (n, 1)))); N.append(d)
    P, N = np.concatenate(P), np.concatenate(N); n = len(P); D_ = N * .55 + R.normal(0, .55, (n, 3)) + [0, 0, -.10]; U = N + R.normal(0, .35, (n, 3)); base = np.array([.055, .15, .018]) if k == 0 else np.array([.10, .19, .022]); new = np.array([.20, .33, .035]); g = np.clip(R.normal(.35, .28, n) + .35 * (P[:, 2] - 1), 0, 1)[:, None]; C.leaves(P, D_, U, R.uniform(.07, .115, n), (base * (1 - g) + new * g) * R.uniform(.7, 1.3, (n, 1)), wide=.36)

def thing(name):
    from kit import plain, sphere
    if name.startswith('tomruk'):
        D = load('dag'); L = int(name[-1]); h = L / 2 - .10; D.trunk((-h, 0, .02), (h, .02, .0), .345, .325, 20 + L, False); D.trunk((-h * .4, .1, .26), (-h * .4 - .10, .16, .50), .07, .05, 8, False)
        # Üstündeki yosun: kısa tutamlar.
        C = load('cit'); R = np.random.default_rng(L); n = 2600 * L; x = R.uniform(-h, h, n); a = R.normal(0, .55, n); m = np.sin(x * 4 + L) + .7 * np.sin(x * 9.1 + a * 2) > .25; x, a = x[m], a[m]; n = len(x); P = np.c_[x, np.sin(a) * .34, np.cos(a) * .34 + .012]; N = np.c_[np.zeros(n), np.sin(a), np.cos(a)]; C.leaves(P, N + R.normal(0, .5, (n, 3)), R.normal(0, 1, (n, 3)), R.uniform(.03, .055, n), np.array([.10, .17, .018]) * R.uniform(.6, 1.5, (n, 1)), wide=.3)
    elif name == 'yaprak':
        # Nilüfer: üç büyük yaprak ve bir çiçek. Yapraklar yarıklı daire, damarlı.
        from kit import mesh, painted
        C = load('cit'); R = np.random.default_rng(4)
        for q, (cx, cy, r, a0, z) in enumerate(((0, 0, .46, -.6, .03), (.34, .30, .20, 2.2, .015), (-.38, -.26, .17, 1.2, .012))):
            nr, na = 26, 180; t, a = np.meshgrid(np.linspace(0, 1, nr), np.linspace(.14, 2 * math.pi - .14, na), indexing='ij'); rr = r * t * (1 + .025 * np.sin(a * 7 + q) * t); vz = .012 * np.sin(a * 11) * t ** 2 + .045 * t ** 6 + .010 * np.abs(np.sin(a * 9)) * t; V = np.c_[(cx + rr * np.cos(a + a0)).ravel(), (cy + rr * np.sin(a + a0)).ravel(), (z + vz).ravel()]; i = np.arange((nr - 1) * na); i = i[i % na < na - 1]; F = np.c_[i, i + na, i + na + 1, i + 1]; vein = np.abs(np.sin(a * 9)) ** .35; c = (np.array([.085, .25, .035]) * (.72 + .5 * vein[..., None]) * (1.15 - .3 * t[..., None])).reshape(-1, 3); c = c * (1 - .5 * np.clip(t.reshape(-1, 1) - .93, 0, 1) * 14 * .3); mesh('yaprak', V, F, c.clip(0, 1), painted(.28))
        for n, l, up, w in ((9, .17, .5, .32), (8, .14, 1.1, .34), (6, .10, 2.2, .36)):
            g = np.arange(n) * 2 * math.pi / n + up; P = np.tile([.30, .27, .05], (n, 1)); d = np.c_[np.cos(g), np.sin(g), np.full(n, up)]; C.leaves(P, d, np.c_[-np.cos(g) * up, -np.sin(g) * up, np.ones(n)], np.full(n, l), np.tile([.92, .55, .66], (n, 1)), wide=w, curl=-.2)
        sphere((.30, .27, .085), .03, plain((.95, .66, .05), .7))
    elif name == 'cam':
        # Yazlık çam: dal katları, her dalda iğne demetleri.
        from kit import hairs, painted
        D = load('dag'); R = np.random.default_rng(6); H = 2.15; D.trunk((0, 0, 0), (.02, .01, H * .96), .075, .012, 5, False); pts, col = [], []
        for z in np.linspace(.32, H - .04, 25):
            k = 1 - (z - .25) / (H - .2); n = int(9 + 13 * k); r = .62 * k ** .8 + .03
            for i in range(n):
                a = 2 * math.pi * (i + R.random() * .7) / n; L = r * R.uniform(.82, 1.1); q = np.linspace(0, 1, 12)
                for u in q[1:]:
                    p = np.array([math.cos(a) * L * u, math.sin(a) * L * u, z - .30 * L * u ** 1.4 + .10 * L * u ** 3])
                    for s in range(int(22 + 16 * (1 - u))): d = np.array([math.cos(a), math.sin(a), .1]) * .8 + R.normal(0, .62, 3); d /= np.linalg.norm(d); l = R.uniform(.045, .085); pts.append(p + d * l * np.linspace(0, 1, 3)[:, None]); col.append(np.array([.030, .095, .030]) * R.uniform(.6, 1.35) + np.array([.07, .10, .01]) * max(0, u - .72) * 2.2)
        pts = np.array(pts); hairs(pts, np.array(col), np.full(len(pts), .0045), painted(.55), .45)
    elif name == 'kaya':
        D = load('dag'); D.boulder((0, .02, .22), (.42, .34, .36), 5, (.27, .255, .235), .0, 6); D.boulder((.32, -.20, .07), (.16, .14, .13), 9, (.25, .235, .215), .0, 5); C = load('cit'); R = np.random.default_rng(2); n = 900; a = R.uniform(0, 2 * math.pi, n); P = np.c_[np.cos(a) * R.uniform(.34, .50, n), np.sin(a) * R.uniform(.28, .42, n), np.zeros(n)]; C.leaves(P, np.c_[R.normal(0, .35, (n, 2)), np.ones(n)], R.normal(0, 1, (n, 3)), R.uniform(.06, .14, n), np.array([.09, .19, .02]) * R.uniform(.6, 1.4, (n, 1)), wide=.10)
    elif name == 'kutuk':
        D = load('dag'); D.trunk((0, 0, -.02), (.02, .01, .42), .33, .27, 12, False); [D.trunk((math.cos(a) * .18, math.sin(a) * .18, .13), (math.cos(a) * .46, math.sin(a) * .46, -.02), .11, .05, 13 + i, False) for i, a in enumerate((.3, 1.5, 2.6, 3.9, 5.2))]; C = load('cit'); R = np.random.default_rng(3); n = 900; a = R.uniform(0, 2 * math.pi, n); P = np.c_[np.cos(a) * R.uniform(.30, .52, n), np.sin(a) * R.uniform(.30, .52, n), np.zeros(n)]; C.leaves(P, np.c_[R.normal(0, .35, (n, 2)), np.ones(n)], R.normal(0, 1, (n, 3)), R.uniform(.06, .14, n), np.array([.09, .19, .02]) * R.uniform(.6, 1.4, (n, 1)), wide=.10)

def heaven():
    """Gökyüzü: üstte bulutlu mavi, ufukta koyu ağaçlar; boyada ve camda yansıyan budur."""
    import bpy
    w = bpy.data.worlds.new('gok'); bpy.context.scene.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; N.clear(); g = N.new('ShaderNodeTexCoord'); x = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Generated'], x.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.6; n.inputs['Detail'].default_value = 7; L.new(g.outputs['Generated'], n.inputs[0])
    def ramp(v, stops):
        r = N.new('ShaderNodeValToRGB'); L.new(v, r.inputs[0]); e = r.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for q, (p, c) in zip(e, stops): q.position = p; q.color = (*c, 1)
        return r.outputs[0]
    m = N.new('ShaderNodeMix'); m.data_type = 'RGBA'; L.new(ramp(x.outputs[2], [(0, (0, 0, 0)), (.16, (0, 0, 0)), (.30, (1, 1, 1))]), m.inputs[0]); L.new(ramp(n.outputs[0], [(.0, (.02, .035, .012)), (.5, (.05, .08, .03)), (.7, (.30, .36, .30))]), m.inputs[6]); L.new(ramp(n.outputs[0], [(.42, (.14, .30, .72)), (.52, (.30, .46, .80)), (.62, (1.0, 1.0, 1.0))]), m.inputs[7]); b = N.new('ShaderNodeBackground'); b.inputs[1].default_value = 1.05; L.new(m.outputs[2], b.inputs[0]); o = N.new('ShaderNodeOutputWorld'); L.new(b.outputs[0], o.inputs[0])

def sign():
    """Oyunun simgesi: yaya geçidi tabelası, yaya yerine maskotun başı."""
    import bpy
    from kit import plain, sphere, camera
    blue, white, grey, teal, dark = plain((.012, .10, .62), .3, Coat_Weight=.6), plain((.88, .89, .90), .35), plain((.5, .52, .56), .3, Metallic=1.), plain((.02, .55, .60), .3), plain((.01, .01, .02), .12, Coat_Weight=1.)
    block((0, 0, 1.42), (1.62, .10, 1.62), white, .05); block((0, -.045, 1.42), (1.50, .06, 1.50), blue, .028); bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.065, depth=1.6, location=(0, .10, .75)); o = bpy.context.object; o.data.shade_smooth(); o.data.materials.append(grey)
    for i in range(5): x = -.54 + i * .27; bpy.ops.mesh.primitive_cube_add(size=1, location=(x, -.085, .92)); o = bpy.context.object; o.scale = (.13, .03, .30); o.data.materials.append(white)
    sphere((0, -.10, 1.62), .36, white, (1, .42, .90)); sphere((0, -.205, 1.60), .27, dark, (1, .30, .74))
    for s in (1, -1): sphere((s * .10, -.285, 1.62), .042, plain((.1, .9, 1), .3, Emission_Color=(.1, .85, 1, 1), Emission_Strength=2.2), (.8, .4, 1.25)); sphere((s * .37, -.10, 1.60), .085, teal, (.6, .7, 1.1))
    sphere((0, -.10, 1.99), .055, teal, (1, .8, 1)); camera((-1.5, -9, 2.3), (0, 0, 1.08), 15.5)
def draw(name, path):
    if name == 'tabela':
        from kit import fresh, sun, render
        fresh(900, 900, 96, True, .1); heaven(); sun((.35, .75, -.62), 3.6, (1, .90, .76), 4); sign(); return render(path)
    import bpy
    from kit import fresh, sun, render
    span = dict(kamyon=3.6, otobus=4.4, lokomotif=5.0, vagon=4.9, tomruk4=4.6, tomruk3=3.6).get(name, 3.0); W = int(span * PPU); H = int(3.0 * PPU); fresh(W, H, 64, True, .15); heaven(); sun((.22, .42, -.80), 3.9, (1, .88, .70), 2)
    # Zemin, araçların altına yansıyan ışığı verir ama resme girmez.
    from kit import plain
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, -.005)); g = bpy.context.object; g.data.materials.append(plain((.16, .17, .15), .95)); g.visible_camera = False
    c = bpy.data.cameras.new('k'); c.type = 'ORTHO'; c.ortho_scale = span; o = bpy.data.objects.new('k', c); bpy.context.collection.objects.link(o); up = .55; d = np.array([0, -math.cos(PITCH), math.sin(PITCH)]); u = np.array([0, math.sin(PITCH), math.cos(PITCH)]); o.location = tuple(d * 20 + u * up); o.rotation_euler = (math.pi / 2 - PITCH, 0, 0); bpy.context.scene.camera = o
    if name in ('araba', 'kamyonet', 'minibus', 'kamyon', 'otobus', 'lokomotif', 'vagon'): car(name)
    elif name.startswith('agac'): leafy(name)
    else: thing(name)
    render(path)
if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == '--ciz': draw(sys.argv[2], sys.argv[3]); sys.exit()
    OUT.mkdir(parents=True, exist_ok=True); T = Path(tempfile.gettempdir()) / 'yol'; T.mkdir(exist_ok=True); J = OUT / 'olcu.json'
    for n in sys.argv[1:] or [*KEEP, 'tabela']:
        p = T / f'{n}.png'; subprocess.run([sys.executable, __file__, '--ciz', n, str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); W, H = i.size
        if n == 'tabela': i = i.resize((512, 512), Image.LANCZOS); i.save(OUT.parent / 'sprites' / 'tabela.webp', quality=86, method=6); print(n, i.size, flush=True); continue
        x0, y0, x1, y1 = i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox(); i = i.crop((x0, y0, x1, y1)); s = KEEP[n] / PPU; size = json.loads(J.read_text()) if J.exists() else {}
        size[n] = [round(v, 3) for v in ((x0 - W / 2) / PPU, (x1 - W / 2) / PPU, (H / 2 - y1) / PPU + .55, (H / 2 - y0) / PPU + .55)]; J.write_text(json.dumps(size)); i = i.resize((round(i.width * s), round(i.height * s)), Image.LANCZOS); i.save(OUT / f'{n}.webp', quality=84, method=6); print(n, i.size, flush=True)
