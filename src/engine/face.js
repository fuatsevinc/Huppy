// Yüz: kameradaki yüzün birkaç noktası, çizilmiş gülen kafatası ve kamerasız oyundaki çizgi aile.
// Yüzün kim olduğu bulunmaz; yalnızca gözün, ağzın ve çenenin yeri kullanılır, onlar da cihazdan çıkmaz.
const TAU = Math.PI * 2, INK = '#1c1430', BONE = '#fff6dc', GOLD = '#ffcb2e', mix = (a, b, f) => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }), gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Yüz takibinin 478 noktasından kullanılanlar. İlk 36'sı alından başlayan yüz çevresidir.
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const MORE = [33, 133, 159, 145, 362, 263, 386, 374, 4, 61, 291, 13, 14, 50, 280];
export const FACE = [...OVAL, ...MORE];
const [E1A, E1B, L1T, L1B, E2A, E2B, L2T, L2B, NOSE, M1, M2, LIPT, LIPB, CH1, CH2] = MORE.map((_, i) => 36 + i);

// p: FACE sırasındaki noktalar. Ekranda soldaki göz ve ağız kenarı önce gelir, görüntü aynalı olsa da olmasa da.
export function readFace(p) {
  const eye = (a, b, t, l) => ({ ...mix(p[a], p[b], .5), shut: gap(p[t], p[l]) < gap(p[a], p[b]) * .15 }), eyes = [eye(E1A, E1B, L1T, L1B), eye(E2A, E2B, L2T, L2B)], h = gap(p[0], p[18]) || 1;
  const d = { x: (p[18].x - p[0].x) / h, y: (p[18].y - p[0].y) / h }; const r = { x: d.y, y: -d.x }, flip = (p[8].x - p[28].x) * r.x + (p[8].y - p[28].y) * r.y < 0;   // r: yüzün sağına giden yön
  if (flip) eyes.reverse();   // aynalı görüntü
  return { p, oval: p.slice(0, 36), eyes, h, w: gap(p[8], p[28]), down: d, right: r, c: mix(eyes[0], eyes[1], .5), top: p[0], chin: p[18], nose: p[NOSE], lips: flip ? [p[M2], p[M1]] : [p[M1], p[M2]], lipT: p[LIPT], lipB: p[LIPB], cheeks: [p[CH1], p[CH2]], open: gap(p[LIPT], p[LIPB]) / h };
}
// Çizilmiş yüzün noktaları: orta nokta x, y; h alından çeneye boy; roll yatma, yaw sağa sola dönme, open ağız açıklığı.
export function faceAt(x, y, h, { roll = 0, yaw = 0, open = 0, shut = false } = {}) {
  const c = Math.cos(roll), s = Math.sin(roll), at = (a, b) => ({ x: x + (a * c - b * s) * h, y: y + (a * s + b * c) * h }), low = b => b > .1 ? b + open * .55 * Math.min(1, (b - .1) / .25) : b, k = shut ? .004 : .025, v = yaw * .12;
  const oval = OVAL.map((_, i) => { const a = i / 36 * TAU, b = -Math.cos(a) * .5; const q = Math.sin(a); return at(Math.sign(q) * Math.abs(q) ** .8 * .4, low(b)); });
  return [...oval, at(-.24 + v, -.09), at(-.1 + v, -.09), at(-.17 + v, -.09 - k), at(-.17 + v, -.09 + k), at(.1 + v, -.09), at(.24 + v, -.09), at(.17 + v, -.09 - k), at(.17 + v, -.09 + k), at(v * 1.6, .08), at(-.14 + v, .25 + open * .2), at(.14 + v, .25 + open * .2), at(v, .24), at(v, .25 + open * .75), at(-.22 + v, .1), at(.22 + v, .1)];
}

const curve = (x, pts) => { const n = pts.length; x.moveTo((pts[n - 1].x + pts[0].x) / 2, (pts[n - 1].y + pts[0].y) / 2); pts.forEach((p, i) => { const q = pts[(i + 1) % n]; x.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2); }); x.closePath(); };

