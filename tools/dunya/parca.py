# Yolları ve suları küçük karelere böler (ara dosyalar). Kullanım: python3 tools/dunya/parca.py <klasör> yol|su [dosya no ...]
# Kare: 180/256 derece (derinlik 8). Yollar aynı karede birleştirilip sadeleşir; sular kareye kesilir.
import os, sys, time, pickle, numpy as np, shapely, pyarrow.parquet as pq
from multiprocessing import Pool
D, KIND = sys.argv[1], sys.argv[2]
S = 180 / 256
CLASS = {'motorway': 0, 'trunk': 1, 'primary': 2, 'secondary': 3}
TOL = [.0007, .0008, .001, .0013]

def road(i):
    o = f'{D}/rc/{i}.pkl'
    if os.path.exists(o): return i, 0
    T = pq.read_table(f'{D}/roads/{i}.parquet'); g = shapely.from_wkb(T['geometry'].to_numpy()); c = np.array([CLASS[v] for v in T['class'].to_pylist()], 'int8')
    b = shapely.bounds(g); col = ((b[:, 0] + b[:, 2]) / 2 + 180) // S; row = ((b[:, 1] + b[:, 3]) / 2 + 90) // S
    key = ((row * 512 + col) * 4 + c).astype('int64'); order = np.argsort(key, kind='stable'); key = key[order]; g = g[order]; cut = np.flatnonzero(np.diff(key)) + 1; out = {}
    for k, part in zip(key[np.r_[0, cut]], np.split(g, cut)):
        m = shapely.line_merge(shapely.multilinestrings(list(part[shapely.get_type_id(part) == 1]))); lat = (k // 4 // 512) * S - 90
        m = shapely.simplify(m, TOL[k % 4], preserve_topology=False); L = shapely.get_parts(m); L = L[shapely.length(L) > (.002 if k % 4 > 1 else .0008)]
        if len(L): xy, at = shapely.get_coordinates(L, return_index=True); out[int(k)] = (xy.astype('float32'), at.astype('int32'))
    pickle.dump(out, open(o + '.t', 'wb'), 4); os.rename(o + '.t', o); return i, sum(len(v[0]) for v in out.values())

def water(i):
    o = f'{D}/wc/{i}.pkl'
    if os.path.exists(o): return i, 0
    T = pq.read_table(f'{D}/water/{i}.parquet'); g = shapely.from_wkb(T['geometry'].to_numpy()); g = g[np.isin(shapely.get_type_id(g), [3, 6])]; out = {}
    g = shapely.simplify(g, .0004, preserve_topology=False); g = g[~shapely.is_empty(g)]; bad = ~shapely.is_valid(g); g[bad] = shapely.make_valid(g[bad])
    for p in g:
        x0, y0, x1, y1 = p.bounds; a, b, c, d = int((x0 + 180) // S), int((y0 + 90) // S), int((x1 + 180) // S), int((y1 + 90) // S)
        if a == c and b == d: out.setdefault(b * 512 + a, []).append(p); continue
        shapely.prepare(p)
        for r in range(b, d + 1):
            band = p if b == d else shapely.clip_by_rect(p, -180, r * S - 90, 180, (r + 1) * S - 90)
            if band.is_empty: continue
            for q in range(a, c + 1):
                k = shapely.clip_by_rect(band, q * S - 180, r * S - 90, (q + 1) * S - 180, (r + 1) * S - 90)
                if not k.is_empty: out.setdefault(r * 512 + q, []).append(k)
    pickle.dump({k: shapely.to_wkb(np.array(v, object)) for k, v in out.items()}, open(o + '.t', 'wb'), 4); os.rename(o + '.t', o); return i, len(out)

if __name__ == '__main__':
    f, folder = (road, 'roads') if KIND == 'yol' else (water, 'water'); t = time.time()
    N = [int(v) for v in sys.argv[3:]] or sorted(int(n.split('.')[0]) for n in os.listdir(f'{D}/{folder}') if n.endswith('.parquet'))
    with Pool(3) as p:
        for r in p.imap_unordered(f, N): print(*r, round(time.time() - t), flush=True)
