// Hava tenisi: raket eli izler, top karşı rakete yollanır.
// Klasik: robota karşı üç can. Sürpriz: ortadaki baloncuklar büyük raket, buz ya da ikinci top verir. Sakin: küçükler için geniş raket ve yavaş top, can gitmez. Çift: iki kişi aynı ekranda, beş sayı maçı bitirir.
import { T } from '../i18n/oyun.js';
import { Game, drawBall, sprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', TEAM = ['#1e7bff', '#ff3d5a'], rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// half: raketin yarı eni, v: topun ilk hızı, most: en yüksek hızı, bot: robotun hızı (hepsi U ile).
export const RULES = {
  klasik: { half: .17, v: .7, most: 1.5, up: 1.045, bot: .42 },
  surpriz: { half: .16, v: .72, most: 1.35, up: 1.035, bot: .42, gifts: true },
  sakin: { half: .26, v: .42, most: .5, up: 1.01, calm: true },
  cift: { half: .16, v: .6, most: 1.25, up: 1.05, duo: true },
};
export const GIFTS = ['raket', 'buz', 'tenis'], LAST = 7, WINS = 5, R = .036;   // LAST: armağanın süresi, saniye

Object.assign(Game.prototype, {
  pongRules() { return RULES[this.mode?.id] || RULES.klasik; },
  // p raketin gittiği yöndür, q topun iki raket arasındaki yeridir. İki kişilik yatay ekranda raketler solda ve sağda, öbürlerinde altta ve üsttedir.
  pongPlace() {
    const { U, W, H } = this, duo = this.pongRules().duo, side = duo && W > H;
    const q = side ? [W * .08, W * .9] : [H * (W > H ? .87 : .82), Math.max(H * .2, U * (W > H ? .345 : .52))];
    const P = { side, q, lo: side ? U * .27 : 0, hi: side ? H * .97 : W, half: U * this.pongRules().half, at: (p, q) => side ? { x: q, y: p } : { x: p, y: q }, from: (x, y) => side ? { p: y, q: x } : { p: x, q: y } };
    // Üç boyutlu kortta elin ve efektlerin yeri sahneden okunur; kurallar aynı düz alanda çalışır.
    const scene = this.view?.scene; if (scene?.aimAt) { scene.duo3 = !!duo; scene.aimAt(P, W, H, U); P.at = (p, q) => scene.see(p, q); P.from = (x, y) => scene.from(x, y); } return P;
  },
  pongStart(P) {
    // Sürümler gelmeden önceki rekor klasik sürümde kalır.
    if (this.mode?.id === 'klasik') this.best = Math.max(this.best, Game.best(Game.key('pong', null, null, this.touch)));
    const mid = (P.lo + P.hi) / 2; return { W: this.W, H: this.H, at: [mid, mid], mv: [0, 0], keys: [null, null], balls: [], wait: 0, to: 0, wins: [0, 0], glow: [0, 0], hidden: new Set(), gift: null, next: 6, big: 0, ice: 0, turn: Math.random() * 3 | 0, face: '', till: 0, aim: 0, end: 0 };
  },
  // Kısa sahada top yavaş başlar, uzun sahada sakin top biraz hızlanır: karşılamaya her ekranda yetecek süre kalsın.
  pongPace(P) { const d = Math.abs(P.q[0] - P.q[1]) / this.U; return this.pongRules().calm ? clamp(d / .9, 1, 1.4) : clamp(d / .85, .65, 1); },
  // Servis karşı raketin önünde kısa süre bekler, oyuncu topu görüp elini hazırlar.
  pongServe(to, extra) {
    const Q = this.pong_, P = this.pongPlace(), { U } = this, C = this.pongRules(), dir = Math.sign(P.q[to] - P.q[1 - to]), v = U * C.v * (extra ? 1 : this.pongPace(P));
    Q.balls.push({ p: extra?.p ?? (P.lo + P.hi) / 2, q: extra?.q ?? P.q[1 - to] + (P.q[to] - P.q[1 - to]) * .16, hold: extra ? 0 : .7, vp: rnd(.12, .35) * v / C.v * (Math.random() < .5 ? -1 : 1), vq: dir * v, s: v, a: 0, by: to ? 0 : 1 });
  },
  // Rakete gelen elin yeri. Kaybolan el raketi oynatmaz; tuşla oynarken duran fare raketi geri çekmez.
  pongHands(hands, P) {
    const Q = this.pong_, duo = this.pongRules().duo, mid = (P.q[0] + P.q[1]) / 2, spots = hands.filter(h => !h.lost).map(h => P.from(h.l[9].x, h.l[9].y));
    return [0, 1].map(i => { const own = duo ? spots.filter(s => (s.q - mid) * (P.q[i] - mid) > 0) : i ? [] : spots; const s = own.sort((a, b) => Math.abs(a.p - Q.at[i]) - Math.abs(b.p - Q.at[i]))[0]; if (!s) return null; const k = Q.keys[i]; if (k && Math.hypot(s.p - (k.p ??= s.p), s.q - (k.q ??= s.q)) < this.U * .02) return null; Q.keys[i] = null; return s.p; });
  },
  pong(dt, hands) {
    const { U, W, H, clock } = this, C = this.pongRules(), P = this.pongPlace(), Q = this.pong_ ||= this.pongStart(P); this.stars = this.mode?.stars || this.stars; const len = P.hi - P.lo;
    // Ekran dönünce raketler oranını korur, top yeniden atılır.
    if (Q.W !== W || Q.H !== H) { Q.W = W; Q.H = H; Q.at = [(P.lo + P.hi) / 2, (P.lo + P.hi) / 2]; Q.keys = [null, null]; Q.balls = []; Q.gift = null; Q.wait = 1; }
    Q.glow = Q.glow.map(g => Math.max(0, g - dt)); if (Q.end > 0) { if ((Q.end -= dt) <= 0) { Q.end = .001; this.finish(); } return; }
    const half = [P.half * (this.t < Q.big ? 1.6 : 1), P.half], goal = this.pongHands(hands, P), put = (i, to) => { const o = Q.at[i]; Q.at[i] = len < half[i] * 2 ? (P.lo + P.hi) / 2 : clamp(to, P.lo + half[i], P.hi - half[i]); Q.mv[i] = (Q.at[i] - o) / Math.max(dt, .001); };
    for (const i of C.duo ? [0, 1] : [0]) {
      const k = this.pushed && (C.duo ? this.pushed[i] : { x: this.pushed[0].x + this.pushed[1].x, y: this.pushed[0].y + this.pushed[1].y }), d = k && Math.sign(P.side ? k.y : k.x);
      if (d) { Q.keys[i] = {}; put(i, Q.at[i] + d * U * 1.35 * dt); } else put(i, goal[i] == null ? Q.at[i] : Q.at[i] + (goal[i] - Q.at[i]) * (1 - Math.exp(-dt * 22)));
    }
    if (!C.duo) {
      // Robot en yakındaki topa gider. Sakin sürümde hep yetişir.
      const b = Q.balls.filter(b => b.vq * (P.q[1] - P.q[0]) > 0).sort((a, b) => Math.abs(a.q - P.q[1]) - Math.abs(b.q - P.q[1]))[0], to = b ? b.p + b.vp * .08 : (P.lo + P.hi) / 2, v = C.calm ? 9 : (C.bot + Math.min(.3, this.score * .008)) * clamp(len / U / 1.7, .72, 1) * (b ? 1 : .5);
      put(1, Q.at[1] + clamp(to - Q.at[1], -U * v * dt, U * v * dt));
    }
    if (!Q.balls.length && (Q.wait -= dt) <= 0) this.pongServe(C.duo ? Q.to : 0);
    if (C.gifts) { if (!Q.gift && (Q.next -= dt) <= 0) Q.gift = { k: GIFTS[Q.turn++ % 3], p: rnd(P.lo + U * .15, P.hi - U * .15), q: (P.q[0] + P.q[1]) / 2, r: U * .075, born: clock }; }
    const slow = this.t < Q.ice ? .55 : 1, r = U * R;
    for (const b of Q.balls) {
      if (b.hold > 0) { b.hold -= dt; continue; }
      const n = Math.ceil(dt * b.s / (r * .7)) || 1, d = dt * slow / n; b.a += b.vp / r * dt * .4;
      for (let k = 0; k < n && !b.dead; k++) {
        const q0 = b.q; b.p += b.vp * d; b.q += b.vq * d;
        if (b.p < P.lo + r && b.vp < 0 || b.p > P.hi - r && b.vp > 0) { b.p = clamp(b.p, P.lo + r, P.hi - r); b.vp *= -1; b.hitAt = clock; b.hitN = P.side ? Math.PI / 2 : 0; this.say('puck', .8); }
        const G = Q.gift; if (G && Math.hypot(b.p - G.p, b.q - G.q) < G.r + r) this.pongGift(G, P);
        for (const i of [0, 1]) {
          const dir = Math.sign(P.q[i] - P.q[1 - i]), face = P.q[i] - dir * (r + U * .015); if (b.vq * dir <= 0 || (b.q - face) * dir < 0 || (q0 - face) * dir > r || Math.abs(b.p - Q.at[i]) > half[i] + r * .8) continue;
          b.s = Math.min(U * C.most * (C.calm ? this.pongPace(P) : 1), b.s * C.up); const me = C.duo || !i; b.q = face;
          // Robot köşeye nişan alır; sakin sürümde top oyuncunun yakınına döner.
          if (me) b.vp = clamp((b.p - Q.at[i]) / half[i] * U * .6 + Q.mv[i] * .12, -U * .9, U * .9); else if (C.calm) { const T = Math.abs(P.q[0] - P.q[1]) / b.s; b.vp = clamp((clamp(Q.at[0] + rnd(-.45, .45) * U, P.lo + r, P.hi - r) - b.p) / T, -U * .4, U * .4); } else b.vp = clamp((b.p - Q.at[1]) / half[1] * U * .45 + rnd(-.38, .38) * U, -U * .8, U * .8);
          b.vq = -dir * b.s; b.hitAt = clock; b.hitN = P.side ? 0 : Math.PI / 2; b.by = i; this.say('puck'); const at = P.at(b.p, P.q[i]); this.burst(at.x, at.y, C.duo ? TEAM[i] : i ? '#ff5a6e' : '#ffcb2e', 8, .5);
          if (!me) continue; this.bestSeries = Math.max(this.bestSeries, ++this.series);
          if (C.calm) { this.score++; this.pops.push({ t: String(this.score), x: at.x, y: at.y - U * .06, age: 0, c: '#fff' }); if (this.score % 10 === 0) { this.confetti(); this.say('level'); } } else if (C.duo) this.score++; else this.gain(1, at.x, at.y - U * .05);
        }
        for (const i of [0, 1]) { const dir = Math.sign(P.q[i] - P.q[1 - i]); if (!b.dead && (b.q - P.q[i]) * dir > U * .1) this.pongOut(b, i, P, C); }
        if (this.over || Q.end) return;
      }
    }
    Q.balls = Q.balls.filter(b => !b.dead);
  },
  pongOut(b, i, P, C) {
    const { U } = this, Q = this.pong_, last = Q.balls.filter(b => !b.dead).length === 1, at = P.at(b.p, P.q[i]); b.dead = true; Q.wait = 1; Q.to = i;
    if (C.duo) { const w = 1 - i; Q.wins[w]++; Q.glow[w] = 1; this.burst(at.x, at.y, TEAM[w], 26, 1.1); this.say('star'); this.series = 0; if (Q.wins[w] >= WINS) { Q.end = 1.8; this.confetti(); } return; }
    if (i) { this.gain(5, at.x, at.y + U * .1); this.burst(at.x, at.y, '#ffcb2e', 26, 1.1); this.say('star'); Q.face = 'robot-uzgun'; Q.till = this.clock + 1.2; return; }
    this.series = 0; Q.face = 'robot-sevinc'; Q.till = this.clock + 1.2;
    // Ekranda başka top varken kaçan top can götürmez.
    if (C.calm || !last) { this.say('miss', .6); return; } this.lose();
  },
  pongGift(G, P) {
    const Q = this.pong_, at = P.at(G.p, G.q), i = GIFTS.indexOf(G.k); Q.gift = null; Q.next = rnd(8, 11); if (!i) Q.big = this.t + LAST; else if (i === 1) Q.ice = this.t + LAST; else this.pongServe(1, { p: G.p, q: G.q });
    this.pops.push({ t: T.pongGifts[i], x: clamp(at.x, this.U * .35, this.W - this.U * .35), y: at.y, age: -.4, c: '#7dffea' }); this.burst(at.x, at.y, '#7dffea', 26, 1.2); this.say('star');
  },
  pongDraw(x) {
    const deep = !this.demo && this.view?.scene?.aimAt; if (this.over && !this.demo && !deep) return; const { U, W, H, clock } = this, P = this.pongPlace(), Q = deep ? this.pong_ ||= this.pongStart(P) : this.pong_, C = this.pongRules(), mid = (P.q[0] + P.q[1]) / 2;
    const scene = deep && this.view.scene, now = performance.now(), dt = Math.min(.1, (now - (this.pongLast || now)) / 1000); this.pongLast = now;
    if (scene) {
      x.drawImage(scene.render({ Q, P, W, H, U, t: clock, dt, half: [P.half * (this.t < Q.big ? 1.6 : 1), P.half], duo: !!C.duo, end: this.over || this.ending > 0 || Q.end > 0 }), 0, 0, W, H);
      if (!this.touch && this.view.frame) { x.save(); x.translate(-U * .02, H > W ? H * .37 - H + U * .36 : H * .43 - H + U * .2); this.wildMirror(x); x.restore(); }
      for (const b of Q.balls) if (b.hold > 0) { const at = scene.see(b.p, b.q); x.strokeStyle = '#fff'; x.lineWidth = U * .008; x.beginPath(); x.arc(at.x, at.y, U * (.05 * at.k + b.hold * .09), 0, TAU); x.stroke(); }
    } else this.pongFlat(x, P);
    if (!Q || this.demo || this.over) return; if (this.t < Q.ice) { x.fillStyle = '#9fe8ff1c'; x.fillRect(-U * .1, -U * .1, W + U * .2, H + U * .2); }
    const G = Q.gift; if (G) { const at = P.at(G.p, G.q), k = Math.min(1, (clock - G.born) * 4) * (at.k ?? 1), s = G.r * k * (1 + .05 * Math.sin(clock * 5)); x.fillStyle = '#0b3a5cd0'; x.strokeStyle = '#7dffea'; x.lineWidth = U * .008 * k; x.beginPath(); x.arc(at.x, at.y, s, 0, TAU); x.fill(); x.stroke(); x.drawImage(sprite(G.k), at.x - s * .75, at.y - s * .75, s * 1.5, s * 1.5); }
    if (C.duo) for (const i of [0, 1]) { const at = P.side ? { x: Math.min(W / 2, W - U * .98) + (i ? 1 : -1) * U * (scene ? .19 : .1), y: U * .14 } : { x: W - U * .1, y: mid + (i ? -1 : 1) * U * .1 }, z = 1 + Q.glow[i] * .25; x.save(); x.translate(at.x, at.y); x.scale(z, z); x.fillStyle = TEAM[i]; x.strokeStyle = Q.glow[i] ? '#fff' : INK; x.lineWidth = U * .008; x.beginPath(); x.roundRect(-U * .07, -U * .055, U * .14, U * .11, U * .04); x.fill(); x.stroke(); x.font = `800 ${U * .085}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(Q.wins[i], 0, U * .006); x.restore(); }
    [['big', '#ffcb2e'], ['ice', '#7dffea']].filter(([k]) => this.t < Q[k]).forEach(([k, c], n) => { const y = U * (H > W ? .29 : .245) + n * U * .032; x.fillStyle = INK; x.beginPath(); x.roundRect(U * .045, y, U * .3, U * .022, U * .011); x.fill(); x.fillStyle = c; x.beginPath(); x.roundRect(U * .049, y + U * .004, Math.max(U * .014, U * .292 * (Q[k] - this.t) / LAST), U * .014, U * .007); x.fill(); });
  },
  // Sahne açılamazsa kullanılan düz çizim.
  pongFlat(x, P) {
    const { U, W, clock } = this, Q = this.pong_, C = this.pongRules(), mid = (P.q[0] + P.q[1]) / 2, line = (p, q, a, b) => { const s = P.at(p, q), e = P.at(a, b); x.beginPath(); x.moveTo(s.x, s.y); x.lineTo(e.x, e.y); x.stroke(); };
    // Gerçekçi kortun çizgileri resmin içindedir; iki kişide alanları yine orta çizgi ayırır.
    x.strokeStyle = '#ffffff70'; x.lineWidth = U * .006; if (C.duo || !this.view?.fon) { x.setLineDash([U * .03, U * .03]); line(P.lo, mid, P.hi, mid); x.setLineDash([]); } if (P.side) { x.strokeStyle = '#ffffff40'; line(P.lo, P.q[0], P.lo, P.q[1]); }
    if (!C.duo && !this.demo) { const s = U * .15, f = Q && clock < Q.till ? Q.face : 'robot-merhaba'; x.drawImage(sprite(f), (Q ? Q.at[1] : W / 2) - s / 2, P.q[1] - s * 1.02 - Math.abs(Math.sin(clock * (f === 'robot-sevinc' ? 9 : 2))) * U * .01, s, s); }
    for (const i of [0, 1]) {
      const h = P.half * (!i && Q && this.t < Q.big ? 1.6 : 1), c = C.duo ? TEAM[i] : i ? '#ff3d5a' : '#ffcb2e', at = P.at(Q ? Q.at[i] : (P.lo + P.hi) / 2, P.q[i]); x.save(); x.translate(at.x, at.y); if (P.side) x.rotate(Math.PI / 2);
      const g = x.createLinearGradient(0, -U * .02, 0, U * .02); g.addColorStop(0, '#fff'); g.addColorStop(.35, c); g.addColorStop(1, c); for (const [f, e, o] of [['#0d0a1670', .006, .012], ['#fff', .006, 0], [g, 0, 0]]) { x.fillStyle = f; x.beginPath(); x.roundRect(-h - U * e, -U * (.018 + e - o), h * 2 + U * e * 2, U * (.036 + e * 2), U * .024); x.fill(); } x.restore();
    }
    for (const b of Q?.balls || []) { const at = P.at(b.p, b.q); if (b.hold > 0) { x.strokeStyle = '#fff'; x.lineWidth = U * .008; x.beginPath(); x.arc(at.x, at.y, U * (R + .012 + b.hold * .09), 0, TAU); x.stroke(); } drawBall(x, 'tenis', at.x, at.y, U * (R + .002), b.a, b, clock); }
  },
});
