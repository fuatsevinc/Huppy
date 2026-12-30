// Kutudan kutuya: maskot çocuk odasında oyuncak küplerin, kitapların ve hediye kutularının üstündedir. Basılı tutuldukça yaylanır, bırakılınca o kadar uzağa, sıradaki kutuya atlar.
// Klasik: üç can, kutular küçülür, uzaklaşır, bazısı kayar; çok beklenen kutu sallanıp devrilir. Süreli: 90 saniyede en çok puan. Sakin: büyük kutular, inilecek yer önceden görünür, düşünce can gitmez.
// Dünya: kutuların üstü y = 0. Yol iki yönde ilerler: 0 sağa (+x), 1 sola (-z). Robot 1,7 birim boyundadır. Görüntü leap3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { curled } from './swing.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const RATE = 4.6, FAR = 6.4, FLY = .56, EXACT = .30, TIRED = 9, OPEN = 1.6;   // RATE: basılı tutulan saniye başına uzaklık, FAR: en uzak atlayış, FLY: havada kalma süresi, EXACT: tam orta sayılan yarıçap, TIRED: klasikte kutunun devrilme süresi, OPEN: hediyenin açılması için beklenecek süre
// size: kutunun eni (ilk, azalış, en az). gap: iki kutunun ortaları arası (en az, en çok; en çok her kutuda artar). move: kayan kutunun en çok payı.
export const RULES = { klasik: { size: [2.3, .022, 1.25], gap: [2.9, 3.8, .035, 5.4], move: .3 }, sure: { size: [2.2, .012, 1.6], gap: [2.9, 4.0, .02, 4.9], move: .15, free: true }, sakin: { size: [2.6, 0, 2.6], gap: [3.1, 4.2, 0, 4.2], move: 0, free: true, calm: true } };
export const KINDS = ['kup', 'kitap', 'davul', 'teneke', 'puf'], ROUND = { davul: true, teneke: true, puf: true }, DIR = [[1, 0], [0, -1]];
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'leap', icon: 'kutucu', lives: 3, plain: true, ownEnd: true, load: root => import('./leap3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), modes: [{ id: 'klasik', stars: [20, 60, 130] }, { id: 'sure', how: 'leapRush', def: { lives: 0, time: 90 }, stars: [40, 90, 150] }, { id: 'sakin', how: 'leapCalm', def: { lives: 0, time: 90, calm: true }, stars: [30, 70, 120] }] });
SPRITES.push('kutucu');
// Kutunun t anındaki yeri: kayanlar yol boyunca ileri geri gider.
export const spot = (o, t) => { const k = o.amp ? Math.sin(t * o.w + o.at) * o.amp : 0; return { x: o.x + DIR[o.dir][0] * k, z: o.z + DIR[o.dir][1] * k }; };
// Ayak kutunun üstünde mi; pay: kenardan taşabilen kısım.
export const over = (o, p, x, z, pay = .16) => ROUND[o.kind] ? Math.hypot(x - p.x, z - p.z) < o.size / 2 + pay : Math.max(Math.abs(x - p.x), Math.abs(z - p.z)) < o.size / 2 + pay;

Object.assign(Game.prototype, {
  leapRules() { return RULES[this.mode?.id] || RULES.klasik; },
  leapStart() { const Q = { t: 0, no: 0, at: 0, boxes: [], x: 0, y: 0, z: 0, dir: 0, power: 0, hold: false, was: true, fly: null, fall: 0, wait: 0, land: 0, chain: 0, inv: 0, bump: 0, face: 0, best: 0 }; for (let i = 0; i < 7; i++) this.leapGrow(Q, this.leapRules()); return Q; },
  leapGrow(Q, R) {
    const n = Q.no++, r = Math.random, last = Q.boxes.at(-1), size = Math.max(R.size[2], R.size[0] - n * R.size[1]) * (n && !R.calm ? .88 + r() * .24 : 1); let dir = r() < .5 ? 0 : 1; if (Q.same >= 2 && dir === last?.dir) dir = 1 - dir; Q.same = dir === last?.dir ? (Q.same || 0) + 1 : 0; if (n < 2) dir = 0;
    const gap = n ? Math.max(R.gap[0] + r() * (Math.min(R.gap[3], R.gap[1] + n * R.gap[2]) - R.gap[0]), (size + last.size) / 2 + .75) : 0, gift = n > 3 && n % 9 === 5, o = { no: n, x: (last?.x || 0) + DIR[dir][0] * gap, z: (last?.z || 0) + DIR[dir][1] * gap, dir, size: gift ? Math.max(1.6, size) : size, kind: gift ? 'hediye' : n ? KINDS[(r() * KINDS.length) | 0] : 'kup', tone: (r() * 6) | 0, turn: r(), push: 0, tip: 0, open: 0, seen: 0 };
    if (!gift && n > 10 && !last.amp && r() < R.move * clamp((n - 10) / 30, .3, 1)) Object.assign(o, { amp: .55, w: 1.5 + r() * .5, at: r() * 6 }); Q.boxes.push(o);
  },
  // Basılı tutuyor mu: kamerada yumruk, kamerasız dokunma ya da tuş (touch.js leapHold yazar).
  leapGrip(Q, hands) { if (this.touch) return !!this.leapHold; const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; if (!h) return Q.fist && (Q.gone = (Q.gone || 0) + 1) < 8; Q.gone = 0; const k = curled(h.l); return Q.fist = Q.fist ? k < 1.42 : k < 1.24; },
  leapHere(Q) { return Q.boxes.find(o => o.no === Q.at); }, leapNext(Q) { return Q.boxes.find(o => o.no === Q.at + 1); },
  leap(dt, hands) {
    const Q = this.leap_ ||= this.leapStart(), R = this.leapRules(), grip = this.leapGrip(Q, hands), here = this.leapHere(Q), next = this.leapNext(Q); this.stars = this.mode?.stars; Q.t += dt; for (const k of ['bump', 'inv']) Q[k] = Math.max(0, Q[k] - dt); Q.land = Math.max(0, Q.land - dt * 3.5); for (const o of Q.boxes) { o.seen += dt; if (o.push && o !== here) o.push = Math.max(0, o.push - dt * 4); if (o.open) o.open += dt; if (o.tip) o.tip += dt; }
    if (this.ending > 0) { Q.power = 0; if (Q.fall) { Q.fall += dt; Q.y = Math.max(-2.2, Q.y - dt * 7); } return; }
    if (Q.fall) { Q.fall += dt; Q.vy = (Q.vy || 0) - 22 * dt; Q.y = Math.max(-2.2, Q.y + Q.vy * dt); if (Q.fall > 1.05) { const p = spot(here, Q.t); Object.assign(Q, { x: p.x, z: p.z, y: 2.4, vy: 0, fall: 0, fly: null, back: .45, wait: 0, inv: 1, was: grip }); here.tip = 0; } return; }
    if (Q.back > 0) { Q.back -= dt; const p = spot(here, Q.t); Q.x = p.x; Q.z = p.z; Q.y = Math.max(0, 2.4 * (Q.back / .45) ** .6 || 0); if (Q.back <= 0) { Q.back = 0; Q.y = 0; Q.land = 1; this.say('bonk', .5); } Q.was = grip; return; }
    if (Q.fly) { const f = Q.fly; f.t += dt; const k = clamp(f.t / FLY, 0, 1); Q.x = f.x0 + (f.x1 - f.x0) * k; Q.z = f.z0 + (f.z1 - f.z0) * k; Q.y = 4 * f.h * k * (1 - k); if (k >= 1) this.leapLand(Q, R, here, next); Q.was = grip; return; }
    // Kutunun üstünde: kayan kutu robotu da götürür.
    const p = spot(here, Q.t); if (Q.px !== undefined) { Q.x += p.x - Q.px; Q.z += p.z - Q.pz; } Q.px = p.x; Q.pz = p.z; Q.y = 0; Q.dir = next.dir; Q.wait += dt;
    if (grip && !Q.was) { Q.hold = true; Q.power = 0; this.say('tick', .8); } Q.was = grip;
    // En çok gerilen yay biraz bekler, sonra kendiliğinden atlar.
    if (Q.power >= FAR) Q.full = (Q.full || 0) + dt; else Q.full = 0; if (Q.hold && grip && Q.full < .7) { const b = Q.power; Q.power = Math.min(FAR, Q.power + RATE * dt); if (Math.floor(Q.power * 1.6) !== Math.floor(b * 1.6) && Q.power < FAR) this.chime?.(Math.floor(Q.power * 1.6), .22); here.push += (Q.power / FAR - here.push) * (1 - Math.exp(-dt * 12)); }
    else if (Q.hold) this.leapGo(Q, here, next); else here.push = Math.max(0, here.push - dt * 4);
    if (here.kind === 'hediye' && !here.open && !Q.hold && Q.at > 0 && Q.wait > OPEN) { here.open = .01; const s = this.leapPoint(Q.x, 1.4, Q.z); this.gain(5, s.x, s.y); this.burst(s.x, s.y, '#ffd23a', 26, .9); this.say('star'); }
    if (!R.free && !Q.hold && Q.wait > TIRED - 2) { here.shake = clamp((Q.wait - TIRED + 2) / 2, 0, 1); if (Math.floor(Q.wait * 4) !== Math.floor((Q.wait - dt) * 4)) this.say('tick', .6); if (Q.wait > TIRED) { here.tip = .01; here.shake = 0; this.leapFall(Q, R); } } else here.shake = 0;
  },
  // Bırakınca sıradaki kutunun, inileceği andaki ortasına doğru güç kadar uzağa atlar.
  leapGo(Q, here, next) { const p = spot(next, Q.t + FLY), dx = p.x - Q.x, dz = p.z - Q.z, d = Math.hypot(dx, dz) || 1, go = Math.max(.35, Q.power); Q.fly = { t: 0, x0: Q.x, z0: Q.z, x1: Q.x + dx / d * go, z1: Q.z + dz / d * go, h: 1.15 + go * .16 }; Q.hold = false; Q.power = 0; Q.wait = 0; here.shake = 0; this.say('whoosh', 1.1); },
  leapLand(Q, R, here, next) {
    const p = spot(next, Q.t); Q.fly = null; Q.y = 0; const d = Math.hypot(Q.x - p.x, Q.z - p.z);
    if (over(next, p, Q.x, Q.z)) {
      Q.at++; Q.px = p.x; Q.pz = p.z; Q.land = 1; Q.wait = 0; next.push = .35; const exact = d < EXACT * (R.calm ? 1.3 : 1); Q.chain = exact ? Q.chain + 1 : 0; Q.exact = exact ? Q.t : -9; const n = exact ? Math.min(6, 1 + Q.chain) : 1, s = this.leapPoint(Q.x, 2.1, Q.z); this.bestSeries = Math.max(this.bestSeries, Q.chain); this.gain(n, s.x, s.y);
      if (exact) { this.burst(s.x, this.leapPoint(Q.x, .2, Q.z).y, '#ffe27a', 14, .7); this.chime?.([0, 4, 7, 12, 16, 19][Math.min(5, Q.chain - 1)], .6); } else this.say('puck', .9); if (Q.at % 10 === 0) { this.banner = { t: String(Q.at), at: this.clock }; this.say('level'); }
      this.leapGrow(Q, R); Q.boxes = Q.boxes.filter(o => o.no > Q.at - 5); return;
    }
    const q = spot(here, Q.t); if (over(here, q, Q.x, Q.z)) { Q.px = q.x; Q.pz = q.z; Q.land = 1; Q.chain = 0; this.say('puck', .7); return; } this.leapFall(Q, R);
  },
  leapFall(Q, R) { Q.fall = .01; Q.vy = 0; Q.hold = false; Q.power = 0; Q.chain = 0; Q.bump = .6; this.shake = .18; this.say('miss', .8); if (!R.free) this.lose(1.5); },

  // ---- çizim
  // Düz çizimde eğik bakış: sağ üst +x, sol üst -z.
  leapEye() { const Q = this.leap_, a = this.leapHere(Q), b = this.leapNext(Q); return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }; },
  leapPoint(x, y, z) { if (this.deep_) return this.view.scene.point(x, y, z, this.W, this.H); const { W, H } = this, s = Math.min(W / 10.5, H / 9.5), c = this.leap_.cam || this.leapEye(), a = x - c.x, b = z - c.z; return { x: W / 2 + (a + b) * .78 * s, y: H * .56 - (a - b) * .42 * s - y * .85 * s }; },
  leapDraw(x, dt = .016) {
    const Q = this.leap_ ||= this.leapStart(), { W, H } = this, e = this.leapEye(), c = Q.cam ||= { ...e }, k = 1 - Math.exp(-dt * 3.2); c.x += (e.x - c.x) * k; c.z += (e.z - c.z) * k; const art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, end: this.ending > 0, calm: this.leapRules().calm }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.leapFlat(x, Q); x.restore();
  },
  leapFlat(x, Q) {
    const { W, H } = this, s = Math.min(W / 10.5, H / 9.5), TONE = ['#ff6b5e', '#ffb02e', '#3fbf7f', '#3f9fe8', '#a874e8', '#ff7fb2']; x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = '#d9a66e'; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    for (const o of [...Q.boxes].reverse()) { const p = spot(o, Q.t), h = o.size / 2, y = -o.push * .5, P = (a, b, c) => this.leapPoint(p.x + a * h, y + c, p.z + b * h), face = (l, c) => { x.fillStyle = c; x.beginPath(); l.forEach((q, i) => i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y)); x.fill(); }; x.save(); if (o.tip) x.globalAlpha = Math.max(0, 1 - o.tip * 2); face([P(-1, 1, 0), P(1, 1, 0), P(1, 1, -1.8), P(-1, 1, -1.8)], '#a8763f'); face([P(-1, 1, 0), P(-1, -1, 0), P(-1, -1, -1.8), P(-1, 1, -1.8)], '#8a5f32'); face([P(-1, -1, 0), P(1, -1, 0), P(1, 1, 0), P(-1, 1, 0)], TONE[o.tone]); x.restore(); }
    const p = this.leapPoint(Q.x, Q.y, Q.z), k = s * 1.9, q = 1 - .3 * Q.power / FAR; if (hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), p.x - k / 2, p.y - k * .95 * q, k, k * q);
  },
});
