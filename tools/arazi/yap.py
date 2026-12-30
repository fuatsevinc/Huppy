# "Tepe arabası" oyununun arazi arabasını üretir (src/engine/climber3d.js). Kullanım: python3 tools/arazi/yap.py [araba|simge]. Gerekenler: pip install bpy scikit-image scipy pillow
# Araba kodla yontulur (araba.bin); dışarıdan resim, marka ya da model alınmaz. Biçim yazma işi tools/ralli/yap.py içindedir.
import importlib.util, math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'arazi'
q = importlib.util.spec_from_file_location('ralli', HERE.parent / 'ralli' / 'yap.py'); R = importlib.util.module_from_spec(q); q.loader.exec_module(R); ell, box, rod, add, cut, both = R.ell, R.box, R.rod, R.add, R.cut, R.both
AXLE = [(-1.12, .5, .36), (1.12, .5, .36)]   # z, yarıçap, genişlik; climber3d.js içindeki tekerleklerle aynı
least = lambda *a: np.minimum.reduce(a)
# ---- x sağ, y yukarı (yerden), ileri -z; birim metre
def body(P):
    Q = both(P); tub = box(Q, (0, .98, .42), (.70, .27, 1.16), .07); hood = box(Q, (0, 1.10, -1.06), (.55, .20, .66), .09); hood = add(hood, ell(Q, (0, 1.27, -1.0), (.30, .09, .60)), .05); d = add(tub, hood, .05); d = add(d, box(Q, (0, .92, -1.0), (.44, .20, .62), .06), .04)
    d = add(d, box(Q, (0, 1.27, -.60), (.66, .08, .12), .05), .05)   # ön cam altı
    d = add(d, box(Q, (.58, 1.22, 1.22), (.12, .12, .36), .05), .04)   # arka yan paneller
    d = cut(d, box(Q, (0, 1.32, .30), (.60, .46, .74), .06), .03); d = cut(d, box(Q, (0, 1.38, 1.22), (.46, .24, .30), .05), .02)   # içi boş
    d = cut(d, np.maximum(rod(Q, (.4, 1.30, .22), (1.2, 1.30, .22), .30), -1 - 0 * Q[..., 0]), .03)   # yan giriş oyuğu
    for z, r, _ in AXLE: d = cut(d, np.maximum(np.hypot(Q[..., 1] - .60, Q[..., 2] - z) - .60, .50 - Q[..., 0]), .02)
    for y in (.98, 1.07, 1.16): d = cut(d, box(Q, (0, y, -1.75), (.30, .022, .08), .012), .012)   # yatay ızgara
    d = cut(d, np.abs(box(Q, (.72, .98, .22), (.06, .20, .34), .05)) - .007, .004)   # kapı çizgisi
    d = cut(d, np.maximum(np.abs(np.abs(Q[..., 0]) - .50) - .006, np.maximum(1.20 - Q[..., 1], Q[..., 2] + .72)), .004); return d
def trim(P):
    Q = both(P); y, z, x = Q[..., 1], Q[..., 2], Q[..., 0]; d = box(Q, (0, .72, .05), (.46, .05, 1.55), .03)
    for c, _, _ in AXLE: r = np.hypot(y - .60, z - c); f = np.maximum(np.maximum(np.abs(r - .645) - .035, np.abs(x - .73) - .20), .66 - y); d = least(d, f - .012)   # çamurluk
    d = least(d, box(Q, (0, .74, -1.80), (.70, .075, .07), .04), box(Q, (0, .74, 1.70), (.66, .07, .06), .04), rod(Q, (.30, .76, -1.83), (.30, 1.02, -1.86), .032), rod(Q, (0, 1.02, -1.86), (.30, 1.02, -1.86), .032))
    d = least(d, rod(Q, (.80, .62, -.40), (.80, .62, .46), .045), rod(Q, (.80, .62, -.34), (.55, .74, -.34), .03), rod(Q, (.80, .62, .40), (.55, .74, .40), .03))   # basamak
    d = least(d, rod(Q, (.60, 1.12, .92), (.50, 1.86, .80), .042), rod(Q, (0, 1.86, .80), (.50, 1.86, .80), .042), rod(Q, (.50, 1.80, .82), (.56, 1.24, 1.44), .034), rod(Q, (.62, 1.30, -.56), (.54, 1.72, -.36), .028), rod(Q, (0, 1.72, -.36), (.54, 1.72, -.36), .028))
    d = least(d, add(box(Q, (0, .92, .42), (.30, .10, .26), .07), box(Q, (0, 1.16, .68), (.29, .30, .08), .07), .06))   # koltuk
    d = least(d, np.maximum(rod(Q, (.22, .66, 1.5), (.22, .66, 1.84), .05), -rod(Q, (.22, .66, 1.75), (.22, .66, 2), .034)), rod(P, (.60, 1.28, -.72), (.60, 1.78, -.58), .036), box(P, (.60, 1.80, -.60), (.05, .05, .07), .03))   # egzoz ve hava borusu
    return least(d, np.maximum(np.hypot(x - .40, y - 1.10) - .115, np.abs(z + 1.72) - .05) - .01)
