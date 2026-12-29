# Karlı dağ ve orman: gerçekçi görünen oyunların ortak doğa resimleri (HUP-320). Kullanım: python3 kis.py çıktı_klasörü [ad ...]
# Gerekenler: pip install bpy numpy scipy pillow. Güneş her resimde soldan ve biraz arkadan gelir; oyunun içindeki ışık da öyledir.
import math, random, sys, bpy, numpy as np
from mathutils import Matrix, Vector, noise
OUT = sys.argv[1]; WANT = sys.argv[2:] or ['cam-0', 'cam-1', 'cam-2', 'kaya-0', 'kaya-1', 'dag']; TAU = math.tau

def fresh(w, h, spp, clear=True, sun=(-.75, .34, .58)):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_denoising = True; c.max_bounces = 6; c.transparent_max_bounces = 8
    s.render.resolution_x, s.render.resolution_y = w, h; s.render.film_transparent = clear; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .1
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (.42, .60, 1, 1); b.inputs[1].default_value = .85
    l = bpy.data.lights.new('g', 'SUN'); l.energy = 5.2; l.color = (1, .86, .68); l.angle = .02; o = bpy.data.objects.new('g', l); s.collection.objects.link(o); o.rotation_euler = Vector(sun).to_track_quat('Z', 'Y').to_euler(); return s
