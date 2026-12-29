# Oyunun indirdiği iki resmi hazırlar: public/doga/kis-yan.webp (3 çam, 2 kaya, saydam) ve kis-dag.webp (gökyüzü, dağlar, orman).
# kaynak/ klasöründekileri ChatGPT çizdi (PR 369), üçüncü çam kis.py çıktısıdır.
# Kullanım: python tools/doga/paket.py <resimlerin klasörü>
import sys
import numpy as np
from PIL import Image
D, O = sys.argv[1], 'public/doga/'
a = Image.new('RGBA', (2048, 1024))
def put(name, x, y, w, h, D='tools/doga/kaynak', ext='webp'):   # resim kutuya sığdırılır, dibi kutunun dibine oturur
    p = Image.open(f'{D}/{name}.{ext}').convert('RGBA'); p = p.crop(p.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); k = min(w / p.width, h / p.height); p = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
    at = (x + (w - p.width) // 2, y + h - p.height); a.paste(p, at); print(name, [*at, *p.size])
for i, (n, *o) in enumerate([('cam-1',), ('cam-2',), ('cam-1', D, 'png')]): put(n, 8 + i * 480, 8, 464, 1008, *o)
for i in range(2): put(f'kaya-{i + 1}', 1448, 8 + i * 512, 592, 496)
# Saydam yerlerin rengi koyu yeşile çekilir, kenarda beyaz hale kalmaz.
A = np.array(a).astype(float); m = A[..., 3:] / 255; edge = np.where(np.arange(2048)[None, :, None] < 1440, [28, 42, 44], [150, 160, 180]); A[..., :3] = np.where(m > .02, A[..., :3], edge); Image.fromarray(A.astype('uint8')).save(O + 'kis-yan.webp', quality=82, alpha_quality=80, method=6, exact=True)
# Uzak manzara: ChatGPT'nin orman resminin üst bölümü (gök, dağlar, orman).
Image.open('tools/doga/kaynak/orman.webp').convert('RGB').crop((0, 0, 2048, 660)).save(O + 'kis-dag.webp', quality=84, method=6)
