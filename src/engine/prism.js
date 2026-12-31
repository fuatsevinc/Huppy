// Işık ve ayna: aynalar çevrilir, fenerin ışığı yansıya yansıya kristallere ulaşır.
// Her ayna iki yöne bakar. Zor sürümdeki cam ayna ışığı ikiye böler: bir kısmı geçer, bir kısmı yansır.
// İki kişilik sürümde iki renk ışık vardır, her kristal kendi rengini ister; oyuncular birlikte çözer.
import { GAMES, Game, SPRITES, sticker } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = a => [...a].sort(() => Math.random() - .5);
export const HOLD = .55, COLS = 6, ROWS = 5, LIGHT = ['#ffd23f', '#4fd8ff'];
// Her satır bir harita: ayna sayısı, en az kaç çevirme gerektiği, kaya sayısı, bölen cam sayısı.
export const RULES = {
  kolay: { maps: [[2, 1, 0], [2, 1, 1], [3, 1, 2], [3, 2, 2], [4, 2, 2], [4, 2, 3], [5, 3, 3], [5, 3, 3]] },
  zor: { maps: [[4, 2, 2], [4, 2, 2, 1], [5, 2, 2, 1], [5, 3, 3, 1], [6, 3, 3, 1], [6, 3, 3, 1], [7, 3, 3, 1], [7, 4, 3, 1]] },
  iki: { lights: 2, maps: [[3, 1, 0], [4, 2, 1], [4, 2, 2], [5, 2, 2], [5, 3, 2], [6, 3, 3], [6, 3, 3], [7, 3, 3]] },
};
GAMES.push({ id: 'prism', icon: 'ayna', art: ['tas', 'robot-dusun', 'robot-sevinc'], behind: true, load: root => import('./prism3d.js').then(m => m.open(root)), modes: [{ id: 'kolay', stars: [10, 16, 22] }, { id: 'zor', stars: [9, 15, 21] }, { id: 'iki', stars: [10, 16, 22] }] });
SPRITES.push('ayna');

// Yönler: 0 yukarı, 1 sağ, 2 aşağı, 3 sol. Ayna 0 iken "/", 1 iken "\" durur.
export const bounce = (d, way) => way ? 3 - d : d ^ 1;
const key = (x, y) => x + ',' + y, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
// Işığı izler. segs çizilecek parçalar, lit yanan kristaller, used ışığın değdiği aynalar, ends boşlukta biten ışınların son kareleri.
export function trace(level, ways) {
  const at = new Map(); level.mirrors.forEach((m, i) => at.set(key(m.x, m.y), { m, i })); level.rocks.forEach(r => at.set(key(r.x, r.y), { rock: true })); level.gems.forEach((g, i) => at.set(key(g.x, g.y), { gem: g, i }));
  const segs = [], lit = new Set(), used = new Set(), ends = [], seen = new Set(), rays = level.lamps.map((l, c) => ({ x: l.x, y: l.y, d: l.d, c, path: [] }));
  while (rays.length) {
    const r = rays.pop(), from = { x: r.x, y: r.y }, path = [...r.path]; let { x, y } = r;
    for (;;) {
      x += DX[r.d]; y += DY[r.d]; if (x < 0 || y < 0 || x >= COLS || y >= ROWS) { segs.push({ from, to: { x: x - DX[r.d] * .5, y: y - DY[r.d] * .5 }, c: r.c }); ends.push({ c: r.c, path }); break; }
      const o = at.get(key(x, y)); if (!o) { path.push({ x, y }); continue; } segs.push({ from, to: o.rock ? { x: x - DX[r.d] * .4, y: y - DY[r.d] * .4 } : { x, y }, c: r.c }); if (o.rock) { ends.push({ c: r.c, path }); break; } if (o.gem) { if (o.gem.c === r.c) lit.add(o.i); break; }
      used.add(o.i); const k = [x, y, r.d, r.c].join(); if (seen.has(k)) break; seen.add(k); rays.push({ x, y, d: bounce(r.d, ways[o.i]), c: r.c, path: [] }); if (o.m.glass) rays.push({ x, y, d: r.d, c: r.c, path: [] }); break;
    }
  }
  return { segs, lit, used, ends };
}
export const solved = (level, ways) => trace(level, ways).lit.size === level.gems.length;
const bits = (n, count) => Array.from({ length: count }, (_, i) => n >> i & 1), apart = (a, b) => a.reduce((n, v, i) => n + (v !== b[i] ? 1 : 0), 0);
// Bütün çözümler. En çok yedi ayna olduğu için hepsi denenir.
export function answers(level) { const n = level.mirrors.length, out = []; for (let i = 0; i < 1 << n; i++) { const w = bits(i, n); if (solved(level, w)) out.push(w); } return out; }
// Şu anki duruşa en yakın çözüm.
export const nearest = (list, ways) => list.reduce((b, w) => !b || apart(w, ways) < apart(b, ways) ? w : b, null);
export function newLevel([count, par, rocks, glass = 0], lights = 1) {
  for (;;) {
    const cells = mix(Array.from({ length: COLS * ROWS }, (_, i) => ({ x: i % COLS, y: i / COLS | 0 }))), take = n => cells.splice(0, n), lamps = [{ x: -1, y: Math.random() * ROWS | 0, d: 1 }]; if (lights > 1) lamps.push({ x: COLS, y: Math.random() * ROWS | 0, d: 3 });
    const level = { lamps, mirrors: take(count).map((m, i) => ({ ...m, glass: i < glass })), rocks: take(rocks), gems: [] }, goal = bits(Math.random() * (1 << count) | 0, count), T = trace(level, goal), ends = T.ends.filter(e => e.path.length); if (ends.length !== T.ends.length || ends.length < glass + lights || T.used.size < Math.min(count, par + 1)) continue; if (glass && !T.used.has(0)) continue;
    // Kristaller bu çözümde ışınların bittiği yerlere konur.
    const gems = ends.slice(0, glass + lights).map(e => ({ ...e.path.at(-1), c: e.c })); if (new Set(gems.map(g => key(g.x, g.y))).size < gems.length || lights > 1 && new Set(gems.map(g => g.c)).size < 2) continue; level.gems = gems; if (!solved(level, goal)) continue;
    const list = answers(level); if (list.length > 1 << count - 2) continue; const starts = Array.from({ length: 1 << count }, (_, i) => bits(i, count)).filter(w => apart(nearest(list, w), w) === par); if (!starts.length) continue; level.start = starts[Math.random() * starts.length | 0]; level.par = par; level.answers = list; return level;
  }
}

