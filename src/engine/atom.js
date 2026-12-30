// Atom kur: karttaki atom için gereken proton, nötron ve elektron eklenir. Proton ve nötron çekirdeğe, elektronlar kabuklara uçar.
// Parmak topun üstünde durdukça parçacıklar sırayla eklenir; altındaki eksi bir tanesini geri alır.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const HOLD = .55, NEXT = .5, KINDS = ['p', 'n', 'e'], MOST = { p: 12, n: 14, e: 12 }, SHELLS = [2, 8, 8];
export const SYMBOLS = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg'];
const LOOK = { p: { c: '#ff5a5f', d: '#b3162f', sign: 'p⁺' }, n: { c: '#c3cbe0', d: '#6f7a9c', sign: 'n' }, e: { c: '#4fc3ff', d: '#1468b8', sign: 'e⁻' } };
// [atom numarası, kütle numarası, yük]. En sık bulunan izotoplar. Her turda listeden biri seçilir.
export const RULES = {
  kolay: [[[1, 1], [2, 4]], [[3, 7]], [[4, 9]], [[5, 11]], [[6, 12]], [[7, 14], [8, 16]]],
  zor: [[[2, 4], [3, 7]], [[4, 9]], [[5, 11], [6, 12]], [[7, 14]], [[8, 16]], [[9, 19], [10, 20]]],
  iyon: [[[1, 1, 1]], [[3, 7, 1]], [[4, 9, 2]], [[7, 14, -3], [8, 16, -2]], [[9, 19, -1]], [[11, 23, 1], [12, 24, 2]]],
};
GAMES.push({ id: 'atom', icon: 'cekirdek', art: ['robot-dusun', 'robot-sevinc'], behind: true, modes: [{ id: 'kolay', stars: [8, 12, 16] }, { id: 'zor', stars: [8, 12, 16] }, { id: 'iyon', stars: [8, 12, 16] }] });
SPRITES.push('cekirdek');

export const need = ([z, a, q = 0]) => ({ p: z, n: a - z, e: z - q });
const same = (a, b) => KINDS.every(k => a[k] === b[k]);
// Yükün yazılışı: ⁺, ²⁺, ⁻, ²⁻.
export const charge = q => q ? ((Math.abs(q) > 1 ? [...String(Math.abs(q))].map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('') : '') + (q > 0 ? '⁺' : '⁻')) : '';
// i. elektronun kabuğu ve o kabuktaki sırası.
export const shellOf = i => { let s = 0; while (i >= SHELLS[s]) i -= SHELLS[s++]; return { s, i }; };

