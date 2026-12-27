// Poz ver: yandaki figürün duruşu taklit edilir. Ölçüler S (boy) birimindedir, açılar derecedir: 0 aşağı, 90 yana, 180 yukarı.
// Klasik: üç can, pozlar zorlaşır, süre kısalır. Kolay: 60 saniye, yalnızca kollar, geniş pay. Dans: gösterilen pozlar akılda tutulup sırayla yapılır.
import { Game } from './games.js';
import { T, fill } from '../i18n/oyun.js';
import { drawKukla, drawLines } from './kukla.js';
import { LIMBS, bodyAt, drawBody } from './body.js';
const INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }), REST = { ar: 12, fr: 8, al: 12, fl: 8, tr: 4, sr: 2, tl: 4, sl: 2 };
// level 0 yalnızca kollar, 1 bacaklar da açılır, 2 tek ayak üstünde. Sıra, dil dosyalarındaki poseNames ile aynıdır.
export const POSES = [
  { level: 0, ar: 90, fr: 90, al: 90, fl: 90 },
  { level: 0, ar: 132, fr: 132, al: 132, fl: 132 },
  { level: 0, ar: 90, fr: 180, al: 90, fl: 180 },
  { level: 0, ar: 170, fr: 175 },
  { level: 0, ar: 175, fr: 175, al: 175, fl: 175 },
  { level: 0, ar: 90, fr: 180, al: 90, fl: 0 },
  { level: 0, ar: 90, fr: 0, al: 90, fl: 0 },
  { level: 0, ar: 45, fr: 90, al: 45, fl: 90 },
  { level: 0, ar: 130, fr: 220, al: 130, fl: 220 },
  { level: 0, ar: 55, fr: -60, al: 90, fl: 150 },
  { level: 1, ar: 122, fr: 122, al: 122, fl: 122, tr: 30, sr: 30, tl: 30, sl: 30 },
  { level: 1, ar: 55, fr: -60, al: 55, fl: -60, tr: 18, sr: 18, tl: 18, sl: 18 },
  { level: 1, ar: 135, fr: 135, al: 55, fl: 55, tr: 20, sr: 20, tl: 20, sl: 20 },
  { level: 1, ar: 90, fr: 90, al: 90, fl: -90, tr: 20, sr: 20, tl: 20, sl: 20 },
  { level: 2, ar: 90, fr: 90, al: 90, fl: 90, tr: 42, sr: 42 },
  { level: 2, ar: 145, fr: 145, al: 145, fl: 145, tr: 48, sr: -30 },
];
export const flip = q => ({ ...q, ar: q.al, fr: q.fl, al: q.ar, fl: q.fr, tr: q.tl, sr: q.sl, tl: q.tr, sl: q.sr });
const CHAINS = [[0, 1, .18, .17], [2, 3, .18, .17], [4, 5, .27, .28], [6, 7, .27, .28]];
// arm ve leg: kabul edilen açı farkı, keep: kaç saniye durulacağı, time: ilk süre, least: en kısa süre, ghost: eksik uzvun yeri kaç saniye sonra oyuncunun üstünde görünür.
export const RULES = {
  klasik: { arm: 30, leg: 18, keep: .5, time: 7.5, least: 3.8, ghost: 1.5 },
  kolay: { arm: 34, leg: Infinity, keep: .35, time: 14, least: 14, ghost: .6 },
  dans: { arm: 32, leg: 22, keep: .45, dances: 6, show: 1.6, hint: 6, skip: 14 },
};

