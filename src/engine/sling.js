// Robot sapanı: havadaki sapanın lastiği elle tutulup çekilir, bırakınca top robot uçar ve kulelerdeki uyuyan yıldızları uyandırır.
// Kamerada çimdik ya da yumruk tutar, parmaklar açılınca fırlatır. Dokunarak sürüklenir; klavyede oklar nişan alır, Enter atar.
// Sahnenin ölçüsü ekrandan bağımsızdır: 13 birim genişlik, yer y = 0, yukarısı eksi.
import { closed, grip } from './carry.js';
import { GAMES, Game, SPRITES, sprite } from './games.js';
import { World, box, disc } from './physics.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), STEP = 1 / 120, WIDE = 13;
export const REST = { x: 4.4, y: -2.15 }, PULL = 1.9, FAST = 13.5, R = .36;
// Sapan soldan uzakta durur: geri çekilen el ekrandan ve kameradan taşmasın.
// Robotlar: n düz uçar, u havada üçe bölünür, r havada hızlanır.
const BOTS = { n: { art: 'topbot1', c: '#19c3c9' }, u: { art: 'topbot2', c: '#9a4bf2' }, r: { art: 'topbot3', c: '#ff7a1c' } };
const PAINT = ['#ff4d6a', '#2f86ff', '#ffc21f', '#2bbf62', '#a259ff', '#ff8a2a'];

// ---- bölümler. Kutu: [orta x, alt, en, boy]; yıldız: [x, alt]. Alt, yerden yüksekliktir.
const cube = (x, y, s = .8) => [x, y, s, s], gate = (x, y, span = 1.5, h = 1.2) => [[x - span / 2, y, .36, h], [x + span / 2, y, .36, h], [x, y + h, span + .7, .3]];
export const LEVELS = [
  { bots: 'nnn', blocks: [cube(8.4, 0, 1.1)], stars: [[8.4, 1.1]] },
  { bots: 'nnn', blocks: gate(9, 0), stars: [[9, 0], [9, 1.5]] },
  { bots: 'nnu', blocks: [cube(7.8, 0), cube(7.8, .8), ...gate(10.4, 0)], stars: [[7.8, 1.6], [10.4, 0]] },
  { bots: 'nun', blocks: [...gate(9.6, 0, 1.7), ...gate(9.6, 1.5, 1.3, 1)], stars: [[9.6, 0], [9.6, 1.5], [9.6, 2.8]] },
  { bots: 'nrn', blocks: [cube(9, 0), cube(9.85, 0), cube(10.7, 0), cube(9.43, .8), cube(10.28, .8), cube(9.85, 1.6)], stars: [[7.4, 0], [9.85, 2.4]] },
  { bots: 'nurn', blocks: [...gate(8.1, 0), ...gate(10.9, 0, 1.5, 1.8)], stars: [[8.1, 0], [10.9, 0], [10.9, 2.1]] },
  { bots: 'nrun', blocks: [...gate(10, 0, 1.8), ...gate(10, 1.5, 1.5), ...gate(10, 3, 1.2, .9)], stars: [[10, 0], [10, 1.5], [10, 3]] },
  { bots: 'nurnn', blocks: [...[0, .8, 1.6].flatMap(y => [cube(8, y), cube(11, y)]), [9.5, 2.4, 3.9, .3]], stars: [[9.5, 0], [8.6, 2.7], [10.6, 2.7]] },
  { bots: 'nrnu', blocks: [[7.3, 0, .7, 2.4], ...gate(9.6, 0), cube(11.9, 0)], stars: [[7.3, 2.4], [9.6, 0], [11.9, .8]] },
  { bots: 'nurnr', blocks: [[8, 0, .36, 1.2], [9.6, 0, .36, 1.2], [11.2, 0, .36, 1.2], [8.7, 1.2, 1.78, .3], [10.5, 1.2, 1.78, .3], ...gate(9.7, 1.5, 1.4, 1)], stars: [[8.8, 0], [10.4, 0], [9.7, 1.5], [9.7, 2.8]] },
  { bots: 'nrn', blocks: [[7.3, 0, .34, 2], [8.4, 0, .34, 2], [9.5, 0, .34, 2], [10.6, 0, .34, 2], cube(12, 0)], stars: [[12, .8], [7.85, 0]] },
  { bots: 'nurunru', blocks: [...gate(8, 0, 1.4, 1), ...gate(11.3, 0, 1.4, 1), ...gate(8, 1.3, 1.1, .9), ...gate(11.3, 1.3, 1.1, .9), cube(9.65, 0, .9), cube(9.65, .9, .9)], stars: [[8, 0], [11.3, 0], [8, 1.3], [11.3, 1.3]] },
];
const PLAN = { kolay: [0, 1, 2, 3, 4, 5, 6, 7], usta: [4, 5, 6, 7, 8, 9, 10, 11] };
// Bütün yıldızlar bir yıldız eder; ikinci ve üçüncü yıldız artan robotlarla gelir.
const goals = id => { const n = PLAN[id].reduce((s, k) => s + LEVELS[k].stars.length, 0) * 10; return [n * .6 | 0, n + 20, n + 50]; };
GAMES.push({ id: 'sling', icon: 'sapan', art: [...Object.values(BOTS).map(b => b.art), 'robot-sevinc', 'robot-uzgun'], front: true, modes: [{ id: 'kolay', stars: goals('kolay') }, { id: 'usta', def: { lives: 3 }, stars: goals('usta') }] });
SPRITES.push('sapan');

