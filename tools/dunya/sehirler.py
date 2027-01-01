# Ülkeler, şehir adları (on dilde) ve 48 şehrin sokakları. Kullanım: python3 tools/dunya/sehirler.py <klasör> <çıktı>
import sys, os, json, math, gzip, re, numpy as np, shapely, pyarrow.parquet as pq, rasterio
from PIL import Image
from multiprocessing import Pool
D, OUT = sys.argv[1:3]; sys.argv = [sys.argv[0], D, OUT, 'x']; sys.path.insert(0, os.path.dirname(__file__))
from kareler import varint, rings, coords
LANGS = ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']; C = json.load(open(f'{D}/st/c.json')); HALF = 4.0 / 111.2; N = 8192
ROAD = {'motorway': 0, 'trunk': 1, 'primary': 2, 'secondary': 3, 'tertiary': 4, 'residential': 5, 'living_street': 5, 'unclassified': 5, 'pedestrian': 6}
GREEN = {'park', 'forest', 'grass', 'garden', 'cemetery', 'nature_reserve', 'recreation_ground', 'golf_course', 'zoo', 'dog_park', 'protected_landscape_seascape', 'village_green', 'meadow'}
def countries():
    out = []
    for f in json.load(open(f'{D}/ne_10m_admin_0_countries.geojson'))['features']:
        p = f['properties']; g = shapely.from_geojson(json.dumps(f['geometry'])); iso = p['ISO_A2_EH']; ask = iso != '-99' and p['TYPE'] in ('Sovereign country', 'Country', 'Sovereignty') and iso not in ('TW', 'PS', 'XK', 'EH', 'CY', 'SO', 'IL') and g.area > .25
        big = sorted(shapely.get_parts(g), key=lambda v: -v.area); keep = shapely.multipolygons([v for i, v in enumerate(big) if i == 0 or v.area > .05][:60]); keep = shapely.simplify(keep, .04 if keep.area > 2 else .01); R = []
        for v in shapely.get_parts(keep): xy = np.round(shapely.get_coordinates(v.exterior)[:-1] * 100).astype(int); R.append(np.diff(np.vstack([[0, 0], xy]), axis=0).ravel().tolist())
        if iso != '-99': out.append([iso, round(p['LABEL_X'], 2), round(p['LABEL_Y'], 2), p['MIN_LABEL'], int(ask), R])
    json.dump(out, open(f'{OUT}/ulkeler.json', 'w'), separators=(',', ':')); print('ülke', len(out), sum(v[4] for v in out), os.path.getsize(f'{OUT}/ulkeler.json'))
    F = [f['properties'] for f in json.load(open(f'{D}/ne_10m_populated_places.geojson'))['features']]; F = [p for p in F if p['SCALERANK'] <= 7]; F.sort(key=lambda p: (p['SCALERANK'], -p['POP_MAX']))
    for l in LANGS:
        S = [[p.get('NAME_' + l.upper()) or p['NAME'], round(p['LONGITUDE'], 3), round(p['LATITUDE'], 3), p['ISO_A2'], p['SCALERANK'], int(p['ISO_A2'] != '-99' and (p['FEATURECLA'] in ('Admin-0 capital',) and p['POP_MAX'] > 2e5 or p['POP_MAX'] > 1.2e6 or p['SCALERANK'] <= 3))] for p in F]; json.dump(S, open(f'{OUT}/sehir-{l}.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    print('şehir', len(S), sum(v[5] for v in S), os.path.getsize(f'{OUT}/sehir-tr.json'))
def city(k):
    la, lo = C[k]; dx = HALF / math.cos(math.radians(la)); x0, y0 = lo - dx, la - HALF; w, h = dx * 2, HALF * 2; box = shapely.box(x0, y0, x0 + w, y0 + h)
    class B: q = staticmethod(lambda xy: np.round((xy - [x0, y0]) / [w, h] * N).astype('int64'))
    def read(n): T = pq.read_table(f'{D}/st/{k}-{n}.parquet'); return shapely.from_wkb(T['geometry'].to_numpy()), T['name'].to_pylist(), T['class'].to_pylist(), T['subtype'].to_pylist()
    from kareler import lines
    def area(g): g = g[np.isin(shapely.get_type_id(g), [3, 6])]; g = shapely.make_valid(g); g = shapely.intersection(g, box); return rings(shapely.union_all(g, grid_size=1e-6), 2e-5, 2e-7)
    g, _, c, s = read('water'); water = area(g); g, _, c, s = read('use'); green = area(g[[a in GREEN or b in ('park', 'golf', 'cemetery') for a, b in zip(c, s)]])
    g, n, c, s = read('road'); by, plain = {}, {}
    for v, a, b in zip(g, n, c):
        if b not in ROAD: continue
        v = shapely.intersection(v, box)
        if v.is_empty: continue
        (by.setdefault(a.strip(), []) if a else plain.setdefault(ROAD[b], [])).append((ROAD[b], v))
    def merged(L, t=2e-5): L = [p for v in L for p in shapely.get_parts(v) if p.geom_type == 'LineString']; return [p for p in coords(shapely.simplify(shapely.line_merge(shapely.multilinestrings(L)), t)) if len(p) > 1] if L else []
    ints = lines(B, water, 3) + lines(B, green, 3)
    for i in range(7): ints += lines(B, merged([v for _, v in plain.get(i, [])]))
    names = sorted(by); ints.append(len(names)); cos = math.cos(math.radians(la)); asks = 0
    for a in names:
        L = merged([v for _, v in by[a]]); m = sum(np.hypot(np.diff(p[:, 0]) * cos, np.diff(p[:, 1])).sum() for p in L) * 111200; kinds = sorted(r for r, _ in by[a]); ask = int(m > 220 and len(a) < 36 and not re.fullmatch(r'[A-Z]{0,3}[ -]?\d+[a-z]?', a) and not re.search(r'[;/]', a)); asks += ask; ints += [kinds[len(kinds) // 2] * 2 + ask] + lines(B, L)
    b = varint(ints); z = gzip.compress(len(b).to_bytes(4, 'little') + b + '\n'.join(names).encode(), 9, mtime=0); open(f'{OUT}/s/{k}.sik', 'wb').write(z)
    from foto_ton import tone
    im = np.zeros((3, 840, 840), 'float32')
    for a in range(math.floor(y0), math.floor(y0 + h) + 1):
        for o in range(math.floor(x0), math.floor(x0 + w) + 1):
            t = f"{'N' if a >= 0 else 'S'}{abs(a):02d}{'E' if o >= 0 else 'W'}{abs(o):03d}"
            try:
                with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open(f'https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021/{t[:3]}/ESA_WorldCover_10m_2021_v200_{t}_S2RGBNIR.tif') as r: v = r.read([1, 2, 3], window=rasterio.windows.from_bounds(x0, y0, x0 + w, y0 + h, r.transform), boundless=True, fill_value=0, out_shape=(3, 840, 840)); im = np.maximum(im, v)
            except Exception as e: print(k, t, str(e)[:80])
    Image.fromarray(tone(im).astype('uint8').transpose(1, 2, 0)).save(f'{OUT}/s/{k}.webp', quality=58, method=6)
    return k, [round(x0, 6), round(y0, 6), round(w, 6), round(h, 6)], len(names), asks, len(z), os.path.getsize(f'{OUT}/s/{k}.webp')
if __name__ == '__main__':
    os.makedirs(f'{OUT}/s', exist_ok=True); os.environ.setdefault('CURL_CA_BUNDLE', os.path.expanduser('~/.ccr/ca-bundle.crt')); countries()
    with Pool(3) as p: R = list(p.imap_unordered(city, list(C)))
    for r in R: print(*r)
    json.dump({r[0]: r[1] for r in sorted(R)}, open(f'{OUT}/sokak.json', 'w'), separators=(',', ':'))
