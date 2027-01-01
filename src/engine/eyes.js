// Hayvan gözü: büyülü mercek, dünyayı bir hayvanın gözüyle gösterir. Mercekle gizli şey bulunur ya da merceğin sahibi bilinir.
// Renkler yaklaşıktır: hayvanın kaç çeşit renk algıladığı bilinir, ne hissettiği bilinmez.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { speak } from './speak.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, f) => a + (b - a) * f, mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]), any = (a, b) => a + Math.random() * (b - a);
// Sırası dil dosyalarındaki eyesNames ve eyesFacts ile aynıdır. dark: bu göz gece sahnesinde denenir.
export const BEASTS = [{ id: 'kopek', art: 'h-kopek' }, { id: 'ari', art: 'h-ari' }, { id: 'yilan', art: 'h-yilan', dark: true }, { id: 'kartal', art: 'h-kartal' }, { id: 'kedi', art: 'h-kedi', dark: true }, { id: 'fok', art: 'h-fok' }, { id: 'salyangoz', art: 'h-salyangoz' }];
export const ROUNDS = 6, HOLD = .8, FINDERS = 5, REACH = 8, LENS = 19, WIDE = 160, HIGH = 100;
// Kolayda önce üç göz tanınır, sonra sorulur. Ortada mercekten hayvan bilinir, zorda hayvandan mercek de sorulur.
export function planFor(mode) {
  const others = (a, from, n) => mixed([a, ...mixed(from.filter(b => b !== a)).slice(0, n - 1)]), all = BEASTS.map((_, i) => i);
  if (mode === 'kolay') { const s = mixed(all.slice(0, FINDERS)).slice(0, 3), [a, b, c] = s; return [['find', a], ['find', b], ['guess', a], ['find', c], ['guess', c], ['guess', b]].map(([kind, who]) => ({ kind, who, opts: kind === 'find' ? [who] : mixed(s) })); }
  return mixed(all).slice(0, ROUNDS).map((who, i) => ({ kind: mode === 'zor' && i % 2 === 0 ? 'pick' : 'guess', who, opts: others(who, all, 4) }));
}
GAMES.push({ id: 'eyes', icon: 'goz', art: ['robot-sevinc', 'robot-dusun', ...BEASTS.map(b => b.art)], behind: true, load: root => import('./eyes3d.js').then(m => m.open(root)), modes: ['kolay', 'orta', 'zor'].map(id => ({ id, stars: [9, 13, 16] })) });
SPRITES.push('goz', 'h-kedi', 'h-salyangoz');

