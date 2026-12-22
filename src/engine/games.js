// Elle oynanan oyunlar. Koordinatlar video pikseli, süreler saniyedir.
import { handAt, drawHand } from './hand.js';
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), pickOne = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const segD = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
const INK = '#1c1430', TIPS = [4, 8, 12, 16, 20];

export const GAMES = [
  { id: 'free', name: 'Tel ve boya', how: 'Havada tel çiz, nesneleri boya', icon: 'tel', fingers: true },
  { id: 'catch', name: 'Yakala', how: 'Düşen meyveleri elinle yakala, bombaya dokunma', icon: 'elma', time: 60 },
  { id: 'pop', name: 'Balon patlat', how: 'Balonlara parmak uçlarınla dokun', icon: 'balon1', time: 45 },
  { id: 'slice', name: 'Meyve kes', how: 'Parmağını hızla savurup meyveleri ikiye böl', icon: 'karpuz', lives: 3 },
  { id: 'ball', name: 'Top sektir', how: 'Topu parmak uçlarınla havada tut, yere düşürme', icon: 'top', lives: 3, tips: true },
];
// Sonuç ekranındaki 1, 2 ve 3 yıldızın puan eşikleri. Gerçek oyuncularla ayarlanmadı.
const STARS = {
  catch: [15, 40, 70], pop: [15, 40, 70], slice: [10, 30, 60], ball: [5, 15, 30], mole: [8, 20, 35], pong: [10, 25, 50], simon: [3, 10, 21], rps: [1, 3, 6],
  kick: [5, 15, 30], keeper: [5, 12, 25], dodge: [5, 12, 25], fight: [12, 30, 55], pose: [6, 14, 26],
};
// Süre ilerledikçe zorlaşan oyunlarda her 15 saniyede bir seviye yazısı çıkar.
const LEVELS = new Set(['catch', 'pop', 'slice', 'mole', 'keeper', 'dodge', 'fight']);
const FRUIT = {
  elma: { skin: '#e5263c', dark: '#a8142a', flesh: '#fff3cf', seed: '#5a2f16' }, portakal: { skin: '#ff8a14', dark: '#d96400', flesh: '#ffb84a', seed: '#fff0c8' },
  karpuz: { skin: '#239a45', dark: '#12632b', flesh: '#ff4a5e', seed: '#231318' }, limon: { skin: '#ffdc26', dark: '#dba900', flesh: '#fff29a', seed: '#d9b43a' }, erik: { skin: '#7a35c8', dark: '#4f1b90', flesh: '#ffc56b', seed: '#7a4620' },
};
const BALLOON = ['#ff3d5a', '#1e7bff', '#1fc24a', '#ff8a14', '#b14bff'];

