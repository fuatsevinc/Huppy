// Yolculuk sürümünün siparişleri ve bölümleri slice-trip.js içindedir.
// Meyve kes: alttan fırlayan meyveler parmak savrularak ikiye bölünür.
// Klasik: üç can, kaçan meyve ve bomba can götürür. Süre: 60 saniye, kaçan meyve cezasızdır; buz, meyve yağmuru ve dev karpuz gelir. Sakin: küçükler için iri ve yavaş meyveler, bütün parmaklar keser, bomba yok.
import { T, fill } from '../i18n/oyun.js';
import { FRUIT, Game } from './games.js';
import { FLESH, gustAt, wayOk } from './slice-trip.js';
import './balloons.js';
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pick = a => a[Math.random() * a.length | 0], KINDS = Object.keys(FRUIT), TIPS = [4, 8, 12, 16, 20];
const segD = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
// G: yer çekimi, speed: kesmek için gereken hız (ikisi de U ile), hard: kaç saniyede en zora çıkar, bomb: bomba payı.
export const RULES = {
  klasik: { G: .95, r: .085, speed: .9, wait: [1.3, 2.1], many: 3, hard: 70, bomb: .16, calm: 6, tips: [8] },
  sure: { G: .95, r: .085, speed: .9, wait: [.95, 1.5], many: 4, hard: 60, bomb: .13, calm: 5, tips: [8], gifts: [8, 20, 33, 47], big: [27, 52] },
  sakin: { G: .42, r: .13, speed: .3, wait: [1.5, 2.2], many: 2, hard: Infinity, bomb: 0, calm: 0, tips: TIPS },
};
export const FROST = 5, RAIN = 3.5, GIANT = 3;   // buzun, meyve yağmurunun ve dev karpuzun süresi, saniye

