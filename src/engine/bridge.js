// Köprü mühendisi: noktalara çubuk takılır, robotun arabası geçerken köprü ayakta kalmalı. Kuvvetleri truss.js hesaplar.
// Kamerada parmak noktanın üstünde bekler, dokunarak oynarken noktaya basılır: çubuk takılır ya da sökülür.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { cart } from './graph.js';
import { loads, plan } from './truss.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const TRIES = 3, PACE = 1.15;
// limit: çubuğun arabaya göre dayanıklılığı, küçüldükçe araba ağırlaşır. most: verilen çubuk sayısı. sol: çalışan bir çözüm (slots içindeki sıralar).
const KING = { n: 2, top: [1] }, SIDE = { n: 2, top: [1], low: 'l' }, PIER = { n: 3, pier: [2], low: 'l' }, WALLS = { n: 3, low: 'lr' }, MID = { n: 4, low: 'lr', pier: [2] }, ROOF = { n: 3, top: [1, 2] }, MAST = { n: 4, low: 'lr', top: [2] }, TWIN = { n: 4, low: 'lr', top: [1.5, 2.5] }, LONG = { n: 4, top: [1, 2, 3] }, HALF = { n: 4, low: 'l', top: [2, 3] }, FOOT = { n: 4, pier: [1], top: [2, 3] };
export const LEVELS = {
  kolay: [{ ...KING, limit: 1.6, most: 3 }, { ...SIDE, limit: 1.6, most: 2 }, { ...PIER, limit: 1.6, most: 3 }, { ...WALLS, limit: 1.6, most: 3 }, { ...MID, limit: 1.6, most: 5 }],
  orta: [{ ...PIER, limit: 1.6, most: 2 }, { ...MID, limit: 1.6, most: 3 }, { ...ROOF, limit: 1.6, most: 6 }, { ...MAST, limit: 1.6, most: 4 }, { ...TWIN, limit: 1.6, most: 4 }],
  zor: [{ ...WALLS, limit: 1.3, most: 4 }, { ...ROOF, limit: 1.3, most: 6 }, { ...MID, limit: 1.3, most: 5 }, { ...FOOT, limit: 1.05, most: 7 }, { ...LONG, limit: 1.3, most: 8 }],
};
const SOLVED = { kolay: [[0, 1, 2], [2], [0, 3], [0, 3], [0, 4, 5]], orta: [[0, 3], [0, 4, 5], [0, 1, 2, 3, 4, 5], [1, 3, 4, 6], [1, 4, 5, 7]], zor: [[0, 1, 2, 3], [0, 1, 2, 4, 5, 6], [0, 1, 4, 5, 6], [0, 1, 2, 3, 6, 7, 8], [0, 1, 3, 5, 7, 8, 9, 10]] };
GAMES.push({ id: 'bridge', icon: 'kopru', art: ['robot-merhaba', 'robot-sevinc', 'robot-uzgun'], behind: true, load: root => import('./bridge3d.js').then(m => m.open(root)), modes: Object.keys(LEVELS).map(id => ({ id, stars: [6, 10, 13] })) });
SPRITES.push('kopru');
// Her çubuğun basılan noktası: ortası; iki çubuk ortada kesişiyorsa üst uca yakın yeri.
export function handles({ nodes, slots }) {
  const at = ([i, j], t) => { const [a, b] = nodes[i].y <= nodes[j].y ? [nodes[i], nodes[j]] : [nodes[j], nodes[i]]; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; }, mid = slots.map(s => at(s, .5));
  return slots.map((s, i) => mid.some((m, j) => j !== i && Math.hypot(m.x - mid[i].x, m.y - mid[i].y) < .2) ? at(s, .3) : mid[i]);
}

