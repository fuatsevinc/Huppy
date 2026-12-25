"""Elin deri haritaları: yükseklik, renk, parlaklık ve kir. Hepsi kodla çizilir, dışarıdan fotoğraf alınmaz.
Pencere el düzlemindedir (birim: avuç boyu). Avuç görünüşünde x aynalanır: başparmak solda durur."""
import numpy as np
from PIL import Image, ImageDraw
from scipy import fft
from scipy.ndimage import gaussian_filter, map_coordinates, zoom

rng = np.random.default_rng(7)
def blur(a, s):
    # Geniş bulanıklık küçük boyda yapılır.
    q = max(1, int(s / 3)); 
    if q < 2: return gaussian_filter(a, s)
    h, w = a.shape; H, W = -(-h // q) * q, -(-w // q) * q; b = np.pad(a, ((0, H - h), (0, W - w)), mode='edge').reshape(H // q, q, W // q, q).mean((1, 3)); b = gaussian_filter(b, s / q)
    return np.asarray(Image.fromarray(b.astype('f4')).resize((W, H), Image.BICUBIC))[:h, :w]
def noise(shape, cell, seed, octaves=4):
    r = np.random.default_rng(seed); out = np.zeros(shape, 'f4'); amp = 1; tot = 0
    for _ in range(octaves):
        if cell < 2: break
        g = r.standard_normal((int(shape[0] / cell) + 4, int(shape[1] / cell) + 4)).astype('f4'); im = Image.fromarray(g).resize((int(g.shape[1] * cell), int(g.shape[0] * cell)), Image.BICUBIC)
        out += amp * np.asarray(im)[:shape[0], :shape[1]]; tot += amp * amp; amp *= .55; cell /= 2.1
    return out / np.sqrt(tot or 1) * 1.35
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

class View:
    def __init__(s, win, ppu, mirror):
        s.win = win; s.k = ppu; s.m = -1 if mirror else 1; x0, x1, y0, y1 = win; s.w, s.h = round((x1 - x0) * ppu), round((y1 - y0) * ppu); s.shape = (s.h, s.w)
        yy, xx = np.mgrid[0:s.h, 0:s.w].astype('f4'); s.X = x0 + xx / ppu; s.Y = y1 - yy / ppu
    def px(s, p): return ((p[0] - s.win[0]) * s.k, (s.win[3] - p[1]) * s.k)
    def joint(s, J, n): return np.array([J[n][0] * s.m, J[n][1]])
    # Kıvrım: noktalardan geçen eğri. Derinlik uçlara doğru azalır, çizgi hafifçe titrer.
    def lines(s, curves, seed=0):
        im = Image.new('F', (s.w, s.h), 0); a = np.zeros(s.shape, 'f4'); r = np.random.default_rng(seed)
        groups = {}
        for pts, width, depth in curves: groups.setdefault(max(1, round(width * s.k)), []).append((pts, depth))
        for w, items in groups.items():
            L = Image.new('F', (s.w, s.h), 0); d = ImageDraw.Draw(L)
            for pts, depth in items:
                p = smooth(np.array(pts, float), 40); jit = np.cumsum(r.standard_normal(p.shape), 0); jit -= np.linspace(0, 1, len(p))[:, None] * jit[-1]; p = p + jit * .0011
                q = [s.px(v) for v in p]; n = len(q)
                for i in range(n - 1): t = i / (n - 1); d.line([q[i], q[i + 1]], fill=float(depth * min(1, 4.5 * t + .1, 4.5 * (1 - t) + .1)), width=w)
            b = np.asarray(L); a = np.maximum(a, gaussian_filter(b, max(.6, w * .45)))
        return a

def smooth(p, n):
    # Catmull-Rom
    P = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    m = max(2, n // (len(p) - 1))
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for t in np.linspace(0, 1, m, endpoint=False): out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3))
    out.append(p[-1]); return np.array(out)

