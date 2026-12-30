// pH renkleri: tüpler en asitten en baza doğru sıralanır. İki tüp seçilince yerleri değişir.
// Ayıraç renkleri evrensel ayıracın bilinen renkleridir; maddelerin pH değerleri yaklaşıktır.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = a => [...a].sort(() => Math.random() - .5);
export const HOLD = .55;
// Adlar dil dosyalarında bu sırayla durur: mide asidi, limon suyu, sirke, portakal suyu, domates suyu, kahve, süt, saf su, deniz suyu, sabunlu su, amonyaklı su, kireç suyu.
export const LIQUIDS = [1.5, 2.3, 3, 3.7, 4.4, 5, 6.6, 7, 8.1, 9.8, 11.5, 12.4];
// Her satır bir raf: tüp sayısı ve komşu iki sıvının pH'ı arasındaki en az fark.
export const RULES = {
  kolay: { see: true, maps: [[3, 3], [4, 3], [4, 2], [5, 2], [5, 2], [6, 2], [6, 1], [7, 1]] },
  zor: { names: true, maps: [[3, 2.4], [3, 1.8], [4, 1.8], [4, 1.3], [5, 1.3], [5, .9], [6, .9], [7, .9]] },
  usta: { power: true, maps: [[3, 3], [4, 2], [4, 1], [5, 2], [5, 1], [6, 1], [6, 1], [7, 1]] },
};
GAMES.push({ id: 'acid', icon: 'tup', art: ['robot-dusun', 'robot-sevinc'], behind: true, modes: ['kolay', 'zor', 'usta'].map(id => ({ id, stars: [10, 16, 22] })) });
SPRITES.push('tup');

// Evrensel ayıracın rengi.
const TONES = [[0, 214, 28, 48], [2, 240, 62, 40], [4, 255, 150, 40], [6, 250, 220, 60], [7, 82, 190, 74], [8, 30, 160, 130], [10, 40, 110, 215], [12, 84, 62, 190], [14, 110, 30, 150]];
export function tone(ph, a = 1) { let i = 1; while (i < TONES.length - 1 && ph > TONES[i][0]) i++; const p = TONES[i - 1], q = TONES[i], k = clamp((ph - p[0]) / (q[0] - p[0]), 0, 1); return `rgba(${[1, 2, 3].map(j => Math.round(p[j] + (q[j] - p[j]) * k)).join()},${a})`; }
// Bir diziyi sıralamak için gereken en az yer değiştirme: eleman sayısı eksi döngü sayısı.
export function fewestSwaps(list) { const want = [...list].sort((a, b) => a - b), seen = new Set(); let n = list.length; for (let i = 0; i < list.length; i++) if (!seen.has(i)) { n--; for (let j = i; !seen.has(j); j = want.indexOf(list[j])) seen.add(j); } return n; }
export const inOrder = l => l.every((v, i) => !i || l[i - 1] < v);
export function newShelf([count, gap], { names = false } = {}) {
  for (;;) {
    const pool = names ? LIQUIDS : Array.from({ length: 13 }, (_, i) => i + 1), ph = mix(pool).slice(0, count), s = [...ph].sort((a, b) => a - b); if (s.some((v, i) => i && v - s[i - 1] < gap - 1e-9)) continue;
    const par = fewestSwaps(ph); if (par < Math.min(count - 2, 4) || par < 1) continue; return { ph, par };
  }
}
const shown = v => { try { return v.toLocaleString(globalThis.document?.documentElement?.lang || 'tr'); } catch { return String(v); } };

