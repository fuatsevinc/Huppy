# "Vadide bisiklet" oyununun dünyasını üretir (src/engine/bike3d.js). Kullanım: python3 tools/vadi/yap.py [ad ...] [--taslak]. Gerekenler: pip install bpy scipy pillow
# Kayalık, sıradağ, gökyüzü, ağaçlar ve dağ evleri kodla yontulur ve Cycles ile çizilir; dışarıdan resim, video ya da model alınmaz. Birim metredir, z yukarıdır.
import json, math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'vadi'
sys.path[:0] = [str(HERE.parent / 'yaban')]
clip = np.clip
def smooth(a, b, v): v = clip((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v)
# Yinelenen gürültü: x yönünde px gözde bir başa döner. ridge: sırtlı.
def noise(u, v, px, seed, oct=6, gain=.5, ridge=False):
    from scipy.ndimage import map_coordinates
    out, amp, tot, w, rng = 0, 1, 0, 1, np.random.default_rng(seed)
    for k in range(oct):
        g = rng.random((px, 256)).astype(np.float32); n = map_coordinates(g, [(u * px) % px, (v + 37.3 * k) % 256], order=3, mode='grid-wrap') * 2 - 1
        if ridge: n = clip(1 - np.abs(n) * 1.6, 0, 1) ** 2 * w; w = clip(n * 1.8, 0, 1)
        out = out + n * amp; tot += amp; amp *= gain; px *= 2; v = v * 2
    return out / tot
def grid(name, X, Y, Z, C, m, smooth_=True):
    import bpy
    nv, nu = X.shape; me = bpy.data.meshes.new(name); me.vertices.add(nv * nu); me.vertices.foreach_set('co', np.stack([X, Y, Z], -1).astype(np.float32).ravel()); i = np.arange((nv - 1) * nu).reshape(nv - 1, nu)[:, :-1].ravel(); F = np.c_[i, i + 1, i + nu + 1, i + nu].astype(np.int32); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(len(F), dtype=np.int32) * 4)
    at = me.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.c_[C.reshape(-1, 3).clip(0, 1), np.ones(nv * nu)].astype(np.float32).ravel()); me.update(calc_edges=True); me.validate()
    if smooth_: me.shade_smooth()
    me.materials.append(m); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def dull(rough=.9, spec=.25):
    from kit import painted, mat
    def b(N, L): s = N.new('ShaderNodeBsdfPrincipled'); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; L.new(a.outputs['Color'], s.inputs['Base Color']); s.inputs['Roughness'].default_value = rough; s.inputs['Specular IOR Level'].default_value = spec; return s.outputs[0]
    return mat('mat', b)
# Kapalı hava: ışık gökten gelir, tepeden biraz daha güçlü ve soğuktur.
def cloudy(power=1., up=(.80, .90, 1.0), low=(.52, .58, .62)):
    import bpy
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputWorld'); b = N.new('ShaderNodeBackground'); g = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeValToRGB'); L.new(g.outputs['Generated'], s.inputs[0]); L.new(s.outputs[2], r.inputs[0]); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (*low, 1); e[1].position = .9; e[1].color = (*[v * 1.5 for v in up], 1); L.new(r.outputs[0], b.inputs[0]); b.inputs[1].default_value = power; L.new(b.outputs[0], o.inputs[0])

# ---- ormanın ağaçları: uzaktan görünen, az yüzlü
def spruce(seed):
    from kit import mesh
    R = np.random.default_rng(seed); V, F, C = [], [], []; n = 13
    for k in range(9):
        z = .07 + k * .098; r = .175 * (1 - z) ** .85 + .012; a = np.arange(n * 2) * math.pi / n + R.random(); q = r * np.where(np.arange(n * 2) % 2, R.uniform(.42, .62, n * 2), R.uniform(.85, 1.2, n * 2)); b = sum(map(len, V)); V.append(np.r_[[[0, 0, z + .17 * (1.15 - z)]], np.c_[np.cos(a) * q, np.sin(a) * q, z - q * .25]]); F += [[b, b + 1 + i, b + 1 + (i + 1) % (n * 2)] for i in range(n * 2)]; C.append(np.r_[[[.012, .024, .014]], np.where((np.arange(n * 2) % 2)[:, None], [[.012, .024, .014]], [[.030, .058, .026]])])
    return mesh('ladin', np.concatenate(V), np.array(F), np.concatenate(C), None, False)
def broad(seed):
    import bpy
    from kit import mesh
    R = np.random.default_rng(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3); o = bpy.context.object; v0 = np.array([v.co[:] for v in o.data.vertices]); f0 = np.array([p.vertices[:] for p in o.data.polygons]); bpy.data.objects.remove(o); V, F, C = [], [], []
    for i in range(7): c = R.normal(0, .15, 3) * [1, 1, .9] + [0, 0, .58]; r = R.uniform(.17, .27); n = 1 + .28 * R.normal(0, 1, len(v0)); F.append(f0 + len(v0) * i); V.append(c + v0 * r * n[:, None]); C.append(np.array([.026, .056, .017]) * (.55 + .75 * clip(n - .5, 0, 1))[:, None])
    return mesh('yaprakli', np.concatenate(V), np.concatenate(F), np.concatenate(C), None, False)
def treemat():
    from kit import mat
    def b(N, L):
        s = N.new('ShaderNodeBsdfDiffuse'); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; i = N.new('ShaderNodeObjectInfo'); r = N.new('ShaderNodeValToRGB'); L.new(i.outputs['Random'], r.inputs[0]); e = r.color_ramp.elements; e[0].color = (.62, .74, .78, 1); e[1].color = (1.5, 1.35, .8, 1); m = N.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = 'MULTIPLY'; m.inputs[0].default_value = 1; L.new(a.outputs['Color'], m.inputs[6]); L.new(r.outputs[0], m.inputs[7]); L.new(m.outputs[2], s.inputs[0]); return s.outputs[0]
    return mat('orman', b)
