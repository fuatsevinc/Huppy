// Misket Dörtlüsü: cam tüplere sırayla misket bırakılır; dördünü yan yana, alt alta ya da çapraz dizen eli kazanır. İki el alan maçı alır.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { boardText } from './checkers.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', HOLD = .7, AGAIN = 1.5;
// n: tüp, m: bir tüpe sığan misket, deep: robotun kaç hamle ileriye baktığı, slip: dalgınlık payı. see, stop: kolay robotun kendi dördünü ve senin dördünü görme payı.
export const FOUR = { kolay: { n: 6, m: 5, see: .45, stop: .25 }, orta: { n: 7, m: 6, deep: 1, slip: .3 }, zor: { n: 7, m: 6, deep: 5, slip: .06 }, iki: { n: 7, m: 6 } };
export const WIN = 5, TIE = 2, WINS = 2, ROUNDS = 3, SIDES = [['#ffcb2a', '#d98200', '#fff3bd'], ['#2f7dff', '#123f9e', '#bfe0ff']];
GAMES.push({ id: 'four', icon: 'misket', art: ['robot-dusun', 'robot-sevinc', 'robot-uzgun', 'robot-merhaba'], front: true, load: root => import('./four3d.js').then(m => m.open(root)), modes: Object.keys(FOUR).map(id => ({ id, stars: [2, 5, 10] })) });
SPRITES.push('misket');

// ---- kurallar. Tahta n * m sayıdır: 0 boş, 1 ve -1 oyuncular; kare = tüp + sıra * n, sıra 0 en altta.
const cache = {};
export const lines = (n, m) => cache[n + 'x' + m] ||= (() => { const out = []; for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { const C = c + a * 3, R = r + b * 3; if (C >= 0 && C < n && R < m) out.push([0, 1, 2, 3].map(k => c + a * k + (r + b * k) * n)); } return out; })();
export const winner = (B, n, m) => lines(n, m).find(l => B[l[0]] && l.every(i => B[i] === B[l[0]])) || null;
export const rowOf = (B, n, m, c) => { for (let r = 0; r < m; r++) if (!B[c + r * n]) return r; return -1; };
export const open = (B, n, m) => [...Array(n).keys()].filter(c => !B[c + (m - 1) * n]);
// who'nun bir sonraki misketle kazanacağı tüpler.
export const wins = (B, n, m, who) => open(B, n, m).filter(c => { const i = c + rowOf(B, n, m, c) * n; B[i] = who; const w = winner(B, n, m); B[i] = 0; return !!w; });
const PAY = [0, 1, 6, 30];
function worth(B, n, m, who) { let s = 0; for (const l of lines(n, m)) { let a = 0, b = 0; for (const i of l) { if (B[i] === who) a++; else if (B[i]) b++; } if (a && !b) s += PAY[a]; else if (b && !a) s -= PAY[b]; } const mid = n >> 1; for (let r = 0; r < m; r++) s += 3 * who * B[mid + r * n]; return s; }
let ends = 0;
function look(B, n, m, who, deep, a, b, last) {
  if (last && won(B, n, m, last)) return -9000 - deep; const O = open(B, n, m); if (!O.length) return 0; if (deep <= 0 || performance.now() > ends) return worth(B, n, m, who);
  O.sort((p, q) => Math.abs(p - (n - 1) / 2) - Math.abs(q - (n - 1) / 2)); for (const c of O) { const r = rowOf(B, n, m, c); B[c + r * n] = who; const v = -look(B, n, m, -who, deep - 1, -b, -a, [c, r]); B[c + r * n] = 0; if (v > a) a = v; if (a >= b) break; } return a;
}
// Son konan misketten geçen dörtlü var mı.
function won(B, n, m, [c, r]) { const w = B[c + r * n]; for (const [a, b] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { let k = 1; for (const s of [1, -1]) for (let i = 1; i < 4; i++) { const C = c + a * i * s, R = r + b * i * s; if (C < 0 || R < 0 || C >= n || R >= m || B[C + R * n] !== w) break; k++; } if (k > 3) return true; } return false; }
export function robotDrop(mode, B0, who = -1, time = 110) {
  const { n, m, deep, slip, see, stop } = FOUR[mode], B = [...B0], O = open(B, n, m), any = a => a[Math.random() * a.length | 0];
  if (see) { const a = wins(B, n, m, who), b = wins(B, n, m, -who); return a.length && Math.random() < see ? a[0] : b.length && Math.random() < stop ? b[0] : any(O); } if (O.length < 2 || Math.random() < slip) return any(O); ends = performance.now() + time; let best = O[0], list = O.map(c => [Math.random() - Math.abs(c - (n - 1) / 2), c]).sort((a, b) => b[0] - a[0]).map(v => v[1]);
  for (let d = 1; d <= deep; d++) { let a = -1e9; const got = []; for (const c of list) { const r = rowOf(B, n, m, c); B[c + r * n] = who; const v = -look(B, n, m, -who, d - 1, -1e9, -a, [c, r]); B[c + r * n] = 0; got.push([v, c]); if (v > a) a = v; if (d > 1 && performance.now() > ends) return best; } got.sort((p, q) => q[0] - p[0]); best = got[0][1]; list = got.map(g => g[1]); if (Math.abs(got[0][0]) > 8000) break; } return best;
}

// Cam misket: içinde kıvrılan renkler. Ana sayfa kartında, sayaçlarda ve sahne açılamazsa.
export function drawMarble(x, side, X, Y, r) {
  const [a, b, l] = SIDES[side]; x.save(); x.translate(X, Y); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); x.fillStyle = a; x.fill(); x.clip(); x.lineCap = 'round';
  for (const [c, w, k] of [[b, .34, -.35], [l, .22, .1], ['#ffffffd0', .12, .42]]) { x.beginPath(); x.moveTo(-r * 1.1, r * (k + .5)); x.bezierCurveTo(-r * .4, r * (k - 1), r * .3, r * (k + 1), r * 1.1, r * (k - .5)); x.strokeStyle = c; x.lineWidth = r * w; x.stroke(); }
  const g = x.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r); g.addColorStop(0, '#ffffff66'); g.addColorStop(.5, '#ffffff00'); g.addColorStop(1, '#10083060'); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2); x.beginPath(); x.ellipse(-r * .36, -r * .46, r * .24, r * .15, -.6, 0, TAU); x.fillStyle = '#fffffff0'; x.fill(); x.restore();
}

