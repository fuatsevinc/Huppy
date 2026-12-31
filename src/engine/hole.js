// Aç delik: oyuncak kasabada gezen bir delik, üstünden geçtiği küçük şeyleri yutar ve büyür; büyüdükçe daha büyüklerini yutar. Maskot deliğin arka kenarından başını çıkarıp yolu gösterir.
// Klasik: üç can. Kendinden büyük mor delik yutarsa bir can gider, kaleyi yutunca yeni kasabaya geçilir. Süreli: 90 saniye, yutulunca küçülünür. Sakin: rakip yok, delik çabuk büyür.
// Dünya: x sağa, z oyuncuya doğru, birim karış; kasabanın ortası (0, 0). Görüntü hole3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer; ikisi de holeCam kamerasını kullanır.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { BX, BY, KINDS, LANE } from '../net/burrow.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const HX = 18, HZ = 14, FOV = 30, TILT = 56 * Math.PI / 180, ROADX = [-9, 0, 9], ROADZ = [-4.6, 4.6];
// Deliğin boyları ve o boya gelmek için yutulması gereken puan.
export const SIZE = [.5, .74, 1.04, 1.45, 1.95, 2.75], NEED = [0, 14, 46, 100, 165, 225];
// rivals: mor delik sayısı (ilk, kasaba başına artış, en çok), quick: hızları, grow: oyuncunun büyüme çarpanı.
export const RULES = { klasik: { rivals: [1, 1, 4], quick: 2.5, grow: 1 }, sure: { rivals: [1, .5, 2], quick: 2.5, grow: 1.5, free: true }, sakin: { rivals: [0, 0, 0], quick: 0, grow: 1.7, free: true, calm: true } };
export { KINDS } from '../net/burrow.js';   // kasabadakiler: ortak kasabayla (hole-arena.js) aynı
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'hole', icon: 'delik-robot', lives: 3, plain: true, ownEnd: true, load: root => import('./hole3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: [], modes: [{ id: 'klasik', stars: [150, 350, 800] }, { id: 'sure', how: 'holeRush', def: { lives: 0, time: 90 }, stars: [90, 200, 320] }, { id: 'sakin', how: 'holeCalm', def: { lives: 0, time: 90, calm: true }, stars: [100, 220, 340] }, { id: 'arena', stars: [80, 250, 600], def: { lives: 3 } }] });   // arena: çevrimiçi ortak kasaba, hole-arena.js ve net/burrow.js
SPRITES.push('delik-robot');
// Kasabayı kurar: dört sütun, üç sıra ada; adaların arası yol. Kale ortadaki iki adadan birindedir.
export function town(seed) {
  const L = []; let no = 0, n = seed * 31 + 7; const r = () => hash(n++), put = (k, x, z, a = r() * TAU, o = {}) => L.push({ no: no++, k, x, z, a, y: 0, vy: 0, by: null, t: 0, shake: 0, tone: Math.floor(r() * 6), ...o }), free = (x, z, R) => L.every(o => Math.hypot(o.x - x, o.z - z) > KINDS[o.k].r + R), some = (k, cx, cz, w, d, many) => { for (let i = 0; i < many; i++) for (let q = 0; q < 12; q++) { const x = cx + (r() - .5) * w, z = cz + (r() - .5) * d; if (!free(x, z, KINDS[k].r + .06)) continue; put(k, x, z); break; } };
  const home = 1 + Math.floor(r() * 2), big = ['kule', 'degirmen', 'kule', 'degirmen'], off = Math.floor(r() * 4);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const cx = -13.5 + i * 9, cz = -9.3 + j * 9.3, w = 6.6, d = 6.6, kind = (i + j * 2 + off) % 4; if (i === home && j === 1) { put('kale', cx, cz, 0); some('cicek', cx, cz, w, d, 7); some('koni', cx, cz, w, d, 3); continue; }
    if (kind === 0) { put(big[(i + j) % 4], cx, cz, 0); for (const [x, z] of [[-2.2, -2.2], [2.2, 2.2], [2.2, -2.2]]) put('agac', cx + x, cz + z); }
    else if (kind === 1) for (const [x, z] of [[-1.8, -1.6], [1.8, -1.6]]) put('ev', cx + x, cz + z, 0); else if (kind === 2) { put('ev', cx + (r() < .5 ? -1.6 : 1.6), cz - 1.4, 0); some('agac', cx, cz, w, d, 3); some('top', cx, cz, w, d, 2); } else { some('agac', cx, cz, w, d, 3); some('ordek', cx, cz, w, d, 3); some('top', cx, cz, w, d, 2); }
    some('ordek', cx, cz, w, d, 1); some('koni', cx, cz, w, d, 2); some('cicek', cx, cz, w, d, 4); some('kup', cx, cz, w, d, 3); some('misket', cx, cz, w, d, 2);
  }
  // Yoldakiler: şeridinde giden arabalar ve otobüsler.
  for (let i = 0; i < 10; i++) { const way = i % 2, line = way ? ROADZ[(i >> 1) % 2] : ROADX[(i >> 1) % 3], end = way ? HX : HZ, dir = i % 4 < 2 ? 1 : -1; put(i % 5 === 4 ? 'otobus' : 'araba', 0, 0, 0, { way, line, dir, at: ((i * .37 + r() * .2) % 1) * 2 * end - end, v: .7 + r() * .6 }); drive(L.at(-1), 0); }
  return L;
}
// Araba yolun ucunda öbür şeride geçip döner.
function drive(o, dt) { const end = o.way ? HX : HZ; o.at += o.v * o.dir * dt; if (Math.abs(o.at) > end) { o.at = Math.sign(o.at) * end; o.dir = -o.dir; } const lane = o.line + LANE * o.dir * (o.way ? 1 : -1); if (o.way) { o.x = o.at; o.z = lane; o.a = o.dir > 0 ? 0 : Math.PI; } else { o.x = lane; o.z = o.at; o.a = o.dir > 0 ? -Math.PI / 2 : Math.PI / 2; } }
export const radius = h => SIZE[h.size];
// Deliğin gideceği yön: yutabileceği en kârlı şeye; büyük delikten kaçar, küçüğünü kovalar. Hem mor delikler hem testteki yapay oyuncu kullanır.
export function hunt(Q, me, bold = true) {
  const R = radius(me); let best = null; for (const o of Q.holes) { if (o === me || o.gone > 0 || !me.rival && !o.rival || me.rival && o.rival) continue; const d = Math.hypot(o.x - me.x, o.z - me.z), near = d - radius(o) - R; if (o.size > me.size && near < 2.6) return { x: me.x + (me.x - o.x) / d * 4 - me.x * .15, z: me.z + (me.z - o.z) / d * 4 - me.z * .15, fear: true }; if (bold && o.size < me.size && d < (me.rival ? Q.age > 70 ? 99 : 7 : 5) && !(o.inv > 0)) best = { x: o.x, z: o.z, v: 9 }; }
  if (best) return best; for (const o of Q.items) { const K = KINDS[o.k]; if (o.by || K.r > R * .95 || me.rival && o.k === 'kale') continue; const d = Math.hypot(o.x - me.x, o.z - me.z), v = (K.p + .6) / (d + .8) * (o.no === me.goal ? 1.5 : 1); if (!best || v > best.v) best = { x: o.x, z: o.z, v, no: o.no }; } me.goal = best?.no; if (!best && me.rival && Q.me.size < me.size) return { x: Q.me.x, z: Q.me.z }; return best;
}
const newHole = (x, z, o = {}) => ({ x, z, vx: 0, vz: 0, size: 0, food: 0, wide: SIZE[0], gone: 0, inv: 0, think: 0, want: null, ...o });
Object.assign(Game.prototype, {
  holeRules() { return RULES[this.mode?.id] || RULES.klasik; },
  holeStart() { const Q = { seed: Math.floor(Math.random() * 900), t: 0, level: 0, ate: 0, lost: 0, win: 0, zoom: 0, look: { x: 0, z: 0 } }; this.holeTown(Q); return Q; },
  holeTown(Q) {
    const R = this.holeRules(), [a, b, most] = R.rivals, n = Math.min(most, Math.floor(a + b * Q.level)); Q.items = town(Q.seed + Q.level * 17); Q.age = 0; Q.win = 0; Q.me = newHole(0, 4.6, { inv: 2 }); Q.holes = [Q.me]; for (let i = 0; i < n; i++) Q.holes.push(newHole((i % 2 ? 1 : -1) * 15.5, (i < 2 ? -1 : 1) * 11.5, { rival: i + 1 })); Q.look = { x: Q.me.x, z: Q.me.z }; Q.total = Q.items.length; Q.no = (Q.no || 0) + 1;
  },
  // Elin ya da parmağın deliğe göre yeri: delik o yöne, uzaklık kadar hızlı gider (touch.js holePad yazar).
  holeAim(Q, hands) {
    if (this.touch) { const p = this.holePad; if (!p) return [0, 0]; if (p.dir) { const d = Math.hypot(...p.dir) || 1; return [p.dir[0] / d, p.dir[1] / d]; } return this.holePull(Q, p); }
    const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; return h ? this.holePull(Q, h.c) : [0, 0];
  },
  holePull(Q, p) { const o = this.holePoint(Q.me.x, Q.me.z), dx = p.x - o.x, dy = (p.y - o.y) * 1.15, d = Math.hypot(dx, dy), k = clamp((d / Math.min(this.W, this.H) - .03) / .17, 0, 1); return d ? [dx / d * k, dy / d * k] : [0, 0]; },
  hole(dt, hands) {
    if (this.mode?.id === 'arena') { this.burrow(dt, hands); return; } const Q = this.hole_ ||= this.holeStart(), R = this.holeRules(), me = Q.me; this.stars = this.mode?.stars; if (this.ending > 0) return; Q.t += dt; Q.age += dt; const h = Math.min(dt, .05);
    if (Q.win > 0) { Q.win -= dt; if (Q.win <= 0) { Q.level++; this.holeTown(Q); this.say('go'); } }
    const [ax, az] = this.holeAim(Q, hands);
    for (const o of Q.holes) {
      const big = radius(o); o.wide += (big - o.wide) * (1 - Math.exp(-h * 7)); o.inv = Math.max(0, o.inv - h); if (o.gone > 0) { o.gone -= h; if (o.gone <= 0) this.holeBack(Q, o); continue; }
      let wx, wz, v; if (o.rival) { o.think -= h; if (o.think <= 0) { o.think = .22; o.want = hunt(Q, o); } const w = o.want, d = w ? Math.hypot(w.x - o.x, w.z - o.z) : 0; v = (R.quick + .22 * Q.level + big * .35 + Math.max(0, Q.age - 80) * .02) * (w?.fear ? .8 : 1); wx = d > .05 ? (w.x - o.x) / d : 0; wz = d > .05 ? (w.z - o.z) / d : 0; if (d < .4) v *= d / .4; } else { wx = ax; wz = az; v = 4.3 + big * .75; }
      const k = 1 - Math.exp(-h * 9); o.vx += (wx * v - o.vx) * k; o.vz += (wz * v - o.vz) * k; o.x = clamp(o.x + o.vx * h, -HX - .6, HX + .6); o.z = clamp(o.z + o.vz * h, -HZ - .6, HZ + .6);
    }
    for (const o of Q.items) {
      const K = KINDS[o.k]; o.shake = Math.max(0, o.shake - h * 4);
      if (o.by) { const H = o.by; o.t += h; o.vy -= 24 * h; o.y += o.vy * h; const e = Math.exp(-h * 3.4), most = Math.max(0, H.wide - K.r * .8); o.ox *= e; o.oz *= e; const d = Math.hypot(o.ox, o.oz); if (d > most) { o.ox *= most / d; o.oz *= most / d; } o.x = H.x + o.ox; o.z = H.z + o.oz; if (!o.paid && o.y < -.5) { o.paid = true; this.holeFeed(Q, H, o); } continue; }
      if (o.v) drive(o, h);
      for (const H of Q.holes) { if (H.gone > 0) continue; const dx = o.x - H.x, dz = o.z - H.z, B = H.wide; if (dx * dx + dz * dz > (B - K.r * .3) ** 2) continue; if (K.r > B * .95 || H.rival && o.k === 'kale') { if (!H.rival && dx * dx + dz * dz < B * B) o.shake = 1; continue; } o.by = H; o.ox = dx; o.oz = dz; o.lean = Math.atan2(-dx, -dz); break; }
    }
    // Yiyecek bitmez: küçükler azalınca kasabaya yeni oyuncak konur.
    Q.items = Q.items.filter(o => o.y > -7); Q.fresh = (Q.fresh || 0) + h; if (Q.fresh > .7) { Q.fresh = 0; if (Q.items.filter(o => KINDS[o.k].r < .7).length < 34) this.holeToy(Q); }
    // Büyük delik küçüğünü yutar.
    if (me.gone <= 0 && !Q.win) for (const o of Q.holes) { if (!o.rival || o.gone > 0) continue; const d = Math.hypot(o.x - me.x, o.z - me.z); if (o.size > me.size && !(me.inv > 0) && d < o.wide * .8) { this.holeLost(Q, R, o); break; } if (me.size > o.size && d < me.wide * .8) { o.gone = 9; o.by = me; o.goneAt = Q.t; const p = this.holePoint(o.x, o.z); this.gain(10, p.x, p.y); this.burst(p.x, p.y, '#b07bff', 20); this.say('cheer', .7); } }
    const k = 1 - Math.exp(-h * 4.5); Q.look.x += (clamp(me.x, -HX + 3, HX - 3) - Q.look.x) * k; Q.look.z += (clamp(me.z, -HZ + 2.5, HZ - 2) - Q.look.z) * k; Q.zoom += (this.holeSpan(Q) - Q.zoom) * (1 - Math.exp(-h * 2.2));
  },
  holeToy(Q) { const n = Q.seed + Q.t * 7.3, k = ['misket', 'kup', 'koni', 'ordek', 'top', 'agac'][Math.floor(hash(n) * 6)], x = (hash(n + 1) - .5) * 2 * (HX - 1), z = (hash(n + 2) - .5) * 2 * (HZ - 1), R = KINDS[k].r; if (Q.items.some(o => Math.hypot(o.x - x, o.z - z) < KINDS[o.k].r + R + .1) || Q.holes.some(h => Math.hypot(h.x - x, h.z - z) < h.wide + R + 1)) return; Q.items.push({ no: 1000 + Math.floor(Q.t * 60), k, x, z, a: hash(n + 3) * TAU, y: 0, vy: 0, by: null, t: 0, shake: 0, tone: Math.floor(hash(n + 4) * 6), born: Q.t }); },
  holeFeed(Q, H, o) {
    const K = KINDS[o.k], R = this.holeRules(); H.food += K.p * (H.rival ? 1 + .1 * Q.level : R.grow); let up = false; while (H.size < SIZE.length - 1 && H.food >= NEED[H.size + 1] && !(H.rival && H.size >= SIZE.length - 2)) { H.size++; up = true; } if (H.rival) return;
    const p = this.holePoint(o.x, o.z); Q.ate++; if (K.p > 2) this.gain(K.p, p.x, p.y - Math.min(this.W, this.H) * .06); else this.gain(K.p); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); if (up) { this.say('level'); this.burst(p.x, p.y, '#5df2ff', 24, .8); } else if (K.p > 4) { this.say('boom', .6); this.shake = .15; } else if (Q.t - (Q.rang ?? -1) > .06) { Q.rang = Q.t; if (K.p > 1) this.say('pop', .7); else this.say('catch', .7); }
    if (o.k === 'kale') { Q.win = 2.2; this.gain(20, p.x, p.y - Math.min(this.W, this.H) * .16); this.say('cheer'); this.burst(p.x, p.y, '#ffd23a', 40); }
  },
  holeLost(Q, R, o) { const me = Q.me, p = this.holePoint(me.x, me.z); me.gone = 1.5; me.by = o; me.goneAt = Q.t; Q.lost++; this.series = 0; this.shake = .28; this.burst(p.x, p.y, '#8a3ff0', 26); this.say('miss'); this.say('slice', .5); if (!R.free) this.lose(1); else if (me.size) { me.size--; me.food = NEED[me.size]; } },
  // Yutulan delik, öbürlerinden en uzak köşede yeniden açılır.
  holeBack(Q, o) { const far = [[-13, -4.6], [13, -4.6], [-13, 4.6], [13, 4.6], [0, 4.6], [0, -4.6]].map(([x, z]) => ({ x, z, d: Math.min(...Q.holes.filter(h => h !== o && !(h.gone > 0)).map(h => Math.hypot(h.x - x, h.z - z)), 99) })).sort((a, b) => b.d - a.d)[0]; Object.assign(o, { x: far.x, z: far.z, vx: 0, vz: 0, gone: 0, inv: 2.5, wide: .1, by: null }); if (o.rival) { o.size = Math.max(0, Q.me.size - 2); o.food = NEED[o.size]; } },

  // ---- çizim: kamera yukarıdan eğik bakar, delik büyüdükçe uzaklaşır
  holeSpan(Q) { const s = 6.6 + (Q.vast ? Q.me.big : radius(Q.me)) * 4.6; if (Q.vast) return s * clamp(this.H / this.W * .8, 1, 1.45); return Math.max(s, s * .72 * this.H / this.W); },
  holeCam() { const Q = this.hole_, view = Q?.zoom || (Q ? Q.zoom = this.holeSpan(Q) : 9), d = view / 2 / Math.tan(FOV * Math.PI / 360), c = Q?.look || { x: 0, z: 0 }; return { x: c.x, y: Math.sin(TILT) * d, z: c.z + Math.cos(TILT) * d, view, d, tx: c.x, tz: c.z }; },
  holePoint(x, z, y = 0) { const C = this.holeCam(), s = Math.sin(TILT), c = Math.cos(TILT), a = y - C.y, b = z - C.z, deep = Math.max(.1, -a * s - b * c), k = this.H / 2 / Math.tan(FOV * Math.PI / 360) / deep; return { x: this.W / 2 + (x - C.x) * k, y: this.H / 2 - (a * c - b * s) * k, s: k }; },
  holeDraw(x, dt = .016) {
    if (this.mode?.id === 'arena' && !this.burrowReady()) return; const Q = this.hole_ ||= this.holeStart(), { W, H } = this, art = this.view?.scene?.render?.({ Q, C: this.holeCam(), W, H, t: this.clock, dt, end: this.ending > 0, calm: !!this.holeRules().calm }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.holeFlat(x, Q); if (this.arena_) this.burrowOver(x); x.restore();
  },
  holeFlat(x, Q) {
    const { W, H } = this, at = (a, b, y) => this.holePoint(a, b, y), lift = Math.sin(TILT); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = '#8fd07a'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.strokeStyle = '#7f8796'; const [xs, zs, hx, hz] = Q.vast ? [[-1, 0, 1, 2, -2].map(i => (Math.round(Q.look.x / BX) + i) * BX), [-1, 0, 1, 2, -2].map(i => (Math.round(Q.look.z / BY) + i) * BY), ...Q.vast] : [ROADX, ROADZ, HX, HZ]; for (const X of xs) { if (Math.abs(X) >= hx) continue; const a = at(X, Math.max(-hz - 1, Q.look.z - 30)), b = at(X, Math.min(hz + 1, Q.look.z + 12)); x.lineWidth = at(X, Q.look.z).s * 2; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); } for (const Z of zs) { if (Math.abs(Z) >= hz) continue; const a = at(-hx - 1, Z), b = at(hx + 1, Z); x.lineWidth = a.s * 1.7; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
    for (const o of Q.holes) { if (o.gone > 0) continue; const p = at(o.x, o.z), r = o.wide * p.s; x.fillStyle = '#120a24'; x.strokeStyle = o.rival ? '#a25bff' : '#21d4e6'; x.lineWidth = Math.max(3, p.s * .1); x.beginPath(); x.ellipse(p.x, p.y, r, r * lift, 0, 0, TAU); x.fill(); x.stroke(); }
    x.lineWidth = 2; x.strokeStyle = INK; for (const o of [...Q.items].sort((a, b) => a.z - b.z)) { if (o.y < -1) continue; const K = KINDS[o.k], p = at(o.x, o.z), u = at(o.x, o.z, K.h), r = K.r * .8 * p.s * (1 + Math.min(0, o.y) * .5); if (p.x < -r * 2 || p.x > W + r * 2 || p.y < -r || p.y > H + r * 4) continue; x.fillStyle = ['#ff5a5f', '#ffb52e', '#3ec28f', '#4a8dff', '#a86bff', '#ff7fc0'][o.tone]; x.beginPath(); if (o.k === 'top' || o.k === 'misket' || o.k === 'agac') x.arc(p.x, (p.y + u.y) / 2, r, 0, TAU); else x.roundRect(p.x - r, u.y, r * 2, p.y - u.y + r * .5, r * .2); x.fill(); x.stroke(); }
    if (Q.me.gone <= 0 && hasSprite('robot-merhaba')) { const p = at(Q.me.x, Q.me.z - Q.me.wide), k = p.s * (.7 + Q.me.wide * .6); x.drawImage(sprite('robot-merhaba'), p.x - k / 2, p.y - k * .8, k, k); }
  },
});
