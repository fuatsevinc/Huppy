# Tilki ve ona komşu yırtıcılar: ortak yüz (badem göz, sivri burun, içi tüylü kulak), oturan yavru ve ayakta duran yetişkin.
from kit import *
from hayvanlar import quad
INK_ = (.012, .008, .006)
def iris(c, r, col, look=(0, -1, 0), pupil=.30, slit=1.):
    # Göz tek küredir: ortada bebek, çevresinde renk, dışında koyu halka.
    o = sphere((0, 0, 0), r, plain((0, 0, 0))); me = o.data; v = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3) / r; d = A(look, float); d /= np.linalg.norm(d); s = np.cross(d, [0, 0, 1]); s /= np.linalg.norm(s); u = np.cross(s, d); x, y, f = v @ s, v @ u, v @ d; q = np.hypot(x, y); p = np.hypot(x / slit, y); a = np.arctan2(y, x)
    k = np.tile(A(col), (len(v), 1)) * (.75 + .5 * np.clip(-y * 1.2 + .3, 0, 1) + .18 * np.sin(a * 23))[:, None]; k = k * np.clip((.74 - q) / .12, .05, 1)[:, None]; k = np.where(((p < pupil) & (f > 0))[:, None], .002, k); k = np.where((f < 0)[:, None], .01, k)
    at = me.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.c_[np.clip(k, 0, 1), np.ones(len(k))].astype(np.float32).ravel()); m = painted(.05); m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = 1; me.materials.clear(); me.materials.append(m); bpy.context.view_layer.objects.active = o; o.modifiers.new('s', 'SUBSURF').render_levels = 2; o.location = c; return o
