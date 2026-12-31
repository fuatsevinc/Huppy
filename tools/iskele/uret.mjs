// Yol ver kaptan'ın bölümlerini üretir: node tools/iskele/uret.mjs > src/engine/quay-levels.js
// Rastgele dizilen bir limanın ulaşılabilen bütün hâlleri gezilir, istenen zorluktaki hâl bölüm olur. Bilinen hiçbir oyunun bölümü alınmaz.
import { grid, room, solve } from '../../src/engine/quay-rules.js';
let seed = Number(process.argv[2] || 7919); const rnd = () => { seed = seed * 1664525 + 1013904223 >>> 0; return seed / 4294967296; }, int = n => rnd() * n | 0;
// n: kenar, boats: [en az, en çok] tekne, rocks: kaya, steps: her limanın en kısa çözümü [en az, en çok], few: çözümde kımıldayan en az tekne
const SETS = { kolay: { n: 5, boats: [3, 6], rocks: 0, steps: [[2, 2], [3, 3], [4, 4], [5, 5], [6, 7]] }, orta: { n: 6, boats: [7, 10], rocks: 0, steps: [[6, 7], [8, 9], [10, 11], [12, 13], [14, 16]] }, zor: { n: 6, boats: [8, 11], rocks: 1, steps: [[12, 14], [15, 17], [18, 20], [21, 24], [25, 32]] } }, EACH = 8;
function deal(S) {
  const { n } = S, used = new Set(), boats = [{ len: 2, v: false, line: 1 + int(n - 2), at: 0 }], rocks = []; used.add(boats[0].line * n); used.add(boats[0].line * n + 1);
  for (let i = 0; i < S.rocks; i++) { const c = int(n * n); if ((c / n | 0) === boats[0].line || used.has(c)) return null; used.add(c); rocks.push(c); }
  const want = S.boats[0] + int(S.boats[1] - S.boats[0] + 1); for (let t = 0; t < 90 && boats.length < want; t++) { const len = rnd() < .66 ? 2 : 3, v = rnd() < .55, line = int(n), at = int(n - len + 1); if (!v && line === boats[0].line) continue; const c = Array.from({ length: len }, (_, k) => v ? (at + k) * n + line : line * n + at + k); if (c.some(i => used.has(i))) continue; c.forEach(i => used.add(i)); boats.push({ len, v, line, at }); } return { n, boats, rocks };
}
// Bütün hâller; sonra çıkışa en yakın olanlardan geriye doğru uzaklık.
function depths(L) {
  const key = a => a.reduce((s, v) => s * 6 + v, 0), all = new Map(), list = [L.boats.map(b => b.at)]; all.set(key(list[0]), { a: list[0], to: [], d: -1 });
  for (let i = 0; i < list.length; i++) { if (list.length > 16000) return null; const a = list[i], me = all.get(key(a)), g = grid(L, a); for (let k = 0; k < a.length; k++) { const [lo, hi] = room(L, a, k, g); for (let p = lo; p <= hi; p++) if (p !== a[k]) { const b = [...a]; b[k] = p; const id = key(b); let q = all.get(id); if (!q) { q = { a: b, to: [], d: -1 }; all.set(id, q); list.push(b); } me.to.push(q); } } }
  let edge = [...all.values()].filter(q => q.a[0] === L.n - 2); for (const q of edge) q.d = 0; while (edge.length) { const next = []; for (const q of edge) for (const p of q.to) if (p.d < 0) { p.d = q.d + 1; next.push(p); } edge = next; } return [...all.values()];
}
const text = (L, a) => { const g = grid(L, a); return [...g].map(v => v === 99 ? 'x' : v < 0 ? '.' : String.fromCharCode(65 + v)).join(''); }, shape = s => s.replace(/[B-Z]/g, 'o');
const out = {}, seen = new Set(), T0 = Date.now();
for (const [id, S] of Object.entries(SETS)) {
  const slots = S.steps.map(() => []); while (slots.some(l => l.length < EACH)) {
    if (Date.now() - T0 > 540000) { console.error(id, slots.map(l => l.length)); process.exit(1); } const L = deal(S), all = L && depths(L); if (!all) continue; const top = all.reduce((m, q) => Math.max(m, q.d), 0);
    for (let i = slots.length - 1; i >= 0; i--) { const [lo, hi] = S.steps[i]; if (slots[i].length >= EACH || top < lo) continue; const list = all.filter(q => q.d >= lo && q.d <= hi && q.a[0] < 2); if (!list.length) continue; const a = list[int(list.length)].a, way = solve(L, a), moved = new Set(way.map(m => m[0])).size, s = text(L, a);
      if (moved < Math.min(way.length, 2 + i + (id === 'kolay' ? 0 : 1)) || L.boats.length - moved > (id === 'kolay' ? 1 : 4) || seen.has(shape(s))) continue; seen.add(shape(s)); slots[i].push(s); break; }
  } out[id] = slots; console.error(id, 'tamam', (Date.now() - T0) / 1000 | 0, 'sn');
}
console.log(`// tools/iskele/uret.mjs üretir, elle değiştirme. Her sürümde beş liman, her limanda ${EACH} bölüm; kolaydan zora sıralı.\nexport const PORTS = {\n${Object.entries(out).map(([k, s]) => `  ${k}: [\n${s.map(l => `    ['${l.join("', '")}'],`).join('\n')}\n  ],`).join('\n')}\n};`);
