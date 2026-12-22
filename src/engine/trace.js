// Havada harf çiz: parmak başlangıç noktasından başlar, çizginin üstünden giderek harfi tamamlar.
// Çizgiden çıkmak ceza değildir: iz olduğu yerde bekler, parmak ona dönünce sürer. Yıldızı çizgiye yakınlık belirler.
import { T } from '../i18n/oyun.js';
import { GAMES, Game, sprite, SPRITES } from './games.js';
import './more.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), STEP = .01, ROUND = 5, COLORS = ['#ff3d5a', '#1e7bff', '#1fc24a', '#ff8a14'];
GAMES.push({ id: 'trace', icon: 'harf', modes: ['yol', 'buyuk', 'kucuk', 'rakam'].map(id => ({ id, stars: [5, 9, 13] })) });
SPRITES.push('harf');

// Vuruşlar 1x1 kutuda, yazılış sırasıyla. M ve L nokta, C eğri, E elips yayı: merkez, yarıçaplar, başlangıç ve bitiş açısı (0 sağ, 90 aşağı).
const O = 'E.5 .5 .38 .5 -90 -450', BOWL = 'E.48 .535 .2 .185 -35 -395', BACK = 'E.52 .535 .2 .185 180 540', ARCH = 'M.32 .53E.5 .53 .18 .18 180 360L.68 .72', P_ = 'M.24 0L.5 0E.5 .27 .28 .27 -90 90L.24 .54', DOT = (x, y) => `M${x} ${y}L${x} ${y + .001}`;
const GLYPHS = {
  A: ['M.5 0L.15 1', 'M.5 0L.85 1', 'M.28 .64L.72 .64'], B: ['M.2 0L.2 1', 'M.2 0L.5 0E.5 .24 .26 .24 -90 90L.2 .48L.52 .48E.52 .74 .3 .26 -90 90L.2 1'], C: ['E.54 .5 .38 .5 -50 -310'], D: ['M.2 0L.2 1', 'M.2 0L.4 0E.4 .5 .42 .5 -90 90L.2 1'],
  E: ['M.25 0L.25 1', 'M.25 0L.78 0', 'M.25 .48L.7 .48', 'M.25 1L.78 1'], F: ['M.25 0L.25 1', 'M.25 0L.78 0', 'M.25 .48L.7 .48'], G: ['E.52 .5 .38 .5 -50 -360L.58 .5'], H: ['M.2 0L.2 1', 'M.8 0L.8 1', 'M.2 .5L.8 .5'], I: ['M.5 0L.5 1'],
  J: ['M.65 0L.65 .74E.42 .74 .23 .26 0 160'], K: ['M.22 0L.22 1', 'M.78 0L.22 .56', 'M.4 .38L.8 1'], L: ['M.27 0L.27 1L.77 1'], M: ['M.14 0L.14 1', 'M.14 0L.5 .66L.86 0L.86 1'], N: ['M.2 0L.2 1', 'M.2 0L.8 1L.8 0'], O: [O],
  P: ['M.24 0L.24 1', P_], Q: [O, 'M.6 .72L.88 1'], R: ['M.24 0L.24 1', P_, 'M.46 .54L.8 1'], S: ['E.5 .25 .27 .25 -30 -270E.5 .75 .29 .25 -90 150'], T: ['M.5 0L.5 1', 'M.15 0L.85 0'], U: ['M.2 0L.2 .68E.5 .68 .3 .32 180 0L.8 0'],
  V: ['M.15 0L.5 1L.85 0'], W: ['M.06 0L.28 1L.5 .25L.72 1L.94 0'], X: ['M.2 0L.8 1', 'M.8 0L.2 1'], Y: ['M.18 0L.5 .5', 'M.82 0L.5 .5L.5 1'], Z: ['M.2 0L.8 0L.2 1L.8 1'],
  a: [BOWL, 'M.68 .35L.68 .72'], b: ['M.32 0L.32 .72', BACK], c: ['E.52 .535 .2 .185 -45 -315'], d: [BOWL, 'M.68 0L.68 .72'], e: ['M.3 .535L.7 .535E.5 .535 .2 .185 0 -315'], f: ['E.58 .14 .13 .14 -30 -180L.45 .72', 'M.3 .35L.64 .35'],
  g: [BOWL, 'M.68 .35L.68 .84E.49 .84 .19 .16 0 150'], h: ['M.32 0L.32 .72', ARCH], i: ['M.5 .35L.5 .72', DOT(.5, .17)], ı: ['M.5 .35L.5 .72'], j: ['M.56 .35L.56 .86E.42 .86 .14 .14 0 140', DOT(.56, .17)], k: ['M.34 0L.34 .72', 'M.66 .35L.34 .57', 'M.45 .5L.68 .72'], l: ['M.5 0L.5 .72'],
  m: ['M.18 .35L.18 .72', 'M.18 .51E.34 .51 .16 .16 180 360L.5 .72', 'M.5 .51E.66 .51 .16 .16 180 360L.82 .72'], n: ['M.32 .35L.32 .72', ARCH], o: ['E.5 .535 .2 .185 -90 -450'], p: ['M.32 .35L.32 1', BACK], q: [BOWL, 'M.68 .35L.68 1'], r: ['M.38 .35L.38 .72', 'M.38 .53E.54 .53 .16 .18 180 310'],
  s: ['E.5 .4425 .14 .0925 -30 -270E.5 .6275 .15 .0925 -90 150'], t: ['M.48 .12L.48 .6E.6 .6 .12 .12 180 70', 'M.32 .35L.66 .35'], u: ['M.32 .35L.32 .54E.5 .54 .18 .18 180 0L.68 .35', 'M.68 .35L.68 .72'], v: ['M.3 .35L.5 .72L.7 .35'], w: ['M.2 .35L.35 .72L.5 .42L.65 .72L.8 .35'], x: ['M.33 .35L.67 .72', 'M.67 .35L.33 .72'], y: ['M.3 .35L.5 .72', 'M.7 .35L.4 1'], z: ['M.33 .35L.67 .35L.33 .72L.67 .72'],
  0: ['E.5 .5 .3 .5 -90 -450'], 1: ['M.3 .22L.52 0L.52 1'], 2: ['E.5 .28 .28 .28 180 380L.2 1L.8 1'], 3: ['E.48 .24 .26 .24 -150 90E.48 .74 .3 .26 -90 150'], 4: ['M.6 0L.16 .68L.86 .68', 'M.64 .36L.64 1'], 5: ['M.3 0L.27 .454E.48 .68 .3 .32 -135 150', 'M.3 0L.76 0'], 6: ['M.68 .02C.4 .16 .2 .42 .2 .7E.5 .7 .3 .3 180 -180'], 7: ['M.2 0L.8 0L.4 1'], 8: ['E.5 .25 .25 .25 -60 -270E.5 .75 .3 .25 -90 270E.5 .25 .25 .25 90 -60'], 9: ['E.5 .3 .28 .3 0 -360L.7 1'],
};
// Yollar: harften önceki el alıştırması, kolaydan zora.
const ROADS = ['M.05 .5L.95 .5', 'M.5 .02L.5 .98', 'E.5 .85 .42 .75 180 360', 'M.05 .9L.5 .1L.95 .9', 'E.5 .5 .44 .44 -90 -450', 'M.05 .95L.05 .65L.35 .65L.35 .35L.65 .35L.65 .05L.95 .05', 'E.2 .5 .15 .3 180 360E.5 .5 .15 .3 180 0E.8 .5 .15 .3 180 360', 'M.04 .8C.5 .8 .75 .6 .75 .35E.5 .35 .25 .3 0 -180C.25 .6 .5 .8 .96 .8', 'M.5 .3C.4 0 .02 .05 .06 .4C.1 .65 .35 .8 .5 .97C.65 .8 .9 .65 .94 .4C.98 .05 .6 0 .5 .3', 'E.5 .5 .12 .12 180 360E.42 .5 .2 .2 0 180E.5 .5 .28 .28 180 360E.42 .5 .36 .36 0 180'];
ROADS.forEach((r, i) => { GLYPHS['yol' + i] = [r]; });
// İşaretli harfler: gövde işarete yer açmak için kısalır, işaret en son çizilir.
const twoDots = y => [DOT(.37, y), DOT(.63, y)], breve = y => [`E.5 ${y} .15 .09 160 20`], tilde = y => [`M.32 ${y + .06}C.42 ${y - .1} .58 ${y + .12} .68 ${y - .04}`], hat = y => [`M.36 ${y + .12}L.5 ${y}L.64 ${y + .12}`], tail = (x, y) => [`M${x} ${y}E${x} ${y + .08} .09 .06 -90 130`];
const MARKED = { Ä: ['A', .22, 1, twoDots(.04)], Ö: ['O', .22, 1, twoDots(.04)], Ü: ['U', .22, 1, twoDots(.04)], Ğ: ['G', .22, 1, breve(.02)], İ: ['I', .22, 1, [DOT(.5, .04)]], Ñ: ['N', .22, 1, tilde(.04)], Ç: ['C', 0, .82, tail(.54, .84)], Ş: ['S', 0, .82, tail(.5, .84)],
  ä: ['a', 0, 1, twoDots(.18)], ö: ['o', 0, 1, twoDots(.18)], ü: ['u', 0, 1, twoDots(.18)], ğ: ['g', 0, 1, breve(.12)], ñ: ['n', 0, 1, tilde(.18)], ç: ['c', 0, 1, tail(.52, .74)], ş: ['s', 0, 1, tail(.5, .74)],
  // Vietnamca: şapka, hilal, çizgili D ve boynuzlu O ile U
  Ă: ['A', .22, 1, breve(.02)], Â: ['A', .22, 1, hat(0)], Ê: ['E', .22, 1, hat(0)], Ô: ['O', .22, 1, hat(0)], Đ: ['D', 0, 1, ['M.06 .5L.42 .5']], Ơ: ['O', .1, 1, ['M.77 .23C.9 .22 .95 .12 .9 .02']], Ư: ['U', .1, 1, ['M.8 .2C.93 .19 .98 .1 .93 0']],
  ă: ['a', 0, 1, breve(.14)], â: ['a', 0, 1, hat(.13)], ê: ['e', 0, 1, hat(.13)], ô: ['o', 0, 1, hat(.13)], đ: ['d', 0, 1, ['M.54 .14L.82 .14']], ơ: ['o', 0, 1, ['M.64 .4C.75 .4 .8 .33 .76 .25']], ư: ['u', 0, 1, ['M.68 .42C.79 .42 .84 .34 .8 .26']] };

