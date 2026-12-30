// Yörünge: uydunun hızı ve yönü bir okla seçilir, uydu gerçek çekim kuralıyla gezegenin çevresinde uçar ve yıldızları toplar.
// Kamerada parmak uyduyu tutar, oku uzatır ve durunca fırlatır. Dokunarak sürüklenir, bırakınca fırlar; oklar ve Enter de çalışır.
// Sahnenin ölçüsü ekrandan bağımsızdır: gezegen (0, 0) noktasındadır, görünen yarıçap 1'dir, y aşağı artar.
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), range = (a, b) => a + Math.random() * (b - a), pickOne = a => a[Math.random() * a.length | 0];
export const ROUNDS = 5, TRIES = 3, ARROW = .5, LEAST = .5, MOST = 2.4, CATCH = .125, FAR = 2.4;   // ARROW: hız 1 iken okun boyu, CATCH: yıldızın yakalandığı uzaklık
export const MODES = ['cember', 'elips', 'agir'];
// mu: çekim gücü, r: gezegenin yarıçapı. Oranlar oyun içindir, gerçek ölçüler değildir.
export const PLANETS = { 'g-dunya': { mu: 1, r: .19 }, 'g-merkur': { mu: .6, r: .13 }, 'g-mars': { mu: .72, r: .155 }, 'g-neptun': { mu: 1.3, r: .225 }, 'g-jupiter': { mu: 1.5, r: .26 } };
GAMES.push({ id: 'orbit', icon: 'uydu', art: ['yıldız', 'robot-merhaba', 'robot-sevinc', 'robot-uzgun', ...Object.keys(PLANETS)], behind: true, modes: MODES.map(id => ({ id, stars: [6, 10, 13] })) });
SPRITES.push('uydu');

// Soru: r1 başlangıç uzaklığı, r2 karşı yandaki uzaklık, phi başlangıç açısı, turn dönüş yönü. v0 yıldızların hepsinden geçiren hızdır.
export function newOrbits(mode) {
  const order = Object.keys(PLANETS).slice(1).sort(() => Math.random() - .5); let last = 0;
  return Array.from({ length: ROUNDS }, (_, k) => {
    const planet = mode === 'agir' ? order[k % order.length] : 'g-dunya', { mu, r } = PLANETS[planet], low = r + .3; let r1, r2;
    do { r1 = range(low, .84); r2 = mode === 'cember' ? r1 : mode === 'agir' && k < 3 ? r1 : range(low, .84); } while (Math.abs(r1 - last) < .05 || mode === 'elips' && (Math.max(r1, r2) / Math.min(r1, r2) < 1.35) || Math.max(r1, r2) / Math.min(r1, r2) > 2.1);
    last = r1; const phi = (Math.random() < .5 ? 0 : Math.PI) + range(-.45, .45), turn = Math.random() < .5 ? 1 : -1, speed = Math.sqrt(2 * mu * r2 / (r1 * (r1 + r2))), start = { x: Math.cos(phi) * r1, y: Math.sin(phi) * r1 }, v0 = { x: -Math.sin(phi) * turn * speed, y: Math.cos(phi) * turn * speed };
    const q = { planet, mu, r, r1, r2, phi, turn, start, v0 }; q.path = Array.from({ length: 73 }, (_, i) => pathAt(q, i / 72 * TAU)); q.stars = [.25, .5, .75].map(a => pathAt(q, a * TAU)); return q;
  });
}
// Doğru yörüngede, başlangıçtan a kadar dönülünce gelinen yer.
export function pathAt({ r1, r2, phi, turn }, a) { const p = 2 * r1 * r2 / (r1 + r2), e = p / r1 - 1, r = p / (1 + e * Math.cos(a)), b = phi + turn * a; return { x: Math.cos(b) * r, y: Math.sin(b) * r }; }
// Doğru hıza yaklaşan ok hafifçe ona çekilir: el, fare kadar ince ayar yapamaz. Uzaktaki oka dokunmaz.
export function steer(v, { v0 }) { const l = Math.hypot(v.x, v.y) || 1, k = Math.min(1, MOST / l), w = { x: v.x * k, y: v.y * k }, d = Math.hypot(w.x - v0.x, w.y - v0.y) / Math.hypot(v0.x, v0.y), f = d < .24 ? .12 + .88 * (d / .24) ** 3 : 1; return { x: v0.x + (w.x - v0.x) * f, y: v0.y + (w.y - v0.y) * f }; }
// Uyduyu dt kadar yürütür. s: { x, y, vx, vy }.
export function fall(s, mu, dt) { const n = Math.max(1, Math.ceil(dt / .004)), h = dt / n; for (let i = 0; i < n; i++) { const g = () => { const r = Math.hypot(s.x, s.y), k = -mu / (r * r * r); return [s.x * k, s.y * k]; }; let [a, b] = g(); s.vx += a * h / 2; s.vy += b * h / 2; s.x += s.vx * h; s.y += s.vy * h; [a, b] = g(); s.vx += a * h / 2; s.vy += b * h / 2; } return s; }

