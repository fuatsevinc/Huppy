// El takibi, nesne ayırma ve kareler arası nesne takibi.
// Model dosyaları kendi sunucumuzdan gelir; kamera görüntüsü de modeller de cihazda çalışır.
import { ROOT } from '../scripts/root.js';
const MP = ROOT + 'mp/', WASM = MP + 'vision_wasm_internal.wasm', LOADER = MP + 'vision_wasm_internal.js', HAND = MP + 'hand_landmarker.task', OBJECT = MP + 'magic_touch.tflite', BODY = MP + 'pose_landmarker_lite.task', FACES = MP + 'face_landmarker.task';
const FULL = { [WASM]: 11153617, [HAND]: 7819105, [BODY]: 5777746, [FACES]: 3758596 };
// İnen yaklaşık bayt; ilerleme çubuğunda her dosyanın payı budur.
const SIZE = { [WASM]: 3.2e6, [HAND]: 5.8e6, [BODY]: 5e6, [FACES]: 3.3e6 };

// Yirmi saniye hiç veri gelmezse vazgeçilir; oyuncu sonsuza dek beklemesin.
function patient() { const stop = new AbortController(); let timer; const alive = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), 20000); }; alive(); return { signal: stop.signal, alive, end: () => clearTimeout(timer) }; }
async function read(r, wait, total, progress) {
  const rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; wait.alive(); parts.push(value); n += value.length; progress(Math.min(1, n / total)); }
  const b = new Uint8Array(n); let o = 0; for (const p of parts) { b.set(p, o); o += p.length; } return b;
}
// Sunucu .task dosyalarını sıkıştırmıyor. Derlemede yanlarına konan sıkıştırılmış kopya (.sik, astro.config.mjs) dörtte bir daha küçüktür.
// Kopya yoksa ya da tarayıcı açamıyorsa asıl dosya iner. Uygulamada dosyalar zaten cihazdadır.
const PACKED = !import.meta.env?.PUBLIC_UYGULAMA && !import.meta.env?.DEV && 'DecompressionStream' in globalThis;
async function getModel(u, progress = () => {}) {
  const wait = patient();
  try {
    const small = PACKED && await fetch(u + '.sik', { signal: wait.signal }).catch(e => { if (wait.signal.aborted) throw e; return null; });
    if (small?.ok) try { return await read(new Response(small.body.pipeThrough(new DecompressionStream('gzip'))), wait, FULL[u], progress); } catch (e) { if (wait.signal.aborted) throw e; console.warn('sıkıştırılmış kopya açılmadı', e); }
    wait.alive(); const r = await fetch(u, { signal: wait.signal }); if (!r.ok) throw new Error(u + ' ' + r.status); return await read(r, wait, FULL[u], progress);
  } finally { wait.end(); }
}
// Takip programı bir kez iner ve inerken derlenir; el, beden ve yüz takibi aynı derlemeyi kullanır.
// MediaPipe'a bırakılsaydı dosyayı ikinci kez ister, büyük dosyayı önbelleğe almayan tarayıcıda yeniden indirirdi.
let program = null; const watchers = new Set();
function getProgram(progress = () => {}) {
  watchers.add(progress);
  return program ??= (async () => {
    const wait = patient();
    try {
      const r = await fetch(WASM, { signal: wait.signal }); if (!r.ok) throw new Error(WASM + ' ' + r.status);
      const copy = r.clone(), built = WebAssembly.compileStreaming ? WebAssembly.compileStreaming(r).catch(e => { console.warn(e); return null; }) : null;
      const bytes = await read(copy, wait, FULL[WASM], p => { for (const f of watchers) f(p); }); return await built || await WebAssembly.compile(bytes);
    } catch (e) { program = null; throw e; } finally { wait.end(); }
  })();
}
const bundle = () => import(/* @vite-ignore */ MP + 'vision_bundle.js');
async function download(model, progress = () => {}) {
  bundle().catch(() => {}); fetch(LOADER).then(r => r.arrayBuffer()).catch(() => {});   // küçük dosyalar da şimdiden insin
  const got = {}, tell = u => p => { got[u] = p; progress((SIZE[WASM] * (got[WASM] || 0) + SIZE[model] * (got[model] || 0)) / (SIZE[WASM] + SIZE[model])); }, mine = tell(WASM);
  try { const [module, buf] = await Promise.all([getProgram(mine), getModel(model, tell(model))]); tell(WASM)(1); return [module, buf]; } finally { watchers.delete(mine); }
}
// MediaPipe programı self.Module üzerinden alır ve her açılışta siler. İki takip aynı anda açılırsa birbirininkini almasın diye sıraya girerler.
let line = Promise.resolve();
const open = (T, name, module, options) => line = line.catch(() => {}).then(() => {
  self.Module = { instantiateWasm(imports, done) { WebAssembly.instantiate(module, imports).then(i => done(i, module), e => { console.error(e); failed(e); }); return {}; } };
  let failed; return Promise.race([T[name].createFromOptions({ wasmLoaderPath: LOADER, wasmBinaryPath: WASM }, options), new Promise((_, no) => { failed = no; })]);
});
// Bazı tarayıcılarda GPU açılmıyor; o zaman aynı model işlemcide çalışır.
async function make(name, module, model, opt) {
  const T = await bundle();
  try { return await open(T, name, module, { baseOptions: { ...model(), delegate: 'GPU' }, ...opt }); }
  catch (e) { console.warn('GPU açılmadı, işlemci deneniyor', e); return open(T, name, module, { baseOptions: { ...model(), delegate: 'CPU' }, ...opt }); }
}
export async function loadHands(progress) {
  const [module, buf] = await download(HAND, progress);
  return make('HandLandmarker', module, () => ({ modelAssetBuffer: buf.slice() }), { runningMode: 'VIDEO', numHands: 2 });
}
export async function loadBody(progress) {
  const [module, buf] = await download(BODY, progress);
  return make('PoseLandmarker', module, () => ({ modelAssetBuffer: buf.slice() }), { runningMode: 'VIDEO', numPoses: 1 });
}
// Yüz noktaları yalnızca ailece oynanan oyunlarda kullanılır.
export async function loadFaces(progress, more) {
  const [module, buf] = await download(FACES, progress);
  return make('FaceLandmarker', module, () => ({ modelAssetBuffer: buf.slice() }), { runningMode: 'VIDEO', numFaces: 4, ...more });
}
// 0.10.35 sürümünde nesne ayırıcı modelAssetBuffer ile açılmıyor, yol verilmeli.
export async function loadObjects() {
  return make('InteractiveSegmenter', await getProgram(), () => ({ modelAssetPath: OBJECT }), { outputConfidenceMasks: true, outputCategoryMask: false });
}

