// Ayakla top sektir'in yolculuğu: otuz bölüm, üç yer (mahalle sahası, kumsal, gece stadyumu). Her bölümde bir vuruş siparişi vardır; çoğu bölüm yeni bir top, hedef ya da engel getirir.
// Yere düşen top can götürmez, yalnızca süre ve seri gider. Dikenli balona değen top ve biten süre can götürür. Üç can da biterse aynı bölüm bir dahaki denemede biraz kolaylaşır, böylece her bölüm geçilebilir.
// Vurulan top, sıradaki hedefin altından yola çıkar: çocuk hedefi değil, topa zamanında ve ortasından vurmayı düşünür. Kenardan vurulan top hedeften o kadar sapar.
import { T, fill } from '../i18n/oyun.js';
import { Game, drawBall, sticker } from './games.js';
import { bodyAt, drawBody } from './body.js';
import { paintSide } from './fon.js';
import { gustAt } from './slice-trip.js';
import { PAGE, mapDraw, mapStep, star } from './trip-map.js';
const TAU = Math.PI * 2, INK = '#1c1430', GOLD = '#ffcb2e', rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }), KEY = 'ayak-yolculuk', TONES = ['#2f9e44', '#e08a1e', '#3b5bdb'];
export const PARTS3 = ['ayak', 'diz', 'kafa'], GOALS = ['halka', 'yıldız', 'balon'];
// Toplar: r yarıçap, g ağırlık (S cinsinden), air rüzgârın etkisi.
export const BALLS = { futbol: { r: .088, g: 1.3, air: .5 }, top: { r: .118, g: .8, air: 1 }, 'yıldıztop': { r: .1, g: 1.05, air: .7 } };
// o: sipariş (n: herhangi bir vuruş, ayak, diz, kafa, seri: düşürmeden art arda, halka, yıldız, balon: topla vurulan hedefler, dizi: sırayla vuruş), t: süre, k: toplar, g: ağırlık çarpanı.
// seq: dizi siparişinin sırası, move: hedefler gidip gelir, small: dar halka, wind: rüzgâr, spike: dikenli balon sayısı, hint: o bölümde anlatılan söz.
const L = (hint, t, o, more) => ({ hint, t, o, k: ['futbol'], g: 1, ...more });
export const TRIP = [
  L(0, 30, { n: 7 }, { k: ['top'] }),
  L(1, 38, { ayak: 7 }),
  L(2, 32, { diz: 7 }),
  L(3, 28, { kafa: 8 }),
  L(4, 46, { ayak: 5, diz: 5 }),
  L(5, 34, { 'yıldız': 5 }),
  L(6, 34, { halka: 5 }),
  L(7, 34, { seri: 8 }),
  L(8, 40, { balon: 6, kafa: 4 }),
  L(4, 58, { ayak: 4, diz: 4, kafa: 4, halka: 4 }, { g: 1.1 }),
  L(9, 48, { n: 8, 'yıldız': 4 }, { k: ['top'] }),
  L(10, 46, { ayak: 6, balon: 5 }, { k: ['top'], wind: .5 }),
  L(11, 44, { dizi: 4 }, { seq: ['ayak', 'diz'] }),
  L(12, 44, { halka: 6 }, { move: .7 }),
  L(13, 42, { 'yıldız': 6 }, { spike: 1 }),
  L(7, 44, { seri: 11 }, { k: ['top'], wind: .5, g: 1.15 }),
  L(14, 40, { n: 18 }, { k: ['top', 'yıldıztop'], g: .85 }),
  L(11, 52, { dizi: 3, 'yıldız': 3 }, { seq: ['ayak', 'diz', 'kafa'] }),
  L(13, 50, { balon: 8 }, { k: ['yıldıztop'], spike: 1, move: .4 }),
  L(10, 62, { halka: 5, kafa: 5, balon: 4 }, { wind: .6, move: .7 }),
  L(15, 46, { ayak: 7, diz: 6 }, { g: 1.55 }),
  L(12, 46, { halka: 7 }, { move: 1.2, small: true, g: 1.25 }),
  L(14, 42, { 'yıldız': 8, n: 14 }, { k: ['top', 'yıldıztop'] }),
  L(11, 50, { dizi: 4 }, { seq: ['kafa', 'diz', 'ayak'], g: 1.3 }),
  L(13, 46, { halka: 6 }, { spike: 2, g: 1.2 }),
  L(7, 42, { seri: 14 }, { g: 1.45 }),
  L(15, 42, { balon: 8, diz: 6 }, { g: 1.5, wind: .5, move: 1 }),
  L(14, 46, { ayak: 10, halka: 6 }, { k: ['top', 'yıldıztop'], g: 1.1, move: .8 }),
  L(11, 56, { dizi: 3, halka: 4 }, { seq: ['ayak', 'kafa', 'diz', 'kafa'], g: 1.35, spike: 1 }),
  L(15, 74, { ayak: 5, diz: 5, kafa: 5, halka: 4, 'yıldız': 4 }, { g: 1.5, move: 1, spike: 1 }),
];
export const tripLoad = () => { try { const a = JSON.parse(localStorage.getItem(KEY)), n = a?.stars?.length; if (Array.isArray(a?.stars) && Array.isArray(a.pts) && a.pts.length === n && n <= TRIP.length && a.stars.every(s => s > 0 && s < 4) && a.pts.every(p => Number.isInteger(p) && p >= 0)) return a; } catch { /* kayıt yok ya da bozuk */ } return { stars: [], pts: [] }; };
const keep = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* depo kapalı, yolculuk yine oynanır */ } }, sum = a => a.reduce((p, q) => p + q, 0), word = (n, v) => v ? fill(T.popWords[n], v) : T.popWords[n];
// Bu oturumda üç canı da biten bölümler: her seferinde süre uzar, top yavaşlar, rüzgâr ve dikenli balon azalır.
const tries = {};
export const eased = (R, k) => k ? { ...R, t: Math.round(R.t * (1 + .2 * k)), g: R.g * Math.max(.6, 1 - .1 * k), wind: (R.wind || 0) * Math.max(.3, 1 - .25 * k), move: (R.move || 0) * Math.max(.3, 1 - .25 * k), spike: Math.max(0, (R.spike || 0) - (k >> 1)), small: R.small && k < 2 } : R;

