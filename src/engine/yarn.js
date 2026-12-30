// Kelime Yumağı: ahşap düğmelere yazılı harflerin arasında resimli kelimeler saklı. İlk harften son harfe çizilen çizgi doğruysa kelime renkli yün iple sarılır.
// Parmak eğri gitse de çizgi en yakın düz ya da çapraz yöne oturur; yanlış çizgi puan götürmez. Üç boyutlu masa yarn3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './more.js';   // stop() orada tanımlı, burada genişletilir
import { boardText } from './checkers.js';
import { LANGS, WORDS } from './lingo.js';
import { drawLetter, letters } from './lantern.js';
import { hush, speak } from './speak.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .6, AGAIN = 1, FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const page = () => { const l = (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2); return LANGS.includes(l) ? l : 'en'; };
export const ROUND = 3, FOUND = 20, HELPED = 10, COLORS = ['#ff4d6d', '#ffb020', '#2fc46a', '#2f9bff', '#a45cff', '#ff7a2f', '#12b5b0'];
export const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
// n: dokunarak oynarken tahtanın kenarı, cam: kamerada (parmak ucu daha kaba olduğu için düğmeler büyük). dirs: kelimelerin gidebildiği yön sayısı. name: listede kelimenin adı yazar mı.
export const BOARDS = { kolay: { n: 6, cam: 5, k: 4, len: 5, dirs: 2, name: true, stars: [120, 190, 230] }, klasik: { n: 8, cam: 7, k: 6, len: 7, dirs: 4, name: true, stars: [180, 290, 350] }, usta: { n: 10, cam: 8, k: 7, len: 8, dirs: 8, name: false, stars: [210, 330, 400] } };
GAMES.push({ id: 'yarn', icon: 'yumak', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba', ...new Set(Object.values(WORDS).flatMap(w => Object.keys(w)))], front: true, load: root => import('./yarn3d.js').then(m => m.open(root)), modes: Object.keys(BOARDS).map(id => ({ id, stars: BOARDS[id].stars })) });
SPRITES.push('yumak');

// ---- kurallar
export const pool = (lang, max) => Object.entries(WORDS[lang] || WORDS.en).map(([pic, w]) => ({ pic, l: letters(w, lang) })).filter(o => o.l.length > 2 && o.l.length <= max && o.l.every(c => /\p{L}|ー/u.test(c)));
const mix = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// a'dan b yönüne giden düz çizginin kareleri; tahta dışına çıkmaz.
export function line(n, a, b) {
  const x = a % n, y = a / n | 0, dx = b % n - x, dy = (b / n | 0) - y; if (!dx && !dy) return [a]; const w = Math.round(Math.atan2(dy, dx) / (TAU / 8)) * TAU / 8, sx = Math.round(Math.cos(w)), sy = Math.round(Math.sin(w)), L = Math.round((dx * sx + dy * sy) / (sx * sx + sy * sy)), out = [];
  for (let i = 0; i <= L; i++) { const X = x + sx * i, Y = y + sy * i; if (X < 0 || Y < 0 || X >= n || Y >= n) break; out.push(Y * n + X); } return out;
}
// Kelimenin tahtada kaç ayrı yerde okunduğu; düz ve ters okunuş aynı yer sayılır.
export function places(G, n, w) { const seen = new Set(); for (let a = 0; a < n * n; a++) if (G[a] === w[0]) for (const [dx, dy] of DIRS) { let ok = true; const c = []; for (let i = 0; ok && i < w.length; i++) { const X = a % n + dx * i, Y = (a / n | 0) + dy * i; ok = X >= 0 && Y >= 0 && X < n && Y < n && G[Y * n + X] === w[i]; c.push(Y * n + X); } if (ok) seen.add(c.sort((p, q) => p - q).join()); } return seen.size; }
const same = (a, b) => a.length === b.length && (a.every((v, i) => v === b[i]) || a.every((v, i) => v === b[b.length - 1 - i]));
// Rastgele harfler yan yana gelip çocuğa göre olmayan bir söz oluşturmasın.
const NEVER = 'SEX PORN FUCK FUK SHIT CUNT DICK COCK TIT ASS SIK SİK AMK PIC PİÇ GÖT BOK KAK NAZI HURE FICK ARSCH KOT PUTA PUTE CUL CON BITE MERD CULO POLLA CAZZO FIGA TROIA KUT LUL PIK HOER CU PORRA FODA CAR BUCE LON DIT GUN KILL DROG'.split(' ').filter(w => w.length > 2 && w !== 'CAR').map(w => [...w]);
export function weave(words, n, dirs, bank, rnd = Math.random) {
  const list = [...words].sort((a, b) => b.l.length - a.l.length);
  for (let tries = 0; tries < 80; tries++) {
    const G = Array(n * n).fill(null), out = []; let last = -1;
    for (const w of list) {
      const spots = []; for (let d = 0; d < dirs; d++) for (let a = 0; a < n * n; a++) { const [dx, dy] = DIRS[d], x = a % n, y = a / n | 0, m = w.l.length - 1; if (x + dx * m < 0 || x + dx * m >= n || y + dy * m < 0 || y + dy * m >= n) continue; let ok = true, meet = 0; for (let i = 0; ok && i <= m; i++) { const c = G[(y + dy * i) * n + x + dx * i]; if (c === w.l[i]) meet++; else if (c) ok = false; } if (ok && meet <= 2 && meet < m) spots.push({ a, d, v: rnd() + (d !== last ? .5 : 0) + meet * .12 }); }
      if (!spots.length) break; const { a, d } = spots.reduce((p, q) => q.v > p.v ? q : p), [dx, dy] = DIRS[d], cells = w.l.map((c, i) => { const at = a + (dy * n + dx) * i; G[at] = c; return at; }); last = d; out.push({ ...w, cells });
    }
    if (out.length < list.length) continue; const solid = [...G];
    for (let f = 0; f < 60; f++) { const F = solid.map(c => c || bank[rnd() * bank.length | 0]); if (out.every(w => places(F, n, w.l) === 1) && NEVER.every(w => places(F, n, w) <= places(solid, n, w))) return { G: F, words: words.map(w => out.find(o => o.pic === w.pic)) }; }
  }
  return null;
}
// Aynı bölümde biri ötekinin içinde geçen iki kelime olmaz.
export const clash = (a, b) => { const f = a.join(''), r = b.join(''), q = [...a].reverse().join(''), v = [...b].reverse().join(''); return f.includes(r) || r.includes(f) || q.includes(r) || v.includes(f); };

// ---- kart, kapak ve düz çizim
// Yün ip: iki düğmenin çevresini saran, burgulu ilmek.
export function drawYarn(x, a, b, r, w, c) {
  const A = Math.atan2(b.y - a.y, b.x - a.x); x.save(); x.lineJoin = x.lineCap = 'round'; const loop = () => { x.beginPath(); x.arc(a.x, a.y, r, A + TAU / 4, A + TAU * .75); x.arc(b.x, b.y, r, A - TAU / 4, A + TAU / 4); x.closePath(); }; loop(); x.strokeStyle = INK; x.lineWidth = w * 1.5; x.stroke(); loop(); x.strokeStyle = c; x.lineWidth = w; x.stroke(); loop(); x.setLineDash([w * .28, w * .5]); x.lineCap = 'butt'; x.strokeStyle = '#ffffff70'; x.lineWidth = w * .72; x.stroke(); x.restore();
}
export function drawPeg(x, X, Y, r, c = null) { x.save(); x.beginPath(); x.arc(X, Y + r * .1, r, 0, TAU); x.fillStyle = '#5b3413'; x.fill(); x.beginPath(); x.arc(X, Y, r, 0, TAU); const g = x.createRadialGradient(X - r * .3, Y - r * .4, r * .1, X, Y, r); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, '#d9ab6c'); x.fillStyle = c || g; x.fill(); x.lineWidth = r * .07; x.strokeStyle = '#8a5a2a'; x.stroke(); x.restore(); }

const { stop } = Game.prototype;
Object.assign(Game.prototype, {
  // Oyundan çıkınca okunan kelime susar.
  stop() { stop.call(this); if (this.yarn_) hush(); },
  yarnBoard() { return BOARDS[this.mode?.id] || BOARDS.klasik; },
  yarnDeal(rnd = this.yarn_?.rnd || Math.random) {
    const old = this.yarn_, B = this.yarnBoard(), lang = page(), n = this.touch ? B.n : B.cam, max = Math.min(B.len, n), all = pool(lang, max), bank = all.flatMap(o => o.l), used = old?.used || new Set(); let best = null;
    for (let t = 0; !best && t < 40; t++) { let fresh = mix(all.filter(o => !used.has(o.pic)), rnd); if (fresh.length < B.k) { used.clear(); fresh = mix([...all], rnd); } const pick = []; for (const o of fresh) if (pick.length < B.k && pick.every(p => !clash(p.l, o.l))) pick.push(o); if (pick.length < B.k) { used.clear(); continue; } best = weave(pick, n, B.dirs, bank, rnd); }
    for (const w of best.words) used.add(w.pic);
    this.yarn_ = { rnd, used, lang, n, G: best.G, words: best.words.map((w, i) => ({ ...w, c: COLORS[i % COLORS.length], at: null, help: 0 })), stage: (old?.stage ?? -1) + 1, phase: 'oyna', t: 0, note: 0, no: 9, idle: 0, joy: 0, sad: 0, from: null, to: null, path: null, over: null, dwell: 0, just: null, press: null, pad: null, bad: null, tip: null };
  },
  yarnPlace() {
    const { U, W, H } = this, cam = !this.touch, wide = W > H, k = this.yarnBoard().k; let o;
    if (wide) {
      const w = Math.min(H * (cam ? .80 : .84), W * .50), bx = W * .045 + H * .02, cols = 2, rows = Math.ceil(k / 2), L = bx + w + H * .07, R = W - H * .04, cw = (R - L) / 2, top = H * .30, ch = Math.min(H * .115, (H * .50) / rows);
      o = { board: { x: bx, y: H * .135, w, h: w * .955 }, card: i => ({ x: L + (i % cols + (i === k - 1 && k % 2 ? .5 : 0) + .5) * cw, y: top + ((i / cols | 0) + .5) * ch, w: cw * .94, h: ch * .88 }), key: { x: L + H * .075, y: H * .895, r: H * .062 }, steps: { x: bx + w / 2, y: H * .105, r: H * .012 }, text: { x: bx + w / 2, y: H * .055, z: H * .044, w: w * 1.02, lines: 1 }, bot: { x: L + (R - L) * .56, y: H * .89 }, tip: true };
      o.text.x = W * .39; o.text.w = W * .50; o.steps.x = o.text.x;
    } else if (cam && H < W * 1.62) {
      // Kısa ve dik kamera ekranı (tablet): kartlar tahtanın iki yanına geçer, düğmeler büyük kalır.
      const top = U * (H > W * 1.4 ? .29 : .23), end = H - U * .31, w = Math.min(W * .66, (end - top - U * .16) / .955), h = w * .955, side = (W - w) / 2, half = Math.ceil(k / 2), ch = Math.min(U * .15, h / half * .8), y = end - h / 2;
      o = { board: { x: side, y: end - h, w, h }, card: i => { const m = i < half ? half : k - half, j = i < half ? i : i - half; return { x: i < half ? side / 2 - U * .006 : W - side / 2 + U * .006, y: y + (j - (m - 1) / 2) * Math.min(ch * 1.2, h / half), w: side * .88, h: ch }; }, key: { x: W - U * .085, y: top + U * .048, r: U * .062 }, steps: { x: W / 2, y: top + U * .10, r: U * .012 }, text: { x: W / 2, y: top + U * .035, z: U * .048, w: W - U * .36, lines: 1 }, bot: null };
    } else {
      const top = U * (H > W * 1.4 ? .29 : .23), end = H - U * (cam ? .31 : H > W * 1.5 ? .17 : .03), rows = 2, cols = Math.ceil(k / rows), free = end - top, ch = clamp(free * .085, U * .085, U * .135), w = Math.min(W * .93, (free - ch * rows - U * .16) / .955), y0 = top + U * .135, rest = free - U * .16 - ch * rows - w * .955, bot = rest > U * .20 && !cam;
      o = { board: { x: (W - w) / 2, y: end - w * .955 - Math.min(rest * .12, U * .05), w, h: w * .955 }, card: i => { const r = i / cols | 0, m = r === rows - 1 ? k - r * cols : cols, cw = W * .95 / cols; return { x: W / 2 + (i % cols - (m - 1) / 2) * cw, y: y0 + (r + .5) * ch, w: cw * .95, h: ch * .90 }; }, key: { x: W - U * .085, y: top + U * .048, r: U * .062 }, steps: { x: W / 2 - U * .06, y: top + U * .10, r: U * .012 }, text: { x: W / 2 - U * .06, y: top + U * .035, z: U * .048, w: W - U * .32, lines: 1 }, bot: bot ? { x: W / 2, y: 0 } : null };
    }
    const n = this.yarn_?.n || 8, C = o.board.w / n; return { ...o, wide, cam, n, C, cards: Array.from({ length: k }, (_, i) => ({ ...o.card(i), i })) };
  },
  // Üç boyutlu tahtada kareler sahneden, düz çizimde ölçüden gelir.
  yarnScene(P = this.yarnPlace()) { const S = this.view?.scene?.pegs ? this.view.scene : null; S?.seat(P, this.W, this.H, P.cam); return S; },
  yarnCell(i, P = this.yarnPlace(), S = this.yarnScene(P)) { const n = P.n; if (S) return S.see(i); return { x: P.board.x + (i % n + .5) * P.C, y: P.board.y + ((i / n | 0) + .5) * P.board.h / n, r: P.C * .42 }; },
  // Tahtadaki yer: kare numarası ya da null. was: şimdiki kare; sınırda titremesin diye biraz tutar.
  yarnAt(p, P = this.yarnPlace(), S = this.yarnScene(P), was = null) { const n = P.n, q = S ? S.aim(p) : { u: (p.x - P.board.x) / P.board.w, v: (p.y - P.board.y) / P.board.h }, X = q.u * n, Y = q.v * n; if (was !== null && Math.max(Math.abs(X - .5 - was % n), Math.abs(Y - .5 - (was / n | 0))) < .64) return was; const c = Math.floor(X), r = Math.floor(Y); return c < 0 || r < 0 || c >= n || r >= n ? null : r * n + c; },
  yarnTouch(p, P = this.yarnPlace()) { const k = P.key; if (Math.hypot(p.x - k.x, p.y - k.y) < k.r * 1.3) return 'ipucu'; const c = P.cards.find(c => Math.abs(p.x - c.x) < c.w / 2 && Math.abs(p.y - c.y) < c.h / 2); return c ? 'k' + c.i : null; },
  yarnSpots() { const Q = this.yarn_; if (!Q || Q.phase !== 'oyna') return []; const P = this.yarnPlace(), S = this.yarnScene(P); return [...Q.G.keys()].map(i => this.yarnCell(i, P, S)).concat(P.key); },

  yarn(dt, hands) {
    this.stars = this.mode?.stars; if (!this.yarn_) this.yarnDeal(); const Q = this.yarn_; Q.t += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt); for (const w of Q.words) if (w.at !== null) w.at += dt; if (Q.bad && (Q.bad.t += dt) > .5) Q.bad = null; if (Q.tip && (Q.tip.t += dt) > 6) Q.tip = null;
    if (Q.phase === 'son') { Q.end += dt; if (Q.end > .5 && !Q.cheer) { Q.cheer = true; this.confetti(); } if (Q.end > 3 && !this.over && !(this.ending > 0)) { if (Q.stage >= ROUND - 1) this.finish(); else this.yarnDeal(); } return; }
    if (this.ending > 0 || this.over) return; Q.idle += dt; this.yarnKeys(Q); if (Q.phase !== 'oyna') return; const h = hands.find(h => !h.lost), p = h?.l[8], P = p && this.yarnPlace(), S = p && this.yarnScene(P);
    if (this.touch) { this.yarnFinger(Q, p, P, S); return; }
    // Kamera: ilk harfte bekle, son harfe git ve yine bekle.
    const key = p && this.yarnTouch(p, P), at = p && !key ? this.yarnAt(p, P, S, typeof Q.over === 'number' ? Q.over : null) : null, now = key || at; if (now !== Q.over) { Q.over = now; Q.dwell = 0; if (now !== Q.just) Q.just = null; if (Q.from !== null && at !== null) this.yarnTo(at); } if (now === null || now === undefined) { Q.over = null; Q.dwell = 0; return; } if (now === Q.just) return;
    Q.dwell += dt / (key ? AGAIN : HOLD); if (Q.dwell < 1) return; Q.dwell = 0; Q.just = now; if (key) { this.yarnPress(key); return; } if (Q.from === null) this.yarnFrom(at); else this.yarnEnd();
  },
  // Dokunma: basılı tutup sürükle ya da önce ilk, sonra son harfe dokun.
  yarnFinger(Q, p, P, S) {
    if (p) { if (!Q.press) { const key = this.yarnTouch(p, P), at = key ? null : this.yarnAt(p, P, S); Q.press = { key, at, more: at !== null && Q.from !== null }; Q.pad = null; if (at !== null) { if (Q.press.more) this.yarnTo(at); else this.yarnFrom(at); } else if (!key) this.yarnDrop(); return; } if (Q.press.at !== null && Q.from !== null) { const at = this.yarnAt(p, P, S, Q.to); if (at !== null && at !== Q.to) { this.yarnTo(at); Q.press.moved = true; } } Q.last = { ...p }; return; }
    const s = Q.press; if (!s) return; Q.press = null; if (s.key) { this.yarnPress(s.key); return; } if (Q.from === null) return; if (Q.path.length < 2) { if (s.more) this.yarnDrop(); return; } this.yarnEnd();
  },
  yarnFrom(i) { const Q = this.yarn_; Q.from = Q.to = i; Q.path = [i]; Q.idle = 0; this.say('tick', 1); },
  yarnTo(i) { const Q = this.yarn_, L = line(Q.n, Q.from, i); Q.to = i; Q.idle = 0; if (L.length !== Q.path.length || L.at(-1) !== Q.path.at(-1)) { Q.path = L; this.say('tick', 1 + L.length * .07); } },
  yarnDrop() { const Q = this.yarn_; Q.from = Q.to = Q.path = null; },
  yarnEnd() {
    const Q = this.yarn_, L = Q.path; if (L.length < 2) { this.yarnDrop(); return; } const w = Q.words.find(w => same(w.cells, L)); this.yarnDrop();
    if (!w) { Q.bad = { path: L, t: 0 }; Q.sad = 1; this.yarnSay(L.length < 3 ? 2 : 3); this.say('miss', .4); return; } if (w.at !== null) { this.yarnSay(4); this.say('tick', .7); return; }
    w.at = 0; Q.tip = null; Q.joy = 1.4; const P = this.yarnPlace(), S = this.yarnScene(P), m = this.yarnCell(w.cells[w.cells.length >> 1], P, S); this.gain(w.help ? HELPED : FOUND, m.x, m.y); this.bestSeries = Math.max(this.bestSeries, ++this.series); for (const c of w.cells) { const p = this.yarnCell(c, P, S); this.burst(p.x, p.y, w.c, 5); } this.say('star', 1 + this.series * .03); this.yarnTell(w); this.yarnSay(5);
    if (Q.words.every(w => w.at !== null)) { Q.phase = 'son'; Q.end = 0; this.say('level'); }
  },
  yarnTell(w) { const Q = this.yarn_; if (globalThis.speechSynthesis && this.sound) speak([WORDS[Q.lang][w.pic]], Q.lang); },
  yarnSay(i) { const Q = this.yarn_; Q.note = i; Q.no = 0; },
  // Kart kelimeyi söyler. İpucu önce ilk harfi, ikinci basışta son harfi de gösterir.
  yarnPress(key) {
    const Q = this.yarn_; Q.idle = 0; if (key !== 'ipucu') { const w = Q.words[+key.slice(1)]; if (w) { Q.show = { w, t: Q.t }; this.yarnTell(w); this.say('tick', 1.2); } return; }
    const w = Q.tip && Q.tip.w.at === null ? Q.tip.w : Q.words.find(w => w.at === null && w.help) || Q.words.find(w => w.at === null); if (!w) return; w.help = Math.min(2, w.help + 1); Q.tip = { w, t: 0 }; this.yarnSay(w.help > 1 ? 7 : 6); this.say('star', .9);
  },
  // Klavye: oklar gezer, boşluk ve Enter ilk ve son harfi seçer, geri tuşu vazgeçer, i ipucu verir.
  yarnKeys(Q) {
    const L = this.yarnPad; if (!L?.length) return; this.yarnPad = null; Q.idle = 0;
    for (const K of L) { if (Q.phase !== 'oyna') return; if (K.tip) this.yarnPress('ipucu'); else if (K.back) this.yarnDrop(); else if (K.move) { if (Q.pad === null) Q.pad = Q.from ?? 0; else { const x = clamp(Q.pad % Q.n + K.move[0], 0, Q.n - 1), y = clamp((Q.pad / Q.n | 0) + K.move[1], 0, Q.n - 1); Q.pad = y * Q.n + x; } if (Q.from !== null) this.yarnTo(Q.pad); else this.say('tick', 1.1); } else if (K.go) { if (Q.pad === null) { Q.pad = 0; continue; } if (Q.from === null) this.yarnFrom(Q.pad); else this.yarnEnd(); } }
  },
  yarnWord() { const Q = this.yarn_, w = T.yarnWords; if (Q.phase === 'son') return w[8]; if (Q.no < 3) return w[Q.note]; if (Q.idle > 20) return w[9]; return Q.from !== null && !Q.press ? w[10] : w[this.touch ? 1 : 0]; },

  // ---- çizim
  yarnDraw(x, dt = .016) {
    const Q = this.yarn_; if (!Q || this.over) return; const { W, H } = this, P = this.yarnPlace(), S = this.yarnScene(P), t = this.clock, cells = Q.G.map((_, i) => this.yarnCell(i, P, S)); x.save(); x.lineCap = x.lineJoin = 'round';
    const lift = Q.G.map(() => 0), tint = Q.G.map(() => null); for (const w of Q.words) if (w.at !== null) w.cells.forEach((c, i) => { const u = (w.at - i * .06) / .5; if (u > 0) tint[c] = w.c; if (u > 0 && u < 1) lift[c] = Math.max(lift[c], Math.sin(u * Math.PI)); }); if (Q.phase === 'son') Q.G.forEach((_, i) => { const u = (Q.end - .5 - (i % Q.n + (i / Q.n | 0)) * .06) / .5; if (u > 0 && u < 1) lift[i] = Math.sin(u * Math.PI); });
    const live = Q.path || [], bad = Q.bad?.path || [], tips = Q.tip ? [Q.tip.w.cells[0], ...(Q.tip.w.help > 1 ? [Q.tip.w.cells.at(-1)] : [])] : [], loops = Q.words.filter(w => w.at !== null).map(w => ({ a: w.cells[0], b: w.cells.at(-1), c: w.c })), next = Q.words.find(w => w.at === null)?.c || '#fff'; if (live.length) loops.push({ a: live[0], b: live.at(-1), c: '#ffffff', live: true }); if (bad.length) loops.push({ a: bad[0], b: bad.at(-1), c: '#ff3048', live: true, shake: Math.sin(Q.bad.t * 50) * (1 - Q.bad.t * 2) });
    if (S) { const art = S.render({ Q, lift, tint, live, bad, tips, loops, next, t, dt, cam: P.cam }); x.globalAlpha = P.cam ? .88 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.yarnFlat(x, P, cells, { lift, tint, live, bad, tips, loops });
    const z = (i, up) => (S ? S.see(i, up) : { ...cells[i], y: cells[i].y - up * P.C * .2 }); Q.G.forEach((c, i) => { const p = z(i, lift[i]), on = live.includes(i), big = on ? 1.12 : 1; if (on || tint[i] || tips.includes(i)) drawLetter(x, c, p.x, p.y, p.r * 1.12 * big); else { x.font = `900 ${p.r * 1.22}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = '#fff4dc'; x.lineWidth = p.r * .16; x.strokeText(c, p.x, p.y + p.r * .05); x.fillStyle = '#3a1c08'; x.fillText(c, p.x, p.y + p.r * .05); } });
    const ring = (i, c, k = 1.06) => { const p = cells[i]; for (const [s, w] of [[INK, .24], [c, .13]]) { x.strokeStyle = s; x.lineWidth = p.r * w; x.beginPath(); x.arc(p.x, p.y, p.r * k, 0, TAU); x.stroke(); } }; for (const i of tips) ring(i, '#ffe14d', 1.12 + .08 * Math.sin(t * 7)); if (Q.pad !== null && Q.phase === 'oyna') ring(Q.pad, '#5de8ff', 1.1);
    // Kelime kartları
    for (const C of P.cards) {
      const w = Q.words[C.i], done = w.at !== null, u = done ? clamp(w.at / .35, 0, 1) : 0, pop = 1 + Math.sin(u * Math.PI) * .10, X = C.x, Y = C.y, cw = C.w * pop, ch = C.h * pop, hot = Q.tip?.w === w || Q.over === 'k' + C.i || Q.show?.w === w && Q.t - Q.show.t < .4; x.beginPath(); x.roundRect(X - cw / 2, Y - ch / 2, cw, ch, ch * .30); x.fillStyle = done ? w.c : '#fff8ea'; x.fill(); x.lineWidth = ch * (hot ? .10 : .055); x.strokeStyle = hot ? '#ffd23a' : done ? '#fff' : '#8a5a2a'; x.stroke();
      const slim = cw < ch * 1.7, s = slim ? ch * .58 : Math.min(ch * .84, cw * .42), im = sprite(w.pic); if (im) { if (slim) x.drawImage(im, X - s / 2, Y - ch * .46, s, s); else x.drawImage(im, X - cw / 2 + ch * .08, Y - s / 2, s, s); } const name = this.yarnBoard().name || done, str = name ? w.l.join('') : w.l[0] + (slim ? '•' : ' _').repeat(w.l.length - 1), left = slim ? X - cw * .46 : X - cw / 2 + ch * .12 + s, room = slim ? cw * .92 : cw - s - ch * .28, low = slim ? Y + ch * .29 : Y; let q = ch * (slim ? .32 : .40); x.font = `800 ${q}px ${FONT}`; const wide = x.measureText(str).width || 1; if (wide > room) { q *= room / wide; x.font = `800 ${q}px ${FONT}`; } x.textAlign = 'center'; x.textBaseline = 'middle'; if (done) { x.strokeStyle = INK; x.lineWidth = q * .22; x.strokeText(str, left + room / 2, low); } x.fillStyle = done ? '#fff' : '#3a1c08'; x.fillText(str, left + room / 2, low);
      if (done) { const r = ch * (slim ? .15 : .20), cx = X + cw / 2 - r * .7, cy = Y - ch / 2 + r * .5; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = '#1fae54'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .28; x.stroke(); x.beginPath(); x.moveTo(cx - r * .45, cy); x.lineTo(cx - r * .1, cy + r * .38); x.lineTo(cx + r * .48, cy - r * .36); x.stroke(); }
    } 
    const k = P.key, calm = Q.idle > 20 ? 1 + .07 * Math.sin(t * 6) : 1; x.beginPath(); x.arc(k.x, k.y, k.r * calm, 0, TAU); x.fillStyle = Q.over === 'ipucu' ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = k.r * .1; x.stroke(); this.pourIcon(x, 'ipucu', k.x, k.y, k.r * .52);
    if (P.cam && Q.over !== null && Q.dwell > .04) { const c = Q.over === 'ipucu' ? k : typeof Q.over === 'number' ? cells[Q.over] : { ...P.cards[+Q.over.slice(1)], r: P.cards[0].h * .5 }; if (c) this.hogsArc(x, c, c.r * 1.25, Q.dwell, c.r * 2); }
    const L = P.steps; for (let i = 0; i < ROUND; i++) { x.beginPath(); x.arc(L.x + (i - (ROUND - 1) / 2) * L.r * 3.4, L.y, L.r * (i === Q.stage ? 1.35 : 1), 0, TAU); x.fillStyle = i < Q.stage || Q.phase === 'son' && i === Q.stage ? '#5dff8a' : i === Q.stage ? '#ffd23a' : '#ffffff90'; x.fill(); x.strokeStyle = INK; x.lineWidth = L.r * .45; x.stroke(); }
    boardText(x, this.yarnWord(), P.text, Q.phase === 'son' ? '#ffe14d' : '#fff'); x.restore();
  },
  yarnFlat(x, P, cells, { lift, tint, live, tips, loops }) {
    const { W, H } = this, B = P.board, e = P.C * .18; if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6b4a8f'); g.addColorStop(1, '#2f5a6a'); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.globalAlpha = P.cam ? .72 : 1; x.beginPath(); x.roundRect(B.x - e, B.y - e, B.w + e * 2, B.h + e * 2, P.C * .3); x.fillStyle = '#a8743f'; x.fill(); x.strokeStyle = '#54301a'; x.lineWidth = P.C * .1; x.stroke(); x.globalAlpha = 1;
    cells.forEach((p, i) => drawPeg(x, p.x, p.y - lift[i] * P.C * .2, p.r, live.includes(i) ? '#8a6cff' : tint[i] || (tips.includes(i) ? '#ffcf3a' : null))); for (const l of loops) drawYarn(x, cells[l.a], cells[l.b], P.C * .44, P.C * .10, l.c);
  },
});
