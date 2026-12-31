// Tuğla tüneli: top çubukla tünele yollanır, içeride yüzlerce küçük tuğlayı kırar. Gri duvarlar kırılmaz.
// Kamerada çubuk avucun altında gider ve el tahtanın arkasında kalır. Dokunarak, fareyle ya da ok tuşlarıyla da oynanır.
// Ölçü birimi karedir: tahta COLS x ROWS kare, y = 0 üstte. Tahtanın altındaki boşluğun yüksekliği ekrana göre değişir.
import { GAMES, Game, SPRITES } from './games.js';
import './rooms.js';
import './shapes.js';
import { T, fill } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);
export const COLS = 36, ROWS = 28, WALL = 1, BRICK = 2, GOLD = 3;
const R = .42, STEP = .24, MANY = 14, HOLD = 1.5;

// ---- renkler: her bölümün tuğlaları başka bir resim oluşturur
const C = { r: '#ff4d6a', o: '#ff9a2e', y: '#ffd23f', g: '#3ccf6e', t: '#22c7cf', b: '#3d8bff', p: '#a566ff', k: '#ff7ac8', w: '#f4f7ff', d: '#2b2358' };
const RAIN = [C.r, C.o, C.y, C.g, C.t, C.b, C.p], inside = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const heart = (x, y, cx, cy, s) => { const u = (x - cx) / s, v = (cy - y) / s; return (u * u + v * v - 1) ** 3 - u * u * v ** 3 <= 0; };
export const PAINT = {
  kusak: (x, y) => RAIN[(y - 1) / 26 * 7 | 0], capraz: (x, y) => RAIN[((x + y) / 4 | 0) % 7], dalga: (x, y) => [C.b, C.t, C.w][((y + Math.sin(x / 3) * 1.6) / 2.4 | 0) % 3],
  kalp: (x, y) => heart(x, y, 8.5, 9.5, 5) || heart(x, y, 26.5, 9.5, 5) ? C.r : (x + y) % 2 ? C.k : '#ffa3d9', halka: (x, y) => RAIN[(Math.hypot(x - 17.5, y - 14) / 2.8 | 0) % 7],
  robot: (x, y) => inside(x, y, 12.5, 9.5, 1.8, 2.7) || inside(x, y, 22.5, 9.5, 1.8, 2.7) || inside(x, y, 17.5, 12, 3.6, 2.6) && y > 12.5 ? '#5ff5ee' : inside(x, y, 17.5, 10, 11.5, 6.6) ? C.d : inside(x, y, 17.5, 10.5, 15, 9.6) ? C.w : x === 17 || x === 18 ? C.y : C.t,
  uclu: (x, y) => [[C.r, C.o], [C.g, C.t], [C.b, C.p]][x < 12 ? 0 : x < 24 ? 1 : 2][(y / 3 | 0) % 2], dama: (x, y) => ((x / 3 | 0) + (y / 3 | 0)) % 2 ? C.p : C.y,
  gunbatimi: (x, y) => inside(x, y, 17.5, 15, 8, 8) ? C.y : y > 19 ? (y % 3 ? C.b : C.t) : [C.p, C.k, C.r, C.o][clamp(y / 5 | 0, 0, 3)],
};
// ---- bölümler. Tahta önce tuğla dolar, çevresi duvardır; sonra sırayla: '#' duvar, '.' boşluk, 'o' tuğla (x y en boy), '*' 2x2 altın tuğla (x y),
// '!' boşlukta gidip gelen kırmızı kapı bekçisi (x y en boy: gezdiği yer).
export const LEVELS = [
  { paint: 'kusak', map: '# 12 13 12 15|. 13 13 10 15|* 5 6|* 29 6|* 17 4' },
  { paint: 'capraz', map: '# 8 9 14 19|. 9 10 5 18|. 15 10 6 17|. 9 10 12 3|. 21 16 1 6|! 21 16 1 6|* 28 12|* 17 4|* 4 14' },
  { paint: 'kalp', map: '# 17 1 2 26|# 5 19 8 9|. 6 19 6 9|# 23 19 8 9|. 24 19 6 9|* 8 6|* 26 6|* 3 22|* 32 22' },
  { paint: 'dalga', map: '. 2 27 7 1|. 1 21 34 6|# 1 20 27 1|# 8 13 27 1|# 1 6 27 1|* 31 17|* 4 10|* 30 3|* 12 3' },
  { paint: 'halka', map: '. 14 27 8 1|# 8 7 20 14|o 9 8 18 12|. 14 7 8 1|! 14 7 8 1|* 17 13|* 3 4|* 31 4|* 17 23' },
  { paint: 'robot', map: '# 13 19 10 9|. 14 20 8 8|. 13 20 1 5|. 22 20 1 5|* 17 2|* 3 24|* 31 24|* 9 9' },
  { paint: 'halka', map: '. 30 2 4 26|# 29 6 1 21|. 5 2 29 4|# 5 6 25 1|* 2 15|* 8 9|* 24 22|* 16 15' },
  { paint: 'uclu', map: '# 12 1 1 26|# 23 1 1 26|. 5 27 3 1|. 16 27 4 1|. 28 27 3 1|# 4 21 5 6|. 5 21 3 6|# 15 21 6 6|. 16 21 4 6|# 27 21 5 6|. 28 21 3 6|* 6 5|* 17 5|* 29 5|* 17 12' },
  { paint: 'dama', map: '# 12 8 9 20|. 13 9 3 19|. 17 9 3 18|. 13 9 7 3|. 20 15 1 6|! 20 15 1 6|# 26 5 1 20|# 6 5 1 20|* 30 13|* 3 13|* 16 3|* 23 23' },
  { paint: 'gunbatimi', map: '. 2 27 5 1|# 5 4 26 19|o 6 5 24 17|. 14 4 7 1|! 14 4 7 1|# 11 9 14 9|o 12 10 12 7|. 15 17 6 1|* 17 13|* 8 13|* 27 13|* 2 2|* 32 24' },
];
// Sakinde top düşmez, zemin onu geri yollar; can yoktur. guide: topun ineceği yer önceden görünür. floor: zemin hep kalkanlıdır. gift: hediyeler kaç tuğlada bir düşer.
// Kolayda çubuk geniş, top yavaş, tünele girmeyen top gittikçe daha iyi nişanlanır. slow: çubuğun yanında, fast: tahtanın içinde kare/saniye.
export const RULES = {
  kolay: { plan: [0, 2, 1, 4, 5, 3], pad: 9, slow: 15, fast: 30, help: 4, grow: 2, clear: .88, blast: 1.5, fire: 9, guard: 1, heal: true, guide: true, gift: 90 },
  usta: { plan: [4, 3, 6, 7, 8, 9], pad: 7.5, slow: 18, fast: 36, help: 2, grow: 1, clear: .9, blast: 1.5, fire: 6, guard: 2, gift: 130 },
  sakin: { plan: [0, 2, 5, 1, 9, 3], pad: 12, slow: 11, fast: 26, help: 7, grow: 3, clear: .8, blast: 1.5, fire: 14, guard: 1, guide: true, floor: true, gift: 70 },
};
// Düşen hediyeler: uzun çubuk, bir topu kurtaran kalkan, alevli toplar, fazladan iki top. Sıra, dil dosyalarındaki brickGifts ile aynıdır.
export const GIFTS = ['uzun', 'kalkan', 'alev', 'toplar'];
const LONG = 14, WIDE = 1.45, FLOOR = 1.75;
export function readLevel(k) {
  const g = new Uint8Array(COLS * ROWS).fill(BRICK), gold = [], guards = [], put = (v, x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j * COLS + i] = v; };
  put(WALL, 0, 0, COLS, 1); put(WALL, 0, ROWS - 1, COLS, 1); put(WALL, 0, 0, 1, ROWS); put(WALL, COLS - 1, 0, 1, ROWS);
  for (const s of LEVELS[k].map.split('|')) { const [c, ...n] = s.split(' '), [x, y, w, h] = n.map(Number); if (c === '!') guards.push({ x, y, w, h }); else if (c === '*') { put(GOLD, x, y, 2, 2); gold.push({ x, y }); } else put({ '#': WALL, '.': 0, o: BRICK }[c], x, y, w, h); }
  // Ağızlar: alt duvardaki boşluklar. Çubuk topu bunlara nişanlar.
  const mouths = []; for (let i = 1; i < COLS; i++) if (g[(ROWS - 1) * COLS + i] === 0) { let e = i; while (g[(ROWS - 1) * COLS + e] === 0) e++; mouths.push({ x: (i + e) / 2, half: (e - i) / 2 }); i = e; }
  return { g, gold, guards, mouths, total: g.reduce((n, v) => n + (v >= BRICK), 0) };
}
const goals = id => { const n = RULES[id].plan.reduce((s, k) => s + readLevel(k).total, 0); return [n * .25 | 0, n * .6 | 0, n]; };
GAMES.push({ id: 'brick', icon: 'tuğla', lives: 3, art: ['robot-sevinc', 'robot-merhaba'], behind: true, load: root => import('./brick3d.js').then(m => m.open(root)), modes: Object.keys(RULES).map(id => ({ id, stars: goals(id), ...RULES[id].floor && { def: { lives: 0, calm: true } } })) });
SPRITES.push('tuğla');

