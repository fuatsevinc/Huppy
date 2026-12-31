// Boşluktaki robot: resim karelere ayrılıp karışır, bir kare eksiktir ve orada robot durur. Kareler yalnızca robotun durduğu boşluğa kayar.
// Kurallar nook-rules.js'te. Süre ve can yoktur; geri almak bedavadır, ampul sıradaki kareyi gösterir, küçük resim hep yandadır.
// Üç boyutlu masa nook3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './pour.js';   // düğme resimleri
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { pixel } from './shield.js';
import { crop, scene } from './jigsaw.js';
import { square, wide as cover } from '../data/resimler.js';
import { mix, path, right, shift, solve, solved, taps } from './nook-rules.js';
import { T, fill } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .55, PRESS = .9, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const BASE = 20, BEST = 30, ROUNDS = 3, LOOK = 1.9, HELP = 2;
// a, b: enine ve boyuna kare, mix: karıştırma adımı, own: ipucunun kendiliğinden geldiği süre.
export const MIXES = { kolay: { a: 3, b: 2, mix: 14, own: 12 }, orta: { a: 3, b: 3, mix: 34 }, zor: { a: 4, b: 4, mix: 90 } };
const MOST = ROUNDS * (BASE + BEST);
export const PICS = ['uzay-kalkani', 'su-alti-hazinesi', 'robot-rallisi', 'bulut-kulesi', 'aya-inis', 'balik-tut', 'kar-kizagi', 'robot-sapani', 'mini-golf', 'pusula-kaptani', 'uykucu-kirpiler', 'penalti-ustasi', 'hortum-bahcesi', 'tepe-arabasi', 'robot-bovling', 'robotun-bahcesi', 'fener-adasi', 'robotun-evi'];
GAMES.push({ id: 'nook', icon: 'bos-kare', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba'], front: true, load: root => import('./nook3d.js').then(m => m.open(root)), modes: Object.keys(MIXES).map(id => ({ id, stars: [.45, .68, .86].map(k => Math.round(MOST * k / 5) * 5) })) });
SPRITES.push('bos-kare');
// Kimse en kısa yolu bulmak zorunda değildir: fazladan hamleler puanı yavaş yavaş azaltır, resim her zaman puan getirir.
export const worth = (moves, best, helps = 0) => BASE + Math.max(0, Math.round(BEST * clamp(1 - (moves - best) / (best * 5 + 12), 0, 1)) - helps * HELP);

const photos = new Map(), boards = new Map();
export const url = (name, L) => L.a === L.b ? square(name).src : cover(name);
export function photo(name, L) { const u = url(name, L); if (!photos.has(u) && globalThis.Image) { const im = new Image(); im.src = u; photos.set(u, im); } return photos.get(u) || null; }
export function plate(name, L) { const im = photo(name, L); if (im?.complete && im.naturalWidth > 0) return im; if (!globalThis.document?.createElement) return null; const k = L.a + 'x' + L.b; if (!boards.has(k)) { const c = document.createElement('canvas'); c.width = 240 * L.a; c.height = 240 * L.b; scene(c.getContext('2d'), c.width, c.height); boards.set(k, c); } return boards.get(k); }
export const size = im => [im?.naturalWidth || im?.width || 720, im?.naturalHeight || im?.height || 480];
// Düz çizimde tek kare: resmin parçası, istenirse numarası.
export function drawTile(x, im, L, v, X, Y, s, { no = false, glow = null, ok = false } = {}) {
  const [w, h] = size(im), q = crop(w, h, L.a, L.b), r = s * .47; x.save(); x.beginPath(); x.roundRect(X - r, Y - r + s * .04, r * 2, r * 2, s * .09); x.fillStyle = '#6d4325'; x.fill(); x.beginPath(); x.roundRect(X - r, Y - r, r * 2, r * 2, s * .09); x.save(); x.clip(); x.fillStyle = '#7cc4e8'; x.fillRect(X - r, Y - r, r * 2, r * 2); if (im) x.drawImage(im, q.x + (v % L.a) * q.k, q.y + (v / L.a | 0) * q.k, q.k, q.k, X - r, Y - r, r * 2, r * 2); x.restore(); x.strokeStyle = glow || (ok ? '#ffe9a8' : '#ffffffb0'); x.lineWidth = s * (glow ? .07 : .025); x.stroke();
  if (no) badge(x, v + 1, X - r + s * .17, Y - r + s * .17, s * .13); x.restore();
}
export function badge(x, n, X, Y, r) { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = '#ffffff'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .14; x.stroke(); x.fillStyle = INK; x.font = `800 ${r * 1.35}px Rubik, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, X, Y + r * .08); }

Object.assign(Game.prototype, {
  nookPlace() {
    const { U, W, H } = this, L = MIXES[this.mode?.id] || MIXES.kolay, cam = !this.touch, px = pixel(W, H), tall = H > W, ratio = L.a / L.b; let w, x, y, keys, text, dots, count, thumb;
    if (tall) {
      const top = Math.max(H * .285, 240 * px), low = H - (cam ? Math.max(H * .11, 100 * px) : Math.max(H * .035, 30 * px)), r = Math.max(U * .062, 23 * px), row = r * 2.9, free = low - top - (cam ? row : row + r * 2.6), h = Math.min(W * .88 / ratio, free); w = h * ratio; const rest = free - h, up = Math.min(rest * .4, U * .14); x = (W - w) / 2; y = top + up;
      const by = y + h + r * 1.75 + Math.min(rest - up, U * .08), th = r * 2.3 + Math.min(r * 2.4, rest * .4); thumb = { x: W * .20, y: by + (th - r * 2.3) * .3, h: th, w: Math.min(th * ratio, W * .30) }; thumb.h = thumb.w / ratio; keys = ['geri', 'ipucu'].map((k, i) => ({ k, x: W * .44 + i * r * 2.5, y: by, r }));
      count = { x: W * .81, y: by + r * .35, z: U * .042, w: W * .30, lines: 2 }; dots = { x: W * .81, y: by - r * .95, r: r * .24 }; text = cam ? { x: W / 2, y: Math.max(H * .165, 138 * px), z: U * .048, w: W * .92, lines: 1 } : { x: W * .42, y: Math.max(by + r * 2.5, thumb.y + thumb.h / 2 + U * .085), z: U * .048, w: W * .78, lines: 2 };
    } else {
      // Sayfanın düğmeleri sağ üsttedir: tahta ya solunda ya altında durur, hangisinde büyük kalıyorsa.
      const side = Math.max(W * .23, 178 * px), bar = 62 * px, fit = (h, r) => Math.min(h, (W - side - r * px) / ratio / 1.08), flat = fit(H * (cam ? .84 : .90), 306), under = fit((H - bar) * (cam ? .86 : .90), 206), drop = under > flat, h = Math.max(flat, under), r = Math.max(H * .058, 22 * px); w = h * ratio;
      const x0 = side + w * .04, x1 = W - (drop ? 206 : 306) * px - w; x = x0 + (x1 - x0) * .58; y = drop ? bar + (H - bar - h) * .5 : (H - h) / 2 - (cam ? H * .035 : 0); const cx = (x - w * .04) / 2; keys = ['geri', 'ipucu'].map((k, i) => ({ k, x: cx + (i - .5) * r * 2.5, y: H * .40, r })); dots = { x: cx, y: H * .285, r: H * .013 }; count = { x: cx, y: H * .51, z: H * .034, w: cx * 1.8, lines: 1 }; text = { x: cx, y: H * .625, z: H * .040, w: cx * 1.84, lines: 3 };
      const th = Math.min(H * .22, cx * 1.7 / ratio); thumb = { x: cx, y: H * .845, h: th, w: th * ratio };
    }
    return { L, cam, tall, x, y, w, h: w / ratio, s: w / L.a, keys, text, dots, count, thumb };
  },
  nookScene(P = this.nookPlace()) { const S = this.view?.scene?.nook ? this.view.scene : null; S?.seat3(P, this.W, this.H); return S; },
  nookCell(i, P = this.nookPlace(), S = this.nookScene(P)) { return S ? S.see(i) : { x: P.x + (i % P.L.a + .5) * P.s, y: P.y + ((i / P.L.a | 0) + .5) * P.s }; },
  // Kayabilen kareler (robotun sırası ve sütunu) ve düğmeler.
  nookSpots() { const Q = this.nook_; if (Q?.phase !== 'oyna') return []; const P = this.nookPlace(), S = this.nookScene(P); return [...Q.cells.keys()].filter(i => path(Q.cells, Q.L.a, i)).map(i => ({ ...this.nookCell(i, P, S), at: i })).concat(P.keys); },
  nookDeal(rnd = this.nook_?.rnd || Math.random) {
    const old = this.nook_, L = MIXES[this.mode?.id] || MIXES.kolay, used = old?.used || new Set(), pick = () => { let from = PICS.filter(p => !used.has(p)); if (!from.length) { used.clear(); from = PICS; } const p = from[rnd() * from.length | 0]; used.add(p); return p; }, pic = old?.after || pick(), after = pick(), m = mix(L.a, L.b, L.mix, rnd), way = solve(m.cells, L.a, L.a * L.b > 9 ? 2.5 : 1), g = m.cells.indexOf(-1);
    this.nook_ = { rnd, L, used, pic, after, stage: (old?.stage ?? -1) + 1, walk: m.walk, step: 0, goal: m.cells, cells: m.start, best: taps(way, g, L.a), moves: 0, helps: 0, past: [], phase: 'bak', wait: 0, t: 0, no: 9, word: 0, idle: 0, hint: null, plan: null, over: null, dwell: 0, just: null, shut: false, hop: { from: L.a * L.b - 1, to: L.a * L.b - 1, t: 9 }, bad: 0, joy: 0, pose: Array.from({ length: L.a * L.b }, (_, i) => ({ c: i % L.a, r: i / L.a | 0, ok: 0 })) }; photo(pic, L); photo(after, L);
  },
  nook(dt, hands) {
    this.stars = this.mode?.stars; if (!this.nook_) this.nookDeal(); const Q = this.nook_, { L } = Q; Q.t += dt; Q.no += dt; Q.hop.t += dt; Q.bad = Math.max(0, Q.bad - dt); Q.joy = Math.max(0, Q.joy - dt);
    const quick = Q.phase === 'karis' ? 30 : 15; Q.cells.forEach((v, i) => { if (v < 0) return; const p = Q.pose[v], k = 1 - Math.exp(-dt * quick); p.c += (i % L.a - p.c) * k; p.r += ((i / L.a | 0) - p.r) * k; p.ok += ((v === i && Q.phase === 'oyna' ? 1 : 0) - p.ok) * (1 - Math.exp(-dt * 8)); });
    if (Q.phase === 'bak') { const im = photo(Q.pic, L); if (im && !im.complete && Q.wait < 6) { Q.wait += dt; Q.t = 0; return; } if (Q.t > LOOK) { Q.phase = 'karis'; Q.t = 0; this.say('pop', 1.3); } return; }
    if (Q.phase === 'karis') {
      // Robot boşluğa iner, sonra resmin içinde yürüyerek kareleri karıştırır.
      const gap = Math.min(.11, 2.6 / Q.walk.length); while (Q.t > .55 + Q.step * gap && Q.step < Q.walk.length) { const at = Q.walk[Q.step++]; this.nookHop(Q.cells.indexOf(-1), at); Q.cells = shift(Q.cells, L.a, at); if (Q.step % 4 === 1) this.say('tick', .9 + (Q.step % 7) * .04); } if (Q.step >= Q.walk.length && Q.t > .85 + Q.step * gap) { Q.phase = 'oyna'; Q.t = 0; Q.idle = 0; this.say('pop', 1.1); } return;
    }
    if (Q.phase === 'son') { if (Q.t > .5 && !Q.cheer) { Q.cheer = true; this.confetti(); this.say('cheer', .6); } if (Q.t > 3.2 && !this.over && !(this.ending > 0)) { if (Q.stage >= ROUNDS - 1) this.finish(); else this.nookDeal(); } return; }
    if (this.ending > 0 || this.over) return; Q.idle += dt; if (L.own && Q.idle > L.own && !Q.hint) this.nookHint(true); this.nookKeys(Q); if (Q.phase !== 'oyna' || this.touch) return;
    // Kamera: kayabilen karede parmağı bekletmek ya da iki parmağı birleştirmek kaydırır, düğmede beklemek basar.
    const P = this.nookPlace(), S = this.nookScene(P), h = hands.find(h => !h.lost), tip = h?.l[8]; let on = null; if (tip) { const k = P.keys.find(k => D(k, tip) < k.r * 1.25); if (k) on = k.k; else { const i = this.nookAt(tip, P, S); if (i !== null && path(Q.cells, L.a, i)) on = i; } }
    if (on !== Q.over) { Q.over = on; Q.dwell = 0; if (Q.just !== on) Q.just = null; } const near = h ? D(h.l[4], h.l[8]) / h.hs : 9, was = Q.shut; Q.shut = near < (was ? .50 : .30); if (on === null || Q.just === on) return;
    Q.idle = 0; Q.dwell += dt / (typeof on === 'number' ? HOLD : PRESS); if (Q.dwell >= 1 || Q.shut && !was && typeof on === 'number') { Q.dwell = 0; Q.just = on; if (typeof on === 'number') this.nookSlide(on); else this.nookPress(on); }
  },
  nookAt(p, P = this.nookPlace(), S = this.nookScene(P)) { let best = null, far = P.s * .62; for (let i = 0; i < P.L.a * P.L.b; i++) { const d = D(this.nookCell(i, P, S), p); if (d < far) { far = d; best = i; } } return best; },
  // Kamerasız: dokunulduğu an kayar, bu yüzden kaydırma hareketi de işe yarar.
  nookTap(X, Y) { const Q = this.nook_; if (Q?.phase !== 'oyna' || this.ending > 0 || this.over || this.wait > 0) return; const P = this.nookPlace(), p = { x: X, y: Y }, k = P.keys.find(k => D(k, p) < k.r * 1.3); Q.keyed = false; if (k) { this.nookPress(k.k); return; } const i = this.nookAt(p, P); if (i !== null) this.nookSlide(i); },
  nookHop(from, to) { this.nook_.hop = { from, to, t: 0 }; },
  nookSlide(at) {
    const Q = this.nook_, g = Q.cells.indexOf(-1), next = shift(Q.cells, Q.L.a, at); Q.idle = 0; if (!next) { if (at !== g) { Q.bad = .5; this.say('bonk', .35); Q.word = 3; Q.no = 0; } return; }
    const was = right(Q.cells); Q.past.push(Q.cells); Q.cells = next; Q.moves++; this.nookHop(g, at); this.say('whoosh', 1.2); if (Q.plan?.[0] === at) Q.plan.shift(); else Q.plan = null; Q.hint = null; Q.no = 9; if (right(next) > was) { this.say('pop', 1 + right(next) * .04); Q.joy = .5; } if (solved(next)) this.nookWin();
  },
  nookPress(k) { const Q = this.nook_; Q.idle = 0; if (k === 'ipucu') { this.nookHint(); return; } const last = Q.past.pop(); if (!last) { this.say('miss', .4); return; } this.nookHop(Q.cells.indexOf(-1), last.indexOf(-1)); Q.cells = last; Q.moves--; Q.hint = Q.plan = null; this.say('tick', 1.2); },
  nookHint(gift) { const Q = this.nook_, { L } = Q; if (!Q.plan?.length) Q.plan = solve(Q.cells, L.a, L.a * L.b > 9 ? 4 : 1.6); if (!Q.plan?.length) return; if (!gift && Q.hint === null) Q.helps++; Q.hint = Q.plan[0]; this.say('star', .9); },
  nookWin() { const Q = this.nook_, P = this.nookPlace(), add = worth(Q.moves, Q.best, Q.helps); Q.phase = 'son'; Q.t = 0; Q.hint = null; Q.over = null; Q.last = Q.stage >= ROUNDS - 1; this.bestSeries = Math.max(this.bestSeries, ++this.series); this.gain(add, P.x + P.w / 2, P.y + P.h * .4); this.say('level'); },
  // Klavye: oklar robotu yürütür, yani o yöndeki kare boşluğa kayar. Geri tuşu hamleyi siler, ? ipucu verir.
  nookKeys(Q) { const l = this.nookPad; if (!l?.length) return; this.nookPad = null; for (const a of l) { if (Q.phase !== 'oyna') return; if (a.back) { this.nookPress('geri'); continue; } if (a.tip) { this.nookPress('ipucu'); continue; } const { a: n, b } = Q.L, g = Q.cells.indexOf(-1), c = g % n + a.move[0], r = (g / n | 0) + a.move[1]; if (c < 0 || r < 0 || c >= n || r >= b) this.say('bonk', .35); else this.nookSlide(r * n + c); } },
  nookWord() { const Q = this.nook_, w = T.nookWords; if (Q.phase === 'son') return w[Q.last ? 5 : 4]; if (Q.phase !== 'oyna') return w[2]; if (Q.hint !== null) return w[6]; if (Q.no < 2.2) return w[Q.word]; return w[this.touch ? 1 : 0]; },

  // ---- çizim
  nookDraw(x) {
    const Q = this.nook_; if (!Q || this.over) return; const { W, H } = this, P = this.nookPlace(), S = this.nookScene(P), { L } = P, t = this.clock, im = plate(Q.pic, L), [iw, ih] = size(im), q = crop(iw, ih, L.a, L.b); x.save(); x.lineCap = x.lineJoin = 'round';
    if (S) { const now = performance.now(), art = S.render({ Q, P, im, t, dt: Math.min(.1, (now - (this.nookLast || now)) / 1000) }); this.nookLast = now; x.globalAlpha = P.cam ? .90 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.nookFlat(x, Q, P, im);
    // Kayabilen karelerde robota dönük oklar; ipucunda büyük ok.
    if (Q.phase === 'oyna') { const g = Q.cells.indexOf(-1), G = this.nookCell(g, P, S); for (const i of Q.cells.keys()) { const way = path(Q.cells, L.a, i); if (!way || way.length > 1 && i !== Q.hint) continue; const p = this.nookCell(i, P, S), d = D(p, G) || 1, X = (G.x - p.x) / d, Y = (G.y - p.y) / d, tip = i === Q.hint, k = P.s * (tip ? .20 + .02 * Math.sin(t * 7) : .085), at = P.s * (tip ? .06 * Math.sin(t * 7) : .36 + .02 * Math.sin(t * 4)), ax = p.x + X * at, ay = p.y + Y * at; for (const [c, w] of [[INK, tip ? .13 : .07], [tip ? '#ffe14d' : '#ffffff', tip ? .075 : .035]]) { x.strokeStyle = c; x.lineWidth = P.s * w; x.beginPath(); if (tip) { x.moveTo(ax - X * k, ay - Y * k); x.lineTo(ax + X * k, ay + Y * k); } x.moveTo(ax + X * k - (X + Y) * k * .8, ay + Y * k - (Y - X) * k * .8); x.lineTo(ax + X * k, ay + Y * k); x.lineTo(ax + X * k - (X - Y) * k * .8, ay + Y * k - (Y + X) * k * .8); x.stroke(); } } }
    if (P.cam && Q.phase === 'oyna' && Q.over !== null && Q.dwell > .04) { const n = typeof Q.over === 'number', a = n ? this.nookCell(Q.over, P, S) : P.keys.find(k => k.k === Q.over); this.hogsArc(x, a, n ? P.s * .32 : a.r * 1.25, Q.dwell, n ? P.s : a.r * 2); }
    { const p = P.thumb, m = p.h * .05; x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = m * .6; x.beginPath(); x.roundRect(p.x - p.w / 2 - m, p.y - p.h / 2 - m, p.w + m * 2, p.h + m * 2, m * 1.6); x.fill(); x.stroke(); if (im) x.drawImage(im, q.x, q.y, q.k * L.a, q.k * L.b, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h); }
    const E = P.dots; for (let i = 0; i < ROUNDS; i++) { x.beginPath(); x.arc(E.x + (i - (ROUNDS - 1) / 2) * E.r * 3.6, E.y, E.r * (i === Q.stage ? 1.35 : 1), 0, TAU); x.fillStyle = i < Q.stage || Q.phase === 'son' && i === Q.stage ? '#5dff8a' : i === Q.stage ? '#ffd23a' : '#ffffff80'; x.fill(); x.strokeStyle = INK; x.lineWidth = E.r * .45; x.stroke(); }
    for (const k of P.keys) { const live = Q.phase === 'oyna' && (k.k === 'ipucu' || Q.past.length), r = k.r; x.globalAlpha = live ? 1 : .55; x.beginPath(); x.arc(k.x, k.y, r, 0, TAU); x.fillStyle = Q.over === k.k ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .1; x.stroke(); this.pourIcon(x, k.k, k.x, k.y, r * .52); x.globalAlpha = 1; }
    boardText(x, fill(T.nookWords[7], { n: Q.moves }), P.count, '#d9f2ff'); boardText(x, this.nookWord(), P.text, Q.phase === 'son' || Q.hint !== null ? '#ffe14d' : Q.no < 2.2 && Q.word === 3 ? '#ffd0d6' : '#fff'); x.restore();
  },
  // Sahne açılamazsa düz çizim.
  nookFlat(x, Q, P, im) {
    const { L, s } = P, m = s * .10, XY = (c, r) => [P.x + (c + .5) * s, P.y + (r + .5) * s]; if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, this.H); g.addColorStop(0, '#e0a35c'); g.addColorStop(1, '#8a5227'); x.fillStyle = g; x.fillRect(0, 0, this.W, this.H); } x.fillStyle = '#5a3218'; x.beginPath(); x.roundRect(P.x - m, P.y - m, P.w + m * 2, P.h + m * 2, m * 1.4); x.fill(); x.fillStyle = '#163c4c'; x.fillRect(P.x, P.y, P.w, P.h); const g = Q.cells.indexOf(-1);
    Q.cells.forEach((v, i) => { if (v < 0) return; const p = Q.pose[v], [X, Y] = XY(p.c, p.r); drawTile(x, im, L, v, X, Y, s, { no: P.L !== MIXES.zor && Q.phase !== 'son', glow: i === Q.hint ? '#ffe14d' : null, ok: p.ok > .5 }); }); const end = L.a * L.b - 1; if (Q.phase === 'bak' || Q.phase === 'son' && Q.t > .35) { drawTile(x, im, L, end, ...XY(L.a - 1, L.b - 1), s); if (Q.phase === 'bak') return; }
    const u = clamp(Q.hop.t / .28, 0, 1), a = XY(Q.hop.from % L.a, Q.hop.from / L.a | 0), b = XY(Q.hop.to % L.a, Q.hop.to / L.a | 0), i = sprite(Q.phase === 'son' ? 'robot-sevinc' : Q.hint !== null ? 'robot-dusun' : 'robot-merhaba'); if (i?.width) x.drawImage(i, a[0] + (b[0] - a[0]) * u - s * .42, a[1] + (b[1] - a[1]) * u - s * .46 - Math.sin(u * Math.PI) * s * .4, s * .84, s * .84);
  },
});
export { mix, path, right, shift, solve, solved, taps };
