# Zemin, kabuk, yapraklı dal ve uzak manzara dokuları. Kullanım: python3 doku.py zemin|kabuk|dal|uzak mevsim çıktı
import sys; from kit import *; import esya; from PIL import Image
R = np.random.default_rng(11)
SEASON = dict(
  guz=dict(leaf=esya.AUT, soil=(.055, .028, .014), n=2600, moss=.0), kis=dict(leaf=[(.25, .11, .04)], soil=(.78, .83, .92), n=22, moss=0),
  bahar=dict(leaf=[(.10, .17, .025), (.16, .22, .03), (.22, .12, .04)], soil=(.05, .06, .018), n=700, moss=1))
def inst(o, loc, rot, s): q = bpy.data.objects.new('i', o.data); bpy.context.collection.objects.link(q); q.location, q.rotation_euler, q.scale = loc, rot, (s,) * 3; return q
def ground(k, path):   # döşenebilir: kenardaki yaprak karşı kenarda da çizilir
    S = SEASON[k]; s = fresh(1024, 1024, 40, False); sky((1, .8, .62) if k != 'kis' else (.7, .82, 1), .6); sun((.75, .35, -.62), 4.2 if k != 'kis' else 2.6, (1, .78, .52), 3)
    g = 160; u = np.linspace(-.6, 1.6, g) * 6; X, Y = np.meshgrid(u, u, indexing='ij'); w = lambda a, b, p: np.sin(2 * np.pi * (a * X + b * Y) / 6 + p); Z = (w(1, 1, 0) + w(2, -1, 1) + w(-1, 3, 2) + w(3, 2, 4) * .6 + w(-4, 3, 1) * .5) * (.05 if k != 'kis' else .035)
    F = [(i * g + j, (i + 1) * g + j, (i + 1) * g + j + 1, i * g + j + 1) for i in range(g - 1) for j in range(g - 1)]; mesh('t', np.stack([X, Y, Z], -1).reshape(-1, 3), F, np.tile(S['soil'], (g * g, 1)), painted(.9, bump=.8 if k != 'kis' else .25, scale=5, sss=.2 if k == 'kis' else 0))
    base = [esya.leaf((0, 0, -50), (0, 0, 0), 1, A(c) * (.7 + .5 * R.random()), R.uniform(.05, .6)) for c in S['leaf'] for _ in range(4)]
    for i in range(S['n']):
        x, y = R.uniform(0, 6, 2); a = (R.normal(0, .35), R.normal(0, .35), R.uniform(0, 6.28)); z = .03 + i / S['n'] * .22; q = R.uniform(.35, .75); b = base[i % len(base)]
        for dx in (-6, 0, 6):
            for dy in (-6, 0, 6):
                if -.6 < x + dx < 6.6 and -.6 < y + dy < 6.6: inst(b, (x + dx, y + dy, z), a, q)
    if S['moss']:
        m = 60000; P = np.c_[R.uniform(0, 6, (m, 2)), np.full(m, .02)]; P = np.concatenate([P + A([dx, dy, 0]) for dx in (-6, 0, 6) for dy in (-6, 0, 6)]); P = P[(P[:, 0] > -.4) & (P[:, 0] < 6.4) & (P[:, 1] > -.4) & (P[:, 1] < 6.4)]; D = np.c_[np.sin(P[:, 0] * 91 + P[:, 1] * 57) * .6, np.cos(P[:, 0] * 73 - P[:, 1] * 87) * .6, np.ones(len(P))]
        t = np.linspace(0, 1, 4)[None, :, None]; hairs(P[:, None] + D[:, None] * t * .3, A([.10, .17, .025]) * (1 + .5 * np.sin(P[:, 0] * 41 + P[:, 1] * 33)[:, None]), np.full(len(P), .007), furmat())
    c = camera((3, 3, 20), (3, 3.0001, 0), 30); c.data.type = 'ORTHO'; c.data.ortho_scale = 6; c.rotation_euler = (0, 0, 0); render(path)
