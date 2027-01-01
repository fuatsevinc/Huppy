// Üçlü sıra: 3x3 tahtaya sırayla taş konur, üç taşını yan yana getiren eli kazanır. Üç el kazanan ya da beşinci elde önde olan maçı alır.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './seek.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), INK = '#1c1430', pickOne = a => a[Math.random() * a.length | 0];
GAMES.push({ id: 'row', icon: 'üçlü', glass: true, load: root => import('./row3d.js').then(m => m.open(root)), modes: [{ id: 'kolay', stars: [3, 6, 9] }, { id: 'zor', stars: [1, 3, 6] }, { id: 'kayan', stars: [3, 6, 9] }, { id: 'iki', stars: [1, 2, 3] }] });
SPRITES.push('üçlü');
const TEAM = ['#1e7bff', '#ff3d5a'], TILE = ['#cfe6ff', '#ffd3da'], TOY = ['ördek', 'ayı'], HOLD = .5, WINS = 3, ROUNDS = 5;
export const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const winner = B => LINES.find(([a, b, c]) => B[a] !== null && B[a] === B[b] && B[a] === B[c]) || null;
const empty = B => B.map((v, i) => i).filter(i => B[i] === null);
// who'nun hemen kazanacağı kare. drop: kayan taşlarda o hamleyle tahtadan kalkacak taşın karesi.
const finishing = (B, who, drop) => empty(B).find(i => { const C = [...B]; if (drop !== undefined) C[drop] = null; C[i] = who; return winner(C); });
function best(B, me, turn) {
  const w = winner(B); if (w) return { v: B[w[0]] === me ? 10 : -10 }; const E = empty(B); if (!E.length) return { v: 0 }; let top = null;
  for (const i of E) { B[i] = turn; const v = best(B, me, 1 - turn).v * .9; B[i] = null; if (!top || (turn === me ? v > top.v : v < top.v)) top = { v, i }; } return top;
}
// Robotun hamlesi. Kolay robot fırsatları sık sık kaçırır; zor robot iyi oynar ama arada bir yanılır, yani yenilebilir.
export function robotMove(mode, B, who = 1, order = [[], []]) {
  const E = empty(B), roll = Math.random; if (mode === 'zor') { if (E.length > 7 || roll() < .22) return B[4] === null && roll() < .5 ? 4 : pickOne(E); return best([...B], who, who).i; }
  const old = k => mode === 'kayan' && order[k].length === 3 ? order[k][0] : undefined, win = finishing(B, who, old(who)), stop = finishing(B, 1 - who, old(1 - who)), [w, s] = mode === 'kayan' ? [.75, .6] : [.55, .4];
  if (win !== undefined && roll() < w) return win; if (stop !== undefined && roll() < s) return stop; return pickOne(E);
}

