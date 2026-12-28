# Dört ayaklılar ve kuşlar: ölçü değiştirerek ayrı hayvan çıkar. Oyunlarda yavru ya da kovalayan olarak kullanılır.
from kit import *
def quad(o, count=90000, seed=2):
    g = lambda k, d: o.get(k, d); C, B, L, E = g('coat', (.3, .1, .03)), g('belly', (.7, .6, .5)), g('legs', (.06, .03, .02)), g('ear', (.05, .02, .01)); S, F = g('snout', .34), g('fur', .07); hx, hy, hz = g('head', (0, -.62, 1.22)); w = g('wide', 1); er, ex = g('earsize', .17), g('earx', .17); hr = g('skull', .25)
    p = [ball((0, 0, .82), (.29 * w, .34, .33), C, F * 1.2, (0, .6, -1)), ball((0, .75, .85), (.27 * w, .5, .3), C, F * 1.1, (0, 1, -.4), .15), bone((0, -.12, .95), (hx, hy + .12, hz - .05), .24 * w, .19 * w, C, F * 1.3, (0, .7, -1), .12), ball((0, -.24, .78), (.17 * w, .16, .27), B, F * 1.5, (0, -.1, -1), .1),
         ball((hx, hy, hz), (hr * w, hr * 1.05, hr * .92), C, F * .6, (0, 1, .25), .1), bone((hx, hy - hr * .55, hz - .06), (hx, hy - hr * .7 - S, hz - .115), hr * .56 * w, hr * .27 * w, g('muzzle', C), F * .28, (0, 1, .2), .1), bone((hx, hy - hr * .3, hz - .16), (hx, hy - hr * .62 - S, hz - .165), hr * .5, hr * .2, B, F * .45, (0, 1, -.5), .05)]
    p += mirror([ball((hr * .6 * w, hy - .02, hz - .13), (hr * .4, hr * .6, hr * .42), g('cheek', B), F * 1.2, (.8, .8, -.5), .09), bone((ex * w, hy + .1, hz + hr * .62), (ex * w * 1.32, hy + .1, hz + hr * .62 + er * 1.75), er * .62, .012, E, F * .35, (.1, .2, 1), .04), bone((ex * w * 1.02, hy + .045, hz + hr * .74), (ex * w * 1.28, hy + .07, hz + hr * .62 + er * 1.4), er * .44, .01, g('inner', B), F * .4, (0, 0, 1), .012),
                 bone((.17 * w, -.05, .75), (.17 * w, -.12, .3), .12, .075, C, F * .6, k=.1), bone((.17 * w, -.12, .34), (.17 * w, -.15, .07), .075, .062, L, F * .4), ball((.17 * w, -.2, .06), (.075, .11, .055), L, F * .3, (0, -1, 0), .04), bone((.19 * w, .95, .7), (.2 * w, 1.05, .1), .15, .07, L, F * .5)])
    t = g('tail', 1); 
    if t: p += chain([(0, 1.2, .95), (.25 * t, 1.6, .8), (.55 * t, 1.75, .85), (.8 * t, 1.7, 1.05)], [.08, .16 * t, .17 * t, .06], g('tailcol', C), fur=F * 2.4, k=.1)
    ey = (hr * .5 * w, hy - hr * .8, hz + hr * .2); er_ = g('eye', .058); a = Animal(p, count, g('thick', .003), .018, g('paint', None), lambda P: np.clip(1.45 - np.linalg.norm(A([1, 1, 1]) * np.c_[np.abs(P[:, 0]), P[:, 1], P[:, 2]] - A(ey), axis=1) / (er_ * .95), 0, 1), seed)
    a.eye(ey, er_, col=g('iris', (.10, .04, .008))); 
    for sx in (1, -1): a.objs.append(sphere((ey[0] * sx * 1.02, ey[1] - er_ * .5, ey[2]), er_ * .66, plain((.004, .003, .003), .05)))
    a.objs.append(sphere((hx, hy - hr * .7 - S - hr * .23 * w, hz - .085), g('nose', .05), plain((.012, .009, .009), .28), (1.15, .8, .85))); a.whiskers((.05, hy - hr * .5 - S, hz - .14), 7, .3); return a
