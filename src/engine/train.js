// Örüntü treni: vagonlardaki dizi bir kuralla sürer, eksik parça boş vagona konunca tren yola çıkar.
// Parçalar carry.js ile taşınır. Kamerada doğru vagonun üstüne getirmek yeter; dokunarak sürüklenir, tek boş vagon varsa parçaya bir kez dokunmak da olur.
import './carry.js';
import { GAMES, Game, SPRITES } from './games.js';
import './shapes.js';
import './seek.js';
import './rooms.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), int = (a, b) => a + (Math.random() * (b - a + 1) | 0), pickOne = a => a[Math.random() * a.length | 0], mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ART = ['robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam'], STARS = [10, 17, 22], COLORS = ['#ff3d5a', '#2f86ff', '#ffc21f', '#22b455', '#9a4bf2'], NOTES = [0, 4, 7, 12, 9, 2, 5, 14];
GAMES.push({ id: 'train', icon: 'tren', art: ART, front: true, modes: [...['renk', 'sekil', 'ikisi', 'sayi'].map(id => ({ id, stars: STARS })), { id: 'kur', stars: [5, 8, 11] }] });
SPRITES.push('tren');

// kur: çocuk ilk vagonları dilediği gibi doldurur, sonra kendi sırasını sürdürür. BUILD: her trende sıranın boyu.
export const ROUNDS = 8, BUILD = [2, 2, 3, 3], WAGONS = 6, CARGO = ['top', 'kare', 'üçgen', 'yıldız', 'kalp'];
const RULES = { renk: ['AB', 'AB', 'AAB', 'ABB', 'ABC'], sekil: ['AB', 'ABC', 'AAB', 'ABB', 'AABB'] }, letters = s => [...s].map(c => 'ABC'.indexOf(c));
// Sayılarda renk süstür, yalnızca sayı sayılır.
export const same = (a, b) => a.v === undefined ? a.c === b.c && a.s === b.s : a.v === b.v;
// Bir özellik için vagon i'nin eşi: dizide bir tur ötede duran, dolu bir vagon. Eşi olmayan yer boş bırakılmaz.
const partner = (i, p, holes) => [i - p, i + p, i - 2 * p, i + 2 * p].find(j => j >= 0 && j < WAGONS && !holes.includes(j));
// cells: vagonların doğru yükleri { c renk, s şekil, v sayı }. holes: boş vagonlar. options: tepsidekiler. periods: dizinin tur uzunlukları.
export function newTrain(mode, k = 0) {
  if (mode === 'kur') { const cs = mixed(COLORS.keys()); return { cells: Array(WAGONS).fill(null), holes: [0, 1, 2, 3, 4, 5], options: mixed(CARGO.keys()).slice(0, 4).map((s, i) => ({ c: cs[i], s })), periods: [BUILD[k]], free: BUILD[k] }; }
  const early = k < 2, two = k >= 5 && mode !== 'sayi' && mode !== 'ikisi';
  for (;;) {
    let cells, periods = [], wrong;
    if (mode === 'sayi') {
      const step = early ? 1 : pickOne([1, 2, 2, 5, 10, -1, -2]), double = k > 5 && Math.random() < .5, a = double ? int(1, 3) : step < 0 ? int(-step * 6, 20) : int(1, step > 2 ? 4 : 9) * (step > 2 ? step : 1), vs = Array.from({ length: WAGONS }, (_, i) => double ? a * 2 ** i : a + i * step), hole = early ? WAGONS - 1 : int(k < 4 ? 3 : 1, WAGONS - 1), v = vs[hole], near = [v + 1, v - 1, v + step, v - step, v + 2, v + 10, v - 10].filter(n => n > 0 && !vs.includes(n));
      wrong = [...new Set([...near, ...vs.filter(n => n !== v)])].filter(n => n !== v); return { cells: vs.map((v, i) => ({ c: i % COLORS.length, s: 1, v })), holes: [hole], options: mixed([v, ...wrong.slice(0, 3)]).map(v => ({ c: 4, s: 1, v })), periods };
    }
    const cs = mixed(COLORS.keys()), ss = mixed(CARGO.keys());
    if (mode === 'ikisi') { const p = pickOne([[2, 3], [3, 2], [2, 2], [3, 3]]); periods = early ? [2, 2] : p; cells = Array.from({ length: WAGONS }, (_, i) => ({ c: cs[i % periods[0]], s: ss[i % periods[1]] })); }
    else { const rule = letters(RULES[mode][Math.min(4, early ? k : int(1, k < 4 ? 3 : 4))]); periods = [rule.length]; cells = Array.from({ length: WAGONS }, (_, i) => { const n = rule[i % rule.length]; return mode === 'renk' ? { c: cs[n], s: 0 } : { c: cs[n], s: ss[n] }; }); }
    const holes = early ? [WAGONS - 1] : two ? mixed([...cells.keys()]).slice(0, 2).sort() : [int(1, WAGONS - 1)]; if (holes.some(h => periods.some(p => partner(h, p, holes) === undefined))) continue;
    const need = holes.map(h => cells[h]), used = cells.filter((c, i) => cells.findIndex(d => same(c, d)) === i), size = early && mode !== 'ikisi' ? 2 : two || mode === 'ikisi' ? 4 : 3;
    // Yanlış seçenekler önce trendekilerden, sonra benzerlerinden gelir.
    const extra = mode === 'ikisi' ? [{ c: need[0].c, s: ss[(ss.indexOf(need[0].s) + 1) % 2] }, { c: cs[(cs.indexOf(need[0].c) + 1) % 2], s: need[0].s }] : [], more = cs.map((c, i) => ({ c, s: mode === 'renk' ? 0 : ss[i] })), options = [...need]; for (const o of [...extra, ...mixed(used), ...more]) if (options.length < size && !options.some(q => same(q, o))) options.push({ ...o });
    return { cells, holes, options: mixed(options), periods };
  }
}

