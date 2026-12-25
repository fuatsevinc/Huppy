// Grafik çizeri: verilen fonksiyonun eğrisi parmakla soldan sağa çizilir. Eğri hız treninin rayı olur, robot üstünden geçer.
// Çizim yeşil başlangıç çizgisinde başlar, damalı bitiş çizgisinde biter. Çizilen yerden geriye gidilirse o parça silinir.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0];
export const ROUNDS = 6, SPAN = 5, TALL = 4;   // x: -5..5, y: -4..4
export const NEAR = [.3, .6, 1];   // üç, iki ve bir puan için eğriye ortalama uzaklık, birim olarak
export const MODES = ['dogru', 'parabol', 'karisik'];
GAMES.push({ id: 'graph', icon: 'grafik', art: ['robot-sevinc', 'robot-tamam', 'robot-dusun'], behind: true, modes: MODES.map(id => ({ id, stars: [7, 11, 15] })) });
SPRITES.push('grafik');
const plus = n => n > 0 ? ` + ${n}` : n < 0 ? ` − ${-n}` : '', shift = p => p ? `x${plus(-p)}` : 'x', square = p => p ? `(${shift(p)})²` : 'x²';
// Eğrinin ızgarada kalan, sıfıra en yakın kesintisiz parçası.
export function reach(f) { const ok = x => Math.abs(f(x)) <= TALL + 1e-6, X = i => i / 20, best = []; let run = null; for (let i = -SPAN * 20; i <= SPAN * 20 + 1; i++) { if (i <= SPAN * 20 && ok(X(i))) { run ||= [X(i), X(i)]; run[1] = X(i); } else if (run) { best.push(run); run = null; } } return best.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0] || [0, 0]; }
const LINES = [n => ({ s: 'x' + plus(n), f: x => x + n }), n => ({ s: '−x' + plus(n), f: x => -x + n }), n => ({ s: '2x' + plus(n), f: x => 2 * x + n }), n => ({ s: '−2x' + plus(n), f: x => -2 * x + n }), n => ({ s: 'x/2' + plus(n), f: x => x / 2 + n }), n => ({ s: '−x/2' + plus(n), f: x => -x / 2 + n })];
const CURVES = [(p, q) => ({ s: square(p) + plus(q), f: x => (x - p) ** 2 + q }), (p, q) => ({ s: '−' + square(p) + plus(-q), f: x => -((x - p) ** 2) - q }), (p, q) => ({ s: square(p) + '/2' + plus(q), f: x => (x - p) ** 2 / 2 + q })];
const MIXED = [() => { const p = pickOne([-2, -1, 1, 2]), q = pickOne([-3, -2, -1]); return { s: `|${shift(p)}|${plus(q)}`, f: x => Math.abs(x - p) + q }; }, () => { const q = pickOne([1, 2, 3]); return { s: '−|x|' + plus(q), f: x => -Math.abs(x) + q }; }, () => { const p = pickOne([-4, -3, -2]), q = pickOne([-2, -1, 0, 1]); return { s: `√(${shift(p)})${plus(q)}`, f: x => Math.sqrt(x - p) + q }; }, () => ({ s: 'x³/4', f: x => x ** 3 / 4 }), () => { const a = pickOne([2, 3]); return { s: `${a} sin x`, f: x => a * Math.sin(x) }; }, () => { const a = pickOne([2, 3]); return { s: `${a} cos x`, f: x => a * Math.cos(x) }; }];
export function newGraphs(mode) {
  const used = new Set(), make = k => mode === 'dogru' ? LINES[k < 2 ? k : 2 + (k - 2) % 4](pickOne([-2, -1, 1, 2])) : mode === 'parabol' ? CURVES[k % 3](k < 2 ? 0 : pickOne([-2, -1, 1, 2]), pickOne([-3, -2, -1])) : MIXED[k](), order = mode === 'karisik' ? [0, 1, 3, 2, 4, 5] : [0, 1, 2, 3, 4, 5];
  return order.map(k => { let q; do q = make(k); while (used.has(q.s)); used.add(q.s); const [a, b] = reach(q.f); return { ...q, a, b }; });
}
// İpucu noktaları: doğruda iki uç, eğride her tam sayı.
export const helpers = (q, mode) => { const n = []; for (let x = Math.ceil(q.a - 1e-6); x <= q.b + 1e-6; x++) n.push(x); return (mode === 'dogru' ? [n[0], n.at(-1)] : n).map(x => ({ x, y: q.f(x) })); };
// Çizginin eğriye ortalama uzaklığı. Dik yerlerde küçük kayma büyümesin diye en yakın noktaya bakılır.
export function gap(q, ink) {
  const S = Array.from({ length: 161 }, (_, i) => { const x = q.a + (q.b - q.a) * i / 160; return { x, y: q.f(x) }; }), near = (p, L) => { let d = 99; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], X = b.x - a.x, Y = b.y - a.y, t = clamp(((p.x - a.x) * X + (p.y - a.y) * Y) / (X * X + Y * Y || 1), 0, 1); d = Math.min(d, Math.hypot(p.x - a.x - t * X, p.y - a.y - t * Y)); } return d; }, mean = (A, B) => A.reduce((s, p) => s + near(p, B), 0) / A.length;
  // İki yönden de ölçülür: ne eğrinin atlanan yeri ne de çizginin taşan yeri gizli kalır.
  const D = []; for (let i = 0; i <= 80; i++) { const x = q.a + (q.b - q.a) * i / 80; let j = 1; while (j < ink.length - 1 && ink[j].x < x) j++; const a = ink[j - 1], b = ink[j], t = clamp((x - a.x) / (b.x - a.x || 1), 0, 1); D.push({ x, y: a.y + (b.y - a.y) * t }); } return Math.max(mean(S, D), mean(D, S));
}
export const worth = d => { const i = NEAR.findIndex(n => d <= n); return i < 0 ? 0 : 3 - i; };

