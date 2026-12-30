# Deniz kaplumbağasının su altı dünyası: denizanası, deniz otu, naylon poşet, mercan kayası, alçak resif, mercan kümeleri, köpekbalığı, su halkası; yunusunkiler: kalamar, deniz süngeri, kum tepesi, sardalya; ahtapotunkiler: yengeç, midye. Kullanım: python3 deniz.py ad çıktı.png [kare]
import sys
from kit import *
import kaplumbaga
KARE = int(sys.argv[3]) if len(sys.argv) > 3 else 0
def lit(w, h, s=56): fresh(w, h, s); sky((.55, .82, 1), .8); sun((.3, .55, -1), 3.6, (1, .96, .84), 8); sun((-.4, .9, -.3), 1.2, (.7, .9, 1), 25); area((-2, -5, 2), (0, 0, 0), 70, 4, (.85, .96, 1))
def glassy(col, fac=.35, emit=.25):   # yarı saydam, kendinden ışıklı
    def b(N, L):
        e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = emit; d = N.new('ShaderNodeBsdfPrincipled'); d.inputs['Base Color'].default_value = (*col, 1); d.inputs['Roughness'].default_value = .12; t = N.new('ShaderNodeBsdfTransparent'); lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .45; m = N.new('ShaderNodeMapRange'); m.inputs['To Min'].default_value = fac; m.inputs['To Max'].default_value = 1; L.new(lw.outputs['Facing'], m.inputs[0]); a = N.new('ShaderNodeAddShader'); L.new(e.outputs[0], a.inputs[0]); L.new(d.outputs[0], a.inputs[1]); x = N.new('ShaderNodeMixShader'); L.new(m.outputs[0], x.inputs[0]); L.new(t.outputs[0], x.inputs[1]); L.new(a.outputs[0], x.inputs[2]); return x.outputs[0]
    return mat('cam%f' % sum(col), b)
def jelly():
    lit(420, 560); u = np.linspace(0, 1, 40); a = np.linspace(0, 6.28318, 96, endpoint=False); U, T = np.meshgrid(u, a, indexing='ij'); r = .62 * np.sin(U * 1.75) * (1 + .035 * U * np.cos(T * 12)); z = .52 * np.cos(U * 1.75) + .05 * U ** 6 * np.cos(T * 12); v = np.stack([r * np.cos(T), r * np.sin(T), z + .45], -1).reshape(-1, 3); n = 96; f = [(p * n + q, (p + 1) * n + q, (p + 1) * n + (q + 1) % n, p * n + (q + 1) % n) for p in range(39) for q in range(n)]; mesh('can', v, f, None, glassy((.95, .42, .62), .45, .30))
    for k in range(4): sphere((.18 * math.cos(k * 1.571 + .5), .18 * math.sin(k * 1.571 + .5), .62), .13, glassy((1, .70, .45), .7, .5), (1, 1, .6))
    g = np.random.default_rng(3); P = []
    for k in range(22): t = k / 22 * 6.283; q = [A([.56 * math.cos(t), .56 * math.sin(t), .38])]; [q.append(q[-1] + A([.05 * math.sin(i * .9 + k), .05 * math.cos(i * .8 + k), -g.uniform(.09, .15)])) for i in range(9)]; P += chain(q, np.linspace(.016, .005, 10), (1, 1, 1), k=.004)
    v, f, n = surface(P, .012); mesh('kol', v, f, None, glassy((1, .55, .70), .65, .35)); P = []
    for k in range(4): t = k * 1.571 + .8; q = [A([.13 * math.cos(t), .13 * math.sin(t), .5])]; [q.append(q[-1] + A([.06 * math.sin(i * 1.1 + k * 2), .05 * math.cos(i + k), -.12])) for i in range(9)]; P += chain(q, np.linspace(.075, .02, 10), (1, 1, 1), k=.03)
    v, f, n = surface(P, .016); mesh('kol2', v, f, None, glassy((1, .72, .62), .6, .35)); camera((0, -6, .3), (0, 0, .08), 19)
