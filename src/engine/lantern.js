// Harf Fenerleri: gece bahçesindeki cam fenerlere harf konur, gizli kelime ışıklardan bulunur.
// Doğru yerdeki harfin feneri altın yanar (yıldız), kelimede olup yeri başka olanınki mavi yanar (iki yönlü ok), kelimede olmayanınki sönük kalır.
// Harfler küçük bir tepsiden seçilir. Kelimede olmadığı öğrenilen harf bir daha konamaz, böylece deneme boşa gitmez. Üç boyutlu bahçe lantern3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import { boardText } from './checkers.js';
import { LANGS, WORDS } from './lingo.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .75, AGAIN = 1.3, STEP = .26;
const page = () => { const l = (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2); return LANGS.includes(l) ? l : 'en'; };
export const ROUND = 5, TRIES = 6, FOUND = 60, SPARE = 10, HELP = 15, GOLD = 2, BLUE = 1, DARK = 0;
// len: kelimenin boyu, tray: tepsideki harf sayısı, clue: resmin gölgesi kaçıncı denemeden sonra ayda görünür. keep: bulunan harf yerinde kalır.
export const NIGHTS = { kolay: { len: [3, 4], tray: 6, clue: 0, keep: true, stars: [220, 360, 440] }, klasik: { len: [4, 5], tray: 9, clue: 3, stars: [160, 280, 370] }, usta: { len: [5, 7], tray: 12, clue: 9, stars: [130, 250, 340] } };
GAMES.push({ id: 'lantern', icon: 'harf-feneri', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba', ...new Set(Object.values(WORDS).flatMap(w => Object.keys(w)))], front: true, load: root => import('./lantern3d.js').then(m => m.open(root)), modes: Object.keys(NIGHTS).map(id => ({ id, stars: NIGHTS[id].stars })) });
SPRITES.push('harf-feneri');

// ---- kurallar
export const letters = (word, lang) => [...word.normalize('NFC').toLocaleUpperCase(lang)];
// Dildeki uygun kelimeler: tek parça, istenen boyda. Az kelimeli dilde aralık genişler (Vietnamca ve Japonca kelimeler kısadır).
export function pool(lang, id) {
  const all = Object.entries(WORDS[lang] || WORDS.en).map(([pic, w]) => ({ pic, l: letters(w, lang) })).filter(o => o.l.every(c => /\p{L}|ー/u.test(c)) && o.l.length > 1 && o.l.length < 9); let [a, b] = NIGHTS[id].len; if (lang === 'vi' || lang === 'ja') { a--; b -= id === 'usta' ? 1 : 0; b = Math.max(a + 1, id === 'kolay' ? 3 : b); }
  for (; ;) { const o = all.filter(w => w.l.length >= a && w.l.length <= b); if (o.length >= 10 || a < 2 && b > 8) return o; if (id === 'usta') a--; else b++; }
}
// Önce doğru yerdekiler, sonra kalan harflerden yeri başka olanlar; aynı harf kelimedeki sayısından çok yanmaz.
export function judge(word, guess) { const left = {}, m = guess.map((c, i) => { if (word[i] === c) return GOLD; left[word[i]] = (left[word[i]] || 0) + 1; return DARK; }); return m.map((v, i) => v ? v : left[guess[i]] > 0 ? (left[guess[i]]--, BLUE) : DARK); }
// Harf başına bilinen en iyi ışık.
export function known(rows) { const o = new Map(); for (const { l, m } of rows) l.forEach((c, i) => o.set(c, Math.max(o.get(c) ?? 0, m[i]))); return o; }
export function tray(word, bank, size, rnd = Math.random) { const o = [...new Set(word)], more = [...new Set(bank)].filter(c => !o.includes(c)); size = Math.max(size, o.length + 2); while (o.length < size && more.length) o.push(more.splice(rnd() * more.length | 0, 1)[0]); for (let i = o.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [o[i], o[j]] = [o[j], o[i]]; } return o; }

// ---- kart, kapak ve düz çizim
export const GLOW = ['#46507e', '#4fc3ff', '#ffc42e'];
export function drawLantern(x, X, Y, s, mark = null, c = '', lit = 1) {
  x.save(); x.translate(X, Y); x.lineJoin = x.lineCap = 'round'; x.lineWidth = s * .05; x.strokeStyle = INK; if (mark && lit > 0) { const g = x.createRadialGradient(0, 0, s * .2, 0, 0, s * .85); g.addColorStop(0, GLOW[mark] + 'b0'); g.addColorStop(1, GLOW[mark] + '00'); x.globalAlpha = lit; x.fillStyle = g; x.fillRect(-s, -s, s * 2, s * 2); x.globalAlpha = 1; }
  x.beginPath(); x.arc(0, -s * .47, s * .10, Math.PI, TAU); x.stroke(); x.beginPath(); x.roundRect(-s * .36, -s * .36, s * .72, s * .74, s * .22); x.fillStyle = mark && lit > .5 ? GLOW[mark] : mark === DARK ? '#2b3054' : '#7f8fc0'; x.fill(); x.stroke(); x.fillStyle = '#ffffff55'; x.beginPath(); x.roundRect(-s * .28, -s * .26, s * .09, s * .46, s * .045); x.fill();
  x.fillStyle = '#b8782c'; for (const y of [-s * .44, s * .32]) { x.beginPath(); x.roundRect(-s * .27, y, s * .54, s * .13, s * .05); x.fill(); x.stroke(); } if (c) drawLetter(x, c, 0, 0, s * .52, mark === DARK && lit > .5); x.restore();
}
export function drawLetter(x, c, X, Y, z, dim) { x.font = `900 ${z}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = z * .20; x.strokeText(c, X, Y + z * .05); x.fillStyle = dim ? '#aab2d8' : '#fff'; x.fillText(c, X, Y + z * .05); }
// Işığın rengi görülmese de anlaşılsın: altında yıldız ya da iki yönlü ok.
export function drawSign(x, mark, X, Y, r) {
  if (!mark) return; x.save(); x.translate(X, Y); x.lineJoin = x.lineCap = 'round'; x.beginPath(); if (mark === GOLD) { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); } else { const a = r * 1.15, b = r * .28; for (const [px, py] of [[-a, 0], [-a * .35, -r * .8], [-a * .35, -b], [a * .35, -b], [a * .35, -r * .8], [a, 0], [a * .35, r * .8], [a * .35, b], [-a * .35, b], [-a * .35, r * .8]]) x.lineTo(px, py); x.closePath(); }
  x.strokeStyle = INK; x.lineWidth = r * .5; x.stroke(); x.fillStyle = mark === GOLD ? '#ffe14d' : '#8fe0ff'; x.fill(); x.restore();
}

Object.assign(Game.prototype, {
  lanternNight() { return NIGHTS[this.mode?.id] || NIGHTS.klasik; },
  lanternDeal(rnd = this.lantern_?.rnd || Math.random) {
    const old = this.lantern_, lang = page(), id = this.mode?.id in NIGHTS ? this.mode.id : 'klasik', bag = old?.bag || pool(lang, id); if (!old) for (let i = bag.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; }
    const { pic, l } = bag.pop(), bank = Object.values(WORDS[lang]).flatMap(w => letters(w, lang)).filter(c => /\p{L}|ー/u.test(c));
    this.lantern_ = { bag, rnd, stage: (old?.stage ?? -1) + 1, word: l, pic, rows: [], cur: l.map(() => null), lock: new Set(), tray: tray(l, bank, this.lanternNight().tray, rnd), phase: 'oyna', t: 0, note: 0, no: 9, joy: 0, sad: 0, idle: 0, helps: 0, over: null, dwell: 0, just: null, press: null, pad: null, put: [] };
  },
  lanternPlace() {
    const { U, W, H } = this, Q = this.lantern_, cam = !this.touch, wide = W > H, n = Q?.word.length || 4, N = Q?.tray.length || 9, squat = !wide && (cam || H < W * 1.75), R = squat ? 3 : TRIES - 1; let o;
    if (wide) {
      const s = Math.min(H * .175, W * .50 / n), q = Math.min(H * .092, W * .46 / n), cols = Math.ceil(N / 2), z = Math.min(H * .128, W * .38 / cols), tx = W * .780, X = W * .312;
      o = { s, q, X, big: H * .655, past: i => H * .50 - (i + .1) * q * .99, z, tile: i => ({ x: tx + (i % cols - (cols - 1) / 2) * z, y: H * .555 + (i / cols | 0) * z }), keys: [tx, H * .825, H * .062], moon: { x: W * .690, y: H * .27, r: H * .135 }, bot: { x: W * .875, y: H * .385, s: H * .125 }, steps: { x: X, y: H * (cam ? .795 : .815), r: H * .013 }, text: { x: X, y: H * (cam ? .86 : .90), z: H * .046, w: W * .54, lines: 1 } };
    } else if (squat) {
      // Kamerada ve kısa ekranda ay eski sıraların soluna geçer, son üç deneme görünür; harfler ve düğmeler büyük kalır.
      const top = U * (H > W * 1.4 ? .27 : .23), end = H - U * (cam ? .31 : .05), rows = N > 6 ? 2 : 1, all = 1.03 + rows * .19, k = Math.min(1.12, (end - top) / (U * all)), u = U * k, gap = (end - top - u * all) / 4, cols = Math.ceil(N / rows), y = v => top + v * u, s = Math.min(u * .205, W * .92 / n), q = Math.min(u * .118, W * .62 / n), z = Math.min(u * .185, W * .95 / cols);
      o = { s, q, X: W / 2, OX: W * .62, big: y(.66) + gap * 2, past: i => y(.495) + gap * 2 - (i + .1) * q * .97, z, tile: i => ({ x: W / 2 + (i % cols - (cols - 1) / 2) * z, y: y(.88) + gap * 3 + (i / cols | 0) * z }), keys: [W / 2, y(.90 + rows * .19) + gap * 3.5, u * .078], moon: { x: W * .155, y: y(.36) + gap, r: Math.min(u * .13, W * .125) }, bot: null, steps: { x: W / 2, y: y(.135), r: U * .013 }, text: { x: W / 2, y: y(.06), z: Math.max(u * .052, U * .040), w: W * .94, lines: 1 } };
    } else {
      // Dik ekran: parçaların boyu, kalan yere sığacak kadar küçülür. Kamerada kayıt düğmesi altta kalır.
      const top = U * (H > W * 1.4 ? .29 : .23), end = H - U * (cam ? .31 : .05), k = Math.min(1, (end - top) / (U * 1.93)), u = U * k, slack = (end - top - u * 1.93) / 4, cols = N > 9 ? 6 : N > 6 ? 5 : N, y = v => top + v * u, s = Math.min(u * .205, W * .92 / n), q = Math.min(u * .113, W * .86 / n), z = Math.min(u * .152, W * .94 / cols);
      o = { s, q, X: W / 2, big: y(1.20) + slack * 2, past: i => y(1.02) + slack * 2 - (i + .1) * q * .97, z, tile: i => ({ x: W / 2 + (i % cols - (cols - 1) / 2) * z, y: y(1.45) + slack * 3 + (i / cols | 0) * z }), keys: [W / 2, y(1.83) + slack * 3.6, u * .072], moon: { x: W / 2 + u * .19, y: y(.30) + slack, r: u * .115 }, bot: { x: W / 2 - u * .19, y: y(.31) + slack, s: u * .125 }, steps: { x: W / 2, y: y(.135) + slack * .5, r: u * .013 }, text: { x: W / 2, y: y(.06) + slack * .3, z: Math.max(u * .052, U * .034), w: W * .94, lines: 1 } };
    }
    const [kx, ky, r] = o.keys, slot = i => ({ x: o.X + (i - (n - 1) / 2) * o.s, y: o.big, r: o.s * .46 });
    return { ...o, n, R, wide, cam, slot, old: (row, i) => ({ x: (o.OX || o.X) + (i - (n - 1) / 2) * o.q, y: o.past(row) }), tiles: Array.from({ length: N }, (_, i) => ({ ...o.tile(i), r: o.z * .46, i })), keys: ['sil', 'yak', 'ipucu'].map((k, j) => ({ k, x: kx + (j - 1) * r * 3.1, y: ky, r: k === 'yak' ? r * 1.22 : r })) };
  },
  // Dokunulan yer: 'h' + tepsideki harf, 'f' + fener, 'k' + düğme ya da null.
  lanternAt(p, P = this.lanternPlace()) {
    for (const k of P.keys) if (Math.hypot(p.x - k.x, p.y - k.y) < k.r * 1.25) return 'k' + k.k; for (const t of P.tiles) if (Math.max(Math.abs(p.x - t.x), Math.abs(p.y - t.y)) < P.z * .5) return 'h' + t.i; for (let i = 0; i < P.n; i++) { const f = P.slot(i); if (Math.max(Math.abs(p.x - f.x), Math.abs(p.y - f.y)) < P.s * .5) return 'f' + i; } return null;
  },
  lanternFull() { return this.lantern_.cur.every(Boolean); },
  lanternOut(c) { return known(this.lantern_.rows).get(c) === DARK; },
  lanternSpots() { const Q = this.lantern_; if (!Q || Q.phase !== 'oyna') return []; const P = this.lanternPlace(); return [...P.tiles.filter(t => !this.lanternOut(Q.tray[t.i])), ...Q.cur.map((c, i) => c && !Q.lock.has(i) ? P.slot(i) : null).filter(Boolean), ...P.keys]; },

  lantern(dt, hands) {
    this.stars = this.mode?.stars; if (!this.lantern_) this.lanternDeal(); const Q = this.lantern_; Q.t += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt);
    if (Q.phase === 'yan') { const was = Q.lit; Q.lit += dt / STEP; for (let i = Math.floor(was); i < Math.min(Q.word.length, Math.floor(Q.lit)); i++) this.lanternLight(i); if (Q.lit > Q.word.length + 2) this.lanternNext(); return; }
    if (Q.phase === 'son') { Q.end += dt; if (Q.won && Q.end > .3 && !Q.cheer) { Q.cheer = true; this.confetti(); } if (Q.end > (Q.won ? 3 : 4) && !this.over && !(this.ending > 0)) { if (Q.stage >= ROUND - 1) this.finish(); else this.lanternDeal(); } return; }
    if (this.ending > 0 || this.over) return; Q.idle += dt; this.lanternKeys(Q); if (Q.phase !== 'oyna') return; const h = hands.find(h => !h.lost), at = h ? this.lanternAt(h.l[8]) : null;
    if (this.touch) { if (h) { if (!Q.press) { Q.press = { at }; Q.pad = null; } if (at !== Q.press.at) Q.press.at = null; Q.over = Q.press.at; } else if (Q.press) { const a = Q.press.at; Q.press = null; Q.over = null; if (a) this.lanternDo(a); } return; }
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; if (at !== Q.just) Q.just = null; } if (at === null || !this.lanternCan(at)) { Q.dwell = 0; return; }
    Q.dwell += dt / (at === Q.just ? AGAIN : HOLD); if (Q.dwell >= 1) { Q.dwell = 0; Q.just = at; this.lanternDo(at); }
  },
  lanternCan(a) { const Q = this.lantern_, i = +a.slice(1); if (a[0] === 'h') return !this.lanternFull() && !this.lanternOut(Q.tray[i]); if (a[0] === 'f') return Q.cur[i] && !Q.lock.has(i); return a === 'kyak' ? this.lanternFull() : a === 'ksil' ? Q.cur.some((c, i) => c && !Q.lock.has(i)) : true; },
  // Klavye: harfler yazılır, geri tuşu siler, Enter yakar. Oklarla tepside ve düğmelerde gezilir, boşluk seçer.
  lanternKeys(Q) {
    const L = this.lanternPad; if (!L?.length) return; this.lanternPad = null; Q.idle = 0; const N = Q.tray.length, P = this.lanternPlace(), all = [...P.tiles.map(t => ({ ...t, a: 'h' + t.i })), ...P.keys.map(k => ({ ...k, a: 'k' + k.k }))];
    for (const K of L) {
      if (Q.phase !== 'oyna') return; if (K.back) this.lanternDo('ksil'); else if (K.letter) { const i = Q.tray.indexOf(letters(K.letter, page())[0]); if (i >= 0) this.lanternDo('h' + i); } else if (K.go) this.lanternDo(Q.pad === null ? 'kyak' : all[Q.pad].a);
      else if (K.move) { if (Q.pad === null) Q.pad = 0; else { const p = all[Q.pad], [mx, my] = K.move; let best = null; all.forEach((q, i) => { const dx = q.x - p.x, dy = q.y - p.y, f = dx * mx + dy * my, side = Math.abs(dx * my) + Math.abs(dy * mx); if (f > P.z * .3) { const c = f + side * 2; if (!best || c < best.c) best = { c, i }; } }); if (best) Q.pad = best.i; } this.say('tick', 1.1); }
    } if (Q.pad >= N + 3) Q.pad = null;
  },
  lanternSay(i) { const Q = this.lantern_; Q.note = i; Q.no = 0; },
  lanternDo(a) {
    const Q = this.lantern_, i = +a.slice(1); Q.idle = 0;
    if (a[0] === 'h') { const c = Q.tray[i]; if (this.lanternOut(c)) { this.lanternSay(5); this.say('miss', .4); return; } const f = Q.cur.indexOf(null); if (f < 0) { this.lanternSay(2); this.say('tick', .8); return; } Q.cur[f] = c; Q.put[f] = Q.t; this.say('tick', 1 + f * .08); return; }
    if (a[0] === 'f') { if (Q.cur[i] && !Q.lock.has(i)) { Q.cur[i] = null; this.say('tick', .7); } return; }
    if (a === 'ksil') { for (let j = Q.cur.length - 1; j >= 0; j--) if (Q.cur[j] && !Q.lock.has(j)) { Q.cur[j] = null; this.say('tick', .7); return; } return; }
    if (a === 'kyak') { if (!this.lanternFull()) { this.lanternSay(1); this.say('miss', .4); return; } Q.phase = 'yan'; Q.lit = 0; Q.marks = judge(Q.word, Q.cur); Q.over = null; Q.press = null; this.say('whoosh', 1.2); return; }
    // İpucu bir harfi yerine koyar. Son bilinmeyen fener oyuncuya kalır.
    const gap = Q.word.map((_, j) => j).filter(j => !Q.lock.has(j)); if (gap.length < 2) { this.lanternSay(6); this.say('tick', .8); return; } const got = new Set(Q.rows.flatMap(r => r.m.map((m, j) => m === GOLD ? j : -1))), j = gap.find(j => !got.has(j)) ?? gap[0]; Q.cur[j] = Q.word[j]; Q.lock.add(j); Q.put[j] = Q.t; Q.helps++; this.lanternSay(7); this.say('star');
  },
  lanternLight(i) { const Q = this.lantern_, m = Q.marks[i], p = this.lanternPlace().slot(i); if (m === GOLD) { this.burst(p.x, p.y, '#ffc42e', 16); this.say('star', 1 + i * .1); } else this.say(m ? 'pop' : 'tick', m ? 1.1 : .5); },
  lanternNext() {
    const Q = this.lantern_, won = Q.marks.every(m => m === GOLD); Q.rows.push({ l: [...Q.cur], m: Q.marks, at: Q.t }); if (won || Q.rows.length >= TRIES) { this.lanternDone(won); return; } const { keep, clue } = this.lanternNight();
    if (keep) Q.marks.forEach((m, i) => { if (m === GOLD) Q.lock.add(i); }); Q.cur = Q.word.map((c, i) => Q.lock.has(i) ? c : null); Q.phase = 'oyna'; Q.just = null; const n = Q.marks.filter(Boolean).length; if (n) Q.joy = .8; this.lanternSay(Q.rows.length === clue ? 8 : n ? 3 : 4);
  },
  lanternDone(won) { const Q = this.lantern_; Q.phase = 'son'; Q.end = 0; Q.won = won; if (won) { const p = this.lanternPlace(); this.gain(Math.max(20, FOUND + (TRIES - Q.rows.length) * SPARE - Q.helps * HELP), p.X, p.big - p.s * .7); this.bestSeries = Math.max(this.bestSeries, ++this.series); Q.joy = 9; this.say('level'); } else { this.series = 0; Q.sad = 2; Q.cur = [...Q.word]; this.say('miss', .6); } },
  lanternWord() { const Q = this.lantern_, w = T.lanternWords; if (Q.phase === 'son') return w[Q.won ? 9 : 10]; if (Q.no < 3.2) return w[Q.note]; return Q.phase === 'oyna' && this.lanternFull() ? w[2] : Q.rows.length && Q.idle > 7 ? w[11] : w[this.touch ? 1 : 0]; },
  // Aydaki resim: kolayda baştan gölge, ortada üç denemeden sonra; kelime bitince renkli.
  lanternMoon() { const Q = this.lantern_; return Q.phase === 'son' ? 2 : Q.rows.length >= this.lanternNight().clue ? 1 : 0; },
  // Büyük sıradaki fenerin ışığı: null konmadı, yoksa yanan ışık.
  lanternMark(i) { const Q = this.lantern_; if (Q.phase === 'yan') return Q.lit >= i ? Q.marks[i] : null; if (Q.phase === 'son') return Q.won ? GOLD : null; return Q.lock.has(i) ? GOLD : null; },

  // ---- çizim
  lanternDraw(x, dt = .016) {
    const Q = this.lantern_; if (!Q || this.over) return; const { W, H, U } = this, P = this.lanternPlace(), t = this.clock, cam = P.cam, S = this.view?.scene?.pin ? this.view.scene : null, K = known(Q.rows); x.save(); x.lineCap = x.lineJoin = 'round';
    const sway = (X, y, k = 1) => Math.sin(t * 1.3 + X * .006 + y * .01) * .045 * k, row = Q.cur.map((c, i) => { const m = this.lanternMark(i), a = Q.put[i] === undefined ? 1 : Math.min(1, (Q.t - Q.put[i]) * 5), on = Q.phase === 'yan' ? Math.min(1, Math.max(0, Q.lit - i)) : 1; return { ...P.slot(i), s: P.s, c, m, on, pop: Q.phase === 'yan' ? Math.sin(Math.PI * on) * .14 : c ? Math.sin(Math.PI * a) * .12 : 0, a: sway(i * 90, 0) }; });
    if (Q.phase === 'son' && Q.won) row.forEach((r, i) => { r.y -= Math.abs(Math.sin(Math.min(Q.end * 5 - i * .35, Math.PI * 3) * (Q.end * 5 > i * .35))) * P.s * .13; });
    const list = Q.phase === 'son' && Q.won ? Q.rows.slice(0, -1) : Q.rows, past = list.slice(-P.R).reverse().flatMap((r, j) => r.l.map((c, i) => ({ ...P.old(j, i), s: P.q, c, m: r.m[i], on: 1, pop: 0, a: sway(i * 60, j * 80, .7) })));
    if (S) { const art = S.render({ row, past, rows: Math.min(P.R, list.length), P, W, H, U, cam, moon: this.lanternMoon(), Q, t, dt }); x.globalAlpha = cam ? .92 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.lanternFlat(x, row, past, P, list.length);
    for (const r of [...past, ...row]) { if (r.c) { const z = r.s * (1 + r.pop), X = r.x + Math.sin(r.a) * r.s * -.5; drawLetter(x, r.c, X, r.y, z * .50, r.m === DARK && r.on > .5); if (r.m && r.on > .5) drawSign(x, r.m, X, r.y + z * (r.s === P.s ? .44 : .40), z * .115); } }
    // Ayda resim
    const m = P.moon, look = this.lanternMoon(), im = look && sprite(Q.pic), big = Q.phase === 'son' ? 1 + .12 * Math.sin(Math.min(1, Q.end * 2) * Math.PI) : 1; if (look && im) { const z = m.r * 1.32 * big; x.drawImage(look === 2 ? im : this.lanternShade(im, Q.pic), m.x - z / 2, m.y - z / 2, z, z); } else drawLetter(x, '?', m.x, m.y, m.r * 1.05);
    // Tepsi
    P.tiles.forEach((T, i) => { const c = Q.tray[i], k = K.get(c), out = k === DARK, on = Q.over === 'h' + i, z = P.z * .44; x.globalAlpha = out ? .42 : 1; x.beginPath(); x.roundRect(T.x - z, T.y - z, z * 2, z * 2, z * .42); x.fillStyle = out ? '#262a45' : on ? '#7d5cf0' : k === GOLD ? '#a86a00' : k === BLUE ? '#12629a' : '#3b2a86'; x.fill(); x.lineWidth = z * .11; x.strokeStyle = out ? '#6b7096' : k ? GLOW[k] : '#fff'; x.stroke(); drawLetter(x, c, T.x, T.y - (k && !out ? z * .12 : 0), z * 1.12, out); if (!out) drawSign(x, k, T.x, T.y + z * .74, z * .22); x.globalAlpha = 1; });
    const full = this.lanternFull(); for (const k of P.keys) { const yak = k.k === 'yak', r = k.r * (yak && full && Q.phase === 'oyna' ? 1 + .05 * Math.sin(t * 7) : 1); x.globalAlpha = yak && !full ? .55 : 1; x.beginPath(); x.arc(k.x, k.y, r, 0, TAU); x.fillStyle = yak && full ? '#f0a000' : Q.over === 'k' + k.k ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .1; x.stroke(); if (yak) this.lanternFlame(x, k.x, k.y, r * .62); else if (k.k === 'ipucu') this.pourIcon(x, 'ipucu', k.x, k.y, r * .52); else { const q = r * .5; x.lineWidth = r * .13; x.beginPath(); x.moveTo(k.x - q * 1.15, k.y); x.lineTo(k.x - q * .4, k.y - q * .75); x.lineTo(k.x + q, k.y - q * .75); x.lineTo(k.x + q, k.y + q * .75); x.lineTo(k.x - q * .4, k.y + q * .75); x.closePath(); x.moveTo(k.x, k.y - q * .3); x.lineTo(k.x + q * .6, k.y + q * .3); x.moveTo(k.x + q * .6, k.y - q * .3); x.lineTo(k.x, k.y + q * .3); x.stroke(); } x.globalAlpha = 1; }
    const all = a => a[0] === 'h' ? P.tiles[+a.slice(1)] : a[0] === 'f' ? P.slot(+a.slice(1)) : P.keys.find(k => 'k' + k.k === a); if (Q.pad !== null && Q.phase === 'oyna') { const p = [...P.tiles, ...P.keys][Q.pad]; if (p) for (const [c, w] of [[INK, .2], ['#ffe14d', .11]]) { x.strokeStyle = c; x.lineWidth = p.r * w; x.beginPath(); x.arc(p.x, p.y, p.r * 1.2, 0, TAU); x.stroke(); } }
    if (cam && Q.over && Q.dwell > .04) { const p = all(Q.over); this.hogsArc(x, p, p.r * 1.2, Q.dwell, p.r * 1.6); }
    const L = P.steps; for (let i = 0; i < ROUND; i++) { x.beginPath(); x.arc(L.x + (i - (ROUND - 1) / 2) * L.r * 3.4, L.y, L.r * (i === Q.stage ? 1.35 : 1), 0, TAU); x.fillStyle = i < Q.stage || Q.phase === 'son' && i === Q.stage ? '#5dff8a' : i === Q.stage ? '#ffd23a' : '#ffffff70'; x.fill(); x.strokeStyle = INK; x.lineWidth = L.r * .45; x.stroke(); }
    boardText(x, this.lanternWord(), P.text, Q.phase === 'son' && Q.won ? '#ffe14d' : '#fff'); x.restore();
  },
  lanternFlame(x, X, Y, r) { x.save(); x.translate(X, Y); x.beginPath(); x.moveTo(0, -r); x.bezierCurveTo(r * .9, -r * .1, r * .75, r * .85, 0, r * .85); x.bezierCurveTo(-r * .75, r * .85, -r * .9, -r * .1, 0, -r); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.moveTo(0, -r * .2); x.bezierCurveTo(r * .45, r * .25, r * .35, r * .65, 0, r * .65); x.bezierCurveTo(-r * .35, r * .65, -r * .45, r * .25, 0, -r * .2); x.fillStyle = '#ff9a1f'; x.fill(); x.restore(); },
  // Resmin gölgesi bir kez hazırlanır.
  lanternShade(im, pic) { const M = this.lanternShades ||= {}; if (M[pic]) return M[pic]; const c = document.createElement('canvas'); c.width = c.height = 256; const y = c.getContext('2d'); y.drawImage(im, 0, 0, 256, 256); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#3a3f7a'; y.fillRect(0, 0, 256, 256); return M[pic] = c; },
  lanternFlat(x, row, past, P, n) {
    const { W, H } = this; if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#141a4a'); g.addColorStop(.7, '#2b3f7a'); g.addColorStop(1, '#1d4a4a'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    x.strokeStyle = '#8a6a48'; x.lineWidth = P.s * .03; for (let j = -1; j < Math.min(P.R, n); j++) { const s = j < 0 ? P.s : P.q, y = (j < 0 ? P.big : P.past(j)) - s * .57, w = P.n * s * .55, C = j < 0 ? P.X : P.OX || P.X; x.beginPath(); x.moveTo(C - w, y); x.quadraticCurveTo(C, y + s * .06, C + w, y); x.stroke(); }
    const m = P.moon; x.beginPath(); x.arc(m.x, m.y, m.r, 0, TAU); x.fillStyle = '#fff3c4'; x.fill(); for (const r of [...past, ...row]) drawLantern(x, r.x, r.y, r.s * (1 + r.pop), r.m, '', r.on);
  },
});