FOX = dict(coat=(.30, .075, .014), belly=(.72, .64, .55), legs=(.03, .017, .012), ear=(.10, .035, .012), inner=(.35, .24, .17), snout=.36, earsize=.17, wide=.92, muzzle=(.33, .10, .025))
MARTEN = dict(coat=(.075, .032, .014), belly=(.70, .48, .2), cheek=(.13, .07, .035), inner=(.5, .36, .22), legs=(.03, .014, .008), ear=(.09, .04, .02), snout=.2, earsize=.09, earx=.15, head=(0, -.52, 1.12), skull=.23, iris=(.02, .01, .005), wide=.85, muzzle=(.09, .04, .02))

def feather(m, a, d, up, L, w, c1, c2, bands, tipc=None):   # a: kök, d: yön, up: yüzeyin dikmesi
    a, d, up = A(a, float), A(d, float), A(up, float); d /= np.linalg.norm(d); s = np.cross(d, up); s /= np.linalg.norm(s); n = 26; t = np.linspace(0, 1, n); W = w * np.clip(np.sin(np.clip(t * 1.02 + .1, 0, 1) ** .55 * np.pi) + .12, .1, 1) * np.where(t > .85, np.sqrt(np.clip(1 - ((t - .85) / .152) ** 2, 0, 1)), 1)
    V = []; C = []
    for i, x in enumerate(t):
        for j, u in enumerate((-1, -.5, 0, .5, 1)): V.append(a + d * L * x + s * W[i] * u + up * (.10 * L * x * x * -1 + .02 * (1 - u * u) * w * 8)); b = .5 + .5 * math.tanh(5 * math.sin((x + .04 * abs(u)) * bands * 6.283)); k = A(c1) * (1 - b) + A(c2) * b; k = k * (.75 if j == 2 else 1); C.append(k if x < .9 or tipc is None else A(tipc))
    F = [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(n - 1) for j in range(4)]; return mesh('telek', V, F, A(C), m)
