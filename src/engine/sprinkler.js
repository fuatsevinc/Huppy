// Kule bekçisi: renkli balonlar kıyıdaki kıvrımlı yoldan robotun kumdan kalesine süzülür; oyuncu yol kenarındaki taşlara fıskiye kurup onları patlatır.
// Balon katmanlıdır: her su damlası bir katmanını patlatır, rengi değişir. Kurulu fıskiyeye yeniden dokununca güçlenir (en çok üç basamak).
// Kurallar yol boyunca ölçülür: balonun s'si yolun başından uzaklığıdır. Harita uzun kenarı u, kısa kenarı v olan bir düzlemdir; dik ekranda yer değiştirirler. Üç boyutlu kıyı sprinkler3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite } from './games.js';
import { cardRack, shieldCell } from './shield.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, INK = '#1c2450', HOLD = .55, STEP = .1;
export const LONG = 6.4, SHORT = 4.2, TOP = 3;
// cost: pil, up: bir basamak güçlendirme, reach: menzil, wait: iki atış arası, hit: patlattığı katman, all ve most: bir seferde ulaştığı balon. Dizilerde sıra basamaktır.
export const JETS = {
  fiskiye: { cost: 5, up: [6, 10], reach: [2.2, 2.45, 2.8], wait: [.85, .60, .42], hit: [1, 1, 2] },
  halka: { cost: 8, up: [8, 12], reach: [1.75, 1.95, 2.2], wait: [1.7, 1.35, 1.05], hit: [1, 1, 2], all: [3, 4, 5] },
  kar: { cost: 6, up: [6, 9], reach: [1.95, 2.2, 2.5], wait: [1.3, 1.1, .9], hit: [0, 0, 1], all: [3, 4, 6], slow: true },
  top: { cost: 10, up: [10, 14], reach: [3.8, 4.3, 4.9], wait: [2.6, 2.1, 1.6], hit: [3, 4, 6], splash: .75, most: 4 },
};
export const HUES = ['#ff4a4a', '#2f8dff', '#35c65a', '#ffc21f', '#ff6fb8', '#8d5bf0'];
// n katmanlı balonun hızı: renk değiştikçe değişir.
export const pace = n => [.82, .92, 1.08, 1.32, 1.5, 1.05][clamp(n, 1, 6) - 1];
export const RULES = { klasik: { start: 14, v: 1, more: 1, save: 1 }, sure: { start: 24, v: 1.12, more: 1.2, first: 2, free: true }, sakin: { start: 18, v: .68, more: .6, free: true, back: true, cards: ['fiskiye', 'halka', 'kar'] } };
const FLAT = ['robot-merhaba', 'robot-sevinc', 'pil'];
GAMES.push({ id: 'sprinkler', icon: 'kule-bekcisi', lives: 3, plain: true, ownEnd: true, load: root => import('./sprinkler3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: [], modes: [{ id: 'klasik', stars: [400, 900, 1500] }, { id: 'sure', how: 'sprinklerRush', def: { lives: 0, time: 120 }, stars: [90, 150, 195] }, { id: 'sakin', how: 'sprinklerCalm', def: { lives: 0, time: 150, calm: true }, stars: [80, 180, 300] }] });
SPRITES.push('kule-bekcisi');

// ---- haritalar: yolun geçtiği noktalar [u, v]; son nokta kalenin kapısıdır.
const LINES = [
  [[-7.6, -2.4], [-4.4, -2.5], [-2.7, -1.6], [-3.1, .9], [-4.3, 2.3], [-2.2, 3.1], [.1, 2.3], [.2, -.3], [.9, -2.5], [3.1, -2.7], [3.7, -.6], [3.0, 1.5], [4.9, 1.9]],
  [[-7.6, 1.6], [-5.0, 1.9], [-3.6, .2], [-4.2, -2.0], [-2.1, -3.0], [-.4, -1.5], [-1.0, .9], [-.6, 2.9], [1.7, 2.9], [2.3, .7], [1.7, -1.6], [3.2, -2.9], [4.9, -1.7]],
  [[-7.6, -.2], [-5.2, -.2], [-3.9, -2.2], [-1.6, -2.7], [-.8, -.6], [-2.7, .9], [-2.5, 2.8], [.3, 3.0], [1.4, 1.1], [1.2, -1.5], [2.9, -2.6], [4.2, -.9], [4.9, .5]],
];
const curve = P => { const out = [], at = i => P[clamp(i, 0, P.length - 1)]; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 40; k++) { const t = k / 40, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; out.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } out.push(P.at(-1)); return out; };
export const MAPS = LINES.map(l => {
  const c = curve(l), path = [c[0]]; let need = STEP; for (let i = 1; i < c.length; i++) { let [x, y] = c[i - 1]; const [X, Y] = c[i]; let d = Math.hypot(X - x, Y - y); while (d >= need) { x += (X - x) * need / d; y += (Y - y) * need / d; path.push([x, y]); d = Math.hypot(X - x, Y - y); need = STEP; } need -= d; }
  // Fıskiye taşları: yola değmeyen, birbirinden uzak, yolun en çoğunu gören yerler.
  const far = (u, v) => Math.min(...path.map(p => Math.hypot(p[0] - u, p[1] - v))), see = (u, v) => path.filter(p => Math.hypot(p[0] - u, p[1] - v) < 2.2).length, all = []; for (let u = -5.6; u <= 5.61; u += .2) for (let v = -3.8; v <= 3.81; v += .2) { const d = far(u, v); if (d > .92 && d < 1.5 && Math.hypot(u - 5.6, v - l.at(-1)[1]) > 2.1) all.push({ u, v, n: see(u, v) }); }
  const spots = []; for (const q of all.sort((a, b) => b.n - a.n || a.u - b.u || a.v - b.v)) if (spots.length < 11 && spots.every(s => Math.hypot(s.u - q.u, s.v - q.v) > 1.65)) spots.push(q); return { path, L: (path.length - 1) * STEP, spots: spots.sort((a, b) => a.u - b.u || a.v - b.v), home: l.at(-1) };
});
export function spotAt(M, s) { const f = clamp(s / STEP, 0, M.path.length - 1.001), i = Math.floor(f), k = f - i, a = M.path[i], b = M.path[i + 1]; return { u: mix(a[0], b[0], k), v: mix(a[1], b[1], k), a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }
// Dalganın balonları: [kaçıncı saniyede, katman]. Altıdan çok katmanlı mor balon kalın kabukludur, üstünde yıldız taşır. Katman 0, mor robotun zeplinidir.
export function parade(no, R = RULES.klasik, rnd = Math.random) {
  const n = Math.round((7 + no * 2.4 + no * no * .32) * R.more), top = Math.min(6, 1 + Math.floor((no + 1) / 1.6)) + (R.free ? 0 : Math.max(0, Math.round((1.55 ** (no - 2) - 1) * 1.6))), gap = Math.max(.13, 1.25 - no * .11), out = []; let t = no ? 2.5 : R.first ? 4 : 7; for (let i = 0; i < n; i++) { out.push([t, clamp(top - Math.floor(rnd() * rnd() * top * 1.3), 1, top)]); t += gap * (.75 + rnd() * .5) + (i % 6 === 5 ? 1.4 : 0); } if (no % 4 === 3 && !R.back) out.push([t + 1, 0]); return out;
}
export const zeppelin = no => 20 + no * 10 + no * no;
// Yapay oyuncu: { k, i } yeni fıskiye, { i } güçlendirme, null bekle.
export function advise(Q, cards = Object.keys(JETS)) {
  const M = MAPS[Q.map], count = k => Q.jets.filter(j => j?.k === k).length, n = Q.jets.filter(Boolean).length, free = M.spots.map((s, i) => [s, i]).filter(([, i]) => !Q.jets[i]).sort((a, b) => b[0].n - a[0].n), want = n < 2 ? 'fiskiye' : count('halka') < 1 ? 'halka' : count('kar') < 1 ? 'kar' : cards.includes('top') && count('top') < 2 ? 'top' : ['fiskiye', 'halka', cards.includes('top') ? 'top' : 'fiskiye'][n % 3], low = Q.jets.map((j, i) => [j, i]).filter(([j]) => j && j.lv < TOP - 1).sort((a, b) => a[0].lv - b[0].lv)[0];
  if (n >= 4 && low && (n > low[0].lv * 3 + 3 || !free.length)) return Q.cash >= JETS[low[0].k].up[low[0].lv] ? { i: low[1] } : null; return free.length && Q.cash >= JETS[want].cost ? { k: want, i: free[0][1] } : null;
}

Object.assign(Game.prototype, {
  sprinklerRules() { return RULES[this.mode?.id] || RULES.klasik; },
  sprinklerCards() { return this.sprinklerRules().cards || Object.keys(JETS); },
  sprinklerStart() { const R = this.sprinklerRules(), map = Math.floor(Math.random() * MAPS.length), Q = { t: 0, map, cash: R.start, jets: MAPS[map].spots.map(() => null), balls: [], shots: [], pops: [], pick: 'fiskiye', no: (R.first || 0) - 1, age: 0, list: [], joy: 0, sad: 0, over: null, dwell: 0, just: null, press: null, pad: null, id: 0, short: 0 }; this.sprinklerWave(Q); return Q; },
  sprinklerWave(Q) { const R = this.sprinklerRules(); Q.no++; Q.age = 0; Q.list = parade(Q.no, R); Q.all = Q.list.length; Q.save = R.save || 0; },
  sprinklerPlace() {
    const L = this.sprinklerCards(), R = cardRack(this.W, this.H, L.length); return { ...R, cards: R.cards.map((q, i) => ({ ...q, k: L[i] })) };
  },
  sprinklerScene() { const S = this.view?.scene; if (!S?.seat) return null; S.seat(this.W, this.H, !this.touch); return S; },
  // Haritanın noktası ekranda: yatayda uzun kenar sağa, dikte aşağı gider.
  sprinklerPoint(u, v, y = 0) { const S = this.sprinklerScene(); if (S) return S.see(u, v, y); const { W, H } = this, tall = H > W, k = tall ? Math.min(W / 9.4, H * .60 / 13.4) : Math.min(W * .82 / 13.6, H * .74 / 9.2); return tall ? { x: W / 2 + v * k, y: H * .64 + u * k - y * k, s: k } : { x: W * .455 + u * k, y: H * .57 + v * k - y * k, s: k }; },
  sprinklerAt(p, P = this.sprinklerPlace()) { for (const k of P.cards) if (Math.abs(p.x - k.x) < k.s * .56 && Math.abs(p.y - k.y) < k.s * .56) return 'k' + k.k; let best = .95, at = null; MAPS[this.sprinkler_.map].spots.forEach((s, i) => { const q = this.sprinklerPoint(s.u, s.v, .25), d = Math.hypot(q.x - p.x, (q.y - p.y) * 1.1) / q.s; if (d < best) { best = d; at = i; } }); return at; },
  sprinklerSpots() { const Q = this.sprinkler_; if (!Q || this.over) return []; return [...this.sprinklerPlace().cards.map(k => ({ x: k.x, y: k.y, r: k.s * .5, k: k.k })), ...MAPS[Q.map].spots.map((s, i) => { const q = this.sprinklerPoint(s.u, s.v, .25); return { x: q.x, y: q.y, r: q.s * .6, i }; })]; },
  // Bir taşa dokunmanın bedeli: boşsa seçili fıskiye, doluysa güçlendirme. En güçlüyse 0.
  sprinklerPrice(Q, i) { const j = Q.jets[i]; return !j ? JETS[Q.pick].cost : j.lv < TOP - 1 ? JETS[j.k].up[j.lv] : 0; },
  sprinklerAct(Q, at) {
    if (at === null) return; if (typeof at === 'string') { const k = at.slice(1); if (Q.pick !== k) this.say('tick', 1.1); Q.pick = k; return; }
    const c = this.sprinklerPrice(Q, at), j = Q.jets[at], s = MAPS[Q.map].spots[at]; if (!c) { this.say('tick', .7); return; } if (Q.cash < c) { Q.short = .7; this.say('miss', .4); return; } Q.cash -= c; if (j) { j.lv++; j.up = Q.t; this.say('star', .7); } else { Q.jets[at] = { k: Q.pick, lv: 0, t: Q.t, up: Q.t, wait: .4, hit: -9, a: 0 }; this.say('pop', 1.1); } const p = this.sprinklerPoint(s.u, s.v, .5); this.burst(p.x, p.y, '#9be8ff', 14);
  },
  sprinkler(dt, hands) {
    const Q = this.sprinkler_ ||= this.sprinklerStart(), R = this.sprinklerRules(), M = MAPS[Q.map], h = Math.min(dt, .05), P = this.sprinklerPlace(); this.stars = this.mode?.stars; Q.t += h; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt); Q.short = Math.max(0, Q.short - dt); if (this.ending > 0) return;
    this.sprinklerHand(Q, dt, hands, P); Q.age += h; // Pili biten çaresiz kalmasın: sekizin altında pil yavaşça dolar.
    if (Q.cash < 8) { if ((Q.drip = (Q.drip || 0) + h) > 2.5) { Q.drip = 0; Q.cash++; } } else Q.drip = 0;
    while (Q.list.length && Q.age >= Q.list[0][0]) { const n = Q.list.shift()[1], hp = n || zeppelin(Q.no); Q.balls.push({ id: Q.id++, s: 0, hp, all: hp, big: !n, off: (Math.random() - .5) * .44, t: Q.t, slow: 0, hit: -9 }); if (!n) this.say('buzz', .6); }
    this.sprinklerJets(Q, M, h); for (const b of Q.balls) { b.slow = Math.max(0, b.slow - h); if (b.back > 0) { b.back -= h; b.s = Math.max(0, b.s - 7 * h); continue; } b.s += (b.big ? .46 : pace(b.hp)) * R.v * (1 + Math.min(1, Q.no * .06)) * (b.slow > 0 ? b.big ? .75 : .5 : 1) * h; }
    for (const b of Q.balls) {
      if (b.s < M.L || b.gone) continue; if (R.back || Q.save > 0) { Q.save--; Q.blow = Q.t; b.back = R.back ? 1.8 : 1.1; b.s = M.L - .01; this.say('whoosh', .7); continue; }
      b.gone = true; const p = this.sprinklerPoint(M.home[0] + .5, M.home[1], .6); this.burst(p.x, p.y, '#ffe0a0', 26); this.say('bonk'); this.say('miss'); this.series = 0; Q.sad = 1.6; this.shake = .2; if (!R.free) { this.lose(1); for (const o of Q.balls) if (!o.big && o.s > M.L - 3.5) o.gone = true; if (this.ending > 0) break; }
    }
    Q.balls = Q.balls.filter(b => !b.gone); Q.pops = Q.pops.filter(o => Q.t - o.t < .5); if (this.ending > 0) return;
    if (!Q.list.length && !Q.balls.length && Q.age > 2) { this.gain(5, this.W / 2, this.H * .4); Q.cash = Math.min(99, Q.cash + 4); this.say('level'); Q.joy = 1.6; if (!R.free && Q.no % 3 === 2 && this.lives < 3) this.lives++; this.sprinklerWave(Q); }
  },
  sprinklerHand(Q, dt, hands, P) {
    const K = this.sprinklerPad; this.sprinklerPad = null; if (K) { const S = MAPS[Q.map].spots; Q.pad ??= S.length >> 1; if (K.card) { const k = this.sprinklerCards()[K.card - 1]; if (k) this.sprinklerAct(Q, 'k' + k); } else if (K.go) this.sprinklerAct(Q, Q.pad); else { // Oklar, o yöndeki en yakın taşa geçer.
      const a = this.sprinklerPoint(S[Q.pad].u, S[Q.pad].v), [dx, dy] = K.move; let best = 1e9, to = Q.pad; S.forEach((s, i) => { if (i === Q.pad) return; const q = this.sprinklerPoint(s.u, s.v), x = (q.x - a.x) / a.s, y = (q.y - a.y) / a.s, f = x * dx + y * dy, o = Math.abs(x * dy) + Math.abs(y * dx); if (f > .2 && f + o * 2.2 < best) { best = f + o * 2.2; to = i; } }); Q.pad = to; this.say('tick', 1.1); } }
    const h = hands.find(h => h.id === Q.hand && !h.lost) || hands.find(h => !h.lost); Q.hand = h?.id ?? null; const at = h ? this.sprinklerAt(h.l[8], P) : null;
    if (this.touch) { if (h) { if (!Q.press) { Q.press = {}; Q.pad = null; } Q.press.now = at; Q.over = at; } else if (Q.press) { const { now } = Q.press; Q.press = null; Q.over = null; this.sprinklerAct(Q, now); } return; }
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; if (at !== Q.just) Q.just = null; } const c = typeof at === 'number' ? this.sprinklerPrice(Q, at) : 0; if (at === null || at === Q.just || at === 'k' + Q.pick || typeof at === 'number' && (!c || Q.cash < c)) { Q.dwell = 0; return; } Q.dwell += dt / (typeof at === 'number' && Q.jets[at] ? HOLD * 1.6 : HOLD); if (Q.dwell >= 1) { Q.dwell = 0; Q.just = at; this.sprinklerAct(Q, at); }
  },
  sprinklerJets(Q, M, h) {
    const near = (u, v, r) => Q.balls.filter(b => !b.gone && !(b.back > 0) && b.s > .6).map(b => [b, spotAt(M, b.s)]).filter(([, p]) => Math.hypot(p.u - u, p.v - v) < r);
    Q.jets.forEach((j, i) => { if (!j || Q.t - j.t < .5) return; const K = JETS[j.k], s = M.spots[i]; if ((j.wait -= h) > 0) return; const l = near(s.u, s.v, K.reach[j.lv]).sort((a, b) => b[0].s - a[0].s); if (!l.length) return; j.wait = K.wait[j.lv]; j.hit = Q.t; const [b, p] = l[0]; j.a = Math.atan2(p.v - s.v, p.u - s.u);
      if (K.all) { for (const [b] of l.slice(0, K.all[j.lv])) { if (K.slow) b.slow = 1.6; if (K.hit[j.lv]) this.sprinklerHit(Q, M, b, K.hit[j.lv]); } if (K.slow) this.say('whoosh', .15); else this.say('splash', .22); } else { Q.shots.push({ id: Q.id++, k: j.k, u: s.u, v: s.v, to: b.id, x: p.u, y: p.v, t: 0, life: K.splash ? .5 : .22, hit: K.hit[j.lv], splash: K.splash, most: K.most, lv: j.lv }); if (K.splash) this.say('launch', .3); else this.say('slice', .10); } });
    for (const f of Q.shots) { f.t += h; const b = Q.balls.find(b => b.id === f.to && !b.gone); if (b) { const p = spotAt(M, b.s); f.x = p.u; f.y = p.v; } if (f.t < f.life) continue; f.gone = true; if (f.splash) { for (const [o] of near(f.x, f.y, f.splash).slice(0, f.most)) this.sprinklerHit(Q, M, o, f.hit); Q.pops.push({ u: f.x, v: f.y, t: Q.t, splash: true }); this.say('splash', .3); } else if (b) this.sprinklerHit(Q, M, b, f.hit); } Q.shots = Q.shots.filter(f => !f.gone);
  },
  sprinklerHit(Q, M, b, n) {
    if (b.gone) return; const got = Math.min(n, b.hp), // kabuk puan vermez, renkli katman verir
      p = spotAt(M, b.s); b.hp -= got; b.hit = Q.t; Q.pops.push({ u: p.u, v: p.v, t: Q.t, big: b.big, hue: b.big ? '#a78bff' : HUES[clamp(b.hp + got, 1, 6) - 1] }); if (!b.big) { const g = Math.min(got, Math.max(0, 6 - b.hp)); if (g) this.gain(g); } if (b.hp > 0) { this.say('pop', .35); return; }
    b.gone = true; Q.sum = (Q.sum || 0) + (b.big ? 8 : Q.no < 4 ? 1 : .5); Q.cash = Math.min(99, Q.cash + Math.floor(Q.sum)); Q.sum %= 1; this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); const q = this.sprinklerPoint(p.u, p.v, .8); if (b.big) { this.gain(20, q.x, q.y); this.burst(q.x, q.y, '#a78bff', 40); this.say('boom', .7); this.say('cheer'); Q.joy = 1.6; } else { this.burst(q.x, q.y, HUES[0], 7); this.say('pop', .8); }
  },

  // ---- çizim
  sprinklerDraw(x, dt = .016) {
    const Q = this.sprinkler_ ||= this.sprinklerStart(), { W, H } = this, end = this.over || this.ending > 0, S = this.sprinklerScene(), art = S?.render?.({ Q, W, H, t: this.clock, dt, end }), P = this.sprinklerPlace(), M = MAPS[Q.map]; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.sprinklerFlat(x, Q, M); if (end) { x.restore(); return; }
    const u = clamp(Math.min(W, H) * .030, 12, 24), y = P.tall ? Math.max(H * .19, 132) : u * 1.7, w = clamp(W * .26, 120, 260), a = W / 2 - w / 2, cx = a + u * 1.4, e = a + w - u * 1.2, k = 1 - (Q.list.length + Q.balls.length) / Math.max(1, Q.all); x.fillStyle = '#123a5ad0'; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = u * .1; x.beginPath(); x.roundRect(a, y - u, w, u * 2, u); x.fill(); x.stroke(); x.fillStyle = '#ffffff38'; x.beginPath(); x.roundRect(cx, y - u * .2, e - cx, u * .4, u * .2); x.fill(); x.fillStyle = '#ffd23a'; x.beginPath(); x.roundRect(cx, y - u * .2, Math.max(u * .4, (e - cx) * k), u * .4, u * .2); x.fill(); sprinklerBall(x, mix(cx, e, k), y, u * .62, Q.list.some(l => !l[1]) ? '#a78bff' : HUES[0]);
    const s = P.s, bx = P.cash.x, by = P.tall ? y : P.cash.y, z = s * .30, warn = Q.short > 0 ? Math.sin(Q.short * 40) * s * .05 : 0; x.fillStyle = Q.short > 0 ? '#c43a4a' : '#123a5ae0'; x.beginPath(); x.roundRect(bx - s * .54 + warn, by - z * .72, s * 1.08, z * 1.44, z * .72); x.fill(); x.strokeStyle = '#ffffffd8'; x.lineWidth = u * .1; x.stroke(); shieldCell(x, bx - s * .25 + warn, by, z * .92); x.fillStyle = '#fff'; x.font = `800 ${z * 1.05}px Rubik, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(Q.cash, bx + s * .16 + warn, by + z * .06);
    for (const q of P.cards) { const on = Q.pick === q.k, ok = Q.cash >= JETS[q.k].cost, r = s * .5; x.globalAlpha = ok ? 1 : .62; x.fillStyle = on ? '#fff6c8' : '#f3f8ffe0'; x.beginPath(); x.roundRect(q.x - r, q.y - r, r * 2, r * 2, r * .34); x.fill(); x.strokeStyle = on ? '#ff9d1f' : '#22609a'; x.lineWidth = s * (on ? .065 : .03); x.stroke(); drawJet(x, q.k, q.x, q.y - s * .08, s * .62, this.clock); shieldCell(x, q.x - s * .15, q.y + s * .34, s * .19); x.fillStyle = INK; x.font = `800 ${s * .23}px Rubik, system-ui, sans-serif`; x.fillText(JETS[q.k].cost, q.x + s * .12, q.y + s * .355); x.globalAlpha = 1; }
    // Güçlendirilebilen fıskiyenin üstünde bedeli yazar.
    const at = Q.pad !== null && this.touch ? Q.pad : Q.over; M.spots.forEach((o, i) => { const j = Q.jets[i]; if (!j || j.lv >= TOP - 1) return; const c = this.sprinklerPrice(Q, i); if (Q.cash < c && at !== i) return; const p = this.sprinklerPoint(o.u, o.v, 0), r = clamp(p.s * .24, 9, 22), X = p.x + p.s * .5, Y = p.y + p.s * .28; x.globalAlpha = at === i ? 1 : .88; x.fillStyle = Q.cash >= c ? '#1fa05a' : '#7a8496'; x.beginPath(); x.roundRect(X - r * 1.5, Y - r * .8, r * 3, r * 1.6, r * .8); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .14; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(X - r * .72, Y - r * .5); x.lineTo(X - r * .22, Y + r * .05); x.lineTo(X - r * .54, Y + r * .05); x.lineTo(X - r * .54, Y + r * .5); x.lineTo(X - r * .90, Y + r * .5); x.lineTo(X - r * .90, Y + r * .05); x.lineTo(X - r * 1.22, Y + r * .05); x.fill(); x.font = `800 ${r * 1.15}px Rubik, system-ui, sans-serif`; x.fillText(c, X + r * .55, Y + r * .06); x.globalAlpha = 1; });
    if (typeof at === 'number' && !art) { const o = M.spots[at], p = this.sprinklerPoint(o.u, o.v), K = JETS[Q.jets[at]?.k || Q.pick]; x.strokeStyle = '#ffffffb0'; x.lineWidth = p.s * .06; x.beginPath(); x.arc(p.x, p.y, p.s * K.reach[Q.jets[at]?.lv || 0], 0, TAU); x.stroke(); }
    if (!this.touch && Q.dwell > .04) { const o = typeof Q.over === 'number' && M.spots[Q.over], q = o ? this.sprinklerPoint(o.u, o.v, .25) : P.cards.find(k => 'k' + k.k === Q.over), r = q.s * (o ? .7 : .62); for (const [c, l] of [[INK, .15], ['#fff', .09]]) { x.strokeStyle = c; x.lineWidth = q.s * l; x.beginPath(); x.arc(q.x, q.y, r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, Q.dwell)); x.stroke(); } } x.restore();
  },
  // Sahne açılamazsa düz çizim.
  sprinklerFlat(x, Q, M) {
    const { W, H } = this, line = (w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); M.path.forEach(([u, v], i) => { const p = this.sprinklerPoint(u, v); if (i) x.lineTo(p.x, p.y); else x.moveTo(p.x, p.y); }); x.stroke(); }, U = this.sprinklerPoint(0, 0).s; if (this.touch) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5fd0e8'); g.addColorStop(.3, '#f3dba4'); g.addColorStop(1, '#eac983'); x.fillStyle = g; x.fillRect(0, 0, W, H); } line(U * 1.15, '#a77a45'); line(U * .95, '#cfa468');
    M.spots.forEach((s, i) => { const p = this.sprinklerPoint(s.u, s.v), j = Q.jets[i]; x.fillStyle = '#e9e2d2'; x.beginPath(); x.ellipse(p.x, p.y, U * .52, U * .42, 0, 0, TAU); x.fill(); x.strokeStyle = '#8e8571'; x.lineWidth = U * .06; x.stroke(); if (j) drawJet(x, j.k, p.x, p.y - U * .3, U * (.95 + j.lv * .15), Q.t); });
    for (const b of Q.balls) { const p = spotAt(M, b.s), q = this.sprinklerPoint(p.u, p.v, .7); sprinklerBall(x, q.x, q.y, U * (b.big ? .75 : .34), b.big ? '#a78bff' : HUES[clamp(b.hp, 1, 6) - 1]); } for (const f of Q.shots) { const k = f.t / f.life, q = this.sprinklerPoint(mix(f.u, f.x, k), mix(f.v, f.y, k), .7 + Math.sin(k * Math.PI) * (f.splash ? 1.4 : .2)); x.fillStyle = '#4fc3ff'; x.beginPath(); x.arc(q.x, q.y, U * (f.splash ? .17 : .09), 0, TAU); x.fill(); }
    const h = this.sprinklerPoint(M.home[0] + .9, M.home[1]), I = sprite(Q.joy > 0 ? 'robot-sevinc' : 'robot-merhaba'); x.fillStyle = '#d9a95c'; x.fillRect(h.x - U * .9, h.y - U * .9, U * 1.8, U * 1.2); if (I) x.drawImage(I, h.x - U * .7, h.y - U * 1.9, U * 1.4, U * 1.4);
  },
});

// ---- küçük çizimler: kart, simge ve düz çizim
export function sprinklerBall(x, X, Y, r, c) { x.strokeStyle = '#ffffffb0'; x.lineWidth = r * .1; x.beginPath(); x.moveTo(X, Y + r); x.quadraticCurveTo(X + r * .3, Y + r * 1.4, X, Y + r * 1.8); x.stroke(); x.fillStyle = c; x.beginPath(); x.ellipse(X, Y, r * .86, r, 0, 0, TAU); x.moveTo(X - r * .16, Y + r * 1.14); x.lineTo(X, Y + r * .9); x.lineTo(X + r * .16, Y + r * 1.14); x.fill(); x.fillStyle = '#ffffff90'; x.beginPath(); x.ellipse(X - r * .32, Y - r * .38, r * .16, r * .27, .5, 0, TAU); x.fill(); }
export function drawJet(x, k, X, Y, s, t = 0) {
  x.save(); x.translate(X, Y); x.lineCap = x.lineJoin = 'round'; const box = (a, b, w, h, c, r = .06) => { x.fillStyle = c; x.beginPath(); x.roundRect(a * s, b * s, w * s, h * s, r * s); x.fill(); }, dot = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a * s, b * s, r * s, 0, TAU); x.fill(); }, w = Math.sin(t * 6) * .02; box(-.30, .30, .60, .16, '#b9c4d3');
  if (k === 'fiskiye') { box(-.10, -.02, .20, .34, '#2f8dff'); box(-.17, -.12, .34, .14, '#ffc21f'); for (const [a, b] of [[-.30, -.22], [-.16, -.36], [0, -.42], [.16, -.36], [.30, -.22]]) dot(a, b + w * a * 6, .065, '#3cb8ff'); } else if (k === 'halka') { box(-.09, .02, .18, .30, '#ff6fb8'); dot(0, -.04, .15, '#ff9fd0'); x.strokeStyle = '#3cb8ff'; x.lineWidth = s * .07; for (const r of [.30, .44]) { x.beginPath(); x.ellipse(0, -.04 * s, r * s, r * s * .42, 0, 0, TAU); x.stroke(); } dot(0, -.08, .10, '#ff6fb8'); } else if (k === 'kar') { box(-.20, .02, .40, .30, '#6ed8e8'); x.strokeStyle = '#4a9fe8'; x.lineWidth = s * .055; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + t * .4, c = Math.cos(a) * .27 * s, d = Math.sin(a) * .27 * s; x.beginPath(); x.moveTo(-c, -d - .18 * s); x.lineTo(c, d - .18 * s); x.stroke(); } dot(0, -.18, .07, '#ffffff'); } else { x.save(); x.rotate(-.62); box(-.18, -.14, .56, .26, '#35b86a', .1); box(.30, -.17, .12, .32, '#ffc21f', .04); x.restore(); dot(-.08, .20, .19, '#7a4a26'); dot(-.08, .20, .08, '#ffc21f'); dot(.42, -.32, .09, '#3cb8ff'); } x.restore();
}
