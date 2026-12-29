# Filin eşyaları: solmuş ve açmış ayçiçeği, muz, karpuz dilimi, su damlası. Kullanım: python3 cicek.py klasör
import sys, os
from kit import *
import esya
R = np.random.default_rng(4)
def leaf(p, d, L, w, droop, col):
    d = A(d, float); d /= np.linalg.norm(d); q = np.cross(d, [0, 0, 1]); q /= np.linalg.norm(q); V, F, C = [], [], []
    for k in range(15):
        u = k / 14; s = w * math.sin(math.pi * min(1, u ** .62 * .985 + .01)) * (1 + .07 * math.sin(k * 2.4)); c = A(p) + d * L * u + A([0, 0, 1]) * L * (.42 * u - droop * u * u)
        for j in (-1, -.5, 0, .5, 1): V.append(c + q * s * j + A([0, 0, abs(j) * s * .28])); C.append(A(col) * (1.5 if j == 0 else 1) * (.85 + .2 * math.sin(k * 1.7 + j)))
    F = [(k * 5 + j, k * 5 + j + 1, k * 5 + j + 6, k * 5 + j + 5) for k in range(14) for j in range(4)]; mesh('yaprak', A(V), F, np.clip(A(C), 0, 1), painted(.5, sss=.15))
def head(c, n, r, wilt):   # n: çiçeğin baktığı yön
    n = A(n, float); n /= np.linalg.norm(n); u = np.cross([0, 0, 1], n); u /= np.linalg.norm(u); v = np.cross(n, u); V, F, C = [], [], []
    for ring in range(3):
        m = 24
        for i in range(m):
            a = (i + ring * .37 + R.uniform(-.2, .2)) / m * 6.283; d = u * math.cos(a) + v * math.sin(a); t = -u * math.sin(a) + v * math.cos(a); L = r * R.uniform(.80, 1.12) * (1 - ring * .10) * (.62 if wilt else 1); w = r * .125 * (.55 if wilt else 1); b = len(V); up = R.uniform(-.1, .25) + ring * .16; col = A((.30, .17, .04) if wilt else (.80, .30, .002)) * R.uniform(.8, 1.12)
            for k in range(8):
                e = k / 7; o = c + d * (r * .45 + L * e) + n * (up * L * e - (.75 if wilt else .22) * L * e * e) - A([0, 0, 1]) * (L * .5 * e * e if wilt else 0); s = w * math.sin(math.pi * min(1, e ** .6 * .97 + .02))
                for j in (-1, 0, 1): V.append(o + t * s * j + n * (0 if j else -s * .25)); C.append(col * (.72 + .4 * e) * (.86 if j == 0 else 1))
            F += [(b + k * 3 + j, b + k * 3 + j + 1, b + k * 3 + j + 4, b + k * 3 + j + 3) for k in range(7) for j in (0, 1)]
    mesh('tac', A(V), F, np.clip(A(C), 0, 1), painted(.5, sss=0)); seed = plain((.055, .026, .010), .7); tip = plain((.24, .12, .02), .6)
    for i in range(420): q = math.sqrt(i / 420) * r * .60; a = i * 2.39996; sphere_(c + u * q * math.cos(a) + v * q * math.sin(a) + n * r * (.10 - .10 * (q / r) ** 2 * 2), r * .030, tip if i > 250 and i % 3 else seed)
    sphere(c - n * r * .05, r * .60, plain((.05, .025, .01), .8), (1, 1, 1)).scale = (1, .25, 1); sphere(c - n * r * .16, r * .5, plain((.10, .17, .03) if not wilt else (.16, .13, .04), .7)).scale = (1, .35, 1)
BASE = {}
def sphere_(c, r, m):
    if m.name not in BASE or BASE[m.name].name not in bpy.data.meshes: o = sphere((0, 0, -50), 1, m); BASE[m.name] = o.data
    o = bpy.data.objects.new('tohum', BASE[m.name]); o.location = c; o.scale = (r, r, r); bpy.context.collection.objects.link(o)
