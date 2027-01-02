// Balon patlat'ın yolculuğu: otuz bölüm, üç yer (yaz çayırı, bulutların üstü, gece lunaparkı). Her bölümde bir balon siparişi vardır; çoğu bölüm yeni bir balon ya da hareket getirir.
// Kaçan balon can götürmez. Dikenli balon ve biten süre can götürür; bölüm yine sürer. Üç can da biterse aynı bölüm bir dahaki denemede biraz kolaylaşır, böylece her bölüm geçilebilir.
import { T, fill } from '../i18n/oyun.js';
import { Game, sticker } from './games.js';
import { COLORS, GOLD, MARKS, mark } from './balloons.js';
import { paintSide } from './fon.js';
import { gustAt } from './slice-trip.js';
import { PAGE, mapDraw, mapStep, star } from './trip-map.js';
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pick = a => a[Math.random() * a.length | 0], KEY = 'balon-yolculuk', TONES = ['#37b24d', '#e0719a', '#5b4bd6'];
const SPECIAL = ['altın', 'yıldızlı', 'kaçak', 'çift', 'dev', 'sıra'], TIPS = [4, 8, 12, 16, 20], BUSY = 12, PAIR = 1.5, FULL = 3.4, segD = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
export const SPIKE = '#3a2f55';
// o: sipariş (n: herhangi bir balon, c0-c4: renkler, "dev": dev balona dokunuş, "sıra": sayı takımı), t: süre, w: balonların arası, b: dikenli balon payı, kat: iç içe balon payı.
// via: geliş yolu (alt, üst, demet, şiş), wind: rüzgâr, cloud: önden geçen bulutlar, dark: karanlık, wheel: dönme dolap, shift: renk değiştiren pay, num: takımın en büyük sayısı (0: birden başlar), hint: o bölümde anlatılan söz.
const L = (hint, t, o, more) => ({ hint, t, o, w: [.45, .85], b: 0, kat: 0, shift: 0, via: ['alt'], v: [.2, .3], ...more });
export const TRIP = [
  L(1, 30, { n: 12 }),
  L(2, 30, { c0: 7, c1: 7 }),
  L(3, 30, { c2: 8, 'altın': 4 }),
  L(4, 39, { n: 30 }, { via: ['demet'], w: [.9, 1.5] }),
  L(5, 32, { c1: 9, c3: 9 }, { b: .18 }),
  L(6, 36, { c0: 9, c4: 9 }, { kat: .5 }),
  L(7, 40, { c2: 10, c3: 10 }, { wind: .5, b: .12 }),
  L(8, 45, { n: 34, 'yıldızlı': 3 }, { b: .14 }),
  L(9, 23, { 'kaçak': 7, c0: 9 }, { b: .1 }),
  L(10, 26, { c1: 10, dev: 12 }, { b: .14 }),
  L(11, 44, { c4: 11, c0: 11 }, { via: ['üst'], b: .1 }),
  L(12, 37, { 'sıra': 4, n: 10 }, { w: [.9, 1.5] }),
  L(13, 27, { 'çift': 6, c3: 9 }, { b: .1 }),
  L(14, 39, { c2: 11, c1: 11 }, { cloud: true, b: .14 }),
  L(15, 45, { n: 30 }, { via: ['şiş'], b: .16, w: [.5, .9] }),
  L(4, 42, { c0: 13, c3: 13 }, { via: ['demet'], b: .2, kat: .15, w: [.9, 1.5] }),
  L(7, 23, { c4: 11, 'altın': 5 }, { wind: .8, via: ['üst', 'alt'], b: .14 }),
  L(12, 40, { 'sıra': 4, c1: 9 }, { num: 20, wind: .4, b: .1, w: [.7, 1.2] }),
  L(9, 38, { 'kaçak': 8, 'çift': 5 }, { cloud: true, b: .14 }),
  L(10, 31, { c2: 11, 'yıldızlı': 2, dev: 15 }, { cloud: true, b: .16 }),
  L(16, 40, { c0: 11, c4: 11 }, { dark: true, b: .1 }),
  L(17, 36, { c1: 11, c3: 11 }, { wheel: true, b: .25, via: [] }),
  L(18, 34, { c0: 10, c2: 10 }, { shift: .7, b: .1 }),
  L(12, 52, { 'sıra': 5, n: 12 }, { num: 99, dark: true, b: .12, w: [.8, 1.3] }),
  L(8, 46, { n: 50, 'yıldızlı': 5 }, { b: .16, via: ['alt', 'demet'], w: [.6, 1] }),
  L(13, 36, { 'çift': 8, c4: 9 }, { dark: true, wind: .5, b: .12 }),
  L(15, 36, { c3: 11, c1: 11 }, { via: ['şiş'], b: .2, shift: .25, w: [.45, .8] }),
  L(17, 33, { c0: 11, 'altın': 4, 'kaçak': 5 }, { wheel: true, b: .2, w: [.9, 1.4] }),
  L(18, 40, { c1: 13, c2: 13 }, { shift: .6, via: ['üst', 'alt'], wind: .5, b: .18 }),
  L(10, 47, { c0: 12, c3: 12, 'yıldızlı': 3, 'kaçak': 4, dev: 18 }, { via: ['alt', 'demet'], b: .18, kat: .15, w: [.5, .9] }),
];
export const tripLoad = () => { try { const a = JSON.parse(localStorage.getItem(KEY)), n = a?.stars?.length; if (Array.isArray(a?.stars) && Array.isArray(a.pts) && a.pts.length === n && n <= TRIP.length && a.stars.every(s => s > 0 && s < 4) && a.pts.every(p => Number.isInteger(p) && p >= 0)) return a; } catch { /* kayıt yok ya da bozuk */ } return { stars: [], pts: [] }; };
const keep = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* depo kapalı, yolculuk yine oynanır */ } }, sum = a => a.reduce((p, q) => p + q, 0), word = (n, v) => v ? fill(T.popWords[n], v) : T.popWords[n];
// Bu oturumda üç canı da biten bölümler: her seferinde süre uzar, dikenli balon azalır.
const tries = {};
export const eased = (R, k) => k ? { ...R, t: Math.round(R.t * (1 + .15 * k)), b: R.b * Math.max(0, 1 - .3 * k), wind: (R.wind || 0) * Math.max(.3, 1 - .2 * k) } : R;
const own = i => i.type !== 'diken', mid = i => ({ x: i.x, y: i.y - i.r * .14 });

