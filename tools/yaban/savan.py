# Savananın yer, ot, akasya ve kaya resimleri: çayır ve orman resimlerinden kuru sarıya boyanır. Kullanım: python3 savan.py
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
P = Path(__file__).parents[2] / 'public' / 'yaban'; A = np.array
def load(n): return np.asarray(Image.open(P / f'{n}.webp').convert('RGBA')).astype(np.float32) / 255
def save(a, n): Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(P / f'{n}.webp', quality=86, method=6)
def lum(a): return a[..., :3] @ A([.3, .55, .15])
def ramp(l, stops): xs = [s[0] for s in stops]; return np.stack([np.interp(l, xs, [s[1][k] for s in stops]) for k in range(3)], -1)
STRAW = [(0, (.10, .055, .02)), (.2, (.42, .26, .09)), (.45, (.76, .54, .22)), (.8, (.97, .84, .52)), (1, (1, .94, .72))]
OLIVE = [(0, (.03, .04, .012)), (.2, (.20, .23, .06)), (.45, (.42, .43, .13)), (1, (.80, .76, .34))]
g = load('zemin-cayir')[..., :3]; l = lum(g); flower = l > np.percentile(l, 97); base = A(Image.fromarray((l * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(9))) / 255; mask = np.asarray(Image.fromarray((flower * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(3))) / 255.
l = l * (1 - mask) + (base * .55 + np.roll(l, 97, 1) * .45).clip(0, .4) * mask; l = (l - l.mean()) * 1.1 + .30; n = 1024; y, x = np.mgrid[0:n, 0:n] / n * 2 * np.pi
soil = np.clip(.5 + .5 * (np.sin(2 * x + 1.5 * np.sin(3 * y)) * np.sin(3 * y + np.sin(2 * x)) + .4 * np.sin(5 * x + 2 * np.sin(4 * y))), 0, 1)[..., None]; c = ramp(l, STRAW); c = c * (1 - soil * .5) + ramp(l, [(0, (.14, .07, .035)), (.4, (.62, .38, .20)), (1, (.9, .66, .42))]) * soil * .5; save(c, 'zemin-savan')
o = load('otlar'); h = 512; cell = lambda i, j: o[j * h:j * h + h, i * h:i * h + h]; tall, low = cell(1, 0), cell(0, 1)   # çiçekli kümelerin yerine de ot konur
def dry(a, st, f): b = a.copy(); b[..., :3] = ramp(np.clip(lum(a) * f, 0, 1), st) * (a[..., 3:] > 0); return b
top = np.concatenate([dry(tall[:, ::-1], STRAW, .95), dry(tall, STRAW, 1.12)], 1); bot = np.concatenate([dry(low, STRAW, 1.05), dry(low[:, ::-1], OLIVE, 1.1)], 1); save(np.concatenate([top, bot]), 'otlar-savan')
q = Image.fromarray((load('yaprakli-bahar') * 255).astype(np.uint8)); rng = np.random.default_rng(4); out = Image.new('RGBA', (1024, 1024))   # akasya: küçük yapraklı, yassı küme
for k in range(4):
    c = Image.new('RGBA', (h, h)); src = [q.crop((i * h, j * h, i * h + h, j * h + int(h * .84))) for i in (0, 1) for j in (0, 1)]
    for m in range(26):
        u, v = rng.uniform(-1, 1), rng.uniform(-1, 1); s = src[m % 4].resize((int(150 * rng.uniform(.8, 1.2)), 118), Image.LANCZOS).rotate(rng.uniform(-50, 50), Image.BICUBIC, expand=True); X, Y = int(h / 2 + u * 165 - s.width / 2), int(h / 2 + v * 95 * (1 - .5 * u * u) - s.height / 2); c.alpha_composite(s, (max(0, X), max(0, Y)))
    out.paste(c, (k % 2 * h, k // 2 * h))
a = np.asarray(out).astype(np.float32) / 255; save(dry(a, OLIVE, 1.15), 'yaprakli-savan')
r = load('kaya'); green = np.clip((r[..., 1] - r[..., 0] * .93) * 9, 0, 1) * np.clip((r[..., 1] - r[..., 2]) * 4, 0, 1); r[..., :3] = r[..., :3] * (1 - green[..., None]) + ramp(np.clip(lum(r) * 1.1, 0, 1), STRAW) * green[..., None]; r[..., :3] *= A([1.06, .95, .82]); save(r, 'kaya-savan')
