// Balonu koru: maskot bir balona asılı göğe yükselir, durmaz ve kaçmaz. Oyuncu parlak bir kalkanı parmağıyla ya da eliyle gezdirir, balona gelecek her şeyi yana iter.
// Klasik: üç can, balon patlayınca biri gider, giderek hızlanır. Süreli: 90 saniyede en çok puan, patlayan balon yalnızca zaman yer. Sakin: balon patlamaz, değen şey sekip gider.
// Dünya: x sağa, y yukarı, birim metre; Q.y balonun ortasıdır. Cisimler dairelerden kurulur (OBJ), çarpışma daire dairedir. Görüntü escort3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const WIDE = 9, BALL = .82, HANG = 2.05, MAN = .42, SHIELD = .72, STEP = 1 / 120, QUICK = 26;   // BALL: balonun yarıçapı. HANG: robotun gövdesi balonun ne kadar altında, MAN: yarıçapı. QUICK: kalkanın en yüksek hızı
// up: yükselme hızı (ilk, metre başına artış, en çok).
export const RULES = { klasik: { up: [2.4, .006, 7.5] }, sure: { up: [3.0, .005, 4.6], free: true }, sakin: { up: [1.8, .001, 2.3], free: true, calm: true } };
// Cisimler: daireler [x, y, r]; m ağırlık, i dönme ağırlığı.
const rowOf = (n, step, r) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * step, 0, r]);
export const OBJ = {
  top: { c: [[0, 0, .46]], m: 1, i: .12 }, kup: { c: [[-.24, -.24, .24], [.24, -.24, .24], [-.24, .24, .24], [.24, .24, .24], [0, 0, .36]], m: 1.1, i: .2 },
  tahta: { c: rowOf(9, .36, .20), m: 1.6, i: 1.7 }, carpi: { c: [...rowOf(9, .42, .22), ...rowOf(9, .42, .22).filter(q => q[0]).map(([x, , r]) => [0, x, r])], m: 2.4, i: 3.4 }, simit: { c: Array.from({ length: 10 }, (_, k) => [.72 * Math.cos(k / 10 * TAU), .72 * Math.sin(k / 10 * TAU), .23]), m: 1.4, i: .8 },
};
for (const o of Object.values(OBJ)) o.R = Math.max(...o.c.map(([x, y, r]) => Math.hypot(x, y) + r));
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'escort', icon: 'balonlu-robot', lives: 3, plain: true, ownEnd: true, load: root => import('./escort3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [40, 100, 200] }, { id: 'sure', how: 'escortRush', def: { lives: 0, time: 90 }, stars: [60, 100, 130] }, { id: 'sakin', how: 'escortCalm', def: { lives: 0, time: 90, calm: true }, stars: [30, 55, 75] }] });
SPRITES.push('balonlu-robot', 'pil');
// Kümeler: (r) => { h: boyu, list: [tür, x, y, açı, vx, vy, dönüş] }. r(i) 0 ile 1 arası sayı verir. hard: yalnızca ilerideki kümeler.
export const SETS = {
  sira: { f: () => ({ h: 1.5, list: rowOf(7, 1.05, 0).map(([x]) => ['top', x, .5]) }) },
  duvar: { f: r => ({ h: 2.4, list: [0, 1].flatMap(j => rowOf(7, 1.02, 0).map(([x]) => ['kup', x + (j ? .3 : 0) * (r(1) < .5 ? 1 : -1), .5 + j * 1.02])) }) },
  piramit: { f: () => ({ h: 4.4, list: [4, 3, 2, 1].flatMap((n, j) => rowOf(n, 1.04, 0).map(([x]) => ['kup', x, .5 + (3 - j) * 1.03])) }) },
  halka: { f: r => ({ h: 5, list: Array.from({ length: 10 }, (_, i) => ['top', 1.75 * Math.cos(i / 10 * TAU) + (r(1) - .5) * 2, 2.4 + 1.75 * Math.sin(i / 10 * TAU)]) }) },
  makas: { f: r => ({ h: 3.4, list: [['tahta', -1.75, 1.5, .5, 0, 0, .3], ['tahta', 1.75, 1.5, -.5, 0, 0, -.3], ['top', 0, 2.9 + r(1) * .3]] }) },
  firildak: { f: r => ({ h: 4.4, list: [['carpi', (r(1) - .5) * 1.6, 2.1, r(2) * 3, 0, 0, r(3) < .5 ? 1.3 : -1.3]] }) },
  simitler: { f: r => ({ h: 4, list: [['simit', -2.1, 1.2], ['simit', .1, 2.4 + r(1) * .6], ['simit', 2.2, 1.2]] }) },
  yagmur: { hard: 1, f: r => ({ h: 7, list: Array.from({ length: 8 }, (_, i) => ['top', (r(i) - .5) * 5.4, 1 + i * .95, 0, 0, -1.1 - r(i + 20) * .7]) }) },
  gecit: { hard: 1, f: r => ({ h: 4, list: [0, 1].flatMap(j => [0, 1, 2].map(i => ['kup', (j ? 1 : -1) * (4.6 + i * 1.7), .8 + j * 2.1, 0, (j ? -1 : 1) * (1.0 + r(1) * .3), 0, 0])) }) },
  cift: { hard: 1, f: r => ({ h: 7.4, list: [['carpi', -1.7, 1.9, 0, 0, 0, 1.2], ['carpi', 1.5, 5.2, r(2), 0, 0, -1.2]] }) },
  kafes: { hard: 1, f: () => ({ h: 4.6, list: [['tahta', -1.7, .5], ['tahta', 1.7, .5], ['tahta', -1.7, 3.9], ['tahta', 1.7, 3.9], ...[-3.1, 0, 3.1].map(x => ['simit', x, 2.2])] }) },
};
const body = (no, [k, x, y, a = 0, vx = 0, vy = 0, w = 0], base, tone) => ({ no, k, x, y: base + y, a, vx, vy, w, tone, hit: false });
export const parts = b => { const c = Math.cos(b.a), s = Math.sin(b.a); return OBJ[b.k].c.map(([x, y, r]) => [b.x + x * c - y * s, b.y + x * s + y * c, r]); };

Object.assign(Game.prototype, {
  escortRules() { return RULES[this.mode?.id] || RULES.klasik; },
  escortStart() { const Q = { seed: Math.floor(Math.random() * 900), t: 0, y: 0, x: 0, base: 0, pop: 0, inv: 0, up: 0, sx: 0, sy: 2.6, vx: 0, vy: 0, bodies: [], cells: [], sets: [], made: 0, till: 11, no: 0, passed: 0, level: 0, last: '', flash: 0, bump: 0, fell: 0, sore: false }; this.escortGrow(Q); return Q; },
  // Sıradaki küme: aynı küme art arda gelmez, zorlar altıncıdan sonra başlar.
  escortGrow(Q) {
    const R = this.escortRules(); while (Q.till < Q.y + 26) { const n = Q.made++, r = i => hash(Q.seed + n * 13.7 + i * 3.1), pool = Object.keys(SETS).filter(k => k !== Q.last && (!SETS[k].hard || (n > 5 && !R.calm))), k = n ? pool[Math.floor(r(40) * pool.length)] : 'sira', S = SETS[k].f(r); Q.last = k; S.list.forEach((l, i) => Q.bodies.push(body(Q.no++, l, Q.till, Math.floor(r(50 + (k === 'duvar' || k === 'piramit' ? i : i % 3)) * 6))));
      Q.sets.push({ k, y: Q.till + S.h }); const rest = Math.max(4.2, 6 - n * .06), at = Q.till + S.h + rest * .5; if (n % 2 === 0) for (let i = 0; i < 3; i++) Q.cells.push({ x: (r(60) - .5) * 5 + (i - 1) * .95, y: at + (i === 1 ? .3 : 0) }); Q.till += S.h + rest; }
    const low = Q.y - 14; Q.bodies = Q.bodies.filter(b => b.y > low && Math.abs(b.x) < 16); Q.cells = Q.cells.filter(c => !c.got && c.y > low);
  },
  // Kalkanın gideceği yer: kamerada elin ortası, kamerasız parmağın biraz üstü (touch.js escortPad yazar).
  escortAim(Q, hands, dt) {
    const P = this.escortPlace(), at = (x, y) => ({ x: P.cx + (x - P.x) / P.s, y: P.cy - (y - P.base) / P.s }); if (this.touch) { const p = this.escortPad; if (p?.x != null) { const q = at(p.x, p.y); return { x: q.x, y: q.y + .75 }; } const k = p?.dir; return k ? { x: Q.sx + k[0] * 9 * dt, y: Q.sy + k[1] * 9 * dt } : null; }
    const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; return h ? at(h.c.x, h.c.y) : null;
  },
  escort(dt, hands) {
    const Q = this.escort_ ||= this.escortStart(), R = this.escortRules(); this.stars = this.mode?.stars; Q.flash = Math.max(0, Q.flash - dt * 3); Q.bump = Math.max(0, Q.bump - dt * 2.5); if (this.ending > 0) return; Q.t += dt; Q.inv = Math.max(0, Q.inv - dt);
    const [a, b, top] = R.up; Q.up = Q.pop > 0 ? 0 : Math.min(top, a + b * Q.y); if (Q.pop > 0) { Q.pop -= dt; if (Q.pop <= 0) { Q.inv = 1.8; } }
    const aim = this.escortAim(Q, hands, dt), P = this.escortPlace(), wide = this.W / P.s / 2 - .3, lo = Q.y - (this.H - P.base) / P.s + .4, hi = Q.y + P.base / P.s - .4; let x = Q.sx, y = Q.sy; if (aim) { x = clamp(aim.x, -wide, wide); y = clamp(aim.y, lo, hi); } const d = Math.hypot(x - Q.sx, y - Q.sy), k = Math.min(1, QUICK * dt / Math.max(d, 1e-6)); Q.vx = (x - Q.sx) * k / dt; Q.vy = (y - Q.sy) * k / dt + Q.up;
    for (let left = Math.min(dt, .05), n = Math.ceil(left / STEP), h = left / n; n > 0; n--) this.escortStep(Q, R, h); this.escortGrow(Q);
    for (const c of Q.cells) if (!c.got && (Math.hypot(c.x - Q.sx, c.y - Q.sy) < SHIELD + .4 || Math.hypot(c.x - Q.x, c.y - Q.y) < BALL + .35)) { c.got = true; const p = this.escortPoint(c.x, c.y); this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 7, .5); this.say('catch'); }
    // Kazasız geçilen küme 3 puan verir.
    while (Q.sets.length && Q.sets[0].y < Q.y - HANG - .6) { Q.sets.shift(); Q.passed++; if (Q.sore) Q.sore = false; else { const p = this.escortPoint(Q.x, Q.y + 1.4); this.gain(3, p.x, p.y); this.say('star', .8); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); } if (Q.passed % 8 === 0) { Q.level++; this.banner = { t: `${Math.round(Q.y)} m`, at: this.clock }; this.say('level'); } }
  },
  escortStep(Q, R, h) {
    Q.y += Q.up * h; Q.x = .28 * Math.sin(Q.t * .9); Q.sx += Q.vx * h; Q.sy += Q.vy * h; const live = Q.bodies.filter(b => b.y < Q.y + 15 && b.y > Q.y - 9), drag = Math.exp(-h * .35);
    for (const b of live) { b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h; if (b.hit) { b.vx *= drag; b.vy = (b.vy + .5 * h * -1) * drag; b.w *= drag; } b.p = parts(b); }
    // Kalkan ağırdır: iter ama itilmez.
    for (const b of live) if (Math.hypot(b.x - Q.sx, b.y - Q.sy) < OBJ[b.k].R + SHIELD) for (const c of b.p) { const dx = c[0] - Q.sx, dy = c[1] - Q.sy, d = Math.hypot(dx, dy) || 1e-6, o = c[2] + SHIELD - d; if (o <= 0) continue; const nx = dx / d, ny = dy / d; b.x += nx * o; b.y += ny * o; for (const q of b.p) { q[0] += nx * o; q[1] += ny * o; } const f = this.escortPush(b, c, nx, ny, Q.vx, Q.vy - Q.up * .4, .35); if (f > 1.2) { if (Q.t - (Q.rang ?? -1) > .09) { Q.rang = Q.t; this.say('bounce', clamp(f * .09, .25, .8)); } Q.flash = 1; } b.hit = true; }
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const a = live[i], b = live[j], r = OBJ[a.k].R + OBJ[b.k].R; if (Math.abs(a.x - b.x) > r || Math.abs(a.y - b.y) > r || (!a.hit && !b.hit && !a.vx && !b.vx && !a.vy && !b.vy && !a.w && !b.w)) continue; for (const p of a.p) for (const q of b.p) this.escortTouch(a, b, p, q); }
    if (Q.inv > 0 || Q.pop > 0) return;
    for (const b of live) for (const [cx, cy, cr] of b.p) for (const [y, r] of [[Q.y, BALL * .92], [Q.y - HANG, MAN]]) { const dx = cx - Q.x, dy = cy - y; if (dx * dx + dy * dy < (r + cr) ** 2) { this.escortHurt(Q, R, b, dx, dy); return; } }
  },
  // Bir noktaya, verilen hızla gelen ağır bir şeyin çarpması. Çarpma hızı döner.
  escortPush(b, c, nx, ny, vx, vy, e) { const O = OBJ[b.k], rx = c[0] - nx * c[2] - b.x, ry = c[1] - ny * c[2] - b.y, v = (b.vx - b.w * ry - vx) * nx + (b.vy + b.w * rx - vy) * ny; if (v >= 0) return 0; const t = rx * ny - ry * nx, j = -(1 + e) * v / (1 / O.m + t * t / O.i); b.vx += j * nx / O.m; b.vy += j * ny / O.m; b.w = clamp(b.w + t * j / O.i, -9, 9); return -v; },
  escortTouch(a, b, p, q) {
    const dx = q[0] - p[0], dy = q[1] - p[1], r = p[2] + q[2], d2 = dx * dx + dy * dy; if (d2 >= r * r) return; const d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d, A = OBJ[a.k], B = OBJ[b.k], o = (r - d) * .5, s = A.m + B.m, ka = o * B.m / s, kb = o * A.m / s; a.x -= nx * ka; a.y -= ny * ka; b.x += nx * kb; b.y += ny * kb;
    const ax = p[0] + nx * p[2] - a.x, ay = p[1] + ny * p[2] - a.y, bx = q[0] - nx * q[2] - b.x, by = q[1] - ny * q[2] - b.y, v = (b.vx - b.w * by - a.vx + a.w * ay) * nx + (b.vy + b.w * bx - a.vy - a.w * ax) * ny; if (v >= 0) return; const ta = ax * ny - ay * nx, tb = bx * ny - by * nx, j = -1.3 * v / (1 / A.m + 1 / B.m + ta * ta / A.i + tb * tb / B.i);
    a.vx -= j * nx / A.m; a.vy -= j * ny / A.m; a.w = clamp(a.w - ta * j / A.i, -9, 9); b.vx += j * nx / B.m; b.vy += j * ny / B.m; b.w = clamp(b.w + tb * j / B.i, -9, 9); a.hit = b.hit = true;
  },
  escortHurt(Q, R, b, dx, dy) {
    Q.sore = true; const p = this.escortPoint(Q.x, Q.y); if (R.calm) { const d = Math.hypot(dx, dy) || 1, s = Math.sign(dx) || 1; b.hit = true; b.vx = s * 3.4; b.vy = Q.up + 1.6 * dy / d; b.w += s * 2; Q.bump = 1; Q.inv = .35; this.series = 0; this.say('boom', .3); return; }
    Q.pop = 1.3; Q.fell++; Q.inv = 0; this.series = 0; this.shake = .28; this.burst(p.x, p.y, '#ff5a6a', 30); this.say('pop'); this.say('miss', .8); if (!R.free) this.lose(1);
    // Yeni balon şişerken çevre açılır.
    for (const o of Q.bodies) { const ex = o.x - Q.x, ey = o.y - Q.y + .8, d = Math.hypot(ex, ey) || 1; if (d < 5.5) { o.hit = true; o.vx = ex / d * 6 + (Math.sign(ex) || 1) * 2; o.vy = ey / d * 4; } }
  },

  // ---- çizim: kamera balonla birlikte yükselir
  escortPlace() { const { W, H } = this, s = Math.min(W / WIDE, H / 11.5), Q = this.escort_; return { s, x: W / 2, base: H * (H > W ? .66 : .64), cx: 0, cy: Q?.y ?? 0 }; },
  escortPoint(x, y) { const P = this.escortPlace(); return { x: P.x + (x - P.cx) * P.s, y: P.base - (y - P.cy) * P.s }; },
  escortDraw(x, dt = .016) {
    const Q = this.escort_ ||= this.escortStart(), { W, H } = this, art = this.view?.scene?.render?.({ Q, V: this.escortPlace(), W, H, t: this.clock, dt, end: this.ending > 0, calm: !!this.escortRules().calm }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.escortFlat(x, Q); x.restore();
  },
  escortFlat(x, Q) {
    const { W, H } = this, s = this.escortPlace().s, at = (a, b) => this.escortPoint(a, b), g = x.createLinearGradient(0, 0, 0, H), k = Math.min(1, Q.y / 400); g.addColorStop(0, k > .5 ? '#2b3f86' : '#3f8fe0'); g.addColorStop(1, '#cdeeff'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 8; i++) { const y = ((hash(i) * 30 + Q.y * .4) % 14 + 14) % 14 * s; x.beginPath(); x.ellipse(hash(i + 9) * W, y, s * 1.6, s * .5, 0, 0, TAU); x.fill(); }
    x.lineWidth = s * .06; x.strokeStyle = INK; for (const b of Q.bodies) { const p = at(b.x, b.y); if (p.y < -s * 3 || p.y > H + s * 3) continue; x.save(); x.translate(p.x, p.y); x.rotate(-b.a); x.fillStyle = ['#ff5a5f', '#ffb52e', '#3ec28f', '#4a8dff', '#a86bff', '#ff7fc0'][b.tone]; x.beginPath(); if (b.k === 'kup') x.roundRect(-.48 * s, -.48 * s, .96 * s, .96 * s, .1 * s); else if (b.k === 'tahta') x.roundRect(-1.64 * s, -.2 * s, 3.28 * s, .4 * s, .2 * s); else if (b.k === 'carpi') { x.roundRect(-1.9 * s, -.22 * s, 3.8 * s, .44 * s, .2 * s); x.roundRect(-.22 * s, -1.9 * s, .44 * s, 3.8 * s, .2 * s); } else if (b.k === 'simit') { x.arc(0, 0, .95 * s, 0, TAU); x.arc(0, 0, .49 * s, 0, TAU, true); } else x.arc(0, 0, .46 * s, 0, TAU); x.fill(); x.stroke(); x.restore(); }
    for (const c of Q.cells) if (!c.got) { const p = at(c.x, c.y), k = s * .8; if (hasSprite('pil')) x.drawImage(sprite('pil'), p.x - k / 2, p.y - k / 2, k, k); }
    const p = at(Q.x, Q.y), r = BALL * s * (Q.pop > 0 ? clamp(1 - Q.pop / 1.1, .05, 1) : 1); if (!(Q.inv > 0 && Q.t * 12 % 2 < .7)) { x.beginPath(); x.moveTo(p.x, p.y + r); x.lineTo(p.x, p.y + HANG * s - s * .3); x.stroke(); x.fillStyle = '#ff4d6d'; x.beginPath(); x.ellipse(p.x, p.y, r * .94, r, 0, 0, TAU); x.fill(); x.stroke(); } if (hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), p.x - s * .75, p.y + (HANG - .75) * s, s * 1.5, s * 1.5);
    const q = at(Q.sx, Q.sy); x.fillStyle = 'rgba(90,240,255,.35)'; x.strokeStyle = '#21d4e6'; x.lineWidth = s * .12; x.beginPath(); x.arc(q.x, q.y, SHIELD * s, 0, TAU); x.fill(); x.stroke();
  },
});
// Yapay oyuncu (denemeler için): balona en yakın gelecek cismin balon tarafına geçer ve onu dışarı iter.
export function guard(Q) {
  let best = null; for (const b of Q.bodies) { if (b.y < Q.y - HANG - 1 || b.y > Q.y + 8) continue; for (const [x, y, r] of parts(b)) { const u = clamp((y - Q.y) / Math.max(.5, Q.up - b.vy), 0, 3), X = x + b.vx * u - Q.x; if (Math.abs(X) > BALL + r + .45) continue; const d = Math.hypot(x - Q.x, y - Q.y); if (!best || d < best.d) best = { d, x, y, r, X }; } }
  if (!best) { const c = Q.cells.find(c => !c.got && Math.abs(c.y - Q.y - 2) < 3.4); return c ? { x: c.x, y: c.y } : { x: Q.x, y: Q.y + 1.9 }; } const s = Math.sign(best.X) || 1, close = Math.hypot(best.x - Q.sx, best.y - Q.sy) < best.r + SHIELD + .5; return close ? { x: best.x + s * .8, y: best.y - .1 } : { x: best.x - s * .75, y: best.y - .75 };
}
