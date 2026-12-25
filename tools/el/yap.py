"""Mikrop avının eli: avuç, parmak uçları (tırnaklı yüz) ve parmak izi. Kullanım: python yap.py base.obj default_weights.mhw çıktı [sahne] [ölçek]
Gerekenler: pip install bpy numpy scipy pillow. base.obj ve default_weights.mhw, MakeHuman deposundadır (CC0)."""
import json, math, os, sys
import bpy, numpy as np
import harita, iskelet

obj, mhw, OUT = sys.argv[1:4]; ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else ['avuc', 'tirnak', 'iz']; Q = float(sys.argv[5]) if len(sys.argv) > 5 else 1; os.makedirs(OUT, exist_ok=True)
V, F, N, J = iskelet.build(obj, mhw)
# Sahneler: pencere (x0, x1, y0, y1), birim başına piksel, avuç yüzü mü, örnek sayısı
SCENES = {'avuc': ((-.95, .75, -.36, 1.95), 1250, True, 26), 'tirnak': ((-.74, .92, .78, 1.92), 1300, False, 26), 'iz': ((-.24, .12, 1.4, 1.86), 4400, True, 26)}
P = lambda f, i, m: np.array([N[f'{f}-{i}'][0] * m, N[f'{f}-{i}'][1]]); mix = lambda a, b, t: a + (b - a) * t
def spots(name):
    m = -1
    if name == 'avuc':
        tips = [mix(P(f, 3, m), P(f, 4, m), .55) for f in range(1, 6)]; webs = [(P(a, 1, m) + P(b, 1, m)) / 2 + (0, .17 if a > 2 else .15) for a, b in ((2, 3), (3, 4), (4, 5))]
        return [(*p, .1) for p in tips] + [(*p, .1) for p in webs] + [(-.3, .42, .13), (.02, .47, .13), (.27, .33, .13), (-.02, .1, .12), (-.4, .68, .1), (.05, .78, .11)]
    if name == 'tirnak':
        tips = [mix(P(f, 3, 1), P(f, 4, 1), .97) for f in (2, 3, 4)]; cut = [mix(P(f, 3, 1), P(f, 4, 1), .22) + (s * .05, 0) for f, s in ((2, 1), (3, -1), (4, 1))]; pip = [P(f, 2, 1) for f in (2, 3, 4)]
        return [(*p, .055) for p in tips + cut] + [(*p, .065) for p in pip]
    c = P(3, 4, m); return [(c[0] + x, c[1] + y, .032) for x, y in ((0, -.03), (-.05, -.075), (.052, -.075), (0, -.12), (-.055, -.17), (.055, -.17), (0, -.215), (-.05, -.275), (.055, -.275), (0, -.325))]
def nails():
    out = []
    for f, hw, hl in ((2, .064, .088), (3, .068, .095), (4, .062, .088), (5, .05, .07)): a, b = P(f, 3, 1), P(f, 4, 1); out.append((mix(a, b, .74), b - a, hw, hl))
    return out

def image(name, a):
    h, w = a.shape[:2]; im = bpy.data.images.new(name, w, h, alpha=False, float_buffer=True, is_data=True); px = np.ones((h, w, 4), 'f4'); px[..., :3] = a if a.ndim == 3 else a[..., None]; im.pixels.foreach_set(px[::-1].ravel()); im.update(); return im
