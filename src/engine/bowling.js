// Robot bovling: maskot topu parlak yolda yuvarlar, on labutu devirmeye çalışır.
// Kamerada el robotu sağa sola götürür, yukarı hızlıca itince top gider; top yuvarlanırken el yana kayarsa top o yana kıvrılır. Kamerasız aynı hareket parmakla yapılır.
// Klasik: gerçek bovling sayımıyla on tur. Süreli: 90 saniyede en çok labut. Sakin: kenarlarda tampon vardır, top oluğa düşmez.
// Dünya: yolun ortası x = 0, robot z = 0'da durur, labutlara doğru z artar. Görüntü bowling3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { T } from '../i18n/oyun.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2, STEP = 1 / 240;
export const LANE = 1.5, FAR = 18, BALL = .36, PIN = .19, TALL = 1.12, GAP = .87, GUTTER = 1.8, BACK = FAR + 4.4, SLOW = 7.5, FAST = 14;   // LANE: yolun yarı eni, FAR: ilk labutun uzaklığı, BALL ve PIN: yarıçaplar, GAP: labut aralığı, GUTTER: oluğun ortası
export const RULES = { klasik: { frames: 10 }, sure: { rush: true }, sakin: { rush: true, rail: true, near: 1.18 } };
// On labutun yeri: önde bir, arkada dört.
export const SPOTS = [0, 1, 2, 3].flatMap(r => Array.from({ length: r + 1 }, (_, i) => ({ x: (i - r / 2) * GAP, z: FAR + r * GAP * .866 })));
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'bowling', icon: 'bovlingci', plain: true, load: root => import('./bowling3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), modes: [{ id: 'klasik', def: { lives: 0 }, stars: [70, 110, 150] }, { id: 'sure', how: 'bowlingRush', def: { lives: 0, time: 90 }, stars: [50, 100, 150] }, { id: 'sakin', how: 'bowlingCalm', def: { lives: 0, time: 90, calm: true }, stars: [40, 100, 170] }] });
SPRITES.push('bovlingci');

// Atışları turlara böler: [{ rolls, bonus, sum, strike, spare, done }]. Bonus sonraki atışlardan gelir; sum o ana kadar bilinen puandır.
export function frames(rolls) {
  const out = []; let i = 0, sum = 0;
  for (let f = 0; f < 10 && i < rolls.length; f++) {
    const a = rolls[i], b = rolls[i + 1], last = f === 9, strike = a === 10, spare = !strike && b !== undefined && a + b === 10, n = last ? (strike || spare ? 3 : 2) : strike ? 1 : 2, own = rolls.slice(i, i + n), extra = last ? [] : strike ? rolls.slice(i + 1, i + 3) : spare ? rolls.slice(i + 2, i + 3) : [];
    sum += [...own, ...extra].reduce((s, v) => s + v, 0); out.push({ rolls: own, strike, spare, sum, done: own.length === n }); i += n;
  }
  return out;
}
// Sıradaki atışta kaç labut ayakta olmalı; oyun bittiyse null.
export function next(rolls) {
  const F = frames(rolls), f = F.at(-1); if (!f || (f.done && F.length < 10)) return { frame: F.length, fresh: true }; if (f.done) return null; const r = f.rolls; if (F.length < 10) return { frame: F.length - 1, fresh: false };
  return { frame: 9, fresh: r.length === 1 ? r[0] === 10 : r[0] === 10 ? r[1] === 10 : true };
}
export const rack = () => SPOTS.map((s, no) => ({ no, x: s.x, z: s.z, vx: 0, vz: 0, tilt: 0, ax: 0, az: 1, down: false, wob: 0, roll: 0 }));

// Topu ve labutları dt kadar ilerletir. Çarpma olunca hit(güç, kim) çağrılır.
export function roll(b, pins, dt, { rail = false, near = 1, steer = 0, hit = () => {} } = {}) {
  for (let left = dt; left > 1e-9; left -= STEP) {
    const h = Math.min(STEP, left);
    if (b) {
      if (!b.gutter) { b.vx += steer * 2.1 * h; b.vx = clamp(b.vx, -3, 3); } b.x += b.vx * h; b.z += b.vz * h; if (b.z > BACK) { b.z = BACK; b.vz = 0; b.vx = 0; b.out = true; }
      if (rail && Math.abs(b.x) > LANE - BALL * .7) { if (b.vx * b.x > 0) { hit(Math.abs(b.vx) * .4, 'tampon'); b.vx *= -.55; } b.x = Math.sign(b.x) * (LANE - BALL * .7); } else if (!rail && !b.gutter && Math.abs(b.x) > LANE + .04 && b.z < BACK - 1) { b.gutter = Math.sign(b.x); b.vz = Math.max(5, b.vz * .8); hit(3, 'oluk'); }
      if (b.gutter) { b.x += (b.gutter * GUTTER - b.x) * Math.min(1, h * 16); b.vx = 0; } b.spin = (b.spin || 0) + b.vz / BALL * h;
    }
    for (const p of pins) {
      if (p.gone) continue; const v = Math.hypot(p.vx, p.vz); if (v > 0) { const k = Math.max(0, v - (p.down ? 4.2 : 6) * h) / v; p.vx *= k; p.vz *= k; p.x += p.vx * h; p.z += p.vz * h; }
      if (p.down) { p.tilt = Math.min(Math.PI / 2, p.tilt + (2 + p.tilt * 7) * h); p.roll += v * h * 2; } p.wob = Math.max(0, p.wob - h * 1.6);
      if (Math.abs(p.x) > GUTTER + .25) { p.x = Math.sign(p.x) * (GUTTER + .25); p.vx *= -.55; } if (p.z > BACK) { p.z = BACK; p.vz *= -.25; }
      if (b && !b.gutter && !b.out) { const R = BALL * near + PIN * (p.down ? .8 : 1), dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz); if (d < R && d > 1e-6) { const nx = dx / d, nz = dz / d, rel = (b.vx - p.vx) * nx + (b.vz - p.vz) * nz; p.x = b.x + nx * R; p.z = b.z + nz * R; if (rel > 0) { const j = 1.62 * rel / (1 + 1 / 5); p.vx += j * nx; p.vz += j * nz; b.vx -= j * nx / 5; b.vz = Math.max(2.5, b.vz - j * nz / 5); knock(p, rel, hit); } } }
    }
    for (let i = 0; i < pins.length; i++) for (let k = i + 1; k < pins.length; k++) {
      const p = pins[i], q = pins[k]; if (p.gone || q.gone || !(p.vx || p.vz || q.vx || q.vz || p.down || q.down) || p.down && q.down && p.tilt > 1.4 && q.tilt > 1.4) continue;
      const [a, c] = near2(p, q), dx = c.x - a.x, dz = c.z - a.z, d = Math.hypot(dx, dz), R = PIN * 2; if (d >= R || d < 1e-6) continue; const nx = dx / d, nz = dz / d, rel = (p.vx - q.vx) * nx + (p.vz - q.vz) * nz, o = (R - d) / 2; if (!p.down === !q.down) { p.x -= nx * o; p.z -= nz * o; q.x += nx * o; q.z += nz * o; } else { const m = p.down ? p : q, s = p.down ? -1 : 1; m.x += s * nx * o * 2; m.z += s * nz * o * 2; }
      // Devrilen labutun ucu komşusuna değerse onu da iter.
      const push = rel > 0 ? rel : p.down !== q.down && Math.min(p.tilt || 9, q.tilt || 9) < 1.4 ? 1.6 : 0; if (push > 0) { const j = push * .72; p.vx -= j * nx; p.vz -= j * nz; q.vx += j * nx; q.vz += j * nz; knock(p, push, hit); knock(q, push, hit); }
    }
  }
}
function knock(p, v, hit) { if (!p.down) { if (v > 1.5) { const l = Math.hypot(p.vx, p.vz) || 1; p.down = true; p.tilt = .08; p.ax = p.vx / l; p.az = p.vz / l; } else p.wob = Math.min(1, p.wob + v); } if (v > .8) hit(v, 'labut'); }
// Devrilen labut yatay düzlemde uzar: iki labutun en yakın noktaları.
const ends = p => { const l = p.down ? Math.sin(p.tilt) * (TALL - PIN) : 0; return [p, { x: p.x + p.ax * l, z: p.z + p.az * l }, l]; };
function near2(p, q) { const [a, b, l] = ends(p), [c, d, m] = ends(q), on = (s, e, t) => { const x = e.x - s.x, z = e.z - s.z, k = clamp(((t.x - s.x) * x + (t.z - s.z) * z) / (x * x + z * z || 1), 0, 1); return { x: s.x + x * k, z: s.z + z * k }; }; if (!l && !m) return [a, c]; let best = null; for (const [u, v] of [[on(a, b, c), c], [on(a, b, d), d], [a, on(c, d, a)], [b, on(c, d, b)]]) { const e = Math.hypot(u.x - v.x, u.z - v.z); if (!best || e < best[2]) best = [u, v, e]; } return best; }

