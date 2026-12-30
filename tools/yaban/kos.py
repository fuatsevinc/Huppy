# Koşan hayvan: arkadan izleyen kameraya göre dörtnal döngüsü. Tüyler dinlenme duruşunda bir kez ekilir, her karede kemiklerle taşınır; bu yüzden desen titremez.
# Kullanım: python3 kos.py ad kare-sayısı boy klasör [kareler]
import sys
from kit import *
TAU = 6.28318
def smooth(u): return u * u * (3 - 2 * u)
def foot(ph, reach, lift, duty=.32):   # dönen: ayağın y'si (- öne), z'si ve bileğin arkaya katlanması
    ph %= 1
    if ph < duty: u = ph / duty; return -reach + 2 * reach * u, 0., -.25 + 1.0 * u
    u = (ph - duty) / (1 - duty); return reach * math.cos(math.pi * smooth(u)), lift * math.sin(math.pi * min(1, u * 1.08)) ** .8 if u < .92 else 0., .75 + .85 * math.sin(math.pi * min(1, u * 1.5)) - 1.0 * smooth(u)
def ik(a, c, l1, l2, way):   # a ile c arasındaki eklem, y-z düzleminde way yönüne bükülür
    a, c = A(a, float), A(c, float); d = c - a; L = np.linalg.norm(d); L_ = min(L, (l1 + l2) * .995); x = (l1 * l1 - l2 * l2 + L_ * L_) / (2 * L_); h = math.sqrt(max(0, l1 * l1 - x * x)); u = d / L; n = A([0, u[2], -u[1]]); n = n * way / (np.linalg.norm(n) + 1e-9); return a + u * x + n * h
