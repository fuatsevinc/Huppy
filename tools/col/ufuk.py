# Robot Konvoyu'nun çöl dünyasının ufku: kumullar, kayalıklar ve sabah göğü. Bütünüyle hesapla çizilir, hazır resim kullanılmaz.
# Kullanım: python3 tools/col/ufuk.py  (numpy ve pillow ister)  ->  public/col/ufuk.webp, 2048x660
import numpy as np
from PIL import Image
import sys
W, H, SS = (2048, 660, 2) if len(sys.argv) < 2 else (1024, 330, 1)   # "deneme" yazılırsa küçük ve hızlı
w, h = W * SS, H * SS
rng = np.random.default_rng(7)
G = rng.random((512, 512)).astype(np.float32)

def noise(x, y):
    i, j = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64); a, b = (x - i).astype(np.float32), (y - j).astype(np.float32); a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b); i, j = i & 511, j & 511; k, l = (i + 1) & 511, (j + 1) & 511
    return (G[j, i] * (1 - a) + G[j, k] * a) * (1 - b) + (G[l, i] * (1 - a) + G[l, k] * a) * b
def fbm(x, y, n=5, r=.5):
    s, a, t = 0, 1, 0
    for o in range(n): s = s + a * noise(x * 2 ** o + o * 17.3, y * 2 ** o + o * 9.1); t += a; a *= r
    return s / t
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

# Kayalıklar: x, z, yarı en, yarı boy, yükseklik
MESA = [(-1500, 5200, 620, 420, 560), (-420, 6900, 380, 300, 640), (260, 7600, 190, 200, 760), (1500, 5600, 820, 460, 620), (2750, 6600, 420, 400, 700), (-3050, 6400, 760, 500, 480), (720, 9200, 900, 500, 520), (3900, 7600, 700, 500, 520), (-2300, 8800, 500, 400, 640)]
def dunes(x, z):
    # Yelin biriktirdiği sırt: bir yanı yatık, öteki yanı dik.
    bend = 90 * fbm(x / 900, z / 700, 3); s = 0
    for lam, amp, rot, k in ((620, 58, .45, 0), (270, 20, .15, 5)):
        u = (x * np.sin(rot) + z * np.cos(rot) + bend * (2.4 if k == 0 else 1.1) + 160 * noise(x / 480 + k, z / 1100)) / lam; f = u - np.floor(u); ridge = np.where(f < .72, smooth(0, .74, f), smooth(1., .70, f)); s = s + amp * ridge * (.35 + .9 * noise(x / 760 + k * 3, z / 620 + k))
    return s
def rock(x, z):
    t = 0
    for (cx, cz, rx, rz, top) in MESA:
        e = np.sqrt(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2) + .52 * (fbm(x / 330 + cx, z / 330, 5) - .5) + .10 * (noise(x / 46, z / 46) - .5)
        cliff = smooth(1.0, .95, e) * .34 + smooth(.91, .86, e) * .27 + smooth(.80, .74, e) * .19 + smooth(1.9, .98, e) ** 1.7 * .28; t = np.maximum(t, top * cliff + (e < .9) * 14 * fbm(x / 60, z / 60, 3))
    return t
def land(x, z): return dunes(x, z) * smooth(6400, 4200, z) + rock(x, z) + 26 * fbm(x / 1500, z / 1500, 3)

CAM, F, HOR = 128., w * .78, int(h * .53)
T = np.geomspace(120, 16000, 2000 if SS > 1 else 900).astype(np.float32); X = (np.arange(w) - w / 2 + .5) / F
SUN = np.array([-.84, .30, .18]); SUN /= np.linalg.norm(SUN)
img = np.zeros((h, w, 3), np.float32); dist = np.full((h, w), np.inf, np.float32)
ys = np.arange(h); slope = (HOR - ys) / F
for a in range(0, w, 256):
    xs = X[a:a + 256][:, None] * T[None]; zs = np.broadcast_to(T[None], xs.shape); y = land(xs, zs); p = np.maximum.accumulate((y - CAM) / T[None], axis=1)
    for c in range(xs.shape[0]): k = np.searchsorted(p[c], slope); ok = k < len(T); dist[ok, a + c] = T[k[ok]]
