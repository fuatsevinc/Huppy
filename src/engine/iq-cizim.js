// Huppio IQ Test'in resimleri: iq-sorular.js'teki düz nesneleri S boyundaki karenin içine çizer. Oyun, ana sayfadaki kart ve kapak aynı çizimi kullanır.
import { sprite } from './games.js';
import { PIECES } from './iq-sorular.js';
const TAU = Math.PI * 2, INK = '#22264d', FONT = 'Rubik,system-ui,sans-serif';
// Renkler parlaklıklarıyla da ayrılır: renk körü çocuk da ayırt eder. [açık, asıl, koyu]
export const TINT = [['#5aa2ff', '#1c63e0', '#0f3d9c'], ['#ffe27a', '#ffc021', '#c98500'], ['#ff7ea5', '#dc2b62', '#8f1240'], ['#a4f3e4', '#48d3bd', '#178a78']];
// 1'den 9'a kadar öğenin dizilişi: birim karede yerler ve bir öğenin boyu.
const ROWS = { 1: [1], 2: [2], 3: [1, 2], 4: [2, 2], 5: [2, 1, 2], 6: [3, 3], 7: [2, 3, 2], 8: [3, 2, 3], 9: [3, 3, 3] };
export function spread(n) { const R = ROWS[n] || [n], w = Math.max(...R), m = Math.max(w, R.length), s = 1 / m; return R.flatMap((k, r) => Array.from({ length: k }, (_, i) => ({ x: (i - (k - 1) / 2) * s, y: (r - (R.length - 1) / 2) * s, s }))); }