// ---- kafatası. Oyuncuyla birlikte döner, göz kırpar, ağzını açar. hot: 'göz' ya da 'diş' parlar. laugh 0..1.
export function drawSkull(x, f, { hot = '', laugh = 0, t = 0 } = {}) {
  const { h, right: r, down: d, c, oval } = f, L = h * .028, at = (a, b, o = c) => ({ x: o.x + (r.x * a + d.x * b) * h, y: o.y + (r.y * a + d.y * b) * h }), dot = (p, R, col, k = 1) => { x.fillStyle = col; x.beginPath(); x.ellipse(p.x, p.y, R * h, R * h * k, tilt, 0, TAU); x.fill(); };
  const tilt = Math.atan2(r.y, r.x), bone = path => { x.beginPath(); path(); x.fillStyle = BONE; x.strokeStyle = INK; x.lineWidth = L * 2; x.stroke(); x.fill(); };
  x.save(); x.lineCap = x.lineJoin = 'round';
  // Boyun omurları
  for (let i = 3; i >= 0; i--) { const p = at(0, .13 + i * .13, f.chin); x.save(); x.translate(p.x, p.y); x.rotate(tilt); x.beginPath(); x.roundRect(-h * .13, -h * .045, h * .26, h * .09, h * .04); x.strokeStyle = INK; x.lineWidth = L * 2; x.stroke(); x.fillStyle = BONE; x.fill(); x.restore(); }
  // Ağzın içi, alt çene ve alt dişler
  const mouth = mix(f.lips[0], f.lips[1], .5), half = Math.max(.13, gap(...f.lips) / h * .52), rise = p => (p.x - c.x) * d.x + (p.y - c.y) * d.y, jaw = oval.slice(10, 27);
  dot(at(0, .02, mix(f.lipT, f.lipB, .5)), half * 1.25, '#3a1230', .5 + f.open * 2.2);
  const inner = [...Array(7)].map((_, i) => { const u = (i / 6 - .5) * 2, p = at(u * half * 1.45, 0, f.lipB); return at(0, .035 - u * u * .1, p); });
  bone(() => { jaw.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); const left = (jaw.at(-1).x - c.x) * r.x + (jaw.at(-1).y - c.y) * r.y < 0; for (const p of left ? inner : [...inner].reverse()) x.lineTo(p.x, p.y); x.closePath(); });
  const teeth = (base, s) => { for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 3, p = at(u * half, s * (.026 - u * u * .016), base), z = h * half * .29; x.save(); x.translate(p.x, p.y); x.rotate(tilt); x.beginPath(); x.roundRect(-z / 2, -z * .62, z, z * 1.24, z * .3); x.fillStyle = hot === 'diş' ? GOLD : '#fff'; x.strokeStyle = INK; x.lineWidth = L * .75; x.fill(); x.stroke(); x.restore(); } };
  teeth(f.lipB, 1);
  // Üst kafa: yüz çevresi, tepede kabarır; altta elmacıktan üst dişlere iner.
  const puff = p => { const a = -rise(p) / h, k = Math.max(0, a) * .62, m = 1.04 + Math.max(0, a) * .16, side = (p.x - c.x) * r.x + (p.y - c.y) * r.y; return at(side / h * m, -a - k); }, up = [...oval.slice(26), ...oval.slice(0, 11)].map(puff), lastSide = ((up.at(-1).x - c.x) * r.x + (up.at(-1).y - c.y) * r.y) < 0 ? -1 : 1, jawTop = s => [at(s * (half + .1), -.13, f.lipT), at(s * (half + .03), -.02, f.lipT), at(s * half * .85, .012, f.lipT)];
  bone(() => curve(x, [...up, ...jawTop(lastSide), ...jawTop(-lastSide).reverse()]));
  teeth(f.lipT, -.1);
  // Gözler: büyük yuva, parlak bebek. Kırpınca ve gülünce kapanır.
  f.eyes.forEach((e, i) => {
    const p = at((i ? 1 : -1) * .012, .005, e); dot(p, .125, hot === 'göz' ? '#8a5200' : '#2b1a55', 1.08); dot(p, .1, hot === 'göz' ? GOLD : '#452c86', 1.08);
    if (e.shut || laugh > .15) { const s = h * .062; x.save(); x.translate(p.x, p.y); x.rotate(tilt); x.strokeStyle = '#fff'; x.lineWidth = L * 1.3; x.beginPath(); x.arc(0, s * .5, s, Math.PI * 1.12, Math.PI * 1.88); x.stroke(); x.restore(); }
    else { const g = at(Math.sin(t * .9) * .014, Math.cos(t * .7) * .01, p); dot(g, .062, '#fff'); dot(g, .036, INK); dot(at(-.016, -.018, g), .013, '#fff'); }
  });
  // Burun: ters kalp
  const n = at(0, -.015, f.nose), z = h * .052; x.save(); x.translate(n.x, n.y); x.rotate(tilt); x.beginPath(); x.moveTo(0, -z); x.bezierCurveTo(z * 1.5, z * .5, z * .7, z * 1.4, 0, z * .55); x.bezierCurveTo(-z * .7, z * 1.4, -z * 1.5, z * .5, 0, -z); x.fillStyle = '#452c86'; x.fill(); x.restore();
  for (const p of f.cheeks) dot(at(0, .035, p), .05, '#ff8fa8a0', .75);
  x.strokeStyle = '#1c143038'; x.lineWidth = L * .8; const s = at(.13, -.5); x.beginPath(); x.moveTo(s.x, s.y); for (const [a, b] of [[.16, -.44], [.12, -.4], [.15, -.34]]) { const q = at(a, b); x.lineTo(q.x, q.y); } x.stroke();   // kafatası dikişi
  x.restore();
}