def car(): R.body, R.trim, R.OUT = body, trim, OUT; R.car((-1.02, .52, -1.94), (1.02, 1.95, 1.90))
def icon(path):
    """Oyunun simgesi: turuncu arazi arabası ve maskot, önden yandan."""
    import bpy
    from skimage.measure import marching_cubes
    from kit import fresh, sun, render, plain, sphere, camera, mesh
    Y = R.load('yol'); fresh(900, 900, 96, True, .1); Y.heaven(); sun((.35, .75, -.62), 3.6, (1, .90, .76), 4); up = lambda v: np.c_[v[:, 0], v[:, 2], v[:, 1]]
    for f, m in ((body, plain((.86, .20, .012), .3, Coat_Weight=1.)), (trim, plain((.03, .03, .035), .45))):
        lo, hi, step = (-1.02, .52, -1.94), (1.02, 1.95, 1.90), .012; ax = [np.arange(a, b, step, dtype=np.float32) for a, b in zip(lo, hi)]; D = np.stack([f(np.stack(np.meshgrid([x], ax[1], ax[2], indexing='ij'), -1))[0] for x in ax[0]]); v, F, _, _ = marching_cubes(D, 0, spacing=(step,) * 3); mesh(f.__name__, up(v + lo), F, None, m)
    rub, rim = plain((.012, .012, .014), .8), plain((.75, .78, .82), .22, Metallic=1.)
    for z, r, w in AXLE:
        for s in (1, -1):
            for rr, ww, m in ((r, w, rub), (r * .56, w * 1.03, rim), (r * .46, w * 1.05, rub), (r * .18, w * 1.10, rim)): bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=rr, depth=ww, location=(s * .76, z, r), rotation=(0, math.pi / 2, 0)); o = bpy.context.object; bv = o.modifiers.new('b', 'BEVEL'); bv.width = .05 if m is rub else .01; bv.segments = 4; o.data.shade_smooth(); o.data.materials.append(m)
            for i in range(22): a = i * 2 * math.pi / 22; bpy.ops.mesh.primitive_cube_add(size=1, location=(s * .76, z + math.sin(a) * r, r + math.cos(a) * r), rotation=(-a, 0, 0)); o = bpy.context.object; o.scale = (w * .98, r * .15, r * .10); o.data.materials.append(rub)
            for i in range(6): a = i * 2 * math.pi / 6; bpy.ops.mesh.primitive_cube_add(size=1, location=(s * .76, z + math.sin(a) * r * .3, r + math.cos(a) * r * .3), rotation=(-a, 0, 0)); o = bpy.context.object; o.scale = (w * 1.075, r * .12, r * .52); o.data.materials.append(rim)
    white, dark, teal, glow = plain((.88, .89, .90), .3, Coat_Weight=.5), plain((.01, .01, .02), .1, Coat_Weight=1.), plain((.02, .55, .60), .3), plain((.1, .9, 1), .3, Emission_Color=(.1, .85, 1, 1), Emission_Strength=2.2)
    h = 2.02; sphere((0, .36, 1.38), .31, white, (1, .8, 1.1)); sphere((0, .22, h), .44, white, (1, .92, .88)); sphere((0, .03, h - .01), .345, dark, (1, .68, .74)); sphere((0, .22, h + .46), .06, teal)
    for s in (1, -1): sphere((s * .135, -.19, h), .055, glow, (.8, .4, 1.3)); sphere((s * .44, .22, h - .01), .11, teal, (.55, 1, 1)); sphere((s * .40, -1.77, 1.10), .095, plain((1, .95, .8), .1, Emission_Color=(1, .93, .75, 1), Emission_Strength=1.5), (1, .4, 1))
    camera((4.6, -8.0, 3.6), (0, 0, 1.12), 28); render(path)
if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); name = sys.argv[1] if len(sys.argv) > 1 else None
    if name == 'araba': car()
    elif name == 'simge':
        p = tempfile.mktemp('.png'); icon(p); i = Image.open(p); i = i.crop(i.getbbox()); k = max(i.size); c = Image.new('RGBA', (k, k)); c.paste(i, ((k - i.width) // 2, (k - i.height) // 2)); c.resize((256, 256), Image.LANCZOS).save(OUT.parent / 'sprites' / 'arazi-arabasi.webp', quality=90, method=6)
    else: [subprocess.run([sys.executable, __file__, n], check=True) for n in ('araba', 'simge')]
