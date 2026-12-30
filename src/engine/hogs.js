// Uykucu Kirpiler: yaprak yığınlarının bazılarının altında kirpi uyur. Robot boş yığını tırmıklar; çıkan sayı, çevredeki sekiz karede kaç kirpi uyuduğunu söyler.
// Uyanan kirpi bir can götürür. Bütün boş yığınlar tırmıklanınca bahçe biter. Bahçeler tahmin gerektirmez: her adım görünen sayılardan bulunur (deduce).
// Kurallar kare numaralarıyla çalışır (satır * n + sütun). Üç boyutlu sonbahar bahçesi hogs3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES } from './games.js';
import { boardText } from './checkers.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .8, AGAIN = 1.4, PRESS = .45, RATIO = .87, HOGS = 2.6;   // RATIO: yatık görünen bahçenin boyu / eni
// sets: [bir kenardaki kare, kirpi sayısı]. deep: iki sayıyı birlikte düşünmek de gerekebilir.
export const YARDS = { kolay: { sets: [[4, 2], [5, 3], [5, 4]] }, klasik: { sets: [[5, 4], [6, 6], [7, 8]], deep: true }, usta: { sets: [[6, 7], [7, 10], [8, 13]], deep: true } };
export const PILE = 2, BONUS = 30, most = id => YARDS[id].sets.reduce((s, [n, k]) => s + (n * n - k) * PILE + BONUS, 0);
GAMES.push({ id: 'hogs', icon: 'uyuyan-kirpi', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba'], front: true, lives: 3, load: root => import('./hogs3d.js').then(m => m.open(root)), modes: Object.keys(YARDS).map(id => ({ id, ...(id === 'kolay' ? { def: { lives: 5 } } : {}), stars: [.35, .7, .92].map(k => Math.round(most(id) * k / 10) * 10) })) });
SPRITES.push('uyuyan-kirpi');
export const TINTS = ['', '#8fe0ff', '#a4f07a', '#ffd54a', '#ffa14a', '#ff8fb4', '#e0a4ff', '#fff', '#fff'];

// ---- kurallar
export const around = (n, i) => { const c = i % n, r = i / n | 0, o = []; for (let y = Math.max(0, r - 1); y <= Math.min(n - 1, r + 1); y++) for (let x = Math.max(0, c - 1); x <= Math.min(n - 1, c + 1); x++) if (y * n + x !== i) o.push(y * n + x); return o; };
export const counts = (n, hogs) => Array.from({ length: n * n }, (_, i) => around(n, i).filter(j => hogs.has(j)).length);
// Açılacak kareler: sıfır çıkan kare komşularını da açar. Sonuç açılma sırasındadır, d kaçıncı halkada açıldığıdır.
export function spread(n, num, open, from) { const o = [{ i: from, d: 0 }], seen = new Set([from]); for (const { i, d } of o) if (!num[i]) for (const j of around(n, i)) if (!seen.has(j) && !open.has(j)) { seen.add(j); o.push({ i: j, d: d + 1 }); } return o; }
// Görünenlerden kesin bilinenler. known: yeri bilinen (uyanmış) kirpiler. deep: iki sayı karşılaştırılır, kalan kirpi sayısı da kullanılır.
export function deduce(n, k, open, num, known, deep) {
  const L = []; for (const i of open) { const a = around(n, i), u = a.filter(j => !open.has(j) && !known.has(j)); if (u.length) L.push({ u, need: num[i] - a.filter(j => known.has(j)).length, why: [i] }); }
  const safe = new Map(), hogs = new Map(), tell = (m, list, why) => { for (const j of list) if (!m.has(j)) m.set(j, why); }, look = ({ u, need, why }) => { if (!need) tell(safe, u, why); else if (need === u.length) tell(hogs, u, why); };
  L.forEach(look); if (!deep || safe.size) return { safe, hogs };
  const rest = []; for (let i = 0; i < n * n; i++) if (!open.has(i) && !known.has(i)) rest.push(i); L.push({ u: rest, need: k - known.size, why: [] }); look(L.at(-1));
  for (const A of L) for (const Z of L) if (A !== Z) { const only = A.u.filter(j => !Z.u.includes(j)); if (only.length === A.u.length) continue; if (only.length && A.need - Z.need === only.length) { const why = [...A.why, ...Z.why]; tell(hogs, only, why); tell(safe, Z.u.filter(j => !A.u.includes(j)), why); } else if (only.length && only.length + Z.u.length === A.u.length && A.need === Z.need) tell(safe, only, [...A.why, ...Z.why]); }
  return { safe, hogs };
}
// İlk kareden başlayıp yalnızca kesin bilgilerle bahçe biter mi?
export function fair(n, k, hogs, first, deep) {
  const num = counts(n, hogs), open = new Set(), known = new Set(), rake = i => { for (const c of spread(n, num, open, i)) open.add(c.i); }; rake(first);
  while (open.size < n * n - k) { const { safe, hogs: H } = deduce(n, k, open, num, known, deep); let news = false; for (const j of H.keys()) if (!known.has(j)) { known.add(j); news = true; } for (const j of safe.keys()) if (!open.has(j)) { rake(j); news = true; } if (!news) return false; } return true;
}
// Kirpiler ilk tırmıklanan kareden sonra yerleşir: o karenin çevresi hep boştur. Tahmin gerektiren bahçe atılır.
export function hide(n, k, first, deep, rnd = Math.random) {
  const no = new Set([first, ...around(n, first)]), free = Array.from({ length: n * n }, (_, i) => i).filter(i => !no.has(i));
  for (let g = 0; ; g++) { const p = [...free]; for (let i = 0; i < k; i++) { const j = i + (rnd() * (p.length - i) | 0); [p[i], p[j]] = [p[j], p[i]]; } const h = new Set(p.slice(0, k)); if (fair(n, k, h, first, deep) || g > 3000) return h; }
}

// ---- kart, kapak ve düz çizim
export function drawPile(x, X, Y, s, k = 1) { if (k <= 0) return; x.save(); x.translate(X, Y); x.scale(k, k); x.lineWidth = s * .035; x.strokeStyle = INK; x.beginPath(); x.ellipse(0, s * .10, s * .42, s * .30, 0, 0, TAU); x.fillStyle = '#b4501c'; x.fill(); x.stroke(); const C = ['#e8792a', '#f4a52e', '#cf4f24', '#ffc64a', '#d96a1e']; for (let i = 0; i < 11; i++) { const a = i * 2.4, d = s * .30 * Math.sqrt(i / 11); x.save(); x.translate(Math.cos(a) * d * 1.05, s * .04 + Math.sin(a) * d * .75); x.rotate(a * 1.7); x.beginPath(); x.moveTo(-s * .15, 0); x.quadraticCurveTo(0, -s * .13, s * .15, 0); x.quadraticCurveTo(0, s * .13, -s * .15, 0); x.fillStyle = C[i % 5]; x.fill(); x.stroke(); x.restore(); } x.restore(); }
export function drawHog(x, X, Y, s, awake = 0) {
  x.save(); x.translate(X, Y); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = s * .035; x.beginPath(); for (let i = 0; i <= 26; i++) { const a = Math.PI * (.93 + i / 26 * 1.16), q = s * (i % 2 ? .46 : .37); x.lineTo(Math.cos(a) * q, Math.sin(a) * q * .92 + s * .12); } x.closePath(); x.fillStyle = '#7a4c2c'; x.fill(); x.stroke();
  x.beginPath(); x.ellipse(-s * .15, s * .13, s * .27, s * .19, 0, 0, TAU); x.fillStyle = '#f3d3a4'; x.fill(); x.stroke(); x.beginPath(); x.arc(-s * .40, s * .12, s * .055, 0, TAU); x.fillStyle = INK; x.fill(); x.beginPath(); if (awake) { x.arc(-s * .20, s * .07, s * .055, 0, TAU); x.fill(); } else { x.arc(-s * .20, s * .06, s * .055, .2, Math.PI - .2); x.stroke(); } x.beginPath(); x.ellipse(-s * .10, s * .17, s * .05, s * .035, 0, 0, TAU); x.fillStyle = '#ff9d8a'; x.fill(); x.restore();
}
export function drawMoon(x, X, Y, r) { x.save(); x.lineJoin = 'round'; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = '#2f4fc4'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .16; x.stroke(); x.beginPath(); x.arc(X - r * .05, Y, r * .58, -TAU * .20, TAU * .20, true); x.arc(X + r * .24, Y, r * .50, TAU * .17, -TAU * .17); x.closePath(); x.fillStyle = '#ffe58a'; x.fill(); x.restore(); }
export function drawNum(x, v, X, Y, z) { x.font = `900 ${z}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(v, X, Y); x.fillStyle = TINTS[v]; x.fillText(v, X, Y); }

Object.assign(Game.prototype, {
  hogsYard() { return YARDS[this.mode?.id] || YARDS.klasik; },
  hogsDeal() { const stage = (this.hogs_?.stage ?? -1) + 1, [n, k] = this.hogsYard().sets[stage]; this.hogs_ = { stage, n, k, hogs: null, num: [], open: new Set(), at: {}, signs: new Set(), awake: new Map(), hint: null, tool: 'tirmik', over: null, dwell: 0, just: null, phase: 'oyna', t: 0, no: 9, word: 0, joy: 0, oops: 0, idle: 0, helps: 0, press: null, pad: null, last: false }; },
  hogsPlace() {
    const { U, W, H } = this, cam = !this.touch, wide = W > H, slim = H > W * 1.4, n = this.hogs_?.n || 5;
    // Kamerada alt ortadaki kayıt düğmesi bahçenin altında kalır.
    const top = U * (slim ? cam ? .72 : .84 : .48), end = H - U * (cam ? .31 : .15);
    const w = wide ? Math.min(W * .52, H * (cam ? .80 : .84) / RATIO) : Math.min(W * .90, (end - top) / RATIO), h = w * RATIO, x = wide ? W * .43 - w / 2 : W / 2 - w / 2, y = wide ? H * (cam ? .10 : .115) : top + Math.max(0, end - top - h) * (slim && !cam ? .25 : .45);
    const bx = wide ? W * .86 : W / 2, by = wide ? H * .55 : U * (slim ? .54 : .30), br = wide ? Math.min(H * .068, W * .038) : U * .066, gap = br * 2.8, keys = ['isaret', 'ipucu'].map((k, j) => ({ k, x: bx + (j - .5) * gap, y: by, r: br }));
    return { board: { x, y, w, h, n }, s: w / n, keys, wide, slim, steps: { x: bx, y: wide ? H * .45 : by - br * 1.75, r: wide ? H * .013 : U * .013 }, text: wide ? { x: bx, y: H * .75, z: H * .046, w: W * .25, lines: 4 } : { x: W / 2, y: by + br * 1.75, z: U * .047, w: W * .94, lines: 1 } };
  },
  hogsScene(P) { const S = this.view?.scene; if (!S?.seat) return null; S.seat(P.board, this.W, this.H, !this.touch, P.wide); return S; },
  hogsCell(i, P = this.hogsPlace(), y = 0) { const { x, y: Y, w, h, n } = P.board, S = this.hogsScene(P); return S ? S.see(i, n, y) : { x: x + (i % n + .5) * w / n, y: Y + ((i / n | 0) + .5) * h / n }; },
  // Dokunulan yer: kare numarası, 'k' + düğme ya da null.
  hogsAt(p, P = this.hogsPlace()) {
    for (const k of P.keys) if (Math.hypot(p.x - k.x, p.y - k.y) < k.r * 1.3) return 'k' + k.k; const { x, y, w, h, n } = P.board, S = this.hogsScene(P), q = S ? S.aim(p) : { u: (p.x - x) / w, v: (p.y - y) / h }, c = Math.floor(q.u * n), r = Math.floor(q.v * n), e = .25 / n; if (q.u < -e || q.v < -e || q.u > 1 + e || q.v > 1 + e) return null; const cl = v => Math.min(n - 1, Math.max(0, v)); return cl(r) * n + cl(c);
  },
  hogsShut(i) { const Q = this.hogs_; return !Q.open.has(i) && !Q.awake.has(i); },
  hogsSpots() { const Q = this.hogs_; if (!Q || Q.phase !== 'oyna') return []; const P = this.hogsPlace(), o = []; for (let i = 0; i < Q.n * Q.n; i++) if (this.hogsShut(i)) o.push({ ...this.hogsCell(i, P), r: P.s * .45, i }); return [...o, ...P.keys]; },

  hogs(dt, hands) {
    this.stars = this.mode?.stars; if (!this.hogs_) this.hogsDeal(); const Q = this.hogs_, P = this.hogsPlace(); Q.t += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); Q.oops = Math.max(0, Q.oops - dt);
    if (Q.phase === 'son') { Q.end += dt; if (Q.end > .5 && !Q.cheer) { Q.cheer = true; this.confetti(); } if (Q.end > (Q.last ? 3.4 : 2.8) && !this.over && !(this.ending > 0)) { if (Q.last) this.finish(); else this.hogsDeal(); } return; }
    if (this.ending > 0 || this.over) return; Q.idle += dt; this.hogsKeys(Q); if (Q.phase !== 'oyna') return;
    const h = hands.find(h => !h.lost), at = h ? this.hogsAt(h.l[8], P) : null;
    // Kamerasız: dokunup bırakınca tırmıklar, basılı tutunca işaret koyar.
    if (this.touch) {
      if (h) { if (!Q.press) { Q.press = { at, t: 0 }; Q.pad = null; } const p = Q.press; p.t += dt; if (at !== p.at) p.at = null; Q.over = p.at; if (typeof p.at === 'number' && !p.done && p.t > PRESS && this.hogsShut(p.at)) { p.done = true; this.hogsSign(p.at); } }
      else if (Q.press) { const { at: a, done } = Q.press; Q.press = null; Q.over = null; if (done || a === null) return; if (typeof a === 'string') this.hogsKey(a.slice(1)); else this.hogsTap(a); } return;
    }
    // Kamerada parmak yığının üstünde durunca halka dolar.
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; if (at !== Q.just) Q.just = null; } if (at === null || typeof at === 'number' && (!this.hogsShut(at) || Q.just === at)) { Q.dwell = 0; return; }
    Q.dwell += dt / (at === Q.just ? AGAIN : HOLD); if (Q.dwell >= 1) { Q.dwell = 0; Q.just = at; if (typeof at === 'string') this.hogsKey(at.slice(1)); else this.hogsTap(at); }
  },
  // Klavye: oklar gezer, boşluk ve Enter tırmıklar, M işaret koyar.
  hogsKeys(Q) {
    const K = this.hogsPad; if (!K) return; this.hogsPad = null; const n = Q.n; Q.pad ??= (n >> 1) * n + (n >> 1); Q.idle = 0; if (K.sign) { this.hogsSign(Q.pad); return; } if (K.go) { this.hogsTap(Q.pad); return; }
    const c = Q.pad % n + K.move[0], r = (Q.pad / n | 0) + K.move[1]; if (c < 0 || r < 0 || c >= n || r >= n) return; Q.pad = r * n + c; this.say('tick', 1.1);
  },
  hogsSay(i) { const Q = this.hogs_; Q.word = i; Q.no = 0; },
  hogsTap(i) { const Q = this.hogs_; if (!this.hogsShut(i)) { this.say('tick', .8); return; } if (Q.tool === 'isaret') this.hogsSign(i); else if (Q.signs.has(i)) { this.hogsSay(8); this.say('miss', .4); } else this.hogsRake(i); },
  hogsSign(i) { const Q = this.hogs_; if (!this.hogsShut(i)) return; Q.idle = 0; if (Q.signs.delete(i)) { this.say('tick', .7); return; } Q.signs.add(i); this.hogsSay(4); this.say('pop', .8); },
  hogsRake(i) {
    const Q = this.hogs_, { n, k } = Q, p = this.hogsCell(i); Q.idle = 0; Q.hint = null; if (!Q.hogs) { Q.hogs = hide(n, k, i, this.hogsYard().deep); Q.num = counts(n, Q.hogs); }
    if (Q.hogs.has(i)) { Q.awake.set(i, this.clock); Q.oops = 1.6; this.hogsSay(3); this.burst(p.x, p.y, '#e8792a', 26); this.say('bounce', .8); this.lose(HOGS); return; }
    const L = spread(n, Q.num, Q.open, i); for (const { i: j, d } of L) { Q.open.add(j); Q.signs.delete(j); Q.at[j] = Q.t + d * .09; } this.gain(L.length * PILE, p.x, p.y); this.bestSeries = Math.max(this.bestSeries, ++this.series); this.burst(p.x, p.y, '#f4a52e', 18); this.say('whoosh', 1 + Math.random() * .2); if (L.length > 4) Q.joy = 1; Q.no = 9; if (Q.open.size === n * n - k) this.hogsDone();
  },
  hogsDone() { const Q = this.hogs_; Q.last = Q.stage >= this.hogsYard().sets.length - 1; Q.phase = 'son'; Q.end = 0; Q.joy = 9; Q.over = null; this.gain(Math.max(10, BONUS - (Q.helps + Q.awake.size) * 10), this.W / 2, this.H * .45); this.hogsSay(Q.last ? 10 : 9); this.say('level'); },
  // İpucu: kesin boş bir yığını ve onu gösteren sayıları parlatır; yalnız kirpi biliniyorsa oraya işaret koyar.
  hogsKey(k) {
    const Q = this.hogs_; Q.idle = 0; if (k === 'isaret') { Q.tool = Q.tool === 'isaret' ? 'tirmik' : 'isaret'; this.say('tick', 1.2); Q.no = 9; return; } if (Q.hint && this.hogsShut(Q.hint.i)) { this.hogsSay(6); return; }
    if (!Q.hogs) { Q.hint = { i: (Q.n >> 1) * Q.n + (Q.n >> 1), why: [] }; this.hogsSay(6); this.say('star'); return; }
    // Tek sayıya bakmak yetiyorsa o, yetmiyorsa bulunan kirpiler de bilinerek devam edilir.
    const deep = this.hogsYard().deep, known = new Set(Q.awake.keys()); let sure = null; for (let g = 0; g < 80 && !sure; g++) { const D = deduce(Q.n, Q.k, Q.open, Q.num, known, deep); if (D.safe.size) sure = [...D.safe][0]; else { const more = [...D.hogs].find(([j]) => !known.has(j)); if (!more) break; if (!Q.signs.has(more[0])) { Q.signs.add(more[0]); Q.helps++; Q.hint = null; this.hogsSay(7); this.say('star'); return; } known.add(more[0]); } }
    sure ||= [Array.from({ length: Q.n * Q.n }, (_, i) => i).find(i => this.hogsShut(i) && !Q.hogs.has(i)), []]; Q.helps++; Q.signs.delete(sure[0]); Q.hint = { i: sure[0], why: sure[1] }; if (Q.tool === 'isaret') Q.tool = 'tirmik'; this.hogsSay(6); this.say('star');
  },
  hogsWord() { const Q = this.hogs_, w = T.hogsWords; if (Q.phase === 'son') return w[Q.last ? 10 : 9]; if (Q.hint && Q.no > 1) return w[6]; if (Q.no < 2.4) return w[Q.word]; if (Q.tool === 'isaret') return w[5]; return Q.hogs ? w[2] : w[this.touch ? 1 : 0]; },

  // ---- çizim
  hogsDraw(x, dt = .016) {
    const Q = this.hogs_; if (!Q || this.over) return; const { W, H } = this, P = this.hogsPlace(), { s, wide } = P, t = this.clock, cam = !this.touch, S = this.hogsScene(P), N = Q.n * Q.n; x.save(); x.lineCap = x.lineJoin = 'round';
    if (S) { const art = S.render({ Q, t, dt }); x.globalAlpha = cam ? .86 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.hogsFlat(x, Q, P, cam);
    const ring = (i, col, k = 1) => { const p = this.hogsCell(i, P); x.beginPath(); x.ellipse(p.x, p.y, s * .47 * k, s * .41 * k, 0, 0, TAU); for (const [c, w] of [[INK, .10], [col, .055]]) { x.strokeStyle = c; x.lineWidth = s * w; x.stroke(); } }, call = Q.hint && this.hogsShut(Q.hint.i) && Q.phase === 'oyna';
    if (call) { ring(Q.hint.i, '#ffe14d', 1 + .06 * Math.sin(t * 6)); for (const i of Q.hint.why) ring(i, '#fff', .92); }
    for (let i = 0; i < N; i++) if (Q.open.has(i) && Q.num[i]) { const u = Math.min(1, Math.max(0, (Q.t - Q.at[i] - .15) * 4)); if (u <= 0) continue; const p = this.hogsCell(i, P); drawNum(x, Q.num[i], p.x, p.y, s * .56 * (u + .3 * Math.sin(Math.PI * u))); }
    // Uyuyan kirpilerin üstünde harfler süzülür.
    if (Q.phase === 'son') { x.textAlign = 'center'; x.textBaseline = 'middle'; for (const i of Q.hogs) if (!Q.awake.has(i)) { const p = this.hogsCell(i, P), u = (t * .45 + i * .37) % 1; x.globalAlpha = Math.min(1, Q.end * 2) * Math.sin(Math.PI * u); x.font = `900 ${s * (.16 + .12 * u)}px system-ui, sans-serif`; x.strokeStyle = INK; x.lineWidth = s * .05; x.strokeText('z', p.x + s * (.18 + .10 * u), p.y - s * (.22 + .34 * u)); x.fillStyle = '#fff'; x.fillText('z', p.x + s * (.18 + .10 * u), p.y - s * (.22 + .34 * u)); } x.globalAlpha = 1; }
    if (this.touch && Q.press && !Q.press.done && typeof Q.over === 'number' && Q.press.t > .15 && this.hogsShut(Q.over)) this.hogsArc(x, this.hogsCell(Q.over, P), s * .46, (Q.press.t - .15) / (PRESS - .15), s);
    if (Q.pad !== null && !Q.press && this.touch) { const p = this.hogsCell(Q.pad, P); for (const [col, w] of [[INK, .08], ['#fff', .045]]) { x.strokeStyle = col; x.lineWidth = s * w; x.beginPath(); x.roundRect(p.x - s * .46, p.y - s * .42, s * .92, s * .84, s * .12); x.stroke(); } }
    if (cam && Q.over !== null && Q.dwell > .04) { const a = typeof Q.over === 'string' ? P.keys.find(k => 'k' + k.k === Q.over) : this.hogsCell(Q.over, P); this.hogsArc(x, a, a.r ? a.r * 1.25 : s * .46, Q.dwell, s); }
    const L = P.steps, V = this.hogsYard(); V.sets.forEach((_, i) => { x.beginPath(); x.arc(L.x + (i - (V.sets.length - 1) / 2) * L.r * 3.4, L.y, L.r * (i === Q.stage ? 1.35 : 1), 0, TAU); x.fillStyle = i < Q.stage || Q.phase === 'son' && i === Q.stage ? '#5dff8a' : i === Q.stage ? '#ffd23a' : '#ffffff70'; x.fill(); x.strokeStyle = INK; x.lineWidth = L.r * .45; x.stroke(); });
    // Kalan kirpi: toplamdan işaretler ve uyananlar düşülür.
    const left = Math.max(0, Q.k - Q.signs.size - Q.awake.size), z = wide ? H * .075 : P.keys[0].r * 1.7, X = wide ? L.x : P.keys[0].x - P.keys[0].r * 3.1, Y = wide ? H * .375 : P.keys[0].y; drawHog(x, X - z * .30, Y, z); x.lineJoin = 'round'; x.textBaseline = 'middle'; x.font = `900 ${z * .62}px system-ui, sans-serif`; x.strokeStyle = INK; x.lineWidth = z * .15; x.textAlign = 'left'; x.strokeText(left, X + z * .26, Y); x.fillStyle = '#fff'; x.fillText(left, X + z * .26, Y);
    for (const k of P.keys) { const on = k.k === 'isaret' && Q.tool === 'isaret'; x.beginPath(); x.arc(k.x, k.y, k.r, 0, TAU); x.fillStyle = on ? '#ffd23a' : Q.over === 'k' + k.k ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = k.r * (on ? .18 : .1); x.stroke(); if (k.k === 'ipucu') this.pourIcon(x, 'ipucu', k.x, k.y, k.r * .52); else drawMoon(x, k.x, k.y, k.r * .58); }
    boardText(x, this.hogsWord(), P.text, Q.no < 2.4 && Q.word === 3 ? '#ffd0d6' : Q.phase === 'son' || Q.hint ? '#ffe14d' : '#fff'); x.restore();
  },
  hogsArc(x, a, r, u, s) { for (const [c, w] of [[INK, .15], ['#fff', .09]]) { x.strokeStyle = c; x.lineWidth = s * w; x.beginPath(); x.arc(a.x, a.y, r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, u)); x.stroke(); } },
  // Sahne açılamazsa düz çizim.
  hogsFlat(x, Q, P, cam) {
    const { W, H } = this, { board: B, s } = P, n = Q.n, end = Q.phase === 'son' ? Math.min(1, Q.end * 1.6) : 0; if (!cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f7b267'); g.addColorStop(1, '#8a4a24'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    x.fillStyle = '#5a3218'; x.beginPath(); x.roundRect(B.x - s * .14, B.y - s * .14, B.w + s * .28, B.h + s * .28, s * .16); x.fill();
    for (let i = 0; i < n * n; i++) { x.fillStyle = (i % n + (i / n | 0)) % 2 ? '#7fae4a' : '#6f9c3e'; x.fillRect(B.x + i % n * B.w / n, B.y + (i / n | 0) * B.h / n, B.w / n + .5, B.h / n + .5); const p = this.hogsCell(i, P), a = Q.awake.get(i); if (a !== undefined || end && Q.hogs.has(i)) drawHog(x, p.x, p.y - (a !== undefined ? Math.abs(Math.sin(Math.min(1, (this.clock - a) / 1.2) * Math.PI * 2)) * s * .2 : 0), s * .85, a !== undefined); if (a === undefined) drawPile(x, p.x, p.y, s * .95, Q.open.has(i) ? 1 - Math.min(1, Math.max(0, (Q.t - Q.at[i]) * 4)) : 1 - end); if (Q.signs.has(i) && !end) drawMoon(x, p.x, p.y - s * .08, s * .24); }
  },
});
