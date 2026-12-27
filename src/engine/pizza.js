// Pizza kesirleri: siparişteki kesir kadar dilimi tabağa koy, sonra zile bas.
// Her dilim yirmi dörtte bir cinsinden tutulur, böylece yarım, üçte bir ve sekizde bir aynı tabakta tam toplanır.
// "cok" sürümünde dilim taşınmaz: üç kesirden en büyüğü seçilir. Yanlıştan sonra kesirlerin pizzaları görünür.
// Dilimler carry.js ile taşınır; dokunarak oynarken dilime bir kez dokunmak da onu karşı tarafa geçirir.
import './carry.js';
import { GAMES, Game, SPRITES } from './games.js';
import './seek.js';
import './rooms.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), int = (a, b) => a + (Math.random() * (b - a + 1) | 0), pickOne = a => a[Math.random() * a.length | 0];
const ART = ['robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam'], STARS = [10, 17, 22];
GAMES.push({ id: 'pizza', icon: 'dilim', art: ART, front: true, modes: ['kolay', 'cok', 'denk', 'topla', 'karisik'].map(id => ({ id, stars: id === 'cok' ? [14, 18, 22] : STARS })) });
SPRITES.push('dilim');

export const ROUNDS = 8, FULL = 24;
const equal = n => Array(n).fill(FULL / n), gcd = (a, b) => b ? gcd(b, a % b) : a, least = u => { const g = gcd(u, FULL); return [u / g, FULL / g]; };
const MIXED = [[12, 6, 6], [12, 8, 4], [8, 8, 4, 4], [12, 6, 3, 3], [8, 6, 6, 4], [12, 4, 4, 4], [6, 6, 6, 3, 3]];
// Kesirleri farklı paydalı toplamlar: [kesirler, pizzanın dilim sayısı]
const SUMS = [[[[1, 2], [1, 4]], 4], [[[1, 2], [1, 4]], 8], [[[1, 2], [1, 3]], 6], [[[1, 3], [1, 6]], 6], [[[1, 2], [1, 8]], 8], [[[1, 4], [3, 8]], 8], [[[2, 3], [1, 6]], 6], [[[1, 4], [1, 8]], 8]];
// Pizzası siparişin paydasından az dilimli denk kesirler: 2/4 isteyen yarım dilim alır.
const BACK = [[[2, 4], 2], [[2, 6], 3], [[4, 6], 3], [[2, 8], 4], [[4, 8], 4], [[6, 8], 4]];
// Üçü de tuzaklı karşılaştırmalar: payı aynı olanlar, bütüne tek parça kalanlar, yarıma yakın olanlar.
const SAME = [[[2, 3], [2, 4], [2, 8]], [[3, 4], [3, 6], [3, 8]], [[2, 3], [3, 4], [5, 6]], [[1, 2], [3, 4], [7, 8]], [[1, 2], [2, 3], [5, 6]]];
const NEAR = [[[1, 2], [3, 8], [2, 6]], [[3, 4], [5, 8], [2, 3]], [[3, 8], [1, 3], [1, 4]], [[5, 8], [1, 2], [2, 3]], [[5, 6], [3, 4], [5, 8]], [[1, 4], [2, 6], [3, 8]], [[3, 4], [5, 6], [7, 8]]];
export function newCards(k = 0) {
  const three = k < 3 ? [2, 3, 4, 6, 8].sort(() => Math.random() - .5).slice(0, 3).map(b => [1, b]) : [...pickOne(k < 5 ? SAME : NEAR)].sort(() => Math.random() - .5), top = Math.max(...three.map(([a, b]) => a / b));
  return three.map(([a, b]) => ({ a, b, best: a / b === top, out: false }));
}
// En az kaç dilimle tamamlanır; tamamlanamıyorsa Infinity.
export function fewest(target, cuts) { let best = Infinity; const go = (i, sum, n) => { if (sum === target) best = Math.min(best, n); if (sum >= target || i === cuts.length) return; go(i + 1, sum + cuts[i], n + 1); go(i + 1, sum, n); }; go(0, 0, 0); return best; }
// parts: siparişte yazan kesirler. cuts: pizzanın dilimleri. target: istenen miktar.
export function newOrder(mode, k = 0) {
  const early = k < 3, done = (parts, cuts) => ({ parts, cuts, target: parts.reduce((s, [a, b]) => s + a * FULL / b, 0) });
  if (mode === 'kolay') { const n = pickOne(early ? [2, 3, 4] : [4, 6, 8]); return done([[int(1, n - 1), n]], equal(n)); }
  if (mode === 'denk') { const [f, n] = pickOne(early ? [[[1, 2], 4], [[1, 2], 6], [[1, 2], 8]] : [[[1, 3], 6], [[2, 3], 6], [[1, 4], 8], [[3, 4], 8], ...(k < 5 ? [] : BACK)]); return done([f], equal(n)); }
  if (mode === 'topla') { if (k >= 4) { const [parts, n] = pickOne(SUMS); return done(parts, equal(n)); } const n = pickOne([4, 6, 8]), a = int(1, n - 2), b = int(1, n - 1 - a); return done([[a, n], [b, n]], equal(n)); }
  for (;;) { const cuts = [...pickOne(MIXED)].sort(() => Math.random() - .5), target = pickOne([4, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21]), n = fewest(target, cuts); if (n < 2 || n > 4 || least(target)[1] > (early ? 6 : 12)) continue; return done([least(target)], cuts); }
}