// ---- görüşler: rengi, sıcaklığı (t) ve mor ötesi parlaklığı (uv) o gözün gördüğüne çevirir.
const HEAT = [[0, 18, 10, 58], [.3, 62, 22, 140], [.52, 190, 40, 120], [.75, 255, 122, 32], [1, 255, 244, 170]], grey = (r, g, b) => .3 * r + .59 * g + .11 * b;
export const SEE = {
  insan: (r, g, b) => [r, g, b], gece: (r, g, b) => [r * .13 + 6, g * .15 + 10, b * .22 + 30],
  kopek: (r, g, b) => { const y = r * .38 + g * .62; return [y * 1.04, y * .95, b * .92 + y * .05]; },
  ari: (r, g, b, o) => [g * .8, b * .72 + 20, 40 + o.uv * 215],
  yilan: (r, g, b, o) => { const i = Math.max(1, HEAT.findIndex(h => h[0] >= o.t)), a = HEAT[i - 1], z = HEAT[i], f = (o.t - a[0]) / (z[0] - a[0]); return [1, 2, 3].map(k => mix(a[k], z[k], f)); },
  kartal: (r, g, b) => { const m = grey(r, g, b); return [r, g, b].map(v => m + (v - m) * 1.18); },
  kedi: (r, g, b) => { const m = grey(r, g, b); return [m * .55 + r * .3 + 8, m * .5 + g * .42 + 12, m * .45 + b * .45 + 14]; },
  fok: (r, g, b) => Array(3).fill(grey(r, g, b)), salyangoz: (r, g, b) => { const m = clamp((grey(r, g, b) - 128) * 1.25 + 120, 0, 255); return [m, m, m * .97]; },
};
let c, view, warm = .3, ultra = .12;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), tone = (h, o = {}) => `rgb(${SEE[view](...rgb(h), { t: o.t ?? warm, uv: o.uv ?? ultra }).map(v => Math.round(clamp(v, 0, 255))).join()})`;
const fill = (h, o) => { c.fillStyle = tone(h, o); c.fill(); }, oval = (x, y, a, b, h, o, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); fill(h, o); }, poly = (p, h, o) => { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.closePath(); fill(h, o); }, rect = (x, y, w, h, f, o, r = 0) => { c.beginPath(); c.roundRect(x, y, w, h, r); fill(f, o); }, limb = (p, h, w, o) => { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.strokeStyle = tone(h, o); c.lineWidth = w; c.stroke(); };
const THINGS = {
  top: s => { oval(0, 1.2, 5.6, 1.6, '#4d9a3c'); oval(0, -4, 5.2, 5.2, s.c, { uv: .2 }); oval(-1.8, -6, 1.4, 1, '#ffffff', { t: .32, uv: .6 }, -.6); c.beginPath(); c.arc(0, -4, 5.2, .5, 2.2); c.arc(1.5, -9, 6.5, 1.9, .9, true); fill('#ffffff', { uv: .5 }); },
  cicek: s => { limb([[0, 0], [.6, -7]], '#2f8a35', 1.1); oval(3, -3, 2.8, 1.2, '#2f8a35', {}, -.5); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; oval(Math.cos(a) * 3.4, -9 + Math.sin(a) * 3.4, 2.7, 1.9, s.c, { uv: s.nectar ? .95 : .25 }, a); } if (s.nectar && view === 'ari') { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; c.beginPath(); c.moveTo(0, -9); c.lineTo(Math.cos(a) * 4.4, -9 + Math.sin(a) * 4.4); c.strokeStyle = '#2a0d4a'; c.lineWidth = .9; c.stroke(); } oval(0, -9, 2.6, 2.6, '#101010', { uv: 0 }); } else oval(0, -9, 1.9, 1.9, s.m || '#ffb21f', { uv: .1 }); },
  cali: s => { oval(0, .6, 11, 2, '#4d9a3c'); if (s.mouse && view === 'yilan') { c.save(); c.translate(-.5, -1); c.scale(1.15, 1.15); THINGS.fare(s); c.restore(); } else for (const [x, y, r] of [[-6, -4, 5.4], [0, -7, 6.6], [6.5, -4, 5.2], [0, -2.6, 6]]) oval(x, y, r, r * .92, x ? '#2f8f3f' : '#37a049', { t: .24 }); if (view !== 'yilan') for (const [x, y] of [[-5, -6], [2, -9], [6, -5]]) oval(x, y, 1, 1, '#e0405a'); },
  fare: () => { limb([[4, -2], [8, -3], [10, -6]], '#ff9db5', .9, { t: .7 }); oval(0, -3, 5, 3.3, '#9a96ad', { t: .95 }); oval(-5, -4.6, 3, 2.6, '#9a96ad', { t: 1 }); oval(-4, -7.4, 1.7, 1.7, '#ffb3c6', { t: .85 }); oval(-6, -5, .6, .6, '#1c1430', { t: .8 }); oval(-8, -4.2, .6, .6, '#ff7a9a', { t: .7 }); },
  yumak: () => { oval(0, 1, 6, 1.4, '#4d9a3c'); limb([[4, .6], [9, 1.4], [12, -.4]], '#ff6fae', .9); oval(0, -5, 5.6, 5.6, '#ff6fae'); for (const [a, r] of [[.6, 4], [.6, 2.6], [-.7, 4], [-.7, 2.4]]) { c.beginPath(); c.ellipse(0, -5, 5.2, r * .7, a, 0, Math.PI); c.strokeStyle = tone('#c23a7c'); c.lineWidth = .7; c.stroke(); } },
  tas: () => { oval(0, -2, 5, 3, '#9a96a4'); oval(-1.6, -3, 1.8, 1, '#c2bfca'); },
  tavsan: (s, t) => { const h = -Math.abs(Math.sin(t * 2.2)) * 1.6; c.translate(0, h); for (const m of [-1, 1]) { oval(m * 2 - 1, -16, 1.4, 4.6, '#fff4e6', { t: .8, uv: .3 }, m * .2); oval(m * 2 - 1, -15.6, .6, 3, '#ff9db5', { t: .95 }, m * .2); } oval(1, -4.4, 5.6, 4.6, '#fff4e6', { t: .9, uv: .3 }); oval(-1, -9.6, 4.4, 3.8, '#fff4e6', { t: 1, uv: .3 }); oval(6.4, -3.6, 1.9, 1.9, '#ffffff', { t: .7, uv: .5 }); for (const m of [-1, 1]) oval(-1 + m * 1.7, -10.2, .6, .8, '#1c1430', { t: .8 }); oval(-1, -8.6, .7, .5, '#ff6f91', { t: .8 }); oval(-2, -.4, 2.6, 1.1, '#fff4e6', { t: .75 }); },
};
// Dünya 160 x 100 birimdir. small: uzaktaki şey. Sıra arkadan öne doğrudur.
export function sceneFor(who, hunt) {
  const dark = !!BEASTS[who].dark, S = { who, dark, seed: Math.random() * 9, items: [], goal: null }, put = (k, x, y, o = {}) => { const it = { k, x, y, s: 1, ...o }; S.items.push(it); return it; }, spots = mixed([[34, 72], [63, 82], [88, 88], [116, 80], [138, 88], [18, 90], [48, 94]]);
  const goal = (it, y) => { S.goal = { x: it.x, y: it.y - y }; it.goal = true; }, id = BEASTS[who].id;
  if (id === 'kartal') { const far = mixed([[52, 47], [80, 45.5], [104, 47], [115, 46]]); far.forEach(([x, y], i) => { const it = put(i ? 'tas' : 'fare', x + any(-3, 3), y, { s: .34 }); if (!i) goal(it, 1); }); }
  if (hunt && id === 'kopek') { const it = spots.splice(0, 5).map(([x, y], i) => put('top', x, y, { c: ['#2f6bff', '#e8402f', '#ff6a2b', '#4caf3a', '#e8402f'][i] })); goal(it[0], 4); }
  if (hunt && id === 'ari') { const it = spots.splice(0, 6).map(([x, y], i) => put('cicek', x, y, { c: '#ffd21f', nectar: !i, s: 1.35 })); goal(it[0], 12); }
  if (hunt && id === 'yilan') { const it = spots.splice(0, 4).map(([x, y], i) => put('cali', x, y, { mouse: !i, s: 1.15 })); goal(it[0], 5); }
  if (hunt && id === 'kedi') { const it = spots.splice(0, 5).map(([x, y], i) => put(i ? i % 2 ? 'cali' : 'tas' : 'yumak', x, y)); goal(it[0], 5); }
  if (!hunt) { put('top', ...spots.pop(), { c: '#e8402f' }); put('top', ...spots.pop(), { c: '#2f6bff' }); for (const k of ['#e8314a', '#ffd21f', '#7a5cff']) put('cicek', ...spots.pop(), { c: k, nectar: true, s: 1.2 }); }
  if (!hunt || id !== 'yilan') put('tavsan', ...(hunt ? [97, 66] : [78, 70])); S.items.sort((a, b) => a.y - b.y); return S;
}
function paint(x, S, v, t) {
  c = x; view = v; c.lineCap = c.lineJoin = 'round'; const dark = S.dark; warm = dark ? .12 : .3; ultra = .12;
  const sky = c.createLinearGradient(0, 0, 0, 46); sky.addColorStop(0, tone('#74c8ff', { t: .05, uv: .55 })); sky.addColorStop(1, tone('#d0f0ff', { t: .1, uv: .65 })); c.fillStyle = sky; c.fillRect(-2, -2, WIDE + 4, 60);
  if (dark) { c.beginPath(); c.arc(128, 15, 8, 0, TAU); c.fillStyle = v === 'yilan' ? tone('#ffffff', { t: .1 }) : '#fff6cf'; c.fill(); if (v !== 'yilan') for (const [X, Y] of [[20, 8], [44, 17], [66, 7], [90, 20], [108, 6], [148, 26]]) { c.beginPath(); c.arc(X, Y, .7 + Math.sin(t * 2 + X) * .2, 0, TAU); c.fill(); } } else oval(128, 15, 8, 8, '#ffe14d', { t: 1, uv: 1 });
  for (const [X, Y, s] of [[40, 16, 1], [92, 10, .8]]) { const u = (X + t * 1.2 + S.seed * 12) % 190 - 15; for (const [a, b, r] of [[-7, 1, 4], [0, -1.5, 5.6], [7, 1, 4.2]]) oval(u + a * s, Y + b * s, r * s * 1.5, r * s, '#ffffff', { t: .08, uv: .9 }); }
  poly([[-2, 60], [-2, 40], [18, 28], [42, 42], [62, 32], [92, 44], [122, 30], [162, 44], [162, 60]], '#7fa6c9', { t: .16 }); c.beginPath(); c.moveTo(-2, 102); for (let i = 0; i <= 16; i++) c.lineTo(i * 10.2 - 2, 45 + Math.sin(i * .9) * 2); c.lineTo(162, 102); c.closePath(); fill('#8fd460', { t: warm * .9 }); c.beginPath(); c.moveTo(-2, 102); for (let i = 0; i <= 16; i++) c.lineTo(i * 10.2 - 2, 64 + Math.sin(i * .7 + 2) * 2.5); c.lineTo(162, 102); c.closePath(); fill('#6cc24a');
  for (const [X, Y] of [[8, 78], [54, 74], [76, 94], [104, 73], [128, 95], [150, 76], [30, 82], [96, 80]]) limb([[X - 1.6, Y - 2.6], [X, Y], [X + .4, Y - 3.4], [X + .8, Y], [X + 2.4, Y - 2.4]], '#3f9a36', .8);
  oval(112, 62, 17, 4.6, '#2f9be8', { t: .1, uv: .5 }); oval(108, 61, 6, 1.1, '#bdeaff', { t: .1, uv: .7 });
  rect(124, 40, 22, 17, '#fff0d2', { t: dark ? .42 : .4, uv: .4 }, .6); poly([[121, 41], [135, 29], [149, 41]], '#e5483a', { t: .34 }); rect(132.5, 47, 6, 10, '#8a5a3a', { t: .4 }, .5); for (const X of [127, 141]) { if (dark && v !== 'yilan') { c.beginPath(); c.roundRect(X - .2, 45, 4, 4.4, .4); c.fillStyle = '#ffd45a'; c.fill(); } else rect(X - .2, 45, 4, 4.4, '#6fc8ff', { t: .75, uv: .5 }, .4); }
  rect(15.5, 48, 5, 20, '#8a5a34', { t: warm }, 1.5); for (const [X, Y, r] of [[9, 42, 9], [27, 42, 9], [18, 34, 11], [18, 45, 9]]) oval(X, Y, r, r * .9, '#2f9e3c', { t: warm * .8 }); for (const [X, Y] of [[8, 41], [16, 33], [25, 37], [29, 45], [17, 46]]) oval(X, Y, 1.8, 1.8, '#e8314a', { t: warm });
  for (const it of S.items) { c.save(); c.translate(it.x, it.y); c.scale(it.s, it.s); THINGS[it.k](it, t + S.seed); c.restore(); }
}
// Bulanık göz: sahne küçücük bir tuvale çizilip büyütülür.
let small; const blurred = (x, S, t) => { if (!globalThis.document?.createElement) return paint(x, S, 'salyangoz', t); small ||= document.createElement('canvas'); small.width = 26; small.height = 16; const s = small.getContext('2d'); if (!s) return; s.setTransform(26 / WIDE, 0, 0, 16 / HIGH, 0, 0); paint(s, S, 'salyangoz', t); x.imageSmoothingEnabled = true; x.drawImage(small, 0, 0, WIDE, HIGH); };
// Hayvanın gördüğü: çağıran, dünya birimlerine ölçeklemiş ve merceğin içine kırpmış olmalı. X, Y merceğin ortasıdır.
export function drawEye(x, S, who, X, Y, t, wide = LENS) {
  const id = BEASTS[who].id; x.save(); if (id === 'kartal') { x.translate(X, Y); x.scale(3.3, 3.3); x.translate(-X, -Y); } if (id === 'salyangoz') blurred(x, S, t); else paint(x, S, id, t); x.restore();
  if (id === 'ari') { x.beginPath(); const r = 2.6, w = r * Math.sqrt(3); for (let j = -14; j <= 14; j++) for (let i = -9; i <= 9; i++) { const px = X + (i + (j & 1) / 2) * w, py = Y + j * r * 1.5; if (Math.hypot(px - X, py - Y) > wide + 3) continue; for (let k = 0; k < 4; k++) { const a = TAU / 12 + k * TAU / 6; x[k ? 'lineTo' : 'moveTo'](px + Math.cos(a) * r, py + Math.sin(a) * r); } } x.strokeStyle = '#1c143055'; x.lineWidth = .4; x.stroke(); }
}
export const drawWorld = (x, S, t) => paint(x, S, S.dark ? 'gece' : 'insan', t);
// Yuvarlak karşılaştırma: solda bizim gözümüz, sağda hayvanınki.
export function drawPair(x, S, who, X, Y, R, t) {
  const far = BEASTS[who].id === 'kartal', cx = far ? S.goal.x : 78, cy = far ? S.goal.y : 63, k = R / 32; x.save(); x.beginPath(); x.arc(X, Y, R, 0, TAU); x.clip();
  for (const m of [-1, 1]) { x.save(); x.beginPath(); x.rect(X + (m < 0 ? -R : 0), Y - R, R, R * 2); x.clip(); x.translate(X + m * R * .46, Y); x.scale(k, k); x.translate(-cx, -cy); if (m < 0) drawWorld(x, S, t); else drawEye(x, S, who, cx, cy, t, 32); x.restore(); }
  x.restore(); parting(x, X, Y, R);
}
const parting = (x, X, Y, R) => { x.beginPath(); x.moveTo(X, Y - R); x.lineTo(X, Y + R); x.strokeStyle = '#fff'; x.lineWidth = R * .05; x.stroke(); };

