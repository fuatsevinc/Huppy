// Şişme parkur: maskot, denizin üstündeki şişme parkurda dokuz robotla yarışır. Oyuncu gideceği yeri gösterir, basılı tuttukça robot koşar, bırakınca bekler.
// Dönen kol, sallanan top, kayan duvar, inip çıkan direk, yüzen sal, dönen disk ve yumruk: hepsinin yeri yalnızca saate bağlıdır, izleyen zamanını bulur.
// Klasik: üç can, denize düşünce biri gider, her yarış biraz hızlanır. Süreli: 90 saniyede en çok puan. Sakin: kenarlar korkuluklu, engeller yavaş, denize düşülmez.
// Dünya: x sağa, n ileri, y yukarı, birim metre. Görüntü park3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { curled } from './swing.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const HALF = 4.4, REST = 5, BODY = .38, END = 12, PULL = 22, STEP = 1 / 60, FOES = 9;   // HALF: yolun yarı eni. REST: iki engel arası boş yer. BODY: robotun yarıçapı. END: bitişten sonraki yer
// run: oyuncunun hızı. pace: engellerin hızı (ilk, yarış başına artış, en çok). wit: rakibin engeli okuma payı.
export const RULES = { klasik: { run: 6.2, pace: [.85, .12, 2.1], wit: .74 }, sure: { run: 6.8, pace: [.95, .05, 1.2], wit: .75, free: true }, sakin: { run: 5.2, pace: [.55, .02, .65], wit: .6, free: true, calm: true } };
export const PRIZE = [20, 15, 12, 10, 8, 7, 6, 5, 4, 3];
// L: engelin yol boyunca uzunluğu. sea: ortasında düşülecek boşluk var, sakin sürümde kullanılmaz.
export const KINDS = { cark: { L: 10 }, sarkac: { L: 9 }, duvar: { L: 5 }, direk: { L: 5 }, sal: { L: 9, sea: true }, disk: { L: 9, sea: true }, yumruk: { L: 8 } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'park', icon: 'sisme-parkur', lives: 3, plain: true, ownEnd: true, load: root => import('./park3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [60, 150, 300] }, { id: 'sure', how: 'parkRush', def: { lives: 0, time: 90 }, stars: [90, 160, 210] }, { id: 'sakin', how: 'parkCalm', def: { lives: 0, time: 90, calm: true }, stars: [70, 120, 165] }] });
SPRITES.push('sisme-parkur', 'pil');

// ---- engellerin saate bağlı yerleri. u: engelin başından uzaklık
export const arm = (o, t) => o.at + o.w * t;                                          // dönen kolun açısı
export const ball = (o, i, t) => 3.3 * Math.sin(o.w * t + o.at + i * 2.1);              // sallanan topun yeri
export const gap = (o, t) => 2.5 * Math.sin(o.w * .8 * t + o.at);                      // kayan duvarın açıklığı
export const post = (o, i, t) => clamp(.5 + 1.5 * Math.sin(o.w * t + o.at + i * 1.9), 0, 1);   // direğin yüksekliği, 0 ile 1 arası
export const raft = (o, i, t) => 2.1 * Math.sin(o.w * .75 * t + o.at + i * 2.4);        // salın yeri
export const fist = (o, i, t) => { const u = ((o.w * t * .32 + o.at + i * .5) % 1 + 1) % 1; return u < .10 ? u / .10 : u < .30 ? 1 : u < .50 ? (.50 - u) / .20 : 0; };   // yumruğun uzaması
export const GAP = 1.35, RAFT = 1.75, DISC = 4.5, FIST = 4.6, POLES = [-3.3, -1.1, 1.1, 3.3];

export const zone = (Q, n) => Q.course.find(o => n >= o.n && n < o.n + o.L);
// Basılan yer: yoksa null, varsa yerin kendi hızı.
const STILL = { vx: 0, vn: 0 };
export function floor(Q, x, n, t) {
  if (n < -9 || n > Q.end + END) return null; const o = zone(Q, n), u = o ? n - o.n : 0;
  if (o?.kind === 'sal') { const i = u < o.L / 2 ? 0 : 1, c = raft(o, i, t); return Math.abs(x - c) < RAFT + .15 ? { vx: (raft(o, i, t + .02) - c) / .02, vn: 0 } : null; }
  if (o?.kind === 'disk') { const d = u - o.L / 2; return Math.hypot(x, d) < DISC + .1 ? { vx: -o.w * .55 * d, vn: o.w * .55 * x } : null; }
  return Math.abs(x) < HALF + .15 ? STILL : null;
}
// Çarpan engel: itme hızı döner.
export function knock(Q, x, n, t) {
  const o = zone(Q, n); if (!o) return null; const u = n - o.n;
  if (o.kind === 'cark') { const d = u - o.L / 2, a = arm(o, t), r = x * Math.cos(a) + d * Math.sin(a), s = -x * Math.sin(a) + d * Math.cos(a); if (Math.abs(r) < 4.3 && Math.abs(s) < .24 + BODY) { const g = Math.sign(s) || 1, f = 4 + Math.abs(o.w * r); return { vx: -Math.sin(a) * g * f, vn: Math.cos(a) * g * f }; } }
  if (o.kind === 'sarkac') for (const i of [0, 1]) { const c = ball(o, i, t), d = u - 2.5 - i * 4; if (Math.hypot(x - c, d) < 1.0 + BODY) { const v = Math.cos(o.w * t + o.at + i * 2.1); return { vx: (Math.sign(v) || 1) * (4 + 4 * Math.abs(v)), vn: d < 0 ? -3 : 2 }; } }
  if (o.kind === 'yumruk') for (const i of [0, 1]) { const k = fist(o, i, t), s = i ? -1 : 1; if (k > .15 && Math.abs(u - 2.2 - i * 3.6) < .62 + BODY && s * x > HALF - FIST * k - BODY) return { vx: -s * 9, vn: -1 }; }
  return null;
}
// Geçilmeyen engel: duvar ve kalkık direk.
export function solid(Q, x, n, t) {
  const o = zone(Q, n); if (!o || Math.abs(n - o.n - o.L / 2) > .30 + BODY) return false; if (o.kind === 'duvar') return Math.abs(x - gap(o, t)) > GAP - BODY * .7; if (o.kind === 'direk') return POLES.some((c, i) => post(o, i, t) > .25 && Math.abs(x - c) < 1.0 + BODY * .6); return false;
}
// Bir robotun küçük bir adımı. want: gitmek istediği x, go: koşuyor mu. Oyuncu, rakipler ve ileriyi deneyen akıl aynı kuralı kullanır.
export function stride(Q, R, b, t, h, want, go) {
  b.inv = Math.max(0, b.inv - h); b.down = Math.max(0, b.down - h); b.t += h; const g = b.y >= -.001 && b.y < .05 ? floor(Q, b.x, b.n, t) : null, up = b.y > .05;
  if (g || up) { const f = b.down > 0 ? 2.2 : 14, vx = b.down > 0 ? 0 : clamp((want - b.x) * 7, -5.6, 5.6) * (go || Math.abs(want - b.x) > .3 ? 1 : 0), vn = b.down > 0 || !go ? 0 : b.run; b.vx += (vx - b.vx) * Math.min(1, h * f); b.vn += (vn - b.vn) * Math.min(1, h * f); }
  let x = b.x + (b.vx + (g ? g.vx : 0)) * h, n = b.n + (b.vn + (g ? g.vn : 0)) * h; if (R.calm) x = clamp(x, -HALF + BODY, HALF - BODY); n = Math.max(-8.6, n);
  if (solid(Q, x, n, t)) { if (!solid(Q, x, b.n, t)) { n = b.n; b.vn = 0; } else if (!solid(Q, b.x, n, t)) { x = b.x; b.vx = 0; } else { const o = zone(Q, b.n) || zone(Q, n), m = o.n + o.L / 2; n = b.n < m ? Math.min(b.n, m - .31 - BODY) : Math.max(b.n, m + .31 + BODY); x = b.x; b.vn = 0; } b.block = true; } else b.block = false;
  b.x = x; b.n = n; b.step += Math.hypot(b.vx, b.vn) * h; if (up || (!g && b.y > -9) || b.vy > 0) { b.vy -= PULL * h; b.y += b.vy * h; if (b.y <= 0 && b.y > -.7 && b.vy < 0 && floor(Q, b.x, b.n, t)) { b.y = 0; b.vy = 0; } } else { b.y = 0; b.vy = 0; }
  if (b.y < -.7) { b.fell = true; return; } if (!b.inv && b.y < 1.2) { const k = knock(Q, b.x, b.n, t); if (k) { b.vx = k.vx; b.vn = k.vn; b.vy = 4.2; b.y = Math.max(b.y, .06); b.down = .85; b.inv = 1.3; b.hits++; } }
}
const mate = (x, n, run) => ({ x, n, y: 0, vx: 0, vn: 0, vy: 0, run, step: hash(x * 3 + n) * 3, down: 0, inv: 0, t: 0, hits: 0, block: false, fell: false, done: 0, wet: 0, want: x, go: true, think: hash(n * 7 + x) * .3, dare: 0 });
// Akıl: birkaç yolu ilerideki iki saniye için dener, engele çarpmadan en ileri gideni seçer.
export function plan(Q, R, b, t, far = 1.9) {
  let best = null; for (const [want, go] of [[b.want, true], [0, true], [-3, true], [3, true], [-1.6, true], [1.6, true], [b.x, false], [0, false]]) {
    const c = { ...b }; let s = 0; while (s < far && !c.fell && c.hits === b.hits) { stride(Q, R, c, t + s, .05, want, go); s += .05; } const bad = c.fell || c.hits > b.hits, v = (bad ? -50 + s * 10 : 0) + (c.n - b.n) - Math.abs(want - b.x) * .02; if (!best || v > best.v + .05) best = { v, want, go }; } return best;
}
export function lay(seed, level, R) {
  const names = Object.keys(KINDS).filter(k => !R.calm || !KINDS[k].sea), pace = Math.min(R.pace[2], R.pace[0] + R.pace[1] * level), list = [], N = Math.min(9, 6 + (level >> 1)); let n = 9, bag = [];
  for (let i = 0; i < N; i++) { if (!bag.length) bag = names.map((k, j) => [k, hash(seed + i * 5.3 + j * 1.7)]).sort((a, b) => a[1] - b[1]).map(q => q[0]); let k = bag.pop(); if (!i && !level && KINDS[k].sea) { bag.unshift(k); k = 'duvar'; bag = bag.filter(q => q !== k); } if (list.at(-1)?.kind === k) { const j = bag.pop(); if (j) { bag.unshift(k); k = j; } } const L = KINDS[k].L; list.push({ no: i, kind: k, n, L, w: (k === 'cark' ? 1.25 : k === 'disk' ? 1.1 : 1.7) * pace * (hash(seed + i) < .5 && k !== 'yumruk' ? -1 : 1), at: hash(seed + i * 3.1) * TAU }); n += L + REST; }
  return { course: list, end: n };
}

Object.assign(Game.prototype, {
  parkRules() { return RULES[this.mode?.id] || RULES.klasik; },
  parkStart() { const Q = { seed: Math.floor(Math.random() * 900), level: 0, t: 0, me: null, foes: [], cells: [], win: 0, place: 0, passed: 0, wait: 0, fell: 0, rank: 1 }; this.parkRace(Q); return Q; },
  // Yeni yarış: parkur, piller ve rakipler.
  parkRace(Q) {
    const R = this.parkRules(), s = Q.seed + Q.level * 31; Object.assign(Q, lay(s, Q.level, R)); Q.t = 0; Q.passed = 0; Q.win = 0; Q.place = 0; Q.shut = 0; Q.look = undefined; Q.me = mate(0, -1.5, R.run); Q.me.think = 0;
    Q.foes = Array.from({ length: FOES }, (_, i) => { const b = mate(((i % 5) - 2) * 1.7 + (i > 4 ? .85 : 0), -3.2 - Math.floor(i / 5) * 1.5, R.run * (.80 + .17 * hash(s + i * 7))); b.no = i; b.wit = clamp(R.wit + .02 * Q.level + (hash(s + i) - .5) * .3, .3, .95); return b; });
    Q.cells = []; for (const o of Q.course) { const x = (hash(s + o.no * 2.3) - .5) * 5; for (let i = 0; i < 3; i++) Q.cells.push({ x: x + (i - 1) * .1, n: o.n - 3.6 + i * 1.1 }); if (!KINDS[o.kind].sea && o.kind !== 'cark') Q.cells.push({ x: -x * .8, n: o.n + o.L / 2 + 1.2 }); }
  },
  // Kamerada el açıkken koşar, yumulunca bekler; kamerasız basılı tutunca koşar (touch.js parkPad yazar).
  parkAim(Q, hands) {
    const me = Q.me; if (this.touch) { const P = this.parkPad; return P ? { want: P.x * (HALF - .5), go: P.go } : { want: me.x, go: false }; }
    const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; if (!h) return { want: me.x, go: false }; const k = curled(h.l); Q.fist = Q.fist ? k < 1.42 : k < 1.24; return { want: clamp((h.c.x / this.W - .5) / .30, -1, 1) * (HALF - .5), go: !Q.fist };
  },
  park(dt, hands) {
    const Q = this.park_ ||= this.parkStart(), R = this.parkRules(), me = Q.me; this.stars = this.mode?.stars; const aim = this.parkAim(Q, hands); if (this.ending > 0) { if (me.fell && me.y > -3) { me.vy -= PULL * dt; me.y += me.vy * dt; } return; }
    if (Q.win > 0) { Q.win -= dt; if (Q.win <= 0) { Q.level++; this.parkRace(Q); this.banner = { t: `${Q.level + 1}`, at: this.clock }; this.say('go'); return; } }
    for (let left = Math.min(dt, .05); left > 1e-6; left -= STEP) { const h = Math.min(STEP, left); Q.t += h; this.parkMove(Q, R, me, h, Q.win > 0 ? { want: 0, go: me.n < Q.end + 5 } : aim, true); for (const b of Q.foes) this.parkMove(Q, R, b, h, b); this.parkCrowd(Q); }
    for (const b of Q.foes) if (!b.wet && (b.think -= dt) <= 0) { b.think = .22 + .12 * hash(b.t + b.no); if (b.done) { b.want = (b.no % 5 - 2) * 1.7; b.go = b.n < Q.end + 3 + (b.no % 3) * 1.6; continue; } if (b.dare > 0) { b.dare -= .3; continue; } const o = Q.course.find(o => b.n < o.n + o.L && b.n > o.n - 1.6); if (o && b.at !== o.no) { b.at = o.no; if (hash(b.no * 9.1 + o.no * 3.3 + Q.seed + Q.level) > b.wit) { b.dare = 1.6; b.go = true; b.want = clamp(b.x + (hash(b.t) - .5) * 3, -3, 3); continue; } } const p = plan(Q, R, b, Q.t, 1.6); b.want = clamp(p.want + (hash(b.no) - .5) * .5, -3.6, 3.6); b.go = p.go; }
    // Herkes bitirdikten sonra yarış 15 saniye daha açık kalır; Klasik'te yetişemeyen bir can verir ve aynı parkura yeniden başlar.
    if (!Q.win && !R.calm && Q.foes.every(b => b.done)) { const was = Math.ceil(15 - Q.shut); Q.shut += dt; const k = Math.ceil(15 - Q.shut); if (k < was && k <= 5 && k > 0) { this.banner = { t: `${k}`, at: this.clock }; this.say('tick'); } if (Q.shut >= 15) { this.say('miss'); this.series = 0; if (!R.free) this.lose(1); if (!(this.ending > 0) && !this.over) this.parkRace(Q); return; } }
    if (Q.win > 0) return; Q.rank = 1 + Q.foes.filter(b => b.done || b.n > me.n).length;
    for (const c of Q.cells) if (!c.got && me.y > -.2 && me.y < 1.2 && Math.hypot(c.x - me.x, c.n - me.n) < .85) { c.got = true; const p = this.parkPoint(c.x, c.n, .8); this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 7, .5); this.say('catch'); }
    const o = Q.course[Q.passed]; if (o && me.y >= 0 && me.n > o.n + o.L + .3) { Q.passed++; const p = this.parkPoint(me.x, me.n, 2.2); this.gain(3, p.x, p.y); this.say('star', .8); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); }
    if (me.n > Q.end && me.y >= 0) { Q.place = Q.rank; Q.win = 3; me.inv = 9; const p = this.parkPoint(me.x, me.n, 2.4), s = PRIZE[Q.place - 1] || 3; this.gain(s, p.x, p.y); this.burst(p.x, p.y, '#ffd23a', 40); this.banner = { t: `${Q.place}. +${s}`, at: this.clock }; this.say(Q.place <= 3 ? 'cheer' : 'level'); }
  },
  parkMove(Q, R, b, h, aim, mine) {
    if (b.wet > 0) { b.wet -= h; b.vy -= PULL * h; b.y = Math.max(-8.4, b.y + b.vy * h); if (b.wet <= 0) { const o = Q.course.find(o => b.n < o.n + o.L), n = o ? o.n - 2 : b.n - 1; Object.assign(b, { x: mine ? 0 : (b.no % 5 - 2) * 1.2, n, y: 2.6, vx: 0, vn: 0, vy: 0, inv: 1.6, down: 0, fell: false, wet: 0, at: -1, dare: 0 }); } return; }
    const hits = b.hits; stride(Q, R, b, Q.t, h, aim.want, aim.go); if (mine && b.hits > hits) { this.shake = .22; this.say('bonk'); this.series = 0; } if (!b.done && b.n > Q.end) b.done = Q.t;
    if (b.fell) { b.wet = mine ? 1.15 : 1.6; if (mine) { Q.fell++; this.series = 0; this.say('splash'); if (!R.free) this.lose(1); } }
  },
  // Robotlar birbirinin içine girmez, yan yana sıkışınca hafifçe itişir.
  parkCrowd(Q) { const L = [Q.me, ...Q.foes]; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.x - a.x, dn = b.n - a.n, d = Math.hypot(dx, dn); if (d > .74 || d < 1e-4 || a.wet || b.wet || Math.abs(a.y - b.y) > 1 || a.inv > 1 || b.inv > 1) continue; const k = (.74 - d) / d, m = i ? .10 : .03, w = i ? .10 : .17, go = (q, f) => { const x = q.x + dx * k * f, n = q.n + dn * k * f; if (!solid(Q, x, n, Q.t) && Math.abs(x) < HALF) { q.x = x; q.n = n; } }; go(a, -m); go(b, w); } },

  // ---- çizim: kamera robotu arkadan ve yukarıdan izler
  parkPoint(x, n, up) { if (this.deep_) return this.view.scene.point(x, n, up, this.W, this.H); const { W, H } = this, L = this.park_.look || { x: 0, n: 0 }, d = Math.max(1.2, n - L.n + 9), s = Math.min(H * 1.05, W * 1.25) / d; return { x: W / 2 + (x - L.x) * s, y: H * .20 + (6.2 - up) * s, s }; },
  parkDraw(x, dt = .016) {
    const Q = this.park_ ||= this.parkStart(), { W, H } = this, me = Q.me, L = Q.look ||= { x: me.x * .6, n: me.n }, e = 1 - Math.exp(-dt * 6); L.x += (me.x * .6 - L.x) * e; L.n += ((me.wet ? L.n : me.n) - L.n) * e; const art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, end: this.ending > 0, calm: !!this.parkRules().calm }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.parkFlat(x, Q); x.restore();
  },
  parkFlat(x, Q) {
    const { W, H } = this, P = (a, n, u = 0) => this.parkPoint(a, n, u), L = Q.look, t = Q.t, g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd8f5'); g.addColorStop(.2, '#d8f3fb'); g.addColorStop(.21, '#1b9fc0'); g.addColorStop(1, '#0d6f9c'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    const quad = (x0, x1, n0, n1, c, up = 0) => { n0 = Math.max(n0, L.n - 7.5); if (n1 <= n0) return; x.fillStyle = c; x.beginPath(); for (const [a, n] of [[x0, n0], [x1, n0], [x1, n1], [x0, n1]]) { const p = P(a, n, up); x.lineTo(p.x, p.y); } x.fill(); }, wall = (x0, x1, n, up, c) => { if (n < L.n - 7) return; const a = P(x0, n), b = P(x1, n), h = a.s * up; x.fillStyle = c; x.fillRect(a.x, a.y - h, b.x - a.x, h); }, dot = (a, n, u, r, c) => { if (n < L.n - 7) return; const p = P(a, n, u); x.fillStyle = c; x.beginPath(); x.arc(p.x, p.y, r * p.s, 0, TAU); x.fill(); };
    const list = [], far = L.n + 46; let from = -9; for (const o of Q.course) { if (KINDS[o.kind].sea) { quad(-HALF, HALF, from, o.n, '#ff8fb8'); from = o.n + o.L; } } quad(-HALF, HALF, from, Q.end + END, '#ff8fb8'); quad(-HALF, HALF, Q.end, Q.end + .8, '#ffffff'); quad(-HALF, HALF, 0, .4, '#ffffff');
    for (const o of Q.course) { if (o.n > far || o.n + o.L < L.n - 7) continue; const m = o.n + o.L / 2, k = o.kind; if (k !== 'sal' && k !== 'disk') quad(-HALF, HALF, o.n, o.n + o.L, '#ffd45e'); if (k === 'sal') for (const i of [0, 1]) { const c = raft(o, i, t); quad(c - RAFT, c + RAFT, o.n + i * o.L / 2, o.n + (i + 1) * o.L / 2, '#7be0c3'); } if (k === 'disk') { x.fillStyle = '#7be0c3'; x.beginPath(); for (let i = 0; i < 28; i++) { const p = P(DISC * Math.cos(i / 28 * TAU), Math.max(L.n - 7.5, m + DISC * Math.sin(i / 28 * TAU))); x.lineTo(p.x, p.y); } x.fill(); }
      list.push([m, () => { if (k === 'cark') { const a = arm(o, t); x.strokeStyle = '#e5484d'; x.lineCap = 'round'; const q = P(0, m, .6); x.lineWidth = q.s * .45; x.beginPath(); for (const s of [1, -1]) { const p = P(s * 4.3 * Math.cos(a), m + s * 4.3 * Math.sin(a), .6); x.lineTo(p.x, p.y); } x.stroke(); } if (k === 'sarkac') for (const i of [1, 0]) dot(ball(o, i, t), o.n + 2.5 + i * 4, 1, 1, '#7a4be0'); if (k === 'duvar') { const c = gap(o, t); wall(-HALF, c - GAP, m, 1.9, '#3f8cff'); wall(c + GAP, HALF, m, 1.9, '#3f8cff'); } if (k === 'direk') POLES.forEach((c, i) => wall(c - 1, c + 1, m, 1.9 * post(o, i, t), '#ff7a45')); if (k === 'yumruk') for (const i of [1, 0]) { const s = i ? -1 : 1, c = s * (HALF - FIST * fist(o, i, t)); dot(c + s * .6, o.n + 2.2 + i * 3.6, .8, .7, '#e5484d'); } }]); }
    for (const c of Q.cells) if (!c.got && c.n < far) list.push([c.n, () => { if (c.n < L.n - 7) return; const p = P(c.x, c.n, .7), s = p.s * .8; if (hasSprite('pil')) x.drawImage(sprite('pil'), p.x - s / 2, p.y - s / 2, s, s); }]);
    for (const b of [Q.me, ...Q.foes]) if (b.y > -4 && b.n < far) list.push([b.n, () => { if (b.n < L.n - 7) return; const p = P(b.x, b.n, b.y), s = p.s * 1.9; if (b === Q.me ? !(b.inv > 0 && !Q.win && Q.t * 12 % 2 < .7) : true) { if (b !== Q.me) dot(b.x, b.n, b.y + .1, .5, ['#ff5d5d', '#ffb52e', '#5b8cff', '#b06bff'][b.no % 4]); if (hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), p.x - s / 2, p.y - s, s, s); } }]); list.sort((a, b) => b[0] - a[0]).forEach(q => q[1]());
  },
});
