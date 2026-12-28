# Hayvanları kodla yontar ve tüylendirir: parçalar yumuşak birleşir (SDF), yüzey ağa çevrilir, tüyler tek tek ekilir, Cycles ile çizilir.
# Birim yoktur, hayvan aşağı yukarı 2 birimdir. -y kameraya bakar, z yukarıdır.
import bpy, math, numpy as np
from mathutils import Vector
from skimage.measure import marching_cubes
A = np.array

def ball(c, r, col, fur=.06, comb=(0, .3, -1), k=.08, rot=(0, 0, 0)): return dict(t='b', c=A(c, float), r=A(r if hasattr(r, '__len__') else (r,) * 3, float), col=A(col, float), fur=fur, comb=A(comb, float), k=k, rot=rot)
def bone(a, b, ra, rb, col, fur=.05, comb=None, k=.06): a, b = A(a, float), A(b, float); return dict(t='c', a=a, b=b, ra=ra, rb=rb, col=A(col, float), fur=fur, comb=A(comb, float) if comb is not None else b - a, k=k)
def chain(pts, rs, col, **o): return [bone(pts[i], pts[i + 1], rs[i], rs[i + 1], col, **o) for i in range(len(pts) - 1)]
def mirror(parts):
    out = []
    for p in parts:
        q = dict(p); f = A([-1, 1, 1.])
        for n in ('c', 'a', 'b', 'comb'):
            if n in q: q[n] = q[n] * f
        if 'rot' in q: q['rot'] = (q['rot'][0], -q['rot'][1], -q['rot'][2])
        out += [p, q]
    return out
def rotm(r):
    x, y, z = r; cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    return A([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]).T @ A([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]).T @ A([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]).T
def dist(p, P):
    if p['t'] == 'b':
        q = (P - p['c']) @ rotm(p['rot']).T.astype(P.dtype); n = np.linalg.norm(q / p['r'], axis=-1); m = np.linalg.norm(q / p['r'] ** 2, axis=-1); return n * (n - 1) / np.maximum(m, 1e-6)
    ab = p['b'] - p['a']; h = np.clip((P - p['a']) @ ab / (ab @ ab), 0, 1); return np.linalg.norm(P - p['a'] - h[..., None] * ab, axis=-1) - (p['ra'] + (p['rb'] - p['ra']) * h)
def field(parts, P):
    d = None
    for p in parts:
        e = dist(p, P)
        if d is None: d = e; continue
        k = p['k']; h = np.clip(.5 + .5 * (d - e) / k, 0, 1); d = d * (1 - h) + e * h - k * h * (1 - h)
    return d
def blend(parts, P, soft=.035):
    D = np.stack([dist(p, P) for p in parts]); w = np.exp(-np.clip(D - D.min(0), 0, 1) / soft); w /= w.sum(0)
    g = lambda n: np.tensordot(w.T, np.stack([np.atleast_1d(p[n]) for p in parts]).astype(float), 1); return g('col'), g('fur')[:, 0], g('comb')
def surface(parts, step=.02):
    lo = np.min([np.minimum(p['a'], p['b']) - max(p['ra'], p['rb']) if p['t'] == 'c' else p['c'] - p['r'].max() for p in parts], 0) - .1; hi = np.max([np.maximum(p['a'], p['b']) + max(p['ra'], p['rb']) if p['t'] == 'c' else p['c'] + p['r'].max() for p in parts], 0) + .1
    ax = [np.arange(a, b, step, dtype=np.float32) for a, b in zip(lo, hi)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1); d = np.concatenate([field(parts, s) for s in np.array_split(G, 8)]); v, f, n, _ = marching_cubes(d, 0, spacing=(step,) * 3); return v + lo, f[:, ::-1], -n
def noise(P, s): return (np.sin(P[:, 0] * s + 1.3 * np.sin(P[:, 1] * s * .7)) + np.sin(P[:, 1] * s * 1.3 + 1.7 * np.sin(P[:, 2] * s * .9)) + np.sin(P[:, 2] * s * 1.1 + 1.1 * np.sin(P[:, 0] * s * .8))) / 3

