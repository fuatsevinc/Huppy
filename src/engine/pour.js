// Renkleri ayır: tüplerdeki sıvılar en üstteki rengiyle dökülür; her tüpte tek renk kalınca bölüm biter.
// Kolay: üç katlı tüpler, az renk. Klasik: dört katlı, beş bölüm. Gizli: alttaki renkler üstü açılınca görünür. Süre ve can yoktur.
// Kurallar `tubes` listesindeki renk sıralarıyla çalışır (dip önce). Akan sıvı yalnızca görüntüdür: L katları, tilt ve yer. Üç boyutlu sahne pour3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES } from './games.js';
import { boardText } from './checkers.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), HOLD = .6, AGAIN = 1.3;
export const INKS = ['#f4304c', '#2468ff', '#ffd11a', '#1fc24a', '#9a3df2', '#ff7f11', '#ff84c8', '#22d3e6'];
// cap: tüpün katı, sets: her bölümün renk sayısı, free: boş tüp, veil: alttaki renkler gizli.
export const VATS = { kolay: { cap: 3, sets: [2, 3, 3, 4], free: 2 }, klasik: { cap: 4, sets: [3, 4, 5, 6, 7], free: 2 }, gizli: { cap: 4, sets: [4, 5, 6, 7], free: 2, veil: true } };
export const FULL = 10, STAGE = 30, most = id => VATS[id].sets.reduce((s, n) => s + n * FULL + STAGE, 0);
GAMES.push({ id: 'pour', icon: 'renkli-tup', art: ['robot-dusun', 'robot-sevinc', 'robot-merhaba'], front: true, load: root => import('./pour3d.js').then(m => m.open(root)), modes: Object.keys(VATS).map(id => ({ id, ...(id === 'gizli' ? { how: 'pourVeil' } : {}), stars: [.5, .75, .95].map(k => Math.round(most(id) * k / 10) * 10) })) });
SPRITES.push('renkli-tup');

// ---- kurallar
export const done = (t, cap) => t.length === cap && t.every(c => c === t[0]);
export const sorted = (l, cap) => l.every(t => !t.length || done(t, cap));
export const run = t => { let n = 0; for (let i = t.length - 1; i >= 0 && t[i] === t.at(-1); i--) n++; return n; };
// a tüpünden b tüpüne kaç kat akar; 0 ise dökülemez.
export const flow = (l, a, b, cap) => { const A = l[a], B = l[b]; return a === b || !A?.length || !B || B.length >= cap || done(A, cap) || B.length && B.at(-1) !== A.at(-1) ? 0 : Math.min(run(A), cap - B.length); };
export function pourInto(l, a, b, cap) { const n = flow(l, a, b, cap), out = l.map(t => [...t]); for (let i = 0; i < n; i++) out[b].push(out[a].pop()); return out; }
// İşe yarayan hamleler: tek renkli tüp boş tüpe taşınmaz, boş tüplerden yalnızca biri denenir.
export function moves(l, cap) {
  const out = [], blank = l.findIndex(t => !t.length); for (let a = 0; a < l.length; a++) for (let b = 0; b < l.length; b++) { const n = flow(l, a, b, cap); if (!n) continue; if (!l[b].length && (b !== blank || run(l[a]) === l[a].length)) continue; out.push([a, b, (l[b].length ? 4 : 0) + (n === run(l[a]) ? 2 : 0) + (n === l[a].length ? 3 : 0) + l[b].length * .1]); } return out.sort((p, q) => q[2] - p[2]);
}
// Çözüm: hamle listesi; null: buradan bitmez; undefined: süre yetmedi.
export function solve(l, cap, most = 6000) {
  const seen = new Set(), path = []; let left = most, cut = false; const key = l => l.map(t => t.join('')).sort().join('|');
  const go = l => { if (sorted(l, cap)) return true; const k = key(l); if (seen.has(k)) return false; if (left-- <= 0) { cut = true; return false; } seen.add(k); for (const [a, b] of moves(l, cap)) { path.push([a, b]); if (go(pourInto(l, a, b, cap))) return true; path.pop(); if (cut) return false; } return false; };
  return go(l) ? path : cut ? undefined : null;
}
// Karışık başlangıç: hiçbir tüp bitmiş değildir ve çözümü bulunmuştur.
export function mix(n, cap, free) {
  for (;;) { const all = [...Array(n * cap).keys()].map(i => i % n); for (let i = all.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [all[i], all[j]] = [all[j], all[i]]; } const l = [...Array(n).keys()].map(i => all.slice(i * cap, i * cap + cap)); if (l.some(t => done(t, cap)) || l.filter(t => t.some((c, i) => i && c === t[i - 1])).length > n / 2 + 1) continue; for (let i = 0; i < free; i++) l.push([]); if (solve(l, cap, 3000)) return l; }
}

