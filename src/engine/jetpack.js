// Roket çantası: maskot deniz altındaki cam koridorda koşar, sırtındaki roketle yükselir, pil toplar, elektrikli çubuklardan ve bakım dronlarından kaçar.
// Klasik: üç can, hız artar. Süreli: 90 saniyede en çok pil. Sakin: yavaş ve seyrek engel, çarpınca can gitmez.
// Dünya: x ileri (Q.d robotun yeri), y tabandan yukarı, robot 1,7 birim boyundadır ve y ayağının yeridir. Görüntü jetpack3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const HIGH = 8.6, MID = .86, BODY = .46, TOP = HIGH - 1.8, PUSH = 27, PULL = 21, FREE = 3.3;   // HIGH: koridorun boyu. MID: robotun ortası. TOP: ayağın çıkabildiği en üst yer. FREE: engelin yanında kalan en az boşluk
// v: hız (ilk, saniyede artış, en çok). space: engellerin arası (ilk, azalış, en az). turn, drone: dönen çubuğun ve dronun en çok payı.
export const RULES = { klasik: { v: [6.4, .05, 13], space: [16, .09, 9.5], turn: .3, drone: .3 }, sure: { v: [8.4, .035, 11.5], space: [13, .03, 10], turn: .2, drone: .2, free: true }, sakin: { v: [5.6, .008, 6.4], space: [17, 0, 17], turn: 0, drone: 0, free: true, calm: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'jetpack', icon: 'roketli', lives: 3, plain: true, ownEnd: true, load: root => import('./jetpack3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil', 'miknatis', 'yıldız'], modes: [{ id: 'klasik', stars: [60, 200, 450] }, { id: 'sure', how: 'jetpackRush', def: { lives: 0, time: 90 }, stars: [180, 340, 480] }, { id: 'sakin', how: 'jetpackCalm', def: { lives: 0, time: 90, calm: true }, stars: [80, 160, 250] }] });
SPRITES.push('roketli', 'pil', 'miknatis');
// Çubuğun iki ucu: dönenler ortasının çevresinde yavaşça döner.
export const ends = (o, t) => { const a = o.a + (o.w ? o.w * t : 0), c = Math.cos(a) * o.l / 2, s = Math.sin(a) * o.l / 2; return [o.x - c, o.y - s, o.x + c, o.y + s]; };
const far = (px, py, [ax, ay, bx, by]) => { const dx = bx - ax, dy = by - ay, k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - ax - dx * k, py - ay - dy * k); };
// Pil dizilişleri: [ileri, yukarı] noktaları.
const PATHS = [() => Array.from({ length: 8 }, (_, i) => [i * .95, 0]), () => Array.from({ length: 11 }, (_, i) => [i * .85, 1.3 * Math.sin(i * .62)]), () => Array.from({ length: 12 }, (_, i) => [(i % 6) * .95, i < 6 ? 0 : 1]), () => [[1, 0], [0, 1], [2, 1], [-.4, 2], [1, 1.7], [2.4, 2], [.2, 2.8], [1.8, 2.8]].map(([a, b]) => [a * 1.05, b * .95 - 1.3]), () => Array.from({ length: 9 }, (_, i) => [i * .9, 1.7 * Math.sin(i / 8 * Math.PI) - .8])];

