// Pusula Kaptanı: ibre döner, sıradaki şamandıranın yönünü gösterince dümene basılır ve gemi ibrenin yönüne açılır.
// Tek başına oynarken ibre sekiz yönde durarak ilerler. Yarışta kesintisiz döner; yön ne kadar tutarsa o kadar yıldız kazanılır.
// Açılar derecedir: 0 kuzey, 90 doğu.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
import './rooms.js';
const TAU = Math.PI * 2, RAD = Math.PI / 180, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', TEAM = ['#1e7bff', '#ff3d5a'], BUOY = ['#ffcb2e', '#ff8a14', '#e13cff'], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);
export const COLS = 7, ROWS = 5, CHARTS = 3, WINS = 2, TURNS = 8, NEAR = [6, 11, 17];
const DWELL = .85, SPIN = [55, 66, 77], LAG = .1, GRACE = .18;   // LAG ve GRACE: kameranın eli geç görmesinin payı
GAMES.push({ id: 'compass', icon: 'pusula', art: ['tekne', 'robot-merhaba', 'robot-sevinc', 'robot-uzgun', 'ordek', 'ayi'], behind: true, load: root => import('./compass3d.js').then(m => m.open(root)), modes: [{ id: 'kolay', stars: [12, 18, 24] }, { id: 'robot', stars: [5, 9, 13] }, { id: 'iki', stars: [1, 3, 6] }] });
SPRITES.push('pusula');

