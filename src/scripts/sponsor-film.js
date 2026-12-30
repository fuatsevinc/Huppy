// Sponsorun sosyal medyada paylaşacağı kısa dikey film: draw(x, t, o) t saniyesindeki kareyi çizer. Kaydı ve düğmeleri sponsor-video.js yönetir.
// Yazılar üstte 230, altta 330 piksel boşluk bırakır: orayı sosyal medya uygulamalarının kendi düğmeleri kapatır.
import { TUNES } from '../engine/sfx.js';
export const W = 1080, H = 1920, TUNE = 'neseli', LONG = 64 * 30 / TUNES[TUNE].bpm;   // ezginin sekiz ölçüsü, 12,6 saniye
const SUN = '#ffcb2e', INK = '#1c1430', NIGHT = '#25134e', PARTY = [SUN, '#ff3d5a', '#1fc2d6', '#ffffff', '#8f4dff'], B = 4.2, C = 8.4;   // B, C: ikinci ve üçüncü sahnenin başı

const clamp = v => Math.min(1, Math.max(0, v)), at = (t, from, len) => clamp((t - from) / len), out = k => 1 - (1 - k) ** 3, back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const font = size => `800 ${size}px Rubik, system-ui, sans-serif`;
// Yer bulana kadar küçülen, satırlara bölünen yazı. Japoncada boşluk yoktur, sözcükleri tarayıcı ayırır.
function lines(x, text, wide, size, max) {
  const words = /[\u3040-\u30ff\u4e00-\u9fff]/.test(text) && Intl.Segmenter ? [...new Intl.Segmenter('ja', { granularity: 'word' }).segment(text)].map(s => s.segment) : text.split(/(?<= )/);
  for (; ; size -= 4) {
    x.font = font(size); const list = ['']; for (const w of words) { if (list.at(-1) && x.measureText((list.at(-1) + w).trimEnd()).width > wide) list.push(''); list[list.length - 1] += w; }
    if (size <= 40 || list.length <= max && list.every(l => x.measureText(l.trimEnd()).width <= wide)) return { size, list: list.map(l => l.trimEnd()) };
  }
}
function title(x, text, y, t, color, { size = 124, max = 3, wide = 920 } = {}) {
  const q = lines(x, text, wide, size, max), step = q.size * 1.12; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = color;
  q.list.forEach((l, i) => { const k = at(t, i * .12, .45); if (!k) return; x.save(); x.globalAlpha *= clamp(k * 2); x.translate(W / 2, y + (i - (q.list.length - 1) / 2) * step + (1 - out(k)) * 70); x.font = font(q.size); x.fillText(l, 0, 0); x.restore(); });
}
function pill(x, text, y, k, back_, color, size = 58) {
  if (!k) return; const q = lines(x, text, 800, size, 1), w = x.measureText(q.list[0]).width + 110, h = q.size * 2; x.save(); x.translate(W / 2, y); x.scale(back(k), back(k)); x.fillStyle = back_; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h / 2); x.fill();
  x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(q.list[0], 0, q.size * .05); x.restore();
}
// Sponsorun kartı: logonun kendi zemini, kendi oranı. Logosu yoksa adı yazılır.
export function cardSize(s, wide, high) { const r = s.img ? s.img.naturalWidth / s.img.naturalHeight || 1 : 2.4, pad = 44, k = Math.min((wide - pad * 2) / r, high - pad * 2); return { w: k * r + pad * 2, h: k + pad * 2, pad }; }
function card(x, s, cx, cy, wide, high, sx = 1, sy = sx, turn = 0) {
  const { w, h, pad } = cardSize(s, wide, high); x.save(); x.translate(cx, cy); x.rotate(turn); x.scale(sx, sy);
  x.fillStyle = '#0005'; x.beginPath(); x.roundRect(-w / 2, -h / 2 + 18, w, h, 48); x.fill(); x.fillStyle = s.bg || '#fff'; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 48); x.fill();
  if (s.img) x.drawImage(s.img, -w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 2); else { const q = lines(x, s.name, w - pad * 2, 130, 2); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; q.list.forEach((l, i) => x.fillText(l, 0, (i - (q.list.length - 1) / 2) * q.size * 1.1)); }
  x.restore();
}
const pic = (x, img, cx, cy, w, turn = 0, k = 1) => { if (!img || k <= 0) return; const h = w * img.naturalHeight / img.naturalWidth; x.save(); x.translate(cx, cy); x.rotate(turn); x.scale(k, k); x.drawImage(img, -w / 2, -h / 2, w, h); x.restore(); };
// Sitedeki sponsor duvarı: mor zemin, kare çizgileri.
function wall(x, t) {
  x.fillStyle = NIGHT; x.fillRect(0, 0, W, H); const K = 135, off = t * 14 % K; x.strokeStyle = '#ffffff24'; x.lineWidth = 3; x.beginPath();
  for (let i = 0; i <= W; i += K) { x.moveTo(i, 0); x.lineTo(i, H); } for (let j = -K + off; j <= H; j += K) { x.moveTo(0, j); x.lineTo(W, j); } x.stroke();
}
// Her parçanın yolu numarasından çıkar: aynı saniye her çizimde aynı kareyi verir.
const luck = i => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
function confetti(x, t, y) {
  if (t < 0 || t > 3.4) return; for (let i = 0; i < 80; i++) {
    const a = -Math.PI * (.08 + .84 * luck(i)), v = 700 + 1100 * luck(i + 99), d = (1 - Math.exp(-2.2 * t)) / 2.2, px = W / 2 + Math.cos(a) * v * d, py = y + Math.sin(a) * v * d + 330 * t * t;
    x.save(); x.globalAlpha = clamp((3.4 - t) * 1.5); x.translate(px, py); x.rotate(t * (4 + 6 * luck(i + 7)) + i); x.fillStyle = PARTY[i % PARTY.length]; x.fillRect(-15, -9 * Math.cos(t * 9 + i), 30, 18 * Math.cos(t * 9 + i)); x.restore();
  }
}

