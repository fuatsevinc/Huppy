// Çizilmiş el: kapak resimlerinde ve ana sayfadaki tanıtımda kullanılır. Noktalar el takibinin 21 noktasıyla aynı sıradadır.
const BONES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
const OPEN = [[0, 0], [.16, -.1], [.29, -.24], [.39, -.37], [.48, -.48], [.15, -.5], [.2, -.7], [.23, -.83], [.25, -.95], [0, -.53], [.01, -.76], [.01, -.9], [.01, -1.03], [-.13, -.5], [-.17, -.7], [-.2, -.83], [-.22, -.94], [-.25, -.42], [-.32, -.57], [-.37, -.67], [-.41, -.76]];
const curl = (p, base) => { const [x, y] = OPEN[base]; p[base + 1] = [x * 1.05, y - .1]; p[base + 2] = [x * .95, y + .02]; p[base + 3] = [x * .85, y + .12]; };
const POSES = {
  open: OPEN,
  point: (() => { const p = OPEN.map(a => [...a]); [9, 13, 17].forEach(b => curl(p, b)); p[3] = [.2, -.33]; p[4] = [.08, -.36]; return p; })(),
  scissors: (() => { const p = OPEN.map(a => [...a]); [13, 17].forEach(b => curl(p, b)); p[3] = [.14, -.3]; p[4] = [-.02, -.33]; p[10] = [-.05, -.75]; p[11] = [-.08, -.89]; p[12] = [-.1, -1.02]; return p; })(),
  three: (() => { const p = OPEN.map(a => [...a]); curl(p, 17); p[3] = [.2, -.33]; p[4] = [.06, -.36]; return p; })(),
  pinch: (() => { const p = OPEN.map(a => [...a]); p[6] = [.29, -.67]; p[7] = [.38, -.66]; p[8] = [.42, -.58]; p[3] = [.38, -.42]; p[4] = [.42, -.54]; return p; })(),
};

export function handAt(pose, x, y, size, turn = 0, flip = false) {
  const c = Math.cos(turn), s = Math.sin(turn);
  return POSES[pose].map(([a, b]) => { a *= flip ? -size : size; b *= size; return { x: x + a * c - b * s, y: y + a * s + b * c }; });
}

// Parmakları tek tek kalkıp inen el. up: başparmaktan serçeye, 0 kapalı, 1 açık.
const FIST = (() => { const p = OPEN.map(a => [...a]); [5, 9, 13, 17].forEach(b => curl(p, b)); p[3] = [.24, -.36]; p[4] = [.1, -.4]; return p; })();
export function handUp(up, x, y, size, flip = false) {
  return OPEN.map(([a, b], i) => { const k = i ? up[(i - 1) / 4 | 0] : 1, X = FIST[i][0] + (a - FIST[i][0]) * k, Y = FIST[i][1] + (b - FIST[i][1]) * k; return { x: x + (flip ? -X : X) * size, y: y + Y * size }; });
}
// Eldeki açık parmaklar, başparmaktan serçeye. Eşikler MediaPipe örneklerindeki 375 gerçek el fotoğrafıyla ayarlandı; el yan ya da ters dursa da sayar.
export function raised(l) {
  const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0)), bend = (a, b, c) => { const u = [a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0)], v = [c.x - b.x, c.y - b.y, (c.z || 0) - (b.z || 0)]; return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (Math.hypot(...u) * Math.hypot(...v) || 1)))) * 180 / Math.PI; };
  return [bend(l[1], l[2], l[4]) > 155 && d(l[4], l[17]) > d(l[2], l[17]) * 1.05 && d(l[4], l[5]) > d(l[0], l[9]) * .38, ...[5, 9, 13, 17].map(m => d(l[m + 3], l[0]) > d(l[m + 1], l[0]) * 1.08 && bend(l[m], l[m + 1], l[m + 3]) > 140)];
}

export function drawHand(x, l, size, turn = 0) {
  const w = size * .155, arm = { x: l[0].x - Math.sin(turn) * size * 1.4, y: l[0].y + Math.cos(turn) * size * 1.4 };
  const shape = (extra, color) => {
    x.strokeStyle = x.fillStyle = color; x.lineCap = x.lineJoin = 'round';
    x.lineWidth = size * .34 + extra; x.beginPath(); x.moveTo(l[0].x, l[0].y); x.lineTo(arm.x, arm.y); x.stroke();
    x.lineWidth = w + extra; x.beginPath(); [0, 1, 5, 9, 13, 17].forEach((i, k) => k ? x.lineTo(l[i].x, l[i].y) : x.moveTo(l[i].x, l[i].y)); x.closePath(); x.fill(); x.stroke();
    for (const f of [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]]) { x.beginPath(); f.forEach((i, k) => k ? x.lineTo(l[i].x, l[i].y) : x.moveTo(l[i].x, l[i].y)); x.stroke(); }
  };
  shape(size * .06, '#1c1430'); shape(0, '#fff');
  x.strokeStyle = '#1fc24a'; x.lineWidth = size * .022; x.beginPath(); for (const [a, b] of BONES) { x.moveTo(l[a].x, l[a].y); x.lineTo(l[b].x, l[b].y); } x.stroke();
  x.fillStyle = '#ff3d5a'; for (const p of l) { x.beginPath(); x.arc(p.x, p.y, size * .026, 0, 7); x.fill(); }
}

// Kameradaki gerçek eli oyunun önüne alır: elin olduğu yer görüntüden kesilip çizilenlerin üstüne konur.
// Kenar iki kat çizilerek yumuşatılır (Safari tuvalde bulanıklaştırmayı desteklemez).
const FINGERS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]], PALM = [0, 1, 2, 5, 9, 13, 17];
let cut = null;
export function drawFront(x, frame, hands, W, H) {
  if (!hands.length) return; cut ||= document.createElement('canvas'); if (cut.width !== W || cut.height !== H) { cut.width = W; cut.height = H; } const z = cut.getContext('2d');
  for (const { l, hs } of hands) {
    const xs = l.map(p => p.x), ys = l.map(p => p.y), pad = hs * .35, X = Math.max(0, Math.min(...xs) - pad | 0), Y = Math.max(0, Math.min(...ys) - pad | 0), w = Math.min(W, Math.max(...xs) + pad) - X | 0, h = Math.min(H, Math.max(...ys) + pad) - Y | 0; if (!(w > 1 && h > 1)) continue;
    z.save(); z.beginPath(); z.rect(X, Y, w, h); z.clip(); z.clearRect(X, Y, w, h); z.lineCap = z.lineJoin = 'round'; z.strokeStyle = z.fillStyle = '#fff';
    z.beginPath(); for (const f of FINGERS) f.forEach((i, j) => z[j ? 'lineTo' : 'moveTo'](l[i].x, l[i].y)); PALM.forEach((i, j) => z[j ? 'lineTo' : 'moveTo'](l[i].x, l[i].y)); z.closePath();
    for (const [a, lw] of [[.4, .3], [1, .235]]) { z.globalAlpha = a; z.lineWidth = hs * lw; z.stroke(); }
    z.beginPath(); PALM.forEach((i, j) => z[j ? 'lineTo' : 'moveTo'](l[i].x, l[i].y)); z.closePath(); z.fill();
    z.globalCompositeOperation = 'source-in'; z.drawImage(frame, X, Y, w, h, X, Y, w, h); z.restore(); x.drawImage(cut, X, Y, w, h, X, Y, w, h);
  }
}
