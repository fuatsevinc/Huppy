// Atla Dal Penguen'in kuralları: penguen yanındakinin üstünden boş buza atlar, üstünden atlanan suya dalar. Çapraz atlama yoktur.
// Bölüm satırlardan oluşur: o penguen, - boş buz, . deniz. Bir bölümde en çok 30 buz bulunur, böylece dizilişin tamamı tek sayıya sığar.
export function board(rows) {
  const L = rows.split('/'), n = Math.max(L.length, ...L.map(r => r.length)), cells = []; L.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') cells.push({ x: x + (n - r.length) / 2, y: y + (n - L.length) / 2, on: c === 'o' }); }));
  const find = (x, y) => cells.findIndex(c => c.x === x && c.y === y), jumps = []; cells.forEach((c, from) => { for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const over = find(c.x + a, c.y + b), to = find(c.x + 2 * a, c.y + 2 * b); if (over >= 0 && to >= 0) jumps.push({ from, over, to, all: 1 << from | 1 << over | 1 << to, had: 1 << from | 1 << over }); } });
  return { n, cells, jumps, start: cells.reduce((m, c, i) => c.on ? m | 1 << i : m, 0) };
}
export const count = m => { let n = 0; while (m) { m &= m - 1; n++; } return n; };
export const moves = (G, m) => G.jumps.filter(j => (m & j.all) === j.had);
export const leap = (m, j) => m ^ j.all;
// Tek penguene giden atlayışlar; yoksa null, sınıra kadar bulunamadıysa undefined.
export function solve(G, m, cap = 60000) {
  const dead = new Set(), way = []; let left = cap;
  const go = (m, n) => { if (n === 1) return true; if (dead.has(m)) return false; if (--left < 0) return false; for (const j of G.jumps) if ((m & j.all) === j.had) { way.push(j); if (go(m ^ j.all, n - 1)) return true; way.pop(); } dead.add(m); return false; };
  return go(m, count(m)) ? way : left < 0 ? undefined : null;
}
