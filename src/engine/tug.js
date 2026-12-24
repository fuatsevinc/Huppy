// Çarpım düellosu: halat çekme yarışı. Çarpımın sonucunu önce bulan halatı bir adım kendine çeker, dört adım çeken raundu alır.
// Yanlış karta dokunan kısa süre bekler. Bilinemeyen çarpım iki soru sonra yeniden sorulur.
import { GAMES, Game, SPRITES, sticker } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', TEAM = ['#1e7bff', '#ff3d5a'], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0], mix = a => [...a].sort(() => Math.random() - .5);
export const HOLD = .45, PULL = 4, BOUTS = 3, LONG = 12, STUCK = 1.3;
// tables: her raundun çarpım tabloları. bot: robotun saniye olarak en kısa ve en uzun düşünme süresi, slip: yanılma payı.
export const RULES = {
  kolay: { tables: [[2, 5, 10], [2, 3, 4], [3, 4, 5]], bot: [6, 9], slip: .2 },
  zor: { tables: [[4, 6, 7], [6, 7, 8], [7, 8, 9]], bot: [4, 6.5], slip: .12 },
  iki: { tables: [[2, 5, 10], [3, 4, 5], [6, 7, 8]], duo: true },
};
GAMES.push({ id: 'tug', icon: 'carpim', art: ['ordek', 'ayi', 'robot-merhaba', 'robot-sevinc', 'robot-uzgun'], behind: true, modes: [{ id: 'kolay', stars: [8, 24, 40] }, { id: 'zor', stars: [8, 24, 40] }, { id: 'iki', stars: [4, 8, 12] }] });
SPRITES.push('carpim');

export function newTask(tables, last) { let a, b; do { a = pickOne(tables); b = 2 + Math.random() * 9 | 0; } while (last && (a * b === last.n)); return Math.random() < .5 ? { a, b, n: a * b } : { a: b, b: a, n: a * b }; }
// Kartlardaki sayılar: doğru sonuç ve ona yakın yanlışlar. Hepsi birbirinden farklıdır.
export function newCards({ a, b, n }, count) { const near = mix([...new Set([n + a, n - a, n + b, n - b, n + 1, n - 1, n + 10])].filter(v => v > 1 && v !== n)); return mix([n, ...near.slice(0, count - 1)]); }

