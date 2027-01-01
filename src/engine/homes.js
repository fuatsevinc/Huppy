// Hayvanı evine götür: küçük çocuklar için. Hayvan tutulup kendi evine bırakılır; doğru yerde sevinçle zıplar.
// Hayvanlar carry.js ile taşınır. Kamerada evin üstüne getirmek yeter; dokunarak sürüklenir, tek hayvan kaldıysa eve bir kez dokunmak da olur.
import './carry.js';
import { GAMES, Game, sprite, SPRITES, sticker } from './games.js';
import './shapes.js';
import './rooms.js';
import './more.js';   // stop() orada tanımlı, burada genişletilir
import { T } from '../i18n/oyun.js';
import { wrapText } from './facts.js';
import { hush, speak } from './speak.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
const STARS = [10, 17, 22];
// at: hayvanın evindeki yeri ve boyu, evin kenarına göre. note: evine varınca çalan ses.
export const HOMES = {
  kopek: { at: [.5, .67, .56], note: 0 }, inek: { at: [.5, .67, .56], note: -5 }, tavsan: { at: [.47, .7, .5], note: 9 }, ayi: { at: [.5, .67, .56], note: -8 }, penguen: { at: [.5, .56, .56], note: 5 }, kurbaga: { at: [.5, .58, .54], note: 2 },
  tavuk: { at: [.68, .7, .5], note: 7 }, kus: { at: [.5, .46, .48], note: 14 }, balik: { at: [.5, .5, .56], note: 4 }, ari: { at: [.62, .72, .44], note: 12 }, orumcek: { at: [.5, .5, .5], note: -3 }, karinca: { at: [.36, .76, .46], note: 10 },
};
// Aynı turda yan yana gelmeyenler: ikisinin evi de öteki hayvana yakışır.
export const CLASH = [['balik', 'kurbaga'], ['balik', 'penguen'], ['tavsan', 'karinca'], ['tavsan', 'ayi'], ['inek', 'tavuk'], ['kus', 'tavuk']];
export const ROUNDS = 8, SIZE = { minik: 2, uclu: 3, dortlu: 4, karisik: 4 };
GAMES.push({ id: 'homes', icon: 'yuva', art: [...Object.keys(HOMES).map(k => 'h-' + k), 'robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam'], front: true, load: root => import('./homes3d.js').then(m => m.open(root)), modes: Object.keys(SIZE).map(id => ({ id, stars: STARS })) });
SPRITES.push('yuva');

// karisik sürümünde hayvanlar evlerindedir, yalnızca ikisi (swap) yer değiştirmiştir.
// Sekiz tur: { homes: evler, pets: yerleşecek hayvanlar }. En az görülen hayvanlar öne geçer, art arda aynı hayvan gelmez.
export function newVillage(mode) {
  const kinds = Object.keys(HOMES), seen = Object.fromEntries(kinds.map(k => [k, 0])), out = [], n = SIZE[mode]; let last = [];
  while (out.length < ROUNDS) {
    const homes = [], fits = k => !homes.some(h => CLASH.some(c => c.includes(h) && c.includes(k))); for (const k of mixed(kinds).sort((a, b) => seen[a] + last.includes(a) * 9 - seen[b] - last.includes(b) * 9)) if (homes.length < n && fits(k)) homes.push(k);
    const pets = mode === 'minik' ? homes.slice(0, 1) : [...homes]; for (const k of pets) seen[k]++; last = pets; let order = mixed(pets); const rows = mixed(homes); if (n > 2) while (order.every((k, i) => k === rows[i])) order = mixed(pets); out.push(mode === 'karisik' ? { homes: rows, pets: rows, swap: mixed([0, 1, 2, 3]).slice(0, 2) } : { homes: rows, pets: order });
  }
  return out;
}

