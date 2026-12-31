// Zaman yolcusu: zaman makinesi bir çağa gider, o çağa ait olmayan nesne yakalanıp geri gönderilir.
import { GAMES, Game, SPRITES, hasSprite, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, f) => a + (b - a) * f, pickOne = a => a[Math.floor(Math.random() * a.length)], mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
// Çağlar eskiden yeniye. Sırası dil dosyalarındaki timetripEras ile aynıdır. year: o çağın yılı (eksi: milattan önce).
export const ERAS = [
  { id: 'dino', year: -68e6, own: ['d-trex', 'd-uzun', 'd-zirh', 'yanardag'], sky: ['#ffb36b', '#ffe2a8'], land: '#6f9a3f' },
  { id: 'tas', year: -8000, own: ['mamut', 'ates', 'balta', 'magara'], sky: ['#8fc4e8', '#e6f2f5'], land: '#a9966b' },
  { id: 'misir', year: -2500, own: ['piramit', 'papirus', 'kayik', 'firavun'], sky: ['#59bdf0', '#ffeab5'], land: '#e8c477' },
  { id: 'roma', year: 100, own: ['tapinak', 's-amfora', 'migfer', 'kalkan'], sky: ['#6fb6ff', '#ffe3cf'], land: '#c9a27a' },
  { id: 'orta', year: 1200, own: ['kale', 'kilic', 's-tac', 'degirmen'], sky: ['#7fb0e0', '#dcebd2'], land: '#6da552' },
  { id: 'deniz', year: 1700, own: ['yelkenli', 'durbun', 'harita', 'gulle'], sky: ['#4fa8e8', '#d3f1ff'], land: '#2f86c0' },
  { id: 'buhar', year: 1900, own: ['lokomotif', 'gramofon', 'daktilo', 'bisiklet'], sky: ['#c9a784', '#f5e6cb'], land: '#8a6f58' }];
// Yanlış çağda yakalananlar: ilk görüldüğü yıl. Sırası timetripThings ile aynıdır.
export const FIRST = { ampul: 1879, araba: 1886, ucak: 1903, tv: 1926, telefon: 1973, uydu: 1957, laptop: 1981, lokomotif: 1804, gramofon: 1887, daktilo: 1874, bisiklet: 1885, durbun: 1608, piramit: -2600 };
const MODERN = ['ampul', 'araba', 'ucak', 'tv', 'telefon', 'uydu', 'laptop'], DINOS = ['d-trex', 'd-uzun', 'd-zirh'];
export const RULES = { kolay: { own: 3, odd: 1 }, orta: { own: 4, odd: 1 }, zor: { own: 4, odd: 2 } };
export const ROUNDS = 6, HOLD = .8;
// Bu çağa ait olmayanlar. Kolayda yalnızca bugünün eşyaları, ortada en az iki yüz yıl sonrası, zorda dinozorlar da vardır.
export function strangers(e, mode) { const y = ERAS[e].year, all = Object.keys(FIRST).filter(k => FIRST[k] > y && !ERAS[e].own.includes(k)); if (mode === 'kolay') return all.filter(k => MODERN.includes(k)); const far = all.filter(k => e > 5 || FIRST[k] - y > 90); return mode === 'zor' && e ? [...far, pickOne(DINOS)] : far; }
GAMES.push({ id: 'timetrip', icon: 'zaman', art: ['araba', 'uydu', 's-amfora', 's-tac', 'robot-sevinc', 'robot-merhaba', ...DINOS], behind: true, modes: Object.keys(RULES).map(id => ({ id, stars: [9, 13, 16] })) });
SPRITES.push('zaman');

