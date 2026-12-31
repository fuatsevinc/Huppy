// Şişme parkurun engelleri: yerleri yalnızca saate bağlıdır. Tek kişilik oyun (engine/park.js) ve ortak online parkur (net/lap.js) aynı engelleri kullanır.
// x: yolun ortasından sağa, u: engelin başından ileri, t: saniye.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const HALF = 4.4, REST = 5, BODY = .38, PULL = 22, STEP = 1 / 60;   // HALF: yolun yarı eni. REST: iki engel arası boş yer. BODY: robotun yarıçapı
// L: engelin yol boyunca uzunluğu. sea: ortasında düşülecek boşluk var, sakin sürümde kullanılmaz.
export const KINDS = { cark: { L: 10 }, sarkac: { L: 9 }, duvar: { L: 5 }, direk: { L: 5 }, sal: { L: 9, sea: true }, disk: { L: 9, sea: true }, yumruk: { L: 8 } };
// ---- engellerin saate bağlı yerleri. u: engelin başından uzaklık
export const arm = (o, t) => o.at + o.w * t;                                          // dönen kolun açısı
export const ball = (o, i, t) => 3.3 * Math.sin(o.w * t + o.at + i * 2.1);              // sallanan topun yeri
export const gap = (o, t) => 2.5 * Math.sin(o.w * .8 * t + o.at);                      // kayan duvarın açıklığı
export const post = (o, i, t) => clamp(.5 + 1.5 * Math.sin(o.w * t + o.at + i * 1.9), 0, 1);   // direğin yüksekliği, 0 ile 1 arası
export const raft = (o, i, t) => 2.1 * Math.sin(o.w * .75 * t + o.at + i * 2.4);        // salın yeri
export const fist = (o, i, t) => { const u = ((o.w * t * .32 + o.at + i * .5) % 1 + 1) % 1; return u < .10 ? u / .10 : u < .30 ? 1 : u < .50 ? (.50 - u) / .20 : 0; };   // yumruğun uzaması
export const GAP = 1.35, RAFT = 1.75, DISC = 4.5, FIST = 4.6, POLES = [-3.3, -1.1, 1.1, 3.3];

export const STILL = { vx: 0, vn: 0 };
// Engelin içinde basılan yer: yoksa null, varsa yerin kendi hızı. o yoksa düz yol.
export function floorOf(o, x, u, t) {
  if (o?.kind === 'sal') { const i = u < o.L / 2 ? 0 : 1, c = raft(o, i, t); return Math.abs(x - c) < RAFT + .15 ? { vx: (raft(o, i, t + .02) - c) / .02, vn: 0 } : null; }
  if (o?.kind === 'disk') { const d = u - o.L / 2; return Math.hypot(x, d) < DISC + .1 ? { vx: -o.w * .55 * d, vn: o.w * .55 * x } : null; }
  return Math.abs(x) < HALF + .15 ? STILL : null;
}
export function hitOf(o, x, u, t) {
  if (o.kind === 'cark') { const d = u - o.L / 2, a = arm(o, t), r = x * Math.cos(a) + d * Math.sin(a), s = -x * Math.sin(a) + d * Math.cos(a); if (Math.abs(r) < 4.3 && Math.abs(s) < .24 + BODY) { const g = Math.sign(s) || 1, f = 4 + Math.abs(o.w * r); return { vx: -Math.sin(a) * g * f, vn: Math.cos(a) * g * f }; } }
  if (o.kind === 'sarkac') for (const i of [0, 1]) { const c = ball(o, i, t), d = u - 2.5 - i * 4; if (Math.hypot(x - c, d) < 1.0 + BODY) { const v = Math.cos(o.w * t + o.at + i * 2.1); return { vx: (Math.sign(v) || 1) * (4 + 4 * Math.abs(v)), vn: d < 0 ? -3 : 2 }; } }
  if (o.kind === 'yumruk') for (const i of [0, 1]) { const k = fist(o, i, t), s = i ? -1 : 1; if (k > .15 && Math.abs(u - 2.2 - i * 3.6) < .62 + BODY && s * x > HALF - FIST * k - BODY) return { vx: -s * 9, vn: -1 }; }
  return null;
}
export function solidOf(o, x, u, t) {
  if (Math.abs(u - o.L / 2) > .30 + BODY) return false; if (o.kind === 'duvar') return Math.abs(x - gap(o, t)) > GAP - BODY * .7; if (o.kind === 'direk') return POLES.some((c, i) => post(o, i, t) > .25 && Math.abs(x - c) < 1.0 + BODY * .6); return false;
}
export const MOB = 12;   // ortak parkurda aynı anda çizilen en çok rakip