Object.assign(Game.prototype, {
  rowPlace() { const { U, W, H } = this, tall = H > W, S = tall ? Math.min(W * .84, H * .5) : H * .64, x = W / 2 - S / 2, y = tall ? H * .57 - S / 2 : H * .235, s = S / 3; return { S, s, x, y, at: Array.from({ length: 9 }, (_, i) => ({ x: x + (i % 3 + .5) * s, y: y + ((i / 3 | 0) + .5) * s })), chips: tall ? { x: W * .64, y: U * .45 } : { x: W * (this.duel ? .37 : .4), y: H * .115 }, bot: tall ? { x: W * .19, y: y - U * .05, s: U * .25 } : { x: (W / 2 - S / 2) * .47, y: H * .66, s: Math.min(H * .28, W * .15) } }; },
  rowSpots() { const P = this.rowPlace(); return P.at.map((p, i) => ({ ...p, i, r: P.s * .5 })); },
  // Elin başlayanı her turda değişir.
  rowDeal() { const o = this.row_, round = (o?.round ?? -1) + 1; this.row_ = { B: Array(9).fill(null), age: Array(9).fill(0), hold: Array(9).fill(0), order: [[], []], round, turn: (round + (this.duel?.first === false ? 1 : 0)) % 2, wins: o?.wins || [0, 0], line: null, think: 1, end: 0, moves: 0, last: false }; },
  row(dt, hands) {
    this.stars = this.mode.stars; if (!this.row_) this.rowDeal(); const Q = this.row_; for (let i = 0; i < 9; i++) if (Q.B[i] !== null) Q.age[i] += dt;
    if (Q.end > 0) { if ((Q.end -= dt) <= 0) { if (Q.last) { Q.end = .001; this.finish(); } else this.rowDeal(); } return; }
    if (this.mode.id !== 'iki' && Q.turn === 1) { const d = this.duel?.take(); if (d === null) return; if (d !== undefined) { if (d < 9 && Q.B[d] === null) this.rowPut(d); else this.duel.gone(); return; } if ((Q.think -= dt) <= 0) { Q.think = .8; this.rowPut(robotMove(this.mode.id, Q.B, 1, Q.order)); } return; }
    for (const { i, x, y, r } of this.rowSpots()) {
      const on = Q.B[i] === null && hands.some(h => Math.abs(h.l[8].x - x) < r * .9 && Math.abs(h.l[8].y - y) < r * .9 && (!this.touch || h.tap)); if (!on) { Q.hold[i] = Math.max(0, Q.hold[i] - dt * 3); continue; }
      Q.hold[i] += dt; if (this.touch || Q.hold[i] >= HOLD) { this.rowPut(i); return; }
    }
  },
  rowPut(i) {
    const Q = this.row_, who = Q.turn, P = this.rowPlace(), solo = this.mode.id !== 'iki'; Q.hold.fill(0); if (!who) this.duel?.put(i);
    if (this.mode.id === 'kayan' && Q.order[who].length === 3) { const o = Q.order[who].shift(); Q.B[o] = null; }
    Q.B[i] = who; Q.age[i] = 0; Q.order[who].push(i); Q.moves++; this.say('pop', who ? .8 : 1.1); this.burst(P.at[i].x, P.at[i].y, TEAM[who], 8, .5);
    const w = winner(Q.B), draw = !w && (!Q.B.includes(null) || Q.moves >= 40); if (!w && !draw) { Q.turn = 1 - who; Q.think = .8; return; }
    Q.end = 2; if (w) { Q.line = w; Q.wins[who]++; }
    const mid = { x: this.W / 2, y: P.y + P.S * .5 }; if (solo) { if (w && !who) this.gain(3, mid.x, mid.y); else if (draw) this.gain(1, mid.x, mid.y); } else this.score = Math.max(...Q.wins);
    if (w && (!solo || !who)) { this.confetti(); this.say('star'); this.bestSeries = Math.max(this.bestSeries, ++this.series); } else { this.series = 0; this.say(draw ? 'tick' : 'miss', .7); }
    Q.last = Math.max(...Q.wins) >= WINS || Q.round >= ROUNDS - 1;
  },
  rowDraw(x) {
    const Q = this.row_; if (!Q || this.over) return; const { U } = this, P = this.rowPlace(), { S, s } = P, t0 = this.clock;
    const box = (X, Y, w, h, q, c, line = INK, lw = U * .006) => { x.beginPath(); x.roundRect(X, Y, w, h, q); x.fillStyle = c; x.fill(); if (line) { x.strokeStyle = line; x.lineWidth = lw; x.stroke(); } };
    x.save(); x.lineJoin = x.lineCap = 'round'; const scene = this.view?.scene?.trio ? this.view.scene : null, ring = (p, i) => { if (Q.hold[i] > .04) { x.strokeStyle = TEAM[Q.turn]; x.lineWidth = U * .014; x.beginPath(); x.arc(p.x, p.y, s * .3, -TAU / 4, -TAU / 4 + TAU * clamp(Q.hold[i] / HOLD, 0, 1)); x.stroke(); } };
    const old = this.mode.id === 'kayan' && !Q.end && Q.order[Q.turn].length === 3 ? Q.order[Q.turn][0] : -1;
    if (scene) { const now = performance.now(); scene.seat(P, this.W, this.H, !this.touch); const art = scene.render({ Q, old, bot: this.mode.id !== 'iki' && (!this.duel || !!this.duel.robot), duo: this.mode.id === 'iki', t: t0, dt: Math.min(.1, (now - (this.rowLast || now)) / 1000) }); this.rowLast = now; x.globalAlpha = this.touch ? 1 : .92; x.drawImage(art, 0, 0, this.W, this.H); x.globalAlpha = 1; P.at.forEach(ring); } else {
    const m = s * .08; box(P.x - m, P.y - m + s * .05, S + m * 2, S + m * 2, s * .2, '#0006', null); box(P.x - m, P.y - m, S + m * 2, S + m * 2, s * .2, '#ffcb2e', INK, U * .008);
    P.at.forEach((p, i) => {
      const v = Q.B[i], q = s * .9, win = Q.line?.includes(i); box(p.x - q / 2, p.y - q / 2, q, q, s * .15, v === null ? '#fff8e6' : TILE[v], v === null ? '#e0a82a' : TEAM[v], s * (win ? .06 : .03));
      // Kayan taşlarda sırada kalkacak olan taş soluklaşıp yanıp söner.
      if (v !== null) { const a = Math.min(1, Q.age[i] * 5), k = (1 + .35 * Math.sin(a * Math.PI) * (1 - a * .5)) * a * (win ? 1 + .06 * Math.sin(t0 * 9) : 1), d = q * .94 * k; x.globalAlpha = i === old ? .4 + .2 * Math.sin(t0 * 7) : 1; x.drawImage(sprite(TOY[v]), p.x - d / 2, p.y - d / 2, d, d); x.globalAlpha = 1; }
      ring(p, i);
    });
    if (Q.line) { const a = P.at[Q.line[0]], b = P.at[Q.line[2]], f = clamp((2 - Q.end) * 3, 0, 1); for (const [c, w] of [[INK, .1], ['#7dff9b', .06]]) { x.strokeStyle = c; x.lineWidth = s * w; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f); x.stroke(); } }
    }
    // Oyuncular ve kazandıkları eller. Sırası gelen büyür, robotun anteni vardır.
    for (const i of [0, 1]) {
      const on = Q.end > 0 ? Q.line && Q.B[Q.line[0]] === i : Q.turn === i, w = U * .25, h = U * .12 * (on ? 1.1 + .03 * Math.sin(t0 * 6) : .9), cx = P.chips.x + (i ? 1 : -1) * U * .14, Y = P.chips.y, q = h * 1.02, bot = i && this.mode.id !== 'iki' && (!this.duel || this.duel.robot); x.globalAlpha = on ? 1 : .65;
      box(cx - w / 2, Y - h / 2, w, h, h / 2, TEAM[i], on ? '#fff' : INK, U * .008); x.drawImage(sprite(TOY[i]), cx - w / 2 + h * .04, Y - q / 2, q, q);
      if (bot) { const X = cx - w / 2 + h * .55; x.strokeStyle = INK; x.lineWidth = U * .006; x.beginPath(); x.moveTo(X, Y - h * .38); x.lineTo(X, Y - h * .62); x.stroke(); x.fillStyle = '#ffcb2e'; x.beginPath(); x.arc(X, Y - h * .66, h * .09, 0, TAU); x.fill(); x.stroke(); }
      for (let k = 0; k < WINS; k++) { x.fillStyle = k < Q.wins[i] ? '#ffcb2e' : '#0004'; x.beginPath(); x.arc(cx + w * (.07 + k * .145), Y, h * .13, 0, TAU); x.fill(); } x.globalAlpha = 1;
    }
    x.restore();
  },
});