HAWK = dict(back=(.075, .035, .016), band=(.30, .18, .09), chest=(.55, .40, .26), streak=(.12, .05, .02), beak=(.03, .03, .035), cere=(.7, .42, .03), iris=(.62, .30, .02), tail=(.32, .13, .05))
EAGLE = dict(back=(.040, .021, .012), band=(.13, .075, .035), chest=(.075, .038, .018), streak=(.20, .11, .04), beak=(.03, .03, .035), cere=(.72, .46, .04), iris=(.45, .20, .02), tail=(.42, .36, .28), nape=(.40, .22, .07))
OWL = dict(back=(.17, .085, .035), band=(.42, .27, .13), chest=(.62, .47, .30), streak=(.16, .07, .025), beak=(.55, .47, .22), cere=(.55, .45, .25), iris=(.03, .015, .01), tail=(.36, .20, .09), nape=(.34, .19, .085), disc=(.60, .43, .27))
def bird(o, flap=0, count=50000, seed=4):   # öne, aşağı doğru süzülen yırtıcı kuş
    B, D, H, K = A(o['back']), A(o['band']), A(o['chest']), A(o['streak']); paint = lambda P, c: c + (K - c) * (np.clip(noise(P * [1, 1, .45], 34) * 2.2 - .5, 0, 1) * (P[:, 1] < .1) * (P[:, 2] < 1.18) * .85)[:, None]
    p = [ball((0, .15, .8), (.21, .5, .2), H, .05, (0, 1, 0)), ball((0, .1, .92), (.2, .45, .16), B, .05, (0, 1, 0), .05), ball((0, -.42, .98), (.135, .16, .135), A(o.get('nape', B * 1.5)), .035, (0, 1, 0), .1), ball((0, -.45, .9), (.10, .12, .08), H, .03, (0, 1, 0), .05)]
    if 'disc' in o: p[2:] = [ball((0, -.42, .95), (.235, .20, .215), A(o['nape']), .05, (0, 1, 0), .1), ball((0, -.50, .85), (.20, .10, .13), A(o['disc']), .03, (0, .3, 1), .04)]   # baykuş: iri, yuvarlak baş
    p += mirror([bone((.12, 0, .92), (.6, -.12, .95 + flap * .3), .1, .06, B, .05, (0, 1, 0)), bone((.6, -.12, .95 + flap * .3), (1.12, .02, .95 + flap * .75), .06, .025, B, .045, (0, 1, 0)), bone((.08, .1, .68), (.1, -.12, .5), .09, .045, H, .05)])
    a = Animal(p, count, .0045, .02, paint, None, seed); m = painted(.55); up = A([0, 0, 1.])
    for s in (1, -1):
        X = A([s, 1, 1.])
        for i in range(11): u = i / 10; q = A([.62 + u * .5, -.1 + u * .1, .94 + flap * (.33 + u * .42)]); an = 1.35 - u * 1.05; d = A([math.cos(an), math.sin(an), flap * .75 * u - .02]); a.objs.append(feather(m, q * X, d * X, up, .62 + .28 * math.sin(u * 2.6), .06, D * .9, B * .8, 3.5, B * .35))
        for i in range(11): u = i / 10; q = A([.1 + u * .52, 0 - u * .1, .93 + flap * .3 * u]); a.objs.append(feather(m, q * X, A([.12 + u * .1, 1, -.05]) * X, up, .5, .06, D, B, 3, B * .5))
        for r, L in ((0, .3), (1, .2)):
            for i in range(20): u = i / 19; q = A([.12 + u * .95, -.02 - math.sin(u * 3.1) * .1 - r * .03, .915 - r * .02 + flap * (.3 * min(1, u * 2) + .45 * max(0, u - .5) * 1.6)]); a.objs.append(feather(m, q * X, A([.12 + u * .5, 1, 0]) * X, up, L, .045, H * .8, K, 1.5))
        for i in range(4): an = -.5 + i * .33; f = A([.1, -.14, .48]); c = [f, f + A([math.sin(an) * .07, -.09, .02]), f + A([math.sin(an) * .12, -.15, -.03])]; a.objs += [Animal(chain([x * X for x in c], [.022, .017, .012], o['cere'], fur=0), 0, step=.008, skin=1).obj, Animal([bone(c[2] * X, (c[2] + A([0, -.045, -.055])) * X, .014, .002, (.01, .01, .01), 0)], 0, step=.006, skin=1).obj]
        if 'disc' in o:
            c0 = A([s * .092, -.555, .775]); a.objs += [sphere(tuple(c0), .050, plain(o['iris'], .04, Coat_Weight=1.))]
            for i in range(26): an = i * .2417; e = A([math.cos(an), 0, 0]) + math.sin(an) * A([0, .78, -.62]); q = c0 + e * .062 + A([0, .012, .012]); a.objs.append(feather(m, q, e + A([0, .10, .12]), A([0, -.62, -.78]), .085, .022, A(o['disc']), D, 2, D))
            continue
        a.objs += [sphere((s * .088, -.525, 1.015), .032, plain(o['iris'], .05, Coat_Weight=1.)), sphere((s * .1, -.542, 1.016), .019, plain((.003, .003, .003), .05))]; a.objs.append(Animal([bone((s * .05, -.56, 1.055), (s * .125, -.45, 1.05), .017, .02, B, 0)], 0, step=.008, skin=1).obj)
    for i in range(9): an = (i - 4) * .13; a.objs.append(feather(m, (math.sin(an) * .1, .55, .82), (math.sin(an), 1, -.05), up, .6, .07, A(o['tail']), B, 3.5, D))
    if 'disc' in o: a.objs.append(Animal([bone((0, -.585, .765), (0, -.625, .690), .026, .006, o['beak'], 0)], 0, step=.006, skin=1).obj); return a
    a.objs += [Animal([bone((0, -.54, .975), (0, -.62, .97), .05, .036, o['cere'], 0), bone((0, -.62, .968), (0, -.675, .93), .034, .018, o['beak'], 0), bone((0, -.675, .93), (0, -.672, .885), .016, .003, o['beak'], 0)], 0, step=.007, skin=1).obj]; return a
