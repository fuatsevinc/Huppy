// Kuş uçuşu: oyuncu tek eliyle bir kuşu uçurur. El aşağı inince kuş kanatlarını toplayıp süzülür ve hızlanır, yukarı kalkınca kanat çırpıp yükselir, yana gidince o yana yatıp döner.
// Kurallar ve bakış burada, üç boyutlu görüntü flight3d.js içindedir. Ölçüler metredir: x doğu, y yukarı, z güney. Yön (a) sıfırken kuş kuzeye, güneşe bakar.
import { GAMES, Game } from './games.js';
import './more.js';   // stop() orada tanımlı, burada genişletilir
import './wild.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, ease = (dt, k) => 1 - Math.exp(-dt * k);
export const SIZE = 512, CELL = 6, SPAN = SIZE * CELL, WATER = .0195, TIME = 80;

// Her kuşun yeri, işi ve uçuşu. amp: dağların boyu, sea: suyun arazideki düzeyi, cruise: düz uçuş hızı (m/sn), top: dalıştaki en yüksek hız.
// high: işaretin yerden yüksekliği, r: yakalama yarıçapı, gap: iki işaretin arası.
export const BIRDS = {
  kartal: { world: 'vadi', amp: 560, sea: WATER, cruise: 25, top: 66, job: 'hava', high: [30, 60], r: 13, gap: 235, cry: 'screech' },
  sahin: { world: 'kar', amp: 680, sea: WATER, cruise: 29, top: 88, job: 'halka', high: [20, 72], r: 15, gap: 205, cry: 'screech' },
  marti: { world: 'deniz', amp: 430, sea: .14, cruise: 24, top: 60, job: 'balik', high: [1.5, 1.5], r: 8, gap: 150, cry: 'gull' },
  baykus: { world: 'gece', amp: 400, sea: WATER, cruise: 20, top: 48, job: 'bocek', high: [7, 13], r: 8.5, gap: 140, cry: 'hoot' },
  papagan: { world: 'orman', amp: 360, sea: WATER, cruise: 23, top: 54, job: 'meyve', high: [20, 30], r: 8, gap: 150, cry: 'gull' },
  leylek: { world: 'kir', amp: 250, sea: WATER, cruise: 22, top: 50, job: 'dost', high: [22, 50], r: 9, gap: 135, cry: 'clatter' },
};
const STARS = [4, 8, 13];
GAMES.push({ id: 'flight', icon: 'kanat', plain: true, load: root => import('./flight3d.js').then(m => m.open(root)), kinds: Object.keys(BIRDS).map(id => ({ id, how: 'flight_' + id })), modes: [{ id: 'gorev', def: { time: TIME }, stars: STARS }, { id: 'serbest', def: { free: true } }] });

// Arazi: 512x512 yükseklik, kenarları birbirini tutar. Görüntü de aynı sayıları kullanır, böylece kuşun değdiği yer görünen yerdir.
export class Land {
  constructor(raw, amp = 1, sea = 0) { this.h = new Float32Array(SIZE * SIZE); if (raw) for (let i = 0; i < raw.length; i++) this.h[i] = (raw[i] / 65535 - sea) * amp; }
  at(x, z) { const u = x / CELL, v = z / CELL, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, M = SIZE - 1, h = this.h, q = (j & M) * SIZE, r = (j + 1 & M) * SIZE, p = i & M, s = i + 1 & M; return (h[q + p] * (1 - a) + h[q + s] * a) * (1 - b) + (h[r + p] * (1 - a) + h[r + s] * a) * b; }
  // Suyun yüzü ya da yer, hangisi yüksekse.
  top(x, z) { return Math.max(0, this.at(x, z)); }
}
const FLAT = new Land(null), stop = Game.prototype.stop;

