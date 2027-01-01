// Mangala kuralları. Kuyular 0-5 alttaki oyuncunun, 6 onun hazinesi; 7-12 karşıdakinin, 13 onun hazinesi. who: 0 alttaki, 1 karşıdaki.
export const STORE = [6, 13], PITS = [[0, 1, 2, 3, 4, 5], [7, 8, 9, 10, 11, 12]];
export const start = n => Array.from({ length: 14 }, (_, i) => i % 7 === 6 ? 0 : n);
export const facing = i => 12 - i;
export const open = (B, who) => PITS[who].filter(i => B[i] > 0);
const sum = (B, who) => PITS[who].reduce((n, i) => n + B[i], 0);
// Taşların tek tek gideceği kuyular. İlk taş alındığı kuyuya bırakılır, kuyuda tek taş varsa yanına geçer; karşının hazinesi atlanır.
export function path(B, i, who) { const out = []; let n = B[i], at = n > 1 ? i : i + 1; while (n--) { if (at === STORE[1 - who]) at++; at %= 14; out.push(at); at++; } return out; }
// Bir hamle: way taşların yolu, take hazineye giden kuyular, why nedeni, again bir daha oynar mı, rest oyun bitince toplanan kuyular.
export function play(B0, i, who) {
  const way = path(B0, i, who), B = [...B0], last = way.at(-1), S = STORE[who]; B[i] = 0; for (const k of way) B[k]++; let take = [], why = ''; const again = last === S;
  if (!again) { const mine = PITS[who].includes(last); if (!mine && B[last] % 2 === 0) { take = [last]; why = 'cift'; } else if (mine && B[last] === 1 && last !== i && B[facing(last)] > 0) { take = [last, facing(last)]; why = 'bos'; } }
  for (const k of take) { B[S] += B[k]; B[k] = 0; }
  // Bir tarafın kuyuları boşalınca kalan taşlar, kuyularını ilk bitirenin olur.
  let rest = [], to = null; for (const w of [who, 1 - who]) if (to === null && !sum(B, w)) { to = w; rest = open(B, 1 - w); for (const k of rest) { B[STORE[w]] += B[k]; B[k] = 0; } }
  return { B, way, take, why, again: again && to === null, rest, to, over: to !== null, next: again ? who : 1 - who };
}
const worth = (B, who) => B[STORE[who]] - B[STORE[1 - who]];
function look(B, turn, who, deep, a, b) {
  if (deep <= 0) return worth(B, who); let best = turn === who ? -99 : 99;
  for (const i of open(B, turn)) { const r = play(B, i, turn), v = r.over ? worth(r.B, who) * 2 : look(r.B, r.next, who, deep - (r.again ? .5 : 1), a, b); if (turn === who) { best = Math.max(best, v); a = Math.max(a, v); } else { best = Math.min(best, v); b = Math.min(b, v); } if (a >= b) break; } return best;
}
// Robotun gücü: kaç hamle ileri bakar, ne sıklıkla gelişigüzel oynar.
export const SKILL = { kolay: { deep: 1, slip: .8 }, orta: { deep: 1, slip: .22 }, zor: { deep: 3, slip: .08 } };
export function robot(B, who, mode, rnd = Math.random) {
  const all = open(B, who), { deep, slip } = SKILL[mode] || SKILL.kolay; if (rnd() < slip) return all[rnd() * all.length | 0];
  let best = -1e9, pick = []; for (const i of all) { const r = play(B, i, who), v = r.over ? worth(r.B, who) * 2 : deep <= 1 && !r.again ? worth(r.B, who) : look(r.B, r.next, who, deep - (r.again ? .5 : 1), -99, 99); if (v > best) { best = v; pick = [i]; } else if (v === best) pick.push(i); } return pick[rnd() * pick.length | 0];
}
