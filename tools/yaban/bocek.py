# Karınca ve arı: yürüyen karınca, uçan arı, yavruları ve arının çiçekleri. Tüyler kos.py'deki gibi bir kez ekilir, her karede gövdeyle taşınır.
# Kullanım: python3 bocek.py karinca|ari|bocek|esekarisi kos|yuru|on|arka klasör [kareler]   |   python3 bocek.py esya papatya|lavanta|polen|tohum|halka çıktı.png
import sys
from pathlib import Path
import kos
from kit import *
TAU = kos.TAU
def ant(o, ph=None):
    """Altı bacak üçer üçer basar. Karnı arkada, başı önde."""
    g = lambda k, d=None: o.get(k, d); C, K = A(g('coat')), A(g('legs')); F, b, hd = g('fur', .014), g('belly', 1), g('head', 1); run = ph is not None; T = (ph or 0) * TAU; G = g('gait', 1) if run else 0; up = .025 * math.cos(2 * T) * G; sw = .05 * math.sin(T) * G; at = lambda x, y, z: A([x + sw * y, y, z + up]); back = (0, 1, -.2)
    p = [ball(at(0, .62, .60 + .03 * math.sin(2 * T) * G), A([.33, .42, .31]) * b, C, F, back, .05), ball(at(0, .16, .50), (.085, .10, .10), C, F, back, .05), ball(at(0, -.12, .58), (.165, .25, .165), C, F, back, .05), ball(at(0, -.36, .66), (.13, .15, .13), C, F, back, .06), ball(at(.0, -.66 - .06 * (hd - 1), .84 + .16 * (hd - 1)), A([.255, .235, .235]) * hd, C, F, (0, 1, .1), .05)]
    H = at(0, -.66 - .06 * (hd - 1), .84 + .16 * (hd - 1))
    for s in (1, -1):   # duyargalar önü yoklar
        q = .06 * math.sin(2 * T + s) * G; a = H + A([.11 * s, -.06, .19]) * hd; m = H + A([(.26 + q) * s, -.02, .52]) * hd; e = H + A([(.44 + q * 2) * s, -.20, .56 + q]) * hd; p += [bone(a, m, .026 * hd, .024 * hd, K, .004, k=.02), bone(m, e, .026 * hd, .038 * hd, K, .004, k=.02)]
    for i, (ry, fx, fy) in enumerate(((-.34, .56, -.78), (-.14, .70, -.08), (.02, .60, .62))):
        for s in (1, -1):
            q = ((ph or 0) + (.5 if (i % 2) ^ (s > 0) else 0)) % 1; y, z = 0., 0.
            if run: u = q / .55; y, z = ((-1 + 2 * u) * .17, 0.) if q < .55 else (math.cos(math.pi * (q - .55) / .45) * .17, math.sin(math.pi * (q - .55) / .45) * .16)
            r = at(.11 * s, ry, .54); f = A([fx * s, fy + y * G, .025 + z * G]); kn = r * .52 + f * .48 + A([.05 * s, 0, .36 + z * G * .5]); an = kn * .22 + f * .78 + A([.03 * s, 0, .05]); p += [bone(r, kn, .058, .044, C, F, k=.04), bone(kn, an, .042, .028, C, F, k=.03), bone(an, f + A([.05 * s, -.02, 0]), .027, .022, K, .003, k=.02)]
    return p