export function sample(d, y0 = 0, y1 = 1) {
  const raw = []; for (const [, c, args] of d.matchAll(/([MLCE])([^MLCE]*)/g)) {
    const n = args.match(/-?\d*\.?\d+/g).map(Number), last = raw.at(-1);
    if (c === 'E') { const [x, y, rx, ry, a, b] = n; for (let i = 0; i <= 60; i++) { const t = (a + (b - a) * i / 60) / 360 * TAU; raw.push({ x: x + Math.cos(t) * rx, y: y + Math.sin(t) * ry }); } }
    else if (c === 'C') for (let i = 1; i <= 40; i++) { const t = i / 40, u = 1 - t, f = k => u ** 3 * last[k ? 'y' : 'x'] + 3 * u * u * t * n[k] + 3 * u * t * t * n[2 + k] + t ** 3 * n[4 + k]; raw.push({ x: f(0), y: f(1) }); }
    else raw.push({ x: n[0], y: n[1] });
  }
  for (const p of raw) p.y = y0 + p.y * (y1 - y0); const out = [raw[0]]; let left = STEP;
  for (let i = 1; i < raw.length; i++) { let a = raw[i - 1], d = D(a, raw[i]); while (d >= left) { a = { x: a.x + (raw[i].x - a.x) * left / d, y: a.y + (raw[i].y - a.y) * left / d }; out.push(a); d = D(a, raw[i]); left = STEP; } left -= d; }
  return out;
}
const cache = new Map();
export function strokes(c) {
  if (!cache.has(c)) { const m = MARKED[c]; cache.set(c, m ? [...GLYPHS[m[0]].map(d => sample(d, m[1], m[2])), ...m[3].map(d => sample(d))] : GLYPHS[c].map(d => sample(d))); } return cache.get(c);
}
// Alfabe sayfanın dilinden gelir. Türkçede I'nın küçüğü ı, İ'nin küçüğü i'dir.
export function symbols(mode, alphabet) {
  if (mode === 'yol') return ROADS.map((_, i) => 'yol' + i); if (mode === 'rakam') return [...'1234567890']; const all = [...alphabet];
  return mode === 'buyuk' ? all : all.map(c => c === 'İ' ? 'i' : c === 'I' && all.includes('İ') ? 'ı' : c.toLowerCase());
}
// Her tur kaldığı harften sürer; böylece bütün alfabe sırayla çizilir.
const at = {};