def ridges(v, theta, period, seed=3, rounds=5):
    """Parmak izi çizgileri: gürültü, her yerde kendi yönüne göre süzülür; birkaç turda düzenli çizgilere dönüşür."""
    h, w = v.shape; H, W = fft.next_fast_len(h, True), fft.next_fast_len(w, True); fy = np.fft.fftfreq(H)[:, None].astype('f4'); fx = np.fft.rfftfreq(W)[None].astype('f4'); f0 = 1 / (period * v.k); a = np.random.default_rng(seed).standard_normal((h, w)).astype('f4'); n = 12
    f = np.hypot(fx, fy); ang = np.arctan2(fy, fx); band = np.exp(-((f - f0) / (f0 * .2)) ** 2); T = (theta % np.pi) / np.pi * n; lo = np.floor(T).astype(int) % n; fr = (T - np.floor(T)).astype('f4')
    for _ in range(rounds):
        A = fft.rfft2(a, (H, W), workers=4); out = np.zeros((h, w), 'f4')
        for i in range(n):
            t = i * np.pi / n; d = (ang - t + np.pi / 2) % np.pi - np.pi / 2; G = band * np.exp(-(d / .3) ** 2); b = fft.irfft2(A * G, (H, W), workers=4)[:h, :w].astype('f4'); out += b * np.where(lo == i, 1 - fr, np.where((lo + 1) % n == i, fr, 0))
        s = np.sqrt(blur(out * out, period * v.k * 1.5)) + 1e-6; a = np.tanh(out / s * 1.6)
    return a

