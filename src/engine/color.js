// Boyama kitabı: renk seçilir, resmin büyük alanlarına dokununca boya oradan yayılır. Süre, can ve ceza yoktur.
import { GAMES, Game, SPRITES } from './games.js';
import { sample } from './trace.js';
import { speak } from './speak.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), INK = '#1c1430', D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
GAMES.push({ id: 'color', icon: 'boyama', free: true, front: true, modes: [{ id: 'hayvan' }, { id: 'tasit' }, { id: 'doga' }, { id: 'sayi' }, { id: 'ornek', how: 'colorMatch' }, { id: 'sakin', how: 'colorCalm' }] });
SPRITES.push('boyama');
export const PAINTS = ['#ff3d4f', '#ff8f1f', '#ffd21f', '#3cc24a', '#5ecbff', '#2467f0', '#8d4bff', '#ff7ac0', '#9a5b33', '#ffffff'];
const [RED, ORANGE, YELLOW, GREEN, SKY, BLUE, PURPLE, PINK, BROWN] = [0, 1, 2, 3, 4, 5, 6, 7, 8], HOLD = .5, SLIDE = .16, SPREAD = .55, GRACE = .12;

// Resimler 1x1 kağıtta alttan üste çizilir. Alan: [yol, sayıyla boyamadaki rengi]. ink boyanmayan çizgiler: göz, ağız, bıyık.
const el = (x, y, rx, ry = rx) => `E${x} ${y} ${rx} ${ry} 0 360`, n3 = v => +v.toFixed(3), box = (x, y, w, h, r = .03) => `E${n3(x + r)} ${n3(y + r)} ${r} ${r} 180 270E${n3(x + w - r)} ${n3(y + r)} ${r} ${r} 270 360E${n3(x + w - r)} ${n3(y + h - r)} ${r} ${r} 0 90E${n3(x + r)} ${n3(y + h - r)} ${r} ${r} 90 180`;
const PAGE = 'M-.03 -.03L1.03 -.03L1.03 1.03L-.03 1.03', ground = y => `M-.03 ${y}C.3 ${n3(y - .06)} .65 ${n3(y + .05)} 1.03 ${n3(y - .02)}L1.03 1.03L-.03 1.03`, flip = d => d.replace(/([MLC])([^MLC]*)/g, (m, c, a) => c + a.trim().split(/\s+/).map((v, i) => i % 2 ? v : n3(1 - v)).join(' '));
const eye = (x, y, r = .035) => ({ eye: [x, y, r] }), WING = 'M.48 .4C.4 .1 .1 .06 .07 .24C.05 .44 .26 .54 .48 .5', LOW = 'M.48 .5C.24 .52 .12 .64 .18 .78C.25 .92 .42 .82 .48 .6', LEAF = 'M.49 .74C.4 .54 .22 .54 .14 .6C.22 .76 .4 .8 .49 .74';
export const PICTURES = {
  balik: { on: 'hayvan', areas: [[PAGE, SKY], [ground(.86), YELLOW], ['M.09 .95C.0 .76 .15 .68 .07 .5C.24 .62 .13 .76 .22 .95', GREEN], ['M.7 .47L.95 .24C.89 .4 .89 .54 .95 .7', RED], ['M.32 .33C.4 .08 .62 .1 .68 .34', PURPLE], [el(.46, .48, .32, .22), ORANGE], ['M.53 .265C.62 .38 .62 .58 .53 .695C.6 .69 .66 .66 .7 .625C.76 .53 .76 .43 .7 .335C.66 .3 .6 .27 .53 .265', YELLOW], ['M.38 .54C.46 .5 .54 .55 .53 .65C.45 .68 .38 .63 .38 .54', RED]], ink: [eye(.29, .42, .042), 'E.24 .52 .06 .05 20 120'] },
  kedi: { on: 'hayvan', areas: [[PAGE, PINK], [ground(.88), BLUE], ['M.7 .9C.98 .92 .98 .62 .86 .58C.8 .56 .78 .64 .83 .68C.86 .76 .78 .8 .68 .8', ORANGE], [el(.5, .82, .25, .22), ORANGE], [el(.5, .86, .14, .14), YELLOW], ['M.24 .38L.23 .1L.45 .22', BROWN], [flip('M.24 .38L.23 .1L.45 .22'), BROWN], [el(.5, .4, .29, .24), ORANGE], [el(.5, .49, .15, .1), YELLOW], [box(.34, .61, .32, .08, .035), RED]], ink: [eye(.38, .36, .04), eye(.62, .36, .04), { dot: [.5, .45, .022] }, 'E.46 .485 .04 .035 0 150', 'E.54 .485 .04 .035 30 180', 'M.3 .47L.14 .44', 'M.3 .51L.14 .53', 'M.7 .47L.86 .44', 'M.7 .51L.86 .53'] },
  kelebek: { on: 'hayvan', areas: [[PAGE, SKY], [ground(.88), GREEN], [WING, PURPLE], [flip(WING), PURPLE], [LOW, PINK], [flip(LOW), PINK], [el(.25, .28, .085), YELLOW], [el(.75, .28, .085), YELLOW], [el(.3, .7, .06), ORANGE], [el(.7, .7, .06), ORANGE], [el(.5, .52, .055, .25), BROWN], [el(.5, .23, .085), RED]], ink: [eye(.47, .22, .02), eye(.53, .22, .02), 'E.5 .25 .03 .025 20 160', 'M.46 .16C.44 .08 .4 .05 .36 .06', 'M.54 .16C.56 .08 .6 .05 .64 .06'] },
  kaplumbaga: { on: 'hayvan', areas: [[PAGE, SKY], [ground(.78), YELLOW], [el(.16, .16, .1), ORANGE], [box(.2, .64, .13, .2, .05), GREEN], [box(.52, .64, .13, .2, .05), GREEN], [el(.82, .55, .13, .13), GREEN], ['E.43 .7 .34 .4 180 360', BROWN], ['M.43 .37L.55 .45L.55 .59L.43 .67L.31 .59L.31 .45', RED], [box(.07, .66, .72, .09, .04), PURPLE]], ink: [eye(.86, .51, .034), 'E.85 .57 .05 .035 10 120'] },
  ordek: { on: 'hayvan', areas: [[PAGE, SKY], [el(.16, .16, .1), ORANGE], ['M.28 .7L.07 .4C.2 .42 .3 .46 .4 .52', ORANGE], [el(.47, .62, .31, .2), YELLOW], ['M.82 .25L.99 .36L.82 .47', RED], [el(.68, .34, .18), YELLOW], [box(.54, .47, .27, .09, .04), PURPLE], ['M.28 .56C.4 .5 .54 .52 .62 .6C.52 .72 .34 .72 .28 .56', ORANGE], ['M-.03 .76C.08 .7 .17 .7 .25 .76C.33 .82 .42 .82 .5 .76C.58 .7 .67 .7 .75 .76C.83 .82 .92 .82 1.03 .74L1.03 1.03L-.03 1.03', BLUE], [el(.2, .9, .13, .055), GREEN], [el(.8, .9, .13, .055), GREEN]], ink: [eye(.72, .31, .036), 'E.8 .38 .05 .04 60 160'] },
  araba: { on: 'tasit', areas: [[PAGE, SKY], [el(.16, .15, .1), YELLOW], [ground(.62), GREEN], [box(-.02, .76, 1.04, .26, .02), BROWN], ['M.22 .5C.26 .28 .32 .24 .4 .24L.6 .24C.7 .24 .74 .32 .79 .5', BLUE], ['M.3 .47C.32 .34 .35 .31 .4 .31L.48 .31L.48 .47', YELLOW], ['M.54 .47L.54 .31L.61 .31C.66 .31 .69 .37 .71 .47', YELLOW], [box(.07, .47, .86, .27, .09), RED], [el(.27, .74, .12), PURPLE], [el(.73, .74, .12), PURPLE], [el(.27, .74, .055), ORANGE], [el(.73, .74, .055), ORANGE]], ink: [eye(.87, .55, .03), 'M.51 .5L.51 .68', 'M.55 .56L.62 .56'] },
  roket: { on: 'tasit', areas: [[PAGE, BLUE], [el(.83, .17, .11), YELLOW], [el(.14, .7, .11), PINK], ['M.38 .56C.24 .6 .2 .72 .22 .86L.4 .76', RED], [flip('M.38 .56C.24 .6 .2 .72 .22 .86L.4 .76'), RED], ['M.41 .76L.59 .76C.64 .86 .55 .9 .5 .99C.45 .9 .36 .86 .41 .76', ORANGE], ['M.5 .04C.7 .2 .72 .5 .64 .77L.36 .77C.28 .5 .3 .2 .5 .04', PURPLE], ['M.5 .04C.6 .12 .645 .2 .665 .29L.335 .29C.355 .2 .4 .12 .5 .04', RED], [el(.5, .44, .095), SKY], [box(.355, .64, .29, .08, .03), YELLOW]], ink: [eye(.47, .43, .022), eye(.53, .43, .022), 'E.5 .46 .03 .025 20 160', { dot: [.12, .2, .012] }, { dot: [.26, .1, .01] }, { dot: [.86, .5, .012] }, { dot: [.76, .92, .01] }] },
  yelkenli: { on: 'tasit', areas: [[PAGE, SKY], [el(.15, .16, .1), ORANGE], ['M.54 .1L.54 .58L.9 .58C.84 .36 .7 .2 .54 .1', RED], ['M.47 .16L.47 .58L.16 .58C.22 .42 .32 .26 .47 .16', YELLOW], ['M.08 .63L.92 .63C.9 .76 .82 .86 .74 .9L.26 .9C.18 .86 .1 .76 .08 .63', BROWN], [el(.35, .73, .05), PINK], [el(.5, .73, .05), PINK], [el(.65, .73, .05), PINK], ['M-.03 .84C.08 .78 .17 .78 .25 .84C.33 .9 .42 .9 .5 .84C.58 .78 .67 .78 .75 .84C.83 .9 .92 .9 1.03 .82L1.03 1.03L-.03 1.03', BLUE]], ink: ['M.505 .05L.505 .63', 'M.7 .12C.73 .09 .76 .09 .78 .12C.8 .09 .83 .09 .86 .12'] },
  tren: { on: 'tasit', areas: [[PAGE, SKY], [ground(.83), GREEN], [el(.66, .12, .13, .085), PINK], [el(.87, .2, .09, .07), PINK], ['M.6 .46L.56 .25L.74 .25L.7 .46', PURPLE], [box(.36, .43, .47, .28, .08), RED], [box(.1, .22, .32, .49, .03), BLUE], [box(.17, .31, .18, .18, .03), YELLOW], [box(.05, .14, .42, .1, .04), ORANGE], ['M.8 .62L.95 .84L.72 .84', YELLOW], [el(.25, .75, .115), BROWN], [el(.49, .78, .085), BROWN], [el(.68, .78, .085), BROWN]], ink: [{ dot: [.25, .75, .02] }, { dot: [.49, .78, .017] }, { dot: [.68, .78, .017] }, eye(.6, .53, .028), eye(.7, .53, .028), 'E.65 .58 .05 .04 20 160'] },
  ucak: { on: 'tasit', areas: [[PAGE, SKY], [el(.47, .15, .09), YELLOW], [el(.17, .86, .2, .09), PINK], [el(.84, .84, .17, .09), PINK], [el(.93, .48, .045, .19), PURPLE], ['M.18 .5L.08 .24L.24 .24L.38 .42', BLUE], [el(.5, .5, .41, .16), RED], ['M.62 .36C.7 .24 .86 .3 .87 .44C.78 .48 .68 .48 .62 .36', YELLOW], [el(.27, .47, .055), YELLOW], [el(.41, .45, .055), YELLOW], [el(.55, .45, .055), YELLOW], ['M.42 .56L.62 .56L.46 .8L.28 .8', ORANGE]], ink: [eye(.72, .54, .026), eye(.81, .53, .026), 'E.765 .575 .045 .035 20 160'] },
  ev: { on: 'doga', areas: [[PAGE, SKY], [el(.15, .16, .1), YELLOW], [ground(.78), GREEN], [box(.57, .16, .1, .2, .015), PURPLE], [box(.2, .44, .5, .42, .02), PINK], ['M.1 .48L.45 .17L.8 .48', RED], [box(.38, .58, .15, .28, .03), BROWN], [box(.235, .55, .11, .13, .02), BLUE], [box(.565, .55, .11, .13, .02), BLUE], [box(.84, .6, .08, .26, .02), BROWN], [el(.87, .5, .12, .15), ORANGE]], ink: [{ dot: [.5, .73, .012] }, 'M.29 .55L.29 .68', 'M.62 .55L.62 .68'] },
  cicek: { on: 'doga', areas: [[PAGE, SKY], [ground(.9), GREEN], [LEAF, GREEN], [flip(LEAF), GREEN], ['M.45 .4L.55 .4L.55 .8L.45 .8', GREEN], ...[0, 1, 2, 3, 4, 5].map(i => { const a = (i + .5) / 6 * TAU; return [el(n3(.5 + Math.sin(a) * .18), n3(.31 - Math.cos(a) * .18), .11), i % 2 ? PINK : PURPLE]; }), [el(.5, .31, .11), YELLOW], ['M.31 .77L.69 .77L.64 .97L.36 .97', ORANGE], [box(.27, .73, .46, .08, .03), RED]], ink: [eye(.46, .3, .022), eye(.54, .3, .022), 'E.5 .335 .04 .03 20 160'] },
  dondurma: { on: 'doga', areas: [[PAGE, SKY], [el(.14, .84, .22, .14), PINK], [el(.88, .88, .24, .14), PINK], ['M.29 .54L.71 .54L.5 .97', ORANGE], [el(.36, .47, .155, .14), RED], [el(.64, .47, .155, .14), GREEN], [el(.5, .3, .17, .155), YELLOW], [box(.25, .52, .5, .08, .035), BROWN], [el(.5, .12, .065), RED]], ink: ['M.37 .7L.55 .6', 'M.44 .84L.64 .68', 'M.63 .7L.45 .6', eye(.44, .29, .024), eye(.56, .29, .024), 'E.5 .33 .04 .03 20 160', 'M.5 .06C.51 .03 .54 .02 .57 .02'] },
  agac: { on: 'doga', areas: [[PAGE, SKY], [el(.12, .13, .09), ORANGE], [ground(.82), YELLOW], ['M.42 .5L.58 .5C.57 .7 .6 .8 .64 .9L.36 .9C.4 .8 .43 .7 .42 .5', BROWN], [el(.29, .42, .21, .17), GREEN], [el(.71, .42, .21, .17), GREEN], [el(.5, .28, .25, .21), GREEN], [el(.5, .2, .06), RED], [el(.24, .42, .06), RED], [el(.76, .42, .06), RED], [box(.72, .76, .2, .14, .03), PURPLE]], ink: [eye(.46, .66, .022), eye(.54, .66, .022), 'E.5 .7 .04 .03 20 160', 'M.5 .14L.52 .1', 'M.24 .36L.26 .32', 'M.76 .36L.78 .32', 'E.82 .76 .07 .1 180 360'] },
  gokkusagi: { on: 'doga', areas: [[PAGE, SKY], [el(.86, .13, .09), YELLOW], ...[[.45, RED], [.37, ORANGE], [.29, YELLOW], [.21, GREEN], [.13, PURPLE]].map(([r, c]) => [`E.5 .7 ${r} ${n3(r * 1.12)} 180 360L${.5 + r} .8L${n3(.5 - r)} .8`, c]), [ground(.8), GREEN], ['E.09 .74 .09 .08 90 270E.2 .66 .11 .1 180 360E.32 .74 .09 .08 270 450', PINK], ['E.68 .74 .09 .08 90 270E.8 .66 .11 .1 180 360E.91 .74 .09 .08 270 450', PINK]], ink: [eye(.17, .73, .02), eye(.24, .73, .02), 'E.205 .755 .03 .02 20 160', eye(.77, .73, .02), eye(.84, .73, .02), 'E.805 .755 .03 .02 20 160'] },
};
const cache = new Map(), inside = (pts, x, y) => { let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if (a.y > y !== b.y > y && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) on = !on; } return on; };
const shapes = id => { if (!cache.has(id)) cache.set(id, { areas: PICTURES[id].areas.map(([d]) => sample(d)), ink: PICTURES[id].ink.map(i => typeof i === 'string' ? sample(i) : i) }); return cache.get(id); };
// Kağıdın bu noktasında en üstte duran alan.
export const areaAt = (id, x, y) => x < 0 || y < 0 || x > 1 || y > 1 ? -1 : shapes(id).areas.reduce((on, p, i) => inside(p, x, y) ? i : on, -1);
// Her alanın görünen en geniş yeri: sayı oraya yazılır, testler de alanın parmağa yettiğine buradan bakar.
export function labels(id) {
  const s = shapes(id); if (s.labels) return s.labels; const N = 44, g = Array.from({ length: N * N }, (_, k) => ({ x: (k % N + .5) / N, y: ((k / N | 0) + .5) / N })); for (const p of g) p.a = areaAt(id, p.x, p.y);
  return s.labels = s.areas.map((_, a) => { let best = { x: 0, y: 0, r: 0 }; const rest = g.filter(p => p.a !== a); for (const p of g) if (p.a === a) { let r = Math.min(p.x, p.y, 1 - p.x, 1 - p.y) + .01; for (const q of rest) { const d = D(p, q); if (d < r) { r = d; if (r <= best.r) break; } } if (r > best.r) best = { x: p.x, y: p.y, r }; } return best; });
}

