// Kurabiyeler Kavanoza: zar at, pembe kurabiyelerini tepsinin yolunda yürüt, hepsi son altı dilime gelince kavanoza koy. Tavla kuralları.
// Kolayda herkes kendi yarısında yürür, kimse yakalanmaz. Can yoktur; yakalanan kurabiye ortadaki tabağa döner, yeniden yola çıkar.
// Kurallar cookie-rules.js'te, üç boyutlu piknik cookie3d.js'tedir; sahne açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { drawDie } from './clover.js';
import { pixel } from './shield.js';
import { BAR, DEPTH, HOME, JAR, TRAYS, WIDE, choose, copy, done, far, legal, other, plan, play, roll, spot, start } from './cookie-rules.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), take = (l, v) => { const o = l.slice(); o.splice(o.indexOf(v), 1); return o; };
const SPIN = .8, FLY = .42, SEND = .6, HOLD = .6, PICK = .6;   // saniye
export const KEEP = 3, CATCH = 2, FIRST = 20, SIDES = ['#ff5fa8', '#7a4322'];
const STARS = { kolay: [9, 18, 38], orta: [9, 24, 44], klasik: [15, 45, 65], iki: [9, 24, 44] };
// Tahtanın kenarları: u -L..R, v ±V. Dik ekranda tahta yan yatar: u aşağı, v sağa bakar.
export const EDGE = { l: -6.95, r: WIDE + .3, v: DEPTH + .5 };
GAMES.push({ id: 'cookie', icon: 'kurabiye', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba', 'robot-uzgun'], glass: true, load: root => import('./cookie3d.js').then(m => m.open(root)), modes: Object.keys(TRAYS).map(id => ({ id, stars: STARS[id] })) });
SPRITES.push('kurabiye');

// Düz kurabiye: 0 pembe şekerli, 1 çikolatalı. Kartta ve sahne açılamazsa.
export function drawCookie(x, X, Y, r, side) {
  const disc = (k, c) => { x.beginPath(); x.arc(X, Y, r * k, 0, TAU); x.fillStyle = c; x.fill(); }; disc(1, INK); disc(.93, side ? '#5b2f17' : '#dc9a4c'); if (side) { disc(.80, '#6f3d20'); for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3, d = i ? .5 : 0; x.fillStyle = '#fff3dc'; x.beginPath(); x.arc(X + Math.cos(a) * d * r, Y + Math.sin(a) * d * r, r * .14, 0, TAU); x.fill(); } return; }
  x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, k = r * (.70 + .06 * Math.sin(a * 7)); x.lineTo(X + Math.cos(a) * k, Y + Math.sin(a) * k); } x.fillStyle = SIDES[0]; x.fill(); ['#fff', '#ffe14d', '#4fd8ff', '#8df06a', '#fff', '#ffe14d', '#4fd8ff'].forEach((c, i) => { const a = i * 2.4, d = .15 + i * .065; x.save(); x.translate(X + Math.cos(a) * d * r, Y + Math.sin(a) * d * r); x.rotate(a * 2); x.fillStyle = c; x.fillRect(-r * .11, -r * .045, r * .22, r * .09); x.restore(); });
}

