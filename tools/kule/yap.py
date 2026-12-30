# "Varil kulesi" oyununun resimlerini üretir: sarkan sarmaşık, eğrelti otu, iri yapraklı bitki ve oyunun simgesi. Kullanım: python3 tools/kule/yap.py [ad ...]. Gerekenler: pip install bpy scikit-image scipy pillow
# Hepsi kodla kurulur ve Cycles ile çizilir. -y kameraya bakar, z yukarıdır. Kule, şelale ve variller oyunun kendi kodundadır (src/engine/barrel3d.js); kaya dokusu public/sarmal'dandır.
import importlib.util, math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'kule'
sys.path[:0] = [str(HERE.parent / 'yaban'), str(HERE.parent / 'dag')]
CARDS = {'sarmasik': 640, 'egrelti': 560, 'yaprakli': 600}
def load(n): s = importlib.util.spec_from_file_location('yap_' + n, HERE.parent / n / 'yap.py'); m = importlib.util.module_from_spec(s); sys.modules['yap_' + n] = m; s.loader.exec_module(m); return m

def vines():
    """Kayadan sarkan sarmaşık: iplerin iki yanında kalp biçimli yapraklar."""
    from kit import hairs, painted
    C = load('cit'); R = np.random.default_rng(4); P, D, U, L, K = [], [], [], [], []; S = []
    for k in range(34):
        x = R.normal(0, .42); y = R.uniform(-.12, .12); long = R.uniform(.7, 2.5) * (1 - .35 * min(1, abs(x))); t = np.linspace(0, 1, 24); q = np.c_[x + .07 * np.sin(t * 7 + k) + .10 * t * R.normal(), y + .04 * np.cos(t * 5 + k), 2.5 - long * t]; S.append(q); n = int(long * 34); i = R.integers(0, 24, n); s = R.choice([-1, 1], n); P.append(q[i]); D.append(np.c_[s * R.uniform(.4, 1, n), R.uniform(-.7, .1, n), R.uniform(-1, -.1, n)]); U.append(np.c_[R.normal(0, .3, n), -np.ones(n), R.uniform(.2, .8, n)]); L.append(R.uniform(.07, .15, n)); K.append(R.normal(.35, .25, n) + .1 * y)
    k = np.clip(np.concatenate(K), 0, 1)[:, None]; n = len(k); C.leaves(np.concatenate(P), np.concatenate(D), np.concatenate(U), np.concatenate(L), (np.array([.022, .085, .014]) * (1 - k) + np.array([.15, .28, .03]) * k) * R.uniform(.7, 1.3, (n, 1)), wide=.40); hairs(np.array(S), np.tile((.10, .09, .035), (34, 1)), np.full(34, .010), painted(.7), .5)
    # Tepedeki sık küme ipin başını gizler.
    n = 1500; q = np.c_[R.normal(0, .42, n), R.normal(-.05, .10, n), 2.45 + R.normal(0, .10, n)]; h = np.clip(R.normal(.4, .3, n), 0, 1)[:, None]; C.leaves(q, np.c_[R.normal(0, .8, n), -np.abs(R.normal(0, .6, n)), R.normal(-.2, .6, n)], np.c_[R.normal(0, .4, n), -np.ones(n) * .7, np.ones(n)], R.uniform(.08, .16, n), np.array([.03, .11, .015]) * (1 - h) + np.array([.18, .31, .03]) * h, wide=.38)
