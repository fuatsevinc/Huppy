// Labirent Mimarı: iki oyuncu sırayla bir yol karosunu çeyrek tur çevirir. Evinden kendi fenerine kesintisiz yol kuran eli kazanır.
// Evden gelen ışık bağlı karolarda ilerler. Rakibin ışığının ulaştığı karoya dokunulmaz; yolun geri kalanı bozulabilir.
// Çevirme hakkı bitince feneri daha yakın olan kazanır.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './rooms.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0];
// Yönler: 0 yukarı, 1 sağ, 2 aşağı, 3 sol. Karonun açık uçları, döndürülmemiş hâliyle.
const ENDS = { I: [0, 2], L: [0, 1], T: [0, 1, 2] }, KINDS = 'IIILLLLTTT', TEAM = ['#1e7bff', '#ff3d5a'];
const SLIP = { kolay: .5, zor: .35 }, CARE = .4;   // robotun dalma payı ve rakibe bakışı, yapay oyuncularla ayarlandı
export const HOLD = .8, WINS = 2, ROUNDS = 3, LIMIT = 30, SIZES = { kolay: 4, zor: 5, iki: 5 };
GAMES.push({ id: 'maze', icon: 'labirent', art: ['robot-merhaba', 'robot-sevinc', 'robot-uzgun', 'robot-dusun', 'robot-tamam', 'ordek', 'ayi'], behind: true, load: root => import('./maze3d.js').then(m => m.open(root)), modes: [{ id: 'kolay', stars: [2, 4, 6] }, { id: 'zor', stars: [1, 3, 6] }, { id: 'iki', stars: [1, 3, 6] }] });
SPRITES.push('labirent');

