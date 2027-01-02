"""Meyve kes'in kıyı ve yıldızlı gece manzaraları.

ChatGPT'nin kıyı ve vaha resimlerinin üst yanı kesilir; gece için vaha karartılır, gökyüzüne yıldız ve ay konur.
Kullanım: python3 tools/meyve/manzara.py <kaynak klasör> public/fon   (kaynak: kiyi.webp, kiyi-dik.webp, vaha.webp, vaha-dik.webp)
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC, OUT = sys.argv[1:3]
WAYS = {'yatay': ('', (1560, 878), (1600, 900)), 'dikey': ('-dik', (900, 1600), (900, 1600))}


def crop(name, way):
    end, box, size = WAYS[way]
    i = Image.open(f'{SRC}/{name}{end}.webp').convert('RGB')
    x = (i.width - box[0]) // 2 if name == 'kiyi' or way == 'dikey' else 0
    return i.crop((x, 0, x + box[0], box[1])).resize(size, Image.LANCZOS)


def night(i, way):
    a = np.asarray(i).astype(float) / 255
    sky = np.clip((a[..., 2] - a[..., 0] - .02) * 4, 0, 1)            # mavi yerler gökyüzü ve su
    h = np.linspace(0, 1, a.shape[0])[:, None]
    lum = a @ [.3, .59, .11]
    ground = np.stack([lum * .20, lum * .25, lum * .52], -1) * (1.25 - .45 * h[..., None])
    top = np.array([.035, .05, .20]); low = np.array([.20, .20, .50]); edge = .30 if way == 'yatay' else .34
    k = np.clip(h / edge, 0, 1)[..., None]
    heaven = (top * (1 - k) + low * k) * np.ones_like(a) + (lum[..., None] - .7) * .12
    horizon = np.clip((edge - h) * 40, 0, 1)
    mix = (sky * horizon)[..., None]
    out = ground * (1 - mix) + heaven * mix
    img = Image.fromarray((np.clip(out, 0, 1) * 255).astype('uint8'))
    rng = np.random.default_rng(7)
    glow = Image.new('RGB', i.size); d = ImageDraw.Draw(glow)
    W, H = i.size
    for _ in range(420):
        x, y = rng.random() * W, rng.random() ** 1.3 * H * edge * .95
        if mix[int(y), int(x), 0] < .8:
            continue
        r = .6 + rng.random() ** 4 * 2.2; v = int(120 + rng.random() * 135)
        d.ellipse((x - r, y - r, x + r, y + r), fill=(v, v, 255))
    mx, my, r = W * .70, H * edge * .42, min(W, H) * .052
    halo = Image.new('RGB', i.size); ImageDraw.Draw(halo).ellipse((mx - r * 2.4, my - r * 2.4, mx + r * 2.4, my + r * 2.4), fill=(120, 130, 190))
    halo = halo.filter(ImageFilter.GaussianBlur(r * 1.3))
    ImageDraw.Draw(glow).ellipse((mx - r, my - r, mx + r, my + r), fill=(255, 248, 222))
    for dx, dy, q in ((-.35, -.2, .22), (.3, .28, .17), (.1, -.5, .12), (-.2, .45, .14), (.5, -.15, .1)):
        ImageDraw.Draw(glow).ellipse((mx + (dx - q) * r, my + (dy - q) * r, mx + (dx + q) * r, my + (dy + q) * r), fill=(226, 218, 196))
    glow = glow.filter(ImageFilter.GaussianBlur(.7))
    b = np.asarray(img).astype(int) + np.asarray(halo).astype(int) * mix.clip(.0, 1)
    b = np.maximum(b, np.asarray(glow).astype(int))
    return Image.fromarray(b.clip(0, 255).astype('uint8'))


for way in WAYS:
    crop('kiyi', way).save(f'{OUT}/meyve-kiyi-{way}.webp', quality=80, method=6)
    night(crop('vaha', way), way).save(f'{OUT}/meyve-gece-{way}.webp', quality=80, method=6)
