// Renkli balon atışı: nişan al, at, aynı renkten en az üç balon yan yana gelince patlar.
// Kamerayla parmak ucu nişan alır, kısa süre sabit durunca atar. Kamerasız: bas, nişan al, bırakınca atar.
import { T, fill } from '../i18n/oyun.js';
import { GAMES, Game } from './games.js';
import './more.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0];
// colors: ilk tahtadaki renk sayısı, misses: ilk bölümde kaç boşa atıştan sonra yeni sıra iner, far: nişan çizgisinin görünen payı.
GAMES.push({ id: 'aim', icon: 'atış', lives: 3, modes: [{ id: 'kolay', colors: 3, misses: 7, far: 1, stars: [80, 300, 600] }, { id: 'orta', colors: 4, misses: 6, far: 1, stars: [80, 300, 600] }, { id: 'zor', colors: 5, misses: 5, far: .45, stars: [60, 200, 450] }] });

const COLS = 9, LIMIT = 9, STEP = Math.sqrt(3) / 2, SIDE = 1.25;   // SIDE: nişanın yana en çok açılması, radyan
const PAINT = ['#ff3d5a', '#1e7bff', '#ffcb2e', '#1fc24a', '#b14bff', '#ff8a14'];
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

// Tahta: rows[sıra][sütun] renk sayısı ya da null. odd: ilk sıra yarım balon sağda mı? Ekran ölçüsünden bağımsızdır, telefon dönünce olduğu gibi taşınır.
export const shifted = (B, r) => (r + B.odd) % 2;
export const around = (B, r, c) => { const s = shifted(B, r); return [[r, c - 1], [r, c + 1], [r - 1, c - 1 + s], [r - 1, c + s], [r + 1, c - 1 + s], [r + 1, c + s]].filter(([a, b]) => a >= 0 && b >= 0 && b < COLS); };
const cell = (B, r, c) => B.rows[r]?.[c] ?? null;
const flood = (B, from, ok) => { const seen = new Map(from.map(p => [p.join(), p])), list = [...from]; for (const [r, c] of list) for (const n of around(B, r, c)) if (!seen.has(n.join()) && cell(B, ...n) !== null && ok(...n)) { seen.set(n.join(), n); list.push(n); } return seen; };
export const sameColor = (B, r, c) => { const k = cell(B, r, c); return [...flood(B, [[r, c]], (a, b) => cell(B, a, b) === k).values()]; };
// Tavana bağlı olmayanlar düşer.
export const loose = B => { const held = flood(B, (B.rows[0] || []).flatMap((k, c) => k === null ? [] : [[0, c]]), () => true); return B.rows.flatMap((row, r) => row.flatMap((k, c) => k === null || held.has(r + ',' + c) ? [] : [[r, c]])); };
const trim = B => { while (B.rows.length && B.rows.at(-1).every(k => k === null)) B.rows.pop(); };
// Yeni sıradaki balonlar sık sık yanındakinin rengini alır; böylece hazır kümeler olur.
function fresh(colors, under) { const row = []; for (let c = 0; c < COLS; c++) { const near = [row[c - 1], under?.[c]].filter(k => k != null && k < colors); row.push(near.length && Math.random() < .55 ? pickOne(near) : Math.random() * colors | 0); } return row; }
export function newBoard(mode, stage) { const colors = Math.min(PAINT.length, mode.colors + (stage > 2) + (stage > 5)), B = { rows: [], odd: 0, colors, stage, miss: 0, slide: 0 }; for (let i = Math.min(6, 3 + stage); i--;) B.rows.push(fresh(colors, B.rows.at(-1))); B.cur = nextColor(B); B.next = nextColor(B); return B; }
// Atılacak renk yalnızca tahtada kalan renklerdendir.
function nextColor(B) { const left = B.rows.flat().filter(k => k !== null); return left.length ? pickOne([...new Set(left)]) : Math.random() * B.colors | 0; }