Object.assign(Game.prototype, {
  poseRules() { return RULES[this.mode?.id] || RULES.klasik; },
  poseStart() {
    // Sürümler gelmeden önceki rekor klasik sürümde kalır.
    if (this.mode?.id === 'klasik') this.best = Math.max(this.best, Game.best(Game.key('pose', null, null, this.touch)));
    return { run: 0, made: 0, last: [], left: false, phase: 'do', list: [], i: 0, dance: 0, clean: 0, slips: 0, t: 0, hinted: false, size: 1 };
  },
  // Pozu gösteren kart ve dokunarak oynarken oyuncunun boyu. Kart puanın ve düğmelerin altında kalır, kollar açılınca oyuncuya değmez.
  poseBox(left = !!this.pose_?.left) {
    const { W, H, U } = this, wide = W >= H, gap = U * .02, top = this.keeperClear(left ? 0 : W) + gap, foot = H - U * (this.keeperClear(W) > U * .2 ? .19 : .13);   // altta kayıt düğmesi durur
    const f = wide ? Math.min(H * .4, W * .22, (foot - top) / 1.62) : H * .2, w = f * 1.14, h = f * 1.62, x = left ? gap : W - w - gap, y = wide ? clamp(H / 2 - h / 2, top, foot - h) : top;
    return { x, y, w, h, f, S: wide ? Math.min(H * (this.keeperClear(W) > U * .2 ? W < 640 ? .5 : .58 : .66), (W / 2 - w - gap * 2) / .55) : H * .33 };
  },
  // Kamerasız oyuncunun durduğu yer. Yatay telefonda düğmeler ortaya kadar uzanır; yukarı kalkan el altlarında kalmasın diye oyuncu biraz solda durur, boyu da kısalır.
  poseX() { const { W, H, U } = this; return W * (W >= H && this.keeperClear(W) > U * .2 ? .4 : .5); },
  // Oyuncunun şimdiki boyu: oynarken yaklaşır ya da uzaklaşırsa gövdesinin uzunluğundan izlenir.
  poseSize(c, hip, dt) { const Q = this.pose_, long = Math.hypot(c.x - hip.x, c.y - hip.y) / this.S; Q.torso ||= long; if (Q.torso) Q.size += (clamp(long / Q.torso, .6, 1.6) - Q.size) * Math.min(1, dt * 3); },
  // Kameranın göremediği yere kol uzatılmaz: uçları görüntüden taşan poz seçilmez.
  poseFits(q, hip) { const { W } = this, S = this.S * this.pose_.size; return bodyAt(q, hip.x, hip.y, S).every(p => p.x > -S * .01 && p.x < W + S * .01); },
  posePick(level, hip, only = false) {
    const Q = this.pose_, all = POSES.flatMap((q, n) => { const z = { ...REST, ...q, n }; return [z, flip(z)]; }).filter(z => (only ? z.level === level : z.level <= level) && this.poseFits(z, hip));
    // Son üç poz hemen geri gelmez. Dar yerde seçenek kalmazsa yalnızca bir önceki elenir.
    const fresh = all.filter(z => !Q.last.slice(-3).includes(z.n)), other = all.filter(z => z.n !== Q.last.at(-1)), from = fresh.length ? fresh : other.length ? other : only ? null : [{ ...REST, ...POSES[4], n: 4 }];
    if (!from) return this.posePick(level, hip); const q = from[Math.random() * from.length | 0]; Q.last.push(q.n); if (Q.last.length > 6) Q.last.shift(); return q;
  },
  // Hangi uzuvlar yerinde? Bir kez tutan uzuv küçük titremeyle sönmesin diye payı biraz genişler.
  poseCheck(p, R) {
    const was = this.good || [];
    return LIMBS.map(([k, leg, a, b, side], i) => { const now = Math.atan2((p[b].x - p[a].x) * side, p[b].y - p[a].y) * 180 / Math.PI, d = Math.abs((now - this.want[k] + 540) % 360 - 180), max = leg ? R.leg : R.arm; return [[[a, b]], d < max + (was[i]?.[1] ? 5 : 0)]; });
  },
  poseSet(q, hip) { this.want = q; this.good = null; this.keep = 0; this.pose_.t = 0; this.pose_.hinted = false; if (!this.touch && this.mode?.id !== 'dans') this.poseSide(hip); },
  // Kart, kenara yakın duran oyuncunun üstüne gelmesin diye öbür yana geçer.
  poseSide(hip) { const Q = this.pose_, { W } = this; if (hip.x > W * (Q.left ? .45 : .58)) Q.left = true; else Q.left = false; },
  pose(dt) {
    const { S, body: { p } } = this, R = this.poseRules(), Q = this.pose_ ||= this.poseStart(), hip = mid(p[23], p[24]), c = mid(p[11], p[12]); this.stars = this.mode?.stars; if (!this.touch) this.poseSize(c, hip, dt);
    if (R.dances) { this.poseDance(dt, R, Q, hip, c); return; }
    this.next -= dt; if (this.next > 0) return;
    if (!this.want) {
      // Önce yalnızca kollar, dördüncü pozdan sonra bacaklar, sekizinciden sonra tek ayak. Zor poz arada bir gelir.
      const top = this.mode?.id === 'kolay' ? 0 : Q.made < 3 ? 0 : Q.made < 8 ? 1 : 2, level = Math.random() < .55 ? top : Math.max(0, top - 1);
      this.poseSet(this.posePick(level, hip, level === top && top > 0), hip); this.time = this.full = Math.max(R.least, R.time - Q.made * .25) * (this.touch ? 1.8 : 1);
    }
    Q.t += dt; this.time -= dt;
    if (this.poseHeld(dt, p, R)) {
      const n = this.time > this.full * .5 ? 3 : 2; Q.made++; Q.run++; this.poseDone(n, c);
      if (Q.run % 5 === 0) { this.score += 3; this.pops.push({ t: fill(T.series, { n: Q.run }) + ' +3', x: c.x, y: c.y - S * .42, age: 0, c: '#7dff9b' }); this.say('level'); this.confetti(); } this.series = Q.run; this.bestSeries = Math.max(this.bestSeries, Q.run); this.next = .8;
    } else if (this.time <= 0) {
      // Süre bitince neyin eksik kaldığı yazar.
      Q.run = 0; this.pops.push({ t: this.good.some((g, i) => !g[1] && !LIMBS[i][1]) ? T.poseWords[0] : T.poseWords[1], x: this.W / 2, y: c.y - S * .3, age: 0, c: '#ff8aa0' }); this.want = null; this.next = 1.1; if (this.def.lives) this.lose(1); else { this.series = 0; this.say('miss'); }
    }
  },
  // Bütün uzuvlar yerinde yeterince uzun kalınca true döner. Yeni tutan her uzuv kısa bir ses verir.
  poseHeld(dt, p, R) {
    const n = this.good?.filter(g => g[1]).length ?? 8; this.good = this.poseCheck(p, R); const now = this.good.filter(g => g[1]).length; if (now > n && now < 8) this.say('tick');
    this.keep = now === 8 ? this.keep + dt : Math.max(0, this.keep - dt * 2); return this.keep > R.keep;
  },
  poseDone(n, c) { this.gain(n, c.x, c.y - this.S * .3); this.burst(c.x, c.y, '#1fc24a', 40, 1.3); this.say('star'); this.want = null; },
  // Dans: pozlar sırayla gösterilir, kart kapanır, oyuncu aynı sırayla yapar. Takılana poz yeniden gösterilir, can gitmez.
  poseDance(dt, R, Q, hip, c) {
    if ((this.next -= dt) > 0) return; const slow = this.touch ? 1.5 : 1;
    if (!Q.list.length) {
      if (Q.dance >= R.dances) { this.finish(); return; }
      const n = Math.min(5, 2 + (Q.dance >> 1)); this.poseSide(hip); for (let i = 0; i < n; i++) Q.list.push(this.posePick(Math.min(1, Q.dance >> 1), hip)); Q.phase = 'show'; Q.i = 0; Q.t = 0; Q.slips = 0; this.want = null; this.say('pop');
    }
    Q.t += dt;
    if (Q.phase === 'show') { if (Q.t > R.show) { Q.t = 0; if (++Q.i >= Q.list.length) { Q.phase = 'do'; Q.i = 0; this.poseSet(Q.list[0], hip); this.say('go'); } else this.say('pop'); } return; }
    this.want ||= Q.list[Q.i]; if (!Q.hinted && Q.t > R.hint * slow) { Q.hinted = true; Q.slips++; this.say('pop'); }
    const done = this.poseHeld(dt, this.body.p, R), late = !done && Q.t > R.skip * slow; if (!done && !late) return;
    if (done) this.poseDone(Q.hinted ? 1 : 3, c); else { this.want = null; this.say('miss'); this.pops.push({ t: T.missed, x: this.W / 2, y: c.y - this.S * .3, age: 0, c: '#ff8aa0' }); }
    if (++Q.i < Q.list.length) { this.poseSet(Q.list[Q.i], hip); return; }
    if (!Q.slips) { const n = Q.list.length; Q.clean++; this.score += n; this.pops.push({ t: fill(T.poseWords[4], { n }), x: this.W / 2, y: this.base.hip, age: 0, c: '#7dff9b' }); this.say('level'); this.confetti(); } Q.dance++; Q.list = []; this.next = 1.2;
  },
  poseDraw(x) {
    const Q = this.pose_, R = this.poseRules(); if (!Q || this.over || !this.base) return; const { U, S, clock } = this, show = Q.phase === 'show' && Q.list[Q.i], q = show || this.want; if (!q) return;
    const B = this.poseBox(), hidden = R.dances && !show && !Q.hinted, cx = B.x + B.w / 2, cy = B.y + B.f * .76, line = U * .012; x.save(); x.lineCap = x.lineJoin = 'round';
    if (!hidden && !show) this.poseGhost(x, R, Q);
    x.fillStyle = '#0d0a16b8'; x.beginPath(); x.roundRect(B.x, B.y, B.w, B.h, U * .03); x.fill();
    // Durma süresi: kartın çevresi yeşile dolar.
    const k = clamp(this.keep / R.keep, 0, 1) || 0; x.strokeStyle = '#ffffff38'; x.lineWidth = line; x.stroke(); if (k > 0 && !show) { const long = 2 * (B.w + B.h); x.strokeStyle = '#1fe04a'; x.setLineDash([long * k, long]); x.stroke(); x.setLineDash([]); }
    if (hidden) { x.fillStyle = '#ffcb2e'; x.font = `700 ${B.f * .8}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', cx, B.y + B.f * .7 + Math.sin(clock * 4) * B.f * .02); }
    else { // Pozu maskotun büyük hali gösterir; doğru duran kol ve bacak yeşil parlar.
      const p = bodyAt(q, cx, cy, B.f), good = show ? null : this.good, wake = show ? clamp(Q.t * 6, 0, 1) : 1; x.globalAlpha = wake; if (drawKukla(x, p, B.f, { who: 'buyuk' })) drawLines(x, p, B.f, { who: 'buyuk', good }); else drawBody(x, p, B.f, { bones: false, good }); x.globalAlpha = 1; }
    if (!hidden) { const name = T.poseNames[q.n]; this.label(x, name, cx, B.y + B.f * 1.475, Math.min(B.f * .13, B.w / Math.max(5, name.length) * 1.55)); }
    if (R.dances) { const n = Q.list.length, r = B.f * .035, gap = r * 3.4; for (let i = 0; i < n; i++) { x.fillStyle = i < Q.i ? '#1fe04a' : i === Q.i ? '#ffcb2e' : '#ffffff60'; x.beginPath(); x.arc(cx + (i - (n - 1) / 2) * gap, B.y + B.f * 1.575 - (hidden ? r * 3 : 0), i === Q.i ? r * 1.25 : r, 0, Math.PI * 2); x.fill(); } this.label(x, show ? T.poseWords[2] : hidden ? T.poseWords[3] : T.poseNames[q.n], this.W / 2, this.H * (this.touch ? .962 : .76), Math.min(U * .05, this.W / 24)); }
    else { const left = clamp(this.time / this.full, 0, 1), w = B.w - U * .04; x.fillStyle = '#ffffff30'; x.beginPath(); x.roundRect(B.x + U * .02, B.y + B.f * 1.555, w, B.f * .035, B.f * .02); x.fill(); x.fillStyle = left < .3 ? '#ff5a6e' : '#ffcb2e'; x.beginPath(); x.roundRect(B.x + U * .02, B.y + B.f * 1.555, w * left, B.f * .035, B.f * .02); x.fill(); }
    x.restore();
  },
  // Eksik uzvun gitmesi gereken yer oyuncunun kendi üstünde kesik çizgiyle görünür, uçtaki halka hedefi gösterir.
  poseGhost(x, R, Q) {
    const { body } = this, S = this.S * Q.size, p = body?.p; if (!p || !this.good || Q.t < (R.ghost ?? 0) || this.keep > 0) return; x.save(); x.setLineDash([S * .03, S * .035]);
    for (const [i, j, l1, l2] of CHAINS) {
      if (this.good[i][1] && this.good[j][1]) continue; const [a, , from, , side] = LIMBS[i], b = LIMBS[j][0], at = (o, d, l) => ({ x: o.x + Math.sin(d * Math.PI / 180) * l * S * side, y: o.y + Math.cos(d * Math.PI / 180) * l * S }), o = p[from], m = at(o, this.want[a], l1), e = at(m, this.want[b], l2);
      for (const [c, w] of [[INK, .034], ['#ffcb2e', .02]]) { x.strokeStyle = c; x.lineWidth = S * w; x.beginPath(); x.moveTo(o.x, o.y); x.lineTo(m.x, m.y); x.lineTo(e.x, e.y); x.stroke(); }
      x.save(); x.setLineDash([]); const r = S * (.042 + .008 * Math.sin(this.clock * 7)); for (const [c, w] of [[INK, .026], ['#fff', .014]]) { x.strokeStyle = c; x.lineWidth = S * w; x.beginPath(); x.arc(e.x, e.y, r, 0, Math.PI * 2); x.stroke(); } x.restore();
    }
    x.restore();
  },
});