const open = (t, d) => ENDS[t.k].includes(d - t.rot + 4 & 3), step = (n, i, d) => { const r = (i / n | 0) + [-1, 0, 1, 0][d], c = i % n + [0, 1, 0, -1][d]; return r < 0 || c < 0 || r >= n || c >= n ? -1 : r * n + c; };
// Ev ve fener tahtanın dışındadır: hangi karenin hangi kenarına bağlı oldukları. side: yanlarda mı, üstte ve altta mı.
export const gates = (n, side, who) => side ? { from: { i: who ? 0 : n * n - n, d: 3 }, to: { i: who ? n - 1 : n * n - 1, d: 1 } } : { from: { i: n * n - (who ? 1 : n), d: 2 }, to: { i: who ? n - 1 : 0, d: 0 } };
// Evden kesintisiz ulaşılan kareler, geliş yoluyla.
export function reach(n, tiles, { from, to }) {
  const seen = new Map(), q = []; if (open(tiles[from.i], from.d)) { seen.set(from.i, -1); q.push(from.i); }
  while (q.length) { const v = q.shift(); for (let d = 0; d < 4; d++) if (open(tiles[v], d)) { const w = step(n, v, d); if (w >= 0 && !seen.has(w) && open(tiles[w], d + 2 & 3)) { seen.set(w, v); q.push(w); } } }
  let path = null; if (seen.has(to.i) && open(tiles[to.i], to.d)) { path = []; for (let v = to.i; v >= 0; v = seen.get(v)) path.unshift(v); } return { seen, path };
}
// Yolun bitmesine en az kaç çevirme kaldığı. Durum: kareye hangi kenardan girildiği. Aynı karodan iki kez geçen yol nadiren bir iki çevirme eksik sayılır.
const need = {}; for (const k in ENDS) for (let rot = 0; rot < 4; rot++) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (a !== b) { let c = 9; for (let s = 3; s >= 0; s--) { const t = { k, rot: rot + s & 3 }; if (open(t, a) && open(t, b)) c = s; } need[k + rot + a + b] = c; }
export function away(n, tiles, { from, to }) {
  const cost = new Int8Array(n * n * 4).fill(99), done = new Uint8Array(n * n * 4), Q = [[]]; cost[from.i * 4 + from.d] = 0; Q[0].push(from.i * 4 + from.d); let best = 99;
  for (let c = 0; c < Q.length && c < best; c++) for (let h = 0; h < (Q[c]?.length || 0); h++) {
    const s = Q[c][h]; if (done[s]) continue; done[s] = 1; const i = s >> 2, a = s & 3, t = tiles[i];
    for (let d = 0; d < 4; d++) { if (d === a) continue; const e = c + need[t.k + t.rot + a + d]; if (e >= 99) continue; if (i === to.i && d === to.d) best = Math.min(best, e); const w = step(n, i, d); if (w < 0) continue; const z = w * 4 + (d + 2 & 3); if (e < cost[z]) { cost[z] = e; (Q[e] ||= []).push(z); } }
  }
  return best;
}
// Yeni tahta: iki yol da en az birkaç çevirme uzaktadır ve başlayan oyuncu biraz geridedir.
export function newMaze(n, side, first) {
  for (;;) { const tiles = Array.from({ length: n * n }, () => ({ k: pickOne([...KINDS]), rot: Math.random() * 4 | 0 })), a = away(n, tiles, gates(n, side, first)), b = away(n, tiles, gates(n, side, 1 - first)); if (b >= 4 && a >= b && a <= b + 1 && a <= 6) return tiles; }
}
// Çevrilebilen karolar: rakibin ışığının ulaştığı karoya dokunulmaz. Kendi evinin ve fenerinin önündeki karo hep çevrilir, yoksa oyuncu tıkanıp kalır.
export const free = (n, tiles, side, who) => { const { seen } = reach(n, tiles, gates(n, side, 1 - who)), { from, to } = gates(n, side, who); return tiles.map((_, i) => i).filter(i => !seen.has(i) || i === from.i || i === to.i); };
const turned = (tiles, i, f) => { const t = tiles[i], was = t.rot; t.rot = was + 1 & 3; const v = f(); t.rot = was; return v; };
// Robotun çevireceği karo. Kolay robot çoğu zaman yalnızca kendi yoluna bakar ve sık sık dalar; zor robot rakibin cevabını da düşünür.
export function robotTurn(mode, n, tiles, side, who = 1) {
  const me = gates(n, side, who), you = gates(n, side, 1 - who), all = free(n, tiles, side, who); if (!all.length) return -1; if (Math.random() < SLIP[mode]) return pickOne(all);
  const list = all.map(i => ({ i, v: turned(tiles, i, () => { const a = away(n, tiles, me), b = away(n, tiles, you); return a === 0 ? 100 : (mode === 'zor' ? b * CARE : 0) - a + Math.random() * .3 - (b === 0 ? 50 : 0); }) })).sort((a, b) => b.v - a.v); if (mode !== 'zor' || list[0].v > 90) return list[0].i;
  // Rakibin en iyi cevabından sonraki duruma göre seçer.
  return list.slice(0, 6).map(({ i, v }) => ({ i, v: turned(tiles, i, () => { let worst = 99; for (const j of free(n, tiles, side, 1 - who)) worst = Math.min(worst, turned(tiles, j, () => { const b = away(n, tiles, you); return b === 0 ? -50 : b * CARE - away(n, tiles, me); })); return worst + v * .2; }) })).sort((a, b) => b.v - a.v)[0].i;
}

