// Yorumlara eklenen resim ve videolar. Sitenin D1 veritabanında durur; yeni bir hizmet gerekmez.
// Tarayıcı dosyayı baştan çizdiği için konum ve cihaz bilgisi zaten gelmez. Burada yine denetlenir, çünkü isteği başka bir program da gönderebilir.
import { CLIP, PHOTO } from '../data/yorum.js';
import { query } from './sayac.js';

const PART = 900_000;   // 3'ün katı; metne çevrilince 1,2 MB
export const SPACE = { all: 200e6, waiting: 60e6 };   // ücretsiz veritabanı en çok 500 MB; sayaç ve rekorlar da aynı yerde durur

const to64 = b => { if (b.toBase64) return b.toBase64(); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
const from64 = s => Uint8Array.fromBase64 ? Uint8Array.fromBase64(s) : Uint8Array.from(atob(s), c => c.charCodeAt(0));

// JPEG'i görüntü dışındaki her şeyden arındırır: EXIF, konum, açıklama ve dosyanın sonuna eklenenler. Uymuyorsa null.
export function photo(b) {
  if (b.length > PHOTO.bytes || b[0] !== 0xff || b[1] !== 0xd8) return null;
  const keep = [b.subarray(0, 2)]; let i = 2, size = false;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return null; const m = b[i + 1], n = b[i + 2] << 8 | b[i + 3], end = i + 2 + n; if (n < 2 || end > b.length) return null;
    if (m >= 0xc0 && m <= 0xc2) { const h = b[i + 5] << 8 | b[i + 6], w = b[i + 7] << 8 | b[i + 8]; size = h > 0 && w > 0 && Math.max(w, h) <= PHOTO.side; }
    if (!(m > 0xe0 && m <= 0xef) && m !== 0xfe) keep.push(b.subarray(i, end));
    i = end; if (m !== 0xda) continue;
    let e = i; while ((e = b.indexOf(0xff, e)) >= 0 && b[e + 1] !== 0xd9) e++;
    if (e < 0 || !size) return null; keep.push(b.subarray(i, e + 2));
    const out = new Uint8Array(keep.reduce((t, k) => t + k.length, 0)); let o = 0; for (const k of keep) { out.set(k, o); o += k.length; } return out;
  }
  return null;
}
// Videonun türü; ses kanalı ya da konum bilgisi varsa veya tanınmıyorsa ''.
export function clip(b) {
  if (b.length > CLIP.bytes || b.length < 100) return '';
  const s = new TextDecoder('latin1').decode(b), tur = s.slice(4, 8) === 'ftyp' ? 'video/mp4' : b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3 ? 'video/webm' : '';
  return /hdlr[^]{8}soun|A_(?:OPUS|VORBIS|AAC|PCM|MPEG)|©xyz|location\.ISO6709|loci\0|Exif\0/.test(s) ? '' : tur;
}
// Formdan gelen dosyalar: resim (ya da videonun kapağı) ve varsa video. Uymuyorsa null.
export async function take(form) {
  const bytes = async k => { const f = form.get(k); return f && typeof f !== 'string' ? new Uint8Array(await f.arrayBuffer()) : null; }, a = await bytes('resim'), v = await bytes('video');
  const resim = a && photo(a), tur = v ? clip(v) : ''; return !resim || v && !tur ? null : { resim, video: v, tur, boy: resim.length + (v?.length || 0) };
}
export async function room(db, m) {
  const [r] = await query(db, "SELECT COALESCE(SUM(boy), 0) AS hepsi, COALESCE(SUM(CASE WHEN yorum IN (SELECT id FROM yorum WHERE durum = 'bekliyor') THEN boy END), 0) AS bekleyen FROM medya");
  return r.hepsi + m.boy <= SPACE.all && r.bekleyen + m.boy <= SPACE.waiting;
}
export async function attach(db, id, { resim, video, tur }) {
  const put = (parca, type, b) => query(db, 'INSERT INTO medya VALUES (?, ?, ?, ?, ?)', id, parca, type, b.length, to64(b));
  for (let i = 0; video && i * PART < video.length; i++) await put(i + 1, tur, video.subarray(i * PART, (i + 1) * PART));
  await put(0, 'image/jpeg', resim);
}
export const drop = (db, id) => query(db, 'DELETE FROM medya WHERE yorum = ?', id);
export const orphans = db => query(db, 'DELETE FROM medya WHERE yorum NOT IN (SELECT id FROM yorum)');

// Dosyayı verir. open: yalnızca yayındaki yorumun dosyası. Safari videoyu parça parça (Range) ister.
export async function serve(db, request, open) {
  const q = new URL(request.url).searchParams, id = +q.get('id'), video = q.has('video'), none = () => new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } }); if (!Number.isSafeInteger(id) || id < 1) return none();
  const parts = await query(db, `SELECT parca, tur, boy FROM medya WHERE yorum = ? AND parca ${video ? '> 0' : '= 0'}${open ? " AND EXISTS (SELECT 1 FROM yorum WHERE id = medya.yorum AND durum = 'yayinda')" : ''} ORDER BY parca`, id); if (!parts.length) return none();
  const size = parts.reduce((n, p) => n + p.boy, 0), headers = { 'Content-Type': parts[0].tur, 'Accept-Ranges': 'bytes', 'Cache-Control': open ? 'public, max-age=300' : 'private, no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'" };
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || ''); let a = 0, z = size - 1;
  if (m && (m[1] || m[2])) { if (m[1]) { a = +m[1]; if (m[2]) z = Math.min(z, +m[2]); } else a = Math.max(0, size - +m[2]); if (a > z) return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${size}` } }); }
  const out = new Uint8Array(z - a + 1); let at = 0;
  for (const p of parts) { const end = at + p.boy; if (end > a && at <= z) { const [{ veri }] = await query(db, 'SELECT veri FROM medya WHERE yorum = ? AND parca = ?', id, p.parca), s = Math.max(a, at); out.set(from64(veri).subarray(s - at, Math.min(z + 1, end) - at), s - a); } at = end; }
  return new Response(out, { status: m ? 206 : 200, headers: m ? { ...headers, 'Content-Range': `bytes ${a}-${z}/${size}` } : headers });
}