def palm(J, v, ppu_macro=False):
    j = lambda f, i: v.joint(J, f'{f}-{i}'); k = v.k; N = lambda c, s, o=4: noise(v.shape, c * k, s, o); C = []
    tr = lambda p, d, half, bow, off=0.: [p + np.array([d[1], -d[0]]) * t * half + d * (off + bow * (1 - t * t)) for t in (-1, -.5, 0, .5, 1)]
    R = {1: .115, 2: .088, 3: .092, 4: .086, 5: .074}
    for f in range(1, 6):
        for i in (2, 3) if f > 1 else (3,):
            d = j(f, i + 1) - j(f, i - 1); d /= np.linalg.norm(d); p = j(f, i)
            for o, dep, w in ((-.014, 1, .008), (.018, .85, .007), (.045, .3, .004), (-.045, .25, .004)) if i == 2 or f == 1 else ((0, .95, .007), (.026, .3, .004)): C.append((tr(p, d, R[f] * .93, -.008, o), w, dep))
        if f > 1:
            d = j(f, 2) - j(f, 1); L = np.linalg.norm(d); d /= L; b = j(f, 1) + d * (L * (.47 if f in (3, 4) else .42)); C += [(tr(b, d, R[f] * .96, .006), .009, 1), (tr(b, d, R[f] * .85, .004, .026), .006, .5)]
    m = v.m * -1; P = lambda *a: [np.array([x * m, y]) for x, y in a]
    # Avucun üç ana çizgisi ve daha ince olanlar (avuçtan bakınca başparmak solda).
    C += [(P((-.36, .70), (-.22, .69), (-.09, .56), (-.03, .36), (-.05, .15), (-.09, .03)), .013, 1.25), (P((-.35, .71), (-.18, .70), (.02, .61), (.2, .47), (.29, .40)), .012, 1.1), (P((.42, .68), (.27, .68), (.1, .76), (-.05, .88), (-.12, .95)), .012, 1.15),
          (P((.05, .12), (.04, .4), (.02, .66)), .006, .45), (P((.2, .22), (.14, .5), (.18, .72)), .005, .35), (P((-.22, .52), (-.12, .4), (-.1, .22)), .005, .4), (P((-.3, .5), (-.18, .33), (-.14, .14)), .005, .35), (P((-.08, .82), (.05, .8), (.16, .84)), .005, .3)]
    for y, w, d in ((-.03, .010, 1), (-.075, .008, .8), (-.16, .006, .4)): C.append((P((-.25, y + .015), (-.1, y - .012), (.08, y - .01), (.24, y + .02)), w, d))
    big = v.lines(C, 1); r = np.random.default_rng(5); fine = []
    for _ in range(900):
        p = np.array([r.uniform(-.5, .5), r.uniform(-.6, 1.0)]); a = r.normal(np.pi / 2 + p[0] * 1.2, .75); L = r.uniform(.03, .13); d = np.array([np.cos(a), np.sin(a)]); fine.append(([p - d * L / 2, p + r.normal(0, .006, 2), p + d * L / 2], r.uniform(.0018, .0035), r.uniform(.25, .8)))
    for f in range(1, 6):
        for i in range(1, 4):
            a, b = j(f, i), j(f, i + 1); d = (b - a) / np.linalg.norm(b - a)
            for _ in range(34): p = a + (b - a) * r.uniform(0, 1.); fine.append((tr(p, d, R[f] * r.uniform(.2, .75), r.uniform(-.01, .01)), r.uniform(.0018, .003), r.uniform(.2, .65)))
            for _ in range(10): p = a + (b - a) * r.uniform(.1, .9) + np.array([d[1], -d[0]]) * r.uniform(-.6, .6) * R[f]; fine.append(([p - d * .04, p + r.normal(0, .003, 2), p + d * .04], .0018, r.uniform(.2, .6)))
    fine = v.lines(fine, 2)
    # Parmak izinin yönü: uçta halka halka, aşağıda enine; avuçta geniş yaylar.
    th = np.pi / 2 + (v.X * 1.1 + .5 * (v.Y - .4)) * m * -1 + N(.5, 21, 1) * .25; best = np.full(v.shape, 9., 'f4')
    for f in range(1, 6):
        a, b, c = j(f, 1), j(f, 3), j(f, 4); d = c - b; d /= np.linalg.norm(d); core = b + (c - b) * .48; x, y = v.X - core[0], v.Y - core[1]; u, w = x * d[1] - y * d[0], x * d[0] + y * d[1]
        q = np.where(w > 0, 1, .55) * w; gx, gy = u * 1.15 * d[1] + q * d[0], -u * 1.15 * d[0] + q * d[1]; ring = np.arctan2(-gy, gx) + .3; flat = np.arctan2(-d[1], d[0]) + u * 3; lower = step(.02, .1, -w); co = np.cos(2 * ring) * (1 - lower) + np.cos(2 * flat) * lower; si = np.sin(2 * ring) * (1 - lower) + np.sin(2 * flat) * lower; t = np.arctan2(si, co) / 2
        ab = c - a; s = np.clip(((v.X - a[0]) * ab[0] + (v.Y - a[1]) * ab[1]) / (ab @ ab), .3, 1.1); D = np.hypot(v.X - a[0] - ab[0] * s, v.Y - a[1] - ab[1] * s); near = (D < .17) & (D < best); best = np.where(near, D, best); th = np.where(near, t, th)
    period = .0062; rid = ridges(v, th, period) if period * k > 3.5 else np.zeros(v.shape, 'f4')
    pads = np.zeros(v.shape, 'f4')
    def pad(c, r, a): nonlocal pads; pads += a * np.exp(-((v.X - c[0]) ** 2 + (v.Y - c[1]) ** 2) / r ** 2)
    for f in range(1, 6): pad(j(f, 3) + (j(f, 4) - j(f, 3)) * .6, .1, 1.); [pad((j(f, i) + j(f, i + 1)) / 2, .075, .45) for i in (1, 2)]
    pad((-.24 * m * m, .33), .2, .8); pad((.25, .28), .2, .7); [pad((x, .86), .08, .6) for x in (-.2, -.02, .15, .3)]
    soft = blur(big, .022 * k); lum = N(.09, 31); red = N(.16, 32); spot = N(.02, 33, 2)
    base = np.array([.735, .455, .345], 'f4'); col = np.ones(v.shape + (3,), 'f4') * base
    col *= (1 + .035 * lum + .02 * spot)[..., None]; warm = np.clip(.25 * pads + .16 * red + .0, -.4, .7)[..., None]; col *= 1 + warm * np.array([.10, -.26, -.24], 'f4')
    pale = step(.6, 1.9, spot + lum * .4)[..., None]; col = col * (1 - .14 * pale) + np.array([.86, .62, .5], 'f4') * .14 * pale
    col *= 1 - np.clip(big * .42 + soft * .25 + fine * .12, 0, .75)[..., None] * np.array([.55, .95, 1.], 'f4')
    vein = v.lines([(P((-.06, -.95), (-.1, -.5), (-.06, -.2), (-.12, .06)), .03, 1), (P((.1, -.95), (.07, -.55), (.12, -.25), (.05, 0.02)), .026, .9), (P((-.09, -.45), (.02, -.3), (.1, -.24)), .02, .7)], 9); vein = blur(vein, .012 * k)[..., None]; col = col * (1 - .32 * vein) + np.array([.42, .42, .43], 'f4') * .32 * vein
    col *= (1 + .035 * rid)[..., None]
    h = -big * .011 - soft * .012 - fine * .0022 + rid * .00075 + N(.05, 41, 3) * .0012 + pads * .004
    pores = np.zeros(v.shape, 'f4')
    return dict(h=h, col=col, rough=np.clip(.52 + .06 * N(.03, 51) + big * .2 - rid * .03, .2, .9), crease=np.clip(big + soft + fine * .5, 0, 1.4), rid=rid)

