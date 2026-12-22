// Tüm vücutla oynanan oyunlar. this.body: { p: 33 nokta (x, y, v), prev: önceki kare }. Ölçü birimi this.S: burundan ayak bileğine boy.
import { GAMES, Game, SPRITES, sticker } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const seg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
// Ayna görüntüsünde 11, 13, 15… ekranın sağında, 12, 14, 16… solundadır.
export const BODY_BONES = [[11, 12], [11, 13], [13, 15], [15, 19], [12, 14], [14, 16], [16, 20], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [27, 31], [24, 26], [26, 28], [28, 32]];
const FEET = [[27, 31], [28, 32], [29, 31], [30, 32]];

GAMES.unshift(
  { id: 'kick', name: 'Ayakla top sektir', how: 'Topu ayağınla, dizinle ve başınla havada tut', icon: 'futbol', lives: 3, body: true },
  { id: 'keeper', name: 'Kaleci', how: 'Kaleye gelen topları elinle, ayağınla, gövdenle kurtar', icon: 'eldiven', lives: 3, body: true },
  { id: 'dodge', name: 'Zıpla ve eğil', how: 'Alçak engelden zıpla, yüksek engelin altından eğil', icon: 'engel', lives: 3, body: true },
  { id: 'fight', name: 'Yumruk ve tekme', how: 'Kırmızı hedefe yumruk, mavi hedefe tekme at', icon: 'boks', time: 60, body: true },
  { id: 'pose', name: 'Poz ver', how: 'Ekrandaki figürle aynı duruşu yap', icon: 'poz', lives: 3, body: true });

// ---- duruştan nokta üretme: hedef figür, kapak resimleri ve testler. Açılar derece: 0 aşağı, 90 yana, 180 yukarı.
export function bodyAt({ ar = 12, fr = 8, al = 12, fl = 8, tr = 4, sr = 2, tl = 4, sl = 2 } = {}, x, hipY, S) {
  const p = Array.from({ length: 33 }, () => ({ x, y: hipY - S * .45, v: 1 })), at = (o, d, len, side) => ({ x: o.x + Math.sin(d * Math.PI / 180) * len * S * side, y: o.y + Math.cos(d * Math.PI / 180) * len * S, v: 1 });
  for (const [side, o, a, f, t, s] of [[1, 0, ar, fr, tr, sr], [-1, 1, al, fl, tl, sl]]) {
    p[7 + o] = { x: x + side * S * .045, y: hipY - S * .46, v: 1 }; p[11 + o] = { x: x + side * S * .11, y: hipY - S * .33, v: 1 }; p[23 + o] = { x: x + side * S * .065, y: hipY, v: 1 };
    p[13 + o] = at(p[11 + o], a, .18, side); p[15 + o] = at(p[13 + o], f, .17, side); p[17 + o] = p[19 + o] = p[21 + o] = at(p[15 + o], f, .06, side);
    p[25 + o] = at(p[23 + o], t, .27, side); p[27 + o] = at(p[25 + o], s, .28, side); p[29 + o] = { x: p[27 + o].x - side * S * .01, y: p[27 + o].y + S * .025, v: 1 }; p[31 + o] = { x: p[27 + o].x + side * S * .06, y: p[27 + o].y + S * .035, v: 1 };
  }
  return p;
}
export function drawBody(x, p, S, { fill = '#fff', edge = INK, bones = true, good = null } = {}) {
  const limb = (w, c, set) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; for (const [a, b] of set) { x.beginPath(); x.moveTo(p[a].x, p[a].y); x.lineTo(p[b].x, p[b].y); x.stroke(); } };
  const parts = BODY_BONES.filter(b => ![[11, 12], [11, 23], [12, 24], [23, 24]].some(q => q[0] === b[0] && q[1] === b[1])), head = p[0];
  for (const [extra, c] of [[S * .03, edge], [0, fill]]) {
    if (!c) continue; limb(S * .075 + extra, c, parts); x.fillStyle = x.strokeStyle = c; x.lineWidth = S * .08 + extra; x.beginPath(); [11, 23, 24, 12].forEach((i, k) => k ? x.lineTo(p[i].x, p[i].y) : x.moveTo(p[i].x, p[i].y)); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.arc(head.x, head.y, S * .075 + extra / 2, 0, TAU); x.fill();
  }
  if (good) for (const [bs, ok] of good) limb(S * .075, ok ? '#1fc24a' : fill, bs);
  if (bones) skeleton(x, p, S * .013);
}
export function skeleton(x, p, w) {
  const c = mid(p[11], p[12]); x.lineCap = 'round'; x.strokeStyle = '#28d23c'; x.lineWidth = w; x.beginPath(); x.moveTo(p[0].x, p[0].y); x.lineTo(c.x, c.y); for (const [a, b] of BODY_BONES) { x.moveTo(p[a].x, p[a].y); x.lineTo(p[b].x, p[b].y); } x.stroke();
  x.fillStyle = '#ff3d5a'; for (const i of [0, ...new Set(BODY_BONES.flat())]) { x.beginPath(); x.arc(p[i].x, p[i].y, w * 1.3, 0, TAU); x.fill(); }
}