Object.assign(Game.prototype, {
  trainPlace() {
    const { U, W, H } = this, long = H > W * 1.5, tall = H > W, m = this.train_?.options.length || 4, cols = long ? WAGONS / 2 : WAGONS, c = Math.min(W * .95 / (cols + 1.4), H * .235), left = (W - c * (cols + 1.4)) / 2, row = c * 1.5;
    // Yan ekranda kamerayla oynarken tepsi üstte, tren alttadır: bileği görüntüden çıkmayan el alttaki tepsiye inemez. Telefonda sağ üst köşe düğmelerin ve sürüm adınındır, sağ alt köşe kayıt düğmesinin.
    if (!tall) {
      const px = W / (globalThis.innerWidth || W), phone = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500, gap = Math.min(U * .27, W * .15), chips = { x: phone ? (70 * px + W - 304 * px) / 2 : W * .44, y: H * .065 }, t = { r: U * .086, gap };
      if (!this.touch) return { c, cols, row, left, rail: H * .72, tray: { ...t, x: phone ? (W - 200 * px) / 2 : W / 2, y: H * .3 }, chips, bot: { x: W * .085, y: H * .885, s: H * .19 }, hint: phone ? { x: W - 60 * px, y: 116 * px + U * .05, r: U * .05 } : { x: W * .915, y: H * .3, r: U * .055 } };
      return { c, cols, row, left, rail: H * (phone ? .63 : .55), tray: { ...t, x: W / 2, y: H * (phone ? .84 : .765) }, chips, bot: { x: W * .085, y: H * (phone ? .86 : .81), s: gap }, hint: phone ? { x: W - 76 * px - U * .055, y: H * .84, r: U * .055 } : { x: W * .915, y: H * .755, r: U * .055 } };
    }
    const low = H - U * (long ? .14 : .11), rail = long ? U * .5 + c * 1.3 : H * .56, r = Math.min(U * .105, W * .38 / m); return { c, cols, row, left, rail, tray: { x: W / 2, y: long ? (rail + row + c * .3 + low - U * .13) / 2 : H * .735, r, gap: Math.min(U * .27, W * .88 / m) }, chips: { x: W * .42, y: U * (long ? .44 : .37) }, bot: { x: W * .13, y: low, s: U * (long ? .24 : .17) }, hint: { x: W * .32, y: low, r: U * .06 } };
  },
  // Uzun dik ekranda dizi, yazı gibi iki satıra bölünür; vagonlar böylece iki kat büyür.
  trainCell(i) { const P = this.trainPlace(), rail = P.rail + (i / P.cols | 0) * P.row; return { x: P.left + P.c * (1.4 + i % P.cols + .5) + (this.train_?.off || 0) * this.W, y: rail - P.c * .66, rail, r: P.c * .36 }; },
  // Şu an yük bekleyen vagonlar. Kendi trenini kurarken sırayla dolar.
  trainOpen() { const S = this.train_, open = S.holes.filter(i => !S.full.includes(i)); return S.free ? open.slice(0, 1) : open; },
  trainRounds() { return this.mode.id === 'kur' ? BUILD.length : ROUNDS; },
  // Çocuk kendi sırasını seçerken ipucu olmaz.
  trainAsk() { const S = this.train_; return !S.won && !(S.full.length < (S.free || 0)); },
  trainSpots() { const S = this.train_; return S ? [...S.things, ...this.trainOpen().map(i => this.trainCell(i)), ...this.trainAsk() ? [this.trainPlace().hint] : []] : []; },
  trainDeal(k) {
    const old = this.train_; let q; do q = newTrain(this.mode.id, k); while (old && !q.free && old.cells.every((c, i) => same(c, q.cells[i]))); this.grips?.clear(); this.chosen = null;
    this.train_ = { ...q, k, full: [], off: 1.1, t: 0, idle: 0, wrong: 0, hints: 0, glow: null, why: null, no: 9, won: 0, hop: -1, over: 0, spin: old ? old.spin : 0, things: [] }; const P = this.trainPlace(); this.train_.things = q.options.map((o, i) => ({ ...o, i, r: P.tray.r, x: this.W / 2, y: this.H * 1.2, on: 0 })); this.trainHome();
  },
  trainHome() { const S = this.train_, { tray: T } = this.trainPlace(), n = S.options.length; for (const t of S.things) { t.r = T.r; t.hx = T.x + (t.i - (n - 1) / 2) * T.gap; t.hy = T.y; } },
  trainTry(t, i) {
    const S = this.train_; this.grips.delete(t); if (this.chosen === t) this.chosen = null; t.on = 0; S.idle = 0; S.glow = null; const at = this.trainCell(i);
    if (S.full.length < S.free) { S.cells[i] = { c: t.c, s: t.s }; if (i === S.free - 1) for (let k = S.free; k < WAGONS; k++) S.cells[k] = S.cells[k % S.free]; }
    // Yanlışta dizinin nedeni görünür: eş vagonlar zıplar, sayıların arasında adım yazar. İkinci yanlışta doğru parça da parlar.
    if (!same(t, S.cells[i])) { S.wrong++; S.no = 0; S.bad = i; S.why = { mates: this.trainMates(i), age: 0 }; this.series = 0; this.chime(-12, .35); if (S.wrong > 1) this.trainHint(); return; }
    S.full.push(i); S.why = null; this.burst(at.x, at.y, COLORS[t.c], 14);
    // Kendi trenini kurarken parça bitmez, tepsiye yenisi gelir. Sıra iki kez kurulunca kalan vagonları tren doldurur.
    if (S.free) { this.chime(NOTES[t.s]); t.x = t.hx; t.y = this.H * 1.15; if (S.full.length >= S.free * 2) S.full = [...S.holes]; } else { this.chime(12); S.things = S.things.filter(o => o !== t); }
    if (S.full.length < S.holes.length) return;
    // Yanlışsız ve ipuçsuz üç, bir yanlışla iki, sonrası bir puan.
    const n = S.hints ? 1 : S.wrong ? S.wrong > 1 ? 1 : 2 : 3; S.won = .001; this.gain(n, at.x, at.y - at.r * 1.6); this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series);
  },
  trainMates(i) { const S = this.train_, holes = S.free ? S.holes.filter(j => !S.full.includes(j)) : S.holes; return S.periods.map(p => partner(i, p, holes)); },
  trainHint() { const S = this.train_, i = this.trainOpen()[0]; if (S.glow || i === undefined || !this.trainAsk()) return; S.hints++; S.why = { mates: this.trainMates(i), age: 0 }; S.idle = 0; S.glow = { t: S.things.find(t => same(t, S.cells[i])), i, mates: this.trainMates(i), age: 0 }; this.say('pop', .6); },
  train(dt, hands) {
    this.stars = this.mode.stars; if (!this.train_) this.trainDeal(0); const S = this.train_, P = this.trainPlace(), was = S.off; S.t += dt; S.idle += dt; S.no += dt; if (S.glow && (S.glow.age += dt) > 4) S.glow = null; if (S.why && (S.why.age += dt) > 5) S.why = null;
    // Tren sağdan gelir, dizi tamamlanınca sola gider.
    const go = S.won - 1.9; S.off = S.won ? go > 0 ? -1.3 * (go / 1.3) ** 2 : 0 : 1.1 * (1 - clamp(S.t / 1.1, 0, 1)) ** 3; S.spin += (was - S.off) * this.W / (P.c * .16); this.trainHome();
    if (S.won) {
      // Bütün dizi sırayla zıplar ve çalar: kural kulakla da duyulur.
      S.won += dt; const h = Math.floor((S.won - .35) / .2); if (h !== S.hop && h >= 0 && h < WAGONS) { S.hop = h; const c = S.cells[h]; this.chime(c.v === undefined ? NOTES[this.mode.id === 'renk' ? c.c : c.s] + (this.mode.id === 'ikisi' ? c.c * 2 : 0) : [0, 2, 4, 5, 7, 9][h], .5); }
      if (go > 0 && !S.horn) { S.horn = true; this.say('star'); this.confetti(); } this.carry(dt, [], S.things); if (S.won > 3.3) { if (S.k + 1 >= this.trainRounds()) this.finish(); else this.trainDeal(S.k + 1); } return;
    }
    const near = p => this.trainAsk() && Math.hypot(p.x - P.hint.x, p.y - P.hint.y) < P.hint.r * 1.2;
    if (this.touch) { for (const h of hands) if (h.tap && near(h.l[8])) { h.tap = false; this.trainHint(); } }
    else { const on = hands.some(h => near(h.l[8]) && ![...(this.grips?.values() || [])].some(g => g.id === h.id)); S.over = on ? S.over + dt : 0; if (S.over > 1) { S.over = -9; this.trainHint(); } }
    const open = this.trainOpen(), over = (p, pad) => open.find(i => { const c = this.trainCell(i); return Math.abs(p.x - c.x) < P.c * pad && Math.abs(p.y - c.y) < P.c * (pad + .35); });
    if (S.t < .8) hands = []; const drops = this.carry(dt, hands, S.things, { magnet: true });
    for (const { thing, x, y } of drops) { const i = over({ x, y }, .75); if (i !== undefined) this.trainTry(thing, i); if (S.won) return; }
    if (this.chosen && open.length === 1) { this.trainTry(this.chosen, open[0]); return; }
    // Kamerada parça vagonun üstünde durunca konur; yanlışsa biraz bekleyip tepsiye döner.
    if (!this.touch) for (const t of [...S.things]) { const i = this.carried(t) ? over(t, .5) : undefined; t.on = i === undefined ? 0 : t.on + dt; if (i !== undefined && t.on > (S.full.length < S.free || same(t, S.cells[i]) ? .15 : .9)) { this.trainTry(t, i); if (S.won) return; } }
  },

  // ---- çizim
  trainCargo(x, o, X, Y, r, line = INK) {
    const w = r * .13, path = () => { x.beginPath(); if (o.s === 0) x.arc(X, Y, r, 0, TAU); else if (o.s === 1) x.roundRect(X - r * .88, Y - r * .88, r * 1.76, r * 1.76, r * .3); else if (o.s === 2) { x.moveTo(X, Y - r); x.lineTo(X + r, Y + r * .8); x.lineTo(X - r, Y + r * .8); x.closePath(); } else if (o.s === 3) { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - TAU / 4, d = r * (i % 2 ? .52 : 1.1); x.lineTo(X + Math.cos(a) * d, Y + r * .06 + Math.sin(a) * d); } x.closePath(); } else { x.moveTo(X, Y + r * .95); x.bezierCurveTo(X - r * 1.7, Y - r * .1, X - r * .75, Y - r * 1.35, X, Y - r * .45); x.bezierCurveTo(X + r * .75, Y - r * 1.35, X + r * 1.7, Y - r * .1, X, Y + r * .95); x.closePath(); } };
    x.save(); x.lineJoin = 'round'; path(); x.fillStyle = COLORS[o.c]; x.fill(); x.save(); x.clip(); x.fillStyle = '#ffffff55'; x.beginPath(); x.ellipse(X - r * .35, Y - r * .45, r * .42, r * .24, -.6, 0, TAU); x.fill(); x.restore(); path(); x.strokeStyle = line; x.lineWidth = w; x.stroke();
    if (o.v !== undefined) { const s = r * (o.v > 99 ? .8 : o.v > 9 ? 1.05 : 1.3); x.font = `800 ${s}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = s * .2; x.strokeStyle = INK; x.strokeText(o.v, X, Y + s * .06); x.fillStyle = '#fff'; x.fillText(o.v, X, Y + s * .06); } x.restore();
  },
  trainDraw(x) {
    const S = this.train_; if (!S || this.over) return; const { U, W } = this, P = this.trainPlace(), { c, rail: y } = P, t = this.clock, L = U * .007, ok = !!S.won, fin = (f, w = L, s = INK) => { x.fillStyle = f; x.fill(); x.strokeStyle = s; x.lineWidth = w; x.stroke(); }, box = (X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); }, wheel = (X, r, y = P.rail) => { x.beginPath(); x.arc(X, y, r, 0, TAU); fin('#3b3358'); x.beginPath(); x.arc(X, y, r * .45, 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); x.beginPath(); x.moveTo(X + Math.cos(-S.spin) * r * .85, y + Math.sin(-S.spin) * r * .85); x.lineTo(X - Math.cos(-S.spin) * r * .85, y - Math.sin(-S.spin) * r * .85); x.strokeStyle = '#ffcb2e'; x.lineWidth = r * .16; x.stroke(); };
    x.save(); x.lineCap = x.lineJoin = 'round';
    // Ray ve tepsi; kamerada yarı saydam.
    const wr = c * .15; x.globalAlpha = this.touch ? 1 : .7; // Manzarada istasyonun rayları aşağıda kalır: tren ahşap bir köprüden geçer.
    if (this.view?.fon) { const n = WAGONS / P.cols, wood = (X, Y, w, h) => { box(X, Y, w, h, c * .03); fin('#a9743f', L * .7); }; for (let X = c * .55; X < W; X += c * 1.7) wood(X, y + wr + c * .1, c * .17, this.H * (W > this.H ? .90 : .84) - y - wr, c * .03); for (let k = 0; k < n; k++) wood(-U * .02, y + wr + k * P.row + c * .1, W + U * .04, c * .13); }
    for (let k = 0; k < WAGONS / P.cols; k++) { const by = y + wr + k * P.row; for (let X = c * .2; X < W; X += c * .45) { box(X, by, c * .16, c * .13, c * .03); x.fillStyle = '#8a5a34'; x.fill(); } box(-U * .02, by - c * .02, W + U * .04, c * .06, 0); fin('#c9c3e6', L * .7); }
    const T = P.tray, n = S.options.length, tw = T.gap * (n - 1) + T.r * 2.9; x.globalAlpha = this.touch ? 1 : .55; box(T.x - tw / 2, T.y - T.r * 1.3, tw, T.r * 2.6, T.r * .5); fin('#fff4dc'); x.globalAlpha = 1;
    // Lokomotif: makinist robot, baca ve duman.
    const X0 = P.left + S.off * W, moving = Math.abs(S.off) > .002, sh = moving ? Math.sin(t * 40) * c * .008 : 0; x.save(); x.translate(0, sh); if (moving || ok) for (let i = 0; i < 4; i++) { const a = (t * .9 + i / 4) % 1; x.globalAlpha = (1 - a) * .7; x.beginPath(); x.arc(X0 + c * (.3 + a * .7), y - c * (1.02 + a * .5), c * (.07 + a * .14), 0, TAU); x.fillStyle = '#fff'; x.fill(); } x.globalAlpha = 1;
    box(X0 + c * .2, y - c * 1.0, c * .2, c * .4, c * .04); fin('#3b3358'); box(X0 + c * .05, y - c * .68, c * .75, c * .56, c * .2); fin('#16b9c6'); box(X0 + c * .64, y - c * 1.12, c * .68, c * 1.0, c * .08); fin('#ff8a14'); box(X0 + c * .72, y - c * .98, c * .52, c * .5, c * .06); fin('#dff6ff'); x.save(); box(X0 + c * .72, y - c * .98, c * .52, c * .5, c * .06); x.clip(); this.roomsBot(x, ok ? 'robot-sevinc' : 'robot-merhaba', X0 + c * .98, y - c * .7, c * .5, { t, seed: 2, head: true }); x.restore(); box(X0 + c * .57, y - c * 1.22, c * .82, c * .14, c * .05); fin('#e5203a'); x.beginPath(); x.arc(X0 + c * .08, y - c * .42, c * .08, 0, TAU); fin('#ffe27a'); box(X0 + c * .05, y - c * .2, c * 1.3, c * .12, c * .04); fin('#3b3358'); for (const u of [.24, .58, 1.08]) wheel(X0 + c * u, wr * (u > 1 ? 1.1 : .9));
    for (let i = 0; i < WAGONS; i++) {
      const o = this.trainCell(i), y = o.rail, e = S.holes.includes(i) && !S.full.includes(i), hop = ok ? clamp(1 - Math.abs((S.won - .45 - i * .2) / .16), 0, 1) * c * .22 : S.glow?.mates.includes(i) || S.why?.mates.includes(i) ? Math.abs(Math.sin(t * 6)) * c * .12 : 0, wag = e && S.bad === i && S.no < .5 ? Math.sin(S.no * 38) * (1 - S.no * 2) * c * .08 : 0; x.strokeStyle = INK; x.lineWidth = c * .07; x.beginPath(); x.moveTo(o.x - c * .54, y - c * .13); x.lineTo(o.x - c * .4, y - c * .13); x.stroke();
      // İkinci satırın başındaki ok, dizinin buradan sürdüğünü söyler.
      if (i && i % P.cols === 0) { const u = o.x - c * 1.2, v = y - c * .5; for (const [w, f] of [[c * .15, INK], [c * .08, '#ffcb2e']]) { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.moveTo(u - c * .25, v - c * .3); x.lineTo(u - c * .25, v); x.lineTo(u + c * .28, v); x.moveTo(u + c * .1, v - c * .17); x.lineTo(u + c * .28, v); x.lineTo(u + c * .1, v + c * .17); x.stroke(); } }
      if (e && S.free && !this.trainOpen().includes(i)) { x.beginPath(); x.arc(o.x, o.y, o.r * .3, 0, TAU); x.fillStyle = '#ffffff50'; x.fill(); } else if (e) { x.setLineDash([c * .09, c * .08]); x.beginPath(); x.arc(o.x + wag, o.y, o.r * (.98 + .05 * Math.sin(t * 5)), 0, TAU); x.fillStyle = '#ffffffb0'; x.fill(); x.strokeStyle = '#4b2fb8'; x.lineWidth = L * 1.2; x.stroke(); x.setLineDash([]); x.font = `800 ${o.r * 1.2}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText(this.trainAsk() ? '?' : '+', o.x + wag, o.y + o.r * .08); } else this.trainCargo(x, S.cells[i], o.x, o.y - hop, o.r * .92);
      box(o.x - c * .43 + wag, y - c * .32, c * .86, c * .24, c * .07); fin(e ? '#a79be0' : '#6b57d6'); wheel(o.x - c * .24, wr * .85, y); wheel(o.x + c * .24, wr * .85, y);
    }
    // Sayılarda adım: yan yana iki dolu vagonun arasında +2, −1 ya da ×2.
    if (S.why && S.cells[0]?.v !== undefined && !ok) { const v = S.cells.map(c => c.v), twice = v[2] - v[1] !== v[1] - v[0], word = twice ? '×2' : (v[1] > v[0] ? '+' : '−') + Math.abs(v[1] - v[0]); for (let i = 1; i < WAGONS; i++) { if (i % P.cols === 0 || [i, i - 1].some(j => S.holes.includes(j) && !S.full.includes(j))) continue; const a = this.trainCell(i - 1), b = this.trainCell(i), X = (a.x + b.x) / 2, Y = a.y - c * .52; x.beginPath(); x.arc(X, Y + c * .14, c * .3, Math.PI * 1.1, Math.PI * 1.9); x.strokeStyle = '#ffcb2e'; x.lineWidth = c * .04; x.stroke(); x.font = `800 ${c * .3}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = c * .08; x.strokeStyle = INK; x.strokeText(word, X, Y - c * .12); x.fillStyle = '#ffe27a'; x.fillText(word, X, Y - c * .12); } }
    x.restore();
    for (const o of S.things) if (!this.carried(o)) { const g = S.glow?.t === o || this.chosen === o; if (g) { x.beginPath(); x.arc(o.x, o.y, o.r * (1.2 + .06 * Math.sin(t * 8)), 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); } this.trainCargo(x, o, o.x, o.y + Math.sin(t * 2 + o.i) * U * .004, o.r * .86); }
    for (let i = 0, N = this.trainRounds(); i < N; i++) { x.beginPath(); x.arc(P.chips.x + (i - (N - 1) / 2) * U * .045, P.chips.y, U * .014, 0, TAU); fin(i < S.k || i === S.k && ok ? '#3ed35c' : i === S.k ? '#ffcb2e' : '#ffffff70', U * .005); }
    const b = P.bot, mood = ok ? 'robot-sevinc' : S.no < 1.2 ? 'robot-dusun' : S.idle > 25 ? 'robot-uyku' : S.t < 2 ? 'robot-merhaba' : 'robot-tamam'; this.roomsBot(x, mood, b.x, b.y, b.s, { t, seed: 1, jump: ok ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
    if (this.trainAsk()) { const h = P.hint, r = h.r * (S.idle > 12 ? 1 + .08 * Math.sin(t * 6) : 1); x.beginPath(); x.arc(h.x, h.y, r, 0, TAU); fin('#fff'); x.font = `800 ${r * 1.25}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText('?', h.x, h.y + r * .08); if (S.over > .05) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.beginPath(); x.arc(h.x, h.y, r * 1.15, -TAU / 4, -TAU / 4 + TAU * clamp(S.over, 0, 1)); x.stroke(); } }
    if (this.touch) this.trainFront(x); x.restore();
  },
  // Taşınan parça kamerada elin de önündedir.
  trainFront(x) { const S = this.train_; if (S && !this.over) for (const o of S.things) if (this.carried(o)) this.trainCargo(x, o, o.x, o.y, o.r * .95, '#fff'); },
});