# Bir ağacı verilen noktalara eker: her nokta küçük bir üçgendir, üçgenin boyu ağacın boyunu verir.
def plant(o, P, S, seed):
    import bpy
    R = np.random.default_rng(seed); n = len(P); a = R.uniform(0, 2 * math.pi, n); k = np.array([0, 2 * math.pi / 3, 4 * math.pi / 3]); r = S * .8774; V = np.stack([np.stack([P[:, 0] + r * np.cos(a + q), P[:, 1] + r * np.sin(a + q), P[:, 2]], -1) for q in k], 1).reshape(-1, 3); me = bpy.data.meshes.new('ek'); me.from_pydata(V.tolist(), [], np.arange(n * 3).reshape(-1, 3).tolist()); e = bpy.data.objects.new('ek', me); bpy.context.collection.objects.link(e); o.parent = e; e.instance_type = 'FACES'; e.use_instance_faces_scale = True; e.show_instancer_for_render = False

# ---- kayalık: vadi boyunca SPAN metrede bir yinelenen duvar. Gelenin gözüne 45 derece dönük düzlemden çizilir; aynı düzlemden okunan derinlik (duvar.bin) oyunda yüzeyi kurar.
SPAN, HIGH, LOW = 1000., 470., -12.
T = SPAN / math.sqrt(2)
FALLS = [(.235, 268, 7.5), (.70, 300, 9.5), (.485, 232, 3.6)]   # yeri (payı), döküldüğü yükseklik, eni
def wall(u, z):
    """u: 0..1 yatay pay. Duvarın orta çizgiden uzaklığı (x) ile kaya payı."""
    warp = .012 * noise(u, z / 120, 6, 5, 3); U = u + warp; big = noise(U, z / 900 + 3, 5, 11, 2); rib = noise(U, z / 520, 11, 12, 4, .5, True); crack = noise(U, z / 260, 34, 13, 5, .55, True); fine = noise(U, z / 34, 120, 14, 5, .6); strata = noise(u, (z + 9 * noise(u, z / 200, 5, 17, 2)) / 13, 4, 15, 4, .6); facet = noise(U, z / 46, 15, 18, 8, .56, True); chip = noise(U + .004 * fine, z / 12, 60, 19, 6, .6, True)
    edge = 104 + 26 * noise(u, z * 0 + 7, 7, 16, 4); talus = 78 + (150 - 78) * (clip(z - LOW, 0, None) / (edge - LOW)) ** .82; up = clip(z - edge, 0, None); face = 150 + .10 * up + 13 * smooth(60, 110, up + 70 * big) * smooth(-.1, .25, noise(u, z * 0 + 2, 6, 23, 3)) + 22 * smooth(150, 210, up + 90 * big) + 30 * clip((up - 250) / 60, 0, 3) ** 1.4
    rock = smooth(-14, 10, z - edge + 20 * fine + 16 * crack); x = np.where(z < edge, talus, face); x = x - rock * (52 * big + 46 * (rib - .28) + 12 * (crack - .3) + 4.2 * fine + 4.4 * strata + 24 * (facet - .25) + 6 * (chip - .25)) - (1 - rock) * (9 * fine + 26 * big)
    cut = 0
    for a, h, w in FALLS: d = ((u - a + .5) % 1 - .5) * T; cut = cut + (30 * np.exp(-(d / 26) ** 2) + 9 * np.exp(-(d / 9) ** 2)) * smooth(-30, 40, z - edge * .55)
    return x + cut, rock, edge, dict(big=big, rib=rib, crack=crack, fine=fine, strata=strata, facet=facet, chip=chip)
# Ormanlı yamaç (yayla ve köy yolları): sırt sırt yükselen çam ormanı, aralarında otlaklar. Duvarla aynı yöntemle çizilir (yamac.webp, yamac.bin).
def hill(u, z):
    big = noise(u, z / 900 + 5, 4, 71, 3); rib = noise(u + .03 * noise(u, z / 300, 5, 75, 3), z / 1400, 7, 72, 4, .5, True); fine = noise(u, z / 60, 60, 74, 5); x = 112 + 1.12 * (z - LOW) + 62 * big - 70 * (rib - .28) * smooth(0, 120, z) + 3 * fine
    open_ = smooth(.02, .20, noise(u, z / 170, 8, 73, 4) + clip(95 - z, -75, 70) / 210); return x, 0 * z, z * 0 + LOW, dict(big=big, rib=rib, crack=rib, fine=fine, strata=fine, facet=rib, chip=fine, open=open_)