const { stop } = Game.prototype;
Object.assign(Game.prototype, {
  stop(...a) { if (this.homes_) hush(); return stop.apply(this, a); },
  homesPlace() {
    const { U, W, H } = this, id = this.mode?.id, n = SIZE[id] || 2, one = id === 'minik', mix = id === 'karisik', cam = !this.touch, tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500;
    // Kamerada yakındaki el ekranın altına yetişemez: hayvanlar ve soru düğmesi yukarıda, evler altında durur. Karışan evlerde sıra yoktur, evler onun yerini de kaplar.
    if (W > H) {
      const [top, end] = mix ? [tiny ? .375 : .24, tiny ? .8 : .74] : cam ? [tiny ? .45 : .43, tiny ? .82 : .8] : tiny ? [.375, .68] : [.24, .65], small = mix || cam, s = Math.min((end - top) * H, W * (small ? .82 : .9) / (n * 1.08));
      return { s, cols: n, gap: s * (n === 2 ? 1.25 : 1.08), rowGap: 0, cx: W * (cam ? .53 : mix ? .46 : .5), cy: (top + end) / 2 * H, text: { x: W * (tiny ? .27 : .44), y: H * .155, w: W * (tiny ? .37 : .56), h: H * (tiny ? .13 : .07), z: H * .052 }, tray: { x: W * (cam && tiny ? .37 : .5), y: H * (cam ? .29 : .775), r: Math.min(U * .085, W * .056), gap: Math.min(U * .215, W * .125) }, chips: { x: W * (tiny ? .27 : .44), y: H * .065 }, bot: { x: W * (cam ? .065 : .09), y: H * (small ? .87 : .8), s: Math.min(U * .27, W * .15) * (small ? .7 : 1) }, hint: cam ? { x: W * .06, y: H * .27, r: U * .055 } : { x: W * .915, y: H * (tiny ? .73 : .775), r: U * .055 } };
    }
    const long = H > W * 1.5, chips = U * (long ? .44 : .37), low = H - U * (long ? .14 : .11), bs = U * (long ? .24 : .15), r = U * (one ? long ? .13 : .09 : long ? .1 : .075), text = { x: W / 2, y: chips + U * (long ? .062 : .05), w: W * .94, h: U * (long ? .06 : .045), z: U * (long ? .046 : .038) }, under = chips + U * (long ? .11 : .082);
    const ty = cam ? under + r * 1.2 : low - bs * .52 - r * 1.3, top = cam && !mix ? ty + r * 1.6 : under, end = mix ? cam ? H - U * .3 : low - bs * .55 : cam ? low - bs * .6 : ty - r * 1.35, room = end - top;
    const fit = cols => { const rows = Math.ceil(n / cols); return { cols, s: Math.min(W * .94 / (cols * 1.05), room / (rows * 1.05)) }; }, best = [2, 3].map(fit).sort((a, b) => b.s - a.s)[0]; return { ...best, gap: best.s * 1.05, rowGap: best.s * 1.05, text, cx: W / 2, cy: (top + end) / 2, tray: { x: W / 2, y: ty, r, gap: Math.min(U * .245, W * .23) }, chips: { x: W * .42, y: chips }, bot: { x: W * .13, y: low, s: bs }, hint: cam ? { x: W * .085, y: chips - U * .045, r: U * .055 } : { x: W * .32, y: low, r: U * .06 } };
  },
  // Evin karesi; eksik kalan satır ortalanır.
  homesAt(i) { const P = this.homesPlace(), n = this.homes_.homes.length, row = i / P.cols | 0, rows = Math.ceil(n / P.cols), count = Math.min(P.cols, n - row * P.cols); return { x: P.cx + (i % P.cols - (count - 1) / 2) * P.gap, y: P.cy + (row - (rows - 1) / 2) * P.rowGap, s: P.s }; },
  homesOver(p, pad = .5) { const S = this.homes_, i = S.homes.findIndex((k, i) => { const h = this.homesAt(i); return !S.in.has(k) && Math.abs(p.x - h.x) < h.s * pad && Math.abs(p.y - h.y) < h.s * pad; }); return i < 0 ? undefined : i; },
  homesSpots() { const S = this.homes_; return S ? [...S.things, ...S.homes.map((k, i) => this.homesAt(i)).filter((_, i) => !S.in.has(S.homes[i])), this.homesPlace().hint] : []; },
  // Yakından bakılabilecekler (closeup.js).
  homesCloseups() { const S = this.homes_; return !S || S.won ? [] : [...S.things.map(t => t.kind), ...S.in.keys()].map(k => ({ name: 'h-' + k })); },
  homesDeal(k) {
    const old = this.homes_, list = old?.list || newVillage(this.mode.id), q = list[k]; this.grips?.clear(); this.chosen = null;
    this.homes_ = { list, k, homes: q.homes, in: new Map(), t: 0, idle: 0, wrong: 0, hints: 0, glow: null, no: 9, won: 0, over: 0, why: null, things: q.pets.map((kind, i) => ({ kind, i, r: 1, x: this.W / 2, y: this.H * 1.2, on: 0 })) };
    if (q.swap) { const [a, b] = q.swap; this.homes_.things.forEach((t, i) => { t.home = i === a ? b : i === b ? a : i; }); } this.homesHome(); if (q.swap) for (const t of this.homes_.things) { t.x = t.hx; t.y = t.hy; }
  },
  // Hayvanın evin içindeki yeri.
  homesIn(i) { const h = this.homesAt(i), [u, v, q] = HOMES[this.homes_.homes[i]].at; return { x: h.x + (u - .5) * h.s, y: h.y + (v - .5) * h.s, size: q * h.s }; },
  homesHome() { const S = this.homes_, { tray: R } = this.homesPlace(), n = S.list[S.k].pets.length; for (const t of S.things) if (t.home !== undefined) { const p = this.homesIn(t.home); t.hx = p.x; t.hy = p.y; t.r = p.size / 2.45; } else { t.r = R.r; t.hx = R.x + (t.i - (n - 1) / 2) * R.gap; t.hy = R.y; } },
  // Hayvanın nerede yaşadığı yazılır; cihazda o dilin sesi varsa okunur da.
  homesSay(kind) { this.homes_.why = { kind, age: 0 }; if (T.homesWhy) speak([T.homesWhy[kind]], (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2)); },
  homesTry(t, i) {
    const S = this.homes_, k = S.homes[i]; this.grips?.delete(t); if (this.chosen === t) this.chosen = null; t.on = 0; S.idle = 0; if (i === t.home) return; S.glow = null; this.homesSay(t.kind);
    if (k !== t.kind) { S.wrong++; S.no = 0; S.bad = i; this.series = 0; this.chime(-12, .3); return; }
    const h = this.homesAt(i), { x: X, y: Y } = this.homesIn(i); this.burst(X, Y, '#ff6fa0', 14); this.chime(HOMES[k].note, .7);
    // Karışan evlerde öteki hayvan da boşalan evine geçer.
    if (t.home !== undefined) { const p = this.homesIn(t.home); this.burst(p.x, p.y, '#ff6fa0', 14); for (const o of S.homes) S.in.set(o, S.t); S.things = []; } else { S.in.set(k, S.t); S.things = S.things.filter(o => o !== t); } if (S.things.length) return;
    // Yanlışsız ve ipuçsuz üç, bir yanlışla iki, sonrası bir puan.
    const n = S.hints ? 1 : S.wrong ? S.wrong > 1 ? 1 : 2 : 3; S.won = .001; this.gain(n, X, h.y - h.s * .3); this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series);
  },
  homesHint() { const S = this.homes_, lost = t => S.homes[t.home] !== t.kind, t = S.things.find(t => lost(t) && (this.carried(t) || this.chosen === t)) || S.things.find(lost); if (S.glow || !t || S.won) return; S.hints++; S.idle = 0; S.glow = { t, i: S.homes.indexOf(t.kind), age: 0 }; this.say('pop', .6); },
  homes(dt, hands) {
    this.stars = this.mode.stars; if (!this.homes_) this.homesDeal(0); const S = this.homes_, P = this.homesPlace(); S.t += dt; S.idle += dt; S.no += dt; if (S.why && (S.why.age += dt) > 3.6) S.why = null; if (S.glow && (S.glow.age += dt) > 5) S.glow = null; this.homesHome();
    if (S.won) { S.won += dt; if (S.won > .3 && !S.cheer) { S.cheer = true; this.say('star'); this.confetti(); } if (S.won > 3) { if (S.k + 1 >= ROUNDS) { hush(); this.finish(); } else this.homesDeal(S.k + 1); } return; }
    const near = p => Math.hypot(p.x - P.hint.x, p.y - P.hint.y) < P.hint.r * 1.2;
    if (this.touch) { for (const h of hands) if (h.tap && near(h.l[8])) { h.tap = false; this.homesHint(); } }
    else { const on = hands.some(h => !h.lost && near(h.l[8]) && ![...(this.grips?.values() || [])].some(g => g.id === h.id)); S.over = on ? S.over + dt : 0; if (S.over > 1) { S.over = -9; this.homesHint(); } }
    if (S.t < .6) hands = [];
    // Tek hayvan kaldıysa eve dokunmak yeter. Karışan evlerde evler doludur: önce hayvana, sonra gideceği eve dokunulur.
    const pick = !this.touch ? null : S.things.length === 1 ? S.things[0] : S.things[0].home !== undefined ? this.chosen : null;
    if (pick && !this.carried(pick)) for (const h of hands) if (h.tap) { const i = this.homesOver(h.l[8]); if (i !== undefined) { h.tap = false; this.homesTry(pick, i); return; } }
    for (const { thing, x, y } of this.carry(dt, hands, S.things, { magnet: true })) { const i = this.homesOver({ x, y }, .54); if (i !== undefined) this.homesTry(thing, i); if (S.won) return; }
    // Kamerada hayvan evinin üstüne gelince yerleşir; yanlış evde biraz bekleyince geri döner.
    if (!this.touch) for (const t of [...S.things]) { const i = this.carried(t) ? this.homesOver(t, .42) : undefined; t.on = i === undefined || i !== t.aim || i === t.home ? 0 : t.on + dt; t.aim = i; if (i !== undefined && t.on > (S.homes[i] === t.kind ? .15 : 1)) { this.homesTry(t, i); if (S.won) return; } }
    // Açık el yanlış hayvanı aldıysa parmak istediğinin üstünde durunca onunla değişir.
    if (!this.touch) for (const t of S.things) { const q = this.grips.get(t); if (!q || q.by !== 'rest') continue; const o = S.things.find(o => o !== t && !this.carried(o) && Math.hypot(o.x - q.x, o.y - q.y) < o.r * 1.1); q.swap = o && q.swapTo === o ? q.swap + dt : 0; q.swapTo = o; if (q.swap > .45) { this.grips.delete(t); const e = this.hold_?.get(q.id); if (e) { e.on = e.left = t; e.block = true; e.dwell = 0; } } }
  },

  // ---- çizim
  homesPet(x, k, X, Y, size, { t = 0, seed = 0, hop = 0, tilt = 0 } = {}) { const img = sticker('h-' + k), s = size * 1.2, q = 1 + Math.sin(t * 3 + seed) * .025; x.save(); x.translate(X, Y - hop * size + size * .4); x.rotate(tilt + Math.sin(t * 2 + seed * 2) * .04); x.scale(2 - q, q); x.drawImage(img, -s / 2, -s / 2 - size * .4, s, s); x.restore(); },
  homesDraw(x) {
    const S = this.homes_; if (!S || this.over) return; const { U, W } = this, P = this.homesPlace(), t = this.clock, L = U * .008, ok = !!S.won, cam = !this.touch, fin = (f, w = L, s = INK) => { x.fillStyle = f; x.fill(); x.strokeStyle = s; x.lineWidth = w; x.stroke(); }, held = S.things.find(o => this.carried(o)), aim = held && this.homesOver(held);
    x.save(); x.lineCap = x.lineJoin = 'round';
    const mood = ok ? 'sevinc' : S.no < 1.2 ? 'dusun' : S.idle > 25 ? 'uyku' : S.k === 0 && S.t < 2 ? 'merhaba' : 'tamam', mix = this.mode.id === 'karisik', scene3 = this.view?.scene?.village ? this.view.scene : null;
    if (scene3) { const now = performance.now(); x.drawImage(scene3.render({ S, P, W, H: this.H, at: S.homes.map((_, i) => this.homesAt(i)), held, aim, chosen: this.chosen, cam, minik: this.mode.id === 'minik', mix, ok, mood, t, dt: Math.min(.1, (now - (this.homesLast || now)) / 1000) }), 0, 0, W, this.H); this.homesLast = now; }
    else {
    for (const [i, k] of S.homes.entries()) {
      const h = this.homesAt(i), at = S.in.get(k), glow = S.glow?.i === i, wag = S.bad === i && S.no < .5 ? Math.sin(S.no * 38) * (1 - S.no * 2) * h.s * .04 : 0, s = h.s * (aim === i ? 1.04 : glow ? 1.02 + .02 * Math.sin(t * 8) : 1), X = h.x + wag, pop = clamp((S.t - i * .1) / .35, 0, 1); x.save(); x.translate(X, h.y); x.scale(pop, pop); x.beginPath(); x.roundRect(-s / 2, -s / 2, s, s, s * .13); x.save(); x.clip(); x.globalAlpha = cam ? .86 : 1; x.drawImage(scene(k), -s / 2, -s / 2, s, s); x.globalAlpha = 1;
      const [u, v, q] = HOMES[k].at; if (at !== undefined) { const a = S.t - at, hop = Math.abs(Math.sin(a * 7)) * .16 * Math.max(0, 1 - a / 1.6) + (ok ? Math.abs(Math.sin(t * 7 + i)) * .1 : 0); this.homesPet(x, k, (u - .5) * s, (v - .5) * s, q * s, { t, seed: i, hop }); } else if (this.mode.id === 'minik') { x.globalAlpha = .3; const z = q * s; x.drawImage(shadow(k), (u - .5) * s - z / 2, (v - .5) * s - z / 2, z, z); x.globalAlpha = 1; }
      x.restore(); x.beginPath(); x.roundRect(-s / 2, -s / 2, s, s, s * .13); x.strokeStyle = INK; x.lineWidth = L * 2.4; x.stroke(); x.strokeStyle = at !== undefined ? '#3ed35c' : glow || aim === i ? '#ffcb2e' : '#fff'; x.lineWidth = L * 1.3; x.stroke(); x.restore();
    }
    const R = P.tray, n = S.list[S.k].pets.length, tw = R.gap * (n - 1) + R.r * 2.9; if (!mix) { x.globalAlpha = cam ? .5 : 1; x.beginPath(); x.ellipse(R.x, R.y + R.r * .92, tw / 2, R.r * .4, 0, 0, TAU); fin('#7fdc6a'); x.globalAlpha = 1; }
    for (const o of S.things) if (!this.carried(o)) { if (S.glow?.t === o || this.chosen === o) { x.beginPath(); x.arc(o.x, o.y, o.r * (1.24 + .05 * Math.sin(t * 8)), 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); } this.homesPet(x, o.kind, o.x, o.y, o.r * 2.45 * (mix ? clamp((S.t - o.home * .1) / .35, .01, 1) : 1), { t, seed: o.i, hop: Math.max(0, Math.sin(t * 1.7 + o.i * 2.1) - .8) * .5 }); }
    }
    for (let i = 0; i < ROUNDS; i++) { x.beginPath(); x.arc(P.chips.x + (i - (ROUNDS - 1) / 2) * U * .045, P.chips.y, U * .014, 0, TAU); fin(i < S.k || i === S.k && ok ? '#3ed35c' : i === S.k ? '#ffcb2e' : '#ffffff70', U * .005); }
    // Hayvanın nerede yaşadığı; karışan evlerde boşken soru.
    const word = S.why ? T.homesWhy?.[S.why.kind] : mix && !ok ? T.homesAsk : ''; if (word) { const Tx = P.text, F = wrapText(x, word, Tx.w, Tx.h, Tx.z); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${F.z}px Rubik,system-ui,sans-serif`; F.lines.forEach((l, i) => { const y = Tx.y + (i - (F.lines.length - 1) / 2) * F.z * 1.15; x.strokeStyle = INK; x.lineWidth = F.z * .24; x.strokeText(l, Tx.x, y); x.fillStyle = S.why ? '#ffe14d' : '#fff'; x.fillText(l, Tx.x, y); }); }
    const b = P.bot; if (!scene3) this.roomsBot(x, 'robot-' + mood, b.x, b.y, b.s, { t, seed: 1, jump: ok ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
    if (!ok) { const h = P.hint, r = h.r * (S.idle > 12 ? 1 + .08 * Math.sin(t * 6) : 1); x.beginPath(); x.arc(h.x, h.y, r, 0, TAU); fin('#fff'); x.font = `800 ${r * 1.25}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText('?', h.x, h.y + r * .08); if (S.over > .05) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.beginPath(); x.arc(h.x, h.y, r * 1.15, -TAU / 4, -TAU / 4 + TAU * clamp(S.over, 0, 1)); x.stroke(); } }
    if (this.touch && !scene3) this.homesFront(x); x.restore();
  },
  // Taşınan hayvan kamerada elin de önündedir.
  homesFront(x) { const S = this.homes_; if (S && !this.over) for (const o of S.things) if (this.carried(o)) this.homesPet(x, o.kind, o.x, o.y, o.r * 2.6, { t: this.clock * 3, seed: o.i }); },
});

