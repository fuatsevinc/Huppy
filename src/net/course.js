// Kapalı bir pistin ölçüsü: yarış oyunları (racer.js, surge.js) ortak kullanır. Sunucuda da çalışır, çizim yoktur.
const TAU = Math.PI * 2;
// Pistin ölçülmüş hali: eşit aralıklı noktalar, yön (a) ve kıvrım (k, sola artı).
export function measure(points, step = 1) {
  const n = points.length, raw = [], P = i => points[(i % n + n) % n]; for (let i = 0; i < n; i++) for (let j = 0; j < 60; j++) { const t = j / 60, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], f = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); raw.push([f(0), f(1)]); }
  const far = [0]; for (let i = 1; i <= raw.length; i++) { const a = raw[i - 1], b = raw[i % raw.length]; far.push(far[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } const len = far.at(-1), N = Math.round(len / step), pts = []; let j = 0;
  for (let i = 0; i < N; i++) { const s = i / N * len; while (far[j + 1] < s) j++; const t = (s - far[j]) / (far[j + 1] - far[j]), a = raw[j], b = raw[(j + 1) % raw.length]; pts.push({ x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, a: 0, k: 0 }); }
  const turn = (p, q) => ((q - p + Math.PI) % TAU + TAU) % TAU - Math.PI; pts.forEach((p, i) => { const q = pts[(i + 2) % N], o = pts[(i - 2 + N) % N]; p.a = Math.atan2(q.x - o.x, -(q.z - o.z)); }); pts.forEach((p, i) => { p.k = -turn(pts[(i - 3 + N) % N].a, pts[(i + 3) % N].a) / (6 * len / N); }); return { pts, len, N };
}
// s ve x'ten dünyadaki yer. a: gidiş yönü (0 ileri -z, artı sağa).
export function where(M, s, x = 0) { const u = ((s / M.len) % 1 + 1) % 1 * M.N, i = Math.floor(u), t = u - i, p = M.pts[i % M.N], q = M.pts[(i + 1) % M.N], da = ((q.a - p.a + Math.PI) % TAU + TAU) % TAU - Math.PI, a = p.a + da * t; return { x: p.x + (q.x - p.x) * t + Math.cos(a) * x, z: p.z + (q.z - p.z) * t + Math.sin(a) * x, a, k: p.k + (q.k - p.k) * t }; }
