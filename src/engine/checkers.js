// Dama: taş çimdikle tutulur, çaprazdaki kareye bırakılır. Rakip taşın üstünden atlayan onu alır.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './carry.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', TEAM = [['#2f86ff', '#1356c9', '#8cc4ff'], ['#ff4d5f', '#bd1e3c', '#ffa9b0']], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
export const WIN = 5, TIE = 2, QUIET = 40;
// n: tahtanın kenarı, rows: her tarafın taş sırası, deep: robotun kaç hamle ileriye baktığı, slip: rastgele oynama payı.
export const RULES = { kolay: { n: 6, rows: 2, deep: 1, slip: .35 }, orta: { n: 8, rows: 3, deep: 3, slip: .1 }, zor: { n: 8, rows: 3, deep: 7, slip: 0 }, iki: { n: 8, rows: 3 } };
GAMES.push({ id: 'checkers', icon: 'dama', art: ['s-tac', 'robot-dusun', 'robot-sevinc', 'robot-uzgun'], front: true, load: root => import('./checkers3d.js').then(m => m.open(root)), modes: [{ id: 'kolay', stars: [4, 8, 11] }, { id: 'orta', stars: [6, 12, 17] }, { id: 'zor', stars: [6, 12, 17] }, { id: 'iki', stars: [5, 9, 12] }] });
SPRITES.push('dama');

// ---- kurallar. Tahta n x n sayıdır: 0 boş, 1 ve 2 aşağıdaki oyuncunun taşı ile daması, -1 ve -2 yukarıdakinin.
export function setup(n, rows) { return Array.from({ length: n * n }, (_, i) => { const r = i / n | 0, c = i % n; return (r + c) % 2 === 0 ? 0 : r < rows ? -1 : r >= n - rows ? 1 : 0; }); }
const sign = side => side ? -1 : 1;
// Bir taşın tek adımları. eat: atlanan taşın karesi ya da -1. Taş ileri, dama dört çapraza gider.
export function steps(B, n, i, jumps) {
  const v = B[i], s = Math.sign(v), r = i / n | 0, c = i % n, out = []; if (!v) return out;
  for (const dr of Math.abs(v) === 2 ? [-1, 1] : [-s]) for (const dc of [-1, 1]) {
    const k = jumps ? 2 : 1, R = r + dr * k, C = c + dc * k; if (R < 0 || C < 0 || R >= n || C >= n || B[R * n + C]) continue;
    if (!jumps) out.push({ from: i, to: R * n + C, eat: -1 }); else { const m = (r + dr) * n + c + dc; if (Math.sign(B[m]) === -s) out.push({ from: i, to: R * n + C, eat: m }); }
  } return out;
}
// Sırası gelenin yapabileceği adımlar. Alacak taş varsa almak zorunludur; chain: atlamayı sürdüren taş.
export function legal(B, n, side, chain = -1) { if (chain >= 0) return steps(B, n, chain, true); const mine = B.flatMap((v, i) => Math.sign(v) === sign(side) ? [i] : []), eat = mine.flatMap(i => steps(B, n, i, true)); return eat.length ? eat : mine.flatMap(i => steps(B, n, i, false)); }
// Adımı oynar. on: aynı taş atlamaya devam eder mi; crown: dama oldu mu (dama olunca sıra biter).
export function play(B, n, m) { const D = [...B], v = D[m.from], r = m.to / n | 0, crown = Math.abs(v) === 1 && r === (v > 0 ? 0 : n - 1); D[m.from] = 0; D[m.to] = crown ? v * 2 : v; if (m.eat >= 0) D[m.eat] = 0; return { B: D, crown, on: m.eat >= 0 && !crown && steps(D, n, m.to, true).length > 0 }; }
// Bütün bir sıra: art arda atlamalar tek hamledir.
export function turns(B, n, side, chain = -1) { return legal(B, n, side, chain).flatMap(m => { const P = play(B, n, m); return P.on ? turns(P.B, n, side, m.to).map(t => ({ path: [m, ...t.path], B: t.B })) : [{ path: [m], B: P.B }]; }); }
export function worth(B, n, side) { let s = 0; B.forEach((v, i) => { if (!v) return; const r = i / n | 0, c = i % n, up = v > 0 ? n - 1 - r : r, mid = 1 - Math.abs(c - (n - 1) / 2) / (n / 2); s += Math.sign(v) * (Math.abs(v) === 2 ? 17 + mid : 10 + up * .35 + mid * .5 + (up === 0 ? .8 : 0)); }); return s * sign(side); }
let ends = 0;
function look(B, n, side, deep, a, b) {
  const list = turns(B, n, side); if (!list.length) return -900 - deep; if (deep <= 0 && list[0].path[0].eat < 0 || deep < -6 || performance.now() > ends) return worth(B, n, side);
  if (list.length > 1) list.sort((p, q) => q.path.length - p.path.length); for (const m of list) { const v = -look(m.B, n, 1 - side, deep - 1, -b, -a); if (v > a) a = v; if (a >= b) break; } return a;
}
// Robotun hamlesi: adım adım derinleşir, süre dolunca elindeki en iyi hamleyi oynar.
export function robotTurn(mode, B, n, side, time = 90) {
  const R = RULES[mode] || RULES.orta; let list = mixed(turns(B, n, side)); if (list.length < 2 || Math.random() < R.slip) return list[0]; ends = performance.now() + time; let best = list[0];
  for (let d = 1; d <= R.deep; d++) { let a = -1e9; const got = []; for (const m of list) { const v = -look(m.B, n, 1 - side, d - 1, -1e9, -a); got.push([v, m]); if (v > a) a = v; if (performance.now() > ends) break; } if (performance.now() > ends && d > 1) break; got.sort((p, q) => q[0] - p[0]); best = got[0][1]; list = got.map(g => g[1]); } return best;
}

