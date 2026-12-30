// Penaltı ustası: maskot stadyumda penaltı atar, turuncu robot kaleci uzanıp topu tutmaya çalışır.
// Kamerada açık el hedefi gezdirir, yumruk yapınca maskot vurur; top yoldayken el yana kayarsa top falso alır. Kamerasız parmak hedefi gösterir, kalkınca vurulur.
// Klasik: üç can, kaleci giderek hızlanır. Süreli: 90 saniyede en çok gol. Sakin: kaleci yavaştır, kaçınca oyun bitmez.
// Dünya: top z = 0'dan çıkar, kaleye doğru z artar, yer y = 0. Görüntü penalty3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { curled } from './swing.js';
import { T } from '../i18n/oyun.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2, STEP = 1 / 240, G = 6;
export const BALL = .2, GOAL = { w: 2.6, h: 2.0, z: 9, post: .07, deep: 1.2 }, FLY = .66, RUN = .42, WALL = { z: 4.5, w: .30, h: 1.4 }, REACH = .40, FAR = 2.42, HIGH = 1.80, LOW = .22;   // GOAL.w: kalenin yarı eni, FLY: topun yolu, RUN: vuruş koşusu, REACH: kaleci elinin tuttuğu uzaklık, FAR HIGH LOW: hedefin gidebildiği yer
export const RULES = { klasik: { lives: true, wall: 7 }, sure: { wall: 9 }, sakin: { calm: true, wall: 999 } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'penalty', icon: 'penaltici', lives: 3, plain: true, ownEnd: true, load: root => import('./penalty3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), modes: [{ id: 'klasik', stars: [15, 35, 70] }, { id: 'sure', how: 'penaltyRush', def: { lives: 0, time: 90 }, stars: [25, 50, 80] }, { id: 'sakin', how: 'penaltyCalm', def: { lives: 0, time: 90, calm: true }, stars: [25, 60, 90] }] });
SPRITES.push('penaltici');

// n golden sonraki kaleci: tepki süresi, hızı, kale önünde ne kadar gezdiği.
export function keeper(n, R) { const k = R.calm ? 0 : clamp(n / 25, 0, 1); return R.calm ? { react: .40, speed: 3.6, amp: .5, w: .9 } : { react: .34 - .13 * k, speed: 4.2 + 1.5 * k, amp: .35 + .75 * k, w: 1 + .5 * k }; }
// Parlayan yıldızın yeri: köşelere yakın.
export const star = (last) => { const r = Math.random; let x = (r() < .5 ? -1 : 1) * (1.4 + r() * .7); if (last && Math.abs(x - last.x) < .4) x = -x; return { x, y: r() < .5 ? .45 + r() * .2 : 1.35 + r() * .2 }; };
// Hedefe FLY saniyede varan vuruş.
export const kick = to => ({ x: 0, y: BALL, z: 0, vx: to.x / FLY, vy: (to.y - BALL + .5 * G * FLY * FLY) / FLY, vz: GOAL.z / FLY, t: 0, spin: 0 });
// Topun falsosuz varacağı yer: kaleci bunu okur.
export const read = b => { const t = Math.max(0, (GOAL.z - b.z) / (b.vz || 1)); return { x: b.x + b.vx * t, y: Math.max(BALL, b.y + b.vy * t - .5 * G * t * t) }; };
const near = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, q = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - ax - dx * q, py - ay - dy * q); };

