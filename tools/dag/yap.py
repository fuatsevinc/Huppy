# Karlı dağ yolunun resimlerini üretir (src/engine/runner3d.js). Kullanım: python3 tools/dag/yap.py [ad ...]. Gerekenler: pip install bpy scikit-image scipy pillow
# Hepsi kodla yontulur ve Cycles ile çizilir; dışarıdan resim ya da model alınmaz. -y kameraya bakar, z yukarıdır. Güneş hep sol ileride ve alçaktadır, oyundaki güneşle aynı.
import math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'dag'
SUN = (.62, -.70, -.36)
CARDS = {'cam-0': (640, 1152, 1024), 'cam-1': (640, 1152, 1024), 'cam-2': (640, 1152, 900), 'kaya-0': (900, 800, 640), 'kaya-1': (900, 800, 640), 'kutuk': (1000, 560, 768), 'kemer': (1000, 900, 768), 'bank-0': (900, 500, 512), 'bank-1': (900, 500, 512),
         'direk-0': (520, 2200, 1500), 'direk-1': (520, 2200, 1500), 'sarkit-0': (520, 2200, 1500), 'sarkit-1': (520, 2200, 1500)}

def fractal(P, f=1., oct=6, seed=0, gain=.5, ridge=False):
    from mathutils import noise as N, Vector
    o = Vector((seed * 13.7, seed * 5.1, seed * 9.3)); out = np.empty(len(P))
    for i, p in enumerate(P):
        v = Vector(p) * f + o; out[i] = N.ridged_multi_fractal(v, 1 / gain ** .0 * .9, 2.1, oct, 1., 2.) if ridge else N.fractal(v, .9, 2.1, oct)
    return out
def scene(w, h, spp=64):
    from kit import fresh, sun, sky, area
    s = fresh(w, h, spp, True, .4); sky((.42, .60, .95), .95); sun(SUN, 5.2, (1, .84, .62), 1.2); area((1.5, -9, 4), (0, 0, 1), 260, 7, (.80, .88, 1)); return s
def snowmat():
    from kit import mat
    def b(N, L):
        s = N.new('ShaderNodeBsdfPrincipled'); s.inputs['Base Color'].default_value = (.86, .90, .96, 1); s.inputs['Roughness'].default_value = .55; s.inputs['Subsurface Weight'].default_value = .35; s.inputs['Subsurface Radius'].default_value = (.03, .05, .08)
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 60; t.inputs['Detail'].default_value = 5; u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .25; u.inputs['Distance'].default_value = .02; L.new(t.outputs[0], u.inputs['Height']); L.new(u.outputs[0], s.inputs['Normal']); return s.outputs[0]
    return mat('kar', b)

