// Robot Konvoyu'nun yolculuğu: günün dört vaktinde on iki bölüm. Her bölümde robotlar toplanır, kapı açılır, konvoy içinden geçer.
// Yerler alanın eni ve boyu 1 sayılarak yazılır; r ile biten ölçüler robotun yarıçapıdır. Alanın ortası hep boştur: robot oradan başlar.
import { Game } from './games.js';
import { T, fill } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), KEY = 'konvoy-yolculuk';
export const near = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, k = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a.x + dx * k - p.x, a.y + dy * k - p.y); };
// sky: 0 sabah, 1 gün batımı, 2 mavi saat, 3 kutup ışığı. fences: çit parçaları. balls: iki yer arasında yuvarlanan kartopu, s: bir gidişin saniyesi. ice: buz, yarıçapı r ile. holes: kar evleri, birinden giren ötekinden çıkar. plow: kar küreyen aracın yolu, s: bir turun saniyesi.
const L = (sky, goal, v0, more = {}) => ({ sky, goal, v0, dv: .004, top: v0 + .07, turn: 5, crash: true, crates: [], fences: [], balls: [], ice: [], holes: [], ...more });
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
];
export const TRIP_STARS = [40, 110, 190];
// Kapı, geniş ekranda yazının sağında durur.
export const gateU = P => P.w > P.h ? .66 : .5;
export const BALL = 2, PLOW = 2.1, HUT = 2.6, GATE = 4.6;   // yarıçaplar, r ile
// Ulaşılan her bölümün başındaki puan. Yalnızca bu cihazda durur.
export const tripLoad = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(a) && a[0] === 0 && a.length <= TRIP.length && a.every(n => Number.isInteger(n) && n >= 0)) return a; } catch { /* kayıt yok ya da bozuk */ } return [0]; };
const keep = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* depo kapalı, yolculuk yine oynanır */ } };
const word = (n, v) => fill(T.tripWords[n], v);

