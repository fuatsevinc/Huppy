// Fırıldak Bahçesi: dokuz taş türü. Üç taşını bir çizgiye getirince fırıldak döner, karşıdan bir taş alınır.
// Kurallar ve robot whirl-rules.js'te, sahne whirl3d.js'tedir; sahne açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { boardOf, count, ended, flies, mill, moves, pass, prey, reach, robot, start, step, steps, take, tips } from './whirl-rules.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, HOLD = .75, THINK = 1.1, LAST = 3;
export const SIDE = ['#1e7bff', '#ff3d5a'];
const MODES = { kolay: { rings: 2, n: 6, stars: [6, 10, 13] }, orta: { rings: 3, n: 9, stars: [6, 12, 18] }, zor: { rings: 3, n: 9, stars: [6, 12, 18] }, iki: { rings: 3, n: 9, stars: [3, 5, 7] } };
GAMES.push({ id: 'whirl', icon: 'firildak', art: ['firildak', 'robot-sevinc', 'robot-merhaba'], glass: true, load: root => import('./whirl3d.js').then(m => m.open(root)), modes: Object.entries(MODES).map(([id, m]) => ({ id, stars: m.stars })) });
SPRITES.push('firildak');

Object.assign(Game.prototype, {
  // where: her taşın yeri. Tahtada nokta sırası, elde ya da alınmışsa { side, slot }.
  whirlStart() {
    const { rings, n } = MODES[this.mode?.id] || MODES.kolay, S = start(rings, n);
    this.whirl_ = { S, n, where: Array.from({ length: n * 2 }, (_, i) => ({ side: i < n ? 0 : 1, slot: i % n })), got: [0, 0], phase: 'oyna', sel: null, t: 0, pt: 0, turnT: 0, idle: 0, no: 9, word: 0, over: null, stay: null, dwell: 0, press: false, pad: null, spin: [], spinT: 9, won: null, plan: null };
  },
  whirlDuo() { return this.mode?.id === 'iki'; },
  // c: iki ızgara çizgisinin arası. Yan ekranda tahta enine açılır, bekleyen taşlar yanlarda durur; dik ekranda altta ve üstte.
  whirlPlace() {
    const { U, W, H, touch } = this, wide = W > H, cam = !touch, slim = H > W * 1.9, { rings, n } = MODES[this.mode?.id] || MODES.kolay, { span, at } = boardOf(rings), kx = wide ? 1.3 : 1, cell = span + 1; let c, X, Y, text, bot, tray;
    if (wide) { const y0 = H * .3, y1 = H * (cam ? .86 : .965); c = Math.min((y1 - y0) / cell, W * .54 / (span * kx + 1), H * .125); X = W * .49; Y = (y0 + y1) / 2; text = { x: W * .375, y: H * .15, z: H * .058, w: W * .38, lines: 2 }; bot = { x: W * .885, y: H * .475, s: Math.min(H * .18, W * .11) }; const d = Math.min(H * .078, W * .045); tray = [0, 1].map(s => Array.from({ length: n }, (_, i) => ({ x: W * (s ? .885 : .105) + (i % 3 - 1) * d, y: H * (s ? .615 : .52) + (i / 3 | 0) * d }))); }
    else { const y0 = U * (slim ? .63 : .6), y1 = H - U * (cam ? .37 : .27); c = Math.min((y1 - y0) / cell, W * .94 / cell, W * .16); X = W * .5; Y = (y0 + y1) / 2; text = slim ? { x: W * .5, y: U * .41, z: U * .055, w: W * .94, lines: 1 } : { x: W * .4, y: U * .385, z: U * .05, w: W * .74, lines: 2 }; bot = { x: W * .86, y: Y - c * cell / 2 - U * .05, s: U * .2 }; const d = Math.min(U * .078, W * .66 / n); tray = [0, 1].map(s => Array.from({ length: n }, (_, i) => ({ x: W * .09 + i * d, y: Y + (s ? -1 : 1) * (c * cell / 2 + U * .055) }))); }
    return { c, X, Y, wide, kx, rings, at: at.map(([a, b]) => ({ x: X + (a - rings) * c * kx, y: Y + (b - rings) * c })), r: c * .41, text, bot, tray, chip: wide ? Math.min(H * .078, W * .045) * .46 : Math.min(U * .078, W * .66 / n) * .46, w: (span * kx + 1.15) * c, h: cell * c };
  },
  whirlMine() { const Q = this.whirl_; return Q.phase !== 'son' && Q.phase !== 'bekle' && (this.whirlDuo() || Q.S.turn === 0); },
  // Dokunulabilen noktalar: konacak boş yer, seçilecek taş, gidilecek komşu ya da alınacak taş.
  whirlCan() { const Q = this.whirl_, { S } = Q; if (!Q || !this.whirlMine()) return []; if (Q.phase === 'al') return prey(S, S.turn); if (S.hand[S.turn]) return S.B.flatMap((v, i) => v < 0 ? [i] : []); const own = [...new Set(steps(S).map(m => m.from))]; return Q.sel === null ? own : [...reach(S, Q.sel), ...own]; },
  whirlSpots() { const Q = this.whirl_; if (!Q) return []; const P = this.whirlPlace(); return this.whirlCan().map(i => ({ id: i, x: P.at[i].x, y: P.at[i].y, r: P.c * .62 })); },
  whirlOver(p) { let best = null, d = 1; for (const s of this.whirlSpots()) { const k = Math.hypot(s.x - p.x, s.y - p.y) / s.r; if (k < d) { d = k; best = s.id; } } return best; },
  whirl(dt, hands) {
    this.stars = this.mode?.stars || MODES.kolay.stars; if (!this.whirl_) this.whirlStart(); const Q = this.whirl_; for (const k of ['t', 'pt', 'no', 'idle', 'turnT', 'spinT']) Q[k] += dt; if (!hands.some(h => !h.lost)) Q.press = false; if (this.ending > 0 || this.over) return;
    if (Q.phase === 'son') { if (Q.pt > LAST) this.finish(); return; } if (Q.phase === 'bekle') { if (Q.pt > .55) { const e = ended(Q.S); if (e !== null) this.whirlEnd(e); else Object.assign(Q, { phase: 'oyna', pt: 0 }); } return; }
    if (!this.whirlMine()) { if (!Q.plan) Q.plan = robot(Q.S, this.mode?.id); const m = Q.plan; if (Q.phase === 'al') { if (Q.pt > .9) this.whirlKill(m.kill); } else if (Q.pt > THINK) this.whirlStep(m.from, m.to); return; }
    this.whirlKeys(Q); if (!this.whirlMine()) return; const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.whirlOver(tip) : null;
    if (this.touch) { Q.over = at; if (!tip) Q.press = false; else if (!Q.press) { Q.press = true; Q.pad = null; if (at !== null) this.whirlTap(at); else if (Q.phase === 'al') this.whirlGuard(tip); } return; }
    // Kamerada aynı nokta, parmak oradan ayrılmadan ikinci kez seçilmez.
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; } if (Q.stay !== at) Q.stay = null; if (at === null || Q.stay !== null) return; Q.dwell += dt / HOLD; if (Q.dwell >= 1) { Q.stay = at; this.whirlTap(at); }
  },
  whirlTell(i) { const Q = this.whirl_; Q.word = i; Q.no = 0; },
  // Çizgide duran taşa dokunulursa neden alınmadığı söylenir.
  whirlGuard(p) { const { S } = this.whirl_, P = this.whirlPlace(); if (P.at.some((q, i) => S.B[i] === 1 - S.turn && Math.hypot(q.x - p.x, q.y - p.y) < P.c * .6)) { this.whirlTell(14); this.say('miss', .5); } },
  whirlTap(i) {
    const Q = this.whirl_, { S } = Q, can = this.whirlCan(); if (!can.includes(i)) return; Q.idle = 0; if (Q.phase === 'al') { this.whirlKill(i); return; } if (S.hand[S.turn]) { this.whirlStep(-1, i); return; }
    if (S.B[i] === S.turn) { Q.sel = Q.sel === i ? null : i; this.say('catch', 1.1); return; } if (Q.sel !== null) this.whirlStep(Q.sel, i);
  },
  whirlStep(from, to) {
    const Q = this.whirl_, who = Q.S.turn, base = who * Q.n; Q.S = step(Q.S, { from, to }); const id = from < 0 ? base + Q.S.hand[who] : Q.where.indexOf(from); Q.where[id] = to; Object.assign(Q, { sel: null, over: null, dwell: 0, pt: 0, idle: 0 }); this.say('tick', who ? .85 : 1.05);
    const l = mill(Q.S, to, who); if (l && prey(Q.S, who).length) { Object.assign(Q, { phase: 'al', spin: l, spinT: 0 }); this.say('star', who ? .8 : 1.1); const P = this.whirlPlace(); for (const k of l) this.burst(P.at[k].x, P.at[k].y, '#ffd23c', 6); if (this.whirlMine()) this.whirlTell(4); } else this.whirlNext();
  },
  whirlKill(i) {
    const Q = this.whirl_, who = Q.S.turn, id = Q.where.indexOf(i), p = this.whirlPlace().at[i]; Q.S = take(Q.S, i); Q.got[who]++; Q.where[id] = { side: who, slot: Q.n - Q.got[who], got: true }; this.burst(p.x, p.y, SIDE[1 - who], 12);
    if (this.whirlDuo()) this.score = Math.max(...Q.got); else if (!who) this.gain(2, p.x, p.y); this.say(who && !this.whirlDuo() ? 'whoosh' : 'pop'); if (who && !this.whirlDuo()) this.whirlTell(6); this.whirlNext();
  },
  whirlNext() { const Q = this.whirl_; Q.S = pass(Q.S); Object.assign(Q, { phase: 'bekle', pt: 0, turnT: 0, plan: null, sel: null, pad: null }); if (this.whirlMy() && flies(Q.S, Q.S.turn) && !Q.flew?.[Q.S.turn]) { (Q.flew ||= [])[Q.S.turn] = true; this.whirlTell(3); } },
  whirlMy() { return this.whirlDuo() || this.whirl_.S.turn === 0; },
  whirlEnd(e) {
    const Q = this.whirl_, p = this.whirlPlace(); Object.assign(Q, { phase: 'son', pt: 0, won: e }); if (e === 0 && !this.whirlDuo()) this.gain(count(Q.S, 0), p.X, p.Y);
    if (e === 1 && !this.whirlDuo()) this.say('miss', .7); else { this.say('level'); this.confetti(); }
  },
  // Kolay sürümde parlayan yerler: üçlüyü tamamlayan ya da robotun üçlüsünü kesen hamleler.
  whirlGood() {
    const Q = this.whirl_, { S } = Q; if (this.mode?.id !== 'kolay' || !this.whirlMine() || Q.phase === 'al') return []; if (Q.soft?.S !== S) Q.soft = { S, list: tips(S) }; const l = Q.soft.list; if (S.hand[0]) return l.map(m => m.to); const own = l.filter(m => m.from === Q.sel); return Q.sel === null ? [...new Set(l.map(m => m.from))] : own.length ? own.map(m => m.to) : [];
  },
  whirlKeys(Q) {
    const l = this.whirlPad; if (!l?.length) return; this.whirlPad = null; for (const a of l) { const S = this.whirlSpots(); if (!S.length) return; Q.idle = 0; const me = S.find(s => s.id === Q.pad); if (!me) { Q.pad = S[0].id; continue; } if (!Array.isArray(a)) { this.whirlTap(me.id); return; }
      let best = null, d = 1e9; for (const s of S) { const x = s.x - me.x, y = s.y - me.y, on = x * a[0] + y * a[1], off = Math.abs(x * a[1]) + Math.abs(y * a[0]); if (on > 2 && on + off * 2 < d) { d = on + off * 2; best = s; } } if (best) { Q.pad = best.id; this.say('tick', 1.1); } }
  },
  whirlWord() {
    const Q = this.whirl_, w = T.whirlWords, duo = this.whirlDuo(), { S } = Q; if (Q.phase === 'son') return Q.won < 0 ? w[9] : duo ? w[10 + Q.won] : w[Q.won ? 8 : 7]; if (Q.no < 2.1) return w[Q.word]; if (Q.phase === 'al' && this.whirlMine()) return w[4]; if (!duo && S.turn) return w[5]; if (duo && Q.turnT < 1.5) return w[12 + S.turn]; return S.hand[S.turn] ? w[this.touch ? 0 : 1] : w[2];
  },

  // ---- çizim
  whirlDraw(x) {
    const Q = this.whirl_; if (!Q || this.over) return; const { W, H } = this, P = this.whirlPlace(), t = this.clock, cam = !this.touch, on = Q.over ?? Q.pad, can = this.whirlCan(), good = this.whirlGood(), scene = this.view?.scene?.whirls ? this.view.scene : null, view = { Q, P, W, H, cam, t, on, can, good, duo: this.whirlDuo() }; x.save(); x.lineCap = x.lineJoin = 'round';
    if (scene) { const now = performance.now(); scene.seat(P, W, H, cam); const art = scene.render({ ...view, dt: Math.min(.1, (now - (this.whirlLast || now)) / 1000) }); this.whirlLast = now; x.globalAlpha = cam ? .92 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.whirlFlat(x, view);
    if (cam && Q.over !== null && Q.stay === null && Q.dwell > .05) this.hogsArc(x, P.at[Q.over], P.c * .5, Q.dwell, P.c * .45);
    const bad = Q.phase === 'son' ? Q.won === 1 && !this.whirlDuo() : Q.no < 2.1 && (Q.word === 6 || Q.word === 14), hot = Q.phase === 'son' || Q.no < 2.1 || Q.phase === 'al'; boardText(x, this.whirlWord(), P.text, bad ? '#ffd0d6' : hot ? '#ffe14d' : this.whirlDuo() ? ['#9fd0ff', '#ffb3c0'][Q.S.turn] : '#fff'); x.restore();
  },
  whirlFlat(x, { Q, P, W, H, cam, t, on, can, good, duo }) {
    if (!cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d79a5b'); g.addColorStop(1, '#a8743f'); x.fillStyle = g; x.fillRect(0, 0, W, H); } const { c } = P, b = boardOf(P.rings); x.beginPath(); x.roundRect(P.X - P.w / 2, P.Y - P.h / 2, P.w, P.h, c * .3); x.fillStyle = '#6d4325'; x.fill(); x.strokeStyle = '#2c1609'; x.lineWidth = c * .06; x.stroke();
    x.strokeStyle = '#ffd98a'; x.lineWidth = c * .08; for (const l of b.lines) { x.beginPath(); x.moveTo(P.at[l[0]].x, P.at[l[0]].y); x.lineTo(P.at[l[2]].x, P.at[l[2]].y); x.stroke(); } P.at.forEach((p, i) => { x.beginPath(); x.arc(p.x, p.y, c * .17, 0, TAU); x.fillStyle = '#3d2212'; x.fill(); const hot = good.includes(i) || i === on; if (hot || can.includes(i)) { x.beginPath(); x.arc(p.x, p.y, P.r * 1.12, 0, TAU); x.strokeStyle = hot ? '#ffd23c' : '#ffffffa0'; x.lineWidth = c * (hot ? .08 + .02 * Math.sin(t * 7) : .035); x.stroke(); } });
    Q.where.forEach((w, id) => { const p = typeof w === 'number' ? P.at[w] : P.tray[w.side][w.slot], r = typeof w === 'number' ? P.r : P.chip; drawStone(x, p.x, p.y, r, id < Q.n ? 0 : 1, Q.spinT < 2 && Q.spin.includes(w) ? t * 9 : 0, w === Q.sel && Q.sel !== null); });
    const h = P.bot.s * 1.15; if (!duo || P.wide) x.drawImage(sticker(Q.phase === 'son' ? 'robot-sevinc' : 'robot-merhaba'), P.bot.x - h / 2, P.bot.y - h / 2, h, h);
  },
});
// Taş: mavide fırıldak, kırmızıda çiçek; renk seçemeyen göz de ayırır.
export function emblem(x, r, who, turn = 0) {
  x.save(); x.rotate(turn); x.fillStyle = '#fff'; if (!who) for (let i = 0; i < 4; i++) { x.rotate(TAU / 4); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(r * .1, -r * .72, r * .62, -r * .62); x.quadraticCurveTo(r * .5, -r * .2, 0, 0); x.fill(); } else for (let i = 0; i < 6; i++) { x.rotate(TAU / 6); x.beginPath(); x.ellipse(0, -r * .44, r * .19, r * .29, 0, 0, TAU); x.fill(); } x.beginPath(); x.arc(0, 0, r * .16, 0, TAU); x.fillStyle = '#ffd23c'; x.fill(); x.restore();
}
export function drawStone(x, X, Y, r, who, turn = 0, up = false) { x.save(); x.translate(X, Y - (up ? r * .3 : 0)); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = SIDE[who]; x.fill(); x.strokeStyle = up ? '#ffd23c' : '#0005'; x.lineWidth = r * (up ? .16 : .08); x.stroke(); emblem(x, r, who, turn); x.restore(); }
// ---- düz resim: ana sayfa kartı
export function drawBoard(x, X, Y, s, B, turn = 0) { const b = boardOf(2), c = s / 5, at = b.at.map(([p, q]) => [X + (p - 2) * c, Y + (q - 2) * c]); x.save(); x.beginPath(); x.roundRect(X - s / 2, Y - s / 2, s, s, s * .08); x.fillStyle = '#7a4a26'; x.fill(); x.strokeStyle = '#3d2212'; x.lineWidth = s * .02; x.stroke(); x.strokeStyle = '#ffd98a'; x.lineWidth = s * .018; for (const l of b.lines) { x.beginPath(); x.moveTo(...at[l[0]]); x.lineTo(...at[l[2]]); x.stroke(); } at.forEach(([p, q], i) => { if (B[i] >= 0 && B[i] !== undefined) drawStone(x, p, q, c * .4, B[i], turn && i < 3 ? turn : 0); else { x.beginPath(); x.arc(p, q, c * .15, 0, TAU); x.fillStyle = '#3d2212'; x.fill(); } }); x.restore(); }
export { moves };