// Topu dt kadar ilerletir. K: kaleci { x, hx, hy }, wall: { x } ya da null, curve: falso (-1..1). hit('direk' | 'kaleci' | 'engel' | 'file' | 'yer', güç).
export function fly(b, dt, { K = null, wall = null, curve = 0, hit = () => {} } = {}) {
  for (let left = dt; left > 1e-9; left -= STEP) {
    const s = Math.min(STEP, left), z0 = b.z; b.t += s; b.vy -= G * s; if (!b.done && b.z < GOAL.z) b.vx += curve * 5.2 * s; b.x += b.vx * s; b.y += b.vy * s; b.z += b.vz * s; b.spin += Math.hypot(b.vx, b.vz) / BALL * s * .6;
    if (b.y < BALL) { b.y = BALL; if (b.vy < -1) hit('yer', -b.vy); b.vy *= -.5; if (b.done) { b.vx *= .985; b.vz *= .985; } }
    if (wall && !b.done && z0 < WALL.z && b.z >= WALL.z && Math.abs(b.x - wall.x) < WALL.w + BALL * .8 && b.y < WALL.h + BALL * .7) { b.done = 'engel'; b.vz *= -.35; b.vx = (b.x - wall.x) * 5; hit('engel', 5); }
    if (K && !b.done && b.z > GOAL.z - .45 && b.z < GOAL.z && Math.min(near(b.x, b.y, K.x, .35, K.x, 1.1), near(b.x, b.y, K.x, .8, K.hx, K.hy)) < REACH) { b.done = 'kaleci'; b.vz *= -.22; b.vx = (b.x - K.x) * 1.6; b.vy = 1.6; hit('kaleci', 6); }
    if (Math.abs(b.z - GOAL.z) < BALL + GOAL.post) for (const [ax, ay, bx, by] of [[-GOAL.w, 0, -GOAL.w, GOAL.h], [GOAL.w, 0, GOAL.w, GOAL.h], [-GOAL.w, GOAL.h, GOAL.w, GOAL.h]]) {
      const dx = bx - ax, dy = by - ay, q = clamp(((b.x - ax) * dx + (b.y - ay) * dy) / (dx * dx + dy * dy), 0, 1), ex = b.x - ax - dx * q, ey = b.y - ay - dy * q, ez = b.z - GOAL.z, d = Math.hypot(ex, ey, ez); if (d >= BALL + GOAL.post || d < 1e-6) continue; const nx = ex / d, ny = ey / d, nz = ez / d, v = b.vx * nx + b.vy * ny + b.vz * nz, o = BALL + GOAL.post - d; b.x += nx * o; b.y += ny * o; b.z += nz * o; if (v < 0) { b.vx -= 1.6 * v * nx; b.vy -= 1.6 * v * ny; b.vz -= 1.6 * v * nz; b.post = true; hit('direk', -v); }
    }
    const inside = Math.abs(b.x) < GOAL.w && b.y < GOAL.h; if (!b.done && b.z > GOAL.z + BALL * .6) b.done = inside ? 'gol' : 'aut'; if (b.done === 'gol') { if (b.z > GOAL.z + GOAL.deep) { if (!b.net) { b.net = { x: b.x, y: b.y }; hit('file', b.vz); } b.z = GOAL.z + GOAL.deep; b.vz *= -.10; b.vx *= .3; } if (Math.abs(b.x) > GOAL.w - BALL) { b.x = Math.sign(b.x) * (GOAL.w - BALL); b.vx *= -.2; } if (b.y > GOAL.h - BALL) { b.y = GOAL.h - BALL; b.vy = Math.min(0, b.vy); } }
  }
}