def body(o, ph=None):
    """ph: 0 ile 1 arası koşu anı, None: dinlenme duruşu. Her duruşta aynı parçalar aynı sırayla gelir."""
    g = lambda k, d=None: o.get(k, d); C, B, K = A(g('coat')), A(g('belly', (.70, .62, .52))), A(g('legs', g('coat'))); w, F, leg, lw = g('wide', 1), g('fur', .07), g('leg', .62), g('legw', 1); run = ph is not None; duty = g('duty', .32); q = ph or 0; T = q * TAU; G = g('gait', 1)
    up = (.075 * math.sin(T - 1.1) + .045) * G if run else 0; rock = .10 * math.sin(T + .7) * G if run else 0; arch = .09 * math.sin(T - 1.4) * G if run else 0; long = g('long', 1)
    hip = lambda s: A([.135 * w * s, .66 * long, leg + .20 + up + rock]); sho = lambda s: A([.125 * w * s, -.12 * long, leg + .16 + up - rock]); H0, S0 = (hip(1) + hip(-1)) / 2, (sho(1) + sho(-1)) / 2; mid = (H0 + S0) / 2 + A([0, 0, .06 + arch]); f = g('fat', 1)
    p = [ball(H0 + A([0, .06, .06]), A([.255 * w, .30, .27 * f]), C, F * 1.1, (0, 1, -.35), .14), ball(mid + A([0, .02, -.02]), A([.235 * w * g('waist', 1), .42 * long, .235 * f]), C, F * 1.1, (0, 1, -.15), .15), ball(S0 + A([0, -.02, .08]), A([.24 * w, .30, .29 * f]), C, F * 1.15, (0, 1, -.2), .15), ball(mid + A([0, -.05, -.15 * f]), A([.17 * w, .42 * long, .13 * f]), B, F * 1.1, (0, 1, -.3), .08)]
    nod = -.05 * math.sin(T + .4) * G if run else 0; ny, nz = g('head', (-.62, .36)); hd = S0 + A([0, ny * long, nz + nod]); r = g('skull', .19); nk = g('neck', .155)
    p += [bone(S0 + A([0, -.12, .12]), hd + A([0, .08, -.03]), .20 * w, nk, C, F * 1.2, (0, 1, -.1), .14), ball(hd, A([r * g('headw', 1.0), r * 1.1, r * .92]), g('headcol', C), F * .6, (0, 1, .2), .08), bone(hd + A([0, -r * .6, -.05]), hd + A([0, -r * .9 - g('snout', .22), -.09]), r * .5, r * .28, C, F * .3, (0, 1, .1), .06)]
    ew, eh, ex, tl, back = g('ear', (.075, .15, .115, .35, 0)); pin = back + (.15 + .12 * math.sin(T + 1) if run else 0)
    for s in (1, -1):
        d = A([math.sin(tl) * s, math.sin(pin), math.cos(tl)]); d /= np.linalg.norm(d); e = hd + A([ex * s, .02, r * .62]); p.append(dict(ball(e + d * eh * .5, A([ew, .032, eh * .62]), g('earback', C), F * .4, d, .03), rot=(-math.asin(d[1]), tl * s, 0)))
        if g('sharp'): p.append(bone(e + d * eh * .30, e + d * eh * 1.12, ew * .62, .010, g('earback', C), F * .3, d, .05))   # sivri kulak
        if g('lobe'): p.append(dict(ball(e + d * eh * .42 + A([0, .05, -ew * .62]), A([ew * .62, .03, eh * .40]), g('earback', C), F * .4, d, .08), rot=(-math.asin(d[1]) - .15, tl * s + .5 * s, 0)))
    if g('trunk'):   # fil: kalkık hortum, ucu geriye kıvrılır, koşarken sallanır
        a = [hd + A([.02, -r * .9, -.02])]; s_ = .10 * math.sin(T - .5) if run else 0
        for i in range(7): e = min(2.0, -.5 + i * .62); a.append(a[-1] + .155 * A([.16 + (s_ + .12) * (i > 2), -math.cos(e) * .8, math.sin(e)]))
        p += [bone(a[i], a[i + 1], .085 - i * .0075, .0775 - i * .0075, C, F * .4, (0, 0, -1), .03) for i in range(7)]
    off = g('off', (0, .10, .50, .62)); reach = g('reach', .40); lift = g('lift', .30)
    step = lambda o_, k, m: foot(q + o_, reach * k, lift * m, duty) if run else (.06, 0., .05)
    for s, o_ in ((1, off[0]), (-1, off[1])):   # arka bacak: kalça, diz, topuk, pati
        h = hip(s); y, z, a = step(o_, 1, 1); m = .30 * leg / .62; x = (.15 * w + (.03 if z > .1 else 0)) * s; paw = A([x, h[1] + y + .02, .05 + z]); hock = paw + m * A([0, -math.sin(a) + .28, math.cos(a)]); far = hock - h; L = np.linalg.norm(far); mx = leg * 1.22
        if L > mx: k = far * (1 - mx / L); hock = hock - k; paw = paw - k
        kn = ik(h, hock, leg * .62, leg * .62, 1 if True else -1)
        if kn[1] > (h[1] + hock[1]) / 2: kn[1] = h[1] + hock[1] - kn[1]
        td = A([0, -math.cos(a * 1.1), -math.sin(max(0, a) * 1.1)]); p += [bone(h + A([0, .02, -.02]), kn, .165 * lw * g('thigh', 1), .092 * lw, C, F * .8, k=.10), bone(kn, hock, .088 * lw, .050 * lw, C, F * .5, k=.05), bone(hock, paw, .048 * lw, .042 * lw, K, F * .35, k=.03), bone(paw, paw + td * .085, .050 * lw * g('paw', 1), .044 * lw * g('paw', 1), g('sole', K), F * .22, k=.03)]
    for s, o_ in ((1, off[2]), (-1, off[3])):   # ön bacak: omuz, dirsek, bilek, pati
        h = sho(s); y, z, a = step(o_, .95, .85); x = .125 * w * s; paw = A([x, h[1] + y - .04, .05 + z]); wr = paw + .17 * leg / .62 * A([0, -math.sin(a) + .05, math.cos(a)]); far = wr - h; L = np.linalg.norm(far); mx = leg * 1.02
        if L > mx: k = far * (1 - mx / L); wr = wr - k; paw = paw - k
        el = ik(h, wr, leg * .52, leg * .52, -1)
        if el[1] < (h[1] + wr[1]) / 2: el[1] = h[1] + wr[1] - el[1]
        td = A([0, -math.cos(a), -math.sin(max(0, a))]); p += [bone(h, el, .125 * lw, .075 * lw, C, F * .7, k=.09), bone(el, wr, .070 * lw, .048 * lw, C, F * .45, k=.04), bone(wr, paw, .045 * lw, .042 * lw, K, F * .3, k=.03), bone(paw, paw + td * .08, .050 * lw * g('paw', 1), .044 * lw * g('paw', 1), K, F * .22, k=.03)]
    t = g('tail'); n = len(t['r']); P0 = H0 + A([0, .30, .14]); pts = [P0]; ang = t.get('up', .1)   # kuyruk dalgası uca doğru gecikir
    for i in range(n - 1): a = ang + t.get('curl', 0) * i + (.32 * math.sin(T - i * .7 - .6) * t.get('wag', 1) if run else 0); sw = .22 * math.sin(T - i * .8) * t.get('wag', 1) if run else 0; pts.append(pts[-1] + t['seg'] * A([math.sin(sw), math.cos(a) * math.cos(sw), math.sin(a)]))
    for i in range(n - 1): d = pts[i + 1] - pts[i]; p.append(bone(pts[i], pts[i + 1], t['r'][i], t['r'][i + 1], t['col'][min(i, len(t['col']) - 1)], t['fur'][min(i, len(t['fur']) - 1)], d / np.linalg.norm(d) + A([0, .1, -.15]), .05))
    if g('mane'): M = g('mane'); p += [ball(S0 + A([0, ny * long * .45, nz * .55 + nod * .5]), A([.27, .27, .30]) * M[1], M[0], M[2], (0, 1, .1), .10), ball(hd + A([0, .07, .0]), A([.235, .16, .24]) * M[1], M[3], M[2] * .8, (0, .8, .4), .08)]
    return p
