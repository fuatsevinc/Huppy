# Telli Hayvanlar oyununun gerçeğe yakın uzun hayvanları. Kullanım: python3 telli.py [ad ...]
# Hayvan yandan görünür ve dümdüz yatar: kuyruğu solda, başı sağda; oyun (src/engine/crawl.js) resmi dilimleyip gövdeyi kıvırır.
# Satırlar yürüyüşün adımlarıdır; ikinci yarısında ağız açıktır, hayvan şarkı söyler. Bölümlerin eni crawl.js içindeki BEASTS ile aynı olmalı.
import math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'sprites'
TALL, SCALE = 190, 1.3
SIZE = dict(yilan=(200, 120, 110), tirtil=(180, 112, 100), kertenkele=(60, 160, 260), timsah=(60, 160, 300), kirkayak=(170, 160, 110), solucan=(120, 120, 200), semender=(60, 170, 255), bukalemun=(90, 110, 245))
STEPS = dict(yilan=1, solucan=1)
A, PI, TAU = np.array, math.pi, math.tau
def ease(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): t = np.asarray(t)[..., None]; return A(a, float) * (1 - t) + A(b, float) * t
def loop(x, a, w): return (x - a) % w

def scene():
    from kit import sky, sun, area
    sky((.72, .82, 1), .75); sun((.35, .75, -1), 3.6, (1, .93, .82), 9); sun((-.8, -.2, -.1), 1.1, (.7, .82, 1), 25); area((1, -5, 3), (2, 0, 0), 90, 4, (1, .96, .9))
# Yüzeyi pullu ya da pürüzlü deri. pul: hücre sıklığı, 0 ise yalnızca ince pürüz.
def hide(rough=.4, pul=0, bump=.5, coat=.25, sss=.08):
    from kit import mat
    def b(N, L):
        s = N.new('ShaderNodeBsdfPrincipled'); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; s.inputs['Roughness'].default_value = rough; s.inputs['Coat Weight'].default_value = coat; s.inputs['Coat Roughness'].default_value = .2; s.inputs['Subsurface Weight'].default_value = sss; s.inputs['Subsurface Radius'].default_value = (.06, .03, .02)
        c = N.new('ShaderNodeTexCoord'); u = N.new('ShaderNodeBump'); u.inputs['Distance'].default_value = .02; u.inputs['Strength'].default_value = bump; L.new(u.outputs[0], s.inputs['Normal'])
        if pul:
            v = N.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = pul; L.new(c.outputs['Object'], v.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (0, 0, 0, 1); r.color_ramp.elements[1].position = .22; L.new(v.outputs[0], r.inputs[0]); L.new(r.outputs[0], u.inputs['Height'])
            m = N.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = 'MULTIPLY'; m.inputs[0].default_value = .5; L.new(a.outputs['Color'], m.inputs[6]); L.new(r.outputs[0], m.inputs[7]); L.new(m.outputs[2], s.inputs['Base Color'])
        else:
            t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 22; t.inputs['Detail'].default_value = 5; L.new(c.outputs['Object'], t.inputs['Vector']); L.new(t.outputs[0], u.inputs['Height']); L.new(a.outputs['Color'], s.inputs['Base Color'])
        return s.outputs[0]
    return mat('deri', b)
# x boyunca uzanan boru. a: 0 kameraya, artı yukarıya bakar. rad(x, a), col(x, a) dizi alır.
def hull(x0, x1, rad, col, m, squash=1, dx=.0042, M=260):
    from kit import mesh
    n = int((x1 - x0) / dx); X, B = np.meshgrid(np.linspace(x0, x1, n), np.linspace(-PI, PI, M, endpoint=False), indexing='ij'); r = np.maximum(rad(X, B), .002); v = np.stack([X, -np.cos(B) * r * squash, np.sin(B) * r], -1).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(n - 1), np.arange(M), indexing='ij'); i, j = i.ravel(), j.ravel(); k = (j + 1) % M; f = np.c_[i * M + j, i * M + k, (i + 1) * M + k, (i + 1) * M + j]; return mesh('boru', v, f, col(X, B).reshape(-1, 3), m)
def solid(parts, m, paint=None, step=.013):
    from kit import surface, blend, mesh
    v, f, n = surface(parts, step); c, _, _ = blend(parts, v, .02); return mesh('govde', v, f, np.clip(paint(v, c) if paint else c, 0, 1), m)
