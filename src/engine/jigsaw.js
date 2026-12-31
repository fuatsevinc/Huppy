// Robot yapbozu: maskotun resmi birbirine geçen parçalara ayrılır, çocuk parçaları tutup yerine koyar.
// Parçalar azar azar gelir ve kaybolmaz; tepside her zaman yeri bulunabilecek bir parça vardır. Yanlış yer puan götürmez. Üç boyutlu masa jigsaw3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES } from './games.js';
import './carry.js';
import './pour.js';   // düğme resimleri
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { wide as cover } from '../data/resimler.js';
import { T } from '../i18n/oyun.js';
export const SPAN = 1.45;   // çıkıntılarıyla birlikte parçanın eni
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .9, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const FIT = 10, HELPED = 5, WHOLE = 20, LOOK = 2.4, FALL = 1.1;
// a, b: enine ve boyuna parça sayısı, slots: tepsideki yer, ghost: tahtada soluk görünen resim, cut: tahtada parça çizgileri, near: parçanın yerine ne kadar yakın bırakılacağı (parça boyu), rounds: resim sayısı.
export const CUTS = {
  kolay: { a: 3, b: 2, slots: 3, ghost: .46, cut: .5, near: .85, rounds: 3, own: 12, stars: [120, 190, 230] },
  klasik: { a: 4, b: 3, slots: 4, ghost: .24, cut: .28, near: .62, rounds: 3, stars: [210, 330, 400] },
  usta: { a: 6, b: 4, slots: 4, ghost: .10, cut: 0, near: .55, rounds: 2, stars: [260, 420, 500] },
};
// Resimler sitenin kendi kapaklarıdır.
export const PICS = ['aya-inis', 'balik-tut', 'robot-rallisi', 'su-alti-hazinesi', 'tepe-arabasi', 'robot-bovling', 'kar-kizagi', 'kancali-robot', 'sisme-parkur', 'hortum-bahcesi', 'pusula-kaptani', 'roket-cantasi', 'robot-sapani', 'pil-labirenti', 'mini-golf', 'robot-deposu', 'uzay-kalkani', 'yapiskan-top', 'bulut-kulesi', 'uykucu-kirpiler', 'zorlu-parkur', 'penalti-ustasi', 'sihirli-fener', 'kayip-oyuncaklar'];
GAMES.push({ id: 'jigsaw', icon: 'yapboz', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba'], front: true, load: root => import('./jigsaw3d.js').then(m => m.open(root)), modes: Object.keys(CUTS).map(id => ({ id, stars: CUTS[id].stars })) });
SPRITES.push('yapboz');

const photos = new Map();
export function photo(name) { if (!photos.has(name) && globalThis.Image) { const im = new Image(); im.src = cover(name); photos.set(name, im); } return photos.get(name) || null; }
const ready = im => !!im && im.complete && im.naturalWidth > 0;

// ---- kesim. Boy birimi bir parçanın kenarıdır, y aşağı doğrudur.
// Bir kenarın eğrisi: 0'dan 1'e gider, ortasında başparmak gibi bir çıkıntı vardır.
const TAB = [[[.20, -.02], [.47, -.07], [.41, .05]], [[.36, .15], [.35, .25], [.50, .25]], [[.65, .25], [.64, .15], [.59, .05]], [[.53, -.07], [.80, -.02], [1, 0]]];
export function curve({ s, at, k }) {
  if (!s) return [[0, 0], [1, 0]]; const out = [[0, 0]]; let p = [0, 0]; const q = ([x, y]) => [x === 1 ? 1 : x + at * Math.sin(Math.PI * x), y * s * k];
  for (const c of TAB) { const [a, b, e] = c.map(q); for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t, f = j => u * u * u * p[j] + 3 * u * u * t * a[j] + 3 * u * t * t * b[j] + t * t * t * e[j]; out.push([f(0), f(1)]); } p = e; } return out;
}
// Resmin bütün kesim çizgileri. across: yatay çizgiler, down: dikey çizgiler; kenardakiler düzdür.
export function cut(a, b, rnd) { const one = flat => flat ? { s: 0, at: 0, k: 1 } : { s: rnd() < .5 ? 1 : -1, at: (rnd() - .5) * .12, k: .92 + rnd() * .16 }; return { across: Array.from({ length: b + 1 }, (_, r) => Array.from({ length: a }, () => one(r === 0 || r === b))), down: Array.from({ length: b }, () => Array.from({ length: a + 1 }, (_, c) => one(c === 0 || c === a))) }; }
// i numaralı parçanın çevresi, ortasına göre. Komşu iki parça aynı eğriyi paylaşır, boşluk kalmaz.
export function outline(G, a, i) {
  const c = i % a, r = i / a | 0, X = e => curve(e).map(([x, y]) => [x - .5, y]), Y = e => curve(e).map(([x, y]) => [y, x - .5]);
  const top = X(G.across[r][c]).map(([x, y]) => [x, y - .5]), right = Y(G.down[r][c + 1]).map(([x, y]) => [x + .5, y]), low = X(G.across[r + 1][c]).map(([x, y]) => [x, y + .5]).reverse(), left = Y(G.down[r][c]).map(([x, y]) => [x - .5, y]).reverse();
  return [...top.slice(0, -1), ...right.slice(0, -1), ...low.slice(0, -1), ...left.slice(0, -1)];
}
// Kenarda duran ya da konmuş bir parçaya komşu olan parçanın yeri bulunabilir.
export const easy = (done, a, b, i) => { const c = i % a, r = i / a | 0; return c === 0 || r === 0 || c === a - 1 || r === b - 1 || done.has(i - 1) || done.has(i + 1) || done.has(i - a) || done.has(i + a); };
// Resmin kesilen bölümü: parçalar kare kalsın diye kenarlarından eşit kırpılır.
export const crop = (w, h, a, b) => { const k = Math.min(w / a, h / b); return { x: (w - k * a) / 2, y: (h - k * b) / 2, k }; };
export const trace = (x, pts, X, Y, s) => { x.beginPath(); for (const [u, v] of pts) x.lineTo(X + u * s, Y + v * s); x.closePath(); };
// Resim gelmezse yerine boyanan manzara.
export function scene(x, w, h) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5cc4ff'); g.addColorStop(.6, '#d6f4ff'); g.addColorStop(.61, '#6fce5b'); g.addColorStop(1, '#2f8f45'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (const [X, Y, r, c] of [[.80, .22, .12, '#ffd23a'], [.26, .30, .09, '#fff'], [.36, .27, .11, '#fff'], [.20, .74, .10, '#ff6f91'], [.50, .82, .09, '#8d54e8'], [.78, .72, .12, '#ff9d1c']]) { x.fillStyle = c; x.beginPath(); x.arc(X * w, Y * h, r * h, 0, TAU); x.fill(); } }
const board = new Map();
export function plate(name) { const im = photo(name); if (ready(im)) return im; if (!globalThis.document?.createElement) return null; if (!board.has(name)) { const c = document.createElement('canvas'); c.width = 720; c.height = 480; scene(c.getContext('2d'), 720, 480); board.set(name, c); } return board.get(name); }
// Düz çizimde tek parça.
export function drawJig(x, im, G, a, b, i, X, Y, s, glow) {
  const w = im?.naturalWidth || im?.width || 720, h = im?.naturalHeight || im?.height || 480, q = crop(w, h, a, b), pts = outline(G, a, i), c = i % a, r = i / a | 0, m = .3; x.save(); trace(x, pts, X, Y + s * .035, s); x.fillStyle = '#8a6238'; x.fill(); trace(x, pts, X, Y, s); x.save(); x.clip();
  if (im) { const sx = Math.max(0, q.x + (c - m) * q.k), sy = Math.max(0, q.y + (r - m) * q.k), ex = Math.min(w, q.x + (c + 1 + m) * q.k), ey = Math.min(h, q.y + (r + 1 + m) * q.k), k = s / q.k; x.drawImage(im, sx, sy, ex - sx, ey - sy, X + (sx - q.x - (c + .5) * q.k) * k, Y + (sy - q.y - (r + .5) * q.k) * k, (ex - sx) * k, (ey - sy) * k); } x.restore();
  trace(x, pts, X, Y, s); x.strokeStyle = glow || '#ffffffb0'; x.lineWidth = s * (glow ? .06 : .02); x.stroke(); x.restore();
}
// Tepsiye sıradaki parça. Oradakilerin hiçbirinin yeri bulunamıyorsa yenisi bulunabilenlerden seçilir.
export function next(Q, rnd = Q.rnd) { const { a, b } = Q.L, rest = Q.all.filter(m => !m.out && !m.done); if (!rest.length) return null; const done = new Set(Q.all.filter(m => m.done).map(m => m.i)), ok = m => easy(done, a, b, m.i), from = Q.all.some(m => m.out && !m.done && ok(m)) ? rest : rest.filter(ok); return (from.length ? from : rest)[rnd() * (from.length || rest.length) | 0]; }

Object.assign(Game.prototype, {
  jigsawPlace() {
    const { U, W, H } = this, L = CUTS[this.mode?.id] || CUTS.klasik, cam = !this.touch, wide = W > H, ratio = L.a / L.b, n = L.slots;
    if (wide) {
      const w = Math.min(W * .56, H * (cam ? .66 : .70) * ratio), h = w / ratio * .95, x = W * .035 + (W * .56 - w) / 2, y = H * .225 + (H * .69 - h) * .35, l = W * .635, r = W * .975, g = Math.min((r - l) / 2, H * .215), mx = (l + r) / 2, cols = 2, rows = 2;
      return { L, cam, wide, board: { x, y, w, h }, C: w / L.a, tray: { x: mx, y: H * .315 + g, cols, rows, g, w: g * 2, h: g * 2 }, slot: k => ({ x: mx + (k === 2 && n === 3 ? 0 : (k % 2 - .5) * g), y: H * .315 + ((k >> 1) + .5) * g }), keys: [{ k: 'bak', x: l + H * .06, y: H * .90, r: H * .062 }, { k: 'ipucu', x: l + H * .215, y: H * .90, r: H * .062 }], text: { x: W * .37, y: H * .115, z: H * .046, w: W * .42, lines: 1 }, steps: { x: W * .37, y: H * .17, r: H * .012 }, bot: { x: l + (r - l) * .58, y: H * .90 } };
    }
    const tall = H > W * 1.4, top = U * (tall ? .29 : .23), end = H - U * (cam ? .31 : tall ? .17 : .03), free = end - top, g = Math.min(W * .94 / n, U * .31, free * .24), row = U * .135, w = Math.min(W * .93, (free - U * .12 - row - g) / .95 * ratio), h = w / ratio * .95, rest = free - U * .12 - row - g - h, bot = !cam && rest > U * .16, up = Math.min(rest, bot ? U * .30 : U * .06), y = top + U * .07 + row + up, by = y + h + U * .05 + g / 2 + Math.min(rest - up, U * .05), ky = y - U * .075;
    return { L, cam, wide, board: { x: (W - w) / 2, y, w, h }, C: w / L.a, tray: { x: W / 2, y: by, cols: n, rows: 1, g, w: g * n, h: g }, slot: k => ({ x: W / 2 + (k - (n - 1) / 2) * g, y: by }), keys: [{ k: 'bak', x: U * .085, y: ky, r: U * .06 }, { k: 'ipucu', x: W - U * .085, y: ky, r: U * .06 }], text: { x: W / 2, y: top + U * .035, z: U * .046, w: W * .95, lines: 1 }, steps: { x: W / 2, y: bot ? top + U * .085 : ky, r: U * .012 }, bot: bot ? { x: W / 2, y: 0 } : null };
  },
  jigsawScene(P = this.jigsawPlace()) { const S = this.view?.scene?.frame3 ? this.view.scene : null; S?.seat(P, this.W, this.H, P.cam, this.jigsaw_); return S; },
  jigsawCell(i, P = this.jigsawPlace(), S = this.jigsawScene(P)) { const { a, b } = P.L; return S ? S.see(i) : { x: P.board.x + (i % a + .5) * P.C, y: P.board.y + ((i / a | 0) + .5) * P.board.h / b }; },
  // Tutulan parça parmağın biraz üstünde durur ki altındaki yer görünsün.
  jigsawLift(P) { return P.C * (this.touch ? .42 : .10); },
  jigsawHand() { return this.jigsaw_.all.filter(m => m.out && !m.done).sort((p, q) => p.slot - q.slot); },
  jigsawHeld() { const h = this.jigsawHand(); return h.find(m => this.carried(m)) || (h.includes(this.chosen) ? this.chosen : null); },
  jigsawSpots() { const Q = this.jigsaw_; if (Q?.phase !== 'oyna') return []; const P = this.jigsawPlace(), S = this.jigsawScene(P); return [...this.jigsawHand().map(m => P.slot(m.slot)), ...(this.chosen ? Q.all.filter(m => !m.done).map(m => this.jigsawCell(m.i, P, S)) : []), ...P.keys]; },

  jigsawStart(rnd = this.jigsaw_?.rnd || Math.random) {
    const old = this.jigsaw_, L = CUTS[this.mode?.id] || CUTS.klasik, used = old?.used || new Set(); let from = PICS.filter(p => !used.has(p)); if (!from.length) { used.clear(); from = PICS; } const pic = old?.after || from[rnd() * from.length | 0]; used.add(pic); from = PICS.filter(p => !used.has(p)); const after = from[rnd() * from.length | 0] || PICS[0];
    this.jigsaw_ = { rnd, L, used, pic, after, stage: (old?.stage ?? -1) + 1, G: cut(L.a, L.b, rnd), all: Array.from({ length: L.a * L.b }, (_, i) => ({ i, out: false, done: false, slot: 0, born: 0, at: 9, help: false, seed: rnd() })), phase: 'bak', wait: 0, t: 0, no: 9, note: 0, idle: 0, tip: null, peek: 0, joy: 0, sad: 0, dwell: 0, over: null, just: null, pad: null }; this.chosen = null; this.grips?.clear(); photo(pic); photo(after);
  },
  jigsawDeal() { const Q = this.jigsaw_, P = this.jigsawPlace(); for (let s = 0; s < Q.L.slots; s++) { if (Q.all.some(m => m.out && !m.done && m.slot === s)) continue; const m = next(Q); if (!m) return; const p = P.slot(s); Object.assign(m, { out: true, slot: s, born: -s * .08, x: p.x, y: p.y }); } },

  jigsaw(dt, hands) {
    this.stars = this.mode?.stars; if (!this.jigsaw_) this.jigsawStart(); const Q = this.jigsaw_, P = this.jigsawPlace(); Q.t += dt; Q.no += dt; for (const k of ['joy', 'sad', 'peek']) Q[k] = Math.max(0, Q[k] - dt); for (const m of Q.all) { if (m.out && !m.done) m.born += dt; if (m.done) m.at += dt; }
    if (Q.phase === 'bak') { const im = photo(Q.pic); if (im && !im.complete && Q.wait < 6) { Q.wait += dt; Q.t = 0; return; } if (Q.t > LOOK && !Q.fell) { Q.fell = true; this.say('slice', .6); } if (Q.t > LOOK + FALL) { Q.phase = 'oyna'; Q.t = 0; this.jigsawDeal(); this.say('tick', .8); } return; }
    if (Q.phase === 'son') { if (Q.t > .6 && !Q.cheer) { Q.cheer = true; this.confetti(); } if (Q.t > 3.4 && !this.over && !(this.ending > 0)) { if (Q.stage >= Q.L.rounds - 1) this.finish(); else this.jigsawStart(); } return; }
    if (this.ending > 0 || this.over) return; for (const m of this.jigsawHand()) { const p = P.slot(m.slot); m.hx = p.x; m.hy = p.y; m.r = P.tray.g * .48; } this.jigsawKeys(Q); if (Q.phase !== 'oyna') return;
    const S = this.jigsawScene(P), had = this.chosen, hs = hands.filter(h => !h.lost), tapped = this.touch && hs.find(h => h.tap), key = tapped && P.keys.find(k => D(k, tapped.l[8]) < k.r * 1.3);
    if (key) this.jigsawPress(key.k); else for (const d of this.carry(dt, hs, this.jigsawHand(), { magnet: Q.L === CUTS.kolay })) { const m = d.thing, tap = m === had && this.touch; this.jigsawDrop(m, tap ? d : { x: d.x, y: d.y - this.jigsawLift(P) }, P, S, tap); if (Q.phase !== 'oyna') return; }
    // Kamera: elinde parça yokken düğmenin üstünde beklemek ona basar.
    if (!this.touch) { const p = !this.grips?.size && hs[0]?.l[8], k = p && P.keys.find(k => D(k, p) < k.r * 1.25)?.k || null; if (k !== Q.over) { Q.over = k; Q.dwell = 0; Q.just = null; } if (k && Q.just !== k) { Q.dwell += dt / HOLD; if (Q.dwell >= 1) { Q.just = k; Q.dwell = 0; this.jigsawPress(k); } } }
    const m = this.jigsawHeld(); if (this.grips?.size) Q.idle = 0; else Q.idle += dt; if (this.grips?.size || this.chosen) Q.pad = this.chosen ? Q.pad : null; Q.aim = m && this.grips?.has(m) ? this.jigsawNear({ x: m.x, y: m.y - this.jigsawLift(P) }, P, S) : null;
    if (Q.L.own && Q.idle > Q.L.own && !Q.tip) { const t = m || this.jigsawHand()[0]; if (t) { Q.tip = { m: t }; this.jigsawSay(5); } }
  },
  // Noktaya en yakın boş yer; tahtanın dışındaysa yok.
  jigsawNear(p, P, S) { const Q = this.jigsaw_; let top = null, far = P.C * .8; for (const m of Q.all) { if (m.done) continue; const d = D(this.jigsawCell(m.i, P, S), p); if (d < far) { far = d; top = m.i; } } return top; },
  jigsawDrop(m, at, P, S, tap) {
    const Q = this.jigsaw_, to = this.jigsawCell(m.i, P, S), all = Q.all.map(q => D(this.jigsawCell(q.i, P, S), at)), min = Math.min(...all), on = min < P.C * .8;
    if (tap ? all[m.i] === min && min < P.C * .75 : all[m.i] < P.C * Q.L.near) { this.jigsawPut(m, to); return; } if (!on) return; this.jigsawSay(4); Q.sad = 1; this.say('miss', .4); if (tap) this.chosen = m;
  },
  jigsawPut(m, p = this.jigsawCell(m.i)) {
    const Q = this.jigsaw_; m.done = true; m.at = 0; m.x = p.x; m.y = p.y; this.chosen = null; this.grips?.delete(m); Q.idle = 0; Q.joy = .9; if (Q.tip?.m === m) Q.tip = null; this.bestSeries = Math.max(this.bestSeries, ++this.series); this.gain(m.help ? HELPED : FIT, p.x, p.y); this.burst(p.x, p.y, '#ffe14d', 7, .5); this.say('pop', 1 + Math.min(12, this.series) * .03); this.jigsawSay(3);
    if (Q.all.every(q => q.done)) { Q.phase = 'son'; Q.t = 0; this.gain(WHOLE, this.W / 2, this.H * .4); this.say('level'); } else this.jigsawDeal();
  },
  // Göz resmin tamamını kısa süre gösterir, ampul tutulan parçanın yerini.
  jigsawPress(k) { const Q = this.jigsaw_; Q.idle = 0; if (k === 'bak') { Q.peek = 3.2; this.say('tick', 1.2); return; } const m = this.jigsawHeld() || Q.tip?.m || this.jigsawHand()[0]; if (!m) return; m.help = true; Q.tip = { m }; this.jigsawSay(5); this.say('star', .9); },
  jigsawSay(i) { const Q = this.jigsaw_; Q.note = i; Q.no = 0; },
  // Klavye: oklar tepside parça seçer, boşluk alır; sonra oklar tahtada gezer, boşluk koyar. Geri tuşu bırakır, B resmi, ? yeri gösterir.
  jigsawKeys(Q) {
    const L = this.jigsawPad; if (!L?.length) return; this.jigsawPad = null; Q.idle = 0; const { a, b } = Q.L;
    for (const K of L) {
      if (Q.phase !== 'oyna') return; const hand = this.jigsawHand(), m = hand.includes(this.chosen) ? this.chosen : null; if (K.tip) this.jigsawPress('ipucu'); else if (K.look) this.jigsawPress('bak'); else if (K.back) { this.chosen = null; Q.pad = null; }
      else if (K.move) { if (Q.pad === null) Q.pad = 0; else if (m) Q.pad = clamp(Math.floor(Q.pad / a) + K.move[1], 0, b - 1) * a + clamp(Q.pad % a + K.move[0], 0, a - 1); else Q.pad = clamp(Q.pad + (K.move[0] || K.move[1]), 0, hand.length - 1); this.say('tick', 1.1); }
      else if (K.go) { if (!m) { this.chosen = hand[clamp(Q.pad ?? 0, 0, hand.length - 1)]; Q.pad = 0; this.say('tick'); } else if (Q.pad === m.i) { this.jigsawPut(m); Q.pad = 0; } else { this.jigsawSay(4); Q.sad = 1; this.say('miss', .4); } }
    }
  },
  jigsawWord() { const Q = this.jigsaw_, w = T.jigsawWords; if (Q.phase === 'son') return w[Q.stage >= Q.L.rounds - 1 ? 9 : 6]; if (Q.phase === 'bak') return w[7]; if (Q.no < 2.4 || Q.note === 5 && Q.tip) return w[Q.note]; if (this.chosen && !this.grips?.has(this.chosen)) return w[2]; if (Q.idle > 18) return w[8]; return w[this.touch ? 1 : 0]; },

  // ---- çizim
  jigsawDraw(x) {
    const Q = this.jigsaw_; if (!Q || this.over) return; const { W } = this, P = this.jigsawPlace(), S = this.jigsawScene(P), t = this.clock, held = this.jigsawHeld(), up = held && this.grips?.has(held), im = plate(Q.pic); x.save(); x.lineCap = x.lineJoin = 'round';
    if (S) { const now = performance.now(), art = S.render({ Q, P, im, held, up, lift: up ? this.jigsawLift(P) : 0, t, dt: Math.min(.1, (now - (this.jigsawLast || now)) / 1000) }); this.jigsawLast = now; x.globalAlpha = P.cam ? .86 : 1; x.drawImage(art, 0, 0, W, this.H); x.globalAlpha = 1; } else this.jigsawFlat(x, Q, P, im, held, up);
    if (Q.pad !== null && Q.phase === 'oyna') { const m = this.chosen, p = m ? this.jigsawCell(Q.pad, P, S) : P.slot(this.jigsawHand()[Q.pad]?.slot ?? 0), s = m ? P.C * .5 : P.tray.g * .46; for (const [c, k] of [[INK, .16], ['#5de8ff', .09]]) { x.strokeStyle = c; x.lineWidth = s * k; x.beginPath(); x.roundRect(p.x - s, p.y - s, s * 2, s * 2, s * .25); x.stroke(); } }
    if (Q.phase === 'oyna') for (const k of P.keys) { const call = Q.idle > 18, r = k.r * (call ? 1 + .06 * Math.sin(t * 6) : 1), on = Q.over === k.k || k.k === 'bak' && Q.peek > 0; x.beginPath(); x.arc(k.x, k.y, r, 0, TAU); x.fillStyle = on ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .1; x.stroke(); if (k.k === 'ipucu') this.pourIcon(x, 'ipucu', k.x, k.y, r * .52); else drawEye(x, k.x, k.y, r * .60); if (P.cam && Q.over === k.k && Q.dwell > .04) this.hogsArc(x, k, k.r * 1.25, Q.dwell, k.r * 2); }
    const L = P.steps, n = Q.L.rounds; for (let i = 0; i < n; i++) { x.beginPath(); x.arc(L.x + (i - (n - 1) / 2) * L.r * 3.4, L.y, L.r * (i === Q.stage ? 1.35 : 1), 0, TAU); x.fillStyle = i < Q.stage || Q.phase === 'son' && i === Q.stage ? '#5dff8a' : i === Q.stage ? '#ffd23a' : '#ffffff90'; x.fill(); x.strokeStyle = INK; x.lineWidth = L.r * .45; x.stroke(); }
    boardText(x, this.jigsawWord(), P.text, Q.phase === 'son' || Q.note === 5 && Q.tip ? '#ffe14d' : '#fff'); x.restore();
  },
  jigsawFlat(x, Q, P, im, held, up) {
    const { W, H } = this, B = P.board, { a, b, ghost } = Q.L, s = P.C, small = this.jigsawSmall(P); if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a7f9a'); g.addColorStop(1, '#2f7a55'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    x.fillStyle = '#6d4325'; x.beginPath(); x.roundRect(B.x - s * .1, B.y - s * .1, B.w + s * .2, B.h + s * .2, s * .1); x.roundRect(P.tray.x - P.tray.w / 2, P.tray.y - P.tray.h / 2, P.tray.w, P.tray.h, s * .1); x.fill(); x.fillStyle = '#e9d9b8'; x.fillRect(B.x, B.y, B.w, B.h); if (im) { const q = crop(im.naturalWidth || im.width, im.naturalHeight || im.height, a, b); x.save(); x.globalAlpha *= Q.phase === 'bak' ? 1 : Q.peek > 0 ? .9 : ghost; x.drawImage(im, q.x, q.y, q.k * a, q.k * b, B.x, B.y, B.w, B.h); x.restore(); }
    if (Q.phase === 'bak') return; if (Q.tip && !Q.tip.m.done) { const p = this.jigsawCell(Q.tip.m.i, P, null); trace(x, outline(Q.G, a, Q.tip.m.i), p.x, p.y, s); x.fillStyle = '#ffe14da0'; x.fill(); }
    for (const m of Q.all) if (m.done) { const p = this.jigsawCell(m.i, P, null); drawJig(x, im, Q.G, a, b, m.i, p.x, p.y, s); } for (const m of this.jigsawHand()) if (m !== held) drawJig(x, im, Q.G, a, b, m.i, m.x, m.y, small, Q.tip?.m === m ? '#ffe14d' : null); if (held) drawJig(x, im, Q.G, a, b, held.i, held.x, held.y - (up ? this.jigsawLift(P) : 0), up ? s : small * 1.1, '#5dff8a');
  },
  // Tepsideki parça boyu: çıkıntılarıyla birlikte yerine sığar, tahtadakinden büyük olmaz.
  jigsawSmall(P) { return Math.min(P.C, P.tray.g / SPAN); },
});
export function drawEye(x, X, Y, r) { x.save(); x.translate(X, Y); x.beginPath(); x.moveTo(-r, 0); x.quadraticCurveTo(0, -r * 1.15, r, 0); x.quadraticCurveTo(0, r * 1.15, -r, 0); x.closePath(); x.fillStyle = '#fff'; x.fill(); for (const [c, k] of [['#19b5b5', .42], [INK, .22]]) { x.fillStyle = c; x.beginPath(); x.arc(0, 0, r * k, 0, TAU); x.fill(); } x.fillStyle = '#fff'; x.beginPath(); x.arc(r * .13, -r * .13, r * .09, 0, TAU); x.fill(); x.restore(); }