def cam(loc, to, fov, ortho=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.angle = math.radians(fov); c.clip_end = 5000
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
def shot(name): s = bpy.context.scene; s.render.filepath = f'{OUT}/{name}.png'; s.render.image_settings.color_mode = 'RGBA'; bpy.ops.render.render(write_still=True)
def mesh(name, v, f, m, smooth=True):
    d = bpy.data.meshes.new(name); d.from_pydata([tuple(map(float, p)) for p in v], [], f); d.materials.append(m); d.polygons.foreach_set('use_smooth', [smooth] * len(d.polygons)); d.update(); return d
def put(d, mx): o = bpy.data.objects.new('o', d); bpy.context.scene.collection.objects.link(o); o.matrix_world = mx; return o
def mat(name, col, rough=.6, sss=0, var=0, scale=4, bump=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Base Color'].default_value = (*col, 1)
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.35, .5, .8); b.inputs['Subsurface Scale'].default_value = .12
    if var or bump:
        n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 8; g = t.nodes.new('ShaderNodeTexCoord'); t.links.new(g.outputs['Object'], n.inputs['Vector'])
        if var: r = t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7; r.color_ramp.elements[0].color = (*[c * (1 - var) for c in col], 1); r.color_ramp.elements[1].color = (*[min(1, c * (1 + var)) for c in col], 1); t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Base Color'])
        if bump: q = t.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; t.links.new(n.outputs[0], q.inputs['Height']); t.links.new(q.outputs[0], b.inputs['Normal'])
    return m
SNOW = lambda: mat('kar', (.93, .95, 1), .55, .25, 0, 9, .15)

# ---- ladin: her dal ince iğnelerden örülür, üst yüzüne kar oturur
def spray(seed, needle, snow, L=1.0):
    R = random.Random(seed); v, f, sv, sf = [], [], [], []
    def needles(a, b, r):
        d = (b - a); n = int(d.length * 330); x = d.normalized(); s = x.cross(Vector((0, 0, 1))).normalized(); u = s.cross(x)
        for i in range(n):
            t = i / n; p = a.lerp(b, t); th = R.uniform(-.5, math.pi + .5) if R.random() < .72 else R.uniform(0, TAU); o = s * math.cos(th) + u * math.sin(th) * .55; q = p + (o * .85 + x * .65).normalized() * r * R.uniform(.7, 1.1) * (1 - .35 * t); w = x.cross(q - p).normalized() * .0062; k = len(v); v.extend([p - w, p + w, q]); f.append((k, k + 1, k + 2))
    def fluff(a, b, r):   # karın yastığı
        n, m = 9, 8; k = len(sv); d = b - a; x = d.normalized(); s = x.cross(Vector((0, 0, 1))).normalized(); u = s.cross(x)
        for i in range(n):
            t = i / (n - 1); p = a.lerp(b, t); e = r * math.sin(math.pi * min(1, t * .9 + .08)) ** .5 * (.75 + .5 * noise.noise(p * 7 + Vector((seed, 0, 0))))
            for j in range(m): th = j / m * TAU; h = math.sin(th); sv.append(p + s * math.cos(th) * e * 1.05 + u * (h * e * (.55 if h > 0 else .10) + .020))
        for i in range(n - 1):
            for j in range(m): sf.append((k + i * m + j, k + i * m + (j + 1) % m, k + (i + 1) * m + (j + 1) % m, k + (i + 1) * m + j))
        sf.append(tuple(k + j for j in range(m))[::-1]); sf.append(tuple(k + (n - 1) * m + j for j in range(m)))
    P = [Vector((L * t, 0, -.30 * L * t + .20 * L * t * t)) for t in [i / 7 for i in range(8)]]
    for i in range(7):
        needles(P[i], P[i + 1], .13)
        if i > 0: fluff(P[i], P[i + 1].lerp(P[i], -.15), .06)
        if i < 6:
            for s in (-1, 1): l = L * (.44 - .055 * i) * R.uniform(.8, 1.15); a = P[i].lerp(P[i + 1], R.random()); b = a + Vector((l * .72, s * l * .72, -.10 * l + R.uniform(-.03, .03))); needles(a, b, .115); R.random() < .62 and fluff(a.lerp(b, .15), b, .055)
    return mesh('i', v, f, needle, False), mesh('k', sv, sf, snow)
def tree(seed, H=6.0, load=.92):
    R = random.Random(seed); needle, bark, snow = mat('igne', (.032, .075, .040), .55, 0, .5, 3), mat('kabuk', (.13, .08, .05), .9, 0, .4, 9, .6), SNOW(); S = [spray(seed * 10 + i, needle, snow) for i in range(4)]
    n = 14; tv = [(math.cos(a) * .13 * (1 - z / H) ** .9 + .0, math.sin(a) * .13 * (1 - z / H) ** .9, z) for z in np.linspace(0, H, 12) for a in np.linspace(0, TAU, n, False)]; put(mesh('g', tv, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(11) for j in range(n)], bark), Matrix())
    z, a = .55, 0.
    while z < H - .06:
        t = z / H; reach = (H * .255) * (1 - t) ** .82 * R.uniform(.82, 1.12) + .10; a += 2.4; i = R.randrange(4); tilt = .10 + .30 * (1 - t) - .75 * max(0, t - .72) / .28 * .9
        mx = Matrix.Translation((0, 0, z)) @ Matrix.Rotation(a + R.uniform(-.3, .3), 4, 'Z') @ Matrix.Rotation(tilt + R.uniform(-.1, .1), 4, 'Y') @ Matrix.Scale(reach, 4); put(S[i][0], mx)
        if R.random() < load: put(S[i][1], mx)
        z += .021 + .012 * (1 - t)
