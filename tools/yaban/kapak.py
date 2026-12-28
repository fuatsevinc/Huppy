# Kapaklar: yosunlu dalda sincap ya da iki tilki yavrusu, arkada sonbahar ormanı. Arka plan için önce uzak-guz çizilmiş olmalıdır.
from kit import *
import esya, sincap, tempfile
def cover(name):
    s = bpy.context.scene; s.render.film_transparent = False; W = s.world.node_tree; N, L = W.nodes, W.links; e = N.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(tempfile.gettempdir() + '/yaban/uzak-guz.png'); t = N.new('ShaderNodeTexCoord'); m = N.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value = (.05, 0, .35); L.new(t.outputs['Generated'], m.inputs[0]); L.new(m.outputs[0], e.inputs[0]); L.new(e.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = 1.1
    wide = 'kare' not in name; fox = 'tilki' in name; R = np.random.default_rng(6); P = [bone((-5, .3, -.35), (5, -.1, -.5), .52, .42, (.1, .05, .03)), bone((1.9, 0, -.3), (3.1, -.3, .6), .16, .07, (.1, .05, .03))]; esya.rough_mesh(P, .035, painted(.9, bump=.6, scale=14), .04, 6, esya.woody); esya.fuzz(P, 160000, .13, (.12, .17, .022))
    x = .9 if wide else .1
    if fox:
        import tilki; tilki.cub(150000, 3).place((x - .1, -.1, -.02), (0, 0, -.12), 1.06); tilki.cub(110000, 4).place((x - 1.25, .5, -.06), (0, 0, .30), .86)
    else: sincap.squirrel(count=150000).place((x, 0, -.02), (0, 0, -.12), 1)
    n = esya.leaf
    before = set(bpy.data.objects); esya.apple() if fox else esya.nut()
    for o in set(bpy.data.objects) - before:
        if o.type == 'CAMERA': continue
        o.scale = [v * .24 for v in o.scale]; o.location = A([x - (.95 if wide else .85), -.42, .22]) + A(o.location) * .24
    for i in range(70): y = R.uniform(-1.5, 7); n((R.uniform(-4, 4), y, R.uniform(-.8, 3.4)), R.uniform(-3, 3, 3), R.uniform(.16, .34), esya.AUT[i % 5])
    camera((x * .4, -6.2, 1.25), (x * .55 if wide else .05, 0, 1.0), 42 if wide else 29, (6.0, .9))
