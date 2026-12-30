// Blok Bahçesi: parçalar tahtaya konur, baştan başa dolan satır ya da sütun çiçek açıp kalkar.
// Üç parça birden verilir ve üçü de her zaman bir sırayla sığar: oyun kötü parça verip kaybettirmez. Klasik dışında kaybetmek yoktur, yer kalmazsa robot yer açar.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './carry.js';
import './shapes.js';
import { boardText } from './checkers.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), any = a => a[Math.random() * a.length | 0];
export const COLORS = ['#f0457a', '#2fae4e', '#ffb31a', '#ef4b32', '#2f86f0', '#19b5b5', '#8d54e8'];
// Parçaların biçimleri: her yazı bir satır. big: ancak tahtada yer varken sık gelir.
const SHAPES = [['#'], ['##'], ['###'], ['#.', '##'], ['##', '##'], ['####'], ['#..', '###'], ['###', '.#.'], ['.##', '##.'], ['###', '###'], ['#####'], ['#..', '#..', '###'], ['###', '###', '###']];
const turn = m => Array.from({ length: m[0].length }, (_, r) => Array.from({ length: m.length }, (_, c) => m[m.length - 1 - c][r]).join('')), flip = m => m.map(r => [...r].reverse().join(''));
const cellsOf = m => m.flatMap((r, y) => [...r].flatMap((v, x) => v === '#' ? [[y, x]] : []));
// Her biçimin bütün duruşları, aynısı iki kez yazılmaz.
export const PIECES = SHAPES.map((m, kind) => { const seen = new Map(); for (let a = m, i = 0; i < 8; i++, a = i === 4 ? flip(m) : turn(a)) seen.set(a.join('/'), a); return [...seen.values()].map(a => ({ kind, w: a[0].length, h: a.length, cells: cellsOf(a) })); });
// n: tahtanın kenarı, odds: biçimlerin geliş payı, goal: doldurulacak sıra, pils: tahta tahta pil sayısı, hint: ipucu kaç saniye sonra gelir.
export const BLOCKS = {
  minik: { n: 5, odds: [3, 5, 4, 4, 2], goal: 8, hint: 8 }, sakin: { n: 8, odds: [2, 3, 4, 4, 4, 3, 3, 2, 2, 1], goal: 15, hint: 16 },
  pil: { n: 8, odds: [2, 3, 4, 4, 4, 3, 3, 2, 2, 1, 1], pils: [4, 6, 8], hint: 16 }, klasik: { n: 8, odds: [1, 2, 3, 3, 4, 3, 4, 3, 3, 3, 2, 2, 2], hint: 25 },
};
export const LINE = 4, PIL = 5, FULL = 10, ALONE = 5;
// Aynı anda dolan sıralar daha çok kazandırır: 1 sıra 4, 2 sıra 12, 3 sıra 24.
export const worth = k => LINE * k * (k + 1) / 2;
// Tahta bitince: robot ne kadar az yardım ettiyse o kadar çok (yardımsız 30, dört yardımdan sonra 10).
export const reward = helps => FULL + ALONE * Math.max(0, 4 - helps);
GAMES.push({ id: 'blocks', icon: 'bloklar', art: ['pil', 'robot-merhaba', 'robot-sevinc'], front: true, load: root => import('./blocks3d.js').then(m => m.open(root)), modes: [['minik', [30, 55, 62]], ['sakin', [50, 80, 90]], ['pil', [120, 180, 205]], ['klasik', [20, 60, 140]]].map(([id, stars]) => ({ id, stars })) });
SPRITES.push('bloklar');

