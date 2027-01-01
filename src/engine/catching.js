// Yakala: yukarıdan düşen meyveler elle yakalanır, robotun sepetine uçar.
// Klasik: 60 saniye, bombalar, yıldızlar, mıknatıs ve buz. Sakin: küçükler için iri ve yavaş meyveler, bomba yok. Liste: yalnızca robotun istediği meyveler toplanır, üç can.
import { T } from '../i18n/oyun.js';
import { FRUIT, Game, sticker, sprite } from './games.js';
import './balloons.js';
const TAU = Math.PI * 2, INK = '#1c1430', rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pick = a => a[Math.random() * a.length | 0], KINDS = Object.keys(FRUIT);
export const GIFTS = ['mıknatıs', 'buz'], LAST = 5;   // LAST: armağanın etkisi, saniye
// hard: kaç saniyede bir kat hızlanır. first ve every: armağanların zamanı.
export const RULES = {
  klasik: { r: .07, v: [.32, .5], wait: [.45, .85], hard: 45, bomb: .2, calm: 4, star: .08, first: 9, every: [11, 15] },
  sakin: { r: .105, v: [.15, .22], wait: [.8, 1.2], hard: Infinity, bomb: 0, star: .1 },
  liste: { r: .078, v: [.2, .31], wait: [.5, .85], hard: 80, bomb: 0, star: 0, list: true },
};
// Liste uzadıkça önce adet, sonra çeşit artar: [çeşit, toplam adet].
const SIZES = [[1, 3], [2, 4], [2, 5], [3, 6], [3, 7]];
export function newList(round, last = '') {
  const [n, total] = SIZES[Math.min(round, SIZES.length - 1)]; let kinds;
  do { kinds = KINDS.map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]).slice(0, n).map(k => k[1]); } while ([...kinds].sort().join() === last);
  const list = kinds.map(kind => ({ kind, need: 1, got: 0 })); for (let i = n; i < total; i++) pick(list).need++; return list;
}