Object.assign(Game.prototype, {
  // gap: tahtanın altından çubuğa kaç kare var. Dar ekranda kısalır, uzun telefonda uzar.
  brickPlace() {
    const { U, W, H } = this, tall = H > W, y = tall ? U * .315 : H * .065, room = H * (tall ? .9 : .875) - y, s = Math.max(4, Math.min(W * .96 / COLS, room / (ROWS + 13.5)) | 0), w = s * COLS, gap = clamp(room / s - ROWS - 1.5, 10, 17);
    return { s, w, x: Math.round(tall ? (W - w) / 2 : Math.min((W - w) / 2, W * .725 - w, this.keeperClear(W) > U * .2 ? W - U * .87 - w : W)), y: Math.round(y), gap, pad: ROWS + gap };
  },
  brickLoad(at) {
    const L = readLevel(RULES[this.mode.id].plan[at]), old = this.brick_; L.guards.forEach(o => { o.t = 0; });
    this.brick_ = { ...L, at, k: RULES[this.mode.id].plan[at], left: L.total, balls: [], pad: { x: old?.pad.x ?? COLS / 2, hit: 0 }, hold: 0, dry: 0, miss: 0, run: 0, chips: [], gifts: [], toGift: RULES[this.mode.id].gift * .6 | 0, gave: old?.gave, wide: 0, shield: 0, done: 0, t: 0, dirty: null }; this.brickServe();
    this.banner = { t: T.level.replace('{n}', at + 1), at: this.clock };
  },
  brickServe() { const S = this.brick_; S.hold = HOLD; S.balls = [{ x: S.pad.x, y: 0, vx: 0, vy: 0, held: true, trail: [] }]; },
  // Çubuktan çıkan topun yönü: çubuğun neresine değdiği belirler. Yolu bir ağza yakın düşüyorsa top oraya döner.
  brickAim(b, off, floor = false) {
    const S = this.brick_, M = RULES[this.mode.id], d = Math.max(1, b.y - ROWS), to = b.x + Math.tan(clamp(off, -1, 1) * .95) * d; let best = null;
    for (const m of S.mouths) for (const x of [m.x, -m.x, 2 * COLS - m.x]) { const e = Math.abs(to - x) - m.half; if (!best || e < best.e) best = { e, x, m }; }
    const aim = !floor && best.e < M.help + Math.min(12, S.miss * M.grow) ? best.x + rnd(-.45, .45) * best.m.half : to, l = Math.hypot(aim - b.x, d); b.vx = (aim - b.x) / l * M.slow; b.vy = -d / l * M.slow; b.in = false; b.fire = floor ? 0 : M.fire; S.miss++;
  },
  brickWide() { return RULES[this.mode.id].pad * (this.brick_.wide > 0 ? WIDE : 1); },
  // Top çubuğa hangi noktada inecek? Tahtanın altında yol düzdür, yalnızca yan duvarlardan seker.
  brickLanding(b, P) { const w = COLS - R * 2, u = b.x - R + b.vx * (P.pad - R - b.y) / b.vy, q = ((u % (2 * w)) + 2 * w) % (2 * w); return R + (q > w ? 2 * w - q : q); },
  // Kırılan tuğlalardan arada bir hediye düşer. Aynısı üst üste gelmez.
  brickGift(x, y) {
    const S = this.brick_; if (--S.toGift > 0 || S.done || S.gifts.length > 1) return; S.toGift = RULES[this.mode.id].gift; const from = GIFTS.filter(k => k !== S.gave && !(k === 'kalkan' && (S.shield || RULES[this.mode.id].floor)) && !(k === 'toplar' && S.balls.length > MANY - 2));
    S.gave = from[Math.random() * from.length | 0]; S.gifts.push({ kind: S.gave, x: clamp(x + .5, 2, COLS - 2), y: y + .5, t: 0 });
  },
  brickTake(o, P) {
    const S = this.brick_; if (o.kind === 'uzun') S.wide = LONG; else if (o.kind === 'kalkan') S.shield = 1; else if (o.kind === 'alev') { for (const b of S.balls) b.fire = 12; S.flame = 12; }
    else { for (const a of [-.35, .35]) if (S.balls.length < MANY) { const n = { x: S.pad.x, y: P.pad - R - .1, vx: 0, vy: 0, trail: [] }; this.brickAim(n, a); S.balls.push(n); } S.miss = 0; }
    this.score += 5; const X = P.x + clamp(S.pad.x, 8, COLS - 8) * P.s, Y = P.y + (P.pad - 2) * P.s; this.pops.push({ t: T.brickGifts[GIFTS.indexOf(o.kind)] + ' +5', x: X, y: Y, age: 0, c: '#7dff9b' }); this.burst(P.x + o.x * P.s, P.y + P.pad * P.s, '#ffe27a', 16, .7); this.say('star');
  },
  brickSolid(x, y) {
    const S = this.brick_, hit = []; if (y - R >= ROWS) return x - R < 0 || x + R > COLS ? [-1] : null;
    for (let j = Math.floor(y - R); j <= Math.floor(y + R); j++) for (let i = Math.floor(x - R); i <= Math.floor(x + R); i++) { if (j >= ROWS) { if (i < 0 || i >= COLS) hit.push(-1); continue; } if (i < 0 || j < 0 || i >= COLS) hit.push(-1); else if (S.g[j * COLS + i]) hit.push(j * COLS + i); }
    if (S.guards.some(o => this.brickGuarded(o, x, y))) hit.push(-2); return hit.length ? hit : null;
  },
  brickGuard(o) { const n = RULES[this.mode.id].guard, long = Math.max(o.w, o.h) - n, q = (1 - Math.cos(o.t * 1.5)) / 2 * long; return o.w > o.h ? { x: o.x + q, y: o.y, w: n, h: 1 } : { x: o.x, y: o.y + q, w: 1, h: n }; },
  brickGuarded(o, x, y) { const q = this.brickGuard(o); return x + R > q.x && x - R < q.x + q.w && y + R > q.y && y - R < q.y + q.h; },
  brickCrack(i, b) {
    const S = this.brick_, v = S.g[i]; if (v < BRICK) return; const x = i % COLS, y = i / COLS | 0;
    const drop = (x, y) => { const j = y * COLS + x; if (S.g[j] < BRICK) return; S.g[j] = 0; S.left--; this.score++; S.dirty?.push(j); if (b) this.brickGift(x, y); if (S.chips.length < 160) S.chips.push({ x: x + .5, y: y + .5, vx: rnd(-5, 5), vy: rnd(-9, 0), a: 0, w: rnd(-9, 9), c: v === GOLD ? '#ffd23f' : PAINT[LEVELS[S.k].paint](x, y), t: 0 }); };
    S.dry = 0; S.run++; this.series = S.run; this.bestSeries = Math.max(this.bestSeries, S.run);
    if (v === BRICK) {
      // Çarpılan tuğla komşularını da götürür; blast 1.5 çevresindeki sekizi, 1 dört yanındakileri.
      const r = RULES[this.mode.id].blast; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) if (Math.hypot(p, q) <= r && S.g[(y + q) * COLS + x + p] === BRICK) drop(x + p, y + q);
      if (this.clock - (S.rang ?? -9) > .055) { S.rang = this.clock; this.chime([0, 2, 4, 7, 9, 12, 14, 16][S.run % 8], .28); } return;
    }
    // Altın tuğla: dördü birden kırılır, topa iki top daha katılır.
    const o = S.gold.find(o => x >= o.x && x < o.x + 2 && y >= o.y && y < o.y + 2), P = this.brickPlace(); for (const [a, c] of [[0, 0], [1, 0], [0, 1], [1, 1]]) drop(o.x + a, o.y + c); this.burst(P.x + (o.x + 1) * P.s, P.y + (o.y + 1) * P.s, '#ffe27a', 24); this.say('star');
    if (b) for (const a of [-.6, .6]) if (S.balls.length < MANY) S.balls.push({ ...b, vx: b.vx * Math.cos(a) - b.vy * Math.sin(a), vy: b.vx * Math.sin(a) + b.vy * Math.cos(a), trail: [] });
  },
  // Duvardan seken topun yolu boşsa, yansıma yönüne en yakın tuğla gören yön seçilir; top boş odada oyalanmaz.
  brickSeek(b, k) {
    const S = this.brick_, V = Math.hypot(b.vx, b.vy), a = Math.atan2(b.vy, b.vx), sign = Math.sign(k === 'x' ? b.vx : b.vy);
    for (const d of [0, .2, -.2, .4, -.4, .65, -.65, .9, -.9, 1.2, -1.2]) {
      const u = Math.cos(a + d), v = Math.sin(a + d); if ((k === 'x' ? u : v) * sign < .15 || Math.abs(v) < .2) continue;
      for (let n = 1, hit; n < 60; n++) { if (b.y + v * n * .6 > ROWS) break; hit = this.brickSolid(b.x + u * n * .6, b.y + v * n * .6); if (!hit) continue; if (hit.some(i => i >= 0 && S.g[i] >= BRICK)) { b.vx = u * V; b.vy = v * V; return; } break; }
    }
  },
  brickMove(b, dt, P) {
    const S = this.brick_, M = RULES[this.mode.id], up = b.y < ROWS, V = Math.hypot(b.vx, b.vy) || 1, want = V + ((up ? M.fast : M.slow) - V) * (1 - Math.exp(-dt * 8)); if (up && !b.in) { b.in = true; S.miss = 0; }
    // Çok yatay ya da çok dik giden top aynı yolda gidip gelir; yönü biraz düzeltilir.
    let a = Math.atan2(b.vy, b.vx); if (Math.abs(Math.sin(a)) < .2) a = Math.atan2((b.vy < 0 ? -1 : 1) * .24, Math.sign(b.vx) || 1); b.vx = Math.cos(a) * want; b.vy = Math.sin(a) * want;
    const n = Math.ceil(want * dt / STEP) || 1, h = dt / n, stuck = !!this.brickSolid(b.x, b.y);
    for (let s = 0; s < n; s++) {
      for (const [k, v] of [['x', 'vx'], ['y', 'vy']]) {
        const was = b[k]; b[k] += b[v] * h; const hit = this.brickSolid(b.x, b.y); if (!hit) continue;
        // Üstüne kapı bekçisi gelen top sıkışmaz, içinden çıkana kadar yürür.
        if (stuck && hit.every(i => i === -2)) continue;
        // Çubuktan yeni çıkan top alevlidir: ilk tuğlaları durmadan deler, böylece içeriye girer.
        if (b.fire > 0 && hit.every(i => i >= 0 && S.g[i] >= BRICK)) { b.fire--; for (const i of hit) this.brickCrack(i, b); continue; }
        b[k] = was; b[v] *= -1; const t = rnd(-1, 1) * (S.dry > 5 ? .7 : .05), c = Math.cos(t), q = Math.sin(t); [b.vx, b.vy] = [b.vx * c - b.vy * q, b.vx * q + b.vy * c];
        if (S.dry > .5 && b.y < ROWS && hit.every(i => i < 0 || S.g[i] === WALL)) this.brickSeek(b, k);
        for (const i of hit) if (i >= 0) this.brickCrack(i, b); if (hit.every(i => i < 0 || S.g[i] === WALL) && this.clock - (S.knock ?? -9) > .09) { S.knock = this.clock; this.say('tick', .35); }
      }
      if (b.vy > 0 && b.y + R >= P.pad && b.y - R < P.pad + 1.1 && Math.abs(b.x - S.pad.x) < this.brickWide() / 2 + R) { b.y = P.pad - R; const off = (b.x - S.pad.x) / (this.brickWide() / 2); this.brickAim(b, off); if (S.flame > b.fire) b.fire = S.flame; S.flame = 0; S.pad.hit = 1; S.run = 0; this.say('bounce'); return; }
      // Kalkan düşen topu bir kez geri yollar. Sakin sürümde zemin hep geri yollar ama topu tünele nişanlamaz.
      if (b.vy > 0 && b.y + R >= P.pad + FLOOR && (M.floor || S.shield)) { b.y = P.pad + FLOOR - R; if (!M.floor) S.shield = 0; this.brickAim(b, rnd(-1, 1), M.floor); S.saved = this.clock; this.say(M.floor ? 'tick' : 'pop'); return; }
    }
    b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 7) b.trail.shift();
  },
  brick(dt, hands) {
    this.stars = this.mode.stars; if (!this.brick_) this.brickLoad(0); const S = this.brick_, M = RULES[this.mode.id], P = this.brickPlace(); S.t += dt; S.pad.hit = Math.max(0, S.pad.hit - dt * 5);
    // Çubuk: tuşlar iter, el ya da parmak doğrudan götürür. Birden çok elde çubuğa yakın olan geçerlidir.
    const k = this.pushed ? this.pushed[0].x + this.pushed[1].x : 0, half = this.brickWide() / 2, at = h => ((this.touch ? h.l[8].x : h.c.x) - P.x) / P.s, h = [...hands].sort((a, b) => Math.abs(at(a) - S.pad.x) - Math.abs(at(b) - S.pad.x))[0];
    if (k) S.pad.x += Math.sign(k) * 34 * dt; else if (h) S.pad.x += (at(h) - S.pad.x) * (1 - Math.exp(-dt * 26)); S.pad.x = clamp(S.pad.x, half, COLS - half);
    for (const o of S.guards) o.t += dt; for (const c of S.chips) { c.t += dt; c.vy += 40 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.w * dt; } S.chips = S.chips.filter(c => c.t < .7); S.wide = Math.max(0, S.wide - dt);
    if (S.done) { this.brickEnd(dt); return; }
    for (const b of S.balls) if (b.held) { b.x = S.pad.x; b.y = P.pad - R; } else { b.y = Math.min(b.y, P.pad + 6); this.brickMove(b, dt, P); }
    for (const o of S.gifts) { o.t += dt; o.y += (o.y < ROWS ? 13 : 9) * dt; if (o.y > P.pad - .6 && o.y < P.pad + 1.4 && Math.abs(o.x - S.pad.x) < half + 1.2) { o.got = true; this.brickTake(o, P); } } S.gifts = S.gifts.filter(o => !o.got && o.y < P.pad + 2.5);
    if (S.hold > 0 && (S.hold -= dt) <= 0) for (const b of S.balls) if (b.held) { b.held = false; this.brickAim(b, 0); this.say('go'); }
    S.balls = S.balls.filter(b => b.y < P.pad + 4);
    // İçerideki top uzun süre tuğla bulamazsa yakınındaki birkaç tuğla kendiliğinden kırılır; bölüm hep biter.
    const inner = S.balls.find(b => b.y < ROWS); if (inner) S.dry += dt; if (inner && S.dry > 9) { const near = []; S.g.forEach((v, i) => { if (v >= BRICK) near.push([Math.hypot(i % COLS + .5 - inner.x, (i / COLS | 0) + .5 - inner.y), i]); }); near.sort((a, b) => a[0] - b[0]); for (const [, i] of near.slice(0, 24)) this.brickCrack(i, null); S.dry = 4; this.say('pop'); }
    if (S.left <= S.total * (1 - M.clear)) { S.done = .001; S.run = 0; S.gifts = []; this.say('level'); return; }
    if (!S.balls.length) { S.run = 0; this.lose(); if (!this.over) { S.gifts = []; S.wide = 0; this.brickServe(); } }
  },
  // Bölüm sonu: kalan tuğlalar alttan yukarı dalga dalga dökülür, robot sevinir.
  brickEnd(dt) {
    const S = this.brick_, M = RULES[this.mode.id]; S.done += dt; S.balls = []; const row = ROWS - S.done / .9 * ROWS;
    if (S.left) { S.g.forEach((v, i) => { if (v >= BRICK && (i / COLS | 0) >= row) this.brickCrack(i, null); }); if (!S.left) { this.say('cheer'); this.confetti(); this.confetti(); if (this.lives > 0) { this.score += this.lives * 10; this.pops.push({ t: fill(T.brickLives, { n: this.lives * 10 }), x: this.W / 2, y: this.H * .72, age: 0, life: 1.8, c: '#7dff9b' }); } if (M.heal && this.lives < this.def.lives) this.lives++; } }
    if (S.done > 2.9) { if (S.at + 1 >= M.plan.length) this.finish(); else this.brickLoad(S.at + 1); }
  },

  // ---- çizim
  brickDraw(x) {
    const S = this.brick_; if (!S || this.over) return; const { U, W, H } = this, P = this.brickPlace(), M = RULES[this.mode.id], { s } = P, X = u => P.x + u * s, Y = v => P.y + v * s, low = Y(P.pad + 1.4), t = this.clock;
    x.save(); if (this.touch && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1a63'); g.addColorStop(1, '#120a30'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    const scene = this.view?.scene?.bricks ? this.view.scene : null, pad = S.wide > 0 && S.wide < 2 && Math.sin(t * 16) < 0 ? M.pad : this.brickWide();
    if (scene) { scene.seat(P, W, H, !this.touch); scene.draw(x, { S, W, H, cam: !this.touch, t, dt: this.brickSeen_ === undefined ? 0 : t - this.brickSeen_, wide: pad, guards: S.guards.map(o => this.brickGuard(o)), between: () => { this.handsBehind?.(x); x.globalAlpha = .3; x.fillStyle = '#0d0826'; x.fillRect(P.x, P.y, P.w, low - P.y); x.globalAlpha = 1; } }); this.brickSeen_ = t; } else {
    x.globalAlpha = this.touch ? .55 : .62; x.fillStyle = '#0d0826'; x.fillRect(P.x, P.y, P.w, low - P.y); x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el: tahtanın önünde, tuğlaların, topun ve çubuğun arkasında
    // El biraz karartılır; beyaz top ve çubuk önünde kolay seçilir.
    if (!this.touch) { x.globalAlpha = .38; x.fillStyle = '#0d0826'; x.fillRect(P.x, P.y, P.w, low - P.y); x.globalAlpha = 1; }
    x.fillStyle = '#8d86b8'; for (const u of [P.x, P.x + P.w - s * .3]) x.fillRect(u, Y(ROWS), s * .3, low - Y(ROWS));
    // Yüzlerce kare her seferinde yeniden çizilmez: bölüm bir kez hazırlanır, kırılan kare silinir.
    if (S.s !== s || !S.pic) { S.s = s; S.pic = this.brickPaint(s); S.dirty = []; } if (S.dirty.length) { const c = S.pic.getContext('2d'); for (const i of S.dirty) c.clearRect(i % COLS * s, (i / COLS | 0) * s, s, s); S.dirty = []; } x.drawImage(S.pic, P.x, P.y); }
    // Üstteki çizgi, bölümün ne kadarının bittiğini gösterir.
    const f = clamp((1 - S.left / S.total) / M.clear, 0, 1), bh = Math.max(4, s * .55); x.fillStyle = '#0d0826c0'; x.fillRect(P.x, P.y - bh - 3, P.w, bh); x.fillStyle = f >= 1 ? '#3ed35c' : '#ff5a6e'; x.fillRect(P.x, P.y - bh - 3, P.w * f, bh);
    if (!scene) for (const o of S.guards) { const q = this.brickGuard(o), g = s * .06; x.fillStyle = INK; x.fillRect(X(q.x), Y(q.y), q.w * s, q.h * s); x.fillStyle = '#ff2e4d'; x.fillRect(X(q.x) + g, Y(q.y) + g, q.w * s - g * 2, q.h * s - g * 2); x.fillStyle = '#ffffff70'; x.fillRect(X(q.x) + g, Y(q.y) + g, q.w * s - g * 2, s * .18); }
    if (!scene) for (const c of S.chips) { x.save(); x.globalAlpha = 1 - c.t / .7; x.translate(X(c.x), Y(c.y)); x.rotate(c.a); x.fillStyle = c.c; x.fillRect(-s * .36, -s * .36, s * .72, s * .72); x.restore(); } x.globalAlpha = 1;
    // Kalkan: çubuğun altındaki parlak çizgi.
    if (M.floor || S.shield) { const y = Y(P.pad + FLOOR), lit = Math.max(0, 1 - (t - (S.saved ?? -9)) * 3); x.strokeStyle = lit ? '#fff' : '#5ff5ee'; x.globalAlpha = .55 + .15 * Math.sin(t * 4) + lit * .3; x.lineWidth = s * (.32 + lit * .3); x.beginPath(); x.moveTo(P.x, y); x.lineTo(P.x + P.w, y); x.stroke(); x.globalAlpha = 1; }
    // Topun ineceği yer.
    if (M.guide && !S.done) { const b = S.balls.filter(b => !b.held && b.vy > 0 && b.y >= ROWS && b.y < P.pad - 1).sort((a, b) => b.y - a.y)[0]; if (b) { const u = X(this.brickLanding(b, P)), v = Y(P.pad - .1); x.fillStyle = '#ffcb2e'; x.globalAlpha = .85; x.beginPath(); x.moveTo(u, v); x.lineTo(u - s * .8, v - s * 1.3); x.lineTo(u + s * .8, v - s * 1.3); x.fill(); x.globalAlpha = 1; } }
    for (const o of S.gifts) this.brickGiftDraw(x, o, X(o.x), Y(o.y), s * 1.35);
    // Çubuk ve bekleyen topun geri sayımı. Uzun çubuk süresi bitmeden yanıp söner.
    if (!scene) { const pw = pad * s, px = X(S.pad.x), py = Y(P.pad) + S.pad.hit * s * .25, ph = s * 1.05; x.fillStyle = '#0006'; x.beginPath(); x.roundRect(px - pw / 2, py + s * .3, pw, ph, ph / 2); x.fill(); const g = x.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#ff9aa6'); g.addColorStop(.45, '#ff4d63'); g.addColorStop(1, '#c81f3c'); x.fillStyle = g; x.strokeStyle = '#fff'; x.lineWidth = Math.max(1.5, s * .14); x.beginPath(); x.roundRect(px - pw / 2, py, pw, ph, ph / 2); x.fill(); x.stroke(); }
    for (const b of S.balls) {
      const r = s * .56; if (scene) { const g = x.createRadialGradient(X(b.x), Y(b.y), r * .8, X(b.x), Y(b.y), r * 2.6), k = b.fire > 0 ? '255,150,40' : '120,240,255'; g.addColorStop(0, `rgba(${k},.5)`); g.addColorStop(1, `rgba(${k},0)`); x.fillStyle = g; x.beginPath(); x.arc(X(b.x), Y(b.y), r * 2.6, 0, TAU); x.arc(X(b.x), Y(b.y), r * .9, 0, TAU, true); x.fill(); } else { b.trail.forEach((q, i) => { x.globalAlpha = (i + 1) / b.trail.length * .32; x.fillStyle = b.fire > 0 ? '#ff9a2e' : '#7ff3ff'; x.beginPath(); x.arc(X(q.x), Y(q.y), r * (.35 + .5 * i / b.trail.length), 0, TAU); x.fill(); }); x.globalAlpha = 1;
      x.fillStyle = b.fire > 0 ? '#ff9a2e80' : '#7ff3ff45'; x.beginPath(); x.arc(X(b.x), Y(b.y), r * 1.8, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X(b.x), Y(b.y), r, 0, TAU); x.fill(); }
      if (b.held) { const e = clamp(1 - S.hold / HOLD, 0, 1); x.strokeStyle = '#ffcb2e'; x.lineWidth = s * .3; x.beginPath(); x.arc(X(b.x), Y(b.y), s * 1.7, -TAU / 4, -TAU / 4 + TAU * e); x.stroke(); x.setLineDash([s * .5, s * .7]); x.lineWidth = s * .16; x.globalAlpha = .7; x.beginPath(); x.moveTo(X(b.x), Y(b.y - 2.2)); x.lineTo(X(b.x), Y(ROWS)); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; }
    }
    if (!scene && S.done > .9) { const e = clamp((S.done - .9) * 4, 0, 1); this.roomsBot(x, 'robot-sevinc', X(COLS / 2), Y(ROWS / 2), Math.min(U * .42, P.w * .6) * e, { t, seed: 1, jump: Math.abs(Math.sin(t * 7)) * .1 }); }
    x.restore();
  },
  brickGiftDraw(x, o, X, Y, r) {
    x.save(); x.translate(X, Y); x.rotate(Math.sin(o.t * 5) * .12); x.lineCap = x.lineJoin = 'round'; x.fillStyle = '#ffffff40'; x.beginPath(); x.arc(0, 0, r * 1.35, 0, TAU); x.fill(); x.fillStyle = { uzun: '#ff4d63', kalkan: '#12a7b8', alev: '#ff8a1e', toplar: '#7a4dff' }[o.kind]; x.strokeStyle = '#fff'; x.lineWidth = r * .16; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath();
    if (o.kind === 'uzun') { x.roundRect(-r * .62, -r * .13, r * 1.24, r * .26, r * .13); x.fill(); x.lineWidth = r * .13; x.beginPath(); for (const d of [-1, 1]) { x.moveTo(d * r * .28, -r * .5); x.lineTo(d * r * .58, -r * .5); x.moveTo(d * r * .28, r * .5); x.lineTo(d * r * .58, r * .5); } x.stroke(); }
    else if (o.kind === 'kalkan') { x.moveTo(0, -r * .62); x.lineTo(r * .5, -r * .4); x.quadraticCurveTo(r * .52, r * .3, 0, r * .64); x.quadraticCurveTo(-r * .52, r * .3, -r * .5, -r * .4); x.fill(); }
    else if (o.kind === 'alev') { x.moveTo(0, -r * .7); x.bezierCurveTo(r * .1, -r * .3, r * .55, -r * .1, r * .42, r * .3); x.bezierCurveTo(r * .3, r * .68, -r * .3, r * .68, -r * .42, r * .3); x.bezierCurveTo(-r * .5, 0, -r * .15, -r * .1, 0, -r * .7); x.fill(); }
    else for (const [a, b] of [[0, -.34], [-.36, .26], [.36, .26]]) { x.beginPath(); x.arc(a * r, b * r, r * .24, 0, TAU); x.fill(); }
    x.restore();
  },
  brickPaint(s) {
    const S = this.brick_, c = document.createElement('canvas'); c.width = COLS * s; c.height = ROWS * s; const x = c.getContext('2d'), g = Math.max(1, Math.round(s * .08)), paint = PAINT[LEVELS[S.k].paint];
    const block = (u, v, n, f) => { const a = u * s, b = v * s, w = n * s - g; x.fillStyle = INK; x.fillRect(a, b, n * s, n * s); x.fillStyle = f; x.fillRect(a, b, w, w); x.fillStyle = '#ffffff55'; x.fillRect(a, b, w, Math.max(1, s * .16)); x.fillStyle = '#00000038'; x.fillRect(a, b + w - Math.max(1, s * .16), w, Math.max(1, s * .16)); };
    S.g.forEach((v, i) => { const u = i % COLS, w = i / COLS | 0; if (v === WALL) block(u, w, 1, '#9b96bd'); else if (v === BRICK) block(u, w, 1, paint(u, w)); });
    for (const o of S.gold) if (S.g[o.y * COLS + o.x] === GOLD) { block(o.x, o.y, 2, '#ffc21f'); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - TAU / 4, r = s * (i % 2 ? .34 : .76); x.lineTo((o.x + 1) * s + Math.cos(a) * r, (o.y + 1) * s + Math.sin(a) * r); } x.fill(); }
    return c;
  },
});
