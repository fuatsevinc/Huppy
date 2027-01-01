// Mangala: kuyudaki taşlar sırayla dağıtılır. Son taş hazineye düşerse bir daha oynanır; karşıda çift yapan ve kendi boş kuyusuna düşüren taşları toplar.
// Kurallar ve robot sow-rules.js'te, sahne sow3d.js'tedir; sahne açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { PITS, STORE, open, path, play, robot, start } from './sow-rules.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .75;
export const SIDE = ['#1e7bff', '#ff3d5a'], GEMS = ['#ff4d6a', '#2f9bff', '#ffc21f', '#35c95d', '#a45bff', '#ff8a2a'];
const STEP = .24, PAUSE = .55, THINK = 1.15, LAST = 2.8;
const MODES = { kolay: { n: 3, stars: [8, 14, 19] }, orta: { n: 4, stars: [12, 18, 25] }, zor: { n: 4, stars: [10, 17, 25] }, iki: { n: 4, stars: [15, 25, 30] } };
GAMES.push({ id: 'sow', icon: 'mangala', art: ['mangala', 'robot-sevinc', 'robot-merhaba'], glass: true, load: root => import('./sow3d.js').then(m => m.open(root)), modes: Object.entries(MODES).map(([id, m]) => ({ id, stars: m.stars })) });
SPRITES.push('mangala');

