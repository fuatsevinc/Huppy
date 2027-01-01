// Geri dönüşüm: banttan gelen atık tutulup doğru kutuya atılır. Kutular canlıdır: yaklaşınca kapağını açar, doğruyu yer, yanlışı geri verir.
// Atıklar carry.js ile taşınır. Kutuların rengi ve neyi aldığı, sayfanın dilindeki ülkeye göre değişir (BINS).
import './carry.js';
import { GAMES, Game, sprite, SPRITES, sticker } from './games.js';
import './shapes.js';
import './rooms.js';
import { wrapText } from './facts.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
// Atıklar ve türleri. Depozitolu şişe ve kutular bilerek yok: birçok ülkede onlar markete geri götürülür.
export const WASTE = { gazete: 'paper', karton: 'paper', zarf: 'paper', sampuan: 'plastic', yogurt: 'plastic', konserve: 'metal', ton: 'metal', kavanoz: 'glass', sise: 'glass', elma: 'bio', muz: 'bio', yumurta: 'bio', firca: 'rest', sunger: 'rest' };
const C = { blue: '#2f7df0', yellow: '#ffc61a', green: '#2fae4e', brown: '#9a6238', grey: '#8b8fa3', dark: '#4a4d60', orange: '#ff7a1a', red: '#f0394a', teal: '#1fb8b4' };
const APART = { paper: C.blue, plastic: C.yellow, metal: C.grey, glass: C.green, bio: C.brown, rest: C.dark };
// Ülkelerin kutuları. pack: plastik ve metal ambalaj birlikte; mix: kâğıt da onlarla birlikte.
// Türkiye: Sıfır Atık Yönetmeliği; İtalya: UNI 11686; Hollanda: Rijkswaterstaat; Brezilya: CONAMA 275. Tek bir ülke kuralı olmayan dillerde APART kullanılır.
export const BINS = {
  tr: APART, en: APART, vi: APART, ja: APART,
  de: { paper: C.blue, pack: C.yellow, glass: C.green, bio: C.brown, rest: C.dark },
  es: { paper: C.blue, pack: C.yellow, glass: C.green, bio: C.brown, rest: C.grey },
  fr: { mix: C.yellow, glass: C.green, bio: C.brown, rest: C.grey },
  it: { paper: C.blue, plastic: C.yellow, metal: C.teal, glass: C.green, bio: C.brown, rest: C.grey },
  nl: { paper: C.blue, pack: C.orange, glass: C.yellow, bio: C.green, rest: C.grey },
  pt: { paper: C.blue, plastic: C.red, metal: C.yellow, glass: C.green, bio: C.brown, rest: C.grey },
};
export const takes = (bin, waste) => { const k = WASTE[waste]; return bin === k || bin === 'pack' && (k === 'plastic' || k === 'metal') || bin === 'mix' && ['paper', 'plastic', 'metal'].includes(k); };
export const SETS = 3, LOAD = 6, SIZE = { iki: 2, uc: 3, bul: 3, dort: 4 };
const STARS = [16, 26, 33], names = Object.keys(WASTE);
GAMES.push({ id: 'recycle', icon: 'donusum', art: [...names.map(k => 'a-' + k), 'robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam'], front: true, load: root => import('./recycle3d.js').then(m => m.open(root)), modes: Object.keys(SIZE).map(id => ({ id, stars: STARS })) });
SPRITES.push('donusum');

// Üç posta: { bins, load }. Postada her kutuya en az bir atık düşer, art arda aynı atık gelmez, bütün kutu türleri sırayla görülür.
// "Geri kalan" kutusu en kolay sürümde çıkmaz.
export function newShift(mode, lang) {
  const all = Object.keys(BINS[lang] || APART).filter(k => mode !== 'iki' || k !== 'rest'), n = SIZE[mode], seen = Object.fromEntries([...all, ...names].map(k => [k, 0])), out = [], few = a => mixed(a).sort((x, y) => seen[x] - seen[y]);
  while (out.length < SETS) {
    const bins = few(all).slice(0, n), load = []; for (const b of bins) seen[b]++;
    for (let i = 0; i < LOAD; i++) { const k = few(names.filter(k => takes(bins[i % n], k)))[0]; seen[k]++; load.push(k); }
    let order = mixed(load); for (let i = 0; i < 40 && order.some((k, i) => k === order[i - 1]); i++) order = mixed(load); out.push({ bins: mixed(bins), load: order });
  }
  return out;
}

