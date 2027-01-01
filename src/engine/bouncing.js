// Top sektir: top elle alttan vurularak havada tutulur.
// Klasik: üç can, top gittikçe ağırlaşır. Pota: top yukarıdan potanın içinden geçince beş puan. Çok: ikinci ve üçüncü top gelir. Sakin: küçükler için yavaş balonlar, can gitmez, her dokunuş sayılır.
import { Game, drawBall, sticker, string } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', TIPS = [4, 8, 12, 16, 20], rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), LOOKS = ['top', 'yıldıztop', 'futbol'];
// G: yer çekimi (U ile), more: her vuruşta eklenen, most: en çok eklenen. balls: kaçıncı vuruşta yeni top gelir.
export const RULES = {
  klasik: { G: .75, more: .02, most: .7, r: .1 },
  pota: { G: .75, more: .008, most: .35, r: .085, hoop: true },
  cok: { G: .5, more: .004, most: .25, r: .085, balls: [8, 24] },
  sakin: { r: .125, balloon: true, times: [12, 32] },
};
export const HOOP = 5;

Object.assign(Game.prototype, {
  ballRules() { return RULES[this.mode?.id] || RULES.klasik; },
  ballStart() {
    // Sürümler gelmeden önceki rekor klasik sürümde kalır.
    if (this.mode?.id === 'klasik') this.best = Math.max(this.best, Game.best(Game.key('ball', null, null, this.touch)));
    return { hits: 0, run: 0, no: 0, hidden: new Set(), hoop: null, swish: 9 };
  },
  // Pota topun uzağında, puanın ve düğmelerin altında kalmayan bir yerde açılır.
  ballHoop() {
    const { U, W, H } = this, b = this.items[0], rx = U * .165, lo = rx + U * .08, hi = W - lo, x0 = b?.x ?? W / 2; let x = rnd(lo, hi); for (let i = 0; i < 12 && Math.abs(x - x0) < Math.min(U * .4, W * .3); i++) x = rnd(lo, hi);
    return { x, y: H * rnd(W > H ? .44 : .36, W > H ? .54 : .5), rx, born: this.clock };
  },
  ballNew(R) {
    const { U, W } = this, Q = this.ball_, r = U * R.r, n = Q.no++;
    if (R.balloon) { this.items.push({ own: true, kind: 'balon' + n % 5, r, x: W * rnd(.25, .75), y: -r, vx: 0, vy: 0, a: 0, w: rnd(0, 6), cool: 0 }); return; }
    // Yeni top, havadaki öteki topların uzağından düşer.
    let x = W / 2; if (this.items.length) x = [.25, .5, .75].map(k => W * k).sort((a, b) => Math.min(...this.items.map(i => Math.abs(i.x - b))) - Math.min(...this.items.map(i => Math.abs(i.x - a))))[0];
    const used = this.items.map(i => i.kind); this.items.push({ own: true, kind: LOOKS.find(k => !used.includes(k)) || 'top', r, x, y: U * .12, vx: rnd(-.15, .15) * U, vy: 0, a: 0, cool: 0 });
  },
  ball(dt, hands) {
    const { U, W, H } = this, R = this.ballRules(), Q = this.ball_ ||= this.ballStart(); this.stars = this.mode?.stars; Q.swish += dt; this.next -= dt;
    const extra = Math.min(R.most || 0, Q.hits * (R.more || 0)), G = U * ((R.G || .5) + extra), lift = Math.sqrt(1 + extra / (R.G || 1)), want = 1 + (R.balls || []).filter(n => Q.hits >= n).length + (R.times || []).filter(s => this.t >= s).length;
    if (this.items.length < want && this.next <= 0) { this.ballNew(R); this.next = R.balloon ? 1.6 : 1; }
    if (R.hoop && !Q.hoop) Q.hoop = this.ballHoop();
    // Kaybolup geri gelen elin atladığı yol topa vurmaz.
    const back = new Set(); for (const h of hands) { if (Q.hidden.has(h.id)) back.add(h); if (h.lost) Q.hidden.add(h.id); else Q.hidden.delete(h.id); } const real = hands.filter(h => !h.lost);
    const n = Math.ceil(dt / .016), d = dt / n;
    for (const b of this.items) {
      if (b.dead) continue; b.cool -= dt;
      for (let k = 0; k < n; k++) {
        const y0 = b.y;
        if (R.balloon) { b.w += d * 2; b.vy += (U * .15 - b.vy) * d * 1.9; b.vx -= b.vx * d * 1.1; b.x += (b.vx + Math.sin(b.w) * U * .05) * d; b.a = Math.sin(b.w) * .1 + clamp(b.vx / U, -.3, .3); } else { b.vy += G * d; b.x += b.vx * d; b.a += b.vx / b.r * d * .6; } b.y += b.vy * d;
        if (b.x < b.r && b.vx <= 0 || b.x > W - b.r && b.vx >= 0) { b.x = clamp(b.x, b.r, W - b.r); b.vx *= -.85; if (!R.balloon) { b.hitAt = this.clock; b.hitN = 0; } } if (b.y < b.r && b.vy < 0) b.vy *= R.balloon ? -.2 : -.6;
        // Yeni pota ele değmeden sayılmaz: düşen top iki potadan birden geçemez.
        const P = Q.hoop; if (P && Q.hits !== P.after && b.vy > 0 && y0 < P.y && b.y >= P.y && Math.abs(b.x - P.x) < P.rx * .8) { this.gain(HOOP, P.x, P.y - U * .06); this.burst(P.x, P.y, '#ffcb2e', 26, 1.1); this.say('star'); Q.last = { ...P }; Q.swish = 0; Q.hoop = { ...this.ballHoop(), after: Q.hits }; }
        if (b.cool > 0) continue;
        // Topun görünen kenarı elin herhangi bir noktasına değince seker; en derin temas geçerlidir.
        const f = (k + 1) / n; let hit = null;
        for (const h of real) h.l.forEach((p, i) => {
          const o = back.has(h) ? p : h.p[i], x = o.x + (p.x - o.x) * f, y = o.y + (p.y - o.y) * f, D = Math.hypot(b.x - x, b.y - y) || 1, r = b.r + h.hs * (TIPS.includes(i) ? .1 : .07), deep = r - D;
          if (deep > 0 && (!hit || deep > hit.deep)) hit = { deep, x, y, r, h, nx: (b.x - x) / D, ny: (b.y - y) / D, vx: (p.x - o.x) / Math.max(dt, .001), vy: (p.y - o.y) / Math.max(dt, .001) };
        });
        if (!hit || (b.vx - hit.vx) * hit.nx + (b.vy - hit.vy) * hit.ny >= 0) continue;   // top zaten uzaklaşıyor
        const { nx, ny } = hit, under = R.balloon || ny < .35;                             // yandan ve alttan dokunuş yukarı atar
        if (R.balloon) { b.vx = clamp(nx * U * .3 + hit.vx * .1, -U * .4, U * .4); b.vy = -clamp(U * .75 + Math.max(0, -hit.vy) * .2, U * .75, U * 1.05); if (b.y < H * .35) b.vy *= .5; }
        // Top ağırlaştıkça vuruş da güçlenir: yüksek puanda da yetişecek kadar yükselir.
        else { b.vx = clamp(b.vx * .4 + nx * U * .55 + hit.vx * .15, -U * .8, U * .8); b.vy = under ? -clamp(U * .85 + Math.max(0, -hit.vy) * .35, U * .85, U * 1.35) * lift * (R.G < .6 ? .85 : 1) : U * .3; b.x = hit.x + nx * hit.r; b.y = hit.y + ny * hit.r; }
        b.cool = R.balloon ? .45 : .2; b.hitAt = this.clock; b.hitN = Math.atan2(ny, nx); this.burst(hit.x, hit.y, '#ffcb2e', 10, .6); this.say(R.balloon ? 'pop' : 'bounce', R.balloon ? .5 : 1);
        // Ekranda kıpırdamadan duran parmak topu sektirir ama puan getirmez.
        if (!under || hit.h.still) continue; Q.hits++; Q.run++; this.series = Q.run; this.bestSeries = Math.max(this.bestSeries, Q.run);
        if (R.balloon) { this.score++; this.pops.push({ t: String(this.score), x: b.x, y: b.y - b.r, age: 0, c: '#fff' }); if (this.score % 10 === 0) { this.confetti(); this.say('level'); } }
        else { this.gain(1, b.x, b.y - b.r); if (R.balls && Q.run % 10 === 0) { this.gain(5, b.x, b.y - b.r * 2.2); this.say('level'); } if (R.balls?.includes(Q.hits)) this.next = Math.max(this.next, .5); }
      }
      if (b.y > H + b.r) { b.dead = true; if (R.balloon) { this.next = .5; continue; } Q.run = 0; this.next = 1; this.lose(); if (this.over) return; }
    }
  },
  ballRing(x, P, front, k = 1, a = 1) {
    const { U } = this, ry = P.rx * .26; x.save(); x.globalAlpha *= a; x.translate(P.x, P.y); x.scale(k, k); x.lineCap = 'round'; x.lineJoin = 'round';
    if (!front) { const w = P.rx * 1.35, h = P.rx * 1.05; x.fillStyle = '#ffffffd8'; x.strokeStyle = INK; x.lineWidth = U * .008; x.beginPath(); x.roundRect(-w / 2, -h - ry * .2, w, h, U * .02); x.fill(); x.stroke(); x.strokeStyle = '#ff5a1f'; x.lineWidth = U * .009; x.strokeRect(-w * .2, -h * .62, w * .4, h * .42); }
    else {
      // File: top geçince savrulur.
      const s = Math.max(0, 1 - this.ball_.swish * 2) * Math.sin(this.ball_.swish * 30) * U * .012; x.lineWidth = U * .006; x.strokeStyle = '#ffffffd0'; x.beginPath(); for (let i = 0; i <= 6; i++) { const u = (i / 3 - 1), X = u * P.rx * .96, Y = Math.sqrt(Math.max(0, 1 - u * u)) * ry; x.moveTo(X, Y); x.lineTo(clamp(u + .33, -1, 1) * P.rx * .55 + s, P.rx * .72); x.moveTo(X, Y); x.lineTo(clamp(u - .33, -1, 1) * P.rx * .55 + s, P.rx * .72); } x.stroke();
    }
    for (const [c, w] of [[INK, .034], ['#ff5a1f', .02]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.ellipse(0, 0, P.rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); x.stroke(); } x.restore();
  },
  // Üç boyutlu kumsal (bounce3d.js): toplar, pota, balonlar ve maskot sahneden gelir; kurallar burada kalır.
  ballScene(x, scene, Q) {
    const { U, W, H, clock } = this, dt = clamp(clock - (Q.seen ?? clock), 0, .1); Q.seen = clock; if (this.lives < (Q.had ?? 0)) Q.sad = clock + 1.4; Q.had = this.lives; if (this.score > (Q.pts ?? 0)) Q.joy = clock + .9; Q.pts = this.score;
    const items = this.items.filter(i => i.own && !i.dead).map(i => { const t = clock - (i.hitAt ?? -9); return { kind: i.kind, x: i.x, y: i.y, r: i.r, a: i.a, w: i.w ?? 0, n: i.n ??= Q.n = (Q.n ?? -1) + 1, hit: t < .5 ? Math.exp(-t * 8) * Math.cos(t * 24) : 0, to: i.hitN ?? 0 }; });
    const hoops = [Q.swish < 1 && Q.last && { ...Q.last, k: clamp((1 - Q.swish) * 3, 0, 1), since: Q.swish }, Q.hoop && { ...Q.hoop, k: clamp((clock - Q.hoop.born) * 2.5, 0, 1), since: 9 }];
    x.drawImage(scene.render({ items, hoops, W, H, U, cam: !this.touch, joy: clock < Q.joy, sad: clock < Q.sad, t: clock, dt }), 0, 0, W, H);
  },
  ballDraw(x) {
    if (this.over && !this.demo) return; if (!this.demo && this.ball_ && this.view?.scene?.bounces) { this.ballScene(x, this.view.scene, this.ball_); return; } const { clock } = this, Q = this.ball_, P = Q?.hoop, old = Q?.swish < .45 ? Q.last : null, k = P ? Math.min(1, .3 + (clock - P.born) * 3) : 1, fade = Q ? 1 - Q.swish / .45 : 0;
    if (old) this.ballRing(x, old, false, 1, fade); if (P) this.ballRing(x, P, false, k);
    for (const i of this.items) if (i.own) {
      if (i.kind.startsWith('balon')) { string(x, i.x, i.y, i.r, i.a, i.w); const s = i.r * 3, t = clock - (i.hitAt ?? -9), q = t < .5 ? .12 * Math.exp(-t * 7) * Math.cos(t * 22) : 0; x.save(); x.translate(i.x, i.y); x.rotate(i.a); x.scale(1 + q, 1 - q); x.drawImage(sticker(i.kind), -s / 2, -s / 2, s, s); x.restore(); }
      else drawBall(x, i.kind, i.x, i.y, i.r, i.a, i, clock);
    }
    if (old) this.ballRing(x, old, true, 1, fade); if (P) this.ballRing(x, P, true, k);
  },
});