def hop(o, ph=None):
    """Kanguru: iki ayağıyla birlikte zıplar, kalın kuyruğu gövdeyi dengeler. ph ilk üçte birinde yerdedir."""
    g = lambda k, d=None: o.get(k, d); C, B, K, F = A(g('coat')), A(g('belly')), A(g('legs')), g('fur', .04); run = ph is not None; q = (ph or 0) % 1; D_ = .34; tall = .34 * (1 if g('gait', 1) > .5 else .32); far = 1 if g('gait', 1) > .5 else .5; air = q >= D_ if run else False; v = (q - D_) / (1 - D_) if air else 0; u = q / D_ if run and not air else 0; H_ = tall * 4 * v * (1 - v); dip = .11 * math.sin(math.pi * u); wave = math.sin(q * TAU - 1.2) if run else 0
    P0 = A([0, .14, .66 + H_ - dip]); lean = .92 + (-.16 * math.sin(math.pi * v) + .10 * math.sin(math.pi * u) if run else 0); ax = A([0, -math.cos(lean), math.sin(lean)]); ch = P0 + ax * .52; hd = ch + A([0, -.20, .33 + .02 * wave])
    p = [ball(P0 + A([0, .03, 0]), A([.255, .27, .27]), C, F, (0, .7, -.7), .14), bone(P0 + ax * .06, ch, .235, .165, C, F, (0, .7, -.7), .14), ball(P0 + ax * .22 + A([0, -.13, -.07]), A([.17, .16, .22]), B, F, (0, 0, -1), .08), ball(ch, A([.185, .17, .17]), C, F, (0, .7, -.7), .12), bone(ch + A([0, -.04, .06]), hd + A([0, .05, -.05]), .12, .088, C, F, (0, .3, -1), .10), ball(hd, A([.128, .155, .122]), C, F * .8, (0, 1, .1), .06), bone(hd + A([0, -.08, -.03]), hd + A([0, -.26, -.09]), .082, .050, C, F * .5, (0, 1, .1), .05)]
    for s in (1, -1):   # uzun kulaklar, koşarken geriye yatar
        tl, bk = .30, .10 + (.20 + .14 * wave if run else 0); d = A([math.sin(tl) * s, math.sin(bk), math.cos(tl)]); d /= np.linalg.norm(d); p.append(dict(ball(hd + A([.066 * s, .03, .07]) + d * .16, A([.062, .030, .185]), g('earback', C), F * .5, d, .03), rot=(-math.asin(d[1]), tl * s, 0)))
    for s in (1, -1):   # kısa ön kollar göğse toplanır
        a = ch + A([.155 * s, -.03, -.02]); e = a + A([.05 * s, .02 + .05 * (wave if run else 0), -.19]); w = e + A([-.03 * s, -.18, .03 + .04 * (wave if run else 0)]); p += [bone(a, e, .062, .045, C, F * .8, k=.05), bone(e, w, .042, .032, K, F * .5, k=.03), ball(w + A([0, -.03, -.01]), A([.036, .055, .034]), K, F * .3, k=.02)]
    for s in (1, -1):   # arka bacak: kalça, diz, topuk, uzun ayak
        lag = .02 * s if run else 0
        if not run: ty, tz, a = -.20, .05, .25
        elif air: k = smooth(min(1, max(0, v + lag))); ty, tz, a = -.32 * far + .66 * far * (1 - k) + .16 * math.sin(math.pi * v), .05 + H_ * .95 + .13 * math.sin(math.pi * v) * far, 1.25 * (1 - k) * far + .55 * math.sin(math.pi * v) + .08
        else: ty, tz, a = (-.32 + .66 * u) * far, .05, .08 + 1.17 * far * u ** 1.6
        h = P0 + A([.165 * s, -.02, -.02]); toe = A([.185 * s, .14 + ty, tz]); hock = toe + .36 * A([0, math.cos(a), math.sin(a)]); d = hock - h; L = np.linalg.norm(d)
        if L > .78: m_ = d * (1 - .78 / L); hock = hock - m_; toe = toe - m_
        kn = ik(h, hock, .38, .42, 1); mid = (h[1] + hock[1]) / 2
        if kn[1] > mid: kn[1] = 2 * mid - kn[1]
        kn[0] = .215 * s; p += [bone(h, kn, .185, .100, C, F * .9, k=.10), bone(kn, hock, .092, .050, C, F * .6, k=.05), bone(hock, toe, .050, .046, K, F * .4, k=.03), bone(toe, toe + A([0, -.13 * math.cos(a * .6), -.10 * max(0, math.sin(a * .6))]), .046, .028, K * .5, F * .2, k=.02)]
    pts = [P0 + A([0, .16, .0])]; r = [.150, .125, .105, .085, .066, .045]; base = -.24 + (.26 * math.sin(q * TAU - 2.4) if run else 0)   # kuyruk: yere inerken kalkar, havada iner
    for i in range(5): e = base + i * (.13 + (.07 * math.sin(q * TAU - 3.2 - i * .4) if run else 0)); pts.append(pts[-1] + .185 * A([.02 * (wave if run else 0), math.cos(e), math.sin(e)])); pts[-1][2] = max(pts[-1][2], .12)
    for i in range(5): d = pts[i + 1] - pts[i]; p.append(bone(pts[i], pts[i + 1], r[i], r[i + 1], C if i < 4 else A(g('tip', C)), F, d / np.linalg.norm(d), .12))
    return p
