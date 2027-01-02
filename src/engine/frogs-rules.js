// Kurbağa Köprüleri'nin kuralları: her yaprağın sayısı, ona bağlanacak köprü sayısıdır. Köprüler düz gider, kesişmez ve bütün yapraklar tek yolda birleşir.
// Yaprak: { x, y, n }. Gölün uzun kenarı hep x yönündedir, dik ekranda oyun onu çevirerek çizer. link: birbirini gören iki yaprak (a, b sıraları).
export const PONDS = {
  kolay: { w: 5, h: 4, pads: [4, 5, 6, 7], max: 1 },
  orta: { w: 6, h: 5, pads: [7, 8, 9, 10], max: 2 },
  zor: { w: 8, h: 5, pads: [11, 12, 13], max: 2 },
  sure: { w: 5, h: 4, pads: [5, 6], max: 2, time: 120 },
};
// Aralarında başka yaprak olmayan, aynı sıradaki ya da sütundaki çiftler ve kesişenleri.
export function links(P) {
  const L = []; P.forEach((p, a) => { let r = -1, d = -1; P.forEach((q, b) => { if (q.y === p.y && q.x > p.x && (r < 0 || q.x < P[r].x)) r = b; if (q.x === p.x && q.y > p.y && (d < 0 || q.y < P[d].y)) d = b; }); if (r >= 0) L.push({ a, b: r, flat: true }); if (d >= 0) L.push({ a, b: d, flat: false }); });
  L.forEach((l, i) => { l.cross = L.flatMap((m, j) => { if (l.flat === m.flat) return []; const [f, v] = l.flat ? [l, m] : [m, l], A = P[f.a], B = P[f.b], C = P[v.a], D = P[v.b]; return C.x > A.x && C.x < B.x && A.y > C.y && A.y < D.y ? [j] : []; }); }); return L;
}
export const near = (L, i) => L.flatMap((l, e) => l.a === i || l.b === i ? [e] : []);
export const between = (L, i, j) => L.findIndex(l => l.a === i && l.b === j || l.a === j && l.b === i);
export const sum = (L, S, i) => L.reduce((n, l, e) => n + (l.a === i || l.b === i ? S[e] : 0), 0);
export const blocked = (L, S, e) => L[e].cross.find(k => S[k] > 0) ?? -1;
// Bir yapraktan köprülerle gidilen yapraklar
export function reach(L, S, i) { const seen = new Set([i]), todo = [i]; while (todo.length) { const a = todo.pop(); L.forEach((l, e) => { if (!S[e] || l.a !== a && l.b !== a) return; const b = l.a === a ? l.b : l.a; if (!seen.has(b)) { seen.add(b); todo.push(b); } }); } return seen; }
export const full = (P, L, S) => P.every((p, i) => sum(L, S, i) === p.n);
export const solved = (P, L, S) => full(P, L, S) && reach(L, S, 0).size === P.length;
// Bütün çözümler (en çok stop kadarı). Her adımda sayılar köprüleri daraltır, kalan olasılıklar sırayla denenir.
export function solve(P, L, max, stop = 2) {
  const out = [], N = P.map((_, i) => near(L, i)); let left = 4000;
  const tight = (lo, hi) => { for (let go = true; go;) { go = false; for (let i = 0; i < P.length; i++) { let a = 0, b = 0; for (const e of N[i]) { a += lo[e]; b += hi[e]; } if (a > P[i].n || b < P[i].n) return false; for (const e of N[i]) { const h = P[i].n - a + lo[e], l = P[i].n - b + hi[e]; if (h < hi[e]) { hi[e] = h; go = true; } if (l > lo[e]) { lo[e] = l; go = true; } if (lo[e] > hi[e]) return false; } } L.forEach((l, e) => { if (lo[e] > 0) for (const k of l.cross) if (hi[k] > 0) { hi[k] = 0; go = true; } }); for (let e = 0; e < L.length; e++) if (lo[e] > hi[e]) return false; } return reach(L, hi, 0).size === P.length; };
  const walk = (lo, hi) => { if (out.length >= stop || left-- < 0 || !tight(lo, hi)) return; const e = lo.findIndex((v, i) => v < hi[i]); if (e < 0) { if (solved(P, L, lo)) out.push(lo); return; } for (let v = hi[e]; v >= lo[e]; v--) { const a = [...lo], b = [...hi]; a[e] = b[e] = v; walk(a, b); } };
  walk(L.map(() => 0), L.map(() => max)); return left < 0 ? [] : out;
}
// Tek çözümlü göl: yapraklar köprü kurarak çoğalır, sonra birkaç köprü daha eklenir. Yan yana iki yaprak olmaz, köprüye hep yer kalır.
export function pond({ w, h, max }, count, rnd = Math.random) {
  for (let turn = 0; turn < 3000; turn++) {
    const P = [{ x: rnd() * w | 0, y: rnd() * h | 0 }], busy = new Set(), key = (x, y) => y * w + x, at = (x, y) => P.some(p => p.x === x && p.y === y); const made = [];
    for (let k = 0; k < 90 && P.length < count; k++) {
      const a = rnd() * P.length | 0, d = [[1, 0], [0, 1], [-1, 0], [0, -1]][rnd() * 4 | 0], n = 2 + (rnd() * 3 | 0), x = P[a].x + d[0] * n, y = P[a].y + d[1] * n; if (x < 0 || y < 0 || x >= w || y >= h || busy.has(key(x, y)) || at(x, y) || at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1)) continue;
      const way = Array.from({ length: n - 1 }, (_, i) => [P[a].x + d[0] * (i + 1), P[a].y + d[1] * (i + 1)]); if (way.some(([X, Y]) => at(X, Y) || busy.has(key(X, Y)))) continue; for (const [X, Y] of way) busy.add(key(X, Y)); P.push({ x, y }); made.push([a, P.length - 1]);
    }
    if (P.length < count) continue; const L = links(P), S = L.map(() => 0); for (const [a, b] of made) S[between(L, a, b)] = max > 1 && rnd() < .4 ? 2 : 1; L.forEach((_, e) => { if (!S[e] && blocked(L, S, e) < 0 && rnd() < .35) S[e] = max > 1 && rnd() < .3 ? 2 : 1; });
    P.forEach((p, i) => { p.n = sum(L, S, i); }); const A = solve(P, L, max); if (A.length !== 1) continue;
    // Göl, yaprakların kapladığı yer kadardır.
    const x0 = Math.min(...P.map(p => p.x)), y0 = Math.min(...P.map(p => p.y)); for (const p of P) { p.x -= x0; p.y -= y0; } return { pads: P, links: L, answer: A[0], max, w: Math.max(...P.map(p => p.x)) + 1, h: Math.max(...P.map(p => p.y)) + 1 };
  }
  throw new Error('göl bulunamadı');
}
// Sıradaki en kolay adım: önce fazla köprü, sonra sayısı başka türlü tutmayan yaprağın köprüsü. { e, more }
export function hint({ pads: P, links: L, answer: A, max }, S) {
  let e = S.findIndex((v, i) => v > A[i]); if (e >= 0) return { e, more: false }; let best = null, low = 1e9;
  P.forEach((p, i) => { const need = p.n - sum(L, S, i); if (need <= 0) return; const open = near(L, i).filter(e => S[e] < max && blocked(L, S, e) < 0), room = open.reduce((n, e) => n + max - S[e], 0), k = room - need; e = open.find(e => S[e] < A[e]); if (e !== undefined && k < low) { low = k; best = { e, more: true }; } }); return best;
}
// Göldeki en uzun yürüyüş: bitişte maskot bu yapraklardan geçer.
export function walk(L, S, n) { const far = a => { const from = Array(n).fill(-1), q = [a]; from[a] = a; for (const i of q) L.forEach((l, e) => { const j = l.a === i ? l.b : l.b === i ? l.a : -1; if (S[e] && j >= 0 && from[j] < 0) { from[j] = i; q.push(j); } }); const way = [q.at(-1)]; while (way[0] !== a) way.unshift(from[way[0]]); return way; }; return far(far(0).at(-1)); }
