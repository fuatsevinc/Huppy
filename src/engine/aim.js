// Renkli balon atışı: nişan al, at, aynı renkten en az üç balon yan yana gelince patlar.
// Kamerayla parmak ucu nişan alır, kısa süre sabit durunca atar. Kamerasız: bas, nişan al, bırakınca atar.
import { T, fill } from '../i18n/oyun.js';
import { GAMES, Game, sprite } from './games.js';
import './more.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0];
// colors: ilk tahtadaki renk sayısı, misses: ilk bölümde kaç boşa atıştan sonra yeni sıra iner (0: hiç inmez), far: nişan çizgisinin görünen payı.
// robots: bölüm, asılı kalan robotların hepsi kurtulunca biter. floor: can gitmez, bu kadar tahta sonra oyun biter. cols ve limit: tahtanın eni ve dolabileceği sıra.
GAMES.push({ id: 'aim', icon: 'atış', lives: 3, load: root => import('./aim3d.js').then(m => m.open(root)), art: ['robot-merhaba', 'robot-sevinc', 'robot-uzgun', 'robot-dusun'], modes: [{ id: 'kolay', colors: 3, misses: 7, far: 1, stars: [80, 300, 600] }, { id: 'orta', colors: 4, misses: 6, far: 1, stars: [80, 300, 600] }, { id: 'zor', colors: 5, misses: 5, far: .45, stars: [60, 200, 450] }, { id: 'kurtar', how: 'aimSave', robots: true, colors: 4, misses: 7, far: 1, stars: [100, 350, 700] }, { id: 'sakin', def: { lives: 0, calm: true }, floor: 6, cols: 7, limit: 7, colors: 3, misses: 0, far: 1, stars: [100, 220, 330] }] });

const STEP = Math.sqrt(3) / 2, SIDE = 1.25;   // SIDE: nişanın yana en çok açılması, radyan
const PAINT = ['#ff3d5a', '#1e7bff', '#ffcb2e', '#1fc24a', '#b14bff', '#ff8a14'];
// Renklerden sonraki sayılar: gökkuşağı değdiği bütün renk kümelerini, bomba iki balon çevresini patlatır; robot patlamaz, düşünce kurtulur.
export const RAINBOW = 6, BOMB = 7, ROBOT = 8;
const tint = k => PAINT[k] || '#ffffff', FINE = { cols: 9, limit: 9 };
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