Object.assign(Game.prototype, {
  // Ölçüler: d balon çapı, L atıcının yeri, x0 ve x1 yan duvarlar.
  aimPlace() {
    const { U, W, H, touch } = this, tall = H > W, d = Math.min(W / (COLS + .5), H * (tall ? .062 : touch ? .087 : .08)), wide = d * (COLS + .5), top = tall ? Math.max(U * .31, H * .13) : H * .02;
    // Yatay ekranda tahta biraz solda durur: sağ üstte oyun düğmeleri var. Kamerada alt ortada çekim düğmesi olduğu için atıcı daha yukarıdadır.
    const mid = tall ? W / 2 : W * .43; return this.place ||= { d, top, x0: mid - wide / 2, x1: mid + wide / 2, line: top + d * (STEP * (LIMIT - 1) + 1.05), L: { x: mid, y: H - U * (tall ? (touch ? .17 : .26) : touch ? .105 : .205) } };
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
    for (let r = 0; r <= B.rows.length; r++) for (let c = 0; c < COLS; c++) { if (cell(B, r, c) !== null || r && !around(B, r, c).some(n => cell(B, ...n) !== null)) continue; const p = this.aimAt(r, c), q = (p.x - x) ** 2 + (p.y - y) ** 2; if (q < bd) { bd = q; best = [r, c]; } }
    return best;
  },
  // Bölümler ilerledikçe hata payı azalır.
  aimMisses() { return Math.max(3, this.mode.misses - (this.board.stage >> 1)); },
  aimFire() { const B = this.board; this.ball_ = { k: B.cur, ...this.aimPath(this.angle), go: 0 }; B.cur = B.next; B.next = nextColor(B); this.swapped = 0; this.hold_ = 0; this.fired = this.angle; this.say('launch', 1.2); },
  aimSwap() { const B = this.board; [B.cur, B.next] = [B.next, B.cur]; this.swapped = 0; this.say('tick'); },
  aim(dt, hands) {
    const { U } = this; this.stars = this.mode.stars; this.board ||= newBoard(this.mode, this.level); this.angle ??= 0; this.falls ??= []; const B = this.board, P = this.aimPlace(), { L, d } = P;
    B.slide = Math.max(0, B.slide - dt * 5); this.swapped = (this.swapped ?? 1) + dt; for (const f of this.falls) { f.vy += U * 2.6 * dt; f.x += f.vx * dt; f.y += f.vy * dt; } this.falls = this.falls.filter(f => f.y < this.H + d);
    const turn = p => clamp(Math.atan2(p.x - L.x, Math.max(1, L.y - p.y)), -SIDE, SIDE);
    if (this.touch) {
      const q = this.pts?.at(-1), s = this.shot; if (q && q.y < L.y - d * .3) this.angle = turn(q); this.pointing = !!q;
      // Atıcının üstüne dokunmak sıradaki balonla yer değiştirir. Balon uçarken yapılan atış sırada bekler.
      if (s && s.y > L.y - d * .9) { if (Math.abs(s.x - L.x) < d * 3) this.aimSwap(); } else if (s) this.queued = turn(s);
      if (this.queued != null && !this.ball_) { this.angle = this.queued; this.queued = null; this.aimFire(); }
    } else {
      // En yukarıdaki parmak ucu nişan alır; el atıcının altına inince atış durur.
      const h = hands.filter(h => h.l[8].y < L.y - d).sort((a, b) => a.l[8].y - b.l[8].y)[0]; this.pointing = !!h; this.mark = h?.l[8];
      if (h) {
        this.angle += (turn(h.l[8]) - this.angle) * (1 - Math.exp(-dt * 12)); if (Math.abs(this.angle - (this.anchor ?? 9)) > .07) { this.anchor = this.angle; this.hold_ = 0; }
        // Son atıştan beri kıpırdamayan el daha uzun bekler, yoksa duran oyuncu balonlarını boşa harcar.
        this.need_ = Math.abs(this.angle - (this.fired ?? 9)) < .05 ? 2 : .9; if (!this.ball_) this.hold_ = (this.hold_ || 0) + dt; if (this.hold_ > this.need_) this.aimFire();
      } else { this.hold_ = 0; this.anchor = null; }
    }
    const b = this.ball_; if (!b) return; b.go += this.H * 2 * dt / b.s; if (b.go < b.pts.length - 1) return; this.ball_ = null; this.aimLand(b);
  },
  aimLand({ k, spot: [r, c] }) {
    const B = this.board, { d } = this.aimPlace(); while (B.rows.length <= r) B.rows.push(Array(COLS).fill(null)); B.rows[r][c] = k; const same = sameColor(B, r, c), at = this.aimAt(r, c);
    if (same.length < 3) { B.miss++; this.series = 0; this.say('catch', .7); if (B.miss >= this.aimMisses()) this.aimRow(); }
    else {
      same.forEach(([a, b], i) => { const p = this.aimAt(a, b); B.rows[a][b] = null; this.popped(p.x, p.y, PAINT[k], d / 2); try { this.sound?.note(392 * 2 ** (SCALE[Math.min(i, 10)] / 12), .5, .5, i * .05, 'marimba'); } catch (e) { console.warn(e); } }); this.say('pop', 1);
      const down = loose(B); for (const [a, b] of down) { const p = this.aimAt(a, b); this.falls.push({ ...p, k: B.rows[a][b], vx: (Math.random() - .5) * this.U * .5, vy: -this.U * .3 }); B.rows[a][b] = null; }
      this.gain(same.length + down.length * 2, at.x, at.y); if (down.length > 2) this.say('star'); trim(B); this.bestSeries = Math.max(this.bestSeries, ++this.series);
      if (this.series % 5 === 0) { this.score += 5; this.pops.push({ t: fill(T.series, { n: this.series }) + ' +5', x: this.W / 2, y: this.H * .45, age: 0, c: '#7dff9b' }); this.say('level'); }
      if (!B.rows.length) { this.aimClear(); return; }
      const left = new Set(B.rows.flat()); for (const n of ['cur', 'next']) if (!left.has(B[n])) B[n] = nextColor(B);
    }
    if (B.rows.length > LIMIT) this.aimOver();
  },
  aimRow() { const B = this.board; B.miss = 0; B.odd ^= 1; B.rows.unshift(fresh(B.colors, B.rows[0])); B.slide = 1; this.shake = .15; },
  // Balonlar çizgiyi geçti: can gider, alttaki sıralar patlar ve oyun sürer.
  aimOver() { const B = this.board, { d } = this.aimPlace(); for (let r = B.rows.length; r-- > 5;) { B.rows[r].forEach((k, c) => { if (k !== null) { const p = this.aimAt(r, c); this.popped(p.x, p.y, PAINT[k], d / 2); } }); B.rows.pop(); } B.miss = 0; this.lose(); },
  aimClear() { this.gain(20, this.W / 2, this.H * .4); this.level++; this.board = newBoard(this.mode, this.level); this.board.slide = this.board.rows.length; this.confetti(); this.banner = { t: fill(T.level, { n: this.level }), at: this.clock }; this.say('cheer'); },
  aimDraw(x) {
    if (!this.board || this.over && !this.demo) return; const { U, H } = this, B = this.board, P = this.aimPlace(), { d, x0, x1, top, line, L } = P, put = (k, X, Y, s = d) => x.drawImage(ball(k), X - s * .58, Y - s * .58, s * 1.16, s * 1.16);
    x.fillStyle = '#0d0a1675'; x.beginPath(); x.roundRect(x0 - U * .008, -U * .1, x1 - x0 + U * .016, H + U * .2, U * .02); x.fill();
    const low = B.rows.length >= LIMIT - 1; x.strokeStyle = low ? '#ff5a6e' : '#ffffff60'; x.lineWidth = U * .005 * (low ? 1.6 : 1); x.setLineDash([U * .02, U * .016]); x.beginPath(); x.moveTo(x0, line); x.lineTo(x1, line); x.stroke(); x.setLineDash([]);
    x.save(); x.beginPath(); x.rect(x0, top - d * .1, x1 - x0, H); x.clip(); B.rows.forEach((row, r) => row.forEach((k, c) => { if (k !== null) { const p = this.aimAt(r, c); put(k, p.x, p.y); } })); x.restore();
    for (const f of this.falls || []) put(f.k, f.x, f.y);
    const fly = this.ball_, a = this.angle || 0;
    if (!fly && !(this.wait > 0)) {
      const { pts, s, spot } = this.aimPath(a), n = Math.max(6, pts.length * this.mode.far | 0), gap = Math.max(2, Math.round(d * .42 / s)), move = this.clock * 3 % 1; x.fillStyle = '#fff';
      for (let i = gap * (1.6 + move); i < n; i += gap) { const p = pts[i | 0]; if (!p) break; x.globalAlpha = .9 - .5 * i / n; x.beginPath(); x.arc(p.x, p.y, d * .075, 0, TAU); x.fill(); } x.globalAlpha = 1;
      if (this.mode.far === 1 && spot) { const p = this.aimAt(...spot); x.globalAlpha = .55; put(B.cur, p.x, p.y, d * .92); x.globalAlpha = 1; x.strokeStyle = '#fff'; x.lineWidth = d * .05; x.beginPath(); x.arc(p.x, p.y, d * .46, 0, TAU); x.stroke(); }
    }
    if (fly) { const i = Math.min(fly.go, fly.pts.length - 1), p = fly.pts[i | 0]; put(fly.k, p.x, p.y); }
    // Atıcı: nişana dönen kısa bir namlu, içinde atılacak balon, yanında sıradaki.
    x.save(); x.translate(L.x, L.y); x.rotate(a); x.fillStyle = '#ffcb2e'; x.strokeStyle = '#1c1430'; x.lineWidth = d * .07; x.beginPath(); x.moveTo(-d * .34, -d * 1.02); x.lineTo(d * .34, -d * 1.02); x.lineTo(d * .62, 0); x.arc(0, 0, d * .66, .1, Math.PI - .1); x.closePath(); x.fill(); x.stroke(); x.restore();
    const k = Math.min(1, this.swapped * 6), nx = L.x + d * 1.75; put(B.cur, L.x + (nx - L.x) * (1 - k), L.y, d * (.65 + .35 * k)); put(B.next, nx + (L.x - nx) * (1 - k) * .5, L.y + d * .12, d * .66);
    if (this.touch) { x.strokeStyle = '#fff'; x.lineWidth = d * .06; x.lineCap = 'round'; for (const s of [1, -1]) { const X = L.x + d * 1.06, Y = L.y + d * (.12 + s * .13); x.beginPath(); x.moveTo(X - s * d * .15, Y); x.lineTo(X + s * d * .15, Y); x.lineTo(X + s * d * .05, Y - d * .09); x.stroke(); } }
    // Yeni sıraya kalan boşa atış hakkı.
    for (let i = 0, n = this.aimMisses(); i < n; i++) { x.fillStyle = i < n - B.miss ? '#fff' : '#ffffff35'; x.beginPath(); x.arc(L.x - d * (1.15 + (i % 4) * .36), L.y + d * ((i / 4 | 0) * .36 - .05), d * .1, 0, TAU); x.fill(); }
    // Kamerada beklemenin dolduğunu parmağın çevresindeki halka gösterir.
    if (!this.touch && this.pointing && this.mark && !fly) { const f = clamp((this.hold_ || 0) / this.need_, 0, 1), r = U * .045; for (const [c, w, e] of [['#1c143090', .018, 1], ['#ffcb2e', .012, f]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.arc(this.mark.x, this.mark.y, r, -TAU / 4, -TAU / 4 + TAU * e); x.stroke(); } }
  },
});

// Balon: renk başına bir kez çizilir. Üstündeki biçim, renkleri ayırt edemeyenler içindir.
const balls = {};
function ball(k) {
  if (balls[k]) return balls[k]; const N = 160, m = N / 2, R = N / 2.32, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), col = PAINT[k];
  x.fillStyle = col; x.beginPath(); x.moveTo(m - R * .16, m + R * 1.1); x.lineTo(m, m + R * .9); x.lineTo(m + R * .16, m + R * 1.1); x.fill(); x.beginPath(); x.arc(m, m, R * .98, 0, TAU); x.fill();
  let g = x.createRadialGradient(m - R * .3, m - R * .35, R * .1, m, m, R); g.addColorStop(0, '#ffffff66'); g.addColorStop(.45, '#ffffff00'); g.addColorStop(.75, '#00000000'); g.addColorStop(1, '#1c143070'); x.fillStyle = g; x.beginPath(); x.arc(m, m, R * .98, 0, TAU); x.fill();
  x.fillStyle = x.strokeStyle = '#ffffffb8'; x.lineJoin = x.lineCap = 'round'; x.lineWidth = R * .16; const q = R * .36, poly = (n, turn, r = q, inner = 1) => { x.beginPath(); for (let i = 0; i < n; i++) { const a = turn + i / n * TAU, z = i % 2 ? r * inner : r; x.lineTo(m + Math.cos(a) * z, m + R * .1 + Math.sin(a) * z); } x.closePath(); x.fill(); };
  [() => { x.beginPath(); x.arc(m, m + R * .1, q * .85, 0, TAU); x.fill(); }, () => poly(4, TAU / 8, q * 1.15), () => poly(10, -TAU / 4, q * 1.25, .5), () => poly(3, -TAU / 4, q * 1.2), () => poly(4, 0, q * 1.3), () => { x.beginPath(); x.moveTo(m - q, m + R * .1); x.lineTo(m + q, m + R * .1); x.moveTo(m, m + R * .1 - q); x.lineTo(m, m + R * .1 + q); x.stroke(); }][k]();
  x.fillStyle = '#ffffffd0'; x.save(); x.translate(m - R * .42, m - R * .52); x.rotate(-.7); x.beginPath(); x.ellipse(0, 0, R * .24, R * .12, 0, 0, TAU); x.fill(); x.restore(); return balls[k] = c;
}
export { ball as aimBall, PAINT as AIM_COLORS };