Object.assign(Game.prototype, {
  pizzaPlace() {
    const { U, W, H } = this, px = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500 ? W / globalThis.innerWidth : 0, long = H > W * 1.5, tall = H > W;
    // short: yan tutulan telefonda fişin sağını üst düğmeler kaplar, uzun işlem küçülür.
    if (!tall) { const R = Math.min(U * .235, W * .145), y = H * (px ? .632 : .6); return { R, short: px > 0, pie: { x: W * .285, y }, plate: { x: W * .59, y }, ticket: { x: W * .44, y: H * .205, s: U * .17 }, chips: { x: W * .44, y: H * .065 }, bot: { x: W * .073, y, s: Math.min(U * .25, W * .13) }, bell: { x: W * .82, y, r: U * .08 }, hint: { x: W * .93, y, r: U * (px ? .065 : .055) } }; }
    const low = H - U * (long ? .14 : .11), top = U * (long ? .68 : .62), room = H - U * (long ? .25 : .22) - top, bot = { x: W * .13, y: low, s: U * (long ? .22 : .17) }, ticket = { x: W * .42, y: U * (long ? .55 : .5), s: U * .17 }, chips = { x: W * .42, y: U * (long ? .425 : .37) };
    if (long) { const R = Math.min(U * .25, room / 4.15); return { R, pie: { x: W * .42, y: top + R }, plate: { x: W * .42, y: top + room - R }, ticket, chips, bot, hint: { x: W * .85, y: top + R, r: U * .07 }, bell: { x: W * .85, y: top + room - R, r: U * .09 } }; }
    const R = Math.min(U * .215, room / 2); return { R, pie: { x: W * .26, y: top + room / 2 }, plate: { x: W * .74, y: top + room / 2 }, ticket, chips, bot, hint: { x: W * .1, y: U * .5, r: U * .06 }, bell: { x: W * .84, y: U * .5, r: U * .075 } };
  },
  // Üç kart. Yakındaki büyük elin parmağı ekranın altına inemez, bu yüzden kartların ortası yukarıdadır.
  pizzaCards() {
    const { U, W, H } = this, S = this.pizza_, tall = H > W, px = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500 ? W / globalThis.innerWidth : 0, h = tall ? U * .46 : px ? H * .56 : U * .52, w = tall ? U * .29 : U * .32, y = tall ? U * .64 + h / 2 : px ? 118 * px + h / 2 : H * .5, left = tall ? W * .5 - U * .32 : W * .3, gap = tall ? U * .32 : Math.min(W * .22, U * .42);
    return S?.cards?.map((c, i) => ({ c, x: left + i * gap, y, w, h })) || [];
  },
  pizzaSpots() { const S = this.pizza_, P = this.pizzaPlace(); return !S ? [] : S.cards ? [...this.pizzaCards().filter(q => !q.c.out), ...(S.pies ? [] : [this.pizzaAsk()])] : [...S.things, P.bell, P.hint]; },
  pizzaAsk() { const { W, H, U } = this, P = this.pizzaPlace(); return this.pizza_.cards ? H > W ? { x: W * .5, y: U * (H > W * 1.5 ? .545 : .505), r: U * .065 } : { ...P.hint, y: P.bot.y } : P.hint; },
  pizzaDeal(k) {
    const old = this.pizza_, cards = this.mode.id === 'cok', seen = old?.seen || [], name = o => cards ? o.map(c => c.a + '/' + c.b).sort().join() : o.target + ':' + o.cuts.length + ':' + o.parts.join('+'); let q, n = 0; do q = cards ? newCards(k) : newOrder(this.mode.id, k); while (n++ < 60 && seen.includes(name(q))); seen.push(name(q)); if (cards) q = { cards: q, parts: [], cuts: [], target: 0 };
    this.grips?.clear(); this.chosen = null; let from = 0; const H = this.H; this.pizza_ = { ...q, k, seen, bad: null, pies: false, things: q.cuts.map((n, i) => { const t = { n, i, from, on: false, r: 1, x: this.W / 2, y: H * 1.3, rot: 0 }; from += n; return t; }), plate: [], t: 0, idle: 0, wrong: 0, hints: 0, show: 0, no: 9, ring: 9, won: 0, over: {} }; this.pizzaHome(); for (const t of this.pizza_.things) t.rot = t.to;
  },
  pizzaSum() { return this.pizza_.plate.reduce((s, t) => s + t.n, 0); },
  // Dilimin tuttuğu yer, ucundan dışa doğru bir noktadır; geniş dilimde uca daha yakındır.
  pizzaReach(n) { return n >= 12 ? .45 : .6; },
  pizzaHome() {
    const S = this.pizza_, P = this.pizzaPlace(), set = (t, c, from, gap) => { t.to = (from + t.n / 2) / FULL * TAU - TAU / 4; const d = P.R * (this.pizzaReach(t.n) + gap); t.hx = c.x + Math.cos(t.to) * d; t.hy = c.y + Math.sin(t.to) * d; };
    for (const t of S.things) { t.r = P.R * Math.min(.36, .6 * Math.sin(Math.PI * t.n / FULL) * .95); if (!t.on) set(t, P.pie, t.from, .035); } let at = 0; for (const t of S.plate) { set(t, P.plate, at, .01); at += t.n; }
    if (S.won > this.pizzaEat()) for (const t of S.plate) { t.hx = P.bot.x; t.hy = P.bot.y; }
  },
  // Doğrudan sonra dilimlerin robota gittiği an. Eşitlik yazan sürümlerde tabak biraz daha bekler.
  pizzaEat() { return this.mode.id === 'kolay' ? 1 : 1.8; },
  pizzaPut(t, on) { const S = this.pizza_, was = t.on; S.plate = S.plate.filter(o => o !== t); t.on = on; if (on) S.plate.push(t); if (was !== on) S.show = 0; },
  pizzaHint() { const S = this.pizza_; if (S.show > 0 || S.pies) return; S.bad = null; S.pies = !!S.cards; S.hints++; S.show = 6; S.idle = 0; this.say('pop', .6); },
  // Tabaktakinin kesri: eş dilimlerde kaçta kaç dilim, karışıkta en sade hâli.
  pizzaMine() { const S = this.pizza_; return this.mode.id === 'karisik' ? least(this.pizzaSum()) : [S.plate.length, S.cuts.length]; },
  // Fişte yazanlar. Yanlışta tabaktaki kesir siparişle karşılaştırılır, doğruda iki yazılış eşitlenir: 1/2 = 4/8.
  pizzaLine() {
    const S = this.pizza_, plus = list => list.flatMap((p, i) => i ? ['+', p] : [p]), order = plus(S.parts), mix = this.mode.id === 'karisik'; if (S.won) return this.mode.id === 'kolay' ? order : mix ? [...plus(S.plate.map(t => least(t.n))), '=', ...order] : [...order, '=', this.pizzaMine()];
    return S.bad && S.show > 0 ? [S.bad, S.bad[0] / S.bad[1] < S.target / FULL ? '<' : '>', ...order] : order;
  },
  pizzaPick(q) {
    const S = this.pizza_; S.idle = 0; if (!q.c.best) { q.c.out = true; S.pies = true; S.wrong++; S.no = 0; this.series = 0; this.say('miss', .7); return; }
    const n = S.wrong || S.hints ? 1 : 3; S.won = .001; S.pies = true; this.gain(n, q.x, q.y - q.h * .5); this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); this.burst(q.x, q.y, '#ffcb2e', 26); this.confetti(); this.say('star');
  },
  pizzaServe() {
    const S = this.pizza_, P = this.pizzaPlace(), sum = this.pizzaSum(); if (S.ring < .5) return; S.ring = 0; S.idle = 0; if (!sum) { this.say('tick'); return; }
    if (sum !== S.target) { S.wrong++; S.no = 0; S.show = 4; S.bad = this.pizzaMine(); this.series = 0; this.say('miss', .7); return; }
    // İlk denemede ipuçsuz üç, bir yanlışla iki, sonrası bir puan.
    const n = S.hints ? 1 : S.wrong ? S.wrong > 1 ? 1 : 2 : 3; S.won = .001; S.show = 0; this.gain(n, P.plate.x, P.plate.y - P.R * .5); this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); this.burst(P.plate.x, P.plate.y, '#ffcb2e', 26); this.confetti(); this.say('star');
  },
  pizza(dt, hands) {
    this.stars = this.mode.stars; if (!this.pizza_) this.pizzaDeal(0); const S = this.pizza_, P = this.pizzaPlace(); S.t += dt; S.idle += dt; S.no += dt; S.ring += dt; if (S.show > 0) S.show -= dt; this.pizzaHome(); const turn = () => { const k = 1 - Math.exp(-dt * 12); for (const t of S.things) { let d = (t.to - t.rot) % TAU; if (d > TAU / 2) d -= TAU; if (d < -TAU / 2) d += TAU; t.rot += d * k; } }; turn();
    if (S.won) { S.won += dt; this.carry(dt, [], S.things); if (S.won > (this.mode.id === 'kolay' ? 2.6 : 3.4)) { if (S.k + 1 >= ROUNDS) this.finish(); else this.pizzaDeal(S.k + 1); } return; }
    const near = (p, c) => c.w ? Math.abs(p.x - c.x) < c.w / 2 && Math.abs(p.y - c.y) < c.h / 2 : Math.hypot(p.x - c.x, p.y - c.y) < c.r * 1.2, busy = h => [...(this.grips?.values() || [])].some(g => g.id === h.id);
    const press = S.cards ? this.pizzaCards().map((q, i) => ['kart' + i, q, () => this.pizzaPick(q)]).filter(([, q]) => !q.c.out) : [['bell', P.bell, () => this.pizzaServe()]]; if (!S.pies) press.push(['hint', this.pizzaAsk(), () => this.pizzaHint()]);
    for (const [id, c, f] of press) {
      if (this.touch) { for (const h of hands) if (h.tap && near(h.l[8], c)) { h.tap = false; f(); if (S.won) return; } continue; }
      // Takibi kaybolan el basmaz; el bir an kaybolunca bekleme baştan başlamaz.
      const on = hands.some(h => !h.lost && near(h.l[8], c) && !busy(h)), v = S.over[id] || 0; S.over[id] = on ? v + dt : v > 0 ? Math.max(0, v - dt * 3) : hands.some(h => h.lost) ? v : 0; if (S.over[id] > .9) { S.over[id] = -9; f(); if (S.won) return; }
    }
    if (S.cards) return;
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
  // Kesrin pizzası: b eş parçanın a tanesi dolu.
  pizzaPie(x, a, b, X, Y, r) { for (let i = 0; i < b; i++) { x.beginPath(); x.moveTo(X, Y); x.arc(X, Y, r, i / b * TAU - TAU / 4, (i + 1) / b * TAU - TAU / 4); x.closePath(); x.fillStyle = i < a ? '#ff9a2e' : '#efe9dd'; x.fill(); x.strokeStyle = INK; x.lineWidth = this.U * .004; x.stroke(); } },
  pizzaCardsDraw(x) {
    const S = this.pizza_, { U } = this; this.pizzaCards().forEach((q, i) => {
      const { c } = q, best = S.won && c.best, shake = c.out && S.no < .5 ? Math.sin(S.no * 38) * (1 - S.no * 2) * U * .012 : 0, up = best ? Math.abs(Math.sin(this.clock * 6)) * U * .012 : 0; x.save(); x.translate(q.x + shake, q.y - up); x.globalAlpha = c.out ? .6 : this.touch ? 1 : .88;
      x.beginPath(); x.roundRect(-q.w / 2, -q.h / 2, q.w, q.h, U * .035); x.fillStyle = best ? '#c8f7d6' : c.out ? '#ffd9de' : '#fffaf0'; x.fill(); x.strokeStyle = best ? '#12a03c' : c.out ? '#d3203f' : INK; x.lineWidth = U * (best ? .016 : .008); x.stroke();
      this.pizzaFraction(x, [c.a, c.b], 0, -q.h * .22, q.h * .36); const r = Math.min(q.w * .4, q.h * .22); if (S.pies) this.pizzaPie(x, c.a, c.b, 0, q.h * .24, r); else { x.beginPath(); x.arc(0, q.h * .24, r, 0, TAU); x.fillStyle = '#efe9dd'; x.fill(); x.strokeStyle = '#c9c3e6'; x.lineWidth = U * .006; x.stroke(); }
      x.globalAlpha = 1; const v = S.over['kart' + i]; if (v > .05 && !S.won && !c.out) { x.fillStyle = '#ffcb2e'; x.beginPath(); x.roundRect(-q.w * .42, q.h * .455, q.w * .84 * clamp(v / .9, 0, 1), U * .016, U * .008); x.fill(); } x.restore();
    });
  },
  pizzaDraw(x) {
    const S = this.pizza_; if (!S || this.over) return; const { U } = this, P = this.pizzaPlace(), t = this.clock, { R } = P, L = U * .008, ok = !!S.won, fin = (f, w = L, c = INK) => { x.fillStyle = f; x.fill(); x.strokeStyle = c; x.lineWidth = w; x.stroke(); }; x.save(); x.lineCap = x.lineJoin = 'round';
    if (S.cards) this.pizzaCardsDraw(x); else {
    // Tahta ve tabak kamerada yarı saydamdır.
    x.globalAlpha = this.touch ? 1 : .6; x.beginPath(); x.arc(P.pie.x, P.pie.y, R * 1.12, 0, TAU); fin('#a8693a'); x.beginPath(); x.arc(P.plate.x, P.plate.y, R * 1.13, 0, TAU); fin(ok ? '#c8f7d6' : '#fff'); x.beginPath(); x.arc(P.plate.x, P.plate.y, R * .98, 0, TAU); x.strokeStyle = '#c9c3e6'; x.lineWidth = L * .8; x.stroke(); x.globalAlpha = 1;
    // İpucu ve yanlıştan sonra: siparişin tabakta nereye kadar geldiği.
    if (S.show > 0) { const e = -TAU / 4 + S.target / FULL * TAU; x.beginPath(); x.moveTo(P.plate.x, P.plate.y); x.arc(P.plate.x, P.plate.y, R, -TAU / 4, e); x.closePath(); x.fillStyle = '#1fc24a33'; x.fill(); }
    const S1 = S.things.filter(o => !this.carried(o)), eat = clamp(1 - (S.won - this.pizzaEat()) * 1.3, 0, 1); for (const o of S1) { const k = o.on ? eat : 1; if (k > .02) this.pizzaSlice(x, o, o.x, o.y, R, k); }
    if (S.show > 0) { const e = -TAU / 4 + S.target / FULL * TAU; x.setLineDash([U * .022, U * .018]); x.strokeStyle = '#12a03c'; x.lineWidth = U * .012; x.beginPath(); x.moveTo(P.plate.x, P.plate.y); x.arc(P.plate.x, P.plate.y, R * 1.05, -TAU / 4, e); x.closePath(); x.stroke(); x.setLineDash([]); }
    // Sipariş kâğıdı.
    const q = P.ticket, pic = this.mode.id === 'kolay' && !(S.bad && S.show > 0), line = this.pizzaLine(), wide = line.reduce((s, o) => s + (o.length === 1 ? .5 : .62), .3), k = Math.min(1, U * (P.short ? .44 : .6) / (q.s * (wide + (pic ? .8 : 0)))), w = q.s * k * (wide + (pic ? .8 : 0)), z = q.s * k, wag = S.no < .5 ? Math.sin(S.no * 38) * (1 - S.no * 2) * U * .012 : 0; x.save(); x.translate(q.x + wag, q.y); x.beginPath(); x.roundRect(-w / 2, -q.s * .53, w, q.s * 1.06, q.s * .14); fin(ok ? '#e2ffe9' : '#fffaf0');
    let at = -w / 2 + z * .15; line.forEach((o, i) => { if (o.length > 1) { this.pizzaFraction(x, o, at + z * .31, 0, z * .86, S.bad && S.show > 0 && !i ? '#d3203f' : INK); at += z * .62; } else { x.font = `800 ${z * .46}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText(o, at + z * .25, z * .02); at += z * .5; } });
    if (pic) { const [a, b] = S.parts[0]; this.pizzaPie(x, a, b, w / 2 - z * .5, 0, z * .36); }
    x.restore(); }
    for (let i = 0; i < ROUNDS; i++) { x.beginPath(); x.arc(P.chips.x + (i - (ROUNDS - 1) / 2) * U * .045, P.chips.y, U * .014, 0, TAU); fin(i < S.k || i === S.k && ok ? '#3ed35c' : i === S.k ? '#ffcb2e' : '#ffffff70', U * .005); }
    const b = P.bot, mood = ok ? 'robot-sevinc' : S.no < 1.5 ? 'robot-dusun' : S.idle > 25 ? 'robot-uyku' : S.k === 0 && S.t < 2 ? 'robot-merhaba' : S.plate.length || S.pies ? 'robot-tamam' : 'robot-dusun'; this.roomsBot(x, mood, b.x, b.y, b.s, { t, seed: 1, tilt: S.no < .6 ? Math.sin(S.no * 30) * .12 : 0, jump: ok ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
    if (!ok) {
      // Zil, tabakta dilim varken parlar.
      const c = P.bell; if (!S.cards) { const r = c.r, ready = S.plate.length > 0, tilt = S.ring < .5 ? Math.sin(S.ring * 40) * (.5 - S.ring) * .5 : 0; x.save(); x.translate(c.x, c.y); if (ready) { x.beginPath(); x.arc(0, 0, r * (1.2 + .05 * Math.sin(t * 5)), 0, TAU); x.fillStyle = '#ffffff40'; x.fill(); } x.beginPath(); x.arc(0, 0, r, 0, TAU); fin(ready ? '#1fc24a' : '#8f8aa8'); x.rotate(tilt);
      x.beginPath(); x.arc(0, -r * .42, r * .12, 0, TAU); fin('#fff', L * .8); x.beginPath(); x.arc(0, r * .28, r * .58, Math.PI, 0); x.closePath(); fin('#ffcb2e', L * .8); x.beginPath(); x.roundRect(-r * .68, r * .28, r * 1.36, r * .2, r * .1); fin('#e0a33a', L * .8); x.restore(); }
      const h = this.pizzaAsk(), hr = h.r * (S.idle > 15 ? 1 + .08 * Math.sin(t * 6) : 1); if (!S.pies) { x.beginPath(); x.arc(h.x, h.y, hr, 0, TAU); fin('#fff', U * .007); x.font = `800 ${hr * 1.25}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText('?', h.x, h.y + hr * .08); }
      for (const [id, o] of S.cards ? [['hint', h]] : [['bell', c], ['hint', h]]) if (S.over[id] > .05) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.beginPath(); x.arc(o.x, o.y, o.r * 1.15, -TAU / 4, -TAU / 4 + TAU * clamp(S.over[id] / .9, 0, 1)); x.stroke(); }
    }
    if (this.touch) for (const o of S.things) if (this.carried(o)) this.pizzaSlice(x, o, o.x, o.y, R, 1.08); x.restore();
  },
  // Taşınan dilim kamerada elin de önündedir, yoksa avucun arkasında kalırdı.
  pizzaFront(x) { const S = this.pizza_; if (S && !this.over) for (const o of S.things) if (this.carried(o)) this.pizzaSlice(x, o, o.x, o.y, this.pizzaPlace().R, 1.08); },
});
