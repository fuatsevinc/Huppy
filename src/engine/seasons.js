// Mevsim Merdiveni: kartlar büyükten küçüğe dizilir, her mevsim kendi yuvasında 1'den başlayarak toplanır.
// Dağıtımların çözümü önceden aranır (season-rules.js). Geri alma ve ipucu serbesttir, süre yoktur; çıkmaza girilince geri düğmesi yanıp söner.
// Üç boyutlu masa seasons3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './carry.js';
import { grip } from './carry.js';
import './pour.js';   // düğme resimleri
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { pixel } from './shield.js';
import { SETS, copy, deal, legal, play, rank, run, solve, solved, suit, tidy, warm } from './season-rules.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .9, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const RATIO = 1.36, HOME = 10, FLIP = 5, DONE = 50, HELPED = 25, SLIDE = .34, SHUT = .15;
GAMES.push({ id: 'seasons', icon: 'mevsim', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba'], front: true, load: root => import('./seasons3d.js').then(m => m.open(root)), modes: Object.keys(SETS).map(id => ({ id, stars: SETS[id].stars })) });
SPRITES.push('mevsim');

// ---- kart resimleri. Bahar ve kış koyu, yaz ve sonbahar açık renklidir; sıralama renk seçemeyenlere de görünür.
export const LOOK = [
  { bg: ['#2f9e6e', '#12614a'], num: '#ffffff', edge: '#0b4636' }, { bg: ['#fff3cf', '#ffd98a'], num: '#a34700', edge: '#d99527' },
  { bg: ['#ffeadb', '#ffbf9a'], num: '#a5210f', edge: '#d9713f' }, { bg: ['#3f7fdb', '#1d3f94'], num: '#ffffff', edge: '#142a68' },
];
export function season(x, s, X, Y, r) {
  x.save(); x.translate(X, Y); x.lineCap = x.lineJoin = 'round';
  if (s === 0) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - TAU / 4; x.fillStyle = '#ff9fcb'; x.beginPath(); x.ellipse(Math.cos(a) * r * .52, Math.sin(a) * r * .52, r * .46, r * .36, a, 0, TAU); x.fill(); x.fillStyle = '#ffd3e8'; x.beginPath(); x.ellipse(Math.cos(a) * r * .62, Math.sin(a) * r * .62, r * .24, r * .17, a, 0, TAU); x.fill(); } x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(0, 0, r * .27, 0, TAU); x.fill(); }
  else if (s === 1) { x.fillStyle = '#ff9d1c'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; x.beginPath(); x.moveTo(Math.cos(a) * r, Math.sin(a) * r); x.lineTo(Math.cos(a + .27) * r * .62, Math.sin(a + .27) * r * .62); x.lineTo(Math.cos(a - .27) * r * .62, Math.sin(a - .27) * r * .62); x.fill(); } x.fillStyle = '#ffc21a'; x.beginPath(); x.arc(0, 0, r * .56, 0, TAU); x.fill(); x.fillStyle = '#ffe58a'; x.beginPath(); x.arc(-r * .15, -r * .16, r * .24, 0, TAU); x.fill(); }
  else if (s === 2) { x.rotate(.5); x.strokeStyle = '#8a3412'; x.lineWidth = r * .12; x.beginPath(); x.moveTo(0, r); x.lineTo(0, r * .3); x.stroke(); x.fillStyle = '#e8481c'; x.beginPath(); for (const [u, v] of [[0, -1], [.24, -.5], [.72, -.62], [.62, -.16], [1, .08], [.5, .34], [.42, .66], [0, .5], [-.42, .66], [-.5, .34], [-1, .08], [-.62, -.16], [-.72, -.62], [-.24, -.5]]) x.lineTo(u * r * .94, v * r * .94); x.closePath(); x.fill(); x.strokeStyle = '#ffb36b'; x.lineWidth = r * .08; x.beginPath(); for (const [u, v] of [[0, -.62], [.5, -.3], [-.5, -.3], [.55, .1], [-.55, .1]]) { x.moveTo(0, r * .42); x.lineTo(u * r, v * r); } x.stroke(); }
  else { x.strokeStyle = '#e9f7ff'; x.lineWidth = r * .15; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r * .94); x.moveTo(-r * .26, -r * .82); x.lineTo(0, -r * .56); x.lineTo(r * .26, -r * .82); x.stroke(); x.rotate(TAU / 6); } x.fillStyle = '#9fdcff'; x.beginPath(); x.arc(0, 0, r * .2, 0, TAU); x.fill(); }
  x.restore();
}
// Kart yüzü: sol üst köşesi (0, 0), eni w. Üstteki şeritte sayı ve mevsim vardır, kartlar üst üste binince de okunur.
export function cardFace(x, c, w, top = 13) {
  const h = w * RATIO, L = LOOK[suit(c)], r = w * .1, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, L.bg[0]); g.addColorStop(1, L.bg[1]); x.save(); x.beginPath(); x.roundRect(0, 0, w, h, r); x.clip(); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = L.edge; x.lineWidth = w * .05; x.beginPath(); x.roundRect(w * .012, w * .012, w * .976, h - w * .024, r); x.stroke();
  x.fillStyle = L.num; x.font = `800 ${w * .43}px Rubik, "Arial Rounded MT Bold", sans-serif`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(String(rank(c)), w * .09, w * .27, w * .5); season(x, suit(c), w * .77, w * .25, w * .16); x.globalAlpha = .28; x.fillStyle = warm(c) ? '#ffffff' : '#0a1c3c'; x.beginPath(); x.arc(w * .5, h * .67, w * .36, 0, TAU); x.fill(); x.globalAlpha = 1; season(x, suit(c), w * .5, h * .67, w * .28);
  const bot = rank(c) === top && sprite('robot-sevinc'); if (bot) x.drawImage(bot, w * .24, h * .67 - w * .24, w * .52, w * .52); x.restore();
}
export function cardBack(x, w) {
  const h = w * RATIO, g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#7b5cf0'); g.addColorStop(1, '#4526a8'); x.save(); x.beginPath(); x.roundRect(0, 0, w, h, w * .1); x.clip(); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff16'; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) { x.save(); x.translate((j + .5) * w / 7, (i + .5) * h / 9); x.rotate(TAU / 8); x.fillRect(-w * .055, -w * .055, w * .11, w * .11); x.restore(); }
  x.strokeStyle = '#ffffff'; x.lineWidth = w * .05; x.beginPath(); x.roundRect(w * .07, w * .07, w * .86, h - w * .14, w * .07); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(w * .24, h * .5 - w * .2, w * .52, w * .42, w * .16); x.fill(); x.fillStyle = '#1b1440'; x.beginPath(); x.roundRect(w * .30, h * .5 - w * .13, w * .40, w * .28, w * .11); x.fill(); x.fillStyle = '#4ff0ea'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(w * (.5 + s * .1), h * .5, w * .04, w * .06, 0, 0, TAU); x.fill(); } x.restore();
}

