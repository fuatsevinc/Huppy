# Pati, toplanan şeyler, engeller. Hepsi saydam zeminli resim olarak çizilir.
from kit import *
import sincap as sq
def rough_mesh(parts, step, m, bump=0, scale=8, col=None, seed=0):
    v, f, n = surface(parts, step); c, _, _ = blend(parts, v)
    if bump: v = v + n * (noise(v + seed, scale) * bump + noise(v * 2.3 + seed, scale) * bump * .4)[:, None]
    return mesh('esya', v, f, np.clip(col(v, n, c) if col else c, 0, 1), m)
def paw():
    p = [bone((.12, .1, -.4), (0, 0, .95), .27, .165, sq.RED, .075, (0, 0, 1)), ball((0, -.02, 1.12), (.19, .1, .2), (.30, .10, .045), .03, (0, 0, 1), .1)]
    tips = [(-.21, 1.40, .06), (-.08, 1.52, .02), (.07, 1.53, .02), (.20, 1.42, .05), (-.23, 1.14, .0)]; base = [(-.13, 1.2), (-.05, 1.25), (.05, 1.25), (.13, 1.21), (-.15, 1.03)]; claws = []
    for (x, z, y), (bx, bz) in zip(tips, base):
        mid = ((x + bx) / 2 * 1.05, -.09, (z + bz) / 2); p += [bone((bx, -.02, bz), mid, .062, .05, (.30, .095, .035), .034, k=.04), bone(mid, (x, -.05, z), .048, .040, (.20, .062, .026), .024, k=.02)]; d = A([x - bx, 0, z - bz]); d /= np.linalg.norm(d); claws += [bone(A([x, -.055, z]) + d * .025, A([x, -.1, z]) + d * .09, .023, .014, (.02, .012, .01), 0), bone(A([x, -.1, z]) + d * .09, A([x, -.08, z]) + d * .15, .014, .002, (.02, .012, .01), 0)]
    a = Animal(p, 90000, .003, .013, None, None, 7, .8); mesh('t', *surface(claws, .008)[:2], None, plain((.018, .01, .008), .25))
def WOOD(v, n, c): g = noise(v * [.35, 1, 1] + noise(v, 3)[:, None] * .12, 34) + .5 * noise(v * [.6, 1, 1], 71); return (A([.035, .018, .010]) + (A([.16, .092, .052]) - A([.035, .018, .010])) * np.clip(.5 + g * .8, 0, 1)[:, None]) * (1 + .25 * noise(v, 19)[:, None])
def moss(v, n): return np.clip((n[:, 2] - .35 + noise(v, 5) * .45) * 3, 0, 1)[:, None]
def woody(v, n, c): m = moss(v, n); return WOOD(v, n, c) * (1 - m) + A([.085, .11, .018]) * (1 + .5 * noise(v, 30)[:, None]) * m
def fuzz(parts, count, L, col, off=0, thick=.004, want=None, seed=5):   # yosun ve ot
    R = np.random.default_rng(seed); v, f, n = surface(parts, .03); i = R.integers(0, len(v), count); w = moss(v[i], n[i])[:, 0] if want is None else want(v[i], n[i]); i = i[R.random(count) < w]; P = v[i] + R.normal(0, .01, (len(i), 3)); D = n[i] + R.normal(0, .5, (len(i), 3)); t = np.linspace(0, 1, 4)[None, :, None]; hairs(P[:, None] + D[:, None] * t * (L * R.uniform(.4, 1, len(i)))[:, None, None], A(col) * R.uniform(.5, 1.5, (len(i), 1)), np.full(len(i), thick), furmat())
