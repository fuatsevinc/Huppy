# "Robot rallisi" oyununun dünyasını üretir (src/engine/racer3d.js). Kullanım: python3 tools/ralli/yap.py [ad ...]. Gerekenler: pip install bpy scikit-image scipy pillow
# Araba kodla yontulur (araba.bin), ağaçlar ve ufuk Cycles ile çizilir; dışarıdan resim, marka ya da model alınmaz.
import importlib.util, math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'ralli'
sys.path[:0] = [str(HERE.parent / 'yaban')]
CARDS = {'agac-0': 640, 'agac-1': 640, 'cam-0': 700, 'cam-1': 700, 'cali': 420}
def load(n):
    q = importlib.util.spec_from_file_location('yap_' + n, HERE.parent / n / 'yap.py'); m = sys.modules['yap_' + n] = importlib.util.module_from_spec(q); q.loader.exec_module(m); return m

# ---- araba: x sağ, y yukarı, ileri -z; birim metre
def ell(P, c, r): q = (P - np.array(c)) / np.array(r); n = np.linalg.norm(q, axis=-1); m = np.linalg.norm(q / np.array(r), axis=-1); return n * (n - 1) / np.maximum(m, 1e-6)
def box(P, c, h, r=.03): q = np.abs(P - np.array(c)) - (np.array(h) - r); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
def rod(P, a, b, r): a, b = np.array(a, float), np.array(b, float); d = b - a; k = np.clip((P - a) @ d / (d @ d), 0, 1); return np.linalg.norm(P - a - k[..., None] * d, axis=-1) - r
def add(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def cut(a, b, k): h = np.clip(.5 - .5 * (a + b) / k, 0, 1); return a * (1 - h) - b * h + k * h * (1 - h)
AXLE = [(-.94, .36, .30), (.92, .41, .34)]   # z, yarıçap, genişlik; racer3d.js içindeki tekerleklerle aynı
def both(P): return np.concatenate([np.abs(P[..., :1]), P[..., 1:]], -1)
def body(P):
    Q = both(P); d = box(Q, (0, .47, .12), (.56, .20, .98), .17); d = add(d, ell(Q, (0, .49, -.82), (.50, .23, .74)), .14); d = add(d, ell(Q, (0, .60, .86), (.56, .30, .58)), .16); d = add(d, box(Q, (.66, .38, .0), (.17, .13, .52), .10), .08)
    d = add(d, ell(Q, (.76, .55, -.94), (.215, .30, .54)), .11); d = add(d, ell(Q, (.77, .63, .92), (.245, .34, .60)), .13); d = add(d, ell(Q, (0, .92, .82), (.20, .26, .46)), .10)
    for z, r, _ in AXLE: d = cut(d, np.maximum(np.hypot(Q[..., 1] - r, Q[..., 2] - z) - r * 1.17, .555 - Q[..., 0]), .03)
    d = cut(d, ell(P, (0, .945, .10), (.443, .505, .603)), .04); d = cut(d, box(Q, (0, .40, -1.52), (.27, .06, .16), .03), .03); d = cut(d, box(Q, (.66, .43, -.53), (.10, .06, .09), .02), .02)
    wing = add(box(P, (0, 1.17, 1.30), (.74, .028, .19), .026), box(Q, (.74, 1.12, 1.30), (.026, .13, .24), .024), .02); return np.minimum(d, wing)
def trim(P):
    Q = both(P); d = box(Q, (0, .235, .0), (.60, .045, 1.25), .03); d = np.minimum(d, box(Q, (.80, .23, 0), (.05, .04, .50), .03)); d = np.minimum(d, box(Q, (0, .30, -1.50), (.50, .035, .14), .03)); d = np.minimum(d, box(Q, (0, .40, -1.40), (.25, .055, .04), .01))
    d = np.minimum(d, rod(Q, (.38, .60, .66), (.31, 1.25, .60), .033)); d = np.minimum(d, rod(Q, (0, 1.36, .60), (.18, 1.36, .60), .033)); d = np.minimum(d, rod(Q, (.18, 1.36, .60), (.31, 1.25, .60), .033)); d = np.minimum(d, rod(Q, (.31, 1.22, .60), (.40, .72, 1.12), .026))
    d = np.minimum(d, rod(Q, (.34, .78, 1.12), (.36, 1.16, 1.28), .022)); d = np.minimum(d, box(Q, (0, .33, 1.44), (.46, .07, .06), .03)); d = np.minimum(d, np.maximum(rod(Q, (.22, .47, 1.20), (.22, .49, 1.56), .068), -rod(Q, (.22, .49, 1.45), (.22, .49, 1.7), .048)))
    for z, r, w in AXLE: d = np.minimum(d, rod(Q, (0, r, z), (.72, r, z), .045))
    return np.minimum(d, np.maximum(ell(P, (0, .90, .10), (.445, .47, .605)), -ell(P, (0, .95, .10), (.42, .47, .585))) + np.maximum(0, P[..., 1] - .74) * 4)
def car(lo=(-1.08, .12, -1.75), hi=(1.08, 1.48, 1.72)):
    import bpy
    from skimage.measure import marching_cubes
    whole = lambda P: np.minimum(body(P), trim(P)); parts = []
    for f, step, ratio in ((body, .020, .13), (trim, .018, .11)):
        lo, hi = np.array(lo, float), np.array(hi, float); ax = [np.arange(a, b, step, dtype=np.float32) for a, b in zip(lo, hi)]; D = np.stack([f(np.stack(np.meshgrid([x], ax[1], ax[2], indexing='ij'), -1))[0] for x in ax[0]]); v, F, _, _ = marching_cubes(D, 0, spacing=(step,) * 3); v = v + lo
        bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('a'); me.from_pydata(v.tolist(), [], F.tolist()); o = bpy.data.objects.new('a', me); bpy.context.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = ratio; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); v = np.array([q.co[:] for q in e.vertices]); F = np.array([t.vertices[:] for t in e.loop_triangles])
        g = np.stack([f(v + d) - f(v - d) for d in np.eye(3) * .004], -1); g /= np.linalg.norm(g, axis=1)[:, None] + 1e-9; T = v[F]; fn = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); wrong = (fn * g[F].mean(1)).sum(1) < 0; F[wrong] = F[wrong][:, ::-1]
        # Köşe karanlığı: yüzeyden dışarı çıkıldıkça boşluğun ne kadar az açıldığı. Yer de sayılır.
        ao = np.ones(len(v))
        for h in (.03, .07, .14, .26, .42): q = v + g * h; ao -= np.clip(h - np.minimum(whole(q), q[:, 1]), 0, None) / h * .23
        parts.append((v, g, ao.clip(0, 1), F)); print(f.__name__, len(v), len(F), flush=True)
    b = np.array([x for v, _, _, F in parts for x in (len(v), len(F))], np.uint32).tobytes()
    for v, g, ao, F in parts: b += (v * 16000).round().astype(np.int16).tobytes(); b += b'\0' * (-len(b) % 4); b += np.c_[(g * 127).round().astype(np.int8).view(np.uint8), (ao * 255).astype(np.uint8)].tobytes(); b += F.astype(np.uint16).tobytes(); b += b'\0' * (-len(b) % 4)
    (OUT / 'araba.bin').write_bytes(b); print('araba.bin', len(b))