def fir(seed, H=6.2, wide=1.55, bare=.32):
    """Kar yüklü ladin: dallar kat kat, iğneler tek tek, karlar dalların üstünde."""
    import bpy
    from kit import mesh, hairs, plain, painted, mat
    R = np.random.default_rng(seed); bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=.17, radius2=.015, depth=H, location=(0, 0, H / 2)); bpy.context.object.data.materials.append(plain((.055, .035, .025), .9))
    needles, col, wood, blobs = [], [], [], []; z = bare
    while z < H - .12:
        k = 1 - z / H; L = wide * k ** .82 + .05; n = int(6 + 5 * k); a0 = R.uniform(0, 6.28)
        for i in range(n):
            a = a0 + i / n * 6.283 + R.normal(0, .16); l = L * R.uniform(.78, 1.12); d = np.array([math.cos(a), math.sin(a), 0]); side = np.array([-d[1], d[0], 0]); t = np.linspace(0, 1, 9); droop = .34 * k + .10
            B = np.array([0, 0, z + R.normal(0, .03)]) + d * (l * t)[:, None] + np.array([0, 0, 1]) * (l * (-droop * t * 1.5 + droop * .9 * t ** 2.4))[:, None]; wood.append(B)
            m = max(5, int(l * 17))
            for j in range(m):
                u = (j + .6) / m; q = np.array([np.interp(u, t, B[:, c]) for c in range(3)])
                for s in (-1, 1):
                    tl = l * .40 * (1 - u) ** .7 * (.35 + .65 * min(1, u * 4)) + .07; e = d * .72 + side * s * .75 + np.array([0, 0, -.22 + R.normal(0, .1)]); e /= np.linalg.norm(e); c = int(tl * 125) + 7; v = R.random(c) * tl; p = q + e * v[:, None] + np.array([0, 0, -.18]) * (v ** 2)[:, None]
                    r = R.normal(0, 1, (c, 3)); g = e * .75 + r * .55 + np.array([0, 0, .06]); g /= np.linalg.norm(g, axis=1)[:, None]; ln = R.uniform(.055, .095, c)[:, None]; needles.append(np.stack([p, p + g * ln * .55, p + g * ln], 1)); col.append(np.array([.030, .062, .038]) * R.uniform(.55, 1.6, (c, 1)))
                if R.random() < .80: w = tl_ = l * .30 * (1 - u) ** .6 + .05; blobs.append((q + np.array([0, 0, .045]), w * R.uniform(.75, 1.15), a, R.uniform(.24, .4)))
        z += (.17 + .11 * k) * R.uniform(.85, 1.15)
    P, C = np.concatenate(needles), np.concatenate(col); hairs(P, C, np.full(len(P), .0072), painted(.55), .35); print('iğne', len(P), 'kar', len(blobs))
    W = np.stack(wood); hairs(W, np.tile((.05, .032, .022), (len(W), 1)), np.full(len(W), .022), painted(.9), .2)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3); o = bpy.context.object; v0 = np.array([v.co[:] for v in o.data.vertices]); f0 = np.array([p.vertices[:] for p in o.data.polygons]); bpy.data.objects.remove(o)
    V, F = [], []; k = 0
    for q, w, a, h in blobs:
        n = 1 + .30 * np.sin(v0 @ R.normal(0, 3.1, 3) + R.uniform(0, 6)) + .22 * np.sin(v0 @ R.normal(0, 5.5, 3)) + .12 * np.sin(v0 @ R.normal(0, 11, 3)); p = v0 * n[:, None] * [w, w * .72, w * h]; p[:, 2] = np.where(p[:, 2] < 0, p[:, 2] * .35, p[:, 2]); p[:, 2] -= .32 * p[:, 0] * (p[:, 0] > 0) + .25 * np.abs(p[:, 1]); c, s = math.cos(a), math.sin(a); p = np.c_[p[:, 0] * c - p[:, 1] * s, p[:, 0] * s + p[:, 1] * c, p[:, 2]]; V.append(p + q); F.append(f0 + k); k += len(v0)
    mesh('kar', np.concatenate(V), np.concatenate(F), None, snowmat())

def boulder(c, r, seed, col=(.17, .16, .155), snow=.55, sub=7, cuts=26, flat=0):
    """Düzlemlerle kesilmiş, çatlaklı kaya; üstüne bakan yüzlerde kar birikir."""
    import bpy
    from kit import mesh, mat
    R = np.random.default_rng(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub); o = bpy.context.object; v = np.array([p.co[:] for p in o.data.vertices]); f = np.array([p.vertices[:] for p in o.data.polygons]); bpy.data.objects.remove(o)
    d = np.full(len(v), 1.25); N = R.normal(0, 1, (cuts, 3)); N /= np.linalg.norm(N, axis=1)[:, None]
    for n, h in zip(N, R.uniform(.62, 1.0, cuts)): k = v @ n; d = np.minimum(d, np.where(k > .05, h / np.maximum(k, .05), 9))
    p = v * d[:, None]; p *= 1 + .10 * fractal(p, 1.6, 7, seed)[:, None] ; cr = fractal(p * [1, 1, 2.2], 1.3, 5, seed + 3, ridge=True); p *= 1 - .045 * np.clip(cr - 1.1, 0, 1.2)[:, None]; p = p * np.array(r)
    T = p[f]; fn = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); n = np.zeros_like(p)
    for i in range(3): np.add.at(n, f[:, i], fn)
    n /= np.linalg.norm(n, axis=1)[:, None]; g = fractal(p, 2.3, 5, seed + 9); s = np.clip((n[:, 2] + .30 * g - (1 - snow)) * 5, 0, 1); s = s * s * (3 - 2 * s); p = p + np.array([0, 0, 1]) * (s * .07 * min(r))[:, None] + n * (s * .015)[:, None]
    a = fractal(p, 5, 6, seed + 1); b = fractal(p, 1.2, 4, seed + 2); k = np.array(col) * (1 + .55 * a + .35 * b)[:, None] * np.where(cr > 1.6, .6, 1)[:, None]; li = np.clip((fractal(p, 3.1, 5, seed + 5) - .25) * 4, 0, 1)[:, None]; k = k * (1 - .5 * li) + np.array([.24, .20, .10]) * .5 * li; k = np.clip(k, .01, .8) * (1 - s[:, None]) + np.array([.88, .92, .97]) * s[:, None]
    def m(N_, L):
        q = N_.new('ShaderNodeBsdfPrincipled'); at = N_.new('ShaderNodeAttribute'); at.attribute_name = 'renk'; L.new(at.outputs['Color'], q.inputs['Base Color']); q.inputs['Roughness'].default_value = .78; t = N_.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 16; t.inputs['Detail'].default_value = 9; t.inputs['Roughness'].default_value = .68; u = N_.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .55; u.inputs['Distance'].default_value = .035; L.new(t.outputs[0], u.inputs['Height']); L.new(u.outputs[0], q.inputs['Normal']); return q.outputs[0]
    return mesh('kaya', p + np.array(c), f, k, mat('kaya', m))