Object.assign(Game.prototype, {
  sowStart() {
    const { n } = MODES[this.mode?.id] || MODES.kolay, B = start(n); let id = 0;
    this.sow_ = { B, cells: B.map(k => Array.from({ length: k }, () => id++)), air: [], turn: 0, phase: 'oyna', t: 0, pt: 0, idle: 0, no: 9, word: 0, over: null, stay: null, dwell: 0, press: false, pad: null, mark: [], won: null, go: 0 };
  },
  sowDuo() { return this.mode?.id === 'iki'; },
  // c: iki kuyu arası. Yan ekranda tahta yatar, dik ekranda ayağa kalkar: kendi kuyuların solda, hazinen altta olur.
  sowPlace() {
    const { U, W, H, touch } = this, wide = W > H, cam = !touch, slim = H > W * 1.5; let c, X, Y, text, bot;
    if (wide) { c = Math.min(W * .88 / 8.4, H * .185); X = W * .475; Y = H * .605; text = { x: W * .425, y: H * .205, z: H * .058, w: W * .31, lines: 2 }; bot = { x: W * .20, y: H * .245, s: Math.min(H * .2, W * .12) }; }
    else { const y0 = U * (slim ? .49 : .46), y1 = H - (cam ? U * .29 : U * .05); c = Math.min((y1 - y0) / 7.8, W * .2); X = W * .385; Y = (y0 + y1) / 2; text = { x: W * .5, y: U * (slim ? .395 : .38), z: U * .055, w: W * .94, lines: 1 }; bot = { x: W * .845, y: Y - c * 1.3, s: U * .22 }; }
    const at = Array.from({ length: 14 }, (_, i) => { const big = i % 7 === 6, S = wide ? 3.58 : 3.42, k = wide ? .6 : .68, a = i === 6 ? S : i === 13 ? -S : i < 6 ? i - 2.5 : 9.5 - i, b = big ? 0 : i < 6 ? k : -k, out = i < 7 ? 1 : -1, q = big ? { a, b: out * 1.02 } : { a, b: out * (wide ? 1.13 : 1.27) }, put = (a, b) => wide ? { x: X + a * c, y: Y + b * c } : { x: X - b * c, y: Y + a * c }; return { ...put(a, b), rx: (wide ? .43 : big ? 1.12 : .5) * c, ry: (wide ? big ? 1 : .43 : big ? .34 : .44) * c, big, tag: put(q.a, q.b) }; });
    return { c, X, Y, wide, at, text, bot, w: (wide ? 8.4 : 3.05) * c, h: (wide ? 2.72 : 7.8) * c };
  },
  sowMine() { const Q = this.sow_; return Q.phase === 'oyna' && (this.sowDuo() || Q.turn === 0); },
  sowSpots() { const Q = this.sow_; if (!Q || !this.sowMine()) return []; const P = this.sowPlace(); return open(Q.B, Q.turn).map(i => ({ id: i, x: P.at[i].x, y: P.at[i].y, r: P.c * .5 })); },
  sowOver(p) { let best = null, d = 1.02; for (const s of this.sowSpots()) { const k = Math.hypot((s.x - p.x) * (this.W > this.H ? 1 : .65), s.y - p.y) / s.r; if (k < d) { d = k; best = s.id; } } return best; },
  sow(dt, hands) {
    this.stars = this.mode?.stars || MODES.kolay.stars; if (!this.sow_) this.sowStart(); const Q = this.sow_; for (const k of ['t', 'pt', 'no', 'idle']) Q[k] += dt; if (!hands.some(h => !h.lost)) Q.press = false; if (this.ending > 0 || this.over) return;
    if (Q.phase === 'son') { if (Q.pt > LAST) this.finish(); return; }
    if (Q.phase === 'ek') { if (Q.pt >= STEP) { Q.pt = 0; this.sowDrop(); } return; } if (Q.phase === 'al') { if (Q.pt >= PAUSE) this.sowTake(); return; } if (Q.phase === 'topla') { if (Q.pt >= PAUSE) this.sowRest(); return; }
    if (!this.sowMine()) { if (Q.pt >= THINK) this.sowGo(robot(Q.B, 1, this.mode?.id)); return; }
    this.sowKeys(Q); if (Q.phase !== 'oyna') return; const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.sowOver(tip) : null;
    if (this.touch) { Q.over = at; if (!tip) Q.press = false; else if (!Q.press) { Q.press = true; Q.pad = null; if (at !== null) this.sowGo(at); } return; }
    // Kamerada aynı kuyu, parmak oradan ayrılmadan ikinci kez seçilmez.
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; } if (Q.stay !== at) Q.stay = null; if (at === null || Q.stay !== null) return; Q.dwell += dt / HOLD; if (Q.dwell >= 1) { Q.stay = at; this.sowGo(at); }
  },
  sowTell(i) { const Q = this.sow_; Q.word = i; Q.no = 0; },
  sowGo(i) { const Q = this.sow_; if (Q.phase !== 'oyna' || !open(Q.B, Q.turn).includes(i)) return; Q.move = play(Q.B, i, Q.turn); Object.assign(Q, { phase: 'ek', pt: STEP * .3, go: 0, from: i, air: Q.cells[i], over: null, dwell: 0, mark: [], idle: 0, no: 9 }); Q.cells[i] = []; this.say('catch', 1.1); },
  sowDrop() {
    const Q = this.sow_, m = Q.move, k = m.way[Q.go]; Q.cells[k].push(Q.air.shift()); Q.B = Q.cells.map(c => c.length); this.say('tick', .9 + Q.go * .05); if (k === STORE[Q.turn]) this.sowScore(1); if (++Q.go < m.way.length) return;
    if (m.take.length) { Object.assign(Q, { phase: 'al', mark: m.take }); this.sowTell(Q.turn && !this.sowDuo() ? 9 : m.why === 'cift' ? 3 : 4); return; } if (m.again) { this.say('star', 1.1); this.sowTell(Q.turn && !this.sowDuo() ? 6 : 2); } this.sowNext();
  },
  sowScore(n) { const Q = this.sow_, p = this.sowPlace().at[STORE[Q.turn]]; if (this.sowDuo()) this.score = Math.max(Q.cells[6].length, Q.cells[13].length); else if (Q.turn === 0) this.gain(n, p.x, p.y); },
  sowMove(cells, who) { const Q = this.sow_, S = STORE[who]; let n = 0; for (const k of cells) { n += Q.cells[k].length; Q.cells[S].push(...Q.cells[k]); Q.cells[k] = []; } Q.B = Q.cells.map(c => c.length); return n; },
  sowTake() { const Q = this.sow_, n = this.sowMove(Q.move.take, Q.turn), p = this.sowPlace().at[STORE[Q.turn]]; this.sowScore(n); this.burst(p.x, p.y, SIDE[Q.turn], 14); this.say(Q.turn && !this.sowDuo() ? 'whoosh' : 'pop', 1); Q.mark = []; this.sowNext(); },
  sowNext() { const Q = this.sow_, m = Q.move; Q.pt = 0; Q.pad = null; if (m.over) { Q.phase = 'topla'; Q.mark = m.rest; return; } Q.phase = 'oyna'; Q.turn = m.next; Q.idle = 0; },
  // Kuyular boşaldı: kalan taşlar yerini bulur, hazineler karşılaştırılır.
  sowRest() {
    const Q = this.sow_, m = Q.move, n = this.sowMove(m.rest, m.to); Q.turn = m.to; if (n) this.sowScore(n); Q.mark = []; const [a, b] = STORE.map(k => Q.B[k]); Object.assign(Q, { phase: 'son', pt: 0, won: a === b ? -1 : a > b ? 0 : 1 });
    if (Q.won === 1 && !this.sowDuo()) this.say('miss', .7); else { this.say('level'); this.confetti(); }
  },
  // Kolay sürümde parlayan kuyular: bir daha oynatan ya da taş toplatan hamleler.
  sowGood() { const Q = this.sow_; if (this.mode?.id !== 'kolay' || !this.sowMine()) return []; if (Q.soft?.B !== Q.B) { const all = open(Q.B, 0).map(i => ({ i, r: play(Q.B, i, 0) })), a = all.filter(o => o.r.again), b = all.filter(o => o.r.take.length); Q.soft = { B: Q.B, list: (a.length ? a : b).map(o => o.i) }; } return Q.soft.list; },
  sowKeys(Q) { const l = this.sowPad; if (!l?.length) return; this.sowPad = null; for (const a of l) { const S = this.sowSpots(); if (!S.length) return; Q.idle = 0; const me = S.find(s => s.id === Q.pad); if (!me) { Q.pad = S[0].id; continue; } if (!Array.isArray(a)) { this.sowGo(me.id); return; } const wide = this.W > this.H, d = (wide ? a[0] : a[1]) * (wide && Q.turn ? -1 : 1) * (!wide && Q.turn ? -1 : 1); if (d) { Q.pad = S[(S.indexOf(me) + d + S.length) % S.length].id; this.say('tick', 1.1); } } },
  sowWord() {
    const Q = this.sow_, w = T.sowWords, duo = this.sowDuo(); if (Q.phase === 'son') return Q.won < 0 ? w[10] : duo ? w[11 + Q.won] : w[Q.won ? 8 : 7]; if (Q.no < 1.9) return w[Q.word]; if (duo) return w[13 + Q.turn]; return Q.turn ? w[5] : w[this.touch ? 0 : 1];
  },

  // ---- çizim
  sowDraw(x) {
    const Q = this.sow_; if (!Q || this.over) return; const { W, H } = this, P = this.sowPlace(), t = this.clock, cam = !this.touch, on = Q.over ?? Q.pad, mine = this.sowMine(), can = mine ? open(Q.B, Q.turn) : [], good = this.sowGood(), to = mine && on !== null && Q.B[on] ? path(Q.B, on, Q.turn).at(-1) : null, scene = this.view?.scene?.sows ? this.view.scene : null, view = { Q, P, W, H, cam, t, on, can, good, to, duo: this.sowDuo() }; x.save(); x.lineCap = x.lineJoin = 'round';
    if (scene) { const now = performance.now(); scene.seat(P, W, H, cam); const art = scene.render({ ...view, dt: Math.min(.1, (now - (this.sowLast || now)) / 1000) }); this.sowLast = now; x.globalAlpha = cam ? .92 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.sowFlat(x, view);
    // Kuyuların yanında taş sayısı; hazinelerinki büyüktür.
    P.at.forEach((p, i) => { const n = Q.B[i], r = P.c * (p.big ? .25 : .155), who = i < 7 ? 0 : 1, { x: X, y: Y } = p.tag; x.globalAlpha = n || p.big ? 1 : .55; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = p.big ? SIDE[who] : '#fffaf0'; x.fill(); x.strokeStyle = p.big ? '#fff' : SIDE[who]; x.lineWidth = r * .16; x.stroke(); x.font = `900 ${r * 1.25}px Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = p.big ? '#fff' : INK; x.fillText(n, X, Y + r * .07); x.globalAlpha = 1; });
    if (cam && mine && Q.over !== null && Q.stay === null && Q.dwell > .05) { const p = P.at[Q.over]; this.hogsArc(x, p, P.c * .5, Q.dwell, P.c * .45); }
    const bad = Q.phase === 'son' ? Q.won === 1 && !this.sowDuo() : Q.no < 1.9 && (Q.word === 6 || Q.word === 9), hot = Q.phase === 'son' || Q.no < 1.9; boardText(x, this.sowWord(), P.text, bad ? '#ffd0d6' : hot ? '#ffe14d' : this.sowDuo() ? ['#9fd0ff', '#ffb3c0'][Q.turn] : '#fff'); x.restore();
  },
  sowFlat(x, { Q, P, W, H, cam, t, on, can, good, to, duo }) {
    if (!cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d79a5b'); g.addColorStop(1, '#a8743f'); x.fillStyle = g; x.fillRect(0, 0, W, H); } const { c } = P; x.beginPath(); x.roundRect(P.X - P.w / 2, P.Y - P.h / 2, P.w, P.h, c * .5); x.fillStyle = '#6d4325'; x.fill(); x.strokeStyle = '#2c1609'; x.lineWidth = c * .05; x.stroke();
    P.at.forEach((p, i) => { x.beginPath(); x.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, TAU); x.fillStyle = '#3d2212'; x.fill(); const lit = i === on || i === to || Q.mark.includes(i) || good.includes(i); x.strokeStyle = lit ? '#ffd23c' : can.includes(i) ? '#fff' : SIDE[i < 7 ? 0 : 1]; x.lineWidth = c * (lit ? .07 + .02 * Math.sin(t * 7) : .04); x.stroke(); });
    const dot = (id, X, Y) => { x.beginPath(); x.arc(X, Y, c * .12, 0, TAU); x.fillStyle = GEMS[id % 6]; x.fill(); x.strokeStyle = '#0005'; x.lineWidth = c * .015; x.stroke(); }; Q.cells.forEach((l, i) => l.forEach((id, n) => { const p = P.at[i], s = slot(n, p.big); dot(id, p.x + (P.wide || !p.big ? s.x : s.z) * c, p.y + (P.wide || !p.big ? s.z : s.x) * c); }));
    if (Q.air.length) { const p = P.at[Q.go ? Q.move.way[Q.go - 1] : Q.from]; Q.air.forEach((id, n) => { const s = slot(n, false); dot(id, p.x + s.x * c, p.y + s.z * c - c * .5); }); } const h = P.bot.s * 1.15; if (!duo || P.wide) x.drawImage(sticker(Q.phase === 'son' ? 'robot-sevinc' : 'robot-merhaba'), P.bot.x - h / 2, P.bot.y - h / 2, h, h);
  },
});
// Taşın kuyudaki yeri (kuyu aralığına oranla): ortada bir, çevresinde altı; dolunca üst kat. Hazinede üçerli sıralar.
export function slot(n, big) {
  if (big) { const k = n % 21, y = n / 21 | 0, r = k / 3 | 0; return { x: (k % 3 - 1) * .23 + (r % 2 ? .05 : -.05), y, z: [0, 1, -1, 2, -2, 3, -3][r] * .235 }; }
  const k = n % 7, y = n / 7 | 0, a = k * TAU / 6 + y * .5; return k ? { x: Math.cos(a) * .235, y, z: Math.sin(a) * .235 } : { x: 0, y, z: 0 };
}
// ---- düz resim: ana sayfa kartı
export function drawBoard(x, X, Y, s, B) { x.save(); x.translate(X, Y); x.beginPath(); x.roundRect(-s * .5, -s * .18, s, s * .36, s * .08); x.fillStyle = '#7a4a26'; x.fill(); x.strokeStyle = '#3d2212'; x.lineWidth = s * .015; x.stroke(); for (let i = 0; i < 14; i++) { const big = i % 7 === 6, a = i === 6 ? 3.5 : i === 13 ? -3.5 : i < 6 ? i - 2.5 : 9.5 - i, b = big ? 0 : i < 6 ? 1 : -1, px = a * s * .121, py = b * s * .078; x.beginPath(); x.ellipse(px, py, s * .05, s * (big ? .13 : .05), 0, 0, TAU); x.fillStyle = '#3d2212'; x.fill(); for (let n = 0; n < Math.min(7, B[i]); n++) { const q = slot(n, big); x.beginPath(); x.arc(px + q.x * s * .1, py + q.z * s * .1, s * .016, 0, TAU); x.fillStyle = GEMS[(n + i) % 6]; x.fill(); } } x.restore(); }