Object.assign(Game.prototype, {
  bridgePlace() {
    const { U, W, H } = this, L = this.bridge_.L, wide = W > H, slim = H > W * 1.5, top = wide ? H * .275 : U * (slim ? .62 : .52), end = wide ? H * .885 : H - U * (slim ? .5 : .4), up = L.top ? 1.2 : .95, down = L.low || L.pier ? 1.3 : .7, u = Math.min(wide ? W * .68 / (L.n + .6) : W / (L.n + 1.1), (end - top) / (up + down)), go = wide ? { x: W * .915, y: H * .56, r: U * .085 } : { x: W * .62, y: end + U * .11, r: U * .08 };
    return { u, x: W / 2 - L.n * u / 2, y: (top + end - (up + down) * u) / 2 + up * u, go, count: wide ? { x: W * .085, y: H * .79 } : { x: W * .3, y: end + U * .11 }, text: wide ? { x: W * .4, y: H * .2, z: H * .055, w: W * .42 } : { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .9 }, dots: wide ? { x: W * .4, y: H * .085 } : { x: W * .5, y: U * (slim ? .45 : .385) } };
  },
  bridgeAt(p, P = this.bridgePlace()) { return { x: P.x + p.x * P.u, y: P.y + p.y * P.u }; },
  bridgeSpots() { const Q = this.bridge_; if (Q?.phase !== 'plan') return []; const P = this.bridgePlace(); return [...Q.dots.map((d, i) => ({ id: i, ...this.bridgeAt(d, P) })), { id: 'go', ...P.go }]; },
  bridgeDeal() { const o = this.bridge_, k = (o?.k ?? -1) + 1, L = LEVELS[this.mode.id][k], p = plan(L); this.bridge_ = { k, L, p, dots: handles(p), on: [], got: o?.got || [], n: 0, tries: 0, taught: o?.taught || 0, bend: p.nodes.map(() => ({ x: 0, y: 0 })), force: [], told: false }; this.bridgePlan(); },
  bridgePlan() { Object.assign(this.bridge_, { phase: 'plan', t: 0, at: this.W > this.H ? -.5 : -.3, aim: null, hold: 0, done: null, empty: 0, lost: [], fall: null, wet: false }); },
  bridgeBars() { const Q = this.bridge_; return [...Q.p.road.map((b, i) => ({ b, id: 'y' + i })), ...Q.on.map(i => ({ b: Q.p.slots[i], id: i }))].filter(o => !Q.lost.includes(o.id)); },
  bridgeTap(id) {
    const Q = this.bridge_; if (id === 'go') { if (Q.on.length) this.bridgeGo(); else this.say('miss', .4); return; }
    if (Q.on.includes(id)) { Q.on = Q.on.filter(i => i !== id); this.say('pop', .6); } else if (Q.on.length < Q.L.most) { Q.on.push(id); Q.taught++; this.say('bonk', .5); } else { Q.empty = 2; this.say('miss', .5); }
  },
  bridgeGo() { Object.assign(this.bridge_, { phase: 'ride', t: 0, at: this.W > this.H ? -.5 : -.3, lost: [], hold: 0, aim: null, fall: null, wet: false }); this.say('launch', .5); },
  bridge(dt, hands) {
    this.stars = this.mode.stars; if (!this.bridge_) this.bridgeDeal(); const Q = this.bridge_; Q.t += dt; Q.empty = Math.max(0, Q.empty - dt);
    if (Q.phase === 'ride') { this.bridgeRide(dt); return; } if (Q.phase === 'fall') { this.bridgeFall(dt); return; }
    if (Q.phase === 'won') { Q.at += dt * PACE; if (Q.t > 1.8) { if (Q.k >= LEVELS[this.mode.id].length - 1) this.finish(); else this.bridgeDeal(); } return; }
    if (Q.t < .35) return; const P = this.bridgePlace(), near = p => { if (Math.hypot(p.x - P.go.x, p.y - P.go.y) < P.go.r * 1.2) return 'go'; let best = null, far = P.u * .34; Q.dots.forEach((d, i) => { const a = this.bridgeAt(d, P), l = Math.hypot(a.x - p.x, a.y - p.y); if (l < far) { far = l; best = i; } }); return best; };
    if (this.touch) { for (const h of hands) if (h.tap) { const id = near(h.l[8]); if (id !== null) this.bridgeTap(id); if (Q.phase !== 'plan') return; } return; }
    // Kamerada bekleyen parmak basar; aynı noktaya yeniden basmak için önce uzaklaşmak gerekir.
    const id = hands.filter(h => !h.lost).map(h => near(h.l[8])).find(i => i !== null) ?? null; if (id !== Q.done) Q.done = null; if (id !== Q.aim) { Q.aim = id; Q.hold = 0; } if (id === null || Q.done !== null) { Q.hold = 0; return; }
    Q.hold += dt / (id === 'go' ? 1.3 : .85); if (Q.hold >= 1) { Q.hold = 0; Q.done = id; this.bridgeTap(id); }
  },
  bridgeRide(dt) {
    const Q = this.bridge_; Q.at += dt * PACE;
    for (let i = 0; i < 6; i++) {
      const bars = this.bridgeBars(), r = loads(Q.p, bars.map(o => o.b), Q.at); if (!r.ok) { this.bridgeBreak(bars); return; }
      Q.bend = r.move; Q.force = bars.map((o, j) => ({ id: o.id, f: r.force[j] })); const weak = Q.force.reduce((a, b) => Math.abs(b.f) > Math.abs(a.f) ? b : a); if (Math.abs(weak.f) <= Q.L.limit) break; Q.lost.push(weak.id); this.say('slice', .8);
    }
    if (Q.at < Q.p.n + .3) return; const n = Q.told ? 0 : TRIES - Q.tries; Q.n = n; Q.got[Q.k] = n; this.series = n === TRIES ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); Object.assign(Q, { phase: 'won', t: 0 }); if (!n) return; const p = this.bridgeAt({ x: Q.p.n, y: -.4 }); this.gain(n, p.x, p.y); this.burst(p.x, p.y, '#ffcb2e', 8 * n); if (n === TRIES) this.confetti(); this.say('star');
  },
  // Yıkılış: kalan çubuklar ip gibi birbirine bağlı düşer.
  bridgeBreak(bars) { const Q = this.bridge_, pts = Q.p.nodes.map((n, i) => { const m = n.fix ? { x: 0, y: 0 } : { x: clamp(Q.bend[i].x, -.1, .1), y: clamp(Q.bend[i].y, -.1, .1) }; return { x: n.x + m.x, y: n.y + m.y, ox: n.x + m.x, oy: n.y + m.y, fix: n.fix }; }); Object.assign(Q, { phase: 'fall', t: 0, tries: Q.tries + 1, fall: { bars: bars.map(o => ({ ...o, l: Math.hypot(pts[o.b[0]].x - pts[o.b[1]].x, pts[o.b[0]].y - pts[o.b[1]].y) })), pts, car: { y: 0, v: 0, a: 0 } } }); this.say('boom', .7); },
  bridgeFall(dt) {
    const Q = this.bridge_, { bars, pts, car } = Q.fall; for (const p of pts) if (!p.fix) { const vx = (p.x - p.ox) * .985, vy = (p.y - p.oy) * .985; p.ox = p.x; p.oy = p.y; p.x += vx; p.y += vy + 7 * dt * dt; }
    for (let i = 0; i < 12; i++) for (const { b: [i, j], l } of bars) { const a = pts[i], b = pts[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, w = (a.fix ? 0 : 1) + (b.fix ? 0 : 1); if (!w) continue; const k = (d - l) / d / w; if (!a.fix) { a.x += dx * k; a.y += dy * k; } if (!b.fix) { b.x -= dx * k; b.y -= dy * k; } }
    const sea = this.bridgeSea(); if (car.y < sea && !Q.wet) { car.v += 7 * dt; car.y += car.v * dt; car.a += dt * .5; } else { if (!Q.wet) { Q.wet = true; const p = this.bridgeAt({ x: clamp(Q.at, .45, Q.p.n - .45), y: sea }); this.burst(p.x, p.y, '#a8e6ff', 16); this.say('splash'); } car.a *= Math.exp(-dt * 4); car.y += (sea + .24 + Math.sin(Q.t * 4) * .03 - car.y) * (1 - Math.exp(-dt * 5)); }
    if (Q.t < 2.7) return; Q.bend = Q.p.nodes.map(() => ({ x: 0, y: 0 })); if (Q.tries < TRIES) this.bridgePlan(); else { Q.on = [...SOLVED[this.mode.id][Q.k]]; Q.told = true; this.bridgeGo(); }
  },
  bridgeSea() { const { L } = this.bridge_; return L.low || L.pier ? 1.15 : .6; },
  bridgeWord() { const Q = this.bridge_, w = T.bridgeWords; if (Q.told) return w[7]; if (Q.phase === 'fall') return w[6]; if (Q.phase === 'won') return w[Q.n === TRIES ? 4 : 5]; if (Q.empty) return w[3]; return Q.phase === 'plan' && Q.taught < 2 ? w[this.touch ? 2 : 1] : w[0]; },

  // ---- çizim
  bridgeDraw(x) {
    const Q = this.bridge_; if (!Q || this.over) return; const { U, W, H } = this, P = this.bridgePlace(), { u } = P, t = this.clock, cam = !this.touch, plan_ = Q.phase === 'plan', { n, nodes } = Q.p, sea = P.y + (this.bridgeSea() + .12) * u, left = Q.L.most - Q.on.length;
    const label = (s, X, Y, z, w, c = '#fff') => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); };
    const scene = this.view?.scene?.valley ? this.view.scene : null; x.save(); x.lineCap = x.lineJoin = 'round'; if (!cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, sea); g.addColorStop(0, '#49aef0'); g.addColorStop(1, '#ffe9c4'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    this.handsBehind?.(x);   // gerçek el köprünün arkasında kalır
    if (!scene) { river(x, { l: P.x, r: P.x + n * u, y: P.y, sea, W, H, U, t, cam }); for (const p of nodes) if (p.pier) { const a = this.bridgeAt(p, P); x.beginPath(); x.roundRect(a.x - u * .14, a.y, u * .28, H - a.y, u * .05); x.fillStyle = '#9a8fb0'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .006; x.stroke(); } }
    const where = Q.fall ? Q.fall.pts : nodes.map((p, i) => ({ x: p.x + Q.bend[i].x, y: p.y + Q.bend[i].y })), at = where.map(p => this.bridgeAt(p, P)), ride = Q.phase === 'ride' || Q.phase === 'won', force = id => ride ? Math.abs(Q.force.find(o => o.id === id)?.f || 0) / Q.L.limit : -1;
    // Robotun arabası: yolun eğilmesini izler, köprü yıkılınca suya düşer ve yüzer.
    const i = clamp(Math.floor(Q.at), 0, n - 1), f = clamp(Q.at - i, 0, 1), on = Q.at > 0 && Q.at < n, c = { x: Q.at, y: Q.fall ? Q.fall.car.y : on ? Q.bend[i].y * (1 - f) + Q.bend[i + 1].y * f : 0 }, bars = Q.fall ? Q.fall.bars : this.bridgeBars();
    if (scene) { const dt = clamp(t - (Q.seen ?? t), 0, .1); Q.seen = t; if (Q.fall) c.x += (clamp(c.x, .45, n - .45) - c.x) * clamp(Q.t * 3, 0, 1);   // araba düşerken yarın içine girmez
      x.drawImage(scene.render({ Q, P, W, H, t, dt, cam, sea: this.bridgeSea() + .2, where, bars: bars.map(o => ({ b: o.b, road: typeof o.id === 'string', stress: force(o.id) })), car: { ...c, a: Q.fall ? Q.fall.car.a : on ? Math.atan2(Q.bend[i + 1].y - Q.bend[i].y, 1) : 0 } }), 0, 0, W, H); }
    if (plan_) Q.p.slots.forEach(([i, j], k) => { if (Q.on.includes(k)) return; x.beginPath(); x.moveTo(at[i].x, at[i].y); x.lineTo(at[j].x, at[j].y); x.setLineDash([U * .012, U * .018]); x.strokeStyle = '#ffffffb0'; x.lineWidth = U * .006; x.stroke(); x.setLineDash([]); });
    if (!scene) { for (const { b: [i, j], id } of bars) { const f = force(id), road = typeof id === 'string'; beam(x, at[i], at[j], u * (road ? .15 : .11), f < .02 ? road ? '#6f6a86' : '#e2a35a' : `hsl(${130 * (1 - clamp(f, 0, 1))} 85% 52%)`); }
    nodes.forEach((p, i) => { x.beginPath(); x.arc(at[i].x, at[i].y, u * .06, 0, TAU); x.fillStyle = p.fix ? '#ff7a3d' : '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); });
    const z = u * .44, a = this.bridgeAt(c, P), face = sticker(Q.fall ? 'robot-uzgun' : Q.phase === 'won' ? 'robot-sevinc' : 'robot-merhaba'); x.save(); if (Q.wet) { x.beginPath(); x.rect(0, 0, W, sea); x.clip(); } cart(x, a.x, a.y - u * .07, z, Q.fall ? Q.fall.car.a : 0, () => x.drawImage(face, -z * .62, -z * 1.55, z * 1.2, z * 1.2), t, U); x.restore(); }
    if (plan_) {
      Q.dots.forEach((d, k) => { const p = this.bridgeAt(d, P), on = Q.on.includes(k), r = U * (on ? .022 : .026 + .002 * Math.sin(t * 5 + k)); x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fillStyle = on ? '#ff5a6e' : left ? '#3fe07a' : '#b9b4cc'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .006; x.stroke(); x.beginPath(); x.moveTo(p.x - r * .5, p.y); x.lineTo(p.x + r * .5, p.y); if (!on) { x.moveTo(p.x, p.y - r * .5); x.lineTo(p.x, p.y + r * .5); } x.strokeStyle = '#fff'; x.lineWidth = r * .28; x.stroke(); });
      const g = P.go, ok = Q.on.length > 0, r = g.r * (ok && !left ? 1 + .05 * Math.sin(t * 6) : 1); x.beginPath(); x.arc(g.x, g.y, r, 0, TAU); x.fillStyle = ok ? '#1fc24a' : '#8f8aa8'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .01; x.stroke(); x.beginPath(); x.moveTo(g.x - r * .28, g.y - r * .42); x.lineTo(g.x + r * .48, g.y); x.lineTo(g.x - r * .28, g.y + r * .42); x.closePath(); x.fillStyle = '#fff'; x.fill();
      if (Q.hold > .06) { const p = Q.aim === 'go' ? g : this.bridgeAt(Q.dots[Q.aim], P), R = Q.aim === 'go' ? g.r * 1.18 : U * .045; for (const [c, w, m] of [[INK, .02, 1], ['#ffcb2e', .012, clamp(Q.hold, 0, 1)]]) { x.beginPath(); x.arc(p.x, p.y, R, -TAU / 4, -TAU / 4 + TAU * m); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } }
      const s = P.count, q = U * .055; beam(x, { x: s.x - q * 1.1, y: s.y - (W > H ? q * 1.25 : 0) + q * .4 }, { x: s.x + q * (W > H ? 1.1 : .5), y: s.y - (W > H ? q * 1.25 : 0) - q * .4 }, U * .022, '#e2a35a'); label('× ' + left, W > H ? s.x : s.x + q * 2.2, s.y + (W > H ? q * .5 : 0), U * .07, W * .15, Q.empty ? '#ffb0b8' : '#fff');
    }
    const w = P.text; label(this.bridgeWord(), w.x, w.y, w.z, w.w, Q.phase === 'fall' || Q.empty ? '#ffd0d6' : '#fff'); const N = LEVELS[this.mode.id].length; for (let i = 0; i < N; i++) { const n = Q.got[i]; x.beginPath(); x.arc(P.dots.x + (i - (N - 1) / 2) * U * .06, P.dots.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff60' : ['#8f8aa8', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    x.restore();
  },
  bridgeFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
export function beam(x, a, b, w, c) { for (const [s, k] of [[INK, w * 1.35], [c, w * .85]]) { x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.strokeStyle = s; x.lineWidth = k; x.stroke(); } }
// İki yar ve aradaki nehir. Kart ve kapak da bunu çizer.
export function river(x, { l, r, y, sea, W, H, U, t = 0, cam = false }) {
  x.beginPath(); x.moveTo(l, H); for (let i = 0; i <= 24; i++) x.lineTo(l + (r - l) * i / 24, sea + Math.sin(i * 1.3 + t * 2.4) * U * .006); x.lineTo(r, H); x.closePath(); x.fillStyle = cam ? '#2fa4e0a0' : '#2fa4e0'; x.fill(); x.strokeStyle = '#d5f5ff'; x.lineWidth = U * .006; x.stroke();
  for (const [a, b] of [[-U * .02, l], [r, W + U * .02]]) { x.beginPath(); x.rect(a, y, b - a, H - y + U * .02); x.fillStyle = cam ? '#b98a5ac0' : '#b98a5a'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .008; x.stroke(); x.beginPath(); x.rect(a, y, b - a, U * .03); x.fillStyle = '#5fbf4c'; x.fill(); x.stroke(); }
}