def flower(p, s, petal, heart, n=9, red=False):   # papatya ya da gelincik çiçeği
    p = A(p, float); a0 = R.uniform(0, 6.28); L = .055 * s; V, F, C = [], [], []
    for i in range(n): a = a0 + i / n * 6.283; d = A([math.cos(a), math.sin(a), .25]); q = A([-math.sin(a), math.cos(a), 0]); w = L * (.80 if red else .26); b = len(V); e = 9; V += [p + d * L * (.15 + 1.2 * k / e) + s_ * q * w * math.sin(math.pi * min(1, (k / e) ** .7 * .97 + .02)) + A([0, 0, L * (.35 if red else .1) * (k / e) ** 2]) for k in range(e + 1) for s_ in (-1, 0, 1)]; F += [(b + k * 3 + j, b + k * 3 + j + 1, b + k * 3 + j + 4, b + k * 3 + j + 3) for k in range(e) for j in (0, 1)]; C += [A(petal) * R.uniform(.75, 1.1) * (.8 if j == 1 else 1) for k in range(e + 1) for j in range(3)]
    mesh('cicek', A(V), F, A(C), PET[0]); sphere(p + A([0, 0, L * .12]), L * .34, PET[1] if red else PET[2], (1, 1, .6))
PET = [None] * 3
def petals(): PET[:] = [painted(.6, sss=.2), plain((.02, .015, .012), .7), plain((.75, .42, .02), .7)]
def blades(P, h, lean, col, w=.007, seed=1):
    r = np.random.default_rng(seed); n = len(P); D = np.c_[r.normal(0, lean, (n, 2)), np.ones(n)]; L = h * r.uniform(.45, 1.1, n); t = np.linspace(0, 1, 6)[None, :, None]; B = np.c_[D[:, :2] * 1.1, np.full(n, -.22)]; hairs(P[:, None] + (D[:, None] * t + B[:, None] * t * t) * L[:, None, None], A(col)[r.integers(len(col), size=n)] * [.5, .55, .35] * r.uniform(.5, 1.3, (n, 1)), np.full(n, w), furmat(), .12)
GRASS = [(.10, .22, .025), (.15, .28, .035), (.22, .31, .05), (.07, .16, .02)]
def lawn(path):   # çayırın zemini: kısa ot ve seyrek çiçek, döşenebilir
    s = fresh(1024, 1024, 40, False); sky((1, .92, .78), .75); sun((.6, .35, -.7), 4.4, (1, .85, .62), 3); mesh('t', [(-1, -1, 0), (7, -1, 0), (7, 7, 0), (-1, 7, 0)], [(0, 1, 2, 3)], np.tile([.05, .07, .02], (4, 1)), painted(.95)); petals()
    m = 95000; P = np.c_[R.uniform(0, 6, (m, 2)), np.zeros(m)]; r = np.random.default_rng(5); D = np.c_[r.normal(0, .55, (m, 2)), np.ones(m)]; L = r.uniform(.12, .30, m); c = A(GRASS)[r.integers(4, size=m)] * r.uniform(.6, 1.4, (m, 1)) * (1 + .3 * np.sin(P[:, :1] * 2 * np.pi / 3) * np.sin(P[:, 1:2] * 2 * np.pi / 2)); t = np.linspace(0, 1, 4)[None, :, None]; Q = P[:, None] + D[:, None] * t * L[:, None, None]
    pts, cs = [], []
    for dx in (-6, 0, 6):
        for dy in (-6, 0, 6): k = (P[:, 0] + dx > -.4) & (P[:, 0] + dx < 6.4) & (P[:, 1] + dy > -.4) & (P[:, 1] + dy < 6.4); pts.append(Q[k] + A([dx, dy, 0])); cs.append(c[k])
    hairs(np.concatenate(pts), np.concatenate(cs), np.full(sum(map(len, pts)), .009), furmat(), .2)
    for i in range(46): x, y = R.uniform(.2, 5.8, 2); flower((x, y, .28), R.uniform(.9, 1.5), [(.85, .84, .78), (.78, .55, .03), (.50, .30, .70)][i % 3], None, 9 if i % 3 == 0 else 5)
    c = camera((3, 3, 20), (3, 3.0001, 0), 30); c.data.type = 'ORTHO'; c.data.ortho_scale = 6; c.rotation_euler = (0, 0, 0); render(path)
