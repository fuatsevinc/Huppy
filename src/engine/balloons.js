// Balon patlat: alttan yükselen balonlar parmak uçlarıyla patlatılır.
// Klasik: 45 saniye, altın, yıldızlı ve dev balonlar. Sakin: küçükler için iri ve yavaş balonlar, bütün el sayılır, balondan armağan düşer. Renk: yalnızca istenen renk patlatılır, üç can.
// Yolculuk sürümünün siparişleri ve bölümleri balloon-trip.js içindedir.
import { FRUIT, Game, sticker, string } from './games.js';
import './balloon-trip.js';
const TAU = Math.PI * 2, INK = '#1c1430', TIPS = [4, 8, 12, 16, 20], rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pick = a => a[Math.random() * a.length | 0];
const segD = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
export const COLORS = ['#ff3d5a', '#1e7bff', '#1fc24a', '#ff8a14', '#b14bff'], GOLD = '#ffcb2e';
// Renk avında her rengin bir de şekli vardır: renkleri ayırt edemeyen de oynayabilsin.
export const MARKS = ['kalp', 'kare', 'üçgen', 'daire', 'yıldız'];
// first: ilk özel balonun saniyesi, every: aradaki süre.
export const RULES = {
  klasik: { r: [.08, .115], v: [.24, .4], wait: [.3, .65], hard: 50, gold: .1, first: 6, every: [6, 9] },
  sakin: { r: [.13, .165], v: [.13, .19], wait: [.75, 1.15], hard: Infinity, gold: .08, palm: true, gifts: true },
  renk: { r: [.085, .115], v: [.2, .3], wait: [.38, .7], hard: 60, gold: 0, need: 5, limit: 13 },
};
const middle = i => ({ x: i.x, y: i.y - i.r * .14 });

export function mark(x, kind, r) {
  x.beginPath();
  if (kind === 'daire') x.arc(0, 0, r * .85, 0, TAU);
  else if (kind === 'kare') x.roundRect(-r * .78, -r * .78, r * 1.56, r * 1.56, r * .2);
  else if (kind === 'üçgen') { x.moveTo(0, -r); x.lineTo(r, r * .78); x.lineTo(-r, r * .78); x.closePath(); }
  else if (kind === 'kalp') { x.moveTo(0, r * .95); x.bezierCurveTo(-r * 1.9, -r * .25, -r * .75, -r * 1.45, 0, -r * .4); x.bezierCurveTo(r * .75, -r * 1.45, r * 1.9, -r * .25, 0, r * .95); x.closePath(); }
  else { for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r * 1.1, a = i / 10 * TAU - Math.PI / 2; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); }
}

