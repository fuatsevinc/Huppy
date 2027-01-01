// Zıpzıp Atölyesi: robot büyük düğmede zıplar, kavanoz zıpzıp topla dolar. Toplarla kendi kendine çalışan makineler alınır; sipariş kadar top birikince kamyon yola çıkar.
// Kurallar ve fiyatlar boing-rules.js'tedir. Sahne boing3d.js'tedir; açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { MACHINES, MAX, ORDERS, buy, can, full, need, open, perTap, points, price, rate, send, turn } from './boing-rules.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .8, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const AWAY = 2.3, TINTS = ['#ff4d6d', '#ffb31f', '#2fc46c', '#2f8fff', '#a65cff', '#ff7ac2'], STARS = { kolay: [6, 12, 18], orta: [6, 10, 14], zor: [7, 12, 17] };
const ART = { mini: 'zz-mini', cark: 'zz-cark', topcu: 'zz-topcu', yay: 'zz-yay', gokkusagi: 'zz-gokkusagi' };
GAMES.push({ id: 'boing', icon: 'zz-top', art: [...Object.values(ART), 'robot-sevinc', 'robot-merhaba'], behind: true, load: root => import('./boing3d.js').then(m => m.open(root)), modes: Object.keys(ORDERS).map(id => ({ id, stars: STARS[id] })) });
SPRITES.push('zz-top', 'zz-kavanoz');
// Büyük sayılar üçer üçer ayrılır: 20 000
export const num = n => n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+$)/g, ' ');

// Kavanozda top yığını: yarıçapı .5 olan silindire n top, alttan üste. line, siparişin dolduğu çizgidir.
const piles = {};
export function pile(n) {
  const N = Math.min(150, n); if (piles[N]) return piles[N]; const r = Math.min(.19, Math.cbrt(.52 * .25 * 1.05 * .75 / N)), R = .47 - r, out = []; let s = N * 7919 + 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < Math.ceil(N * 1.25); i++) { let best = null; for (let k = 0; k < 26; k++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * R, x = Math.cos(a) * d, z = Math.sin(a) * d; let y = r; for (const b of out) { const q = (x - b.x) ** 2 + (z - b.z) ** 2, w = 4 * r * r - q; if (w > 0) y = Math.max(y, b.y + Math.sqrt(w)); } if (!best || y < best.y) best = { x, y, z, c: 0 }; } best.c = i * 5 % 6; out.push(best); }
  out.sort((a, b) => a.y - b.y); return piles[N] = { N, r, balls: out, line: out[N - 1].y + r };
}
// Yığında kaç top görünür
export const shown = (stock, want, N) => stock >= want ? Math.min(Math.ceil(N * 1.25), N + Math.floor((stock - want) / want * N)) : Math.min(N - (stock < want ? 1 : 0), Math.ceil(stock / want * N));

