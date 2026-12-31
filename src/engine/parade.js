// Fener Alayı: renkli fenerler kıvrılan yolda uyuyan kirpiye doğru yürür. Ortadaki robot aralarına fener atar;
// aynı renkten en az üç fener yan yana gelince göğe uçar, sıra kısalır. Kapanan boşlukta aynı renkler buluşursa onlar da uçar.
import { T, fill } from '../i18n/oyun.js';
import { GAMES, Game, SPRITES, sprite } from './games.js';
import { pixel } from './shield.js';
import './more.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0];
// colors: ilk bölümdeki renk, count: ilk sıradaki fener, pace: saniyede kaç fener boyu, far: nişan çizgisinin görünen payı, floor: bu kadar bölüm sonra oyun biter.
GAMES.push({ id: 'parade', icon: 'fener-alayi', lives: 3, load: root => import('./parade3d.js').then(m => m.open(root)), art: ['robot-merhaba', 'robot-sevinc', 'robot-uzgun'], modes: [
  { id: 'kolay', colors: 3, count: 20, pace: .36, far: 1, stars: [80, 250, 500] }, { id: 'orta', colors: 4, count: 24, pace: .50, far: 1, stars: [80, 250, 500] }, { id: 'zor', colors: 5, count: 27, pace: .60, far: .5, stars: [70, 220, 420] },
  { id: 'sakin', def: { lives: 0, calm: true }, floor: 5, colors: 3, count: 14, pace: .20, far: 1, stars: [60, 150, 230] }] });

SPRITES.push('fener-alayi');

export const PAINT = ['#ff3d5a', '#2f8bff', '#ffc926', '#22c955', '#b45cff', '#ff8a1e'], JOKER = 6, WIND = 7;
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], tint = k => PAINT[k] || '#ffffff';
// Yollar robotun çevresinde döner. a: başlangıç açısı, turns: tur, r1: içteki uç, wob ve n: dalga, dir: yön, pin: uçta geri dönen yol.
const ROADS = [{ a: 3.5, turns: 1.4, r1: .60, dir: 1 }, { a: 2.9, pin: .84, r1: .60, dir: 1 }, { a: -.5, turns: 1.45, r1: .56, dir: -1 }, { a: 2.7, turns: 1.5, r1: .56, wob: .035, n: 6, dir: 1 }, { a: .3, pin: .86, r1: .58, dir: -1 }];
export function road(stage, box) {
  const R = ROADS[(stage - 1) % ROADS.length], raw = [], put = (r, a) => raw.push([box.x + Math.cos(a) * r * box.rx, box.y + Math.sin(a) * r * box.ry]), M = 1400;
  if (R.pin) { const w = R.pin * TAU, mid = (1 + R.r1) / 2, h = (1 - R.r1) / 2, A = R.a + R.dir * w; for (let i = 0; i <= M; i++) put(1, R.a + R.dir * w * i / M); for (let i = 1; i < 200; i++) { const u = i / 200 * Math.PI; put(mid + h * Math.cos(u), A + R.dir * Math.sin(u) * h / mid); } for (let i = 0; i <= M; i++) put(R.r1, A - R.dir * (w - .5) * i / M); }
  else for (let i = 0; i <= M; i++) { const u = i / M; put(1 - (1 - R.r1) * u + (R.wob || 0) * Math.sin(u * R.turns * TAU * (R.n || 0)), R.a + R.dir * R.turns * TAU * u); }
  const d = box.d, step = d / 10, pts = [raw[0]]; let need = step, [px, py] = raw[0];
  for (const [qx, qy] of raw.slice(1)) { let l = Math.hypot(qx - px, qy - py); while (l >= need) { px += (qx - px) * need / l; py += (qy - py) * need / l; pts.push([px, py]); l -= need; need = step; } need -= l; px = qx; py = qy; }
  // Çok uzun yolun başı kısalır, böylece süre her ekranda benzer kalır.
  if (pts.length > 621) pts.splice(0, pts.length - 621); return { pts, N: (pts.length - 1) / 10 };
}