def back(J, v, nails):
    j = lambda f, i: v.joint(J, f'{f}-{i}'); k = v.k; N = lambda c, s, o=4: noise(v.shape, c * k, s, o); C = []; r = np.random.default_rng(11); knob = np.zeros(v.shape, 'f4')
    R = {1: .1, 2: .084, 3: .088, 4: .083, 5: .07}
    for f in range(2, 6):
        for i, n, sp in ((2, 11, .017), (3, 6, .012)):
            d = j(f, i + 1) - j(f, i - 1); d /= np.linalg.norm(d); s = np.array([d[1], -d[0]]); p = j(f, i) + d * (.0 if i == 2 else -.002); e = v.X - p[0], v.Y - p[1]; knob += np.exp(-(e[0] ** 2 + e[1] ** 2) / (.075 if i == 2 else .055) ** 2)
            for q in range(n):
                o = (q - (n - 1) / 2) * sp; hw = R[f] * (.9 - .4 * abs(o) / (n * sp / 2)) * r.uniform(.75, 1.05); bow = o * -.35 + r.normal(0, .003); C.append(([p + s * t * hw + d * (o + bow * t * t + r.normal(0, .0022)) for t in (-1, -.6, -.2, .2, .6, 1)], r.uniform(.004, .0075), r.uniform(.5, 1.) * (1 - .45 * abs(o) / (n * sp / 2))))
    big = v.lines(C, 3)
    # İnce deri dokusu: iki yönde çaprazlaşan çizgiler, baklava biçimli hücreler.
    from scipy.spatial import cKDTree
    pts = r.uniform((v.win[0], v.win[2]), (v.win[1], v.win[3]), (int((v.win[1] - v.win[0]) * (v.win[3] - v.win[2]) / .0068 ** 2), 2)); D, _ = cKDTree(pts * (1, .8)).query(np.stack([v.X + N(.03, 61, 2) * .002, (v.Y + N(.03, 62, 2) * .002) * .8], -1).reshape(-1, 2), k=2, workers=4); cell = (1 - step(0, .0024, (D[:, 1] - D[:, 0]).reshape(v.shape))).astype('f4')
    soft = blur(big, .012 * k); lum = N(.1, 71); red = N(.14, 72); spot = N(.018, 73, 2); base = np.array([.60, .345, .235], 'f4'); col = np.ones(v.shape + (3,), 'f4') * base * (1 + .05 * lum + .035 * spot)[..., None]
    warm = np.clip(.55 * knob + .14 * red, -.3, .8)[..., None]; col *= 1 + warm * np.array([.12, -.2, -.16], 'f4'); col *= 1 - np.clip(big * .38 + soft * .25 + cell * .045, 0, .7)[..., None] * np.array([.6, .95, 1.], 'f4')
    rough = np.clip(.44 + .06 * N(.03, 74) + cell * .06 + big * .15, .2, .9); h = -big * .0065 - soft * .006 - cell * .00045 + N(.05, 75, 3) * .001 + knob * .003; nail = np.zeros(v.shape, 'f4'); under = nail.copy()
    for c, d, hw, hl in nails:
        c = np.array(c); d = np.array(d) / np.linalg.norm(d); x, y = v.X - c[0], v.Y - c[1]; u, w = (x * d[1] - y * d[0]) / hw, (x * d[0] + y * d[1]) / hl; e = np.where(w > 0, np.abs(u) ** 2.6 + np.abs(w) ** 3.4, np.abs(u) ** 2.8 + np.abs(w) ** 2.5); M = 1 - step(.93, 1.05, e); nail = np.maximum(nail, M)
        fold = np.exp(-((e - 1.12) / .13) ** 2) * (w < .8); h += -np.exp(-((e - 1.02) / .05) ** 2) * .006 * (w < .85) + fold * .004; col *= (1 - .3 * np.exp(-((e - 1.02) / .06) ** 2) * (w < .9))[..., None]
        streak = noise(v.shape, .006 * k, 80, 2) * .012; tip = step(.62, .70, w - .10 * (1 - u * u) + .02 * N(.02, 81, 1)); moon = 1 - step(.7, 1.15, np.hypot(u / .62, (w + 1.02) / .34)); pink = np.array([.78, .42, .36], 'f4') * (1 + .06 * lum + streak - .10 * np.abs(u) ** 3)[..., None]
        nc = pink * (1 - moon[..., None] * .3) + np.array([.88, .70, .64], 'f4') * moon[..., None] * .3; nc = nc * (1 - tip[..., None]) + np.array([.86, .80, .70], 'f4') * tip[..., None]; col = col * (1 - M[..., None]) + nc * M[..., None]; rough = rough * (1 - M) + (.16 + .03 * np.abs(streak) * 10) * M
        h = h * (1 - M) + M * (.004 * (1 - u * u) + .0025 + .0002 * np.sin(u * 31) * .3); under = np.maximum(under, np.exp(-((w - .98) / .13) ** 2) * (np.abs(u) < .93))
    return dict(h=h, col=np.clip(col, 0, 1), rough=rough, crease=np.clip(big + soft + under * 1.5, 0, 1.6), nail=nail, rid=cell)

