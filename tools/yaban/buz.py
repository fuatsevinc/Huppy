# Penguenin buz dünyası: buz kayası, buz sırtı, sarkıt, kar tümsekleri, gümüş balık, karides, çakıl, karnının üstünde kayan penguen. Kullanım: python3 buz.py ad çıktı.png
import sys
from kit import *
import esya, kos
R = np.random.default_rng(6)
def frost(rough=.22):   # içi mavi, yüzü karlı buz
    return painted(rough, sss=.35, bump=.35, scale=14)
def look(v, n, c): s = np.clip((n[:, 2] - .25 + noise(v, 6) * .3) * 2.6, 0, 1)[:, None]; g = np.clip(.5 + .5 * noise(v * [1.6, 1, .7], 9), 0, 1)[:, None]; ice = A([.16, .42, .60]) * (1 - g) + A([.42, .68, .80]) * g; return ice * (1 - s) + A([.80, .86, .92]) * s
def chop(parts, seed, k=.10):   # yontulmuş gibi düz yüzler
    v, f, n = surface(parts, .03); r = np.random.default_rng(seed); 
    for _ in range(16):
        d = r.normal(0, 1, 3); d[2] = abs(d[2]) * .7; d /= np.linalg.norm(d); h = v @ d; m = np.quantile(h, 1 - k * r.uniform(.5, 1.6)); v = v - d * np.clip(h - m, 0, None)[:, None] * .92
    e = v[f]; N = np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]); q = np.zeros_like(v)
    for i in range(3): np.add.at(q, f[:, i], N)
    q /= np.linalg.norm(q, axis=1)[:, None] + 1e-9; q = q * np.sign((q * n).sum(1).mean()); mesh('buz', v, f, np.clip(look(v, q, None), 0, 1), frost())
def lit(w, h): fresh(w, h, 64); sky((.75, .85, 1), .85); sun((.55, .8, -.6), 3.6, (1, .86, .70), 6); area((-2, -4.5, 2.5), (0, 0, .2), 110, 3, (.85, .93, 1))
def fishy(back, L=1.9, k=1.):
    P = [ball((x, 0, .02 * math.sin(x * 2)), (.26, .10 * k, r), (1, 1, 1), k=.12) for x, r in ((-.55, .20), (-.2, .26), (.2, .24), (.55, .15), (.85, .08))]; v, f, n = surface(P, .015); u = np.clip((v[:, 2] + .05) / .22, 0, 1)[:, None]; c = A([.80, .84, .88]) * (1 - u) + A(back) * u; c = c * (1 + .25 * np.sign(np.sin(v[:, 0] * 46) * np.sin(v[:, 2] * 60 + v[:, 0] * 23))[:, None] * .35); mesh('govde', v, f, np.clip(c, 0, 1), painted(.18, sss=.1))
    fin = painted(.35, sss=.3); 
    for pts in ([(.88, 0, 0), (1.28, .02, .34), (1.16, 0, .02), (1.28, -.02, -.32)], [(-.15, 0, .24), (.05, 0, .42), (.28, 0, .22)], [(.0, 0, -.22), (.12, 0, -.38), (.28, 0, -.19)]): mesh('yuzgec', pts, [tuple(range(len(pts)))], np.tile(A(back) * 1.2, (len(pts), 1)), fin, False)
    sphere((-.62, -.075, .06), .055, plain((.85, .86, .82), .2)); sphere((-.625, -.115, .06), .034, plain((.005, .005, .008), .05))
def rock(): lit(512, 420); chop([ball((0, 0, 0), (1, .7, .75), (1, 1, 1)), ball((.6, -.1, -.2), (.6, .5, .55), (1, 1, 1), k=.1), ball((-.65, -.1, -.1), (.5, .45, .7), (1, 1, 1), k=.1)], 3); camera((0, -7, 1.4), (0, 0, .05), 25)
def ridge(): lit(900, 320); chop([ball((x, R.uniform(-.1, .1), 0), (.62, .4, R.uniform(.34, .52)), (1, 1, 1), k=.12) for x in np.linspace(-2.1, 2.1, 9)], 8, .05); camera((0, -9, 1.6), (0, 0, 0), 39)
def icicle():
    lit(900, 380); p = [ball((x, 0, .5), (.62, .36, .24), (1, 1, 1), k=.12) for x in np.linspace(-1.9, 1.9, 7)]
    for x in np.linspace(-2.1, 2.1, 12): L = R.uniform(.5, 1.25); p.append(bone((x, -.05, .4), (x + R.uniform(-.04, .04), -.05, .4 - L), .16, .015, (1, 1, 1), k=.08))
    v, f, n = surface(p, .02); mesh('buz', v + n * (noise(v, 17) * .012)[:, None], f, np.clip(look(v, n, None), 0, 1), frost(.10)); camera((0, -9, .2), (0, 0, .0), 31)
