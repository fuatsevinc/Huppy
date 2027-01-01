// Atla Dal Penguen: buz parçalarındaki penguenlerden biri yanındakinin üstünden boş buza atlar, üstünden atlanan suya dalıp maskotun yanına yüzer. Tek penguen kalınca bölüm biter.
// Kurallar floe-rules.js'te, bölümler floe-levels.js'tedir. Sahne floe3d.js'tedir; açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { board, count, leap, moves, solve } from './floe-rules.js';
import { LEVELS } from './floe-levels.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .75, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
export const ROUNDS = 6, JUMP = .52, SWIM = 2.1, WON = 3.0, KEYS = ['geri', 'bastan', 'ipucu'];
const STARS = [6, 11, 15];
GAMES.push({ id: 'floe', icon: 'ad-penguen', art: ['ad-penguen', 'robot-sevinc', 'robot-merhaba'], glass: true, load: root => import('./floe3d.js').then(m => m.open(root)), modes: ['kolay', 'orta', 'zor'].map(id => ({ id, stars: STARS })) });
SPRITES.push('ad-penguen');

Object.assign(Game.prototype, {
  floeStart(rnd = Math.random) { const all = LEVELS[this.mode?.id] || LEVELS.kolay, set = []; for (const l of all) { const free = l.filter(r => !set.includes(r)); set.push(free[rnd() * free.length | 0]); } this.floe_ = { set: set.map(r => rnd() < .5 ? r : r.split('/').map(q => [...q].reverse().join('')).join('/')), k: -1, t: 0, done: [], over: null, stay: null, dwell: 0, press: false, pad: null }; this.floeDeal(); },
  floeDeal() { const Q = this.floe_; if (++Q.k >= ROUNDS) { this.finish(); return; } Object.assign(Q, { G: board(Q.set[Q.k]), tips: 0 }); this.floeReset(); Q.no = 9; },
  floeReset() { const Q = this.floe_; Object.assign(Q, { m: Q.G.start, men: Q.G.cells.flatMap((c, i) => c.on ? [{ i, was: i, t: 9 }] : []), swim: [], past: [], sel: null, phase: 'oyun', pt: 0, idle: 0, busy: 0, word: -1, no: 9, tip: null, over: null, stay: null, dwell: 0, pad: null, moves: null, all: count(Q.G.start) }); },
  floePlace() {
    const { U, W, H, touch } = this, n = this.floe_.G.n, wide = W > H, slim = H > W * 1.5, cam = !touch;
    // Kamerada alt ortada kayıt düğmesi durur; düğmeler onun iki yanında ve üstünde kalır.
    if (wide) { const w = Math.min(H * (cam ? .80 : .84), W * .47), s = w / n, r = Math.min(H * .075, W * .042), X = W * .775; return { s, n, w, x: W * .36 - w / 2, y: H * (cam ? .465 : .525) - w / 2, chips: { x: X, y: H * .46, h: Math.min(H * .11, W * .06) }, text: { x: X, y: H * .575, z: H * .05, w: W * .25, lines: 2 }, keys: KEYS.map((k, i) => ({ id: k, x: X - r * .6 + (i - 1) * r * 2.5, y: H * .79, r })), left: { x: W * .36 - w / 2 - r * 1.1, y: H * .31, r }, dots: { x: X, y: H * .68 } }; }
    const top = U * (slim ? .70 : .52), end = H - U * (cam ? .39 : slim ? .34 : .25), w = Math.min(end - top, W * .93), s = w / n, y = top + (end - top - w) * .6, r = U * .066, ky = y + w + U * .105; return { s, n, w, x: (W - w) / 2, y, chips: { x: W * .5, y: U * .45, h: U * .085 }, text: { x: W * .5, y: U * (slim ? .5 : .455), z: U * .05, w: W * .94, lines: 1 }, keys: KEYS.map((k, i) => ({ id: k, x: W * (cam ? [.28, .90, .72][i] : .40) + (cam ? 0 : (i - .5) * r * 2.6), y: ky, r })), left: { x: W * .10, y: ky, r }, dots: { x: W / 2, y: U * (slim ? .41 : .385) } };
  },
  // Buz parçasının ekrandaki yeri; üç boyutlu sahne varsa onun gösterdiği yer.
  floeAt(i, P = this.floePlace()) { const Q = this.floe_, S = this.view?.scene; if (S?.floes) { S.seat(Q.G, P, this.W, this.H, !this.touch); return S.see(i); } const c = Q.G.cells[i]; return { x: P.x + (c.x + .5) * P.s, y: P.y + (c.y + .5) * P.s }; },
  floeMoves() { const Q = this.floe_; return Q.moves ||= moves(Q.G, Q.m); },
  floeCan(k) { const Q = this.floe_; return Q.phase === 'oyun' && (k === 'ipucu' || Q.past.length > 0); },
  floeSpots() {
    const Q = this.floe_; if (!Q || Q.phase !== 'oyun' || Q.busy > 0) return []; const P = this.floePlace(), out = P.keys.filter(k => this.floeCan(k.id)).map(k => ({ ...k, go: true }));
    Q.G.cells.forEach((_, i) => { const on = Q.m >> i & 1, to = Q.sel !== null && this.floeMoves().some(j => j.from === Q.sel && j.to === i); if (on || to) out.push({ ...this.floeAt(i, P), r: P.s * .5, id: i, go: to || this.floeMoves().some(j => j.from === i) }); }); return out;
  },
  floeOver(p) { let best = null, d = 1.1; for (const s of this.floeSpots()) { const k = Math.hypot(s.x - p.x, s.y - p.y) / s.r; if (k < d) { d = k; best = s.id; } } return best; },
  floe(dt, hands) {
    this.stars = this.mode?.stars || STARS; if (!this.floe_) this.floeStart(); const Q = this.floe_; for (const k of ['t', 'pt', 'no', 'idle']) Q[k] += dt; for (const m of [...Q.men, ...Q.swim]) m.t += dt; if (!hands.some(h => !h.lost)) Q.press = false; if (this.ending > 0 || this.over) return;
    if (Q.phase === 'bitti') { if (Q.pt > WON) this.floeDeal(); return; } if (Q.busy > 0) { if ((Q.busy -= dt) <= 0) this.floeLanded(); return; }
    this.floeKeys(Q); if (Q.busy > 0) return; const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.floeOver(tip) : null;
    if (this.touch) { Q.over = at; if (!tip) Q.press = false; else if (!Q.press) { Q.press = true; Q.pad = null; if (at !== null) this.floeDo(at); } return; }
    // Kamerada seçilen yer, parmak oradan ayrılmadan ikinci kez seçilmez.
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; } if (Q.stay !== at) Q.stay = null; if (at === null || Q.stay !== null || at === Q.sel) return; Q.dwell += dt / HOLD; if (Q.dwell >= 1) { Q.dwell = 0; Q.stay = at; this.floeDo(at); }
  },
  floeTell(i) { const Q = this.floe_; Q.word = i; Q.no = 0; },
  floeDo(id) {
    const Q = this.floe_; if (Q.phase !== 'oyun' || Q.busy > 0) return; Q.idle = 0;
    if (id === 'geri') { this.floeUndo(); return; } if (id === 'bastan') { if (Q.past.length) { this.floeReset(); this.say('whoosh', 1); } return; } if (id === 'ipucu') { this.floeHelp(); return; }
    if (Q.m >> id & 1) { if (id === Q.sel) Q.sel = null; else if (this.floeMoves().some(j => j.from === id)) { Q.sel = id; this.say('tick', 1.2); } else { Q.sel = null; this.floeTell(6); this.say('bonk', .6); } return; }
    const j = this.floeMoves().find(j => j.from === Q.sel && j.to === id); if (j) this.floeLeap(j);
  },
  floeLeap(j) {
    const Q = this.floe_; Q.past.push(j); Q.m = leap(Q.m, j); Object.assign(Q, { moves: null, sel: null, tip: null, busy: JUMP, over: null, dwell: 0 }); Object.assign(Q.men.find(m => m.i === j.from), { i: j.to, was: j.from, t: 0 }); Q.men = Q.men.filter(m => m.i !== j.over); Q.swim.push({ i: j.over, t: -JUMP * .55, seat: Q.swim.length }); this.say('launch', 1.1);
  },
  // Penguen karşı buza kondu: üstünden atlanan suya daldı.
  floeLanded() {
    const Q = this.floe_; Q.busy = 0; if (Q.back) { Q.back = false; return; } const s = Q.swim.at(-1), p = this.floeAt(s.i); this.burst(p.x, p.y, '#bfeaff', 12); this.say('splash', .95 + Q.swim.length * .03); this.floeTell(4);
    if (count(Q.m) === 1) { const n = Math.max(1, 3 - Q.tips), e = this.floeAt(Q.men[0].i); Object.assign(Q, { phase: 'bitti', pt: 0 }); Q.done[Q.k] = n; this.gain(n, e.x, e.y); this.confetti(); this.say('level'); } else if (!this.floeMoves().length) this.say('miss', .7);
  },
  floeUndo() { const Q = this.floe_, j = Q.past.pop(); if (!j) return; Q.m = leap(Q.m, j); Object.assign(Q, { moves: null, sel: null, tip: null, busy: JUMP, back: true, no: 9 }); Object.assign(Q.men.find(m => m.i === j.to), { i: j.from, was: j.to, t: 0 }); Q.swim.pop(); Q.men.push({ i: j.over, was: j.over, t: 0, rise: true }); this.say('whoosh', 1.2); },
  // İpucu düğmesi doğru atlayışı gösterir; buradan bitmiyorsa geri almayı söyler ve puan eksiltmez.
  floeHelp() { const Q = this.floe_, way = solve(Q.G, Q.m); if (!way) { Q.tip = { back: true }; this.floeTell(7); this.say('bonk', .5); return; } if (!Q.tip?.from && Q.tip?.from !== 0) Q.tips++; Q.tip = way[0]; Q.sel = way[0].from; this.say('star', 1.1); },
  // Kolay sürümde uzun beklenince doğru atlayış kendiliğinden parlar.
  floeHint() { const Q = this.floe_; if (Q.phase !== 'oyun' || Q.busy > 0) return null; if (Q.tip) return Q.tip; if (this.mode?.id === 'kolay' && Q.idle > 9) { if (Q.soft?.m !== Q.m) Q.soft = { m: Q.m, way: solve(Q.G, Q.m) }; return Q.soft.way?.[0] || { back: true }; } return this.floeMoves().length ? null : { back: true }; },
  // Klavye: oklar en yakın yere gider, boşluk ya da Enter seçer.
  floeKeys(Q) {
    const l = this.floePad; if (!l?.length) return; this.floePad = null; for (const a of l) { const S = this.floeSpots(); if (!S.length) return; Q.idle = 0; const me = S.find(s => s.id === Q.pad); if (!me) { Q.pad = (S.find(s => s.go && typeof s.id === 'number') || S[0]).id; continue; } if (!Array.isArray(a)) { this.floeDo(me.id); continue; }
      let best = null, d = 1e9; for (const s of S) { const x = s.x - me.x, y = s.y - me.y, f = x * a[0] + y * a[1], o = Math.abs(x * a[1]) + Math.abs(y * a[0]); if (s === me || f < 4 || o > f * 2.5) continue; if (f + o * 1.6 < d) { d = f + o * 1.6; best = s; } } if (best) { Q.pad = best.id; this.say('tick', 1.1); } }
  },
  floeWord() { const Q = this.floe_, w = T.floeWords; if (Q.phase === 'bitti') return w[8]; if (Q.no < 1.8 && Q.word >= 0) return w[Q.word]; if (Q.busy <= 0 && !this.floeMoves().length) return w[5]; if (Q.sel !== null) return w[this.touch ? 2 : 3]; if (!Q.past.length && Q.k > 0 && Q.pt < 3.2) return w[9]; return w[this.touch ? 0 : 1]; },
  // Atlayan penguenin yeri (buzlar arası oran) ve yüksekliği
  floePose(m) { const k = m.was === m.i ? 1 : clamp(m.t / JUMP, 0, 1); return { k: ease(k), up: Math.sin(k * Math.PI), rise: m.rise ? ease(m.t / JUMP) : 1, land: m.was !== m.i && m.t > JUMP && m.t < JUMP + .25 ? Math.sin((m.t - JUMP) / .25 * Math.PI) : 0 }; },

  // ---- çizim
  floeDraw(x) {
    const Q = this.floe_; if (!Q || this.over) return; const { U, W, H } = this, P = this.floePlace(), t = this.clock, cam = !this.touch, on = Q.over ?? Q.pad, hint = this.floeHint(), scene = this.view?.scene?.floes ? this.view.scene : null, to = Q.sel === null ? [] : this.floeMoves().filter(j => j.from === Q.sel).map(j => j.to), can = Q.phase === 'oyun' && Q.busy <= 0 ? [...new Set(this.floeMoves().map(j => j.from))] : [], view = { Q, P, W, H, cam, on: typeof on === 'number' ? on : null, hint, to, can, t, pose: m => this.floePose(m) }; x.save(); x.lineCap = x.lineJoin = 'round';
    if (scene) { this.floeAt(0, P); const now = performance.now(), art = scene.render({ ...view, dt: Math.min(.1, (now - (this.floeLast || now)) / 1000) }); this.floeLast = now; x.globalAlpha = cam ? .9 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.floeFlat(x, view);
    for (const k of P.keys) { const live = this.floeCan(k.id), glow = hint?.back && k.id === 'geri', r = k.r * (k.id === on ? 1.1 : glow ? 1.06 + .07 * Math.sin(t * 7) : 1); x.globalAlpha = live ? 1 : .45; x.beginPath(); x.arc(k.x, k.y, r, 0, TAU); x.fillStyle = glow ? '#ff9a1f' : { geri: '#2f6fe0', bastan: '#6b54d8', ipucu: '#f2a900' }[k.id]; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .12; x.stroke(); drawSign(x, k.id, k.x, k.y, r); x.globalAlpha = 1; }
    { const c = P.left, n = count(Q.m), r = c.r; x.drawImage(sticker('ad-penguen'), c.x - r * 1.15, c.y - r * 1.15, r * 2.3, r * 2.3); x.font = `900 ${r * 1.05}px Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = r * .28; x.strokeText(n, c.x + r * .95, c.y + r * .6); x.fillStyle = '#ffe14d'; x.fillText(n, c.x + r * .95, c.y + r * .6); }
    if (cam && Q.over !== null && Q.stay === null && Q.over !== Q.sel && Q.dwell > .05) { const s = this.floeSpots().find(s => s.id === Q.over); if (s) this.hogsArc(x, s, s.r * 1.1, Q.dwell, s.r); }
    for (let i = 0; i < ROUNDS; i++) { const n = Q.done[i], d = P.dots; x.beginPath(); x.arc(d.x + (i - (ROUNDS - 1) / 2) * U * .05, d.y, U * (i === Q.k ? .017 : .014), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff80' : ['', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    const sad = Q.phase === 'oyun' && Q.busy <= 0 && (!this.floeMoves().length || Q.no < 1.8 && Q.word > 4); boardText(x, this.floeWord(), P.text, Q.phase === 'bitti' || Q.no < 1.8 && Q.word === 4 && !sad ? '#ffe14d' : sad ? '#ffd0d6' : '#fff'); x.restore();
  },
  floeFlat(x, { Q, P, W, H, cam, on, hint, to, can, t, pose }) {
    const s = P.s; if (!cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7fd0f5'); g.addColorStop(1, '#1f74c4'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    Q.G.cells.forEach((_, i) => { const a = this.floeAt(i, P); drawFloe(x, a.x, a.y + s * .1, s, i); const goal = to.includes(i) || hint?.to === i; if (goal || i === on || i === Q.sel || hint?.from === i) { x.beginPath(); x.ellipse(a.x, a.y + s * .1, s * (.4 + .03 * Math.sin(t * 6)), s * .3, 0, 0, TAU); x.strokeStyle = goal ? '#22c55e' : '#ffc400'; x.lineWidth = s * .07; x.stroke(); } });
    for (const m of Q.men) { const a = this.floeAt(m.was, P), b = this.floeAt(m.i, P), o = pose(m), z = s * .92 * o.rise, X = a.x + (b.x - a.x) * o.k, Y = a.y + (b.y - a.y) * o.k - o.up * s * .7 - s * .12 - (Q.phase === 'bitti' ? Math.abs(Math.sin(t * 5)) * s * .2 : can.includes(m.i) ? Math.abs(Math.sin(t * 3 + m.i)) * s * .04 : 0); if (z > 1) drawPen(x, X, Y, z); }
    for (const m of Q.swim) { const k = m.t / SWIM; if (k > 1) continue; const a = this.floeAt(m.i, P), u = ease(k); drawPen(x, a.x + (W / 2 - a.x) * u, a.y + (P.y - s - a.y) * u, s * .7 * (1 - Math.max(0, k) * .4)); }
    const h = s * 1.5; if (W <= H) x.drawImage(sticker(Q.phase === 'bitti' ? 'robot-sevinc' : 'robot-merhaba'), W / 2 - h / 2, P.y - h * .95, h, h); else x.drawImage(sticker(Q.phase === 'bitti' ? 'robot-sevinc' : 'robot-merhaba'), P.chips.x - h / 2, P.chips.y - h * .7, h, h);
  },
});
function drawSign(x, k, X, Y, r) {
  x.save(); x.translate(X, Y); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = r * .17; x.lineCap = x.lineJoin = 'round'; x.beginPath();
  if (k === 'geri') { x.arc(r * .04, r * .12, r * .36, -TAU * .25, TAU * .30); x.moveTo(r * .04, -r * .24); x.lineTo(-r * .34, -r * .24); x.stroke(); x.beginPath(); x.moveTo(-r * .18, -r * .46); x.lineTo(-r * .42, -r * .24); x.lineTo(-r * .18, -r * .02); x.stroke(); }
  else if (k === 'bastan') { x.arc(0, 0, r * .40, -TAU * .12, TAU * .70); x.stroke(); x.beginPath(); x.moveTo(r * .46, -r * .56); x.lineTo(r * .40, -r * .18); x.lineTo(r * .04, -r * .30); x.closePath(); x.fill(); }
  else { x.arc(0, -r * .14, r * .34, TAU * .36, TAU * .14); x.lineTo(r * .16, r * .30); x.lineTo(-r * .16, r * .30); x.closePath(); x.fill(); x.beginPath(); x.moveTo(-r * .14, r * .50); x.lineTo(r * .14, r * .50); x.stroke(); } x.restore();
}
// ---- düz resimler: ana sayfa kartında ve sahne açılamayınca
export function drawFloe(x, X, Y, s, i = 0) { const path = d => { x.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + i, r = s * (.44 + .05 * Math.sin(i * 3.1 + k * 2.3)); x.lineTo(X + Math.cos(a) * r, Y + d + Math.sin(a) * r * .78); } x.closePath(); }; x.lineJoin = 'round'; path(s * .11); x.fillStyle = '#4aa9dc'; x.fill(); path(0); x.fillStyle = '#f2fbff'; x.fill(); x.strokeStyle = '#a9dcf5'; x.lineWidth = s * .03; x.stroke(); }
export function drawPen(x, X, Y, s) {
  const q = s / 100, el = (a, b, c, d, col, r = 0) => { x.beginPath(); x.ellipse(a, b, c, d, r, 0, TAU); x.fillStyle = col; x.fill(); }; x.save(); x.translate(X, Y); x.scale(q, q); for (const k of [-1, 1]) { el(k * 13, 44, 12, 6, '#ff9a1f'); el(k * 31, 10, 7, 21, '#26365f', k * .4); } el(0, 12, 30, 34, '#26365f'); el(0, -22, 27, 25, '#26365f'); el(0, 18, 21, 26, '#fff'); for (const k of [-1, 1]) { el(k * 9, -19, 11, 13, '#fff'); el(k * 9, -20, 4.5, 6, '#1a1430'); el(k * 7.5, -22, 1.6, 1.9, '#fff'); } el(0, -9, 7, 4.5, '#ff9a1f'); x.restore();
}