Object.assign(Game.prototype, {
  popRules() { return RULES[this.mode?.id] || RULES.klasik; },
  popStart() {
    // Sürümler gelmeden önceki rekor klasik sürümde kalır.
    if (this.mode?.id === 'klasik') this.best = Math.max(this.best, Game.best(Game.key('pop', null, null, this.touch)));
    return { special: RULES.klasik.first, turn: 0, gifts: [], want: Math.random() * COLORS.length | 0, left: RULES.renk.need, at: 0, safe: 1.2 };
  },
  // Ekranın üstündeki yazı ve düğmelerin altına giren balon solar; yoksa ona uzanan parmak düğmeye basar.
  popFade(i) {
    const { U, W, H } = this; if (this.demo || W >= H && i.x > U * .5 + i.r && i.x < W - U * .78 - i.r) return 1;
    const left = i.x < W / 2, top = W < H ? left ? .17 : .28 : left ? .13 : .26; return clamp((i.y - U * top) / (U * .1), 0, 1);
  },
  popSpawn(R, hard) {
    const { U, W, H } = this, Q = this.pop_, plain = this.demo || !R.first; let kind = '', c = Math.random() * COLORS.length | 0;
    if (!plain && this.t > Q.special && this.left > 5) { kind = Q.turn++ % 2 ? 'dev' : 'yıldızlı'; Q.special = this.t + rnd(...R.every); } else if (Math.random() < R.gold) kind = 'altın';
    if (R.need && Math.random() < .42) c = Q.want;
    const gold = kind === 'altın', r = U * (kind === 'dev' ? .185 : kind === 'yıldızlı' ? .1 : gold && !R.palm ? .07 : rnd(...R.r)), edge = r + U * .035;
    // Dört yerden, alttaki balonlara en uzak olanı seçilir: balonlar üst üste binmesin.
    const low = this.items.filter(i => i.y > H * .7), free = X => Math.min(9 * W, ...low.map(i => Math.hypot(i.x - X, i.y - H - r) - i.r)), x = Array.from({ length: 4 }, () => rnd(edge, W - edge)).sort((a, b) => free(b) - free(a))[0];
    this.items.push({ own: true, kind: 'balon' + (gold ? 9 : c), type: kind, gold, c, col: gold ? GOLD : COLORS[c], r, x, y: H + r, vy: U * rnd(...R.v) * hard * (gold && !R.palm ? 1.5 : kind === 'dev' ? .62 : 1), w: rnd(0, TAU), a: 0, left: kind === 'dev' ? 3 : 1, hitAt: -9 });
  },
  popTouched(h, i, R) {
    const c = middle(i);
    if (R.palm) return this.touches(h, { ...c, r: i.r * .9 });
    return (R.need ? [8] : TIPS).some(k => segD(c, h.p[k], h.l[k]) < i.r * .85);
  },
  // İstenen rengi gösteren tabela: çizim de dokunma da bu yeri kullanır.
  popSign() { const { U, W, H } = this, tall = H > W; return { X: tall ? W / 2 : Math.min(W / 2, W - U * .98), Y: tall ? H * .2 + U * .165 : U * .115, w: U * .3, h: U * .2 }; },
  // Tabelanın arkasındaki balon görünmez, ona dokunmak yanlış sayılmaz.
  popHidden(i) { const s = this.popSign(), c = middle(i); return Math.abs(c.x - s.X) < s.w / 2 + i.r * .6 && Math.abs(c.y - s.Y) < s.h / 2 + i.r * .6; },
  popBurst(i, streak = true) {
    const Q = this.pop_, { U } = this, c = middle(i); i.dead = true;
    this.gain(i.gold || i.type === 'dev' ? 5 : 1, i.x, i.y); this.popped(c.x, c.y, i.col, i.r); if (streak) this.streak(i.x, i.y); this.say('pop', i.gold ? 1.5 : 1.15 - i.r / U * 2);
    if (i.type === 'dev') { for (let k = 0; k < 3; k++) this.popped(c.x + rnd(-.6, .6) * i.r, c.y + rnd(-.6, .6) * i.r, COLORS[k + 1], i.r * .5); this.confetti(); this.say('star'); }
    // Yıldızlı balon ekrandaki bütün balonları dalga dalga patlatır.
    if (i.type === 'yıldızlı') { this.bits.push({ ring: true, x: c.x, y: c.y, r: U * .3, c: '#fff', age: 0, life: .5 }); this.burst(c.x, c.y, GOLD, 30, 1.5); this.say('star'); for (const o of this.items) if (!o.dead && o.y < this.H + o.r * .3) o.boom ??= this.clock + .08 + Math.hypot(o.x - i.x, o.y - i.y) / (U * 2.4); }
    if (this.popRules().gifts) Q.gifts.push({ art: pick(['yıldız', ...Object.keys(FRUIT)]), x: c.x, y: c.y, r: i.r * .5, vx: rnd(-.12, .12) * U, vy: -U * .35, a: 0, spin: rnd(-2, 2) });
  },
  // İstenen renk değişir; yeni renk görülene kadar yanlış balon sayılmaz.
  popNext() { const Q = this.pop_; Q.want = (Q.want + 1 + (Math.random() * (COLORS.length - 1) | 0)) % COLORS.length; Q.left = RULES.renk.need; Q.at = this.t; Q.safe = 1.4; this.say('star'); },
  pop(dt, hands) {
    if (this.mode?.id === 'yolculuk') { this.next -= dt; this.popTrip(dt, hands); return; }
    const { U, W, H } = this, R = this.popRules(), Q = this.pop_ ||= this.popStart(), hard = 1 + this.t / R.hard; this.stars = this.mode?.stars; Q.safe -= dt; this.next -= dt;
    if (R.need && this.t - Q.at > R.limit) this.popNext();
    // Sakin sürümde çabuk patlatan çocuk boş ekrana bakmasın.
    if (R.gifts && this.items.filter(i => !i.dead).length < 3) this.next = Math.min(this.next, .2);
    if (this.next <= 0) { this.next = rnd(...R.wait) / hard * Math.min(1, 1.2 * U / W + .3); this.popSpawn(R, hard); }
    for (const g of Q.gifts) { g.vy += U * 1.3 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.a += g.spin * dt; } Q.gifts = Q.gifts.filter(g => g.y < H + g.r * 2);
    // Üst üste duran iki balondan biri istenen renkse dokunuş ona sayılır.
    const right = new Set(R.need ? hands.filter(h => this.items.some(i => i.c === Q.want && this.popFade(i) >= .4 && this.popTouched(h, i, R))) : []);
    for (const i of this.items) {
      if (i.dead) continue; i.w += dt * 2; i.y -= i.vy * dt; i.x = clamp(i.x + Math.sin(i.w) * U * .06 * dt, i.r, W - i.r); i.a = Math.sin(i.w) * .12; if (i.y < -i.r * 1.4 || this.popFade(i) <= 0) { i.dead = true; continue; }
      if (i.boom) { if (this.clock >= i.boom) this.popBurst(i, false); continue; }
      if (this.popFade(i) < .4) continue; const h = hands.find(h => !h.lost && this.popTouched(h, i, R)); if (!h) continue;
      if (R.need && i.c !== Q.want) {
        // Duran parmağa kendiliğinden değen balon yanlış sayılmaz.
        if (Q.safe > 0 || right.has(h) || this.popHidden(i) || !h.tap && Math.hypot(h.l[8].x - h.p[8].x, h.l[8].y - h.p[8].y) < U * .35 * dt) continue;
        i.dead = true; this.popped(i.x, middle(i).y, '#9a97a8', i.r); Q.safe = 1; this.lose(); if (this.over) return; continue;
      }
      // Dev balon üç dokunuşta patlar, her dokunuşta söner.
      if (i.left > 1) { if (this.clock - i.hitAt < .28) continue; i.left--; i.hitAt = this.clock; i.r *= .87; i.y -= U * .02; this.gain(1, i.x, i.y - i.r); this.burst(i.x, i.y, i.col, 12); this.say('bounce'); continue; }
      if (i.type === 'dev' && this.clock - i.hitAt < .28) continue;
      this.popBurst(i); if (R.need) { Q.safe = Math.max(Q.safe, .3); if (--Q.left <= 0) this.popNext(); }
    }
  },
  // Üç boyutlu gökyüzü (balloon3d.js): balonlar, kopan parçalar, armağanlar ve maskot sahneden gelir; halka ve ışıklar düz çizilir.
  popSky(x, scene, R, Q) {
    const trip = this.mode?.id === 'yolculuk';
    const { U, W, H, clock } = this, dt = clamp(clock - (Q.seen ?? clock), 0, .1); Q.seen = clock; if (this.lives < (Q.had ?? 0)) Q.sad = clock + 1.4; Q.had = this.lives; if (this.score > (Q.pts ?? 0)) Q.joy = clock + .9; Q.pts = this.score;
    const items = this.items.filter(i => i.own && !i.dead).map(i => { const t = clock - i.hitAt, c = middle(i); return { x: c.x, y: c.y, r: i.r, a: i.a, w: i.w, col: i.col, type: i.type, left: i.left, mark: R.need || trip && !i.gold && (i.type === '' || i.type === 'kat') && this.pop_.need['c' + i.c] !== undefined ? i.c : -1, fade: this.popFade(i), n: i.n ??= Q.no = (Q.no ?? -1) + 1, k: t < .5 ? 1 + .16 * Math.exp(-t * 7) * Math.cos(t * 30) : 1 }; }).filter(i => i.fade > .01), rags = this.bits.filter(b => b.shred); if (rags.length) this.bits = this.bits.filter(b => !b.shred);
    if (R.need) scene.icon(Q.want, COLORS[Q.want]); x.drawImage(scene.render({ items, rags, gifts: Q.gifts, W, H, U, cam: !this.touch, joy: clock < Q.joy || Q.end > 0, sad: clock < Q.sad, place: trip ? (Q.phase === 'harita' ? Q.page : Q.n / 10 | 0) : 0, t: clock, dt }), 0, 0, W, H);
  },
  popDraw(x) {
    const { U, W, H, clock } = this, R = this.popRules(), Q = this.pop_, scene = !this.demo && Q && this.view?.scene?.sky ? this.view.scene : null, trip = !this.demo && Q && this.mode?.id === 'yolculuk'; if (trip) this.popTripBack(x); if (scene) this.popSky(x, scene, R, Q);
    const put = (name, X, Y, r, a, k = 1) => { const s = r * 3; x.save(); x.translate(X, Y); x.rotate(a); x.scale(k, 2 - k); x.drawImage(sticker(name), -s / 2, -s / 2, s, s); x.restore(); };
    if (!scene) for (const g of Q?.gifts || []) put(g.art, g.x, g.y, g.r, g.a);
    if (!scene) for (const i of this.items) {
      if (!i.own) continue; const t = clock - i.hitAt, k = t < .5 ? 1 + .16 * Math.exp(-t * 7) * Math.cos(t * 30) : 1, c = middle(i);
      x.globalAlpha = this.popFade(i); string(x, i.x, i.y, i.r, i.a, i.w); put(i.kind, i.x, i.y, i.r, i.a, k);
      const kind = R.need ? MARKS[i.c] : i.type === 'yıldızlı' ? 'yıldız' : ''; if (kind) { const z = i.r * (R.need ? .36 : .44 + .05 * Math.sin(clock * 8)); x.save(); x.translate(c.x, c.y); x.rotate(i.a); mark(x, kind, z); x.lineJoin = 'round'; x.strokeStyle = R.need ? '#1c143060' : INK; x.lineWidth = z * .2; x.stroke(); x.fillStyle = R.need ? '#fff' : GOLD; x.fill(); x.restore(); }
      if (i.type === 'yıldızlı') { x.fillStyle = '#fff'; for (let n = 0; n < 5; n++) { const a = clock * 1.8 + n / 5 * TAU, d = i.r * (1.25 + .1 * Math.sin(clock * 5 + n)); x.beginPath(); x.arc(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d, i.r * .06, 0, TAU); x.fill(); } }
      if (i.type === 'dev') for (let n = 0; n < 3; n++) { x.beginPath(); x.arc(c.x + (n - 1) * i.r * .34, c.y + i.r * .1, i.r * .11, 0, TAU); x.fillStyle = n < i.left ? '#fff' : '#ffffff40'; x.fill(); x.strokeStyle = '#1c143070'; x.lineWidth = i.r * .03; x.stroke(); }
    }
    x.globalAlpha = 1; if (trip) this.popTripTop(x, scene); if (R.need && Q && !this.over) this.popWanted(x, Q, put, scene);
  },
  // İstenen balon: üstte, altında kalan sayı kadar nokta.
  popWanted(x, Q, put, scene) {
    const { U, clock } = this, { X, Y, w, h } = this.popSign(), r = U * .062 * (1 + Math.max(0, Q.safe) * .28 + .03 * Math.sin(clock * 6));
    x.fillStyle = '#0d0a16b0'; x.strokeStyle = '#fff'; x.lineWidth = U * .006; x.beginPath(); x.roundRect(X - w / 2, Y - h / 2, w, h, U * .05); x.fill(); x.stroke();
    if (scene) { const s = r * 3; x.drawImage(scene.icon(Q.want, COLORS[Q.want]), X - U * .06 - s / 2, Y - s / 2, s, s); } else { put('balon' + Q.want, X - U * .06, Y + U * .005, r, 0); x.save(); x.translate(X - U * .06, Y - r * .1); mark(x, MARKS[Q.want], r * .38); x.fillStyle = '#fff'; x.fill(); x.restore(); }
    for (let i = 0; i < RULES.renk.need; i++) { x.beginPath(); x.arc(X + U * (.04 + i % 2 * .042), Y + U * (-.045 + (i / 2 | 0) * .042), U * .014, 0, TAU); x.fillStyle = i < RULES.renk.need - Q.left ? '#3ed35c' : '#ffffff50'; x.fill(); }
  },
});
