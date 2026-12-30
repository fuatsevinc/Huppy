// Kancalı robot: maskot ipini balonların altındaki halkaya takar, sallanır, bırakınca sıradaki halkaya uçar. Oyuncu tek şey yapar: ipi tutar ya da bırakır.
// Klasik: üç can, halkalar seyrekleşir, bazısı kayar, bazısı çatlaktır. Süreli: 90 saniyede en uzağa. Sakin: halkalar yakındır, altta zıplatan çiçekler bekler.
// Dünya: x ileri, y yukarı, su yüzü y = 0; robot 1,7 birim boyundadır, x ve y belinin yeridir. Görüntü swing3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const PULL = 15, REACH = 6.4, ROPE = [2.5, 3.5], TIRED = 7, WEAK = 2.6, FLOWER = 13.5, STEP = 1 / 240;   // REACH: ipin yetişme uzaklığı. ROPE: sallanırken ipin boyu. TIRED: ip bu kadar saniye sonra kopar, WEAK çatlak halkada.
const WIDE = 1.22, BEST = 2 * PULL * ROPE[1] * (1 - Math.cos(WIDE));   // salınım her yanda en çok WIDE açıya çıkar
// gap: halkalar arası (ilk, artış, en çok). move, weak: kayan ve çatlak halkanın en çok payı. bloom: altta çiçek olma payı (ilk, en az).
export const RULES = { klasik: { gap: [5.4, .055, 10.2], move: .35, weak: .3, bloom: [.6, .06] }, sure: { gap: [5.6, .03, 7.8], move: .2, weak: 0, bloom: [.6, .3], free: true }, sakin: { gap: [5.0, .006, 5.6], move: 0, weak: 0, bloom: [1, 1], free: true, calm: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'swing', icon: 'kanca', lives: 3, plain: true, ownEnd: true, load: root => import('./swing3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [40, 110, 220] }, { id: 'sure', how: 'swingRush', def: { lives: 0, time: 90 }, stars: [60, 120, 170] }, { id: 'sakin', how: 'swingCalm', def: { lives: 0, time: 90, calm: true }, stars: [60, 130, 200] }] });
SPRITES.push('kanca', 'pil');
// Halkanın o andaki yeri: kayanlar ray üstünde ileri geri gider.
export const ringX = (q, t) => q.amp ? q.x + Math.sin(t * q.v + q.at) * q.amp : q.x;
// Elin ne kadar yumulu olduğu: parmak uçlarının bileğe uzaklığı, parmak köklerininkine bölünür. Açık elde 1,7, yumrukta 1 dolayındadır.
export const curled = l => { const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0)); let s = 0; for (const m of [5, 9, 13, 17]) s += d(l[m + 3], l[0]) / (d(l[m], l[0]) || 1e-6); return d(l[9], l[0]) < 1e-3 ? 9 : s / 4; };

Object.assign(Game.prototype, {
  swingRules() { return RULES[this.mode?.id] || RULES.klasik; },
  swingStart() { const Q = { t: 0, x: 0, y: 0, vx: 0, vy: 0, a: -.95, w: 0, len: 3.2, on: null, held: 0, auto: true, was: false, flip: 0, spin: 0, best: 0, chain: 0, lift: 0, inv: 0, splash: 0, face: 1, no: 0, at: Math.random() * 99, from: { x: 0, y: 7.8 }, rings: [], cells: [], hoops: [], blooms: [] }; this.swingGrow(Q, this.swingRules()); Q.on = Q.rings[0]; this.swingPin(Q); return Q; },
  // Sıradaki halka her zaman yetişilecek yerdedir; çatlak halka art arda gelmez, ilk altı halka sabittir.
  swingGrow(Q, R) {
    while (Q.from.x < Q.x + 46) {
      const n = Q.no++, r = Math.random, hard = clamp(n / 50, 0, 1), gap = n ? Math.min(R.gap[2], R.gap[0] + n * R.gap[1]) * (.9 + r() * .2) : 0, x = Q.from.x + gap, y = n ? clamp(Q.from.y + (r() * 2 - 1) * (R.calm ? .5 : 1.3), 6.8, 8.7) : 7.8, p = r(), kind = n > 6 && p < R.weak * hard && !Q.wasWeak ? 'catlak' : n > 5 && p > 1 - R.move * (.4 + .6 * hard) ? 'kayan' : 'halka', q = { no: n, x, y, kind, gone: 0, pull: 0 }; if (kind === 'kayan') Object.assign(q, { amp: .9, v: 1.1 + hard * .5, at: r() * 9 }); Q.wasWeak = kind === 'catlak'; Q.rings.push(q);
      if (n) { const mx = (x + Q.from.x) / 2; if (n % 5 === 4) Q.hoops.push({ x: mx + .3, y: Math.min(y, Q.from.y) - 1.7 - r() * .5, done: false }); else if (n % 2) Q.cells.push({ x: mx - .5, y: Math.min(y, Q.from.y) - 2.1 }, { x: mx + .7, y: Math.min(y, Q.from.y) - 1.9 }); if (r() < Math.max(R.bloom[1], R.bloom[0] - n * .012)) Q.blooms.push({ x: mx + 1 + (r() - .5) * .8, y: .95, w: R.calm ? 2 : 1.45, push: 0, at: r() * 9 }); }
      Q.from = { x, y };
    }
    const back = Math.min(Q.x, Q.home?.x ?? Q.x) - 18; for (const k of ['rings', 'cells', 'hoops', 'blooms']) Q[k] = Q[k].filter(o => !o.got && o.x > back);
  },
  // İp gerginken robotun yeri halkaya bağlıdır. a: ipin düşeyle açısı, ileri artı.
  swingPin(Q) { const o = Q.on, x = ringX(o, Q.t), v = o.amp ? Math.cos(Q.t * o.v + o.at) * o.amp * o.v : 0; Q.x = x + Math.sin(Q.a) * Q.len; Q.y = o.y - Math.cos(Q.a) * Q.len; Q.vx = Math.cos(Q.a) * Q.len * Q.w + v; Q.vy = Math.sin(Q.a) * Q.len * Q.w; },
  // Kamerada el yumulunca ip tutulur, açılınca bırakılır. Kamerasız basılı tutulur (touch.js swingHold yazar).
  swingGrip(Q, hands) { if (this.touch) return !!this.swingHold; const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; if (!h) return false; const k = curled(h.l); Q.fist = Q.fist ? k < 1.42 : k < 1.24; return Q.fist; },
  swing(dt, hands) {
    const Q = this.swing_ ||= this.swingStart(), R = this.swingRules(); this.stars = this.mode?.stars; const grip = this.swingGrip(Q, hands); Q.t += dt; Q.inv = Math.max(0, Q.inv - dt); Q.splash = Math.max(0, Q.splash - dt); this.swingGrow(Q, R);
    for (const q of Q.rings) { q.pull += ((q === Q.on ? 1 : 0) - q.pull) * (1 - Math.exp(-dt * 12)); if (q.gone && (q.gone += dt) > 3.5 && q !== Q.on) q.gone = 0; } for (const b of Q.blooms) b.push = Math.max(0, b.push - dt * 1.8);
    if (this.ending > 0) { Q.on = null; Q.y = Math.max(-2.4, Q.y - dt * 3); return; }
    // Suya düşünce ip robotu son halkasına çeker, orada kendiliğinden sallanır.
    if (Q.lift > 0) { Q.lift -= dt; const o = Q.home, k = 1 - Math.exp(-dt * 5), x = ringX(o, Q.t) - Math.sin(.95) * 3.2, y = o.y - Math.cos(.95) * 3.2; Q.x += (x - Q.x) * k; Q.y += (y - Q.y) * k; Q.vx = Q.vy = 0; if (Q.lift <= 0) { Object.assign(Q, { on: o, a: -.95, w: 0, len: 3.2, held: 0, auto: true, inv: 1, was: grip }); o.gone = 0; this.swingPin(Q); } return; }
    if (grip && !Q.was && Q.auto && Q.on) Q.auto = false; if (!grip && Q.on && !Q.auto) this.swingFree(Q); Q.was = grip;
    if (grip && !Q.on) this.swingHook(Q);
    for (let left = Math.min(dt, .05); left > 1e-6; left -= STEP) { const h = Math.min(STEP, left); if (Q.on) { Q.len += (clamp(Q.len, ROPE[0], ROPE[1]) - Q.len) * (1 - Math.exp(-h * 5)); Q.w -= PULL / Q.len * Math.sin(Q.a) * h; const e = (Q.w * Q.len) ** 2 + 2 * PULL * Q.len * (1 - Math.cos(Q.a)); Q.w += (e < BEST * Q.len / ROPE[1] ? Math.sign(Q.w || 1) * 2.4 / Q.len : -Math.sign(Q.w) * 1.2 / Q.len) * h; Q.a += Q.w * h; if (Math.abs(Q.a) > WIDE + .12) { Q.a = Math.sign(Q.a) * (WIDE + .12); Q.w = 0; } this.swingPin(Q); } else { Q.vy -= PULL * h; Q.x += Q.vx * h; Q.y += Q.vy * h; } }
    if (Q.on) { Q.held += dt; const max = Q.on.kind === 'catlak' ? WEAK : R.free ? 1e9 : TIRED; Q.weak = clamp((Q.held - max + 1.6) / 1.6, 0, 1); if (Q.weak && Math.floor(Q.held * 5) !== Math.floor((Q.held - dt) * 5)) this.say('tick', .7); if (Q.held > max) { const p = this.swingPoint(ringX(Q.on, Q.t), Q.on.y); this.burst(p.x, p.y, '#ffb35a', 14); this.say('slice', .7); Q.on.gone = .01; Q.on = null; Q.auto = false; } } else { Q.weak = 0; Q.spin += dt; Q.flip += (Q.vx * .55 - 1.5) * dt; }
    if (Math.abs(Q.vx) > 1.2) Q.face = Math.sign(Q.vx); this.swingTake(Q); if (!Q.on && Q.vy < 0) for (const b of Q.blooms) if (Math.abs(b.x - Q.x) < b.w * .5 + .45 && Q.y - .85 < b.y && Q.y > b.y - .4) { const o = this.swingAhead(Q, true); b.push = 1; Q.y = b.y + .85; Q.vy = FLOWER; Q.vx = o ? clamp((ringX(o, Q.t) - 1.2 - Q.x) / 1.15, 1.5, 6) : 4; Q.flip = Q.spin = 0; this.say('bounce', 1.1); break; }
    if (Q.y < .2) this.swingFall(Q, R);
  },
  // Takılacak halka: ileride ve ipin yettiği yerde olanların en uygunu.
  swingAhead(Q, any) { let best = null, low = 1e9; for (const o of Q.rings) { if (o.gone) continue; const dx = ringX(o, Q.t) - Q.x, dy = o.y - Q.y, d = Math.hypot(dx, dy); if (dx < (any ? .5 : -1.2) || dy < .8 || !any && d > REACH) continue; const c = Math.abs(dx - 2.6) + (o === Q.last && Q.spin < .5 ? 9 : 0) + (dx < 0 ? 2 : 0); if (c < low) { low = c; best = o; } } return best; },
  swingHook(Q) {
    const o = this.swingAhead(Q); if (!o || o === Q.last && Q.spin < .35) return; const dx = Q.x - ringX(o, Q.t), dy = o.y - Q.y, v = Math.hypot(Q.vx, Q.vy); Q.len = Math.hypot(dx, dy); Q.a = Math.atan2(dx, dy); const along = Q.vx * Math.cos(Q.a) + Q.vy * Math.sin(Q.a); Q.w = (along >= 0 || Q.vx > 0 ? 1 : -1) * Math.max(Math.abs(along), Math.min(v * .8, 7)) / Q.len; const top = Math.sqrt(Math.max(1, BEST - 2 * PULL * Q.len * (1 - Math.cos(Q.a)))) / Q.len; Q.w = clamp(Q.w, -top, top); Q.on = o; Q.last = o; Q.held = 0; Q.auto = false; Q.flip = 0; this.say('puck', 1.1);
    if (o.no > Q.best) { const n = o.no - Q.best, p = this.swingPoint(ringX(o, Q.t), o.y + .6); Q.best = o.no; Q.chain = Q.spin < 1.4 ? Q.chain + 1 : 1; this.bestSeries = Math.max(this.bestSeries, Q.chain); this.gain(n, p.x, p.y); if (o.no % 10 === 0) { this.banner = { t: String(o.no), at: this.clock }; this.say('level'); } }
  },
  // Bırakınca robot gittiği yöne uçar; ileri doğru bırakmak biraz hız katar.
  swingFree(Q) { const k = Q.w > 0 && Q.a > .1 ? 1.14 : 1; Q.vx *= k; Q.vy *= k; if (Q.vx > 0 && Q.a > .1) Q.vy += .8; Q.last = Q.on; Q.on = null; Q.auto = false; Q.spin = Q.flip = 0; this.say('whoosh', .9); },
  swingTake(Q) {
    for (const c of Q.cells) if (Math.hypot(c.x - Q.x, c.y - Q.y) < 1.35) { c.got = true; const p = this.swingPoint(c.x, c.y); this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 9, .6); this.say('catch', 1.1); }
    for (const c of Q.hoops) if (!c.done && Math.abs(c.x - Q.x) < .45 && Math.abs(c.y - Q.y) < 1.45) { c.done = true; c.t = Q.t; const p = this.swingPoint(c.x, c.y); this.gain(5, p.x, p.y); this.burst(p.x, p.y, '#ffd23a', 16); this.say('star'); }
  },
  swingFall(Q, R) { const p = this.swingPoint(Q.x, .2); this.burst(p.x, p.y, '#bfe9ff', 22); this.say('splash'); Q.splash = 1; Q.dropX = Q.x; Q.chain = 0; Q.lift = 1.3; Q.y = -.6; Q.on = null; const l = Q.rings.filter(o => o.x < Q.x + 3 && o.no <= Math.max(Q.best, 0)); Q.home = l.find(o => o.no === Q.best) || l.at(-1) || Q.rings[0]; if (R.free) return; this.shake = .2; if (this.lives <= 1) Q.lift = 0; this.lose(1.3); },

  // ---- çizim
  // Ekranın dünyadaki yeri: s bir birimin pikseli, base su yüzünün ekrandaki yeri.
  swingPlace() { const { W, H } = this, s = Math.min(H / 12.3, W / 10.8); return { s, x: W * (W > H ? .36 : .40), base: H - Math.max(1.1 * s, (H - 11.2 * s) * .52) }; },
  swingPoint(x, y) { if (this.deep_) return this.view.scene.point(x, y, this.W, this.H); const P = this.swingPlace(); return { x: P.x + (x - (this.swing_?.cam ?? 0)) * P.s, y: P.base - y * P.s }; },
  swingDraw(x, dt = .016) {
    const Q = this.swing_ ||= this.swingStart(), { W, H } = this, to = Q.on ? ringX(Q.on, Q.t) + Math.sin(Q.a) * 1.1 : Q.x; Q.cam = (Q.cam ?? to) + (to - (Q.cam ?? to)) * (1 - Math.exp(-dt * (Q.on ? 3.2 : 5))); const aim = !Q.on && !Q.lift ? this.swingAhead(Q) : null, art = this.view?.scene?.render?.({ Q, V: this.swingPlace(), W, H, t: this.clock, dt, aim, end: this.ending > 0 }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.swingFlat(x, Q, aim); x.restore();
  },
  swingFlat(x, Q, aim) {
    const { W, H } = this, P = this.swingPlace(), s = P.s, at = (a, b) => this.swingPoint(a, b), g = x.createLinearGradient(0, 0, 0, P.base); g.addColorStop(0, '#6fb7ea'); g.addColorStop(.6, '#ffd9a8'); g.addColorStop(1, '#d98a55'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#b8623a'; x.beginPath(); x.moveTo(0, P.base); for (let i = 0; i <= 24; i++) x.lineTo(i / 24 * W, P.base - s * (4 + 1.6 * Math.sin((Q.cam * .4 + i) * .9) + .8 * Math.sin((Q.cam * .4 + i) * 2.3))); x.lineTo(W, P.base); x.fill(); x.fillStyle = '#2f9db0'; x.fillRect(0, P.base, W, H - P.base); x.globalAlpha = 1;
    for (const b of Q.blooms) { const p = at(b.x, b.y - b.push * .3); x.fillStyle = '#8a4a2c'; x.fillRect(p.x - s * .4, p.y, s * .8, P.base - p.y); x.fillStyle = '#ff5f8f'; x.beginPath(); x.ellipse(p.x, p.y, b.w * .6 * s, s * .28, 0, 0, TAU); x.fill(); } for (const c of Q.hoops) { const p = at(c.x, c.y); x.strokeStyle = c.done ? '#fff6' : '#ffc93a'; x.lineWidth = s * .16; x.beginPath(); x.ellipse(p.x, p.y, s * .4, s * 1.3, 0, 0, TAU); x.stroke(); } for (const c of Q.cells) { const p = at(c.x, c.y), k = s * .9; x.drawImage(sprite('pil'), p.x - k / 2, p.y - k / 2, k, k); }
    for (const o of Q.rings) { if (o.gone) continue; const p = at(ringX(o, Q.t), o.y); x.fillStyle = '#6b4226'; x.fillRect(p.x - s * .15, p.y - s * 1.1, s * .3, s * .9); x.strokeStyle = o.kind === 'catlak' ? '#ff7a4a' : o === aim ? '#fff' : '#2ee6d6'; x.lineWidth = s * .13; x.beginPath(); x.arc(p.x, p.y, s * .3, 0, TAU); x.stroke(); }
    const p = at(Q.x, Q.y), k = s * 1.9; if (Q.on) { const o = at(ringX(Q.on, Q.t), Q.on.y); x.strokeStyle = INK; x.lineWidth = s * .08; x.beginPath(); x.moveTo(o.x, o.y); x.lineTo(p.x, p.y - s * .5); x.stroke(); } x.save(); x.translate(p.x, p.y); x.rotate(Q.on ? -Q.a * .6 : 0); if (hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), -k / 2, -k / 2, k, k); x.restore();
  },
});