Object.assign(Game.prototype, {
  bowlingRules() { return RULES[this.mode?.id] || RULES.klasik; },
  bowlingStart() { return { phase: 'hazir', at: 0, x: 0, face: 0, ball: null, pins: rack(), rolls: [], two: 0, steer: 0, path: [], look: 0, swing: 0, fresh: 1, last: null, t: 0, up: 10, n: 0, tone: 0, key: 0, back: 0 }; },
  // El ya da parmak: { x: 0..1, y: 0..1, id }. Kamerasız bilgiyi touch.js bowlingPad ile yazar.
  bowlingHand(Q, hands) { const { W, H } = this; if (this.touch) { const p = this.bowlingPad; return p?.on ? { x: p.x / W, y: p.y / H, id: 't' + p.id } : null; } const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; return h ? { x: h.c.x / W, y: h.c.y / H, id: h.id } : null; },
  bowling(dt, hands) {
    const Q = this.bowling_ ||= this.bowlingStart(), R = this.bowlingRules(), h = this.bowlingHand(Q, hands), pad = this.touch ? this.bowlingPad : null; this.stars = this.mode?.stars; Q.t += dt; Q.at += dt; if (Q.fresh > 0) Q.fresh = Math.max(0, Q.fresh - dt * 1.8);
    if (h) { if (h.id !== Q.path.id) { Q.path = []; Q.path.id = h.id; } Q.path.push({ x: h.x, y: h.y, t: Q.t }); while (Q.path[0].t < Q.t - .16) Q.path.shift(); } else Q.path = []; const key = pad?.dir || 0, wide = this.touch ? .5 : .62, X = LANE - BALL * .6;
    if (Q.phase === 'hazir' && !(this.ending > 0)) {
      if (h) { const go = clamp((h.x - .5) / (wide / 2), -1, 1) * X; Q.x += (go - Q.x) * (1 - Math.exp(-dt * 14)); } Q.x = clamp(Q.x + key * dt * 1.8, -X, X);
      // Yukarı hızlı itiş atar; hız topun hızı, yana kayma yönüdür.
      const a = Q.path[0], up = a ? a.y - h.y : 0, T_ = a ? Math.max(.04, Q.t - a.t) : 1; if (!a) Q.cock = 0; if (Q.at > .25 && up > .15 && Q.path.length > 2) this.bowlingThrow(Q, up / T_ / 2.6, clamp((h.x - a.x) * this.W / (up * this.H), -1, 1) * .10);
      else if (pad?.go) this.bowlingThrow(Q, pad.go, 0); if (pad) pad.go = 0; Q.power = pad?.held ? Math.min(1, pad.held / .9) : 0; Q.mark = h?.x;
    } else if (pad) { pad.go = 0; Q.power = 0; }
    if (Q.phase === 'atis') { if (Q.at > .26) { Q.phase = 'yol'; Q.at = 0; Q.ball.live = true; this.say('kick', .5); } }
    if (Q.phase === 'yol' || Q.phase === 'dur') {
      const b = Q.ball; Q.mark ??= h?.x; const want = key || (h && Q.mark != null ? clamp((h.x - Q.mark) * 5, -1, 1) : 0); Q.steer += (want - Q.steer) * (1 - Math.exp(-dt * 9)); let loud = 0; const past = b.z;
      roll(b, Q.pins, dt, { rail: R.rail, near: R.near, steer: b.z < FAR - .5 ? Q.steer : 0, hit: (v, who) => { if (who === 'labut') loud = Math.max(loud, v); else if (who === 'oluk') { this.say('bonk', .6); Q.miss = Q.t; } else this.say('puck', .4); } });
      if (loud) { if (!Q.boom) { Q.boom = Q.t; this.shake = Math.max(this.shake, clamp(loud / 60, .05, .2)); this.say('clatter', clamp(loud / 9, .5, 1.2)); } else if (Q.t - (Q.tock || 0) > .09) { Q.tock = Q.t; this.say('puck', clamp(loud / 8, .2, .8)); } }
      if (Math.floor(past / 3) !== Math.floor(b.z / 3) && b.z < FAR - 1) this.say('tick', .25); if (Q.phase === 'yol' && (b.out || b.z > FAR + 2.4 && Q.at > .5)) { Q.phase = 'dur'; Q.at = 0; }
      if (Q.phase === 'dur' && Q.at > (R.rush ? .75 : 1.15) && (Q.at > 2.4 || Q.pins.every(p => !p.down || p.gone || p.tilt > 1.5 && Math.hypot(p.vx, p.vz) < .4))) this.bowlingCount(Q, R);
    }
    if (Q.phase === 'topla' && Q.at > (R.rush ? .55 : 1.0)) { if (Q.end) return; if (Q.reset) { Q.pins = rack(); Q.fresh = 1; } else Q.pins = Q.pins.filter(p => !p.down); Q.phase = 'hazir'; Q.at = 0; Q.ball = null; Q.n++; Q.tone = (Q.tone + 1) % 5; Q.steer = 0; Q.path = []; Q.boom = 0; Q.mark = null; this.say('pop', .4); }
  },
  bowlingThrow(Q, k, a) { const v = SLOW + clamp(k, 0, 1) * (FAST - SLOW); Q.ball = { x: Q.x, z: .7, vx: Math.tan(a) * v, vz: v, spin: 0 }; Q.phase = 'atis'; Q.at = 0; Q.face = a; Q.mark = Q.path.at(-1)?.x ?? null; this.say('whoosh', .9); },
  // Durunca devrilenler sayılır; sayı tur kurallarına göre puana döner.
  bowlingCount(Q, R) {
    const n = Q.pins.filter(p => p.down).length, first = Q.pins.length === 10, all = n === Q.pins.length, was = this.score, at = this.bowlingPoint(0, 1.8, FAR); Q.last = { n, strike: first && all, spare: !first && all, t: Q.t }; Q.phase = 'topla'; Q.at = 0;
    if (R.rush) { const more = all ? first ? 10 : 5 : 0; if (n) this.gain(n + more, at.x, at.y); Q.two = all || Q.two ? 0 : 1; Q.reset = !Q.two; } else { Q.rolls.push(n); const s = frames(Q.rolls).at(-1).sum; if (s > was) this.gain(s - was, at.x, at.y); const w = next(Q.rolls); Q.reset = !w || w.fresh; if (!w) { Q.end = true; this.ending = 1.8; } }
    this.series = all && first ? this.series + 1 : first ? 0 : this.series; this.bestSeries = Math.max(this.bestSeries, this.series);
    if (all) { this.banner = { t: first ? T.bowlingStrike : T.bowlingSpare, at: this.clock }; this.burst(at.x, at.y, '#ffd23a', 34, 1.2); this.say(first ? 'cheer' : 'level'); if (first) this.confetti(); } else if (n) this.say(n > 6 ? 'star' : 'catch'); else this.say('miss', .6);
  },

  // ---- çizim
  bowlingPoint(x, y, z) { if (this.deep_) return this.view.scene.point(x, y, z, this.W, this.H); const { W, H } = this, k = 3.2 / (3.2 + z), s = Math.min(W * .30, H * .34); return { x: W / 2 + x * s * k, y: H * (.30 + .56 * k) - y * s * k }; },
  bowlingDraw(x, dt = .016) {
    const Q = this.bowling_ ||= this.bowlingStart(), { W, H } = this, art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, end: this.over, rail: this.bowlingRules().rail }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.bowlingFlat(x, Q); x.restore(); if (!this.over && !this.demo) this.bowlingCard(x, Q);
  },
  // Puan tablosu: klasikte on tur, öbür sürümlerde yalnızca duran labutlar.
  bowlingCard(x, Q) {
    if (this.bowlingRules().rush || this.wait > 0) return; const { W, H } = this, tall = H > W, w = Math.min(tall ? W * .94 : W * .46, 620), c = w / 10.4, h = c * 1.15, X = tall ? (W - w) / 2 : W * .17, Y = tall ? H * .165 : H * .03, F = frames(Q.rolls), now = next(Q.rolls)?.frame ?? 9; x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 0; i < 10; i++) { const f = F[i], a = X + i * c * 1.04; x.fillStyle = i === now ? '#ffcb2ef0' : '#14102ad0'; x.beginPath(); x.roundRect(a, Y, c, h, c * .16); x.fill(); x.fillStyle = i === now ? '#1c1430' : '#fff'; x.font = `700 ${c * .30}px Rubik,system-ui,sans-serif`; let left = 10; const s = (f?.rolls || []).map(v => { const t = v === 10 && left === 10 ? 'X' : v === left ? '/' : v ? String(v) : '–'; left = v === left ? 10 : left - v; return t; }).join(' '); x.fillText(s, a + c / 2, Y + h * .28); x.font = `700 ${c * .40}px Rubik,system-ui,sans-serif`; x.fillText(f ? String(f.sum) : '', a + c / 2, Y + h * .70); } x.restore();
  },
  bowlingFlat(x, Q) {
    const { W, H } = this, P = (a, b, c) => this.bowlingPoint(a, b, c), quad = (l, c) => { x.fillStyle = c; x.beginPath(); l.forEach((q, i) => i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y)); x.fill(); }; x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = '#2b2350'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; quad([P(-2.1, 0, -.6), P(2.1, 0, -.6), P(2.1, 0, 22), P(-2.1, 0, 22)], '#3d3568'); quad([P(-LANE, 0, -.6), P(LANE, 0, -.6), P(LANE, 0, 22), P(-LANE, 0, 22)], '#e2ac6a');
    for (const p of [...Q.pins].sort((a, b) => b.z - a.z)) { const a = P(p.x, 0, p.z), b = P(p.x + p.ax * Math.sin(p.tilt) * TALL, Math.cos(p.tilt) * TALL, p.z), w = Math.abs(P(PIN, 0, p.z).x - P(0, 0, p.z).x) * 2; x.strokeStyle = '#fff'; x.lineCap = 'round'; x.lineWidth = w; x.beginPath(); x.moveTo(a.x, a.y - w / 2); x.lineTo(b.x, b.y); x.stroke(); }
    const b = Q.ball || { x: Q.x, z: .3 }, q = P(b.x, BALL, b.z), r = Math.abs(P(BALL, 0, b.z).x - P(0, 0, b.z).x); x.fillStyle = '#19c3c9'; x.beginPath(); x.arc(q.x, q.y, r, 0, TAU); x.fill(); const p = P(Q.x - .75, 0, 0), k = Math.min(W, H) * .24, n = Q.last?.strike && Q.phase === 'topla' ? 'robot-sevinc' : 'robot-merhaba'; if (hasSprite(n)) x.drawImage(sprite(n), p.x - k / 2, p.y - k, k, k);
  },
});
