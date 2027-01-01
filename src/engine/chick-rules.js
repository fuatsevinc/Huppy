// Civciv Onlusu'nun kuralları: sayılı yumurtalardan bir dikdörtgen seçilir, toplamı hedefse hepsi çatlar. Boş yerler sıfır sayılır.
// Yuva baştan hedefe tamamlanan kümelerle kurulur; hamle kalmazsa yumurtalar yer değiştirir, böylece yuva her zaman boşalabilir.
// n: yumurta, w ile h: yatay ekranda sütun ve satır, T: hedef, nests: yuva sayısı (0: süre bitene dek), help: kaç saniye beklenince ipucu gelir.
export const NESTS = {
  kolay: { w: 5, h: 4, T: 5, nests: 3, help: 6, live: true },
  on: { w: 8, h: 5, T: 10, nests: 2, help: 14 },
  degisen: { w: 8, h: 5, T: 10, nests: 2, help: 14, turns: [10, 14] },
  sure: { w: 9, h: 6, T: 10, nests: 0, help: 12, time: 120 },
};
export const TOP = 9;
const mix = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// T'yi k parçaya böler; her parça 1 ile 9 arasındadır.
export function split(T, k, rnd) { const out = []; for (let left = T; k > 0; k--) { const lo = Math.max(1, left - TOP * (k - 1)), hi = Math.min(TOP, left - (k - 1)), v = k === 1 ? left : lo + (rnd() * (hi - lo + 1) | 0); out.push(v); left -= v; } return out; }
// n sayı: ikili, üçlü ve seyrek dörtlü kümeler, her kümenin toplamı T.
export function numbers(n, T, rnd) { const out = []; while (out.length < n) { const left = n - out.length, k = left < 4 ? left : left === 4 ? 2 : rnd() < .60 ? 2 : rnd() < .8 || left < 6 ? 3 : 4, q = left - k === 1 ? k - 1 || 2 : k; out.push(...split(T, Math.max(1, q), rnd)); } return mix(out.slice(0, n), rnd); }
// a ile b'nin köşesi olduğu dikdörtgen.
export function box(c, a, b) { const ax = a % c, ay = a / c | 0, bx = b % c, by = b / c | 0; return { x: Math.min(ax, bx), y: Math.min(ay, by), w: Math.abs(ax - bx) + 1, h: Math.abs(ay - by) + 1 }; }
export function inside(G, c, q) { const out = []; for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) if (G[y * c + x]) out.push(y * c + x); return out; }
export const total = (G, l) => l.reduce((s, i) => s + G[i], 0);
// Toplamı T olan bütün seçimler; aynı yumurtaları seçen dikdörtgenlerden en küçüğü kalır.
export function moves(G, c, T) {
  const r = G.length / c, S = new Int32Array((c + 1) * (r + 1)), at = (x, y) => S[y * (c + 1) + x], found = new Map(); for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) S[(y + 1) * (c + 1) + x + 1] = G[y * c + x] + at(x, y + 1) + at(x + 1, y) - at(x, y);
  for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) for (let Y = y; Y < r; Y++) for (let X = x; X < c; X++) { const s = at(X + 1, Y + 1) - at(x, Y + 1) - at(X + 1, y) + at(x, y); if (s > T) break; if (s < T) continue; const q = { x, y, w: X - x + 1, h: Y - y + 1 }, cells = inside(G, c, q), key = cells.join(), old = found.get(key); if (!old || old.q.w * old.q.h > q.w * q.h) found.set(key, { q, cells }); }
  return [...found.values()].sort((a, b) => a.cells.length - b.cells.length || a.q.w * a.q.h - b.q.w * b.q.h);
}
// Yeni yuva: ilk bakışta en az dört seçim bulunur.
export function deal(c, r, T, rnd = Math.random) { const n = c * r; let best = null, top = -1; for (let t = 0; t < 30; t++) { const G = numbers(n, T, rnd), m = moves(G, c, T).length; if (m > top) { best = G; top = m; } if (m >= Math.max(4, n / 5)) break; } return best; }
// Hamle kalmayınca: yumurtalar yer değiştirir; yetmezse sayıları da yenilenir. Dönen liste, kalan her yumurtanın yeni yeri ve sayısıdır.
export function stir(G, c, T, rnd = Math.random) {
  const from = G.map((v, i) => v ? i : -1).filter(i => i >= 0), n = from.length; if (n < 2) return null; let v = from.map(i => G[i]);
  for (let t = 0; t < 400; t++) { if (t >= 40 && t % 10 === 0) v = numbers(n, T, rnd); const to = mix([...G.keys()], rnd).slice(0, n), F = G.map(() => 0); to.forEach((i, k) => { F[i] = v[k]; }); if (moves(F, c, T).length) return from.map((f, k) => ({ from: f, to: to[k], v: v[k] })); } return null;
}
// Değişen sayı: yuvada yapılabilen hedeflerden biri, olabilirse öncekinden farklı.
export function target(G, c, [lo, hi], old, rnd = Math.random) { const l = []; for (let T = lo; T <= hi; T++) if (T !== old && moves(G, c, T).length) l.push(T); return l.length ? l[rnd() * l.length | 0] : moves(G, c, old).length ? old : 0; }
// Ekran dönünce satırlarla sütunlar yer değiştirir.
export const turnCell = (i, c, r) => i % c * r + (i / c | 0);
