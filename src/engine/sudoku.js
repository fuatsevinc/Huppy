// Bahçe Sudokusu: her satırda, her sütunda ve her odada her taştan bir tane olur. Küçükler resimlerle, büyükler sayılarla oynar.
// Bütün tahtalar tahmin gerektirmez: boş yerlerden en az birine her an tek bir taş uyar, bu yüzden çözüm de tektir.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './carry.js';
import { boardText } from './checkers.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const COLORS = ['#e0322f', '#1f6fe0', '#16913f', '#d97a00', '#8a3fd1', '#0c8f9c', '#d42f8c', '#7a4a1e', '#3a4152'];
export const THEMES = [['elma', 'limon', 'uzum', 'karpuz'], ['h-kedi', 'h-kopek', 'h-tavsan', 'h-kus'], ['robot-merhaba', 'robot-sevinc', 'robot-uyku', 'robot-uzgun']];
// n: kenar, a x b: odanın eni ve boyu, gaps: her tahtadaki boş yer sayısı, hint: ipucu kaç saniye sonra gelir.
export const SUDOKU = { resim: { n: 4, a: 2, b: 2, gaps: [4, 6, 8], hint: 9, pics: true }, dort: { n: 4, a: 2, b: 2, gaps: [6, 8, 9], hint: 14 }, alti: { n: 6, a: 3, b: 2, gaps: [14, 18], hint: 30 }, dokuz: { n: 9, a: 3, b: 3, gaps: [38], hint: 45 } };
export const FIRST = 2, AGAIN = 1, FULL = 5;
GAMES.push({ id: 'sudoku', icon: 'seramik', art: THEMES.flat(), front: true, load: root => import('./sudoku3d.js').then(m => m.open(root)), modes: [['resim', [20, 42, 48]], ['dort', [25, 50, 58]], ['alti', [30, 60, 70]], ['dokuz', [30, 66, 76]]].map(([id, stars]) => ({ id, stars })) });
SPRITES.push('seramik');

// ---- kurallar. Tahta n * n sayıdır, 0 boş yer.
const boxOf = (i, { n, a, b }) => Math.floor((i / n | 0) / b) * b + Math.floor(i % n / a);
const known = {};
// Üç grup türü: satırlar, sütunlar, odalar.
export const groups = L => known[L.n] ||= [i => i / L.n | 0, i => i % L.n, i => boxOf(i, L)].map(f => Array.from({ length: L.n }, (_, k) => [...Array(L.n * L.n).keys()].filter(i => f(i) === k)));
// v'nin i'ye konmasını engelleyen aynı taş: { kind: 0 satır, 1 sütun, 2 oda, at }.
export function clash(B, L, i, v) { for (const [kind, set] of groups(L).entries()) { const at = set.find(g => g.includes(i)).find(k => k !== i && B[k] === v); if (at !== undefined) return { kind, at }; } return null; }
export const fits = (B, L, i) => Array.from({ length: L.n }, (_, k) => k + 1).filter(v => !clash(B, L, i, v));
// Tek taşın uyduğu bir boş yer. hidden: taşın bir grupta yalnızca oraya konabildiği yerler de sayılır.
export function next(B, L, hidden = true) {
  const F = B.map((v, i) => v ? null : fits(B, L, i)), one = F.findIndex(f => f?.length === 1); if (one >= 0) return { at: one, v: F[one][0] }; if (!hidden) return null;
  for (const g of groups(L).flat()) for (let v = 1; v <= L.n; v++) { const s = g.filter(i => F[i]?.includes(v)); if (s.length === 1) return { at: s[0], v }; } return null;
}
export function solve(B0, L, hidden) { const B = [...B0]; for (let k; B.includes(0) && (k = next(B, L, hidden));) B[k.at] = k.v; return B.includes(0) ? null : B; }
function filled({ n, a, b }) {
  const mix = (size, k) => shuffle([...Array(k).keys()]).flatMap(g => shuffle([...Array(size).keys()]).map(i => g * size + i)), R = mix(b, a), K = mix(a, b), names = shuffle([...Array(n).keys()].map(i => i + 1));
  return R.flatMap(r => K.map(c => names[(a * (r % b) + (r / b | 0) + c) % n]));
}
export function puzzle(mode, round = 0) {
  const L = SUDOKU[mode], want = L.gaps[round];
  for (;;) { const S = filled(L), B = [...S]; let gone = 0; for (const i of shuffle([...S.keys()])) { if (gone === want) break; B[i] = 0; if (solve(B, L, L.n > 4)) gone++; else B[i] = S[i]; } if (gone === want) return { B, S }; }
}