const POSES = [
  { ar: 90, fr: 90, al: 90, fl: 90 }, { ar: 145, fr: 145, al: 145, fl: 145 }, { ar: 90, fr: 180, al: 90, fl: 180 }, { ar: 170, fr: 175, al: 12, fl: 8 }, { ar: 120, fr: 120, al: 120, fl: 120, tr: 24, sr: 24, tl: 24, sl: 24 },
  { ar: 90, fr: 180, al: 90, fl: 0 }, { ar: 90, fr: 90, al: 90, fl: 90, tr: 42, sr: 42 }, { ar: 55, fr: -60, al: 55, fl: -60, tr: 18, sr: 18, tl: 18, sl: 18 }, { ar: 145, fr: 145, al: 45, fl: 45, tr: 20, sr: 20, tl: 20, sl: 20 }, { ar: 175, fr: 175, al: 175, fl: 175 },
];
const flip = q => ({ ar: q.al, fr: q.fl, al: q.ar, fl: q.fr, tr: q.tl, sr: q.sl, tl: q.tr, sl: q.sr });
// [açı adı, bacak mı, başlangıç, bitiş, taraf]
const LIMBS = [['ar', 0, 11, 13, 1], ['fr', 0, 13, 15, 1], ['al', 0, 12, 14, -1], ['fl', 0, 14, 16, -1], ['tr', 1, 23, 25, 1], ['sr', 1, 25, 27, 1], ['tl', 1, 24, 26, -1], ['sl', 1, 26, 28, -1]];