Object.assign(Game.prototype, {
  recyclePlace() {
    const { U, W, H } = this, n = SIZE[this.mode?.id] || 2, cam = !this.touch, find = this.mode?.id === 'bul', tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500;
    // Kamerada yakındaki el ekranın altına yetişemez: bant ve soru düğmesi yukarıda, kutular altında durur. "Yanlışı bul" sürümünde bant yoktur, kutular onun yerini de kaplar.
    if (W > H) {
      const [top, end] = find ? [tiny ? .375 : .24, cam ? tiny ? .8 : .74 : tiny ? .82 : .8] : cam ? [tiny ? .45 : .43, tiny ? .82 : .8] : tiny ? [.375, .68] : [.24, .65], s = Math.min((end - top) * H / .95, find ? W * .25 : W * .9 / (n * 1.1)), r = Math.min(U * .085, W * .055);
      return { s, gap: find ? s * 1.15 : Math.min(s * 1.35, W * .92 / n), cx: W * (find ? cam ? .53 : .46 : .5), cy: (top + end) / 2 * H - s * .0325, belt: { x: W * (cam && tiny ? .37 : .5), y: H * (cam ? .29 : .775), r, gap: Math.min(U * .24, W * .14), n: 3 }, chips: { x: W * (tiny ? .27 : .44), y: H * .065 }, bot: { x: W * (cam ? .065 : .09), y: H * (find || cam ? .87 : .8), s: Math.min(U * .27, W * .15) * (find || cam ? .7 : 1) }, hint: cam ? { x: W * .06, y: H * .27, r: U * .055 } : { x: W * .915, y: H * (tiny ? .73 : .775), r: U * .055 }, text: { x: W * (tiny ? .3 : .44), y: H * .155, w: W * (tiny ? .33 : .56), h: H * (tiny ? .13 : .07), z: H * .052 }, cols: n, rowGap: 0 };
    }
    const long = H > W * 1.5, chips = U * (long ? .44 : .37), low = H - U * (long ? .14 : .11), bs = U * (long ? .24 : .17), r = U * (long ? .1 : .075), text = { x: W / 2, y: chips + U * .062, w: W * .94, h: U * .06, z: U * .046 }, by = cam ? chips + U * .11 + r * 1.2 : low - bs * .52 - r * 1.35, top = cam && !find ? by + r * 1.6 : chips + U * .11, end = find ? cam ? H - U * .3 : low - bs * .55 : cam ? low - bs * .6 : by - r * 1.4, room = end - top;
    const fit = cols => { const rows = Math.ceil(n / cols); return { cols, s: Math.min(W * .92 / (cols * 1.1), room / (rows * 1.2)) }; }, best = [2, 3, 4].map(fit).sort((a, b) => b.s - a.s)[0]; return { ...best, gap: best.s * 1.1, rowGap: best.s * 1.2, text, cx: W / 2, cy: (top + end) / 2 + best.s * .06, belt: { x: W / 2, y: by, r, gap: Math.min(U * .27, W * .28), n: 3 }, chips: { x: W * .42, y: chips }, bot: { x: W * .13, y: low, s: bs }, hint: cam ? { x: W * .085, y: chips - U * .045, r: U * .055 } : { x: W * .32, y: low, r: U * .06 } };
  },
  recycleAt(i) { const P = this.recyclePlace(), n = this.recycle_.bins.length, row = i / P.cols | 0, rows = Math.ceil(n / P.cols), count = Math.min(P.cols, n - row * P.cols); return { x: P.cx + (i % P.cols - (count - 1) / 2) * P.gap, y: P.cy + (row - (rows - 1) / 2) * P.rowGap, s: P.s }; },
  recycleOver(p, pad = .52) { const i = this.recycle_.bins.findIndex((_, i) => { const b = this.recycleAt(i); return Math.abs(p.x - b.x) < b.s * pad && Math.abs(p.y - b.y) < b.s * (pad + .06); }); return i < 0 ? undefined : i; },
  // Yakından bakılabilecekler (closeup.js).
  recycleCloseups() { const S = this.recycle_; return !S || S.won ? [] : S.things.map(t => ({ name: 'a-' + t.kind })); },
  recycleSpots() { const S = this.recycle_; return S ? [...S.things, ...S.bins.map((_, i) => this.recycleAt(i)), this.recyclePlace().hint] : []; },
  recycleDeal(k) {
    const old = this.recycle_, lang = old?.lang || globalThis.document?.documentElement?.lang || 'tr', list = old?.list || newShift(this.mode.id, lang), q = list[k]; this.grips?.clear(); this.chosen = null;
    this.recycle_ = { list, lang, k, bins: q.bins, queue: [...q.load], things: [], eaten: q.bins.map(() => ({ age: 9, bad: 9, n: 0 })), lid: q.bins.map(() => 0), fly: [], done: 0, t: 0, idle: 0, roll: 0, glow: null, over: 0, won: 0, no: 9, why: null, gapT: 0 }; this.recycleFeed(true);
  },
  // Bant boşaldıkça yeni atık soldan girer; duranlar sağa kayar.
  recycleFeed(jump) {
    if (this.mode.id === 'bul') { this.recycleMess(); return; }
    const S = this.recycle_, { belt: B } = this.recyclePlace(), at = i => B.x + ((B.n - 1) / 2 - i) * B.gap; while (S.things.length < B.n && S.queue.length) { const last = S.things.at(-1), x = Math.min(B.x - B.gap * 2, last ? last.hx - B.gap : 1e9); S.things.push({ kind: S.queue.shift(), x, y: B.y, hx: x, hy: B.y, r: B.r, on: 0, tries: 0, hinted: false, seed: S.done + S.things.length }); }
    S.things.forEach((t, i) => { t.r = B.r; t.hy = B.y; t.to = at(i); if (jump === 'turn') t.x = t.hx = t.to; });
  },
  // "Yanlışı bul": her kutunun önünde kendi atıkları durur, birine yabancı bir atık karışmıştır (odd).
  recycleMess() {
    const S = this.recycle_; if (!S.things.length && S.queue.length && S.gapT <= 0) {
      const odd = S.queue.shift(), right = S.bins.findIndex(b => takes(b, odd)), wrong = mixed(S.bins.map((_, i) => i).filter(i => i !== right))[0];
      S.bins.forEach((b, i) => { const own = mixed(names.filter(k => takes(b, k) && k !== odd)).slice(0, 2); mixed(i === wrong ? [...own, odd] : own).forEach((kind, k, a) => S.things.push({ kind, home: i, at: k - (a.length - 1) / 2, odd: kind === odd && i === wrong, on: 0, tries: 0, hinted: false, seed: k + i })); });
      S.fresh = 0;
    }
    for (const t of S.things) { const b = this.recycleAt(t.home), first = t.hx === undefined; t.hx = t.to = b.x + t.at * b.s * .265; t.hy = b.y + b.s * .165; t.r = b.s * .125; if (first) { t.x = t.hx; t.y = t.hy; } }
  },
  recycleTry(t, i) {
    const S = this.recycle_, b = this.recycleAt(i), e = S.eaten[i]; this.grips?.delete(t); if (this.chosen === t) this.chosen = null; t.on = 0; S.idle = 0; if (t.home === i && !t.odd) return; S.why = { kind: t.kind, age: 0 };
    if (!takes(S.bins[i], t.kind)) { t.tries++; e.bad = 0; S.no = 0; this.series = 0; this.chime(-12, .3); return; }
    S.things = this.mode.id === 'bul' ? [] : S.things.filter(o => o !== t); S.gapT = 1.1; S.done++; S.glow = null; e.age = 0; e.n++; S.fly.push({ kind: t.kind, x: t.x, y: t.y, i, age: 0 }); const n = t.tries || t.hinted ? 1 : 2; this.gain(n, b.x, b.y - b.s * .3); this.series = n === 2 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); this.chime([0, 4, 7, 9, 12, 16][Math.min(5, S.done - 1)], .7); this.burst(b.x, b.y - b.s * .3, '#ffe27a', 10);
    if (S.done === LOAD) S.won = .001;
  },
  recycleHint() { const S = this.recycle_; let t = S.things.find(t => this.carried(t)) || this.chosen || S.things[0]; if (this.mode.id === 'bul') t = S.things.find(t => t.odd); if (S.glow || !t || S.won) return; t.hinted = true; S.idle = 0; S.glow = { t, i: S.bins.findIndex(b => takes(b, t.kind)), age: 0 }; this.say('pop', .6); },
  recycle(dt, hands) {
    this.stars = this.mode.stars; if (!this.recycle_) this.recycleDeal(0); const S = this.recycle_, P = this.recyclePlace(), held = S.things.filter(t => this.carried(t)); S.t += dt; S.idle += dt; S.no += dt; S.gapT -= dt; S.fresh = (S.fresh || 0) + dt; if (S.why && (S.why.age += dt) > 3.6) S.why = null;
    if (S.W !== this.W || S.H !== this.H) { this.recycleFeed(S.W ? 'turn' : false); S.W = this.W; S.H = this.H; }
    for (const e of S.eaten) { e.age += dt; e.bad += dt; } for (const f of S.fly) f.age += dt; S.fly = S.fly.filter(f => f.age < .35); if (S.glow && (S.glow.age += dt) > 5) S.glow = null;
    S.bins.forEach((_, i) => { const near = held.some(t => this.recycleOver(t, .75) === i) || S.eaten[i].age < .3 || S.glow?.i === i; S.lid[i] += ((near ? 1 : 0) - S.lid[i]) * (1 - Math.exp(-dt * 14)); });
    if (S.won) { S.won += dt; if (S.won > .4 && !S.cheer) { S.cheer = true; this.say('star'); this.confetti(); } if (S.won > 2.4) { if (S.k + 1 >= SETS) this.finish(); else this.recycleDeal(S.k + 1); } return; }
    this.recycleFeed(); let moved = 0; for (const t of S.things) { const d = Math.min(t.to - t.hx, this.U * .75 * dt); if (d > 0) { t.hx += d; moved = Math.max(moved, d); } } S.roll += moved; S.moving = moved > 0;
    const near = p => Math.hypot(p.x - P.hint.x, p.y - P.hint.y) < P.hint.r * 1.2;
    if (this.touch) { for (const h of hands) if (h.tap && near(h.l[8])) { h.tap = false; this.recycleHint(); } }
    else { const on = hands.some(h => !h.lost && near(h.l[8]) && ![...(this.grips?.values() || [])].some(g => g.id === h.id)); S.over = on ? S.over + dt : 0; if (S.over > 1) { S.over = -9; this.recycleHint(); } }
    if (S.t < .6 || S.fresh < .5) hands = [];
    for (const { thing, x, y } of this.carry(dt, hands, S.things, { magnet: true })) { const i = this.recycleOver({ x, y }, .56); if (i !== undefined) this.recycleTry(thing, i); if (S.won) return; }
    // Açık el aldığı atığı bırakamaz: başka bir atığın üstünde durunca elindeki yerine döner, öbürü alınır.
    if (!this.touch) for (const t of S.things) { const q = this.grips.get(t); if (!q || q.by !== 'rest') continue; const o = S.things.find(o => o !== t && !this.carried(o) && Math.hypot(o.x - q.x, o.y - q.y) < o.r * 1.1); q.swap = o && q.swapTo === o ? q.swap + dt : 0; q.swapTo = o; if (q.swap > .45) { this.grips.delete(t); const e = this.hold_?.get(q.id); if (e) { e.on = e.left = t; e.block = true; e.dwell = 0; } } }
    // Kamerada atık kutunun üstüne gelince düşer; yanlış kutuda biraz bekleyince geri döner.
    if (!this.touch) for (const t of [...S.things]) { const i = this.carried(t) ? this.recycleOver(t, .42) : undefined; t.on = i === undefined || i !== t.aim ? 0 : t.on + dt; t.aim = i; if (i !== undefined && t.on > (takes(S.bins[i], t.kind) && i !== t.home ? .15 : 1)) { if (i === t.home && !this.grips.get(t)?.far) continue; this.recycleTry(t, i); if (S.won) return; } }
  },

  // ---- çizim
  recycleItem(x, kind, X, Y, size, tilt = 0) { const img = sticker('a-' + kind), s = size * 1.2; x.save(); x.translate(X, Y); x.rotate(tilt); x.drawImage(img, -s / 2, -s / 2, s, s); x.restore(); },
  recycleDraw(x) {
    const S = this.recycle_; if (!S || this.over) return; const { U, W } = this, P = this.recyclePlace(), B = P.belt, t = this.clock, L = U * .008, ok = !!S.won, cam = !this.touch, held = S.things.find(o => this.carried(o)), aim = held && this.recycleOver(held), fin = (f, w = L) => { x.fillStyle = f; x.fill(); x.strokeStyle = INK; x.lineWidth = w; x.stroke(); };
    x.save(); x.lineCap = x.lineJoin = 'round';
    const colors = BINS[S.lang] || APART, slide = S.won > 1.7 && S.k + 1 < SETS ? -(((S.won - 1.7) / .7) ** 2) * W * 1.1 : (1 - clamp(S.t / .5, 0, 1)) ** 2 * W * (S.k ? 1.1 : 0);
    const find = this.mode.id === 'bul', kinds = b => names.filter(k => takes(b, k)), mood = ok ? 'sevinc' : S.no < 1.2 ? 'dusun' : S.idle > 25 ? 'uyku' : S.k === 0 && S.t < 2 ? 'merhaba' : 'tamam', scene = this.view?.scene?.plant ? this.view.scene : null;
    if (scene) { const now = performance.now(), bins = S.bins.map((b, i) => ({ ...this.recycleAt(i), kinds: shown(kinds(b)), label: T.bins?.[b] || '' })); x.drawImage(scene.render({ S, P, W, H: this.H, bins, colors, held, aim, chosen: this.chosen, find, cam, slide, ok, mood, t, dt: Math.min(.1, (now - (this.recycleLast || now)) / 1000) }), 0, 0, W, this.H); this.recycleLast = now; }
    else {
    S.bins.forEach((b, i) => { const p = this.recycleAt(i), e = S.eaten[i], chew = e.age < .9 ? Math.sin(e.age * 22) * (1 - e.age / .9) * .06 : 0, no = e.bad < .6 ? Math.sin(e.bad * 34) * (1 - e.bad / .6) * p.s * .05 : 0, hop = ok ? Math.abs(Math.sin(t * 7 + i)) * p.s * .05 : 0, eye = held ? Math.atan2(held.y - p.y, held.x - p.x) : undefined;
      x.save(); x.translate(p.x + no + slide, p.y - hop); bin(x, p.s, colors[b], { kinds: this.mode.id === 'bul' ? [] : names.filter(k => takes(b, k)), low: this.mode.id === 'bul', label: T.bins?.[b] || '', lid: S.lid[i], chew, glow: S.glow?.i === i || aim === i, happy: ok || e.age < 1.2, sad: e.bad < 1, eye, blink: Math.sin(t * .9 + i * 2.3) > .985, alpha: cam ? .88 : 1 }); x.restore(); });
    for (const f of S.fly) { const p = this.recycleAt(f.i), q = f.age / .35; this.recycleItem(x, f.kind, f.x + (p.x - f.x) * q, f.y + (p.y - p.s * .3 - f.y) * q, B.r * 2.5 * (1 - q * .75), q * 2); }
    // Bant: şeritler atıklarla birlikte kayar.
    const bw = B.gap * (B.n - 1) + B.r * 3.1, X = B.x - bw / 2, y = B.y + B.r * .92, h = B.r * .5; if (!find) { x.globalAlpha = cam ? .8 : 1; x.beginPath(); x.roundRect(X, y, bw, h, h / 2); fin('#5a5470', L * 1.2); x.save(); x.clip(); x.fillStyle = '#7d7698'; const gap = B.r * .7; for (let u = X - gap * 2 + S.roll % gap; u < X + bw; u += gap) { x.beginPath(); x.moveTo(u, y); x.lineTo(u + gap * .35, y); x.lineTo(u + gap * .15, y + h); x.lineTo(u - gap * .2, y + h); x.fill(); } x.restore(); x.globalAlpha = 1; }
    x.save(); if (!find) { x.beginPath(); x.rect(X, 0, bw, this.H); x.clip(); } else x.translate(slide, 0); for (const o of S.things) if (!this.carried(o)) { if (S.glow?.t === o || this.chosen === o) { x.beginPath(); x.arc(o.x, o.y, o.r * (1.24 + .05 * Math.sin(t * 8)), 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); } this.recycleItem(x, o.kind, o.x, o.y + (S.moving ? Math.sin(t * 26 + o.seed) * o.r * .03 : 0), o.r * 2.35 * (find ? clamp(S.fresh * 4, .01, 1) : 1)); } x.restore();
    }
    for (let i = 0; i < SETS * LOAD; i++) { const d = S.k * LOAD + S.done, g = (i - (SETS * LOAD - 1) / 2 + ((i / LOAD | 0) - 1) * .9) * U * .026; x.beginPath(); x.arc(P.chips.x + g, P.chips.y, U * .0095, 0, TAU); fin(i < d ? '#3ed35c' : i === d ? '#ffcb2e' : '#ffffff70', U * .004); }
    // Atığın neden o kutuya gittiği; "Yanlışı bul" sürümünde boşken soru.
    const word = S.why ? T.wasteWhy?.[S.why.kind] : find && !ok ? T.recycleAsk : ''; if (word) { const Tx = P.text, F = wrapText(x, word, Tx.w, Tx.h, Tx.z); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${F.z}px Rubik,system-ui,sans-serif`; F.lines.forEach((l, i) => { const y = Tx.y + (i - (F.lines.length - 1) / 2) * F.z * 1.15; x.strokeStyle = INK; x.lineWidth = F.z * .24; x.strokeText(l, Tx.x, y); x.fillStyle = S.why ? '#ffe14d' : '#fff'; x.fillText(l, Tx.x, y); }); }
    const b = P.bot; if (!scene) this.roomsBot(x, 'robot-' + mood, b.x, b.y, b.s, { t, seed: 1, jump: ok ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
    if (!ok) { const h = P.hint, r = h.r * (S.idle > 12 ? 1 + .08 * Math.sin(t * 6) : 1); x.beginPath(); x.arc(h.x, h.y, r, 0, TAU); fin('#fff'); x.font = `800 ${r * 1.25}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText('?', h.x, h.y + r * .08); if (S.over > .05) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.beginPath(); x.arc(h.x, h.y, r * 1.15, -TAU / 4, -TAU / 4 + TAU * clamp(S.over, 0, 1)); x.stroke(); } }
    if (this.touch && !scene) this.recycleFront(x); x.restore();
  },
  // Taşınan atık kamerada elin de önündedir.
  recycleFront(x) { const S = this.recycle_; if (S && !this.over) for (const o of S.things) if (this.carried(o)) this.recycleItem(x, o.kind, o.x, o.y, o.r * 2.5, Math.sin(this.clock * 5) * .06); },
});

