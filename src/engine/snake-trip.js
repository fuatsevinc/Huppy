// Robot Konvoyu'nun yolculuğu: üç dünyada otuz altı bölüm: karlı dağ, çöl ve sonbahar ormanı. Her bölümde robotlar toplanır, kapı açılır, konvoy içinden geçer.
// Yerler alanın eni ve boyu 1 sayılarak yazılır; r ile biten ölçüler robotun yarıçapıdır. Alanın ortası hep boştur: robot oradan başlar.
import { Game } from './games.js';
import { T, fill } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), KEY = 'konvoy-yolculuk';
export const near = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, k = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a.x + dx * k - p.x, a.y + dy * k - p.y); };
// sky: 0 sabah, 1 gün batımı, 2 mavi saat, 3 kutup ışığı. fences: çit parçaları. balls: iki yer arasında yuvarlanan kartopu, s: bir gidişin saniyesi. ice: buz, yarıçapı r ile. holes: kar evleri, birinden giren ötekinden çıkar. plow: kar küreyen aracın yolu, s: bir turun saniyesi.
const L = (sky, goal, v0, more = {}) => ({ sky, goal, v0, dv: .004, top: v0 + .07, turn: 5, crash: true, crates: [], fences: [], balls: [], ice: [], holes: [], sand: [], cacti: [], walls: [], rolls: [], spin: [], ...more });
// Çöl bölümleri. sand: kayan kum, robotu yavaşlatır. cacti: kaktüsler. walls: kumdan çıkıp batan duvarlar, son iki sayı bir turun saniyesi ve başlangıcı. wind: rüzgâr, s saniyede bir eser. herd: deve kervanı, n deve. key: kapı ancak anahtarla açılır.
const C = (sky, goal, v0, more) => L(sky, goal, v0, { dune: true, ...more });
// Orman bölümleri. cacti: mantarlar. sand: yaprak yığınları. river: dere, v yeri, gaps köprülerin yeri ya da raft gezen sal. spin: dönen kütük, kolunun boyu r ile, bir turun saniyesi. rolls: tepeden inen balkabakları: yeri, bir inişin saniyesi, başlangıcı. nuts: düşen palamutlar, n tane, s saniyede bir. herd: kirpi ailesi.
const G = (sky, goal, v0, more) => L(sky, goal, v0, { grove: true, ...more });
export const TRIP = [
  L(0, 8, .25),
  L(0, 10, .26, { crates: [[.25, .32], [.75, .68], [.75, .32]] }),
  L(0, 11, .27, { fences: [[.28, .3, .28, .7], [.72, .3, .72, .7]] }),
  L(1, 10, .27, { balls: [{ a: [.12, .27], b: [.88, .27], s: 4.2 }] }),
  L(1, 11, .27, { balls: [{ a: [.2, .16], b: [.2, .86], s: 4.6 }, { a: [.8, .86], b: [.8, .16], s: 4.6 }] }),
  L(1, 12, .28, { fences: [[.02, .46, .3, .46], [.7, .46, .98, .46]], balls: [{ a: [.14, .24], b: [.86, .24], s: 5.4 }] }),
  L(2, 12, .29, { ice: [[.25, .42, 5.2], [.76, .6, 5.2]], crates: [[.25, .42], [.76, .6]] }),
  L(2, 12, .29, { holes: [[.14, .3], [.86, .62]], fences: [[.5, .74, .5, .98], [.36, .32, .64, .32]] }),
  L(2, 14, .3, { ice: [[.5, .24, 4.4], [.24, .66, 4.6]], holes: [[.13, .26], [.87, .6]], balls: [{ a: [.7, .18], b: [.7, .84], s: 3.8 }] }),
  L(3, 14, .3, { plow: { path: [[.2, .24], [.8, .24], [.8, .78], [.2, .78]], s: 11 }, fences: [[.36, .5, .36, .64], [.64, .36, .64, .5]] }),
  L(3, 14, .3, { plow: { path: [[.84, .22], [.16, .22], [.16, .8], [.84, .8]], s: 12 }, holes: [[.34, .42], [.66, .62]], crates: [[.66, .36]] }),
  L(3, 20, .3, { balls: [{ a: [.12, .2], b: [.88, .2], s: 4.6 }, { a: [.88, .8], b: [.12, .8], s: 4.6 }], ice: [[.5, .5, 4.6]], crates: [[.2, .5], [.8, .5]] }),
  C(4, 10, .27, { cacti: [[.22, .32], [.8, .34], [.24, .76], [.76, .76]] }),
  C(4, 11, .28, { sand: [[.24, .42, 5], [.77, .6, 5]], cacti: [[.24, .42], [.77, .6]] }),
  C(4, 12, .28, { balls: [{ a: [.1, .3], b: [.9, .3], s: 4.6 }, { a: [.9, .76], b: [.1, .76], s: 5.4 }] }),
  C(5, 12, .28, { wind: { s: 6.5 }, cacti: [[.28, .34], [.74, .7]] }),
  C(5, 12, .28, { walls: [[.28, .3, .28, .7, 7, 0], [.72, .3, .72, .7, 7, .5]] }),
  C(5, 13, .29, { wind: { s: 6.5 }, fences: [[.3, .34, .3, .56], [.7, .5, .7, .74]], sand: [[.14, .74, 4.4], [.86, .3, 4.4]] }),
  C(6, 13, .29, { holes: [[.14, .3], [.86, .64]], cacti: [[.34, .74], [.3, .36], [.68, .72]] }),
  C(6, 13, .29, { herd: { path: [[.13, .2], [.87, .2], [.87, .85], [.13, .85]], s: 27, n: 3 } }),
  C(6, 14, .3, { walls: [[.12, .5, .34, .5, 7, .2], [.66, .5, .88, .5, 7, .7]], balls: [{ a: [.12, .26], b: [.88, .26], s: 4.6 }] }),
  C(7, 12, .3, { key: true, cacti: [[.22, .34], [.76, .4], [.28, .78]], sand: [[.76, .76, 4.6]] }),
  C(7, 14, .3, { wind: { s: 7 }, herd: { path: [[.82, .24], [.18, .24], [.18, .8], [.82, .8]], s: 23, n: 2 }, holes: [[.33, .42], [.68, .52]] }),
  C(7, 20, .3, { key: true, walls: [[.24, .36, .24, .66, 7, 0], [.76, .36, .76, .66, 7, .5]], herd: { path: [[.14, .22], [.86, .22], [.86, .82], [.14, .82]], s: 27, n: 2 } }),
  G(8, 11, .28, { cacti: [[.24, .34], [.77, .7], [.3, .78]], sand: [[.78, .36, 4.6], [.2, .58, 4.4]] }),
  G(8, 12, .28, { river: { v: .3, gaps: [.24, .78] } }),
  G(8, 13, .28, { spin: [[.24, .52, 4.8, 9], [.77, .52, 4.8, -9]] }),
  G(9, 13, .29, { rolls: [[.2, 5.2, 0], [.82, 5.2, .5]] }),
  G(9, 14, .29, { nuts: { s: 3.6, n: 3 } }),
  G(9, 14, .29, { river: { v: .72, gaps: [.2, .8] }, rolls: [[.5, 6, .3]] }),
  G(10, 14, .29, { holes: [[.14, .3], [.86, .64]], spin: [[.28, .74, 4.2, 8]], cacti: [[.72, .36]] }),
  G(10, 14, .29, { river: { v: .3, raft: { a: .2, b: .8, s: 5.5 } } }),
  G(10, 15, .3, { herd: { path: [[.13, .2], [.87, .2], [.87, .85], [.13, .85]], s: 28, n: 4 }, sand: [[.3, .5, 4.2], [.72, .6, 4.2]] }),
  G(11, 14, .3, { key: true, nuts: { s: 3.6, n: 3 }, cacti: [[.2, .36], [.8, .7]] }),
  G(11, 16, .3, { rolls: [[.17, 5, 0], [.83, 5, .5]], spin: [[.5, .84, 3.6, 8]] }),
  G(11, 22, .3, { key: true, river: { v: .3, gaps: [.2, .5, .8] }, spin: [[.22, .68, 4, 10], [.79, .68, 4, -10]] }),
];
export const PAGE = 12;   // bir dünyadaki bölüm sayısı
export const TRIP_STARS = [80, 300, 600];
// Kapı, geniş ekranda yazının sağında durur.
export const gateU = P => P.w > P.h ? .66 : .5;
export const BALL = 2, PLOW = 2.1, HUT = 2.6, GATE = 4.6, CACTUS = 1.15, CAMEL = 1.9, BLOWS = 2.4, RIVER = 1.5, BRIDGE = 2.8, RAFT = 3.1, NUT = 1.7;   // yarıçaplar, r ile
// Ulaşılan her bölümün başındaki puan. Yalnızca bu cihazda durur.
export const tripLoad = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(a) && a[0] === 0 && a.length <= TRIP.length && a.every(n => Number.isInteger(n) && n >= 0)) return a; } catch { /* kayıt yok ya da bozuk */ } return [0]; };
const keep = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* depo kapalı, yolculuk yine oynanır */ } };
const word = (n, v) => fill(T.tripWords[n], v), hint = n => n < PAGE ? T.tripWords[n + 1] : n < PAGE * 2 ? T.duneWords[n - PAGE] : T.groveWords[n - PAGE * 2];
// Yol boyunca yürüyen: d, yolun başından uzaklık. Kapalı bir yoldur, sonu başına bağlanır.
const walk = (p, d) => { const legs = p.map((a, i) => D(a, p[(i + 1) % p.length])), all = legs.reduce((a, b) => a + b); d = (d % all + all) % all; let i = 0; while (i < legs.length - 1 && d > legs[i]) d -= legs[i++]; const a = p[i], b = p[(i + 1) % p.length], k = d / legs[i]; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, a: Math.atan2(b.y - a.y, b.x - a.x), all }; };
// Duvarın yüksekliği, 0-1. Çıkmadan bir saniyeden uzun süre önce ucu görünür (.12).
export const wallUp = (w, clock) => { const s = w[4], t = (clock / s + w[5]) % 1 * s, up = s * .55, k = t => Math.min(1, Math.max(0, t)); return t < .5 && clock > s * .5 ? 1 - k(t / .5) : t < up - 1.3 ? 0 : t < up ? .12 : .12 + .88 * k((t - up) / .35); };
// Rüzgâr: x yönü, k gücü (0-1), soon: birazdan esecek.
export const gust = (w, clock) => { const n = Math.floor(clock / w.s), t = clock % w.s, a = w.s - BLOWS, k = t < a ? 0 : Math.sin((t - a) / BLOWS * Math.PI); return { x: n % 2 ? -1 : 1, k, soon: t > a - 1.2 && t <= a }; };
// Dönen kütüğün açısı ve düşen palamutun anı: 0-1 arası gölgesi büyür, 1'de yere vurur, sonra yerde durur.
export const spinAt = (q, clock) => clock / q[3] * TAU + .6, FALL = 1.5;
export const nutAt = (R, i, clock) => { const t = clock / R.s + i / R.n, n = Math.floor(t); return { n, k: (t - n) * R.s / FALL }; };