// ---- çizim. Taş 100 birimlik kutuda, ortası 0,0.
export function drawPiece(x, side, king, X, Y, s, lift = 0) {
  const [a, b, l] = TEAM[side]; x.save(); x.translate(X, Y); x.scale(s / 100, s / 100); x.lineJoin = 'round'; if (lift) { x.beginPath(); x.ellipse(0, 26 + lift * 14, 40, 24, 0, 0, TAU); x.fillStyle = '#0b062055'; x.fill(); }
  x.beginPath(); x.arc(0, 8, 42, 0, TAU); x.fillStyle = b; x.fill(); x.strokeStyle = INK; x.lineWidth = 6; x.stroke(); x.beginPath(); x.arc(0, -2, 42, 0, TAU); x.fillStyle = a; x.fill(); x.lineWidth = 4; x.stroke();
  x.beginPath(); x.arc(0, -2, 30, 0, TAU); x.strokeStyle = b; x.lineWidth = 5; x.stroke(); x.beginPath(); x.arc(0, -2, 36, 3.5, 4.9); x.strokeStyle = l; x.lineWidth = 5; x.lineCap = 'round'; x.stroke();
  if (king) { x.beginPath(); for (const p of [[-21, 13], [-24, -14], [-11, -3], [0, -21], [11, -3], [24, -14], [21, 13]]) x.lineTo(...p); x.closePath(); x.fillStyle = '#ffcb2e'; x.fill(); x.strokeStyle = INK; x.lineWidth = 4.5; x.stroke(); }
  // Renkten başka ayırt edici: biri yıldızlı, öbürü halkalı.
  else if (side) { x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 16, t = i * TAU / 10 - TAU / 4; x.lineTo(Math.cos(t) * r, -2 + Math.sin(t) * r); } x.closePath(); x.fillStyle = l; x.fill(); } else { x.beginPath(); x.arc(0, -2, 13, 0, TAU); x.strokeStyle = l; x.lineWidth = 7; x.stroke(); }
  x.restore();
}
export function drawBoard(x, X, Y, s, n, a = 1, [dark, light, rim] = ['#3f7f5f', '#fbeccb', '#a5633a']) { x.save(); const m = s * .24, w = s * n; x.globalAlpha *= a; x.beginPath(); x.roundRect(X - m, Y - m, w + 2 * m, w + 2 * m, s * .28); x.fillStyle = rim; x.fill(); x.strokeStyle = INK; x.lineWidth = s * .07; x.stroke(); for (let i = 0; i < n * n; i++) { const r = i / n | 0, c = i % n; x.fillStyle = (r + c) % 2 ? dark : light; x.fillRect(X + c * s, Y + r * s, s + .5, s + .5); } x.restore(); }