function outline(x, s, r) {
  x.beginPath(); const poly = (n, a = -TAU / 4, q = 1) => { for (let i = 0; i < n; i++) x.lineTo(Math.cos(a + i / n * TAU) * r * q, Math.sin(a + i / n * TAU) * r * q); x.closePath(); };
  if (s === 'daire') x.arc(0, 0, r * .92, 0, TAU); else if (s === 'kare') x.roundRect(-r * .8, -r * .8, r * 1.6, r * 1.6, r * .12); else if (s === 'ucgen') { x.translate(0, r * .16); poly(3, -TAU / 4, 1.1); } else if (s === 'besgen') poly(5);
  else if (s === 'yildiz') { for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .47 : r * 1.05, a = i / 10 * TAU - TAU / 4; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); }
  else if (s === 'arti') { const a = r * .32, b = r * .92; for (const p of [[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]]) x.lineTo(...p); x.closePath(); }
  else { for (const p of [[0, -1], [.78, -.12], [.32, -.12], [.32, .92], [-.32, .92], [-.32, -.12], [-.78, -.12]]) x.lineTo(p[0] * r, p[1] * r); x.closePath(); }   // ok, ucu yukarı
}
function shape(x, f, X, Y, r) {
  const [light, main, dark] = TINT[f.c]; x.save(); x.translate(X, Y); x.rotate((f.r || 0) * TAU / 360); outline(x, f.s, r); const g = x.createLinearGradient(-r * .6, -r, r * .6, r); g.addColorStop(0, light); g.addColorStop(.5, main); g.addColorStop(1, dark);
  if (f.f === 'bos') { x.fillStyle = '#ffffff'; x.fill(); x.save(); x.clip(); x.strokeStyle = main; x.lineWidth = r * .46; x.stroke(); x.restore(); }
  else if (f.f === 'cizgi') { x.fillStyle = '#ffffff'; x.fill(); x.save(); x.clip(); x.strokeStyle = main; x.lineWidth = r * .2; x.beginPath(); for (let i = -4; i < 5; i++) { x.moveTo(i * r * .42 - r * 1.2, r * 1.2); x.lineTo(i * r * .42 + r * 1.2, -r * 1.2); } x.stroke(); x.restore(); outline2(x, f, r); }
  else { x.fillStyle = g; x.fill(); }
  x.lineJoin = 'round'; x.lineWidth = r * .09; x.strokeStyle = dark; x.stroke(); x.restore();
}
// Çizgili dolgudan sonra dış çizgi yeniden kurulur.
function outline2(x, f, r) { if (f.s === 'ucgen') x.translate(0, -r * .16); outline(x, f.s, r); }
function pic(x, name, X, Y, S) { x.drawImage(sprite(name), X - S / 2, Y - S / 2, S, S); }
let shade; function dark(x, name, X, Y, S) { shade ??= document.createElement('canvas'); shade.width = shade.height = 400; const q = shade.getContext('2d'); q.drawImage(sprite(name), 0, 0, 400, 400); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#2b2f52'; q.fillRect(0, 0, 400, 400); x.drawImage(shade, X - S / 2, Y - S / 2, S, S); }
export function word(x, t, X, Y, z, c = INK, w = null) { x.font = `800 ${z}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (w) { const m = x.measureText(t).width || 1; if (m > w) x.font = `800 ${z * w / m}px ${FONT}`; } x.fillStyle = c; x.fillText(t, X, Y + z * .06); }

// Kareli parçanın kareleri: önce ayna (m), sonra çeyrek dönüşler (r), en son aynadaki görüntü (flip).
export function tiles({ s, r = 0, m, flip }) { let P = PIECES[s].map(([a, b]) => [m ? -a : a, b]); for (let i = 0; i < r % 4; i++) P = P.map(([a, b]) => [-b, a]); if (flip) P = P.map(([a, b]) => [-a, b]); const x0 = Math.min(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])); return P.map(([a, b]) => [a - x0, b - y0]).sort((p, q) => p[1] - q[1] || p[0] - q[0]); }
function piece(x, f, X, Y, S) {
  const P = tiles(f), w = Math.max(...P.map(p => p[0])) + 1, h = Math.max(...P.map(p => p[1])) + 1, u = S * .94 / 4, [light, main, dark] = TINT[f.c]; for (const [a, b] of P) { const px = X + (a - w / 2) * u, py = Y + (b - h / 2) * u, g = x.createLinearGradient(px, py, px + u, py + u); g.addColorStop(0, light); g.addColorStop(.45, main); g.addColorStop(1, dark); x.fillStyle = g; x.beginPath(); x.roundRect(px + u * .03, py + u * .03, u * .94, u * .94, u * .14); x.fill(); x.lineWidth = u * .06; x.strokeStyle = dark; x.stroke(); x.fillStyle = '#ffffff50'; x.beginPath(); x.roundRect(px + u * .14, py + u * .12, u * .72, u * .16, u * .08); x.fill(); }
}
function cubes(x, { h, c }, X, Y, S) {
  const n = h.length, top = Math.max(...h.flat()), CX = Math.cos(TAU / 12), u = S / Math.max(2 * n * CX, n + top) * .98, [light, main, dark] = TINT[c], at = (a, b, z) => [X + (a - b) * CX * u, Y + ((a + b) * .5 - z) * u + (top - n) * u / 2], face = (P, col) => { x.beginPath(); P.forEach(p => x.lineTo(...at(...p))); x.closePath(); x.fillStyle = col; x.fill(); x.lineJoin = 'round'; x.lineWidth = u * .045; x.strokeStyle = '#0c1a3c'; x.stroke(); };
  face([[0, 0, 0], [n, 0, 0], [n, n, 0], [0, n, 0]], '#00000012'); for (let k = 0; k < 2 * n; k++) for (let b = 0; b < n; b++) { const a = k - b; if (a < 0 || a >= n) continue; for (let z = 0; z < h[b][a]; z++) { face([[a, b, z + 1], [a + 1, b, z + 1], [a + 1, b + 1, z + 1], [a, b + 1, z + 1]], light); face([[a, b + 1, z], [a + 1, b + 1, z], [a + 1, b + 1, z + 1], [a, b + 1, z + 1]], main); face([[a + 1, b, z], [a + 1, b + 1, z], [a + 1, b + 1, z + 1], [a + 1, b, z + 1]], dark); } }
}
const SHEET = '#fff6dc', EDGE = '#b98b45';
function sheet(x, X, Y, w, h, c = SHEET, dash = null) { x.beginPath(); x.rect(X, Y, w, h); if (c) { x.fillStyle = c; x.fill(); } x.setLineDash(dash || []); x.strokeStyle = EDGE; x.stroke(); x.setLineDash([]); }
const hole = (x, X, Y, r) => { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = '#3a3f66'; x.fill(); };
function paper(x, f, X, Y, S) {
  const s = S * .84, a = X - s / 2, b = Y - s / 2, u = s / 4; x.lineWidth = s * .022; x.lineJoin = 'round';
  if (f.k === 'paper') { sheet(x, a, b, s, s); x.save(); x.globalAlpha = .35; x.lineWidth = s * .012; x.setLineDash([s * .04, s * .04]); x.strokeStyle = EDGE; x.beginPath(); x.moveTo(X, b); x.lineTo(X, b + s); x.moveTo(a, Y); x.lineTo(a + s, Y); x.stroke(); x.restore(); for (const i of f.holes) hole(x, a + (i % 4 + .5) * u, b + ((i / 4 | 0) + .5) * u, u * .28); return; }
  const arrow = (P, h) => { x.strokeStyle = x.fillStyle = '#dc2b62'; x.lineWidth = s * .04; x.beginPath(); x.moveTo(...P[0]); x.quadraticCurveTo(...P[1], ...P[2]); x.stroke(); x.beginPath(); h.forEach(p => x.lineTo(...p)); x.closePath(); x.fill(); };
  if (f.k === 'fold') {
    if (f.way === 'sol') { sheet(x, a, b, s, s); sheet(x, a, b, s / 2, s, '#ffe3ae'); x.strokeStyle = INK; x.setLineDash([s * .06, s * .045]); x.beginPath(); x.moveTo(X, b); x.lineTo(X, b + s); x.stroke(); x.setLineDash([]); const y = Y - s * .02; arrow([[a + u * .9, y], [X, y - s * .34], [a + s - u * 1.05, y - s * .07]], [[a + s - u * .72, y + s * .04], [a + s - u * 1.4, y - s * .02], [a + s - u * .85, y - s * .17]]); }
    else { sheet(x, a, b, s / 2, s, null, [s * .03, s * .03]); sheet(x, X, b, s / 2, s); sheet(x, X, b, s / 2, s / 2, '#ffe3ae'); x.strokeStyle = INK; x.setLineDash([s * .06, s * .045]); x.beginPath(); x.moveTo(X, Y); x.lineTo(a + s, Y); x.stroke(); x.setLineDash([]); const c = X + u * .6; arrow([[c, b + u * .7], [c + s * .36, Y - s * .04], [c + s * .09, b + s - u * 1.05]], [[c - s * .02, b + s - u * .72], [c + s * .19, b + s - u * .9], [c + s * .04, b + s - u * 1.4]]); }
    return;
  }
  sheet(x, a, b, s, s, null, [s * .03, s * .03]); const y = f.twice ? Y : b; sheet(x, X, y, s / 2, b + s - y, '#ffe3ae'); for (const i of f.holes) hole(x, a + (i % 4 + .5) * u, b + ((i / 4 | 0) + .5) * u, u * .28);
}
const SEGS = [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 1], [1, 0, 0, 1], [.5, 0, .5, 1], [0, .5, 1, .5]];

// f'yi ortası (X, Y) olan S boyundaki kareye çizer. w: yan yana dizilen sıranın sığacağı genişlik.
export function drawFig(x, f, X, Y, S, w = S) {
  x.save(); x.lineCap = 'round'; const s = S * .8, a = X - s / 2, b = Y - s / 2;
  if (f.k === 'thing') { if (f.dark) dark(x, f.v, X, Y, S); else if (f.half) { x.beginPath(); x.rect(X - S / 2, Y - S / 2, S / 2, S); x.clip(); pic(x, f.v, X, Y, S); } else pic(x, f.v, X, Y, S); if (f.half) { x.restore(); x.save(); x.strokeStyle = INK; x.lineWidth = S * .014; x.setLineDash([S * .05, S * .035]); x.beginPath(); x.moveTo(X, Y - S * .46); x.lineTo(X, Y + S * .46); x.stroke(); } }
  else if (f.k === 'pile') for (const p of spread(f.n)) pic(x, f.v, X + p.x * S, Y + p.y * S, p.s * S * 1.02);
  else if (f.k === 'shape') { const L = spread(f.n || 1); for (const p of L) shape(x, f, X + p.x * s * 1.1, Y + p.y * s * 1.1, p.s * s * (L.length > 1 ? .46 : .46) * (f.z || 1)); }
  else if (f.k === 'num') word(x, String(f.v), X, Y, S * .56, INK, S * .9);
  else if (f.k === 'op') word(x, f.v, X, Y, S * .5, '#6a6f98');
  else if (f.k === 'ask') { const r = S * .4; x.beginPath(); x.roundRect(X - r, Y - r, r * 2, r * 2, r * .3); x.fillStyle = '#ffffff'; x.fill(); x.setLineDash([r * .2, r * .2]); x.lineWidth = r * .09; x.strokeStyle = '#7a4be0'; x.stroke(); word(x, '?', X, Y, r * 1.3, '#7a4be0'); }
  else if (f.k === 'dots') for (const p of spread(f.n)) { const r = Math.min(.14, p.s * .34) * S, g = x.createRadialGradient(X + p.x * s - r * .3, Y + p.y * s - r * .3, 0, X + p.x * s, Y + p.y * s, r); g.addColorStop(0, '#6d74b8'); g.addColorStop(1, INK); x.fillStyle = g; x.beginPath(); x.arc(X + p.x * s, Y + p.y * s, r, 0, TAU); x.fill(); }
  else if (f.k === 'ring') { const R = s * .42, P = i => [X + Math.sin(i / 8 * TAU) * R, Y - Math.cos(i / 8 * TAU) * R]; x.strokeStyle = '#c3c8e4'; x.lineWidth = s * .03; x.beginPath(); x.arc(X, Y, R, 0, TAU); x.stroke(); for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(...P(i), s * .045, 0, TAU); x.fillStyle = '#c3c8e4'; x.fill(); } shape(x, { s: 'daire', c: 0 }, ...P(f.a), s * .135); shape(x, { s: 'kare', c: 1 }, ...P(f.b), s * .135); }
  else if (f.k === 'lines') { x.strokeStyle = '#d5d9ee'; x.lineWidth = s * .015; x.strokeRect(a, b, s, s); x.strokeStyle = INK; x.lineWidth = s * .065; SEGS.forEach(([p, q, r, t], i) => { if (f.on >> i & 1) { x.beginPath(); x.moveTo(a + p * s, b + q * s); x.lineTo(a + r * s, b + t * s); x.stroke(); } }); }
  else if (f.k === 'piece') piece(x, f, X, Y, S);
  else if (f.k === 'mirror') { const w = S * .16; const g = x.createLinearGradient(X - w, 0, X + w, 0); g.addColorStop(0, '#8fd6f2'); g.addColorStop(.5, '#eefbff'); g.addColorStop(1, '#7cc3e4'); x.fillStyle = g; x.beginPath(); x.roundRect(X - w / 2, Y - S * .46, w, S * .92, w * .4); x.fill(); x.lineWidth = S * .025; x.strokeStyle = '#8a5a2a'; x.stroke(); }
  else if (f.k === 'cubes') cubes(x, f, X, Y, S * .94);
  else if (f.k === 'grid') { const u = s / f.n; for (let i = 0; i < f.n * f.n; i++) { const on = f.on.includes(i), px = a + i % f.n * u, py = b + (i / f.n | 0) * u; x.beginPath(); x.roundRect(px + u * .05, py + u * .05, u * .9, u * .9, u * .16); if (on) { const g = x.createLinearGradient(px, py, px + u, py + u); TINT[f.c].forEach((c, k) => g.addColorStop(k / 2, c)); x.fillStyle = g; } else x.fillStyle = '#eceefa'; x.fill(); x.lineWidth = u * .05; x.strokeStyle = on ? TINT[f.c][2] : '#c3c8e4'; x.stroke(); } }
  else if (f.k === 'sira') { const n = f.v.length, u = Math.min(S, w / n); f.v.forEach((v, i) => pic(x, v, X + (i - (n - 1) / 2) * u, Y, u * .96)); }
  else paper(x, f, X, Y, S);
  x.restore();
}
