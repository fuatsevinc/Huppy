// Boşluktaki robot'un kuralları. cells[yer] = karenin numarası; -1 boş yerdir, orada robot durur. Tamam olunca cells[i] === i, son yer boştur.
export const solved = a => a.every((v, i) => v === i || v < 0 && i === a.length - 1);
export const right = a => a.reduce((n, v, i) => n + (v === i), 0);
// at yerindeki kare boşlukla aynı sıra ya da sütundaysa aradakilerle birlikte kayar. Dönen: sırayla boşluğa giren yerler; kayamazsa null.
export function path(cells, a, at) {
  const g = cells.indexOf(-1), gc = g % a, gr = g / a | 0, c = at % a, r = at / a | 0; if (at === g || at < 0 || at >= cells.length || gc !== c && gr !== r) return null;
  const s = gr === r ? Math.sign(c - gc) : a * Math.sign(r - gr), out = []; for (let i = g + s; ; i += s) { out.push(i); if (i === at) return out; }
}
export function shift(cells, a, at) { const p = path(cells, a, at); if (!p) return null; const n = [...cells]; let g = n.indexOf(-1); for (const i of p) { n[g] = n[i]; n[i] = -1; g = i; } return n; }
const near = (g, a, n) => { const out = []; if (g % a) out.push(g - 1); if (g % a < a - 1) out.push(g + 1); if (g >= a) out.push(g - a); if (g + a < n) out.push(g + a); return out; };
// Yerine gitmesi gereken en az adım: uzaklıklar ve aynı sırada ters duran çiftler.
function far(s, a) {
  let h = 0; const n = s.length; for (let i = 0; i < n; i++) { const v = s[i]; if (v >= 0) h += Math.abs(v % a - i % a) + Math.abs((v / a | 0) - (i / a | 0)); }
  for (let i = 0; i < n; i++) { const v = s[i]; if (v < 0) continue; if ((v / a | 0) === (i / a | 0)) for (let j = i + 1; j < n && (j / a | 0) === (i / a | 0); j++) if (s[j] >= 0 && (s[j] / a | 0) === (i / a | 0) && s[j] < v) { h += 2; break; } if (v % a === i % a) for (let j = i + a; j < n; j += a) if (s[j] >= 0 && s[j] % a === i % a && s[j] < v) { h += 2; break; } } return h;
}
// Çözüm: tek tek kayacak yerler. w büyüdükçe çabuk bulur, yolu biraz uzar; w = 1 en kısaya çok yakındır.
export function solve(cells, a, w = 1, cap = 150000) {
  const n = cells.length, B = [], seen = new Map(), put = (s, g, z, from, at) => { const k = String.fromCharCode(...s.map(v => v + 66)), o = seen.get(k); if (o && o.g <= g) return; const node = { s, g, z, from, at, k }; seen.set(k, node); const f = Math.round(g + w * far(s, a)); (B[f] ||= []).push(node); if (f < low) low = f; }; let low = 0; put([...cells], 0, cells.indexOf(-1), null, -1);
  for (let i = 0; i < cap; i++) {
    while (low < B.length && !B[low]?.length) low++; const q = B[low]?.pop(); if (!q) return null; if (seen.get(q.k) !== q) continue; if (solved(q.s)) { const out = []; for (let p = q; p.from; p = p.from) out.unshift(p.at); return out; }
    for (const at of near(q.z, a, n)) { if (at === q.from?.z) continue; const s = [...q.s]; s[q.z] = s[at]; s[at] = -1; put(s, q.g + 1, at, q, at); }
  } return null;
}
// Karıştırma: robot bitmiş resimde yürür, bu yüzden her karışım çözülür. Dönen: yürüyüş ve ortaya çıkan düzen.
export function mix(a, b, steps, rnd) {
  const n = a * b, start = Array.from({ length: n }, (_, i) => i === n - 1 ? -1 : i); for (;;) { let s = [...start], last = -1; const walk = []; while (walk.length < steps) { const g = s.indexOf(-1), to = near(g, a, n).filter(i => i !== last), at = to[rnd() * to.length | 0]; last = g; s = shift(s, a, at); walk.push(at); } if (right(s) <= n / 3) return { walk, cells: s, start }; }
}
// Ardışık aynı yönlü adımlar tek dokunuşta kayar: oyuncunun yapacağı en az hamle.
export function taps(way, from, a) { let n = 0, d = 0, g = from; for (const at of way) { const e = at - g; if (e !== d) n++; d = e; g = at; } return n; }
