// Köpük patlat: 2-4 yaş için. Süre, can, puan ve yanlış yoktur; her dokunuş güzel bir şey yapar.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './more.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);
GAMES.push({ id: 'foam', icon: 'köpük', free: true });
SPRITES.push('köpük');

const HUES = [190, 215, 265, 320, 45, 150], INSIDE = ['yıldız', 'elma', 'portakal', 'limon', 'top', 'futbol'];
// Beş sesli dizi: hangi sırayla patlatılırsa patlatılsın kulağa hoş gelir.
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];

Object.assign(Game.prototype, {
  foamCount() { return clamp(Math.round(this.W * this.H / this.U ** 2 * 4.5), 6, 9); },
  foamBorn(hands, small = false) {
    const { U, W, H } = this, r = U * (small ? rnd(.05, .075) : rnd(.1, .145)); let best = null;
    // Elin altında ve başka köpüğün üstünde doğmaz: çocuk patlatmadan kendiliğinden patlamasın.
    for (let i = 0; i < 14; i++) { const b = { x: rnd(r, W - r), y: rnd(H * .2, H - r) }, gap = Math.min(9 * U, ...this.bubbles.map(o => Math.hypot(o.x - b.x, o.y - b.y) - o.r - r), ...hands.map(h => Math.hypot(h.c.x - b.x, h.c.y - b.y) - h.hs * 1.6 - r)); if (!best || gap > best.gap) best = { ...b, gap }; }
    this.bubbles.push({ ...best, r, small, age: 0, w: rnd(0, TAU), v: U * rnd(.03, .06), hue: HUES[Math.random() * HUES.length | 0], in: !small && Math.random() < .5 ? INSIDE[Math.random() * INSIDE.length | 0] : null });
  },
  foam(dt, hands) {
    const { U, W } = this; this.bubbles ??= []; this.gifts ??= []; this.idle = (this.idle || 0) + dt; this.next -= dt;
    if (this.shower > 0 && this.next <= 0) { this.shower--; this.next = .09; this.foamBorn(hands, true); }
    else if (this.next <= 0 && this.bubbles.filter(b => !b.small).length < this.foamCount()) { this.foamBorn(hands); this.next = this.clock < 1 ? 0 : .45; }
    for (const b of this.bubbles) {
      b.age += dt; b.w += dt * 1.3; b.y -= b.v * dt; b.x = clamp(b.x + Math.sin(b.w) * U * .035 * dt, b.r, W - b.r);
      for (const o of this.bubbles) if (o !== b) { const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 1, over = b.r + o.r - d; if (over > 0) { b.x += dx / d * over * dt * 2; b.y += dy / d * over * dt * 2; } }
      if (b.y < -b.r) { b.dead = true; continue; }
      if (b.age < .35 || !hands.some(h => this.touches(h, b))) continue;
      b.dead = true; this.idle = 0; this.pops_ = (this.pops_ || 0) + 1; const n = SCALE[this.pops_ % SCALE.length], c = `hsl(${b.hue} 90% 75%)`;
      this.bits.push({ ring: true, x: b.x, y: b.y, r: b.r, c, age: 0, life: .35 }); this.burst(b.x, b.y, c, b.small ? 4 : 9, .45);
      try { this.sound?.note(392 * 2 ** (n / 12), b.small ? .3 : .55, .7, 0, 'marimba'); if (b.in) this.sound?.note(784 * 2 ** (n / 12), .35, .8, .12, 'kutu'); } catch (e) { console.warn(e); }
      if (b.in) this.gifts.push({ n: b.in, x: b.x, y: b.y, r: b.r * .55, age: 0, a: 0 });
      if (this.pops_ % 12 === 0) this.shower = 14;   // arada bir küçük köpük yağmuru
    }
    for (const g of this.gifts) { g.age += dt; g.y -= U * .22 * dt; g.a = Math.sin(g.age * 5) * .25; } this.gifts = this.gifts.filter(g => g.age < 1.6); this.bubbles = this.bubbles.filter(b => !b.dead);
  },
  foamDraw(x) {
    const { U } = this, call = this.idle > 5 ? this.bubbles?.find(b => !b.small && b.age > 1) : null;
    for (const b of this.bubbles || []) {
      const k = Math.min(1, b.age / .35), r = b.r * k * (1 + .025 * Math.sin(b.w * 2.4) + (b === call ? .08 * Math.sin(this.clock * 5) : 0)); if (r < 1) continue;
      if (b.in) { const s = r * 1.35; x.drawImage(sprite(b.in), b.x - s / 2, b.y - s / 2, s, s); }
      const s = r * 2.16; x.drawImage(film(b.hue), b.x - s / 2, b.y - s / 2, s, s);
      // Uzun süre dokunulmazsa bir köpük kendini belli eder.
      if (b === call) { x.strokeStyle = '#fff'; x.lineWidth = U * .008; x.globalAlpha = .5 + .4 * Math.sin(this.clock * 5); x.beginPath(); x.arc(b.x, b.y, r * 1.18, 0, TAU); x.stroke(); x.globalAlpha = 1; }
    }
    for (const g of this.gifts || []) { const s = g.r * 2.5 * (1 + .3 * Math.min(1, g.age * 4)); x.save(); x.globalAlpha = Math.min(1, (1.6 - g.age) * 2); x.translate(g.x, g.y); x.rotate(g.a); x.drawImage(sprite(g.n), -s / 2, -s / 2, s, s); x.restore(); }
  },
});
// Sabun zarı: renk başına bir kez çizilir.
const films = {};
export function film(h) {
  if (films[h]) return films[h]; const c = document.createElement('canvas'), N = 320, m = N / 2, R = m / 1.08; c.width = c.height = N; const x = c.getContext('2d');
  let g = x.createRadialGradient(m, m, R * .3, m, m, R); g.addColorStop(0, `hsl(${h} 95% 80% / .12)`); g.addColorStop(.72, `hsl(${h} 95% 75% / .28)`); g.addColorStop(.9, `hsl(${h + 50} 95% 78% / .6)`); g.addColorStop(1, `hsl(${h} 100% 92% / .95)`); x.fillStyle = g; x.beginPath(); x.arc(m, m, R, 0, TAU); x.fill();
  x.lineCap = 'round'; for (const [a, b, w, q] of [[3.5, 4.5, .1, .9], [.45, 1.2, .06, .55]]) { x.strokeStyle = `rgb(255 255 255 / ${q})`; x.lineWidth = R * w; x.beginPath(); x.arc(m, m, R * .8, a, b); x.stroke(); }
  x.fillStyle = '#ffffffe0'; x.beginPath(); x.arc(m - R * .28, m - R * .62, R * .06, 0, TAU); x.fill(); return films[h] = c;
}
