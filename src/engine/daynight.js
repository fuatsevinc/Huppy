// Gündüz Gece Taşları: bir yüzü güneş, öbür yüzü ay olan taşlar. İki taşının arasında kalan taşlar senin yüzüne döner; tahta dolunca çok olan kazanır.
// Parmağın bir karedeyken dönecek taşlar önceden parlar. Güneşler çoğalınca sahne gündüz, aylar çoğalınca gece olur (daynight3d.js); sahne açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './hogs.js';   // bekleme halkası
import { boardPlace, boardText } from './checkers.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .75, FLIP = .5, LAG = .09, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
export const WIN = 10, TIE = 5, SKY = [['#ffb51f', '#c26a00', '#fff3c4'], ['#4a3fb5', '#241a6b', '#dfe6ff']];
// n: tahtanın kenarı, deep: robotun kaç hamle ileriye baktığı, slip: rastgele oynama payı, tell: karelerde kaç taş döneceği yazar.
export const RULES = { kolay: { n: 6, deep: 1, slip: .85, tell: true, stars: [12, 24, 36] }, orta: { n: 8, deep: 2, slip: .15, stars: [30, 55, 75] }, zor: { n: 8, deep: 6, slip: 0, stars: [30, 55, 75] }, iki: { n: 8, stars: [20, 32, 40] } };
GAMES.push({ id: 'daynight', icon: 'gunduz-gece', art: ['robot-dusun', 'robot-sevinc', 'robot-uzgun'], glass: true, load: root => import('./daynight3d.js').then(m => m.open(root)), modes: Object.keys(RULES).map(id => ({ id, stars: RULES[id].stars })) });
SPRITES.push('gunduz-gece');

// ---- kurallar. Tahta n x n sayıdır: 0 boş, 1 güneş, -1 ay.
export function setup(n) { const B = Array(n * n).fill(0), a = (n / 2 - 1) * n + n / 2 - 1; B[a] = B[a + n + 1] = -1; B[a + 1] = B[a + n] = 1; return B; }
// Bu kareye konan taşın çevireceği taşlar, yakından uzağa.
export function takes(B, n, i, v) {
  if (B[i]) return []; const r = i / n | 0, c = i % n, out = [];
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b) continue; let R = r + a, C = c + b; const line = []; while (R >= 0 && C >= 0 && R < n && C < n && B[R * n + C] === -v) { line.push(R * n + C); R += a; C += b; } if (line.length && R >= 0 && C >= 0 && R < n && C < n && B[R * n + C] === v) out.push(...line.map((at, k) => ({ at, k: k + 1 }))); }
  return out.sort((p, q) => p.k - q.k);
}
export function legal(B, n, v) { const out = []; for (let i = 0; i < n * n; i++) if (!B[i]) { const take = takes(B, n, i, v); if (take.length) out.push({ i, take }); } return out; }
export function put(B, m, v) { const D = [...B]; D[m.i] = v; for (const q of m.take) D[q.at] = v; return D; }
export const tally = B => B.reduce((s, v) => { if (v) s[v > 0 ? 0 : 1]++; return s; }, [0, 0]);
export const corners = n => [0, n - 1, n * n - n, n * n - 1];
// Tahtanın değeri: köşeler çok iyi, boş köşenin yanı kötü, hamle çokluğu iyi; sonda yalnızca taş sayısı.
function worth(B, n, v) {
  let s = 0; const e = n - 1; for (let i = 0; i < n * n; i++) { if (!B[i]) continue; const r = i / n | 0, c = i % n, a = Math.min(r, e - r), b = Math.min(c, e - c); let k = a === 0 && b === 0 ? 40 : a === 0 || b === 0 ? 4 : 1; if (a + b > 0 && a < 2 && b < 2 && !B[(r < n / 2 ? 0 : e) * n + (c < n / 2 ? 0 : e)]) k = a + b === 2 ? -18 : -8; s += B[i] * k; } return s * v;
}
let ends = 0;
function look(B, n, v, deep, a, b, skip = false) {
  const M = legal(B, n, v); if (!M.length) { if (skip) { const [p, q] = tally(B); return (p - q) * v * 100; } return -look(B, n, -v, deep, -b, -a, true); }
  if (deep <= 0 || performance.now() > ends) return worth(B, n, v) + M.length * 3; const C = corners(n); M.sort((p, q) => C.includes(q.i) - C.includes(p.i)); for (const m of M) { const s = -look(put(B, m, v), n, -v, deep - 1, -b, -a); if (s > a) a = s; if (a >= b) break; } return a;
}
export function robotMove(mode, B, n, v, rnd = Math.random, time = 90) {
  const L = RULES[mode] || RULES.orta; let list = legal(B, n, v).map(m => [rnd(), m]).sort((p, q) => p[0] - q[0]).map(p => p[1]); if (list.length < 2 || rnd() < L.slip) return list[0]; ends = performance.now() + time; let best = list[0];
  for (let d = 1; d <= L.deep; d++) { let a = -1e9; const got = []; for (const m of list) { const s = -look(put(B, m, v), n, -v, d - 1, -1e9, -a); got.push([s, m]); if (s > a) a = s; if (performance.now() > ends) break; } if (performance.now() > ends && d > 1) break; got.sort((p, q) => q[0] - p[0]); best = got[0][1]; list = got.map(g => g[1]); } return best;
}