def face(h, s, o):
    """h: başın ortası, s: ölçek. Dönen: parçalar, boya, tüysüz yer, gözleri ve burnu ekleyen işlev."""
    g = lambda k, d=None: o.get(k, d); H = A(h, float); at = lambda x, y, z: H + A([x, y, z]) * s; C, W = A(g('coat', (.30, .085, .016))), A(g('white', (.74, .67, .58))); L = g('snout', .34); w = g('jaw', 1); F = g('fur', .055) * s; ew, eh, ex, tilt = g('ear', (.115, .30, .165, .30))
    ey = A([g('eyex', .108), -.215, .055]); er = g('eye', .05)
    p = [ball(at(0, .03, .02), A([.245, .245, .225]) * s, C, F, (0, 1, .25), .08), ball(at(0, -.10, .10), A([.15, .15, .10]) * s, C, F * .7, (0, 1, .5), .08 * s), bone(at(0, -.17, -.02), at(0, -.18 - L, -.085), .115 * s * w, .052 * s * w, C, F * .30, (0, 1, .25), .10 * s), bone(at(0, -.12, -.11), at(0, -.15 - L, -.125), .085 * s * w, .036 * s * w, W, F * .4, (0, 1, -.3), .04 * s)]
    p += mirror([ball(at(.165, -.02, -.085), A([.125, .16, .125]) * s * g('cheekr', 1), C, F * 1.9, (1, .8, -.7), .10 * s), ball(at(.075, -.21, -.095), A([.075, .13, .06]) * s, W, F * .55, (.6, 1, -.5), .05 * s)])
    a, b = at(ex, .06, .16), at(ex + math.sin(tilt) * eh, .08, .16 + math.cos(tilt) * eh); d = (b - a) / np.linalg.norm(b - a); E = g('earback', C * .8)
    p += mirror([dict(ball(a + d * eh * .30 * s, A([ew, .03, eh * .42]) * s, E, F * .5, d, .03 * s), rot=(0, tilt, 0)), dict(ball(a + d * eh * .66 * s, A([ew * .56, .024, eh * .40]) * s, E, F * .45, d, .05 * s), rot=(0, tilt, 0)), ball(a, A([ew * .95, .07, ew]) * s, C, F * .9, d, .05 * s)])
    if g('tuft'): p += mirror([bone(b, b + d * .05 * s, .016 * s, .006 * s, INK_, .11 * s, d, .01)])
    eyes = [H + A([ey[0] * k, ey[1], ey[2]]) * s for k in (1, -1)]; nose = at(0, -.205 - L - g('nosey', 0), -.062)
    def paint(P, c):
        q = (P - H) / s; X = np.abs(q[:, 0]); near = np.linalg.norm(q, axis=1) < .75; mix = lambda c, k, w_: c + (A(k) - c) * (np.clip(w_, 0, 1) * near)[:, None]; sm = lambda v, a_, b_: np.clip((v - a_) / (b_ - a_), 0, 1)
        along = sm(q[:, 1], -.12, -.42)   # burna doğru
        c = mix(c, W, sm(-q[:, 2] + X * .32 - along * .02, .075, .115) * sm(q[:, 1], .16, .02))      # yanak ve çene beyazı
        c = mix(c, g('bridge', C * 1.05), sm(.075 - along * .025 - X, 0, .03) * sm(q[:, 2], -.13, -.07) * sm(q[:, 1], .0, -.12))
        for t in (1, -1): e = np.linalg.norm((q - ey * [t, 1, 1]) * [1, .6, 1], axis=1); c = mix(c, g('brow', C * 1.5), np.exp(-((e - er * 1.5) / .022) ** 2) * .55); c = mix(c, INK_, sm(er * 1.12 - e, 0, .010))
        tear = np.abs(X - (.075 - (-q[:, 1] - .22) * .13)); c = mix(c, g('tear', (.05, .02, .01)), sm(.026 - tear, 0, .014) * sm(-q[:, 1], .235, .27) * sm(-q[:, 1], .47, .38) * sm(q[:, 2] + .115, 0, .03) * .75)
        inn = (q[:, 1] < .068) & (q[:, 2] > .19); c = mix(c, g('inner', (.60, .47, .36)), inn * sm(ew * .80 - np.abs(X - ex - (q[:, 2] - .16) * math.tan(tilt)) - (q[:, 2] - .16) * .24, 0, .025) * .9)
        c = mix(c, E, sm(q[:, 2], .33, .40) * (q[:, 1] > .05) * .9); return g('extra')(P, q, c, mix, sm) if o.get('extra') else c
    bald = lambda P: np.clip(1.5 - np.min([np.linalg.norm((P - e) / s, axis=1) for e in eyes], 0) / (er * .98), 0, 1)
    def finish(a):
        a.objs += [iris(e + A([0, .008 * s, 0]), er * s, g('iris', (.40, .15, .015)), (.10 * k, -1, .02), g('pupil', .42), g('slit', .62)) for e, k in zip(eyes, (1, -1))]
        for k in (1, -1):   # göz kapakları gözü badem gibi kapatır
            c = eyes[0 if k > 0 else 1]; R = er * s; q = lambda x, z: c + A([x * k * R, -math.sqrt(max(.05, 1.12 - x * x * .8 - z * z)) * R, z * R])
            O = g('open', .66); up = [q(-1.0, -.32), q(-.55, O * .62), q(.1, O), q(.7, O * .84), q(1.05, .22)]; lo = [q(-1.0, -.32), q(-.4, -.70), q(.35, -.68), q(1.05, .22)]; a.objs.append(Animal(chain(up, A([R * .10, R * .15, R * .17, R * .14, R * .08]) * g('lid', 1), INK_, fur=0, k=.01) + chain(lo, A([R * .10, R * .11, R * .11, R * .08]) * g('lid', 1), INK_, fur=0, k=.01), 0, step=max(.005, .006 * s), skin=1).obj)
        n = g('nose', .042) * s; a.objs.append(Animal([ball(nose, A([1.12, .75, .82]) * n, g('nosecol', INK_), k=n * .5), *mirror([ball(nose + A([.55, .1, -.05]) * n, n * .6, g('nosecol', INK_), k=n * .5)])], 0, step=.007 * s, skin=1).obj); a.objs[-1].data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .32
        a.whiskers((H[0] + .05 * s, nose[1] + .09 * s, nose[2] - .035 * s), 8, .30 * s, r=.0016 * s); return a
    return p, paint, bald, finish