def waddle(o, ph=None):
    """Penguen: dik durur, bir ayaktan öbürüne yalpalar, kanatları dengesini sağlar."""
    g = lambda k, d=None: o.get(k, d); C, B, K, F = A(g('coat')), A(g('belly')), A(g('legs')), g('fur', .03); run = ph is not None; T = (ph or 0) * TAU; G = g('gait', 1) if run else 0; roll = .17 * math.sin(T) * G; up = .035 * abs(math.cos(T)) * G; base = A([.05 * math.sin(T) * G, 0, .10 + up])
    def at(x, y, z): return base + A([x * math.cos(roll) + z * math.sin(roll), y, z * math.cos(roll) - x * math.sin(roll)])
    down = (0, .25, -1); R_ = (0, roll, 0); P = lambda c, r, col, f, d, k: dict(ball(c, A(r), col, f, d, k), rot=R_)
    m = g('chick', 0); p = [P(at(0, 0, .34), [.30 + .07 * m, .27 + .06 * m, .33], C, F, down, .16), P(at(0, -.02, .72 - .06 * m), [.265 + .045 * m, .235 + .04 * m, .34], C, F, down, .16), P(at(0, -.13, .46), [.235, .19, .40], B, F, down, .06), bone(at(0, 0, .92), at(0, -.03, 1.17 - .05 * m), .165 + .06 * m, .125 + .06 * m, C, F, down, .10)]
    look = .05 * math.sin(T + .6) * G; hd = at(look, -.05, 1.27 - .06 * m); p += [ball(hd, A([.135, .15, .13]) * (1 + .62 * m), g('headcol', C), F * .8, (0, 1, -.2), .06), bone(hd + A([0, -.10, -.01]), hd + A([look * .3, -.27, -.04]), .042, .016, g('beak', K), .004, (0, -1, 0), .02)]
    for s in (1, -1):   # kanatlar: yalpaladığı yanın tersi açılır
        a = .34 + (.24 + .30 * math.sin(T) * s) * G; r = at((.245 + .05 * m) * s, .02, .93 - .08 * m); e = r + (.30 - .05 * m) * A([math.sin(a) * s, .06, -math.cos(a)]); w = e + (.30 - .08 * m) * A([math.sin(a + .16 * G) * s, .12, -math.cos(a + .16 * G)]); p += [bone(r, e, .085, .078, C, F * .8, k=.06), bone(e, w, .074, .034, C, F * .7, k=.04)]
    for s in (1, -1):   # ayaklar sırayla kalkar
        lift = max(0, math.sin(T) * s) * G if run else 0; y = -.16 * math.cos(T) * s * G; f = A([.135 * s, .0 + y, .045 + .15 * lift]); h = at(.13 * s, .02, .12); p += [bone(h, f + A([0, .06, .02]), .075, .045, K if g('bare', 1) else C, F * .3, k=.05)] + [bone(f + A([0, .07, 0]), f + A([.055 * j, -.13, -.015 + .10 * lift]), .036, .026, K, .004, k=.03) for j in (-1, 0, 1)]
    p.append(bone(at(0, .22, .14), at(0, .36, -.02), .085, .03, C, F, (0, .6, -1), .06)); return p
def paddle(o, ph=None):
    """Ördek: yatık gövde, dik boyun, iki yana sallanan yürüyüş."""
    g = lambda k, d=None: o.get(k, d); C, B, K, F = A(g('coat')), A(g('belly')), A(g('legs')), g('fur', .03); run = ph is not None; T = (ph or 0) * TAU; G = g('gait', 1) if run else 0; roll = .15 * math.sin(T) * G; yaw = .10 * math.cos(T) * G; up = .045 * abs(math.cos(T)) * G; base = A([.05 * math.sin(T) * G, 0, .16 + up]); R = rotm((0, roll, yaw))
    at = lambda x, y, z: base + R @ A([x, y, z], float); rot = (0, roll, yaw); P = lambda c, r, col, f, d, k: dict(ball(c, A(r), col, f, d, k), rot=rot); back = (0, 1, -.25)
    p = [P(at(0, .06, .36), [.295, .43, .265], C, F, back, .14), P(at(0, -.22, .40), [.25, .26, .25], C, F, back, .14), P(at(0, -.02, .22), [.22, .38, .16], B, F, back, .08), bone(at(0, .40, .40), at(0, .66, .52), .155, .045, C, F * 1.3, (0, 1, .1), .10)]
    nod = .05 * math.sin(2 * T + .5) * G; hd = at(0, -.40 - nod, .93); p += [bone(at(0, -.30, .50), at(0, -.36 - nod * .5, .74), .150, .095, C, F, (0, .4, -1), .12), bone(at(0, -.36 - nod * .5, .74), hd, .092, .090, C, F * .8, (0, .4, -1), .06), ball(hd + A([0, -.01, .03]), A([.122, .150, .118]), C, F * .7, (0, 1, 0), .06), bone(hd + A([0, -.12, 0]), hd + A([0, -.31, -.045]), .052, .046, g('beak'), .004, (0, -1, 0), .03)]
    for s in (1, -1):   # kapalı kanat, yürürken hafifçe açılır
        fl = (.03 + .035 * math.sin(T * 2 + (s > 0))) * G; p += [bone(at((.200 + fl) * s, -.20, .46), at((.200 + fl) * s, .16, .44), .125, .135, C, F, back, .07), bone(at((.200 + fl) * s, .16, .44), at((.075 + fl) * s, .56, .51), .132, .028, C, F * 1.2, back, .05)]
    for s in (1, -1):
        c = math.cos(T) * s; lift = max(0, math.sin(T) * s) * G; y = .16 * -c * G; h = at(.13 * s, .06, .16); f = A([.145 * s, .06 + y, .04 + .13 * lift]); p.append(bone(h, f + A([0, .05, .02]), .050, .030, K, .004, k=.05)); p += [bone(f + A([0, .06, 0]), f + A([.070 * j, -.13, -.012 - .05 * lift]), .032, .024, K, .004, k=.05) for j in (-1, 0, 1)]
    return p