def leaf(loc, rot, s, col, curl=.25):
    # Meşe yaprağı: kenarı dalgalı, ortası damarlı.
    n, k = 72, 9; t = np.linspace(0, 1, n); w = .30 * np.sin(np.clip(t * 1.03, 0, 1) ** .8 * np.pi) ** .8 * (.62 + .58 * np.abs(np.sin(t * 13.5 - .55)) ** .6) + .012; V, C = [], []
    for i in range(n):
        for j in range(k): u = j / (k - 1) * 2 - 1; V.append((u * w[i], t[i] - .5, curl * (abs(u) * w[i] * 1.2 + (t[i] - .5) ** 2) + .012 * math.sin(t[i] * 40 + abs(u) * 6))); q = .72 + .28 * abs(math.sin(t[i] * 26 + abs(u) * 2.2)) ** .5; q *= 1.35 if j == k // 2 else 1; C.append(A(col) * q)
    F = [(i * k + j, i * k + j + 1, i * k + k + j + 1, i * k + k + j) for i in range(n - 1) for j in range(k - 1)]
    def b(N, L):
        a = N.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; d = N.new('ShaderNodeBsdfPrincipled'); d.inputs['Roughness'].default_value = .45; t = N.new('ShaderNodeBsdfTranslucent'); x = N.new('ShaderNodeMixShader'); x.inputs[0].default_value = .45; L.new(a.outputs[0], d.inputs['Base Color']); L.new(a.outputs[0], t.inputs[0]); L.new(d.outputs[0], x.inputs[1]); L.new(t.outputs[0], x.inputs[2]); return x.outputs[0]
    global LEAFM
    if LEAFM is None or LEAFM.name not in bpy.data.materials: LEAFM = mat('yaprak', b)
    o = mesh('yaprak', A(V), F, A(C), LEAFM); o.location, o.rotation_euler, o.scale = loc, rot, (s,) * 3; return o
LEAFM = None; AUT = [(.62, .16, .012), (.70, .27, .02), (.50, .09, .01), (.66, .36, .04), (.38, .10, .015)]
def nut():
    p = [ball((0, 0, 0), (.62, .62, .68), (.30, .115, .028), k=.1), ball((0, 0, .62), (.1, .1, .16), (.42, .24, .10), k=.2)]; col = lambda v, n, c: np.where((v[:, 2] < -.38 + .05 * np.sin(np.arctan2(v[:, 1], v[:, 0]) * 9))[:, None], A([.46, .32, .17]), A([.29, .10, .024]) * (1 + .35 * np.sin(np.arctan2(v[:, 1], v[:, 0]) * 34)[:, None] * .6)) * (1 + .15 * noise(v, 14)[:, None])
    o = rough_mesh(p, .02, painted(.28), .006, 9, col); o.rotation_euler = (.35, .45, 0)
    for i in range(8): a = i / 8 * 6.283 + .3; leaf((math.cos(a) * .4, math.sin(a) * .4, -.5), (1.0, 0, a + 1.57), .75, (.11, .17, .03), .5)
    camera((0, -5, .5), (0, 0, -.08), 24)
def acorn():
    o = rough_mesh([ball((0, 0, -.12), (.45, .45, .62), (.36, .15, .035)), bone((0, 0, -.68), (0, 0, -.8), .06, .015, (.12, .05, .02), k=.1)], .018, painted(.22), 0, 9, lambda v, n, c: c * (1 + .22 * np.sin(np.arctan2(v[:, 1], v[:, 0]) * 26)[:, None])); u = rough_mesh([ball((0, 0, .32), (.53, .53, .3), (.17, .09, .04)), bone((0, 0, .55), (.06, 0, .86), .06, .05, (.12, .06, .03))], .016, painted(.8), .03, 26, lambda v, n, c: c * (1 + .8 * noise(v, 26)[:, None])); o.rotation_euler = u.rotation_euler = (.15, .5, 0); camera((0, -5, .4), (0, 0, 0), 22)
def mossball(): p = [ball((0, 0, -.1), (.75, .6, .42), (.05, .07, .012)), ball((.35, -.1, .05), .35, (.05, .07, .012), k=.2)]; rough_mesh(p, .03, painted(.9), .04, 7); fuzz(p, 60000, .16, (.13, .19, .025), want=lambda v, n: np.ones(len(v))); camera((0, -5, 1), (0, 0, -.05), 24)
def twig():
    for a, b, c in [((-.9, 0, -.35), (.9, 0, .3), .075), ((-.8, -.12, .25), (.85, -.1, -.3), .06), ((-.75, .1, 0), (.8, .05, .05), .065)]: a, b = A(a), A(b); m = (a + b) / 2 + A([0, 0, .07]); rough_mesh(chain([a, m, b], [c, c * .9, c * .6], (.1, .06, .03)) + [bone(m, m + A([.25, -.05, .3]), c * .6, .02, (.1, .06, .03))], .014, painted(.85), .008, 20, woody)
    camera((0, -5, .8), (0, 0, 0), 24)
