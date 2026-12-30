# Yüzen yunus, arkadan. Kuyruğu yukarı aşağı çırpar, dalga gövdede baştan kuyruğa ilerler. Büyüğün burnu uzun, rengi koyudur.
# Kullanım: python3 yunus.py kare-sayısı boy klasör [kareler] [yuru]  |  python3 yunus.py simge çıktı.png
import sys
from pathlib import Path
from kit import *
YOUNG = 'yuru' not in sys.argv
def body(T, G):
    y = np.linspace(-1.15, 1.45, 18); wave = lambda t: G * (.05 * math.sin(T - t * 1.3) + .17 * np.clip(t + .2, 0, 2) ** 1.5 * math.sin(T - t * 1.6))
    r = np.interp(y, [-1.15, -.85, -.45, 0, .5, .9, 1.2, 1.45], [.16, .27, .36, .385, .29, .165, .09, .06]) * (1.08 if YOUNG else 1)
    return y, wave, [(0, t, wave(t)) for t in y], r
def dolphin(ph, G=1.):
    T = ph * 6.28318; y, wave, P, r = body(T, G); skin = painted(.34, sss=.02, bump=.03, scale=30)
    back, side, low = (A([.050, .068, .088]), A([.15, .19, .225]), A([.72, .76, .78])) if YOUNG else (A([.022, .030, .042]), A([.080, .104, .130]), A([.58, .62, .65]))
    def tint(v):   # sırt koyu, yan orta, karın açık: yükseklik o yerdeki kalınlığa oranlanır
        yy = np.clip(v[:, 1], -1.15, 1.45); R = np.interp(yy, y, r); q = (v[:, 2] - np.array([wave(t) for t in yy])) / R + .10 * noise(v, 3); a = np.clip((q - .05) / .45, 0, 1)[:, None]; b = np.clip((q + .62) / .28, 0, 1)[:, None]; return np.clip(low * (1 - b) + (side * (1 - a) + back * a) * b, 0, 1)
    beak = .20 if YOUNG else .34; parts = chain(P, r, (1, 1, 1), k=.07) + [bone((0, -1.10, wave(-1.1) - .06), (0, -1.28 - beak, wave(-1.2) - .10), .11, .055, (1, 1, 1), k=.07)]
    v, f, n = surface(parts, .024); mesh('govde', v, f, tint(v), skin)
    def fin(p, q, s, th, sweep=0):   # kökü p-s, ucu q olan ince yüzgeç, arkaya doğru kıvrılır
        p, q, s = A(p, float), A(q, float), A(s, float); L = []
        for k in np.linspace(0, .97, 24): bend = A([0, sweep * k * k, 0]); L.append(bone(p + (q - p) * k + bend, s + (q - s) * k + bend, th * (1 - k * .8) + .010, th * (1 - k * .85) + .006, (1, 1, 1), k=.03))
        v, f, n = surface(L, .014); mesh('yuzgec', v, f, np.tile(back * 1.05, (len(v), 1)), painted(.55, sss=.02, bump=.03, scale=30))
    z = wave(.1); fin((0, -.12, z + .33), (0, .42, z + .74), (0, .34, z + .29), .045, .12)
    for d in (-1, 1): h = .12 * math.sin(T + 1) * G; fin((d * .30, -.55, wave(-.5) - .14), (d * .92, .06, wave(-.5) - .34 + h), (d * .30, -.24, wave(-.3) - .16), .045, .10)
    e = wave(1.45); tip = e + (wave(1.75) - e) * 1.1 - .16 * math.cos(T - 2.4) * G
    for d in (-1, 1): fin((d * .02, 1.38, e), (d * .62, 1.80, tip), (d * .02, 1.66, e + (tip - e) * .5), .042, .06)
def light(): sky((.62, .85, 1), .75); sun((.15, .35, -1), 4.0, (1, .97, .88), 5); sun((-.3, -.9, -.4), 1.4, (.7, .9, 1), 25); area((0, 5, 2.5), (0, 0, .2), 90, 4, (.9, .97, 1))
def face(T, G):   # yandan ve önden görünüşte gözler ve gülümseyen ağız çizgisi
    y, wave, P, r = body(T, G)
    for d in (-1, 1):
        sphere((d * .232, -1.03, wave(-1.03) - .035), .036, plain((.004, .004, .006), .04)); L = [(d * (.235 - .19 * k ** .8), -1.02 - .46 * k, wave(-1.1) - .125 + .05 * (1 - k) ** 3) for k in np.linspace(0, 1, 12)]
        v, f, n = surface(chain(L, [.008] * 12, (1, 1, 1), k=.004), .006); mesh('agiz', v, f, np.tile([.02, .025, .03], (len(v), 1)), painted(.4))
if __name__ == '__main__' and sys.argv[1] == 'simge':   # python3 yunus.py simge çıktı.png [on]: kart ve menü resmi, 'on' yavrunun önden resmi
    fresh(560, 420, 56); light(); sun((.8, .5, -.5), 2.2, (1, .97, .9), 15); dolphin(.08, .8); face(.08 * 6.28318, .8); camera((-2.6, -5.6, .9) if 'on' in sys.argv else (-5.2, -3.4, 1.0), (0, .12, .02), 33); render(sys.argv[2])
elif __name__ == '__main__':
    n, size, out = int(sys.argv[1]), int(sys.argv[2]), Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True); walk = 'yuru' in sys.argv
    for i in [int(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 and sys.argv[4][0].isdigit() else range(n): fresh(size, size, 40); light(); dolphin(i / n, .75 if walk else 1); camera((0, 5.6, 2.5), (0, .35, -.02), 30); render(str(out / (f'yunus-yuru-{i:02d}.png' if walk else f'yunus-{i:02d}.png')))
