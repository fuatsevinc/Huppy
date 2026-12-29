# Bulut adalarının resimlerini üretir (src/engine/isles3d.js). Kullanım: python3 tools/ada/yap.py [ad ...]. Gerekenler: pip install bpy scikit-image scipy pillow
# Hepsi kodla yontulur ve Cycles ile çizilir; dışarıdan resim ya da model alınmaz. -y kameraya bakar, z yukarıdır. Güneş sol ileride ve alçaktadır, oyundaki güneşle aynı.
# 'gok' en son çizilir: gökyüzü bir kez hesaplanıp geçici klasörde saklanır, yeniden hesaplamak için --yeniden.
# Ada resminin ölçüsü (bir birim kaç piksel, basılan çizgi nerede) olcu.json dosyasına yazılır; oyun adayı bununla yerine koyar.
import json, math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'ada'
sys.path[:0] = [str(HERE.parent / 'yaban'), str(HERE.parent / 'dag')]
SUN = (.62, .62, -.48)
# ad: adanın eni, resmin eni ve boyu, en çok kenar
ISLES = {'ada-2': (2.6, 1100, 1100, 700), 'ada-4': (4.4, 1500, 1200, 1100), 'ada-5': (4.4, 1500, 1200, 1100), 'ada-7': (7, 2000, 1200, 1600)}
CARDS = {f'bulut-{i}': (1000, 560, 800) for i in range(6)}   # ilk üçü oyunda da uçar; hepsi birden bulut denizini kurar, son üçü geçici klasörde kalır
PUFF = [(4.6, 1.9), (4.6, 1.5), (4.8, 1.1), (4.0, 2.3), (4.8, 1.4), (4.6, 1.8)]
FAR, PITCH = 60, 9   # kameranın uzaklığı ve yukarıdan bakış açısı