def oak(): leaf((0, 0, 0), (1.35, .3, .1), 1.9, AUT[1], .3); camera((0, -5, .6), (0, 0, 0), 24)
def bottle():
    pts = [(0, -.95), (.3, -.95), (.33, -.9), (.33, .3), (.26, .5), (.12, .68), (.12, .8)]; n = 40; V = [(r * math.cos(a / n * 6.283), r * math.sin(a / n * 6.283), z) for r, z in pts for a in range(n)]; F = [(i * n + a, i * n + (a + 1) % n, i * n + n + (a + 1) % n, i * n + n + a) for i in range(len(pts) - 1) for a in range(n)]
    o = mesh('sise', V, F, None, plain((.35, .75, .95), .08, Transmission_Weight=.55, IOR=1.2, Alpha=.8)); c = [bone((0, 0, .8), (0, 0, .93), .145, .145, (.8, .03, .02))]; k = rough_mesh(c, .015, painted(.35)); l = rough_mesh([bone((0, 0, -.35), (0, 0, 0), .335, .335, (.9, .9, .92))], .02, painted(.4), 0, 1, lambda v, n, c: np.where((abs(v[:, 2] + .17) < .09)[:, None], A([.85, .1, .08]), c)); l.scale = (1, 1, 1)
    for q in (o, k, l): q.rotation_euler = (.1, .75, 0)
    camera((0, -5, .6), (0, 0, 0), 26)
def can():
    n = 48; pts = [(0, -.62), (.36, -.62), (.42, -.55), (.42, .5), (.35, .6), (.35, .63), (.31, .6), (0, .6)]; V = [(r * math.cos(a / n * 6.283) * (1 - .16 * math.exp(-((z - .05) / .2) ** 2) * (math.cos(a / n * 6.283 + 1.2) > .3)), r * math.sin(a / n * 6.283), z) for r, z in pts for a in range(n)]; F = [(i * n + a, i * n + (a + 1) % n, i * n + n + (a + 1) % n, i * n + n + a) for i in range(len(pts) - 1) for a in range(n)]
    C = A([(.75, .04, .03) if 2 <= i <= 3 else (.7, .7, .72) for i in range(len(pts)) for a in range(n)]); m = painted(.3); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .7; o = mesh('teneke', V, F, C, m); o.rotation_euler = (.35, -.6, 0); camera((0, -5, .6), (0, 0, 0), 22)
def log():
    p = [bone((-2.4, 0, .1), (2.4, .1, 0), .42, .36, (.1, .05, .03)), bone((-.9, -.1, .3), (-1.15, -.3, .85), .13, .09, (.1, .05, .03)), bone((1.2, -.1, .2), (1.5, -.25, .6), .1, .06, (.1, .05, .03))]; rough_mesh(p, .03, painted(.9, bump=.6, scale=14), .035, 7, woody); fuzz(p, 90000, .11, (.12, .17, .022)); camera((0, -9, 1.6), (0, 0, .15), 30)
def rock():
    p = [ball((0, 0, 0), (1, .7, .72), (.16, .13, .11)), ball((.6, -.1, -.2), (.6, .5, .5), (.13, .11, .09), k=.12), ball((-.7, -.15, -.25), (.5, .45, .42), (.15, .12, .1), k=.1)]; rock_ = lambda v, n, c: (lambda m: c * (1 + .4 * noise(v, 11)[:, None]) * (1 - m) + A([.10, .13, .02]) * m)(moss(v, n)); rough_mesh(p, .03, painted(.85, bump=.7, scale=9), .055, 5, rock_); fuzz(p, 60000, .09, (.12, .17, .022)); camera((0, -7, 1.4), (0, 0, 0), 24)