Object.assign(Game.prototype, {
  tripDeal(n) {
    const S = this.snake_, R = TRIP[n]; Object.assign(S, { trip: R, n, got: 0, run: 0, end: 0, open: 0, cars: [], food: [], star: null, gift: null, shield: false, herd: [], key: null, hasKey: false, fresh: 0, clock: 0, warp: 0, balls: [...R.balls, ...R.rolls].map(() => ({ x: 0, y: 0, a: 0 })), nuts: R.nuts ? Array.from({ length: R.nuts.n }, () => ({ n: -1, u: -1, v: -1, k: 0 })) : [], plow: null, crates: R.crates.map(([u, v]) => ({ u, v, age: 9 })) });
    const P = this.snakePlace(); this.tripMove(0, P); this.snakeStart(P); this.snakeFood(); this.snakeFood();
  },
  tripGate(P) { return { x: P.x + P.w * gateU(P), y: P.y + P.r * 2 }; },
  tripSpots(P) { const S = this.snake_; return S.key ? [this.snakeAt(S.key, P)] : S.open ? [{ ...this.tripGate(P), y: P.y + P.r * 5 }] : S.food.map(f => this.snakeAt(f, P)); },
  // Kartopları ve kar küreyen araç. Kartopu dönüş yerinde yavaşlar, çocuk ne zaman döneceğini görür.
  tripMove(dt, P) {
    const S = this.snake_, R = S.trip, at = ([u, v]) => this.snakeAt({ u, v }, P); S.clock += dt;
    R.balls.forEach((b, i) => { const k = .5 - .5 * Math.cos(S.clock / b.s * Math.PI), a = at(b.a), c = at(b.b), q = S.balls[i], x = a.x + (c.x - a.x) * k, y = a.y + (c.y - a.y) * k; q.a += dt ? Math.hypot(x - q.x, y - q.y) / (P.r * BALL) * Math.sign(Math.sin(S.clock / b.s * Math.PI)) : 0; q.dx = c.x - a.x; q.dy = c.y - a.y; q.x = x; q.y = y; });
    R.rolls.forEach(([u, s, o], i) => { const q = S.balls[R.balls.length + i], t = (S.clock / s + o) % 1 * 1.3 - .15, c = at([u, t]); q.a += dt && c.y > q.y ? (c.y - q.y) / (P.r * BALL) : 0; Object.assign(q, { x: c.x, y: c.y, dx: 0, dy: 1, roll: t }); });
    // Palamutların yarısı robotun önüne, yarısı rastgele bir yere düşer; gölge önceden haber verir.
    S.nuts.forEach((q, i) => { const { n, k } = nutAt(R.nuts, i, S.clock); q.k = k; if (n === q.n) return; q.n = n; const h = S.head, lead = h && i % 2 ? { x: h.x + Math.cos(S.ang) * S.v * 1.2, y: h.y + Math.sin(S.ang) * S.v * 1.2 } : null, c = (a, b) => Math.min(b, Math.max(a, Math.random() * (b - a) + a)); q.u = lead ? Math.min(.94, Math.max(.06, (lead.x - P.x) / P.w)) : c(.08, .92); q.v = lead ? Math.min(.92, Math.max(.1, (lead.y - P.y) / P.h)) : c(.14, P.low - .1); });
    if (R.river?.raft) { const f = R.river.raft, k = .5 - .5 * Math.cos(S.clock / f.s * Math.PI); S.raft = f.a + (f.b - f.a) * k; }
    if (R.plow) { const p = R.plow.path.map(at); S.plow = walk(p, S.clock / R.plow.s * walk(p, 0).all); }
    if (R.herd) { const p = R.herd.path.map(at), all = walk(p, 0).all; S.herd = Array.from({ length: R.herd.n }, (_, i) => walk(p, S.clock / R.herd.s * all - i * P.r * (R.grove ? 5 : 7.4))); }
  },
  // Bir yerin engellere uzaklığı: yeni robot ve eşya sıkışık yere konmaz.
  tripRoom(p, P) { const R = this.snake_.trip, at = (u, v) => this.snakeAt({ u, v }, P); return Math.min(1e9, D(p, this.tripGate(P)) - P.r * 3, ...R.fences.map(f => near(p, at(f[0], f[1]), at(f[2], f[3]))), ...R.walls.map(f => near(p, at(f[0], f[1]), at(f[2], f[3]))), ...R.cacti.map(c => D(p, at(...c)) - P.r * CACTUS), ...R.holes.map(h => D(p, at(...h)) - P.r * HUT), ...R.spin.map(q => D(p, at(q[0], q[1])) - P.r * 1.5), R.river ? Math.abs(p.y - at(0, R.river.v).y) - P.r * (RIVER + .6) : 1e9); },
  // Derenin üstünde miyiz: köprüde ya da saldaysa hayır.
  tripWet(p, P) { const S = this.snake_, q = S.trip?.river; if (!q || Math.abs(p.y - this.snakeAt({ u: 0, v: q.v }, P).y) > P.r * RIVER) return false; return q.raft ? Math.abs(p.x - this.snakeAt({ u: S.raft, v: 0 }, P).x) > P.r * RAFT : q.gaps.every(u => Math.abs(p.x - this.snakeAt({ u, v: 0 }, P).x) > P.r * BRIDGE); },
  tripIcy(p, P) { return !!this.snake_.trip?.ice.some(([u, v, r]) => { const q = this.snakeAt({ u, v }, P); return D(p, q) < r * P.r; }); },
  tripSandy(p, P) { return !!this.snake_.trip?.sand.some(([u, v, r]) => D(p, this.snakeAt({ u, v }, P)) < r * P.r); },
  tripWind() { const S = this.snake_, w = S.trip?.wind; return w ? gust(w, S.clock) : null; },
  // Robot bir şeye çarptıysa nedeni (kartopu ya da çalı 6, araç 7, çit 8, kaktüs 9, deve 10, duvar 11, dere 12, dönen kütük 13, palamut 14), yoksa 0. Çarpma alanı görünenden biraz küçüktür.
  tripHit(P, h) {
    const S = this.snake_, R = S.trip, at = (u, v) => this.snakeAt({ u, v }, P); if (this.tripWet(h, P)) return 12; if (S.nuts.some(q => q.k > 1 && q.k < 1.18 && D(at(q.u, q.v), h) < P.r * NUT)) return 14;
    if (R.spin.some(q => { const c = at(q[0], q[1]), a = spinAt(q, S.clock), x = Math.cos(a) * q[2] * P.r, y = Math.sin(a) * q[2] * P.r; return D(c, h) < P.r * 1.6 || near(h, { x: c.x - x, y: c.y - y }, { x: c.x + x, y: c.y + y }) < P.r * 1.1; })) return 13;
    if (S.balls.some(b => D(b, h) < P.r * (BALL + .5))) return 6; if (S.plow && D(S.plow, h) < P.r * (PLOW + .5)) return 7; if (R.cacti.some(c => D(at(...c), h) < P.r * (CACTUS + .6))) return 9; if (S.herd.some(c => D(c, h) < P.r * (CAMEL + .5))) return 10; if (R.walls.some(w => wallUp(w, S.clock) > .5 && near(h, at(w[0], w[1]), at(w[2], w[3])) < P.r * 1.05)) return 11; return R.fences.some(f => near(h, at(f[0], f[1]), at(f[2], f[3])) < P.r * .8) ? 8 : 0;
  },
  // Kalkan çarpmayı bir kez siler, robot alanın ortasına döner.
  tripSaved() { const S = this.snake_, P = this.snakePlace(), c = this.snakeAt({ u: .5, v: Math.min(.5, P.low * .8) }, P), e = this.snakeSee(S.head); S.shield = false; S.safe = 2; S.ang = Math.atan2(c.y - S.head.y, c.x - S.head.x); S.aim = null; this.burst(e.x, e.y, '#7be8ff', 20); this.say('pop', .6); this.shake = .15; },
  // Bölüm seçimi: ulaşılan bölümler yuvarlak tabelalarda durur. Kamerada parmak bir saniye bekletilir.
  tripSigns() { const { U, W, H } = this, tall = H > W, cols = tall ? 4 : 6, rows = PAGE / cols, from = (this.snake_.page || 0) * PAGE, dx = tall ? U * .225 : Math.min(W * .112, U * .22), dy = U * .25, y0 = tall ? H * .36 : H * .47; const x0 = W * (tall ? .5 : .44), b = Array.from({ length: PAGE }, (_, i) => ({ i: from + i, x: x0 + (i % cols - (cols - 1) / 2) * dx, y: y0 + (i / cols | 0) * dy, r: U * .088, rows })); return [...b, { i: -1, r: U * .075, ...(tall ? { x: x0, y: y0 + rows * dy } : { x: x0 - (cols + 1) / 2 * dx, y: y0 + dy / 2 }) }]; },
  tripPick(dt, hands) {
    const S = this.snake_, on = hands.filter(h => !h.lost).flatMap(h => this.tripSigns().filter(b => b.i < S.reach.length && D(b, h.l[8]) < b.r * 1.15))[0]; if (!on) { S.pick = null; S.hold = 0; return; }
    if (S.pick !== on.i) { S.pick = on.i; S.hold = 0; } S.hold += dt; if (S.hold < (this.touch ? .05 : 1)) return; if (on.i < 0) { if (S.hold < 90) { S.hold = 99; S.page = ((S.page || 0) + 1) % (TRIP.length / PAGE); this.say('whoosh', .6); } return; } { this.score = S.reach[on.i]; this.burst(on.x, on.y, '#ffcb2e', 18); this.say('go'); this.tripDeal(on.i); }
  },
  // true: bu karede robot yürümez.
  tripStep(dt, hands, P) {
    const S = this.snake_, R = S.trip; if (S.phase === 'harita') { this.tripPick(dt, hands); return true; } this.tripMove(dt, P);
    if (S.end) { if (S.end > 2.1) { if (S.n + 1 >= TRIP.length) this.finish(); else this.tripDeal(S.n + 1); } else S.end += dt; return true; }
    if (S.phase !== 'yuru') return false; if (S.v > this.U * .05) S.safe = Math.max(0, S.safe - dt); const h = S.head;
    if (S.open) { S.open += dt; if (D(h, this.tripGate(P)) < P.r * GATE) { this.tripDone(); return true; } }
    const hut = R.holes.findIndex(q => D(h, this.snakeAt({ u: q[0], v: q[1] }, P)) < P.r * HUT); if (S.warp && R.holes.every(q => D(h, this.snakeAt({ u: q[0], v: q[1] }, P)) > P.r * (HUT + 1))) S.warp = 0;
    if (hut >= 0 && !S.warp) { const a = R.holes[hut], b = R.holes[1 - hut], A = this.snakeAt({ u: a[0], v: a[1] }, P), B = this.snakeAt({ u: b[0], v: b[1] }, P); S.trail.unshift({ ...h }); S.trail.unshift({ ...A, hop: true }); S.trail.unshift({ ...B }); S.head = { x: B.x, y: B.y + P.r * (HUT + .4) }; S.ang = Math.PI / 2; S.warp = 1; if (!hands.some(q => !q.lost)) S.aim = null; const e = this.snakeSee(S.head); this.burst(e.x, e.y, '#dff6ff', 14); this.say('whoosh'); }
    if (S.key) { const p = this.snakeAt(S.key, P); if (D(p, S.head) < P.r * 2.6) { const e = this.snakeSee(p); S.key = null; S.hasKey = true; this.burst(e.x, e.y, '#ffcb2e', 20); this.say('catch'); this.tripFull(); return false; } }
    if (S.gift) { S.gift.left -= dt; const p = this.snakeAt(S.gift, P); if (D(p, S.head) < P.r * 2.6) { const e = this.snakeSee(p); S.gift = null; S.shield = true; this.burst(e.x, e.y, '#7be8ff', 16); this.say('catch', .8); } else if (S.gift.left <= 0) S.gift = null; } return false;
  },
  tripFull() { const S = this.snake_; if (S.trip.key && !S.hasKey) { S.food = []; S.star = S.gift = null; S.key = this.snakeFree(); this.say('catch', .6); return; } S.open = .001; S.food = []; S.star = S.gift = null; this.confetti(); this.say('level'); },
  tripDone() {
    const S = this.snake_, { W, H } = this; S.end = .001; S.v = 0; S.aim = null; this.gain(this.lives * 2, W / 2, H * .45); this.confetti(); this.say('star'); this.lives = Math.min(3, this.lives + 1);
    const next = S.n + 1; if (next < TRIP.length) { S.reach[next] = Math.max(S.reach[next] || 0, this.score); keep(S.reach); }
  },
  tripWord() {
    const S = this.snake_, n = S.n + 1, v = { n, a: S.got, b: S.trip.goal }; if (S.phase === 'harita') return word(18); if (S.end) return S.n + 1 >= TRIP.length ? word(19) : S.n + 1 === PAGE ? T.duneWords[17] : S.n + 1 === PAGE * 2 ? T.groveWords[18] : word(13, v); if (S.phase === 'carpti' && S.trip.grove && S.why > 5) return S.why === 8 ? word(17) : T.groveWords[{ 6: 13, 9: 12, 10: 14, 12: 15, 13: 16, 14: 17 }[S.why]]; if (S.phase === 'carpti') return S.why > 8 || S.trip.dune && S.why === 6 ? T.duneWords[{ 6: 13, 9: 12, 10: 14, 11: 15 }[S.why]] : S.why > 5 ? word(S.why + 9) : T.snakeWords[S.why];
    if (S.key) return T.duneWords[16]; if (S.open) return word(14); if (S.shield && S.got < S.trip.goal && S.happy > 2 && S.clock % 9 < 3) return word(20); return S.fresh < 3.2 || !S.go ? `${word(0, v)}: ${hint(S.n)}` : word(21, v);
  },
  // Bölüm tabelaları sahnenin üstüne çizilir.
  tripMap(x) {
    const S = this.snake_, { U, W, H } = this; x.save(); x.fillStyle = '#0b1a3aa8'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; const all = this.tripSigns(), sky = ['#3aa7ff', '#ff8a3c', '#4a6bff', '#22c69a', '#f2a531', '#e2702c', '#c2477f', '#4b4fc4', '#d9772b', '#c8452f', '#a8562a', '#5a4a9c'];
    for (const b of all) { if (b.i < 0) { this.tripTurn(x, b); continue; } const ok = b.i < S.reach.length, last = b.i === S.reach.length - 1, r = b.r * (last ? 1 + .05 * Math.sin(this.clock * 5) : 1); x.globalAlpha = ok ? 1 : .55; x.beginPath(); x.arc(b.x, b.y + r * .1, r, 0, TAU); x.fillStyle = '#00000050'; x.fill(); x.beginPath(); x.arc(b.x, b.y, r, 0, TAU); x.fillStyle = ok ? sky[TRIP[b.i].sky] : '#5b6785'; x.fill(); x.strokeStyle = last ? '#ffcb2e' : '#fff'; x.lineWidth = r * .12; x.stroke(); x.fillStyle = '#fff'; x.font = `800 ${r * .95}px Baloo, Poppins, system-ui, sans-serif`; x.fillText(b.i + 1, b.x, b.y + r * .06); if (!ok) { x.globalAlpha = .9; x.beginPath(); x.roundRect(b.x + r * .35, b.y + r * .42, r * .5, r * .4, r * .08); x.fillStyle = '#ffcb2e'; x.fill(); x.beginPath(); x.arc(b.x + r * .6, b.y + r * .42, r * .16, Math.PI, 0); x.strokeStyle = '#ffcb2e'; x.lineWidth = r * .08; x.stroke(); } if (S.pick === b.i && S.hold) { x.globalAlpha = 1; x.beginPath(); x.arc(b.x, b.y, r * 1.18, -Math.PI / 2, -Math.PI / 2 + Math.min(1, S.hold) * TAU); x.strokeStyle = '#ffcb2e'; x.lineWidth = r * .16; x.stroke(); } }
    x.restore();
  },
  // Sıradaki dünyanın tabelası: kar tanesi, güneş ya da yaprak.
  tripTurn(x, b) {
    const S = this.snake_, r = b.r, to = ((S.page || 0) + 1) % (TRIP.length / PAGE), snow = !to; x.beginPath(); x.roundRect(b.x - r, b.y - r, r * 2, r * 2, r * .5); x.fillStyle = ['#3aa7ff', '#f2a531', '#d2552b'][to]; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .13; x.stroke(); x.save(); x.translate(b.x, b.y); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = r * .15;
    if (to === 2) { x.rotate(.5); x.beginPath(); x.moveTo(0, -r * .7); for (const [X, Y] of [[.2, -.38], [.46, -.42], [.36, -.14], [.56, .06], [.3, .18], [.28, .38], [0, .34], [-.28, .38], [-.3, .18], [-.56, .06], [-.36, -.14], [-.46, -.42], [-.2, -.38]]) x.lineTo(X * r, Y * r); x.closePath(); x.fill(); x.beginPath(); x.moveTo(0, r * .3); x.lineTo(0, r * .72); x.stroke(); }
    else { if (!snow) { x.beginPath(); x.arc(0, 0, r * .33, 0, TAU); x.fill(); } for (let i = 0; i < (snow ? 6 : 8); i++) { x.rotate(TAU / (snow ? 6 : 8)); x.beginPath(); x.moveTo(0, snow ? 0 : -r * .5); x.lineTo(0, -r * .7); if (snow) { x.moveTo(-r * .18, -r * .62); x.lineTo(0, -r * .44); x.lineTo(r * .18, -r * .62); } x.stroke(); } } x.restore();
    if (S.pick === -1 && S.hold && S.hold < 90) { x.beginPath(); x.arc(b.x, b.y, r * 1.4, -Math.PI / 2, -Math.PI / 2 + Math.min(1, S.hold) * TAU); x.strokeStyle = '#ffcb2e'; x.lineWidth = r * .16; x.stroke(); }
  },
  // Üç boyutlu sahne açılamayan cihazda engellerin düz çizimi.
  tripFlat(x, P) {
    const S = this.snake_, R = S.trip, { r } = P, at = (u, v) => this.snakeAt({ u, v }, P), disc = (p, k, f, s = INK, w = r * .2) => { x.beginPath(); x.arc(p.x, p.y, k, 0, TAU); x.fillStyle = f; x.fill(); if (s) { x.strokeStyle = s; x.lineWidth = w; x.stroke(); } };
    if (R.river) { const y = at(0, R.river.v).y; x.fillStyle = '#3f9fd8'; x.fillRect(P.x, y - r * RIVER, P.w, r * RIVER * 2); x.fillStyle = '#b9793b'; for (const [u, k] of R.river.raft ? [[S.raft, RAFT]] : R.river.gaps.map(u => [u, BRIDGE])) x.fillRect(at(u, 0).x - r * k, y - r * (RIVER + .3), r * k * 2, r * (RIVER + .3) * 2); } for (const q of R.spin) { const c = at(q[0], q[1]), a = spinAt(q, S.clock), X = Math.cos(a) * q[2] * r, Y = Math.sin(a) * q[2] * r; x.lineCap = 'round'; x.beginPath(); x.moveTo(c.x - X, c.y - Y); x.lineTo(c.x + X, c.y + Y); x.strokeStyle = '#8a5527'; x.lineWidth = r * 1.3; x.stroke(); disc(c, r, '#c98b4a'); } for (const q of S.nuts) if (q.k < 1.6) disc(at(q.u, q.v), r * NUT * Math.min(1, .3 + q.k * .7), q.k < 1 ? '#00000045' : '#a8642e', null);
    for (const [u, v, k] of R.ice) disc(at(u, v), k * r, '#a5e4ffd0', '#fff'); for (const f of R.fences) { const a = at(f[0], f[1]), b = at(f[2], f[3]); for (const [c, w] of [[INK, r * 1.1], ['#b9793b', r * .7]]) { x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.strokeStyle = c; x.lineWidth = w; x.stroke(); } }
    for (const [u, v, k] of R.sand) disc(at(u, v), k * r, '#c98b45d0', '#f0c98a'); for (const c of R.cacti) disc(at(...c), r * CACTUS, '#3c9a4c'); for (const c of S.herd) disc(c, r * CAMEL, '#c9965a');
    for (const w of R.walls) { const k = wallUp(w, S.clock), a = at(w[0], w[1]), b = at(w[2], w[3]); x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.strokeStyle = k > .5 ? '#b5723a' : '#b5723a50'; x.lineWidth = r * 1.5; x.stroke(); } if (S.key) disc(at(S.key.u, S.key.v), r * 1.3, '#ffcb2e');
    for (const h of R.holes) { const p = at(...h); disc(p, r * HUT, '#f3fbff'); disc({ x: p.x, y: p.y + r * 1.2 }, r, '#1b3a66'); } const g = this.tripGate(P); x.beginPath(); x.roundRect(g.x - r * 3, g.y - r * 2, r * 6, r * 2.6, r); x.fillStyle = S.open ? '#3ed38a' : '#8a93a8'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .25; x.stroke();
    if (S.gift) disc(at(S.gift.u, S.gift.v), r * 1.5, '#7be8ff90', '#fff'); for (const b of S.balls) { disc(b, r * BALL, '#fff'); disc({ x: b.x + Math.cos(b.a) * r, y: b.y + Math.sin(b.a) * r * .5 }, r * .3, '#cfe2f5', null); } if (S.plow) { x.save(); x.translate(S.plow.x, S.plow.y); x.rotate(S.plow.a); x.beginPath(); x.roundRect(-r * 2, -r * 1.3, r * 3.6, r * 2.6, r * .5); x.fillStyle = '#ff8a1c'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .25; x.stroke(); x.fillStyle = '#ffd21f'; x.fillRect(r * 1.6, -r * 1.7, r * .6, r * 3.4); x.restore(); }
    if (S.shield) { const e = S.head; x.beginPath(); x.arc(e.x, e.y - r * .4, r * 2.3, 0, TAU); x.strokeStyle = '#7be8ff'; x.lineWidth = r * .3; x.stroke(); }
  },
});
