// Satrancın kuralları ve robotu. Çizim ve oyun akışı chess.js içindedir.
// Durum: B 64 kare (0 sol üst, 63 sağ alt); 1 piyon, 2 at, 3 fil, 4 kale, 5 vezir, 6 şah; eksi olanlar yukarıdaki oyuncunun.
// turn 1 ya da -1; c rok hakları (1 ve 2 aşağıdakinin kısa ve uzun, 4 ve 8 yukarıdakinin); ep geçerken alınabilecek kare; half taş alınmayan hamle sayısı.
export const start = () => ({ B: [-4, -2, -3, -5, -6, -3, -2, -4, ...Array(8).fill(-1), ...Array(32).fill(0), ...Array(8).fill(1), 4, 2, 3, 5, 6, 3, 2, 4], turn: 1, c: 15, ep: -1, half: 0 });
const LEAP = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]], DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]], LINE = [[-1, 0], [1, 0], [0, -1], [0, 1]], ALL = [...LINE, ...DIAG];
// Her karenin at sıçramaları ve sekiz yöndeki ışınları önceden bulunur.
const walk = (i, [dr, dc], far) => { const out = []; let r = (i >> 3) + dr, c = (i & 7) + dc; while (r >= 0 && c >= 0 && r < 8 && c < 8) { out.push(r * 8 + c); if (!far) break; r += dr; c += dc; } return out; }, table = (D, far) => Array.from({ length: 64 }, (_, i) => D.map(d => walk(i, d, far)).filter(l => l.length)), HOP = table(LEAP, false).map(l => l.flat()), NEAR = table(ALL, false).map(l => l.flat()), RAYS = { 3: table(DIAG, true), 4: table(LINE, true), 5: table(ALL, true) };
export function attacked(B, i, by) {
  for (const k of HOP[i]) if (B[k] === 2 * by) return true; for (const k of NEAR[i]) if (B[k] === 6 * by) return true;
  const r = (i >> 3) + by, c = i & 7; if (r >= 0 && r < 8 && (c > 0 && B[r * 8 + c - 1] === by || c < 7 && B[r * 8 + c + 1] === by)) return true;
  for (const kind of [3, 4]) for (const ray of RAYS[kind][i]) for (const k of ray) { const v = B[k]; if (v) { if (v === kind * by || v === 5 * by) return true; break; } } return false;
}
export const inCheck = (S, side = S.turn) => attacked(S.B, S.B.indexOf(6 * side), -side);
function pseudo(S, only) {
  const { B, turn: s } = S, out = [], add = (from, to) => out.push({ from, to, eat: B[to] ? to : -1 });
  for (let i = 0; i < 64; i++) {
    const v = B[i] * s; if (v <= 0) continue;
    if (v === 1) { const r = i >> 3, c = i & 7, f = i - 8 * s; if (!only && !B[f]) { add(i, f); if (r === (s > 0 ? 6 : 1) && !B[f - 8 * s]) add(i, f - 8 * s); } for (const d of [-1, 1]) if (c + d >= 0 && c + d < 8) { const t = f + d; if (B[t] * s < 0) add(i, t); else if (t === S.ep && !B[t]) out.push({ from: i, to: t, eat: t + 8 * s }); } }
    else if (v === 2 || v === 6) { for (const k of v === 2 ? HOP[i] : NEAR[i]) if (B[k] * s < 0 || !only && !B[k]) add(i, k); } else for (const ray of RAYS[v][i]) for (const k of ray) { if (!B[k]) { if (!only) add(i, k); continue; } if (B[k] * s < 0) add(i, k); break; }
  }
  // Rok: aradaki kareler boş, şah tehdit altında değil ve tehdit altındaki kareden geçmiyor.
  if (!only) { const k = s > 0 ? 60 : 4, [a, b] = s > 0 ? [1, 2] : [4, 8]; if (B[k] === 6 * s && S.c & (a | b) && !attacked(B, k, -s)) { if (S.c & a && !B[k + 1] && !B[k + 2] && !attacked(B, k + 1, -s)) out.push({ from: k, to: k + 2, eat: -1, rook: [k + 3, k + 1] }); if (S.c & b && !B[k - 1] && !B[k - 2] && !B[k - 3] && !attacked(B, k - 1, -s)) out.push({ from: k, to: k - 2, eat: -1, rook: [k - 4, k - 1] }); } } return out;
}
const RIGHT = { 60: 12, 63: 14, 56: 13, 4: 3, 7: 11, 0: 7 };
// Karşı kenara varan piyon vezir olur.
export function make(S, m) { const B = S.B.slice(), v = B[m.from], pawn = v === 1 || v === -1, last = m.to >> 3 === (v > 0 ? 0 : 7); B[m.from] = 0; if (m.eat >= 0) B[m.eat] = 0; B[m.to] = pawn && last ? v * 5 : v; if (m.rook) { B[m.rook[1]] = B[m.rook[0]]; B[m.rook[0]] = 0; } return { B, turn: -S.turn, c: S.c & (RIGHT[m.from] ?? 15) & (RIGHT[m.to] ?? 15), ep: pawn && Math.abs(m.to - m.from) === 16 ? (m.to + m.from) / 2 : -1, half: pawn || m.eat >= 0 ? 0 : S.half + 1 }; }
export const legal = S => pseudo(S).filter(m => !inCheck(make(S, m), S.turn));
export const keyOf = S => `${S.B.join('')}|${S.turn}|${S.c}|${S.ep}`;
// Oyun bitti mi: 'mat', 'pat' (hamle yok), 'az' (mat edecek taş kalmadı), 'elli', 'tekrar' ya da null. seen: konumların görülme sayısı.
export function verdict(S, seen, moves = legal(S)) {
  if (!moves.length) return inCheck(S) ? 'mat' : 'pat'; const men = S.B.map(Math.abs).filter(v => v && v !== 6); if (!men.length || men.length === 1 && (men[0] === 2 || men[0] === 3)) return 'az'; if (S.half >= 100) return 'elli'; return seen && seen.get(keyOf(S)) >= 3 ? 'tekrar' : null;
}