Object.assign(Game.prototype, {
  boingStart() { this.boing_ = { ...open(this.mode?.id || 'kolay'), clock: 0, hop: 9, away: 0, over: null, dwell: 0, stay: null, pad: null, fly: [], beat: {}, grips: {}, hops: 0, last: null, said: 9, tip: 0, jar: 9, c: 0 }; },
  boingPlace() {
    const { U, W, H } = this, kinds = Object.keys(MACHINES[this.boing_?.mode || 'kolay']), n = kinds.length;
    if (W > H) { const gap = Math.min(W * .115, H * .2), r = Math.min(H * .078, gap * .44); return { wide: true, press: { x: W * .15, y: H * .84, r: H * .115, h: H * .36 }, jar: { x: W * .40, y: H * .625, u: H * .205 }, truck: { x: W * .655, y: H * .635, w: H * .36 }, row: kinds.map((_, i) => ({ x: W * .555 + (i - (n - 1) / 2) * gap, y: H * .785, r })), text: { x: W * .365, y: H * .145, z: H * .046, w: W * .38, lines: 2 }, dots: { x: W * .365, y: H * .05 }, ground: H * .84, sky: H * .36 }; }
    // Kısa dik ekranda kırmızı düğme sola geçer; kameradaki kayıt düğmesi alt ortadadır.
    const cam = !this.touch, slim = H > W * 2, mid = !slim && H > W * 1.5, top = U * (slim ? .6 : .5), u = U * (slim ? .25 : mid ? .2 : .175), jy = top + u * 1.98, r = U * (slim || mid ? .085 : .06), gap = Math.min(U * (slim || mid ? .188 : .15), W * .94 / n), ry = jy + U * (slim ? .235 : mid ? .215 : .11), py = H - U * (slim ? cam ? .3 : .15 : cam ? .16 : mid ? .14 : .1);
    return { wide: false, press: { x: W * (slim ? .42 : .24), y: py, r: U * (slim ? .14 : mid ? .115 : .085), h: Math.min(U * (slim || mid ? .46 : .22), (py - ry - r) * .66) }, jar: { x: W * .33, y: jy, u }, truck: { x: W * .74, y: jy + U * .01, w: U * (slim ? .46 : .32) }, row: kinds.map((_, i) => ({ x: W / 2 + (i - (n - 1) / 2) * gap, y: ry, r })), text: { x: W / 2, y: U * (slim ? .52 : .455), z: U * .05, w: W * .94, lines: 1 }, dots: { x: W / 2, y: U * (slim ? .42 : .385) }, ground: py, sky: jy - u * 1.1 };
  },
  boingSpots() {
    const Q = this.boing_; if (!Q || Q.done) return []; const P = this.boingPlace(), p = P.press, out = [{ id: 'bas', x: p.x, y: p.y - p.h * .36, r: Math.max(p.r * 1.15, p.h * .5) }]; Object.keys(Q.own).forEach((k, i) => { if (can(Q, k)) out.push({ id: k, ...P.row[i], r: P.row[i].r * 1.12 }); });
    if (full(Q) && !Q.away) out.push({ id: 'yola', x: P.truck.x, y: P.truck.y - P.truck.w * .28, r: P.truck.w * .42 }); return out;
  },
  boingOver(p) { let best = null, d = 1.04; for (const s of this.boingSpots()) { const k = Math.hypot(s.x - p.x, s.y - p.y) / s.r; if (k < d) { d = k; best = s.id; } } return best; },
  boing(dt, hands) {
    this.stars = this.mode?.stars || STARS.kolay; if (!this.boing_) this.boingStart(); const Q = this.boing_; if (this.ending > 0 || this.over) return; Q.clock += dt; Q.hop += dt; Q.said += dt; Q.jar += dt; for (const k in Q.beat) Q.beat[k].age += dt; for (const f of Q.fly) f.age += dt; Q.fly = Q.fly.filter(f => f.age < f.len);
    if (Q.away) { Q.away += dt; if (Q.away > AWAY) { Q.away = 0; if (Q.done) { this.finish(); return; } } } if (Q.done) return;
    // Kamyon gelene kadar siparişin süresi işlemez.
    const was = Q.t; turn(Q, dt); if (Q.away) Q.t = was; for (const [k, n] of Object.entries(Q.own)) { const v = MACHINES[Q.mode][k][1]; if (!n || !v) continue; const b = Q.beat[k] ||= { age: 9, wait: 0 }; b.wait -= dt; if (b.wait <= 0) { b.wait = 1 / Math.min(2.4, n); b.age = 0; this.boingFly(k, Math.min(3, Math.ceil(v * n / 12))); } }
    if (this.touch) {
      for (const p of this.boingTaps || []) { Q.pad = null; const at = this.boingOver(p); if (at) this.boingDo(at); } const on = (this.boingHeld || []).some(p => this.boingOver(p) === 'bas'); Q.held = on ? (Q.held || 0) + dt : 0; if (Q.held > .45) { Q.held = .2; this.boingDo('bas'); } this.boingTaps = []; this.boingKeys(Q); return;
    }
    // Kamerada düğmeye elin her inişi bir zıplayıştır; orada bekleyen el de yavaş yavaş zıplatır. Makine ve kamyon bekleyerek seçilir.
    const live = hands.filter(h => !h.lost), ids = new Set(); let pick = null; live.forEach((h, i) => { const id = h.id ?? i, p = h.l[8], at = this.boingOver(p); ids.add(String(id)); if (at !== 'bas') { delete Q.grips[id]; pick ||= at; return; } const g = Q.grips[id], d = this.U * .04; if (!g) { Q.grips[id] = { e: p.y, up: false, rest: 0 }; this.boingDo('bas'); return; } g.rest += dt; if (g.up) { g.e = Math.min(g.e, p.y); if (p.y > g.e + d) { g.up = false; g.e = p.y; g.rest = 0; this.boingDo('bas'); } } else { g.e = Math.max(g.e, p.y); if (p.y < g.e - d) { g.up = true; g.e = p.y; } } if (g.rest > .6) { g.rest = 0; this.boingDo('bas'); } });
    for (const id in Q.grips) if (!ids.has(id)) delete Q.grips[id]; if (pick !== Q.over) { Q.over = pick; Q.dwell = 0; if (pick !== Q.stay) Q.stay = null; } if (!pick || Q.stay) return; Q.dwell += dt / HOLD; if (Q.dwell >= 1) { Q.dwell = 0; Q.stay = pick; this.boingDo(pick); }
  },
  boingDo(id) {
    const Q = this.boing_, P = this.boingPlace(); if (!Q || Q.done) return;
    if (id === 'bas') { if (Q.hop < .1) return; Q.hop = 0; Q.hops++; Q.stock += perTap(Q); this.boingFly('bas', Math.min(8, perTap(Q))); this.say('bounce', 1 + Q.hops % 4 * .09); return; }
    if (id === 'yola') { if (Q.away || !full(Q)) return; const n = send(Q), t = P.truck; Q.away = .001; Q.done = Q.k >= ORDERS[Q.mode].length; Q.said = 0; Q.last = 'yola'; for (let i = 0; i < 14; i++) Q.fly.push({ from: 'jar', to: 'truck', age: -i * .035, len: .55, c: i % 6, dx: (i * 7 % 5 - 2) * .1 }); this.gain(n, t.x, t.y - t.w * .6); this.confetti(); this.say(Q.done ? 'level' : 'goal'); return; }
    if (!buy(Q, id)) { this.say('tick', .6); return; } Q.last = id; Q.said = 0; const s = P.row[Object.keys(Q.own).indexOf(id)]; this.burst(s.x, s.y, '#ffe14d', 14); this.say('star', .9 + Q.own[id] * .08); Q.beat[id] = { age: 9, wait: .2 };
  },
  boingFly(from, n) { const Q = this.boing_; if (Q.fly.length > 40) return; for (let i = 0; i < n; i++) { Q.c++; Q.fly.push({ from, to: 'jar', age: -i * .05, len: .62, c: Q.c * 5 % 6, dx: ((Q.c * 7) % 11 - 5) * .05 }); } },
  // Uçan topun yeri; düz çizim de sahne de bunu kullanır.
  boingAt(f, P = this.boingPlace()) { const u = clamp(f.age / f.len, 0, 1), top = { x: P.jar.x + f.dx * P.jar.u, y: P.jar.y - P.jar.u * 1.9 }, i = Object.keys(this.boing_.own).indexOf(f.from), a = f.from === 'jar' ? top : f.from === 'bas' ? { x: P.press.x + P.press.r * .7, y: P.press.y - P.press.r * .5 } : { x: P.row[i].x, y: P.row[i].y - P.row[i].r * .7 }, b = f.to === 'jar' ? top : { x: P.truck.x - P.truck.w * .14 + f.dx * P.truck.w * .6, y: P.truck.y - P.truck.w * .42 }; return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * P.jar.u * (f.to === 'jar' ? .55 : .35), s: f.age < 0 ? 0 : 1 }; },
  // Klavye: boşluk zıplatır; oklar makinelerde ve kamyonda gezer, seçiliyken boşluk onu alır.
  boingKeys(Q) {
    const l = this.boingPad; if (!l?.length) return; this.boingPad = null; for (const a of l) { const S = this.boingSpots(), me = S.find(s => s.id === Q.pad); if (!me) Q.pad = null; if (a === 'sec') { this.boingDo(Q.pad || 'bas'); continue; } const at = me || S[0]; let best = null, d = 1e9; for (const s of S) { const x = s.x - at.x, y = s.y - at.y, f = x * a[0] + y * a[1], o = Math.abs(x * a[1]) + Math.abs(y * a[0]); if (s === at || f < 4 || o > f * 4) continue; if (f + o < d) { d = f + o; best = s; } } if (best) { Q.pad = best.id === 'bas' ? null : best.id; this.say('tick', 1.1); } }
  },
  boingWord() { const Q = this.boing_, w = T.boingWords; if (Q.done) return w[7]; if (Q.away) return w[4]; if (Q.last && Q.last !== 'yola' && Q.said < 2.6) return T.boingParts[Object.keys(ART).indexOf(Q.last)]; if (full(Q)) return w[3]; if (Q.hops < 4) return w[this.touch ? 1 : 0]; if (Object.keys(Q.own).some(k => can(Q, k))) return w[2]; return Q.stock > need(Q) * .7 ? w[6] : w[5]; },

  // ---- çizim
  boingDraw(x) {
    const Q = this.boing_; if (!Q || this.over) return; const { W, H, U } = this, P = this.boingPlace(), t = this.clock, cam = !this.touch, on = Q.over ?? Q.pad, want = need(Q) || ORDERS[Q.mode].at(-1), pt = Q.away ? 3 : points(Q), scene = this.view?.scene?.mill ? this.view.scene : null; x.save(); x.lineCap = x.lineJoin = 'round'; this.handsBehind?.(x);
    if (scene) { const now = performance.now(); x.drawImage(scene.render({ Q, P, W, H, cam, t, want, at: f => this.boingAt(f, P), dt: Math.min(.1, (now - (this.boingLast || now)) / 1000) }), 0, 0, W, H); this.boingLast = now; } else this.boingFlat(x, P, cam, t, want);
    const pill = (X, Y, w, h, fill, line = INK) => { x.beginPath(); x.roundRect(X - w / 2, Y - h / 2, w, h, h * .45); x.fillStyle = fill; x.fill(); x.strokeStyle = line; x.lineWidth = h * .09; x.stroke(); }, word = (s, X, Y, z, c = INK, al = 'center') => { x.font = `800 ${z}px Rubik, sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, X, Y + z * .06); return x.measureText(s).width; }, ball = (X, Y, r, c = TINTS[3]) => { const g = x.createRadialGradient(X - r * .35, Y - r * .4, r * .1, X, Y, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, c); g.addColorStop(1, c); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = g; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); };
    // Kavanozun önünde sayı: kaç top var, kaç isteniyor
    { const j = P.jar, z = j.u * .27, a = num(Q.stock), b = ' / ' + num(want); x.font = `800 ${z}px Rubik, sans-serif`; const wa = x.measureText(a).width, wb = x.measureText(b).width, w = wa + wb + z * 2.1, y = j.y + z * .2, go = full(Q) && !Q.away; pill(j.x, y, w, z * 1.5, go ? '#c9f7cf' : '#fff8ec'); ball(j.x - w / 2 + z * .85, y, z * .42); word(a, j.x - w / 2 + z * 1.5, y, z, go ? '#12813a' : '#2f3fd0', 'left'); word(b, j.x - w / 2 + z * 1.5 + wa, y, z, INK, 'left'); }
    // Makineler: fiyat, ne kazandırdığı, kaç tane alındığı
    Object.keys(Q.own).forEach((k, i) => {
      const s = P.row[i], n = Q.own[k], yes = can(Q, k), max = n >= (k === 'yay' ? 3 : MAX), r = s.r, v = MACHINES[Q.mode][k][1], y = s.y + r * 1.12, z = r * .44, me = k === on; if (yes || me) { const g = 1 + .05 * Math.sin(t * 6); x.beginPath(); x.roundRect(s.x - r * 1.04 * g, s.y - r * 1.06 * g, r * 2.08 * g, r * 2.0 * g, r * .4); x.strokeStyle = me ? '#ff8a1f' : '#ffe14d'; x.lineWidth = r * (me ? .13 : .085); x.stroke(); }
      const c = max ? '✓' : num(price(Q, k)); x.font = `800 ${z}px Rubik, sans-serif`; const cw = x.measureText(c).width, w = max ? z * 2 : cw + z * 1.9; pill(s.x, y, w, z * 1.5, max ? '#c9f7cf' : yes ? '#ffe14d' : '#e4e0ee'); if (!max) ball(s.x - w / 2 + z * .82, y, z * .4, yes ? TINTS[3] : '#9aa0b8'); word(c, s.x + (max ? 0 : z * .5), y, z, max ? '#12813a' : yes ? INK : '#6b6780');
      const q = k === 'yay' ? '×2' : '+' + v, qw = (x.font = `800 ${z * .82}px Rubik, sans-serif`, x.measureText(q).width), tw = qw + z * (k === 'yay' ? .7 : 1.35), tx = s.x - r * .92 + tw / 2, ty = s.y - r * .92; pill(tx, ty, tw, z * 1.2, '#fff8ec'); word(q, tx - tw / 2 + z * .35, ty, z * .82, '#12813a', 'left'); if (k !== 'yay') { const X = tx + tw / 2 - z * .52, e = z * .3; x.beginPath(); x.arc(X, ty, e, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = z * .09; x.stroke(); x.beginPath(); x.moveTo(X, ty - e * .62); x.lineTo(X, ty); x.lineTo(X + e * .5, ty); x.stroke(); }
      if (n) { const X = s.x + r * .86, Y = s.y - r * .9; x.beginPath(); x.arc(X, Y, z * .68, 0, TAU); x.fillStyle = '#2f5fe0'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = z * .12; x.stroke(); word(n, X, Y, z * .9, '#fff'); }
    });
    // Kamyonun üstünde bu siparişin yıldızları
    const T_ = P.truck, go = full(Q) && !Q.away; if (!Q.away) { if (Q.mode !== 'kolay') for (let i = 0; i < 3; i++) this.boingStar(x, T_.x + (i - 1) * T_.w * .17, T_.y - T_.w * .69, T_.w * .075, i < pt); if (go) { const s = T_.w * (.16 + .012 * Math.sin(t * 7)), X = T_.x - T_.w * .13, Y = T_.y - T_.w * .30; x.beginPath(); x.arc(X, Y, s, 0, TAU); x.fillStyle = on === 'yola' ? '#ff8a1f' : '#22b455'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = s * .14; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(X - s * .28, Y - s * .44); x.lineTo(X + s * .5, Y); x.lineTo(X - s * .28, Y + s * .44); x.closePath(); x.fill(); } }
    if (cam && Q.over && Q.dwell > .05) { const s = this.boingSpots().find(s => s.id === Q.over); if (s) this.hogsArc(x, s, s.r * 1.08, Q.dwell, s.r * .8); }
    const R = ORDERS[Q.mode].length; for (let i = 0; i < R; i++) { const n = Q.sent[i], d = P.dots; x.beginPath(); x.arc(d.x + (i - (R - 1) / 2) * U * .05, d.y, U * (i === Q.k ? .017 : .014), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff80' : ['', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    boardText(x, this.boingWord(), P.text, Q.away || full(Q) ? '#ffe14d' : '#fff'); x.restore();
  },
  boingStar(x, X, Y, r, on) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - TAU / 4, q = i % 2 ? r * .46 : r; x[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.closePath(); x.fillStyle = on ? '#ffd21f' : '#8a86a0'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .2; x.stroke(); },
  boingFlat(x, P, cam, t, want) {
    const Q = this.boing_, { W, H } = this, j = P.jar, u = j.u, p = P.press, T_ = P.truck; if (!cam) { const g = x.createLinearGradient(0, 0, 0, P.sky); g.addColorStop(0, '#5fb4f5'); g.addColorStop(1, '#d9f2ff'); x.fillStyle = g; x.fillRect(0, 0, W, P.sky); x.fillStyle = '#7cc95a'; x.fillRect(0, P.sky, W, H); } const fin = f => { x.fillStyle = f; x.fill(); x.strokeStyle = INK; x.lineWidth = u * .03; x.stroke(); };
    const out = Q.away ? Q.away < AWAY / 2 ? Q.away * 2 : AWAY - Q.away : 0, X = T_.x + out * W * .5 * (Q.away ? 1 : 0), w = T_.w; x.beginPath(); x.roundRect(X - w * .5, T_.y - w * .5, w * .66, w * .4, w * .04); fin('#2fb7c4'); x.beginPath(); x.roundRect(X + w * .18, T_.y - w * .38, w * .32, w * .28, w * .06); fin('#ffb31f'); for (const q of [-.32, .3]) { x.beginPath(); x.arc(X + q * w, T_.y - w * .08, w * .09, 0, TAU); fin('#3b4358'); }
    x.beginPath(); x.roundRect(j.x - u * .52, j.y - u * 1.5, u * 1.04, u * 1.5, u * .12); x.fillStyle = '#dff4ff90'; x.fill(); const L = pile(want), n = Q.away && Q.stock < 1 ? 0 : shown(Q.stock, want, L.N); for (let i = 0; i < n; i++) { const b = L.balls[i]; x.beginPath(); x.arc(j.x + b.x * u, j.y - b.y * u, L.r * u, 0, TAU); x.fillStyle = TINTS[b.c]; x.fill(); } x.beginPath(); x.roundRect(j.x - u * .52, j.y - u * 1.5, u * 1.04, u * 1.5, u * .12); x.strokeStyle = INK; x.lineWidth = u * .03; x.stroke(); x.beginPath(); x.moveTo(j.x - u * .5, j.y - L.line * u); x.lineTo(j.x + u * .5, j.y - L.line * u); x.strokeStyle = '#ffcb2e'; x.lineWidth = u * .04; x.stroke();
    const k = clamp(Q.hop / .32, 0, 1), up = Math.sin(k * Math.PI); x.beginPath(); x.ellipse(p.x, p.y - p.r * .2, p.r * 1.1, p.r * .4, 0, 0, TAU); fin('#2fb7c4'); x.beginPath(); x.ellipse(p.x, p.y - p.r * (k < 1 ? .3 : .45), p.r * .85, p.r * .32, 0, 0, TAU); fin('#ff3b4e'); const h = p.h * .9; x.drawImage(sticker(Q.away ? 'robot-sevinc' : 'robot-merhaba'), p.x - h / 2, p.y - p.r * .4 - h - up * p.h * .12, h, h);
    Object.keys(Q.own).forEach((k, i) => { const s = P.row[i], a = Q.beat[k] ? Math.max(0, 1 - Q.beat[k].age * 4) : 0; x.beginPath(); x.roundRect(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2, s.r * .4); fin(Q.own[k] ? '#d8f6dd' : '#f2ecff'); const z = s.r * (1.7 + a * .2); x.drawImage(sticker(ART[k]), s.x - z / 2, s.y - z / 2, z, z); }); for (const f of Q.fly) { const q = this.boingAt(f, P); if (q.s) { x.beginPath(); x.arc(q.x, q.y, Math.max(.09, L.r) * u * .8, 0, TAU); fin(TINTS[f.c]); } }
  },
  boingFront(x, hands) { const { U } = this; x.save(); for (const { l, lost } of hands) if (!lost) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .02, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
