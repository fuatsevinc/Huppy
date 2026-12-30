// Pil Salıncağı'nın kuralları: sarmaşıklara asılı pil, sekme mantarı, kayılan yaprak, üfleyen çiçek ve gezinen robot. Görüntü bilmez, aynı girdiye hep aynı sonucu verir.
// Bahçe: x -4,5 ile 4,5 arası, y yukarı (0 alt kenar, 12 üst kenar).
// Bölüm: v sarmaşıklar [x, y, boy], b pilin yeri, d robot [x, y, gezinme, süre], m mantar [x, y, eğim], l yaprak [x, y, eğim], w çiçek [x, y, yön], s kıvılcımlar, o koparma sırası.
export const WIDE = 9, HIGH = 12, BALL = .46, CATCH = .92, CAP = .85, LEAF = 1.35, STEP = 1 / 120, BLOW = { long: 5.2, half: 1.0, push: 17 };
const G = 14, TAU = Math.PI * 2, HOP = 8.6;
export const dockAt = (L, t) => ({ x: L.d[0] + (L.d[2] ? L.d[2] * Math.sin(TAU * t / L.d[3]) : 0), y: L.d[1] });
export const begin = L => ({ x: L.b[0], y: L.b[1], vx: 0, vy: 0, t: 0, on: L.v.map(() => true), got: (L.s || []).map(() => false), out: '', hop: 0, slide: 0, blown: 0, E: null });
export const copy = S => ({ ...S, on: [...S.on], got: [...S.got] });
export const snap = (S, i) => { if (!S.on[i]) return false; S.on[i] = false; S.E = null; return true; };
// Eğimli kısa çizgi (mantar ya da yaprak): pil üstüne değdiyse değme bilgisini verir.
function touch(S, [x, y, a], half) { const c = Math.cos(a), s = Math.sin(a), dx = S.x - x, dy = S.y - y, u = Math.max(-half, Math.min(half, dx * c + dy * s)), nx = dx - u * c, ny = dy - u * s, d = Math.hypot(nx, ny); return d < BALL && d > 1e-6 ? { nx: nx / d, ny: ny / d, deep: BALL - d } : null; }
export function step(S, L, h = STEP) {
  if (S.out) return S; S.t += h; let ax = 0, ay = -G;
  for (const [x, y, a] of L.w || []) { const c = Math.cos(a), s = Math.sin(a), dx = S.x - x, dy = S.y - y, u = dx * c + dy * s, v = -dx * s + dy * c; if (u > 0 && u < BLOW.long && Math.abs(v) < BLOW.half + BALL * .5) { const k = BLOW.push * (1 - .6 * u / BLOW.long); ax += c * k; ay += s * k; S.blown += h; } }
  S.vx += ax * h; S.vy += ay * h; S.x += S.vx * h; S.y += S.vy * h;
  let n = 0; for (let r = 0; r < 5; r++) L.v.forEach(([x, y, len], i) => { if (!S.on[i]) return; const dx = S.x - x, dy = S.y - y, d = Math.hypot(dx, dy); if (d <= len) return; const ux = dx / d, uy = dy / d, v = S.vx * ux + S.vy * uy; S.x = x + ux * len; S.y = y + uy * len; if (v > 0) { S.vx -= v * ux; S.vy -= v * uy; } n |= 1 << i; });
  // Tek sarmaşıkta sallanma sönmez, oyuncu acele etmez; iki sarmaşık pili tutunca pil durulur.
  const one = n && !(n & n - 1); if (n && !one) { const k = Math.exp(-1.6 * h); S.vx *= k; S.vy *= k; } if (one && !ax && ay === -G) { const e = (S.vx ** 2 + S.vy ** 2) / 2 + G * S.y; if (S.E === null) S.E = e; else { const v = Math.hypot(S.vx, S.vy), w = Math.sqrt(Math.max(0, 2 * (S.E - G * S.y))); if (v > .4) { const k = 1 + (w / v - 1) * .2; S.vx *= k; S.vy *= k; } } } else S.E = null;
  for (const q of L.m || []) { const c = touch(S, q, CAP); if (!c) continue; S.x += c.nx * c.deep; S.y += c.ny * c.deep; const v = S.vx * c.nx + S.vy * c.ny; if (v < 0) { S.vx += (HOP - v) * c.nx; S.vy += (HOP - v) * c.ny; S.hop++; S.E = null; } }
  for (const q of L.l || []) { const c = touch(S, q, LEAF); if (!c) continue; S.x += c.nx * c.deep; S.y += c.ny * c.deep; const v = S.vx * c.nx + S.vy * c.ny; if (v < 0) { S.vx -= v * c.nx; S.vy -= v * c.ny; } S.slide += h; S.E = null; }
  (L.s || []).forEach(([x, y], i) => { if (!S.got[i] && Math.hypot(S.x - x, S.y - y) < BALL + .36) S.got[i] = true; });
  const d = dockAt(L, S.t); if (Math.hypot(S.x - d.x, S.y - d.y) < CATCH) S.out = 'home'; else if (S.y < -1.2 || Math.abs(S.x) > WIDE / 2 + 1.3 || S.t > 600) S.out = 'lost'; return S;
}
// Kalan sarmaşıklara dokunulmazsa pil robota gider mi?
export function lands(S, L, secs = 4) { const c = copy(S); for (let i = 0; i < secs / STEP && !c.out; i++) step(c, L); return c.out === 'home'; }
// Yapay oyuncu: verilen sırayı verilen anlarda koparır.
export function run(L, order, times, secs = 14, seen) { const S = begin(L); let k = 0; for (let i = 0; i < secs / STEP && !S.out; i++) { while (k < order.length && S.t >= times[k]) snap(S, order[k++]); step(S, L); seen?.(S, k); } return S; }