def lit(): fresh(512, 512, 72); sky((1, .92, .8), .9); sun((.5, .7, -.7), 3.2, (1, .88, .7), 8); area((-2, -4, 2.5), (0, 0, 0), 120, 3)
def banana():   # üç muzluk hevenk
    lit(); V = []
    for k, (tw, dx) in enumerate(((-.34, -.10), (0, .02), (.34, .14))):
        P = []
        for i in range(11): a = -1.15 + i / 10 * 2.15; P.append(A([math.sin(tw) * .55 * (1 - i / 10) + dx, -.12 * abs(tw), 0]) + A([.78 * math.sin(a) * .35 + .95 * (math.cos(a) - .55), 0, .95 * math.sin(a)]))
        r = [.055, .13, .17, .185, .19, .19, .185, .17, .14, .085, .05]; v, f, n = surface(chain(P, r, (1, 1, 1), k=.05), .02); u = np.clip((v[:, 2] + .95) / 1.8, 0, 1)[:, None]; c = A([.80, .46, .012]) * (1 + .12 * noise(v, 6)[:, None]); c = c + (A([.38, .40, .03]) - c) * np.clip((u - .82) * 5, 0, .75); c = c + (A([.07, .04, .015]) - c) * np.clip((.055 - u) * 25, 0, 1); sp = np.clip((noise(v * [1, 1, .5], 31) - .62) * 6, 0, .6)[:, None]; mesh('muz', v, f, np.clip(c + (A([.16, .07, .015]) - c) * sp, 0, 1), painted(.42, bump=.12, scale=14))
    camera((0, -6, .5), (.06, 0, -.02), 22); render(f'{out}/muz.png')
def melon():   # karpuz dilimi
    lit(); n = 60; V, F, C = [], [], []; R_ = [0, .30, .62, .80, .84, .90, .95, 1.0]; col = [(.80, .045, .035), (.80, .045, .035), (.74, .05, .04), (.76, .12, .08), (.80, .62, .42), (.62, .66, .30), (.05, .20, .03), (.025, .11, .02)]
    for s in (-1, 1):
        b = len(V)
        for i in range(n + 1):
            a = math.pi + i / n * math.pi
            for r, c in zip(R_, col): V.append((r * math.cos(a), s * (.17 - .06 * r) * (1 if r < .99 else .82), r * math.sin(a))); C.append(A(c) * (1 + .12 * math.sin(a * 37 + r * 23) * math.sin(r * 61)))
        m = len(R_); F += [(b + i * m + j, b + i * m + j + 1, b + (i + 1) * m + j + 1, b + (i + 1) * m + j) for i in range(n) for j in range(m - 1)]
    m = len(R_); e = (n + 1) * m; F += [(i * m + m - 1, (i + 1) * m + m - 1, e + (i + 1) * m + m - 1, e + i * m + m - 1) for i in range(n)]; F += [(j, j + 1, e + j + 1, e + j) for j in range(m - 1)] + [(n * m + j, n * m + j + 1, e + n * m + j + 1, e + n * m + j) for j in range(m - 1)]
    mesh('dilim', A(V), F, np.clip(A(C), 0, 1), painted(.32, sss=.12, bump=.15, scale=22)); seed = plain((.012, .008, .006), .25)
    for r, k in ((.36, 4), (.58, 7)):
        for i in range(k): a = math.pi + (i + .5) / k * math.pi; o = sphere((r * math.cos(a), -(.17 - .06 * r) - .004, r * math.sin(a)), .042, seed, (.62, .4, 1)); o.rotation_euler = (0, math.pi / 2 - a, 0)
    camera((.5, -6, 1.1), (0, 0, -.48), 21); render(f'{out}/karpuz.png')