def tufts(path):   # yol kenarındaki ot kümeleri, 2×2: ot, papatya, gelincik, uzun ot
    fresh(1024, 1024, 48); sky((1, .92, .78), .7); sun((.3, -.9, -.6), .9, (1, .84, .6), 4); sun((-.2, .9, -.5), 2.8, (1, .85, .62), 10); petals()
    for q in range(4):
        cx, cz = (q % 2) * 4 - 2, (q // 2) * 4 - 2; n = 1500; r = np.random.default_rng(q + 3); P = np.c_[np.clip(r.normal(0, .62, n), -1.5, 1.5) + cx, r.normal(0, .25, n), np.full(n, cz - 1.9)]; blades(P, [2.1, 1.7, 1.8, 3.0][q], .22, GRASS if q != 3 else [(.24, .30, .06), (.38, .34, .12), (.14, .22, .03)], .014, q + 1)
        for i in range([0, 13, 8, 0][q]):
            x = cx + R.uniform(-1.3, 1.3); z = cz - 1.9 + R.uniform(1.2, 2.4); y = R.uniform(-.5, -.2); esya.rough_mesh([bone((x * .9 + cx * .1, y, cz - 1.9), (x, y, z), .016, .012, (.12, .22, .04))], .008, painted(.7)); before = set(bpy.data.objects); flower((0, 0, 0), 3.6 if q == 1 else 4.6, (.86, .85, .80) if q == 1 else (.70, .035, .015), None, 12 if q == 1 else 5, q == 2); e = bpy.data.objects.new('c', None); bpy.context.collection.objects.link(e)
            for o in set(bpy.data.objects) - before: 
                if o is not e: o.parent = e
            e.location = (x, y, z); e.rotation_euler = (R.uniform(.7, 1.3), R.uniform(-.4, .4), 0)
    c = camera((0, -12, 0), (0, 0, 0)); c.data.type = 'ORTHO'; c.data.ortho_scale = 8; render(path)
def bark(path):
    n = 1024; fx, fy = np.meshgrid(np.fft.fftfreq(n) * n, np.fft.fftfreq(n) * n)
    def noi(sx, sy, p, seed): r = np.random.default_rng(seed); f = np.sqrt((fx / sx) ** 2 + (fy / sy) ** 2); a = np.fft.ifft2(np.fft.fft2(r.normal(size=(n, n))) * (1 / (1 + f ** p))).real; return (a - a.mean()) / a.std()
    # Kabuk levhaları: dikine uzamış Voronoi hücreleri, aralarında derin çatlaklar.
    from scipy.spatial import cKDTree
    r = np.random.default_rng(3); Y, X = np.mgrid[0:n, 0:n] / n; X = X + noi(6, 3, 3, 1) * .014 + noi(26, 9, 3, 2) * .007; Y = Y + noi(5, 5, 3, 3) * .03; p = r.random((230, 2)); st = A([1, .2]); T = np.concatenate([p + [i, j] for i in (-1, 0, 1) for j in (-1, 0, 1)]); d, i = cKDTree(T * st).query(np.stack([X % 1, Y % 1], -1).reshape(-1, 2) * st, k=2); e = (d[:, 1] - d[:, 0]).reshape(n, n); lvl = r.random(230)[i[:, 0] % 230].reshape(n, n)
    h = np.clip(e / .02, 0, 1) ** .55 * (.55 + .25 * lvl) + noi(90, 22, 2.4, 4) * .075 + noi(200, 90, 2, 5) * .03; h = np.clip((h - np.percentile(h, .5)) / (np.percentile(h, 99.5) - np.percentile(h, .5)), 0, 1)
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 26; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 26; N = np.dstack([-gx, gy, np.ones_like(h)]); N /= np.linalg.norm(N, axis=2)[..., None]
    c = A([.05, .028, .016]) + (A([.36, .23, .145]) - A([.05, .028, .016])) * np.clip(h * 1.25 - .1, 0, 1)[..., None]; c *= 1 + .16 * noi(5, 3, 3, 6)[..., None]; c = np.clip(c, 0, 1) ** (1 / 2.2)
    Image.fromarray((c * 255).astype(np.uint8)).save(path); Image.fromarray(((N * .5 + .5) * 255).astype(np.uint8)).save(path.replace('.png', '-n.png'))
def twigs(k, path):   # arkadan ışık alan yapraklı dal, 2×2
    fresh(1024, 1024, 48); sky((1, .8, .6), .8); sun((.3, -.9, -.6), 5, (1, .8, .5), 4); sun((-.2, .9, -.5), 2.2, (1, .8, .6), 10); S = SEASON[k]; cols = S['leaf'] if k != 'bahar' else [(.10, .19, .02), (.16, .26, .03), (.07, .13, .015)]; base = [esya.leaf((0, 0, -50), (0, 0, 0), 1, A(c), R.uniform(.2, .8)) for c in cols for _ in range(3)]
    for q in range(4):
        cx, cz = (q % 2) * 4 - 2, (q // 2) * 4 - 2; parts = []; tips = []
        if k == 'kis':   # çıplak, dallanan çubuklar; üst yüzlerinde ince kar
            snow = []
            def grow(p, an, L, w, n):
                for _ in range(3): e = p + A([math.sin(an) * L / 3, R.normal(0, .06), math.cos(an) * L / 3]); parts.append(bone(p, e, w, w * .84, (.075, .045, .03), k=.02)); snow.append(bone(p + A([0, 0, w * .9]), e + A([0, 0, w * .9]), w * .95 + .008, w * .8 + .010, (.88, .92, .98), k=.02)); p = e; an += R.normal(0, .16); w *= .84; n and grow(p, an + R.choice([-1, 1]) * R.uniform(.5, .95), L * .62, w * .75, n - 1)
            for b in range(4): grow(A([cx, 0, cz - 1.8]), -.75 + b * .5 + R.normal(0, .1), R.uniform(2.2, 2.7), .05, 2)
            esya.rough_mesh(parts, .02, painted(.9), .004, 20); esya.rough_mesh(snow, .02, painted(.6, sss=.2), .008, 9); continue
        for b in range(6):
            a = -1.1 + b * .44 + R.normal(0, .1); L = R.uniform(1.3, 1.75); p0 = A([cx, 0, cz - 1.8]); p1 = p0 + A([math.sin(a) * L * .5, R.normal(0, .15), 1.0 + math.cos(a) * L * .25]); p2 = p1 + A([math.sin(a) * L * .6, R.normal(0, .2), math.cos(a) * L * .75 + .1]); parts += [bone(p0, p1, .045, .03, (.05, .03, .018), k=.03), bone(p1, p2, .03, .01, (.05, .03, .018), k=.03)]
            tips += [p1 + (p2 - p1) * t for t in np.linspace(0, 1.05, 7)] + [p0 + (p1 - p0) * t for t in (.55, .8)]
        esya.rough_mesh(parts, .022, painted(.9), .006, 20)
        for t in tips:
            for _ in range(5): p = t + R.normal(0, .17, 3); p[0] = np.clip(p[0], cx - 1.75, cx + 1.75); p[2] = np.clip(p[2], cz - 1.7, cz + 1.7); inst(base[R.integers(len(base))], p, R.uniform(-1, 1, 3) * [1.2, 1, 3.1] + [1.57, 0, 0], R.uniform(.38, .62))
    c = camera((0, -12, 0), (0, 0, 0)); c.data.type = 'ORTHO'; c.data.ortho_scale = 8; render(path)
AIR = dict(
  guz=dict(zen=(.34, .30, .30), mid=(1.0, .46, .16), hor=(1.25, .72, .28), sun=(1, .74, .36), fog=(.80, .40, .15), glow=9, crown=[(.42, .11, .012), (.52, .20, .02), (.34, .07, .01), (.50, .27, .035)], pine=.12, far=420, key=3.6),
  firtina=dict(zen=(.05, .06, .085), mid=(.13, .14, .17), hor=(.26, .25, .25), sun=(.4, .42, .5), fog=(.16, .16, .18), glow=.35, crown=[(.24, .075, .012), (.28, .12, .02), (.16, .05, .01)], pine=.2, far=260, key=.5),
  kis=dict(zen=(.22, .38, .66), mid=(.62, .70, .84), hor=(1, .80, .64), sun=(1, .82, .62), fog=(.70, .74, .84), glow=4, crown=[(.62, .68, .78), (.5, .56, .68), (.72, .78, .88)], pine=.5, far=420, key=2.2),
  bahar=dict(zen=(.10, .28, .70), mid=(.42, .66, .92), hor=(.95, .90, .74), sun=(1, .90, .66), fog=(.62, .72, .62), glow=5, crown=[(.09, .20, .018), (.14, .27, .025), (.06, .14, .015), (.22, .30, .04)], pine=.15, far=460, key=3.4))
def far(k, path, w=2048):
    a = AIR[k]; s = fresh(w, w // 2, 24, False); D = Vector((0, 1, .25)).normalized(); W = bpy.data.worlds.new('w'); s.world = W; W.use_nodes = True; N, L = W.node_tree.nodes, W.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputWorld'); bg = N.new('ShaderNodeBackground'); L.new(bg.outputs[0], o.inputs[0])
    tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sep.inputs[0]); r = N.new('ShaderNodeValToRGB'); L.new(sep.outputs[2], r.inputs[0]); e = r.color_ramp.elements; e[0].position, e[0].color = 0, (*a['hor'], 1); e[1].position, e[1].color = .75, (*a['zen'], 1); q = e.new(.22); q.color = (*a['mid'], 1)
    M = lambda op, x, y=None: (lambda n: (n.__setattr__('operation', op), [L.new(v, n.inputs[i]) if hasattr(v, 'node') else n.inputs[i].__setattr__('default_value', v) for i, v in enumerate((x, y)) if v is not None], n.outputs[0])[2])(N.new('ShaderNodeMath'))
    dt = N.new('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'; L.new(tc.outputs['Generated'], dt.inputs[0]); dt.inputs[1].default_value = D; dp = M('MAXIMUM', dt.outputs['Value'], 0.); g = M('ADD', M('MULTIPLY', M('POWER', dp, 900.), a['glow'] * 3), M('ADD', M('MULTIPLY', M('POWER', dp, 60.), a['glow'] * .12), M('MULTIPLY', M('POWER', dp, 7.), a['glow'] * .045)))
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2, 2, 9); L.new(tc.outputs['Generated'], mp.inputs[0]); no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 9; L.new(mp.outputs[0], no.inputs[0]); cr = N.new('ShaderNodeValToRGB'); L.new(no.outputs[0], cr.inputs[0]); cr.color_ramp.elements[0].position = .46; cr.color_ramp.elements[1].position = .72
    cm = N.new('ShaderNodeMix'); cm.data_type = 'RGBA'; L.new(cr.outputs[0], cm.inputs[0]); L.new(r.outputs[0], cm.inputs[6]); cm.inputs[7].default_value = (*(A(a['hor']) * (1.25 if k != 'firtina' else .45)), 1); gc = N.new('ShaderNodeMix'); gc.data_type = 'RGBA'; gc.blend_type = 'ADD'; gc.inputs[0].default_value = 1; L.new(cm.outputs[2], gc.inputs[6]); sc = N.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs[0].default_value = a['sun']; L.new(g, sc.inputs['Scale']); L.new(sc.outputs[0], gc.inputs[7]); L.new(gc.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = 1
    sun(-D * 1, a['key'], a['sun'], 2)
    def foggy(leafy):
        def b(N, L):
            t = N.new('ShaderNodeAttribute'); t.attribute_name = 'renk'; d = N.new('ShaderNodeBsdfDiffuse'); L.new(t.outputs[0], d.inputs[0]); sh = d.outputs[0]
            if leafy: tr = N.new('ShaderNodeBsdfTranslucent'); L.new(t.outputs[0], tr.inputs[0]); m = N.new('ShaderNodeMixShader'); m.inputs[0].default_value = .5; L.new(sh, m.inputs[1]); L.new(tr.outputs[0], m.inputs[2]); sh = m.outputs[0]
            c = N.new('ShaderNodeCameraData'); x = N.new('ShaderNodeMath'); x.operation = 'DIVIDE'; L.new(c.outputs['View Distance'], x.inputs[0]); x.inputs[1].default_value = -a['far']; y = N.new('ShaderNodeMath'); y.operation = 'EXPONENT'; L.new(x.outputs[0], y.inputs[0]); em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (*a['fog'], 1); m = N.new('ShaderNodeMixShader'); L.new(y.outputs[0], m.inputs[0]); L.new(em.outputs[0], m.inputs[1]); L.new(sh, m.inputs[2]); return m.outputs[0]
        return mat('sisli', b)
    H = lambda x, y: (lambda r: -9 + 9 * np.clip((r - 60) / 200, 0, 1) * (np.sin(x * .021 + 1) + np.cos(y * .018 + x * .006)) + 125 * np.clip((r - 230) / 330, 0, 1) ** 1.3 * (.62 + .30 * np.sin(np.arctan2(x, y) * 5 + 1) + .18 * np.sin(np.arctan2(x, y) * 13 + 2) + .08 * np.sin(np.arctan2(x, y) * 31)))(np.hypot(x, y))
    nr, na = 150, 420; rr = 8 * (90 ** np.linspace(0, 1, nr)); an = np.linspace(0, 6.2832, na, endpoint=False); X = (rr[:, None] * np.sin(an)).ravel(); Y = (rr[:, None] * np.cos(an)).ravel(); C = np.tile(A(a['crown'][0]) * .7, (len(X), 1)); F = [(i * na + j, (i + 1) * na + j, (i + 1) * na + (j + 1) % na, i * na + (j + 1) % na) for i in range(nr - 1) for j in range(na)]; mesh('tepe', np.c_[X, Y, H(X, Y)], F, C, foggy(False)); lm = foggy(True)
    def tree(col, pine):
        n = 1500; V, C = [], []
        if pine: z = R.random(n) ** .8; rad = (1 - z) * 2.6 + .15; an = R.uniform(0, 6.283, n); q = np.sqrt(R.random(n)) * rad; P = np.c_[np.cos(an) * q, np.sin(an) * q, 1 + z * 10 - q * .35]; col = A((.03, .05, .02)) if k != 'kis' else A((.35, .42, .48))
        else: cen = R.normal(0, 1.15, (9, 3)) * [1, 1, .9] + [0, 0, 6.6]; P = cen[R.integers(9, size=n)] + (lambda d: d / np.linalg.norm(d, axis=1)[:, None])(R.normal(size=(n, 3))) * (1.5 * R.random(n)[:, None] ** .4)
        for p in P: u, v = R.normal(0, .17, (2, 3)); V += [p - u - v, p + u - v, p + u + v, p - u + v]; C += [col * R.uniform(.55, 1.5)] * 4
        F = [(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 3) for i in range(n)]; b = len(V)
        for z, r_ in ((-1, .22), (7, .1)): V += [A([r_ * math.cos(i * 1.571), r_ * math.sin(i * 1.571), z]) for i in range(4)]; C += [A([.03, .018, .012])] * 4
        F += [(b + i, b + (i + 1) % 4, b + 4 + (i + 1) % 4, b + 4 + i) for i in range(4)]; o = mesh('agac', A(V), F, A(C), lm, False); o.location = (0, 0, -900); return o
    kinds = [(tree(A(c), False), 0) for c in a['crown'] for _ in range(2)]; pines = [tree(A((1, 1, 1)), True) for _ in range(3)]
    for i in range(5200):
        r_ = 30 * (15 ** math.sqrt(R.random())); q = R.uniform(0, 6.283); x, y = r_ * math.sin(q), r_ * math.cos(q); o = pines[i % 3] if R.random() < a['pine'] else kinds[i % len(kinds)][0]
        if abs(x) < 9 and y > 0 and r_ < 120: continue
        inst(o, (x, y, float(H(A([x]), A([y]))[0]) - .3), (0, 0, R.uniform(0, 6.28)), R.uniform(.75, 1.5) * (1 + r_ / 500))
    c = camera((0, 0, 15), (0, 10, 15)); c.data.type = 'PANO'; c.data.panorama_type = 'EQUIRECTANGULAR'; render(path)
if __name__ == '__main__':
    k, *r = sys.argv[1:]
    if k == 'zemin': ground(*r)
    if k == 'kabuk': bark(*r)
    if k == 'cayir': lawn(*r)
    if k == 'otlar': tufts(*r)
    if k == 'dal': twigs(*r)
    if k == 'uzak': far(r[0], r[1], int(r[2]) if len(r) > 2 else 2048)