// Tahta, oyuncu kutuları ve yazının yeri; satranç da kullanır.
export function boardPlace({ U, W, H, touch }, n) {
  const wide = W > H, slim = H > W * 1.5;
  // Kamerada alt ortada kayıt düğmesi durur; tahta onun üstünde biter.
  if (wide) { const cam = !touch, s = Math.min(H * (cam ? .835 : .9), W * .5) / (n + .5), w = s * n, x = W * .375 - w / 2; return { s, n, w, x, y: H * (cam ? .447 : .5) - w / 2, chips: { x: W * .775, y: H * .43, h: Math.min(H * .11, W * .06) }, text: { x: W * .775, y: H * .64, z: H * .05, w: W * .23, lines: 4 } }; }
  const top = U * (slim ? .62 : .5), end = H - U * (slim ? .3 : .23), s = Math.min(end - top, W * .95) / (n + .5), w = s * n; return { s, n, w, x: (W - w) / 2, y: top + s * .25 + (slim ? (end - top - w - s * .5) * .35 : 0), chips: { x: W * .5, y: U * (slim ? .45 : .385), h: U * .085 }, text: { x: W * .5, y: U * (slim ? .55 : .46), z: U * .047, w: W * .94, lines: 1 } };
}
// Yazı dar yerde satırlara bölünür; satır sayısı yetmezse harfler küçülür.
export function boardText(x, str, L, color = '#fff') {
  let z = L.z, rows; const wide = v => x.measureText(v).width || 1;
  for (;; z *= .92) { x.font = `800 ${z}px ${FONT}`; rows = ['']; for (const w of L.lines > 1 ? str.split(' ') : [str]) { const v = rows.at(-1) ? rows.at(-1) + ' ' + w : w; if (rows.at(-1) && wide(v) > L.w) rows.push(w); else rows[rows.length - 1] = v; } if (z < L.z * .45 || rows.length <= L.lines && rows.every(r => wide(r) <= L.w)) break; }
  x.textAlign = 'center'; x.textBaseline = 'middle'; rows.forEach((r, i) => { const Y = L.y + (i - (rows.length - 1) / 2) * z * 1.2; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(r, L.x, Y); x.fillStyle = color; x.fillText(r, L.x, Y); });
}

