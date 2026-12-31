// Satranç: taş çimdikle tutulur, gidebileceği kareler parlar. Kurallar ve robot chess-rules.js içindedir.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './carry.js';
import { boardPlace, boardText, drawBoard } from './checkers.js';
import { inCheck, keyOf, legal, make, robotMove, start, thinker, verdict, WORTH } from './chess-rules.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', TEAM = [['#fff4dc', '#e0bd8a', '#a5713f'], ['#7a55e0', '#4c2fa6', '#c9b4ff']], WOOD = ['#5b8fc9', '#eaf3ff', '#2d4f86'], MODES = ['s1', 's2', 's3', 's4', 's5', 'iki'];
export const WIN = 10, TIE = 5;
GAMES.push({ id: 'chess', icon: 'satranc', art: ['robot-dusun', 'robot-sevinc', 'robot-uzgun', 'robot-merhaba'], front: true, load: root => import('./chess3d.js').then(m => m.open(root)), modes: MODES.map(id => ({ id, stars: id === 'iki' ? [8, 16, 26] : [6, 16, 28] })) });
SPRITES.push('satranc');

// ---- taşlar: 100 birimlik kutuda, ortası 0,0. kind: 1 piyon, 2 at, 3 fil, 4 kale, 5 vezir, 6 şah.
const BODY = { 1: 'M-15 30 Q-7 12 -8 -2 L8 -2 Q7 12 15 30 Z', 2: 'M-20 30 Q-22 12 -5 -2 Q-13 3 -21 6 Q-33 5 -31 -7 Q-23 -21 -11 -30 L-10 -43 L3 -34 Q29 -24 23 30 Z', 3: 'M-17 30 Q-8 16 -9 2 L9 2 Q8 16 17 30 Z', 4: 'M-22 30 L-17 -10 L17 -10 L22 30 Z', 5: 'M-20 30 L-12 -4 L12 -4 L20 30 Z', 6: 'M-20 30 L-13 -2 L13 -2 L20 30 Z' };
const HEAD = { 3: 'M0 -38 Q21 -20 13 0 L-13 0 Q-21 -20 0 -38 Z', 4: 'M-24 -10 L-24 -37 L-12 -37 L-12 -28 L-6 -28 L-6 -37 L6 -37 L6 -28 L12 -28 L12 -37 L24 -37 L24 -10 Z', 5: 'M-14 -4 L-28 -31 L-13 -19 L-9 -38 L0 -21 L9 -38 L13 -19 L28 -31 L14 -4 Z', 6: 'M-15 -2 Q-33 -26 -14 -30 Q-2 -30 0 -18 Q2 -30 14 -30 Q33 -26 15 -2 Z' };
const PATHS = {};
export function drawMan(x, side, kind, X, Y, s, lift = 0) {
  const [a, b, l] = TEAM[side]; x.save(); x.translate(X, Y); x.scale(s / 100, s / 100); x.lineJoin = x.lineCap = 'round'; x.beginPath(); x.ellipse(0, 40 + lift * 12, 32, 9, 0, 0, TAU); x.fillStyle = '#0b062040'; x.fill();
  const part = d => { const p = PATHS[d] ||= new Path2D(d); x.strokeStyle = INK; x.lineWidth = 9; x.stroke(p); x.fillStyle = a; x.fill(p); }, ball = (X, Y, r, f = a) => { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.strokeStyle = INK; x.lineWidth = 9; x.stroke(); x.fillStyle = f; x.fill(); }, line = (p, f, w) => { x.beginPath(); p.forEach(q => x.lineTo(...q)); x.strokeStyle = f; x.lineWidth = w; x.stroke(); };
  if (kind === 6) { line([[0, -26], [0, -46]], INK, 13); line([[-8, -38], [8, -38]], INK, 13); } if (kind === 1) ball(0, -17, 15); if (kind === 3) ball(0, -40, 5); part(BODY[kind]); if (HEAD[kind]) part(HEAD[kind]);
  if (kind === 6) { line([[0, -28], [0, -46]], '#ffcb2e', 5.5); line([[-8, -38], [8, -38]], '#ffcb2e', 5.5); line([[0, -16], [0, -5]], b, 4); } if (kind === 5) for (const [u, v] of [[-28, -33], [-9, -40], [9, -40], [28, -33]]) ball(u, v, 4, '#ffcb2e'); if (kind === 3) line([[3, -28], [-3, -14]], INK, 4.5);
  if (kind === 1) { x.beginPath(); x.arc(0, -17, 15, 0, TAU); x.fillStyle = a; x.fill(); } if (kind === 2) { x.beginPath(); x.arc(-9, -17, 3.6, 0, TAU); x.fillStyle = INK; x.fill(); line([[9, -24], [15, -10], [15, 4]], b, 5); line([[-26, -3], [-24, -3]], INK, 3.5); }
  x.beginPath(); x.roundRect(-28, 27, 56, 13, 5); x.strokeStyle = INK; x.lineWidth = 9; x.stroke(); x.fillStyle = b; x.fill(); if (kind !== 2) line([[-11, kind === 4 ? -3 : 3], [11, kind === 4 ? -3 : 3]], b, 6); line([[-7, 20], [-4.5, 11]], side ? l : '#fff', 4); x.restore();
}
const side = v => v > 0 ? 0 : 1;

