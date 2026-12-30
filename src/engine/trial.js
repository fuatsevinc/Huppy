// Zorlu parkur: maskot dev tekerli arabayla limandaki kısa parkurları devrilmeden bitirir. Oyuncu gaz ve fren verir; havadayken gaz burnu kaldırır, fren indirir.
// Klasik: üç can, her parkurun süresi vardır. Süreli: 90 saniyede olabildiğince çok engel. Sakin: engeller alçak, su yok, araba kendi doğrulur.
// Dünya: x ileri, y yukarı, birim metre. Yol bir kırık çizgidir (Q.path); tahterevalli ve duba kendi noktalarını oyun sırasında oynatır. Görüntü trial3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import './climber.js';   // pedalların çizimi (climberPedals) oradan gelir
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const WHEEL = .78, AXLE = 1.42, REST = .78, HEAD = 2.02, SEA = -3.2, SAW = 1.05;   // AXLE: tekerleğin ortadan uzaklığı. REST: yayın boşta uzunluğu. HEAD: başın gövde ortasından yüksekliği. SAW: tahterevallinin dingil yüksekliği
const PULL = 13, TOP = 12.5, SPRING = 100, DAMP = 10, GRIP = 1.25, TURN = 1.5, STEP = 1 / 240, GAP = 9;   // gövdenin kütlesi 1, TURN dönme ataleti. GAP: engeller arası düz yol
export const KINDS = ['kasa', 'varil', 'lastik', 'atla', 'tahta', 'duba', 'basamak'];
export const RULES = { klasik: { clock: [38, 1, 28], hard: [0, .14, 1] }, sure: { free: true, hard: [0, .11, .8] }, sakin: { free: true, calm: true, hard: [0, .05, .25] } };   // clock: parkurun süresi (ilk, azalış, en az). hard: zorluk (ilk, artış, en çok)
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'trial', icon: 'dev-araba', lives: 3, plain: true, ownEnd: true, load: root => import('./trial3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [40, 110, 200] }, { id: 'sure', how: 'trialRush', def: { lives: 0, time: 90 }, stars: [50, 100, 150] }, { id: 'sakin', how: 'trialCalm', def: { lives: 0, time: 90, calm: true }, stars: [50, 100, 140] }] });
SPRITES.push('dev-araba', 'pil');
// Bir engelin noktaları: L içine sırayla eklenir, geri dönen sayı engelin bittiği yerdir.
const BUILD = {
  kasa(o, k, r, L) { const h = o.h = 1.1 + k * 1.2 + r(1) * .3, a = h * (2.3 - k * .7), w = o.w = 6.4 + r(2) * 2; o.a = a; L(0, 0); L(a, h); if (o.top = k > .45 && r(3) < .7) for (const c of [w * .5 - .1]) bump(L, a + c, h, .42); L(a + w, h); L(a * 1.9 + w, 0); return a * 1.9 + w; },
  varil(o, k, r, L) { const n = o.n = 3 + Math.round(k * 2 + r(1)), s = o.r = .30 + k * .16; o.gap = s * 2 + .55 - k * .2; L(0, 0); for (let i = 0; i < n; i++) bump(L, 1 + i * o.gap, 0, s); return 1 + n * o.gap; },
  lastik(o, k, r, L) { const n = o.n = 1 + Math.round(k * 1.4 + r(1) * .5), h = o.h = .46 + k * .28; L(0, 0); for (let i = 0; i < n; i++) { const x = .4 + i * 5; L(x, 0); L(x + .55, h * .7); L(x + 1, h); L(x + 1.8, h); L(x + 2.25, h * .7); L(x + 2.8, 0); } return n * 5; },
  atla(o, k, r, L) { const h = o.h = 1.1 + k * .7, a = o.a = h * 2.7, w = o.w = 3.8 + k * 1.5 + r(1) * .3, e = o.e = h * .75; L(0, 0); L(a * .5, h * .38); L(a, h); L(a + .02, SEA * 3); L(a + w - .02, SEA * 3); L(a + w, e); L(a + w + 2, e); L(a + w + 2 + e * 3.2, 0); return a + w + 2 + e * 3.2; },
  tahta(o, k, r, L) { const l = o.l = 4.6 - k * .7; o.tilt = Math.asin(SAW / l); o.turn = 0; L(0, 0); o.p = [L(.02, 0), L(l * 2, SAW * 2)]; L(l * 2 + .02, 0); return l * 2 + .1; },
  duba(o, k, r, L) { const n = o.n = 1 + Math.round(k + r(1) * .4), w = o.w = 5.4 - k * .8, q = o.q = .32 + k * .22; o.amp = .22 + k * .42; o.p = []; L(0, 0); let x = 0; for (let i = 0; i < n; i++) { L(x + .02, i ? -.35 : 0); L(x + .04, SEA * 3); L(x + q - .02, SEA * 3); o.p.push([L(x + q, -.3), L(x + q + w, -.3)]); x += q + w; } L(x + .02, SEA * 3); L(x + q - .02, SEA * 3); L(x + q, 0); return x + q; },
  basamak(o, k, r, L) { const n = o.n = 2 + Math.round(k + r(1) * .6), h = o.h = .34 + k * .16, d = o.d = 2.1 - k * .5; L(0, 0); for (let i = 0; i < n; i++) { L(i * d + .06, h * (i + 1) - .06); L(i * d + .14, h * (i + 1)); L((i + 1) * d, h * (i + 1)); } const x = n * d + 2; L(x, n * h); L(x + n * h * 2, 0); return x + n * h * 2; },
};
const bump = (L, x, y, r) => { for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 - i / 8); L(x + Math.cos(a) * r, y + Math.sin(a) * r); } };
// x noktasındaki yol parçasının sırası.
const seek = (P, x) => { let a = 0, b = P.length - 2; while (a < b) { const m = a + b + 1 >> 1; if (P[m].x <= x) a = m; else b = m - 1; } return a; };
export const ground = (Q, x) => { const P = Q.path, i = seek(P, x), a = P[i], b = P[i + 1], w = b.x - a.x; return w < 1e-6 ? Math.max(a.y, b.y) : a.y + (b.y - a.y) * clamp((x - a.x) / w, 0, 1); };
// Yarıçapı r olan çemberin yola değdiği yer: d ne kadar gömüldüğü, n yüzün yönü.
export const touch = (Q, x, y, r) => {
  const P = Q.path; let best = 1e9, nx = 0, ny = 1, hit = null; for (let i = seek(P, x - r - .1); i < P.length - 1 && P[i].x <= x + r + .1; i++) { const a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy; if (l < 1e-9) continue; const u = clamp(((x - a.x) * dx + (y - a.y) * dy) / l, 0, 1), px = a.x + dx * u, py = a.y + dy * u, d = Math.hypot(x - px, y - py); if (d < best) { best = d; hit = i; const L = Math.sqrt(l); if (d > 1e-4) { nx = (x - px) / d; ny = (y - py) / d; } else { nx = -dy / L; ny = dx / L; } } }
  if (y < ground(Q, x)) { nx = -nx; ny = -ny; best = -best; } return { d: r - best, nx, ny, i: hit };
};