// ---- nesneler, 100 birimlik kutuda, ortası 0,0.
let c; const ink = (w = 4) => { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); }, box = (x, y, w, h, f, r = 3, l = 4) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); if (l) ink(l); }, disc = (x, y, r, f, l = 4) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); if (l) ink(l); }, poly = (p, f, l = 4) => { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.closePath(); c.fillStyle = f; c.fill(); if (l) ink(l); }, line = (p, col = INK, l = 4) => { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.strokeStyle = col; c.lineWidth = l; c.stroke(); }, path = (d, f, l = 4) => { const p = new Path2D(d); c.fillStyle = f; if (f) c.fill(p); if (l) { c.strokeStyle = INK; c.lineWidth = l; c.stroke(p); } };
const DRAW = {
  yanardag() { path('M-6 -22 Q-20 -46 -34 -36 M8 -24 Q14 -46 32 -40', null, 0); for (const [x, y, r] of [[-14, -36, 9], [2, -42, 11], [17, -35, 8]]) disc(x, y, r, '#8d8798', 3); poly([[-46, 40], [-15, -22], [15, -22], [46, 40]], '#8a5a44'); path('M-15 -22 L15 -22 L20 -11 L12 4 L6 -8 L-1 18 L-8 -6 L-14 2 L-20 -11 Z', '#ff6a2b', 3); },
  mamut() { box(-30, 10, 13, 30, '#8a5a3a', 4); box(12, 10, 13, 30, '#8a5a3a', 4); path('M-40 14 Q-44 -26 -8 -28 Q8 -42 24 -30 Q42 -22 40 2 Q40 26 32 34 Q24 34 28 22 Q30 6 20 10 Q8 24 -34 22 Z', '#a8703f'); path('M22 12 Q24 32 44 26', null, 0); c.beginPath(); c.moveTo(20, 10); c.quadraticCurveTo(22, 34, 44, 22); for (const [k, w] of [[INK, 10], ['#fff8e6', 5]]) { c.strokeStyle = k; c.lineWidth = w; c.stroke(); } path('M2 -26 Q-12 -8 4 4 Q16 -6 10 -26 Z', '#8a5a3a', 3); disc(24, -12, 3.4, INK, 0); poly([[-36, 18], [-32, 30], [-26, 20], [-20, 31], [-13, 20], [-6, 31], [1, 19], [7, 27], [13, 14]], '#8a5a3a', 3); path('M8 -34 Q14 -46 20 -34 Q28 -44 28 -30', '#8a5a3a', 3); },
  ates() { c.save(); c.translate(0, 28); for (const a of [-.35, .35]) { c.save(); c.rotate(a); box(-34, -6, 68, 12, '#8a5a3a', 6); c.restore(); } c.restore(); path('M0 -44 Q30 -14 24 8 Q18 28 0 28 Q-18 28 -24 8 Q-26 -8 -12 -20 Q-10 -8 -4 -8 Q-8 -28 0 -44 Z', '#ff8a2b'); path('M2 -12 Q16 4 11 16 Q6 25 0 25 Q-9 25 -12 14 Q-12 6 -4 0 Q-2 6 2 4 Z', '#ffe14d', 0); },
  balta() { c.save(); c.rotate(.5); box(-6, -34, 12, 78, '#a8703f', 5); path('M-26 -38 Q0 -48 28 -34 Q34 -20 26 -8 Q0 -18 -24 -12 Q-32 -26 -26 -38 Z', '#a7afbd'); line([[-9, -34], [9, -12]], '#f3dcae', 4); line([[9, -34], [-9, -12]], '#f3dcae', 4); c.restore(); },
  magara() { path('M-46 38 Q-50 -34 -8 -38 Q46 -42 46 38 Z', '#a59a92'); path('M-30 38 Q-32 -18 0 -20 Q32 -18 30 38 Z', '#5a4a4a', 3); c.strokeStyle = '#ffb36b'; c.lineWidth = 4; c.stroke(new Path2D('M-14 12 L8 12 Q16 10 16 0 M-12 12 L-14 26 M4 12 L6 26 M16 0 L22 -5 M16 0 L11 -7')); },
  piramit() { disc(30, -28, 10, '#ffd83d', 3); poly([[-46, 36], [-4, -36], [42, 36]], '#f0c466'); poly([[-4, -36], [42, 36], [14, 36]], '#cf9a42', 3); for (const y of [-12, 10]) line([[-4 - (y + 36) * .56, y], [-4 + (y + 36) * .24, y]], '#a87730', 3); },
  papirus() { box(-28, -34, 56, 68, '#f7e3ad', 2); box(-35, -42, 70, 12, '#dcb871', 6); box(-35, 30, 70, 12, '#dcb871', 6); disc(-13, -15, 6, '#e5584a', 2.5); line([[4, -20], [18, -20], [18, -9]], '#2f6fe0', 4); poly([[-20, 10], [-12, -2], [-4, 10]], '#19a37a', 2.5); line([[4, 2], [10, -3], [15, 2], [20, -3]], INK, 3); line([[-18, 20], [18, 20]], INK, 3); },
  kayik() { box(-3, -40, 6, 56, '#8a5a3a', 2, 3); path('M3 -38 Q40 -20 3 6 Z', '#fff3d6'); path('M-46 -6 Q-36 30 0 30 Q36 30 46 -6 Q34 14 0 14 Q-34 14 -46 -6 Z', '#dba650'); for (const x of [-24, 0, 24]) line([[x, 15], [x, 28]], '#8a5a3a', 3); line([[-44, 40], [-30, 36], [-14, 40], [2, 36], [18, 40], [34, 36], [44, 40]], '#2f86d8', 5); },
  firavun() { path('M-22 -34 Q0 -48 22 -34 L40 30 L18 38 L-18 38 L-40 30 Z', '#ffcb2e'); for (const m of [-1, 1]) for (const y of [-14, 2, 18]) line([[m * (25 + (y + 14) * .2), y], [m * (30 + (y + 14) * .25), y + 7]], '#2f56c8', 5); path('M-17 -24 Q0 -30 17 -24 Q20 10 0 22 Q-20 10 -17 -24 Z', '#ffe08a', 3); for (const m of [-1, 1]) { disc(m * 7.5, -9, 3.6, INK, 0); line([[m * 3, -10], [m * 14, -9]], INK, 3); } line([[-5, 9], [5, 9]], INK, 3); box(-4, 22, 8, 17, '#2f56c8', 3, 3); },
  tapinak() { box(-44, 28, 88, 11, '#e9e2d6', 2); for (const x of [-38, -16, 6, 28]) box(x, -12, 10, 40, '#fffaf0', 2); box(-42, -20, 84, 9, '#e9e2d6', 2); poly([[-46, -20], [0, -44], [46, -20]], '#fffaf0'); disc(0, -28, 4.5, '#d8b27a', 3); },
  migfer() { path('M-34 -22 Q-20 -50 10 -46 Q36 -42 38 -14 L26 -10 Q22 -32 4 -32 Q-14 -32 -24 -14 Z', '#e5394a'); path('M-24 28 L-24 -8 Q-20 -32 4 -32 Q28 -32 28 -6 L28 34 L12 34 L12 6 L-4 6 Q-8 20 -24 28 Z', '#e0b04a'); line([[-20, -2], [24, -2]], '#a87a24', 4); },
  kalkan() { path('M-28 -40 Q0 -46 28 -40 L28 40 Q0 46 -28 40 Z', '#d8353f'); disc(0, 0, 10, '#ffcb2e'); for (const a of [0, 1, 2, 3]) { c.save(); c.rotate(a * TAU / 4 + TAU / 8); line([[14, 0], [27, 0]], '#ffcb2e', 6); c.restore(); } line([[-18, -30], [18, -30]], '#ffcb2e', 4); line([[-18, 30], [18, 30]], '#ffcb2e', 4); },
  kale() { for (const x of [-42, 20]) { box(x, -24, 22, 62, '#b9bfd0', 1); for (const d of [0, 8, 16]) box(x + d - 1, -32, 7, 9, '#b9bfd0', 1, 3); box(x + 8, -10, 6, 13, '#4a5068', 3, 2); } box(-20, -4, 40, 42, '#cdd2e0', 1); for (const x of [-18, -4, 10]) box(x, -12, 8, 9, '#cdd2e0', 1, 3); path('M-10 38 L-10 20 Q0 8 10 20 L10 38 Z', '#8a5a3a', 3); line([[-31, -32], [-31, -47]]); poly([[-31, -47], [-16, -42], [-31, -37]], '#ff4d6a', 3); line([[31, -32], [31, -47]]); poly([[31, -47], [46, -42], [31, -37]], '#4f8dff', 3); },
  kilic() { c.save(); c.rotate(.7); poly([[-7, 14], [-7, -36], [0, -48], [7, -36], [7, 14]], '#dfe6f3'); line([[0, -34], [0, 10]], '#9aa6bd', 3); box(-20, 13, 40, 8, '#ffcb2e', 4); box(-4.5, 21, 9, 18, '#8a5a3a', 3); disc(0, 42, 6, '#ff4d6a'); c.restore(); },
  degirmen() { poly([[-18, 40], [-12, -8], [12, -8], [18, 40]], '#f2e6d2'); path('M-14 -8 Q0 -28 14 -8 Z', '#c9553f'); box(-6, 22, 12, 18, '#8a5a3a', 2, 3); c.save(); c.translate(0, -12); c.rotate(.5); for (let i = 0; i < 4; i++) { c.rotate(TAU / 4); line([[0, 0], [0, -34]], INK, 4); box(1, -34, 10, 25, '#fff', 1, 3); } c.restore(); disc(0, -12, 4, '#ffcb2e', 3); },
  yelkenli() { line([[0, -44], [0, 18]], INK, 6); path('M-4 -38 Q-38 -24 -32 10 L-4 10 Z', '#fff'); path('M5 -34 Q36 -18 32 10 L5 10 Z', '#fff'); path('M-44 14 L44 14 Q38 38 22 38 L-24 38 Q-38 36 -44 14 Z', '#a8653a'); for (const x of [-20, 0, 20]) disc(x, 25, 4, '#ffe14d', 2.5); poly([[0, -46], [16, -42], [0, -37]], '#ff4d6a', 2.5); },
  durbun() { c.save(); c.rotate(-.5); box(-44, -8, 28, 16, '#8a5a3a', 3); box(-18, -11, 30, 22, '#b5793f', 3); box(10, -15, 32, 30, '#8a5a3a', 3); for (const [x, h] of [[-19, 24], [8, 30], [37, 34]]) box(x, -h / 2, 7, h, '#ffcb2e', 2, 3); c.restore(); },
  harita() { path('M-42 -30 L-14 -36 L14 -28 L42 -34 L40 30 L14 36 L-14 28 L-40 34 Z', '#f2d79a'); line([[-14, -35], [-14, 28]], '#c9a45f', 3); line([[14, -28], [14, 35]], '#c9a45f', 3); c.setLineDash([6, 6]); line([[-30, 18], [-20, -4], [0, 8], [16, -8]], '#8a5a3a', 4); c.setLineDash([]); line([[20, -18], [32, -6]], '#e5394a', 6); line([[32, -18], [20, -6]], '#e5394a', 6); },
  gulle() { c.save(); c.translate(-2, 4); c.rotate(-.3); path('M-34 -12 L36 -9 L36 9 L-34 12 Q-44 0 -34 -12 Z', '#4a5068'); box(32, -12, 9, 24, '#6a7190', 3); c.restore(); disc(-10, 24, 15, '#a8653a'); disc(-10, 24, 4, '#ffcb2e', 3); disc(26, 32, 7, '#2b2f40'); disc(40, 32, 6, '#2b2f40'); },
  lokomotif() { box(-42, -30, 28, 50, '#d8353f', 3); box(-36, -22, 16, 16, '#bfe6ff', 2, 3); box(-47, -36, 38, 8, '#3b3f55', 3); box(-14, -10, 52, 30, '#2f7a58', 8); box(16, -32, 12, 23, '#3b3f55', 2); box(12, -38, 20, 8, '#3b3f55', 2); box(-46, 17, 88, 8, '#ffcb2e', 2, 3); for (const [x, r] of [[-28, 13], [2, 10], [25, 10]]) { disc(x, 40 - r, r, '#e5584a'); disc(x, 40 - r, 3, INK, 0); } for (const [x, y, r] of [[34, -42, 5], [43, -46, 4]]) disc(x, y, r, '#fff', 2.5); },
  gramofon() { box(-32, 14, 64, 26, '#a8653a', 4); c.beginPath(); c.ellipse(0, 12, 28, 7, 0, 0, TAU); c.fillStyle = '#2b2f40'; c.fill(); ink(3); path('M12 10 Q22 -4 6 -12', null, 5); path('M8 -10 Q-10 -14 -40 -8 Q-34 -40 -6 -46 Q-2 -22 12 -14 Z', '#ffcb2e'); path('M-40 -8 Q-44 -30 -6 -46', null, 7); line([[32, 26], [42, 26], [42, 18]], INK, 5); },
  daktilo() { box(-20, -42, 40, 28, '#fff', 2); for (const y of [-34, -26]) line([[-12, y], [12, y]], '#9aa6bd', 3); box(-38, -20, 76, 11, '#3b3f55', 5); poly([[-30, -10], [30, -10], [42, 36], [-42, 36]], '#4f6f8f'); for (let r = 0; r < 3; r++) for (let i = 0; i < 5 + r; i++) disc((i - (4 + r) / 2) * 10.5, 2 + r * 12, 4, '#fff3d6', 2.5); },
  bisiklet() { for (const x of [-25, 25]) { disc(x, 18, 19, '#ffffff30', 5); disc(x, 18, 3, INK, 0); } for (const [k, w] of [[INK, 9], ['#e5394a', 4.5]]) { line([[-25, 18], [-12, -14], [17, -14], [0, 18], [-25, 18]], k, w); line([[-14, -20], [0, 18]], k, w); line([[25, 18], [15, -26]], k, w); } line([[15, -26], [27, -30]], INK, 6); line([[-23, -22], [-6, -22]], INK, 8); },
  ampul() { path('M-14 14 Q-14 4 -22 -4 Q-34 -22 -20 -36 Q0 -50 20 -36 Q34 -22 22 -4 Q14 4 14 14 Z', '#ffe66b'); path('M-8 12 L-8 -10 L0 -2 L8 -10 L8 12', null, 3); box(-14, 14, 28, 20, '#aab4c8', 4); line([[-13, 21], [13, 21]], INK, 3); line([[-13, 28], [13, 28]], INK, 3); box(-7, 34, 14, 7, '#4a5068', 3, 3); },
  ucak() { path('M-44 2 L-46 -22 L-34 -22 L-22 -6 L24 -10 Q44 -8 46 2 Q44 12 24 12 L-26 12 Z', '#ffffff'); path('M-6 4 L12 4 L-8 34 L-20 34 Z', '#4f8dff'); path('M0 -8 L12 -9 L0 -26 L-9 -26 Z', '#4f8dff', 3); for (const x of [-10, 2, 14]) disc(x, -2, 3, '#7cd0ff', 2); path('M28 -8 Q40 -6 42 0 L28 0 Z', '#7cd0ff', 2.5); },
  tv() { line([[-14, -26], [-26, -44]], INK, 4); line([[-6, -26], [10, -44]], INK, 4); box(-42, -28, 84, 60, '#b5703a', 8); box(-35, -21, 54, 46, '#8fe0ff', 8, 3); path('M-26 16 Q-8 -14 10 16 Z', '#3ed35c', 2.5); disc(4, -10, 5, '#ffe14d', 2.5); disc(30, -10, 5, '#fff', 3); disc(30, 6, 5, '#fff', 3); line([[-26, 34], [-30, 42]], INK, 6); line([[26, 34], [30, 42]], INK, 6); },
  telefon() { box(-22, -44, 44, 88, '#2b2350', 9); box(-17, -35, 34, 66, '#6fc8ff', 3, 2.5); for (let i = 0; i < 6; i++) box(-13 + i % 3 * 10, -29 + Math.floor(i / 3) * 12, 7, 8, ['#ff5a6e', '#ffcb2e', '#3ed35c', '#fff', '#c04dff', '#ff9d3d'][i], 2, 0); disc(0, 37, 3, '#fff', 0); },
  laptop() { box(-32, -34, 64, 48, '#3b4358', 5); box(-26, -28, 52, 36, '#6fd3f7', 2, 2.5); line([[-18, -16], [2, -16]], '#fff', 4); line([[-18, -6], [14, -6]], '#fff', 4); poly([[-32, 16], [32, 16], [46, 34], [-46, 34]], '#c9cfe6'); line([[-26, 22], [26, 22]], '#6a7190', 4); line([[-10, 29], [10, 29]], '#6a7190', 4); },
};
export const DRAWN = new Set(Object.keys(DRAW));
// Yalnızca ekrandaki eşyaları indir. Resim gelene kadar veya yüklenemezse
// eski çizimi göster. Vitrin ve kapak üreticisi drawThing kullanmayı sürdürür.
function drawGameThing(ctx, id, x, y, size) {
  if (DRAW[id]) {
    const key = 'zaman/' + id;
    const image = sticker(key);
    if (hasSprite(key)) {
      ctx.drawImage(image, x - size * .58, y - size * .58, size * 1.16, size * 1.16);
      return;
    }
  }
  drawThing(ctx, id, x, y, size);
}

