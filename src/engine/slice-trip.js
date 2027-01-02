// Meyve kes'in yolculuğu: otuz bölüm, üç yer (bahçe, kıyı, yıldızlı gece). Her bölümde bir meyve suyu siparişi vardır; kesilen meyveler bardağı doldurur.
// Kaçan meyve can götürmez. Bomba, çarpılı meyve ve biten süre can götürür; bölüm yine sürer, böylece her bölüm geçilebilir.
import { T, fill } from '../i18n/oyun.js';
import { FRUIT, Game, sprite } from './games.js';
import { paintSide } from './fon.js';
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pick = a => a[Math.random() * a.length | 0], KINDS = Object.keys(FRUIT), KEY = 'meyve-yolculuk';
export const PAGE = 10, CALM = { G: .95, r: .085, speed: .9, tips: [8], bomb: .1 }, FLESH = { ceviz: '#fffdf0', ceviz2: '#fffdf0' };
// o: sipariş ("dev" dev karpuza vuruş, "üçlü" tek hamlede üç meyve), t: süre, w: atışların arası, m: bir atışta en çok kaç meyve, b: bomba payı.
// via: meyvenin geliş yolu (alt, yan, balon, asma, dizi), ban: kesilmeyecek meyve, way: yönlü kesim payı, wind: rüzgâr, moon: ay çekimi, dark: karanlık, wheel: çark sayısı, hint: o bölümde anlatılan söz.
const L = (hint, t, o, more) => ({ hint, t, o, w: [1.1, 1.7], m: 2, b: 0, via: ['alt'], ...more });
export const TRIP = [
  L(1, 45, { portakal: 9 }),
  L(1, 45, { elma: 7, limon: 7 }, { w: [1, 1.5] }),
  L(2, 50, { karpuz: 9, 'üçlü': 3 }, { via: ['dizi', 'alt'] }),
  L(3, 50, { portakal: 9, erik: 9 }, { b: .2, m: 3 }),
  L(4, 50, { limon: 11, elma: 9 }, { via: ['yan', 'alt'], m: 3 }),
  L(5, 50, { erik: 9, karpuz: 9 }, { via: ['balon'], m: 3, w: [.9, 1.4] }),
  L(6, 50, { ceviz: 6, portakal: 9 }, { m: 3 }),
  L(7, 50, { elma: 11, portakal: 9 }, { ban: 'erik', m: 3, w: [.9, 1.4] }),
  L(8, 42, { karpuz: 12, limon: 12, elma: 9 }, { ice: 7, m: 4, b: .1, w: [.9, 1.3] }),
  L(9, 55, { portakal: 11, erik: 9, dev: 12 }, { b: .12, m: 3 }),
  L(10, 50, { limon: 14, portakal: 12 }, { wind: .5, m: 3, w: [.9, 1.4] }),
  L(11, 50, { elma: 12, karpuz: 10 }, { via: ['asma'], m: 3, w: [1, 1.5] }),
  L(12, 50, { erik: 9, limon: 8 }, { wheel: 1, b: .3, via: [] }),
  L(13, 50, { portakal: 12, karpuz: 10 }, { way: .75, m: 2, w: [1, 1.5] }),
  L(2, 50, { elma: 14, 'üçlü': 4 }, { via: ['dizi', 'asma'], m: 3, b: .1 }),
  L(3, 50, { limon: 14, erik: 12 }, { via: ['balon', 'yan'], b: .14, m: 4, w: [.9, 1.3] }),
  L(6, 52, { ceviz: 12, karpuz: 10 }, { via: ['alt', 'balon'], b: .12, m: 3 }),
  L(7, 50, { portakal: 15, limon: 12 }, { ban: 'elma', via: ['asma', 'alt'], m: 3, w: [.9, 1.3] }),
  L(10, 52, { elma: 14, ceviz: 7, erik: 10 }, { wind: .7, b: .12, m: 4, w: [.9, 1.3] }),
  L(9, 75, { limon: 8, portakal: 8, dev: 16 }, { wheel: 1, b: .28, w: [1.2, 1.8] }),
  L(14, 50, { karpuz: 14, erik: 14 }, { moon: .32, m: 4, w: [1, 1.5] }),
  L(15, 52, { portakal: 14, elma: 12 }, { dark: true, m: 3, w: [.9, 1.3] }),
  L(13, 52, { limon: 14, erik: 12 }, { way: .8, moon: .4, b: .1, m: 3, w: [1, 1.5] }),
  L(15, 52, { karpuz: 14, portakal: 12 }, { dark: true, via: ['balon'], b: .11, m: 4, w: [.9, 1.4] }),
  L(12, 54, { elma: 10, limon: 9 }, { wheel: 1, way: .3, b: .25, via: [] }),
  L(2, 52, { erik: 15, 'üçlü': 5 }, { moon: .4, via: ['dizi', 'alt'], ban: 'limon', m: 3 }),
  L(6, 54, { ceviz: 14, elma: 12 }, { wind: .6, via: ['yan', 'alt'], b: .14, m: 4, w: [.9, 1.3] }),
  L(11, 54, { portakal: 15, karpuz: 14 }, { via: ['asma'], way: .4, b: .12, m: 4, w: [.9, 1.3] }),
  L(15, 54, { limon: 15, erik: 15 }, { dark: true, wheel: 1, ban: 'elma', via: ['alt'], m: 2, w: [1.2, 1.8] }),
  L(9, 75, { elma: 12, portakal: 12, ceviz: 7, 'üçlü': 3, dev: 20 }, { via: ['alt', 'dizi', 'balon', 'asma'], b: .16, m: 4, w: [.9, 1.3] }),
];
export const TRIP_STARS = [120, 400, 800];
export const tripLoad = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(a) && a[0] === 0 && a.length <= TRIP.length && a.every(n => Number.isInteger(n) && n >= 0)) return a; } catch { /* kayıt yok ya da bozuk */ } return [0]; };
const keep = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* depo kapalı, yolculuk yine oynanır */ } };
const word = (n, v) => v ? fill(T.sliceWords[n], v) : T.sliceWords[n];
export const gustAt = (k, t) => k * Math.sin(t * .8) * (1 + .3 * Math.sin(t * 2.1));
// Yönlü kesim: çizgi iki uçludur, 40 dereceye kadar sapma kabul edilir.
export const wayOk = (way, ang) => Math.abs(Math.sin(ang - way)) < .645;

