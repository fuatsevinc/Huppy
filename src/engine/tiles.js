// Taşların Altındaki Resim: resmin üstü kat kat taşlarla örtülüdür. Üstü açık iki aynı taş eşleşince kalkar, altından resim çıkar.
// Dizilişler geriye doğru çözülerek dağıtılır, yani her zaman bir çözümü vardır. Oyuncu çıkmaza girerse taşlar kendiliğinden karışır, puan gitmez.
// Üç boyutlu masa tiles3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './carry.js';
import './pour.js';   // düğme resimleri
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { PICS, crop, scene } from './jigsaw.js';
import { wide as cover, square } from '../data/resimler.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .9, RISE = .13, D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const PAIR = 10, HELPED = 5, WHOLE = 20, MIXED = 10, DEAL = 1.7, MIX = 1.1, GONE = .55;
// Bir kat: enine ve boyuna taş sayısı, sonra sol üst köşesinin yeri. İlk kat resmin tamamını örter. Boy birimi bir taştır.
const heap = layers => layers.flatMap((list, z) => list.flatMap(([n, m, u0, v0]) => Array.from({ length: n * m }, (_, i) => ({ u: u0 + i % n, v: v0 + (i / n | 0), z }))));
export const SIZES = {
  kolay: { a: 4, b: 3, kinds: 8, own: 12, stars: [150, 230, 280], heaps: [[[[4, 3, 0, 0]], [[2, 1, 1, 1]]], [[[4, 3, 0, 0]], [[1, 2, .5, .5], [1, 2, 2.5, .5]]], [[[4, 3, 0, 0]], [[3, 1, .5, 1]], [[1, 1, 1.5, 1]]]] },
  klasik: { a: 6, b: 4, kinds: 10, stars: [330, 560, 660], heaps: [[[[6, 4, 0, 0]], [[4, 3, 1, .5]], [[2, 2, 2, 1]]], [[[6, 4, 0, 0]], [[2, 4, 0, 0], [2, 4, 4, 0]], [[1, 2, .5, 1], [1, 2, 4.5, 1]]], [[[6, 4, 0, 0]], [[5, 2, .5, 1]], [[3, 2, 1.5, 1]], [[2, 1, 2, 1.5]]]] },
  usta: { a: 7, b: 5, kinds: 14, stars: [300, 500, 600], heaps: [[[[7, 5, 0, 0]], [[6, 3, .5, 1]], [[3, 1, 2, 2]]], [[[7, 5, 0, 0]], [[2, 5, 0, 0], [2, 5, 5, 0], [1, 1, 3, 2]], [[1, 3, .5, 1], [1, 3, 5.5, 1]]]] },
};
export const KINDS = ['elma', 'h-kedi', 'araba', 'roket', 'h-balik', 'y-aycicegi', 'futbol', 'c-semsiye', 'limon', 'uzum', 'karpuz', 'havuc', 'h-kopek', 'h-penguen', 'h-kurbaga', 'ordek', 'gitar', 'anahtar', 's-yildiz', 'y-kelebek', 'c-bere', 'davul', 'balon1', 'g-saturn'];
GAMES.push({ id: 'tiles', icon: 'taslar', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba', ...KINDS], front: true, load: root => import('./tiles3d.js').then(m => m.open(root)), modes: Object.keys(SIZES).map(id => ({ id, stars: SIZES[id].stars })) });
SPRITES.push('taslar');

const over = (p, q) => q.z > p.z && Math.abs(q.u - p.u) < .99 && Math.abs(q.v - p.v) < .99;
// Üstünde başka taş olmayan taş açıktır.
export const free = (all, m) => !m.gone && !all.some(q => !q.gone && over(m, q));
export const pairs = all => { const f = all.filter(m => free(all, m)), out = []; for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) if (f[i].kind === f[j].kind) out.push([f[i], f[j]]); return out; };
// Resimleri dağıtır: taşlar açık çiftler hâlinde kaldırılır, her çift aynı resmi alır. Kaldırma sırası bir çözümdür.
export function deal(all, bag, rnd) {
  for (let go = 0; go < 60; go++) {
    const left = all.map(m => ({ ...m, gone: false, me: m })), order = []; let ok = true;
    while (order.length * 2 < all.length) { const f = left.filter(m => free(left, m)); if (f.length < 2) { ok = false; break; } const p = f.splice(rnd() * f.length | 0, 1)[0], q = f[rnd() * f.length | 0]; p.gone = q.gone = true; order.push([p.me, q.me]); }
    if (!ok) continue; const b = [...bag]; for (const pair of order) { const k = b.splice(rnd() * b.length | 0, 1)[0]; for (const m of pair) m.kind = k; } return order;
  } return null;
}
// Kalan taşları karıştırır. Üst üste iki taş kaldıysa yan yana da serilir.
export function mix(Q) {
  const left = Q.all.filter(m => !m.gone), bag = left.map(m => m.kind).sort((a, b) => a - b).filter((_, i) => i % 2); let order = deal(left, bag, Q.rnd);
  if (!order) { const low = Q.home.slice(0, left.length); left.forEach((m, i) => Object.assign(m, low[i])); order = deal(left, bag, Q.rnd); } return order;
}

const photos = new Map(), ready = im => !!im && im.complete && im.naturalWidth > 0;
export function photo(name, tall) { const k = name + (tall ? '.dik' : ''); if (!photos.has(k) && globalThis.Image) { const im = new Image(); im.src = tall ? square(name).src : cover(name); photos.set(k, im); } return photos.get(k) || null; }
const spare = new Map();
export function plate(name, tall) { const im = photo(name, tall); if (ready(im)) return im; if (!globalThis.document?.createElement) return null; if (!spare.has(tall)) { const c = document.createElement('canvas'); c.width = tall ? 480 : 720; c.height = tall ? 720 : 480; scene(c.getContext('2d'), c.width, c.height); spare.set(tall, c); } return spare.get(tall); }
export const TONES = ['#2fb0a2', '#ff9a3c', '#8d63e8', '#f0569a'];
// Düz çizimde tek taş.
export function drawStone(x, X, Y, s, kind, z, { dim = false, glow = null } = {}) {
  const r = s * .16, h = s * .47; x.save(); x.translate(X, Y); x.beginPath(); x.roundRect(-h, -h + s * RISE, h * 2, h * 2, r); x.fillStyle = TONES[z % TONES.length]; x.fill(); x.beginPath(); x.roundRect(-h, -h, h * 2, h * 2, r); x.fillStyle = dim ? '#b9ad98' : '#fff8e8'; x.fill(); x.strokeStyle = glow || '#6b553b80'; x.lineWidth = s * (glow ? .09 : .02); x.stroke();
  const im = typeof kind === 'string' ? sprite(kind) : kind; if (im) { x.globalAlpha *= dim ? .55 : 1; x.drawImage(im, -s * .37, -s * .37, s * .74, s * .74); } x.restore();
}

Object.assign(Game.prototype, {
  tilesPlace() {
    const { U, W, H } = this, L = SIZES[this.mode?.id] || SIZES.klasik, cam = !this.touch, wide = W > H * .9, tall = H > W * 1.4, flip = !wide, a = flip ? L.b : L.a, b = flip ? L.a : L.b, ratio = a / b, up = .07 * Math.max(...L.heaps.map(h => h.length)) / b;
    if (wide) {
      const w = Math.min(W * .66, H * .70 / (1 + up) * ratio / .95), h = w / ratio * .95, y = H * .925 - h, l = W * .735, r = W * .975;
      return { L, a, b, flip, cam, wide, board: { x: W * .035 + (W * .67 - w) / 2, y, w, h }, C: w / a, keys: [{ k: 'ipucu', x: l + H * .06, y: H * .90, r: H * .062 }, { k: 'karistir', x: l + H * .215, y: H * .90, r: H * .062 }], text: { x: W * .37, y: H * .115, z: H * .046, w: W * .42, lines: 1 }, steps: { x: W * .37, y: H * .165, r: H * .012 }, bot: { x: (l + r) / 2, y: H * .70 } };
    }
    const top = U * (tall ? .29 : .23), end = H - U * (cam ? .31 : tall ? .17 : .07), row = U * .135, space = end - top - U * .09 - row, w = Math.min(W * .93, space / (1 + up) / .95 * ratio), h = w / ratio * .95, rest = space - h * (1 + up), bot = !cam && rest > U * .16, y = end - h - Math.max(0, rest - (bot ? U * .34 : U * .05)) / 2, ky = Math.max(top + U * .15, y - h * up - U * .085 - (bot ? Math.min(rest, U * .30) : 0));
    return { L, a, b, flip, cam, wide, board: { x: (W - w) / 2, y, w, h }, C: w / a, keys: [{ k: 'ipucu', x: U * .085, y: ky, r: U * .06 }, { k: 'karistir', x: W - U * .085, y: ky, r: U * .06 }], text: { x: W / 2, y: top + U * .035, z: U * .046, w: W * .95, lines: 1 }, steps: { x: W / 2, y: top + U * .09, r: U * .012 }, bot: bot ? { x: W / 2, y: 0 } : null };
  },
  tilesScene(P = this.tilesPlace()) { const S = this.view?.scene?.stones ? this.view.scene : null; S?.seat(P, this.W, this.H, P.cam, this.tiles_); return S; },
  // Taşın ekrandaki yeri. Dik ekranda diziliş ve resim yan döner.
  tilesCell(m, P = this.tilesPlace(), S = this.tilesScene(P)) { if (S) return S.see(m); const c = P.flip ? m.v : m.u, r = P.flip ? m.u : m.v, k = P.board.h / P.b; return { x: P.board.x + (c + .5) * P.C, y: P.board.y + (r + .5) * k - m.z * P.C * RISE }; },
  tilesFree() { const Q = this.tiles_; return Q.all.filter(m => free(Q.all, m)); },
  tilesHeld() { const Q = this.tiles_, m = Q.all.find(q => this.carried(q)) || this.chosen; return m && !m.gone ? m : null; },
  tilesSpots() { const Q = this.tiles_; if (Q?.phase !== 'oyna') return []; const P = this.tilesPlace(), S = this.tilesScene(P); return [...this.tilesFree().map(m => this.tilesCell(m, P, S)), ...P.keys]; },
  // Tutulan taş parmağın biraz üstünde durur ki altındaki taş görünsün.
  tilesLift(P) { return P.C * (this.touch ? .40 : .08); },

  tilesStart(rnd = this.tiles_?.rnd || Math.random) {
    const old = this.tiles_, L = SIZES[this.mode?.id] || SIZES.klasik, stage = (old?.stage ?? -1) + 1, used = old?.used || new Set(), pick = () => { let from = PICS.filter(p => !used.has(p)); if (!from.length) { used.clear(); from = PICS; } const p = from[rnd() * from.length | 0]; used.add(p); return p; }, pic = old?.after || pick(), after = pick();
    const home = heap(L.heaps[stage % L.heaps.length]), all = home.map((h, i) => ({ ...h, i, kind: 0, gone: false, at: 9, seed: rnd(), help: false, no: 9, open: 9 })), names = [...(L === SIZES.kolay ? KINDS.slice(0, L.kinds) : KINDS)]; for (let i = names.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [names[i], names[j]] = [names[j], names[i]]; }
    const kinds = names.slice(0, L.kinds), bag = Array.from({ length: all.length / 2 }, (_, i) => i % kinds.length); deal(all, bag, rnd);
    this.tiles_ = { rnd, L, used, pic, after, stage, home, all, kinds, phase: 'diz', t: 0, no: 9, note: 0, idle: 0, tip: null, mixes: 0, joy: 0, sad: 0, dwell: 0, over: null, just: null, pad: null, aim: null }; this.chosen = null; this.grips?.clear(); const tall = this.tilesPlace().flip; photo(pic, tall); photo(after, tall);
  },

  tiles(dt, hands) {
    this.stars = this.mode?.stars; if (!this.tiles_) this.tilesStart(); const Q = this.tiles_, P = this.tilesPlace(); Q.t += dt; Q.no += dt; for (const k of ['joy', 'sad']) Q[k] = Math.max(0, Q[k] - dt); for (const m of Q.all) { m.at += dt; m.no += dt; m.open += dt; }
    if (Q.phase === 'diz') { if (Q.t > DEAL) { Q.phase = 'oyna'; Q.t = 0; this.say('tick', .8); } return; }
    if (Q.phase === 'karis') { if (Q.t > MIX * .5 && !Q.done) { Q.done = true; mix(Q); } if (Q.t > MIX) { Q.phase = 'oyna'; Q.t = 0; this.say('tick', .8); } return; }
    if (Q.phase === 'son') { if (Q.t > .6 && !Q.cheer) { Q.cheer = true; this.confetti(); } if (Q.t > 3.6 && !this.over && !(this.ending > 0)) { if (Q.stage >= Q.L.heaps.length - 1) this.finish(); else this.tilesStart(); } return; }
    if (this.ending > 0 || this.over) return; const S = this.tilesScene(P), open = this.tilesFree(); for (const m of open) { const p = this.tilesCell(m, P, S); if (m.x === undefined || m.back !== P.C) { m.x = p.x; m.y = p.y; m.back = P.C; } m.hx = p.x; m.hy = p.y; m.r = P.C * .46; } this.tilesKeys(Q); if (Q.phase !== 'oyna') return;
    let hs = hands.filter(h => !h.lost); const tapped = this.touch && hs.find(h => h.tap), p8 = tapped && tapped.l[8], key = p8 && P.keys.find(k => D(k, p8) < k.r * 1.3), had = this.chosen;
    if (key) { this.tilesPress(key.k); return; }
    if (p8) { const t = this.tilesUnder(p8, P, S); if (t && !free(Q.all, t)) { this.tilesShut(t); hs = hs.map(h => h === tapped ? { ...h, tap: false } : h); } else if (t && had && t !== had) { if (this.tilesTry(had, t)) return; } else if (t && t === had) { this.chosen = null; hs = hs.map(h => h === tapped ? { ...h, tap: false } : h); } }
    for (const d of this.carry(dt, hs, open, { magnet: Q.L === SIZES.kolay })) { const m = d.thing; if (m.gone || D(d, { x: m.hx, y: m.hy }) < P.C * .4) continue; const at = { x: d.x, y: d.y - this.tilesLift(P) }, t = this.tilesNear(m, at) || this.tilesNear(m, d); if (t) this.tilesTry(m, t); else { const o = this.tilesUnder(at, P, S); if (o && o !== m) this.tilesTry(m, o); } if (Q.phase !== 'oyna') return; }
    // Kamera: elinde taş yokken düğmenin üstünde beklemek ona basar.
    if (!this.touch) { const p = !this.grips?.size && hs[0]?.l[8], k = p && P.keys.find(k => D(k, p) < k.r * 1.25)?.k || null; if (k !== Q.over) { Q.over = k; Q.dwell = 0; Q.just = null; } if (k && Q.just !== k) { Q.dwell += dt / HOLD; if (Q.dwell >= 1) { Q.just = k; Q.dwell = 0; this.tilesPress(k); if (Q.phase !== 'oyna') return; } } }
    const m = this.tilesHeld(); if (this.grips?.size) Q.idle = 0; else Q.idle += dt; Q.aim = m && this.carried(m) ? this.tilesNear(m, { x: m.x, y: m.y - this.tilesLift(P) }) : null; if (Q.L.own && Q.idle > Q.L.own && !Q.tip) this.tilesHint(false);
  },
  // Noktanın altındaki en üst taş.
  tilesUnder(p, P, S) { let top = null; for (const m of this.tiles_.all) { if (m.gone) continue; const c = this.tilesCell(m, P, S); if (Math.abs(c.x - p.x) < P.C * .5 && Math.abs(c.y - p.y) < P.C * .5 && (!top || m.z > top.z)) top = m; } return top; },
  // Aynı resimli, açık ve noktaya yakın eş.
  tilesNear(m, p) { let top = null, far = m.r * 1.9; for (const q of this.tilesFree()) if (q !== m && q.kind === m.kind) { const d = Math.hypot(q.hx - p.x, q.hy - p.y); if (d < far) { far = d; top = q; } } return top; },
  tilesShut(t) { const Q = this.tiles_; t.no = 0; Q.sad = .7; this.tilesSay(3); this.say('bonk', .8); },
  tilesTry(m, t) {
    const Q = this.tiles_; if (!free(Q.all, t)) { this.tilesShut(t); return false; } if (m.kind !== t.kind) { t.no = m.no = 0; Q.sad = .7; this.tilesSay(2); this.say('miss', .4); return false; } this.tilesMatch(m, t); return true;
  },
  tilesMatch(m, t) {
    const Q = this.tiles_, P = this.tilesPlace(), S = this.tilesScene(P), before = new Set(this.tilesFree()), a = this.tilesCell(m, P, S), b = this.tilesCell(t, P, S), p = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; this.chosen = null; for (const q of [m, t]) { this.grips?.delete(q); q.gone = true; q.at = 0; } m.mate = t; t.mate = m;
    Q.idle = 0; Q.joy = .9; Q.aim = null; this.bestSeries = Math.max(this.bestSeries, ++this.series); this.gain(m.help || t.help ? HELPED : PAIR, p.x, p.y); for (const q of [a, b]) this.burst(q.x, q.y, '#ffe14d', 5, .5); this.say('pop', 1 + Math.min(12, this.series) * .03); this.tilesSay(1); if (Q.tip) { for (const q of Q.tip) q.help = false; Q.tip = null; }
    for (const q of this.tilesFree()) if (!before.has(q)) q.open = 0;
    if (Q.all.every(q => q.gone)) { Q.phase = 'son'; Q.t = 0; this.gain(Q.mixes ? MIXED : WHOLE, this.W / 2, this.H * .4); this.say('level'); } else if (!pairs(Q.all).length) this.tilesMix(6);
  },
  tilesMix(note) { const Q = this.tiles_; Q.phase = 'karis'; Q.t = 0; Q.done = false; Q.mixes++; Q.idle = 0; if (Q.tip) for (const q of Q.tip) q.help = false; Q.tip = null; this.chosen = null; this.grips?.clear(); this.tilesSay(note); this.say('whoosh'); },
  // Ampul: elindeki taşın açık eşi varsa onu, yoksa başka bir çifti gösterir.
  tilesHint(asked = true) { const Q = this.tiles_, m = this.tilesHeld(), all = pairs(Q.all), tip = all.find(p => p.includes(m)) || all[0]; if (!tip) return; Q.tip = tip; for (const q of tip) q.help = asked; Q.idle = 0; this.tilesSay(4); this.say('star', .9); },
  tilesPress(k) { const Q = this.tiles_; Q.idle = 0; if (k === 'karistir') this.tilesMix(7); else this.tilesHint(); },
  tilesSay(i) { const Q = this.tiles_; Q.note = i; Q.no = 0; },
  // Klavye: oklar açık taşlar arasında gezer, boşluk seçer ve eşler. Geri tuşu bırakır, ? çift gösterir, K karıştırır.
  tilesKeys(Q) {
    const L = this.tilesPad; if (!L?.length) return; this.tilesPad = null; Q.idle = 0;
    for (const K of L) {
      if (Q.phase !== 'oyna') return; const open = this.tilesFree(), at = open.includes(Q.pad) ? Q.pad : null; if (K.tip) this.tilesHint(); else if (K.mix) this.tilesMix(7); else if (K.back) this.chosen = null;
      else if (K.move) { const [dx, dy] = K.move; if (!at) Q.pad = open[0]; else { let top = null, far = 1e9; for (const m of open) { const X = m.hx - at.hx, Y = m.hy - at.hy, on = X * dx + Y * dy, side = Math.abs(X * dy) + Math.abs(Y * dx); if (m !== at && on > at.r * .3 && on + side * 2.2 < far) { far = on + side * 2.2; top = m; } } if (top) Q.pad = top; } this.say('tick', 1.1); }
      else if (K.go) { const c = this.chosen; if (!at) Q.pad = open[0]; else if (c === at) this.chosen = null; else if (!c || !this.tilesTry(c, at)) { this.chosen = at; this.say('tick'); } }
    }
  },
  tilesWord() { const Q = this.tiles_, w = T.tilesWords; if (Q.phase === 'son') return w[Q.stage >= Q.L.heaps.length - 1 ? 9 : 5]; if (Q.phase === 'karis') return w[Q.note === 7 ? 7 : 6]; if (Q.no < 2.4 || Q.note === 4 && Q.tip) return w[Q.note]; return w[this.touch ? 0 : 8]; },

  // ---- çizim
  tilesDraw(x) {
    const Q = this.tiles_; if (!Q || this.over) return; const { W } = this, P = this.tilesPlace(), S = this.tilesScene(P), t = this.clock, held = this.tilesHeld(), up = held && this.carried(held), im = plate(Q.pic, P.flip); x.save(); x.lineCap = x.lineJoin = 'round';
    if (S) { const now = performance.now(), art = S.render({ Q, P, im, held, up, lift: up ? this.tilesLift(P) : 0, t, dt: Math.min(.1, (now - (this.tilesLast || now)) / 1000) }); this.tilesLast = now; x.globalAlpha = P.cam ? .86 : 1; x.drawImage(art, 0, 0, W, this.H); x.globalAlpha = 1; } else this.tilesFlat(x, Q, P, im, held, up, t);
    if (Q.phase === 'oyna' && Q.pad && !Q.pad.gone && free(Q.all, Q.pad)) { const p = this.tilesCell(Q.pad, P, S), s = P.C * .5; for (const [c, k] of [[INK, .16], ['#5de8ff', .09]]) { x.strokeStyle = c; x.lineWidth = s * k; x.beginPath(); x.roundRect(p.x - s, p.y - s, s * 2, s * 2, s * .3); x.stroke(); } }
    if (Q.phase === 'oyna') for (const k of P.keys) { const on = Q.over === k.k, r = k.r; x.beginPath(); x.arc(k.x, k.y, r, 0, TAU); x.fillStyle = on ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .1; x.stroke(); if (k.k === 'ipucu') this.pourIcon(x, 'ipucu', k.x, k.y, r * .52); else drawMix(x, k.x, k.y, r * .56); if (P.cam && on && Q.dwell > .04) this.hogsArc(x, k, k.r * 1.25, Q.dwell, k.r * 2); }
    const L = P.steps, n = Q.L.heaps.length; for (let i = 0; i < n; i++) { x.beginPath(); x.arc(L.x + (i - (n - 1) / 2) * L.r * 3.4, L.y, L.r * (i === Q.stage ? 1.35 : 1), 0, TAU); x.fillStyle = i < Q.stage || Q.phase === 'son' && i === Q.stage ? '#5dff8a' : i === Q.stage ? '#ffd23a' : '#ffffff90'; x.fill(); x.strokeStyle = INK; x.lineWidth = L.r * .45; x.stroke(); }
    boardText(x, this.tilesWord(), P.text, Q.phase === 'son' || Q.note === 4 && Q.tip ? '#ffe14d' : '#fff'); x.restore();
  },
  tilesFlat(x, Q, P, im, held, up, t) {
    const { W, H } = this, B = P.board, s = P.C; if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a7f9a'); g.addColorStop(1, '#2f7a55'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    x.fillStyle = '#6d4325'; x.beginPath(); x.roundRect(B.x - s * .1, B.y - s * .1, B.w + s * .2, B.h + s * .2, s * .12); x.fill(); if (im) { const q = crop(im.naturalWidth || im.width, im.naturalHeight || im.height, P.a, P.b); x.drawImage(im, q.x, q.y, q.k * P.a, q.k * P.b, B.x, B.y, B.w, B.h); }
    const mixed = Q.phase === 'karis' ? Math.abs(Math.cos(Math.PI * Math.min(1, Q.t / MIX))) : 1, beat = Math.sin(t * 7) > 0; for (const m of [...Q.all].sort((p, q) => p.z - q.z || (p === held) - (q === held))) {
      const p = this.tilesCell(m, P, null), kind = Q.kinds[m.kind]; if (m.gone) { const u = m.at / GONE; if (u < 1) { x.save(); x.globalAlpha *= 1 - u; drawStone(x, p.x, p.y - u * s * .5, s * (1 + u * .2), kind, m.z); x.restore(); } continue; }
      const on = m === held && up, tip = Q.tip?.includes(m) && beat, shake = m.no < .4 ? Math.sin(m.no * 45) * s * .05 : 0, drop = Q.phase === 'diz' ? Math.max(0, 1 - Q.t / (DEAL * (.4 + m.z * .15 + m.seed * .15))) : 0; if (drop < 1) drawStone(x, (on ? m.x : p.x) + shake, (on ? m.y - this.tilesLift(P) : p.y) - drop * H * .5, s * mixed * (m === held ? 1.08 : 1) + .01, kind, m.z, { dim: !free(Q.all, m) && Q.phase === 'oyna', glow: m === held || m === Q.aim ? '#22c55e' : tip ? '#ffc21a' : null });
    }
  },
});
// Karıştırma düğmesi: birbirinin yerine geçen iki ok.
export function drawMix(x, X, Y, r) { x.save(); x.translate(X, Y); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = r * .24; x.lineCap = 'round'; for (const s of [1, -1]) { x.beginPath(); x.moveTo(-r, r * .55 * s); x.bezierCurveTo(-r * .2, r * .55 * s, r * .0, -r * .55 * s, r * .62, -r * .55 * s); x.stroke(); x.beginPath(); x.moveTo(r * 1.12, -r * .55 * s); x.lineTo(r * .56, -r * .95 * s); x.lineTo(r * .56, -r * .15 * s); x.closePath(); x.fill(); } x.restore(); }
