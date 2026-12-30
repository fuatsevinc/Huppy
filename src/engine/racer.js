// Robot rallisi: maskot küçük yarış arabasıyla üç robota karşı tur atar, hız kapılarından geçer, pil toplar. Gaz kendiliğindendir, oyuncu yalnızca yön verir.
// Klasik: üç pist, her birinde üç tur, sıralamaya göre puan. Süreli: 90 saniyede en uzağa. Sakin: tek pist, iki tur, araba virajı kendi alır, rakipler yavaştır.
// Araba pistin neresinde olduğuyla tutulur: s başlangıçtan beri alınan yol, x orta çizgiden uzaklık (sağ artı). Birim aşağı yukarı metredir. Çizim racer3d.js içindedir, cihaz onu açamazsa aşağıdaki kuş bakışı çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const HALF = 5, TOP = 27, WALL = HALF + 2.6, LAPS = 3, PRIZE = [30, 20, 12, 6];
// Pistler: orta çizginin geçtiği noktalar; eğri bunlardan yumuşakça geçer ve kapanır. gates: hız kapıları, pils: pil dizileri (yolun payı olarak yeri, orta çizgiden uzaklığı).
export const TRACKS = [
  { points: [[0, 0], [0, -60], [18, -104], [62, -116], [96, -88], [92, -46], [120, -10], [112, 38], [70, 58], [26, 48]], gates: [[.12, 0], [.36, -2.4], [.60, 2.2], [.86, 0]], pils: [[.06, 2], [.22, -2], [.44, 2.2], [.52, -1], [.70, 0], [.80, -2.2], [.94, 1.5]] },
  { points: [[0, 0], [-4, -52], [-40, -86], [-52, -136], [-12, -172], [40, -152], [58, -104], [100, -78], [124, -30], [104, 22], [62, 46], [20, 40]], gates: [[.09, 1.8], [.30, -2], [.48, 0], [.66, 2.4], [.90, -1.6]], pils: [[.04, -2], [.17, 2], [.25, 0], [.39, -2.2], [.56, 2], [.73, -1], [.82, 1.8], [.95, 0]] },
  { points: [[0, 0], [4, -70], [44, -104], [30, -150], [66, -184], [118, -164], [112, -112], [148, -72], [128, -24], [86, -34], [64, 4], [76, 48], [40, 70], [8, 48]], gates: [[.10, -1.8], [.27, 2.2], [.43, 0], [.62, -2.4], [.78, 2], [.93, 0]], pils: [[.05, 1.6], [.16, -2.2], [.22, 2], [.35, 0], [.50, -2], [.57, 2.2], [.70, 0], [.84, -1.8], [.97, 1.5]] },
];
export const RULES = { klasik: { laps: LAPS, cup: true, pace: 1 }, sure: { laps: 99, pace: 1.02 }, sakin: { laps: 2, soft: true, pace: .72 } };
// Rakiplerin huyu: hızı, sevdiği şerit, virajda dağılması.
export const RIVALS = [{ v: 28.4, lane: -2.2, slip: .5 }, { v: 27.2, lane: 1.8, slip: .8 }, { v: 25.6, lane: 0, slip: 1.1 }];
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'racer', icon: 'yaris-arabasi', plain: true, load: root => import('./racer3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [35, 80, 120] }, { id: 'sure', how: 'racerRush', def: { time: 90 }, stars: [20, 32, 42] }, { id: 'sakin', how: 'racerCalm', def: { calm: true }, stars: [15, 30, 45] }] });
SPRITES.push('yaris-arabasi', 'pil');

// Pistin ölçülmüş hali: eşit aralıklı noktalar, yön (a) ve kıvrım (k, sola artı).
export function measure(points, step = 1) {
  const n = points.length, raw = [], P = i => points[(i % n + n) % n]; for (let i = 0; i < n; i++) for (let j = 0; j < 60; j++) { const t = j / 60, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], f = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); raw.push([f(0), f(1)]); }
  const far = [0]; for (let i = 1; i <= raw.length; i++) { const a = raw[i - 1], b = raw[i % raw.length]; far.push(far[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } const len = far.at(-1), N = Math.round(len / step), pts = []; let j = 0;
  for (let i = 0; i < N; i++) { const s = i / N * len; while (far[j + 1] < s) j++; const t = (s - far[j]) / (far[j + 1] - far[j]), a = raw[j], b = raw[(j + 1) % raw.length]; pts.push({ x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, a: 0, k: 0 }); }
  const turn = (p, q) => ((q - p + Math.PI) % TAU + TAU) % TAU - Math.PI; pts.forEach((p, i) => { const q = pts[(i + 2) % N], o = pts[(i - 2 + N) % N]; p.a = Math.atan2(q.x - o.x, -(q.z - o.z)); }); pts.forEach((p, i) => { p.k = -turn(pts[(i - 3 + N) % N].a, pts[(i + 3) % N].a) / (6 * len / N); }); return { pts, len, N };
}
// s ve x'ten dünyadaki yer. a: gidiş yönü (0 ileri -z, artı sağa).
export function where(M, s, x = 0) { const u = ((s / M.len) % 1 + 1) % 1 * M.N, i = Math.floor(u), t = u - i, p = M.pts[i % M.N], q = M.pts[(i + 1) % M.N], da = ((q.a - p.a + Math.PI) % TAU + TAU) % TAU - Math.PI, a = p.a + da * t; return { x: p.x + (q.x - p.x) * t + Math.cos(a) * x, z: p.z + (q.z - p.z) * t + Math.sin(a) * x, a, k: p.k + (q.k - p.k) * t }; }

Object.assign(Game.prototype, {
  racerRules() { return RULES[this.mode?.id] || RULES.klasik; },
  racerStart(no = 0) {
    const R = this.racerRules(), T = TRACKS[no % TRACKS.length], M = measure(T.points), car = (i, x, s) => ({ no: i, s, x, v: 0, vx: 0, boost: 0, bump: 0, off: false, yaw: 0, lap: 0, end: 0 });
    const cars = [car(0, 2.2, -13), ...RIVALS.map((r, i) => ({ ...car(i + 1, i % 2 ? 2.2 : -2.2, [-4, -7, -10][i]), who: r, aim: r.lane, think: 0 }))]; if (R.soft) cars[0].s = -4, cars[1].s = -7, cars[2].s = -10, cars[3].s = -13;
    const pils = T.pils.flatMap(([u, x]) => [0, 1, 2, 3].map(i => ({ s: u * M.len + i * 4, x, back: 0 }))), gates = T.gates.map(([u, x]) => ({ s: u * M.len, x, hit: 0 })); return { no, M, cars, pils, gates, t: 0, place: 4, end: 0, order: [], wrong: 0, got: 0 };
  },
  // Yön: -1 sol, 1 sağ. Kamerada elin ortadan uzaklığı, kamerasız parmağın yeri ya da ok tuşları (touch.js racer_steer yazar).
  racerSteer(Q, hands) { if (this.touch) return clamp(this.racerWheel || 0, -1, 1); const h = hands.find(h => !h.lost); if (!h) return 0; const d = (h.c.x - this.W / 2) / (Math.min(this.W, this.H * 1.2) * .26); return Math.abs(d) < .08 ? 0 : clamp(d, -1, 1); },
  racer(dt, hands) {
    const Q = this.racer_ ||= this.racerStart(), R = this.racerRules(), me = Q.cars[0]; this.stars = this.mode?.stars; Q.t += dt; for (const g of Q.gates) g.hit = Math.max(0, g.hit - dt); for (const p of Q.pils) p.back = Math.max(0, p.back - dt); Q.steer = (Q.steer || 0) + (this.racerSteer(Q, hands) - (Q.steer || 0)) * Math.min(1, dt * 12);
    for (const c of Q.cars) this.racerCar(c, Q, R, dt); this.racerBump(Q, dt);
    const place = 1 + Q.cars.filter(c => c.no && (c.end ? !me.end || c.end < me.end : !me.end && c.s > me.s)).length; if (place !== Q.place) { if (place < Q.place && Q.t > 4 && !Q.end) this.chime?.(7, .4); Q.place = place; }
    if (Q.end > 0) { this.racerDone(dt, Q, R); return; }
    // Rakiplerin hepsi bitirdikten on beş saniye sonra yarış biter; kimse pistte tek başına kalmaz.
    const all = Q.cars.every(c => !c.no || c.end), late = all && R.laps < 9 && Q.t > Math.max(...Q.cars.map(c => c.end)) + 15, lap = late ? R.laps : Math.floor(Math.max(0, me.s) / Q.M.len); if (lap > me.lap) { me.lap = Math.min(lap, R.laps - 1); if (lap < R.laps) { const p = this.racerPoint(me.s, me.x, 1); if (this.mode?.id === 'sure') { this.gain(5, p.x, p.y); } this.banner = { t: R.laps > 9 ? `${lap}` : `${lap + 1} / ${R.laps}`, at: this.clock }; this.say('level'); } else { me.end = Q.t; Q.place = 1 + Q.cars.filter(c => c.no && c.end).length; Q.end = .001; const p = this.racerPoint(me.s, me.x, 1.5); this.gain(PRIZE[Q.place - 1], p.x, p.y); this.burst(p.x, p.y, '#ffcb2e', 46); this.say(Q.place < 4 ? 'cheer' : 'level'); this.party = Math.max(this.party || 0, Q.place < 4 ? 2.4 : 1); this.banner = { t: `${Q.place}.`, at: this.clock }; } }
    for (const g of Q.gates) if (!g.hit && this.racerNear(Q, me, g.s, 1.6) && Math.abs(me.x - g.x) < 1.9) { g.hit = 1.2; me.boost = 1.5; const p = this.racerPoint(me.s, me.x, .8); this.gain(1, p.x, p.y); this.say('whoosh'); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); }
    for (const o of Q.pils) if (!o.back && this.racerNear(Q, me, o.s, 1.5) && Math.abs(me.x - o.x) < 1.3) { o.back = 12; Q.got++; me.boost = Math.max(me.boost, .25); const p = this.racerPoint(me.s, me.x, .8); if (Q.got % 4 === 0) this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 8, .5); this.chime?.([0, 2, 4, 7][Q.got % 4], .4); }
  },
  racerNear(Q, c, s, d) { const L = Q.M.len, g = ((c.s - s) % L + L) % L; return Math.min(g, L - g) < d; },
  racerCar(c, Q, R, dt) {
    const W = where(Q.M, c.s), me = Q.cars[0]; let top = TOP, steer = 0; c.boost = Math.max(0, c.boost - dt); c.bump = Math.max(0, c.bump - dt);
    if (c.no) {
      // Rakip: önündekini solundan ya da sağından geçer; çok açılırsa yavaşlar, geride kalırsa hızlanır ki yarış sürsün.
      const r = c.who, gap = c.s - me.s; top = r.v * R.pace * clamp(1 - gap / 420, .84, 1.07); if ((c.think -= dt) <= 0) { c.think = .8 + Math.random() * 1.4; c.aim = clamp(r.lane + (Math.random() - .5) * 2.6 * r.slip, -HALF + 1, HALF - 1); } let aim = c.aim; for (const o of Q.cars) if (o !== c && o.s - c.s > 0 && o.s - c.s < 7 && Math.abs(o.x - c.x) < 1.7) aim = o.x + (o.x > 0 ? -2.4 : 2.4); steer = clamp((aim - c.x) * .55 - c.vx * .06, -1, 1); if (c.end) top *= .55;
      for (const g of Q.gates) if (!c.boost && this.racerNear(Q, c, g.s, 1.4) && Math.abs(c.x - g.x) < 1.5) c.boost = .9;
    } else { steer = Q.end > 0 ? clamp((0 - c.x) * .5, -1, 1) : Q.steer; top = Q.end > 0 ? TOP * .5 : TOP * (R.soft ? .74 : 1); if (R.soft) steer = clamp(steer + clamp((-c.x) * .16 * (1 - Math.abs(steer)), -.5, .5), -1, 1); }
    c.off = Math.abs(c.x) > HALF; if (c.boost > 0) top *= 1.3; if (c.off) top *= .55; top *= 1 - .10 * Math.min(1, Math.abs(steer) * Math.abs(c.vx) / 10); c.v += (top - c.v) * (1 - Math.exp(-dt * (c.v > top ? 2.6 : c.v < 6 ? 1.1 : .85))); const f = clamp(c.v / 14, 0, 1);
    // Virajda araba dışarı savrulur; sakin sürümde ve rakiplerde bunun çoğunu araba kendi toplar.
    const push = W.k * c.v * c.v * .20 * (c.no ? .12 : Q.end > 0 || R.soft ? .1 : 1); c.vx += (steer * 10.5 * f + push - c.vx) * (1 - Math.exp(-dt * 7)); c.x += c.vx * dt; c.yaw += (steer * .20 * f + W.k * c.v * .10 * -1 - c.yaw) * (1 - Math.exp(-dt * 8)); c.wheel = (c.wheel || 0) + (steer - (c.wheel || 0)) * (1 - Math.exp(-dt * 12));
    if (Math.abs(c.x) > WALL) { const s = Math.sign(c.x); c.x = s * WALL; if (c.vx * s > 3) { c.v *= .82; if (!c.no && !c.bump) { this.say('bonk'); this.shake = .15; this.series = 0; } c.bump = .5; } c.vx = -s * 2.5; } c.s += c.v * dt / (1 - clamp(W.k * c.x, -.5, .5) * -1); if (!c.end && c.no && c.s >= R.laps * Q.M.len) c.end = Q.t;
  },
  // Arabalar birbirine değince yana itişir, arkadaki biraz yavaşlar.
  racerBump(Q, dt) { const l = Q.cars; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], ds = a.s - b.s, dx = a.x - b.x; if (Math.abs(ds) > 2.5 || Math.abs(dx) > 1.6) continue; const s = dx >= 0 ? 1 : -1, k = (1.6 - Math.abs(dx)) * .5; a.x += s * k; b.x -= s * k; a.vx += s * 2.4; b.vx -= s * 2.4; const back = ds < 0 ? a : b; if (Math.abs(dx) < .9) back.v *= 1 - Math.min(.5, dt * 3); if (!i && !a.bump) { this.say('bounce'); a.bump = .5; } } },
  racerDone(dt, Q, R) { Q.end += dt; if (Q.end < 4.2) return; if (R.cup && Q.no + 1 < TRACKS.length) { this.racer_ = this.racerStart(Q.no + 1); this.racer_.places = [...(Q.places || []), Q.place]; this.wait = Math.max(this.wait, 2.2); this.banner = { t: `${Q.no + 2} / ${TRACKS.length}`, at: this.clock }; } else this.finish(); },

  // ---- çizim
  racerView() { const Q = this.racer_, c = where(Q.M, Q.cars[0].s, 0), s = Math.max(this.W, this.H) / 95; return { c, s }; },
  racerPoint(s, x, up = 0) { const Q = this.racer_, p = where(Q.M, s, x); if (this.deep_) return this.view.scene.point(p.x, up, p.z, this.W, this.H); const { c, s: k } = this.racerView(), dx = p.x - c.x, dz = p.z - c.z, ca = Math.cos(-c.a), sa = Math.sin(-c.a); return { x: this.W / 2 + (dx * ca - dz * sa) * k, y: this.H * .72 + (dx * sa + dz * ca) * k - up * k * .4 }; },
  racerDraw(x, dt = .016) {
    const Q = this.racer_ ||= this.racerStart(), { W, H, U } = this, art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, touch: this.touch, playing: this.wait <= 0 && !this.over, over: this.over }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.racerFlat(x, Q); x.restore(); this.racerBoard(x, Q);
  },
  // Sıra, tur ve pistin küçük haritası. Kamerada solda ayna vardır, harita sağa geçer.
  racerBoard(x, Q) {
    const { W, H, U } = this, R = this.racerRules(), tall = H > W, r = U * .085, cx = U * .045 + r, cy = tall ? U * .34 : U * .34; x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(28,20,48,.78)'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.lineWidth = r * .1; x.strokeStyle = ['#ffcb2e', '#dfe5f2', '#e8a066', '#8f86b8'][Q.place - 1]; x.stroke(); x.fillStyle = '#fff'; x.font = `800 ${r * 1.15}px system-ui,sans-serif`; x.fillText(`${Q.place}.`, cx + r * .06, cy + r * .06);
    if (R.laps < 9) { x.font = `700 ${r * .52}px system-ui,sans-serif`; x.fillStyle = 'rgba(28,20,48,.78)'; x.beginPath(); x.roundRect(cx - r, cy + r * 1.15, r * 2, r * .75, r * .3); x.fill(); x.fillStyle = '#fff'; x.fillText(`${Math.min(R.laps, Q.cars[0].lap + 1)} / ${R.laps}`, cx, cy + r * 1.55); }
    const P = Q.M.pts; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of P) { a = Math.min(a, p.x); b = Math.max(b, p.x); c = Math.min(c, p.z); d = Math.max(d, p.z); } const m = U * (tall ? .24 : .22), k = m / Math.max(b - a, d - c), X = (this.touch ? U * .05 : W - U * .05 - (b - a) * k) - a * k, Z = (this.touch ? cy + r * 2.4 : U * .30) - c * k; x.lineJoin = 'round'; x.beginPath(); P.forEach((p, i) => { if (i % 4 === 0) x.lineTo(X + p.x * k, Z + p.z * k); }); x.closePath(); x.strokeStyle = 'rgba(28,20,48,.6)'; x.lineWidth = U * .016; x.stroke(); x.strokeStyle = 'rgba(255,255,255,.92)'; x.lineWidth = U * .008; x.stroke();
    for (const o of [...Q.cars].reverse()) { const p = where(Q.M, o.s); x.fillStyle = o.no ? COLORS[o.no] : '#19d3dc'; x.strokeStyle = INK; x.lineWidth = U * .003; x.beginPath(); x.arc(X + p.x * k, Z + p.z * k, U * (o.no ? .0085 : .0125), 0, TAU); x.fill(); x.stroke(); } x.restore();
  },
  racerFlat(x, Q) {
    const { W, H } = this, { s } = this.racerView(), L = Q.M.len, me = Q.cars[0], at = (d, u) => this.racerPoint(me.s + d, u); x.globalAlpha = this.touch ? 1 : .75; x.fillStyle = '#7fae55'; x.fillRect(0, 0, W, H); const band = (w, c) => { x.beginPath(); for (let d = -45; d <= 95; d += 2.5) { const p = at(d, -w); x.lineTo(p.x, p.y); } for (let d = 95; d >= -45; d -= 2.5) { const p = at(d, w); x.lineTo(p.x, p.y); } x.fillStyle = c; x.fill(); }; band(HALF + .5, '#f4f1ea'); band(HALF, '#50535c'); x.globalAlpha = 1;
    const near = o => { const d = ((o - me.s) % L + L * 1.5) % L - L / 2; return Math.abs(d) < 95 ? d : null; }; for (const g of Q.gates) { const d = near(g.s); if (d === null) continue; const p = at(d, g.x); x.fillStyle = g.hit ? '#fff' : '#ff9d1c'; x.beginPath(); x.arc(p.x, p.y, s * 1.5, 0, TAU); x.fill(); } for (const o of Q.pils) { const d = o.back ? null : near(o.s); if (d === null) continue; const p = at(d, o.x), k = s * 1.7; x.drawImage(sprite('pil'), p.x - k / 2, p.y - k / 2, k, k); }
    for (const c of Q.cars) { const d = c.s - me.s; if (Math.abs(d) > 95) continue; const p = at(d, c.x); x.save(); x.translate(p.x, p.y); x.rotate(where(Q.M, c.s).a - where(Q.M, me.s).a + c.yaw); x.fillStyle = COLORS[c.no]; x.strokeStyle = INK; x.lineWidth = s * .12; x.beginPath(); x.roundRect(-s * .8, -s * 1.3, s * 1.6, s * 2.6, s * .5); x.fill(); x.stroke(); if (!c.no && hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), -s * 1.1, -s * 1.3, s * 2.2, s * 2.2); x.restore(); }
  },
});
// Arabaların boyası: maskot turkuaz, rakipler turuncu, pembe ve sarı.
export const COLORS = ['#12b9c4', '#ff7a1a', '#e8408f', '#ffc21f'];