def mat(name, build):
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); L.new(build(N, L), o.inputs[0]); return m
def plain(col, rough=.5, **o):
    def b(N, L):
        s = N.new('ShaderNodeBsdfPrincipled'); s.inputs['Base Color'].default_value = (*col, 1); s.inputs['Roughness'].default_value = rough
        for k, v in o.items(): s.inputs[k.replace('_', ' ')].default_value = v
        return s.outputs[0]
    return mat('duz', b)
def painted(rough=.6, attr='renk', sss=0, bump=0, scale=30):
    def b(N, L):
        s = N.new('ShaderNodeBsdfPrincipled'); a = N.new('ShaderNodeAttribute'); a.attribute_name = attr; L.new(a.outputs['Color'], s.inputs['Base Color']); s.inputs['Roughness'].default_value = rough
        if sss: s.inputs['Subsurface Weight'].default_value = sss; s.inputs['Subsurface Radius'].default_value = (.08, .03, .02)
        if bump: t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 6; u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .02; L.new(t.outputs[0], u.inputs['Height']); L.new(u.outputs[0], s.inputs['Normal'])
        return s.outputs[0]
    return mat('boyali', b)
def furmat():
    def b(N, L):
        h = N.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'COLOR'; a = N.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; L.new(a.outputs['Color'], h.inputs['Color']); h.inputs['Roughness'].default_value = .38; h.inputs['Radial Roughness'].default_value = .5; return h.outputs[0]
    return mat('tuy', b)
def mesh(name, v, f, col=None, m=None, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist() if hasattr(v, 'tolist') else v, [], f.tolist() if hasattr(f, 'tolist') else f); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if col is not None: at = me.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.c_[col, np.ones(len(col))].astype(np.float32).ravel())
    if smooth: me.shade_smooth()
    if m: me.materials.append(m)
    return o
def sphere(c, r, m, scale=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=r, location=c, rotation=rot); o = bpy.context.object; o.scale = scale; o.data.shade_smooth(); o.data.materials.append(m); return o
def hairs(pts, col, r0, m, tip=.15):   # pts: n × adım × 3
    n, s, _ = pts.shape; h = bpy.data.hair_curves.new('tuy'); h.add_curves([s] * n); h.attributes['position'].data.foreach_set('vector', pts.astype(np.float32).ravel())
    rad = (r0[:, None] * np.linspace(1, tip, s)).astype(np.float32); at = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); at.data.foreach_set('value', rad.ravel())
    c = h.attributes.new('renk', 'FLOAT_COLOR', 'CURVE'); c.data.foreach_set('color', np.c_[col, np.ones(n)].astype(np.float32).ravel()); h.materials.append(m); o = bpy.data.objects.new('tuy', h); bpy.context.collection.objects.link(o); return o

