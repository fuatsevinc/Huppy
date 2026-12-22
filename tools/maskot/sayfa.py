# Maskotun bütün hallerini tek sayfada gösterir: python3 sayfa.py <png klasörü> <çıktı.png> <yazı tipi> ad=Başlık ...
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, out, font, *items = sys.argv[1:]; C, S = 6, 560; R = -(-len(items)//C); W, H = C*S + 160, R*(S + 90) + 330
im = Image.new('RGB', (W, H), '#5b28b8'); g = Image.new('L', (64, 64)); g.putdata([max(0, 255 - int(((x-32)**2 + (y-24)**2)**.5*7)) for y in range(64) for x in range(64)]); im.paste('#8f5bf0', (0, 0), g.resize((W, H), Image.BICUBIC)); d = ImageDraw.Draw(im); F = lambda z: ImageFont.truetype(font, z)
d.text((W/2, 150), 'Huppio maskotu', font=F(130), fill='#ffd02e', stroke_width=12, stroke_fill='#25104f', anchor='mm')
for i, it in enumerate(items):
    n, t = it.split('=', 1); x, y = 80 + i % C*S, 270 + i//C*(S + 90); d.rounded_rectangle((x+14, y+10, x+S-14, y+S+66), 46, fill='#7a49dc'); p = Image.open(f'{src}/{n}.png').resize((S-30, S-30), Image.LANCZOS); im.paste(p, (x+15, y+8), p); d.text((x+S/2, y+S+16), t, font=F(42), fill='white', stroke_width=5, stroke_fill='#25104f', anchor='mm')
im.save(out)