Object.assign(Game.prototype, {
  penaltyRules() { return RULES[this.mode?.id] || RULES.klasik; },
  penaltyStart() { return { phase: 'hazir', at: 0, t: 0, aim: { x: 0, y: 1 }, show: { x: 0, y: 1 }, ball: null, K: { x: 0, hx: 0, hy: 1, to: null }, star: star(), made: 0, chain: 0, n: 0, hist: [], fist: false, curve: 0, mark: null, last: null, wall: null, sway: 0 }; },
  penaltyWall(Q, R, t = Q.t) { return Q.made >= R.wall ? { x: Math.sin(t * .8) * 1.0 } : null; },
  // Hedefin kaledeki yeri: parmakta ekranda gösterilen yer, kamerada elin görüntüdeki yeri.
  penaltyHand(Q, hands) { if (this.touch) { const p = this.penaltyPad; return p?.on ? { x: p.x, y: p.y, id: 't' + p.id } : null; } const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; if (h && h.id !== Q.hand) { Q.fist = true; Q.hist = []; } Q.hand = h?.id ?? null; if (!h) return null; const k = curled(h.l), was = Q.fist; Q.fist = Q.fist ? k < 1.42 : k < 1.24; return { x: h.c.x, y: h.c.y, id: h.id, shut: Q.fist && !was, fist: Q.fist }; },
  penaltyAim(h) { const { W, H } = this; if (!this.touch) return { x: clamp((h.x / W - .5) / .30, -1, 1) * FAR, y: clamp((.66 - h.y / H) / .36, 0, 1) * (HIGH - LOW) + LOW }; const a = this.penaltyPoint(-1, 0, GOAL.z), b = this.penaltyPoint(1, 0, GOAL.z), c = this.penaltyPoint(0, 1, GOAL.z), m = (a.x + b.x) / 2; return { x: clamp((h.x - m) / ((b.x - a.x) / 2), -FAR, FAR), y: clamp((a.y - h.y) / (a.y - c.y), LOW, HIGH) }; },
  penalty(dt, hands) {
    const Q = this.penalty_ ||= this.penaltyStart(), R = this.penaltyRules(), pad = this.touch ? this.penaltyPad : null, h = this.penaltyHand(Q, hands), M = keeper(Q.made, R), K = Q.K; this.stars = this.mode?.stars; Q.t += dt; Q.at += dt; Q.wall = this.penaltyWall(Q, R);
    if (this.ending > 0) { if (Q.ball) fly(Q.ball, dt); return; }
    if (Q.phase === 'hazir' || Q.phase === 'kosu') { Q.sway += dt * M.w; const x = Math.sin(Q.sway) * M.amp; K.x += (x - K.x) * (1 - Math.exp(-dt * 6)); K.hx = K.x; K.hy = 1; K.to = null; }
    if (Q.phase === 'hazir') {
      if (h) { const a = this.penaltyAim(h), k = this.touch && Q.hold !== h.id ? 1 : 1 - Math.exp(-dt * (this.touch ? 40 : 16)); Q.aim.x += (a.x - Q.aim.x) * k; Q.aim.y += (a.y - Q.aim.y) * k; Q.hist.push({ ...Q.aim, t: Q.t }); while (Q.hist[0].t < Q.t - .13) Q.hist.shift(); if (this.touch) Q.hold = h.id; }
      if (pad) { Q.aim.x = clamp(Q.aim.x + (pad.dx || 0) * dt * 2.8, -FAR, FAR); Q.aim.y = clamp(Q.aim.y - (pad.dy || 0) * dt * 2, LOW, HIGH); }
      const w = R.calm ? 0 : Math.min(.20, Q.made * .009); Q.show = { x: clamp(Q.aim.x + Math.sin(Q.t * 2.3) * w, -FAR, FAR), y: clamp(Q.aim.y + Math.sin(Q.t * 3.1 + 1) * w * .7, LOW, HIGH) };
      // Kamerada parmaklar kapanırken el kaydığı için az önceki hedef geçerlidir.
      const go = this.touch ? pad?.go || Q.hold && !h : h?.shut; if (go && Q.at > .25) { const p = !this.touch && Q.hist[0]; if (p) Q.show = { x: p.x, y: p.y }; Q.to = { ...Q.show }; Q.phase = 'kosu'; Q.at = 0; Q.hold = null; } else if (!h) Q.hold = null;
    } else Q.hold = null; if (pad) pad.go = 0;
    if (Q.phase === 'kosu' && Q.at > RUN) { Q.ball = kick(Q.to); Q.phase = 'hava'; Q.at = 0; Q.n++; Q.curve = 0; Q.mark = h ? { x: h.x, id: h.id } : null; this.say('kick'); }
    if (Q.phase === 'hava' || Q.phase === 'sonuc') {
      const b = Q.ball; if (h && (!Q.mark || Q.mark.id !== h.id)) Q.mark = { x: h.x, id: h.id }; const want = pad?.dx || (h ? clamp((h.x - Q.mark.x) / this.W * 6, -1, 1) : 0); Q.curve += (want - Q.curve) * (1 - Math.exp(-dt * 14));
      // Kaleci tepki süresinden sonra topun yönünü okur; falsoyu geç fark eder.
      if (Q.phase === 'hava' && !b.done) { if (Q.at > M.react && (!K.to || Q.at > M.react + .22 && !K.twice)) { K.twice = !!K.to; K.to = read(b); K.to.x = clamp(K.to.x, -GOAL.w - .1, GOAL.w + .1); K.to.y = clamp(K.to.y, .25, GOAL.h - .1); } if (K.to) { const dx = K.to.x - K.hx, dy = K.to.y - K.hy, d = Math.hypot(dx, dy), m = Math.min(d, M.speed * dt); if (d > 1e-6) { K.hx += dx / d * m; K.hy += dy / d * m; } K.x += (K.hx - K.x) * (1 - Math.exp(-dt * 3.2)); } }
      fly(b, dt, { K, wall: Q.wall, curve: Q.curve, hit: (who, v) => { if (who === 'direk') { this.say('clatter', .8); Q.ring = Q.t; } else if (who === 'kaleci') this.say('save'); else if (who === 'engel') this.say('bonk'); else if (who === 'file') { Q.net = { ...b.net, t: Q.t }; this.say('whoosh', .5); } else if (v > 1.5) this.say('bounce', clamp(v / 8, .1, .5)); } });
      if (Q.phase === 'hava' && (b.done || Q.at > 1.6)) { if (b.done === 'gol') this.penaltyGoal(Q, R, b); else this.penaltyMiss(Q, R, b); Q.phase = 'sonuc'; Q.at = 0; }
      else if (Q.phase === 'sonuc' && Q.at > (R.lives ? 1.25 : 1.0)) { Q.phase = 'hazir'; Q.at = 0; Q.ball = null; Q.hist = []; Q.star = star(Q.star); Q.K = { x: K.x, hx: K.x, hy: 1, to: null }; Q.wait = h?.id; }
    }
  },
  penaltyGoal(Q, R, b) {
    Q.made++; Q.chain++; const hit = Math.hypot(b.x - Q.star.x, b.y - Q.star.y) < .52, p = this.penaltyPoint(b.x, b.y, GOAL.z), n = 2 + (hit ? 2 : 0) + (Q.chain >= 3 ? 1 : 0); Q.last = { ok: true, star: hit, t: Q.t }; this.series = Q.chain; this.bestSeries = Math.max(this.bestSeries, Q.chain); this.gain(n, p.x, p.y); this.burst(p.x, p.y, hit ? '#ffd23a' : '#ffffff', hit ? 30 : 14, 1); this.say('goal'); if (hit) this.say('star'); this.chime?.([0, 4, 7, 12, 16, 19][Math.min(5, Q.chain - 1)], .5); if (Q.chain % 5 === 0) { this.banner = { t: T.penaltyFive, at: this.clock }; this.say('cheer'); this.confetti(); }
  },
  penaltyMiss(Q, R, b) { Q.chain = 0; this.series = 0; Q.last = { ok: false, why: b.done, t: Q.t }; if (R.lives) this.lose(.9); else this.say('miss', .6); },

  // ---- çizim
  penaltyPoint(x, y, z) { if (this.deep_) return this.view.scene.point(x, y, z, this.W, this.H); const { W, H } = this, k = 6 / (6 + z), s = Math.min(W * .30, H * .40); return { x: W / 2 + x * s * k, y: H * .88 - (1 - k) * H * .42 - y * s * k, s: s * k }; },
  penaltyDraw(x, dt = .016) {
    const Q = this.penalty_ ||= this.penaltyStart(), { W, H } = this, R = this.penaltyRules(), art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, end: this.over || this.ending > 0 }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.penaltyFlat(x, Q, R); x.restore();
  },
  penaltyFlat(x, Q) {
    const { W, H } = this, P = (a, b, c) => this.penaltyPoint(a, b, c), f = P(0, 0, GOAL.z + 3).y; x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = '#8fd0f5'; x.fillRect(0, 0, W, H); x.fillStyle = '#4da548'; x.fillRect(0, f, W, H - f); x.globalAlpha = 1; const a = P(-GOAL.w, GOAL.h, GOAL.z), b = P(GOAL.w, 0, GOAL.z), s = a.s; x.strokeStyle = '#ffffff70'; x.lineWidth = s * .02; x.beginPath(); for (let i = 1; i < 16; i++) { const u = a.x + (b.x - a.x) * i / 16; x.moveTo(u, a.y); x.lineTo(u, b.y); } for (let i = 1; i < 7; i++) { const v = a.y + (b.y - a.y) * i / 7; x.moveTo(a.x, v); x.lineTo(b.x, v); } x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = s * .13; x.beginPath(); x.moveTo(a.x, b.y); x.lineTo(a.x, a.y); x.lineTo(b.x, a.y); x.lineTo(b.x, b.y); x.stroke();
    const dot = (p, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fill(); }, K = Q.K, q = P(K.x, .8, GOAL.z), g = P(K.hx, K.hy, GOAL.z), man = P(-.6, 0, -.4), k = s * 1.6; dot(P(Q.star.x, Q.star.y, GOAL.z), s * .2, '#ffd23a'); x.strokeStyle = '#ff8a1f'; x.lineWidth = s * .5; x.lineCap = 'round'; x.beginPath(); x.moveTo(q.x, q.y + s * .5); x.lineTo(q.x, q.y); x.lineTo(g.x, g.y); x.stroke(); dot({ x: q.x, y: q.y - s * .35 }, s * .3, '#fff'); if (Q.wall) { const p = P(Q.wall.x, 0, WALL.z); x.fillStyle = '#3b6fe0'; x.fillRect(p.x - WALL.w * p.s, p.y - WALL.h * p.s, WALL.w * 2 * p.s, WALL.h * p.s); }
    const n = Q.last?.ok && Q.t - Q.last.t < 1 ? 'robot-sevinc' : 'robot-merhaba'; if (hasSprite(n)) x.drawImage(sprite(n), man.x - k / 2, man.y - k, k, k); const B = Q.ball || { x: 0, y: BALL, z: 0 }, p = P(B.x, B.y, B.z); dot(p, BALL * p.s, '#fff'); x.strokeStyle = '#222'; x.lineWidth = 2; x.stroke(); if (Q.phase === 'hazir') { const p = P(Q.show.x, Q.show.y, GOAL.z); x.strokeStyle = '#ff3b30'; x.lineWidth = s * .06; x.beginPath(); x.arc(p.x, p.y, s * .26, 0, TAU); x.stroke(); }
  },
});