Object.assign(Game.prototype, {
  sliceTripStart(S) { S.reach = tripLoad(); S.page = (S.reach.length - 1) / PAGE | 0; this.sliceDeal(S.reach.length - 1); if (S.reach.length > 1) { this.score = S.reach.at(-1); S.phase = 'harita'; } },
  sliceDeal(n) {
    const S = this.slice_, R = S.trip = TRIP[n]; Object.assign(S, { n, phase: 'kes', need: { ...R.o }, all: Object.values(R.o).reduce((a, b) => a + b, 0), juice: [], left: R.t, end: 0, fresh: 0, frost: 0, rain: 0, ice: 0, big: 0, lastBig: -9, wheels: [], safe: 1, pick: null, hold: 0, slashed: 0 }); this.items = []; this.combo = 0; this.next = 1.4;
  },
  sliceTripRules() { const R = this.slice_?.trip; return { ...CALM, bomb: R?.b || 0, G: CALM.G * (R?.moon || 1) }; },
  sliceLeft() { return Object.values(this.slice_.need).reduce((a, b) => a + Math.max(0, b), 0); },
  // Sıradaki meyve: çoğu siparişten, kalanı boşluk doldurur.
  sliceKind() {
    const S = this.slice_, R = S.trip, need = Object.keys(S.need).filter(k => S.need[k] > 0 && (KINDS.includes(k) || k === 'ceviz')); if (R.ban && Math.random() < .14) return R.ban; if (Math.random() < R.b) return 'bomba'; if (need.length && Math.random() < .8) return pick(need); return pick(KINDS.filter(k => k !== R.ban));
  },
  sliceWay(i) { const R = this.slice_.trip; if (R.way && KINDS.includes(i.kind) && Math.random() < R.way) i.way = pick([0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]); return i; },
  // true: bu karede atış ve kesme yapılmaz.
  sliceTripStep(dt, hands, d) {
    const S = this.slice_, { U, W, H } = this; if (!S.trip) this.sliceTripStart(S); const R = S.trip; if (S.phase === 'harita') { this.slicePick(dt, hands); return true; }
    if (S.end) { S.end += dt; if (S.end > 2.6) { if (S.n + 1 >= TRIP.length) this.finish(); else this.sliceDeal(S.n + 1); } return true; }
    S.fresh += dt; S.safe = Math.max(0, S.safe - dt); S.left -= d; if (S.left <= 0) { S.left = 15; this.pops.push({ t: word(18), x: W / 2, y: H * .45, age: -.6, c: '#ff5a6e' }); this.say('miss'); this.lose(); if (this.over) return true; }
    if (!this.sliceLeft()) { this.sliceDone(); return true; }
    const live = this.items.filter(i => !i.dead); if (R.ice && S.fresh > R.ice + S.ice * 14) { S.ice++; this.sliceThrow('buz'); }
    if (S.need.dev > 0 && !live.some(i => i.giant || i.on === 'çark') && S.fresh > 5 && S.fresh - S.lastBig > 6 && (this.sliceLeft() === S.need.dev || S.fresh - S.lastBig > 11)) { S.lastBig = S.fresh; this.sliceThrow('dev'); this.next = Math.max(this.next, 3.2); }
    if (R.wheel && !live.some(i => i.on === 'çark') && !live.some(i => i.giant) && !(S.need.dev > 0 && S.fresh > 5 && S.fresh - S.lastBig > 11) && (S.rest = (S.rest ?? .6) - dt) < 0) { S.rest = .9; this.sliceWheel(); }
    if (this.next > 0 || !R.via.length) return false; this.next = rnd(...R.w); S.wave++; const via = pick(R.via);
    if (via === 'dizi') { this.sliceTrain(); return false; } for (let n = 1 + (Math.random() * R.m | 0); n--;) this.sliceSend(via); return false;
  },
  sliceSend(via) {
    const { U, W, H } = this, kind = this.sliceKind(), r = U * CALM.r, free = f => { let best = null, far = -1; for (let n = 0; n < 8; n++) { const x = f(), d = Math.min(9e9, ...this.items.filter(i => !i.dead && i.on === via).map(i => Math.abs((i.px ?? i.x) - x))); if (d > far) { far = d; best = x; } } return best; };
    if (via === 'balon') this.items.push(this.sliceWay({ on: 'balon', kind, r, px: free(() => rnd(W * .14, W * .86)), x: 0, y: H + r * 2, vx: 0, vy: -U * rnd(.2, .3), a: 0, spin: 0, age: 0, q: rnd(0, 6), c: pick(['#ff4f6d', '#2f8bff', '#ffc62e', '#35c46a', '#b35bff']), wave: this.slice_.wave }));
    else if (via === 'asma') this.items.push(this.sliceWay({ on: 'asma', kind, r, px: free(() => rnd(W * .2, W * .8)), x: 0, y: -r, vx: 0, vy: 0, len: H * rnd(.46, .74), amp: Math.min(W * .16, U * rnd(.14, .26)), w: rnd(1.5, 2.3), a: 0, spin: 0, age: 0, life: rnd(5, 7), q: rnd(0, 6), wave: this.slice_.wave }));
    else { this.sliceThrow(kind, via === 'yan' ? Math.random() < .5 ? -1 : 1 : 0); this.sliceWay(this.items.at(-1)); }
  },
  // Dizi: dört meyve aynı yayda art arda uçar, tek hamleyle kesilir.
  sliceTrain() {
    const { U, W, H } = this, S = this.slice_, G = U * CALM.G * (S.trip.moon || 1), r = U * CALM.r, s = Math.random() < .5 ? 1 : -1, x0 = W / 2 - s * Math.min(W * .30, U * .42), top = H * rnd(.52, .66), vy = -Math.sqrt(2 * G * top), air = 2 * -vy / G, vx = s * Math.min(W * .5, U * .8) / air, bomb = Math.random() < S.trip.b * 2.5; for (let n = 0; n < 4; n++) { const t = n * r * 2.05 / Math.hypot(vx, vy * .32); this.items.push({ kind: pick(KINDS.filter(k => k !== S.trip.ban)), r, x: x0 - vx * t, y: H + r - vy * t * .32, vx, vy, a: rnd(0, 6), spin: s * 2, wave: S.wave, late: 0 }); const i = this.items.at(-1); if (S.need[i.kind] === undefined && Math.random() < .6) i.kind = pick(Object.keys(S.need).filter(k => KINDS.includes(k))); } if (bomb) this.sliceSend('alt');
  },
  // Çark: meyveler ve bombalar bir tekerleğin çevresinde döner.
  sliceWheel() {
    const { U, W, H } = this, S = this.slice_, w = { x: W / 2, y: H * (H > W ? .56 : .60), R: U * .285, v: (S.wheels.length % 2 ? -1 : 1) * rnd(.75, 1.05), a: 0, at: this.clock, wave: ++S.wave }; S.wheels = [w]; const n = 6, bombs = new Set([0]);
    for (let k = 0; k < n; k++) { let kind = bombs.has(k) ? 'bomba' : this.sliceKind(); if (!bombs.has(k) && kind === 'bomba') kind = pick(KINDS.filter(q => S.need[q] > 0)) || pick(KINDS); this.items.push(this.sliceWay({ on: 'çark', wheel: w, k: k / n * TAU, kind, r: U * .072, x: w.x, y: w.y, vx: 0, vy: 0, a: 0, spin: 0, age: 0, wave: w.wave })); }
  },
  // Balonda, asmada ve çarkta duran meyvenin yeri.
  sliceMove(i, d) {
    const { U, H } = this; i.age += d; if (i.on === 'balon') { i.y += i.vy * d; i.x = i.px + Math.sin(i.age * 1.4 + i.q) * U * .05; i.a = Math.sin(i.age * 1.4 + i.q) * .15; if (i.y < -i.r * 2) i.dead = true; }
    else if (i.on === 'asma') { const k = Math.min(1, i.age / .7, Math.max(0, (i.life - i.age) / .7)), e = k * k * (3 - 2 * k), s = Math.sin(i.age * i.w + i.q); i.x = i.px + s * i.amp * e; i.y = -i.r * 1.4 + (i.len + i.r * 1.4) * e - Math.abs(s) * i.amp * .25; i.a = -s * .3; if (i.age > i.life) i.dead = true; }
    else { const w = i.wheel, e = Math.min(1, i.age * 2); if (w.seen !== this.clock) { w.seen = this.clock; w.a += w.v * d; } i.x = w.x + Math.cos(w.a + i.k) * w.R * e; i.y = w.y + Math.sin(w.a + i.k) * w.R * e; if (i.age > 13) { i.on = ''; i.vy = -U * .2; i.vx = (i.x - w.x) * .6; } }
  },
  // Kesilen meyve siparişe yazılır. Döndürdüğü true: o meyve isteniyordu.
  sliceFill(kind) { const S = this.slice_, k = kind === 'ceviz2' ? 'ceviz' : kind; if (!(S.need[k] > 0)) return false; S.need[k]--; if (k !== 'üçlü') S.juice.push(k === 'dev' ? FRUIT.karpuz.flesh : FLESH[k] || { limon: '#ffe23c', elma: '#ffd76a', portakal: '#ff9a1f', erik: '#b054d8' }[k] || FRUIT[k].flesh); return true; },
  sliceDone() {
    const S = this.slice_, { W, H } = this, next = S.n + 1; S.end = .001; for (const i of this.items) if (!i.dead) { i.dead = true; if (KINDS.includes(i.kind)) this.burst(i.x, i.y, FRUIT[i.kind].flesh, 8); } S.wheels = []; this.gain(this.lives * 2 + Math.max(0, S.left / 5 | 0), W / 2, H * .5); this.confetti(); this.confetti(); this.say('level'); this.say('cheer'); this.lives = Math.min(3, this.lives + 1);
    if (next < TRIP.length) { S.reach[next] = Math.max(S.reach[next] || 0, this.score); keep(S.reach); }
  },

  // ---- bölüm seçimi
  sliceSigns() { const { U, W, H } = this, tall = H > W, cols = 5, from = (this.slice_.page || 0) * PAGE, dx = tall ? U * .186 : U * .215, dy = U * (tall ? .23 : .25), x0 = W / 2, y0 = H * (tall ? .40 : .44); return [...Array.from({ length: PAGE }, (_, i) => ({ i: from + i, x: x0 + (i % cols - 2) * dx, y: y0 + (i / cols | 0) * dy, r: U * (tall ? .078 : .088) })), { i: -1, x: tall ? x0 : x0 - dx * 3.05, y: tall ? y0 + dy * 2.1 : y0 + dy / 2, r: U * .078 }]; },
  slicePick(dt, hands) {
    const S = this.slice_, on = hands.filter(h => !h.lost).flatMap(h => this.sliceSigns().filter(b => b.i < S.reach.length && Math.hypot(b.x - h.l[8].x, b.y - h.l[8].y) < b.r * 1.12).map(b => ({ b, tap: h.tap })))[0]; if (!on) { S.pick = null; S.hold = 0; return; } const { b, tap } = on;
    if (S.pick !== b.i) { S.pick = b.i; S.hold = 0; } S.hold += dt; if (!(tap && S.hold < 90) && S.hold < (this.touch ? .45 : 1)) return; if (b.i < 0) { if (S.hold < 90) { S.hold = 99; S.page = (S.page + 1) % (TRIP.length / PAGE); this.say('whoosh', .6); } return; }
    this.score = S.reach[b.i]; this.burst(b.x, b.y, '#ffcb2e', 18); this.say('go'); this.sliceDeal(b.i);
  },

  // ---- çizim
  sliceTripBack(x) {
    const S = this.slice_, { U, W, H, clock } = this, place = S.phase === 'harita' ? S.page : S.n / PAGE | 0; if (this.touch && place) paintSide(x, 'slice', W, H, place - 1); if (S.phase === 'harita') return;
    for (const w of S.wheels) if (this.items.some(i => i.wheel === w && i.on && !i.dead)) this.sliceWood(x, w);
    for (const i of this.items) if (!i.dead) {
      if (i.on === 'asma') { const X = i.px, n = 9, at = t => [X + (i.x - X) * t * t, -U * .02 + (i.y - i.r * .8 + U * .02) * t]; for (const [c, w] of [['#2c5a1c', .020], ['#6aa83a', .010]]) { x.strokeStyle = c; x.lineWidth = U * w; x.lineCap = 'round'; x.beginPath(); for (let k = 0; k <= n; k++) x.lineTo(...at(k / n)); x.stroke(); } for (let k = 1; k < n; k++) { const [a, b] = at(k / n), s = k % 2 ? 1 : -1; x.fillStyle = k % 3 ? '#4f9a30' : '#7cc04a'; x.beginPath(); x.ellipse(a + s * U * .022, b, U * .024, U * .011, s * .5, 0, TAU); x.fill(); } }
      if (i.on === 'balon') { x.strokeStyle = '#ffffffc0'; x.lineWidth = U * .005; x.beginPath(); x.moveTo(i.x, i.y - i.r * .7); x.quadraticCurveTo(i.x + i.r * .15, i.y - i.r * 1.1, i.x, i.y - i.r * 1.5); x.stroke(); if (!this.view?.scene?.slices) { x.fillStyle = i.c; x.beginPath(); x.ellipse(i.x, i.y - i.r * 2.5, i.r * .95, i.r * 1.1, 0, 0, TAU); x.fill(); } }
    }
    if (S.trip.wind) { const g = gustAt(S.trip.wind, clock), k = Math.min(1, Math.abs(g) * 2.4); x.lineCap = 'round'; for (let n = 0; n < 12; n++) { const y = H * (.2 + .7 * ((n * .37) % 1)), q = ((n * .61 + clock * Math.sign(g) * .5) % 1 + 1) % 1, X = q * (W + U * .4) - U * .2, l = U * (.1 + .12 * ((n * .71) % 1)); x.globalAlpha = .5 * k * Math.sin(q * Math.PI); x.strokeStyle = '#fff'; x.lineWidth = U * .006; x.beginPath(); x.moveTo(X, y); x.bezierCurveTo(X + l * .4, y - U * .02, X + l * .7, y + U * .02, X + l, y); x.stroke(); } x.globalAlpha = 1; }
  },
  sliceWood(x, w) { const { U } = this, e = Math.min(1, (this.clock - w.at) * 2), R = w.R * e; x.save(); x.translate(w.x, w.y); x.rotate(w.a); for (const [c, k, dy] of [['#00000040', .050, .012], ['#7a4a22', .046, 0], ['#b97c42', .026, -.004]]) { x.strokeStyle = c; x.lineWidth = U * k; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, R * .74, 0, TAU); x.stroke(); for (let n = 0; n < 6; n++) { const a = n / 6 * TAU; x.beginPath(); x.moveTo(Math.cos(a) * U * .03, Math.sin(a) * U * .03); x.lineTo(Math.cos(a) * R * .95, Math.sin(a) * R * .95); x.stroke(); } } const g = x.createRadialGradient(-U * .015, -U * .015, 0, 0, 0, U * .06); g.addColorStop(0, '#ffe9a0'); g.addColorStop(1, '#d6901c'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, U * .052, 0, TAU); x.fill(); x.restore(); },
  sliceTripTop(x) {
    const S = this.slice_, { U, W, H, clock } = this, tall = H > W; if (this.over || !S?.trip) return; if (S.phase === 'harita') { this.sliceMap(x); return; }
    // Yönlü kesim çizgisi
    for (const i of this.items) if (!i.dead && i.way != null) { x.save(); x.translate(i.x, i.y); x.rotate(i.way); const r = i.r * 1.55, k = .9 + .1 * Math.sin(clock * 6); x.lineCap = x.lineJoin = 'round'; for (const [c, w] of [['#0d2a4acc', .24], ['#fff36b', .12]]) { x.strokeStyle = c; x.lineWidth = i.r * w; x.beginPath(); x.moveTo(-r * k, 0); x.lineTo(r * k, 0); for (const s of [-1, 1]) { x.moveTo(s * (r * k - i.r * .34), -i.r * .30); x.lineTo(s * r * k, 0); x.lineTo(s * (r * k - i.r * .34), i.r * .30); } x.stroke(); } x.restore(); }
    if (S.trip.ban) for (const i of this.items) if (!i.dead && i.kind === S.trip.ban) this.sliceCross(x, i.x + i.r * .8, i.y - i.r * .8, i.r * .42);
    if (S.trip.dark && !S.end) this.sliceDark(x);
    const text = (t, X, Y, z, c = '#fff', max = W * .9) => { x.font = `700 ${z}px Rubik,system-ui,sans-serif`; const w = x.measureText(t).width; if (w > max) { z *= max / w; x.font = `700 ${z}px Rubik,system-ui,sans-serif`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = z * .22; x.strokeStyle = '#0d0a16'; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); };
    // Sipariş kartı
    // Yan duran küçük telefonda kart, puan ile "Oyunlar" düğmesinin arasına sığar.
    const list = Object.keys(S.trip.o), many = list.length + (S.trip.ban ? .7 : 0), room = tall ? W * .94 : W * .575 - U * .30, cw = Math.min(U * .165, (room - U * .04) / many), z = cw / (U * .165), r = U * .036 * z, full = cw * many + U * .04, X0 = tall ? W / 2 : Math.min(W * .46, W - U * .86, W * .575 - full / 2), Y0 = U * (tall ? .40 : .075); x.fillStyle = '#0d0a16b8'; x.beginPath(); x.roundRect(X0 - full / 2, Y0 - U * .055, full, U * .135, U * .035); x.fill();
    list.forEach((k, n) => { const X = X0 - full / 2 + U * .02 + cw * (n + .5), left = Math.max(0, S.need[k]); this.sliceIcon(x, k, X - U * .038 * z, Y0, r); if (left) text(left, X + U * .040 * z, Y0 + U * .003, U * .055 * z); else { x.strokeStyle = '#7dff9b'; x.lineWidth = U * .012; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(X + U * .016, Y0); x.lineTo(X + U * .034, Y0 + U * .018); x.lineTo(X + U * .064, Y0 - U * .018); x.stroke(); } });
    if (S.trip.ban) { const X = X0 + full / 2 - U * .065; this.sliceIcon(x, S.trip.ban, X, Y0, r); this.sliceCross(x, X + r * .7, Y0 - r * .7, r * .55); }
    const f = clamp(S.left / S.trip.t, 0, 1), low = S.left < 8; x.fillStyle = '#ffffff30'; x.beginPath(); x.roundRect(X0 - full / 2 + U * .02, Y0 + U * .050, full - U * .04, U * .016, U * .008); x.fill(); if (f > .02) { x.fillStyle = low ? Math.sin(clock * 12) > 0 ? '#ff3d5a' : '#ff9aa8' : S.left < S.trip.t * .4 ? '#ffb02e' : '#7dff9b'; x.beginPath(); x.roundRect(X0 - full / 2 + U * .02, Y0 + U * .050, (full - U * .04) * f, U * .016, U * .008); x.fill(); }
    if (S.end) { const k = Math.min(1, S.end * 4), t = S.n + 1 >= TRIP.length ? word(21) : S.n + 1 === PAGE ? word(19) : S.n + 1 === PAGE * 2 ? word(20) : word(17); text(t, W / 2, H * .36, U * .1 * k, '#ffcb2e', W * .86); }
    else if (S.fresh < 4.2) { x.globalAlpha = Math.min(1, (4.2 - S.fresh) * 2); text(`${word(0, { n: S.n + 1 })}: ${word(S.trip.hint)}`, tall ? W / 2 : X0, Y0 + U * (tall ? .15 : .215), U * (tall ? .05 : .046), '#fff', tall ? W * .92 : Math.min(W * .62, U * 1.1)); x.globalAlpha = 1; }
  },
  sliceIcon(x, k, X, Y, r) {
    if (k === 'üçlü') { for (const [a, b, q] of [[-.7, .35, 'portakal'], [.7, .35, 'elma'], [0, -.5, 'limon']]) this.sliceIcon(x, q, X + a * r * .8, Y + b * r * .9, r * .62); x.strokeStyle = '#fff'; x.lineWidth = r * .16; x.lineCap = 'round'; x.beginPath(); x.moveTo(X - r * 1.3, Y + r * .7); x.lineTo(X + r * 1.3, Y - r * .5); x.stroke(); return; }
    if (k === 'ceviz' || k === 'ceviz2') { const g = x.createRadialGradient(X - r * .3, Y - r * .35, r * .1, X, Y, r); g.addColorStop(0, '#b67a46'); g.addColorStop(1, '#5a3418'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.fillStyle = '#2f190b'; for (const [a, b] of [[-.25, -.2], [.25, -.2], [0, .2]]) { x.beginPath(); x.arc(X + a * r, Y + b * r, r * .13, 0, TAU); x.fill(); } if (k === 'ceviz2') { x.strokeStyle = '#fff8e0'; x.lineWidth = r * .16; x.beginPath(); x.moveTo(X - r * .9, Y + r * .2); x.lineTo(X - r * .3, Y - r * .15); x.lineTo(X + r * .2, Y + r * .25); x.lineTo(X + r * .9, Y - r * .1); x.stroke(); } return; }
    const big = k === 'dev', s = r * (big ? 1.15 : 1) * 2.5; x.drawImage(sprite(big ? 'karpuz' : k), X - s / 2, Y - s / 2, s, s);
  },
  sliceCross(x, X, Y, r) { x.fillStyle = '#ff2f4a'; x.strokeStyle = '#fff'; x.lineWidth = r * .22; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.stroke(); x.lineCap = 'round'; x.lineWidth = r * .3; x.beginPath(); for (const s of [-1, 1]) { x.moveTo(X - r * .42, Y - s * r * .42); x.lineTo(X + r * .42, Y + s * r * .42); } x.stroke(); },
  // Karanlık: parmağın çevresi aydınlıktır, meyveler hafifçe parlar.
  sliceDark(x) {
    const { U, W, H, clock } = this, S = this.slice_, c = S.night ||= document.createElement('canvas'), k = 160 / Math.max(W, H), w = Math.ceil(W * k), h = Math.ceil(H * k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const q = c.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); q.fillStyle = `rgba(4,6,26,${.86 * Math.min(1, S.fresh / 1.5)})`; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-out';
    const hole = (X, Y, r, a) => { const g = q.createRadialGradient(X * k, Y * k, 0, X * k, Y * k, r * k); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.55, `rgba(0,0,0,${a * .8})`); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect((X - r) * k, (Y - r) * k, r * 2 * k, r * 2 * k); };
    for (const p of S.light || []) hole(p.x, p.y, U * .42, 1); hole(U * .2, H, U * .4, .8); for (const i of this.items) if (!i.dead) hole(i.x, i.y, i.r * 1.9, .34 + .1 * Math.sin(clock * 3 + i.r)); x.imageSmoothingEnabled = true; x.drawImage(c, 0, 0, W, H);
  },
  sliceMap(x) {
    const S = this.slice_, { U, W, H } = this, tones = ['#37b24d', '#1c9bd8', '#5b4bd6']; x.save(); x.fillStyle = '#0b1a2a90'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; const ask = word(16); let z = U * .06; x.font = `700 ${z}px Rubik,system-ui,sans-serif`; const wide = x.measureText(ask).width, max = H > W ? W * .92 : W * .6; if (wide > max) { z *= max / wide; x.font = `700 ${z}px Rubik,system-ui,sans-serif`; } x.lineJoin = 'round'; x.lineWidth = z * .22; x.strokeStyle = '#0d0a16'; const ty = H * (H > W ? .40 : .44) - U * .17; x.strokeText(ask, W / 2, ty); x.fillStyle = '#fff'; x.fillText(ask, W / 2, ty);
    for (const b of this.sliceSigns()) {
      const turn = b.i < 0, ok = b.i < S.reach.length, last = b.i === S.reach.length - 1, r = b.r * (last ? 1 + .05 * Math.sin(this.clock * 5) : 1), to = (S.page + 1) % tones.length; x.globalAlpha = ok ? 1 : .55; x.beginPath(); turn ? x.roundRect(b.x - r, b.y - r, r * 2, r * 2, r * .5) : x.arc(b.x, b.y, r, 0, TAU); x.fillStyle = turn ? tones[to] : ok ? tones[S.page] : '#5b6785'; x.fill(); x.strokeStyle = last ? '#ffcb2e' : '#fff'; x.lineWidth = r * .12; x.stroke(); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = 'round';
      if (turn) { x.save(); x.translate(b.x, b.y); x.lineWidth = r * .14; if (to === 0) { for (let n = 0; n < 5; n++) { x.rotate(TAU / 5); x.beginPath(); x.ellipse(0, -r * .38, r * .2, r * .3, 0, 0, TAU); x.fill(); } x.fillStyle = '#ffcb2e'; x.beginPath(); x.arc(0, 0, r * .18, 0, TAU); x.fill(); } else if (to === 1) for (const y of [-.35, 0, .35]) { x.beginPath(); for (let n = 0; n <= 16; n++) x.lineTo((n / 8 - 1) * r * .6, (y + .1 * Math.sin(n / 16 * TAU * 1.5)) * r); x.stroke(); } else { x.beginPath(); x.arc(0, 0, r * .55, .6, .6 + TAU * .62); x.arc(r * .22, -r * .14, r * .42, 4.1, .9, true); x.closePath(); x.fill(); } x.restore(); }
      else { x.font = `800 ${r * .95}px Baloo, Poppins, system-ui, sans-serif`; x.fillText(b.i + 1, b.x, b.y + r * .06); if (!ok) { x.globalAlpha = .9; x.fillStyle = x.strokeStyle = '#ffcb2e'; x.beginPath(); x.roundRect(b.x + r * .35, b.y + r * .42, r * .5, r * .4, r * .08); x.fill(); x.beginPath(); x.arc(b.x + r * .6, b.y + r * .42, r * .16, Math.PI, 0); x.lineWidth = r * .08; x.stroke(); } }
      x.globalAlpha = 1; if (S.pick === b.i && S.hold && S.hold < 90) { x.beginPath(); x.arc(b.x, b.y, r * (turn ? 1.45 : 1.2), -TAU / 4, -TAU / 4 + Math.min(1, S.hold / (this.touch ? .45 : 1)) * TAU); x.strokeStyle = '#ffcb2e'; x.lineWidth = r * .16; x.stroke(); }
    } x.restore();
  },
});