Object.assign(Game.prototype, {
  popTripStart() { const save = tripLoad(), n = Math.min(save.stars.length, TRIP.length - 1), S = this.pop_ = { gifts: [], save, page: n / PAGE | 0, pick: null, hold: 0, phase: 'harita', size: this.W }; if (!save.stars.length) this.popDeal(0); else this.score = sum(save.pts); return S; },
  popDeal(n) {
    const S = this.pop_, R = S.trip = eased(TRIP[n], tries[n] || 0), a = S.save.pts; this.items = []; this.next = 1.1; this.lives = 3;
    Object.assign(S, { n, phase: 'oyna', need: { ...R.o }, left: R.t, end: 0, fresh: 0, lost: 0, safe: 1, rest: {}, wheel: null, base: sum(a) - (a[n] || 0), set: 0 }); this.score = S.base;
  },
  popLeft() { return sum(Object.values(this.pop_.need).map(v => Math.max(0, v))); },
  // Balonların durabileceği alan: üstteki kart ile düğmelerin altı, maskotun üstü.
  popRoom(r) { const { U, W, H } = this, tall = H > W; return { x0: r + U * .05, x1: W - r - U * .05, y0: U * (tall ? .60 : .36) + r, y1: H - r * 1.5 - U * (tall ? .22 : .06) }; },
  // Boş yer: sekiz denemeden ekrandaki balonlara en uzak olanı.
  popSpot(r) { const B = this.popRoom(r), live = this.items.filter(i => !i.dead); let best = null, far = -1e9; for (let n = 0; n < 12; n++) { const p = { x: rnd(B.x0, B.x1), y: rnd(B.y0, B.y1) }, d = Math.min(9e9, ...live.map(i => Math.hypot(i.x - p.x, i.y - p.y) - i.r)); if (d > far) { far = d; best = p; } } return best; },
  popLane(r, top) { const { U, W, H } = this, e = r + U * .035, near = this.items.filter(i => !i.dead && (top ? i.y < H * .4 : i.y > H * .65)); let best = W / 2, far = -1e9; for (let n = 0; n < 6; n++) { const x = rnd(e, W - e), d = Math.min(9e9, ...near.map(i => Math.hypot(i.x - x, i.y - (top ? -r : H + r)) - i.r)); if (d > far) { far = d; best = x; } } return best; },
  // Renk: çoğu siparişten, kalanı rastgele.
  popColour() { const N = this.pop_.need, want = COLORS.map((_, c) => c).filter(c => N['c' + c] > 0); return want.length && Math.random() < .66 ? pick(want) : Math.random() * COLORS.length | 0; },
  popMake(o) {
    const { U, H } = this, R = this.pop_.trip, type = o.type ?? '', c = o.c ?? this.popColour(), r = o.r ?? U * rnd(.085, .112), i = { own: true, type, c, gold: type === 'altın', r, x: this.W / 2, y: H + r, vy: U * rnd(...R.v), w: rnd(0, TAU), a: 0, left: type === 'dev' ? 3 : type === 'kat' ? 2 : 1, hitAt: -9, age: 0, on: '', ...o };
    i.c = c; i.col = type === 'altın' ? GOLD : type === 'diken' ? SPIKE : COLORS[c]; i.kind = 'balon' + (type === 'altın' ? 9 : c); this.items.push(i); return i;
  },
  // Sıradan balon: dikenli, iç içe ya da renk değiştiren de olabilir.
  popPlain(o) {
    const S = this.pop_, R = S.trip; if (Math.random() < R.b) return this.popMake({ type: 'diken', ...o }); if (Math.random() < R.kat) return this.popMake({ type: 'kat', ...o, r: this.U * .125 });
    const i = this.popMake(o); if (Math.random() < R.shift) { const want = COLORS.map((_, c) => c).filter(c => S.need['c' + c] > 0); if (want.length) i.c = pick(want); i.turn = [i.c, (i.c + 1 + (Math.random() * 4 | 0)) % 5]; i.beat = rnd(0, 1.3); i.vy *= .7; } return i;
  },
  popSend(via) {
    const { U, H } = this, r = U * rnd(.085, .112);
    if (via === 'üst') this.popPlain({ r, x: this.popLane(r, true), y: -r, vy: -U * rnd(.17, .27) });
    else if (via === 'şiş') this.popPlain({ r: r * .35, full: r * 1.3, ...this.popSpot(r), vy: 0, on: 'şiş' });
    else if (via === 'demet') {
      const q = U * .088, x = clamp(this.popLane(q * 2.1), q * 2.2, this.W - q * 2.2), vy = U * rnd(.17, .24), w = rnd(0, TAU), b = {}; let bad = false;
      for (const [dx, dy] of [[-1.02, 0], [1.02, 0], [0, -1.5]]) { const i = this.popPlain({ r: q, x: x + dx * q, y: H + q * 2.4 + dy * q, vy, w }); i.bunch = b; i.r = q; if (i.type === 'diken') { if (bad) { this.items.pop(); this.popMake({ r: q, x: i.x, y: i.y, vy, w, bunch: b }); } bad = true; } }
    } else this.popPlain({ r, x: this.popLane(r), y: H + r });
  },
  // Siparişteki özel balonlar sırayla gelir; aynı türden ekranda en çok bir tane (kaçakta iki) bulunur.
  popSpecial(dt) {
    const S = this.pop_, { U, W, H } = this, live = this.items.filter(i => !i.dead);
    for (const k of SPECIAL) {
      if (!(S.need[k] > 0)) continue; S.rest[k] = (S.rest[k] ?? { 'sıra': 1, 'çift': 1.2, 'kaçak': 1.4, 'altın': 1.6, 'yıldızlı': 3, dev: 4 }[k]) - dt; if (S.rest[k] > 0) continue; const on = live.filter(i => (k === 'çift' ? !!i.mate : k === 'sıra' ? i.type === 'sayı' : i.type === k)).length; if (on >= (k === 'kaçak' ? 2 : 1)) continue;
      if (k === 'altın') { const r = U * .078; this.popMake({ type: k, r, x: this.popLane(r), y: H + r, vy: U * rnd(.38, .46) }); S.rest[k] = rnd(.6, 1.4); }
      else if (k === 'yıldızlı') { if (live.filter(own).length < 4) { S.rest[k] = .4; continue; } const r = U * .1; this.popMake({ type: k, r, x: this.popLane(r), y: H + r, vy: U * .27 }); S.rest[k] = rnd(2.5, 4); }
      else if (k === 'dev') { const r = U * .185; this.popMake({ type: k, r, x: this.popLane(r), y: H + r, vy: U * .17 }); S.rest[k] = rnd(.8, 1.8); }
      else if (k === 'kaçak') { const r = U * .085, p = this.popSpot(r); this.popMake({ type: k, r, x: Math.random() < .5 ? -r : W + r, y: p.y, vy: 0, on: 'kaçak', go: Math.atan2(H * .5 - p.y, p.x < W / 2 ? 1 : -1), bend: rnd(-1, 1) }); S.rest[k] = rnd(.7, 1.5); }
      else if (k === 'çift') { const r = U * .085, c = this.popColour(), half = Math.min(U * .2, W * .2), x = rnd(r + half + U * .04, W - r - half - U * .04), vy = U * rnd(.17, .23), a = this.popMake({ c, r, x: x - half, y: H + r, vy }), b = this.popMake({ c, r, x: x + half, y: H + r, vy, w: a.w }); a.mate = b; b.mate = a; S.rest[k] = rnd(.6, 1.4); }
      else { const n = S.set++ ? 5 : 4, top = S.trip.num || 0, l = new Set(); while (l.size < n) l.add(top ? 1 + (Math.random() * top | 0) : l.size + 1); [...l].sort((a, b) => a - b).forEach((no, q) => { const r = U * .092, p = this.popSpot(r); this.popMake({ type: 'sayı', no, c: q % 5, r, ...p, px: p.x, py: p.y, vy: 0, on: 'dur' }); }); S.rest[k] = .7; }
    }
  },
  // Dönme dolap: sekiz balon bir tekerleğin çevresinde döner, istenen renk kalmayınca yenileri takılır.
  popWheel() {
    const { U, W, H } = this, S = this.pop_, tall = H > W; if (S.wheel && this.items.some(i => i.on === 'dolap' && !i.dead && own(i) && (S.need['c' + i.c] > 0 || S.need.n > 0))) return; for (const i of this.items) if (i.on === 'dolap') i.dead = true;
    const w = S.wheel = { x: W / 2, y: tall ? H * .56 : H * .60, R: Math.min(U * .32, W * .36), v: (S.wheel?.v > 0 ? -1 : 1) * rnd(.5, .75), a: S.wheel?.a || 0 }; let bad = 0; for (let k = 0; k < 8; k++) { const spike = Math.random() < S.trip.b && bad < 3; if (spike) bad++; const p = { r: U * .074, on: 'dolap', k: k / 8 * TAU, vy: 0, x: w.x, y: w.y }; this.popMake(spike ? { type: 'diken', ...p } : p); }
  },
  popMove(i, dt) {
    const { U, W, H } = this, S = this.pop_; i.age += dt; i.w += dt * 2;
    if (i.turn) { i.beat += dt; const n = (i.beat / 1.3 | 0) % 2, c = i.turn[n]; if (c !== i.c) { i.c = c; i.col = COLORS[c]; i.kind = 'balon' + c; i.hitAt = this.clock; } }
    if (i.on === 'şiş') { const k = i.age / FULL; i.r = i.full * (.35 + .65 * Math.min(1, k)); i.a = k > .8 ? Math.sin(i.age * 46) * .07 : Math.sin(i.w) * .08; if (k > 1.08) { i.dead = true; this.popped(i.x, mid(i).y, i.col, i.r * .8); this.say('pop', .7); } return; }
    if (i.on === 'kaçak') { const v = U * .52; i.bend += (Math.sin(i.age * 2.3 + i.w) * 3 - i.bend) * Math.min(1, dt * 4); i.go += i.bend * dt; i.x += Math.cos(i.go) * v * dt; i.y += Math.sin(i.go) * v * dt; const B = this.popRoom(i.r); if (i.age > .5 && i.age < 8) { if (i.x < B.x0 && Math.cos(i.go) < 0 || i.x > B.x1 && Math.cos(i.go) > 0) i.go = Math.PI - i.go; if (i.y < B.y0 && Math.sin(i.go) < 0 || i.y > B.y1 && Math.sin(i.go) > 0) i.go = -i.go; } i.a = i.go + TAU / 4; if (i.age > 8 && (i.x < -i.r * 2 || i.x > W + i.r * 2 || i.y < -i.r * 2 || i.y > H + i.r * 2)) i.dead = true; if (i.age > 11) i.dead = true; if ((i.puff = (i.puff || 0) - dt) < 0) { i.puff = .07; this.bits.push({ x: i.x - Math.cos(i.go) * i.r * 1.4, y: i.y - Math.sin(i.go) * i.r * 1.4, vx: -Math.cos(i.go) * U * .2, vy: -Math.sin(i.go) * U * .2, r: U * .008, c: '#ffffff', age: 0, life: .35 }); } return; }
    if (i.on === 'dur') { i.x = i.px + Math.sin(i.w * .5) * U * .012; i.y = i.py + Math.sin(i.w * .7) * U * .014; i.a = Math.sin(i.w * .6) * .06; return; }
    if (i.on === 'dolap') { const w = S.wheel, e = Math.min(1, i.age * 2); i.x = w.x + Math.cos(w.a + i.k) * w.R * e; i.y = w.y + Math.sin(w.a + i.k) * w.R * e; i.a = Math.sin(i.w) * .06; return; }
    i.y -= i.vy * dt; const e = i.bunch || i.mate ? 0 : U * .06; i.x += Math.sin(i.w) * e * dt; if (S.trip.wind) i.x += gustAt(S.trip.wind, this.clock) * U * .55 * dt; if (!i.bunch) i.x = clamp(i.x, i.r, W - i.r); i.a = Math.sin(i.w) * .12; if (i.vy >= 0 ? i.y < -i.r * 1.4 || this.popFade(i) <= 0 : i.y > H + i.r * 1.4) i.dead = true;
  },
  // Patlayan balon siparişe yazılır. Döndürdüğü true: o balon isteniyordu.
  popFill(k) { const N = this.pop_.need; if (!(N[k] > 0)) return false; N[k]--; return true; },
  popCount(i) { if (!own(i) || i.type === 'sayı' || i.type === 'dev') return false; return SPECIAL.includes(i.type) && this.popFill(i.type) || this.popFill('c' + i.c) && !i.gold || this.popFill('n'); },
  popTap(i, hand) {
    const { U } = this, S = this.pop_, c = mid(i), rest = this.clock - i.hitAt;
    if (i.type === 'diken') {
      // Duran parmağa kendiliğinden değen ya da başka bir balonla üst üste duran dikenli balon sayılmaz.
      if (S.safe > 0 || hand.good || !hand.h.tap && Math.hypot(hand.h.l[8].x - hand.h.p[8].x, hand.h.l[8].y - hand.h.p[8].y) < U * .35 * hand.dt) return; i.dead = true; S.safe = 1.4; S.lost++; this.hurt(c.x, c.y); this.lose(); return;
    }
    if (i.type === 'sayı') {
      const first = this.items.filter(o => o.type === 'sayı' && !o.dead).sort((a, b) => a.no - b.no)[0]; if (first !== i) { if (rest < .7 || S.safe > 0) return; i.hitAt = this.clock; first.hitAt = this.clock; this.pops.push({ t: word(25, { n: first.no }), x: clamp(c.x, U * .25, this.W - U * .25), y: c.y - i.r * 1.4, age: -.4, c: '#ffcb2e' }); this.say('bonk'); return; }
      this.popBurst(i); S.safe = Math.max(S.safe, .25); if (!this.items.some(o => o.type === 'sayı' && !o.dead)) { this.popFill('sıra'); this.gain(5, c.x, c.y - U * .08); this.burst(c.x, c.y, GOLD, 26, 1.3); this.say('star'); } return;
    }
    if (i.type === 'dev') { if (rest < .28) return; this.popFill('dev'); if (i.left > 1) { i.left--; i.hitAt = this.clock; i.r *= .87; i.y -= U * .02; this.gain(1, i.x, i.y - i.r); this.burst(i.x, i.y, i.col, 12); this.say('bounce'); return; } this.popBurst(i); return; }
    if (i.type === 'kat' && i.left > 1) { i.left = 1; i.hitAt = this.clock; this.popped(c.x, c.y, '#dff4ff', i.r); i.r *= .74; this.say('pop', .8); return; } if (i.type === 'kat' && rest < .22) return;
    this.popCount(i); this.popBurst(i);
    if (i.mate) { if (i.mate.dead) { if (i.last) { this.popFill('çift'); this.gain(3, c.x, c.y - U * .07); this.burst(c.x, c.y, GOLD, 20, 1.2); this.say('star'); } } else { i.mate.last = true; i.mate.until = this.clock + PAIR; i.mate.vy *= .4; } }
  },
  popTrip(dt, hands) {
    const S = this.pop_ || this.popTripStart(), { U, W } = this; this.stars = this.mode?.stars; if (S.size !== W) { S.size = W; S.wheel = null; S.sky = null; this.items = []; this.next = .5; }
    if (S.phase === 'harita') { const n = mapStep(this, S, dt, hands.filter(h => !h.lost).map(h => ({ ...h.l[8], tap: h.tap })), Math.min(TRIP.length, S.save.stars.length + 1), TRIP.length); if (n !== null) this.popDeal(n); return; }
    if (S.end) { S.end += dt; for (const i of this.items) this.popMove(i, dt); if (S.end > 2.7) { if (S.n + 1 >= TRIP.length) this.finish(); else this.popDeal(S.n + 1); } return; }
    const R = S.trip; S.fresh += dt; S.safe = Math.max(0, S.safe - dt); S.left -= dt; S.light = hands.filter(h => !h.lost).map(h => ({ ...h.l[8] }));
    if (!this.popLeft()) { this.popDone(); return; }
    if (S.left <= 0) { S.left = 15; S.lost++; this.pops.push({ t: word(21), x: W / 2, y: this.H * .45, age: -.6, c: '#ff5a6e' }); this.lose(); if (this.over) { tries[S.n] = (tries[S.n] || 0) + 1; return; } }
    if (S.wheel) S.wheel.a += S.wheel.v * dt; if (R.wheel) this.popWheel(); this.popSpecial(dt);
    if (R.via.length && this.next <= 0) { this.next = rnd(...R.w) * Math.min(1.15, 1.1 * U / W + .42); if (this.items.filter(i => !i.dead).length < BUSY) this.popSend(pick(R.via)); }
    const list = hands.filter(h => !h.lost).map(h => ({ h, dt, good: false })), hit = (h, i) => { const c = mid(i); return (i.type === 'diken' ? [8] : TIPS).some(k => segD(c, h.p[k], h.l[k]) < i.r * (i.type === 'diken' ? .72 : i.type === 'kaçak' ? 1.1 : .88)); }; for (const q of list) q.good = this.items.some(i => !i.dead && own(i) && this.popFade(i) >= .4 && hit(q.h, i));
    for (const i of this.items) {
      if (i.dead) continue; this.popMove(i, dt); if (i.dead) continue; if (i.boom && (i.type === 'sayı' || i.type === 'dev')) i.boom = undefined; if (i.boom) { if (this.clock >= i.boom) { if (own(i)) this.popCount(i); this.popBurst(i, false); } continue; }
      if (i.until && this.clock > i.until) { i.until = 0; i.last = false; i.vy = U * .9; } if (this.popFade(i) < .4) continue; const q = list.find(q => hit(q.h, i)); if (q) { this.popTap(i, q); if (this.over) { tries[S.n] = (tries[S.n] || 0) + 1; return; } }
    }
    this.items = this.items.filter(i => !i.dead);
  },
  popDone() {
    const S = this.pop_, { W, H } = this, k = S.left / S.trip.t, stars = S.lost ? 1 : k >= .3 ? 3 : 2, a = S.save; S.end = .001; S.got = stars; delete tries[S.n]; for (const i of this.items) { i.dead = true; if (own(i) && this.popFade(i) > .4) this.popped(mid(i).x, mid(i).y, i.col, i.r); } S.wheel = null; this.gain(stars * 5, W / 2, H * .5); const pts = this.score - S.base;
    a.stars[S.n] = Math.max(a.stars[S.n] || 0, stars); a.pts[S.n] = Math.max(a.pts[S.n] || 0, pts); keep(a); this.score = sum(a.pts); this.confetti(); this.confetti(); this.say('level'); this.say('cheer');
  },

  // ---- çizim
  popTripBack(x) {
    const S = this.pop_, { U, W, H, clock } = this, place = S.phase === 'harita' ? S.page : S.n / PAGE | 0; if (this.touch) paintSide(x, 'pop', W, H, place); if (S.phase === 'harita') return;
    if (S.wheel) this.popRim(x, S.wheel);
    for (const i of this.items) if (i.mate && !i.dead && !i.mate.dead && i.x < i.mate.x) { const a = i, b = i.mate, y = a.y + a.r * 1.25; for (const [c, w] of [['#7a2a10', .016], ['#ffd23c', .009]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.moveTo(a.x, y); x.quadraticCurveTo((a.x + b.x) / 2, y + U * .09 + Math.sin(clock * 3) * U * .01, b.x, b.y + b.r * 1.25); x.stroke(); } }
    const seen = new Set(); for (const i of this.items) if (i.bunch && !seen.has(i.bunch)) { seen.add(i.bunch); const l = this.items.filter(o => o.bunch === i.bunch && !o.dead); if (l.length < 2) continue; const X = l.reduce((s, o) => s + o.x, 0) / l.length, Y = Math.max(...l.map(o => o.y)) + i.r * 2.5; x.strokeStyle = '#ffffffc0'; x.lineWidth = U * .004; for (const o of l) { x.beginPath(); x.moveTo(o.x, o.y + o.r * 1.1); x.quadraticCurveTo(o.x, Y - i.r * .6, X, Y); x.stroke(); } x.fillStyle = '#ff4f8b'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(X + s * U * .017, Y, U * .018, U * .011, s * .5, 0, TAU); x.fill(); } }
    if (S.trip.wind) { const g = gustAt(S.trip.wind, clock), k = Math.min(1, Math.abs(g) * 2.4); x.lineCap = 'round'; for (let n = 0; n < 12; n++) { const y = H * (.2 + .7 * ((n * .37) % 1)), q = ((n * .61 + clock * Math.sign(g) * .5) % 1 + 1) % 1, X = q * (W + U * .4) - U * .2, l = U * (.1 + .12 * ((n * .71) % 1)); x.globalAlpha = .5 * k * Math.sin(q * Math.PI); x.strokeStyle = '#fff'; x.lineWidth = U * .006; x.beginPath(); x.moveTo(X, y); x.bezierCurveTo(X + l * .4, y - U * .02, X + l * .7, y + U * .02, X + l, y); x.stroke(); } x.globalAlpha = 1; }
  },
  // Işıklı dönme dolap
  popRim(x, w) {
    const { U, H, clock } = this, { R } = w; x.save(); x.lineCap = 'round'; for (const s of [-1, 1]) for (const [c, k] of [['#3b2468', .030], ['#8f6be0', .014]]) { x.strokeStyle = c; x.lineWidth = U * k; x.beginPath(); x.moveTo(w.x, w.y); x.lineTo(w.x + s * R * .62, Math.min(H, w.y + R * 1.5)); x.stroke(); } x.translate(w.x, w.y); x.rotate(w.a);
    for (const [c, k] of [['#2b1850', .030], ['#b98cff', .016], ['#f4e6ff', .005]]) { x.strokeStyle = c; x.lineWidth = U * k; for (const q of [.99, .62]) { x.beginPath(); x.arc(0, 0, R * q, 0, TAU); x.stroke(); } for (let n = 0; n < 8; n++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(n / 8 * TAU) * R, Math.sin(n / 8 * TAU) * R); x.stroke(); } }
    for (let n = 0; n < 40; n++) { const a = n / 40 * TAU, on = (n + (clock * 6 | 0)) % 4 < 2, X = Math.cos(a) * R * .99, Y = Math.sin(a) * R * .99; if (on) { x.fillStyle = '#ffd86040'; x.beginPath(); x.arc(X, Y, U * .016, 0, TAU); x.fill(); } x.fillStyle = on ? '#fff2b0' : '#a8742a'; x.beginPath(); x.arc(X, Y, U * .006, 0, TAU); x.fill(); } const g = x.createRadialGradient(-U * .015, -U * .015, 0, 0, 0, U * .05); g.addColorStop(0, '#fff3b8'); g.addColorStop(1, '#e0921c'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, U * .042, 0, TAU); x.fill(); x.restore();
  },
  popText(x, t, X, Y, z, c = '#fff', max = this.W * .9) { const font = () => { x.font = `700 ${z}px Rubik,system-ui,sans-serif`; }; font(); const w = x.measureText(t).width; if (w > max) { z *= max / w; font(); } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = z * .22; x.strokeStyle = '#0d0a16'; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); },
  popTripTop(x, scene) {
    const S = this.pop_, { U, W, H, clock } = this, tall = H > W; if (this.over || !S) return; if (S.phase === 'harita') { mapDraw(this, x, S, { open: Math.min(TRIP.length, S.save.stars.length + 1), stars: S.save.stars, tones: TONES, ask: word(19) }); return; }
    if (!scene) for (const i of this.items) if (i.type === 'diken') this.popSpike(x, mid(i).x, mid(i).y, i.r);
    for (const i of this.items) if (i.type === 'sayı' && !i.dead) { const t = clock - i.hitAt, k = t < .5 ? 1 + .3 * Math.sin(t * 20) * (1 - t * 2) : 1; this.popText(x, i.no, mid(i).x, mid(i).y, i.r * 1.02 * k); } else if (i.until && !i.dead) { const c = mid(i); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.lineCap = 'round'; x.beginPath(); x.arc(c.x, c.y, i.r * 1.2, -TAU / 4, -TAU / 4 + TAU * clamp((i.until - clock) / PAIR, 0, 1)); x.stroke(); }
    if (S.trip.cloud && !S.end) this.popClouds(x); if (S.trip.dark && !S.end) this.popNight(x);
    // Sipariş kartı: yan duran küçük telefonda puan ile "Oyunlar" düğmesinin arasına sığar.
    const list = Object.keys(S.trip.o), room = tall ? W * .94 : W * .568 - U * .30, cw = Math.min(U * .165, (room - U * .04) / list.length), z = cw / (U * .165), full = cw * list.length + U * .04, X0 = tall ? W / 2 : Math.min(W * .46, W - U * .86, W * .568 - full / 2), Y0 = U * (tall ? .40 : .075); x.fillStyle = '#0d0a16b8'; x.beginPath(); x.roundRect(X0 - full / 2, Y0 - U * .055, full, U * .135, U * .035); x.fill();
    list.forEach((k, n) => { const X = X0 - full / 2 + U * .02 + cw * (n + .5), left = Math.max(0, S.need[k]); this.popIcon(x, k, X - U * .038 * z, Y0, U * .036 * z); if (left) this.popText(x, left, X + U * .040 * z, Y0 + U * .003, U * .055 * z); else { x.strokeStyle = '#7dff9b'; x.lineWidth = U * .012; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(X + U * .016, Y0); x.lineTo(X + U * .034, Y0 + U * .018); x.lineTo(X + U * .064, Y0 - U * .018); x.stroke(); } });
    const f = clamp(S.left / S.trip.t, 0, 1), low = S.left < 8; x.fillStyle = '#ffffff30'; x.beginPath(); x.roundRect(X0 - full / 2 + U * .02, Y0 + U * .050, full - U * .04, U * .016, U * .008); x.fill(); if (f > .02) { x.fillStyle = low ? Math.sin(clock * 12) > 0 ? '#ff3d5a' : '#ff9aa8' : f < .3 ? '#ffb02e' : '#7dff9b'; x.beginPath(); x.roundRect(X0 - full / 2 + U * .02, Y0 + U * .050, (full - U * .04) * f, U * .016, U * .008); x.fill(); }
    if (S.end) { const k = Math.min(1, S.end * 4), t = S.n + 1 >= TRIP.length ? word(24) : S.n + 1 === PAGE ? word(22) : S.n + 1 === PAGE * 2 ? word(23) : word(20); this.popText(x, t, W / 2, H * .36, U * .1 * k, '#ffcb2e', W * .86); for (let n = 0; n < 3; n++) { const p = clamp((S.end - .25 - n * .22) * 4, 0, 1); star(x, W / 2 + (n - 1) * U * .17, H * .36 + U * (n === 1 ? .16 : .14), U * .07 * (n < S.got ? .7 + .3 * p + .35 * Math.sin(p * Math.PI) : .8), n < S.got && p > 0); } }
    else if (S.fresh < 4.2) { x.globalAlpha = Math.min(1, (4.2 - S.fresh) * 2); this.popText(x, `${word(0, { n: S.n + 1 })}: ${word(S.trip.hint)}`, tall ? W / 2 : X0, Y0 + U * (tall ? .15 : .215), U * (tall ? .05 : .046), '#fff', tall ? W * .92 : Math.min(W * .62, U * 1.1)); x.globalAlpha = 1; }
  },
  popSpike(x, X, Y, r) { x.save(); x.translate(X, Y); x.beginPath(); for (let n = 0; n < 24; n++) { const q = n % 2 ? r * .86 : r * 1.28, a = n / 24 * TAU; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fillStyle = SPIKE; x.fill(); x.strokeStyle = '#ff5a6e'; x.lineWidth = r * .08; x.stroke(); x.restore(); },
  popIcon(x, k, X, Y, r) {
    const ball = (c, a, b, q, tilt = 0) => { const s = q * 3; x.save(); x.translate(a, b); x.rotate(tilt); x.drawImage(sticker('balon' + c), -s / 2, -s / 2, s, s); x.restore(); };
    if (k === 'n') { ball(0, X - r * .62, Y + r * .2, r * .62); ball(2, X + r * .36, Y + r * .2, r * .62); ball(1, X - r * .13, Y - r * .3, r * .62); return; } if (k === 'çift') { x.strokeStyle = '#ffd23c'; x.lineWidth = r * .16; x.beginPath(); x.arc(X, Y + r * .5, r * .6, 0, Math.PI); x.stroke(); ball(0, X - r * .62, Y - r * .05, r * .75); ball(0, X + r * .62, Y - r * .05, r * .75); return; }
    if (k === 'kaçak') { x.strokeStyle = '#fff'; x.lineWidth = r * .13; x.lineCap = 'round'; for (const q of [-.4, 0, .4]) { x.beginPath(); x.moveTo(X - r * 1.35, Y + r * (q + .25)); x.lineTo(X - r * .75, Y + r * (q + .1)); x.stroke(); } ball(3, X + r * .25, Y, r * .85, 1.2); return; }
    if (k === 'sıra') { ball(1, X, Y, r * 1.1); this.popText(x, '1 2 3', X, Y - r * .1, r * .85); return; } if (k === 'dev') { ball(4, X, Y, r * 1.35); x.fillStyle = '#fff'; for (const q of [-1, 0, 1]) { x.beginPath(); x.arc(X + q * r * .42, Y, r * .15, 0, TAU); x.fill(); } return; }
    if (k === 'altın' || k === 'yıldızlı') { ball(k === 'altın' ? 9 : 4, X, Y, r * 1.1); if (k === 'yıldızlı') star(x, X, Y - r * .12, r * .62); return; } const c = +k[1]; ball(c, X, Y, r * 1.1); x.save(); x.translate(X, Y - r * .15); mark(x, MARKS[c], r * .42); x.fillStyle = '#fff'; x.fill(); x.restore();
  },
  // Önden geçen bulutlar: bir kez yumuşak topaklarla boyanır, sonra yalnızca kayar.
  popClouds(x) {
    const S = this.pop_, { U, W, H, clock } = this; if (!S.sky) { const c = S.sky = document.createElement('canvas'), q = c.getContext('2d'), w = c.width = 420, h = c.height = 220; for (const [k, [tone, dy, a]] of [['126,104,178', .10, .42], ['226,176,206', .03, .38], ['255,226,214', -.03, .34], ['255,250,246', -.09, .30]].entries()) for (let n = 0; n < 46; n++) { const f = m => { const v = Math.sin((n + k * 53) * m + 4.1) * 43758.5453; return v - Math.floor(v); }, t = f(12.9), e = Math.sin(t * Math.PI), X = w * (.17 + .66 * t), r = h * (.10 + .15 * e * (.5 + f(7.7))) * (1 - k * .1), Y = h * (.64 - .34 * e * f(3.3) + dy), g = q.createRadialGradient(X, Y - r * .2, 0, X, Y, r); g.addColorStop(0, `rgba(${tone},${a})`); g.addColorStop(.6, `rgba(${tone},${a * .7})`); g.addColorStop(1, `rgba(${tone},0)`); q.fillStyle = g; q.fillRect(X - r, Y - r, r * 2, r * 2); } }
    const k = Math.min(1, S.fresh / 1.5), tall = H > W; x.globalAlpha = k * (this.touch ? 1 : .86); for (let n = 0; n < (tall ? 3 : 4); n++) { const w = U * (.62 + .14 * (n % 2)), v = (n % 2 ? -1 : 1) * U * (.05 + .015 * n), run = W + w, X = (((n * .37 * run + clock * v) % run) + run) % run - w, Y = H * (tall ? .42 + n * .17 : .34 + (n * .41 % 1) * .42); x.drawImage(S.sky, X, Y, w, w * .52); } x.globalAlpha = 1;
  },
  // Karanlık: parmağın çevresi aydınlıktır, balonlar hafifçe parlar.
  popNight(x) {
    const { U, W, H, clock } = this, S = this.pop_, c = S.night ||= document.createElement('canvas'), k = 160 / Math.max(W, H), w = Math.ceil(W * k), h = Math.ceil(H * k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const q = c.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); q.fillStyle = `rgba(5,4,26,${.84 * Math.min(1, S.fresh / 1.5)})`; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-out';
    const hole = (X, Y, r, a) => { const g = q.createRadialGradient(X * k, Y * k, 0, X * k, Y * k, r * k); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.55, `rgba(0,0,0,${a * .8})`); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect((X - r) * k, (Y - r) * k, r * 2 * k, r * 2 * k); };
    for (const p of S.light || []) hole(p.x, p.y, U * .42, 1); hole(U * .15, H, U * .4, .8); for (const i of this.items) if (!i.dead) hole(i.x, i.y, i.r * 1.8, (i.type === 'diken' ? .30 : .42) + .1 * Math.sin(clock * 3 + i.w)); x.imageSmoothingEnabled = true; x.drawImage(c, 0, 0, W, H);
  },
});
