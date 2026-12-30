# "Zorlu parkur" oyununun dev tekerli kamyonetini üretir (src/engine/trial3d.js). Kullanım: python3 tools/liman/yap.py [araba|simge]. Gerekenler: pip install bpy scikit-image scipy pillow
# Araba kodla yontulur (kamyonet.bin); dışarıdan resim, marka ya da model alınmaz. Biçim yazma işi tools/ralli/yap.py içindedir.
import importlib.util, math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'liman'
q = importlib.util.spec_from_file_location('ralli', HERE.parent / 'ralli' / 'yap.py'); R = importlib.util.module_from_spec(q); q.loader.exec_module(R); ell, box, rod, add, cut, both = R.ell, R.box, R.rod, R.add, R.cut, R.both
AXLE = [(-1.42, .78, .62), (1.42, .78, .62)]; LO, HI = (-1.02, 1.02, -2.30), (1.02, 2.95, 2.30)   # z, yarıçap, genişlik; trial.js ile aynı
least = lambda *a: np.minimum.reduce(a)
# ---- x sağ, y yukarı (yerden), ileri -z; birim metre
def body(P):
    Q = both(P); x, y, z = Q[..., 0], Q[..., 1], Q[..., 2]; d = box(Q, (0, 1.62, .10), (.80, .30, 2.02), .10); d = add(d, box(Q, (0, 1.90, -1.28), (.70, .15, .72), .12), .06); d = add(d, box(Q, (.40, 2.03, -1.25), (.17, .06, .62), .06), .06)   # tekne, kaput, kaput kabartıları
    d = add(d, box(Q, (0, 1.92, .08), (.82, .22, .62), .08), .05); d = add(d, box(Q, (.76, 1.93, 1.40), (.09, .17, .72), .05), .04); d = add(d, box(Q, (0, 1.93, 2.06), (.78, .17, .07), .04), .04)   # kapılar, kasa yanları, arka kapak
    for c, r, _ in AXLE:
        a = np.hypot(y - 1.22, z - c); d = cut(d, np.maximum(a - .80, .46 - x), .03); f = np.maximum(np.maximum(np.abs(a - .83) - .05, np.abs(x - .80) - .17), 1.36 - y); d = add(d, f - .02, .03)   # çamurluk ağızları
    d = cut(d, box(Q, (0, 2.12, .10), (.68, .60, .56), .08), .03); d = cut(d, box(Q, (0, 2.10, 1.38), (.66, .34, .60), .05), .02)   # açık kabin, kasa boşluğu
    d = cut(d, box(Q, (0, 1.72, -2.02), (.44, .12, .12), .05), .02)   # ızgara oyuğu
    d = cut(d, np.abs(box(Q, (.82, 1.84, .08), (.07, .24, .48), .06)) - .007, .004)   # kapı çizgisi
    return cut(d, np.maximum(np.abs(np.abs(x) - .64) - .006, np.maximum(1.94 - y, z + .62)), .004)
def trim(P):
    Q = both(P); x, y, z = Q[..., 0], Q[..., 1], Q[..., 2]; d = box(Q, (0, 1.30, 0), (.40, .07, 1.95), .03); d = least(d, box(Q, (0, 1.42, -2.16), (.80, .10, .09), .05), box(Q, (0, 1.44, 2.17), (.76, .09, .07), .04))   # şasi, tamponlar
    d = least(d, rod(Q, (.34, 1.44, -2.22), (.34, 1.86, -2.20), .036), rod(Q, (0, 1.86, -2.20), (.34, 1.86, -2.20), .036), *[box(Q, (0, v, -1.97), (.42, .016, .04), .01) for v in (1.65, 1.72, 1.79)])
    d = least(d, rod(Q, (.70, 2.05, .74), (.60, 2.80, .66), .055), rod(Q, (0, 2.80, .66), (.60, 2.80, .66), .055), rod(Q, (.60, 2.76, .68), (.70, 2.05, 1.62), .045), rod(Q, (0, 2.40, .71), (.65, 2.40, .71), .035), rod(Q, (.72, 2.08, -.48), (.64, 2.50, -.28), .032), rod(Q, (0, 2.50, -.28), (.64, 2.50, -.28), .032))   # takla demiri, ön cam çerçevesi
    d = least(d, add(box(Q, (0, 1.60, .28), (.32, .10, .28), .07), box(Q, (0, 1.90, .56), (.31, .34, .08), .07), .06), *[np.maximum(rod(Q, (.72, 1.60, .92), (.72, 2.62, 1.02), .06), -rod(Q, (.72, 2.5, 1.01), (.72, 2.8, 1.04), .044))])   # koltuk, dik egzozlar
    for c, _, _ in AXLE: d = least(d, rod(Q, (.30, 1.28, c * .55), (.62, .80, c), .04), rod(Q, (.34, 1.50, c * .92), (.52, .84, c), .05))   # salıncak ve amortisör
    return least(d, *[np.maximum(np.hypot(x - v, y - 2.92) - .105, np.abs(z - .62) - .06) - .01 for v in (.18, .50)], rod(Q, (0, 2.84, .66), (.60, 2.84, .66), .02), np.maximum(np.hypot(x - .58, y - 1.72) - .12, np.abs(z + 2.0) - .05) - .01)   # tepe lambaları, far yuvaları