// ---- düz resimler: kapakta, ana sayfa kartında ve sahne açılamayınca. k: 1 güneş yüzü, -1 ay yüzü, arası dönerken.
export function drawTwin(x, X, Y, s, k = 1) {
  const w = k > 0 ? 0 : 1, [a, b, l] = SKY[w]; x.save(); x.translate(X, Y); x.scale(s / 100 * Math.max(.08, Math.abs(k)), s / 100); x.lineJoin = x.lineCap = 'round'; const disk = (y, r, c) => { x.beginPath(); x.arc(0, y, r, 0, TAU); x.fillStyle = c; x.fill(); }; disk(7, 42, SKY[1 - w][1]); x.strokeStyle = INK; x.lineWidth = 6; x.stroke(); disk(-2, 42, a); x.lineWidth = 4; x.stroke(); x.beginPath(); x.arc(0, -2, 35, 0, TAU); x.strokeStyle = b; x.lineWidth = 3; x.stroke();
  if (!w) { x.strokeStyle = l; x.lineWidth = 6; for (let i = 0; i < 8; i++) { const t = i * TAU / 8; x.beginPath(); x.moveTo(Math.cos(t) * 21, -2 + Math.sin(t) * 21); x.lineTo(Math.cos(t) * 28, -2 + Math.sin(t) * 28); x.stroke(); } disk(-2, 14, l); }
  else { x.fillStyle = l; x.beginPath(); x.arc(-3, -2, 24, .94, TAU - .94); x.arc(8, -2, 19.2, TAU - 1.4, 1.4, true); x.closePath(); x.fill(); x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 3.6 : 8.5, t = i * TAU / 10 - TAU / 4; x.lineTo(12 + Math.cos(t) * r, -2 + Math.sin(t) * r); } x.closePath(); x.fill(); } x.restore();
}
export function drawPlot(x, X, Y, s, n, a = 1) { x.save(); const m = s * .24, w = s * n; x.globalAlpha *= a; x.beginPath(); x.roundRect(X - m, Y - m, w + 2 * m, w + 2 * m, s * .28); x.fillStyle = '#7a4a2a'; x.fill(); x.strokeStyle = INK; x.lineWidth = s * .07; x.stroke(); for (let i = 0; i < n * n; i++) { x.fillStyle = ((i / n | 0) + i % n) % 2 ? '#3f9f92' : '#4aae9f'; x.fillRect(X + i % n * s, Y + (i / n | 0) * s, s + .5, s + .5); } x.strokeStyle = '#d6f3e6'; x.lineWidth = s * .03; x.beginPath(); for (let i = 0; i <= n; i++) { x.moveTo(X + i * s, Y); x.lineTo(X + i * s, Y + w); x.moveTo(X, Y + i * s); x.lineTo(X + w, Y + i * s); } x.stroke(); x.restore(); }