Object.assign(Game.prototype, {
  trialRules() { return RULES[this.mode?.id] || RULES.klasik; },
  trialStart() { const Q = { seed: Math.floor(Math.random() * 900), level: 0, gas: 0, t: 0, x: 0, y: 0, vx: 0, vy: 0, a: 0, w: 0, crash: 0, inv: 0, air: 0, flip: 0, land: 0, done: 0, win: 0, clock: 0, wheels: [{ c: 0, spin: 0, v: 0, on: true }, { c: 0, spin: 0, v: 0, on: true }] }; this.trialCourse(Q); return Q; },
  // Bir parkur: birkaç engel, aralarında düz rıhtım, sonunda bitiş kapısı.
  trialCourse(Q) {
    const R = this.trialRules(), [a, b, c] = R.hard, k = Math.min(c, a + b * Q.level), n = 3 + Math.min(3, Math.ceil(Q.level / 2)), rnd = i => { const v = Math.sin((Q.seed + Q.level * 31 + i) * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, P = Q.path = [], L = (x, y) => { const p = { x, y }; P.push(p); return p; }; Object.assign(Q, { things: [], cells: [], at: 0, no: (Q.no || 0) + 1 }); L(-60, 0);
    let bag = R.calm ? ['kasa', 'varil', 'lastik', 'tahta', 'basamak'] : [...KINDS], x = 14, last = ''; if (!Q.level) bag = ['kasa', 'varil', R.calm ? 'basamak' : 'lastik'];
    for (let i = 0; i < n; i++) { let list = bag.filter(q => q !== last); if (!Q.level) list = [bag[i % bag.length]]; const kind = last = list[Math.floor(rnd(i * 7 + 3) * list.length)], o = { kind, x: x += kind === 'atla' ? 6 : 0, i }, w = BUILD[kind](o, k, j => rnd(i * 7 + j + 40), (u, v) => L(x + u, v)); o.end = x + w; Q.things.push(o); for (const f of [.30, .55, .80]) { const u = x + w * f; Q.cells.push({ x: u, up: kind === 'atla' && f > .4 && f < .7 ? 2.6 : 1.7 }); } x = o.end + GAP; }
    Q.goal = x + 2; L(x + 80, 0); for (const c of Q.cells) c.y = Math.max(0, ground(Q, c.x)) + c.up; Q.clock = R.clock ? Math.max(R.clock[2], R.clock[0] - R.clock[1] * Q.level) : 0; Q.full = Q.clock; Q.win = 0; this.trialPlace3(Q, 0);
  },
  // Arabayı x noktasına, yolun üstüne koyar.
  trialPlace3(Q, x) { Object.assign(Q, { x, y: ground(Q, x) + WHEEL + REST + .1, vx: 0, vy: 0, a: 0, w: 0, air: 0, flip: 0, gas: 0, sunk: 0 }); },
  // Kamerada elin yeri pedaldır: ortanın sağı gaz, solu fren. Kamerasız basılan yan ve oklar (touch.js) trialGas değerini yazar.
  trialPedal(Q, hands) { if (this.touch) return this.trialGas || 0; const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; if (!h) return 0; const d = (h.c.x - this.W / 2) / (Math.min(this.W, this.H * 1.2) * .22); return Math.abs(d) < .18 ? 0 : clamp(d, -1, 1); },
  trial(dt, hands) {
    const Q = this.trial_ ||= this.trialStart(), R = this.trialRules(); this.stars = this.mode?.stars; Q.t += dt; Q.inv = Math.max(0, Q.inv - dt); Q.land = Math.max(0, Q.land - dt * 4); let go = this.trialPedal(Q, hands); if (this.ending > 0 || Q.crash > 0) go = 0; if (Q.win > 0) go = Q.x < Q.goal + 7 ? .5 : -Math.sign(Q.vx) * .6; Q.gas += (go - Q.gas) * (1 - Math.exp(-dt * 14));
    for (let left = Math.min(dt, .05); left > 1e-6; left -= STEP) this.trialStep(Q, R, Math.min(STEP, left));
    if (Q.crash > 0) { Q.crash -= dt; if (Q.crash <= 0 && !(this.ending > 0)) { this.trialPlace3(Q, Q.at); Q.inv = 1.4; Q.clock = Q.full; } return; } if (this.ending > 0) return;
    if (Q.win > 0) { Q.win -= dt; if (Q.win <= 0) { Q.level++; this.trialCourse(Q); Q.look = Q.pan = undefined; } return; }
    const at = (x, y) => this.trialPoint(x, y); for (const c of Q.cells) if (!c.got && Math.abs(c.x - Q.x) < 1.9 && Math.abs(c.y - Q.y - .3) < 1.7) { c.got = true; const p = at(c.x, c.y); this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 10, .6); this.say('catch', 1.1); }
    // Geçilen engel puandır, dönüş yeri olur.
    for (const o of Q.things) if (!o.past && Q.x > o.end + 2 && Q.wheels.some(w => w.on)) { o.past = true; Q.at = o.end + 3; const p = at(Q.x, Q.y + 2); this.gain(3, p.x, p.y); this.say('star', .9); }
    const on = Q.wheels.some(w => w.on); if (on) { const n = Math.round(Q.flip / TAU); if (n && Q.air > .5) { const p = at(Q.x, Q.y + 2); this.gain(5 * Math.abs(n), p.x, p.y); this.banner = { t: '+5', at: this.clock }; this.say('star'); } if (Q.air > .4) { this.say('bonk', .6); Q.land = 1; } Q.air = Q.flip = 0; } else { Q.air += dt; Q.flip += Q.w * dt; }
    if (Q.x > Q.goal) { Q.win = 2.4; const p = at(Q.goal, 3), more = 10 + (R.clock ? Math.floor(Q.clock / 5) : 0); this.gain(more, p.x, p.y); this.banner = { t: `${Q.level + 1}. ✓`, at: this.clock }; this.say('level'); for (const c of ['#ffd23a', '#4dffa0', '#ff5ea8']) this.burst(p.x, p.y, c, 14, 1); return; }
    // Suya düşmek ya da iki rıhtımın arasına sıkışmak, başın yere değmesi ve sürenin bitmesi can götürür.
    const hx = Q.x - Math.sin(Q.a) * HEAD, hy = Q.y + Math.cos(Q.a) * HEAD; Q.sunk = Q.y < WHEEL - .1 ? (Q.sunk || 0) + dt : 0; if (Q.y < SEA + 1.2 || Q.sunk > 1) this.trialCrash(Q, R, 'splash'); else if (!Q.inv && !R.calm && hy < ground(Q, hx) + .30) this.trialCrash(Q, R, 'bonk'); else if (R.clock && (Q.clock = Math.max(0, Q.clock - dt)) === 0) this.trialCrash(Q, R, 'miss');
  },
  trialCrash(Q, R, s) { const p = this.trialPoint(Q.x, Q.y + 1), wet = s === 'splash'; this.burst(p.x, p.y, wet ? '#bff2ff' : '#ffd23a', 18); this.shake = .3; if (wet) this.say('splash', .8); else if (s === 'miss') this.say('miss', .7); else this.say('bonk', .8); Q.crash = 1.3; Q.wet = wet; if (!R.free) this.lose(.8); },
  trialStep(Q, R, h) {
    const s = Math.sin(Q.a), c = Math.cos(Q.a), gas = Q.gas; let fx = 0, fy = -PULL, tq = 0; const push = (px, py, x, y) => { fx += x; fy += y; tq += (px - Q.x) * y - (py - Q.y) * x; }; if (Q.y < SEA + .8) { fy += PULL * 1.1 - Q.vy * 3; fx -= Q.vx * 3; tq -= Q.w * 3; }
    // Tahterevalli ağırlığa göre döner, duba dalgayla inip kalkar ve arabanın altında biraz batar.
    for (const o of Q.things) if (o.p && Math.abs(o.x - Q.x) < 40) { if (o.kind === 'tahta') { const mid = o.x + o.l, on = Q.wheels.reduce((v, w) => v + (w.seg === o ? w.px - mid : 0), 0); o.turn += (-on * 1.5 - (on ? 0 : .8 * Math.sign(-(o.lean ?? 1)) * 1) - o.turn * 1.6) * h * 1.6; o.lean = clamp((o.lean ?? 1) + o.turn * h, -1, 1); if (Math.abs(o.lean) === 1) o.turn = 0; const v = SAW * o.lean; o.p[0].y = Math.max(.02, SAW - v); o.p[1].y = Math.max(.02, SAW + v); } else o.p.forEach((q, i) => { const y = -.12 + o.amp * Math.sin(Q.t * 1.5 + i * 2 + o.i) * .5 - (Q.x > q[0].x && Q.x < q[1].x ? .10 : 0), k = 1 - Math.exp(-h * 5); q[0].y += (y - q[0].y) * k; q[1].y += (y - q[1].y) * k; }); }
    Q.wheels.forEach((w, i) => {
      const o = i ? AXLE : -AXLE, wx = Q.x + c * o + s * REST, wy = Q.y + s * o - c * REST, k = touch(Q, wx, wy, WHEEL), { d, nx, ny } = k; w.on = d > 0; const vx = Q.vx - Q.w * (wy - Q.y), vy = Q.vy + Q.w * (wx - Q.x), vt = vx * ny - vy * nx; w.seg = null; if (!w.on) { w.c = Math.max(0, w.c - h * 4); w.v += (gas * 22 - w.v) * h * 5; w.spin += w.v * h; return; }
      const p = Q.path[k.i], t = Q.things.find(o => o.kind === 'tahta' && o.p[0] === p); if (t) { w.seg = t; w.px = wx; } w.c = Math.min(Math.max(0, d * (nx * -s + ny * c)), REST - .1); const vn = vx * nx + vy * ny, N = Math.max(0, SPRING * d + (d > REST - .15 ? 700 * (d - REST + .15) : 0) - DAMP * vn), most = N * GRIP; let T = gas > 0 ? gas * 7.2 * Math.max(0, 1 - vt / TOP) : gas < 0 ? (vt > .4 ? gas * 9 : gas * 4.5 * Math.max(0, 1 + vt / 5)) : -clamp(vt * 1.4, -1.1, 1.1); T = clamp(T, -most, most); push(wx - nx * WHEEL, wy - ny * WHEEL, nx * N + ny * T, ny * N - nx * T); w.v = vt / WHEEL; w.spin += w.v * h;
    });
    // Gövdenin köşeleri ve tavanı yolun içine girmez.
    for (const [px, py] of [[1.7, .10], [-1.7, .10], [1.5, .8], [-1.5, .8], [0, HEAD]]) { const x = Q.x + c * px - s * py, y = Q.y + s * px + c * py; if (y >= ground(Q, x)) continue; const { d, nx, ny } = touch(Q, x, y, 0), vx = Q.vx - Q.w * (y - Q.y), vy = Q.vy + Q.w * (x - Q.x), vn = vx * nx + vy * ny, vt = vx * ny - vy * nx, N = Math.max(0, 260 * Math.min(d, .6) - 12 * vn), T = -clamp(vt * 3, -.4, .4) * N; push(x, y, nx * N + ny * T, ny * N - nx * T); }
    const up = Q.wheels.every(w => !w.on); if (up) tq += gas * 10 * TURN; else if (!R.calm && gas > 0) tq += gas * 3.4 * TURN; if (R.calm || Q.win > 0) { const f = ground(Q, Q.x + 1.4), b = ground(Q, Q.x - 1.4), want = Math.atan2(clamp(f, -1, 9) - clamp(b, -1, 9), 2.8), e = Math.atan2(Math.sin(want - Q.a), Math.cos(want - Q.a)); tq += (e * 15 - Q.w * 5) * TURN; }
    Q.vx += fx * h; Q.vy += fy * h; Q.w += tq / TURN * h; Q.w *= 1 - h * (up ? .5 : 1.8); Q.vx *= 1 - h * .03; Q.x += Q.vx * h; Q.y += Q.vy * h; Q.a += Q.w * h; if (Q.x < -5) { Q.x = -5; Q.vx = Math.max(0, Q.vx); }
  },

  // ---- çizim
  trialPlace() { const { W, H } = this, s = Math.min(H / 10.4, W / 9.6), Q = this.trial_; return { s, x: W * (W > H ? .36 : .34), base: H * .62, cx: Q.pan ?? Q.x, cy: Q.look ?? Q.y }; },
  trialPoint(x, y) { if (this.deep_) return this.view.scene.point(x, y, this.W, this.H); const P = this.trialPlace(); return { x: P.x + (x - P.cx) * P.s, y: P.base - (y - P.cy) * P.s }; },
  trialDraw(x, dt = .016) {
    const Q = this.trial_ ||= this.trialStart(), { W, H } = this, to = Math.max(1.2, Q.y); Q.look = Q.look === undefined ? to : Q.look + (to - Q.look) * (1 - Math.exp(-dt * 4)); Q.pan = Q.x; const art = this.view?.scene?.render?.({ Q, V: this.trialPlace(), W, H, t: this.clock, dt, calm: this.trialRules().calm, end: this.ending > 0 }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.trialFlat(x, Q); x.restore();
    if (this.touch && !this.over) this.climberPedals(x, Q); if (this.over) return;
    // Yukarıda parkurun yolu: araba ilerler, bitişte bayrak. Klasikte altında kalan süre.
    const u = Math.min(W, H) * .01, w = Math.min(W * .36, u * 52), X = W / 2 - w / 2, Y = H > W ? H * .165 : u * 5, f = clamp(Q.x / Q.goal, 0, 1), bar = (a, b, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, Y, b, u * 2.4, u * 1.2); x.fill(); }; x.save(); x.fillStyle = INK; x.beginPath(); x.roundRect(X - u, Y - u, w + u * 2, u * 4.4, u * 2.2); x.fill(); bar(X, w, 'rgba(255,255,255,.18)'); bar(X, Math.max(u * 2.4, w * f), '#ffb21f'); for (const o of Q.things) { x.fillStyle = o.past ? '#fff' : 'rgba(255,255,255,.45)'; x.beginPath(); x.arc(X + w * o.end / Q.goal, Y + u * 1.2, u * .75, 0, TAU); x.fill(); }
    for (let i = 0; i < 12; i++) { x.fillStyle = (i % 4 + (i >> 2)) % 2 ? '#111' : '#fff'; x.fillRect(X + w + u * (1.6 + i % 4 * 1.2), Y + u * (-.6 + (i >> 2) * 1.2), u * 1.2, u * 1.2); } if (hasSprite('dev-araba')) x.drawImage(sprite('dev-araba'), X + w * f - u * 4, Y - u * 4.2, u * 8, u * 8); if (Q.full && !(Q.win > 0)) { const low = Q.clock < 8; x.font = `900 ${u * 5}px Rubik, system-ui, sans-serif`; x.textAlign = 'center'; x.lineWidth = u * 1.2; x.lineJoin = 'round'; x.strokeStyle = INK; x.fillStyle = low && this.clock * 3 % 1 < .5 ? '#ff5a4a' : '#fff'; x.strokeText(Math.ceil(Q.clock), W / 2, Y + u * 9.6); x.fillText(Math.ceil(Q.clock), W / 2, Y + u * 9.6); } x.restore();
  },
  trialFlat(x, Q) {
    const { W, H } = this, P = this.trialPlace(), s = P.s, g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f5a35c'); g.addColorStop(1, '#ffe3b8'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; const y0 = this.trialPoint(0, SEA + .6).y; x.fillStyle = '#2f7fa8'; x.fillRect(0, y0, W, H - y0); x.fillStyle = '#6d7480'; x.beginPath(); x.moveTo(0, H + 9); for (const p of Q.path) { const q = this.trialPoint(p.x, p.y); x.lineTo(q.x, q.y); } x.lineTo(W + 9, H + 9); x.fill(); x.strokeStyle = '#ffcc33'; x.lineWidth = s * .12; x.stroke();
    for (const c of Q.cells) if (!c.got && hasSprite('pil')) { const p = this.trialPoint(c.x, c.y), k = s * 1.1; x.drawImage(sprite('pil'), p.x - k / 2, p.y - k / 2, k, k); } { const p = this.trialPoint(Q.goal, 0); x.fillStyle = '#fff'; x.fillRect(p.x, p.y - s * 4, s * .15, s * 4); for (let i = 0; i < 12; i++) { x.fillStyle = (i % 4 + (i >> 2)) % 2 ? '#111' : '#fff'; x.fillRect(p.x + i % 4 * s * .4, p.y - s * 4 + (i >> 2) * s * .4, s * .4, s * .4); } }
    const p = this.trialPoint(Q.x, Q.y); x.translate(p.x, p.y); x.rotate(-Q.a); if (hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), -s * .8, -s * 2.1, s * 1.6, s * 1.6); x.fillStyle = '#e5322d'; x.beginPath(); x.roundRect(-1.7 * s, -.8 * s, 3.4 * s, .8 * s, .25 * s); x.fill(); Q.wheels.forEach((w, i) => { const X = (i ? AXLE : -AXLE) * s, Y = (REST - w.c) * s; x.fillStyle = '#17171c'; x.beginPath(); x.arc(X, Y, WHEEL * s, 0, TAU); x.fill(); x.strokeStyle = '#ffcc33'; x.lineWidth = s * .1; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(w.spin) * s * .5, Y + Math.sin(w.spin) * s * .5); x.stroke(); });
  },
});