// ---- ölçüler. Birim tüp aralığıdır: R yarıçap, LH bir katın boyu, tall tüpün boyu.
export const R = .37, layer = cap => cap === 3 ? .80 : .62, tall = cap => cap * layer(cap) + .46, FLOOR = .05;
// Her renge bir işaret: renkleri ayırt etmekte zorlanan da oynayabilsin.
export function mark(x, k, X, Y, r) {
  x.beginPath(); const poly = (n, a0, q = 1) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, d = r * (i % 2 ? q : 1); x.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); } x.closePath(); };
  if (k === 0) { x.moveTo(X, Y + r * .9); x.bezierCurveTo(X - r * 1.7, Y - r * .2, X - r * .8, Y - r * 1.3, X, Y - r * .35); x.bezierCurveTo(X + r * .8, Y - r * 1.3, X + r * 1.7, Y - r * .2, X, Y + r * .9); } else if (k === 1) { x.moveTo(X, Y - r); x.bezierCurveTo(X + r * 1.2, Y + r * .3, X + r * .7, Y + r, X, Y + r); x.bezierCurveTo(X - r * .7, Y + r, X - r * 1.2, Y + r * .3, X, Y - r); } else if (k === 2) poly(10, -TAU / 4, .45); else if (k === 3) poly(3, -TAU / 4); else if (k === 4) poly(4, 0); else if (k === 5) x.arc(X, Y, r * .8, 0, TAU); else if (k === 6) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - TAU / 4; x.moveTo(X + Math.cos(a) * r * .55 + r * .42, Y + Math.sin(a) * r * .55); x.arc(X + Math.cos(a) * r * .55, Y + Math.sin(a) * r * .55, r * .42, 0, TAU); } } else x.roundRect(X - r * .75, Y - r * .75, r * 1.5, r * 1.5, r * .2);
}

// Tek tüp: ana sayfa kartında ve kapakta. Y tüpün dibi, v her katın doluluğu.
export function drawVial(x, list, X, Y, s, cap = 4, { tilt = 0, cork = false, glow = false } = {}) {
  const h = tall(cap) * s, r = R * s, LH = layer(cap) * s, c = Math.cos(tilt), k = Math.sin(tilt); x.save(); x.translate(X, Y); x.rotate(tilt); const path = () => { x.beginPath(); x.roundRect(-r, -h, r * 2, h, [s * .06, s * .06, r, r]); }; path(); x.fillStyle = glow ? '#fff6a8b0' : '#ffffff40'; x.fill(); x.save(); path(); x.clip();
  // Sıvı eğik tüpte de yatay durur.
  let y = FLOOR * s; const all = list.map(([a, v]) => [a, y += v * LH]).reverse(); for (const [a, top] of all) { x.save(); x.translate(0, -top); x.rotate(-tilt); x.fillStyle = INKS[a]; x.fillRect(-h * 2, 0, h * 4, h * 4); x.restore(); } x.restore();
  x.fillStyle = '#ffffff80'; x.beginPath(); x.roundRect(-r * .68, -h * .92, r * .22, h * .72, r * .1); x.fill(); path(); x.strokeStyle = INK; x.lineWidth = s * .11; x.stroke(); x.strokeStyle = '#ffffffe0'; x.lineWidth = s * .05; x.stroke(); if (cork) { x.fillStyle = '#d9a15c'; x.strokeStyle = INK; x.beginPath(); x.roundRect(-r * .8, -h - s * .20, r * 1.6, s * .30, s * .06); x.fill(); x.stroke(); } x.restore(); return { x: X + (k > 0 ? r : -r) * c + h * k, y: Y + (k > 0 ? r : -r) * k - h * c };
}