// Q.row: arkadan öne fenerler { k renk, s yoldaki yeri, e görüntünün gecikmesi }. Komşuların arası 1'dir.
const run = (row, i) => { let a = i, b = i; const k = row[i].k; while (a > 0 && row[a - 1].k === k && row[a].s - row[a - 1].s < 1.05) a--; while (b < row.length - 1 && row[b + 1].k === k && row[b + 1].s - row[b].s < 1.05) b++; return [a, b]; };
export function newRow(mode, stage) {
  const colors = Math.min(PAINT.length, mode.colors + (mode.floor ? 0 : (stage > 2) + (stage > 5))), n = Math.min(40, mode.count + (stage - 1) * (mode.floor ? 2 : 3)), row = [];
  for (let i = 0; i < n; i++) { const a = row[i - 1]?.k, b = row[i - 2]?.k; let k; do k = a !== undefined && a !== b && Math.random() < .5 ? a : Math.random() * colors | 0; while (a === b && k === a); row.push({ k, s: i - n, e: 0 }); }
  return { row, colors, stage, combo: 0, enter: true };
}
// Arkadaki itince öndekiler ilerler; boşluğun iki ucu aynı renkse öndeki parça geri kayar. Dönen: kavuşan fenerlerin yerleri.
export function march(Q, v, dt) {
  const { row } = Q, met = []; if (!row.length) return met; row[0].s += v * dt;
  for (let i = 1; i < row.length; i++) {
    const a = row[i - 1], b = row[i]; if (b.s < a.s + 1) { b.s = a.s + 1; continue; }
    if (b.s - a.s > 1.05 && a.k === b.k) { let j = i; while (j < row.length - 1 && row[j + 1].s - row[j].s < 1.05) j++; const go = Math.min(b.s - a.s - 1, dt * 9); for (let q = i; q <= j; q++) row[q].s -= go; if (b.s - a.s < 1.001) met.push(b); }
  }
  return met;
}
export function insert(Q, k, i, ahead, from) {
  const { row } = Q, at = ahead ? i + 1 : i, s = ahead ? row[i].s + 1 : i && row[i].s - row[i - 1].s >= 2 ? row[i].s - 1 : row[i].s, b = { k, s, e: 0, from, born: 0 }; row.splice(at, 0, b);
  for (let j = at + 1; j < row.length && row[j].s < row[j - 1].s + 1; j++) { const n = row[j - 1].s + 1; row[j].e -= n - row[j].s; row[j].s = n; } return b;
}
// Uçacak fenerler. Işıltılı fener iki yanındaki kümeleri birden uçurur.
export function flyers(Q, b) {
  const { row } = Q, i = row.indexOf(b); if (i < 0) return [];
  if (b.k === JOKER) { let a = i, z = i; if (i && b.s - row[i - 1].s < 1.05) a = run(row, i - 1)[0]; if (i < row.length - 1 && row[i + 1].s - b.s < 1.05) z = run(row, i + 1)[1]; return row.slice(a, z + 1); }
  const [a, z] = run(row, i); return z - a < 2 ? [] : row.slice(a, z + 1);
}
const nextOf = Q => { const l = Q.row.filter(b => b.k < JOKER); return l.length ? pickOne([...new Set(l.map(b => b.k))]) : 0; };

