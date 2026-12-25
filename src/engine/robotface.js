// Maskotun yüzü: vizöründeki ekrana çizilen kaş, göz, yanak ve ağız. Hem üç boyutlu modelde hem oyun kartlarında kullanılır.
// Sol ve sağ, ekranda görülen taraftır. Her değer 0 ile 1 arasındadır, baş ve bakış -1 ile 1 arasında.
const TAU = Math.PI * 2, CYAN = '#52f3ff', PINK = '#ff7fae';
export const CALM = { up: [0, 0], down: 0, shut: [0, 0], smile: .35, open: 0, kiss: 0, sad: 0, look: [0, 0], eyes: '', teeth: 0 };
export const FACE_W = 1024, FACE_H = 768;

// Işıma için gölge bulanıklığı yerine aynı çizgi önce geniş ve soluk çizilir; telefonda çok daha hızlıdır.
function neon(x, w, color, path, fill = false) {
  x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = color;
  for (const [k, a] of [[2.6, .12], [1.7, .2], [1, 1]]) { x.globalAlpha = a; x.lineWidth = fill ? Math.max(1, w + (k - 1) * 34) : w * k; x.beginPath(); path(); x.stroke(); if (fill && k === 1) x.fill(); } x.globalAlpha = 1;
}
export function drawRobotFace(x, w, h, face = {}, { back = true } = {}) {
  const f = { ...CALM, ...face }, [lx, ly] = f.look, X = v => 512 + v * 560, Y = v => 384 - (v + .1) * 560;
  x.save(); x.scale(w / FACE_W, h / FACE_H);
  if (back) { const g = x.createRadialGradient(512, 476, 40, 512, 422, 560); g.addColorStop(0, '#121233'); g.addColorStop(1, '#04030c'); x.fillStyle = g; x.fillRect(0, 0, FACE_W, FACE_H); }
  for (const i of [0, 1]) {
    const s = i ? 1 : -1, shut = Math.min(1, f.shut[i]), up = f.up[i];
    x.save(); x.translate(X(s * .37 + lx * .1), Y(.02 + ly * .08));
    if (f.eyes === 'kalp') { const k = 1 + .08 * Math.sin(f.t * 9 || 0); x.scale(k, k); neon(x, 8, '#ff6aa8', () => { x.moveTo(0, 74); x.bezierCurveTo(-120, -8, -70, -92, 0, -36); x.bezierCurveTo(70, -92, 120, -8, 0, 74); }, true); }
    else if (f.eyes === 'yildiz') neon(x, 16, '#ffe14d', () => { for (let j = 0; j < 10; j++) { const a = -TAU / 4 + j * TAU / 10 + (f.t || 0) * 2, r = j % 2 ? 40 : 86; x[j ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); }, true);
    else if (f.eyes === 'don') neon(x, 18, CYAN, () => { for (let j = 0; j <= 40; j++) { const a = j / 40 * TAU * 2.4 + (f.t || 0) * 9 * s, r = 8 + j * 1.8; x[j ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } });
    else if (shut > .72) neon(x, 30, CYAN, () => f.smile > .6 ? x.arc(0, 38, 72, Math.PI * 1.1, Math.PI * 1.9) : x.arc(0, -36, 70, Math.PI * .15, Math.PI * .85));
    else {
      const big = 1 + up * .28 - f.down * .12, open = Math.max(.12, 1 - shut * .95 - f.down * .25); x.save(); x.scale(1, open); neon(x, 4, CYAN, () => x.ellipse(0, 0, 56 * big, 78 * big, 0, 0, TAU), true); x.fillStyle = '#eaffff'; x.beginPath(); x.ellipse(-17 * big + lx * 14, -28 * big - ly * 12, 16 * big, 21 * big, 0, 0, TAU); x.fill(); x.restore();
    }
    // Kaş: kalkınca yükselip yay olur, çatılınca buruna doğru iner.
    const by = -116 - up * 46 + f.down * 34, tilt = f.down * 34 - f.sad * 26; neon(x, 24 + f.down * 8, CYAN, () => { x.moveTo(-s * 58, by + tilt); x.quadraticCurveTo(0, by - 14 - up * 34 + f.down * 14, s * 62, by - tilt * .6 + 6); });
    x.restore();
    x.save(); x.translate(X(s * .57 + lx * .05), Y(-.27 + ly * .05)); const blush = 1 + f.smile * .25 + f.kiss * .5; for (const j of [-1, 0, 1]) neon(x, 17 * blush, PINK, () => { x.moveTo(j * 30 + 5, -16 * blush); x.lineTo(j * 30 - 5, 16 * blush); }); x.restore();
  }
  // Ağız: açıklık ağzı yuvarlatır, gülümseme genişletir, öpücük büzer, çatık kaş aşağı büker.
  x.save(); x.translate(X(lx * .08), Y(-.27 + ly * .06)); const sm = f.smile - f.sad * 1.2 - f.down * .55 * (1 - f.smile), W = 52 + Math.max(0, sm) * 50 - f.kiss * 30, o = f.open;
  if (f.kiss > .45 && o < .4) neon(x, 22, '#ff6aa8', () => { x.moveTo(-20, -20); x.quadraticCurveTo(34, -10, 2, 8); x.quadraticCurveTo(36, 26, -20, 40); });
  else if (o > .12) {
    const top = -10 - Math.max(0, sm) * 10, H = 26 + o * 104; neon(x, 14, CYAN, () => { x.moveTo(-W, top); x.quadraticCurveTo(0, top + sm * 20, W, top); x.bezierCurveTo(W, top + H * .75, W * .5, top + H, 0, top + H); x.bezierCurveTo(-W * .5, top + H, -W, top + H * .75, -W, top); x.closePath(); }, true);
    x.save(); x.clip(); x.fillStyle = PINK; x.beginPath(); x.ellipse(0, top + H, W * .62, H * .36, 0, 0, TAU); x.fill(); x.restore();
  } else neon(x, 24, CYAN, () => { x.moveTo(-W * .85, 12 - sm * 16); x.quadraticCurveTo(0, 12 + sm * 58, W * .85, 12 - sm * 16); });
  x.restore(); x.restore();
}
