// Zıpzıp Atölyesi'nin kuralları: düğme ve makineler top üretir, toplarla makine alınır, kavanoz sipariş kadar dolunca kamyon gider.
// [fiyat, saniyede kaç top]; aynı makinenin sonraki fiyatı GROW kat artar. 'yay' makine değildir: her zıplayışın topunu ikiye katlar.
export const MAX = 5, GROW = 1.45, MACHINES = {
  kolay: { mini: [5, 1], cark: [20, 3] },
  orta: { mini: [10, 1], cark: [50, 5], topcu: [220, 20] },
  zor: { mini: [15, 1], cark: [80, 6], topcu: [400, 30], yay: [60, 0], gokkusagi: [2000, 150] },
};
export const ORDERS = { kolay: [10, 25, 50, 100, 160, 250], orta: [30, 100, 300, 800, 2000], zor: [40, 150, 500, 2000, 7000, 20000] };
export const open = mode => ({ mode, stock: 0, own: Object.fromEntries(Object.keys(MACHINES[mode]).map(k => [k, 0])), k: 0, t: 0, part: 0, sent: [] });
export const need = Q => ORDERS[Q.mode][Q.k], price = (Q, k) => Math.round(MACHINES[Q.mode][k][0] * GROW ** Q.own[k]), perTap = Q => 2 ** (Q.own.yay || 0), rate = Q => Object.entries(MACHINES[Q.mode]).reduce((s, [k, [, r]]) => s + r * Q.own[k], 0);
export const can = (Q, k) => Q.own[k] < (k === 'yay' ? 3 : MAX) && Q.stock >= price(Q, k), full = Q => Q.stock >= need(Q);
export function buy(Q, k) { if (!can(Q, k)) return false; Q.stock -= price(Q, k); Q.own[k]++; return true; }
// Geçen sürede makinelerin yaptığı bütün toplar
export function turn(Q, dt) { Q.t += dt; Q.part += rate(Q) * dt; const n = Math.floor(Q.part + 1e-9); Q.part -= n; Q.stock += n; return n; }
// Kaç puan: Kolay'da süre yoktur.
export const points = Q => { const p = PAR[Q.mode]?.[Q.k]; return !p || Q.t <= p ? 3 : Q.t <= p * 1.7 ? 2 : 1; };
export function send(Q) { if (!full(Q)) return 0; const n = points(Q); Q.sent.push(n); Q.stock -= need(Q); Q.k++; Q.t = 0; return n; }
// Düşünerek oynayan oyuncu: makine, kendini sipariş bitmeden geri ödeyecekse alınır.
export function wise(Q, taps) {
  const r = rate(Q) + taps * perTap(Q), left = need(Q) - Q.stock, rest = ORDERS[Q.mode].slice(Q.k).reduce((a, b) => a + b, 0) - Q.stock; let best = null, b = 0;
  for (const k of Object.keys(Q.own)) { if (Q.own[k] >= (k === 'yay' ? 3 : MAX)) continue; const c = price(Q, k), g = k === 'yay' ? taps * perTap(Q) : MACHINES[Q.mode][k][1], pay = c / g + Math.max(0, c - Q.stock) / r; if ((rest + c) / (r + g) + .5 < rest / r && 1 / pay > b) { b = 1 / pay; best = k; } }
  return best && (can(Q, best) || left > 0 && price(Q, best) < need(Q)) ? best : null;
}
// Bir oyunun süresi: saniyede taps basan oyuncuyla her siparişin saniyesi
export function play(mode, taps, think = wise, dt = .1) { const Q = open(mode), out = []; let p = 0, T = 0; while (Q.k < ORDERS[mode].length && T < 3000) { T += dt; turn(Q, dt); p += taps * dt; while (p >= 1) { p--; Q.stock += perTap(Q); } const k = think(Q, taps); if (k && can(Q, k)) buy(Q, k); else if (!k && full(Q)) { out.push(Math.round(Q.t)); send(Q); } } return out; }
// Üç puanlık süreler: saniyede iki kez zıplayan, düşünen oyuncunun süresinin yaklaşık bir buçuk katı
export const PAR = { orta: [32, 50, 44, 44, 44], zor: [46, 78, 55, 75, 58, 58] };
