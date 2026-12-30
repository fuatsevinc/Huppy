// Uzay istasyonu: eksik olan işe göre modül seçilir, esnek halatla taşınır, yuvasına yavaşça takılır.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
import { space } from './orbit.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, f) => a + (b - a) * f, mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
// Sırası dil dosyalarındaki stationNames ve stationNeeds ile aynıdır.
export const MODULES = ['panel', 'anten', 'sera', 'hava', 'sogutma', 'kubbe', 'deney', 'kol'];
// n: kaç modülden seçilir. k ve c: halatın yayı ve sönümü. tol: hizalama payı, max: takılma hızı (modül boyu).
export const RULES = { kolay: { n: 2, k: 30, c: 9, tol: .34, max: 1.6, ghost: true }, orta: { n: 3, k: 24, c: 5, tol: .28, max: 1.2 }, zor: { n: 4, k: 20, c: 3.6, tol: .24, max: 1, rocks: true } };
export const ROUNDS = 6, HOLD = .8, SETTLE = .35;
// Yuvalar: gövdenin üstünde ve altında üçer yer, modül boyu cinsinden.
export const PORTS = [[-1.13, -.93], [0, -.93], [1.13, -.93], [-1.13, .93], [0, .93], [1.13, .93]];
GAMES.push({ id: 'station', icon: 'istasyon', art: ['robot-merhaba', 'robot-sevinc'], behind: true, modes: Object.keys(RULES).map(id => ({ id, stars: [9, 13, 16] })) });
SPRITES.push('istasyon');

