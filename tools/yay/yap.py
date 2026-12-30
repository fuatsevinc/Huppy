# "Yaylı robot" oyununun bulutlarını ve simgesini üretir (src/engine/hopper3d.js). Kullanım: python3 tools/yay/yap.py [ad ...]. Gerekenler: pip install bpy pillow
# Bulutlar gürültüyle oyulmuş hacimlerdir ve Cycles ile çizilir; dışarıdan resim alınmaz. Resmin ölçüsü ve basılan çizginin yeri olcu.json dosyasına yazılır: [en, boy, ortanın soldan payı, basılan çizginin üstten payı].
import json, math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
HERE, OUT = Path(__file__).parent, Path(__file__).parents[2] / 'public' / 'yay'
sys.path[:0] = [str(HERE.parent / 'yaban')]
SPAN, PPU, KEEP = 3.8, 260, 190
KINDS = {'bulut-0': 3, 'bulut-1': 11, 'bulut-2': 19, 'ince': 27, 'firtina': 41}

def cloud(seed, thin, storm):
    """Üstü basık, altı sarkan bulut; storm tombul ve koyudur, thin seyrektir."""
    import bpy
    R = np.random.default_rng(seed); bpy.ops.mesh.primitive_cube_add(size=2, location=(0, 0, -.1)); o = bpy.context.object; o.scale = (1.75, 1.1, .95); m = bpy.data.materials.new('bulut'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); out = N.new('ShaderNodeOutputMaterial'); vol = N.new('ShaderNodeVolumePrincipled'); vol.inputs['Color'].default_value = (.42, .43, .56, 1) if storm else (.998, .998, 1, 1); vol.inputs['Anisotropy'].default_value = .3; L.new(vol.outputs[0], out.inputs['Volume'])
    def op(t, *a):
        q = N.new('ShaderNodeMath'); q.operation = t
        for i, v in enumerate(a):
            if hasattr(v, 'node'): L.new(v, q.inputs[i])
            else: q.inputs[i].default_value = v
        return q.outputs[0]
    g = N.new('ShaderNodeNewGeometry').outputs['Position']; best = None; n = 8 if storm else 11
    for k in range(n):
        u = k / (n - 1) * 2 - 1; x = u * (.72 if storm else 1.04) + R.normal(0, .05); r = (.46 if storm else .33) * (1 - .38 * abs(u) ** 2) * R.uniform(.86, 1.16); z = (R.uniform(-.1, .22) if storm else -r * R.uniform(.80, 1.0)); v = N.new('ShaderNodeVectorMath'); v.operation = 'DISTANCE'; L.new(g, v.inputs[0]); v.inputs[1].default_value = (x, R.normal(0, .14), z); s = op('SUBTRACT', r, v.outputs['Value']); best = s if best is None else op('SMOOTH_MAX', best, s, .12)
    t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 3.0; t.inputs['Detail'].default_value = 9; t.inputs['Roughness'].default_value = .60; mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (seed * 3.1, seed, 0); L.new(g, mp.inputs[0]); L.new(mp.outputs[0], t.inputs[0]); sp = N.new('ShaderNodeSeparateXYZ'); L.new(g, sp.inputs[0])
    d = op('ADD', best, op('MULTIPLY', op('SUBTRACT', t.outputs[0], .5), .72))
    if not storm: d = op('SUBTRACT', d, op('MULTIPLY', op('MAXIMUM', op('SUBTRACT', sp.outputs[2], .02), 0), 3.2))
    L.new(op('MULTIPLY', op('MINIMUM', op('MAXIMUM', op('MULTIPLY', d, 7), 0), 1), 5 if thin else 20), vol.inputs['Density']); o.data.materials.append(m)