Object.assign(Game.prototype, {
  checkersPlace() { return boardPlace(this, RULES[this.mode.id].n); },
  // Üç boyutlu sahne varsa kare onun ekrandaki yeridir; man: taşın gövdesi, tutulacak yer.
  checkersAt(i, P = this.checkersPlace(), man = false) { const S = this.view?.scene; if (S?.seat) { S.seat(P, this.W, this.H, !this.touch); return S.see(i, man); } return { x: P.x + (i % P.n + .5) * P.s, y: P.y + ((i / P.n | 0) + .5) * P.s }; },
  checkersMine() { const Q = this.checkers_; return Q.phase === 'oyun' && Q.t > .4 && Q.busy <= 0 && (this.mode.id === 'iki' || Q.turn === 0); },
  checkersMoves() { const Q = this.checkers_; return Q.moves ||= legal(Q.B, Q.n, Q.turn, Q.chain); },
  // Sayı tuşları: önce oynayabilen taşlar, taş seçilince gidebileceği kareler.
  checkersSpots() { const Q = this.checkers_; if (!Q || !this.checkersMine()) return []; const M = this.checkersMoves(), P = this.checkersPlace(), c = this.chosen; return (c ? M.filter(m => m.from === c.at).map(m => m.to) : [...new Set(M.map(m => m.from))]).map(i => ({ ...this.checkersAt(i, P), i, r: P.s * .5 })); },
  checkersDeal() { const R = RULES[this.mode.id], B = setup(R.n, R.rows); this.checkers_ = { n: R.n, B, men: B.flatMap((v, at) => v ? [{ at, v, fixed: true }] : []), turn: this.duel?.first === false ? 1 : 0, chain: -1, moves: null, got: [0, 0], quiet: 0, plan: null, think: 0, busy: 0, idle: 0, again: 9, crown: 9, no: 9, gone: [], phase: 'oyun', t: 0, over: false }; },
  checkers(dt, hands) {
    this.stars = this.mode.stars; if (!this.checkers_) this.checkersDeal(); const Q = this.checkers_, P = this.checkersPlace(), duo = this.mode.id === 'iki'; Q.t += dt; Q.again += dt; Q.crown += dt; Q.no += dt; Q.busy -= dt; Q.gone = Q.gone.filter(g => (g.t += dt) < .5);
    for (const m of Q.men) { const a = this.checkersAt(m.at, P, true); m.hx = a.x; m.hy = a.y; m.r = P.s * .5; m.x ??= a.x; m.y ??= a.y; }
    const mine = this.checkersMine(), M = mine ? this.checkersMoves() : []; for (const m of Q.men) m.fixed = !M.some(v => v.from === m.at);
    // Taşlar kendi yerlerine süzülür; bırakılan taş en yakın uygun kareye oturur.
    for (const d of this.carry(dt, mine ? hands.filter(h => !h.lost) : [], Q.men)) {
      const to = M.filter(m => m.from === d.thing.at).map(m => [Math.hypot(this.checkersAt(m.to, P).x - d.x, this.checkersAt(m.to, P).y - d.y), m]).sort((a, b) => a[0] - b[0])[0]; if (to && to[0] < P.s * .75) { this.checkersStep(to[1]); return; }
      const back = this.checkersAt(d.thing.at, P, true); if (Math.hypot(back.x - d.x, back.y - d.y) > P.s * .75) { Q.no = 0; this.say('miss', .4); }
    }
    if (Q.phase === 'bitti') { if (Q.t > 3.2 && !Q.over) { Q.over = true; this.finish(); } return; }
    if (duo || Q.turn === 0) { Q.idle = this.grips?.size ? 0 : Q.idle + dt; return; }
    if (Q.busy > 0) return;
    // Online maçta rakip kendi tahtasını alttan görür: kareler yarım tur dönüktür.
    const d = this.duel?.take(); if (d === null) return; if (d !== undefined) { const turn = i => Q.n * Q.n - 1 - i, m = this.checkersMoves().find(m => m.from === turn(d >> 6) && m.to === turn(d & 63)); if (m) this.checkersStep(m); else this.duel.gone(); return; }
    if (!Q.plan) { if ((Q.think += dt) < .7) return; Q.plan = Q.chain >= 0 ? [this.checkersMoves()[0]] : [...robotTurn(this.mode.id, Q.B, Q.n, 1).path]; } this.checkersStep(Q.plan.shift());
  },
  checkersStep(m) {
    const Q = this.checkers_, who = Q.turn, duo = this.mode.id === 'iki', R = play(Q.B, Q.n, m), man = Q.men.find(v => v.at === m.from), p = this.checkersAt(m.to); Q.B = R.B; man.at = m.to; man.v = R.B[m.to]; Q.moves = null; Q.idle = 0; Q.think = 0; Q.busy = who && !duo ? .5 : .25; if (!who) this.duel?.put(m.from << 6 | m.to); Q.last = m; this.chosen = null; Q.quiet++; this.say('tick', .9);
    if (m.eat >= 0) { const e = Q.men.find(v => v.at === m.eat), a = this.checkersAt(m.eat, undefined, true); Q.men.splice(Q.men.indexOf(e), 1); Q.gone.push({ x: a.x, y: a.y, v: e.v, t: 0 }); Q.got[who]++; Q.quiet = 0; this.burst(a.x, a.y, TEAM[1 - who][0], 14, .8); this.say('pop'); if (duo) this.score = Math.max(...Q.got); else if (!who) this.gain(1, a.x, a.y); }
    if (R.crown) { Q.crown = 0; Q.quiet = 0; this.burst(p.x, p.y, '#ffcb2e', 18, .9); this.chime(9, .5); }
    if (R.on) { Q.chain = m.to; Q.again = 0; return; } Q.chain = -1; Q.plan = null; Q.turn = 1 - who;
    const stuck = !this.checkersMoves().length; if (!stuck && Q.quiet < QUIET) return;
    // Oynayacak yeri kalmayan kaybeder. Uzun süre taş alınmazsa taşı çok olan kazanır, eşitse berabere biter.
    const sum = Q.B.reduce((s, v) => s + v, 0); Object.assign(Q, { phase: 'bitti', t: 0, won: stuck ? who : sum > 0 ? 0 : sum < 0 ? 1 : -1 }); if (duo || Q.won === 0) { this.confetti(); this.say('star'); } else this.say(Q.won < 0 ? 'tick' : 'miss', .6); if (!duo && Q.won < 1) { this.gain(Q.won ? TIE : WIN, this.W / 2, this.H / 2); if (!Q.won) this.bestSeries = Math.max(this.bestSeries, ++this.series); }
  },
  checkersMust() { return this.checkersMine() && this.checkersMoves()[0]?.eat >= 0; },
  // İpucu: kolay sürümde uzun beklenince iyi bir taş parlar.
  checkersHint() { const Q = this.checkers_; if (this.mode.id !== 'kolay' || !this.checkersMine() || Q.idle < 8) return -1; return Q.tip?.B === Q.B ? Q.tip.at : (Q.tip = { B: Q.B, at: robotTurn('orta', Q.B, Q.n, 0, 30).path[0].from }).at; },
  checkersWord() { const Q = this.checkers_, w = T.checkersWords, duo = this.mode.id === 'iki', d = this.duel?.word(Q.phase === 'bitti' ? Q.won : null, Q.turn === 1); if (d) return d; if (Q.phase === 'bitti') return w[Q.won < 0 ? 6 : (duo ? 9 : 4) + Q.won]; if (Q.crown < 1.8) return w[11]; if (!duo && Q.turn) return w[1]; if (Q.chain >= 0) return w[3]; if (this.checkersMust()) return w[2]; return w[duo ? 7 + Q.turn : 0]; },

  // ---- çizim
  checkersDraw(x) {
    const Q = this.checkers_; if (!Q || this.over) return; const { U, W, H } = this, P = this.checkersPlace(), { s } = P, t = this.clock, cam = !this.touch, duo = this.mode.id === 'iki', mine = this.checkersMine(), M = mine ? this.checkersMoves() : [], must = this.checkersMust(), hint = this.checkersHint(), held = Q.men.find(m => this.carried(m)) || this.chosen;
    const scene = this.view?.scene; x.save(); x.lineCap = x.lineJoin = 'round';
    if (scene?.seat) {
      this.checkersAt(0, P); const now = performance.now(), art = scene.render({ Q, held, mine, moves: M, must, hint, duo, t, dt: Math.min(.1, (now - (this.checkersLast || now)) / 1000) }); this.checkersLast = now; if (cam) { x.fillStyle = '#1b2a2e60'; x.fillRect(0, 0, W, H); } x.globalAlpha = cam ? .82 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1;
    } else this.checkersFlat(x, { Q, P, s, t, cam, mine, held, hint, must, M });
    // Oyuncular ve aldıkları taş sayısı; sırası gelen büyür.
    const C = P.chips; for (const w of [0, 1]) { const on = Q.phase === 'bitti' ? Q.won === w : Q.turn === w, h = C.h * (on ? 1.08 + .03 * Math.sin(t * 6) : .86), bw = h * 2, X = C.x + (w ? 1 : -1) * C.h * 1.16; x.save(); x.globalAlpha *= on ? 1 : .7; x.beginPath(); x.roundRect(X - bw / 2, C.y - h / 2, bw, h, h / 2); x.fillStyle = TEAM[w][1]; x.fill(); x.strokeStyle = on ? '#fff' : INK; x.lineWidth = U * .006; x.stroke(); if (w && !duo) { const im = Q.phase === 'bitti' ? Q.won === 1 ? 'robot-sevinc' : 'robot-uzgun' : 'robot-dusun'; x.drawImage(sticker(im), X - bw * .5, C.y - h * .62, h * 1.15, h * 1.15); } else drawPiece(x, w, false, X - bw * .24, C.y, h * .84); x.font = `800 ${h * .66}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(String(Q.got[w]), X + bw * .24, C.y + h * .04); x.restore(); }
    boardText(x, this.checkersWord(), P.text, Q.no < 1 ? '#ffd0d6' : '#fff'); x.restore();
  },
  // Sahne açılamazsa düz çizim.
  checkersFlat(x, { Q, P, s, t, cam, mine, held, hint, must, M }) {
    const { W, H } = this;
    const ring = (X, Y, r, c, w, a = 1) => { x.save(); x.globalAlpha *= a; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.strokeStyle = c; x.lineWidth = w; x.stroke(); x.restore(); };
    x.save(); x.globalAlpha *= cam ? .38 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5b3bb8'); g.addColorStop(1, '#1d7a8c'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); drawBoard(x, P.x, P.y, s, P.n, cam ? .62 : 1);
    if (Q.last) for (const i of [Q.last.from, Q.last.to]) { const p = this.checkersAt(i, P); x.fillStyle = '#ffe14d38'; x.fillRect(p.x - s / 2, p.y - s / 2, s, s); }
    const aims = held ? M.filter(m => m.from === held.at) : []; for (const m of aims) { const p = this.checkersAt(m.to, P); x.beginPath(); x.arc(p.x, p.y, s * (.2 + .03 * Math.sin(t * 6)), 0, TAU); x.fillStyle = '#ffe14d'; x.fill(); x.strokeStyle = INK; x.lineWidth = s * .05; x.stroke(); }
    // Oynayabilen taşların çevresi parlar; almak zorunluysa halka sarıdır.
    const list = [...Q.men].sort((a, b) => (a === held) - (b === held) || (a.at === Q.last?.to) - (b.at === Q.last?.to)); for (const m of list) { const up = m === held, can = mine && !m.fixed, z = s * .84 * (up ? 1.14 : 1), won = Q.phase === 'bitti' && Q.won === (m.v > 0 ? 0 : 1), Y = m.y - (won ? Math.abs(Math.sin(t * 5 + m.at)) * s * .1 : 0); drawPiece(x, m.v > 0 ? 0 : 1, Math.abs(m.v) === 2, m.x, Y, z, up ? 1 : 0); if (can && !up) ring(m.x, Y - z * .02, z * .47, hint === m.at || must ? '#ffe14d' : '#ffffff', s * (hint === m.at ? .1 : .06), hint === m.at ? .6 + .4 * Math.sin(t * 8) : must ? .95 : .7); }
    for (const e of Q.gone) { const k = e.t / .5; x.save(); x.globalAlpha *= 1 - k; drawPiece(x, e.v > 0 ? 0 : 1, Math.abs(e.v) === 2, e.x, e.y - k * s * .5, s * .84 * (1 + k * .4)); x.restore(); }
  },
});