Object.assign(Game.prototype, {
  chessPlace() { return boardPlace(this, 8); },
  // Üç boyutlu sahne varsa kare onun ekrandaki yeridir; man: taşın gövdesi, tutulacak yer.
  chessAt(i, P = this.chessPlace(), man = false) { const S = this.view?.scene; if (S?.see) { S.build(P, this.W, this.H, !this.touch); return S.see(i, man ? .8 : 0); } return { x: P.x + (i % 8 + .5) * P.s, y: P.y + ((i >> 3) + .5) * P.s }; },
  chessMine() { const Q = this.chess_; return Q.phase === 'oyun' && Q.t > .4 && Q.busy <= 0 && (this.mode.id === 'iki' || Q.S.turn > 0); },
  chessSpots() { const Q = this.chess_; if (!Q || !this.chessMine()) return []; const P = this.chessPlace(), c = this.chosen; return (c ? Q.moves.filter(m => m.from === c.at).map(m => m.to) : [...new Set(Q.moves.map(m => m.from))]).map(i => ({ ...this.chessAt(i, P), i, r: P.s * .5 })); },
  chessSet(S) { const o = this.chess_, seen = o?.seen || new Map(), k = keyOf(S); seen.set(k, (seen.get(k) || 0) + 1); Object.assign(this.chess_ ||= { got: [0, 0], gone: [], phase: 'oyun', t: 0, no: 9, crown: 9, busy: 0, idle: 0, over: false }, { S, seen, moves: legal(S), check: inCheck(S), think: 0, mind: null }); },
  chessDeal() { const S = start(); if (this.duel?.first === false) S.turn = -1; this.chess_ = null; this.chessSet(S); this.chess_.men = S.B.flatMap((v, at) => v ? [{ at, v, fixed: true }] : []); },
  chess(dt, hands) {
    this.stars = this.mode.stars; if (!this.chess_) this.chessDeal(); const Q = this.chess_, P = this.chessPlace(), duo = this.mode.id === 'iki'; Q.t += dt; Q.no += dt; Q.crown += dt; Q.busy -= dt; Q.gone = Q.gone.filter(g => (g.t += dt) < .5);
    const mine = this.chessMine(), M = mine ? Q.moves : []; for (const m of Q.men) { const a = this.chessAt(m.at, P, true); m.hx = a.x; m.hy = a.y; m.r = P.s * .5; m.x ??= a.x; m.y ??= a.y; m.fixed = !M.some(v => v.from === m.at); }
    // Seçili taşın gideceği kareye dokunmak, o kareye taşan başka taşa dokunmaktan önce gelir.
    const c = mine && this.touch && this.chosen, tap = c && hands.find(h => h.tap)?.l[8], aim = tap && M.filter(m => m.from === c.at).map(m => [m, this.chessAt(m.to, P)]).find(([, a]) => Math.hypot(a.x - tap.x, a.y - tap.y) < P.s * .42); if (aim) { this.chessMove(aim[0]); return; }
    for (const d of this.carry(dt, mine ? hands.filter(h => !h.lost) : [], Q.men)) {
      const to = M.filter(m => m.from === d.thing.at).map(m => [Math.hypot(this.chessAt(m.to, P).x - d.x, this.chessAt(m.to, P).y - d.y), m]).sort((a, b) => a[0] - b[0])[0]; if (to && to[0] < P.s * .7) { this.chessMove(to[1]); return; }
      const back = this.chessAt(d.thing.at, P); if (Math.hypot(back.x - d.x, back.y - d.y) > P.s * .7) { Q.no = 0; this.say('miss', .4); }
    }
    if (Q.phase === 'bitti') { if (Q.t > 3.6 && !Q.over) { Q.over = true; this.finish(); } return; } if (duo || Q.S.turn > 0) { Q.idle = this.grips?.size ? 0 : Q.idle + dt; return; }
    if (Q.busy > 0) return;
    // Online maçta herkes kendi taşlarını altta görür; tahta dikine aynalanır, vezir ve şah aynı sütunda kalır.
    const d = this.duel?.take(); if (d === null) return; if (d !== undefined) { const m = Q.moves.find(m => m.from === (d >> 6 ^ 56) && m.to === (d & 63 ^ 56)); if (m) this.chessMove(m); else this.duel.gone(); return; }
    Q.think += dt; Q.best ||= (Q.mind ||= thinker(Q.S, MODES.indexOf(this.mode.id), Q.seen))(9); if (Q.best && Q.think > .8) { const m = Q.best; Q.best = null; this.chessMove(m); }
  },
  chessMove(m) {
    const Q = this.chess_, who = side(Q.S.turn), duo = this.mode.id === 'iki', man = Q.men.find(v => v.at === m.from), was = man.v, N = make(Q.S, m), p = this.chessAt(m.to); Q.busy = who && !duo ? .55 : .3; if (!who) this.duel?.put(m.from << 6 | m.to); Q.idle = 0; Q.last = m; this.chosen = null; this.say('tick', .9);
    if (m.eat >= 0) { const e = Q.men.find(v => v.at === m.eat), a = this.chessAt(m.eat), n = WORTH[Math.abs(e.v)]; Q.men.splice(Q.men.indexOf(e), 1); Q.gone.push({ x: a.x, y: a.y, v: e.v, t: 0 }); Q.got[who] += n; this.burst(a.x, a.y, TEAM[1 - who][1], 14, .8); this.say('pop'); if (duo) this.score = Math.max(...Q.got); else if (!who) this.gain(n, a.x, a.y); }
    man.at = m.to; man.v = N.B[m.to]; if (m.rook) Q.men.find(v => v.at === m.rook[0]).at = m.rook[1]; if (man.v !== was) { Q.crown = 0; this.burst(p.x, p.y, '#ffcb2e', 18, .9); this.chime(9, .5); }
    this.chessSet(N); const end = verdict(N, Q.seen, Q.moves); if (!end) { if (Q.check) this.say('whistle', .25); return; }
    Object.assign(Q, { phase: 'bitti', t: 0, end, won: end === 'mat' ? who : -1 }); if (duo || Q.won === 0) { this.confetti(); this.say('star'); } else this.say(Q.won < 0 ? 'tick' : 'miss', .6); if (!duo && Q.won < 1) { this.gain(Q.won ? TIE : WIN, this.W / 2, this.H / 2); if (!Q.won) this.bestSeries = Math.max(this.bestSeries, ++this.series); }
  },
  // İpucu: ilk iki seviyede uzun beklenince iyi bir taş parlar.
  chessHint() { const Q = this.chess_; if (!['s1', 's2'].includes(this.mode.id) || !this.chessMine() || Q.idle < 12) return -1; return Q.tip?.S === Q.S ? Q.tip.at : (Q.tip = { S: Q.S, at: robotMove(Q.S, 2, Q.seen).from }).at; },
  chessHeld() { const Q = this.chess_; return Q.men.find(m => this.carried(m)) || this.chosen; },
  chessWord() { const Q = this.chess_, w = T.chessWords, duo = this.mode.id === 'iki', held = this.chessHeld(), d = this.duel?.word(Q.phase === 'bitti' ? Q.won : null, Q.S.turn < 0); if (d) return d; if (Q.phase === 'bitti') return Q.won < 0 ? w[Q.end === 'pat' ? 6 : 5] : w[(duo ? 9 : 3) + Q.won]; if (Q.crown < 1.8) return w[11]; if (!duo && Q.S.turn < 0) return w[1]; if (held) return T.chessHow[Math.abs(held.v) - 1]; if (Q.check) return w[2]; return w[duo ? 7 + side(Q.S.turn) : 0]; },

  // ---- çizim
  chessDraw(x) {
    const Q = this.chess_; if (!Q || this.over) return; const { U, W, H } = this, P = this.chessPlace(), { s } = P, t = this.clock, cam = !this.touch, duo = this.mode.id === 'iki', mine = this.chessMine(), held = this.chessHeld(), hint = this.chessHint();
    const scene = this.view?.scene; x.save(); x.lineCap = x.lineJoin = 'round';
    if (scene?.see) {
      this.chessAt(0, P); const now = performance.now(), art = scene.render({ Q, held, mine, hint, duo, t, dt: Math.min(.1, (now - (this.chessLast || now)) / 1000) }); this.chessLast = now; if (cam) { x.fillStyle = '#1b2a2e60'; x.fillRect(0, 0, W, H); } x.globalAlpha = cam ? .82 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1;
    } else this.chessFlat(x, { Q, P, s, t, cam, mine, held, hint });
    // Oyuncular ve aldıkları taşların değeri; sırası gelen büyür.
    const C = P.chips; for (const w of [0, 1]) { const on = Q.phase === 'bitti' ? Q.won === w : side(Q.S.turn) === w, h = C.h * (on ? 1.08 + .03 * Math.sin(t * 6) : .86), bw = h * 2, X = C.x + (w ? 1 : -1) * C.h * 1.16; x.save(); x.globalAlpha *= on ? 1 : .7; x.beginPath(); x.roundRect(X - bw / 2, C.y - h / 2, bw, h, h / 2); x.fillStyle = w ? '#4c2fa6' : '#8a6238'; x.fill(); x.strokeStyle = on ? '#fff' : INK; x.lineWidth = U * .006; x.stroke(); if (w && !duo) x.drawImage(sticker(Q.phase === 'bitti' ? Q.won === 1 ? 'robot-sevinc' : 'robot-uzgun' : 'robot-dusun'), X - bw * .5, C.y - h * .62, h * 1.15, h * 1.15); else drawMan(x, w, 6, X - bw * .24, C.y, h * .92); x.font = `800 ${h * .62}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(String(Q.got[w]), X + bw * .24, C.y + h * .04); x.restore(); }
    boardText(x, this.chessWord(), P.text, Q.no < 1 ? '#ffd0d6' : Q.check && Q.phase === 'oyun' ? '#ffe14d' : '#fff'); x.restore();
  },
  // Sahne açılamazsa düz çizim.
  chessFlat(x, { Q, P, s, t, cam, mine, held, hint }) {
    const { W, H } = this, cell = (i, c) => { const p = this.chessAt(i, P); x.fillStyle = c; x.fillRect(p.x - s / 2, p.y - s / 2, s, s); };
    x.save(); x.globalAlpha *= cam ? .38 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#24356f'); g.addColorStop(1, '#0f7f8a'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); drawBoard(x, P.x, P.y, s, 8, cam ? .62 : 1, WOOD);
    if (Q.last) { cell(Q.last.from, '#ffe14d55'); cell(Q.last.to, '#ffe14d77'); } if (Q.check) cell(Q.S.B.indexOf(6 * Q.S.turn), `rgba(255,60,80,${.55 + .25 * Math.sin(t * 7)})`); if (held) cell(held.at, '#3ed35c66');
    const order = [...Q.men].sort((a, b) => (a === held) - (b === held) || a.y - b.y); for (const m of order) { const up = m === held, won = Q.phase === 'bitti' && Q.won === side(m.v), Y = m.y - (won ? Math.abs(Math.sin(t * 5 + m.at)) * s * .1 : 0); if (hint === m.at || mine && Q.check && !m.fixed) { x.beginPath(); x.arc(m.x, m.y, s * .46, 0, TAU); x.fillStyle = `rgba(255,225,77,${.5 + .25 * Math.sin(t * 7)})`; x.fill(); } if (up) for (const v of Q.moves) if (v.from === held.at) this.chessDot(x, v, P, t); drawMan(x, side(m.v), Math.abs(m.v), m.x, Y - s * .02, s * (up ? 1.12 : .96), up ? 1 : 0); }
    for (const e of Q.gone) { const k = e.t / .5; x.save(); x.globalAlpha *= 1 - k; drawMan(x, side(e.v), Math.abs(e.v), e.x, e.y - k * s * .5, s * (.96 + k * .3)); x.restore(); }
  },
  // Gidilebilen kare: boşsa nokta, taş alınacaksa halka.
  chessDot(x, m, P, t) { const p = this.chessAt(m.to, P), { s } = P, k = .03 * Math.sin(t * 6); x.beginPath(); x.arc(p.x, p.y, s * (m.eat === m.to ? .43 : .17 + k), 0, TAU); if (m.eat === m.to) { x.strokeStyle = INK; x.lineWidth = s * .13; x.stroke(); x.strokeStyle = '#ff5a6e'; x.lineWidth = s * .08; x.stroke(); } else { x.fillStyle = '#ffe14d'; x.fill(); x.strokeStyle = INK; x.lineWidth = s * .05; x.stroke(); } },
});