Object.assign(Game.prototype, {
  tracePlace() { const { U, W, H } = this, tall = H > W, S = tall ? Math.min(W * .84, H * .5) : H * .64; return { S, x: W / 2 - S / 2, y: tall ? H * .56 - S / 2 : H * .22, dots: tall ? { x: W / 2, y: U * .44 } : { x: W * .43, y: H * .1 } }; },
  traceNext() { const m = this.mode.id, list = symbols(m, T.alphabet), n = at[m] || 0; at[m] = (n + 1) % list.length; const o = this.trace_; this.trace_ = { c: list[n % list.length], s: 0, k: -1, sum: 0, n: 0, done: 0, marks: o?.marks || [] }; },
  trace(dt, hands) {
    this.stars = this.mode.stars; if (!this.trace_) this.traceNext(); const Q = this.trace_;
    if (Q.done) { if ((Q.done -= dt) <= 0) { if (Q.marks.length >= ROUND) { Q.done = .01; this.finish(); } else this.traceNext(); } return; }
    const { S, x, y } = this.tracePlace(), all = strokes(Q.c), small = this.mode.id === 'kucuk', R = (this.touch ? .1 : .12) * (small ? .85 : 1);
    // Parmağın iki kare arasındaki yolu da sayılır: hızlı çizen çocuk izi kaçırmaz.
    for (const h of hands) { const a = h.tap ? h.l[8] : h.p[8], b = h.l[8], n = clamp(Math.ceil(D(a, b) / S / .03), 1, 40); for (let i = 1; i <= n && !Q.done; i++) this.traceAt({ x: (a.x + (b.x - a.x) * i / n - x) / S, y: (a.y + (b.y - a.y) * i / n - y) / S }, R); }
    // Ok tuşları: basılan yön çizginin yönüne uyunca kalem çizginin üstünde ilerler.
    const A = this.arrow; if (A && !Q.done) { const P = all[Q.s], k = Math.max(0, Q.k), f = P[Math.min(P.length - 1, k + 5)], g = P[k], l = D(f, g) || 1; if (P.length < 6 || ((f.x - g.x) * A.x + (f.y - g.y) * A.y) / l > .35) { this.pen = (this.pen || 0) + dt * .5 / STEP; const m = this.pen | 0; this.pen -= m; if (m) this.traceTo(k + m, 0); } }
  },
  traceAt(p, R) {
    const Q = this.trace_, P = strokes(Q.c)[Q.s]; if (Q.k < 0) { if (D(p, P[0]) < R) this.traceTo(0, 0); return; }
    // Yalnızca izin biraz ilerisine bakılır; kesişen harflerde (8 gibi) kısa yol olmaz.
    let k = Q.k, d = D(p, P[k]); for (let j = k + 1; j < Math.min(P.length, k + 13); j++) { const e = D(p, P[j]); if (e < d) { d = e; k = j; } } if (d < R && k > Q.k) this.traceTo(k, d);
  },
  traceTo(k, d) {
    const Q = this.trace_, all = strokes(Q.c), P = all[Q.s], { S, x, y } = this.tracePlace(), before = Q.k; Q.k = Math.min(k, P.length - 1); Q.sum += d; if (d) Q.n++;
    const note = (n, v = .22) => { try { this.sound?.note(392 * 2 ** (n / 12), v, .3, 0, 'marimba'); } catch (e) { console.warn(e); } };
    if ((before / 12 | 0) !== (Q.k / 12 | 0) || before < 0) note([0, 2, 4, 7, 9][(Q.k / 12 | 0) % 5]);
    if (Q.k < P.length - 8) return; Q.k = -1; Q.s++; const e = P.at(-1), X = x + e.x * S, Y = y + e.y * S; this.burst(X, Y, COLORS[(Q.s - 1) % 4], 10, .5);
    if (Q.s < all.length) { note(12, .3); return; }
    const off = Q.n ? Q.sum / Q.n : 0, stars = off < .035 ? 3 : off < .06 ? 2 : 1; Q.marks = [...Q.marks, stars]; Q.done = 1.6; this.series = stars === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); this.gain(stars, this.W / 2, y + S * .3); this.confetti(); this.say('star');
  },
  traceDraw(x) {
    const Q = this.trace_; if (!Q || this.over) return; const { U } = this, { S, x: X, y: Y, dots } = this.tracePlace(), all = strokes(Q.c), w = S * (this.mode.id === 'kucuk' ? .085 : .12), px = p => [X + p.x * S, Y + p.y * S], t = this.clock;
    const line = (P, a, b, c, W) => { if (b < a) return; x.strokeStyle = c; x.lineWidth = W; x.beginPath(); x.moveTo(...px(P[a])); for (let i = a + 1; i <= b; i++) x.lineTo(...px(P[i])); if (b === a) x.lineTo(px(P[a])[0] + .1, px(P[a])[1]); x.stroke(); };
    x.save(); x.lineCap = x.lineJoin = 'round';
    if (Q.done) { const k = 1 + .05 * Math.sin(Math.min(1, (1.6 - Q.done) * 3) * Math.PI); x.translate(X + S / 2, Y + S / 2); x.scale(k, k); x.translate(-X - S / 2, -Y - S / 2); }
    for (const P of all) line(P, 0, P.length - 1, '#1c1430', w * 1.35); for (const P of all) line(P, 0, P.length - 1, '#ffffff', w);
    all.forEach((P, i) => { if (i < Q.s) line(P, 0, P.length - 1, COLORS[i % 4], w * .8); });
    if (!Q.done) {
      const P = all[Q.s], k = Math.max(0, Q.k); line(P, 0, Q.k, COLORS[Q.s % 4], w * .8);
      // Kalan yol noktalı, başında yön oku.
      x.fillStyle = '#8b84a3'; for (let i = k + 14; i < P.length; i += 7) { x.beginPath(); x.arc(...px(P[i]), w * .08, 0, TAU); x.fill(); }
      if (this.mode.id === 'yol') { const s = w * 1.7; const [ex, ey] = px(P.at(-1)); x.drawImage(sprite('yıldız'), ex - s / 2, ey - s / 2, s, s); }
      const [hx, hy] = px(P[k]), r = w * (.62 + .07 * Math.sin(t * 6)); x.fillStyle = '#ffcb2e'; x.strokeStyle = '#1c1430'; x.lineWidth = w * .11; x.beginPath(); x.arc(hx, hy, r, 0, TAU); x.fill(); x.stroke();
      if (P.length > 8) { const f = P[Math.min(P.length - 1, k + 6)], a = Math.atan2(f.y - P[k].y, f.x - P[k].x); x.save(); x.translate(hx, hy); x.rotate(a); x.lineWidth = w * .14; x.beginPath(); x.moveTo(-r * .42, 0); x.lineTo(r * .42, 0); x.moveTo(r * .08, -r * .36); x.lineTo(r * .44, 0); x.lineTo(r * .08, r * .36); x.stroke(); x.restore(); }
    }
    x.restore();
    // Turdaki beş çizim: bitenlerin altında aldığı yıldızlar.
    const g = U * .085; for (let i = 0; i < ROUND; i++) { const m = Q.marks[i], cx = dots.x + (i - 2) * g, now = i === Q.marks.length; x.fillStyle = m ? '#1fc24a' : now ? '#ffcb2e' : '#ffffff'; x.strokeStyle = '#1c1430'; x.lineWidth = U * .006; x.beginPath(); x.arc(cx, dots.y, U * (now ? .026 : .021), 0, TAU); x.fill(); x.stroke(); for (let s = 0; s < (m || 0); s++) x.drawImage(sprite('yıldız'), cx + (s - (m - 1) / 2) * U * .024 - U * .016, dots.y + U * .026, U * .032, U * .032); }
  },
});