# ---- ufuk: yeşil tepeler, orman ve uzakta sıradağlar; 360 derece, -10 ile 62 derece arası
def horizon(path):
    import bpy
    from scipy.ndimage import map_coordinates
    from kit import fresh, sun, mat, mesh
    s = fresh(4096, 820, 40, False, .1); s.cycles.max_bounces = 3; na, nr = 2600, 620; az = np.linspace(-math.pi, math.pi, na); rad = np.geomspace(300, 30000, nr); A_, R_ = np.meshgrid(az, rad); X, Y = np.sin(A_) * R_, np.cos(A_) * R_
    def vec(f, o, seed, ridge=True):
        out, amp, w, rng = 0, 1, 1, np.random.default_rng(seed)
        for k in range(o):
            g = rng.random((256, 256)); n = map_coordinates(g, [(X * f + 97 * k) % 256, (Y * f + 53 * k) % 256], order=3, mode='grid-wrap') * 2 - 1
            if ridge: n = np.clip(1 - np.abs(n) * 1.55, 0, 1) ** 2 * w; w = np.clip(n * 1.7, 0, 1)
            out = out + n * amp; amp *= .5; f *= 2.03
        return out
    far = np.clip((R_ - 7000) / 9000, 0, 1); far = far * far * (3 - 2 * far); hill = vec(1 / 2600, 4, 3, False); mt = vec(1 / 6200, 9, 12); n1 = vec(1 / 420, 6, 21, False)
    H = -60 + np.clip((R_ - 300) / 3500, 0, 1) * (170 + 330 * hill) + far * (250 + 3300 * mt) + 18 * n1; dHr = np.gradient(H, axis=0) / np.gradient(R_, axis=0); dHa = np.gradient(H, axis=1) / (np.gradient(A_, axis=1) * R_); steep = 1 / np.sqrt(1 + dHr ** 2 + dHa ** 2)
    grain = np.random.default_rng(4).random(H.shape); patch = vec(1 / 900, 4, 31, False); grass = np.array([.115, .185, .040]) * (1 - .35 * np.clip(patch, 0, 1))[..., None] + np.array([.16, .13, .02]) * np.clip(patch - .1, 0, 1)[..., None]; C = grass * (1 + .25 * n1)[..., None]
    wood = np.clip((vec(1 / 1500, 5, 41, False) + .10) * 9, 0, 1) * np.clip((1500 - H) / 400, 0, 1); C = C * (1 - wood[..., None]) + np.array([.026, .058, .020]) * (.55 + 1.1 * grain)[..., None] * wood[..., None]
    rock = np.clip((H - 1150 + 260 * n1) / 350, 0, 1); C = C * (1 - rock[..., None]) + (np.array([.17, .165, .17]) * (1 + .5 * n1)[..., None]) * rock[..., None]; snow = np.clip((H - 1750 + 420 * n1) / 260, 0, 1) * np.clip((steep - .50 + .1 * n1) * 6, 0, 1); C = C * (1 - snow[..., None]) + np.array([.84, .88, .95]) * snow[..., None]
    H = H + wood * 17 * grain; Hz = np.clip(1 - np.exp(-(R_ / 17000) ** 1.2), 0, .93); i = np.arange((nr - 1) * na).reshape(nr - 1, na)[:, :-1].ravel(); F = np.c_[i, i + 1, i + na + 1, i + na]
    def m(N, L):
        q = N.new('ShaderNodeBsdfDiffuse'); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; L.new(a.outputs['Color'], q.inputs[0]); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (.50, .66, .86, 1); e.inputs[1].default_value = .92; z = N.new('ShaderNodeAttribute'); z.attribute_name = 'sis'; x = N.new('ShaderNodeMixShader'); L.new(z.outputs['Fac'], x.inputs[0]); L.new(q.outputs[0], x.inputs[1]); L.new(e.outputs[0], x.inputs[2]); return x.outputs[0]
    o = mesh('dag', np.c_[X.ravel(), Y.ravel(), H.ravel()], F, C.reshape(-1, 3).clip(0, 1), mat('dag', m)); at = o.data.attributes.new('sis', 'FLOAT', 'POINT'); at.data.foreach_set('value', Hz.ravel().astype(np.float32)); sun((.62, .45, -.64), 4.6, (1, .90, .74), .6)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; N.clear(); out = N.new('ShaderNodeOutputWorld'); bg = N.new('ShaderNodeBackground'); g = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Generated'], sp.inputs[0]); ramp = N.new('ShaderNodeValToRGB'); L.new(sp.outputs[2], ramp.inputs[0]); E = ramp.color_ramp.elements; E[0].position = 0; E[0].color = (.70, .82, .93, 1); E[1].position = .8; E[1].color = (.050, .165, .50, 1); e = E.new(.18); e.color = (.32, .54, .86, 1)
    # Kümelenmiş yaz bulutları: iki ölçekli gürültü, altları hafif gri.
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.5, 1.5, 4.6); L.new(g.outputs['Generated'], mp.inputs[0]); t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 2.3; t.inputs['Detail'].default_value = 14; t.inputs['Roughness'].default_value = .57; t.inputs['Distortion'].default_value = .2; L.new(mp.outputs[0], t.inputs[0]); c = N.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].position = .53; c.color_ramp.elements[1].position = .66; L.new(t.outputs[0], c.inputs[0]); tone = N.new('ShaderNodeValToRGB'); q = tone.color_ramp.elements; q[0].position = .56; q[0].color = (1, .98, .95, 1); q[1].position = .80; q[1].color = (.62, .69, .80, 1); L.new(t.outputs[0], tone.inputs[0])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(c.outputs[0], mx.inputs[0]); L.new(ramp.outputs[0], mx.inputs[6]); L.new(tone.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], bg.inputs[0]); L.new(bg.outputs[0], out.inputs[0])
    k = bpy.data.cameras.new('k'); k.type = 'PANO'; k.panorama_type = 'EQUIRECTANGULAR'; k.longitude_min, k.longitude_max, k.latitude_min, k.latitude_max = -math.pi, math.pi, math.radians(-10), math.radians(62); k.clip_end = 80000; o = bpy.data.objects.new('k', k); bpy.context.collection.objects.link(o); o.rotation_euler = (math.pi / 2, 0, 0); s.camera = o; s.render.filepath = path; s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)