// Tahta: rows[sıra][sütun] renk sayısı ya da null. odd: ilk sıra yarım balon sağda mı? Ekran ölçüsünden bağımsızdır, telefon dönünce olduğu gibi taşınır.
export const shifted = (B, r) => (r + B.odd) % 2;
export const around = (B, r, c) => { const s = shifted(B, r); return [[r, c - 1], [r, c + 1], [r - 1, c - 1 + s], [r - 1, c + s], [r + 1, c - 1 + s], [r + 1, c + s]].filter(([a, b]) => a >= 0 && b >= 0 && b < (B.cols || 9)); };
const cell = (B, r, c) => B.rows[r]?.[c] ?? null;
const flood = (B, from, ok) => { const seen = new Map(from.map(p => [p.join(), p])), list = [...from]; for (const [r, c] of list) for (const n of around(B, r, c)) if (!seen.has(n.join()) && cell(B, ...n) !== null && ok(...n)) { seen.set(n.join(), n); list.push(n); } return seen; };
export const sameColor = (B, r, c) => { const k = cell(B, r, c); return [...flood(B, [[r, c]], (a, b) => cell(B, a, b) === k).values()]; };
// Konan balonun patlatacakları. Boş dönerse atış boşa gitmiştir.
export function hits(B, r, c) {
  const k = cell(B, r, c), out = new Map([[r + ',' + c, [r, c]]]), add = l => l.forEach(p => out.set(p.join(), p));
  if (k === RAINBOW) for (const n of around(B, r, c)) { if (cell(B, ...n) !== null && cell(B, ...n) < RAINBOW) add(sameColor(B, ...n)); }
  else if (k === BOMB) { const ring = around(B, r, c); add([...ring, ...ring.flatMap(n => around(B, ...n))].filter(n => cell(B, ...n) !== null)); }
  else { const l = sameColor(B, r, c); if (l.length < 3) return []; add(l); }
  return [...out.values()];
}
export const robots = B => B.rows.flat().filter(k => k === ROBOT).length;
// Tavana bağlı olmayanlar düşer.
export const loose = B => { const held = flood(B, (B.rows[0] || []).flatMap((k, c) => k === null ? [] : [[0, c]]), () => true); return B.rows.flatMap((row, r) => row.flatMap((k, c) => k === null || held.has(r + ',' + c) ? [] : [[r, c]])); };
const trim = B => { while (B.rows.length && B.rows.at(-1).every(k => k === null)) B.rows.pop(); };
// Yeni sıradaki balonlar sık sık yanındakinin rengini alır; böylece hazır kümeler olur.
function fresh(colors, under, cols) { const row = []; for (let c = 0; c < cols; c++) { const near = [row[c - 1], under?.[c]].filter(k => k != null && k < colors); row.push(near.length && Math.random() < .55 ? pickOne(near) : Math.random() * colors | 0); } return row; }
export function newBoard(mode, stage) {
  const { cols, limit } = { ...FINE, ...mode }, colors = Math.min(PAINT.length, mode.colors + (mode.floor ? 0 : (stage > 2) + (stage > 5))), B = { rows: [], odd: 0, colors, stage, miss: 0, slide: 0, cols, limit };
  for (let i = mode.floor ? Math.min(4, 2 + stage) : Math.min(6, 3 + stage); i--;) B.rows.push(fresh(colors, B.rows.at(-1), cols));
  if (mode.robots) for (let n = Math.min(5, 1 + stage); robots(B) < n;) hang(B, 1, B.rows.length); B.cur = nextColor(B); B.next = nextColor(B); return B;
}
// Robotu verilen sıralardan birinde, başka robota değmeyen bir balonun yerine koyar.
function hang(B, from, to) {
  const all = B.rows.flatMap((row, r) => r < from || r >= to ? [] : row.flatMap((k, c) => k !== null && k < RAINBOW ? [[r, c]] : [])), free = all.filter(p => !around(B, ...p).some(n => cell(B, ...n) === ROBOT)); if (!all.length) return false;
  const [r, c] = pickOne(free.length ? free : all); B.rows[r][c] = ROBOT; return true;
}
// Atılacak renk yalnızca tahtada kalan renklerdendir.
function nextColor(B) { const left = B.rows.flat().filter(k => k !== null && k < RAINBOW); return left.length ? pickOne([...new Set(left)]) : Math.random() * B.colors | 0; }