def run(name):
    win, ppu, mirror, spp = SCENES[name]; ppu *= Q; m = -1 if mirror else 1; v = harita.View(win, ppu, mirror); base = harita.back(N, v, nails()) if name == 'tirnak' else harita.palm(N, v); sp = spots(name); dirt = harita.dirty(base, v, sp, scale={'avuc': 1, 'tirnak': .6, 'iz': .32}[name])
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; me = bpy.data.meshes.new('el'); me.from_pydata(V.tolist(), [], F); o = bpy.data.objects.new('el', me); s.collection.objects.link(o)
    for p in me.polygons: p.use_smooth = True
    o.modifiers.new('s', 'SUBSURF').render_levels = o.modifiers['s'].levels = 3
    # Sahneye giden sade ağ
    dg = bpy.context.evaluated_depsgraph_get(); o.modifiers['s'].levels = 1; dg.update(); e = o.evaluated_get(dg).to_mesh(); co = np.array([p.co[:] for p in e.vertices]); no = np.array([p.normal[:] for p in e.vertices]); co = co + no * .008; e.calc_loop_triangles(); tri = np.array([t.vertices[:] for t in e.loop_triangles]); o.modifiers['s'].levels = 3
    front = -co[:, 2] if mirror else co[:, 2]; X = co[:, 0] * m; Y = co[:, 1]; pad = .12; ok = (X > win[0] - pad) & (X < win[1] + pad) & (Y > win[2] - pad) & (Y < win[3] + pad); keep = ok[tri].all(1)
    a, b, c = (np.stack([X, Y, front], 1)[tri[:, i]] for i in range(3)); nz = np.cross(b - a, c - a)[:, 2]
    keep &= nz > -.35 * np.linalg.norm(np.cross(b - a, c - a), axis=1)
    T = tri[keep]; ids, inv = np.unique(T, return_inverse=True); mesh = np.stack([X, Y, front], 1)[ids]; norm = np.stack([no[:, 0] * m, no[:, 1], -no[:, 2] if mirror else no[:, 2]], 1)[ids]
    mat = bpy.data.materials.new('deri'); mat.use_nodes = True; o.data.materials.append(mat); nt = mat.node_tree; n = nt.nodes; L = nt.links.new; bs = n['Principled BSDF']
    geo = n.new('ShaderNodeNewGeometry'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (m / (win[1] - win[0]), 1 / (win[3] - win[2]), 0); mp.inputs['Location'].default_value = (-win[0] / (win[1] - win[0]), -win[2] / (win[3] - win[2]), 0); L(geo.outputs['Position'], mp.inputs['Vector'])
    tex = {}
    for k in ('col', 'h', 'rough'): t = tex[k] = n.new('ShaderNodeTexImage'); t.interpolation = 'Cubic' if k == 'h' else 'Linear'; t.extension = 'EXTEND'; L(mp.outputs[0], t.inputs[0])
    bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 1; bump.inputs['Distance'].default_value = 1; bump.inputs['Filter Width'].default_value = 1; L(tex['h'].outputs[0], bump.inputs['Height']); L(bump.outputs[0], bs.inputs['Normal']); L(tex['col'].outputs[0], bs.inputs['Base Color']); L(tex['rough'].outputs[0], bs.inputs['Roughness'])
    bs.subsurface_method = 'RANDOM_WALK'; bs.inputs['Subsurface Weight'].default_value = 1; bs.inputs['Subsurface Radius'].default_value = (1, .32, .16); bs.inputs['Subsurface Scale'].default_value = {'avuc': .028, 'tirnak': .02, 'iz': .012}[name]; bs.inputs['Specular IOR Level'].default_value = .34
    s.render.engine = 'CYCLES'; s.cycles.samples = spp if Q > .5 else 12; s.cycles.use_denoising = True; s.cycles.max_bounces = 6; s.render.film_transparent = True; s.render.resolution_x, s.render.resolution_y = v.w, v.h; s.view_settings.view_transform = 'Standard'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '16'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.78, .88, 1, 1); bg.inputs[1].default_value = .4
    cx, cy = (win[0] + win[1]) / 2, (win[2] + win[3]) / 2; W, H = win[1] - win[0], win[3] - win[2]; D = max(W, H); zs = -1 if mirror else 1
    from mathutils import Vector
    aim = Vector((cx * m, cy, 0))
    for (x, y, z), size, power, color in (((-.75, .75, 1.0), .7, 21, (1, .95, .88)), ((1.2, .1, .5), .8, 9, (.85, .92, 1)), ((.35, 1.2, -.35), .5, 9, (1, .97, .95))):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = power * D * D * 1.15; l.size = size * D; l.color = color; q = bpy.data.objects.new('l', l); q.location = Vector((cx * m + x * m * D, cy + y * D, z * D * zs)); q.rotation_euler = (aim - q.location).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(q)
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = D; q = bpy.data.objects.new('c', c); q.location = (cx * m, cy, 6 * zs); q.rotation_euler = (0, math.pi if mirror else 0, 0); s.collection.objects.link(q); s.camera = q
    for tag, a in (('temiz', base), ('kirli', dirt)):
        for k in tex: tex[k].image = image(k + tag, np.clip(a[k], 0, 1) if k != 'h' else a[k])
        s.render.filepath = os.path.join(OUT, f'{name}-{tag}.png'); os.environ.get('YALNIZ_AG') or bpy.ops.render.render(write_still=True)   # YALNIZ_AG=1: resim yerine yalnızca ağı ve yerleri yazar
    # Işığın oynaması için yüzey yönü: yükseklik haritasından.
    gy, gx = np.gradient(harita.gaussian_filter(base['h'], .6)); nx, ny = -gx * ppu, gy * ppu; l = np.sqrt(nx * nx + ny * ny + 1); nrm = np.stack([nx / l, ny / l, base['rough'] * 2 - 1], -1); harita.Image.fromarray(((nrm * .5 + .5).clip(0, 1) * 255).round().astype('u1')).save(os.path.join(OUT, f'{name}-yuzey.png'))
    json.dump(dict(win=win, spots=[[round(float(z), 4) for z in p] for p in sp], joints={k: [round(p[0] * m, 4), round(p[1], 4)] for k, p in N.items()}, pos=mesh.round(4).ravel().tolist(), nor=norm.round(2).ravel().tolist(), idx=inv.ravel().tolist()), open(os.path.join(OUT, name + '.json'), 'w'))
    print(name, v.w, v.h, len(ids), len(T))
for x in ONLY: run(x)
