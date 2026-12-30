// Gölgenin eşi: nesne tutulup kendi gölgesinin üstüne bırakılır. Eşini bulan nesne ışıkta belirir.
// Nesneler carry.js ile taşınır. Kamerada gölgenin üstüne getirmek yeter; dokunarak sürüklenir ya da önce nesneye, sonra gölgeye dokunulur.
import './carry.js';
import { GAMES, Game, sprite, SPRITES, sticker } from './games.js';
import './rooms.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
const STARS = [10, 17, 22];
// Biçimleri uzaktan da ayrılan nesneler. Yuvarlak meyve, top gibi gölgesi başkasına uyanlar bilerek yok.
export const PLAIN = ['anahtar', 'araba', 'capa', 'gemi', 'makas', 'kilit', 'nota', 'ordek', 'saat', 'tren', 'roket', 'uzum', 'gitar', 'elma', 's-yildiz', 's-tac', 's-kupa', 'h-tavsan', 'h-orumcek', 'h-balik'];
// Benzer gölgeler: her turda tek aile. Gölgeleri yakındır ama hiçbiri ötekinin yerine geçmez.
export const KIN = [
  ['h-ayi', 'h-inek', 'h-kopek', 'h-kurbaga', 'h-tavsan'], ['h-kus', 'h-penguen', 'h-tavuk', 'ordek', 'h-ari'], ['gitar', 'keman', 'saksafon', 'trompet', 'nota'], ['araba', 'tren', 'gemi', 'roket', 'tekne'],
  ['s-istiridye', 's-kabuk', 's-tac', 's-yildiz', 'capa'], ['s-kupa', 's-amfora', 's-yuzuk', 'saat', 'kilit'], ['elma', 'limon', 'uzum', 'havuc', 'a-elma'], ['makas', 'kasik', 'raket', 'anahtar', 'a-firca'],
];
// n: taşınacak nesne, extra: eşi olmayan gölge, turn: gölge döner
export const ROUNDS = 8, SHADES = { kolay: { n: 3, extra: 0 }, benzer: { n: 4, extra: 1 }, donuk: { n: 4, extra: 1, turn: true } };
GAMES.push({ id: 'shade', icon: 'golge', art: [...new Set([...PLAIN, ...KIN.flat()]), 'robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam'], behind: true, modes: Object.keys(SHADES).map(id => ({ id, stars: STARS })) });
SPRITES.push('golge');

// Sekiz tur: { walls: [{ kind, a }], things: [kind] }. a: gölgenin dönüşü. En az görülenler öne geçer, art arda aynı nesne gelmez.
export function newShades(mode) {
  const { n, extra, turn } = SHADES[mode], seen = Object.fromEntries(PLAIN.map(k => [k, 0])), kin = mixed(KIN), out = []; let last = [];
  while (out.length < ROUNDS) {
    const set = mode === 'benzer' ? mixed(kin[out.length]) : mixed(PLAIN.filter(k => !last.includes(k))).sort((a, b) => seen[a] - seen[b]).slice(0, n + extra); for (const k of set) seen[k]++; last = set;
    const things = set.slice(0, n), walls = mixed(set); let order = mixed(things); while (order.every((k, i) => k === walls[i])) order = mixed(things);
    out.push({ walls: walls.map(kind => ({ kind, a: turn ? (2 + Math.random() * 8 | 0) * TAU / 12 : 0 })), things: order });
  }
  return out;
}