export function build(k) {
  const w = new World(), L = LEVELS[k]; w.add(box(6, 5, 60, 10, { im: 0, ii: 0, type: 'yer' }));
  L.blocks.forEach(([x, y, a, b], i) => w.add(box(x, -y - b / 2, a, b, { type: 'kutu', fr: .75, density: 1.3, c: PAINT[(i + k) % PAINT.length] }))); L.stars.forEach(([x, y]) => w.add(disc(x, -y - .36, .36, { type: 'yıldız', density: .5, damp: 5 }))); w.asleep = true; return w;
}
const limit = p => { const l = Math.hypot(p.x, p.y), k = l > PULL ? PULL / l : 1; return { x: p.x * k, y: Math.min(p.y * k, -REST.y - R - .05) }; };
export const speedOf = p => ({ vx: -p.x / PULL * FAST, vy: -p.y / PULL * FAST });
export const shoot = (w, p, kind) => w.add(disc(REST.x + p.x, REST.y + p.y, R, { type: 'robot', kind, free: true, density: 1.5, damp: 1.5, age: 0, hit: 0, ...speedOf(p) }));
// Havadaki güç: u üçe bölünür, r atılır. Robot bir yere çarptıysa artık çalışmaz.
export function power(w, b) {
  if (b.used || b.hit || b.kind === 'n') return []; b.used = true; const v = Math.hypot(b.vx, b.vy) || 1;
  if (b.kind === 'r') { const k = Math.min(20, v * 1.4 + 6) / v; b.vx *= k; b.vy *= k; return []; }
  return [-.22, .22].map(a => w.add(disc(b.x, b.y, R * .8, { type: 'robot', kind: 'u', free: true, used: true, density: 1.5, damp: 1.5, age: 0, hit: 0, vx: b.vx * Math.cos(a) - b.vy * Math.sin(a), vy: b.vx * Math.sin(a) + b.vy * Math.cos(a) })));
}
// Sahneyi bir adım yürütür. Döndürdüğü: uyanan yıldızlar, çarpmalar ve kaybolan robotlar.
export function advance(w, dt) {
  w.hits = []; w.step(dt); const woke = new Set(), gone = [];
  for (const h of w.hits) for (const [a, b] of [[h.a, h.b], [h.b, h.a]]) { if (a.type === 'robot') a.hit ||= .001; if (a.type === 'yıldız' && (b.type === 'robot' || h.speed > 3.2)) woke.add(a); }
  for (const b of w.bodies) { if (b.type === 'yıldız' && (b.x < -1 || b.x > 15)) woke.add(b); if (b.type !== 'robot') continue; b.age += dt; if (b.hit) b.hit += dt; if (b.hit > 1.7 || b.hit > .8 && Math.hypot(b.vx, b.vy) < .5 || b.x > 16 || b.x < -2 || b.age > 8) gone.push(b); }
  for (const b of [...woke, ...gone]) w.remove(b); return { woke: [...woke], hits: w.hits, gone };
}

