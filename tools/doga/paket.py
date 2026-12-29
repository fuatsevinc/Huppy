# kis.py çıktısını oyunun indirdiği iki resme toplar: public/doga/kis-yan.webp (3 çam, 2 kaya, saydam) ve kis-dag.webp (gökyüzü, dağlar, orman).
# Kullanım: python tools/doga/paket.py <resimlerin klasörü>
import sys
import numpy as np
from PIL import Image
D, O = sys.argv[1], 'public/doga/'
a = Image.new('RGBA', (2048, 1024))
def put(name, x, y, w, h):   # resim kutuya sığdırılır, dibi kutunun dibine oturur
    p = Image.open(f'{D}/{name}.png').convert('RGBA'); p = p.crop(p.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); k = min(w / p.width, h / p.height); p = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
    at = (x + (w - p.width) // 2, y + h - p.height); a.paste(p, at); print(name, [*at, *p.size])
for i in range(3): put(f'cam-{i}', 8 + i * 480, 8, 464, 1008)
for i in range(2): put(f'kaya-{i}', 1448, 8 + i * 512, 592, 496)
# Saydam yerlerin rengi koyu yeşile çekilir, kenarda beyaz hale kalmaz.
A = np.array(a).astype(float); m = A[..., 3:] / 255; edge = np.where(np.arange(2048)[None, :, None] < 1440, [28, 42, 44], [150, 160, 180]); A[..., :3] = np.where(m > .02, A[..., :3], edge); Image.fromarray(A.astype('uint8')).save(O + 'kis-yan.webp', quality=82, alpha_quality=80, method=6, exact=True)
# Gökyüzü: ufka doğru açılan mavi, güneş soldan; ince, yayvan bulutlar.
d = Image.open(f'{D}/dag.png').convert('RGBA'); W, H = d.size; R = np.random.default_rng(3)
def noise(sx, sy):
    n = R.random((max(2, H // sy) + 2, max(2, W // sx) + 2)); return np.array(Image.fromarray((n * 255).astype('uint8')).resize((W, H), Image.BICUBIC)).astype(float) / 255
f = sum(noise(520 >> i, 150 >> i) * .5 ** i for i in range(5)) / 1.94; y = np.linspace(0, 1, H)[:, None]; cl = np.clip((f - .50) * 4.2, 0, 1) ** 1.3 * np.clip(1.15 - y * 1.4, 0, 1)
t = np.clip(y / .55, 0, 1) ** .8; sky = np.array([74, 134, 214])[None, None] * (1 - t[..., None]) + np.array([206, 226, 244])[None, None] * t[..., None]; X = np.linspace(0, 1, W)[None, :]; glow = np.exp(-((X + .05) / .45) ** 2) * (.25 + .5 * y); sky = sky + (np.array([255, 240, 214]) - sky) * glow[..., None]
lit = np.clip(.5 + (f - np.roll(f, 14, 0)) * 7, 0, 1)[..., None]; cloud = np.array([222, 230, 242]) * (1 - lit) + np.array([255, 252, 246]) * lit; sky = sky * (1 - cl[..., None] * .85) + cloud * cl[..., None] * .85
B = np.array(d).astype(float); k = B[..., 3:] / 255; out = Image.fromarray((B[..., :3] * k + sky * (1 - k)).clip(0, 255).astype('uint8')); out.save(O + 'kis-dag.webp', quality=80, method=6)
