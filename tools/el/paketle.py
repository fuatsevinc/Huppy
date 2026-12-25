"""yap.py çıktısını siteye koyar: public/el/ içine resimler ve ağ, src/engine/el-data.js içine oyunun kuralları için maske ve yerler.
Kullanım: python paketle.py çıktı_klasörü ağ_klasörü"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion, distance_transform_edt, label
SRC, NET = sys.argv[1:3]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); OUT = os.path.join(ROOT, 'public/el'); os.makedirs(OUT, exist_ok=True); SIDE = 2048; STEP = .02; data = {}
for name in ('avuc', 'tirnak', 'iz'):
    j = json.load(open(f'{NET}/{name}.json')); win = j['win']; A = None
    for tag in ('temiz', 'kirli'):
        im = Image.open(f'{SRC}/{name}-{tag}.png').convert('RGBA'); k = min(1, SIDE / max(im.size)); size = [round(v * k) for v in im.size]
        a = np.asarray(im).astype('f4')
        if A is None:
            L, n = label(a[..., 3] > 8); keep = L == np.bincount(L.ravel())[1:].argmax() + 1; A = np.where(keep, a[..., 3], 0)
        # Kenar dışına en yakın deri rengi yayılır, kesik kenarda koyu çizgi kalmaz.
        i = distance_transform_edt(A < 250, return_distances=False, return_indices=True); rgb = a[..., :3][i[0], i[1]]
        out = Image.fromarray(np.dstack([rgb, A]).round().clip(0, 255).astype('u1')).resize(size, Image.LANCZOS)
        if tag == 'kirli': out = out.convert('RGB')
        out.save(f'{OUT}/{name}-{tag}.webp', quality=92, method=6, exact=True, alpha_quality=90)
    Image.open(f'{SRC}/{name}-yuzey.png').resize([v // 2 for v in size], Image.LANCZOS).save(f'{OUT}/{name}-yuzey.webp', quality=84, method=6)
    # Ağ: 16 bit tam sayılar. Baş: tepe ve üçgen sayısı; sonra konum (1/16000), yön (1/100), köşeler.
    p, n, t = np.array(j['pos']), np.array(j['nor']), np.array(j['idx']); open(f'{OUT}/{name}.bin', 'wb').write(np.array([len(p) // 3, len(t)], '<u4').tobytes() + (p * 16000).round().astype('<i2').tobytes() + (n * 100).round().astype('<i2').tobytes() + t.astype('<u2').tobytes())
    w, h = round((win[1] - win[0]) / STEP), round((win[3] - win[2]) / STEP); m = np.asarray(Image.fromarray(A.astype('u1')).resize((w, h), Image.BOX)) > 127
    bits = ''.join('1' if b else '0' for b in m.ravel()); bits += '0' * (-len(bits) % 4); mask = ''.join(f'{int(bits[i:i+4], 2):x}' for i in range(0, len(bits), 4))
    data[name] = dict(win=win, w=w, h=h, mask=mask, spots=j['spots'], tips=[j['joints'][f'{f}-4'] for f in range(1, 6)])
open(os.path.join(ROOT, 'src/engine/el-data.js'), 'w').write('// tools/el/paketle.py yazar, elle değiştirme. mask: elin olduğu yerler, 0,02 aralıklı satırlar, dört nokta bir onaltılık basamak.\nexport const STEP = ' + str(STEP).lstrip('0') + ';\nexport const EL = ' + json.dumps(data, separators=(',', ':')) + ';\n')
os.system(f'ls -la {OUT}; wc -c {ROOT}/src/engine/el-data.js')