Object.assign(Game.prototype, {
  kickTripStart() { const save = tripLoad(), n = Math.min(save.stars.length, TRIP.length - 1), Q = this.kick_ = { still: null, moved: 0, gone: [], goals: [], spikes: [], save, page: n / PAGE | 0, pick: null, hold: 0, phase: 'harita', size: this.W }; if (!save.stars.length) this.kickDeal(0); else this.score = sum(save.pts); return Q; },
  kickDeal(n) {
    const Q = this.kick_, R = Q.trip = eased(TRIP[n], tries[n] || 0), a = Q.save.pts; this.items = []; this.lives = 3;
    Object.assign(Q, { n, phase: 'oyna', need: { ...R.o }, run: 0, step: 0, left: R.t, end: 0, fresh: 0, lost: 0, drops: 0, goals: [], spikes: [], gone: [], rest: R.k.map((_, i) => 1 + i * 1.7), last: 1, base: sum(a) - (a[n] || 0) }); this.score = Q.base;
  },
  kickLeft() { return sum(Object.values(this.kick_.need).map(v => Math.max(0, v))); },
  // Hedeflerin durduğu yer: vurulan topun tepeye vardığı yükseklik. Sağa ve sola sırayla gelir, böylece oyuncu hep kımıldar.
  kickGoals(dt, hip) {
    const Q = this.kick_, R = Q.trip, { S, W, H, U } = this, e = S * .2, wide = W > H, lo = wide ? Math.max(e, U * .46) : e, hi = wide ? Math.min(W - e, W - U * .7) : W - e; for (const g of Q.goals) { g.t += dt; g.x = clamp(g.x0 + Math.sin(g.t * 1.5) * (R.move || 0) * S * .13, lo, hi); g.y = g.y0 + Math.sin(g.t * 1.9) * S * .012; }
    const want = GOALS.filter(k => Q.need[k] > 0 && !Q.goals.some(g => g.k === k)), room = want.length && Q.goals.length < (this.kickRoom() ? 2 : 1); if (room && (Q.wait = (Q.wait ?? 0) - dt) <= 0) {
      const k = want[Math.random() * want.length | 0], s = Q.goals.length ? -Math.sign(Q.goals[0].x0 - hip.x) || 1 : -Q.last, far = R.spike && !wide ? S * .42 : 0, x0 = clamp(hip.x + s * rnd(.16, .27) * S, Math.max(lo, far), Math.min(hi, W - far)); Q.last = s; Q.wait = .5;
      const y0 = Math.max(U * .2, this.base.nose + S * (k === 'halka' ? .07 : rnd(-.03, .1))); Q.goals.push({ k, t: 0, x: x0, x0, y: y0, y0, r: S * (k === 'halka' ? R.small ? .125 : .155 : k === 'balon' ? .085 : .07), c: Math.random() * 5 | 0, was: null });
    }
    // Yan duran ekranda hedefler soldaki puan ile sağdaki düğmelerin arasında kalır.
    // Dikenli balon hedefin dış yanında salınır: yalnızca hızı ve yönü kaçan top ona değer. Hedef yer değiştirince yukarı çekilir, yeni yerine yukarıdan iner.
    while (Q.spikes.length < (R.spike || 0)) Q.spikes.push({ n: Q.spikes.length, t: rnd(0, 6), x: 0, y: -S, r: S * .07, at: null });
    const g = Q.goals[0]; for (const p of Q.spikes) {
      p.t += dt; if (g && p.at !== g) { p.y -= S * 1.1 * dt; if (p.y < -p.r * 3) { const s = Math.sign(g.x0 - W / 2) || 1; p.at = g; p.x0 = clamp(g.x0 + s * S * (wide ? .5 : .42), p.r, W - p.r); } continue; }
      if (!p.at) continue; p.x = p.x0 + Math.sin(p.t * .9) * S * .03; const y = Math.max(this.U * .2, this.base.nose + S * (p.n ? .27 : .09) + Math.sin(p.t * 1.3) * S * .05); p.y += (y - p.y) * Math.min(1, dt * 2.5);
    }
  },
  kickRoom() { return this.W > this.S * 1.25; },
  kickCount(k, by = 1) { const N = this.kick_.need; if (!(N[k] > 0)) return false; N[k] -= by; return true; },
  kickTrip(dt) {
    const Q = this.kick_?.save ? this.kick_ : this.kickTripStart(), { S, W, body: { p } } = this, hip = mid(p[23], p[24]); this.stars = this.mode?.stars; if (Q.size !== W) { Q.size = W; this.items = []; Q.goals = []; Q.spikes = []; Q.gone = []; if (Q.rest) Q.rest = Q.rest.map((_, i) => .5 + i * 1.7); }
    for (const o of Q.gone) { o.t += dt; o.vy += S * 2 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.vx / o.r * dt; if (o.y > this.floor - o.r && o.vy > 0) { o.y = this.floor - o.r; o.vy *= -.55; } } Q.gone = Q.gone.filter(o => o.t < 1);
    if (Q.phase === 'harita') { const pts = this.touch ? this.dots || [] : [19, 20].map(i => ({ x: p[i].x, y: p[i].y })), n = mapStep(this, Q, dt, pts, Math.min(TRIP.length, Q.save.stars.length + 1), TRIP.length); if (n !== null) this.kickDeal(n); return; }
    if (Q.end) { Q.end += dt; for (const b of this.items) { b.vy += S * BALLS[b.kind].g * dt; b.y += b.vy * dt; b.x += b.vx * dt; if (b.y > this.floor - b.r && b.vy > 0) { b.y = this.floor - b.r; b.vy *= -.6; } } if (Q.end > 2.7) { if (Q.n + 1 >= TRIP.length) this.finish(); else this.kickDeal(Q.n + 1); } return; }
    const R = Q.trip; Q.fresh += dt; Q.left -= dt; this.kickMoved(p, Q); if (!this.kickLeft()) { this.kickDone(); return; }
    if (Q.left <= 0) { Q.left = 15; Q.lost++; this.pops.push({ t: word(21), x: W / 2, y: this.H * .45, age: -.6, c: '#ff5a6e' }); this.kickLose(); if (this.over) return; }
    this.kickGoals(dt, hip);
    R.k.forEach((kind, i) => { if (this.items.some(b => b.i === i)) return; Q.rest[i] -= dt; if (Q.rest[i] > 0) return; const B = BALLS[kind]; this.items.push({ i, kind, r: S * B.r, x: clamp(hip.x + (i ? -1 : 1) * S * .16, S * .12, W - S * .12), y: this.base.nose - S * .1, vx: 0, vy: 0, a: 0, cool: 0, weak: 0 }); });
    for (const b of this.items) { this.kickFly(b, dt, hip, R, Q); if (this.over) return; } this.items = this.items.filter(b => !b.dead);
  },
  kickLose() { const Q = this.kick_; this.lose(); if (this.over) tries[Q.n] = (tries[Q.n] || 0) + 1; },
  kickFly(b, dt, hip, R, Q) {
    const { S, W } = this, B = BALLS[b.kind], G = S * B.g * R.g, n = Math.ceil(dt / .012), d = dt / n, want = R.seq && Q.need.dizi > 0 ? R.seq[Q.step] : Q.need.ayak > 0 ? 'ayak' : ''; b.cool -= dt;
    for (let k = 0; k < n; k++) {
      b.vy += G * d; if (R.wind) b.vx += gustAt(R.wind, this.clock) * B.air * S * .22 * d; b.x += b.vx * d; b.y += b.vy * d; b.a += b.vx / b.r * d * .6; if (b.x < b.r && b.vx < 0 || b.x > W - b.r && b.vx > 0) b.vx *= -.8;
      if (this.kickMeet(b, Q)) return;
      if (b.cool > 0 || b.vy < -S * .1) continue; const hit = this.kickTouch(b, (k + 1) / n, dt, { want }); if (!hit) continue;
      const real = hit.up > S * .2 || hit.lift > S * .022 && this.clock - Q.moved < 1.5; if (!real && b.weak >= 3) continue; b.weak = real ? 0 : b.weak + 1; if (real) { this.kickHit(hit.part, b, Q); if (Q.end) return; }
      // Hedefe giden top tepeye hedefin hizasında varır, halkadan inerken geçer; vuruş ortadan ne kadar kaçtıysa o kadar sapar.
      const lean = (b.x - (hit.mid ?? hit.x)) * .55, aim = real && this.kickAim(b, lean), low = aim ? aim.y - (aim.k === 'halka' ? S * .10 : 0) : this.base.nose - S * rnd(-.08, .04), rise = Math.max(S * (real ? .2 : .24), b.y - (real ? low : b.y - S * .28)); b.vy = -Math.sqrt(2 * G * rise); const up = -b.vy / G + (aim?.k === 'halka' ? Math.sqrt(.2 * S / G) : 0); if (real) b.live = true;
      b.vx = clamp(aim ? (aim.x + lean - b.x) / up : (b.x - hit.x) * 1.3 + (hip.x - b.x) * .4 + rnd(-.08, .08) * S, -S * .6, S * .6); b.cool = .25; b.hitAt = this.clock; b.hitN = Math.PI / 2; this.burst(b.x, b.y + b.r, GOLD, real ? 12 : 4, .6); this.say('kick', 1 + Math.min(10, Q.run) * .03);
    }
    if (b.y > this.floor + b.r) { Q.run = 0; if ('seri' in R.o && Q.need.seri > 0) Q.need.seri = R.o.seri; Q.drops++; this.kickGone(b, Q); this.say('bounce'); }
  },
  kickGone(b, Q) { b.dead = true; Q.rest[b.i] = .8; Q.gone.push({ kind: b.kind, r: b.r, x: b.x, y: Math.min(b.y, this.floor - b.r), vx: b.vx, vy: -this.S * .5, a: b.a, t: 0 }); this.series = 0; },
  // İki hedef varsa top eğildiği yandakine gider.
  kickAim(b, lean) { let best = null, far = 1e9; for (const g of this.kick_.goals) { const d = Math.abs(g.x - b.x - lean * 5); if (d < far) { far = d; best = g; } } return best; },
  // Havadaki top hedefe ya da dikenli balona değdi mi? Döndürdüğü true: top patladı.
  kickMeet(b, Q) {
    const { S } = this;
    for (const g of Q.goals) {
      const near = Math.hypot(b.x - g.x, b.y - g.y), side = b.y < g.y; if (g.k === 'halka') { const was = g.was?.[b.i]; (g.was ||= {})[b.i] = side; if (was === undefined || was === side || Math.abs(b.x - g.x) > g.r - b.r * .25) continue; } else if (near > b.r + g.r) continue;
      g.done = true; this.kickCount(g.k); this.gain(3, g.x, g.y - S * .1); this.burst(g.x, g.y, GOLD, 26, 1.2); if (g.k === 'balon') this.say('pop'); this.say('star', g.k === 'balon' ? .5 : 1); Q.joy = this.clock + .9;
    } Q.goals = Q.goals.filter(g => !g.done);
    if (b.live) for (const p of Q.spikes) if (Math.hypot(b.x - p.x, b.y - p.y) < b.r * .8 + p.r) { Q.lost++; Q.run = 0; if (Q.need.seri > 0) Q.need.seri = Q.trip.o.seri; b.dead = true; Q.rest[b.i] = 1.1; this.hurt(b.x, b.y); this.kickLose(); return true; } return false;
  },
  kickHit(part, b, Q) {
    const { S } = this, R = Q.trip, y = b.y - b.r * 1.5; Q.run++; this.series = Q.run; this.bestSeries = Math.max(this.bestSeries, Q.run); let good = this.kickCount(part) || this.kickCount('n'); if (this.kickCount('seri')) good = true;
    if (R.seq && Q.need.dizi > 0 && part === R.seq[Q.step]) { good = true; if (++Q.step === R.seq.length) { Q.step = 0; this.kickCount('dizi'); this.gain(4, b.x, y - S * .1); this.say('level'); Q.joy = this.clock + .9; } else this.say('star', .6); }
    this.gain(good ? 2 : 1, b.x, y); if (good) this.burst(b.x, b.y, '#7dff9b', 12, .8);
  },
  kickDone() {
    const Q = this.kick_, { W, H } = this, stars = Q.lost ? 1 : Q.drops < 3 && Q.left >= Q.trip.t * .2 ? 3 : 2, a = Q.save; Q.end = .001; Q.got = stars; delete tries[Q.n]; Q.goals = []; Q.spikes = []; this.gain(stars * 5, W / 2, H * .5); const pts = this.score - Q.base;
    a.stars[Q.n] = Math.max(a.stars[Q.n] || 0, stars); a.pts[Q.n] = Math.max(a.pts[Q.n] || 0, pts); keep(a); this.score = sum(a.pts); this.confetti(); this.confetti(); this.say('level'); this.say('cheer');
  },

  // ---- çizim
  // Oyuncunun arkasındaki yer; touch.js oyuncuyu çizmeden önce çağırır.
  kickBack(x) { const Q = this.kick_; if (!Q?.save) return; const place = Q.phase === 'harita' ? Q.page : Q.n / PAGE | 0; if (place) paintSide(x, 'kick', this.W, this.H, place - 1); },
  kickTripView() { const Q = this.kick_; return { goals: Q.goals, spikes: Q.spikes }; },
  kickTripDraw(x, scene) {
    const Q = this.kick_, { U, W, H, clock } = this, tall = H > W; if (this.over || !Q) return; if (Q.phase === 'harita') { mapDraw(this, x, Q, { open: Math.min(TRIP.length, Q.save.stars.length + 1), stars: Q.save.stars, tones: TONES, ask: word(19) }); return; }
    if (!scene) this.kickFlat(x, Q); const R = Q.trip;
    if (R.wind) { const g = gustAt(R.wind, clock), k = Math.min(1, Math.abs(g) * 2.4); x.lineCap = 'round'; for (let n = 0; n < 12; n++) { const y = H * (.2 + .7 * ((n * .37) % 1)), q = ((n * .61 + clock * Math.sign(g) * .5) % 1 + 1) % 1, X = q * (W + U * .4) - U * .2, l = U * (.1 + .12 * ((n * .71) % 1)); x.globalAlpha = .5 * k * Math.sin(q * Math.PI); x.strokeStyle = '#fff'; x.lineWidth = U * .006; x.beginPath(); x.moveTo(X, y); x.bezierCurveTo(X + l * .4, y - U * .02, X + l * .7, y + U * .02, X + l, y); x.stroke(); } x.globalAlpha = 1; }
    // Sipariş kartı: yan duran küçük telefonda puan ile "Oyunlar" düğmesinin arasına sığar.
    const list = Object.keys(R.o), room = tall ? W * .94 : W * .568 - U * .30, cw = Math.min(U * .18, (room - U * .04) / list.length), z = cw / (U * .18), full = cw * list.length + U * .04, X0 = tall ? W / 2 : Math.min(W * .46, W - U * .86, W * .568 - full / 2), Y0 = U * (tall ? .40 : .075); x.fillStyle = '#0d0a16b8'; x.beginPath(); x.roundRect(X0 - full / 2, Y0 - U * .055, full, U * .135, U * .035); x.fill();
    list.forEach((k, n) => { const X = X0 - full / 2 + U * .02 + cw * (n + .5), left = Math.max(0, Q.need[k]); this.kickIcon(x, k, X - U * .040 * z, Y0, U * .040 * z); if (left) this.popText(x, left, X + U * .044 * z, Y0 + U * .003, U * .055 * z); else { x.strokeStyle = '#7dff9b'; x.lineWidth = U * .012; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(X + U * .018, Y0); x.lineTo(X + U * .036, Y0 + U * .018); x.lineTo(X + U * .066, Y0 - U * .018); x.stroke(); } });
    const f = clamp(Q.left / R.t, 0, 1), low = Q.left < 8; x.fillStyle = '#ffffff30'; x.beginPath(); x.roundRect(X0 - full / 2 + U * .02, Y0 + U * .050, full - U * .04, U * .016, U * .008); x.fill(); if (f > .02) { x.fillStyle = low ? Math.sin(clock * 12) > 0 ? '#ff3d5a' : '#ff9aa8' : f < .3 ? '#ffb02e' : '#7dff9b'; x.beginPath(); x.roundRect(X0 - full / 2 + U * .02, Y0 + U * .050, (full - U * .04) * f, U * .016, U * .008); x.fill(); }
    // Sırayla vuruş: sıradaki yer parlar, yapılanlar söner.
    const seq = R.seq && Q.need.dizi > 0 && !Q.end, sy = tall ? Y0 + U * .15 : U * .40; if (seq) { const w = U * .125, L = R.seq.length, left = tall ? X0 - w * L / 2 : U * .05; x.fillStyle = '#0d0a16b8'; x.beginPath(); x.roundRect(left - U * .01, sy - U * .06, w * L + U * .02, U * .125, U * .03); x.fill(); R.seq.forEach((k, i) => { const X = left + w * (i + .5), on = i === Q.step; x.globalAlpha = i < Q.step ? .3 : on ? 1 : .6; if (on) { x.fillStyle = '#ffcb2e40'; x.strokeStyle = GOLD; x.lineWidth = U * .005; x.beginPath(); x.roundRect(X - w * .46, sy - U * .055, w * .92, U * .115, U * .026); x.fill(); x.stroke(); } this.kickIcon(x, k, X, sy, U * .05 * (on ? 1.08 : 1)); x.globalAlpha = 1; }); }
    if (Q.end) { const k = Math.min(1, Q.end * 4), t = Q.n + 1 >= TRIP.length ? word(24) : Q.n + 1 === PAGE ? T.juggleTrip[16] : Q.n + 1 === PAGE * 2 ? T.juggleTrip[17] : word(20); this.popText(x, t, W / 2, H * .36, U * .1 * k, GOLD, W * .86); for (let n = 0; n < 3; n++) { const p = clamp((Q.end - .25 - n * .22) * 4, 0, 1); star(x, W / 2 + (n - 1) * U * .17, H * .36 + U * (n === 1 ? .16 : .14), U * .07 * (n < Q.got ? .7 + .3 * p + .35 * Math.sin(p * Math.PI) : .8), n < Q.got && p > 0); } }
    else if (Q.fresh < 4.2) { x.globalAlpha = Math.min(1, (4.2 - Q.fresh) * 2); this.popText(x, `${word(0, { n: Q.n + 1 })}: ${T.juggleTrip[R.hint]}`, W / 2, tall ? Y0 + U * (seq ? .275 : .15) : H * .945, U * (tall ? .05 : .052), '#fff', W * (tall ? .92 : .62)); x.globalAlpha = 1; }
  },
  kickIcon(x, k, X, Y, r) {
    if (PARTS3.includes(k)) { const s = r * 1.75, p = bodyAt(k === 'ayak' ? { ar: 50, al: 50, tr: 30, sr: 40 } : k === 'diz' ? { ar: 50, al: 50, tr: 85, sr: 5 } : { ar: 40, al: 40 }, X, Y - r * .02, s), o = k === 'ayak' ? p[31] : k === 'diz' ? p[25] : p[0]; drawBody(x, p, s, { bones: false }); x.fillStyle = GOLD; x.strokeStyle = INK; x.lineWidth = r * .1; x.beginPath(); x.arc(o.x, o.y, r * .3, 0, TAU); x.fill(); x.stroke(); return; }
    if (k === 'yıldız') { star(x, X, Y, r * .85); return; } if (k === 'balon') { const s = r * 3; x.drawImage(sticker('balon0'), X - s / 2, Y - s / 2, s, s); return; }
    if (k === 'halka') { for (const [c, w] of [['#7a3c05', .42], [GOLD, .26]]) { x.strokeStyle = c; x.lineWidth = r * w; x.beginPath(); x.ellipse(X, Y, r * .95, r * .5, 0, 0, TAU); x.stroke(); } return; }
    if (k === 'dizi') { [-.62, 0, .62].forEach((q, i) => { x.fillStyle = [GOLD, '#7dff9b', '#7ac8ff'][i]; x.beginPath(); x.arc(X + q * r * 1.1, Y + (i - 1) * r * -.3, r * .3, 0, TAU); x.fill(); }); return; }
    drawBall(x, 'futbol', X, Y, r * .7, 0); if (k === 'seri') { x.strokeStyle = '#7dff9b'; x.lineWidth = r * .18; x.lineCap = 'round'; for (const q of [-1, 1]) { x.beginPath(); x.moveTo(X + q * r * .95, Y + r * .55); x.lineTo(X + q * r * .95, Y - r * .55); x.lineTo(X + q * r * .72, Y - r * .28); x.stroke(); } }
  },
  // Üç boyut açılamadıysa hedefler düz çizilir.
  kickFlat(x, Q) {
    for (const g of Q.goals) { const k = Math.min(1, g.t * 4); if (g.k === 'yıldız') star(x, g.x, g.y, g.r * k); else if (g.k === 'balon') { const s = g.r * 3 * k; x.drawImage(sticker('balon' + g.c), g.x - s / 2, g.y - s / 2, s, s); } else for (const [c, w] of [['#7a3c05', .17], [GOLD, .1]]) { x.strokeStyle = c; x.lineWidth = g.r * w; x.beginPath(); x.ellipse(g.x, g.y, g.r * k, g.r * .27 * k, 0, 0, TAU); x.stroke(); } }
    for (const p of Q.spikes) this.popSpike(x, p.x, p.y, p.r);
  },
});