def bee(o, ph=None):
    """Tombul, tüylü arı. Uçarken karnı aşağı sallanır, bacakları sarkar."""
    g = lambda k, d=None: o.get(k, d); C, K = A(g('coat')), A((.030, .020, .014)); F, hd = g('fur', .055), g('head', 1); T = (ph or 0) * TAU; G = 1 if ph is not None else 0; up = .03 * math.sin(T) * G; dip = .07 * math.sin(T - .8) * G; back = (0, 1, -.15); at = lambda x, y, z: A([x, y, z + up])
    p = [dict(ball(at(0, .44, .66 + dip), (.36, .46, .35), C, F, back, .10), rot=(.20 + dip, 0, 0)), ball(at(0, -.10, .84), (.33, .31, .31), C, F * 1.35, back, .10), ball(at(0, -.46, .88 + .06 * (hd - 1)), A([.25, .22, .24]) * hd, C, F * .7, (0, 1, .1), .05), bone(at(0, .84, .56 + dip * 1.4), at(0, .97, .50 + dip * 1.6), .06, .012, K, .004, back, .04)]; H = at(0, -.46, .88 + .06 * (hd - 1))
    for s in (1, -1):
        q = .05 * math.sin(T + s) * G; a = H + A([.09 * s, -.05, .20]) * hd; m = H + A([(.17 + q) * s, .02, .44]) * hd; e = H + A([(.34 + q) * s, -.10, .50]) * hd; p += [bone(a, m, .020 * hd, .018 * hd, K, .003, k=.02), bone(m, e, .018 * hd, .032 * hd, K, .003, k=.02)]
        for i, (y, L) in enumerate(((-.26, .22), (-.06, .27), (.14, .34))): w = .05 * math.sin(T - i * .8 + s) * G; r = at(.17 * s, y, .62); kn = r + A([.13 * s, .03 + w, -.12]); f = kn + A([-.02 * s, .10 + w * 1.6, -L + .05]); p += [bone(r, kn, .050, .046, K, .010, k=.04), bone(kn, f, .046, .030, K, .012, k=.03)]
    return p
def stripes(P, c, R):   # sarı ile kara kuşaklar, ensede kara yaka
    y = P[:, 1] + (P[:, 2] - .66) * .20 + noise(P, 9) * .012; body = np.clip((y - .13) * 30, 0, 1); k = np.clip(np.sin((y - .16) * 21.5) * 5 + .2, 0, 1) * body; k = np.maximum(k, np.clip((y - .74) * 20, 0, 1)); neck = np.clip(1 - np.abs(P[:, 1] + .285) / .055, 0, 1) * (P[:, 2] > .5); leg = np.clip((.60 - P[:, 2]) * 30, 0, 1) * (P[:, 1] < .2)
    return kos.fade(kos.fade(c, (.022, .015, .011), np.maximum(k, neck)), (.030, .020, .014), leg)
def rings(P, c, R):   # karın halka halka, arkası koyu kestane; halka araları açık
    y = P[:, 1] - .10 * (P[:, 2] - .60); g = np.clip((y - .30) * 6, 0, 1) * (P[:, 2] > .29) * (np.abs(P[:, 0]) < .345); c = c * (1 + .20 * noise(P, 5))[:, None]
    c = kos.fade(c, (.050, .012, .008), g * np.clip(.35 + (y - .45) * 1.3, 0, .88)); s = np.clip((np.sin((y - .34) * 27) - .62) * 5, 0, 1) * g
    return kos.fade(c, (.50, .20, .085), s * .75)
KINDS = {'karinca': dict(coat=(.30, .062, .028), legs=(.21, .040, .020), fur=.013, thick=.0012, gloss=.30, shade=1., count=26000, paint=rings),
         'bocek': dict(coat=(.018, .040, .045), legs=(.012, .014, .016), belly=1.28, head=.94, fur=.012, thick=.0012, gloss=.18, shade=1., count=8000, foe=1, paint=lambda P, c, R: c * (1 + .5 * noise(P, 4) + .8 * np.clip(P[:, 2] - .7, 0, 1))[:, None]),
         'esekarisi': dict(coat=(.72, .24, .018), fur=.018, thick=.0022, foe=1, shade=1., gloss=.4, paint=stripes),
         'ari': dict(coat=(.80, .44, .035), fur=.055, thick=.0034, paint=stripes)}