// Resmi çizer: colors alanların renkleri (boş olan beyaz), wet yayılan boyalar. Kapak da bununla çizilir.
// live: resim bittiğinden beri geçen süre. Zemin durur, resmin geri kalanı sallanır ve gözlerini kırpar.
export function paintPicture(x, id, colors, X, Y, S, { wet = {}, numbers = false, shake = {}, live = 0 } = {}) {
  const { areas, ink } = shapes(id), k0 = clamp(live * 2, 0, 1), turn = k0 * .035 * Math.sin(live * 4), hop = 1 + k0 * .02 * Math.sin(live * 8), blink = live % 2.4 > 2.25 ? .12 : 1, move = q => live ? { x: .5 + (q.x - .5) / hop - (q.y - .92) * turn, y: .92 + (q.y - .92) * hop + (q.x - .5) * turn } : q, still = p => Math.max(...p.map(q => q.x)) - Math.min(...p.map(q => q.x)) >= 1;
  const path = (p, close, dx = 0) => { const at = live && !still(p) ? move : q => q; x.beginPath(); p.forEach((o, i) => { const q = at(o); x[i ? 'lineTo' : 'moveTo'](X + q.x * S + dx, Y + q.y * S); }); if (close) x.closePath(); };
  x.save(); x.beginPath(); x.roundRect(X, Y, S, S, S * .04); x.clip(); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK;
  areas.forEach((p, i) => {
    const w = wet[i], dx = shake[i] > 0 ? Math.sin(shake[i] * 45) * S * .012 : 0; path(p, true, dx); x.fillStyle = PAINTS[w ? w.from ?? 9 : colors[i] ?? 9]; x.fill();
    if (w) { x.save(); x.clip(); const f = 1 - (1 - clamp(w.age / SPREAD, 0, 1)) ** 2; x.fillStyle = PAINTS[colors[i] ?? 9]; x.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU, r = f * 1.5 * S * (1 + .08 * Math.sin(a * 5 + w.x * 20)); x[k ? 'lineTo' : 'moveTo'](X + w.x * S + Math.cos(a) * r, Y + w.y * S + Math.sin(a) * r); } x.fill(); x.restore(); path(p, true, dx); }
    if (i) { x.lineWidth = S * .011; x.stroke(); }
  });
  for (const k of ink) {
    if (k.eye) { const r = k.eye[2], { x: u, y: v } = move({ x: k.eye[0], y: k.eye[1] }); x.fillStyle = INK; x.beginPath(); x.ellipse(X + u * S, Y + v * S, r * S, r * S * blink, 0, 0, TAU); x.fill(); if (blink < 1) continue; x.fillStyle = '#fff'; x.beginPath(); x.arc(X + (u - r * .3) * S, Y + (v - r * .35) * S, r * S * .36, 0, TAU); x.fill(); }
    else if (k.dot) { x.fillStyle = INK; x.beginPath(); x.arc(X + k.dot[0] * S, Y + k.dot[1] * S, k.dot[2] * S, 0, TAU); x.fill(); } else { path(k, false); x.lineWidth = S * .011; x.stroke(); }
  }
  if (numbers) labels(id).forEach((l, i) => { if (colors[i] != null) return; const r = clamp(l.r, .03, .05) * S, n = PICTURES[id].areas[i][1] + 1, dx = shake[i] > 0 ? Math.sin(shake[i] * 45) * S * .012 : 0; x.fillStyle = '#ffffffe0'; x.beginPath(); x.arc(X + l.x * S + dx, Y + l.y * S, r, 0, TAU); x.fill(); x.font = `800 ${r * 1.5}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText(n, X + l.x * S + dx, Y + l.y * S + r * .08); });
  x.restore();
}

Object.assign(Game.prototype, {
  colorPlace() {
    const { U, W, H } = this, m = this.mode.id, model = m === 'ornek', tall = H > W, squat = tall && H < W * 1.75, u = squat ? Math.min(U, H * .42) : U;
    // Dik telefonda düğmeler kağıdın üstünde, tablette ve yatay ekranda yanındadır.
    const y = !tall ? H * .2 : U * (squat ? .38 : model ? .74 : .54), S = !tall ? H * .665 : Math.min(W * (!squat ? .88 : model ? .6 : .72), H * .9 - y - u * .3), x = W / 2 - S / 2, r = tall ? u * .062 : Math.min(H * .053, W * .04), side = Math.min(x * .5, W * .15), nr = !tall ? U * .075 : squat ? Math.min(U * .068, x * .42) : U * .068;
    const right = (x + S + W) / 2, next = !tall ? { x: right, y: H * (model ? .73 : .47) } : squat ? { x: right, y: y + S * .5 } : { x: W * .87, y: U * (model ? .6 : .448) }, undo = m === 'sayi' || model || m === 'sakin' ? null : !tall ? { x: right, y: H * .68 } : squat ? { x: x / 2, y: y + S * .5 } : { x: W * .13, y: U * .448 };
    const s = !tall ? Math.min(H * .3, x * .8) : squat ? x * .86 : U * .27, small = model ? { S: s, x: !tall ? right - s / 2 : squat ? x / 2 - s / 2 : W * .2 - s / 2, y: !tall ? H * .32 : squat ? y + S * .5 - s / 2 : U * .43 } : null;
    // Boyalar dik ekranda kağıdın altında iki sıra, yatay ekranda solunda iki sütundur.
    return { S, x, y, r, tall, model: small, undo, next, nr, paints: PAINTS.map((_, i) => tall ? { x: W / 2 + (i % 5 - 2) * u * .175, y: y + S + u * (.095 + (i / 5 | 0) * .15) } : { x: side + (i % 2 ? 1 : -1) * r * 1.2, y: y + r * 1.2 + (i / 2 | 0) * (S - r * 2.4) / 4 }) };
  },
  colorSpots() { return this.colorPlace().paints; },
  // Kurallı sürümler: sayıyla boyama, örneğe bakma ve rengi kendi gelen Sakin. Öbürlerinde resim oyuncunundur.
  colorRule() { return ['sayi', 'ornek', 'sakin'].includes(this.mode.id); },
  colorList() { return Object.keys(PICTURES).filter(k => this.colorRule() || PICTURES[k].on === this.mode.id); },
  colorOpen(i) {
    const list = this.colorList(), id = list[i % list.length], o = this.color_, used = this.colorRule() ? new Set(PICTURES[id].areas.map(a => a[1])) : null, kept = o?.kept || {}, Q = this.color_ = { i: i % list.length, id, kept, won: o?.won || new Set(), paint: kept[id] || {}, log: [], wet: {}, shake: {}, pick: used && !used.has(o?.pick) ? Math.min(...used) : o?.pick ?? 0, used, on: null, hold: 0, off: 0, tip: null, done: 0, full: false };
    if (used && this.colorFull()) Q.paint = {}; kept[id] = Q.paint; Q.full = this.colorFull(); Q.fullAt = this.clock;
  },
  colorFull() { const Q = this.color_; return PICTURES[Q.id].areas.every((_, i) => Q.paint[i] != null); },
  color(dt, hands) {
    if (!this.color_) this.colorOpen(0); const Q = this.color_, P = this.colorPlace();
    for (const k in Q.wet) if ((Q.wet[k].age += dt) >= SPREAD) delete Q.wet[k]; for (const k in Q.shake) if ((Q.shake[k] -= dt) <= 0) delete Q.shake[k];
    // Sayıyla boyamada biten resimden sonra sıradaki kendiliğinden gelir; serbest boyamada resim oyuncunundur, ok bekler.
    if (Q.done > 0 && (Q.done -= dt) <= 0) { Q.done = 0; if (Q.used) { this.colorOpen(Q.i + 1); return; } }
    if (Q.used && Q.full) return;
    // İki el varsa bir şeyi gösteren, son bakılana en yakın el sayılır. Takibi kısa süre kaybolan elin eski yeri sayılmaz, bekleme durur.
    const seen = hands.filter(h => !h.lost); if (!seen.length) { if (!hands.length) { Q.tip = Q.on = null; Q.hold = 0; } return; }
    const all = seen.map(h => ({ h, p: { x: h.l[8].x, y: h.l[8].y }, on: this.colorAt(h.l[8]) })), far = a => (a.h.tap ? -1e6 : 0) + (a.on ? 0 : 1e5) + (Q.tip ? D(a.p, Q.tip) : 0), { h, p, on } = all.reduce((a, b) => far(b) < far(a) ? b : a), paint = on?.[0] === 'p' ? +on.slice(1) : -1, area = on?.[0] === 'a' ? +on.slice(1) : -1; Q.tip = p;
    // Titreyen parmak çizgiyi bir an aşınca bekleme baştan başlamaz.
    if (on !== Q.on || h.tap) { if (!this.touch && Q.on && (Q.off += dt) < GRACE) return; Q.on = on; Q.hold = 0; Q.did = false; } Q.off = 0; if (!on || Q.did) return; Q.hold += dt;
    // Kamerada parmak kısa süre durur. Dokunuş hemen boyar; basılı parmak gezdikçe yalnızca boş alanları boyar.
    if (!(this.touch ? h.tap || on[0] === 'a' && Q.paint[area] == null && Q.hold > SLIDE : Q.hold >= this.colorWait(on))) return;
    Q.did = true; if (on === 'next') { this.say('go'); this.colorOpen(Q.i + 1); this.color_.on = 'next'; this.color_.did = true; } else if (on === 'undo') this.colorUndo(); else if (on[0] === 'p') { if (paint !== Q.pick && (!Q.used || this.mode.id === 'ornek' || Q.used.has(paint))) { Q.pick = paint; this.say('tick'); this.colorName(p); } } else this.colorFill(area, (p.x - P.x) / P.S, (p.y - P.y) / P.S);
  },
  // Parmağın altındaki şey: ok, geri al, boya (p) ya da resmin alanı (a).
  colorAt(p) {
    const Q = this.color_, P = this.colorPlace(), near = b => b && D(b, p) < P.nr * 1.15, paint = this.mode.id === 'sakin' ? -1 : P.paints.findIndex(s => D(s, p) < P.r * 1.2), area = areaAt(Q.id, (p.x - P.x) / P.S, (p.y - P.y) / P.S);
    return near(P.next) ? 'next' : near(P.undo) ? 'undo' : paint >= 0 ? 'p' + paint : area >= 0 ? 'a' + area : null;
  },
  colorWait(on) { return HOLD * (on === 'next' || on === 'undo' ? 1.6 : 1); },
  // Seçilen rengin adı yazılır; cihazda duran uygun bir ses varsa okunur.
  colorName(p) { const t = T.paintNames[this.color_.pick]; this.pops = this.pops.filter(o => !o.paint); this.pops.push({ t, paint: true, x: clamp(p.x, this.W * .16, this.W * .84), y: p.y - this.U * .06, age: -.3, c: '#fff' }); try { speak([t], (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2)); } catch (e) { console.warn(e); } },
  colorUndo() { const Q = this.color_, last = Q.log.pop(); if (!last) return; Q.wet[last.i] = { ...last, age: 0, from: Q.paint[last.i] }; if (last.was == null) delete Q.paint[last.i]; else Q.paint[last.i] = last.was; Q.full = this.colorFull(); this.say('tick'); },
  colorFill(i, u, v) {
    const Q = this.color_, P = this.colorPlace(), was = Q.paint[i], calm = this.mode.id === 'sakin'; if (calm && was == null) Q.pick = PICTURES[Q.id].areas[i][1]; if (was === Q.pick || Q.used && was != null) return;
    if (Q.used && PICTURES[Q.id].areas[i][1] !== Q.pick) { Q.shake[i] = .45; this.say('miss', .8); return; }
    Q.paint[i] = Q.pick; Q.wet[i] = { x: u, y: v, age: 0, from: was }; if (!Q.used) Q.log.push({ i, was, x: u, y: v }); if (calm) this.colorName({ x: P.x + u * P.S, y: P.y + v * P.S }); this.say('pop', .9 + Q.pick * .05); this.burst(P.x + u * P.S, P.y + v * P.S, PAINTS[Q.pick], 9, .5);
    if (!Q.full && this.colorFull()) { Q.full = true; Q.fullAt = this.clock; Q.done = 4.2; if (Q.used || !Q.won.has(Q.id)) this.score++; Q.won.add(Q.id); this.confetti(); this.say('star'); }
  },
  colorDraw(x) {
    const Q = this.color_; if (!Q) return; const { U } = this, P = this.colorPlace(), { S } = P, t = this.clock, dot = (p, r, c, line = INK, w = U * .007) => { x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fillStyle = c; x.fill(); if (line) { x.strokeStyle = line; x.lineWidth = w; x.stroke(); } };
    x.save(); x.lineJoin = x.lineCap = 'round'; const m = S * .025; x.fillStyle = '#0005'; x.beginPath(); x.roundRect(P.x - m, P.y - m + S * .02, S + m * 2, S + m * 2, S * .06); x.fill(); x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = U * .008; x.beginPath(); x.roundRect(P.x - m, P.y - m, S + m * 2, S + m * 2, S * .06); x.fill(); x.stroke();
    paintPicture(x, Q.id, Q.paint, P.x, P.y, S, { wet: Q.wet, shake: Q.shake, numbers: this.mode.id === 'sayi', live: Q.full ? t - Q.fullAt : 0 });
    if (P.model) { const o = P.model, e = o.S * .05; x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = U * .006; x.beginPath(); x.roundRect(o.x - e, o.y - e, o.S + e * 2, o.S + e * 2, o.S * .08); x.fill(); x.stroke(); paintPicture(x, Q.id, PICTURES[Q.id].areas.map(a => a[1]), o.x, o.y, o.S); }
    if (this.mode.id !== 'sakin') P.paints.forEach((p, i) => {
      const off = this.mode.id === 'sayi' && !Q.used.has(i), on = Q.pick === i, r = P.r * (on ? 1.14 : .94); x.globalAlpha = off ? .22 : 1; if (on) dot(p, r * 1.16, '#fff'); dot(p, r, PAINTS[i]); x.fillStyle = '#ffffff70'; x.beginPath(); x.ellipse(p.x - r * .35, p.y - r * .42, r * .26, r * .15, -.6, 0, TAU); x.fill();
      if (this.mode.id === 'sayi') { x.font = `800 ${r}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = r * .22; x.strokeStyle = '#fff'; x.strokeText(i + 1, p.x, p.y + r * .06); x.fillStyle = INK; x.fillText(i + 1, p.x, p.y + r * .06); } x.globalAlpha = 1;
    });
    const go = Q.full && !Q.used ? 1 + .1 * Math.sin(t * 6) : 1, n = P.next, r = P.nr * go; dot(n, r, Q.full ? '#3cc24a' : '#ffcb2e'); x.strokeStyle = Q.full ? '#fff' : INK; x.lineWidth = r * .2; x.beginPath(); x.moveTo(n.x - r * .4, n.y); x.lineTo(n.x + r * .4, n.y); x.moveTo(n.x + r * .08, n.y - r * .34); x.lineTo(n.x + r * .42, n.y); x.lineTo(n.x + r * .08, n.y + r * .34); x.stroke();
    if (P.undo) { const o = P.undo, r = P.nr * .86; x.globalAlpha = Q.log.length ? 1 : .35; dot(o, r, '#fff'); x.strokeStyle = x.fillStyle = INK; x.lineWidth = r * .18; x.beginPath(); x.arc(o.x, o.y + r * .06, r * .42, -TAU * .36, TAU * .3); x.stroke(); const a = -TAU * .36, X = o.x + Math.cos(a) * r * .42, Y = o.y + r * .06 + Math.sin(a) * r * .42; x.beginPath(); x.moveTo(X - r * .34, Y + r * .16); x.lineTo(X + r * .14, Y - r * .3); x.lineTo(X + r * .18, Y + r * .3); x.fill(); x.globalAlpha = 1; }
    x.restore();
  },
  // Kamerada el kağıdın önünde durur. Parmağın ucunda seçili boya, çevresinde bekleme halkası vardır.
  colorFront(x) {
    const Q = this.color_, p = Q?.tip; if (!p) return; const { U } = this; x.save(); x.lineCap = 'round'; x.beginPath(); x.arc(p.x, p.y, U * .02, 0, TAU); x.fillStyle = this.mode.id === 'sakin' ? '#fff' : PAINTS[Q.pick]; x.fill(); x.strokeStyle = this.mode.id === 'sakin' ? INK : '#fff'; x.lineWidth = U * .007; x.stroke();
    if (Q.on && !Q.did && Q.hold > .05) for (const [c, w] of [[INK, .016], ['#fff', .01]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.arc(p.x, p.y, U * .042, -TAU / 4, -TAU / 4 + TAU * clamp(Q.hold / this.colorWait(Q.on), 0, 1)); x.stroke(); }
    x.restore();
  },
});