def icon():
    """Oyunun simgesi: yayların üstünde zıplayan maskot, altında bulut."""
    import bpy
    from kit import plain, sphere, camera, mesh
    white, dark, teal = plain((.88, .89, .90), .3, Coat_Weight=.5), plain((.01, .01, .02), .1, Coat_Weight=1.), plain((.02, .55, .60), .3); glow = plain((.1, .9, 1), .3, Emission_Color=(.1, .85, 1, 1), Emission_Strength=2.2); steel = plain((.80, .82, .86), .18, Metallic=1.)
    sphere((0, 0, 1.10), .42, white, (1, .82, 1.12)); sphere((0, -.02, 1.92), .56, white, (1, .92, .88)); sphere((0, -.26, 1.91), .44, dark, (1, .66, .74)); sphere((0, 0, 2.50), .08, teal)
    for s in (1, -1):
        sphere((s * .17, -.545, 1.94), .07, glow, (.8, .4, 1.3)); sphere((s * .56, 0, 1.92), .14, teal, (.55, 1, 1)); sphere((s * .56, -.02, 1.50), .13, white, (.8, .8, 2.0), (0, s * .75, 0)); sphere((s * .72, -.04, 1.80), .13, teal)
        t = np.linspace(0, 1, 260); a = t * 2 * math.pi * 5; P = np.c_[s * .21 + .15 * np.cos(a), .15 * np.sin(a), .14 + t * .56]; c = bpy.data.curves.new('yay', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .034; c.bevel_resolution = 6; q = c.splines.new('POLY'); q.points.add(len(P) - 1); q.points.foreach_set('co', np.c_[P, np.ones(len(P))].astype(np.float32).ravel()); o = bpy.data.objects.new('yay', c); bpy.context.collection.objects.link(o); c.materials.append(steel); sphere((s * .21, 0, .73), .19, teal, (1, 1, .4)); sphere((s * .21, 0, .10), .20, teal, (1, 1.1, .38))
    camera((-1.6, -9, 2.2), (0, 0, 1.28), 18.5)
def draw(name, path):
    from kit import fresh, sun, sky, area, render
    import bpy
    if name == 'simge':
        import importlib.util; q = importlib.util.spec_from_file_location('yap_yol', HERE.parent / 'yol' / 'yap.py'); Y = importlib.util.module_from_spec(q); q.loader.exec_module(Y); fresh(900, 900, 96, True, .1); Y.heaven(); sun((.35, .75, -.62), 3.6, (1, .90, .76), 4); icon(); return render(path)
    s = fresh(int(SPAN * PPU), int(2.2 * PPU), 56, True, .55); s.cycles.volume_bounces = 12; s.cycles.max_bounces = 14; s.cycles.volume_step_rate = 1.; sky((.50, .68, 1), .85); sun((.62, .42, -.66), 7.5, (1, .84, .66), 3); area((2, -9, 4), (0, 0, 0), 160, 7, (.9, .94, 1)); cloud(KINDS[name], name == 'ince', name == 'firtina')
    c = bpy.data.cameras.new('k'); c.type = 'ORTHO'; c.ortho_scale = SPAN; o = bpy.data.objects.new('k', c); bpy.context.collection.objects.link(o); e = math.radians(9); o.location = (0, -20 * math.cos(e), 20 * math.sin(e)); o.rotation_euler = (math.pi / 2 - e, 0, 0); s.camera = o; render(path)
if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == '--ciz': draw(sys.argv[2], sys.argv[3]); sys.exit()
    OUT.mkdir(parents=True, exist_ok=True); T = Path(tempfile.gettempdir()) / 'yay'; T.mkdir(exist_ok=True); J = OUT / 'olcu.json'; size = json.loads(J.read_text()) if J.exists() else {}
    for n in sys.argv[1:] or [*KINDS, 'simge']:
        p = T / f'{n}.png'; subprocess.run([sys.executable, __file__, '--ciz', n, str(p)], check=True, stdout=subprocess.DEVNULL); i = Image.open(p).convert('RGBA'); W, H = i.size; x0, y0, x1, y1 = i.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox(); i = i.crop((x0, y0, x1, y1))
        if n == 'simge': k = Image.new('RGBA', (max(i.size),) * 2); k.paste(i, ((k.width - i.width) // 2, (k.height - i.height) // 2)); i = k.resize((512, 512), Image.LANCZOS); i.save(OUT.parent / 'sprites' / 'yayli.webp', quality=86, method=6)
        else: k = KEEP / PPU; size[n] = [round((x1 - x0) / PPU, 3), round((y1 - y0) / PPU, 3), round((W / 2 - x0) / (x1 - x0), 4), round((H / 2 - y0) / (y1 - y0), 4)]; J.write_text(json.dumps(size) + '\n'); i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS); i.save(OUT / f'{n}.webp', quality=86, method=6)
        print(n, i.size, flush=True)