def turn(parts, o, a):   # ağız açılınca çene dönsün
    c, s = math.cos(a), math.sin(a); R = A([[c, 0, s], [0, 1, 0], [-s, 0, c]]); o = A(o, float); out = []
    for p in parts:
        q = dict(p)
        for n in ('c', 'a', 'b'):
            if n in q: q[n] = R @ (q[n] - o) + o
        if 'c' in q: q['rot'] = (q['rot'][0], q['rot'][1] - a, q['rot'][2])
        out.append(q)
    return out
def eye(c, r, iris, slit=False, look=.25):
    from kit import plain, sphere
    sphere(c, r, plain(iris, .12, Coat_Weight=1., Coat_Roughness=.0)); p = (c[0] + r * look, c[1] - r * .62, c[2] + r * .05); sphere(p, r * .62, plain((.004, .004, .005), .03, Coat_Weight=1., Coat_Roughness=.0), scale=(.42 if slit else .9, .7, 1)); sphere((c[0] - r * .28, c[1] - r * .93, c[2] + r * .4), r * .16, plain((1, 1, 1), .1, Emission_Color=(1, 1, 1, 1), Emission_Strength=3.))
def gum(): from kit import plain; return plain((.62, .16, .17), .25, Coat_Weight=.8, Subsurface_Weight=.2)
def fork(x, z, a=0):
    from kit import bone; m = hide(.3, 0, 0, .6); red = (.55, .03, .05); e = (x + .26, -.02, z - .02 + a); solid([bone((x, -.02, z), e, .013, .012, red, k=.01), bone(e, (x + .36, -.05, z + .035 + a), .011, .005, red, k=.01), bone(e, (x + .37, .0, z - .05 + a), .011, .005, red, k=.01)], m, step=.006)
# Bacak: kalçadan ayağa. ph adımın yeri, front ön bacak. floor ayağın bastığı yer.
def limb(x, y, z, ph, front, col, r=.07, floor=-.62, toe=.15, reach=.2, grip=False, claw=None):
    from kit import bone, ball
    fx = x + reach * math.cos(ph) + (.05 if front else -.05); fz = floor + max(0, math.sin(ph)) * .15; s = -1 if y < 0 else 1; h, f = A((x, y, z), float), A((fx, y + s * .1, fz + .05)); kn = (h + f) / 2 + A(((-.13 if front else .15), s * .09, .03)); P = [bone(h, kn, r * 1.3, r * .85, col, k=.05), bone(kn, f, r * .85, r * .6, col, k=.03)]
    if grip: return P + [bone(f, f + A((d, -.02 * s, -.09)), r * .7, r * .5, col, k=.02) for d in (-.08, .09)]
    for i in range(4):
        a = -.55 + i * .42; b = f + A((toe * math.cos(a), s * .02 + math.sin(a) * toe * .9, -.045)); P.append(bone(f, b, r * .42, r * .24, col, k=.015))
        if claw: P.append(bone(b, b + A((.04, 0, -.025)), r * .2, .004, claw, k=.004))
    return P