export function drawThing(ctx, id, X, Y, s, spr = sticker) { if (!DRAW[id]) { const im = spr(id); if (im) ctx.drawImage(im, X - s * .52, Y - s * .52, s * 1.04, s * 1.04); return; } c = ctx; c.save(); c.translate(X, Y); c.scale(s / 100, s / 100); c.lineCap = c.lineJoin = 'round'; DRAW[id](); c.restore(); }
// Zaman kapısı: dönen sarmal ve saat.
export function drawGate(x, X, Y, s, t, fast = 0) {
  x.save(); x.translate(X, Y); x.scale(s / 100, s / 100); x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, 46, 0, TAU); const g = x.createRadialGradient(0, 0, 4, 0, 0, 46); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#7fe9ff'); g.addColorStop(1, '#6a35d8'); x.fillStyle = g; x.fill(); for (let k = 0; k < 3; k++) { x.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * 4 + k * TAU / 3 - t * (1.2 + fast * 6), r = 6 + i * 1.5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.strokeStyle = '#ffffff90'; x.lineWidth = 4; x.stroke(); }
  x.beginPath(); x.arc(0, 0, 46, 0, TAU); x.strokeStyle = INK; x.lineWidth = 11; x.stroke(); x.strokeStyle = '#ffcb2e'; x.lineWidth = 6; x.stroke(); for (let i = 0; i < 12; i++) { x.save(); x.rotate(i * TAU / 12); x.beginPath(); x.moveTo(0, -44); x.lineTo(0, -48); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); x.restore(); } x.restore();
}

