# Pati, toplanan şeyler, engeller. Hepsi saydam zeminli resim olarak çizilir.
from kit import *
import sincap as sq
def rough_mesh(parts, step, m, bump=0, scale=8, col=None, seed=0):
    v, f, n = surface(parts, step); c, _, _ = blend(parts, v)
    if bump: v = v + n * (noise(v + seed, scale) * bump + noise(v * 2.3 + seed, scale) * bump * .4)[:, None]
    return mesh('esya', v, f, np.clip(col(v, n, c) if col else c, 0, 1), m)
def foxpaw():   # siyah çoraplı, kalın parmaklı, kısa tırnaklı
    K, C = (.030, .019, .014), (.30, .085, .016); p = [bone((.10, .1, -.5), (0, 0, .95), .25, .185, C, .075, (0, 0, 1)), ball((0, -.02, 1.10), (.215, .13, .22), K, .045, (0, 0, 1), .1)]; claws = []
    for x, z, bx, bz, r in ((-.205, 1.27, -.14, 1.14, .078), (-.075, 1.385, -.06, 1.2, .086), (.078, 1.39, .06, 1.2, .086), (.205, 1.28, .14, 1.14, .078)): d = A([x - bx, 0, z - bz]); d /= np.linalg.norm(d); e = A([x, -.06, z]); p.append(bone((bx, -.03, bz), e, r, r * .92, K, .04, d, .035)); claws += [bone(e + d * .05, e + d * .10 + A([0, -.03, 0]), .024, .017, (.02, .015, .012), 0), bone(e + d * .10 + A([0, -.03, 0]), e + d * .145 + A([0, -.01, 0]), .017, .005, (.02, .015, .012), 0)]
    paint = lambda P, c: (lambda k: A(K) * k + A(C) * (1 - k) * (1 + .15 * noise(P, 6)[:, None]))(np.clip((P[:, 2] + .06 * noise(P, 11) - .32) / .42, 0, 1)[:, None]); Animal(p, 100000, .003, .013, paint, None, 7, .8); mesh('t', *surface(claws, .008)[:2], None, plain((.03, .022, .016), .3))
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
def stepstone():   # deredeki yassı taş: üstü düz ve kuru, dibi ıslak ve koyu
    p = [ball((0, 0, 0), (1.05, .8, .30), (.34, .17, .10)), ball((.45, -.12, -.04), (.6, .55, .24), (.30, .15, .09), k=.2), ball((-.5, .05, -.05), (.55, .5, .25), (.36, .19, .11), k=.2)]; look = lambda v, n, c: c * (1 + .45 * noise(v * [1, 1, 3], 12)[:, None]) * (.35 + .65 * np.clip((v[:, 2] + .16) / .16, 0, 1))[:, None]
    rough_mesh(p, .025, painted(.75, bump=.6, scale=12), .035, 7, look); camera((0, -7, 2.0), (0, 0, 0), 21)
def lowbranch():
    p = chain([(-2.7, .2, .35), (-1.2, 0, .1), (.4, 0, .2), (2.7, .2, .55)], [.24, .2, .18, .15], (.1, .05, .03), k=.1) + [bone((-.6, 0, .1), (-.2, -.2, -.7), .09, .03, (.1, .05, .03)), bone((1, 0, .25), (1.35, -.15, -.55), .08, .025, (.1, .05, .03))]; rough_mesh(p, .028, painted(.9, bump=.6, scale=14), .025, 8, woody); fuzz(p, 60000, .1, (.12, .17, .022)); R = np.random.default_rng(2)
    for i in range(46): x = R.uniform(-2.5, 2.5); leaf((x, R.uniform(-.4, .1), .15 + R.uniform(-.95, .15)), R.uniform(-2, 2, 3), R.uniform(.3, .5), AUT[i % 5])
    camera((0, -9, .2), (0, 0, 0), 32)
def mound():
    p = [ball((0, 0, 0), (1, .8, .42), (.8, .86, .95)), ball((.5, -.1, 0), (.5, .5, .32), (.8, .86, .95), k=.3), ball((-.5, -.1, -.02), (.5, .5, .3), (.8, .86, .95), k=.3)]; rough_mesh(p, .03, painted(.6, sss=.3), .02, 6)
    for i, x in enumerate((-.25, .2, .02)): leaf((x, -.75 + i * .12, .12), (1 + i * .5, i, i * 2), .45, AUT[i])
    camera((0, -6, 1.6), (0, 0, .05), 24)