Object.assign(Game.prototype, {
  prismPlace() {
    const { U, W, H } = this, tall = H > W, slim = H > W * 1.5, area = tall ? { x: W * .01, y: U * (slim ? .5 : .43), w: W * .98, h: H - U * (slim ? .82 : .7) } : { x: W * .01, y: H * .17, w: W * .74, h: H * .7 }, s = Math.min(area.w / (COLS + 1.9), area.h / (ROWS + .2)), x = area.x + (area.w - s * COLS) / 2, y = area.y + (area.h - s * ROWS) / 2;
    return { s, x, y, stars: tall ? { x: W / 2, y: U * (slim ? .42 : .36), r: U * .035 } : { x: W * .875, y: H * .33, r: Math.min(H * .045, W * .028) }, robot: tall ? null : { x: W * .875, y: H * .6, z: Math.min(H * .34, W * .22) } };
  },
  prismAt(p) { const { s, x, y } = this.prismPlace(); return { x: x + (p.x + .5) * s, y: y + (p.y + .5) * s, r: s * .5 }; },
  prismSpots() { const Q = this.prism_; return Q?.phase === 'plan' ? Q.level.mirrors.map((m, i) => ({ id: i, ...this.prismAt(m) })) : []; },
  prismDeal() { const o = this.prism_, R = RULES[this.mode.id], round = (o?.round ?? -1) + 1, level = newLevel(R.maps[round], R.lights); this.prism_ = { round, level, ways: [...level.start], look: [...level.start], flips: 0, phase: 'plan', t: 0, idle: 0, hold: {}, lock: null, lit: 0, over: false }; },
  prismStars() { const Q = this.prism_, more = Q.flips - Q.level.par; return more <= 0 ? 3 : more <= 2 ? 2 : 1; },
  prism(dt, hands) {
    this.stars = this.mode.stars; if (!this.prism_) this.prismDeal(); const Q = this.prism_; Q.t += dt; Q.look = Q.look.map((v, i) => v + clamp(Q.ways[i] - v, -dt * 5, dt * 5));
    if (Q.phase === 'won') { if (Q.t > 1.8) { if (Q.round >= RULES[this.mode.id].maps.length - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else this.prismDeal(); } return; }
    if (Q.phase === 'done') { if (Q.t > .35) this.prismWon(); return; }
    Q.idle += dt; const list = this.prismSpots(), seen = hands.filter(h => !h.lost), over = (h, b) => Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y) < b.r * (this.touch ? 1 : .85); if (Q.lock && !seen.some(h => over(h, Q.lock))) Q.lock = null;
    for (const b of list) { const on = Q.lock?.id !== b.id && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.id]) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; } Q.hold[b.id] = this.touch ? 1 : (Q.hold[b.id] || 0) + dt / HOLD; if (Q.hold[b.id] >= 1) { Q.hold = {}; if (!this.touch) Q.lock = b; this.prismFlip(b.id); return; } }
  },
  prismFlip(i) {
    const Q = this.prism_; Q.ways[i] = 1 - Q.ways[i]; Q.flips++; const n = trace(Q.level, Q.ways).lit.size; if (n > Q.lit) this.chime(7 + n * 2, .5); else this.say('tick', .6); Q.lit = n; if (n === Q.level.gems.length) { Q.phase = 'done'; Q.t = 0; }
  },
  prismWon() { const Q = this.prism_, n = this.prismStars(), g = Q.level.gems, c = this.prismAt(g[0]); Q.phase = 'won'; Q.t = 0; this.gain(n, c.x, c.y - c.r); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); else this.series = 0; this.say('star'); for (const o of g) { const p = this.prismAt(o); this.burst(p.x, p.y, LIGHT[o.c], 18, 1); } },
  // İpucu: çok çevrildiyse ya da uzun süre geçtiyse en yakın çözümde farklı duran bir ayna parlar.
  prismHint() { const Q = this.prism_; if (Q.phase !== 'plan' || Q.flips < Q.level.par + 4 && Q.idle < 30) return -1; const w = nearest(Q.level.answers, Q.ways); return w.findIndex((v, i) => v !== Q.ways[i]); },

  // ---- çizim
  prismDraw(x) {
    const Q = this.prism_; if (!Q || this.over) return; const { U, W, H } = this, P = this.prismPlace(), { s } = P, L = Q.level, t = this.clock, cam = !this.touch, won = Q.phase === 'won', S = this.view?.scene?.prism ? this.view.scene : null, hint = this.prismHint();
    x.save(); x.lineCap = x.lineJoin = 'round'; if (!this.view?.fon && !(S && !cam)) { x.globalAlpha = cam ? .5 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#241a55'); g.addColorStop(1, '#0f0b2c'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    this.handsBehind?.(x);   // kamerada gerçek el, aynaların ve ışığın arkasında
    if (S) { const now = performance.now(), art = S.render({ Q, P, W, H, t, hint, cam, dt: Math.min(.1, (now - (this.prismLast || now)) / 1000) }); this.prismLast = now; x.drawImage(art, 0, 0, W, H); } else this.prismFlat(x, Q, P, hint);
    for (const i in Q.hold) { const h = Q.hold[i]; if (h < .03) continue; const c = S ? S.see(L.mirrors[i], .3) : this.prismAt(L.mirrors[i]); for (const [col, w] of [[INK, .12], ['#ffcb2e', .07]]) { x.beginPath(); x.arc(c.x, c.y, s * .46, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = col; x.lineWidth = s * w; x.stroke(); } }
    const n = this.prismStars(); for (let i = 0; i < 3; i++) star(x, P.stars.x + (i - 1) * P.stars.r * 2.5, P.stars.y, P.stars.r * (won && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffcb2e' : '#ffffff30'); if (P.robot && !S) { const { z } = P.robot; x.drawImage(sticker(won ? 'robot-sevinc' : 'robot-dusun'), P.robot.x - z / 2, P.robot.y - z / 2 + Math.sin(t * 2) * z * .02, z, z); }
    x.restore();
  },
  // Üç boyut açılmazsa kullanılan düz çizim.
  prismFlat(x, Q, P, hint) {
    const { U } = this, { s } = P, L = Q.level, t = this.clock, cam = !this.touch, won = Q.phase === 'won', pic = (k, X, Y, z) => x.drawImage(sticker(k), X - z / 2, Y - z / 2, z, z);
    x.globalAlpha = cam ? .55 : 1; x.beginPath(); x.roundRect(P.x - s * .08, P.y - s * .08, s * (COLS + .16), s * (ROWS + .16), s * .18); x.fillStyle = '#17103d'; x.fill(); x.strokeStyle = '#5a48a8'; x.lineWidth = U * .006; x.stroke(); for (let i = 0; i < COLS * ROWS; i++) { const c = this.prismAt({ x: i % COLS, y: i / COLS | 0 }); x.beginPath(); x.roundRect(c.x - s * .46, c.y - s * .46, s * .92, s * .92, s * .12); x.fillStyle = (i + (i / COLS | 0)) % 2 ? '#2d2266' : '#352a75'; x.fill(); } x.globalAlpha = 1;
    // Işık: geniş ve soluk bir parıltı, üstünde renkli çizgi, ortasında akan beyaz çekirdek.
    const T = trace(L, Q.ways), pt = p => ({ x: P.x + (p.x + .5) * s, y: P.y + (p.y + .5) * s }); for (const [w, a, core] of [[.34, .16], [.2, .3], [.1, 1], [.035, 1, true]]) for (const o of T.segs) { const a0 = pt(o.from), b = pt(o.to); x.globalAlpha = a; x.strokeStyle = core ? '#ffffff' : LIGHT[o.c]; x.lineWidth = s * w * (won ? 1.25 : 1); if (core) { x.setLineDash([s * .22, s * .16]); x.lineDashOffset = -t * s * 1.6; } x.beginPath(); x.moveTo(a0.x, a0.y); x.lineTo(b.x, b.y); x.stroke(); x.setLineDash([]); } x.globalAlpha = 1;
    for (const r of L.rocks) { const c = this.prismAt(r); pic('tas', c.x, c.y, s * .92); }
    L.lamps.forEach((l, i) => { const c = pt(l); lamp(x, c.x, c.y, s, l.d === 1 ? 1 : -1, LIGHT[i]); });
    L.gems.forEach((o, i) => { const c = this.prismAt(o), on = T.lit.has(i), z = s * (on ? .4 + .02 * Math.sin(t * 6) : .34); if (on) { const q = x.createRadialGradient(c.x, c.y, 0, c.x, c.y, s * .85); q.addColorStop(0, LIGHT[o.c] + 'c0'); q.addColorStop(1, LIGHT[o.c] + '00'); x.fillStyle = q; x.fillRect(c.x - s, c.y - s, s * 2, s * 2); } gem(x, c.x, c.y - (won ? Math.abs(Math.sin(Q.t * 7)) * s * .15 : 0), z, LIGHT[o.c], on); });
    L.mirrors.forEach((m, i) => {
      const c = this.prismAt(m), a = (Q.look[i] ? Q.look[i] : 0) * TAU / 4, hot = i === hint; x.beginPath(); x.arc(c.x, c.y, s * .43, 0, TAU); x.fillStyle = hot ? `rgba(255,225,77,${.3 + .2 * Math.sin(t * 6)})` : '#ffffff1c'; x.fill(); x.strokeStyle = hot ? '#ffe14d' : m.glass ? '#ff9ce6' : '#b9a9ff'; x.lineWidth = s * (hot ? .06 : .035); x.stroke();
      x.save(); x.translate(c.x, c.y); x.rotate(-TAU / 8 + a); for (const [w, col, k] of [[.2, INK, .37], [.13, m.glass ? '#ff9ce6' : '#c9d6ee', .37], [.055, m.glass ? '#ffe6fa' : '#ffffff', .33]]) { x.strokeStyle = col; x.lineWidth = s * w; if (m.glass && w < .1) x.setLineDash([s * .07, s * .12]); x.beginPath(); x.moveTo(-s * k, 0); x.lineTo(s * k, 0); x.stroke(); x.setLineDash([]); } x.restore();
    });
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  prismFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
// Fener: d ışığın gittiği yön, 1 sağa, -1 sola.
function lamp(x, X, Y, s, d, c) { x.save(); x.translate(X, Y); x.scale(d, 1); x.strokeStyle = INK; x.lineWidth = s * .05; x.fillStyle = '#ff5a4f'; x.beginPath(); x.roundRect(-s * .42, -s * .15, s * .5, s * .3, s * .07); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(s * .06, -s * .15); x.lineTo(s * .3, -s * .29); x.lineTo(s * .3, s * .29); x.lineTo(s * .06, s * .15); x.closePath(); x.fill(); x.stroke(); x.fillStyle = c; x.beginPath(); x.ellipse(s * .3, 0, s * .09, s * .29, 0, 0, TAU); x.fill(); x.stroke(); x.restore(); }
export function gem(x, X, Y, r, c, on = true) {
  x.save(); x.translate(X, Y); x.lineJoin = 'round'; const p = [[-.55, -.75], [.55, -.75], [1, -.2], [0, 1], [-1, -.2]].map(([a, b]) => [a * r, b * r]), base = x.globalAlpha; x.beginPath(); p.forEach(q => x.lineTo(...q)); x.closePath(); x.fillStyle = '#2b2158'; x.fill(); x.globalAlpha = base * (on ? 1 : .5); x.fillStyle = c; x.fill(); x.globalAlpha = base * (on ? .65 : .25); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-r * .55, -r * .75); x.lineTo(0, -r * .2); x.lineTo(-r, -r * .2); x.closePath(); x.fill(); x.beginPath(); x.moveTo(r * .55, -r * .75); x.lineTo(0, -r * .2); x.lineTo(-r * .55, -r * .75); x.closePath(); x.globalAlpha *= .6; x.fill(); x.globalAlpha = base; x.strokeStyle = on ? '#fff' : c; x.lineWidth = r * .12; x.beginPath(); p.forEach(q => x.lineTo(...q)); x.closePath(); x.stroke(); x.lineWidth = r * .07; x.beginPath(); x.moveTo(-r, -r * .2); x.lineTo(r, -r * .2); x.moveTo(-r * .55, -r * .75); x.lineTo(0, -r * .2); x.lineTo(r * .55, -r * .75); x.moveTo(0, -r * .2); x.lineTo(0, r); x.stroke(); x.restore();
}