Object.assign(Game.prototype, {
  timetripPlace() {
    const { U, W, H } = this, n = this.timetrip_?.items.length ?? 6, tall = H > W, slim = H > W * 1.5, cols = n > 4 && !slim ? 3 : 2, rows = Math.ceil(n / cols), P = tall
      ? { text: { x: W * .5, y: U * (slim ? .55 : .445), z: U * .046, w: W * .94 }, dots: { x: W * .5, y: U * (slim ? .45 : .38) }, gate: { x: W * .16, y: H - U * (slim ? .15 : .125), s: U * (slim ? .22 : .18) }, l: W * .03, r: W * .97, top: U * (slim ? .61 : .49), low: H - U * (slim ? .29 : .23) }
      : { text: { x: W * .4, y: H * .2, z: H * .05, w: W * .44 }, dots: { x: W * .4, y: H * .085 }, gate: { x: W * .11, y: H * .6, s: Math.min(H * .34, W * .19) }, l: W * .23, r: W * .9, top: H * .29, low: H * .885 };
    const cw = (P.r - P.l) / cols, ch = (P.low - P.top) / rows, s = Math.min(cw * .94, ch * .92, U * .44); return { ...P, s, cells: Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), k = Math.min(cols, n - r * cols); return { x: (P.l + P.r) / 2 + (i % cols - (k - 1) / 2) * Math.min(cw, s * 1.5), y: P.top + (r + .5) * ch, s }; }) };
  },
  timetripSpots() { const Q = this.timetrip_; if (!Q || Q.phase !== 'plan') return []; return this.timetripPlace().cells.map((p, i) => ({ ...p, i })).filter(p => !Q.got.includes(p.i)); },
  timetripDeal() { const o = this.timetrip_, k = (o?.k ?? -1) + 1, list = o?.list || mixed(ERAS.map((_, i) => i)).slice(0, ROUNDS), R = RULES[this.mode.id], e = list[k], used = o?.used || [], all = strangers(e, this.mode.id), fresh = all.filter(v => !used.includes(v)), odd = mixed(fresh.length >= R.odd ? fresh : all).slice(0, R.odd), own = mixed(ERAS[e].own).slice(0, R.own), items = mixed([...odd, ...own]); this.timetrip_ = { k, list, e, odd, items, used: [...used, ...odd], got: [], hold: {}, lock: -1, wrong: 0, no: 9, bad: -1, idle: 0, fly: null, fact: null, told: 9, phase: 'plan', t: 0, at: null, done: o?.done || [] }; },
  timetripStars() { return Math.max(1, 3 - this.timetrip_.wrong); },
  timetripHint() { const Q = this.timetrip_; return Q.phase === 'plan' && (Q.wrong >= 2 || Q.idle > 18); },
  timetrip(dt, hands) {
    this.stars = this.mode.stars; if (!this.timetrip_) this.timetripDeal(); const Q = this.timetrip_; Q.t += dt; Q.no += dt; Q.told += dt; if (Q.fly && (Q.fly.t += dt) > .8) Q.fly = null; const seen = hands.filter(h => !h.lost); Q.at = seen[0] ? { x: seen[0].l[8].x, y: seen[0].l[8].y } : null;
    if (Q.phase === 'won') { if (Q.t > 3) { if (Q.k >= ROUNDS - 1) this.finish(); else { this.timetripDeal(); this.say('whoosh', .5); } } return; }
    Q.idle += dt; if (Q.t < 1) return; const over = (h, b) => Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y) < b.s * .5, spots = this.timetripSpots(); if (Q.lock >= 0 && !spots.some(b => b.i === Q.lock && seen.some(h => over(h, b)))) Q.lock = -1;
    for (const b of spots) { const on = Q.lock !== b.i && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.i]) Q.hold[b.i] = Math.max(0, Q.hold[b.i] - dt * 3); continue; } Q.hold[b.i] = this.touch ? 1 : (Q.hold[b.i] || 0) + dt / HOLD; if (Q.hold[b.i] < 1) continue; Q.hold = {}; Q.idle = 0; const id = Q.items[b.i];
      if (!Q.odd.includes(id)) { if (!this.touch) Q.lock = b.i; Q.wrong++; Q.no = 0; Q.told = 9; Q.bad = b.i; this.series = 0; this.say('miss', .6); return; }
      Q.got.push(b.i); Object.assign(Q, { fly: { id, x: b.x, y: b.y, s: b.s, t: 0 }, fact: id, told: 0, no: 9 }); this.say('whoosh', .7); if (Q.got.length < Q.odd.length) return;
      const n = this.timetripStars(); Object.assign(Q, { phase: 'won', t: 0, n }); Q.done[Q.k] = n; if (n === 3) { this.bestSeries = Math.max(this.bestSeries, ++this.series); this.confetti(); } this.gain(n, b.x, b.y); this.say('star'); return; }
  },
  // Yakalanan nesnenin yılı.
  timetripFact(id) { const w = T.timetripWords, y = FIRST[id]; if (y === undefined) return w[4]; const name = T.timetripThings[Object.keys(FIRST).indexOf(id)]; return y > 0 ? w[2].replace('{x}', name).replace('{y}', y) : w[3].replace('{x}', name).replace('{y}', (Math.round((2026 - y) / 100) * 100).toLocaleString(globalThis.document?.documentElement?.lang || 'tr')); },
  timetripWord() { const Q = this.timetrip_, w = T.timetripWords; if (Q.fact && Q.told < 3.2) return this.timetripFact(Q.fact); if (Q.no < 2) return w[5]; return w[Q.odd.length > 1 ? 1 : 0].replace('{e}', T.timetripEras[Q.e]); },

  // ---- çizim
  timetripDraw(x) {
    const Q = this.timetrip_; if (!Q || this.over) return; const { U, W, H } = this, P = this.timetripPlace(), t = this.clock, cam = !this.touch, E = ERAS[Q.e], won = Q.phase === 'won', hint = this.timetripHint();
    const txt = (v, X, Y, z, f, max, l = .22) => { x.font = `800 ${z}px ${FONT}`; const m = x.measureText(v).width || 1; if (m > max) x.font = `800 ${z * max / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (l) { x.strokeStyle = INK; x.lineWidth = z * l; x.strokeText(v, X, Y); } x.fillStyle = f; x.fillText(v, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; if (!this.view?.fon) { x.save(); x.globalAlpha *= cam ? .38 : 1; const g = x.createLinearGradient(0, 0, 0, H * .8); g.addColorStop(0, E.sky[0]); g.addColorStop(1, E.sky[1]); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = E.land; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 20; i++) x.lineTo(W * i / 20, H * .78 + Math.sin(i * .8 + Q.e * 2) * H * .022); x.lineTo(W, H); x.closePath(); x.fill(); x.restore(); } this.handsBehind?.(x);
    const G = P.gate; drawGate(x, G.x, G.y, G.s, t, Q.fly ? 1 : 0); if (W > H) { const z = G.s * .62; x.drawImage(sticker(won ? 'robot-sevinc' : 'robot-merhaba'), G.x - z / 2, G.y - z / 2 + Math.sin(t * 2.5) * z * .04, z, z); }
    P.cells.forEach((p, i) => { if (Q.got.includes(i)) return; const id = Q.items[i], bad = Q.bad === i && Q.no < .5 ? Math.sin(Q.no * 45) * p.s * .04 : 0, glow = hint && Q.odd.includes(id), held = Q.hold[i] || 0, k = clamp((Q.t - .45 - i * .07) * 4 + (won ? 9 : 0), 0, 1), X = p.x + bad, Y = p.y + Math.sin(t * 1.7 + i * 1.9) * p.s * .015; if (!k) return; x.beginPath(); x.arc(X, Y, p.s * .5 * k, 0, TAU); x.fillStyle = glow ? '#ffe14dc0' : Q.bad === i && Q.no < 1 ? '#ff8f9dc0' : '#ffffff8c'; x.fill(); x.strokeStyle = glow ? '#ffcb2e' : Q.bad === i && Q.no < 1 ? '#ff5a6e' : '#ffffffd0'; x.lineWidth = p.s * .025; x.stroke(); drawGameThing(x, id, X, Y, p.s * .76 * k); if (held) { x.beginPath(); x.arc(X, Y, p.s * .48, -TAU / 4, -TAU / 4 + TAU * held); for (const [f, w] of [[INK, .08], ['#ffcb2e', .05]]) { x.strokeStyle = f; x.lineWidth = p.s * w; x.stroke(); } } });
    if (Q.fly) { const f = Q.fly, k = clamp(f.t / .8, 0, 1), e = k * k, a = (1 - k) * Math.sin(k * 9) * f.s * .3; x.save(); x.translate(mix(f.x, G.x, e), mix(f.y, G.y, e) + a); x.rotate(k * 6); drawGameThing(x, f.id, 0, 0, f.s * .76 * (1 - e * .85)); x.restore(); }
    // Yeni çağa geçerken zaman kapısı ekranı kaplar.
    if (Q.t < .9 && !won) { const k = Q.t / .9, r = Math.hypot(W, H) * .62 * (1 - k); if (r > 2) { x.save(); x.beginPath(); x.arc(W / 2, H * .55, r, 0, TAU); x.clip(); drawGate(x, W / 2, H * .55, Math.max(W, H) * 1.5, t, 1); x.restore(); } }
    if (cam && Q.at && !won) for (const [f, w] of [[INK, .014], ['#ffcb2e', .008]]) { x.beginPath(); x.arc(Q.at.x, Q.at.y, U * .03, 0, TAU); x.strokeStyle = f; x.lineWidth = U * w; x.stroke(); }
    const o = P.dots; for (let i = 0; i < ROUNDS; i++) { const n = Q.done[i]; x.beginPath(); x.arc(o.x + (i - (ROUNDS - 1) / 2) * U * .055, o.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff70' : ['', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    txt(this.timetripWord(), P.text.x, P.text.y, P.text.z, Q.fact && Q.told < 3.2 ? '#ffe14d' : Q.no < 2 ? '#ffd0d6' : '#fff', P.text.w); x.restore();
  },
});