// Şekiller 200x200'lük alana, merkez 100,100 ve yarıçap 80 olacak biçimde çizilir.
const cache = {};
export const SPRITES = {};
export function sprite(name) {
  if (cache[name]) return cache[name];
  const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d'); x.lineWidth = 7; x.strokeStyle = INK; x.lineJoin = x.lineCap = 'round';
  const circ = (X, Y, r) => { x.beginPath(); x.arc(X, Y, r, 0, TAU); }, shine = (X, Y, rx, ry) => { x.fillStyle = '#ffffffa0'; x.beginPath(); x.ellipse(X, Y, rx, ry, -.6, 0, TAU); x.fill(); };
  if (SPRITES[name]) SPRITES[name](x, circ, shine);
  else if (name.startsWith('iç-')) {
    const f = FRUIT[name.slice(3)]; circ(100, 100, 78); x.fillStyle = f.skin; x.fill(); x.stroke(); circ(100, 100, 66); x.fillStyle = '#fffbe8'; x.fill(); circ(100, 100, 60); x.fillStyle = f.flesh; x.fill();
    x.fillStyle = f.seed; for (let i = 0; i < 8; i++) { x.save(); x.translate(100, 100); x.rotate(i / 8 * TAU + .2); x.beginPath(); x.ellipse(0, -34, 4, 8, 0, 0, TAU); x.fill(); x.restore(); }
  } else if (FRUIT[name]) {
    const f = FRUIT[name], g = x.createRadialGradient(75, 70, 10, 100, 100, 85); g.addColorStop(0, f.skin); g.addColorStop(.6, f.skin); g.addColorStop(1, f.dark); x.fillStyle = g; x.beginPath();
    if (name === 'elma') { x.moveTo(100, 48); x.bezierCurveTo(140, 20, 185, 50, 176, 105); x.bezierCurveTo(168, 160, 130, 188, 100, 172); x.bezierCurveTo(70, 188, 32, 160, 24, 105); x.bezierCurveTo(15, 50, 60, 20, 100, 48); }
    else if (name === 'limon') { x.moveTo(14, 100); x.bezierCurveTo(40, 88, 50, 40, 100, 40); x.bezierCurveTo(150, 40, 160, 88, 186, 100); x.bezierCurveTo(160, 112, 150, 160, 100, 160); x.bezierCurveTo(50, 160, 40, 112, 14, 100); }
    else x.arc(100, 100, 78, 0, TAU);
    x.fill();
    if (name === 'karpuz') { x.save(); x.clip(); x.strokeStyle = f.dark; x.lineWidth = 12; for (const k of [-60, -30, 0, 30, 60]) { x.beginPath(); x.moveTo(100, 20); x.quadraticCurveTo(100 + k * 1.8, 100, 100, 180); x.stroke(); } x.restore(); x.lineWidth = 7; x.strokeStyle = INK; x.beginPath(); x.arc(100, 100, 78, 0, TAU); }
    x.stroke(); shine(68, 72, 20, 11);
    if (name === 'elma' || name === 'erik' || name === 'portakal') { const y = name === 'elma' ? 48 : 24; x.beginPath(); x.moveTo(100, y); x.quadraticCurveTo(102, y - 20, 112, y - 28 + (y < 30 ? 8 : 0)); x.stroke(); x.fillStyle = '#35b34a'; x.beginPath(); x.moveTo(106, y - 8); x.quadraticCurveTo(132, y - 34 + (y < 30 ? 14 : 0), 150, y - 12); x.quadraticCurveTo(126, y + 6, 106, y - 8); x.fill(); x.lineWidth = 5; x.stroke(); }
  } else if (name === 'bomba') {
    circ(96, 112, 66); x.fillStyle = '#2b2838'; x.fill(); x.strokeStyle = '#fff'; x.stroke(); shine(72, 88, 18, 10); x.fillStyle = '#55506a'; x.fillRect(118, 42, 32, 22); x.strokeRect(118, 42, 32, 22);
    x.strokeStyle = '#d8b26a'; x.beginPath(); x.moveTo(136, 42); x.quadraticCurveTo(142, 14, 166, 24); x.stroke(); x.fillStyle = '#ff5a1e'; circ(168, 26, 15); x.fill(); x.fillStyle = '#ffe14a'; circ(168, 26, 8); x.fill();
    x.strokeStyle = '#ff3d5a'; x.lineWidth = 13; x.beginPath(); x.moveTo(74, 92); x.lineTo(118, 134); x.moveTo(118, 92); x.lineTo(74, 134); x.stroke();
  } else if (name === 'yıldız') {
    x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 40 : 84, a = i / 10 * TAU - Math.PI / 2; x.lineTo(100 + Math.cos(a) * r, 104 + Math.sin(a) * r); } x.closePath(); x.fillStyle = '#ffcb2e'; x.fill(); x.stroke(); shine(82, 84, 12, 7);
  } else if (name.startsWith('balon')) {
    const k = +name[5], col = k === 9 ? '#ffcb2e' : BALLOON[k]; x.lineWidth = 4; x.beginPath(); x.moveTo(100, 168); x.quadraticCurveTo(86, 182, 104, 198); x.stroke();
    x.strokeStyle = INK; x.lineWidth = 6; x.fillStyle = col; x.beginPath(); x.moveTo(100, 156); x.lineTo(88, 172); x.lineTo(112, 172); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.ellipse(100, 86, 66, 76, 0, 0, TAU); x.fill(); x.stroke(); shine(76, 54, 20, 11);
    if (k === 9) { x.fillStyle = '#fff'; x.font = '700 58px Rubik,system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 9; x.strokeText('+5', 100, 92); x.fillText('+5', 100, 92); }
  } else if (name === 'top') {
    circ(100, 100, 80); x.save(); x.clip(); ['#ff3d5a', '#fff', '#1e7bff', '#fff', '#ffcb2e', '#fff'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.moveTo(84, 80); x.arc(84, 80, 160, i / 6 * TAU, (i + 1) / 6 * TAU); x.fill(); }); x.restore(); circ(100, 100, 80); x.stroke(); circ(84, 80, 13); x.fillStyle = '#fff'; x.fill(); x.stroke(); shine(62, 56, 16, 8);
  } else if (name === 'tel') {
    x.strokeStyle = '#7a3cff'; x.lineWidth = 9; for (const [a, b, d] of [[60, 40, '#7a3cff'], [104, 96, '#00a6c8'], [140, 160, '#ff3d5a']]) { x.strokeStyle = d; x.beginPath(); x.moveTo(22, a); x.quadraticCurveTo(100, (a + b) / 2 + 22, 178, b); x.stroke(); x.fillStyle = '#fff'; for (const [X, Y] of [[22, a], [178, b]]) { circ(X, Y, 10); x.fill(); x.stroke(); } }
  }
  return cache[name] = c;
}