def yilan(ph, sing, W, t, m):
    from kit import ball, bone, plain
    rad = lambda x: .29 * ease(-.25, t * .95, x) ** .85 * (1 - .42 * ease(W - 1.08, W - .66, x)) + .012; n = 24; L = .1
    def cell(x, a): p, q = x / L + a * n / TAU / 1, x / L - a * n / TAU; return np.abs(np.sin(PI * p) * np.sin(PI * q)), p, q
    def height(x, a): h, _, _ = cell(x, a); belly = a < -1.25; b = np.abs(np.sin(PI * x / L)) ** .4; return np.where(belly, b * .012, np.minimum(h, .55) ** .5 * .021)
    def col(x, a):
        h, p, q = cell(x, a); cx = (np.floor(p) + np.floor(q) + 1) / 2 * L; ca = (np.floor(p) - np.floor(q)) * TAU / n / 2; ca = np.where(np.abs(ca - a) > PI, a, ca); u = (loop(cx, t, .6) - .3) / .21; v = (ca - 1.2) / 1.05; d = u * u + v * v; e = ((loop(cx, t + .3, .6) - .3) / .1) ** 2 + ((ca + .45) / .34) ** 2
        c = mix((.62, .25, .06), (.75, .42, .16), ease(-.2, -1.2, a)); c = np.where(((d < 1.35) | (e < 1.4))[..., None], A((.035, .012, .008)), c); c = np.where(((d < .95) | (e < .8))[..., None], A((.46, .055, .02)), c); chk = (np.floor(x / L) + np.floor(a * 3)) % 2; c = np.where((a < -1.25)[..., None], np.where((chk > 0)[..., None], A((.75, .66, .5)), A((.1, .07, .06))), c); return c * (.45 + .55 * np.minimum(1, h * 2.2))[..., None]
    skin = hide(.32, 0, .05, .35); hull(.03, W - .62, lambda x, a: rad(x) + height(x, a) * np.minimum(1, rad(x) / .2), col, skin, dx=.0036, M=420)
    X = W - .5; o, r = (.6, .22, .05), (.42, .05, .02); up = [ball((X - .12, 0, .035), (.33, .26, .215), o, k=.12), bone((X, 0, .035), (X + .3, 0, .01), .185, .105, o, k=.1), ball((X + .02, -.13, .12), (.14, .08, .06), o, k=.05), ball((X + .02, .13, .12), (.14, .08, .06), o, k=.05)]; dn = turn([bone((X - .28, 0, -.09), (X + .28, 0, -.075), .125, .075, (.8, .6, .38), k=.06)], (X - .3, 0, -.06), .5 if sing else 0)
    def pt(P, c): u = np.abs(P[:, 2] - .11 - (P[:, 0] - X) * .1) < .035; c = np.where((u & (P[:, 0] < X + .02) & (P[:, 1] < 0))[:, None], A((.05, .012, .01)), c); top = ((P[:, 0] - X + .15) / .16) ** 2 + (P[:, 1] / .13) ** 2 < 1; return np.where((top & (P[:, 2] > .12))[:, None], A((.4, .05, .02)), c)
    if sing: solid(up, hide(.32, 17, .45, .35), pt); solid(dn, hide(.32, 17, .45, .35), step=.01); solid(turn([ball((X, 0, -.045), (.24, .1, .035), (.7, .2, .2))], (X - .3, 0, -.06), .42), gum()); solid([ball((X, 0, -.06), (.25, .12, .05), (.6, .2, .2))], gum()); fork(X + .1, -.12, -.05)
    else: solid(up + dn, hide(.32, 17, .45, .35), pt)
    eye((X + .05, -.172, .085), .058, (.72, .2, .03)); sphere_((X + .33, -.085, .03), .012)
def sphere_(c, r, col=(.01, .005, .005)): from kit import sphere, plain; sphere(c, r, plain(col, .5))

