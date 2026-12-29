# Yüzen deniz kaplumbağası, arkadan. Kabuğun plakaları ve derinin pulları hesapla boyanır; yüzgeçler kanat gibi çırpar.
# Kullanım: python3 kaplumbaga.py kare-sayısı boy klasör [kareler] [yuru]
import sys
from pathlib import Path
from kit import *
YOUNG = 'yuru' not in sys.argv   # yavru yeşildir ve başı büyüktür, büyük olan zeytin rengi
TAU = 6.28318; R = np.random.default_rng(4)
def cells(P, C, edge=.02):   # en yakın plaka, kenara uzaklık, merkeze uzaklık
    d = np.linalg.norm(P[:, None] - C[None], axis=2); i = np.argsort(d, 1)[:, :2]; a, b = np.take_along_axis(d, i, 1).T; return i[:, 0], b - a, a
SCUTE = A([(0, y) for y in (-.62, -.30, .04, .38, .68)] + [(s * x, y) for s in (-1, 1) for x, y in ((.36, -.46), (.42, -.13), (.40, .22), (.30, .54))])
def shell():
    u = np.linspace(0, 1, 60); a = np.linspace(0, TAU, 160, endpoint=False); U, T = np.meshgrid(u, a, indexing='ij'); r = np.sin(U * math.pi / 2); x = np.sin(T); y = -np.cos(T); w = .66 * (1 - .10 * (y > 0) * y ** 2 * 1.6); l = .86; X = x * w * r; Y = y * l * r; Z = .30 * np.sqrt(np.clip(1 - r ** 2, 0, 1)) ** .85
    X, Y, Z = X.ravel(), Y.ravel(), Z.ravel(); i, e, c = cells(np.stack([X, Y], 1), SCUTE); rim = np.hypot(X / .66, Y / .86); inner = rim < .83; m = (np.arctan2(X, Y) / TAU * 24) % 1; me = np.minimum(m, 1 - m) * .16; edge = np.where(inner, np.minimum(e, np.abs(rim - .83) * .8), np.minimum(me, np.abs(rim - .83) * .8)); groove = np.clip(edge / .030, 0, 1); Z = Z + .022 * groove - .03 * np.abs(X) * 0
    ang = np.arctan2(X - SCUTE[i, 0], Y - SCUTE[i, 1]); streak = .5 + .5 * np.sin(ang * 9 + i * 2 + 1.1 * np.sin(c * 17 + i)); streak = np.where(inner, streak, .5 + .5 * np.sin(m * 19)); g = np.random.default_rng(2).normal(0, .08, len(X)); k = np.clip((streak * 1.0 - .22) * np.clip(c / .10, .25, 1) + g, 0, 1)[:, None]; col = (A([.020, .050, .014]) * (1 - k) + A([.20, .23, .045]) * k if YOUNG else A([.055, .032, .012]) * (1 - k) + A([.30, .165, .050]) * k); col = col * (.35 + .65 * groove)[:, None] + A([.46, .36, .17]) * ((1 - groove) * .75)[:, None]
    n = len(a); f = [(p * n + q, (p + 1) * n + q, (p + 1) * n + (q + 1) % n, p * n + (q + 1) % n) for p in range(len(u) - 1) for q in range(n)]; under = A([X, Y, Z]).T.reshape(len(u), n, 3)[-1]; v = A([X, Y, Z]).T; v = np.concatenate([v, under * [.95, .96, 1] - [0, 0, .06]]); b = len(u) * n; f += [((len(u) - 1) * n + q, b + q, b + (q + 1) % n, (len(u) - 1) * n + (q + 1) % n) for q in range(n)]; col = np.concatenate([col, np.tile([.40, .32, .17], (n, 1))]); return v, f, col
def scaly(v, size=.075, base=(.030, .115, .030) if YOUNG else (.085, .090, .040), line=(.36, .44, .13) if YOUNG else (.36, .34, .17), seed=1):   # deri: koyu pullar, açık çizgiler
    g = np.random.default_rng(seed); lo, hi = v.min(0), v.max(0); n = max(12, int(np.prod((hi - lo)[:2]) / size ** 2 * 1.3)); C = g.uniform(lo, hi, (n * 3, 3)); C = C[np.argsort([np.linalg.norm(v[::7] - c, axis=1).min() for c in C])[:n]]; i, e, _ = cells(v, C); k = np.clip(e / (size * .17), 0, 1)[:, None]; tone = (g.uniform(.65, 1.5, n)[i])[:, None]; return np.clip(A(base) * tone * k + A(line) * (1 - k), 0, 1)
