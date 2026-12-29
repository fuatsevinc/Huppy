# Deniz kaplumbağasının su altı dünyası: denizanası, deniz otu, naylon poşet, mercan kayası, alçak resif, mercan kümeleri, köpekbalığı, su halkası. Kullanım: python3 deniz.py ad çıktı.png [kare]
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
ALL = {'denizanasi': jelly, 'denizotu': grass, 'poset': bag, 'mercan': boulder, 'resif': reef, 'mercanlar': clumps, 'kopekbaligi': shark, 'halka': ring}
if __name__ == '__main__': ALL[sys.argv[1]](); render(sys.argv[2])
