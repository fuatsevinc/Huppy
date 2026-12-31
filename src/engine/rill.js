// Pınardan Bahçeye: taş su yollarını çevir, pınarın suyu bütün çiçeklere ulaşsın. Su, birbirine bakan uçlardan dallanarak akar; açık uçtan boşa taşar.
// Süre ve can yoktur. İlk sürümde bütün çiçeklerin su alması yeter, ötekilerde hiçbir uç açık kalmamalıdır.
// Kurallar rill-rules.js'te, üç boyutlu bahçe rill3d.js'tedir; sahne açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './pour.js';   // düğme resimleri
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { pixel } from './shield.js';
import { drawPosy } from './posy.js';
import { clue, ends, flow, garden, need, turns } from './rill-rules.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .5, AGAIN = .85, PRESS = .9, D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const DRINK = 10, DONE = 20, NEAT = 30, SLIP = 5, TONES = ['p', 'y', 'r', 'v', 'o', 'b'];
// free: açık uç kalsa da bahçe biter. own: ipucunun kendiliğinden geldiği süre.
export const PLOTS = {
  kolay: { free: true, own: 13, sets: [{ n: 4, k: 2, far: 2, size: [6, 7] }, { n: 4, k: 2, far: 3, size: [7, 9] }, { n: 5, k: 3, far: 3, size: [10, 12] }] },
  orta: { sets: [{ n: 5, k: 3, far: 3, size: [12, 14], fill: .3 }, { n: 5, k: 3, far: 3, size: [14, 17], fill: .4 }, { n: 6, k: 4, far: 4, size: [18, 22], fill: .4 }] },
  zor: { sets: [{ n: 6, k: 4, far: 4, size: [21, 25], fill: .7 }, { n: 7, k: 5, far: 5, size: [26, 31], fill: .7 }, { n: 7, k: 6, far: 5, size: [30, 36], fill: .8 }] },
};
export const most = id => PLOTS[id].sets.reduce((a, q) => a + q.k * DRINK + DONE + NEAT, 0);
GAMES.push({ id: 'rill', icon: 'su-yolu', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba'], glass: true, load: root => import('./rill3d.js').then(m => m.open(root)), modes: Object.keys(PLOTS).map(id => ({ id, stars: [.5, .75, .92].map(k => Math.round(most(id) * k / 5) * 5) })) });
SPRITES.push('su-yolu');

// Yukarıdan görünen taş: gövde, oyulmuş yol ve içindeki su. Kartta, kapakta ve düz çizimde kullanılır.
export function drawRill(x, X, Y, s, t, turn = t.rot, wet = 0) {
  x.save(); x.translate(X, Y); x.rotate(turn * TAU / 4); x.lineCap = 'butt'; x.fillStyle = t.k === 'S' ? '#dfe6ee' : t.k === 'E' ? '#c9764a' : '#cfc8b8'; x.strokeStyle = INK; x.lineWidth = s * .045; x.beginPath(); x.roundRect(-s * .46, -s * .46, s * .92, s * .92, s * .13); x.fill(); x.stroke();
  const go = () => { x.beginPath(); const e = s * .46; if (t.k === 'L') { x.arc(e, -e, e, TAU / 4, TAU / 2); } else { x.moveTo(0, -e); x.lineTo(0, t.k === 'E' || t.k === 'S' ? 0 : e); if (t.k === 'T') { x.moveTo(0, 0); x.lineTo(e, 0); } } }, pool = (r, c) => { if (t.k !== 'E' && t.k !== 'S') return; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = c; x.fill(); };
  for (const [c, w, a] of [['#7b5a38', .34, 1], ['#4a3422', .27, 1], ['#29a9ee', .27, wet], ['#a9e6ff', .07, wet]]) { if (!a) continue; x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = s * w; go(); x.stroke(); pool(s * (.16 + w * .5), c); } x.restore();
}

Object.assign(Game.prototype, {
  rillDeal(rnd = this.rill_?.rnd || Math.random) {
    const old = this.rill_, L = PLOTS[this.mode?.id] || PLOTS.kolay, stage = (old?.stage ?? -1) + 1, G = garden(L.sets[stage], rnd); G.tiles.forEach(t => { if (t) t.show = t.turn = t.rot; });
    this.rill_ = { rnd, L, stage, ...G, F: flow(G.n, G.tiles), lvl: new Array(G.n * G.n).fill(0), drunk: new Set(), moves: 0, helps: 0, phase: 'oyna', t: 0, no: 9, word: 0, idle: 0, hint: null, over: null, dwell: 0, just: null, pad: null, joy: 0, bad: 0, last: false };
  },
  rillPlace() {
    const { U, W, H } = this, n = this.rill_?.n || 4, cam = !this.touch, px = pixel(W, H), high = H > W, pad = .22, w = n + pad * 2; let s, x, y, keys, text, dots, bot, r;
    if (high) {
      r = Math.max(U * .058, 23 * px); const top = Math.max(H * .225, 186 * px), low = H - Math.max(H * (cam ? .11 : .04), (cam ? 100 : 30) * px); s = Math.min(W * .95 / w, (low - top - r * 3.2) / w, W * .20); const room = low - top - w * s - r * 3.2; y = top + room * .18; x = (W - w * s) / 2; const ky = y + w * s + r * 1.75 + room * .06, free = low - ky - r * 1.4;
      keys = [{ k: 'ipucu', x: W / 2, y: ky, r }]; dots = { x: W / 2, y: Math.max(H * .205, 170 * px), r: r * .22 }; text = { x: W / 2, y: Math.max(H * .160, 138 * px), z: U * .046, w: W * .94, lines: 1 }; bot = !cam && free > 70 * px ? { x: W * .36, y: ky + r * 1.3 + free, k: Math.min(free * .95, W * .44) } : null;
    } else {
      const side = Math.max(W * .20, 150 * px), cx = side / 2, foot = cam ? 78 * px : 8 * px, a = Math.min((W - side - 310 * px) / w, (H - 8 * px - foot) / w), b = Math.min((W - side - 205 * px) / w, (H - 64 * px - foot) / w); s = Math.min(Math.max(a, b), H * .19); const over = a >= b ? 8 * px : 64 * px, right = W - (a >= b ? 310 : 205) * px; x = side + Math.max(0, Math.min((W - side) / 2 - w * s / 2, right - side - w * s)); y = over + Math.max(0, H - over - foot - w * s) / 2;
      r = Math.min(side * .17, Math.max(H * .055, 22 * px)); keys = [{ k: 'ipucu', x: cx, y: H * .40, r }]; dots = { x: cx, y: H * .295, r: H * .012 }; text = { x: cx, y: H * .60, z: H * .036, w: side * .90, lines: 5 }; bot = cam || H / px < 500 ? null : { x: cx, y: H * .985, k: H * .25 };
    }
    return { cam, high, s, n, pad, x, y, w: w * s, h: w * s, gx: x + pad * s, gy: y + pad * s, keys, text, dots, bot };
  },
  rillCell(i, P = this.rillPlace()) { return { x: P.gx + (i % P.n + .5) * P.s, y: P.gy + ((i / P.n | 0) + .5) * P.s }; },
  rillAt(p, P = this.rillPlace()) { const k = P.keys.find(k => D(k, p) < k.r * 1.2); if (k) return k.k; const c = Math.floor((p.x - P.gx) / P.s), r = Math.floor((p.y - P.gy) / P.s); return c >= 0 && r >= 0 && c < P.n && r < P.n ? r * P.n + c : null; },
  rillSpots() { const Q = this.rill_; if (Q?.phase !== 'oyna') return []; const P = this.rillPlace(); return [...Q.tiles.flatMap((t, i) => turns(t) ? [{ ...this.rillCell(i, P), i }] : []), ...P.keys]; },

  rill(dt, hands) {
    this.stars = this.mode?.stars; if (!this.rill_) this.rillDeal(); const Q = this.rill_, P = this.rillPlace(); Q.t += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); for (const t of Q.tiles) if (t) t.show += (t.turn - t.show) * (1 - Math.exp(-dt * 16)); this.rillRun(dt);
    if (Q.phase === 'son') { Q.end += dt; if (Q.end > .5 && !Q.cheer) { Q.cheer = true; this.confetti(); this.say('cheer', .6); } if (Q.end > 3.4 && !this.over && !(this.ending > 0)) { if (Q.last) this.finish(); else this.rillDeal(); } return; }
    if (this.ending > 0 || this.over) return; Q.idle += dt; if (Q.L.own && Q.idle > Q.L.own && Q.hint === null) this.rillHint(true); this.rillKeys(Q);
    const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.rillAt(tip, P) : null;
    // Kamerasız: dokunup bırakmak yerine dokunmak yeter, taş hemen döner.
    if (this.touch) { if (!tip) Q.press = false; else if (!Q.press) { Q.press = true; Q.pad = null; if (typeof at === 'number') this.rillTurn(at); else if (at) this.rillHint(); } return; }
    // Kamera: taşın üstünde beklemek döndürür, beklemeyi sürdürmek yine döndürür.
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; Q.just = null; } if (at === null || typeof at === 'string' && Q.just === at || typeof at === 'number' && !turns(Q.tiles[at])) { Q.dwell = 0; if (typeof at === 'number' && Q.tiles[at] && Q.just !== at) { Q.just = at; this.rillSay(8); } return; }
    Q.idle = 0; Q.dwell += dt / (typeof at === 'string' ? PRESS : Q.just === at ? AGAIN : HOLD); if (Q.dwell >= 1) { Q.dwell = 0; Q.just = at; if (typeof at === 'number') this.rillTurn(at); else this.rillHint(); }
  },
  rillSay(i) { const Q = this.rill_; Q.word = i; Q.no = 0; },
  rillTurn(i) {
    const Q = this.rill_, t = Q.tiles[i]; if (Q.phase !== 'oyna' || !t) return; Q.idle = 0; if (!turns(t)) { this.rillSay(8); this.say('tick', .7); return; }
    t.turn++; t.rot = (t.rot + 1) % 4; Q.moves++; Q.no = 9; Q.F = flow(Q.n, Q.tiles); this.say('tick', 1 + .1 * (Q.moves % 4)); if (Q.hint === i && !need(t, Q.sol[i].rot)) { Q.hint = null; this.say('pop', 1.2); }
  },
  // Su kareden kareye ilerler; yolu kesilen kare boşalır. Bütün havuzlar dolunca bahçe biter.
  rillRun(dt) {
    const Q = this.rill_, { F, lvl } = Q; for (let i = 0; i < lvl.length; i++) { const w = F.wet.get(i); lvl[i] = clamp(lvl[i] + (w ? w.from < 0 || lvl[w.from] > .7 ? dt * 8 : 0 : -dt * 5), 0, 1); } if (Q.phase !== 'oyna') return;
    for (const g of Q.goals) if (lvl[g] >= 1 && F.wet.has(g) && !Q.drunk.has(g)) { Q.drunk.add(g); const p = this.rillCell(g); this.gain(DRINK, p.x, p.y); this.bestSeries = Math.max(this.bestSeries, ++this.series); this.burst(p.x, p.y, '#6fd6ff', 14); this.say('star', 1 + Q.drunk.size * .08); Q.joy = .8; this.rillSay(4); }
    if (Q.goals.every(g => F.wet.has(g) && lvl[g] >= 1) && (Q.L.free || !F.leaks.length)) this.rillWin();
  },
  rillWin() { const Q = this.rill_; Q.phase = 'son'; Q.end = 0; Q.hint = Q.over = null; Q.joy = 9; Q.last = Q.stage >= Q.L.sets.length - 1; this.gain(DONE + Math.max(0, NEAT - Q.helps * SLIP - Math.max(0, Q.moves - Q.par - Q.n) * 2), this.W / 2, this.H * .45); this.say('level'); },
  rillHint(gift) { const Q = this.rill_; if (Q.hint !== null) return; const i = clue(Q); if (i < 0) return; Q.hint = i; if (!gift) Q.helps++; Q.no = 9; Q.idle = 0; this.say('star', .9); },
  // Klavye: oklar gezer, boşluk ve Enter çevirir, ? ipucu verir.
  rillKeys(Q) {
    const l = this.rillPad; if (!l?.length) return; this.rillPad = null; const n = Q.n; for (const a of l) { if (Q.phase !== 'oyna') return; if (a === 'ipucu') { this.rillHint(); continue; } if (Q.pad === null) { Q.pad = Q.tiles.findIndex(turns); if (Array.isArray(a)) continue; } if (Array.isArray(a)) { const c = Q.pad % n + a[0], r = (Q.pad / n | 0) + a[1]; if (c >= 0 && r >= 0 && c < n && r < n) { Q.pad = r * n + c; this.say('tick', 1.1); } } else this.rillTurn(Q.pad); }
  },
  rillSpill() { const Q = this.rill_; return !Q.L.free && Q.F.leaks.length > 0 && Q.goals.every(g => Q.F.wet.has(g)); },
  rillWord() { const Q = this.rill_, w = T.rillWords; if (Q.phase === 'son') return w[Q.last ? 6 : 5]; if (Q.no < 2.2) return w[Q.word]; if (Q.hint !== null) return w[7]; if (this.rillSpill()) return w[3]; return Q.t % 9 < 5 ? w[this.touch ? 1 : 0] : w[2]; },

  // ---- çizim
  rillDraw(x) {
    const Q = this.rill_; if (!Q || this.over) return; const { W, H } = this, P = this.rillPlace(), { s } = P, S = this.view?.scene?.rill ? this.view.scene : null, t = this.clock, end = Q.phase === 'son'; x.save(); x.lineCap = x.lineJoin = 'round';
    if (S) { const now = performance.now(), art = S.render({ Q, P, W, H, t, dt: Math.min(.1, (now - (this.rillLast || now)) / 1000) }); this.rillLast = now; x.globalAlpha = P.cam ? .90 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.rillFlat(x, Q, P);
    const box = (i, c, k = 1) => { const p = this.rillCell(i, P), r = s * .47 * k; for (const [q, w] of [[INK, .11], [c, .06]]) { x.strokeStyle = q; x.lineWidth = s * w; x.beginPath(); x.roundRect(p.x - r, p.y - r, r * 2, r * 2, s * .14); x.stroke(); } };
    if (Q.hint !== null) box(Q.hint, '#ffe14d', 1 + .05 * Math.sin(t * 6)); if (Q.pad !== null && this.touch && !end) box(Q.pad, '#fff'); if (P.cam && typeof Q.over === 'number' && turns(Q.tiles[Q.over]) && Q.hint !== Q.over) box(Q.over, '#fff');
    if (P.cam && Q.over !== null && Q.dwell > .04) { const a = typeof Q.over === 'number' ? this.rillCell(Q.over, P) : P.keys[0]; this.hogsArc(x, a, a.r ? a.r * 1.25 : s * .38, Q.dwell, a.r ? a.r * 2 : s * .8); }
    const E = P.dots, N = Q.L.sets.length; for (let i = 0; i < N; i++) { x.beginPath(); x.arc(E.x + (i - (N - 1) / 2) * E.r * 3.6, E.y, E.r * (i === Q.stage ? 1.35 : 1), 0, TAU); x.fillStyle = i < Q.stage || end && i === Q.stage ? '#5dff8a' : i === Q.stage ? '#ffd23a' : '#ffffff80'; x.fill(); x.strokeStyle = INK; x.lineWidth = E.r * .45; x.stroke(); }
    for (const k of P.keys) { x.globalAlpha = end ? .5 : 1; x.beginPath(); x.arc(k.x, k.y, k.r, 0, TAU); x.fillStyle = Q.over === k.k ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = k.r * .1; x.stroke(); this.pourIcon(x, 'ipucu', k.x, k.y, k.r * .52); x.globalAlpha = 1; }
    const say = Q.no < 2.2; boardText(x, this.rillWord(), P.text, end || say && Q.word === 4 || !say && Q.hint !== null ? '#ffe14d' : !say && this.rillSpill() || say && Q.word === 8 ? '#ffd0d6' : '#fff'); x.restore();
  },
  // Sahne açılamazsa düz çizim.
  rillFlat(x, Q, P) {
    const { s, n } = P, { W, H } = this, end = Q.phase === 'son'; if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a5dd5c'); g.addColorStop(1, '#3f9a45'); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.fillStyle = '#7a4a26'; x.beginPath(); x.roundRect(P.x, P.y, P.w, P.h, s * .2); x.fill();
    for (let i = 0; i < n * n; i++) { const p = this.rillCell(i, P), t = Q.tiles[i], v = Q.lvl[i]; if (!t) { x.fillStyle = (i % n + (i / n | 0)) % 2 ? '#6fbf45' : '#7ccb50'; x.fillRect(p.x - s / 2, p.y - s / 2, s + .5, s + .5); continue; } drawRill(x, p.x, p.y, s, t, t.show, v); if (t.k === 'E') drawPosy(x, p.x, p.y, s * .38, TONES[Q.goals.indexOf(i) % 6], .35 + .65 * v); if (t.k === 'S') for (let k = 0; k < 5; k++) { const u = (this.clock * 1.3 + k / 5) % 1, a = k * 2.4; x.beginPath(); x.arc(p.x + Math.cos(a) * u * s * .2, p.y + Math.sin(a) * u * s * .2, s * .05 * (1 - u * .5), 0, TAU); x.fillStyle = '#e8fbff'; x.fill(); } }
    for (const { i, e } of Q.F.leaks) if (Q.lvl[i] > .7) { const p = this.rillCell(i, P), dx = [0, 1, 0, -1][e], dy = [-1, 0, 1, 0][e]; for (let k = 0; k < 5; k++) { const u = (this.clock * 1.6 + k / 5) % 1; x.globalAlpha = 1 - u; x.beginPath(); x.arc(p.x + (dx * (.5 + u * .3) + dy * (k - 2) * .06 * u * 3) * s, p.y + (dy * (.5 + u * .3) + dx * (k - 2) * .06 * u * 3) * s, s * .055, 0, TAU); x.fillStyle = '#7fd8ff'; x.fill(); } x.globalAlpha = 1; }
    if (P.bot) { const i = sprite(end || Q.joy > 0 ? 'robot-sevinc' : Q.hint !== null ? 'robot-dusun' : 'robot-merhaba'); if (i?.width) x.drawImage(i, P.bot.x - P.bot.k / 2, P.bot.y - P.bot.k, P.bot.k, P.bot.k); }
  },
});
export { ends };
