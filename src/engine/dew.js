// Büyüyen damla: maskot sabah çiyiyle kaplı kocaman bir yaprağın üstünde, su damlasının içinde kayar. Küçük damlaları yutup büyür, kendinden büyük renkli damlalardan kaçar.
// Klasik: üç can. Yaprağın en büyük damlası olunca yeni yaprağa geçilir. Süreli: 90 saniye, yutulunca küçülünür. Sakin: renkli damlaların hepsi küçüktür, kimse yutmaz.
// Fırlama (yumruk, boşluk ya da ikinci parmak): damla hızla ileri atılır, biraz su bırakır. Dikenli kestane, kendinden büyük damlayı patlatıp dağıtır; küçük damla altından geçer.
// Dünya: x sağa, z oyuncuya doğru, birim santim; yaprağın ortası (0, 0). m damlanın suyu, yarıçapı size(m). Görüntü dew3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer; ikisi de dewCam kamerasını kullanır.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { curled } from './swing.js';
import { BURR, EDGE, FIRST, LX, LZ, size, speed } from '../net/pond.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const FOV = 30, TILT = 60 * Math.PI / 180, GOAL = 46, FOOD = 125;   // GOAL: yaprağı bitiren su
export { BURR, EDGE, FIRST, LX, LZ, size };
// foes: renkli damla sayısı (ilk, yaprak başına artış, en çok); quick: hız çarpanı; big: oyuncuya göre en büyük boy.
export const RULES = { klasik: { foes: [7, 1, 11], quick: .74, big: 2.4 }, sure: { foes: [8, 1, 10], quick: .74, big: 2, free: true, grow: 1.4 }, sakin: { foes: [7, 0, 7], quick: .5, big: .7, free: true, calm: true, grow: 1.6 } };
// Yaprağın içi: kenara uzaklık. 0 ortası, 1 kenarı.
export const inside = (x, z) => Math.pow(Math.abs(x / LX), 2.6) + Math.pow(Math.abs(z / LZ), 2.6);
const keep = (o, r) => { const k = inside(o.x, o.z), top = 1 - Math.min(.5, r * .10); if (k > top) { const s = Math.pow(top / k, 1 / 2.6); o.x *= s; o.z *= s; return true; } return false; };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'dew', icon: 'damla-robot', lives: 3, plain: true, ownEnd: true, load: root => import('./dew3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: [], modes: [{ id: 'klasik', stars: [60, 150, 300] }, { id: 'sure', how: 'dewRush', def: { lives: 0, time: 90 }, stars: [40, 90, 160] }, { id: 'sakin', how: 'dewCalm', def: { lives: 0, time: 90, calm: true }, stars: [80, 180, 300] }, { id: 'arena', stars: [40, 120, 250], def: { lives: 3 } }] });   // arena: çevrimiçi ortak yaprak, dew-arena.js ve net/pond.js
SPRITES.push('damla-robot');
// Damlanın gideceği yön: büyüğünden kaçar, küçüğünü kovalar, yoksa çevresindeki en bol çiye gider. Hem renkli damlalar hem testteki yapay oyuncu kullanır.
export function seek(Q, me) {
  let fx = 0, fz = 0, fear = 0, best = null; const r = size(me.m); for (const o of Q.drops) { if (o === me || o.gone > 0 || me.foe && o.foe) continue; const dx = o.x - me.x, dz = o.z - me.z, d = Math.hypot(dx, dz) || 1, near = d - size(o.m) - r; if (o.m > me.m * EDGE && !(me.inv > 0) && near < 2.6) { const w = 1 / Math.max(.2, near); fx -= dx / d * w; fz -= dz / d * w; fear += w; } else if (me.m > o.m * EDGE && !(o.inv > 0) && near < (me.foe ? 5 : 7)) { const v = 3 / (near + 1.2); if (!best || v > best.v) best = { x: o.x, z: o.z, v }; } }
  if (fear) { const k = inside(me.x, me.z), d = Math.hypot(fx, fz) || 1; return { x: me.x + fx / d * 4 - me.x * k * .3, z: me.z + fz / d * 4 - me.z * k * .4, fear: true }; }
  if (r > BURR) for (const b of Q.burrs) { const dx = me.x - b.x, dz = me.z - b.z, d = Math.hypot(dx, dz) || 1; if (d < r + BURR + 1 && (!best || best.v < 1.6)) return { x: me.x + dx / d * 3 + dz / d, z: me.z + dz / d * 3 - dx / d }; }
  for (const o of Q.food) { const d = Math.hypot(o.x - me.x, o.z - me.z), v = (o.pil ? 2 : .8) / (d + .7) * (o.no === me.goal ? 1.4 : 1); if (d < 14 && (!best || v > best.v)) best = { x: o.x, z: o.z, v, no: o.no }; } me.goal = best?.no; return best;
}
const drop = (x, z, m, o = {}) => ({ x, z, vx: 0, vz: 0, m, look: size(m), gone: 0, inv: 0, dash: 0, rest: 0, think: 0, want: null, ...o });
Object.assign(Game.prototype, {
  dewRules() { return RULES[this.mode?.id] || RULES.klasik; },
  dewStart() { const Q = { seed: Math.floor(Math.random() * 900), n: 0, t: 0, level: 0, lost: 0, win: 0, zoom: 0, leaf: 0 }; this.dewLeaf(Q); return Q; },
  dewRnd(Q) { return hash(Q.seed + Q.n++ * 1.37); },
  dewSpot(Q, far = 0, r = .5) { for (let i = 0; i < 30; i++) { const x = (this.dewRnd(Q) - .5) * 2 * LX, z = (this.dewRnd(Q) - .5) * 2 * LZ; if (inside(x, z) > .86 || far && Q.me && Math.hypot(x - Q.me.x, z - Q.me.z) < far || Q.burrs.some(b => Math.hypot(b.x - x, b.z - z) < BURR + r + .3)) continue; return { x, z }; } return { x: -Math.sign(Q.me?.x || 1) * LX * .5, z: 0 }; },
  dewLeaf(Q) {
    const R = this.dewRules(), [a, b, most] = R.foes; Q.leaf++; Q.win = 0; Q.age = 0; Q.me = drop(0, 0, FIRST, { inv: 2.5 }); Q.drops = [Q.me]; Q.food = []; Q.burrs = []; Q.bits = 0; Q.look = { x: 0, z: 0 };
    if (!R.calm) for (let i = 0; i < 4 + Math.min(4, Q.level); i++) { const p = this.dewSpot(Q, 5, 2.5); Q.burrs.push({ x: p.x, z: p.z, a: this.dewRnd(Q) * TAU, hit: 0 }); } for (let i = 0; i < Math.min(most, a + b * Q.level); i++) this.dewFoe(Q, i, i < 2 ? 1.7 : .3 + .5 * this.dewRnd(Q)); while (Q.food.length < FOOD) this.dewFood(Q);
  },
  dewFoe(Q, i, k) { const R = this.dewRules(), p = this.dewSpot(Q, 9, 1.5), m = clamp(Q.me.m * Math.min(R.big, k), 1.6, GOAL * .8); Q.drops.push(drop(p.x, p.z, m, { foe: i + 1, tone: i % 5, inv: .5, born: Q.t })); },
  dewFood(Q) { const p = this.dewSpot(Q); Q.food.push({ no: Q.bits++, ...p, m: .30 + .35 * this.dewRnd(Q), vx: 0, vz: 0, born: Q.t, pil: Q.bits % 14 === 0 }); },
  // Elin ya da parmağın damlaya göre yeri: damla o yöne, uzaklık kadar hızlı kayar (touch.js dewPad yazar).
  dewAim(Q, hands) {
    let p, go = false; if (this.touch) { const P = this.dewPad; if (!P) return [0, 0, false]; go = !!P.go; P.go = false; if (P.dir) { const d = Math.hypot(...P.dir) || 1; return [P.dir[0] / d, P.dir[1] / d, go]; } if (P.x == null) return [0, 0, go]; p = P; }
    else { const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; if (!h) return [0, 0, false]; const v = h.l ? curled(h.l) : 9, f = v < (Q.fist ? 1.4 : 1.22); go = f && !Q.fist; Q.fist = f; p = h.c; }
    const o = this.dewPoint(Q.me.x, Q.me.z), dx = p.x - o.x, dy = (p.y - o.y) * 1.12, d = Math.hypot(dx, dy), k = clamp((d / Math.min(this.W, this.H) - .03) / .17, 0, 1); return d ? [dx / d * k, dy / d * k, go] : [0, 0, go];
  },
  dew(dt, hands) {
    if (this.mode?.id === 'arena') { this.pond(dt, hands); return; } const Q = this.dew_ ||= this.dewStart(), R = this.dewRules(), me = Q.me; this.stars = this.mode?.stars; if (this.ending > 0) return; Q.t += dt; Q.age += dt; const h = Math.min(dt, .05); if (Q.win > 0) { Q.win -= dt; if (Q.win <= 0) { Q.level++; this.dewLeaf(Q); this.say('go'); return; } }
    const [ax, az, go] = this.dewAim(Q, hands);
    for (const o of Q.drops) {
      o.look += (size(o.m) - o.look) * (1 - Math.exp(-h * 8)); o.inv = Math.max(0, o.inv - h); o.rest = Math.max(0, o.rest - h); o.dash = Math.max(0, o.dash - h); if (o.gone > 0) { o.gone -= h; if (o.gone <= 0 && !o.foe) this.dewBack(Q); continue; }
      let wx = ax, wz = az, v = speed(o.m); if (o.foe) { o.think -= h; if (o.think <= 0) { o.think = .2; o.want = seek(Q, o); } const w = o.want, d = w ? Math.hypot(w.x - o.x, w.z - o.z) : 0; v *= Math.min(1, (w?.fear ? .82 : 1) * (R.quick + .03 * Q.level + Math.max(0, Q.age - 100) * .002)); wx = d > .05 ? (w.x - o.x) / d : 0; wz = d > .05 ? (w.z - o.z) / d : 0; }
      else if (go && o.rest <= 0 && Math.hypot(ax, az) > .1) { const d = Math.hypot(ax, az); o.dash = .32; o.rest = .9; o.dx = ax / d; o.dz = az / d; if (o.m > 5) { const m = o.m * .05; o.m -= m; this.dewSpill(Q, o.x - o.dx * size(o.m) * 1.3, o.z - o.dz * size(o.m) * 1.3, -o.dx * 3, -o.dz * 3, m); } this.say('whoosh', .7); }
      if (o.dash > 0) { wx = o.dx; wz = o.dz; v *= 2.5; } const k = 1 - Math.exp(-h * (o.dash > 0 ? 16 : 5.5)); o.vx += (wx * v - o.vx) * k; o.vz += (wz * v - o.vz) * k; o.x += o.vx * h; o.z += o.vz * h; keep(o, size(o.m)); if (o.foe && o.m > GOAL * .8) o.m *= 1 - .05 * h;
    }
    for (const f of Q.food) { if (f.vx || f.vz) { const k = Math.exp(-h * 3); f.x += f.vx * h; f.z += f.vz * h; f.vx *= k; f.vz *= k; if (Math.hypot(f.vx, f.vz) < .05) f.vx = f.vz = 0; keep(f, .3); } }
    // Çiy: damlanın kenarına değen küçük su içine karışır.
    for (const o of Q.drops) { if (o.gone > 0) continue; const r = size(o.m); for (const f of Q.food) { if (f.eaten || f.hot > Q.t && !o.foe) continue; const dx = f.x - o.x, dz = f.z - o.z; if (dx * dx + dz * dz > (r + size(f.m) * .4) ** 2) continue; f.eaten = true; o.m += f.m * (o.foe ? .8 : R.grow || 1) * (f.pil ? 2 : 1); if (o.foe) continue; const p = this.dewPoint(f.x, f.z); if (f.pil) { this.gain(3, p.x, p.y); this.say('catch'); } else if (!f.old) { this.gain(1); if (Q.t - (Q.rang ?? -1) > .07) { Q.rang = Q.t; this.say('slice', .22); } } this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); } }
    Q.food = Q.food.filter(f => !f.eaten); if (Q.food.length < FOOD && (Q.fresh = (Q.fresh || 0) + h) > .12) { Q.fresh = 0; this.dewFood(Q); }
    // Dikenli kestaneler büyük damlayı dağıtır.
    for (const b of Q.burrs) { b.hit = Math.max(0, b.hit - h * 2); for (const o of Q.drops) { const r = size(o.m); if (o.gone > 0 || o.inv > 0 || r < BURR || Math.hypot(o.x - b.x, o.z - b.z) > r + BURR * .55) continue; b.hit = 1; const lose = o.m * .45, n = 9; o.m -= lose; o.inv = 1.2; for (let i = 0; i < n; i++) { const a = i / n * TAU + b.a; this.dewSpill(Q, o.x + Math.cos(a) * r, o.z + Math.sin(a) * r, Math.cos(a) * 6, Math.sin(a) * 6, lose / n); } if (!o.foe) { this.say('pop'); this.say('boom', .4); this.shake = .2; this.series = 0; } } }
    // Büyük damla küçüğünü yutar.
    if (me.gone <= 0 && !Q.win) for (const o of Q.drops) {
      if (!o.foe || o.gone > 0 || o.inv > 0) continue; const d = Math.hypot(o.x - me.x, o.z - me.z), a = size(me.m), b = size(o.m), p = this.dewPoint(o.x, o.z); if (me.m > o.m * EDGE && d < a - b * .25) { o.gone = 3; o.by = me; me.m += o.m * .55 * (R.grow || 1); const n = 5 + Math.min(10, Math.round(o.m / 4)); this.gain(n, p.x, p.y); this.burst(p.x, p.y, '#7fe7ff', 18); this.say('splash', .8); }
      else if (o.m > me.m * EDGE && !(me.inv > 0) && d < b - a * .25) { if (R.calm) continue; this.dewLost(Q, R, o); break; }
    }
    for (const o of [...Q.drops]) if (o.foe && o.gone > 0 && o.gone < .5) { Q.drops = Q.drops.filter(q => q !== o); this.dewFoe(Q, o.foe - 1, .35 + this.dewRnd(Q) * (R.big - .35)); }
    if (me.m >= GOAL && !Q.win && me.gone <= 0) { const p = this.dewPoint(me.x, me.z); Q.win = 2; me.inv = 9; this.gain(20, p.x, p.y - Math.min(this.W, this.H) * .16); this.say('cheer'); this.say('level'); this.burst(p.x, p.y, '#ffd23a', 40); }
    const k = 1 - Math.exp(-h * 4.5); Q.look.x += (clamp(me.x, -LX + 5, LX - 5) - Q.look.x) * k; Q.look.z += (clamp(me.z, -LZ + 4, LZ - 4) - Q.look.z) * k; Q.zoom += (this.dewSpan(Q) - Q.zoom) * (1 - Math.exp(-h * 2));
  },
  // Dökülen su: oyuncu yarım saniye sonra geri toplayabilir, puan vermez.
  dewSpill(Q, x, z, vx, vz, m) { const f = { no: Q.bits++, x, z, m, vx, vz, born: -9, hot: Q.t + .5, old: true }; keep(f, .3); Q.food.push(f); },
  dewLost(Q, R, o) { const me = Q.me, p = this.dewPoint(me.x, me.z); me.gone = 1.4; me.by = o; o.m += me.m * .4; Q.lost++; this.series = 0; this.shake = .28; this.burst(p.x, p.y, '#7fe7ff', 26); this.say('splash'); this.say('miss'); if (!R.free) this.lose(1); },
  dewBack(Q) { const p = this.dewSpot(Q, 0, 1), far = Array.from({ length: 12 }, () => this.dewSpot(Q)).concat(p).map(p => ({ p, d: Math.min(99, ...Q.drops.filter(o => o.foe && !(o.gone > 0)).map(o => Math.hypot(o.x - p.x, o.z - p.z) - size(o.m))) })).sort((a, b) => b.d - a.d)[0].p, me = Q.me; Object.assign(me, { x: far.x, z: far.z, vx: 0, vz: 0, m: Math.max(FIRST, me.m * .6), look: .1, inv: 2.5, gone: 0, by: null, dash: 0 }); },

  // ---- çizim: kamera yukarıdan eğik bakar, damla büyüdükçe uzaklaşır
  dewSpan(Q) { const s = Q.wide ? 11.5 + size(Q.me.m) * 3.1 : 7.6 + size(Q.me.m) * 3.4; return Math.max(s, s * .72 * this.H / this.W); },
  dewCam() { const Q = this.dew_, view = Q?.zoom || (Q ? Q.zoom = this.dewSpan(Q) : 9), d = view / 2 / Math.tan(FOV * Math.PI / 360), c = Q?.look || { x: 0, z: 0 }; return { x: c.x, y: Math.sin(TILT) * d, z: c.z + Math.cos(TILT) * d, view, d, tx: c.x, tz: c.z }; },
  dewPoint(x, z, y = 0) { const C = this.dewCam(), s = Math.sin(TILT), c = Math.cos(TILT), a = y - C.y, b = z - C.z, deep = Math.max(.1, -a * s - b * c), k = this.H / 2 / Math.tan(FOV * Math.PI / 360) / deep; return { x: this.W / 2 + (x - C.x) * k, y: this.H / 2 - (a * c - b * s) * k, s: k }; },
  dewDraw(x, dt = .016) {
    if (this.mode?.id === 'arena' && !this.pondReady()) return; const Q = this.dew_ ||= this.dewStart(), { W, H } = this, art = this.view?.scene?.render?.({ Q, C: this.dewCam(), W, H, t: this.clock, dt, end: this.ending > 0, calm: !!this.dewRules().calm }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.dewFlat(x, Q); x.restore(); if (this.arena_) this.pondOver(x);
  },
  dewFlat(x, Q) {
    const { W, H } = this, at = (a, b) => this.dewPoint(a, b), ball = (o, r, fill, line) => { const p = at(o.x, o.z); if (p.x < -r * p.s || p.x > W + r * p.s || p.y < -r * p.s || p.y > H + r * p.s) return p; x.fillStyle = fill; x.strokeStyle = line; x.lineWidth = Math.max(1.5, p.s * .06); x.beginPath(); x.arc(p.x, p.y, r * p.s, 0, TAU); x.fill(); x.stroke(); return p; };
    x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = '#1f4a2a'; x.fillRect(0, 0, W, H); x.fillStyle = '#58b04a'; x.beginPath(); for (let i = 0; i < 80; i++) { const a = i / 80 * TAU, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), 2.6) + Math.pow(Math.abs(s), 2.6), -1 / 2.6), p = at(c * k * LX * (Q.wide || 1), s * k * LZ * (Q.wide || 1)); x.lineTo(p.x, p.y); } x.fill(); x.globalAlpha = 1;
    for (const f of Q.food) ball(f, size(f.m), f.pil ? '#4dffa0' : 'rgba(200,245,255,.85)', '#7fcfe8'); for (const b of Q.burrs) ball(b, BURR * .8, '#8a5a2c', INK); for (const o of [...Q.drops].sort((a, b) => a.m - b.m)) { if (o.gone > 0) continue; const p = ball(o, o.look, o.foe ? ['#ff6f9c', '#ffab2e', '#a874ff', '#c6e02f', '#ff7a4a'][o.tone] : 'rgba(110,215,255,.75)', o.foe && o.m > Q.me.m * EDGE ? '#ff2b4e' : '#ffffff'); if (!o.foe && hasSprite('robot-merhaba')) { const k = o.look * p.s * 1.5; x.drawImage(sprite('robot-merhaba'), p.x - k / 2, p.y - k / 2, k, k); } }
  },
});
