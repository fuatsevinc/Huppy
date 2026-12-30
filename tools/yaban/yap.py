# Oyunun bütün resimlerini üretir, public/yaban içine webp olarak yazar. Kullanım: python3 yap.py [ad ...]
# Sincabın kapakları, yuvası ve sonbahar manzarası ChatGPT'nin çizimidir; bu yüzden kapak, yuva ve uzak-guz yalnızca adı yazılınca üretilir.
# Tilkide de öyle: kapaklar, in, yavru, vaşak, porsuk, kurt ve pati onun çizimidir. Buradaki adları yalnızca yedektir, adı yazılmadan üretilmez.
# Gerekenler: pip install bpy scikit-image scipy pillow
import math, os, random, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageEnhance
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'yaban'
SPRITES = {  # ad: çizilen kare, sitedeki uzun kenar
  'sincap-on': 640, 'sincap-arka': 512, 'tilki': 640, 'sansar': 640, **{f'sahin-{i}': 512 for i in range(4)}, 'pati': 640, 'findik': 256, 'palamut': 256, 'yosun': 256, 'dal': 256, 'yaprak': 256, 'sise': 256, 'teneke': 256, 'kutuk': 768, 'kaya': 512, 'engeldal': 768, 'tumsek': 512,
  'yavru-tilki-on': 640, 'yavru-tilki-arka': 512, 'vasak': 640, 'porsuk': 640, 'kurt': 640, 'dingo': 640, 'tas': 384, **{f'kartal-{i}': 512 for i in range(4)}, 'tilki-pati': 640, 'bogurtlen': 256, 'elma': 256, 'cekirge': 384, 'fare': 384, 'tuy': 256, 'top': 256, 'terlik': 256,
  'yonca': 256, 'havuc': 256, 'kuruot': 256, 'yumak': 256, 'lahana': 640, 'tahta': 640, 'ari': 256, 'ari2': 256, 'et': 320, 'yumurta': 256, **{f'baykus-{i}': 512 for i in range(4)} }
GPT = {'yavru-tilki-on', 'yavru-tilki-arka', 'vasak', 'porsuk', 'kurt', 'tilki-pati', 'tilki', 'sansar', 'gelincik', 'tavsan-pati', 'yavru-tavsan-on', 'yavru-tavsan-arka'}
SCENES = {'yuva': (1280, 960), 'kapak': (1080, 720), 'kapak-kare': (720, 720), 'tilki-yuva': (1280, 854), 'tilki-kapak': (1080, 720), 'tilki-kapak-kare': (720, 720)}   # yalnızca adı yazılınca
def draw(name, path):
    from kit import fresh, golden, camera, render
    import sincap, hayvanlar as h, esya, kapak, tilki, aslan
    if name in SCENES: w = SCENES[name]; fresh(*w, 72); golden()
    else: w = SPRITES[name]; fresh(w, w, 64); golden()
    if name == 'sincap-on': sincap.squirrel(count=130000); camera((.25, -4.6, 1.35), (0, 0, .98), 27)
    elif name == 'sincap-arka': sincap.squirrel(count=110000).place(rot=(0, 0, 3.0)); camera((.2, -5, 1.9), (0, 0, .95), 26)
    elif name == 'tilki': tilki.stand(tilki.FOX_); camera((.4, -5, 1.25), (.12, 0, .86), 26)
    elif name == 'sansar': h.quad(h.MARTEN, 120000); camera((.4, -5, 1.2), (.2, 0, .8), 25)
    elif name == 'yavru-tilki-on': tilki.cub(); camera((.2, -4.4, 1.25), (.08, 0, .78), 24)
    elif name == 'yavru-tilki-arka': tilki.cub().place(rot=(0, 0, 3.0)); camera((.2, -5, 1.9), (0, 0, .75), 24)
    elif name in ('vasak', 'porsuk', 'kurt', 'dingo'): o, s = dict(dingo=(tilki.DINGO, 1.2), vasak=(tilki.LYNX, 1.2), porsuk=(tilki.BADGER, 1.05), kurt=(tilki.WOLF, 1.2))[name]; tilki.stand(o, s=s); camera((.4, -5, 1.25), (.12, 0, .86), 26)
    elif name == 'tilki-pati': esya.foxpaw(); camera((0, -6, .85), (0, 0, .85), 21)
    elif name == 'tilki-yuva': tilki.den()
    elif name[:-1] in ('sahin-', 'kartal-', 'baykus-'): h.bird({'s': h.HAWK, 'k': h.EAGLE, 'b': h.OWL}[name[0]], [.75, .3, -.35, .05][int(name[-1])]).place(rot=(-.75, .2, .06), loc=(0, 0, 1)); camera((0, -5, 1.4), (0, 0, 1.4), 40)
    elif name in ('et', 'yumurta'): dict(et=aslan.meat, yumurta=aslan.egg)[name]()
    elif name == 'pati': esya.paw(); camera((0, -6, .85), (0, 0, .85), 21)
    elif 'kapak' in name: kapak.cover(name)
    else: esya.THINGS[name]()
    render(path)
