# Uydu fotoğrafı kareleri: public/dunya/f/<m|f>-<sütun>-<satır>.webp ve bütün dünya (dunya.webp).
# Kara: ESA WorldCover Sentinel-2 yıllık görüntüsü (CC BY 4.0, Copernicus). Deniz dibi, Antarktika: NASA Blue Marble (kamu malı).
# Kullanım: python3 tools/dunya/foto.py <klasör> <çıktı> <blue-marble.jpg>
import sys, os, json, numpy as np, shapely
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import distance_transform_edt, gaussian_filter
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(__file__)); D, OUT, BM = sys.argv[1:4]; P = 96; Image.MAX_IMAGE_PIXELS = None
MEM = f'{D}/mozaik.u8'
from foto_ton import tone
def degree(n):
    la = int(n[1:3]) * (1 if n[0] == 'N' else -1); lo = int(n[4:7]) * (1 if n[3] == 'E' else -1); a = np.load(f'{D}/s2/{n}.npy').astype('float32'); ok = a[3] > 60; v = tone(a[:3]).astype('uint8').transpose(1, 2, 0)
    im = np.asarray(Image.fromarray(v).resize((P, P), Image.LANCZOS)); m = np.asarray(Image.fromarray((ok * 255).astype('uint8')).resize((P, P), Image.BILINEAR)) > 200
    M = np.memmap(MEM, 'uint8', 'r+', shape=(180 * P, 360 * P, 4)); y, x = (89 - la) * P, (lo + 180) * P; M[y:y + P, x:x + P, :3] = im; M[y:y + P, x:x + P, 3] = m
def land(x0, y1, w, h, p):   # kara maskesi, iki kat büyük çizilip küçültülür
    im = Image.new('L', (w * p * 2, h * p * 2)); d = ImageDraw.Draw(im); box = shapely.box(x0, y1 - h, x0 + w, y1)
    for i in TREE.query(box):
        for g in shapely.get_parts(shapely.clip_by_rect(LAND[i], x0 - .1, y1 - h - .1, x0 + w + .1, y1 + .1)):
            if g.geom_type != 'Polygon': continue
            for k, r in enumerate([g.exterior, *g.interiors]): d.polygon([((x - x0) * p * 2, (y1 - y) * p * 2) for x, y in r.coords], fill=0 if k else 255)
    return np.asarray(im.resize((w * p, h * p), Image.BOX)) / 255
def blue(x0, y1, w, h, p):
    k = BLUE.size[0] / 360; im = BLUE.resize((w * p, h * p), Image.BICUBIC, (max(0, (x0 + 180) * k), max(0, (90 - y1) * k), min(BLUE.size[0], (x0 + w + 180) * k), min(BLUE.size[1], (90 - y1 + h) * k))); return np.asarray(im).astype('float32')
def sea(b): return np.clip(b * [1.0, 1.25, 1.22] + [4, 16, 30], 0, 255)   # okyanus biraz aydınlık
def block(x0, y1, w, h, shrink=1, spread=0):
    M = np.memmap(MEM, 'uint8', 'r', shape=(180 * P, 360 * P, 4)); y, x = int((90 - y1) * P), int((x0 + 180) * P); A = np.asarray(M[y:y + h * P, x:x + w * P]); p = P // shrink; c, ok = A[..., :3].astype('float32'), A[..., 3].astype('float32')
    if shrink > 1: s = lambda v: v.reshape(h * p, shrink, w * p, shrink, -1).mean((1, 3)); q = s(ok[..., None]); c = s(c * ok[..., None]) / np.maximum(q, .01); ok = q[..., 0]
    b = blue(x0, y1, w, h, p); m = land(x0, y1, w, h, p); good = (ok > .5) & (m > .45)
    if good.any(): dist, (iy, ix) = distance_transform_edt(~good, return_indices=True); fill = c[iy, ix]; soft = np.stack([gaussian_filter(fill[..., i], 2) for i in range(3)], -1); k = np.clip(dist / 2, 0, 1)[..., None]; fill = fill * (1 - k) + soft * k; far = np.clip((dist - 12) / 20, 0, 1)[..., None]; fill = fill * (1 - far) + np.clip(b * 1.15 + 8, 0, 255) * far
    else: fill = np.clip(b * 1.15 + 8, 0, 255); dist = None
    if spread and m.max() > 0: d = distance_transform_edt(m < .5); m = np.maximum(m, np.clip((spread + 2 - d) / 2, 0, 1))
    return sea(b) * (1 - m[..., None]) + fill * m[..., None], m
def fine(a):
    c, r = a; x0, y1 = c * 6 - 180, 90 - r * 6
    if not len(TREE.query(shapely.box(x0, y1 - 6, x0 + 6, y1), 'intersects')): return None
    v, _ = block(x0, y1, 6, 6, 1, 4); Image.fromarray(v.astype('uint8')).save(f'{OUT}/f/f-{c}-{r}.webp', quality=42, method=6); return f'{c}-{r}'
def midd(a): c, r = a; v, _ = block(c * 30 - 180, 90 - r * 30, 30, 30, 4); Image.fromarray(v.astype('uint8')).save(f'{OUT}/f/m-{c}-{r}.webp', quality=66, method=6); return v[::3, ::3] * 0 + np.asarray(Image.fromarray(v.astype('uint8')).resize((240, 240), Image.BOX))
LAND = np.concatenate([shapely.get_parts(shapely.from_geojson(json.dumps(v['geometry']))) for v in json.load(open(f'{D}/ne_10m_land.geojson'))['features']]); TREE = shapely.STRtree(LAND); BLUE = Image.open(BM).convert('RGB')
if __name__ == '__main__':
    os.makedirs(f'{OUT}/f', exist_ok=True); np.memmap(MEM, 'uint8', 'w+', shape=(180 * P, 360 * P, 4)).flush()
    with Pool(4) as p:
        N = [f[:-4] for f in os.listdir(f'{D}/s2') if f.endswith('.npy')]; list(p.imap_unordered(degree, N, 50)); print('mozaik', len(N), flush=True)
        R = [(c, r) for r in range(6) for c in range(12)]; V = p.map(midd, R); W = np.concatenate([np.concatenate(V[r * 12:(r + 1) * 12], 1) for r in range(6)]).astype('uint8'); im = Image.fromarray(W); im.resize((2048, 1024), Image.LANCZOS).save(f'{OUT}/dunya.webp', quality=80, method=6); im.save(f'{OUT}/dunya-buyuk.webp', quality=74, method=6); print('orta', W.shape, flush=True)
        F = [v for v in p.imap_unordered(fine, [(c, r) for r in range(30) for c in range(60)], 4) if v]; json.dump(sorted(F), open(f'{D}/foto.json', 'w')); print('ince', len(F))
    os.remove(MEM)