Object.assign(Game.prototype, {
  tugPlace() {
    const { U, W, H } = this, duo = this.mode?.id === 'iki'; let ask, rope, cards; const grid = (x, y, w, h, cols, rows) => Array.from({ length: cols * rows }, (_, i) => ({ x: x + (i % cols + .5) * w / cols, y: y + ((i / cols | 0) + .5) * h / rows, w: w / cols * .9, h: h / rows * .88 }));
    if (H > W) {
      const slim = H > W * 1.5, top = U * (slim ? .4 : .31), end = H - U * (slim ? .3 : .25), room = end - top; ask = { x: W / 2, y: top + room * .1, w: U * .62, h: room * .19 }; rope = { x: W / 2, y: top + room * .37, w: W * .96, z: Math.min(room * .27, U * .24) }; const y = top + room * .55, h = room * .45;
      cards = duo ? [...grid(W * .02, y, W * .46, h, 1, 3), ...grid(W * .52, y, W * .46, h, 1, 3)] : grid(W * .03, y, W * .94, h, 2, 2);
    } else { ask = { x: W * .44, y: H * .12, w: Math.min(W * .34, U * .66), h: H * .17 }; rope = { x: W / 2, y: H * .39, w: W * .8, z: Math.min(H * .28, W * .18) }; cards = duo ? [...grid(W * .015, H * .58, W * .47, H * .245, 3, 1), ...grid(W * .515, H * .58, W * .47, H * .245, 3, 1)] : grid(W * .08, H * .58, W * .84, H * .245, 4, 1); }
    return { ask, rope, cards };
  },
  // Basılabilen kartlar: solda ilk oyuncunun, sağda ikincinin.
  tugSpots() { const Q = this.tug_; if (Q?.phase !== 'ask') return []; const n = Q.cards[0].length; return this.tugPlace().cards.map((c, i) => ({ id: i, side: i / n | 0, v: Q.cards[i / n | 0][i % n], ...c })).filter(c => !Q.stuck[c.side] && !Q.out.includes(c.id)); },
  tugAsk() {
    const Q = this.tug_, R = RULES[this.mode.id], due = Q.again.findIndex(o => o.at <= Q.asked); Q.task = due >= 0 ? Q.again.splice(due, 1)[0].task : newTask(R.tables[Q.bout], Q.task); Q.asked++; Q.turn++; Q.cards = R.duo ? [0, 1].map(() => newCards(Q.task, 3)) : [newCards(Q.task, 4)]; Q.out = []; Q.stuck = [0, 0]; Q.hold = {}; Q.lock = null; Q.phase = 'ask'; Q.t = 0; Q.won = -1;
    // Robot geride kalınca biraz hızlanır, öndeyken yavaşlar; böylece yarış kopmaz.
    if (!R.duo) { const [a, b] = R.bot; Q.bot = (a + Math.random() * (b - a)) * (1 - .08 * Q.p); Q.slip = Math.random() < R.slip; }
  },
  tug(dt, hands) {
    this.stars = this.mode.stars; const R = RULES[this.mode.id]; if (!this.tug_) { this.tug_ = { bout: 0, p: 0, see: 0, asked: 0, turn: 0, again: [], task: null, wins: [0, 0], pts: [0, 0], phase: 'ask', t: 0, over: false }; this.tugAsk(); }
    const Q = this.tug_; Q.t += dt; Q.see += clamp(Q.p - Q.see, -dt * 3, dt * 3);
    if (Q.phase === 'show') { if (Q.t > 1.15) { if (Math.abs(Q.p) >= PULL || Q.turn >= LONG && Q.p) this.tugBout(); else this.tugAsk(); } return; }
    if (Q.phase === 'bout') { if (Q.t > 2.2) { if (Q.bout >= BOUTS - 1) { if (!Q.over) { Q.over = true; if (R.duo) this.score = Math.max(...Q.pts); this.finish(); } } else { Q.bout++; Q.p = Q.see = 0; Q.turn = 0; this.tugAsk(); } } return; }
    for (const i of [0, 1]) Q.stuck[i] = Math.max(0, Q.stuck[i] - dt);
    if (!R.duo && (Q.bot -= dt) <= 0) { if (Q.slip) { Q.slip = false; Q.bot = R.bot[0] * .6; Q.oops = this.clock; } else { this.tugPull(1); return; } }
    const seen = hands.filter(h => !h.lost), over = (h, c) => Math.abs(h.l[8].x - c.x) < c.w / 2 && Math.abs(h.l[8].y - c.y) < c.h / 2;
    for (const c of this.tugSpots()) { const on = seen.some(h => over(h, c) && (!this.touch || h.tap)); if (!on) { if (Q.hold[c.id]) Q.hold[c.id] = Math.max(0, Q.hold[c.id] - dt * 3); continue; } if (Q.stuck[c.side]) continue; Q.hold[c.id] = this.touch ? 1 : (Q.hold[c.id] || 0) + dt / HOLD; if (Q.hold[c.id] >= 1) { this.tugPick(c); if (Q.phase !== 'ask') return; } }
  },
  tugPick(c) {
    const Q = this.tug_; Q.hold = {}; if (c.v === Q.task.n) { this.tugPull(c.side, c); return; } Q.out.push(c.id); Q.stuck[c.side] = STUCK; Q.missed = true; this.series = 0; this.say('miss', .7);
  },
  // Soruyu side bildi: halat onun tarafına bir adım gelir. Soldaki oyuncu için p büyür.
  tugPull(side, c) {
    const Q = this.tug_, duo = RULES[this.mode.id].duo; Q.p += side ? -1 : 1; Q.won = side; Q.pts[side]++; if (!duo && (side || Q.missed)) Q.again.push({ at: Q.asked + 2, task: Q.task }); Q.missed = false; Q.phase = 'show'; Q.t = 0; Q.hold = {};
    if (duo) { this.score = Math.max(...Q.pts); this.say('star'); } else if (!side) { this.gain(1, c.x, c.y - c.h * .5); this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('star'); } else { this.series = 0; this.say('miss', .4); } if (c) this.burst(c.x, c.y, duo ? TEAM[side] : '#ffcb2e', 14, .8);
  },
  tugBout() { const Q = this.tug_, w = Q.p > 0 ? 0 : 1, r = this.tugPlace().rope; Q.wins[w]++; Q.phase = 'bout'; Q.t = 0; Q.won = w; if (!RULES[this.mode.id].duo && !w) this.gain(10, r.x - r.w * .3, r.y - r.z * .4); this.say(w && !RULES[this.mode.id].duo ? 'miss' : 'go', .8); if (!w || RULES[this.mode.id].duo) this.burst(r.x + (w ? 1 : -1) * r.w * .35, r.y, '#ffcb2e', 26, 1.1); },

  // ---- çizim
  tugDraw(x) {
    const Q = this.tug_; if (!Q || this.over) return; const { U, W, H } = this, P = this.tugPlace(), t = this.clock, cam = !this.touch, duo = !!RULES[this.mode.id].duo, pic = (k, X, Y, z, a = 0, sx = 1) => { x.save(); x.translate(X, Y); x.rotate(a); x.scale(sx, 1); x.drawImage(sticker(k), -z / 2, -z / 2, z, z); x.restore(); }, box = (X, Y, w, h, q, c, line = INK, lw = U * .006) => { x.beginPath(); x.roundRect(X, Y, w, h, q); if (c) { x.fillStyle = c; x.fill(); } if (line) { x.strokeStyle = line; x.lineWidth = lw; x.stroke(); } }, word = (v, X, Y, z, c = INK) => { x.font = `800 ${z}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(v, X, Y + z * .05); };
    const r = P.rope, ground = r.y + r.z * .42; x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? .35 : 1; const g = x.createLinearGradient(0, 0, 0, ground); g.addColorStop(0, '#5cc8ff'); g.addColorStop(1, '#c9f0ff'); x.fillStyle = g; x.fillRect(0, 0, W, ground); x.fillStyle = '#58c24c'; x.fillRect(0, ground - r.z * .08, W, H); x.fillStyle = '#46a83c'; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(W * (i * .381 % 1), ground + (H - ground) * (i * .617 % 1), U * .06, U * .012, 0, 0, TAU); x.fill(); } x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el, halatın ve kartların arkasında
    // Çamur, halat ve çekenler. Halat p kadar kayar; ortadaki bayrak kimin önde olduğunu gösterir.
    const step = r.w * .052, live = Q.phase === 'ask', tugging = live ? Math.sin(t * 5) * step * .12 : 0, cx = r.x - Q.see * step + tugging, hy = r.y + r.z * .1, end = Q.phase === 'bout', lose = end ? 1 - Q.won : -1, fall = end ? clamp(Q.t / .5, 0, 1) : 0; x.beginPath(); x.ellipse(r.x, ground, r.w * .085, r.z * .13, 0, 0, TAU); x.fillStyle = '#7a4a1c'; x.fill(); x.strokeStyle = '#5b3416'; x.lineWidth = U * .006; x.stroke();
    for (const q of [-1, 1]) { x.strokeStyle = TEAM[q < 0 ? 0 : 1]; x.lineWidth = U * .008; x.setLineDash([U * .012, U * .014]); x.beginPath(); x.moveTo(r.x + q * step * PULL, ground - r.z * .3); x.lineTo(r.x + q * step * PULL, ground + r.z * .06); x.stroke(); x.setLineDash([]); }
    const L = cx - r.w * .3, Rr = cx + r.w * .3; for (const [c, w] of [[INK, .03], ['#e9b872', .02]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.moveTo(L - r.z * .3, hy); x.quadraticCurveTo(cx, hy + (live ? 0 : Math.sin(Q.t * 20) * U * .006), Rr + r.z * .3, hy); x.stroke(); }
    x.beginPath(); x.moveTo(cx, hy); x.lineTo(cx, hy + r.z * .28); x.strokeStyle = INK; x.lineWidth = U * .006; x.stroke(); x.beginPath(); x.moveTo(cx - r.z * .11, hy); x.lineTo(cx + r.z * .11, hy); x.lineTo(cx, hy + r.z * .3); x.closePath(); x.fillStyle = '#ffcb2e'; x.fill(); x.stroke();
    [[0, L, -1], [1, Rr, 1]].forEach(([i, X, d]) => { const down = i === lose, happy = end && !down, lean = d * (.16 + (live ? .04 * Math.sin(t * 5 + i) : Q.won === i ? .12 : -.06)), bot = i && !duo, k = bot ? down ? 'robot-uzgun' : happy ? 'robot-sevinc' : 'robot-merhaba' : i ? 'ayi' : 'ordek', dx = down ? (r.x - X) * fall : 0; pic(k, X + dx, r.y + (down ? fall * r.z * .12 : 0) - (happy ? Math.abs(Math.sin(Q.t * 8)) * r.z * .12 : 0), r.z, down ? d * fall * 1.1 : happy ? 0 : lean); if (bot && live && Q.oops && t - Q.oops < 1.2) word('?', X + r.z * .45, r.y - r.z * .4, r.z * .4, '#ff3d5a'); });
    // Kazanılan raundlar ve soru.
    for (const i of [0, 1]) for (let k = 0; k < BOUTS; k++) { const X = r.x + (i ? 1 : -1) * r.w * (.47 - k * .045), Y = r.y - r.z * (H > W ? .5 : .2); star(x, X, Y, r.w * .02, k < Q.wins[i] ? '#ffcb2e' : '#ffffff80'); }
    const a = P.ask, pop = 1 + .08 * Math.max(0, 1 - Q.t * 4) * (live ? 1 : 0); if (!end) { const done = Q.phase === 'show'; box(a.x - a.w / 2 * pop, a.y - a.h / 2 * pop, a.w * pop, a.h * pop, a.h * .3, done ? duo ? TEAM[Q.won] : Q.won ? '#6b5f8f' : '#1fa84a' : '#fff', INK, U * .008); const { a: A, b: B, n } = Q.task, s = done ? `${A} × ${B} = ${n}` : `${A} × ${B}`; word(s, a.x, a.y, Math.min(a.h * .72, a.w / s.length * 1.55) * pop, done ? '#fff' : INK); }
    // Kartlar.
    const n = Q.cards[0].length, open = new Set(this.tugSpots().map(c => c.id)); if (!end) P.cards.forEach((c, i) => { const side = i / n | 0, v = Q.cards[side][i % n], bad = Q.out.includes(i), right = Q.phase === 'show' && v === Q.task.n, dim = bad || live && !open.has(i) || Q.phase === 'show' && !right, h = Q.hold[i], u = clamp(Q.t * 5 - (i % n) * .4, 0, 1), k = live ? .7 + .3 * u : 1; x.globalAlpha = bad ? .85 : dim ? .4 : cam ? .92 : 1; box(c.x - c.w / 2 * k, c.y - c.h / 2 * k, c.w * k, c.h * k, U * .04, right ? '#1fc24a' : bad ? '#ff8a98' : '#fff', duo ? TEAM[side] : INK, U * (duo ? .012 : .008)); word(v, c.x, c.y, Math.min(c.h * .62, c.w * .46) * k, right ? '#fff' : INK); if (h > .03) { x.save(); x.beginPath(); x.roundRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, U * .04); x.clip(); x.fillStyle = '#ffcb2e90'; x.fillRect(c.x - c.w / 2, c.y + c.h / 2 - c.h * h, c.w, c.h * h); x.restore(); word(v, c.x, c.y, Math.min(c.h * .62, c.w * .46)); } x.globalAlpha = 1; });
    x.restore();
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  tugFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .18; x.stroke(); }
