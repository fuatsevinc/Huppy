// Yumruk ve tekme: oyuncunun çevresinde beliren kırmızı yastığa el, maviye ayak vurur. Ölçüler S (boy) birimindedir.
// Klasik: 60 saniye, hedefler hızlanır, altın ve ikili hedef gelir. Kolay: iri ve bekleyen hedef, yavaş dokunuş da sayılır. Kombo: numaralı hedeflere sırayla vurulur.
import { Game, sprite } from './games.js';
import { T, fill } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const seg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
const FEET = [31, 32, 27, 28], HANDS = [19, 20, 15, 16];
// r: hedefin yarıçapı, life: bekleme süresi, speed: vuruş sayılan en düşük hız (saniyede boy), many: aynı anda en çok hedef, gap: iki hedefin arası, gold ve pair: altının ve ikilinin kaç hedefte bir geldiği.
export const RULES = {
  klasik: { r: .1, life: 2.6, speed: .45, many: 3, gap: [.5, .9], gold: [6, 9], pair: [8, 12], faster: 60 },
  kolay: { r: .135, life: 5, speed: .15, many: 1, gap: [.35, .6], gold: [5, 7], faster: Infinity },
  kombo: { r: .105, life: 0, speed: .4, combo: [2, 5], faster: Infinity },
};

