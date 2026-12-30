# Penguenin yeri: rüzgârın dalgalandırdığı kar, arada mavi buz. Kenarları birbirine uyan döşeme. Kullanım: python3 zemin_buz.py çıktı.webp
import sys
import numpy as np
from PIL import Image
N = 1024; r = np.random.default_rng(12); fx, fy = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N)
def field(lo, hi, ax=1., ay=1., p=1.6):   # döngülü gürültü: belli sıklıklar, istenirse bir yöne uzamış
    k = np.hypot(fx * ax, fy * ay); a = np.where((k > lo) & (k < hi), 1 / np.maximum(k, 1) ** p, 0); f = np.fft.ifft2(np.fft.fft2(r.normal(0, 1, (N, N))) * a).real; return f / f.std()
drift = field(2, 60, .35, 1.2, 1.5); grain = field(60, 420, 1, 1, .3); wide = field(1, 9, 1, 1, 1.2)
h = drift * 1.0 + grain * .05; gy = np.roll(h, -2, 0) - np.roll(h, 2, 0); gx = np.roll(h, -2, 1) - np.roll(h, 2, 1); lit = np.clip(.5 + gx * 1.5 + gy * 2.6, 0, 1)[..., None]
snow = np.array([.60, .70, .83]) * (1 - lit) + np.array([.97, .975, .98]) * lit; ice = np.clip((wide + drift * .35 - .95) * 2.2, 0, 1)[..., None]
vein = np.abs(field(3, 40, 1, 1, 1.9)); crack = np.exp(-(vein / .035) ** 2)[..., None]; deep = np.array([.36, .62, .78]) * (1 + .10 * field(4, 50)[..., None]) * (1 - crack * .0) + crack * .28
c = snow * (1 - ice * .8) + deep * ice * .8; c += grain[..., None] * .018; c += (r.random((N, N, 1)) > .9985) * .12; Image.fromarray((np.clip(c, 0, 1) * 255).astype('uint8')).save(sys.argv[1], quality=84, method=6)