Object.assign(Game.prototype, {
  orbitPlace() {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5, top = wide ? H * .275 : U * (slim ? .62 : .53), end = wide ? H * .885 : H - U * (slim ? .3 : .25), S = Math.min((end - top) / 1.96, (wide ? W * .3 : W * .49) / .98);
    return { S, x: W / 2, y: (top + end) / 2, left: wide ? { x: W * .1, y: H * .42, dx: 0, dy: H * .14, z: H * .12 } : { x: U * .07, y: H - U * .11, dx: U * .1, dy: 0, z: U * .1 }, text: wide ? { x: W * .4, y: H * .2, z: H * .055, w: W * .42 } : { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .9 }, dots: wide ? { x: W * .4, y: H * .085 } : { x: W * .5, y: U * (slim ? .45 : .385) } };
  },
  orbitTo(p, P = this.orbitPlace()) { return { x: P.x + p.x * P.S, y: P.y + p.y * P.S }; },
  // Parmağın yerinden hız: okun ucu parmaktadır.
  orbitPull(p, P = this.orbitPlace()) { const s = this.orbitTo(this.orbit_.q.start, P); return { x: (p.x - s.x) / P.S / ARROW, y: (p.y - s.y) / P.S / ARROW }; },
  orbitTip(v, P = this.orbitPlace()) { const { start } = this.orbit_.q; return this.orbitTo({ x: start.x + v.x * ARROW, y: start.y + v.y * ARROW }, P); },
  orbitSpots() { const Q = this.orbit_; if (Q?.phase !== 'plan') return []; return Array.from({ length: 8 }, (_, i) => ({ id: i, ...this.orbitTip({ x: Math.cos(i * TAU / 8) * 1.25, y: Math.sin(i * TAU / 8) * 1.25 }) })).filter(p => p.x > 0 && p.y > 0 && p.x < this.W && p.y < this.H); },
  orbitDeal() { const o = this.orbit_, k = (o?.k ?? -1) + 1, list = o?.list || newOrbits(this.mode.id); this.orbit_ = { k, list, q: list[k], got: o?.got || [], n: 0, tries: 0, old: [], taught: o?.taught || 0 }; this.orbitPlan(); },
  orbitPlan() { const Q = this.orbit_; Object.assign(Q, { phase: 'plan', t: 0, hold: 0, grab: 0, on: false, v: null, ref: null, away: 0, keys: false, trail: [], hit: [], end: '' }); },
  orbit(dt, hands) {
    this.stars = this.mode.stars; if (!this.orbit_) this.orbitDeal(); const Q = this.orbit_, P = this.orbitPlace(); Q.t += dt;
    if (Q.phase === 'fly') { this.orbitFly(dt); return; }
    if (Q.phase === 'show') { if (Q.t > 2.6) { if (Q.k >= ROUNDS - 1) this.finish(); else this.orbitDeal(); } return; }
    const go = this.fire_, a = this.arrow; this.fire_ = false; if (Q.t < .3) return;
    if (a && (a.x || a.y)) { Q.v ||= { x: 0, y: Q.q.turn * Math.cos(Q.q.phi) * .8 }; Q.v.x += a.x * dt * .9; Q.v.y += a.y * dt * .9; const l = Math.hypot(Q.v.x, Q.v.y); if (l > MOST) { Q.v.x *= MOST / l; Q.v.y *= MOST / l; } Q.keys = true; }
    if (go && Q.keys) { this.orbitLaunch(); return; }
    const s = this.orbitTo(Q.q.start, P), to = Q.on && Q.v ? this.orbitTip(Q.v, P) : s, far = (h, p) => Math.hypot(h.l[8].x - p.x, h.l[8].y - p.y), h = hands.filter(h => !h.lost).sort((a, b) => far(a, to) - far(b, to))[0];
    if (this.touch) {
      if (h) { Q.keys = false; Q.on = true; Q.v = this.orbitPull(h.l[8], P); } else if (Q.on) { Q.on = false; if (Math.hypot(Q.v.x, Q.v.y) < LEAST) Q.v = null; else this.orbitLaunch(); }
      return;
    }
    // Kamerada önce uydu tutulur; el kaybolursa ok bir süre bekler, sonra bırakılır.
    if (!Q.on) { Q.grab = h && far(h, s) < P.S * .24 ? Q.grab + dt / .4 : 0; if (Q.grab >= 1) { Q.on = true; Q.away = 0; Q.hold = 0; Q.v = { x: 0, y: 0 }; this.say('pop', .6); } return; }
    if (!h) { Q.hold = 0; if ((Q.away += dt) > 1.2) { Q.on = false; Q.v = null; Q.grab = 0; } return; }
    Q.away = 0; const v = this.orbitPull(h.l[8], P), k = 1 - Math.exp(-dt * 12); Q.v.x += (v.x - Q.v.x) * k; Q.v.y += (v.y - Q.v.y) * k;
    if (Math.hypot(Q.v.x, Q.v.y) < LEAST || !Q.ref || Math.hypot(Q.v.x - Q.ref.x, Q.v.y - Q.ref.y) > .16) { Q.hold = 0; Q.ref = { ...Q.v }; } else { Q.hold += dt / 1.3; Q.ref.x += (Q.v.x - Q.ref.x) * dt; Q.ref.y += (Q.v.y - Q.ref.y) * dt; }
    if (Q.hold >= 1) this.orbitLaunch();
  },
  orbitLaunch() { const Q = this.orbit_, v = steer(Q.v, Q.q); Object.assign(Q, { phase: 'fly', t: 0, hold: 0, on: false, used: v, s: { ...Q.q.start, vx: v.x, vy: v.y }, ang: 0, trail: [{ ...Q.q.start }], hit: [], end: '' }); Q.taught++; this.say('launch', .7); },
  orbitFly(dt) {
    const Q = this.orbit_, { q, s } = Q; if (Q.end) { if (Q.end === 'tam') fall(s, q.mu, dt * .8); if (Q.t > (Q.end === 'tam' ? 3.2 : 1.9)) this.orbitNext(); return; }
    const was = Math.atan2(s.y, s.x); fall(s, q.mu, dt * .8); const r = Math.hypot(s.x, s.y); let d = Math.atan2(s.y, s.x) - was; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; Q.ang += d; const e = Q.trail.at(-1); if (Math.hypot(s.x - e.x, s.y - e.y) > .02) Q.trail.push({ x: s.x, y: s.y });
    q.stars.forEach((p, i) => { if (!Q.hit.includes(i) && Math.hypot(p.x - s.x, p.y - s.y) < CATCH) { Q.hit.push(i); const c = this.orbitTo(p); this.burst(c.x, c.y, '#ffcb2e', 10); this.say('catch'); } });
    const end = r < q.r + .035 ? 'düştü' : Q.hit.length === 3 && Math.abs(Q.ang) > TAU * .97 ? 'tam' : r > FAR || Q.t > 16 ? 'kaçtı' : Math.abs(Q.ang) > TAU * 1.02 ? 'döndü' : ''; if (!end) return;
    Q.end = end; Q.t = 0; Q.n = Math.max(Q.n, Q.hit.length); if (end === 'tam') { const c = this.orbitTo({ x: 0, y: 0 }); this.confetti(); this.gain(3, c.x, c.y); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); this.say('star'); } else this.say(end === 'düştü' ? 'boom' : 'miss', .7);
  },
  orbitNext() {
    const Q = this.orbit_; Q.old.push(Q.trail); Q.tries++; if (Q.end !== 'tam' && Q.tries < TRIES) { this.orbitPlan(); return; }
    Q.got[Q.k] = Q.n; if (Q.end === 'tam') { if (Q.k >= ROUNDS - 1) this.finish(); else this.orbitDeal(); return; }
    // Hak bitti: en iyi atıştaki yıldızlar puan olur ve doğru yörünge görünür.
    this.series = 0; if (Q.n) { const c = this.orbitTo({ x: 0, y: 0 }); this.gain(Q.n, c.x, c.y); } Object.assign(Q, { phase: 'show', t: 0, hit: [] });
  },
  orbitWord() { const Q = this.orbit_, w = T.orbitWords; if (Q.phase === 'show') return w[7]; if (Q.end) return w[{ tam: 3, düştü: 4, kaçtı: 5, döndü: 6 }[Q.end]]; if (Q.phase === 'plan' && Q.taught < 2) return w[this.touch ? 2 : 1]; return w[0]; },

  // ---- çizim
  orbitDraw(x) {
    const Q = this.orbit_; if (!Q || this.over) return; const { U, W, H } = this, P = this.orbitPlace(), { S } = P, t = this.clock, cam = !this.touch, { q } = Q, plan = Q.phase === 'plan', at = p => this.orbitTo(p, P);
    const label = (s, X, Y, z, w, c = '#fff') => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); }, line = (pts, c, w, dash) => { if (pts.length < 2) return; x.beginPath(); pts.forEach((p, i) => { const a = at(p); i ? x.lineTo(a.x, a.y) : x.moveTo(a.x, a.y); }); x.setLineDash(dash || []); x.strokeStyle = c; x.lineWidth = w; x.stroke(); x.setLineDash([]); };
    x.save(); x.lineCap = x.lineJoin = 'round'; if (cam) { x.fillStyle = '#120c3cb0'; x.fillRect(0, 0, W, H); } else if (!this.view?.fon) space(x, W, H, t);
    this.handsBehind?.(x);   // gerçek el uydunun ve gezegenin arkasında kalır
    if (this.mode.id === 'cember' && plan) line(q.path, '#ffffff66', U * .006, [U * .012, U * .02]); if (Q.phase === 'show') { line(q.path, INK, U * .02); line(q.path, '#3fe07a', U * .011); }
    for (const o of Q.old.slice(-2)) line(o, '#ff9fc070', U * .006); line(Q.trail, '#7fe9ff', U * .009);
    const c = at({ x: 0, y: 0 }), z = q.r * 2 * S, k = 1.275; x.beginPath(); x.arc(c.x, c.y, z * .62, 0, TAU); x.fillStyle = '#8fd0ff30'; x.fill(); x.drawImage(sticker(q.planet), c.x - z * k / 2, c.y - z * k / 2, z * k, z * k);
    q.stars.forEach((p, i) => { const a = at(p), on = Q.hit.includes(i), r = S * (on ? .11 : .17 + .008 * Math.sin(t * 4 + i)); if (on) x.globalAlpha = .4; x.drawImage(sticker('yıldız'), a.x - r / 2 * 1.3, a.y - r / 2 * 1.3, r * 1.3, r * 1.3); x.globalAlpha = 1; });
    const s = at(Q.phase === 'fly' ? Q.s : q.start), aim = plan && Q.v && Math.hypot(Q.v.x, Q.v.y) > .12;
    if (aim) {
      // Okla birlikte yolun başı da görünür; ilk sürümde daha uzunu.
      const v = steer(Q.v, q), b = { ...q.start, vx: v.x, vy: v.y }, pts = [{ ...q.start }], far = this.mode.id === 'cember' ? 1.5 : .8; for (let i = 0; i < far / .05 && Math.hypot(b.x, b.y) > q.r; i++) { fall(b, q.mu, .05); pts.push({ x: b.x, y: b.y }); } line(pts, '#fff', U * .008, [U * .004, U * .018]);
      const e = this.orbitTip(v, P), a = Math.atan2(e.y - s.y, e.x - s.x), l = Math.hypot(e.x - s.x, e.y - s.y), f = Math.min(1, Math.hypot(v.x, v.y) / MOST), hue = `hsl(${140 - 130 * f} 90% 58%)`, h = Math.min(U * .05, l * .5); for (const [c, w] of [[INK, .026], [hue, .015]]) { x.beginPath(); x.moveTo(s.x, s.y); x.lineTo(e.x - Math.cos(a) * h, e.y - Math.sin(a) * h); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.beginPath(); x.moveTo(e.x, e.y); for (const d of [-1, 1]) x.lineTo(e.x - Math.cos(a + d * .5) * h * 1.15, e.y - Math.sin(a + d * .5) * h * 1.15); x.closePath(); x.fillStyle = hue; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .007; x.stroke();
      if (Q.hold > .06) for (const [c, w, n] of [[INK, .022, 1], ['#ffcb2e', .013, clamp(Q.hold, 0, 1)]]) { x.beginPath(); x.arc(e.x, e.y, U * .055, -TAU / 4, -TAU / 4 + TAU * n); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); }
    } else if (plan) { const r = S * (.2 + .02 * Math.sin(t * 5)); x.beginPath(); x.arc(s.x, s.y, r, 0, TAU); x.strokeStyle = '#ffe14d'; x.lineWidth = U * .008; x.stroke(); if (Q.grab > .06) { x.beginPath(); x.arc(s.x, s.y, r, -TAU / 4, -TAU / 4 + TAU * clamp(Q.grab, 0, 1)); x.strokeStyle = '#ff7a1a'; x.lineWidth = U * .014; x.stroke(); } }
    if (Q.end === 'düştü') { const r = S * .3 * Math.min(1, Q.t * 4), a = 1 - Q.t / 1.9; x.globalAlpha = clamp(a, 0, 1); x.beginPath(); x.arc(s.x, s.y, r, 0, TAU); x.fillStyle = '#ff9d3d'; x.fill(); x.beginPath(); x.arc(s.x, s.y, r * .55, 0, TAU); x.fillStyle = '#ffe27a'; x.fill(); x.globalAlpha = 1; }
    satellite(x, s.x, s.y, S * .34, Q.phase === 'fly' ? Q.end === 'düştü' ? 2 : Math.atan2(Q.s.vy, Q.s.vx) * .15 : Math.sin(t * 1.5) * .08, sticker(Q.end === 'tam' ? 'robot-sevinc' : Q.end || Q.phase === 'show' ? 'robot-uzgun' : 'robot-merhaba'));
    // Kalan haklar.
    const L = P.left; for (let i = 0; i < TRIES; i++) { const on = i < TRIES - Q.tries - (plan ? 0 : 1); x.globalAlpha = on ? 1 : .25; x.drawImage(sprite('uydu'), L.x + L.dx * i - L.z / 2, L.y + L.dy * i - L.z / 2, L.z, L.z); } x.globalAlpha = 1;
    const w = P.text; label(this.orbitWord(), w.x, w.y, w.z, w.w, Q.end && Q.end !== 'tam' ? '#ffd0d6' : '#fff'); for (let i = 0; i < ROUNDS; i++) { const n = i === Q.k && Q.end === 'tam' ? 3 : Q.got[i]; x.beginPath(); x.arc(P.dots.x + (i - (ROUNDS - 1) / 2) * U * .06, P.dots.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff60' : ['#8f8aa8', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    x.restore();
  },
  orbitFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
// Yıldızlı uzay. Kart ve kapak da bunu çizer.
export function space(x, W, H, t = 0) {
  const g = x.createLinearGradient(0, 0, W * .3, H); g.addColorStop(0, '#1a1350'); g.addColorStop(1, '#4a2a8c'); x.fillStyle = g; x.fillRect(0, 0, W, H); const U = Math.min(W, H); x.fillStyle = '#fff';
  for (let i = 0; i < 70; i++) { const a = i * 127.1 % 1000 / 1000, b = i * 311.7 % 997 / 997; x.globalAlpha = .35 + .35 * Math.sin(t * 1.3 + i); x.beginPath(); x.arc(a * W, b * H, U * (.0015 + i % 4 * .0008), 0, TAU); x.fill(); } x.globalAlpha = 1;
}
// Robotun oturduğu uydu: iki yanında güneş paneli.
export function satellite(x, X, Y, z, a, bot) {
  x.save(); x.translate(X, Y); x.rotate(a); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = z * .03;
  for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * z * .2, z * .08); x.lineTo(d * z * .34, z * .08); x.stroke(); x.beginPath(); x.roundRect(d * z * .52 - z * .19, -z * .06, z * .38, z * .28, z * .03); x.fillStyle = '#2f7bff'; x.fill(); x.stroke(); x.save(); x.lineWidth = z * .012; x.strokeStyle = '#bfe0ff'; x.beginPath(); for (const i of [-1, 0, 1]) { x.moveTo(d * z * .52 + i * z * .095, -z * .04); x.lineTo(d * z * .52 + i * z * .095, z * .2); } x.moveTo(d * z * .52 - z * .17, z * .08); x.lineTo(d * z * .52 + z * .17, z * .08); x.stroke(); x.restore(); }
  x.drawImage(bot, -z * .4, -z * .5, z * .8, z * .8); x.beginPath(); x.roundRect(-z * .22, z * .06, z * .44, z * .24, z * .07); x.fillStyle = '#ffcb2e'; x.fill(); x.stroke(); x.fillStyle = '#ff7a3d'; x.beginPath(); x.arc(0, z * .18, z * .05, 0, TAU); x.fill(); x.restore();
}