Object.assign(Game.prototype, {
  sliceRules() { return this.mode?.id === 'yolculuk' ? this.sliceTripRules() : RULES[this.mode?.id] || RULES.klasik; },
  sliceStart() {
    // Sürümler gelmeden önceki rekor klasik sürümde kalır.
    if (this.mode?.id === 'klasik') this.best = Math.max(this.best, Game.best(Game.key('slice', null, null, this.touch)));
    return { wave: 0, lost: -1, gift: 0, big: 0, turn: Math.random() * 2 | 0, frost: 0, rain: 0, drip: 0, stains: [], hidden: new Set() };
  },
  // İki atışın havadaki en yakın hâli: 1 ise birbirine değer.
  sliceGap(a, others, G, r) {
    const { H } = this; let best = 9;
    for (const o of others) for (let t = 0; t < 6; t += .08) { const ay = a.y + a.vy * t + G * t * t / 2, by = o.held ? o.y : o.y + o.vy * t + G * t * t / 2; if (ay > H + r && t > .5) break; if (ay < H && by < H) best = Math.min(best, Math.hypot(a.x + a.vx * t - o.x - (o.held ? 0 : o.vx * t), ay - by) / (r + o.r)); }
    return best;
  },
  sliceThrow(kind, side = 0) {
    const { U, W, H } = this, R = this.sliceRules(), G = U * R.G, giant = kind === 'dev', r = U * (giant ? .2 : R.r), pad = r + U * .05;
    if (side) { const x = side < 0 ? -r : W + r, y = rnd(H * .45, H * .7); this.items.push({ kind, r, x, y, vx: -side * W * rnd(.42, .6), vy: -U * rnd(.45, .62), a: rnd(0, 6), spin: rnd(-3, 3), free: true, wave: -2 }); return; }
    // En üst noktası puanın ve düğmelerin altında kalmasın: köşeye giden meyve daha alçak fırlar.
    const aim = () => { const x = giant ? W / 2 : rnd(Math.max(pad, W * .15), Math.min(W - pad, W * .85)), pull = (W / 2 - x) * rnd(.1, .4), corner = W < H || x < U * .5 + r || x > W - U * .8 - r, top = Math.min(.88, (H - U * .3) / H), f = corner ? rnd(top * .76, top) : rnd(.62, .88);
      return { x, y: H + r, vx: pull, vy: -Math.sqrt(2 * G * H * (giant ? .62 : f)) }; };
    // Bomba havada meyvenin üstüne binmesin: birkaç atıştan bombayla meyveyi en uzak tutanı seçilir.
    const others = this.items.filter(o => !o.dead && !o.free && (o.kind === 'bomba') !== (kind === 'bomba')); let go = aim();
    if (others.length && !giant) { let far = this.sliceGap(go, others, G, r); for (let n = 0; n < 14 && far < 1.35; n++) { const o = aim(), q = this.sliceGap(o, others, G, r); if (q > far) { far = q; go = o; } } }
    this.items.push({ kind: giant ? 'karpuz' : kind, giant, left: GIANT, r, ...go, a: giant ? 0 : rnd(0, 6), spin: giant ? 0 : rnd(-3, 3), wave: this.slice_.wave });
  },
  sliceStain(i) { const S = this.slice_; S.stains.push({ x: i.x, y: i.y, r: i.r * rnd(1, 1.35), a: rnd(0, TAU), c: FLESH[i.kind] || FRUIT[i.kind].flesh, t: this.clock, n: Array.from({ length: 9 }, () => rnd(.65, 1.15)) }); if (S.stains.length > 10) S.stains.shift(); },
  // Kesim: iki yarı savrulur, suyu iz bırakır.
  sliceCut(i, ang) {
    const { U } = this, nx = -Math.sin(ang), ny = Math.cos(ang), kind = FRUIT[i.kind] ? i.kind : this.view?.scene?.slices ? 'ceviz' : 'limon', juice = FLESH[i.kind] || FRUIT[i.kind].flesh; i.dead = true;
    for (const s of [1, -1]) this.bits.push({ half: s, kind, r: i.r, cut: ang, x: i.x, y: i.y, vx: i.vx + nx * s * U * .25, vy: i.vy * .4 + ny * s * U * .25, a: 0, spin: s * 2.5, age: 0, life: 1.4 });
    this.sliceStain(i); this.burst(i.x, i.y, juice, 16);
  },
  slice(dt, hands) {
    const { U, W, H } = this, R = this.sliceRules(), S = this.slice_ ||= this.sliceStart(), hard = 1 + Math.min(1, this.t / R.hard), slow = this.t < S.frost ? .4 : 1, d = dt * slow, G = U * R.G; this.stars = this.mode?.stars; this.next -= d; const trip = this.mode?.id === 'yolculuk', Q = trip ? S : null; if (trip && this.sliceTripStep(dt, hands, d)) return; if (trip) S.light = hands.filter(h => !h.lost).map(h => ({ ...h.l[8] }));
    // Sakin sürümde hepsini kesen çocuk boş ekrana bakmasın.
    if (!trip && !R.bomb && !this.items.some(i => !i.dead)) this.next = Math.min(this.next, .25);
    if (!trip && this.next <= 0) {
      this.next = rnd(...R.wait) / hard; S.wave++;
      if (R.big && this.t > R.big[S.big]) { S.big++; this.sliceThrow('dev'); this.next = 3.4; }
      else {
        for (let n = 1 + (Math.random() * Math.min(R.many, 1 + this.t / 15) | 0); n--;) this.sliceThrow(this.t > R.calm && Math.random() < R.bomb ? 'bomba' : pick(KINDS));
        if (R.gifts && this.t > R.gifts[S.gift]) { S.gift++; this.sliceThrow(S.turn++ % 2 ? 'buz' : 'yıldız'); }
      }
    }
    if (this.t < S.rain && (S.drip -= dt) <= 0) { S.drip = .24; this.sliceThrow(pick(KINDS), Math.random() < .5 ? -1 : 1); }
    // Kaybolup geri gelen elin atladığı yol kesmez.
    const cuts = []; for (const h of hands) {
      const back = S.hidden.has(h.id); if (h.lost) S.hidden.add(h.id); else S.hidden.delete(h.id); if (h.lost || back || h.fresh) continue;
      // Küçük çocuk savurmak yerine dokunur: sakin sürümde o da keser.
      if (h.tap && !R.bomb && !trip) cuts.push([{ x: h.l[8].x - 1, y: h.l[8].y - .6 }, h.l[8]]);
      for (const k of R.tips) { const a = h.p[k], b = h.l[k], v = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(dt, .001); if (v > U * R.speed) { cuts.push([a, b]); if (k === 8) this.trails.push({ a: { ...a }, b: { ...b }, age: 0 }); } }
    }
    for (const i of this.items) {
      if (i.dead) continue; const held = i.giant && i.held;
      if (i.giant && !i.held && i.vy > -U * .06) { i.held = true; i.vy = 0; }
      if (held) { i.left -= dt; i.a = Math.sin(this.clock * 7) * .06; if (i.left <= 0) { this.sliceCut(i, .5); this.confetti(); this.say('cheer'); continue; } }
      else if (i.on) { this.sliceMove(i, d); if (i.dead) continue; } else { if (Q?.trip.wind && !i.giant) { i.vx = clamp(i.vx + gustAt(Q.trip.wind, this.clock) * U * d, -U * .6, U * .6); if (i.x < i.r * 1.2 && i.vx < 0 || i.x > W - i.r * 1.2 && i.vx > 0) i.vx *= -.4; } i.vy += G * d; i.x += i.vx * d; i.y += i.vy * d; i.a += i.spin * d; }
      if (i.y > H + i.r && i.vy > 0) {
        i.dead = true; if (trip || !KINDS.includes(i.kind) || !this.def.lives) continue;
        // Aynı atıştan kaçan birkaç meyve tek can götürür.
        this.pops.push({ t: T.missed, x: clamp(i.x, U * .1, W - U * .1), y: H - U * .06, age: 0, c: '#ff5a6e' }); if (S.lost === i.wave) continue; S.lost = i.wave; this.say('miss'); this.lose(); if (this.over) return; continue;
      }
      const cut = cuts.find(([a, b]) => segD(i, a, b) < i.r); if (!cut) { i.in = false; continue; } const ang = Math.atan2(cut[1].y - cut[0].y, cut[1].x - cut[0].x);
      if (i.giant) { if (i.in || !i.held || this.clock - (i.hitAt ?? -9) < .12) continue; i.in = true; i.hitAt = this.clock; this.gain(1, i.x + rnd(-1, 1) * i.r, i.y - i.r * rnd(.2, 1)); if (trip && this.sliceFill('dev') && !S.need.dev) i.left = Math.min(i.left, .05); this.burst(i.x, i.y, FRUIT.karpuz.flesh, 10); this.say('slice', 1 + Math.random() * .3); continue; }
      if (trip) {
        if (i.in) continue;
        // Yönü tutmayan kesim sekip geçer, çarpılı meyve can götürür, hindistan cevizinin önce kabuğu çatlar.
        if (i.way != null && !wayOk(i.way, ang)) { i.in = true; if (!i.on) i.vy = Math.min(i.vy, -U * .3); this.burst(i.x, i.y, '#fff36b', 6, .6); this.say('bonk', 1.3); continue; }
        if (i.kind === S.trip.ban || i.kind === 'bomba') { i.dead = true; if (S.safe) { this.burst(i.x, i.y, '#8b93a8', 12); continue; } S.safe = 1.4; if (i.kind === 'bomba') this.hurt(i.x, i.y); else { this.sliceCut(i, ang); this.pops.push({ t: '✕', x: i.x, y: i.y, age: -.3, c: '#ff5a6e' }); this.say('miss'); } this.lose(); if (this.over) return; continue; }
        if (i.kind === 'ceviz') { i.kind = 'ceviz2'; i.in = true; i.hitAt = this.clock; if (!i.on) i.vy = -U * .62 * Math.sqrt(S.trip.moon || 1); this.burst(i.x, i.y, '#a8703c', 12, .8); this.say('bonk'); continue; }
        if (i.kind === 'ceviz2' && this.clock - i.hitAt < .16) continue;
        if (i.on === 'balon') this.popped(i.x, i.y - i.r * 2.5, i.c, i.r);
      }
      if (i.kind === 'bomba') { i.dead = true; this.hurt(i.x, i.y); if (this.def.lives) { this.lose(); if (this.over) return; } else { this.gain(-5, i.x, i.y); this.flash = 1; this.combo = 0; } continue; }
      if (i.kind === 'buz' || i.kind === 'yıldız') { i.dead = true; const ice = i.kind === 'buz'; if (ice) S.frost = this.t + FROST; else S.rain = this.t + RAIN; this.pops.push({ t: T.sliceGifts[ice ? 0 : 1], x: clamp(i.x, U * .35, W - U * .35), y: i.y, age: -.4, c: ice ? '#7dffea' : '#ffcb2e' }); this.burst(i.x, i.y, ice ? '#9fe8ff' : '#ffcb2e', 26, 1.2); this.say('star'); continue; }
      this.sliceCut(i, ang); this.combo = this.t - this.lastHit < .45 ? this.combo + 1 : 1; if (trip) { this.sliceFill(i.kind); if (this.combo === 3 && this.sliceFill('üçlü')) { this.burst(i.x, i.y, '#ffcb2e', 24, 1.2); this.say('star'); } } this.lastHit = this.t; this.bestSeries = Math.max(this.bestSeries, this.combo); this.gain(this.combo > 1 ? 2 : 1, clamp(i.x, U * .08, W - U * .08), i.y); if (this.combo >= 3) this.pops.push({ t: fill(T.series, { n: this.combo }), x: clamp(i.x, U * .2, W - U * .2), y: i.y - U * .1, age: 0, c: '#fff' }); this.say('slice', 1 + Math.min(6, this.combo - 1) * .06);
    }
  },
  // Üç boyutlu sahne (fruit3d.js): meyveler, yarımlar, su damlaları ve maskot oradan gelir; lekeler, ışıklar ve süre çubukları düz çizilir.
  sliceScene(x, scene, S) {
    const { U, W, H, clock } = this, dt = clamp(clock - (S.seen ?? clock), 0, .1); S.seen = clock; if (this.lives < (S.had ?? 0)) S.sad = clock + 1.4; S.had = this.lives; if (this.score > (S.pts ?? 0)) S.joy = clock + .9; S.pts = this.score;
    const wet = b => b.half || b.c && !b.ring && !b.shred && !b.paper && !b.ball, fresh = this.bits.filter(wet); if (fresh.length) this.bits = this.bits.filter(b => !wet(b));
    const items = this.items.filter(i => !i.dead).map(i => ({ kind: i.kind, x: i.x, y: i.y, r: i.r, a: i.a, giant: !!i.giant, n: i.n ??= S.no = (S.no ?? -1) + 1 })), frozen = this.t < S.frost;
    for (const i of this.items) if (i.on === 'balon' && !i.dead) items.push({ kind: 'balon', x: i.x, y: i.y - i.r * 2.5, r: i.r * .95, a: i.a, c: i.c, n: i.n });
    const glass = S.trip && S.phase !== 'harita' ? { fill: clamp(1 - this.sliceLeft() / S.all, 0, 1), juice: S.juice, done: S.end } : null;
    x.drawImage(scene.render({ glass, items, fresh, W, H, U, cam: !this.touch, joy: clock < S.joy, sad: clock < S.sad, cold: frozen, slow: frozen ? .4 : 1, man: !this.over, t: clock, dt }), 0, 0, W, H);
  },
  sliceDraw(x) {
    const S = this.slice_, scene = !this.demo && S && this.view?.scene?.slices ? this.view.scene : null; const trip = !this.demo && S?.trip; if (trip) this.sliceTripBack(x); for (const i of this.items) { i.own = !!scene; if (!scene && !FRUIT[i.kind] && i.kind.startsWith('ceviz')) { i.own = true; this.sliceIcon(x, i.kind, i.x, i.y, i.r); } }
    this.sliceLights(x); if (scene) this.sliceScene(x, scene, S); if (trip) this.sliceTripTop(x);
  },
  sliceLights(x) {
    const { U, W, H, clock } = this, S = this.slice_; if (this.demo || this.over) return;
    if (S) {
      S.stains = S.stains.filter(s => clock - s.t < 2.6); for (const s of S.stains) { x.globalAlpha = .5 * Math.min(1, (2.6 - clock + s.t) / 1.2); x.fillStyle = s.c; x.save(); x.translate(s.x, s.y + (clock - s.t) * U * .012); x.rotate(s.a); x.beginPath(); s.n.forEach((k, n) => { const a = n / 9 * TAU, q = (n + .5) / 9 * TAU; x.quadraticCurveTo(Math.cos(a) * s.r * k * 1.1, Math.sin(a) * s.r * k * 1.1, Math.cos(q) * s.r * .62, Math.sin(q) * s.r * .62); }); x.closePath(); x.fill(); for (let n = 0; n < 4; n++) { x.beginPath(); x.arc(Math.cos(n * 1.7) * s.r * 1.25, Math.sin(n * 1.7) * s.r * 1.25, s.r * (.06 + n % 3 * .04), 0, TAU); x.fill(); } x.restore(); } x.globalAlpha = 1;
      if (this.t < S.frost) { x.fillStyle = '#9fe8ff24'; x.fillRect(-U * .1, -U * .1, W + U * .2, H + U * .2); }
      const on = [[S.frost, FROST, '#7dffea'], [S.rain, RAIN, '#ffcb2e']].filter(([t]) => this.t < t); on.forEach(([t, all, c], n) => { x.fillStyle = '#0d0a16a0'; x.beginPath(); x.roundRect(U * .045, U * (H > W ? .235 : .205) + n * U * .03, U * .3, U * .02, U * .01); x.fill(); x.fillStyle = c; x.beginPath(); x.roundRect(U * .045, U * (H > W ? .235 : .205) + n * U * .03, U * .3 * (t - this.t) / all, U * .02, U * .01); x.fill(); });
    }
    for (const i of this.items) {
      const glow = i.kind === 'bomba' ? '#ff2a3c' : i.kind === 'buz' ? '#7dffea' : i.kind === 'yıldız' ? '#ffcb2e' : i.giant ? '#ffffff' : ''; if (!glow) continue;
      const R = i.r * (1.62 + .1 * Math.sin(clock * 9)), g = x.createRadialGradient(i.x, i.y, i.r * .8, i.x, i.y, R); g.addColorStop(0, glow + 'd0'); g.addColorStop(1, glow + '00'); x.fillStyle = g; x.beginPath(); x.arc(i.x, i.y, R, 0, TAU); x.fill();
      if (i.giant && i.held) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .014; x.lineCap = 'round'; x.beginPath(); x.arc(i.x, i.y, i.r * 1.45, -TAU / 4, -TAU / 4 + TAU * Math.max(0, i.left / GIANT)); x.stroke(); }
    }
  },
});
