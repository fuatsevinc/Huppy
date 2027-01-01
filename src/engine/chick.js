// Civciv Onlusu: sayılı yumurtaların çevresine ip çekilir; ipin içindeki sayılar hedefi tutarsa yumurtalar çatlar, civcivler maskota koşar.
// Yanlış ip hiçbir şey götürmez, toplamı söyler. Kolayda hedef 5'tir ve toplam ip çekilirken görünür. Hamle kalmazsa yumurtalar yer değiştirir.
// Kurallar chick-rules.js'te, üç boyutlu yuva chick3d.js'tedir; sahne açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { pixel } from './shield.js';
import { NESTS, box, deal, inside, moves, stir, target, total, turnCell } from './chick-rules.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const HOLD = .6, SHUT = .55, LEAVE = 1.1, COME = .9, MIX = .8;   // saniye
export const LIFE = 2.3, CLEAR = 10;
// Sayıların renkleri: 1'den 9'a.
export const TINT = ['#ffd84a', '#ff9db5', '#8fdcff', '#b6e86a', '#ffb46a', '#c9a7ff', '#7fe3c4', '#ff8f7a', '#9fb8ff'];
const STARS = { kolay: [20, 55, 85], on: [25, 65, 100], degisen: [25, 65, 100], sure: [20, 45, 80] };
GAMES.push({ id: 'chick', icon: 'civciv', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba'], glass: true, load: root => import('./chick3d.js').then(m => m.open(root)), modes: Object.keys(NESTS).map(id => ({ id, stars: STARS[id], ...(NESTS[id].time ? { def: { time: NESTS[id].time } } : {}) })) });
SPRITES.push('civciv');

// Düz yumurta: kartta, kapakta ve sahne açılamazsa.
export function drawEgg(x, X, Y, r, v, k = 1) {
  const c = TINT[(v || 1) - 1]; x.save(); x.translate(X, Y); x.scale(k, k); x.beginPath(); x.moveTo(0, -r); x.bezierCurveTo(r * .55, -r, r * .80, -r * .15, r * .80, r * .22); x.bezierCurveTo(r * .80, r * .72, r * .45, r, 0, r); x.bezierCurveTo(-r * .45, r, -r * .80, r * .72, -r * .80, r * .22); x.bezierCurveTo(-r * .80, -r * .15, -r * .55, -r, 0, -r); const g = x.createRadialGradient(-r * .25, -r * .3, r * .1, 0, 0, r * 1.1); g.addColorStop(0, '#fff'); g.addColorStop(.35, c); g.addColorStop(1, c); x.fillStyle = g; x.fill(); x.lineWidth = r * .08; x.strokeStyle = INK; x.stroke();
  if (v) { x.font = `800 ${r * 1.15}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText(v, 0, r * .16); } x.restore();
}
export function drawChick(x, X, Y, r, flap = 0) {
  x.save(); x.translate(X, Y); x.lineJoin = x.lineCap = 'round'; const disc = (a, b, q, c, w = 0) => { x.beginPath(); x.arc(a * r, b * r, q * r, 0, TAU); x.fillStyle = c; x.fill(); if (w) { x.strokeStyle = INK; x.lineWidth = r * w; x.stroke(); } };
  x.strokeStyle = '#f08a1c'; x.lineWidth = r * .12; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * r * .28, r * .8); x.lineTo(s * r * .32, r * 1.08); x.stroke(); } disc(0, .2, .82, '#ffd83a', .09); for (const s of [-1, 1]) { x.save(); x.translate(s * r * .74, r * .15); x.rotate(-s * (.5 + flap)); x.beginPath(); x.ellipse(0, r * .15, r * .2, r * .38, 0, 0, TAU); x.fillStyle = '#ffc21e'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .07; x.stroke(); x.restore(); }
  for (const s of [-1, 1]) { disc(s * .3, -.02, .11, INK); disc(s * .3 + .03, -.06, .04, '#fff'); } x.beginPath(); x.moveTo(-r * .15, r * .14); x.lineTo(r * .15, r * .14); x.lineTo(0, r * .38); x.closePath(); x.fillStyle = '#ff8a1c'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .06; x.stroke(); x.restore();
}

Object.assign(Game.prototype, {
  chickNest() { return NESTS[this.mode?.id] || NESTS.kolay; },
  chickDeal(rnd = this.chick_?.rnd || Math.random) {
    const old = this.chick_, N = this.chickNest(), high = this.H > this.W, [c, r] = high ? [N.h, N.w] : [N.w, N.h], G = deal(c, r, N.T, rnd); let id = old?.id || 0;
    this.chick_ = { rnd, N, high, c, r, T: N.T, eggs: G.map((v, i) => ({ id: id++, v, i, from: null })), id, fly: old?.fly || [], out: old?.out || 0, stage: (old?.stage ?? -1) + 1, phase: 'gel', t: old?.t || 0, age: 0, word: old && !N.turns ? 7 : -1, no: old ? 0 : 9, idle: 0, joy: old?.joy || 0, bad: 0, from: null, to: null, anchor: null, press: null, over: null, dwell: 0, just: null, pad: null, tip: null, swap: 9, glow: 9, end: 0, last: null };
    if (N.turns) { const Q = this.chick_; Q.T = target(this.chickGrid(), c, N.turns, old?.T ?? 0, rnd) || N.T; if (old) this.chickSay(9); }
  },
  chickGrid(Q = this.chick_) { const G = Array(Q.c * Q.r).fill(0); for (const e of Q.eggs) G[e.i] = e.v; return G; },
  // Ekran dönünce yuva da döner; yarım kalan ip bırakılır.
  chickTurn(Q) { const high = this.H > this.W; if (high === Q.high) return; for (const e of Q.eggs) { e.i = turnCell(e.i, Q.c, Q.r); e.from = null; } for (const f of Q.fly) [f.x, f.y] = [f.y, f.x]; [Q.c, Q.r] = [Q.r, Q.c]; Q.high = high; this.chickDrop(Q); Q.pad = Q.tip = null; },
  chickDrop(Q) { Q.from = Q.to = Q.anchor = null; Q.dwell = 0; },
  chickPlace() {
    const { U, W, H } = this, N = this.chickNest(), cam = !this.touch, px = pixel(W, H), high = H > W, c = high ? N.h : N.w, r = high ? N.w : N.h, pad = .44, fit = (w, h) => Math.min(w / (c + pad), h / (r + pad)); let b, sign, text, bot;
    if (high) {
      const top = Math.max(H * .195, 160 * px), low = H - Math.max(H * (cam ? .11 : .03), (cam ? 100 : 20) * px), k = Math.min(W * .34, (low - top) * .22), s = fit(W * .96, low - top - k * .86), w = s * (c + pad), h = s * (r + pad), y = top + (low - top - k * .86 - h) * .35, foot = (y + h + low) / 2; b = { x: (W - w) / 2, y, w, h, s };
      sign = { x: W * .5, y: foot, r: Math.min(k * .40, W * .13) }; text = { x: W / 2, y: Math.max(H * .165, 138 * px), z: U * .048, w: W * .94, lines: 1 }; bot = cam ? null : { x: W * .17, y: Math.min(H - 8 * px, y + h + k * 1.12), k };
    } else {
      const side = Math.max(W * .20, 150 * px), foot = cam ? 78 * px : 8 * px, all = [{ y: 62 * px, h: H - 62 * px - foot, r: W - 205 * px }, { y: 10 * px, h: H - 10 * px - foot, r: W - 310 * px }, { y: 118 * px, h: H - 118 * px - foot, r: W - (cam ? 12 : 88) * px }].map(v => ({ ...v, s: fit(v.r - side, v.h) })), v = all.reduce((m, q) => q.s > m.s ? q : m), w = v.s * (c + pad), h = v.s * (r + pad), tall = !cam && H / px > 500, cx = side * .52; b = { x: side + (v.r - side - w) / 2, y: v.y + (v.h - h) / 2, w, h, s: v.s };
      text = { x: cx, y: H * (tall ? .31 : this.def.time ? .43 : .35), z: H * (tall ? .034 : .048), w: side * .90, lines: 4 }; sign = { x: cx, y: H * (tall ? .52 : this.def.time ? .71 : .66), r: Math.min(side * .30, H * .11) }; bot = tall ? { x: cx, y: H * .985, k: Math.min(H * .30, side * .98) } : null;
    }
    return { cam, high, c, r, ...b, n: Math.max(c, r), gx: b.x + b.s * pad / 2, gy: b.y + b.s * pad / 2, sign, text, bot, home: bot ? { x: bot.x + bot.k * .30, y: bot.y - bot.k * .08 } : { x: sign.x, y: high ? sign.y : H * .9 } };
  },
  chickCell(i, P) { return { x: P.gx + (i % P.c + .5) * P.s, y: P.gy + ((i / P.c | 0) + .5) * P.s }; },
  // Parmağın altındaki göz; near: ip çekilirken yuvanın dışına taşan parmak en yakın göze sayılır.
  chickAt(p, P, near) { const x = (p.x - P.gx) / P.s, y = (p.y - P.gy) / P.s, m = near ? 9 : .35; if (x < -m || y < -m || x > P.c + m || y > P.r + m) return null; return clamp(Math.floor(y), 0, P.r - 1) * P.c + clamp(Math.floor(x), 0, P.c - 1); },
  // Çekilen ip: dikdörtgen, içindeki yumurtalar ve toplamları.
  chickRope(Q = this.chick_) { if (Q.from === null || Q.to === null) return null; const q = box(Q.c, Q.from, Q.to), G = this.chickGrid(Q), cells = inside(G, Q.c, q); return { q, cells, sum: total(G, cells) }; },

  chick(dt, hands) {
    this.stars = this.mode?.stars; if (!this.chick_) this.chickDeal(); const Q = this.chick_; this.chickTurn(Q); const P = this.chickPlace(); for (const k of ['t', 'age', 'no', 'swap', 'glow']) Q[k] += dt; Q.joy = Math.max(0, Q.joy - dt); Q.bad = Math.max(0, Q.bad - dt); for (const f of Q.fly) f.t += dt; Q.fly = Q.fly.filter(f => f.t < LIFE);
    if (Q.phase === 'son') { Q.end += dt; if (Q.end > 2.6 && !this.over && !(this.ending > 0)) { if (!Q.N.nests || Q.stage < Q.N.nests - 1) this.chickDeal(); else this.finish(); } return; }
    if (this.ending > 0 || this.over) return; if (Q.phase === 'gel') { if (Q.age < COME) return; Q.phase = 'oyna'; } if (Q.swap < MIX) return; Q.idle += dt; this.chickKeys(Q); if (Q.phase !== 'oyna') return;
    if (!Q.tip && Q.idle > Q.N.help && Q.from === null) Q.tip = moves(this.chickGrid(), Q.c, Q.T)[0]?.cells || null;
    const p = hands.find(h => !h.lost)?.l[8];
    if (this.touch) {
      // Bir köşeye basıp öbür köşeye çekmek ya da iki köşeye sırayla dokunmak.
      if (p) { if (!Q.press) { const at = this.chickAt(p, P, false); Q.press = { at }; if (at === null) { this.chickDrop(Q); return; } Q.pad = null; Q.idle = 0; if (Q.anchor !== null) { Q.from = Q.anchor; Q.press.two = true; } else Q.from = at; Q.to = at; this.say('tick', 1); } else if (Q.from !== null && Q.press.at !== null) { const at = this.chickAt(p, P, true); if (at !== null && at !== Q.to) { Q.to = at; this.say('tick', 1.2); } } return; }
      if (Q.press) { const { two, at } = Q.press; Q.press = null; if (Q.from === null || at === null) return; if (Q.to === Q.from) { if (two) this.chickDrop(Q); else Q.anchor = Q.from; } else this.chickShut(true); } return;
    }
    // Kamera: yumurtada beklemek ipi başlatır; toplam tutunca beklemek kapatır. Başladığı yerde beklemek ipi bırakır.
    const at = p ? this.chickAt(p, P, Q.from !== null) : null; if (at !== Q.over) { Q.over = at; Q.dwell = 0; if (at !== Q.just) Q.just = null; if (Q.from !== null && at !== null) { Q.to = at; this.say('tick', 1.2); } } if (!p) { if ((Q.gone = (Q.gone || 0) + dt) > 1.2) this.chickDrop(Q); return; } Q.gone = 0; if (at === null || at === Q.just) return;
    const gold = this.chickRope()?.sum === Q.T, need = Q.from === null ? HOLD : gold ? SHUT : at === Q.from ? LEAVE : 0; if (!need) { Q.dwell = 0; return; } Q.dwell += dt / need; if (Q.dwell < 1) return; Q.dwell = 0; Q.just = at; Q.idle = 0;
    if (Q.from === null) { Q.from = Q.to = at; this.say('tick', 1); } else if (gold) this.chickShut(); else this.chickDrop(Q);
  },
  chickSay(i, v = {}) { const Q = this.chick_; Q.word = i; Q.fill = v; Q.no = 0; },
  // İp kapanır: tutarsa çatlarlar, tutmazsa toplam söylenir.
  chickShut() {
    const Q = this.chick_, R = this.chickRope(Q); this.chickDrop(Q); Q.idle = 0; if (!R || !R.cells.length) return; if (R.sum !== Q.T) { Q.bad = .6; Q.last = R.cells; this.say('miss', .5); this.chickSay(2, { a: R.sum, n: Q.T }); this.series = 0; return; }
    const P = this.chickPlace(), k = R.cells.length, pts = 2 * Math.max(1, k - 1), mid = { x: P.gx + (R.q.x + R.q.w / 2) * P.s, y: P.gy + (R.q.y + R.q.h / 2) * P.s }; this.chickHatch(R.cells); Q.glow = 0; Q.lit = R.q; this.series = (this.series || 0) + 1; this.bestSeries = Math.max(this.bestSeries, this.series); this.gain(pts, mid.x, mid.y); this.burst(mid.x, mid.y, '#fff3c4', 10 + k * 4); this.say(k > 2 ? 'level' : 'star', 1 + k * .05); Q.joy = k > 2 ? 1.5 : .9; this.chickSay(k > 2 ? 4 : 3, { k, n: Q.T }); this.chickOn();
  },
  chickHatch(cells) { const Q = this.chick_; cells.forEach((i, n) => { const e = Q.eggs.find(e => e.i === i); Q.fly.push({ id: e.id, v: e.v, x: i % Q.c, y: i / Q.c | 0, t: -n * .09, n: Q.out++ }); }); Q.eggs = Q.eggs.filter(e => !cells.includes(e.i)); Q.tip = null; },
  // Yumurta çatladıktan sonra: yuva boşaldı mı, hamle kaldı mı, yeni hedef ne?
  chickOn() {
    const Q = this.chick_, N = Q.N, G = this.chickGrid(); if (Q.eggs.length === 1) { const P = this.chickPlace(), a = this.chickCell(Q.eggs[0].i, P); this.chickHatch([Q.eggs[0].i]); this.gain(1, a.x, a.y); this.chickSay(6); }
    if (!Q.eggs.length) { const last = N.nests && Q.stage >= N.nests - 1; this.gain(CLEAR, this.W / 2, this.H * .45); this.confetti(); this.say('level', 1.2); Object.assign(Q, { phase: 'son', end: N.nests ? 0 : 1.2, joy: 3 }); if (last) this.chickSay(8); return; }
    if (N.turns) { const T = target(G, Q.c, N.turns, Q.T, Q.rnd); if (T) { if (T !== Q.T) { Q.T = T; Q.fresh = Q.t; } return; } } else if (moves(G, Q.c, Q.T).length) return;
    const s = stir(G, Q.c, Q.T, Q.rnd); if (!s) return; for (const m of s) { const e = Q.eggs.find(e => e.i === m.from && !e.moved); Object.assign(e, { from: m.from, v: m.v, moved: true, to: m.to }); } for (const e of Q.eggs) { e.i = e.to; e.moved = false; } Q.swap = 0; Q.pad = null; this.say('whoosh', .8); this.chickSay(5);
  },
  // Klavye: oklar gezer, boşluk ipi başlatır ve kapatır.
  chickKeys(Q) { const l = this.chickPad; if (!l?.length) return; this.chickPad = null; for (const a of l) { if (Q.phase !== 'oyna' || Q.swap < MIX) return; Q.idle = 0; Q.anchor = null; if (Array.isArray(a)) { if (Q.pad === null) Q.pad = (Q.r >> 1) * Q.c + (Q.c >> 1); else { const x = clamp(Q.pad % Q.c + a[0], 0, Q.c - 1), y = clamp((Q.pad / Q.c | 0) + a[1], 0, Q.r - 1); Q.pad = y * Q.c + x; } if (Q.from !== null) Q.to = Q.pad; this.say('tick', 1.1); } else if (Q.pad === null) Q.pad = (Q.r >> 1) * Q.c + (Q.c >> 1); else if (Q.from === null) { Q.from = Q.to = Q.pad; this.say('tick', 1); } else if (Q.from === Q.to) this.chickDrop(Q); else this.chickShut(); } },
  chickWord() {
    const Q = this.chick_, w = T.chickWords, put = (s, v) => s.replace(/\{(\w)\}/g, (_, k) => v[k]); if (Q.no < 2.2 && Q.word >= 0) return put(w[Q.word], { n: Q.T, ...Q.fill }); if (!this.touch && Q.from !== null && this.chickRope()?.sum === Q.T) return w[10]; return put(w[this.touch ? 0 : 1], { n: Q.T });
  },
  // Yumurtanın gözlerle ölçülen yeri: gelirken yukarıdan iner, karışırken kayar.
  chickEgg(e, Q = this.chick_) { const x = e.i % Q.c, y = e.i / Q.c | 0; if (e.from === null || Q.swap >= MIX) return { x, y, up: 0 }; const u = clamp(Q.swap / MIX, 0, 1), k = u * u * (3 - 2 * u), a = e.from % Q.c, b = e.from / Q.c | 0; return { x: a + (x - a) * k, y: b + (y - b) * k, up: Math.sin(Math.PI * u) }; },

  // ---- çizim
  chickDraw(x) {
    const Q = this.chick_; if (!Q || this.over) return; this.chickTurn(Q); const { W, H } = this, P = this.chickPlace(), S = this.view?.scene?.nest ? this.view.scene : null, t = this.clock; x.save(); x.lineCap = x.lineJoin = 'round';
    const R = this.chickRope(Q), gold = R?.sum === Q.T, live = R && (Q.N.live || Q.to === Q.from);
    if (S) { const now = performance.now(), art = S.render({ Q, P, W, H, t, rope: R, gold, eggs: Q.eggs.map(e => ({ ...e, ...this.chickEgg(e) })), dt: Math.min(.1, (now - (this.chickLast || now)) / 1000) }); this.chickLast = now; x.globalAlpha = P.cam ? .94 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.chickFlat(x, Q, P, R, gold, t);
    if (Q.pad !== null && !R) { const a = this.chickCell(Q.pad, P); x.strokeStyle = INK; x.lineWidth = P.s * .09; x.beginPath(); x.roundRect(a.x - P.s * .47, a.y - P.s * .47, P.s * .94, P.s * .94, P.s * .2); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = P.s * .05; x.stroke(); }
    // Kolayda toplam, ipin köşesinde yazar.
    if (R && Q.N.live && live && R.sum) { const r = P.s * .27, X = clamp(P.gx + (R.q.x + R.q.w) * P.s, r, W - r), Y = P.gy + R.q.y * P.s; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = gold ? '#3ecf5a' : R.sum > Q.T ? '#ff5a5a' : '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .14; x.stroke(); x.font = `800 ${r * 1.25}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = gold || R.sum > Q.T ? '#fff' : INK; x.fillText(R.sum, X, Y + r * .06); }
    // Hedef tabelası
    const s = P.sign, k = s.r * (1 + .25 * Math.max(0, 1 - (Q.t - (Q.fresh ?? -9)) * 1.6) + (gold ? .06 * Math.sin(t * 12) : 0)); x.beginPath(); x.roundRect(s.x - k * 1.15, s.y - k * .72, k * 2.3, k * 1.44, k * .42); x.fillStyle = gold ? '#2fae4c' : '#2b1d4f'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = k * .09; x.stroke(); x.font = `800 ${k * 1.08}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe14d'; x.fillText('= ' + Q.T, s.x, s.y + k * .06);
    // Kalan yuvalar
    if (Q.N.nests) for (let i = 0; i < Q.N.nests; i++) { x.beginPath(); x.arc(s.x + (i - (Q.N.nests - 1) / 2) * s.r * .42, s.y + s.r * .98, s.r * .10, 0, TAU); x.fillStyle = i < Q.stage || Q.phase === 'son' && i === Q.stage ? '#ffe14d' : '#ffffff'; x.globalAlpha = i > Q.stage ? .5 : 1; x.fill(); x.globalAlpha = 1; x.strokeStyle = INK; x.lineWidth = s.r * .04; x.stroke(); }
    if (P.cam && Q.over !== null && Q.dwell > .04) this.hogsArc(x, this.chickCell(Q.over, P), P.s * .5, Q.dwell, P.s);
    const hot = Q.no < 2.2 && Q.word; boardText(x, this.chickWord(), P.text, hot === 2 ? '#ffd0d6' : [3, 4, 6, 8, 9].includes(hot) ? '#ffe14d' : '#fff'); x.restore();
  },
  chickFlat(x, Q, P, R, gold, t) {
    const { W, H } = this; if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a5df74'); g.addColorStop(1, '#4aa64a'); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.beginPath(); x.roundRect(P.x, P.y, P.w, P.h, P.s * .25); x.fillStyle = '#e6bd6a'; x.fill(); x.strokeStyle = '#8a5428'; x.lineWidth = P.s * .12; x.stroke();
    const at = (a, b) => ({ x: P.gx + (a + .5) * P.s, y: P.gy + (b + .5) * P.s }); for (const e of Q.eggs) { const q = this.chickEgg(e), a = at(q.x, q.y), in_ = R?.cells.includes(e.i), tip = Q.tip?.includes(e.i), k = Q.phase === 'gel' ? clamp(Q.age * 2.2 - (e.i % Q.c + (e.i / Q.c | 0)) * .06, 0, 1) : 1; if (k > .01) drawEgg(x, a.x, a.y - q.up * P.s * .3, P.s * .42, e.v, k * (in_ ? 1.08 : tip ? 1 + .07 * Math.sin(t * 8) : 1)); }
    if (R) { x.beginPath(); x.roundRect(P.gx + R.q.x * P.s, P.gy + R.q.y * P.s, R.q.w * P.s, R.q.h * P.s, P.s * .22); x.fillStyle = gold ? '#22d45560' : '#ffffff40'; x.fill(); x.strokeStyle = INK; x.lineWidth = P.s * .15; x.stroke(); x.strokeStyle = gold ? '#22d455' : '#fff'; x.lineWidth = P.s * .09; x.stroke(); }
    for (const f of Q.fly) { const a = at(f.x, f.y), u = clamp((f.t - 1) / 1.1, 0, 1); if (f.t < .4) drawEgg(x, a.x + Math.sin(f.t * 60) * P.s * .03, a.y, P.s * .42, f.v); else drawChick(x, a.x + (P.home.x - a.x) * u, a.y + (P.home.y - a.y) * u - Math.abs(Math.sin(u * 14)) * P.s * .3, P.s * .32, Math.sin(t * 20) * .4); }
    if (P.bot) { const i = sprite(Q.joy > 0 ? 'robot-sevinc' : Q.from !== null ? 'robot-dusun' : 'robot-merhaba'); if (i?.width) x.drawImage(i, P.bot.x - P.bot.k / 2, P.bot.y - P.bot.k, P.bot.k, P.bot.k); }
  },
});
