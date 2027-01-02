// Robot odaları: her renkli odaya bir robot yerleştirilir. Büyüklerde her satırda ve sütunda da tek robot olur, robotlar çaprazdan bile değmez.
// Tahta bitince robotlar havalanır, oyuncu ellerini oynatıp hepsini yakalar. Küçüklerde can yoktur, yanlış yalnızca işaretlenir.
import { T } from '../i18n/oyun.js';
import { GAMES, Game, sprite } from './games.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), INK = '#1c1430', D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), pickOne = a => a[Math.random() * a.length | 0], mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
export const ART = ['robot-merhaba', 'robot-sevinc', 'robot-uzgun', 'robot-dusun', 'robot-uyku', 'robot-tamam'];
GAMES.push({ id: 'rooms', icon: 'robot-tamam', art: ART, glass: true, load: root => import('./rooms3d.js').then(m => m.open(root)), modes: [{ id: 'minik', stars: [8, 18, 32] }, { id: 'kolay', stars: [10, 24, 40] }, { id: 'zor', stars: [8, 26, 46] }, { id: 'usta', stars: [9, 32, 56] }] });
const COLORS = ['#ff7f96', '#ffd84d', '#6fc9ff', '#8fdc5a', '#b48bff', '#ffab4a', '#3fc9b4', '#f59be4', '#7f93f5', '#c79a74'];
// boards: her tahtanın kenarı ve oda sayısı. Yalnızca minikte satır, sütun ve değme kuralı yoktur.
// hold: kamerada robotun konması için parmağın karede durduğu süre. Can varken uzundur: oyuncu parmağı tahtadayken düşünür, yanlışlıkla can gitmesin.
const RULES = { minik: { boards: [[4, 2], [4, 3], [4, 4], [5, 5]], free: true, idle: 5, hold: .5 }, kolay: { boards: [[4, 4], [5, 5], [5, 5], [6, 6]], idle: 12, hold: .6 }, zor: { boards: [[6, 6], [7, 7], [8, 8]], lives: 3, hold: 1.1 }, usta: { boards: [[8, 8], [9, 9], [10, 10]], lives: 3, hold: 1.1 } };
const HINTS = 3, PARTY = 1.7, CATCH = 9, PRESS = .7, MARK = .5, REST = .4, STEADY = .5, RULE = 7;

