# Bahçe labirentinin resimlerini üretir (src/engine/hedge3d.js). Kullanım: python3 tools/cit/yap.py [ad ...]. Gerekenler: pip install bpy scikit-image scipy pillow
# Hepsi kodla yontulur ve Cycles ile çizilir; dışarıdan resim ya da model alınmaz. cit, yol ve cimen kenarları birbirini tutan döşemelerdir, tepeden bakılır.
# dal: dört ayrı dal ucu (2 x 2). cicek: papatya, gelincik, menekşe, gül (2 x 2). bulut-dost: labirentteki yuvarlak bulut.
import importlib.util, math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'cit'
sys.path[:0] = [str(HERE.parent / 'yaban')]
SIZE = {'cit': (1024, 768), 'yol': (1024, 1024), 'cimen': (1024, 768), 'dal': (1024, 1024), 'cicek': (512, 256), 'bulut-dost': (760, 512)}   # çizilen boy, saklanan boy

def leaves(P, D, U, L, C, name='yaprak', wide=.30, curl=.25):
    """Yapraklar: P sapın yeri, D ucun yönü, U yüzünün baktığı yön, L boy, C renk. Her yaprak ortası çukur, ucu kıvrık bir oval."""
    from kit import mesh, mat
    n = len(P); D = D / np.linalg.norm(D, axis=1)[:, None]; S = np.cross(D, U); S /= np.linalg.norm(S, axis=1)[:, None] + 1e-9; N = np.cross(S, D); t = np.linspace(0, 1, 7); w = np.sin(np.pi * t ** .8) ** .75 * wide; v = []
    for k in (-1, 0, 1): v.append(P[:, None] + L[:, None, None] * (D[:, None] * t[None, :, None] + S[:, None] * (k * w)[None, :, None] + N[:, None] * (-curl * t ** 2 + abs(k) * w * .38)[None, :, None]))
    V = np.concatenate(v, 1).reshape(-1, 3); f = np.array([[r * 7 + i, r * 7 + i + 1, r * 7 + i + 8, r * 7 + i + 7] for r in range(2) for i in range(6)]); F = (f[None] + 21 * np.arange(n)[:, None, None]).reshape(-1, 4)
    vein = np.tile(np.r_[np.ones(7), np.full(7, 1.35), np.ones(7)], n)[:, None]; col = np.repeat(C, 21, 0) * vein
    def M(N_, L_):
        o = N_.new('ShaderNodeBsdfPrincipled'); a = N_.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; L_.new(a.outputs['Color'], o.inputs['Base Color']); o.inputs['Roughness'].default_value = .36; T = N_.new('ShaderNodeBsdfTranslucent'); g = N_.new('ShaderNodeMixRGB'); g.blend_type = 'MULTIPLY'; g.inputs[0].default_value = 1; g.inputs[2].default_value = (1.5, 1.7, .5, 1); L_.new(a.outputs['Color'], g.inputs[1]); L_.new(g.outputs[0], T.inputs[0]); x = N_.new('ShaderNodeMixShader'); x.inputs[0].default_value = .28; L_.new(o.outputs[0], x.inputs[1]); L_.new(T.outputs[0], x.inputs[2]); return x.outputs[0]
    return mesh(name, V, F, col.clip(0, 1), mat(name, M))
def green(R, n, new=.35):
    """Koyu, parlak şimşir yeşili; bir kısmı taze sürgün."""
    k = np.clip(R.normal(new, .28, n), 0, 1)[:, None]; return (np.array([.030, .095, .014]) * (1 - k) + np.array([.17, .30, .030]) * k) * R.uniform(.7, 1.3, (n, 1))
def wrap(P):
    """Döşeme: -1..1 karesindeki her nokta komşu karelere de konur; kenara uzak kopyalar atılır."""
    s = [(x, y) for x in (-2, 0, 2) for y in (-2, 0, 2)]; out = [], []
    for x, y in s: q = P[:, :2] + [x, y]; i = np.flatnonzero((np.abs(q) < 1.35).all(1)); out[0].append(i); out[1].append(np.tile([x, y, 0.], (len(i), 1)))
    return np.concatenate(out[0]), np.concatenate(out[1])
def above(res):
    import bpy
    c = bpy.data.cameras.new('k'); c.type = 'ORTHO'; c.ortho_scale = 2; o = bpy.data.objects.new('k', c); bpy.context.collection.objects.link(o); o.location = (0, 0, 9); bpy.context.scene.camera = o
def floor(col, z=0):
    import bpy
    from kit import plain
    bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, z)); bpy.context.object.data.materials.append(plain(col, .95))