def dirty(m, v, spots, seed=90, scale=1.):
    """Kir: toprak lekesi, kıvrımlara dolmuş koyu iz ve küçük taneler. Yalnızca işaretli yerlerin çevresinde yoğundur."""
    k = v.k; N = lambda c, s, o=5: noise(v.shape, c * k * scale, s, o); f = np.zeros(v.shape, 'f4')
    for x, y, r in spots: f = np.maximum(f, np.exp(-(((v.X - x) ** 2 + (v.Y - y) ** 2) / r ** 2) ** 1.3))
    n = N(.11, seed) * .75 + N(.03, seed + 1) * .3; near = step(.02, .2, f); body = near * step(.4, 1.05, f * 1.15 + n * .4 + m['crease'] * .22 * f); thin = near * step(.05, .9, f + n * .35) * .5
    grain = step(1.15, 1.75, N(.0085, seed + 2, 2)) * step(.3, .75, f + n * .3) * near; big = step(1.75, 2.1, N(.022, seed + 3, 2)) * step(.45, .8, f + n * .2) * near; wet = step(-.3, 1.2, N(.07, seed + 4))
    a = np.clip(np.maximum(body * .9 * (.8 + .2 * step(-1, 1, N(.02, seed + 5))), thin + m['crease'] * .5 * step(.08, .4, f)), 0, .97); soil = np.array([.125, .058, .026], 'f4') * (1 + .28 * N(.03, seed + 6))[..., None] * (1 - .35 * wet)[..., None]; soil = np.clip(soil, .012, 1)
    col = m['col'] * (1 - a)[..., None] + soil * a[..., None]; g = np.maximum(grain, big); tone = (1 + .5 * N(.012, seed + 7, 2))[..., None]; col = col * (1 - g[..., None]) + np.clip(np.array([.16, .095, .05], 'f4') * tone, .01, .6) * g[..., None]
    return dict(h=m['h'] + (body * .006 + body * N(.014, seed + 8, 3) * .0018 + grain * .005 + big * .011) * scale, col=np.clip(col, 0, 1), rough=m['rough'] * (1 - a) + (.8 - .42 * wet) * a, field=f)