def isle(w, seed):
    """Havada duran ada: üstü çimen, yanı katmanlı kaya ve toprak, altı sivrilir."""
    import bpy
    from kit import mesh, mat, hairs, painted, plain, noise
    from yap_dag import fractal
    R = np.random.default_rng(seed); a, b = w / 2, min(1.35, .30 * w); deep = .55 + .30 * w
    n, m = 420, 900; v = np.linspace(0, 2, n); u = np.linspace(0, 2 * np.pi, m, endpoint=False); V, U = np.repeat(v, m), np.tile(u, n)
    # Kıyı çizgisi: köşeleri yumuşak dörtgene yakın, girintili.
    c, s = np.cos(U), np.sin(U); k = (np.abs(c) ** 3.2 + np.abs(s) ** 3.2) ** (-1 / 3.2); edge = k * (1 + .035 * np.sin(U * 5 + seed) + .025 * np.sin(U * 11 + seed * 2) * (np.abs(c) < .92))
    top = V <= 1; q = np.where(top, V, 1); d = np.clip(V - 1, 0, 1); fall = np.where(top, 1, (1 - d ** 1.25) ** .62); x, y = c * edge * a * q * fall, s * edge * b * q * fall
    bump = lambda X, Y: .035 * np.sin(X * 1.7 + seed) * np.cos(Y * 2.3) + .02 * np.sin(X * 4.1 + 2 * Y)
    lean = .22 * a * np.sin(seed * 1.7); z = np.where(top, bump(x, y) - .10 * np.clip((q - .86) / .14, 0, 1) ** 2, -.10 - deep * d * (1 + .28 * np.sin(U * 2 + seed) * (1 - d) + .22 * np.sin(U * 5 + seed * 3) * (1 - d))); x = x + lean * d ** 1.5
    P = np.c_[x, y, z]; G = P.reshape(n, m, 3); T, S = np.roll(G, -1, 1) - np.roll(G, 1, 1), np.gradient(G, axis=0); N = np.cross(S, T); N /= np.linalg.norm(N, axis=2)[..., None] + 1e-9; N = N.reshape(-1, 3); rough = np.clip(d * 9, 0, 1) * np.clip((1 - d) * 8, 0, 1)
    cr = fractal(P * [1, 1, .8], 1.5, 7, seed + 1, ridge=True); g = fractal(P, 1.1, 7, seed + 2); step = np.sin(z * 9 + 2.2 * g + np.sin(U * 3)); P = P + N * (rough * (.20 * g - .13 * np.clip(cr - 1.0, 0, 1.4) + .05 * np.sign(step) * np.abs(step) ** .5))[:, None]
    G = P.reshape(n, m, 3); T, S = np.roll(G, -1, 1) - np.roll(G, 1, 1), np.gradient(G, axis=0); N = np.cross(S, T); N /= np.linalg.norm(N, axis=2)[..., None] + 1e-9; N = N.reshape(-1, 3)
    f1 = fractal(P, 5, 6, seed + 6)[:, None]; rock = np.array([.23, .185, .15]) * (1 + .6 * f1 + .16 * np.sin(z * 14 + 3 * g)[:, None]) * np.where(cr > 1.6, .5, 1)[:, None]; soil = np.array([.10, .058, .032]) * (1 + .6 * f1); e = np.clip((-.42 + .10 * np.sin(U * 9) + .12 * g - z) * 7, 0, 1)[:, None]; col = soil * (1 - e) + rock * e
    moss = np.clip((N[:, 2] + .35 * g - .35) * 4, 0, 1)[:, None] * np.clip(1.1 - d * 1.3, 0, 1)[:, None]; col = col * (1 - moss) + np.array([.075, .13, .025]) * (1 + .4 * f1) * moss; col = np.where(top[:, None], np.array([.05, .085, .018]), col).clip(.01, .8)
    i = np.arange((n - 1) * m); j = (i // m) * m + (i + 1) % m
    def M(N_, L):
        o = N_.new('ShaderNodeBsdfPrincipled'); at = N_.new('ShaderNodeAttribute'); at.attribute_name = 'renk'; L.new(at.outputs['Color'], o.inputs['Base Color']); o.inputs['Roughness'].default_value = .85; t = N_.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 11; t.inputs['Detail'].default_value = 10; t.inputs['Roughness'].default_value = .7; h = N_.new('ShaderNodeBump'); h.inputs['Strength'].default_value = .7; h.inputs['Distance'].default_value = .05; L.new(t.outputs[0], h.inputs['Height']); L.new(h.outputs[0], o.inputs['Normal']); return o.outputs[0]
    mesh('ada', P, np.c_[i, i + m, j + m, j], col, mat('ada', M))
    # Çimen: üstte kısa ve sık, kıyıda uzun ve aşağı sarkık.
    def lawn(cnt, lo, hi, t0, t1, hang, thick):
        t = np.sqrt(R.uniform(t0 ** 2, t1 ** 2, cnt)); A = R.uniform(0, 2 * np.pi, cnt); ii = np.clip((t * (n - 1) / 2).astype(int), 0, (n - 1) // 2); jj = (A / (2 * np.pi) * m).astype(int) % m; p = G[ii, jj] + np.c_[R.normal(0, .02, (cnt, 2)), np.zeros(cnt)]
        out = np.c_[np.cos(A) * a, np.sin(A) * b, np.zeros(cnt)]; out /= np.linalg.norm(out, axis=1)[:, None]; clump = fractal(p, 1.8, 3, seed + 11); L = R.uniform(lo, hi, cnt) * (1 + .55 * clump); side = R.normal(0, .30, (cnt, 3)) * [1, 1, 0] + np.array([.16, 0, 0]); tt = np.linspace(0, 1, 5)[None, :, None]
        Q = p[:, None] + L[:, None, None] * (np.array([0, 0, 1.]) * tt * (1 - .35 * tt * (1 + 3 * hang)) + (side + out * hang)[:, None] * tt ** 1.6); h = np.clip(.5 + .8 * clump + R.normal(0, .18, cnt), 0, 1)[:, None]; C = np.array([.075, .16, .018]) * (1 - h) + np.array([.24, .33, .045]) * h; C = C * R.uniform(.7, 1.3, (cnt, 1)); hairs(Q, C, np.full(cnt, thick), painted(.5), .15)
    lawn(int(52000 * a * b), .05, .15, 0, .985, 0, .0065); lawn(int(9000 * (a + b)), .10, .24, .95, 1.0, 1.0, .0075)
    # Sarkan kökler ve sarmaşıklar.
    K = int(9 * w); A = R.uniform(np.pi, 2 * np.pi, K); pts = []
    for q_ in A: j0 = int(q_ / (2 * np.pi) * m) % m; p0 = G[(n - 1) // 2 + 4, j0] + [0, -.02, 0]; l = R.uniform(.25, .95); t = np.linspace(0, 1, 9)[:, None]; pts.append(p0 + np.array([R.normal(0, .10), -.05, -l]) * t + np.c_[.04 * np.sin(t * 7 + q_), .02 * np.cos(t * 6), 0 * t])
    pts = np.array(pts); hairs(pts, np.tile((.07, .05, .025), (K, 1)), np.full(K, .013), painted(.8), .3); lf = []; lc = []
    for q_ in pts[::2]:
        for _ in range(26): p0 = q_[R.integers(1, 9)] + R.normal(0, .03, 3); e_ = R.normal(0, 1, 3) * [1, .6, .7]; e_ /= np.linalg.norm(e_); lf.append(p0 + e_ * np.linspace(0, .085, 4)[:, None]); lc.append(np.array([.10, .20, .03]) * R.uniform(.6, 1.5))
    hairs(np.array(lf), np.array(lc), np.full(len(lf), .018), painted(.5), .3)
    # Taşlar, çalılar ve kır çiçekleri arkada durur ki robotun yolunu kapatmasın.
    from yap_dag import boulder
    for _ in range(max(1, round(w / 2.2))): r = R.uniform(.12, .26); boulder((R.uniform(-.8, .8) * a, b * R.uniform(.45, .75), .02), (r * 1.3, r, r * .8), int(R.integers(999)), (.24, .21, .18), 0, 5, 18)
    for _ in range(max(1, round(w / 1.6))):
        c0 = np.array([R.uniform(-.85, .85) * a, b * R.uniform(.55, .85), .02]); r = R.uniform(.20, .42); k_ = 5200; e_ = R.normal(0, 1, (k_, 3)); e_[:, 2] = np.abs(e_[:, 2]); e_ /= np.linalg.norm(e_, axis=1)[:, None]; r_ = r * R.uniform(.55, 1, k_) ** .5 * (1 + .25 * noise(e_ * 1.0, 5)); p0 = c0 + e_ * r_[:, None] * [1.15, .9, .95]; dd = e_ * .6 + R.normal(0, .6, (k_, 3)); dd /= np.linalg.norm(dd, axis=1)[:, None]
        hairs(p0[:, None] + dd[:, None] * np.linspace(0, .06, 3)[None, :, None], np.array([.045, .115, .02]) * R.uniform(.6, 1.9, (k_, 1)) * (.55 + .6 * e_[:, 2:]), np.full(k_, .015), painted(.45), .35)
    tint = [(.95, .92, .86), (.95, .62, .06), (.62, .16, .52), (.90, .30, .28)]; ms = [plain(t, .6) for t in tint]; mid = plain((.85, .52, .04), .7)
    for _ in range(int(9 * w)):
        A0, t0 = R.uniform(0, 2 * np.pi), math.sqrt(R.random()) * .95; p0 = np.array([math.cos(A0) * a * t0, math.sin(A0) * b * t0, bump(0, 0)]); h = R.uniform(.13, .24); kx = R.integers(4); r = R.uniform(.016, .026); hairs(np.array([[p0, p0 + [.01, 0, h * .5], p0 + [.02, 0, h]]]), np.array([[.09, .18, .03]]), np.array([.005]), painted(.5), .8); tip = p0 + [.02, 0, h]
        for z_ in range(5): an = z_ * 1.2566 + R.random(); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=tip + r * 1.15 * np.array([math.cos(an), math.sin(an) * .8 - .1, .35 * math.sin(an)])); o = bpy.context.object; o.scale = (1, .8, .45); o.rotation_euler = (.5, 0, 0); o.data.materials.append(ms[kx])
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r * .7, location=tip + [0, -.008, .006]); bpy.context.object.data.materials.append(mid)

def cloud(seed, w, h):
    """Tek bulut: gürültüyle oyulmuş hacim, ışık içinde dağılır."""
    import bpy
    from kit import mat
    R = np.random.default_rng(seed); bpy.ops.mesh.primitive_cube_add(size=2, location=(0, 0, .5)); o = bpy.context.object; o.scale = (w / 2 + .5, 1.3, h / 2 + .6)
    m = bpy.data.materials.new('bulut'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); out = N.new('ShaderNodeOutputMaterial'); vol = N.new('ShaderNodeVolumePrincipled'); vol.inputs['Color'].default_value = (.998, .998, 1, 1); vol.inputs['Anisotropy'].default_value = .35; L.new(vol.outputs[0], out.inputs['Volume'])
    g = N.new('ShaderNodeNewGeometry').outputs['Position']; op = lambda t, *a: (lambda q: [L.new(v, q.inputs[i]) if hasattr(v, 'node') else setattr(q.inputs[i], 'default_value', v) for i, v in enumerate(a)] and q.outputs[0])((lambda q: (setattr(q, 'operation', t), q)[1])(N.new('ShaderNodeMath')))
    best = None
    for k in range(9):
        x = (k / 8 - .5) * w * .8 + R.normal(0, .1); r = (h * .52) * (1 - .62 * abs(k / 8 - .5) * 2) * R.uniform(.75, 1.15); v = N.new('ShaderNodeVectorMath'); v.operation = 'DISTANCE'; L.new(g, v.inputs[0]); v.inputs[1].default_value = (x, R.normal(0, .2), r * .72); s = op('SUBTRACT', r, v.outputs['Value']); best = s if best is None else op('SMOOTH_MAX', best, s, .16)
    t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 2.1; t.inputs['Detail'].default_value = 9; t.inputs['Roughness'].default_value = .58; mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (seed * 3.1, seed, 0); L.new(g, mp.inputs[0]); L.new(mp.outputs[0], t.inputs[0]); sp = N.new('ShaderNodeSeparateXYZ'); L.new(g, sp.inputs[0]); base = op('MULTIPLY', op('MAXIMUM', op('SUBTRACT', .05, sp.outputs[2]), 0), 2.2)
    d = op('SUBTRACT', op('ADD', best, op('MULTIPLY', op('SUBTRACT', t.outputs[0], .5), 1.25)), base); L.new(op('MULTIPLY', op('MINIMUM', op('MAXIMUM', op('MULTIPLY', d, 5), 0), 1), 13), vol.inputs['Density']); o.data.materials.append(m)

def horizon(path):
    """Bulut denizi: kabaran bulutlar ufka uzanır, uzakta birkaç zirve üstüne çıkar. 180 derece genişlik, -32 ile 58 derece arası yükseklik."""
    import bpy
    from kit import fresh, sun, mat, mesh
    from scipy.ndimage import map_coordinates, gaussian_filter
    s = fresh(3072, 1536, 48, False, .1); s.cycles.max_bounces = 5; na, nr = 1700, 860; az = np.linspace(-1.68, 1.68, na); rad = np.geomspace(380, 30000, nr); A_, R_ = np.meshgrid(az, rad); X, Y = np.sin(A_) * R_, np.cos(A_) * R_
    def vec(P, f, o, seed, kind=0, gain=.5):
        out = 0; amp = 1; rng = np.random.default_rng(seed)
        for k in range(o):
            g = rng.random((256, 256)); n = map_coordinates(g, [(P[0] * f + 97 * k) % 256, (P[1] * f + 53 * k) % 256], order=3, mode='grid-wrap') * 2 - 1
            if kind == 1: n = np.sqrt(np.abs(n) + 1e-4) * 1.15 - .1   # kabarık: yuvarlak tepeler, dar yarıklar
            if kind == 2: n = np.clip(1 - np.abs(n) * 1.55, 0, 1) ** 2
            out = out + n * amp; amp *= gain; f *= 2.07
        return out
    W = (X + 260 * vec((X, Y), 1 / 1500, 3, 5), Y + 260 * vec((X, Y), 1 / 1500, 3, 6)); big = vec((X, Y), 1 / 5200, 3, 3); puffs = vec(W, 1 / 1500, 8, 11, 1, .47); H = -560 + 330 * big + 420 * puffs * np.clip(.55 + .8 * big, .15, 1.5)
    tower = np.clip(vec((X, Y), 1 / 3600, 2, 31) - .55, 0, 1) * np.clip((R_ - 3500) / 3000, 0, 1); H = H + 2300 * tower ** .8 * (.45 + .45 * puffs); C = np.ones((*H.shape, 3)) * np.array([.93, .94, .96])
    pk = vec(W, 1 / 3900, 8, 44, 2) * np.clip((R_ - 6000) / 5000, 0, 1) * np.clip((np.abs(A_ + .1) - .35) * 3, 0, 1); K = -1100 + 1750 * pk; rock = K > H; steep = 1 / np.sqrt(1 + (np.gradient(K, axis=0) / np.gradient(R_, axis=0)) ** 2); sn = np.clip((steep - .60 + .2 * vec((X, Y), 1 / 500, 4, 9)) * 6, 0, 1)[..., None]; C = np.where(rock[..., None], np.array([.20, .21, .25]) * (1 - sn) + np.array([.85, .89, .95]) * sn, C); H = np.maximum(H, K)
    Hz = np.clip(1 - np.exp(-(R_ / 15500) ** 1.3), 0, .95); i = np.arange((nr - 1) * na).reshape(nr - 1, na)[:, :-1].ravel(); F = np.c_[i, i + 1, i + na + 1, i + na]
    def m(N, L):
        q = N.new('ShaderNodeBsdfDiffuse'); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; L.new(a.outputs['Color'], q.inputs[0]); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (.70, .76, .88, 1); e.inputs[1].default_value = .95; z = N.new('ShaderNodeAttribute'); z.attribute_name = 'sis'; x = N.new('ShaderNodeMixShader'); L.new(z.outputs['Fac'], x.inputs[0]); L.new(q.outputs[0], x.inputs[1]); L.new(e.outputs[0], x.inputs[2]); return x.outputs[0]
    o = mesh('deniz', np.c_[X.ravel(), Y.ravel(), H.ravel()], F, C.reshape(-1, 3).clip(0, 1), mat('deniz', m)); at = o.data.attributes.new('sis', 'FLOAT', 'POINT'); at.data.foreach_set('value', Hz.ravel().astype(np.float32)); sun((.80, -.30, -.34), 4.4, (1, .80, .60), 3)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; N.clear(); out = N.new('ShaderNodeOutputWorld'); bg = N.new('ShaderNodeBackground'); g = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Generated'], sp.inputs[0]); ramp = N.new('ShaderNodeValToRGB'); L.new(sp.outputs[2], ramp.inputs[0]); E = ramp.color_ramp.elements; E[0].position = 0; E[0].color = (.96, .84, .72, 1); E[1].position = .8; E[1].color = (.06, .20, .56, 1); e = E.new(.10); e.color = (.62, .74, .90, 1); e = E.new(.28); e.color = (.26, .50, .86, 1)
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.4, 1.4, 9); L.new(g.outputs['Generated'], mp.inputs[0]); t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 2.3; t.inputs['Detail'].default_value = 12; t.inputs['Roughness'].default_value = .6; t.inputs['Distortion'].default_value = .5; L.new(mp.outputs[0], t.inputs[0]); c = N.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].position = .54; c.color_ramp.elements[1].position = .86; L.new(t.outputs[0], c.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(c.outputs[0], mx.inputs[0]); L.new(ramp.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (1.0, .95, .90, 1); L.new(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = .9; L.new(bg.outputs[0], out.inputs[0])
    k = bpy.data.cameras.new('k'); k.type = 'PANO'; k.panorama_type = 'EQUIRECTANGULAR'; k.longitude_min, k.longitude_max, k.latitude_min, k.latitude_max = -math.pi / 2, math.pi / 2, math.radians(-32), math.radians(58); k.clip_end = 60000; o = bpy.data.objects.new('k', k); bpy.context.collection.objects.link(o); o.rotation_euler = (math.pi / 2, 0, 0); s.camera = o; s.render.filepath = path; s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)

TMP = Path(tempfile.gettempdir()) / 'ada'
home = lambda n: (TMP if n in ('bulut-3', 'bulut-4', 'bulut-5') else OUT) / f'{n}.webp'
def sea(sky):
    """Bulut denizi: tek tek çizilmiş bulutlar ufuktan öne doğru, uzaklığa göre küçülüp sislenerek dizilir."""
    W, H = sky.size; hz = round(H * 58 / 90); out = sky.convert('RGBA'); R = np.random.default_rng(12); puffs = [Image.open(home(f'bulut-{i}')).convert('RGBA') for i in range(6)]; haze = np.array([214, 221, 234.])
    top = np.asarray(sky)[hz - 6].mean(0); g = np.linspace(0, 1, H - hz)[:, None]; low = (haze * (1 - g) + np.array([150, 178, 218]) * g)[:, None].repeat(W, 1); out.paste(Image.fromarray(low.astype(np.uint8)), (0, hz))
    for d in np.geomspace(26, 1.05, 46):
        y = hz + (H - hz) * .80 / d - 4; w = W * .30 / d ** .86; n = int(W / w * 2.1) + 1; f = min(.94, 1 - math.exp(-(d / 11) ** 1.0))
        for x in R.permutation(n):
            c = puffs[R.integers(6)]; k = w * R.uniform(.7, 1.45); c = c.resize((max(4, round(k)), max(3, round(k * c.height / c.width * R.uniform(.75, 1.1)))), Image.LANCZOS)
            if R.random() < .12 and d > 3: c = c.resize((c.width, round(c.height * 1.7)), Image.LANCZOS)
            a = np.asarray(c).astype(float); shade = R.uniform(.93, 1.04); v = np.linspace(0, 1, a.shape[0])[:, None, None]; a[..., :3] = np.clip(a[..., :3] * shade * (1.02 - v * np.array([.30, .21, .09])), 0, 255) * (1 - f) + haze * f; c = Image.fromarray(a.astype(np.uint8)); out.alpha_composite(c, (int(np.clip((x + R.uniform(-.4, .4)) / n * W * 1.08 - W * .04 - c.width / 2, 0, max(0, W - c.width))), int(np.clip(y - c.height * .62 + R.uniform(-.1, .1) * c.height, 0, H - c.height))))
    return out.convert('RGB')

def draw(name, path):
    from kit import fresh, sun, sky, area, camera, render
    if name == 'gok': return horizon(path)
    if name in ISLES:
        w, W, H, _ = ISLES[name]; s = fresh(W, H, 72, True, .45); sky((.46, .62, .95), .95); sun(SUN, 4.6, (1, .84, .62), 1.2); area((1.5, -14, 6), (0, 0, -1), 700, 9, (.84, .90, 1)); isle(w, 3 + int(name[-1]) * 7)
        t = math.radians(PITCH); cz = -.22 * w; camera((0, -FAR * math.cos(t), cz + FAR * math.sin(t)), (0, 0, cz), 2 * math.degrees(math.atan(w * 1.22 / 2 / FAR)))
    else:
        W, H, _ = CARDS[name]; i = int(name[-1]); s = fresh(W, H, 40, True, .75); s.cycles.volume_bounces = 14; s.cycles.max_bounces = 16; s.cycles.volume_step_rate = 2.; sky((.66, .78, 1), 1.25); sun(SUN, 6.5, (1, .86, .68), 3); area((1, -9, 5), (0, 0, .5), 420, 7, (.9, .94, 1)); cloud(3 + i, *PUFF[i]); camera((0, -30, .9), (0, 0, .55), 2 * math.degrees(math.atan(3.1 / 30)))
    render(path)
if __name__ == '__main__':
    import importlib.util; q = importlib.util.spec_from_file_location('yap_dag', HERE.parent / 'dag' / 'yap.py'); sys.modules['yap_dag'] = importlib.util.module_from_spec(q); q.loader.exec_module(sys.modules['yap_dag'])
    if len(sys.argv) > 2 and sys.argv[1] == '--ciz': draw(sys.argv[2], sys.argv[3]); sys.exit()
    OUT.mkdir(parents=True, exist_ok=True); T = TMP; T.mkdir(exist_ok=True); J = OUT / 'olcu.json'; size = json.loads(J.read_text()) if J.exists() else {}
    for n in [a for a in sys.argv[1:] if a[0] != '-'] or [*ISLES, *CARDS, 'gok']:
        p = T / f'{n}.png'
        if not (n == 'gok' and p.exists() and '--yeniden' not in sys.argv): subprocess.run([sys.executable, __file__, '--ciz', n, str(p)], check=True, stdout=subprocess.DEVNULL)
        i = Image.open(p)
        if n == 'gok': sea(i.convert('RGB').resize((2560, 1280), Image.LANCZOS)).save(OUT / 'ufuk.webp', quality=84, method=6)
        else:
            i = i.convert('RGBA'); W, H = i.size; x0, y0, x1, y1 = i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox(); i = i.crop((x0, y0, x1, y1)); k = min(1, (ISLES.get(n) or CARDS[n])[-1] / max(i.size)); i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS); i.save(home(n), quality=84, method=6)
            if n in ISLES: w = ISLES[n][0]; u = W / (w * 1.22); size[n] = [round((x1 - x0) / u, 3), round((y1 - y0) / u, 3), round((W / 2 - x0) / (x1 - x0), 4), round((H / 2 - .22 * w * math.cos(math.radians(PITCH)) * u - y0) / (y1 - y0), 4)]; J.write_text(json.dumps(size) + '\n')
        print(n, i.size, flush=True)
