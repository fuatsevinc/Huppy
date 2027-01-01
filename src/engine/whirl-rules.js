// Fırıldak Bahçesi kuralları (dokuz taş türü). Taşlar sırayla noktalara konur, sonra komşu noktaya kayar; üçü bir çizgide olunca karşıdan bir taş alınır.
// B: her noktada -1 boş, 0 alttaki, 1 karşıdaki. hand: elde bekleyen taşlar. Üç taşı kalan her yere uçabilir.
const boards = new Map();
// rings: iç içe kare sayısı. at noktaların ızgaradaki yeri, near komşuları, lines üçlü çizgiler.
export function boardOf(rings) {
  if (boards.has(rings)) return boards.get(rings); const span = rings * 2, mid = rings, at = []; for (let r = 0; r < rings; r++) { const a = r, b = mid, c = span - r; at.push([a, a], [b, a], [c, a], [c, b], [c, c], [b, c], [a, c], [a, b]); }
  const near = at.map(() => []), lines = [], tie = (i, j) => { near[i].push(j); near[j].push(i); }; for (let r = 0; r < rings; r++) for (let k = 0; k < 8; k++) { const i = r * 8 + k; tie(i, r * 8 + (k + 1) % 8); if (k % 2 === 0) lines.push([i, i + 1, r * 8 + (k + 2) % 8]); else if (r + 1 < rings) tie(i, i + 8); } if (rings === 3) for (let k = 1; k < 8; k += 2) lines.push([k, k + 8, k + 16]);
  const through = at.map((_, i) => lines.filter(l => l.includes(i))), B = { rings, span, at, near, lines, through }; boards.set(rings, B); return B;
}
export const QUIET = 40, FLY = 3;
export const start = (rings, n) => ({ rings, n, B: Array(rings * 8).fill(-1), hand: [n, n], turn: 0, quiet: 0 });
export const count = (S, who) => S.B.reduce((n, v) => n + (v === who), 0);
export const mill = (S, i, who) => boardOf(S.rings).through[i].find(l => l.every(k => S.B[k] === who));
export const flies = (S, who) => !S.hand[who] && count(S, who) <= FLY;
export function reach(S, i) { const who = S.B[i]; return flies(S, who) ? S.B.flatMap((v, k) => v < 0 ? [k] : []) : boardOf(S.rings).near[i].filter(k => S.B[k] < 0); }
// Alınabilen taşlar: çizgide duran taş korunur, hepsi çizgideyse hepsi alınabilir.
export function prey(S, who) { const all = S.B.flatMap((v, i) => v === 1 - who ? [i] : []), free = all.filter(i => !mill(S, i, 1 - who)); return free.length ? free : all; }
export function steps(S) { const who = S.turn; if (S.hand[who]) return S.B.flatMap((v, i) => v < 0 ? [{ from: -1, to: i }] : []); return S.B.flatMap((v, i) => v === who ? reach(S, i).map(to => ({ from: i, to })) : []); }
export function step(S, m) { const B = [...S.B], hand = [...S.hand], who = S.turn; if (m.from < 0) hand[who]--; else B[m.from] = -1; B[m.to] = who; return { ...S, B, hand, quiet: m.from < 0 ? 0 : S.quiet + 1 }; }
export const take = (S, i) => { const B = [...S.B]; B[i] = -1; return { ...S, B, quiet: 0 }; };
export const pass = S => ({ ...S, turn: 1 - S.turn });
// Sırası gelenin durumu: null sürüyor, 0 ya da 1 kazanan, -1 berabere. Uzun süre taş alınmazsa çok taşı olan kazanır.
export function ended(S) { const who = S.turn, mine = count(S, who); if (S.hand[who]) return null; if (mine < 3 || !steps(S).length) return 1 - who; if (S.quiet >= QUIET && !S.hand[1 - who]) { const a = count(S, 0), b = count(S, 1); return a === b ? -1 : a > b ? 0 : 1; } return null; }
// Bütün hamleler: taş alınacaksa hangisinin alınacağı da içindedir.
export function moves(S) { const out = []; for (const m of steps(S)) { const N = step(S, m); if (mill(N, m.to, S.turn)) { const p = prey(N, S.turn); if (p.length) { for (const k of p) out.push({ ...m, kill: k, N: pass(take(N, k)) }); continue; } } out.push({ ...m, kill: -1, N: pass(N) }); } return out; }
function worth(S, who) {
  const b = boardOf(S.rings); let v = 0; const have = w => count(S, w) + S.hand[w]; v += (have(who) - have(1 - who)) * 30; for (const l of b.lines) { let a = 0, c = 0; for (const k of l) { if (S.B[k] === who) a++; else if (S.B[k] === 1 - who) c++; } if (!c) v += a === 3 ? 7 : a === 2 ? 4 : 0; if (!a) v -= c === 3 ? 7 : c === 2 ? 4 : 0; }
  for (let i = 0; i < S.B.length; i++) if (S.B[i] >= 0) { let n = b.near[i].length * .5; for (const k of b.near[i]) if (S.B[k] < 0) n++; v += S.B[i] === who ? n : -n; } return v;
}
function look(S, who, deep, a, b, left) {
  const e = ended(S); if (e !== null) return e < 0 ? 0 : (e === who ? 1 : -1) * (5000 + deep); if (deep <= 0 || left.n <= 0) return worth(S, who); const mine = S.turn === who; let best = mine ? -1e9 : 1e9; const all = moves(S).sort((p, q) => (q.kill >= 0) - (p.kill >= 0));
  for (const m of all) { left.n--; const v = look(m.N, who, deep - 1, a, b, left); if (mine) { best = Math.max(best, v); a = Math.max(a, v); } else { best = Math.min(best, v); b = Math.min(b, v); } if (a >= b) break; } return best;
}
// Robotun gücü: kaç hamle ileri bakar, ne sıklıkla gelişigüzel oynar.
export const SKILL = { kolay: { deep: 1, slip: .6 }, orta: { deep: 1, slip: .16 }, zor: { deep: 2, slip: .04 } };
export function robot(S, mode, rnd = Math.random) {
  const all = moves(S), { deep, slip } = SKILL[mode] || SKILL.kolay, who = S.turn; if (rnd() < slip) { const m = all[rnd() * all.length | 0]; return m; }
  let best = -1e9, pick = []; for (const m of all) { const v = look(m.N, who, deep - 1, -1e9, 1e9, { n: 900 }); if (v > best + .01) { best = v; pick = [m]; } else if (v > best - .01) pick.push(m); } return pick[rnd() * pick.length | 0];
}
// Kolay sürümde parlayan noktalar: üçlü tamamlayan, yoksa karşının üçlüsünü kesen yerler.
export function tips(S, who = S.turn) {
  const M = { ...S, turn: who }, win = steps(M).filter(m => mill(step(M, m), m.to, who)); if (win.length) return win; const O = { ...S, turn: 1 - who }, risk = new Set(steps(O).filter(m => mill(step(O, m), m.to, 1 - who)).map(m => m.to)); return steps(M).filter(m => risk.has(m.to));
}