def hen(P, c, R):   # dişi yaban ördeği: koyu benekler, kanatta mavi ayna, koyu tepe ve göz çizgisi
    body_ = np.maximum(np.clip((.72 - P[:, 2]) * 6, 0, 1), np.clip((P[:, 1] + .22) * 8, 0, 1)); u = np.arctan2(P[:, 0], P[:, 2] - .30) * 4.6; v = (P[:, 1] * .9 - P[:, 2] * .75) * 11; row = np.floor(v); x = (u + .5 * (row % 2)) % 1 - .5; y = v % 1; e = y - (1 - 3.2 * x * x) * .92   # tüyler kiremit gibi dizilir: içi koyu, kenarı açık
    ink = np.clip(-e * 5 - .2, 0, 1) * np.clip(1.15 - y * .55, 0, 1); c = c * (1 + (.55 - 1.25 * ink) * body_)[:, None]
    side = np.abs(P[:, 0]) > .20; y = P[:, 1]; z = P[:, 2] - .60; band = lambda a, b: np.clip((y - a) * 40, 0, 1) * np.clip((b - y) * 40, 0, 1) * side * np.clip(1.4 - np.abs(z) * 11, 0, 1)
    c = fade(c, (.82, .80, .76), band(.10, .31)); c = fade(c, (.020, .060, .36), band(.135, .275)); top = np.clip((P[:, 2] - 1.12) * 22, 0, 1) * (P[:, 1] < -.2); return fade(c, (.075, .045, .025), top * .85)
def tabby(P, c, R):   # tekir: sırttan yanlara inen koyu çizgiler, alında çizgiler
    up_ = np.clip((P[:, 2] - .50) * 5, 0, 1); w = noise(P, 5) * .5; rump = np.clip((P[:, 1] - .62) * 6, 0, 1); s = np.sin(P[:, 1] * 30 + w) * (1 - rump) + np.sin((P[:, 2] + .35 * np.abs(P[:, 0])) * 36 + w) * rump; k = np.clip(s * 2.6 - .5, 0, 1) * up_ * (P[:, 1] > -.52); dark = (.20, .048, .006); c = fade(c, dark, k * .85)
    spine = np.clip((.05 - np.abs(P[:, 0])) * 40, 0, 1) * (P[:, 2] > .88) * (P[:, 1] > -.5) * (P[:, 1] < .8); c = fade(c, dark, spine * .8); h = (P[:, 1] < -.52) & (P[:, 2] > .98); return fade(c, dark, h * np.clip(np.sin(np.abs(P[:, 0]) * 70 + 1.2) * 2.4 - .8, 0, 1) * .8)