def tirtil(ph, sing, W, t, m):
    from kit import ball, bone, sphere, plain
    w = m / 4; g, bl, o = (.3, .56, .06), (.008, .009, .008), (.85, .2, .01)
    rad = lambda x: (.31 * ease(0, .5, x) ** .55 + .01) * (1 - .2 * ease(W - .9, W - .5, x)) * (.9 + .1 * np.abs(np.sin(PI * (x - t) / w)) ** .5)
    def col(x, a):
        u = loop(x, t, w) / w; band = np.abs(u - .5 - .05 * np.sin(a * 5)) < .17; dots = band & (np.abs(loop(a + .2, 0, .62) - .31) < .13) & (np.abs(u - .47) < .1); seam = np.minimum(u, 1 - u) < .035; c = mix(g, (.5, .72, .2), ease(-.3, -1.4, a)); c = np.where(seam[..., None], A((.03, .06, .01)), c); c = np.where((band & (a > -1.5))[..., None], A(bl), c); return np.where(dots[..., None], A(o), c)
    hull(.05, W - .42, lambda x, a: rad(x), col, hide(.42, 0, .25, .2, .2)); skin = hide(.4, 0, .2, .2, .15); i = -int((t - .2) / w); P = []
    while True:
        x = t + (i + .5) * w
        if x > W - .62: break
        a = ph + i * PI / 2; dx, up = .045 * math.cos(a), .05 * max(0, math.sin(a)); r = float(rad(A(x)))
        for y in (-.15, .13): P += [bone((x, y, -r + .07), (x + dx, y * 1.15, -r - .07 + up), .085, .06, g, k=.03), ball((x + dx, y * 1.15, -r - .1 + up), (.075, .06, .028), bl, k=.015)]
        i += 1
    solid(P, skin); X = W - .4; Q = []
    for j in range(3):
        x = W - .6 + j * .11; a = ph + j * 2; Q += [bone((x, y, -.2), (x + .05 + .03 * math.cos(a), y * 1.3, -.4 + .03 * math.sin(a)), .035, .01, bl, k=.02) for y in (-.12, .1)]
    solid(Q, skin, step=.009); P = [ball((X, 0, -.01), (.2, .215, .225), g, k=.05), ball((X + .1, 0, -.09), (.12, .13, .1), (.45, .62, .15), k=.06)]
    def pt(p, c): a = np.arctan2(p[:, 1], p[:, 2] + .02); return np.where(((np.abs(np.abs(a) - .75) < .16) | (np.abs(np.abs(a) - 1.6) < .12))[:, None] & (p[:, 0] < X + .16)[:, None], A(bl), c)
    solid(P, skin, pt); [sphere((X + .11 + .03 * math.cos(k), -.165 + .02 * k * .3, -.05 + .035 * math.sin(k * 1.3)), .017, plain(bl, .05, Coat_Weight=1.)) for k in range(4)]; eye((X + .09, -.155, .035), .047, (.02, .015, .01))
    if sing: solid([bone((X - .16, s * .03, .2), (X - .06, s * .1 - .02, .42), .045, .03, o, k=.02) for s in (-1, 1)] + [bone((X - .06, s * .1 - .02, .42), (X + .1, s * .16 - .02, .52), .03, .015, o, k=.02) for s in (-1, 1)], hide(.25, 0, 0, .8, .3), step=.01); solid([ball((X + .19, -.04, -.11), (.035, .06, .045), (.12, .02, .01))], gum(), step=.01)

# Dört ayaklı: kuyruk ucundan boyna uzanan gövde, iki yanda çapraz adımlarla yürüyen bacaklar.
def quad(W, T, rs, col, legs, ph, **o):
    from kit import bone
    xs = [x for x, _, _ in rs]; P = [bone((a[0], 0, a[2]), (b[0], 0, b[2]), a[1], b[1], col, k=.07) for a, b in zip(rs, rs[1:])]
    for y in (.14, -.14): P += limb(legs[0], y * o.get('wide', 1), -.02, ph + (PI if y > 0 else 0), False, o.get('leg', col), **o.get('limb', {})) + limb(legs[1], y * o.get('wide', 1), -.02, ph + (0 if y > 0 else PI), True, o.get('leg', col), **o.get('limb', {}))
    return P
def kertenkele(ph, sing, W, t, m):
    from kit import ball, bone
    T = W - 2.5; g, y = (.2, .42, .03), (.72, .7, .14); X = W - .52
    P = quad(W, T, [(.03, .008, -.02), (T * .5, .085, 0), (T, .16, 0), (T + .35, .245, .0), (T + .85, .27, 0), (T + 1.35, .23, .02), (W - .72, .165, .05), (X - .1, .17, .06)], g, (T + .3, T + 1.32), ph, limb=dict(r=.068, toe=.2, claw=(.05, .04, .03)))
    up = [ball((X - .05, 0, .07), (.25, .19, .17), g, k=.08), bone((X + .05, 0, .065), (X + .36, 0, .03), .15, .075, g, k=.08)]; dn = turn([bone((X - .2, 0, -.04), (X + .33, 0, -.03), .11, .06, y, k=.05)], (X - .22, 0, 0), .48 if sing else 0)
    R = np.random.default_rng(4); S = [(T + .1 + i * .19, z + .03 * R.random(), .05 + .02 * R.random()) for i in range(8) for z in ((.1, -.07) if i % 2 else (.02, -.15))]
    def pt(p, c):
        from kit import noise
        n = noise(p, 26); c = c * (1 + .3 * n[:, None]); c = np.where(((noise(p, 41) > .42) & (p[:, 2] > -.1))[:, None], c * .22, c); low = ease(-.08, -.24, p[:, 2]) * (np.abs(p[:, 1]) < .16); c = c * (1 - low[:, None]) + A(y) * low[:, None]
        for u, z, r in S: d = np.hypot(p[:, 0] - u, p[:, 2] - z); s = p[:, 1] < -.08; c = np.where(((d < r * 1.35) & s)[:, None], A((.01, .015, .02)), c); c = np.where(((d < r) & s)[:, None], A((.02, .28, .75)), c)
        return c
    s = hide(.38, 24, .4, .2)
    if sing: solid(P + up, s, pt); solid(dn, s, step=.01); solid([ball((X + .03, 0, .0), (.26, .11, .045), g)] + turn([ball((X + .05, 0, .005), (.24, .085, .035), g)], (X - .22, 0, 0), .42), gum())
    else: solid(P + up + dn, s, pt)
    eye((X + .06, -.142, .1), .052, (.75, .42, .05)); sphere_((X + .38, -.06, .06), .011)