Object.assign(Game.prototype, {
  // Dik ekranda kenar boşlukları kırpılır, kuleler büyür.
  slingView() { const { W, H } = this, tall = H > W, s = tall ? W / 12.5 : Math.min(W / WIDE, H / 7.2), x = tall ? -s * .15 : (W - WIDE * s) / 2, y = tall ? H * .74 : H * .875; return { s, x, y, px: p => ({ x: x + p.x * s, y: y + p.y * s }) }; },
  slingLoad(at, tries = 0) {
    const k = PLAN[this.mode.id][at], L = LEVELS[k], old = this.sling_; if (tries) this.score = old.base;
    // Kolayda her yeni denemede bir robot fazladan gelir.
    const extra = this.mode.id === 'kolay' ? Math.min(3, tries) : 0; this.sling_ = { at, k, tries, w: build(k), queue: [...L.bots, ...'n'.repeat(extra)], total: L.stars.length, base: this.score, phase: 'nişan', t: 0, pull: { x: 0, y: 0 }, grip: null, shut: old?.shut || new Map(), shake: 9, rest: 0, acc: 0, up: [], dust: [], taught: old?.taught || {}, idle: 0, extra, shots: old?.shots || 0 };
    this.banner = { t: T.level.replace('{n}', at + 1), at: this.clock };
  },
  slingFire(p) {
    const S = this.sling_, l = Math.hypot(p.x, p.y); S.grip = null; if (l < .45 || p.x > -.12) { this.say('tick'); return false; }
    S.main = shoot(S.w, p, S.queue.shift()); S.pull = { ...p }; S.shake = 0; S.phase = 'uçuş'; S.t = 0; S.idle = 0; S.shots++; S.aim = null; this.say('slice', .8); return true;
  },
  // Lastiği tutan el ya da parmak. Bırakınca parmaklar açılmadan hemen önceki çekiş geçerlidir: açılan el yana kayar.
  slingHands(dt, hands) {
    const S = this.sling_, V = this.slingView(), ready = S.phase === 'nişan' && S.queue.length, pinch = []; let g = S.grip;
    for (const h of hands) { const o = S.shut.get(h.id) || { on: false, t: 9 }, on = this.touch || closed(h, o.on); if (on && !o.on) pinch.push(h); S.shut.set(h.id, { on, t: on && !o.on ? 0 : o.t + dt }); if (h.tap) pinch.push(h); }
    for (const id of S.shut.keys()) if (!hands.some(h => h.id === id)) S.shut.delete(id);
    if (S.phase === 'uçuş' && (pinch.length || this.fire_) && S.main) this.slingPower();
    if (this.touch && ready) {
      const a = this.arrow; if (a) { S.aim ||= { x: -1.2, y: .55 }; S.aim = limit({ x: S.aim.x + a.x * dt * 1.3, y: S.aim.y + a.y * dt * 1.3 }); S.idle = 0; }
      if (S.aim && !g) { S.pull = { ...S.aim }; if (this.fire_) { this.slingFire(S.pull); return; } }
    }
    if (!g && ready) for (const h of hands) {
      const p = this.touch ? h.l[8] : grip(h), c = V.px(REST), near = Math.hypot(p.x - c.x, p.y - c.y) < Math.max(V.s * 1.15, this.touch ? this.U * .13 : h.hs * .75);
      if (near && (this.touch ? h.tap : S.shut.get(h.id).on && S.shut.get(h.id).t < .4)) { g = S.grip = { id: h.id, x: p.x, y: p.y, at: p, lost: 0, open: 0, log: [], notch: 0 }; S.aim = null; this.say('tick'); break; }
    }
    if (!g) { if (S.phase === 'nişan' && !S.aim) { const k = Math.exp(-dt * 14); S.pull = { x: S.pull.x * k, y: S.pull.y * k }; } return; }
    let h = hands.find(h => h.id === g.id); if (!h && !this.touch) { h = hands.find(h => Math.hypot(grip(h).x - g.at.x, grip(h).y - g.at.y) < this.U * .25); if (h) g.id = h.id; }
    if (!h) { if (this.touch) this.slingFire(S.pull); else if ((g.lost += dt) > .7) { S.grip = null; this.say('miss', .7); } return; }
    g.lost = 0; S.idle = 0; if (!this.touch && !S.shut.get(h.id).on) { if ((g.open += dt) > .05) { const t = g.log.findLast(o => o.t < this.clock - .1 - g.open) || g.log[0]; this.slingFire(t ? t.p : S.pull); } return; }
    g.open = 0; const p = this.touch ? h.l[8] : grip(h), c = V.px(REST), to = limit(this.touch ? { x: (p.x - g.x) / V.s, y: (p.y - g.y) / V.s } : { x: (p.x - c.x) / V.s, y: (p.y - c.y) / V.s }), k = this.touch ? 1 : 1 - Math.exp(-dt * 20);
    g.at = { x: p.x, y: p.y }; S.pull = { x: S.pull.x + (to.x - S.pull.x) * k, y: S.pull.y + (to.y - S.pull.y) * k }; g.log.push({ t: this.clock, p: { ...S.pull } }); if (g.log.length > 40) g.log.shift();
    const n = Math.hypot(S.pull.x, S.pull.y) / PULL * 6 | 0; if (n > g.notch) this.say('tick', .5 + n * .12); g.notch = n;
  },
  slingPower() { const S = this.sling_, b = S.main; if (!b || b.used || b.hit || b.kind === 'n' || b.age < .12) return; const more = power(S.w, b), p = this.slingView().px(b); S.taught[b.kind] = true; this.burst(p.x, p.y, BOTS[b.kind].c, 18); this.say(more.length ? 'pop' : 'slice', 1.2); },
  sling(dt, hands) {
    if (!this.sling_) this.slingLoad(0); this.stars = this.mode.stars; const S = this.sling_, V = this.slingView(); S.t += dt; S.idle += dt; S.shake += dt;
    this.slingHands(dt, hands); this.fire_ = false; S.acc = Math.min(S.acc + dt, .13);
    while (S.acc >= STEP) {
      S.acc -= STEP; const { woke, hits, gone } = advance(S.w, STEP);
      for (const s of woke) { const p = V.px(s); this.gain(10, p.x, p.y - V.s * .5); this.burst(p.x, p.y, '#ffe27a', 22); S.up.push({ x: s.x, y: s.y, t: 0, a: s.a }); this.say('star'); }
      for (const h of hits) if (h.speed > 2 && (h.a.type !== 'yer' || h.b.type !== 'yer')) { const v = Math.min(1, h.speed / 9); if (this.clock - (S.knock ?? -9) > .06) { S.knock = this.clock; this.say('bounce', .55 + Math.random() * .5 - v * .15); } if (h.a.type === 'robot' || h.b.type === 'robot') { if (h.speed > 5) this.shake = Math.max(this.shake, v * .16); if (S.dust.length < 24) for (let i = 0; i < 3; i++) S.dust.push({ x: h.x, y: h.y, vx: (Math.random() - .5) * 2.4, vy: -Math.random() * 1.4, t: 0 }); } }
      for (const b of gone) { const p = V.px(b); if (b.x > -1 && b.x < 14) this.burst(p.x, p.y, BOTS[b.kind].c, 10, .7); if (b === S.main) S.main = null; }
    }
    for (const u of S.up) u.t += dt; S.up = S.up.filter(u => u.t < 1.2); for (const d of S.dust) { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; } S.dust = S.dust.filter(d => d.t < .5);
    const left = S.w.bodies.some(b => b.type === 'yıldız'), flying = S.w.bodies.some(b => b.type === 'robot');
    if (S.phase === 'bitti') { if (S.t > 2.3) { if (S.at + 1 >= PLAN[this.mode.id].length) this.finish(); else this.slingLoad(S.at + 1); } return; }
    if (S.phase === 'olmadı') { if (S.t > 2) this.slingLoad(S.at, S.tries + 1); return; }
    if (!left) {
      S.phase = 'bitti'; S.t = 0; S.grip = null; S.pull = { x: 0, y: 0 }; const spare = Math.max(0, S.queue.length - S.extra); if (spare) { const p = V.px(REST); this.gain(spare * 5, p.x, p.y - V.s); } this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); this.say('cheer'); this.confetti(); return;
    }
    if (S.phase === 'uçuş' && !flying) {
      if (S.queue.length) { if ((S.rest += dt) > .25) { S.phase = 'nişan'; S.t = 0; S.rest = 0; S.pull = { x: 0, y: 0 }; } }
      // Son robottan sonra kuleler durana kadar beklenir: devrilen kutu yıldızı yine uyandırabilir.
      else if ((S.rest += dt) > 5 || S.w.asleep && S.rest > .4) { S.rest = 0; S.phase = 'olmadı'; S.t = 0; this.series = 0; if (this.def.lives) this.lose(1.6); else this.say('miss'); }
    }
  },

  // ---- çizim
  slingBot(x, kind, X, Y, r, a = 0) { const s = r / 80 * 200; x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(sprite(BOTS[kind].art), -s / 2, -s / 2, s, s); x.restore(); },
  slingDraw(x) {
    const S = this.sling_; if (!S || this.over) return; const V = this.slingView(), { W, H } = this, t = this.clock, fin = (f, w = .05, c = INK) => { x.fillStyle = f; x.fill(); if (w) { x.strokeStyle = c; x.lineWidth = w; x.stroke(); } };
    x.save(); x.translate(V.x, V.y); x.scale(V.s, V.s); x.lineCap = x.lineJoin = 'round'; const L = -V.x / V.s - 1, Wd = W / V.s + 2, deep = (H - V.y) / V.s + 1;
    // Yer: kamerada yarı saydam bir şerit, kamerasız oyunda tepeli bir çayır.
    if (this.touch) { for (const [c, h, q, f] of [['#3f3aa8', 2.6, .55, 1], ['#2f7fb8', 1.5, .8, 3]]) { x.fillStyle = c; x.beginPath(); x.moveTo(L, 1); for (let u = L; u < L + Wd + .4; u += .4) x.lineTo(u, -h * (.62 + .38 * Math.sin(u * q + f))); x.lineTo(L + Wd, 1); x.fill(); } }
    x.globalAlpha = this.touch ? 1 : .45; x.fillStyle = '#2f9e58'; x.fillRect(L, 0, Wd, deep);
    if (this.touch) for (const [c, y, f] of [['#278a4c', .9, 0], ['#1f7541', 2, 2], ['#186236', 3.3, 4]]) { x.fillStyle = c; x.beginPath(); x.moveTo(L, deep); for (let u = L; u < L + Wd + .4; u += .4) x.lineTo(u, y + .22 * Math.sin(u * .9 + f)); x.lineTo(L + Wd, deep); x.fill(); }
    x.globalAlpha = this.touch ? 1 : .8; x.fillStyle = '#56d07c'; x.fillRect(L, 0, Wd, .16); x.globalAlpha = 1; x.strokeStyle = INK; x.lineWidth = .05; x.beginPath(); x.moveTo(L, 0); x.lineTo(L + Wd, 0); x.stroke();
    // Bekleyen robotlar sapanın arkasında sıraya girer.
    const wait = S.phase === 'nişan' ? S.queue.slice(1) : S.queue; wait.forEach((k, i) => this.slingBot(x, k, REST.x - .95 - i * .62, -.29 - Math.abs(Math.sin(t * 2.4 + i * 1.3)) * .07, .28));
    for (const b of S.w.bodies) if (b.type === 'kutu') {
      const w = b.hw * 2, h = b.hh * 2, r = Math.min(.09, Math.min(w, h) * .25), m = Math.min(w, h) * .2; x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.beginPath(); x.roundRect(-b.hw + .02, -b.hh + .02, w - .04, h - .04, r); fin(b.c); x.beginPath(); x.roundRect(-b.hw + m, -b.hh + m, w - 2 * m, h - 2 * m, r * .7); x.fillStyle = '#ffffff30'; x.fill(); x.strokeStyle = '#ffffff70'; x.lineWidth = .045; x.beginPath(); x.moveTo(-b.hw + .1, -b.hh + .075); x.lineTo(b.hw - .1, -b.hh + .075); x.stroke(); x.fillStyle = '#1c143026'; x.fillRect(-b.hw + .05, b.hh - .1, w - .1, .06); x.restore();
    } else if (b.type === 'yıldız') this.slingStar(x, b.x, b.y, b.r, b.a, t);
    this.slingFork(x, false); if (this.touch || !S.grip) this.slingBand(x); this.slingFork(x, true);
    for (const b of S.w.bodies) if (b.type === 'robot') { const v = Math.hypot(b.vx, b.vy); if (!b.hit && v > 4) for (let i = 1; i < 5; i++) { x.globalAlpha = .28 - i * .055; x.beginPath(); x.arc(b.x - b.vx * i * .022, b.y - b.vy * i * .022, b.r * (1 - i * .12), 0, TAU); x.fillStyle = b.used && b.kind === 'r' ? '#ffd23f' : '#fff'; x.fill(); } x.globalAlpha = 1; this.slingBot(x, b.kind, b.x, b.y, b.r, b.hit ? b.a : Math.atan2(b.vy, b.vx) * .5); }
    for (const d of S.dust) { x.globalAlpha = .5 * (1 - d.t * 2); x.beginPath(); x.arc(d.x, d.y, .1 + d.t * .4, 0, TAU); x.fillStyle = '#fff'; x.fill(); } x.globalAlpha = 1;
    for (const u of S.up) { const k = u.t / 1.2, r = .42 * (1 + Math.sin(Math.min(1, u.t * 4) * Math.PI) * .6), s = r / 80 * 200; x.save(); x.globalAlpha = Math.min(1, (1 - k) * 3); x.translate(u.x, u.y - k * 2.2); x.rotate(u.a * (1 - k) + k * 5); x.drawImage(sprite('yıldız'), -s / 2, -s / 2, s, s); x.restore(); }
    // Uzun süre dokunmayana hareket gösterilir: el robotu tutar, geri çeker.
    if (S.phase === 'nişan' && !S.grip && !S.aim && S.idle > (S.shots ? 9 : 1.2)) { const k = (t * .45) % 1, e = clamp((k - .15) / .5, 0, 1), g = e * e * (3 - 2 * e); x.globalAlpha = k < .1 ? k * 10 : k > .8 ? (1 - k) * 5 : 1; x.drawImage(sprite('el'), REST.x - 1.5 * g - .5, REST.y + .7 * g - .1, 1.2, 1.2); x.globalAlpha = 1; }
    x.restore(); this.slingHud(x, S, V);
  },
  slingStar(x, X, Y, r, a, t) {
    const s = r * .98 / 80 * 200; x.save(); x.translate(X, Y); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = '#8fe4ff66'; x.fill(); x.rotate(a); x.drawImage(sprite('yıldız'), -s / 2, -s / 2, s, s); x.strokeStyle = INK; x.lineWidth = r * .1; for (const k of [-1, 1]) { x.beginPath(); x.arc(k * r * .24, r * .02, r * .12, .2, Math.PI - .2); x.stroke(); } x.beginPath(); x.arc(0, r * .26, r * .06, 0, TAU); x.fillStyle = INK; x.fill(); x.rotate(-a);
    x.beginPath(); x.arc(0, 0, r, 0, TAU); x.strokeStyle = '#e9fbff'; x.lineWidth = r * .11; x.stroke(); x.beginPath(); x.arc(0, 0, r * .8, -2.6, -1.8); x.strokeStyle = '#fff'; x.lineWidth = r * .14; x.stroke();
    const z = (t * .5 + X) % 1; x.globalAlpha = Math.sin(z * Math.PI); x.font = `800 ${r * (.5 + z * .3)}px Rubik,system-ui,sans-serif`; x.lineWidth = r * .14; x.strokeStyle = INK; x.strokeText('z', r * (.7 + z * .5), -r * (.8 + z * .7)); x.fillStyle = '#fff'; x.fillText('z', r * (.7 + z * .5), -r * (.8 + z * .7)); x.restore();
  },
  // front: yalnız öndeki çatal. Lastik iki çatalın arasında gerilir.
  slingFork(x, front) {
    const { x: X, y: Y } = REST, arm = (dx, c, hi) => { for (const [w, f] of [[.36, INK], [.27, c], [.07, hi]]) { x.strokeStyle = f; x.lineWidth = w; const o = w < .1 ? -.06 : 0; x.beginPath(); x.moveTo(X + o, Y + 1.15); x.quadraticCurveTo(X + dx + o, Y + .85, X + dx + o, Y - .12); x.stroke(); } };
    if (!front) { for (const [w, f] of [[.42, INK], [.33, '#e09a1b']]) { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.moveTo(X, Y + 1.1); x.lineTo(X, -.05); x.stroke(); } arm(.42, '#d18a12', '#ffd97a'); return; }
    arm(-.42, '#ffb52e', '#fff0b8'); for (const [w, f] of [[.07, '#fff0b8']]) { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.moveTo(X - .07, Y + 1.25); x.lineTo(X - .07, -.25); x.stroke(); }
    for (const k of [-1, 1]) { x.beginPath(); x.arc(X + k * .42, Y - .12, .15, 0, TAU); x.fillStyle = '#ff3d5a'; x.fill(); x.strokeStyle = INK; x.lineWidth = .045; x.stroke(); }
  },
  slingBand(x) {
    const S = this.sling_, { x: X, y: Y } = REST, snap = S.phase === 'nişan' ? 0 : Math.exp(-S.shake * 7) * Math.cos(S.shake * 38), aim = S.phase === 'nişan' && S.queue.length, p = aim ? S.pull : { x: -S.pull.x * .35 * -snap, y: -S.pull.y * .35 * -snap }, l = Math.hypot(p.x, p.y), u = l > .05 ? { x: p.x / l, y: p.y / l } : { x: -1, y: 0 }, cx = X + p.x + u.x * R * .8, cy = Y + p.y + u.y * R * .8, w = .2 - .09 * l / PULL;
    const line = k => { for (const [e, c] of [[.07, INK], [0, k > 0 ? '#c41f3c' : '#ff3d5a']]) { x.strokeStyle = c; x.lineWidth = w + e; x.beginPath(); x.moveTo(X + k * .42, Y - .12); x.lineTo(aim ? cx : X + p.x, aim ? cy : Y + p.y); x.stroke(); } };
    line(1); if (aim) {
      // Nişan noktaları: kolayda yolun tamamı, ustada yalnız başı görünür.
      if (l > .4 && p.x < -.12) { const v = speedOf(p), end = this.mode.id === 'kolay' ? 1.5 : .42; for (let q = .06, i = 0; q < end; q += .07, i++) { const a = X + p.x + v.vx * q, b = Y + p.y + v.vy * q + 5 * q * q; if (b > -.05) break; x.beginPath(); x.arc(a, b, .085 * (1 - q / end * .5), 0, TAU); x.fillStyle = i % 2 ? '#fff' : '#ffcb2e'; x.fill(); x.strokeStyle = INK; x.lineWidth = .03; x.stroke(); } }
      const hop = S.t < .25 && !S.grip ? Math.sin(S.t * 4 * Math.PI) * .3 : 0; this.slingBot(x, S.queue[0], X + p.x, Y + p.y - hop, R, l > .3 ? Math.atan2(-p.y, -p.x) * .5 : 0);
      if (l > .2) { x.strokeStyle = INK; x.lineWidth = .17; x.beginPath(); x.arc(X + p.x, Y + p.y, R, Math.atan2(p.y, p.x) - .55, Math.atan2(p.y, p.x) + .55); x.stroke(); x.strokeStyle = '#7a3b1d'; x.lineWidth = .11; x.stroke(); }
    } line(-1);
  },
  slingHud(x, S, V) {
    const { U, W, H } = this, tall = H > W, y = tall ? U * .37 : H * .065, plan = PLAN[this.mode.id], X = tall ? W * .4 : W * .42, text = (t, a, b, s, c = '#fff') => { x.font = `800 ${s}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = s * .2; x.strokeStyle = INK; x.strokeText(t, a, b); x.fillStyle = c; x.fillText(t, a, b); };
    x.save(); plan.forEach((_, i) => { x.beginPath(); x.arc(X + (i - (plan.length - 1) / 2) * U * .042, y, U * .014, 0, TAU); x.fillStyle = i < S.at || i === S.at && S.phase === 'bitti' ? '#3ed35c' : i === S.at ? '#ffcb2e' : '#ffffff70'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); });
    const n = S.w.bodies.filter(b => b.type === 'yıldız').length, sx = X + U * .235, z = U * .085; x.drawImage(sprite('yıldız'), sx - z / 2, y - z / 2, z, z); text(n, sx + U * .062, y + U * .003, U * .05);
    // Yeni güç ilk geldiğinde nasıl kullanılacağı yazar.
    const kind = S.phase === 'nişan' ? S.queue[0] : S.main && !S.main.hit && !S.main.used ? S.main.kind : 'n', tip = kind !== 'n' && !S.taught[kind] && this.clock - (this.banner?.at ?? -9) > 1.4 ? T.slingTips[(this.touch ? 't' : 'k') + kind] : ''; if (tip) text(tip, W / 2, tall ? H * .3 : H * .17, Math.min(U * .052, W / tip.length * 1.6), '#ffe27a');
    if (S.phase === 'bitti' || S.phase === 'olmadı') { const won = S.phase === 'bitti', k = clamp(S.t * 4, 0, 1), s = U * .34 * k, q = sprite(won ? 'robot-sevinc' : 'robot-uzgun'), c = tall ? H * .36 : H * .36; x.drawImage(q, W / 2 - s / 2, c - s / 2 - (won ? Math.abs(Math.sin(this.clock * 7)) * U * .04 : 0), s, s); if (!won) text(T.slingAgain, W / 2, c + U * .22, U * .06, '#ffe27a'); }
    x.restore();
  },
  // Kamerada çekilen robot ve lastik elin de önündedir.
  slingFront(x) { const S = this.sling_; if (!S || this.over || this.touch || !S.grip) return; const V = this.slingView(); x.save(); x.translate(V.x, V.y); x.scale(V.s, V.s); x.lineCap = x.lineJoin = 'round'; this.slingBand(x); this.slingFork(x, true); x.restore(); },
});
