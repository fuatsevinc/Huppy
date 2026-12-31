// Yonca Turu: zar at, minik robotlarını yonca biçimli yolda gezdir, turu bitirip ortadaki eve sok. Bütün robotları eve giren kazanır.
// Kolayda her zar yuvadan çıkarır ve kimse yakalanmaz. Can yoktur; yakalanan robot yuvasına döner, yeniden çıkar.
// Kurallar clover-rules.js'te, üç boyutlu bahçe clover3d.js'tedir; sahne açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { pixel } from './shield.js';
import { GAP, HOME, RACES, STONES, TRACK, best, choose, done, edge, heart, moves, next, play, spot, start, stone, berth } from './clover-rules.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ROLL = .75, STEP = .17, SEND = .6, HOLD = .6, PICK = .65;   // saniye
export const GOAL = 10, CATCH = 3, FIRST = 20, TEAMS = [['#ffd21f', '#a86200'], ['#2f86ff', '#123f9e'], ['#ff4f9c', '#a3124f'], ['#9a5bff', '#4a1fa0']];
const STARS = { kolay: [10, 20, 40], orta: [10, 20, 40], zor: [10, 30, 50], iki: [10, 30, 50] };
GAMES.push({ id: 'clover', icon: 'yonca-zar', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba', 'robot-uzgun'], glass: true, load: root => import('./clover3d.js').then(m => m.open(root)), modes: Object.keys(RACES).map(id => ({ id, stars: STARS[id] })) });
SPRITES.push('yonca-zar');

// Düz çizim parçaları: kartta, kapakta ve sahne açılamazsa.
export function drawDie(x, X, Y, s, v, turn = 0, bare) { x.save(); x.translate(X, Y); x.rotate(turn); x.beginPath(); x.roundRect(-s / 2, -s / 2, s, s, s * .22); if (!bare) { x.fillStyle = '#fffdf5'; x.fill(); x.strokeStyle = INK; x.lineWidth = s * .06; x.stroke(); } x.fillStyle = v === 1 || v === 6 ? '#e8364f' : INK; const q = s * .25, L = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] }[v]; for (const [a, b] of L) { x.beginPath(); x.arc(a * q, b * q, s * (v === 1 ? .14 : .09), 0, TAU); x.fill(); } x.restore(); }
export function drawPawn(x, X, Y, r, team, happy) {
  const [c, d] = TEAMS[team]; x.save(); x.translate(X, Y); x.lineWidth = r * .13; x.strokeStyle = INK; const shape = (f, go) => { x.beginPath(); go(); x.fillStyle = f; x.fill(); x.stroke(); }; shape(d, () => x.ellipse(0, r * .72, r * .82, r * .34, 0, 0, TAU)); shape(c, () => x.roundRect(-r * .56, -r * .2, r * 1.12, r * .95, r * .4)); x.beginPath(); x.moveTo(0, -r * 1.15); x.lineTo(0, -r * 1.42); x.stroke(); shape(c, () => x.arc(0, -r * 1.5, r * .17, 0, TAU)); shape('#fff', () => x.roundRect(-r * .8, -r * 1.2, r * 1.6, r * 1.2, r * .48)); x.beginPath(); x.roundRect(-r * .6, -r * .98, r * 1.2, r * .76, r * .3); x.fillStyle = '#141a33'; x.fill();
  x.strokeStyle = x.fillStyle = '#4df0ff'; x.lineWidth = r * .13; for (const s of [-1, 1]) { x.beginPath(); if (happy) { x.arc(s * r * .27, -r * .56, r * .13, Math.PI, 0); x.stroke(); } else { x.ellipse(s * r * .27, -r * .6, r * .1, r * .16, 0, 0, TAU); x.fill(); } } x.restore();
}
export function drawRoad(x, X, Y, R, seats = [0, 1, 2, 3], men = 3) {
  const loop = (k, c) => { x.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU, r = (edge(a) + k) * R; x.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } x.closePath(); x.fillStyle = c; x.fill(); }; loop(.19, '#7a4a26'); loop(.15, '#c99a68'); loop(-.13, '#6cc04a'); const disc = (p, r, c) => { x.beginPath(); x.arc(X + p.x * R, Y + p.y * R, r * R, 0, TAU); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = R * .012; x.stroke(); };
  for (const s of [0, 1, 2, 3]) disc(heart(s), .25, seats.includes(s) ? TEAMS[s][0] : '#8fd46a'); STONES.forEach((p, i) => { const s = (i - 1) / 8; disc(p, GAP * .45, Number.isInteger(s) && seats.includes(s) ? TEAMS[s][0] : '#fffaf0'); }); for (const s of seats) for (let i = 0; i < men; i++) disc(berth(s, i, men), .068, TEAMS[s][0]);
}