def crest(u): return 218 + 70 * noise(u, u * 0 + 4, 4, 81, 4) + 30 * noise(u, u * 0 + 9, 8, 82, 3, .5, True)
def top(u): return 352 + 74 * noise(u, u * 0 + 4, 4, 21, 5) + 40 * noise(u, u * 0 + 9, 9, 22, 4, .5, True) - 54 * sum(np.exp(-(((u - a + .5) % 1 - .5) * T / 34) ** 2) for a, _, _ in FALLS[:2])
def cliff(path, draft, soft=False):
    import bpy
    from kit import fresh
    k = 1 if not draft else 3; W, H = (2304 if soft else 3072) // k, (1536 if soft else 2048) // k; s = fresh(W, H, (40 if soft else 64) if not draft else 24, True, 1.35); s.cycles.max_bounces = 3; cloudy(1.0); mg = .06; nu, nv = 2600 // k, 1560 // k; u, t = np.meshgrid(np.linspace(-mg, 1 + mg, nu), np.linspace(0, 1, nv)); Tt = (crest if soft else top)(u); z = LOW + t * (Tt - LOW); x, rock, edge, n = (hill if soft else wall)(u, z)
    # Kenarda duvar geriye yıkılır: sırtın üstü orman.
    p = u * T; q = x * math.sqrt(2) - p; X = (p + q) / math.sqrt(2); Y = (-p + q) / math.sqrt(2); P = np.stack([X, Y, z], -1); du, dv = np.gradient(P, axis=1), np.gradient(P, axis=0); N = np.cross(du, dv); N /= np.linalg.norm(N, axis=-1)[..., None]; N *= np.sign(-(N[..., 0] + N[..., 1]) + 1e-9)[..., None]; flat = N[..., 2]
    streak = noise(u, z / 700, 160, 31, 4, .6); tone = noise(u, z / 90, 9, 32, 5); C = np.array([.082, .088, .096]) * (1 + .55 * tone + .35 * n['fine'])[..., None]; C = C * (1 - .45 * smooth(.05, .5, streak)[..., None]) + np.array([.085, .082, .076]) * (smooth(.15, .55, -streak) * smooth(-.2, .4, tone))[..., None]; C *= (.50 + .40 * n['crack'] + .45 * n['facet'] + .35 * n['chip'])[..., None]
    moss = .8 * smooth(.30, .62, flat + .16 * n['fine'] + .10 * tone) * rock; grass = np.array([.028, .042, .015]) * (1 + .7 * n['fine'])[..., None]; C = C * (1 - moss[..., None]) + grass * moss[..., None]; C = C * rock[..., None] + np.array([.028, .050, .014]) * (1 - rock)[..., None]; wet = sum(np.exp(-(((u - a + .5) % 1 - .5) * T / 15) ** 2) * (z < h + 10) for a, h, w in FALLS); C *= (1 - .45 * clip(wet, 0, 1) * rock)[..., None]
    if soft: C = np.array([.030, .048, .018]) * (1 - n['open'])[..., None] + (np.array([.042, .108, .010]) * (1 + .35 * tone + .3 * n['fine'])[..., None]) * n['open'][..., None]
    grid('duvar', X, Y, z, C, dull(.8, .3)); R = np.random.default_rng(3); m = treemat(); lads = [spruce(i) for i in (1, 2, 3)]; oaks = [broad(i) for i in (5, 6)]
    if soft:   # yayla ormanı kayalıktakinden açık yeşildir
        for o in lads + oaks:
            a = o.data.color_attributes[0].data; v = np.empty(len(a) * 4, np.float32); a.foreach_get('color', v); a.foreach_set('color', np.where(np.arange(v.size) % 4 < 3, v * 1.75, v))
    for o in lads + oaks: o.data.materials.append(m)
    # Yamaçta sık orman, kayada yalnızca çıkıntılarda tek tek ağaçlar.
    near = 0 * z if soft else sum(np.exp(-(((u - a + .5) % 1 - .5) * T / 15) ** 2) for a, _, _ in FALLS); w = (1 - rock) * 1.0 * (1 - .9 * clip(near, 0, 1)) + 1.0 * smooth(.42, .62, flat) * smooth(-.15, .3, tone) * rock * (1 - clip(near, 0, 1)) + .9 * (t > .985); w = np.where(t > .97, 1., 1 - .985 * n['open']) * (t > .02) if soft else w * (t > .012); area = np.linalg.norm(np.cross(du, dv), axis=-1); w = (w * area).ravel(); c = 26000 if soft else 19000; i = R.choice(w.size, c, p=w / w.sum()); Q = P.reshape(-1, 3)[i] - [0, 0, .8]; hi = z.ravel()[i]; ledge = rock.ravel()[i]; S = R.uniform(12, 23, c) * (1 - .45 * ledge); kind = np.where(R.random(c) < .42 * smooth(105, 30, hi), 3 + R.integers(0, 2, c), R.integers(0, 3, c)); S = np.where(kind > 2, S * .62, S)
    for j, o in enumerate(lads + oaks): plant(o, Q[kind == j], S[kind == j], j)
    cam = bpy.data.cameras.new('k'); cam.type = 'ORTHO'; cam.sensor_fit = 'HORIZONTAL'; cam.ortho_scale = T; cam.clip_end = 5000; o = bpy.data.objects.new('k', cam); bpy.context.collection.objects.link(o); d = np.array([1, 1, 0]) / math.sqrt(2); r = np.array([1, -1, 0]) / math.sqrt(2); o.location = r * T / 2 - d * 1800 + [0, 0, LOW + T * H / W / 2]; o.rotation_euler = (math.pi / 2, 0, -math.pi / 4); s.camera = o; s.render.filepath = path; s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
def depth(soft=False):
    """Oyundaki yüzey: 160 × 72 noktada duvarın uzaklığı (desimetre), sonra her sütunun tepesi."""
    nu, nv = 160, 72; u, t = np.meshgrid(np.arange(nu) / nu, np.linspace(0, 1, nv)); tp = crest if soft else top; z = LOW + t * (tp(u) + 6 - LOW); from scipy.ndimage import gaussian_filter
    x = gaussian_filter((hill if soft else wall)(u, z)[0], (.5, .6), mode=('nearest', 'wrap')); (OUT / f"{'yamac' if soft else 'duvar'}.bin").write_bytes((x * 100).round().astype(np.uint16).tobytes() + (tp(u[0]) * 100).round().astype(np.uint16).tobytes()); print('duvar.bin', x.min(), x.max())

# ---- ufuk: fırtına bulutları, karlı sıradağ ve vadinin sonu. Yatayda ±75, dikeyde -6 ile 84 derece; ortası vadinin gittiği yöndür.
AZ, EL0, EL1 = 75., -6., 84.
def storm(az, el):
    """Bulutlar yassı bir tavandadır; ufka doğru sıkışır. Karşıda, vadinin ağzında hava açıktır."""
    from scipy.ndimage import gaussian_filter
    h = np.tan(np.radians(clip(el, 2.2, 89))); X = np.sin(np.radians(az)) / h; Y = np.cos(np.radians(az)) / h; f = lambda s, k, o=7, g=.52, wx=0, wy=0: noise((X * s + wx) / 16 + .5, (Y * s * .62 + wy) + 40, 16, k, o, g)
    a, b = f(1.6, 41, 3), f(1.6, 42, 3); F = lambda q: f(1.5, 43, 6, .5, a * .28 + q * .2, b * .26 + q) + .55 * f(4.6, 44, 6, .56, a * .5 + q * .4, b * .45 + q * 1.6); d = F(0); lit = F(.10)
    glow = np.exp(-(az / 34) ** 2) * np.exp(-((el - 21) / 17) ** 2); v = .44 + .34 * smooth(.34, -.36, d) + .85 * clip(d - lit, -.2, .2) + .27 * glow * (.55 + .9 * smooth(.3, -.3, d)); v *= 1 - .22 * smooth(34, 80, el); v = clip(v, .10, 1.1); c = np.stack([v * .92, v * .965, v * 1.0], -1) + np.array([-.012, .0, .022]) * (1 - v)[..., None]; return clip(c, 0, 1)
