// Pizza kesirleri: siparişteki kesir kadar dilimi tabağa koy, sonra zile bas.
// Her dilim yirmi dörtte bir cinsinden tutulur, böylece yarım, üçte bir ve sekizde bir aynı tabakta tam toplanır.
// Dilimler carry.js ile taşınır; dokunarak oynarken dilime bir kez dokunmak da onu karşı tarafa geçirir.
import './carry.js';
import { GAMES, Game, SPRITES } from './games.js';
import './seek.js';
import './rooms.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), int = (a, b) => a + (Math.random() * (b - a + 1) | 0), pickOne = a => a[Math.random() * a.length | 0];
const ART = ['robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam'], STARS = [10, 17, 22];
GAMES.push({ id: 'pizza', icon: 'dilim', art: ART, front: true, modes: ['kolay', 'denk', 'topla', 'karisik'].map(id => ({ id, stars: STARS })) });
SPRITES.push('dilim');

export const ROUNDS = 8, FULL = 24;
const equal = n => Array(n).fill(FULL / n), gcd = (a, b) => b ? gcd(b, a % b) : a, least = u => { const g = gcd(u, FULL); return [u / g, FULL / g]; };
const MIXED = [[12, 6, 6], [12, 8, 4], [8, 8, 4, 4], [12, 6, 3, 3], [8, 6, 6, 4], [12, 4, 4, 4], [6, 6, 6, 3, 3]];
// Kesirleri farklı paydalı toplamlar: [kesirler, pizzanın dilim sayısı]
const SUMS = [[[[1, 2], [1, 4]], 4], [[[1, 2], [1, 4]], 8], [[[1, 2], [1, 3]], 6], [[[1, 3], [1, 6]], 6], [[[1, 2], [1, 8]], 8], [[[1, 4], [3, 8]], 8], [[[2, 3], [1, 6]], 6], [[[1, 4], [1, 8]], 8]];
// En az kaç dilimle tamamlanır; tamamlanamıyorsa Infinity.
export function fewest(target, cuts) { let best = Infinity; const go = (i, sum, n) => { if (sum === target) best = Math.min(best, n); if (sum >= target || i === cuts.length) return; go(i + 1, sum + cuts[i], n + 1); go(i + 1, sum, n); }; go(0, 0, 0); return best; }
// parts: siparişte yazan kesirler. cuts: pizzanın dilimleri. target: istenen miktar.
export function newOrder(mode, k = 0) {
  const early = k < 3, done = (parts, cuts) => ({ parts, cuts, target: parts.reduce((s, [a, b]) => s + a * FULL / b, 0) });
  if (mode === 'kolay') { const n = pickOne(early ? [2, 3, 4] : [4, 6, 8]); return done([[int(1, n - 1), n]], equal(n)); }
  if (mode === 'denk') { const [f, n] = pickOne(early ? [[[1, 2], 4], [[1, 2], 6], [[1, 2], 8]] : [[[1, 3], 6], [[2, 3], 6], [[1, 4], 8], [[3, 4], 8], [[1, 2], 8]]); return done([f], equal(n)); }
  if (mode === 'topla') { if (k >= 4) { const [parts, n] = pickOne(SUMS); return done(parts, equal(n)); } const n = pickOne([4, 6, 8]), a = int(1, n - 2), b = int(1, n - 1 - a); return done([[a, n], [b, n]], equal(n)); }
  for (;;) { const cuts = [...pickOne(MIXED)].sort(() => Math.random() - .5), target = pickOne([4, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21]), n = fewest(target, cuts); if (n < 2 || n > 4 || least(target)[1] > (early ? 6 : 12)) continue; return done([least(target)], cuts); }
}