def heaps():   # yol kenarındaki kar ve buz öbekleri, 2×2
    fresh(1024, 1024, 48); sky((.75, .85, 1), .8); sun((.3, -.9, -.6), .9, (1, .88, .72), 4); sun((-.3, .9, -.5), 2.8, (1, .82, .66), 8)
    for q in range(4):
        cx, cz = (q % 2) * 4 - 2, (q // 2) * 4 - 2; r = np.random.default_rng(q + 20); tall = [.75, 1.1, .6, 1.7][q]; p = [ball((cx + x, 0, cz - 1.95), (r.uniform(.35, .6), .4, tall * r.uniform(.5, 1) * (1 - abs(x) * .45)), (1, 1, 1), k=.14 if q % 2 == 0 else .05) for x in np.linspace(-1.05, 1.05, 6)]; v, f, n = surface(p, .03); w = np.clip(look(v, n, None) * (1.35 if q % 2 == 0 else 1), 0, 1); k = v[:, 2] < cz - 1.96
        v[k, 2] = cz - 1.96; mesh('buz', v + n * (noise(v, 9 if q % 2 == 0 else 15) * .03)[:, None], f, w * .5 + A([.42, .45, .48]) if q % 2 == 0 else w, frost(.6 if q % 2 == 0 else .2))
    c = camera((0, -12, 0), (0, 0, 0)); c.data.type = 'ORTHO'; c.data.ortho_scale = 8
def silver(): lit(420, 300); fishy((.05, .16, .30)); camera((0, -6, .5), (.32, 0, 0), 22)
def shrimp():
    lit(400, 360); a = np.linspace(-.5, 3.3, 11); P = [(math.cos(t) * .62, 0, math.sin(t) * .52) for t in a]; r = [.13, .20, .23, .24, .23, .21, .18, .15, .12, .09, .06]; v, f, n = surface(chain(P, r, (1, 1, 1), k=.03), .015); t = np.arctan2(v[:, 2] / .52, v[:, 0] / .62); c = A([.72, .15, .06]) * (1 + .35 * np.sin(t * 17))[:, None]; mesh('kabuk', v, f, np.clip(c, 0, 1), painted(.22, sss=.3))
    m = painted(.4, sss=.3); legs = [bone(A(P[i]) * .82, A(P[i]) * .38 + A([.05, 0, -.06]), .025, .010, (.75, .30, .16)) for i in range(2, 8)] + [bone(A(P[0]) + A([.05, y, -.05]), A(P[0]) + A([.45, y * 3, .5 + y]), .014, .005, (.8, .3, .16)) for y in (-.06, .06)]; v, f, n = surface(legs, .010); mesh('bacak', v, f, np.tile([.75, .30, .16], (len(v), 1)), m)
    for s in (.0,): sphere((P[0][0] + .06, -.15, P[0][2] + .02), .055, plain((.005, .005, .008), .05))
    e = A(P[-1]); v, f, n = surface([bone(e, e + A([d, 0, -.24 + abs(d) * .35]), .035, .055, (1, 1, 1), k=.02) for d in (-.17, 0, .17)], .010); mesh('kuyruk', v, f, np.tile([.72, .17, .07], (len(v), 1)), m)
    camera((0, -6, .3), (0, 0, .1), 19)
def pebbles():
    lit(360, 300)
    for i, (x, z, s) in enumerate(((0, .05, .52), (-.55, -.18, .36), (.55, -.2, .38), (.1, -.36, .30))): v, f, n = surface([ball((x, -.1 * i, z), (s, s * .8, s * .68), (1, 1, 1))], .02); c = A([(.30, .31, .34), (.42, .38, .34), (.22, .24, .28), (.48, .46, .44)][i]) * (1 + .35 * noise(v, 13))[:, None]; mesh('cakil', v, f, np.clip(c, 0, 1), painted(.4, bump=.2, scale=20))
    camera((0, -6, 1), (0, 0, -.08), 20)
def slide():   # karnının üstünde, arkadan
    fresh(640, 520, 48); kos.light(); o = dict(kos.KINDS['yavru-penguen']); stand = kos.waddle
    def lie(o_, ph=None):   # gövdeyi öne yatırır, ayaklar arkada kalır
        p = stand(o_, None); c, s = math.cos(1.36), math.sin(1.36); M = A([[1, 0, 0], [0, c, -s], [0, s, c]]); t = A([0, .55, .30])
        if ph is None: return p
        for q in p:
            if q['t'] == 'b': q['c'] = M @ q['c'] + t; q['rot'] = (1.36, 0, 0)
            else: q['a'] = M @ q['a'] + t; q['b'] = M @ q['b'] + t
        return p
    r = kos.Runner.__new__(kos.Runner); keep = kos.waddle; kos.waddle = lie; r.__init__(o); r.frame(0.); kos.waddle = keep; camera((0, 5.2, 2.05), (0, .1, .28), 19)
def seal():   # buzun üstünde başını kaldırmış fok, oyuncuya bakar
    lit(560, 560); P = [ball((0, 1.5, .34), (.52, 1.0, .36), (1, 1, 1), k=.2), ball((0, .5, .46), (.62, .8, .46), (1, 1, 1), k=.2), ball((0, -.1, .62), (.50, .46, .56), (1, 1, 1), k=.2), ball((0, -.28, 1.02), (.37, .36, .44), (1, 1, 1), k=.18), ball((0, -.42, 1.40), (.34, .36, .31), (1, 1, 1), k=.12), ball((0, -.74, 1.31), (.20, .20, .15), (1, 1, 1), k=.09), ball((-.10, -.84, 1.27), (.115, .10, .10), (1, 1, 1), k=.04), ball((.10, -.84, 1.27), (.115, .10, .10), (1, 1, 1), k=.04)]
    for s in (-1, 1): P += [bone((s * .46, -.08, .34), (s * .98, -.34, .07), .15, .085, (1, 1, 1), k=.08), bone((s * .2, 2.3, .22), (s * .55, 2.7, .16), .12, .07, (1, 1, 1), k=.08)]
    v, f, n = surface(P, .025); u = np.clip((n[:, 2] + .35 + noise(v, 4) * .25) * 1.5, 0, 1)[:, None]; c = A([.40, .40, .40]) * (1 - u) + A([.085, .095, .115]) * u; sp = np.clip((noise(v, 13) - .28) * 5, 0, 1)[:, None] * (.75 - .45 * u); c = c * (1 - sp) + A([.05, .055, .065]) * sp; mesh('fok', v, f, np.clip(c, 0, 1), painted(.30, bump=.10, scale=60))
    for s in (-1, 1): sphere((s * .165, -.705, 1.475), .068, plain((.006, .005, .006), .04)); sphere((s * .045, -.955, 1.325), .017, plain((.004, .004, .004), .3))
    sphere((0, -.925, 1.335), .062, plain((.012, .012, .014), .2)); w = painted(.4); v, f, n = surface([bone((s * .13, -.91, 1.26 - i * .025), (s * (.36 + .03 * i), -.95, 1.29 - i * .075), .006, .003, (1, 1, 1), k=.001) for s in (-1, 1) for i in range(4)], .006); mesh('biyik', v, f, np.tile([.75, .73, .68], (len(v), 1)), w); camera((0, -7.5, 1.7), (0, 0, .80), 17)
ALL = {'fok': seal, 'buzkaya': rock, 'buzsirt': ridge, 'sarkit': icicle, 'buzlar': heaps, 'gumusbalik': silver, 'karides': shrimp, 'cakil': pebbles, 'penguen-kay': slide}
if __name__ == '__main__': ALL[sys.argv[1]](); render(sys.argv[2])
