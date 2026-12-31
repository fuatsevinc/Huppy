// Çiçekten Resim: tahtadaki sayılar her sırada yan yana kaç çiçek olduğunu söyler. Doğru karelere çiçek dikilince tarhta bir resim açar.
// Süre ve can yoktur. İlk iki sürümde yanlış kareye taş konur ve biten sıra kendiliğinden dolar; son sürümde yanlışı oyuncu bulur.
// Kurallar ve resimler posy-rules.js'te, üç boyutlu bahçe posy3d.js'tedir; sahne açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './pour.js';   // düğme resimleri
import './hogs.js';   // bekleme halkası
import { WORDS } from './lingo.js';
import { boardText } from './checkers.js';
import { pixel } from './shield.js';
import { HUES, PICS, clues, flip, lineOf, next, runs } from './posy-rules.js';
import { T, fill } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .55, PRESS = .9, D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const LINE = 2, DONE = 20, NEAT = 30, SLIP = 5;
// sets: tarhların kenarı. free: yanlış söylenmez. own: ipucunun kendiliğinden geldiği süre.
export const BEDS = { kolay: { sets: [5, 5, 6], own: 14 }, orta: { sets: [6, 7, 8] }, zor: { sets: [8, 9, 10], free: true } };
export const most = id => BEDS[id].sets.reduce((a, n) => a + n * 2 * LINE + DONE + NEAT, 0);
GAMES.push({ id: 'posy', icon: 'cicek-kare', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba'], glass: true, load: root => import('./posy3d.js').then(m => m.open(root)), modes: Object.keys(BEDS).map(id => ({ id, stars: [.45, .7, .9].map(k => Math.round(most(id) * k / 5) * 5) })) });
SPRITES.push('cicek-kare');

// Yukarıdan görünen çiçek ve taş; kartta, kapakta ve düz çizimde kullanılır.
export function drawPosy(x, X, Y, r, hue, k = 1) {
  if (k <= 0) return; x.save(); x.translate(X, Y); x.scale(k, k); x.strokeStyle = INK; x.lineWidth = r * .07; for (const [n, d, q, a0] of [[8, .58, .40, 0], [6, .30, .30, .4]]) for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; x.beginPath(); x.ellipse(Math.cos(a) * r * d, Math.sin(a) * r * d, r * q, r * q * .72, a, 0, TAU); x.fillStyle = HUES[hue]; x.fill(); x.stroke(); }
  x.beginPath(); x.arc(0, 0, r * .24, 0, TAU); x.fillStyle = hue === 'y' ? '#ff9a1f' : '#ffd83a'; x.fill(); x.stroke(); x.restore();
}
export function drawPebble(x, X, Y, r) { x.save(); x.strokeStyle = INK; x.lineWidth = r * .12; for (const [dx, dy, q, c] of [[-.30, .12, .46, '#c9ced8'], [.34, .22, .38, '#aab2c0'], [.06, -.30, .34, '#e6e9ef']]) { x.beginPath(); x.ellipse(X + dx * r, Y + dy * r, q * r, q * r * .8, .2, 0, TAU); x.fillStyle = c; x.fill(); x.stroke(); } x.restore(); }

Object.assign(Game.prototype, {
  posyDeal(rnd = this.posy_?.rnd || Math.random) {
    const old = this.posy_, L = BEDS[this.mode?.id] || BEDS.kolay, stage = (old?.stage ?? -1) + 1, n = L.sets[stage], used = old?.used || [], can = PICS.filter(p => p.n === n && !used.includes(p.name)), one = can[rnd() * can.length | 0], pic = rnd() < .5 ? flip(one) : one, sol = pic.hue.map(c => c ? 1 : 2), C = clues(n, sol);
    this.posy_ = { rnd, L, stage, n, name: pic.name, used: [...used, pic.name], hue: pic.hue, sol, C, set: new Array(n * n).fill(0), at: new Array(n * n).fill(-9), lock: new Set(), paid: new Set(), slips: 0, helps: 0, tool: 'cicek', phase: 'oyna', t: 0, no: 9, word: 0, idle: 0, hint: null, over: null, dwell: 0, just: null, stroke: null, shut: false, pad: null, joy: 0, bad: 0, last: false };
  },
  posyPlace() {
    const { U, W, H } = this, Q = this.posy_, n = Q?.n || 5, cam = !this.touch, px = pixel(W, H), high = H > W, R = Math.max(1, ...(Q?.C.slice(0, n).map(c => c.length) || [2])), C = Math.max(1, ...(Q?.C.slice(n).map(c => c.length) || [2])), lane = .62, pad = .22, w = n + R * lane + pad * 2, h = n + C * lane + pad * 2; let s, x, y, keys, text, dots, bot, r; const K = ['cicek', 'tas', 'ipucu'];
    if (high) {
      r = Math.max(U * .058, 23 * px); const top = Math.max(H * .225, 186 * px), low = H - Math.max(H * (cam ? .11 : .04), (cam ? 100 : 30) * px); s = Math.min(W * .97 / w, (low - top - r * 3.2) / h, W * .155); const room = low - top - h * s - r * 3.2; y = top + room * .18; x = (W - w * s) / 2; const ky = y + h * s + r * 1.75 + room * .06;
      keys = K.map((k, i) => ({ k, x: W / 2 + (i - 1) * r * 2.7, y: ky, r })); dots = { x: W / 2, y: Math.max(H * .205, 170 * px), r: r * .22 }; text = { x: W / 2, y: Math.max(H * .160, 138 * px), z: U * .046, w: W * .94, lines: 1 }; const free = low - ky - r * 1.4; bot = !cam && free > 70 * px ? { x: W * .36, y: ky + r * 1.3 + free, k: Math.min(free * .95, W * .44) } : null;
    } else {
      const side = Math.max(W * .20, 150 * px), cx = side / 2, foot = cam ? 78 * px : 8 * px; const a = Math.min((W - side - 310 * px) / w, (H - 8 * px - foot) / h), b = Math.min((W - side - 205 * px) / w, (H - 64 * px - foot) / h); s = Math.min(Math.max(a, b), H * .15); const over = a >= b ? 8 * px : 64 * px, right = W - (a >= b ? 310 : 205) * px; x = side + Math.max(0, Math.min((W - side) / 2 - w * s / 2, right - side - w * s)); y = over + Math.max(0, H - over - foot - h * s) / 2;
      r = Math.min(side * .145, Math.max(H * .049, 20 * px)); keys = K.map((k, i) => ({ k, x: cx + (i - 1) * r * 2.32, y: H * .40, r })); dots = { x: cx, y: H * .295, r: H * .012 }; text = { x: cx, y: H * .60, z: H * .036, w: side * .90, lines: 5 }; bot = cam || H / px < 500 ? null : { x: cx, y: H * .985, k: H * .25 };
    }
    return { cam, high, s, n, R, C, lane, pad, x, y, w: w * s, h: h * s, gx: x + (R * lane + pad) * s, gy: y + (C * lane + pad) * s, keys, text, dots, bot };
  },
  posyCell(i, P = this.posyPlace()) { return { x: P.gx + (i % P.n + .5) * P.s, y: P.gy + ((i / P.n | 0) + .5) * P.s }; },
  // Dokunulan yer: kare numarası, düğmenin adı ya da null.
  posyAt(p, P = this.posyPlace()) { const k = P.keys.find(k => D(k, p) < k.r * 1.15); if (k) return k.k; const c = Math.floor((p.x - P.gx) / P.s), r = Math.floor((p.y - P.gy) / P.s); return c >= 0 && r >= 0 && c < P.n && r < P.n ? r * P.n + c : null; },
  posySpots() { const Q = this.posy_; if (Q?.phase !== 'oyna') return []; const P = this.posyPlace(); return [...Q.set.flatMap((v, i) => v ? [] : [{ ...this.posyCell(i, P), i }]), ...P.keys]; },

  posy(dt, hands) {
    this.stars = this.mode?.stars; if (!this.posy_) this.posyDeal(); const Q = this.posy_, P = this.posyPlace(); Q.t += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); Q.bad = Math.max(0, Q.bad - dt);
    if (Q.phase === 'son') { Q.end += dt; if (Q.end > .9 && !Q.cheer) { Q.cheer = true; this.confetti(); this.say('cheer', .6); } if (Q.end > 4 && !this.over && !(this.ending > 0)) { if (Q.last) this.finish(); else this.posyDeal(); } return; }
    if (this.ending > 0 || this.over) return; Q.idle += dt; if (Q.L.own && Q.idle > Q.L.own && !Q.hint) this.posyHint(true); this.posyKeys(Q); if (Q.phase !== 'oyna') return;
    const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.posyAt(tip, P) : null;
    // Kamerasız: dokunmak diker, sürüklemek aynı sırada dikmeyi sürdürür.
    if (this.touch) {
      if (tip) { if (!Q.press) { Q.press = { at }; Q.pad = null; if (typeof at === 'number') this.posyStart(at); } else if (typeof at === 'number') this.posyDrag(at); Q.over = at; }
      else if (Q.press) { const a = Q.press.at, b = Q.over; Q.press = Q.stroke = Q.over = null; if (typeof a === 'string' && a === b) this.posyPress(a); } return;
    }
    // Kamera: karede beklemek diker. Çimdik hemen diker, kapalı el sürükledikçe sürdürür.
    const near = h ? D(h.l[4], h.l[8]) / h.hs : 9, was = Q.shut; Q.shut = near < (was ? .50 : .30); if (at !== Q.over) { Q.over = at; Q.dwell = 0; if (Q.just !== at) Q.just = null; } if (!Q.shut) Q.stroke = null;
    if (Q.shut && typeof at === 'number') { Q.dwell = 0; Q.just = at; if (!was) this.posyStart(at); else if (Q.stroke) this.posyDrag(at); return; } if (at === null || Q.just === at || typeof at === 'number' && !this.posyOpen(at)) { Q.dwell = 0; return; }
    Q.idle = 0; Q.dwell += dt / (typeof at === 'number' ? HOLD : PRESS); if (Q.dwell >= 1) { Q.dwell = 0; Q.just = at; if (typeof at === 'number') { this.posyStart(at); Q.stroke = null; } else this.posyPress(at); }
  },
  posyOpen(i) { const Q = this.posy_; return !Q.lock.has(i); },
  posySay(i) { const Q = this.posy_; Q.word = i; Q.no = 0; },
  // İlk kare ne yapılacağını belirler: dik, sök, taş koy, taşı kaldır. Sürükleme başladığı satırdan ya da sütundan çıkmaz.
  posyStart(i, tool = this.posy_.tool) { const Q = this.posy_; Q.idle = 0; if (!this.posyOpen(i)) { this.say('tick', .8); return; } const v = Q.set[i], act = tool === 'cicek' ? v === 0 ? 1 : 0 : v === 2 ? 0 : 2; Q.stroke = { act, from: i, last: i, axis: null }; this.posyPut(i, act); },
  posyDrag(i) {
    const Q = this.posy_, S = Q.stroke, n = Q.n; if (!S || i === S.last) return; const same = (a, b, ax) => ax === 'r' ? (a / n | 0) === (b / n | 0) : a % n === b % n; S.axis ||= same(i, S.from, 'r') ? 'r' : same(i, S.from, 'c') ? 'c' : null; if (!S.axis || !same(i, S.from, S.axis)) return; const step = (S.axis === 'r' ? 1 : n) * Math.sign(i - S.last);
    for (let k = S.last + step; Q.stroke === S; k += step) { S.last = k; if (this.posyOpen(k) && (S.act === 0 ? Q.set[k] : !Q.set[k])) this.posyPut(k, S.act); if (k === i) break; }
  },
  posyPut(i, v) {
    const Q = this.posy_, p = this.posyCell(i); if (Q.phase !== 'oyna') return; Q.idle = 0;
    if (v === 1 && !Q.L.free && Q.sol[i] !== 1) { Q.set[i] = 2; Q.at[i] = Q.t; Q.lock.add(i); Q.slips++; Q.bad = 1; Q.stroke = null; this.posySay(3); this.say('bonk', .4); if (Q.hint?.i === i) Q.hint = null; return; }
    Q.set[i] = v; Q.at[i] = Q.t; if (Q.hint?.i === i) Q.hint = null; if (v === 1) { if (!Q.L.free) Q.lock.add(i); this.burst(p.x, p.y, HUES[Q.hue[i]] || '#ffd21f', 6); this.say('pop', 1 + (Q.set.filter(v => v === 1).length % 8) * .08); } else this.say('tick', v ? .9 : .7); this.posyLines(i);
  },
  // Sayıları tamamlanan sıra puan verir; ilk iki sürümde kalan kareleri taşla dolar.
  posyLines(i) {
    const Q = this.posy_, n = Q.n; let won = false; for (const k of [i / n | 0, n + i % n]) { const at = lineOf(n, k); if (Q.paid.has(k) || !this.posyFull(k)) continue; Q.paid.add(k); won = true; const p = this.posyCell(at[n >> 1]); this.gain(LINE, p.x, p.y); if (!Q.L.free) for (const j of at) if (Q.set[j] !== 1) { if (!Q.set[j]) Q.at[j] = Q.t; Q.set[j] = 2; Q.lock.add(j); } }
    if (won) { this.bestSeries = Math.max(this.bestSeries, ++this.series); Q.joy = .7; this.posySay(4); this.say('star', 1.1); if (Q.hint && Q.set[Q.hint.i] === Q.hint.v) Q.hint = null; } if (Q.sol.every((v, j) => v === 1 === (Q.set[j] === 1))) this.posyWin();
  },
  posyFull(k) { const Q = this.posy_, a = runs(lineOf(Q.n, k).map(i => Q.set[i])), c = Q.C[k]; return a.length === c.length && a.every((v, j) => v === c[j]); },
  posyWin() { const Q = this.posy_; Q.phase = 'son'; Q.end = 0; Q.hint = Q.over = Q.stroke = Q.press = null; Q.joy = 9; Q.last = Q.stage >= Q.L.sets.length - 1; for (let k = 0; k < Q.n * 2; k++) if (!Q.paid.has(k)) { Q.paid.add(k); this.gain(LINE, this.W / 2, this.H / 2); } this.gain(DONE + Math.max(0, NEAT - (Q.slips + Q.helps) * SLIP), this.W / 2, this.H * .45); this.say('level'); },
  posyPress(k) { const Q = this.posy_; Q.idle = 0; if (k === 'ipucu') { this.posyHint(); return; } Q.tool = k; Q.no = 9; this.say('tick', 1.2); },
  // İpucu: önce yanlış kareyi, yoksa görünen sayılardan kesin bilinen bir kareyi ve bakılacak sırayı parlatır.
  posyHint(gift) {
    const Q = this.posy_; if (Q.hint) return; const bad = Q.set.findIndex((v, i) => v && v !== Q.sol[i]), m = bad >= 0 ? { i: bad, v: 0, line: null } : next(Q.n, Q.C, Q.set); if (!m) return; Q.hint = m; if (!gift) Q.helps++; Q.no = 9; Q.idle = 0; if (m.v) Q.tool = m.v === 1 ? 'cicek' : 'tas'; this.say('star', .9);
  },
  // Klavye: oklar gezer, boşluk ve Enter diker, X taş koyar, ? ipucu verir.
  posyKeys(Q) {
    const l = this.posyPad; if (!l?.length) return; this.posyPad = null; const n = Q.n; for (const a of l) { if (Q.phase !== 'oyna') return; if (a === 'ipucu') { this.posyHint(); continue; } if (Q.pad === null) { Q.pad = (n >> 1) * n + (n >> 1); if (Array.isArray(a)) continue; } if (Array.isArray(a)) { const c = Q.pad % n + a[0], r = (Q.pad / n | 0) + a[1]; if (c >= 0 && r >= 0 && c < n && r < n) { Q.pad = r * n + c; this.say('tick', 1.1); } } else { this.posyStart(Q.pad, a === 'dik' ? Q.tool : 'tas'); Q.stroke = null; } }
  },
  posyWord() { const Q = this.posy_, w = T.posyWords; if (Q.phase === 'son') return fill(w[Q.last ? 6 : 5], { w: (WORDS[(globalThis.document?.documentElement?.lang || 'tr').slice(0, 2)] || WORDS.en)[Q.name] }); if (Q.hint) return w[Q.hint.v === 1 ? 7 : Q.hint.v ? 8 : 10]; if (Q.no < 2.2) return w[Q.word]; if (Q.tool === 'tas') return w[9]; return Q.t % 9 < 5 ? w[this.touch ? 1 : 0] : w[2]; },

  // ---- çizim
  posyDraw(x) {
    const Q = this.posy_; if (!Q || this.over) return; const { W, H } = this, P = this.posyPlace(), { s, n } = P, S = this.view?.scene?.posy ? this.view.scene : null, t = this.clock, end = Q.phase === 'son'; x.save(); x.lineCap = x.lineJoin = 'round';
    if (S) { const now = performance.now(), art = S.render({ Q, P, W, H, t, dt: Math.min(.1, (now - (this.posyLast || now)) / 1000) }); this.posyLast = now; x.globalAlpha = P.cam ? .90 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.posyFlat(x, Q, P);
    const B = n * s, bar = (k, c) => { x.fillStyle = c; if (k < n) x.fillRect(P.x, P.gy + k * s, P.gx + B - P.x, s); else x.fillRect(P.gx + (k - n) * s, P.y, s, P.gy + B - P.y); }, at = typeof Q.over === 'number' ? Q.over : Q.pad;
    if (!end) { if (at !== null) { bar(at / n | 0, '#ffffff26'); bar(n + at % n, '#ffffff26'); } if (Q.hint && Q.hint.line !== null) bar(Q.hint.line, `rgba(255,225,77,${.24 + .10 * Math.sin(t * 6)})`); }
    // Sayılar: sıra tamamlanınca yeşile döner.
    const z = s * .56, off = end ? Math.max(0, 1 - Q.end * 1.5) : 1; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${z}px Rubik, system-ui, sans-serif`; for (let k = 0; k < n * 2 && off > 0; k++) { const c = Q.C[k], ok = this.posyFull(k), hot = Q.hint?.line === k; x.globalAlpha = off * (ok ? .75 : 1); c.forEach((v, j) => { const d = (c.length - j - .5) * P.lane * s + P.pad * s * .55, X = k < n ? P.gx - d : P.gx + (k - n + .5) * s, Y = k < n ? P.gy + (k + .5) * s : P.gy - d; x.strokeStyle = INK; x.lineWidth = z * .24; x.strokeText(v, X, Y + z * .04); x.fillStyle = ok ? '#7dff9a' : hot ? '#ffe14d' : '#fff'; x.fillText(v, X, Y + z * .04); }); } x.globalAlpha = 1;
    const box = (i, c, k = 1) => { const p = this.posyCell(i, P), r = s * .46 * k; for (const [q, w] of [[INK, .12], [c, .065]]) { x.strokeStyle = q; x.lineWidth = s * w; x.beginPath(); x.roundRect(p.x - r, p.y - r, r * 2, r * 2, s * .14); x.stroke(); } };
    if (Q.hint) box(Q.hint.i, Q.hint.v ? '#ffe14d' : '#ff6a7d', 1 + .06 * Math.sin(t * 6)); if (Q.pad !== null && this.touch && !end) box(Q.pad, '#fff');
    if (P.cam && Q.over !== null && Q.dwell > .04) { const a = typeof Q.over === 'number' ? this.posyCell(Q.over, P) : P.keys.find(k => k.k === Q.over); this.hogsArc(x, a, a.r ? a.r * 1.25 : s * .42, Q.dwell, a.r ? a.r * 2 : s); }
    const E = P.dots, N = Q.L.sets.length; for (let i = 0; i < N; i++) { x.beginPath(); x.arc(E.x + (i - (N - 1) / 2) * E.r * 3.6, E.y, E.r * (i === Q.stage ? 1.35 : 1), 0, TAU); x.fillStyle = i < Q.stage || end && i === Q.stage ? '#5dff8a' : i === Q.stage ? '#ffd23a' : '#ffffff80'; x.fill(); x.strokeStyle = INK; x.lineWidth = E.r * .45; x.stroke(); }
    for (const k of P.keys) { const on = k.k === Q.tool, r = k.r; x.globalAlpha = end ? .5 : 1; x.beginPath(); x.arc(k.x, k.y, r, 0, TAU); x.fillStyle = on ? '#1f9d55' : Q.over === k.k ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = on ? '#ffe14d' : '#fff'; x.lineWidth = r * (on ? .18 : .1); x.stroke(); if (k.k === 'cicek') drawPosy(x, k.x, k.y, r * .62, 'p'); else if (k.k === 'tas') drawPebble(x, k.x, k.y, r * .62); else this.pourIcon(x, 'ipucu', k.x, k.y, r * .52); x.globalAlpha = 1; }
    boardText(x, this.posyWord(), P.text, end || Q.hint || Q.no < 2.2 && Q.word === 4 ? '#ffe14d' : Q.no < 2.2 ? '#ffd0d6' : '#fff'); x.restore();
  },
  // Sahne açılamazsa düz çizim.
  posyFlat(x, Q, P) {
    const { s, n } = P, { W, H } = this, end = Q.phase === 'son'; if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd14f'); g.addColorStop(1, '#3c8f3f'); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.fillStyle = '#7a4a26'; x.beginPath(); x.roundRect(P.x, P.y, P.w, P.h, s * .2); x.fill();
    for (let i = 0; i < n * n; i++) { const p = this.posyCell(i, P), u = Math.min(1, (Q.t - Q.at[i]) * 4), v = Q.set[i]; x.fillStyle = end && v !== 1 ? '#6fbf45' : (i % n + (i / n | 0)) % 2 ? '#5b3820' : '#684226'; x.fillRect(p.x - s / 2, p.y - s / 2, s + .5, s + .5); if (v === 1) drawPosy(x, p.x, p.y, s * .46, Q.hue[i] || 'w', u); else if (v === 2 && !end) drawPebble(x, p.x, p.y, s * .26); }
    x.strokeStyle = '#ffffff50'; x.lineWidth = s * .05; x.beginPath(); for (let k = 5; k < n; k += 5) { x.moveTo(P.gx + k * s, P.gy); x.lineTo(P.gx + k * s, P.gy + n * s); x.moveTo(P.gx, P.gy + k * s); x.lineTo(P.gx + n * s, P.gy + k * s); } x.stroke();
    if (P.bot) { const i = sprite(end || Q.joy > 0 ? 'robot-sevinc' : Q.hint ? 'robot-dusun' : 'robot-merhaba'); if (i?.width) x.drawImage(i, P.bot.x - P.bot.k / 2, P.bot.y - P.bot.k, P.bot.k, P.bot.k); }
  },
});