// Alttaki yuvada ters dönmeyen modüller.
const UPRIGHT = new Set(['sera', 'hava', 'deney']);
// Modül, 100 birimlik kutuda. up: yuvaya bakan yüz aşağıda (1) ya da yukarıda (-1).
export function drawModule(c, id, X, Y, s, { up = 1, on = true, t = 0, ghost = false } = {}) {
  c.save(); c.translate(X, Y); c.scale(s / 100, s / 100); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4; if (ghost) c.globalAlpha *= .3; if (up < 0 && !UPRIGHT.has(id)) { c.scale(1, -1); up = 1; }
  const box = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); c.stroke(); }, disc = (x, y, r, f, line = true) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); if (line) c.stroke(); }, glow = on ? '#ffe14d' : '#8b90ad';
  box(-13, up > 0 ? 32 : -46, 26, 14, 3, '#8f98bd');
  if (id === 'panel') { box(-5, -30, 10, 64, 3, '#c9cfe6'); for (const m of [-1, 1]) { box(m < 0 ? -48 : 9, -34, 39, 60, 3, '#2f6fe0'); c.beginPath(); for (const y of [-14, 6]) { c.moveTo(m < 0 ? -48 : 9, y); c.lineTo(m < 0 ? -9 : 48, y); } c.moveTo(m * 28.5, -34); c.lineTo(m * 28.5, 26); c.strokeStyle = '#bfe0ff'; c.lineWidth = 2.5; c.stroke(); c.strokeStyle = INK; c.lineWidth = 4; } }
  else if (id === 'anten') { box(-22, 4, 44, 30, 7, '#eef1fb'); box(-4, -12, 8, 18, 2, '#c9cfe6'); c.save(); c.translate(0, -14); c.rotate(-.45); c.beginPath(); c.moveTo(-34, -8); c.quadraticCurveTo(0, 34, 34, -8); c.closePath(); c.fillStyle = '#ffffff'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -22); c.stroke(); disc(0, -25, 5, '#ff5a6e'); c.restore(); disc(-10, 19, 4.5, glow); disc(8, 19, 4.5, '#3ed35c'); }
  else if (id === 'sera') { box(-36, -28, 72, 62, 18, '#c8f5e6'); for (const [x, h] of [[-20, 26], [0, 34], [20, 24]]) { c.beginPath(); c.moveTo(x, 22); c.lineTo(x, 22 - h); c.strokeStyle = '#1f8a43'; c.stroke(); c.strokeStyle = INK; c.lineWidth = 2.5; for (const m of [-1, 1]) { c.beginPath(); c.ellipse(x + m * 7, 22 - h * .6 - (m > 0 ? 6 : 0), 7.5, 4.5, m * -.5, 0, TAU); c.fillStyle = '#3ed35c'; c.fill(); c.stroke(); } c.lineWidth = 4; } box(-36, 20, 72, 14, 5, '#a8683c'); }
  else if (id === 'hava') { for (const x of [-26, 0, 26]) { box(x - 12, -30, 24, 62, 12, '#6fd3f7'); box(x - 5, -38, 10, 9, 2, '#c9cfe6'); } c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; box(-22, -12, 44, 28, 7, '#fff'); c.fillStyle = '#1674b8'; c.fillText('O₂', 0, 4); }
  else if (id === 'sogutma') { box(-6, -8, 12, 42, 3, '#c9cfe6'); box(-44, -38, 88, 50, 6, '#ffffff'); c.beginPath(); for (let i = 0; i < 5; i++) { const x = -34 + i * 17; c.moveTo(x, -30); c.lineTo(x, 4); } c.strokeStyle = '#ff7a45'; c.lineWidth = 5; c.stroke(); c.strokeStyle = INK; }
  else if (id === 'kubbe') { box(-30, 12, 60, 22, 6, '#eef1fb'); c.beginPath(); c.arc(0, 12, 36, Math.PI, 0); c.closePath(); c.fillStyle = on ? '#8fdcff' : '#7c87ad'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, -24); c.lineTo(0, 12); c.moveTo(-17, -20); c.lineTo(-24, 12); c.moveTo(17, -20); c.lineTo(24, 12); c.lineWidth = 3; c.stroke(); c.lineWidth = 4; }
  else if (id === 'deney') { box(-40, -28, 80, 62, 14, '#eef1fb'); disc(0, 2, 23, on ? '#fff3b8' : '#8b90ad'); c.beginPath(); c.moveTo(-5, -13); c.lineTo(-5, -3); c.lineTo(-14, 13); c.lineTo(14, 13); c.lineTo(5, -3); c.lineTo(5, -13); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-10, 5); c.lineTo(10, 5); c.lineTo(14, 13); c.lineTo(-14, 13); c.closePath(); c.fillStyle = '#c04dff'; c.fill(); }
  else { box(-24, 10, 48, 24, 7, '#eef1fb'); const pts = [[0, 10], [-20, -14], [14, -32]]; for (const [col, w] of [[INK, 17], ['#ffb52e', 9]]) { c.beginPath(); pts.forEach(p => c.lineTo(...p)); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } c.strokeStyle = INK; c.lineWidth = 4; disc(-20, -14, 7, '#fff'); c.beginPath(); c.moveTo(16, -34); c.lineTo(30, -42); c.moveTo(16, -30); c.lineTo(32, -26); c.lineWidth = 6; c.stroke(); }
  c.restore();
}
// Gövde ve yuvalar. s modül boyudur. face: penceredeki robot.
export function drawHub(c, X, Y, s, { t = 0, lit = 0, face } = {}) {
  c.save(); c.translate(X, Y); c.scale(s / 100, s / 100); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4.5; for (const [x, y] of PORTS) { c.beginPath(); c.roundRect(x * 100 - 19, y > 0 ? 34 : -46, 38, 14, 4); c.fillStyle = '#8f98bd'; c.fill(); c.stroke(); }
  const g = c.createLinearGradient(0, -38, 0, 38); g.addColorStop(0, '#ffffff'); g.addColorStop(.6, '#dfe4f7'); g.addColorStop(1, '#a9b2d6'); c.beginPath(); c.roundRect(-168, -38, 336, 76, 34); c.fillStyle = g; c.fill(); c.stroke(); c.beginPath(); for (const x of [-56, 56]) { c.moveTo(x, -38); c.lineTo(x, 38); } c.lineWidth = 3.5; c.stroke();
  for (let i = 0; i < ROUNDS; i++) { const x = (i < 3 ? -142 + i * 28 : 86 + (i - 3) * 28); c.beginPath(); c.arc(x, 0, 9, 0, TAU); c.fillStyle = i < lit ? '#ffe14d' : '#59628c'; c.fill(); c.lineWidth = 3.5; c.stroke(); }
  c.beginPath(); c.arc(0, 0, 31, 0, TAU); c.fillStyle = '#2b3a78'; c.fill(); c.lineWidth = 5; c.stroke(); if (face) { c.save(); c.beginPath(); c.arc(0, 0, 29, 0, TAU); c.clip(); c.drawImage(face, -36, -28 + Math.sin(t * 2) * 1.5, 72, 72); c.restore(); } c.restore();
}