def smooth(parts, col, m, step=.02, turn=(0, 0, 0)): o = rough_mesh(parts, step, m, 0, 9, col); o.rotation_euler = turn; return o
def berry():   # böğürtlen: küçük parlak tanelerden top
    R = np.random.default_rng(4); m = plain((.035, .006, .028), .12, Coat_Weight=.6, Subsurface_Weight=.2); n = 74; sphere((0, 0, -.05), .60, plain((.02, .004, .015), .5), (.95, .95, 1.1))
    for i in range(n): z = 1 - 2 * (i + .5) / n; a = i * 2.39996; r = math.sqrt(1 - z * z); w = .60 if z > 0 else .60 - .12 * z * z; sphere((r * math.cos(a) * w, r * math.sin(a) * w, z * .72 - .05), .135 * R.uniform(.9, 1.1), m if i % 9 else plain((.09, .008, .03), .12, Coat_Weight=.6))
    for i in range(6): a = i / 6 * 6.283; leaf((math.cos(a) * .3, math.sin(a) * .3, .72), (-.35, 0, a - 1.57), .62, (.10, .17, .03), .35)
    rough_mesh([bone((0, 0, .66), (.10, 0, 1.05), .05, .035, (.10, .15, .04))], .012, painted(.6)); camera((0, -5, 1.0), (0, 0, .08), 25)
def apple():
    def col(v, n, c): q = np.clip(.12 + .22 * noise(v * [2.4, 2.4, .5], 9) + np.clip(v[:, 0] * .55 + v[:, 2] * .35, 0, 1), 0, .8)[:, None]; return A([.36, .012, .010]) * (1 - q) + A([.50, .26, .04]) * q
    p = [ball((.16, 0, 0), (.56, .62, .60), (.5, .03, .02)), ball((-.16, 0, 0), (.56, .62, .60), (.5, .03, .02), k=.12), ball((0, .1, .04), (.6, .56, .56), (.5, .03, .02), k=.15)]; m = painted(.22); smooth(p, col, m, .02, (.25, .12, 0)); rough_mesh([bone((0, 0, .45), (.10, 0, .92), .04, .03, (.10, .06, .03))], .012, painted(.8)); leaf((.32, 0, .82), (1.2, .7, -1.2), .62, (.13, .22, .03), .4); camera((0, -5, .8), (0, 0, .08), 24)
def hopper():   # çekirge, önden ve biraz yandan
    G, D, L = (.20, .34, .045), (.10, .19, .025), (.42, .52, .12); p = chain([(0, -.45, .42), (0, -.1, .48), (0, .5, .40), (0, .98, .30)], [.15, .19, .15, .05], G, fur=0, k=.05) + [ball((0, -.62, .47), (.13, .14, .17), G, 0, k=.03), ball((0, -.72, .36), (.075, .07, .09), L, 0, k=.03), ball((0, -.33, .52), (.17, .20, .17), D, 0, k=.02)]
    p += mirror([bone((.12, .05, .40), (.42, .62, 1.05), .085, .035, G, 0, k=.02), bone((.42, .62, 1.05), (.46, .95, .02), .030, .022, D, 0, k=.01), bone((.46, .95, .02), (.50, .72, .0), .02, .012, D, 0, k=.01), bone((.10, -.35, .36), (.33, -.45, .28), .032, .024, G, 0, k=.02), bone((.33, -.45, .28), (.36, -.62, .0), .022, .014, D, 0, k=.01), bone((.10, -.1, .36), (.36, -.05, .27), .032, .024, G, 0, k=.02), bone((.36, -.05, .27), (.42, -.18, .0), .022, .014, D, 0, k=.01), bone((.05, -.72, .58), (.20, -1.05, .95), .012, .005, D, 0, k=.01)])
    os_ = [rough_mesh(p, .010, painted(.35), 0, 9, lambda v, n, c: c * (1 + .35 * np.sin(v[:, 1] * 46)[:, None] * (v[:, 1] > .05)[:, None] * .6))] + [sphere((s * .105, -.66, .53), .062, plain((.07, .03, .012), .08, Coat_Weight=1.), (.8, 1, 1.25)) for s in (1, -1)]
    w = [mesh('kanat', [(s * x, y, .56 - y * .16 + .05 * math.cos(x * 9)) for y in np.linspace(-.25, 1.18, 20) for x in np.linspace(.0, .13 * math.sin(min(1, (y + .3) / 1.0) * 1.9) + .02, 5)], [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(19) for j in range(4)], None, plain((.24, .30, .08), .4, Alpha=.85)) for s in (1, -1)]
    e = bpy.data.objects.new('k', None); bpy.context.collection.objects.link(e)
    for o in os_ + w: o.parent = e
    e.rotation_euler = (0, 0, -.75); camera((0, -5, 1.6), (.0, 0, .48), 24)