FOX_ = dict()
CUB = dict(open=.84, snout=.20, eye=.058, eyex=.112, ear=(.115, .24, .165, .34), fur=.07, coat=(.27, .095, .026), cheekr=1.05, iris=(.24, .105, .02), slit=.9, pupil=.50, nose=.038)
def dress(p, paint, bald, finish, count, seed, thick=.0028): return finish(Animal(p, count, thick, .016, paint, bald, seed))
def cub(count=120000, seed=3):   # oturan yavru
    C, W, K = A(CUB['coat']), (.70, .62, .52), (.035, .02, .014); hp, pt, bd, fin = face((0, -.12, 1.14), 1.12, CUB)
    p = [ball((0, .14, .42), (.29, .33, .38), C, .09, (0, .4, -1)), bone((0, .06, .6), (0, -.02, .95), .23, .19, C, .09, (0, .3, -1), .12), ball((0, -.12, .70), (.145, .13, .24), W, .10, (0, -.2, -1), .08)]
    p += mirror([ball((.21, .14, .24), (.15, .27, .22), C, .075, (.3, .5, -1), .08), bone((.21, -.1, .06), (.22, -.27, .05), .062, .055, C * .5, .03), bone((.115, -.13, .62), (.11, -.24, .3), .085, .062, C, .05, k=.08), bone((.11, -.24, .32), (.11, -.26, .07), .060, .052, K, .035, k=.03), ball((.112, -.31, .05), (.062, .085, .046), K, .025, (0, -1, 0), .03)])
    p += chain([(.1, .42, .16), (.34, .5, .11), (.52, .3, .1), (.56, .08, .1)], A([.09, .13, .13, .06]) * CUB.get('tail', 1), C, fur=.13 * CUB.get('tail', 1), k=.1)
    def paint(P, c): c = pt(P, c); t = np.clip((np.linalg.norm(P - A([.57, .05, .1]), axis=1) - .10) / .06, 0, 1)[:, None]; return c * t + A(W) * (1 - t)
    return dress(p + hp, paint, bd, fin, count, seed)
def stand(o, count=130000, seed=2, h=(0, -.66, 1.20), s=1.12):   # ayakta duran yetişkin, bize bakar
    g = lambda k, d=None: o.get(k, d); C, B, K = A(g('coat', (.30, .085, .016))), g('belly', (.72, .64, .55)), g('legs', (.03, .018, .013)); w, F = g('wide', 1), g('body', .085); hp, pt, bd, fin = face(h, s, o)
    p = [ball((0, 0, .80), (.25 * w, .32, .31), C, F * 1.2, (0, .6, -1)), ball((0, .75, .85), (.25 * w, .5, .29), C, F * 1.1, (0, 1, -.4), .15), bone((0, -.10, .92), (0, h[1] + .16, h[2] - .10), .23 * w, .18 * w, C, F * 1.5, (0, .4, -1), .12), ball((0, -.24, .84), (.17 * w, .15, .27), B, F * 1.6, (0, -.1, -1), .10)]
    lw = g('leg', 1); p += mirror([bone((.15 * w, -.05, .72), (.145 * w, -.13, .34), .115 * lw, .068 * lw, C, F * .5, k=.1), bone((.145 * w, -.13, .42), (.145 * w, -.15, .08), .066 * lw, .056 * lw, K, F * .3), ball((.147 * w, -.21, .055), (.068 * lw, .105 * lw, .05), K, F * .22, (0, -1, 0), .04), bone((.18 * w, .95, .7), (.19 * w, 1.05, .1), .14 * lw, .062 * lw, K, F * .5)])
    t = g('tail', 1)
    if t: p += chain([(0, 1.2, .95), (.30 * t, 1.55, .72), (.62 * t, 1.6, .60), (.92 * t, 1.5, .62)], [.09, .17 * t, .18 * t, .07], C, fur=F * 2.2, k=.1)
    def paint(P, c):
        c = pt(P, c); c = g('coatpaint')(P, c) if o.get('coatpaint') else c
        if t and g('tip', True): k = np.clip((P[:, 0] - .74 * t) / .08, 0, 1) * (P[:, 1] > 1); c = c * (1 - k[:, None]) + A(B) * k[:, None]
        return c
    return dress(p + hp, paint, bd, fin, count, seed, g('thick', .0028))