def draw(name, path):
    from kit import fresh, sun, sky, area, camera, render, hairs, painted, mesh, mat
    R = np.random.default_rng(7); W = SIZE[name][0]
    if name == 'cit':
        fresh(W, W, 80, False, .35); sky((.80, .90, 1), 1.0); sun((.42, .38, -1), 2.2, (1, .92, .78), 8); above(W); floor((.010, .020, .005), -.55)
        n = 5200; P = np.c_[R.uniform(-1, 1, (n, 2)), -.42 * R.random(n) ** 1.6]; D = R.normal(0, 1, (n, 3)); D[:, 2] = np.abs(D[:, 2]) * .55 + .10; U = np.array([0, 0, 1.]) + R.normal(0, .55, (n, 3)); L = R.uniform(.10, .165, n); C = green(R, n) * (1 + 1.1 * P[:, 2:]); i, o = wrap(P); leaves(P[i] + o, D[i], U[i], L[i], C[i])
    elif name == 'cimen':
        fresh(W, W, 64, False, .35); sky((.80, .90, 1), 1.0); sun((.42, .38, -1), 2.4, (1, .92, .78), 6); above(W); floor((.035, .06, .012), 0)
        n = 60000; P = np.c_[R.uniform(-1, 1, (n, 2)), np.zeros(n)]; w = np.pi; g = .5 + .25 * np.sin(P[:, 0] * w * 2 + 1) * np.cos(P[:, 1] * w) + .25 * np.sin(P[:, 1] * w * 3 + P[:, 0] * w); d = np.c_[R.normal(.25, .55, n), R.normal(.1, .55, n), np.ones(n)]; L = R.uniform(.05, .13, n); t = np.linspace(0, 1, 5)[None, :, None]; Q = P[:, None] + L[:, None, None] * (d[:, None] * [1, 1, 0] * t ** 1.7 + np.array([0, 0, 1.]) * t * (1 - .3 * t)); k = np.clip(g + R.normal(0, .25, n), 0, 1)[:, None]; C = (np.array([.05, .13, .014]) * (1 - k) + np.array([.17, .28, .04]) * k) * R.uniform(.7, 1.3, (n, 1)); i, o = wrap(P); hairs(Q[i] + o[:, None], C[i], np.full(len(i), .0052), painted(.5), .2)
    elif name == 'yol':
        # Kum rengi çakıl: iri taşların arası ince taşla dolar. Güneş yandan gelir ki taşların biçimi seçilsin.
        import bpy
        fresh(W, W, 64, False, .30); sky((.72, .82, 1), .62); sun((.55, .42, -.72), 3.2, (1, .88, .70), 3); above(W); floor((.20, .155, .105), -.03)
        ico = []
        for q in range(9):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1); o = bpy.context.object; v = np.array([x.co for x in o.data.vertices]); f = np.array([list(p.vertices) for p in o.data.polygons]); r = 1 + .16 * np.sin(v @ R.normal(0, 1.7, 3) + q) + .10 * np.sin(v @ R.normal(0, 3, 3)); ico.append((v * r[:, None], f)); bpy.data.objects.remove(o)
        V, F, C, base = [], [], [], 0; pal = np.array([[.52, .42, .30], [.60, .52, .41], [.42, .33, .24], [.66, .60, .52], [.46, .40, .36], [.55, .40, .27]])
        for n, lo, hi, z in ((5200, .012, .022, -.012), (1500, .024, .040, -.004), (330, .040, .062, .004)):
            P = np.c_[R.uniform(-1, 1, (n, 2)), np.full(n, z)]; S = R.uniform(lo, hi, n); A = R.uniform(0, 6.3, n); K = R.integers(9, size=n); c = pal[R.integers(6, size=n)] * R.uniform(.72, 1.18, (n, 1)); sq = R.uniform(.65, 1.2, n); i, o = wrap(P)
            for j, q in zip(i, o): v, f = ico[K[j]]; ca, sa = math.cos(A[j]), math.sin(A[j]); u = v * [S[j], S[j] * sq[j], S[j] * .55]; V.append(np.c_[u[:, 0] * ca - u[:, 1] * sa, u[:, 0] * sa + u[:, 1] * ca, u[:, 2]] + P[j] + q); F.append(f + base); C.append(np.tile(c[j], (len(v), 1))); base += len(v)
        mesh('cakil', np.concatenate(V), np.concatenate(F), np.concatenate(C).clip(0, .9), painted(.8, bump=.4, scale=60))
    elif name == 'dal':
        # Dört dal ucu: ince sap, karşılıklı yapraklar, uçta taze sürgün. Kamera tepeden bakar.
        fresh(W, W, 96, True, .35); sky((.85, .93, 1), 1.1); sun((.42, .38, -1), 2.2, (1, .92, .78), 8); above(W); pts, P, D, U, L, C = [], [], [], [], [], []
        for q in range(4):
            c0 = np.array([(q % 2 - .5), (.5 - q // 2), 0.])
            for b in range(7):
                a = math.pi / 2 + (b - 3) * .40 + R.normal(0, .07); l = (.80 - .075 * abs(b - 3)) * R.uniform(.88, 1); s0 = c0 + [0, -.42, 0]; t = np.linspace(0, 1, 9)[:, None]; way = np.array([math.cos(a), math.sin(a), .10]); path_ = s0 + way * l * t * [.86, 1, 1] + np.array([0, .05, 0]) * t ** 2; pts.append(path_)
                for k in range(13):
                    u = .16 + .84 * k / 12; p = s0 + way * l * u * [.86, 1, 1] + np.array([0, .05, 0]) * u * u
                    for s in (1, -1): g = a + s * R.uniform(.55, 1.05) * (1.1 - .6 * u); P.append(p + R.normal(0, .004, 3)); D.append([math.cos(g), math.sin(g), R.normal(.12, .22)]); U.append(np.array([0, 0, 1]) + R.normal(0, .35, 3)); L.append(R.uniform(.085, .125) * (1.08 - .3 * u)); C.append(green(R, 1, .18 + .55 * u ** 2)[0])
        P, D, U, L, C = map(np.array, (P, D, U, L, C)); tip = P + D * L[:, None]; q = np.c_[np.sign(P[:, 0]), np.sign(P[:, 1])]; keep = ((tip[:, :2] * q > .012) & (tip[:, :2] * q < .988)).all(1); leaves(P[keep], D[keep], U[keep], L[keep], C[keep]); pts = np.array(pts); hairs(pts, np.tile((.10, .085, .035), (len(pts), 1)), np.full(len(pts), .0065), painted(.7), .3)
    elif name == 'cicek':
        # Dört çiçek tepeden: taç yaprakları kat kat dizilir.
        from kit import sphere, plain
        fresh(W, W, 96, True, .4); sky((.90, .95, 1), 1.15); sun((.42, .38, -1), 2.0, (1, .92, .78), 8); above(W)
        for q, (rings, col, core, cr) in enumerate([([(17, .36, .12, .10)], (.90, .89, .84), (.88, .52, .03), .115), ([(5, .37, .62, .55), (4, .30, .60, .9)], (.78, .055, .03), (.03, .03, .02), .075), ([(5, .35, .50, .15)], (.30, .12, .62), (.92, .68, .06), .05), ([(9, .39, .42, .35), (8, .31, .42, .8), (6, .22, .45, 1.4), (4, .13, .5, 2)], (.90, .33, .42), (.8, .2, .3), .03)]):
            c0 = np.array([(q % 2 - .5), (.5 - q // 2), 0.]); P, D, U, L, C = [], [], [], [], []
            for r, (n, l, w, up) in enumerate(rings):
                for k in range(n): g = 2 * math.pi * (k + .5 * r) / n + R.normal(0, .04); d = np.array([math.cos(g), math.sin(g), up * .5]); P.append(c0 + d * [1, 1, 0] * .03 + [0, 0, r * .02]); D.append(d); U.append(np.array([-math.cos(g) * up * .5, -math.sin(g) * up * .5, 1]) + R.normal(0, .08, 3)); L.append(l * R.uniform(.93, 1.05)); C.append(np.array(col) * R.uniform(.82, 1.08))
                leaves(*map(np.array, (P, D, U, L, C)), name=f'tac{q}{r}', wide=w, curl=.12); P, D, U, L, C = [], [], [], [], []
            sphere(tuple(c0 + [0, 0, .06]), cr, plain(core, .8), (1, 1, .6))
    else:
        q = importlib.util.spec_from_file_location('yap_dag', HERE.parent / 'dag' / 'yap.py'); sys.modules['yap_dag'] = importlib.util.module_from_spec(q); q.loader.exec_module(sys.modules['yap_dag']); q = importlib.util.spec_from_file_location('yap_ada', HERE.parent / 'ada' / 'yap.py'); A = importlib.util.module_from_spec(q); q.loader.exec_module(A)
        s = fresh(W, W, 48, True, .75); s.cycles.volume_bounces = 14; s.cycles.max_bounces = 16; s.cycles.volume_step_rate = 2.; sky((.66, .78, 1), 1.25); sun((.62, .62, -.75), 6.0, (1, .88, .72), 3); area((1, -9, 5), (0, 0, .5), 420, 7, (.9, .94, 1)); A.cloud(9, 2.5, 1.95); camera((0, -30, 3), (0, 0, .78), 2 * math.degrees(math.atan(2.1 / 30)))
    render(path)
if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == '--ciz': draw(sys.argv[2], sys.argv[3]); sys.exit()
    OUT.mkdir(parents=True, exist_ok=True); T = Path(tempfile.gettempdir()) / 'cit'; T.mkdir(exist_ok=True)
    for n in sys.argv[1:] or [*SIZE]:
        p = T / f'{n}.png'; subprocess.run([sys.executable, __file__, '--ciz', n, str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); k = SIZE[n][1]
        if n == 'bulut-dost': i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox())
        elif n not in ('dal', 'cicek'): i = i.convert('RGB')
        i.thumbnail((k, k), Image.LANCZOS); i.save(OUT / f'{n}.webp', quality=82, method=6); print(n, i.size, flush=True)