def fern():
    C = load('cit'); R = np.random.default_rng(9); P, D, U, L, K = [], [], [], [], []
    for k in range(26):
        a = k * 2.39996; up = R.uniform(.55, 1.25); long = R.uniform(.8, 1.25); out = np.array([math.cos(a), math.sin(a) * .7, 0]); s = np.linspace(0, 1, 44); q = out * (long * s * math.cos(up))[:, None] + np.array([0, 0, 1.]) * (long * (math.sin(up) * s * 1.1 - .55 * s ** 2.4))[:, None]; T = np.gradient(q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; side = np.cross(T, [0, 0, 1.]); side /= np.linalg.norm(side, axis=1)[:, None] + 1e-9; nor = np.cross(side, T); f = np.arange(4, 44)
        for e in (1, -1): P.append(q[f]); D.append(side[f] * e + T[f] * .45); U.append(nor[f]); L.append(.21 * np.sin(np.pi * np.clip(s[f] * .85 + .13, 0, 1)) ** .8); K.append(np.clip(.25 + .5 * s[f] + R.normal(0, .1), 0, 1))
    k = np.concatenate(K)[:, None]; C.leaves(np.concatenate(P), np.concatenate(D), np.concatenate(U), np.concatenate(L), np.array([.03, .12, .012]) * (1 - k) + np.array([.17, .33, .035]) * k, wide=.13, curl=.12)
def broad():
    C = load('cit'); R = np.random.default_rng(2); n = 34; a = np.arange(n) * 2.39996; up = np.linspace(1.35, .15, n) + R.normal(0, .08, n); D = np.c_[np.cos(a) * np.cos(up), np.sin(a) * np.cos(up) * .8 - .12, np.sin(up)]; P = np.c_[R.normal(0, .06, (n, 2)), .05 + .35 * np.sin(up)]; U = np.c_[-D[:, 0] * .8, -D[:, 1] * .8 - .5, np.ones(n)]; k = np.linspace(.9, .1, n)[:, None]; C.leaves(P, D, U, R.uniform(.62, .95, n), (np.array([.018, .085, .02]) * (1 - k) + np.array([.10, .27, .035]) * k), wide=.24, curl=.42)

def icon(path):
    import bpy
    from kit import fresh, sun, sky, area, camera, render, plain, sphere
    fresh(900, 900, 96, True, .1); sky((.55, .72, 1), .9); sun((.55, .62, -.55), 3.6, (1, .90, .74), 3); area((2, -8, 4), (0, 0, 0), 160, 6, (.9, .94, 1))
    white, dark, teal, glow, navy = plain((.88, .89, .90), .3, Coat_Weight=.5), plain((.01, .01, .02), .1, Coat_Weight=1.), plain((.01, .36, .40), .3), plain((.1, .9, 1), .3, Emission_Color=(.1, .85, 1, 1), Emission_Strength=1.4), plain((.03, .025, .13), .4); wood = [plain((.42 * k, .19 * k, .055 * k), .5) for k in (.85, 1., 1.2)]; iron = plain((.10, .11, .13), .35, Metallic=.8)
    # Yan yatmış varil: on sekiz bombeli tahta, üç demir çember.
    import bmesh
    N, W, R = 18, .92, .86; f = lambda u: R * (1 - .17 * u * u)
    for k in range(N):
        bm = bmesh.new(); rows = []
        for i in range(13):
            u = i / 6 - 1; rows.append([bm.verts.new((u * W, -math.sin(a) * f(u) * q, math.cos(a) * f(u) * q - .72)) for a, q in [((k + v) / N * 2 * math.pi, q) for q in (1, .86) for v in (.03, .35, .65, .97)]])
        for A, B in zip(rows, rows[1:]):
            for j in range(3): bm.faces.new((A[j], A[j + 1], B[j + 1], B[j])); bm.faces.new((A[j + 4], B[j + 4], B[j + 5], A[j + 5]))
            bm.faces.new((A[0], B[0], B[4], A[4])); bm.faces.new((A[3], A[7], B[7], B[3]))
        for r in (rows[0], rows[-1]): 
            for j in range(3): bm.faces.new((r[j], r[j + 1], r[j + 5], r[j + 4]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('tahta'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('tahta', me); bpy.context.collection.objects.link(o); me.materials.append(wood[k * 7 % 3])
    for x in (-.78, -.42, .42, .78): bpy.ops.mesh.primitive_torus_add(major_radius=f(x / W) + .005, minor_radius=.055, major_segments=80, location=(x, 0, -.72), rotation=(0, math.pi / 2, 0)); o = bpy.context.object; o.scale = (1, 1, 1.4); o.data.materials.append(iron); bpy.ops.object.shade_smooth()
    for s in (-1, 1): bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.68, depth=.05, location=(s * .84, 0, -.72), rotation=(0, math.pi / 2, 0)); bpy.context.object.data.materials.append(wood[0])
    def rod(a, b, r, m):
        from mathutils import Vector
        a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=r, depth=(b - a).length, location=(a + b) / 2); o = bpy.context.object; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); bpy.ops.object.shade_smooth()
    # Üstünden atlayan robot.
    sphere((0, 0, .78), .36, white, (1.05, .85, 1.1)); sphere((0, 0, .50), .29, navy, (1, .85, .6)); sphere((0, 0, 1.50), .56, white, (1, .92, .88)); sphere((0, -.24, 1.49), .44, dark, (1, .66, .74)); sphere((0, 0, 2.08), .08, teal)
    for s in (1, -1): sphere((s * .16, -.54, 1.53), .07, glow, (.85, .4, 1.3)); sphere((s * .56, 0, 1.49), .13, teal, (.55, 1, 1)); rod((s * .32, 0, .95), (s * .82, -.12, 1.30), .09, white); sphere((s * .88, -.13, 1.36), .14, teal); rod((s * .15, 0, .45), (s * .42, -.25, .30), .11, white); rod((s * .42, -.25, .30), (s * .34, .1, .06), .10, white); sphere((s * .34, .05, .05), .16, teal, (1, 1.3, .8))
    camera((-3.6, -11.5, 2.6), (0, 0, .28), 19.5); render(path)

def draw(name, path):
    if name == 'simge': return icon(path)
    import bpy
    from kit import fresh, sun, render, sky
    load('dag'); fresh(900, 1100 if name == 'sarmasik' else 760, 64, True, .25); sky((.50, .70, .90), .95); sun((.50, .62, -.58), 4.2, (1, .93, .80), 2); {'sarmasik': vines, 'egrelti': fern, 'yaprakli': broad}[name]()
    wide, mid = (3.5, 1.3) if name == 'sarmasik' else (2.5, .55); c = bpy.data.cameras.new('k'); c.type = 'ORTHO'; c.ortho_scale = wide; o = bpy.data.objects.new('k', c); bpy.context.collection.objects.link(o); o.location = (0, -20, mid); o.rotation_euler = (math.pi / 2, 0, 0); bpy.context.scene.camera = o; render(path)
if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == '--ciz': draw(sys.argv[2], sys.argv[3]); sys.exit()
    OUT.mkdir(parents=True, exist_ok=True); T = Path(tempfile.gettempdir()) / 'kule'; T.mkdir(exist_ok=True)
    for n in sys.argv[1:] or [*CARDS, 'simge']:
        p = T / f'{n}.png'; subprocess.run([sys.executable, __file__, '--ciz', n, str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox())
        if n == 'simge': k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); k.resize((512, 512), Image.LANCZOS).save(OUT.parent / 'sprites' / 'varil.webp', quality=86, method=6)
        else: k = min(1, CARDS[n] / max(i.size)); i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS).save(OUT / f'{n}.webp', quality=84, method=6)
        print(n, i.size)
