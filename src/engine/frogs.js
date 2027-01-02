// Kurbağa Köprüleri: sayılı nilüfer yapraklarını köprülerle bağlama bulmacası. Sayı, yaprağa kaç köprü geleceğini söyler; köprüler kesişmez, hepsi tek yolda birleşir.
// Yanlış köprü bir şey götürmez, yeniden çekince kalkar. Kurallar frogs-rules.js'te, üç boyutlu gölet frogs3d.js'tedir; sahne açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './hogs.js';   // bekleme halkası
import './pour.js';   // geri ve ipucu resimleri
import { boardText } from './checkers.js';
import { pixel } from './shield.js';
import { PONDS, between, blocked, full, hint, links, near, pond, solved, sum, walk } from './frogs-rules.js';
import { T, fill } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const HOLD = .55, NEXT = .45, KEY = .9, LAST = 3.8, SHORT = 1.3;   // saniye
export const ROUND = 4, FULL = 30, LEAST = 10, QUICK = 10, LEAF = .6;
const STARS = { kolay: [60, 90, 115], orta: [60, 90, 115], zor: [60, 90, 115], sure: [20, 50, 80] }, TIP = { kolay: 9, orta: 30 };
GAMES.push({ id: 'frogs', icon: 'kurbaga-yaprak', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba', 'h-kurbaga'], glass: true, load: root => import('./frogs3d.js').then(m => m.open(root)), modes: Object.keys(PONDS).map(id => ({ id, stars: STARS[id], ...(PONDS[id].time ? { def: { time: PONDS[id].time } } : {}) })) });
SPRITES.push('kurbaga-yaprak');

// ---- düz resim: ana sayfa kartı, kapak ve sahnesiz oyun
export function drawPad(x, X, Y, r, c = '#4fae4a') { x.save(); x.translate(X, Y); x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, .18, TAU - .18); x.closePath(); x.fillStyle = c; x.fill(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = r * .07; x.stroke(); x.strokeStyle = '#ffffff50'; x.lineWidth = r * .04; for (let i = 1; i < 9; i++) { const a = i * TAU / 9; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * r * .8, Math.sin(a) * r * .8); x.stroke(); } x.restore(); }
// n: bir ya da iki köprü. k: ne kadarı kuruldu (0-1).
export function drawBridge(x, a, b, s, n = 1, k = 1) {
  const d = Math.hypot(b.x - a.x, b.y - a.y), w = s * .22; x.save(); x.translate(a.x, a.y); x.rotate(Math.atan2(b.y - a.y, b.x - a.x)); for (const o of n > 1 ? [-.17, .17] : [0]) { const y = o * s; x.fillStyle = INK; x.fillRect(0, y - w / 2 - s * .03, d * k, w + s * .06); const m = Math.max(1, Math.round(d / s / .17)); for (let i = 0; i < m * k; i++) { x.fillStyle = i % 2 ? '#d9a05b' : '#c48645'; x.fillRect(i * d / m + s * .012, y - w / 2, d / m - s * .024, w); } } x.restore();
}
export function drawCount(x, X, Y, r, n, c = '#fff', ink = INK) { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .14; x.stroke(); x.font = `800 ${r * 1.5}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ink; x.fillText(n, X, Y + r * .09); }

Object.assign(Game.prototype, {
  frogsSet() { return PONDS[this.mode?.id] || PONDS.kolay; },
  frogsNew(rnd = this.frogs_?.rnd || Math.random) {
    const old = this.frogs_, M = this.frogsSet(), stage = (old?.stage ?? -1) + 1, p = pond(M, M.time ? M.pads[stage % M.pads.length] : M.pads[Math.min(stage, M.pads.length - 1)], rnd);
    this.frogs_ = { rnd, ...p, S: p.links.map(() => 0), at: p.links.map(() => -9), old: [], stage, phase: 'oyna', t: old?.t || 0, pt: 0, age: 0, idle: 0, no: 9, word: 0, slips: 0, hint: null, from: null, aim: null, press: null, over: null, stay: null, dwell: 0, pad: null, bad: 0, badE: null, joy: old?.joy || 0, way: null, prize: 0 };
  },
  // s: gölün bir karesi. Dik ekranda göl yana çevrilir (high): yaprağın x'i aşağı doğru gider.
  frogsPlace() {
    const { U, W, H } = this, M = this.frogsSet(), px = pixel(W, H), cam = !this.touch, high = H > W, Q = this.frogs_, c = high ? Q.h : Q.w, r = high ? Q.w : Q.h, R = Math.max(U * .062, 23 * px), E = .42; let s, X, Y, keys, text, dots, bot;
    if (!high) { const y1 = H * (cam ? .85 : .94), x0 = W * .18;
      // Sağ üstte sürüm düğmesi var: göl ya onun solunda ya altında durur, hangisi büyük olursa.
      for (const [y0, x1] of [[H * .225, W - 200 * px], [Math.max(H * .225, 124 * px), W - Math.max(W * .03, (cam ? 20 : 74) * px)]]) { const k = Math.min((y1 - y0) / (r + E - .1), (x1 - x0) / (c + E - .1), H * .235); if (k > (s || 0)) { s = k; X = (x0 + x1) / 2; Y = (y0 + y1) / 2; } } text = M.time ? { x: W * .405, y: H * .135, z: H * .052, w: W * .32, lines: 2 } : { x: W * .375, y: H * .135, z: H * .054, w: W * .37, lines: 2 }; dots = { x: W * .375, y: H * .035, r: H * .0115 }; const kx = W * .095, ky = H * (M.time ? .52 : .46); keys = [{ k: 'geri', x: kx, y: ky, r: R }, { k: 'ipucu', x: kx, y: ky + R * 2.5, r: R }]; const k = Math.min(W * .15, H * .97 - ky - R * 3.9); bot = cam || k < 40 ? null : { x: kx, y: H * .97 - k / 2, k }; }
    else { const slim = H > W * 1.9, y0 = U * (slim ? .56 : .54), low = H - U * (cam ? .29 : .05), ky = low - R * 1.1, y1 = ky - R * 1.4; s = Math.min((y1 - y0) / (r + E), W * .95 / (c + E - .05), W * .27); X = W * .5; Y = (y0 + y1) / 2; text = { x: W * .5, y: U * (slim ? .43 : .425), z: U * .052, w: W * .94, lines: slim ? 1 : 2 }; dots = { x: W * .5, y: U * (slim ? .50 : .50), r: U * .0115 }; keys = [{ k: 'geri', x: W * .5 - R * 1.5, y: ky, r: R }, { k: 'ipucu', x: W * .5 + R * 1.5, y: ky, r: R }]; bot = cam ? null : { x: W * .15, y: ky - R * .5, k: Math.min(W * .24, R * 3.4) }; }
    return { s, c, r, high, cam, X, Y, gx: X - (c - 1) / 2 * s, gy: Y - (r - 1) / 2 * s, keys, text, dots, bot };
  },
  frogsAt(i, P = this.frogsPlace()) { const p = this.frogs_.pads[i]; return P.high ? { x: P.gx + p.y * P.s, y: P.gy + p.x * P.s } : { x: P.gx + p.x * P.s, y: P.gy + p.y * P.s }; },
  // Parmağın altındaki: düğme, yaprak ya da kurulmuş köprü.
  frogsOver(p, P = this.frogsPlace()) {
    for (const k of P.keys) if (Math.hypot(k.x - p.x, k.y - p.y) < k.r * 1.2) return { k: k.k }; const Q = this.frogs_; let best = null, d = P.s * .74; Q.pads.forEach((_, i) => { const a = this.frogsAt(i, P), q = Math.hypot(a.x - p.x, a.y - p.y); if (q < d) { d = q; best = { i }; } }); if (best) return best;
    for (let e = 0; e < Q.S.length; e++) { if (!Q.S[e]) continue; const a = this.frogsAt(Q.links[e].a, P), b = this.frogsAt(Q.links[e].b, P), l = Math.hypot(b.x - a.x, b.y - a.y), u = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l / l; if (u > 0 && u < 1 && Math.abs((p.x - a.x) * (b.y - a.y) - (p.y - a.y) * (b.x - a.x)) / l < P.s * .36) return { e }; } return null;
  },
  // Bir yapraktan verilen yöne en yakın komşu köprü yeri.
  frogsToward(i, dx, dy, P = this.frogsPlace()) { const Q = this.frogs_, A = this.frogsAt(i, P), l = Math.hypot(dx, dy) || 1; for (const e of near(Q.links, i)) { const L = Q.links[e], b = this.frogsAt(L.a === i ? L.b : L.a, P), x = b.x - A.x, y = b.y - A.y; if ((x * dx + y * dy) / l / Math.hypot(x, y) > .76) return e; } return null; },

  frogs(dt, hands) {
    this.stars = this.mode?.stars || STARS.kolay; if (!this.frogs_) this.frogsNew(); const Q = this.frogs_; for (const k of ['t', 'age', 'pt', 'idle', 'no']) Q[k] += dt; Q.bad = Math.max(0, Q.bad - dt); Q.joy = Math.max(0, Q.joy - dt); if (this.ending > 0 || this.over) return;
    const M = this.frogsSet(); if (Q.phase === 'son') { if (Q.pt > (M.time ? SHORT : LAST)) { if (!M.time && Q.stage >= ROUND - 1) this.finish(); else this.frogsNew(); } return; }
    if (!Q.hint && Q.idle > (TIP[this.mode?.id || 'kolay'] || 1e9)) this.frogsHint(true); this.frogsKeys(Q); if (Q.phase !== 'oyna') return;
    const P = this.frogsPlace(), tip = hands.find(h => !h.lost)?.l[8], same = (a, b) => a && b && a.k === b.k && a.i === b.i && a.e === b.e;
    if (this.touch) { this.frogsTouch(Q, tip, P, same); return; }
    // Kamera: yaprakta bekle, komşu yaprağa git, orada yine bekle. Köprü kurulunca yeni yaprak seçili kalır.
    const o = tip ? this.frogsOver(tip, P) : null; if (!same(o, Q.over)) { Q.over = o; Q.dwell = 0; if (!same(o, Q.stay)) Q.stay = null; } Q.aim = Q.from !== null && o?.i !== undefined && o.i !== Q.from ? between(Q.links, Q.from, o.i) : null; if (Q.aim < 0) Q.aim = null; if (!o || o.e !== undefined || Q.stay) return;
    Q.dwell += dt / (o.k ? KEY : Q.aim !== null ? NEXT : HOLD); if (Q.dwell < 1) return; Q.dwell = 0; Q.stay = o; Q.pad = null; if (o.k) { this.frogsKey(o.k); return; } const e = Q.aim; Q.aim = null; if (e !== null) { if (this.frogsToggle(e)) { if (Q.phase === 'oyna') Q.from = o.i; } } else this.frogsPick(Q.from === o.i ? null : o.i);
  },
  // Dokunma: yapraktan komşusuna sürükle ya da iki yaprağa sırayla dokun. Köprüye dokununca kalkar.
  frogsTouch(Q, tip, P, same) {
    const p = Q.press; if (tip) {
      if (!p) { const o = this.frogsOver(tip, P); Q.press = { o, x: tip.x, y: tip.y, lx: tip.x, ly: tip.y }; Q.over = o; Q.pad = null; return; } p.lx = tip.x; p.ly = tip.y; if (p.o?.i === undefined) return; const a = this.frogsAt(p.o.i, P), dx = tip.x - a.x, dy = tip.y - a.y; Q.aim = Math.hypot(dx, dy) > P.s * .66 && Math.hypot(tip.x - p.x, tip.y - p.y) > P.s * .3 ? this.frogsToward(p.o.i, dx, dy, P) : null; if (Q.aim !== null || Math.hypot(tip.x - p.x, tip.y - p.y) > P.s * .3) p.drag = true; p.tip = p.drag ? { x: tip.x, y: tip.y } : null; return;
    }
    if (!p) return; const aim = Q.aim, o = p.o; Q.press = Q.over = Q.aim = null; if (!o) { Q.from = null; return; } if (o.i !== undefined) { if (p.drag) { Q.from = null; if (aim !== null) this.frogsToggle(aim); return; } const e = Q.from !== null && Q.from !== o.i ? between(Q.links, Q.from, o.i) : -1; if (e >= 0) { Q.from = null; this.frogsToggle(e); } else this.frogsPick(Q.from === o.i ? null : o.i); return; }
    if (!same(o, this.frogsOver({ x: p.lx, y: p.ly }, P))) return; if (o.k) this.frogsKey(o.k); else this.frogsToggle(o.e, 0);
  },
  frogsPick(i) { const Q = this.frogs_; Q.from = i; Q.idle = 0; if (i !== null) this.say('catch', 1.1); },
  frogsTell(w) { const Q = this.frogs_; Q.word = w; Q.no = 0; },
  frogsKey(k) { if (k === 'geri') this.frogsUndo(); else this.frogsHint(); },
  // Köprüyü bir artırır; en çoksa kaldırır. to verilirse doğrudan o sayıya getirir.
  frogsToggle(e, to = null) {
    const Q = this.frogs_, v = to ?? (Q.S[e] >= Q.max ? 0 : Q.S[e] + 1); if (v === Q.S[e]) return false; Q.idle = 0; if (v > Q.S[e]) { const k = blocked(Q.links, Q.S, e); if (k >= 0) { Q.bad = .9; Q.badE = k; this.say('miss', .6); this.frogsTell(4); return false; } }
    const up = v > Q.S[e], P = this.frogsPlace(), L = Q.links[e], a = this.frogsAt(L.a, P), b = this.frogsAt(L.b, P); Q.old.push(Q.S); Q.S = Q.S.map((s, i) => i === e ? v : s); Q.at[e] = Q.t; Q.hint = null; Q.no = 9; this.say(up ? 'bonk' : 'whoosh', up ? 1.2 : 1.1); this.burst((a.x + b.x) / 2, (a.y + b.y) / 2, up ? '#ffe7b0' : '#bfefff', 6);
    if (solved(Q.pads, Q.links, Q.S)) { this.frogsDone(P); return true; } for (const i of [L.a, L.b]) { const d = sum(Q.links, Q.S, i) - Q.pads[i].n; if (up && d > 0) { this.frogsTell(5); this.say('miss', .8); } else if (up && !d) this.say('star', 1 + i * .04); } if (full(Q.pads, Q.links, Q.S)) this.frogsTell(6); return true;
  },
  frogsUndo() { const Q = this.frogs_; if (!Q.old.length) return; const was = Q.S; Q.S = Q.old.pop(); Q.S.forEach((v, e) => { if (v !== was[e]) Q.at[e] = Q.t; }); Object.assign(Q, { hint: null, from: null, idle: 0, no: 9 }); this.say('whoosh', 1.2); },
  // free: uzun süre beklenince kendiliğinden gelir, puan götürmez.
  frogsHint(free = false) { const Q = this.frogs_; Q.hint = hint(Q, Q.S); Q.idle = 0; Q.from = null; if (!free) { Q.slips++; this.say('star', .9); } },
  frogsDone(P) {
    const Q = this.frogs_, M = this.frogsSet(); Object.assign(Q, { phase: 'son', pt: 0, from: null, aim: null, press: null, over: null, hint: null, joy: 9, way: walk(Q.links, Q.S, Q.pads.length), prize: M.time ? Math.max(4, QUICK - Q.slips * 2) : Math.max(LEAST, FULL - Q.slips * 5) }); const first = this.frogsAt(Q.way[0], P), last = this.frogsAt(Q.way.at(-1), P); if (last.x < first.x) Q.way.reverse();
    this.gain(Q.prize, P.X, P.Y); this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('level'); this.confetti(); Q.pads.forEach((_, i) => { const a = this.frogsAt(i, P); this.burst(a.x, a.y, ['#ff9fd0', '#ffe14d', '#8dff9a'][i % 3], 4); });
  },
  // Klavye: oklar yapraklar arasında gezer, boşluk yaprağı seçer; seçiliyken ok o yöne köprü kurar. Silme tuşu geri alır.
  frogsKeys(Q) {
    const l = this.frogsPad; if (!l?.length) return; this.frogsPad = null; const P = this.frogsPlace(); for (const a of l) {
      if (Q.phase !== 'oyna') return; Q.idle = 0; if (a === 'geri') { this.frogsUndo(); continue; } if (Q.pad === null) { Q.pad = Q.from ?? 0; if (Array.isArray(a)) continue; }
      if (!Array.isArray(a)) { this.frogsPick(Q.from === Q.pad ? null : Q.pad); continue; } const e = this.frogsToward(Q.pad, a[0], a[1], P), L = Q.links[e]; if (Q.from !== null) { if (e !== null) this.frogsToggle(e); continue; } if (L) { Q.pad = L.a === Q.pad ? L.b : L.a; this.say('tick', 1.1); continue; }
      const A = this.frogsAt(Q.pad, P); let best = null, d = 1e9; Q.pads.forEach((_, i) => { const b = this.frogsAt(i, P), x = b.x - A.x, y = b.y - A.y, on = x * a[0] + y * a[1], off = Math.abs(x * a[1]) + Math.abs(y * a[0]); if (on > P.s * .5 && on + off * 2 < d) { d = on + off * 2; best = i; } }); if (best !== null) { Q.pad = best; this.say('tick', 1.1); }
    }
  },
  frogsWord() { const Q = this.frogs_, w = T.frogsWords; if (Q.phase === 'son') return w[7]; if (Q.hint) return w[Q.hint.more ? 2 : 3]; if (Q.no < 3.2) return w[Q.word]; if (Q.S.some(Boolean)) { const n = Q.pads.filter((p, i) => sum(Q.links, Q.S, i) !== p.n).length; return n ? fill(w[8], { n }) : w[6]; } return w[this.touch ? 0 : 1]; },

  // ---- çizim
  frogsDraw(x) {
    const Q = this.frogs_; if (!Q || this.over) return; const { W, H } = this, P = this.frogsPlace(), t = this.clock, { cam, s } = P, end = Q.phase === 'son', at = Q.pads.map((_, i) => this.frogsAt(i, P)), got = Q.pads.map((_, i) => sum(Q.links, Q.S, i)), scene = this.view?.scene?.pond2 ? this.view.scene : null, focus = Q.press?.o?.i ?? Q.from, on = Q.aim !== null && Q.aim !== undefined ? Q.aim : null, view = { Q, P, W, H, t, at, got, focus, on, end, walk: end ? this.frogsWalk(at, Q) : null }; x.save(); x.lineCap = x.lineJoin = 'round';
    if (scene) { const now = performance.now(), art = scene.render({ ...view, dt: Math.min(.1, (now - (this.frogsLast || now)) / 1000) }); this.frogsLast = now; x.globalAlpha = cam ? .94 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.frogsFlat(x, view);
    // Kurulacak köprü: çekilirken ve ipucunda kesik çizgi.
    const dash = (a, b, c) => { const l = Math.hypot(b.x - a.x, b.y - a.y) || 1, q = Math.min(.45, s * LEAF / l), u = { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q }, v = { x: b.x - (b.x - a.x) * q, y: b.y - (b.y - a.y) * q }; x.setLineDash([s * .14, s * .16]); x.lineDashOffset = -t * s * .5; for (const [k, w] of [[INK, .2], [c, .11]]) { x.strokeStyle = k; x.lineWidth = s * w; x.beginPath(); x.moveTo(u.x, u.y); x.lineTo(v.x, v.y); x.stroke(); } x.setLineDash([]); };
    if (on !== null) { const L = Q.links[on]; dash(at[focus ?? L.a], at[L.a === focus ? L.b : L.a], blocked(Q.links, Q.S, on) < 0 || Q.S[on] ? '#ffe14d' : '#ff6b5a'); } else if (Q.press?.tip && focus !== null) dash(at[focus], Q.press.tip, '#ffffff'); if (Q.hint) { const L = Q.links[Q.hint.e]; dash(at[L.a], at[L.b], Q.hint.more ? '#ffe14d' : '#ff6b5a'); } if (Q.bad > 0 && Q.badE !== null) { const L = Q.links[Q.badE]; dash(at[L.a], at[L.b], '#ff6b5a'); }
    const ring = (i, c, k = 1) => { x.strokeStyle = INK; x.lineWidth = s * .12; x.beginPath(); x.arc(at[i].x, at[i].y, s * .64 * k, 0, TAU); x.stroke(); x.strokeStyle = c; x.lineWidth = s * .065; x.stroke(); }; if (!end) { if (focus !== null && focus !== undefined) ring(focus, '#ffe14d', 1 + .03 * Math.sin(t * 7)); else if (Q.pad !== null) ring(Q.pad, '#ffffff'); if (Q.hint) for (const i of [Q.links[Q.hint.e].a, Q.links[Q.hint.e].b]) ring(i, Q.hint.more ? '#ffe14d' : '#ff6b5a', 1 + .05 * Math.sin(t * 7)); }
    if (!end || Q.pt < .5) { x.globalAlpha = end ? 1 - Q.pt * 2 : 1; at.forEach((a, i) => { const d = Q.pads[i].n - got[i]; drawCount(x, a.x, a.y + s * .24, s * .27, Q.pads[i].n, d < 0 ? '#ff5a4a' : d ? '#ffffff' : '#35b34a', d > 0 ? INK : '#fff'); }); x.globalAlpha = 1; }
    if (cam && Q.over && !Q.stay && Q.dwell > .08) { const a = Q.over.k ? P.keys.find(k => k.k === Q.over.k) : { ...at[Q.over.i], r: s * .6 }; this.hogsArc(x, a, a.r * 1.15, Q.dwell, a.r * 1.25); }
    const M = this.frogsSet(), E = P.dots; if (!M.time) for (let i = 0; i < ROUND; i++) { x.beginPath(); x.arc(E.x + (i - (ROUND - 1) / 2) * E.r * 3.6, E.y, E.r * (i === Q.stage ? 1.35 : 1), 0, TAU); x.fillStyle = i < Q.stage || end && i === Q.stage ? '#5dff8a' : i === Q.stage ? '#ffd23a' : '#ffffff80'; x.fill(); x.strokeStyle = INK; x.lineWidth = E.r * .45; x.stroke(); }
    for (const k of P.keys) { const dim = end || k.k === 'geri' && !Q.old.length; x.globalAlpha = dim ? .5 : 1; x.beginPath(); x.arc(k.x, k.y, k.r, 0, TAU); x.fillStyle = Q.over?.k === k.k ? '#2f9c6a' : '#0f5c55'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = k.r * .1; x.stroke(); this.pourIcon(x, k.k, k.x, k.y, k.r * .52); x.globalAlpha = 1; }
    boardText(x, this.frogsWord(), P.text, end || Q.hint ? '#ffe14d' : Q.no < 3.2 ? '#ffd9cf' : '#fff'); x.restore();
  },
  frogsFlat(x, { Q, P, W, H, t, at, got, end }) {
    if (!P.cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2aa9a0'); g.addColorStop(1, '#0f6b7c'); x.fillStyle = g; x.fillRect(0, 0, W, H); } const s = P.s;
    at.forEach((a, i) => drawPad(x, a.x, a.y, s * LEAF, got[i] === Q.pads[i].n ? '#7ccf4a' : '#3f9a4a')); Q.links.forEach((l, e) => { if (Q.S[e]) { const a = at[l.a], b = at[l.b], d = Math.hypot(b.x - a.x, b.y - a.y), q = s * .5 / d, m = (u, v, k) => ({ x: u.x + (v.x - u.x) * k, y: u.y + (v.y - u.y) * k }); drawBridge(x, m(a, b, q), m(b, a, q), s, Q.S[e], clamp((Q.t - Q.at[e]) * 4, .1, 1)); } });
    at.forEach((a, i) => { const k = s * .62, j = got[i] === Q.pads[i].n ? Math.abs(Math.sin(t * 4 + i)) * s * .05 : 0; x.drawImage(sprite('h-kurbaga'), a.x - k / 2, a.y - s * .62 - j, k, k); }); const p = end ? this.frogsWalk(at, Q) : P.bot; if (p) { const k = end ? s * 1.3 : P.bot.k; x.drawImage(sprite(end ? 'robot-sevinc' : 'robot-dusun'), p.x - k / 2, p.y - k * .6, k, k); }
  },
  // Bitişte maskotun köprülerden geçerken yeri.
  frogsWalk(at, Q = this.frogs_) { const w = Q.way, M = this.frogsSet(), n = w.length - 1, u = clamp((Q.pt - .25) / ((M.time ? SHORT : LAST) - .9), 0, 1) * n, i = Math.min(n - 1, u | 0), a = at[w[i]], b = at[w[i + 1]], k = u - i; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, dx: b.x - a.x, dy: b.y - a.y, go: u < n && Q.pt > .25 }; },
});
export { between, links, pond, solved };
