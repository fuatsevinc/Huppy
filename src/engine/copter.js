// Pervaneli robot: maskot sırtındaki pervaneyle uçar. Her dokunuş onu biraz yükseltir, bırakınca iner; kaya sütunlarının arasından geçer. Kamerada robot elin yüksekliğine uçar.
// Klasik: üç can, aralıklar daralır. Tek can: ilk çarpmada biter. Sakin: yavaş, geniş aralık, 60 saniye, can gitmez.
// Görüntü üç boyutludur (copter3d.js); cihaz onu açamazsa aşağıdaki düz çizim sürer. Dünya: yer 0, gökyüzünün tepesi 10. d: uçulan yol, robotun yeri de odur.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
export const TOP = 10, FLOOR = .75, BODY = .58, WIDE = .86;   // robotun yarı boyu, sütunun yarı eni
// v: hız (ilk, geçilen her aralıkta artış, en çok). pull: yer çekimi, push: dokununca yükselme hızı. gap: aralığın boyu (ilk, her aralıkta daralma, en az). space: iki sütun arası, step: ardışık iki aralığın en çok farkı.
export const FLIGHTS = {
  klasik: { v: [4, .035, 5.4], pull: 22, push: 7.6, gap: [4.6, .05, 3.3], space: 6.6, step: 2.8 },
  tek: { v: [4.2, .04, 5.8], pull: 22, push: 7.6, gap: [4.4, .06, 3.1], space: 6.6, step: 3.2 },
  sakin: { v: [3.2, 0, 3.2], pull: 14, push: 5.8, gap: [5.2, 0, 5.2], space: 7.4, step: 2, soft: true },
};
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'copter', icon: 'pervaneli', lives: 3, plain: true, ownEnd: true, load: root => import('./copter3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [10, 25, 50] }, { id: 'tek', how: 'copterOne', def: { lives: 1 }, stars: [5, 15, 35] }, { id: 'sakin', how: 'copterCalm', def: { lives: 0, time: 60, calm: true }, stars: [8, 16, 24] }] });
SPRITES.push('pervaneli', 'pil');

// Sıradaki aralığın ortası: önceki aralıktan en çok step uzakta, yere ve tepeye yapışmaz.
export function newGap(no, from, R, rnd = Math.random) { const gap = Math.max(R.gap[2], R.gap[0] - no * R.gap[1]), lo = FLOOR + gap / 2 + .5, hi = TOP - .5 - gap / 2, s = no ? R.step : .6; return { gap, y: clamp(from + (rnd() * 2 - 1) * s, lo, hi) }; }

Object.assign(Game.prototype, {
  copterRules() { return FLIGHTS[this.mode?.id] || FLIGHTS.klasik; },
  copterStart() { return { d: 0, v: 0, y: 5, vy: 0, go: false, hold: 0, gates: [], cells: [], no: 0, made: 9.5, from: 5, passed: 0, inv: 0, bump: 0, push: 0, spin: 0, chain: 0, mark: 0, want: null, down: false }; },
  // Bir dokunuş: pervane hızlanır, robot yükselir. Kamerasız oyun ve klavye bunu çağırır (touch.js).
  copterPush() { const Q = this.copter_; if (!Q || this.wait > 0 || this.over || this.ending > 0) return; Q.go = true; Q.vy = this.copterRules().push; Q.push = 1; this.say('whoosh', .5); },
  copterHit(o) {
    const Q = this.copter_, R = this.copterRules(), p = this.copterPoint(0, Q.y); if (o) o.hit = true; Q.chain = 0; Q.inv = 1.9; Q.bump = .7; Q.vy = R.push * .75; this.burst(p.x, p.y, '#ffffff', 22); this.say('bonk', R.soft ? .7 : 1); if (R.soft) return;
    this.shake = .35; if (this.lives <= 1) { Q.down = true; Q.vy = R.push * .5; } this.lose(1.5);
  },
  copter(dt, hands) {
    const Q = this.copter_ ||= this.copterStart(), R = this.copterRules(); this.stars = this.mode?.stars; Q.push = Math.max(0, Q.push - dt * 2.4); Q.bump = Math.max(0, Q.bump - dt); Q.inv = Math.max(0, Q.inv - dt); Q.spin += dt * (Q.down ? 6 : 26 + 30 * Q.push);
    // Son can gidince pervane durur, robot karın içine yumuşakça iner.
    if (this.ending > 0) { Q.v *= Math.exp(-dt * 2.5); Q.d += Q.v * dt; Q.vy -= R.pull * .6 * dt; Q.y = Math.max(FLOOR, Q.y + Q.vy * dt); return; }
    let h = null; if (!this.touch) { const seen = hands.filter(h => !h.lost); h = seen.find(h => h.id === Q.want) || seen[0]; Q.want = h?.id ?? null; if (h) Q.go = true; }
    // İlk dokunuşa kadar yerinde süzülür; hiç dokunulmazsa dört saniye sonra uçuş başlar.
    if (!Q.go) { Q.y = 5 + .25 * Math.sin(this.clock * 2.6); if ((Q.hold += dt) > 4) { Q.go = true; Q.vy = R.push * .6; } return; }
    Q.v = Math.min(R.v[2], R.v[0] + Q.passed * R.v[1]) * (1 - .45 * Math.min(1, Q.bump * 2)); Q.d += Q.v * dt;
    if (h) { const want = clamp(5 + (.5 - h.c.y / this.H) * 15, FLOOR + .5, TOP - .6), v = clamp((want - Q.y) * 6, -7.5, 7.5); Q.vy += (v - Q.vy) * (1 - Math.exp(-dt * 11)); if (v > 2.5) Q.push = Math.max(Q.push, .6); } else if (!this.touch) Q.vy *= Math.exp(-dt * 5); else Q.vy = Math.max(-11, Q.vy - R.pull * dt);
    Q.y += Q.vy * dt; if (Q.y > TOP - .4) { Q.y = TOP - .4; Q.vy = Math.min(0, Q.vy); }
    if (Q.y < FLOOR) { Q.y = FLOOR; if (Q.inv > 0) Q.vy = R.push * .8; else this.copterHit(); if (this.ending > 0) return; }
    while (Q.made < Q.d + 26) { const g = newGap(Q.no, Q.from, R); if (!this.touch && !R.soft) g.gap -= .4; Q.gates.push({ ...g, at: Q.made, no: Q.no, done: false }); if (Q.no % 3 === 2) Q.cells.push({ at: Q.made + R.space / 2, y: null, no: Q.no }); else if (Q.no) Q.cells.push({ at: Q.made, y: g.y, no: Q.no }); Q.from = g.y; Q.no++; Q.made += R.space; }
    // İki sütun arasındaki pil, iki aralığın ortasındaki yolda durur.
    for (const c of Q.cells) if (c.y === null) { const a = Q.gates.find(g => g.no === c.no), b = Q.gates.find(g => g.no === c.no + 1); if (a && b) c.y = (a.y + b.y) / 2; }
    for (const g of Q.gates) {
      const x = g.at - Q.d; if (!g.done && !(Q.inv > 0) && Math.abs(x) < WIDE + BODY * .7) { const over = Math.abs(Q.y - g.y) - (g.gap / 2 - BODY * .8), side = Math.max(0, Math.abs(x) - WIDE); if (over > 0 && Math.hypot(side, Math.min(over, BODY)) >= side && side < BODY * .7) { this.copterHit(g); if (this.ending > 0) return; } }
      if (!g.done && x < -WIDE) { g.done = true; if (g.hit) continue; Q.passed++; Q.chain++; this.bestSeries = Math.max(this.bestSeries, Q.chain); const p = this.copterPoint(.8, Q.y + 1); this.gain(1, p.x, p.y); this.chime?.([0, 2, 4, 7, 9, 12][Q.passed % 6], .7); if (Q.passed % 10 === 0) { this.score += 5; this.banner = { t: Q.passed + '  +5', at: this.clock }; this.say('level'); } }
    }
    for (const c of Q.cells) if (c.y !== null && Math.abs(c.at - Q.d) < .75 && Math.abs(c.y - Q.y) < 1) { c.got = true; const p = this.copterPoint(0, c.y); this.score++; this.burst(p.x, p.y, '#7dff9b', 9, .6); this.say('catch', 1.1); }
    Q.gates = Q.gates.filter(g => g.at > Q.d - 14); Q.cells = Q.cells.filter(c => !c.got && c.at > Q.d - 14);
  },

  // ---- çizim
  // Ekranın dünyadaki yeri. s: bir birimin pikseli, x: robotun durduğu yer.
  copterPlace() { const { W, H } = this, tall = H > W, s = H / (tall ? 11.8 : 10.6); return { s, x: W * (tall ? .3 : .28), base: H - s * (tall ? 1.3 : .5) }; },
  copterPoint(x, y) { if (this.deep_) return this.view.scene.point(x, y, this.W, this.H); const P = this.copterPlace(); return { x: P.x + x * P.s, y: P.base - y * P.s }; },
  copterDraw(x, dt = .016) {
    const Q = this.copter_ ||= this.copterStart(), { W, H } = this, art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, low: !this.touch, calm: this.over || this.ending > 0 }); this.deep_ = !!art; x.save();
    if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.copterFlat(x, Q); if (!Q.go && this.wait <= 0 && !this.over && this.touch) this.copterAsk(x, Q); x.restore();
  },
  // Başlamadan önce: robotun altında yukarı bakan ok, dokununca yükseleceğini gösterir.
  copterAsk(x, Q) { const p = this.copterPoint(0, Q.y - 1.9), r = this.U * .06 * (1 + .1 * Math.sin(this.clock * 7)); x.translate(p.x, p.y); x.fillStyle = '#ff3d7f'; x.strokeStyle = '#fff'; x.lineWidth = r * .13; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); for (const [a, b] of [[0, -.62], [.55, -.02], [.2, -.02], [.2, .55], [-.2, .55], [-.2, -.02], [-.55, -.02]]) x.lineTo(a * r, b * r); x.fill(); },
  copterFlat(x, Q) {
    const { W, H } = this, P = this.copterPlace(), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3f86d6'); g.addColorStop(1, '#dcebfb'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.fillStyle = '#eef4ff'; x.fillRect(0, P.base - .3 * P.s, W, H);
    for (const o of Q.gates) { const X = P.x + (o.at - Q.d) * P.s, w = WIDE * P.s, a = P.base - (o.y + o.gap / 2) * P.s, b = P.base - (o.y - o.gap / 2) * P.s; if (X < -w * 2 || X > W + w * 2) continue; x.fillStyle = '#76808f'; x.beginPath(); x.roundRect(X - w, -w, w * 2, a + w, w * .3); x.roundRect(X - w, b, w * 2, H - b + w, w * .3); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(X - w * 1.08, b - w * .08, w * 2.16, w * .4, w * .2); x.fill(); }
    for (const c of Q.cells) if (c.y !== null) { const p = this.copterPoint(c.at - Q.d, c.y), s = P.s * .9; x.drawImage(sprite('pil'), p.x - s / 2, p.y - s / 2, s, s); }
    const p = this.copterPoint(0, Q.y), s = P.s * 1.7, n = 'robot-merhaba'; x.save(); if (Q.inv > 0 && this.clock * 12 % 2 < .8) x.globalAlpha = .5; x.translate(p.x, p.y); x.rotate(clamp(-Q.vy * .04, -.35, .4)); x.strokeStyle = INK; x.lineWidth = s * .04; const k = Math.cos(Q.spin) * s * .5; x.beginPath(); x.moveTo(0, -s * .3); x.lineTo(0, -s * .62); x.moveTo(-k, -s * .62); x.lineTo(k, -s * .62); x.stroke(); if (hasSprite(n)) x.drawImage(sprite(n), -s / 2, -s / 2, s, s); x.restore();
  },
});