Object.assign(Game.prototype, {
  fightRules() { return RULES[this.mode?.id] || RULES.klasik; },
  fightStart() {
    // Sürümler gelmeden önceki rekor klasik sürümde kalır.
    if (this.mode?.id === 'klasik') this.best = Math.max(this.best, Game.best(Game.key('fight', null, null, this.touch)));
    return { goldIn: 4, pairIn: 9, done: 0, clean: 0, group: 0, gone: [] };
  },
  // Hedefin yeri. Kenarda duranın öbür yanında, puanın ve düğmelerin altında kalmayan, başka hedefe değmeyen bir nokta; bulunamazsa null.
  fightSpot(foot, R, hip, side = 0) {
    const { S, W, H, base } = this, r = S * R.r, room = s => s < 0 ? hip.x - r : W - r - hip.x, near = S * (foot ? .3 : .28) + (R.r > .11 ? S * .03 : 0);
    for (let i = 0; i < 40; i++) {
      let s = side || (Math.random() < .5 ? -1 : 1); if (room(s) < near && room(-s) > room(s)) { if (side) return null; s = -s; }
      const x = clamp(hip.x + s * rnd(near, Math.max(near, Math.min(S * (foot ? .42 : .44), room(s)))), r * 1.25, W - r * 1.25), top = this.keeperClear(x) + r * 1.1;
      const y = clamp(foot ? base.foot - S * rnd(.14, .32) : base.nose + S * rnd(-.12, R.combo ? .4 : .28), Math.max(r, top), H - r);
      if (!this.pads_.some(o => Math.hypot(o.x - x, o.y - y) < (r + o.r) * (R.combo ? 1.1 : 1.4))) return { foot, r, x, y, side: s, age: 0 };
    }
    return null;
  },
  fightNew(Q, R, hip, hard) {
    if (R.combo) {
      // Kombo: iki hedefle başlar, her iki temiz komboda bir uzar. Eller sırayla sağ ve sol, en çok bir tekme.
      const n = Math.min(R.combo[1], R.combo[0] + (Q.clean >> 1)), kick = Q.done > 1 && Math.random() < .6 ? Math.random() * n | 0 : -1; let s = Math.random() < .5 ? -1 : 1; Q.group++;
      let best = []; for (let tries = 0; tries < 60 && this.pads_.length < n; tries++) { this.pads_.length = 0; for (let i = 0; i < n; i++, s = -s) { const p = this.fightSpot(i === kick, R, hip, s) || this.fightSpot(i === kick, R, hip); if (p) this.pads_.push({ ...p, n: this.pads_.length + 1, life: 0 }); } if (this.pads_.length > best.length) best = [...this.pads_]; } this.pads_ = best;   // dar ekranda hepsi sığmazsa en uzun dizi kalır
      const life = 2.4 + this.pads_.length * (this.touch ? 1 : 1.25); for (const p of this.pads_) { p.life = life; p.age = -(p.n - 1) * .1; } Q.missed = false; Q.size = this.pads_.length; return;
    }
    if (R.pair && --Q.pairIn < 0 && !this.pads_.length) {
      const a = this.fightSpot(false, R, hip, -1), b = this.fightSpot(false, R, hip, 1); if (a && b) { b.y = a.y; Q.group++; Q.pairIn = Math.round(rnd(...R.pair)); if (b.y >= this.keeperClear(b.x) + b.r) { for (const p of [a, b]) this.pads_.push({ ...p, pair: Q.group, life: R.life * 1.5 / hard }); return; } }
    }
    const p = this.fightSpot(Math.random() < .38, R, hip); if (!p) return; const gold = R.gold && --Q.goldIn < 0; if (gold) Q.goldIn = Math.round(rnd(...R.gold)); this.pads_.push({ ...p, gold, life: R.life / hard });
  },
  fight(dt) {
    const { S, body: { p } } = this, R = this.fightRules(), Q = this.fight_ ||= this.fightStart(), hip = mid(p[23], p[24]), hard = 1 + this.t / R.faster; this.stars = this.mode?.stars; this.pads_ ||= [];
    for (const o of Q.gone) { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += S * 2 * dt; } Q.gone = Q.gone.filter(o => o.t < .5);
    this.next -= dt; if (this.next <= 0 && (R.combo ? !this.pads_.length : this.pads_.length < R.many && !this.pads_.some(t => t.pair))) { this.fightNew(Q, R, hip, hard); this.next = R.combo ? .7 : rnd(...R.gap) / hard; }
    const turn = R.combo ? Math.min(...this.pads_.map(t => t.n)) : 0;
    for (const t of this.pads_) {
      t.age += dt; t.wobble = Math.max(0, (t.wobble || 0) - dt * 3); t.told = Math.max(0, (t.told || 0) - dt); if (t.lit != null && (t.lit -= dt) <= 0) t.lit = null;
      if (t.age > t.life) { this.fightMiss(t, Q, R); continue; } if (t.age < 0 || t.lit != null) continue;
      const hit = this.fightTouch(t, t.foot ? FEET : HANDS, R, dt), wrong = !hit && this.fightTouch(t, t.foot ? HANDS : FEET, { ...R, speed: Math.max(.45, R.speed) }, dt, false);
      if (hit === 'fast' && !(turn && t.n !== turn)) { this.fightHit(t, hip, Q, R); if (R.combo) break; } else if ((hit || wrong === 'fast') && !t.told) this.fightTell(t, hit === 'fast' ? null : hit ? T.hitFast : t.foot ? T.kick : T.punch);
    }
    this.pads_ = this.pads_.filter(t => !t.dead);
  },
  // Vuruş: 'fast' sayılan hız, 'slow' hedefte duran ya da yavaş geçen el. Hedef belirirken orada olan el yavaş sayılmaz, uyarı çıkmaz.
  fightTouch(t, limbs, R, dt, own = true) {
    let slow = false; for (const i of limbs) { const j = this.joint(i); if (seg(t, { x: j.px, y: j.py }, j) > t.r * 1.15) continue; if (Math.hypot(j.x - j.px, j.y - j.py) / dt >= this.S * R.speed) return 'fast'; slow = true; }
    if (!own) return ''; t.rest = slow ? (t.rest ?? (t.age < .1 ? -9 : 0)) + dt : t.age < .1 ? undefined : 0; return slow && t.rest > .45 ? 'slow' : '';
  },
  // Sayılmayan vuruş cevapsız kalmaz: yastık sallanır, ne yapılacağı yazar.
  fightTell(t, text) { t.told = .9; t.wobble = 1; this.say('bounce'); if (text) this.pops.push({ t: text, x: t.x, y: t.y - t.r * 1.1, age: 0, c: '#fff' }); },
  fightHit(t, hip, Q, R) {
    const { S } = this, quick = t.age < t.life * .4, color = t.foot ? '#1e7bff' : '#ff3d5a'; this.say('punch', t.foot ? .8 : 1.1); this.burst(t.x, t.y, t.gold ? '#ffcb2e' : color, t.gold ? 40 : 24, 1.1);
    // İkili hedef: iki elin vuruşu kısa aralıkla gelmeli.
    if (t.pair) { const o = this.pads_.find(q => q !== t && q.pair === t.pair); if (o && o.lit == null) { t.lit = this.touch ? 1.2 : .7; return; } if (o) this.fightAway(o, hip, Q); this.fightAway(t, hip, Q); this.gain(5, hip.x, this.base.nose - S * .05); this.confetti(); this.say('star'); this.streak(t.x, t.y - t.r); return; }
    this.fightAway(t, hip, Q);
    if (R.combo) {
      this.gain(1, t.x, t.y); if (this.pads_.some(q => !q.dead)) return; Q.done++; if (Q.missed) return; Q.clean++; this.series = Q.clean; this.bestSeries = Math.max(this.bestSeries, Q.clean); this.score += Q.size; this.pops.push({ t: fill(T.comboDone, { n: Q.size }), x: this.W / 2, y: this.base.hip - S * .1, age: 0, c: '#7dff9b' }); this.say('level'); if (Q.size > 3) this.confetti(); return;
    }
    this.gain(t.gold ? 3 : quick ? 2 : 1, t.x, t.y); if (t.gold) this.say('star'); this.streak(t.x, t.y - t.r);
  },
  fightAway(t, hip, Q) { t.dead = true; Q.gone.push({ foot: t.foot, gold: t.gold, x: t.x, y: t.y, r: t.r, vx: (t.x - hip.x) * 3, vy: -this.S * .5, t: 0 }); },
  // Kaçan hedef seriyi bitirir; can gitmez, puan düşmez.
  fightMiss(t, Q, R) {
    t.dead = true; this.lastGood = -9; if (R.combo) { for (const q of this.pads_) q.dead = true; if (Q.missed) return; Q.missed = true; Q.done++; Q.clean = Math.max(0, Q.clean - 1); this.series = 0; }
    this.pops.push({ t: T.missed, x: t.x, y: t.y, age: 0, c: '#ff8aa0' }); this.say('miss');
  },
  fightDraw(x) {
    const { S, clock } = this, Q = this.fight_, R = this.fightRules(), P = this.pads_ || [], turn = R.combo ? Math.min(...P.map(t => t.n)) : 0; if (!this.base) return;
    const pad = (t, X, Y, r) => { const s = r * 2.5; if (t.gold) { x.fillStyle = '#ffcb2e70'; x.beginPath(); x.arc(X, Y, r * (1.25 + .06 * Math.sin(clock * 8)), 0, TAU); x.fill(); } x.drawImage(sprite(t.foot ? 'hedef1' : 'hedef0'), X - s / 2, Y - s / 2, s, s); if (t.gold) x.drawImage(sprite('yıldız'), X - r * .62, Y - r * .62, r * 1.24, r * 1.24); };
    // Kombo yolu ve ikili hedefin bağı.
    x.save(); x.lineCap = 'round'; if (R.combo && P.length > 1) { x.strokeStyle = '#ffffff80'; x.lineWidth = S * .014; x.setLineDash([S * .01, S * .035]); x.beginPath(); P.forEach((t, i) => x[i ? 'lineTo' : 'moveTo'](t.x, t.y)); x.stroke(); x.setLineDash([]); }
    const two = P.filter(t => t.pair); if (two.length === 2) for (const [c, w] of [[INK, .034], ['#ffcb2e', .02]]) { x.strokeStyle = c; x.lineWidth = S * w; x.beginPath(); x.moveTo(two[0].x, two[0].y); x.quadraticCurveTo((two[0].x + two[1].x) / 2, two[0].y + S * .1, two[1].x, two[1].y); x.stroke(); }
    for (const o of Q?.gone || []) { x.save(); x.globalAlpha = 1 - o.t * 2; x.translate(o.x, o.y); x.rotate(o.t * 9 * Math.sign(o.vx || 1)); pad(o, 0, 0, o.r * (1 + o.t * .6)); x.restore(); }
    for (const t of [...P].reverse()) {
      const k = clamp(t.age * 7, 0, 1), r = t.r * k, left = 1 - Math.max(0, t.age) / t.life, off = turn && t.n !== turn; if (!k) continue;
      x.save(); x.translate(t.x + Math.sin(clock * 45) * S * .012 * (t.wobble || 0), t.y); x.globalAlpha = off ? .55 : 1; if (t.n && !off) { const z = 1 + .05 * Math.sin(clock * 9); x.scale(z, z); } pad(t, 0, 0, r);
      if (t.lit != null) { x.fillStyle = '#7dff9b90'; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); }
      if (!off) { x.strokeStyle = left < .3 ? '#ff5a6e' : '#ffcb2e'; x.lineWidth = S * .018; x.beginPath(); x.arc(0, 0, r * 1.2, -Math.PI / 2, -Math.PI / 2 + TAU * left); x.stroke(); }
      if (t.n) { x.fillStyle = off ? '#fff' : '#ffcb2e'; x.strokeStyle = INK; x.lineWidth = r * .08; x.beginPath(); x.arc(0, 0, r * .48, 0, TAU); x.fill(); x.stroke(); x.fillStyle = INK; x.font = `700 ${r * .72}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t.n, 0, r * .04); }
      x.restore(); const say = t.foot ? T.kick : T.punch, half = Math.min(this.W / 2, say.length * S * .017 + S * .01); if (!off) this.label(x, say, clamp(t.x, half, this.W - half), Math.min(this.H - S * .03, t.y + r * 1.65), S * .05);
    }
    x.restore();
  },
});