# ---- kaya: gürültüyle yontulmuş, tepesi karlı
def carve(seed, sub=7, r=(1.25, .95, .8)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o = bpy.context.object; off = Vector((seed * 7.3, seed * 3.1, 0))
    for v in o.data.vertices:
        d = v.co.normalized(); k = 1 + .30 * noise.noise(d * 1.4 + off); c = noise.voronoi(d * 1.9 + off)[0]; k += .28 * (c[1] - c[0]) - .10; k += .07 * noise.fractal(d * 5 + off, .7, 2.2, 5); v.co = Vector((d.x * r[0], d.y * r[1], max(-.12, d.z * r[2]))) * k
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
def rock(seed):
    o = carve(seed); m = mat('tas', (.17, .15, .14), .85, 0, .55, 3.2, .9); o.data.materials.append(m); t = m.node_tree; b = t.nodes['Principled BSDF']; col = b.inputs['Base Color'].links[0].from_socket
    g, sp, n, ad, rm, mx = [t.nodes.new(k) for k in ('ShaderNodeNewGeometry', 'ShaderNodeSeparateXYZ', 'ShaderNodeTexNoise', 'ShaderNodeMath', 'ShaderNodeValToRGB', 'ShaderNodeMixRGB')]; n.inputs['Scale'].default_value = 3; n.inputs['Detail'].default_value = 6; t.links.new(g.outputs['True Normal'], sp.inputs[0]); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .7; t.links.new(n.outputs[0], ad.inputs[0]); t.links.new(sp.outputs[2], ad.inputs[2]); rm.color_ramp.elements[0].position = 1.06; rm.color_ramp.elements[1].position = 1.12; t.links.new(ad.outputs[0], rm.inputs[0]); t.links.new(rm.outputs[0], mx.inputs[0]); t.links.new(col, mx.inputs[1]); mx.inputs[2].default_value = (.92, .95, 1, 1); t.links.new(mx.outputs[0], b.inputs['Base Color'])
    s = SNOW(); bpy.ops.object.duplicate(); q = bpy.context.object; q.data = q.data.copy(); q.data.materials.clear(); q.data.materials.append(s); q.data.update(); N = [v.normal.copy() for v in q.data.vertices]
    for v, w in zip(q.data.vertices, N): v.co += Vector((0, 0, .11)) * max(0, min(1, (w.z - .62) * 3.6 + .8 * noise.noise(v.co * 2.6))) - Vector((0, 0, .035))
# ---- uzak manzara: aşınmış sıradağlar, eteklerinde orman, arada pus
def ridge(x, y, seed):
    h, a, f = 0, 1., 1.; w = 1.
    for i in range(9): n = 1 - abs(noise.noise(Vector((x * f + seed, y * f + i * 9.1, seed)))) * 1.55; n = max(0, n) ** (1.25 if i < 2 else 1.9) * w; w = min(1, max(0, n * 1.8)); h += n * a; a *= .44; f *= 2.07
    return h
def range_(name, y0, depth, width, high, seed, hazy, freq, res=(900, 260), rugged=.05, white=.82):
    nx, ny = res; v = []
    for j in range(ny):
        for i in range(nx): x = (i / (nx - 1) - .5) * width; t = j / (ny - 1); y = y0 + t * depth; e = math.sin(math.pi * min(1, t * .62)) ** 1.1; z = ridge(x * freq, y * freq, seed) * high * e * (.72 + .5 * noise.noise(Vector((x * freq * .35 + seed, 3, 0)))); v.append((x, y, z - high * .06))
    Z = np.array([p[2] for p in v]).reshape(ny, nx); lim = 1.15 * width / nx; ly = 1.15 * depth / ny   # dik yamaçtan taş dökülür: iğne gibi tepeler dağ olur
    for _ in range(90):
        for ax, l in ((0, ly), (1, lim)): d = np.diff(Z, axis=ax); m_ = np.sign(d) * np.maximum(0, np.abs(d) - l) * .24; pad = [[0, 0], [0, 0]]; pad[ax] = [0, 1]; a_ = np.pad(m_, pad); pad[ax] = [1, 0]; Z += a_ - np.pad(m_, pad)
    v = [(x, y, float(z) + high * rugged * (noise.fractal(Vector((x * freq * 5, y * freq * 5, seed)), .65, 2.1, 7) - .5 * abs(noise.noise(Vector((x * freq * 9 + z * .02, y * freq * 3, 7)))))) for (x, y, _), z in zip(v, Z.ravel())]
    m = mat(name, (.5, .5, .5), .8); t = m.node_tree; b = t.nodes['Principled BSDF']; out = t.nodes['Material Output']; g, sp, n, ad, rm, em, mx, cd, mp = [t.nodes.new(k) for k in ('ShaderNodeNewGeometry', 'ShaderNodeSeparateXYZ', 'ShaderNodeTexNoise', 'ShaderNodeMath', 'ShaderNodeValToRGB', 'ShaderNodeEmission', 'ShaderNodeMixShader', 'ShaderNodeCameraData', 'ShaderNodeMath')]
    n.inputs['Scale'].default_value = .11; n.inputs['Detail'].default_value = 9; t.links.new(g.outputs['Position'], n.inputs['Vector']); t.links.new(g.outputs['Normal'], sp.inputs[0]); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .55; t.links.new(n.outputs[0], ad.inputs[0]); t.links.new(sp.outputs[2], ad.inputs[2]); r = rm.color_ramp; r.elements[0].position = white; r.elements[0].color = (.085, .085, .10, 1); r.elements[1].position = white + .11; r.elements[1].color = (.90, .93, 1, 1); t.links.new(ad.outputs[0], rm.inputs[0]); t.links.new(rm.outputs[0], b.inputs['Base Color'])
    em.inputs[0].default_value = (.44, .62, .95, 1); em.inputs[1].default_value = .9; mx.inputs[0].default_value = hazy; t.links.new(b.outputs[0], mx.inputs[1]); t.links.new(em.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], out.inputs[0])
    d = mesh(name, v, [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)], m); put(d, Matrix()); return v
