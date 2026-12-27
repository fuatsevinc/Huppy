// Terazi: soldaki oyuncağın ağırlığını, sağ kefeye ağırlık koyarak eşitle.
// Terazi gerçekten yatar: fark büyüdükçe daha çok eğilir, ortadaki işaret hangi yanın ağır olduğunu yazar.
// Dokunarak oynarken parçalar carry.js ile sürüklenir ya da önce ağırlığa sonra kefeye dokunulur. Kamerada grab.js ile tutulur.
// Görüntü scale3d.js içindeki üç boyutlu sahnedir; sahne açılamazsa düz çizim kalır. Yerleri iki durumda da buradaki kurallar hesaplar.
import './carry.js';
import { pinchOf } from './grab.js';
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './seek.js';
import './rooms.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), int = (a, b) => a + (Math.random() * (b - a + 1) | 0), pickOne = a => a[Math.random() * a.length | 0];
const ART = ['robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam'], STARS = [10, 17, 22];
GAMES.push({ id: 'scale', icon: 'terazi', art: ART, front: true, load: () => import('./scale3d.js').then(m => m.open()), modes: ['kolay', 'gizli', 'iki', 'zor'].map(id => ({ id, stars: STARS })) });
SPRITES.push('terazi');

export const ROUNDS = 8, HOLD = .8;
// to: oyuncağın en çok ağırlığı, n: tepsideki ağırlık sayısı, max: en büyük ağırlık. hidden: ağırlığı yazmaz. both: iki kefeye de konur, çözüm bunu gerektirir.
export const RULES = {
  kolay: { from: 4, to: 10, n: 5, max: 6 }, gizli: { from: 4, to: 15, n: 5, max: 9, hidden: true },
  iki: { from: 2, to: 10, n: 4, max: 12, both: true }, zor: { from: 4, to: 20, n: 5, max: 14, both: true, hidden: true },
};
const TOYS = ['ördek', 'ayı', 'araba', 'roket', 'gemi', 'davul', 'top', 'elma'], COLORS = ['#ff3d5a', '#ff8a14', '#e0a800', '#1fa84a', '#1e7bff', '#8b3ff0'];
// En az parçayla çözüm: 1 sağ kefe, -1 oyuncağın yanı, 0 tepside kalır.
export function solve(target, list, both) {
  let best = null; const go = (i, sum, s, used) => { if (best && used >= best.used) return; if (i === list.length) { if (sum === target) best = { s: [...s], used }; return; } for (const k of both ? [0, 1, -1] : [0, 1]) { s[i] = k; go(i + 1, sum + k * list[i], s, used + (k ? 1 : 0)); } }; go(0, 0, [], 0); return best && best.s;
}
export function newLoad(mode, k = 0) {
  const R = RULES[mode], early = k < 2;
  for (;;) {
    const target = int(R.from, early ? Math.min(R.to, R.from + 5) : R.to), bag = Array.from({ length: R.max }, (_, i) => i + 1).sort(() => Math.random() - .5), list = bag.slice(0, R.n).sort((a, b) => a - b), s = solve(target, list, R.both), used = s && s.filter(Boolean).length;
    // Tek parçayla biten soru yok; iki kefeli sürümde yalnızca sağa koymak yetmez.
    if (!s || used < 2 || early && used > 2 || used > 4 || R.both && solve(target, list, false)) continue; return { target, list, solution: s };
  }
}
// Üç boyutlu kefede yerler: [yana, öne], kefe yarıçapına göre. Oyuncak ortanın gerisinde durur, ağırlıklar çevresine dizilir.
const RING = { toy: [[-.68, .06], [.68, .06], [-.33, .64], [.33, .64], [0, -.86]], free: [[-.31, .52], [.31, .52], [-.62, -.12], [.62, -.12], [0, -.56]] };
export const PITCH = .34, TURN = .6;   // teraziye yukarıdan bakılır; elle en çok bu kadar çevrilir
const SLOTS = { toy: [[-.7, 0], [.7, 0], [-.7, -1], [.7, -1], [-.7, -2], [.7, -2]], free: [[-.27, 0], [.27, 0], [-.8, 0], [.8, 0], [-.27, -1], [.27, -1]] };