// ---- robot
export const WORTH = [0, 1, 3, 3, 5, 9, 0]; const V = [0, 100, 320, 330, 500, 900, 0], END = 1e6;
const spot = (kind, r, c, late) => { const mid = 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5)), up = 7 - r; if (kind === 1) return late ? up * 12 : up * 5 + (c > 1 && c < 6 ? mid * 9 : 0) - (up === 1 && (c === 3 || c === 4) ? 18 : 0); if (kind === 2) return mid * 14 - 20 - (up === 0 ? 8 : 0); if (kind === 3) return mid * 8 - (up === 0 ? 12 : 0); if (kind === 4) return (up === 6 ? 18 : 0) + (c > 2 && c < 5 ? 5 : 0); if (kind === 5) return mid * 4 - (up > 1 && !late ? 6 : 0); return late ? mid * 14 : up * -22 + (c === 6 || c === 2 ? 26 : c === 4 || c === 3 || c === 5 ? -8 : 6); };
const PLACE = [false, true].map(late => [1, 2, 3, 4, 5, 6].map(k => Array.from({ length: 64 }, (_, i) => spot(k, i >> 3, i & 7, late))));
export function weigh(S) { let s = 0, big = 0; const { B } = S; for (let i = 0; i < 64; i++) { const v = Math.abs(B[i]); if (v > 1 && v < 6) big += V[v]; } const T = PLACE[big < 2700 ? 1 : 0]; for (let i = 0; i < 64; i++) { const v = B[i]; if (v > 0) s += V[v] + T[v - 1][i]; else if (v < 0) s -= V[-v] + T[-v - 1][i ^ 56]; } return s * S.turn; }
const gain = (S, m) => (m.eat >= 0 ? V[Math.abs(S.B[m.eat])] * 10 - V[Math.abs(S.B[m.from])] : 0) + (Math.abs(S.B[m.from]) === 1 && (m.to < 8 || m.to > 55) ? 8000 : 0);
// Sakinleşene kadar yalnızca taş almaya bakar; yarım kalan alışverişe aldanmaz.
function calm(S, a, b, left) { const now = weigh(S); if (now >= b || !left) return now; if (now > a) a = now; for (const m of pseudo(S, true).sort((p, q) => gain(S, q) - gain(S, p))) { const N = make(S, m); if (inCheck(N, S.turn)) continue; const v = -calm(N, -b, -a, left - 1); if (v >= b) return v; if (v > a) a = v; } return a; }
function look(S, deep, a, b, ply, R) {
  if (R.out || (++R.count & 63) === 0 && performance.now() > R.ends) { R.out = true; return 0; } if (deep <= 0) return calm(S, a, b, R.calm); let any = false;
  for (const m of pseudo(S).sort((p, q) => gain(S, q) - gain(S, p))) { const N = make(S, m); if (inCheck(N, S.turn)) continue; any = true; const v = -look(N, deep - 1, -b, -a, ply + 1, R); if (R.out) return 0; if (v > a) a = v; if (a >= b) break; } return any ? a : inCheck(S) ? ply - END : 0;
}
// deep: kaç hamle ileriye bakar, calm: taş alışverişini sonuna kadar izleme, blur: hamle değerlerine eklenen dalgınlık, slip: rastgele oynama payı.
export const LEVELS = [{ deep: 1, calm: 0, blur: 160, slip: .4 }, { deep: 1, calm: 2, blur: 90, slip: .12 }, { deep: 2, calm: 4, blur: 45, slip: .03 }, { deep: 3, calm: 6, blur: 15, slip: 0 }, { deep: 5, calm: 8, blur: 4, slip: 0 }];
// Robot düşünürken görüntü donmasın diye arama parça parça yürür: her çağrıda ms kadar çalışır, bitince hamleyi döndürür.
export function thinker(S, level, seen, total = 1400) {
  const R = LEVELS[level], list = legal(S).map(m => ({ m, blur: (Math.random() - .5) * R.blur, v: 0 })).sort((p, q) => gain(S, q.m) - gain(S, p.m)); let deep = 1, i = 0, top = -Infinity, best = list[Math.random() * list.length | 0], used = 0; if (list.length < 2 || Math.random() < R.slip) return () => best.m;
  best = null; return (ms = 10) => {
    const t0 = performance.now(), ends = t0 + ms; while (performance.now() < ends) {
      // Bir hamlenin hesabı uzarsa bir önceki derinliğin hamlesi oynanır; görüntü en çok bu kadar durur.
      const L = list[i], N = make(S, L.m), run = { out: false, count: 0, ends: performance.now() + (best ? 90 : 1e4), calm: R.calm }; let v = -look(N, deep - 1, -Infinity, -(top - R.blur), 1, run); if (run.out && best) return best.m; if (seen?.get(keyOf(N)) >= 2) v = Math.min(v, 0); L.v = v + L.blur; if (L.v > top) top = L.v;
      if (++i < list.length) continue; list.sort((p, q) => q.v - p.v); best = list[0]; i = 0; top = -Infinity; if (++deep > R.deep || best.v > END / 2) return best.m;
    } used += performance.now() - t0; return used > total && best ? best.m : null;
  };
}
export function robotMove(S, level, seen, total) { const go = thinker(S, level, seen, total); let m; while (!(m = go(50))); return m; }