class Animal:
    """parts: gövde parçaları. count: tüy sayısı. paint(P, renk) deseni boyar. bald(P): 0 ile 1 arası, tüysüz yer."""
    def __init__(s, parts, count=60000, thick=.0035, step=.02, paint=None, bald=None, seed=1, skin=.6):
        R = np.random.default_rng(seed); s.parts = parts; v, f, n = surface(parts, step); col, _, _ = blend(parts, v); col = paint(v, col) if paint else col; s.obj = mesh('govde', v, f, np.clip(col * skin, 0, 1), painted(.7, sss=.15)); s.objs = [s.obj]
        if not count: return
        T = v[f]; ar = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1); i = R.choice(len(f), count, p=ar / ar.sum()); a, b = R.random((2, count)); q = a + b > 1; a[q], b[q] = 1 - a[q], 1 - b[q]; w = np.c_[1 - a - b, a, b][..., None]; P = (T[i] * w).sum(1)
        e = .01; N = np.stack([field(parts, P + d * e) - field(parts, P - d * e) for d in np.eye(3)], -1); N /= np.linalg.norm(N, axis=1)[:, None]
        c, L, C = blend(parts, P); c = paint(P, c) if paint else c
        if bald is not None: L = L * (1 - bald(P))
        keep = L > .006; P, N, c, L, C = P[keep], N[keep], c[keep], L[keep], C[keep]; m = len(P); C /= np.linalg.norm(C, axis=1)[:, None] + 1e-6; C = C - (C * N).sum(1)[:, None] * N; C /= np.linalg.norm(C, axis=1)[:, None] + 1e-6
        # Tutamlar: yakın tüyler aynı yana yatar, uçları birbirine yaklaşır.
        clump = np.stack([noise(P + k * 3.1, 23) for k in range(3)], -1) * .45; J = R.normal(0, .13, (m, 3)); D = C * .95 + N * .42 + clump * .5 + J; D /= np.linalg.norm(D, axis=1)[:, None]; L = L * R.uniform(.65, 1.15, m)
        t = np.linspace(0, 1, 5)[None, :, None]; up = N * .75 + C * .5; pts = P[:, None] - N[:, None] * .004 + L[:, None, None] * (up[:, None] * t * (1 - t) * .9 + D[:, None] * (t * .35 + t * t * .65))
        c = np.clip(c * (1 + .28 * noise(P, 9)[:, None]) * R.uniform(.72, 1.25, (m, 1)), .004, .95); s.objs.append(hairs(pts, c, np.full(m, thick) * R.uniform(.7, 1.2, m), furmat()))
    def eye(s, c, r, look=(0, -1, 0), col=(.012, .007, .004), rim=(.02, .012, .008)):
        for sx in (1, -1): s.objs.append(sphere((c[0] * sx, c[1], c[2]), r, plain(col, .03, Coat_Weight=1., Coat_Roughness=.0)))
    def whiskers(s, c, n=9, L=.5, seed=3, col=(.05, .04, .035), r=.0022):
        R = np.random.default_rng(seed); P = []
        for sx in (1, -1):
            for i in range(n): a = R.uniform(-.45, .3); d = A([sx * 1., R.uniform(-.35, .25), a]); d /= np.linalg.norm(d); l = L * R.uniform(.6, 1); o = A([c[0] * sx, c[1], c[2]]) + R.normal(0, .02, 3); t = np.linspace(0, 1, 6)[:, None]; P.append(o + d * l * t + A([0, 0, -.18 * l]) * t * t)
        P = A(P); s.objs.append(hairs(P, np.tile(col, (len(P), 1)), np.full(len(P), r), furmat()))
    def place(s, loc=(0, 0, 0), rot=(0, 0, 0), scale=1):
        e = bpy.data.objects.new('kok', None); bpy.context.collection.objects.link(e)
        for o in s.objs: o.parent = e
        e.location, e.rotation_euler, e.scale = loc, rot, (scale,) * 3; return e

def fresh(w, h, spp=48, clear=True, exposure=0):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = spp; c.use_denoising = True; c.max_bounces = 6; c.transparent_max_bounces = 24; c.use_adaptive_sampling = True; s.render.resolution_x, s.render.resolution_y = w, h; s.render.film_transparent = clear; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = exposure; s.render.image_settings.color_mode = 'RGBA'; s.render.threads_mode = 'AUTO'; return s
def camera(loc, to, fov=35, dof=None):
    c = bpy.data.cameras.new('k'); c.angle = math.radians(fov); o = bpy.data.objects.new('k', c); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o
    if dof: c.dof.use_dof = True; c.dof.focus_distance = dof[0]; c.dof.aperture_fstop = dof[1]
    return o
def sun(d, power, col=(1, .72, .42), angle=2):
    l = bpy.data.lights.new('g', 'SUN'); l.energy = power; l.color = col; l.angle = math.radians(angle); o = bpy.data.objects.new('g', l); bpy.context.collection.objects.link(o); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler(); return o
def area(loc, to, power, size, col=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.size = size; l.color = col; o = bpy.data.objects.new('a', l); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def sky(col=(.9, .62, .4), power=.6):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = power
    o = w.node_tree.nodes.get('World Output') or w.node_tree.nodes.new('ShaderNodeOutputWorld'); w.node_tree.links.new(b.outputs[0], o.inputs[0]); return w
def golden(): sky((1, .66, .42), .55); sun((.5, .8, -.55), 4.5); sun((-.5, .5, -.3), 1.2, (1, .8, .6), 20); area((-2, -4, 3), (0, 0, 1), 90, 3, (1, .86, .72))
def render(path): bpy.context.scene.render.filepath = path; bpy.context.scene.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
