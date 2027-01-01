// Kurabiyeler Kavanoza'nın kuralları: tavla. 24 dilimlik yolda iki oyuncu ters yönde yürür, bütün kurabiyelerini kavanoza ilk toplayan kazanır.
// Yer, oyuncunun kendi kavanozuna uzaklığıdır: 25 ortadaki tabak (yakalananlar), 24..1 dilimler, 0 kavanoz. Rakibin d'si benim 25 - d'mdir.
export const BAR = 25, HOME = 6, FULL = 24;
// set: dilim → kurabiye sayısı, meet: karşılaşıp yakalama var mı, wit: robotun iyi düşünme payı.
export const TRAYS = {
  kolay: { set: { 12: 2, 9: 2, 7: 2 }, meet: false, wit: .3 },
  orta: { set: { 24: 2, 13: 2, 8: 2, 6: 2 }, meet: true, wit: .35 },
  klasik: { set: { 24: 2, 13: 5, 8: 3, 6: 5 }, meet: true, wit: .85 },
  iki: { set: { 24: 2, 13: 2, 8: 2, 6: 2 }, meet: true, wit: 1 },
};
export const size = L => Object.values(L.set).reduce((a, b) => a + b, 0);
export const start = L => ({ L, men: size(L), at: [0, 1].map(() => Array.from({ length: 26 }, (_, d) => L.set[d] || 0)), off: [0, 0], turn: 0 });
export const copy = S => ({ ...S, at: S.at.map(a => a.slice()), off: S.off.slice() });
export const other = d => 25 - d;
// Dilimde rakipten iki ya da daha çok kurabiye varsa oraya gidilmez.
export const shut = (S, w, d) => S.L.meet && d > 0 && d < 25 && S.at[1 - w][other(d)] > 1;
export const far = (S, w) => { for (let d = BAR; d > 0; d--) if (S.at[w][d]) return d; return 0; };
export const pips = (S, w) => S.at[w].reduce((a, n, d) => a + n * d, 0);
// Tek zarla oynanabilecek bütün hamleler, zorunluluklara bakmadan. Kavanoza ancak hepsi son altı dilimdeyken girilir; fazla gelen zar en arkadakini sokar.
export function steps(S, die, w = S.turn) {
  const A = S.at[w], top = far(S, w), out = []; for (let d = A[BAR] ? BAR : FULL; d > 0; d--) { if (A[BAR] && d < BAR) break; if (!A[d]) continue; const t = d - die; if (t > 0 ? !shut(S, w, t) : top <= HOME && (t === 0 || d === top)) out.push({ from: d, to: Math.max(0, t), die }); } return out;
}
export function play(S, m, w = S.turn) { const A = S.at[w]; A[m.from]--; let hit = false; if (m.to) { A[m.to]++; const o = other(m.to), B = S.at[1 - w]; if (S.L.meet && B[o] === 1) { B[o] = 0; B[BAR]++; hit = true; } } else S.off[w]++; return hit; }
export const done = (S, w) => S.off[w] === S.men;
const key = S => S.at[S.turn].join() + '|' + S.at[1 - S.turn].join();
// Kalan zarlarla en çok kaç zar oynanabilir
function most(S, dice, seen = new Map()) {
  if (!dice.length) return 0; const k = key(S) + '/' + dice.join(); if (seen.has(k)) return seen.get(k); let n = 0; for (const d of new Set(dice)) { const rest = dice.slice(); rest.splice(rest.indexOf(d), 1); for (const m of steps(S, d)) { const T = copy(S); play(T, m); n = Math.max(n, 1 + most(T, rest, seen)); if (n === dice.length) break; } if (n === dice.length) break; } seen.set(k, n); return n;
}
// Kurallı hamleler: olabildiğince çok zar oynanır; yalnızca biri oynanabiliyorsa büyük olan.
export function legal(S, dice) {
  const n = most(S, dice); if (!n) return []; const out = []; for (const d of new Set(dice)) { const rest = dice.slice(); rest.splice(rest.indexOf(d), 1); for (const m of steps(S, d)) { const T = copy(S); play(T, m); if (1 + most(T, rest) === n) out.push(m); } }
  if (n === 1 && dice.length > 1) { const big = Math.max(...out.map(m => m.die)); return out.filter(m => m.die === big); } return out;
}
// Rakibin bir sonraki atışta d'deki yalnız kurabiyeyi yakalama olasılığı, 36'da
function shots(S, w, d) {
  const B = S.at[1 - w]; let n = 0; for (let a = 1; a < 7; a++) for (let b = a; b < 7; b++) { const reach = g => g === a || g === b || (a === b ? [2, 3, 4].some(k => g === a * k) : g === a + b && !(shut(S, 1 - w, other(d) + a) && shut(S, 1 - w, other(d) + b))); let hit = false; for (let q = BAR; q > other(d) && !hit; q--) if (B[q] && reach(q - other(d))) hit = true; if (hit) n += a === b ? 1 : 2; } return n;
}
export function worth(S, w = S.turn) {
  const A = S.at[w], B = S.at[1 - w]; let v = S.off[w] * 9 - pips(S, w) * .9 + pips(S, 1 - w) * .9 + B[BAR] * 9; if (!S.L.meet || far(S, w) + far(S, 1 - w) < 25) { for (let d = 1; d <= HOME; d++) v += A[d] ? .4 : 0; return v; }
  let wall = 0; for (let d = 1; d < 25; d++) { if (A[d] > 1) { v += d <= HOME ? 5 : d <= 12 ? 3 : d === 20 || d === 21 ? 3.5 : 1; wall++; v += wall > 1 ? wall * .9 : 0; v -= Math.max(0, A[d] - 3) * 1.1; } else { wall = 0; if (A[d] === 1) v -= shots(S, w, d) / 36 * ((25 - d) * .9 + 7 + (d <= HOME ? 3 : 0)); } } for (let d = 1; d <= HOME; d++) v += B[BAR] && A[d] > 1 ? 3 : 0; return v;
}
// Bütün sırayı dener, en iyi sonuca götüren hamle dizisini verir.
export function plan(S, dice) {
  const seen = new Set(); let top = -1e9, way = []; const go = (T, left, done) => { const M = legal(T, left); if (!M.length) { const v = worth(T); if (v > top) { top = v; way = done; } return; } for (const m of M) { const N = copy(T), rest = left.slice(); rest.splice(rest.indexOf(m.die), 1); play(N, m); const k = key(N) + '/' + rest.length + rest.join(); if (seen.has(k)) continue; seen.add(k); go(N, rest, [...done, m]); } }; go(S, dice, []); return way;
}
export const choose = (S, dice, rnd) => { const M = legal(S, dice); return M.length < 2 ? M[0] : rnd() < S.L.wit ? plan(S, dice)[0] : M[rnd() * M.length | 0]; };
export const roll = rnd => { const a = 1 + Math.min(5, rnd() * 6 | 0), b = 1 + Math.min(5, rnd() * 6 | 0); return a === b ? [a, a, a, a] : [a, b]; };

// ---- biçim: 1 birim bir dilimin enidir. u soldan sağa -6..6 (0 ortadaki tabak), v yukarıdan aşağı; ben alttayım, kavanozum sağ altta.
export const DEPTH = 5.15, JAR = 7.45, WIDE = 8.35;
export function spot(w, d, i = 0, n = 1) {
  const s = w ? -1 : 1; if (d <= 0) { const f = i / 3 | 0, a = i % 3 * 2.094 + f * .7; return { u: JAR + Math.cos(a) * .36, v: s * 2.9 + Math.sin(a) * .36, h: .12 + f * .25 }; } if (d >= BAR) return { u: 0, v: s * (.75 + i % 4 * .92), h: (i / 4 | 0) * .34 };
  const e = w ? other(d) : d, near = e <= 12, k = near ? e : other(e), u = k <= 6 ? 7 - k : 6 - k, row = i % 5, up = i / 5 | 0; return { u, v: (near ? 1 : -1) * (DEPTH - .52 - row * .93 - up * .3), h: up * .34 };
}