def blades(at, k, h, seed, col, w=.05):
    g = np.random.default_rng(seed); V, F, C = [], [], []
    for _ in range(k):
        x0, y0 = at[0] + g.normal(0, .16), at[1] + g.normal(0, .12); H = h * g.uniform(.6, 1.1); t = np.linspace(0, 1, 12); b, ph = g.normal(0, .28), g.uniform(0, 6); X = x0 + b * t * t * H + .06 * H * np.sin(t * 5 + ph); Z = at[2] + t * H; W = w * (1 - .75 * t ** 3) * g.uniform(.8, 1.2); o = len(V); s = g.uniform(.7, 1.3)
        for i in range(12): V += [(X[i] - W[i], y0, Z[i]), (X[i], y0 - .02, Z[i]), (X[i] + W[i], y0, Z[i])]; C += [A(col) * s * (.55 + .7 * t[i]) + A([.12, .10, 0]) * t[i] ** 2] * 3
        F += [(o + 3 * i + j, o + 3 * i + j + 1, o + 3 * i + j + 4, o + 3 * i + j + 3) for i in range(11) for j in (0, 1)]
    mesh('ot%d' % seed, V, F, np.clip(A(C), 0, 1), painted(.4, sss=.2))
def grass(): lit(360, 460); blades((0, 0, -.6), 13, 1.25, 1, (.10, .30, .05), .07); camera((0, -6, .1), (0, 0, .02), 14)
def bag():   # suda süzülen poşet, denizanasına benzer
    lit(420, 500); u = np.linspace(-1, 1, 60); X, Z = np.meshgrid(u, u, indexing='ij'); g = np.random.default_rng(5); P = np.stack([X.ravel(), Z.ravel(), Z.ravel() * 0], 1)
    for s in (-1, 1): r = noise(P, 5) * .10 + noise(P, 11) * .05 + noise(P, 23) * .02; puff = np.sqrt(np.clip(1 - P[:, 0] ** 2, 0, 1)) * np.sqrt(np.clip(1 - (P[:, 1] * .9) ** 2, 0, 1)); v = np.stack([P[:, 0] * (.52 + .08 * P[:, 1]), s * (.34 * puff + r * puff), P[:, 1] * .62], 1); f = [(i * 60 + j, (i + 1) * 60 + j, (i + 1) * 60 + j + 1, i * 60 + j + 1) for i in range(59) for j in range(59)]; mesh('p%d' % s, v, f, None, glassy((.90, .95, .98), .55, .22))
    v, f, n = surface([bone((x, 0, .55), (x + .06 * q, 0, .98), .05, .035, (1, 1, 1), k=.03) for x, q in ((-.34, 1), (-.16, -1), (.16, 1), (.34, -1))] + [bone((-.28, 0, .98), (-.22, 0, .98), .035, .035, (1, 1, 1), k=.04), bone((.22, 0, .98), (.28, 0, .98), .035, .035, (1, 1, 1), k=.04)], .015); mesh('sap', v, f, None, glassy((.90, .95, .98), .7, .22)); v = A([(-.24, -.52, -.12), (.24, -.52, -.12), (.24, -.52, .16), (-.24, -.52, .16)]); mesh('yazi', v, [(0, 1, 2, 3)], None, plain((.75, .04, .03), .5)); camera((0, -6, .1), (0, 0, .17), 17)
def rough(parts, step, seed, cols, name='tas', amp=.05):
    v, f, n = surface(parts, step); v = v + n * ((noise(v + seed, 6) * amp + noise(v + seed, 17) * amp * .5)[:, None]); k = np.clip(.5 + .7 * noise(v + seed, 4), 0, 1)[:, None]; pore = np.clip((noise(v, 41) + .2) * 2, 0, 1)[:, None]; c = (A(cols[0]) * (1 - k) + A(cols[1]) * k) * (.6 + .5 * pore) * (.55 + .5 * np.clip(n[:, 2:] + .5, 0, 1)); mesh(name + str(seed), v, f, np.clip(c, 0, 1), painted(.6, bump=.25, scale=45))