// Etikette en çok üç atık görünür.
const shown = kinds => kinds.length > 3 ? ['gazete', 'sampuan', 'konserve'].filter(k => kinds.includes(k)).concat(kinds).filter((k, i, a) => a.indexOf(k) === i).slice(0, 3) : kinds;
// Canlı kutu: s boyunda karede, ortası (0, 0). Kapak lid ile açılır; etikette aldığı atıkların resmi ve adı durur.
const tone = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.round(clamp(k > 0 ? v + (255 - v) * k : v * (1 + k), 0, 255)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
export function bin(x, s, color, { kinds = [], label = '', low = false, lid = 0, chew = 0, glow = false, happy = false, sad = false, eye, blink = false, alpha = 1, pic = k => sprite('a-' + k) } = {}) {
  const L = s * .022, fin = (f, w = L, c = INK) => { if (f) { x.fillStyle = f; x.fill(); } if (w) { x.strokeStyle = c; x.lineWidth = w; x.stroke(); } }; x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = alpha; x.translate(0, s * .5); x.scale(1 + chew * .6, 1 - chew); x.translate(0, -s * .5);
  const body = () => { x.beginPath(); x.moveTo(-s * .4, -s * .27); x.lineTo(s * .4, -s * .27); x.lineTo(s * .34, s * .4); x.quadraticCurveTo(s * .335, s * .46, s * .27, s * .46); x.lineTo(-s * .27, s * .46); x.quadraticCurveTo(-s * .335, s * .46, -s * .34, s * .4); x.closePath(); };
  for (const u of [-.24, .24]) { x.beginPath(); x.arc(s * u, s * .45, s * .055, 0, TAU); fin('#3a3450'); }
  if (glow) { body(); x.strokeStyle = '#ffe14d'; x.lineWidth = s * .09; x.stroke(); }
  // Ağzın içi, kapak açılınca görünür.
  x.beginPath(); x.ellipse(0, -s * .28, s * .4, s * (.02 + .07 * lid), 0, 0, TAU); fin('#2b2340'); body(); fin(color); x.save(); body(); x.clip(); x.fillStyle = tone(color, .22); x.fillRect(-s * .4, -s * .27, s * .13, s * .8); x.fillStyle = tone(color, -.2); x.fillRect(s * .29, -s * .27, s * .2, s * .8); x.restore(); body(); fin(null);
  x.save(); x.translate(-s * .43, -s * .29); x.rotate(-lid * .75); x.translate(s * .43, 0); x.beginPath(); x.roundRect(-s * .45, -s * .1, s * .9, s * .115, s * .05); fin(tone(color, -.12)); x.beginPath(); x.roundRect(-s * .1, -s * .145, s * .2, s * .05, s * .02); fin(tone(color, -.3)); x.restore();
  const [a, b] = eye === undefined ? [0, 0] : [Math.cos(eye) * s * .018, Math.sin(eye) * s * .02]; for (const u of [-.13, .13]) { if (blink || happy) { x.beginPath(); if (happy) x.arc(s * u, -s * .1, s * .045, Math.PI, TAU); else { x.moveTo(s * (u - .045), -s * .12); x.lineTo(s * (u + .045), -s * .12); } fin(null, L * 1.3); } else { x.beginPath(); x.ellipse(s * u, -s * .12, s * .062, s * .072, 0, 0, TAU); fin('#fff', L * .8); x.beginPath(); x.arc(s * u + a, -s * .115 + b, s * .035, 0, TAU); fin(INK, 0); x.beginPath(); x.arc(s * u + a - s * .012, -s * .128 + b, s * .012, 0, TAU); fin('#fff', 0); } }
  x.beginPath(); if (sad) { x.arc(0, s * .03, s * .045, Math.PI * 1.1, Math.PI * 1.9); fin(null, L * 1.2); } else if (happy) { x.arc(0, -s * .055, s * .055, 0, Math.PI); x.closePath(); fin('#7a1f3c', L * .8); } else { x.arc(0, -s * .06, s * .045, Math.PI * .1, Math.PI * .9); fin(null, L * 1.2); }
  x.beginPath(); x.roundRect(-s * .29, s * .055, s * .58, s * .35, s * .05); fin('#fffdf6', L * .8); const show = shown(kinds), z = s * (show.length > 2 ? .19 : .22) * (label ? 1 : 1.2);
  show.forEach((k, i) => { const img = pic(k); if (img.width) x.drawImage(img, (i - (show.length - 1) / 2) * s * .18 - z / 2, s * (label ? .165 : .23) - z / 2, z, z); }); if (label) { let q = s * (low ? .082 : .098); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.font = `800 ${q}px Rubik,system-ui,sans-serif`; const w = x.measureText(label).width; if (w > s * .54) x.font = `800 ${q *= s * .54 / w}px Rubik,system-ui,sans-serif`; x.fillText(label, 0, s * (low ? .352 : .34)); }
  x.restore();
}
