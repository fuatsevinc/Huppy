# Oyunun okuduğu vektör kareleri: public/dunya/k/<derinlik>-<sütun>-<satır>.sik (gzip). Biçimi src/engine/globe-data.js açar.
# Derinlik 4 kareler ülke ve bölge bakışı içindir (orta), yapraklar köy bakışı için (y-). Kullanım: python3 tools/dunya/kareler.py <klasör> <çıktı>
import sys, os, json, gzip, pickle, time, glob, numpy as np, shapely, pyarrow.parquet as pq
from multiprocessing import Pool
D, OUT = sys.argv[1], sys.argv[2]; Q = 8192; LIMIT = 260000; DEEP = 8; MID = 4; MANY = 6000
def varint(a):
    a = np.asarray(a, 'int64'); z = ((a << 1) ^ (a >> 63)).astype('uint64'); parts = [(z >> np.uint64(7 * i)) & np.uint64(127) for i in range(5)]; M = np.stack(parts, 1); n = 1 + (z >= 1 << 7) + (z >= 1 << 14) + (z >= 1 << 21) + (z >= 1 << 28)
    keep = np.arange(5)[None] < n[:, None]; more = np.arange(5)[None] < (n - 1)[:, None]; return (M | (more.astype('uint64') << np.uint64(7)))[keep].astype('uint8').tobytes()
class Box:
    def __init__(s, k, c, r): s.k, s.c, s.r = k, c, r; s.d = 180 / 2 ** k; s.x, s.y = c * s.d - 180, r * s.d - 90
    def q(s, xy): return np.round((xy - [s.x, s.y]) / s.d * Q).astype('int64')
def lines(B, L, least=2):
    # çizgi ya da halka listesi -> [adet, n, dx, dy, ...]; aynı noktaya düşenler atılır
    out = [0]; count = 0; prev = np.zeros(2, 'int64')
    for p in L:
        p = B.q(p); p = p[np.r_[True, np.any(np.diff(p, axis=0) != 0, axis=1)]]
        if len(p) < least: continue
        out.append(len(p)); out.extend(np.diff(np.vstack([prev, p]), axis=0).ravel().tolist()); prev = p[-1]; count += 1
    out[0] = count; return out
def coords(g): g = shapely.get_parts(g) if not isinstance(g, np.ndarray) else g; return [shapely.get_coordinates(v) for v in g if not v.is_empty]
def rings(g, tol, small):
    if g is None or g.is_empty: return []
    R = shapely.get_rings(shapely.get_parts(g)); R = shapely.simplify(R[shapely.area(shapely.polygons(R)) > small], tol)   # halkalar tek tek: bütün çokgeni sadeleştirmek kuzey kıyılarında çok uzun sürer
    return [shapely.get_coordinates(r)[:-1] for r in R if shapely.get_num_coordinates(r) > 3 and shapely.Polygon(r).area > small]
def put(name, ints, words):
    b = varint(ints); raw = len(b).to_bytes(4, 'little') + b + '\n'.join(words).encode(); z = gzip.compress(raw, 9, mtime=0); open(f'{OUT}/k/{name}.sik', 'wb').write(z); return len(z)
def union(cells, tol=.0003):   # önce sadeleşir: kuzeyin yüz binlerce gölü başka türlü saatler sürer
    g = [shapely.from_wkb(w) for k in cells for w in WATER.get(k, [])]
    if not g: return None
    g = np.concatenate([np.atleast_1d(v) for v in g]); g = np.concatenate([shapely.get_parts(v) for v in g]); g = g[shapely.get_type_id(g) == 3]
    if tol: g = shapely.simplify(g[shapely.area(g) > tol * tol * 2], tol)
    if len(g) > MANY: g = g[np.argsort(-shapely.area(g))[:MANY]]   # göllerin en küçükleri bırakılır
    if not len(g): return None
    bad = ~shapely.is_valid(g); g[bad] = shapely.make_valid(g[bad])
    try: return shapely.union_all(g, grid_size=1e-5)
    except Exception: return shapely.unary_union(shapely.buffer(g, 0))