Object.assign(Game.prototype, {
  // Oyun ancak bütün vücut görününce başlar; oyuncu kaybolursa durur. Döndürdüğü false "oyunu ilerletme" demektir.
  fit(dt) {
    const b = this.body?.p; if (this.over) { this.ask = ''; return true; }
    const seen = b && b[11].v > .5 && b[12].v > .5 && b[23].v > .5 && b[24].v > .5; this.lost = seen ? 0 : (this.lost || 0) + dt;
    if (this.base) { const was = this.ask; this.ask = this.lost > .7 ? 'Seni göremiyorum, ekrana dön' : ''; if (was && !this.ask) this.hold(1); if (seen && this.wait > 0) this.measure(b, .1); return !!seen; }
    const { W, H } = this, head = seen && b[0].y > H * .03, feet = seen && b[27].v > .4 && b[28].v > .4 && Math.max(b[27].y, b[28].y) < H * .985, x = seen ? mid(b[23], b[24]).x : 0;
    this.ask = !seen ? 'Kameranın karşısına geç' : !feet ? 'Geri çekil, ayakların görünsün' : !head ? 'Geri çekil, başın görünsün' : x < W * .25 ? 'Biraz sağa gel' : x > W * .75 ? 'Biraz sola gel' : Math.max(b[27].y, b[28].y) - b[0].y < H * .3 ? 'Biraz yaklaş' : 'Harika, öyle kal';
    this.held = this.ask === 'Harika, öyle kal' ? (this.held || 0) + dt : 0; if (this.held > .8) { this.measure(b, 1); this.ask = ''; } return false;
  },
  // Ayakta duruşun ölçüsü: boy, bel ve baş yüksekliği, zemin.
  measure(b, k) {
    const foot = Math.max(b[27].y, b[28].y), n = { hip: mid(b[23], b[24]).y, nose: b[0].y, foot, S: foot - b[0].y }; this.base ||= n;
    for (const q in n) this.base[q] += (n[q] - this.base[q]) * k; this.S = this.base.S; this.floor = Math.min(this.H * .99, this.base.foot + this.S * .05);
  },
  joint(i) { const p = this.body.p[i], q = this.body.prev?.[i] || p; return { x: p.x, y: p.y, px: q.x, py: q.y }; },

  // ---- ayakla top sektirme
  kick(dt) {
    const { S, W, body: { p } } = this; let b = this.items[0]; const hip = mid(p[23], p[24]), G = S * (1.35 + Math.min(1.1, this.score * .035));
    if (!b) { this.next -= dt; if (this.next > 0) return; b = { kind: 'futbol', r: S * .085, x: clamp(hip.x + (Math.random() < .5 ? -1 : 1) * S * .17, S * .1, W - S * .1), y: this.base.nose - S * .1, vx: 0, vy: 0, a: 0, cool: 0 }; this.items.push(b); this.next = 1; }
    const n = Math.ceil(dt / .012), d = dt / n; b.cool -= dt;
    for (let k = 0; k < n; k++) {
      b.vy += G * d; b.x += b.vx * d; b.y += b.vy * d; b.a += b.vx / b.r * d * .6; if (b.x < b.r && b.vx < 0 || b.x > W - b.r && b.vx > 0) b.vx *= -.8;
      if (b.cool > 0 || b.vy < -S * .1) continue; const f = (k + 1) / n, at = i => { const j = this.joint(i); return { x: j.px + (j.x - j.px) * f, y: j.py + (j.y - j.py) * f }; };
      let hit = null; const R = b.r + S * .055;
      for (const [q, w] of FEET) if (seg(b, at(q), at(w)) < R) { const j = this.joint(w); hit = { x: at(w).x, up: (j.py - j.y) / dt, v: 1, lift: this.base.foot - at(w).y }; break; }
      if (!hit) for (const i of [25, 26]) if (Math.hypot(b.x - at(i).x, b.y - at(i).y) < R + S * .02) { const j = this.joint(i); hit = { x: at(i).x, up: (j.py - j.y) / dt, v: 1, lift: S * .1 }; break; }
      if (!hit && Math.hypot(b.x - at(0).x, b.y - at(0).y) < b.r + S * .085) hit = { x: at(0).x, up: 0, v: 2, lift: S * .1 };
      if (!hit) continue;
      // Kaldırılan ayak topu bel ile baş arasına yollar; duran ayak ancak zayıf sektirir.
      const real = hit.up > S * .25 || hit.lift > S * .05, rise = Math.max(S * .2, b.y - (real ? this.base.nose - S * rnd(-.12, .1) : b.y - S * .28));
      b.vy = -Math.sqrt(2 * G * rise); b.vx = clamp((b.x - hit.x) * 1.6 + (hip.x - b.x) * .35 + rnd(-.1, .1) * S, -S * .45, S * .45); b.cool = .25;
      this.burst(b.x, b.y + b.r, '#ffcb2e', 10, .6); this.say('bounce'); if (real) this.gain(hit.v, b.x, b.y - b.r * 1.5);
    }
    if (b.y > this.floor + b.r) { b.dead = true; this.next = 1.1; this.lose(); }
  },
  kickDraw(x) { this.ground(x); },
  ground(x) { if (!this.base) return; const { W, S } = this; x.strokeStyle = '#ffffffb0'; x.lineWidth = S * .012; x.setLineDash([S * .05, S * .05]); x.beginPath(); x.moveTo(0, this.floor); x.lineTo(W, this.floor); x.stroke(); x.setLineDash([]); },

  // ---- kaleci: top uzaktan büyüyerek gelir, vardığı anda vücut yolundaysa kurtarılır
  goal() { const { S, W } = this, c = this.cx ??= W / 2, h = Math.min(S * .95, W * .46); return { l: c - h, r: c + h, t: Math.max(S * .06, this.base.nose - S * .3), b: this.floor }; },
  keeper(dt) {
    const { S, body: { p } } = this, g = this.goal(), hip = mid(p[23], p[24]), T = Math.max(.95, 1.75 - this.t * .012); this.next -= dt;
    if (this.next <= 0) { const side = Math.random() < .5 ? -1 : 1, x = clamp(hip.x + side * S * rnd(.22, .62), g.l + S * .12, g.r - S * .12); this.shots = [...this.shots || [], { x, y: rnd(g.t + S * .15, g.b - S * .1), sx: this.cx + rnd(-.3, .3) * S, sy: g.t + S * .35, t: 0, T, a: 0 }]; this.next = T * rnd(.75, 1.05); }
    for (const s of this.shots || []) {
      s.t += dt; s.a += dt * 7; if (s.t < s.T) continue; s.dead = true; const R = S * .17;
      const hit = BODY_BONES.some(([a, b]) => seg(s, p[a], p[b]) < R) || Math.hypot(s.x - p[0].x, s.y - p[0].y) < R || Math.abs(s.x - hip.x) < S * .1 && s.y > p[11].y && s.y < hip.y;
      if (hit) { this.gain(1, s.x, s.y); this.burst(s.x, s.y, '#ffcb2e', 24); this.say('catch'); this.bits.push({ ball: true, x: s.x, y: s.y, vx: (s.x - hip.x) * 2.5, vy: -S * .7, r: S * .1, age: 0, life: .8, a: 0, spin: 6 }); }
      else { this.pops.push({ t: 'Gol!', x: s.x, y: s.y, age: 0, c: '#ff5a6e' }); this.lose(); if (this.over) return; }
    }
    this.shots = (this.shots || []).filter(s => !s.dead);
  },
  keeperDraw(x) {
    if (!this.base) return; const { S } = this, g = this.goal(); x.strokeStyle = '#ffffff40'; x.lineWidth = S * .005; x.beginPath(); for (let i = 1; i < 12; i++) { const X = g.l + (g.r - g.l) * i / 12; x.moveTo(X, g.t); x.lineTo(X, g.b); } for (let i = 1; i < 8; i++) { const Y = g.t + (g.b - g.t) * i / 8; x.moveTo(g.l, Y); x.lineTo(g.r, Y); } x.stroke();
    for (const [c, w] of [[INK, .045], ['#fff', .028]]) { x.strokeStyle = c; x.lineWidth = S * w; x.lineJoin = 'round'; x.beginPath(); x.moveTo(g.l, g.b); x.lineTo(g.l, g.t); x.lineTo(g.r, g.t); x.lineTo(g.r, g.b); x.stroke(); }
    for (const s of this.shots || []) { const k = s.t / s.T, e = k * k, r = S * (.025 + .085 * e), X = s.sx + (s.x - s.sx) * k, Y = s.sy + (s.y - s.sy) * k - Math.sin(k * Math.PI) * S * .12; x.strokeStyle = k > .7 ? '#ff3d5a' : '#ffcb2e'; x.lineWidth = S * .012; x.beginPath(); x.arc(s.x, s.y, S * (.11 + .16 * (1 - k)), 0, TAU); x.stroke(); ballAt(x, X, Y, r, s.a); }
  },

  // ---- zıpla, eğil, kenara kay
  dodge(dt) {
    const { S, W, base, body: { p } } = this, hip = mid(p[23], p[24]); this.log = [...(this.log || []).filter(l => this.t - l.t < .45), { t: this.t, up: base.hip - hip.y, down: p[0].y - base.nose, foot: base.foot - Math.max(p[27].y, p[28].y) }]; this.next -= dt;
    const T = Math.max(1.35, 2.4 - this.t * .014);
    if (this.next <= 0) { const q = Math.random(), kind = this.t > 12 && q < .3 ? 'yan' : q < .65 ? 'alt' : 'üst'; this.walls = [...this.walls || [], { kind, side: hip.x < W / 2 ? -1 : 1, t: 0, T }]; this.next = T * .85; }
    for (const w of this.walls || []) {
      w.t += dt; if (w.t < w.T || w.done) { if (w.t > w.T + .3) w.dead = true; continue; }
      if (w.t < w.T + .15) continue;   // biraz geç kalan zıplama da sayılır
      w.done = true; const L = this.log, ok = w.kind === 'alt' ? L.some(l => l.up > S * .055 && l.foot > S * .025) : w.kind === 'üst' ? L.some(l => l.down > S * .13) : (hip.x - W / 2) * w.side < -S * .05;
      if (ok) { this.gain(1, hip.x, base.nose - S * .15); this.say('catch'); } else { this.pops.push({ t: 'Çarptın!', x: hip.x, y: hip.y, age: 0, c: '#ff5a6e' }); this.shake = .35; this.lose(); if (this.over) return; }
    }
    this.walls = (this.walls || []).filter(w => !w.dead);
  },
  dodgeDraw(x) {
    if (!this.base) return; const { S, W, base } = this, vx = W / 2, vy = base.nose + S * .4; this.ground(x);
    for (const w of [...this.walls || []].reverse()) {
      const k = Math.min(1, w.t / w.T), s = 1 / (1 + (1 - k) * 5), a = w.done ? Math.max(0, 1 - (w.t - w.T - .15) * 6) : .5 + .5 * k, px = X => vx + (X - vx) * s, py = Y => vy + (Y - vy) * s;
      const [l, r, t, b, c] = w.kind === 'alt' ? [0, W, base.foot - S * .1, this.floor, '#ff8a14'] : w.kind === 'üst' ? [0, W, base.nose - S * .35, base.nose + S * .07, '#1e7bff'] : [w.side < 0 ? 0 : W / 2, w.side < 0 ? W / 2 : W, base.nose - S * .2, this.floor, '#b14bff'];
      x.globalAlpha = a * .85; x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = S * .02 * s; x.beginPath(); x.roundRect(px(l), py(t), (r - l) * s, (b - t) * s, S * .04 * s); x.fill(); x.stroke();
      x.save(); x.clip(); x.fillStyle = '#ffffff50'; for (let i = -2; i < 14; i++) { const X = px(l) + i * S * .3 * s, y0 = py(t), y1 = py(b); x.beginPath(); x.moveTo(X, y1); x.lineTo(X + S * .12 * s, y1); x.lineTo(X + S * .27 * s, y0); x.lineTo(X + S * .15 * s, y0); x.fill(); } x.restore(); x.globalAlpha = 1;
    }
    const w = (this.walls || []).find(w => !w.done); if (w && this.wait <= 0) this.label(x, w.kind === 'alt' ? 'Zıpla' : w.kind === 'üst' ? 'Eğil' : w.side < 0 ? 'Sağa geç' : 'Sola geç', W / 2, Math.max(S * .12, this.H * .12), S * .13, w.kind === 'alt' ? '#ffb45e' : w.kind === 'üst' ? '#8fc0ff' : '#dcb0ff');
  },

  // ---- yumruk ve tekme
  fight(dt) {
    const { S, W, H, base, body: { p } } = this, hip = mid(p[23], p[24]), hard = 1 + this.t / 60; this.next -= dt; this.pads_ ||= [];
    if (this.next <= 0 && this.pads_.length < 3) {
      const foot = Math.random() < .38, side = Math.random() < .5 ? -1 : 1, r = S * .1, t = { foot, r, x: clamp(hip.x + side * S * (foot ? rnd(.3, .42) : rnd(.28, .46)), r, W - r), y: clamp(foot ? base.foot - S * rnd(.14, .32) : base.nose + S * rnd(-.12, .28), r, H - r), age: 0, life: 2.6 / hard };
      if (!this.pads_.some(o => Math.hypot(o.x - t.x, o.y - t.y) < r * 2.4)) { this.pads_.push(t); this.next = rnd(.5, .9) / hard; }
    }
    for (const t of this.pads_) {
      t.age += dt; if (t.age > t.life) { t.dead = true; continue; }
      for (const i of t.foot ? [31, 32, 27, 28] : [19, 20, 15, 16]) { const j = this.joint(i), v = Math.hypot(j.x - j.px, j.y - j.py) / dt; if (v < S * .45 || seg(t, { x: j.px, y: j.py }, j) > t.r * 1.15) continue; t.dead = true; const n = t.age < t.life * .4 ? 2 : 1; this.gain(n, t.x, t.y); this.burst(t.x, t.y, t.foot ? '#1e7bff' : '#ff3d5a', 24, 1.1); this.streak(t.x, t.y - t.r); this.say('pop', t.foot ? .5 : .8); break; }
    }
    this.pads_ = this.pads_.filter(t => !t.dead);
  },
  fightDraw(x) { for (const t of this.pads_ || []) { const k = Math.min(1, t.age * 7), r = t.r * k, left = 1 - t.age / t.life; for (const [q, c] of [[1, t.foot ? '#1e7bff' : '#e5263c'], [.72, '#fff'], [.44, t.foot ? '#1e7bff' : '#e5263c']]) { x.fillStyle = c; x.beginPath(); x.arc(t.x, t.y, r * q, 0, TAU); x.fill(); } x.lineWidth = this.S * .012; x.strokeStyle = INK; x.beginPath(); x.arc(t.x, t.y, r, 0, TAU); x.stroke(); x.strokeStyle = '#ffcb2e'; x.lineWidth = this.S * .018; x.beginPath(); x.arc(t.x, t.y, r * 1.2, -Math.PI / 2, -Math.PI / 2 + TAU * left); x.stroke(); this.label(x, t.foot ? 'Tekme' : 'Yumruk', t.x, t.y + r * 1.65, this.S * .042); } },

  // ---- poz ver
  pose(dt) {
    const { S, body: { p } } = this; this.next -= dt; if (this.next > 0) return;
    if (!this.want) { let q; do q = POSES[Math.random() * POSES.length | 0]; while (q === this.lastPose); this.lastPose = q; const z = { ar: 12, fr: 8, al: 12, fl: 8, tr: 4, sr: 2, tl: 4, sl: 2, ...q }; this.want = Math.random() < .5 ? flip(z) : z; this.time = this.full = Math.max(3.2, 7 - this.score * .15); this.keep = 0; }
    this.good = LIMBS.map(([k, leg, a, b, side]) => { const now = Math.atan2((p[b].x - p[a].x) * side, p[b].y - p[a].y) * 180 / Math.PI, d = Math.abs((now - this.want[k] + 540) % 360 - 180); return [[[a, b]], d < (leg ? 17 : 30)]; });
    this.time -= dt; this.keep = this.good.every(g => g[1]) ? this.keep + dt : Math.max(0, this.keep - dt * 2);
    const c = mid(p[11], p[12]); if (this.keep > .5) { this.gain(this.time > this.full * .6 ? 3 : 2, c.x, c.y - S * .3); this.burst(c.x, c.y, '#1fc24a', 40, 1.3); this.say('star'); this.want = null; this.next = .7; } else if (this.time <= 0) { this.want = null; this.next = 1; this.lose(); }
  },
  poseDraw(x) {
    if (!this.want || this.over) return; const { W, H, U } = this, wide = W > H, s = wide ? H * .5 : H * .26, cx = wide ? W * .845 : W * .76, hy = wide ? H * .52 : H * .27, w = s * .92, h = s * 1.28;
    x.fillStyle = '#0d0a16b0'; x.beginPath(); x.roundRect(cx - w / 2, hy - s * .6, w, h, U * .03); x.fill(); x.fillStyle = '#ffcb2e'; x.beginPath(); x.roundRect(cx - w / 2 + U * .02, hy + s * .6, (w - U * .04) * Math.max(0, this.time / this.full), U * .016, U * .008); x.fill();
    drawBody(x, bodyAt(this.want, cx, hy, s), s, { bones: false, good: this.good });
  },
  bodyAsk(x) { if (!this.ask) return; const { W, H, U } = this, ok = this.ask[0] === 'H'; if (!this.base) { const s = H * .78, p = bodyAt({ ar: 20, fr: 16, al: 20, fl: 16, tr: 5, tl: 5 }, W / 2, H * .1 + s * .45, s); const c = this.ghost ||= document.createElement('canvas'), y = c.getContext('2d'); if (c.width !== W) { c.width = W; c.height = H; } y.clearRect(0, 0, W, H); drawBody(y, p, s, { fill: ok ? '#1fc24a' : '#fff', edge: null, bones: false }); x.globalAlpha = .32; x.drawImage(c, 0, 0); x.globalAlpha = 1; } this.label(x, this.ask, W / 2, H * .5, Math.min(U * .085, W / this.ask.length * 1.6), ok ? '#7dff9b' : '#ffcb2e'); },
});
export const ballAt = (x, X, Y, r, a = 0) => { x.save(); x.translate(X, Y); x.rotate(a); const s = r * 2.5; x.drawImage(sticker('futbol'), -s * .6, -s * .6, s * 1.2, s * 1.2); x.restore(); };