def crop(src, name, side):
    i = Image.open(src).convert('RGBA'); a = i.getchannel('A').point(lambda v: 255 if v > 8 else 0); i = i.crop(a.getbbox()); k = min(1, side / max(i.size)); i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS); i.save(OUT / f'{name}.webp', quality=86, method=6); return i.size
def swarm(frame):   # arı sürüsü: iki kanat hâlindeki arıdan dizilir
    rng = random.Random(8); bees = [Image.open(OUT / f'{n}.webp').convert('RGBA') for n in ('ari', 'ari2')]; s = Image.new('RGBA', (900, 460)); L = sorted(((rng.uniform(-1, 1), rng.gauss(0, .52), rng.uniform(.45, 1), rng.uniform(-28, 28), rng.random()) for _ in range(42)), key=lambda q: q[2])
    for i, (x, y, k, a, ph) in enumerate(L):
        b = bees[(i + frame) % 2]; w = round(112 * k * k + 24); b = b.resize((w, round(b.height * w / b.width)), Image.LANCZOS).rotate(a + 5 * math.sin(frame * 1.57 + ph * 6), Image.BICUBIC, expand=True); b = b if i % 3 else b.transpose(Image.FLIP_LEFT_RIGHT); X = 450 + max(-1, min(1, x)) * 370 + 9 * math.sin(frame * 1.57 + ph * 6.28); Y = 230 + max(-1, min(1, y)) * 160 + 9 * math.cos(frame * 1.57 + ph * 6.28); s.alpha_composite(b, (max(0, min(900 - b.width, round(X - b.width / 2))), max(0, min(460 - b.height, round(Y - b.height / 2)))))
    s.resize((640, 327), Image.LANCZOS).save(OUT / f'arilar-{frame}.webp', quality=86, method=6)
if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == '--ciz': sys.path.insert(0, str(HERE)); draw(sys.argv[2], sys.argv[3]); sys.exit()
    OUT.mkdir(parents=True, exist_ok=True); T = Path(tempfile.gettempdir()) / 'yaban'; T.mkdir(exist_ok=True); run = lambda *a: subprocess.run([sys.executable, *map(str, a)], check=True, stdout=subprocess.DEVNULL)
    tex = {'kabuk': ('kabuk',), 'zemin-cayir': ('cayir',), 'otlar': ('otlar',), **{f'zemin-{k}': ('zemin', k) for k in ('guz', 'kis', 'bahar')}, **{f'yaprakli-{k}': ('dal', k) for k in ('guz', 'kis', 'bahar')}, **{f'uzak-{k}': ('uzak', k) for k in ('guz', 'firtina', 'kis', 'bahar')}}
    for n in sys.argv[1:] or [*(t for t in tex if t != 'uzak-guz'), *(s for s in SPRITES if s not in GPT)]:
        p = T / f'{n}.png'
        if n in tex: run(HERE / 'doku.py', *tex[n], p)
        else: run(__file__, '--ciz', n, p)
        if n in SPRITES:
            print(n, crop(p, n, SPRITES[n]))
            if n == 'ari2': [swarm(f) for f in range(4)]
            continue
        i = Image.open(p)
        if 'kapak' in n: i = i.convert('RGB').resize((640, 640) if 'kare' in n else (720, 480), Image.LANCZOS); i = ImageEnhance.Color(ImageEnhance.Contrast(i).enhance(1.18)).enhance(1.08); i.save(OUT.parent / 'kapaklar' / f"{'tilkinin' if 'tilki' in n else 'sincabin'}-hikayeleri{'-kare' if 'kare' in n else ''}.webp", quality=84, method=6); print(n, i.size); continue
        if n.startswith('uzak'): w, h = i.size; i = i.convert('RGB').crop((0, 0, w, round(h * .75)))
        elif not n.startswith(('yaprakli', 'otlar')): i = i.convert('RGB')
        i.save(OUT / f'{n}.webp', quality=82, method=6)
        if n == 'kabuk': Image.open(T / 'kabuk-n.png').save(OUT / 'kabuk-n.webp', quality=80, method=6)
        print(n, i.size)