const G = 128, N = 512;
const cv = (w, h, o) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', o)]; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const near = (o, x, y) => { let b = 0, bd = 1e9; for (let i = 0; i < G * G; i++) if (o[i]) { const d = ((i % G) - x) ** 2 + ((i / G | 0) - y) ** 2; if (d < bd) { bd = d; b = i; } } return bd < 200 ? b : -1; };

export class Segmenter {
  constructor(seg, W, H) { this.seg = seg; this.W = W; this.H = H; [this.c, this.x] = cv(N, N); [this.sc, this.sx] = cv(64, 64, { willReadFrequently: true }); }
  // Kare kırpma alanı, normalleştirilmiş koordinatlarda.
  box(cx, cy, side) {
    const { W, H } = this, w = Math.min(side, W) / W, h = Math.min(side, H) / H;
    return { x: clamp(cx - w / 2, 0, 1 - w), y: clamp(cy - h / 2, 0, 1 - h), w, h };
  }
  run(frame, roi, seed, avoid) {
    const { W, H } = this; this.x.drawImage(frame, roi.x * W, roi.y * H, roi.w * W, roi.h * H, 0, 0, N, N);
    const sx = clamp((seed.x - roi.x) / roi.w, .01, .99), sy = clamp((seed.y - roi.y) / roi.h, .01, .99);
    let f, n; this.seg.segment(this.c, { keypoint: { x: sx, y: sy } }, r => { const m = r.confidenceMasks[0]; n = m.width; f = m.getAsFloat32Array().slice(); });
    return this.measure(f, n, roi, sx, sy, avoid);
  }
  measure(f, n, roi, sx, sy, avoid) {
    const st = n / G, on = new Uint8Array(G * G), comp = new Uint8Array(G * G);
    for (let y = 0, i = 0; y < G; y++) for (let x = 0; x < G; x++, i++) on[i] = f[((y + .5) * st | 0) * n + ((x + .5) * st | 0)] > .5 ? 1 : 0;
    const s = near(on, sx * G, sy * G); if (s < 0) return null;
    const q = [s]; comp[s] = 1; let area = 0, x0 = G, x1 = 0, y0 = G, y1 = 0, mx = 0, my = 0;
    while (q.length) {
      const i = q.pop(), x = i % G, y = i / G | 0; area++; mx += x; my += y; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (const j of [x && i - 1, x < G - 1 && i + 1, y && i - G, y < G - 1 && i + G]) if (j !== false && j >= 0 && on[j] && !comp[j]) { comp[j] = 1; q.push(j); }
    }
    mx /= area; my /= area;
    // Nesnenin en iç noktası bir sonraki ayırmanın çekirdeği olur.
    const d = new Float32Array(G * G); let best = -1e9, bi = s;
    for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) { const i = y * G + x; if (comp[i]) d[i] = 1 + Math.min(d[i - 1], d[i - G], d[i - G - 1] + .4, d[i - G + 1] + .4); }
    for (let y = G - 2; y > 0; y--) for (let x = G - 2; x > 0; x--) {
      const i = y * G + x; if (!comp[i]) continue; d[i] = Math.min(d[i], 1 + Math.min(d[i + 1], d[i + G], d[i + G + 1] + .4, d[i + G - 1] + .4));
      const v = Math.min(d[i], 14) - .15 * Math.hypot(x - mx, y - my); if (v > best && !avoid?.(roi.x + (x + .5) / G * roi.w, roi.y + (y + .5) / G * roi.h)) { best = v; bi = i; }
    }
    const wide = new Uint8Array(G * G);
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if (comp[y * G + x]) for (let b = Math.max(0, y - 2); b <= Math.min(G - 1, y + 2); b++) for (let a = Math.max(0, x - 2); a <= Math.min(G - 1, x + 2); a++) wide[b * G + a] = 1;
    const mask = new Uint8Array(n * n);
    for (let y = 0; y < n; y++) { const r = (y / st | 0) * G; for (let x = 0; x < n; x++) if (wide[r + (x / st | 0)]) mask[y * n + x] = f[y * n + x] * 255; }
    this.sx.drawImage(this.c, 0, 0, 64, 64); const px = this.sx.getImageData(0, 0, 64, 64).data, sum = [0, 0, 0]; let c = 0, lum = 0; const pts = [];
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (comp[y * 2 * G + x * 2]) {
      const i = (y * 64 + x) * 4, l = [0, 1, 2].map(k => (px[i + k] / 255) ** 2.2); for (let k = 0; k < 3; k++) sum[k] += px[i + k]; lum += .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; c++; pts.push([(x + .5) / 64, (y + .5) / 64]);
    }
    c = c || 1; const step = Math.max(1, pts.length / 260), X = v => roi.x + v / G * roi.w, Y = v => roi.y + v / G * roi.h;
    return {
      roi: { ...roi }, mask, n, comp, area: area / (G * G) * roi.w * roi.h, cx: X(mx + .5), cy: Y(my + .5), seed: { x: X(bi % G + .5), y: Y((bi / G | 0) + .5) },
      b: { x0: X(x0), x1: X(x1 + 1), y0: Y(y0), y1: Y(y1 + 1) }, cut: (x0 < 1 && roi.x > .001) || (y0 < 1 && roi.y > .001) || (x1 > G - 2 && roi.x + roi.w < .999) || (y1 > G - 2 && roi.y + roi.h < .999),
      rgb: sum.map(v => v / c), lum: lum / c, pts: Array.from({ length: Math.floor(pts.length / step) }, (_, i) => pts[i * step | 0]),
    };
  }
  static hit(o, x, y) { const u = (x - o.roi.x) / o.roi.w * G | 0, v = (y - o.roi.y) / o.roi.h * G | 0; return u >= 0 && v >= 0 && u < G && v < G && !!o.comp[v * G + u]; }
}