Object.assign(Game.prototype, {
  // Ölçüler: d balon çapı, L atıcının yeri, x0 ve x1 yan duvarlar.
  aimPlace() {
    const { U, W, H, touch } = this, { cols, limit } = { ...FINE, ...this.mode }, tall = H > W, d = Math.min(W / (cols + .5), H * (tall ? (touch ? .062 : .052) : touch ? .087 : .08) * 9 / limit), wide = d * (cols + .5), top = tall ? Math.max(U * .31, H * .13) : H * .02;
    // Yatay ekranda tahta biraz solda durur: sağ üstte oyun düğmeleri var. Kamerada alt ortada çekim düğmesi olduğu için atıcı daha yukarıdadır.
    const mid = tall ? W / 2 : W * .43; return this.place ||= { d, top, x0: mid - wide / 2, x1: mid + wide / 2, line: top + d * (STEP * (limit - 1) + 1.05), L: { x: mid, y: H - U * (tall ? (touch ? .17 : .33) : touch ? .105 : .205) } };
  },
  aimAt(r, c) { const P = this.aimPlace(), B = this.board; return { x: P.x0 + P.d * (c + .5 + shifted(B, r) / 2), y: P.top + P.d * (.5 + (r - B.slide) * STEP) }; },
  // Balonun yolu: duvardan seker, bir balona ya da tavana değince durur. Dönen: yolun noktaları ve konacağı göz.
  aimPath(angle) {
    const { d, top, x0, x1, L } = this.aimPlace(), B = this.board, s = d * .2, balls = B.rows.flatMap((row, r) => row.flatMap((k, c) => k === null ? [] : [this.aimAt(r, c)])), pts = [{ ...L }]; let { x, y } = L, vx = Math.sin(angle), vy = -Math.cos(angle);
    for (let i = 0; i < 900; i++) {
      x += vx * s; y += vy * s; if (x < x0 + d / 2 && vx < 0) { x = 2 * (x0 + d / 2) - x; vx = -vx; } else if (x > x1 - d / 2 && vx > 0) { x = 2 * (x1 - d / 2) - x; vx = -vx; }
      pts.push({ x, y }); if (y <= top + d / 2 || balls.some(b => (b.x - x) ** 2 + (b.y - y) ** 2 < (d * .86) ** 2)) break;
    }
    return { pts, s, spot: this.aimSpot(x, y) };
  },
  // Durduğu yere en yakın, tavana ya da bir balona bitişik boş göz.
  aimSpot(x, y) {
    const B = this.board; let best = null, bd = 1 / 0;
    for (let r = 0; r <= B.rows.length; r++) for (let c = 0; c < B.cols; c++) { if (cell(B, r, c) !== null || r && !around(B, r, c).some(n => cell(B, ...n) !== null)) continue; const p = this.aimAt(r, c), q = (p.x - x) ** 2 + (p.y - y) ** 2; if (q < bd) { bd = q; best = [r, c]; } }
    return best;
  },
  // Bölümler ilerledikçe hata payı azalır.
  aimMisses() { return this.mode.misses && Math.max(3, this.mode.misses - (this.board.stage >> 1)); },
  aimMood(name, s = 1.6) { this.face_ = { name, till: this.clock + s }; },
  // Üçüncü ve altıncı seride sıraya özel balon girer.
  aimGift() {
    const B = this.board, k = this.series % 6 === 3 ? RAINBOW : this.series && this.series % 6 === 0 ? BOMB : null, slot = ['next', 'cur'].find(n => B[n] < RAINBOW), { L, d } = this.aimPlace(); if (k === null || !slot) return;
    B[slot] = k; this.swapped = 0; this.pops.push({ t: T.aimGifts[k - RAINBOW], x: L.x, y: L.y - d * 2.2, age: -.6, c: k === BOMB ? '#ffb45a' : '#7dffea' }); this.say('star');
  },
  // Robot kurtulur: bir balona tutunup yükselir.
  aimFree(p) { this.falls.push({ ...p, k: ROBOT, up: true, seed: Math.random() * 6, vx: 0, vy: 0 }); this.gain(10, p.x, p.y); this.burst(p.x, p.y, '#7dffea', 18, 1.1); this.aimMood('robot-sevinc', 2.5); this.say('star'); },
  aimFire() { const B = this.board; this.ball_ = { k: B.cur, ...this.aimPath(this.angle), go: 0 }; B.cur = B.next; B.next = nextColor(B); this.swapped = 0; this.hold_ = 0; this.fired = this.angle; this.kick_ = this.clock; this.say('launch', 1.2); },
  aimNext() { const { L, d } = this.aimPlace(); return { x: L.x + d * 1.75, y: L.y + d * .12 }; },
  aimSwap() { const B = this.board; [B.cur, B.next] = [B.next, B.cur]; this.swapped = 0; this.say('tick'); },
  aim(dt, hands) {
    const { U } = this; this.stars = this.mode.stars; this.board ||= newBoard(this.mode, this.level); this.angle ??= 0; this.falls ??= []; const B = this.board, P = this.aimPlace(), { L, d } = P;
    B.slide = Math.max(0, B.slide - dt * 5); this.swapped = (this.swapped ?? 1) + dt; for (const f of this.falls) { f.vy += U * (f.up ? -.5 : 2.6) * dt; if (f.up) f.x += Math.sin(this.clock * 4 + f.seed) * U * .12 * dt; f.x += f.vx * dt; f.y += f.vy * dt; } this.falls = this.falls.filter(f => f.y < this.H + d && f.y > -d * 3);
    const turn = p => clamp(Math.atan2(p.x - L.x, Math.max(1, L.y - p.y)), -SIDE, SIDE);
    if (this.touch) {
      const q = this.pts?.at(-1), s = this.shot; if (q && q.y < L.y - d * .3) this.angle = turn(q); this.pointing = !!q;
      // Atıcının üstüne dokunmak sıradaki balonla yer değiştirir. Balon uçarken yapılan atış sırada bekler.
      if (s && s.y > L.y - d * .9) { if (Math.abs(s.x - L.x) < d * 3) this.aimSwap(); } else if (s) this.queued = turn(s);
      if (this.queued != null && !this.ball_) { this.angle = this.queued; this.queued = null; this.aimFire(); }
    } else {
      // En yukarıdaki parmak ucu nişan alır; el atıcının altına inince atış durur.
      const real = hands.filter(h => !h.lost), h = real.filter(h => h.l[8].y < L.y - d).sort((a, b) => a.l[8].y - b.l[8].y)[0]; this.pointing = !!h; this.mark = h?.l[8];
      // Sıradaki balonun üstünde duran parmak balonları değiştirir; yeniden değiştirmek için parmak oradan ayrılmalıdır.
      const N = this.aimNext(), on = real.some(h => Math.hypot(h.l[8].x - N.x, h.l[8].y - N.y) < d * 1.1); this.over_ = on ? (this.over_ || 0) + dt : 0; if (on && this.over_ >= .6 && this.over_ - dt < .6) this.aimSwap();
      if (h) {
        this.angle += (turn(h.l[8]) - this.angle) * (1 - Math.exp(-dt * 12)); if (Math.abs(this.angle - (this.anchor ?? 9)) > .07) { this.anchor = this.angle; this.hold_ = 0; }
        // Son atıştan beri kıpırdamayan el daha uzun bekler, yoksa duran oyuncu balonlarını boşa harcar.
        this.need_ = Math.abs(this.angle - (this.fired ?? 9)) < .05 ? 2 : .9; if (!this.ball_) this.hold_ = (this.hold_ || 0) + dt; if (this.hold_ > this.need_) this.aimFire();
      } else { this.hold_ = 0; this.anchor = null; }
    }
    const b = this.ball_; if (!b) return; b.go += this.H * 2 * dt / b.s; if (b.go < b.pts.length - 1) return; this.ball_ = null; this.aimLand(b);
  },
  aimLand({ k, spot: [r, c] }) {
    this.thud_ = { ...this.aimAt(r, c), t: this.clock };
    const B = this.board, { d } = this.aimPlace(); while (B.rows.length <= r) B.rows.push(Array(B.cols).fill(null)); B.rows[r][c] = k; const hit = hits(B, r, c), at = this.aimAt(r, c);
    if (!hit.length) { B.miss++; this.series = 0; this.say('catch', .7); if (this.aimMisses() && B.miss >= this.aimMisses()) this.aimRow(); }
    else {
      let points = 0; const free = (a, b) => { this.aimFree(this.aimAt(a, b)); B.rows[a][b] = null; };
      hit.forEach(([a, b], i) => { const p = this.aimAt(a, b), was = B.rows[a][b]; if (was === ROBOT) return free(a, b); points++; B.rows[a][b] = null; this.popped(p.x, p.y, tint(was), d / 2); try { this.sound?.note(392 * 2 ** (SCALE[Math.min(i, 10)] / 12), .5, .5, i * .05, 'marimba'); } catch (e) { console.warn(e); } }); this.say(k === BOMB ? 'boom' : 'pop', 1); if (k === BOMB) this.shake = .25;
      const down = loose(B); for (const [a, b] of down) { if (B.rows[a][b] === ROBOT) { free(a, b); continue; } points += 2; this.aimDrop(a, b); }
      this.gain(points, at.x, at.y); if (down.length > 2) this.say('star'); if (hit.length + down.length > 5) this.aimMood('robot-sevinc'); this.bestSeries = Math.max(this.bestSeries, ++this.series);
      if (this.series % 5 === 0) { this.score += 5; this.pops.push({ t: fill(T.series, { n: this.series }) + ' +5', x: this.W / 2, y: this.H * .45, age: 0, c: '#7dff9b' }); this.say('level'); }
      // Son robot da kurtulunca kalan balonlar düşer.
      if (this.mode.robots && !robots(B)) { let n = 0; B.rows.forEach((row, a) => row.forEach((q, b) => { if (q !== null) { this.aimDrop(a, b); n++; } })); this.score += n; }
      trim(B); if (!B.rows.length) { this.aimClear(); return; }
      this.aimGift(); const left = new Set(B.rows.flat()); for (const n of ['cur', 'next']) if (B[n] < RAINBOW && !left.has(B[n])) B[n] = nextColor(B);
    }
    if (B.rows.length > B.limit) this.aimOver();
  },
  aimDrop(a, b) { const B = this.board; this.falls.push({ ...this.aimAt(a, b), k: B.rows[a][b], vx: (Math.random() - .5) * this.U * .5, vy: -this.U * .3 }); B.rows[a][b] = null; },
  aimRow() { const B = this.board; B.miss = 0; B.odd ^= 1; B.rows.unshift(fresh(B.colors, B.rows[0], B.cols)); B.slide = 1; this.shake = .15; this.aimMood('robot-uzgun', 1.2); },
  // Balonlar çizgiyi geçti: can gider, alttaki sıralar patlar ve oyun sürer. Patlayan sıradaki robotlar yukarıya taşınır.
  aimOver() {
    const B = this.board, { d } = this.aimPlace(), keep = B.limit - 4, had = robots(B); for (let r = B.rows.length; r-- > keep;) { B.rows[r].forEach((k, c) => { if (k !== null && k !== ROBOT) { const p = this.aimAt(r, c); this.popped(p.x, p.y, tint(k), d / 2); } }); B.rows.pop(); }
    while (robots(B) < had && hang(B, 1, keep)); B.miss = 0; this.aimMood('robot-uzgun', 2); if (this.mode.floor) this.say('pop', 1); else this.lose();
  },
  aimClear() {
    this.gain(20, this.W / 2, this.H * .4); this.confetti(); this.say('cheer'); this.aimMood('robot-sevinc', 3); if (this.level >= this.mode.floor) { this.party = 6; this.finish(); return; }
    this.level++; this.board = newBoard(this.mode, this.level); this.board.slide = this.board.rows.length; this.banner = { t: fill(T.level, { n: this.level }), at: this.clock };
  },
  // Üç boyutlu sahneye verilenler: konan balonun çevresi kısa süre yaylanır, uçan balon gittiği yöne uzar.
  aimScene(x, scene, low, wait, nx) {
    const { W, H } = this, B = this.board, P = this.aimPlace(), { d, L } = P, t = this.clock, list = [], cages = [], add = (k, X, Y, s = 1, o) => k === ROBOT ? cages.push({ x: X, y: Y }) : list.push({ k, x: X, y: Y, s, ...o }), u = this.thud_, age = u ? t - u.t : 9;
    B.rows.forEach((row, r) => row.forEach((k, c) => { if (k === null) return; const p = this.aimAt(r, c); if (age < .5) { const X = p.x - u.x, Y = p.y - u.y, far = Math.hypot(X, Y) / d; if (far > .1 && far < 3.2) { const f = Math.sin(age * 22) * Math.exp(-age * 8) * .13 * d / far; p.x += X / far / d * f; p.y += Y / far / d * f; } } add(k, p.x, p.y); }));
    for (const f of this.falls || []) if (f.up) add(2, f.x, f.y - d * 1.25, .8); else add(f.k, f.x, f.y, 1, { z: .6, tilt: f.vx / d * .06 });
    const fly = this.ball_; if (fly) { const i = Math.min(fly.go, fly.pts.length - 1) | 0, p = fly.pts[i], q = fly.pts[Math.max(0, i - 1)]; add(fly.k, p.x, p.y, 1, { long: .08, tilt: i ? Math.atan2(p.x - q.x, q.y - p.y) * -1 : 0 }); }
    add(B.cur, L.x + (nx - L.x) * (1 - wait), L.y, .65 + .35 * wait, { z: .3 }); add(B.next, nx + (L.x - nx) * (1 - wait) * .5, L.y + d * .12, .66, { z: .3 });
    const f = this.face_, name = f && f.till > t ? f.name : '', kick = t - (this.kick_ ?? -9); scene.seat(P, W, H); scene.draw(x, { list, cages, face: sprite('robot-merhaba'), gun: { a: this.angle || 0, back: kick < .3 ? Math.sin(kick / .3 * Math.PI) * .22 : 0, x: L.x, y: L.y }, mood: name === 'robot-sevinc' ? 'joy' : name === 'robot-uzgun' ? 'sad' : low ? 'low' : '', t, dt: t - (this.aimSeen_ ?? t), robot: { x: L.x - d * (this.aimMisses() ? 3.6 : 2.3), y: L.y - d * .2, s: .52, look: clamp(this.angle || 0, -.6, .6) } }); this.aimSeen_ = t;
  },
  aimDraw(x) {
    if (!this.board || this.over && !this.demo) return; const { U, H } = this, B = this.board, P = this.aimPlace(), { d, x0, x1, top, line, L } = P, put = (k, X, Y, s = d) => k === ROBOT ? cage(x, X, Y, s, this.clock) : x.drawImage(ball(k), X - s * .58, Y - s * .58, s * 1.16, s * 1.16);
    const scene = this.view?.scene?.balloons ? this.view.scene : null, wait = Math.min(1, this.swapped * 6), nx = this.aimNext().x; x.fillStyle = scene ? '#0d0a164a' : '#0d0a1675'; x.beginPath(); x.roundRect(x0 - U * .008, -U * .1, x1 - x0 + U * .016, H + U * .2, U * .02); x.fill();
    const low = B.rows.length >= B.limit - 1; x.strokeStyle = low ? '#ff5a6e' : '#ffffff60'; x.lineWidth = U * .005 * (low ? 1.6 : 1); x.setLineDash([U * .02, U * .016]); x.beginPath(); x.moveTo(x0, line); x.lineTo(x1, line); x.stroke(); x.setLineDash([]);
    if (scene) this.aimScene(x, scene, low, wait, nx); else { x.save(); x.beginPath(); x.rect(x0, top - d * .1, x1 - x0, H); x.clip(); B.rows.forEach((row, r) => row.forEach((k, c) => { if (k !== null) { const p = this.aimAt(r, c); put(k, p.x, p.y); } })); x.restore(); }
    for (const f of this.falls || []) if (f.up) { x.strokeStyle = '#ffffffc0'; x.lineWidth = d * .04; x.beginPath(); x.moveTo(f.x, f.y - d * .3); x.lineTo(f.x, f.y - d * .9); x.stroke(); if (!scene) put(2, f.x, f.y - d * 1.25, d * .8); pose(x, 'robot-sevinc', f.x, f.y, d * 1.25); } else if (!scene) put(f.k, f.x, f.y);
    const fly = this.ball_, a = this.angle || 0;
    if (!fly && !(this.wait > 0)) {
      const { pts, s, spot } = this.aimPath(a), n = Math.max(6, pts.length * this.mode.far | 0), gap = Math.max(2, Math.round(d * .42 / s)), move = this.clock * 3 % 1; x.fillStyle = '#fff';
      for (let i = gap * ((scene ? 3.2 : 1.6) + move); i < n; i += gap) { const p = pts[i | 0]; if (!p) break; x.globalAlpha = .9 - .5 * i / n; x.beginPath(); x.arc(p.x, p.y, d * .075, 0, TAU); x.fill(); } x.globalAlpha = 1;
      if (this.mode.far === 1 && spot) { const p = this.aimAt(...spot); x.globalAlpha = .55; put(B.cur, p.x, p.y, d * .92); x.globalAlpha = 1; x.strokeStyle = '#fff'; x.lineWidth = d * .05; x.beginPath(); x.arc(p.x, p.y, d * .46, 0, TAU); x.stroke(); }
    }
    if (fly && !scene) { const i = Math.min(fly.go, fly.pts.length - 1), p = fly.pts[i | 0]; put(fly.k, p.x, p.y); }
    // Atıcı: nişana dönen kısa bir namlu, içinde atılacak balon, yanında sıradaki.
    if (!scene) { x.save(); x.translate(L.x, L.y); x.rotate(a); x.fillStyle = '#ffcb2e'; x.strokeStyle = '#1c1430'; x.lineWidth = d * .07; x.beginPath(); x.moveTo(-d * .34, -d * 1.02); x.lineTo(d * .34, -d * 1.02); x.lineTo(d * .62, 0); x.arc(0, 0, d * .66, .1, Math.PI - .1); x.closePath(); x.fill(); x.stroke(); x.restore();
    put(B.cur, L.x + (nx - L.x) * (1 - wait), L.y, d * (.65 + .35 * wait)); put(B.next, nx + (L.x - nx) * (1 - wait) * .5, L.y + d * .12, d * .66); }
    { x.strokeStyle = '#fff'; x.lineWidth = d * .06; x.lineCap = 'round'; for (const s of [1, -1]) { const X = L.x + d * 1.06, Y = L.y + d * (.12 + s * .13); x.beginPath(); x.moveTo(X - s * d * .15, Y); x.lineTo(X + s * d * .15, Y); x.lineTo(X + s * d * .05, Y - d * .09); x.stroke(); } }
    // Yeni sıraya kalan boşa atış hakkı.
    for (let i = 0, n = this.aimMisses(); i < n; i++) { x.fillStyle = i < n - B.miss ? '#fff' : '#ffffff35'; x.beginPath(); x.arc(L.x - d * (1.15 + (i % 4) * .36), L.y + d * ((i / 4 | 0) * .36 - .05), d * .1, 0, TAU); x.fill(); }
    // Atıcının yanındaki robot olanlara sevinir, üzülür.
    if (!scene) { const f = this.face_, n = f && f.till > this.clock ? f.name : low ? 'robot-dusun' : 'robot-merhaba', up = n === 'robot-sevinc' ? Math.abs(Math.sin(this.clock * 9)) * d * .2 : Math.sin(this.clock * 2.4) * d * .05; pose(x, n, L.x - d * (this.aimMisses() ? 3.6 : 2.3), L.y - d * .25 - up, d * 1.8); }
    if (this.over_ > 0 && this.over_ < .6) { const N = this.aimNext(); x.strokeStyle = '#ffcb2e'; x.lineWidth = d * .1; x.beginPath(); x.arc(N.x, N.y, d * .5, -TAU / 4, -TAU / 4 + TAU * this.over_ / .6); x.stroke(); }
    // Kamerada beklemenin dolduğunu parmağın çevresindeki halka gösterir.
    if (!this.touch && this.pointing && this.mark && !fly) { const f = clamp((this.hold_ || 0) / this.need_, 0, 1), r = U * .045; for (const [c, w, e] of [['#1c143090', .018, 1], ['#ffcb2e', .012, f]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.arc(this.mark.x, this.mark.y, r, -TAU / 4, -TAU / 4 + TAU * e); x.stroke(); } }
  },
});

const pose = (x, name, X, Y, s) => x.drawImage(sprite(name), X - s / 2, Y - s / 2, s, s);
// Kurtarılacak robot: saydam bir baloncuğun içinde sallanır.
function cage(x, X, Y, s, t) {
  x.save(); x.fillStyle = '#d9fff9c8'; x.strokeStyle = '#7dffea'; x.lineWidth = s * .06; x.beginPath(); x.arc(X, Y, s * .46, 0, TAU); x.fill(); x.stroke(); x.translate(X, Y); x.rotate(Math.sin(t * 3 + X) * .14); pose(x, 'robot-merhaba', 0, s * .02, s * .84); x.restore();
}
// Balon: renk başına bir kez çizilir. Üstündeki biçim, renkleri ayırt edemeyenler içindir.
const balls = {};
function ball(k) {
  if (balls[k]) return balls[k]; const N = 160, m = N / 2, R = N / 2.32, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); let col = PAINT[k] || '#3a3050'; if (k === RAINBOW) { col = x.createLinearGradient(m - R, m - R, m + R, m + R); PAINT.forEach((_, i, a) => col.addColorStop(i / (a.length - 1), a[[0, 5, 2, 3, 1, 4][i]])); }
  x.fillStyle = col; x.beginPath(); x.moveTo(m - R * .16, m + R * 1.1); x.lineTo(m, m + R * .9); x.lineTo(m + R * .16, m + R * 1.1); x.fill(); x.beginPath(); x.arc(m, m, R * .98, 0, TAU); x.fill();
  let g = x.createRadialGradient(m - R * .3, m - R * .35, R * .1, m, m, R); g.addColorStop(0, '#ffffff66'); g.addColorStop(.45, '#ffffff00'); g.addColorStop(.75, '#00000000'); g.addColorStop(1, '#1c143070'); x.fillStyle = g; x.beginPath(); x.arc(m, m, R * .98, 0, TAU); x.fill();
  x.fillStyle = x.strokeStyle = '#ffffffb8'; x.lineJoin = x.lineCap = 'round'; x.lineWidth = R * .16; const q = R * .36, poly = (n, turn, r = q, inner = 1) => { x.beginPath(); for (let i = 0; i < n; i++) { const a = turn + i / n * TAU, z = i % 2 ? r * inner : r; x.lineTo(m + Math.cos(a) * z, m + R * .1 + Math.sin(a) * z); } x.closePath(); x.fill(); };
  [() => { x.beginPath(); x.arc(m, m + R * .1, q * .85, 0, TAU); x.fill(); }, () => poly(4, TAU / 8, q * 1.15), () => poly(10, -TAU / 4, q * 1.25, .5), () => poly(3, -TAU / 4, q * 1.2), () => poly(4, 0, q * 1.3), () => { x.beginPath(); x.moveTo(m - q, m + R * .1); x.lineTo(m + q, m + R * .1); x.moveTo(m, m + R * .1 - q); x.lineTo(m, m + R * .1 + q); x.stroke(); }, () => { x.fillStyle = '#fff'; poly(8, -TAU / 4, q * 1.7, .38); }, () => { x.fillStyle = '#ff8a14'; poly(16, 0, q * 1.7, .55); x.fillStyle = '#ffe27a'; poly(16, .2, q * .95, .55); }][k]();
  x.fillStyle = '#ffffffd0'; x.save(); x.translate(m - R * .42, m - R * .52); x.rotate(-.7); x.beginPath(); x.ellipse(0, 0, R * .24, R * .12, 0, 0, TAU); x.fill(); x.restore(); return balls[k] = c;
}
export { ball as aimBall, PAINT as AIM_COLORS };