Object.assign(Game.prototype, {
  pourVat() { return VATS[this.mode?.id] || VATS.klasik; },
  pourDeal() {
    const o = this.pour_, V = this.pourVat(), stage = (o?.stage ?? -1) + 1, l = mix(V.sets[stage], V.cap, V.free);
    this.pour_ = { stage, cap: V.cap, tubes: l.map((c, i) => this.pourTube(c, V.veil, i)), pick: -1, over: -1, hold: 0, past: [], runs: [], phase: 'oyna', t: 0, no: 9, word: 0, joy: 0, idle: 0, helps: 0, extra: false, hint: null, stuck: false, wait: null, moves: 0, press: null };
  },
  pourTube(c, veil, i) { return { c: [...c], dark: c.map((_, k) => !!veil && k < c.length - 1), L: [], up: 0, x: 0, y: 0, tilt: 0, wave: 0, cork: 0, age: -i * .05, fresh: true }; },
  // Görünen katlar kurallardaki sıradan kurulur.
  pourSettle(t) { t.L = []; t.c.forEach((c, i) => { const k = t.dark[i] ? -1 : c, o = t.L.at(-1); if (o && o.c === k && k >= 0) o.v++; else t.L.push({ c: k, v: 1 }); }); },
  pourList() { return this.pour_.tubes.map(t => t.c); },
  pourBusy(i) { return this.pour_.runs.some(m => m.a === i || m.b === i); },

  pourPlace() {
    const { U, W, H } = this, Q = this.pour_, n = Q.tubes.length, h = tall(Q.cap), cam = !this.touch, wide = W > H, slim = H > W * 1.4;
    const B = wide ? { x: W * .46, w: W * .50, top: H * .12, end: H * (cam ? .87 : .95) } : { x: W / 2, w: W * .95, top: U * (slim ? .70 : .44), end: H - U * (cam ? slim ? .30 : .25 : slim ? .27 : .16) };
    let best = null; for (let rows = 1; rows <= 3; rows++) { const per = Math.ceil(n / rows), s = Math.min(B.w / (per + .5), (B.end - B.top) / (rows * (h + 1.05) + .1), U * .24); if (!best || s > best.s * 1.04) best = { rows, per, s }; }
    const { rows, per, s } = best, pitch = h + 1.05, free = (B.end - B.top) - (rows * pitch + .1) * s, base = B.top + free * .55 + pitch * s; let i = 0; const at = []; for (let r = 0; r < rows; r++) { const k = Math.min(per, Math.ceil((n - i) / (rows - r))); for (let j = 0; j < k; j++, i++) at.push({ x: B.x + (j - (k - 1) / 2) * s * Math.min(1.35, (B.w / s - .5) / k), y: base + r * pitch * s, row: r }); }
    const bx = wide ? W * .868 : W / 2, by = wide ? H * .47 : U * (slim ? .485 : .275), br = wide ? Math.min(H * .062, W * .034) : U * .066, gap = br * (wide ? 2.6 : 2.9), keys = ['geri', 'ipucu', 'tup'].map((k, j) => ({ k, x: bx + (j - 1) * gap, y: by, r: br }));
    return { s, h, rows, pitch, at, wide, slim, x: B.x, w: B.w, base, end: B.end, keys, steps: { x: bx, y: wide ? H * .355 : by - br * 1.75, r: wide ? H * .013 : U * .013 }, text: wide ? { x: bx, y: H * .665, z: H * .046, w: W * .25, lines: 4 } : { x: W / 2, y: by + br * 1.75, z: U * .047, w: W * .94, lines: 1 }, bot: wide ? { x: W * .105, y: H * .95, k: H * .36 } : slim && !cam ? { x: W * .17, y: H - U * .05, k: U * .21 } : null };
  },
  // Dokunulan yer: tüp numarası ya da 'k' + düğme.
  pourAt(p, P = this.pourPlace()) {
    for (const k of P.keys) if (Math.hypot(p.x - k.x, p.y - k.y) < k.r * 1.3) return 'k' + k.k; let best = -1, d = 1e9; P.at.forEach((a, i) => { const dx = Math.abs(p.x - a.x), y = (a.y - p.y) / P.s; if (dx < P.s * .62 && y > -.35 && y < P.h + .75 && dx < d) { d = dx; best = i; } }); return best;
  },
  pourSpots() { const Q = this.pour_; if (!Q || Q.phase !== 'oyna') return []; const P = this.pourPlace(); return [...P.at.map((a, i) => ({ x: a.x, y: a.y - P.h * P.s * .45, r: P.s * .5, i })), ...P.keys]; },

  pour(dt, hands) {
    this.stars = this.mode?.stars; if (!this.pour_) this.pourDeal(); const Q = this.pour_, P = this.pourPlace(); Q.t += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); this.pourFlow(Q, P, dt);
    if (Q.phase === 'son') { if (Q.t > .5 && !Q.cheer) { Q.cheer = true; this.confetti(); } if (Q.t > (Q.last ? 3 : 2.3) && !this.over && !(this.ending > 0)) { if (Q.last) this.finish(); else this.pourDeal(); } return; }
    if (!Q.runs.length && Q.wait) { const w = Q.wait; Q.wait = null; this.pourTap(w); }
    Q.idle += dt; if (this.mode?.id === 'kolay' && Q.idle > 7 && !Q.hint && !Q.runs.length) this.pourHint(true);
    const h = hands.find(h => !h.lost), at = h ? this.pourAt(h.l[8], P) : null;
    // Kamerasız: parmak kalkınca seçilir; bir tüpten öbürüne sürüklemek de döker.
    if (this.touch) { if (h) { if (!Q.press) { Q.press = { at, p: Q.pick }; if (Q.pick < 0 && at >= 0) this.pourTap(at); else Q.press.p = -2; } Q.press.now = at; Q.over = at; } else if (Q.press) { const { at: a, now, p } = Q.press; Q.press = null; Q.over = -1; if (p === -2) { if (now !== -1) this.pourTap(now); } else if (now !== a && now >= 0 && Q.pick >= 0) this.pourTap(now); else if (typeof a === 'string' && now === a) this.pourTap(a); } return; }
    // Kamerada parmak tüpün önünde durunca seçilir; aynı yerde ikinci seçim için daha uzun beklenir.
    if (at !== Q.over) { Q.over = at; Q.hold = 0; if (at !== Q.just) Q.just = null; } if (at === null || at === -1) return; Q.hold += dt / (at === Q.just || typeof at === 'string' ? AGAIN : HOLD); if (Q.hold >= 1) { Q.hold = 0; Q.just = at; this.pourTap(at); }
  },
  pourSay(i) { const Q = this.pour_; Q.word = i; Q.no = 0; },
  pourTap(at) {
    const Q = this.pour_; if (Q.phase !== 'oyna' || at === -1 || at == null) return; Q.idle = 0; if (typeof at === 'string') { if (Q.runs.length) { Q.wait = at; return; } return this.pourKey(at.slice(1)); }
    const t = Q.tubes[at]; if (Q.pick < 0) { if (this.pourBusy(at)) { Q.wait = at; return; } if (!t.c.length) { this.pourSay(5); this.say('miss', .4); return; } if (done(t.c, Q.cap)) { t.wave = 1; this.say('tick', .8); return; } Q.pick = at; t.wave = 1; this.say('pop', 1.25); return; }
    if (at === Q.pick) { Q.pick = -1; this.say('tick', .7); return; } if (this.pourBusy(at)) { Q.wait = at; return; }
    const n = flow(this.pourList(), Q.pick, at, Q.cap); if (!n) { t.shake = .4; this.say('miss', .5); this.pourSay(t.c.length >= Q.cap ? 6 : 4); if (t.c.length && !done(t.c, Q.cap)) { Q.pick = at; t.wave = 1; } return; } this.pourGo(Q.pick, at, n);
  },
  pourGo(a, b, n) {
    const Q = this.pour_, A = Q.tubes[a], B = Q.tubes[b]; Q.past.push(Q.tubes.map(t => ({ c: [...t.c], dark: [...t.dark] }))); const color = A.c.at(-1); for (let i = 0; i < n; i++) { B.c.push(A.c.pop()); A.dark.pop(); B.dark.push(false); } let shown = false; for (let i = A.c.length - 1; i >= 0 && A.dark[i] && A.c[i] === A.c.at(-1); i--) { A.dark[i] = false; shown = true; }
    Q.runs.push({ a, b, n, color, t: 0, out: 0, shown, dir: 0, x0: A.x, y0: A.y }); Q.plan = Q.plan?.[0]?.[0] === a && Q.plan[0][1] === b ? Q.plan.slice(1) : null; Q.pick = -1; Q.hint = null; Q.moves++; Q.stuck = false; this.say('whoosh', 1.3);
  },
  pourKey(k) {
    const Q = this.pour_; Q.pick = -1; if (k === 'geri') { const o = Q.past.pop(); if (!o) { this.say('miss', .4); return; } Q.tubes.forEach((t, i) => { const p = o[i] || { c: [], dark: [] }, was = done(t.c, Q.cap); if (was && !done(p.c, Q.cap)) this.gain(-FULL, ...Object.values(this.pourMouth(i))); t.c = [...p.c]; t.dark = t.dark.length < p.dark.length ? p.dark.map((d, j) => d && (t.dark[j] ?? false)) : p.dark.map((d, j) => d && t.dark[j]); t.wave = 1; this.pourSettle(t); }); Q.hint = Q.plan = null; Q.stuck = false; this.say('tick', 1.2); }
    else if (k === 'ipucu') this.pourHint(); else if (!Q.extra) { Q.extra = true; Q.plan = null; Q.helps++; Q.stuck = false; const t = this.pourTube([], false, 0); t.fresh = true; Q.tubes.push(t); this.pourSay(8); this.say('level'); } else this.say('miss', .4);
  },
  // Bulunan yol oyuncu ona uydukça sürer; yoksa art arda ipuçları aynı sıvıyı ileri geri taşıtabilirdi.
  pourPlan() { const Q = this.pour_; if (!Q.plan?.length) Q.plan = solve(this.pourList(), Q.cap); return Q.plan; },
  pourHint(free) { const Q = this.pour_, s = this.pourPlan(); if (s === null) { Q.stuck = true; this.pourSay(7); this.say('miss', .5); return; } const m = s?.[0] || moves(this.pourList(), Q.cap)[0]; if (!m) return; Q.hint = m; if (!free) { Q.helps++; this.say('pop', 1.5); } this.pourSay(9); },
  pourMouth(i, P = this.pourPlace()) { const a = P.at[i]; return { x: a.x, y: a.y - (P.h + .1) * P.s }; },

  // Akış: kalk, git, dök, dön. Eğim, sıvı ağza tam ulaşsın diye kalan sıvının boyundan hesaplanır.
  pourFlow(Q, P, dt) {
    const LH = layer(Q.cap), K = 1 - Math.exp(-dt * 16); Q.tubes.forEach((t, i) => {
      const a = P.at[i], m = Q.runs.find(m => m.a === i); if (t.fresh) { t.fresh = false; t.x = a.x; t.y = a.y; this.pourSettle(t); } t.age += dt; t.shake = Math.max(0, (t.shake || 0) - dt); t.wave = Math.max(0, t.wave - dt * .9); const full = done(t.c, Q.cap) && !Q.runs.some(m => m.b === i || m.a === i); t.cork += ((full ? 1 : 0) - t.cork) * (1 - Math.exp(-dt * 9)); if (m) return;
      const up = Q.pick === i ? .42 : 0; t.up += (up - t.up) * K; t.x += (a.x - t.x) * K; t.y += (a.y - t.up * P.s - t.y) * (up || Math.abs(a.y - t.y) > P.s ? K : 1 - Math.exp(-dt * 12)); t.tilt *= 1 - K; if (t.s !== P.s) { t.s = P.s; t.x = a.x; t.y = a.y; }
    });
    for (const m of [...Q.runs]) {
      const A = Q.tubes[m.a], B = Q.tubes[m.b], b = P.at[m.b], home = P.at[m.a]; m.t += dt; m.dir ||= Math.abs(b.x - home.x) < 2 ? b.x > P.x ? -1 : 1 : Math.sign(b.x - home.x); const go = .34, pour = .16 + m.n * .20, back = .30, left = A.L.reduce((s, l) => s + l.v, 0) * LH + FLOOR, lean = Math.atan2(P.h - left, R);
      const u = clamp((m.t - go) / pour, 0, 1), want = m.n * u, more = want - m.out; if (more > 0) { m.out = want; let q = more; while (q > 1e-6 && A.L.length) { const l = A.L.at(-1), d = Math.min(q, l.v); l.v -= d; q -= d; if (l.v < 1e-4) A.L.pop(); } if (B.L.at(-1)?.c !== m.color) B.L.push({ c: m.color, v: 0 }); B.L.at(-1).v += more; B.wave = Math.max(B.wave, .7); if (!m.heard) { m.heard = true; this.say('pop', .7 + B.c.length * .12); } }
      const f = ease(clamp(m.t / go, 0, 1)), r = ease(clamp((m.t - go - pour) / back, 0, 1)), th = lean * f * (1 - r), dir = m.dir, lip = { x: b.x, y: b.y - (P.h + .34) * P.s }, c = Math.cos(th), s = Math.sin(th), bx = lip.x - dir * (R * c + P.h * s) * P.s, by = lip.y - (R * s - P.h * c) * P.s, hx = home.x, hy = home.y; A.tilt = dir * th;
      const k = f * (1 - r), hop = Math.sin(Math.PI * (r > 0 ? r : f)) * .35 * P.s * (r > 0 ? .4 : 1); A.x = (r > 0 ? hx : m.x0) + (bx - (r > 0 ? hx : m.x0)) * k; A.y = (r > 0 ? hy : m.y0) + (by - (r > 0 ? hy : m.y0)) * k - hop; m.on = u > 0 && u < 1; m.lip = lip; A.up = 0;
      if (r < 1) continue; Q.runs.splice(Q.runs.indexOf(m), 1); A.tilt = 0; A.wave = 1; this.pourSettle(A); this.pourSettle(B); if (m.shown) this.say('tick', 1.5); this.pourAfter(Q, m.b);
    }
  },
  pourAfter(Q, i) {
    const t = Q.tubes[i], p = this.pourMouth(i); if (done(t.c, Q.cap) && !this.pourBusy(i)) { this.gain(FULL, p.x, p.y); this.burst(p.x, p.y, INKS[t.c[0]], 22); this.say('star'); Q.joy = 1.3; this.bestSeries = Math.max(this.bestSeries, ++this.series); this.pourSay(3); }
    const l = this.pourList(); if (Q.runs.length) return; if (sorted(l, Q.cap)) { const V = this.pourVat(), add = Math.max(10, STAGE - Q.helps * 10); Q.last = Q.stage >= V.sets.length - 1; Q.phase = 'son'; Q.t = 0; Q.joy = 9; Q.pick = -1; this.gain(add, this.W / 2, this.H * .45); this.pourSay(Q.last ? 11 : 10); this.say('level'); return; }
    // Buradan bitmeyeceği kesinse söylenir: oyuncu boşuna uğraşmaz.
    if (solve(l, Q.cap, 1500) === null) { Q.stuck = true; this.pourSay(7); }
  },
  pourWord() { const Q = this.pour_, w = T.pourWords; if (Q.phase === 'son') return w[Q.last ? 11 : 10]; if (Q.stuck) return w[7]; if (Q.no < 2) return w[Q.word]; return Q.pick >= 0 ? w[2] : w[this.touch ? 1 : 0]; },

  // ---- çizim
  pourDraw(x, dt = .016) {
    const Q = this.pour_; if (!Q || this.over) return; const { U, W, H } = this, P = this.pourPlace(), { s } = P, t = this.clock, cam = !this.touch, scene = this.view?.scene; x.save(); x.lineCap = x.lineJoin = 'round';
    const glow = i => Q.phase !== 'oyna' || Q.runs.length ? 0 : Q.hint?.includes(i) ? 2 : Q.pick >= 0 && this.mode?.id !== 'gizli' && flow(this.pourList(), Q.pick, i, Q.cap) ? 1 : 0;
    if (scene) { const art = scene.render({ P, Q, W, H, cam, t, dt, glow }); x.globalAlpha = cam ? .9 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.pourFlat(x, { Q, P, cam, glow });
    // İşaretler ve gizli kattaki soru işareti.
    const LH = layer(Q.cap); Q.tubes.forEach((q, i) => { if (Math.abs(q.tilt) > .02 || q.age < 0) return; let v = 0; for (const l of q.L) { const y = q.y - (FLOOR + (v + l.v / 2) * LH) * s; v += l.v; if (l.v < .6) continue; if (l.c < 0) { x.font = `800 ${s * .40}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffffd0'; x.fillText('?', q.x, y); } else { mark(x, l.c, q.x, y, s * .125); x.fillStyle = l.c === 2 || l.c === 7 ? '#00000050' : '#ffffff90'; x.fill(); } } });
    if (cam && Q.over !== null && Q.over !== -1 && Q.hold > .04) { const a = typeof Q.over === 'string' ? P.keys.find(k => 'k' + k.k === Q.over) : this.pourMouth(Q.over, P), r = typeof Q.over === 'string' ? a.r * 1.25 : s * .42; for (const [c, w] of [[INK, .15], ['#fff', .09]]) { x.strokeStyle = c; x.lineWidth = s * w; x.beginPath(); x.arc(a.x, a.y, r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, Q.hold)); x.stroke(); } }
    // Bölüm noktaları ve üç düğme: geri al, ipucu, boş tüp.
    const S = P.steps, V = this.pourVat(); V.sets.forEach((_, i) => { x.beginPath(); x.arc(S.x + (i - (V.sets.length - 1) / 2) * S.r * 3.4, S.y, S.r * (i === Q.stage ? 1.35 : 1), 0, TAU); x.fillStyle = i < Q.stage || Q.phase === 'son' && i === Q.stage ? '#5dff8a' : i === Q.stage ? '#ffd23a' : '#ffffff70'; x.fill(); x.strokeStyle = INK; x.lineWidth = S.r * .45; x.stroke(); });
    for (const k of P.keys) { const on = k.k === 'geri' ? Q.past.length : k.k === 'tup' ? !Q.extra : true, call = Q.stuck && k.k !== 'ipucu' && on, r = k.r * (call ? 1.08 + .08 * Math.sin(t * 7) : 1); x.globalAlpha = on ? 1 : .45; x.beginPath(); x.arc(k.x, k.y, r, 0, TAU); x.fillStyle = call ? '#ff9d1c' : Q.over === 'k' + k.k ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .1; x.stroke(); this.pourIcon(x, k.k, k.x, k.y, r * .52); x.globalAlpha = 1; }
    boardText(x, this.pourWord(), P.text, Q.stuck ? '#ffc58a' : Q.no < 2 && [3, 10, 11].includes(Q.word) ? '#ffe14d' : '#fff'); x.restore();
  },
  pourIcon(x, k, X, Y, r) {
    x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = r * .30; x.beginPath(); if (k === 'geri') { x.arc(X + r * .05, Y + r * .1, r * .72, -TAU * .40, TAU * .30); x.stroke(); x.beginPath(); x.moveTo(X - r * 1.05, Y - r * .12); x.lineTo(X - r * .30, Y - r * .95); x.lineTo(X - r * .12, Y + r * .10); x.closePath(); x.fill(); }
    else if (k === 'ipucu') { x.arc(X, Y - r * .25, r * .68, 0, TAU); x.fillStyle = '#ffe14d'; x.fill(); x.fillStyle = '#fff'; x.fillRect(X - r * .32, Y + r * .5, r * .64, r * .2); x.fillRect(X - r * .22, Y + r * .82, r * .44, r * .18); }
    else { x.lineWidth = r * .2; x.moveTo(X - r * .72, Y - r); x.lineTo(X - r * .72, Y + r * .55); x.arc(X - r * .3, Y + r * .55, r * .42, Math.PI, 0, true); x.lineTo(X + r * .12, Y - r); x.stroke(); x.beginPath(); x.lineWidth = r * .26; x.moveTo(X + r * .42, Y); x.lineTo(X + r * 1.12, Y); x.moveTo(X + r * .77, Y - r * .35); x.lineTo(X + r * .77, Y + r * .35); x.stroke(); }
  },
  // Sahne açılamazsa düz çizim.
  pourFlat(x, { Q, P, cam, glow }) {
    const { W, H } = this, { s, h } = P, LH = layer(Q.cap), r = R * s; if (!cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4aa3ee'); g.addColorStop(1, '#ffd9ec'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    for (let i = 0; i < P.rows; i++) { x.fillStyle = '#9a5f30'; x.beginPath(); x.roundRect(P.x - P.w / 2, P.base + i * P.pitch * s, P.w, s * .2, s * .08); x.fill(); }
    for (const m of Q.runs) if (m.on) { const b = P.at[m.b], v = Q.tubes[m.b].L.reduce((n, l) => n + l.v, 0); x.fillStyle = INKS[m.color]; x.fillRect(b.x - s * .06, m.lip.y, s * .12, b.y - (FLOOR + v * LH) * s - m.lip.y); }
    Q.tubes.forEach((q, i) => { if (q.age < 0) return; const w = glow(i), dx = q.shake > 0 ? Math.sin(q.shake * 60) * s * .05 : 0; x.save(); x.translate(q.x + dx, q.y); x.rotate(q.tilt); x.beginPath(); x.roundRect(-r, -h * s, r * 2, h * s, [s * .06, s * .06, r, r]); x.fillStyle = w ? '#fff6a8b0' : '#ffffff50'; x.fill(); x.save(); x.clip(); let v = 0; for (const l of q.L) { x.fillStyle = l.c < 0 ? '#4a4668' : INKS[l.c]; x.fillRect(-r, -(FLOOR + (v + l.v) * LH) * s, r * 2, l.v * LH * s + 1 + (v ? 0 : s * .1)); v += l.v; } x.restore(); x.strokeStyle = w === 2 ? '#ffd23a' : '#fff'; x.lineWidth = s * .05; x.stroke(); if (q.cork > .1) { x.fillStyle = '#d9a15c'; x.fillRect(-r * .8, -(h + .22 + (1 - q.cork)) * s, r * 1.6, s * .28); } x.restore(); });
  },
});