def mouse():   # kardan çıkan orman faresi
    C, B, P = (.20, .115, .055), (.72, .66, .58), (.45, .20, .15); p = [ball((0, .1, .36), (.34, .36, .38), C, .06, (0, .3, -1)), ball((0, -.12, .30), (.23, .20, .28), B, .05, (0, -.2, -1), .08), ball((0, -.22, .72), (.25, .27, .23), C, .045, (0, 1, .2), .1), bone((0, -.36, .68), (0, -.56, .63), .13, .055, C, .025, (0, 1, .1), .08), ball((0, -.40, .60), (.09, .14, .05), B, .025, (0, 1, -.3), .04)]
    p += mirror([dict(ball((.22, -.10, .95), (.16, .035, .17), C, .018, (0, 0, 1), .02), rot=(0, .5, 0)), dict(ball((.225, -.135, .95), (.115, .02, .125), P, .004, (0, 0, 1), .01), rot=(0, .5, 0)), bone((.15, -.26, .42), (.08, -.46, .46), .05, .035, C, .02, k=.03), ball((.075, -.49, .46), (.035, .04, .025), P, .003, k=.02), ball((.16, -.30, .05), (.07, .15, .04), P, .004, k=.02)])
    a = Animal(p, 80000, .0026, .012, None, lambda P_: np.clip(1.5 - np.linalg.norm(A([1, 1, 1]) * np.c_[np.abs(P_[:, 0]), P_[:, 1], P_[:, 2]] - A([.135, -.40, .77]), axis=1) / .055, 0, 1), 5); a.eye((.137, -.405, .77), .06); a.objs.append(sphere((0, -.605, .63), .032, plain((.45, .17, .14), .35))); a.whiskers((.05, -.54, .62), 10, .34, r=.0016); camera((.2, -5, 1.2), (0, 0, .55), 17)
def plume():   # kuş tüyü
    from hayvanlar import feather
    feather(painted(.5), (-.75, 0, -.75), (1, 0, 1), (0, -1, 0), 2.1, .24, (.55, .42, .28), (.14, .07, .035), 5, (.10, .05, .025)); rough_mesh([bone((-.95, -.01, -.98), (.55, -.03, .52), .022, .008, (.75, .68, .55))], .008, painted(.4)); camera((0, -5, 0), (0, 0, 0), 23)
def toyball():
    def col(v, n, c): a = np.arctan2(v[:, 1], v[:, 0]); k = (np.floor((a + 3.1416) / 1.0472) % 2 == 0) & (np.abs(v[:, 2]) < .60); return np.where((np.abs(v[:, 2]) >= .60)[:, None], A([.80, .62, .04]), np.where(k[:, None], A([.62, .03, .025]), A([.78, .76, .70]))) * (1 - .25 * np.clip(noise(v, 6), 0, 1)[:, None])
    smooth([ball((0, 0, 0), .68, (1, 1, 1))], col, painted(.4), .0075, (.5, .35, .2)); camera((0, -5, .8), (0, 0, 0), 18)
def slipper():
    U, S = (.055, .16, .42), (.62, .52, .38); base = [ball((0, -.45, 0), (.34, .52, .09), S, k=.1), ball((0, .42, 0), (.29, .46, .09), S, k=.25)]
    arch = [chain([(.335 * math.cos(a) * (1 - .10 * k), -.12 - k * .62, .06 + (.36 - .16 * k) * math.sin(a)) for a in np.linspace(0, 3.1416, 9)], [.05] * 9, U, fur=0, k=.04) for k in np.linspace(0, 1, 9)]; cap = [bone((-.15, -.86, .10), (.15, -.86, .10), .10, .10, U, 0, k=.05)]; fluff = chain([(.36 * math.cos(a), -.08, .07 + .39 * math.sin(a)) for a in np.linspace(.05, 3.09, 9)], [.055] * 9, (.75, .68, .56), fur=.05)
    sole = rough_mesh(base, .014, painted(.85), .006, 30); up = rough_mesh(sum(arch, []) + cap, .014, painted(.9), .004, 40, lambda v, n, c: c * (1 + .25 * np.sin(v[:, 1] * 60)[:, None] * np.sin(v[:, 0] * 60)[:, None])); f = Animal(fluff, 16000, .003, .012, None, None, 3, .9); e = bpy.data.objects.new('k', None); bpy.context.collection.objects.link(e)
    for o in [sole, up] + f.objs: o.parent = e
    e.rotation_euler = (.35, 0, 2.5); camera((0, -5, 1.9), (0, 0, .10), 21)
