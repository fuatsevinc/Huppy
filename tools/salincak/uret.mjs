// Pil Salıncağı'nın bölümlerini üretir: rastgele bahçeler kurar, yapay oyuncuyla çözer, eli biraz erken ya da geç davranan çocuğun da çözebildiklerini seçer.
// Kullanım: node tools/salincak/uret.mjs > src/engine/vine-levels.js
import { BLOW, CATCH, LEAF, begin, dockAt, lands, run, snap, step } from '../../src/engine/vine-sim.js';
let seed = 20261230; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, R = (a, b) => a + (b - a) * rnd(), pick = l => l[rnd() * l.length | 0], round = v => Math.round(v * 100) / 100, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// slip: oyuncunun yanılma payı (saniye). v: sarmaşık sayısı. m, l, w: mantar, yaprak, çiçek. go: robotun gezinmesi.
const PLAN = {
  kolay: { slip: .16, steps: [{ v: 1, still: 1 }, { v: 1 }, { v: 2 }, { v: 1 }, { v: 1, m: 1 }, { v: 2 }, { v: 1, l: 1 }, { v: 2, m: 1 }, { v: 2, l: 1 }, { v: 3 }] },
  klasik: { slip: .11, steps: [{ v: 1 }, { v: 2 }, { v: 1, m: 1 }, { v: 2, l: 1 }, { v: 3 }, { v: 1, w: 1 }, { v: 2, m: 1 }, { v: 2, go: 1 }, { v: 2, w: 1 }, { v: 3, l: 1 }, { v: 2, m: 1, l: 1 }, { v: 3, m: 1, go: 1 }] },
  usta: { slip: .075, steps: [{ v: 2 }, { v: 2, m: 1 }, { v: 3, w: 1 }, { v: 1, m: 2 }, { v: 2, go: 1, l: 1 }, { v: 3, m: 1 }, { v: 2, w: 1, m: 1 }, { v: 3, l: 1, go: 1 }, { v: 2, m: 2 }, { v: 4 }, { v: 3, w: 1, l: 1 }, { v: 3, m: 2, go: 1 }] },
};
function garden(p) {
  const b = [round(R(-3, 3)), round(R(6, 9.2))], v = []; for (let i = 0, n = 0; i < p.v && n < 60; n++) { const a = [round(R(-3.9, 3.9)), round(R(8.6, 11.2))], d = far(a, b); if (d < 1.8 || d > 5 || a[1] - b[1] < .6 || v.some(q => far(q, a) < 1.9)) continue; v.push([...a, round(d + (p.v > 1 && i > 1 ? R(0, .5) : 0))]); i++; } if (v.length < p.v) return null;
  if (p.still) { v[0] = [b[0], round(b[1] + R(2.2, 3.4)), 0]; v[0][2] = round(v[0][1] - b[1]); if (v[0][1] > 11.3) return null; } else if (p.v === 1 && Math.abs(v[0][0] - b[0]) < 1.6) return null;
  if (p.v === 2 && (v[0][0] - b[0]) * (v[1][0] - b[0]) > 0) return null;
  const d = [p.still ? b[0] : round(R(-3, 3)), round(R(1.5, 2.6)), p.go ? round(R(.9, 1.5)) : 0, p.go ? round(R(3.6, 5.2)) : 0]; if (Math.abs(d[0]) + d[2] > 3.4) return null; const L = { v, b, d }, things = [[...b, 2], [d[0], d[1], 2.1 + d[2]]], place = (n, a, y0, y1) => { for (let i = 0; i < 40; i++) { const q = [round(R(-3.2, 3.2)), round(R(y0, y1)), round(a())]; if (things.every(o => far(o, q) > o[2])) { things.push([q[0], q[1], 2.4]); (L[n] ||= []).push(q); return true; } } return false; };
  for (let i = 0; i < (p.m || 0); i++) if (!place('m', () => R(-.42, .42), 1.6, 4.6)) return null; for (let i = 0; i < (p.l || 0); i++) if (!place('l', () => pick([-1, 1]) * R(.32, .65), 2.6, 5.6)) return null;
  if (p.w) { const side = pick([-1, 1]); const q = [side * 3.9, round(R(3, 7.5)), round(side < 0 ? R(-.1, .35) : Math.PI - R(-.1, .35))]; if (things.some(o => far(o, q) < 1.5)) return null; L.w = [q]; } return L;
}
const orders = n => n === 1 ? [[0]] : n === 2 ? [[0, 1], [1, 0]] : Array.from({ length: 5 }, () => [...Array(n).keys()].sort(() => rnd() - .5));
// Her koparmadan sonra oyuncu en az .7 saniye bekler.
function tries(L, count) { const out = []; for (let i = 0; i < count; i++) { const o = pick(orders(L.v.length)); let t = round(R(.6, 3)); const T = o.map(() => { const q = t; t = round(t + R(.7, 2.6)); return q; }); out.push([o, T]); } return out; }
const used = (S, L) => (!L.m || S.hop >= L.m.length) && (!L.l || S.slide > .12) && (!L.w || S.blown > .1);
function solve(L, p, slip) {
  // İlk sarmaşık koparılmadan pil robota, mantara ya da dışarı gitmesin.
  const idle = begin(L); for (let i = 0; i < 1400; i++) { step(idle, L); if (idle.out || idle.hop || idle.slide) return null; } if (p.v > 1 && Math.hypot(idle.vx, idle.vy) > .5) return null;
  for (const [o, T] of tries(L, 90)) {
    if (!used(run(L, o, T), L) || run(L, o, T).out !== 'home') continue; const all = []; let ok = true; for (let k = 0; k < 14 && ok; k++) { const q = T.map((t, i) => t + (k < 2 ? (k ? slip : -slip) : (rnd() * 2 - 1) * slip)), path = [], S = run(L, o, q, 14, (s, c) => path.push([s.x, s.y, c])); ok = S.out === 'home' && used(S, L); all.push(path); } if (!ok) continue;
    // Oynayanın beklediği uzun sallanışta kıvılcım toplanmasın diye son koparmadan sonraki yol öncelidir.
    const mid = []; run(L, o, T, 14, (s, c) => mid.push([s.x, s.y, c])); const near = q => all.every(P => P.some(r => far(r, q) < .62)), spots = mid.filter((q, i) => i % 6 === 0 && q[1] < 11 && far(q, L.b) > 1.3 && far(q, [dockAt(L, 0).x, L.d[1]]) > 1.7 + L.d[2] * .6 && Math.abs(q[0]) < 4 && [...(L.m || []), ...(L.l || []), ...(L.w || [])].every(m => far(m, q) > 1.1) && L.v.every(a => far(a, q) > .9)), late = spots.filter(q => q[2] >= o.length), good = [];
    for (const list of [late, spots]) for (let i = 0; i < 60 && good.length < 3 && list.length; i++) { const q = pick(list); if (good.every(g => far(g, q) > 1.25) && near(q)) good.push(q); } if (good.length < 3) continue; return { o, T, s: good.map(q => [round(q[0]), round(q[1])]) };
  } return null;
}
const out = {}; let tried = 0;
for (const [mode, { slip, steps }] of Object.entries(PLAN)) out[mode] = steps.map((p, i) => { const pair = []; for (let n = 0; pair.length < 2 && n < 60000; n++) { tried++; const L = garden(p); if (!L) continue; const r = solve(L, p, slip); if (!r) continue; const all = begin(L); L.v.forEach((_, k) => snap(all, k)); if (!p.still && lands(all, L)) continue; if (pair.some(q => far(q.b, L.b) < 1.5 && far(q.d, L.d) < 1.5)) continue; pair.push({ ...L, s: r.s, o: r.o, t: r.T }); } if (pair.length < 2) throw new Error(`${mode} ${i}: bölüm bulunamadı`); process.stderr.write(`${mode} ${i + 1} (${tried})\n`); return pair; });
console.log('// tools/salincak/uret.mjs üretir, elle değiştirilmez. t: yapay oyuncunun koparma anları (saniye); testler her bölümü bununla çözer.\nexport const LEVELS = {'); for (const m in out) { console.log(`  ${m}: [`); for (const pair of out[m]) console.log('    [' + pair.map(L => JSON.stringify(L).replace(/"(\w+)":/g, '$1:')).join(', ') + '],'); console.log('  ],'); } console.log('};');
