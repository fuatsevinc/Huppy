# Güneş sistemi oyununun gezegen yüzeyleri (public/gunes). Hepsi hesapla boyanır, hazır fotoğraf yoktur.
# Dünya'nın kıtaları src/engine/atlas-data.js içindeki Natural Earth verisinden (kamu malı) gelir.
# Kullanım: python3 tools/gunes/yap.py   (numpy ve pillow ister)
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
ROOT = Path(__file__).resolve().parents[2]; OUT = ROOT / 'public/gunes'; OUT.mkdir(exist_ok=True)
W, H = 1024, 512
lon = (np.arange(W) + .5) / W * 2 * np.pi - np.pi; lat = np.pi / 2 - (np.arange(H) + .5) / H * np.pi
LON, LAT = np.meshgrid(lon, lat); N = np.stack([np.cos(LAT) * np.cos(LON), np.sin(LAT), np.cos(LAT) * np.sin(LON)], -1)
rng = np.random.default_rng(7919)
G = rng.normal(size=(4096, 3)); G /= np.linalg.norm(G, axis=1, keepdims=True)
# Küre üzerinde dikişsiz desen: üç boyutlu gradyan gürültüsü.
def noise(p):
    i = np.floor(p).astype(np.int64); f = p - i; u = f * f * f * (f * (f * 6 - 15) + 10); v = np.zeros(p.shape[:-1])
    for c in range(8):
        o = np.array([c & 1, c >> 1 & 1, c >> 2 & 1]); q = i + o; h = (q[..., 0] * 73856093 ^ q[..., 1] * 19349663 ^ q[..., 2] * 83492791) & 4095
        w = np.prod(np.where(o, u, 1 - u), -1); v += w * np.sum(G[h] * (f - o), -1)
    return v * 1.6
def fbm(p, n=6, gain=.5):
    v = np.zeros(p.shape[:-1]); a = 1; s = 0
    for k in range(n): v += a * noise(p * 2 ** k + k * 17.3); s += a; a *= gain
    return v / s * 1.7
def warp(p, k, s, seed=0): return p + k * np.stack([fbm(p * s + seed + j * 31.7, 4) for j in range(3)], -1)
def ramp(v, stops):
    xs = [s[0] for s in stops]; cs = np.array([[int(s[1][i:i + 2], 16) for i in (1, 3, 5)] for s in stops], float)
    return np.stack([np.interp(v, xs, cs[:, j]) for j in range(3)], -1)
def step(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (np.asarray(b, float) - a) * t[..., None]
def craters(n, lo, hi, power=2.6):
    # Kabartı: içi çukur, kenarı yüksek. İkinci dizi taze kraterlerin açık renkli saçaklarıdır.
    h = np.zeros((H, W)); ray = np.zeros((H, W))
    for i in range(n):
        d = rng.normal(size=3); d /= np.linalg.norm(d); r = lo * (hi / lo) ** (rng.random() ** power); a = np.arccos(np.clip(N @ d, -1, 1)) / r
        h += np.where(a < 1, -(1 - a ** 2) * .9 + .25 * a ** 6, .25 * np.exp(-(a - 1) * 6)) * min(1, r / .05) ** .4
        if i % 23 == 0 and r > lo * 1.6:
            e = np.cross(d, [0, 1, .3]); e /= np.linalg.norm(e); g = np.cross(d, e); th = np.arctan2(N @ e, N @ g); ray = np.maximum(ray, np.exp(-a / 3.2) * (.35 + .65 * np.clip(np.sin(th * 9 + i) + .6 * np.sin(th * 23 + i * 2), 0, 1)))
    return h, ray
def save(name, c, q=88, size=(W, H)): Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).resize(size, Image.LANCZOS).save(OUT / f'{name}.webp', quality=q, method=6)
def relief(c, h, k):
    # Kabartının gölgesi hafifçe boyanır; ışığın yönü oyunda hesaplanır.
    gx = np.roll(h, 1, 1) - np.roll(h, -1, 1); gy = np.roll(h, -1, 0) - np.roll(h, 1, 0); return c * (1 + np.clip((gx + gy) * k, -.45, .45))[..., None]

def merkur():
    b = fbm(warp(N * 2.2, .5, 1.4), 7); h, ray = craters(900, .012, .20); c = ramp(b, [(-.8, '#6f6a66'), (0, '#9c948c'), (.8, '#c2b8ab')]); c = relief(c, h + b * .3, .85); save('merkur', mix(c, (236, 230, 220), ray * .55))