def grey(P, c): n = np.clip(.5 + noise(P * [1, 1, 1.6], 13) * .9, 0, 1)[:, None]; k = np.clip((P[:, 2] - .75) / .35, 0, 1)[:, None]; return c * (1 - .55 * n * k)
def spots(P, c): n = np.clip((noise(P * [1.2, .9, 1.2], 26) - .28) * 5, 0, 1) * (P[:, 1] > -.42); return c * (1 - .72 * n[:, None])
def ruff(P, q, c, mix, sm):   # vaşağın yüz çizgileri
    X = np.abs(q[:, 0]); return mix(c, (.05, .03, .02), sm(.014 - np.abs(X - .05 - (q[:, 2] - .12) * .3), 0, .01) * sm(q[:, 2], .13, .16) * sm(q[:, 1], .1, 0) * .7 + sm(.018 - np.abs(X - .235 + q[:, 2] * .2), 0, .012) * sm(q[:, 2], .02, -.06) * .6)
WOLF = dict(coat=(.15, .13, .115), white=(.56, .53, .49), belly=(.46, .43, .39), legs=(.24, .205, .17), snout=.38, jaw=1.28, ear=(.095, .22, .165, .30), earback=(.10, .075, .055), eye=.042, eyex=.102, iris=(.62, .36, .06), pupil=.34, slit=1, nose=.054, wide=1.12, body=.10, cheekr=1.15, fur=.065, tail=.9, tip=False, coatpaint=grey, bridge=(.11, .09, .075), brow=(.50, .46, .41), tear=(.10, .07, .05), leg=1.2)
DINGO = dict(WOLF, coat=(.46, .24, .085), white=(.72, .60, .46), belly=(.66, .52, .38), legs=(.60, .42, .26), earback=(.40, .20, .07), bridge=(.40, .20, .07), brow=(.52, .30, .13), tear=(.34, .17, .06), iris=(.30, .15, .04), pupil=.5, slit=.0, fur=.040, cheekr=1.0, wide=1.0, coatpaint=None, tip=False)
LYNX = dict(nosey=.045, open=.62, coat=(.34, .19, .095), white=(.74, .68, .60), belly=(.70, .62, .52), legs=(.33, .20, .11), snout=.10, jaw=1.15, ear=(.10, .19, .16, .26), earback=(.05, .035, .028), eye=.055, eyex=.105, iris=(.42, .27, .05), pupil=.34, slit=.8, nose=.040, wide=1.05, body=.07, cheekr=1.28, fur=.065, tail=0, tuft=True, coatpaint=spots, extra=ruff, bridge=(.32, .17, .08), leg=1.35)
def stripes(P, q, c, mix, sm):   # porsuk: beyaz yüz, gözün üstünden geçen iki kara çizgi
    X = np.abs(q[:, 0]); n = sm(q[:, 1], .16, .06); c = mix(c, (.80, .76, .68), n); return mix(c, (.018, .014, .012), sm(.058 - np.abs(X - .115 + sm(-q[:, 1], .25, .5) * .05), 0, .02) * sm(q[:, 2], -.12, -.06) * n * sm(-q[:, 1], .55, .45))