Object.assign(Game.prototype, {
  cloverDeal(rnd = Math.random) { const L = RACES[this.mode?.id] || RACES.kolay; this.clover_ = { rnd, L, S: start(L), phase: 'zar', t: 0, die: 1, face: 1, spin: 0, M: [], go: null, back: [], home: L.seats.map(() => []), think: 0, word: -1, no: 9, idle: 0, over: null, dwell: 0, pad: null, joy: 0, bad: 0, won: -1, end: 0, got: 0 }; },
  cloverPlace() {
    const { U, W, H } = this, cam = !this.touch, px = pixel(W, H), high = H > W; let box, die, text, bot, r;
    if (high) {
      const top = Math.max(H * .195, 160 * px), low = H - Math.max(H * (cam ? .11 : .035), (cam ? 100 : 28) * px); r = Math.min(W * .115, (low - top) * .10); const h = Math.min(W * .96, low - top - r * 2.5), free = low - top - r * 2.5 - h; box = { x: W * .02, y: top + free * .35, w: W * .96, h }; die = { x: W / 2, y: box.y + h + r * 1.2 + free * .28, r };
      text = { x: W / 2, y: Math.max(H * .165, 138 * px), z: U * .046, w: W * .94, lines: 1 }; const k = Math.min(W * .34, H - 12 * px - box.y - h * .93); bot = !cam && k > 90 * px ? { x: W * .19, y: H - 12 * px, k } : null;
    } else {
      const side = Math.max(W * .21, 160 * px), right = W - 205 * px, foot = cam ? 78 * px : 10 * px, over = 62 * px, a = { y: over, h: H - over - foot, r: right }, b = { y: 12 * px, h: H - 12 * px - foot, r: W - 310 * px }, wide = v => Math.min((v.r - side), v.h * 1.12), v = wide(a) >= wide(b) ? a : b; box = { x: side, y: v.y, w: v.r - side, h: v.h }; r = Math.min(side * .24, H * .115);
      const cx = side / 2, tall = !cam && H / px > 500; text = { x: cx, y: H * (tall ? .31 : .34), z: H * (tall ? .036 : .050), w: side * .92, lines: 4 }; die = { x: cx, y: H * (tall ? .54 : .68), r }; bot = tall ? { x: cx, y: H * .985, k: H * .30 } : null;
    }
    // Düz çizimde tahta kutuya kare oturur; sahnede yerleri kamera verir.
    const R = Math.min(box.w, box.h) / 2.30; return { cam, high, box, die, text, bot, cx: box.x + box.w / 2, cy: box.y + box.h / 2, R, r: R * GAP * .5 };
  },
  // Tahtadaki yerin ekrandaki noktası; h yerden yükseklik.
  cloverSee(p, h = 0, P = this.cloverPlace()) { const S = this.view?.scene; if (S?.clover && S.see) { const q = S.see(p, h, P, this.W, this.H); if (q) return q; } return { x: P.cx + p.x * P.R, y: P.cy + p.y * P.R - h * P.R, r: P.r }; },
  // Robotun o anki yeri: yürürken taştan taşa sıçrar, yakalanınca havadan yuvasına uçar.
  cloverMan(w, i) {
    const Q = this.clover_, { L, S } = Q, g = Q.go, b = Q.back.find(b => b.who === w && b.i === i), rank = Q.home[w].indexOf(i), at = p => spot(L, w, i, p, rank < 0 ? Q.home[w].length : rank), mix = (a, b, u, h) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, h: Math.sin(Math.PI * u) * h, dx: b.x - a.x, dy: b.y - a.y });
    if (g && g.who === w && g.i === i) { const k = Math.min(g.way.length - 2, g.t / STEP | 0), u = clamp(g.t / STEP - k, 0, 1); return mix(at(g.way[k]), at(g.way[k + 1]), u * u * (3 - 2 * u), .13); } if (b) { const u = clamp(b.t / SEND, 0, 1); return mix(at(b.from), at(-1), u, .55); }
    const p = S.at[w][i], q = at(p); if (p < 0 || p >= HOME) return { ...q, h: 0 };
    // Aynı taşta duranlar yan yana kayar.
    const c = stone(L, w, p), pals = []; S.at.forEach((A, k) => A.forEach((v, j) => { if (v >= 0 && v < HOME && stone(L, k, v) === c && !(g?.who === k && g.i === j) && !Q.back.some(b => b.who === k && b.i === j)) pals.push(k * 9 + j); })); const n = pals.length, j = pals.indexOf(w * 9 + i); if (n < 2 || j < 0) return { ...q, h: 0 }; const a = j / n * TAU + .5; return { x: q.x + Math.cos(a) * .055, y: q.y + Math.sin(a) * .045, h: 0, tight: true };
  },
  cloverMine() { const Q = this.clover_; return Q.S.turn === 0 || this.mode?.id === 'iki'; },
  cloverSpots() { const Q = this.clover_; if (!Q || !this.cloverMine()) return []; const P = this.cloverPlace(); return Q.phase === 'zar' ? [{ ...P.die, i: 'zar' }] : Q.phase === 'sec' ? Q.M.map(m => ({ ...this.cloverSee(this.cloverMan(Q.S.turn, m.i), .09, P), i: m.i })) : []; },
  cloverAt(p, P) { const Q = this.clover_, near = this.cloverSpots().map(s => ({ i: s.i, d: D(s, p), r: s.i === 'zar' ? P.die.r * 1.5 : Math.max(P.r * 1.7, 24 * pixel(this.W, this.H)) })).filter(s => s.d < s.r).sort((a, b) => a.d - b.d)[0]; return near && Q ? near.i : null; },

  clover(dt, hands) {
    this.stars = this.mode?.stars; if (!this.clover_) this.cloverDeal(); const Q = this.clover_, P = this.cloverPlace(); Q.t += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); Q.bad = Math.max(0, Q.bad - dt); Q.back = Q.back.filter(b => (b.t += dt) < SEND);
    if (Q.phase === 'son') { Q.end += dt; if (Q.end > 3.6 && !this.over && !(this.ending > 0)) this.finish(); return; } if (this.ending > 0 || this.over) return;
    if (Q.phase === 'don') { Q.spin += dt; if (Q.spin >= ROLL) this.cloverLand(); return; }
    if (Q.phase === 'git') { const g = Q.go, was = g.t / STEP | 0; g.t += dt; if ((g.t / STEP | 0) > was && g.t < (g.way.length - 1) * STEP) this.say('tick', 1 + .05 * was); if (g.t >= (g.way.length - 1) * STEP) this.cloverArrive(); return; }
    if (Q.phase === 'bek') { Q.think += dt; if (Q.think > Q.wait) this.cloverNext(false); return; }
    const mine = this.cloverMine(); if (!mine) { Q.over = null; Q.think += dt; if (Q.phase === 'zar' && Q.think > .4) this.cloverRoll(); else if (Q.phase === 'sec' && Q.think > .35) this.cloverGo(choose(Q.S, Q.M, Q.rnd)); return; }
    // Tek seçenek varsa seçmek gerekmez.
    if (Q.phase === 'sec' && Q.M.every(m => m.from === Q.M[0].from)) { Q.think += dt; if (Q.think > .3) this.cloverGo(Q.M[0]); return; } Q.idle += dt; this.cloverKeys(Q); if (Q.phase !== 'zar' && Q.phase !== 'sec') return;
    const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.cloverAt(tip, P) : null;
    if (this.touch) { Q.over = at; if (!tip) Q.press = false; else if (!Q.press) { Q.press = true; Q.pad = null; if (at !== null) this.cloverDo(at); } return; }
    // Kamera: zarın ya da robotun üstünde beklemek seçer; yeni atış için parmak zarda kalabilir.
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; } if (at === null) return; Q.dwell += dt / (at === 'zar' ? HOLD : PICK); if (Q.dwell >= 1) { Q.dwell = 0; Q.over = null; this.cloverDo(at); }
  },
  cloverSay(i) { const Q = this.clover_; Q.word = i; Q.no = 0; },
  cloverDo(i) { const Q = this.clover_; Q.idle = 0; if (i === 'zar') this.cloverRoll(); else { const m = Q.M.find(m => m.i === i); if (m) this.cloverGo(m); } },
  cloverRoll(v) { const Q = this.clover_; if (Q.phase !== 'zar') return; Q.phase = 'don'; Q.spin = 0; Q.think = 0; Q.idle = 0; Q.face = Q.die; Q.die = v || 1 + Math.min(5, Q.rnd() * 6 | 0); this.say('whoosh', .8); },
  cloverLand() {
    const Q = this.clover_, mine = this.cloverMine(); Q.face = Q.die; Q.think = 0; Q.M = moves(Q.S, Q.die); this.say('pop', .8 + Q.die * .07); if (Q.M.length) { Q.phase = 'sec'; Q.pad = null; return; } Q.phase = 'bek'; Q.wait = mine ? 1.3 : .5; if (mine) this.cloverSay(4);
  },
  cloverGo(m) { const Q = this.clover_; if (Q.phase !== 'sec') return; const way = m.from < 0 ? [-1, 0] : Array.from({ length: m.to - m.from + 1 }, (_, k) => m.from + k); Q.go = { ...m, who: Q.S.turn, way, t: 0 }; Q.phase = 'git'; Q.M = []; Q.pad = null; Q.over = null; Q.think = 0; this.say('tick', .9); },
  cloverArrive() {
    const Q = this.clover_, g = Q.go, me = g.who === 0, mine = this.cloverMine(), hit = play(Q.S, g), at = this.cloverSee(spot(Q.L, g.who, g.i, g.to, Q.home[g.who].length), .1); Q.go = null; for (const h of hit) Q.back.push({ ...h, t: 0 });
    if (g.to === HOME) { Q.home[g.who].push(g.i); this.burst(at.x, at.y, TEAMS[Q.L.seats[g.who]][0], 18); if (mine) { this.say('star'); Q.joy = 1.2; this.cloverSay(8); } else this.say('tick', .7); if (me && this.mode?.id !== 'iki') { this.gain(GOAL, at.x, at.y); this.bestSeries = Math.max(this.bestSeries, ++this.series); } }
    if (hit.length) { this.burst(at.x, at.y, '#fff', 14); if (mine) { this.say('level', 1.1); Q.joy = 1.2; this.cloverSay(6); if (me && this.mode?.id !== 'iki') { Q.got += hit.length; this.gain(CATCH * hit.length, at.x, at.y); } } else { const mineHit = hit.some(h => h.who === 0); this.say(mineHit ? 'miss' : 'tick', .6); if (mineHit) { Q.bad = 1.2; this.cloverSay(7); } } }
    if (done(Q.S, g.who)) { this.cloverEnd(g.who); return; } this.cloverNext(true);
  },
  cloverNext(moved) { const Q = this.clover_, again = next(Q.S, Q.die, moved); Q.phase = 'zar'; Q.think = 0; Q.idle = 0; Q.pad = null; if (again && this.cloverMine() && Q.no > .5) this.cloverSay(5); },
  cloverEnd(who) {
    const Q = this.clover_, duo = this.mode?.id === 'iki', win = duo || who === 0; Object.assign(Q, { phase: 'son', end: 0, won: who, over: null, no: 9, joy: win ? 9 : 0 }); if (duo) this.score = Q.L.men * GOAL + FIRST; else if (win) this.gain(FIRST, this.W / 2, this.H * .45); if (win) { this.confetti(); this.say('level'); } else this.say('miss', .6);
  },
  // Klavye: boşluk zarı atar ya da robotu seçer, oklar robotlar arasında gezer.
  cloverKeys(Q) { const l = this.cloverPad; if (!l?.length) return; this.cloverPad = null; for (const a of l) { if (Q.phase === 'zar') { if (a === 'sec') this.cloverRoll(); continue; } if (Q.phase !== 'sec') return; const n = Q.M.length, j = Q.M.findIndex(m => m.i === Q.pad); if (Array.isArray(a)) { Q.pad = Q.M[(j + (a[0] + a[1] > 0 ? 1 : n - 1) + n) % n].i; if (j < 0) Q.pad = Q.M[0].i; this.say('tick', 1.1); } else if (j >= 0) this.cloverGo(Q.M[j]); else Q.pad = Q.M[0].i; } },
  // Bir süre seçim yapılmazsa iyi hamle işaretlenir; kolayda hemen.
  cloverHint() { const Q = this.clover_; return Q.phase === 'sec' && this.cloverMine() && Q.idle > (this.mode?.id === 'kolay' ? 3 : 7) ? best(Q.S, Q.M).i : null; },
  cloverWord() {
    const Q = this.clover_, w = T.cloverWords, duo = this.mode?.id === 'iki', two = duo && Q.S.turn === 1; if (Q.phase === 'son') return w[duo ? 13 + Q.won : Q.won === 0 ? 9 : 10]; if (Q.no < 1.8 && Q.word >= 0) return w[Q.word]; if (!this.cloverMine()) return w[3]; if (Q.phase === 'sec' && Q.M.length > 1) return w[2]; if (duo) return w[two ? 12 : 11]; return w[this.touch ? 1 : 0];
  },

  // ---- çizim
  cloverDraw(x) {
    const Q = this.clover_; if (!Q || this.over) return; const { W, H } = this, P = this.cloverPlace(), S = this.view?.scene?.clover ? this.view.scene : null, t = this.clock, mine = this.cloverMine(), end = Q.phase === 'son', hint = this.cloverHint(), men = Q.S.at.flatMap((A, w) => A.map((p, i) => ({ w, i, p, seat: Q.L.seats[w], can: mine && Q.phase === 'sec' && Q.M.some(m => m.i === i) && w === Q.S.turn, ...this.cloverMan(w, i) })));
    // Seçilebilen robotun gideceği taş da yanar.
    const eye = Q.over !== 'zar' && Q.over !== null ? Q.over : Q.pad ?? hint, aim = mine && Q.phase === 'sec' ? Q.M.find(m => m.i === eye) : null, goal = aim && spot(Q.L, Q.S.turn, aim.i, aim.to, Q.home[Q.S.turn].length); x.save(); x.lineCap = x.lineJoin = 'round';
    if (S) { const now = performance.now(), art = S.render({ Q, P, W, H, t, men, goal, eye, mine, roll: ROLL, dt: Math.min(.1, (now - (this.cloverLast || now)) / 1000) }); this.cloverLast = now; x.globalAlpha = P.cam ? .90 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.cloverFlat(x, Q, P, men, goal);
    const ring = (a, r, c, k = 1) => { for (const [q, w] of [[INK, .20], [c, .11]]) { x.strokeStyle = q; x.lineWidth = r * w; x.beginPath(); x.arc(a.x, a.y, r * k, 0, TAU); x.stroke(); } }, beat = 1 + .07 * Math.sin(t * 6);
    for (const m of men) if (m.can) { const a = this.cloverSee(m, .09, P); ring(a, a.r * 1.15, m.i === eye ? '#ffe14d' : '#fff', beat); } if (mine && Q.phase === 'zar') ring(P.die, P.die.r * 1.28, TEAMS[Q.L.seats[Q.S.turn]][0], beat);
    if (P.cam && Q.over !== null && Q.dwell > .04) { const a = Q.over === 'zar' ? P.die : this.cloverSee(this.cloverMan(Q.S.turn, Q.over), .09, P), r = Q.over === 'zar' ? P.die.r * 1.28 : a.r * 1.4; this.hogsArc(x, a, r, Q.dwell, r * 1.3); }
    const say = Q.no < 1.8; boardText(x, this.cloverWord(), P.text, end && Q.joy > 0 || say && [5, 6, 8].includes(Q.word) ? '#ffe14d' : say && Q.word === 7 ? '#ffd0d6' : '#fff'); x.restore();
  },
  cloverFlat(x, Q, P, men, goal) {
    const { W, H } = this, end = Q.phase === 'son'; if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a5dd5c'); g.addColorStop(1, '#3f9a45'); x.fillStyle = g; x.fillRect(0, 0, W, H); } drawRoad(x, P.cx, P.cy, P.R, Q.L.seats, Q.L.men); if (goal) { x.beginPath(); x.arc(P.cx + goal.x * P.R, P.cy + goal.y * P.R, P.r, 0, TAU); x.fillStyle = '#ffe14d'; x.fill(); }
    for (const m of [...men].sort((a, b) => a.y - b.y)) drawPawn(x, P.cx + m.x * P.R, P.cy + (m.y - m.h) * P.R - P.r * .3, P.r * (m.tight ? .55 : .68), m.seat, m.p === HOME); const u = Q.phase === 'don' ? 1 - Q.spin / ROLL : 0; drawDie(x, P.die.x, P.die.y - Math.abs(Math.sin(u * 9)) * u * P.die.r, P.die.r * 1.5, u > .15 ? 1 + (Q.spin * 14 | 0) % 6 : Q.die, u * u * 9);
    if (P.bot) { const i = sprite(end && Q.won ? 'robot-uzgun' : Q.joy > 0 ? 'robot-sevinc' : Q.phase === 'sec' ? 'robot-dusun' : 'robot-merhaba'); if (i?.width) x.drawImage(i, P.bot.x - P.bot.k / 2, P.bot.y - P.bot.k, P.bot.k, P.bot.k); }
  },
});
export { TRACK };