// Oyun içindeki resimler beyaz kenarlı ve gölgelidir; karışık kamera görüntüsünün önünde seçilsinler diye.
const stickers = {};
export function sticker(name) {
  if (stickers[name]) return stickers[name];
  const s = sprite(name), c = document.createElement('canvas'), white = document.createElement('canvas'); c.width = c.height = white.width = white.height = 240; const x = c.getContext('2d'), w = white.getContext('2d');
  for (let i = 0; i < 24; i++) w.drawImage(s, 20 + Math.cos(i / 24 * TAU) * 7, 20 + Math.sin(i / 24 * TAU) * 7); w.globalCompositeOperation = 'source-in'; w.fillStyle = '#fff'; w.fillRect(0, 0, 240, 240);
  x.shadowColor = '#0d0a1690'; x.shadowBlur = 10; x.shadowOffsetY = 6; x.drawImage(white, 0, 0); x.shadowColor = 'transparent'; x.drawImage(s, 20, 20); return stickers[name] = c;
}

export class Game {
  constructor(id, W, H, sound) {
    this.def = GAMES.find(g => g.id === id); this.id = id; this.W = W; this.H = H; this.U = Math.min(W, H); this.sound = sound; this.key = 'rekor-' + id;
    this.items = []; this.bits = []; this.pops = []; this.trails = []; this.score = 0; this.lives = this.def.lives || 0; this.left = this.def.time || 0; this.t = 0; this.wait = this.def.free ? 0 : 3.2; this.clock = 0; this.next = 0; this.over = false; this.combo = 0; this.lastHit = -9; this.shake = 0; this.prev = new Map(); this.beep = 4; this.ids = new WeakMap(); this.nextId = 0;
    this.away = 0; this.met = false; this.ask = ''; this.series = 0; this.bestSeries = 0; this.lastGood = -9; this.level = 1; this.flash = 0; this.ending = 0; this.endAt = 0;
    this.best = Game.best(id);
  }
  static best(id) { try { return +localStorage.getItem('rekor-' + id) || 0; } catch { return 0; } }
  say(name, v) { try { this.sound?.fx(name, v); } catch (e) { console.warn(e); } }
  gain(n, x, y) { this.score = Math.max(0, this.score + n); this.pops.push({ t: (n > 0 ? '+' : '') + n, x, y, age: 0, c: n > 0 ? '#ffcb2e' : '#ff5a6e' }); }
  burst(x, y, c, n = 16, p = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = this.U * rnd(.15, .8) * p; this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - this.U * .2, r: this.U * rnd(.004, .013), c, age: 0, life: rnd(.4, .9) }); } if (this.bits.length > 260) this.bits.splice(0, this.bits.length - 260); }
  hurt(x, y) { this.shake = .4; this.burst(x, y, '#ff6a2a', 34, 1.4); this.say('boom'); }
  // later: son can giderken sonucun görülebilmesi için oyunun bitişini geciktirir (saniye).
  lose(later = 0) { this.flash = 1; this.series = 0; if (--this.lives > 0) { if (this.id !== 'slice') this.say('miss'); } else if (later) { this.ending = later; this.say('miss'); } else this.finish(); }
  // Peş peşe isabet: iki saniye boş geçerse seri biter, her beşincisi 3 puan ekler. Döndürdüğü sayı ses perdesidir.
  streak(x, y) {
    this.series = this.clock - this.lastGood < 2 ? this.series + 1 : 1; this.lastGood = this.clock; this.bestSeries = Math.max(this.bestSeries, this.series);
    if (this.series % 5 === 0) { this.score += 3; this.pops.push({ t: `${this.series} seri! +3`, x, y: y - this.U * .1, age: 0, c: '#7dff9b' }); this.burst(x, y, '#7dff9b', 20, 1.2); this.say('level'); }
    return 1 + Math.min(10, this.series) * .04;
  }
  // Oyun el görünmeden başlamaz; oyuncu ellerini indirirse bekler. false "oyunu ilerletme" demektir.
  ready(dt, n) {
    if (this.over || this.demo || this.def.free) return true;
    this.away = n ? 0 : this.away + dt; this.met ||= n > 0;
    if (!this.met) { this.ask = 'Elini kameraya göster'; return false; }
    if (this.away > 1.5) { this.ask = 'Elini göster, oyun seni bekliyor'; return false; }
    if (this.ask) { this.ask = ''; if (this.t > 0) this.hold(1); }
    return true;
  }
  // Duran oyuna dönerken kısa geri sayım.
  hold(s = 3) { if (this.over || this.def.free || !this.t) return; this.wait = Math.max(this.wait, s); this.beep = Math.ceil(this.wait) + 1; }
  finish() { if (this.over) return; this.over = true; this.endAt = this.clock; this.record = this.score > this.best; if (this.record) { this.best = this.score; try { localStorage.setItem(this.key, this.score); } catch { /* rekor bu cihazda saklanamıyor */ } } this.say(this.record ? 'cheer' : 'end'); if (this.record) this.party = 6; }

  update(dt, tracks) {
    const { U, W, H } = this;
    // Her elin önceki karedeki yeri: hızlı hareketler iki kare arasında da sayılır.
    const hands = tracks.map(t => { const c = { x: (t.l[0].x + t.l[9].x * 2) / 3, y: (t.l[0].y + t.l[9].y * 2) / 3 }, o = this.prev.get(t), h = { l: t.l, hs: t.hs, c, p: o?.l || t.l, pc: o?.c || c, id: this.ids.get(t) ?? this.ids.set(t, this.nextId++).get(t), fresh: !o }; return [t, h]; });
    this.tips = this.def.tips ? hands.flatMap(([, h]) => TIPS.map(k => ({ ...h.l[k], r: h.hs * .1 }))) : []; this.prev = new Map(hands.map(([t, h]) => [t, { l: h.l.map(p => ({ ...p })), c: h.c }])); const hs = hands.map(h => h[1]);
    this.clock += dt; this.shake = Math.max(0, this.shake - dt); this.flash = Math.max(0, this.flash - dt * 2.5);
    if (this.party > 0 && this.clock > this.endAt + (6 - this.party) * .3) { this.party--; this.confetti(); }
    for (const a of [this.bits, this.pops]) for (let i = a.length - 1; i >= 0; i--) { const b = a[i]; b.age += dt; if (b.age > (b.life || .9)) a.splice(i, 1); else if (b.vx !== undefined) { b.vy += U * 1.6 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a = (b.a || 0) + (b.spin || 0) * dt; } }
    if (this.def.body ? !this.fit(dt) : !this.ready(dt, hs.length)) return;
    if (this.wait > 0) { this.wait -= dt; const n = Math.ceil(this.wait); if (n < this.beep && n >= 0) { this.beep = n; this.say(n ? 'tick' : 'go'); } return; }
    if (this.over) return; if (this.ending > 0 && (this.ending -= dt) <= 0) { this.finish(); return; }
    this.t += dt; if (this.def.time) { const s = Math.ceil(this.left); this.left -= dt; if (this.left <= 0) { this.left = 0; this.finish(); return; } if (this.left < 5 && Math.ceil(this.left) < s) this.say('tick'); }
    if (LEVELS.has(this.id) && !this.demo) { const n = Math.min(5, 1 + (this.t / 15 | 0)); if (n > this.level) { this.level = n; this.banner = { t: 'Seviye ' + n, at: this.clock }; this.say('level'); } }
    this[this.id](dt, hs); this.items = this.items.filter(i => !i.dead);
  }
  confetti() { const { U, W, H } = this, x = rnd(W * .15, W * .85), y = rnd(H * .12, H * .4); for (let i = 0; i < 34; i++) { const a = Math.random() * TAU, v = U * rnd(.2, .9); this.bits.push({ paper: true, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - U * .3, r: U * rnd(.008, .016), c: pickOne(['#ff3d5a', '#1e7bff', '#ffcb2e', '#1fc24a', '#b14bff']), a: rnd(0, 6), spin: rnd(-9, 9), age: 0, life: rnd(1.2, 2.2) }); } }
  touches(h, it) { return h.l.some(p => Math.hypot(p.x - it.x, p.y - it.y) < it.r + h.hs * .1) || Math.hypot(h.c.x - it.x, h.c.y - it.y) < it.r + h.hs * .45 || segD(it, h.pc, h.c) < it.r + h.hs * .3; }

  catch(dt, hands) {
    const { U, W, H } = this, hard = 1 + this.t / 45; this.next -= dt;
    if (this.next <= 0) { this.next = rnd(.45, .85) / hard * Math.min(1, 1.2 * U / W + .3); const q = Math.random(), kind = q < .2 ? 'bomba' : q < .28 ? 'yıldız' : pickOne(Object.keys(FRUIT)), r = U * .07; this.items.push({ kind, r, x: rnd(r * 1.5, W - r * 1.5), y: -r, vy: U * rnd(.32, .5) * hard, a: rnd(-.5, .5), spin: rnd(-2, 2) }); }
    for (const i of this.items) {
      i.y += i.vy * dt; i.a += i.spin * dt; if (i.y > H + i.r) { i.dead = true; continue; }
      if (!hands.some(h => this.touches(h, i))) continue; i.dead = true;
      if (i.kind === 'bomba') { this.gain(-5, i.x, i.y); this.series = 0; this.flash = 1; this.hurt(i.x, i.y); } else { const star = i.kind === 'yıldız'; this.gain(star ? 5 : 1, i.x, i.y); this.burst(i.x, i.y, star ? '#ffcb2e' : FRUIT[i.kind].skin, star ? 26 : 12); const k = this.streak(i.x, i.y); this.say(star ? 'star' : 'catch', k); }
    }
  }
  pop(dt, hands) {
    const { U, W, H } = this, hard = 1 + this.t / 50; this.next -= dt;
    if (this.next <= 0) { this.next = rnd(.3, .65) / hard * Math.min(1, 1.2 * U / W + .3); const gold = Math.random() < .1, k = Math.random() * BALLOON.length | 0, r = U * (gold ? .07 : rnd(.08, .115)); this.items.push({ kind: 'balon' + (gold ? 9 : k), gold, col: gold ? '#ffcb2e' : BALLOON[k], r, x: rnd(r, W - r), y: H + r, vy: U * rnd(.24, .4) * hard * (gold ? 1.5 : 1), w: rnd(0, TAU), a: 0 }); }
    for (const i of this.items) {
      i.w += dt * 2; i.y -= i.vy * dt; i.x += Math.sin(i.w) * U * .06 * dt; i.a = Math.sin(i.w) * .12; if (i.y < -i.r * 1.4) { i.dead = true; continue; }
      const c = { x: i.x, y: i.y - i.r * .14 }; if (!hands.some(h => TIPS.some(k => segD(c, h.p[k], h.l[k]) < i.r * .85))) continue;
      i.dead = true; this.gain(i.gold ? 5 : 1, i.x, i.y); this.burst(i.x, i.y, i.col, 22); this.streak(i.x, i.y); this.say('pop', i.gold ? 1.5 : 1.15 - i.r / U * 2);
    }
  }
  slice(dt, hands) {
    const { U, W, H } = this, hard = 1 + Math.min(1, this.t / 70), G = U * .95; this.next -= dt;
    if (this.next <= 0) {
      this.next = rnd(1.3, 2.1) / hard;
      for (let n = 1 + (Math.random() * Math.min(3, 1 + this.t / 15) | 0); n--;) { const kind = this.t > 6 && Math.random() < .16 ? 'bomba' : pickOne(Object.keys(FRUIT)), r = U * .085, x = rnd(W * .15, W * .85); this.items.push({ kind, r, x, y: H + r, vx: (W / 2 - x) * rnd(.1, .4), vy: -Math.sqrt(2 * G * H * rnd(.6, .88)), a: rnd(0, 6), spin: rnd(-3, 3) }); }
    }
    for (const h of hands) { const a = h.p[8], b = h.l[8], v = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(dt, .001); h.fast = v > U * .9; if (h.fast) this.trails.push({ a: { ...a }, b: { ...b }, age: 0 }); }
    for (const i of this.items) {
      i.vy += G * dt; i.x += i.vx * dt; i.y += i.vy * dt; i.a += i.spin * dt;
      if (i.y > H + i.r && i.vy > 0) { i.dead = true; if (i.kind !== 'bomba') { this.pops.push({ t: 'Kaçtı', x: clamp(i.x, U * .1, W - U * .1), y: H - U * .06, age: 0, c: '#ff5a6e' }); this.say('miss'); this.lose(); if (this.over) return; } continue; }
      const h = hands.find(h => h.fast && segD(i, h.p[8], h.l[8]) < i.r); if (!h) continue; i.dead = true;
      if (i.kind === 'bomba') { this.hurt(i.x, i.y); this.lose(); if (this.over) return; continue; }
      const ang = Math.atan2(h.l[8].y - h.p[8].y, h.l[8].x - h.p[8].x), nx = -Math.sin(ang), ny = Math.cos(ang);
      for (const s of [1, -1]) this.bits.push({ half: s, kind: i.kind, r: i.r, cut: ang, x: i.x, y: i.y, vx: i.vx + nx * s * U * .25, vy: i.vy * .4 + ny * s * U * .25, a: 0, spin: s * 2.5, age: 0, life: 1.4 });
      this.combo = this.t - this.lastHit < .45 ? this.combo + 1 : 1; this.lastHit = this.t; this.bestSeries = Math.max(this.bestSeries, this.combo); this.gain(this.combo > 1 ? 2 : 1, i.x, i.y); if (this.combo === 3) this.pops.push({ t: 'Seri!', x: i.x, y: i.y - U * .1, age: 0, c: '#fff' });
      this.burst(i.x, i.y, FRUIT[i.kind].flesh, 16); this.say('slice');
    }
  }
  ball(dt, hands) {
    const { U, W, H } = this, G = U * (.75 + Math.min(.7, this.score * .02)); let b = this.items[0];
    if (!b) { this.next -= dt; if (this.next > 0) return; b = { kind: 'top', r: U * .1, x: W / 2, y: U * .12, vx: rnd(-.15, .15) * U, vy: 0, a: 0, cool: 0 }; this.items.push(b); this.next = .9; }
    const n = Math.ceil(dt / .016), d = dt / n; b.cool -= dt;
    for (let k = 0; k < n; k++) {
      b.vy += G * d; b.x += b.vx * d; b.y += b.vy * d; b.a += b.vx / b.r * d * .6;
      if (b.x < b.r && b.vx < 0 || b.x > W - b.r && b.vx > 0) b.vx *= -.85; if (b.y < b.r && b.vy < 0) b.vy *= -.6;
      if (b.cool > 0) continue;
      // Topun görünen kenarı elin herhangi bir noktasına değince seker; en derin temas geçerlidir.
      const f = (k + 1) / n; let hit = null;
      for (const h of hands) h.l.forEach((p, i) => {
        const o = h.p[i], x = o.x + (p.x - o.x) * f, y = o.y + (p.y - o.y) * f, D = Math.hypot(b.x - x, b.y - y) || 1, R = b.r + h.hs * (TIPS.includes(i) ? .1 : .07), deep = R - D;
        if (deep > 0 && (!hit || deep > hit.deep)) hit = { deep, x, y, R, nx: (b.x - x) / D, ny: (b.y - y) / D, vx: (p.x - o.x) / Math.max(dt, .001), vy: (p.y - o.y) / Math.max(dt, .001) };
      });
      if (!hit || (b.vx - hit.vx) * hit.nx + (b.vy - hit.vy) * hit.ny >= 0) continue;   // top zaten uzaklaşıyor
      const { nx, ny } = hit, under = ny < .35;                                             // yandan ve alttan dokunuş yukarı atar
      b.vx = clamp(b.vx * .4 + nx * U * .55 + hit.vx * .15, -U * .8, U * .8); b.vy = under ? -clamp(U * .85 + Math.max(0, -hit.vy) * .35, U * .85, U * 1.35) : U * .3;
      b.x = hit.x + nx * hit.R; b.y = hit.y + ny * hit.R; b.cool = .2; this.burst(hit.x, hit.y, '#ffcb2e', 10, .6); if (under) this.gain(1, b.x, b.y - b.r); this.say('bounce');
    }
    if (b.y > H + b.r) { b.dead = true; this.next = 1; this.lose(); }
  }

  draw(x, dt) {
    const { U, W, H } = this; x.save(); if (this.shake > 0) x.translate(rnd(-1, 1) * U * .02 * this.shake * 2.5, rnd(-1, 1) * U * .02 * this.shake * 2.5);
    const put = (name, X, Y, r, a) => { x.save(); x.translate(X, Y); x.rotate(a || 0); const s = r / 80 * 240; x.drawImage(sticker(name), -s / 2, -s / 2, s, s); x.restore(); };
    this[this.id + 'Draw']?.(x, dt);
    for (const p of this.tips || []) { x.fillStyle = '#ffcb2e'; x.strokeStyle = '#fff'; x.lineWidth = U * .006; x.beginPath(); x.arc(p.x, p.y, Math.max(p.r, U * .012), 0, TAU); x.fill(); x.stroke(); }
    for (const i of this.items) put(i.kind, i.x, i.y, i.r, i.a);
    const bits = () => {
      for (const b of this.bits) {
        if (b.ball) { put('futbol', b.x, b.y, b.r, b.a); }
        else if (b.half) { x.save(); x.globalAlpha = Math.min(1, (b.life - b.age) * 3); x.translate(b.x, b.y); x.rotate(b.cut + b.a); x.beginPath(); x.rect(-b.r * 1.5, b.half > 0 ? 0 : -b.r * 1.5, b.r * 3, b.r * 1.5); x.clip(); const s = b.r / 80 * 200; x.drawImage(sprite('iç-' + b.kind), -s / 2, -s / 2, s, s); x.restore(); }
        else if (b.paper) { x.save(); x.globalAlpha = Math.min(1, (b.life - b.age) * 2); x.translate(b.x, b.y); x.rotate(b.a); x.scale(1, Math.cos(b.a * 1.7)); x.fillStyle = b.c; x.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); x.restore(); }
        else { x.globalAlpha = 1 - b.age / b.life; x.fillStyle = b.c; x.beginPath(); x.arc(b.x, b.y, b.r, 0, TAU); x.fill(); }
      }
      x.globalAlpha = 1;
    };
    if (!this.over) bits();
    x.globalAlpha = 1; x.lineCap = 'round';
    this.trails = this.trails.filter(t => (t.age += dt) < .22); for (const t of this.trails) { const f = 1 - t.age / .22; for (const [c, w] of [['#4fe3ff', .034], ['#ffffff', .014]]) { x.globalAlpha = f * (w > .02 ? .5 : 1); x.strokeStyle = c; x.lineWidth = U * w * f; x.beginPath(); x.moveTo(t.a.x, t.a.y); x.lineTo(t.b.x, t.b.y); x.stroke(); } } x.globalAlpha = 1;
    const text = (t, X, Y, size, c = '#fff', al = 'center') => { x.font = `700 ${size}px Rubik,system-ui,sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * .2; x.strokeStyle = INK; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); };
    for (const p of this.pops) { x.globalAlpha = 1 - p.age / .9; text(p.t, p.x, p.y - p.age * U * .14, U * .07, p.c); } x.globalAlpha = 1;
    if (this.flash > .02) { const e = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.hypot(W, H) * .55); e.addColorStop(0, '#ff1e3c00'); e.addColorStop(1, '#ff1e3cc0'); x.globalAlpha = this.flash; x.fillStyle = e; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    if (this.demo) { x.restore(); return; }   // tanıtım: puan ve süre çizilmez
    if (this.def.free) { if (this.clock < 4) { x.globalAlpha = Math.min(1, 4 - this.clock); text(this.def.how, W / 2, H * .1 + U * .06, Math.min(U * .045, W / this.def.how.length * 1.65)); } x.restore(); return; }
    const intro = this.wait > 0 && !this.ask, result = this.over && !this.demo;
    if (intro || this.ask || result) { x.fillStyle = result ? '#0d0a16b8' : '#0d0a1670'; x.fillRect(-U * .1, -U * .1, W + U * .2, H + U * .2); }
    if (result) { this.result(x, text); bits(); x.restore(); return; }
    text(this.score, U * .05, U * .075, U * .11, '#ffcb2e', 'left');
    if (this.def.time) { const w = U * .3, y = U * (H > W ? .175 : .145); x.fillStyle = INK; x.beginPath(); x.roundRect(U * .045, y, w, U * .026, U * .013); x.fill(); x.fillStyle = this.left < 10 ? '#ff3d5a' : '#fff'; const f = this.left / this.def.time; if (f > .01) { x.beginPath(); x.roundRect(U * .05, y + U * .005, (w - U * .01) * f, U * .016, U * .008); x.fill(); } text(Math.ceil(this.left), U * .045 + w + U * .02, y + U * .014, U * .042, '#fff', 'left'); }
    else for (let i = 0; i < this.def.lives; i++) { x.globalAlpha = i < this.lives ? 1 : .25; heart(x, U * (.072 + i * .062), U * (H > W ? .185 : .16), U * .025); } x.globalAlpha = 1;
    if (this.def.time && this.left <= 5 && this.left > 0 && !intro && !this.ask) { const n = Math.ceil(this.left), f = n - this.left; x.globalAlpha = .75 * (1 - f); text(n, W / 2, H * .3, U * (.2 + .08 * f), '#ff5a6e'); x.globalAlpha = 1; }
    const age = this.banner ? this.clock - this.banner.at : 9; if (age < 1.4) { x.globalAlpha = Math.min(1, (1.4 - age) * 3); text(this.banner.t, W / 2, H * .2, U * .1 * Math.min(1, .5 + age * 4), '#7dff9b'); x.globalAlpha = 1; }
    if (this.ask) this.def.body ? this.bodyAsk(x) : this.handAsk(x, text);
    else if (intro) {
      const n = Math.ceil(this.wait), f = n - this.wait; if (!this.t) { put(this.def.icon, W / 2, H * .3 - U * .16, U * .075); text(this.def.name, W / 2, H * .3, U * .09); text(this.def.how, W / 2, H * .3 + U * .08, Math.min(U * .042, W / this.def.how.length * 1.65)); }
      if (n <= 3) text(n, W / 2, H * .3 + U * .29, U * .26 * (1.25 - .25 * Math.min(1, f * 4)), '#ffcb2e');
    }
    x.restore();
  }
  handAsk(x, text) {
    const { U, W, H } = this, s = U * .3, a = Math.sin(this.clock * 3) * .18, h = handAt('open', W / 2 - Math.sin(a) * s * .5, H * .62, s, a); x.save(); x.beginPath(); x.rect(0, 0, W, H * .62 + s * .25); x.clip(); drawHand(x, h, s, a); x.restore();
    text(this.ask, W / 2, H * .62 + s * .25 + U * .08, Math.min(U * .075, W / this.ask.length * 1.6), '#ffcb2e');
  }
  result(x, text) {
    const { U, W, H } = this, e = this.clock - this.endAt, y = H * .5 - U * .3, S = STARS[this.id], n = S.filter(v => this.score >= v).length;
    text(this.record ? 'Yeni rekor!' : 'Oyun bitti', W / 2, y, U * .085, this.record ? '#7dff9b' : '#fff');
    for (let i = 0; i < 3; i++) { const k = clamp((e - .25 - i * .25) * 4, 0, 1), r = U * (i === 1 ? .068 : .055), X = W / 2 + (i - 1) * U * .155, Y = y + U * (i === 1 ? .125 : .14); star(x, X, Y, r, '#ffffff30'); if (i < n && k > 0) star(x, X, Y, r * (1 + .5 * Math.sin(k * Math.PI)) * k, '#ffcb2e'); }
    text(Math.round(this.score * clamp(e / .8, 0, 1)), W / 2, y + U * .315, U * .2, '#ffcb2e');
    const next = S[n], lines = [n < 3 ? `${next - this.score} puan daha: ${n + 1} yıldız` : 'Üç yıldızın üçü de senin', [this.record || !this.best ? '' : 'Rekorun ' + this.best, this.bestSeries > 2 ? 'En uzun seri ' + this.bestSeries : ''].filter(Boolean).join('  ·  ')];
    lines.forEach((t, i) => t && text(t, W / 2, y + U * (.45 + i * .06), U * .042));
  }
}
function star(x, X, Y, r, c) { x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = r * .16; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .48 : r, a = i / 10 * TAU - Math.PI / 2; x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.closePath(); x.stroke(); x.fill(); }
function heart(x, X, Y, r) { x.fillStyle = '#ff3d5a'; x.strokeStyle = INK; x.lineWidth = r * .3; x.beginPath(); x.moveTo(X, Y + r); x.bezierCurveTo(X - r * 1.9, Y - r * .3, X - r * .8, Y - r * 1.5, X, Y - r * .45); x.bezierCurveTo(X + r * .8, Y - r * 1.5, X + r * 1.9, Y - r * .3, X, Y + r); x.stroke(); x.fill(); }
