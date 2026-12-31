// Sisteki Tekneler: sisli koyda bir kareye fener tut, tekne varsa parlar. Bütün parçaları bulunan tekne sisten çıkar. Robot da senin teknelerini arar.
// Vurma, batırma yoktur: tekneler bulunur. Kolayda ve tek kişilikte sudaki sayı en yakın tekneye kaç adım olduğunu söyler.
// Kurallar fog-rules.js'te, üç boyutlu koy fog3d.js'tedir; sahne açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { pixel } from './shield.js';
import { BAYS, bay, chance, clear, seek, shine, steps } from './fog-rules.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .75, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
export const PART = 1, WHOLE = 3, ROUND = 10, PAINT = ['#ff5a1f', '#ffc91f', '#22b866', '#2f7bff', '#d9448f'];
GAMES.push({ id: 'fog', icon: 'sis-tekne', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba', 'robot-uzgun'], glass: true, load: root => import('./fog3d.js').then(m => m.open(root)), modes: Object.keys(BAYS).map(id => ({ id, stars: BAYS[id].stars })) });
SPRITES.push('sis-tekne');

// ---- düz resimler: kapakta, ana sayfa kartında ve sahne açılamayınca kullanılır.
// Tekne: ortası (0, 0), boyu len kare, pruvası sağda; bir birim bir karedir.
export function drawSkiff(x, len, color) {
  const L = len / 2 - .08, go = k => { x.beginPath(); x.moveTo(-L * k, -.30 * k); x.lineTo(L * k - .5, -.32 * k); x.quadraticCurveTo(L * k - .08, -.26 * k, L * k, 0); x.quadraticCurveTo(L * k - .08, .26 * k, L * k - .5, .32 * k); x.lineTo(-L * k, .30 * k); x.quadraticCurveTo(-L * k - .06, 0, -L * k, -.30 * k); x.closePath(); };
  x.save(); x.lineJoin = 'round'; go(1); x.fillStyle = color; x.fill(); x.strokeStyle = INK; x.lineWidth = .09; x.stroke(); go(.74); x.fillStyle = '#d99a58'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = .05; x.stroke();
  x.fillStyle = '#fff4dd'; x.strokeStyle = INK; x.lineWidth = .05; x.beginPath(); x.roundRect(-.34, -.18, .52, .36, .08); x.fill(); x.stroke(); x.fillStyle = '#5fc8ee'; x.fillRect(.06, -.12, .08, .24); for (let i = 1; i < len - 1; i++) { x.fillStyle = PAINT[(i + 2) % 5]; x.beginPath(); x.roundRect(-.34 - i * .52, -.16, .34, .32, .06); x.fill(); x.stroke(); } x.restore();
}
export function drawMist(x, X, Y, s, seed = 0, a = 1) { x.save(); x.globalAlpha *= a; for (const [k, dy] of [['#aebfdc', .06], ['#eef4ff', 0]]) { x.fillStyle = k; x.beginPath(); for (let i = 0; i < 5; i++) { const q = i / 5 * TAU + seed * 1.7, u = X + Math.cos(q) * s * .24, v = Y + Math.sin(q) * s * .2 + dy * s, r = s * (.27 + .05 * Math.sin(seed * 3 + i * 2)); x.moveTo(u + r, v); x.arc(u, v, r, 0, TAU); } x.fill(); } x.restore(); }
// Bulunan tekne parçası: suyun üstünde parlayan fener.
export function drawGleam(x, X, Y, s, t = 0) { const r = s * (.40 + .03 * Math.sin(t * 5)), g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, '#fffbe0'); g.addColorStop(.35, '#ffe14d'); g.addColorStop(1, '#ffb02000'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); const q = s * .30; x.save(); x.translate(X, Y); x.scale(q, q); x.strokeStyle = INK; x.lineWidth = .16; x.lineJoin = 'round'; const go = (c, f) => { x.beginPath(); f(); x.closePath(); x.fillStyle = c; x.stroke(); x.fill(); }; x.beginPath(); x.arc(0, -.82, .16, 0, TAU); x.stroke(); go('#fff3a8', () => { x.moveTo(-.34, -.36); x.lineTo(.34, -.36); x.lineTo(.44, .40); x.lineTo(-.44, .40); }); go('#e5303f', () => { x.moveTo(-.54, -.34); x.lineTo(-.20, -.70); x.lineTo(.20, -.70); x.lineTo(.54, -.34); }); go('#e5303f', () => x.rect(-.54, .40, 1.08, .22)); x.fillStyle = '#ff9d1e'; x.beginPath(); x.moveTo(0, -.24); x.quadraticCurveTo(.30, .12, 0, .32); x.quadraticCurveTo(-.30, .12, 0, -.24); x.fill(); x.restore(); }

Object.assign(Game.prototype, {
  fogStart(rnd = this.fog_?.rnd || Math.random) {
    const old = this.fog_, L = BAYS[this.mode?.id] || BAYS.kolay, stage = (old?.stage ?? -1) + 1, mist = () => Float32Array.from({ length: L.n * L.n }, () => 1);
    this.fog_ = { rnd, L, stage, far: bay(L, rnd), own: L.solo ? null : bay(L, rnd), mist: mist(), phase: L.solo ? 'ara' : 'sakla', turn: 0, slide: L.solo ? 1 : 0, lamps: L.lamps || 0, t: 0, idle: 0, think: 0, word: L.solo ? 12 : -1, no: L.solo ? -2 : 9, over: null, dwell: 0, press: false, pad: null, aim: null, joy: 0, sad: 0, end: 0, won: false, wins: old?.wins || 0, spot: { x: 0, y: 0, k: 0 } };
  },
  // Koyların, düğmelerin ve robotun ekrandaki yeri. a: aranan sisli koy, b: kendi koyun, tally: kalan tekneler.
  fogPlace(L = this.fog_?.L || BAYS.kolay) {
    const { U, W, H } = this, cam = !this.touch, px = pixel(W, H), high = H > W, n = L.n, box = (x, y, d) => ({ x, y, d, s: d / n }), tag = clamp((high ? W : H) * .045, 13 * px, 24 * px); let a, b, bot, text, tally, btn;
    if (high) {
      const top = Math.max(H * .195, 164 * px) + tag, end = H - (cam ? Math.max(H * .12, 100 * px) : Math.max(H * .105, 88 * px)), room = end - top, d = Math.min(W * .95 - tag, room * .655), y1 = top + d + 14 * px, r = end - y1, e = Math.min(r, W * .48);
      a = box((W - d + tag) / 2, top, d); b = box(W * .04, y1, e); const x0 = b.x + e + W * .04, w = W * .97 - x0; tally = L.solo ? { x: W * .06, y: y1 + r * .06, w: W * .5, h: r * .9 } : { x: x0, y: y1, w, h: r * .40 }; bot = L.solo ? { x: W * .78, y: y1 + r * .58, s: Math.min(W * .34, r * .86) } : { x: x0 + w / 2, y: y1 + r * .74, s: Math.min(w * .8, r * .56) };
      text = { x: W / 2, y: Math.max(H * .165, 138 * px), z: U * .046, w: W * .94, lines: 1 }; const R = Math.min(r * .30, W * .15); btn = [{ i: 'karis', x: W * .30, y: y1 + r * .48, r: R }, { i: 'basla', x: W * .70, y: y1 + r * .48, r: R }];
    } else {
      const side = Math.max(W * .20, 155 * px), end = H - (cam ? 76 * px : 12 * px), tall = H / px > 500, slim = W - 318 * px - side - tag, low = !tall && Math.min(slim, end - 8 * px - tag) < end - 68 * px - tag, top = (low ? 68 : 8) * px + tag, d = Math.min(end - top, W * .50, tall || low ? W : slim), gap = 14 * px; a = box(side + tag, top + (end - top - d) / 2, d); const x0 = a.x + d + gap, w = W - x0 - (cam ? 16 : tall ? 24 : 84) * px, y0 = 122 * px, e = Math.min(w, (end - y0) * (tall ? .56 : 1)); b = box(x0 + (w - e) / 2, y0, e);
      text = { x: side / 2, y: H * (tall ? .33 : .44), z: H * (tall ? .034 : .050), w: side * .9, lines: 6 }; tally = { x: side * .10, y: H * (tall ? .50 : .66), w: side * .8, h: H * (tall ? .36 : cam ? .13 : .30) }; const by = L.solo ? H * .5 : (y0 + e + end) / 2 + 10 * px; bot = tall ? { x: x0 + w / 2 - (cam ? 0 : 20 * px), y: by, s: Math.min(w * .7, L.solo ? H * .36 : (end - y0 - e) * .84) } : L.solo ? { x: x0 + w / 2, y: y0 + (end - y0) * .55, s: Math.min(w * .8, H * .5) } : null;
      const R = Math.min(w * .22, 58 * px * (tall ? 1.3 : 1)); btn = [{ i: 'karis', x: x0 + w * .25, y: y0 + (end - y0) * .42, r: R }, { i: 'basla', x: x0 + w * .75, y: y0 + (end - y0) * .42, r: R }];
    }
    return { L, n, cam, high, px, tag, a, b, bot, text, tally, btn };
  },
  // Kendi koyun saklama sırasında büyük yerdedir, oyun başlayınca küçülüp yerine geçer.
  fogOwn(P) { const k = ease(this.fog_.slide), m = (u, v) => u + (v - u) * k, d = m(P.a.d, P.b.d); return { x: m(P.a.x, P.b.x), y: m(P.a.y, P.b.y), d, s: d / P.n }; },
  fogCell(i, R, n) { return { x: R.x + (i % n + .5) * R.s, y: R.y + ((i / n | 0) + .5) * R.s }; },
  fogAt(p, P) {
    const Q = this.fog_; if (Q.phase === 'sakla') return P.btn.find(b => Math.hypot(b.x - p.x, b.y - p.y) < b.r * 1.12)?.i ?? null; if (Q.phase !== 'ara' || Q.turn || Q.aim) return null; const c = Math.floor((p.x - P.a.x) / P.a.s), r = Math.floor((p.y - P.a.y) / P.a.s); return c < 0 || r < 0 || c >= P.n || r >= P.n ? null : r * P.n + c;
  },
  fogSpots() { const Q = this.fog_; if (!Q) return []; const P = this.fogPlace(); if (Q.phase === 'sakla') return P.btn; if (Q.phase !== 'ara' || Q.turn || Q.aim) return []; return [...Q.far.shot.keys()].filter(i => !Q.far.shot[i]).map(i => ({ ...this.fogCell(i, P.a, P.n), i, r: P.a.s * .46 })); },

  fog(dt, hands) {
    this.stars = this.mode?.stars; if (!this.fog_) this.fogStart(); const Q = this.fog_, { L } = Q, P = this.fogPlace(); Q.t += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt); if (!hands.some(h => !h.lost)) Q.press = false; if (Q.phase !== 'sakla') Q.slide = Math.min(1, Q.slide + dt / .8);
    const f = 1 - Math.exp(-dt * 4.5); for (let i = 0; i < Q.mist.length; i++) { const to = Q.far.shot[i] || Q.phase === 'son' ? 0 : 1; Q.mist[i] += (to - Q.mist[i]) * f; } Q.spot.k = Q.aim ? Math.min(1, Q.spot.k + dt * 5) : Math.max(0, Q.spot.k - dt * 1.6);
    if (Q.phase === 'son') { Q.end += dt; if (Q.end > 3.6 && !this.over && !(this.ending > 0)) { if (Q.stage >= L.rounds - 1) this.finish(); else this.fogStart(); } return; } if (this.ending > 0 || this.over) return;
    if (Q.aim) { Q.aim.t += dt; if (Q.aim.t > (Q.turn ? .75 : .42)) this.fogLook(P); return; }
    if (Q.phase === 'ara' && Q.turn) { Q.over = null; Q.think += dt; if (Q.think > L.pace) this.fogAim(seek(Q.own, Q.rnd, L.wit), P); return; }
    Q.idle += dt; this.fogKeys(Q, P); if (Q.aim || Q.phase === 'son') return; const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.fogAt(tip, P) : null;
    if (this.touch) { Q.over = at; if (!tip) Q.press = false; else if (!Q.press) { Q.press = true; Q.pad = null; if (at !== null) this.fogDo(at, P); } return; }
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; } if (at === null || typeof at === 'number' && Q.far.shot[at]) return; Q.dwell += dt / HOLD; if (Q.dwell >= 1) { Q.dwell = 0; Q.over = null; this.fogDo(at, P); }
  },
  fogSay(i) { const Q = this.fog_; Q.word = i; Q.no = 0; },
  fogDo(i, P = this.fogPlace()) {
    const Q = this.fog_; Q.idle = 0; if (i === 'karis') { Q.own = bay(Q.L, Q.rnd); Q.shaken = Q.t; this.say('whoosh', 1.2); return; } if (i === 'basla') { Q.phase = 'ara'; Q.turn = 0; Q.pad = null; if (Q.L.echo) this.fogSay(12), Q.no = -1; this.say('level', 1.1); return; }
    if (Q.far.shot[i]) { this.fogSay(13); this.say('bonk', .5); return; } this.fogAim(i, P);
  },
  // Fener önce kareye çevrilir, sonra ne olduğu görünür.
  fogAim(i, P) { const Q = this.fog_, R = Q.turn ? P.b : P.a, c = this.fogCell(i, R, P.n); Q.aim = { i, t: 0 }; Q.think = 0; Q.spot = { ...c, s: R.s, k: 0 }; this.say('tick', Q.turn ? .8 : 1.3); },
  fogLook(P) {
    const Q = this.fog_, { i } = Q.aim, me = !Q.turn, B = me ? Q.far : Q.own, R = me ? P.a : P.b, c = this.fogCell(i, R, P.n), r = shine(B, i); Q.aim = null; Q.think = 0; Q.idle = 0; if (!r) return;
    if (!r.hit) { if (me) this.series = 0; this.say('splash', me ? 1.2 : .9); this.fogSay(5); if (Q.L.solo) { if (--Q.lamps <= 0) { this.fogEnd(false); return; } if (Q.lamps <= 3) this.fogSay(14); } else { Q.turn = 1 - Q.turn; Q.pad = null; } return; }
    if (me) { this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); this.gain(PART + (r.done ? WHOLE : 0), c.x, c.y - R.s * .4); this.burst(c.x, c.y, '#ffe14d', r.done ? 16 : 8, .8); this.say(r.done ? 'star' : 'pop', 1.2); if (r.done) Q.joy = 1.4; } else { this.say('pop', .7); if (r.done) Q.sad = 1.2; }
    r.boat.when = Q.t; this.fogSay(me ? r.done ? 6 : 4 : r.done ? 8 : 7); if (clear(B)) this.fogEnd(me);
  },
  fogEnd(win) { const Q = this.fog_; Object.assign(Q, { phase: 'son', end: 0, no: 9, won: win, joy: win ? 9 : 0, sad: win ? 0 : 2, over: null, pad: null }); if (win) { Q.wins++; this.gain(ROUND, this.W / 2, this.H * .42); this.confetti(); this.say('level'); } else { this.series = 0; this.say('miss', .6); } },
  // Klavye: oklar kareden kareye gezer, boşluk feneri tutar.
  fogKeys(Q, P) {
    const l = this.fogPad; if (!l?.length) return; this.fogPad = null; const n = P.n; for (const a of l) {
      if (Q.aim) return; if (Q.phase === 'sakla') { if (Array.isArray(a)) { Q.pad = Q.pad === 'basla' ? 'karis' : 'basla'; this.say('tick', 1.1); } else this.fogDo(Q.pad || 'basla', P); continue; } if (Q.phase !== 'ara' || Q.turn) return; Q.idle = 0;
      if (typeof Q.pad !== 'number') Q.pad = (n >> 1) * n + (n >> 1); else if (Array.isArray(a)) { Q.pad = clamp((Q.pad / n | 0) + a[1], 0, n - 1) * n + clamp(Q.pad % n + a[0], 0, n - 1); this.say('tick', 1.1); } else this.fogDo(Q.pad, P); }
  },
  // Kolayda bekleyince olası bir kare parlar. Yalnızca görünenlere bakar, gizli yeri söylemez.
  fogHint() { const Q = this.fog_; if (Q.phase !== 'ara' || Q.turn || Q.aim || Q.idle < (this.mode?.id === 'kolay' ? 6 : 15)) return -1; if (Q.tip?.n !== Q.far.shot.join('')) { const W = chance(Q.far, Q.L.echo); Q.tip = { n: Q.far.shot.join(''), i: W.indexOf(Math.max(...W)) }; } return Q.tip.i; },
  fogWord() { const Q = this.fog_, w = T.fogWords; if (Q.phase === 'son') return w[Q.won ? 9 : Q.L.solo ? 11 : 10]; if (Q.phase === 'sakla') return w[2]; if (Q.no < 2.2 && Q.word >= 0) return w[Q.word]; return Q.turn ? w[3] : w[this.touch ? 1 : 0]; },

  // ---- çizim
  fogDraw(x) {
    const Q = this.fog_; if (!Q || this.over) return; const { W, H } = this, P = this.fogPlace(), { L } = Q, { n, a, px } = P, own = Q.own ? this.fogOwn(P) : null, scene = this.view?.scene?.fog ? this.view.scene : null, t = this.clock, beat = .5 + .5 * Math.sin(t * 6), hint = this.fogHint(), play = Q.phase !== 'sakla'; x.save(); x.lineCap = x.lineJoin = 'round';
    if (scene) { const now = performance.now(), art = scene.render({ Q, P, own, W, H, t, dt: Math.min(.1, (now - (this.fogLast || now)) / 1000) }); this.fogLast = now; x.globalAlpha = P.cam ? .92 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.fogFlat(x, Q, P, own, t);
    const font = (z, c = '#fff', s = String()) => { x.font = `800 ${z}px Rubik, "Arial Rounded MT Bold", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = z * .24; return (X, Y) => { x.strokeText(s, X, Y); x.fillText(s, X, Y); }; }, frame = (R, c, k, g = 0) => { x.strokeStyle = c; x.lineWidth = k; x.beginPath(); x.roundRect(R.x - g, R.y - g, R.d + g * 2, R.d + g * 2, R.s * .16 + g); x.stroke(); };
    // Koyun harfleri ve sayıları: kareler adıyla da söylenir.
    if (play) for (let i = 0; i < n; i++) { const on = typeof (Q.over ?? Q.pad) === 'number' ? Q.over ?? Q.pad : -1; font(P.tag * .78, on >= 0 && on % n === i ? '#ffe14d' : '#fff', String.fromCharCode(65 + i))(a.x + (i + .5) * a.s, a.y - P.tag * .52); font(P.tag * .78, on >= 0 && (on / n | 0) === i ? '#ffe14d' : '#fff', String(i + 1))(a.x - P.tag * .56, a.y + (i + .5) * a.s); }
    const wave = (c, r, k) => { x.strokeStyle = `rgba(255,255,255,${k})`; x.lineWidth = r * .16; x.beginPath(); x.arc(c.x, c.y, r, 0, TAU); x.stroke(); };
    // Sudaki işaretler. Açılan karenin sisi kalkana kadar sayı da beklemede kalır.
    if (play) for (let i = 0; i < n * n; i++) { const s = Q.far.shot[i], c = this.fogCell(i, a, n), k = 1 - Q.mist[i]; if (s === 1 && k > .3) { x.globalAlpha = clamp((k - .3) * 2, 0, 1); if (L.echo) { const d = steps(Q.far, i); font(a.s * .46, ['', '#ffe14d', '#ffb05c', '#ffffff'][Math.min(3, d)], String(d))(c.x, c.y + a.s * .03); } else { wave(c, a.s * .15, .85); wave(c, a.s * .29, .4); } x.globalAlpha = 1; } else if (s === 2 && !Q.far.boats[Q.far.at[i]].done && Q.phase !== 'son' && !scene) drawGleam(x, c.x, c.y, a.s, t + i); }
    if (own) { for (let i = 0; i < n * n && play; i++) { const s = Q.own.shot[i], c = this.fogCell(i, own, n); if (s === 1) wave(c, own.s * .2, .8); else if (s === 2 && !scene) drawGleam(x, c.x, c.y, own.s, t + i); } }
    if (play && !Q.turn && Q.phase === 'ara') frame(a, `rgba(255,225,77,${.55 + .4 * beat})`, 3.5 * px, 2 * px); else if (own && play && Q.phase === 'ara') frame(own, `rgba(255,120,150,${.55 + .4 * beat})`, 3.5 * px, 2 * px);
    const on = Q.over ?? Q.pad; if (typeof on === 'number' && Q.phase === 'ara' && !Q.turn) { const c = this.fogCell(on, a, n); x.strokeStyle = INK; x.lineWidth = a.s * .13; x.beginPath(); x.roundRect(c.x - a.s * .45, c.y - a.s * .45, a.s * .9, a.s * .9, a.s * .2); x.stroke(); x.strokeStyle = Q.far.shot[on] ? '#c9d3e8' : '#ffe14d'; x.lineWidth = a.s * .07; x.stroke(); }
    if (hint >= 0) { const c = this.fogCell(hint, a, n); x.strokeStyle = '#ffe14d'; x.lineWidth = a.s * .07; x.globalAlpha = .45 + .5 * beat; x.beginPath(); x.arc(c.x, c.y, a.s * (.30 + .06 * beat), 0, TAU); x.stroke(); x.globalAlpha = 1; }
    // Kalan tekneler: bulunan renklenir. Tek kişilikte altında kalan fenerler.
    if (play) this.fogTally(x, Q, P, t); if (Q.phase === 'sakla') P.btn.forEach(b => this.fogButton(x, b, Q.over === b.i || Q.pad === b.i, t));
    if (P.cam && Q.over !== null && Q.dwell > .05 && Q.dwell < 1) { const s = this.fogSpots().find(s => s.i === Q.over); if (s) this.hogsArc(x, s, s.r * 1.05, Q.dwell, typeof Q.over === 'number' ? a.s : s.r * 1.4); }
    boardText(x, this.fogWord(), P.text, Q.phase === 'son' && Q.won || Q.no < 2.2 && [4, 6].includes(Q.word) && play ? '#ffe14d' : Q.no < 2.2 && [7, 8, 14].includes(Q.word) && play ? '#ffd0d6' : '#fff'); x.restore();
  },
  fogTally(x, Q, P, t) {
    const { x: X, y: Y, w, h } = P.tally, F = Q.far.boats, solo = Q.L.solo, rows = F.length + (solo ? 1.5 : 0), most = Math.max(...Q.L.fleet), c = Math.min(h / rows / 1.12, w / most); if (c < 5 * P.px) return; const W = c * most; x.fillStyle = '#12093a8c'; x.beginPath(); x.roundRect(X - c * .3, Y - c * .25, solo ? Math.max(W, w) + c * .6 : W + c * .6, c * 1.12 * rows + c * .4, c * .5); x.fill();
    F.forEach((b, i) => { x.save(); x.translate(X + b.len * c / 2, Y + (i + .5) * c * 1.12); x.scale(c, c); if (b.done || Q.phase === 'son') { if (b.when !== undefined && Q.t - b.when < .6) x.scale(1 + .3 * Math.sin((Q.t - b.when) / .6 * Math.PI), 1 + .3 * Math.sin((Q.t - b.when) / .6 * Math.PI)); drawSkiff(x, b.len, b.done ? PAINT[i % 5] : '#8e97b5'); } else { x.fillStyle = '#c3d0ea66'; x.strokeStyle = '#eef4ff'; x.lineWidth = .07; x.beginPath(); x.roundRect(-b.len / 2 + .1, -.3, b.len - .2, .6, .3); x.fill(); x.stroke(); } x.restore(); });
    if (solo) { const y = Y + (F.length + .72) * c * 1.12; drawGleam(x, X + c * .45, y, c * 1.25, t); x.font = `800 ${c * .95}px Rubik, sans-serif`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = c * .2; x.fillStyle = Q.lamps <= 3 ? '#ff8a9c' : '#fff'; x.strokeText('× ' + Q.lamps, X + c * 1.1, y); x.fillText('× ' + Q.lamps, X + c * 1.1, y); }
  },
  fogButton(x, b, on, t) {
    const r = b.r * (on ? 1.08 : 1 + (b.i === 'basla' ? .03 * Math.sin(t * 4) : 0)), go = b.i === 'basla', g = x.createLinearGradient(0, b.y - r, 0, b.y + r); g.addColorStop(0, go ? '#5fe08a' : '#7fb4ff'); g.addColorStop(1, go ? '#129a4c' : '#2f5fd8'); x.save(); x.fillStyle = g; x.strokeStyle = '#fff'; x.lineWidth = r * .09; x.beginPath(); x.arc(b.x, b.y, r, 0, TAU); x.fill(); x.stroke(); x.translate(b.x, b.y); x.scale(r, r); x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = .15; x.lineCap = x.lineJoin = 'round';
    if (go) { x.beginPath(); x.moveTo(-.26, -.4); x.lineTo(.46, 0); x.lineTo(-.26, .4); x.closePath(); x.fill(); x.stroke(); } else for (const s of [0, 1]) { x.save(); x.rotate(s * Math.PI); x.beginPath(); x.arc(0, 0, .42, -2.7, -.55); x.stroke(); x.beginPath(); x.moveTo(.56, -.42); x.lineTo(.42, -.06); x.lineTo(.12, -.28); x.closePath(); x.fill(); x.restore(); } if (on) { x.strokeStyle = '#5de8ff'; x.lineWidth = .08; x.beginPath(); x.arc(0, 0, 1.16, 0, TAU); x.stroke(); } x.restore();
  },
  fogFlat(x, Q, P, own, t) {
    const { W, H } = this, sea = (R, n) => { const g = x.createLinearGradient(0, R.y, 0, R.y + R.d); g.addColorStop(0, '#2b9fd0'); g.addColorStop(1, '#0f5f9c'); x.fillStyle = g; x.beginPath(); x.roundRect(R.x, R.y, R.d, R.d, R.s * .16); x.fill(); x.strokeStyle = '#ffffff40'; x.lineWidth = R.s * .02; for (let i = 1; i < n; i++) { x.beginPath(); x.moveTo(R.x + i * R.s, R.y); x.lineTo(R.x + i * R.s, R.y + R.d); x.moveTo(R.x, R.y + i * R.s); x.lineTo(R.x + R.d, R.y + i * R.s); x.stroke(); } }, fleet = (B, R, f) => B.boats.forEach((b, i) => { if (!f(b)) return; const p = this.fogCell(b.cells[0], R, B.n), q = this.fogCell(b.cells.at(-1), R, B.n); x.save(); x.translate((p.x + q.x) / 2, (p.y + q.y) / 2); x.rotate((b.v ? Math.PI / 2 : 0) + (b.flip ? Math.PI : 0)); x.scale(R.s, R.s); drawSkiff(x, b.len, PAINT[i % 5]); x.restore(); });
    if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a7fb8'); g.addColorStop(1, '#1c4a80'); x.fillStyle = g; x.fillRect(0, 0, W, H); } const play = Q.phase !== 'sakla'; if (play) { sea(P.a, P.n); fleet(Q.far, P.a, b => b.done || Q.phase === 'son'); for (let i = 0; i < P.n ** 2; i++) if (Q.mist[i] > .02) { const c = this.fogCell(i, P.a, P.n); drawMist(x, c.x, c.y, P.a.s * 1.04, i, Q.mist[i] * .95); } } if (own) { sea(own, P.n); fleet(Q.own, own, () => true); }
    if (Q.spot.k > 0) { const s = Q.spot, r = s.s * 1.1, g = x.createRadialGradient(s.x, s.y, 0, s.x, s.y, r); g.addColorStop(0, `rgba(255,240,150,${.8 * s.k})`); g.addColorStop(1, 'rgba(255,240,150,0)'); x.fillStyle = g; x.fillRect(s.x - r, s.y - r, r * 2, r * 2); } if (P.bot && play) { const i = sprite(Q.joy > 0 ? 'robot-sevinc' : Q.sad > 0 ? 'robot-uzgun' : Q.turn ? 'robot-dusun' : 'robot-merhaba'), k = P.bot.s; if (i?.width) x.drawImage(i, P.bot.x - k / 2, P.bot.y - k / 2, k, k); }
  },
});
