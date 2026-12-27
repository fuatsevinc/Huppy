// Zıpla ve eğil: engeller koşu yolundan oyuncuya doğru gelir. Alçak olanın üstünden zıplanır, yüksek olanın altından eğilinir, duvarın boş yanına geçilir. Ölçüler S (boy) birimindedir.
// Klasik: üç can, engeller hızlanır, sonra ikisi birden gelir. Kolay: yavaş engeller, 60 saniye, can gitmez. Parkur: otuz engel, sonunda bitiş.
import { Game, sprite } from './games.js';
import { T, fill } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
export const COURSE = 30;
const COLORS = { alt: ['#ff8a14', '#ffb768', '#b85400'], üst: ['#1e7bff', '#7db3ff', '#0f4cad'], yan: ['#b14bff', '#d49bff', '#6f1fb3'] };
// T: engelin geliş süresi (ilk, kısalma, en kısa); gap: iki engelin arası, T'nin katı. side ve pair: duvarın ve ikili engelin başladığı an (parkurda kaçıncı engel). win: hareketin sayıldığı süre, late: engel vardıktan sonra beklenen süre. ease: ne kadar zıplamanın ve eğilmenin yettiği.
export const RULES = {
  klasik: { T: [2.4, .014, 1.35], gap: .85, side: 12, pair: 45, win: .3, late: .15, ease: 1 },
  kolay: { T: [3.2, 0, 3.2], gap: .95, side: 12, pair: Infinity, win: .5, late: .3, ease: .6, soft: true },
  parkur: { T: [2.1, .03, 1.3], gap: .85, side: 3, pair: 12, win: .3, late: .15, ease: 1, count: COURSE },
};