Object.assign(Game.prototype, {
  cookieDeal(rnd = Math.random) { const L = TRAYS[this.mode?.id] || TRAYS.kolay; this.cookie_ = { rnd, L, S: start(L), phase: 'zar', t: 0, dice: [3, 5], left: [], spin: 9, M: [], sel: null, go: null, back: [], think: 0, word: -1, no: 9, idle: 0, over: null, dwell: 0, pad: null, joy: 0, bad: 0, won: -1, end: 0, hist: [], full: false }; },
  cookiePlace() {
    const { U, W, H } = this, cam = !this.touch, px = pixel(W, H), high = H > W, AU = EDGE.r - EDGE.l, AV = EDGE.v * 2; let box, die, text, bot, undo;
    if (high) {
      const top = Math.max(H * .195, 160 * px), low = H - Math.max(H * (cam ? .11 : .03), (cam ? 100 : 20) * px), r = Math.min(W * .095, (low - top) * .085), h = Math.min(W * .97 * AU / AV, low - top - r * 2.7), y = top + (low - top - r * 2.7 - h) * .3; box = { x: W * .015, y, w: W * .97, h };
      die = { x: W * .5, y: (y + h + low) / 2, r }; undo = { x: W * .5 + r * 3.1, y: die.y, r: r * .72 }; text = { x: W / 2, y: Math.max(H * .165, 138 * px), z: U * .046, w: W * .94, lines: 1 }; const k = Math.min(W * .30, (H - 8 * px - y - h) * 1.25); bot = !cam && k > 76 * px ? { x: W * .17, y: H - 8 * px, k } : null;
    } else {
      const side = Math.max(W * .20, 150 * px), right = W - 205 * px, foot = cam ? 78 * px : 8 * px, over = 62 * px, a = { y: over, h: H - over - foot, r: right }, b = { y: 10 * px, h: H - 10 * px - foot, r: W - 310 * px }, c = { y: 118 * px, h: H - 118 * px - foot, r: W - (cam ? 12 : 88) * px }, wide = v => Math.min((v.r - side) / AU, v.h / AV), v = [a, b, c].reduce((m, q) => wide(q) > wide(m) ? q : m); box = { x: side, y: v.y, w: v.r - side, h: v.h };
      const r = Math.min(side * .195, H * .10), cx = side * .53, tall = !cam && H / px > 500; text = { x: cx, y: H * (tall ? .32 : .35), z: H * (tall ? .034 : .048), w: side * .92, lines: 4 }; die = { x: cx, y: H * (tall ? .50 : .62), r }; undo = { x: cx, y: die.y + r * (tall ? 2.25 : 2.4), r: r * .72 }; bot = tall ? { x: cx, y: H * .985, k: Math.min(H * .30, side) } : null;
    }
    const n = high ? Math.min(box.w / AV, box.h / AU) : Math.min(box.w / AU, box.h / AV), mid = (EDGE.l + EDGE.r) / 2; return { cam, high, box, die, text, bot, undo, n, cx: box.x + box.w / 2 - (high ? 0 : mid * n), cy: box.y + box.h / 2 - (high ? mid * n : 0) };
  },
  // Tahtadaki yerin ekrandaki noktası; h yükseklik.
  cookieSee(p, P = this.cookiePlace()) { const S = this.view?.scene; if (S?.cookie && S.see) return S.see(p, P, this.W, this.H); const [a, b] = P.high ? [p.v, p.u] : [p.u, p.v]; return { x: P.cx + a * P.n, y: P.cy + b * P.n - (p.h || 0) * P.n * .5, r: P.n * .46 }; },
  cookieDice(P = this.cookiePlace()) { const Q = this.cookie_, n = Q.dice.length, r = P.die.r; return Q.dice.map((v, i) => n > 2 ? { v, x: P.die.x + (i % 2 ? 1 : -1) * r * .78, y: P.die.y + (i > 1 ? 1 : -1) * r * .70, r: r * .62 } : { v, x: P.die.x + (i ? 1 : -1) * r * .98, y: P.die.y, r: r * .86 }); },
  cookieMine() { const Q = this.cookie_; return Q.S.turn === 0 || this.mode?.id === 'iki'; },
  // Dokunulabilen yerler: sütunun başından ucuna bir çizgi. to: gidilecek dilim, from: seçilecek kurabiye.
  cookieSpots() {
    const Q = this.cookie_; if (!Q || !this.cookieMine()) return []; const P = this.cookiePlace(); if (Q.phase === 'zar') return [{ ...P.die, i: 'zar' }]; if (Q.phase !== 'sec') return []; const w = Q.S.turn, L = [], see = p => this.cookieSee(p, P), tip = (d, n) => d === 0 ? { u: JAR, v: (w ? -1 : 1) * 2.9, h: .8 } : spot(w, d, Math.max(0, Math.min(4, n - 1)));
    if (Q.sel !== null) for (const m of Q.M) if (m.from === Q.sel && !L.some(q => q.to === m.to)) { const n = m.to ? Q.S.at[w][m.to] + 1 : 1; L.push({ ...see(tip(m.to, n)), a: see(tip(m.to, 1)), i: 'to' + m.to, to: m.to, m }); }
    for (const d of new Set(Q.M.map(m => m.from))) if (!L.some(q => q.to === d)) { const n = Q.S.at[w][d]; L.push({ ...see(tip(d, n)), a: see(tip(d, 1)), i: 'al' + d, from: d }); } if (Q.hist.length) L.push({ ...P.undo, i: 'geri' }); return L;
  },
  cookieAt(p, P) {
    const min = 20 * pixel(this.W, this.H), gap = s => { if (!s.a) return D(p, s); const dx = s.a.x - s.x, dy = s.a.y - s.y, t = clamp(((p.x - s.x) * dx + (p.y - s.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - s.x - dx * t, p.y - s.y - dy * t); }, l = this.cookieSpots().map(s => ({ i: s.i, d: gap(s), r: s.i === 'zar' ? P.die.r * 2 : s.i === 'geri' ? Math.max(s.r * 1.2, min) : Math.max(P.n * (s.to === 0 ? 1.3 : .8), min) })).filter(s => s.d < s.r).sort((a, b) => a.d - b.d); return l[0]?.i ?? null;
  },

  cookie(dt, hands) {
    this.stars = this.mode?.stars; if (!this.cookie_) this.cookieDeal(); const Q = this.cookie_, P = this.cookiePlace(); Q.t += dt; Q.no += dt; Q.spin += dt; Q.joy = Math.max(0, Q.joy - dt); Q.bad = Math.max(0, Q.bad - dt); Q.back = Q.back.filter(b => (b.t += dt) < SEND);
    if (!hands.some(h => !h.lost)) Q.press = false;
    if (Q.phase === 'son') { Q.end += dt; if (Q.end > 3.6 && !this.over && !(this.ending > 0)) this.finish(); return; } if (this.ending > 0 || this.over) return;
    if (Q.phase === 'don') { if (Q.spin >= SPIN) this.cookieLand(); return; }
    if (Q.phase === 'git') { Q.go.t += dt; if (Q.go.t >= FLY) this.cookieArrive(); return; }
    if (Q.phase === 'bek') { Q.think += dt; if (Q.think > Q.wait) this.cookieNext(); return; }
    if (!this.cookieMine()) { Q.over = null; Q.think += dt; if (Q.phase === 'zar' && Q.think > .5) this.cookieRoll(); else if (Q.phase === 'sec' && Q.think > .5) this.cookieGo(choose(Q.S, Q.left, Q.rnd)); return; }
    // Tek hamle varsa seçmek gerekmez.
    if (Q.phase === 'sec' && Q.M.length === 1 && !Q.hist.length) { Q.think += dt; if (Q.think > .6) this.cookieGo(Q.M[0]); return; } Q.idle += dt; this.cookieKeys(Q); if (Q.phase !== 'zar' && Q.phase !== 'sec') return;
    const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.cookieAt(tip, P) : null;
    if (this.touch) { Q.over = at; if (!tip) Q.press = false; else if (!Q.press) { Q.press = true; Q.pad = null; if (at !== null) this.cookieDo(at); } return; }
    // Kamera: beklemek seçer. Az önce seçilen kurabiyenin üstünde duran parmak onu geri bırakmaz.
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; } if (at === null || at === 'al' + Q.sel) return; Q.dwell += dt / (at === 'zar' ? HOLD : at === 'geri' ? 1 : PICK); if (Q.dwell >= 1) { Q.dwell = 0; Q.over = null; this.cookieDo(at); }
  },
  cookieSay(i) { const Q = this.cookie_; Q.word = i; Q.no = 0; },
  cookieDo(i) {
    const Q = this.cookie_; Q.idle = 0; if (i === 'zar') { this.cookieRoll(); return; } if (Q.phase !== 'sec') return; if (i === 'geri') { const b = Q.hist.pop(); if (!b) return; Q.S = b.S; Q.left = b.left; this.score = b.score; Q.sel = null; this.cookieList(); this.say('tick', .7); return; }
    if (i.startsWith('to')) { const m = Q.M.filter(m => m.from === Q.sel && m.to === +i.slice(2)).sort((a, b) => a.die - b.die)[0]; if (m) this.cookieGo(m); return; }
    const d = +i.slice(2), own = Q.M.filter(m => m.from === d); if (!own.length) return; if (Q.sel === d) { Q.sel = null; this.say('tick', .8); return; } if (new Set(own.map(m => m.to)).size === 1) this.cookieGo(own[0]); else { Q.sel = d; this.say('tick', 1.2); }
  },
  cookieRoll(v) { const Q = this.cookie_; if (Q.phase !== 'zar') return; Object.assign(Q, { phase: 'don', spin: 0, think: 0, idle: 0, sel: null, hist: [], dice: v || roll(Q.rnd) }); Q.left = Q.dice.slice(); this.say('whoosh', .8); },
  cookieList() { const Q = this.cookie_; Q.M = legal(Q.S, Q.left); Q.pad = null; Q.think = 0; return Q.M.length; },
  cookieLand() { const Q = this.cookie_; this.say('pop', .9); if (this.cookieMine() && Q.left.length > 2) { this.cookieSay(6); this.say('star'); } this.cookieOn(); },
  // Kalan zarla hamle varsa seçime, yoksa sıradakine geçilir.
  cookieOn() { const Q = this.cookie_; if (Q.left.length && this.cookieList()) { Q.phase = 'sec'; Q.sel = Q.S.at[Q.S.turn][BAR] && this.cookieMine() && new Set(Q.M.map(m => m.to)).size > 1 ? BAR : null; return; } const mine = this.cookieMine(), stuck = Q.left.length > 0; Q.M = []; Q.phase = 'bek'; Q.think = 0; Q.wait = stuck ? mine ? 1.5 : .7 : .25; if (stuck && mine) this.cookieSay(5); },
  cookieGo(m) { const Q = this.cookie_; if (Q.phase !== 'sec' || !m) return; if (this.cookieMine()) Q.hist.push({ S: copy(Q.S), left: Q.left.slice(), score: this.score }); Q.go = { ...m, w: Q.S.turn, n: Q.S.at[Q.S.turn][m.from] - 1, k: m.to ? Q.S.at[Q.S.turn][m.to] : Q.S.off[Q.S.turn], t: 0 }; Object.assign(Q, { phase: 'git', sel: null, pad: null, over: null, think: 0, idle: 0 }); this.say('tick', .9); },
  cookieArrive() {
    const Q = this.cookie_, g = Q.go, w = g.w, duo = this.mode?.id === 'iki', me = w === 0 && !duo, mine = this.cookieMine(), at = this.cookieSee(spot(w, g.to, g.k)), ready = far(Q.S, w) <= HOME, hit = play(Q.S, g); Q.go = null; Q.left = take(Q.left, g.die);
    if (hit) { Q.back.push({ w: 1 - w, from: other(g.to), t: 0 }); this.burst(at.x, at.y, '#ffe2b0', 14); if (mine) { this.say('level', 1.1); Q.joy = 1.2; if (me) { this.cookieSay(7); this.gain(CATCH, at.x, at.y); } } else { this.say('miss', .6); Q.bad = 1.4; this.cookieSay(8); } }
    else if (!g.to) { this.say('catch', mine ? 1 + Q.S.off[w] * .03 : .7); if (mine) { this.burst(at.x, at.y, SIDES[w], 12); Q.joy = 1; if (me) { this.gain(KEEP, at.x, at.y); this.bestSeries = Math.max(this.bestSeries, Q.S.off[0]); } if (Q.S.off[w] === 1) this.cookieSay(11); } } else this.say('tick', mine ? 1.1 : .7);
    if (done(Q.S, w)) { this.cookieEnd(w); return; } if (mine && !ready && far(Q.S, w) <= HOME) { this.cookieSay(10); this.say('star'); } this.cookieOn();
  },
  cookieNext() { const Q = this.cookie_; Q.S.turn = 1 - Q.S.turn; Object.assign(Q, { phase: 'zar', think: 0, idle: 0, pad: null, sel: null, hist: [], left: [], over: null, dwell: 0 }); },
  cookieEnd(w) { const Q = this.cookie_, duo = this.mode?.id === 'iki', win = duo || w === 0; Object.assign(Q, { phase: 'son', end: 0, won: w, over: null, no: 9, joy: win ? 9 : 0, hist: [] }); if (duo) this.score = Q.S.men * KEEP + FIRST; else if (win) this.gain(FIRST, this.W / 2, this.H * .45); if (win) { this.confetti(); this.say('level'); } else this.say('miss', .6); },
  // Klavye: boşluk zarı atar ya da seçer, oklar parlayan yerlerde gezer.
  cookieKeys(Q) { const l = this.cookiePad; if (!l?.length) return; this.cookiePad = null; for (const a of l) { if (Q.phase === 'zar') { if (a === 'sec') this.cookieRoll(); continue; } if (Q.phase !== 'sec') return; const s = this.cookieSpots(), n = s.length, j = s.findIndex(q => q.i === Q.pad); if (Array.isArray(a)) { Q.pad = s[j < 0 ? 0 : (j + (a[0] + a[1] > 0 ? 1 : n - 1)) % n].i; this.say('tick', 1.1); } else if (j >= 0) { const was = Q.pad; this.cookieDo(was); if (Q.phase === 'sec') Q.pad = this.cookieSpots()[0]?.i ?? null; } else Q.pad = s[0]?.i ?? null; Q.idle = 0; } },
  // Bir süre seçim yapılmazsa iyi hamle işaretlenir; kolayda çabuk.
  cookieHint() { const Q = this.cookie_; if (Q.phase !== 'sec' || !this.cookieMine() || Q.idle < (this.mode?.id === 'kolay' ? 3 : 9)) return null; if (Q.tipFor !== Q.M) { Q.tipFor = Q.M; Q.tip = plan(Q.S, Q.left)[0] || null; } return Q.tip; },
  cookieWord() {
    const Q = this.cookie_, w = T.cookieWords, duo = this.mode?.id === 'iki'; if (Q.phase === 'son') return w[duo ? 16 + Q.won : Q.won === 0 ? 12 : 13]; if (Q.no < 1.9 && Q.word >= 0) return w[Q.word]; if (!this.cookieMine()) return w[4]; if (Q.phase === 'sec') return w[Q.S.at[Q.S.turn][BAR] ? 9 : Q.sel !== null ? 3 : 2]; if (duo) return w[14 + Q.S.turn]; return w[this.touch ? 1 : 0];
  },
  // Çizilecek bütün kurabiyeler: yer, taraf ve seçilebilir olanlar.
  cookieMen() {
    const Q = this.cookie_, S = Q.S, g = Q.go, L = [], mine = this.cookieMine() && Q.phase === 'sec', from = new Set(mine ? Q.M.map(m => m.from) : []), mix = (a, b, t, h) => { const u = t * t * (3 - 2 * t); return { u: a.u + (b.u - a.u) * u, v: a.v + (b.v - a.v) * u, h: a.h + (b.h - a.h) * u + Math.sin(Math.PI * u) * h }; };
    for (const w of [0, 1]) {
      for (let d = 1; d <= BAR; d++) { let n = S.at[w][d]; if (g && g.w === w && g.from === d) n--; for (let i = 0; i < n; i++) { const b = d === BAR && i === n - 1 && Q.back.find(b => b.w === w), p = spot(w, d, i, n); L.push({ w, d, i, ...(b ? mix(spot(w, b.from, 0), p, b.t / SEND, 2.4) : p), can: w === S.turn && from.has(d) && i === n - 1, on: w === S.turn && Q.sel === d && i === n - 1 }); } }
      for (let i = 0; i < S.off[w]; i++) L.push({ w, d: 0, i, ...spot(w, 0, i) }); if (g && g.w === w) L.push({ w, d: -1, i: 99, ...mix(spot(w, g.from, g.n), spot(w, g.to, g.k), clamp(g.t / FLY, 0, 1), g.to ? 1.3 : 3), fly: true });
    } return L;
  },

  // ---- çizim
  cookieDraw(x) {
    const Q = this.cookie_; if (!Q || this.over) return; const { W, H } = this, P = this.cookiePlace(), S = this.view?.scene?.cookie ? this.view.scene : null, t = this.clock, mine = this.cookieMine(), end = Q.phase === 'son', hint = this.cookieHint(), men = this.cookieMen(), dice = this.cookieDice(P), left = Q.left.slice(), spots = this.cookieSpots(), beat = 1 + .07 * Math.sin(t * 6); x.save(); x.lineCap = x.lineJoin = 'round';
    // Oynanan zar soluk durur.
    if (Q.phase !== 'zar') for (const d of dice) { const k = left.indexOf(d.v); d.used = k < 0; if (k >= 0) left.splice(k, 1); } const goals = spots.filter(s => s.to !== undefined).map(s => s.to); if (hint && Q.sel === null) goals.push(hint.to); const roll = Q.phase === 'don' ? 1 - Q.spin / SPIN : 0;
    if (S) { const now = performance.now(), art = S.render({ Q, P, W, H, t, men, goals, dice, roll, turn: Q.S.turn, dt: Math.min(.1, (now - (this.cookieLast || now)) / 1000) }); this.cookieLast = now; x.globalAlpha = P.cam ? .92 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.cookieFlat(x, Q, P, men, goals, dice, roll);
    const ring = (a, r, c, k = 1) => { for (const [q, w] of [[INK, .20], [c, .11]]) { x.strokeStyle = q; x.lineWidth = r * w; x.beginPath(); x.arc(a.x, a.y, r * k, 0, TAU); x.stroke(); } }, eye = Q.pad ?? Q.over ?? (hint && Q.sel === null ? 'al' + hint.from : null);
    for (const m of men) if (m.can) { const a = this.cookieSee({ ...m, h: m.h + .16 + (m.on ? .5 : 0) }, P); ring(a, a.r, m.on || 'al' + m.d === eye ? '#ffe14d' : '#fff', beat); } for (const s of spots) if (s.to !== undefined) ring(s, s.r * (s.to ? 1 : 1.5), s.i === eye ? '#ffe14d' : '#5dff8f', beat);
    if (mine && Q.phase === 'zar') for (const d of dice) ring(d, d.r * 1.2, SIDES[Q.S.turn], beat);
    // Yedi ve daha çok kurabiye üst üste gelince sayısı yazar.
    for (const w of [0, 1]) for (let d = 1; d < 25; d++) if (Q.S.at[w][d] > 5) { const a = this.cookieSee({ ...spot(w, d, 0), h: .4 }, P); x.font = `800 ${a.r * 1.1}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = a.r * .3; x.strokeText(Q.S.at[w][d], a.x, a.y); x.fillStyle = '#fff'; x.fillText(Q.S.at[w][d], a.x, a.y); }
    for (const w of [0, 1]) { const a = this.cookieSee({ u: JAR, v: (w ? -1 : 1) * 1.05, h: 0 }, P), z = P.n * .62; x.font = `800 ${z}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const s = Q.S.off[w] + '/' + Q.S.men; x.strokeStyle = INK; x.lineWidth = z * .26; x.strokeText(s, a.x, a.y); x.fillStyle = w ? '#ffe2b0' : '#ffc2df'; x.fillText(s, a.x, a.y); }
    if (Q.phase === 'sec' && Q.hist.length && mine) { const u = P.undo, r = u.r; x.beginPath(); x.arc(u.x, u.y, r, 0, TAU); x.fillStyle = Q.pad === 'geri' || Q.over === 'geri' ? '#ffe14d' : '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .12; x.stroke(); x.lineWidth = r * .18; x.beginPath(); x.arc(u.x + r * .04, u.y + r * .08, r * .42, -2.5, 1.9); x.stroke(); x.beginPath(); x.moveTo(u.x - r * .62, u.y - r * .12); x.lineTo(u.x - r * .30, u.y - r * .22); x.lineTo(u.x - r * .26, u.y - r * .56); x.stroke(); }
    if (P.cam && Q.over !== null && Q.dwell > .04) { const a = spots.find(s => s.i === Q.over), r = Q.over === 'zar' ? P.die.r * 1.5 : a && a.r * 1.3; if (a) this.hogsArc(x, a, r, Q.dwell, r * 1.3); }
    const say = Q.no < 1.9; boardText(x, this.cookieWord(), P.text, end && Q.joy > 0 || say && [6, 7, 10, 11].includes(Q.word) ? '#ffe14d' : say && Q.word === 8 ? '#ffd0d6' : '#fff'); x.restore();
  },
  cookieFlat(x, Q, P, men, goals, dice, roll) {
    const { W, H } = this, at = (u, v) => P.high ? [P.cx + v * P.n, P.cy + u * P.n] : [P.cx + u * P.n, P.cy + v * P.n], box = (u0, v0, u1, v1, c, r = .2) => { const [a, b] = at(u0, v0), [e, f] = at(u1, v1); x.beginPath(); x.roundRect(Math.min(a, e), Math.min(b, f), Math.abs(e - a), Math.abs(f - b), r * P.n); x.fillStyle = c; x.fill(); };
    if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9ad86a'); g.addColorStop(1, '#3f9a45'); x.fillStyle = g; x.fillRect(0, 0, W, H); } box(EDGE.l, -EDGE.v, EDGE.r, EDGE.v, '#8a5428', .4); box(-6.55, -DEPTH, 6.55, DEPTH, '#fff0d2'); box(-.45, -DEPTH, .45, DEPTH, '#c99a68', .1); for (const s of [-1, 1]) box(6.75, s * .5, WIDE, s * DEPTH, '#e9d3b0');
    for (let e = 1; e < 25; e++) { const near = e <= 12, k = near ? e : 25 - e, u = k <= 6 ? 7 - k : 6 - k, s = near ? 1 : -1; x.beginPath(); x.moveTo(...at(u - .46, s * DEPTH)); x.lineTo(...at(u, s * .7)); x.lineTo(...at(u + .46, s * DEPTH)); x.closePath(); x.fillStyle = (k + near) % 2 ? '#ffb3cf' : '#b9e6c9'; x.fill(); }
    for (const d of goals) { const p = this.cookieSee(d ? spot(Q.S.turn, d, Math.min(4, Q.S.at[Q.S.turn][d])) : { u: JAR, v: (Q.S.turn ? -1 : 1) * 2.9 }, P); x.beginPath(); x.arc(p.x, p.y, p.r, 0, TAU); x.fillStyle = '#5dff8f90'; x.fill(); } for (const m of [...men].sort((a, b) => a.h - b.h)) { const p = this.cookieSee(m, P); drawCookie(x, p.x, p.y, p.r * (m.d ? 1 : .8), m.w); }
    for (const [i, d] of dice.entries()) { x.globalAlpha = d.used ? .35 : 1; drawDie(x, d.x, d.y - Math.abs(Math.sin(roll * 9 + i)) * roll * d.r, d.r * 1.6, roll > .15 ? 1 + (Q.spin * 14 + i | 0) % 6 : d.v, roll * roll * 9); } x.globalAlpha = 1;
    if (P.bot) { const i = sprite(Q.phase === 'son' && Q.won === 1 && this.mode?.id !== 'iki' ? 'robot-uzgun' : Q.joy > 0 ? 'robot-sevinc' : Q.phase === 'sec' ? 'robot-dusun' : 'robot-merhaba'); if (i?.width) x.drawImage(i, P.bot.x - P.bot.k / 2, P.bot.y - P.bot.k, P.bot.k, P.bot.k); }
  },
});