Object.assign(Game.prototype, {
  stationPlace() {
    const { U, W, H } = this, n = this.station_?.tray.length ?? RULES[this.mode.id].n, tall = H > W, slim = H > W * 1.5; let P;
    if (!tall) { const s = Math.min(H * .205, W * .395 / 3.35), z = Math.min(H * .22, W * .17), x = W * .13, dx = W * .19, rows = n > 2 ? 2 : 1, dy = H * .29; P = { s, hub: { x: W * .885 - s * 1.68, y: H * .595 }, tray: Array.from({ length: n }, (_, i) => n === 2 ? { x: x + dx / 2, y: H * .595 + (i - .5) * dy, s: z } : { x: x + (n === 3 && i === 2 ? dx / 2 : i % 2 * dx), y: H * .595 + (Math.floor(i / 2) - (rows - 1) / 2) * dy - H * .015, s: z }), text: { x: W * .4, y: H * .2, z: H * .052, w: W * .43 }, dots: { x: W * .4, y: H * .085 } }; }
    else { const top = U * (slim ? .63 : .5), low = H - U * (slim ? .28 : .23), z = Math.min(W * .94 / Math.max(n, 3) / 1.1, (low - top) * .25), s = Math.min(W * .92 / 3.35, (low - top - z * 1.25) / 2.95); P = { s, hub: { x: W / 2, y: top + s * 1.45 }, tray: Array.from({ length: n }, (_, i) => ({ x: W / 2 + (i - (n - 1) / 2) * W * .94 / n, y: low - z * .62, s: z })), text: { x: W * .5, y: U * (slim ? .55 : .445), z: U * .045, w: W * .93 }, dots: { x: W * .5, y: U * (slim ? .45 : .38) } }; }
    P.ports = PORTS.map(([x, y]) => ({ x: P.hub.x + x * P.s, y: P.hub.y + y * P.s, up: y < 0 ? 1 : -1 })); P.lift = this.touch ? P.s * .62 : 0; return P;
  },
  // Seçerken modüller, taşırken yuvanın yeri (parmağın gideceği nokta).
  stationSpots() { const Q = this.station_; if (!Q || Q.phase === 'won') return []; const P = this.stationPlace(); return Q.phase === 'pick' ? P.tray.map((p, i) => ({ ...p, i })) : [{ x: P.ports[Q.port].x, y: P.ports[Q.port].y + P.lift }]; },
  stationDeal() { const o = this.station_, k = (o?.k ?? -1) + 1, list = o?.list || mixed(MODULES).slice(0, ROUNDS), ports = o?.ports || mixed(PORTS.map((_, i) => i)), id = list[k], tray = mixed([id, ...mixed(MODULES.filter(m => m !== id && !list.slice(0, k).includes(m))).slice(0, RULES[this.mode.id].n - 1)]); this.station_ = { k, list, ports, port: ports[k], id, tray, built: o?.built || [], hold: {}, lock: -1, wrong: 0, hits: 0, no: 9, bad: -1, idle: 0, load: null, calm: 0, fast: 0, hurt: 9, rocks: [], next: 1, phase: 'pick', t: 0, aim: null, at: null, done: o?.done || [] }; },
  stationStars() { const Q = this.station_; return Math.max(1, 3 - Q.wrong - (Q.hits ? 1 : 0)); },
  stationHint() { const Q = this.station_; return Q.phase === 'pick' && (Q.wrong >= 2 || Q.idle > 18); },
  station(dt, hands) {
    this.stars = this.mode.stars; if (!this.station_) this.stationDeal(); const Q = this.station_, R = RULES[this.mode.id], P = this.stationPlace(), s = P.s; Q.t += dt; Q.no += dt; Q.hurt += dt; const seen = hands.filter(h => !h.lost); Q.at = seen[0] ? { x: seen[0].l[8].x, y: seen[0].l[8].y } : null;
    if (Q.phase === 'won') { if (Q.t > 2.6) { if (Q.k >= ROUNDS - 1) this.finish(); else this.stationDeal(); } return; }
    if (Q.phase === 'pick') {
      Q.idle += dt; if (Q.t < .4) return; const over = (h, b) => Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y) < b.s * .52, all = this.stationSpots(); if (Q.lock >= 0 && !seen.some(h => over(h, all[Q.lock]))) Q.lock = -1;
      for (const b of all) { const on = Q.lock !== b.i && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.i]) Q.hold[b.i] = Math.max(0, Q.hold[b.i] - dt * 3); continue; } Q.hold[b.i] = this.touch ? 1 : (Q.hold[b.i] || 0) + dt / HOLD; if (Q.hold[b.i] < 1) continue; Q.hold = {}; Q.idle = 0;
        if (Q.tray[b.i] !== Q.id) { if (!this.touch) Q.lock = b.i; Q.wrong++; Q.no = 0; Q.bad = b.i; this.series = 0; this.say('miss', .6); return; }
        Object.assign(Q, { phase: 'carry', t: 0, no: 9, load: { x: b.x, y: b.y, vx: 0, vy: 0 }, aim: { x: b.x, y: b.y }, home: { x: b.x, y: b.y } }); this.say('catch'); return; }
      return;
    }
    // Taşıma: yük, parmağın son görüldüğü yere yayla çekilir ve sallanır. Dokunmada parmağın üstünde durur ki görünsün.
    if (Q.at) Q.aim = Q.at; const o = Q.load, p = P.ports[Q.port], lift = P.lift * clamp(Math.hypot(Q.aim.x - Q.home.x, Q.aim.y - Q.home.y) / s, 0, 1); for (let i = 0; i < 2; i++) { const d = dt / 2; o.vx += ((Q.aim.x - o.x) * R.k - o.vx * R.c) * d; o.vy += ((Q.aim.y - lift - o.y) * R.k - o.vy * R.c) * d; o.x += o.vx * d; o.y += o.vy * d; }
    if (R.rocks) { const tall = this.H > this.W; if ((Q.next -= dt) < 0) { Q.next = 2.6; const v = .42 * (tall ? this.W : this.H), line = tall ? P.hub.y + s * 1.5 : (P.tray.reduce((m, q) => Math.max(m, q.x), 0) + P.hub.x - s * 1.68) / 2, side = Math.random() < .5 ? 1 : -1; Q.rocks.push(tall ? { x: side > 0 ? -s * .4 : this.W + s * .4, y: line, vx: side * v, vy: 0, r: s * .2, a: 0 } : { x: line, y: side > 0 ? -s * .4 : this.H + s * .4, vx: 0, vy: side * v, r: s * .2, a: 0 }); }
      for (const r of Q.rocks) { r.x += r.vx * dt; r.y += r.vy * dt; r.a += dt * 2; if (!r.hit && Math.hypot(r.x - o.x, r.y - o.y) < r.r + s * .26) { r.hit = true; Q.hits++; Q.hurt = 0; o.vx += r.vx * 2.2; o.vy += r.vy * 2.2; this.say('bonk', .7); this.burst(r.x, r.y, '#ffb52e', 10); } } Q.rocks = Q.rocks.filter(r => !r.hit && r.x > -s && r.x < this.W + s && r.y > -s && r.y < this.H + s); }
    const near = Math.hypot(o.x - p.x, o.y - p.y) < s * R.tol, v = Math.hypot(o.vx, o.vy) / s; Q.fast = near && v > R.max ? .5 : Math.max(0, Q.fast - dt); Q.near = near; Q.calm = near && v <= R.max ? Q.calm + dt : Math.max(0, Q.calm - dt * 2); if (Q.calm < SETTLE) return;
    const n = this.stationStars(); Q.built.push({ id: Q.id, port: Q.port }); Object.assign(Q, { phase: 'won', t: 0, n, from: { x: o.x, y: o.y }, load: null, rocks: [] }); Q.done[Q.k] = n; if (n === 3) { this.bestSeries = Math.max(this.bestSeries, ++this.series); this.confetti(); } this.gain(n, p.x, p.y); this.say('star');
  },
  stationWord() { const Q = this.station_, w = T.stationWords, need = T.stationNeeds[MODULES.indexOf(Q.id)]; if (Q.phase === 'won') return w[3].replace('{x}', T.stationNames[MODULES.indexOf(Q.id)]); if (Q.phase === 'pick') return Q.no < 1.6 ? w[0] : need; return Q.hurt < 1.4 ? w[4] : Q.fast ? w[2] : w[1]; },

  // ---- çizim
  stationDraw(x) {
    const Q = this.station_; if (!Q || this.over) return; const { U, W, H } = this, P = this.stationPlace(), s = P.s, t = this.clock, cam = !this.touch, hint = this.stationHint(), R = RULES[this.mode.id], port = P.ports[Q.port];
    const txt = (v, X, Y, z, c, max, line = .22) => { x.font = `800 ${z}px ${FONT}`; const m = x.measureText(v).width || 1; if (m > max) x.font = `800 ${z * max / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (line) { x.strokeStyle = INK; x.lineWidth = z * line; x.strokeText(v, X, Y); } x.fillStyle = c; x.fillText(v, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; if (cam) { x.fillStyle = '#120c3c66'; x.fillRect(0, 0, W, H); } else if (!this.view?.fon) space(x, W, H, t); this.handsBehind?.(x);
    // İstasyon, takılan modüller ve boş yuva.
    for (const b of Q.built) { const p = P.ports[b.port], last = Q.phase === 'won' && b === Q.built.at(-1), k = last ? clamp(Q.t / .3, 0, 1) : 1; if (last && Q.t < 1) { x.beginPath(); x.arc(p.x, p.y, s * (.5 + Q.t * .5), 0, TAU); x.strokeStyle = `rgba(62,211,92,${1 - Q.t})`; x.lineWidth = s * .06; x.stroke(); } drawModule(x, b.id, last ? mix(Q.from.x, p.x, k) : p.x, last ? mix(Q.from.y, p.y, k) : p.y, s, { up: p.up, t }); }
    drawHub(x, P.hub.x, P.hub.y, s, { t, lit: Q.built.length, face: sticker(Q.phase === 'won' ? 'robot-sevinc' : 'robot-merhaba') });
    if (Q.phase !== 'won') { const good = Q.near && !Q.fast, c = Q.phase === 'carry' ? good ? '#3ed35c' : Q.fast ? '#ff5a6e' : '#ffe14d' : '#ffe14d', k = 1 + (Q.phase === 'carry' ? .03 * Math.sin(t * 6) : 0); if (R.ghost || Q.phase === 'carry') drawModule(x, Q.id, port.x, port.y, s, { up: port.up, ghost: true }); x.beginPath(); x.roundRect(port.x - s * .48 * k, port.y - s * .44 * k, s * .96 * k, s * .88 * k, s * .14); x.strokeStyle = c; x.lineWidth = s * .035; x.setLineDash([s * .1, s * .08]); x.stroke(); x.setLineDash([]); if (!R.ghost && Q.phase === 'pick') txt('?', port.x, port.y, s * .55, '#ffe14d', s); if (Q.calm) { x.beginPath(); x.arc(port.x, port.y, s * .56, -TAU / 4, -TAU / 4 + TAU * clamp(Q.calm / SETTLE, 0, 1)); x.strokeStyle = '#3ed35c'; x.lineWidth = s * .07; x.stroke(); } }
    if (Q.phase === 'pick') P.tray.forEach((p, i) => { const id = Q.tray[i], bad = Q.bad === i && Q.no < .5 ? Math.sin(Q.no * 45) * p.s * .04 : 0, glow = hint && id === Q.id, held = Q.hold[i] || 0, X = p.x + bad, Y = p.y - p.s * .06 + Math.sin(t * 1.6 + i * 2) * p.s * .025; if (glow || Q.bad === i && Q.no < 1) { x.beginPath(); x.arc(X, Y, p.s * (.5 + (glow ? .02 * Math.sin(t * 7) : 0)), 0, TAU); x.fillStyle = glow ? '#ffe14d55' : '#ff5a6e55'; x.fill(); } drawModule(x, id, X, Y, p.s * .88, { t }); txt(T.stationNames[MODULES.indexOf(id)], p.x, p.y + p.s * .5, p.s * .15, '#fff', p.s * 1.12, .28); if (held) { x.beginPath(); x.arc(X, Y, p.s * .46, -TAU / 4, -TAU / 4 + TAU * held); for (const [c, w] of [[INK, .1], ['#ffcb2e', .06]]) { x.strokeStyle = c; x.lineWidth = p.s * w; x.stroke(); } } });
    for (const r of Q.rocks) { x.save(); x.translate(r.x, r.y); x.rotate(r.a); x.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, q = r.r * (i % 2 ? .85 : 1.08); x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fillStyle = '#a57a5a'; x.fill(); x.strokeStyle = INK; x.lineWidth = s * .035; x.stroke(); for (const [a, b, q] of [[-.3, -.2, .22], [.35, .25, .16]]) { x.beginPath(); x.arc(a * r.r, b * r.r, q * r.r, 0, TAU); x.fillStyle = '#7a563d'; x.fill(); } x.restore(); }
    if (Q.load) { const o = Q.load, a = Q.aim; x.beginPath(); x.moveTo(o.x, o.y); x.quadraticCurveTo((o.x + a.x) / 2 - o.vx * .04, (o.y + a.y) / 2 - o.vy * .04, a.x, a.y); for (const [c, w] of [[INK, .075], ['#ffcb2e', .04]]) { x.strokeStyle = c; x.lineWidth = s * w; x.stroke(); } drawModule(x, Q.id, o.x + (Q.hurt < .4 ? Math.sin(Q.hurt * 60) * s * .04 : 0), o.y, s, { up: port.up, t }); x.beginPath(); x.arc(a.x, a.y, s * .1, 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); x.strokeStyle = INK; x.lineWidth = s * .035; x.stroke(); }
    else if (cam && Q.at && Q.phase === 'pick') for (const [c, w] of [[INK, .014], ['#ffcb2e', .008]]) { x.beginPath(); x.arc(Q.at.x, Q.at.y, U * .03, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); }
    const o = P.dots; for (let i = 0; i < ROUNDS; i++) { const n = Q.done[i]; x.beginPath(); x.arc(o.x + (i - (ROUNDS - 1) / 2) * U * .055, o.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff70' : ['', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    txt(this.stationWord(), P.text.x, P.text.y, P.text.z, Q.phase === 'pick' && Q.no < 1.6 || Q.phase === 'carry' && (Q.fast || Q.hurt < 1.4) ? '#ffd0d6' : '#fff', P.text.w); x.restore();
  },
});