// ---- tahta üretme
const near = (n, i) => { const r = i / n | 0, c = i % n; return [r && i - n, r < n - 1 && i + n, c && i - 1, c < n - 1 && i + 1].filter(v => v !== false && (v || v === 0) && Math.abs((v / n | 0) - r) + Math.abs(v % n - c) === 1); };
// i'ye konan robotun kapattığı kareler.
export const blocked = (n, grid, i) => { const r = i / n | 0, c = i % n; return grid.map((g, j) => j).filter(j => { const y = j / n | 0, x = j % n; return j !== i && (y === r || x === c || grid[j] === grid[i] || Math.abs(y - r) < 2 && Math.abs(x - c) < 2); }); };
function grow(n, seeds) {
  const grid = Array(n * n).fill(-1), pull = seeds.map(() => .4 + Math.random()); seeds.forEach((s, k) => { grid[s] = k; });
  for (let left = n * n - seeds.length; left > 0;) { let sum = 0; const edge = []; grid.forEach((g, i) => { if (g < 0) for (const j of near(n, i)) if (grid[j] >= 0) { sum += pull[grid[j]]; edge.push([i, grid[j], sum]); } }); const t = Math.random() * sum, e = edge.find(q => q[2] >= t); grid[e[0]] = e[1]; left--; }
  return grid;
}
// sol'den başka bir çözüm bulur; yoksa null.
function other(n, grid, sol) {
  const cols = Array(n).fill(false), used = Array(n).fill(false), at = []; const go = r => { if (r === n) return at.some((c, i) => sol[i] !== c); for (let c = 0; c < n; c++) { const g = grid[r * n + c]; if (cols[c] || used[g] || r && Math.abs(at[r - 1] - c) < 2) continue; cols[c] = used[g] = true; at[r] = c; if (go(r + 1)) return true; cols[c] = used[g] = false; at.length = r; } return false; }; return go(0) ? at : null;
}
// Tahmin etmeden, adım adım çözer. Döndürdüğü liste robotların bulunma sırasıdır; takılırsa null. İpucu da buradan gelir.
export function solve(n, grid, placed = []) {
  const kill = grid.map((_, i) => blocked(n, grid, i)), sets = kill.map(k => { const s = new Uint8Array(n * n); for (const j of k) s[j] = 1; return s; }), can = new Uint8Array(n * n).fill(1), order = []; let units = [];
  for (let k = 0; k < n; k++) { units.push(grid.map((_, i) => i).filter(i => (i / n | 0) === k), grid.map((_, i) => i).filter(i => i % n === k), grid.map((_, i) => i).filter(i => grid[i] === k)); }
  const put = i => { for (const j of kill[i]) can[j] = 0; units = units.filter(u => !u.includes(i)); }; placed.forEach(put);
  while (units.length) {
    let moved = false; for (const u of units) { const c = u.filter(i => can[i]); if (!c.length) return null; if (c.length === 1) { order.push(c[0]); put(c[0]); moved = true; break; } } if (moved) continue;
    const live = units.map(u => u.filter(i => can[i])); for (let i = 0; i < n * n; i++) if (can[i] && live.some(u => !u.includes(i) && u.every(j => sets[i][j]))) { can[i] = 0; moved = true; } if (!moved) return null;
  }
  return order;
}
const joined = (n, grid, g) => { const all = grid.map((v, i) => i).filter(i => grid[i] === g), seen = new Set([all[0]]), go = [all[0]]; while (go.length) for (const j of near(n, go.pop())) if (grid[j] === g && !seen.has(j)) { seen.add(j); go.push(j); } return seen.size === all.length; };
// Büyük tahta bir karede yetişmeyebilir; üretici her denemeden sonra durur, oyun onu robotlar yakalanırken parça parça çalıştırır.
function* boards(n, k, free) {
  if (free) { let seeds; do seeds = mixed(Array.from({ length: n * n }, (_, i) => i)).slice(0, k); while (seeds.some((a, i) => seeds.some((b, j) => j > i && near(n, a).includes(b)))); let grid; do grid = grow(n, seeds); while (seeds.some((_, g) => grid.filter(v => v === g).length < 3)); return { n, grid, sol: null }; }
  for (;;) {
    const sol = []; while (sol.length < n) { const c = Array.from({ length: n }, (_, i) => i).filter(i => !sol.includes(i) && (!sol.length || Math.abs(sol.at(-1) - i) > 1)); if (!c.length) sol.length = 0; else sol.push(pickOne(c)); }
    // Fazladan her çözümün bir karesi komşu odaya verilir; tek çözüm kalana dek sürer.
    const grid = grow(n, sol.map((c, r) => r * n + c)); for (let t = 0; t < 80; t++) {
      yield;
      const alt = other(n, grid, sol); if (!alt) { if (solve(n, grid)) return { n, grid, sol: sol.map((c, r) => r * n + c) }; break; }
      const swaps = mixed(alt.map((c, r) => r * n + c).filter(i => !sol.includes(i % n) || sol[i / n | 0] !== i % n)); let ok = false; for (const i of swaps) { const was = grid[i]; for (const g of mixed([...new Set(near(n, i).map(j => grid[j]))].filter(g => g !== was))) { grid[i] = g; if (joined(n, grid, was)) { ok = true; break; } grid[i] = was; } if (ok) break; } if (!ok) break;
    }
  }
}
export function makeBoard(n, k, free) { const g = boards(n, k, free); let v; do v = g.next(); while (!v.done); return v.value; }