def hide(r, ph):   # kabuk da tüyler gibi boyanır; karıncanınki parlaktır
    o = r.o; pose = r.form(o, ph); M = kos.moves(r.rest, pose); q = bpy.data.objects['govde']; n = len(q.data.vertices); v = np.empty(n * 3); q.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3); w = kos.uncarry(M, kos.weights(pose, v), v); c, _, _ = kos.blend(r.rest, w); c = np.clip(o['paint'](w, c, None) * o.get('shade', .8), .002, .95)
    q.data.color_attributes['renk'].data.foreach_set('color', np.c_[c, np.ones(n)].astype(np.float32).ravel()); q.data.materials.clear(); q.data.materials.append(painted(o.get('gloss', .7)))
def wing(w, u): return max(.012, w * math.sin(math.pi * min(1, max(0, u)) ** 1.35) ** .62 if 0 < u < 1 else .012)   # ucu yuvarlak, kökü dar
def wings(ph, rest=False, tilt=.2, alpha=.30):   # her kanat bir çırpışta birkaç yerde birden görünür, tül gibi bulanık durur
    T = (ph or 0) * TAU; up = .03 * math.sin(T) if not rest else 0
    m = plain((.86, .93, 1), .12, Alpha=alpha if not rest else .42, Specular_IOR_Level=.8, Emission_Color=(.8, .9, 1, 1), Emission_Strength=.12); vein = plain((.20, .15, .11), .5, Alpha=.30 if not rest else .75)
    for a in ([.45] if rest else [.62 + .16 * math.sin(4 * T), .30 + .16 * math.sin(4 * T), .02 + .14 * math.sin(4 * T)]):
        for s in (1, -1):
            for L, w, sw, y0 in ((.98, .30, -.12 if not rest else .55, -.10), (.66, .22, .36 if not rest else .95, .04)):
                root = A([.17 * s, y0, 1.06 + up]); d = A([math.cos(sw) * math.cos(a) * s, math.sin(sw), math.cos(sw) * math.sin(a)]); e = A([-math.sin(sw) * s, math.cos(sw), 0]); n = np.cross(d, e); e = e * math.cos(tilt) + n * math.sin(-s * tilt); n = np.cross(d, e); V, F = [], []; N = 26
                for i in range(N + 1): u = i / N; h = wing(w, u); V += [root + d * L * u - e * h * .72, root + d * L * u + n * .02 * math.sin(math.pi * u), root + d * L * u + e * h]
                for i in range(N): b = i * 3; F += [(b, b + 3, b + 4, b + 1), (b + 1, b + 4, b + 5, b + 2)]
                mesh('kanat', A(V), F, None, m)
                for q in (-.42, 0, .45):
                    pts = [root + d * L * u + e * wing(w, u) * q + n * .012 for u in (.02, .3, .6, .9)]; v, f, _ = surface(chain(pts, [.007, .006, .005, .003], (0, 0, 0), k=.002), .006); mesh('damar', v, f, None, vein)