def timsah(ph, sing, W, t, m):
    import bpy
    from kit import ball, bone, mesh, plain
    T = W - 2.9; g, y, d = (.12, .16, .05), (.6, .52, .25), (.05, .07, .025); X = W - .98
    P = quad(W, T, [(.03, .012, .0), (T * .5, .1, 0), (T, .19, 0), (T + .45, .275, -.02), (T + .95, .3, -.02), (T + 1.45, .245, 0), (X - .15, .2, .03)], g, (T + .4, T + 1.42), ph, wide=1.2, limb=dict(r=.088, toe=.18, claw=(.04, .035, .03), floor=-.66))
    up = [ball((X, 0, .06), (.27, .22, .17), g, k=.1), bone((X + .1, 0, .04), (X + .82, 0, .015), .15, .085, g, k=.08), ball((X + .84, 0, .05), (.1, .1, .07), g, k=.05), ball((X + .08, -.12, .2), (.12, .07, .085), g, k=.04), ball((X + .08, .12, .2), (.12, .07, .085), g, k=.04)]; H = (X - .16, 0, .0); an = .42 if sing else 0
    dn = turn([bone((X - .16, 0, -.07), (X + .82, 0, -.06), .125, .06, y, k=.05)], H, an)
    def pt(p, c):
        from kit import noise
        n = noise(p, 13); c = c * (1 + .45 * n[:, None]); st = (np.sin(p[:, 0] * 11 + noise(p, 6)) > .45) & (p[:, 2] > -.12); c = np.where(st[:, None], c * .35, c); low = ease(-.1, -.25, p[:, 2]) * (np.abs(p[:, 1]) < .2) * (p[:, 2] > -.4); return c * (1 - low[:, None]) + A(y) * low[:, None]
    s = hide(.5, 17, .6, .12)
    if sing: solid(P + up, s, pt); solid(dn, s, step=.011); solid([bone((X, 0, -.01), (X + .8, 0, -.02), .11, .055, g)] + turn([bone((X, 0, -.03), (X + .74, 0, -.025), .1, .05, g)], H, an * .93), gum())
    else: solid(P + up + dn, s, pt)
    def cone(b, tip, r, c, n=14): b, tip = A(b, float), A(tip, float); z = (tip - b) / np.linalg.norm(tip - b); u = np.cross(z, (0, 1, .01)); u /= np.linalg.norm(u); w = np.cross(z, u); q = [b + r * (u * math.cos(k / n * TAU) + w * math.sin(k / n * TAU)) for k in range(n)]; mesh('dis', A(q + [tip]), [[k, (k + 1) % n, n] for k in range(n)], None, c)
    tooth, sc = plain((.85, .8, .66), .3), plain(d, .55); c, z = math.cos(an), math.sin(an)
    for i in range(9): x = X + .2 + i * .077; k = .055 if i % 3 else .075; yy = -.125 + i * .0065; cone((x, yy, -.055 + i * .002), (x + .005, yy - .012, -.055 - k), .017, tooth)
    if sing:
        for i in range(8): x, zz = X + .22 + i * .078 - H[0], -.0; b = (H[0] + x * c + zz * z, -.1 + i * .006, H[2] - x * z + zz * c); cone(b, (b[0] + .06 * z, b[1] - .01, b[2] + .065), .016, tooth)
    rs = lambda x: np.interp(x, [0, T * .5, T, T + .45, T + .95, T + 1.45, X], [.01, .1, .19, .255, .28, .245, .2])
    x = .12
    while x < X - .2: r = float(rs(x)); h = .05 + .09 * float(ease(.05, .6, x) * (1 - .55 * ease(T, T + .5, x))); [cone((x, yy * r, r * (.96 if abs(yy) < .2 else .8)), (x - .035, yy * r * 1.15, r * (.96 if abs(yy) < .2 else .8) + h), .055, sc, 5) for yy in ((-.35, .3) if x > T - .1 else (0,))]; x += .125
    eye((X + .09, -.172, .215), .05, (.62, .5, .08), True); sphere_((X + .87, -.06, .115), .014)

