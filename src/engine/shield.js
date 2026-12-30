// Bahçe kalkanı: meraklı yağmur bulutları bahçenin ucundan robota doğru süzülür; oyuncu çiçek dikip onları güldürür, gülen bulut bembeyaz olup göğe çıkar.
// Pil çiçeği pil verir, üfleyen çiçek önündeki sırayı üfler, mantar bulutu durdurur, rüzgârgülü yan sıralara da yetişir ve bulutu geri iter, gökkuşağı çevresindeki bulutları bir anda güldürür.
// Kurallar kare numaralarıyla çalışır: i = sıra * COLS + kol, 0. sıra robota en yakın olandır. Bulutun d'si aynı ölçüdedir. Üç boyutlu bahçe shield3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite } from './games.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, INK = '#1c2450', HOLD = .55, AGAIN = 1.3;
export const COLS = 5, ROWS = 6, FAR = 7.6, HOME = -.95;
// cost: kaç pil, hp: yağmura kaç saniye dayanır.
export const PLANTS = { pil: { cost: 4, hp: 6 }, ufle: { cost: 5, hp: 6 }, mantar: { cost: 3, hp: 26 }, ruzgar: { cost: 8, hp: 7 }, kusak: { cost: 7, hp: 99 } };
export const CLOUDS = { minik: { hp: 4, v: .30, p: 2, s: .50 }, hizli: { hp: 3, v: .54, p: 3, s: .42 }, semsiye: { hp: 9, v: .28, p: 4, s: .54 }, kocaman: { hp: 15, v: .21, p: 6, s: .74 }, mor: { hp: 42, v: .15, p: 15, s: .84 } };
export const RULES = { klasik: { start: 9, v: 1, more: 1 }, sure: { start: 20, v: 1.2, more: 1.35, first: 1, free: true }, sakin: { start: 12, v: .72, more: .62, free: true, back: true, cards: ['pil', 'ufle', 'mantar'] } };
const FLAT = ['robot-merhaba', 'robot-sevinc', 'pil'];
GAMES.push({ id: 'shield', icon: 'bahce-kalkani', lives: 3, plain: true, ownEnd: true, load: root => import('./shield3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: [], modes: [{ id: 'klasik', stars: [60, 200, 360] }, { id: 'sure', how: 'shieldRush', def: { lives: 0, time: 120 }, stars: [25, 50, 80] }, { id: 'sakin', how: 'shieldCalm', def: { lives: 0, time: 150, calm: true }, stars: [25, 55, 90] }] });
SPRITES.push('bahce-kalkani');

// Dalganın bulutları: [kaçıncı saniyede, tür, kol]. Her üçüncü dalganın sonunda mor robotun koca bulutu gelir.
export function wave(no, R = RULES.klasik, rnd = Math.random) {
  const n = Math.round((3 + no * 2.4) * R.more), gap = Math.max(.9, 5.0 - no * .7), out = []; let t = no ? 3 : R.first ? 5 : 7, last = -1;
  const kinds = no < 1 ? ['minik'] : no < 2 ? ['minik', 'minik', 'hizli'] : no < 3 ? ['minik', 'hizli', 'semsiye'] : ['minik', 'hizli', 'semsiye', 'kocaman'];
  for (let i = 0; i < n; i++) { let c = Math.floor(rnd() * COLS); if (c === last) c = (c + 1 + Math.floor(rnd() * (COLS - 1))) % COLS; last = c; out.push([t, kinds[Math.floor(rnd() * kinds.length)], c]); t += gap * (.7 + rnd() * .6); }
  if (no % 3 === 2 && !R.back) out.push([t + 1, 'mor', 1 + Math.floor(rnd() * 3)]); return out;
}
// Bölüm ilerledikçe bulutları güldürmek için daha çok üflemek gerekir.
export const tough = no => 1 + Math.max(0, no - 2) * .42;
// Yapay oyuncu: şimdi neyi nereye dikmek istediği. Dikilecek bir şey yoksa null.
export function advise(Q, cards = Object.keys(PLANTS)) {
  const has = (c, ...k) => Q.beds.filter((p, i) => p && i % COLS === c && k.includes(p.k)).length, can = k => cards.includes(k) && Q.cash >= PLANTS[k].cost, free = (c, rows) => rows.map(r => r * COLS + c).find(i => !Q.beds[i]), danger = Array.from({ length: COLS }, (_, c) => Q.clouds.filter(o => o.c === c && !o.joy).reduce((s, o) => s + o.hp * (1.6 - o.d / FAR), 0) - has(c, 'ufle') * 7 - has(c, 'ruzgar') * 6), order = danger.map((v, c) => [v, c]).sort((a, b) => b[0] - a[0]), [w, c] = order[0], near = Q.clouds.filter(o => o.c === c && !o.joy).sort((a, b) => a.d - b.d)[0];
  if (w > 0 && near) { if (near.d < 2.4 && can('kusak') && near.hp > 3) { const i = free(c, [Math.max(0, Math.round(near.d)), 0, 1, 2]); if (i !== undefined) return { k: 'kusak', i }; } if (can('ufle')) { const i = free(c, [1, 2, 0].filter(r => r < near.d - .4)); if (i !== undefined) return { k: 'ufle', i }; } if (has(c, 'ufle') && !has(c, 'mantar') && near.d > 3.4 && can('mantar')) { const i = free(c, [3]); if (i !== undefined) return { k: 'mantar', i }; } if (!can('ufle')) return null; }
  const pils = Q.beds.filter(p => p?.k === 'pil').length; if (pils < 5) { if (!can('pil')) return null; for (const q of [2, 1, 3, 0, 4]) { const i = free(q, [0]); if (i !== undefined) return { k: 'pil', i }; } }
  const weak = [2, 1, 3, 0, 4].map(q => [has(q, 'ufle') + has(q, 'ruzgar') * 1.2 + has(q, 'mantar') * .4, q]).sort((a, b) => a[0] - b[0])[0][1]; if (cards.includes('ruzgar') && has(weak, 'ufle') && !has(weak, 'ruzgar')) { if (!can('ruzgar')) return null; const i = free(weak, [2, 1]); if (i !== undefined) return { k: 'ruzgar', i }; } if (has(weak, 'ufle') && !has(weak, 'mantar')) { if (!can('mantar')) return null; const i = free(weak, [3, 4]); if (i !== undefined) return { k: 'mantar', i }; } if (can('ufle')) { const i = free(weak, [1, 2]); if (i !== undefined) return { k: 'ufle', i }; } return null;
}

// Kartların ve pil sayacının yeri. Sayfanın kendi düğmeleri sağdadır: üstte sürüm yazısı 114. piksele iner, altta kayıt düğmesi son 66 pikseldedir; kartlar arada kalır.
// Yan tutulan telefonda tek sütun sığmaz, kartlar iki sütun olur. side: sahnenin sağda boş bırakacağı en.
// px: ekrandaki bir pikselin oyun ölçüsündeki karşılığı. Oyun alanının uzun kenarı hep 1280'dir, düğmeler ise telefonda da aynı pikseldedir.
export const BARS = { top: 118, foot: 70 };
export const pixel = (W, H) => typeof innerWidth === 'undefined' ? 1 : Math.max(W / innerWidth, H / innerHeight);
export function cardRack(W, H, n, px = pixel(W, H)) {
  if (H > W) { const s = Math.min(W / 5.7, H * .085, 92), y = Math.max(H * .19, 132) + s * .95; return { tall: true, s, side: 0, cash: { x: W - s * .62, y: y - s * .95 }, cards: Array.from({ length: n }, (_, i) => ({ x: W / 2 + (i - (n - 1) / 2) * s * 1.08, y, s })) }; }
  const top0 = BARS.top * px, free = H - top0 - BARS.foot * px, one = Math.min(H * .125, W * .075, 104, free / (n * 1.1 + .62)); if (one >= 52 * px) { const top = Math.max(top0, H * .5 - one * (n * 1.1 + .62) / 2), x = W - one * .78; return { s: one, side: one * 1.42, cash: { x, y: top + one * .24 }, cards: Array.from({ length: n }, (_, i) => ({ x, y: top + one * (1.12 + i * 1.1), s: one })) }; }
  const rows = Math.ceil(n / 2), odd = n % 2, s = Math.min(66 * px, free / (rows * 1.1 + (odd ? -.1 : .5))), gap = s * 1.1, left = W - 12 * px - s / 2 - gap, top = top0 + (odd ? 0 : s * .6) + s / 2, at = i => ({ x: left + (i % 2) * gap, y: top + (i >> 1) * gap }); return { s, side: gap * 2 + 14 * px, cash: odd ? at(n) : { x: left + gap / 2, y: top0 + s * .24 }, cards: Array.from({ length: n }, (_, i) => ({ ...at(i), s })) };
}

Object.assign(Game.prototype, {
  shieldRules() { return RULES[this.mode?.id] || RULES.klasik; },
  shieldCards() { return this.shieldRules().cards || Object.keys(PLANTS); },
  shieldStart() { const R = this.shieldRules(), Q = { t: 0, cash: R.start, beds: Array(COLS * ROWS).fill(null), clouds: [], puffs: [], drops: [], pick: 'ufle', no: (R.first || 0) - 1, save: 0, age: 0, list: [], drip: 3, joy: 0, sad: 0, lane: 2, over: null, dwell: 0, just: null, press: null, pad: null, id: 0, short: 0 }; this.shieldWave(Q); Q.pick = 'pil'; return Q; },
  shieldWave(Q) { Q.no++; Q.age = 0; Q.list = wave(Q.no, this.shieldRules()); Q.all = Q.list.length; Q.new = Q.t; Q.save = 1; },
  // Ekrandaki yerler: çiçek kartları yatayda sağda, dikte üstte dizilir.
  shieldPlace() {
    const L = this.shieldCards(), R = cardRack(this.W, this.H, L.length); return { ...R, cards: R.cards.map((q, i) => ({ ...q, k: L[i] })) };
  },
  shieldScene() { const S = this.view?.scene; if (!S?.seat) return null; S.seat(this.W, this.H, !this.touch); return S; },
  shieldPoint(c, d, y = 0) { const S = this.shieldScene(); if (S) return S.see(c, d, y); const { W, H } = this, tall = H > W, k = clamp((d + 1.2) / (FAR + 1.2), 0, 1), half = Math.min(tall ? W * .46 : W * .36, H * .62) * (1 - .34 * k), Y = mix(H * .90, H * (tall ? .40 : .24), 1 - (1 - k) ** 1.25); return { x: W * (tall ? .5 : .46) + (c - 2) / 2.5 * half, y: Y - y * half / 2.5, s: half / 2.5 }; },
  // Gösterilen yer: 'k' + kart, kare numarası ya da null.
  shieldAt(p, P = this.shieldPlace()) {
    for (const k of P.cards) if (Math.abs(p.x - k.x) < k.s * .56 && Math.abs(p.y - k.y) < k.s * .56) return 'k' + k.k; const S = this.shieldScene(); let c, d; if (S) { const q = S.aim(p); c = q.c; d = q.d; } else { let best = 1e9; for (let i = 0; i < COLS * ROWS; i++) { const q = this.shieldPoint(i % COLS, i / COLS | 0), e = Math.hypot(q.x - p.x, (q.y - p.y) * 1.3) / q.s; if (e < best) { best = e; c = i % COLS; d = i / COLS | 0; } } if (best > .9) return null; }
    if (!(c > -.95 && c < COLS - .05 && d > -.95 && d < ROWS - .1)) return null; return clamp(Math.round(d), 0, ROWS - 1) * COLS + clamp(Math.round(c), 0, COLS - 1);
  },
  shieldSpots() { const Q = this.shield_; if (!Q || this.over) return []; const P = this.shieldPlace(); return [...P.cards.map(k => ({ x: k.x, y: k.y, r: k.s * .5, k: k.k })), ...Q.beds.map((p, i) => ({ ...this.shieldPoint(i % COLS, i / COLS | 0), i })).map(q => ({ x: q.x, y: q.y, r: q.s * .42, i: q.i }))]; },
  shieldAct(Q, at) {
    if (at === null) return; if (typeof at === 'string') { const k = at.slice(1); if (Q.pick !== k) this.say('tick', 1.1); Q.pick = k; return; }
    const K = PLANTS[Q.pick], b = Q.beds[at]; Q.lane = at % COLS; if (b?.k === Q.pick) { this.say('tick', .7); return; } if (Q.cash < K.cost) { Q.short = .7; this.say('miss', .4); return; } Q.cash -= K.cost; Q.beds[at] = { k: Q.pick, hp: K.hp, t: Q.t, wait: Q.pick === 'pil' ? 5 : .5, wet: 0, hit: -9 }; const p = this.shieldPoint(at % COLS, at / COLS | 0, .3); this.burst(p.x, p.y, '#b5f28a', 12); this.say('pop', 1.1); Q.dig = Q.t;
  },
  shield(dt, hands) {
    const Q = this.shield_ ||= this.shieldStart(), R = this.shieldRules(), h = Math.min(dt, .05), P = this.shieldPlace(); this.stars = this.mode?.stars; Q.t += h; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt); Q.short = Math.max(0, Q.short - dt); if (this.ending > 0) return;
    this.shieldHand(Q, dt, hands, P); Q.age += h;
    // Gökten arada bir pil düşer; toplanmayan pil bir süre sonra kendiliğinden kasaya gelir.
    if ((Q.drip -= h) <= 0) { Q.drip = 5.5; Q.drops.push({ id: Q.id++, c: 1 + Math.random() * (COLS - 2), d: 1 + Math.random() * 3, t: Q.t, sky: true }); }
    for (const o of Q.drops) if (!o.got && Q.t - o.t > (o.sky ? 4.2 : 3)) this.shieldTake(Q, o); Q.drops = Q.drops.filter(o => !o.got || Q.t - o.got < .5);
    while (Q.list.length && Q.age >= Q.list[0][0]) { const [, k, c] = Q.list.shift(), K = CLOUDS[k]; const hp = Math.round(K.hp * tough(Q.no)); Q.clouds.push({ id: Q.id++, k, c, d: FAR, hp, all: hp, t: Q.t, hit: -9, back: 0, joy: 0, rain: 0 }); if (k === 'mor') this.say('buzz', .6); }
    this.shieldPlants(Q, h); this.shieldClouds(Q, R, h); if (this.ending > 0) return;
    if (!Q.list.length && !Q.clouds.some(o => !o.joy)) { if (Q.age > 2) { this.gain(5, this.W / 2, this.H * .4); this.say('level'); Q.joy = 1.6; if (!R.free && Q.no % 2 && this.lives < 3) this.lives++; this.shieldWave(Q); } }
  },
  shieldTake(Q, o) { o.got = Q.t; Q.cash = Math.min(99, Q.cash + 1); this.say('catch', .5); },
  shieldHand(Q, dt, hands, P) {
    const K = this.shieldPad; this.shieldPad = null; if (K) { Q.pad ??= 7; if (K.card) { const L = this.shieldCards(), k = L[K.card - 1]; if (k) this.shieldAct(Q, 'k' + k); } else if (K.go) this.shieldAct(Q, Q.pad); else { const c = clamp(Q.pad % COLS + K.move[0], 0, COLS - 1), r = clamp((Q.pad / COLS | 0) - K.move[1], 0, ROWS - 1); Q.pad = r * COLS + c; Q.lane = c; this.say('tick', 1.1); } }
    const h = hands.find(h => h.id === Q.hand && !h.lost) || hands.find(h => !h.lost); Q.hand = h?.id ?? null; const p = h?.l[8], at = h ? this.shieldAt(p, P) : null; if (typeof at === 'number') Q.lane = at % COLS;
    if (p) for (const o of Q.drops) if (!o.got && Q.t - o.t > .4) { const q = this.shieldPoint(o.c, o.d, this.shieldHigh(Q, o)); if (Math.hypot(q.x - p.x, q.y - p.y) < q.s * .5) this.shieldTake(Q, o); }
    if (this.touch) { if (h) { if (!Q.press) { Q.press = { at }; Q.pad = null; } Q.press.now = at; Q.over = at; } else if (Q.press) { const { now } = Q.press; Q.press = null; Q.over = null; this.shieldAct(Q, now); } return; }
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; if (at !== Q.just) Q.just = null; } if (at === null || at === Q.just && typeof at === 'string' || at === 'k' + Q.pick || typeof at === 'number' && (Q.beds[at]?.k === Q.pick || Q.cash < PLANTS[Q.pick].cost)) { Q.dwell = 0; return; }
    Q.dwell += dt / (typeof at === 'number' && Q.beds[at] ? AGAIN : HOLD); if (Q.dwell >= 1) { Q.dwell = 0; Q.just = at; this.shieldAct(Q, at); }
  },
  shieldHigh(Q, o) { const a = Q.t - o.t; return o.sky ? .45 + Math.max(0, 1 - a / 1.6) ** 2 * 4 : .55 + .35 * Math.min(1, a * 2); },
  shieldPlants(Q, h) {
    Q.beds.forEach((p, i) => {
      if (!p) return; const c = i % COLS, r = i / COLS | 0; if (Q.t - p.t < .5) return; p.wait -= h;
      if (p.k === 'pil') { if (p.wait <= 0) { p.wait = 10; p.hit = Q.t; Q.drops.push({ id: Q.id++, c, d: r, t: Q.t }); } return; } if (p.k === 'mantar') return;
      if (p.k === 'kusak') { if (Q.t - p.t < .9) return; Q.beds[i] = null; Q.bow = { c, d: r, t: Q.t }; this.say('star'); const at = this.shieldPoint(c, r, .6); this.burst(at.x, at.y, '#ffd23a', 26); for (const o of Q.clouds) if (!o.joy && Math.abs(o.c - c) <= 1 && Math.abs(o.d - r) < 1.8) this.shieldHit(Q, o, 14); return; }
      const wide = p.k === 'ruzgar', see = Q.clouds.some(o => !o.joy && Math.abs(o.c - c) <= (wide ? 1 : 0) && o.d > r - .3 && o.d < FAR - .4); if (p.wait > 0 || !see) return; p.wait = wide ? 2.1 : 1.35; p.hit = Q.t; for (const q of wide ? [-1, 0, 1] : [0]) if (c + q >= 0 && c + q < COLS) Q.puffs.push({ id: Q.id++, c: c + q, x: c, d: r + .3, from: r, wide, t: Q.t }); this.say('whoosh', wide ? .28 : .18);
    });
    for (const f of Q.puffs) { f.d += (f.wide ? 4.2 : 5) * h; f.x += (f.c - f.x) * Math.min(1, h * 6); const o = Q.clouds.filter(o => !o.joy && o.c === f.c && o.d > f.from - .3 && Math.abs(o.d - f.d) < .34).sort((a, b) => a.d - b.d)[0]; if (o) { f.gone = true; if (f.wide && o.k !== 'mor') o.back = Math.max(o.back, .28); this.shieldHit(Q, o, 1); } else if (f.d > FAR + .3) f.gone = true; } Q.puffs = Q.puffs.filter(f => !f.gone);
  },
  shieldHit(Q, o, n) {
    o.hp -= n; o.hit = Q.t; if (o.hp > 0) return; const p = this.shieldPoint(o.c, o.d, .9); o.joy = Q.t; Q.joy = Math.max(Q.joy, .5); this.gain(CLOUDS[o.k].p, p.x, p.y); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); this.burst(p.x, p.y, '#ffffff', 16); if (o.k === 'mor') this.say('cheer'); else this.say('pop');
  },
  shieldClouds(Q, R, h) {
    for (const o of Q.clouds) {
      if (o.joy) continue; const K = CLOUDS[o.k]; if (o.back > 0) { o.d = Math.min(FAR, o.d + Math.min(o.back, h * 1.4)); o.back -= h * 1.4; continue; }
      const i = [0, 1, 2, 3, 4, 5].map(r => r * COLS + o.c).filter(i => Q.beds[i] && Q.beds[i].k !== 'kusak' && o.d - (i / COLS | 0) < .78 && o.d - (i / COLS | 0) > -.35).pop(), p = i === undefined ? null : Q.beds[i]; o.rain += ((p ? 1 : 0) - o.rain) * Math.min(1, h * 6);
      if (p) { p.hp -= h * (o.k === 'mor' ? 4 : o.k === 'kocaman' ? 2 : 1); p.wet = Q.t; if (p.hp <= 0) { Q.beds[i] = null; const q = this.shieldPoint(o.c, i / COLS | 0, .3); this.burst(q.x, q.y, '#7cc8ff', 14); this.say('splash', .4); } continue; }
      o.d -= K.v * R.v * (1 + Math.min(.5, Q.no * .03)) * h; if (o.d > HOME) continue;
      // Robot her dalgada bir bulutu kendisi üfleyip geri gönderir; sakin sürümde hepsini.
      if (R.back || Q.save > 0) { Q.save--; Q.blow = Q.t; o.back = 5; Q.dig = Q.t; Q.lane = o.c; this.say('whoosh', .7); continue; }
      const q = this.shieldPoint(o.c, HOME, .6); this.burst(q.x, q.y, '#5aa8ff', 26); this.say('splash'); this.say('miss'); this.series = 0; Q.sad = 1.6; Q.lane = o.c; this.shake = .2; for (const u of Q.clouds) if (u.c === o.c && !u.joy && u.d < 3) u.joy = -1; o.joy = -1; if (!R.free) { this.lose(1); if (this.ending > 0) break; }
    }
    Q.clouds = Q.clouds.filter(o => o.joy !== -1 && !(o.joy > 0 && Q.t - o.joy > 1.8));
  },

  // ---- çizim
  shieldDraw(x, dt = .016) {
    const Q = this.shield_ ||= this.shieldStart(), { W, H } = this, end = this.over || this.ending > 0, S = this.shieldScene(), art = S?.render?.({ Q, W, H, t: this.clock, dt, end }), P = this.shieldPlace(); x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.shieldFlat(x, Q); if (end) { x.restore(); return; }
    const u = clamp(Math.min(W, H) * .030, 12, 24), y = P.tall ? Math.max(H * .19, 132) : u * 1.7, w = clamp(W * .26, 120, 260), a = W / 2 - w / 2, cx = a + u * 1.4, e = a + w - u * 1.2, left = Q.list.length + Q.clouds.filter(o => !o.joy).length, k = 1 - left / Math.max(1, Q.all); x.fillStyle = '#16305ac8'; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = u * .1; x.beginPath(); x.roundRect(a, y - u, w, u * 2, u); x.fill(); x.stroke(); x.fillStyle = '#ffffff38'; x.beginPath(); x.roundRect(cx, y - u * .2, e - cx, u * .4, u * .2); x.fill(); x.fillStyle = '#ffd23a'; x.beginPath(); x.roundRect(cx, y - u * .2, Math.max(u * .4, (e - cx) * k), u * .4, u * .2); x.fill(); shieldPuff(x, mix(cx, e, k), y, u * .62, Q.list.some(l => l[1] === 'mor') ? '#a78bff' : '#dfe9f7');
    // Pil kasası kartların başında durur.
    const s = P.s, bx = P.cash.x, by = P.tall ? y : P.cash.y, z = s * .30, warn = Q.short > 0 ? Math.sin(Q.short * 40) * s * .05 : 0; x.fillStyle = Q.short > 0 ? '#c43a4a' : '#16305ad8'; x.beginPath(); x.roundRect(bx - s * .54 + warn, by - z * .72, s * 1.08, z * 1.44, z * .72); x.fill(); x.strokeStyle = '#ffffffd8'; x.lineWidth = u * .1; x.stroke(); shieldCell(x, bx - s * .25 + warn, by, z * .92); x.fillStyle = '#fff'; x.font = `800 ${z * 1.05}px Rubik, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(Q.cash, bx + s * .16 + warn, by + z * .06);
    for (const q of P.cards) { const on = Q.pick === q.k, ok = Q.cash >= PLANTS[q.k].cost, r = s * .5; x.globalAlpha = ok ? 1 : .62; x.fillStyle = on ? '#fff6c8' : '#f3f8ffd8'; x.beginPath(); x.roundRect(q.x - r, q.y - r, r * 2, r * 2, r * .34); x.fill(); x.strokeStyle = on ? '#ff9d1f' : '#2f4a86'; x.lineWidth = s * (on ? .065 : .03); x.stroke(); drawPlant(x, q.k, q.x, q.y - s * .08, s * .62, this.clock); shieldCell(x, q.x - s * .13, q.y + s * .34, s * .19); x.fillStyle = INK; x.font = `800 ${s * .23}px Rubik, system-ui, sans-serif`; x.fillText(PLANTS[q.k].cost, q.x + s * .12, q.y + s * .355); x.globalAlpha = 1; }
    const at = Q.pad !== null && this.touch ? Q.pad : Q.over; if (typeof at === 'number' && !art) { const p = this.shieldPoint(at % COLS, at / COLS | 0); x.strokeStyle = '#fff'; x.lineWidth = p.s * .05; x.beginPath(); x.ellipse(p.x, p.y, p.s * .44, p.s * .3, 0, 0, TAU); x.stroke(); }
    if (!this.touch && Q.dwell > .04) { const q = typeof Q.over === 'string' ? P.cards.find(k => 'k' + k.k === Q.over) : this.shieldPoint(Q.over % COLS, Q.over / COLS | 0), r = q.s * (typeof Q.over === 'string' ? .62 : .46); for (const [c, l] of [[INK, .15], ['#fff', .09]]) { x.strokeStyle = c; x.lineWidth = q.s * l; x.beginPath(); x.arc(q.x, q.y, r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, Q.dwell)); x.stroke(); } }
    x.restore();
  },
  // Sahne açılamazsa düz çizim.
  shieldFlat(x, Q) {
    const { W, H } = this; if (this.touch) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd3f7'); g.addColorStop(.3, '#c8ecd0'); g.addColorStop(1, '#5aa04a'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    for (let i = COLS * ROWS - 1; i >= 0; i--) { const c = i % COLS, r = i / COLS | 0, a = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map(([u, v]) => this.shieldPoint(c + u, r + v)); x.fillStyle = (c + r) % 2 ? '#8fce5ae0' : '#7dbf4be0'; x.beginPath(); a.forEach((p, j) => j ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.fill(); }
    for (let i = COLS * ROWS - 1; i >= 0; i--) { const b = Q.beds[i]; if (!b) continue; const p = this.shieldPoint(i % COLS, i / COLS | 0, .35); drawPlant(x, b.k, p.x, p.y, p.s * .8, Q.t); }
    for (const f of Q.puffs) { const p = this.shieldPoint(f.x, f.d, .5); shieldPuff(x, p.x, p.y, p.s * .13, '#ffffffc0'); } for (const o of [...Q.clouds].sort((a, b) => b.d - a.d)) { const j = o.joy ? Q.t - o.joy : 0, p = this.shieldPoint(o.c, o.d, .8 + j * 1.6); x.globalAlpha = clamp(1.8 - j, 0, 1); shieldPuff(x, p.x, p.y, p.s * CLOUDS[o.k].s, o.joy ? '#ffffff' : o.k === 'mor' ? '#a78bff' : '#a9b8d0', true, o.joy); x.globalAlpha = 1; } for (const o of Q.drops) if (!o.got) { const p = this.shieldPoint(o.c, o.d, this.shieldHigh(Q, o)); shieldCell(x, p.x, p.y, p.s * .3); }
    const p = this.shieldPoint(Q.lane, -1.1), I = sprite(Q.joy > 0 ? 'robot-sevinc' : 'robot-merhaba'); if (I) x.drawImage(I, p.x - p.s * .6, p.y - p.s * 1.1, p.s * 1.2, p.s * 1.2);
  },
});

// ---- küçük çizimler: kart, simge ve düz çizim
export function shieldPuff(x, X, Y, r, c, face = false, glad = false) { x.fillStyle = c; x.beginPath(); for (const [a, b, q] of [[-.62, .14, .48], [0, -.12, .68], [.62, .12, .50], [-.22, .26, .46], [.26, .28, .46]]) { x.moveTo(X + (a + q) * r, Y + b * r); x.arc(X + a * r, Y + b * r, q * r, 0, TAU); } x.fill(); if (!face) return; x.fillStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.arc(X + s * r * .24, Y - r * .08, r * .08, 0, TAU); x.fill(); } x.strokeStyle = INK; x.lineWidth = r * .06; x.lineCap = 'round'; x.beginPath(); if (glad) x.arc(X, Y + r * .06, r * .16, .2, Math.PI - .2); else x.arc(X, Y + r * .16, r * .07, 0, TAU); x.stroke(); }
export function shieldCell(x, X, Y, s) { x.fillStyle = '#ffc02e'; x.beginPath(); x.roundRect(X - s * .16, Y - s * .62, s * .32, s * .2, s * .05); x.fill(); x.fillStyle = '#22c56a'; x.beginPath(); x.roundRect(X - s * .32, Y - s * .46, s * .64, s * 1.02, s * .14); x.fill(); x.fillStyle = '#dfe8f2'; x.fillRect(X - s * .32, Y - s * .40, s * .64, s * .13); x.fillRect(X - s * .32, Y + s * .34, s * .64, s * .13); }
export function drawPlant(x, k, X, Y, s, t = 0) {
  x.save(); x.translate(X, Y); x.lineCap = x.lineJoin = 'round'; const dot = (a, b, r, c, q = r, z = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(a * s, b * s, r * s, q * s, z, 0, TAU); x.fill(); }, stem = () => { x.strokeStyle = '#3f9a3a'; x.lineWidth = s * .08; x.beginPath(); x.moveTo(0, s * .45); x.lineTo(0, 0); x.stroke(); dot(-.16, .34, .15, '#56b848', .07, .5); dot(.16, .34, .15, '#56b848', .07, -.5); };
  if (k === 'pil') { stem(); for (const [a, c] of [[-.24, '#ff8fb8'], [.24, '#ff8fb8'], [0, '#ff6fa3']]) dot(a, -.10, .17, c, .32, a * 1.6); shieldCell(x, 0, -s * .16, s * .36); } else if (k === 'ufle') { stem(); x.fillStyle = '#2f9df0'; x.beginPath(); x.moveTo(-s * .12, s * .10); x.quadraticCurveTo(-s * .12, -s * .12, -s * .36, -s * .30); x.lineTo(s * .36, -s * .30); x.quadraticCurveTo(s * .12, -s * .12, s * .12, s * .10); x.fill(); dot(0, -.30, .37, '#8fd4ff', .12); dot(0, -.30, .24, '#1a4f9a', .07); } else if (k === 'mantar') { x.fillStyle = '#fff1d8'; x.beginPath(); x.roundRect(-s * .16, -s * .06, s * .32, s * .5, s * .12); x.fill(); x.fillStyle = '#f0503f'; x.beginPath(); x.ellipse(0, 0, s * .46, s * .42, 0, Math.PI, TAU); x.quadraticCurveTo(0, s * .16, -s * .46, 0); x.fill(); for (const [a, b, r] of [[-.22, -.13, .08], [.05, -.27, .09], [.25, -.10, .07]]) dot(a, b, r, '#fff'); } else if (k === 'ruzgar') { x.strokeStyle = '#8a5a30'; x.lineWidth = s * .07; x.beginPath(); x.moveTo(0, s * .45); x.lineTo(0, -s * .1); x.stroke(); x.translate(0, -s * .12); x.rotate(t * 2); for (let i = 0; i < 4; i++) { x.rotate(TAU / 4); x.fillStyle = ['#ff5a4a', '#ffc02e', '#35c46a', '#7a5af0'][i]; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -s * .38); x.quadraticCurveTo(s * .30, -s * .34, s * .24, -s * .10); x.fill(); } dot(0, 0, .07, '#fff'); } else { for (const [r, c] of [[.44, '#ff5a4a'], [.36, '#ffb52e'], [.28, '#45c96a'], [.20, '#3a9df5'], [.12, '#8a5af0']]) { x.strokeStyle = c; x.lineWidth = s * .085; x.beginPath(); x.arc(0, s * .16, r * s, Math.PI, TAU); x.stroke(); } x.restore(); shieldPuff(x, X - s * .30, Y + s * .24, s * .17, '#fff'); shieldPuff(x, X + s * .30, Y + s * .24, s * .17, '#fff'); return; } x.restore();
}
