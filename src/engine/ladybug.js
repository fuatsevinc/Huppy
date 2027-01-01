// Benekli Kanatlar: her taşta iki uğur böceği vardır, zincirin ucundaki böcekle aynı benekli böceği yan yana getir, elini ilk sen bitir.
// Rakipler minik robotlardır. Beşler sürümünde uçlardaki benekler toplanır, beşin katı puan getirir. Süre ve can yoktur.
// Kurallar ve zincirin yerleşimi ladybug-rules.js'te, üç boyutlu masa ladybug3d.js'tedir; sahne açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { TEAMS, drawPawn } from './clover.js';
import { pixel } from './shield.js';
import { DECKS, choose, deal, draw, ends, lay, legal, pass, play, joined, sides, total, twin } from './ladybug-rules.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .7, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const ROUND = 10, SHELL = ['#aebccd', '#f0322f', '#ff8a14', '#ffcf1f', '#3dbb4b', '#2f8df0', '#a44be6'];
// Beneklerin yeri: kanat çizgisinin iki yanında; x başa doğru.
export const SPOTS = [[], [[0, 0]], [[0, -.5], [0, .5]], [[.34, -.46], [.34, .46], [-.34, 0]], [[.36, -.42], [.36, .42], [-.36, -.42], [-.36, .42]], [[.42, -.44], [.42, .44], [-.42, -.44], [-.42, .44], [0, 0]], [[.5, -.38], [.5, .38], [0, -.54], [0, .54], [-.5, -.38], [-.5, .38]]];
GAMES.push({ id: 'ladybug', icon: 'domino', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba', 'robot-uzgun'], glass: true, load: root => import('./ladybug3d.js').then(m => m.open(root)), modes: Object.keys(DECKS).map(id => ({ id, stars: DECKS[id].stars })) });
SPRITES.push('domino');

// ---- resimler. Kabuk: kanat çizgisi ve benekler; başı +x yönündedir.
export function shell(x, n, r) {
  const g = x.createRadialGradient(-r * .1, -r * .35, r * .1, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, SHELL[n]); g.addColorStop(1, SHELL[n]); x.fillStyle = SHELL[n]; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.globalAlpha *= .35; x.fillStyle = g; x.fill(); x.globalAlpha /= .35;
  x.strokeStyle = INK; x.lineWidth = r * .07; x.lineCap = 'butt'; if (n !== 1) { x.beginPath(); x.moveTo(-r * .97, 0); x.lineTo(r * .97, 0); x.stroke(); } else for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * r * .97, 0); x.lineTo(s * r * .3, 0); x.stroke(); }
  x.fillStyle = INK; for (const [a, b] of SPOTS[n]) { x.beginPath(); x.arc(a * r, b * r, r * (n === 1 ? .27 : n > 4 ? .18 : .21), 0, TAU); x.fill(); }
}
export function drawBug(x, n, X, Y, r, a = 0) {
  x.save(); x.translate(X, Y); x.rotate(a); x.strokeStyle = INK; x.lineCap = 'round'; x.lineWidth = r * .09; for (const s of [-1, 1]) { for (const q of [-.5, 0, .45]) { x.beginPath(); x.moveTo(q * r * .8, s * r * .6); x.lineTo(q * r * 1.1, s * r * .98); x.stroke(); } x.beginPath(); x.moveTo(r * .9, s * r * .18); x.quadraticCurveTo(r * 1.15, s * r * .2, r * 1.2, s * r * .42); x.stroke(); }
  x.fillStyle = INK; x.beginPath(); x.ellipse(r * .78, 0, r * .36, r * .46, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; for (const s of [-1, 1]) { x.beginPath(); x.arc(r * .94, s * r * .24, r * .11, 0, TAU); x.fill(); } shell(x, n, r * .84); x.restore();
}
// Taş: ortası (0, 0), boyu 2u, eni u; ilk böcek solda, başlar dışa bakar.
export function drawTile(x, t, u, back = false) {
  const [a, b] = ends(t); x.fillStyle = '#c9b58e'; x.beginPath(); x.roundRect(-u * .97, -u * .44, u * 1.94, u * .94, u * .16); x.fill(); x.fillStyle = back ? '#4fae45' : '#fff8e6'; x.beginPath(); x.roundRect(-u * .97, -u * .48, u * 1.94, u * .94, u * .16); x.fill();
  if (back) { drawLeaf(x, 0, 0, u * .8); return; } x.strokeStyle = '#d8c6a0'; x.lineWidth = u * .05; x.beginPath(); x.moveTo(0, -u * .34); x.lineTo(0, u * .34); x.stroke(); drawBug(x, a, -u * .47, 0, u * .36, Math.PI); drawBug(x, b, u * .47, 0, u * .36);
}
export function drawLeaf(x, X, Y, r) { x.save(); x.translate(X, Y); x.fillStyle = '#9be27a'; x.beginPath(); x.moveTo(-r, 0); x.quadraticCurveTo(-r * .1, -r * .75, r, 0); x.quadraticCurveTo(-r * .1, r * .75, -r, 0); x.fill(); x.strokeStyle = '#3f9438'; x.lineWidth = r * .07; x.beginPath(); x.moveTo(-r * .9, 0); x.lineTo(r * .8, 0); for (const q of [-.4, 0, .4]) { x.moveTo(q * r, 0); x.lineTo((q + .22) * r, -r * .24); x.moveTo(q * r, 0); x.lineTo((q + .22) * r, r * .24); } x.stroke(); x.restore(); }
export const coat = w => TEAMS[w][0];

Object.assign(Game.prototype, {
  ladybugDeal(rnd = this.ladybug_?.rnd || Math.random) {
    const old = this.ladybug_, L = DECKS[this.mode?.id] || DECKS.kolay, stage = (old?.stage ?? -1) + 1, S = deal(L, rnd, stage % L.men), all = new Map(), P = this.ladybugPlace(L); for (const t of [...S.stock, ...S.hands.flat()]) all.set(t, { t, x: P.deck.x, y: P.deck.y, u: P.deck.u, a: 0, no: 9, seed: rnd() - .5 });
    this.ladybug_ = { rnd, L, S, all, stage, first: 0, phase: 'dagit', t: 0, think: 0, idle: 0, word: -1, note: 0, no: 9, over: null, dwell: 0, press: false, pad: null, joy: 0, sad: 0, held: null, wins: old?.wins || 0, end: 0, view: null, deal: .5 + L.men * L.hand * .07 }; let i = 0; for (let k = 0; k < L.hand; k++) for (const H of S.hands) all.get(H[k]).wait = .2 + i++ * .07; this.ladybugLay(P, 1);
  },
  ladybugPlace(L = this.ladybug_?.L || DECKS.kolay) {
    const { U, W, H } = this, cam = !this.touch, px = pixel(W, H), high = H > W, n = L.men - 1, have = Math.max(L.hand, this.ladybug_?.S.hands[0].length || 0); let hu, hand, deck, seats, text, bot = null, k, area, wide;
    if (high) {
      const top = Math.max(H * .195, 160 * px), end = H - (cam ? Math.max(H * .125, 104 * px) : Math.max(H * .105, 88 * px)); hu = Math.min(W * .145, H * .066, W * .95 / have / 1.1); k = Math.min(W * .19, H * .095); seats = Array.from({ length: n }, (_, i) => ({ x: W * (n === 1 ? .32 : .18 + i * .33), y: top + k * .72, k })); deck = { x: W * (n === 1 ? .70 : .82), y: top + k * .72, u: k * .46 };
      hand = { x: W / 2, y: end - hu, w: W * .95 }; area = { x: W * .03, y: top + k * 1.45, w: W * .94 }; area.h = end - hu * 2.35 - area.y; text = { x: W / 2, y: Math.max(H * .165, 138 * px), z: U * .046, w: W * .94, lines: 1 }; wide = L.top > 4 ? 11 : 9;
    } else {
      const side = Math.max(W * .20, 155 * px), end = H - (cam ? 76 * px : 12 * px), right = W - (cam ? 16 : 92) * px, span = W - 312 * px - side; hu = Math.min(H * .112, (right - side) / have / 1.1); k = Math.min(H * .15, span / (n + 1) * .42); const spot = i => side + span * (i + .5) / (n + 1); seats = Array.from({ length: n }, (_, i) => ({ x: spot(i), y: 8 * px + k * .66, k })); deck = { x: spot(n), y: 8 * px + k * .8, u: k * .46 };
      hand = { x: (side + right) / 2, y: end - hu, w: right - side }; area = { x: side, y: Math.max(8 * px + k * 1.55, 112 * px), w: W - side - 20 * px }; area.h = end - hu * 2.3 - area.y; const tall = !cam && H / px > 500; text = { x: side / 2, y: H * (tall ? .36 : .46), z: H * (tall ? .036 : .052), w: side * .9, lines: 6 }; if (tall) bot = { x: side * .5, y: H * .74, s: H * .22 }; wide = L.top > 4 ? 21 : 17;
    }
    return { L, cam, high, px, hu, w: hu * 2, h: hu * 2, hand, deck, seats, text, bot, k, area, wide };
  },
  // Zincirin ekrandaki yeri: taşlar çoğalınca küçülür, hep ortada durur; iki uçta birer taşlık yer hep boş kalır.
  ladybugView(P, C = this.ladybug_.S.chain, first = this.ladybug_.first) {
    const free = { t: 1 }, all = lay([free, ...C, free], first + 1, P.wide), at = all.slice(1, -1), A = P.area; let a = -1, b = 1, c = -1, d = 1; all.forEach((p, i) => { const flat = Math.abs(Math.cos(p.a)) > .5, w = flat ? 1 : .5, h = flat ? .5 : 1; a = Math.min(a, p.x - w); b = Math.max(b, p.x + w); c = Math.min(c, p.y - h); d = Math.max(d, p.y + h); });
    return { at, u: Math.min(P.hu * 1.05, A.w / (b - a + .3), A.h / (d - c + .3)), cx: (a + b) / 2, cy: (c + d) / 2 };
  },
  ladybugLay(P, f = .15) {
    const Q = this.ladybug_, { S, all } = Q, put = (t, o) => Object.assign(all.get(t), { up: true, can: false, ...o }), A = P.area; S.stock.forEach((t, i) => { const m = all.get(t); put(t, { hx: P.deck.x + m.seed * P.deck.u * .5, hy: P.deck.y - Math.min(i, 8) * P.deck.u * .05 + m.seed * P.deck.u * .4, hu: P.deck.u, ha: m.seed * 1.1, z: i, up: false, at: 'stock', deep: S.stock.length - i }); });
    S.hands.forEach((H, w) => {
      const n = H.length; if (w) { const s = P.seats[w - 1], u = s.k * .19, step = Math.min(u * 1.06, s.k * 1.7 / Math.max(1, n)); H.forEach((t, i) => put(t, { hx: s.x + (i - (n - 1) / 2) * step, hy: s.y + s.k * .66, hu: u, ha: TAU / 4, z: 0, up: Q.phase === 'son', at: w })); return; }
      const mine = S.turn === 0 && Q.phase !== 'dagit' && Q.phase !== 'son', step = Math.min(P.hu * 1.14, P.hand.w / Math.max(1, n)); [...H].sort((a, b) => a - b).forEach((t, i) => { const can = mine && sides(S, t).length > 0; put(t, { hx: P.hand.x + (i - (n - 1) / 2) * step, hy: P.hand.y - (can ? P.hu * .14 : 0) - (Q.held === t ? P.hu * .22 : 0), hu: P.hu, ha: TAU / 4, z: 1, at: 0, can }); });
    });
    if (!S.chain.length) { Q.view = null; return; } const V = this.ladybugView(P), O = Q.view ||= { u: V.u, cx: V.cx, cy: V.cy, W: this.W }; if (O.W !== this.W) Object.assign(O, { u: V.u, cx: V.cx, cy: V.cy, W: this.W }); for (const k of ['u', 'cx', 'cy']) O[k] += (V[k] - O[k]) * f; Q.spot = this.ladybugSpot(P, O);
    S.chain.forEach((c, i) => { const p = V.at[i], q = Q.spot(p); put(c.t, { hx: q.x, hy: q.y, hu: O.u, ha: p.a + (c.l === ends(c.t)[0] ? 0 : Math.PI), z: 0, at: 'chain' }); });
    // Uçtaki iki böceğin yeri; yan duran çift taşta taşın ortası.
    Q.tips = [0, S.chain.length - 1].map((i, s) => { const p = V.at[i], e = twin(S.chain[i].t) ? 0 : (s ? .5 : -.5), q = Q.spot({ x: p.x + Math.cos(p.a) * e, y: p.y + Math.sin(p.a) * e }); return { ...q, r: O.u * (twin(S.chain[i].t) ? 1.05 : .56), n: s ? S.chain[i].r : S.chain[i].l }; });
    // Seçilen taşın iki uçtaki yeri
    Q.ghost = Q.phase === 'uc' ? sides(S, Q.held).map(s => { const m = joined(S, Q.held, s), C = s ? [...S.chain, m] : [m, ...S.chain], p = lay(C, Q.first + (s ? 0 : 1), P.wide)[s ? C.length - 1 : 0], q = Q.spot(p); return { i: 'uc' + s, side: s, x: clamp(q.x, A.x + O.u * .6, A.x + A.w - O.u * .6), y: clamp(q.y, A.y + O.u * .2, A.y + A.h), a: p.a, u: O.u, r: Math.max(O.u * .95, 30 * P.px) }; }) : [];
  },
  ladybugSpot(P, O) { const A = P.area; return p => ({ x: A.x + A.w / 2 + (p.x - O.cx) * O.u, y: A.y + A.h / 2 + (p.y - O.cy) * O.u }); },
  ladybugAt(p, P) {
    const Q = this.ladybug_; if (Q.S.turn || Q.phase !== 'oyna' && Q.phase !== 'uc') return null; if (Q.phase === 'uc') { const g = Q.ghost.filter(g => Math.hypot(g.x - p.x, g.y - p.y) < g.r * 1.15).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (g) return g.i; }
    for (const t of Q.S.hands[0]) { const m = Q.all.get(t); if (Math.abs(p.x - m.hx) < P.hu * .56 && Math.abs(p.y - m.hy) < P.hu * 1.2) return t; } return Q.phase === 'oyna' && Math.abs(p.x - P.deck.x) < P.deck.u * 1.4 && Math.abs(p.y - P.deck.y) < P.deck.u * 1.1 ? 'yaprak' : null;
  },
  ladybugSpots() { const Q = this.ladybug_; if (!Q || Q.S.turn || Q.phase !== 'oyna' && Q.phase !== 'uc') return []; const P = this.ladybugPlace(); return [...Q.phase === 'uc' ? Q.ghost : [], ...[...Q.S.hands[0]].sort((a, b) => a - b).map(t => { const m = Q.all.get(t); return { x: m.hx, y: m.hy, i: t, r: P.hu * .7 }; }), ...Q.phase === 'oyna' && Q.S.stock.length ? [{ x: P.deck.x, y: P.deck.y, i: 'yaprak', r: P.deck.u }] : []]; },

  ladybug(dt, hands) {
    this.stars = this.mode?.stars; if (!this.ladybug_) this.ladybugDeal(); const Q = this.ladybug_, { S, L } = Q, P = this.ladybugPlace(); Q.t += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt); const f = 1 - Math.exp(-dt * 9); this.ladybugLay(P, f);
    for (const m of Q.all.values()) { m.no += dt; if (Q.phase === 'dagit' && m.wait && Q.t < m.wait) continue; m.x += (m.hx - m.x) * f; m.y += (m.hy - m.y) * f; m.u += (m.hu - m.u) * f; const d = ((m.ha - m.a + Math.PI) % TAU + TAU) % TAU - Math.PI; m.a += d * f; }
    if (Q.phase === 'dagit') { const n = [...Q.all.values()].filter(m => m.wait && Q.t > m.wait).length; if (n !== Q.heard) { Q.heard = n; if (n % 2) this.say('tick', 1.2); } if (Q.t > Q.deal) { Q.phase = 'oyna'; Q.think = 0; } return; }
    if (Q.phase === 'son') { Q.end += dt; if (Q.end > 3.6 && !this.over && !(this.ending > 0)) { if (Q.stage >= L.rounds - 1) this.finish(); else this.ladybugDeal(); } return; } if (this.ending > 0 || this.over) return;
    if (S.turn) { Q.over = null; Q.think += dt; if (Q.think > L.pace) this.ladybugFoe(); return; }
    // Uyan taş yoksa ve yaprak altında taş kalmadıysa sıra kendiliğinden geçer.
    if (Q.phase === 'oyna' && !legal(S).length && (S.drew || !S.stock.length)) { Q.think += dt; if (Q.think > 1.1) this.ladybugPass(); return; }
    Q.idle += dt; this.ladybugKeys(Q); if (S.turn || Q.phase === 'son') return; const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.ladybugAt(tip, P) : null;
    if (this.touch) { Q.over = at; if (!tip) Q.press = false; else if (!Q.press) { Q.press = true; Q.pad = null; if (at !== null) this.ladybugDo(at); else if (Q.phase === 'uc') this.ladybugBack(); } return; }
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; } if (at === null || at === Q.held) return; if (typeof at === 'number' && !sides(S, at).length || at === 'yaprak' && !this.ladybugCanDraw()) { if (Q.dwell < 9 && (Q.dwell += dt) > .5) { Q.dwell = 9; this.ladybugNo(at); } return; } Q.dwell += dt / HOLD; if (Q.dwell >= 1) { Q.dwell = 0; Q.over = null; this.ladybugDo(at); }
  },
  ladybugCanDraw() { const { S } = this.ladybug_; return !S.drew && S.stock.length > 0 && S.chain.length > 0 && !legal(S).length; },
  ladybugSay(i, note = 0) { const Q = this.ladybug_; Q.word = i; Q.note = note; Q.no = 0; },
  ladybugNo(t) { const Q = this.ladybug_; if (typeof t === 'number') { Q.all.get(t).no = 0; this.ladybugSay(4); } else this.ladybugSay(13); this.say('bonk', .5); },
  ladybugBack() { const Q = this.ladybug_; Q.phase = 'oyna'; Q.held = null; Q.ghost = []; this.say('tick', .8); },
  ladybugDo(i) {
    const Q = this.ladybug_, { S } = Q; Q.idle = 0; if (i === 'yaprak') { if (this.ladybugCanDraw()) this.ladybugTake(); else this.ladybugNo(i); return; }
    if (typeof i === 'string') { const t = Q.held; Q.held = null; Q.phase = 'oyna'; this.ladybugPlay(t, +i.slice(2)); return; } if (i === Q.held) { this.ladybugBack(); return; } const A = sides(S, i); if (!A.length) { this.ladybugNo(i); return; }
    // İki uç da aynı böcekse kısa kola konur, seçim sorulmaz.
    if (A.length > 1 && S.chain[0].l !== S.chain.at(-1).r) { Q.phase = 'uc'; Q.held = i; Q.pad = null; this.say('level', 1.2); this.ladybugLay(this.ladybugPlace()); return; } Q.held = null; Q.phase = 'oyna'; this.ladybugPlay(i, A.length > 1 ? +(S.chain.length - Q.first <= Q.first + 1) : A[0]);
  },
  ladybugTake() { const Q = this.ladybug_; draw(Q.S); Q.think = 0; Q.pad = null; this.say('whoosh', 1.1); },
  ladybugPass() { const Q = this.ladybug_; pass(Q.S); Q.think = 0; Q.pad = null; this.say('tick', .8); if (Q.S.won >= 0) this.ladybugEnd(Q.S.won); else this.ladybugSay(6); },
  ladybugPlay(t, side) {
    const Q = this.ladybug_, { S } = Q, w = S.turn, had = S.chain.length, five = play(S, t, side); if (had && !side) Q.first++; Object.assign(Q, { think: 0, idle: 0, pad: null, over: null, dwell: 0 }); this.ladybugLay(this.ladybugPlace()); const m = Q.all.get(t); this.say('pop', w ? .8 : 1.1); this.burst(m.hx, m.hy, SHELL[side ? S.chain.at(-1).r : S.chain[0].l], w ? 5 : 12, .7);
    if (!w) { this.gain(1 + five * 2, m.hx, m.hy - Q.view.u * .7); this.bestSeries = Math.max(this.bestSeries, ++this.series); } if (five) { this.ladybugSay(w ? 14 : 7, total(S.chain)); this.say('star', w ? .7 : 1.1); } if (S.won >= 0) { this.ladybugEnd(w); return; } if (!five && S.hands[w].length === 1) { this.ladybugSay(w ? 15 : 8); this.say('star', w ? .7 : 1.1); }
  },
  ladybugFoe() { const Q = this.ladybug_, { S } = Q, c = choose(S); Q.think = 0; if (c) this.ladybugPlay(c.t, c.side); else if (!S.drew && S.stock.length) this.ladybugTake(); else this.ladybugPass(); },
  ladybugEnd(w) { const Q = this.ladybug_, win = !w; Object.assign(Q, { phase: 'son', end: 0, no: 9, joy: win ? 9 : 0, sad: win ? 0 : 1.8, over: null, held: null, ghost: [] }); if (win) { Q.wins++; this.gain(ROUND, this.W / 2, this.H * .42); this.confetti(); this.say('level'); } else { this.series = 0; this.say('miss', .6); } },
  // Klavye: oklar taşlar, yaprak ve uçlar arasında gezer, boşluk seçer.
  ladybugKeys(Q) { const l = this.ladybugPad; if (!l?.length) return; this.ladybugPad = null; for (const a of l) { const A = this.ladybugSpots().map(s => s.i), n = A.length, j = A.indexOf(Q.pad), go = Math.max(0, A.findIndex(c => typeof c !== 'number' || sides(Q.S, c).length)); if (!n || Q.S.turn) return; if (Array.isArray(a)) { Q.idle = 0; Q.pad = A[j < 0 ? go : (j + (a[0] + a[1] > 0 ? 1 : n - 1)) % n]; this.say('tick', 1.1); } else if (j >= 0) this.ladybugDo(Q.pad); else Q.pad = A[go]; } },
  // Uyan taş yoksa yaprak hemen, varsa bekleyen çocuğa ilk uygun taş parlar.
  ladybugHint() { const Q = this.ladybug_, { S } = Q; if (Q.phase !== 'oyna' || S.turn) return null; const A = legal(S); return !A.length ? this.ladybugCanDraw() ? 'yaprak' : null : Q.idle > (this.mode?.id === 'kolay' ? 5 : 12) ? A[0] : null; },
  ladybugWord() {
    const Q = this.ladybug_, w = T.ladybugWords, { S, L } = Q; if (Q.phase === 'son') return w[S.stuck ? S.won ? 12 : 11 : S.won ? 10 : 9]; if (Q.phase === 'uc') return w[5]; if (Q.no < 1.9 && Q.word >= 0) return w[Q.word].replace('{n}', Q.note); if (S.turn) return w[3]; if (S.chain.length && !legal(S).length) return w[S.stock.length && !S.drew ? 2 : 6]; if (!S.chain.length) return w[17]; if (L.fives && S.chain.length) return w[16].replace('{n}', total(S.chain)); return w[this.touch ? 1 : 0];
  },

  // ---- çizim
  ladybugDraw(x) {
    const Q = this.ladybug_; if (!Q || this.over) return; const { W, H } = this, P = this.ladybugPlace(), { S } = Q, scene = this.view?.scene?.ladybug ? this.view.scene : null, t = this.clock, beat = .5 + .5 * Math.sin(t * 6), tip = Q.pad ?? this.ladybugHint(), end = Q.phase === 'son'; x.save(); x.lineCap = x.lineJoin = 'round';
    if (scene) { const now = performance.now(), art = scene.render({ Q, P, W, H, tip, t, dt: Math.min(.1, (now - (this.ladybugLast || now)) / 1000) }); this.ladybugLast = now; x.globalAlpha = P.cam ? .92 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.ladybugFlat(x, Q, P, tip);
    const ring = (X, Y, r, c, k = .12) => { for (const [q, w] of [[INK, k * 1.8], [c, k]]) { x.strokeStyle = q; x.lineWidth = r * w; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.stroke(); } };
    // Sıra oyuncudayken zincirin iki ucundaki böcek halkalanır.
    if (S.chain.length && !S.turn && Q.phase === 'oyna') for (const q of S.chain.length > 1 || !twin(S.chain[0].t) ? Q.tips : Q.tips.slice(1)) ring(q.x, q.y, q.r * (1 + .06 * beat), '#ffe14d', .09);
    P.seats.forEach((s, i) => { const w = i + 1, n = S.hands[w].length, X = s.x + s.k * .58, Y = s.y - s.k * .28, r = s.k * .20; if (S.turn === w && !end) ring(s.x, s.y + s.k * .02, s.k * (.62 + .03 * beat), coat(w), .07); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = n === 1 ? '#ff3b5c' : INK; x.fill(); x.strokeStyle = coat(w); x.lineWidth = r * .18; x.stroke(); x.font = `800 ${r * 1.3}px Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(n, X, Y + r * .06); });
    { const r = P.deck.u * .44, X = P.deck.x + P.deck.u * 1.15, Y = P.deck.y - P.deck.u * .75; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = '#1f6b2c'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .14; x.stroke(); x.font = `800 ${r * 1.2}px Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(S.stock.length, X, Y + r * .06); if (tip === 'yaprak') ring(P.deck.x, P.deck.y, P.deck.u * (1.35 + .08 * beat), '#ffe14d', .07); }
    for (const g of Q.ghost || []) { const on = Q.over === g.i || Q.pad === g.i; ring(g.x, g.y, g.u * (1.02 + .07 * beat), on ? '#5de8ff' : '#ffe14d', on ? .12 : .08); }
    if (P.cam && Q.over !== null && Q.dwell > .05 && Q.dwell < 1) { const s = this.ladybugSpots().find(s => s.i === Q.over); if (s) this.hogsArc(x, s, s.r * 1.1, Q.dwell, P.hu * 1.4); }
    boardText(x, this.ladybugWord(), P.text, end && Q.joy > 0 || Q.phase === 'uc' || Q.no < 1.9 && [7, 8].includes(Q.word) ? '#ffe14d' : Q.no < 1.9 && Q.word > 13 ? '#ffd0d6' : '#fff'); x.restore();
  },
  ladybugFlat(x, Q, P, tip) {
    const { W, H } = this; if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7cc86a'); g.addColorStop(1, '#2f7f45'); x.fillStyle = g; x.fillRect(0, 0, W, H); } P.seats.forEach((s, i) => drawPawn(x, s.x, s.y + s.k * .12, s.k * .42, [1, 2, 3][i], Q.S.won === i + 1));
    for (const g of Q.ghost || []) { x.save(); x.translate(g.x, g.y); x.rotate(g.a); x.fillStyle = '#ffe14d60'; x.beginPath(); x.roundRect(-g.u * .97, -g.u * .48, g.u * 1.94, g.u * .96, g.u * .16); x.fill(); x.restore(); }
    for (const m of [...Q.all.values()].filter(m => !(m.at === 'stock' && m.deep > 6)).sort((a, b) => a.z - b.z)) { x.save(); x.translate(m.x + (m.no < .4 ? Math.sin(m.no * 45) * m.u * .1 : 0), m.y); x.rotate(m.a); drawTile(x, m.t, m.u, !m.up || Q.phase === 'dagit' && Q.t < m.wait); const c = Q.held === m.t || Q.over === m.t && m.can || tip === m.t ? '#ffe14d' : m.can ? '#3ddc74' : null; if (c) { x.strokeStyle = c; x.lineWidth = m.u * .09; x.beginPath(); x.roundRect(-m.u, -m.u * .5, m.u * 2, m.u, m.u * .18); x.stroke(); } x.restore(); }
    if (P.bot) { const i = sprite(Q.joy > 0 ? 'robot-sevinc' : Q.sad > 0 ? 'robot-uzgun' : 'robot-merhaba'), k = P.bot.s; if (i?.width) x.drawImage(i, P.bot.x - k / 2, P.bot.y - k / 2, k, k); }
  },
});
export { legal, sides };
