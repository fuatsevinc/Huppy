// Bahçe Hasadı: komşu iki ürünün yeri değişir, aynısından üçü yan yana gelince toplanır. Dört tanesi sulu ürün, beş tanesi yıldız yapar.
import { boardText } from './checkers.js';
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './rooms.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), pickOne = a => a[Math.random() * a.length | 0];
// Biçimleri de ayrı ürünler: renkleri ayıramayan oyuncu da seçer. STAR her ürünün yerine geçen yıldızdır.
export const CROPS = ['limon', 'üzüm', 'elma', 'karpuz', 'havuç'], STAR = 9;
const JUICE = ['#ffdc26', '#8a4bdc', '#ff3d4f', '#3cb653', '#ff9038'];
// n: tahtanın kenarı, kinds: ürün çeşidi. goal: sepete girecek ürün. levels: [her siparişin ürün sayısı, hamle].
export const HARVEST = { kolay: { n: 5, kinds: 4, goal: 100, hint: 3.5 }, klasik: { n: 6, kinds: 5, hint: 8, levels: [[[9, 9], 12], [[13, 13], 14], [[12, 12, 12], 15], [[20, 20], 16], [[17, 17, 17], 17], [[21, 21, 21], 19]] }, sure: { n: 6, kinds: 5, hint: 5, time: 60 } };
const STARS = { kolay: [40, 80, 110], klasik: [120, 350, 650], sure: [50, 110, 190] };
const SWAP = .17, POP = .24, HOLD = .4;
GAMES.push({ id: 'harvest', icon: 'hasat', art: [...CROPS, 'yıldız', 'robot-merhaba', 'robot-sevinc', 'robot-uzgun', 'robot-dusun'], glass: true, modes: Object.entries(HARVEST).map(([id, r]) => ({ id, stars: STARS[id], def: r.time ? { time: r.time } : r.levels ? { lives: 3 } : {} })) });
SPRITES.push('hasat');

// ---- kurallar. grid: n * n uzunluğunda ürün numaraları.
export function groups(grid, n) {
  const set = Array(n * n).fill(-1), out = [], join = cells => { const hit = [...new Set(cells.map(i => set[i]).filter(g => g >= 0))], id = out.length; out.push(new Set(cells)); for (const g of hit) { for (const i of out[g]) out[id].add(i); out[g] = null; } for (const i of out[id]) set[i] = id; };
  for (const [dx, dy] of [[1, 0], [0, 1]]) for (let a = 0; a < n; a++) for (let b = 0, len = 1; b < n; b += len) {
    const at = k => dx ? a * n + k : k * n + a, k = grid[at(b)]; for (len = 1; b + len < n && grid[at(b + len)] === k; len++); if (len > 2 && k >= 0 && k !== STAR) join(Array.from({ length: len }, (_, q) => at(b + q)));
  }
  return out.filter(Boolean).map(s => [...s]);
}
export const beside = (a, b, n) => Math.abs(a % n - b % n) + Math.abs((a / n | 0) - (b / n | 0)) === 1;
const swapped = (grid, a, b) => { const g = grid.slice(); [g[a], g[b]] = [g[b], g[a]]; return g; };
export const works = (grid, a, b, n) => beside(a, b, n) && (grid[a] === STAR || grid[b] === STAR || grid[a] !== grid[b] && groups(swapped(grid, a, b), n).some(s => s.includes(a) || s.includes(b)));
export function moves(grid, n) { const out = []; for (let i = 0; i < n * n; i++) for (const j of [i % n < n - 1 ? i + 1 : -1, i + n < n * n ? i + n : -1]) if (j > 0 && works(grid, i, j, n)) out.push([i, j]); return out; }
// Hazır üçlüsü olmayan ama en az iki hamlesi olan tahta.
export function deal(n, kinds) { for (;;) { const g = []; for (let i = 0; i < n * n; i++) { const no = []; if (i % n > 1 && g[i - 1] === g[i - 2]) no.push(g[i - 1]); if (i >= 2 * n && g[i - n] === g[i - 2 * n]) no.push(g[i - n]); g.push(pickOne([...Array(kinds).keys()].filter(k => !no.includes(k)))); } if (moves(g, n).length > 1) return g; } }

