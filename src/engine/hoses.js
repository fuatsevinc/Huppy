// Hortum Bahçesi: aynı renkteki musluk ile çiçek, karelerden geçen bir hortumla bağlanır. Hortumlar kesişmez; bağlanan çiçek açar.
// Kolay ve Klasik: bütün çiftler bağlanınca bahçe biter. Usta: hortumlar her kareden de geçmelidir. Süre ve can yoktur.
// Kurallar kare numaralarıyla çalışır (satır * n + sütun). Üç boyutlu bahçe hoses3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES } from './games.js';
import { boardText } from './checkers.js';
import { INKS, mark } from './pour.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .5, AGAIN = 1.2, RATIO = .87;   // RATIO: yatık görünen bahçenin boyu / eni
export const BEDS = { kolay: { sets: [[4, 3], [4, 3], [5, 4], [5, 4]] }, klasik: { sets: [[5, 4], [6, 5], [6, 5], [7, 6], [7, 6]] }, usta: { sets: [[5, 4], [6, 5], [7, 6], [7, 6], [8, 7]], fill: true } };
export const PAIR = 10, BONUS = 30, most = id => BEDS[id].sets.reduce((s, [, k]) => s + k * PAIR + BONUS, 0);
GAMES.push({ id: 'hoses', icon: 'hortum', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba'], front: true, load: root => import('./hoses3d.js').then(m => m.open(root)), modes: Object.keys(BEDS).map(id => ({ id, ...(id === 'usta' ? { how: 'hosesFill' } : {}), stars: [.5, .75, .95].map(k => Math.round(most(id) * k / 10) * 10) })) });
SPRITES.push('hortum');

// ---- kurallar
export const beside = (n, i) => { const c = i % n, r = i / n | 0, o = []; if (r) o.push(i - n); if (c < n - 1) o.push(i + 1); if (r < n - 1) o.push(i + n); if (c) o.push(i - 1); return o; };
// Her kareden bir kez geçen yol: yılan gibi başlar, uçlarından rastgele örülür. Sonra renk sayısı kadar parçaya bölünür; böylece çözümü kesin vardır ve boş kare kalmaz.
export function plant(n, k, rnd = Math.random) {
  for (;;) {
    let p = Array.from({ length: n * n }, (_, i) => { const r = i / n | 0; return r * n + (r % 2 ? n - 1 - i % n : i % n); });
    for (let i = 0; i < n * n * 12; i++) { if (rnd() < .5) p.reverse(); const near = beside(n, p[0]).filter(q => q !== p[1]), at = p.indexOf(near[rnd() * near.length | 0]); p = [...p.slice(0, at).reverse(), ...p.slice(at)]; }
    const len = Array(k).fill(3); for (let left = n * n - 3 * k; left > 0; left--) len[rnd() * k | 0]++; let at = 0; const sol = len.map(l => p.slice(at, at += l));
    // Yan yana duran çiftler sıkıcıdır; en çok biri öyle olabilir.
    if (sol.filter(q => beside(n, q[0]).includes(q.at(-1))).length <= 1) return sol.sort(() => rnd() - .5).map(q => rnd() < .5 ? q : q.reverse());
  }
}
export const linked = (path, [a, b]) => path.length > 1 && (path[0] === a && path.at(-1) === b || path[0] === b && path.at(-1) === a);
export const same = (p, q) => p.length === q.length && (p.every((v, i) => v === q[i]) || p.every((v, i) => v === q[q.length - 1 - i]));
export const covered = paths => new Set(paths.flat()).size;
// c renginin hortumu bir kare uzar, geri döner ya da olmaz. Kesilen hortumun rengi döner (yoksa -1), olmazsa null.
export function extend(n, ends, paths, c, to) {
  const p = paths[c], own = p.indexOf(to); if (own >= 0) { if (own === p.length - 1) return null; p.length = own + 1; return -1; }
  if (!beside(n, p.at(-1)).includes(to) || linked(p, ends[c])) return null; if (ends.some((e, i) => i !== c && e.includes(to))) return null;
  let cut = -1; paths.forEach((q, i) => { const k = i === c ? -1 : q.indexOf(to); if (k > 0) { q.length = k; if (k === 1) q.length = 0; cut = i; } }); p.push(to); return cut;
}

// ---- kart, kapak ve düz çizim için musluk ve çiçek
export function drawTap(x, X, Y, s, c) { x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = s * .07; const f = (col, go) => { x.beginPath(); go(); x.fillStyle = col; x.fill(); x.stroke(); }; f('#d9a441', () => x.roundRect(X - s * .10, Y - s * .16, s * .20, s * .50, s * .05)); f('#ecc063', () => x.roundRect(X - s * .10, Y - s * .12, s * .42, s * .18, s * .08)); f('#ecc063', () => x.roundRect(X + s * .18, Y - s * .04, s * .15, s * .24, s * .04)); f(c, () => x.roundRect(X - s * .30, Y - s * .36, s * .60, s * .17, s * .085)); }
export function drawBloom(x, X, Y, s, c, open = 1) { x.strokeStyle = INK; x.lineWidth = s * .055; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, d = s * (.10 + .17 * open); x.beginPath(); x.ellipse(X + Math.cos(a) * d, Y + Math.sin(a) * d, s * (.12 + .06 * open), s * (.09 + .05 * open), a, 0, TAU); x.fillStyle = c; x.fill(); x.stroke(); } x.beginPath(); x.arc(X, Y, s * .14, 0, TAU); x.fillStyle = '#fff3b0'; x.fill(); x.stroke(); }
export function drawHose(x, pts, s, c) { if (pts.length < 2) return; x.lineCap = x.lineJoin = 'round'; for (const [col, w, d] of [[INK, .36, 0], [c, .26, 0], ['#ffffff70', .06, -.06]]) { x.strokeStyle = col; x.lineWidth = s * w; x.beginPath(); pts.forEach((p, i) => { const a = pts[i - 1], b = pts[i + 1]; if (a && b) x.arcTo(p.x, p.y + s * d, b.x, b.y + s * d, s * .3); else x.lineTo(p.x, p.y + s * d); }); x.stroke(); } }

Object.assign(Game.prototype, {
  hosesBed() { return BEDS[this.mode?.id] || BEDS.klasik; },
  hosesDeal(sol) {
    const o = this.hoses_, stage = (o?.stage ?? -1) + 1, [n, k] = this.hosesBed().sets[stage]; sol ||= plant(n, k);
    this.hoses_ = { stage, n, sol, ends: sol.map(p => [p[0], p.at(-1)]), paths: sol.map(() => []), open: sol.map(() => 0), paid: new Set(), hold: -1, over: null, dwell: 0, just: null, away: 0, phase: 'oyna', t: 0, no: 9, word: 0, joy: 0, idle: 0, helps: 0, call: -1, press: null, pad: null };
  },
  hosesPlace() {
    const { U, W, H } = this, cam = !this.touch, wide = W > H, slim = H > W * 1.4, n = this.hoses_?.n || 5;
    // Kamerada alt ortadaki kayıt düğmesi bahçenin altında kalır.
    const top = U * (slim ? cam ? .70 : .80 : .46), end = H - U * (cam ? .31 : .15);
    const w = wide ? Math.min(W * .52, H * (cam ? .80 : .84) / RATIO) : Math.min(W * .90, (end - top) / RATIO), h = w * RATIO, x = wide ? W * .43 - w / 2 : W / 2 - w / 2, y = wide ? H * (cam ? .10 : .115) : top + Math.max(0, end - top - h) * (slim && !cam ? .25 : .45);
    const bx = wide ? W * .86 : W / 2, by = wide ? H * .50 : U * (slim ? .50 : .275), br = wide ? Math.min(H * .068, W * .038) : U * .066, gap = br * 2.8, keys = ['sil', 'ipucu'].map((k, j) => ({ k, x: bx + (j - .5) * gap, y: by, r: br }));
    return { board: { x, y, w, h, n }, s: w / n, keys, wide, slim, steps: { x: bx, y: wide ? H * .375 : by - br * 1.75, r: wide ? H * .013 : U * .013 }, text: wide ? { x: bx, y: H * .70, z: H * .046, w: W * .25, lines: 4 } : { x: W / 2, y: by + br * 1.75, z: U * .047, w: W * .94, lines: 1 } };
  },
  hosesScene(P) { const S = this.view?.scene; if (!S?.seat) return null; S.seat(P.board, this.W, this.H, !this.touch, P.wide); return S; },
  hosesCell(i, P = this.hosesPlace(), y = 0) { const { x, y: Y, w, h, n } = P.board, S = this.hosesScene(P); return S ? S.see(i, n, y) : { x: x + (i % n + .5) * w / n, y: Y + ((i / n | 0) + .5) * h / n }; },
  // Dokunulan yer: kare numarası, 'k' + düğme ya da null.
  hosesAt(p, P = this.hosesPlace()) {
    for (const k of P.keys) if (Math.hypot(p.x - k.x, p.y - k.y) < k.r * 1.3) return 'k' + k.k; const { x, y, w, h, n } = P.board, S = this.hosesScene(P), q = S ? S.aim(p) : { u: (p.x - x) / w, v: (p.y - y) / h }, c = Math.floor(q.u * n), r = Math.floor(q.v * n); if (q.u < -.4 / n || q.v < -.4 / n || q.u > 1 + .4 / n || q.v > 1 + .4 / n) return null; const cl = v => Math.min(n - 1, Math.max(0, v)); return cl(r) * n + cl(c);
  },
  hosesSpots() { const Q = this.hoses_; if (!Q || Q.phase !== 'oyna') return []; const P = this.hosesPlace(); return [...Q.ends.flat().map(i => ({ ...this.hosesCell(i, P), r: P.s * .45, i })), ...P.keys]; },
  // Karedeki renk: önce uçlar, sonra döşenmiş hortum.
  hosesOn(i) { const Q = this.hoses_, e = Q.ends.findIndex(e => e.includes(i)); return e >= 0 ? e : Q.paths.findIndex(p => p.includes(i)); },

  hoses(dt, hands) {
    this.stars = this.mode?.stars; if (!this.hoses_) this.hosesDeal(); const Q = this.hoses_, P = this.hosesPlace(); Q.t += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); Q.ends.forEach((e, c) => { const on = linked(Q.paths[c], e) ? 1 : 0; Q.open[c] += Math.sign(on - Q.open[c]) * Math.min(Math.abs(on - Q.open[c]), dt * (on ? 1.6 : 3)); });
    if (Q.phase === 'son') { if (Q.t > .5 && !Q.cheer) { Q.cheer = true; this.confetti(); } if (Q.t > (Q.last ? 3 : 2.4) && !this.over && !(this.ending > 0)) { if (Q.last) this.finish(); else this.hosesDeal(); } return; }
    Q.idle += dt; Q.call = this.mode?.id === 'kolay' && Q.idle > 6 ? Q.paths.findIndex((p, c) => !linked(p, Q.ends[c])) : -1; this.hosesKeys(Q);
    const h = hands.find(h => !h.lost), at = h ? this.hosesAt(h.l[8], P) : null;
    // Kamerasız: parmak basılıyken sürüklenir, kalkınca bırakılır.
    if (this.touch) {
      if (h) { if (!Q.press) { Q.press = { at }; Q.pad = null; if (typeof at === 'number') this.hosesGrab(at); } else if (Q.hold >= 0 && typeof at === 'number') this.hosesDrag(at); Q.press.now = at; Q.over = at; } else if (Q.press) { const { at: a, now } = Q.press; Q.press = null; Q.over = null; Q.hold = -1; if (typeof a === 'string' && a === now) this.hosesKey(a.slice(1)); } return;
    }
    // Kamerada parmak bir ucun üstünde durunca hortum tutulur, sonra parmağı izler. Bahçeden çıkınca bırakılır.
    if (Q.hold >= 0) { if (typeof at === 'number') { Q.away = 0; this.hosesDrag(at); if (Q.hold < 0) Q.just = Q.over = at; } else if ((Q.away += dt) > .7) { Q.hold = -1; Q.away = 0; this.say('tick', .7); } return; }
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; if (at !== Q.just) Q.just = null; } const c = typeof at === 'number' ? this.hosesOn(at) : -1; if (at === null || typeof at === 'number' && c < 0) { Q.dwell = 0; return; }
    Q.dwell += dt / (at === Q.just || typeof at === 'string' || linked(Q.paths[c], Q.ends[c]) ? AGAIN : HOLD); if (Q.dwell >= 1) { Q.dwell = 0; Q.just = at; if (typeof at === 'string') this.hosesKey(at.slice(1)); else this.hosesGrab(at); }
  },
  // Klavye: oklar kareyi gezer, boşluk hortumu tutar ve bırakır. Tutarken oklar hortumu döşer.
  hosesKeys(Q) {
    const K = this.hosesPad; if (!K) return; this.hosesPad = null; const n = Q.n; Q.pad ??= Q.ends[0][0]; if (K.go) { if (Q.hold >= 0) { Q.hold = -1; this.say('tick', .7); } else this.hosesGrab(Q.pad); return; }
    const c = Q.pad % n + K.move[0], r = (Q.pad / n | 0) + K.move[1]; if (c < 0 || r < 0 || c >= n || r >= n) return; const to = r * n + c; if (Q.hold >= 0) { const c0 = Q.hold; this.hosesDrag(to); Q.pad = Q.paths[c0].at(-1) ?? Q.pad; } else { Q.pad = to; this.say('tick', 1.1); } Q.idle = 0;
  },
  hosesSay(i) { const Q = this.hoses_; Q.word = i; Q.no = 0; },
  hosesGrab(i) {
    const Q = this.hoses_, n = Q.n; let c = this.hosesOn(i); Q.idle = 0; if (c < 0) { i = beside(n, i).find(j => Q.ends.some(e => e.includes(j)) || Q.paths.some(p => p.at(-1) === j)) ?? -1; if (i < 0) return; c = this.hosesOn(i); }
    const p = Q.paths[c], k = p.indexOf(i); if (Q.ends[c].includes(i)) { if (!(k === p.length - 1 && k > 0 && !linked(p, Q.ends[c]))) Q.paths[c] = [i]; } else p.length = k + 1; Q.hold = c; this.say('pop', 1.1);
  },
  hosesDrag(to) {
    const Q = this.hoses_, n = Q.n, c = Q.hold; for (let g = 0; g < n * 3 && Q.hold === c; g++) {
      const p = Q.paths[c], at = p.at(-1); if (at === to) return; let next = [to]; if (!p.includes(to)) { const dx = to % n - at % n, dy = (to / n | 0) - (at / n | 0), a = at + Math.sign(dx), b = at + Math.sign(dy) * n; next = Math.abs(dx) >= Math.abs(dy) ? [a, dy ? b : -1] : [b, dx ? a : -1]; }
      let cut = null; for (const q of next) if (q >= 0 && q !== at && (cut = extend(n, Q.ends, Q.paths, c, q)) !== null) break; if (cut === null) return; Q.idle = 0; this.say('tick', .8 + Q.paths[c].length * .04); if (cut >= 0) { this.hosesSay(4); this.say('whoosh', 1.4); } if (linked(Q.paths[c], Q.ends[c])) { Q.hold = -1; this.hosesDone(c); }
    }
  },
  hosesDone(c) {
    const Q = this.hoses_, p = this.hosesCell(Q.paths[c].at(-1)); if (!Q.paid.has(c)) { Q.paid.add(c); this.gain(PAIR, p.x, p.y); this.bestSeries = Math.max(this.bestSeries, ++this.series); } this.burst(p.x, p.y, INKS[c], 20); this.say('splash', 1.2); Q.joy = 1.2; this.hosesSay(3); this.hosesCheck();
  },
  hosesCheck() {
    const Q = this.hoses_, B = this.hosesBed(); if (!Q.paths.every((p, c) => linked(p, Q.ends[c]))) return; if (B.fill && covered(Q.paths) < Q.n * Q.n) { this.hosesSay(5); return; }
    Q.last = Q.stage >= B.sets.length - 1; Q.phase = 'son'; Q.t = 0; Q.joy = 9; Q.hold = -1; this.gain(Math.max(10, BONUS - Q.helps * 10), this.W / 2, this.H * .45); this.hosesSay(Q.last ? 8 : 7); this.say('level');
  },
  hosesKey(k) {
    const Q = this.hoses_; Q.hold = -1; Q.idle = 0; if (k === 'sil') { if (!Q.paths.some(p => p.length)) { this.say('miss', .4); return; } Q.paths = Q.ends.map(() => []); this.say('whoosh', .9); return; }
    // İpucu: çözümden bir hortum döşenir, yolunu kesenler kısalır.
    let c = Q.paths.findIndex((p, i) => !linked(p, Q.ends[i])); if (c < 0 || same(Q.paths[c], Q.sol[c])) c = Q.paths.findIndex((p, i) => !same(p, Q.sol[i])); if (c < 0) return; Q.helps++; for (const q of Q.sol[c]) Q.paths.forEach((p, i) => { const j = i === c ? -1 : p.indexOf(q); if (j >= 0) p.length = j < 2 ? 0 : j; }); Q.paths[c] = [...Q.sol[c]]; this.hosesDone(c); if (Q.phase === 'oyna') this.hosesSay(6);
  },
  hosesWord() { const Q = this.hoses_, w = T.hosesWords; if (Q.phase === 'son') return w[Q.last ? 8 : 7]; if (Q.no < 2) return w[Q.word]; if (this.hosesBed().fill && Q.paths.every((p, c) => linked(p, Q.ends[c]))) return w[5]; return Q.hold >= 0 ? w[2] : w[this.touch ? 1 : 0]; },

  // ---- çizim
  hosesDraw(x, dt = .016) {
    const Q = this.hoses_; if (!Q || this.over) return; const { W, H } = this, P = this.hosesPlace(), { s } = P, t = this.clock, cam = !this.touch, S = this.hosesScene(P); x.save(); x.lineCap = x.lineJoin = 'round';
    if (S) { const art = S.render({ Q, t, dt }); x.globalAlpha = cam ? .88 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.hosesFlat(x, Q, P, cam);
    // Her rengin bir işareti var: renkleri ayırt etmekte zorlanan da oynayabilsin.
    Q.ends.forEach((e, c) => e.forEach((i, k) => { const p = this.hosesCell(i, P), r = s * .125, X = p.x + s * .30, Y = p.y + s * .24, call = Q.call === c || Q.hold === c && Q.paths[c][0] !== i; if (call) { const g = 1 + .1 * Math.sin(t * 6); x.beginPath(); x.ellipse(p.x, p.y, s * .46 * g, s * .40 * g, 0, 0, TAU); for (const [col, w] of [[INK, .09], ['#ffe14d', .05]]) { x.strokeStyle = col; x.lineWidth = s * w; x.stroke(); } } x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = s * .02; x.stroke(); mark(x, c, X, Y, r * .62); x.fillStyle = INKS[c]; x.fill(); }));
    if (Q.pad !== null && !Q.press && this.touch) { const p = this.hosesCell(Q.pad, P); for (const [col, w] of [[INK, .08], ['#fff', .045]]) { x.strokeStyle = col; x.lineWidth = s * w; x.beginPath(); x.roundRect(p.x - s * .46, p.y - s * .42, s * .92, s * .84, s * .12); x.stroke(); } }
    if (cam && Q.over !== null && Q.dwell > .04) { const a = typeof Q.over === 'string' ? P.keys.find(k => 'k' + k.k === Q.over) : this.hosesCell(Q.over, P), r = typeof Q.over === 'string' ? a.r * 1.25 : s * .46; for (const [c, w] of [[INK, .15], ['#fff', .09]]) { x.strokeStyle = c; x.lineWidth = s * w; x.beginPath(); x.arc(a.x, a.y, r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, Q.dwell)); x.stroke(); } }
    const L = P.steps, V = this.hosesBed(); V.sets.forEach((_, i) => { x.beginPath(); x.arc(L.x + (i - (V.sets.length - 1) / 2) * L.r * 3.4, L.y, L.r * (i === Q.stage ? 1.35 : 1), 0, TAU); x.fillStyle = i < Q.stage || Q.phase === 'son' && i === Q.stage ? '#5dff8a' : i === Q.stage ? '#ffd23a' : '#ffffff70'; x.fill(); x.strokeStyle = INK; x.lineWidth = L.r * .45; x.stroke(); });
    for (const k of P.keys) { const on = k.k === 'ipucu' || Q.paths.some(p => p.length); x.globalAlpha = on ? 1 : .55; x.beginPath(); x.arc(k.x, k.y, k.r, 0, TAU); x.fillStyle = Q.over === 'k' + k.k ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = k.r * .1; x.stroke(); if (k.k === 'ipucu') this.pourIcon(x, 'ipucu', k.x, k.y, k.r * .52); else { const r = k.r * .46; x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = r * .30; x.beginPath(); x.arc(k.x, k.y, r, -TAU * .10, TAU * .72); x.stroke(); x.beginPath(); x.moveTo(k.x + r * .62, k.y - r * 1.35); x.lineTo(k.x + r * 1.30, k.y - r * .22); x.lineTo(k.x + r * .12, k.y - r * .30); x.closePath(); x.fill(); } x.globalAlpha = 1; }
    boardText(x, this.hosesWord(), P.text, Q.no < 2 && [3, 7, 8].includes(Q.word) ? '#ffe14d' : '#fff'); x.restore();
  },
  // Sahne açılamazsa düz çizim.
  hosesFlat(x, Q, P, cam) {
    const { W, H } = this, { board: B, s } = P, n = Q.n; if (!cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7cc8f2'); g.addColorStop(1, '#5aa04a'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    x.fillStyle = '#7a4a26'; x.beginPath(); x.roundRect(B.x - s * .16, B.y - s * .16, B.w + s * .32, B.h + s * .32, s * .16); x.fill(); for (let i = 0; i < n * n; i++) { x.fillStyle = (i % n + (i / n | 0)) % 2 ? '#8fce5a' : '#7dbf4b'; x.fillRect(B.x + i % n * B.w / n, B.y + (i / n | 0) * B.h / n, B.w / n + .5, B.h / n + .5); }
    Q.paths.forEach((p, c) => drawHose(x, p.map(i => this.hosesCell(i, P)), s, INKS[c])); Q.ends.forEach(([a, b], c) => { const p = this.hosesCell(a, P), q = this.hosesCell(b, P); drawTap(x, p.x, p.y, s * .9, INKS[c]); drawBloom(x, q.x, q.y, s * (.8 + .2 * Q.open[c]), INKS[c], .3 + .7 * Q.open[c]); });
  },
});