// ---- evlerin resimleri: 100 birimlik karede çizilir, bir kez üretilip saklanır.
const made = {}, canvas = (key, N, f) => { if (made[key]) return made[key]; const c = document.createElement('canvas'); c.width = c.height = N; f(c.getContext('2d'), N); return made[key] = c; };
const scene = k => canvas(k, 420, (x, N) => { x.scale(N / 100, N / 100); x.lineCap = x.lineJoin = 'round'; paint(x, k); });
// En küçük sürümde evde hayvanın gölgesi durur. Resim inmeden saklanmaz.
export const shadow = k => { const img = sprite('h-' + k); if (!img.naturalWidth) return img; return canvas('g-' + k, 300, (x, N) => { x.drawImage(img, 0, 0, N, N); x.globalCompositeOperation = 'source-in'; x.fillStyle = INK; x.fillRect(0, 0, N, N); }); };
export function paint(x, k) {
  const end = (f, w = 2) => { if (f) { x.fillStyle = f; x.fill(); } if (w) { x.strokeStyle = INK; x.lineWidth = w; x.stroke(); } }, box = (X, Y, w, h, f, r = 2, l = 2) => { x.beginPath(); x.roundRect(X, Y, w, h, r); end(f, l); }, oval = (X, Y, a, b, f, l = 2, rot = 0) => { x.beginPath(); x.ellipse(X, Y, a, b, rot, 0, TAU); end(f, l); }, poly = (p, f, l = 2) => { x.beginPath(); for (const q of p) x.lineTo(...q); x.closePath(); end(f, l); }, line = (p, c, w) => { x.beginPath(); for (const q of p) x.lineTo(...q); x.strokeStyle = c; x.lineWidth = w; x.stroke(); }, curve = (a, b, c, d, w) => { x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(...b, ...c); x.strokeStyle = d; x.lineWidth = w; x.stroke(); };
  const sky = (a, b) => { const g = x.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 100, 100); }, ground = (c, y = 78) => { x.beginPath(); x.ellipse(50, y + 30, 90, 32, 0, 0, TAU); end(c); }, cloud = (X, Y, s) => { for (const [u, v, r] of [[-7, 1, 5], [0, -2, 7], [8, 1, 5]]) oval(X + u * s, Y + v * s, r * s, r * s, '#fff', 0); }, sun = (X, Y) => { oval(X, Y, 8, 8, '#ffdf4d', 0); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line([[X + Math.cos(a) * 10.5, Y + Math.sin(a) * 10.5], [X + Math.cos(a) * 13.5, Y + Math.sin(a) * 13.5]], '#ffdf4d', 2); } }, flower = (X, Y, c, s = 1) => { line([[X, Y], [X, Y + 9 * s]], '#238a3a', 1.6); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; oval(X + Math.cos(a) * 2.7 * s, Y + Math.sin(a) * 2.7 * s, 2.1 * s, 2.1 * s, c, 0); } oval(X, Y, 1.7 * s, 1.7 * s, '#ffcb2e', 0); }, arch = (X, Y, w, h, f) => { x.beginPath(); x.moveTo(X - w / 2, Y); x.lineTo(X - w / 2, Y - h + w / 2); x.arc(X, Y - h + w / 2, w / 2, Math.PI, TAU); x.lineTo(X + w / 2, Y); x.closePath(); end(f); };
  ({
    kopek() { sky('#7fd4ff', '#d8f4ff'); cloud(18, 16, .8); ground('#6fd05a'); box(20, 42, 60, 46, '#ffb45c'); for (const y of [54, 66, 78]) line([[21, y], [79, y]], '#d98a35', 1.2); arch(50, 88, 40, 40, '#4a2a1c'); poly([[12, 46], [50, 10], [88, 46], [82, 51], [50, 22], [18, 51]], '#ef3b4c'); poly([[24, 44], [50, 20], [76, 44]], '#ffb45c', 0); box(38, 32, 24, 9, '#fff', 3, 1.5); for (const [u, v] of [[43, 35], [43, 38], [57, 35], [57, 38]]) oval(u, v, 1.8, 1.8, '#ef3b4c', 0); line([[43, 36.5], [57, 36.5]], '#ef3b4c', 2.4); },
    inek() { sky('#8fdcff', '#fff3cf'); sun(85, 15); ground('#83d65f'); poly([[14, 40], [28, 20], [50, 10], [72, 20], [86, 40], [86, 90], [14, 90]], '#d92f3c'); line([[14, 40], [28, 20], [50, 10], [72, 20], [86, 40]], '#fff', 3.4); box(26, 44, 48, 46, '#5b1a22'); box(43, 20, 14, 13, '#ffe27a', 2, 1.6); line([[50, 20], [50, 33]], INK, 1); for (const [a, b] of [[14, 26], [74, 86]]) { line([[a + 1.5, 46], [b - 1.5, 88]], '#fff', 2); line([[b - 1.5, 46], [a + 1.5, 88]], '#fff', 2); } oval(14, 92, 12, 7, '#ffd34d'); oval(88, 93, 11, 7, '#ffd34d'); },
    tavsan() { sky('#8fdcff', '#d8f4ff'); sun(14, 14); x.beginPath(); x.moveTo(-5, 34); x.quadraticCurveTo(25, 22, 50, 32); x.quadraticCurveTo(78, 42, 105, 28); x.lineTo(105, 105); x.lineTo(-5, 105); x.closePath(); end('#a9683a'); x.beginPath(); x.moveTo(-5, 34); x.quadraticCurveTo(25, 22, 50, 32); x.quadraticCurveTo(78, 42, 105, 28); x.strokeStyle = '#4fbf45'; x.lineWidth = 7; x.stroke(); curve([74, 34], [82, 52], [58, 66], INK, 21); curve([74, 32], [82, 52], [58, 66], '#5a3018', 17); oval(46, 70, 34, 24, '#5a3018'); oval(46, 70, 32, 22, '#5a3018', 0); oval(46, 87, 24, 5, '#e6b877', 0); for (const [u, v] of [[10, 50], [90, 70], [88, 90], [8, 92]]) oval(u, v, 3, 2, '#c98a58', 0); for (const u of [26, 36]) { poly([[u - 3, 35], [u + 3, 35], [u, 46]], '#ff8a14', 1.4); for (const d of [-3, 0, 3]) line([[u, 34], [u + d, 27]], '#23924a', 1.8); } },
    ayi() { sky('#ffc98a', '#fff0d0'); poly([[-5, 60], [22, 18], [46, 60]], '#b9a3d8'); poly([[55, 60], [80, 12], [110, 60]], '#a58bca'); poly([[80, 12], [73, 25], [80, 22], [87, 26]], '#fff', 1); ground('#5fb94e'); x.beginPath(); x.moveTo(8, 92); x.quadraticCurveTo(8, 34, 38, 28); x.quadraticCurveTo(56, 20, 70, 32); x.quadraticCurveTo(94, 40, 92, 92); x.closePath(); end('#8d8aa3'); for (const [u, v, r] of [[22, 52, .4], [76, 46, -.3], [45, 34, 0]]) oval(u, v, 7, 3, '#aaa7bf', 0, r); arch(50, 92, 50, 48, '#2b2340'); for (const u of [10, 91]) { poly([[u - 9, 82], [u, 52], [u + 9, 82]], '#23924a', 1.6); poly([[u - 7, 68], [u, 44], [u + 7, 68]], '#2fae58', 1.6); } },
    penguen() { sky('#9fd8ff', '#f2fbff'); poly([[-4, 52], [16, 20], [30, 40], [40, 28], [58, 52]], '#e6f6ff'); poly([[52, 52], [74, 16], [90, 38], [104, 30], [104, 52]], '#cfeaff'); x.fillStyle = '#1f8fe0'; x.fillRect(0, 52, 100, 48); line([[0, 52], [100, 52]], INK, 2); for (const [u, v] of [[8, 60], [82, 62], [20, 94], [78, 95]]) curve([u, v], [u + 5, v - 3], [u + 10, v], '#8fd4ff', 1.8); poly([[12, 74], [26, 63], [76, 62], [90, 74], [80, 84], [22, 85]], '#ffffff'); poly([[12, 74], [22, 85], [80, 84], [90, 74], [90, 81], [80, 92], [22, 93], [12, 81]], '#a8dcfb', 1.8); for (const [u, v] of [[12, 12], [34, 10], [62, 8], [92, 14], [50, 22]]) oval(u, v, 1.6, 1.6, '#fff', 0); },
    kurbaga() { sky('#a8ecff', '#e8ffe9'); oval(50, 34, 70, 14, '#59bf4a'); x.fillStyle = '#2fb5c9'; x.fillRect(0, 40, 100, 60); line([[0, 40], [100, 40]], INK, 2); for (const [u, v] of [[8, 50], [74, 50], [30, 96], [84, 66]]) curve([u, v], [u + 5, v - 3], [u + 10, v], '#a5f0f5', 1.8); for (const u of [8, 16, 88]) { line([[u, 58], [u, 14]], '#23924a', 2.6); box(u - 2.6, 12, 5.2, 14, '#8a5230', 2.6, 1.4); } oval(50, 76, 34, 12, '#3fae3d'); poly([[50, 76], [80, 67], [84, 74]], '#2fb5c9', 0); oval(16, 90, 13, 5, '#3fae3d', 1.6); oval(84, 86, 12, 5, '#3fae3d', 1.6); for (const a of [-.9, -.45, 0, .45, .9]) { x.save(); x.translate(84, 84); x.rotate(a); oval(0, -6, 2.8, 7, '#ff8fc0', 1); x.restore(); } },
    tavuk() { sky('#ffd9a0', '#fff6de'); sun(86, 14); ground('#8fd65f'); for (const u of [20, 56]) line([[u, 66], [u, 90]], INK, 6); for (const u of [20, 56]) line([[u, 66], [u, 90]], '#9a6236', 3); box(10, 34, 56, 36, '#ffd23f'); for (const u of [21, 32, 43, 54]) line([[u, 35], [u, 69]], '#dca21c', 1.2); poly([[4, 38], [38, 10], [72, 38]], '#e0573a'); arch(30, 70, 18, 25, '#5b3318'); box(46, 44, 13, 11, '#fff8e0', 2, 1.6); line([[52.5, 44], [52.5, 55]], INK, 1); line([[30, 70], [44, 92]], INK, 8); line([[30, 70], [44, 92]], '#c98a4a', 5); for (const [u, v] of [[33, 74], [37, 80], [41, 87]]) line([[u - 3, v + 2], [u + 3.5, v - 1.5]], '#7a4a24', 1.5); oval(76, 92, 20, 5, '#e8b64a'); for (const u of [90, 95]) oval(u, 87, 3.4, 4.4, '#fff', 1.4); },
    kus() { sky('#8fdcff', '#e2f8ff'); cloud(80, 14, .8); oval(12, 18, 30, 22, '#4fbf45'); oval(4, 40, 22, 20, '#3da83a'); curve([-6, 92], [30, 84], [106, 76], INK, 13); curve([-6, 92], [30, 84], [106, 76], '#8d5a33', 9); for (const [u, v, r] of [[86, 68, -.5], [94, 86, .6], [20, 78, -.4]]) oval(u, v, 8, 4, '#4fbf45', 1.6, r); x.beginPath(); x.moveTo(20, 62); x.quadraticCurveTo(50, 104, 80, 62); x.closePath(); end('#c98f4a'); oval(50, 62, 30, 6, '#8a5a2a'); for (const u of [40, 50, 60]) oval(u, 60, 4.5, 5.5, '#e8f6ff', 1.4); for (const [a, b] of [[[27, 72], [56, 80]], [[34, 80], [70, 70]], [[44, 84], [66, 76]], [[30, 68], [48, 73]], [[56, 71], [74, 67]]]) line([a, b], '#e8b56c', 2); },
    balik() { sky('#4fd0ff', '#0f62c0'); for (const u of [20, 46, 74]) poly([[u, 0], [u + 9, 0], [u - 6, 70], [u - 18, 70]], '#ffffff24', 0); ground('#ffdf9a', 84); for (const [u, h, d] of [[10, 44, 4], [17, 30, -4], [90, 48, -4]]) curve([u, 92], [u + d * 2.4, 92 - h / 2], [u + d, 92 - h], '#1f9e55', 4.5); for (const [u, v, c] of [[74, 88, '#ff5f8f'], [30, 91, '#ff9a3c']]) for (const [a, b] of [[-8, -16], [0, -21], [8, -15]]) { line([[u, v], [u + a, v + b]], INK, 7); line([[u, v], [u + a, v + b]], c, 4.4); } for (const [u, v, r] of [[80, 24, 3.4], [86, 14, 2.2], [24, 26, 2.6], [30, 16, 1.7]]) oval(u, v, r, r, '#ffffff60', 1); },
    ari() { sky('#a8e6ff', '#f0ffe0'); ground('#7fd65f', 84); curve([-5, 14], [40, 4], [105, 12], INK, 10); curve([-5, 14], [40, 4], [105, 12], '#8d5a33', 6.5); for (const [u, v, r] of [[14, 20, .5], [84, 20, -.4], [70, 5, .2]]) oval(u, v, 8, 4, '#4fbf45', 1.6, r); box(40, 10, 6, 10, '#8d5a33', 1, 1.6); for (const [v, w] of [[24, 13], [34, 21], [45, 26], [56, 27], [66, 22]]) oval(43, v, w, 7.6, '#ffc93a'); for (const [v, w] of [[24, 11], [34, 19], [45, 24], [56, 25], [66, 20]]) oval(43 - w * .25, v - 2, w * .5, 1.8, '#ffe48a', 0); oval(43, 50, 7, 7, '#5a3210'); flower(10, 76, '#ff6fa0', 1.3); flower(22, 84, '#fff', 1.2); flower(90, 82, '#b77bff', 1.3); },
    orumcek() { sky('#3b2f7a', '#8a5fc4'); oval(84, 16, 9, 9, '#ffe9a0', 0); for (const [u, v] of [[14, 12], [40, 8], [66, 30], [92, 44]]) oval(u, v, 1.2, 1.2, '#fff', 0); for (const [a, b, c] of [[[-5, 8], [20, 50], [-5, 104]], [[105, 30], [80, 60], [105, 104]]]) { curve(a, b, c, INK, 13); curve(a, b, c, '#6b4630', 9); } const R = [0, 1, 2, 3, 4, 5, 6, 7].map(i => i / 8 * TAU + .2); for (const a of R) line([[50, 50], [50 + Math.cos(a) * 44, 50 + Math.sin(a) * 44]], '#f4f1ff', 1.3); for (const r of [11, 20, 29, 38]) { x.beginPath(); R.forEach((a, i) => { const b = a + TAU / 16, c = a + TAU / 8; if (!i) x.moveTo(50 + Math.cos(a) * r, 50 + Math.sin(a) * r); x.quadraticCurveTo(50 + Math.cos(b) * r * .8, 50 + Math.sin(b) * r * .8, 50 + Math.cos(c) * r, 50 + Math.sin(c) * r); }); x.strokeStyle = '#f4f1ff'; x.lineWidth = 1.3; x.stroke(); } },
    karinca() { sky('#a8e6ff', '#fff8dc'); ground('#8fd65f', 80); x.beginPath(); x.moveTo(20, 92); x.quadraticCurveTo(50, 70, 55, 26); x.quadraticCurveTo(62, 18, 69, 26); x.quadraticCurveTo(74, 70, 100, 92); x.closePath(); end('#c98a4a'); oval(62, 26, 7, 3.4, '#4a2814'); for (const [u, v, r] of [[62, 46, 4.4], [72, 64, 5], [55, 68, 4.6], [84, 80, 5.4]]) oval(u, v, r, r * .85, '#4a2814', 1.6); for (const [u, v] of [[66, 36], [60, 56], [70, 52], [66, 78], [48, 82], [78, 74]]) oval(u, v, 1.4, 1, '#e8b56c', 0); curve([4, 90], [2, 50], [16, 30], '#238a3a', 3.4); oval(20, 28, 13, 6.5, '#4fbf45', 1.8, -.5); oval(8, 52, 10, 5, '#4fbf45', 1.8, .5); for (const [u, v] of [[88, 28], [80, 14]]) oval(u, v, 3, 1.6, '#fff', 0); },
  })[k]();
}
