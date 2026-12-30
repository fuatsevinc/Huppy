// Hikâye sırala: karışık duran resimler olay sırasıyla seçilir, bitince film gibi oynar. Resimler tales.js içinde.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
import { drawTale, TALES } from './tales.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, f) => a + (b - a) * f, mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
// frames: beş kareden hangileri sorulur.
export const RULES = { kolay: [0, 2, 4], orta: [0, 1, 3, 4], zor: [0, 1, 2, 3, 4] };
export const ROUNDS = 5, HOLD = .8, FRAME = .95;
GAMES.push({ id: 'story', icon: 'film', art: ['h-ayi', 'robot-dusun', 'robot-sevinc'], behind: true, modes: Object.keys(RULES).map(id => ({ id, stars: [7, 10, 13] })) });
SPRITES.push('film');

Object.assign(Game.prototype, {
  storyPlace() {
    const { U, W, H } = this, n = RULES[this.mode.id].length, tall = H > W, slim = H > W * 1.5, row = (y, s, gap, m = n) => Array.from({ length: m }, (_, i) => ({ x: W * .5 + (i - (m - 1) / 2) * gap, y, s }));
    if (!tall) { const s = Math.min(H * .255, W * .82 / n / 1.06), small = Math.min(H * .2, W * .56 / n / 1.12); return { slim, slots: row(H * .415, small, small * 1.14), tray: row(H * .715, s, s * 1.06), film: { x: W * .5, y: H * .52, s: H * .46 }, line: { x: W * .5, y: H * .835, w: W * .72, z: H * .06 }, bot: { x: W * .1, y: H * .42, s: Math.min(W * .13, H * .26) }, text: { x: W * .4, y: H * .2, z: H * .055, w: W * .42 }, dots: { x: W * .4, y: H * .085 } }; }
    const top = U * (slim ? .61 : .49), small = Math.min(W * .94 / n / 1.08, U * (slim ? .24 : .19)), y1 = top + small / 2, low = H - U * (slim ? .27 : .23), free = low - (y1 + small / 2 + U * .05), size = (a, r) => Math.min(free / r / 1.08, W * .94 / a / 1.07, U * .42), rows = size(Math.ceil(n / 2), 2) > size(n, 1) ? 2 : 1, a = Math.ceil(n / rows), s = size(a, rows), y2 = low - free / 2 - (rows - 1) * s * .54;
    return { slim, slots: row(y1, small, small * 1.08), tray: rows > 1 ? [...row(y2, s, s * 1.08, a), ...row(y2 + s * 1.08, s, s * 1.08, n - a)] : row(y2, s, s * 1.07), film: { x: W * .5, y: mix(top, low, .42), s: Math.min(W * .8, (low - top) * .76) }, line: { x: W * .5, y: low - U * .06, w: W * .92, z: U * .056 }, bot: null, text: { x: W * .5, y: U * (slim ? .55 : .445), z: U * .048, w: W * .92 }, dots: { x: W * .5, y: U * (slim ? .45 : .38) } };
  },
  storySpots() { const Q = this.story_; if (!Q || Q.phase !== 'plan') return []; return this.storyPlace().tray.map((p, i) => ({ ...p, i })).filter(p => !Q.put.includes(Q.tiles[p.i])); },
  // tiles: tepsideki kareler, put: sıraya konanlar.
  storyDeal() { const o = this.story_, k = (o?.k ?? -1) + 1, list = o?.list || mixed(TALES).slice(0, ROUNDS), right = RULES[this.mode.id]; let tiles = mixed(right); for (let i = 0; i < 60 && tiles.every((v, i) => v === right[i]); i++) tiles = mixed(right); this.story_ = { k, list, id: list[k], tiles, put: [], hold: {}, lock: -1, wrong: 0, no: 9, bad: -1, idle: 0, fly: null, phase: 'plan', t: 0, at: null, done: o?.done || [] }; },
  storyStars() { return Math.max(1, 3 - this.story_.wrong); },
  story(dt, hands) {
    this.stars = this.mode.stars; if (!this.story_) this.storyDeal(); const Q = this.story_, right = RULES[this.mode.id]; Q.t += dt; Q.no += dt; if (Q.fly && (Q.fly.t += dt) > .45) Q.fly = null; const seen = hands.filter(h => !h.lost); Q.at = seen[0] ? { x: seen[0].l[8].x, y: seen[0].l[8].y } : null;
    if (Q.phase === 'won') { const k = Math.floor((Q.t - .6) / FRAME); if (k !== Q.beat && k > 0 && k < right.length) this.chime(k * 2, .4); Q.beat = k; if (Q.t > .6 + right.length * FRAME + 1.4) { if (Q.k >= ROUNDS - 1) this.finish(); else this.storyDeal(); } return; }
    Q.idle += dt; if (Q.t < .4) return; const over = (h, b) => Math.abs(h.l[8].x - b.x) < b.s * .52 && Math.abs(h.l[8].y - b.y) < b.s * .52, spots = this.storySpots(); if (Q.lock >= 0 && !spots.some(b => b.i === Q.lock && seen.some(h => over(h, b)))) Q.lock = -1;
    for (const b of spots) { const on = Q.lock !== b.i && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.i]) Q.hold[b.i] = Math.max(0, Q.hold[b.i] - dt * 3); continue; } Q.hold[b.i] = this.touch ? 1 : (Q.hold[b.i] || 0) + dt / HOLD; if (Q.hold[b.i] < 1) continue; Q.hold = {}; Q.idle = 0; const v = Q.tiles[b.i];
      if (v !== right[Q.put.length]) { if (!this.touch) Q.lock = b.i; Q.wrong++; Q.no = 0; Q.bad = b.i; this.series = 0; this.say('miss', .6); return; }
      Q.fly = { v, x: b.x, y: b.y, s: b.s, i: Q.put.length, t: 0 }; Q.put.push(v); Q.no = 9; this.chime(Q.put.length * 2, .5); if (Q.put.length < right.length) return;
      const n = this.storyStars(); Object.assign(Q, { phase: 'won', t: 0, n }); Q.done[Q.k] = n; if (n === 3) { this.bestSeries = Math.max(this.bestSeries, ++this.series); this.confetti(); } this.gain(n, b.x, b.y); this.say('star'); return; }
  },
  storyHint() { const Q = this.story_; return Q.phase === 'plan' && (Q.wrong >= 2 || Q.idle > 15); },
  storyWord() { const Q = this.story_, w = T.storyWords; return Q.phase === 'won' ? w[Q.n === 3 ? 2 : 3] : Q.no < 2.4 ? w[4] : w[Q.put.length ? 1 : 0]; },

  // ---- çizim
  storyDraw(x) {
    const Q = this.story_; if (!Q || this.over) return; const { U, W, H } = this, P = this.storyPlace(), right = RULES[this.mode.id], t = this.clock, cam = !this.touch, won = Q.phase === 'won', opt = { spr: sticker };
    const txt = (s, X, Y, z, c, max, line = .22) => { x.font = `800 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > max) x.font = `800 ${z * max / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (line) { x.strokeStyle = INK; x.lineWidth = z * line; x.strokeText(s, X, Y); } x.fillStyle = c; x.fillText(s, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; if (!cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ff8f6b'); g.addColorStop(1, '#8a3fa8'); x.fillStyle = g; x.fillRect(0, 0, W, H); } this.handsBehind?.(x);
    if (won && Q.t > .6) {
      // Film: kareler büyük gösterilir, altında hikâyenin cümlesi.
      const F = P.film, k = clamp(Math.floor((Q.t - .6) / FRAME), 0, right.length - 1), pop = 1 + .05 * Math.max(0, 1 - ((Q.t - .6) - k * FRAME) * 5); drawTale(x, Q.id, right[k], F.x, F.y - P.line.z * .3, F.s * pop, { ...opt, edge: '#ffcb2e' }); txt(T.storyLines[TALES.indexOf(Q.id)], P.line.x, P.line.y, P.line.z, '#fff', P.line.w);
    } else {
      const s0 = P.slots[0], e = P.slots.at(-1); x.beginPath(); x.roundRect(s0.x - s0.s * .62, s0.y - s0.s * .6, e.x - s0.x + s0.s * 1.24, s0.s * 1.2, s0.s * .14); x.fillStyle = cam ? '#1c1430b0' : '#1c143099'; x.fill();
      P.slots.forEach((s, i) => { if (i < Q.put.length && Q.fly?.i !== i) { drawTale(x, Q.id, Q.put[i], s.x, s.y, s.s, { ...opt, edge: '#3ed35c' }); return; } const next = i === Q.put.length; x.beginPath(); x.roundRect(s.x - s.s * .46, s.y - s.s * .46, s.s * .92, s.s * .92, s.s * .1); x.fillStyle = '#ffffff22'; x.fill(); x.strokeStyle = next ? '#ffe14d' : '#ffffff80'; x.lineWidth = s.s * (next ? .045 + .015 * Math.sin(t * 6) : .025); x.setLineDash(next ? [] : [s.s * .08, s.s * .07]); x.stroke(); x.setLineDash([]); txt(String(i + 1), s.x, s.y + s.s * .03, s.s * .5, next ? '#ffe14d' : '#ffffffa0', s.s, 0); });
      for (const b of this.storySpots()) { const bad = Q.bad === b.i && Q.no < .5 ? Math.sin(Q.no * 45) * b.s * .04 : 0, glow = this.storyHint() && Q.tiles[b.i] === right[Q.put.length], held = Q.hold[b.i] || 0; drawTale(x, Q.id, Q.tiles[b.i], b.x + bad, b.y, b.s * (1 + held * .05 + (glow ? .03 * Math.sin(t * 7) : 0)), { ...opt, edge: Q.bad === b.i && Q.no < 1 ? '#ff5a6e' : glow ? '#ffe14d' : '#fff' }); if (held) { x.beginPath(); x.arc(b.x, b.y, b.s * .3, -TAU / 4, -TAU / 4 + TAU * held); for (const [c, w] of [[INK, .1], ['#ffcb2e', .06]]) { x.strokeStyle = c; x.lineWidth = b.s * w; x.stroke(); } } }
      if (P.bot) { const z = P.bot.s; x.drawImage(sticker(won ? 'robot-sevinc' : 'robot-dusun'), P.bot.x - z / 2, P.bot.y - z / 2 + Math.sin(t * 2.5) * z * .03, z, z); }
    }
    if (Q.fly) { const f = Q.fly, s = P.slots[f.i], k = clamp(f.t / .45, 0, 1), e = k * k * (3 - 2 * k); drawTale(x, Q.id, f.v, mix(f.x, s.x, e), mix(f.y, s.y, e), mix(f.s, s.s, e), { ...opt, edge: '#3ed35c' }); }
    if (cam && Q.at && !won) for (const [c, w] of [[INK, .014], ['#ffcb2e', .008]]) { x.beginPath(); x.arc(Q.at.x, Q.at.y, U * .03, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); }
    const o = P.dots; for (let i = 0; i < ROUNDS; i++) { const n = Q.done[i]; x.beginPath(); x.arc(o.x + (i - (ROUNDS - 1) / 2) * U * .055, o.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff70' : ['', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    txt(this.storyWord(), P.text.x, P.text.y, P.text.z, Q.no < 2.4 && !won ? '#ffd0d6' : '#fff', P.text.w); x.restore();
  },
});