def kirkayak(ph, sing, W, t, m):
    from kit import ball, bone
    w = m / 8; r1, r2, leg = (.5, .045, .012), (.2, .012, .008), (.85, .42, .03)
    rad = lambda x: (.225 * ease(0, .6, x) ** .55 + .01) * (.9 + .12 * np.sin(PI * loop(x, t, w) / w) ** .5)
    def col(x, a): u = loop(x, t, w) / w; c = mix(r1, r2, ease(.62, .95, u)); c = np.where((a < -.75)[..., None], A((.7, .3, .08)), c); return np.where((np.abs(a + .75) < .06)[..., None], c * .3, c)
    hull(.05, W - .55, lambda x, a: rad(x) * (1 + .1 * (np.abs(a) < .6)), col, hide(.2, 0, .06, .9, .05), squash=1.15); i = -int((t - .22) / w); P = []
    while True:
        x = t + (i + .5) * w
        if x > W - .72: break
        s = .55 + .45 * float(ease(0, .8, x))
        for near, a in ((1, ph + i * PI / 4), (0, ph + i * PI / 4 + PI)):
            dx, up = .1 * math.cos(a), .09 * max(0, math.sin(a)); y, z = (-.2, -.1) if near else (.2, .1); k = 1 if near else -1; kn = (x + dx * .4, y - k * .1 * s, z - k * .17 * s + up); f = (x + dx * 1.3 - .09 * s, y - k * .1 * s, z - k * .42 * s + up); P += [bone((x, y * .8, z * .9), kn, .034, .028, leg, k=.01), bone(kn, f, .028, .007, leg, k=.01)]
        i += 1
    solid(P, hide(.25, 0, .05, .7, .1), step=.011); X = W - .48; sk = hide(.18, 0, .05, 1, .05); solid([ball((X, 0, 0), (.22, .23, .17), r1, k=.05), ball((X + .1, 0, -.02), (.14, .17, .12), r1, k=.05)], sk)
    q = .06 * math.sin(ph); an = lambda s: [bone((X + .12 + .33 * a ** .9, s * (.08 + .1 * a), .07 + .34 * math.sin(a * 1.9) * (.9 if s < 0 else 1.15) + q * a), (X + .12 + .33 * (a + .12) ** .9, s * (.08 + .1 * (a + .12)), .07 + .34 * math.sin((a + .12) * 1.9) * (.9 if s < 0 else 1.15) + q * (a + .12)), .024 * (1.1 - a), .024 * (1 - a), leg, k=.006) for a in np.arange(0, .98, .12)]
    solid(an(-1) + an(1), sk, step=.008); o = .1 if sing else .03; solid([bone((X + .02, s * .15, -.1), (X + .2, s * .17, -.13 - o), .05, .035, (.75, .3, .03), k=.02) for s in (-1, 1)] + [bone((X + .2, s * .17, -.13 - o), (X + .31, s * .06, -.1 - o * .6), .035, .008, (.12, .02, .01), k=.02) for s in (-1, 1)], sk, step=.009)
    if sing: solid([ball((X + .22, -.03, -.05), (.035, .08, .05), (.1, .01, .01))], gum(), step=.01)
    eye((X + .1, -.185, .05), .036, (.01, .008, .006))