def trunk(a, b, ra, rb, seed, snow=True):
    """Devrilmiş gövde: kabuk derin yarıklı, üstünde kar."""
    from kit import mesh, mat
    R = np.random.default_rng(seed); a, b = np.array(a, float), np.array(b, float); n, m = 340, 180; ax = b - a; L = np.linalg.norm(ax); ax /= L; up = np.array([0, 0, 1.]); up -= ax * (up @ ax); up /= np.linalg.norm(up); sd = np.cross(ax, up)
    t = np.repeat(np.linspace(0, 1, n), m); u = np.tile(np.linspace(0, 2 * np.pi, m, endpoint=False), n); q = np.c_[np.cos(u) * 2.6, np.sin(u) * 2.6, t * L * 1.1]; bark = fractal(q * [2.2, 2.2, .75], 1.4, 5, seed, ridge=True); r = (ra + (rb - ra) * t) * (1 + .055 * (bark - 1.2) + .06 * fractal(q, .5, 3, seed + 2))
    nz = np.cos(u); s = np.clip((nz + .22 * fractal(q, 1.3, 4, seed + 4) - .42) * 5, 0, 1) if snow else nz * 0; s = s * s * (3 - 2 * s); r = r + s * ra * .30
    p = a + ax * (t * L)[:, None] + up * (np.cos(u) * r)[:, None] + sd * (np.sin(u) * r)[:, None] + up * (.05 * np.sin(t * 5 + seed))[:, None]; i = np.arange((n - 1) * m); j = (i // m) * m + (i + 1) % m; F = np.c_[i, i + m, j + m, j]
    c = np.array([.115, .072, .048]) * (.45 + .75 * np.clip(bark - .5, 0, 1.4))[:, None]; c = c * (1 - s[:, None]) + np.array([.88, .92, .97]) * s[:, None]
    def mt(N_, L_):
        q = N_.new('ShaderNodeBsdfPrincipled'); at = N_.new('ShaderNodeAttribute'); at.attribute_name = 'renk'; L_.new(at.outputs['Color'], q.inputs['Base Color']); q.inputs['Roughness'].default_value = .8; x = N_.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = 22; x.inputs['Detail'].default_value = 8; w = N_.new('ShaderNodeBump'); w.inputs['Strength'].default_value = .5; w.inputs['Distance'].default_value = .02; L_.new(x.outputs[0], w.inputs['Height']); L_.new(w.outputs[0], q.inputs['Normal']); return q.outputs[0]
    M = mat('kabuk', mt); mesh('govde', p, F, c, M)
    # Kesik uçlar: halkalı açık odun.
    for e, rad, side in ((a, ra, -1), (b, rb, 1)):
        k, g = 60, 26; th = np.tile(np.linspace(0, 6.283, k, endpoint=False), g); rr = np.repeat(np.linspace(0, 1, g), k); P = e + ax * side * .012 + up * (np.cos(th) * rr * rad * 1.02)[:, None] + sd * (np.sin(th) * rr * rad * 1.02)[:, None]; I = np.arange((g - 1) * k); J = (I // k) * k + (I + 1) % k; mesh('uc', P, np.c_[I, J, J + k, I + k], np.array([.50, .33, .18]) * (.72 + .28 * np.sin(rr * 46 + .6 * np.sin(th * 3)))[:, None], M)
def pillar(r, z0, z1, seed):
    """Uçurum gibi katmanlı kaya sütunu. Boş ucu z1'dedir (z1 küçükse aşağı bakar), öbür ucu açıktır."""
    from kit import mesh, mat
    R = np.random.default_rng(seed); n, m = 1100, 300; t = np.repeat(np.linspace(0, 1, n), m); u = np.tile(np.linspace(0, 2 * np.pi, m, endpoint=False), n); z = z0 + (z1 - z0) * t; d = np.c_[np.cos(u), np.sin(u), z * 0]
    # Köşeli kesit: her katman kendi yüzleriyle kesilir, katman araları raf gibi girinti çıkıntı yapar.
    H = np.sort(R.uniform(min(z0, z1), max(z0, z1), 21)); wob = z + .10 * np.sin(u * 2 + seed) + .05 * np.sin(u * 5); k = np.searchsorted(H, wob); q = np.full(len(u), 9.)
    for j in range(len(H) + 1):
        w = k == j; a = np.sort(R.uniform(0, 6.283, 7)) + R.uniform(0, 1); h = R.uniform(.80, 1.08, 7) * R.uniform(.88, 1.12)
        for A, B in zip(a, h): c = np.cos(u[w] - A); q[w] = np.minimum(q[w], np.where(c > .25, B / np.maximum(c, .25), 9))
    q = np.minimum(q, 1.32); near = np.min(np.abs(wob[:, None] - H[None]), 1); P = np.c_[d[:, 0] * 2, d[:, 1] * 2, z * 1.6]; cr = fractal(P, 1.2, 6, seed + 1, ridge=True); g = fractal(P, 1.5, 7, seed + 2); q = q * (1 + .11 * g - .05 * np.clip(cr - 1.1, 0, 1.2) - .09 * np.exp(-(near / .035) ** 2))
    e = np.clip((t - .95) / .05, 0, 1); q = q * np.sqrt(np.clip(1 - e ** 3, 0, 1)) * (1 + .16 * np.exp(-((t - .93) / .05) ** 2)); p = np.c_[d[:, 0] * q * r, d[:, 1] * q * r, z + .10 * g * (e > 0) * e]
    i = np.arange((n - 1) * m); j = (i // m) * m + (i + 1) % m; F = np.c_[i, j, j + m, i + m] if z1 > z0 else np.c_[i, i + m, j + m, j]; G = p.reshape(n, m, 3); a, b = np.roll(G, -1, 1) - np.roll(G, 1, 1), np.gradient(G, axis=0); N = np.cross(a, b) * (1 if z1 > z0 else -1); N /= np.linalg.norm(N, axis=2)[..., None] + 1e-9; N = N.reshape(-1, 3)
    s = np.clip((N[:, 2] + .22 * fractal(p, 2.6, 4, seed + 5) - .42) * 4.5, 0, 1); s = s * s * (3 - 2 * s); p = p + np.c_[N[:, 0] * .05, N[:, 1] * .05, np.full(len(s), .065)] * s[:, None]
    a = fractal(p * [1, 1, .55], 4, 6, seed + 6); bands = np.sin(wob * 9 + 2 * g); c = np.array([.20, .185, .175]) * (1 + .55 * a + .14 * bands)[:, None] * np.where(cr > 1.7, .55, 1)[:, None]; ice = np.clip((fractal(p * [2.4, 2.4, .35], 1.6, 4, seed + 7) - .30) * 4, 0, 1)[:, None]; c = c * (1 - .55 * ice) + np.array([.62, .72, .84]) * .55 * ice; c = np.clip(c, .015, .8) * (1 - s[:, None]) + np.array([.88, .92, .97]) * s[:, None]
    def M(N_, L):
        x = N_.new('ShaderNodeBsdfPrincipled'); at = N_.new('ShaderNodeAttribute'); at.attribute_name = 'renk'; L.new(at.outputs['Color'], x.inputs['Base Color']); x.inputs['Roughness'].default_value = .72; o = N_.new('ShaderNodeTexNoise'); o.inputs['Scale'].default_value = 13; o.inputs['Detail'].default_value = 10; o.inputs['Roughness'].default_value = .7; w = N_.new('ShaderNodeBump'); w.inputs['Strength'].default_value = .7; w.inputs['Distance'].default_value = .05; L.new(o.outputs[0], w.inputs['Height']); L.new(w.outputs[0], x.inputs['Normal']); return x.outputs[0]
    return mesh('sutun', p, F, c, mat('sutun', M))
def drift(c, r, seed):
    import bpy
    from kit import mesh
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6); o = bpy.context.object; v = np.array([p.co[:] for p in o.data.vertices]); f = np.array([p.vertices[:] for p in o.data.polygons]); bpy.data.objects.remove(o); p = v * (1 + .16 * fractal(v, 1.3, 5, seed))[:, None] * np.array(r); return mesh('kar', p + np.array(c), f, None, snowmat())

def draw(name, path):
    import bpy
    from kit import camera, render
    if name == 'ufuk': return horizon(path)
    w, h, _ = CARDS[name]; scene(w, h)
    if name[:3] == 'cam': i = int(name[-1]); H = (6.4, 5.6, 4.6)[i]; fir(i + 3, H, (1.62, 1.75, 1.35)[i]); drift((0, 0, 0), (.9, .8, .16), i); camera((0, -26, 2.4), (0, 0, H / 2 - .08), 2 * math.degrees(math.atan(H * .555 / 26)))
    elif name[:4] == 'kaya': i = int(name[-1]); boulder((0, 0, .62), (.78, .62, .80 + .1 * i), 11 + i * 6, snow=.5); boulder((.55 - 1.1 * i, -.28, .22), (.42, .36, .36), 31 + i, snow=.5, sub=6); boulder((-.5 + i, -.32, .14), (.27, .25, .22), 41 + i, snow=.45, sub=6); camera((0, -11, 2.5), (0, 0, .66), 14.5)
    elif name == 'kutuk': trunk((-1.12, .05, .30), (1.12, -.05, .28), .27, .24, 4); trunk((.15, -.1, .42), (.38, -.36, .78), .055, .035, 9, False); camera((0, -11, 2.5), (0, 0, .30), 13.4)
    elif name == 'kemer':
        trunk((-1.16, .06, 1.42), (1.16, -.02, 1.50), .23, .20, 6); boulder((-1.0, .02, .48), (.24, .3, .80), 71, snow=.35, sub=6); boulder((1.0, .02, .52), (.24, .3, .84), 75, snow=.35, sub=6);
        # Gövdeden sarkan buzlar.
        from kit import plain
        R = np.random.default_rng(5); ice = plain((.75, .88, 1), .05, Transmission_Weight=.75, IOR=1.31)
        for x in np.linspace(-.78, .78, 17): l = R.uniform(.08, .30); bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=.022, radius2=.002, depth=l, location=(x + R.normal(0, .02), -.06, 1.25 - l / 2 + .02), rotation=(math.pi, 0, 0)); bpy.context.object.data.materials.append(ice)
        camera((0, -11, 2.5), (0, 0, .84), 14.6)
    elif name[:4] == 'bank': i = int(name[-1]); boulder((.35 - .8 * i, -.35, .30), (.42, .34, .34), 51 + i, snow=.55, sub=6); boulder((-.55 + .9 * i, -.42, .12), (.26, .22, .24), 61 + i, snow=.6, sub=6); boulder((.95 - 1.7 * i, -.2, .08), (.20, .18, .17), 65 + i, snow=.6, sub=6); camera((0, -11, 2.5), (0, 0, .22), 17)
    elif name[:5] == 'direk':
        # Karlı kaya sütunu: tepesi düz ve karlı, tabanı resmin altından taşar.
        i = int(name[-1]); pillar(.50, -6.2, 2.35, 91 + i * 4); camera((0, -40, .2), (0, 0, -1.35), 2 * math.degrees(math.atan(3.95 / 40)))
    elif name[:6] == 'sarkit':
        # Yukarıdan sarkan kaya: ucunda buz sarkıtları, üstü resmin dışında kalır.
        from kit import plain
        i = int(name[-1]); pillar(.50, 6.2, -1.85, 131 + i * 4); R = np.random.default_rng(8 + i); ice = plain((.75, .88, 1), .05, Transmission_Weight=.75, IOR=1.31)
        for _ in range(34): a, q = R.uniform(0, 6.283), R.uniform(0, .44); l = R.uniform(.14, .50) * (1.15 - q); bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=R.uniform(.03, .055), radius2=.003, depth=l, location=(math.cos(a) * q, math.sin(a) * q - .05, -1.72 + q * .25 - l / 2), rotation=(math.pi, 0, 0)); bpy.context.object.data.materials.append(ice)
        camera((0, -40, 1.4), (0, 0, 1.55), 2 * math.degrees(math.atan(3.95 / 40)))
    render(path)