def drab(P, c): n = np.clip(.5 + noise(P, 17), 0, 1)[:, None]; k = np.clip((P[:, 2] - .55) / .2, 0, 1)[:, None] * (P[:, 1] > -.45)[:, None]; return c * (1 - k) + (A([.05, .042, .036]) * (1 - n) + A([.36, .33, .29]) * n) * k
BADGER = dict(coat=(.20, .18, .155), white=(.78, .74, .66), belly=(.02, .016, .013), legs=(.018, .014, .012), snout=.30, jaw=1.1, ear=(.055, .07, .20, .5), earback=(.02, .016, .013), inner=(.7, .65, .58), eye=.030, eyex=.115, iris=(.03, .018, .01), slit=1, nose=.052, wide=1.35, body=.10, cheekr=1.1, tail=.45, tip=False, coatpaint=drab, extra=stripes, leg=1.15)
def den():   # toprak inin içi: kökler, kuru ot, üç yavru, önde boşluk
    import esya; bpy.context.scene.render.film_transparent = False; [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type == 'LIGHT']; sky((.42, .30, .22), .16); R = np.random.default_rng(8)
    n, k = 220, 110; V, Q = [], []
    for i in range(n):
        for j in range(k): a = i / n * 6.283; u = j / (k - 1); r = (2.5 + .5 * u) * (1 - .55 * max(0, u - .45) ** 1.2); V.append((r * math.cos(a), 3.0 - u * 9.5, 1.15 + r * .72 * math.sin(a)))
    V = A(V); d = noise(V, 2.1) * .20 + noise(V, 5.3) * .10 + noise(V, 14) * .035; c = V.copy(); c[:, 1] = 0; c -= A([0, 0, 1.15]); c /= np.linalg.norm(c, axis=1)[:, None]; V = V - c * d[:, None]; V[:, 2] = np.maximum(V[:, 2], -.14 + noise(V, 4) * .05); F = [(i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + j + 1, i * k + j + 1) for i in range(n) for j in range(k - 1)]
    mesh('in', V, F, A([.105, .058, .032]) * np.clip(.75 + noise(V, 9) * .5, .3, 1.4)[:, None], painted(.95, bump=1., scale=7)); b = [(2.6 * math.cos(q / 40 * 6.283), 3.02, 1.15 + 2.2 * math.sin(q / 40 * 6.283)) for q in range(40)]; mesh('dip', b, [tuple(range(40))], np.tile([.05, .028, .016], (40, 1)), painted(.95, bump=1., scale=5), False)
    for q in range(13): a = R.uniform(.35, 2.8); r = 2.25; y = R.uniform(-1.8, 2); p0 = A([r * math.cos(a), y, 1.15 + r * .72 * math.sin(a) + .1]); pts = [p0]; [pts.append(pts[-1] + A([-math.cos(a) * .16 + R.normal(0, .12), R.normal(0, .12), -R.uniform(.10, .26)])) for _ in range(5)]; esya.rough_mesh(chain(pts, list(np.linspace(.05, .008, 6)), (.16, .09, .05)), .012, painted(.9), .006, 18)
    m = 26000; a = R.uniform(0, 6.283, m); r = np.sqrt(R.random(m)) * 1.95; P = np.c_[r * np.cos(a), r * np.sin(a) * .9 + .2, -.12 + .12 * np.clip(r - 1.1, 0, 1) + R.uniform(-.04, .05, m)]; b = R.uniform(0, 6.283, m); D = np.c_[np.cos(b), np.sin(b), R.normal(.12, .25, m)]; t = np.linspace(0, 1, 5)[None, :, None]; hairs(P[:, None] + D[:, None] * t * R.uniform(.12, .40, m)[:, None, None] + A([0, 0, -.10]) * t * t, A([.20, .125, .055]) * R.uniform(.3, 1.4, (m, 1)), np.full(m, .006), furmat(), .5)
    cub(110000, 3).place((0, -.30, -.08), (0, 0, .08), .98); cub(90000, 4).place((-1.02, .30, -.06), (0, 0, .42), .86); cub(90000, 5).place((1.05, .34, -.06), (0, 0, -.34), .88)
    l = bpy.data.lights.new('i', 'SPOT'); l.energy = 15000; l.color = (1, .70, .42); l.spot_size = .75; l.shadow_soft_size = .3; o = bpy.data.objects.new('i', l); bpy.context.collection.objects.link(o); o.location = (2.0, -6.2, 3.0); o.rotation_euler = (Vector((0, 0, .7)) - o.location).to_track_quat('-Z', 'Y').to_euler(); area((-1.6, -4.5, 1.6), (0, 0, .8), 190, 1.6, (1, .78, .60)); area((0, .9, 2.5), (0, 2.6, .6), 120, 1.2, (1, .60, .32)); area((0, 1.9, 2.3), (0, 0, .9), 70, 1, (1, .6, .32)); camera((0, -6.0, 1.45), (0, 0, .82), 36, (5.5, 1.8))
