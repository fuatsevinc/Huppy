# Buz devri hayvanlarını kodla yontar: parçalar yumuşak birleşir (SDF), yüzey üçgen ağa çevrilir, her köşeye kemik ağırlığı, renk ve tüy boyu yazılır.
# Kullanım: python3 tools/mamut/yap.py [ad ...]   Gerekenler: pip install numpy scikit-image. Çıktı: public/mamut/<ad>.bin (mammoth3d.js okur).
# Birim metredir: y yukarı, hayvan +z yönüne bakar, sol yanı +x. Dosya: uint32 başlık boyu, JSON başlık, sonra köşe ve üçgen dizileri.
import json, struct, sys, pathlib, numpy as np
from skimage.measure import marching_cubes
A = lambda *v: np.array(v[0] if len(v) == 1 else v, float)
OUT = pathlib.Path(__file__).resolve().parents[2] / 'public/mamut'
def noise(P, s): return (np.sin(P[:, 0] * s + 1.3 * np.sin(P[:, 1] * s * .7)) + np.sin(P[:, 1] * s * 1.3 + 1.7 * np.sin(P[:, 2] * s * .9)) + np.sin(P[:, 2] * s * 1.1 + 1.1 * np.sin(P[:, 0] * s * .8))) / 3

class Beast:
    def __init__(s): s.parts, s.bones, s.meta = [], [], {}
    def bone(s, name, parent, at): s.bones.append((name, parent, A(at))); return name
    def ball(s, b, c, r, col, fur, k=.12, tilt=0): s.parts.append(dict(t='b', b=b, c=A(c), r=A(r if hasattr(r, '__len__') else (r,) * 3), col=A(col), fur=fur, k=k, tilt=tilt))
    def rod(s, b, p, q, ra, rb, col, fur, k=.08, flat=1): s.parts.append(dict(t='c', b=b, a=A(p), q=A(q), ra=ra, rb=rb, col=A(col), fur=fur, k=k, flat=flat))
    def both(s, f):
        for side, n in ((1, 'S'), (-1, 'G')): f(side, n)

def dist(p, P):
    if p['t'] == 'b':
        q = P - p['c']; a = p['tilt']
        if a: c, n = np.cos(a), np.sin(a); q = np.stack([q[..., 0], q[..., 1] * c + q[..., 2] * n, q[..., 2] * c - q[..., 1] * n], -1)
        n = np.linalg.norm(q / p['r'], axis=-1); m = np.linalg.norm(q / p['r'] ** 2, axis=-1); return n * (n - 1) / np.maximum(m, 1e-6)
    d = p['q'] - p['a']; f = A(1 / p['flat'], 1, 1); h = np.clip((P - p['a']) @ d / (d @ d), 0, 1); return np.linalg.norm((P - p['a'] - h[..., None] * d) * f, axis=-1) - (p['ra'] + (p['rb'] - p['ra']) * h)
def field(parts, P):
    d = None
    for p in parts:
        e = dist(p, P)
        if d is None: d = e; continue
        h = np.clip(.5 + .5 * (d - e) / p['k'], 0, 1); d = d * (1 - h) + e * h - p['k'] * h * (1 - h)
    return d