def horizon(path, draft, soft=False):
    import bpy
    from scipy.ndimage import map_coordinates
    from kit import fresh, mat
    k = 1 if not draft else 3; W, H = 2048 // k, 1228 // k; s = fresh(W, H, 64 if not draft else 16, True, 1.25); s.cycles.max_bounces = 3; cloudy(1.0); na, nr = 2200 // k, 1100 // k; az = np.radians(np.linspace(-AZ - 1, AZ + 1, na)); rad = np.geomspace(1500, 16000, nr); A_, R_ = np.meshgrid(az, rad); X, Y = np.sin(A_) * R_, np.cos(A_) * R_
    def vec(f, o, seed, ridge=True, gain=.5):
        out, amp, w, rng = 0, 1, 1, np.random.default_rng(seed)
        for q in range(o):
            n = map_coordinates(rng.random((256, 256)), [(X * f + 97 * q) % 256, (Y * f + 53 * q) % 256], order=3, mode='grid-wrap') * 2 - 1
            if ridge: n = clip(1 - np.abs(n) * 1.55, 0, 1) ** 2 * w; w = clip(n * 1.7, 0, 1)
            out = out + n * amp; amp *= gain; f *= 2.03
        return out
    # Vadi karşıya doğru sürer, iki yanı dik; sonunda karlı zirveler yükselir.
    mt, n1 = vec(1 / 2700, 10, 12), vec(1 / 260, 7, 21, False); off = np.abs(X + 180 * np.sin(Y / 1900)); side = smooth(650, 1500, off + 160 * vec(1 / 420, 6, 8)) * smooth(9500, 5200, R_); far = smooth(6200, 9800, R_)
    peak = np.max([h * clip(1 - np.hypot((X - x) / w, (Y - y) / (w * 1.5)), 0, 1) ** 1.15 for x, y, w, h in ((-1000, 11200, 2100, .80), (350, 12200, 2500, 1.0), (1650, 11400, 1700, .72), (-2700, 11800, 2300, .84), (3400, 12000, 2400, .80))], 0)
    Z = side * (560 + 620 * mt) + far * (700 + 1250 * mt + 4300 * peak) + 20 * n1 + 38 * vec(1 / 120, 5, 9) * side; dr = np.gradient(Z, axis=0) / np.gradient(R_, axis=0); da = np.gradient(Z, axis=1) / (np.gradient(A_, axis=1) * R_); steep = 1 / np.sqrt(1 + dr ** 2 + da ** 2)
    if soft: Z = side * (300 + 420 * mt) * smooth(5200, 2600, R_) + smooth(3800, 6400, R_) * (420 + 900 * mt + 1500 * np.roll(peak, na // 9, 1)) + 18 * n1; dr = np.gradient(Z, axis=0) / np.gradient(R_, axis=0); da = np.gradient(Z, axis=1) / (np.gradient(A_, axis=1) * R_); steep = 1 / np.sqrt(1 + dr ** 2 + da ** 2)
    grain = np.random.default_rng(4).random(Z.shape); C = np.array([.060, .068, .082]) * (1 + .5 * n1)[..., None]; wood = smooth(.42, .66, steep + .12 * n1) * smooth(1000, 620, Z) if not soft else smooth(.30, .50, steep + .12 * n1) * .95; C = C * (1 - wood[..., None]) + np.array([.020, .036, .020]) * (.5 + 1.1 * grain)[..., None] * wood[..., None]; snow = (not soft) * smooth(950, 1350, Z + 330 * n1) * smooth(.50, .66, steep + .30 * n1); C = C * (1 - snow[..., None]) + np.array([.92, .95, 1.0]) * snow[..., None]
    grid('dag', X, Y, Z, C, dull(.95, .1)); cam = bpy.data.cameras.new('k'); cam.type = 'PANO'; cam.panorama_type = 'EQUIRECTANGULAR'; cam.longitude_min, cam.longitude_max, cam.latitude_min, cam.latitude_max = [math.radians(v) for v in (-AZ, AZ, EL0, EL1)]; cam.clip_end = 80000; o = bpy.data.objects.new('k', cam); bpy.context.collection.objects.link(o); o.location = (0, 0, 40); o.rotation_euler = (math.pi / 2, 0, 0); s.camera = o; s.view_layers[0].use_pass_z = True; s.render.filepath = path; s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
    # Bulut ve sis sonradan eklenir: dağlar uzaklaştıkça açılır, vadinin dibi pusludur, zirvelerin çevresinde bulut parçaları dolaşır.
    im = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32) / 255; al = im[..., 3:]; a, e = np.meshgrid(np.linspace(-AZ, AZ, W), np.linspace(EL1, EL0, H)); sky = storm(a, e) if not soft else clip(storm(a[:, ::-1] + 9, e) * .80 + .16, 0, 1); mist = np.array([.70, .755, .80]); sky = np.where((e < 4)[..., None], mist * smooth(4, 1, e)[..., None] + sky * (1 - smooth(4, 1, e))[..., None], sky); u = (a + AZ) / (2 * AZ); w1 = noise(u + .02 * noise(u, e / 5, 6, 61, 3), e / 5.5, 9, 62, 7, .58); low = smooth(9, -2, e) * .80; band = smooth(.02 - .08 * soft, .46, w1 + .30 * np.exp(-((e - 12) / 6) ** 2) - .12) * .8 * (1 - .55 * np.exp(-(a / 16) ** 2) * smooth(9, 13, e)); base = .20 + .10 * smooth(5, 14, e); m = 1 - (1 - base) * (1 - low) * (1 - band * (e < 40)); land = im[..., :3] * (1 - m[..., None]) + mist * m[..., None]; Image.fromarray((clip(land * al + sky * (1 - al), 0, 1) * 255).astype(np.uint8)).save(path)

# ---- yakındaki ağaçlar: tek tek yaprak ve iğne, kapalı hava ışığında
def load(n):
    import importlib.util
    q = importlib.util.spec_from_file_location('yap_' + n, HERE.parent / n / 'yap.py'); m = sys.modules['yap_' + n] = importlib.util.module_from_spec(q); q.loader.exec_module(m); return m
CARDS = {'agac-0': (11.5, 900), 'agac-1': (9.0, 760), 'cam-0': (6.6, 900), 'cam-1': (6.6, 900), 'cali': (2.0, 420)}
def card(name, path, draft):
    import bpy
    from kit import fresh, plain, sphere, hairs, painted
    high, size = CARDS[name]; s = fresh(size, size if name != 'cali' else size * 6 // 10, 72 if not draft else 20, True, 1.0); cloudy(1.0, low=(.16, .20, .14)); C = load('cit'); D = load('dag'); R = np.random.default_rng(sum(map(ord, name)))
    if name[:3] == 'cam': D.fir(4 + int(name[-1]) * 7, 6.2, 1.35 if name[-1] == '0' else 1.05, .32); bpy.data.objects.remove(bpy.data.objects['kar'])
    else:
        # Dallar gövdeden ayrılır, her dalın ucunda yaprak bulutları vardır; aralarından gök görünür.
        tips = []; segs = []
        if name == 'cali': tips = [(np.array([R.normal(0, .55), R.normal(0, .3), R.uniform(.25, .95)]), R.uniform(.26, .42)) for _ in range(16)]
        else:
            H = high * .94; k = int(name[-1]); D.trunk((0, 0, -.1), (.12, .05, H * .52), .34 - .06 * k, .16, 3 + k, False)
            for i in range(34 - 6 * k):
                u = (i + .5) / (34 - 6 * k); z0 = H * (.17 + .50 * u); a = i * 2.4 + R.normal(0, .25); reach = H * (.40 - .07 * k) * math.sin(math.pi * clip(.16 + .76 * u, 0, 1)) ** .75 * R.uniform(.75, 1.1); rise = H * (.05 + .28 * u); t = np.linspace(0, 1, 9); B = np.c_[np.cos(a) * reach * t, np.sin(a) * reach * t, z0 + rise * t ** .8]; segs.append(B)
                for q in (.38, .62, .84, 1.0): m = np.array([np.interp(q, t, B[:, c]) for c in range(3)]); tips += [(m + R.normal(0, .30, 3) * [1, 1, .7], R.uniform(.50, .86) * (1.12 - .3 * q)) for _ in range(2)]
            tips += [(np.array([R.normal(0, .5), R.normal(0, .5), H * R.uniform(.78, .93)]), R.uniform(.5, .75)) for _ in range(9)]; hairs(np.stack(segs), np.tile((.055, .045, .036), (len(segs), 1)), np.full(len(segs), .09), painted(.9), .25)
        leaf = .115 if name != 'cali' else .055; P, N = [], []
        for c, q in tips: n = int(520 * (q / leaf / 6) ** 2 * (1 if name != 'cali' else .9)); d = R.normal(0, 1, (n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; P.append(c + d * [1, 1, .66] * (q * R.uniform(.45, 1.12, (n, 1)))); N.append(d)
        P, N = np.concatenate(P), np.concatenate(N); m = P[:, 2] > .02; P, N = P[m], N[m]; n = len(P); g = clip(R.normal(.25, .22, n) + .30 * N[:, 2], 0, 1)[:, None]; col = (np.array([.022, .060, .014]) * (1 - g) + np.array([.085, .155, .024]) * g) * R.uniform(.65, 1.35, (n, 1)); C.leaves(P, N * .5 + R.normal(0, .6, (n, 3)) + [0, 0, -.35], N * .4 + R.normal(0, .4, (n, 3)) + [0, 0, .7], R.uniform(.8, 1.35, n) * leaf * 1.5, col, wide=.40)
    bpy.ops.mesh.primitive_plane_add(size=60); f = bpy.context.object; f.data.materials.append(plain((.05, .09, .025), .95)); f.visible_camera = False; cam = bpy.data.cameras.new('k'); cam.type = 'ORTHO'; cam.ortho_scale = high * 1.04 if name != 'cali' else 3.2; o = bpy.data.objects.new('k', cam); bpy.context.collection.objects.link(o); o.location = (0, -60, high / 2 if name != 'cali' else .8); o.rotation_euler = (math.pi / 2, 0, 0); s.camera = o; s.render.filepath = path; s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)

# ---- dağ evleri: taş taban, beyaz sıva, koyu ahşap üst kat, balkon, geniş saçak. Işık dokuya pişirilir (ev-N.webp), gövde ev-N.bin içindedir.
def woods(kind, base, rough=.75):
    from kit import mat
    def b(N, L):
        s = N.new('ShaderNodeBsdfPrincipled'); s.inputs['Roughness'].default_value = rough; s.inputs['Specular IOR Level'].default_value = .3; g = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); L.new(g.outputs['Object'], mp.inputs[0]); h = None
        def ramp(src, a, ca, b_, cb): r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = a; e[0].color = (*ca, 1); e[1].position = b_; e[1].color = (*cb, 1); L.new(src, r.inputs[0]); return r.outputs[0]
        def mul(a, c): m = N.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = 'MULTIPLY'; m.inputs[0].default_value = 1; L.new(a, m.inputs[6]); L.new(c, m.inputs[7]); return m.outputs[2]
        def tex(scale, det=8, sc=(1, 1, 1)): q = N.new('ShaderNodeMapping'); q.inputs['Scale'].default_value = sc; L.new(g.outputs['Object'], q.inputs[0]); t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = det; L.new(q.outputs[0], t.inputs[0]); return t.outputs[0]
        lo, hi = [v * .55 for v in base], [min(1, v * 1.45) for v in base]
        if kind == 'tahta' or kind == 'dik':
            w = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Object'], w.inputs[0]); src = w.outputs[2]
            if kind == 'dik': ad = N.new('ShaderNodeMath'); L.new(w.outputs[0], ad.inputs[0]); L.new(w.outputs[1], ad.inputs[1]); src = ad.outputs[0]
            d = N.new('ShaderNodeMath'); d.operation = 'DIVIDE'; L.new(src, d.inputs[0]); d.inputs[1].default_value = .20; f = N.new('ShaderNodeMath'); f.operation = 'FRACT'; L.new(d.outputs[0], f.inputs[0]); fl = N.new('ShaderNodeMath'); fl.operation = 'FLOOR'; L.new(d.outputs[0], fl.inputs[0]); wn = N.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '1D'; L.new(fl.outputs[0], wn.inputs['W']); c = mul(ramp(tex(3, 9, (1, 1, 14) if kind == 'tahta' else (9, 9, .8)), .3, lo, .7, hi), ramp(wn.outputs[0], 0, (.7, .7, .72), 1, (1.15, 1.1, 1.05))); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.12, .12, .12, 1); e[1].position = .12; e[1].color = (1, 1, 1, 1); q = e.new(.93); q.color = (1, 1, 1, 1); q = e.new(1.0); q.color = (.12, .12, .12, 1); L.new(f.outputs[0], r.inputs[0]); c = mul(c, r.outputs[0]); h = r.outputs[0]
        elif kind == 'siva': c = mul(ramp(tex(1.3), .3, [v * .80 for v in base], .7, base), ramp(tex(2.2, 6, (3, 3, .35)), .35, (.80, .80, .78), .6, (1, 1, 1))); h = tex(40)
        elif kind == 'cati':
            k = N.new('ShaderNodeTexBrick'); L.new(g.outputs['UV'], k.inputs[0]); k.inputs['Scale'].default_value = 1; k.inputs['Brick Width'].default_value = .34; k.inputs['Row Height'].default_value = .24; k.inputs['Mortar Size'].default_value = .014; k.inputs['Color1'].default_value = (*lo, 1); k.inputs['Color2'].default_value = (*hi, 1); k.inputs['Mortar'].default_value = (.008, .008, .01, 1); c = mul(k.outputs[0], ramp(tex(1.1), .35, (.7, .75, .68), .7, (1.1, 1.1, 1.1))); h = k.outputs[1]; inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; L.new(h, inv.inputs[1]); h = inv.outputs[0]
        else:
            v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 2.6; v.feature = 'DISTANCE_TO_EDGE'; L.new(g.outputs['Object'], v.inputs[0]); v2 = N.new('ShaderNodeTexVoronoi'); v2.inputs['Scale'].default_value = 2.6; L.new(g.outputs['Object'], v2.inputs[0]); c = mul(ramp(v2.outputs['Color'], .1, lo, .9, hi), ramp(v.outputs[0], .0, (.15, .15, .15), .09, (1, 1, 1))); h = v.outputs[0]
        u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .6; u.inputs['Distance'].default_value = .03; L.new(h, u.inputs['Height']); L.new(u.outputs[0], s.inputs['Normal']); L.new(c, s.inputs['Base Color']); return s.outputs[0]
    return mat(kind, b)
HOUSES = [dict(w=9.2, d=10.5, stone=.9, low=2.7, up=2.9, wood=(.085, .045, .026), white=(.62, .60, .56), roof=(.060, .060, .066), pitch=.44), dict(w=11.0, d=9.6, stone=.5, low=5.2, up=1.4, wood=(.12, .070, .040), white=(.66, .65, .62), roof=(.050, .048, .050), pitch=.50), dict(w=7.0, d=8.2, stone=1.5, low=0., up=3.4, wood=(.070, .040, .026), white=(.5, .5, .48), roof=(.075, .062, .052), pitch=.46),
    # yayla: kiremit kırmızısı çiftlik evi. köy: beyaz pervazlı kırmızı ve beyaz ahşap evler.
    dict(w=9.0, d=11.5, stone=.6, low=0., up=5.6, wood=(.36, .060, .022), white=(.36, .30, .26), roof=(.075, .050, .044), pitch=.44, plain=1), dict(w=8.4, d=9.4, stone=.7, low=0., up=4.4, wood=(.40, .018, .014), white=(.60, .60, .58), roof=(.040, .044, .052), pitch=.62, plain=2), dict(w=9.6, d=10.4, stone=.8, low=0., up=5.6, wood=(.66, .67, .68), white=(.42, .24, .18), roof=(.040, .044, .052), pitch=.62, plain=2)]
def house(no, draft):
    import bpy
    from mathutils import Vector
    from kit import fresh, plain
    q = HOUSES[no]; s = fresh(64, 64, 48 if not draft else 8, False, 0); cloudy(1.0, low=(.20, .24, .18)); s.cycles.use_denoising = False; W, D, roofM = q['w'], q['d'], woods('cati', q['roof']); wood, dik, white, stone = woods('tahta', q['wood']), woods('dik', [v * .9 for v in q['wood']]), woods('siva', q['white']), woods('tas', (.19, .185, .175)); glass = plain((.012, .016, .022), .12); frame = plain((.66, .66, .63), .5); shut = plain((.055, .10, .045) if no != 1 else (.17, .030, .022), .6); objs = []
    neat = q.get('plain', 0); trim = frame if neat else dik; dik = wood if neat else dik
    def box(c, size, m, rot=(0, 0, 0)): bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(m); objs.append(o); return o
    z = q['stone']; box((0, 0, z / 2 - .6), (W + .15, D + .15, z + 1.2), stone)
    if q['low']: box((0, 0, z + q['low'] / 2), (W, D, q['low']), white); z += q['low']
    box((0, 0, z + q['up'] / 2), (W + .06, D + .06, q['up']), wood); z += q['up']; ridge = W / 2 * q['pitch'] * 1.5; me = bpy.data.meshes.new('kalkan'); y = D / 2 + .02; me.from_pydata([(-W / 2, -y, z), (W / 2, -y, z), (0, -y, z + ridge), (-W / 2, y, z), (W / 2, y, z), (0, y, z + ridge)], [], [(0, 1, 2), (4, 3, 5)]); o = bpy.data.objects.new('kalkan', me); bpy.context.collection.objects.link(o); me.materials.append(dik); objs.append(o)
    if neat:
        for sx in (1, -1):
            for sy in (1, -1): box((sx * W / 2, sy * D / 2, z - q['up'] / 2), (.24, .24, q['up']), frame)
    out, front = (1.15, 1.6) if not neat else (.55, .75); ang = math.atan2(ridge, W / 2); L = math.hypot(W / 2, ridge) + out
    for sx in (1, -1):
        o = box((sx * math.cos(ang) * (L / 2), 0, z + ridge - math.sin(ang) * L / 2 + .12), (L, D + 2 * front, .16), roofM, (0, sx * ang, 0)); uv = o.data.uv_layers.active or o.data.uv_layers.new(); v = o.data.vertices
        for l in o.data.loops: uv.data[l.index].uv = (v[l.vertex_index].co.y, v[l.vertex_index].co.x)
        for yy in (-1, 1): box((sx * math.cos(ang) * (L / 2), yy * (D / 2 + front), z + ridge - math.sin(ang) * L / 2 + .06), (L, .09, .30), trim, (0, sx * ang, 0))
        for yy in np.arange(-D / 2 - front + .5, D / 2 + front, 1.1): box((sx * (W / 2 + out * .42), yy, z - math.tan(ang) * out * .42 + .02), (out * 1.1, .11, .14), wood, (0, sx * ang, 0))
    box((0, 0, z + ridge + .18), (.34, D + 2 * front, .10), roofM); box((W * .20, D * .18, z + ridge * .95), (.75, .75, 1.9), white); box((W * .20, D * .18, z + ridge * .95 + 1.0), (.95, .95, .14), stone)
    def win(x, y, zz, w=.95, h=1.15, side=0, sh=True):
        f = (lambda a, b, c: (x + a, y - b, c)) if not side else (lambda a, b, c: (side * (W / 2 + .03 + b), y + a, c)); S = (lambda a, b, c: (a, b, c)) if not side else (lambda a, b, c: (b, a, c)); box(f(0, .02, zz), S(w + .20, .10, h + .20), frame); box(f(0, .055, zz), S(w, .06, h), glass); box(f(0, .09, zz), S(.055, .03, h), frame); box(f(0, .09, zz + h * .12), S(w, .03, .05), frame); box(f(0, .12, zz - h / 2 - .12), S(w + .36, .26, .07), frame)
        if sh and not neat:
            for k in (-1, 1): box(f(k * (w * .5 + .36), .05, zz), S(.46, .07, h + .10), shut)
    fy = -D / 2; low = q['stone'] + 1.45; xs = (-W * .30, 0, W * .30) if W > 8 else (-W * .24, W * .24); floors = [low] + ([low + 2.65] if q['low'] > 4 else []) if q['low'] else []
    for zz in floors:
        for x in xs:
            if x or zz > low: win(x, fy, zz)
            else: box((0, fy - .04, q['stone'] + 1.05), (1.05, .14, 2.1), dik); box((0, fy - .02, q['stone'] + 1.08), (1.35, .10, 2.3), frame)
        for y_ in (-D * .28, D * .02, D * .30):
            for sd in (1, -1): win(0, y_, zz, side=sd)
    if neat and q['up'] > 4:   # iki katlı ahşap ev: alt kat pencereleri, kapı ve sundurma
        zl = z - q['up'] + 1.45
        for x in xs:
            if x: win(x, fy - .03, zl)
        for y_ in (-D * .28, D * .02, D * .30):
            for sd in (1, -1): win(0, y_, zl, side=sd)
        box((0, fy - .05, zl - .35), (1.05, .14, 2.1), plain((.03, .06, .07), .4)); box((0, fy - .03, zl - .3), (1.4, .12, 2.4), frame); box((0, fy - .75, zl + 1.05), (2.3, 1.6, .12), roofM, (.18, 0, 0))
        for sx in (1, -1): box((sx * 1.0, fy - 1.35, zl - .3), (.12, .12, 2.5), frame)
    zz = z - q['up'] + (1.55 if q['up'] > 2 else .75) + (2.35 if neat and q['up'] > 4 else 0)
    for x in xs: win(x, fy - .03, zz, .85, 1.0 if q['up'] > 2 else .8)
    for y_ in (-D * .28, D * .02, D * .30):
        for sd in (1, -1): win(0, y_, zz, .85, 1.0 if q['up'] > 2 else .8, side=sd)
    win(0, fy, z + ridge * .34, .8, .85, sh=False)
    if no < 2:   # balkon ve çiçek saksıları
        bz = z - q['up'] + .02; box((0, fy - .62, bz), (W * .98, 1.25, .13), wood); box((0, fy - 1.20, bz + .52), (W * .98, .05, .80), dik); box((0, fy - 1.20, bz + .98), (W, .12, .09), wood); R = np.random.default_rng(no)
        for sx in (1, -1): box((sx * W * .49, fy - .6, bz + .52), (.05, 1.2, .80), dik); box((sx * W * .47, fy - 1.15, bz + 1.35), (.14, .14, 2.6 if q['up'] > 2 else 1.4), wood)
        red = [plain((.42, .025, .035), .7), plain((.045, .11, .025), .8)]
        for x in np.arange(-W * .44, W * .45, .30):
            for k in range(2): box((x + R.normal(0, .05), fy - 1.32 + R.normal(0, .04), bz + 1.0 + k * -.10 + R.normal(0, .03)), (.24, .22, .17), red[k], tuple(R.uniform(0, 3, 3)))
    bpy.ops.mesh.primitive_plane_add(size=80); g = bpy.context.object; g.data.materials.append(plain((.05, .10, .025), .95)); bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.join(); o = bpy.context.object; tri = o.modifiers.new('t', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t'); at = o.data.uv_layers.new(name='isik'); o.data.uv_layers.active = at
    import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if abs(f.normal.z) > .985 and f.calc_area() > 14], context='FACES'); bm.to_mesh(o.data); bm.free()   # hiç görünmeyen kat tavanları
    for u in o.data.uv_layers: u.active_render = u.name != 'isik'
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.0025, area_weight=0, correct_aspect=True, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT'); size = 1024 if not draft else 512; im = bpy.data.images.new('isik', size, size, float_buffer=True)
    for m in o.data.materials: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; m.node_tree.nodes.active = n
    s.cycles.samples = 96 if not draft else 12; s.render.bake.margin = 6; s.render.bake.use_selected_to_active = False; bpy.ops.object.bake(type='COMBINED', margin=6, use_clear=True); a = np.array(im.pixels[:], np.float32).reshape(size, size, 4)[::-1, :, :3] * 2.1; a = a / (1 + .30 * a); a = np.where(a < .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-6) ** (1 / 2.4) - .055); Image.fromarray((a.clip(0, 1) * 255).astype(np.uint8)).save(OUT / f'ev-{no}.webp', quality=82, method=6)
    me = o.data; uv = me.uv_layers['isik'].data; idx, V, U, I = {}, [], [], []; co = me.vertices
    for l in me.loops:
        t = (l.vertex_index, round(uv[l.index].uv.x, 5), round(uv[l.index].uv.y, 5))
        if t not in idx: idx[t] = len(V); V.append(co[l.vertex_index].co[:]); U.append(t[1:])
        I.append(idx[t])
    V, U = np.array(V), np.array(U); b = np.array([len(V), len(I)], np.uint32).tobytes() + (V[:, [0, 2, 1]] * [1, 1, -1] * 1000).round().astype(np.int16).tobytes(); b += b'\0' * (-len(b) % 4); b += (U.clip(0, 1) * 65535).round().astype(np.uint16).tobytes() + np.array(I, np.uint16).tobytes(); (OUT / f'ev-{no}.bin').write_bytes(b); print('ev', no, len(V), len(I) // 3, flush=True)
# ---- asfalt: R taneler, G ıslaklık ve su birikintisi, B çatlak ve yama
def asphalt():
    n = 512; u, v = np.meshgrid(np.arange(n) / n, np.arange(n) / n); per = lambda px, seed, o, rid=False: sum((lambda g: g)(noise_xy(u, v, px * 2 ** k, seed + k, rid)) * .55 ** k for k in range(o)); f = lambda a: (clip((a - np.percentile(a, 1)) / (np.percentile(a, 99) - np.percentile(a, 1)), 0, 1) * 255).astype(np.uint8)
    grain = np.random.default_rng(1).random((n, n)); from scipy.ndimage import gaussian_filter as gf; Image.fromarray(np.dstack([f(gf(grain, .8, mode='wrap') + .02 * per(24, 5, 4)), f(per(3, 20, 6)), f(per(4, 40, 6, True))])).save(OUT / 'asfalt.webp', quality=88, method=6)
def noise_xy(u, v, px, seed, ridge):
    from scipy.ndimage import map_coordinates
    m = map_coordinates(np.random.default_rng(seed).random((px, px)), [v * px, u * px], order=3, mode='grid-wrap') * 2 - 1; return 1 - np.abs(m) * 2 if ridge else m

def draw(name, path, draft):
    if name == 'duvar': cliff(path, draft)
    if name == 'yamac': cliff(path, draft, True)
    if name == 'ufuk': horizon(path, draft)
    if name == 'ufuk-orman': horizon(path, draft, True)
    if name in CARDS: card(name, path, draft)
    if name[:3] == 'ev-': house(int(name[-1]), draft)
    if name == 'asfalt': asphalt()
def pack(name, i):
    if name in ('duvar', 'yamac'):
        i = i.convert('RGBA'); a = np.array(i); al = a[..., 3]; rgb = a[..., :3].astype(np.float32); from scipy.ndimage import distance_transform_edt
        j = distance_transform_edt(al < 200, return_distances=False, return_indices=True); rgb = rgb[j[0], j[1]]; Image.fromarray(np.dstack([rgb.astype(np.uint8), al])).save(OUT / f'{name}.webp', quality=80, method=6, alpha_quality=70)
    if name[:4] == 'ufuk': i.convert('RGB').save(OUT / f'{name}.webp', quality=86, method=6)
    if name in CARDS: i = i.convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()); i.save(OUT / f'{name}.webp', quality=82, method=6); print(name, i.size)
if __name__ == '__main__':
    draft = '--taslak' in sys.argv; args = [a for a in sys.argv[1:] if a[:2] != '--']
    if '--ciz' in sys.argv: draw(args[0], args[1], draft); sys.exit()
    OUT.mkdir(parents=True, exist_ok=True); D = Path(tempfile.gettempdir()) / 'vadi'; D.mkdir(exist_ok=True)
    for n in args or ['duvar', 'yamac', 'ufuk', 'ufuk-orman', *CARDS, *[f'ev-{i}' for i in range(len(HOUSES))], 'asfalt']:
        p = D / f'{n}.png'; subprocess.run([sys.executable, __file__, '--ciz', n, str(p), *(['--taslak'] if draft else [])], check=True, stdout=subprocess.DEVNULL)
        if not draft and p.exists() and n[:3] != 'ev-' and n != 'asfalt': pack(n, Image.open(p))
        if n in ('duvar', 'yamac'): depth(n == 'yamac')
        print(n, flush=True)