Object.assign(Game.prototype, {
  harvestRules() { return HARVEST[this.mode.id]; },
  // x, y: tahtanın sol üstü, s: kenarı, c: kare. bot: robotun yeri, list: sipariş kutusu.
  // Kamerada kayıt düğmesi alt ortadadır: tahta onun üstünde biter. Kısa dik ekranda yazı sol üste, düğmelerin yanına gelir.
  harvestPlace() {
    const { U, W, H } = this, cam = !this.touch, n = this.harvestRules().n, tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500;
    if (H > W) {
      const k = H / W, slim = k > 1.9, mid = !slim && k > 1.45, low = U * (slim ? .32 : mid ? .26 : .17), s = slim ? U * .92 : mid ? Math.min(U * .8, H - low - U * .57) : U * .76, x = (W - s) / 2, y = H - s - low, z = U * (slim ? .3 : .2), h = U * (slim ? .17 : .14);
      return { x, y, s, n, c: s / n, tall: true, bot: { x: U * .19, y: y - z * .5, z }, list: { x: W * .64, y: y - h * .8, w: U * .6, h }, text: slim ? { x: W / 2, y: y - U * .33, z: U * .05, w: W * .92, lines: 2 } : mid ? { x: W * .31, y: y - U * .28, z: U * .043, w: W * .56, lines: 2 } : { x: W * (cam ? .22 : .45), y: H - U * .085, z: U * .04, w: W * (cam ? .4 : .76), lines: 2 } };
    }
    const s = H * (cam ? .68 : .77), x = W * (tiny ? .46 : .53) - s / 2, y = H * .175, z = Math.min(x * .72, H * .42);
    return { x, y, s, n, c: s / n, tall: false, bot: { x: x * .5, y: H * .84 - z * .45, z }, list: { x: x * .5, y: H * .84 - z - H * .13, w: Math.min(x * .86, H * .42), h: H * .15 }, text: { x: W * (tiny ? .365 : .45), y: H * (tiny ? .082 : .1), z: H * .052, w: W * (tiny ? .43 : .5), lines: tiny ? 2 : 1 } };
  },
  harvestAt(i, P = this.harvestPlace()) { return { x: P.x + (i % P.n + .5) * P.c, y: P.y + ((i / P.n | 0) + .5) * P.c }; },
  harvestCell(p, P, slack = 0) { const c = (p.x - P.x) / P.c, r = (p.y - P.y) / P.c; return c < -slack || r < -slack || c > P.n + slack || r > P.n + slack ? -1 : clamp(Math.floor(c), 0, P.n - 1) + clamp(Math.floor(r), 0, P.n - 1) * P.n; },
  harvestSpots() { const P = this.harvestPlace(); return Array.from({ length: P.n * P.n }, (_, i) => this.harvestAt(i, P)); },
  harvestGrid() { const { n } = this.harvestRules(), g = Array(n * n).fill(-1); for (const c of this.harvest_.cells) g[c.y * n + c.x] = c.k; return g; },
  harvestPut(grid) { const { n } = this.harvestRules(), Q = this.harvest_; Q.cells = grid.map((k, i) => ({ id: Q.ids++, k, x: i % n, y: i / n | 0, X: i % n, Y: (i / n | 0) - n - (n - 1 - (i / n | 0)) * .25 - i % n * .12, v: 0, land: 9, wet: false })); Q.phase = 'düş'; Q.t = 0; },
  harvestDeal() { const R = this.harvestRules(); this.harvest_ = { cells: [], fly: [], beams: [], ids: 0, moves: 0, got: 0, chain: 0, best: 0, phase: 'düş', t: 0, idle: 0, happy: 9, sad: 9, pick: -1, hold: 0, on: -1, want: null, tip: null, end: 0, stage: -1, need: null, left: 0, wonAt: 9 }; if (R.levels) this.harvestOrder(); this.harvestPut(deal(R.n, R.kinds)); },
  // Klasik sürümün siparişi: hangi üründen kaç tane, kaç hamlede.
  harvestOrder(again = false) { const Q = this.harvest_, { levels, kinds } = this.harvestRules(); if (!again) Q.stage++; const [many, left] = levels[Q.stage], all = [...Array(kinds).keys()].sort(() => Math.random() - .5); Q.need = again ? Q.need.map(q => ({ ...q, left: q.all })) : many.map((all_, i) => ({ k: all[i], left: all_, all: all_ })); Q.left = left; this.level = Q.stage + 1; },
  // İki komşunun yerini değiştir. Tahta oynarken gelen hamle sırada bekler.
  harvestSwap(a, b) {
    const Q = this.harvest_, { n } = this.harvestRules(); Q.pick = -1; Q.hold = 0; Q.idle = 0; if (Q.end || !beside(a, b, n)) return; if (Q.phase !== 'oyna') { Q.want = [a, b]; return; }
    const at = i => Q.cells.find(c => c.x === i % n && c.y === (i / n | 0)), A = at(a), B = at(b), ok = works(this.harvestGrid(), a, b, n); Q.pair = [A, B]; Q.spot = [a, b]; [A.x, A.y, B.x, B.y] = [B.x, B.y, A.x, A.y]; Q.phase = ok ? 'değiş' : 'geri'; Q.t = 0; Q.chain = 0; if (ok) { Q.moves++; if (Q.need) Q.left--; this.say('tick'); }
  },
  // Üçlüleri toplar. star: yıldızla değişen ürün. Dönen: bir şey toplandı mı.
  harvestTake(star = null) {
    const Q = this.harvest_, R = this.harvestRules(), { n } = R, P = this.harvestPlace(), grid = this.harvestGrid(), sets = groups(grid, n), gone = new Set(), made = new Map(), at = i => Q.cells.find(c => c.x === i % n && c.y === (i / n | 0));
    if (star) { const [A, B] = star, k = A.k === STAR ? B.k : A.k; for (const c of Q.cells) if (c === A && A.k === STAR || c === B && B.k === STAR || k === STAR || c.k === k) gone.add(c); Q.beams.push({ t: 0, all: true }); this.say('star'); }
    for (const s of sets) { for (const i of s) gone.add(at(i)); if (s.length > 3) { const home = Q.spot?.find(i => s.includes(i)) ?? s[s.length >> 1]; made.set(at(home), s.length > 4 ? STAR : 'su'); } }
    if (!gone.size) return false;
    // Sulu ürün toplanınca bulunduğu satırı ve sütunu da toplar; oradaki sulu ürünler de patlar.
    for (const c of gone) if (c.wet) { Q.beams.push({ x: c.x, y: c.y, t: 0 }); this.say('level'); for (const o of Q.cells) if ((o.x === c.x || o.y === c.y) && o.k !== STAR) gone.add(o); }
    Q.chain++; Q.best = Math.max(Q.best, Q.chain); Q.spot = null; Q.happy = 0; let i = 0, mid = { x: 0, y: 0 }; const count = gone.size;
    for (const c of gone) { const p = this.harvestAt(c.y * n + c.x, P); mid.x += p.x / count; mid.y += p.y / count; if (c.k !== STAR) { Q.fly.push({ k: c.k, x: p.x / this.W, y: p.y / this.H, t: -i++ * .025 }); this.burst(p.x, p.y, JUICE[c.k], 5, .5); const o = Q.need?.find(q => q.k === c.k); if (o) o.left = Math.max(0, o.left - 1); } }
    Q.got += count; this.gain(count + (Q.chain - 1) * 2, mid.x, mid.y); this.series = Q.chain; this.bestSeries = Math.max(this.bestSeries, Q.chain); this.chime([0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, Q.chain - 1)], .7); if (Q.chain > 1) this.pops.push({ t: '×' + Q.chain, x: clamp(mid.x, this.U * .2, this.W - this.U * .2), y: mid.y - P.c * .8, age: -.15, c: '#7dffea' });
    Q.cells = Q.cells.filter(c => !gone.has(c) || made.has(c)); for (const [c, w] of made) { c.land = 0; if (w === STAR) { c.k = STAR; c.wet = false; } else c.wet = true; } Q.phase = 'topla'; Q.t = 0; return true;
  },
  harvestFall() {
    const Q = this.harvest_, { n, kinds } = this.harvestRules(); for (let x = 0; x < n; x++) { const col = Q.cells.filter(c => c.x === x).sort((a, b) => b.y - a.y); col.forEach((c, i) => { c.y = n - 1 - i; }); for (let i = col.length, k = 1; i < n; i++, k++) Q.cells.push({ id: Q.ids++, k: Math.random() * kinds | 0, x, y: n - 1 - i, X: x, Y: Math.min(-k, ...Q.cells.filter(c => c.x === x).map(c => c.Y - 1)), v: 0, land: 9, wet: false }); } Q.phase = 'düş'; Q.t = 0;
  },
  // Her şey durunca: zincir sürer mi, sipariş bitti mi, hamle kaldı mı.
  harvestRest() {
    const Q = this.harvest_, R = this.harvestRules(); if (this.harvestTake()) return; Q.phase = 'oyna'; Q.chain = 0; Q.idle = 0;
    if (R.goal && Q.got >= R.goal) return this.harvestWin();
    if (Q.need) {
      if (Q.need.every(q => !q.left)) { if (Q.left) this.gain(Q.left, this.W / 2, this.H * .4); this.confetti(); this.say('level'); Q.wonAt = 0; if (Q.stage >= R.levels.length - 1) return this.harvestWin(); this.harvestOrder(); this.banner = { t: this.harvestWords(9), at: this.clock }; }
      else if (Q.left <= 0) { Q.phase = 'bitti'; Q.t = 0; Q.sad = 0; Q.want = null; this.lose(1.8); return; }
    }
    if (!moves(this.harvestGrid(), R.n).length) { Q.phase = 'karış'; Q.t = 0; Q.want = null; this.say('go'); return; }
    if (Q.want) { const w = Q.want; Q.want = null; this.harvestSwap(...w); }
  },
  harvestWin() { const Q = this.harvest_; Q.phase = 'son'; Q.end = .001; Q.happy = 0; this.confetti(); this.say('star'); },
  // Kamerada parmak ürünün üstünde kısa süre durunca tutar, komşu kareye geçince değiştirir. Dokunarak: kaydır ya da ikisine sırayla dokun.
  harvestInput(dt, hands, P) {
    const Q = this.harvest_, { n } = P;
    if (this.touch) {
      const f = this.flick, k = this.poke; this.flick = this.poke = null; Q.tip = this.focus || null; Q.on = Q.tip ? this.harvestCell(Q.tip, P) : -1;
      if (f) { const a = this.harvestCell({ x: f.x0, y: f.y0 }, P, .2), side = Math.abs(f.x) > Math.abs(f.y), b = a + (side ? Math.sign(f.x) : Math.sign(f.y) * n); if (a >= 0 && b >= 0 && b < n * n && beside(a, b, n)) this.harvestSwap(a, b); }
      if (k) { const a = this.harvestCell(k, P); if (a < 0) Q.pick = -1; else if (Q.pick >= 0 && beside(Q.pick, a, n)) this.harvestSwap(Q.pick, a); else { Q.pick = Q.pick === a ? -1 : a; Q.idle = 0; this.say('tick'); } } return;
    }
    const h = hands.filter(q => !q.lost).sort((p, q) => (q.id === Q.hand) - (p.id === Q.hand))[0]; if (!h) { if (!hands.length) { Q.pick = -1; Q.tip = null; } Q.hold = 0; Q.on = -1; return; } Q.hand = h.id; const tip = Q.tip = this.harvestPen(h, P), a = this.harvestCell(tip, P, .3);
    if (Q.pick >= 0) { const p = this.harvestAt(Q.pick, P), dx = tip.x - p.x, dy = tip.y - p.y, far = Math.max(Math.abs(dx), Math.abs(dy)); if (far > P.c * .62) { const side = Math.abs(dx) > Math.abs(dy), b = Q.pick + (side ? Math.sign(dx) : Math.sign(dy) * n); if (b >= 0 && b < n * n && beside(Q.pick, b, n)) { this.harvestSwap(Q.pick, b); Q.on = -1; Q.hold = -.25; } else if (far > P.c * 1.3) Q.pick = -1; } return; }
    if (a !== Q.on) { Q.on = a; Q.hold = Math.min(0, Q.hold); } if (a < 0 || Q.phase !== 'oyna') { Q.hold = Math.min(0, Q.hold); return; } if ((Q.hold += dt) >= HOLD) { Q.pick = a; Q.hold = 0; Q.idle = 0; this.say('tick'); }
  },
  // Yakındaki el ekranın altına inemez: parmak tahtanın altına yaklaştıkça imleç biraz daha aşağıya kayar.
  harvestPen(h, P) { const Q = this.harvest_, p = h.l[8], r = Math.max(0, h.l[0].y - p.y); Q.arm = Q.arm === undefined ? r : Q.arm + (r - Q.arm) * .06; const top = P.y, base = P.y + P.s, low = Math.max(top + P.s * .5, this.H - Q.arm * 1.04); return { x: p.x, y: p.y > top && low < base ? top + (p.y - top) * (base - top) / (low - top) : p.y, from: p.y }; },
  harvest(dt, hands) {
    this.stars = this.mode.stars; if (!this.harvest_) this.harvestDeal(); const Q = this.harvest_, R = this.harvestRules(), { n } = R, P = this.harvestPlace(); Q.t += dt; Q.happy += dt; Q.sad += dt; Q.wonAt += dt;
    for (const f of Q.fly) f.t += dt * 1.9; Q.fly = Q.fly.filter(f => f.t < 1); for (const b of Q.beams) b.t += dt * 2.6; Q.beams = Q.beams.filter(b => b.t < 1);
    let moving = false; for (const c of Q.cells) {
      c.land += dt; if (Q.phase === 'düş') { if (c.Y < c.y) { c.v = Math.min(c.v + dt * 42, 17); c.Y += c.v * dt; if (c.Y >= c.y) { c.Y = c.y; c.v = 0; c.land = 0; } else moving = true; } else c.Y = c.y; }
      else { const k = 1 - Math.exp(-dt * 24); c.X += (c.x - c.X) * k; c.Y += (c.y - c.Y) * k; }
    }
    if (Q.end) { if (!Q.fly.length) Q.end += dt; if (Q.end > 2.2) this.finish(); return; }
    if (Q.phase === 'bitti') { if (this.lives > 0 && Q.t > 1.7) { this.harvestOrder(true); this.harvestPut(deal(n, R.kinds)); } return; }
    this.harvestInput(dt, hands, P); Q.idle += dt;
    if (Q.phase === 'değiş' && Q.t >= SWAP) { for (const c of Q.pair) { c.X = c.x; c.Y = c.y; } const star = Q.pair.some(c => c.k === STAR) ? Q.pair : null; Q.pair = null; this.harvestTake(star); }
    else if (Q.phase === 'geri' && Q.t >= SWAP) { const [A, B] = Q.pair; [A.x, A.y, B.x, B.y] = [B.x, B.y, A.x, A.y]; Q.pair = null; Q.phase = 'dön'; Q.t = 0; this.say('miss', .6); }
    else if (Q.phase === 'dön' && Q.t >= SWAP) { Q.phase = 'oyna'; if (Q.want) { const w = Q.want; Q.want = null; this.harvestSwap(...w); } }
    else if (Q.phase === 'topla' && Q.t >= POP) this.harvestFall(); else if (Q.phase === 'düş' && !moving) this.harvestRest(); else if (Q.phase === 'karış' && Q.t >= 1.1) { const g = deal(n, R.kinds), old = Q.cells; this.harvestPut(g); for (const c of Q.cells) { const o = old.find(q => q.x === c.x && q.y === c.y); if (o?.wet) c.wet = true; } }
    if (Q.phase === 'oyna' && Q.idle > R.hint && !Q.help) Q.help = pickOne(moves(this.harvestGrid(), n)); if (Q.phase !== 'oyna' || Q.idle < R.hint) Q.help = null;
  },
  harvestWords(i) { return T.harvestWords[i]; },
  harvestWord() {
    const Q = this.harvest_, R = this.harvestRules(), w = T.harvestWords; if (Q.end) return w[5]; if (Q.phase === 'bitti') return this.lives > 0 ? w[4] : w[6]; if (Q.phase === 'karış') return w[3]; if (Q.wonAt < 2) return w[9];
    if (Q.moves < 2) return !this.touch && Q.pick >= 0 ? w[2] : w[this.touch ? 1 : 0]; if (Q.cells.some(c => c.k === STAR)) return w[8]; if (Q.cells.some(c => c.wet)) return w[7]; return R.levels ? w[10].replace('{n}', Q.left) : R.goal ? w[11].replace('{a}', Math.min(Q.got, R.goal)).replace('{b}', R.goal) : '';
  },

  // ---- çizim
  harvestDraw(x) {
    const Q = this.harvest_; if (!Q || this.over) return; const { W, H, U } = this, P = this.harvestPlace(), { c: S, n } = P, t = this.clock, cam = !this.touch; x.save(); x.lineCap = x.lineJoin = 'round';
    this.harvestCrate(x, P, cam); const X = v => P.x + (v + .5) * S, Y = v => P.y + (v + .5) * S, help = Q.help ? new Set(Q.help) : null;
    // Seçilen kare ve parmağın altındaki kare.
    const ring = (i, col, k = 1) => { const p = this.harvestAt(i, P); x.beginPath(); x.roundRect(p.x - S * .46, p.y - S * .46, S * .92, S * .92, S * .2); x.strokeStyle = '#1c143090'; x.lineWidth = S * .1; x.stroke(); x.strokeStyle = col; x.lineWidth = S * .055 * k; x.stroke(); };
    if (Q.on >= 0 && Q.on !== Q.pick && !Q.end) ring(Q.on, '#ffffffc0');
    x.save(); x.beginPath(); x.rect(P.x - S * .1, P.y - S * .02, P.s + S * .2, P.s + S * .1); x.clip();
    for (const b of Q.beams) { const a = 1 - b.t; if (b.all) { x.fillStyle = `rgba(255,240,150,${a * .5})`; x.fillRect(P.x, P.y, P.s, P.s); continue; } for (const [u, v, w, h] of [[P.x, Y(b.y) - S * .36 * a, P.s, S * .72 * a], [X(b.x) - S * .36 * a, P.y, S * .72 * a, P.s]]) { x.fillStyle = `rgba(190,245,255,${a * .85})`; x.fillRect(u, v, w, h); } }
    for (const c of Q.cells) {
      const i = c.y * n + c.x, sel = i === Q.pick, squash = c.land < .22 ? Math.sin(c.land / .22 * Math.PI) * .12 : 0, shy = Q.phase === 'karış' ? Math.sin(t * 34 + c.id) * .07 : 0, call = help?.has(i) ? Math.sin(Q.idle * 7) : 0; if (c.Y < -1.2) continue;
      this.harvestCrop(x, c.k, X(c.X + shy), Y(c.Y) + squash * S * .3 - (sel ? S * .06 : 0) - Math.abs(call) * S * .06, S * (sel ? 1.12 : 1) * (1 + (call > 0 ? call * .06 : 0)), { squash, a: call * .12 + (sel ? Math.sin(t * 9) * .08 : 0), wet: c.wet, t });
    }
    x.restore();
    if (Q.pick >= 0) { ring(Q.pick, '#ffd21f', 1.3); if (cam) for (const j of [Q.pick - 1, Q.pick + 1, Q.pick - n, Q.pick + n]) if (j >= 0 && j < n * n && beside(Q.pick, j, n)) { const a = this.harvestAt(Q.pick, P), b = this.harvestAt(j, P), k = .52 + .05 * Math.sin(t * 7), z = S * .13; x.save(); x.translate(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k); x.rotate(Math.atan2(b.y - a.y, b.x - a.x)); x.beginPath(); x.moveTo(z, 0); x.lineTo(-z * .4, -z); x.lineTo(-z * .4, z); x.closePath(); x.strokeStyle = INK; x.lineWidth = z * .5; x.stroke(); x.fillStyle = '#ffd21f'; x.fill(); x.restore(); } }
    // Robot ve sepeti: toplanan ürünler sepete uçar.
    const B = P.bot, sad = Q.sad < 1.7, glad = Q.end || Q.happy < .9, bx = B.x + B.z * .34, by = B.y + B.z * .3, bs = B.z * .56; this.roomsBot(x, sad ? 'robot-uzgun' : glad ? 'robot-sevinc' : Q.phase === 'karış' || Q.idle > 4 ? 'robot-dusun' : 'robot-merhaba', B.x - B.z * .1, B.y, B.z, { t, seed: 1, jump: glad ? Math.abs(Math.sin(t * 8)) * .06 : 0 });
    const hit = Q.fly.some(f => f.t > .85) ? 1.07 : 1; x.drawImage(sprite('hasat'), bx - bs * hit / 2, by - bs * hit / 2, bs * hit, bs * hit);
    for (const f of Q.fly) { if (f.t < 0) { this.harvestCrop(x, f.k, f.x * W, f.y * H, S, { t }); continue; } const u = f.t * f.t * (3 - 2 * f.t), a = f.x * W, b = f.y * H; this.harvestCrop(x, f.k, a + (bx - a) * u, b + (by - bs * .2 - b) * u - Math.sin(u * Math.PI) * U * .1, S * (1 - .5 * u), { a: f.t * 5, t, bare: true }); }
    if (Q.need && !Q.end) this.harvestList(x, P.list); if (!Q.end) this.harvestFinger(x, P);
    const say = this.harvestWord(); if (say) boardText(x, say, P.text, sad ? '#ffd0d6' : '#fff'); x.restore();
  },
  harvestFinger(x, P) { const Q = this.harvest_, p = Q.tip; if (!p) return; const r = P.c * .17; x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.strokeStyle = INK; x.lineWidth = r * .55; x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = r * .28; x.stroke(); if (Q.hold > 0) { x.beginPath(); x.arc(p.x, p.y, r * 1.5, -TAU / 4, -TAU / 4 + TAU * Q.hold / HOLD); x.strokeStyle = '#ffd21f'; x.lineWidth = r * .45; x.stroke(); } },
  harvestCrop(x, k, X, Y, S, { a = 0, squash = 0, wet = false, t = 0, bare = false } = {}) {
    const z = S * (k === STAR ? .98 : k === 1 ? 1.08 : k === 4 ? 1.14 : .98); if (!bare) { x.fillStyle = '#1a0c0458'; x.beginPath(); x.ellipse(X + S * .03, Y + S * .36, S * .32, S * .09, 0, 0, TAU); x.fill(); }
    if (wet || k === STAR) { const g = x.createRadialGradient(X, Y, S * .15, X, Y, S * .56), p = .75 + .25 * Math.sin(t * 5); g.addColorStop(0, k === STAR ? '#fff6b0' : '#d8fbff'); g.addColorStop(1, '#ffffff00'); x.save(); x.globalAlpha *= p; x.fillStyle = g; x.beginPath(); x.arc(X, Y, S * .56, 0, TAU); x.fill(); x.restore(); }
    x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(sprite(k === STAR ? 'yıldız' : CROPS[k]), -z * (1 + squash) / 2, -z * (1 - squash) / 2, z * (1 + squash), z * (1 - squash)); x.restore();
    if (wet) { x.save(); x.translate(X, Y); for (const r of [0, TAU / 4]) { x.save(); x.rotate(r); for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * S * (.47 + .02 * Math.sin(t * 6)), 0); x.lineTo(d * S * .33, -S * .1); x.lineTo(d * S * .33, S * .1); x.closePath(); x.strokeStyle = INK; x.lineWidth = S * .06; x.stroke(); x.fillStyle = '#7df0ff'; x.fill(); } x.restore(); } x.restore(); }
  },
  // Tahta kasa. Bir kez çizilir; kamerada yarı saydamdır.
  harvestCrate(x, P, cam) {
    const key = [P.s | 0, P.n].join(), m = P.s * .045, w = Math.ceil(P.s + m * 2); if (this.crateKey !== key || !this.crate) {
      this.crateKey = key; const c = this.crate = document.createElement('canvas'); c.width = c.height = w; const y = c.getContext('2d'); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      const wood = (a, b, u, v, tone) => { const across = u > v, g = across ? y.createLinearGradient(0, b, 0, b + v) : y.createLinearGradient(a, 0, a + u, 0); g.addColorStop(0, tone[0]); g.addColorStop(.12, tone[1]); g.addColorStop(.85, tone[1]); g.addColorStop(1, tone[2]); y.save(); y.beginPath(); y.roundRect(a, b, u, v, Math.min(u, v) * .16); y.fillStyle = g; y.fill(); y.clip(); for (let i = 0; i < 16; i++) { const p = rnd(), q = rnd() * 6; y.beginPath(); for (let k = 0; k <= 12; k++) { const s = k / 12, o = Math.sin(s * 5 + q) * Math.min(u, v) * .04; across ? y.lineTo(a + s * u, b + p * v + o) : y.lineTo(a + p * u + o, b + s * v); } y.strokeStyle = rnd() > .5 ? '#3a1c0a2c' : '#ffe0b024'; y.lineWidth = P.s * (.001 + rnd() * .0025); y.stroke(); } y.restore(); };
      y.shadowColor = '#0009'; y.shadowBlur = m * .5; y.fillStyle = '#2a1408'; y.beginPath(); y.roundRect(m * .3, m * .3, w - m * .6, w - m * .6, m); y.fill(); y.shadowColor = 'transparent';
      for (let i = 0; i < P.n; i++) wood(m, m + i * P.c, P.s, P.c - P.s * .004, ['#c08a52', i % 2 ? '#8f5c30' : '#99653a', '#5c3517']);
      for (let i = 0; i < P.n * P.n; i++) { const a = m + (i % P.n + .05) * P.c, b = m + ((i / P.n | 0) + .05) * P.c, z = P.c * .9, g = y.createLinearGradient(0, b, 0, b + z); g.addColorStop(0, '#1c0b0385'); g.addColorStop(.35, '#1c0b0348'); g.addColorStop(1, '#ffe2b030'); y.beginPath(); y.roundRect(a, b, z, z, P.c * .18); y.fillStyle = g; y.fill(); y.strokeStyle = '#2a120660'; y.lineWidth = P.c * .025; y.stroke(); }
      for (const q of [[0, 0, w, m], [0, w - m, w, m], [0, 0, m, w], [w - m, 0, m, w]]) wood(...q, ['#e0ad72', '#b67b45', '#6f4320']);
      for (const a of [m / 2, w - m / 2]) for (const b of [m / 2, w - m / 2]) { const g = y.createRadialGradient(a - m * .06, b - m * .06, 0, a, b, m * .2); g.addColorStop(0, '#fff'); g.addColorStop(1, '#6b6f78'); y.fillStyle = g; y.beginPath(); y.arc(a, b, m * .18, 0, TAU); y.fill(); }
    }
    const was = x.globalAlpha; x.globalAlpha = was * (cam ? .62 : 1); x.drawImage(this.crate, P.x - m, P.y - m); x.globalAlpha = was;
  },
  // Sipariş kutusu: ürün, kalan sayı; biten ürüne yeşil im.
  harvestList(x, L) {
    const Q = this.harvest_, w = L.w / Q.need.length, z = Math.min(L.h * .82, w * .56); x.beginPath(); x.roundRect(L.x - L.w / 2, L.y - L.h / 2, L.w, L.h, L.h * .26); x.fillStyle = '#fff8e8f2'; x.fill(); x.strokeStyle = '#6f4320'; x.lineWidth = L.h * .05; x.stroke();
    Q.need.forEach((q, i) => { const X = L.x - L.w / 2 + (i + .5) * w; this.harvestCrop(x, q.k, X - w * .2, L.y, z, { bare: true }); const f = Math.min(L.h * .46, w * .36); if (q.left) { x.font = `800 ${f}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText(q.left, X + w * .23, L.y + f * .05); } else { x.beginPath(); x.moveTo(X + w * .12, L.y); x.lineTo(X + w * .2, L.y + f * .3); x.lineTo(X + w * .36, L.y - f * .32); x.strokeStyle = '#1fa347'; x.lineWidth = f * .22; x.stroke(); } });
  },
});