// o: { sponsor: { name, img, bg, host }, text: { claim, play, note }, site, logo, happy, wave, games: [resim] }
export function draw(x, t, o) {
  x.save(); x.imageSmoothingQuality = 'high'; if (t < B + .5) first(x, t, o);
  if (t >= B && t < C + .6) { const k = out(at(t, B, .5)); x.save(); x.translate(0, (1 - k) * H); second(x, t - B, o); x.restore(); }
  if (t >= C) { const k = at(t, C, .6); x.save(); if (k < 1) { x.beginPath(); x.arc(W / 2, 860, 20 + 1400 * k * k, 0, 7); x.clip(); } third(x, t - C, o); x.restore(); }
  x.restore();
}
function first(x, t, o) {
  const land = t - .5, jump = at(t, .1, .4), squash = land > 0 ? Math.exp(-6 * land) * Math.cos(land * 20) * .16 : 0; wall(x, t);   // logo ilk karede de görünür: uygulamalar kapağı oradan alır
  if (land > 0 && land < .7) { x.strokeStyle = SUN; x.globalAlpha = 1 - land / .7; x.lineWidth = 14; const { w, h } = cardSize(o.sponsor, 860, 620), g = land * 260; x.beginPath(); x.roundRect(W / 2 - w / 2 - g, 980 - h / 2 - g, w + g * 2, h + g * 2, 48 + g * .6); x.stroke(); x.globalAlpha = 1; }
  card(x, o.sponsor, W / 2, 980 - Math.sin(jump * Math.PI) * 260, 860, 620, 1 + squash, 1 - squash, Math.sin(jump * Math.PI) * -.12);
  confetti(x, land, 900); title(x, o.text.claim, 420, t - .8, '#fff', { size: 118 });
  const up = at(t, 1.5, .5); pic(x, o.happy, W / 2, 1490 + (1 - back(up)) * 700 - Math.abs(Math.sin(Math.max(0, t - 2) * 5)) * 36, 440, Math.sin(t * 5) * .05);
}
function second(x, t, o) {
  x.fillStyle = SUN; x.fillRect(0, 0, W, H); title(x, o.text.play, 420, t - .3, INK);
  o.games.forEach((img, i) => { const k = at(t, .55 + i * .22, .45), cx = W / 2 + (i % 2 ? 232 : -232), cy = 800 + (i > 1 ? 464 : 0), turn = (i % 3 ? .035 : -.035) + Math.sin(t * 2 + i) * .012; if (!k || !img) return;
    x.save(); x.translate(cx, cy); x.rotate(turn); x.scale(back(k), back(k)); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-218, -218, 436, 436, 52); x.fill(); x.beginPath(); x.roundRect(-204, -204, 408, 408, 40); x.clip(); x.drawImage(img, -204, -204, 408, 408); x.restore(); });
  pill(x, o.text.note, 1548, at(t, 1.8, .45), INK, '#fff');
}
function third(x, t, o) {
  wall(x, t); const glow = x.createRadialGradient(W / 2, 860, 60, W / 2, 860, 900); glow.addColorStop(0, '#8f4dff88'); glow.addColorStop(1, '#8f4dff00'); x.fillStyle = glow; x.fillRect(0, 0, W, H);
  pic(x, o.logo, W / 2, 370, 640, 0, back(at(t, .15, .5))); const k = at(t, .4, .5); if (k) card(x, o.sponsor, W / 2, 790, 760, 500, back(k));
  if (o.sponsor.host) { x.save(); x.globalAlpha = at(t, .8, .4); title(x, o.sponsor.host, 1100, 9, '#fff', { size: 50, max: 1 }); x.restore(); }
  pic(x, o.wave, W / 2, 1310 + (1 - back(at(t, .8, .5))) * 900, 340, Math.sin(t * 6) * .06); pill(x, o.site, 1540, at(t, 1.2, .45), SUN, INK, 72);
}
// Efektlerin saniyesi, sahnelerle aynı.
export const SOUNDS = [[.1, 'whoosh'], [.5, 'boom'], [.55, 'cheer'], [B, 'whoosh'], ...[0, 1, 2, 3].map(i => [B + .55 + i * .22, 'pop']), [B + 1.8, 'star'], [C, 'whoosh'], [C + 1.2, 'level']];