Object.assign(Game.prototype, {
  jetpackRules() { return RULES[this.mode?.id] || RULES.klasik; },
  jetpackStart() { return { t: 0, d: 0, v: 0, y: 0, vy: 0, on: false, fire: 0, run: 0, bars: [], cells: [], drones: [], gifts: [], no: 0, made: 24, free: 1.5, chain: 0, mark: 0, inv: 0, bump: 0, shield: false, magnet: 0, land: 0, down: false }; },
  // Yeni engel her zaman bir yanında geçecek yer bırakır; her üç çubuktan biri tabana yakındır, koşan robot da uçmak zorunda kalır.
  jetpackGrow(Q, R) {
    while (Q.made < Q.d + 34) {
      const n = Q.no++, r = Math.random, hard = clamp(n / 45, 0, 1), x = Q.made, p = r(); let hole;
      if (n > 5 && p < R.drone * (.4 + .6 * hard)) { Q.drones.push({ x: x + 22, y: clamp(Q.y + MID + (r() - .5) * 2.4, 1, HIGH - 1), v: 4.5 + 2.5 * hard, warn: 1.5, at: r() * 9 }); hole = 1.5 + r() * 5; }
      else { const spin = n > 9 && p > 1 - R.turn * (.4 + .6 * hard), a = spin ? r() * TAU : [Math.PI / 2, 0, Math.PI / 4, -Math.PI / 4][(r() * 4) | 0], l = R.calm ? 2.3 : spin ? 3.2 : 1.9 + r() * .5 + r() * 1.9 * hard, half = spin ? l / 2 : Math.abs(Math.sin(a)) * l / 2, low = n % 3 === 0; let y = low ? half + .55 : half + .5 + r() * (HIGH - 2 * half - 1); if (y - half < FREE && HIGH - y - half < FREE) y = r() < .5 ? HIGH - FREE - half : FREE + half; if (low) y = half + .55; y = clamp(y, half + .4, HIGH - half - .4); Q.bars.push({ no: n, x, y, a, l, w: spin ? (r() < .5 ? -1 : 1) * (.9 + hard * .7) : 0, off: 0 }); hole = HIGH - y - half > y - half ? (HIGH + y + half) / 2 : (y - half) / 2; }
      const space = Math.max(R.space[2], R.space[0] - n * R.space[1]) * (.9 + r() * .2), mid = clamp((hole + Q.free) / 2, 2, HIGH - 2); if (n % 9 === 7) Q.gifts.push({ x: x + space / 2, y: mid, kind: n % 18 === 7 ? 'kalkan' : 'miknatis' }); else for (const [a, b] of PATHS[(r() * PATHS.length) | 0]()) Q.cells.push({ x: x + 2.6 + a * Math.min(1, (space - 5) / 8), y: clamp(mid + b, .8, HIGH - .9) }); Q.free = hole; Q.made += space;
    }
    const back = Q.d - 12; for (const k of ['bars', 'cells', 'drones', 'gifts']) Q[k] = Q[k].filter(o => !o.got && o.x > back);
  },
  // Kamerada robot elin yüksekliğine çıkar. Kamerasız basılı tutmak roketi yakar (touch.js jetpackFire yazar).
  jetpackAim(Q, hands) { const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; return h ? clamp((.80 - h.c.y / this.H) / .58, 0, 1) * TOP : null; },
  jetpack(dt, hands) {
    const Q = this.jetpack_ ||= this.jetpackStart(), R = this.jetpackRules(); this.stars = this.mode?.stars; Q.t += dt; Q.inv = Math.max(0, Q.inv - dt); Q.bump = Math.max(0, Q.bump - dt); Q.magnet = Math.max(0, Q.magnet - dt); Q.land = Math.max(0, Q.land - dt * 4); const dead = this.ending > 0;
    const top = Math.min(R.v[2], R.v[0] + Q.t * R.v[1]) * (Q.bump > 0 ? .45 : 1); Q.v += ((dead ? 0 : top) - Q.v) * (1 - Math.exp(-dt * (dead ? 1.6 : 3))); Q.d += Q.v * dt; let on = false;
    if (dead) Q.vy -= PULL * dt; else if (this.touch) { on = !!this.jetpackFire; Q.vy = clamp(Q.vy + (on ? PUSH : -PULL) * dt, -10, 8.4); } else { const want = this.jetpackAim(Q, hands); if (want === null) Q.vy = Math.max(-10, Q.vy - PULL * dt); else { const v = clamp((want - Q.y) * 6, -9, 8); Q.vy += (v - Q.vy) * (1 - Math.exp(-dt * 10)); on = Q.y > .05 && Q.vy > -2 || v > 1; } }
    Q.on = on; Q.fire += ((on ? 1 : 0) - Q.fire) * (1 - Math.exp(-dt * 14)); const air = Q.y > .02; Q.y += Q.vy * dt; if (Q.y > TOP) { Q.y = TOP; Q.vy = Math.min(0, Q.vy); } if (Q.y <= 0) { if (air && Q.vy < -3) { Q.land = 1; this.say('bonk', .5); } Q.y = 0; Q.vy = Math.max(0, Q.vy); } if (Q.y < .02) Q.run += Q.v * dt; if (on && Math.floor(Q.t * 5) !== Math.floor((Q.t - dt) * 5)) this.say('whoosh', .45);
    if (dead) return; this.jetpackGrow(Q, R); const x = Q.d, y = Q.y + MID;
    for (const c of Q.cells) { const dx = x - c.x, dy = y - c.y, q = Math.hypot(dx, dy); if (Q.magnet && q < 4.5) { c.x += dx / q * dt * 17; c.y += dy / q * dt * 17; } if (q < 1.15) { c.got = true; Q.chain++; this.bestSeries = Math.max(this.bestSeries, Q.chain); const p = this.jetpackPoint(0, c.y); this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 5, .5); this.chime?.([0, 2, 4, 7, 9, 12][Q.chain % 6], .5); } else if (c.x < x - 1.5 && !c.miss) { c.miss = true; Q.chain = 0; } }
    for (const c of Q.gifts) if (Math.hypot(c.x - x, c.y - y) < 1.4) { c.got = true; if (c.kind === 'kalkan') Q.shield = true; else Q.magnet = 8; const p = this.jetpackPoint(0, c.y); this.burst(p.x, p.y, '#7de3ff', 18); this.say('star'); }
    for (const o of Q.bars) if (!o.off && far(x, y, ends(o, Q.t)) < BODY + .12) { this.jetpackHit(Q, R, o); break; }
    for (const o of Q.drones) { if (o.warn > 0) { o.warn -= dt; o.x = Math.max(o.x, x + 21); o.y += clamp(y - o.y, -1.6 * dt, 1.6 * dt); if (Math.floor(o.warn * 4) !== Math.floor((o.warn + dt) * 4)) this.say('tick', 1.3); continue; } o.x -= o.v * dt; if (!o.off && Math.hypot(o.x - x, o.y - y) < BODY + .5) this.jetpackHit(Q, R, o); } for (const o of [...Q.bars, ...Q.drones]) if (o.off) o.off += dt;
    const m = Math.floor(Q.d / 100); if (m > Q.mark) { Q.mark = m; this.gain(5, this.W / 2, this.H * .3); this.banner = { t: `${m * 100} m`, at: this.clock }; this.say('level'); }
  },
  jetpackHit(Q, R, o) {
    if (Q.inv > 0 || this.ending > 0) return; o.off = .01; const p = this.jetpackPoint(0, Q.y + MID); this.burst(p.x, p.y, '#9fe8ff', 20); if (Q.shield) { Q.shield = false; Q.inv = 1; this.say('pop', .7); return; } Q.chain = 0; Q.bump = .7; Q.inv = 1.8; this.shake = .25; this.say('buzz', .8); if (!R.free) this.lose(1.6);
  },

  // ---- çizim
  // Ekranın dünyadaki yeri: s bir birimin pikseli, x robotun durduğu yer, base tabanın ekrandaki yeri.
  jetpackPlace() { const { W, H } = this, s = Math.min(H / 10.2, W / 9.4); return { s, x: W * (W > H ? .27 : .26), base: H / 2 + (HIGH / 2 + .05) * s }; },
  jetpackPoint(x, y) { if (this.deep_) return this.view.scene.point(x + this.jetpack_.d, y, this.W, this.H); const P = this.jetpackPlace(); return { x: P.x + x * P.s, y: P.base - y * P.s }; },
  jetpackDraw(x, dt = .016) {
    const Q = this.jetpack_ ||= this.jetpackStart(), { W, H } = this; if (!Q.no) this.jetpackGrow(Q, this.jetpackRules()); const art = this.view?.scene?.render?.({ Q, V: this.jetpackPlace(), W, H, t: this.clock, dt, end: this.ending > 0 }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.jetpackFlat(x, Q); x.restore();
    // Dron gelmeden önce sağ kenarda uyarı yanıp söner.
    for (const o of Q.drones) if (o.warn > 0 && !this.over) { const p = this.jetpackPoint(0, o.y), r = this.U * .045 * (1 + .15 * Math.sin(this.clock * 16)), X = W - this.U * .09; x.fillStyle = '#ff3b3b'; x.strokeStyle = '#fff'; x.lineWidth = r * .16; x.beginPath(); x.arc(X, p.y, r, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.fillRect(X - r * .11, p.y - r * .55, r * .22, r * .62); x.beginPath(); x.arc(X, p.y + r * .38, r * .14, 0, TAU); x.fill(); }
  },
  jetpackFlat(x, Q) {
    const { W, H } = this, P = this.jetpackPlace(), s = P.s, at = (a, b) => this.jetpackPoint(a - Q.d, b), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1f8fd0'); g.addColorStop(1, '#0b3a6e'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#5d6a86'; const a = at(0, 0), b = at(0, HIGH); x.fillRect(0, a.y, W, H); x.fillRect(0, 0, W, b.y); x.fillStyle = '#7d8cab'; for (let i = -1; i < 6; i++) x.fillRect(P.x + (i * 6 - Q.d % 6) * s, b.y, s * .5, a.y - b.y); x.globalAlpha = 1;
    for (const c of Q.cells) { const p = at(c.x, c.y), k = s * .8; x.drawImage(sprite('pil'), p.x - k / 2, p.y - k / 2, k, k); } for (const c of Q.gifts) { const p = at(c.x, c.y); x.fillStyle = c.kind === 'kalkan' ? '#7de3ff' : '#ff5a6e'; x.beginPath(); x.arc(p.x, p.y, s * .5, 0, TAU); x.fill(); }
    for (const o of Q.bars) { if (o.off) continue; const e = ends(o, Q.t), p = at(e[0], e[1]), q = at(e[2], e[3]); x.strokeStyle = '#ffe14d'; x.lineWidth = s * .22; x.lineCap = 'round'; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke(); x.fillStyle = '#ff7a2e'; for (const k of [p, q]) { x.beginPath(); x.arc(k.x, k.y, s * .28, 0, TAU); x.fill(); } } for (const o of Q.drones) { if (o.off || o.warn > 0) continue; const p = at(o.x, o.y); x.fillStyle = '#ff5a3c'; x.beginPath(); x.arc(p.x, p.y, s * .5, 0, TAU); x.fill(); }
    const p = at(Q.d, Q.y), k = s * 1.9; if (Q.fire > .1) { x.fillStyle = '#ffb52e'; x.beginPath(); x.moveTo(p.x - s * .6, p.y - s * .6); x.lineTo(p.x - s * .2, p.y - s * .6); x.lineTo(p.x - s * .4, p.y + s * Q.fire * .7); x.fill(); } if (Q.shield) { x.strokeStyle = '#7de3ff'; x.lineWidth = s * .08; x.beginPath(); x.arc(p.x, p.y - s * .85, s * 1.15, 0, TAU); x.stroke(); } if (hasSprite('robot-merhaba') && !(Q.inv > 0 && this.clock * 12 % 2 < .7)) x.drawImage(sprite('robot-merhaba'), p.x - k / 2, p.y - k * .95, k, k);
  },
});
