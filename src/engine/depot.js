// Robot Deposu: kamyonun siparişindeki ürünler raftan alınıp o kamyona taşınır. Ürünler carry.js ile taşınır.
// Zor sürümde siparişin bir bölümü raf adresiyle yazar (B3) ve robot arada iki ürünün yerini değiştirir.
import './carry.js';
import { boardText } from './checkers.js';
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './rooms.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const GOODS = ['ayi', 'ordek', 'araba', 'futbol', 'roket', 'davul', 'c-semsiye', 'gitar', 'karpuz', 'ampul', 'saat', 'tren'];
// rows, cols: raf; bays: kamyon yeri; orders: toplam kamyon; lines: siparişteki adetler; codes: adresle yazılan satır sayısı.
export const DEPOT = { kolay: { rows: 2, cols: 3, bays: 2, orders: 5, lines: [1, 1], codes: 0 }, orta: { rows: 2, cols: 4, bays: 3, orders: 6, lines: [2, 1, 1], codes: 0 }, zor: { rows: 3, cols: 4, bays: 3, orders: 7, lines: [2, 1, 1], codes: 2 }, iki: { rows: 2, cols: 4, bays: 2, orders: 8, lines: [2, 1], codes: 0 } };
export const FIRST = 4, codeOf = (slot, cols) => 'ABC'[slot / cols | 0] + (slot % cols + 1);
const COLORS = ['#f0394a', '#2f7df0', '#2fae4e'], DARK = ['#a81f30', '#1d55ae', '#1d7a34'], STARS = { kolay: [10, 16, 19], orta: [24, 38, 46], zor: [26, 44, 53], iki: [4, 8, 12] };
GAMES.push({ id: 'depot', icon: 'depo', art: [...GOODS, 'robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-tamam', 'robot-uyku'], front: true, load: root => import('./depot3d.js').then(m => m.open(root)), modes: Object.keys(DEPOT).map(id => ({ id, stars: STARS[id] })) });
SPRITES.push('depo');

// Yeni sipariş: satırlar { kind, code?, need, got }. Aynı ürün bir siparişte iki kez yazmaz. avoid: öteki kamyonların istedikleri.
export function newOrder(mode, shelf, avoid = []) {
  const R = DEPOT[mode], pool = mixed(shelf.map((kind, slot) => ({ kind, slot }))).sort((a, b) => avoid.includes(a.kind) - avoid.includes(b.kind)), codes = mixed(R.lines.map((_, i) => i < R.codes));
  return mixed(R.lines).map((need, i) => ({ kind: pool[i].kind, slot: codes[i] ? pool[i].slot : -1, need, got: 0 }));
}
export const wants = (order, kind) => order.find(l => l.kind === kind && l.got < l.need);

