"""MakeHuman'ın CC0 lisanslı gövdesinden sol eli keser, parmakları açıp düzleştirir. Çıktı: tepe noktaları, yüzler, eklemler.
El düzlemi: x sağa, y parmak uçlarına, z avuçtan dışarı; bir birim avuç boyu (bilek ile orta parmak kökü arası)."""
import json, sys
import numpy as np

def rot(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)

def build(obj, mhw, spread=(17, 4, -7, -21), curl=((6, 9, 6), (4, 8, 6), (5, 9, 6), (8, 10, 7)), thumb=(50, 36, 30)):
    V, F, J, g = [], [], {}, ''
    for l in open(obj):
        p = l.split()
        if not p: continue
        if p[0] == 'v': V.append([float(x) for x in p[1:4]])
        elif p[0] == 'g': g = p[1]
        elif p[0] == 'f':
            f = [int(a.split('/')[0]) - 1 for a in p[1:]]
            if g == 'body': F.append(f)
            elif g.startswith('joint-l-'): J.setdefault(g[8:], set()).update(f)
    V = np.array(V); J = {k: V[list(v)].mean(0) for k, v in J.items()}
    W = {k[:-2]: dict(v) for k, v in json.load(open(mhw))['weights'].items() if k.endswith('.L')}
    wrist, mcp = J['hand'], J['finger-3-1']; y = mcp - wrist; S = np.linalg.norm(y); y /= S
    side = J['finger-2-1'] - J['finger-5-1']; z = np.cross(side, y); z /= np.linalg.norm(z); x = np.cross(y, z)
    M = np.stack([x, y, z]); to = lambda p: (p - wrist) @ M.T / S
    V = to(V); J = {k: to(v) for k, v in J.items()}
    if J['finger-2-4'][2] < 0: V[:, 2] *= 1
    R, T = {}, {}   # kemik: dönüş ve yeni başlangıç
    new = {}
    for f in range(1, 6):
        at = J[f'finger-{f}-1'].copy()
        for i in range(1, 4):
            a, b = J[f'finger-{f}-{i}'], J[f'finger-{f}-{i+1}']; d = b - a
            if f == 1:
                t = np.radians(thumb[i - 1]); D = np.array([np.sin(t), np.cos(t), .30 - .04 * i])
            else:
                s = np.radians(spread[f - 2]); c = np.radians(sum(curl[f - 2][:i])) * SIGN; D = np.array([np.sin(s) * np.cos(c), np.cos(s) * np.cos(c), np.sin(c)])
            r = rot(d, D); R[f'finger{f}-{i}'] = (r, a, at); new[f'{f}-{i}'] = at; at = at + r @ d
        new[f'{f}-4'] = at
    out = np.zeros_like(V); tot = np.zeros(len(V))
    for name, w in W.items():
        idx = np.fromiter(w.keys(), int); ww = np.fromiter(w.values(), float); P = V[idx]
        if name in R:
            # Parmak kalınlaşır: kemiğe dik uzaklık büyür, boy aynı kalır.
            r, a, at = R[name]; f, i = name[6:].split('-'); d = J[f'finger-{f}-{int(i)+1}'] - a; d /= np.linalg.norm(d); q = P - a; along = (q @ d)[:, None] * d; k = FAT[int(f) - 1][int(i) - 1]; P = (along + (q - along) * k) @ r.T + at
        out[idx] += P * ww[:, None]; tot[idx] += ww
    ok = tot > 0; out[ok] /= tot[ok][:, None]; out[~ok] = V[~ok]
    keep = [f for f in F if (V[f, 1] > -1.9).all() and any(k in f for k in KEEP(W))]
    ids = sorted({i for f in keep for i in f}); m = {i: k for k, i in enumerate(ids)}
    return out[ids], [[m[i] for i in f] for f in keep], {k: v.tolist() for k, v in new.items()}, J
SIGN = -1
FAT = ((1.12, 1.2, 1.3), (1.12, 1.18, 1.22), (1.1, 1.16, 1.2), (1.1, 1.18, 1.22), (1.1, 1.18, 1.25))
def KEEP(W, c={}):
    if 's' not in c: c['s'] = {i for k, w in W.items() if k.startswith(('finger', 'metacarpal', 'wrist', 'lowerarm')) for i in w}
    return c['s']
