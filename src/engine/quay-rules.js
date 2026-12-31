// Yol ver kaptan'ın kuralları. Liman n×n karedir; her tekne yalnızca kendi doğrultusunda kayar. İlk tekne robotundur, hep yataydır ve sağ uca varınca limandan çıkar.
// Tekne: { len, v dikey mi, line satırı ya da sütunu, at ilk karesi }. Kayalar hiç kıpırdamaz.
// Bölüm yazısı: satır satır kareler. '.' su, 'x' kaya, 'A' robotun teknesi, öbür harfler tekneler.
export function read(text) {
  const n = Math.sqrt(text.length), found = new Map(), rocks = []; [...text].forEach((q, i) => { if (q === 'x') rocks.push(i); else if (q !== '.') (found.get(q) || found.set(q, []).get(q)).push(i); });
  const boats = [...found.keys()].sort().map(k => { const c = found.get(k), v = c[1] - c[0] === n; return { len: c.length, v, line: v ? c[0] % n : c[0] / n | 0, at: v ? c[0] / n | 0 : c[0] % n }; }); return { n, boats, rocks };
}
export const cells = (b, n, at = b.at) => Array.from({ length: b.len }, (_, k) => b.v ? (at + k) * n + b.line : b.line * n + at + k);
export function grid(L, at) { const g = new Int8Array(L.n * L.n).fill(-1); for (const i of L.rocks) g[i] = 99; L.boats.forEach((b, k) => { for (const i of cells(b, L.n, at[k])) g[i] = k; }); return g; }
// Teknenin kayabileceği en uç yerler: [en küçük, en büyük].
export function room(L, at, k, g = grid(L, at)) { const b = L.boats[k], step = b.v ? L.n : 1, base = b.v ? b.line : b.line * L.n; let lo = at[k], hi = at[k]; while (lo > 0 && g[base + (lo - 1) * step] < 0) lo--; while (hi + b.len < L.n && g[base + (hi + b.len) * step] < 0) hi++; return [lo, hi]; }
export const free = (L, at) => at[0] === L.n - L.boats[0].len;
// En kısa yol: hamle listesi [tekne, yeni yer]. Bir hamle, bir teknenin istediği kadar kaymasıdır. Yol yoksa null.
export function solve(L, start) {
  const key = a => a.reduce((s, v) => s * 6 + v, 0), seen = new Map([[key(start), null]]); let edge = [start]; if (free(L, start)) return [];
  while (edge.length) { const next = []; for (const a of edge) { const g = grid(L, a), from = key(a); for (let k = 0; k < a.length; k++) { const [lo, hi] = room(L, a, k, g); for (let p = lo; p <= hi; p++) if (p !== a[k]) { const b = [...a]; b[k] = p; const id = key(b); if (seen.has(id)) continue; seen.set(id, [from, k, p]); if (free(L, b)) { const out = []; for (let q = seen.get(id); q; q = seen.get(q[0])) out.unshift([q[1], q[2]]); return out; } next.push(b); } } } edge = next; } return null;
}