// Tek taş: seramik kare üstünde resim ya da sayı.
export function drawTile(x, X, Y, s, v, pic, mine = false) { x.save(); x.translate(X, Y); x.beginPath(); x.roundRect(-s * .43, -s * .43, s * .86, s * .86, s * .16); x.fillStyle = mine ? '#d8f6f2' : '#fff8ea'; x.fill(); x.strokeStyle = INK; x.lineWidth = s * .04; x.stroke(); drawFace(x, s * .86, v, pic); x.restore(); }
export function drawFace(x, s, v, pic) { if (pic) { x.drawImage(sticker(pic), -s * .56, -s * .56, s * 1.12, s * 1.12); return; } x.font = `800 ${s * .74}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = COLORS[v - 1]; x.fillText(String(v), 0, s * .04); }

Object.assign(Game.prototype, {
  // Dik ekranda tahta eğik durduğu için eninden kısa görünür (deep).
  // Tahta, taşların durduğu tepsi, yazı ve maskot. g: tepside iki taşın arası.
  sudokuPlace() {
    const { U, W, H } = this, { n } = SUDOKU[this.mode.id], cam = !this.touch;
    if (W > H) { const w = Math.min(H * (cam ? .77 : .84), W * .47), cols = n === 4 ? 2 : 3, rows = Math.ceil(n / cols), g = Math.min(w / n * (n === 9 ? 1.4 : 1.05), H * .39 / rows, W * .3 / cols); return { n, w, s: w / n, x: W * .345 - w / 2, y: H * (cam ? .435 : .49) - w / 2, wide: true, tray: { x: W * .775, y: H * .675, cols, rows, g }, text: { x: W * .775, y: H * .395, z: H * .045, w: W * .25, lines: 3 }, bot: { x: W * .685, y: H * .30, h: H * .11 } }; }
    const slim = H > W * 1.5, bare = cam || n === 9 || !slim, top = U * ((slim ? .63 : .385) + (bare ? 0 : .14)), end = H - U * (slim ? cam ? .32 : .20 : cam ? .32 : .15), rows = n === 9 && H > W * 1.9 ? 2 : 1, cols = Math.ceil(n / rows), g = Math.min(W * .93 / cols, U * (n > 4 ? .17 : slim ? .2 : .16)), deep = .84, w = Math.min(W * .93, (end - top - rows * g - U * .08) / deep), slack = Math.max(0, end - top - w * deep - rows * g - U * .08);
    return { n, w, s: w / n, x: (W - w) / 2, y: top + slack * .3 - w * (1 - deep), wide: false, tray: { x: W / 2, y: top + slack * .55 + w * deep + U * .08 + rows * g / 2, cols, rows, g }, text: { x: W / 2, y: U * (slim ? .54 : .335), z: U * .047, w: W * .94, lines: 1 }, bot: bare ? null : { x: W / 2, y: top, h: U * .085 } };
  },
  sudokuScene(P) { const S = this.view?.scene; if (!S?.seat) return null; S.seat(P, this.W, this.H, !this.touch, this.sudoku_); return S; },
  sudokuAt(i, P = this.sudokuPlace()) { return this.sudokuScene(P)?.see(i) || { x: P.x + (i % P.n + .5) * P.s, y: P.y + ((i / P.n | 0) + .5) * P.s }; },
  sudokuHome(k, P = this.sudokuPlace()) { const { x, y, cols, rows, g } = P.tray, r = k / cols | 0, left = r === rows - 1 ? P.n - r * cols : cols; return this.sudokuScene(P)?.home3(k) || { x: x + (k % cols - (left - 1) / 2) * g, y: y + (r - (rows - 1) / 2) * g }; },
  sudokuDeal() {
    const o = this.sudoku_, L = SUDOKU[this.mode.id], round = (o?.round ?? -1) + 1, { B, S } = puzzle(this.mode.id, round);
    this.sudoku_ = { L, B, S, round, given: B.map(v => v > 0), born: B.map(() => 9), wrong: new Set(), pick: -1, bad: null, no: 9, t: 0, idle: 0, tip: null, phase: 'oyna', over: false, pics: L.pics ? THEMES[round] : null, things: Array.from({ length: L.n }, (_, k) => ({ v: k + 1 })) }; this.chosen = null; this.grips?.clear();
  },
  sudokuLeft(v) { const Q = this.sudoku_; return Q.L.n - Q.B.filter(k => k === v).length; },
  // Sayı tuşları tepsideki taşlardır.
  sudokuSpots() { const Q = this.sudoku_; if (!Q || Q.phase !== 'oyna') return []; const P = this.sudokuPlace(); return Q.things.map((t, i) => ({ ...this.sudokuHome(i, P), i, r: P.tray.g * .45 })); },
  // En yakın yer; empty ise yalnızca boşlar.
  sudokuNear(p, P, empty, reach) { const Q = this.sudoku_; let best = -1, far = reach * P.s; Q.B.forEach((v, i) => { if (empty && v) return; const d = D(this.sudokuAt(i, P), p); if (d < far) { far = d; best = i; } }); return best; },
  sudokuPut(i, v) {
    const Q = this.sudoku_, p = this.sudokuAt(i); Q.idle = 0; Q.tip = null; Q.pick = -1;
    if (Q.S[i] !== v) { const c = clash(Q.B, Q.L, i, v); Q.bad = { at: i, twin: c?.at ?? -1, kind: c ? c.kind : 3 }; Q.no = 0; Q.wrong.add(i); this.series = 0; this.say('miss', .5); return false; }
    Q.B[i] = v; Q.born[i] = 0; Q.no = 9; const first = !Q.wrong.has(i); this.gain(first ? FIRST : AGAIN, p.x, p.y); if (first) this.bestSeries = Math.max(this.bestSeries, ++this.series); this.burst(p.x, p.y, Q.pics ? '#ffcb2e' : COLORS[v - 1], 10, .6); this.say('pop');
    const done = groups(Q.L).flatMap(s => s.filter(g => g.includes(i) && g.every(k => Q.B[k]))); if (done.length) { Q.shine = { cells: [...new Set(done.flat())], t: 0 }; this.chime(6 + done.length, .4); }
    if (!Q.B.includes(0)) { Q.phase = 'bitti'; Q.t = 0; this.chosen = null; this.gain(FULL, this.W / 2, this.H * .4); this.confetti(); this.say('star'); } return true;
  },
  sudoku(dt, hands) {
    this.stars = this.mode.stars; if (!this.sudoku_) this.sudokuDeal(); const Q = this.sudoku_, P = this.sudokuPlace(), play = Q.phase === 'oyna'; Q.t += dt; Q.no += dt; if (Q.shine && (Q.shine.t += dt) > .9) Q.shine = null; Q.born.forEach((v, i) => { Q.born[i] = v + dt; });
    if (!play) { if (Q.t > 3.2 && !Q.over) { if (Q.round >= Q.L.gaps.length - 1) { Q.over = true; this.finish(); } else this.sudokuDeal(); } return; }
    for (const [k, t] of Q.things.entries()) { const h = this.sudokuHome(k, P); t.hx = h.x; t.hy = h.y; t.x ??= h.x; t.y ??= h.y; t.r = P.tray.g * .5; t.fixed = !this.sudokuLeft(t.v); }
    const had = this.chosen, held = this.touch && hands.find(h => h.tap)?.l[8], hs = hands.filter(h => !h.lost);
    // Önce boş yere, sonra taşa dokunmak da olur.
    if (held && !had && !Q.things.some(t => D(t, held) < t.r * 1.15)) { const i = this.sudokuNear(held, P, true, .6); if (i >= 0) { Q.pick = i === Q.pick ? -1 : i; Q.idle = 0; this.say('tick', .8); return; } }
    for (const d of this.carry(dt, hs, Q.things)) {
      const i = this.sudokuNear(d, P, true, .75); if (i < 0) { if (this.sudokuNear(d, P, false, .6) >= 0) { this.say('miss', .3); } continue; }
      // Dokunarak seçilen taş elde kalır, aynısı birkaç yere art arda konur.
      const m = d.thing; if (this.sudokuPut(i, m.v)) { m.x = m.hx; m.y = m.hy; } if (m === had && Q.phase === 'oyna' && this.sudokuLeft(m.v)) this.chosen = m; if (Q.phase !== 'oyna') return;
    }
    if (Q.pick >= 0 && this.grips.size && [...this.grips.values()].some(q => q.far)) Q.pick = -1; if (Q.pick >= 0 && this.chosen) { const v = this.chosen.v; this.chosen = null; this.sudokuPut(Q.pick, v); if (Q.phase !== 'oyna') return; }
    Q.idle = this.grips.size ? 0 : Q.idle + dt; if (Q.idle > Q.L.hint) Q.tip ||= next(Q.B, Q.L); const m = this.sudokuHeld(); Q.over_ = m && this.grips.has(m) ? this.sudokuNear(m, P, true, .75) : -1;
  },
  sudokuHeld() { return this.sudoku_.things.find(t => this.carried(t)) || this.chosen; },
  sudokuWord() { const Q = this.sudoku_, w = T.sudokuWords; if (Q.phase !== 'oyna') return w[Q.round >= Q.L.gaps.length - 1 ? 7 : 6]; if (Q.no < 2.6) return w[2 + Q.bad.kind]; if (Q.tip) return w[10]; if (Q.pick >= 0) return w[8]; if (this.sudokuHeld()) return w[9]; return w[this.touch ? 1 : 0]; },

  // ---- çizim
  sudokuDraw(x) {
    const Q = this.sudoku_; if (!Q || this.over) return; const { W, H } = this, P = this.sudokuPlace(), t = this.clock, cam = !this.touch, held = this.sudokuHeld(), S = this.sudokuScene(P); x.save(); x.lineCap = x.lineJoin = 'round';
    if (S) { const now = performance.now(), art = S.render({ Q, held, up: held && this.grips?.has(held), t, dt: Math.min(.1, (now - (this.sudokuLast || now)) / 1000), left: v => this.sudokuLeft(v) }); this.sudokuLast = now; if (cam) { x.fillStyle = '#1b2a2e50'; x.fillRect(0, 0, W, H); } x.globalAlpha = cam ? .84 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.sudokuFlat(x, Q, P, t, cam, held);
    boardText(x, this.sudokuWord(), P.text, Q.no < 2.6 ? '#ffd0d6' : Q.tip ? '#ffe14d' : '#fff'); x.restore();
  },
  // Sahne açılamazsa düz çizim.
  sudokuFlat(x, Q, P, t, cam, held) {
    const { W, H } = this, { n, s } = P, { a, b } = Q.L, pic = v => Q.pics?.[v - 1]; x.save(); x.globalAlpha *= cam ? .35 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f6f8a'); g.addColorStop(1, '#2f7a45'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore();
    x.save(); x.globalAlpha *= cam ? .8 : 1; x.beginPath(); x.roundRect(P.x - s * .12, P.y - s * .12, P.w + s * .24, P.w + s * .24, s * .2); x.fillStyle = '#54301a'; x.fill();
    Q.B.forEach((v, i) => { const X = P.x + (i % n + .5) * s, Y = P.y + ((i / n | 0) + .5) * s, k = boxOf(i, Q.L), hot = Q.no < 2.6 && (Q.bad.twin === i || Q.bad.at === i); x.fillStyle = hot ? '#ff4860' : i === Q.pick || i === Q.over_ ? '#3ed35c' : Q.tip?.at === i ? '#ffe14d' : (Math.floor(k / b) + k % b) % 2 ? '#c99a5e' : '#e6c998'; x.fillRect(X - s * .47, Y - s * .47, s * .94, s * .94); if (v) drawTile(x, X, Y, s, v, pic(v), !Q.given[i]); });
    x.strokeStyle = INK; x.lineWidth = s * .07; for (let k = 0; k <= n; k++) { if (!(k % a)) { x.beginPath(); x.moveTo(P.x + k * s, P.y); x.lineTo(P.x + k * s, P.y + P.w); x.stroke(); } if (!(k % b)) { x.beginPath(); x.moveTo(P.x, P.y + k * s); x.lineTo(P.x + P.w, P.y + k * s); x.stroke(); } }
    for (const m of [...Q.things].sort((p, q) => (p === held) - (q === held))) if (this.sudokuLeft(m.v)) drawTile(x, m.x, m.y, P.tray.g * (m === held ? 1.08 : .96), m.v, pic(m.v), true); x.restore();
  },
});