def venus():
    p = N.copy(); p[..., 1] = p[..., 1] * 2.6 + np.abs(N[..., 1]) * .9; b = fbm(warp(p * 1.5, .9, 1.1, 5), 6, .52); save('venus', ramp(b, [(-.9, '#b9762c'), (-.35, '#d99a45'), (.05, '#eec277'), (.45, '#f8e2ab'), (.9, '#fff6d8')]))
def dunya():
    src = (ROOT / 'src/engine/atlas-data.js').read_text(); land = json.loads(re.search(r'LAND = (\[\[.*?\]\]);', src, re.S)[1]); S = 4; im = Image.new('L', (W * S, H * S)); d = ImageDraw.Draw(im)
    for r in land:
        x = y = 0; pts = []
        for i in range(0, len(r), 2): x += r[i]; y += r[i + 1]; pts.append(((x / 10 + 180) / 360 * W * S, (90 - y / 10) / 180 * H * S))
        d.polygon(pts, fill=255)
    m = np.asarray(im.resize((W, H), Image.LANCZOS), float) / 255; near = np.asarray(im.resize((W, H)).filter(ImageFilter.GaussianBlur(9)), float) / 255; deg = np.degrees(LAT); b = fbm(N * 5, 6); e = fbm(N * 2.4 + 9, 5)
    dlon = np.degrees(LON); dry = b * .25 + e * .25 + sum(1.25 * np.exp(-((dlon - x) / w) ** 4 - ((deg - y) / h) ** 4) for x, y, w, h in [(10, 23, 30, 9), (48, 24, 14, 10), (66, 29, 9, 7), (62, 41, 12, 5), (92, 41, 16, 5), (-110, 31, 9, 8), (-69, -24, 4, 9), (-68, -44, 5, 8), (20, -24, 7, 7), (131, -25, 14, 7)]); soil = mix(ramp(b, [(-.7, '#1f5c26'), (0, '#3f8a35'), (.7, '#7aa84c')]), (222, 184, 116), step(.45, .85, dry)); soil = mix(soil, (126, 134, 92), step(48, 62, np.abs(deg) + b * 6) * .7); soil = mix(soil, (246, 250, 255), step(64, 73, np.abs(deg) + b * 7)); soil = relief(soil, fbm(N * 9 + 3, 6), .7)
    # Grönland'ın buzu
    soil = mix(soil, (246, 250, 255), step(1, .8, np.hypot((np.degrees(LON) + 41) / 22, (deg - 73) / 13))); sea = ramp(near * 1.3 + b * .08, [(0, '#0b3f8f'), (.25, '#1560b8'), (.55, '#2b8fd6'), (1, '#4fb9e0')]); c = mix(sea, soil, m); ice = step(-68, -72, deg + b * 4) + step(79, 83, deg + b * 4); save('dunya', mix(c, (248, 252, 255), np.clip(ice, 0, 1)))
    p = N.copy(); p[..., 1] *= 1.9; q = fbm(warp(p * 2.3, 1.0, 1.3, 11), 7, .55); belt = .10 * np.cos(LAT * 6) + .05; a = step(.10, .62, q + belt) * 235; Image.fromarray(a.astype(np.uint8)).convert('RGB').save(OUT / 'bulut.webp', quality=78, method=6)   # parlaklık = bulutun yoğunluğu
def mars():
    b = fbm(warp(N * 1.7, .6, 1.3, 3), 7); h, _ = craters(260, .012, .10); c = ramp(b, [(-.8, '#6e2f1c'), (-.3, '#a34a28'), (.1, '#cf6d3a'), (.6, '#ea9a5e'), (1, '#f5bd86')]); dark = step(.12, .5, fbm(N * 1.3 + 21, 5) - np.abs(LAT) * .15); c = mix(c, (92, 46, 34), dark * .6)
    x = np.degrees(LON) + 60; crack = np.exp(-((np.degrees(LAT) + 9 + 4 * np.sin(x * .07) + b * 3) / 1.7) ** 2) * step(34, 24, np.abs(x)); c = mix(relief(c, h * .8 + fbm(N * 6 + 2, 6) * .9, .8), (74, 30, 22), crack * .8); cap = step(76, 81, np.degrees(LAT) + b * 5) + step(-80, -84, np.degrees(LAT) + b * 4); save('mars', mix(c, (255, 248, 240), np.clip(cap, 0, 1)))