Object.assign(Game.prototype, {
  eyesPlace() {
    const { U, W, H } = this, Q = this.eyes_, R = Q.plan[Q.k], n = R.opts.length, tall = H > W, slim = H > W * 1.5, P = tall
      ? { text: { x: W * .5, y: U * (slim ? .55 : .445), z: U * .044, w: W * .94 }, dots: { x: W * .5, y: U * (slim ? .45 : .38) } } : { text: { x: W * .4, y: H * .2, z: H * .05, w: W * .5 }, dots: { x: W * .4, y: H * .085 } };
    const l = W * .03, r = W * (tall ? .97 : .91), top = tall ? U * (slim ? .61 : .49) : H * .29, low = tall ? H - U * (slim ? .29 : .23) : H * .885;
    const grid = (l, r, t, b, n) => { let best; for (let k = 1; k <= n; k++) { const m = Math.ceil(n / k), s = Math.min((r - l) / k, (b - t) / m, U * .46); if (!best || s > best.s + 1) best = { k, m, s }; } const { k, m, s } = best, gw = Math.min((r - l) / k, s * 1.25), gh = Math.min((b - t) / m, s * 1.2); return Array.from({ length: n }, (_, i) => { const row = Math.floor(i / k), c = Math.min(k, n - row * k); return { x: (l + r) / 2 + (i % k - (c - 1) / 2) * gw, y: (t + b) / 2 + (row - (m - 1) / 2) * gh, s: s * .94 }; }); };
    if (R.kind === 'pick') { const z = tall ? U * .19 : Math.min(H * .34, W * .19); return { ...P, who: { x: tall ? W * .15 : W * .125, y: tall ? H - U * (slim ? .15 : .125) : H * .59, s: z }, cells: grid(tall ? l : W * .24, r, top, low, n) }; }
    if (tall) { const s = slim ? U * .3 : U * .2, w = Math.min(r - l, (low - top - s) * 2.1), h = Math.min(w / 1.6, low - top - s - U * .02), y = slim ? (top + low - h - s - U * .02) / 2 : top; return { ...P, box: { x: (W - w) / 2, y, w, h }, cells: grid(l, r, y + h + U * .02, slim ? Math.min(low, y + h + U * .02 + s * 1.6) : low, n) }; }
    const h = Math.min(low - top, W * .58 / 1.6), w = h * 1.6, y = (top + low - h) / 2; return { ...P, box: { x: l, y, w, h }, cells: grid(l + w + W * .02, r, top, low, n) };
  },
  // Resimdeki dünya: genişlik hep tamdır, alçak ekranda gökyüzü kısalır.
  eyesView(P = this.eyesPlace()) { const B = P.box, k = B.w / WIDE; return { k, x: B.x, y: B.y + B.h - HIGH * k, top: HIGH - B.h / k }; },
  eyesSpots() { const Q = this.eyes_; if (!Q || Q.phase !== 'plan' || Q.plan[Q.k].kind === 'find') return []; return this.eyesPlace().cells.map((p, i) => ({ ...p, i })); },
  eyesDeal() { const o = this.eyes_, k = (o?.k ?? -1) + 1, plan = o?.plan || planFor(this.mode.id), R = plan[k]; this.eyes_ = { k, plan, S: R.kind === 'pick' ? null : sceneFor(R.who, R.kind === 'find'), each: R.kind === 'pick' ? R.opts.map(w => sceneFor(w)) : null, lens: { x: 80, y: 66 }, stay: 0, hold: {}, lock: -1, wrong: 0, no: 9, bad: -1, idle: 0, told: false, phase: 'plan', t: 0, at: null, done: o?.done || [] }; },
  eyesStars() { const Q = this.eyes_; return Q.plan[Q.k].kind === 'find' ? Q.late ? 2 : 3 : Math.max(1, 3 - Q.wrong); },
  eyesHint() { const Q = this.eyes_; return Q.phase === 'plan' && (Q.wrong >= 2 || Q.idle > 20); },
  // Yazı okuyamayan çocuk için kolayda soru ve cevap cihazın sesiyle de okunur.
  eyesTalk() { if (this.mode.id === 'kolay') speak([this.eyesWord()], globalThis.document?.documentElement?.lang || 'tr'); },
  eyesWin(p) { const Q = this.eyes_, n = this.eyesStars(); Object.assign(Q, { phase: 'won', t: 0, n, no: 9 }); Q.done[Q.k] = n; if (n === 3) { this.bestSeries = Math.max(this.bestSeries, ++this.series); this.confetti(); } this.gain(n, p.x, p.y); this.say('star'); this.eyesTalk(); },
  eyes(dt, hands) {
    this.stars = this.mode.stars; if (!this.eyes_) this.eyesDeal(); const Q = this.eyes_, R = Q.plan[Q.k]; Q.t += dt; Q.no += dt; const seen = hands.filter(h => !h.lost); Q.at = seen[0] ? { x: seen[0].l[8].x, y: seen[0].l[8].y } : null;
    const P = this.eyesPlace(), V = P.box && this.eyesView(P); if (V) for (const h of seen) { const f = h.l[8], B = P.box; if (f.x > B.x - 8 && f.x < B.x + B.w + 8 && f.y > B.y - 8 && f.y < B.y + B.h + 8) { Q.lens = { x: clamp((f.x - V.x) / V.k, 4, WIDE - 4), y: clamp((f.y - V.y) / V.k, V.top + 4, HIGH - 4) }; break; } }
    if (Q.phase === 'won') { if (Q.t > 4) { if (Q.k >= ROUNDS - 1) this.finish(); else { this.eyesDeal(); this.say('whoosh', .5); } } return; }
    if (!Q.told) { Q.told = true; this.eyesTalk(); } Q.idle += dt; if (Q.t < .8) return;
    if (R.kind === 'find') { if (Q.idle > 20) Q.late = true; const G = Q.S.goal, near = (this.touch || seen.length) && Math.hypot(Q.lens.x - G.x, Q.lens.y - G.y) < REACH; Q.stay = near ? Q.stay + dt : Math.max(0, Q.stay - dt * 2); if (Q.stay >= HOLD) this.eyesWin({ x: V.x + G.x * V.k, y: V.y + G.y * V.k }); return; }
    const over = (h, b) => Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y) < b.s * .5, spots = this.eyesSpots(); if (Q.lock >= 0 && !spots.some(b => b.i === Q.lock && seen.some(h => over(h, b)))) Q.lock = -1;
    for (const b of spots) { const on = Q.lock !== b.i && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.i]) Q.hold[b.i] = Math.max(0, Q.hold[b.i] - dt * 3); continue; } Q.hold[b.i] = this.touch ? 1 : (Q.hold[b.i] || 0) + dt / HOLD; if (Q.hold[b.i] < 1) continue; Q.hold = {}; Q.idle = 0;
      if (R.opts[b.i] === R.who) { this.eyesWin(b); return; } if (!this.touch) Q.lock = b.i; Q.wrong++; Q.no = 0; Q.bad = b.i; this.series = 0; this.say('miss', .6); return; }
  },
  eyesFact(i) { return `${T.eyesNames[i]}: ${T.eyesFacts[i]}`; },
  eyesWord() { const Q = this.eyes_, R = Q.plan[Q.k], w = T.eyesWords; if (Q.phase === 'won') return this.eyesFact(R.who); if (Q.no < 1.8) return w[FINDERS + 2]; if (R.kind === 'find') return w[R.who]; if (R.kind === 'pick') return Q.wrong ? this.eyesFact(R.who) : w[FINDERS + 1].replace('{a}', T.eyesNames[R.who]); return Q.wrong || this.mode.id === 'orta' && Q.t > 4 ? `? ${T.eyesFacts[R.who]}` : w[FINDERS]; },

  eyesPace(t) { const d = t - (this.eyesAt ?? t); this.eyesAt = t; return d; },

  // ---- çizim
  eyesDraw(x) {
    const Q = this.eyes_; if (!Q || this.over) return; const { U, W, H } = this, P = this.eyesPlace(), t = this.clock, cam = !this.touch, R = Q.plan[Q.k], won = Q.phase === 'won', hint = this.eyesHint(), enter = clamp(Q.t * 2.5 + (won ? 9 : 0), 0, 1);
    const txt = (v, X, Y, z, f, max, l = .22) => { x.font = `800 ${z}px ${FONT}`; const m = x.measureText(v).width || 1; if (m > max) x.font = `800 ${z * max / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (l) { x.strokeStyle = INK; x.lineWidth = z * l; x.strokeText(v, X, Y); } x.fillStyle = f; x.fillText(v, X, Y); }, ring = (X, Y, r, k, f, w) => { for (const [g, m] of [[INK, w * 1.7], [f, w]]) { x.beginPath(); x.arc(X, Y, r, -TAU / 4, -TAU / 4 + TAU * k); x.strokeStyle = g; x.lineWidth = m; x.stroke(); } };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.save(); x.globalAlpha *= cam ? .4 : 1; if (!this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a2a8c'); g.addColorStop(1, '#148a8f'); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.restore(); this.handsBehind?.(x);
    if (P.box) {
      const B = P.box, V = this.eyesView(P), L = Q.lens, rad = B.w * .02, lx = V.x + L.x * V.k, ly = V.y + L.y * V.k, lr = LENS * V.k * enter; x.save(); x.beginPath(); x.roundRect(B.x, B.y, B.w, B.h, rad); x.clip(); const scene = this.view?.scene?.world && this.view.scene, px = scene && Math.abs(x.getTransform().a) || 1;
      if (scene) x.drawImage(scene.world({ S: Q.S, who: R.who, lens: { ...L, r: LENS * enter }, top: V.top, w: B.w * px, h: B.h * px, t, dt: this.eyesPace(t) }), B.x, B.y, B.w, B.h); else { x.save(); x.translate(V.x, V.y); x.scale(V.k, V.k); drawWorld(x, Q.S, t); x.restore(); }
      if (lr > 1 && !scene) { x.save(); x.beginPath(); x.arc(lx, ly, lr, 0, TAU); x.clip(); x.translate(V.x, V.y); x.scale(V.k, V.k); drawEye(x, Q.S, R.who, L.x, L.y, t); x.restore(); } x.restore();
      x.beginPath(); x.roundRect(B.x, B.y, B.w, B.h, rad); x.strokeStyle = INK; x.lineWidth = U * .016; x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = U * .008; x.stroke();
      if (lr > 1) { x.save(); x.beginPath(); x.rect(B.x - U * .01, B.y - U * .01, B.w + U * .02, B.h + U * .02); x.clip(); const a = .8; const X = lx + Math.cos(a) * lr * 1.25, Y = ly + Math.sin(a) * lr * 1.25, wood = x.createLinearGradient(X - U * .01, Y + U * .01, X + U * .01, Y - U * .01), gold = x.createLinearGradient(lx - lr, ly - lr, lx + lr, ly + lr); for (const [k, v] of [[0, '#5a27b8'], [.45, '#8a4dff'], [.75, '#d3b8ff'], [1, '#8a4dff']]) wood.addColorStop(k, v); for (const [k, v] of [[0, '#fff3b8'], [.3, '#ffcb2e'], [.55, '#c98a12'], [.75, '#ffd95a'], [1, '#a86c08']]) gold.addColorStop(k, v); for (const [f, w] of [[INK, .034], [wood, .024]]) { x.beginPath(); x.moveTo(lx + Math.cos(a) * lr, ly + Math.sin(a) * lr); x.lineTo(lx + Math.cos(a) * lr * 1.5, ly + Math.sin(a) * lr * 1.5); x.strokeStyle = f; x.lineWidth = U * w; x.stroke(); } ring(lx, ly, lr, 1, gold, U * .014); if (Q.stay > 0 && !won) ring(lx, ly, lr, clamp(Q.stay / HOLD, 0, 1), '#3ed35c', U * .014); x.restore(); }
      if (R.kind === 'find' && (hint || won)) { const G = Q.S.goal; ring(V.x + G.x * V.k, V.y + G.y * V.k, (9 + Math.sin(t * 5) * 1.2) * V.k, 1, won ? '#3ed35c' : '#ffe14d', U * .009); }
    }
    if (P.who) { const z = P.who; x.beginPath(); x.arc(z.x, z.y, z.s * .5, 0, TAU); x.fillStyle = '#ffffff40'; x.fill(); const s = z.s * (.92 + (won ? Math.abs(Math.sin(t * 6)) * .1 : 0)); x.drawImage(sticker(BEASTS[R.who].art), z.x - s / 2, z.y - s / 2, s, s); }
    P.cells.forEach((p, i) => { const who = R.opts[i], right = who === R.who, gone = won && !right, k = clamp((Q.t - .15 - i * .08) * 4 + (won ? 9 : 0), 0, 1); if (!k) return; const bad = Q.bad === i && Q.no < .5 ? Math.sin(Q.no * 45) * p.s * .04 : 0, X = p.x + bad, Y = p.y, r = p.s * .48 * k, col = won && right ? '#3ed35c' : hint && right ? '#ffe14d' : Q.bad === i && Q.no < 1 ? '#ff5a6e' : '#ffffff'; x.save(); if (gone) x.globalAlpha *= .35;
      if (R.kind === 'pick') { const v = this.view?.scene?.pair && this.view.scene.pair(Q.each[i], who, i, P.cells.length, t); if (v) { x.save(); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.clip(); x.drawImage(v, X - r, Y - r, r * 2, r * 2); x.restore(); parting(x, X, Y, r); } else drawPair(x, Q.each[i], who, X, Y, r, t); } else { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = hint && right ? '#fff0a0' : '#e9fbff'; x.fill(); const s = r * 1.6, up = won && right ? Math.abs(Math.sin(t * 6)) * r * .12 : Math.sin(t * 2 + i) * r * .02; x.drawImage(sticker(BEASTS[who].art), X - s / 2, Y - s / 2 - up, s, s); }
      ring(X, Y, r, 1, col, p.s * .035); if (Q.hold[i]) ring(X, Y, r, clamp(Q.hold[i], 0, 1), '#ffcb2e', p.s * .05); x.restore(); });
    if (cam && Q.at && !won) ring(Q.at.x, Q.at.y, U * .022, 1, '#ffcb2e', U * .008);
    const o = P.dots; for (let i = 0; i < ROUNDS; i++) { const n = Q.done[i]; x.beginPath(); x.arc(o.x + (i - (ROUNDS - 1) / 2) * U * .055, o.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff70' : ['', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    txt(this.eyesWord(), P.text.x, P.text.y, P.text.z, won ? '#ffe14d' : Q.no < 1.8 ? '#ffd0d6' : '#fff', P.text.w); x.restore();
  },
});
