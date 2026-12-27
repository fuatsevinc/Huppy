// Saati kur: akrep ve yelkovanı tutup karttaki saate getir.
// Saat tek sayıyla tutulur (on ikiden bu yana geçen dakika), bu yüzden akrep hep gerçek saatteki yerindedir: yelkovan dönünce o da ilerler.
// 'oku' sürümünde kollar durur, oyuncu saatin gösterdiği zamanı üç karttan seçer.
// Kollar carry.js ile tutulur; dokunarak oynarken önce kola, sonra gideceği sayıya dokunmak da yeter.
import './carry.js';
import { GAMES, Game, SPRITES } from './games.js';
import './seek.js';
import './rooms.js';
import { fill, T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', DAY = 720, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), int = (a, b) => a + (Math.random() * (b - a + 1) | 0), pickOne = a => a[Math.random() * a.length | 0], mod = (v, n) => (v % n + n) % n, near0 = v => mod(v + DAY / 2, DAY) - DAY / 2;
const ART = ['robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam'], STARS = [10, 17, 22], HOUR = '#ff3d5a', MIN = '#1e7bff';
GAMES.push({ id: 'hours', icon: 'saat', art: ART, front: true, modes: ['tam', 'oku', 'bucuk', 'dakika', 'sonra'].map(id => ({ id, stars: STARS })) });
SPRITES.push('saat');

export const ROUNDS = 8, HOLD = .7;
// step: yelkovanın durduğu yerler, dakika.
export const RULES = { tam: { step: 60 }, bucuk: { step: 15 }, dakika: { step: 5 }, sonra: { step: 5, add: true }, oku: { step: 5, read: true } };
export const digital = t => `${Math.floor(mod(t, DAY) / 60) || 12}:${String(mod(t, DAY) % 60).padStart(2, '0')}`;
// Okurken en sık yapılan yanlışlar: iki kolu karıştırmak ve akrebin yaklaştığı sayıyı saat sanmak.
export function readings(t) {
  const h = Math.floor(t / 60), m = t % 60, out = [t], add = v => { v = mod(v, DAY); if (out.length < 3 && !out.includes(v)) out.push(v); };
  add(m / 5 % 12 * 60 + h * 5); add(m >= 30 ? t + 60 : t - 60); add(t + 30); add(t - 60);
  return out.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
}
// from: saatin açılışta gösterdiği. target: kurulacak saat. add: sonra ya da önce sürümünde eklenen dakika.
export function newTime(mode, k = 0) {
  const { step, add, read } = RULES[mode], early = k < 3;
  if (read) { const target = int(0, 11) * 60 + (early ? pickOne([0, 30]) : k < 6 ? pickOne([15, 30, 45]) : pickOne([5, 10, 20, 25, 35, 40, 50, 55])); return { from: target, target, options: readings(target) }; }
  if (add) { const from = int(0, 11) * 60 + (early ? pickOne([0, 15, 30]) : int(0, 11) * 5), n = early ? pickOne([15, 30, 45]) : k < 6 ? pickOne([10, 20, 25, 35, 40, 50, 60, 75, 90]) : -pickOne([10, 15, 20, 30, 45]); return { from, add: n, target: mod(from + n, DAY) }; }
  if (mode === 'tam') return { from: 0, target: int(1, 11) * 60 };
  // İlk sorularda buçuk, sonra çeyrekler; akrep de yelkovan da yerinden oynamalı.
  for (;;) { const minute = mode === 'bucuk' ? early ? 30 : pickOne([0, 15, 30, 45]) : int(1, 11) * 5, target = int(0, 11) * 60 + minute, from = int(0, 11) * 60 + int(0, 60 / step - 1) * step; if (from % 60 !== minute && Math.abs(near0(target - from)) > 60) return { from, target }; }
}

Object.assign(Game.prototype, {
  hoursPlace() {
    const { U, W, H } = this, long = H > W * 1.5, tall = H > W, read = RULES[this.mode.id].read;
    // Yan tutulan telefonda düğmeler sağ üstte yer kaplar: saat onların soluna, kart altlarına.
    if (!tall && Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500) {
      const px = W / globalThis.innerWidth, R = U * .345, x = Math.max(R * 1.1, (W - 304 * px) / 2), left = x + R * 1.12, right = W - 10 * px, mid = (left + right) / 2, wide = right - left, w = read ? wide * .315 : Math.min(U * .36, wide * .7), h = Math.min(w * .62, U * .22), y = 140 * px + h / 2, low = (y + h / 2 + H) / 2, s = Math.min(U * .26, H - y - h / 2);
      return { R, face: { x, y: H * .5 }, card: { x: mid, y, w, h }, cards: [-1, 0, 1].map(i => ({ x: mid + i * wide * .34, y, w, h })), chips: { x: mid, y: 127 * px }, bot: { x: left + wide * .2, y: low, s }, hint: { x: left + wide * .52, y: low, r: U * .06 } };
    }
    // Kamerada saat biraz yukarıda ve küçük durur: bileği görüntüden çıkmayan yakındaki el en alttaki topuza da yetişsin.
    if (!tall) {
      const R = U * (this.touch ? .35 : .325), side = W / 2 - R, x = side / 2, w = Math.min(U * .32, side * .86), y = this.touch ? .52 : .465;
      if (read) { const h = Math.min(w * .62, H * .18); return { R, face: { x: W / 2, y: H * y }, cards: [.24, .44, .64].map(y => ({ x, y: H * y, w, h })), chips: { x: W / 2, y: H * .06 }, bot: { x, y: H * .87, s: H * .2 }, hint: { x: W - x, y: H * .6, r: U * .06 } }; }
      return { R, face: { x: W / 2, y: H * y }, card: { x, y: H * .31, w, h: w * .62 }, chips: { x: W / 2, y: H * .06 }, bot: { x, y: H * .68, s: Math.min(U * .34, side * .8) }, hint: { x: W - x, y: H * .6, r: U * .06 } };
    }
    const top = U * (long ? .7 : .62), low = H - U * (long ? .14 : .11), R = Math.min(U * .42, (H - U * (long ? .25 : .23) - top) / 2); return { R, face: { x: W / 2, y: top + R }, card: { x: W * .42, y: U * (long ? .57 : .49), w: U * .36, h: U * .19 }, cards: [.18, .5, .82].map(x => ({ x: W * x, y: U * (long ? .57 : .49), w: W * .29, h: U * .17 })), chips: { x: W * .42, y: U * (long ? .435 : .36) }, bot: { x: W * .13, y: low, s: U * (long ? .22 : .17) }, hint: { x: W * .32, y: low, r: U * .06 } };
  },
  hoursOver(p) { return RULES[this.mode.id].read ? this.hoursPlace().cards.findIndex(q => Math.abs(p.x - q.x) < q.w / 2 && Math.abs(p.y - q.y) < q.h / 2) : -1; },
  // Klavyeyle de oynanır: kolların topuzları, iki halkada on ikişer yer ve ipucu düğmesi.
  hoursSpots() { const S = this.hours_, P = this.hoursPlace(); return !S ? [] : S.options ? [...P.cards, P.hint] : [...S.things, ...[.33, .84].flatMap(d => Array.from({ length: 12 }, (_, i) => this.hoursAt(i / 12 * TAU, d))), P.hint]; },
  hoursAt(a, d) { const { face: c, R } = this.hoursPlace(); return { x: c.x + Math.sin(a) * R * d, y: c.y - Math.cos(a) * R * d }; },
  hoursDeal(k) {
    const old = this.hours_; let q; do q = newTime(this.mode.id, k); while (old && old.target === q.target); this.grips?.clear(); this.chosen = null;
    const hand = (id, d) => ({ id, d, r: 1, x: 0, y: 0 }); this.hours_ = { ...q, k, now: q.from, things: q.options ? [] : this.mode.id === 'tam' ? [hand('hour', .33)] : [hand('hour', .33), hand('minute', .58)], view: old ? old.view : q.from, t: 0, idle: 0, moves: 0, hints: 0, show: 0, hold: 0, won: 0, over: 0, out: [], on: -1, dwell: 0, gap: 0, why: 9, was: null, left: null, at: null, tick: 0 }; this.hoursHome(); for (const t of this.hours_.things) { t.x = t.hx; t.y = t.hy; }
  },
  hoursHome() { const S = this.hours_, { R } = this.hoursPlace(); for (const t of S.things) { const p = this.hoursAt((t.id === 'hour' ? S.view / DAY : S.view / 60) * TAU, t.d); t.r = R * .105; t.hx = p.x; t.hy = p.y; } },
  // Tutulan kol elin gösterdiği yöne döner. Yelkovan on ikiyi geçince saat de değişir; akrep dakikayı bozmadan saatten saate atlar.
  hoursTurn(t, p) {
    const S = this.hours_, { face: c, R } = this.hoursPlace(), dx = p.x - c.x, dy = p.y - c.y; if (Math.hypot(dx, dy) < R * .14) return; const a = mod(Math.atan2(dx, -dy) / TAU, 1), old = S.now;
    if (t.id === 'minute') { const d = mod(a * 60 - S.now % 60 + 30, 60) - 30; S.now = mod(S.now + d, DAY); } else { const m = S.now % 60; S.now = mod(Math.round((a * DAY - m) / 60) * 60 + m, DAY); }
    const n = t.id === 'minute' ? Math.round(S.now / 5) : Math.round(S.now / 60); if (n !== S.tick) { S.tick = n; if (old !== S.now) this.say('tick', .35); }
  },
  hoursHint() { const S = this.hours_; if (S.show > 0) return; S.hints++; S.show = 5; S.idle = 0; this.say('pop', .6); if (S.options) { S.why = 0; const i = S.options.findIndex((v, i) => v !== S.target && !S.out.includes(i)); if (S.out.length < 1) S.out.push(i); } },
  // Yanlış kart kapanır, saat de nasıl okunduğunu gösterir.
  hoursPick(i) {
    const S = this.hours_; if (S.won || S.out.includes(i)) return; S.idle = 0; S.on = -1; S.dwell = 0;
    if (S.options[i] === S.target) return this.hoursWin(Math.max(1, 3 - S.out.length - S.hints));
    S.out.push(i); S.why = 0; this.series = 0; this.say('miss', .5);
  },
  hoursWin(n) {
    const S = this.hours_, P = this.hoursPlace(); S.won = .001; S.show = 0; this.gain(n, P.face.x, P.face.y - P.R * .5); this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); this.burst(P.face.x, P.face.y - P.R, '#ffcb2e', 26); this.confetti(); this.say('star');
  },
  hours(dt, hands) {
    this.stars = this.mode.stars; if (!this.hours_) this.hoursDeal(0); const S = this.hours_, P = this.hoursPlace(), { step } = RULES[this.mode.id]; S.t += dt; S.idle += dt; S.why += dt; if (S.show > 0) S.show -= dt;
    const look = () => { S.view = mod(S.view + near0(S.now - S.view) * (1 - Math.exp(-dt * 16)), DAY); this.hoursHome(); };
    if (S.won) { S.won += dt; look(); this.carry(dt, [], S.things); if (S.won > 2.6) { if (S.k + 1 >= ROUNDS) this.finish(); else this.hoursDeal(S.k + 1); } return; }
    const near = p => Math.hypot(p.x - P.hint.x, p.y - P.hint.y) < P.hint.r * 1.2;
    if (this.touch) { for (const h of hands) if (h.tap && near(h.l[8])) { h.tap = false; this.hoursHint(); } }
    else { const on = hands.some(h => !h.lost && near(h.l[8]) && ![...(this.grips?.values() || [])].some(g => g.id === h.id)); S.over = on ? S.over + dt : S.over > 0 && hands.some(h => h.lost && near(h.l[8])) ? S.over : 0; if (S.over > 1) { S.over = -9; this.hoursHint(); } }
    if (S.options) {
      look(); if (S.t < .6) return;
      if (this.touch) { for (const h of hands) if (h.tap) { const i = this.hoursOver(h.l[8]); if (i >= 0) { h.tap = false; this.hoursPick(i); break; } } return; }
      // Kamerada kartın üstünde bir saniye beklenir; kaybolan el sayılmaz, ama bir an kaybolup dönen elin beklediği süre silinmez.
      const i = hands.filter(h => !h.lost).map(h => this.hoursOver(h.l[8])).find(i => i >= 0 && !S.out.includes(i)) ?? -1; if (i < 0 && S.on >= 0 && hands.some(h => h.lost) && (S.gap += dt) < .5) return; S.gap = 0; if (i !== S.on) { S.on = i; S.dwell = 0; } else if (i >= 0 && (S.dwell += dt) > 1) this.hoursPick(i);
      return;
    }
    // Parmağını kapatmadan oynayan, bıraktığı kolun üstünden çekilmeden bitişikteki öbür kola geçebilir: bekletme yalnızca bırakılan kol içindir.
    for (const s of this.hold_?.values() || []) if (s.block && s.on && s.on !== S.left) s.block = false;
    const drops = this.carry(dt, hands, S.things); for (const t of S.things) if (this.carried(t)) { const g = this.grips.get(t); if (S.was === null) S.was = S.now; if (g.x !== undefined && (g.far || g.by === 'shut' || Math.hypot(g.x - g.x0, g.y - g.y0) > P.R * .09)) { this.hoursTurn(t, g); S.at = { x: g.x, y: g.y }; if (g.by === 'rest' && Math.round(S.now / step) !== Math.round(S.was / step)) g.far = true; /* bir sayı ilerlemek yeter, el durunca bırakılır */ } }
    // Bir sayılık kısa sürükleme de sayılır, dokunuş sanılmaz.
    if (this.chosen && S.at) { drops.push({ thing: this.chosen, ...S.at }); this.chosen = null; }
    // Bırakılan kol en yakın çizgiye oturur.
    for (const { thing: t, x, y } of drops) { S.left = t; this.hoursTurn(t, { x, y }); S.now = mod(Math.round(S.now / step) * step, DAY); if (S.was !== null && S.was !== S.now) { S.moves++; S.show = 0; } S.was = S.at = null; S.idle = 0; this.say('pop', .5); }
    look(); const held = S.things.some(t => this.carried(t)); if (!held && !this.chosen) S.was = null; S.hold = !held && S.now === S.target ? S.hold + dt : 0;
    if (S.hold > HOLD) {
      // Az hamle üç, çok hamle iki, ipucuyla bir puan.
      const least = this.mode.id === 'tam' || S.add ? 1 : 2, n = S.hints ? 1 : S.moves <= least + 1 ? 3 : 2; this.hoursWin(n);
    }
  },

  // ---- çizim
  hoursDraw(x) {
    const S = this.hours_; if (!S || this.over) return; const { U } = this, P = this.hoursPlace(), { R, face: c } = P, t = this.clock, L = U * .008, ok = !!S.won, minutes = RULES[this.mode.id].step === 5, fin = (f, w = L, s = INK) => { x.fillStyle = f; x.fill(); x.strokeStyle = s; x.lineWidth = w; x.stroke(); }, text = (s, X, Y, size, f = INK) => { x.font = `800 ${size}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = f; x.fillText(s, X, Y + size * .05); };
    x.save(); x.lineCap = x.lineJoin = 'round';
    // Çalar saatin zilleri ve ayakları; doğru saatte çalar.
    const ring = ok && S.won < 1.6 ? Math.sin(S.won * 60) * .02 : 0; x.save(); x.translate(c.x, c.y); x.rotate(ring); x.translate(-c.x, -c.y);
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(c.x + s * R * .55, c.y + R * .8); x.lineTo(c.x + s * R * .72, c.y + R * 1.02); x.strokeStyle = INK; x.lineWidth = R * .13; x.stroke(); x.strokeStyle = '#e0a33a'; x.lineWidth = R * .075; x.stroke(); x.save(); x.translate(c.x + s * R * .62, c.y - R * .8); x.rotate(s * .66); x.beginPath(); x.arc(0, 0, R * .24, Math.PI, 0); x.closePath(); fin('#ffcb2e'); x.restore(); }
    x.beginPath(); x.arc(c.x, c.y, R, 0, TAU); x.lineWidth = R * .1; x.strokeStyle = INK; x.stroke(); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = ok ? '#d6ffe2' : '#fffdf6'; x.fill(); x.globalAlpha = 1; x.lineWidth = R * .06; x.strokeStyle = ok ? '#1fc24a' : '#14b8c4'; x.stroke();
    for (let i = 0; i < 60; i++) { const big = i % 5 === 0; if (big && minutes) continue; const a = i / 60 * TAU, p = this.hoursAt(a, .955), q = this.hoursAt(a, big ? .91 : .935); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.strokeStyle = big ? INK : '#8f8aa8'; x.lineWidth = big ? L * 1.2 : L * .5; x.stroke(); }
    for (let i = 0; i < 12; i++) { const p = this.hoursAt(i / 12 * TAU, minutes ? .785 : .8); text(i || 12, p.x, p.y, R * .17); if (minutes) { const q = this.hoursAt(i / 12 * TAU, .925); text(i * 5, q.x, q.y, R * .07, MIN); } }
    // Yanlış okununca: akrebin içinde olduğu dilim ve yelkovanın on ikiden beri aldığı yol.
    if (S.options && S.why < 5) {
      const h = Math.floor(S.target / 60), m = S.target % 60, a = -TAU / 4, g = clamp(S.why * 1.4, 0, 1); x.globalAlpha = .28; x.beginPath(); x.moveTo(c.x, c.y); x.arc(c.x, c.y, R * .7, a + h / 12 * TAU, a + (h + 1) / 12 * TAU); x.closePath(); x.fillStyle = HOUR; x.fill(); x.globalAlpha = 1;
      const p = this.hoursAt(h / 12 * TAU, .785); x.beginPath(); x.arc(p.x, p.y, R * .125, 0, TAU); x.strokeStyle = HOUR; x.lineWidth = L * 1.6; x.stroke(); if (m) { x.beginPath(); x.arc(c.x, c.y, R * .925, a, a + m / 60 * TAU * g); x.strokeStyle = MIN + '66'; x.lineWidth = R * .11; x.stroke(); }
    }
    // Kollar oynadı ama saat tutmuyorsa kurulan saat rakamla görünür: karttakiyle karşılaştırılsın. Kollara en uzak yere yazılır.
    if (!ok && !S.options && S.idle > .5 && S.moves >= (this.mode.id === 'tam' || S.add ? 1 : 2) && S.now !== S.target && S.now % RULES[this.mode.id].step === 0 && !S.things.some(t => this.carried(t))) {
      const away = a => Math.min(...[S.now / 720, S.now / 60].map(v => Math.abs(mod(a - v + .5, 1) - .5))), a = [.5, 0, .25, .75].reduce((b, v) => away(v) > away(b) + .01 ? v : b), p = this.hoursAt(a * TAU, .43), w = R * .5; x.beginPath(); x.roundRect(p.x - w / 2, p.y - R * .11, w, R * .22, R * .06); fin('#e9e4f7', L * .6); text(digital(S.now), p.x, p.y, R * .16);
    }
    // İpucu: kolların durması gereken yer.
    const needle = (a, d, w, f, knob, top) => { const p = this.hoursAt(a, d), b = this.hoursAt(a + Math.PI, .1), e = this.hoursAt(a, d + .1); if (!top) { x.beginPath(); x.moveTo(b.x, b.y); x.lineTo(e.x, e.y); x.strokeStyle = INK; x.lineWidth = w + L * 1.6; x.stroke(); x.strokeStyle = f; x.lineWidth = w; x.stroke(); } if (knob) { x.beginPath(); x.arc(p.x, p.y, knob, 0, TAU); fin(f); x.beginPath(); x.arc(p.x, p.y, knob * .45, 0, TAU); x.fillStyle = '#fff'; x.fill(); } };
    if (S.show > 0 && !S.options) { x.globalAlpha = .3 + .15 * Math.sin(t * 6); needle(S.target / DAY * TAU, .33, R * .09, HOUR, R * .1); if (this.mode.id !== 'tam') needle(S.target / 60 * TAU, .58, R * .065, MIN, R * .1); x.globalAlpha = 1; }
    const lit = id => { const o = S.things.find(o => o.id === id); return o && (this.carried(o) || this.chosen === o); }, k = id => !S.things.some(o => o.id === id) ? 0 : R * (lit(id) ? .13 : .1 + (S.k === 0 && !S.moves && !ok ? .012 * Math.sin(t * 5) : 0));
    needle(S.view / DAY * TAU, .33, R * .09, HOUR, k('hour')); needle(S.view / 60 * TAU, .58, R * .065, MIN, k('minute')); needle(S.view / DAY * TAU, .33, R * .09, HOUR, k('hour'), true); /* yelkovan akrebin topuzunu örtmesin */ x.beginPath(); x.arc(c.x, c.y, R * .07, 0, TAU); fin('#ffcb2e'); x.restore();
    // Karttaki saat.
    if (S.options) P.cards.forEach((q, i) => {
      const gone = S.out.includes(i), right = ok && S.options[i] === S.target; x.globalAlpha = gone || ok && !right ? .35 : 1; x.beginPath(); x.roundRect(q.x - q.w / 2, q.y - q.h / 2, q.w, q.h, q.h * .16); fin(right ? '#1f7a3f' : '#2a2050', L * 1.2, S.on === i ? '#ffcb2e' : '#fff'); text(digital(S.options[i]), q.x, q.y, Math.min(q.h * .62, q.w * .32), '#ffe27a');
      if (gone) { x.beginPath(); x.moveTo(q.x - q.w * .3, q.y); x.lineTo(q.x + q.w * .3, q.y); x.strokeStyle = '#ff6b7f'; x.lineWidth = L * 1.5; x.stroke(); } x.globalAlpha = 1;
      if (S.on === i && S.dwell > .05 && !ok) { const w = q.w * .8; x.lineWidth = L * 1.4; x.strokeStyle = '#ffcb2e'; x.beginPath(); x.moveTo(q.x - w / 2, q.y + q.h * .38); x.lineTo(q.x - w / 2 + w * clamp(S.dwell, 0, 1), q.y + q.h * .38); x.stroke(); }
    });
    const two = S.add;
    if (!S.options) { const q = P.card; x.beginPath(); x.roundRect(q.x - q.w / 2, q.y - q.h / 2, q.w, q.h, q.h * .16); fin(ok ? '#1f7a3f' : '#2a2050', L * 1.2, '#fff'); const size = Math.min(q.h * (two ? .42 : .62), q.w * (two ? .28 : .32)); if (two) { text(digital(S.from), q.x, q.y - q.h * .22, size, '#ffe27a'); const line = `${S.add > 0 ? '+' : '−'} ${fill(T.minutes, { n: Math.abs(S.add) })}`; x.font = `800 ${size}px Rubik,system-ui,sans-serif`; const w = x.measureText?.(line)?.width || 0; text(line, q.x, q.y + q.h * .23, w > q.w * .88 ? size * q.w * .88 / w : size, '#fff'); } else text(digital(S.target), q.x, q.y, size, '#ffe27a'); }
    if (ok && two) { const y = c.y + R * .3, w = R * .62; x.beginPath(); x.roundRect(c.x - w / 2, y - R * .14, w, R * .28, R * .08); fin('#1f7a3f', L, '#fff'); text(digital(S.target), c.x, y, R * .2, '#fff'); }
    for (let i = 0; i < ROUNDS; i++) { x.beginPath(); x.arc(P.chips.x + (i - (ROUNDS - 1) / 2) * U * .045, P.chips.y, U * .014, 0, TAU); fin(i < S.k || i === S.k && ok ? '#3ed35c' : i === S.k ? '#ffcb2e' : '#ffffff70', U * .005); }
    const b = P.bot, mood = ok ? 'robot-sevinc' : S.idle > 25 ? 'robot-uyku' : S.k === 0 && S.t < 2 ? 'robot-merhaba' : !S.options && S.now === S.target ? 'robot-tamam' : 'robot-dusun'; this.roomsBot(x, mood, b.x, b.y, b.s, { t, seed: 1, jump: ok ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
    if (!ok) { const h = P.hint, r = h.r * (S.idle > 15 ? 1 + .08 * Math.sin(t * 6) : 1); x.beginPath(); x.arc(h.x, h.y, r, 0, TAU); fin('#fff', U * .007); text('?', h.x, h.y, r * 1.25, '#4b2fb8'); if (S.over > .05) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.beginPath(); x.arc(h.x, h.y, r * 1.15, -TAU / 4, -TAU / 4 + TAU * clamp(S.over, 0, 1)); x.stroke(); } }
    x.restore();
  },
});
