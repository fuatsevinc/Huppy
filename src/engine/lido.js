// Deniz Simitleri: üç direk, boy boy simit. Her seferinde yalnızca en üstteki simit taşınır, büyük simit küçüğün üstüne konmaz.
// Hepsi bayraklı direkte dizilince bölüm biter. Süre ve can yoktur; geri almak bedavadır, ampul sıradaki taşımayı gösterir.
// posts: her direkteki simitler, alttan üste; sayı büyüdükçe simit büyür. Üç boyutlu iskele lido3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './pour.js';   // düğme resimleri
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { pixel } from './shield.js';
import { T, fill } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .6, PRESS = .9, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const BASE = 20, BEST = 30, HELP = 2, DYES = ['#ff3d6e', '#ff9d1c', '#ffd726', '#22c56a', '#2b86ff'];
// sets: bölümün simit sayısı ve başlangıcı; 'kule' hepsi bir direkte, 'karma' dağınık. own: ipucunun kendiliğinden geldiği süre.
export const DECKS = { kolay: { sets: [[2, 'kule'], [3, 'karma'], [3, 'kule']], own: 12 }, orta: { sets: [[3, 'kule'], [4, 'karma'], [4, 'kule']] }, zor: { sets: [[4, 'karma'], [5, 'karma'], [5, 'kule']] } };
const MOST = 3 * (BASE + BEST);
GAMES.push({ id: 'lido', icon: 'simit-kule', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba'], front: true, load: root => import('./lido3d.js').then(m => m.open(root)), modes: Object.keys(DECKS).map(id => ({ id, stars: [.45, .7, .9].map(k => Math.round(MOST * k / 5) * 5) })) });
SPRITES.push('simit-kule');

// ---- kurallar
export const can = (l, a, b) => a !== b && !!l[a]?.length && !!l[b] && (!l[b].length || l[b].at(-1) > l[a].at(-1));
export function move(l, a, b) { if (!can(l, a, b)) return null; const n = l.map(p => [...p]); n[b].push(n[a].pop()); return n; }
export const stacked = (l, goal) => l.every((p, i) => i === goal || !p.length);
// En kısa yol: en büyüğü yerine götürmek için küçüklerin hepsi üçüncü direkte beklemelidir.
export function solve(l, goal) {
  const at = []; l.forEach((p, i) => p.forEach(v => { at[v] = i; })); const out = [], go = (v, to) => { if (v < 0) return; if (at[v] === to) { go(v - 1, to); return; } go(v - 1, 3 - at[v] - to); out.push([at[v], to]); at[v] = to; go(v - 1, to); }; go(at.length - 1, goal); return out;
}
// Dağınık başlangıç ne çok kısa ne de baştan bitmiş olur.
export function deal(n, kind, rnd, last = -1) {
  const goal = last < 0 ? 2 : (last + 1 + (rnd() * 2 | 0)) % 3; for (;;) { const l = [[], [], []], from = (goal + 1 + (rnd() * 2 | 0)) % 3; for (let v = n - 1; v >= 0; v--) l[kind === 'kule' ? last < 0 ? 0 : from : rnd() * 3 | 0].push(v); const k = solve(l, goal).length; if (kind === 'kule' || k >= 2 ** (n - 1) && l.filter(p => p.length).length > 1) return { posts: l, goal }; }
}
export const worth = (moves, best, helps = 0) => BASE + Math.max(0, Math.round(BEST * clamp(1 - (moves - best) / (best * 2 + 6), 0, 1)) - helps * HELP);

// ---- ölçüler: birim s. Direkler GAP aralıklı; az simit olunca simitler kalınlaşır.
export const GAP = 2.7, HANG = .62, tube = n => [0, 0, .33, .31, .27, .235][n], major = (v, n) => { const t = tube(n), lo = .20 + t, hi = 1.27 - t; return lo + (hi - lo) * (n < 2 ? 1 : v / (n - 1)) * (n < 3 ? .8 : 1); }, rise = n => tube(n) * 1.86, tall = n => n * rise(n) + .62;
// Düz çizimde yandan biraz üstten görünen simit: ön yarısı direğin önünden geçer.
export function drawRing(x, X, Y, s, v, n, { back = true, front = true, glow = null } = {}) {
  const t = tube(n) * s, R = major(v, n) * s, k = .34; x.save(); x.lineCap = 'butt'; for (const [on, a, b] of [[back, Math.PI, TAU], [front, 0, Math.PI]]) { if (!on) continue; const arc = (w, c, d = 0, a0 = a, b0 = b) => { x.beginPath(); x.ellipse(X, Y + d, R, R * k, 0, a0, b0); x.strokeStyle = c; x.lineWidth = w; x.stroke(); }; arc(t * 2 + s * .07, glow || INK, 0, a, a === Math.PI ? a + TAU : b); arc(t * 2, DYES[v], 0, a - .05, b + .05); for (let i = 0; i < 3; i++) { const m = a + (i + .5) / 3 * Math.PI; arc(t * 2, '#fff', 0, m - .17, m + .17); } arc(t * .42, '#ffffff90', -t * .5, a + .1, b - .1); } x.restore();
}

Object.assign(Game.prototype, {
  lidoPlace() {
    const { U, W, H } = this, Q = this.lido_, n = Q?.n || 3, cam = !this.touch, px = pixel(W, H), high = H > W, need = tall(n) + HANG + tube(n) * 2; let s, x, base, keys, text, dots, count, bot, r;
    if (high) {
      s = Math.min(W * .97 / (GAP * 3), H * .30 / need); r = Math.max(U * .062, 23 * px); x = W / 2; const top = Math.max(H * .285, 240 * px), low = H - Math.max(H * (cam ? .11 : .05), (cam ? 100 : 40) * px), room = low - top - need * s - s * .9 - r * 2.6; base = top + need * s + Math.max(0, room) * .22; const ky = base + s * 1.0 + r * 1.3 + Math.max(0, room) * .12;
      keys = ['geri', 'ipucu'].map((k, i) => ({ k, x: W * .5 + (i - .5) * r * 2.7, y: ky, r })); count = { x: W * .83, y: ky, z: U * .038, w: W * .28, lines: 2 }; dots = { x: W * .16, y: ky, r: r * .24 }; text = { x: W / 2, y: Math.max(H * .185, 150 * px), z: U * .050, w: W * .92, lines: cam ? 1 : 2 }; const free = low - ky - r * 1.4; bot = !cam && free > 120 * px ? { x: W * .40, y: ky + r * 1.4 + free, k: Math.min(free * .80, W * .42) } : null;
    } else {
      const side = Math.max(W * .23, 178 * px), cx = side / 2; r = Math.max(H * .058, 22 * px); base = Math.min(H * (cam ? .80 : .82), cam ? H : H - 78 * px); s = Math.min((W - side - (cam ? 0 : 26 * px)) * .985 / (GAP * 3), (base - 118 * px) / need); x = side + (W - side - (cam ? 0 : 26 * px)) / 2;
      keys = ['geri', 'ipucu'].map((k, i) => ({ k, x: cx + (i - .5) * r * 2.5, y: H * .38, r })); dots = { x: cx, y: H * .265, r: H * .013 }; count = { x: cx, y: H * .50, z: H * .034, w: cx * 1.8, lines: 2 }; text = { x: cx, y: H * .635, z: H * .038, w: cx * 1.84, lines: 4 }; bot = cam || H / px < 500 ? null : { x: cx, y: H * .985, k: H * .215 };
    }
    return { cam, high, s, n, x, base, need, h: tall(n), xs: [-1, 0, 1].map(i => x + i * GAP * s), keys, text, dots, count, bot };
  },
  // Dokunulan yer: direk numarası, düğmenin adı ya da null.
  lidoAt(p, P = this.lidoPlace()) { const k = P.keys.find(k => D(k, p) < k.r * 1.3); if (k) return k.k; if (p.y > P.base + P.s * .75 || p.y < P.base - (P.need + .4) * P.s) return null; const i = Math.round((p.x - P.x) / (GAP * P.s)) + 1; return i >= 0 && i < 3 && Math.abs(p.x - P.xs[i]) < GAP * P.s * .49 ? i : null; },
  lidoSpots() { const Q = this.lido_; if (Q?.phase !== 'oyna') return []; const P = this.lidoPlace(); return [...P.xs.map((x, at) => ({ x, y: P.base - P.h * P.s * .5, at })), ...P.keys]; },
  lidoDeal(rnd = this.lido_?.rnd || Math.random) {
    const old = this.lido_, L = DECKS[this.mode?.id] || DECKS.kolay, stage = (old?.stage ?? -1) + 1, [n, kind] = L.sets[stage], { posts, goal } = deal(n, kind, rnd, old?.goal ?? -1); this.lido_ = { rnd, L, stage, n, posts, goal, best: solve(posts, goal).length, moves: 0, helps: 0, past: [], pick: -1, phase: 'oyna', t: 0, no: 9, word: 0, idle: 0, hint: null, over: null, dwell: 0, just: null, shut: false, press: null, finger: null, joy: 0, bad: 0, shake: -1, bob: Array.from({ length: n }, (_, v) => ({ x: null, y: 0, up: false, sq: 0, wait: (n - v) * .09 })) };
  },
  // Simitler ekranda: tutulan direğin üstünde parmağı izler, bırakılan önce yana gider, sonra direğe geçer.
  lidoMove(Q, P, dt) {
    const { s, n } = P, roof = P.base - (P.h + HANG * .55 + tube(n)) * s; Q.posts.forEach((l, i) => l.forEach((v, k) => {
      const b = Q.bob[v], held = Q.pick === i && k === l.length - 1, home = { x: P.xs[i], y: P.base - (k * rise(n) + tube(n)) * s }; if (b.x === null || b.s !== s) { const drop = b.x === null && Q.moves === 0; b.x = home.x; b.y = drop ? home.y - P.need * s * .9 : home.y; b.s = s; b.drop = drop; b.v = 0; } if (b.drop && b.wait > 0) { b.wait -= dt; return; } const K = 1 - Math.exp(-dt * 17); b.sq = Math.max(0, b.sq - dt * 4);
      if (held) { const f = Q.finger; b.up = true; b.v = 0; b.y += (Math.min(roof, f ? f.y : roof) - b.y) * K; if (b.y < roof + s * .25) b.x += ((f ? clamp(f.x, P.xs[0] - s, P.xs[2] + s) : home.x) - b.x) * K; return; }
      // Direğin üstünde değilse önce yükselip ortalanır.
      if (Math.abs(b.x - home.x) > s * .05) { b.up = true; b.v = 0; b.y += (roof - b.y) * K; if (b.y < roof + s * .25) b.x += (home.x - b.x) * K; return; } b.x = home.x; if (b.y < home.y) { b.v = (b.v || 0) + s * 34 * dt; b.y = Math.min(home.y, b.y + b.v * dt); if (b.y === home.y) { b.v = 0; b.sq = 1; if (b.up || b.drop) this.say('pop', 1.25 - v * .11); b.up = b.drop = false; } } else b.y = home.y;
    }));
  },
  lido(dt, hands) {
    this.stars = this.mode?.stars; if (!this.lido_) this.lidoDeal(); const Q = this.lido_, P = this.lidoPlace(); Q.t += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); Q.bad = Math.max(0, Q.bad - dt); this.lidoMove(Q, P, dt);
    if (Q.phase === 'son') { if (Q.t > .7 && !Q.cheer) { Q.cheer = true; this.confetti(); this.say('cheer', .6); } if (Q.t > 3 && !this.over && !(this.ending > 0)) { if (Q.last) this.finish(); else this.lidoDeal(); } return; }
    if (this.ending > 0 || this.over) return; Q.idle += dt; if (Q.L.own && Q.idle > Q.L.own && !Q.hint) this.lidoHint(true); this.lidoKeys(Q); if (Q.phase !== 'oyna') return;
    const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.lidoAt(tip, P) : null;
    // Kamerasız: dokununca alır; başka direkte bırakmak ya da ikinci dokunuş koyar.
    if (this.touch) {
      if (tip) { if (!Q.press) { Q.press = { at, x: tip.x, y: tip.y, had: Q.pick }; if (typeof at === 'number' && Q.pick < 0) this.lidoTap(at); } Q.press.now = at; if (D(tip, Q.press) > P.s * .45) Q.press.drag = true; Q.finger = Q.press.drag && Q.pick >= 0 ? { x: tip.x, y: tip.y } : null; Q.over = at; }
      else if (Q.press) { const { at: a, now, had, drag } = Q.press; Q.press = null; Q.over = Q.finger = null; if (typeof a === 'string') { if (now === a) this.lidoPress(a); } else if (typeof now === 'number' && Q.pick >= 0 && (had >= 0 || now !== a)) this.lidoTap(now); else if (drag && had < 0 && now === null) Q.pick = -1; } return;
    }
    // Kamera: direkte beklemek alır ve koyar. Çimdik hemen alır, parmaklar açılınca bırakır.
    Q.finger = tip && Q.pick >= 0 ? { x: tip.x, y: tip.y } : null; if (at !== Q.over) { Q.over = at; Q.dwell = 0; if (Q.just !== at) Q.just = null; } const near = h ? D(h.l[4], h.l[8]) / h.hs : 9, was = Q.shut; Q.shut = near < (was ? .50 : .30);
    if (typeof at === 'number') { if (Q.shut && !was && Q.pick < 0) { this.lidoTap(at); Q.pinched = Q.pick >= 0; Q.just = at; Q.dwell = 0; return; } if (!Q.shut && was && Q.pinched && Q.pick >= 0) { Q.pinched = false; if (at !== Q.pick) { this.lidoTap(at); Q.just = at; Q.dwell = 0; } return; } } if (at === null || Q.just === at || Q.pinched && Q.shut) return;
    Q.idle = 0; Q.dwell += dt / (typeof at === 'number' ? HOLD : PRESS); if (Q.dwell >= 1) { Q.dwell = 0; Q.just = at; if (typeof at === 'number') this.lidoTap(at); else this.lidoPress(at); }
  },
  lidoSay(i) { const Q = this.lido_; Q.word = i; Q.no = 0; },
  lidoTap(i) {
    const Q = this.lido_; if (Q?.phase !== 'oyna') return; Q.idle = 0; if (Q.pick < 0) { if (!Q.posts[i].length) { this.say('miss', .4); this.lidoSay(8); return; } Q.pick = i; Q.no = 9; this.say('pop', 1.5); return; }
    if (i === Q.pick) { Q.pick = -1; this.say('tick', .8); return; } const next = move(Q.posts, Q.pick, i); if (!next) { Q.bad = .5; Q.shake = i; Q.pick = -1; this.say('bonk', .4); this.lidoSay(3); return; }
    Q.past.push(Q.posts); Q.posts = next; Q.pick = -1; Q.moves++; Q.hint = null; Q.no = 9; this.say('whoosh', 1.2); const goal = next[Q.goal]; if (i === Q.goal && goal.every((v, k) => v === Q.n - 1 - k)) Q.joy = .8; if (stacked(next, Q.goal)) this.lidoWin();
  },
  lidoPress(k) { const Q = this.lido_; Q.idle = 0; Q.pick = -1; if (k === 'ipucu') { this.lidoHint(); return; } const last = Q.past.pop(); if (!last) { this.say('miss', .4); return; } Q.posts = last; Q.moves--; Q.hint = null; this.say('tick', 1.2); },
  lidoHint(gift) { const Q = this.lido_, m = solve(Q.posts, Q.goal)[0]; if (!m) return; if (!gift && !Q.hint) Q.helps++; Q.pick = -1; Q.hint = m; this.say('star', .9); },
  lidoWin() { const Q = this.lido_, P = this.lidoPlace(), add = worth(Q.moves, Q.best, Q.helps); Q.phase = 'son'; Q.t = 0; Q.hint = Q.over = Q.finger = Q.press = null; Q.joy = 9; Q.last = Q.stage >= Q.L.sets.length - 1; this.bestSeries = Math.max(this.bestSeries, ++this.series); this.gain(add, P.xs[Q.goal], P.base - P.h * P.s); this.say('level'); },
  // Klavye: 1, 2, 3 direği seçer. Geri tuşu hamleyi siler, ? ipucu verir.
  lidoKeys(Q) { const l = this.lidoPad; if (!l?.length) return; this.lidoPad = null; for (const a of l) { if (Q.phase !== 'oyna') return; if (typeof a === 'number') this.lidoTap(a); else this.lidoPress(a); } },
  lidoWord() { const Q = this.lido_, w = T.lidoWords; if (Q.phase === 'son') return w[Q.last ? 5 : 4]; if (Q.hint) return w[6]; if (Q.no < 2.2) return w[Q.word]; if (Q.pick >= 0) return w[2]; if (!Q.moves && Q.t < 3.4) return w[9]; return w[this.touch ? 1 : 0]; },

  // ---- çizim
  lidoDraw(x) {
    const Q = this.lido_; if (!Q || this.over) return; const { W, H } = this, P = this.lidoPlace(), S = this.view?.scene?.lido ? this.view.scene : null, t = this.clock, { s } = P; x.save(); x.lineCap = x.lineJoin = 'round';
    if (S) { const now = performance.now(), art = S.render({ Q, P, W, H, t, dt: Math.min(.1, (now - (this.lidoLast || now)) / 1000) }); this.lidoLast = now; x.globalAlpha = P.cam ? .92 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.lidoFlat(x, Q, P, t);
    // İpucu: bir direkten öbürüne yay çizen ok.
    if (Q.hint) { const [a, b] = Q.hint, y = P.base - (P.h + .28) * s, X0 = P.xs[a], X1 = P.xs[b], d = Math.sign(X1 - X0), u = (t * .9) % 1; for (const [c, w] of [[INK, .24], ['#ffe14d', .13]]) { x.strokeStyle = c; x.lineWidth = s * w; x.beginPath(); x.moveTo(X0, y); x.quadraticCurveTo((X0 + X1) / 2, y - s * .75, X1, y); x.moveTo(X1 - d * s * .34, y - s * .30); x.lineTo(X1, y); x.lineTo(X1 - d * s * .04, y - s * .42); x.stroke(); } x.fillStyle = '#fff'; x.beginPath(); x.arc(X0 + (X1 - X0) * u, y - s * .75 * 2 * u * (1 - u), s * .10, 0, TAU); x.fill(); }
    if (P.cam && Q.over !== null && Q.dwell > .04) { const n = typeof Q.over === 'number', a = n ? { x: P.xs[Q.over], y: P.base - P.h * s * .5 } : P.keys.find(k => k.k === Q.over); this.hogsArc(x, a, n ? s * .55 : a.r * 1.25, Q.dwell, n ? s : a.r * 2); }
    const E = P.dots, N = Q.L.sets.length; for (let i = 0; i < N; i++) { x.beginPath(); x.arc(E.x + (i - (N - 1) / 2) * E.r * 3.6, E.y, E.r * (i === Q.stage ? 1.35 : 1), 0, TAU); x.fillStyle = i < Q.stage || Q.phase === 'son' && i === Q.stage ? '#5dff8a' : i === Q.stage ? '#ffd23a' : '#ffffff80'; x.fill(); x.strokeStyle = INK; x.lineWidth = E.r * .45; x.stroke(); }
    for (const k of P.keys) { const live = Q.phase === 'oyna' && (k.k === 'ipucu' || Q.past.length), r = k.r; x.globalAlpha = live ? 1 : .55; x.beginPath(); x.arc(k.x, k.y, r, 0, TAU); x.fillStyle = Q.over === k.k ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .1; x.stroke(); this.pourIcon(x, k.k, k.x, k.y, r * .52); x.globalAlpha = 1; }
    boardText(x, fill(T.lidoWords[7], { n: Q.moves, m: Q.best }), P.count, '#fff'); boardText(x, this.lidoWord(), P.text, Q.phase === 'son' || Q.hint ? '#ffe14d' : Q.no < 2.2 ? '#ffd0d6' : '#fff'); x.restore();
  },
  // Sahne açılamazsa düz çizim.
  lidoFlat(x, Q, P, t) {
    const { s, n } = P, { W, H } = this; if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0c86c9'); g.addColorStop(.75, '#4fe0dc'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#d79b5a'; x.fillRect(0, P.base - s * .7, W, H); } else { x.fillStyle = '#b87a40'; x.beginPath(); x.roundRect(P.xs[0] - s * 1.3, P.base - s * .1, s * (GAP * 2 + 2.6), s * .5, s * .15); x.fill(); }
    P.xs.forEach((X, i) => { const go = i === Q.goal; x.strokeStyle = go ? '#ffd23a' : '#ffffff70'; x.lineWidth = s * .10; x.beginPath(); x.ellipse(X, P.base, s * 1.2, s * .40, 0, 0, TAU); x.stroke(); x.strokeStyle = INK; x.lineWidth = s * .28; x.beginPath(); x.moveTo(X, P.base); x.lineTo(X, P.base - P.h * s); x.stroke(); x.strokeStyle = go ? '#ffd23a' : '#fff6e2'; x.lineWidth = s * .19; x.stroke(); if (go) { x.fillStyle = '#ffc21a'; x.beginPath(); x.moveTo(X, P.base - (P.h + .55) * s); x.lineTo(X + s * .62, P.base - (P.h + .30 + .04 * Math.sin(t * 5)) * s); x.lineTo(X, P.base - P.h * s); x.fill(); } });
    Q.posts.forEach((l, i) => l.forEach((v, k) => { const b = Q.bob[v], top = k === l.length - 1; if (b.x === null) return; const dx = Q.bad > 0 && Q.shake === i ? Math.sin(Q.bad * 60) * s * .05 : 0, o = { glow: Q.hint?.[0] === i && top ? '#ffe14d' : null }; drawRing(x, b.x + dx, b.y, s, v, n, { ...o, front: false }); if (b.y > P.base - P.h * s) { x.strokeStyle = i === Q.goal ? '#ffd23a' : '#fff6e2'; x.lineWidth = s * .19; x.beginPath(); x.moveTo(P.xs[i], b.y + s * .1); x.lineTo(P.xs[i], Math.max(b.y - s * .4, P.base - P.h * s)); x.stroke(); } drawRing(x, b.x + dx, b.y, s, v, n, { ...o, back: false }); }));
    if (P.bot) { const i = sprite(Q.joy > 0 ? 'robot-sevinc' : Q.hint ? 'robot-dusun' : 'robot-merhaba'); if (i?.width) x.drawImage(i, P.bot.x - P.bot.k / 2, P.bot.y - P.bot.k, P.bot.k, P.bot.k); }
  },
});