Object.assign(Game.prototype, {
  // Alan bir elipstir: köşelerdeki puan, sürüm kutusu ve çekim düğmesi boş kalır.
  paradePlace() {
    if (this.place?.stage === this.par_.stage) return this.place; const { W, H, U, touch } = this, tall = H > W, px = pixel(W, H), top = tall ? Math.max(122 * px, U * .3) : Math.max(66 * px, H * .1), low = tall ? H - (touch ? 84 * px : Math.max(U * .28, 96 * px)) : H - (touch ? H * .035 : Math.max(H * .15, 70 * px)), x0 = tall ? U * .02 : W * .03, x1 = tall ? W - U * .02 : W - Math.max(W * .03, 104 * px);
    // Kareye yakın ekranda yol kısa kalır; fenerler biraz küçülünce sıra rahat sığar.
    const w = (x1 - x0) / 2, h = (low - top) / 2, make = d => ({ ...road(this.par_.stage, { x: (x0 + x1) / 2, y: (top + low) / 2, rx: w - d * .56, ry: h - d * .6, d }), d }); let R = make(Math.min(w, h) * .2175); if (R.N < 44) R = make(R.d * Math.max(.6, R.N / 44)); const P = this.place = { ...R, stage: this.par_.stage, L: { x: (x0 + x1) / 2, y: (top + low) / 2 } };
    // Ekran dönünce sıranın kirpiye uzaklığı aynı oranda kalır.
    const Q = this.par_; if (Q.N && Q.row.length && Math.abs(Q.N - P.N) > .01) { const h = Q.row.at(-1).s, k = h > 0 ? h * P.N / Q.N - h : 0; for (const b of Q.row) b.s += k; } Q.N = P.N; return P;
  },
  paradeAt(s) { const { pts } = this.paradePlace(), v = clamp(s * 10, 0, pts.length - 1), i = Math.min(pts.length - 2, v | 0), f = v - i, a = pts[i], b = pts[i + 1]; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, tx: b[0] - a[0], ty: b[1] - a[1] }; },
  paradeSee(b) { const p = this.paradeAt(b.s + b.e); if (b.from && b.born < .14) { const u = b.born / .14; p.x = b.from.x + (p.x - b.from.x) * u; p.y = b.from.y + (p.y - b.from.y) * u; } return p; },
  // Nişan doğrusundaki ilk fener.
  paradeHit(from, vx, vy, reach) {
    const { d } = this.paradePlace(), R = d * .84; let best = null, bt = reach;
    this.par_.row.forEach((b, i) => { if (b.s + b.e < -.2) return; const p = this.paradeSee(b), X = p.x - from.x, Y = p.y - from.y, t = X * vx + Y * vy, q = X * X + Y * Y - t * t; if (t < 0 || q > R * R) return; const u = Math.max(0, t - Math.sqrt(R * R - q)); if (u < bt) { bt = u; best = { i, b, p, x: from.x + vx * u, y: from.y + vy * u }; } }); return best;
  },
  paradeNext() { const { L, d } = this.paradePlace(); return { x: L.x + d * 1.28, y: L.y + d * .78 }; },
  paradeSwap() { const Q = this.par_; [Q.cur, Q.next] = [Q.next, Q.cur]; this.swapped = 0; this.say('tick'); },
  paradeFire() { const Q = this.par_, { L, d } = this.paradePlace(), vx = Math.cos(this.angle), vy = Math.sin(this.angle); this.ball_ = { k: Q.cur, x: L.x + vx * d, y: L.y + vy * d, vx, vy }; Q.cur = Q.next; Q.next = nextOf(Q); this.swapped = 0; this.hold_ = 0; this.fired = this.angle; this.kick_ = this.clock; this.say('launch', 1); },
  paradeMood(name, s = 1.6) { this.face_ = { name, till: this.clock + s }; },
  parade(dt, hands) {
    const { U } = this; this.stars = this.mode.stars; if (!this.par_) { const Q = this.par_ = newRow(this.mode, this.level); Q.cur = nextOf(Q); Q.next = nextOf(Q); } const Q = this.par_, P = this.paradePlace(), { d, L, N } = P; this.angle ??= -Math.PI / 2; this.ups ??= []; this.swapped = (this.swapped ?? 1) + dt;
    for (const f of this.ups) { f.t += dt; } this.ups = this.ups.filter(f => f.t < 2.6); const turn = p => Math.atan2(p.y - L.y, p.x - L.x), off = p => Math.hypot(p.x - L.x, p.y - L.y);
    if (this.touch) {
      const q = this.pts?.at(-1), s = this.shot; if (q && off(q) > d * 1.1) this.angle = turn(q); this.pointing = !!q;
      // Robota ya da yanındaki fenere dokunmak ikisini değiştirir. Fener uçarken yapılan atış sırada bekler.
      if (s) { const n = this.paradeNext(); if (off(s) < d * 1.05 || Math.hypot(s.x - n.x, s.y - n.y) < d * .8) this.paradeSwap(); else this.queued = turn(s); }
      if (this.queued != null && !this.ball_ && !Q.enter) { this.angle = this.queued; this.queued = null; this.paradeFire(); }
    } else {
      const n = this.paradeNext(), real = hands.filter(h => !h.lost), on = real.some(h => Math.hypot(h.l[8].x - n.x, h.l[8].y - n.y) < d * .85), h = on ? null : real.filter(h => off(h.l[8]) > d * 1.1).sort((a, b) => a.l[8].y - b.l[8].y)[0]; this.pointing = !!h; this.mark = h?.l[8];
      this.over_ = on ? (this.over_ || 0) + dt : 0; if (on && this.over_ >= .6 && this.over_ - dt < .6) this.paradeSwap();
      if (h) {
        const a = turn(h.l[8]), v = Math.atan2(Math.sin(a - this.angle), Math.cos(a - this.angle)); this.angle += v * (1 - Math.exp(-dt * 12)); if (this.anchor == null || Math.abs(Math.atan2(Math.sin(this.angle - this.anchor), Math.cos(this.angle - this.anchor))) > .08) { this.anchor = this.angle; this.hold_ = 0; }
        // Son atıştan beri kıpırdamayan el daha uzun bekler, yoksa duran oyuncu fenerlerini boşa harcar.
        this.need_ = Math.abs(this.angle - (this.fired ?? 9)) < .06 ? 2 : .9; if (!this.ball_ && !Q.enter) this.hold_ = (this.hold_ || 0) + dt; if (this.hold_ > this.need_) this.paradeFire();
      } else { this.hold_ = 0; this.anchor = null; }
    }
    this.paradeWalk(dt, Q, N); const b = this.ball_; if (!b || !Q.row.length) return;
    const go = d * 19 * dt, hit = this.paradeHit(b, b.vx, b.vy, go); if (hit) { this.ball_ = null; this.paradeLand(b.k, hit); return; }
    b.x += b.vx * go; b.y += b.vy * go; if (b.x < -d || b.y < -d || b.x > this.W + d || b.y > this.H + d) { this.ball_ = null; this.series = 0; }
  },
  // Sıra önce hızla girer, sonra yavaş yürür. Kirpiye yaklaşınca biraz ağırlaşır.
  paradeWalk(dt, Q, N) {
    for (const b of Q.row) { b.e *= Math.exp(-dt * 11); if (b.born < 1) b.born += dt; } if (!Q.row.length) return; const head = Q.row.at(-1), calm = this.mode.floor, left = N - head.s;
    if (Q.enter && head.s > Math.min(Q.row.length * .8, N * .42)) Q.enter = false; Q.back = Math.max(0, (Q.back || 0) - dt);
    const v = Q.enter ? 9 : Q.back ? 0 : calm && left < N * .22 ? 0 : this.mode.pace * N / 50 * (1 + Math.min(2.4, (Q.stage - 1) * (calm ? .07 : .22))) * (left < 7 ? .7 : 1);
    for (const b of march(Q, v, dt)) { const f = flyers(Q, b); if (f.length) this.paradeUp(f, ++Q.combo); } if (Q.row.length && Q.row.at(-1).s >= N) this.paradeWake(Q, N);
  },
  paradeLand(k, { i, b, p, x, y }) {
    const Q = this.par_; Q.combo = 0; if (k === WIND) { this.paradeBlow(8); this.series = 0; this.say('whoosh'); this.burst(x, y, '#bff4ff', 26, 1.2); return; }
    const ahead = (x - p.x) * p.tx + (y - p.y) * p.ty > 0, n = insert(Q, k, i, ahead, { x, y }), f = flyers(Q, n); if (f.length) this.paradeUp(f, 0); else { this.series = 0; this.say('catch', .7); }
  },
  paradeBlow(far) { const Q = this.par_, row = Q.row; for (let j = 0; j < row.length; j++) { row[j].s -= far; row[j].e += far; } Q.back = .8; },
  paradeUp(list, combo) {
    const Q = this.par_, mid = this.paradeSee(list[list.length >> 1]), { d } = this.paradePlace(), n = list.length; list.forEach((b, i) => { const p = this.paradeSee(b); this.ups.push({ k: b.k, x: p.x, y: p.y, t: -i * .05, seed: Math.random() * 6 }); this.burst(p.x, p.y, tint(b.k), 5, .6); try { this.sound?.note(392 * 2 ** (SCALE[Math.min(i + combo * 2, 10)] / 12), .5, .5, i * .06, 'marimba'); } catch (e) { console.warn(e); } });
    Q.row = Q.row.filter(b => !list.includes(b)); this.say('pop', 1); this.gain(n + combo * 5, mid.x, mid.y - d * .4); this.bestSeries = Math.max(this.bestSeries, ++this.series); if (combo) { this.pops.push({ t: fill(T.series, { n: combo + 1 }), x: mid.x, y: mid.y - d * 1.3, age: 0, c: '#7dff9b' }); this.say('star'); } if (combo || n > 4) this.paradeMood('robot-sevinc');
    if (!Q.row.length) { this.paradeClear(); return; } const slot = ['next', 'cur'].find(q => Q[q] < JOKER), gift = this.series % 6 === 3 ? JOKER : this.series && this.series % 6 === 0 ? WIND : null, { L } = this.paradePlace();
    if (gift !== null && slot && !combo) { Q[slot] = gift; this.swapped = 0; this.pops.push({ t: T.paradeWords[gift === JOKER ? 1 : 2], x: L.x, y: L.y - d * 1.7, age: -.6, c: '#7dffea' }); this.say('star'); }
    const left = new Set(Q.row.map(b => b.k)); for (const q of ['cur', 'next']) if (Q[q] < JOKER && !left.has(Q[q])) Q[q] = nextOf(Q);
  },
  // İlk fener kirpiye vardı: kirpi uyanır, can gider, sıra geri çekilir.
  paradeWake(Q, N) { const far = Q.row.at(-1).s - Math.min(Q.row.length * .6, N * .35), h = this.paradeAt(N); this.paradeBlow(far); Q.woke = this.clock; this.paradeMood('robot-uzgun', 2); this.pops.push({ t: T.paradeWords[3], x: h.x, y: h.y - this.U * .08, age: -.4, c: '#ffb45a' }); this.series = 0; this.lose(); },
  paradeClear() {
    this.gain(20, this.W / 2, this.H * .4); this.confetti(); this.say('cheer'); this.paradeMood('robot-sevinc', 3); if (this.level >= this.mode.floor) { this.party = 6; this.finish(); return; }
    this.level++; const Q = this.par_ = newRow(this.mode, this.level); Q.cur = nextOf(Q); Q.next = nextOf(Q); this.ball_ = null; this.queued = null; this.banner = { t: fill(T.level, { n: this.level }), at: this.clock };
  },
  paradeDraw(x) {
    if (!this.par_ || this.over && !this.demo) return; const { U, W, H } = this, Q = this.par_, P = this.paradePlace(), { d, L, N } = P, t = this.clock, scene = this.view?.scene?.lanterns ? this.view.scene : null, a = this.angle ?? -Math.PI / 2, vx = Math.cos(a), vy = Math.sin(a), wait = Math.min(1, this.swapped * 6), nx = this.paradeNext(), end = this.paradeAt(N), woke = t - (Q.woke ?? -9) < 2.2, head = Q.row.at(-1), low = !!head && N - head.s < 7;
    const list = []; for (const b of Q.row) { const s = b.s + b.e; if (s > -.95) { const p = this.paradeSee(b); list.push({ k: b.k, x: p.x, y: p.y, s: clamp(s + 1, .05, 1), n: b.s }); } }
    const cur = { k: Q.cur, x: L.x + vx * d * 1.08 * wait + (nx.x - L.x) * (1 - wait), y: L.y + vy * d * 1.08 * wait + (nx.y - L.y) * (1 - wait), s: .6 + .35 * wait }, fly = this.ball_, nxt = { k: Q.next, x: nx.x, y: nx.y, s: .62 }; if (fly) list.push({ k: fly.k, x: fly.x, y: fly.y, s: 1, z: .3 });
    const f = this.face_, name = f && f.till > t ? f.name : 'robot-merhaba';
    if (scene) { scene.seat(P, W, H, !this.touch); scene.draw(x, { list: [...list, { ...cur, z: .5 }, { ...nxt, z: .4 }], ups: this.ups || [], a, mood: name === 'robot-sevinc' ? 'joy' : name === 'robot-uzgun' ? 'sad' : low ? 'low' : '', woke, low, t, dt: t - (this.paradeSeen_ ?? t) }); this.paradeSeen_ = t; }
    else {
      const trace = () => { x.beginPath(); P.pts.forEach((p, i) => { if (i % 3 === 0 || i === P.pts.length - 1) i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.stroke(); }; x.lineJoin = x.lineCap = 'round'; for (const [c, w] of [['#0d0a1690', 1.12], [low ? '#7a3550d0' : '#5b4a86d0', .92]]) { x.strokeStyle = c; x.lineWidth = d * w; trace(); }
      x.fillStyle = '#2a1f4a'; x.beginPath(); x.arc(P.pts[0][0], P.pts[0][1], d * .62, 0, TAU); x.fill(); x.strokeStyle = '#ffcb2e'; x.lineWidth = d * .1; x.stroke(); drawSleeper(x, end.x, end.y, d * 1.25, woke, t); for (const q of list) lantern(x, q.k, q.x, q.y, d * q.s);
      const z = d * 1.9; x.drawImage(sprite(name), L.x - z / 2, L.y - z / 2 + Math.sin(t * 2.4) * d * .04, z, z); lantern(x, nxt.k, nxt.x, nxt.y, d * nxt.s); lantern(x, cur.k, cur.x, cur.y, d * cur.s); for (const q of this.ups || []) if (q.t > 0) { const u = q.t / 2.6; x.globalAlpha = clamp((1 - u) * 2, 0, 1); lantern(x, q.k, q.x + Math.sin(q.t * 3 + q.seed) * d * .3, q.y - U * .5 * u * (1 + u), d * (1 - .5 * u)); x.globalAlpha = 1; }
    }
    if (!fly && !Q.enter && !(this.wait > 0)) {
      const from = { x: L.x + vx * d, y: L.y + vy * d }, hit = this.paradeHit(from, vx, vy, 1 / 0), far = hit ? Math.hypot(hit.x - from.x, hit.y - from.y) : Math.max(W, H), gap = d * .42, move = t * 3 % 1; x.fillStyle = '#fff'; for (let i = 1.3 + move; i * gap < far * this.mode.far; i++) { x.globalAlpha = .9 - .5 * i * gap / far; x.beginPath(); x.arc(from.x + vx * i * gap, from.y + vy * i * gap, d * .07, 0, TAU); x.fill(); } x.globalAlpha = 1;
      if (hit && this.mode.far === 1) for (const [c, w] of [[INK, .16], ['#fff', .08]]) { x.strokeStyle = c; x.lineWidth = d * w; x.beginPath(); x.arc(hit.p.x, hit.p.y, d * .56, 0, TAU); x.stroke(); }
    }
    if (this.over_ > 0 && this.over_ < .6) this.hogsArc?.(x, nx, d * .5, this.over_ / .6, d);
    if (!this.touch && this.pointing && this.mark && !fly) { const u = clamp((this.hold_ || 0) / this.need_, 0, 1), r = U * .045; for (const [c, w, e] of [['#1c143090', .018, 1], ['#ffcb2e', .012, u]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.arc(this.mark.x, this.mark.y, r, -TAU / 4, -TAU / 4 + TAU * e); x.stroke(); } }
  },
});

// Fenerlerin üstündeki biçimler renkleri ayırt edemeyenler içindir. Merkez (0, 0), boy yaklaşık 1.
export function sign(x, k) {
  const poly = (n, a, r, inner = 1) => { x.beginPath(); for (let i = 0; i < n; i++) { const v = a + i / n * TAU, z = i % 2 ? r * inner : r; x.lineTo(Math.cos(v) * z, Math.sin(v) * z); } x.closePath(); x.fill(); };
  [() => { x.beginPath(); x.moveTo(0, .42); x.bezierCurveTo(-.75, -.05, -.38, -.55, 0, -.2); x.bezierCurveTo(.38, -.55, .75, -.05, 0, .42); x.fill(); }, () => { x.beginPath(); x.moveTo(0, -.5); x.bezierCurveTo(.12, -.25, .36, -.02, .36, .16); x.arc(0, .16, .36, 0, Math.PI); x.bezierCurveTo(-.36, -.02, -.12, -.25, 0, -.5); x.fill(); }, () => poly(10, -TAU / 4, .5, .48), () => { x.beginPath(); x.moveTo(-.42, .42); x.quadraticCurveTo(-.5, -.42, .44, -.44); x.quadraticCurveTo(.5, .4, -.42, .42); x.fill(); }, () => { x.beginPath(); x.arc(0, 0, .44, .6, TAU - .6); x.arc(.24, 0, .27, TAU - 1.2, 1.2, true); x.fill(); }, () => poly(4, 0, .5), () => poly(8, -TAU / 4, .55, .36), () => { x.lineCap = 'round'; x.lineWidth = .11; x.strokeStyle = x.fillStyle; for (const [y, w] of [[-.24, .3], [0, .44], [.24, .24]]) { x.beginPath(); x.moveTo(-.44, y); x.lineTo(w - .1, y); x.arc(w - .1, y - .1, .1, TAU / 4, -TAU / 2, true); x.stroke(); } }][k]();
}
const drawn = {};
export function drawPaper(x, k) {
  let c = tint(k); if (k === JOKER) { c = x.createLinearGradient(-.4, -.4, .4, .4); PAINT.forEach((_, i) => c.addColorStop(i / 5, PAINT[[0, 5, 2, 3, 1, 4][i]])); } else if (k === WIND) c = '#5fd4f0';
  x.fillStyle = '#3a2a1c'; x.beginPath(); x.roundRect(-.17, -.5, .34, .12, .04); x.fill(); x.beginPath(); x.roundRect(-.17, .38, .34, .12, .04); x.fill(); x.fillStyle = c; x.beginPath(); x.ellipse(0, 0, .48, .42, 0, 0, TAU); x.fill(); const g = x.createRadialGradient(0, .06, .04, 0, .02, .5); g.addColorStop(0, '#fff6c8b0'); g.addColorStop(.6, '#fff6c820'); g.addColorStop(1, '#1c143060'); x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, .48, .42, 0, 0, TAU); x.fill();
  x.strokeStyle = '#1c143038'; x.lineWidth = .014; for (const r of [.16, .33]) { x.beginPath(); x.ellipse(0, 0, r, .42, 0, 0, TAU); x.stroke(); } x.save(); x.scale(.44, .44); x.fillStyle = '#fff'; x.shadowColor = '#0008'; x.shadowBlur = 6; sign(x, k); x.restore();
}
function lantern(x, k, X, Y, s) { let c = drawn[k]; if (!c) { c = drawn[k] = document.createElement('canvas'); c.width = c.height = 176; const g = c.getContext('2d'); g.translate(88, 88); g.scale(160, 160); drawPaper(g, k); } x.drawImage(c, X - s * .55, Y - s * .55, s * 1.1, s * 1.1); }
// Uyuyan kirpi: yaprak yatağında, gözleri kapalı; uyanınca gözleri açılır.
export function drawSleeper(x, X, Y, s, woke, t) {
  x.save(); x.translate(X, Y); x.scale(s, s); x.fillStyle = '#d9772e'; for (let i = 0; i < 7; i++) { x.save(); x.translate((i - 3) * .15, .30 + (i % 2) * .06); x.rotate((i - 3) * -.35 + (i % 2)); x.beginPath(); x.ellipse(0, 0, .19, .09, 0, 0, TAU); x.fill(); x.restore(); } x.fillStyle = '#6b4228'; x.beginPath(); for (let i = 0; i <= 22; i++) { const a = Math.PI * (.92 + i / 22 * 1.16), r = i % 2 ? .36 : .47; x.lineTo(Math.cos(a) * r, .1 + Math.sin(a) * r); } x.closePath(); x.fill();
  x.fillStyle = '#f3d3a4'; x.beginPath(); x.ellipse(.04, .10, .30, .20, 0, 0, TAU); x.fill(); x.fillStyle = INK; x.beginPath(); x.arc(.04, .14, .045, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = .035; x.lineCap = 'round'; for (const v of [-.09, .17]) { x.beginPath(); if (woke) { x.arc(v, .04, .045, 0, TAU); x.fill(); } else { x.arc(v, .03, .05, .2, Math.PI - .2); x.stroke(); } }
  if (!woke) { x.fillStyle = '#fff'; for (let i = 0; i < 2; i++) { const u = (t * .5 + i / 2) % 1; x.globalAlpha = 1 - u; x.font = `900 ${.16 + u * .16}px system-ui, sans-serif`; x.fillText('z', .26 + u * .22, -.24 - u * .4); } } x.restore();
}