Object.assign(Game.prototype, {
  mazePlace() {
    const { U, W, H } = this, Q = this.maze_, n = SIZES[this.mode?.id] || 5, side = Q ? Q.side : W > H * .7, tall = H > W, top = tall ? U * .53 : H * .2, end = tall ? H - U * (H > W * 1.5 ? .27 : .235) : H * .875;
    const s = Math.min(W * (tall ? .96 : .58) / (n + (side ? 2 : 0)), (end - top) / (n + (side ? 0 : 2))), S = s * n, cx = tall ? W / 2 : W * .44, cy = (top + end) / 2; return { n, s, S, x: cx - S / 2, y: cy - S / 2, chips: tall ? { x: W / 2, y: U * .43 } : { x: W * .44, y: H * .1 } };
  },
  mazeScene() { const S = this.view?.scene, Q = this.maze_; if (!S?.seat || !Q) return null; S.seat({ ...this.mazePlace(), side: Q.side }, this.W, this.H, !this.touch); return S; },
  mazeAt(i) { const S = this.mazeScene(); if (S) return S.see(i); const P = this.mazePlace(); return { x: P.x + (i % P.n + .5) * P.s, y: P.y + ((i / P.n | 0) + .5) * P.s, s: P.s, r: P.s / 2, v: P.s / 2 }; },
  // Tahtanın dışındaki ev ya da fener.
  mazeGate({ i, d }) { const a = this.mazeAt(i); return { ...a, x: a.x + [0, 1, 0, -1][d] * a.s, y: a.y + [-1, 0, 1, 0][d] * a.s }; },
  mazeSpots() { const Q = this.maze_; return Q && !Q.end ? free(Q.n, Q.tiles, Q.side, Q.turn).map(i => this.mazeAt(i)) : []; },
  // Başlayan oyuncu her elde değişir.
  mazeDeal() {
    const o = this.maze_, n = SIZES[this.mode.id], round = (o?.round ?? -1) + 1, side = o?.side ?? this.W > this.H * .7, turn = round % 2, tiles = newMaze(n, side, turn);
    this.maze_ = { n, side, round, turn, tiles, wins: o?.wins || [0, 0], left: LIMIT, hold: tiles.map(() => 0), lock: -1, bad: null, aim: -1, think: 1.2, end: 0, win: null, path: null, t: 0, last: false }; for (const t of tiles) t.a = t.goal = t.rot; this.mazeLight();
  },
  mazeLight() { const Q = this.maze_; Q.lit = [0, 1].map(w => reach(Q.n, Q.tiles, gates(Q.n, Q.side, w))); },
  maze(dt, hands) {
    this.stars = this.mode.stars; if (!this.maze_) this.mazeDeal(); const Q = this.maze_, solo = this.mode.id !== 'iki'; Q.t += dt; for (const t of Q.tiles) t.a += (t.goal - t.a) * (1 - Math.exp(-dt * 14)); if (Q.bad && (Q.bad.t += dt) > .5) Q.bad = null;
    if (Q.end > 0) { if ((Q.end -= dt) <= 0) { if (Q.last) { Q.end = .001; this.finish(); } else this.mazeDeal(); } return; }
    if (Q.t < .7) return;
    const can = free(Q.n, Q.tiles, Q.side, Q.turn); if (!can.length) { this.mazePass(); return; }
    // Robot önce çevireceği karoyu gösterir, sonra çevirir.
    if (solo && Q.turn) { if ((Q.think -= dt) <= 0) { if (Q.aim < 0) { Q.aim = robotTurn(this.mode.id, Q.n, Q.tiles, Q.side); Q.think = .7; } else this.mazeTurn(Q.aim); } return; }
    if (Q.lock >= 0) { const a = this.mazeAt(Q.lock); if (!hands.some(h => Math.abs(h.l[8].x - a.x) < a.r && Math.abs(h.l[8].y - a.y) < a.v)) Q.lock = -1; }
    for (let i = 0; i < Q.tiles.length; i++) {
      const a = this.mazeAt(i), on = i !== Q.lock && hands.some(h => Math.abs(h.l[8].x - a.x) < a.r * .92 && Math.abs(h.l[8].y - a.y) < a.v * .92 && (!this.touch || h.tap)); if (!on) { Q.hold[i] = Math.max(0, Q.hold[i] - dt * 3); continue; }
      if (!can.includes(i)) { if (!Q.bad) { Q.bad = { i, t: 0 }; this.chime(-12, .2); } continue; }
      Q.hold[i] += dt; if (this.touch || Q.hold[i] >= HOLD) { if (!this.touch) Q.lock = i; this.mazeTurn(i); return; }
    }
  },
  mazePass() { const Q = this.maze_; Q.turn = 1 - Q.turn; Q.think = .9; Q.aim = -1; if (--Q.left <= 0) this.mazeEnd(null); },
  mazeTurn(i) {
    const Q = this.maze_, who = Q.turn, t = Q.tiles[i], was = Q.lit[who].seen.size; t.rot = t.rot + 1 & 3; t.goal++; Q.hold.fill(0); this.say('tick', .8); this.mazeLight();
    if (Q.lit[who].seen.size > was) this.chime([0, 4, 7, 12][Math.min(3, Q.lit[who].seen.size - was - 1)], .5);
    const w = Q.lit[who].path ? who : Q.lit[1 - who].path ? 1 - who : null; if (w !== null) this.mazeEnd(w); else this.mazePass();
  },
  mazeEnd(w) {
    const Q = this.maze_, P = this.mazePlace(), solo = this.mode.id !== 'iki', mid = { x: P.x + P.S / 2, y: P.y + P.S / 2 }; if (w === null) { const [a, b] = [0, 1].map(k => away(Q.n, Q.tiles, gates(Q.n, Q.side, k))); w = a < b ? 0 : b < a ? 1 : null; Q.near = w !== null; }
    Q.end = 3; Q.win = w; Q.path = w === null ? null : Q.lit[w].path; if (w !== null) Q.wins[w]++; if (solo) { if (w === 0) this.gain(3, mid.x, mid.y); else if (w === null) this.gain(1, mid.x, mid.y); } else this.score = Math.max(...Q.wins) * 3;
    if (w === 0 || !solo && w !== null) { this.confetti(); this.say('star'); this.bestSeries = Math.max(this.bestSeries, ++this.series); } else { this.series = 0; this.say(w === null ? 'tick' : 'miss', .7); }
    Q.last = Math.max(...Q.wins) >= WINS || Q.round >= ROUNDS - 1;
  },

  // ---- çizim
  mazeDraw(x) {
    const Q = this.maze_; if (!Q || this.over) return; const { U, W, H } = this, P = this.mazePlace(), { s } = P, t = this.clock, cam = !this.touch, solo = this.mode.id !== 'iki', TOY = ['ordek', solo ? 'robot-merhaba' : 'ayi'], pic = (k, X, Y, z, a = 0) => { x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(sticker(k), -z / 2, -z / 2, z, z); x.restore(); }, box = (X, Y, w, h, q, c, line = INK, lw = U * .006) => { x.beginPath(); x.roundRect(X, Y, w, h, q); x.fillStyle = c; x.fill(); if (line) { x.strokeStyle = line; x.lineWidth = lw; x.stroke(); } };
    x.save(); x.lineCap = x.lineJoin = 'round'; const scene = this.mazeScene(), mine = !Q.end && Q.t > .7 && !(solo && Q.turn) ? new Set(free(Q.n, Q.tiles, Q.side, Q.turn)) : null;
    if (scene) {
      const now = performance.now(), art = scene.render({ Q, mine, solo, t, dt: Math.min(.1, (now - (this.mazeLast || now)) / 1000) }); this.mazeLast = now; if (cam) { x.fillStyle = '#141c3c60'; x.fillRect(0, 0, W, H); this.handsBehind?.(x); x.globalAlpha = .88; } x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1;
      Q.tiles.forEach((_, i) => { if (Q.bad?.i === i || Q.hold[i] > .04) this.mazeMark(x, i); });
    } else {
    x.globalAlpha = cam ? .35 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b2a63'); g.addColorStop(1, '#3d4fae'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(W * (i * .381 % 1), H * (i * .617 % 1), U * (.002 + i % 3 * .0012), 0, TAU); x.fillStyle = '#ffffff90'; x.fill(); }
    this.handsBehind?.(x);   // kamerada gerçek el, karoların arkasında
    // Evden ve fenerden tahtaya uzanan kısa yollar.
    for (const w of [0, 1]) { const G = gates(Q.n, Q.side, w); for (const [k, e] of [['from', G.from], ['to', G.to]]) { const a = this.mazeAt(e.i), b = this.mazeGate(e), on = k === 'from' || Q.path && Q.win === w; for (const [c, q] of [[INK, .4], ['#fff1cf', .32], ...(on ? [[TEAM[w], .13]] : [])]) { x.strokeStyle = c; x.lineWidth = s * q; x.beginPath(); x.moveTo(b.x, b.y); x.lineTo((a.x + b.x) / 2, (a.y + b.y) / 2); x.stroke(); } } }
    x.globalAlpha = cam ? .45 : 1; box(P.x - s * .06, P.y - s * .06, P.S + s * .12, P.S + s * .12, s * .16, '#14532b', INK, U * .008); x.globalAlpha = 1;
    Q.tiles.forEach((o, i) => {
      const a = this.mazeAt(i), q = s * .94, lit = [0, 1].filter(w => Q.lit[w].seen.has(i)), wag = Q.bad?.i === i ? Math.sin(Q.bad.t * 40) * (1 - Q.bad.t * 2) * s * .06 : 0; x.save(); x.translate(a.x + wag, a.y); x.globalAlpha = cam ? .6 : 1; box(-q / 2, -q / 2, q, q, s * .12, mine && !mine.has(i) ? '#25753f' : '#36a457', '#1b6a38', s * .03); x.globalAlpha = 1;
      x.beginPath(); x.roundRect(-q / 2, -q / 2, q, q, s * .12); x.clip(); x.rotate(o.a * TAU / 4); const road = () => { x.beginPath(); if (o.k === 'L') { x.moveTo(0, -s / 2); x.arc(s / 2, -s / 2, s / 2, Math.PI, Math.PI / 2, true); } else { x.moveTo(0, -s / 2); x.lineTo(0, s / 2); if (o.k === 'T') { x.moveTo(0, 0); x.lineTo(s / 2, 0); } } }; x.lineCap = 'butt';
      for (const [c, w] of [['#1b6a38', .42], ['#fff1cf', .34]]) { road(); x.strokeStyle = c; x.lineWidth = s * w; x.stroke(); } if (lit.length) { road(); x.strokeStyle = TEAM[lit[0]]; x.lineWidth = s * .15; x.stroke(); if (lit.length > 1) { road(); x.strokeStyle = TEAM[1]; x.setLineDash([s * .12, s * .12]); x.stroke(); x.setLineDash([]); } } x.restore();
      if (Q.aim === i && !Q.end) { x.beginPath(); x.roundRect(a.x - q / 2, a.y - q / 2, q, q, s * .12); x.strokeStyle = '#ffcb2e'; x.lineWidth = s * .08; x.stroke(); }
      this.mazeMark(x, i);
    });
    // Oyuncular evinde, fenerler karşıda. Kazanan yol boyunca fenere yürür.
    for (const w of [0, 1]) {
      const G = gates(Q.n, Q.side, w), h = this.mazeGate(G.from), l = this.mazeGate(G.to), won = Q.win === w, on = won && Q.path && Q.end < 1.4; lantern(x, l.x, l.y, s * .84, TEAM[w], on ? 1 : .15 + .1 * Math.sin(t * 3 + w));
      let p = h; if (won && Q.path) { const pts = [h, ...Q.path.map(i => this.mazeAt(i)), l], f = clamp((3 - Q.end) / 1.6, 0, 1) * (pts.length - 1.35), k = f | 0; p = { x: pts[k].x + (pts[k + 1].x - pts[k].x) * (f - k), y: pts[k].y + (pts[k + 1].y - pts[k].y) * (f - k) }; } box(h.x - s * .4, h.y - s * .4, s * .8, s * .8, s * .2, TEAM[w], INK, s * .04); const hop = won || !Q.end && Q.turn === w ? Math.abs(Math.sin(t * 6)) * s * .08 : 0; pic(w && solo ? Q.end && !won ? 'robot-uzgun' : won ? 'robot-sevinc' : Q.turn ? 'robot-dusun' : 'robot-tamam' : TOY[w], p.x, p.y - hop, s * (w && solo ? 1.02 : .92));
    }
    }
    // Sıra, kazanılan eller ve kalan çevirme hakkı.
    for (const i of [0, 1]) { const on = Q.end ? Q.win === i : Q.turn === i, w = U * .24, h = U * .1 * (on ? 1.1 + .03 * Math.sin(t * 6) : .9), cx = P.chips.x + (i ? 1 : -1) * U * .135, Y = P.chips.y; x.globalAlpha = on ? 1 : .6; box(cx - w / 2, Y - h / 2, w, h, h / 2, TEAM[i], on ? '#fff' : INK, U * .008); pic(TOY[i], cx - w * .28, Y, h * 1.25); for (let k = 0; k < WINS; k++) { x.beginPath(); x.arc(cx + w * (.08 + k * .2), Y, h * .17, 0, TAU); x.fillStyle = k < Q.wins[i] ? '#ffcb2e' : '#0005'; x.fill(); } x.globalAlpha = 1; }
    const bw = U * .5, by = P.chips.y + U * .072; box(P.chips.x - bw / 2, by, bw, U * .014, U * .007, '#0007', null); box(P.chips.x - bw / 2, by, Math.max(U * .014, bw * Q.left / LIMIT), U * .014, U * .007, Q.left < 9 ? '#ff8a3d' : '#ffe27a', null);
    x.restore();
  },
  // Kilitli karoda asma kilit, parmağın beklediği karoda dolan halka.
  mazeMark(x, i) {
    const Q = this.maze_, a = this.mazeAt(i), { s } = a;
    if (Q.bad?.i === i) { x.fillStyle = '#ffcb2e'; x.strokeStyle = INK; x.lineWidth = s * .03; x.beginPath(); x.roundRect(a.x - s * .17, a.y - s * .06, s * .34, s * .26, s * .05); x.fill(); x.stroke(); x.beginPath(); x.arc(a.x, a.y - s * .06, s * .11, Math.PI, TAU); x.stroke(); }
    if (Q.hold[i] > .04) { x.lineCap = 'round'; for (const [c, w] of [[INK, .13], ['#ffcb2e', .08]]) { x.strokeStyle = c; x.lineWidth = s * w; x.beginPath(); x.arc(a.x, a.y, s * .34, -TAU / 4, -TAU / 4 + TAU * clamp(Q.hold[i] / HOLD, 0, 1)); x.stroke(); } }
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  mazeFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
export function lantern(x, X, Y, s, color, on) {
  x.save(); x.translate(X, Y); x.scale(s / 100, s / 100); x.lineJoin = x.lineCap = 'round'; const fin = (f, w = 5) => { x.fillStyle = f; x.fill(); x.strokeStyle = INK; x.lineWidth = w; x.stroke(); };
  const g = x.createRadialGradient(0, 4, 5, 0, 4, 95); g.addColorStop(0, `rgba(255,226,110,${.35 + .6 * on})`); g.addColorStop(1, 'rgba(255,226,110,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 4, 95, 0, TAU); x.fill();
  x.beginPath(); x.arc(0, -36, 15, Math.PI, TAU); x.strokeStyle = INK; x.lineWidth = 7; x.stroke(); x.beginPath(); x.roundRect(-25, -22, 50, 54, 8); fin(on > .5 ? '#fff3a0' : '#f7dc8a'); x.beginPath(); x.moveTo(0, -12); x.quadraticCurveTo(20, 14, 0, 26); x.quadraticCurveTo(-20, 14, 0, -12); x.fillStyle = on > .5 ? '#ff8a14' : '#ffb84d'; x.fill(); x.beginPath(); x.moveTo(-34, -20); x.lineTo(-18, -38); x.lineTo(18, -38); x.lineTo(34, -20); x.closePath(); fin(color); x.beginPath(); x.roundRect(-34, 30, 68, 14, 6); fin(color); x.restore();
}