Object.assign(Game.prototype, {
  scalePlace() {
    const { U, W, H } = this, tall = H > W, long = H > W * 1.5, arm = U * (tall ? .26 : .37), pw = U * (tall ? .2 : .22), top = tall ? U * (long ? .6 : .44) : H * .22, drop = U * (long ? .5 : tall ? .42 : .34), r = U * (tall ? .058 : .052);
    const low = tall ? H - U * (long ? .14 : .1) : 0, bot = tall ? { x: W * .13, y: low, s: U * (long ? .24 : .17) } : { x: W * .085, y: H * .55, s: Math.min(U * .27, W * .15) };
    return { x: W / 2, top, arm, pw, drop, r, tray: { x: W / 2, y: top + drop + U * (long ? .32 : tall ? .21 : .25) }, chips: { x: tall ? W / 2 : W * .44, y: tall ? U * (long ? .44 : .36) : H * .11 }, bot, hint: tall ? { x: W * .32, y: low, r: U * .062 } : { x: W * .915, y: H * .52, r: U * .062 } };
  },
  // Kefelerin o andaki yeri: kol döner, kefeler hep yatay asılı kalır. a artınca sağ kefe iner.
  scalePans() { const P = this.scalePlace(), a = this.scale_?.a || 0; return [-1, 1].map(s => { const X = s * Math.cos(a) * P.arm, Y = s * Math.sin(a) * P.arm; if (!this.scaleDeep()) return { x: P.x + X, hook: P.top + Y, y: P.top + Y + P.drop }; const p = this.scaleAt(X, Y + P.drop, 0); return { x: p.x, y: p.y, hook: this.scaleAt(X, Y, 0).y }; }); },
  scaleDeep() { return !!this.view?.scene; },
  // Teraziye göre bir yerin ekrandaki karşılığı. Yerler kolun ortasından ölçülür: x sağa, y aşağı, z oyuncuya doğru.
  scaleAt(x, y, z) { const { W, H } = this, P = this.scalePlace(), w = this.scale_?.yaw || 0, X = x * Math.cos(w) + z * Math.sin(w), q = z * Math.cos(w) - x * Math.sin(w), Y = y * Math.cos(PITCH) + q * Math.sin(PITCH), Z = q * Math.cos(PITCH) - y * Math.sin(PITCH), k = 1 / (1 - Z / (H * 2.8)); return { x: W / 2 + (P.x + X - W / 2) * k, y: H / 2 + (P.top + Y - H / 2) * k, z: Z }; },
  // Bırakılan yer hangi kefeye gider? Ekranın o yarısı yeter, kefeye tam denk getirmek gerekmez. Tepsinin çevresi tepsidir.
  scaleZone(x, y) { const P = this.scalePlace(), low = Math.max(...this.scalePans().map(p => p.y)) + this.U * .04, side = x > P.x - (RULES[this.mode.id].both ? 0 : P.arm * .3) ? 1 : 0; return y > Math.max(low, P.tray.y - P.r * 1.9) ? null : side; },
  scaleSpots() { const S = this.scale_; return S ? [...S.things, ...this.scalePans().map(p => ({ x: p.x, y: p.y - this.U * .05 }))] : []; },
  scaleDeal(k) {
    const old = this.scale_, P = this.scalePlace(), q = newLoad(this.mode.id, k), toy = pickOne(TOYS.filter(t => t !== old?.toy)); this.grips?.clear(); this.chosen = null;
    this.scale_ = { ...q, k, toy, things: q.list.map((v, i) => ({ v, i, side: null, slot: 0, r: P.r, x: this.W / 2, y: this.H + P.r * 2, z: 0, rx: 0, rz: 0 })), a: 0, va: 0, yaw: old?.yaw || 0, spin: null, rest: 0, near: [], show: 0, t: 0, idle: 0, moves: 0, hints: 0, hold: 0, won: 0, glow: null, over: 0 }; this.scaleHome();
  },
  // Sağ eksi sol: oyuncak hep soldadır.
  scaleDiff() { const S = this.scale_; return S.things.reduce((d, t) => d + (t.side === null ? 0 : t.side ? t.v : -t.v), -S.target); },
  scaleHome() {
    const S = this.scale_, P = this.scalePlace(), pans = this.scalePans(), n = S.things.length, gap = Math.min(P.r * 2.7, this.W * .9 / n);
    for (const t of S.things) { t.r = P.r; if (t.side === null) { t.hx = P.tray.x + (t.i - (n - 1) / 2) * gap; t.hy = P.tray.y; t.hz = 0; } else if (this.scaleDeep()) { const s = t.side ? 1 : -1, [u, v] = RING[t.side ? 'free' : 'toy'][t.slot], p = this.scaleAt(s * Math.cos(S.a) * P.arm + u * P.pw, s * Math.sin(S.a) * P.arm + P.drop - P.r, v * P.pw); t.hx = p.x; t.hy = p.y; t.hz = p.z; } else { const [u, v] = SLOTS[t.side ? 'free' : 'toy'][t.slot]; t.hx = pans[t.side].x + u * P.pw; t.hy = pans[t.side].y - P.r + v * P.r * 1.95; } }
  },
  // Üç boyutlu kefede ağırlık, bırakıldığı yere en yakın boş yere oturur: sağa, sola, öne ya da arkaya.
  scaleSet(t, side) {
    const S = this.scale_; t.side = null; if (side === null) return; const full = S.things.filter(o => o.side === side).map(o => o.slot), deep = this.scaleDeep(), list = (deep ? RING : SLOTS)[side ? 'free' : 'toy'], P = this.scalePlace(), p = this.scalePans()[side];
    const spare = list.map((_, i) => i).filter(i => !full.includes(i)), far = i => Math.hypot((t.x - p.x) / P.pw - list[i][0], clamp((t.z || 0) / P.pw, -1, 1) - list[i][1]); t.slot = deep ? spare.reduce((b, i) => far(i) < far(b) ? i : b) : spare[0]; t.side = side;
  },
  // Direğinden tutulan terazi elle çevrilir; bırakılınca bir süre öyle kalır, sonra yavaşça öne döner.
  scaleSpin(dt, list) {
    const S = this.scale_, { U } = this, P = this.scalePlace(); if (!this.scaleDeep()) return;
    if (S.spin) { const h = list.find(h => h.id === S.spin.id && h.shut); if (h) { S.spin.lost = 0; S.yaw += (clamp(S.spin.yaw + (h.x - S.spin.x) / U * 2.4, -TURN, TURN) - S.yaw) * (1 - Math.exp(-dt * 16)); S.rest = 0; S.idle = 0; } else if ((S.spin.lost += dt) > .3) S.spin = null; }
    else { const h = list.find(h => h.fresh && !h.near && Math.abs(h.x - P.x) < U * .075 && h.y > P.top - U * .09 && h.y < P.top + P.drop + U * .09); if (h) S.spin = { id: h.id, x: h.x, yaw: S.yaw, lost: 0 }; else if ((S.rest += dt) > 3) S.yaw *= Math.exp(-dt * 1.6); }
  },
  // Derinlik ve sallanma yalnızca görüntü içindir: ağırlık taşınırken arkada kalır, durunca dikleşir.
  scaleSwing(dt) {
    const S = this.scale_, k = 1 - Math.exp(-dt * 8), far = this.H * 2.8; for (const t of S.things) {
      const g = this.grips?.get(t), vx = (t.x - (t.px ?? t.x)) / dt / this.U, vy = (t.y - (t.py ?? t.y)) / dt / this.U; t.px = t.x; t.py = t.y;
      const z = g ? this.touch ? this.U * .22 : far * (1 - 1 / g.near) : t.hz || 0; t.z += (z - t.z) * k; t.rz += ((g ? clamp(vx * .22, -.5, .5) - (g.turn || 0) * .7 : 0) - t.rz) * k; t.rx += ((g ? clamp(-vy * .16, -.4, .4) : 0) - t.rx) * k;
    }
  },
  scaleHint() { const S = this.scale_, bad = S.things.filter(t => (t.side === null ? 0 : t.side ? 1 : -1) !== S.solution[t.i]); if (!bad.length || S.glow) return; S.hints++; S.idle = 0; const t = bad.find(t => t.side !== null) || pickOne(bad), to = S.solution[t.i]; S.glow = { t, side: to ? (to > 0 ? 1 : 0) : null, age: 0 }; this.say('pop', .6); },
  scale(dt, hands) {
    this.stars = this.mode.stars; if (!this.scale_) this.scaleDeal(0); const S = this.scale_, R = RULES[this.mode.id]; S.t += dt; S.idle += dt; S.show = Math.max(0, S.show - dt); if (S.glow && (S.glow.age += dt) > 4) S.glow = null;
    // Kol yaylı gibi yeni dengesine gider, biraz sallanıp durur.
    const d = this.scaleDiff(), goal = .3 * d / (Math.abs(d) + 4); for (let i = 0; i < 2; i++) { const h = dt / 2; S.va += ((goal - S.a) * 60 - S.va * 6) * h; S.a += S.va * h; } this.scaleHome();
    if (S.won) { S.won += dt; S.near = []; this.carry(dt, [], S.things); this.scaleSwing(dt); if (S.won > 2.8) { if (S.k + 1 >= ROUNDS) this.finish(); else this.scaleDeal(S.k + 1); } return; }
    const P = this.scalePlace(), near = p => Math.hypot(p.x - P.hint.x, p.y - P.hint.y) < P.hint.r * 1.25, zone = (x, y) => this.scaleZone(x, y);
    if (this.touch) { for (const h of hands) if (h.tap && near(h.l[8])) { h.tap = false; this.scaleHint(); } }
    else { const on = hands.some(h => near(h.l[8]) && ![...(this.grips?.values() || [])].some(g => g.id === h.id)); S.over = on ? S.over + dt : 0; if (S.over > 1) { S.over = -9; this.scaleHint(); } }
    let out; if (this.touch) { const pole = S.spin || !this.chosen; out = this.carry(dt, hands, S.things); this.scaleSpin(dt, pole ? hands.map(h => ({ id: h.id, shut: true, fresh: h.tap, near: [...this.grips.values()].some(g => g.id === h.id), x: h.l[8].x, y: h.l[8].y })) : []); }
    else { const g = this.grab(dt, hands, S.things, (x, y) => zone(x, y) !== null); out = g.out; S.near = g.over; this.scaleSpin(dt, g.free); }
    this.scaleSwing(dt);
    for (const { thing: t, x, y } of out) {
      S.idle = 0; if (S.glow?.t === t) S.glow = null; const side = zone(x, y), was = t.from ?? t.side; t.from = null;
      if (side === null) { this.scaleSet(t, null); continue; } if (!side && !R.both) { this.scaleSet(t, null); this.say('miss', .5); S.show = 1.6; continue; }   // oyuncağın yanına konmaz: doğru kefe parlar
      if (S.things.filter(o => o !== t && o.side === side).length >= RING.free.length) { this.scaleSet(t, null); continue; } this.scaleSet(t, side); if (was !== side) S.moves++; this.say('bounce', .6);
    }
    // Kefeden kaldırılan ağırlık artık tartılmaz.
    for (const t of S.things) if (t.side !== null && this.carried(t)) { const g = this.grips.get(t); if (g.far || g.by !== 'tap') { t.from = t.side; t.side = null; } }
    const still = !S.things.some(t => this.carried(t)) && !this.scaleDiff(); S.hold = still ? S.hold + dt : 0;
    if (S.hold > HOLD) {
      // Az hamle üç, çok hamle iki, ipucuyla bir puan. Ağırlık gizliyken deneme payı daha geniştir.
      const least = S.solution.filter(Boolean).length, n = S.hints ? 1 : S.moves <= least + (R.hidden ? 4 : 1) ? 3 : 2; S.won = .001; S.points = n; this.gain(n, P.x, P.top - this.U * .06); this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); this.burst(P.x, P.top, '#ffcb2e', 26); this.confetti(); this.say('star');
    }
  },

  // ---- çizim
  scaleWeight(x, t, X, Y, r, o = {}) {
    const c = COLORS[t.i % COLORS.length]; x.save(); x.translate(X, Y); if (o.big) x.scale(1.12, 1.12); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = r * .13;
    if (o.glow) { x.strokeStyle = '#ffcb2e'; x.lineWidth = r * .5; x.beginPath(); x.roundRect(-r, -r, r * 2, r * 2, r * .3); x.stroke(); x.strokeStyle = INK; x.lineWidth = r * .13; }
    x.beginPath(); x.roundRect(-r * .36, -r, r * .72, r * .6, r * .2); x.fillStyle = '#e9e6f7'; x.fill(); x.stroke(); x.beginPath(); x.moveTo(-r * .7, -r * .55); x.lineTo(r * .7, -r * .55); x.lineTo(r * .95, r); x.lineTo(-r * .95, r); x.closePath(); x.fillStyle = c; x.fill(); x.stroke(); x.fillStyle = '#ffffff45'; x.beginPath(); x.moveTo(-r * .6, -r * .42); x.lineTo(-r * .32, -r * .42); x.lineTo(-r * .45, r * .86); x.lineTo(-r * .8, r * .86); x.fill();
    x.font = `800 ${r * 1.12}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = r * .22; x.strokeText(t.v, 0, r * .28); x.fillStyle = '#fff'; x.fillText(t.v, 0, r * .28); x.restore();
  },
  scaleDraw(x) {
    const S = this.scale_; if (!S || this.over) return; if (this.scaleDeep()) { this.scaleDeepDraw(x); return; } const { U } = this, P = this.scalePlace(), pans = this.scalePans(), t = this.clock, R = RULES[this.mode.id], d = this.scaleDiff(), ok = !!S.won, L = U * .009, label = (s, X, Y, size, c = '#fff', line = INK) => { x.font = `800 ${size}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = line; x.lineWidth = size * .2; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; const fin = (f, w = L) => { x.fillStyle = f; x.fill(); x.strokeStyle = INK; x.lineWidth = w; x.stroke(); };
    // Tepsi, ayak ve kol.
    const n = S.things.length, tw = Math.min(P.r * 2.7, this.W * .9 / n) * n + P.r * .5; x.beginPath(); x.roundRect(P.tray.x - tw / 2, P.tray.y + P.r * .72, tw, P.r * .62, P.r * .25); fin('#c98a4a');
    const foot = P.top + P.drop + U * .075; x.beginPath(); x.roundRect(P.x - U * .018, P.top, U * .036, foot - P.top, U * .012); fin('#ffcb2e'); x.beginPath(); x.roundRect(P.x - U * .1, foot - U * .02, U * .2, U * .035, U * .016); fin('#e0a33a');
    pans.forEach((p, k) => {
      const glow = S.glow && S.glow.side === k; x.strokeStyle = INK; x.lineWidth = L * .8; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(p.x, p.hook); x.lineTo(p.x + s * P.pw * .96, p.y); x.stroke(); }
      x.beginPath(); x.moveTo(p.x - P.pw * 1.05, p.y); x.lineTo(p.x + P.pw * 1.05, p.y); x.quadraticCurveTo(p.x + P.pw * .8, p.y + U * .06, p.x, p.y + U * .06); x.quadraticCurveTo(p.x - P.pw * .8, p.y + U * .06, p.x - P.pw * 1.05, p.y); x.closePath(); fin(ok ? '#5fe08a' : glow ? '#fff3a8' : k ? '#7fb8ff' : '#ff9ab0');
    });
    x.strokeStyle = INK; x.lineWidth = U * .04; x.beginPath(); x.moveTo(pans[0].x, pans[0].hook); x.lineTo(pans[1].x, pans[1].hook); x.stroke(); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .024; x.stroke(); for (const p of pans) { x.beginPath(); x.arc(p.x, p.hook, U * .018, 0, TAU); fin('#fff'); }
    // Ortadaki işaret: soldaki sağdakinden büyük, küçük ya da ona eşit.
    x.beginPath(); x.arc(P.x, P.top, U * .058, 0, TAU); fin(ok ? '#1fc24a' : '#fff'); label(d > 0 ? '<' : d < 0 ? '>' : '=', P.x, P.top + U * .004, U * .08, ok ? '#fff' : '#4b2fb8', ok ? '#0f6b2f' : '#fff');
    const p = pans[0], q = U * .21, hop = ok ? Math.abs(Math.sin(t * 8)) * U * .02 : 0; x.drawImage(sticker(S.toy), p.x - q / 2, p.y - q * .84 - hop, q, q); const by = p.y - q * .3; x.beginPath(); x.arc(p.x, by, U * .04, 0, TAU); fin('#fff', L * .8); const show = !R.hidden || ok; label(show ? S.target : '?', p.x, by + U * .003, U * .05, INK, '#fff');
    // Kolay sürümde sağ kefedeki toplam yazılır.
    if (this.mode.id === 'kolay' || ok) { const sum = S.things.reduce((s, o) => s + (o.side === 1 ? o.v : 0), 0); if (sum) label(sum, pans[1].x, pans[1].y + U * .088, U * .06, ok ? '#7dff9b' : '#fff'); if (ok) label(sum, pans[0].x, pans[0].y + U * .088, U * .06, '#7dff9b'); }
    for (const o of S.things) if (!this.carried(o)) this.scaleWeight(x, o, o.x, o.y, P.r, { glow: this.chosen === o || S.glow?.t === o && Math.sin(t * 9) > -.4 });
    if (S.glow) { const to = S.glow.side === null ? { x: P.tray.x, y: P.tray.y } : pans[S.glow.side], f = S.glow.age * .8 % 1, X = S.glow.t.x + (to.x - S.glow.t.x) * f, Y = S.glow.t.y + (to.y - P.r * 2 - S.glow.t.y) * f; x.globalAlpha = .55 * (1 - f * .6); this.scaleWeight(x, S.glow.t, X, Y, P.r); x.globalAlpha = 1; }
    this.scaleAround(x);
    if (this.touch) for (const o of S.things) if (this.carried(o)) this.scaleWeight(x, o, o.x, o.y, P.r, { big: true }); x.restore();
  },
  // Robot, ipucu düğmesi ve soru noktaları iki çizimde de aynıdır.
  scaleAround(x) {
    const S = this.scale_, { U } = this, P = this.scalePlace(), t = this.clock, d = this.scaleDiff(), ok = !!S.won, L = U * .009, fin = (f, w = L) => { x.fillStyle = f; x.fill(); x.strokeStyle = INK; x.lineWidth = w; x.stroke(); };
    for (let i = 0; i < ROUNDS; i++) { x.beginPath(); x.arc(P.chips.x + (i - (ROUNDS - 1) / 2) * U * .045, P.chips.y, U * .014, 0, TAU); fin(i < S.k || i === S.k && ok ? '#3ed35c' : i === S.k ? '#ffcb2e' : '#ffffff70', U * .005); }
    const b = P.bot, mood = ok ? 'robot-sevinc' : S.idle > 25 ? 'robot-uyku' : S.k === 0 && S.t < 2 ? 'robot-merhaba' : d === 0 ? 'robot-tamam' : 'robot-dusun'; this.roomsBot(x, mood, b.x, b.y, b.s, { t, seed: 1, tilt: S.a * .5, jump: ok ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
    if (!ok) { const h = P.hint, r = h.r * (S.idle > 15 ? 1 + .08 * Math.sin(t * 6) : 1); x.beginPath(); x.arc(h.x, h.y, r, 0, TAU); fin('#fff', U * .007); x.font = `800 ${r * 1.25}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText('?', h.x, h.y + r * .08); if (S.over > .05) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.beginPath(); x.arc(h.x, h.y, r * 1.15, -TAU / 4, -TAU / 4 + TAU * clamp(S.over, 0, 1)); x.stroke(); } }
  },
  // Üç boyutlu sahne, üstünde yazılar: ortada karşılaştırma işareti, kefelerin önünde ağırlık etiketleri.
  scaleDeepDraw(x) {
    const S = this.scale_, { U, W, H } = this, P = this.scalePlace(), R = RULES[this.mode.id], d = this.scaleDiff(), ok = !!S.won, look = this.view.scene, sum = S.things.reduce((s, o) => s + (o.side === 1 ? o.v : 0), 0);
    const glow = o => this.chosen === o || S.near.includes(o) ? 1 : S.glow?.t === o ? .6 + .4 * Math.sin(this.clock * 9) : 0, aim = S.things.filter(o => this.carried(o)).map(o => this.scaleZone(o.x, o.y));
    const lit = [0, 1].map(k => ok ? 2 : S.glow?.side === k || aim.includes(k) && (k || R.both) || k && S.show > 0 ? 1 : aim.length && (k || R.both) ? .45 : 0), to = S.glow && (S.glow.side === null ? { x: P.tray.x, y: P.tray.y } : this.scalePans()[S.glow.side]), f = S.glow ? S.glow.age * .8 % 1 : 0;
    x.save(); x.lineCap = x.lineJoin = 'round';
    x.drawImage(look.render({ W, H, U, P, S, pitch: PITCH, lit, t: this.clock, ok, glow, front: false, shown: o => !this.carried(o), ghost: to && { o: S.glow.t, x: S.glow.t.x + (to.x - S.glow.t.x) * f, y: S.glow.t.y + (to.y - P.r * 2 - S.glow.t.y) * f, a: .6 * (1 - f * .6) } }), 0, 0, W, H);
    const label = (s, X, Y, size, c, line) => { x.font = `800 ${size}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = line; x.lineWidth = size * .2; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); }, m = this.scaleAt(0, 0, U * .05); label(d > 0 ? '<' : d < 0 ? '>' : '=', m.x, m.y + U * .004, U * .08, ok ? '#fff' : '#4b2fb8', ok ? '#0f6b2f' : '#fff');
    const tag = (k, s, big) => { const q = this.scalePans()[k], p = { x: q.x, y: q.y + P.pw * .36 + U * .03 }, w = U * (big ? .06 : .05); x.beginPath(); x.roundRect(p.x - w, p.y - U * .032, w * 2, U * .064, U * .032); x.fillStyle = ok ? '#1fa84a' : '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .006; x.stroke(); x.font = `800 ${U * .05}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ok ? '#fff' : INK; x.fillText(s, p.x, p.y + U * .004); };
    tag(0, R.hidden && !ok ? '?' : S.target); if (sum && (this.mode.id === 'kolay' || ok)) tag(1, sum);
    this.scaleAround(x); if (this.touch) this.scaleFront(x); x.restore();
  },
  // Taşınan ve parmakların altındaki ağırlık kamerada elin de önündedir, yoksa avucun arkasında kalırdı.
  scaleFront(x, hands = []) {
    const S = this.scale_; if (!S || this.over) return; if (this.scaleDeep()) { this.scaleDeepFront(x, hands); return; } for (const o of S.things) if (this.carried(o)) this.scaleWeight(x, o, o.x, o.y, o.r, { big: true });
  },
  scaleDeepFront(x, hands) {
    const S = this.scale_, { U, W, H } = this, list = S.things.filter(o => this.carried(o) || S.near.includes(o)); if (list.length) x.drawImage(this.view.scene.render({ W, H, U, P: this.scalePlace(), S, pitch: PITCH, lit: [0, 0], t: this.clock, glow: o => S.near.includes(o) ? 1 : 0, front: true, shown: o => list.includes(o) }), 0, 0, W, H);
    // Boş elde halka iki parmağın arasını gösterir: parmaklar kapandıkça daralır, kapanınca ağırlık tutulur.
    if (S.won) return; const busy = new Set([...(this.grips?.values() || [])].map(g => g.id)); x.save(); for (const h of hands) { if (busy.has(this.ids.get(h))) continue; const p = pinchOf(h), r = clamp(p.gap * p.palm * .4, U * .018, U * .06); for (const [c, w] of [[INK, .012], [p.gap < .4 ? '#5fe08a' : '#ffe14d', .006]]) { x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } } x.restore();
  },
});