def horizon(path):
    """Sis içindeki sıradağlar, ortada derin vadi. 180 derece genişlik, -32 ile 58 derece arası yükseklik."""
    import bpy
    from kit import fresh, sun, mat, mesh
    s = fresh(3072, 1536, 40, False, .1); s.cycles.max_bounces = 3; na, nr = 1500, 760; az = np.linspace(-1.68, 1.68, na); rad = np.geomspace(420, 26000, nr); A_, R_ = np.meshgrid(az, rad); X, Y = np.sin(A_) * R_, np.cos(A_) * R_
    def vec(P, f, o, seed, ridge=True):
        from scipy.ndimage import map_coordinates
        out = 0; amp = 1; w = 1; rng = np.random.default_rng(seed)
        for k in range(o):
            g = rng.random((256, 256)); q = [(P[0] * f + 97 * k) % 256, (P[1] * f + 53 * k) % 256]; n = map_coordinates(g, q, order=3, mode='grid-wrap') * 2 - 1
            if ridge: n = 1 - np.abs(n) * 1.55; n = np.clip(n, 0, 1) ** 2 * w; w = np.clip(n * 1.7, 0, 1)
            out = out + n * amp; amp *= .5; f *= 2.03
        return out
    W = (X + 420 * vec((X, Y), 1 / 2600, 3, 5, False), Y + 420 * vec((X, Y), 1 / 2600, 3, 6, False)); mt = vec(W, 1 / 4300, 9, 11); big = vec((X, Y), 1 / 9000, 2, 3, False); far = np.clip((R_ - 1500) / 7000, 0, 1); valley = np.clip(np.abs(X + 500 * np.sin(Y / 2100)) / (900 + R_ * .20), 0, 1) ** 1.35
    H = -760 + valley * (260 + (1300 + 1300 * far) * mt * (.75 + .35 * big)) + 40 * vec(W, 1 / 300, 5, 8, False) * valley; H = np.where(R_ > 14000, np.maximum(H, -500 + mt * 1300 * np.clip((R_ - 14000) / 5000, 0, 1)), H)
    dHr = np.gradient(H, axis=0) / np.gradient(R_, axis=0); dHa = np.gradient(H, axis=1) / (np.gradient(A_, axis=1) * R_); steep = 1 / np.sqrt(1 + dHr ** 2 + dHa ** 2); n1 = vec((X, Y), 1 / 420, 6, 21, False)
    snow = np.clip((steep + .16 * n1 - .54) * 6, 0, 1); rock = np.array([.13, .135, .155]) * (1 + .5 * n1)[..., None]; C = rock * (1 - snow[..., None]) + np.array([.82, .87, .95]) * snow[..., None]
    grain = np.random.default_rng(4).random(H.shape); wood = np.clip((-330 + 260 * n1 - H) / 160, 0, 1) * np.clip((steep - .52) * 8, 0, 1) * np.clip((valley - .015) * 20, 0, 1); wood = wood * (.62 + .38 * (grain > .35)); C = C * (1 - wood[..., None]) + np.array([.030, .050, .055]) * (.6 + 1.0 * grain)[..., None] * wood[..., None]
    H = H + wood * 16 * grain; Hz = 1 - np.exp(-(R_ / 15000) ** 1.25); low = np.clip((-250 - H) / 520, 0, 1) * np.clip(R_ / 5000, 0, 1) * .4; Hz = np.clip(Hz + low * (1 - Hz), 0, .97)
    i = np.arange((nr - 1) * na).reshape(nr - 1, na)[:, :-1].ravel(); F = np.c_[i, i + 1, i + na + 1, i + na]
    def m(N, L):
        q = N.new('ShaderNodeBsdfDiffuse'); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; L.new(a.outputs['Color'], q.inputs[0]); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (.47, .62, .84, 1); e.inputs[1].default_value = .92; z = N.new('ShaderNodeAttribute'); z.attribute_name = 'sis'; x = N.new('ShaderNodeMixShader'); L.new(z.outputs['Fac'], x.inputs[0]); L.new(q.outputs[0], x.inputs[1]); L.new(e.outputs[0], x.inputs[2]); return x.outputs[0]
    o = mesh('dag', np.c_[X.ravel(), Y.ravel(), H.ravel()], F, C.reshape(-1, 3).clip(0, 1), mat('dag', m)); at = o.data.attributes.new('sis', 'FLOAT', 'POINT'); at.data.foreach_set('value', Hz.ravel().astype(np.float32)); sun((.86, -.10, -.40), 5.6, (1, .84, .64), .6)   # yandan gelir ki yamaçlar ışık alsın
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; N.clear(); out = N.new('ShaderNodeOutputWorld'); bg = N.new('ShaderNodeBackground'); g = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Generated'], sp.inputs[0]); ramp = N.new('ShaderNodeValToRGB'); L.new(sp.outputs[2], ramp.inputs[0]); E = ramp.color_ramp.elements; E[0].position = 0; E[0].color = (.66, .76, .90, 1); E[1].position = .75; E[1].color = (.055, .17, .50, 1); e = E.new(.16); e.color = (.36, .55, .85, 1)
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.6, 1.6, 7.5); L.new(g.outputs['Generated'], mp.inputs[0]); t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 2.1; t.inputs['Detail'].default_value = 12; t.inputs['Roughness'].default_value = .62; t.inputs['Distortion'].default_value = .35; L.new(mp.outputs[0], t.inputs[0]); c = N.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].position = .56; c.color_ramp.elements[1].position = .84; L.new(t.outputs[0], c.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(c.outputs[0], mx.inputs[0]); L.new(ramp.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (1.0, .95, .90, 1); L.new(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = .95; L.new(bg.outputs[0], out.inputs[0])
    k = bpy.data.cameras.new('k'); k.type = 'PANO'; k.panorama_type = 'EQUIRECTANGULAR'; k.longitude_min, k.longitude_max, k.latitude_min, k.latitude_max = -math.pi / 2, math.pi / 2, math.radians(-32), math.radians(58); k.clip_end = 60000; o = bpy.data.objects.new('k', k); bpy.context.collection.objects.link(o); o.rotation_euler = (math.pi / 2, 0, 0); s.camera = o; s.render.filepath = path; s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)

def snowtex():
    """Kar yüzeyinin döşenen dokusu: r yükseklik, g ve b eğim, a pırıltı."""
    n = 512; R = np.random.default_rng(3); f = np.fft.fftfreq(n)[:, None] ** 2 + np.fft.fftfreq(n)[None] ** 2; f = np.sqrt(f) * n; f[0, 0] = 1; w = np.fft.fft2(R.normal(size=(n, n))); k = lambda p, lo, hi: (lambda h: (h - h.mean()) / h.std())(np.fft.ifft2(w * f ** -p * np.exp(-(f / hi) ** 2) * (1 - np.exp(-(f / lo) ** 2))).real); h = k(1.7, 2, 60) + .30 * k(.5, 30, 160); gx, gy = np.roll(h, -1, 1) - np.roll(h, 1, 1), np.roll(h, -1, 0) - np.roll(h, 1, 0); q = lambda a, s: np.clip(.5 + a * s, 0, 1)
    spark = (R.random((n, n)) > .985) * R.random((n, n)); return Image.fromarray((np.stack([q(h, .16), q(gx, .5), q(gy, .5)], -1) * 255).astype(np.uint8)), Image.fromarray((spark * 255).astype(np.uint8))
if __name__ == '__main__':
    sys.path.insert(0, str(HERE.parent / 'yaban'))
    if len(sys.argv) > 2 and sys.argv[1] == '--ciz': draw(sys.argv[2], sys.argv[3]); sys.exit()
    OUT.mkdir(parents=True, exist_ok=True); T = Path(tempfile.gettempdir()) / 'dag'; T.mkdir(exist_ok=True)
    for n in sys.argv[1:] or [*CARDS, 'ufuk', 'kar']:
        if n == 'kar': i, _ = snowtex(); i.save(OUT / 'kar.webp', quality=92, method=6); continue
        p = T / f'{n}.png'; subprocess.run([sys.executable, __file__, '--ciz', n, str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p)
        if n == 'ufuk': i = i.convert('RGB').resize((2560, 1280), Image.LANCZOS); i.save(OUT / 'ufuk.webp', quality=84, method=6)
        else:
            i = i.convert('RGBA'); a = i.getchannel('A').point(lambda v: 255 if v > 10 else 0); i = i.crop(a.getbbox()); k = min(1, CARDS[n][2] / max(i.size)); i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS); i.save(OUT / f'{n}.webp', quality=84, method=6)
        print(n, i.size, flush=True)