Object.assign(Game.prototype, {
  catchRules() { return RULES[this.mode?.id] || RULES.klasik; },
  catchStart() {
    // Sürümler gelmeden önceki rekor klasik sürümde kalır.
    if (this.mode?.id === 'klasik') this.best = Math.max(this.best, Game.best(Game.key('catch', null, null, this.touch)));
    return { gift: RULES.klasik.first, turn: Math.random() * 2 | 0, power: null, until: 0, fly: [], pile: [], list: this.catchRules().list ? newList(0) : null, round: 0, safe: 1, face: '', till: 0 };
  },
  // Robot ve sepeti sol altta durur: çekim düğmesi ortada ya da sağdadır.
  catchPlace() { const { U, H } = this; return { x: U * .115, y: H - U * .12, s: U * .21, bx: U * .275, by: H - U * .08, bs: U * .17 }; },
  catchFace(name, s = 1.2) { const Q = this.catch_; Q.face = name; Q.till = this.clock + s; },
  catchSpawn(R, hard) {
    const { U, W, H } = this, Q = this.catch_; let kind = pick(KINDS), r = U * R.r;
    if (R.list) { const want = Q.list.filter(l => l.got < l.need).map(l => l.kind), rest = KINDS.filter(k => !want.includes(k)); kind = Math.random() < .5 || !rest.length ? pick(want) : pick(rest); }
    else {
      const q = Math.random(), bombs = this.t > (R.calm ?? 0) || this.demo;
      if (!this.demo && R.first && this.t > Q.gift && this.left > 7) { kind = GIFTS[Q.turn++ % 2]; Q.gift = this.t + rnd(...R.every); } else if (bombs && q < R.bomb) kind = 'bomba'; else if (q < R.bomb + R.star && q >= R.bomb) kind = 'yıldız';
    }
    // Dik ekranda parça süre çubuğunun ve düğmelerin arkasından geçmez: altlarında büyüyerek belirir, oradan düşer.
    const low = H > W * 1.3 && !this.demo, top = low ? U * .37 + r : -r;
    // Geniş ekranda sepetin üstüne parça düşmez. Dört yerden, yukarıdaki parçalara en uzak olanı seçilir: bomba meyvenin üstüne binmesin.
    const edge = r * 1.4, from = W > H && !this.demo ? U * .43 + r : edge, high = this.items.filter(i => i.y < top + U * .55), free = X => Math.min(9 * W, ...high.map(i => Math.hypot(i.x - X, (i.y - top) * .7))), x = Array.from({ length: 4 }, () => rnd(from, W - edge)).sort((a, b) => free(b) - free(a))[0];
    this.items.push({ own: true, kind, r, x, y: top, ...low && { born: this.clock }, vy: U * rnd(...R.v) * hard, a: rnd(-.5, .5), spin: rnd(-2, 2) });
  },
  catch(dt, hands) {
    const { U, W, H } = this, R = this.catchRules(), Q = this.catch_ ||= this.catchStart(), hard = Math.min(2.4, 1 + this.t / R.hard); this.stars = this.mode?.stars; this.next -= dt; Q.safe -= dt;
    const on = this.clock < Q.until ? Q.power : null, slow = on === 'buz' ? .45 : 1, real = hands.filter(h => !h.lost);
    if (this.next <= 0) { this.next = rnd(...R.wait) / hard / (slow < 1 ? .7 : 1) * Math.min(1, 1.2 * U / W + .3); this.catchSpawn(R, hard); }
    for (const f of Q.fly) f.t += dt * 2.2; for (const f of Q.fly) if (f.t >= 1) { Q.pile.push({ kind: f.kind, x: rnd(-.32, .32), a: rnd(-.6, .6) }); if (Q.pile.length > 10) Q.pile.shift(); } Q.fly = Q.fly.filter(f => f.t < 1);
    const wanted = i => Q.list?.some(l => l.kind === i.kind && l.got < l.need);
    for (const i of this.items) {
      if (i.dead) continue; i.y += i.vy * dt * slow * this.catchGrow(i); i.a += i.spin * dt * slow; if (i.y > H + i.r) { i.dead = true; continue; }
      // Mıknatıs yakındaki meyveleri ele çeker, bombayı çekmez.
      if (on === 'mıknatıs' && i.kind !== 'bomba') { const h = real.map(h => [Math.hypot(h.c.x - i.x, h.c.y - i.y), h]).sort((a, b) => a[0] - b[0])[0]; if (h && h[0] < U * .5 && h[0] > 1) { const v = Math.min(h[0], U * 1.5 * dt); i.x += (h[1].c.x - i.x) / h[0] * v; i.y += (h[1].c.y - i.y) / h[0] * v; } }
      if (this.popFade(i) < .4 || this.catchGrow(i) < .5) continue; const h = real.find(h => this.touches(h, i)); if (!h) continue;
      if (R.list) {
        // Dokunarak oynarken yalnızca basmak sayılır. Kamerada duran ele kendiliğinden düşen yanlış meyve sayılmaz; aynı el istenen meyveye de değiyorsa o geçerlidir.
        if (this.touch && !h.tap) continue;
        if (!wanted(i)) {
          if (Q.safe > 0 || !h.tap && Math.hypot(h.c.x - h.pc.x, h.c.y - h.pc.y) < U * .4 * dt || this.items.some(o => o !== i && !o.dead && wanted(o) && this.touches(h, o))) continue;
          i.dead = true; this.burst(i.x, i.y, '#9a97a8', 14); Q.safe = 1.2; this.catchFace('robot-uzgun', 1.6); this.lose(); if (this.over) return; continue;
        }
        const l = Q.list.find(l => l.kind === i.kind); l.got++;
      }
      i.dead = true;
      if (i.kind === 'bomba') { this.gain(-5, i.x, i.y); this.series = 0; this.flash = 1; this.hurt(i.x, i.y); this.catchFace('robot-uzgun'); continue; }
      if (GIFTS.includes(i.kind)) { Q.power = i.kind; Q.until = this.clock + LAST; this.pops.push({ t: T.catchGifts[GIFTS.indexOf(i.kind)], x: clamp(i.x, U * .3, W - U * .3), y: i.y, age: -.4, c: '#7dffea' }); this.burst(i.x, i.y, '#7dffea', 26, 1.2); this.say('star'); continue; }
      const star = i.kind === 'yıldız'; this.gain(star ? 5 : 1, i.x, i.y); this.burst(i.x, i.y, star ? '#ffcb2e' : FRUIT[i.kind].skin, star ? 26 : 12); const k = this.streak(i.x, i.y); this.say(star ? 'star' : 'catch', k); Q.fly.push({ kind: i.kind, x: i.x, y: i.y, a: i.a, t: 0 }); if (star) this.catchFace('robot-sevinc');
      if (R.list && Q.list.every(l => l.got >= l.need)) { this.gain(5, W / 2, H * .4); this.confetti(); this.say('level'); this.catchFace('robot-sevinc', 2); Q.list = newList(++Q.round, Q.list.map(l => l.kind).sort().join()); Q.safe = 1.6; Q.at = this.clock; }
    }
  },
  catchGrow(i) { return i.born === undefined ? 1 : clamp((this.clock - i.born) / .3, 0, 1); },
  // Üç boyutlu bahçe (grove3d.js): uyarı halkaları ve ışık düz çizilir, meyveler, sepet ve maskot sahneden gelir. Kenarda beliren meyve büyüyerek gelir.
  catchGrove(x, scene, on) {
    const { U, W, H, clock } = this, Q = this.catch_, P = this.catchPlace(), cam = !this.touch, items = [], dt = clamp(clock - (Q.seen ?? clock), 0, .1); Q.seen = clock;
    if (on === 'buz') { x.fillStyle = '#9fe8ff1c'; x.fillRect(-U * .1, -U * .1, W + U * .2, H + U * .2); }
    for (const i of this.items) {
      if (!i.own) continue; const r = i.r * this.catchGrow(i) * this.popFade(i); if (r <= U * .002) continue; const gift = GIFTS.includes(i.kind), bomb = i.kind === 'bomba', R = r * (bomb ? 1.5 + .1 * Math.sin(clock * 9) : 1.75);
      if (gift) { x.fillStyle = '#0b3a5cb0'; x.strokeStyle = '#7dffea'; x.lineWidth = r * .1; x.beginPath(); x.arc(i.x, i.y, r * 1.25, 0, TAU); x.fill(); x.stroke(); }
      else { const g = x.createRadialGradient(i.x, i.y, r * .7, i.x, i.y, R); g.addColorStop(0, bomb ? '#ff2a3ccc' : '#fffbe6b0'); g.addColorStop(1, bomb ? '#ff2a3c00' : '#fffbe600'); x.fillStyle = g; x.beginPath(); x.arc(i.x, i.y, R, 0, TAU); x.fill(); }
      items.push({ kind: i.kind, x: i.x, y: i.y, r: gift ? r * .82 : r, a: gift ? Math.sin(clock * 5) * .2 : i.a });
    }
    const fly = Q.fly.map(f => ({ kind: f.kind, t: f.t, x: f.x + (P.bx - f.x) * f.t, y: f.y + (P.by - P.bs * .4 - f.y) * f.t - Math.sin(f.t * Math.PI) * U * .12, r: U * (.06 - .03 * f.t), a: f.a + f.t * 5 }));
    x.drawImage(scene.render({ items, fly, pile: Q.pile, P, W, H, U, cam, mood: clock < Q.till ? Q.face.replace('robot-', '') : 'merhaba', cold: on === 'buz', t: clock, dt }), 0, 0, W, H);
  },
  catchDraw(x) {
    const { U, W, clock } = this, Q = this.catch_, put = (name, X, Y, r, a = 0) => { const s = r * 3; x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(sticker(name), -s / 2, -s / 2, s, s); x.restore(); };
    if (this.over && !this.demo) return; const on = Q && clock < Q.until ? Q.power : null, scene = !this.demo && Q && this.view?.scene?.grove ? this.view.scene : null; if (scene) this.catchGrove(x, scene, on);
    if (!scene) for (const i of this.items) {
      if (!i.own) continue; x.globalAlpha = this.demo ? 1 : this.popFade(i); const r = i.r * this.catchGrow(i); if (r <= 0) continue;
      if (i.kind === 'bomba') { x.fillStyle = '#ff2a3c'; const a = x.globalAlpha; x.globalAlpha = a * (.28 + .14 * Math.sin(clock * 9)); x.beginPath(); x.arc(i.x, i.y, r * (1.42 + .1 * Math.sin(clock * 9)), 0, TAU); x.fill(); x.globalAlpha = a; }
      else if (GIFTS.includes(i.kind)) { x.fillStyle = '#0b3a5ce0'; x.strokeStyle = '#7dffea'; x.lineWidth = r * .12; x.beginPath(); x.arc(i.x, i.y, r * 1.2, 0, TAU); x.fill(); x.stroke(); put(i.kind, i.x, i.y, r * .82, Math.sin(clock * 5) * .2); continue; }
      put(i.kind, i.x, i.y, r, i.a);
    }
    x.globalAlpha = 1; if (!Q || this.demo) return;
    if (on === 'buz' && !scene) { x.fillStyle = '#9fe8ff1c'; x.fillRect(-U * .1, -U * .1, W + U * .2, this.H + U * .2); }
    const P = this.catchPlace(), { bx, by, bs } = P;
    if (!scene) {
      const face = clock < Q.till ? Q.face : 'robot-merhaba', up = face === 'robot-sevinc' ? Math.abs(Math.sin(clock * 9)) * U * .025 : Math.sin(clock * 2.4) * U * .005;
      x.drawImage(sprite(face), P.x - P.s / 2, P.y - P.s / 2 - up, P.s, P.s);
      // Sepet: önce içindekiler, sonra ön yüzü.
      Q.pile.forEach((p, n) => put(p.kind, bx + p.x * bs, by - bs * (.24 + (n / 4 | 0) * .13), bs * .17, p.a));
      const hit = Q.fly.some(f => f.t > .85) ? 1.06 : 1, w = bs * hit, h = bs * .5; x.fillStyle = '#c98a45'; x.strokeStyle = INK; x.lineWidth = U * .007; x.lineJoin = 'round'; x.beginPath(); x.moveTo(bx - w * .5, by - h * .45); x.lineTo(bx + w * .5, by - h * .45); x.lineTo(bx + w * .37, by + h * .55); x.lineTo(bx - w * .37, by + h * .55); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = '#8a5524'; x.lineWidth = U * .005; for (let n = -2; n <= 2; n++) { x.beginPath(); x.moveTo(bx + n * w * .17, by - h * .4); x.lineTo(bx + n * w * .125, by + h * .5); x.stroke(); } x.beginPath(); x.moveTo(bx - w * .44, by + h * .08); x.lineTo(bx + w * .44, by + h * .08); x.stroke();
      x.fillStyle = '#e0a65f'; x.strokeStyle = INK; x.lineWidth = U * .006; x.beginPath(); x.roundRect(bx - w * .55, by - h * .58, w * 1.1, h * .24, h * .12); x.fill(); x.stroke();
      for (const f of Q.fly) { const t = f.t, X = f.x + (bx - f.x) * t, Y = f.y + (by - bs * .4 - f.y) * t - Math.sin(t * Math.PI) * U * .12; put(f.kind, X, Y, U * (.06 - .03 * t), f.a + t * 5); }
    }
    const top = by - U * .34;
    if (on) { const X = U * .09, Y = top + U * .08, r = U * .045; x.fillStyle = '#0b3a5ce0'; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.strokeStyle = '#7dffea'; x.lineWidth = U * .012; x.beginPath(); x.arc(X, Y, r, -TAU / 4, -TAU / 4 + TAU * (Q.until - clock) / LAST); x.stroke(); put(on, X, Y, r * .62); }
    if (Q.list) {
      const g = U * .115, n = Q.list.length, z1 = this.H > W * 1.3 ? 1.35 : 1, X = U * .035, z = clock - (Q.at ?? -9), k = z < .5 ? 1 + .15 * Math.sin(z / .5 * Math.PI) : 1; x.save(); x.translate(X, top + U * .16); x.scale(k * z1, k * z1); x.fillStyle = '#fffffff2'; x.strokeStyle = INK; x.lineWidth = U * .007; x.beginPath(); x.roundRect(0, -U * .17, g * n + U * .02, U * .165, U * .03); x.fill(); x.stroke(); x.beginPath(); x.moveTo(U * .07, -U * .008); x.lineTo(U * .09, U * .03); x.lineTo(U * .11, -U * .008); x.fill(); x.stroke(); x.fillRect(U * .068, -U * .016, U * .045, U * .009);
      Q.list.forEach((l, i) => { const cx = U * .01 + g * (i + .5), left = l.need - l.got; x.globalAlpha = left ? 1 : .35; x.drawImage(sprite(l.kind), cx - U * .05, -U * .165, U * .1, U * .1); x.globalAlpha = 1; x.font = `700 ${U * .05}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (left) { x.fillStyle = INK; x.fillText(left, cx, -U * .038); } else { x.strokeStyle = '#1fa347'; x.lineWidth = U * .012; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - U * .02, -U * .042); x.lineTo(cx - U * .004, -U * .026); x.lineTo(cx + U * .024, -U * .06); x.stroke(); } }); x.restore();
    }
  },
});
