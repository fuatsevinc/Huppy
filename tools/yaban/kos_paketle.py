# kos.py'nin kareleri tek dosyaya dizilir (4 × 3). Bütün kareler aynı yerden kırpılır, alt kenar yerdir. Kullanım: python3 kos_paketle.py [--son] klasör ad ...  (--son: kavuşma sahnesi, 8 yürüme karesi, 4 × 2)
import sys
from pathlib import Path
from PIL import Image, ImageEnhance
def deepen(i):   # oyunun sisi ve parıltısı rengi soldurur, burada koyulaştırılır
    a = i.getchannel('A'); c = i.convert('RGB').point([round(255 * (v / 255) ** 1.32) for v in range(256)] * 3); c = ImageEnhance.Color(c).enhance(1.28); c.putalpha(a); return c
SON = '--son' in sys.argv; ARG = [a for a in sys.argv[1:] if a != '--son']; COLS, ROWS = (4, 2) if SON else (4, 3); PRE = 'son' if SON else 'kos'
OUT = Path(__file__).parents[2] / 'public' / 'yaban'; H = 360 if SON else 300
for name in ARG[1:]:
    F = [Image.open(f).convert('RGBA') for f in (sorted(Path(ARG[0]).glob(f'{name}-yuru-*.png')) if SON else sorted(Path(ARG[0]).glob(f'{name}-*.png')))]; assert len(F) == COLS * ROWS, (name, len(F)); B = [f.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox() for f in F]
    c = F[0].width / 2; half = max(max(c - b[0], b[2] - c) for b in B) + 3; box = (round(c - half), min(b[1] for b in B) - 3, round(c + half), max(b[3] for b in B) + 1); w = round((box[2] - box[0]) * H / (box[3] - box[1])); s = Image.new('RGBA', (w * COLS, H * ROWS))
    for i, f in enumerate(F): s.paste(f.crop(box).resize((w, H), Image.LANCZOS), (i % COLS * w, i // COLS * H))
    s = deepen(s); a = s.getchannel('A'); s = ImageEnhance.Color(s.convert('RGB')).enhance(.80 if name == 'karinca' else 1); s.putalpha(a)   # karıncanın kırmızısı fazla parlamasın
    if SON and name == 'ari': a = s.getchannel('A'); r, g, b = s.convert('RGB').split(); s = Image.merge('RGB', (r.point([min(255, round(v * 1.45)) for v in range(256)]), g.point([min(255, round(v * 1.10)) for v in range(256)]), b.point([round(v * .58) for v in range(256)]))); s.putalpha(a)   # kovanın bal rengi ışığı
    s.save(OUT / f'{PRE}-{name}.webp', quality=84, method=6); print(name, s.size, (OUT / f'{PRE}-{name}.webp').stat().st_size)