ANTS = ('karinca', 'bocek')
def face(o, kind, z0=0):   # iri gözler, gülen ağız, pembe yanak
    hd = o.get('head', 1); H = A([0, -.66 - .06 * (hd - 1), .84 + .16 * (hd - 1)]) if kind in ANTS else A([0, -.46, .88 + .06 * (hd - 1)]); R = (A([.255, .235, .235]) if kind in ANTS else A([.25, .22, .24])) * hd; on = lambda x, z, k=1.: H + A([x * R[0], -math.sqrt(max(.02, 1 - x * x - z * z)) * R[1] * k, z * R[2]])
    if o.get('foe'):   # avcı: kısık amber gözler, çatık kaş, kıskaç; korkutucu değil
        for s in (1, -1):
            c = on(.44 * s, .16, .93); r = .070 * hd; sphere(tuple(c), r, plain((.80, .42, .04), .1, Coat_Weight=1.), (1, .6, .85)); sphere(tuple(c + A([-.012 * s, -r * .45, 0])), r * .50, plain((.01, .008, .006), .05, Coat_Weight=1.), (.7, .4, 1.1))
            brow = [on(.16 * s, .26, 1.09), on(.42 * s, .44, 1.09), on(.68 * s, .50, 1.06)]; v, f, _ = surface(chain(brow, [.022, .034, .020], (0, 0, 0), k=.01), .008); mesh('kas', v, f, None, plain((.012, .010, .010), .4))
            jaw = [on(.34 * s, -.52, 1.0), on(.36 * s, -.72, 1.45), on(.06 * s, -.80, 1.75)]; v, f, _ = surface(chain(jaw, [.030, .024, .008], (0, 0, 0), k=.01), .008); mesh('kiskac', v, f, None, plain((.10, .045, .02), .3))
        return
    for s in (1, -1):
        c = on(.40 * s, .10, .93); r = .088 * hd; sphere(tuple(c), r, plain((.90, .88, .84), .15, Coat_Weight=1.), (.86, .62, 1.12)); f = c + A([-.004 * s, -r * .40, -.004]); sphere(tuple(f), r * .70, plain((.055, .022, .008), .05, Coat_Weight=1.), (.86, .42, 1.12)); sphere(tuple(f + A([.016 * hd, -r * .25, .030 * hd])), r * .20, plain((1, 1, 1), .2, Emission_Color=(1, 1, 1, 1), Emission_Strength=1.5))
        ck = on(.66 * s, -.26, 1.0); sphere(tuple(ck), .050 * hd, plain((.75, .16, .10), .8, Alpha=.45), (1, .35, .8))
    pts = [on(x, -.36 - .12 * (1 - (x / .26) ** 2), 1.045) for x in np.linspace(-.26, .26, 9)]; v, f, _ = surface(chain(pts, [.010, .013, .014, .015, .015, .015, .014, .013, .010], (.10, .02, .015), k=.004), .006); mesh('agiz', v, f, None, plain((.10, .018, .014), .4))
def draw(name, way, i=0, n=12):
    o = dict(KINDS[name]); young = way in ('on', 'arka'); front = way == 'on' or (name == 'ari' and way == 'yuru')
    if young: o.update(head=1.42 if name == 'karinca' else 1.30 if name == 'ari' else 1.12, belly=o.get('belly', .92))
    if way == 'yuru': o.update(gait=.6, head=1.10)
    kos.body = ant if name in ANTS else bee; r = kos.Runner(o, o.get('count', 120000)); ph = i / n if way in ('kos', 'yuru') else None
    if front: [bpy.data.objects.remove(q) for q in list(bpy.data.objects) if q.type == 'LIGHT']; sky((1, .95, .90), .85); sun((.55, .8, -.7), 3.4, (1, .93, .82), 8); sun((-.6, -.7, -.4), 2.2, (1, .86, .66), 12)
    else: kos.light()
    if young: stand = r.form; r.form = lambda q, p_=None: stand(q, None); r.frame(0.)
    else: r.frame(ph)
    hide(r, 0. if young else ph)
    if front: face(o, name)
    if name not in ANTS: wings(ph, rest=young, tilt=.75 if young or front else .2)
def shot(name, way, path, i=0, n=12, size=360):
    fresh(size, size, 44); draw(name, way, i, n); bug = name not in ANTS
    if way == 'on' and KINDS[name].get('foe'): camera((.9, -5.2, 1.5), (0, 0, .76 if bug else .66), 27)
    elif way == 'on': camera((1.7, -5.0, 1.75), (0, 0, .76 if bug else .70), 24)
    elif way == 'arka': camera((-.9, 5.1, 2.1), (0, 0, .80 if bug else .68), 25)
    elif bug and way == 'yuru': camera((0, -5.2, 1.3), (0, 0, .92), 26)
    else: camera((0, 5.2, 2.35), (0, .05, .98 if bug else .62), 26 if bug else 23)
    render(path)
