// Bulut Destesi: aynı renk ya da aynı sayıdaki kartı oyna, elini ilk sen bitir. Rakipler minik robotlardır, takımlı sürümde karşıdaki robot arkadaşındır.
// Özel kartlar: rüzgâr sıradakini atlatır, yağmur iki kart çektirir, gökkuşağı renk seçtirir. Süre ve can yoktur.
// Kurallar cirrus-rules.js'te, üç boyutlu masa cirrus3d.js'tedir; sahne açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { TEAMS, drawPawn } from './clover.js';
import { pixel } from './shield.js';
import { BOW, DECKS, RAIN, WIND, ally, choose, code, deal, draw, favour, fits, hue, legal, pass, play, soak, value, wild } from './cirrus-rules.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .7, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const RATIO = 1.36, ROUND = 10, SKY = [['#ffd21f', '#f08a00', '#7a3d00'], ['#4aa8ff', '#1450c8', '#0b2a78'], ['#4fd06a', '#0f7f3c', '#07401f'], ['#ff86c0', '#d01f78', '#6d0a3d']], MATE = '#20cdb8';
GAMES.push({ id: 'cirrus', icon: 'bulut-kart', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba', 'robot-uzgun'], glass: true, load: root => import('./cirrus3d.js').then(m => m.open(root)), modes: Object.keys(DECKS).map(id => ({ id, stars: DECKS[id].stars })) });
SPRITES.push('bulut-kart');

// ---- kart resimleri: her rengin kendi işareti vardır, renk seçemeyen de ayırır.
export function sign(x, h, X, Y, r) {
  x.save(); x.translate(X, Y); x.lineCap = x.lineJoin = 'round'; x.fillStyle = '#fff'; x.strokeStyle = SKY[h][2]; x.lineWidth = r * .2; const go = f => { x.beginPath(); f(); x.closePath(); x.stroke(); x.fill(); };
  if (h === 0) go(() => { for (let i = 0; i < 20; i++) { const a = i / 20 * TAU - TAU / 4, q = i % 2 ? .62 : 1; x.lineTo(Math.cos(a) * r * q, Math.sin(a) * r * q); } });
  else if (h === 1) go(() => { x.moveTo(0, -r); x.bezierCurveTo(r * .3, -r * .4, r * .78, 0, r * .78, r * .34); x.bezierCurveTo(r * .78, r * 1.2, -r * .78, r * 1.2, -r * .78, r * .34); x.bezierCurveTo(-r * .78, 0, -r * .3, -r * .4, 0, -r); });
  else if (h === 2) { go(() => { x.moveTo(-r * .85, r * .8); x.bezierCurveTo(-r * 1.1, -r * .5, -r * .1, -r * 1.05, r * .95, -r * .9); x.bezierCurveTo(r * 1.1, r * .2, r * .4, r * 1.05, -r * .85, r * .8); }); x.lineWidth = r * .14; x.beginPath(); x.moveTo(-r * .8, r * .75); x.lineTo(r * .5, -r * .5); x.stroke(); }
  else { go(() => { for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, q = r * (.72 + .28 * Math.cos(a * 5)); x.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } }); x.beginPath(); x.arc(0, 0, r * .24, 0, TAU); x.fillStyle = SKY[3][2]; x.fill(); }
  x.restore();
}
const puff = (x, X, Y, r) => { x.beginPath(); for (const [a, b, c] of [[-.62, .14, .42], [-.22, -.22, .52], [.32, -.12, .48], [.70, .18, .36]]) { x.moveTo(X + (a + c) * r, Y + b * r); x.arc(X + a * r, Y + b * r, c * r, 0, TAU); } x.roundRect(X - r * .95, Y + .1 * r, r * 1.9, r * .46, r * .23); x.fill(); };
const bow = (x, X, Y, r) => { SKY.forEach((c, i) => { x.beginPath(); x.arc(X, Y, r * (1 - i * .19), Math.PI, 0); x.strokeStyle = c[0]; x.lineWidth = r * .2; x.lineCap = 'butt'; x.stroke(); }); };
const gust = (x, X, Y, r, c) => { x.strokeStyle = c; x.lineWidth = r * .2; x.lineCap = 'round'; for (const [y, a, q] of [[-.34, .28, .26], [.02, .62, .30], [.40, .10, .22]]) { x.beginPath(); x.moveTo(X - r * .95, Y + y * r); x.lineTo(X + a * r, Y + y * r); const s = y > .3 ? 1 : -1; x.arc(X + a * r, Y + (y + s * q) * r, q * r, s < 0 ? TAU / 4 : -TAU / 4, s < 0 ? -TAU * .42 : TAU * .42, s < 0); x.stroke(); } };
// Kart yüzü: sol üst köşesi (0, 0), eni w. Sol üstteki işaret, kartlar üst üste binince de görünür.
export function skyFace(x, c, w) {
  const h = w * RATIO, k = hue(c), v = value(c), C = k < 0 ? ['#6a55d8', '#251a6e', '#120b3d'] : SKY[k], g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); x.save(); x.beginPath(); x.roundRect(0, 0, w, h, w * .1); x.clip(); x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (k < 0) for (let i = 0; i < 26; i++) { x.fillStyle = '#ffffffb0'; x.beginPath(); x.arc((i * 37 % 100) / 100 * w, (i * 61 % 100) / 100 * h, w * (.006 + i % 3 * .004), 0, TAU); x.fill(); } else { x.fillStyle = '#ffffff30'; puff(x, w * .86, h * .15, w * .26); puff(x, w * .12, h * .93, w * .3); }
  const font = z => { x.font = `800 ${z}px Rubik, "Arial Rounded MT Bold", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; }, Y = h * .58, s = v === RAIN ? '+2' : String(v);
  if (k < 0) { bow(x, w * .5, h * .60, w * .38); x.fillStyle = '#fff'; puff(x, w * .19, h * .64, w * .15); puff(x, w * .81, h * .64, w * .15); bow(x, w * .19, h * .15, w * .12); }
  else {
    x.fillStyle = '#ffffff'; puff(x, w * .5, Y, w * .44); if (v === WIND) gust(x, w * .5, Y, w * .27, C[2]); else { font(w * (v === RAIN ? .40 : .60)); x.fillStyle = C[2]; x.fillText(s, w * .5, Y + w * .02); if (v === RAIN) for (const d of [-.24, 0, .24]) { x.fillStyle = '#dff4ff'; x.beginPath(); x.ellipse(w * (.5 + d), h * (.85 + (d ? 0 : .03)), w * .035, w * .07, .2, 0, TAU); x.fill(); } }
    if (v === WIND) gust(x, w * .18, h * .14, w * .11, '#fff'); else { font(w * (v === RAIN ? .20 : .27)); x.strokeStyle = C[2]; x.lineWidth = w * .06; x.strokeText(s, w * .19, h * .135); x.fillStyle = '#fff'; x.fillText(s, w * .19, h * .135); } sign(x, k, w * .17, h * .335, w * .095); sign(x, k, w * .84, h * .90, w * .085);
  }
  x.strokeStyle = '#ffffff'; x.lineWidth = w * .06; x.beginPath(); x.roundRect(w * .012, w * .012, w * .976, h - w * .024, w * .1); x.stroke(); x.restore();
}
export function skyBack(x, w) {
  const h = w * RATIO, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b3f9e'); g.addColorStop(1, '#6fb6f2'); x.save(); x.beginPath(); x.roundRect(0, 0, w, h, w * .1); x.clip(); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff38'; for (const [a, b, r] of [[.2, .16, .2], [.82, .3, .24], [.16, .84, .26], [.86, .86, .2]]) puff(x, a * w, b * h, r * w); x.fillStyle = '#fff'; puff(x, w * .5, h * .5, w * .34); x.fillStyle = '#1b1440'; x.beginPath(); x.roundRect(w * .33, h * .46, w * .34, w * .19, w * .09); x.fill(); x.fillStyle = '#4ff0ea'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(w * (.5 + s * .085), h * .53, w * .032, w * .05, 0, 0, TAU); x.fill(); } x.strokeStyle = '#fff'; x.lineWidth = w * .06; x.beginPath(); x.roundRect(w * .012, w * .012, w * .976, h - w * .024, w * .1); x.stroke(); x.restore();
}
export const coat = (L, w) => w === 0 ? TEAMS[0][0] : L.team && w === 2 ? MATE : TEAMS[L.team ? w === 1 ? 2 : 3 : w][0];

Object.assign(Game.prototype, {
  cirrusDeal(rnd = this.cirrus_?.rnd || Math.random) {
    const old = this.cirrus_, L = DECKS[this.mode?.id] || DECKS.kolay, stage = (old?.stage ?? -1) + 1, S = deal(L, rnd, L.men === 2 ? stage % 2 : stage % L.men), all = new Map(), P = this.cirrusPlace(L); for (const c of [...S.deck, ...S.pile, ...S.hands.flat()]) all.set(c, { c, x: P.deck.x, y: P.deck.y, k: 1, a: 0, no: 9, seed: rnd() - .5 });
    this.cirrus_ = { rnd, L, S, all, stage, phase: 'dagit', t: 0, think: 0, idle: 0, word: -1, no: 9, over: null, dwell: 0, press: false, pad: null, joy: 0, sad: 0, taken: null, wins: old?.wins || 0, end: 0, deal: .5 + L.men * L.hand * .07 }; let i = 0; for (let k = 0; k < Math.max(L.hand, L.foe); k++) for (const H of S.hands) if (H[k] !== undefined) all.get(H[k]).wait = .2 + i++ * .07; all.get(S.pile[0]).wait = .3 + i * .07; this.cirrusLay(P);   // sahne bu karede çizilir, yeni kartlar yerini şimdiden bilsin
  },
  cirrusPlace(L = this.cirrus_?.L || DECKS.kolay) {
    const { U, W, H } = this, cam = !this.touch, px = pixel(W, H), high = H > W, n = L.men - 1; let w, hand, pile, deck, seats, text, bot, k, pick;
    if (high) {
      const top = Math.max(H * .195, 160 * px), end = H - (cam ? Math.max(H * .12, 100 * px) : Math.max(H * .105, 88 * px)); w = Math.min(W * .21, H * .112); const h = w * RATIO; k = Math.min(W * (n > 2 ? .165 : .20), H * .10); seats = Array.from({ length: n }, (_, i) => ({ x: W * (n === 1 ? .5 : n === 2 ? .29 + i * .42 : .18 + i * .32), y: top + k * .72, k }));
      hand = { x: W / 2, y: end - h / 2, w: W * .95, rows: 2 }; const a = top + k * 2.0, b = end - h * 1.78, y = (a + b) / 2; pile = { x: W * .52, y }; deck = { x: W * .24, y }; bot = { x: W * .84, y, s: W * .20 }; text = { x: W / 2, y: Math.max(H * .165, 138 * px), z: U * .046, w: W * .94, lines: 1 }; pick = [0, 1, 2, 3].map(i => ({ x: W * (.14 + i * .24), y, r: W * .105 }));
    } else {
      const side = Math.max(W * .20, 155 * px), end = H - (cam ? 76 * px : 12 * px), right = W - (cam ? 16 : 92) * px, span = W - 312 * px - side; w = H * .26 / RATIO; const h = w * RATIO; k = Math.min(H * .15, span / n * .42); seats = Array.from({ length: n }, (_, i) => ({ x: side + span * (i + .5) / n, y: 8 * px + k * .66, k }));
      hand = { x: (side + right) / 2, y: end - h / 2, w: right - side, rows: 1 }; const a = 8 * px + k * 1.62, b = end - h * 1.13, y = Math.max((a + b) / 2, h * .52 + 6 * px), cx = side + (W - side) * .47; pile = { x: cx, y }; deck = { x: cx - w * 1.7, y }; const tall = !cam && H / px > 500; text = { x: side / 2, y: H * (tall ? .36 : .44), z: H * (tall ? .036 : .052), w: side * .9, lines: 6 }; bot = tall ? { x: side * .5, y: H * .74, s: H * .22 } : null; pick = [0, 1, 2, 3].map(i => ({ x: cx + (i - 1.5) * h * .86, y, r: h * .36 }));
    }
    return { L, cam, high, px, w, h: w * RATIO, hand, pile, deck, seats, text, bot, pick, k };
  },
  // Kartların gideceği yerler. Eldeki kartlar renge göre dizilir; oynanabilenler öne çıkar.
  cirrusLay(P) {
    const Q = this.cirrus_, { S, all } = Q, put = (c, o) => Object.assign(all.get(c), { a: 0, k: 1, up: true, can: false, ...o }); S.deck.forEach((c, i) => put(c, { hx: P.deck.x, hy: P.deck.y - Math.min(i, 24) * P.h * .003, z: i, up: false, at: 'deck', deep: S.deck.length - i })); S.pile.forEach((c, i) => put(c, { hx: P.pile.x + all.get(c).seed * P.w * .16, hy: P.pile.y + all.get(c).seed * P.h * .07, z: i, a: all.get(c).seed * .35, at: 'pile', deep: S.pile.length - i }));
    S.hands.forEach((H, w) => {
      const n = H.length; if (w) { const s = P.seats[w - 1], q = .50 * s.k * 1.05 / P.w, step = Math.min(s.k * .24, s.k * 1.5 / Math.max(1, n - 1)); H.forEach((c, i) => { const d = i - (n - 1) / 2; put(c, { hx: s.x + d * step, hy: s.y + s.k * .72 + Math.abs(d) * d * d * s.k * .004, z: i, a: -d * .5 / Math.max(3, n), k: q, up: false, at: w }); }); return; }
      const L = [...H].sort((a, b) => hue(a) - hue(b) || code(a) - code(b) || a - b), room = P.hand.w, min = 46 * P.px, one = 1 + Math.max(1, Math.floor((room - P.w) / Math.max(min, P.w * .52))), rows = P.hand.rows > 1 && n > one ? 2 : 1, half = rows > 1 ? Math.ceil(n / 2) : n, mine = S.turn === 0 && Q.phase === 'oyna';
      L.forEach((c, i) => { const r = rows > 1 && i < half ? 1 : 0, m = r || rows === 1 ? half : n - half, j = r || rows === 1 ? i : i - half, step = Math.min(P.w * 1.05, (room - P.w) / Math.max(1, m - 1)), can = mine && fits(S, c); put(c, { hx: P.hand.x + (j - (m - 1) / 2) * step, hy: P.hand.y - r * P.h * .60 - (can ? P.h * (P.high ? .15 : .10) : 0), z: i, at: 0, can, step, last: j === m - 1, row: r }); });
    });
  },
  cirrusHand() { return this.cirrus_.S.hands[0].map(c => this.cirrus_.all.get(c)).sort((a, b) => a.z - b.z); },
  // Noktanın altındaki şey: eldeki en üst kart, deste ya da renk.
  cirrusAt(p, P) {
    const Q = this.cirrus_; if (Q.phase === 'renk') { const i = P.pick.findIndex(q => Math.hypot(q.x - p.x, q.y - p.y) < q.r * 1.12); return i < 0 ? null : 'renk' + i; } if (Q.phase !== 'oyna' || Q.S.turn) return null;
    let on = null; for (const m of this.cirrusHand()) if (Math.abs(p.x - m.hx) < P.w * .52 && Math.abs(p.y - m.hy) < P.h * .53) on = m.c; if (on !== null) return on; return Math.abs(p.x - P.deck.x) < P.w * .66 && Math.abs(p.y - P.deck.y) < P.h * .6 ? 'deste' : null;
  },
  cirrusSpots() { const Q = this.cirrus_; if (!Q || Q.phase !== 'oyna' && Q.phase !== 'renk') return []; const P = this.cirrusPlace(); if (Q.phase === 'renk') return P.pick.map((p, i) => ({ ...p, i: 'renk' + i })); if (Q.S.turn) return []; return [...this.cirrusHand().map(m => ({ x: m.hx + (m.last ? 0 : Math.min(0, (m.step - P.w) / 2)), y: m.hy - (m.row ? P.h * .2 : 0), i: m.c })), { ...P.deck, i: 'deste' }]; },

  cirrus(dt, hands) {
    this.stars = this.mode?.stars; if (!this.cirrus_) this.cirrusDeal(); const Q = this.cirrus_, { S, L } = Q, P = this.cirrusPlace(); Q.t += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt); this.cirrusLay(P);
    const f = 1 - Math.exp(-dt * 10); for (const m of Q.all.values()) { m.no += dt; if (Q.phase === 'dagit' && m.wait && Q.t < m.wait) continue; m.x += (m.hx - m.x) * f; m.y += (m.hy - m.y) * f; }
    if (Q.phase === 'dagit') { const n = [...Q.all.values()].filter(m => m.wait && Q.t > m.wait).length; if (n !== Q.heard) { Q.heard = n; if (n % 2) this.say('tick', 1.2); } if (Q.t > Q.deal) { Q.phase = 'oyna'; Q.think = 0; } return; }
    if (Q.phase === 'son') { Q.end += dt; if (Q.end > 3.4 && !this.over && !(this.ending > 0)) { if (Q.stage >= L.rounds - 1) this.finish(); else this.cirrusDeal(); } return; } if (this.ending > 0 || this.over) return;
    if (Q.phase === 'oyna' && S.owed && !legal(S).length) { Q.think += dt; if (Q.think > .9) this.cirrusSoak(); return; }
    if (Q.phase === 'oyna' && S.turn) { Q.over = null; Q.think += dt; if (Q.think > L.pace) this.cirrusFoe(); return; }
    // Çekilen kart uymadıysa sıra kendiliğinden geçer.
    if (Q.phase === 'oyna' && S.drew !== null && !legal(S).length) { Q.think += dt; if (Q.think > .9) this.cirrusPass(); return; }
    Q.idle += dt; this.cirrusKeys(Q, P); if (Q.phase !== 'renk' && (Q.phase !== 'oyna' || S.turn)) return; const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.cirrusAt(tip, P) : null;
    if (this.touch) { Q.over = at; if (!tip) Q.press = false; else if (!Q.press) { Q.press = true; Q.pad = null; if (at !== null) this.cirrusDo(at); } return; }
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; } if (at === null || typeof at === 'number' && !fits(S, at)) { if (at !== null && (Q.dwell += dt) > .5 && Q.dwell < 9) { Q.dwell = 9; this.cirrusNo(at); } return; } Q.dwell += dt / HOLD; if (Q.dwell >= 1) { Q.dwell = 0; Q.over = null; this.cirrusDo(at); }
  },
  cirrusSay(i) { const Q = this.cirrus_; Q.word = i; Q.no = 0; },
  cirrusNo(c) { const Q = this.cirrus_; Q.all.get(c).no = 0; this.cirrusSay(Q.S.owed ? 9 : 5); this.say('bonk', .5); },
  cirrusDo(i) {
    const Q = this.cirrus_, { S } = Q; Q.idle = 0; if (typeof i === 'string' && i.startsWith('renk')) { const c = Q.taken; Q.taken = null; Q.phase = 'oyna'; this.cirrusPlay(c, +i.slice(4)); return; }
    if (i === 'deste') { if (S.owed) this.cirrusSoak(); else if (S.drew !== null) this.cirrusPass(); else this.cirrusTake(); return; } if (!fits(S, i)) { this.cirrusNo(i); return; } if (wild(i)) { Q.phase = 'renk'; Q.taken = i; Q.pad = null; this.say('level', 1.2); return; } this.cirrusPlay(i);
  },
  cirrusTake() { const Q = this.cirrus_, { S } = Q, c = draw(S); this.say('whoosh', 1.1); Q.think = 0; if (c === null) { this.cirrusPass(); return; } S.drew = c; },
  cirrusPass() { const Q = this.cirrus_; pass(Q.S); Q.think = 0; Q.pad = null; this.say('tick', .8); },
  cirrusSoak() { const Q = this.cirrus_, w = Q.S.turn; soak(Q.S); Q.think = 0; Q.pad = null; this.cirrusSay(7); this.say('whoosh', .7); if (ally(Q.L, 0, w)) Q.sad = .8; else Q.joy = .8; },
  cirrusPlay(c, h) {
    const Q = this.cirrus_, { S, L } = Q, w = S.turn, P = this.cirrusPlace(), gone = play(S, c, h); Q.think = 0; Q.idle = 0; Q.pad = null; Q.over = null; Q.dwell = 0; if (!w) { this.gain(1, P.pile.x, P.pile.y - P.h * .4); this.bestSeries = Math.max(this.bestSeries, ++this.series); } this.say('pop', w ? .85 : 1.1);
    this.burst(P.pile.x, P.pile.y, SKY[S.hue][0], w ? 5 : 11, .7); if (gone >= 0) { this.cirrusSay(6); this.say('whoosh', 1.4); } if (S.won >= 0) { this.cirrusEnd(w); return; } if (S.hands[w].length === 1) { this.cirrusSay(w ? 10 : 14); this.say('star', w ? .7 : 1.1); }
  },
  cirrusFoe() { const Q = this.cirrus_, { S } = Q; Q.think = 0; if (S.owed && !legal(S).length) { this.cirrusSoak(); return; } const c = choose(S); if (c !== null) { this.cirrusPlay(c, favour({ hands: S.hands.map(H => H.filter(q => q !== c)) }, S.turn)); return; } if (S.drew !== null) { this.cirrusPass(); return; } this.cirrusTake(); },
  cirrusEnd(w) {
    const Q = this.cirrus_, win = ally(Q.L, 0, w); Object.assign(Q, { phase: 'son', end: 0, no: 9, joy: win ? 9 : 0, sad: win ? 0 : 1.6, over: null }); if (win) { Q.wins++; this.gain(ROUND, this.W / 2, this.H * .42); this.confetti(); this.say('level'); } else { this.series = 0; this.say('miss', .6); }
  },
  // Klavye: oklar kartlar ve deste arasında gezer, boşluk oynar.
  cirrusKeys(Q) { const l = this.cirrusPad; if (!l?.length) return; this.cirrusPad = null; for (const a of l) { const A = this.cirrusSpots().map(s => s.i), n = A.length, j = A.indexOf(Q.pad); if (!n) return; if (Array.isArray(a)) { Q.idle = 0; Q.pad = A[j < 0 ? Math.max(0, A.findIndex(c => typeof c === 'number' && fits(Q.S, c))) : (j + (a[0] + a[1] > 0 ? 1 : n - 1)) % n]; this.say('tick', 1.1); } else if (j >= 0) this.cirrusDo(Q.pad); else Q.pad = A[Math.max(0, A.findIndex(c => typeof c === 'number' && fits(Q.S, c)))]; } },
  // Oynanacak kart yoksa deste, varsa kolayda ilk uygun kart parlar.
  cirrusHint() { const Q = this.cirrus_, { S } = Q; if (Q.phase !== 'oyna' || S.turn) return null; const A = legal(S); return !A.length ? S.drew === null ? 'deste' : null : Q.idle > (this.mode?.id === 'kolay' ? 5 : 12) ? A[0] : null; },
  cirrusWord() {
    const Q = this.cirrus_, w = T.cirrusWords, { S, L } = Q; if (Q.phase === 'son') return w[!ally(L, 0, S.won) ? 13 : L.team ? 12 : 11]; if (Q.phase === 'renk') return w[8]; if (Q.no < 1.9 && Q.word >= 0) return w[Q.word]; if (Q.phase === 'dagit') return w[1]; if (S.turn) return w[4]; if (S.owed && legal(S).length) return w[9]; if (!legal(S).length) return w[2]; if (S.drew !== null) return w[3]; return w[this.touch ? 1 : 0];
  },

  // ---- çizim
  cirrusDraw(x) {
    const Q = this.cirrus_; if (!Q || this.over) return; const { W, H } = this, P = this.cirrusPlace(), { S, L } = Q, scene = this.view?.scene?.cirrus ? this.view.scene : null, t = this.clock, beat = .5 + .5 * Math.sin(t * 6), tip = Q.pad ?? this.cirrusHint(), end = Q.phase === 'son'; x.save(); x.lineCap = x.lineJoin = 'round';
    if (scene) { const now = performance.now(), art = scene.render({ Q, P, W, H, tip, t, dt: Math.min(.1, (now - (this.cirrusLast || now)) / 1000) }); this.cirrusLast = now; x.globalAlpha = P.cam ? .92 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.cirrusFlat(x, Q, P, tip);
    // Oynanan renk: açık kartın yanında büyük işaret.
    const ring = (X, Y, r, c, k = .12) => { for (const [q, w] of [[INK, k * 1.8], [c, k]]) { x.strokeStyle = q; x.lineWidth = r * w; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.stroke(); } }, badge = (X, Y, r, h) => { const g = x.createRadialGradient(X - r * .3, Y - r * .4, r * .1, X, Y, r); g.addColorStop(0, SKY[h][0]); g.addColorStop(1, SKY[h][1]); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = g; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .12; x.stroke(); sign(x, h, X, Y, r * .52); };
    if (Q.phase !== 'dagit' && Q.phase !== 'renk') badge(P.pile.x + P.w * .80, P.pile.y - P.h * .30, P.w * .21, S.hue);
    // Sıradaki robotun çevresi yanar, elindeki kart sayısı yazar.
    P.seats.forEach((s, i) => { const w = i + 1, n = S.hands[w].length, X = s.x + s.k * .58, Y = s.y - s.k * .28, r = s.k * .20; if (S.turn === w && !end) ring(s.x, s.y + s.k * .05, s.k * (.62 + .03 * beat), coat(L, w), .07); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = n === 1 ? '#ff3b5c' : INK; x.fill(); x.strokeStyle = coat(L, w); x.lineWidth = r * .18; x.stroke(); x.font = `800 ${r * 1.3}px Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(n, X, Y + r * .06); if (L.team && w === 2) { const u = s.x - s.k * .58, v = Y, q = r * .95; x.beginPath(); x.moveTo(u, v + q * .8); x.bezierCurveTo(u - q * 1.7, v - q * .3, u - q * .7, v - q * 1.2, u, v - q * .4); x.bezierCurveTo(u + q * .7, v - q * 1.2, u + q * 1.7, v - q * .3, u, v + q * .8); x.fillStyle = '#ff4f86'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = q * .16; x.stroke(); } });
    if (S.owed) { const X = P.pile.x - P.w * .55, Y = P.pile.y - P.h * .42, r = P.w * .26; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = '#1450c8'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .12; x.stroke(); x.font = `800 ${r}px Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('+' + S.owed, X, Y); }
    if (Q.phase === 'renk') { x.fillStyle = '#12093acc'; x.beginPath(); const a = P.pick[0], b = P.pick[3]; x.roundRect(a.x - a.r * 1.35, a.y - a.r * 1.35, b.x - a.x + a.r * 2.7, a.r * 2.7, a.r * .7); x.fill(); P.pick.forEach((p, i) => { const on = Q.over === 'renk' + i || Q.pad === 'renk' + i; badge(p.x, p.y, p.r * (on ? 1.12 : 1 + .03 * Math.sin(t * 5 + i)), i); if (Q.pad === 'renk' + i) ring(p.x, p.y, p.r * 1.2, '#5de8ff', .08); }); }
    if (P.cam && Q.over !== null && Q.dwell > .05 && Q.dwell < 1) { const s = this.cirrusSpots().find(s => s.i === Q.over); if (s) this.hogsArc(x, s, s.r ? s.r * 1.2 : P.w * .42, Q.dwell, P.w * .8); }
    boardText(x, this.cirrusWord(), P.text, end && Q.joy > 0 || Q.phase === 'renk' || Q.no < 1.9 && [6, 14].includes(Q.word) ? '#ffe14d' : Q.no < 1.9 && Q.word === 10 ? '#ffd0d6' : '#fff'); x.restore();
  },
  cirrusFlat(x, Q, P, tip) {
    const { W, H } = this, { w, h } = P; if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5fb4ee'); g.addColorStop(1, '#2d5fb5'); x.fillStyle = g; x.fillRect(0, 0, W, H); } P.seats.forEach((s, i) => drawPawn(x, s.x, s.y + s.k * .12, s.k * .42, [1, 2, 3][i], Q.S.won === i + 1));
    const order = m => m.at === 'deck' ? 0 : m.at === 'pile' ? 1 : 2; for (const m of [...Q.all.values()].filter(m => !(m.deep > 6)).sort((a, b) => order(a) - order(b) || a.z - b.z)) { const z = w * m.k; x.save(); x.translate(m.x + (m.no < .4 ? Math.sin(m.no * 45) * w * .06 : 0), m.y); x.rotate(m.a); x.translate(-z / 2, -z * RATIO / 2); if (m.up && Q.phase !== 'dagit' || m.at === 'pile') skyFace(x, m.c, z); else skyBack(x, z); const c = m.can ? tip === m.c || Q.over === m.c ? '#ffe14d' : '#3ddc74' : null; if (c) { x.strokeStyle = c; x.lineWidth = z * .07; x.beginPath(); x.roundRect(0, 0, z, z * RATIO, z * .1); x.stroke(); } x.restore(); }
    if (tip === 'deste') { x.strokeStyle = '#ffe14d'; x.lineWidth = w * .08; x.beginPath(); x.roundRect(P.deck.x - w / 2, P.deck.y - h / 2, w, h, w * .1); x.stroke(); } if (P.bot) { const i = sprite(Q.joy > 0 ? 'robot-sevinc' : Q.sad > 0 ? 'robot-uzgun' : 'robot-merhaba'), k = P.bot.s; if (i?.width) x.drawImage(i, P.bot.x - k / 2, P.bot.y - k / 2, k, k); }
  },
});
export { BOW, legal };