Object.assign(Game.prototype, {
  depotPlace() {
    const { U, W, H, touch } = this, R = DEPOT[this.mode?.id] || DEPOT.kolay, wide = W > H, slim = H > W * 1.5, two = this.mode?.id === 'iki';
    let shelf, bays; if (wide) { shelf = { x: W * .1, y: H * .04, w: W * .55, h: H * .47 }; bays = { x: W * .03, y: H * .555, w: W * .87, h: H * (touch ? .37 : .305) }; } else { const top = U * (slim ? .61 : .5), end = H - U * (slim ? .29 : .22), h = end - top; shelf = { x: W * .025, y: top, w: W * .95, h: h * (R.rows > 2 ? .54 : .5) }; bays = { x: W * .015, y: top + h * (R.rows > 2 ? .575 : .54), w: W * .97, h: h * (R.rows > 2 ? .425 : .46) }; }
    const cw = shelf.w / R.cols, ch = shelf.h / R.rows, bw = Math.min(bays.w / R.bays, bays.h * 1.7), full = wide || two ? bays.w / R.bays : bw; return { R, shelf, bays, cw, ch, r: Math.min(cw, ch) * .42, bw: bw * .94, bh: Math.min(bays.h, bw * .94 * (wide ? .72 : 1.3)), step: full, cx: bays.x + bays.w / 2, cy: bays.y + bays.h / 2, dots: wide ? { x: W * .825, y: H * .31 } : { x: W * .5, y: U * (slim ? .45 : .385) }, text: wide ? { x: W * .825, y: H * .415, z: H * .042, w: W * .28, lines: 4 } : { x: W * .5, y: U * (slim ? .545 : .45), z: U * .044, w: W * .94, lines: 1 } };
  },
  depotSlot(i, P = this.depotPlace()) { return { x: P.shelf.x + (i % P.R.cols + .5) * P.cw, y: P.shelf.y + ((i / P.R.cols | 0) + .46) * P.ch }; },
  depotBay(i, P = this.depotPlace()) { return { x: P.cx + (i - (P.R.bays - 1) / 2) * P.step, y: P.cy, w: P.bw, h: P.bh }; },
  depotOver(p, P = this.depotPlace()) { const Q = this.depot_, i = Q.bays.findIndex((b, i) => { const q = this.depotBay(i, P); return b.phase === 'dur' && Math.abs(p.x - q.x) < q.w * .52 && Math.abs(p.y - q.y) < q.h * .55; }); return i < 0 ? undefined : i; },
  depotSpots() { const Q = this.depot_, P = this.depotPlace(); if (!Q || Q.end) return []; const bays = Q.bays.flatMap((b, i) => b.phase === 'dur' ? [{ ...this.depotBay(i, P), r: P.bh * .4 }] : []); return this.chosen ? [...bays, ...Q.things] : [...Q.things, ...bays]; },
  depotDeal() {
    const R = DEPOT[this.mode.id], P = this.depotPlace(), shelf = mixed(GOODS).slice(0, R.rows * R.cols); this.grips?.clear(); this.chosen = null;
    this.depot_ = { things: shelf.map((kind, slot) => ({ kind, slot, ...this.depotSlot(slot, P), r: P.r, age: 9 })), bays: [], sent: 0, made: 0, won: [0, 0], put: [0, 0], fly: [], t: 0, idle: 0, no: 9, bye: 9, swap: 9, end: 0, tip: null }; for (let i = 0; i < R.bays; i++) this.depotNext(i);
  },
  depotShelf() { return [...this.depot_.things].sort((a, b) => a.slot - b.slot).map(t => t.kind); },
  depotNext(i) { const Q = this.depot_, R = DEPOT[this.mode.id]; Q.bays[i] = null; if (this.mode.id !== 'iki' && Q.made >= R.orders) { Q.bays[i] = { order: [], phase: 'bos', t: 0, bad: 9, ok: 9 }; return; } Q.made++; Q.bays[i] = { order: newOrder(this.mode.id, this.depotShelf(), Q.bays.flatMap(b => b ? b.order.map(l => l.kind) : [])), phase: 'gel', t: 0, bad: 9, ok: 9, tries: 0 }; },
  // Robot, hiçbir siparişte adı geçmeyen iki ürünün yerini değiştirir.
  depotSwap() { const Q = this.depot_, busy = Q.bays.flatMap(b => b.order.map(l => l.kind)), [a, b] = mixed(Q.things.filter(t => !busy.includes(t.kind) && !this.carried(t) && this.chosen !== t)); if (b) { [a.slot, b.slot] = [b.slot, a.slot]; Q.swap = 0; this.say('whoosh', .4); } },
  depotTry(t, i) {
    const Q = this.depot_, P = this.depotPlace(), b = Q.bays[i], q = this.depotBay(i, P), line = wants(b.order, t.kind), duo = this.mode.id === 'iki'; this.grips?.delete(t); if (this.chosen === t) this.chosen = null; t.on = 0; Q.idle = 0; Q.tip = null;
    if (!line) { b.bad = 0; b.tries++; Q.no = 0; this.series = 0; this.chime(-12, .3); return; }
    line.got++; b.ok = 0; Q.fly.push({ kind: t.kind, x: t.x, y: t.y, i, t: 0 }); const home = this.depotSlot(t.slot, P); t.x = home.x; t.y = home.y; t.age = 0; this.burst(q.x, q.y - q.h * .2, '#ffe27a', 10); this.chime([0, 4, 7, 12][Math.min(3, b.order.reduce((s, l) => s + l.got, 0) - 1)], .7);
    if (duo) this.score = Math.max(Q.put[0], ++Q.put[i], Q.put[1]); else { const clean = b.tries ? 1 : 2; b.tries = 0; this.gain(clean, q.x, q.y - q.h * .4); this.series = clean > 1 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); }
    if (b.order.every(l => l.got >= l.need)) { b.phase = 'hazir'; b.t = 0; Q.sent++; Q.won[i]++; Q.bye = 0; this.say('goal', .5); if (duo ? Q.won[i] >= FIRST : Q.sent >= DEPOT[this.mode.id].orders) { Q.end = .001; Q.winner = i; this.confetti(); this.say('star'); this.grips?.clear(); this.chosen = null; } }
  },
  depot(dt, hands) {
    this.stars = this.mode.stars; if (!this.depot_) this.depotDeal(); const Q = this.depot_, P = this.depotPlace(), turned = Q.W && (Q.W !== this.W || Q.H !== this.H); Q.W = this.W; Q.H = this.H; Q.t += dt; Q.idle += dt; Q.no += dt; Q.bye += dt; Q.swap += dt;
    for (const f of Q.fly) f.t += dt; Q.fly = Q.fly.filter(f => f.t < .3); for (const t of Q.things) { const h = this.depotSlot(t.slot, P); t.hx = h.x; t.hy = h.y; t.r = P.r; t.age += dt; if (turned) { t.x = h.x; t.y = h.y; } }
    Q.bays.forEach((b, i) => { b.t += dt; b.bad += dt; b.ok += dt; if (b.phase === 'gel' && b.t > .7) { b.phase = 'dur'; b.t = 0; } if (b.phase === 'hazir' && b.t > .6) { b.phase = 'git'; b.t = 0; this.say('launch', .35); } if (b.phase === 'git' && b.t > .8 && !Q.end) { this.depotNext(i); if (this.mode.id === 'zor') this.depotSwap(); } });
    if (Q.end) { Q.end += dt; if (Q.end > 2.8) this.finish(); return; }
    for (const { thing, x, y } of this.carry(dt, hands.filter(h => !h.lost), Q.things)) { const i = this.depotOver({ x, y }, P); if (i !== undefined) this.depotTry(thing, i); if (Q.end) return; }
    // Kamerada ürün doğru kamyona gelince yüklenir; yanlış kamyonda biraz bekleyince geri döner.
    if (!this.touch) for (const t of Q.things) { const i = this.carried(t) ? this.depotOver(t, P) : undefined; t.on = i === undefined || i !== t.aim ? 0 : t.on + dt; t.aim = i; if (i !== undefined && t.on > (wants(Q.bays[i].order, t.kind) ? .15 : 1.1)) { this.depotTry(t, i); if (Q.end) return; } }
    if (!Q.tip && Q.idle > (this.mode.id === 'kolay' ? 9 : 18) && this.mode.id !== 'iki') { const i = Q.bays.findIndex(b => b.phase === 'dur'), l = i >= 0 && Q.bays[i].order.find(l => l.got < l.need); if (l) Q.tip = { i, kind: l.kind }; }
  },
  depotWord() { const Q = this.depot_, w = T.depotWords, m = this.mode.id; if (Q.end) return w[m === 'iki' ? 5 + Q.winner : 4]; if (Q.no < 1.8) return w[2]; if (Q.swap < 2.4) return w[7]; if (Q.bye < 1.6) return w[3]; return m === 'iki' ? w[8] : m === 'zor' ? w[1] : w[0]; },

  // ---- çizim
  // Üç boyutlu depo: raftaki ürünler ve kamyonlar sahnede, taşınan ürün ve yazılar üstünde.
  depotDeep(x, scene, P, held) {
    const Q = this.depot_, { W, H, U } = this, t = this.clock, dt = clamp(t - (Q.seen ?? t), 0, .2), cam = !this.touch, { R, shelf: S } = P, ease = v => v * v * (3 - 2 * v); Q.seen = t;
    const things = Q.things.map(o => { const home = this.depotSlot(o.slot, P), up = this.carried(o), k = !up && o.age < .35 ? .4 + o.age / .35 * .6 : 1; return { kind: o.kind, img: sticker(o.kind), x: up ? home.x : o.x, y: up ? home.y : o.y, home, z: P.r * 2.05 * k, a: up ? .3 : 1, tip: !up && (Q.tip?.kind === o.kind || this.chosen === o) }; });
    const bays = Q.bays.map((b, i) => { const done = b.phase === 'hazir' || b.phase === 'git'; return { ...this.depotBay(i, P), phase: b.phase, off: b.phase === 'gel' ? 1 - ease(clamp(b.t / .7, 0, 1)) : b.phase === 'git' ? clamp(b.t / .8, 0, 1) ** 2 : 0, no: b.bad < .6 ? Math.sin(b.bad * 34) * (1 - b.bad / .6) * P.bw * .025 : 0, hop: b.phase === 'hazir' ? Math.abs(Math.sin(b.t * 10)) * P.bh * .04 : b.ok < .3 ? Math.sin(b.ok / .3 * Math.PI) * P.bh * .03 : 0, glow: !!held && this.depotOver(held, P) === i || Q.tip?.i === i,
      key: b.order.map(l => l.kind + l.slot + l.need + l.got).join() + done, draw: y => { const { bw: w, bh: h } = P; y.beginPath(); y.roundRect(-w * .46, -h * .45, w * .92, h * .69, w * .03); y.fillStyle = done ? '#d9ffe0' : '#fffaf0'; y.fill(); drawOrder(y, w, h, b.order, { cols: R.cols, plate: (...a) => this.depotPlate(y, ...a) }); } }; });
    x.save(); x.globalAlpha *= cam ? .82 : 1; x.drawImage(scene.render({ P, W, H, U, cam, things, bays, colors: COLORS.map((c, i) => [c, DARK[i]]), bot: { x: S.x * .47, y: H * .38, s: Math.min(H * .075, S.x * .34), face: Q.end ? 'sevinc' : Q.no < 1.4 ? 'dusun' : Q.idle > 25 ? 'uyku' : 'mutlu' }, t, dt }), 0, 0, W, H); x.restore();
  },
  depotDraw(x) {
    const Q = this.depot_; if (!Q || this.over) return; const { U, W, H } = this, P = this.depotPlace(), { R, shelf: S } = P, t = this.clock, cam = !this.touch, L = U * .006, codes = R.codes > 0, held = Q.things.find(o => this.carried(o)) || this.chosen, fin = (f, w = L) => { x.fillStyle = f; x.fill(); if (w) { x.strokeStyle = INK; x.lineWidth = w; x.stroke(); } };
    const scene = this.view?.scene; x.save(); x.lineCap = x.lineJoin = 'round'; if (scene) this.depotDeep(x, scene, P, held); else {
    x.save(); x.globalAlpha *= cam ? .4 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a4a8c'); g.addColorStop(.62, '#5d79b8'); g.addColorStop(.63, '#6d7288'); g.addColorStop(1, '#4c5066'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore();
    // Raf: arkalık, tahtalar ve zor sürümde adres etiketleri.
    x.save(); x.globalAlpha *= cam ? .6 : 1; x.beginPath(); x.roundRect(S.x, S.y, S.w, S.h, U * .02); fin('#e9d2a8', L * 1.6); x.restore(); for (let r = 0; r < R.rows; r++) { x.beginPath(); x.roundRect(S.x - L, S.y + (r + 1) * P.ch - P.ch * .1, S.w + L * 2, P.ch * .1, L); fin('#b5733c'); } for (let c = 1; c < R.cols; c++) { x.fillStyle = '#b5733c66'; x.fillRect(S.x + c * P.cw - L * .7, S.y + L, L * 1.4, S.h - L * 2); }
    for (const o of Q.things) { const p = this.depotSlot(o.slot, P), tip = Q.tip?.kind === o.kind || this.chosen === o, z = P.r * 2.05; if (tip) { x.beginPath(); x.arc(p.x, p.y, P.r * (1.06 + .04 * Math.sin(t * 7)), 0, TAU); x.fillStyle = '#ffe14d'; x.fill(); } if (this.carried(o)) { x.save(); x.globalAlpha *= .3; x.drawImage(sticker(o.kind), p.x - z / 2, p.y - z / 2, z, z); x.restore(); } else { const k = o.age < .35 ? .4 + o.age / .35 * .6 : 1; x.drawImage(sticker(o.kind), o.x - z * k / 2, o.y - z * k / 2 + (1 - k) * z * .4, z * k, z * k); } }
    }
    if (codes) for (let i = 0; i < R.rows * R.cols; i++) this.depotPlate(x, codeOf(i, R.cols), S.x + (i % R.cols + .5) * P.cw, S.y + ((i / R.cols | 0) + 1) * P.ch - P.ch * .06, Math.min(P.ch * .26, P.cw * .26));
    if (!scene) Q.bays.forEach((b, i) => { const p = this.depotBay(i, P); x.beginPath(); x.roundRect(p.x - p.w * .52, p.y + p.h * .4, p.w * 1.04, p.h * .1, L * 2); x.fillStyle = COLORS[i] + '66'; x.fill(); if (b.phase === 'bos') return; const off = b.phase === 'gel' ? (1 - clamp(b.t / .7, 0, 1)) ** 2 : b.phase === 'git' ? clamp(b.t / .8, 0, 1) ** 2 : 0, no = b.bad < .6 ? Math.sin(b.bad * 34) * (1 - b.bad / .6) * p.w * .025 : 0, hop = b.phase === 'hazir' ? Math.abs(Math.sin(b.t * 10)) * p.h * .04 : b.ok < .3 ? Math.sin(b.ok / .3 * Math.PI) * p.h * .03 : 0, over = held && this.depotOver(held, P) === i;
      x.save(); x.translate(p.x + no, p.y - hop + off * H * .7); drawTruck(x, p.w, p.h, COLORS[i], DARK[i], b.order, { cols: R.cols, glow: over || Q.tip?.i === i, done: b.phase === 'hazir' || b.phase === 'git', plate: (...a) => this.depotPlate(x, ...a) }); x.restore(); });
    for (const f of Q.fly) { const p = this.depotBay(f.i, P), k = f.t / .3, z = P.r * 2.2 * (1 - k * .7); x.drawImage(sticker(f.kind), f.x + (p.x - f.x) * k - z / 2, f.y + (p.y - f.y) * k - z / 2, z, z); }
    // İlerleme: gönderilen kamyonlar; iki kişide her oyuncunun kendi sırası.
    const D = P.dots, duo = this.mode.id === 'iki', dot = (X, on, c) => { x.beginPath(); x.arc(X, D.y, U * .014, 0, TAU); fin(on ? c : '#ffffff66', L * .7); }; if (duo) for (const s of [0, 1]) for (let i = 0; i < FIRST; i++) dot(D.x + (s ? 1 : -1) * U * (.05 + (s ? i : FIRST - 1 - i) * .042), i < Q.won[s], COLORS[s]); else for (let i = 0; i < R.orders; i++) dot(D.x + (i - (R.orders - 1) / 2) * U * .045, i < Q.sent, '#3ed35c');
    boardText(x, this.depotWord(), P.text, Q.no < 1.8 ? '#ffd0d6' : '#fff'); if (W > H && !scene) this.roomsBot(x, Q.end ? 'robot-sevinc' : Q.no < 1.4 ? 'robot-dusun' : Q.idle > 25 ? 'robot-uyku' : Q.t < 2.5 ? 'robot-merhaba' : 'robot-tamam', S.x * .5, H * .36, Math.min(H * .2, S.x * .95), { t, seed: 1, jump: Q.end ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
    if (this.touch) this.depotFront(x); x.restore();
  },
  depotPlate(x, str, X, Y, z) { x.beginPath(); x.roundRect(X - z * .82, Y - z / 2, z * 1.64, z, z * .24); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = z * .1; x.stroke(); x.font = `800 ${z * .78}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText(str, X, Y + z * .05); },
  // Taşınan ürün elin de önündedir.
  depotFront(x) { const Q = this.depot_; if (!Q || this.over) return; const P = this.depotPlace(), z = P.r * 2.25; for (const o of Q.things) if (this.carried(o)) x.drawImage(sticker(o.kind), o.x - z / 2, o.y - z / 2, z, z); },
});

// Kamyonun arkadan görünüşü: kasanın kapısında sipariş durur. Ortası (0, 0), boyu w x h.
export function drawTruck(x, w, h, color, dark, order, { cols = 3, glow = false, done = false, plate, pic = sticker } = {}) {
  const L = Math.min(w, h) * .022, fin = (f, k = 1) => { x.fillStyle = f; x.fill(); x.strokeStyle = INK; x.lineWidth = L * k; x.stroke(); }; x.save(); x.lineJoin = x.lineCap = 'round';
  for (const u of [-1, 1]) { x.beginPath(); x.roundRect(u * w * .36 - w * .07, h * .28, w * .14, h * .2, w * .02); fin('#2b2740'); } if (glow) { x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h * .88, w * .05); x.strokeStyle = '#ffe14d'; x.lineWidth = L * 6; x.stroke(); }
  x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h * .88, w * .05); fin(color, 1.4); x.beginPath(); x.roundRect(-w * .5, h * .27, w, h * .11, w * .02); fin(dark); for (const u of [-1, 1]) { x.beginPath(); x.roundRect(u * w * .43 - w * .035, h * .295, w * .07, h * .055, w * .01); fin('#ffd34d', .7); }
  x.beginPath(); x.roundRect(-w * .46, -h * .45, w * .92, h * .69, w * .03); fin(done ? '#d9ffe0' : '#fffaf0'); drawOrder(x, w, h, order, { cols, plate, pic }); x.restore();
}
// Kapıdaki sipariş satırları.
export function drawOrder(x, w, h, order, { cols = 3, plate, pic = sticker } = {}) {
  const n = order.length, cw = w * .9 / Math.max(2, n), z = Math.min(cw * .92, h * .42);
  const check = (X, Y, q) => { x.beginPath(); x.moveTo(X - q * .42, Y); x.lineTo(X - q * .1, Y + q * .3); x.lineTo(X + q * .48, Y - q * .34); x.strokeStyle = INK; x.lineWidth = q * .42; x.stroke(); x.strokeStyle = '#2fae4e'; x.lineWidth = q * .24; x.stroke(); }, count = (l, X, Y, q) => { if (l.got >= l.need) { check(X, Y, q); return; } x.font = `800 ${q}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText(`×${l.need - l.got}`, X, Y); };
  // Dar ve uzun kapıda satırlar alt alta, geniş kapıda yan yana durur.
  const tall = h > w && n > 2, rh = h * .67 / n;
  order.forEach((l, i) => { const X = tall ? -w * .2 : (i - (n - 1) / 2) * cw, Y = tall ? -h * .105 + (i - (n - 1) / 2) * rh : -h * .2, k = tall ? Math.min(w * .44, rh * .98) : z; x.save(); if (l.got >= l.need) x.globalAlpha *= .45; if (l.slot >= 0) plate(codeOf(l.slot, cols), X, Y, k * .52); else x.drawImage(pic(l.kind), X - k / 2, Y - k / 2, k, k); x.restore(); if (tall) count(l, w * .22, Y, Math.min(rh * .6, w * .24)); else count(l, X, h * .12, Math.min(h * .19, cw * .36)); });
}