def flower(kind, c=(0, 0, 0), s=1., tilt=0., g=None, turn=0.):
    g = g or np.random.default_rng(2); c = A(c, float); col, mid, n = {'papatya': ((.92, .91, .88), (.86, .52, .02), 17), 'mor': ((.36, .10, .62), (.88, .62, .06), 11), 'pembe': ((.85, .22, .42), (.95, .72, .12), 12)}[kind]; Q = kos.rotm((0, 0, 0)); 
    for i in range(n):
        a = i / n * TAU + g.uniform(-.06, .06) + turn; d = A([math.cos(a), 0, math.sin(a)]); sphere(tuple(c + d * .50 * s + A([0, -.05 * s, 0])), .30 * s, plain(tuple(A(col) * g.uniform(.86, 1.08)), .55, Subsurface_Weight=.2), (1, .16, .36 if n > 14 else .52), (.0, -a, 0))
    sphere(tuple(c + A([0, -.10 * s, 0])), .20 * s, plain(mid, .7), (1, .55, 1)); R = g.normal(0, 1, (60, 3)); R /= np.linalg.norm(R, axis=1)[:, None]; R[:, 1] = -np.abs(R[:, 1])
    for q in R: sphere(tuple(c + A([0, -.10 * s, 0]) + q * A([.19, .105, .19]) * s), .026 * s, plain(tuple(A(mid) * .8), .7))
def thing(name, path):
    fresh(520, 520, 56); golden()
    if name in ('papatya', 'mor'): flower(name); camera((.6, -5, 1.4), (0, 0, 0), 19)
    elif name == 'polen': g = np.random.default_rng(4); R = g.normal(0, 1, (260, 3)); R /= np.linalg.norm(R, axis=1)[:, None]; sphere((0, 0, 0), .60, plain((.86, .48, .02), .7)); [sphere(tuple(q * g.uniform(.55, .64)), g.uniform(.07, .12), plain(tuple(A([.92, .56, .03]) * g.uniform(.8, 1.1)), .65)) for q in R]; camera((0, -5, 1), (0, 0, 0), 17)
    elif name == 'tohum': v, f, n = surface([ball((0, 0, 0), (.66, .40, .42), (1, 1, 1)), ball((.3, 0, .06), (.30, .30, .30), (1, 1, 1), k=.15)], .02); c = A([.36, .62, .07]) * (1 + .18 * noise(v, 5))[:, None]; mesh('tohum', v, f, c, painted(.28, sss=.25)); camera((.5, -5, 1.4), (0, 0, 0), 17)
    elif name == 'halka':
        g = np.random.default_rng(6); N = 20
        for i in range(44): a = i / 44 * TAU; sphere((math.cos(a) * 1.02, .12, math.sin(a) * 1.02), .20, plain(tuple(A([.10, .30, .045]) * g.uniform(.7, 1.3)), .55), (1, .16, .42), (0, -a + g.uniform(.5, 1.1) * (1 if i % 2 else -1), 0))
        for i in range(N): a = i / N * TAU; flower(('papatya', 'mor', 'pembe')[i % 3], (math.cos(a) * (1 + .05 * (-1) ** i), -.03 * (i % 2), math.sin(a) * (1 + .05 * (-1) ** i)), .235 if i % 3 else .27, g=g, turn=i)
        camera((0, -8, 0), (0, 0, 0), 19)
    render(path)
if __name__ == '__main__':
    if sys.argv[1] == 'esya': thing(sys.argv[2], sys.argv[3]); sys.exit()
    name, way, out = sys.argv[1], sys.argv[2], Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
    if way in ('on', 'arka'): shot(name, way, str(out / f'{name}-{way}.png'), size=640); sys.exit()
    n = 8 if way == 'yuru' else 12
    for i in [int(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else range(n): shot(name, way, str(out / (f'{name}-yuru-{i:02d}.png' if way == 'yuru' else f'{name}-{i:02d}.png')), i, n)