def branch(at, h, seed, col, r=.055, lv=3):
    g = np.random.default_rng(seed); P = []
    def go(p, d, L, r, n):
        q = p + d * L; P.append(bone(p, q, r, r * .82, (1, 1, 1), k=.025))
        if n: [go(q, (lambda e: e / np.linalg.norm(e))(d + A([g.uniform(-.75, .75), g.uniform(-.35, .35), g.uniform(.0, .45)])), L * g.uniform(.68, .9), r * .80, n - 1) for _ in range(g.integers(2, 4))]
        else: P.append(ball(q, r * .95, (1, 1, 1), k=.02))
    for _ in range(3): go(A(at, float) + A([g.normal(0, .06), 0, 0]), A([g.normal(0, .3), 0, 1.]), h * .32, r, lv)
    v, f, n = surface(P, .014); t = np.clip((v[:, 2] - at[2]) / h, 0, 1)[:, None]; mesh('dal%d' % seed, v, f, np.clip(A(col) * (.45 + .6 * t) + A([.5, .42, .36]) * t ** 4 * .5, 0, 1), painted(.55, sss=.2, bump=.15, scale=70))
def brain(at, r, seed, col): v, f, n = surface([ball(at, (r, r, r * .8), (1, 1, 1))], .012); w = np.sin(26 * (v[:, 0] + .12 * noise(v + seed, 9)) + 5 * noise(v + seed, 7)); v = v + n * (w * .012)[:, None]; k = np.clip(.5 + w * .8, 0, 1)[:, None]; mesh('beyin%d' % seed, v, f, A(col) * (.35 + .8 * k), painted(.5, sss=.2))
def fan(at, h, seed, col): g = np.random.default_rng(seed); P = []; [P.extend(chain([A(at) + h * t * A([math.sin(a), 0, math.cos(a)]) + A([.02 * math.sin(9 * t + a * 7), 0, 0]) for t in np.linspace(0, 1, 7)], np.linspace(.026, .010, 7), (1, 1, 1), k=.008)) for a in np.linspace(-1.05, 1.05, 21)]; [P.extend(chain([A(at) + h * t * A([math.sin(a), 0, math.cos(a)]) for a in np.linspace(-1.05, 1.05, 22)], [.010] * 22, (1, 1, 1), k=.008)) for t in np.linspace(.25, .98, 9)]; v, f, n = surface(P, .009); mesh('yelpaze%d' % seed, v, f, np.tile(A(col), (len(v), 1)), painted(.6, sss=.2))
def boulder(): lit(620, 560); rough([ball((0, 0, 0), (.85, .6, .62), (1, 1, 1), k=.15), ball((.45, -.1, -.2), (.5, .5, .45), (1, 1, 1), k=.1), ball((-.5, -.05, -.18), (.45, .5, .48), (1, 1, 1), k=.1)], .022, 1, ((.20, .15, .15), (.42, .26, .24)), amp=.06); brain((-.42, -.42, .20), .27, 1, (.62, .48, .13)); branch((.42, -.30, .25), .62, 2, (.85, .20, .16), .05); branch((-.02, -.05, .48), .55, 6, (.62, .22, .62), .045); brain((.12, -.58, -.12), .17, 4, (.25, .52, .30)); camera((0, -7, .9), (0, 0, .22), 19)
def reef():
    lit(1000, 400); g = np.random.default_rng(8); rough([ball((x, 0, 0), (.45, .4, g.uniform(.24, .36)), (1, 1, 1), k=.14) for x in np.linspace(-2.1, 2.1, 10)], .028, 2, ((.22, .16, .15), (.44, .29, .24)))
    for i, x in enumerate(np.linspace(-2.0, 2.0, 8)): (branch if i % 2 else brain)(*(((x, -.12, .16), .42, 20 + i, [(.90, .32, .12), (.75, .22, .50), (.88, .62, .14), (.35, .25, .72)][i // 2 % 4], .040) if i % 2 else ((x, -.22, .14), .20, 20 + i, [(.55, .50, .16), (.22, .50, .36)][i // 2 % 2])))
    camera((0, -9, .9), (0, 0, .10), 31)
def clumps():   # yol kenarı, 2×2
    lit(1024, 1024, 44)
    for q in range(4):
        cx, cz = (q % 2) * 4 - 2, (q // 2) * 4 - 2; b = cz - 1.9
        if q == 0: blades((cx, 0, b), 26, 2.6, 30, (.07, .26, .06), .09)
        if q == 1: rough([ball((cx, 0, b), (.9, .4, .35), (1, 1, 1))], .04, 33, ((.20, .15, .15), (.42, .28, .24))); branch((cx - .3, -.2, b + .15), 2.0, 31, (.90, .26, .16), .085); brain((cx + .7, -.3, b + .25), .42, 32, (.60, .52, .14))
        if q == 2: fan((cx, 0, b), 2.4, 34, (.58, .16, .52)); blades((cx + .8, -.2, b), 9, 1.3, 35, (.12, .30, .06), .07)
        if q == 3: brain((cx - .4, 0, b + .35), .72, 36, (.34, .56, .30)); branch((cx + .75, -.1, b), 1.5, 37, (.92, .60, .14), .07); brain((cx + .15, -.5, b + .16), .34, 38, (.72, .34, .30))
    c = camera((0, -12, 0), (0, 0, 0)); c.data.type = 'ORTHO'; c.data.ortho_scale = 8
def shark():   # önden, kuyruk sallanır
    lit(640, 480); T = KARE / 4 * 6.283; y = np.linspace(-1.5, 2.1, 14); sway = lambda t: .16 * math.sin(T - t * 1.5) * max(0, t + .4) ** 1.2; rr = [.10, .24, .36, .44, .48, .49, .47, .42, .35, .27, .19, .13, .09, .06]; v, f, n = surface(chain([(sway(a), a, 0) for a in y], rr, (1, 1, 1), k=.06), .025); v[:, 2] *= .86; u = np.clip((v[:, 2] + .08 + .04 * noise(v, 5)) / .10, 0, 1)[:, None]; c = A([.78, .80, .80]) * (1 - u) + A([.13, .20, .27]) * u
    mouth = np.exp(-((v[:, 2] + .17 + .5 * v[:, 0] ** 2) / .022) ** 2) * (v[:, 1] < -.95) * (np.abs(v[:, 0]) < .24); gill = sum(np.exp(-((v[:, 1] + .62 - .09 * j + .15 * np.abs(v[:, 2])) / .012) ** 2) for j in range(5)) * (np.abs(v[:, 2] - .0) < .20) * (np.abs(v[:, 0]) > .3); c = c * (1 - .85 * mouth[:, None]) * (1 - .6 * np.clip(gill, 0, 1)[:, None]); s = painted(.32, bump=.05, scale=80); mesh('govde', v, f, np.clip(c, 0, 1), s)
    def fin(p, q, r, th, t=.035): v, f, n = surface([bone(A(p) + (A(q) - A(p)) * k, A(r) + (A(q) - A(r)) * k * .9, th * (1 - k * .8) + .012, th * (1 - k * .8) + .010, (1, 1, 1), k=.03) for k in np.linspace(0, .97, 26)], .014); mesh('yuzgec' + str(p) + str(q), v, f, np.tile([.12, .185, .25], (len(v), 1)), s)
    for d in (-1, 1): fin((d * .38, -.35, -.14), (d * 1.35, .35, -.42), (d * .36, .15, -.16), .055)
    fin((0, -.1, .36), (0, .55, 1.0), (0, .45, .32), .05); e = sway(2.1); fin((e, 2.0, .02), (e + .2 * math.sin(T - 3.4), 2.6, .75), (e, 2.25, .0), .04); fin((e, 2.0, -.02), (e + .2 * math.sin(T - 3.4), 2.4, -.45), (e, 2.2, 0), .04)
    for d in (-1, 1): sphere((d * .335, -1.02, .10), .055, plain((.01, .01, .012), .06))
    camera((2.6, -6.6, .75), (.05, 0, .12), 24)
def ring():   # yunusların üflediği hava halkası
    lit(480, 480); a = np.linspace(0, 6.28318, 160, endpoint=False); b = np.linspace(0, 6.28318, 28, endpoint=False); A_, B_ = np.meshgrid(a, b, indexing='ij'); r = .085 * (1 + .16 * np.sin(A_ * 7) + .10 * np.sin(A_ * 13 + 1)); R_ = .86 + r * np.cos(B_); v = np.stack([R_ * np.cos(A_), r * np.sin(B_), R_ * np.sin(A_)], -1).reshape(-1, 3); f = [(i * 28 + j, ((i + 1) % 160) * 28 + j, ((i + 1) % 160) * 28 + (j + 1) % 28, i * 28 + (j + 1) % 28) for i in range(160) for j in range(28)]; m = glassy((.82, .97, 1), .5, .5); mesh('halka', v, f, None, m); g = np.random.default_rng(2)
    for k in range(26): t = g.uniform(0, 6.283); q = .86 + g.normal(0, .10); sphere((q * math.cos(t), -.05, q * math.sin(t)), g.uniform(.012, .04), m)
    camera((0, -6, 0), (0, 0, 0), 20)
def squid():   # küçük kalamar, eğik yüzer
    lit(420, 560); P = chain([(0, 0, .78), (0, 0, .5), (0, 0, .1), (0, 0, -.12)], [.03, .15, .20, .15], (1, 1, 1), k=.06) + [ball((0, 0, -.24), (.15, .14, .12), (1, 1, 1), k=.06)]
    v, f, n = surface(P, .012); g = np.random.default_rng(4); S = g.uniform([-.25, -.25, -.4], [.25, .25, .8], (420, 3)); d = np.min(np.linalg.norm(v[:, None] - S[None], axis=2), 1); k = np.clip(1 - d / .026, 0, 1)[:, None]; col = A([.86, .50, .42]) * (1 - k) + A([.45, .10, .09]) * k; s = painted(.25, sss=.25, bump=.04, scale=60); mesh('manto', v, f, col, s)
    for d in (-1, 1): v, f, n = surface([bone((d * .05, 0, .74 - .34 * q), (d * (.05 + .30 * math.sin(q * 3.1)), .01, .70 - .34 * q), .022, .010, (1, 1, 1), k=.03) for q in np.linspace(0, 1, 16)], .010); mesh('kanat', v, f, np.tile([.90, .56, .47], (len(v), 1)), s); sphere((d * .135, -.05, -.25), .052, plain((.92, .90, .80), .1)); sphere((d * .150, -.088, -.25), .028, plain((.005, .005, .008), .05))
    P = []
    for i in range(10): a = i / 10 * 6.283; long = i in (2, 7); q = [A([.08 * math.cos(a), .08 * math.sin(a), -.32])]; [q.append(q[-1] + A([.030 * math.cos(a) + .028 * math.sin(j * .8 + i), .02 * math.sin(a), -.075 if long else -.05])) for j in range(9)]; P += chain(q, np.linspace(.030, .009 if not long else .02, 10), (1, 1, 1), k=.012)
    v, f, n = surface(P, .010); mesh('kol', v, f, np.tile([.84, .47, .40], (len(v), 1)), s); camera((1.5, -5.6, .6), (0, 0, -.08), 20)
def sponge():   # sarı turuncu boru süngeri
    lit(520, 460); g = np.random.default_rng(6); s = painted(.85, sss=.12, bump=.9, scale=16)
    for k, (x, y, h, r) in enumerate([(-.34, .05, .62, .17), (0, .12, .95, .20), (.32, .02, .74, .18), (.12, -.22, .44, .15), (-.16, -.24, .34, .14)]):
        u = np.linspace(0, 1, 40); a = np.linspace(0, 6.28318, 72, endpoint=False); prof = [(r * (.72 + .34 * q ** 1.4 + .05 * math.sin(q * 11 + k)), h * q) for q in u] + [(r * .86, h * 1.015), (r * .66, h * .98), (r * .56, h * .80), (r * .48, h * .45), (0, h * .42)]; v = A([[x + x * .5 * z + rr * math.cos(t) * (1 + .05 * math.sin(t * 5 + z * 9)), y + rr * math.sin(t), z] for rr, z in prof for t in a]); m = len(a); f = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(len(prof) - 1) for j in range(m)]; deep = np.repeat([1.] * 41 + [.8, .35, .15, .1], m)[:, None]; S = v[g.integers(0, 40 * m, 150)]; d = np.min(np.linalg.norm(v[:, None] - S[None], axis=2), 1); pore = np.clip(1 - d / .022, 0, 1)[:, None]; mesh('boru%d' % k, v, f, A([.95, .50, .09]) * deep * (1 - .75 * pore) * (.75 + .25 * np.clip(v[:, 2:] / h, 0, 1)), s)
    camera((0, -5.2, 2.3), (0, 0, .44), 17)
def dune():   # kum tepesi, içinde balık saklanır
    lit(640, 360); x = np.linspace(-1.3, 1.3, 220); y = np.linspace(-.9, .9, 150); X, Y = np.meshgrid(x, y, indexing='ij'); R = np.hypot(X / 1.12, Y / .78); a = np.arctan2(Y, X); R = R * (1 + .05 * np.sin(a * 3 + 1) + .03 * np.sin(a * 7)); top = np.clip(1 - R ** 2, 0, 1); Z = .46 * top ** 1.25 + .022 * np.sin((Y * 1.0 + .14 * np.sin(X * 4)) * 30) * np.clip(top * 2, 0, 1); keep = R < 1.0; g = np.random.default_rng(1); ok = keep[:-1, :-1] & keep[1:, :-1] & keep[1:, 1:] & keep[:-1, 1:]; n = len(y); f = [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1) for i, j in zip(*np.nonzero(ok))]; v = np.stack([X, Y, Z], -1).reshape(-1, 3); mesh('kum', v, f, A([.74, .60, .40]) * g.uniform(.82, 1.12, (len(v), 1)), painted(.95, bump=.5, scale=60))
    for k in range(9): t = g.uniform(0, 6.28); q = g.uniform(.5, .9); px, py = 1.12 * q * math.cos(t), -.1 - .6 * q * abs(math.sin(t)); sphere((px, py, .46 * max(0, 1 - (px / 1.12) ** 2 - (py / .78) ** 2) ** 1.25 + .01), g.uniform(.025, .05), plain((.85, .78, .68) if k % 2 else (.42, .36, .32), .6), (1, 1, .6))
    camera((0, -5, 1.7), (0, 0, .17), 28)
def sardine():   # gümüş sardalya, yandan
    lit(560, 300); x = np.linspace(-1, .82, 26); r = np.interp(x, [-1, -.88, -.65, -.3, .1, .5, .82], [.05, .12, .195, .235, .20, .11, .05]); v, f, n = surface(chain([(q, 0, .02 * math.sin(q * 2)) for q in x], r, (1, 1, 1), k=.05), .013); v[:, 1] *= .52
    R = np.interp(v[:, 0], x, r); q = v[:, 2] / R; g = np.random.default_rng(5); row = np.floor(v[:, 2] / .032); cx = (v[:, 0] / .040 + row * .5) % 1 - .5; cz = (v[:, 2] / .032) % 1 - .5; sc = np.clip((np.hypot(cx, cz) - .36) / .16, 0, 1) * (v[:, 0] > -.66); u = np.clip((q - .30) / .22, 0, 1)[:, None]; c = A([.62, .66, .68]) * (1 - u) + A([.035, .11, .17]) * u; c = c * (1 - .34 * sc[:, None]); spots = sum(np.exp(-((v[:, 0] - sx) ** 2 + (v[:, 2] - .055) ** 2) / .0007) for sx in np.linspace(-.45, .45, 7)); gill = np.exp(-((v[:, 0] + .66 + .9 * v[:, 2] ** 2) / .010) ** 2) * (np.abs(q) < .8); c = c * (1 - .7 * np.clip(spots, 0, 1)[:, None]) * (1 - .55 * gill[:, None])
    def b(N, L): s = N.new('ShaderNodeBsdfPrincipled'); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; L.new(a.outputs['Color'], s.inputs['Base Color']); s.inputs['Roughness'].default_value = .24; s.inputs['Metallic'].default_value = .55; return s.outputs[0]
    mesh('govde', v, f, np.clip(c, 0, 1), mat('gumus', b)); s = painted(.4, sss=.1)
    def fin(a, e, z, m): v, f, n = surface([bone(A(a) + (A(e) - A(a)) * k, A(a) + (A(z) - A(a)) * k, .012, .007, (1, 1, 1), k=.012) for k in np.linspace(.05, 1, 16)], .009); v[:, 1] *= .5; k = (.75 + .25 * np.sin(np.arctan2(v[:, 2] - a[2], v[:, 0] - a[0]) * 46))[:, None]; mesh('yuz', v, f, A([.30, .36, .38]) * k * m, s)
    fin((.78, 0, .02), (1.16, 0, .30), (.98, 0, .04), 1); fin((.78, 0, .02), (1.16, 0, -.26), (.98, 0, .0), 1); fin((-.12, 0, .20), (.06, 0, .40), (.20, 0, .20), 1); fin((.34, 0, -.13), (.46, 0, -.25), (.60, 0, -.09), 1.2); fin((-.56, -.09, -.08), (-.32, -.14, -.22), (-.34, -.12, -.10), 1.2)
    sphere((-.83, -.058, .035), .046, plain((.80, .78, .62), .1), (1, .5, 1)); sphere((-.835, -.078, .035), .027, plain((.004, .004, .006), .04), (1, .5, 1)); camera((-.7, -6, .5), (.06, 0, .03), 22)
def crab():   # turuncu kırmızı yengeç, önden
    lit(560, 420); s = painted(.36, sss=.06, bump=.18, scale=40); hi, lo, pale = A([.62, .13, .045]), A([.26, .030, .018]), A([.80, .52, .34])
    def tint(v, k=0): n = np.clip(.5 + .5 * noise(v, 13), 0, 1)[:, None]; return np.clip((hi * n + lo * (1 - n)) * (1 - k) + pale * k, 0, 1)
    v, f, n = surface([ball((0, 0, .12), (.56, .40, .20), (1, 1, 1), k=.1), ball((0, .06, .20), (.42, .30, .18), (1, 1, 1), k=.1)] + [ball((d * (.20 + .11 * i), -.33 + .05 * i * i, .17), .045, (1, 1, 1), k=.03) for d in (-1, 1) for i in range(4)], .018); mesh('kabuk', v, f, tint(v, np.clip(.02 - v[:, 2:], 0, .1) * 6), s)
    for d in (-1, 1):
        sphere((d * .13, -.40, .36), .058, plain((.006, .006, .008), .04)); v, f, n = surface([bone((d * .12, -.34, .20), (d * .13, -.39, .33), .030, .036, (1, 1, 1))], .010); mesh('sap', v, f, tint(v), s)
        for i in range(4): a = -.35 + i * .42; k = A([d * (.52 + .20), .02 + .30 * a, .34 - .03 * i]); e = A([d * (.98 - .05 * i), .02 + .62 * a, -.16]); v, f, n = surface([bone((d * .44, .18 * a, .10), k, .060, .050, (1, 1, 1), k=.03), bone(k, (k + e) / 2 + A([d * .06, 0, .04]), .048, .036, (1, 1, 1), k=.03), bone((k + e) / 2 + A([d * .06, 0, .04]), e, .034, .008, (1, 1, 1), k=.02)], .012); mesh('bacak', v, f, tint(v), s)
        w = A([d * .74, -.44, .26]); v, f, n = surface([bone((d * .42, -.22, .12), (d * .66, -.34, .10), .075, .070, (1, 1, 1), k=.04), bone((d * .66, -.34, .10), w, .070, .080, (1, 1, 1), k=.04), ball(w + A([d * -.02, -.05, .12]), (.125, .10, .15), (1, 1, 1), k=.06), bone(w + A([d * .05, -.06, .20]), w + A([d * -.05, -.10, .44]), .070, .016, (1, 1, 1), k=.03), bone(w + A([d * -.09, -.06, .20]), w + A([d * -.13, -.10, .39]), .045, .014, (1, 1, 1), k=.02)], .013); mesh('kiskac', v, f, tint(v, np.clip((v[:, 2:] - .52) * 5, 0, 1)), s)
    camera((0, -5.6, 1.9), (0, 0, .16), 22)
def mussel():   # aralık duran midye, içi sedefli
    lit(460, 380)
    def half(top, seed):
        u = np.linspace(0, 1, 46); a = np.linspace(-1.38, 1.38, 90); U, T = np.meshgrid(u, a, indexing='ij'); R = U * (1 + .025 * np.cos(T * 26) * U); X = np.sin(T) * R * .80; Y = -np.cos(T) * R * .92 + .42; H = .30 * np.sqrt(np.clip(1 - (U * 2 - 1) ** 2, 0, 1)) * (1 - .15 * U) + .010 * np.cos(T * 26) * U; g = np.random.default_rng(seed); ring = .5 + .5 * np.sin(U * 34 + .6 * np.sin(T * 5)); ray = .5 + .5 * np.cos(T * 26); c = A([.44, .27, .17])[None] * (.55 + .5 * ring.ravel()[:, None]) + A([.34, .26, .20])[None] * (.35 * ray.ravel()[:, None]); inn = np.tile([.80, .70, .74], (U.size, 1)) * (1 - .18 * U.ravel()[:, None]); n = len(a); f = [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1) for i in range(len(u) - 1) for j in range(n - 1)]; q = math.radians(36 if top else -4); out = []
        for z, col, rough in ((H, c, .5), (H - .035, inn, .16)):
            Z = z if top else -z; v = np.stack([X, .42 + (Y - .42) * math.cos(q) + Z * math.sin(q) * (1 if top else 1), -(Y - .42) * math.sin(q) + Z * math.cos(q)], -1).reshape(-1, 3); mesh('yari', v, f, np.clip(col, 0, 1), painted(rough, bump=.15 if rough > .3 else 0, scale=30))
    half(True, 1); half(False, 2); v, f, n = surface([ball((0, .02, .04), (.46, .34, .10), (1, 1, 1), k=.08), ball((.10, -.12, .09), (.26, .18, .09), (1, 1, 1), k=.08)], .016); mesh('ic', v, f, np.tile([.86, .50, .28], (len(v), 1)) * (.85 + .15 * noise(v, 14)[:, None]), painted(.2, sss=.3)); camera((1.2, -5.2, 1.5), (0, 0, .14), 21)
ALL = {'denizanasi': jelly, 'denizotu': grass, 'poset': bag, 'mercan': boulder, 'resif': reef, 'mercanlar': clumps, 'kopekbaligi': shark, 'halka': ring, 'kalamar': squid, 'sunger': sponge, 'kumtepe': dune, 'sardalya': sardine, 'yengec': crab, 'midye': mussel}
if __name__ == '__main__': ALL[sys.argv[1]](); render(sys.argv[2])