// ---- kamerasız oyunun çizgi insanı: gövde, yüz, saç. look: { skin, hair, shirt, long }
export function drawPerson(x, f, hands, { skin, hair, shirt, long }, H) {
  const { h, right: r, down: d, c, oval } = f, L = h * .025, at = (a, b, o = c) => ({ x: o.x + (r.x * a + d.x * b) * h, y: o.y + (r.y * a + d.y * b) * h }), neck = f.chin, top = neck.y + h * .16, W = h * .62; x.save(); x.lineCap = x.lineJoin = 'round';
  const fill = c => { x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = L; x.stroke(); };
  hands.forEach((l, i) => { const s = i ? 1 : -1, a = { x: neck.x + s * W * .85, y: top + h * .22 }, b = l[0], e = { x: (a.x + b.x) / 2 + s * h * .16, y: Math.max(a.y, b.y) + h * .3 }; for (const [q, w] of [[INK, .25 + .05], [shirt, .25]]) { x.strokeStyle = q; x.lineWidth = h * w; x.beginPath(); x.moveTo(a.x, a.y); x.quadraticCurveTo(e.x, e.y, b.x, b.y + h * .1); x.stroke(); } });
  if (long) { const a = at(0, .08); x.beginPath(); x.ellipse(a.x, a.y, h * .52, h * .68, Math.atan2(r.y, r.x), 0, TAU); fill(hair); }
  x.beginPath(); x.roundRect(neck.x - h * .13, neck.y - h * .15, h * .26, h * .4, h * .08); fill(skin); x.beginPath(); x.moveTo(neck.x - W, H + L * 3); x.lineTo(neck.x - W, top + h * .3); x.quadraticCurveTo(neck.x - W, top, neck.x - h * .2, top); x.quadraticCurveTo(neck.x, top + h * .14, neck.x + h * .2, top); x.quadraticCurveTo(neck.x + W, top, neck.x + W, top + h * .3); x.lineTo(neck.x + W, H + L * 3); x.closePath(); fill(shirt);
  for (const a of [oval[8], oval[28]]) { x.beginPath(); x.arc(a.x, a.y, h * .075, 0, TAU); fill(skin); }
  x.beginPath(); curve(x, oval); fill(skin);
  // Saç: alnın üstünde kabarık bir bere gibi
  x.beginPath(); const cap = [[-.42, .02], [-.47, -.28], [-.3, -.55], [0, -.63], [.3, -.55], [.47, -.28], [.42, .02], [.33, -.2], [.1, -.26], [-.14, -.22], [-.33, -.2]].map(([a, b]) => at(a, b)); curve(x, cap); fill(hair);
  for (const e of f.eyes) { x.fillStyle = x.strokeStyle = INK; x.lineWidth = L * 1.2; x.beginPath(); if (e.shut) { x.arc(e.x, e.y, h * .04, 0, Math.PI); x.stroke(); } else { x.ellipse(e.x, e.y, h * .032, h * .045, 0, 0, TAU); x.fill(); } }
  for (const p of f.cheeks) { x.fillStyle = '#ff6f8f60'; x.beginPath(); x.arc(p.x, p.y + h * .04, h * .055, 0, TAU); x.fill(); }
  const [a, b] = f.lips, m = mix(f.lipT, f.lipB, .5); x.beginPath(); if (f.open > .06) { x.ellipse(m.x, m.y, h * .11, h * (.03 + f.open * .5), 0, 0, TAU); fill('#7a1230'); } else { x.moveTo(a.x, a.y - h * .02); x.quadraticCurveTo(m.x, m.y + h * .09, b.x, b.y - h * .02); x.strokeStyle = INK; x.lineWidth = L * 1.2; x.stroke(); }
  for (const l of hands) drawPalm(x, l, h * .72, skin);
  x.restore();
}
const FINGERS = [[0, 1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
export function drawPalm(x, l, size, skin) {
  for (const [c, e] of [[INK, size * .05], [skin, 0]]) { x.strokeStyle = x.fillStyle = c; x.lineWidth = size * .13 + e; x.beginPath(); [0, 1, 5, 9, 13, 17].forEach((i, k) => x[k ? 'lineTo' : 'moveTo'](l[i].x, l[i].y)); x.closePath(); x.fill(); x.stroke(); for (const f of FINGERS) { x.beginPath(); f.forEach((i, k) => x[k ? 'lineTo' : 'moveTo'](l[i].x, l[i].y)); x.stroke(); } }
}