const poly = (x, n, cx, cy, r, a0) => { x.beginPath(); for (let i = 0; i < n; i++) x.lineTo(cx + Math.cos(a0 + i / n * TAU) * r, cy + Math.sin(a0 + i / n * TAU) * r); x.closePath(); };
Object.assign(SPRITES, {
  futbol(x, circ) { circ(100, 100, 80); x.fillStyle = '#fff'; x.fill(); x.save(); x.clip(); x.fillStyle = INK; poly(x, 5, 100, 100, 28, -Math.PI / 2); x.fill(); x.lineWidth = 6; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i / 5 * TAU, c = Math.cos(a), s = Math.sin(a); x.beginPath(); x.moveTo(100 + c * 28, 100 + s * 28); x.lineTo(100 + c * 58, 100 + s * 58); x.stroke(); poly(x, 5, 100 + c * 78, 100 + s * 78, 27, a + Math.PI); x.fill(); } x.restore(); circ(100, 100, 80); x.lineWidth = 7; x.stroke(); },
  eldiven(x) { x.fillStyle = '#ffcb2e'; x.beginPath(); x.moveTo(52, 172); x.lineTo(46, 100); for (const [X, y] of [[46, 52], [74, 28], [102, 28], [130, 48]]) { x.lineTo(X, y + 12); x.arc(X + 13, y + 12, 13, Math.PI, 0); x.lineTo(X + 27, 92); } x.lineTo(172, 84); x.arc(172, 98, 14, -Math.PI / 2, Math.PI / 2.4); x.lineTo(146, 172); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#e5263c'; x.beginPath(); x.roundRect(46, 150, 106, 34, 8); x.fill(); x.stroke(); },
  engel(x) { for (const X of [44, 156]) { x.lineWidth = 16; x.beginPath(); x.moveTo(X, 70); x.lineTo(X, 180); x.stroke(); } x.lineWidth = 7; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(14, 60, 172, 52, 10); x.fill(); x.save(); x.clip(); x.fillStyle = '#ff8a14'; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(10 + i * 44, 114); x.lineTo(32 + i * 44, 114); x.lineTo(56 + i * 44, 58); x.lineTo(34 + i * 44, 58); x.fill(); } x.restore(); x.beginPath(); x.roundRect(14, 60, 172, 52, 10); x.stroke(); },
  boks(x) { x.fillStyle = '#e5263c'; x.beginPath(); x.moveTo(58, 140); x.bezierCurveTo(10, 110, 22, 28, 96, 24); x.bezierCurveTo(168, 20, 186, 74, 170, 112); x.bezierCurveTo(164, 130, 150, 136, 146, 142); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(60, 100); x.bezierCurveTo(30, 60, 74, 46, 96, 78); x.bezierCurveTo(106, 94, 96, 112, 78, 108); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(52, 138, 100, 42, 10); x.fill(); x.stroke(); },
  poz(x) { x.save(); drawBody(x, bodyAt({ ar: 145, fr: 145, al: 145, fl: 145, tr: 20, sr: 20, tl: 20, sl: 20 }, 100, 110, 138), 138, { fill: '#7a3cff', bones: false }); x.restore(); },
});
