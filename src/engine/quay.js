// Yol ver kaptan: sıkışık limanda tekneler yalnızca kendi doğrultusunda kayar; robotun turuncu teknesi açık denize çıkınca liman biter.
// Kurallar quay-rules.js'te, bölümler quay-levels.js'te. Süre ve can yoktur; az hamle çok puan verir, geri almak hamleyi de geri alır.
// Yatay ekranda çıkış sağda, dik ekranda yukarıdadır: aynı liman çevrilerek çizilir. Üç boyutlu sahne quay3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import { boardText } from './checkers.js';
import { T, fill } from '../i18n/oyun.js';
import { pixel } from './shield.js';
import { PORTS } from './quay-levels.js';
import { cells, free, grid, read, room, solve } from './quay-rules.js';
import './carry.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), AGAIN = .9;
export const HULL = ['#ff5a1f', '#2f8bff', '#1fb86a', '#ffc926', '#a35cf0', '#14b8c4', '#f2f4fa', '#ff7fb4', '#3a4fd0'];
export const BASE = 20, BEST = 30, STAGES = 5;
const MOST = STAGES * (BASE + BEST);
GAMES.push({ id: 'quay', icon: 'liman-tekne', art: ['robot-sevinc', 'robot-merhaba', 'robot-dusun'], front: true, load: root => import('./quay3d.js').then(m => m.open(root)), modes: Object.keys(PORTS).map(id => ({ id, stars: [.45, .72, .92].map(k => Math.round(MOST * k / 5) * 5) })) });
SPRITES.push('liman-tekne');
// En kısa yolu bulana tam puan; fazladan hamle ve ipucu azaltır, ama liman her zaman puan getirir.
export const worth = (moves, min, helps = 0) => BASE + Math.max(0, Math.round(BEST * clamp(1 - (moves - min) / (min + 4), 0, 1)) - helps * 5);

// Tek teknenin düz çizimi: pruva sağa bakar, ortası (0, 0), bir kare 1 birim. Kapakta, kartta ve yedek çizimde kullanılır.
export function drawBoat(x, len, color, robot = false) {
  const L = len / 2 - .08, B = .36, body = () => { x.beginPath(); x.moveTo(L, 0); x.bezierCurveTo(L - .22, -B * .9, L - .5, -B, L - .75, -B); x.lineTo(-L + .12, -B); x.quadraticCurveTo(-L, -B, -L, -B + .12); x.lineTo(-L, B - .12); x.quadraticCurveTo(-L, B, -L + .12, B); x.lineTo(L - .75, B); x.bezierCurveTo(L - .5, B, L - .22, B * .9, L, 0); x.closePath(); };
  x.lineJoin = 'round'; body(); x.fillStyle = color; x.fill(); x.strokeStyle = INK; x.lineWidth = .05; x.stroke();
  x.save(); x.scale(1 - .15 / L, .62); body(); x.restore(); x.fillStyle = robot ? '#fff3dc' : '#e2b478'; x.fill(); x.strokeStyle = '#8a5a2b80'; x.lineWidth = .025; for (const y of [-.10, 0, .10]) { x.beginPath(); x.moveTo(-L + .22, y); x.lineTo(L - .5, y); x.stroke(); }
  if (robot) return; x.fillStyle = '#ffffff'; x.strokeStyle = INK; x.lineWidth = .04; x.beginPath(); x.roundRect(-L * .55, -.19, len === 3 ? .62 : .42, .38, .08); x.fill(); x.stroke(); x.fillStyle = '#6fd0f7'; x.fillRect(-L * .55 + (len === 3 ? .42 : .24), -.13, .11, .26); if (len === 3) { x.fillStyle = '#b8733a'; x.beginPath(); x.roundRect(.18, -.17, .34, .34, .05); x.fill(); x.stroke(); }
}

