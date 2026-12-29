# kos.py'nin kareleri tek dosyaya dizilir (4 × 3). Bütün kareler aynı yerden kırpılır, alt kenar yerdir. Kullanım: python3 kos_paketle.py klasör ad ...
import sys
from pathlib import Path
from PIL import Image, ImageEnhance
def deepen(i):   # oyunun sisi ve parıltısı rengi soldurur, burada koyulaştırılır
    a = i.getchannel('A'); c = i.convert('RGB').point([round(255 * (v / 255) ** 1.32) for v in range(256)] * 3); c = ImageEnhance.Color(c).enhance(1.28); c.putalpha(a); return c
OUT = Path(__file__).parents[2] / 'public' / 'yaban'; H = 300
for name in sys.argv[2:]:
    F = [Image.open(f).convert('RGBA') for f in sorted(Path(sys.argv[1]).glob(f'{name}-*.png'))]; assert len(F) == 12, (name, len(F)); B = [f.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox() for f in F]
    c = F[0].width / 2; half = max(max(c - b[0], b[2] - c) for b in B) + 3; box = (round(c - half), min(b[1] for b in B) - 3, round(c + half), max(b[3] for b in B) + 1); w = round((box[2] - box[0]) * H / (box[3] - box[1])); s = Image.new('RGBA', (w * 4, H * 3))
    for i, f in enumerate(F): s.paste(f.crop(box).resize((w, H), Image.LANCZOS), (i % 4 * w, i // 4 * H))
    s = deepen(s); s.save(OUT / f'kos-{name}.webp', quality=84, method=6); print(name, s.size, (OUT / f'kos-{name}.webp').stat().st_size)