Object.assign(Game.prototype, {
  fourPlace() {
    const { U, W, H } = this, { n, m } = FOUR[this.mode.id], cam = !this.touch;
    if (W > H) { const s = Math.min(H * (cam ? .74 : .80) / (m + 1.5), W * .44 / n), w = s * n, h = s * m; return { n, m, s, w, h, x: W * .458 - w / 2, y: H * (cam ? .09 : .10) + s * .6, wide: true, chips: { x: W * .86, y: H * .40, h: Math.min(H * .1, W * .055) }, text: { x: W * .86, y: H * .62, z: H * .048, w: W * .24, lines: 5 }, bot: { x: W * .125, y: H * .93, k: H * .40 } }; }
    const slim = H > W * 1.5, top = U * (slim ? .66 : .42), end = H - U * (slim ? cam ? .32 : .50 : cam ? .24 : .15), s = Math.min((end - top) / (m + 1.5), W * .86 / n), w = s * n, h = s * m; return { n, m, s, w, h, x: (W - w) / 2, y: top + s * .6, wide: false, chips: { x: !slim && H > W * 1.4 ? W * .27 : W / 2, y: U * (slim ? .45 : .245), h: U * .085 }, text: { x: W / 2, y: U * (slim ? .56 : .335), z: U * .047, w: W * .94, lines: 1 }, bot: slim && !cam ? { x: W * .21, y: H - U * .07, k: U * .33 } : null };
  },
  fourAt(c, r, P = this.fourPlace()) { return { x: P.x + (c + .5) * P.s, y: P.y + P.h - (r + .5) * P.s }; },
  fourMine() { const Q = this.four_; return Q.phase === 'oyna' && Q.busy <= 0 && (this.mode.id === 'iki' || Q.turn > 0); },
  // Sayı tuşları ve kumanda için tüpler.
  fourSpots() { const Q = this.four_; if (!Q || !this.fourMine()) return []; const P = this.fourPlace(); return [...Array(P.n).keys()].map(c => ({ ...this.fourAt(c, P.m / 2 - .5, P), i: c, r: P.s * .5 })); },
  fourDeal() { const o = this.four_, { n, m } = FOUR[this.mode.id], round = (o?.round ?? -1) + 1; this.four_ = { n, m, B: Array(n * m).fill(0), balls: [], round, turn: (round + (this.duel?.first === false ? 1 : 0)) % 2 ? -1 : 1, wins: o?.wins || [0, 0], col: -1, hold: 0, last: -1, phase: 'oyna', t: 0, busy: .5, think: 0, line: null, no: 9, over: false, aim: (n - 1) / 2 }; },
  fourColumn(p, P) { const c = Math.floor((p.x - P.x) / P.s); return p.x > P.x - P.s * .4 && p.x < P.x + P.w + P.s * .4 && p.y > P.y - P.s * 1.6 && p.y < P.y + P.h + P.s * .8 ? clamp(c, 0, P.n - 1) : -1; },
  four(dt, hands) {
    this.stars = this.mode.stars; if (!this.four_) this.fourDeal(); const Q = this.four_, P = this.fourPlace(), duo = this.mode.id === 'iki'; Q.t += dt; Q.no += dt; Q.busy -= dt;
    for (const b of Q.balls) { b.age += dt; if (b.y > b.r || b.v) { b.v -= 34 * dt; b.y += b.v * dt; if (b.y <= b.r) { b.y = b.r; if (b.v < -4) this.say('tick', clamp(-b.v / 16, .3, 1)); b.v = b.v < -5 ? -b.v * .3 : 0; } } }
    if (Q.phase === 'son') { if (Q.t > 3 && !Q.over) { if (Math.max(...Q.wins) >= WINS || Q.round >= ROUNDS - 1) { Q.over = true; this.finish(); } else this.fourDeal(); } return; }
    if (!this.fourMine()) { Q.col = -1; Q.hold = 0; if (duo || Q.turn > 0 || Q.busy > 0) return; const d = this.duel?.take(); if (d === null) return; if (d !== undefined) { if (d < Q.n && rowOf(Q.B, Q.n, Q.m, d) >= 0) this.fourDrop(d); else this.duel.gone(); return; } Q.think += dt; Q.pick ??= robotDrop(this.mode.id, Q.B); if (Q.think > .75) this.fourDrop(Q.pick); return; }
    const h = hands.filter(h => !h.lost).map(h => this.fourColumn(h.l[8], P)).find(c => c >= 0) ?? -1;
    // Dokunurken parmak kalkınca, kamerada parmak tüpün önünde durunca misket düşer. Aynı tüpe ikinci kez bırakmak için daha uzun beklenir.
    if (this.touch) { const was = Q.col; Q.col = h; if (h >= 0) Q.aim = h; else if (was >= 0 && !hands.length) this.fourDrop(was); return; }
    if (h !== Q.col) { Q.col = h; Q.hold = 0; if (h !== Q.last) Q.last = -1; } if (h < 0) return; Q.aim = h; Q.hold += dt / (h === Q.last ? AGAIN : HOLD); if (Q.hold >= 1) { Q.hold = 0; this.fourDrop(h); }
  },
  fourDrop(c) {
    const Q = this.four_, { n, m } = Q, r = rowOf(Q.B, n, m, c), duo = this.mode.id === 'iki', who = Q.turn; if (r < 0) { Q.no = 0; this.say('miss', .5); return; } if (who > 0) this.duel?.put(c);
    Q.B[c + r * n] = who; Q.balls.push({ c, r, who, y: m + .75, v: 0, age: 0 }); Q.col = -1; Q.hold = 0; Q.last = c; Q.think = 0; Q.pick = null; Q.busy = .55; this.say('pop', who > 0 ? 1.1 : .8); const line = winner(Q.B, n, m), full = !open(Q.B, n, m).length; if (!line && !full) { Q.turn = -who; return; }
    const k = who > 0 ? 0 : 1, mid = this.fourAt((n - 1) / 2, m / 2); Object.assign(Q, { phase: 'son', t: 0, line, who: line ? who : 0 }); if (line) Q.wins[k]++; if (duo) this.score = Math.max(...Q.wins) * WIN; else if (!line) this.gain(TIE, mid.x, mid.y); else if (who > 0) this.gain(WIN, mid.x, mid.y);
    if (line && (duo || who > 0)) { this.confetti(); this.say('star'); if (!duo) this.bestSeries = Math.max(this.bestSeries, ++this.series); } else { if (line) this.series = 0; this.say(line ? 'miss' : 'tick', .6); }
  },
  // Rakip üç yapmışsa önünü kesecek tüp; kolay sürümde parlar.
  fourAlarm() { const Q = this.four_; if (this.mode.id === 'zor' || !this.fourMine()) return { mine: [], stop: [] }; const key = Q.balls.length + ':' + Q.round; if (Q.alarm?.key !== key) Q.alarm = { key, mine: wins(Q.B, Q.n, Q.m, Q.turn), stop: wins(Q.B, Q.n, Q.m, -Q.turn) }; return Q.alarm; },
  fourWord() {
    const Q = this.four_, w = T.fourWords, duo = this.mode.id === 'iki', d = this.duel?.word(Q.phase === 'son' ? Q.who > 0 ? 0 : Q.who < 0 ? 1 : -1 : null, Q.turn < 0); if (d) return d; if (Q.phase === 'son') return !Q.who ? w[6] : duo ? w[Q.who > 0 ? 9 : 10] : w[Q.who > 0 ? 4 : 5]; if (!duo && Q.turn < 0) return w[2];
    if (duo) return w[Q.turn > 0 ? 7 : 8]; const A = this.fourAlarm(); return A.mine.length ? w[11] : A.stop.length ? w[3] : w[this.touch ? 1 : 0];
  },

  // ---- çizim
  fourDraw(x) {
    const Q = this.four_; if (!Q || this.over) return; const { U, W, H } = this, P = this.fourPlace(), { s } = P, t = this.clock, cam = !this.touch, duo = this.mode.id === 'iki', scene = this.view?.scene, mine = this.fourMine(), A = this.fourAlarm(), glow = this.mode.id === 'kolay' ? A.mine.length ? A.mine : A.stop : [];
    x.save(); x.lineCap = x.lineJoin = 'round'; const now = performance.now(), dt = Math.min(.1, (now - (this.fourLast || now)) / 1000); this.fourLast = now;
    if (scene) { const art = scene.render({ P, Q, W, H, cam, duo, mine, glow, t, dt }); x.globalAlpha = cam ? .86 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.fourFlat(x, { Q, P, t, cam, mine, glow });
    if (Q.line && Q.t > .45) { const a = this.fourAt(Q.line[0] % P.n, Q.line[0] / P.n | 0, P), b = this.fourAt(Q.line[3] % P.n, Q.line[3] / P.n | 0, P), f = clamp((Q.t - .45) * 3, 0, 1); if (Q.t < 2.1) for (const [c, w] of [[INK, .2], ['#7dff9b', .11]]) { x.strokeStyle = c; x.lineWidth = s * w; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f); x.stroke(); } }
    if (cam && Q.col >= 0 && Q.hold > .04) { const p = this.fourAt(Q.col, P.m + .1, P); for (const [c, w] of [[INK, .16], ['#fff', .1]]) { x.strokeStyle = c; x.lineWidth = s * w; x.beginPath(); x.arc(p.x, p.y, s * .56, -TAU / 4, -TAU / 4 + TAU * Math.min(1, Q.hold)); x.stroke(); } }
    // Oyuncular ve aldıkları eller; sırası gelen büyür.
    const C = P.chips; for (const k of [0, 1]) { const on = Q.phase === 'son' ? Q.who === (k ? -1 : 1) : Q.turn === (k ? -1 : 1), h = C.h * (on ? 1.08 + .03 * Math.sin(t * 6) : .86), w = h * 2, X = C.x + (k ? 1 : -1) * C.h * 1.16; x.save(); x.globalAlpha *= on ? 1 : .75; x.beginPath(); x.roundRect(X - w / 2, C.y - h / 2, w, h, h / 2); x.fillStyle = k ? SIDES[1][1] : '#a86200'; x.fill(); x.strokeStyle = on ? '#fff' : INK; x.lineWidth = U * .006; x.stroke(); if (k && !duo) x.drawImage(sticker(Q.phase === 'son' ? Q.who < 0 ? 'robot-sevinc' : Q.who ? 'robot-uzgun' : 'robot-merhaba' : 'robot-dusun'), X - w * .5, C.y - h * .62, h * 1.15, h * 1.15); else drawMarble(x, k, X - w * .24, C.y, h * .32); x.font = `800 ${h * .64}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(String(Q.wins[k]), X + w * .24, C.y + h * .04); x.restore(); }
    boardText(x, this.fourWord(), P.text, Q.no < .8 ? '#ffd0d6' : A.stop.length && !A.mine.length ? '#ffe14d' : '#fff'); x.restore();
  },
  // Sahne açılamazsa düz çizim.
  fourFlat(x, { Q, P, t, cam, mine, glow }) {
    const { W, H } = this, { s } = P, box = (X, Y, w, h, r, c) => { x.beginPath(); x.roundRect(X, Y, w, h, r); x.fillStyle = c; x.fill(); }; if (!cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7ec4f0'); g.addColorStop(1, '#3f8f4d'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    box(P.x - s * .3, P.y + P.h, P.w + s * .6, s * .7, s * .16, '#7a4a26'); for (let c = 0; c < P.n; c++) box(P.x + (c + .04) * s, P.y - s * .3, s * .92, P.h + s * .3, s * .2, glow.includes(c) ? '#ffe14d90' : Q.col === c ? '#ffffff90' : '#ffffff48');
    for (const b of Q.balls) { const p = this.fourAt(b.c, b.y, P); drawMarble(x, b.who > 0 ? 0 : 1, p.x, p.y, s * .42); } if (mine) { const p = this.fourAt(Q.aim, P.m + .1 + .05 * Math.sin(t * 4), P); drawMarble(x, Q.turn > 0 ? 0 : 1, p.x, p.y, s * .42); }
  },
});