Object.assign(Game.prototype, {
  tripDeal(n) {
    const S = this.snake_, R = TRIP[n]; Object.assign(S, { trip: R, n, got: 0, run: 0, end: 0, open: 0, cars: [], food: [], star: null, gift: null, shield: false, fresh: 0, clock: 0, warp: 0, balls: R.balls.map(() => ({ x: 0, y: 0, a: 0 })), plow: null, crates: R.crates.map(([u, v]) => ({ u, v, age: 9 })) });
    const P = this.snakePlace(); this.tripMove(0, P); this.snakeStart(P); this.snakeFood(); this.snakeFood();
  },
  tripGate(P) { return { x: P.x + P.w * gateU(P), y: P.y + P.r * 2 }; },
  tripSpots(P) { const S = this.snake_; return S.open ? [{ ...this.tripGate(P), y: P.y + P.r * 5 }] : S.food.map(f => this.snakeAt(f, P)); },
  // Kartopları ve kar küreyen araç. Kartopu dönüş yerinde yavaşlar, çocuk ne zaman döneceğini görür.
  tripMove(dt, P) {
    const S = this.snake_, R = S.trip, at = ([u, v]) => this.snakeAt({ u, v }, P); S.clock += dt;
    R.balls.forEach((b, i) => { const k = .5 - .5 * Math.cos(S.clock / b.s * Math.PI), a = at(b.a), c = at(b.b), q = S.balls[i], x = a.x + (c.x - a.x) * k, y = a.y + (c.y - a.y) * k; q.a += dt ? Math.hypot(x - q.x, y - q.y) / (P.r * BALL) * Math.sign(Math.sin(S.clock / b.s * Math.PI)) : 0; q.dx = c.x - a.x; q.dy = c.y - a.y; q.x = x; q.y = y; });
    if (R.plow) { const p = R.plow.path.map(at), legs = p.map((a, i) => D(a, p[(i + 1) % p.length])); let d = S.clock / R.plow.s % 1 * legs.reduce((a, b) => a + b), i = 0; while (d > legs[i]) d -= legs[i++]; const a = p[i], b = p[(i + 1) % p.length], k = d / legs[i]; S.plow = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, a: Math.atan2(b.y - a.y, b.x - a.x) }; }
  },
  // Bir yerin engellere uzaklığı: yeni robot ve eşya sıkışık yere konmaz.
  tripRoom(p, P) { const R = this.snake_.trip, at = (u, v) => this.snakeAt({ u, v }, P); return Math.min(1e9, D(p, this.tripGate(P)) - P.r * 3, ...R.fences.map(f => near(p, at(f[0], f[1]), at(f[2], f[3]))), ...R.holes.map(h => D(p, at(...h)) - P.r * HUT)); },
  tripIcy(p, P) { return !!this.snake_.trip?.ice.some(([u, v, r]) => { const q = this.snakeAt({ u, v }, P); return D(p, q) < r * P.r; }); },
  // Robot bir şeye çarptıysa nedeni (kartopu 6, araç 7, çit 8), yoksa 0. Çarpma alanı görünenden biraz küçüktür.
  tripHit(P, h) {
    const S = this.snake_, R = S.trip, at = (u, v) => this.snakeAt({ u, v }, P); if (S.balls.some(b => D(b, h) < P.r * (BALL + .5))) return 6; if (S.plow && D(S.plow, h) < P.r * (PLOW + .5)) return 7; return R.fences.some(f => near(h, at(f[0], f[1]), at(f[2], f[3])) < P.r * .8) ? 8 : 0;
  },
  // Kalkan çarpmayı bir kez siler, robot alanın ortasına döner.
  tripSaved() { const S = this.snake_, P = this.snakePlace(), c = this.snakeAt({ u: .5, v: Math.min(.5, P.low * .8) }, P), e = this.snakeSee(S.head); S.shield = false; S.safe = 2; S.ang = Math.atan2(c.y - S.head.y, c.x - S.head.x); S.aim = null; this.burst(e.x, e.y, '#7be8ff', 20); this.say('pop', .6); this.shake = .15; },
  // Bölüm seçimi: ulaşılan bölümler yuvarlak tabelalarda durur. Kamerada parmak bir saniye bekletilir.
  tripSigns() { const { U, W, H } = this, tall = H > W, cols = tall ? 4 : 6, rows = TRIP.length / cols, dx = tall ? U * .225 : Math.min(W * .112, U * .22), dy = U * .25, y0 = tall ? H * .36 : H * .47; return TRIP.map((_, i) => ({ i, x: W * (tall ? .5 : .44) + (i % cols - (cols - 1) / 2) * dx, y: y0 + (i / cols | 0) * dy, r: U * .088, rows })); },
  tripPick(dt, hands) {
    const S = this.snake_, on = hands.filter(h => !h.lost).flatMap(h => this.tripSigns().filter(b => b.i < S.reach.length && D(b, h.l[8]) < b.r * 1.15))[0]; if (!on) { S.pick = null; S.hold = 0; return; }
    if (S.pick !== on.i) { S.pick = on.i; S.hold = 0; } S.hold += dt; if (this.touch ? S.hold > .05 : S.hold > 1) { this.score = S.reach[on.i]; this.burst(on.x, on.y, '#ffcb2e', 18); this.say('go'); this.tripDeal(on.i); }
  },
  // true: bu karede robot yürümez.
  tripStep(dt, hands, P) {
    const S = this.snake_, R = S.trip; if (S.phase === 'harita') { this.tripPick(dt, hands); return true; } this.tripMove(dt, P);
    if (S.end) { if (S.end > 2.1) { if (S.n + 1 >= TRIP.length) this.finish(); else this.tripDeal(S.n + 1); } else S.end += dt; return true; }
    if (S.phase !== 'yuru') return false; if (S.v > this.U * .05) S.safe = Math.max(0, S.safe - dt); const h = S.head;
    if (S.open) { S.open += dt; if (D(h, this.tripGate(P)) < P.r * GATE) { this.tripDone(); return true; } }
    const hut = R.holes.findIndex(q => D(h, this.snakeAt({ u: q[0], v: q[1] }, P)) < P.r * HUT); if (S.warp && R.holes.every(q => D(h, this.snakeAt({ u: q[0], v: q[1] }, P)) > P.r * (HUT + 1))) S.warp = 0;
    if (hut >= 0 && !S.warp) { const a = R.holes[hut], b = R.holes[1 - hut], A = this.snakeAt({ u: a[0], v: a[1] }, P), B = this.snakeAt({ u: b[0], v: b[1] }, P); S.trail.unshift({ ...h }); S.trail.unshift({ ...A, hop: true }); S.trail.unshift({ ...B }); S.head = { x: B.x, y: B.y + P.r * (HUT + .4) }; S.ang = Math.PI / 2; S.warp = 1; if (!hands.some(q => !q.lost)) S.aim = null; const e = this.snakeSee(S.head); this.burst(e.x, e.y, '#dff6ff', 14); this.say('whoosh'); }
    if (S.gift) { S.gift.left -= dt; const p = this.snakeAt(S.gift, P); if (D(p, S.head) < P.r * 2.6) { const e = this.snakeSee(p); S.gift = null; S.shield = true; this.burst(e.x, e.y, '#7be8ff', 16); this.say('catch', .8); } else if (S.gift.left <= 0) S.gift = null; } return false;
  },
  tripFull() { const S = this.snake_; S.open = .001; S.food = []; S.star = S.gift = null; this.confetti(); this.say('level'); },
  tripDone() {
    const S = this.snake_, { W, H } = this; S.end = .001; S.v = 0; S.aim = null; this.gain(this.lives * 2, W / 2, H * .45); this.confetti(); this.say('star'); this.lives = Math.min(3, this.lives + 1);
    const next = S.n + 1; if (next < TRIP.length) { S.reach[next] = Math.max(S.reach[next] || 0, this.score); keep(S.reach); }
  },
  tripWord() {
    const S = this.snake_, n = S.n + 1, v = { n, a: S.got, b: S.trip.goal }; if (S.phase === 'harita') return word(18); if (S.end) return S.n + 1 >= TRIP.length ? word(19) : word(13, v); if (S.phase === 'carpti') return S.why > 5 ? word(S.why + 9) : T.snakeWords[S.why];
    if (S.open) return word(14); if (S.shield && S.got < S.trip.goal && S.happy > 2 && S.clock % 9 < 3) return word(20); return S.fresh < 3.2 || !S.go ? `${word(0, v)}: ${T.tripWords[n]}` : word(21, v);
  },
  // Bölüm tabelaları sahnenin üstüne çizilir.
  tripMap(x) {
    const S = this.snake_, { U, W, H } = this; x.save(); x.fillStyle = '#0b1a3aa8'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; const all = this.tripSigns(), sky = ['#3aa7ff', '#ff8a3c', '#4a6bff', '#22c69a'];
    for (const b of all) { const ok = b.i < S.reach.length, last = b.i === S.reach.length - 1, r = b.r * (last ? 1 + .05 * Math.sin(this.clock * 5) : 1); x.globalAlpha = ok ? 1 : .55; x.beginPath(); x.arc(b.x, b.y + r * .1, r, 0, TAU); x.fillStyle = '#00000050'; x.fill(); x.beginPath(); x.arc(b.x, b.y, r, 0, TAU); x.fillStyle = ok ? sky[TRIP[b.i].sky] : '#5b6785'; x.fill(); x.strokeStyle = last ? '#ffcb2e' : '#fff'; x.lineWidth = r * .12; x.stroke(); x.fillStyle = '#fff'; x.font = `800 ${r * .95}px Baloo, Poppins, system-ui, sans-serif`; x.fillText(b.i + 1, b.x, b.y + r * .06); if (!ok) { x.globalAlpha = .9; x.beginPath(); x.roundRect(b.x + r * .35, b.y + r * .42, r * .5, r * .4, r * .08); x.fillStyle = '#ffcb2e'; x.fill(); x.beginPath(); x.arc(b.x + r * .6, b.y + r * .42, r * .16, Math.PI, 0); x.strokeStyle = '#ffcb2e'; x.lineWidth = r * .08; x.stroke(); } if (S.pick === b.i && S.hold) { x.globalAlpha = 1; x.beginPath(); x.arc(b.x, b.y, r * 1.18, -Math.PI / 2, -Math.PI / 2 + Math.min(1, S.hold) * TAU); x.strokeStyle = '#ffcb2e'; x.lineWidth = r * .16; x.stroke(); } }
    x.restore();
  },
  // Üç boyutlu sahne açılamayan cihazda engellerin düz çizimi.
  tripFlat(x, P) {
    const S = this.snake_, R = S.trip, { r } = P, at = (u, v) => this.snakeAt({ u, v }, P), disc = (p, k, f, s = INK, w = r * .2) => { x.beginPath(); x.arc(p.x, p.y, k, 0, TAU); x.fillStyle = f; x.fill(); if (s) { x.strokeStyle = s; x.lineWidth = w; x.stroke(); } };
    for (const [u, v, k] of R.ice) disc(at(u, v), k * r, '#a5e4ffd0', '#fff'); for (const f of R.fences) { const a = at(f[0], f[1]), b = at(f[2], f[3]); for (const [c, w] of [[INK, r * 1.1], ['#b9793b', r * .7]]) { x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.strokeStyle = c; x.lineWidth = w; x.stroke(); } }
    for (const h of R.holes) { const p = at(...h); disc(p, r * HUT, '#f3fbff'); disc({ x: p.x, y: p.y + r * 1.2 }, r, '#1b3a66'); } const g = this.tripGate(P); x.beginPath(); x.roundRect(g.x - r * 3, g.y - r * 2, r * 6, r * 2.6, r); x.fillStyle = S.open ? '#3ed38a' : '#8a93a8'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .25; x.stroke();
    if (S.gift) disc(at(S.gift.u, S.gift.v), r * 1.5, '#7be8ff90', '#fff'); for (const b of S.balls) { disc(b, r * BALL, '#fff'); disc({ x: b.x + Math.cos(b.a) * r, y: b.y + Math.sin(b.a) * r * .5 }, r * .3, '#cfe2f5', null); } if (S.plow) { x.save(); x.translate(S.plow.x, S.plow.y); x.rotate(S.plow.a); x.beginPath(); x.roundRect(-r * 2, -r * 1.3, r * 3.6, r * 2.6, r * .5); x.fillStyle = '#ff8a1c'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .25; x.stroke(); x.fillStyle = '#ffd21f'; x.fillRect(r * 1.6, -r * 1.7, r * .6, r * 3.4); x.restore(); }
    if (S.shield) { const e = S.head; x.beginPath(); x.arc(e.x, e.y - r * .4, r * 2.3, 0, TAU); x.strokeStyle = '#7be8ff'; x.lineWidth = r * .3; x.stroke(); }
  },
});