Object.assign(Game.prototype, {
  quayDeal() {
    const o = this.quay_, stage = (o?.stage ?? -1) + 1, list = PORTS[this.mode?.id] || PORTS.kolay, L = read(list[stage][Math.random() * list[stage].length | 0]), start = L.boats.map(b => b.at); let j = 0;
    const boats = L.boats.map((b, k) => ({ ...b, k, pos: b.at, flow: 0, look: k ? j++ + stage : 0 })), Q = this.quay_ = { stage, L, start, at: [...start], boats, min: solve(L, start).length, moves: 0, helps: 0, past: [], phase: 'oyna', t: 0, no: 9, word: 0, hint: null, idle: 0, over: null, hold: 0, focus: 0 };
    Q.things = boats.flatMap(b => Array.from({ length: b.len }, (_, k) => ({ b, k, x: 0, y: 0, r: 1, hx: 0, hy: 0, fixed: false }))); this.grips?.clear(); this.chosen = null; this.place = null;
  },
  quayPlace() {
    if (this.place?.for === this.quay_) return this.place; const { U, W, H } = this, n = this.quay_.L.n, tall = H > W, cam = !this.touch, px = pixel(W, H); let s, x, y, keys, r, text, dots, count;
    if (tall) {
      const top = Math.max(H * .285, 236 * px), low = H - (cam ? Math.max(H * .11, 100 * px) : Math.max(H * .035, 30 * px)); r = Math.max(U * .062, 23 * px); s = Math.min(W * .90 / n, (low - top - r * (cam ? 2.6 : 4.4)) / (n + .35)); x = (W - n * s) / 2; y = top; const ky = y + n * s + s * .42 + r * 1.15;
      keys = ['geri', 'ipucu', 'bastan'].map((k, i) => ({ k, x: W * .25 + (i - 1) * r * 2.4, y: ky, r })); text = cam ? { x: W / 2, y: Math.max(H * .165, 134 * px), z: U * .046, w: W * .92, lines: 1 } : { x: W * .41, y: ky + r * 2.6, z: U * .046, w: W * .76, lines: 2 }; dots = { x: W * .70, y: ky - r * .5, r: r * .24 }; count = { x: W * .70, y: ky + r * .5, z: U * .040, w: W * .42, lines: 1 };
    } else {
      // Sayfanın düğmeleri sağ üstte yer tutar: tahta ya onların solunda ya da altında durur, hangisinde büyük kalıyorsa.
      const side = Math.max(W * .215, 172 * px), bar = 62 * px, flat = Math.min(H * (cam ? .90 : .97) / (n + .9), (W - side - 304 * px) / (n + 1.3)), under = Math.min((H - bar) * (cam ? .92 : .98) / (n + .9), (W - side - 204 * px) / (n + 1.3)), drop = under > flat; s = Math.max(flat, under); r = Math.max(H * .056, 22 * px);
      const x0 = side + s * .82, x1 = W - (drop ? 204 : 304) * px - s * .45 - n * s; x = x0 + (x1 - x0) * .4; y = drop ? bar + (H - bar - n * s) * .5 : (H - n * s) / 2 - (cam ? H * .03 : 0); const cx = (x - s * .82) / 2;
      const g = Math.min(r * 2.7, (cx * 2 - r * 2.3) / 2); keys = ['geri', 'ipucu', 'bastan'].map((k, i) => ({ k, x: cx + (i - 1) * g, y: H * .42, r: Math.min(r, g * .47) })); dots = { x: cx, y: H * .30, r: H * .013 }; text = { x: cx, y: H * .635, z: H * .041, w: cx * 1.86, lines: 4 }; count = { x: cx, y: H * .525, z: H * .032, w: cx * 1.9, lines: 1 };
    }
    return this.place = { for: this.quay_, n, tall, s, x, y, keys, text, dots, count, cam };
  },
  // Liman karesinin ortası ekranda nerede; quayCell tersini verir. c çıkış doğrultusu, r ona dik.
  quayXY(c, r, P = this.quayPlace()) { return P.tall ? { x: P.x + (r + .5) * P.s, y: P.y + (P.n - .5 - c) * P.s } : { x: P.x + (c + .5) * P.s, y: P.y + (r + .5) * P.s }; },
  quayCell(p, P = this.quayPlace()) { const a = (p.x - P.x) / P.s - .5, b = (p.y - P.y) / P.s - .5; return P.tall ? { c: P.n - 1 - b, r: a } : { c: a, r: b }; },
  quayAlong(b, p, P) { const q = this.quayCell(p, P); return b.v ? q.r : q.c; },
  // Teknenin ortası ve ekrandaki yönü: pruva çıkış yönüne ya da ona dik bakar.
  quayMid(b, P = this.quayPlace()) { const m = b.pos + (b.len - 1) / 2; return this.quayXY(b.v ? b.line : m, b.v ? m : b.line, P); },
  quayAngle(b, P = this.quayPlace()) { const flip = b.k && (b.k * 7 + b.line) % 3 === 0 ? Math.PI : 0; return (b.v ? P.tall ? 0 : Math.PI / 2 : P.tall ? -Math.PI / 2 : 0) + flip; },
  quaySay(i, no = 0) { const Q = this.quay_; Q.word = i; Q.no = no; },
  quayHeld() { const g = this.grips && [...this.grips][0]; return g ? { t: g[0], q: g[1] } : null; },

  quay(dt, hands) {
    this.stars = this.mode?.stars; if (!this.quay_) this.quayDeal(); const Q = this.quay_, P = this.quayPlace(), { L } = Q; Q.t += dt; Q.no += dt; Q.idle += dt;
    if (Q.phase === 'son') { this.quaySail(dt, Q); return; }
    if (this.mode?.id === 'kolay' && Q.idle > 12 && !Q.hint) this.quayHint(true);
    this.quayKeys(Q, P); if (Q.phase === 'son') return;
    const held0 = this.quayHeld()?.t.b; for (const t of Q.things) { const b = t.b, a = b.pos + t.k, p = this.quayXY(b.v ? b.line : a, b.v ? a : b.line, P); t.hx = p.x; t.hy = p.y; t.r = P.s * .5; t.fixed = !!held0 && b !== held0; if (!this.grips?.has(t)) { t.x = p.x; t.y = p.y; } }
    const h = hands.find(h => !h.lost), key = h && !held0 ? P.keys.find(k => Math.hypot(h.l[8].x - k.x, h.l[8].y - k.y) < k.r * 1.3) : null;
    if (this.touch) { if (key && hands.some(h => h.tap)) { this.chosen = null; this.quayPress(key.k); return; } } else { if (key?.k !== Q.over) { Q.over = key?.k ?? null; Q.hold = 0; } else if (key) { Q.hold += dt / AGAIN; if (Q.hold >= 1) { Q.hold = -1; this.quayPress(key.k); return; } } }
    const had = this.chosen, out = this.carry(dt, key ? [] : hands, Q.things); if (this.chosen && this.chosen !== had) { this.say('pop', 1.2); this.quaySay(2); Q.idle = 0; }
    const g = this.quayHeld(), b = g?.t.b; if (b) {
      const { q } = g, [lo, hi] = room(L, Q.at, b.k); q.p0 ??= b.pos; const want = q.p0 + this.quayAlong(b, { x: q.x ?? q.x0, y: q.y ?? q.y0 }, P) - this.quayAlong(b, { x: q.x0, y: q.y0 }, P); b.want = clamp(want, lo, hi); Q.idle = 0;
      if (want < lo - .45 || want > hi + .45) { if (!q.bump) { q.bump = true; this.say('bonk', .35); if (hi === lo) this.quaySay(3); } } else if (want > lo - .1 && want < hi + .1) q.bump = false;
      if (!b.k && hi === L.n - b.len && b.want > hi - .12) { this.grips.clear(); this.quayMove(0, hi); return; }
    }
    for (const o of out) { const b = o.thing.b; if (b.want != null) this.quayMove(b.k, Math.round(b.want)); else this.quayTap(b, o, P); }
    for (const q of Q.boats) { if (q !== b) q.want = null; const to = q.want ?? Q.at[q.k], was = q.pos; q.pos += (to - q.pos) * (1 - Math.exp(-dt * (q.want != null ? 22 : 11))); q.flow += (Math.abs(q.pos - was) / Math.max(dt, .001) - q.flow) * (1 - Math.exp(-dt * 6)); }
  },
  // Seçili tekne, dokunulan kareyi kaplayacak kadar kayar. Başka yöne dokunmak seçimi bırakır.
  quayTap(b, p, P) { const c = this.quayCell(p, P), a = b.v ? c.r : c.c, side = Math.abs((b.v ? c.c : c.r) - b.line), at = this.quay_.at[b.k]; if (side > .75) return; const [lo, hi] = room(this.quay_.L, this.quay_.at, b.k), to = clamp(a < at ? Math.round(a) : a > at + b.len - 1 ? Math.round(a) - b.len + 1 : at, lo, hi); if (to === at) { this.say('bonk', .35); this.quaySay(3); } else this.quayMove(b.k, to); },
  quayMove(k, to) {
    const Q = this.quay_, b = Q.boats[k]; b.want = null; Q.idle = 0; if (to === Q.at[k]) return; Q.past.push([...Q.at]); Q.at[k] = to; Q.moves++; this.say('whoosh', 1.1); Q.plan = Q.plan?.[0]?.[0] === k && Q.plan[0][1] === to ? Q.plan.slice(1) : null; Q.hint = null; if (Q.no > .8 || Q.word === 2) Q.no = 9; if (free(Q.L, Q.at)) this.quayWin();
  },
  quayPress(k) {
    const Q = this.quay_; Q.idle = 0; this.chosen = null; if (k === 'ipucu') { this.quayHint(); return; } const last = k === 'geri' ? Q.past.pop() : Q.past.length ? [...Q.start] : null; if (!last) { this.say('miss', .4); return; }
    Q.at = last; if (k === 'geri') Q.moves--; else { Q.moves = 0; Q.past = []; } Q.hint = Q.plan = null; for (const b of Q.boats) b.want = null; this.say('tick', 1.2);
  },
  quayHint(gift) { const Q = this.quay_; if (!Q.plan?.length) Q.plan = solve(Q.L, Q.at); const m = Q.plan?.[0]; if (!m) return; if (!gift && !Q.hint) Q.helps++; Q.hint = m; this.say('pop', 1.5); this.quaySay(6); },
  quayWin() {
    const Q = this.quay_, add = worth(Q.moves, Q.min, Q.helps), m = this.quayMid(Q.boats[0]); Q.phase = 'son'; Q.t = 0; Q.last = Q.stage >= STAGES - 1; Q.hint = null; this.grips?.clear(); this.chosen = null; this.bestSeries = Math.max(this.bestSeries, ++this.series); this.gain(add, m.x, m.y - this.quayPlace().s * .6); this.say('level'); this.quaySay(Q.last ? 5 : 4);
  },
  // Robotun teknesi hızlanarak açık denize gider.
  quaySail(dt, Q) {
    for (const b of Q.boats) { b.want = null; if (b.k) { b.pos += (Q.at[b.k] - b.pos) * (1 - Math.exp(-dt * 11)); b.flow *= Math.exp(-dt * 4); } else { b.flow = Math.min(5.5, Math.max(b.flow, 1) + dt * 3.6); b.pos += b.flow * dt; } }
    if (Q.t > .5 && !Q.cheer) { Q.cheer = true; this.confetti(); this.say('cheer', .6); } if (Q.t > (Q.last ? 3 : 2.3) && !this.over && !(this.ending > 0)) { if (Q.last) this.finish(); else this.quayDeal(); }
  },
  // Klavye: oklar tekneler arasında gezer; boşluk ve Enter tutar ya da bırakır, tutarken oklar kaydırır.
  quayKeys(Q, P) {
    const l = this.quayPad; if (!l?.length) return; this.quayPad = null; for (const a of l) {
      if (Q.phase !== 'oyna') return; Q.idle = 0; if (a.back) { this.quayPress('geri'); continue; } if (a.tip) { this.quayPress('ipucu'); continue; } const b = Q.boats[Q.focus]; Q.keyed = true;
      if (a.go) { const on = this.chosen?.b === b; this.chosen = on ? null : Q.things.find(t => t.b === b); this.say(on ? 'tick' : 'pop', 1.2); if (!on) this.quaySay(2); continue; }
      const [X, Y] = a.move; if (this.chosen?.b === b) { const d = P.tall ? b.v ? X : -Y : b.v ? Y : X, [lo, hi] = room(Q.L, Q.at, b.k), to = clamp(Q.at[b.k] + d, lo, hi); if (!d) continue; if (to === Q.at[b.k]) this.say('bonk', .35); else { const keep = this.chosen, same = Q.slid === b.k && Q.past.length; this.quayMove(b.k, to); if (same && Q.phase === 'oyna') { Q.past.pop(); Q.moves--; } Q.slid = b.k; if (Q.phase === 'oyna') this.chosen = keep; } continue; }
      this.chosen = null; Q.slid = null; const m = this.quayMid(b, P); let best = null, bd = 1e9; for (const o of Q.boats) { if (o === b) continue; const q = this.quayMid(o, P), f = (q.x - m.x) * X + (q.y - m.y) * Y, s = Math.abs((q.x - m.x) * Y) + Math.abs((q.y - m.y) * X); if (f > P.s * .3 && f + s * 2 < bd) { bd = f + s * 2; best = o; } } if (best) { Q.focus = best.k; this.say('tick', 1.3); }
    }
  },
  quaySpots() { const Q = this.quay_; if (!Q || Q.phase !== 'oyna') return []; const P = this.quayPlace(); return [...Q.boats.map(b => ({ ...this.quayMid(b, P), r: P.s * .5, k: b.k })), ...P.keys]; },
  quayWord() { const Q = this.quay_, w = T.quayWords; if (Q.phase === 'son') return w[Q.last ? 5 : 4]; if (Q.hint) return w[6]; if (Q.no < 2.4) return w[Q.word]; return w[this.touch ? 1 : 0]; },

  // ---- çizim
  quayDraw(x, dt = .016) {
    const Q = this.quay_; if (!Q || this.over) return; const { W, H } = this, P = this.quayPlace(), { s } = P, t = this.clock, scene = this.view?.scene, on = this.quayHeld()?.t.b || this.chosen?.b || null, tip = Q.hint && Q.boats[Q.hint[0]], ring = Q.keyed && Q.phase === 'oyna' ? Q.boats[Q.focus] : null; x.save(); x.lineCap = x.lineJoin = 'round';
    const list = Q.boats.map(b => ({ b, ...this.quayMid(b, P), a: this.quayAngle(b, P), lit: b === on ? 2 : b === tip ? 1 : b === ring ? .6 : 0 }));
    if (scene) { const art = scene.render({ Q, P, W, H, t, dt, list }); x.globalAlpha = P.cam ? .92 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.quayFlat(x, Q, P, list);
    const dot = (p, r, c) => { x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fillStyle = INK + '90'; x.fill(); x.beginPath(); x.arc(p.x, p.y, r * .72, 0, TAU); x.fillStyle = c; x.fill(); };
    // Tutulan teknenin gidebileceği kareler; ipucunda varacağı yer ve ok.
    if (on && Q.phase === 'oyna') { const [lo, hi] = room(Q.L, Q.at, on.k); for (let i = lo; i < hi + on.len; i++) if (i < on.pos - .4 || i > on.pos + on.len - .6) dot(this.quayXY(on.v ? on.line : i, on.v ? i : on.line, P), s * (.15 + .015 * Math.sin(t * 6)), '#fff6a8'); }
    else if (tip) { const to = Q.hint[1], up = to > Q.at[tip.k], a = up ? tip.pos + tip.len - .4 : tip.pos - .6, z = up ? to + tip.len - .75 : to - .25, A = this.quayXY(tip.v ? tip.line : a, tip.v ? a : tip.line, P), B = this.quayXY(tip.v ? tip.line : z, tip.v ? z : tip.line, P), l = Math.hypot(B.x - A.x, B.y - A.y) || 1, X = (B.x - A.x) / l, Y = (B.y - A.y) / l, w = s * .05 * Math.sin(t * 6); for (const [c, k] of [[INK, .24], ['#ffe14d', .15]]) { x.strokeStyle = c; x.lineWidth = s * k; x.beginPath(); x.moveTo(A.x + X * w, A.y + Y * w); x.lineTo(B.x + X * w, B.y + Y * w); x.moveTo(B.x + X * w - (X + Y) * s * .20, B.y + Y * w - (Y - X) * s * .20); x.lineTo(B.x + X * w, B.y + Y * w); x.lineTo(B.x + X * w - (X - Y) * s * .20, B.y + Y * w - (Y + X) * s * .20); x.stroke(); } }
    { const c = P.keys[0], e = P.count, l = c.x - c.r * 1.3; if (P.tall) { x.fillStyle = '#0d1b3ab0'; x.beginPath(); x.roundRect(l, c.y - c.r * 1.3, e.x + e.w * .46 - l, c.r * 2.6, c.r * 1.3); x.fill(); } }
    const D = P.dots; for (let i = 0; i < STAGES; i++) { x.beginPath(); x.arc(D.x + (i - (STAGES - 1) / 2) * D.r * 3.4, D.y, D.r * (i === Q.stage ? 1.35 : 1), 0, TAU); x.fillStyle = i < Q.stage || Q.phase === 'son' && i === Q.stage ? '#5dff8a' : i === Q.stage ? '#ffd23a' : '#ffffff80'; x.fill(); x.strokeStyle = INK; x.lineWidth = D.r * .45; x.stroke(); }
    for (const k of P.keys) { const live = k.k === 'ipucu' || Q.past.length, r = k.r; x.globalAlpha = live ? 1 : .55; x.beginPath(); x.arc(k.x, k.y, r, 0, TAU); x.fillStyle = Q.over === k.k ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .1; x.stroke(); if (k.k === 'bastan') { x.lineWidth = r * .17; x.beginPath(); x.arc(k.x, k.y, r * .42, -TAU * .12, TAU * .70); x.stroke(); const X = k.x + r * .42 * Math.cos(-TAU * .12), Y = k.y + r * .42 * Math.sin(-TAU * .12); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(X + r * .18, Y + r * .14); x.lineTo(X - r * .30, Y + r * .06); x.lineTo(X + r * .10, Y - r * .32); x.closePath(); x.fill(); } else this.quayIcon(x, k.k, k.x, k.y, r * .52); x.globalAlpha = 1; if (!P.cam) continue; if (Q.over === k.k && Q.hold > .04) for (const [c, w] of [[INK, .3], ['#fff', .18]]) { x.strokeStyle = c; x.lineWidth = r * w; x.beginPath(); x.arc(k.x, k.y, r * 1.25, -TAU / 4, -TAU / 4 + TAU * Math.min(1, Q.hold)); x.stroke(); } }
    boardText(x, fill(T.quayWords[7], { n: Q.moves, m: Q.min }), P.count, '#d9f2ff'); boardText(x, this.quayWord(), P.text, Q.phase === 'son' ? '#ffe14d' : Q.hint ? '#fff6a8' : '#fff'); x.restore();
  },
  quayIcon(x, k, X, Y, r) { x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = r * .30; x.beginPath(); if (k === 'geri') { x.arc(X + r * .05, Y + r * .1, r * .72, -TAU * .40, TAU * .30); x.stroke(); x.beginPath(); x.moveTo(X - r * 1.05, Y - r * .12); x.lineTo(X - r * .30, Y - r * .95); x.lineTo(X - r * .12, Y + r * .10); x.closePath(); x.fill(); } else { x.arc(X, Y - r * .25, r * .68, 0, TAU); x.fillStyle = '#ffe14d'; x.fill(); x.fillStyle = '#fff'; x.fillRect(X - r * .32, Y + r * .5, r * .64, r * .2); x.fillRect(X - r * .22, Y + r * .82, r * .44, r * .18); } },
  // Sahne açılamazsa düz çizim.
  quayFlat(x, Q, P, list) {
    const { W, H } = this, { s, n } = P, m = s * .32, A = this.quayXY(n - .5, Q.boats[0].line, P); if (!P.cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#39b8dc'); g.addColorStop(1, '#0f6fb0'); x.fillStyle = g; x.fillRect(0, 0, W, H); } else { x.fillStyle = '#1c8fc4c0'; x.fillRect(P.x, P.y, n * s, n * s); }
    x.strokeStyle = '#d9cbb0'; x.lineWidth = m; x.strokeRect(P.x - m / 2, P.y - m / 2, n * s + m, n * s + m); x.fillStyle = '#2aa3d2'; if (P.tall) x.fillRect(A.x - s * .5, P.y - m * 1.05, s, m * 1.1); else x.fillRect(P.x + n * s - m * .05, A.y - s * .5, m * 1.1, s);
    for (const i of Q.L.rocks) { const p = this.quayXY(i % n, i / n | 0, P); x.fillStyle = '#7d8494'; x.beginPath(); x.arc(p.x, p.y, s * .38, 0, TAU); x.fill(); }
    for (const q of list) { x.save(); x.translate(q.x, q.y); x.rotate(q.a); x.scale(s, s); if (q.lit) { x.shadowColor = '#fff6a8'; x.shadowBlur = s * .4; } drawBoat(x, q.b.len, boatColor(q.b), !q.b.k); x.restore(); if (!q.b.k) this.quayFace(x, q.x, q.y, s * .9, Q.phase === 'son' ? 'robot-sevinc' : 'robot-merhaba'); }
  },
  quayFace(x, X, Y, w, name) { const i = sprite(name); if (i?.width) x.drawImage(i, X - w / 2, Y - w * .62, w, w); },
});
export const boatColor = b => b.k ? HULL[1 + (b.look * 3 + b.len) % (HULL.length - 1)] : HULL[0];
export { cells, grid, read, room, solve, free, PORTS };