def slim(seed, needle, snow):   # uzak ladin: az yüzlü, tepesi karlı
    R = random.Random(seed); v, f, sv, sf = [], [], [], []; z = .5
    while z < 6:
        t = z / 6; r = 1.35 * (1 - t) ** .85 + .05
        for i in range(9):
            a = i / 9 * TAU + z * 3 + R.uniform(-.2, .2); e = r * R.uniform(.75, 1.15); w = .17 * (1.4 - t); c, s = math.cos(a), math.sin(a); k = len(v); q = [(c * .05, s * .05, z + .22), (c * e * .6 - s * w * e, s * e * .6 + c * w * e, z - .06), (c * e, s * e, z - .22), (c * e * .6 + s * w * e, s * e * .6 - c * w * e, z - .06)]; v += q; f.append((k, k + 1, k + 2, k + 3))
            if R.random() < .8: k = len(sv); sv += [(x * .93, y * .93, h + .045) for x, y, h in q]; sf.append((k, k + 1, k + 2, k + 3))
        z += .24
    return mesh('u', v, f, needle, False), mesh('w', sv, sf, snow, False)
def mountains():
    s = fresh(2048, 900, 80, sun=(-.86, -.12, .44)); cam((0, 0, 26), (0, 100, 34), 62); range_('uzak', 900, 800, 2800, 330, 4.2, .34, .0026, (1500, 440), .085, .60); range_('orta', 420, 420, 1500, 95, 11.7, .20, .0060, (1100, 330), .09, .72)
    v = range_('yakin', 70, 330, 900, 30, 23.1, .07, .010); needle, snow = mat('n', (.030, .062, .045), .8), mat('s', (.85, .9, 1), .8); T = [slim(i, needle, snow) for i in range(5)]; R = random.Random(5); k = 0
    while k < 15000:
        x, y, z = v[R.randrange(len(v))]; 
        if noise.noise(Vector((x * .02, y * .02, 5))) + R.uniform(-.25, .5) < .05: continue
        a, b = T[R.randrange(5)]; mx = Matrix.Translation((x + R.uniform(-.6, .6), y + R.uniform(-.6, .6), z - .3)) @ Matrix.Rotation(R.uniform(0, TAU), 4, 'Z') @ Matrix.Scale(R.uniform(.55, 1.25), 4); put(a, mx); put(b, mx); k += 1
for n in WANT:
    if n.startswith('cam'): i = int(n[-1]); fresh(640, 1024, 96); tree(3 + i * 5, load=[.72, .55, .80][i]); cam((0, -30, 5.2), (0, 0, 2.97), 1, 6.35)
    elif n.startswith('kaya'): i = int(n[-1]); fresh(640, 480, 128); rock(2 + i * 3); cam((0, -8, 3.4), (0, 0, .35), 22)
    else: mountains()
    shot(n)