hit = np.isfinite(dist); Y, C = np.nonzero(hit); z = dist[hit]; x = X[C] * z; y = land(x, z); e = np.maximum(1.5, z * .0012)
n = np.stack([land(x - e, z) - land(x + e, z), 2 * e, land(x, z - e) - land(x, z + e)], 1); r_ = rock(x, z); isr = smooth(26, 70, r_); n[:, 1] *= 1; n /= np.linalg.norm(n, axis=1, keepdims=True)
# Kumda yelin çizdiği ince dalgalar
rip = np.sin((z * .9 + x * .5 + 30 * noise(x / 70, z / 70)) / 5.5) * smooth(1500, 200, z) * (1 - isr); n[:, 2] += rip * .10; n[:, 0] += rip * .05; n /= np.linalg.norm(n, axis=1, keepdims=True)
shade = np.ones_like(z)
for s in np.geomspace(14, 2600, 34): q = land(x + SUN[0] * s, z + SUN[2] * s) - (y + SUN[1] * s); shade = np.minimum(shade, 1 - smooth(-.01 * s - 1, .035 * s + 2, q))
lam = np.clip(n @ SUN, 0, 1) * shade
sand = np.array([.86, .56, .30]) * (.92 + .16 * fbm(x / 120, z / 120, 3))[:, None]
lay = smooth(.25, .75, fbm(y / 21 + 1.2 * noise(x / 500, z / 500), y * 0 + 3.5, 3)); rocks = np.array([.66, .29, .15]) * (.58 + .78 * lay)[:, None] * (.86 + .28 * fbm(x / 34, y / 90, 4))[:, None]; rocks = rocks * (1 - .25 * smooth(.5, .7, noise(x / 24 + z / 31, y / 260)))[:, None]
steep = smooth(.90, .70, n[:, 1]); m = (isr * (.35 + .65 * steep))[:, None]; col = sand * (1 - m) + rocks * m
sky_ = np.array([.42, .58, .86]) * (.55 + .45 * n[:, 1])[:, None]; bounce = np.array([.95, .55, .30]) * .16 * np.clip(.6 - n[:, 1], 0, 1)[:, None]
lit = col * (lam[:, None] * np.array([1.95, 1.50, 1.02]) + sky_ * .50 + bounce)
vx = X[C] / np.sqrt(1 + X[C] ** 2); near = np.clip((vx * SUN[0] * 1.5 + .35), 0, 1)[:, None]
air = np.array([.80, .68, .66]) * (1 - near) + np.array([1.0, .80, .58]) * near; fog = (1 - np.exp(-(z / 8800) ** 1.35))[:, None]; low = (np.exp(-np.clip(y - 20, 0, None) / 130) * smooth(2600, 5200, z) * .42)[:, None]; fog = fog + (1 - fog) * low
img[hit] = lit * (1 - fog) + air * fog
# Gök: yerde sıcak, yukarıda mavi; güneş solda alçakta; ince tüy bulutlar
py, px = np.nonzero(~hit); up = (HOR - py) / h; vx = (px - w / 2) / w; sx, sy = -.40, .115
d = np.hypot((vx - sx) * 1.0, (up - sy) * h / w); g = np.array([.15, .42, .80]) * 1.0; mid = np.array([.52, .74, .92]); hot = np.array([1.0, .83, .62]); k = np.clip(up / .53, 0, 1)
c = hot + (mid - hot) * smooth(0, .34, k)[:, None]; c = c + (g - c) * smooth(.25, 1.05, k)[:, None]; c = c + (np.array([1., .78, .48]) - c) * (np.exp(-d * 6.5) * .75)[:, None]
q = 1 / (up + .10); cl = fbm(vx * q * 3.2 + 4, q * 2.1, 6, .55); veil = smooth(.50, .78, cl) * smooth(.03, .16, up) * (.35 + .65 * fbm(vx * q * 12, q * 2.6, 4)); c = c + (np.array([1.0, .95, .90]) - c) * (veil * .62)[:, None]
c = c + np.array([1.0, .86, .60]) * (np.exp(-(d / .030) ** 2) * .55)[:, None]; c = c + (np.array([1., .98, .88]) - c) * smooth(.0125, .0105, d)[:, None]; img[~hit] = c
img = np.clip(img, 0, None); img = img / (1 + np.clip(img - .8, 0, None) * .55); img = np.clip(img, 0, 1) ** (1 / 1.12)
out = (img.reshape(H, SS, W, SS, 3).mean((1, 3)) * 255 + .5).astype(np.uint8); Image.fromarray(out).save("public/col/ufuk.webp" if SS > 1 else "/tmp/kd.png", quality=86, method=6)