Object.assign(Game.prototype, {
  shadePlace() {
    const { U, W, H } = this, M = SHADES[this.mode?.id] || SHADES.kolay, n = M.n + M.extra;
    if (W > H) { const s = Math.min(H * .36, W * .92 / (n * 1.06)); return { s, cols: n, gap: s * (n === 3 ? 1.2 : 1.06), rowGap: 0, cx: W / 2, cy: H * .48, tray: { y: H * .775, r: Math.min(U * .088, W * .056), gap: Math.min(U * .215, W * .125) }, chips: { x: W * .44, y: H * .065 }, bot: { x: W * .09, y: H * .8, s: Math.min(U * .27, W * .15) }, hint: { x: W * .915, y: H * .775, r: U * .055 } }; }
    const long = H > W * 1.5, chips = U * (long ? .44 : .37), low = H - U * (long ? .14 : .11), bs = U * (long ? .24 : .17), r = U * (long ? .1 : .075), ty = low - bs * .52 - r * 1.3, top = chips + U * .045, room = ty - r * 1.35 - top;
    const fit = cols => { const rows = Math.ceil(n / cols); return { cols, s: Math.min(W * .94 / (cols * 1.05), room / (rows * 1.05)) }; }, best = [2, 3].map(fit).sort((a, b) => b.s - a.s)[0]; return { ...best, gap: best.s * 1.05, rowGap: best.s * 1.05, cx: W / 2, cy: top + room / 2, tray: { y: ty, r, gap: Math.min(U * .245, W * .23) }, chips: { x: W * .42, y: chips }, bot: { x: W * .13, y: low, s: bs }, hint: { x: W * .32, y: low, r: U * .06 } };
  },
  // i'inci ışığın yeri; eksik kalan satır ortalanır.
  shadeAt(i) { const P = this.shadePlace(), n = this.shade_.walls.length, row = i / P.cols | 0, rows = Math.ceil(n / P.cols), count = Math.min(P.cols, n - row * P.cols); return { x: P.cx + (i % P.cols - (count - 1) / 2) * P.gap, y: P.cy + (row - (rows - 1) / 2) * P.rowGap, s: P.s }; },
  shadeOver(p, pad) { const S = this.shade_, i = S.walls.findIndex((w, i) => { const h = this.shadeAt(i); return !S.in.has(w.kind) && Math.hypot(p.x - h.x, p.y - h.y) < h.s * pad; }); return i < 0 ? undefined : i; },
  shadeSpots() { const S = this.shade_; return S ? [...S.things, ...S.walls.map((_, i) => this.shadeAt(i)).filter((_, i) => !S.in.has(S.walls[i].kind)), this.shadePlace().hint] : []; },
  shadeDeal(k) {
    const old = this.shade_, list = old?.list || newShades(this.mode.id), q = list[k]; this.grips?.clear(); this.chosen = null;
    this.shade_ = { list, k, walls: q.walls, in: new Map(), t: 0, idle: 0, wrong: 0, hints: 0, glow: null, no: 9, won: 0, over: 0, things: q.things.map((kind, i) => ({ kind, i, r: 1, x: this.W / 2, y: this.H * 1.2, on: 0 })) }; this.shadeHome();
  },
  shadeHome() { const S = this.shade_, { tray: R } = this.shadePlace(), n = S.list[S.k].things.length; for (const t of S.things) { t.r = R.r; t.hx = this.W / 2 + (t.i - (n - 1) / 2) * R.gap; t.hy = R.y; } },
  shadeTry(t, i) {
    const S = this.shade_, w = S.walls[i], h = this.shadeAt(i); this.grips?.delete(t); if (this.chosen === t) this.chosen = null; t.on = 0; S.idle = 0; S.glow = null;
    if (w.kind !== t.kind) { S.wrong++; S.no = 0; S.bad = i; this.series = 0; this.chime(-12, .3); return; }
    S.in.set(w.kind, S.t); S.things = S.things.filter(o => o !== t); this.burst(h.x, h.y, '#ffe27a', 14); this.chime([0, 4, 7, 12][S.in.size - 1], .7); if (S.things.length) return;
    // Yanlışsız ve ipuçsuz üç, bir yanlışla iki, sonrası bir puan.
    const n = S.hints || S.wrong > 1 ? 1 : S.wrong ? 2 : 3; S.won = .001; this.gain(n, h.x, h.y - h.s * .3); this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series);
  },
  shadeHint() { const S = this.shade_, t = S.things.find(t => this.carried(t)) || S.things[0]; if (S.glow || !t || S.won) return; S.hints++; S.idle = 0; S.glow = { t, i: S.walls.findIndex(w => w.kind === t.kind), age: 0 }; this.say('pop', .6); },
  shade(dt, hands) {
    this.stars = this.mode.stars; if (!this.shade_) this.shadeDeal(0); const S = this.shade_, P = this.shadePlace(); S.t += dt; S.idle += dt; S.no += dt; if (S.glow && (S.glow.age += dt) > 5) S.glow = null; this.shadeHome();
    if (S.won) { S.won += dt; if (S.won > .3 && !S.cheer) { S.cheer = true; this.say('star'); this.confetti(); } if (S.won > 2.4) { if (S.k + 1 >= ROUNDS) this.finish(); else this.shadeDeal(S.k + 1); } return; }
    const near = p => Math.hypot(p.x - P.hint.x, p.y - P.hint.y) < P.hint.r * 1.2;
    if (this.touch) { for (const h of hands) if (h.tap && near(h.l[8])) { h.tap = false; this.shadeHint(); } }
    else { const on = hands.some(h => near(h.l[8]) && ![...(this.grips?.values() || [])].some(g => g.id === h.id)); S.over = on ? S.over + dt : 0; if (S.over > 1) { S.over = -9; this.shadeHint(); } }
    if (S.t < .6) hands = [];
    for (const { thing, x, y } of this.carry(dt, hands, S.things, { magnet: true })) { const i = this.shadeOver({ x, y }, .54); if (i !== undefined) this.shadeTry(thing, i); if (S.won) return; }
    // Kamerada nesne gölgesinin üstüne gelince yerleşir; yanlış gölgede biraz bekleyince geri döner.
    if (!this.touch) for (const t of [...S.things]) { const i = this.carried(t) ? this.shadeOver(t, .4) : undefined; t.on = i === undefined || i !== t.aim ? 0 : t.on + dt; t.aim = i; if (i !== undefined && t.on > (S.walls[i].kind === t.kind ? .15 : 1)) { this.shadeTry(t, i); if (S.won) return; } }
  },

  // ---- çizim
  shadeDraw(x) {
    const S = this.shade_; if (!S || this.over) return; const { U, W, H } = this, P = this.shadePlace(), t = this.clock, cam = !this.touch, ok = !!S.won, fin = (f, w = U * .008, s = INK) => { x.fillStyle = f; x.fill(); x.strokeStyle = s; x.lineWidth = w; x.stroke(); }, held = S.things.find(o => this.carried(o)), aim = held && this.shadeOver(held, .5);
    x.save(); x.lineCap = x.lineJoin = 'round';
    // Gölge odası: kamerada görüntüyü hafifçe karartır, kamerasızda mor duvar ve ahşap yer.
    if (!this.view?.fon) { x.globalAlpha = cam ? .4 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a3a9c'); g.addColorStop(1, '#8a5fc4'); x.fillStyle = g; x.fillRect(0, 0, W, H); const fy = P.tray.y + P.tray.r * .55; x.fillStyle = '#c98a4a'; x.fillRect(0, fy, W, H - fy); x.fillStyle = '#a86c34'; x.fillRect(0, fy, W, U * .012); for (let i = 1; i < 4; i++) x.fillRect(0, fy + (H - fy) * i / 4, W, U * .004); x.globalAlpha = 1; }
    this.handsBehind?.(x);   // kamerada gerçek el, ışıkların ve nesnelerin arkasında
    for (const [i, w] of S.walls.entries()) {
      const h = this.shadeAt(i), at = S.in.get(w.kind), glow = S.glow?.i === i, wag = S.bad === i && S.no < .5 ? Math.sin(S.no * 38) * (1 - S.no * 2) * h.s * .05 : 0, pop = clamp((S.t - i * .1) / .35, 0, 1) * (aim === i ? 1.05 : glow ? 1.03 + .02 * Math.sin(t * 8) : 1), r = h.s * .485; x.save(); x.translate(h.x + wag, h.y); x.scale(pop, pop);
      x.globalAlpha = cam ? .8 : 1; const q = x.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, at !== undefined ? '#fffbe0' : '#fff6d8'); q.addColorStop(1, at !== undefined ? '#ffe27a' : '#f7d9a0'); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = q; x.fill(); x.globalAlpha = 1; x.strokeStyle = INK; x.lineWidth = U * .017; x.stroke(); x.strokeStyle = at !== undefined ? '#3ed35c' : glow || aim === i ? '#ffcb2e' : '#fff'; x.lineWidth = U * .009; x.stroke();
      if (at === undefined) { x.rotate(w.a); const z = h.s * .8; x.drawImage(shadow(w.kind), -z / 2, -z / 2, z, z); }
      else { const a = S.t - at, e = clamp(a / .45, 0, 1), hop = Math.abs(Math.sin(a * 7)) * .12 * Math.max(0, 1 - a / 1.4) + (ok ? Math.abs(Math.sin(t * 7 + i)) * .07 : 0), z = h.s * .9; x.translate(0, -hop * h.s); x.rotate(w.a * (1 - e)); x.drawImage(sticker(w.kind), -z / 2, -z / 2, z, z); }
      x.restore();
    }
    for (const o of S.things) if (!this.carried(o)) { if (S.glow?.t === o || this.chosen === o) { x.beginPath(); x.arc(o.x, o.y, o.r * (1.24 + .05 * Math.sin(t * 8)), 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); } this.shadeThing(x, o, o.r * 2.75); }
    for (let i = 0; i < ROUNDS; i++) { x.beginPath(); x.arc(P.chips.x + (i - (ROUNDS - 1) / 2) * U * .045, P.chips.y, U * .014, 0, TAU); fin(i < S.k || i === S.k && ok ? '#3ed35c' : i === S.k ? '#ffcb2e' : '#ffffff70', U * .005); }
    const b = P.bot, mood = ok ? 'robot-sevinc' : S.no < 1.2 ? 'robot-dusun' : S.idle > 25 ? 'robot-uyku' : S.k === 0 && S.t < 2 ? 'robot-merhaba' : 'robot-tamam'; this.roomsBot(x, mood, b.x, b.y, b.s, { t, seed: 1, jump: ok ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
    if (!ok) { const h = P.hint, r = h.r * (S.idle > 12 ? 1 + .08 * Math.sin(t * 6) : 1); x.beginPath(); x.arc(h.x, h.y, r, 0, TAU); fin('#fff'); x.font = `800 ${r * 1.25}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText('?', h.x, h.y + r * .08); if (S.over > .05) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.beginPath(); x.arc(h.x, h.y, r * 1.15, -TAU / 4, -TAU / 4 + TAU * clamp(S.over, 0, 1)); x.stroke(); } }
    if (this.touch) this.shadeFront(x); x.restore();
  },
  shadeThing(x, o, s) { x.save(); x.translate(o.x, o.y); x.rotate(Math.sin(this.clock * 2 + o.i * 2) * .05); x.drawImage(sticker(o.kind), -s / 2, -s / 2, s, s); x.restore(); },
  // Taşınan nesne en öndedir; eli boş olanın parmak ucunu halka gösterir.
  shadeFront(x, hands = []) {
    const S = this.shade_, { U } = this; if (!S || this.over) return; for (const o of S.things) if (this.carried(o)) this.shadeThing(x, o, o.r * 2.9); const busy = new Set([...(this.grips?.values() || [])].map(g => g.id));
    for (const { id, l } of hands) if (!busy.has(id)) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); }
  },
});

// Gölge, resmin kendi biçimidir: bir kez üretilir. Resim inmeden saklanmaz.
const made = {}, shadow = k => {
  const img = sprite(k); if (made[k] || !img.naturalWidth) return made[k] || img; const c = document.createElement('canvas'), N = c.width = c.height = 320, x = c.getContext('2d');
  for (let i = 0; i < 4; i++) x.drawImage(img, 0, 0, N, N); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#3a2f63'; x.fillRect(0, 0, N, N); return made[k] = c;
};