def drop():   # su damlası ve iki küçüğü
    lit()
    def glass(N, L): s = N.new('ShaderNodeBsdfPrincipled'); s.inputs['Base Color'].default_value = (.20, .62, .92, 1); s.inputs['Roughness'].default_value = .04; s.inputs['Transmission Weight'].default_value = .45; s.inputs['IOR'].default_value = 1.33; s.inputs['Coat Weight'].default_value = 1; return s.outputs[0]
    m = mat('su', glass)
    for x, z, s in ((0, -.1, 1), (-.68, .30, .34), (.66, -.42, .28)):
        P = [ball((x, 0, z - .18 * s), .50 * s, (1, 1, 1))] + chain([(x, 0, z + .05 * s), (x, 0, z + .42 * s), (x + .02 * s, 0, z + .82 * s)], [.40 * s, .20 * s, .03 * s], (1, 1, 1)); v, f, n = surface(P, .02); mesh('damla', v, f, None, m)
    camera((0, -6, .4), (0, 0, .02), 20); render(f'{out}/su.png')
def heap():   # kurumuş dere yatağında kum yığını
    lit(); p = [ball((0, 0, 0), (1, .8, .40), (1, 1, 1)), ball((.5, -.1, 0), (.55, .5, .30), (1, 1, 1), k=.3), ball((-.52, -.1, -.02), (.5, .5, .27), (1, 1, 1), k=.3)]; v, f, n = surface(p, .02); g = noise(v, 11) * .5 + noise(v, 37) * .3 + noise(v * [1, 1, 2], 83) * .3; v = v + n * (g * .022)[:, None]; mesh('kum', v, f, np.clip(A([.30, .165, .070]) * (1 + .38 * g)[:, None], 0, 1), painted(.95, bump=.9, scale=46)); st = plain((.16, .11, .07), .8)
    for i in range(46): a = R.uniform(3.3, 6.1); r = R.uniform(.75, 1.12); sphere((r * 1.0 * math.cos(a), r * .8 * math.sin(a), R.uniform(-.06, .10) + (1.12 - r) * .5), R.uniform(.012, .038), st, (1.2, 1, .7))
    camera((0, -6, 1.6), (0, 0, .05), 24); render(f'{out}/toprak.png')
if __name__ == '__main__':
    out = os.path.abspath(sys.argv[1]); banana(); melon(); drop(); heap()
    for name, wilt in (('aycicegi', 0), ('aycicegi-kuru', 1)):
        fresh(560, 800, 64); BASE.clear(); sky((1, .92, .78), .8); sun((.35, .9, -.55), 3.2, (1, .85, .62), 6); sun((-.5, -.8, -.5), 1.6, (1, .8, .55), 8); g = (.075, .17, .022) if not wilt else (.20, .15, .05)
        P = [(0, 0, 0), (.02, 0, .5), (.05, 0, 1.0), (.03, 0, 1.42), (0, -.05, 1.62)] if not wilt else [(0, 0, 0), (.03, 0, .5), (.09, 0, .95), (.20, -.03, 1.20), (.36, -.08, 1.22), (.44, -.12, 1.08)]
        esya.rough_mesh(chain([A(p) for p in P], [.030, .029, .027, .025, .023, .021], g, k=.004), .008, painted(.6))
        for i in range(6): z = .22 + i * .17; a = i * 2.3 + .4; k = min(3, int(z / .5)); leaf((P[1][0] * z * 1.4, 0, z), (math.cos(a), -.35 - .3 * abs(math.sin(a)), 0), .56 - i * .04 if not wilt else .36, .20 if not wilt else .075, .55 if not wilt else 1.5, A(g) * 1.05)
        head(A((0, -.08, 1.66)) if not wilt else A((.47, -.16, 1.0)), (0, -1, .10) if not wilt else (.35, -.7, -.75), .24 if not wilt else .19, wilt)
        camera((0, -7, 1.35), (.0 if not wilt else .1, 0, 1.0), 18.5); render(f'{out}/{name}.png')