def flipper(L, W, seed, prof):   # düz yüzgeç: x boyuna, y enine
    P = [ball((x * L, y * W, 0), (L * .16, w * W, .050 * (1 - x * .72)), (1, 1, 1), k=.05) for x, y, w in prof]; v, f, n = surface(P, .014); return v, f, scaly(v, W * .30, seed=seed)
FRONT = flipper(1.02, .30, 3, [(.02, 0, .50), (.16, -.02, .56), (.32, -.05, .62), (.48, .00, .60), (.64, .14, .50), (.80, .34, .38), (.94, .58, .24)]); BACK = flipper(.46, .20, 5, [(.02, 0, .42), (.18, .02, .52), (.34, .05, .60), (.50, .10, .66), (.66, .17, .64), (.80, .25, .54), (.93, .34, .36)])
def place(F, s, at, sweep, a0, a1, twist):   # kanadı kökünden uca doğru büker, sonra yerine koyar
    v, f, c = F; L = v[:, 0].max(); t = np.clip(v[:, 0] / L, 0, 1); an = a0 * t + a1 * t * t; x = v[:, 0] * np.cos(an); z = v[:, 2] + v[:, 0] * np.sin(an) - v[:, 1] * np.sin(twist * t); y = v[:, 1] * np.cos(twist * t); q = np.stack([(x * math.cos(sweep) - y * math.sin(sweep)) * s, x * math.sin(sweep) + y * math.cos(sweep), z], 1) + A(at); return q, ([tuple(p)[::-1] for p in f] if s < 0 else f), c
def turtle(ph, G=1.):
    T = ph * TAU; flap = math.sin(T); lag = math.sin(T - 1.0); up = -.06 * flap * G; o = A([0, 0, .62 + up]); sk = painted(.42, sss=.10, bump=.12, scale=60); pitch = .05 * math.cos(T) * G
    def lift(v): c, s = math.cos(pitch), math.sin(pitch); return np.stack([v[:, 0], v[:, 1] * c - v[:, 2] * s, v[:, 1] * s + v[:, 2] * c], 1) + o
    v, f, c = shell(); mesh('kabuk', lift(v), f, np.clip(c, 0, 1), painted(.26, bump=.08, scale=40))
    v, f, n = surface([ball((0, 0, -.03), (.52, .72, .13), (1, 1, 1), k=.1)], .03); mesh('karin', lift(v), f, np.tile([.60, .52, .32], (len(v), 1)), sk)
    v, f, n = surface([bone((0, -.62, .02), (0, -1.0, .10), .17, .14, (1, 1, 1), k=.08), ball((0, -1.13, .13 + .06 * YOUNG), A([.165, .21, .150]) * (1.45 if YOUNG else 1), (1, 1, 1), k=.08), ball((0, -1.30 - .12 * YOUNG, .09), (.10, .10, .09), (1, 1, 1), k=.05)], .014); mesh('bas', lift(v), f, scaly(v, .085, seed=8), sk)
    for s in (1, -1):
        v, f, c = place(FRONT, s, (.44 * s, -.50, -.01), .30 + .20 * math.cos(T) * G, (.06 + .46 * flap) * G, .38 * lag * G, .55 * math.cos(T) * G); mesh('on', lift(v), f, c, sk)
        v, f, c = place(BACK, s, (.30 * s, .66, -.02), .88 + .08 * math.sin(T + s) * G, .12 * math.sin(T + 2 + s * .6) * G, .1 * lag * G, .2); mesh('arka', lift(v), f, c, sk)
    v, f, n = surface([bone((0, .76, 0), (0, 1.0, -.02), .06, .012, (1, 1, 1))], .012); mesh('kuyruk', lift(v), f, scaly(v, .05, seed=9), sk)
def light(): sky((.62, .85, 1), .75); sun((.15, .35, -1), 4.2, (1, .97, .86), 5); sun((-.3, -.9, -.4), 1.3, (.7, .9, 1), 25); area((0, 5, 2.5), (0, 0, .6), 90, 4, (.9, .97, 1))
if __name__ == '__main__':
    n, size, out = int(sys.argv[1]), int(sys.argv[2]), Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True); walk = 'yuru' in sys.argv
    for i in [int(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 and sys.argv[4][0].isdigit() else range(n): fresh(size, size, 40); light(); turtle(i / n, .7 if walk else 1); camera((0, 4.7, 2.75), (0, .05, .60), 31); render(str(out / (f'kaplumbaga-yuru-{i:02d}.png' if walk else f'kaplumbaga-{i:02d}.png')))