def turn(a, b):   # a yönünü b yönüne çeviren dönme
    a, b = a / (np.linalg.norm(a) + 1e-9), b / (np.linalg.norm(b) + 1e-9); v = np.cross(a, b); c = a @ b; K_ = A([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K_ + K_ @ K_ / (1 + c + 1e-6)
def moves(rest, pose):
    out = []
    for r, q in zip(rest, pose):
        if r['t'] == 'b': out.append((rotm(q['rot']).T @ rotm(r['rot']) if any(r['rot']) else np.eye(3), r['c'], q['c'], None))
        else: out.append((turn(r['b'] - r['a'], q['b'] - q['a']), r['a'], q['a'], (r['b'] - r['a'], q['b'] - q['a'])))
    return out
def weights(parts, P, soft=.03): D = np.stack([dist(p, P) for p in parts]); w = np.exp(-np.clip(D - D.min(0), 0, 1) / soft); return w / w.sum(0)
def carry(M, W, P):
    out = np.zeros_like(P)
    for (R, c0, c1, ax), w in zip(M, W):
        q = P - c0
        if ax is not None: a0, a1 = ax; h = np.clip(q @ a0 / (a0 @ a0), 0, 1)[:, None]; X = c1 + h * a1 + (q - h * a0) @ R.T
        else: X = c1 + q @ R.T
        out += w[:, None] * X
    return out
def uncarry(M, W, P):   # carry'nin tersi: derinin kırışıkları gövdeyle birlikte gitsin
    out = np.zeros_like(P)
    for (R, c0, c1, ax), w in zip(M, W):
        q = P - c1
        if ax is not None: a0, a1 = ax; h = np.clip(q @ a1 / (a1 @ a1), 0, 1)[:, None]; X = c0 + h * a0 + (q - h * a1) @ R
        else: X = c0 + q @ R
        out += w[:, None] * X
    return out
def skin():   # çıplak, kırışık deri
    def b(N, L):
        s = N.new('ShaderNodeBsdfPrincipled'); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; s.inputs['Roughness'].default_value = .62; c = N.new('ShaderNodeAttribute'); c.attribute_name = 'yer'; w = N.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 7; L.new(c.outputs['Vector'], w.inputs['Vector'])
        mx = N.new('ShaderNodeVectorMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = (.10, .10, .10); L.new(w.outputs[1], mx.inputs[0]); st = N.new('ShaderNodeVectorMath'); st.operation = 'MULTIPLY'; st.inputs[1].default_value = (.75, .75, 1.7); L.new(c.outputs['Vector'], st.inputs[0]); L.new(st.outputs[0], mx.inputs[2]); prev = None; dark = None
        for k, (sc, dist_, wd) in enumerate(((21, .010, .16), (54, .005, .22))):
            v = N.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = sc; L.new(mx.outputs[0], v.inputs['Vector']); r_ = N.new('ShaderNodeMapRange'); r_.inputs['From Max'].default_value = wd; r_.interpolation_type = 'SMOOTHSTEP'; L.new(v.outputs[0], r_.inputs[0]); u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .5; u.inputs['Distance'].default_value = dist_; L.new(r_.outputs[0], u.inputs['Height'])
            if prev: L.new(prev.outputs[0], u.inputs['Normal'])
            prev = u; q = N.new('ShaderNodeMapRange'); q.inputs['To Min'].default_value = .84 + .04 * k; L.new(r_.outputs[0], q.inputs[0]); m = N.new('ShaderNodeVectorMath'); m.operation = 'SCALE'; L.new((dark or a).outputs[0], m.inputs[0]); L.new(q.outputs[0], m.inputs['Scale']); dark = m
        L.new(dark.outputs[0], s.inputs['Base Color']); L.new(prev.outputs[0], s.inputs['Normal']); return s.outputs[0]
    return mat('deri', b)
def spin(M, W, V): out = sum(w[:, None] * (V @ m[0].T) for m, w in zip(M, W)); return out / (np.linalg.norm(out, axis=1)[:, None] + 1e-9)
def normal(parts, P, e=.01): N = np.stack([field(parts, P + d * e) - field(parts, P - d * e) for d in np.eye(3)], -1); return N / (np.linalg.norm(N, axis=1)[:, None] + 1e-9)
class Runner:
    def __init__(s, o, count=70000, seed=3):
        R = np.random.default_rng(seed); s.o = o; s.form = hop if o.get('hop') else waddle if o.get('waddle') else paddle if o.get('duck') else body; s.rest = s.form(o); v, f, n = surface(s.rest, .02); T = v[f]; ar = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1); i = R.choice(len(f), count, p=ar / ar.sum()); a, b = R.random((2, count)); q = a + b > 1; a[q], b[q] = 1 - a[q], 1 - b[q]; t = T[i]; P = t[:, 0] + (t[:, 1] - t[:, 0]) * a[:, None] + (t[:, 2] - t[:, 0]) * b[:, None]
        c, L, C = blend(s.rest, P); c = o['paint'](P, c, s.rest) if o.get('paint') else c; s.P, s.L = P, L * R.uniform(.75, 1.25, count); s.C = C / (np.linalg.norm(C, axis=1)[:, None] + 1e-6); s.W = weights(s.rest, P); s.J = R.normal(0, .13, (count, 3)) + np.stack([noise(P + k * 3.1, 23) for k in range(3)], -1) * .22
        s.col = np.clip(c * (1 + .24 * noise(P, 9)[:, None]) * R.uniform(.74, 1.24, (count, 1)), .004, .95); s.r = np.full(count, o.get('thick', .0032)) * R.uniform(.7, 1.2, count)
    def frame(s, ph):
        pose = s.form(s.o, ph); M = moves(s.rest, pose); v, f, n = surface(pose, .02); col, _, _ = blend(pose, v); o = mesh('govde', v, f, np.clip(col * s.o.get('skin', .55), 0, 1), skin() if s.o.get('skin') else painted(.7))
        if s.o.get('skin'): (o or bpy.data.objects['govde']).data.attributes.new('yer', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', uncarry(M, weights(pose, v), v).astype('f4').ravel())
        P = carry(M, s.W, s.P)
        for _ in range(3): N = normal(pose, P); P = P - N * field(pose, P)[:, None]
        C = spin(M, s.W, s.C); C = C - (C * N).sum(1)[:, None] * N; C /= np.linalg.norm(C, axis=1)[:, None] + 1e-6; D = C * .95 + N * .40 + s.J; D /= np.linalg.norm(D, axis=1)[:, None]; t = np.linspace(0, 1, 5)[None, :, None]; up = N * .75 + C * .5
        pts = P[:, None] - N[:, None] * .004 + s.L[:, None, None] * (up[:, None] * t * (1 - t) * .9 + D[:, None] * (t * .35 + t * t * .65)); hairs(pts, s.col, s.r, furmat())
        if s.o.get('quill'):   # dikenler: açık dipli, koyu halkalı, sivri; yalnızca sırtta
            R = np.random.default_rng(9); k = np.flatnonzero((s.P[:, 2] > .46) & (s.P[:, 1] > -.42)); k = R.choice(k, min(len(k), 6500), replace=False); d = N[k] * .75 + C[k] * .75 + R.normal(0, .22, (len(k), 3)); d /= np.linalg.norm(d, axis=1)[:, None]; L = R.uniform(.17, .25, len(k))[:, None]
            needles(P[k], d, R)
def light(): sky((1, .86, .70), .75); sun((.35, 1, -.55), 5.5, (1, .80, .55), 3); sun((-.4, -.9, -.6), 1.5, (1, .92, .82), 25); area((0, 5, 2.5), (0, 0, .8), 120, 4, (1, .95, .9))
def needles(P, d, R):   # her diken üç renkli halkadan oluşur
    d = d / np.linalg.norm(d, axis=1)[:, None]; L = R.uniform(.17, .25, len(P))[:, None]
    for a, b, col in ((0, .5, (.60, .46, .28)), (.5, .78, (.055, .032, .02)), (.78, 1, (.78, .66, .46))): q = P[:, None] + d[:, None] * L[:, None] * np.linspace(a, b, 3)[None, :, None]; hairs(q, np.tile(A(col), (len(P), 1)) * R.uniform(.75, 1.2, (len(P), 1)), np.full(len(P), .0075 * (1 - a * .6)), plain_hair(), .75 if b < 1 else .1)
def plain_hair(): return painted(.45, attr='renk')
WHITE = (.74, .68, .60)
def fade(c, k, w): return c + (A(k) - c) * np.clip(w, 0, 1)[:, None]
def back(P, c, k=.5, z=.95, s=.22): return c * (1 - k * np.clip((P[:, 2] - z) / s, 0, 1) * (1 - np.clip(np.abs(P[:, 0]) / .16 - .35, 0, 1)))[:, None]   # sırttaki koyu çizgi
def fleck(P, f, a, b): return np.clip((noise(P * [1.2, .9, 1.2], f) - a) * b, 0, 1)
def fawn(P, c, R):
    dot = np.clip((np.sin(P[:, 1] * 34 + 1.2 * np.sin(P[:, 2] * 9)) * np.sin(P[:, 2] * 30 + P[:, 1] * 7 + np.abs(P[:, 0]) * 26) - .55) * 5, 0, 1) * (P[:, 2] > .62); c = back(P, c, .45, 1.0); c = fade(c, WHITE, dot * .85); return fade(c, WHITE, np.clip(1 - np.linalg.norm((P - A([0, .98, .84])) / A([.15, .2, .17]), axis=1), 0, .45) * 3)
KINDS = {
  'tilki': dict(coat=(.34, .095, .018), legs=(.030, .018, .013), wide=.86, waist=.86, leg=.56, skull=.165, ear=(.075, .19, .115, .30, 0), earback=(.035, .02, .014), snout=.26, fur=.075, head=(-.60, .26), legw=.86, tail=dict(seg=.21, r=[.07, .115, .135, .13, .09, .03], col=[(.32, .085, .018)] * 3 + [(.45, .20, .10), WHITE], fur=[.12, .14, .15, .14, .12], up=.02, curl=-.06), paint=lambda P, c, R: back(P, c, .35)),
  'kurt': dict(coat=(.20, .175, .15), legs=(.34, .29, .24), wide=.95, leg=.70, skull=.195, ear=(.075, .15, .115, .28, 0), earback=(.10, .075, .055), snout=.28, fur=.085, head=(-.62, .22), tail=dict(seg=.17, r=[.07, .10, .115, .11, .08, .03], col=[(.20, .175, .15)] * 4 + [(.04, .035, .03)], fur=[.10, .13, .13, .13, .10], up=-.45, curl=.05), paint=lambda P, c, R: back(P, c * (1 - .55 * np.clip(.2 + noise(P * [1, .8, 1.6], 12) * .9 + (P[:, 2] - .95) * 1.6, 0, 1)[:, None]), .3)),
  'aslan': dict(coat=(.44, .245, .095), belly=(.66, .50, .32), legs=(.50, .32, .15), wide=.96, waist=.84, leg=.66, legw=1.10, skull=.20, headw=1.05, ear=(.072, .085, .14, .62, 0), earback=(.09, .05, .03), snout=.2, fur=.034, head=(-.60, .30), paw=1.25, sole=(.16, .09, .06), tail=dict(seg=.135, r=[.050, .036, .030, .028, .028, .045, .012], col=[(.44, .245, .095)] * 4 + [(.13, .062, .03)], fur=[.03, .03, .03, .03, .11, .11], up=-1.05, curl=.12, wag=.9), paint=lambda P, c, R: back(P, c * (1 - .30 * fleck(P, 24, .25, 3))[:, None], .28)),
  'geyik': dict(coat=(.33, .135, .045), belly=(.72, .62, .5), legs=(.40, .20, .085), hoof=1, wide=.80, waist=.86, leg=.86, legw=.68, skull=.15, neck=.105, ear=(.060, .20, .125, .85, 0), earback=(.30, .15, .07), snout=.24, fur=.034, head=(-.58, .52), paw=.95, sole=(.03, .022, .018), zoom=1.28, lift=.42, reach=.46, tail=dict(seg=.09, r=[.06, .075, .055, .02], col=[WHITE], fur=[.10, .12, .10], up=.75, curl=.1, wag=.5), paint=fawn),
  'ayi': dict(coat=(.085, .040, .018), belly=(.07, .034, .016), legs=(.050, .024, .012), wide=1.22, waist=1.12, fat=1.18, leg=.52, legw=1.40, skull=.235, neck=.21, ear=(.085, .085, .17, .5, 0), snout=.2, fur=.095, head=(-.60, .20), paw=1.25, reach=.32, lift=.24, tail=dict(seg=.06, r=[.06, .06, .03], col=[(.08, .038, .017)], fur=[.08, .08], up=-.4), paint=lambda P, c, R: c * (1 + .9 * np.clip((P[:, 2] - .95) * 2.2, 0, 1) * (.6 + .4 * noise(P, 7)))[:, None]),
  'tavsan': dict(coat=(.30, .205, .125), belly=(.74, .68, .60), legs=(.36, .26, .17), wide=.86, waist=.98, fat=1.08, long=.72, leg=.42, legw=1.0, skull=.165, ear=(.055, .36, .075, .16, .25), earback=(.24, .16, .10), snout=.11, fur=.07, head=(-.62, .24), off=(0, .02, .46, .54), reach=.42, lift=.30, gait=1.5, thigh=1.2, paw=1.15, sole=(.50, .42, .33), tail=dict(seg=.06, r=[.05, .07, .05], col=[WHITE], fur=[.07, .08], up=.8, wag=.4), paint=lambda P, c, R: c * (1 - .45 * fleck(P, 30, .0, 1.5))[:, None]),
  'sincap': dict(coat=(.36, .105, .022), belly=(.74, .66, .56), legs=(.30, .085, .02), wide=.74, waist=.84, long=.80, leg=.40, legw=.80, skull=.15, ear=(.045, .10, .085, .22, 0), snout=.12, fur=.055, head=(-.58, .22), off=(0, .04, .48, .56), reach=.40, lift=.28, gait=1.35, thigh=1.15, tail=dict(seg=.18, r=[.05, .10, .135, .145, .13, .07], col=[(.34, .09, .018)] * 5, fur=[.14, .19, .20, .20, .16], up=.35, curl=.18, wag=.7), paint=lambda P, c, R: back(P, c, .25)),
  'fil': dict(look=.62, coat=(.150, .135, .128), belly=(.175, .155, .145), legs=(.135, .121, .114), skin=1.0, wide=1.16, waist=1.10, fat=1.14, leg=.72, legw=1.9, thigh=1.1, skull=.25, headw=1.0, neck=.20, ear=(.27, .56, .17, 1.72, .42), earback=(.135, .120, .113), snout=.05, fur=.020, thick=.0010, trunk=1, head=(-.58, .34), paw=1.15, sole=(.20, .165, .145), off=(0, .5, .62, .12), reach=.27, lift=.20, gait=.55, zoom=1.30, lobe=1, tail=dict(seg=.13, r=[.040, .030, .024, .020, .026, .010], col=[(.14, .125, .118)] * 4 + [(.03, .025, .02)], fur=[.012, .012, .012, .02, .10], up=-1.15, curl=.02, wag=.9), paint=lambda P, c, R: c * (1 + .35 * noise(P, 5))[:, None]),
  'kanguru': dict(hop=1, look=.68, zoom=1.36, coat=(.36, .165, .075), belly=(.62, .50, .38), legs=(.20, .10, .055), earback=(.27, .125, .06), tip=(.16, .075, .035), fur=.040, paint=lambda P, c, R: back(P, c * (1 - .25 * fleck(P, 26, .2, 2))[:, None], .22, 1.0)),
  'yavru-penguen': dict(waddle=1, chick=1, look=.70, zoom=1.12, coat=(.165, .162, .170), belly=(.20, .198, .205), headcol=(.022, .022, .026), legs=(.34, .15, .06), beak=(.10, .07, .06), fur=.052, thick=.0040, paint=lambda P, c, R: fade(c * (1 + .25 * noise(P, 6))[:, None], (.022, .022, .026), np.clip((P[:, 2] - 1.00) * 14, 0, 1))),
  'penguen': dict(waddle=1, look=.72, zoom=1.12, coat=(.030, .036, .050), belly=(.80, .78, .72), legs=(.26, .115, .035), beak=(.10, .07, .06), fur=.022, thick=.0036, paint=lambda P, c, R: fade(c * (1 + .5 * fleck(P, 30, .0, 2))[:, None], (.80, .42, .05), np.clip(1 - np.abs(P[:, 2] - 1.26) / .07, 0, 1) * np.clip((np.abs(P[:, 0]) - .085) * 25, 0, 1) * (P[:, 1] < .03))),
  'kedi': dict(coat=(.50, .200, .050), belly=(.80, .74, .66), legs=(.80, .74, .66), wide=.80, waist=.86, leg=.54, legw=.86, skull=.185, headw=1.08, ear=(.082, .13, .120, .34, .1), sharp=1, zoom=1.22, look=.665, earback=(.44, .165, .040), snout=.10, fur=.048, head=(-.56, .30), paw=1.10, sole=(.62, .28, .22), tail=dict(seg=.135, r=[.050, .050, .048, .046, .042, .024], col=[(.50, .20, .05), (.20, .048, .006)] * 2 + [(.80, .74, .66)], fur=[.05, .055, .055, .055, .05], up=.95, curl=.10, wag=.7), paint=tabby),
  'ordek': dict(duck=1, look=.56, zoom=1.0, coat=(.21, .125, .060), belly=(.40, .28, .165), legs=(.72, .27, .035), beak=(.70, .34, .06), fur=.030, thick=.0036, paint=hen),
  'kirpi': dict(coat=(.30, .20, .12), belly=(.40, .29, .19), legs=(.12, .075, .05), wide=1.12, waist=1.16, fat=1.12, long=.66, leg=.26, legw=.72, skull=.15, ear=(.05, .055, .115, .6, 0), snout=.2, fur=.045, head=(-.62, .02), reach=.20, lift=.14, gait=.45, off=(0, .5, .5, 0), tail=dict(seg=.03, r=[.03, .02], col=[(.2, .13, .08)], fur=[.02], up=-.3), quill=1),
}
if __name__ == '__main__':
    name, n, size, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), None
    from pathlib import Path
    out = Path(sys.argv[4]); out.mkdir(parents=True, exist_ok=True)
    if name == 'top':   # kıvrılmış kirpi
        o = KINDS['kirpi']; fresh(size, size, 48); light(); p = [ball((0, 0, .5), (.42, .42, .42), o['coat'], .03)]; v, f, nn = surface(p); mesh('t', v, f, np.tile(A(o['coat']) * .5, (len(v), 1)), painted(.7)); g = np.random.default_rng(5); d = g.normal(0, 1, (9000, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; P = A([0, 0, .5]) + d * .41; d = d + g.normal(0, .28, d.shape); needles(P, d, g); camera((0, 5.2, 1.6), (0, 0, .5), 13); render(str(out / 'top.png')); sys.exit()
    mode = sys.argv[6] if len(sys.argv) > 6 else 'kos'; spec = dict(KINDS[name])
    if mode == 'yuru': spec.update(off=(0, .5, .25, .75), reach=spec.get('reach', .4) * .55, lift=spec.get('lift', .3) * .45, gait=.22, duty=.60)
    R = Runner(spec)
    for i in [int(x) for x in sys.argv[5].split(',')] if len(sys.argv) > 5 and sys.argv[5] else range(n):
        fresh(size, size, 40); light(); R.frame(i / n); z = R.o.get('zoom', 1) * (1 if mode == 'kos' else 1.14); camera((0, 5.2, 2.05), (0, .2, R.o.get('look', .70) * z), 20 * z); render(str(out / f'{name}-{mode}-{i:02d}.png' if mode != 'kos' else f'{name}-{i:02d}.png'))
