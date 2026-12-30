# Tekir kedi yavrusu, oturur, önden ve arkadan. Yüzü ve gövdesi tilki yavrusunun iskeletidir (tilki.py). Kullanım: python3 kediyavru.py on|arka çıktı.png
import sys
import kos, tilki
from kit import *
DARK = (.20, .048, .006)
def stripes(P, q, c, mix, sm):   # alında dik, yanakta yatık çizgiler
    X = np.abs(q[:, 0]); c = mix(c, DARK, sm(np.sin(X * 78 + 1.4), .3, .8) * sm(q[:, 2], .09, .14) * sm(.30 - q[:, 2], 0, .05) * .85); return mix(c, DARK, sm(np.sin((q[:, 2] - X * .3) * 62), .3, .8) * sm(X, .16, .20) * sm(.10 - q[:, 2], 0, .04) * sm(q[:, 2], -.14, -.10) * .7)
tilki.CUB = dict(open=.86, lid=.62, nosecol=(.62, .24, .20), tail=.52, snout=.075, nosey=.045, jaw=1.0, eye=.070, eyex=.108, ear=(.120, .19, .150, .36), fur=.052, coat=(.50, .20, .05), white=(.82, .76, .68), earback=(.44, .165, .040), inner=(.75, .42, .34), bridge=(.52, .22, .06), brow=(.62, .36, .16), tear=(.60, .34, .16), cheekr=.84, iris=(.10, .26, .05), slit=.9, pupil=.58, nose=.030, extra=stripes)
def dress(p, paint, bald, finish, count, seed, thick=.0028):
    def coat(P, c):
        c = paint(P, c); low = np.clip((.93 - P[:, 2]) * 8, 0, 1); back_ = np.clip((P[:, 1] + .02) * 7, 0, 1); s = np.clip(np.sin((P[:, 2] + .30 * np.abs(P[:, 0])) * 34 + noise(P, 5) * .5) * 2.6 - .5, 0, 1)
        c = kos.fade(c, DARK, s * low * back_ * .85); paw = np.clip((.17 - P[:, 2]) * 12, 0, 1) * (P[:, 1] < -.05); return kos.fade(c, (.82, .76, .68), paw)
    return finish(Animal(p, count, thick, .016, coat, bald, seed))
tilki.dress = dress
if __name__ == '__main__':
    way, out = sys.argv[1:3]; fresh(640, 640, 64); golden(); o = tilki.cub()
    if way == 'on': camera((.2, -4.4, 1.25), (.08, 0, .74), 24)
    else: o.place(rot=(0, 0, 3.0)); camera((.2, -5, 1.9), (0, 0, .72), 24)
    render(out)
