// Kuş uçuşu'nun arazisi: iki sıradağ arasında kıvrılan bir vadi. Dağlar gürültüyle kurulur, sonra yağmur damlalarıyla aşındırılır; dereler ve sırtlar böyle gerçekçi görünür.
// Kenarları birbirini tutar, kuş hangi yöne uçarsa uçsun dünya bitmez. Çıktı: public/ucus/arazi.bin, 512x512, 16 bit. Çalıştırma: node tools/ucus/arazi.mjs
import { writeFile } from 'node:fs/promises';
const N = 512, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let seed = 20261229; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Kenarda başa dönen eğim gürültüsü. f: karede kaç dalga.
const G = Array.from({ length: 4096 }, () => { const a = rnd() * TAU; return [Math.cos(a), Math.sin(a)]; });
const noise = (x, y, f, s) => { x *= f; y *= f; const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, g = (i, j) => { const q = G[((i % f + f) % f * 73 + (j % f + f) % f * 911 + s * 331) & 4095]; return q[0] * (x - i) + q[1] * (y - j); }, k = t => t * t * t * (t * (t * 6 - 15) + 10); return mix(mix(g(X, Y), g(X + 1, Y), k(u)), mix(g(X, Y + 1), g(X + 1, Y + 1), k(u)), k(v)) * 1.5; };
export const axis = v => .5 + .055 * Math.sin(v * TAU) + .028 * Math.sin(v * TAU * 2 + 1.3) + .016 * Math.sin(v * TAU * 5 + .4) + .007 * Math.sin(v * TAU * 11 + 2);
const h = new Float32Array(N * N), far = new Float32Array(N * N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = i / N, y = j / N, wx = x + .02 * noise(x, y, 4, 9), wy = y + .02 * noise(x, y, 4, 10); let d = Math.abs(x - axis(y)); d = Math.min(d, 1 - d); far[j * N + i] = d;
  let r = 0, a = 1, w = 1; for (let o = 0; o < 6; o++) { let n = 1 - Math.abs(noise(wx, wy, 3 << o, o)); n *= n; r += n * a * w; w = clamp(n * 1.6, 0, 1); a *= .48; }
  let hills = 0; for (let o = 0; o < 4; o++) hills += noise(x, y, 7 << o, 20 + o) / (1 << o);
  const m = smooth(.05, .34, d + .035 * noise(x, y, 5, 30)); h[j * N + i] = m * (.12 + .50 * r) + .055 + .085 * (hills + .42) * smooth(.004, .07, d);
}
// Damla aşındırması: her damla yokuş aşağı akar, hızlıyken toprak alır, yavaşlayınca bırakır.
const at = (i, j) => (j & N - 1) * N + (i & N - 1), get = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = h[at(i, j)], b = h[at(i + 1, j)], c = h[at(i, j + 1)], d = h[at(i + 1, j + 1)]; return { h: mix(mix(a, b, u), mix(c, d, u), v), gx: mix(b - a, d - c, v), gy: mix(c - a, d - b, u) }; };
const brush = []; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const w = 2.6 - Math.hypot(i, j); if (w > 0) brush.push([i, j, w]); } const total = brush.reduce((s, b) => s + b[2], 0);
for (let n = 0; n < 260000; n++) {
  let x = rnd() * N, y = rnd() * N, dx = 0, dy = 0, v = 1, water = 1, soil = 0; for (let k = 0; k < 60; k++) {
    const p = get(x, y); dx = dx * .12 - p.gx * .88; dy = dy * .12 - p.gy * .88; const l = Math.hypot(dx, dy); if (l < 1e-7) break; dx /= l; dy /= l; const x1 = x + dx, y1 = y + dy, dh = get(x1, y1).h - p.h, cap = Math.max(-dh, .0004) * v * water * 5;
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j; if (soil > cap || dh > 0) { const put = dh > 0 ? Math.min(dh, soil) : (soil - cap) * .28; soil -= put; h[at(i, j)] += put * (1 - a) * (1 - b); h[at(i + 1, j)] += put * a * (1 - b); h[at(i, j + 1)] += put * (1 - a) * b; h[at(i + 1, j + 1)] += put * a * b; } else { const take = Math.min((cap - soil) * .30, -dh); soil += take; for (const [p, q, w] of brush) h[at(i + p, j + q)] -= take * w / total; }
    v = Math.sqrt(Math.max(0, v * v - dh * 9)); water *= .985; x = (x1 + N) % N; y = (y1 + N) % N;
  }
}
// Nehir: yatağı suyun altındadır, kıyısı yumuşaktır. Göller ve kollar suyun altında kalan çukurlardan kendiliğinden oluşur.
const sea = .055; let lo = 9, hi = -9; for (let k = 0; k < N * N; k++) { const d = far[k]; h[k] = mix(sea - .022, Math.max(h[k], sea + .006 + .012 * smooth(.012, .05, d)), smooth(.004, .013, d)); lo = Math.min(lo, h[k]); hi = Math.max(hi, h[k]); }
const out = new Uint16Array(N * N); for (let k = 0; k < N * N; k++) out[k] = Math.round((h[k] - lo) / (hi - lo) * 65535);
await writeFile(new URL('../../public/ucus/arazi.bin', import.meta.url), Buffer.from(out.buffer)); console.log('su düzeyi', ((sea - lo) / (hi - lo)).toFixed(5), 'aralık', (hi - lo).toFixed(3));
if (process.argv[2]) { const { default: sharp } = await import('sharp'); const px = Buffer.alloc(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const s = h[at(i, j)] < sea ? 0 : 130 + (h[at(i - 1, j)] - h[at(i + 1, j)]) * 3500 + (h[at(i, j - 1)] - h[at(i, j + 1)]) * 2000; px[j * N + i] = clamp(s, 0, 255); } await sharp(px, { raw: { width: N, height: N, channels: 1 } }).png().toFile(process.argv[2]); }