def save(name, B, step, paint=None, soft=.07):
    parts = B.parts; lo = np.min([np.minimum(p['a'], p['q']) - max(p['ra'], p['rb']) * max(1, p['flat']) if p['t'] == 'c' else p['c'] - p['r'].max() for p in parts], 0) - .2; hi = np.max([np.maximum(p['a'], p['q']) + max(p['ra'], p['rb']) * max(1, p['flat']) if p['t'] == 'c' else p['c'] + p['r'].max() for p in parts], 0) + .2
    ax = [np.arange(a, b, step) for a, b in zip(lo, hi)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1); v, f, _, _ = marching_cubes(np.concatenate([field(parts, g) for g in np.array_split(G, 6)]), 0, spacing=(step,) * 3); v = v + lo
    # Ağ gevşetilir: marching cubes'un ince üçgenleri eşitlenir, sonra köşeler yüzeye geri çekilir.
    E = np.unique(np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1), axis=0); n = np.bincount(E.ravel(), minlength=len(v))[:, None]
    grad = lambda P, e=.012: (lambda g: g / np.maximum(np.linalg.norm(g, axis=1), 1e-9)[:, None])(np.stack([field(parts, P + d * e) - field(parts, P - d * e) for d in np.eye(3)], -1))
    for _ in range(5):
        s = np.zeros_like(v); np.add.at(s, E[:, 0], v[E[:, 1]]); np.add.at(s, E[:, 1], v[E[:, 0]]); v = v * .4 + s / n * .6; v -= grad(v) * field(parts, v)[:, None]
    N = grad(v); c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); f = f if (c * N[f[:, 0]]).sum() > 0 else f[:, ::-1]
    D = np.stack([dist(p, v) for p in parts]); w = np.exp(-np.clip(D - D.min(0), 0, 2) / soft); w /= w.sum(0); col = w.T @ np.stack([p['col'] for p in parts]); fur = w.T @ A([p['fur'] for p in parts])
    wb = np.exp(-np.clip(D - D.min(0), 0, 2) / (soft * 1.5)); names = [b[0] for b in B.bones]; W = np.zeros((len(v), len(names)))
    for p, r in zip(parts, wb): W[:, names.index(p['b'])] += r
    top = np.argsort(-W, 1)[:, :4]; ww = np.take_along_axis(W, top, 1); ww /= ww.sum(1)[:, None]; q = np.round(ww * 255).astype(int); q[:, 0] += 255 - q.sum(1)
    # Kapanma: her köşenin önündeki boşluk. Karnın altı, bacak araları ve boyun altı koyulaşır.
    # Göz yüzeye oturtulur, çevresindeki tüy kısalır; yoksa kaşın altında kaybolur.
    ex, ey, ez, er = B.meta['eye']; e = A([[ex, ey, ez]]); e = e - grad(e) * (field(parts, e)[:, None] + er * .25); B.meta['eye'] = [*np.round(e[0], 4).tolist(), er]; near = np.linalg.norm(A(np.abs(v[:, 0]), v[:, 1], v[:, 2]).T - e, axis=1); fur = fur * np.clip((near - er * 1.1) / (er * 4.2), .04, 1)
    ao = np.zeros(len(v)); R = np.random.default_rng(4).normal(0, 1, (26, 3))
    for d in R / np.linalg.norm(R, axis=1)[:, None]: u = d + N * 1.15; u /= np.linalg.norm(u, axis=1)[:, None]; ao += np.minimum(*[np.clip(field(parts, v + u * s) / (s * .55), 0, 1) for s in (.22, .6)])
    ao = (ao / 26) ** .9; down = np.clip(.5 + .5 * N[:, 1], 0, 1); col, fur = paint(v, N, col, fur) if paint else (col, fur); col = col * (.34 + .66 * ao)[:, None] * (.74 + .26 * down)[:, None]
    lim = float(np.abs(v).max()) * 1.001; far = float(fur.max()); head = dict(n=len(v), f=len(f), lim=lim, fur=far, bones=[[b[0], names.index(b[1]) if b[1] else -1, *np.round(b[2], 4).tolist()] for b in B.bones], **B.meta); H = json.dumps(head, separators=(',', ':')).encode(); H += b' ' * (-(len(H) + 4) % 4)
    u8 = lambda a: np.clip(np.round(a), 0, 255).astype('u1'); i2 = lambda a: np.round(a).astype('<i2')
    OUT.mkdir(parents=True, exist_ok=True); body = struct.pack('<I', len(H)) + H + i2(v / lim * 32767).tobytes() + f.astype('<u2').tobytes() + np.round(N * 127).astype('i1').tobytes() + u8(np.sqrt(np.clip(col, 0, 1)) * 255).tobytes() + u8(fur / far * 255).tobytes() + top.astype('u1').tobytes() + q.astype('u1').tobytes(); (OUT / f'{name}.bin').write_bytes(body); assert len(v) < 65536; print(name, len(v), 'köşe', len(f), 'üçgen', len(body) // 1024, 'KB')

# Dört ayaklı hayvanın iskeleti ve bacakları. o: ölçüler. Dönen B'ye tür kendi gövdesini ekler.
def frame(o):
    B = Beast(); hip, sho, neck, head = A(o['hip']), A(o['sho']), A(o['neck']), A(o['head']); B.bone('kok', None, (0, hip[1], hip[2])); B.bone('gogus', 'kok', (0, sho[1], sho[2] - .25 * (sho[2] - hip[2]))); B.bone('boyun', 'gogus', neck); B.bone('bas', 'boyun', head); B.bone('cene', 'bas', A(head) + A(o['jaw'])); C = o['leg']; F = o['legfur']; R = o['r']; x = o['x']
    def legs(s, n):
        for k, base, z, y, rr in (('o', 'gogus', sho[2], sho[1], R), ('a', 'kok', hip[2], hip[1], o.get('rb', R))):
            X = x * s * (1 if k == 'o' else o.get('xb', 1)); knee = A(X, y * (.52 if k == 'o' else .54), z + (-.03 if k == 'o' else .10) * y); foot = A(X, o['foot'], z + (.0 if k == 'o' else -.04) * y); top = A(X, y * .98, z)
            a, b, c = (f'{k}{n}{i}' for i in (1, 2, 3)); B.bone(a, base, top); B.bone(b, a, knee); B.bone(c, b, foot)
            B.rod(a, top, knee, rr[0], rr[1], C, F, k=rr[0] * .5); B.ball(b, knee, rr[1] * 1.04, C, F, k=.05); B.rod(b, knee, foot, rr[1], rr[2], C, F * .9, k=.06); B.ball(c, foot + A(0, -o['foot'] * .35, rr[3] * o.get('toe', .12)), (rr[3], o['foot'] * .75, rr[3] * o.get('pad', 1.05)), o.get('footcol', C), F * o.get('footfur', .35), k=.06)
    B.both(legs); return B
def tail(B, pts, rs, col, fur):
    for i, p in enumerate(pts): B.bone(f'kuyruk{i}', f'kuyruk{i - 1}' if i else 'kok', p)
    for i in range(len(pts) - 1): B.rod(f'kuyruk{i}', pts[i], pts[i + 1], rs[i], rs[i + 1], col, fur if not hasattr(fur, '__len__') else fur[i], k=.05)
def curve(f, n=9): return [np.round(A(f(i / (n - 1))), 3).tolist() for i in range(n)]
def mamut():
    C, D, L = (.235, .105, .045), (.115, .050, .024), (.34, .175, .085); B = frame(dict(hip=(0, 1.72, -1.02), sho=(0, 1.86, .82), neck=(0, 2.42, 1.30), head=(0, 2.62, 1.66), jaw=(0, -.42, .22), leg=C, legfur=.30, x=.47, xb=.94, r=(.42, .30, .28, .33), rb=(.44, .28, .26, .31), foot=.17, footfur=.3, footcol=(.13, .075, .045), pad=1.0))
    B.ball('gogus', (0, 2.02, .72), (.86, .92, .92), C, .34, .2); B.ball('gogus', (0, 2.66, .66), (.50, .48, .60), D, .30, .3); B.ball('kok', (0, 1.94, -.20), (.88, .82, 1.00), C, .34, .25); B.ball('kok', (0, 1.84, -.98), (.78, .84, .72), C, .32, .25); B.ball('kok', (0, 1.30, -.15), (.70, .42, 1.05), D, .52, .2); B.ball('gogus', (0, 1.42, .95), (.60, .50, .50), D, .52, .2)
    B.rod('boyun', (0, 2.25, 1.05), (0, 2.58, 1.60), .70, .56, C, .34, .25); B.ball('bas', (0, 2.60, 1.80), (.52, .58, .52), C, .20, .15); B.ball('bas', (0, 3.02, 1.66), (.40, .46, .40), D, .34, .16); B.ball('bas', (0, 2.42, 2.12), (.34, .34, .30), L, .10, .15); B.ball('cene', (0, 2.06, 1.96), (.20, .15, .28), D, .26, .1)
    B.both(lambda s, n: (B.ball('bas', (.28 * s, 2.30, 2.12), (.17, .20, .22), L, .08, .1), B.bone('kulak' + n, 'bas', (.50 * s, 2.78, 1.58)), B.ball('kulak' + n, (.63 * s, 2.58, 1.50), (.085, .30, .21), C, .12, .05)))
    P = [(0, 2.34, 2.30), (0, 1.98, 2.52), (0, 1.60, 2.60), (0, 1.24, 2.60), (0, .90, 2.62), (0, .62, 2.74), (0, .50, 2.96)]; r = (.245, .205, .175, .150, .125, .105, .085)
    for i, p in enumerate(P[:-1]): B.bone(f'hortum{i}', f'hortum{i - 1}' if i else 'bas', p)
    for i in range(6): B.rod(f'hortum{i}', P[i], P[i + 1], r[i], r[i + 1], L, .075 - i * .006, .07)
    tail(B, [(0, 2.05, -1.66), (0, 1.65, -1.84), (0, 1.25, -1.90)], (.10, .07, .05), D, (.16, .30)); B.meta = dict(tall=3.4, long=4.6, eye=[.405, 2.66, 2.16, .070], tusks=[dict(b='bas', r=.115, c='fildisi', p=curve(lambda u: (.27 * 1 + .62 * np.sin(u * 2.5) * (1 - .35 * u), 2.16 - 1.02 * np.sin(u * 2.35) + .55 * u * u, 2.26 + 1.55 * np.sin(u * 1.75)), 14))]); save('mamut', B, .088, lambda v, N, c, f: (c * (1 + .30 * noise(v, 5))[:, None] * (1 + .55 * np.clip((v[:, 1] - 2.2) * .9, 0, 1) * (v[:, 2] < 1.3))[:, None], f))
def gergedan():
    C, D, L = (.20, .105, .055), (.105, .055, .030), (.30, .18, .11); B = frame(dict(hip=(0, 1.16, -.92), sho=(0, 1.18, .66), neck=(0, 1.48, 1.02), head=(0, 1.22, 1.46), jaw=(0, -.16, .18), leg=C, legfur=.13, x=.40, r=(.30, .20, .165, .20), rb=(.33, .20, .165, .20), foot=.13, footcol=(.07, .05, .04)))
    B.ball('gogus', (0, 1.36, .48), (.62, .64, .66), C, .17, .16); B.ball('gogus', (0, 1.86, .62), (.36, .34, .46), D, .26, .24); B.ball('kok', (0, 1.28, -.18), (.68, .60, .86), C, .22, .2); B.ball('kok', (0, 1.30, -.86), (.60, .60, .56), C, .20, .2); B.ball('kok', (0, .86, -.10), (.52, .30, .86), D, .34, .16)
    B.rod('boyun', (0, 1.50, .84), (0, 1.32, 1.40), .44, .30, C, .18, .18); B.ball('bas', (0, 1.24, 1.56), (.26, .27, .32), C, .09, .1); B.rod('bas', (0, 1.20, 1.66), (0, .98, 2.20), .245, .165, L, .05, .1); B.ball('bas', (0, .96, 2.24), (.17, .15, .13), L, .03, .06); B.ball('cene', (0, .90, 1.92), (.14, .10, .28), D, .08, .06)
    B.both(lambda s, n: (B.bone('kulak' + n, 'bas', (.20 * s, 1.46, 1.38)), B.ball('kulak' + n, (.25 * s, 1.60, 1.34), (.075, .16, .05), C, .07, .04))); tail(B, [(0, 1.50, -1.38), (0, 1.15, -1.50), (0, .85, -1.52)], (.06, .05, .04), D, (.06, .18))
    B.meta = dict(tall=2.2, long=3.9, eye=[.232, 1.25, 1.72, .042], tusks=[dict(b='bas', one=1, r=.125, c='boynuz', p=curve(lambda u: (0, 1.12 + 1.02 * u - .12 * u * u, 2.20 + .46 * np.sin(u * 1.5) - .22 * u * u), 10)), dict(b='bas', one=1, r=.10, c='boynuz', p=curve(lambda u: (0, 1.26 + .46 * u, 1.90 + .10 * u), 6))]); save('gergedan', B, .066, lambda v, N, c, f: (c * (1 + .32 * noise(v, 7))[:, None], f))
def ayi():
    C, D, L = (.155, .080, .038), (.085, .042, .022), (.27, .165, .095); B = frame(dict(hip=(0, 1.02, -.74), sho=(0, 1.10, .58), neck=(0, 1.40, .92), head=(0, 1.50, 1.30), jaw=(0, -.13, .12), leg=D, legfur=.15, x=.34, r=(.27, .185, .145, .18), rb=(.30, .19, .145, .17), foot=.11, toe=.55, pad=1.5, footcol=(.06, .035, .022)))
    B.ball('gogus', (0, 1.24, .50), (.56, .56, .62), C, .20, .15); B.ball('gogus', (0, 1.62, .50), (.34, .28, .42), L, .20, .2); B.ball('kok', (0, 1.16, -.14), (.56, .52, .74), C, .20, .2); B.ball('kok', (0, 1.16, -.72), (.56, .55, .50), C, .20, .2); B.ball('kok', (0, .86, -.06), (.44, .28, .70), D, .26, .15)
    B.rod('boyun', (0, 1.38, .74), (0, 1.48, 1.26), .42, .32, C, .22, .16); B.ball('bas', (0, 1.52, 1.34), (.30, .29, .30), C, .12, .1); B.ball('bas', (0, 1.66, 1.38), (.19, .15, .19), C, .10, .1); B.rod('bas', (0, 1.46, 1.48), (0, 1.38, 1.76), .165, .105, L, .045, .09); B.ball('bas', (0, 1.43, 1.84), (.070, .050, .045), (.012, .009, .009), .002, .02); B.rod('cene', (0, 1.33, 1.42), (0, 1.27, 1.72), .105, .070, L, .05, .04)
    B.both(lambda s, n: (B.bone('kulak' + n, 'bas', (.21 * s, 1.74, 1.22)), B.ball('kulak' + n, (.25 * s, 1.80, 1.21), (.10, .10, .05), D, .07, .05), B.ball('bas', (.15 * s, 1.44, 1.40), (.15, .15, .17), C, .10, .08))); tail(B, [(0, 1.24, -1.18), (0, 1.10, -1.28)], (.08, .05), C, .12)
    B.meta = dict(tall=2.0, long=2.9, eye=[.125, 1.575, 1.560, .030], nose=[0, 1.455, 1.865, .066, '#0d0a09'], claws=.17); save('ayi', B, .056, lambda v, N, c, f: (c * (1 + .28 * noise(v, 8))[:, None], f))
def geyik():
    C, D, L = (.235, .125, .060), (.115, .060, .032), (.52, .43, .33); B = frame(dict(hip=(0, 1.42, -.66), sho=(0, 1.42, .60), neck=(0, 1.78, .84), head=(0, 2.36, 1.24), jaw=(0, -.10, .10), leg=D, legfur=.045, x=.235, r=(.190, .080, .054, .078), rb=(.245, .092, .056, .078), foot=.10, footcol=(.03, .022, .018), footfur=.1))
    B.ball('gogus', (0, 1.56, .48), (.37, .47, .50), C, .10, .14); B.ball('gogus', (0, 1.90, .50), (.20, .22, .34), D, .12, .2); B.ball('kok', (0, 1.56, -.10), (.36, .41, .66), C, .09, .18); B.ball('kok', (0, 1.60, -.60), (.36, .40, .42), C, .09, .16); B.ball('kok', (0, 1.62, -.96), (.20, .24, .12), L, .09, .1)
    B.rod('boyun', (0, 1.74, .66), (0, 2.26, 1.12), .27, .125, L, .11, .14); B.ball('bas', (0, 2.36, 1.24), (.155, .165, .19), C, .05, .08); B.rod('bas', (0, 2.32, 1.34), (0, 2.16, 1.70), .125, .078, C, .03, .08); B.ball('bas', (0, 2.155, 1.745), (.066, .060, .045), (.02, .015, .014), .002, .03); B.rod('cene', (0, 2.22, 1.34), (0, 2.09, 1.64), .070, .048, L, .03, .04)
    B.both(lambda s, n: (B.bone('kulak' + n, 'bas', (.13 * s, 2.44, 1.14)), B.rod('kulak' + n, (.13 * s, 2.44, 1.14), (.36 * s, 2.40, 1.04), .050, .018, C, .025, .04))); tail(B, [(0, 1.74, -1.02), (0, 1.56, -1.14)], (.06, .035), L, .09)
    def palm(a, b, r, z=0): return dict(b='bas', r=r, c='boynuz', p=curve(lambda u: A(a) * (1 - u) + A(b) * u + A(0, .16 * np.sin(u * 3.14), z * np.sin(u * 3.14)), 7))
    B.meta = dict(tall=3.3, long=3.0, nose=[0, 2.165, 1.765, .062, '#0f0b0a'], eye=[.138, 2.395, 1.345, .030], tusks=[dict(b='bas', r=.050, c='boynuz', p=curve(lambda u: (.07 + 1.02 * u, 2.50 + .50 * u - .16 * np.sin(u * 3.1), 1.14 - .22 * np.sin(u * 2.6)), 10))] + [palm((.64 + .15 * i, 2.98 + .03 * i, .96 + .03 * i), (.60 + .30 * i, 3.38 + .06 * i - .05 * i * i, 1.02 + .05 * i), .034, -.05) for i in range(4)] + [palm((.28, 2.56, 1.06), (.36, 2.72, 1.44), .034), palm((1.02, 2.95, 1.10), (1.52, 2.98, 1.26), .036)], palm=[[.46, 2.58, 1.00], [.60, 3.02, .96], [.79, 3.06, .99], [.94, 3.08, 1.02], [1.10, 3.10, 1.05], [1.12, 2.95, 1.12], [.86, 2.72, .98]]); save('geyik', B, .050, lambda v, N, c, f: (c * (1 + .22 * noise(v, 8))[:, None], f), .05)
def kaplan():
    C, D, L = (.44, .255, .115), (.17, .085, .042), (.66, .56, .43); B = frame(dict(hip=(0, .90, -.66), sho=(0, .98, .52), neck=(0, 1.20, .80), head=(0, 1.30, 1.10), jaw=(0, -.10, .08), leg=C, legfur=.045, x=.225, r=(.185, .105, .080, .115), rb=(.215, .105, .070, .105), foot=.085, toe=.45, pad=1.25))
    B.ball('gogus', (0, 1.06, .44), (.35, .41, .47), C, .075, .12); B.ball('gogus', (0, 1.26, .42), (.18, .16, .32), C, .07, .16); B.ball('kok', (0, 1.01, -.12), (.275, .275, .62), C, .05, .16); B.ball('kok', (0, 1.00, -.60), (.31, .34, .38), C, .065, .14); B.ball('kok', (0, .84, -.02), (.20, .15, .52), L, .06, .1)
    B.rod('boyun', (0, 1.14, .62), (0, 1.28, 1.06), .255, .185, C, .075, .12); B.ball('bas', (0, 1.32, 1.13), (.200, .190, .215), C, .05, .08); B.ball('bas', (0, 1.27, 1.30), (.125, .105, .140), L, .025, .07); B.ball('bas', (0, 1.325, 1.425), (.048, .034, .030), (.20, .06, .05), .002, .02); B.rod('cene', (0, 1.17, 1.16), (0, 1.145, 1.36), .090, .066, L, .04, .03)
    B.both(lambda s, n: (B.bone('kulak' + n, 'bas', (.135 * s, 1.46, 1.06)), B.ball('kulak' + n, (.155 * s, 1.52, 1.05), (.070, .078, .032), D, .035, .04), B.ball('bas', (.065 * s, 1.235, 1.355), (.068, .058, .068), L, .02, .03))); tail(B, [(0, 1.14, -.98), (0, .98, -1.14), (0, .80, -1.22)], (.060, .052, .045), C, .06)
    def spot(v, N, c, f): s = np.clip((noise(v + 2, 17) + .7 * noise(v, 31) - .30) * 4, 0, 1) * np.clip((v[:, 1] - .45) * 3, 0, 1) * (v[:, 2] < 1.22); return c * (1 + .12 * noise(v, 7))[:, None] * (1 - .62 * s)[:, None], f
    B.meta = dict(tall=1.6, long=2.5, eye=[.096, 1.365, 1.300, .027], iris='kehribar', nose=[0, 1.335, 1.435, .040, '#5a2a26'], tusks=[dict(b='bas', r=.026, c='fildisi', p=curve(lambda u: (.068, 1.215 - .27 * u, 1.395 + .02 * u - .05 * u * u), 6))], claws=.11); save('kaplan', B, .042, spot, .045)
def bizon():
    C, D, L = (.190, .090, .040), (.070, .034, .018), (.34, .19, .095); B = frame(dict(hip=(0, 1.16, -.76), sho=(0, 1.20, .58), neck=(0, 1.50, .92), head=(0, 1.26, 1.34), jaw=(0, -.20, .10), leg=D, legfur=.10, x=.315, r=(.27, .135, .095, .115), rb=(.28, .135, .090, .11), foot=.10, footcol=(.025, .018, .015), footfur=.1))
    B.ball('gogus', (0, 1.36, .48), (.52, .60, .60), L, .18, .14); B.ball('gogus', (0, 1.92, .36), (.30, .34, .46), L, .20, .26); B.ball('kok', (0, 1.30, -.18), (.48, .48, .70), C, .10, .2); B.ball('kok', (0, 1.30, -.70), (.43, .45, .44), C, .07, .16); B.ball('gogus', (0, .96, .66), (.40, .38, .42), D, .32, .14)
    B.rod('boyun', (0, 1.56, .74), (0, 1.36, 1.24), .50, .33, D, .26, .16); B.ball('bas', (0, 1.38, 1.36), (.275, .26, .24), D, .18, .1); B.rod('bas', (0, 1.28, 1.44), (0, .98, 1.66), .215, .130, D, .05, .08); B.ball('bas', (0, .965, 1.71), (.125, .088, .070), (.016, .012, .012), .003, .03); B.rod('cene', (0, 1.02, 1.36), (0, .90, 1.56), .12, .085, D, .24, .05)
    B.both(lambda s, n: (B.bone('kulak' + n, 'bas', (.27 * s, 1.36, 1.24)), B.ball('kulak' + n, (.37 * s, 1.32, 1.20), (.12, .065, .035), D, .07, .04))); tail(B, [(0, 1.52, -1.12), (0, 1.14, -1.20), (0, .80, -1.20)], (.045, .032, .040), D, (.03, .14))
    B.meta = dict(tall=2.3, long=2.9, nose=[0, .985, 1.755, .095, '#0b0908'], eye=[.205, 1.245, 1.525, .032], tusks=[dict(b='bas', r=.072, c='koyu', p=curve(lambda u: (.22 + .44 * np.sin(u * 1.7), 1.52 + .05 * u + .40 * u * u, 1.32 + .10 * u), 9))]); save('bizon', B, .056, lambda v, N, c, f: (c * (1 + .30 * noise(v, 8))[:, None], f))
ALL = dict(mamut=mamut, gergedan=gergedan, ayi=ayi, geyik=geyik, kaplan=kaplan, bizon=bizon)
if __name__ == '__main__':
    for n in sys.argv[1:] or ALL: ALL[n]()