def lowbranch():
    p = chain([(-2.7, .2, .35), (-1.2, 0, .1), (.4, 0, .2), (2.7, .2, .55)], [.24, .2, .18, .15], (.1, .05, .03), k=.1) + [bone((-.6, 0, .1), (-.2, -.2, -.7), .09, .03, (.1, .05, .03)), bone((1, 0, .25), (1.35, -.15, -.55), .08, .025, (.1, .05, .03))]; rough_mesh(p, .028, painted(.9, bump=.6, scale=14), .025, 8, woody); fuzz(p, 60000, .1, (.12, .17, .022)); R = np.random.default_rng(2)
    for i in range(46): x = R.uniform(-2.5, 2.5); leaf((x, R.uniform(-.4, .1), .15 + R.uniform(-.95, .15)), R.uniform(-2, 2, 3), R.uniform(.3, .5), AUT[i % 5])
    camera((0, -9, .2), (0, 0, 0), 32)
def mound():
    p = [ball((0, 0, 0), (1, .8, .42), (.8, .86, .95)), ball((.5, -.1, 0), (.5, .5, .32), (.8, .86, .95), k=.3), ball((-.5, -.1, -.02), (.5, .5, .3), (.8, .86, .95), k=.3)]; rough_mesh(p, .03, painted(.6, sss=.3), .02, 6)
    for i, x in enumerate((-.25, .2, .02)): leaf((x, -.75 + i * .12, .12), (1 + i * .5, i, i * 2), .45, AUT[i])
    camera((0, -6, 1.6), (0, 0, .05), 24)
def nest():
    # Kovuktaki yuva: üç yavru, kuru ot ve yandan gelen ışık.
    bpy.context.scene.render.film_transparent = False; [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type == 'LIGHT']; sky((.5, .25, .12), .035); R = np.random.default_rng(8)
    n, k = 120, 60; V, C = [], []
    for i in range(n):
        for j in range(k): a = i / n * 6.283; z = -.35 + j / k * 5; r = 2.3 - .10 * z + .16 * math.sin(a * 17 + math.sin(z * 2) * 2) + .06 * math.sin(a * 41 + z * 3); V.append((r * math.cos(a), r * .9 * math.sin(a) + .6, z)); C.append(A([.12, .058, .028]) * (.5 + .5 * abs(math.sin(a * 17 + math.sin(z * 2) * 2))))
    F = [(i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + j + 1, i * k + j + 1) for i in range(n) for j in range(k - 1) if not (.60 < i / n < .90)]; mesh('kovuk', V, F, A(C), painted(.95, bump=.8, scale=9))
    m = 30000; a = R.uniform(0, 6.283, m); r = np.sqrt(R.random(m)) * 1.75; P = np.c_[r * np.cos(a), r * np.sin(a) * .9 + .2, -.16 + .22 * np.clip(r - .9, 0, 1) + R.uniform(-.08, .06, m)]; b = a + 1.57 + R.normal(0, .7, m); D = np.c_[np.cos(b), np.sin(b), R.normal(.12, .3, m)]; t = np.linspace(0, 1, 5)[None, :, None]; hairs(P[:, None] + D[:, None] * t * R.uniform(.12, .42, m)[:, None, None] + A([0, 0, -.12]) * t * t, A([.20, .115, .04]) * R.uniform(.3, 1.4, (m, 1)), np.full(m, .0065), furmat(), .5)
    sq.squirrel(True, 90000, 1).place((0, -.35, -.05), (0, 0, .06), .86); sq.squirrel(True, 70000, 2).place((-.92, .22, -.03), (0, 0, .45), .72); sq.squirrel(True, 70000, 3).place((.9, .25, -.03), (0, 0, -.4), .74)
    l = bpy.data.lights.new('i', 'SPOT'); l.energy = 5200; l.color = (1, .62, .30); l.spot_size = .55; l.shadow_soft_size = .25; o = bpy.data.objects.new('i', l); bpy.context.collection.objects.link(o); o.location = (2.6, -1.2, 5.6); o.rotation_euler = (Vector((0, -.2, .7)) - o.location).to_track_quat('-Z', 'Y').to_euler(); area((-2, -4.5, 2.2), (0, 0, .8), 95, 2, (1, .72, .5)); area((0, 2, 3.2), (0, 0, 1), 25, 1, (1, .55, .28)); camera((0, -6.0, 1.75), (0, 0, .85), 33, (5.4, 1.6))
THINGS = dict(findik=nut, palamut=acorn, yosun=mossball, dal=twig, yaprak=oak, sise=bottle, teneke=can, kutuk=log, kaya=rock, engeldal=lowbranch, tumsek=mound, yuva=nest)