def bush():
    from kit import plain, sphere
    C, D = load('cit'), load('dag'); R = np.random.default_rng(8); P, N = [], []
    for c, r in (((0, 0, .30), .34), ((-.36, .05, .22), .26), ((.38, -.04, .24), .27), ((.1, -.2, .2), .24)): sphere(c, r * .84, plain((.012, .028, .006), .95)); n = int(15000 * r * r); d = R.normal(0, 1, (n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; P.append(np.array(c) + d * (r * R.uniform(.84, 1.15, (n, 1)))); N.append(d)
    P, N = np.concatenate(P), np.concatenate(N); m = P[:, 2] > 0; P, N = P[m], N[m]; n = len(P); C.leaves(P, N * .6 + R.normal(0, .55, (n, 3)) + [0, 0, .2], N + R.normal(0, .35, (n, 3)), R.uniform(.05, .09, n), C.green(R, n, .5), wide=.32)
def icon(path):
    """Oyunun simgesi: turkuaz yarış arabası, önden yandan."""
    import bpy
    from skimage.measure import marching_cubes
    from kit import fresh, sun, render, plain, sphere, camera, mesh, mat
    Y = load('yol'); fresh(900, 900, 96, True, .1); Y.heaven(); sun((.35, .75, -.62), 3.6, (1, .90, .76), 4); up = lambda v: np.c_[v[:, 0], v[:, 2], v[:, 1]]   # oyundaki ileri (-z) burada -y olur
    def b(N, L):
        g = N.new('ShaderNodeNewGeometry'); x = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], x.inputs[0]); a = N.new('ShaderNodeMath'); a.operation = 'ABSOLUTE'; L.new(x.outputs[0], a.inputs[0]); r = N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; L.new(a.outputs[0], r.inputs[0]); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.85, .86, .87, 1); e[1].position = .19; e[1].color = (.02, .02, .025, 1); q = e.new(.215); q.color = (.008, .48, .55, 1); s = N.new('ShaderNodeBsdfPrincipled'); L.new(r.outputs[0], s.inputs['Base Color']); s.inputs['Roughness'].default_value = .28; s.inputs['Coat Weight'].default_value = 1; return s.outputs[0]
    for f, m in ((body, mat('boya', b)), (trim, plain((.03, .03, .035), .45))):
        step = .012; ax = [np.arange(a, b_, step, dtype=np.float32) for a, b_ in ((-1.08, 1.08), (.12, 1.48), (-1.75, 1.72))]; D = np.stack([f(np.stack(np.meshgrid([x], ax[1], ax[2], indexing='ij'), -1))[0] for x in ax[0]]); v, F, _, _ = marching_cubes(D, 0, spacing=(step,) * 3); mesh(f.__name__, up(v + [-1.08, .12, -1.75]), F, None, m)
    rub, rim = plain((.012, .012, .014), .8), plain((.75, .78, .82), .22, Metallic=1.)
    for z, r, w in AXLE:
        for s in (1, -1):
            for rr, ww, m in ((r, w, rub), (r * .60, w * 1.03, rim), (r * .50, w * 1.05, rub), (r * .16, w * 1.10, rim)): bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=rr, depth=ww, location=(s * .75, z, r), rotation=(0, math.pi / 2, 0)); o = bpy.context.object; bv = o.modifiers.new('b', 'BEVEL'); bv.width = .03 if m is rub else .01; bv.segments = 4; o.data.shade_smooth(); o.data.materials.append(m)
            for i in range(5): a = i * 2 * math.pi / 5; bpy.ops.mesh.primitive_cube_add(size=1, location=(s * .75, z + math.sin(a) * r * .3, r + math.cos(a) * r * .3), rotation=(-a, 0, 0)); o = bpy.context.object; o.scale = (w * 1.075, r * .15, r * .58); o.data.materials.append(rim)
    white, dark, teal, glow = plain((.88, .89, .90), .3, Coat_Weight=.5), plain((.01, .01, .02), .1, Coat_Weight=1.), plain((.02, .55, .60), .3), plain((.1, .9, 1), .3, Emission_Color=(.1, .85, 1, 1), Emission_Strength=2.2)
    sphere((0, .22, .92), .27, white, (1, .8, 1.1)); sphere((0, .10, 1.42), .36, white, (1, .92, .88)); sphere((0, -.055, 1.41), .28, dark, (1, .68, .74)); sphere((0, .10, 1.80), .05, teal)
    for s in (1, -1): sphere((s * .11, -.235, 1.43), .045, glow, (.8, .4, 1.3)); sphere((s * .36, .10, 1.41), .09, teal, (.55, 1, 1)); sphere((s * .74, -1.395, .60), .085, plain((1, .95, .8), .1, Emission_Color=(1, .93, .75, 1), Emission_Strength=1.5), (1, .55, .9))
    camera((3.6, -8.2, 3.3), (0, .02, .80), 24.5); render(path)
