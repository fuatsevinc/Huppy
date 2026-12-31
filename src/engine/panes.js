// Sayı penceresi: taş duvardaki yuvarlak vitray pencerenin buzlu camlarında karışık sayılar durur. Sırası gelen sayı bulununca camı renklenir, hepsi bulununca gizli resim ortaya çıkar.
// Camlar her oyunda baştan bölünür. Kurallar ve ölçüler birim dairede (yarıçap 1) tutulur. Üç boyutlu oda panes3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES } from './games.js';
import './more.js';   // stop() orada tanımlı, burada genişletilir
import './hogs.js';
import './pour.js';
import { boardText } from './checkers.js';
import { hush, speak } from './speak.js';
import { fill, T } from '../i18n/oyun.js';
import { pixel } from './shield.js';

// Yan ekranda sağ üstteki sayfa düğmelerinin kapladığı yer, gerçek pikselle (en uzunu Hollandaca). Yazı buraya girmez.
const BAR = 305;
const TAU = Math.PI * 2, INK = '#15235c', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const FOUND = 10, HELPED = 5, QUICK = 5, HOLD = .6, SLIP = 1.1;
// rounds: pencerelerdeki cam sayısı, cam: kamerada (parmak ucu daha kaba olduğu için camlar büyük). quick: bu süreden önce bulunan sayı fazladan puan getirir (0: süre yok). say: bulunan sayı sesli okunur. steps: kaçar kaçar sayılacağı.
export const GAMES_OF = {
  kolay: { rounds: [10, 15], cam: [10, 15], quick: 0, say: true, calm: true, stars: [120, 190, 240] },
  klasik: { rounds: [20, 30], cam: [18, 27], quick: 6, stars: [250, 430, 560] },
  usta: { rounds: [60], cam: [45], quick: 7, stars: [300, 520, 680] },
  ritmik: { rounds: [12, 15, 18], cam: [12, 14, 16], quick: 7, say: true, steps: [2, 5, 3], stars: [220, 380, 500] },
};
GAMES.push({ id: 'panes', icon: 'sayi-penceresi', art: [], front: true, load: root => import('./panes3d.js').then(m => m.open(root)), modes: Object.keys(GAMES_OF).map(id => ({ id, stars: GAMES_OF[id].stars, ...(id === 'ritmik' ? { how: 'panesSteps' } : {}) })) });
SPRITES.push('sayi-penceresi');