Object.assign(Game.prototype, {
  pizzaPlace() {
    const { U, W, H } = this, long = H > W * 1.5, tall = H > W;
    if (!tall) { const R = Math.min(U * .235, W * .145), y = H * .6; return { R, pie: { x: W * .285, y }, plate: { x: W * .59, y }, ticket: { x: W * .44, y: H * .205, s: U * .17 }, chips: { x: W * .44, y: H * .065 }, bot: { x: W * .073, y, s: Math.min(U * .25, W * .13) }, bell: { x: W * .82, y, r: U * .08 }, hint: { x: W * .93, y, r: U * .055 } }; }
    const low = H - U * (long ? .14 : .11), top = U * (long ? .68 : .62), room = H - U * (long ? .25 : .22) - top, bot = { x: W * .13, y: low, s: U * (long ? .22 : .17) }, hint = { x: W * .32, y: low, r: U * .06 }, ticket = { x: W * .42, y: U * (long ? .55 : .5), s: U * .17 }, chips = { x: W * .42, y: U * (long ? .425 : .37) };
    if (long) { const R = Math.min(U * .25, room / 4.15); return { R, pie: { x: W * .42, y: top + R }, plate: { x: W * .42, y: top + room - R }, ticket, chips, bot, hint, bell: { x: W * .85, y: top + room - R, r: U * .09 } }; }
    const R = Math.min(U * .215, room / 2); return { R, pie: { x: W * .26, y: top + room / 2 }, plate: { x: W * .74, y: top + room / 2 }, ticket, chips, bot, hint, bell: { x: W * .84, y: U * .5, r: U * .075 } };
  },
  pizzaSpots() { const S = this.pizza_, P = this.pizzaPlace(); return S ? [...S.things, P.bell, P.hint] : []; },
  pizzaDeal(k) {
    const old = this.pizza_; let q; do q = newOrder(this.mode.id, k); while (old && old.target === q.target && old.cuts.length === q.cuts.length);
    this.grips?.clear(); this.chosen = null; let from = 0; const H = this.H; this.pizza_ = { ...q, k, things: q.cuts.map((n, i) => { const t = { n, i, from, on: false, r: 1, x: this.W / 2, y: H * 1.3, rot: 0 }; from += n; return t; }), plate: [], t: 0, idle: 0, wrong: 0, hints: 0, show: 0, no: 9, ring: 9, won: 0, over: {} }; this.pizzaHome(); for (const t of this.pizza_.things) t.rot = t.to;
  },
  pizzaSum() { return this.pizza_.plate.reduce((s, t) => s + t.n, 0); },
  // Dilimin tuttuğu yer, ucundan dışa doğru bir noktadır; geniş dilimde uca daha yakındır.
  pizzaReach(n) { return n >= 12 ? .45 : .6; },
  pizzaHome() {
    const S = this.pizza_, P = this.pizzaPlace(), set = (t, c, from, gap) => { t.to = (from + t.n / 2) / FULL * TAU - TAU / 4; const d = P.R * (this.pizzaReach(t.n) + gap); t.hx = c.x + Math.cos(t.to) * d; t.hy = c.y + Math.sin(t.to) * d; };
    for (const t of S.things) { t.r = P.R * Math.min(.36, .6 * Math.sin(Math.PI * t.n / FULL) * .95); if (!t.on) set(t, P.pie, t.from, .035); } let at = 0; for (const t of S.plate) { set(t, P.plate, at, .01); at += t.n; }
    if (S.won > 1) for (const t of S.plate) { t.hx = P.bot.x; t.hy = P.bot.y; }
  },
  pizzaPut(t, on) { const S = this.pizza_, was = t.on; S.plate = S.plate.filter(o => o !== t); t.on = on; if (on) S.plate.push(t); if (was !== on) S.show = 0; },
  pizzaHint() { const S = this.pizza_; if (S.show > 0) return; S.hints++; S.show = 6; S.idle = 0; this.say('pop', .6); },
  pizzaServe() {
    const S = this.pizza_, P = this.pizzaPlace(), sum = this.pizzaSum(); if (S.ring < .5) return; S.ring = 0; S.idle = 0; if (!sum) { this.say('tick'); return; }
    if (sum !== S.target) { S.wrong++; S.no = 0; S.show = 4; this.series = 0; this.say('miss', .7); return; }
    // İlk denemede ipuçsuz üç, bir yanlışla iki, sonrası bir puan.
    const n = S.hints ? 1 : S.wrong ? S.wrong > 1 ? 1 : 2 : 3; S.won = .001; S.show = 0; this.gain(n, P.plate.x, P.plate.y - P.R * .5); this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); this.burst(P.plate.x, P.plate.y, '#ffcb2e', 26); this.confetti(); this.say('star');
  },
  pizza(dt, hands) {
    this.stars = this.mode.stars; if (!this.pizza_) this.pizzaDeal(0); const S = this.pizza_, P = this.pizzaPlace(); S.t += dt; S.idle += dt; S.no += dt; S.ring += dt; if (S.show > 0) S.show -= dt; this.pizzaHome(); const turn = () => { const k = 1 - Math.exp(-dt * 12); for (const t of S.things) { let d = (t.to - t.rot) % TAU; if (d > TAU / 2) d -= TAU; if (d < -TAU / 2) d += TAU; t.rot += d * k; } }; turn();
    if (S.won) { S.won += dt; this.carry(dt, [], S.things); if (S.won > 2.6) { if (S.k + 1 >= ROUNDS) this.finish(); else this.pizzaDeal(S.k + 1); } return; }
    const near = (p, c) => Math.hypot(p.x - c.x, p.y - c.y) < c.r * 1.2, busy = h => [...(this.grips?.values() || [])].some(g => g.id === h.id);
    for (const [id, c, f] of [['bell', P.bell, () => this.pizzaServe()], ['hint', P.hint, () => this.pizzaHint()]]) {
      if (this.touch) { for (const h of hands) if (h.tap && near(h.l[8], c)) { h.tap = false; f(); if (S.won) return; } continue; }
      const on = hands.some(h => near(h.l[8], c) && !busy(h)), v = S.over[id] || 0; S.over[id] = on ? v + dt : 0; if (S.over[id] > .9) { S.over[id] = -9; f(); if (S.won) return; }
    }
    for (const { thing: t, x, y } of this.carry(dt, hands, S.things)) { S.idle = 0; const on = Math.hypot(x - P.plate.x, y - P.plate.y) < P.R * 1.2; this.pizzaPut(t, on); if (on) this.say('pop', .5); }
    if (this.chosen) { const t = this.chosen; this.chosen = null; S.idle = 0; this.pizzaPut(t, !t.on); this.say('pop', .5); }
    // Tabaktan kaldırılan dilim artık sayılmaz.
    for (const t of S.things) if (t.on && this.carried(t)) { const g = this.grips.get(t); if (g.far || g.by !== 'tap') this.pizzaPut(t, false); }
  },

  // ---- çizim
  pizzaSlice(x, t, X, Y, R, k = 1) {
    const a = t.n / FULL * TAU / 2, d = R * this.pizzaReach(t.n), wedge = r => { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, -a, a); x.closePath(); }; x.save(); x.translate(X, Y); x.scale(k, k); x.rotate(t.rot); x.translate(-d, 0); x.lineJoin = 'round';
    wedge(R); x.fillStyle = '#d98a3d'; x.fill(); wedge(R * .87); x.fillStyle = '#d63a1e'; x.fill(); wedge(R * .82); x.fillStyle = '#ffd65a'; x.fill();
    // Sucuklar ve zeytinler dilimin içine eşit dağılır.
    const m = Math.max(1, Math.round(t.n / 4)); for (let i = 0; i < m; i++) { const w = -a + (i + .5) * 2 * a / m, far = R * .62; x.beginPath(); x.arc(Math.cos(w) * far, Math.sin(w) * far, Math.min(R * .115, far * Math.sin(a / m) * .72), 0, TAU); x.fillStyle = '#c9341f'; x.fill(); x.lineWidth = R * .022; x.strokeStyle = '#8f1d10'; x.stroke(); if (t.n > 3) { x.beginPath(); x.arc(Math.cos(w) * R * .34, Math.sin(w) * R * .34, R * .04, 0, TAU); x.fillStyle = '#3f7d2a'; x.fill(); } }
    wedge(R); x.strokeStyle = INK; x.lineWidth = R * .035; x.stroke(); x.restore();
    if (this.mode.id === 'karisik') { const s = R * .3 * k; x.beginPath(); x.arc(X, Y, s * .72, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = R * .02; x.stroke(); this.pizzaFraction(x, least(t.n), X, Y, s); }
  },
  pizzaFraction(x, [a, b], X, Y, s, c = INK) { x.save(); x.font = `800 ${s * .62}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(a, X, Y - s * .3); x.fillText(b, X, Y + s * .36); x.strokeStyle = c; x.lineWidth = s * .08; x.lineCap = 'round'; x.beginPath(); x.moveTo(X - s * .25, Y + s * .01); x.lineTo(X + s * .25, Y + s * .01); x.stroke(); x.restore(); },
  pizzaDraw(x) {
    const S = this.pizza_; if (!S || this.over) return; const { U } = this, P = this.pizzaPlace(), t = this.clock, { R } = P, L = U * .008, ok = !!S.won, fin = (f, w = L, c = INK) => { x.fillStyle = f; x.fill(); x.strokeStyle = c; x.lineWidth = w; x.stroke(); }; x.save(); x.lineCap = x.lineJoin = 'round';
    // Tahta ve tabak kamerada yarı saydamdır.
    x.globalAlpha = this.touch ? 1 : .6; x.beginPath(); x.arc(P.pie.x, P.pie.y, R * 1.12, 0, TAU); fin('#a8693a'); x.beginPath(); x.arc(P.plate.x, P.plate.y, R * 1.13, 0, TAU); fin(ok ? '#c8f7d6' : '#fff'); x.beginPath(); x.arc(P.plate.x, P.plate.y, R * .98, 0, TAU); x.strokeStyle = '#c9c3e6'; x.lineWidth = L * .8; x.stroke(); x.globalAlpha = 1;
    // İpucu ve yanlıştan sonra: siparişin tabakta nereye kadar geldiği.
    if (S.show > 0) { const e = -TAU / 4 + S.target / FULL * TAU; x.beginPath(); x.moveTo(P.plate.x, P.plate.y); x.arc(P.plate.x, P.plate.y, R, -TAU / 4, e); x.closePath(); x.fillStyle = '#1fc24a33'; x.fill(); }
    const S1 = S.things.filter(o => !this.carried(o)), eat = S.won > 1 ? clamp(1 - (S.won - 1) * 1.3, 0, 1) : 1; for (const o of S1) { const k = o.on ? eat : 1; if (k > .02) this.pizzaSlice(x, o, o.x, o.y, R, k); }
    if (S.show > 0) { const e = -TAU / 4 + S.target / FULL * TAU; x.setLineDash([U * .022, U * .018]); x.strokeStyle = '#12a03c'; x.lineWidth = U * .012; x.beginPath(); x.moveTo(P.plate.x, P.plate.y); x.arc(P.plate.x, P.plate.y, R * 1.05, -TAU / 4, e); x.closePath(); x.stroke(); x.setLineDash([]); }
    // Sipariş kâğıdı.
    const q = P.ticket, n = S.parts.length, pic = this.mode.id === 'kolay', w = q.s * (n > 1 ? 1.75 : pic ? 1.75 : 1), wag = S.no < .5 ? Math.sin(S.no * 38) * (1 - S.no * 2) * U * .012 : 0; x.save(); x.translate(q.x + wag, q.y); x.beginPath(); x.roundRect(-w / 2, -q.s * .53, w, q.s * 1.06, q.s * .14); fin(ok ? '#e2ffe9' : '#fffaf0');
    if (n > 1) { this.pizzaFraction(x, S.parts[0], -q.s * .5, 0, q.s * .82); this.pizzaFraction(x, S.parts[1], q.s * .5, 0, q.s * .82); x.font = `800 ${q.s * .5}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText('+', 0, q.s * .02); }
    else { this.pizzaFraction(x, S.parts[0], pic ? -q.s * .42 : 0, 0, q.s * .86); if (pic) { const [a, b] = S.parts[0], r = q.s * .36, X = q.s * .38; for (let i = 0; i < b; i++) { x.beginPath(); x.moveTo(X, 0); x.arc(X, 0, r, i / b * TAU - TAU / 4, (i + 1) / b * TAU - TAU / 4); x.closePath(); fin(i < a ? '#ff9a2e' : '#efe9dd', U * .004); } } }
    x.restore(); for (let i = 0; i < ROUNDS; i++) { x.beginPath(); x.arc(P.chips.x + (i - (ROUNDS - 1) / 2) * U * .045, P.chips.y, U * .014, 0, TAU); fin(i < S.k || i === S.k && ok ? '#3ed35c' : i === S.k ? '#ffcb2e' : '#ffffff70', U * .005); }
    const b = P.bot, mood = ok ? 'robot-sevinc' : S.no < 1.5 ? 'robot-dusun' : S.idle > 25 ? 'robot-uyku' : S.k === 0 && S.t < 2 ? 'robot-merhaba' : S.plate.length ? 'robot-tamam' : 'robot-dusun'; this.roomsBot(x, mood, b.x, b.y, b.s, { t, seed: 1, tilt: S.no < .6 ? Math.sin(S.no * 30) * .12 : 0, jump: ok ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
    if (!ok) {
      // Zil, tabakta dilim varken parlar.
      const c = P.bell, r = c.r, ready = S.plate.length > 0, tilt = S.ring < .5 ? Math.sin(S.ring * 40) * (.5 - S.ring) * .5 : 0; x.save(); x.translate(c.x, c.y); if (ready) { x.beginPath(); x.arc(0, 0, r * (1.2 + .05 * Math.sin(t * 5)), 0, TAU); x.fillStyle = '#ffffff40'; x.fill(); } x.beginPath(); x.arc(0, 0, r, 0, TAU); fin(ready ? '#1fc24a' : '#8f8aa8'); x.rotate(tilt);
      x.beginPath(); x.arc(0, -r * .42, r * .12, 0, TAU); fin('#fff', L * .8); x.beginPath(); x.arc(0, r * .28, r * .58, Math.PI, 0); x.closePath(); fin('#ffcb2e', L * .8); x.beginPath(); x.roundRect(-r * .68, r * .28, r * 1.36, r * .2, r * .1); fin('#e0a33a', L * .8); x.restore();
      const h = P.hint, hr = h.r * (S.idle > 15 ? 1 + .08 * Math.sin(t * 6) : 1); x.beginPath(); x.arc(h.x, h.y, hr, 0, TAU); fin('#fff', U * .007); x.font = `800 ${hr * 1.25}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText('?', h.x, h.y + hr * .08);
      for (const [id, o] of [['bell', c], ['hint', h]]) if (S.over[id] > .05) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.beginPath(); x.arc(o.x, o.y, o.r * 1.15, -TAU / 4, -TAU / 4 + TAU * clamp(S.over[id] / .9, 0, 1)); x.stroke(); }
    }
    if (this.touch) for (const o of S.things) if (this.carried(o)) this.pizzaSlice(x, o, o.x, o.y, R, 1.08); x.restore();
  },
  // Taşınan dilim kamerada elin de önündedir, yoksa avucun arkasında kalırdı.
  pizzaFront(x) { const S = this.pizza_; if (S && !this.over) for (const o of S.things) if (this.carried(o)) this.pizzaSlice(x, o, o.x, o.y, this.pizzaPlace().R, 1.08); },
});
