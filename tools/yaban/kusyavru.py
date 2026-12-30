# Kartal, baykuş ve ördek yavrusu, önden ve arkadan. Gövde penguen yavrusunun iskeletidir (kos.py, waddle), kanatlar gövdeye yapışıktır. Bulut halkası da burada çizilir.
# Kullanım: python3 kusyavru.py kartal|baykus|ordek on|arka çıktı.png  |  python3 kusyavru.py bulut çıktı.png
import sys
import kos
from kit import *
def heart(P):   # baykuşun yürek biçimli yüzü: 1 içeride, 0 dışarıda
    x, z = np.abs(P[:, 0]), P[:, 2] - 1.215; d = np.sqrt(((x - .085) / .150) ** 2 + ((z - .01) / (.165 + .03 * (z < 0))) ** 2); return np.clip((1.0 - d) * 9, 0, 1) * (P[:, 1] < -.08)
def owl(P, c, R):
    f = heart(P); ring = np.clip(1 - np.abs(f - .35) / .35, 0, 1) * (P[:, 1] < -.06); back_ = np.clip((P[:, 1] + .02) * 9, 0, 1); c = kos.fade(c, (.50, .30, .13), back_ * .75 * (.75 + .25 * noise(P, 11))); c = c * (1 - .5 * back_ * (noise(P * [1, 1, 1.3], 34) > .55))[:, None]; c = kos.fade(c, (.42, .22, .08), ring * .8); return kos.fade(c, (.86, .80, .70), f)
KINDS = {
  'kartal': dict(waddle=1, chick=1, coat=(.27, .26, .265), belly=(.36, .35, .345), headcol=(.44, .43, .42), legs=(.62, .36, .05), beak=(.72, .40, .04), fur=.075, thick=.0036, paint=lambda P, c, R: c * (1 + .30 * noise(P, 7) - .30 * np.clip((P[:, 1] - .05) * 5, 0, 1) * (P[:, 2] < 1.0))[:, None]),
  'baykus': dict(waddle=1, chick=1, coat=(.66, .52, .36), belly=(.84, .77, .66), headcol=(.50, .31, .14), legs=(.55, .40, .30), beak=(.68, .44, .34), fur=.050, thick=.0036, paint=owl),
  'ordek': dict(waddle=1, chick=1, coat=(.80, .50, .060), belly=(.86, .62, .14), headcol=(.82, .53, .070), legs=(.80, .34, .03), beak=(.80, .36, .03), fur=.055, thick=.0034, paint=lambda P, c, R: c * (1 + .12 * noise(P, 8) - .25 * np.clip((P[:, 1] - .05) * 5, 0, 1) * (P[:, 2] < 1.0))[:, None]),
}
def eyes(kind):   # gözler ve gaga tüylerin önünde durur
    own = kind == 'baykus'; big = .060 if own else .056; x, y, z = (.092, -.285, 1.235) if own else (.108, -.262, 1.262)
    for s in (1, -1): Animal.eye(HOLD, (x * s, y, z), big, look=(.10 * s, -1, .04), col=(.05, .022, .006)); sphere((x * s + .020, y - big * .86, z + .026), .012, plain((1, 1, 1), .2, Emission_Color=(1, 1, 1, 1), Emission_Strength=1.2))
    col = (.72, .42, .32) if own else (.80, .42, .03); k = .62 if own else 1; p = [bone((0, -.26, 1.20), (0, -.36, 1.175), .058 * k, .040 * k, col, k=.03), bone((0, -.36, 1.175), (0, -.392, 1.115), .038 * k, .010, col, k=.02)] if kind != 'ordek' else [ball((0, -.32, 1.185), (.062, .10, .030), col, k=.03), ball((0, -.41, 1.172), (.066, .055, .022), col, k=.03), ball((0, -.32, 1.150), (.048, .085, .018), A(col) * .7, k=.01)]; v, f, n = surface(p, .008); mesh('gaga', v, f, np.tile(A(col), (len(v), 1)), painted(.3))
class Hold: objs = []
HOLD = Hold()
if __name__ == '__main__':
    if sys.argv[1] == 'bulut':
        fresh(520, 520, 40); sky((.80, .88, 1), .9); sun((.3, .8, -.6), 3.6, (1, .95, .86), 12); g = np.random.default_rng(4); p = []
        for i in range(64): a = i / 64 * 6.28318; r = 1 + g.normal(0, .035); p.append(ball((math.cos(a) * r, g.normal(0, .05), math.sin(a) * r), A([1, 1, 1]) * g.uniform(.095, .165), (1, 1, 1), .05, k=.05))
        v, f, n = surface(p, .03); mesh('bulut', v, f, np.full((len(v), 3), .93), painted(.9, sss=.6, bump=.5, scale=9)); camera((0, -8, 0), (0, 0, 0), 19); render(sys.argv[2]); sys.exit()
    kind, way, out = sys.argv[1:4]; o = KINDS[kind]; fresh(560, 680, 64); r = kos.Runner(o, 110000)
    if way == 'on': sky((1, .95, .90), .85); sun((.55, .8, -.7), 3.4, (1, .93, .82), 8); sun((-.6, -.7, -.4), 2.2, (1, .86, .66), 12)
    else: kos.light()
    stand = r.form; r.form = lambda q, ph=None: stand(q, None); r.frame(0.)
    if way == 'on': eyes(kind); camera((.35, -5.2, 1.35), (0, 0, .73), 19)
    else: camera((0, 5.2, 1.9), (0, 0, .71), 19)
    render(out)