Object.assign(Game.prototype, {
  atomPlace() {
    const { U, W, H } = this;
    if (W > H) { const R = Math.min(H * .37, W * .2), px = W * .8, bw = Math.min(W * .3, H * .6), c = Math.min(W * .145, H * .27); return { R, x: W * .4, y: H * .5, card: { x: W * .1, y: H * .32, s: c }, stars: { x: W * .1, y: H * .32 + c * .72, r: c * .11 }, now: { x: W * .1, y: H * .32 + c * 1.32, s: c * .62 }, rows: KINDS.map((k, i) => ({ k, x: px, y: H * (.38 + i * .17), w: bw, h: H * .155 })) }; }
    const slim = H > W * 1.5, top = U * (slim ? .42 : .38), c = U * (slim ? .26 : .2), end = H - U * (slim ? .3 : .25), card = { x: W * .17, y: top + c / 2, s: c }, stars = { x: W * .5, y: top + c * .5, r: U * .034 }, now = { x: W * .85, y: top + c / 2, s: c * .72 }, y0 = top + c + U * .02;
    if (slim) { const h = U * .34, w = W * .3, R = Math.min(W * .46, (end - h - y0) / 2 - U * .02); return { R, x: W / 2, y: (y0 + end - h) / 2, card, stars, now, rows: KINDS.map((k, i) => ({ k, x: W * (.18 + i * .32), y: end - h / 2, w, h, tall: true })) }; }
    const h = (end - y0) / 3, R = Math.min(W * .3, (end - y0) / 2 - U * .01); return { R, x: W * .33, y: (y0 + end) / 2, card, stars, now, rows: KINDS.map((k, i) => ({ k, x: W * .81, y: y0 + h * (i + .5), w: W * .34, h: h * .92 })) };
  },
  // Her parçacığın iki düğmesi var: top ekler, eksi geri alır.
  atomSpots() {
    if (this.atom_?.phase !== 'plan') return []; return this.atomPlace().rows.flatMap(b => { const { add, less } = this.atomKeys(b); return [{ id: b.k + '+', k: b.k, by: 1, ...add }, { id: b.k + '-', k: b.k, by: -1, ...less }]; });
  },
  atomKeys(b) { return b.tall ? { add: { x: b.x, y: b.y - b.h * .17, r: Math.min(b.w * .36, b.h * .3) }, less: { x: b.x + b.w * .30, y: b.y + b.h * .32, r: b.h * .15 }, num: { x: b.x - b.w * .20, y: b.y + b.h * .32 } } : { add: { x: b.x + b.w * .32, y: b.y, r: Math.min(b.w * .17, b.h * .44) }, less: { x: b.x - b.w * .36, y: b.y, r: Math.min(b.w * .12, b.h * .3) }, num: { x: b.x - b.w * .04, y: b.y } }; },
  atomDeal() { const o = this.atom_, k = (o?.k ?? -1) + 1, list = RULES[this.mode.id][k], pick = list[Math.random() * list.length | 0]; this.atom_ = { k, pick, want: need(pick), have: { p: 0, n: 0, e: 0 }, fly: [], back: 0, phase: 'plan', t: 0, idle: 0, on: null, held: 0, first: true, over: false }; },
  atomStars() { const { back } = this.atom_; return back ? back > 2 ? 1 : 2 : 3; },
  atom(dt, hands) {
    this.stars = this.mode.stars; if (!this.atom_) this.atomDeal(); const Q = this.atom_; Q.t += dt; for (const f of Q.fly) f.t += dt * 2.8; Q.fly = Q.fly.filter(f => f.t < 1);
    if (Q.phase === 'won') { if (Q.t > 2.4) { if (Q.k >= RULES[this.mode.id].length - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else this.atomDeal(); } return; }
    if (Q.phase === 'done') { if (Q.t > .5) this.atomWon(); return; }
    Q.idle += dt; const spots = this.atomSpots(), seen = hands.filter(h => !h.lost), over = (h, b) => Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y) < b.r * 1.08;
    if (this.touch) for (const h of seen) if (h.tap) { const b = spots.find(b => over(h, b)); if (b) { Q.on = b.id; Q.held = 0; Q.first = false; if (this.atomPut(b)) return; } }
    const b = spots.find(b => b.id === Q.on && seen.some(h => over(h, b))) || (this.touch ? null : spots.find(b => seen.some(h => over(h, b)))); if (!b) { Q.on = null; Q.held = 0; return; } if (b.id !== Q.on) { Q.on = b.id; Q.held = 0; Q.first = true; }
    // Kolay sürümde sayı tamamlanınca ekleme durur; fazlası için parmağı çekip yeniden koymak gerekir.
    if (Q.full === b.id) return; Q.full = null; Q.held += dt; if (Q.held >= (Q.first ? HOLD : NEXT)) { Q.held = 0; Q.first = false; this.atomPut(b); }
  },
  atomPut({ k, by, id, x, y }) {
    const Q = this.atom_, v = Q.have[k] + by; Q.idle = 0; if (v < 0 || v > MOST[k]) return false; Q.have[k] = v; if (by < 0) { Q.back++; this.say('tick', .6); } else { Q.fly.push({ k, i: v - 1, x, y, t: 0 }); this.chime({ p: 0, n: 3, e: 7 }[k] + v, .35); } if (this.mode.id === 'kolay' && by > 0 && v === Q.want[k]) Q.full = id;
    if (!same(Q.have, Q.want)) return false; Q.phase = 'done'; Q.t = 0; return true;
  },
  atomWon() { const Q = this.atom_, n = this.atomStars(), P = this.atomPlace(); Q.phase = 'won'; Q.t = 0; this.gain(n, P.x, P.y - P.R * .8); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); else this.series = 0; this.say('star'); this.burst(P.x, P.y, '#ffcb2e', 24, 1); },
  // İpucu: uzun süre bir şey eklenmezse ya da çok geri alınırsa gereken düğme parlar.
  atomHint() { const Q = this.atom_; if (Q.phase !== 'plan' || Q.back < 5 && Q.idle < 20) return null; const k = KINDS.find(k => Q.have[k] !== Q.want[k]); return k + (Q.have[k] < Q.want[k] ? '+' : '-'); },
  atomShell(i, P) { const { s, i: j } = shellOf(i), r = P.R * [.56, .77, .96][s], a = j * TAU / SHELLS[s] - TAU / 4 + this.clock * (.5 - s * .15) * (s % 2 ? -1 : 1); return { x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r }; },

  // ---- çizim
  atomDraw(x) {
    const Q = this.atom_; if (!Q || this.over) return; const { U, W, H } = this, P = this.atomPlace(), { R } = P, t = this.clock, cam = !this.touch, won = Q.phase === 'won', easy = this.mode.id === 'kolay', txt = (s, X, Y, z, c, w = 0) => { x.font = `800 ${z}px ${FONT}`; let f = z; if (w) { const m = x.measureText(s).width || 1; if (m > w) x.font = `800 ${f = z * w / m}px ${FONT}`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, X, Y); return f; };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? .5 : 1; if (!this.view?.fon) { const g = x.createRadialGradient(P.x, P.y, 0, P.x, P.y, Math.max(W, H)); g.addColorStop(0, '#33277d'); g.addColorStop(1, '#110a30'); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el, parçacıkların arkasında
    // Kabuklar: dolu olan parlak çizilir.
    const n = { ...Q.have }; for (const f of Q.fly) if (f.i < n[f.k]) n[f.k] = f.i; let e = n.e; SHELLS.forEach((cap, s) => { if (s === 2 && Q.want.e < 11 && Q.have.e < 11) return; const full = e >= cap; e -= cap; x.beginPath(); x.arc(P.x, P.y, R * [.56, .77, .96][s], 0, TAU); x.strokeStyle = full ? '#8fe0ffcc' : '#ffffff55'; x.lineWidth = R * (full ? .02 : .012); if (!full) x.setLineDash([R * .05, R * .05]); x.stroke(); x.setLineDash([]); });
    // Çekirdek: proton ve nötronlar karışık durur.
    const nr = R * .088, core = []; for (let i = 0; i < Math.max(n.p, n.n); i++) { if (i < n.p) core.push('p'); if (i < n.n) core.push('n'); } if (!core.length) { x.beginPath(); x.arc(P.x, P.y, R * .3, 0, TAU); x.strokeStyle = '#ffffff40'; x.lineWidth = R * .012; x.setLineDash([R * .04, R * .05]); x.stroke(); x.setLineDash([]); }
    for (let i = core.length; i--;) { const a = i * 2.39996 + t * .15, r = core.length === 1 ? 0 : Math.sqrt(i + .4) * nr * 1.02; ball(x, P.x + Math.cos(a) * r, P.y + Math.sin(a) * r, nr * 1.15, core[i], won ? .5 : 0); }
    for (let i = 0; i < n.e; i++) { const p = this.atomShell(i, P); ball(x, p.x, p.y, nr * .8, 'e', .5); }
    for (const f of Q.fly) { const to = f.k === 'e' ? this.atomShell(f.i, P) : P, k = 1 - (1 - f.t) ** 3; ball(x, f.x + (to.x - f.x) * k, f.y + (to.y - f.y) * k, nr * 1.2, f.k, .5); }
    // Kart: atom numarası, kütle numarası, simge ve ad.
    const [z, a, q] = Q.pick, C = P.card, s = C.s; x.beginPath(); x.roundRect(C.x - s / 2, C.y - s / 2, s, s, s * .13); x.fillStyle = won ? '#d8ffe0' : '#fff'; x.fill(); x.strokeStyle = won ? '#2fbf5b' : '#ffcb2e'; x.lineWidth = s * .05; x.stroke(); txt(SYMBOLS[z - 1] + charge(q), C.x, C.y + s * .02, s * .46, INK, s * .8); txt(T.elements[z - 1], C.x, C.y + s * .36, s * .14, '#4a3f73', s * .86); txt(String(a), C.x - s * .32, C.y - s * .33, s * .16, '#4a3f73'); txt(String(z), C.x + s * .32, C.y - s * .33, s * .16, LOOK.p.d);
    // Şu an kurulan atom.
    const N = P.now, h = Q.have, ok = h.p === z, sym = h.p ? SYMBOLS[h.p - 1] + charge(h.p - h.e) : '?'; x.beginPath(); x.roundRect(N.x - N.s / 2, N.y - N.s / 2, N.s, N.s, N.s * .16); x.fillStyle = ok ? '#2fbf5b' : '#ffffff22'; x.fill(); x.strokeStyle = ok ? '#eafff0' : '#ffffff80'; x.lineWidth = N.s * .04; x.stroke(); txt(sym, N.x, N.y - (h.p ? N.s * .06 : 0), N.s * .46, '#fff', N.s * .84); if (h.p) txt(T.elements[h.p - 1], N.x, N.y + N.s * .33, N.s * .15, '#fff', N.s * .86);
    const S = P.stars, got = this.atomStars(); for (let i = 0; i < 3; i++) star(x, S.x + (i - 1) * S.r * 2.5, S.y, S.r * (won && i < got ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < got ? '#ffcb2e' : '#ffffff30');
    // Parçacık düğmeleri.
    const hint = this.atomHint(); P.rows.forEach((b, i) => {
      const { add, less, num } = this.atomKeys(b), L = LOOK[b.k], done = easy && h[b.k] === Q.want[b.k]; x.beginPath(); x.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, Math.min(b.w, b.h) * .22); x.fillStyle = done ? '#1f8a4ac8' : cam ? '#1c1430a0' : '#ffffff1c'; x.fill(); x.strokeStyle = L.c + (done ? 'ff' : '90'); x.lineWidth = U * .005; x.stroke();
      ball(x, add.x, add.y, add.r * (1 + (Q.on === b.k + '+' ? .05 : 0)), b.k, 0); txt(L.sign, add.x, add.y - add.r * .12, add.r * .72, '#fff'); txt(T.particles[i], add.x, add.y + add.r * .5, add.r * .34, '#fff', add.r * 1.6);
      x.beginPath(); x.arc(less.x, less.y, less.r, 0, TAU); x.fillStyle = h[b.k] ? '#fff' : '#ffffff50'; x.fill(); x.strokeStyle = INK; x.lineWidth = less.r * .12; x.stroke(); x.beginPath(); x.moveTo(less.x - less.r * .45, less.y); x.lineTo(less.x + less.r * .45, less.y); x.lineWidth = less.r * .28; x.stroke();
      const size = b.tall ? b.h * .25 : b.h * .42; txt(easy ? `${h[b.k]}/${Q.want[b.k]}` : String(h[b.k]), num.x, num.y, size, '#fff', b.tall ? b.w * .42 : b.w * .3);
      for (const [o, id] of [[add, b.k + '+'], [less, b.k + '-']]) { if (hint === id) { x.beginPath(); x.arc(o.x, o.y, o.r * 1.12, 0, TAU); x.strokeStyle = `rgba(255,225,77,${.65 + .35 * Math.sin(t * 6)})`; x.lineWidth = o.r * .16; x.stroke(); } const v = cam && Q.on === id ? Q.held / (Q.first ? HOLD : NEXT) : 0; if (v > .03) for (const [c, w] of [[INK, .24], ['#ffcb2e', .14]]) { x.beginPath(); x.arc(o.x, o.y, o.r * 1.05, -TAU / 4, -TAU / 4 + TAU * clamp(v, 0, 1)); x.strokeStyle = c; x.lineWidth = o.r * w; x.stroke(); } }
    });
    if (won && W > H) { const z = Math.min(R * .75, W * .16); x.drawImage(sticker('robot-sevinc'), W * .1 - z / 2, H * .86 - z / 2 + Math.sin(t * 6) * z * .03, z, z); }
    x.restore();
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  atomFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function ball(x, X, Y, r, k, glow) { const { c, d } = LOOK[k]; if (glow) { const g = x.createRadialGradient(X, Y, r * .5, X, Y, r * 2); g.addColorStop(0, c + '90'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r * 2, 0, TAU); x.fill(); } const g = x.createRadialGradient(X - r * .35, Y - r * .4, r * .1, X, Y, r * 1.05); g.addColorStop(0, '#fff'); g.addColorStop(.28, c); g.addColorStop(1, d); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = g; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .07; x.stroke(); }
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