Object.assign(Game.prototype, {
  seasonsPlace() {
    const { U, W, H } = this, L = SETS[this.mode?.id] || SETS.klasik, cam = !this.touch, wide = W > H * .9, tall = H > W * 1.4, n = L.cols, at = {};
    if (wide) {
      const px = pixel(W, H), end = H * (cam ? .86 : .965), w = Math.min(W * .56 / n * .93, H * .19), step = w / .93, x0 = W * .49 - step * (n - 1) / 2, small = !cam && x0 + step * (n - .5) > W - px * 285, top = Math.max(H * .155, cam ? 0 : px * (small ? 96 : 66)), h = w * RATIO, hx = W * .885, hy = Math.max(H * .30, top) + h * .53;
      at.cols = Array.from({ length: n }, (_, i) => ({ x: x0 + i * step, y: top + h / 2 })); at.home = [0, 1, 2, 3].map(i => ({ x: hx + (i % 2 ? .53 : -.53) * w, y: hy + (i >> 1) * h * 1.06 })); const l = Math.min(W * .108, x0 - w * 1.6); at.deck = { x: l - w * .54, y: H * (small ? .40 : .36) + h * .1 }; at.open = { x: l + w * .54, y: at.deck.y };
      const r = H * .062; return { L, cam, wide, w, h, end, ...at, keys: [{ k: 'ipucu', x: l - r * 1.25, y: H * .885, r }, { k: 'geri', x: l + r * 1.25, y: H * .885, r }], text: small ? { x: W * .39, y: H * .12, z: H * .058, w: W * .42, lines: 2 } : { x: W * .47, y: H * .075, z: H * .044, w: W * .36, lines: 1 }, slide: SLIDE, bot: cam ? null : L.deck ? { x: l, y: H * .70, s: H * .125 } : { x: l * .9, y: H * .55, s: H * .19 } };
    }
    const top = U * (tall ? .29 : .23), end = H - U * (cam ? .31 : .19), w = Math.min(W * .95 / Math.max(6, n) * .94, U * .155), step = Math.min(w / .94 * 1.06, W * .96 / Math.max(6, n)), h = w * RATIO, x0 = W / 2 - step * (n - 1) / 2, y = top + U * .085 + h / 2; at.cols = Array.from({ length: n }, (_, i) => ({ x: x0 + i * step, y: y + h * 1.14 })); const l = W / 2 - step * (Math.max(6, n) - 1) / 2; at.home = [0, 1, 2, 3].map(i => ({ x: l + i * step, y })); at.deck = { x: W - l, y }; at.open = { x: W - l - step, y };
    const r = U * .06, ky = H - U * (cam ? .13 : .09); return { L, cam, wide, w, h, end, ...at, keys: [{ k: 'ipucu', x: U * .085, y: ky, r }, { k: 'geri', x: U * .23, y: ky, r }], slide: n > 6 || cam ? .36 : .42, text: { x: W / 2, y: top + U * .035, z: U * .044, w: W * .95, lines: 1 }, bot: cam ? null : { x: W * .56, y: H - U * .10, s: U * .15 } };
  },
  seasonsScene(P = this.seasonsPlace()) { const S = this.view?.scene?.cards ? this.view.scene : null; if (S) { S.owner = this; S.seat(P, this.W, this.H, P.cam); } return S; },
  // Sütundaki kartların arası; uzun sütun ekrana sığsın diye sıkışır.
  seasonsGap(c, P) { const Q = this.seasons_, C = Q.S.cols[c], n = Math.max(0, C.length - 1), d = Math.min(n, Q.S.down[c]), full = (d * SHUT + (n - d) * P.slide) * P.h, room = P.end - (P.cols[c].y + P.h / 2); return Math.min(1, room / (full || 1)); },
  // Her kartın masadaki yeri (ortası), sırası ve açık olup olmadığı.
  seasonsLay(P = this.seasonsPlace()) {
    const Q = this.seasons_, { S, all } = Q, put = (c, x, y, z, up, pile) => Object.assign(all.get(c), { hx: x, hy: y, z, up, pile, r: P.h * .52 }); S.deck.forEach((c, i) => put(c, P.deck.x, P.deck.y - i * P.h * .003, i, false, 'deck')); S.open.forEach((c, i) => put(c, P.open.x, P.open.y - i * P.h * .003, i, true, 'open'));
    S.home.forEach((n, s) => { for (let k = 0; k < n; k++) put(s * 13 + k, P.home[s].x, P.home[s].y - k * P.h * .003, k, true, 'home'); }); S.cols.forEach((C, c) => { const g = this.seasonsGap(c, P) * P.h; let y = P.cols[c].y; C.forEach((k, i) => { const up = i >= S.down[c]; put(k, P.cols[c].x, y, i, up, c); y += (up ? P.slide : SHUT) * g; }); });
  },
  seasonsStart(rnd = this.seasons_?.rnd || Math.random) {
    const old = this.seasons_, L = SETS[this.mode?.id] || SETS.klasik, { S, path } = deal(L, rnd), P = this.seasonsPlace(), all = new Map(); for (let s = 0; s < 4; s++) for (let n = 0; n < L.top; n++) all.set(s * 13 + n, { c: s * 13 + n, x: P.deck.x, y: P.deck.y, seed: rnd(), no: 9, fly: 9 });
    this.seasons_ = { rnd, L, S, all, stage: (old?.stage ?? -1) + 1, phase: 'dagit', t: 0, past: [], plan: path || [], tries: 0, stuck: false, helped: false, tip: null, note: 0, no: 9, idle: 0, joy: 0, sad: 0, over: null, just: null, dwell: 0, pad: null }; this.chosen = null; this.grips?.clear(); this.seasonsLay(P); let i = 0; for (const m of [...all.values()].sort((a, b) => a.z - b.z)) m.wait = m.pile === 'deck' ? 0 : .15 + i++ * .035; this.seasons_.deal = .15 + i * .035 + .5;
  },
  seasonsBusy() { return this.seasons_.phase !== 'oyna'; },
  // Kartla birlikte taşınanlar.
  seasonsTail(m) { const { S } = this.seasons_; return typeof m.pile === 'number' ? S.cols[m.pile].slice(S.cols[m.pile].indexOf(m.c)).map(c => this.seasons_.all.get(c)) : [m]; },
  seasonsFree(m) { const Q = this.seasons_, { S, L } = Q; return m.pile === 'open' ? S.open.at(-1) === m.c : typeof m.pile === 'number' && run(L, S, m.pile, S.cols[m.pile].indexOf(m.c)); },
  seasonsHeld() { const Q = this.seasons_, m = [...Q.all.values()].find(q => this.carried(q)) || this.chosen; return m && Q.phase === 'oyna' ? m : null; },
  // Noktanın altındaki en üst kart.
  seasonsUnder(p, P) { let top = null; for (const m of this.seasons_.all.values()) if (Math.abs(m.hx - p.x) < P.w * .53 && Math.abs(m.hy - p.y) < P.h * .52 && (!top || m.z > top.z) && m.pile !== 'home') top = m; return top; },
  seasonsSpots() { const Q = this.seasons_; if (Q?.phase !== 'oyna') return []; const P = this.seasonsPlace(); return [...[...Q.all.values()].filter(m => this.seasonsFree(m)).map(m => ({ x: m.hx, y: m.hy })), ...(Q.L.deck ? [P.deck] : []), ...P.keys]; },
  seasonsFrom(m) { const { S } = this.seasons_; return m.pile === 'open' ? { from: 'open', i: S.open.length - 1 } : { from: m.pile, i: S.cols[m.pile].indexOf(m.c) }; },
  // Bırakılan noktaya en yakın uygun yer.
  seasonsNear(m, p, P) {
    const { S, L } = this.seasons_, a = this.seasonsFrom(m); let best = null, far = P.w * 1.15; const see = (to, d) => { if (d < far && legal(L, S, { ...a, to })) { far = d; best = { ...a, to }; } };
    P.cols.forEach((q, c) => { if (p.y > q.y - P.h * .75) see(c, Math.abs(q.x - p.x)); }); P.home.forEach((q, s) => { if (s === suit(m.c)) see('home', Math.hypot(q.x - p.x, q.y - p.y) * .8); }); if (!best && P.home.some(q => D(q, p) < P.w * .8)) see('home', 0); return best;
  },

  seasons(dt, hands) {
    this.stars = this.mode?.stars; if (!this.seasons_) this.seasonsStart(); const Q = this.seasons_, { S, L } = Q, P = this.seasonsPlace(); Q.t += dt; Q.no += dt; for (const k of ['joy', 'sad']) Q[k] = Math.max(0, Q[k] - dt); this.seasonsLay(P); const all = [...Q.all.values()]; for (const m of all) { m.no += dt; m.fly += dt; }
    const slide = (list, v = 11) => { const k = 1 - Math.exp(-dt * v); for (const m of list) { m.x += (m.hx - m.x) * k; m.y += (m.hy - m.y) * k; } };
    if (Q.phase === 'dagit') { slide(all.filter(m => Q.t > m.wait), 13); const n = all.filter(m => m.wait && Q.t > m.wait).length; if (n !== Q.heard) { Q.heard = n; if (n % 3 === 1) this.say('tick', 1.2); } if (Q.t > Q.deal) { Q.phase = 'oyna'; Q.t = 0; } return; }
    if (Q.phase === 'topla') { slide(all); if (Q.t > .11) { Q.t = 0; const m = Q.tidy.shift(); if (m) this.seasonsPlay(m, true); } return; }
    if (Q.phase === 'son') { slide(all); if (Q.t > .4 && !Q.cheer) { Q.cheer = true; this.confetti(); this.say('cheer'); } if (Q.t > 3.4 && !this.over && !(this.ending > 0)) { if (Q.stage >= L.rounds - 1) this.finish(); else this.seasonsStart(); } return; }
    if (this.ending > 0 || this.over) return; this.seasonsThink(Q); this.seasonsKeys(Q); if (this.seasonsBusy()) return;
    let hs = hands.filter(h => !h.lost); const tapped = this.touch && hs.find(h => h.tap), p8 = tapped && tapped.l[8], key = p8 && P.keys.find(k => D(k, p8) < k.r * 1.3); if (key) { this.seasonsPress(key.k); return; }
    const had = this.chosen; if (p8) {
      const t = this.seasonsUnder(p8, P), quiet = () => { hs = hs.map(h => h === tapped ? { ...h, tap: false } : h); };
      if (this.seasonsDeck(p8, P)) { this.seasonsPlay({ draw: true }); return; }
      if (had) { const go = this.seasonsNear(had, p8, P); this.chosen = null; if (t === had) { if (this.seasonsAuto(had)) return; quiet(); } else if (go) { this.seasonsPlay(go); return; } else if (t && this.seasonsFree(t)) this.chosen = null; else { this.seasonsNo(had); return; } }
      else if (t && !this.seasonsFree(t)) { this.seasonsNo(t); quiet(); }
    }
    // Yalnızca parmağın altındaki kart alınabilir; üst üste binen kartlarda ortası en yakın olan değil, görünen kart gelir.
    const can = new Set(hs.flatMap(h => (this.touch ? [h.l[8]] : [h.l[8], grip(h)]).map(p => this.seasonsUnder(p, P)))); for (const m of all) m.fixed = !(this.carried(m) || m === this.chosen || can.has(m) && this.seasonsFree(m));
    for (const m of all) { m.sx = m.x; m.sy = m.y; } const out = this.carry(dt, hs, all, { magnet: L === SETS.kolay }); for (const d of out) { const m = d.thing, go = this.seasonsNear(m, d, P); if (D(d, { x: m.hx, y: m.hy }) < P.w * .45) continue; if (go) { this.seasonsPlay(go); return; } if (this.seasonsDeck(d, P)) continue; this.seasonsNo(m); }
    // Tutulan kartın arkasındakiler onu izler.
    const held = this.seasonsHeld(); if (held && this.carried(held)) { const tail = this.seasonsTail(held); tail.forEach((m, i) => { if (i) { const k = 1 - Math.exp(-dt * 30), y = held.y + (m.hy - held.hy); m.x = m.sx + (held.x - m.sx) * k; m.y = m.sy + (y - m.sy) * k; } }); Q.aim = this.seasonsNear(held, held, P); Q.idle = 0; } else { Q.aim = null; Q.idle += dt; }
    // Kamera: elinde kart yokken destenin ya da düğmenin üstünde beklemek ona basar.
    if (!this.touch) { const p = !this.grips?.size && hs[0]?.l[8], k = p ? P.keys.find(k => D(k, p) < k.r * 1.25)?.k || (this.seasonsDeck(p, P) ? 'deste' : null) : null; if (k !== Q.over) { Q.over = k; Q.dwell = 0; Q.just = null; } if (k && Q.just !== k) { Q.dwell += dt / HOLD; if (Q.dwell >= 1) { Q.just = k === 'deste' ? null : k; Q.dwell = 0; if (k === 'deste') this.seasonsPlay({ draw: true }); else this.seasonsPress(k); } } }
    if (L === SETS.kolay && Q.idle > 14 && !Q.tip && !Q.stuck) this.seasonsHint(false);
  },
  seasonsDeck(p, P) { const Q = this.seasons_; return Q.L.deck && Q.S.deck.length + Q.S.open.length > 0 && Math.abs(p.x - P.deck.x) < P.w * .6 && Math.abs(p.y - P.deck.y) < P.h * .58; },
  // Çözümü arka planda arar: her karede birkaç deneme. Uzun süre bulunamazsa geri düğmesi parlar.
  seasonsThink(Q) { if (Q.plan || Q.stuck) return; Q.plan = solve(Q.L, Q.S, Q.rnd, 2); Q.tries += 2; if (!Q.plan && Q.tries >= 70) { Q.stuck = true; if (Q.past.length) this.seasonsSay(4); } },
  seasonsNo(m) { const Q = this.seasons_, out = m.pile === 'deck' ? 0 : !m.up ? 7 : this.seasonsFree(m) ? 2 : 3; for (const q of this.seasonsTail(m)) q.no = 0; Q.sad = .7; this.seasonsSay(out); this.say('miss', .4); },
  seasonsSay(i) { const Q = this.seasons_; Q.note = i; Q.no = 0; },
  // Aynı karta iki kez dokunmak onu gidebileceği yere yollar.
  seasonsAuto(m) { const { S, L } = this.seasons_, a = this.seasonsFrom(m), to = ['home', ...S.cols.map((_, c) => c).filter(c => S.cols[c].length), ...S.cols.map((_, c) => c).filter(c => !S.cols[c].length)].find(to => legal(L, S, { ...a, to })); if (to === undefined) return false; this.seasonsPlay({ ...a, to }); return true; },
  seasonsPlay(m, auto = false) {
    const Q = this.seasons_, { S, L } = Q; if (!legal(L, S, m)) return false; const same = Q.plan?.length && JSON.stringify(Q.plan[0]) === JSON.stringify(m); if (!auto) Q.past.push({ S: copy(S), score: this.score, plan: Q.plan }); const P = this.seasonsPlace(), moved = m.draw ? S.deck.slice(-1) : m.from === 'open' ? [S.open.at(-1)] : S.cols[m.from].slice(m.i), got = play(S, m); this.grips?.clear(); this.chosen = null; Q.tip = null; Q.idle = 0; Q.stuck = false; Q.tries = 0; if (same) Q.plan.shift(); else Q.plan = null; if (Q.note === 4) Q.no = 9;
    for (const c of moved) Q.all.get(c).fly = 0; if (m.draw) this.say(moved.length ? 'tick' : 'whoosh', 1); else if (m.to === 'home') { const s = suit(moved[0]), h = P.home[s]; this.bestSeries = Math.max(this.bestSeries, ++this.series); this.gain(HOME, h.x, h.y - P.h * .3); this.burst(h.x, h.y, warm(moved[0]) ? '#ffc21a' : '#9fdcff', 5, .5); this.say('pop', 1 + Math.min(12, S.home[s]) * .04); Q.joy = .8; if (S.home[s] === L.top) { this.say('star'); this.burst(h.x, h.y, '#ffe14d', 22, 1); this.seasonsSay(5); } } else { this.series = 0; this.say('catch', .7); }
    if (got !== null) { this.score += FLIP; Q.all.get(got).fly = .1; } this.seasonsLay(P);
    if (solved(L, S)) { Q.phase = 'son'; Q.t = 0; Q.past = []; this.gain(Q.helped ? HELPED : DONE, this.W / 2, this.H * .4); this.say('level'); } else if (!auto) { const all = tidy(L, S); if (all) { Q.phase = 'topla'; Q.t = -.25; Q.tidy = all; Q.past = []; this.seasonsSay(6); } } return true;
  },
  seasonsBack() { const Q = this.seasons_, b = Q.past.pop(); if (!b) { this.say('bonk', .5); return; } Q.S = b.S; this.score = b.score; Q.plan = b.plan && [...b.plan]; Q.stuck = false; Q.tries = 0; Q.tip = null; Q.idle = 0; this.series = 0; this.chosen = null; this.grips?.clear(); if (Q.note === 4) Q.no = 9; this.seasonsLay(); this.say('whoosh', .7); },
  // Ampul: bilinen çözümün sıradaki hamlesini gösterir. Çözüm bulunamadıysa geri almayı önerir.
  seasonsHint(asked = true) {
    const Q = this.seasons_; if (!Q.plan) Q.plan = solve(Q.L, Q.S, Q.rnd, 30); if (asked) Q.helped = true; Q.idle = 0; const m = Q.plan?.[0]; if (!m) { Q.stuck = true; this.seasonsSay(4); this.say('bonk', .6); return; } const C = m.draw ? null : m.from === 'open' ? Q.S.open : Q.S.cols[m.from]; Q.tip = { m, card: C ? C[m.from === 'open' ? C.length - 1 : m.i] : null }; this.seasonsSay(m.draw ? 8 : 1); this.say('star', .9);
  },
  seasonsPress(k) { if (k === 'geri') this.seasonsBack(); else this.seasonsHint(); },
  // Klavye: sağ ve sol yığınlar, yukarı ve aşağı sütundaki kartlar arasında gezer; boşluk alır ve koyar. Geri tuşu hamleyi geri alır, ? ipucu verir, D desteden çeker.
  seasonsPiles() { const { S, L } = this.seasons_; return [...(L.deck ? ['deck', 'open'] : []), ...S.cols.map((_, c) => c), 'home']; },
  seasonsKeys(Q) {
    const list = this.seasonsPad; if (!list?.length) return; this.seasonsPad = null; Q.idle = 0; const cards = c => { const C = Q.S.cols[c]; return C.map((k, i) => i).filter(i => run(Q.L, Q.S, c, i)); };
    for (const K of list) {
      if (this.seasonsBusy()) return; const piles = this.seasonsPiles(), A = Q.pad ||= { pile: 0, i: 0 }, set = p => { Q.pad = { pile: p, i: 0 }; };
      if (K.tip) this.seasonsHint(); else if (K.back) { if (this.chosen) this.chosen = null; else this.seasonsBack(); } else if (K.draw) this.seasonsPlay({ draw: true });
      else if (K.move) { const [dx, dy] = K.move; if (dx) set(piles[(piles.indexOf(A.pile) + dx + piles.length) % piles.length]); else if (typeof A.pile === 'number') A.i = clamp(A.i - dy, 0, Math.max(0, cards(A.pile).length - 1)); this.say('tick', 1.1); }
      else if (K.go) {
        const c = this.chosen, { S } = Q; if (A.pile === 'deck') { this.seasonsPlay({ draw: true }); continue; }
        if (c) { const m = { ...this.seasonsFrom(c), to: A.pile }; if (A.pile === c.pile) { if (!this.seasonsAuto(c)) this.chosen = null; } else if (!this.seasonsPlay(m)) this.seasonsNo(c); continue; }
        const card = A.pile === 'open' ? S.open.at(-1) : typeof A.pile === 'number' ? S.cols[A.pile][cards(A.pile).at(-1 - A.i)] : undefined; if (card !== undefined) { this.chosen = Q.all.get(card); this.say('tick'); }
      }
    }
  },
  seasonsPadAt(P) { const Q = this.seasons_, A = Q.pad; if (!A) return null; if (A.pile === 'deck' || A.pile === 'open') return P[A.pile]; if (A.pile === 'home') return { x: (P.home[0].x + P.home[3].x) / 2, y: (P.home[0].y + P.home[3].y) / 2, big: true }; const C = Q.S.cols[A.pile], ok = C.map((k, i) => i).filter(i => run(Q.L, Q.S, A.pile, i)), m = C.length ? Q.all.get(C[ok.at(-1 - Math.min(A.i, ok.length - 1))]) : null; return m ? { x: m.hx, y: m.hy } : P.cols[A.pile]; },
  seasonsWord() { const Q = this.seasons_, w = T.seasonsWords; if (Q.phase === 'son') return w[Q.stage >= Q.L.rounds - 1 ? 10 : 9]; if (Q.phase === 'topla') return w[6]; if (Q.no < 2.6 || (Q.note === 1 || Q.note === 8) && Q.tip || Q.note === 4 && Q.stuck) return w[Q.note]; return w[Q.L.mix ? 11 : 0]; },

  // ---- çizim
  seasonsDraw(x) {
    const Q = this.seasons_; if (!Q || this.over) return; const { W, H } = this, P = this.seasonsPlace(), S = this.seasonsScene(P), t = this.clock, held = this.seasonsHeld(), up = held && this.carried(held); x.save(); x.lineCap = x.lineJoin = 'round';
    if (S) { const now = performance.now(), art = S.render({ Q, P, held, tail: held ? new Set(this.seasonsTail(held)) : new Set(), up, t, dt: Math.min(.1, (now - (this.seasonsLast || now)) / 1000) }); this.seasonsLast = now; x.globalAlpha = P.cam ? .92 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.seasonsFlat(x, Q, P, held, up, t);
    const pad = Q.phase === 'oyna' && this.seasonsPadAt(P); if (pad) { const w = P.w * (pad.big ? P.wide ? 1.1 : 2.1 : .54), h = P.h * (pad.big && P.wide ? 1.08 : .54); for (const [c, k] of [[INK, .09], ['#5de8ff', .05]]) { x.strokeStyle = c; x.lineWidth = P.w * k; x.beginPath(); x.roundRect(pad.x - w, pad.y - h, w * 2, h * 2, P.w * .12); x.stroke(); } }
    if (Q.phase === 'oyna') { for (const k of P.keys) { const off = k.k === 'geri' && !Q.past.length, call = k.k === 'geri' && Q.stuck && !off, on = Q.over === k.k, r = k.r * (call ? 1.08 + .08 * Math.sin(t * 7) : 1); x.globalAlpha = off ? .45 : 1; x.beginPath(); x.arc(k.x, k.y, r, 0, TAU); x.fillStyle = call ? '#ff9d1c' : on ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .1; x.stroke(); this.pourIcon(x, k.k, k.x, k.y, r * .52); x.globalAlpha = 1; if (P.cam && on && Q.dwell > .04) this.hogsArc(x, k, k.r * 1.25, Q.dwell, k.r * 2); } if (P.cam && Q.over === 'deste' && Q.dwell > .04) this.hogsArc(x, P.deck, P.w * .5, Q.dwell, P.w); }
    if (Q.L.deck && Q.S.deck.length && Q.phase === 'oyna') { const z = P.w * .26, X = P.deck.x, Y = P.deck.y + P.h * .5 + z * .75; x.font = `800 ${z}px Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .25; if (P.wide) { x.strokeText(Q.S.deck.length, X, Y); x.fillStyle = '#fff'; x.fillText(Q.S.deck.length, X, Y); } }
    boardText(x, this.seasonsWord(), P.text, Q.phase === 'son' || Q.tip ? '#ffe14d' : '#fff'); x.restore();
  },
  seasonsFlat(x, Q, P, held, up, t) {
    const { W, H } = this, { w, h } = P, r = w * .1, slot = (q, s) => { x.globalAlpha = .6; x.fillStyle = '#0d3b34'; x.beginPath(); x.roundRect(q.x - w / 2, q.y - h / 2, w, h, r); x.fill(); x.strokeStyle = '#ffffff90'; x.lineWidth = w * .03; x.stroke(); if (s !== undefined) season(x, s, q.x, q.y, w * .28); x.globalAlpha = 1; };
    if (!P.cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2c8a78'); g.addColorStop(1, '#17544f'); x.fillStyle = g; x.fillRect(0, 0, W, H); } P.home.forEach((q, s) => slot(q, s)); P.cols.forEach(q => slot(q)); if (Q.L.deck) { slot(P.deck); slot(P.open); }
    const beat = Math.sin(t * 7) > 0, tail = held ? new Set(this.seasonsTail(held)) : new Set(), list = [...Q.all.values()].sort((a, b) => tail.has(a) - tail.has(b) || (a.fly < .4) - (b.fly < .4) || a.z - b.z); for (const m of list) { const lift = tail.has(m) ? (up ? h * .12 : h * .05) : 0, X = m.x - w / 2 + (m.no < .4 ? Math.sin(m.no * 45) * w * .05 : 0), Y = m.y - h / 2 - lift; x.save(); x.translate(X, Y); if (m.up) cardFace(x, m.c, w, Q.L.top); else cardBack(x, w); const c = tail.has(m) ? '#4dff8a' : Q.tip?.card === m.c && beat ? '#ffc21a' : null; if (c) { x.strokeStyle = c; x.lineWidth = w * .08; x.beginPath(); x.roundRect(0, 0, w, h, r); x.stroke(); } x.restore(); }
    const q = this.seasonsTo(Q, P); if (q && beat) { x.strokeStyle = '#ffc21a'; x.lineWidth = w * .07; x.beginPath(); x.roundRect(q.x - w / 2, q.y - h / 2, w, h, r); x.stroke(); }
  },
  // İpucunun ya da elindeki kartın gideceği yer.
  seasonsTo(Q, P) { const m = Q.aim || Q.tip?.m; if (!m) return null; if (m.draw) return P.deck; if (m.to === 'home') { const C = m.from === 'open' ? Q.S.open : Q.S.cols[m.from]; return P.home[suit(C.at(-1))]; } const C = Q.S.cols[m.to]; return C.length ? { x: Q.all.get(C.at(-1)).hx, y: Q.all.get(C.at(-1)).hy } : P.cols[m.to]; },
});