Object.assign(Game.prototype, {
  acidPlace() {
    const { U, W, H } = this, n = this.acid_?.ph.length || 7;
    if (W > H) { const w = W * .94 / n, h = H * .43; return { tall: true, at: i => ({ x: W * .03 + w * (i + .5), y: H * .53, w: Math.min(w * .94, H * .26), h }), tube: Math.min(w * .56, H * .15), bar: { x: W * .16, y: H * .17, w: W * .42, h: H * .045 }, stars: { x: W * .37, y: H * .085, r: Math.min(H * .035, W * .022) }, drop: { x: W * .07, y: H * .225, r: H * .06 } }; }
    const slim = H > W * 1.5, y0 = U * (slim ? .52 : .455), y1 = H - U * (slim ? .3 : .235), h = Math.min((y1 - y0) / n, U * .2), top = (y0 + y1 - h * n) / 2; return { tall: false, at: i => ({ x: W * .56, y: top + h * (i + .5), w: W * .82, h: h * .92 }), tube: h * .74, bar: { x: W * .05, y: top + h * .1, w: W * .045, h: h * (n - .2) }, stars: { x: W * .5, y: U * (slim ? .45 : .4), r: U * .034 }, drop: { x: W * .1, y: U * (slim ? .44 : .39), r: U * .055 } };
  },
  // Damlalık yalnızca renkler gizliyken vardır.
  acidSpots() { const Q = this.acid_; if (Q?.phase !== 'plan') return []; const P = this.acidPlace(), list = Q.ph.map((_, i) => ({ id: i, ...P.at(i) })).map(b => ({ ...b, r: Math.min(b.w, b.h) / 2 })); if (!Q.open) list.push({ id: 'drop', ...P.drop, w: P.drop.r * 2.2, h: P.drop.r * 2.2 }); return list; },
  acidDeal() { const o = this.acid_, R = RULES[this.mode.id], k = (o?.k ?? -1) + 1, { ph, par } = newShelf(R.maps[k], R); this.acid_ = { k, ph, par, slide: ph.map(() => 0), swaps: 0, pick: null, open: !!R.see, tested: false, show: R.see ? 1 : 0, phase: 'plan', t: 0, idle: 0, hold: {}, lock: null, over: false }; },
  // Fazla değiştirme ve damla kullanmak yıldız götürür; en az bir yıldız kalır.
  acidStars() { const Q = this.acid_, more = Q.swaps - Q.par; return Math.max(1, 3 - (more <= 0 ? 0 : more <= 2 ? 1 : 2) - (Q.tested ? 1 : 0)); },
  acid(dt, hands) {
    this.stars = this.mode.stars; if (!this.acid_) this.acidDeal(); const Q = this.acid_; Q.t += dt; Q.slide = Q.slide.map(v => Math.abs(v) < .01 ? 0 : v * Math.exp(-dt * 11)); if (Q.open) Q.show = Math.min(1, Q.show + dt * 2);
    if (Q.phase === 'won') { if (Q.t > 2.6) { if (Q.k >= RULES[this.mode.id].maps.length - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else this.acidDeal(); } return; }
    if (Q.phase === 'done') { if (Q.t > .45) this.acidWon(); return; }
    Q.idle += dt; const seen = hands.filter(h => !h.lost), over = (h, b) => Math.abs(h.l[8].x - b.x) < b.w / 2 && Math.abs(h.l[8].y - b.y) < b.h / 2; if (Q.lock && !seen.some(h => over(h, Q.lock))) Q.lock = null;
    for (const b of this.acidSpots()) { const on = Q.lock?.id !== b.id && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.id]) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; } Q.hold[b.id] = this.touch ? 1 : (Q.hold[b.id] || 0) + dt / HOLD; if (Q.hold[b.id] >= 1) { Q.hold = {}; if (!this.touch) Q.lock = b; if (b.id === 'drop') this.acidTest(); else this.acidPick(b.id); return; } }
  },
  acidTest() { const Q = this.acid_; Q.open = Q.tested = true; Q.idle = 0; this.say('pop'); },
  acidPick(i) {
    const Q = this.acid_, j = Q.pick; Q.idle = 0; if (j === null) { Q.pick = i; this.say('tick', .6); return; } Q.pick = null; if (i === j) { this.say('tick', .4); return; }
    [Q.ph[i], Q.ph[j]] = [Q.ph[j], Q.ph[i]]; [Q.slide[i], Q.slide[j]] = [Q.slide[j] + j - i, Q.slide[i] + i - j]; Q.swaps++; this.chime(5 + Q.swaps % 5 * 2, .45); if (inOrder(Q.ph)) { Q.phase = 'done'; Q.t = 0; }
  },
  acidWon() { const Q = this.acid_, n = this.acidStars(), P = this.acidPlace(); Q.phase = 'won'; Q.t = 0; Q.open = true; const c = P.at((Q.ph.length - 1) / 2); this.gain(n, c.x, c.y - c.h * (P.tall ? .3 : 1)); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); else this.series = 0; this.say('star'); Q.ph.forEach((v, i) => { const p = P.at(i); this.burst(p.x, p.y, tone(v), 6, .8); }); },
  // İpucu: çok değiştirildiyse ya da uzun süre geçtiyse yer değiştirmesi gereken iki tüp parlar.
  acidHint() { const Q = this.acid_; if (Q.phase !== 'plan' || Q.swaps < Q.par + 3 && Q.idle < 25) return []; const want = [...Q.ph].sort((a, b) => a - b), i = Q.ph.findIndex((v, k) => v !== want[k]); return [i, Q.ph.indexOf(want[i])]; },

  // ---- çizim
  acidDraw(x) {
    const Q = this.acid_; if (!Q || this.over) return; const { U, W, H } = this, P = this.acidPlace(), t = this.clock, cam = !this.touch, won = Q.phase === 'won', R = RULES[this.mode.id], txt = (s, X, Y, z, c, w = 0, line = '') => { x.font = `800 ${z}px ${FONT}`; if (w) { const m = x.measureText(s).width || 1; if (m > w) x.font = `800 ${z * w / m}px ${FONT}`; } x.textAlign = 'center'; x.textBaseline = 'middle'; if (line) { x.strokeStyle = line; x.lineWidth = z * .22; x.strokeText(s, X, Y); } x.fillStyle = c; x.fillText(s, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? .45 : 1; if (!this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e9f3ff'); g.addColorStop(1, '#a9c6ee'); x.fillStyle = cam ? '#17305c' : g; x.fillRect(0, 0, W, H); } x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el, tüplerin arkasında
    // Raf ve renk cetveli.
    if (P.tall) { const a = P.at(0), y = a.y + a.h * .5; x.beginPath(); x.roundRect(W * .02, y - H * .012, W * .96, H * .03, H * .012); x.fillStyle = '#8a5a34'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .004; x.stroke(); }
    const B = P.bar, bg = P.tall ? x.createLinearGradient(B.x, 0, B.x + B.w, 0) : x.createLinearGradient(0, B.y, 0, B.y + B.h); for (let v = 0; v <= 14; v++) bg.addColorStop(v / 14, tone(v)); x.beginPath(); x.roundRect(B.x, B.y, B.w, B.h, Math.min(B.w, B.h) / 2); x.fillStyle = bg; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .006; x.stroke();
    if (P.tall) { txt(T.acidic, B.x + B.w * .13, B.y + B.h * .52, B.h * .72, '#fff', B.w * .24); txt(T.basic, B.x + B.w * .87, B.y + B.h * .52, B.h * .72, '#fff', B.w * .24); } else for (const [s, k] of [[T.acidic, .13], [T.basic, .87]]) { x.save(); x.translate(B.x + B.w * .52, B.y + B.h * k); x.rotate(-TAU / 4); txt(s, 0, 0, B.w * .66, '#fff', B.h * .22); x.restore(); }
    const hint = this.acidHint(), order = Q.ph.map((_, i) => i).sort((a, b) => (Math.abs(Q.slide[a]) > .02) - (Math.abs(Q.slide[b]) > .02) || (a === Q.pick) - (b === Q.pick));
    for (const i of order) {
      const v = Q.ph[i], home = P.at(i), p = P.at(i + Q.slide[i]), lift = i === Q.pick ? P.tube * .28 : won ? Math.abs(Math.sin(t * 5 + i * .7)) * P.tube * .12 : 0, X = p.x + (P.tall ? 0 : lift), Y = p.y - (P.tall ? lift : 0), hot = i === Q.pick || hint.includes(i), label = R.names ? T.liquids[LIQUIDS.indexOf(v)] : R.power ? '10' : '', num = 'pH ' + shown(v), tell = won || R.see && hint.length > 0;
      if (hot) { x.beginPath(); x.roundRect(X - home.w / 2, Y - home.h / 2, home.w, home.h, P.tube * .3); x.fillStyle = i === Q.pick ? '#ffcb2e90' : `rgba(255,225,77,${.35 + .2 * Math.sin(t * 6)})`; x.fill(); }
      if (P.tall) { const h = home.h * (label ? .77 : .93), top = Y - home.h * .46; tube(x, X, top + h / 2, P.tube, h, v, Q.show, t + i, true); if (label) { const y = top + h + home.h * .105; pill(x, X, y, home.w * .96, home.h * .155); if (R.power) power(x, v, X, y, home.h * .125); else txt(label, X, y, home.h * .1, INK, home.w * .88); } if (tell) txt(num, X, top + h * .52, P.tube * .3, '#fff', P.tube * .8, INK); }
      else { const w = home.w * .94; tube(x, X, Y, w, P.tube, v, Q.show, t + i, false); if (label) { const s = tell ? w * .56 : w * .72, X0 = X - (tell ? w * .13 : w * .04); pill(x, X0, Y, s, P.tube * .56); if (R.power) power(x, v, X0, Y, P.tube * .46); else txt(label, X0, Y, P.tube * .36, INK, s * .9); } if (tell) txt(num, X + (label ? w * .29 : 0), Y, P.tube * .36, '#fff', w * .24, INK); }
    }
    if (!Q.open) { const D = P.drop; x.beginPath(); x.arc(D.x, D.y, D.r, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = '#7a3fd0'; x.lineWidth = D.r * .12; x.stroke(); drop(x, D.x, D.y, D.r * .62); }
    for (const b of this.acidSpots()) { const h = Q.hold[b.id]; if (!(h > .03) || !cam) continue; const r = b.id === 'drop' ? P.drop.r * 1.1 : P.tube * .42; for (const [c, w] of [[INK, .3], ['#ffcb2e', .17]]) { x.beginPath(); x.arc(b.x, b.y, r, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = c; x.lineWidth = r * w; x.stroke(); } }
    const S = P.stars, n = this.acidStars(); for (let i = 0; i < 3; i++) star(x, S.x + (i - 1) * S.r * 2.5, S.y, S.r * (won && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffcb2e' : '#1c143040');
    if (P.tall) { const z = H * .2; x.drawImage(sticker(won ? 'robot-sevinc' : 'robot-dusun'), W * .06 - z / 2, H * .88 - z / 2 + Math.sin(t * 2) * z * .03, z, z); }
    x.restore();
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  acidFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function pill(x, X, Y, w, h) { x.beginPath(); x.roundRect(X - w / 2, Y - h / 2, w, h, h * .4); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = h * .06; x.stroke(); }
// Tüp: up ise dik durur, değilse yatar. show 0 iken sıvı renksizdir, 1 iken ayıracın rengindedir.
function tube(x, X, Y, w, h, v, show, t, up) {
  const r = Math.min(w, h) * .5, L = X - w / 2, O = Y - h / 2, round = up ? [r * .2, r * .2, r, r] : [r, r * .2, r * .2, r], m = r * .14; x.beginPath(); x.roundRect(L, O, w, h, round); x.fillStyle = '#ffffff66'; x.fill();
  const box = up ? [L + m, O + h * .2, w - m * 2, h * .8 - m] : [L + m, O + m, w * .86 - m, h - m * 2], rr = up ? [0, 0, r - m, r - m] : [r - m, 0, 0, r - m]; x.beginPath(); x.roundRect(...box, rr); x.fillStyle = '#d3ecff'; x.fill(); if (show > 0) { x.save(); x.globalAlpha *= show; x.fillStyle = tone(v); x.fill(); x.restore(); }
  x.fillStyle = '#ffffff70'; for (let k = 0; k < 4; k++) { const q = (t * .22 + k * .27) % 1, a = up ? L + w * (.3 + .4 * ((k * 37 % 10) / 10)) : L + w * (.12 + k * .2), b = up ? O + h * (.92 - q * .66) : O + h * (.8 - q * .6); x.beginPath(); x.arc(a, b, r * (.06 + k % 2 * .04), 0, TAU); x.fill(); }
  x.fillStyle = '#ffffff80'; x.beginPath(); if (up) x.roundRect(L + w * .16, O + h * .12, w * .12, h * .62, w * .06); else x.roundRect(L + w * .06, O + h * .16, w * .78, h * .11, h * .05); x.fill(); x.beginPath(); x.roundRect(L, O, w, h, round); x.strokeStyle = INK; x.lineWidth = r * .09; x.stroke();
  x.beginPath(); if (up) x.roundRect(L - w * .07, O - r * .12, w * 1.14, r * .3, r * .12); else x.roundRect(L + w - r * .18, O - h * .07, r * .3, h * 1.14, r * .12); x.fillStyle = '#eaf4ff'; x.fill(); x.stroke();
}
// 10 üzeri eksi n. Yazı tipindeki küçük rakamlar aynı boyda olmadığı için üs ayrıca yazılır.
function power(x, n, X, Y, z) { const up = '−' + n; x.fillStyle = INK; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = `800 ${z}px ${FONT}`; const a = x.measureText('10').width || z; x.font = `800 ${z * .66}px ${FONT}`; const b = x.measureText(up).width || z * .8, L = X - (a + b) / 2; x.fillText(up, L + a, Y - z * .26); x.font = `800 ${z}px ${FONT}`; x.fillText('10', L, Y + z * .06); }
function drop(x, X, Y, r) { x.beginPath(); x.moveTo(X, Y - r); x.bezierCurveTo(X + r * .3, Y - r * .4, X + r * .75, Y, X + r * .75, Y + r * .3); x.arc(X, Y + r * .3, r * .75, 0, TAU / 2); x.bezierCurveTo(X - r * .75, Y, X - r * .3, Y - r * .4, X, Y - r); x.closePath(); x.fillStyle = '#8a4dff'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .12; x.stroke(); x.beginPath(); x.arc(X - r * .28, Y + r * .3, r * .16, 0, TAU); x.fillStyle = '#ffffffc0'; x.fill(); }
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
