# Yüzen ahtapot, arkadan. Su püskürterek gider: kollar açılır, sonra toplanıp geriye süzülür; gövde önde. Büyüğün kolları uzun, rengi koyudur.
# Kullanım: python3 ahtapot.py kare-sayısı boy klasör [kareler] [yuru]  |  python3 ahtapot.py simge çıktı.png [on]
import sys
from pathlib import Path
from kit import *
YOUNG = 'yuru' not in sys.argv
def octopus(ph, G=1., face=False):
    T = ph * 6.28318; u = ph % 1; open_ = (.5 - .5 * math.cos(6.28318 * (u ** .75))) * G + .22 * (1 - G); sq = 1 + .10 * math.sin(T + .9) * G   # kollar yavaş açılır, hızlı kapanır
    skin = painted(.34, sss=.05, bump=.22, scale=26); hi, lo, pale = (A([.50, .105, .035]), A([.16, .020, .010]), A([.66, .36, .23])) if YOUNG else (A([.24, .045, .026]), A([.070, .010, .010]), A([.48, .24, .18])); g = np.random.default_rng(3)
    def tint(v, under=None):
        n = noise(v, 7) + .7 * noise(v[:, [1, 2, 0]], 15); k = np.clip(.5 + .60 * n, 0, 1)[:, None]; c = hi * k + lo * (1 - k); s = np.clip(noise(v + 3, 11) - .95, 0, 1)[:, None] * 1.3; c = c * (1 - s) + pale * s
        if under is not None: c = c * (1 - under[:, None]) + pale * under[:, None]
        return np.clip(c, 0, 1)
    big = 1.0 if YOUNG else .92; head = [ball((0, -.86, .17), (.40 * sq * big, .52 / sq * big, .37 * sq * big), (1, 1, 1), k=.12), ball((0, -.34, .06), (.29, .30, .25), (1, 1, 1), k=.14), ball((0, -.10, .0), (.25, .20, .20), (1, 1, 1), k=.12)] + [ball((d * .235, -.30, .20), (.115, .12, .115), (1, 1, 1), k=.06) for d in (-1, 1)]
    v, f, n = surface(head, .022); g2 = np.random.default_rng(8); W = v[g2.integers(0, len(v), 90)]; d = np.min(np.linalg.norm(v[:, None] - W[None], axis=2), 1); v = v + n * (np.clip(1 - d / .035, 0, 1) ** 2 * .018)[:, None]; mesh('govde', v, f, tint(v), skin)
    for d in (-1, 1): sphere((d * .325, -.31, .235), .050, plain((.90, .66, .22), .08), (.55, 1, 1)); sphere((d * .346, -.31, .235), .036, plain((.004, .004, .006), .03), (.5, 1.25, .42))
    L = 1.62 if YOUNG else 1.95; P, ang = [], []
    for i in range(8):
        a = (i + .5) / 8 * 6.28318; sp = .16 + .95 * open_; q = [A([.13 * math.cos(a), -.05, .13 * math.sin(a)])]; m = 22
        for j in range(1, m + 1):
            s = j / m; th = sp * (1 - .75 * s) * (1.25 if s < .35 else 1) + .30 * math.sin(T - s * 5.5 + i * .5) * s * G - .45 * open_ * s ** 2; side = .34 * math.sin(T * 1 - s * 4 + i * 1.9) * s; ra = A([math.cos(a), 0, math.sin(a)]); ta = A([-math.sin(a), 0, math.cos(a)]); q.append(q[-1] + (A([0, 1, 0]) * math.cos(th) + ra * math.sin(th) + ta * side) * (L / m))
        P.append(q); ang.append(a)
    rr = np.linspace(1, .10, 23) ** 1.1 * (.105 if YOUNG else .115)
    for i, q in enumerate(P):
        v, f, n = surface(chain(q, rr, (1, 1, 1), k=.02), .013); c = A([math.cos(ang[i]), 0, math.sin(ang[i])]); un = np.clip((-(n @ c) - .15) / .4, 0, 1); mesh('kol%d' % i, v, f, tint(v, un * .85), skin)
        for j in range(3, 21):   # vantuzlar kolun iç yüzünde iki sıra
            t = q[j + 1] - q[j]; t = t / np.linalg.norm(t); inn = -c + t * (c @ t); inn = inn / np.linalg.norm(inn); w = np.cross(t, inn)
            for d in (-1, 1): sphere(tuple(q[j] + inn * rr[j] * .92 + w * d * rr[j] * .42), rr[j] * .30, plain(tuple(pale), .4))
    V, F = [], []; m = 9   # kolların arasındaki zar
    for i in range(8):
        A0, A1 = P[i], P[(i + 1) % 8]; b = len(V)
        for j in range(m):
            for s in np.linspace(0, 1, 7): sag = 1 - .30 * math.sin(s * 3.1416) * (j / m); p = A0[j] * (1 - s) + A1[j] * s; V.append(tuple(A([p[0], p[1] * sag, p[2]])))
        F += [(b + j * 7 + s, b + j * 7 + s + 1, b + (j + 1) * 7 + s + 1, b + (j + 1) * 7 + s) for j in range(m - 1) for s in range(6)]
    V = A(V); mesh('zar', V, F, tint(V) * .9, skin)
def light(): sky((.66, .85, 1), .70); sun((.15, .35, -1), 3.4, (1, .97, .88), 5); sun((-.3, -.9, -.4), 1.2, (.7, .9, 1), 25); area((0, 5, 2.5), (0, 0, .2), 80, 4, (.95, .97, 1))
if __name__ == '__main__' and sys.argv[1] == 'simge':
    fresh(560, 460, 56); light(); sun((.6, .9, -.5), 1.6, (1, .97, .9), 15); octopus(.62, .8); camera((-3.4, -5.2, 1.5) if 'on' in sys.argv else (-5.6, -1.8, 1.4), (0, .25, .02), 34); render(sys.argv[2])
elif __name__ == '__main__':
    n, size, out = int(sys.argv[1]), int(sys.argv[2]), Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True); walk = 'yuru' in sys.argv
    for i in [int(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 and sys.argv[4][0].isdigit() else range(n): fresh(size, size, 40); light(); octopus(i / n, .75 if walk else 1); camera((0, 5.4, 3.3), (0, .30, -.12), 28); render(str(out / (f'ahtapot-yuru-{i:02d}.png' if walk else f'ahtapot-{i:02d}.png')))