def cellsOf(B): n = 2 ** (DEEP - B.k); return [(r * 512 + c) for r in range(B.r * n, (B.r + 1) * n) for c in range(B.c * n, (B.c + 1) * n)]
def border(B, tol):
    box = shapely.box(B.x, B.y, B.x + B.d, B.y + B.d); out = []
    for name in ('ulke', 'bolge', 'tartisma'):
        T, G = NE[name]; i = T.query(box, 'intersects'); g = shapely.simplify(shapely.intersection(G[i], box), tol); out += lines(B, [p for v in g for p in coords(v) if len(p) > 1])
    return out
def places(B, idx):
    if not len(idx): return [0, 0], []
    X = np.stack([PL['x'][idx], PL['y'][idx]], 1); q = B.q(X); o = np.lexsort((q[:, 0], q[:, 1] // 256)); idx = idx[o]; q = q[o]; keys = [PL['country'][i] + '|' + PL['region'][i] for i in idx]; R = sorted(set(keys)); at = {k: i for i, k in enumerate(R)}; prev = np.zeros(2, 'int64'); d = np.diff(np.vstack([[0, 0], q]), axis=0)
    v = [int(PL['kind'][i]) + 4 * int(PL['ask'][i]) + 8 * min(7, int(np.log10(PL['pop'][i] + 1))) for i in idx]; ints = np.stack([d[:, 0], d[:, 1], v, [at[k] for k in keys]], 1).ravel().tolist(); return [len(R), len(idx), *ints], R + [PL['name'][i] for i in idx]
def roads(B, tol, classes):
    out = []
    for c in range(4):
        L = []
        if c in classes:
            g = [shapely.linestrings(ROAD[k * 4 + c][0].astype('float64'), indices=ROAD[k * 4 + c][1]) for k in cellsOf(B) if k * 4 + c in ROAD]
            if g: m = shapely.simplify(shapely.line_merge(shapely.multilinestrings(np.concatenate(g))), tol, preserve_topology=False); L = [p for p in coords(m) if len(p) > 1 and np.abs(p[-1] - p[0]).sum() + np.abs(p[len(p) // 2] - p[0]).sum() > tol * 3]
        out += lines(B, L)
    return out
def leaf(a):
    f = f'{OUT}/k/y{a[0]}-{a[1]}-{a[2]}.sik'
    if os.environ.get('KALAN') and os.path.exists(f): return a, os.path.getsize(f)   # yarıda kalan üretim kaldığı yerden sürer
    B = Box(*a); cs = cellsOf(B); pi, pw = places(B, np.concatenate([CELL[k] for k in cs if k in CELL] or [np.zeros(0, 'int64')]).astype('int64')); return a, put(f'y{B.k}-{B.c}-{B.r}', lines(B, rings(union(cs), .0006, 1.5e-6), 3) + roads(B, .0008, range(4)) + border(B, .0008) + pi, pw)
def mid(a):
    f = f'{OUT}/k/o{a[0]}-{a[1]}-{a[2]}.sik'
    if os.environ.get('KALAN') and os.path.exists(f): return a, os.path.getsize(f)
    B = Box(*a); cs = cellsOf(B); w = []
    for k in cs:
        if k in WATER:
            g = np.concatenate([shapely.get_parts(v) for v in np.atleast_1d(shapely.from_wkb(WATER[k]))]); g = g[shapely.area(g) > (1e-4 if a[2] < 12 else 3e-3)];   # kuzeyde yalnızca büyük sular
            g = shapely.make_valid(shapely.simplify(g, .003, preserve_topology=False)) if len(g) else g
            if len(g): w.append(shapely.union_all(g))
    g = shapely.union_all(shapely.make_valid(np.array(w, object)), grid_size=1e-4) if w else None; i = np.concatenate([CELL[k] for k in cs if k in CELL] or [np.zeros(0, 'int64')]).astype('int64'); i = i[(PL['kind'][i] == 0) | (PL['pop'][i] > 15000)]; pi, pw = places(B, i)
    return a, put(f'o{B.k}-{B.c}-{B.r}', lines(B, rings(g, .005, 4e-4), 3) + roads(B, .008, range(2)) + border(B, .005) + pi, pw)
def load():
    global WATER, ROAD, PL, CELL, NE
    WATER, ROAD = {}, {}
    for f in glob.glob(f'{D}/wc/*.pkl'):
        for k, v in pickle.load(open(f, 'rb')).items(): WATER[k] = np.concatenate([WATER[k], v]) if k in WATER else v
    for f in glob.glob(f'{D}/rc/*.pkl'):
        for k, (x, i) in pickle.load(open(f, 'rb')).items():
            if k in ROAD: p = ROAD[k]; ROAD[k] = (np.concatenate([p[0], x]), np.concatenate([p[1], i + p[1][-1] + 1]))
            else: ROAD[k] = (x, i)
    T = pq.read_table(f'{D}/yerler.parquet'); PL = {n: (np.array(T[n].to_pylist(), object) if n in ('name', 'country', 'region') else T[n].to_numpy()) for n in T.column_names}
    c = ((PL['y'] + 90) // (180 / 256) * 512 + (PL['x'] + 180) // (180 / 256)).astype('int64'); o = np.argsort(c, kind='stable'); u, s = np.unique(c[o], return_index=True); CELL = dict(zip(u.tolist(), np.split(o, s[1:])))
    NE = {}
    for name, f in (('ulke', 'ne_10m_admin_0_boundary_lines_land'), ('bolge', 'ne_10m_admin_1_states_provinces_lines'), ('tartisma', 'ne_10m_admin_0_boundary_lines_disputed_areas')): G = np.array([shapely.from_geojson(json.dumps(v['geometry'])) for v in json.load(open(f'{D}/{f}.geojson'))['features'] if v['geometry']], object); NE[name] = (shapely.STRtree(G), G)
if __name__ == '__main__':
    os.makedirs(f'{OUT}/k', exist_ok=True); t = time.time(); load(); print('okundu', len(WATER), len(ROAD), round(time.time() - t), flush=True)
    W = np.zeros((256, 512))
    for k, v in CELL.items(): W[k // 512, k % 512] += sum(6 + len(PL['name'][i]) for i in v)
    for k, (x, _) in ROAD.items(): W[k // 4 // 512, k // 4 % 512] += len(x) * 2.2
    land = W > 0
    for k, v in WATER.items(): W[k // 512, k % 512] += min(60000, sum(map(len, v)) / 16 * .6) * (1 if land[k // 512, k % 512] else .2)
    jobs = []
    def split(k, c, r):
        n = 2 ** (DEEP - k); w = W[r * n:(r + 1) * n, c * n:(c + 1) * n]
        if not land[r * n:(r + 1) * n, c * n:(c + 1) * n].any(): return
        if k >= MID and (w.sum() < LIMIT or k == DEEP): jobs.append((k, c, r)); return
        for i in range(4): split(k + 1, c * 2 + i % 2, r * 2 + i // 2)
    split(0, 0, 0); split(0, 1, 0); N = 2 ** (DEEP - MID); mids = [(MID, c, r) for r in range(16) for c in range(32) if land[r * N:(r + 1) * N, c * N:(c + 1) * N].any()]; print('yaprak', len(jobs), 'orta', len(mids), flush=True)
    one = os.environ.get('YALNIZ')
    if one: x, y = map(float, one.split(',')); hit = lambda a: Box(*a).x <= x < Box(*a).x + Box(*a).d and Box(*a).y <= y < Box(*a).y + Box(*a).d; jobs, mids = [a for a in jobs if hit(a)], [a for a in mids if hit(a)]
    if not one:
        cc = {}
        for i, a in enumerate(jobs):
            for k in cellsOf(Box(*a)):
                for v in CELL.get(k, []):
                    if PL['ask'][v] and PL['country'][v]: cc.setdefault(PL['country'][v], {}).setdefault(i, 0); cc[PL['country'][v]][i] += 1
        json.dump({'yaprak': [f'{a[0]}-{a[1]}-{a[2]}' for a in jobs], 'orta': [f'{a[0]}-{a[1]}-{a[2]}' for a in mids], 'ulke': {k: [n for p in v.items() for n in p] for k, v in sorted(cc.items())}}, open(f'{OUT}/dizin.json', 'w'), separators=(',', ':'))
    with Pool(4) as p:
        S = [n for _, n in p.imap_unordered(leaf, jobs, 4)]; print('yaprak', sum(S) / 1e6, 'MB, en büyük', max(S), round(time.time() - t), flush=True); S = [n for _, n in p.imap_unordered(mid, mids, 2)]; print('orta', sum(S) / 1e6, max(S), round(time.time() - t), flush=True)