Object.assign(Game.prototype, {
  dodgeRules() { return RULES[this.mode?.id] || RULES.klasik; },
  dodgeStart() {
    // Sürümler gelmeden önceki rekor klasik sürümde kalır.
    if (this.mode?.id === 'klasik') this.best = Math.max(this.best, Game.best(Game.key('dodge', null, null, this.touch)));
    return { marks: 0, clean: 0, run: 0, last: [], starIn: 2 };
  },
  // Duvarın boş bıraktığı yanda durulacak yer. Kamerasız oyuncu da buraya kayar (touch.js).
  dodgeLane(side) { return this.W / 2 - side * Math.min(this.W * .22, this.S * .4); },
  dodgeNew(Q, R, hip) {
    const { S, W } = this, n = R.count ? Q.marks + this.walls.filter(w => !w.done).length : this.t, [first, k, least] = R.T, time = Math.max(least, first - n * k), q = Math.random();
    // Henüz geçilmemiş duvar varsa oyuncunun onun boş yanında olacağı sayılır.
    const wall = this.walls.findLast(w => !w.done && (w.kind === 'yan' || w.pair)), at = wall ? this.dodgeLane(wall.side) : hip.x;
    let kind = n >= R.side && q < .3 ? 'yan' : Math.random() < .5 ? 'alt' : 'üst'; if (Q.last.length > 1 && Q.last.every(l => l === kind)) kind = kind === 'alt' ? 'üst' : 'alt'; Q.last = [...Q.last, kind].slice(-2);
    const w = { kind, side: at < W / 2 ? -1 : 1, t: 0, T: time, pair: kind !== 'yan' && n >= R.pair && Math.random() < .3 };
    // Yıldız, hareketi büyük yapanındır: zıplarken yana açılan elin ya da duvardan iyice uzaklaşan gövdenin olduğu yerde durur.
    if (kind !== 'üst' && !w.pair && --Q.starIn < 0) {
      Q.starIn = 2 + Math.random() * 2 | 0; const s = at < W / 2 - S * .1 ? 1 : at > W / 2 + S * .1 ? -1 : Math.random() < .5 ? -1 : 1;
      w.star = kind === 'alt' ? { x: clamp(at + s * S * .46, S * .09, W - S * .09), y: Math.max(S * .1, this.base.nose - S * .15) } : { x: clamp(W / 2 - w.side * S * .4, S * .09, W - S * .09), y: this.base.nose + S * .2 };
    }
    this.walls.push(w); return time;
  },
  // Engel aşıldı mı? log: son bir saniyede belin ne kadar kalktığı, başın ne kadar indiği, ayakların ne kadar yerden kesildiği.
  dodgePass(w, hip, R) {
    const { S, W } = this, L = this.log.filter(l => this.t - l.t < R.win + Math.max(0, w.t - w.T)), side = (hip.x - W / 2) * w.side < -S * .05;
    return w.kind === 'yan' ? side : (!w.pair || side) && L.some(l => this.dodgeDid(w.kind, l, R));
  },
  dodgeDid(kind, l, R) { const { S } = this; return kind === 'alt' ? l.up > S * .055 * R.ease && l.foot > S * .025 * R.ease : l.down > S * .13 * R.ease; },
  // Oyuncu oynarken kameradan uzaklaşır ya da yaklaşırsa ölçü eskirdi: zıplaması sayılmaz, ayakta duruşu eğilme sanılırdı. Dik ve kıpırdamadan durduğu anlarda ölçü yavaşça tazelenir.
  dodgeStand(p, Q, dt) {
    const y = (a, b) => (p[a].y + p[b].y) / 2, foot = Math.max(p[27].y, p[28].y), hip = y(23, 24), shape = (foot - hip) / Math.max(1, hip - y(11, 12)), S = this.S; Q.shape ||= shape;
    // Çömelince bacak, öne eğilince gövde kısalır; ikisinde de oran bozulur.
    const L = this.log.filter(l => this.t - l.t < .5), still = this.t > .5 && ['up', 'down', 'foot'].every(k => { const v = L.map(l => l[k]); return Math.max(...v) - Math.min(...v) < S * .03; });
    if (still && Math.abs(shape / Q.shape - 1) < .1) this.measure(p, Math.min(1, dt * 2.5));
  },
  dodge(dt) {
    const { base, body: { p } } = this, R = this.dodgeRules(), Q = this.dodge_ ||= this.dodgeStart(), hip = mid(p[23], p[24]); this.stars = this.mode?.stars; this.walls ||= [];
    this.log = [...(this.log || []).filter(l => this.t - l.t < 1.3), { t: this.t, up: base.hip - hip.y, down: p[0].y - base.nose, foot: base.foot - Math.max(p[27].y, p[28].y) }]; if (!this.touch) this.dodgeStand(p, Q, dt);
    const full = R.count && Q.marks + this.walls.filter(w => !w.done).length >= R.count; if (!full && (this.next -= dt) <= 0) this.next = this.dodgeNew(Q, R, hip) * R.gap;
    for (const w of this.walls) {
      const was = w.t; w.t += dt; if (was < w.T - .4 && w.t >= w.T - .4) this.say('tick');
      // Dar ekranda yıldız duranın üstüne düşebilir: hareketi yapmayan alamaz.
      if (w.star && !w.star.got && Math.abs(w.t - w.T) < .25 && this.dodgePass(w, hip, R)) this.dodgeStar(w.star, p);
      if (w.t >= w.T && !w.done) { if (this.dodgePass(w, hip, R)) this.dodgeClear(w, hip, Q, R); else if (w.t >= w.T + R.late) { this.dodgeHit(w, hip, Q, R); if (this.over) return; } }
      if (w.done && w.t > w.T + .35) w.dead = true;
    }
    this.walls = this.walls.filter(w => !w.dead); if (R.count && Q.marks >= R.count && !this.ending) { this.ending = 1; this.confetti(); this.say('level'); }
  },
  dodgeStar(s, p) {
    const { S } = this; if (![0, 11, 12, 15, 16, 19, 20, 23, 24].some(i => Math.hypot(p[i].x - s.x, p[i].y - s.y) < S * .15)) return;
    s.got = true; this.gain(2, s.x, s.y); this.burst(s.x, s.y, '#ffcb2e', 26, 1.1); this.say('star', 1.1);
  },
  dodgeClear(w, hip, Q, R) {
    const { S, W, base } = this, y = base.nose; w.done = true; Q.marks++; Q.clean++; Q.run++; this.series = Q.run; this.bestSeries = Math.max(this.bestSeries, Q.run); this.gain(w.pair ? 2 : 1, hip.x + S * (hip.x < W / 2 ? .24 : -.24), y); this.say('whoosh');
    // Çarpmadan geçilen her beşinci engel 3 puan ekler.
    if (Q.run % 5 === 0) { this.score += 3; this.pops.push({ t: fill(T.series, { n: Q.run }) + ' +3', x: W / 2, y: base.hip - S * .1, age: 0, c: '#7dff9b' }); this.say('level'); if (Q.run % 10 === 0) this.confetti(); }
    if (this.def.lives && Q.clean % 20 === 0 && this.lives < this.def.lives) { this.lives++; this.pops.push({ t: '+1 ♥', x: hip.x, y: base.hip, age: 0, c: '#ff8aa0' }); }
  },
  dodgeHit(w, hip, Q, R) {
    const { S } = this, soon = w.kind !== 'yan' && this.log.some(l => this.dodgeDid(w.kind, l, R)); w.done = w.hit = true; Q.marks++; Q.run = this.series = 0;
    this.pops.push({ t: soon ? T.tooSoon : T.hit, x: this.W / 2, y: hip.y, age: 0, c: soon ? '#ffcb2e' : '#ff5a6e' }); this.burst(hip.x, w.kind === 'alt' ? this.floor - S * .1 : w.kind === 'üst' ? this.base.nose : hip.y, COLORS[w.kind][0], 26, 1);
    if (R.soft) { this.say('bounce'); return; } this.shake = .35; if (this.def.lives) this.lose(); else { this.flash = .6; this.say('miss'); }
  },

  // ---- çizim. Uzaktan gelen her şey ufuktaki tek noktadan büyür; k: 0 uzakta, 1 oyuncunun yanında.
  dodgeAt(k) { const { W, S, base } = this, vx = W / 2, vy = base.nose + S * .4, s = 1 / (1 + (1 - Math.min(k, 1.1)) * 5); return { s, X: v => vx + (v - vx) * s, Y: v => vy + (v - vy) * s }; },
  dodgeDraw(x) {
    if (!this.base) return; const walls = this.walls || [], near = walls.filter(w => !w.hit && w.t >= w.T), far = walls.filter(w => w.t < w.T).reverse(), next = walls.find(w => !w.done), man = this.dodgeMan(x);
    this.dodgeRoad(x); for (const w of far) this.dodgeWall(x, w); if (next && this.wait <= 0 && !this.over) for (const c of this.dodgeCards(next)) this.dodgeCard(x, c, next);
    // Gelen engel oyuncunun arkasındadır, geçen engel önünden gider.
    if (man) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(man.c, man.x, man.y, man.w, man.h, man.x, man.y, man.w, man.h); x.restore(); }
    for (const w of near) this.dodgeWall(x, w); for (const w of walls) if (w.star && !w.star.got && w.t < w.T + .25) this.dodgeGold(x, w);
    if (this.dodgeRules().count && this.dodge_) this.dodgeFlag(x);
  },
  // Oyuncunun görüntüsü, engeller çizilmeden önce noktaların çevresinden kesilir. Hem kamera hem çizilmiş oyuncu için çalışır.
  dodgeMan(x) {
    const p = this.body?.p; if (!p || typeof document === 'undefined' || !x.canvas?.width) return null; const { S, W, H } = this, c = this.man_ ||= document.createElement('canvas'); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const z = c.getContext('2d'), use = [0, 7, 8, 11, 12, 13, 14, 15, 16, 19, 20, 23, 24, 25, 26, 27, 28, 31, 32], xs = use.map(i => p[i].x), ys = use.map(i => p[i].y), pad = S * .2, X = Math.max(0, Math.min(...xs) - pad | 0), Y = Math.max(0, Math.min(...ys) - pad | 0), w = Math.min(W, Math.max(...xs) + pad) - X | 0, h = Math.min(H, Math.max(...ys) + pad) - Y | 0; if (!(w > 1 && h > 1)) return null;
    const path = L => L.forEach((i, j) => z[j ? 'lineTo' : 'moveTo'](p[i].x, p[i].y));
    z.save(); z.beginPath(); z.rect(X, Y, w, h); z.clip(); z.clearRect(X, Y, w, h); z.lineCap = z.lineJoin = 'round'; z.strokeStyle = z.fillStyle = '#fff';
    for (const [a, e] of [[.45, .03], [1, 0]]) { z.globalAlpha = a; z.lineWidth = S * (.095 + e); z.beginPath(); path([11, 13, 15, 19]); path([12, 14, 16, 20]); path([23, 25, 27, 31]); path([24, 26, 28, 32]); z.stroke(); z.lineWidth = S * (.13 + e); z.beginPath(); path([11, 23, 24, 12]); z.closePath(); z.stroke(); z.fill(); z.beginPath(); z.ellipse(p[0].x, p[0].y - S * .015, S * (.105 + e / 2), S * (.125 + e / 2), 0, 0, TAU); z.fill(); }
    z.globalCompositeOperation = 'source-in'; z.globalAlpha = 1; z.drawImage(x.canvas, X, Y, w, h, X, Y, w, h); z.restore(); return { c, x: X, y: Y, w, h };
  },
  // Koşu yolu: iki kenar çizgisi ve oyuncuya doğru akan basamaklar. Hareket, engelin ne zaman varacağını da gösterir.
  dodgeRoad(x) {
    const { W, S, floor, clock } = this, half = Math.min(W * .5, S * .75), l = W / 2 - half, r = W / 2 + half, a = this.dodgeAt(0), b = this.dodgeAt(1.05), run = this.wait > 0 || this.over ? 0 : clock * .5 % 1;
    x.fillStyle = '#0d0a1650'; x.beginPath(); x.moveTo(a.X(l), a.Y(floor)); x.lineTo(a.X(r), a.Y(floor)); x.lineTo(b.X(r), b.Y(floor)); x.lineTo(b.X(l), b.Y(floor)); x.fill();
    x.strokeStyle = '#ffffff'; for (let i = 0; i < 7; i++) { const k = (i + run) / 7 * 1.05, q = this.dodgeAt(k); x.globalAlpha = .12 + .3 * k; x.lineWidth = S * .02 * q.s; x.beginPath(); x.moveTo(q.X(l), q.Y(floor)); x.lineTo(q.X(r), q.Y(floor)); x.stroke(); }
    x.globalAlpha = .7; x.lineWidth = S * .008; x.beginPath(); for (const e of [l, r]) { x.moveTo(a.X(e), a.Y(floor)); x.lineTo(b.X(e), b.Y(floor)); } x.stroke(); x.globalAlpha = 1;
  },
  dodgeWall(x, w) {
    const { S, W, base, floor } = this, half = Math.min(W * .5, S * .75), l = W / 2 - half, r = W / 2 + half, parts = [];
    if (w.kind === 'yan' || w.pair) parts.push(['yan', w.side < 0 ? l : W / 2 + S * .02, w.side < 0 ? W / 2 - S * .02 : r, base.nose - S * .2, floor]);
    if (w.kind === 'alt') parts.push(['alt', l, r, base.foot - S * .1, floor]); if (w.kind === 'üst') parts.push(['üst', l, r, base.nose - S * .2, base.nose + S * .03]);
    const k = w.t / w.T, q = this.dodgeAt(k), o = this.dodgeAt(k - .035), fade = w.t < w.T ? Math.min(1, w.t * 3) : Math.max(0, 1 - (w.t - w.T) / .3); if (!fade) return;
    x.save(); x.lineJoin = 'round'; const poly = (c, L) => { x.fillStyle = c; x.beginPath(); L.forEach(([X, Y], i) => x[i ? 'lineTo' : 'moveTo'](X, Y)); x.closePath(); x.fill(); x.stroke(); };
    for (const [kind, L, D, t, b] of parts) {
      const [c, light, dark] = COLORS[kind]; x.globalAlpha = fade * (w.t < w.T ? .92 : .6); x.strokeStyle = INK; x.lineWidth = S * .012 * q.s;
      // Yüksek engel iki direğin üstünde durur.
      if (kind === 'üst') for (const e of [L, D - S * .05]) poly(dark, [[q.X(e), q.Y(b)], [q.X(e + S * .05), q.Y(b)], [q.X(e + S * .05), q.Y(floor)], [q.X(e), q.Y(floor)]]);
      const top = kind === 'üst' ? b : t; poly(kind === 'üst' ? dark : light, [[q.X(L), q.Y(top)], [q.X(D), q.Y(top)], [o.X(D), o.Y(top)], [o.X(L), o.Y(top)]]);
      if (kind === 'yan') { const e = w.side < 0 ? D : L; poly(dark, [[q.X(e), q.Y(t)], [o.X(e), o.Y(t)], [o.X(e), o.Y(b)], [q.X(e), q.Y(b)]]); }
      const X = q.X(L), Y = q.Y(t), wide = q.X(D) - X, high = q.Y(b) - Y; x.fillStyle = c; x.beginPath(); x.roundRect(X, Y, wide, high, S * .025 * q.s); x.fill(); x.stroke(); x.save(); x.clip(); x.fillStyle = '#ffffff48';
      const g = S * .26 * q.s, lean = Math.min(high, g * .7); if (kind === 'yan') for (let i = 0; i * g * .6 < high; i++) { x.fillRect(X, Y + i * g * .6, wide, g * .16); } else for (let i = -1; X + i * g < X + wide; i++) { const a = X + i * g; x.beginPath(); x.moveTo(a, Y + high); x.lineTo(a + g * .42, Y + high); x.lineTo(a + g * .42 + lean, Y); x.lineTo(a + lean, Y); x.fill(); }
      x.restore();
    }
    x.restore();
  },
  dodgeGold(x, w) {
    const { S, clock } = this, k = w.t / w.T, q = this.dodgeAt(Math.min(1, k)), z = S * .19 * q.s * (1 + .08 * Math.sin(clock * 8)); x.save(); x.globalAlpha = Math.min(1, w.t * 3) * (w.t > w.T ? Math.max(0, 1 - (w.t - w.T) * 4) : 1); x.translate(q.X(w.star.x), q.Y(w.star.y)); x.rotate(Math.sin(clock * 3) * .2);
    x.fillStyle = '#ffcb2e40'; x.beginPath(); x.arc(0, 0, z * .62, 0, TAU); x.fill(); x.drawImage(sprite('yıldız'), -z / 2, -z / 2, z, z); x.restore();
  },
  // Yapılacak hareketin levhası: okla gösterir, okumayan çocuk da anlar. Yana geçiş levhası gidilecek yanda durur. Kamerasız oynarken levhaya dokunmak hareketi yapar.
  dodgeCards(w) {
    const { W, H, U, S } = this, r = U * .115, off = clamp(S * .6, r * 1.2, W / 2 - r * 1.35), out = [], go = -w.side;
    if (w.kind === 'yan' || w.pair) out.push({ x: W / 2 + go * off, y: H * .5, r, kind: 'yan', act: [go, 0], text: go > 0 ? T.goRight : T.goLeft });
    if (w.kind !== 'yan') out.push({ x: W / 2 - (w.pair ? go : 1) * off, y: H * .5, r, kind: w.kind, act: [0, w.kind === 'alt' ? -1 : 1], text: w.kind === 'alt' ? T.jump : T.duck });
    return out;
  },
  // Dokunulan levhanın hareketi (touch.js sorar).
  dodgeTap(X, Y) { const w = this.walls?.find(w => !w.done); return w && this.dodgeCards(w).find(c => Math.hypot(X - c.x, Y - c.y) < c.r * 1.35)?.act; },
  dodgeCard(x, c, w) {
    const { U } = this, now = w.t > w.T - .4, [col, light] = COLORS[c.kind], k = clamp(w.t / (w.T - .2), 0, 1), z = now ? 1.14 + .04 * Math.sin(this.clock * 24) : 1; x.save(); x.translate(c.x, c.y); x.scale(z, z); const r = c.r * .8;
    x.fillStyle = now ? col : '#0d0a16b8'; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.lineCap = 'round'; x.lineWidth = r * .12; x.strokeStyle = '#ffffff50'; x.stroke(); x.strokeStyle = now ? '#fff' : light; x.beginPath(); x.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * k); x.stroke();
    x.save(); x.rotate(Math.atan2(c.act[1], c.act[0])); const s = r * .56; x.fillStyle = now ? '#fff' : light; x.strokeStyle = INK; x.lineWidth = r * .06; x.lineJoin = 'round'; x.beginPath(); for (const [a, b] of [[-1, -.36], [.05, -.36], [.05, -.95], [1.05, 0], [.05, .95], [.05, .36], [-1, .36]]) x.lineTo(a * s, b * s); x.closePath(); x.fill(); x.stroke(); x.restore();
    this.label(x, c.text, 0, r * 1.42, Math.min(U * .062, r * 3.4 / c.text.length * 1.35), now ? '#fff' : light); x.restore();
  },
  // Parkurda puanın altında kalan yol: robot bayrağa doğru ilerler.
  dodgeFlag(x) {
    const { U, W, H } = this, n = this.dodge_.marks, w = U * .3, h = U * .026, X = U * .045, Y = U * (H > W ? .34 : .225), z = U * .06, k = Math.min(1, n / COURSE); x.save(); x.fillStyle = '#0d0a16b8'; x.beginPath(); x.roundRect(X, Y, w, h, h / 2); x.fill(); x.fillStyle = '#7dff9b'; x.beginPath(); x.roundRect(X, Y, Math.max(h, w * k), h, h / 2); x.fill();
    x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = U * .004; x.fillRect(X + w - h * .2, Y - h * 1.5, h * .25, h * 2.5); x.beginPath(); x.moveTo(X + w, Y - h * 1.5); x.lineTo(X + w + h * 1.6, Y - h * .8); x.lineTo(X + w, Y - h * .1); x.closePath(); x.fillStyle = '#ff3d5a'; x.fill(); x.stroke();
    x.drawImage(sprite('robot-sevinc'), X + (w - h) * k + h / 2 - z / 2, Y + h / 2 - z / 2, z, z); x.font = `700 ${U * .034}px Rubik,system-ui,sans-serif`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(`${n}/${COURSE}`, X, Y + h * 2.4); x.restore();
  },
});