def clover():   # dört yapraklı yonca
    V, F, C = [], [], []; n, k = 26, 13
    for q in range(4):
        b = len(V); a = q * 1.571 + .785; d, s = A([math.cos(a), math.sin(a)]), A([-math.sin(a), math.cos(a)])
        for i in range(n):
            for j in range(k): u = i / (n - 1); v = j / (k - 1) * 2 - 1; w = .47 * math.sin(math.pi * min(1, u * .92 + .04)) ** .75; y = .06 + u * (.86 - .13 * math.exp(-(v / .22) ** 2)); xy = d * y + s * v * w; V.append((xy[0], .10 * math.sin(y * 3) - .16 * abs(v) * w, xy[1])); pale = math.exp(-((u - .55 - .10 * abs(v)) / .055) ** 2); C.append((A([.07, .22, .03]) * (1 + .2 * math.sin(abs(v) * 30 + u * 20)) * (1.3 if j == k // 2 else 1)) * (1 - pale * .55) + A([.42, .55, .28]) * pale * .55)
        F += [(b + i * k + j, b + i * k + j + 1, b + i * k + k + j + 1, b + i * k + k + j) for i in range(n - 1) for j in range(k - 1)]
    mesh('yonca', V, F, A(C), painted(.45)); rough_mesh(chain([(0, 0, 0), (.06, .05, -.6), (.22, .05, -1.15)], [.035, .035, .045], (.12, .26, .05)), .01, painted(.5)); camera((0, -5, .5), (.03, 0, -.12), 25)
def carrot():
    o = rough_mesh([bone((0, 0, .35), (0, 0, -.55), .30, .15, (.75, .20, .015)), bone((0, 0, -.55), (.03, 0, -1.05), .15, .02, (.75, .20, .015), k=.05), ball((0, 0, .38), (.30, .30, .16), (.66, .20, .02))], .013, painted(.45), .004, 16, lambda v, n, c: c * (1 - .38 * np.clip(np.sin(v[:, 2] * 34 + 2 * np.sin(np.arctan2(v[:, 1], v[:, 0]) * 2)) - .72, 0, 1)[:, None] * 3)); R = np.random.default_rng(3); P = []
    for i in range(1500): s = R.integers(13); a = s * 2.4; L = .75 + .25 * math.sin(s * 5); t0 = R.uniform(.25, 1); d = A([math.cos(a) * .42, math.sin(a) * .42, 1.]); b = A([0, 0, .48]) + d * L * t0; e = R.normal(0, 1, 3); e /= np.linalg.norm(e); P.append(b + (e * .75 + d * .6) * R.uniform(.05, .17) * np.linspace(0, 1, 4)[:, None])
    h = [hairs(A(P), A([.09, .24, .03]) * R.uniform(.6, 1.4, (len(P), 1)), np.full(len(P), .012), furmat(), .4), rough_mesh([bone((0, 0, .45), (math.cos(s * 2.4) * .42 * .75, math.sin(s * 2.4) * .42 * .75, .48 + .75), .028, .014, (.14, .30, .05)) for s in range(13)], .012, painted(.5))]; e = bpy.data.objects.new('k', None); bpy.context.collection.objects.link(e)
    for q in [o] + h: q.parent = e
    e.rotation_euler = (.15, .55, 0); camera((0, -5, .3), (.08, 0, .12), 31)
def straw(col=(.42, .29, .11), n=2600, L=(.5, 1.15), w=.012, wild=.35, squash=.34):
    R = np.random.default_rng(6); a = R.uniform(0, 6.283, n); r = np.sqrt(R.random(n)) * .62; P = np.c_[r * np.cos(a), r * np.sin(a), R.normal(0, squash * .5, n) * (1 - r)]; b = R.uniform(0, 6.283, n); D = np.c_[np.cos(b), np.sin(b), R.normal(0, wild, n)]; t = np.linspace(-.5, .5, 7)[None, :, None]; K = np.c_[-np.sin(b), np.cos(b), np.full(n, -.7)] * R.uniform(-.2, .6, n)[:, None]; hairs(P[:, None] + (D[:, None] * t + K[:, None] * t * t) * R.uniform(*L, n)[:, None, None], A(col) * R.uniform(.45, 1.35, (n, 1)), np.full(n, w), furmat(), .5); camera((0, -5, 1.3), (0, 0, -.02), 27)
def fluffball(): Animal([ball((0, 0, 0), (.42, .36, .30), (.62, .54, .45), .20, (1, .3, .4)), ball((.26, -.08, .08), (.24, .22, .2), (.50, .41, .32), .18, (.2, -1, .6), .1), ball((-.27, -.05, -.02), (.24, .2, .2), (.72, .66, .58), .18, (-1, .2, .5), .1)], 70000, .0024, .016, None, None, 4, .9); camera((0, -5, .9), (0, 0, .02), 17)
def cabbage():   # bahçedeki lahana sırası
    R = np.random.default_rng(9); m = painted(.5, sss=.1)
    for c in (-.62, .62):
        s0 = R.uniform(.92, 1.08); rough_mesh([ball((c, 0, .40), (.33 * s0, .33 * s0, .32), (.20, .34, .09))], .012, painted(.45), .004, 14, lambda v, n, c_: c_ * (1 + .30 * np.sin(np.arctan2(v[:, 1], v[:, 0] - c) * 9 + v[:, 2] * 14)[:, None] ** 8))
        for i in range(26):
            lay = i / 25; a = i * 2.39996; el = 1.62 - lay * 1.45; Ln = (.62 + lay * .20) * s0; n = 16; k = 15; V, C = [], []
            for p in range(n):
                for q in range(k): u = p / (n - 1); v = q / (k - 1) * 2 - 1; w = Ln * .72 * math.sin(math.pi * (.12 + .80 * u)) ** .6; rr = .10 + .34 * math.sin(min(1.57, u * 2.0)) * s0 + lay * .30 * u * u; z = .05 + Ln * (u * math.sin(el) * 1.05) - lay * .10 * u * u; ruf = .035 * math.sin(v * 17 + i) * u ** 2 * (.4 + abs(v)); x0, y0 = rr * math.cos(a), rr * math.sin(a); curl = -.22 * v * v * w; V.append((c + x0 - math.sin(a) * v * w + math.cos(a) * (curl + ruf), y0 + math.cos(a) * v * w + math.sin(a) * (curl + ruf), z + ruf)); vein = math.exp(-(v / .05) ** 2) + .45 * max(0, math.sin(abs(v) * 13 - u * 11)) ** 8; col = A([.13, .27, .07]) * (1 - lay) + A([.055, .17, .065]) * lay; C.append(col * (1 + .15 * R.random()) + A([.22, .28, .14]) * vein * .6)
            mesh('yaprak', V, [(p * k + q, p * k + q + 1, p * k + k + q + 1, p * k + k + q) for p in range(n - 1) for q in range(k - 1)], A(C), m)
    rough_mesh([ball((0, 0, -.06), (1.25, .55, .16), (.09, .05, .03))], .03, painted(.95, bump=.8, scale=12), .03, 9); camera((0, -8, 1.7), (0, 0, .36), 20)
def bee(up=.5):   # bal arısı, uçarken yandan; sürü yap.py içinde bundan dizilir
    Y, K = (.62, .33, .05), (.035, .022, .014); Animal([ball((0, 0, .05), (.24, .23, .23), (.46, .28, .09), .07, (1, .2, .5)), ball((-.33, 0, -.02), (.145, .16, .17), (.10, .07, .045), .03, (-1, 0, .4), .02)], 24000, .006, .016, None, None, 4, .9)
    band = lambda v, n, c: np.where((np.sin((v[:, 0] - .1) * 27) > .1)[:, None], A(Y), A(K)); rough_mesh([bone((.18, 0, .02), (.78, 0, -.20), .22, .07, Y, 0)], .010, painted(.35), 0, 9, band)
    for s in (1, -1): sphere((-.42, s * .115, .01), .075, plain((.012, .008, .006), .08, Coat_Weight=1.), (.8, .6, 1.2))
    rough_mesh([q for s in (1, -1) for q in (bone((-.42, s * .05, .10), (-.62, s * .10, .20), .013, .010, K, 0), bone((-.05, s * .12, -.14), (-.10, s * .20, -.36), .022, .014, K, 0), bone((.08, s * .12, -.15), (.14, s * .20, -.40), .026, .016, K, 0))], .008, painted(.4))
    for s in (1, -1):
        for L, w, a in ((.95, .20, .35), (.62, .15, .75)):
            n = 14; V = []; d = A([math.sin(a), s * .55, up]); d /= np.linalg.norm(d); e = np.cross(d, [0, s, .3]); e /= np.linalg.norm(e)
            for i in range(n):
                for j in range(5): u = i / (n - 1); V.append(A([0, s * .1, .22]) + d * u * L + e * (j / 4 - .5) * 2 * w * math.sin(math.pi * min(1, u * .9 + .08)) ** .7)
            mesh('kanat', V, [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(n - 1) for j in range(4)], None, plain((.80, .74, .60), .2, Alpha=.55))
    camera((0, -5, .5), (.05, 0, .12), 24)
def beedown(): bee(-.35)
def fence():   # bahçe çitinden bir parça: yıpranmış tahtalar, dibinde ot
    R = np.random.default_rng(4); parts = []
    for i in range(7):
        x = -1.23 + i * .41; h_ = 1.22 + R.uniform(-.06, .06); w = .165; tone = A([.33, .235, .15]) * R.uniform(.75, 1.2); V = []; prof = [(-w, -.1), (w, -.1), (w, h_ - .14), (0, h_ + .05), (-w, h_ - .14)]; tilt = R.uniform(-.02, .02); y = R.uniform(-.01, .01)
        b = bpy.data.meshes.new('t'); V = [(x + a + tilt * z, y - .035, z) for a, z in prof] + [(x + a + tilt * z, y + .035, z) for a, z in prof]; b.from_pydata(V, [], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(k, k + 5, (k + 1) % 5 + 5, (k + 1) % 5) for k in range(5)]); parts.append((b, tone, x))
    for b, tone, x in parts:
        o = bpy.data.objects.new('tahta', b); bpy.context.collection.objects.link(o); bv = o.modifiers.new('b', 'BEVEL'); bv.width = .014; bv.segments = 3; o.data.materials.append(plank(tone))
    for z in (.32, .86): bpy.ops.mesh.primitive_cube_add(size=1, location=(0, .075, z)); o = bpy.context.object; o.scale = (2.86, .06, .12); o.data.materials.append(plank(A([.22, .155, .10])))
    n = 9000; x = R.uniform(-1.45, 1.45, n); P = np.c_[x, R.uniform(-.22, .12, n), np.full(n, -.08)]; D = np.c_[R.normal(0, .25, n), R.normal(-.1, .2, n), np.ones(n)]; t_ = np.linspace(0, 1, 6)[None, :, None]; hairs(P[:, None] + D[:, None] * t_ * R.uniform(.12, .36, n)[:, None, None] + A([0, 0, -.06]) * t_ * t_, A([.07, .15, .025]) * R.uniform(.5, 1.6, (n, 1)), np.full(n, .009), furmat(), .5); camera((0, -8, 1.3), (0, 0, .58), 22)
def plank(c):
    m = bpy.data.materials.new('p'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; B = N['Principled BSDF']; B.inputs['Roughness'].default_value = .85; tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (9, 9, .7); ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 5; ns.inputs['Detail'].default_value = 9; r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .72; r.color_ramp.elements[0].color = (*(c * .32), 1); r.color_ramp.elements[1].color = (*(c * 1.25), 1); bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .5; bm.inputs['Distance'].default_value = .02
    L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], ns.inputs['Vector']); L.new(ns.outputs[0], r.inputs[0]); L.new(r.outputs[0], B.inputs['Base Color']); L.new(ns.outputs[0], bm.inputs['Height']); L.new(bm.outputs[0], B.inputs['Normal']); return m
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
THINGS = dict(findik=nut, palamut=acorn, yosun=mossball, dal=twig, yaprak=oak, sise=bottle, teneke=can, kutuk=log, kaya=rock, tas=stepstone, engeldal=lowbranch, tumsek=mound, yuva=nest, bogurtlen=berry, elma=apple, cekirge=hopper, fare=mouse, tuy=plume, top=toyball, terlik=slipper, yonca=clover, havuc=carrot, kuruot=straw, yumak=fluffball, lahana=cabbage, tahta=fence, ari=bee, ari2=beedown)