// Bakış: dik telefonda kanatlar ekranın enini, yatıkta yarısını kaplar.
export const lens = (W, H, fast = 0) => (H > W ? 72 : 60) + fast * 12;
export function project(W, H, c, x, y, z) {
  const f = H / 2 / Math.tan(c.fov * Math.PI / 360), dx = x - c.x, dy = y - c.y, dz = z - c.z, s = Math.sin(c.a), k = Math.cos(c.a), X = dx * k + dz * s, F = dx * s - dz * k, cp = Math.cos(c.p), sp = Math.sin(c.p), d = F * cp + dy * sp, u = dy * cp - F * sp, cr = Math.cos(c.r), sr = Math.sin(c.r), D = Math.max(.1, Math.abs(d));
  return { x: W / 2 + (X * cr - u * sr) * f / D, y: H / 2 - (X * sr + u * cr) * f / D, k: f / D, d };
}

Object.assign(Game.prototype, {
  stop() { stop.call(this); this.flightWind(null); },
  flightDef() { return BIRDS[this.kind.id]; },
  flightLand() { return this.view?.scene?.world?.(this.kind.id) || FLAT; },
  flightEnter() {
    const B = this.flightDef(), L = this.flightLand(), z = SPAN * .92; let x = SPAN / 2, low = 1e9; for (let i = 0; i < SIZE; i++) { const h = L.at(i * CELL, z) + Math.abs(i / SIZE - .5) * 40; if (h < low) { low = h; x = i * CELL; } }
    const Q = this.flight_ = { bird: this.kind.id, land: L, x, z, y: L.top(x, z) + 78, a: 0, p: 0, bank: 0, v: B.cruise, ix: 0, iy: 0, beat: 0, flap: 1, fold: 0, lift: 0, near: 9, targets: [], flock: [], got: 0, made: 0, t: 0, dist: 0, cam: null, low: 0, best: 0, spray: 0, say: -9 };
    this.stars = STARS; this.flightAim(); this.flightAim(); this.flightCam(0); return Q;
  },
  // Elin istediği yön: ekranın ortası düz uçuştur. x sağa, y aşağıya artar; ikisi de -1 ile 1 arası. El yoksa kuş düz gider.
  flightWish(hands) {
    const { W, H } = this, dead = v => Math.sign(v) * clamp((Math.abs(v) - .12) / .88, 0, 1); if (this.arrow) return { x: this.arrow.x * .85, y: this.arrow.y * .85 };
    const h = hands.filter(q => !q.lost).sort((a, b) => b.hs - a.hs)[0]; if (!h) return { x: 0, y: 0 }; const p = this.touch ? h.l[8] : h.c;
    return { x: dead(clamp((p.x / W - .5) / (H > W ? .36 : .27), -1, 1)), y: dead(clamp((p.y / H - .52) / .28, -1, 1)) };
  },
  // Uçuşun kendisi. Kuş hiçbir şeye çarpmaz: önüne yamaç çıkınca kendiliğinden yükselir.
  flightFly(dt, w) {
    const Q = this.flight_, B = this.flightDef(), L = Q.land; Q.t += dt; Q.ix += (w.x - Q.ix) * ease(dt, 7); Q.iy += (w.y - Q.iy) * ease(dt, 7);
    Q.bank += (Q.ix * 1.08 - Q.bank) * ease(dt, 4); Q.a += Math.sin(Q.bank) * 1.0 * dt;
    let to = Q.iy > 0 ? -.98 * Q.iy ** 1.15 : -.56 * Q.iy; if (Q.lift > 0) { Q.lift -= dt; to = Math.max(to, .62); } const roof = 270 + Math.max(0, L.at(Q.x, Q.z)) * .4; if (Q.y > roof - 40) to = Math.min(to, clamp((roof - Q.y) / 60, -.3, .6));
    let must = -9; const fx = Math.sin(Q.a), fz = -Math.cos(Q.a); for (const t of [.2, .45, .85, 1.4]) { const d = Q.v * t; must = Math.max(must, Math.atan2(L.top(Q.x + fx * d, Q.z + fz * d) + 2.6 - Q.y, d)); } if (must > to) to = Math.min(1.15, must);
    Q.p += (to - Q.p) * ease(dt, must > Q.p ? 7 : 3); const flapping = Q.p > .04 || Q.v < B.cruise * .9;
    Q.v += (-Math.sin(Q.p) * 27 * (Q.p > 0 ? .8 : 1) - (Q.v - B.cruise) * .36 + (Q.lift > 0 ? 16 : 0)) * dt; Q.v = clamp(Q.v, B.cruise * .72, B.top);
    const c = Math.cos(Q.p), step = Q.v * dt; Q.x += fx * c * step; Q.z += fz * c * step; Q.y += Math.sin(Q.p) * step; Q.dist += step; const floor = L.top(Q.x, Q.z) + 1.5; if (Q.y < floor) Q.y = floor; Q.near = Q.y - floor + 1.5;
    // Kanat: yükselirken çırpar, düz uçuşta arada bir, dalarken gövdeye toplanır.
    const lazy = Math.sin(Q.t * .9) > .55 ? .45 : 0; Q.flap += ((flapping ? clamp(.55 + Q.p * 1.1, 0, 1) : Q.p < -.08 ? 0 : lazy) - Q.flap) * ease(dt, 4); const was = Math.sin(Q.beat); Q.beat += dt * (7 + 4 * Q.flap); if (was > 0 && Math.sin(Q.beat) <= 0 && Q.flap > .3 && !this.over && this.wait <= 0) this.say('flap', .8 + Q.flap * .3);
    Q.fold += (smooth(.3, .95, -Q.p / .98) - Q.fold) * ease(dt, 4); Q.spray = Q.near < 5 ? Math.min(1, Q.spray + dt * 5) : Math.max(0, Q.spray - dt * 3); Q.skim = Q.near < 5 && L.at(Q.x, Q.z) < 0; this.flightCam(dt);
  },
  // Kamera kuşun arkasındadır: dönüşte biraz geriden gelir, dalışta açılır.
  flightCam(dt) {
    const Q = this.flight_, B = this.flightDef(), fast = clamp((Q.v - B.cruise) / (B.top - B.cruise), 0, 1), C = Q.cam ||= { a: Q.a, p: -.22, r: 0, D: 3.2, fast: 0 }, k = dt ? ease(dt, 6) : 1; C.fast += (fast - C.fast) * (dt ? ease(dt, 3) : 1); C.a += (Q.a - C.a) * (dt ? ease(dt, 5) : 1); C.p += (Q.p * .74 - .22 - C.p) * k; C.r += (Q.bank * .42 - C.r) * k; C.D = (this.H > this.W ? 3.3 : 3) + C.fast * .55;
    C.fov = lens(this.W, this.H, C.fast); const cp = Math.cos(C.p + .22), up = 1.08; C.x = Q.x - Math.sin(C.a) * C.D * cp; C.z = Q.z + Math.cos(C.a) * C.D * cp; C.y = Q.y - Math.sin(C.p + .22) * C.D + up; C.y = Math.max(C.y, Q.land.top(C.x, C.z) + .9);
  },
  // Sıradaki işaret, bir öncekinin ilerisine konur; kuş yolundan sapmışsa kuşun önüne.
  flightAim() {
    const Q = this.flight_, B = this.flightDef(), L = Q.land, last = Q.targets.at(-1); let o = null, worst = -1e9;
    // Balık yalnızca suya konur: önde su yoksa gittikçe geniş aranır.
    for (let i = 0; i < (B.job === 'balik' ? 60 : 16); i++) { const wide = 1 + Math.max(0, i - 15) * .25, from = last || Q, a = (last ? last.a : Q.a) + rnd(-.6, .6) * (last ? 1 : .35) * wide, g = B.gap * rnd(.85, 1.15) * Math.min(2.4, Math.sqrt(wide)), x = from.x + Math.sin(a) * g, z = from.z - Math.cos(a) * g, h = L.at(x, z), hill = Math.max(...[.3, .6, .9].map(k => L.top(from.x + (x - from.x) * k, from.z + (z - from.z) * k))) - Math.max(0, h); let score = -Math.max(0, hill) * 2 - Math.max(0, h) * .5 - Math.random() * 10; if (B.job === 'balik') score = h < -2 ? 100 - Math.abs(a - from.a) * 30 : -h * 10; if (score > worst) { worst = score; o = { x, z, a }; } }
    const n = Q.made++, [lo, hi] = B.high, up = B.job === 'halka' ? n % 2 ? lo : hi : rnd(lo, hi), ground = L.top(o.x, o.z); Object.assign(o, { n, r: B.r, y: ground + up, y0: ground + up, ground, age: 0, seed: Math.random() * 100, v: 0 }); Q.targets.push(o); return o;
  },
  flightHit(o) { const Q = this.flight_, dx = o.x - Q.x, dy = o.y - Q.y, dz = o.z - Q.z; return this.flightDef().job === 'hava' ? Math.hypot(dx, dz) < o.r && Q.y < o.ground + 190 : Math.hypot(dx, dy, dz) < o.r; },
  flightMeet(dt) {
    const Q = this.flight_, B = this.flightDef(), fx = Math.sin(Q.a), fz = -Math.cos(Q.a);
    for (const o of Q.targets) {
      o.age += dt; if (B.job === 'dost') { o.x += Math.sin(o.a) * 5 * dt; o.z -= Math.cos(o.a) * 5 * dt; o.y += (Math.max(o.y0, Q.land.top(o.x, o.z) + 14) - o.y) * ease(dt, 1); } if (B.job === 'balik') o.y = 1.2 + 2.6 * Math.abs(Math.sin(o.age * 1.5 + o.seed));
      // Biraz yanından geçen yem kuşa doğru kayar; halka ve hava sütunu yerinde durur.
      const dx = Q.x - o.x, dy = Q.y - o.y, dz = Q.z - o.z, d = Math.hypot(dx, dy, dz); if (!['halka', 'hava'].includes(B.job) && d < o.r * 2.4) { const k = ease(dt, 3.2); o.x += dx * k; o.z += dz * k; if (B.job !== 'balik') o.y += dy * k; }
      const ahead = -dx * fx - dz * fz; if (ahead > 0) o.seen = true; if (this.flightHit(o)) { o.done = true; this.flightGot(o); } else if (o.seen && ahead < -o.r * 1.6 || Math.hypot(dx, dz) > B.gap * 3.2) { o.done = true; o.missed = true; this.series = 0; }
    }
    if (Q.targets.some(o => o.done)) { const lost = Q.targets.find(o => o.missed); Q.targets = lost ? [] : Q.targets.filter(o => !o.done); while (Q.targets.length < 2) this.flightAim(); }
  },
  flightGot(o) {
    const Q = this.flight_, B = this.flightDef(), swift = B.job === 'halka' && Q.v > B.cruise * 1.55; Q.got++; this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); const bonus = this.series % 5 === 0 ? 2 : swift ? 1 : 0, X = this.W / 2, Y = this.H * .42; this.gain(1 + bonus, X, Y); this.burst(X, Y, B.job === 'hava' ? '#ffd766' : '#7dff9b', 18, .9);
    this.chime?.([0, 2, 4, 7, 9, 12][(Q.got - 1) % 6], .7); this.say(bonus ? 'star' : 'catch', 1 + Math.min(8, this.series) * .05); if (B.job === 'hava') { Q.lift = 1.7; this.say('whoosh', .8); } if (B.job === 'balik') this.say('splash'); if (B.job === 'dost' && Q.flock.length < 8) Q.flock.push({ x: o.x, y: o.y, z: o.z, a: o.a, bank: 0, beat: rnd(0, 6) }); if (Q.got % 3 === 1) this.say(B.cry, rnd(.95, 1.08));
  },
  // Sürüye katılan leylekler V biçiminde kuşun iki yanında, biraz önünde uçar.
  flightFlock(dt) {
    const Q = this.flight_, c = Math.cos(Q.a), s = Math.sin(Q.a); Q.flock.forEach((f, i) => { const k = (i >> 1) + 1, side = i % 2 ? 1 : -1, X = side * (1.3 + k * 1.75), F = 2.2 + k * 2.5, tx = Q.x + c * X + s * F, tz = Q.z + s * X - c * F, ty = Math.max(Q.y + .25 * k + Math.sin(Q.t * 1.3 + i) * .3 + side * Math.sin(-Q.bank) * X * .25 * side, Q.land.top(tx, tz) + 2), e = ease(dt, 3.4 - k * .25); f.x += (tx - f.x) * e + Math.sin(Q.a) * Q.v * dt * (1 - e); f.z += (tz - f.z) * e - Math.cos(Q.a) * Q.v * dt * (1 - e); f.y += (ty - f.y) * e; f.a += (Q.a - f.a) * e; f.bank += (Q.bank - f.bank) * e; f.beat += dt * 8; });
  },
  flight(dt, hands) {
    if (!this.flight_ || this.flight_.bird !== this.kind.id || this.flight_.land === FLAT && this.flightLand() !== FLAT) this.flightEnter(); const Q = this.flight_; this.flightFly(dt, this.flightWish(hands)); this.flightFlock(dt); this.flightMeet(dt); this.flightWind(Q); if (Q.skim && this.clock - (Q.wet ?? -9) > .5) { Q.wet = this.clock; this.say('splash', 1.3); }
  },
  // Rüzgârın sesi hızla artar. Kare gelmeyince (menü, duraklama) kendiliğinden susar.
  flightWind(Q) {
    const S = this.sound, A = this.wind3_; if (!Q) { if (A) { try { A.n.stop(); A.g.disconnect(); } catch { /* zaten durmuş */ } this.wind3_ = null; } return; } if (!S?.ctx || S.ctx.state !== 'running') return;
    try { let w = A; const c = S.ctx, t = c.currentTime, B = this.flightDef(), u = clamp((Q.v - B.cruise * .7) / (B.top - B.cruise * .7), 0, 1); if (!w) { const n = S.noise(), f = c.createBiquadFilter(), g = c.createGain(); n.loop = true; f.type = 'bandpass'; f.Q.value = .8; g.gain.value = 0; n.connect(f).connect(g).connect(S.bus); n.start(); w = this.wind3_ = { n, f, g }; }
      w.f.frequency.setTargetAtTime(380 + u * 1500 + Math.sin(Q.t * 1.7) * 60, t, .12); w.g.gain.cancelScheduledValues(t); w.g.gain.setTargetAtTime(.05 + u * u * .42 + Q.spray * .08, t, .12); w.g.gain.setTargetAtTime(0, t + .3, .12); } catch (e) { console.warn(e); }
  },

  // ---- çizim
  flightDraw(x, dt) {
    const { W, H, U } = this; if (!this.flight_ || this.flight_.bird !== this.kind.id || this.flight_.land === FLAT && this.flightLand() !== FLAT) this.flightEnter(); const Q = this.flight_, rest = this.wait > 0 || this.ask || this.over; if (rest) { this.flightFly(Math.min(dt, .05), { x: Math.sin(Q.t * .5) * .25, y: 0 }); this.flightFlock(Math.min(dt, .05)); }
    const art = this.view?.scene?.render?.({ g: this, Q, W, H, t: Q.t, dt }); if (art) x.drawImage(art, 0, 0, W, H); else this.flightFlat(x, Q);
    if (this.view?.frame && !this.touch && !this.over) this.wildMirror(x); if (rest) return; this.flightMark(x, Q); this.flightTell(x, Q);
  },
  // Sıradaki işaretin yeri: görünüyorsa üstünde ok, görünmüyorsa ekranın kenarında yön.
  flightMark(x, Q) {
    const { W, H, U } = this, o = Q.targets[0]; if (!o) return; const job = this.flightDef().job, y = job === 'hava' ? clamp(Q.y + 10, o.ground + 10, o.ground + 150) : o.y, p = project(W, H, Q.cam, o.x, y, o.z), m = U * .13, inside = p.d > 1 && p.x > m && p.x < W - m && p.y > m && p.y < H - m, pulse = 1 + .1 * Math.sin(this.clock * 7); let X = p.x, Y = p.y - Math.max(U * .07, Math.min(U * .3, p.k * (job === 'hava' ? 2 : o.r * .55))), a = Math.PI / 2;
    if (!inside) { let dx = p.x - W / 2, dy = p.y - H / 2; if (p.d < 1) { dx = Math.sign(dx || 1) * W; dy = 0; } a = Math.atan2(dy, dx); const k = Math.min((W / 2 - m) / Math.max(1, Math.abs(dx)), (H / 2 - m * 1.6) / Math.max(1, Math.abs(dy))); X = W / 2 + dx * k; Y = H / 2 + dy * k; } else Y = Math.max(Y, m); if (X < U * .5 && Y < U * .3) Y = U * .3;
    x.save(); x.translate(X, Y); x.rotate(a); x.scale(pulse, pulse); const r = U * (inside ? .026 : .042); x.fillStyle = '#ffd766'; x.strokeStyle = INK; x.lineWidth = U * .009; x.lineJoin = 'round'; x.beginPath(); x.moveTo(r, 0); x.lineTo(-r * .8, -r); x.lineTo(-r * .35, 0); x.lineTo(-r * .8, r); x.closePath(); x.stroke(); x.fill(); x.restore();
  },
  // İlk saniyelerde önce iş, sonra elin üç hareketi yazılır.
  flightTell(x, Q) {
    const { W, H, U } = this, t = this.def.free ? this.t - 4.2 : this.t, lines = [T[this.kind.how], ...T.flightHow], i = Math.floor(t / 3.2); if (t < 0 || i >= lines.length) return; const s = lines[i], u = t % 3.2, z = Math.min(U * .062, W / s.length * 1.7); x.save(); x.globalAlpha = Math.min(1, u * 4, (3.2 - u) * 4); x.font = `700 ${z}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = z * .2; x.strokeStyle = INK; x.strokeText(s, W / 2, H * (H > W ? .27 : .24)); x.fillStyle = i ? '#fff' : '#ffd766'; x.fillText(s, W / 2, H * (H > W ? .27 : .24)); x.restore();
  },
  // Üç boyutlu sahne açılamazsa: gök, yer, işaretler ve kuşun gölgesi. Oyun yine oynanır.
  flightFlat(x, Q) {
    const { W, H, U } = this, C = Q.cam, far = project(W, H, { ...C, r: 0 }, C.x + Math.sin(C.a) * 4000, 0, C.z - Math.cos(C.a) * 4000).y; x.save(); x.translate(W / 2, H / 2); x.rotate(-C.r); x.translate(-W / 2, -H / 2); const g = x.createLinearGradient(0, far - H, 0, far); g.addColorStop(0, '#3f78c9'); g.addColorStop(1, '#ffd9a0'); x.fillStyle = g; x.fillRect(-W, -H, W * 3, H * 3); const e = x.createLinearGradient(0, far, 0, H * 1.3); e.addColorStop(0, '#9db36a'); e.addColorStop(1, '#3d5a22'); x.fillStyle = e; x.fillRect(-W, far, W * 3, H * 3); x.restore();
    for (const o of [...Q.targets].reverse()) { const p = project(W, H, C, o.x, o.y, o.z); if (p.d < 1) continue; x.fillStyle = '#ffd76690'; x.strokeStyle = '#fff'; x.lineWidth = U * .006; x.beginPath(); x.arc(p.x, p.y, Math.max(U * .012, p.k * o.r * .5), 0, TAU); x.fill(); x.stroke(); }
    const p = project(W, H, C, Q.x, Q.y, Q.z), s = p.k * 1.1, up = Math.sin(Q.beat) * Q.flap * .35, w = 1 - Q.fold * .55; x.save(); x.translate(p.x, p.y); x.rotate(Q.bank * .6); x.fillStyle = '#5a3a22'; x.beginPath(); for (const k of [-1, 1]) { x.moveTo(0, -s * .06); x.quadraticCurveTo(k * s * .5 * w, -s * (.16 + up), k * s * w, -s * up * 1.4); x.quadraticCurveTo(k * s * .5 * w, s * .12, 0, s * .2); } x.fill(); x.beginPath(); x.ellipse(0, s * .08, s * .11, s * .3, 0, 0, TAU); x.fill(); x.restore();
  },
});