def draw(name, path):
    if name == 'simge': return icon(path)
    if name == 'ufuk': return horizon(path)
    import bpy
    from kit import fresh, sun, render, sky, plain
    Y = load('yol'); fresh(900, 1000 if name != 'cali' else 640, 64, True, .15); sky((.45, .62, .95), .85); sun((.55, .42, -.62), 4.4, (1, .90, .74), 2)
    bpy.ops.mesh.primitive_plane_add(size=30); g = bpy.context.object; g.data.materials.append(plain((.10, .15, .05), .95)); g.visible_camera = False; high = {'agac-0': 2.0, 'agac-1': 2.2, 'cam-0': 2.35, 'cam-1': 2.35, 'cali': .8}[name]
    c = bpy.data.cameras.new('k'); c.type = 'ORTHO'; c.ortho_scale = max(high * 1.05, 1.5); o = bpy.data.objects.new('k', c); bpy.context.collection.objects.link(o); e = math.radians(5); o.location = (0, -20 * math.cos(e), high / 2 + 20 * math.sin(e)); o.rotation_euler = (math.pi / 2 - e, 0, 0); bpy.context.scene.camera = o
    if name[:4] == 'agac': Y.leafy(name)
    elif name == 'cali': bush()
    else:
        Y.thing('cam')
        if name[-1] == '1':
            for q in bpy.context.scene.objects:
                if q.type != 'CAMERA' and q.type != 'LIGHT' and q is not g: q.rotation_euler[2] += 2.1; q.scale = (.80, .80, 1.0)
    render(path)
if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == '--ciz': draw(sys.argv[2], sys.argv[3]); sys.exit()
    OUT.mkdir(parents=True, exist_ok=True); T = Path(tempfile.gettempdir()) / 'ralli'; T.mkdir(exist_ok=True)
    for n in sys.argv[1:] or [*CARDS, 'ufuk', 'araba', 'simge']:
        if n == 'araba': car(); continue
        p = T / f'{n}.png'; subprocess.run([sys.executable, __file__, '--ciz', n, str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p)
        if n == 'simge': i = i.convert('RGBA'); i = i.crop(i.getbbox()); k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); i = k.resize((512, 512), Image.LANCZOS); i.save(OUT.parent / 'sprites' / 'yaris-arabasi.webp', quality=86, method=6)
        elif n == 'ufuk': i = i.convert('RGB'); i.save(OUT / 'ufuk.webp', quality=84, method=6)
        else: i = i.convert('RGBA'); a = i.getchannel('A').point(lambda v: 255 if v > 10 else 0); i = i.crop(a.getbbox()); k = min(1, CARDS[n] / max(i.size)); i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS); i.save(OUT / f'{n}.webp', quality=84, method=6)
        print(n, i.size, flush=True)
