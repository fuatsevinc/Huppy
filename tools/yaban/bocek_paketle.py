# bocek.py'nin çıktılarını oyuna koyar: kırpar, küçültür, mantar ve mor çiçek sıralarını dizer. Kullanım: python3 bocek_paketle.py klasör
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance
G = Path(sys.argv[1]); PUB = Path(__file__).parents[2] / 'public'; Y = PUB / 'yaban'
def load(n, k=1.25):
    i = Image.open(G / n).convert('RGBA'); a = i.getchannel('A'); c = i.convert('RGB').point([round(255 * (v / 255) ** k) for v in range(256)] * 3); c = ImageEnhance.Color(c).enhance(1.2); c.putalpha(a); return c.crop(a.point(lambda v: 255 if v > 10 else 0).getbbox())
def save(i, n, h, q=86, at=Y): i = i.copy(); i.thumbnail((h, h), Image.LANCZOS); i.save(at / f'{n}.webp', quality=q, method=6); print(n, i.size, (at / f'{n}.webp').stat().st_size)
for a in ('karinca', 'ari'): on = load(f'{a}-on.png', 1.12); save(on, f'yavru-{a}-on', 640); save(on, f'yaban-{a}', 360, at=PUB / 'sprites'); save(load(f'{a}-arka.png'), f'yavru-{a}-arka', 512)
save(load('bocek-on.png', 1.05), 'bocek', 480); save(load('esekarisi-on.png', 1.15), 'esekarisi', 480)
for n, h in (('papatya', 230), ('mor', 230), ('polen', 200), ('tohum', 210)): save(load(f'{n}.png'), n, h)
save(load('halka.png'), 'cicek-halka', 480)
def row(pics, W, H, stem=None):
    s = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(s)
    if stem: [d.line([(x + w // 2, y + h // 2), (x + w // 2 + dx, H)], fill=stem, width=9) for p, x, y, w, h, dx in pics]
    for p, x, y, w, h, dx in pics: q = p.resize((w, h), Image.LANCZOS); s.alpha_composite(q, (x, y))
    return s
m = Image.open(Y / 'mantar.webp').convert('RGBA'); r = m.width / m.height; H = 300; P = []
for x, h in ((0, 235), (130, 296), (290, 215), (410, 280), (545, 230)): P.append((m, x, H - h, round(h * r), h, 0))
save(row(P, max(p[1] + p[3] for p in P), H), 'mantarlar', 640)
f = load('mor.png'); P = [(f, x, y, z, z, dx) for x, y, z, dx in ((30, 60, 150, 8), (150, 0, 170, -6), (300, 50, 160, 5), (430, 6, 165, -4), (560, 66, 145, 6))]; s = row(P, 735, 330, (64, 112, 38, 255)); o = Image.open(Y / 'otlar.webp').convert('RGBA').crop((40, 780, 480, 1010)); w0, h0 = o.size; al = o.getchannel('A'); px = al.load(); g = s.copy()   # dipteki ot, çayırdaki otlardan
for j in range(h0):
    for i in range(w0): k = max(0, 1 - ((i / w0 - .5) / .5) ** 2) * min(1, (h0 - j) / (h0 * (.10 + .16 * abs(i / w0 - .5) + .05 * ((i * 7) % 5) / 5))); v = px[i, j]; px[i, j] = round(max(0, v - 60) / 195 * 255 * min(1, k * 1.3))   # kenarları ve dibi yumuşar
o = ImageEnhance.Brightness(o.convert('RGB')).enhance(.72); o.putalpha(al)
for x, w, h in ((-70, 330, 150), (60, 300, 140), (170, 340, 165), (320, 330, 150), (480, 330, 160)): q = Image.new('RGBA', s.size); q.paste(o.resize((w, h), Image.LANCZOS), (x, 330 - h)); g.alpha_composite(q)
save(g, 'mor-sira', 640)
