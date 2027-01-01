// Yoruma eklenecek resmi ya da videoyu cihazda hazırlar: küçültür, yüzleri kapatır, baştan çizer. Baştan çizilen dosyada konum ve cihaz bilgisi kalmaz; videonun sesi de alınmaz.
// Yüz bulma modeli açılamazsa dosya gönderilmez. Model her yüzü bulamaz; asıl denetim yayından önceki onaydır.
import { loadFaces } from '../engine/vision.js';
import { CLIP, PHOTO } from '../data/yorum.js';

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const fit = (w, h, side) => { const k = Math.min(1, side / Math.max(w, h)); return [Math.max(2, Math.round(w * k / 2) * 2), Math.max(2, Math.round(h * k / 2) * 2)]; };
const jpeg = (c, q) => new Promise(ok => c.toBlob(ok, 'image/jpeg', q));
const fail = why => Object.assign(new Error(why), { why });
const once = (el, name) => new Promise((ok, no) => { const end = e => { clearTimeout(t); el.removeEventListener(name, end); el.removeEventListener('error', end); e.type === name ? ok() : no(fail('bad')); }, t = setTimeout(() => end({ type: 'error' }), 15000); el.addEventListener(name, end); el.addEventListener('error', end); });
async function small(c) { for (const q of [.82, .7, .55, .4]) { const b = await jpeg(c, q); if (!b) break; if (b.size <= PHOTO.bytes) return b; } throw fail('bad'); }

let model = null;
const finder = progress => model ??= loadFaces(progress, { runningMode: 'IMAGE', numFaces: 10 }).catch(e => { model = null; throw e; });
// Model yakın yüzler içindir; uzaktaki küçük yüzler için görüntüye üst üste binen büyütülmüş parçalarla da bakılır. Resimde daha küçük parçalara da bakılır, videoda her kare için bu çok uzun sürer.
const grid = (n, s) => Array.from({ length: n * n }, (_, i) => [i % n * (1 - s) / (n - 1), (i / n | 0) * (1 - s) / (n - 1), s]), QUICK = [[0, 0, 1], ...grid(2, .6)], FINE = [...QUICK, ...grid(4, .36), ...grid(7, .2)];
const sheet = (w, h) => canvas(...fit(w, h, 512));
function faces(find, src, [t, x], TILES) {
  const out = [];
  for (const [ox, oy, s] of TILES) {
    x.drawImage(src, ox * src.width, oy * src.height, s * src.width, s * src.height, 0, 0, t.width, t.height);
    for (const pts of find.detect(t).faceLandmarks) {
      let a = 1, b = 1, c = 0, d = 0; for (const p of pts) { a = Math.min(a, p.x); b = Math.min(b, p.y); c = Math.max(c, p.x); d = Math.max(d, p.y); }
      const w = (c - a) * s * src.width, h = (d - b) * s * src.height; out.push({ x: (ox + (a + c) / 2 * s) * src.width, y: (oy + (b + d) / 2 * s) * src.height - h * .08, r: Math.max(w, h) * .78 });
    }
  }
  return out;
}
function cover(x, { x: cx, y: cy, r }) {
  x.save(); x.translate(cx, cy); x.scale(r, r); x.fillStyle = '#ffd23f'; x.lineCap = 'round'; x.strokeStyle = '#2b1b4d'; x.lineWidth = .1;
  x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.arc(0, .1, .5, .4, Math.PI - .4); x.stroke(); x.fillStyle = '#2b1b4d'; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * .34, -.2, .12, 0, 7); x.fill(); } x.restore();
}

async function photo(file, say) {
  let src; try { src = await createImageBitmap(file); } catch { throw fail('bad'); }
  const [w, h] = fit(src.width, src.height, PHOTO.side), [c, x] = canvas(w, h); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(src, 0, 0, w, h); src.close();
  const find = await finder(p => say(p * .9)), seen = faces(find, c, sheet(w, h), FINE); seen.forEach(f => cover(x, f)); return { resim: await small(c), yuz: seen.length };
}
async function clip(file, say) {
  const type = ['video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => window.MediaRecorder?.isTypeSupported(t)); if (!type || !HTMLCanvasElement.prototype.captureStream) throw fail('bad');
  const v = document.createElement('video'), url = URL.createObjectURL(file); let stream;
  try {
    v.muted = v.playsInline = true; v.preload = 'auto'; v.src = url; v.load(); if (v.readyState < 2) await once(v, 'loadeddata'); if (!v.videoWidth) throw fail('bad');
    // Tarayıcıda çekilen WebM'de süre yazmayabilir; o zaman sona gidilince belli olur.
    if (!Number.isFinite(v.duration)) { v.currentTime = 1e7; await once(v, 'seeked'); }
    const whole = Number.isFinite(v.duration) ? v.duration : v.currentTime, end = Math.min(CLIP.seconds, whole), [w, h] = fit(v.videoWidth, v.videoHeight, CLIP.side), [c, x] = canvas(w, h), tile = sheet(w, h);
    const find = await finder(p => say(p * .3)), marks = [], STEP = .25; let count = 0;
    for (let t = 0; t < end; t += STEP) {
      v.currentTime = Math.min(t, Math.max(0, end - .05)); await once(v, 'seeked'); x.drawImage(v, 0, 0, w, h);
      const seen = faces(find, c, tile, QUICK); marks.push(seen); count = Math.max(count, seen.length); say(.3 + .35 * t / end); await new Promise(r => setTimeout(r));
    }
    // Yüz, görüldüğü andan yarım saniye önce ve sonra da kapalı kalır.
    const draw = t => { x.drawImage(v, 0, 0, w, h); const i = Math.round(t / STEP); for (const list of marks.slice(Math.max(0, i - 2), i + 3)) for (const f of list) cover(x, f); };
    v.currentTime = 0; await once(v, 'seeked'); draw(0); const resim = await small(c);
    stream = c.captureStream(30); const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: CLIP.rate }), parts = []; rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
    const stopped = new Promise((ok, no) => { rec.onstop = ok; rec.onerror = () => no(fail('bad')); }); rec.start(1000); await v.play();
    await new Promise((ok, no) => { const tick = () => { if (document.hidden) { no(fail('hidden')); return; } draw(v.currentTime); say(.65 + .35 * v.currentTime / end); v.ended || v.currentTime >= end ? ok() : requestAnimationFrame(tick); }; tick(); }).finally(() => { v.pause(); rec.stop(); }); await stopped;
    const video = new Blob(parts, { type: type.split(';')[0] }); if (!video.size) throw fail('bad'); if (video.size > CLIP.bytes) throw fail('big'); return { resim, video, yuz: count, kisaldi: whole > end + .3 };
  } finally { stream?.getTracks().forEach(t => t.stop()); v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); }
}
// Dönen: { resim, video?, yuz, kisaldi? }. Hata olursa why: bad (açılamadı), big (büyük), hidden (sayfadan çıkıldı).
export const prepare = (file, say = () => {}) => file.type.startsWith('video/') ? clip(file, say) : photo(file, say);