Object.assign(Game.prototype, {
  daynightStart(rnd = Math.random) { const L = RULES[this.mode?.id] || RULES.kolay, B = setup(L.n); this.daynight_ = { L, n: L.n, rnd, B, men: B.flatMap((v, i) => v ? [{ i, v, was: v, t: 9, fresh: false }] : []), turn: 1, moves: null, phase: 'oyun', t: 0, think: 0, busy: 0, idle: 0, over: null, pad: null, dwell: 0, press: false, word: -1, no: 9, big: 0, last: -1, end: 0, won: 0, day: .5 }; },
  daynightPlace() { return boardPlace(this, (this.daynight_?.L || RULES.kolay).n); },
  // Kare i'nin ekrandaki yeri ve boyu; üç boyutlu sahne varsa onun gösterdiği yer.
  daynightAt(i, P = this.daynightPlace()) { const S = this.view?.scene; if (S?.stones) { S.seat(P, this.W, this.H, !this.touch); return S.see(i); } return { x: P.x + (i % P.n + .5) * P.s, y: P.y + ((i / P.n | 0) + .5) * P.s }; },
  daynightDuo() { return this.mode?.id === 'iki'; },
  daynightMine() { const Q = this.daynight_; return Q.phase === 'oyun' && Q.busy <= 0 && (Q.turn > 0 || this.daynightDuo()); },
  daynightMoves() { const Q = this.daynight_; return Q.moves ||= legal(Q.B, Q.n, Q.turn); },
  daynightSpots() { const Q = this.daynight_; if (!Q || !this.daynightMine()) return []; const P = this.daynightPlace(); return this.daynightMoves().map(m => ({ ...this.daynightAt(m.i, P), i: m.i, r: P.s * .48 })); },
  daynightOver(p, P) { let best = null, d = P.s * .62; for (let i = 0; i < P.n * P.n; i++) { const a = this.daynightAt(i, P), k = Math.hypot(a.x - p.x, a.y - p.y); if (k < d) { d = k; best = i; } } return best; },
  daynight(dt, hands) {
    this.stars = this.mode?.stars; if (!this.daynight_) this.daynightStart(); const Q = this.daynight_, P = this.daynightPlace(), duo = this.daynightDuo(); Q.t += dt; Q.no += dt; for (const m of Q.men) m.t += dt; const [a, b] = tally(Q.B); Q.day += (clamp(.5 + (a - b) / (a + b) * .9, 0, 1) - Q.day) * (1 - Math.exp(-dt * 1.4));
    if (!hands.some(h => !h.lost)) Q.press = false; if (Q.phase === 'bitti') { Q.end += dt; if (Q.end > 3.6 && !this.over && !(this.ending > 0)) this.finish(); return; } if (this.ending > 0 || this.over) return; if (Q.busy > 0) { Q.busy -= dt; return; }
    if (!duo && Q.turn < 0) { Q.over = null; if ((Q.think += dt) > .8) this.daynightPut(robotMove(this.mode?.id, Q.B, Q.n, -1, Q.rnd)); return; }
    Q.idle += dt; this.daynightKeys(Q); if (Q.busy > 0 || Q.phase !== 'oyun') return; const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.daynightOver(tip, P) : null;
    if (this.touch) { Q.over = at; if (!tip) Q.press = false; else if (!Q.press) { Q.press = true; Q.pad = null; if (at !== null) this.daynightDo(at); } return; }
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; } if (at === null || !this.daynightMoves().some(m => m.i === at)) return; Q.dwell += dt / HOLD; if (Q.dwell >= 1) { Q.dwell = 0; Q.over = null; this.daynightDo(at); }
  },
  daynightSay(i) { const Q = this.daynight_; Q.word = i; Q.no = 0; },
  daynightDo(i) { const Q = this.daynight_, m = this.daynightMoves().find(m => m.i === i); Q.idle = 0; if (m) this.daynightPut(m); else if (!Q.B[i]) { this.daynightSay(7); this.say('bonk', .5); } },
  daynightPut(m) {
    const Q = this.daynight_, v = Q.turn, duo = this.daynightDuo(), me = v > 0 || duo, c = this.daynightAt(m.i), n = m.take.length, far = m.take.at(-1).k; Q.B = put(Q.B, m, v); Q.men.push({ i: m.i, v, was: v, t: 0, fresh: true }); for (const q of m.take) Object.assign(Q.men.find(o => o.i === q.at), { v, was: -v, t: -.12 - (q.k - 1) * LAG, fresh: false });
    Object.assign(Q, { moves: null, think: 0, idle: 0, over: null, dwell: 0, last: m.i, busy: .2 + FLIP + far * LAG }); this.say('tick', v > 0 ? 1.2 : .85); if (n > 2) this.say('whoosh', .8 + n * .05);
    if (me) this.burst(c.x, c.y, SKY[v > 0 ? 0 : 1][v > 0 ? 0 : 2], 6 + n * 2, .8); if (me && corners(Q.n).includes(m.i)) { this.daynightSay(4); this.say('star', 1.1); } else if (n > 3) { Q.big = n; this.daynightSay(3); }
    if (duo) this.score = Math.max(...tally(Q.B)); else if (me) { this.gain(n, c.x, c.y); if (n > 3) this.bestSeries = Math.max(this.bestSeries, n); }
    Q.turn = -v; if (this.daynightMoves().length) return; Q.turn = v; Q.moves = null; if (this.daynightMoves().length) { this.daynightSay(duo ? 15 : v > 0 ? 5 : 6); Q.busy += .5; return; }
    const [a, b] = tally(Q.B); Object.assign(Q, { phase: 'bitti', end: 0, won: Math.sign(a - b), no: 9 }); if (duo || Q.won > 0) { this.confetti(); this.say('level'); } else this.say(Q.won ? 'miss' : 'star', .7); if (!duo && Q.won >= 0) this.gain(Q.won ? WIN : TIE, this.W / 2, this.H * .42);
  },
  // Klavye: oklar kareden kareye gezer, boşluk taşı koyar.
  daynightKeys(Q) { const l = this.daynightPad, n = Q.n; if (!l?.length) return; this.daynightPad = null; for (const a of l) { if (!this.daynightMine()) return; Q.idle = 0; if (Q.pad === null) Q.pad = this.daynightMoves()[0].i; else if (Array.isArray(a)) { Q.pad = clamp((Q.pad / n | 0) + a[1], 0, n - 1) * n + clamp(Q.pad % n + a[0], 0, n - 1); this.say('tick', 1.1); } else this.daynightDo(Q.pad); } },
  // İpucu: kolay sürümde uzun beklenince iyi bir kare parlar.
  daynightHint() { const Q = this.daynight_; if (this.mode?.id !== 'kolay' || !this.daynightMine() || Q.idle < 7) return -1; if (Q.tip?.B !== Q.B) Q.tip = { B: Q.B, i: robotMove('zor', Q.B, Q.n, 1, () => .5, 20).i }; return Q.tip.i; },
  daynightWord() { const Q = this.daynight_, w = T.daynightWords, duo = this.daynightDuo(); if (Q.phase === 'bitti') return w[!Q.won ? 10 : (duo ? 13 : 8) + (Q.won > 0 ? 0 : 1)]; if (Q.no < 2.2 && Q.word >= 0) return w[Q.word].replace('{n}', Q.big); if (duo && Q.t > 6) return w[Q.turn > 0 ? 11 : 12]; return Q.turn > 0 || duo ? w[this.touch ? 1 : 0] : w[2]; },

  // ---- çizim
  daynightDraw(x) {
    const Q = this.daynight_; if (!Q || this.over) return; const { U, W, H } = this, P = this.daynightPlace(), { s, n } = P, t = this.clock, cam = !this.touch, duo = this.daynightDuo(), mine = this.daynightMine(), moves = mine ? this.daynightMoves() : [], on = Q.over ?? Q.pad, aim = moves.find(m => m.i === on) || null, hint = this.daynightHint(), scene = this.view?.scene?.stones ? this.view.scene : null; x.save(); x.lineCap = x.lineJoin = 'round';
    if (scene) { this.daynightAt(0, P); const now = performance.now(), art = scene.render({ Q, moves, aim, hint, on: mine ? on : null, duo, t, flip: FLIP, dt: Math.min(.1, (now - (this.daynightLast || now)) / 1000) }); this.daynightLast = now; x.globalAlpha = cam ? .86 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.daynightFlat(x, { Q, P, moves, aim, hint, t, cam, on: mine ? on : null });
    // Kolayda her karede kaç taş döneceği yazar; öbürlerinde yalnızca seçilen karede.
    const say = (m, z, c) => { const a = this.daynightAt(m.i, P); x.font = `800 ${z}px Rubik, "Arial Rounded MT Bold", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .24; x.fillStyle = c; x.strokeText(String(m.take.length), a.x, a.y + z * .04); x.fillText(String(m.take.length), a.x, a.y + z * .04); }; for (const m of moves) if (m === aim) say(m, s * .58, '#ffe14d'); else if (Q.L.tell) say(m, s * .42, '#fff');
    if (cam && aim && Q.dwell > .05 && Q.dwell < 1) this.hogsArc(x, this.daynightAt(aim.i, P), s * .52, Q.dwell, s);
    // Oyuncular ve taş sayıları; sırası gelen büyür.
    const C = P.chips, N = tally(Q.B); for (const w of [0, 1]) { const v = w ? -1 : 1, go = Q.phase === 'bitti' ? Q.won === v : Q.turn === v, h = C.h * (go ? 1.08 + .03 * Math.sin(t * 6) : .86), bw = h * 2.1, X = C.x + (w ? 1 : -1) * C.h * 1.2; x.save(); x.globalAlpha *= go ? 1 : .8; x.beginPath(); x.roundRect(X - bw / 2, C.y - h / 2, bw, h, h / 2); x.fillStyle = w ? '#35298f' : '#a85a00'; x.fill(); x.strokeStyle = go ? '#fff' : INK; x.lineWidth = U * .006; x.stroke(); if (w && !duo) x.drawImage(sticker(Q.phase === 'bitti' ? Q.won < 0 ? 'robot-sevinc' : 'robot-uzgun' : 'robot-dusun'), X - bw * .5, C.y - h * .62, h * 1.15, h * 1.15); else drawTwin(x, X - bw * .25, C.y, h * .84, v); x.font = `800 ${h * .62}px Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(String(N[w]), X + bw * .23, C.y + h * .04); x.restore(); }
    boardText(x, this.daynightWord(), P.text, Q.phase === 'bitti' && (duo || Q.won > 0) || Q.no < 2.2 && [3, 4, 5].includes(Q.word) ? '#ffe14d' : Q.no < 2.2 && [6, 7].includes(Q.word) ? '#ffd0d6' : '#fff'); x.restore();
  },
  // Taşın o andaki yüzü (1 güneş, -1 ay) ve yüksekliği (kare boyuyla).
  daynightFace(m) { const k = ease(m.t / FLIP), up = m.fresh ? 1.6 * (1 - ease(m.t / .28)) : m.was !== m.v && m.t > 0 && m.t < FLIP ? Math.sin(m.t / FLIP * Math.PI) : 0; return { k: m.was === m.v ? m.v : m.was + (m.v - m.was) * k, up }; },
  daynightFlat(x, { Q, P, moves, aim, hint, t, cam, on }) {
    const { W, H } = this, { s, n } = P, d = Q.day; if (!cam) { const g = x.createLinearGradient(0, 0, 0, H), c = (a, b) => `rgb(${a.map((v, i) => Math.round(b[i] + (v - b[i]) * d)).join()})`; g.addColorStop(0, c([110, 190, 240], [28, 22, 84])); g.addColorStop(1, c([255, 214, 140], [74, 63, 150])); x.fillStyle = g; x.fillRect(0, 0, W, H); } drawPlot(x, P.x, P.y, s, n, cam ? .75 : 1);
    if (Q.last >= 0) { const a = this.daynightAt(Q.last, P); x.fillStyle = '#ffe14d50'; x.fillRect(a.x - s / 2, a.y - s / 2, s, s); }
    for (const m of moves) { const a = this.daynightAt(m.i, P); x.beginPath(); x.arc(a.x, a.y, s * (m === aim ? .42 : .3 + .02 * Math.sin(t * 5)), 0, TAU); x.fillStyle = m === aim ? '#ffffff70' : '#ffffff40'; x.fill(); if (hint === m.i || m === aim) { x.strokeStyle = '#ffe14d'; x.lineWidth = s * .07; x.stroke(); } } if (on !== null && !aim) { const a = this.daynightAt(on, P); x.strokeStyle = '#fff'; x.lineWidth = s * .06; x.strokeRect(a.x - s * .46, a.y - s * .46, s * .92, s * .92); }
    for (const m of Q.men) { const a = this.daynightAt(m.i, P), f = this.daynightFace(m), won = Q.phase === 'bitti' && m.v === Q.won ? Math.abs(Math.sin(t * 5 + m.i)) * .1 : 0; drawTwin(x, a.x, a.y - (f.up * .3 + won) * s, s * (.9 + f.up * .1), f.k); if (aim?.take.some(q => q.at === m.i)) { x.beginPath(); x.arc(a.x, a.y, s * (.44 + .02 * Math.sin(t * 8)), 0, TAU); x.strokeStyle = '#ffe14d'; x.lineWidth = s * .08; x.stroke(); } }
  },
});