Object.assign(Game.prototype, {
  roomsPlace() {
    // Kareye yakın kamerada (mid) düğmeler yana geçer, yoksa tahta çok küçülür.
    const { U, W, H } = this, mid = H > W * 1.05 && H < W * 1.55, tall = H > W && !mid, y = tall ? U * .54 : mid ? U * .44 : H * .2, S = tall ? Math.min(W * .92, H * .9 - y - U * .24) : mid ? Math.min(W * .7, H * .89 - y) : H * .67, x = W / 2 - S / 2, r = U * .068, by = y + S + U * .135;
    return { S, x, y, r, tall, n: this.rooms_?.n || 4, tools: tall ? { mark: { x: W * .62, y: by }, hint: { x: W * .82, y: by } } : { mark: { x: (x + S + W) / 2, y: H * .47 }, hint: { x: (x + S + W) / 2, y: H * .69 } }, guide: tall ? { x: W * .2, y: by - U * .005, s: U * .27 } : { x: x / 2, y: H * .6, s: Math.min(x * .85, H * .42) }, chips: tall ? { x: W / 2, y: U * .445 } : mid ? { x: W / 2, y: U * .36 } : { x: W * .355, y: H * .105 } };
  },
  roomsAt(i) { const P = this.roomsPlace(), s = P.S / P.n; return { x: P.x + (i % P.n + .5) * s, y: P.y + ((i / P.n | 0) + .5) * s, s }; },
  roomsDeal() {
    const o = this.rooms_, round = (o?.round ?? -1) + 1, R = RULES[this.mode.id], [n, k] = R.boards[round], b = o?.made || makeBoard(n, k, R.free);
    this.rooms_ = { ...b, k, round, R, tint: mixed(COLORS.slice(0, k).map((_, i) => i)), marks: Array(n * n).fill(0), pops: Array(n * n).fill(0), bots: [], lives: o?.lives ?? R.lives ?? 0, hints: o?.hints ?? HINTS, slips: 0, tool: false, on: null, hold: 0, did: false, idle: 0, glow: null, phase: 'open', t: 0, mood: 'robot-merhaba', moodT: 1.5, tip: null, hand: null, rest: .8, need: 1, rule: round || R.free ? 0 : RULE, fly: [] };
  },
  roomsMood(m, t = 1.4) { this.rooms_.mood = m; this.rooms_.moodT = t; },
  // Tahtayı gösteren el seçilir ve o el tahtada kaldıkça değişmez; ikinci el ya da arkadaki kişinin eli imleci kapmaz.
  // Parmak ucunun titremesi yumuşatılır. Döndürdüğü: bu karede seçim yapılabilir mi? El kaybolduysa ya da hızla geçiyorsa hayır.
  roomsTip(dt, hands) {
    const Q = this.rooms_; if (!hands.length) { Q.tip = Q.hand = null; return false; } if (this.touch) { Q.tip = { x: hands[0].l[8].x, y: hands[0].l[8].y }; return true; }
    const P = this.roomsPlace(), m = P.S * .04, over = h => { const p = h.l[8]; return p.x > P.x - m && p.x < P.x + P.S + m && p.y > P.y - m && p.y < P.y + P.S + m || Object.values(P.tools).some(b => D(b, p) < P.r * 1.2); };
    const old = hands.find(h => h.id === Q.hand), h = old && over(old) ? old : hands.find(h => !h.lost && over(h)) || old || hands[0]; if (h.id !== Q.hand) { Q.hand = h.id; Q.tip = null; } if (h.lost) return false;
    const p = h.l[8], q = Q.tip; if (!q) { Q.tip = { x: p.x, y: p.y }; return false; } const a = clamp(D(p, q) / (this.U * .04), .3, 1); Q.tip = { x: q.x + (p.x - q.x) * a, y: q.y + (p.y - q.y) * a }; return D(Q.tip, q) < this.U * STEADY * dt;
  },
  rooms(dt, hands) {
    this.stars = this.mode.stars; if (!this.rooms_) this.roomsDeal(); const Q = this.rooms_, { R } = Q; Q.t += dt; if ((Q.moodT -= dt) <= 0) this.roomsMood(Q.idle > 8 ? 'robot-uyku' : pickOne(['robot-dusun', 'robot-tamam', 'robot-dusun', 'robot-merhaba']), 2.5);
    for (const b of Q.bots) b.age += dt; for (let i = 0; i < Q.pops.length; i++) if (Q.marks[i]) Q.pops[i] += dt; const steady = this.roomsTip(dt, hands);
    if ((Q.phase === 'party' || Q.phase === 'catch') && !Q.made && R.boards[Q.round + 1]) { Q.maker ||= boards(...R.boards[Q.round + 1], R.free); const end = performance.now() + 5; do { const v = Q.maker.next(); if (v.done) Q.made = v.value; } while (!Q.made && performance.now() < end); }
    if (Q.phase === 'open') { if (Q.t > .7) { Q.phase = 'play'; Q.t = 0; } return; }
    if (Q.phase === 'lost') { if (Q.t > 2.2) this.finish(); return; }
    if (Q.phase === 'party') { if (Q.t > PARTY) this.roomsLaunch(); return; }
    if (Q.phase === 'catch') { this.roomsCatch(dt, hands); return; }
    Q.idle += dt; Q.rule = Math.max(0, Q.rule - dt); Q.rest = Math.max(0, Q.rest - dt); if (R.idle && Q.idle > R.idle && Q.glow === null) Q.glow = this.roomsNext();
    const p = Q.tip; if (!p) { Q.on = null; Q.hold = 0; return; } const P = this.roomsPlace(), s = P.S / Q.n, u = (p.x - P.x) / s, v = (p.y - P.y) / s;
    // Seçili karenin sınırı biraz geniş sayılır: küçük karede titreyen parmak sayacı sıfırlamaz.
    const keep = typeof Q.on === 'number' && Math.abs(u - Q.on % Q.n - .5) < .72 && Math.abs(v - (Q.on / Q.n | 0) - .5) < .72 && !this.touch, on = keep ? Q.on : u >= 0 && v >= 0 && u < Q.n && v < Q.n ? (v | 0) * Q.n + (u | 0) : R.lives && D(P.tools.mark, p) < P.r * 1.2 ? 'mark' : !R.free && D(P.tools.hint, p) < P.r * 1.2 ? 'hint' : null;
    if (on !== Q.on || hands[0].tap) { Q.on = on; Q.hold = 0; Q.did = false; } if (on === null || Q.did) return; const cell = typeof on === 'number'; if (cell && !this.roomsOpen(on)) { if (this.touch && hands[0].tap) { Q.did = true; Q.pops[on] = 0; this.say('tick'); } return; }
    if (!this.touch && (!steady || Q.rest)) return; Q.hold += dt; Q.need = !cell ? PRESS : Q.tool ? MARK : R.hold; const slide = this.touch && cell && Q.tool && !hands[0].tap && Q.marks[on] !== Q.paint; if (!(this.touch ? hands[0].tap || slide : Q.hold >= Q.need)) return; Q.did = true; Q.rest = REST;
    if (on === 'mark') { Q.tool = !Q.tool; this.say('tick'); } else if (on === 'hint') { if (Q.hints > 0 || !R.lives) { if (R.lives) Q.hints--; Q.slips++; Q.glow = this.roomsNext(); this.roomsMood('robot-tamam', 2); this.say('level'); } else this.say('miss', .8); }
    else if (Q.tool) { if (!slide) Q.paint = Q.marks[on] === 2 ? 0 : 2; Q.marks[on] = Q.paint; Q.pops[on] = 0; this.say('tick'); } else this.roomsPut(on);
  },
  // Robot konabilecek kare: robotlu, kapanmış ya da yanlışı görülmüş olmayan. Oyuncunun kendi çarpısı kaldırılabilir.
  roomsOpen(i) { const Q = this.rooms_; return !Q.bots.some(b => b.i === i) && (Q.marks[i] === 0 || Q.marks[i] === 2) && !(Q.R.free && Q.bots.some(b => Q.grid[b.i] === Q.grid[i])); },
  roomsNext() { const Q = this.rooms_; if (Q.R.free) return pickOne(Q.grid.map((_, i) => i).filter(i => this.roomsOpen(i))) ?? null; return solve(Q.n, Q.grid, Q.bots.map(b => b.i))?.[0] ?? null; },
  roomsPut(i) {
    const Q = this.rooms_, a = this.roomsAt(i), P = this.roomsPlace(); Q.idle = 0;
    if (Q.sol && !Q.sol.includes(i)) {
      Q.marks[i] = 3; Q.pops[i] = 0; Q.slips++; this.series = 0; this.roomsMood('robot-uzgun', 1.8); this.say('miss', .8); Q.rule = Math.max(Q.rule, 4); if (Q.R.lives) { this.flash = .5; if (--Q.lives <= 0) { Q.phase = 'lost'; Q.t = 0; } } return;
    }
    Q.glow = null; Q.bots.push({ i, age: 0, seed: Math.random() * 9, from: this.touch || !Q.tip ? { x: P.guide.x, y: P.guide.y } : { ...Q.tip } }); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); this.gain(1, a.x, a.y - a.s * .4); this.burst(a.x, a.y, COLORS[Q.tint[Q.grid[i]]], 14, .7); this.say('pop', .8 + Q.bots.length * .07); this.roomsMood('robot-sevinc', 1.2);
    if (Q.sol) for (const j of blocked(Q.n, Q.grid, i)) if (Q.marks[j] !== 1 && Q.marks[j] !== 3) { const b = this.roomsAt(j); Q.marks[j] = 1; Q.pops[j] = -.15 - D(a, b) / P.S * .6; }
    if (Q.bots.length === Q.k) { Q.phase = 'party'; Q.t = 0; const plus = Math.max(0, 3 - Q.slips); if (plus) this.gain(plus, this.W / 2, P.y + P.S / 2); this.confetti(); this.say('star'); this.roomsMood('robot-sevinc', 9); }
  },
  // Hareket molası: robotlar tahtadan havalanır, eller onlara değince yakalanır. Kaçırmanın cezası yoktur.
  roomsLaunch() { const Q = this.rooms_, { U, W, H } = this; Q.phase = 'catch'; Q.t = 0; Q.fly = Q.bots.map(b => { const a = this.roomsAt(b.i), d = Math.random() * TAU, v = this.mode.id === 'minik' ? .16 : .28; return { x: a.x / W, y: a.y / H, vx: Math.cos(d) * v * U / W, vy: Math.sin(d) * v * U / H, seed: b.seed, got: 0 }; }); this.say('go'); },
  roomsCatch(dt, hands) {
    const Q = this.rooms_, { U, W, H } = this, r = U * (this.mode.id === 'minik' ? .13 : .1);
    for (const f of Q.fly) {
      if (f.got) { f.got += dt; continue; } f.x += f.vx * dt; f.y += f.vy * dt; const mx = r / W, slim = W > H && (globalThis.innerHeight || 999) < 500, y0 = W > H ? slim ? .44 : .3 : .3, y1 = .86, x1 = slim ? .86 : 1; /* yan telefonda düğmeler ekranın üçte birine iner */ if (f.x < mx) f.vx = Math.abs(f.vx); if (f.x > x1 - mx) f.vx = -Math.abs(f.vx); if (f.y < y0) { f.vy = Math.abs(f.vy); f.y += (y0 - f.y) * Math.min(1, dt * 2.5); } if (f.y > y1) f.vy = -Math.abs(f.vy);
      const p = { x: f.x * W, y: f.y * H }; if (Q.t > .5 && hands.some(h => D(h.l[8], p) < r * 1.1 || D(h.c, p) < r * 1.1)) { f.got = dt; this.gain(1, p.x, p.y - r * .6); this.burst(p.x, p.y, '#4fe3ff', 16, .9); this.say('pop', 1 + Math.random() * .5); }
    }
    const all = Q.fly.every(f => f.got); if (all && !Q.fly.some(f => f.got < .5) || Q.t > CATCH) { if (Q.round >= Q.R.boards.length - 1) this.finish(); else this.roomsDeal(); }
  },
  // Robot yerinde durmaz: süzülür, sallanır, arada zıplar. head: küçük karede yalnızca başı ve elleri görünür.
  roomsBot(x, name, X, Y, s, { t = 0, seed = 0, jump = 0, tilt = 0, squash = 0, head = false } = {}) {
    const img = sprite(name), bob = Math.sin(t * 2.6 + seed * 3) * .03, w = s * (1 + squash), h = s * (1 - squash); x.save(); x.translate(X, Y - (bob + jump) * s + squash * s * .5); x.rotate(tilt + Math.sin(t * 1.9 + seed * 5) * .05);
    if (head && img.naturalWidth) { const k = img.naturalWidth; x.drawImage(img, k * .1, 0, k * .8, k * .74, -w / 2, -h * .48, w, h * .925); } else x.drawImage(img, -w / 2, -h / 2, w, h); x.restore();
  },
  // Üç boyutlu ev. Kamerada ev yarı saydam tuvalde bekler, yalnızca değişince yeniden çizilir; robotlar her karede üstüne dolgun çizilir.
  roomsHouse(x, V, Q, P, kept, see, t) {
    const { U, W, H } = this, now = performance.now(), dt = Math.min(.1, (now - (this.roomsLast || now)) / 1000), q = { Q, P: { ...P, s: P.S / P.n, cam: !this.touch, fly: U * (this.mode.id === 'minik' ? .3 : .23) }, W, H, t, dt, colors: Q.tint.map(c => COLORS[c]), tip: this.touch ? null : Q.tip }; this.roomsLast = now;
    if (this.touch) { x.drawImage(V.render(q), 0, 0, W, H); return; }
    if (!kept) { const c = this.sheet.getContext('2d'); c.clearRect(0, 0, W, H); c.drawImage(V.render({ ...q, part: 'ev' }), 0, 0, W, H); } x.globalAlpha = see; x.drawImage(this.sheet, 0, 0); x.globalAlpha = 1; x.drawImage(V.render({ ...q, part: 'robot' }), 0, 0, W, H);
  },
  roomsDraw(x) {
    const Q = this.rooms_; if (!Q || this.over) return; const { U, W, H } = this, P = this.roomsPlace(), { S, n } = P, s = S / n, t = this.clock, flying = Q.phase === 'catch', color = i => COLORS[Q.tint[Q.grid[i]]];
    const dot = (p, r, c, line = INK, w = U * .007) => { x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fillStyle = c; x.fill(); if (line) { x.strokeStyle = line; x.lineWidth = w; x.stroke(); } }, cross = (X, Y, r, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(X + r, Y + r); x.moveTo(X + r, Y - r); x.lineTo(X - r, Y + r); x.stroke(); };
    x.save(); x.lineCap = x.lineJoin = 'round'; const m = S * .022, home = new Map(Q.bots.map(b => [Q.grid[b.i], b]));
    // Kamerada tahta yarı saydamdır, oyuncu arkada kendini görür. Üst üste binen parçalar ayrı ayrı saydamlaşmasın diye tahta önce ayrı tuvale çizilir.
    // O tuval yalnızca tahta değişince yeniden çizilir; telefonda el takibine daha çok süre kalır.
    // Kamerasız oyunda tahta doğrudan çizilir; anahtar yalnızca o tuval çizilince yazılır, yoksa robotlar uçarken olmayan tuval aranır.
    const V = this.view?.scene?.rooms3 ? this.view.scene : null, see = flying ? .35 : this.touch ? 1 : .6, main = x, key = Q.phase === 'open' ? '' : [Q.round, Q.bots.filter(b => !V || b.age > .3).length, W, H, !!V].join(), kept = see < 1 && key && this.sheetKey === key; if (see < 1) this.sheetKey = key; if (see < 1 && !kept) { const c = this.sheet ||= document.createElement('canvas'); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } x = c.getContext('2d'); x.clearRect(0, 0, W, H); }
    if (V) this.roomsHouse(main, V, Q, P, kept, see, t); else {
    if (!kept) { x.fillStyle = '#0005'; x.beginPath(); x.roundRect(P.x - m, P.y - m + S * .02, S + m * 2, S + m * 2, S * .05); x.fill(); x.fillStyle = INK; x.beginPath(); x.roundRect(P.x - m, P.y - m, S + m * 2, S + m * 2, S * .05); x.fill(); }
    if (!kept) for (let i = 0; i < n * n; i++) {
      const c = i % n, r = i / n | 0, X = P.x + c * s, Y = P.y + r * s, open = Q.phase === 'open' ? clamp(Q.t * 4 - (c + r) / n, 0, 1) : 1, g = s * .035; if (!open) continue; const lit = home.get(Q.grid[i]), k = s * open, o = (s - k) / 2;
      // Aynı odanın kareleri bitişiktir; odaların arasında koyu duvar kalır.
      const L = c && Q.grid[i - 1] === Q.grid[i] ? -.6 : g, R = c < n - 1 && Q.grid[i + 1] === Q.grid[i] ? -.6 : g, Tp = r && Q.grid[i - n] === Q.grid[i] ? -.6 : g, B = r < n - 1 && Q.grid[i + n] === Q.grid[i] ? -.6 : g, q = s * .16;
      x.fillStyle = color(i); x.beginPath(); x.roundRect(X + o + L, Y + o + Tp, k - L - R, k - Tp - B, [L > 0 && Tp > 0 ? q : 0, R > 0 && Tp > 0 ? q : 0, R > 0 && B > 0 ? q : 0, L > 0 && B > 0 ? q : 0]); x.fill();
      x.fillStyle = lit ? '#ffffff' + (Q.R.free ? '55' : '30') : '#ffffff18'; x.beginPath(); x.roundRect(X + o + s * .1, Y + o + s * .1, k - s * .2, k - s * .2, s * .14); x.fill();
    }
    if (see < 1) { x = main; x.globalAlpha = see; x.drawImage(this.sheet, 0, 0); x.globalAlpha = flying ? .35 : 1; }
    for (let i = 0; i < n * n; i++) {
      const X = P.x + i % n * s, Y = P.y + (i / n | 0) * s, M = Q.marks[i], a = clamp(Q.pops[i] * 6, 0, 1); if (M && a > 0) { const z = a * (1 + .5 * Math.sin(a * Math.PI)), w = M === 3 ? Math.sin(Math.min(1, Q.pops[i] * 2) * 20) * s * .05 * Math.max(0, 1 - Q.pops[i] * 2) : 0; if (M === 3) cross(X + s / 2 + w, Y + s / 2, s * .2 * z, '#fff', s * .19); cross(X + s / 2 + w, Y + s / 2, s * (M === 3 ? .2 : .13) * z, M === 3 ? '#e5203a' : M === 2 ? INK : '#ffffffd0', s * (M === 3 ? .12 : .08)); }
    }
    if (Q.glow !== null && Q.phase === 'play') { const a = this.roomsAt(Q.glow), z = s * (.4 + .06 * Math.sin(t * 6)); x.strokeStyle = '#fff'; x.lineWidth = s * .09; x.beginPath(); x.roundRect(a.x - z, a.y - z, z * 2, z * 2, s * .16); x.stroke(); x.strokeStyle = INK; x.lineWidth = s * .035; x.stroke(); }
    }
    x = main; x.globalAlpha = 1; const head = s < U * .1;
    if (!flying && !V) for (const [k, b] of Q.bots.entries()) {
      const a = this.roomsAt(b.i), f = clamp(b.age / .45, 0, 1), e = 1 - (1 - f) ** 2, land = b.age > .45 ? Math.max(0, .28 - (b.age - .45)) : 0, party = Q.phase === 'party', hop = party ? Math.abs(Math.sin(Q.t * 7 - k * .5)) * .22 : Math.max(0, Math.sin(t * 1.3 + b.seed * 7) - .93) * 3, X = b.from.x + (a.x - b.from.x) * e, Y = b.from.y + (a.y - b.from.y) * e - Math.sin(f * Math.PI) * S * .16;
      this.roomsBot(x, party ? 'robot-sevinc' : b.age < 1.6 ? 'robot-sevinc' : Q.phase === 'lost' ? 'robot-uzgun' : Math.sin(t * .7 + b.seed * 4) > .3 ? 'robot-merhaba' : 'robot-tamam', X, Y, s * (head ? 1.02 : 1.08) * (1 + (1 - e) * .5), { t, seed: b.seed, jump: hop, squash: land * .8 * Math.sin(land * 22), head });
    }
    // Üstteki sıra kaç robot kaldığını gösterir: yerleşen her robotla odasının ışığı yanar.
    const gap = Math.min(U * .07, U * .62 / Q.k), w = gap * Q.k, order = Q.tint; if (Q.rule > 0 && !flying) this.roomsRule(x, P.chips); else { x.fillStyle = '#ffffffe8'; x.strokeStyle = INK; x.lineWidth = U * .007; x.beginPath(); x.roundRect(P.chips.x - w / 2 - gap * .35, P.chips.y - gap * .68, w + gap * .7, gap * 1.36, gap * .68); x.fill(); x.stroke();
    order.forEach((c, g) => { const p = { x: P.chips.x - w / 2 + (g + .5) * gap, y: P.chips.y + gap * .06 }, r = gap * .34, b = home.get(g), on = b && b.age > .4; x.globalAlpha = on ? 1 : .5; x.strokeStyle = INK; x.lineWidth = U * .004; x.beginPath(); x.moveTo(p.x, p.y - r); x.lineTo(p.x, p.y - r * 1.4); x.stroke(); dot({ x: p.x, y: p.y - r * 1.45 }, r * .2, on ? '#4fe3ff' : '#fff', INK, U * .003); dot(p, r, COLORS[c], INK, U * .004); x.fillStyle = INK; x.beginPath(); x.roundRect(p.x - r * .66, p.y - r * .42, r * 1.32, r * .84, r * .4); x.fill(); if (on) for (const d of [-1, 1]) dot({ x: p.x + d * r * .3, y: p.y }, r * .15, '#4fe3ff', null); x.globalAlpha = 1; }); }
    // Canlar pildir. Yanlış yerde bir pil biter.
    if (Q.R.lives) for (let i = 0; i < Q.R.lives; i++) { const X = U * (.05 + i * .062), Y = U * (P.tall ? .245 : .225), bw = U * .042, bh = U * .062; x.globalAlpha = i < Q.lives ? 1 : .35; x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = U * .006; x.beginPath(); x.roundRect(X + bw * .3, Y - U * .01, bw * .4, U * .014, U * .003); x.fill(); x.stroke(); x.beginPath(); x.roundRect(X, Y, bw, bh, U * .01); x.fill(); x.stroke(); if (i < Q.lives) { x.fillStyle = '#3ed35c'; x.beginPath(); x.roundRect(X + bw * .18, Y + bh * .16, bw * .64, bh * .68, U * .005); x.fill(); } x.globalAlpha = 1; }
    if (!flying) {
      const G = P.guide, lean = Q.tip && !this.touch ? clamp((Q.tip.x - G.x) / W, -.5, .5) * .3 : 0, cheer = Q.mood === 'robot-sevinc'; if (!V) this.roomsBot(x, Q.mood, G.x, G.y, G.s, { t, seed: 1, tilt: lean + (Q.mood === 'robot-uzgun' ? Math.sin(t * 14) * .05 : 0), jump: cheer ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
      if (Q.phase === 'play' && !Q.R.free) {
        if (Q.R.lives) { const p = P.tools.mark; dot(p, P.r * (Q.tool ? 1.1 : 1), Q.tool ? '#ffcb2e' : '#fff', Q.tool ? '#fff' : INK, U * .009); cross(p.x, p.y, P.r * .36, INK, P.r * .24); }
        const p = P.tools.hint, off = Q.R.lives && !Q.hints; x.globalAlpha = off ? .4 : 1; dot(p, P.r, '#fff'); dot({ x: p.x, y: p.y - P.r * .14 }, P.r * .4, '#ffcb2e', INK, U * .006); x.fillStyle = INK; x.beginPath(); x.roundRect(p.x - P.r * .2, p.y + P.r * .26, P.r * .4, P.r * .3, P.r * .08); x.fill();
        if (Q.R.lives) { dot({ x: p.x + P.r * .75, y: p.y - P.r * .75 }, P.r * .38, '#e5203a', '#fff', U * .005); x.font = `800 ${P.r * .5}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(Q.hints, p.x + P.r * .75, p.y - P.r * .72); } x.globalAlpha = 1;
      }
    } else {
      const r = U * (this.mode.id === 'minik' ? .3 : .23); if (!V) for (const [k, f] of Q.fly.entries()) { if (f.got > .5) continue; const g = f.got * 2; x.globalAlpha = 1 - g; this.roomsBot(x, f.got ? 'robot-sevinc' : k % 2 ? 'robot-merhaba' : 'robot-tamam', f.x * W, f.y * H - g * U * .15, r * (1 + g * .5), { t: t * 1.6, seed: f.seed, tilt: f.got ? g * 6 : f.vx * W / U * .8 }); } x.globalAlpha = 1;
      const size = Math.min(U * .085, W * .8 / T.robots.length * 1.7), a = clamp(3 - Q.t, 0, 1); x.globalAlpha = a; x.font = `800 ${size}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = size * .22; x.strokeText(T.robots, W / 2, H * .5); x.fillStyle = '#ffcb2e'; x.fillText(T.robots, W / 2, H * .5); x.globalAlpha = 1;
    }
    x.restore();
  },
  // Kural yalnızca oyun sayfasında yazılıydı; oyuncu neden can kaybettiğini anlamıyordu. İlk tahtada ve her yanlıştan sonra robot sırasının yerinde görünür.
  roomsRule(x, c) {
    const { U, W } = this, L = T.roomsRule, font = z => `700 ${z}px Rubik,system-ui,sans-serif`; let z = U * .038; x.font = font(z); const wide = () => Math.max(...L.map(t => x.measureText(t).width || 0)), room = Math.min(U * .88, W * .9) - z * 1.6; if (wide() > room) { z *= room / wide(); x.font = font(z); }
    const w = wide() + z * 1.6, h = z * 3; x.globalAlpha = 1; x.fillStyle = '#fffffff2'; x.strokeStyle = INK; x.lineWidth = U * .007; x.beginPath(); x.roundRect(c.x - w / 2, c.y - h / 2, w, h, z * .9); x.fill(); x.stroke(); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((t, i) => x.fillText(t, c.x, c.y + (i - .5) * z * 1.25));
  },
  // İmleç, seçilen kare ve oraya konacak olan elin de önündedir: oyuncu robot konmadan nereye konacağını görür ve parmağını çekebilir.
  roomsFront(x) {
    const Q = this.rooms_, { U } = this; if (!Q) return; x.save(); x.lineCap = 'round';
    if (Q.tip && !this.touch && Q.phase === 'play') {
      const f = Q.on !== null && !Q.did ? clamp(Q.hold / Q.need, 0, 1) : 0, ring = (r, a) => { for (const [c, lw] of [[INK, .016], ['#fff', .009]]) { x.strokeStyle = c; x.lineWidth = U * lw; x.beginPath(); x.arc(Q.tip.x, Q.tip.y, r, -TAU / 4, -TAU / 4 + TAU * a); x.stroke(); } };
      if (typeof Q.on === 'number' && !Q.did && this.roomsOpen(Q.on)) {
        const a = this.roomsAt(Q.on), z = a.s * .46; for (const [c, lw] of [[INK, .15], ['#fff', .08]]) { x.strokeStyle = c; x.lineWidth = a.s * lw; x.beginPath(); x.roundRect(a.x - z, a.y - z, z * 2, z * 2, a.s * .16); x.stroke(); }
        if (f > .15 && !Q.tool) { x.globalAlpha = .35 + f * .5; this.roomsBot(x, 'robot-tamam', a.x, a.y, a.s * (.5 + f * .5), { t: this.clock, head: a.s < U * .1 }); x.globalAlpha = 1; }
      }
      ring(U * .016, 1); if (f > .04) ring(U * .042, f);
    }
    x.restore();
  },
});