// Ayırmalar arasında maskeyi, küçük gri görüntüde blok eşleştirmeyle taşır.
export class Flow {
  constructor(W, H) { const k = 200 / Math.max(W, H); this.w = Math.round(W * k); this.h = Math.round(H * k); [this.c, this.x] = cv(this.w, this.h, { willReadFrequently: true }); this.cur = this.prev = null; }
  feed(frame) {
    this.x.drawImage(frame, 0, 0, this.w, this.h); const d = this.x.getImageData(0, 0, this.w, this.h).data, n = this.w * this.h, g = this.prev || new Uint8Array(n);
    for (let i = 0, j = 0; i < n; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
    this.prev = this.cur; this.cur = g;
  }
  move(o) {
    const { w, h, cur, prev } = this; if (!prev || !o.pts.length) return [0, 0];
    const P = o.pts.map(([x, y]) => [(o.roi.x + x * o.roi.w) * w | 0, (o.roi.y + y * o.roi.h) * h | 0]), memo = new Map();
    const cost = (dx, dy) => {
      const k = dx * 100 + dy; if (memo.has(k)) return memo.get(k); let s = 0, c = 0;
      for (const [x, y] of P) { const a = x + dx, b = y + dy; if (x < 0 || y < 0 || x >= w || y >= h || a < 0 || b < 0 || a >= w || b >= h) continue; s += Math.min(28, Math.abs(prev[y * w + x] - cur[b * w + a])); c++; }
      const v = c > P.length * .4 ? s / c + .06 * Math.hypot(dx, dy) : 99; memo.set(k, v); return v;
    };
    let bx = 0, by = 0, bc = cost(0, 0); const tryAt = (x, y) => { const c = cost(x, y); if (c < bc) { bc = c; bx = x; by = y; } };
    if (bc > 1.2) for (let y = -10; y <= 10; y += 2) for (let x = -10; x <= 10; x += 2) tryAt(x, y);
    const ox = bx, oy = by; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) tryAt(ox + x, oy + y);
    const sub = (a, b, c) => { const q = a - 2 * b + c; return q > .05 && a < 90 && c < 90 ? clamp((a - c) / (2 * q), -.5, .5) : 0; };
    const fx = sub(cost(bx - 1, by), bc, cost(bx + 1, by)), fy = sub(cost(bx, by - 1), bc, cost(bx, by + 1));
    const still = bx === 0 && by === 0 && bc < 1.5; return still ? [0, 0] : [(bx + fx) / w, (by + fy) / h];
  }
}
