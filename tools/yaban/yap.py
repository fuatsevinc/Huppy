# Oyunun bütün resimlerini üretir, public/yaban içine webp olarak yazar. Kullanım: python3 yap.py [ad ...]
# Sincabın kapakları, yuvası ve sonbahar manzarası ChatGPT'nin çizimidir; bu yüzden kapak, yuva ve uzak-guz yalnızca adı yazılınca üretilir.
# Gerekenler: pip install bpy scikit-image scipy pillow
import os, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageEnhance
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'yaban'
SPRITES = {  # ad: çizilen kare, sitedeki uzun kenar
  'sincap-on': 640, 'sincap-arka': 512, 'tilki': 640, 'sansar': 640, **{f'sahin-{i}': 512 for i in range(4)}, 'pati': 640, 'findik': 256, 'palamut': 256, 'yosun': 256, 'dal': 256, 'yaprak': 256, 'sise': 256, 'teneke': 256, 'kutuk': 768, 'kaya': 512, 'engeldal': 768, 'tumsek': 512 }
SCENES = {'yuva': (1280, 960), 'kapak': (1080, 720), 'kapak-kare': (720, 720)}
def draw(name, path):
    from kit import fresh, golden, camera, render
    import sincap, hayvanlar as h, esya, kapak
    if name in SCENES: w = SCENES[name]; fresh(*w, 72); golden()
    else: w = SPRITES[name]; fresh(w, w, 64); golden()
    if name == 'sincap-on': sincap.squirrel(count=130000); camera((.25, -4.6, 1.35), (0, 0, .98), 27)
    elif name == 'sincap-arka': sincap.squirrel(count=110000).place(rot=(0, 0, 3.0)); camera((.2, -5, 1.9), (0, 0, .95), 26)
    elif name == 'tilki': h.quad(h.FOX, 120000); camera((.4, -5, 1.2), (.2, 0, .85), 25)
    elif name == 'sansar': h.quad(h.MARTEN, 120000); camera((.4, -5, 1.2), (.2, 0, .8), 25)
    elif name.startswith('sahin'): h.bird(h.HAWK, [.75, .3, -.35, .05][int(name[-1])]).place(rot=(-.75, .2, .06), loc=(0, 0, 1)); camera((0, -5, 1.4), (0, 0, 1.4), 40)
    elif name == 'pati': esya.paw(); camera((0, -6, .85), (0, 0, .85), 21)
    elif name.startswith('kapak'): kapak.cover(name)
    else: esya.THINGS[name]()
    render(path)
def crop(src, name, side):
    i = Image.open(src).convert('RGBA'); a = i.getchannel('A').point(lambda v: 255 if v > 8 else 0); i = i.crop(a.getbbox()); k = min(1, side / max(i.size)); i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS); i.save(OUT / f'{name}.webp', quality=86, method=6); return i.size
if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == '--ciz': sys.path.insert(0, str(HERE)); draw(sys.argv[2], sys.argv[3]); sys.exit()
    OUT.mkdir(parents=True, exist_ok=True); T = Path(tempfile.gettempdir()) / 'yaban'; T.mkdir(exist_ok=True); run = lambda *a: subprocess.run([sys.executable, *map(str, a)], check=True, stdout=subprocess.DEVNULL)
    tex = {'kabuk': ('kabuk',), **{f'zemin-{k}': ('zemin', k) for k in ('guz', 'kis', 'bahar')}, **{f'yaprakli-{k}': ('dal', k) for k in ('guz', 'kis', 'bahar')}, **{f'uzak-{k}': ('uzak', k) for k in ('guz', 'firtina', 'kis', 'bahar')}}
    for n in sys.argv[1:] or [*(t for t in tex if t != 'uzak-guz'), *SPRITES]:
        p = T / f'{n}.png'
        if n in tex: run(HERE / 'doku.py', *tex[n], p)
        else: run(__file__, '--ciz', n, p)
        if n in SPRITES: print(n, crop(p, n, SPRITES[n])); continue
        i = Image.open(p)
        if n.startswith('kapak'): i = i.convert('RGB').resize((640, 640) if 'kare' in n else (720, 480), Image.LANCZOS); i = ImageEnhance.Color(ImageEnhance.Contrast(i).enhance(1.18)).enhance(1.08); i.save(OUT.parent / 'kapaklar' / f'sincabin-hikayeleri{n[5:]}.webp', quality=84, method=6); print(n, i.size); continue
        if n.startswith('uzak'): w, h = i.size; i = i.convert('RGB').crop((0, 0, w, round(h * .75)))
        elif not n.startswith('yaprakli'): i = i.convert('RGB')
        i.save(OUT / f'{n}.webp', quality=82, method=6)
        if n == 'kabuk': Image.open(T / 'kabuk-n.png').save(OUT / 'kabuk-n.webp', quality=80, method=6)
        print(n, i.size)