SHRINK = .68   # dosya biçimi en çok 2,04 metre taşır; trial3d.js aynı sayıyla büyütür
def car(): small = lambda f: lambda P: f(P / SHRINK) * SHRINK; R.body, R.trim, R.OUT = small(body), small(trim), OUT; R.car(tuple(v * SHRINK for v in LO), tuple(v * SHRINK for v in HI)); (OUT / 'araba.bin').rename(OUT / 'kamyonet.bin') if (OUT / 'araba.bin').exists() else None
def icon(path):
    """Oyunun simgesi: kırmızı dev tekerli kamyonet ve maskot, önden yandan."""
    import bpy
    from skimage.measure import marching_cubes
    from kit import fresh, sun, render, plain, sphere, camera, mesh
    Y = R.load('yol'); fresh(900, 900, 96, True, .1); Y.heaven(); sun((.35, .75, -.62), 3.6, (1, .90, .76), 4); up = lambda v: np.c_[v[:, 0], v[:, 2], v[:, 1]]
    for f, m in ((body, plain((.80, .02, .03), .28, Coat_Weight=1.)), (trim, plain((.03, .03, .035), .45))):
        step = .014; ax = [np.arange(a, b, step, dtype=np.float32) for a, b in zip(LO, HI)]; D = np.stack([f(np.stack(np.meshgrid([x], ax[1], ax[2], indexing='ij'), -1))[0] for x in ax[0]]); v, F, _, _ = marching_cubes(D, 0, spacing=(step,) * 3); mesh(f.__name__, up(v + LO), F, None, m)
    rub, rim = plain((.012, .012, .014), .8), plain((.95, .62, .02), .28, Coat_Weight=1.)
    for z, r, w in AXLE:
        for s in (1, -1):
            for rr, ww, m in ((r, w, rub), (r * .52, w * 1.03, rim), (r * .42, w * 1.05, rub), (r * .18, w * 1.10, rim)): bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=rr, depth=ww, location=(s * .98, z, r), rotation=(0, math.pi / 2, 0)); o = bpy.context.object; bv = o.modifiers.new('b', 'BEVEL'); bv.width = .09 if m is rub else .01; bv.segments = 4; o.data.shade_smooth(); o.data.materials.append(m)
            for i in range(18): a = i * 2 * math.pi / 18; bpy.ops.mesh.primitive_cube_add(size=1, location=(s * .98, z + math.sin(a) * r, r + math.cos(a) * r), rotation=(-a, 0, 0)); o = bpy.context.object; o.scale = (w * .98, r * .17, r * .13); o.data.materials.append(rub)
            for i in range(6): a = i * 2 * math.pi / 6; bpy.ops.mesh.primitive_cube_add(size=1, location=(s * .98, z + math.sin(a) * r * .3, r + math.cos(a) * r * .3), rotation=(-a, 0, 0)); o = bpy.context.object; o.scale = (w * 1.075, r * .13, r * .48); o.data.materials.append(rim)
    white, dark, teal, glow = plain((.88, .89, .90), .3, Coat_Weight=.5), plain((.01, .01, .02), .1, Coat_Weight=1.), plain((.02, .55, .60), .3), plain((.1, .9, 1), .3, Emission_Color=(.1, .85, 1, 1), Emission_Strength=2.2); lamp = plain((1, .95, .8), .1, Emission_Color=(1, .93, .75, 1), Emission_Strength=1.6)
    h = 2.86; sphere((0, .24, 2.16), .36, white, (1, .8, 1.1)); sphere((0, .10, h), .52, white, (1, .92, .88)); sphere((0, -.13, h - .01), .41, dark, (1, .68, .74)); sphere((0, .10, h + .54), .07, teal)
    for s in (1, -1): sphere((s * .16, -.39, h), .065, glow, (.8, .4, 1.3)); sphere((s * .52, .10, h - .01), .13, teal, (.55, 1, 1)); sphere((s * .58, -2.05, 1.72), .10, lamp, (1, .4, 1))
    camera((6.4, -10.6, 4.4), (0, 0, 1.62), 26); render(path)
if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); name = sys.argv[1] if len(sys.argv) > 1 else None
    if name == 'araba': car()
    elif name == 'simge':
        p = tempfile.mktemp('.png'); icon(p); i = Image.open(p); i = i.crop(i.getbbox()); k = max(i.size); c = Image.new('RGBA', (k, k)); c.paste(i, ((k - i.width) // 2, (k - i.height) // 2)); c.resize((256, 256), Image.LANCZOS).save(OUT.parent / 'sprites' / 'dev-araba.webp', quality=90, method=6); c.save('/tmp/simge23.png')
    else: [subprocess.run([sys.executable, __file__, n], check=True) for n in ('araba', 'simge')]