export const bearing = (a, b) => (Math.atan2(b.x - a.x, a.y - b.y) / RAD + 360) % 360;
export const off = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
export const starsFor = err => err <= NEAR[0] ? 3 : err <= NEAR[1] ? 2 : err <= NEAR[2] ? 1 : 0;
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), away = (p, a, b) => { const l = gap(a, b) ** 2, u = clamp(((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l, 0, 1); return gap(p, { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }); };
// Yeni harita: başlangıç ve üç şamandıra. dirs verilirse duraklar karelerin ortasındadır ve yalnızca o yönler kullanılır.
export function newChart(dirs) {
  for (;;) {
    const P = [dirs ? { x: (Math.random() * COLS | 0) + .5, y: (Math.random() * ROWS | 0) + .5 } : { x: rnd(.8, COLS - .8), y: rnd(.8, ROWS - .8) }]; let was = null;
    for (let k = 0; k < 40 && P.length < 4; k++) {
      const a = P.at(-1), b = dirs ? { x: (Math.random() * COLS | 0) + .5, y: (Math.random() * ROWS | 0) + .5 } : { x: rnd(.8, COLS - .8), y: rnd(.8, ROWS - .8) }, d = gap(a, b), w = bearing(a, b);
      if (d < 1.9 || d > 5.2 || dirs && !dirs.some(q => off(q, w) < .01) || was !== null && off(w, was) < 40 || P.some(p => gap(p, b) < 1.4) || P.some((p, i) => i && away(b, P[i - 1], p) < .9) || P.slice(0, -1).some(p => away(p, a, b) < .9)) continue; P.push(b); was = w;
    }
    if (P.length < 4) continue; const isles = []; for (let k = 0; k < 60 && isles.length < 4; k++) { const p = { x: rnd(.6, COLS - .6), y: rnd(.6, ROWS - .6), k: k % 3 }; if (P.every((q, i) => !i || away(p, P[i - 1], q) > .95) && isles.every(q => gap(p, q) > 1.5)) isles.push(p); } return { P, isles };
  }
}
// Robotun hedefe göre kaç derece kayacağı. On denemenin üçünde şamandırayı kaçırır.
export const robotSlip = () => { const r = Math.random(), e = r < .3 ? rnd(20, 34) : r < .6 ? rnd(11.5, 16.5) : r < .85 ? rnd(6.5, 10.5) : rnd(0, 5); return Math.random() < .5 ? e : -e; };

Object.assign(Game.prototype, {
  compassPlace() {
    const { U, W, H } = this, tall = H > W; if (!tall) { const s = Math.min(W * .62 / COLS, H * .66 / ROWS), w = s * COLS, h = s * ROWS; return { s, w, h, x: W * .35 - w / 2, y: H * .55 - h / 2, dial: { x: W * .84, y: H * .465, r: Math.min(H * .165, W * .13) }, wheel: { x: W * .84, y: H * .77, r: H * .112 }, chips: { x: W * .35, y: H * .1 } }; }
    const top = U * .53, end = H - U * (H > W * 1.5 ? .27 : .235), all = end - top, s = Math.min(W * .9 / COLS, all * .54 / ROWS), w = s * COLS, h = s * ROWS, room = all - h - U * .04, r = Math.min(W * .23, room / 2), y = top + h + U * .04 + room / 2; return { s, w, h, x: W / 2 - w / 2, y: top, dial: { x: W * .32, y, r }, wheel: { x: W * .76, y, r: Math.min(W * .17, r * .85) }, chips: { x: W / 2, y: U * .43 } };
  },
  compassSpots() { return this.compass_ && !this.compass_.end ? [this.compassPlace().wheel] : []; },
  compassDeal() {
    const o = this.compass_, solo = this.mode.id === 'kolay', round = (o?.round ?? -1) + 1, { P, isles } = newChart(solo ? round ? [0, 45, 90, 135, 180, 225, 270, 315] : [0, 90, 180, 270] : null);
    this.compass_ = { solo, round, P, isles, turn: solo ? 0 : round % 2, legs: [0, 0], turns: [0, 0], sum: [0, 0], wins: o?.wins || [0, 0], ang: rnd(0, 360), idx: 0, dwell: 0, was: null, aim: null, sail: null, hint: null, tries: 0, out: false, press: 0, end: 0, win: null, t: 0, last: false }; this.compassAim();
  },
  // Sıradaki şamandıranın yönü.
  compassGoal(w = this.compass_.turn) { const { P, legs } = this.compass_; return bearing(P[legs[w]], P[legs[w] + 1]); },
  // Yeni sıra: ibre hedeften uzakta başlar, böylece kimseye hazır yön düşmez.
  compassAim() {
    const Q = this.compass_, g = this.compassGoal(), bot = this.mode.id === 'robot' && Q.turn; if (Q.solo) { Q.idx = Math.round(g / 45) - (2 + Math.random() * 3 | 0); Q.dwell = 0; Q.was = null; Q.ang = Q.idx * 45; } else Q.ang = (g - (bot ? rnd(70, 110) : rnd(130, 260)) + 360) % 360;
    Q.aim = bot ? g + robotSlip() : null; Q.out = false;
  },
  compass(dt, hands) {
    this.stars = this.mode.stars; if (!this.compass_) this.compassDeal(); const Q = this.compass_, P = this.compassPlace(); Q.t += dt; Q.press = Math.max(0, Q.press - dt * 4);
    if (Q.end > 0) { if ((Q.end -= dt) <= 0) { if (Q.last) { Q.end = .001; this.finish(); } else this.compassDeal(); } return; }
    const over = h => Math.hypot(h.l[8].x - P.wheel.x, h.l[8].y - P.wheel.y) < P.wheel.r * 1.12, seen = hands.filter(h => !h.lost), on = seen.some(h => over(h) && (!this.touch || h.tap)), enter = on && (this.touch || Q.out); Q.out = seen.length > 0 && !seen.some(over);
    if (Q.sail) { if ((Q.sail.t += dt) >= Q.sail.dur) this.compassLand(); return; }
    if (Q.t < .7) return;
    if (Q.solo) { if ((Q.dwell += dt) >= DWELL) { Q.was = Q.idx; Q.idx++; Q.dwell = 0; this.say('tick', .25); } Q.ang += (Q.idx * 45 - Q.ang) * (1 - Math.exp(-dt * 22)); }
    else { const was = Q.ang; Q.ang = (was + SPIN[Q.round] * dt) % 360; if (Q.aim !== null) { const d = ((Q.aim - was) % 360 + 360) % 360; if (d <= SPIN[Q.round] * dt) { Q.ang = Q.aim; this.compassGo(Q.aim); } return; } }
    if (!enter) return; const goal = this.compassGoal();
    // Tek başına oynarken ibre yeni atladıysa bir önceki yön de sayılır.
    this.compassGo(Q.solo ? (Q.dwell < GRACE && Q.was !== null && off(Q.was * 45, goal) < 1 ? Q.was : Q.idx) * 45 : Q.ang - (this.touch ? 0 : LAG * SPIN[Q.round]));
  },
  compassGo(a) {
    const Q = this.compass_, from = Q.P[Q.legs[Q.turn]], to = Q.P[Q.legs[Q.turn] + 1], stars = Q.solo ? off(a, this.compassGoal()) < 1 ? Math.max(1, 3 - Q.tries) : 0 : starsFor(off(a, this.compassGoal())); Q.ang = a; Q.press = 1; Q.sail = { a, from, to, stars, t: 0, dur: stars ? .7 + gap(from, to) * .25 : 1.5 }; Q.hint = stars ? null : this.compassGoal(); this.say('tick', .9); if (!stars) this.say('miss', .6);
  },
  // Geminin haritadaki yeri. Kaçıran gemi biraz açılıp geri döner.
  compassShip(w) {
    const Q = this.compass_, S = Q.sail; if (!S || w !== Q.turn) return Q.P[Q.legs[w]]; const u = clamp(S.t / S.dur, 0, 1); if (S.stars) { const e = u * u * (3 - 2 * u); return { x: S.from.x + (S.to.x - S.from.x) * e, y: S.from.y + (S.to.y - S.from.y) * e }; }
    const e = Math.sin(u * Math.PI) * .9; return { x: S.from.x + Math.sin(S.a * RAD) * e, y: S.from.y - Math.cos(S.a * RAD) * e };
  },
  compassLand() {
    const Q = this.compass_, S = Q.sail, w = Q.turn, B = this.compassPlace(), X = B.x + S.to.x * B.s, Y = B.y + S.to.y * B.s; Q.sail = null; Q.turns[w]++;
    if (S.stars) { Q.legs[w]++; Q.tries = 0; Q.sum[w] += S.stars; this.chime([0, 4, 7][Q.legs[w] - 1], .5); if (Q.solo || this.mode.id === 'robot' && !w) { this.gain(S.stars, X, Y); if (S.stars > 1) this.bestSeries = Math.max(this.bestSeries, ++this.series); } } else { Q.tries++; if (!w || this.mode.id === 'iki') this.series = 0; }
    if (Q.solo) { if (Q.legs[0] === 3) { Q.end = 2.6; Q.win = 0; Q.last = Q.round >= CHARTS - 1; this.confetti(); this.say('star'); } else if (S.stars) this.compassAim(); return; }
    // İki oyuncu eşit sayıda sıra kullanınca bakılır: önce kim daha ileride, sonra kimin yıldızı çok.
    const [a, b] = Q.legs; if (Q.turns[0] === Q.turns[1] && (a === 3 || b === 3 || Q.turns[0] >= TURNS)) { const d = a - b || Q.sum[0] - Q.sum[1]; this.compassEnd(d > 0 ? 0 : d < 0 ? 1 : null); return; }
    Q.turn = 1 - w; Q.hint = null; this.compassAim();
  },
  compassEnd(w) {
    const Q = this.compass_; Q.end = 3; Q.win = w; if (w !== null) Q.wins[w]++; if (this.mode.id === 'iki') this.score = Math.max(...Q.wins) * 3;
    if (w === 0 || w && this.mode.id === 'iki') { this.confetti(); this.say('star'); } else this.say(w === null ? 'tick' : 'miss', .7); Q.last = Math.max(...Q.wins) >= WINS || Q.round >= CHARTS - 1;
  },

  // ---- çizim
  compassDraw(x, dt = .016) {
    const Q = this.compass_; if (!Q || this.over) return; const { U, W, H } = this, P = this.compassPlace(), { s } = P, t = this.clock, cam = !this.touch, bot = this.mode.id === 'robot', S = this.view?.scene?.isles ? this.view.scene : null, TOY = [Q.solo ? 'robot-merhaba' : 'ordek', bot ? 'robot-merhaba' : 'ayi'], at = p => ({ x: P.x + p.x * s, y: P.y + p.y * s }), pic = (k, X, Y, z, a = 0) => { x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(sticker(k), -z / 2, -z / 2, z, z); x.restore(); };
    const box = (X, Y, w, h, q, c, line = INK, lw = U * .006) => { x.beginPath(); x.roundRect(X, Y, w, h, q); x.fillStyle = c; x.fill(); if (line) { x.strokeStyle = line; x.lineWidth = lw; x.stroke(); } }, word = (k, X, Y, z, c) => { x.font = `800 ${z}px ${FONT}`; x.fillStyle = c; x.fillText(k, X, Y + z * .06); };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.globalAlpha = cam ? .35 : 1; if (!S || cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d3b66'); g.addColorStop(1, '#0f6f8f'); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el, haritanın ve pusulanın arkasında
    if (S) this.compassScene(x, S, P, dt); else {
    // Deniz haritası. Kenarlarındaki harfler pusuladakilerle aynıdır.
    const m = s * .3; x.globalAlpha = cam ? .7 : 1; box(P.x - m, P.y - m, P.w + m * 2, P.h + m * 2, s * .22, '#f3dca6', INK, U * .007); box(P.x, P.y, P.w, P.h, s * .12, '#3fb6e8', '#a9793b', U * .004); x.globalAlpha = 1;
    x.strokeStyle = '#ffffff55'; x.lineWidth = s * .035; for (let j = 0; j < 14; j++) { const X = P.x + s * (.5 + j * 2.63 % (COLS - 1)), Y = P.y + s * (.35 + j * 1.71 % (ROWS - .7)) + Math.sin(t * 1.4 + j) * s * .05; x.beginPath(); x.arc(X - s * .1, Y, s * .1, Math.PI, TAU); x.arc(X + s * .1, Y, s * .1, Math.PI, TAU); x.stroke(); }
    [[P.x + P.w / 2, P.y - m / 2], [P.x + P.w + m / 2, P.y + P.h / 2], [P.x + P.w / 2, P.y + P.h + m / 2], [P.x - m / 2, P.y + P.h / 2]].forEach(([X, Y], i) => word(T.compass[i], X, Y, s * .27, i ? INK : '#d3122e'));
    for (const o of Q.isles) { const a = at(o); x.beginPath(); x.ellipse(a.x, a.y + s * .08, s * .42, s * .26, 0, 0, TAU); x.fillStyle = '#ffe6a3'; x.fill(); x.strokeStyle = '#d9a64a'; x.lineWidth = s * .035; x.stroke(); x.beginPath(); x.ellipse(a.x, a.y, s * .27, s * .16, 0, 0, TAU); x.fillStyle = '#4fb84a'; x.fill(); if (o.k) { x.strokeStyle = '#8a5a30'; x.lineWidth = s * .07; x.beginPath(); x.moveTo(a.x, a.y); x.quadraticCurveTo(a.x + s * .03, a.y - s * .2, a.x + s * .1, a.y - s * .36); x.stroke(); x.strokeStyle = '#1f8a3a'; x.lineWidth = s * .08; for (const d of [-2.7, -2, -1.1, -.3]) { x.beginPath(); x.moveTo(a.x + s * .1, a.y - s * .36); x.quadraticCurveTo(a.x + s * .1 + Math.cos(d) * s * .18, a.y - s * .42 + Math.sin(d) * s * .1, a.x + s * .1 + Math.cos(d) * s * .26, a.y - s * .3 + Math.sin(d) * s * .06); x.stroke(); } } }
    // Gidilen yol düz, ilk iki haritada sıradaki yol kesik çizgidir.
    for (const w of Q.solo ? [0] : [0, 1]) { x.strokeStyle = TEAM[w]; x.lineWidth = s * .07; x.globalAlpha = .75; x.beginPath(); for (let i = 0; i <= Q.legs[w]; i++) { const a = at(Q.P[i]); x.lineTo(a.x + (Q.solo ? 0 : (w * 2 - 1) * s * .05), a.y); } x.stroke(); x.globalAlpha = 1; }
    if (Q.solo && !Q.end && (Q.round < CHARTS - 1 || Q.tries > 1)) { const a = at(Q.P[Q.legs[0]]), b = at(Q.P[Q.legs[0] + 1]); x.setLineDash([s * .02, s * .17]); x.strokeStyle = '#fff'; x.lineWidth = s * .09; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); x.setLineDash([]); }
    Q.P.forEach((p, i) => { if (!i) return; const a = at(p), next = !Q.end && Q.legs[Q.turn] === i - 1, done = Q.legs[Q.turn] >= i, bob = Math.sin(t * 2.4 + i) * s * .03; if (next) { x.beginPath(); x.arc(a.x, a.y, s * (.4 + .07 * Math.sin(t * 6)), 0, TAU); x.fillStyle = '#ffffff70'; x.fill(); x.strokeStyle = TEAM[Q.turn]; x.lineWidth = s * .06; x.stroke(); } x.globalAlpha = done && !Q.end ? .6 : 1; buoy(x, a.x, a.y + bob, s * .62, BUOY[i - 1], i, word); x.globalAlpha = 1; });
    for (const w of Q.solo ? [0] : [1 - Q.turn, Q.turn]) { const a = at(this.compassShip(w)), k = Q.solo ? 0 : (w * 2 - 1) * s * .3, mine = w === Q.turn && !Q.end, z = s * (mine || Q.solo ? .95 : .78), sad = Q.sail && !Q.sail.stars && w === Q.turn, hop = Q.end && Q.win === w ? Math.abs(Math.sin(t * 6)) * s * .12 : 0, X = a.x + k, Y = a.y - hop; x.beginPath(); x.ellipse(X, Y + z * .3, z * .42, z * .13, 0, 0, TAU); x.fillStyle = TEAM[w]; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = s * .04; x.stroke(); const tilt = Math.sin(t * 2 + w) * .06 + (sad ? Math.sin(t * 24) * .12 : 0); pic(bot && w ? sad ? 'robot-uzgun' : Q.win === 1 ? 'robot-sevinc' : TOY[1] : TOY[w], X - z * .13, Y - z * .12, z * .62, tilt); pic('tekne', X, Y, z, tilt); }
    // Pusula: kaçırınca doğru yön sarı dilimle gösterilir.
    const D = P.dial, R = D.r; x.globalAlpha = cam ? .85 : 1; x.beginPath(); x.arc(D.x, D.y, R, 0, TAU); x.fillStyle = '#d99a2b'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .007; x.stroke(); x.beginPath(); x.arc(D.x, D.y, R * .86, 0, TAU); x.fillStyle = '#fff8e6'; x.fill(); x.globalAlpha = 1; x.strokeStyle = '#8a5a30'; x.lineWidth = R * .02; x.stroke();
    if (Q.hint !== null && !Q.end) { const h = (Q.hint - 90) * RAD, q = (Q.solo ? 20 : NEAR[2]) * RAD; x.beginPath(); x.moveTo(D.x, D.y); x.arc(D.x, D.y, R * .85, h - q, h + q); x.closePath(); x.fillStyle = '#ffd84d'; x.fill(); }
    for (let i = 0; i < 24; i++) { const a = i * 15 * RAD, l = i % 6 ? i % 3 ? .06 : .13 : 0; if (!l) continue; x.strokeStyle = INK; x.lineWidth = R * (i % 3 ? .015 : .035); x.beginPath(); x.moveTo(D.x + Math.sin(a) * R * .8, D.y - Math.cos(a) * R * .8); x.lineTo(D.x + Math.sin(a) * R * (.8 - l), D.y - Math.cos(a) * R * (.8 - l)); x.stroke(); }
    for (let i = 0; i < 4; i++) word(T.compass[i], D.x + [0, 1, 0, -1][i] * R * .66, D.y + [-1, 0, 1, 0][i] * R * .66, R * .27, i ? INK : '#d3122e');
    x.save(); x.translate(D.x, D.y); x.rotate(Q.ang * RAD); for (const [k, c] of [[1, '#e5203a'], [-1, '#b9c0d4']]) { x.beginPath(); x.moveTo(-R * .1, 0); x.lineTo(0, -R * (k > 0 ? .8 : .42) * k); x.lineTo(R * .1, 0); x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = R * .03; x.stroke(); } x.beginPath(); x.arc(0, 0, R * .09, 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); x.stroke(); x.restore();
    // Dümen. Sıra robottayken soluktur.
    const V = P.wheel, mine = !Q.end && !Q.sail && Q.aim === null; x.globalAlpha = mine ? 1 : .55; helm(x, V.x, V.y, V.r * (1 - Q.press * .08 + (mine ? .025 * Math.sin(t * 5) : 0)), Q.press * .7, TEAM[Q.turn]); x.globalAlpha = 1;
    }
    if (Q.solo) { const w = U * .3, h = U * .085, { x: X, y: Y } = P.chips; box(X - w / 2, Y - h / 2, w, h, h / 2, TEAM[0], INK); pic(TOY[0], X - w * .32, Y, h * 1.3); for (let k = 0; k < CHARTS; k++) { x.beginPath(); x.arc(X + w * (-.02 + k * .17), Y, h * .22, 0, TAU); x.fillStyle = k < Q.round || Q.end ? '#ffcb2e' : k === Q.round ? '#fff' : '#0005'; if (k > Q.round) x.fillStyle = '#0005'; x.fill(); } }
    else for (const i of [0, 1]) { const on = Q.end ? Q.win === i : Q.turn === i, w = U * .24, h = U * .1 * (on ? 1.1 + .03 * Math.sin(t * 6) : .9), cx = P.chips.x + (i ? 1 : -1) * U * .135, Y = P.chips.y; x.globalAlpha = on ? 1 : .6; box(cx - w / 2, Y - h / 2, w, h, h / 2, TEAM[i], on ? '#fff' : INK, U * .008); pic(TOY[i], cx - w * .28, Y, h * 1.25); for (let k = 0; k < WINS; k++) { x.beginPath(); x.arc(cx + w * (.08 + k * .2), Y, h * .17, 0, TAU); x.fillStyle = k < Q.wins[i] ? '#ffcb2e' : '#0005'; x.fill(); } x.globalAlpha = 1; }
    // Yön tutunca kazanılan yıldızlar.
    if (Q.sail?.stars && Q.sail.t < 1.3) { const n = Q.sail.stars, z = P.dial.r * .3, u = Math.min(1, Q.sail.t * 5); for (let k = 0; k < n; k++) star(x, P.dial.x + (k - (n - 1) / 2) * z * 1.15, P.dial.y - z * .07, z * .55 * u); }
    x.restore();
  },
  // Üç boyutlu deniz (compass3d.js). Yazılar okunur kalsın diye sahnenin üstüne burada yazılır.
  compassScene(x, S, P, dt) {
    const Q = this.compass_, { W, H, U } = this, { s } = P, t = this.clock, cam = !this.touch, bot = this.mode.id === 'robot', at = p => ({ x: P.x + p.x * s, y: P.y + p.y * s }), both = Q.solo ? [0] : [0, 1], G = Q.sail;
    const ships = both.map(w => { const p = this.compassShip(w), i = Q.legs[w], sad = !!G && !G.stars && w === Q.turn, going = G && w === Q.turn, goal = i < 3 ? bearing(Q.P[i], Q.P[i + 1]) : bearing(Q.P[2], Q.P[3]), last = i ? bearing(Q.P[i - 1], Q.P[i]) : goal, near = !Q.solo && gap(this.compassShip(0), this.compassShip(1)) < .7; return { ...at(p), p, x: at(p).x + (near ? (w * 2 - 1) * s * .30 : 0), w, s: s * (Q.solo ? 1.25 : w === Q.turn || Q.end ? 1.12 : .95), turn: going ? G.a : i ? last : Q.solo ? 90 : 90 - w * 180, tilt: sad ? Math.sin(t * 24) * .14 : 0, hop: Q.end && Q.win === w ? Math.abs(Math.sin(t * 6)) * s * .16 : 0, who: Q.solo || bot && w ? 'robot' : w ? 'ayi' : 'ordek', mood: sad ? 'saskin' : Q.end && Q.win === w || going && G.stars ? 'sevinc' : 'gulumse' }; });
    // Yanına gemi gelen şamandıra küçülüp yukarı kayar, gemiyi örtmez.
    const buoys = Q.P.slice(1).map((p, i) => { const a = at(p), u = clamp(1.6 - Math.min(...ships.map(q => gap(q.p, p))) * 2, 0, 1); return { x: a.x + s * .34 * u, y: a.y - s * .34 * u, s: s * (1 - .3 * u), u, n: i + 1 }; });
    const path = both.flatMap(w => Q.P.slice(0, Q.legs[w]).map((p, i) => { const k = Q.solo ? 0 : (w * 2 - 1) * s * .06, a = at(p), b = at(Q.P[i + 1]); return { a: { x: a.x + k, y: a.y }, b: { x: b.x + k, y: b.y }, w }; })); if (G?.stars) { const a = at(G.from), q = ships.find(o => o.w === Q.turn); path.push({ a, b: { x: q.x, y: q.y }, w: Q.turn }); } if (Q.solo && !Q.end && (Q.round < CHARTS - 1 || Q.tries > 1)) path.push({ a: at(this.compassShip(0)), b: at(Q.P[Q.legs[0] + 1]), w: null });
    const next = Q.end ? null : at(Q.P[Q.legs[Q.turn] + 1]), art = S.render({ P, W, H, U, cam, isles: Q.isles.map(o => ({ ...at(o), k: o.k })), ships, buoys, next, path, marks: T.compass, ang: Q.ang, hint: Q.end ? null : Q.hint, wide: Q.solo ? 20 : NEAR[2], press: Q.press, mine: !Q.end && !G && Q.aim === null, turn: Q.turn, t, dt }); x.globalAlpha = cam ? .92 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1;
    const word = (k, X, Y, z, c, edge) => { x.font = `800 ${z}px ${FONT}`; if (edge) { x.lineWidth = z * .22; x.strokeStyle = edge; x.strokeText(k, X, Y + z * .06); } x.fillStyle = c; x.fillText(k, X, Y + z * .06); }, m = s * .3; [[P.x + P.w / 2, P.y - m / 2], [P.x + P.w + m / 2, P.y + P.h / 2], [P.x + P.w / 2, P.y + P.h + m / 2], [P.x - m / 2, P.y + P.h / 2]].forEach(([X, Y], i) => word(T.compass[i], X, Y, s * .30, i ? INK : '#c00d28', '#fff3d6'));
    for (const b of buoys) if (b.u < .4) word(b.n, b.x, b.y - b.s * .20, b.s * .40, INK, '#fff');
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  compassFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function star(x, X, Y, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? r * .48 : r; x.lineTo(X + Math.sin(a) * q, Y - Math.cos(a) * q); } x.closePath(); x.fillStyle = '#ffcb2e'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
function buoy(x, X, Y, s, color, n, word) {
  x.beginPath(); x.ellipse(X, Y + s * .3, s * .5, s * .16, 0, 0, TAU); x.fillStyle = '#ffffff90'; x.fill(); x.strokeStyle = INK; x.lineWidth = s * .06; x.beginPath(); x.ellipse(X, Y + s * .26, s * .5, s * .17, 0, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.beginPath(); x.moveTo(X - s * .13, Y - s * .5); x.lineTo(X + s * .13, Y - s * .5); x.lineTo(X + s * .36, Y + s * .22); x.quadraticCurveTo(X, Y + s * .36, X - s * .36, Y + s * .22); x.closePath(); x.fillStyle = color; x.fill(); x.stroke(); x.beginPath(); x.arc(X, Y - s * .56, s * .13, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.stroke(); word(n, X, Y + s * .02, s * .52, INK);
}
export function helm(x, X, Y, r, turn, color) {
  x.save(); x.translate(X, Y); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = color; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .07; x.stroke(); x.rotate(turn); for (const [c, w] of [[INK, .2], ['#c9803a', .12]]) { x.strokeStyle = c; x.lineWidth = r * w; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; x.beginPath(); x.moveTo(Math.cos(a) * r * .15, Math.sin(a) * r * .15); x.lineTo(Math.cos(a) * r * .78, Math.sin(a) * r * .78); x.stroke(); } x.lineWidth = r * (w + .04); x.beginPath(); x.arc(0, 0, r * .5, 0, TAU); x.stroke(); } x.beginPath(); x.arc(0, 0, r * .17, 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .05; x.stroke(); x.restore();
}