// ---- kurallar. Tahta n * n sayıdır: 0 boş, öbürleri renk.
export const spotsFor = (B, n, p, r, c) => { if (r < 0 || c < 0 || r + p.h > n || c + p.w > n) return null; const out = []; for (const [y, x] of p.cells) { const i = (r + y) * n + c + x; if (B[i]) return null; out.push(i); } return out; };
export function places(B, n, p) { const out = []; for (let r = 0; r + p.h <= n; r++) for (let c = 0; c + p.w <= n; c++) { const at = spotsFor(B, n, p, r, c); if (at) out.push({ r, c, at }); } return out; }
export const linesOf = n => [...Array(n).keys()].flatMap(k => [Array.from({ length: n }, (_, i) => k * n + i), Array.from({ length: n }, (_, i) => i * n + k)]);
const LINES = {}, lines = n => LINES[n] ||= linesOf(n);
export const fullLines = (B, n) => lines(n).filter(l => l.every(i => B[i]));
const after = (B, n, at) => { const C = [...B]; for (const i of at) C[i] = 9; const gone = fullLines(C, n); for (const l of gone) for (const i of l) C[i] = 0; return { C, k: gone.length }; };
// Parçaların hepsi bir sırayla sığar mı? left arama sınırıdır.
export function allFit(B, n, list, left = { v: 1500 }) { if (!list.length) return true; for (const [k, p] of list.entries()) for (const q of places(B, n, p).map(q => ({ ...after(B, n, q.at) })).sort((a, b) => b.k - a.k)) { if (left.v-- < 0) return false; if (allFit(q.C, n, list.filter((_, i) => i !== k), left)) return true; } return false; }
// Bir yerin iyiliği: dolan sıralar, yanındaki dolu komşular ve tek başına kalan boşluklar.
function rate(B, n, at) {
  const { C, k } = after(B, n, at); let s = k * 12, free = 0; const has = (r, c) => r < 0 || c < 0 || r >= n || c >= n || C[r * n + c]; for (const i of at) { const r = i / n | 0, c = i % n; for (const [y, x] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (has(r + y, c + x)) s += .45; }
  for (let i = 0; i < n * n; i++) if (!C[i]) { free++; const r = i / n | 0, c = i % n; if (has(r + 1, c) && has(r - 1, c) && has(r, c + 1) && has(r, c - 1)) s -= 3; } return s + free * .01;
}
export function best(B, n, hand) { let top = null; for (const p of hand) for (const q of places(B, n, p)) { const v = rate(B, n, q.at); if (!top || v > top.v) top = { v, p, ...q }; } return top; }
export function deal(B, mode) {
  const { n, odds } = BLOCKS[mode], sum = odds.reduce((a, b) => a + b, 0), one = () => { let v = Math.random() * sum; const k = odds.findIndex(o => (v -= o) < 0); return any(PIECES[Math.max(0, k)]); };
  for (let i = 0; i < 24; i++) { const three = [one(), one(), one()]; if (new Set(three.map(p => p.kind)).size > 1 && allFit(B, n, three)) return three; }
  const small = [0, 1, 2, 3].flatMap(k => PIECES[k]); for (let i = 0; i < 20; i++) { const three = [any(small), any(small), any(small)]; if (allFit(B, n, three)) return three; } return [PIECES[0][0], PIECES[0][0], PIECES[0][0]];
}
// Pilli tahta: her pilin satırında birkaç blok hazır durur, hiçbir sıra baştan dolu değildir.
export function garden(n, count) {
  for (;;) { const B = Array(n * n).fill(0), pil = new Set(), rows = [...Array(n).keys()].sort(() => Math.random() - .5); for (let k = 0; k < count; k++) { const r = rows[k % n]; let c; do c = Math.random() * n | 0; while (pil.has(r * n + c)); pil.add(r * n + c); B[r * n + c] = 1 + (Math.random() * 7 | 0); for (let j = 0; j < 3; j++) { const i = r * n + (Math.random() * n | 0); B[i] ||= 1 + (Math.random() * 7 | 0); } } if (!lines(n).some(l => l.filter(i => B[i]).length > n - 2)) return { B, pil }; }
}

// Renklerin işareti: rengi seçemeyen de blokları ayırır.
export function drawMark(x, s, c) {
  x.save(); x.scale(s, s); x.fillStyle = '#ffffffd8'; const dot = (X, Y, r, f) => { if (f) x.fillStyle = f; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); };
  if (c === 0) { for (let i = 0; i < 5; i++) dot(Math.cos(i * TAU / 5 - TAU / 4) * .19, Math.sin(i * TAU / 5 - TAU / 4) * .19, .135); dot(0, 0, .09, '#ffcf3a'); }
  else if (c === 1) { x.beginPath(); x.moveTo(-.28, .28); x.quadraticCurveTo(-.34, -.26, .30, -.30); x.quadraticCurveTo(.30, .32, -.28, .28); x.fill(); x.strokeStyle = COLORS[1]; x.lineWidth = .05; x.lineCap = 'round'; x.beginPath(); x.moveTo(-.24, .24); x.lineTo(.16, -.16); x.stroke(); }
  else if (c === 2) { for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * TAU / 8); x.beginPath(); x.roundRect(-.04, -.35, .08, .13, .04); x.fill(); x.restore(); } dot(0, 0, .17); }
  else if (c === 3) { x.beginPath(); x.moveTo(0, .30); x.bezierCurveTo(-.52, -.04, -.22, -.42, 0, -.14); x.bezierCurveTo(.22, -.42, .52, -.04, 0, .30); x.fill(); }
  else if (c === 4) { x.beginPath(); x.moveTo(0, -.34); x.bezierCurveTo(.12, -.12, .24, .0, .24, .12); x.arc(0, .12, .24, 0, Math.PI); x.bezierCurveTo(-.24, .0, -.12, -.12, 0, -.34); x.fill(); }
  else if (c === 5) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -TAU / 4 + i * TAU / 10, r = i % 2 ? .16 : .34; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.lineJoin = 'round'; x.fill(); }
  else { for (const [a, b] of [[-.15, -.12], [.15, -.12], [-.13, .14], [.13, .14]]) { x.beginPath(); x.ellipse(a, b, .13, .16, a * b * 20, 0, TAU); x.fill(); } dot(0, 0, .045); }
  x.restore();
}
export function drawBlock(x, X, Y, s, c, pil = false) { x.save(); x.translate(X, Y); x.beginPath(); x.roundRect(-s * .47, -s * .47, s * .94, s * .94, s * .16); x.fillStyle = COLORS[c]; x.fill(); x.fillStyle = '#ffffff50'; x.beginPath(); x.roundRect(-s * .38, -s * .41, s * .76, s * .13, s * .06); x.fill(); x.strokeStyle = INK; x.lineWidth = s * .05; x.beginPath(); x.roundRect(-s * .47, -s * .47, s * .94, s * .94, s * .16); x.stroke(); if (pil) x.drawImage(sticker('pil'), -s * .45, -s * .45, s * .9, s * .9); else drawMark(x, s * .92, c); x.restore(); }

