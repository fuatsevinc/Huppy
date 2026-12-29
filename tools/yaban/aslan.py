# Aslanın yiyecekleri: kemikli et ve devekuşu yumurtası.
from kit import *
from esya import rough_mesh
def meat():
    r = A([.42, .055, .035]); w = A([.85, .72, .58]); col = lambda v, n, c: np.where((v[:, 0] > .62)[:, None], w, r * (1 + .35 * noise(v * [1, 3, 1], 7)[:, None]) * (1 - (k := np.clip((noise(v * [.6, 1, 2.4], 13) - .55) * 4, 0, 1)[:, None])) + w * k)
    p = [ball((-.35, 0, 0), (.72, .52, .56), r, k=.1), ball((.15, 0, 0), (.52, .36, .38), r, k=.25), bone((.3, 0, 0), (1.1, 0, 0), .13, .11, w, k=.06), ball((1.16, 0, .1), .16, w, k=.05), ball((1.16, 0, -.1), .16, w, k=.05)]
    o = rough_mesh(p, .018, painted(.32, sss=.15, bump=.25), .012, 8, col); o.rotation_euler = (.1, -.55, .15); camera((0, -5, .5), (.1, 0, .05), 30)
def egg():
    o = rough_mesh([ball((0, 0, 0), (.60, .60, .74), (.80, .68, .48), k=.1)], .018, painted(.3, sss=.1), 0, 9, lambda v, n, c: c * (1 - .30 * np.clip((noise(v, 60) - .75) * 4, 0, 1)[:, None])); o.rotation_euler = (.2, .35, 0); camera((0, -5, .5), (0, 0, 0), 22)