// ---- camların bölünmesi
const RIM = 72, disc = Array.from({ length: RIM }, (_, i) => [Math.cos(i / RIM * TAU), Math.sin(i / RIM * TAU)]);
// Çokgenin, a noktasına b'den yakın olan yanı.
function half(P, a, b) { const nx = b[0] - a[0], ny = b[1] - a[1], c = (b[0] ** 2 + b[1] ** 2 - a[0] ** 2 - a[1] ** 2) / 2, f = p => p[0] * nx + p[1] * ny - c, out = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], u = f(p), v = f(q); if (u <= 0) out.push(p); if (u < 0 && v > 0 || u > 0 && v < 0) { const t = u / (u - v); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return out; }
const cells = S => S.map((a, i) => S.reduce((P, b, j) => i === j ? P : half(P, a, b), disc));
export function area(P) { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; }
function middle(P) { let x = 0, y = 0, s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], k = p[0] * q[1] - q[0] * p[1]; s += k; x += (p[0] + q[0]) * k; y += (p[1] + q[1]) * k; } return [x / s / 3, y / s / 3]; }
// Noktanın çokgenin kenarına uzaklığı; içerideyse artı, dışarıdaysa eksi.
export function inside(P, x, y) { let d = 1e9; for (let i = 0; i < P.length; i++) { const [a, b] = P[i], [c, e] = P[(i + 1) % P.length], l = Math.hypot(c - a, e - b); if (l > 1e-9) d = Math.min(d, ((c - a) * (y - b) - (e - b) * (x - a)) / l); } return d; }
// Sayının yazılacağı yer: camın içine sığan en büyük dairenin ortası.
function seat(P) { let [x, y] = middle(P), d = inside(P, x, y); for (let s = .06; s > .002; s *= .6) for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) { const X = x + Math.cos(i / 12 * TAU) * s, Y = y + Math.sin(i / 12 * TAU) * s, D = inside(P, X, Y); if (D > d) { x = X; y = Y; d = D; } } return { x, y, r: d }; }
// n cam: hiçbiri sayıya dar gelmesin diye en uygun bölünme seçilir.
export function split(n, rnd = Math.random) {
  let best = null; for (let t = 0; t < 14; t++) {
    let S = Array.from({ length: n }, () => { const a = rnd() * TAU, r = Math.sqrt(rnd()) * .96; return [Math.cos(a) * r, Math.sin(a) * r]; }), C; const soft = 3 + (t / 3 | 0); for (let k = 0; k < soft; k++) S = cells(S).map((P, i) => P.length > 2 ? middle(P) : S[i]); C = cells(S); if (C.some(P => P.length < 3)) continue;
    const list = C.map(P => ({ P, ...seat(P) })), low = Math.min(...list.map(c => c.r)) * Math.sqrt(n); if (!best || low > best.low) best = { list, low }; if (low > .56) break;
  }
  return best.list;
}
const mix = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---- gizli resimler: birim dairede, saydam boyayla. Pencere açılınca bir kez dokuya çizilir.
const LEAD = '#1d1a2c';
const kit = x => { const go = (c, w = .022) => { x.fillStyle = c; x.fill(); if (w) { x.lineWidth = w; x.strokeStyle = LEAD; x.stroke(); } }, o = (X, Y, a, b, c, r = 0, w) => { x.beginPath(); x.ellipse(X, Y, a, b, r, 0, TAU); go(c, w); }, p = (L, c, w) => { x.beginPath(); L.forEach(q => q.length === 2 ? x[q === L[0] ? 'moveTo' : 'lineTo'](...q) : q.length === 4 ? x.quadraticCurveTo(...q) : x.bezierCurveTo(...q)); x.closePath(); go(c, w); }, rays = (X, Y, L, n = L.length * 4) => { for (let i = 0; i < n; i++) { x.beginPath(); x.moveTo(X, Y); x.arc(X, Y, 2.6, i / n * TAU, (i + 1) / n * TAU); x.closePath(); go(L[i % L.length], .012); } }; return { o, p, rays }; };
const eye = (o, X, Y, r) => { o(X, Y, r, r, '#fff', 0, .014); o(X + r * .15, Y + r * .1, r * .55, r * .55, '#17131f', 0, 0); o(X + r * .3, Y - r * .12, r * .18, r * .18, '#fff', 0, 0); };
export const PICTURES = {
  robot(x) {
    const { o, p, rays } = kit(x); rays(0, .1, ['#ff9f2e', '#ffc93c', '#ff7a4d', '#ffd95e'], 20); p([[-1.2, .62], [-.4, .46, .3, .66], [.8, .5, 1.2, .62], [1.2, 1.2], [-1.2, 1.2]], '#3fae5a'); for (const s of [-1, 1]) { p([[s * .42, .34], [s * .74, .26, s * .72, -.10], [s * .60, -.14], [s * .58, .10, s * .36, .16]], '#19b7b0'); o(s * .67, -.18, .10, .10, '#f4fbff'); } o(0, .44, .40, .36, '#f4fbff'); o(0, .46, .17, .15, '#19b7b0'); p([[0, .54], [-.13, .42, -.06, .34, 0, .42], [.06, .34, .13, .42, 0, .54]], '#ff5a7a', .012); for (const s of [-1, 1]) o(s * .54, -.24, .10, .16, '#19b7b0'); p([[-.52, -.22], [-.54, -.62, -.24, -.70, 0, -.70], [.24, -.70, .54, -.62, .52, -.22], [.50, .10, .24, .14, 0, .14], [-.24, .14, -.50, .10, -.52, -.22]], '#f4fbff'); p([[-.40, -.24], [-.40, -.50, -.20, -.52, 0, -.52], [.20, -.52, .40, -.50, .40, -.24], [.40, .0, .2, .02, 0, .02], [-.2, .02, -.40, .0, -.40, -.24]], '#1a2140'); for (const s of [-1, 1]) o(s * .17, -.27, .075, .105, '#4ff2ff', 0, 0); x.beginPath(); x.arc(0, -.17, .12, .5, Math.PI - .5); x.lineWidth = .035; x.lineCap = 'round'; x.strokeStyle = '#4ff2ff'; x.stroke(); p([[-.02, -.70], [-.02, -.84], [.02, -.84], [.02, -.70]], '#8aa0b8'); o(0, -.87, .065, .065, '#ff5a7a');
  },
  kelebek(x) {
    const { o, p, rays } = kit(x); rays(0, 0, ['#7fd4ff', '#a5e3ff', '#5cc1f5', '#c5eeff'], 20); p([[-1.2, .66], [-.2, .5, 1.2, .72], [1.2, 1.2], [-1.2, 1.2]], '#57bf5f'); for (const s of [-1, 1]) { p([[0, -.06], [s * .20, -.70, s * .84, -.78, s * .82, -.30], [s * .80, .06, s * .30, .10, 0, .06]], '#ff5fa2'); p([[s * .16, -.16], [s * .30, -.54, s * .66, -.60, s * .66, -.30], [s * .62, -.08, s * .34, -.06, s * .16, -.16]], '#ffb238'); o(s * .52, -.36, .10, .10, '#fff3b0'); p([[0, .04], [s * .40, .02, s * .72, .24, s * .56, .52], [s * .38, .76, s * .10, .46, 0, .16]], '#8a5cff'); o(s * .36, .34, .13, .12, '#5fe0d0'); o(s * .36, .34, .05, .05, '#fff3b0', 0, .01); x.beginPath(); x.moveTo(s * .03, -.32); x.quadraticCurveTo(s * .08, -.62, s * .24, -.68); x.lineWidth = .026; x.stroke(); o(s * .25, -.69, .036, .036, '#ffb238', 0, .012); } o(0, .10, .075, .36, '#5a3a2a'); o(0, -.28, .11, .11, '#7a5238'); eye(o, -.04, -.30, .032); eye(o, .045, -.30, .032);
  },
  balik(x) {
    const { o, p, rays } = kit(x); rays(-.2, -1.5, ['#1f7fd6', '#2f9be8', '#1668bd', '#46b4f2'], 24); p([[-1.2, .70], [-.5, .56, .1, .72], [.7, .84, 1.2, .62], [1.2, 1.2], [-1.2, 1.2]], '#f0cf80'); for (const [X, c] of [[-.72, '#2fae6a'], [.70, '#ff6f91'], [.86, '#ff9a5a']]) p([[X - .06, .80], [X - .20, .50, X + .06, .46, X - .06, .14], [X + .16, .40, X + .02, .54, X + .08, .80]], c); p([[-.44, .02], [-.86, -.44], [-.70, .02], [-.86, .46]], '#ffb02e'); p([[-.10, -.34], [.10, -.70, .34, -.56], [.36, -.30]], '#ffb02e'); p([[-.06, .36], [.02, .60, .26, .56], [.22, .34]], '#ffb02e'); p([[-.52, .02], [-.30, -.46, .40, -.52, .66, .0], [.40, .50, -.30, .48, -.52, .02]], '#ff6a2b'); for (const [a, w] of [[.18, .13], [-.16, .11]]) p([[a, -.38 + (a < 0) * .06], [a + .10, .0, a, .38 - (a < 0) * .06], [a - w, .34 - (a < 0) * .06], [a - w + .10, .0, a - w, -.34 + (a < 0) * .06]], '#fff7ea'); eye(o, .42, -.10, .085); x.beginPath(); x.arc(.52, .06, .10, .4, 2.2); x.lineWidth = .025; x.stroke(); p([[.02, .06], [-.20, .14, -.16, .28], [.02, .26, .10, .12]], '#ffb02e'); for (const [X, Y, r] of [[.78, -.24, .055], [.70, -.42, .04], [.82, -.52, .028]]) o(X, Y, r, r, '#c9f1ff', 0, .012);
  },
  balon(x) {
    const { o, p, rays } = kit(x); rays(.62, -.62, ['#8fdcff', '#b7ebff', '#74cdf8'], 21); o(.62, -.62, .20, .20, '#ffd43b'); p([[-1.2, .50], [-.7, .26, -.2, .52], [.4, .22, 1.2, .56], [1.2, 1.2], [-1.2, 1.2]], '#5cbf62'); p([[-1.2, .78], [-.3, .56, .4, .78], [.8, .66, 1.2, .76], [1.2, 1.2], [-1.2, 1.2]], '#2f9d58'); for (const [X, Y] of [[-.70, -.40], [.66, -.06]]) { p([[X - .22, Y + .06], [X - .24, Y - .08, X - .10, Y - .06], [X - .02, Y - .20, X + .10, Y - .08], [X + .26, Y - .08, X + .22, Y + .06]], '#ffffff'); } const X = [-.50, -.34, -.12, .12, .34, .50], c = ['#ff4d5e', '#ffc93c', '#29b6a6', '#8a5cff', '#ff8a3c']; for (let i = 0; i < 5; i++) { const a = X[i], b = X[i + 1]; p([[0, -.80], [a * 1.5, -.80, a * 1.7, -.10, a * .28, .26], [b * .28, .26], [b * 1.7, -.10, b * 1.5, -.80, 0, -.80]], c[i]); } x.lineWidth = .016; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .13, .26); x.lineTo(s * .10, .46); x.stroke(); } p([[-.14, .44], [.14, .44], [.11, .64], [-.11, .64]], '#b9773a');
  },
  cicek(x) {
    const { o, p, rays } = kit(x); rays(0, -.12, ['#b9a3ff', '#d3c4ff', '#a288f5'], 21); p([[-1.2, .70], [0, .52, 1.2, .72], [1.2, 1.2], [-1.2, 1.2]], '#4db35c'); p([[-.035, .2], [-.06, .6, -.02, 1.1], [.06, 1.1], [.02, .6, .035, .2]], '#2b8f47'); for (const s of [-1, 1]) p([[0, .66], [s * .20, .34, s * .54, .40], [s * .46, .70, 0, .74]], '#43b95c'); for (let i = 0; i < 9; i++) { x.save(); x.translate(0, -.14); x.rotate(i / 9 * TAU); p([[0, -.18], [-.26, -.40, -.12, -.70, 0, -.70], [.12, -.70, .26, -.40, 0, -.18]], ['#ff5f8f', '#ff8a4d', '#ffc43c'][i % 3]); x.restore(); } o(0, -.14, .23, .23, '#7a4a22'); o(0, -.14, .15, .15, '#ffd65a', 0, .014); x.save(); x.translate(.60, .34); for (const s of [-1, 1]) o(-.02, -.09, .06, .11, '#dff6ff', s * .5, .012); o(0, 0, .13, .085, '#ffc93c', 0, .016); for (const d of [-.05, .03]) { x.beginPath(); x.moveTo(d, -.08); x.lineTo(d, .08); x.lineWidth = .03; x.stroke(); } eye(o, .09, -.02, .022); x.restore();
  },
  roket(x) {
    const { o, p, rays } = kit(x); rays(.3, .5, ['#3a39a6', '#4c4cc6', '#313092', '#6060dc'], 24); o(-.60, -.50, .22, .22, '#ff9f5a'); x.save(); x.translate(-.60, -.50); x.rotate(-.35); x.beginPath(); x.ellipse(0, 0, .36, .09, 0, .15, Math.PI - .15); x.lineWidth = .045; x.strokeStyle = '#ffe08a'; x.stroke(); x.restore(); o(.95, .85, .52, .52, '#d7e2f2'); o(.72, .72, .09, .09, '#aebfd6', 0, .012); for (const [X, Y, r] of [[.52, -.62, .07], [-.30, -.82, .045], [-.82, .10, .055], [.80, -.18, .05], [-.52, .70, .06], [.22, .82, .045]]) p(Array.from({ length: 10 }, (_, i) => [X + Math.sin(i * TAU / 10) * r * (i % 2 ? .45 : 1), Y - Math.cos(i * TAU / 10) * r * (i % 2 ? .45 : 1)]), '#ffe36b', .012); x.save(); x.translate(.02, .02); x.rotate(.5); p([[-.14, .42], [-.20, .66, 0, .92], [.20, .66, .14, .42]], '#ff8a2a'); p([[-.07, .42], [-.09, .58, 0, .72], [.09, .58, .07, .42]], '#ffe36b', .014); for (const s of [-1, 1]) p([[s * .20, .08], [s * .46, .26, s * .40, .54], [s * .16, .42]], '#ff4d6d'); p([[0, -.72], [-.32, -.42, -.26, .20, -.17, .44], [.17, .44], [.26, .20, .32, -.42, 0, -.72]], '#f5f9ff'); p([[0, -.72], [-.15, -.58, -.19, -.44], [.19, -.44], [.15, -.58, 0, -.72]], '#ff4d6d'); o(0, -.18, .125, .125, '#43d3ff'); o(0, .16, .07, .07, '#ffc93c'); x.restore();
  },
  baykus(x) {
    const { o, p, rays } = kit(x); rays(.5, -.55, ['#3a58c4', '#4a6bdc', '#304aae'], 21); o(.52, -.56, .23, .23, '#fff0b0'); p([[-1.2, .58], [-.2, .48, 1.2, .62], [1.2, .78], [-.2, .64, -1.2, .74]], '#7a4c28'); for (const [X, Y, a] of [[-.74, .42, -.6], [.74, .46, .5], [.90, .80, 2.4], [-.60, .84, 3.6]]) o(X, Y, .08, .17, '#48b35a', a); p([[0, -.62], [-.18, -.56, -.36, -.76], [-.56, -.30, -.52, .56, 0, .62], [.52, .56, .56, -.30, .36, -.76], [.18, -.56, 0, -.62]], '#a3673a'); p([[-.26, .02], [-.30, .46, 0, .56], [.30, .46, .26, .02]], '#f3d6a0'); for (const [X, Y] of [[-.11, .14], [.11, .14], [0, .26], [-.13, .36], [.13, .36]]) { x.beginPath(); x.arc(X, Y, .065, .2, Math.PI - .2); x.lineWidth = .02; x.strokeStyle = '#a3673a'; x.stroke(); } for (const s of [-1, 1]) { p([[s * .40, -.16], [s * .60, .20, s * .34, .50], [s * .26, .20, s * .40, -.16]], '#7c4a26'); o(s * .18, -.26, .19, .19, '#ffe7b8'); o(s * .17, -.26, .125, .125, '#ffb52e'); o(s * .16, -.26, .07, .07, '#17131f', 0, 0); o(s * .16 + .025, -.29, .024, .024, '#fff', 0, 0); o(s * .14, .61, .075, .045, '#ffb02e', 0, .014); } p([[-.06, -.18], [.06, -.18], [0, -.02]], '#ff9f2e');
  },
  yelkenli(x) {
    const { o, p, rays } = kit(x); rays(-.5, -.3, ['#ffb45e', '#ffd07a', '#ff9a55', '#ffe29a'], 24); o(-.50, -.30, .24, .24, '#fff2a8'); for (const [y, c] of [[.34, '#37b6c9'], [.52, '#2492bd'], [.72, '#1a6ea5']]) { x.beginPath(); x.moveTo(-1.2, y + .05); for (let i = -6; i < 6; i++) x.quadraticCurveTo(i * .2 + .1, y - .06, i * .2 + .2, y + .05); x.lineTo(1.2, 1.2); x.lineTo(-1.2, 1.2); x.closePath(); x.fillStyle = c; x.fill(); x.lineWidth = .02; x.strokeStyle = LEAD; x.stroke(); if (y === .34) { p([[.08, .22], [.08, -.80], [.13, -.80], [.13, .22]], '#8a5a34'); p([[.06, -.72], [-.40, -.30, -.50, .12], [.06, .12]], '#ff5a5f'); p([[.06, -.38], [-.14, -.34, -.32, -.24], [-.42, -.10], [-.10, -.14, .06, -.12]], '#fff7ea'); p([[.16, -.60], [.56, -.24, .60, .12], [.16, .12]], '#3f8cff'); p([[.13, -.80], [.34, -.74], [.13, -.66]], '#ffc93c', .014); p([[-.58, .20], [.70, .20], [.56, .48, .40, .50], [-.34, .50], [-.52, .46, -.58, .20]], '#a45a2c'); p([[-.58, .20], [.70, .20], [.67, .28], [-.56, .28]], '#ffe3a8', .014); for (const X of [-.24, .06, .36]) o(X, .38, .045, .045, '#7fe3ff', 0, .014); } } for (const [X, Y] of [[.62, -.62], [-.12, -.80], [.82, -.40]]) { x.beginPath(); x.moveTo(X - .11, Y - .03); x.quadraticCurveTo(X - .05, Y - .08, X, Y); x.quadraticCurveTo(X + .05, Y - .08, X + .11, Y - .03); x.lineWidth = .022; x.stroke(); }
  },
};
// Resmi x'in içine, ortası (X, Y) ve yarıçapı r olan daireye çizer.
export function drawPicture(x, name, X, Y, r) { x.save(); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.clip(); x.translate(X, Y); x.scale(r, r); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = LEAD; PICTURES[name](x); x.restore(); }
const paths = (x, P, X, Y, r) => { x.beginPath(); P.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](X + a * r, Y + b * r)); x.closePath(); };
// Düz pencere: kart, kapak ve üç boyut açılamayınca. lit(i) camın açıklığı, num(i) üstündeki sayı.
export function drawPanes(x, list, name, X, Y, r, lit, num = null) {
  x.save(); x.lineJoin = 'round'; x.beginPath(); x.arc(X, Y, r * 1.085, 0, TAU); x.fillStyle = '#8f8374'; x.fill(); x.lineWidth = r * .02; x.strokeStyle = '#4b4238'; x.stroke(); drawPicture(x, name, X, Y, r);
  list.forEach((c, i) => { const u = 1 - lit(i); if (u > 0) { x.globalAlpha = u; paths(x, c.P, X, Y, r); x.fillStyle = i % 3 ? '#e9f2fb' : '#dfebf7'; x.fill(); x.globalAlpha = 1; } }); x.strokeStyle = '#2c2a3a'; x.lineWidth = r * .022; for (const c of list) { paths(x, c.P, X, Y, r); x.stroke(); }
  if (num) list.forEach((c, i) => { const s = num(i); if (s) drawNumber(x, s, X + c.x * r, Y + c.y * r, c.r * r); }); x.restore();
}
export function drawNumber(x, s, X, Y, r, c = INK, edge = null) { const z = Math.min(r * 1.30, r * 2.75 / Math.max(1.5, String(s).length)); x.font = `800 ${z}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (edge) { x.lineJoin = 'round'; x.lineWidth = z * .2; x.strokeStyle = edge; x.strokeText(s, X, Y + z * .06); } x.fillStyle = c; x.fillText(s, X, Y + z * .06); }

const page = () => (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2), { stop } = Game.prototype;
Object.assign(Game.prototype, {
  stop() { stop.call(this); if (this.panes_) hush(); },
  panesGame() { return GAMES_OF[this.mode?.id] || GAMES_OF.klasik; },
  panesDeal(rnd = this.panes_?.rnd || Math.random) {
    const old = this.panes_, B = this.panesGame(), stage = (old?.stage ?? -1) + 1, n = (this.touch ? B.rounds : B.cam)[stage], step = B.steps?.[stage] || 1, seen = old?.seen || [], all = Object.keys(PICTURES).filter(k => !seen.includes(k)), pic = all[rnd() * all.length | 0], list = split(n, rnd), order = mix(list.map((_, i) => i), rnd);
    // order[k]: k'inci sayının camı. Sayı camın kendisinde de durur.
    order.forEach((c, k) => { list[c].k = k; list[c].at = null; });
    this.panes_ = { rnd, stage, seen: [...seen, pic], pic, list, order, step, n, next: 0, phase: 'oyna', t: 0, end: 0, wait: 0, idle: 0, note: 0, no: 9, wrong: 0, joy: 0, sad: 0, over: null, dwell: 0, just: null, press: null, pad: null, bad: null, tip: false, helped: 0, id: (old?.id || 0) + 1 };
  },
  // Kamerada cam sayısı daha azsa yıldız eşikleri de o oranda iner.
  panesStars() { const B = this.panesGame(), n = l => l.reduce((a, v) => a + v, 0), k = this.touch ? 1 : n(B.cam) / n(B.rounds); return B.stars.map(v => Math.round(v * k / 10) * 10); },
  panesNumber(k) { return (k + 1) * this.panes_.step; },
  panesPlace() {
    const { U, W, H } = this, cam = !this.touch, wide = W > H; if (wide) { const from = W * .175, to = Math.min(W * .605, W - BAR * pixel(W, H)); const r = Math.min(H * (cam ? .385 : .395), (W - H * .45) / 2.28), x = Math.max(r * 1.15, Math.min(W * (cam ? .30 : .40), W - H * .45 - r * 1.12)), y = H * .95 - r * 1.09, L = x + r * 1.12, m = (L + W) / 2; return { wide, cam, board: { x, y, r }, card: { x: m - H * .04, y: H * .445, r: H * .105 }, key: { x: m + H * .155, y: H * .445, r: H * .060 }, steps: { x: m, y: H * .60, w: Math.min((W - L) * .74, H * .46), h: H * .026 }, text: { x: (from + to) / 2, y: H * .058, z: H * (to < W * .6 ? .041 : .046), w: to - from, lines: to < W * .6 ? 2 : 1 }, bot: { x: m - H * .02, y: H * .855 } }; }
    const top = U * (H > W * 1.4 ? .29 : .23), low = H - U * (cam ? .32 : H > W * 1.5 ? .15 : .03), head = U * .30, r = Math.min(W * .445, (low - top - head) / 2.25), free = low - top - head - r * 2.25, y = top + head + r * 1.125 + free * .30, cy = top + head * .60 + free * .12; return { wide, cam, board: { x: W / 2, y, r }, card: { x: W / 2, y: cy, r: U * .095 }, key: { x: W / 2 + U * .24, y: cy, r: U * .060 }, steps: { x: W / 2 - U * .30, y: cy, w: U * .26, h: U * .026 }, text: { x: W / 2, y: top + U * .035, z: U * .048, w: W * .94, lines: 1 }, bot: !cam && H - y - r > U * .30 ? { x: W / 2, y: 0 } : null };
  },
  panesCell(i, P = this.panesPlace()) { const c = this.panes_.list[i], b = P.board; return { x: b.x + c.x * b.r, y: b.y + c.y * b.r, r: c.r * b.r }; },
  // Parmağın altındaki cam. was: şimdiki cam; sınırda titremesin diye biraz tutar.
  panesAt(p, P = this.panesPlace(), was = null) { const b = P.board, x = (p.x - b.x) / b.r, y = (p.y - b.y) / b.r, L = this.panes_.list; if (Math.hypot(x, y) > 1.03) return null; if (typeof was === 'number' && inside(L[was].P, x, y) > -.022) return was; let at = null, best = -.05; L.forEach((c, i) => { const d = inside(c.P, x, y); if (d > best) { best = d; at = i; } }); return at; },
  panesKeyed(p, P) { return Math.hypot(p.x - P.key.x, p.y - P.key.y) < P.key.r * 1.3; },
  panesSpots() { const Q = this.panes_; if (!Q || Q.phase !== 'oyna') return []; const P = this.panesPlace(); return [...Q.list.map((_, i) => this.panesCell(i, P)), P.key]; },

  panes(dt, hands) {
    this.stars = this.panesStars(); if (!this.panes_) this.panesDeal(); const Q = this.panes_, B = this.panesGame(); Q.t += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt); for (const c of Q.list) if (c.at !== null) c.at += dt; if (Q.bad && (Q.bad.t += dt) > .5) Q.bad = null;
    if (Q.phase === 'son') { Q.end += dt; if (Q.end > .8 && !Q.cheer) { Q.cheer = true; this.confetti(); this.say('cheer'); } if (Q.end > 4.2 && !this.over && !(this.ending > 0)) { if (Q.stage >= B.rounds.length - 1) this.finish(); else this.panesDeal(); } return; }
    if (this.over || this.ending > 0) return; Q.wait += dt; Q.idle += dt; if (B.calm && Q.wait > 12) Q.tip = true; this.panesKeys(Q); if (Q.phase !== 'oyna') return; const h = hands.find(h => !h.lost), p = h?.l[8], P = p && this.panesPlace();
    if (this.touch) { if (p) { if (!Q.press) { Q.pad = null; Q.press = true; if (this.panesKeyed(p, P)) this.panesTip(); else { const at = this.panesAt(p, P); if (at !== null) this.panesTry(at, P); } } } else Q.press = null; return; }
    // Kamera: parmak camın üstünde bekler. Ararken yanlış camda oyalanmak sayılmaz, yanlış cam için daha uzun beklenir.
    const now = p ? this.panesKeyed(p, P) ? 'ipucu' : this.panesAt(p, P, Q.over) : null; if (now !== Q.over) { Q.over = now; Q.dwell = 0; if (now !== Q.just) Q.just = null; } if (now === null || now === Q.just || now !== 'ipucu' && Q.list[now].at !== null) { Q.dwell = 0; return; } const right = now === Q.order[Q.next];
    Q.dwell += dt / (now === 'ipucu' || !right ? SLIP : HOLD); if (Q.dwell < 1) return; Q.dwell = 0; Q.just = now; if (now === 'ipucu') this.panesTip(); else this.panesTry(now, P);
  },
  panesSay(i) { const Q = this.panes_; Q.note = i; Q.no = 0; },
  panesTry(i, P = this.panesPlace()) {
    const Q = this.panes_, B = this.panesGame(), c = Q.list[i]; Q.idle = 0; if (c.at !== null) return; if (c.k !== Q.next) { Q.bad = { i, t: 0 }; Q.wrong = c.k; Q.sad = .8; if (this.touch) this.series = 0; this.panesSay(2); this.say('tick', .6); return; }
    c.at = 0; Q.next++; const p = this.panesCell(i, P), fast = B.quick && !Q.tip && Q.wait < B.quick; this.gain(Q.tip && !B.calm ? HELPED : FOUND + (fast ? QUICK : 0), p.x, p.y); this.bestSeries = Math.max(this.bestSeries, ++this.series); this.burst(p.x, p.y, '#ffe9a0', 12); this.burst(p.x, p.y, '#8fe3ff', 8); this.say('star', 1 + (Q.next % 10) * .06); Q.tip = false; Q.wait = 0; Q.joy = .9; Q.no = 9;
    if (B.say && this.sound && globalThis.speechSynthesis) speak([String(this.panesNumber(c.k))], page()); if (Q.next % 10 === 0 && Q.next < Q.n) { this.panesSay(3); this.say('level'); } if (Q.next >= Q.n) { Q.phase = 'son'; Q.end = 0; Q.pad = null; this.say('level'); }
  },
  panesTip() { const Q = this.panes_; Q.idle = 0; if (Q.tip) return; Q.tip = true; Q.helped++; this.panesSay(4); this.say('star', .9); },
  // Klavye: oklar o yöndeki en yakın cama geçer, boşluk ve Enter seçer, ? ipucu verir.
  panesKeys(Q) {
    const L = this.panesPad; if (!L?.length) return; this.panesPad = null; for (const K of L) {
      if (Q.phase !== 'oyna') return; if (K.tip) { this.panesTip(); continue; } if (Q.pad === null) { Q.pad = Q.list.reduce((b, c, i) => Math.hypot(c.x, c.y) < Math.hypot(Q.list[b].x, Q.list[b].y) ? i : b, 0); if (K.move) continue; } if (K.go) { this.panesTry(Q.pad); continue; }
      const a = Q.list[Q.pad], [dx, dy] = K.move; let best = 1e9, to = Q.pad; Q.list.forEach((c, i) => { const x = c.x - a.x, y = c.y - a.y, f = x * dx + y * dy, o = Math.abs(x * dy) + Math.abs(y * dx); if (i !== Q.pad && f > .03 && o < f * 1.6 + .02 && f + o * 1.5 < best) { best = f + o * 1.5; to = i; } }); Q.pad = to; this.say('tick', 1.1);
    }
  },
  panesWord() { const Q = this.panes_, w = T.panesWords, n = this.panesNumber(Math.min(Q.next, Q.n - 1)); if (Q.phase === 'son') return w[5]; if (Q.no < 2.4) return fill(w[Q.note], { n, m: this.panesNumber(Q.wrong) }); if (Q.wait > 18 && !Q.tip) return w[6]; return fill(w[this.touch ? 1 : 0], { n }); },
  // Camın açıklığı: dokunulunca yarım saniyede dolar.
  panesLit(c) { return c.at === null ? 0 : clamp(c.at / .55, 0, 1); },

  // ---- çizim
  panesDraw(x, dt = .016) {
    const Q = this.panes_; if (!Q || this.over) return; const { W, H } = this, P = this.panesPlace(), b = P.board, S = this.view?.scene?.glass ? this.view.scene : null, t = this.clock, end = Q.phase === 'son'; x.save(); x.lineCap = x.lineJoin = 'round';
    if (S) { const art = S.render({ Q, P, W, H, t, dt, lit: c => this.panesLit(c) }); x.globalAlpha = P.cam ? .93 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else { if (!P.cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5b4a6e'); g.addColorStop(1, '#2d2438'); x.fillStyle = g; x.fillRect(0, 0, W, H); } drawPanes(x, Q.list, Q.pic, b.x, b.y, b.r, i => this.panesLit(Q.list[i])); }
    const shape = (i, c, w, k = 1) => { paths(x, Q.list[i].P, b.x, b.y, b.r); x.globalAlpha = k; x.strokeStyle = c; x.lineWidth = w; x.stroke(); x.globalAlpha = 1; };
    if (Q.tip && !end) { const i = Q.order[Q.next], u = .5 + .5 * Math.sin(t * 6); paths(x, Q.list[i].P, b.x, b.y, b.r); x.fillStyle = `rgba(255,208,40,${.35 + .4 * u})`; x.fill(); shape(i, '#ff9d1f', b.r * .022); } if (Q.bad) { paths(x, Q.list[Q.bad.i].P, b.x, b.y, b.r); x.fillStyle = `rgba(255,70,90,${.5 * (1 - Q.bad.t * 2)})`; x.fill(); }
    // Bulunan sayı camın içinde soluklaşır, resim ortaya çıkarken büsbütün silinir.
    Q.list.forEach((c, i) => { const p = this.panesCell(i, P), s = String(this.panesNumber(c.k)); if (c.at === null) drawNumber(x, s, p.x + (Q.bad?.i === i ? Math.sin(Q.bad.t * 45) * p.r * .16 * (1 - Q.bad.t * 2) : 0), p.y, p.r); else { const u = clamp(c.at / .7, 0, 1), a = (1 - u * .68) * (end ? clamp(1 - Q.end * 1.6, 0, 1) : 1); if (a > .01) { x.globalAlpha = a; drawNumber(x, s, p.x, p.y, p.r * (1 + Math.sin(u * Math.PI) * .45 - u * .22), '#fff', '#2a2348'); x.globalAlpha = 1; } } });
    if (Q.pad !== null && !end) { shape(Q.pad, '#fff', b.r * .035); shape(Q.pad, '#ff7a1f', b.r * .02); }
    if (P.cam && Q.over !== null && Q.dwell > .06 && !end) { const c = Q.over === 'ipucu' ? P.key : this.panesCell(Q.over, P); this.hogsArc(x, c, c.r * 1.02, Q.dwell, c.r * 1.5); }
    if (!end) {
      // Sıradaki sayı: büyük cam levha.
      const C = P.card, u = clamp(Q.wait / .3, 0, 1), k = C.r * (1 + Math.sin(u * Math.PI) * .14); x.fillStyle = '#ffffff'; x.strokeStyle = '#ff9d1f'; x.lineWidth = k * .12; x.shadowColor = '#00000060'; x.shadowBlur = k * .3; x.beginPath(); x.roundRect(C.x - k, C.y - k, k * 2, k * 2, k * .42); x.fill(); x.shadowColor = 'transparent'; x.stroke(); drawNumber(x, this.panesNumber(Q.next), C.x, C.y, k * .92);
      const K = P.key, calm = Q.wait > 18 && !Q.tip ? 1 + .08 * Math.sin(t * 6) : 1; x.beginPath(); x.arc(K.x, K.y, K.r * calm, 0, TAU); x.fillStyle = Q.over === 'ipucu' ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = K.r * .1; x.stroke(); this.pourIcon(x, 'ipucu', K.x, K.y, K.r * .52);
      const L = P.steps, f = Q.next / Q.n; x.fillStyle = '#1c1430b0'; x.beginPath(); x.roundRect(L.x - L.w / 2, L.y - L.h / 2, L.w, L.h, L.h / 2); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = L.h * .14; x.stroke(); if (f > 0) { const w = Math.max(L.h * .8, (L.w - L.h * .3) * f), g = x.createLinearGradient(L.x - L.w / 2, 0, L.x + L.w / 2, 0); ['#ff5f8f', '#ffc43c', '#43c96a', '#2fa8ff', '#8a5cff'].forEach((c, i) => g.addColorStop(i / 4, c)); x.fillStyle = g; x.beginPath(); x.roundRect(L.x - L.w / 2 + L.h * .15, L.y - L.h * .35, w, L.h * .7, L.h * .35); x.fill(); } x.font = `800 ${L.h * 1.35}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = L.h * .3; x.strokeStyle = '#1c1430'; x.strokeText(`${Q.next} / ${Q.n}`, L.x, L.y + L.h * 1.7); x.fillStyle = '#fff'; x.fillText(`${Q.next} / ${Q.n}`, L.x, L.y + L.h * 1.7);
    }
    boardText(x, this.panesWord(), P.text, end || Q.note === 3 && Q.no < 2.4 ? '#ffe14d' : '#fff'); x.restore();
  },
});
