# Ördeğin gölü ve yüzen ördek. Kullanım: python3 ordek.py gol|yuz çıktı
import sys
def lake(out):   # kırışan su: döngülü dalgalar, tepelerinde göğün rengi. Kenarları birbirine uyar.
    import numpy as np
    from PIL import Image
    N = 1024; r = np.random.default_rng(5); y, x = np.mgrid[0:N, 0:N] / N * 2 * np.pi; h = np.zeros((N, N))
    for _ in range(110): kx, ky = int(r.integers(-9, 10)), int(r.integers(3, 34)); h += np.sin(kx * x + ky * y + r.uniform(0, 6.28) + .9 * np.sin(x * int(r.integers(1, 4)) + y * int(r.integers(1, 3)) + r.uniform(0, 6))) / (np.hypot(kx * 1.4, ky) ** 1.05)
    g = np.roll(h, -1, 0) - np.roll(h, 1, 0); g /= g.std(); k = np.clip(.5 + g * .30, 0, 1)[..., None]; hi = np.clip((g - 1.55) * 1.3, 0, 1)[..., None]
    c = np.array([.030, .165, .235]) * (1 - k) + np.array([.22, .50, .60]) * k; c = c + (np.array([.90, .95, .96]) - c) * hi * .75; Image.fromarray((np.clip(c, 0, 1) * 255).astype('uint8')).save(out, quality=84, method=6)
def swim(out):   # gövdesi suda, kuyruğu kalkık: ayaklar görünmez, dipte köpüklü iz
    import kos
    from kit import fresh, camera, render, sphere, plain
    import numpy as np
    from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
    def deepen(i): a = i.getchannel('A'); c = ImageEnhance.Color(i.convert('RGB').point([round(255 * (v / 255) ** 1.32) for v in range(256)] * 3)).enhance(1.28); c.putalpha(a); return c   # kos_paketle.py'deki gibi
    fresh(720, 720, 56); kos.light(); r = kos.Runner(dict(kos.KINDS['ordek'], gait=0)); r.frame(0.); camera((0, 5.2, 2.05), (0, .1, .56), 20); render('/tmp/yuz.png')
    i = deepen(Image.open('/tmp/yuz.png').convert('RGBA')); a = np.array(i.getchannel('A')); ys = np.where((a > 40).sum(1) > 150)[0]; line = int(ys.max()) - 26; xs = np.where(a[line] > 40)[0]; cx = (xs.min() + xs.max()) / 2; w = xs.max() - xs.min()
    yy, xx = np.mgrid[0:720, 0:720]; edge = line + 16 * np.sqrt(np.clip(1 - ((xx - cx) / (w * .62)) ** 2, 0, 1)); m = np.clip((edge - yy) / 3, 0, 1); i.putalpha(Image.fromarray((a * m).astype('uint8')))
    f = Image.new('RGBA', (720, 720)); d = ImageDraw.Draw(f)
    for k, (rx, ry, al, wd) in enumerate(((.62, 24, 190, 7), (.80, 36, 110, 5), (1.0, 50, 60, 4))): d.arc((cx - w * rx, line - ry * .8, cx + w * rx, line + ry * 1.2), 5, 175, (226, 242, 246, al), wd)
    f = f.filter(ImageFilter.GaussianBlur(2)); f.alpha_composite(i); b = f.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); half = max(cx - b[0], b[2] - cx); f = f.crop((round(cx - half), b[1], round(cx + half), b[3])); f.thumbnail((420, 420), Image.LANCZOS); f.save(out, quality=86, method=6); print(f.size)
if __name__ == '__main__': dict(gol=lake, yuz=swim)[sys.argv[1]](sys.argv[2])
