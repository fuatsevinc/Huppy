// Kayıp ışık oyununun çizimleri: bulut denizi, uçan adalar, deniz feneri, Puf ve dev kaplumbağa. Hepsi kodla çizilir, kapak ve kart da buradan alır.
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rand = i => { const v = Math.sin(i * 91.7 + 47.3) * 24634.6345; return v - Math.floor(v); };
export const SPARKS = ['#ffcf3f', '#56e6d0', '#ff86b8'];
// Bölümlerin havası: göğün üstü ve altı, uzak ve yakın bulutlar, yıldız sayısı.
const AIR = {
  gece: ['#1b1650', '#7a4fb0', '#8f74cf', '#5a4699', 60], ruzgar: ['#2b6fb8', '#ffd9b0', '#ffe9d6', '#b9d8f2', 0], magara: ['#120f33', '#2f2766', '#2a2358', '#1c1742', 0],
  aksam: ['#3a2f7d', '#ff9f8a', '#e78fb0', '#8f5fa8', 24], safak: ['#5aa9e8', '#ffe6b5', '#fff4e2', '#ffd0b8', 0],
};
const bank = (x, W, y, h, c, seed) => { x.fillStyle = c; x.beginPath(); x.moveTo(-h, y + h * 9); for (let X = -h, i = 0; X < W + h * 2; i++) { const r = h * (.7 + rand(seed + i) * .8); x.arc(X, y + rand(seed + i + 50) * h * .4, r, Math.PI, 0); X += r * 1.35; } x.lineTo(W + h * 2, y + h * 9); x.closePath(); x.fill(); };
export function sky(x, W, H, name, t = 0) {
  const [a, b, far, near, stars] = AIR[name], U = Math.min(W, H), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(.85, b); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff'; for (let i = 0; i < stars; i++) { x.globalAlpha = .35 + .5 * Math.abs(Math.sin(t * .8 + i)); x.beginPath(); x.arc(rand(i) * W, rand(i + 99) * H * .6, U * (.0015 + rand(i + 7) * .0025), 0, TAU); x.fill(); } x.globalAlpha = 1;
  if (name === 'magara') { cave(x, W, H, U); return; }
  x.globalAlpha = .55; bank(x, W, H * .8 + Math.sin(t * .4) * U * .006, U * .1, far, 3); x.globalAlpha = .85; bank(x, W, H * .92 + Math.sin(t * .5 + 1) * U * .008, U * .12, near, 23); x.globalAlpha = 1;
}
function cave(x, W, H, U) {
  for (const [d, c, s] of [[.2, '#3b3180', 5], [.11, '#241d55', 40]]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, 0); for (let i = 0; i <= 14; i++) x.lineTo(i / 14 * W, i % 2 ? U * d * (.5 + rand(s + i)) : U * .03); x.lineTo(W, 0); x.fill(); x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 14; i++) x.lineTo(i / 14 * W, H - (i % 2 ? U * d * (.4 + rand(s + i + 20)) : U * .05)); x.lineTo(W, H); x.fill(); }
}
export function glow(x, X, Y, r, c, a = 1) { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, c); g.addColorStop(1, c + '00'); x.save(); x.globalAlpha *= a; x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.restore(); }
// Kıvılcım: içi parlak, dört uçlu ışık.
export function spark(x, X, Y, r, k, t = 0) {
  const c = SPARKS[k % 3]; glow(x, X, Y, r * 2.6, c, .75); x.save(); x.translate(X, Y); x.rotate(Math.sin(t * 2 + k) * .25); const s = r * (1 + .07 * Math.sin(t * 6 + k)); x.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? s * .42 : s * 1.12, a = i / 8 * TAU; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.lineJoin = 'round'; x.lineWidth = r * .22; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = c; x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, r * .3, 0, TAU); x.fill(); x.restore();
}
// Uçan ada: üstü çimen, altı sivrilen kaya. s adanın yarı genişliği.
export function island(x, X, Y, s, green = '#5fbf7a') {
  x.save(); x.translate(X, Y); x.fillStyle = '#7d5f8f'; x.beginPath(); x.moveTo(-s, 0); x.lineTo(-s * .62, s * .42); x.lineTo(-s * .3, s * .5); x.lineTo(-s * .05, s * .98); x.lineTo(s * .25, s * .55); x.lineTo(s * .66, s * .38); x.lineTo(s, 0); x.fill(); x.fillStyle = '#9a79a8'; x.beginPath(); x.moveTo(-s, 0); x.lineTo(-s * .62, s * .42); x.lineTo(-s * .4, s * .08); x.lineTo(-s * .05, s * .6); x.lineTo(s * .1, 0); x.fill();
  x.fillStyle = green; x.beginPath(); x.ellipse(0, 0, s * 1.04, s * .2, 0, 0, TAU); x.fill(); x.fillStyle = '#ffffff30'; x.beginPath(); x.ellipse(-s * .2, -s * .05, s * .7, s * .09, 0, 0, TAU); x.fill(); x.restore();
}
// Fener kulesi. (X, Y) tabanı, s boyu. lit 0 ile 1 arası ışık. Lambanın yeri lampAt ile bulunur.
export const lampAt = (X, Y, s) => ({ x: X, y: Y - s * .82 });
export function tower(x, X, Y, s, lit = 0, t = 0) {
  const L = lampAt(X, Y, s); if (lit > 0) { x.save(); x.globalAlpha = .4 * lit; x.fillStyle = '#ffe98a'; for (const d of [0, Math.PI]) { const a = Math.sin(t * .7) * .18 + d; x.beginPath(); x.moveTo(L.x, L.y); x.lineTo(L.x + Math.cos(a - .13) * s * 2.6, L.y + Math.sin(a - .13) * s * 2.6); x.lineTo(L.x + Math.cos(a + .13) * s * 2.6, L.y + Math.sin(a + .13) * s * 2.6); x.fill(); } x.restore(); }
  x.save(); x.translate(X, Y); x.scale(s, s); x.lineJoin = 'round'; x.lineWidth = .014; x.strokeStyle = INK;
  const w = y => .1 + .065 * (1 + y / .7), body = () => { x.beginPath(); x.moveTo(-w(0), 0); x.quadraticCurveTo(-w(-.35) * .86, -.35, -w(-.7), -.7); x.lineTo(w(-.7), -.7); x.quadraticCurveTo(w(-.35) * .86, -.35, w(0), 0); x.closePath(); };
  body(); x.fillStyle = '#fff3e0'; x.fill(); x.save(); body(); x.clip(); x.fillStyle = '#2fa7a0'; for (const y of [-.62, -.38, -.14]) { x.beginPath(); x.moveTo(-.3, y + .05); x.lineTo(.3, y - .05); x.lineTo(.3, y + .06); x.lineTo(-.3, y + .16); x.fill(); } x.fillStyle = '#1c143022'; x.fillRect(.03, -.8, .3, .9); x.restore(); body(); x.stroke();
  x.fillStyle = '#7a4a8c'; x.beginPath(); x.roundRect(-.045, -.12, .09, .12, [.045, .045, 0, 0]); x.fill(); x.stroke();
  x.fillStyle = '#5b3f8f'; x.beginPath(); x.roundRect(-.145, -.735, .29, .045, .015); x.fill(); x.stroke(); x.fillStyle = lit > .5 ? '#ffe98a' : '#59638f'; x.beginPath(); x.roundRect(-.085, -.9, .17, .165, .03); x.fill(); x.stroke(); x.beginPath(); x.moveTo(0, -.9); x.lineTo(0, -.735); x.stroke();
  x.fillStyle = '#ff9d4a'; x.beginPath(); x.moveTo(-.12, -.9); x.quadraticCurveTo(-.09, -1.02, 0, -1.04); x.quadraticCurveTo(.09, -1.02, .12, -.9); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.arc(0, -1.055, .02, 0, TAU); x.fill(); x.stroke(); x.restore(); if (lit > 0) glow(x, L.x, L.y, s * .42, '#fff0a0', lit);
}
// Uçan tekne: küçük gövde, balon yelken.
export function boat(x, X, Y, s, c = '#ff8f6b', t = 0) {
  x.save(); x.translate(X, Y + Math.sin(t * 1.6 + X) * s * .06); x.rotate(Math.sin(t * 1.1 + X) * .05); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = s * .035; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -s * .45); x.stroke(); x.fillStyle = c; x.beginPath(); x.ellipse(0, -s * .72, s * .42, s * .32, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#ffffff55'; x.beginPath(); x.ellipse(0, -s * .72, s * .15, s * .32, 0, 0, TAU); x.fill();
  x.fillStyle = '#9b6240'; x.beginPath(); x.moveTo(-s * .45, 0); x.lineTo(s * .45, 0); x.quadraticCurveTo(s * .3, s * .28, 0, s * .28); x.quadraticCurveTo(-s * .3, s * .28, -s * .45, 0); x.fill(); x.stroke(); x.restore();
}
// Huppio'nun kâğıt planörü. draw robotu çizer: (x, X, Y, boy).
export function glider(x, X, Y, s, tilt, draw) {
  x.save(); x.translate(X, Y); x.rotate(tilt); draw(x, -s * .05, -s * .32, s * 1.05); x.lineJoin = 'round'; x.lineWidth = s * .04; x.strokeStyle = INK; x.fillStyle = '#ffd9ec'; x.beginPath(); x.moveTo(s * 1.05, s * .06); x.lineTo(-s * .85, -s * .16); x.lineTo(-s * .5, s * .16); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#ff86b8'; x.beginPath(); x.moveTo(s * 1.05, s * .06); x.lineTo(-s * .5, s * .16); x.lineTo(-s * .7, s * .44); x.closePath(); x.fill(); x.stroke(); x.restore();
}
// Bulut gövdesi; Puf da fırtına bulutları da bundan yapılır. r yarı genişlik.
const LOBES = [[-.62, .12, .38], [-.25, -.2, .46], [.25, -.24, .5], [.64, .1, .38], [0, .18, .5]];
export function cloud(x, X, Y, r, c, edge = INK) { for (const [e, f] of [[r * .05, edge], [0, c]]) { x.fillStyle = f; for (const [a, b, q] of LOBES) { x.beginPath(); x.arc(X + a * r, Y + b * r, q * r + e, 0, TAU); x.fill(); } } }
export function storm(x, X, Y, r, t) { cloud(x, X, Y, r, '#5b5f86'); x.fillStyle = '#ffffff22'; x.beginPath(); x.ellipse(X - r * .1, Y - r * .35, r * .5, r * .2, 0, 0, TAU); x.fill(); x.save(); x.translate(X, Y + r * .5); x.scale(r, r); x.globalAlpha = .7 + .3 * Math.sin(t * 9 + X); x.fillStyle = '#ffd84a'; x.strokeStyle = INK; x.lineWidth = .05; x.lineJoin = 'round'; x.beginPath(); for (const p of [[.1, -.1], [-.22, .32], [-.02, .32], [-.12, .72], [.26, .2], [.06, .2], [.24, -.1]]) x.lineTo(...p); x.closePath(); x.stroke(); x.fill(); x.restore(); }
// Puf: utangaç küçük bulut. joy 0 üzgün ve gri, 1 neşeli ve bembeyaz.
export function puf(x, X, Y, r, joy, t = 0) {
  const m = (a, b) => Math.round(a + (b - a) * joy), hop = Math.sin(t * (2 + joy * 4)) * r * .04 * (1 + joy), y = Y - hop; if (joy > .6) glow(x, X, y, r * 1.7, '#fff3c0', (joy - .6) * 1.4); cloud(x, X, y, r, `rgb(${m(140, 255)},${m(146, 250)},${m(184, 255)})`);
  if (joy < .7) for (let i = 0; i < 5; i++) { const u = (t * .9 + i * .37) % 1; x.globalAlpha = (1 - u) * (1 - joy); x.fillStyle = '#6cc7ff'; x.beginPath(); x.ellipse(X + (i - 2) * r * .32, y + r * (.72 + u * .8), r * .04, r * .075, 0, 0, TAU); x.fill(); } x.globalAlpha = 1;
  x.lineCap = 'round'; x.strokeStyle = INK; x.fillStyle = INK; x.lineWidth = r * .055; for (const s of [-1, 1]) { x.beginPath(); if (joy > .75) { x.arc(X + s * r * .27, y + r * .06, r * .09, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); } else { x.arc(X + s * r * .27, y + r * .02, r * .075, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X + s * r * .27 + r * .025, y - r * .01, r * .027, 0, TAU); x.fill(); x.fillStyle = INK; } }
  x.fillStyle = '#ff9fb8'; x.globalAlpha = .35 + .5 * joy; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(X + s * r * .47, y + r * .2, r * .11, r * .07, 0, 0, TAU); x.fill(); } x.globalAlpha = 1; const bend = (joy - .45) * r * .32; x.beginPath(); x.moveTo(X - r * .14, y + r * .24); x.quadraticCurveTo(X, y + r * .24 + bend, X + r * .14, y + r * .24); x.stroke();
}
// Sırtında orman taşıyan dev kaplumbağa. awake 0 uykuda, 1 uyanık; s yarı genişlik.
export function turtle(x, X, Y, s, awake, t = 0) {
  const b = Math.sin(t * 1.4) * s * .012 * (1 - awake); x.save(); x.translate(X, Y); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = s * .022; x.fillStyle = '#e0b46a';
  for (const [a, q] of [[-.62, .3], [.42, -.25]]) { x.beginPath(); x.ellipse(a * s, s * .26, s * .24, s * .11, q, 0, TAU); x.fill(); x.stroke(); }
  x.beginPath(); x.moveTo(-s * .8, s * .12); x.quadraticCurveTo(-s * 1.05, s * .14, -s * 1.1, s * .28); x.quadraticCurveTo(-s * .9, s * .28, -s * .74, s * .24); x.fill(); x.stroke();
  const hx = s * 1.02, hy = s * (.06 - .1 * awake); x.beginPath(); x.moveTo(s * .66, s * .02); x.quadraticCurveTo(s * .8, hy - s * .05, hx - s * .12, hy - s * .1); x.lineTo(hx - s * .06, hy + s * .17); x.quadraticCurveTo(s * .8, s * .26, s * .62, s * .22); x.fill(); x.stroke(); x.beginPath(); x.ellipse(hx, hy, s * .23, s * .18, .08, 0, TAU); x.fill(); x.stroke();
  x.save(); x.translate(0, b); x.fillStyle = '#4f8f7b'; x.beginPath(); x.moveTo(-s * .88, s * .2); x.bezierCurveTo(-s * .8, -s * .5, s * .7, -s * .56, s * .8, s * .2); x.quadraticCurveTo(0, s * .34, -s * .88, s * .2); x.fill(); x.stroke(); x.fillStyle = '#6fb598'; for (const [a, c, r] of [[-.46, -.02, .15], [-.06, -.14, .18], [.36, -.02, .15]]) { x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo((a + Math.cos(i * TAU / 6) * r) * s, (c + Math.sin(i * TAU / 6) * r * .75) * s); x.closePath(); x.fill(); }
  for (const [a, c, k] of [[-.5, -.2, .8], [-.26, -.31, 1.1], [.04, -.35, .9], [.3, -.28, 1.15], [.52, -.13, .75]]) { x.fillStyle = '#8a5a44'; x.fillRect((a - .012) * s, (c - .06 * k) * s, s * .024, s * .09 * k); x.fillStyle = k > 1 ? '#ff9d7a' : '#f7c35c'; x.beginPath(); x.arc(a * s, (c - .12 * k) * s, s * .075 * k, 0, TAU); x.fill(); x.stroke(); } x.restore();
  const ey = hy - s * .03; x.beginPath(); if (awake > .5) { x.fillStyle = '#fff'; x.arc(hx + s * .07, ey, s * .065, 0, TAU); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(hx + s * (.07 + .02 * Math.sin(t * 4)), ey, s * .032, 0, TAU); x.fill(); } else { x.arc(hx + s * .07, ey - s * .02, s * .055, .15 * Math.PI, (.85 - awake * .5) * Math.PI); x.stroke(); }
  x.beginPath(); x.arc(hx + s * .13, hy + s * .05, s * .06, .1 * Math.PI, .8 * Math.PI); x.stroke();
  if (!awake) { x.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const u = (t * .35 + i / 3) % 1; x.globalAlpha = Math.sin(u * Math.PI); x.font = `700 ${s * (.1 + u * .1)}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.fillText('z', hx + s * (.12 + u * .15), hy - s * (.25 + u * .4)); } } x.restore();
}
// Mağaranın şarkı söyleyen kristali.
export const GEMS = ['#ff6f91', '#ffc93f', '#4fd8a8', '#6aa8ff'];
export function gem(x, X, Y, r, k, hit = 0) {
  const c = GEMS[k]; glow(x, X, Y, r * (1.5 + hit), c, .25 + .75 * hit); x.save(); x.translate(X, Y); x.scale(r * (1 + hit * .12), r * (1 + hit * .12)); x.lineJoin = 'round'; x.lineWidth = .06; x.strokeStyle = hit > .3 ? '#fff' : INK; const n = 4 + k, top = -1;
  x.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU - TAU / 4; x.lineTo(Math.cos(a) * .82, Math.sin(a)); } x.closePath(); x.fillStyle = c; x.globalAlpha = .75 + .25 * hit; x.fill(); x.stroke(); x.globalAlpha = 1; x.fillStyle = '#ffffff70'; x.beginPath(); x.moveTo(0, top * .8); x.lineTo(-.45, -.1); x.lineTo(-.1, .1); x.closePath(); x.fill(); x.restore();
}
// Hikâyenin dokuz resmi. bot(x, ad, X, Y, boy) robotu çizer; lift, altta yazıya ayrılan yerin üst kenarıdır.
export function pageArt(x, n, W, H, t, lift, bot) {
  const U = Math.min(W, H), wide = W > H, air = ['gece', 'gece', 'ruzgar', 'magara', 'aksam', 'gece', 'gece', 'safak', 'safak'][n], base = lift * .93, s = Math.min(base * .72, W * .75), home = lit => { island(x, W * .5, base, s * .42); tower(x, W * .5, base, s, lit, t); }; sky(x, W, H, air, t);
  if (n === 0) { home(1); boat(x, W * .17, base * .8, U * .16, '#ff8f6b', t); boat(x, W * .84, base * .64, U * .13, '#56c9e6', t); }
  else if (n === 1) { home(0); for (let i = 0; i < 3; i++) { const u = clamp(t * .45 - i * .15, 0, 1), L = lampAt(W * .5, base, s), a = [-2.7, -1.2, -.35][i]; spark(x, L.x + Math.cos(a) * u * W * .36, L.y + Math.sin(a) * u * base * .1 + u * u * base * [.3, .05, .25][i], U * .035, i, t); } }
  else if (n === 2) { island(x, W * .3, base * .95, U * .24); glider(x, W * (wide ? .52 : .55), base * .62 + Math.sin(t * 2) * U * .012, U * .19, -.12, (y, a, b, h) => bot(y, 'robot-sevinc', a, b, h)); }
  else if (n === 3) { spark(x, W * .2, base * .5, U * .045, 0, t); [0, 1, 2, 3].forEach(k => gem(x, W * (.42 + k * .14), base * (.72 - (k % 2) * .16), U * .065, k, .5 + .5 * Math.sin(t * 3 - k))); bot(x, 'robot-merhaba', W * .2, base * .78, U * .28); }
  else if (n === 4) { turtle(x, W * .52, base * .8, Math.min(W * .34, U * .5), 0, t); bot(x, 'robot-dusun', W * .13, base * .5, U * .24); }
  else if (n === 5) { home(0); puf(x, W * (wide ? .75 : .78), base * .45, U * .13, 0, t); bot(x, 'robot-merhaba', W * (wide ? .25 : .2), base * .62, U * .26); }
  else if (n === 6) { puf(x, W * .62, base * .55, U * .2, .05, t); bot(x, 'robot-uzgun', W * .27, base * .65, U * .3); }
  else if (n === 7) { home(1); boat(x, W * .15, base * .75, U * .16, '#ff8f6b', t); boat(x, W * .85, base * .7, U * .15, '#56c9e6', t); boat(x, W * .78, base * .4, U * .1, '#b98af0', t); }
  else { island(x, W * .5, base * .95, U * .34); puf(x, W * .5 + U * .2, base * .62, U * .16, 1, t); bot(x, 'robot-sevinc', W * .5 - U * .19, base * .68, U * .34); [0, 1, 2].forEach(i => spark(x, W * .5 + (i - 1) * U * .24, base * .26 + Math.sin(t * 2 + i) * U * .02, U * .03, i, t)); }
}