Object.assign(Game.prototype, {
  // Tahta, parçaların durduğu tepsi, yazı ve maskot. g: tepside bir parçanın yeri.
  blocksPlace() {
    const { U, W, H } = this, { n } = BLOCKS[this.mode.id], cam = !this.touch;
    if (W > H) { const w = Math.min(H * (cam ? .77 : .84), W * .47), g = Math.min(W * .118, H * .27); return { n, w, s: w / n, x: W * .325 - w / 2, y: H * (cam ? .435 : .49) - w / 2, wide: true, tray: { x: W * .775, y: H * .66, cols: 3, rows: 1, g }, text: { x: W * .775, y: H * .42, z: H * .045, w: W * .28, lines: 2 }, count: { x: W * .775, y: H * .335, z: H * .058 }, bot: { x: W * .665, y: H * .34, h: H * .11 } }; }
    const slim = H > W * 1.5, bare = cam || !slim, top = U * ((slim ? .63 : .385) + (bare ? 0 : .12)), end = H - U * (slim ? cam ? .32 : .20 : cam ? .32 : .15), g = Math.min(W * .31, U * (slim ? .30 : cam ? .18 : .22)), deep = .84, w = Math.min(W * .93, (end - top - g - U * .07) / deep), slack = Math.max(0, end - top - w * deep - g - U * .07);
    return { n, w, s: w / n, x: (W - w) / 2, y: top + slack * .3 - w * (1 - deep), wide: false, tray: { x: W / 2, y: top + slack * .55 + w * deep + U * .07 + g / 2, cols: 3, rows: 1, g }, text: { x: W / 2, y: U * (slim ? .54 : .335), z: U * .047, w: W * .94, lines: 1 }, bot: bare ? null : { x: W / 2, y: top, h: U * .085 } };
  },
  blocksScene(P) { const S = this.view?.scene; if (!S?.seat) return null; S.seat(P, this.W, this.H, !this.touch, this.blocks_); return S; },
  blocksAt(i, P = this.blocksPlace()) { return this.blocksScene(P)?.see(i) || { x: P.x + (i % P.n + .5) * P.s, y: P.y + ((i / P.n | 0) + .5) * P.s }; },
  blocksHome(k, P = this.blocksPlace()) { return this.blocksScene(P)?.home3(k) || { x: P.tray.x + (k - 1) * P.tray.g, y: P.tray.y }; },
  // Tutulan parça parmağın üstünde durur ki altındaki yer görünsün.
  blocksLift(m, P) { return P.s * (this.touch ? m.h / 2 + .75 : m.h * .3); },
  blocksStart() {
    const o = this.blocks_, L = BLOCKS[this.mode.id], round = (o?.round ?? -1) + 1, G = L.pils ? garden(L.n, L.pils[round]) : { B: Array(L.n * L.n).fill(0), pil: new Set() };
    this.blocks_ = { L, round, ...G, born: Array(L.n * L.n).fill(9), hand: [], fly: [], count: 0, lines: o?.lines || 0, goal: L.pils ? L.pils[round] : L.goal || 0, phase: 'oyna', t: 0, no: 9, won: 9, many: 0, idle: 0, tip: null, over_: null, over: false, helps: 0 }; this.chosen = null; this.grips?.clear(); this.blocksDeal();
  },
  blocksDeal() { const Q = this.blocks_, pool = COLORS.map((_, i) => i).sort(() => Math.random() - .5); Q.hand = deal(Q.B, this.mode.id).map((p, slot) => ({ ...p, slot, c: pool[slot], born: 0 })); this.say('tick', .6); },
  blocksHand() { return this.blocks_.hand.filter(m => !m.gone); },
  blocksSpots() { const Q = this.blocks_; if (!Q || Q.phase !== 'oyna') return []; const P = this.blocksPlace(); return Q.hand.map((m, i) => ({ ...this.blocksHome(i, P), i, r: P.tray.g * .45 })); },
  // Parçanın o noktaya en yakın sığdığı yer. tap: dokunulan kare parçanın içinde kalmalıdır.
  blocksNear(m, p, P, tap) {
    const Q = this.blocks_, n = Q.L.n, all = places(Q.B, n, m); let top = null, far = P.s * (tap ? 9 : n === 5 ? 1.15 : .95), cell = -1; if (tap) { let d = P.s * .75; for (let i = 0; i < n * n; i++) { const e = D(this.blocksAt(i, P), p); if (e < d) { d = e; cell = i; } } if (cell < 0) return null; }
    for (const q of all) { if (tap && !q.at.includes(cell)) continue; const a = this.blocksAt(q.r * n + q.c, P), b = this.blocksAt((q.r + m.h - 1) * n + q.c + m.w - 1, P), d = D({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, p); if (d < far) { far = d; top = q; } } return top;
  },
  blocksOver(p, P) { return this.blocks_.B.some((_, i) => D(this.blocksAt(i, P), p) < P.s * .7); },
  blocksPut(m, q) {
    const Q = this.blocks_, { n } = Q.L, p = this.blocksAt(q.at[q.at.length >> 1]); for (const i of q.at) { Q.B[i] = m.c + 1; Q.born[i] = 0; } m.gone = true; Q.idle = 0; Q.tip = null; Q.no = 9; this.burst(p.x, p.y, COLORS[m.c], 6, .4); this.say('pop');
    const full = fullLines(Q.B, n); if (full.length) { this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); this.blocksClear(full, true); } else this.series = 0;
    if (Q.goal && Q.count >= Q.goal) { Q.phase = 'bitti'; Q.t = 0; this.chosen = null; this.gain(reward(Q.helps), this.W / 2, this.H * .4); this.confetti(); this.say('star'); return; } if (!this.blocksHand().length) this.blocksDeal(); this.blocksCheck();
  },
  // Dolan sıralar kalkar. mine: oyuncunun doldurduğu sayılır, robotun açtığı sayılmaz.
  blocksClear(full, mine) {
    const Q = this.blocks_, { n } = Q.L, set = [...new Set(full.flat())], from = Math.min(...set); let got = 0; for (const i of set) { if (!Q.B[i]) continue; const pil = Q.pil.has(i); if (pil && mine) { got++; Q.pil.delete(i); } if (pil && !mine) continue; Q.fly.push({ i, c: Q.B[i] - 1, pil, t: -(((i / n | 0) + i % n) - ((from / n | 0) + from % n)) * .035 }); Q.B[i] = 0; }
    const mid = this.blocksAt(set[set.length >> 1]); if (!mine) { this.say('level'); return; } Q.lines += full.length; Q.count += Q.L.pils ? got : full.length; Q.many = full.length; Q.won = 0; this.gain(Q.L.pils ? got * PIL + full.length : worth(full.length), mid.x, mid.y); this.burst(mid.x, mid.y, '#ffd84d', 18 + full.length * 8, .9); this.chime(5 + Math.min(6, full.length + this.series), .5);
  },
  blocksCheck() { const Q = this.blocks_; if (Q.phase !== 'oyna' || this.blocksHand().some(m => places(Q.B, Q.L.n, m).length)) return; Q.t = 0; this.chosen = null; this.grips?.clear(); Q.phase = this.mode.id === 'klasik' ? 'son' : 'yer'; this.say('miss', .5); },
  // Robot en dolu iki sırayı kaldırır; piller yerinde kalır.
  blocksHelp() { const Q = this.blocks_, n = Q.L.n, by = lines(n).map(l => ({ l, k: l.filter(i => Q.B[i] && !Q.pil.has(i)).length })).sort((a, b) => b.k - a.k); Q.helps++; this.blocksClear(by.slice(0, 2).map(o => o.l), false); Q.phase = 'oyna'; Q.t = 0; Q.helped = 0; this.blocksCheck(); },
  blocks(dt, hands) {
    this.stars = this.mode.stars; if (!this.blocks_) this.blocksStart(); const Q = this.blocks_, P = this.blocksPlace(); Q.t += dt; Q.no += dt; Q.won += dt; Q.helped = (Q.helped ?? 9) + dt; Q.born.forEach((v, i) => { Q.born[i] = v + dt; }); for (const f of Q.fly) f.t += dt; Q.fly = Q.fly.filter(f => f.t < .9);
    for (const [k, m] of Q.hand.entries()) { const h = this.blocksHome(k, P); m.born += dt; m.hx = h.x; m.hy = h.y; m.x ??= h.x; m.y ??= h.y; m.r = P.tray.g * .5; }
    if (Q.phase === 'yer') { if (Q.t > 1.5) this.blocksHelp(); return; }
    if (Q.phase !== 'oyna') { if (Q.t > (Q.phase === 'son' ? 2.4 : 3) && !Q.over) { if (Q.phase === 'bitti' && Q.L.pils && Q.round < Q.L.pils.length - 1) this.blocksStart(); else { Q.over = true; this.finish(); } } return; }
    const had = this.chosen, hs = hands.filter(h => !h.lost);
    for (const d of this.carry(dt, hs, this.blocksHand())) {
      const m = d.thing, tap = m === had, at = tap ? d : { x: d.x, y: d.y - this.blocksLift(m, P) }, q = this.blocksNear(m, at, P, tap);
      if (q) { this.blocksPut(m, q); if (Q.phase !== 'oyna') return; } else if (this.blocksOver(at, P)) { Q.no = 0; this.say('miss', .4); if (tap) this.chosen = m; }
    }
    const m = this.blocksHeld(), up = m && this.grips.has(m); Q.over_ = up ? this.blocksNear(m, { x: m.x, y: m.y - this.blocksLift(m, P) }, P) : null; Q.will = Q.over_ ? (() => { const B = [...Q.B]; for (const i of Q.over_.at) B[i] = 9; return new Set(fullLines(B, Q.L.n).flat()); })() : null;
    // Dokunarak seçilen parçanın sığdığı bütün kareler yanar.
    Q.fits = m && !up ? [...new Set(places(Q.B, Q.L.n, m).flatMap(q => q.at))] : null;
    Q.idle = this.grips.size ? 0 : Q.idle + dt; if (Q.idle > Q.L.hint && !Q.tip) { const b = best(Q.B, Q.L.n, this.blocksHand()); Q.tip = b && { m: b.p, at: b.at }; }
  },
  blocksHeld() { const h = this.blocksHand(); return h.find(m => this.carried(m)) || (h.includes(this.chosen) ? this.chosen : null); },
  blocksWord() {
    const Q = this.blocks_, w = T.blocksWords; if (Q.phase === 'son') return w[6]; if (Q.phase === 'yer' || Q.helped < 1.6) return w[5]; if (Q.phase === 'bitti') return w[Q.L.pils && Q.round < Q.L.pils.length - 1 ? 7 : 8];
    if (Q.no < 1.8) return w[4]; if (Q.won < 1.8) return Q.many > 1 ? w[3].replace('{n}', Q.many) : w[2]; if (Q.tip) return w[10]; const m = this.blocksHeld(); if (m) return w[this.grips?.has(m) ? 9 : 12]; return Q.L.pils && !Q.lines && Q.t > 5 ? w[11] : w[this.touch ? 1 : 0];
  },
  blocksCount() { const Q = this.blocks_; return Q.goal ? `${Math.min(Q.count, Q.goal)}/${Q.goal}` : ''; },

  // ---- çizim
  blocksDraw(x) {
    const Q = this.blocks_; if (!Q || this.over) return; const { W, H } = this, P = this.blocksPlace(), t = this.clock, cam = !this.touch, held = this.blocksHeld(), S = this.blocksScene(P); x.save(); x.lineCap = x.lineJoin = 'round';
    if (S) { const now = performance.now(), art = S.render({ Q, held, up: held && this.grips?.has(held), lift: held ? this.blocksLift(held, P) : 0, t, dt: Math.min(.1, (now - (this.blocksLast || now)) / 1000) }); this.blocksLast = now; if (cam) { x.fillStyle = '#1b2a2e50'; x.fillRect(0, 0, W, H); } x.globalAlpha = cam ? .84 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.blocksFlat(x, Q, P, t, cam, held);
    const n = this.blocksCount(), c = Q.no < 1.8 || Q.phase === 'son' ? '#ffd0d6' : Q.tip || Q.won < 1.8 ? '#ffe14d' : '#fff'; if (n && P.count) { const { x: X, y: Y, z } = P.count; if (Q.L.pils) x.drawImage(sticker('pil'), X - z * 2.1, Y - z * .8, z * 1.6, z * 1.6); boardText(x, n, { x: X + (Q.L.pils ? z * .5 : 0), y: Y, z, w: W * .15, lines: 1 }, '#ffe14d'); }
    boardText(x, n && !P.count ? `${n}  ${this.blocksWord()}` : this.blocksWord(), P.text, c); x.restore();
  },
  // Sahne açılamazsa düz çizim.
  blocksFlat(x, Q, P, t, cam, held) {
    const { W, H } = this, { n, s } = P; x.save(); x.globalAlpha *= cam ? .35 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f6f8a'); g.addColorStop(1, '#2f7a45'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore();
    x.save(); x.globalAlpha *= cam ? .8 : 1; x.beginPath(); x.roundRect(P.x - s * .15, P.y - s * .15, P.w + s * .3, P.w + s * .3, s * .2); x.fillStyle = '#54301a'; x.fill(); const ghost = Q.over_?.at || Q.tip?.at || [], fits = ghost.length ? [] : Q.fits || [];
    Q.B.forEach((v, i) => { const X = P.x + (i % n + .5) * s, Y = P.y + ((i / n | 0) + .5) * s; x.fillStyle = ghost.includes(i) ? Q.over_ ? '#4dff7c' : '#ffe14d' : fits.includes(i) ? '#8fd07c' : '#c99a5e'; x.fillRect(X - s * .47, Y - s * .47, s * .94, s * .94); if (v) drawBlock(x, X, Y, s, v - 1, Q.pil.has(i)); if (v && Q.will?.has(i)) { x.fillStyle = '#ffffff70'; x.fillRect(X - s * .47, Y - s * .47, s * .94, s * .94); } });
    for (const f of Q.fly) { const p = this.blocksAt(f.i, P), k = 1 - Math.max(0, f.t) / .9; drawBlock(x, p.x, p.y - (1 - k) * s, s * k, f.c, f.pil); }
    for (const m of this.blocksHand()) { const on = this.grips?.has(m), q = on ? s : Math.min(P.tray.g * .92 / Math.max(3, m.w, m.h), s * .8) * (m === held ? 1.12 : 1), Y = m.y - (on ? this.blocksLift(m, P) : 0); for (const [r, c] of m.cells) drawBlock(x, m.x + (c - (m.w - 1) / 2) * q, Y + (r - (m.h - 1) / 2) * q, q, m.c); } x.restore();
  },
});