def jupiter():
    p = N.copy(); f = np.stack([N[..., 0] * 1.6, N[..., 1] * 9, N[..., 2] * 1.6], -1); t = fbm(warp(f, 1.1, .8, 2), 6, .56); fine = fbm(np.stack([N[..., 0] * 3, N[..., 1] * 34, N[..., 2] * 3], -1), 5); y = np.degrees(LAT); sx, sy = np.degrees(LON) - 40, y + 22; d = np.hypot(sx / 15, sy / 8.5)
    yy = y + t * 3.4 + fine * .9 + 7 * np.exp(-(d - 1.05) ** 2 * 5) * np.sign(sy) * (d > .6); c = ramp(yy, [(-90, '#7d6a5e'), (-62, '#a48a78'), (-50, '#cbb49c'), (-44, '#a77f62'), (-36, '#ead9bf'), (-29, '#f3e6cf'), (-23, '#c9966a'), (-18, '#a35a36'), (-11, '#b86f45'), (-7, '#f1dfc3'), (0, '#fbf1df'), (6, '#efd9b8'), (9, '#b5673d'), (15, '#8f4a2c'), (20, '#c58d62'), (25, '#f0dfc6'), (34, '#e0c6a4'), (40, '#b58d6d'), (47, '#d6c1a8'), (60, '#a68d7c'), (90, '#75645b')]); c = c * (1 + .10 * t + .10 * fine)[..., None]
    a = np.arctan2(sy / 8.5, sx / 15); eye = .5 + .5 * np.sin(d * 13 + a * 2 + t); c = mix(c, (248, 232, 208), step(1.45, 1.15, d) * .75); c = mix(c, ramp(eye, [(0, '#b23a20'), (1, '#dd6e45')]), step(1.06, .92, d)); save('jupiter', c)
def saturn():
    y = np.degrees(LAT); t = fbm(np.stack([N[..., 0], N[..., 1] * 12, N[..., 2]], -1), 6); c = ramp(y + t * 1.6, [(-90, '#a58a5c'), (-60, '#c8ab74'), (-42, '#dcc28c'), (-30, '#cfae74'), (-18, '#ecd8a6'), (-6, '#f6e7bd'), (4, '#fbefcb'), (12, '#e6cb90'), (24, '#d3b27a'), (36, '#e6cf9c'), (52, '#c2a56f'), (70, '#a9905f'), (90, '#8d7a55')]); save('saturn', c * (1 + .05 * t)[..., None])
    # Halkalar: yatay eksen içten dışa; Cassini boşluğu üçte ikide.
    n = 512; u = np.linspace(0, 1, n); g = np.zeros(n); r = np.random.default_rng(3)
    for k in range(1, 8): g += np.interp(u, np.linspace(0, 1, 3 ** k if k < 6 else 400), r.normal(size=3 ** k if k < 6 else 400)) / (1.5 + k * .4)
    a = np.interp(u, [0, .02, .20, .22, .62, .64, .69, .71, .90, .905, .925, .93, .985, 1], [0, .22, .38, .86, .97, .08, .08, .80, .74, .10, .10, .70, .62, 0]); a = np.clip(a * (1 + .14 * g), 0, 1); c = ramp(u + g * .05, [(0, '#8a7458'), (.2, '#b79c74'), (.4, '#ead6ab'), (.6, '#f6e8c6'), (.72, '#d6bf96'), (1, '#b9a57f')]); im = np.dstack([np.tile(c[None], (4, 1, 1)), np.tile(a[None] * 255, (4, 1))]); Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).save(OUT / 'halka.webp', lossless=True)
def uranus():
    y = np.degrees(LAT); t = fbm(np.stack([N[..., 0], N[..., 1] * 5, N[..., 2]], -1), 5); save('uranus', ramp(y + t * 7, [(-90, '#6fb9c6'), (-40, '#8fd6de'), (0, '#a9e6ea'), (40, '#bdf0f0'), (90, '#e2fcfa')]))
def neptun():
    y = np.degrees(LAT); p = np.stack([N[..., 0] * 1.4, N[..., 1] * 6, N[..., 2] * 1.4], -1); t = fbm(warp(p, .8, .9, 8), 6); c = ramp(y + t * 16, [(-90, '#17328f'), (-45, '#2451c4'), (-15, '#3a74e6'), (10, '#2d60d4'), (35, '#3f80ee'), (60, '#2149b4'), (90, '#15307f')]); d = np.hypot((np.degrees(LON) - 50) / 17, (y + 20) / 8); c = mix(c, (17, 34, 104), step(1.1, .75, d) * .8); q = fbm(np.stack([N[..., 0] * 2.2, N[..., 1] * 26, N[..., 2] * 2.2], -1) + 40, 5); w = step(.42, .85, q + .35 * np.exp(-((y + 30) / 6) ** 2) + .15 * np.exp(-((y - 28) / 7) ** 2)); save('neptun', mix(c, (236, 246, 255), w * .85))
for f in (merkur, venus, dunya, mars, jupiter, saturn, uranus, neptun):
    if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]: f()