Object.assign(Game.prototype, {
  graphPlace() {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5, top = wide ? H * .3 : U * (slim ? .62 : .52), end = wide ? H * .885 : H - U * (slim ? .3 : .25), h = U * (slim ? .1 : .045), sign = wide ? { x: W * .865, y: H * .42, w: W * .22, h: H * .15 } : { x: W / 2, y: top + h, w: W * .7, h: h * 2 }, low = wide ? top : sign.y + h + U * .015, u = Math.min((end - low) / (TALL * 2), (wide ? W * .5 : W * .94) / (SPAN * 2));
    return { u, sign, o: { x: W * (wide ? .47 : .5), y: wide ? end - u * TALL : (low + end) / 2 }, bot: { x: W * .11, y: H * .66, z: Math.min(H * .32, W * .17) }, text: wide ? { x: W * .4, y: H * .2, z: H * .055, w: W * .42 } : { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .9 }, dots: wide ? { x: W * .4, y: H * .085 } : { x: W * .5, y: U * (slim ? .45 : .385) } };
  },
  graphTo(p, P = this.graphPlace()) { return { x: P.o.x + p.x * P.u, y: P.o.y - p.y * P.u }; },
  graphFrom(p, P = this.graphPlace()) { return { x: (p.x - P.o.x) / P.u, y: (P.o.y - p.y) / P.u }; },
  // Sayı tuşları: başlangıç ve bitiş çizgilerinin üstünde üçer yer. İki dokunuş arası düz çizgiyle birleşir.
  graphSpots() { const Q = this.graph_, P = this.graphPlace(); return Q?.phase === 'plan' ? [Q.q.a, Q.q.b].flatMap(x => [2.5, 0, -2.5].map(y => this.graphTo({ x, y }, P))) : []; },
  graphDeal() { const o = this.graph_, k = (o?.k ?? -1) + 1, list = o?.list || newGraphs(this.mode.id); this.graph_ = { k, list, q: list[k], phase: 'plan', t: 0, idle: 0, ink: [], wait: 0, at: null, got: o?.got || [], n: 0, like: 0 }; },
  graph(dt, hands) {
    this.stars = this.mode.stars; if (!this.graph_) this.graphDeal(); const Q = this.graph_, P = this.graphPlace(), { q } = Q; Q.t += dt; Q.idle += dt;
    if (Q.phase === 'show') { if (Q.t > 3.8) { if (Q.k >= ROUNDS - 1) this.finish(); else this.graphDeal(); } return; } if (Q.t < .35) return;
    const pts = hands.filter(h => !h.lost).map(h => this.graphFrom(h.l[8], P)).filter(p => Math.abs(p.y) < TALL + .8 && p.x > q.a - 1 && p.x < q.b + 1.2), last = Q.ink.at(-1), near = p => Math.hypot(p.x - (last ? last.x : q.a), last ? p.y - last.y : 0), p = pts.sort((a, b) => near(a) - near(b))[0]; if (!p) { Q.at = null; Q.wait = 0; if (last && last.x >= q.b - .08) this.graphEnd(); return; }
    p.y = clamp(p.y, -TALL - .3, TALL + .3);
    if (!last) {
      // Kamerada parmak başlangıç çizgisinde kısa süre durur, dokunarak oynarken değmesi yeter.
      if (Math.abs(p.x - q.a) > (this.touch ? .8 : .5)) { Q.wait = 0; Q.at = null; return; } if (!Q.at || Math.hypot(p.x - Q.at.x, p.y - Q.at.y) > .35) { Q.at = p; Q.wait = 0; } Q.wait += dt / .45; if (!this.touch && Q.wait < 1) return;
      Q.ink = [{ x: q.a, y: p.y }]; Q.idle = 0; this.say('tick', .6); return;
    }
    if (!this.touch) { const e = 1 - Math.exp(-dt * 20); Q.pen = Q.pen ? { x: Q.pen.x + (p.x - Q.pen.x) * e, y: Q.pen.y + (p.y - Q.pen.y) * e } : p; } else Q.pen = p; const c = Q.pen, x = clamp(c.x, q.a, q.b);
    if (x > last.x + .04) { const step = Math.floor(x) !== Math.floor(last.x); Q.ink.push({ x, y: c.y }); Q.idle = 0; if (step) this.say('tick', .4); }
    else if (x < last.x - .15) { const j = Q.ink.findIndex(i => i.x >= x), y = Q.ink[Math.max(0, j)].y; if (Math.abs(c.y - y) < 1.2 || x < q.a + .3) { Q.ink = Q.ink.filter(i => i.x < x); Q.ink.push({ x: Q.ink.length ? x : q.a, y: c.y }); Q.idle = 0; } }
    else if (c.y !== last.y && Math.abs(c.y - last.y) > .05) last.y = c.y;   // yerinde yukarı aşağı oynayan parmak ucu düzeltir
    Q.done = x >= q.b - .08 ? (Q.done || 0) + dt : 0; if (Q.done > .35) this.graphEnd();
  },
  graphEnd() {
    const Q = this.graph_, d = gap(Q.q, Q.ink), n = worth(d), m = this.graphTo({ x: (Q.q.a + Q.q.b) / 2, y: 0 }); Object.assign(Q, { phase: 'show', t: 0, n, like: Math.round(100 * clamp(1 - d / 2.5, 0, 1)), pen: null }); Q.got[Q.k] = n;
    if (!n) { this.series = 0; this.say('miss', .8); return; } this.gain(n, m.x, m.y); this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); if (n === 3) this.confetti(); this.say('star');
  },
  graphHelp() { const Q = this.graph_; return Q.phase === 'plan' && (Q.k < 2 || Q.idle > 14 || Q.help) ? (Q.help = true) : false; },
  graphWord() { const Q = this.graph_, w = T.graphWords; if (Q.phase === 'show') return w[6 - Q.n]; return Q.ink.length ? w[2] : this.graphHelp() ? w[1] : w[0]; },

  // ---- çizim
  graphDraw(x) {
    const Q = this.graph_; if (!Q || this.over) return; const { U, W, H } = this, P = this.graphPlace(), { u, o } = P, { q } = Q, t = this.clock, cam = !this.touch, show = Q.phase === 'show', at = (X, Y) => this.graphTo({ x: X, y: Y }, P);
    const label = (s, X, Y, z, w, c = '#fff') => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); }, pic = (k, X, Y, z, a = 0) => { x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(sticker(k), -z / 2, -z / 2, z, z); x.restore(); }, line = (L, c, w) => { x.beginPath(); L.forEach((p, i) => { const s = this.graphTo(p, P); i ? x.lineTo(s.x, s.y) : x.moveTo(s.x, s.y); }); x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
    x.save(); x.lineCap = x.lineJoin = 'round';
    if (!cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4b3bb8'); g.addColorStop(1, '#ff9fc0'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    this.handsBehind?.(x);   // gerçek el ızgaranın arkasında kalır, çizgiyi örtmez
    // Izgara ve eksenler.
    const A = at(-SPAN, TALL), B = at(SPAN, -TALL); x.beginPath(); x.roundRect(A.x - u * .2, A.y - u * .12, B.x - A.x + u * .4, B.y - A.y + u * .24, u * .3); x.fillStyle = cam ? '#fffdf48c' : '#fffdf4'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .006; x.stroke();
    x.lineWidth = U * .002; x.strokeStyle = cam ? '#1c143070' : '#8fb7dc'; x.beginPath(); for (let i = -SPAN; i <= SPAN; i++) { const a = at(i, TALL), b = at(i, -TALL); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); } for (let i = -TALL; i <= TALL; i++) { const a = at(-SPAN, i), b = at(SPAN, i); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); } x.stroke();
    line([{ x: -SPAN, y: 0 }, { x: SPAN, y: 0 }], INK, U * .006); line([{ x: 0, y: -TALL }, { x: 0, y: TALL }], INK, U * .006); x.fillStyle = INK; x.font = `700 ${Math.max(u * .36, U * .026)}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = -SPAN + 1; i < SPAN; i++) if (i) { const p = at(i, 0); x.fillText(String(i).replace('-', '−'), p.x, p.y + u * .32); } for (let i = -TALL + 1; i < TALL; i++) if (i) { const p = at(0, i); x.fillText(String(i).replace('-', '−'), p.x - u * .3, p.y); }
    // Başlangıç çizgisi yeşil, bitiş çizgisi damalı.
    if (!show) { const a = at(q.a, TALL), b = at(q.b, TALL), h = TALL * 2 * u, w = U * .012 * (Q.ink.length ? 1 : 1 + .4 * Math.sin(t * 6)); x.fillStyle = '#1fc24a'; x.fillRect(a.x - w / 2, a.y, w, h); for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? INK : '#fff'; x.fillRect(b.x + (j - 1) * U * .009, b.y + i * h / 24, U * .009, h / 24); } }
    if (this.graphHelp()) for (const p of helpers(q, this.mode.id)) { const s = this.graphTo(p, P); x.beginPath(); x.arc(s.x, s.y, u * (.15 + .02 * Math.sin(t * 5)), 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    if (Q.wait > .05 && Q.at && !Q.ink.length && cam) { const s = this.graphTo({ x: q.a, y: Q.at.y }, P); x.beginPath(); x.arc(s.x, s.y, u * .4, -TAU / 4, -TAU / 4 + TAU * clamp(Q.wait, 0, 1)); x.strokeStyle = '#ff7a1a'; x.lineWidth = U * .014; x.stroke(); }
    // Doğru eğri ray olarak kurulur: direkler, traversler ve iki ray; robot vagonla geçer.
    if (show) { const f = clamp(Q.t / .9, 0, 1), end = q.a + (q.b - q.a) * f, S = []; for (let i = 0; i <= 120; i++) { const X = q.a + (q.b - q.a) * i / 120; if (X <= end + 1e-6) S.push({ x: X, y: q.f(X) }); } x.strokeStyle = '#b8763c'; x.lineWidth = U * .006; x.beginPath(); for (let i = 0; i < S.length; i += 6) { const a = this.graphTo(S[i], P), b = at(S[i].x, -TALL); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); } x.stroke(); if (S.length > 1) { line(S, INK, U * .026); line(S, '#1fc24a', U * .016); } }
    if (Q.ink.length) { const L = Q.ink.length > 1 ? Q.ink : [Q.ink[0], { x: Q.ink[0].x + .01, y: Q.ink[0].y }]; x.globalAlpha = show ? .75 : 1; line(L, INK, U * .02); line(L, '#ff4f8f', U * .012); x.globalAlpha = 1; if (!show) { const s = this.graphTo(Q.ink.at(-1), P); x.beginPath(); x.arc(s.x, s.y, u * .2, 0, TAU); x.fillStyle = '#ff4f8f'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .006; x.stroke(); } }
    if (show && Q.t > .9) { const f = clamp((Q.t - .9) / 2.3, 0, 1), X = q.a + (q.b - q.a) * f, d = .02, X1 = clamp(X - d, q.a, q.b), X2 = clamp(X + d, q.a, q.b), a = -Math.atan2(q.f(X2) - q.f(X1), X2 - X1), s = this.graphTo({ x: X, y: q.f(X) }, P), z = u * 1.5; cart(x, s.x, s.y, z, a, () => pic(Q.n ? 'robot-sevinc' : 'robot-tamam', 0, -z * .72, z * 1.1), t, U); }
    // Denklem tabelası.
    const g = P.sign; x.beginPath(); x.roundRect(g.x - g.w / 2, g.y - g.h / 2, g.w, g.h, g.h * .25); x.fillStyle = '#2a2050'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .006; x.stroke(); const pair = show && W < H; label(`y = ${q.s}`, g.x - (pair ? g.w * .17 : 0), g.y + g.h * .04, Math.min(g.h * .56, U * .1), g.w * (pair ? .56 : .9), '#ffe27a');
    if (show) { const b = W > H ? { x: g.x, y: g.y + g.h * 1.25 } : { x: g.x + g.w * .3, y: g.y + g.h * .04 }; label(`${Q.like}/100`, b.x, b.y, W > H ? U * .08 : Math.min(g.h * .5, U * .08), W > H ? U * .3 : g.w * .32, ['#ffd0d6', '#ff9d3d', '#ffcb2e', '#7dff9b'][Q.n]); }
    if (W > H && !show) pic('robot-dusun', P.bot.x, P.bot.y, P.bot.z);
    const w = P.text; label(this.graphWord(), w.x, w.y, w.z, w.w, show && !Q.n ? '#ffd0d6' : '#fff'); for (let i = 0; i < ROUNDS; i++) { const n = Q.got[i]; x.beginPath(); x.arc(P.dots.x + (i - (ROUNDS - 1) / 2) * U * .055, P.dots.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff60' : ['#8f8aa8', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    x.restore();
  },
  graphFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
// Hız treninin vagonu: tekerlekleri raya değer, yolcu içine çizilir. Kart ve kapak da kullanır.
export function cart(x, X, Y, z, a, rider, t = 0, U = z * 10) {
  x.save(); x.translate(X, Y); x.rotate(a); rider?.(); x.beginPath(); x.moveTo(-z * .62, -z * .52); x.lineTo(z * .5, -z * .52); x.quadraticCurveTo(z * .82, -z * .4, z * .72, -z * .14); x.lineTo(-z * .56, -z * .14); x.closePath(); x.fillStyle = '#ff3d5a'; x.fill(); x.strokeStyle = INK; x.lineWidth = z * .05; x.lineJoin = 'round'; x.stroke(); x.fillStyle = '#ffcb2e'; x.fillRect(-z * .5, -z * .38, z * 1.05, z * .08);
  for (const w of [-.36, .4]) { x.beginPath(); x.arc(z * w, -z * .12, z * .13, 0, TAU); x.fillStyle = '#5a5672'; x.fill(); x.stroke(); x.beginPath(); x.arc(z * w, -z * .12, z * .04, 0, TAU); x.fillStyle = '#fff'; x.fill(); } x.restore();
}