def solucan(ph, sing, W, t, m):
    from kit import ball
    w = m / 10; p, d = (.62, .2, .16), (.4, .085, .08); s0, s1 = W - 1.72, W - 1.2
    env = lambda x: ease(0, .4, x) ** .55 * np.sqrt(np.clip(1 - ((x - (W - .62)) / .58).clip(0) ** 2.6, 0, 1)) * (1 - .1 * ease(W - 1.2, W - .5, x)); sad = lambda x: ease(s0, s0 + .06, x) * (1 - ease(s1 - .06, s1, x))
    rad = lambda x, a: env(x) * (.25 + .035 * sad(x) + .012 * np.abs(np.sin(PI * (x - t) / w)) ** .5 * (1 - .75 * sad(x))) + (.03 * ease(W - .14, W - .05, x) if sing else 0)
    def col(x, a): c = mix(d, p, np.abs(np.sin(PI * (x - t) / w)) ** .7); c = c * (1 - sad(x)[..., None]) + A((.78, .3, .2)) * sad(x)[..., None]; c = c * (1 + .35 * ease(.6, -1.3, a))[..., None]; v = np.abs(a - 1.15 - .05 * np.sin(x * TAU / m * 3)) < .1; c = np.where(v[..., None], c * .6, c); return c * (1 - .25 * ease(W - .5, W, x))[..., None]
    hull(.02, W - .035, rad, col, hide(.16, 0, .08, 1, .35))
    if sing: solid([ball((W - .06, -.02, 0), (.05, .07, .075), (.1, .01, .01))], gum(), step=.008)

def semender(ph, sing, W, t, m):
    from kit import ball, bone
    T = W - 2.5; k, y = (.008, .008, .012), (.9, .52, .005); X = W - .5
    P = quad(W, T, [(.03, .02, 0), (T * .5, .12, 0), (T, .18, 0), (T + .35, .23, 0), (T + .85, .255, -.01), (T + 1.35, .21, .01), (X - .15, .18, .03)], k, (T + .3, T + 1.38), ph, limb=dict(r=.085, toe=.13))
    up = [ball((X - .02, 0, .05), (.29, .24, .17), k, k=.08), ball((X + .16, 0, .03), (.2, .185, .125), k, k=.08), *[ball((X + .06, s * .15, .15), (.1, .075, .085), k, k=.04) for s in (-1, 1)]]; dn = turn([ball((X + .06, 0, -.055), (.29, .2, .075), k, k=.05)], (X - .2, 0, -.02), .42 if sing else 0)
    R = np.random.default_rng(9); S = [(x + .06 * R.random(), z + .05 * R.random(), .055 + .05 * R.random(), .7 + .8 * R.random()) for x in np.arange(.25, W - .75, .21) for z in ((.12, -.1) if int(x * 100) // 21 % 2 else (.02,))] + [(X - .1, .1, .1, .7), (T + .32, -.3, .05, 1), (T + 1.36, -.33, .05, 1)]
    def pt(p, c):
        from kit import noise
        for u, z, r, e in S: d = np.hypot((p[:, 0] - u) / e, p[:, 2] - z) + .018 * noise(p, 40); c = np.where((d < r)[:, None], A(y), c)
        d = np.hypot(p[:, 0] - X - .05, p[:, 2] - .19); return np.where((d < .085)[:, None], A(y), c)
    s = hide(.13, 0, .12, 1, .02)
    if sing: solid(P + up, s, pt); solid(dn, s, step=.01); solid([ball((X + .08, 0, .0), (.29, .215, .05), k)] + turn([ball((X + .08, 0, -.015), (.29, .2, .05), k)], (X - .2, 0, -.02), .38), gum())
    else: solid(P + up + dn, s, pt)
    eye((X + .09, -.2, .13), .062, (.012, .01, .008)); sphere_((X + .345, -.07, .05), .01, (.0, .0, .0))

def bukalemun(ph, sing, W, t, m):
    from kit import ball, bone, sphere, plain
    T = W - 2.4; g = (.03, .42, .2); X = W - .62; c = [(.32 + math.cos(a) * r, 0, -.3 + math.sin(a) * r) for a, r in [(1.57 + k * .38, .3 - k * .0145) for k in range(19)]][::-1]
    P = [bone(c[i], c[i + 1], .022 + .0022 * i, .024 + .0022 * i, g, k=.02) for i in range(18)] + quad(W, T, [(.32, .064, 0), (T * .6, .1, 0), (T, .15, 0), (T + .4, .27, .03), (T + .85, .32, .05), (T + 1.2, .24, .06), (X - .2, .19, .06)], g, (T + .4, T + 1.12), ph, limb=dict(r=.075, grip=True, reach=.16, floor=-.6), leg=(.02, .4, .3))
    up = [ball((X, 0, .05), (.28, .16, .2), g, k=.08), bone((X + .1, 0, .03), (X + .42, 0, .0), .14, .085, g, k=.07), bone((X - .05, 0, .16), (X - .3, 0, .36), .13, .045, g, k=.08)]; dn = turn([bone((X - .16, 0, -.08), (X + .4, 0, -.075), .11, .06, g, k=.05)], (X - .2, 0, -.02), .42 if sing else 0)
    def pt(p, q):
        from kit import noise
        x, z = p[:, 0], p[:, 2]; n = noise(p, 15); s = np.sin((x - T) * 10.5 + z * 1.2 + .7 * n); c = mix((.02, .36, .4), (.1, .55, .06), ease(-1, .3, s)); r = ease(.45, .75, s); c = c * (1 - r[:, None]) + A((.72, .08, .012)) * r[:, None]; e = np.exp(-((z - .03) / .045) ** 2) * (x > T) * (x < X - .3) * (z > -.3); e = np.clip(e * 1.3, 0, 1); c = c * (1 - e[:, None]) + A((.75, .85, .75)) * e[:, None]; return np.where((noise(p, 55) > .55)[:, None], A((.8, .62, .06)), c)
    s = hide(.42, 26, .5, .15)
    if sing: solid(P + up, s, pt); solid(dn, s, pt, step=.01); solid([ball((X + .12, 0, -.03), (.28, .1, .045), g)] + turn([ball((X + .14, 0, -.03), (.27, .085, .04), g)], (X - .2, 0, -.02), .37), gum())
    else: solid(P + up + dn, s, pt)
    x, r = .75, .0
    while x < X - .28: z = float(np.interp(x, [.32, T * .6, T, T + .4, T + .85, T + 1.2, X - .2], [.064, .1, .15, .3, .37, .3, .25])); solid([bone((x, 0, z - .01), (x - .03, 0, z + .05), .022, .004, (.8, .75, .5))], hide(.4, 0, 0), step=.007); x += .085
    solid([ball((X + .06, -.115, .1), (.115, .075, .11), (.8, .45, .03)), ball((X + .075, -.17, .1), (.06, .05, .06), (.75, .12, .02), k=.03)], hide(.45, 40, .6, .1), step=.008); sphere((X + .082, -.212, .1), .024, plain((.004, .004, .004), .02, Coat_Weight=1.)); sphere_((X + .47, -.07, .04), .011)

def draw(name, row, path):
    from kit import fresh, camera, render
    import bpy
    t, m, h = (v / 100 for v in SIZE[name]); W = t + m + h; n = STEPS.get(name, 4); fresh(round(W * 100 * SCALE), round(TALL * SCALE), 40, exposure=-.3); scene(); globals()[name](row % n / n * TAU, row >= n, W, t, m)
    o = camera((W / 2, -8, 0), (W / 2, 0, 0)); o.data.type = 'ORTHO'; o.data.ortho_scale = max(W, TALL / 100); bpy.context.scene.render.threads_mode = 'FIXED'; bpy.context.scene.render.threads = 1; render(path)
def sheet(name):
    T = Path(tempfile.gettempdir()) / 'telli'; n = 2 * STEPS.get(name, 4); i = [Image.open(T / f'{name}-{r}.png').convert('RGBA') for r in range(n)]; w, h = i[0].size; s = Image.new('RGBA', (w, h * n)); [s.paste(q, (0, h * r)) for r, q in enumerate(i)]; s.save(OUT / f'uzun-{name}.webp', quality=82, method=6); print(name, s.size, (OUT / f'uzun-{name}.webp').stat().st_size)
if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == '--ciz': sys.path.insert(0, str(HERE)); draw(sys.argv[2], int(sys.argv[3]), sys.argv[4]); sys.exit()
    from concurrent.futures import ThreadPoolExecutor
    T = Path(tempfile.gettempdir()) / 'telli'; T.mkdir(exist_ok=True); names = sys.argv[1:] or list(SIZE)
    def job(a): subprocess.run([sys.executable, __file__, '--ciz', a[0], str(a[1]), str(T / f'{a[0]}-{a[1]}.png')], check=True, stdout=subprocess.DEVNULL)
    with ThreadPoolExecutor(4) as e: list(e.map(job, [(n, r) for n in names for r in range(2 * STEPS.get(n, 4))]))
    for n in names: sheet(n)
